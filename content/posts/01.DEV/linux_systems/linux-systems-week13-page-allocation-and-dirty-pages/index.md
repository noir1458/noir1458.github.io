---
title: 'week13 : Page Allocation Fastpath와 Dirty Page 조절'
slug: linux-systems-week13-page-allocation-and-dirty-pages
publishedAt: '2026-11-30'
categories: Linux Systems
tags: [Linux, Memory, PageAllocation, PageFault, Buddy, PageCache, Writeback, 리눅스응용설계]
description: 'malloc 한 번이 brk·VMA·page fault를 거쳐 per-CPU 목록과 buddy에서 물리 페이지를 받는 경로를 따라가고, dirty page 조절과 vm.dirty_ratio 실습을 정리한다.'
math: true
---

[10주차](/posts/linux-systems-week10-memory-management/)에서는 물리 메모리를 node·zone으로 나누고 buddy allocator가 빈 블록을 order별로 관리하는 구조를 봤다. [11주차](/posts/linux-systems-week11-address-space-and-xarray/)에서는 가상주소가 페이지 테이블을 거쳐 물리 프레임에 닿는 과정을 봤다. 이번에는 두 내용을 이어서 **`malloc()` 한 번과 대입 한 번이 커널 안에서 물리 페이지 한 장으로 바뀌는 경로**를 처음부터 끝까지 따라간다. 뒤쪽에서는 반대 방향의 문제를 다룬다. Page cache에 dirty page가 너무 많이 쌓이지 않도록 커널이 쓰는 쪽을 늦추는 과정이고, 그 시간을 재는 실습까지 이어진다.

코드는 두 커널 버전을 오간다. 주소 공간과 page fault 처리는 v6.6, page allocator 안쪽과 실습은 5.4.214 기준이며 차이는 [2절](#2-코드-기준-v66과-54214)에서 먼저 구분한다. 실습의 출력 수치는 수업에서 제시된 예시 결과다. 이 글에서 커널 빌드·모듈 적재·`sysctl`·fio를 직접 수행해 얻은 값이 아니다.

## 1. 메모리 요청 한 번의 전체 흐름

예제 프로그램 `malloc_test.c`는 두 줄이 핵심이다.

```c
int *p = malloc(sizeof(int));   /* ① 메모리 요청 → ② 가상 메모리 할당 */
*p = 3;                         /* ③ 접근 → ④ page fault와 물리 페이지 할당 */
```

| 단계 | 주체 | 일어나는 일 |
|---|---|---|
| ① Memory request | 사용자 프로세스 | `malloc()`으로 메모리를 요청한다. |
| ② Virtual memory allocation | 커널 | `brk()` 등으로 **가상 주소 범위**를 늘린다. |
| ③ Memory access | 사용자 프로세스 | 받은 주소에 처음 접근한다. |
| ④ Physical memory allocation | 커널 | 매핑이 없어 page fault가 난다. Page allocator가 물리 페이지를 주고 PTE를 invalid에서 valid로 바꾼다. |

가장 중요한 구분은 **가상 주소 범위를 받는 일과 물리 페이지를 받는 일이 서로 다른 시점의 다른 작업**이라는 점이다. `malloc()`이 돌아온 직후에는 주소만 유효하고 그 주소를 받칠 RAM은 아직 없다. 물리 페이지는 처음 접근하는 순간 필요한 만큼만 붙는다. ④의 page allocator는 먼저 PCP(per-CPU page list)를 보고, 그것이 비었으면 buddy allocator에서 채운다.

`malloc()`은 시스템 콜이 아니라 C 라이브러리 함수다. 라이브러리가 이미 확보한 heap에 여유가 있으면 커널을 부르지 않고, 모자랄 때 `brk()`로 heap의 끝을 올린다. `brk`는 프로세스 heap의 끝을 표시하는 program break에서 온 이름이다.

받은 주소에 처음 접근하면 TLB에 변환이 없어 miss가 나고 결국 OS 쪽으로 넘어온다. 다만 [11주차](/posts/linux-systems-week11-address-space-and-xarray/#tlb-miss와-page-fault는-다르다)에서 구분했듯 TLB miss 자체가 fault는 아니다. 페이지 테이블을 탐색했는데도 유효한 PTE가 없을 때 page fault가 된다.

## 2. 코드 기준: v6.6과 5.4.214

실습 커널은 앞선 글과 같은 Linux `5.4.214`다. 그런데 VMA를 담는 maple tree는 5.4에 없는 자료구조다. 수업의 예제 코드가 한 가지 커널 버전에서 온 것이 아니기 때문이다. 함수 이름·시그니처·파일 경로를 kernel.org의 소스와 대조하면 다음과 같이 나뉜다.

| 내용 | 일치하는 소스 | 5.4.214에서는 |
|---|---|---|
| `brk`, `vma_iterator`, maple tree | v6.6 `mm/mmap.c` | VMA를 rbtree(`mm_rb`)와 연결 리스트로 관리하고 `find_vma()`로 찾는다. |
| `__handle_mm_fault`, `do_pte_missing`, folio | v6.6 `mm/memory.c` | `handle_pte_fault()`가 `do_anonymous_page()`를 직접 부른다. |
| `vma_alloc_zeroed_movable_folio` → `__folio_alloc` → `__alloc_pages` | v6.6 | `alloc_zeroed_user_highpage_movable()` → `alloc_pages_vma()` → `__alloc_pages_nodemask()` |
| fastpath·slowpath 호출부 (`alloc_mask`) | 5.4.214 `__alloc_pages_nodemask()` | 같다. |
| `get_page_from_freelist`부터 `expand`까지 | 5.4.214 `mm/page_alloc.c`, `mmzone.h` | 같다. 단, 목록 연결 필드는 `lru`다. |

- 예제의 maple tree 상태에 보이는 `node = 65 (MAS_UNDERFLOW)`라는 상수는 v6.6·v6.7의 `maple_tree.h`에 있고 v6.5와 v6.8에는 없다. `vma_alloc_folio()`가 `__folio_alloc()`을 부르는 형태는 v6.6에 있고 v6.7에서 바뀐다. 두 조건을 함께 만족하는 태그가 v6.6이다. 6.6.y 안정 버전을 하나씩 확인한 것은 아니다.
- VMA용 maple tree(`mm_struct`의 `mm_mt`)는 v6.1부터 보이고 v6.0까지는 `mm_rb`다.
- `ac->high_zoneidx`, `local_irq_save()`와 `zone->pageset`, free area helper가 `mmzone.h`에 있는 형태는 5.4.214와 같다.
- `__alloc_pages()`는 5.4.214에서는 `__alloc_pages_nodemask()`를 부르는 inline wrapper다. 본체 이름이 `__alloc_pages()`가 된 것은 v5.13부터다.
- 최신 소스의 `page->pcp_list`, `page->buddy_list`는 5.4.214에서 모두 `page->lru`다. 두 이름은 v6.0의 `struct page`에서 처음 보인다. [11주차](/posts/linux-systems-week11-address-space-and-xarray/#상태가-바뀌면-목록에서의-역할도-바뀐다)에서 본 대로 같은 저장 공간을 역할에 따라 다르게 부르는 이름이라 동작 설명은 달라지지 않는다.

정리하면 **"가상 주소를 받고 fault가 나기까지"는 v6.6 코드, "page allocator 안쪽"은 5.4.214 코드**다. 큰 흐름은 두 버전에서 같지만, 함수 이름으로 실습 커널 소스를 검색할 때는 이 차이를 알고 있어야 한다. 아래 코드 블록에는 어느 쪽인지 표시했다.

## 3. 가상 메모리 할당: malloc에서 VMA까지

### malloc과 brk: 주소 범위만 늘어난다

사용자가 요청한 것은 `sizeof(int)`, 4바이트다. 그런데 예제에서 `brk()`가 늘린 heap은 33페이지다.

$$
\texttt{0x565245058000}-\texttt{0x565245037000}=\texttt{0x21000}=135168\ \text{B}=33\times 4096\ \text{B}
$$

첫 `malloc`에서 glibc는 필요한 크기에 128KB(32 pages)를 더해 `brk()`로 요청한다. 요청을 담을 1페이지에 여유분 32페이지를 더한 `1 + 32`개다. 요청마다 시스템 콜을 하면 비싸므로 한 번 올릴 때 여유분을 함께 받아 두고, 이후의 작은 `malloc()`은 커널 진입 없이 이 범위 안에서 처리한다.

> [!NOTE]
> 이 여유분은 glibc의 `M_TOP_PAD`이며 기본값이 `128*1024`바이트다. 또 일정 크기 이상의 요청은 `brk()` 대신 `mmap()`으로 따로 받는다(`M_MMAP_THRESHOLD`). "malloc은 항상 brk를 부른다"가 아니라 "작은 요청에서 heap이 모자랄 때 brk를 쓴다"가 정확하다([mallopt(3)](https://man7.org/linux/man-pages/man3/mallopt.3.html)).

커널 쪽에서 바뀌는 것은 `mm_struct`의 몇 개 필드와 VMA 하나다.

| `mm_struct` 필드 | 변화 |
|---|---|
| `brk` | heap의 현재 끝. `0x565245058000`으로 올라간다. `start_brk`(heap 시작점)는 그대로다. |
| `mm_mt` | VMA를 담는 maple tree. heap VMA가 하나 추가된다. |
| `map_count` | VMA 개수. +1 |
| `total_vm`, `data_vm` | 가상 메모리 페이지 수 통계. 각각 +33 |

예제의 주소 배치는 다음과 같다. Canonical 영역의 경계는 [11주차](/posts/linux-systems-week11-address-space-and-xarray/)와 같은 5단계 페이징 기준이다.

```text
0xff00000000000000 ~ 0xffffffffffffffff   high canonical area (커널 공간)
                                          non-canonical area
0x0000000000000000 ~ 0x00ffffffffffffff   low canonical area (사용자 공간)
    0x00007fd1ac400000 ~                  stack VMA
    0x0000565245058000                    newbrk: heap VMA의 끝
        heap VMA, 33 pages
    0x0000565245037000                    oldbrk: heap VMA의 시작
    ~ 0x0000565244c9ffff                  data VMA의 끝, 그 아래로 text
```

늘어난 `total_vm`은 **가상** 페이지 수다. 33페이지 가운데 물리 페이지가 붙은 것은 아직 하나도 없다.

### VMA와 maple tree

**VMA(`struct vm_area_struct`)** 는 프로세스 주소 공간에서 같은 성격을 가진 연속 구간 하나를 나타낸다. `vm_start`부터 `vm_end` 직전까지가 그 구간이다. Stack, data, heap이 각각 VMA이고 그 사이의 빈 주소는 어떤 VMA에도 속하지 않는다.

커널은 "이 주소가 어느 VMA에 속하는가", "이 범위가 비어 있는가"를 자주 물어야 한다. v6.6 커널은 이를 **maple tree**로 관리한다. 겹치지 않는 범위를 저장하는 데 맞춘 B-tree 계열 자료구조다([Maple Tree 문서](https://docs.kernel.org/core-api/maple_tree.html)).

- `pivot[]`: 각 슬롯이 담당하는 주소 범위의 **마지막 주소**
- `slot[]`: 자식 노드 또는 VMA 포인터. 그 범위에 VMA가 없으면 `NULL`

슬롯 `i`의 범위는 "앞 pivot의 다음 주소부터 `pivot[i]`까지"다. 예를 들면 이런 모양이다.

```text
internal node   pivot[]  0x12fff   0x21fff   0x37fff   0x39fff  ...
                slot[]   leaf A    leaf B    leaf C    leaf D

leaf B          pivot[]  0x13fff   0x17fff   0x18fff   0x19fff  ...
                slot[]   VMA       NULL      NULL      NULL
                         └ 0x13000~0x13fff를 담당하는 vm_area_struct
```

주소 `0x13800`을 찾는다고 하자. Internal node에서 `0x12fff`보다 크고 `0x21fff` 이하이므로 leaf B로 내려간다. Leaf B에서 `0x13fff` 이하이므로 첫 슬롯이고 거기에 VMA가 있다. 주소가 `0x15000`이었다면 둘째 슬롯(`0x14000~0x17fff`)이고 값이 `NULL`이므로 매핑되지 않은 주소다. 경계만 비교하며 내려가므로 주소 하나하나를 저장할 필요가 없다.

### brk 시스템 콜이 하는 일

`brk` 시스템 콜의 뼈대다(v6.6 `mm/mmap.c`). 변수 선언은 뺐고, 주석의 값은 예제 실행의 값이다.

```c
SYSCALL_DEFINE1(brk, unsigned long, brk)            /* brk = 0x565245058000 */
{
    ...
    origbrk = mm->brk;                  /* 현재 break: 0x565245037000 */
    min_brk = mm->start_brk;            /* heap 시작점: 0x565245037000 */
    ...
    newbrk = PAGE_ALIGN(brk);           /* 0x565245058000 */
    oldbrk = PAGE_ALIGN(mm->brk);       /* 0x565245037000 */
    ...
    vma_iter_init(&vmi, mm, oldbrk);
    next = vma_find(&vmi, newbrk + PAGE_SIZE + stack_guard_gap);    /* NULL */
    brkvma = vma_prev_limit(&vmi, mm->start_brk);                   /* NULL */
    if (do_brk_flags(&vmi, brkvma, oldbrk, newbrk - oldbrk, 0) < 0)
        goto out;
    mm->brk = brk;
    ...
    return brk;
out:
    ...
    return origbrk;
}
```

1. **현재 상태를 읽고 페이지 단위로 맞춘다.** VMA는 페이지 단위이므로 `PAGE_ALIGN()`으로 올림한다. `origbrk`는 실패했을 때 돌려줄 원래 값이다.
2. **늘릴 자리가 비었는지 확인한다.** `vma_find()`는 `oldbrk`부터 지정한 끝 주소 사이에 다른 VMA가 있는지 찾는다. 예제에서는 `next = NULL`, 겹치는 VMA가 없다.
3. **앞쪽 VMA를 찾는다.** `vma_prev_limit()`은 heap 시작점 이후에서 바로 앞의 VMA를 찾는다. 이미 heap VMA가 있으면 새로 만들지 않고 그것을 늘릴 수 있기 때문이다. 첫 `malloc`인 예제에서는 `brkvma = NULL`이다.
4. **`do_brk_flags()`로 VMA를 만들어 등록하고 `mm->brk`를 새 값으로 바꾼다.**

`stack_guard_gap`은 `256UL << PAGE_SHIFT`, 4KiB 페이지에서 1048576바이트(1MiB)다. Stack과 heap 사이를 띄워 두는 1MiB의 guard gap이다. 따라서 `vma_find()`에 넘기는 끝 주소는 `0x565245058000 + 0x1000 + 0x100000 = 0x565245159000`이다.

`vma_iterator` 안의 `ma_state`에는 탐색할 tree와 지금 보고 있는 범위의 시작(`index`)·끝(`last`)이 들어 있다. 탐색 전후의 leaf node는 다음과 같다. `oldbrk`가 속한 곳은 가운데의 `NULL` 구간이므로, 탐색 뒤 `index`와 `last`는 그 구간의 양 끝 `0x0000565244ca0000`, `0x00007fd1ac3fffff`가 된다.

```text
탐색 전  pivot[]  0x0000565244c9ffff   0x00007fd1ac3fffff   0x00ffffffffffffff
         slot[]   data VMA             NULL (빈 구간)        stack VMA

등록 후  slot[]   data VMA │ NULL │ heap VMA (새로 추가) │ NULL │ stack VMA
```

`do_brk_flags()`는 `addr = 0x0000565245037000`, `len = 0x21000`(33 pages)으로 불린다. 넘겨받은 `vma`가 `NULL`이므로 `vm_area_alloc()`으로 새 VMA를 만들고, `vm_start = addr`, `vm_end = addr + len`을 채운 뒤 `vma_iter_store_gfp()`로 maple tree에 기록한다. 이어서 `mm->map_count++`, `total_vm`과 `data_vm`에 `len >> PAGE_SHIFT`(33)를 더한다.

Tree에서는 가운데의 `NULL` 구간 하나가 `NULL / heap VMA / NULL` 셋으로 나뉘어 슬롯이 다섯 개가 된다. `vm_start`·`vm_end`로 계산하면 새로 생기는 pivot은 `0x0000565245036fff`(앞쪽 빈 구간의 끝)와 `0x0000565245057fff`(heap VMA의 끝)다.

여기까지가 "가상 메모리 할당"이다. `do_brk_flags()` 어디에도 물리 페이지를 받거나 PTE를 채우는 코드가 없다. 장부에 "이 범위는 이 프로세스의 heap"이라고 적었을 뿐이다.

## 4. 첫 접근: page fault에서 PTE까지

### __handle_mm_fault: 페이지 테이블을 내려간다

`*p = 3`을 실행하면 CPU가 주소를 변환하려 하지만 해당 PTE가 없다. Page fault가 나고 커널의 `__handle_mm_fault()`까지 들어온다. 예제에서 인자는 `address = 0x0000565245037008`, `flags = 0x255`다. `0x255`를 비트로 풀면 다섯 개의 flag다.

| flag | 값 | 의미 |
|---|---:|---|
| `FAULT_FLAG_WRITE` | `0x001` | 쓰기 접근에서 난 fault |
| `FAULT_FLAG_ALLOW_RETRY` | `0x004` | 처리 중 기다려야 하면 재시도를 허용 |
| `FAULT_FLAG_KILLABLE` | `0x010` | 기다리는 동안 SIGKILL로 중단 가능 |
| `FAULT_FLAG_USER` | `0x040` | 사용자 공간에서 발생 |
| `FAULT_FLAG_INTERRUPTIBLE` | `0x200` | 기다리는 동안 signal로 중단 가능 |

합이 `0x255`다. 마지막 flag는 5.4.214에 없으므로 이 값도 예제가 최신 커널에서 나왔음을 보여 준다. 함수는 fault 정보를 `struct vm_fault`에 모은 뒤 페이지 테이블을 위에서부터 내려간다(v6.6 `mm/memory.c`).

```c
/* __handle_mm_fault() 발췌. 사이의 오류 검사는 줄였다 */
struct vm_fault vmf = {
    .vma = vma,
    .address = address & PAGE_MASK,     /* 0x0000565245037000: 페이지 경계로 내린 값 */
    .real_address = address,            /* 0x0000565245037008: 실제 접근 주소 */
    .flags = flags,                     /* 0x255 */
    .pgoff = linear_page_index(vma, address),   /* 0x565245037 */
    .gfp_mask = __get_fault_gfp_mask(vma),      /* 0xcc0 = GFP_KERNEL */
};
...
pgd = pgd_offset(mm, address);
p4d = p4d_alloc(mm, pgd, address);
vmf.pud = pud_alloc(mm, p4d, address);
vmf.pmd = pmd_alloc(mm, vmf.pud, address);
...
return handle_pte_fault(&vmf);
```

[11주차](/posts/linux-systems-week11-address-space-and-xarray/#주소의-비트가-페이지-테이블을-고른다)의 방식 `(VA >> shift) & 0x1ff`로 `0x0000565245037000`의 단계별 인덱스를 구하면 다음과 같다.

| PGD | P4D | PUD | PMD | PTE | offset |
|---:|---:|---:|---:|---:|---|
| 0 | 172 | 329 | 40 | 55 | `0x000` (실제 접근은 `0x008`) |

`pgd_offset()`은 최상위 테이블에서 항목을 고른다. `p4d_alloc()`·`pud_alloc()`·`pmd_alloc()`은 **다음 단계 테이블이 있으면 그 항목을 돌려주고 없으면 테이블을 새로 만들어 연결**한다. 예제에서는 `pgd[0]`, `p4d[172]`, `pud[329]`까지 채워져 있고 `pmd[40]`이 `0`이다. 이 주소를 담당할 **PTE table 자체가 아직 없다**는 뜻이다. 테이블 한 장은 8바이트 항목 512개, 즉 한 페이지다.

PTE 인덱스는 10진수 55, 16진수 `0x37`이다. 다른 단계의 인덱스는 10진수로 쓰면서 이 값만 `37`로 적는 경우가 있는데, 그때는 `0x37`을 접두어 없이 적은 것으로 읽는다.

> [!NOTE]
> 예제는 이 fault를 `*p = 3`의 결과로 설명한다. 다만 주소 끝이 `0x008`인 점은 따로 볼 만하다. 64비트 glibc의 `malloc()`은 16의 배수인 주소를 돌려주므로 `p`가 `...008`일 수는 없다([glibc 매뉴얼](https://sourceware.org/glibc/manual/latest/html_node/Aligned-Memory-Blocks.html)). 실제 추적에서는 사용자의 대입보다 앞서 allocator가 블록 앞쪽에 관리 정보를 쓰면서 heap의 첫 페이지를 건드렸을 가능성이 있다(추정). 어느 쪽이든 "`brk()`로 받은 범위의 첫 쓰기에서 fault가 난다"는 요지는 같다.

이렇게 디스크 I/O 없이 끝나는 fault를 **minor fault**, 파일이나 swap에서 내용을 읽어 와야 하는 fault를 **major fault**라고 한다([getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html)). 또 fault가 났다고 항상 페이지를 주는 것은 아니다. 접근한 주소가 어떤 VMA에도 속하지 않거나 권한이 맞지 않으면 할당하지 않는다. [3절](#3-가상-메모리-할당-malloc에서-vma까지)에서 VMA를 먼저 만든 이유다.

### PTE 단계: 익명 페이지를 만들어 연결한다

`handle_pte_fault()`는 PMD 항목이 비어 있으면(`pmd_none(*vmf->pmd)`) `vmf->pte = NULL`로 두고 `do_pte_missing()`을 부른다. 거기서 `vma_is_anonymous(vmf->vma)`가 참이면 `do_anonymous_page()`로 간다. Heap은 파일과 연결되지 않은, 즉 file-backed가 아닌 영역이므로 익명 VMA다. 파일 매핑이었다면 page cache에서 내용을 가져오는 다른 경로로 간다. 두 종류의 차이는 [11주차](/posts/linux-systems-week11-address-space-and-xarray/#1-페이지의-두-종류-anonymous와-file-backed)에 있다. `do_anonymous_page()`의 핵심은 여섯 줄이다(v6.6).

| 순서 | 코드 | 하는 일 |
|---:|---|---|
| 1 | `vma = vmf->vma` | fault가 난 VMA를 꺼낸다. |
| 2 | `pte_alloc(vma->vm_mm, vmf->pmd)` | PTE table이 없으면 페이지 한 장을 받아 PMD 항목에 연결한다. 예: `pmd[40] = 0x4a192000` |
| 3 | `vma_alloc_zeroed_movable_folio(vma, vmf->address)` | 사용자 데이터를 담을, 0으로 채운 페이지를 받는다. |
| 4 | `mk_pte(&folio->page, vma->vm_page_prot)` | 새 페이지의 프레임 위치와 VMA의 접근 권한으로 PTE 값을 만든다. 예: `0x5b291000` |
| 5 | `pte_offset_map_lock(...)` | PTE table에서 이 주소의 항목 위치를 얻고 page table lock을 잡는다. |
| 6 | `set_pte_at(...)` | 그 항목에 4의 값을 기록한다. |

2와 3은 둘 다 page allocator를 부른다. **이 fault 하나에서 물리 페이지가 두 장** 나간다. 하나는 PTE table용, 하나는 사용자 데이터용이다. 6이 끝나면 PTE가 valid가 되고, fault에서 돌아간 CPU가 같은 명령을 다시 실행해 이번에는 쓰기가 성공한다.

**folio**는 페이지 하나 또는 하나로 묶어 다루는 여러 페이지(compound page)를 대표하는 타입이다. folio와 page의 관계는 1:1 또는 1:N이다. 여기서는 order 0이므로 페이지 한 장과 같다.

3번 줄이 allocator까지 내려가는 과정은 다음과 같다.

```text
vma_alloc_zeroed_movable_folio(vma, vaddr)                       arch/x86/include/asm/page.h
  = vma_alloc_folio(GFP_HIGHUSER_MOVABLE | __GFP_ZERO, 0, vma, vaddr, false)
      └─ __folio_alloc(gfp, order, preferred_nid, nmask)         mm/mempolicy.c
            └─ __alloc_pages(gfp | __GFP_COMP, order, preferred_nid, nodemask)   mm/page_alloc.c
```

- **order 0**: 페이지 한 장.
- **`GFP_HIGHUSER_MOVABLE`**: 사용자 데이터용이고 나중에 다른 프레임으로 옮길 수 있는 페이지. [10주차](/posts/linux-systems-week10-memory-management/#order-안의-migration-type)의 migratetype으로는 `MIGRATE_MOVABLE` 목록에서 찾는다.
- **`__GFP_ZERO`**: 내용을 0으로 채워 달라는 요청. 그 프레임을 직전에 쓰던 프로세스나 커널의 데이터가 새 주인에게 보이면 안 되기 때문이다.

`vmf.gfp_mask`의 `GFP_KERNEL`은 fault 처리 중 다른 용도에 쓰는 조건이고, 사용자 페이지 자체는 위의 `GFP_HIGHUSER_MOVABLE | __GFP_ZERO`로 요청한다. 둘을 같은 것으로 읽지 않는다.

> [!NOTE]
> 첫 접근이 읽기였다면 결과가 다르다. `do_anonymous_page()`에는 위 표에서 줄인 분기가 하나 있는데, 쓰기가 아닌 fault는 내용이 모두 0인 공용 zero page를 매핑한다. 이때는 새 페이지를 받지 않고, 그 주소에 처음 쓸 때 전용 페이지를 받는다. 예제는 `FAULT_FLAG_WRITE`가 켜져 있으므로 곧바로 새 페이지를 받는다.

## 5. Page allocator의 fastpath

여기부터는 5.4.214 코드다.

### __alloc_pages: fastpath와 slowpath

Page allocator의 입구는 두 번 시도하는 구조다. 먼저 `get_page_from_freelist(alloc_mask, order, alloc_flags, &ac)`를 부르고, 페이지를 얻지 못했을 때만 `__alloc_pages_slowpath(alloc_mask, order, &ac)`로 간다.

| 경로 | 하는 일 |
|---|---|
| Fastpath | PCP list 또는 buddy allocator의 free area에서 빈 페이지를 꺼낸다. |
| Slowpath | 각 node의 LRU list를 훑어 inactive LRU의 꼬리에 있는 가장 cold한 페이지를 고른다. Dirty page면 내용을 디스크에 쓴다. 그 페이지를 LRU에서 빼 zone의 free area에 넣는다. |

Fastpath가 빠른 이유는 **이미 비어 있는 페이지를 목록에서 떼어 내기만 하기 때문**이다. 누군가 쓰던 페이지를 비우는 일이 없으므로 디스크 I/O도 긴 대기도 없다. Slowpath는 빈 페이지를 "만들어야" 하는 경로라서 swap 등 I/O가 따라붙는다. 코드가 fastpath의 결과를 `likely(page)`로 검사하는 것은 대부분의 요청이 여기서 끝난다는 기대를 담고 있다.

표의 slowpath 설명은 회수(reclaim)의 요지만 줄인 것이다. `kswapd`·direct reclaim·watermark의 관계는 [10주차](/posts/linux-systems-week10-memory-management/#zone-구조와-watermark)에서 다뤘다. 5.4.214 소스에서 첫 시도는 zone의 LOW watermark(`ALLOC_WMARK_LOW`)를 기준으로 한다. Slowpath는 요청 조건이 허용하면 `kswapd`를 깨우고, 더 낮은 MIN watermark 기준으로 다시 시도하는 것부터 시작한다.

### get_page_from_freelist: zone을 고른다

Fastpath의 본체는 zonelist를 따라 zone을 하나씩 살피는 루프다.

```text
get_page_from_freelist()
retry:
  for_next_zone_zonelist_nodemask(): zonelist의 다음 zone
      ├─ zonelist가 끝났다 ───────────────────→ NULL 반환
      ├─ 이 zone의 dirty 한도를 넘었다 ───────→ 다음 zone으로
      └─ rmqueue(): PCP 또는 buddy에서 꺼낸다
            ├─ 얻지 못했다 ────────────────────→ 다음 zone으로
            └─ 얻었다 → prep_new_page() ───────→ page 반환
```

**탐색 순서**는 zonelist가 정한다. [10주차](/posts/linux-systems-week10-memory-management/#zonelist-출력-읽기)의 4-node 머신이라면 node 0의 Normal → DMA32 → DMA를 본 뒤 node 1, 2, 3의 Normal로 넘어간다. 시작 zone은 보통 Normal zone이다.

**Dirty 한도 검사.** 5.4.214 소스에서 이 검사는 요청에 `__GFP_WRITE`가 있을 때만 켜진다. [뒤에서 볼](#generic_perform_write-한-페이지씩-네-단계) "쓰기용 page cache 페이지" 요청이 그 경우이고, 한 node에 dirty page가 몰리지 않게 하려는 장치다. 익명 페이지 요청은 이 검사를 건너뛴다. 위 흐름에는 zone의 한도라고 적었지만 실제 조건은 zone이 아니라 그 zone이 속한 **node** 단위(`node_dirty_ok()`)다.

**Watermark 검사.** 위 흐름에서는 줄였지만 소스에는 바로 다음에 watermark 검사가 있다. 코드에 선언만 보이는 `unsigned long mark;`가 그 변수이고, `zone_watermark_fast(zone, order, mark, ...)`로 확인한다. Zone에 빈 페이지가 남아 있어도 **그 수가 watermark와 예약분을 넘지 못하면** 보통 그 zone을 건너뛴다. 긴급한 요청과 회수 작업을 위한 몫을 남겨 두는 것이다. 모든 zone에서 통과하지 못하면 `NULL`이 반환되고 slowpath로 간다.

`rmqueue()`가 페이지를 돌려주면 `prep_new_page()`가 사용할 준비를 한다. 페이지를 0으로 초기화하는 것도 여기서다. 다만 0으로 채우는 것은 모든 할당이 아니라 `__GFP_ZERO`가 있는 요청(또는 `init_on_alloc` 설정이 켜진 경우)이다.

Page cache 할당에서도 order는 0이다. 익명 페이지든 page cache 페이지든 요청의 대부분은 한 장짜리이고, 이 사실이 바로 아래의 설계로 이어진다.

### rmqueue와 per-CPU page list

`rmqueue()`는 order에 따라 길을 나눈다. **order = 0**이면 per-CPU page list(PCP)에서 꺼내고, **order > 0**이면 buddy allocator를 직접 쓴다.

Buddy의 free list는 zone마다 하나이고 `zone->lock`이라는 spinlock으로 보호한다. 모든 CPU가 페이지 한 장이 필요할 때마다 이 lock을 잡으면 코어가 많을수록 기다리는 시간이 커진다. 그런데 요청의 대부분은 order 0이다. 그래서 각 zone은 **CPU마다(per core) 작은 예비 목록**을 둔다. CPU는 자기 목록에서 꺼내므로 다른 CPU와 겹치지 않고 `zone->lock`이 필요 없다. 목록이 비었을 때만 buddy에서 여러 장을 한꺼번에 가져온다.

5.4.214의 `struct per_cpu_pages`는 목록의 페이지 수 `count`, 이 수를 넘으면 buddy로 돌려보내는 기준 `high`, buddy와 한 번에 주고받는 묶음 크기 `batch`, 그리고 migratetype별 목록 `lists[]`를 가진다. 꺼내는 코드는 다음과 같다.

```c
/* 5.4.214 mm/page_alloc.c */
static struct page *__rmqueue_pcplist(struct zone *zone, int migratetype,
            unsigned int alloc_flags,
            struct per_cpu_pages *pcp, struct list_head *list)
{
    struct page *page;

    do {
        if (list_empty(list)) {                 /* 비었으면 buddy에서 채운다 */
            pcp->count += rmqueue_bulk(zone, 0, pcp->batch, list,
                                       migratetype, alloc_flags);
            if (unlikely(list_empty(list)))
                return NULL;
        }
        page = list_first_entry(list, struct page, lru);    /* 맨 앞 한 장 */
        list_del(&page->lru);
        pcp->count--;
    } while (check_new_pcp(page));              /* 쓸 수 있는 페이지인지 검사 */

    return page;
}
```

이 함수를 부르는 `rmqueue_pcplist()`는 `local_irq_save(flags)`로 인터럽트를 막고, `this_cpu_ptr(zone->pageset)->pcp`로 **이 CPU의 목록**을 얻어 `pcp->lists[migratetype]`을 넘긴 뒤 `local_irq_restore(flags)`로 되돌린다. 인터럽트를 막는 이유는 이 목록을 lock 없이 다루기 때문이다. 다른 CPU는 이 목록을 건드리지 않으므로 막아야 할 것은 **같은 CPU에서 끼어드는 실행**뿐이다. 목록을 고치는 도중 인터럽트 핸들러가 같은 목록에서 페이지를 꺼내거나 넣으면 목록이 깨진다. 코드의 `lru`는 [2절](#2-코드-기준-v66과-54214)에서 말한 필드 이름 차이로, v6.0 이후에는 `list_del(&page->lru)`의 `lru` 자리가 `pcp_list`다.

목록이 비었을 때 부르는 `rmqueue_bulk()`는 `spin_lock(&zone->lock)`을 **한 번 잡은 상태에서** `count`번 반복해 `__rmqueue()`로 한 장씩 꺼내 목록 뒤에 붙이고, lock을 푼 뒤 넣은 장수를 돌려준다. 이때의 인자는 list가 per-cpu page list, order가 0, count가 `pcp->batch`(64 pages)다. Lock 한 번으로 이후 `batch`번의 요청을 lock 없이 처리하는 셈이다.

64는 어림값이다. 5.4.214의 `zone_batchsize()`는 묶음 크기를 $2^n-1$ 꼴로 맞춘다. 관리하는 메모리가 1GiB 이상인 zone에서 계산하면 63이고 `high`는 그 6배인 378이다. 실제 값은 `/proc/zoneinfo`의 `batch`·`high`에서 볼 수 있다.

> [!NOTE]
> 반납도 같은 목록을 거친다. 해제한 order-0 페이지는 먼저 그 CPU의 PCP 목록에 들어가고, `count`가 `high` 이상이 되면 `batch`장을 buddy로 돌려보낸다. [10주차](/posts/linux-systems-week10-memory-management/#procbuddyinfo-페이지-수가-아니라-블록-수)에서 "buddy 목록의 합과 실제 빈 메모리가 같지 않다"고 한 이유 가운데 하나다. 이 부분은 버전에 따라 많이 달라졌다. v6.6의 `rmqueue()`는 작은 order 일부도 PCP로 처리하고 인터럽트를 막는 대신 PCP 전용 spinlock을 쓴다. 이 글의 설명은 5.4.214 기준이다.

### buddy에서 꺼내기: __rmqueue와 __rmqueue_smallest

PCP를 채울 때든 order가 큰 요청이든, buddy에서 블록을 떼어 내는 함수는 `__rmqueue()`다. `zone->lock`을 잡은 상태에서 불린다.

먼저 `__rmqueue_smallest()`로 요청한 migratetype의 목록에서 시도한다. 실패하면 migratetype이 `MIGRATE_MOVABLE`일 때 `__rmqueue_cma_fallback()`을 시도하고, 그래도 없으면 `__rmqueue_fallback()`으로 다른 migratetype의 목록에서 가져온 뒤 처음부터 다시 시도한다.

Buddy의 구조는 [10주차](/posts/linux-systems-week10-memory-management/#4-buddy-allocator-연속-블록과-단편화)와 같다. Zone에는 order별 `free_area`가 있고, 각 `free_area`는 migratetype별 목록 `free_list[]`와 블록 개수 `nr_free`를 가진다. `__rmqueue_smallest()`는 요청한 order부터 위로 올라가며 빈 블록을 찾는다(5.4.214).

```c
for (current_order = order; current_order < MAX_ORDER; ++current_order) {
    area = &(zone->free_area[current_order]);
    page = get_page_from_free_area(area, migratetype);
    if (!page)
        continue;                           /* 이 order에는 없다. 한 단계 위로 */
    del_page_from_free_area(page, area);
    expand(zone, page, order, current_order, area, migratetype);
    set_pcppage_migratetype(page, migratetype);
    return page;
}
return NULL;                                /* 모든 order에서 실패 */
```

| 호출 | 하는 일 |
|---|---|
| `get_page_from_free_area()` | 해당 migratetype 목록의 첫 블록을 본다. 목록이 비었으면 `NULL`. |
| `del_page_from_free_area()` | 블록을 목록에서 뗀다. `PG_buddy` 표시를 지우고, `private`에 적어 둔 order를 0으로 되돌리고, `nr_free`를 1 줄인다. |
| `expand()` | 찾은 블록이 요청보다 크면 쪼개서 남는 쪽을 낮은 order의 목록에 돌려놓는다. |
| `set_pcppage_migratetype()` | 이 페이지의 migratetype을 페이지에 적어 둔다. 나중에 PCP 목록에 넣을 때 쓴다. |

Buddy 목록에 있는 블록은 **첫 페이지의 `struct page`** 가 대표한다. 그 페이지의 `private`에 order를 적고 `PG_buddy`를 켜 두므로, 목록에서 블록 하나를 꺼냈을 때 크기를 알 수 있다.

### expand: 큰 블록을 반으로 쪼갠다

```c
/* 5.4.214 mm/page_alloc.c. 검사 코드는 뺐다 */
static inline void expand(struct zone *zone, struct page *page,
                          int low, int high, struct free_area *area, int migratetype)
{
    unsigned long size = 1 << high;     /* high = 3이면 8페이지 */

    while (high > low) {
        area--;                         /* 한 단계 낮은 order의 free_area */
        high--;
        size >>= 1;                     /* 반으로 */
        add_to_free_area(&page[size], area, migratetype);   /* 뒤쪽 절반을 목록에 */
        set_page_order(&page[size], high);                  /* 그 절반의 order를 기록 */
    }
}
```

`low`는 요청한 order, `high`는 실제로 찾은 블록의 order다. 블록을 반으로 나눌 때마다 **뒤쪽 절반을 한 단계 낮은 목록에 돌려놓고 앞쪽 절반으로 계속 진행**한다.

order 0 요청인데 `free_area[0]`부터 `free_area[2]`까지가 비어 있고 `free_area[3]`에 8페이지 블록이 있는 상황을 보자. Order 0, 1, 2에는 블록이 없어서 그대로 통과한다. `get_page_from_free_area()`로 `page[0]~page[7]` 블록을 얻고, `del_page_from_free_area()`로 목록에서 뗀 뒤, `expand(zone, page, 0, 3, ...)`가 세 번 반복한다.

| 반복 | 진입 시 `high` | 나눈 뒤 `size` | 목록에 돌려놓는 절반 | 들어가는 곳 |
|---:|---:|---:|---|---|
| 1 | 3 | 4 | `page[4]~page[7]` | `free_area[2]` |
| 2 | 2 | 2 | `page[2]~page[3]` | `free_area[1]` |
| 3 | 1 | 1 | `page[1]` | `free_area[0]` |

남은 `page[0]` 한 장이 반환된다. 8페이지가 다음과 같이 나뉜 것이다.

$$
2^3 = \underbrace{4}_{\text{order 2}} + \underbrace{2}_{\text{order 1}} + \underbrace{1}_{\text{order 0}} + \underbrace{1}_{\text{반환}}
$$

PFN으로 보면 이렇다. 블록이 PFN 800에서 시작했다면 PFN 804·805·806·807이 order 2, 802·803이 order 1, 801이 order 0 블록으로 목록에 들어가고 PFN 800이 반환된다. [10주차](/posts/linux-systems-week10-memory-management/#procbuddyinfo-페이지-수가-아니라-블록-수)의 `/proc/buddyinfo`로 보면 order 3 칸이 1 줄고 order 2·1·0 칸이 1씩 늘어난다. 빈 페이지의 총수는 8에서 7로 한 장만 줄었다.

돌려놓는 쪽은 꺼낼 때의 반대다. `add_to_free_area()`는 블록을 목록에 넣고 `nr_free`를 1 늘리며, `set_page_order()`는 그 블록 첫 페이지의 `private`에 order를 적고 `PG_buddy`를 켠다. `private`을 쓰는 `set_page_private()` 매크로는 5.4.214에서 `include/linux/mm_types.h`에 있다. 이렇게 쪼개 둔 조각은 나중에 짝(buddy)이 모두 비면 다시 합쳐진다([10주차](/posts/linux-systems-week10-memory-management/#해제와-병합)).

### 전체 호출 경로

지금까지의 함수를 호출 순서대로 이으면 다음과 같다. 괄호는 [2절](#2-코드-기준-v66과-54214)에서 구분한 소스 버전이다.

```text
p = malloc(4)  →  brk() → do_brk_flags(): VMA 생성, maple tree 등록              (v6.6)
*p = 3         →  page fault
  └─ __handle_mm_fault(): PGD → P4D → PUD → PMD 확인·할당                        (v6.6)
       └─ handle_pte_fault() → do_pte_missing() → do_anonymous_page()
            ├─ pte_alloc(): PTE table용 페이지
            ├─ vma_alloc_zeroed_movable_folio() → vma_alloc_folio() → __folio_alloc()
            │    └─ __alloc_pages()
            │         ├─ get_page_from_freelist(): zone 선택 → rmqueue()         (5.4.214)
            │         │    ├─ order 0: rmqueue_pcplist() → __rmqueue_pcplist()
            │         │    │     └─ 비었으면 rmqueue_bulk() → __rmqueue()
            │         │    └─ order > 0: zone->lock → __rmqueue() → __rmqueue_smallest() → expand()
            │         └─ __alloc_pages_slowpath(): fastpath가 실패했을 때만
            └─ mk_pte() → set_pte_at(): PTE를 valid로
```

## 6. Buffered write와 dirty page

여기서부터는 반대쪽 문제다. 페이지를 받는 경로가 아니라, 파일에 쓰면서 생기는 dirty page를 커널이 어떻게 조절하는지 본다.

### Page cache와 writeback

먼저 [11주차](/posts/linux-systems-week11-address-space-and-xarray/#file-backed-page-다시-읽어-올-원본이-있다)에서 본 file-backed page를 복습한다. 파일을 읽으면 내용이 RAM의 **page cache**에 들어가고, 쓸 때도 먼저 page cache의 페이지만 고친다. 고친 페이지는 **dirty**로 표시된다. 디스크와 내용이 같은 페이지가 clean page, 디스크 쪽이 오래된 내용이라 갱신이 필요한 페이지가 dirty page이고, dirty page를 저장장치에 반영하는 일이 **writeback**이다.

Clean page는 버려도 다시 읽어 올 수 있지만 dirty page는 먼저 써야 회수할 수 있다. 앞의 [slowpath 설명](#__alloc_pages-fastpath와-slowpath) 가운데 "dirty page면 디스크에 쓴다"가 이 대목이다. Dirty page가 메모리를 너무 많이 차지하면 빈 페이지를 만드는 일이 느려지므로 그 양을 조절할 필요가 생긴다.

### write()가 ext4에 닿기까지

`open()`은 파일을 열고 **file descriptor**, 즉 프로세스의 file descriptor table을 가리키는 작은 음이 아닌 정수를 돌려준다. `write(fd, buf, count)`는 그 파일에 `buf`부터 최대 `count`바이트를 쓰고, 성공하면 쓴 바이트 수를 돌려준다. 오류 시 -1은 사용자 프로그램이 보는 값이고 커널 함수 사이에서는 음수 오류 코드가 전달된다.

```text
사용자   write(fd, buf, count)
──────────────────────────────────────────────────────────────────────────
VFS      ksys_write()            파일의 offset을 얻어 넘기고, 끝난 뒤 offset 갱신
           └─ vfs_write()        쓰기 가능 여부 검사, file_start_write()/file_end_write()
                └─ __vfs_write() file_operations의 write 또는 write_iter를 고른다
                     └─ new_sync_write() → call_write_iter()
──────────────────────────────────────────────────────────────────────────
ext4                 └─ ext4_file_write_iter()
                          └─ __generic_file_write_iter() → generic_perform_write()
```

VFS는 파일시스템 종류를 모른 채 `file->f_op`의 함수 포인터만 호출한다. `write`가 있으면 그것을, 없고 `write_iter`가 있으면 `new_sync_write()`를 거쳐 그것을 부른다. 실습 모듈 pxt4가 ext4 대신 불리는 것도 같은 원리이고, pxt4로 마운트한 파일에서는 `write_iter`가 `pxt4_file_write_iter()`를 가리킨다. 이 경로의 함수 이름은 5.4.214의 `fs/read_write.c`·`fs/ext4/file.c`와 일치한다.

### generic_perform_write: 한 페이지씩 네 단계

Buffered write의 실제 작업은 `generic_perform_write()`의 루프에서 일어난다. 쓸 데이터를 페이지 단위로 나누어 페이지마다 네 단계를 반복한다.

| 단계 | 호출 | 하는 일 |
|---:|---|---|
| 1 | `write_begin` (`ext4_write_begin()`) | 쓸 위치의 페이지를 page cache에서 얻는다. |
| 2 | `iov_iter_copy_from_user_atomic()` | 사용자 버퍼의 데이터를 그 페이지에 복사한다. |
| 3 | `write_end` (`ext4_write_end()`) | 페이지를 dirty로 표시한다. |
| 4 | `balance_dirty_pages_ratelimited()` | 시스템의 dirty 상태를 주기적으로 점검하고 필요하면 writeback을 시작시킨다. Dirty page를 만드는 프로세스는 새로 dirty가 된 페이지마다 한 번씩 이 함수를 불러야 한다. |

```c
/* 5.4.214 mm/filemap.c 의 골격. 오류 검사 등은 ... 로 줄였다 */
do {
    ...
    status = a_ops->write_begin(file, mapping, pos, bytes, flags, &page, &fsdata);
    ...
    copied = iov_iter_copy_from_user_atomic(page, i, offset, bytes);
    ...
    status = a_ops->write_end(file, mapping, pos, bytes, copied, page, fsdata);
    ...
    balance_dirty_pages_ratelimited(mapping);
} while (iov_iter_count(i));

return written ? written : status;
```

이 루프에는 **저장장치에 쓰고 완료를 기다리는 단계가 없다.** 데이터는 page cache로 복사되고 페이지에 dirty 표시가 붙을 뿐이다. `write()`가 성공을 돌려줬다는 것만으로 데이터가 디스크에 있다고 말할 수 없고, 저장까지 보장받으려면 `fsync()` 같은 동기화가 따로 필요하다. 4단계는 쓰는 쪽이 자기가 만든 dirty page를 신고하는 자리이고, 커널이 writer를 늦출 수 있는 자리다.

앞에서 본 page allocator와 만나는 곳이 1단계다. Page cache에 해당 페이지가 없으면 5.4.214의 `grab_cache_page_write_begin()` → `pagecache_get_page()`가 `__GFP_WRITE`를 붙여 새 페이지를 요청한다. 이 요청은 order 0이고 [5절](#5-page-allocator의-fastpath)의 경로를 그대로 탄다. [`get_page_from_freelist()`](#get_page_from_freelist-zone을-고른다)의 dirty 한도 검사가 켜지는 요청이 이것이다.

> [!NOTE]
> 5.4.214의 ext4는 마운트 옵션에 따라 다른 함수 묶음을 연결하며, 지연 할당(delalloc)이 켜져 있으면 표의 이름 대신 `ext4_da_write_begin()`·`ext4_da_write_end()`가 불린다. 실습 환경에서 어느 쪽인지는 확인하지 못했다. 네 단계의 구조는 같다.

### dirty_ratio와 throttle: 언제 쓰는 쪽을 늦추는가

`sysctl`은 실행 중인 커널의 파라미터를 읽고 바꾸는 도구다. `sysctl vm`으로 메모리 관련 값을 볼 수 있다. Dirty page 조절의 기준이 되는 값이 두 개 있다.

| 파라미터 | 의미 | 기본값 |
|---|---|---:|
| `vm.dirty_background_ratio` | 이 비율에서 writeback 스레드가 background writeback을 시작한다. | 10 |
| `vm.dirty_ratio` | dirty page를 만드는 프로세스를 throttle하는 데 쓰는 임계값이다. | 20 |

두 값은 서로 다른 주체의 행동을 정한다. 낮은 쪽을 넘으면 **커널의 writeback 스레드**가 뒤에서 쓰기 시작하고 프로세스는 계속 진행한다. 그래도 dirty page가 늘면 **쓰는 프로세스 자신**이 늦춰진다. 쓰는 속도가 저장장치의 처리 속도를 계속 앞지르면 dirty page가 메모리를 채우므로, 만드는 쪽의 속도를 치우는 쪽에 맞추는 것이다.

**무엇의 몇 퍼센트인가.** 5.4 커널 문서([Documentation for /proc/sys/vm (v5.4)](https://www.kernel.org/doc/html/v5.4/admin-guide/sysctl/vm.html))는 두 값을 "free page와 reclaimable page를 포함하는 total available memory에 대한 백분율"로 정의하고, 이것이 시스템 전체 메모리와 같지 않다고 명시한다. "RAM 8GiB의 20%는 1.6GiB"처럼 계산하면 맞지 않고, 기준이 되는 양도 실행 중에 계속 변한다. 같은 문서에는 바이트로 지정하는 `dirty_bytes`·`dirty_background_bytes`도 있으며, 비율과 바이트는 둘 중 하나만 유효하다.

5.4.214의 `mm/page-writeback.c`에서 실제 동작은 다음 순서다.

1. `balance_dirty_pages_ratelimited()`는 페이지마다 불리지만 대부분은 카운터만 확인하고 돌아온다. 이 태스크가 새로 만든 dirty page 수가 기준을 넘었을 때만 `balance_dirty_pages()`로 들어간다. 이름의 "ratelimited"가 이 뜻이다.
2. `balance_dirty_pages()`는 available memory에 두 비율을 곱해 임계값 두 개를 구한다. `dirty_ratio` 쪽을 thresh, `dirty_background_ratio` 쪽을 bg라고 하자.
3. Dirty 양이 **두 임계값의 중간 `(thresh + bg) / 2` 이하**이면 아무것도 하지 않고 돌아간다.
4. 그보다 많으면 background writeback이 돌고 있는지 확인해 시작시키고, 이 태스크를 **잠깐 재운다.** 재우는 길이는 장치의 쓰기 속도 추정치와 dirty 수준으로 계산하며 한 번에 최대 0.2초(`MAX_PAUSE`)다.

Throttle은 **오류가 아니다.** `write()`가 실패하지도 일부만 쓰이지도 않는다. 호출한 태스크가 커널 안에서 잠시 쉬었다가 계속할 뿐이고, 프로그램에서는 `write()`가 늦게 돌아오는 것으로만 보인다. 재우는 대상도 시스템 전체가 아니라 dirty page를 만들고 있는 그 태스크다. 문서의 `dirty_ratio` 설명은 "프로세스가 스스로 dirty data를 쓰기 시작하는 지점"이라고 표현하지만, 5.4.214 코드에서 프로세스가 하는 일은 이렇게 쉬는 것이고 실제 쓰기는 writeback 스레드가 한다. "throttle"이 코드와 맞는 표현이다.

숫자로 보면 이렇다. Available memory가 3GiB인 순간을 가정하고 `dirty_background_ratio`는 10으로 둔다. 측정값이 아니라 가정한 숫자다. 값을 키울수록 쓰는 쪽이 방해받지 않고 page cache에 쌓을 수 있는 양이 늘어난다.

| `vm.dirty_ratio` | thresh | bg | throttle이 걸리기 시작하는 선 |
|---:|---:|---:|---:|
| 20 | 0.6GiB | 0.3GiB | 0.45GiB |
| 40 | 1.2GiB | 0.3GiB | 0.75GiB |
| 100 | 3.0GiB | 0.3GiB | 1.65GiB |

## 7. 실습: throttle에 걸린 시간 재기

### generic_perform_write를 pxt4 모듈로 옮기기

측정하려는 것은 `balance_dirty_pages_ratelimited()`에서 보낸 시간이다. 그런데 이 호출은 `mm/filemap.c`의 `generic_perform_write()` 안에 있고, 그 파일은 모듈이 아니라 커널 본체에 들어간다. 거기에 계측 코드를 넣으려면 커널 전체를 다시 빌드하고 재부팅해야 한다. 해법은 **필요한 두 함수를 pxt4 모듈 안으로 복사해 오는 것**이다. 복사본에 계측 코드를 넣고 pxt4가 원본 대신 복사본을 부르게 하면 모듈만 다시 빌드하면 된다.

| 순서 | 할 일 | 이유 |
|---:|---|---|
| 1~4 | `<pxt4 dir>/mm`을 만들고 `<linux src dir>/mm`의 `filemap.c`, `internal.h`를 복사한다. | `filemap.c`가 같은 디렉터리의 `internal.h`를 include한다. |
| 5 | 복사한 `filemap.c`에서 `generic_perform_write()`와 `__generic_file_write_iter()`만 남긴다. | 나머지는 커널 본체에 이미 있다. |
| 6 | 함수 이름을 `pxt4_*`로 바꾼다. | 커널의 원본과 이름이 겹치지 않게 한다. |
| 7 | `EXPORT_SYMBOL` 매크로를 지운다. | 모듈 안에서만 쓸 복사본이다. |
| 8 | `balance_dirty_pages_ratelimited()`의 시간을 재는 calclock을 넣는다. | 측정 대상 |
| 9 | `pxt4_file_write_iter()`에서 복사본을 호출한다. | 호출 경로를 복사본으로 돌린다. |
| 10 | Makefile에 `mm/filemap.o`를 추가하고 pxt4 모듈을 빌드한다. | 새 파일을 모듈에 링크한다. |

함수를 하나씩 지우는 대신 **쓰지 않는 구간을 `#if 0` ~ `#endif`로 감싸면** 손이 덜 간다.

```c
/* <pxt4 dir>/mm/filemap.c 의 구조 */
//#define CREATE_TRACE_POINTS
//#include <trace/events/filemap.h>
...
#if 0
static void page_cache_delete(struct address_space *mapping,
...
EXPORT_SYMBOL(grab_cache_page_write_begin);
#endif

ssize_t pxt4_generic_perform_write(struct file *file, struct iov_iter *i, loff_t pos)
{
    ...
    do {
        ...
        balance_dirty_pages_ratelimited(mapping);       /* 여기에 calclock을 넣는다 */
    } while (iov_iter_count(i));
    return written ? written : status;
}
//EXPORT_SYMBOL(generic_perform_write);

ssize_t __pxt4_generic_file_write_iter(struct kiocb *iocb, struct iov_iter *from)
{
    ...
    } else {
        written = pxt4_generic_perform_write(file, from, iocb->ki_pos);   /* 복사본을 호출 */
        ...
    }
    ...
}
//EXPORT_SYMBOL(__generic_file_write_iter);

#if 0
ssize_t generic_file_write_iter(struct kiocb *iocb, struct iov_iter *from)
...
EXPORT_SYMBOL(try_to_release_page);
#endif
```

파일 맨 위의 include는 그대로 두고, 첫 함수 `page_cache_delete()`부터 `generic_perform_write()` 직전까지와 `__generic_file_write_iter()` 다음부터 파일 끝까지를 각각 막는다. 5.4.214의 `mm/filemap.c`에서 두 함수는 실제로 이 순서로 놓여 있다.

`CREATE_TRACE_POINTS`를 주석으로 막는 데는 이유가 있다. 이 매크로를 정의한 채 trace 헤더를 include하면 그 파일이 tracepoint의 정의를 만들어 낸다. 같은 tracepoint는 커널 본체의 `filemap.c`에서 이미 정의되므로 모듈에서 다시 만들 이유가 없고, 그것을 쓰던 함수들도 `#if 0`으로 사라졌다.

`balance_dirty_pages_ratelimited()` 자체는 복사하지 않고 커널의 것을 그대로 부른다. 재려는 것은 그 함수의 내부가 아니라 **호출 전후의 시간**이기 때문이다. 어떤 calclock을 쓸지는 정해져 있지 않다. [12주차의 per-core calclock](/posts/linux-systems-week12-per-core-calclock/)을 쓴다면 호출 앞뒤에 `ktget()`을 두고 `ktput()`으로 누적하는 형태가 되고, 정의·선언과 출력 위치는 12주차의 절차와 같다.

`file.c`에서는 복사본의 원형을 선언하고 호출 한 줄을 바꾼다.

```c
ssize_t __pxt4_generic_file_write_iter(struct kiocb *iocb, struct iov_iter *from);
...
    ret = __pxt4_generic_file_write_iter(iocb, from);    /* pxt4_file_write_iter() 안 */
```

5.4.214의 `ext4_file_write_iter()`에서 이 자리는 `ret = __generic_file_write_iter(iocb, from);`이다. 12주차 과제에서 `pxt4_file_write_iter()`를 `_internal` 함수와 wrapper로 나눠 두었다면 바꿀 곳은 원래 본문을 가진 쪽이다. Makefile에는 `mm/filemap.o`를 모듈의 객체 목록에 넣는다. 12주차에 `calclock.o`를 추가했던 `pxt4-y` 목록이 그 자리다.

### fio로 세 가지 설정 비교하기

테스트 한 번은 여섯 단계다. `<...>`는 실습 환경의 경로·장치로 바꾼다.

```bash
sudo insmod <jbd3 dir>/jbd3.ko
sudo insmod <pxt4 dir>/pxt4.ko
sudo mount -t pxt4 <testing device> <mount point>
sudo fio seq-write.fio
sudo umount <mount point>
sudo rmmod pxt4
```

이 여섯 단계를 세 번 수행한다. 첫 번째는 `vm.dirty_ratio = 20`(기본값) 그대로, 두 번째는 `sudo sysctl vm.dirty_ratio=40`, 세 번째는 `sudo sysctl vm.dirty_ratio=100`으로 바꾼 뒤다.

- **계측 결과가 나오는 시점.** 여섯 단계에는 결과를 보는 명령이 없다. 앞선 실습처럼 누적값은 모듈을 내릴 때 출력되므로 `rmmod` 뒤 `dmesg`에서 확인한다고 보면 된다.
- **`seq-write.fio`의 내용.** Job 파일은 따로 주어지지 않았다. 파일 이름과 아래 결과의 호출 횟수로 보면 [9주차의 fio 조건](/posts/linux-systems-week9-scheduler/#fio-측정-조건)(4KiB buffered 순차 쓰기, 전체 크기는 RAM의 3배)을 따른 것으로 읽힌다.
- **jbd3.** 6단계는 pxt4만 내린다. jbd3가 적재된 채 남아 있으면 다음 차례의 첫 단계는 이미 적재된 모듈이라는 오류를 낼 수 있다. 그 단계를 건너뛰거나 jbd3까지 내리고 다시 시작한다.
- **설정의 범위.** `sysctl`로 바꾼 값은 실행 중인 커널 전체의 쓰기에 적용된다. 바꾸기 전에 `sysctl vm.dirty_ratio`로 현재 값을 적어 두고 실험이 끝나면 되돌린다. 세 차례에서 달라지는 것은 `vm.dirty_ratio` 하나여야 하므로 `vm.dirty_background_ratio`와 fio 조건, 장치, 모듈은 그대로 둔다.

### 결과 읽기

아래는 **수업에서 제시된 예시 출력**이다. 설정마다 `file_write_iter`와 `balance_dirty_pages_ratelimited`(이하 BDPR)의 호출 횟수와 누적 시간이 한 줄씩 나온다. 호출 횟수는 여섯 줄 모두 3,145,728이다. 누적 시간을 스레드 수 4로 나눈 값을 함께 적었다.

| `vm.dirty_ratio` | `file_write_iter` 누적 | BDPR 누적 | 전체 ÷ 4 | BDPR ÷ 4 |
|---:|---:|---:|---:|---:|
| 20 | 148,506,252,395 ns | 13,992,713,303 ns | 37.13s | 3.50s |
| 40 | 133,019,911,099 ns | 8,285,047,904 ns | 33.25s | 2.07s |
| 100 | 128,953,475,869 ns | 12,204,476,217 ns | 32.24s | 3.05s |

- **호출 횟수.** 3,145,728 × 4KiB = 12GiB다. 페이지 경계에 맞춰 4KiB씩 쓰면 `write()` 한 번이 [`generic_perform_write()`의 루프](#generic_perform_write-한-페이지씩-네-단계)를 한 번 돌기 때문에 두 함수의 호출 횟수가 같다.
- **전체 시간.** 값을 키울수록 148.5초 → 133.0초 → 129.0초로 줄었다. 20에서 100으로 가며 약 13% 짧아졌다.
- **BDPR 시간.** 14.0초 → 8.3초 → 12.2초로 한 방향으로 줄지 않았다. 전체에서 차지하는 비율은 약 9.4%, 6.2%, 9.5%다.
- **차이의 크기.** 20에서 40으로 갈 때 전체는 약 15.5초 줄었는데 BDPR은 약 5.7초만 줄었다. 줄어든 시간 전부를 이 함수 안의 대기로 설명할 수는 없다.

해석할 때는 다음을 구분한다.

**누적 시간을 4로 나눈 값은 실행 시간의 어림이다.** 네 스레드가 같은 양을 같은 속도로 처리했다는 가정에서만 한 스레드의 경과 시간에 가깝다([9주차](/posts/linux-systems-week9-scheduler/#시계-api와-측정-의미)). 또 `file_write_iter`의 시간은 BDPR의 시간을 **포함**하므로 두 값을 더하면 안 된다.

**BDPR 시간의 대부분은 잠든 시간이다.** [앞에서 본 대로](#dirty_ratio와-throttle-언제-쓰는-쪽을-늦추는가) 대부분의 호출은 카운터만 보고 돌아오고, 가끔 들어가는 `balance_dirty_pages()`에서 태스크가 쉰다. 이 누적값은 "함수가 무거운 계산을 한 시간"이 아니라 "쓰는 쪽이 붙잡혀 있던 시간"이다.

**`vm.dirty_ratio = 100`에서도 0이 되지 않는다.** 이 값은 throttle을 끄는 스위치가 아니다. Throttle이 걸리기 시작하는 선은 두 임계값의 중간이고, 쓰는 양(12GiB)이 page cache가 담을 수 있는 양보다 훨씬 많으면 어떤 설정에서든 결국 저장장치의 속도에 맞춰진다. 설정이 바꾸는 것은 "늦춰지기 전에 얼마나 쌓아 둘 수 있는가"다.

**결과는 RAM 크기와 장치 속도에 따라 달라진다.** 임계값은 available memory에 대한 비율이므로 RAM이 다르면 같은 20%가 다른 양이다. 쓰는 양 전체가 throttle 선 아래에 들어갈 만큼 RAM이 크면 쓰는 쪽은 한 번도 늦춰지지 않는다. fio 조건이 전체 크기를 RAM의 3배로 잡는 것도 page cache만으로 끝나지 않게 하려는 것이다. 저장장치가 빠르면 writeback이 dirty page를 빨리 줄여 쉬는 시간이 짧고, 느리면 같은 설정에서도 대기가 길다. 그래서 위 예시의 숫자와 자신의 측정값이 달라도 그것만으로 실험이 잘못된 것은 아니다. 세 설정 사이의 방향과 크기를 자기 환경의 RAM·장치와 함께 설명하면 된다.

**한 번의 실행으로 순서를 단정하기는 어렵다.** 위 예시에서 BDPR 시간이 40보다 100에서 길게 나온 것도 그렇다. 편차를 보려면 같은 설정을 여러 번 반복한다. 캡처할 때 fio가 보고하는 bandwidth·IOPS와 실습 머신의 RAM 크기, 장치 종류를 함께 적어 두면 누적 시간과 맞춰 볼 수 있다. Buffered write의 fio 처리량에는 "page cache에 넣은 속도"가 섞인다는 점도 기억한다.

## 8. 복습문제

<details><summary>1. malloc()이 성공한 직후 그 주소에 물리 페이지가 붙어 있는가?</summary>

보장되지 않는다. `brk()`는 VMA를 만들고 `mm_struct`의 값을 고칠 뿐이다. 물리 페이지는 그 주소에 처음 접근해 page fault가 났을 때 붙는다.

</details>

<details><summary>2. Maple tree leaf의 pivot이 0x13fff, 0x17fff이고 slot이 VMA, NULL이다. 주소 0x15000은 매핑되어 있는가? (앞 노드의 경계는 0x12fff)</summary>

아니다. 첫 슬롯은 `0x13000~0x13fff`, 둘째 슬롯은 `0x14000~0x17fff`를 담당한다. `0x15000`은 둘째 슬롯에 속하고 그 값이 `NULL`이므로 VMA가 없는 주소다.

</details>

<details><summary>3. 가상주소 0x0000565245037000의 PTE 인덱스는 10진수로 얼마인가?</summary>

`(VA >> 12) & 0x1ff = 0x37 = 55`다. 접두어 없이 37이라고 적힌 표기는 16진수 `0x37`이다.

</details>

<details><summary>4. 예제의 page fault 한 번에서 page allocator는 몇 번 불리는가? 첫 접근이 읽기였다면?</summary>

두 번이다. PMD 항목이 비어 있어 PTE table용 페이지를 받고(`pte_alloc()`), 사용자 데이터용 페이지를 받는다. 읽기였다면 데이터용 페이지는 받지 않고 공용 zero page를 매핑한다.

</details>

<details><summary>5. order 0 요청을 per-CPU 목록에서 처리하면 무엇이 줄어드는가?</summary>

`zone->lock`을 잡는 횟수다. 평소에는 lock 없이 자기 CPU의 목록에서 꺼내고, 목록이 비었을 때만 lock을 한 번 잡아 `pcp->batch`장을 한꺼번에 가져온다.

</details>

<details><summary>6. order 0 요청인데 가장 작은 빈 블록이 order 4다. expand()가 끝난 뒤 각 목록에는 무엇이 들어가는가?</summary>

`page[8]~page[15]`가 `free_area[3]`, `page[4]~page[7]`이 `free_area[2]`, `page[2]~page[3]`이 `free_area[1]`, `page[1]`이 `free_area[0]`에 들어가고 `page[0]`이 반환된다. 16 = 8 + 4 + 2 + 1 + 1이다.

</details>

<details><summary>7. Buffered write()가 성공을 반환하면 데이터는 디스크에 있는가?</summary>

그렇다고 할 수 없다. `generic_perform_write()`는 데이터를 page cache에 복사하고 dirty 표시를 할 뿐이다. 저장장치 반영은 이후의 writeback이나 `fsync()` 같은 동기화가 한다.

</details>

<details><summary>8. vm.dirty_ratio=20은 "전체 RAM의 20%가 dirty가 되면 write()가 실패한다"는 뜻인가?</summary>

두 군데가 틀렸다. 기준은 전체 RAM이 아니라 free page와 reclaimable page로 계산하는 available memory다. 그리고 throttle은 실패가 아니라 쓰는 태스크를 잠깐 재우는 것이다. 5.4.214의 코드에서 쉬기 시작하는 선은 두 임계값의 중간이다.

</details>

<details><summary>9. generic_perform_write()를 pxt4 모듈로 복사하는 이유는?</summary>

계측할 호출이 커널 본체의 `mm/filemap.c` 안에 있기 때문이다. 원본을 고치면 커널을 다시 빌드하고 재부팅해야 한다. 복사본을 모듈에 넣고 pxt4가 그것을 부르게 하면 모듈만 다시 빌드하면 된다.

</details>

<details><summary>10. 결과 예시에서 file_write_iter 시간과 BDPR 시간을 더하면 전체 시간이 되는가?</summary>

아니다. BDPR 호출은 `file_write_iter` 안에서 일어나므로 앞의 시간에 이미 들어 있다. 두 값은 "전체"와 "그 가운데 dirty page 조절에 묶여 있던 부분"의 관계다.

</details>

## 부록: 수업 자료와 다른 점

이 글은 수업 자료의 예제와 순서를 따랐지만 몇 군데는 자료와 다르게 적었다. 자료를 옆에 두고 볼 때 헷갈리지 않도록 모아 둔다.

- **코드의 커널 버전.** 자료의 코드는 [2절](#2-코드-기준-v66과-54214)처럼 v6.6과 5.4.214가 섞여 있다. Page allocator 쪽은 5.4.214 코드에 `pcp_list`·`buddy_list` 같은 최신 필드 이름을 섞어 썼고, `__rmqueue_pcplist()`만 `lru`를 그대로 두었다.
- **`mm_struct`의 `brk` 값.** `mm_struct` 상자에는 `brk`와 `start_brk`가 `0x000055b3fc5a7000`으로 적혀 있는데, 같은 쪽의 코드 주석과 VMA는 `0x565245037000`을 쓴다. 상자의 초기값은 다른 실행에서 온 값으로 보이며, 이 글은 코드 주석과 VMA의 값을 따랐다.
- **Maple tree 그림의 숫자.** 세 번째 leaf의 pivot `029bfff`는 `0x` 표기가 깨진 오기다. 네 번째 leaf의 설명 상자는 `0x38000~0x54fff`인데 internal node의 넷째 pivot은 `0x39fff`이고, 첫 번째 leaf의 설명 상자 `0x00~0x10fff`도 첫 pivot `0x12fff`와 다르다. 그림의 목적은 pivot과 slot의 관계이므로 값 자체를 외울 필요는 없다.
- **`start_guard_gap`.** `brk` 코드에 이렇게 적힌 이름은 `stack_guard_gap`을 잘못 적은 것이다.
- **`brk` 뒤의 tree 그림.** 다섯 슬롯을 보여 주지만 새로 생긴 pivot 자리에 `0x00007fd1ac628fff`가 두 번 적혀 있어 오름차순이 되지 않는다. 본문의 `0x0000565245036fff`와 `0x0000565245057fff`, 그리고 `vma_find()`의 끝 주소 `0x565245159000`은 자료에 없는 값을 계산한 것이다.
- **PTE 인덱스 37.** "Target entry's offset: 37", `[37]`이라고 적혀 있는데 다른 단계의 172·329·40은 10진수다. 같은 주소의 PTE 인덱스는 10진수 55, 16진수 `0x37`이므로 37은 `0x37`을 접두어 없이 적은 것이다.
- **`vma_alloc_zeroed_movalbe_folio`.** `movable`이 맞는 철자다.
- **줄여서 적은 설명.** 자료는 `prep_new_page()`가 페이지를 0으로 초기화한다고만 적고, `pcp->batch`를 64 pages로, dirty 한도를 zone 단위로 적으며, watermark 검사는 흐름도에 넣지 않았다. Slowpath와 `ext4_write_begin()`·`ext4_write_end()`도 대표적인 경우만 적었다. 본문은 5.4.214 소스를 기준으로 조건을 덧붙였다.
- **`inlude/linux/mm.h`.** `include`의 오기이고, 5.4.214에서 `set_page_private()` 매크로는 `include/linux/mm_types.h`에 있다.
- **`mount –t`.** 긴 줄표로 적혀 있는데, 명령으로는 하이픈 `-t`를 입력한다.
- **실습 번호.** 실습 자료 표지의 `Practical Class 11`·`Assignment-11`은 [12주차 per-core calclock 실습](/posts/linux-systems-week12-per-core-calclock/) 자료의 번호와 겹친다.
- **자료에 없는 것.** 결과를 보는 명령, `seq-write.fio`의 내용, 어떤 calclock을 쓰는지는 자료에 적혀 있지 않다. 본문의 해당 부분은 앞선 실습에서 미루어 적었다.
- **결과 예시의 어림값.** 자료는 누적 시간을 초 단위로 어림한 뒤 스레드 수 4로 나눠 `148 / 4 = 37s`와 `13 / 4 = 3.3s`, `133 / 4 = 33s`와 `8 / 4 = 2s`, `129 / 4 = 32s`와 `12 / 4 = 3s`로 적었다. 첫 줄의 3.3s는 13.99초를 13으로 읽어 생긴 차이다. 본문의 표와 비율·차이 계산은 원래 ns 값으로 이 글에서 다시 한 것이다.
- **과제.** `vm.dirty_ratio` 20·40·100 세 경우를 수행하고 **경우마다 결과 화면을 캡처**해, 제출자 식별 정보(이름·학번)와 함께 PDF로 낸다.
- **복습문제.** 자료에 있는 문제가 아니라 내용을 점검하려고 덧붙인 보충 문제다.

## 참고 자료

중앙대학교 리눅스 시스템 응용 설계(Systems and Storage Laboratory) 13주차 강의와 실습을 바탕으로 정리했다.

- 커널 소스 (v6.6): [`mm/mmap.c`](https://elixir.bootlin.com/linux/v6.6/source/mm/mmap.c), [`mm/memory.c`](https://elixir.bootlin.com/linux/v6.6/source/mm/memory.c), [`mm/mempolicy.c`](https://elixir.bootlin.com/linux/v6.6/source/mm/mempolicy.c), [`include/linux/maple_tree.h`](https://elixir.bootlin.com/linux/v6.6/source/include/linux/maple_tree.h) 등.
- 커널 소스 (5.4.214): [`mm/page_alloc.c`](https://elixir.bootlin.com/linux/v5.4.214/source/mm/page_alloc.c), [`include/linux/mmzone.h`](https://elixir.bootlin.com/linux/v5.4.214/source/include/linux/mmzone.h), [`mm/mmap.c`](https://elixir.bootlin.com/linux/v5.4.214/source/mm/mmap.c), [`mm/filemap.c`](https://elixir.bootlin.com/linux/v5.4.214/source/mm/filemap.c), [`mm/page-writeback.c`](https://elixir.bootlin.com/linux/v5.4.214/source/mm/page-writeback.c), [`fs/read_write.c`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/read_write.c), [`fs/ext4/file.c`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/file.c) 등. 버전 경계는 v5.12·v5.13·v5.19·v6.0·v6.1·v6.5·v6.7·v6.8 태그의 해당 파일로 확인했다.
- 문서: [Documentation for /proc/sys/vm (v5.4)](https://www.kernel.org/doc/html/v5.4/admin-guide/sysctl/vm.html), [Maple Tree](https://docs.kernel.org/core-api/maple_tree.html), [mallopt(3)](https://man7.org/linux/man-pages/man3/mallopt.3.html), [glibc 매뉴얼의 Aligned Memory Blocks](https://sourceware.org/glibc/manual/latest/html_node/Aligned-Memory-Blocks.html), [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html).

앞선 내용: [week12 : Per-core calclock](/posts/linux-systems-week12-per-core-calclock/), [week11 : Address Space와 XArray](/posts/linux-systems-week11-address-space-and-xarray/), [week10 : Memory Management](/posts/linux-systems-week10-memory-management/), [week9 : Scheduler와 fio 계측](/posts/linux-systems-week9-scheduler/).
