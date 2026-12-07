---
title: '리눅스응용설계 기말대비 서술형 예상 문제'
slug: linux-systems-final-essay-questions
publishedAt: '2026-12-02T10:00:00+09:00'
categories: Linux Systems
tags: [Linux, 기말대비, 커널, 동기화, Scheduler, Memory, EXT4, 리눅스응용설계]
description: '2주차부터 14주차까지를 커널과 시스템 콜, 프로세스, 동기화, 스케줄러, 메모리 관리, page cache와 쓰기 경로, ext4의 디스크 구조로 나누어 정의·비교·흐름·유도·코드·계산 문제로 묶고 문제마다 모범 답안을 붙였다.'
math: false
---

2주차부터 14주차까지의 범위 전체를 서술형 문제로 다시 묶었다. 커널과 시스템 콜에서 시작해 프로세스와 스레드, 동기화, 스케줄러, 물리 메모리 관리와 주소 공간, page cache와 쓰기 경로, ext4의 디스크 구조 순서로 간다. 마지막 절은 여러 주차의 내용을 한 답안으로 이어야 하는 문제다.

주차마다 따로 정리한 글이 있고 그 글 끝에 복습문제가 있다. 여기 모은 문제는 그것과 겹치지 않게 새로 만든 것으로, 답안을 처음부터 끝까지 직접 써 보는 데 쓴다. 정의는 무엇과 구별되는지까지, 흐름은 어느 단계가 무엇을 하고 다음으로 넘기는지까지 적어야 답이 된다.

문제는 50개이고 답안은 접어 두었다. 문제를 읽고 답을 먼저 쓴 다음 펴서 맞춰 본다. 답안 끝의 링크는 원래 글에서 그 내용을 설명하는 절이다. 문제 앞의 표시는 유형을 나타낸다.

| 표시 | 묻는 것 |
| --- | --- |
| [정의] | 용어와 구조의 정의. 비슷한 것과 무엇이 다른지까지 적는다 |
| [비교] | 두 개념이나 방식의 차이. 같은 기준으로 나란히 놓는다 |
| [흐름] | 호출 경로나 처리 절차의 순서. 어느 단계가 무엇을 하는지 적는다 |
| [유도] | 왜 그런 설계가 되는지를 식이나 논증으로 보인다 |
| [코드] | 주어진 코드나 구조체를 읽고 하는 일과 그렇게 쓰는 이유를 설명한다 |
| [계산] | 작은 숫자로 직접 계산한다 |
| [종합] | 여러 주차의 내용을 한 답안으로 잇는다 |

문제는 모두 이 글을 쓰면서 만든 것이고 기출문제가 아니다. 계산 문제의 숫자는 원래 글의 예제와 다르게 골랐고, 답은 따로 계산해 확인했다. 코드 문제의 코드는 원래 글에 실린 것이고, 함수와 구조체의 이름은 원래 글이 기준으로 삼은 커널 버전을 따른다.

| 절 | 문제 |
| --- | --- |
| 1. 커널과 시스템 콜 | 1~6 |
| 2. 프로세스와 스레드 | 7~10 |
| 3. 경쟁 조건과 원자적 연산 | 11~13 |
| 4. 락의 선택과 커널 연결 리스트 | 14~17 |
| 5. 스케줄러의 발전 | 18~22 |
| 6. CFS의 실행 | 23~27 |
| 7. 물리 메모리 관리 | 28~32 |
| 8. 주소 공간과 page fault | 33~36 |
| 9. Page cache와 쓰기 경로 | 37~40 |
| 10. ext4의 디스크 구조 | 41~45 |
| 11. 커널 안에서 시간 재기 | 46 |
| 12. 여러 주차를 잇는 문제 | 47~50 |

## 1. 커널과 시스템 콜

<details><summary>1. [정의] 커널을 정의하고 커널의 네 가지 주요 역할을 쓰라. 이어서 user space와 kernel space를 나누는 이유와, 그 경계에서 시스템 콜이 하는 일을 서술하라.</summary>

커널(kernel)은 운영체제의 중심 구성 요소다. 하드웨어 자원을 관리하고, 프로세스가 필요한 서비스를 이용할 수 있게 하며, 시스템의 보호와 무결성을 유지한다. 부팅 초기에 적재되어 메인 메모리에 머무른다.

주요 역할은 네 가지로 묶는다.

1. **프로세스 관리.** 어느 프로세스가 CPU를 언제, 얼마나 사용할지 결정한다.
2. **메모리·저장장치 관리.** 어떤 데이터가 어디에 있고 자원이 얼마나 사용 중인지 관리한다. 파일의 내용, 디렉터리, 파일 이름을 다루는 기능도 여기에 든다.
3. **장치 드라이버.** 프로세스의 요청과 실제 하드웨어 동작 사이를 중재한다.
4. **시스템 콜과 보안.** 프로그램의 서비스 요청을 받아 처리하고, 허용되는 접근인지 확인한다.

User space에서는 응용프로그램, 셸, 라이브러리가 제한된 권한으로 실행되고, kernel space에서는 커널이 시스템 자원 관리에 필요한 높은 권한으로 실행된다. 둘을 나누는 이유는 보호다. 사용자 프로그램이 커널 메모리를 마음대로 읽고 쓰면 자원 보호가 무너지고, 프로그램 하나의 실수가 다른 프로그램이나 운영체제 전체를 망가뜨릴 수 있다. 그래서 운영체제는 사용자 프로그램이 실행할 수 있는 명령과 접근할 수 있는 주소를 제한한다.

시스템 콜은 이 제한 아래에서 프로그램이 커널에 서비스를 요청하는 인터페이스다. 프로그램은 정해진 진입 경로로 요청하고, 커널은 요청을 검사한 뒤 커널이 준비한 코드로 처리해 결과를 전달한다. 시스템 콜은 프로그램에 커널 영역의 임의 접근권을 주는 기능이 아니다.

**빠뜨리기 쉬운 것.** user/kernel space는 주소 공간과 소프트웨어 영역을, user/kernel mode는 CPU의 실행 권한을 설명할 때 주로 쓰는 용어다. 서로 관련되지만 같은 말은 아니다. 커널 진입은 시스템 콜 외에 인터럽트나 예외로도 일어날 수 있다.

자세한 설명: 2주차 [커널, 셸, 라이브러리](/posts/linux-systems-week2-introduction/#커널-셸-라이브러리), [커널의 네 가지 주요 역할](/posts/linux-systems-week2-introduction/#커널의-네-가지-주요-역할), [User space와 Kernel space: 주소 공간과 실행 권한](/posts/linux-systems-week2-introduction/#user-space와-kernel-space-주소-공간과-실행-권한)

</details>

<details><summary>2. [비교] 하드웨어 인터럽트와 넓은 의미의 trap을 발생 원인, 실행 흐름과의 관계, 처리 방식으로 비교하라. 시스템 콜, 명령 실행 중 예외, 디스크 I/O 완료 통지는 각각 어디에 속하는가.</summary>

인터럽트는 CPU가 현재 실행 흐름을 잠시 바꾸어 처리해야 할 사건을 알리는 방식이다. 인터럽트를 받아들이면 필요한 상태를 보존하고 handler를 실행하며, 처리가 끝나면 원래 작업으로 복귀할 수 있다. 넓은 의미의 trap은 프로그램 실행에 의해 발생하는 동기적 소프트웨어 인터럽트다.

| 비교 기준 | Trap(넓은 의미) | 하드웨어 interrupt |
|---|---|---|
| 발생 원인 | 프로그램의 명령·서비스 요청·예외 | 장치의 외부 사건 |
| 실행 흐름과의 관계 | 동기적. 현재 실행 중인 명령과 관련되어 발생한다 | 비동기적. 장치의 완료 시점은 현재 프로그램의 특정 명령과 직접 맞물리지 않는다 |
| 처리 | 예외·요청에 맞는 커널 처리 | 장치·사건에 맞는 interrupt handler |

시스템 콜(커널 서비스 요청)과 명령 실행 중 예외(명령 실행 오류, 잘못된 메모리 접근)는 trap에 속하고, 디스크 I/O 완료 통지는 하드웨어 인터럽트에 속한다. I/O 완료 인터럽트는 다음 순서로 일어난다.

1. CPU가 장치에 I/O를 요청한다.
2. 장치가 처리하는 동안 CPU는 다른 일을 수행할 수 있다.
3. 장치가 I/O를 완료한다.
4. 장치 컨트롤러가 인터럽트를 전달한다.
5. CPU가 handler를 실행해 완료 사실을 처리한다.

인터럽트 처리가 끝난 뒤 항상 같은 프로세스가 곧바로 이어서 실행된다고 단정할 수는 없다. 스케줄링이 필요하면 다른 태스크가 실행될 수 있다.

**빠뜨리기 쉬운 것.** CPU 매뉴얼은 exception을 fault·trap·abort 등으로 더 세분한다. 0으로 나누기나 잘못된 메모리 접근이 x86의 엄밀한 분류에서 모두 "trap"인 것은 아니다. 여기서의 trap은 프로그램 실행에 따른 사건을 외부 하드웨어 사건과 구분하는 넓은 의미다.

자세한 설명: 3주차 [Interrupt: 실행 중인 흐름에 사건을 알리기](/posts/linux-systems-week3-system-call/#interrupt-실행-중인-흐름에-사건을-알리기), [Trap, 시스템 콜, 라이브러리 함수](/posts/linux-systems-week3-system-call/#trap-시스템-콜-라이브러리-함수)

</details>

<details><summary>3. [비교] mode switch와 context switch의 차이를 서술하라. 태스크 A가 read()를 호출한 경우를 예로 들어 두 전환이 각각 언제 일어나는지 쓰라.</summary>

Mode switch는 실행 권한이 사용자 모드와 커널 모드 사이에서 바뀌는 것이다. Context switch는 CPU가 실행하는 태스크를 바꾸며 실행 상태를 저장·복원하는 것이다. 앞의 것은 현재 실행 모드가 바뀌고, 뒤의 것은 현재 태스크가 바뀐다. 시스템 콜은 mode switch를 일으키지만 태스크 변경을 반드시 동반하지는 않는다.

태스크 A가 `read()`를 호출한 경우는 다음과 같다.

1. A가 사용자 모드에서 `read()`를 호출하면 커널 모드로 들어간다. mode switch다. 현재 태스크는 여전히 A이고, A의 요청을 커널 모드에서 처리한다.
2. 기다릴 일이 없으면 A는 커널 모드에서 자기 요청을 처리하다 그대로 사용자 모드로 돌아온다. 실행 모드만 두 번 바뀌었고 태스크는 계속 A다.
3. I/O를 기다려야 하면 A는 결과를 기다리며 잠들 수 있고, 그동안 CPU는 다른 태스크 B를 실행한다. A에서 B로 바뀌는 이 순간에 context switch가 추가된다.
4. 장치가 완료를 알리면 기다리던 A를 깨우고, 그 뒤 A가 다시 CPU를 받아 실행을 이어 간다. 장치 완료 통지, 기다리던 태스크의 깨우기, 그 태스크의 실제 재실행은 이어지는 별도 단계다.

시스템 콜을 할 때마다 별도의 "커널 프로세스"로 일을 넘기는 구조가 아니다. 진입 경로를 읽을 때는 현재 태스크와 현재 실행 모드를 따로 표시한다.

자세한 설명: 3주차 [x86-64에서 read()가 커널로 들어가는 과정](/posts/linux-systems-week3-system-call/#x86-64에서-read가-커널로-들어가는-과정), [Interrupt: 실행 중인 흐름에 사건을 알리기](/posts/linux-systems-week3-system-call/#interrupt-실행-중인-흐름에-사건을-알리기)

</details>

<details><summary>4. [흐름] x86-64에서 count = read(fd, buffer, nbytes) 한 번이 사용자 코드에서 커널로 들어갔다가 돌아오기까지의 과정을, 쓰이는 레지스터와 함께 순서대로 쓰라.</summary>

커널에는 어떤 서비스인지, 대상 파일이 무엇인지, 어디에 몇 바이트를 읽을지를 전달해야 한다.

1. libc가 시스템 콜 번호와 인자를 레지스터에 준비한다. RAX에 read의 번호 0, RDI에 `fd`, RSI에 `buffer`, RDX에 `nbytes`를 넣는다. 인자가 더 있는 호출이라면 넷째부터 R10, R8, R9를 쓴다.
2. `syscall` 명령을 실행한다. 이 명령은 복귀할 RIP를 RCX에, 플래그를 R11에 보존한다. 64비트 시스템 콜의 커널 진입 주소는 MSR인 `IA32_LSTAR`(`MSR_LSTAR`)가 보관하며, 그 값은 `entry_SYSCALL_64`의 주소다.
3. `entry_SYSCALL_64`(`arch/x86/entry/entry_64.S`)의 진입 코드가 추가적인 레지스터·스택 처리를 수행한다.
4. `do_syscall_64()`(`arch/x86/entry/common.c`)가 시스템 콜 번호의 범위를 검사해 유효하지 않은 호출을 처리하고, 번호로 handler를 선택해 분기한다. `sys_call_table[unr](regs)`가 이 선택을 나타낸다.
5. 선택된 처리 함수 `__x64_sys_read()`가 요청을 수행한다.
6. 결과와 필요한 실행 상태를 복원한다. 반환값은 RAX에 담긴다.
7. 사용자 코드로 복귀한다.

진입 함수의 이름과 분기 구현은 커널 버전에 따라 달라질 수 있다. 서비스 식별자와 인자를 전달해 커널의 해당 기능으로 분기한다는 원리는 같다.

**빠뜨리기 쉬운 것.** `MSR_LSTAR`는 인자를 담는 범용 레지스터가 아니라 커널 진입점을 설정하는 특수 레지스터이고, 사용자 코드가 시스템 콜마다 여기에 주소를 적는 것이 아니다. 시스템 콜의 넷째 인자는 R10에 넣으며, 일반 함수 호출 규약의 넷째 인자 레지스터와 혼동하지 않는다.

자세한 설명: 3주차 [x86-64에서 read()가 커널로 들어가는 과정](/posts/linux-systems-week3-system-call/#x86-64에서-read가-커널로-들어가는-과정), [시스템 콜 번호와 테이블](/posts/linux-systems-week3-system-call/#시스템-콜-번호와-테이블)

</details>

<details><summary>5. [흐름] ext4 일반 파일을 buffered read로 읽을 때, read 시스템 콜이 커널에 들어온 뒤 데이터가 사용자 버퍼에 도달하기까지의 경로를 page cache hit와 miss로 나누어 서술하라.</summary>

1. 사용자 공간의 읽기 호출이 read 시스템 콜로 커널에 들어온다. 여기가 사용자 공간과 커널 공간을 넘는 지점이다. 커널 안에서는 `__x64_sys_read()` → `ksys_read()`로 이어진다.
2. VFS(Virtual File System)가 요청을 받는다(`vfs_read()`). VFS는 서로 다른 파일시스템에 공통된 파일 인터페이스를 제공하는 계층이며, `file->f_op->read_iter`를 통해 해당 파일시스템의 함수를 부른다. ext4에서는 `ext4_file_read_iter()` → `generic_file_read_iter()` → `filemap_read()`로 이어진다.
3. `filemap_read()`에서 page cache를 확인한다. Page cache는 파일 데이터를 메모리에 보관해 재사용하는 계층이다.
4. **Cache hit.** 요청한 데이터가 유효하고 준비된 상태로 page cache에 있으면 메모리의 데이터를 사용자 버퍼로 복사한다(`copy_folio_to_iter()`). 그 데이터를 얻기 위한 디스크 읽기를 피할 수 있다.
5. **Cache miss.** 데이터가 없으면 파일시스템(`ext4_readahead()`, `ext4_map_blocks()`), 블록 계층(`submit_bio()`, blk-mq), 장치 드라이버(NVMe/SATA)를 통해 저장장치에서 읽어 page cache를 채운 뒤 사용자 버퍼에 전달한다. 이 경로에는 앞으로 필요할 것으로 예상되는 데이터를 미리 읽어 두는 readahead가 들어 있다.
6. 첫 읽기에서 장치에서 가져와 캐시에 남긴 데이터는 다음 읽기에서 재사용할 수 있다. 그래서 `read()`를 두 번 호출해도 저장장치를 반드시 두 번 읽는 것은 아니다. 캐시가 회수되었거나 다른 범위를 읽으면 다시 장치 접근이 필요할 수 있다.

이 경로는 Linux 6.6.8, x86-64, ext4 일반 파일의 buffered read를 단순화한 것이고 Direct I/O와 DAX 경로는 빠져 있다. `filemap_get_pages()`는 캐시된 folio를 찾는 동작도 수행하므로 miss가 난 뒤에만 호출된다고 쓰지 않는다.

자세한 설명: 2주차 [저장장치 접근 계층으로 보는 커널](/posts/linux-systems-week2-introduction/#저장장치-접근-계층으로-보는-커널), [파일을 읽을 때 실제로 거치는 경로](/posts/linux-systems-week2-introduction/#파일을-읽을-때-실제로-거치는-경로)

</details>

<details><summary>6. [흐름] 인자가 없는 새 시스템 콜 mycall을 x86-64 커널에 추가해 사용자 프로그램에서 호출하기까지 고쳐야 하는 곳을 순서대로 쓰고, 각 단계가 왜 필요한지 설명하라.</summary>

1. **구현.** `kernel/my_syscall.c`에 `SYSCALL_DEFINE0(mycall)`로 처리 함수를 정의한다. 요청을 받았을 때 커널이 실행할 코드다.
2. **빌드 대상 등록.** `kernel/Makefile`에 `obj-y += my_syscall.o`를 추가해 새 소스를 커널의 빌드 대상에 넣는다.
3. **번호 등록.** `arch/x86/entry/syscalls/syscall_64.tbl`에 새 번호와 진입 함수를 등록한다. 시스템 콜 번호는 어떤 커널 서비스를 호출할지 식별하는 값이고, 커널은 진입한 뒤 이 번호로 handler를 선택해 분기하므로 번호와 처리 함수의 연결이 있어야 한다.
4. **함수 선언.** `include/linux/syscalls.h`에 `asmlinkage long sys_mycall(void);` 같은 선언을 추가한다. `SYSCALL_DEFINE0`로 생성되는 이름, 테이블 entry의 이름, 아키텍처별 wrapper를 함께 확인해야 한다.
5. **빌드·설치·부팅.** 커널을 다시 빌드해 설치하고 그 커널로 부팅한 뒤 `uname -r`로 새 커널인지 확인한다. 커널을 빌드한 것과 그 커널로 실제로 부팅한 것은 다르기 때문이다.
6. **호출.** 사용자 프로그램에서 libc의 `syscall()`에 등록한 번호를 넘겨 호출하고, 반환값과 `dmesg`에 남은 메시지를 확인한다.

확인해야 하는 연결은 세 가지다. 커널에 구현이 들어갔는지, 그 커널이 실행 중인지, 사용자 프로그램이 그 구현의 번호를 호출하는지다. 소스에 함수가 있다는 사실만으로는 실행의 증명이 되지 않는다.

등록 위치는 아키텍처마다 다르다. ARM64 예시에서는 `include/uapi/asm-generic/unistd.h`에 `__NR_mycall` 번호를 정의하고 `__SYSCALL(__NR_mycall, sys_mycall)`로 연결하며, 마지막 번호 뒤에 추가했다면 `__NR_syscalls`도 그 마지막 번호보다 1 큰 값으로 갱신한다.

**빠뜨리기 쉬운 것.** 번호는 선택한 소스의 테이블에서 충돌이 없는지 확인한 값을 쓰고, 사용자 프로그램에도 같은 번호를 쓴다. 등록되지 않은 번호를 호출하면 `ENOSYS`가 나타날 수 있지만, 다른 실제 시스템 콜과 번호가 충돌한 경우에는 `ENOSYS`로 끝나지 않을 수 있다.

자세한 설명: 4주차 [구현과 빌드 대상 등록](/posts/linux-systems-week4-process-and-thread/#구현과-빌드-대상-등록), [아키텍처와 번호 등록](/posts/linux-systems-week4-process-and-thread/#아키텍처와-번호-등록), 3주차 [시스템 콜 번호와 테이블](/posts/linux-systems-week3-system-call/#시스템-콜-번호와-테이블)

</details>

## 2. 프로세스와 스레드

<details><summary>7. [정의] 프로세스와 task_struct를 정의하고, 태스크의 네 가지 상태와 그 사이의 전이를 서술하라.</summary>

프로세스는 실행 중인 프로그램의 인스턴스다. 저장장치의 실행 파일을 실행하면 프로세스가 되고, 같은 실행 파일을 여러 번 실행하면 서로 다른 프로세스가 생길 수 있다. PID가 프로세스를 식별한다.

Linux는 태스크의 정보를 `struct task_struct`에 보관한다. 정의는 `<linux/sched.h>`에 있다. 여기에 실행 상태와 스케줄링 정보, 부모·자식 관계, 주소 공간과 파일 관련 객체를 가리키는 정보가 연결된다. 태스크들은 순환 이중 연결 리스트인 task list로 이어지고, 부모의 `children`은 자식 목록의 머리, 각 자식의 `sibling`은 그 형제 목록에 연결되는 노드다. 자원의 내용이 `task_struct` 안에 통째로 들어 있는 것은 아니다. `mm_struct`, `files_struct` 같은 별도 객체를 가리키므로, 태스크를 만들 때 그 객체를 새로 만들지 공유할지 고를 수 있다.

| 상태 | 의미 |
|---|---|
| `TASK_RUNNING` | 현재 실행 중이거나 runqueue에서 CPU를 기다리는 실행 가능 상태 |
| `TASK_INTERRUPTIBLE` | 사건을 기다리며 잠든 상태. 조건 충족 또는 처리할 시그널 등으로 깨어날 수 있다 |
| `TASK_UNINTERRUPTIBLE` | 일반 시그널로 수면을 깨우지 않는 대기 상태. 기다리던 조건의 충족 등이 필요하다 |
| `TASK_STOPPED` | 정지 시그널 등으로 실행을 중단한 상태 |

전이는 다음과 같다.

1. 새로 만든 태스크는 `wake_up_new_task()`로 실행 가능한 상태에 놓인다.
2. 실행 가능한 태스크는 스케줄러가 선택하면 CPU에서 실행된다. 실행 중이든 차례를 기다리든 상태값은 `TASK_RUNNING`이다.
3. 데이터가 도착하지 않는 등 실행을 이어 갈 수 없으면 `TASK_INTERRUPTIBLE`이나 `TASK_UNINTERRUPTIBLE`로 바뀌어 잠든다.
4. 기다리던 사건이 발생하면 다시 실행 가능한 상태가 된다. 그 뒤에도 CPU를 배정받기까지 기다릴 수 있다.
5. 정지 시그널을 받으면 `TASK_STOPPED`가 되고, `SIGCONT`가 정지된 프로세스의 실행을 재개시킨다.

**빠뜨리기 쉬운 것.** `TASK_RUNNING`은 running과 runnable을 하나의 상태값으로 묶은 것이어서 "CPU에서 실행 중"과 같은 뜻이 아니다. 상태값을 바꾸는 것과 스케줄러가 그 태스크를 실제로 선택하는 것도 다른 단계다.

자세한 설명: 4주차 [Program에서 Process로](/posts/linux-systems-week4-process-and-thread/#program에서-process로), [task_struct와 연결 리스트](/posts/linux-systems-week4-process-and-thread/#task_struct와-연결-리스트), [프로세스 상태와 수면·깨우기](/posts/linux-systems-week4-process-and-thread/#2-프로세스-상태와-수면깨우기)

</details>

<details><summary>8. [비교] fork()로 만든 자식과 clone() 플래그로 자원을 공유하게 만든 태스크를 비교하라. 두 경우에 공통인 생성 과정을 쓰고, 주소 공간·열린 파일·파일시스템 정보·시그널 처리가 각각 복사되는지 공유되는지 정리하라.</summary>

`fork()`는 부모와 구별되는 자식 프로세스를 만드는 인터페이스이고, `clone()` 계열은 어떤 실행 자원을 공유할지 플래그로 더 세밀하게 고른다. 둘은 `_do_fork()` 계열의 같은 생성 흐름을 거친다.

1. `copy_process()`에서 새 태스크를 준비한다. 플래그 조합을 검증하고, 새 `task_struct`를 만들어 기본 상태를 복제하고, 자원 제한을 검사하고, `sched_fork()`로 스케줄러 관련 초기화를 한 뒤, 자원을 복사하거나 공유하고, ID와 부모·자식 관계를 확정한다.
2. 새 태스크의 PID 정보를 얻는다.
3. `wake_up_new_task()`로 실행 가능한 상태에 놓는다.
4. 부모에게 결과를 반환한다.

차이는 1단계의 자원 처리에서 생긴다. 공유하면 두 태스크의 포인터가 같은 객체를 가리키고 참조 수를 늘린다. 복사하면 새 객체를 마련한다.

| 자원(객체) | 공유 플래그가 없을 때 | 공유 플래그가 있을 때 |
|---|---|---|
| 주소 공간 `mm_struct` | 별도 주소 공간을 갖는다. 물리 페이지의 복사는 copy-on-write로 쓰기 시점까지 미룬다 | `CLONE_VM`: 같은 주소 공간을 함께 사용한다 |
| 파일 디스크립터 테이블 `files_struct` | `dup_fd()`로 별도 테이블을 만든다. 새 테이블의 항목은 기존 `struct file`을 가리킬 수 있고 그 참조 수를 늘린다 | `CLONE_FILES`: 테이블 객체를 공유하고 참조 수를 늘린다 |
| 루트·현재 디렉터리·umask `fs_struct` | 새 `fs_struct`를 만들어 umask·root·pwd를 복사한다 | `CLONE_FS`: `users`를 늘려 공유한다 |
| 시그널 handler 테이블 `sighand_struct` | 새 테이블에 action을 복제한다 | `CLONE_SIGHAND`: 테이블을 공유한다 |
| thread group | 같은 thread group으로 구성하지 않는다 | `CLONE_THREAD`: 같은 thread group에 속하도록 구성한다 |

`fork()`가 성공하면 부모는 자식의 PID를, 자식은 0을 받고 둘 다 `fork()` 다음 지점부터 실행한다. 한 프로세스 안의 스레드는 주소 공간과 전역 데이터를 공유하고, 스택·레지스터·실행 위치는 각자 갖는다.

**빠뜨리기 쉬운 것.** 바깥 구조체를 복사해도 그 안의 포인터가 가리키는 객체까지 모두 복제되는 것은 아니다. `fork()` 뒤 디스크립터 테이블은 서로 달라도 같은 open file description을 참조할 수 있어 파일 오프셋이 함께 움직일 수 있다. 또 copy-on-write는 논리적으로 독립된 주소 공간의 복사를 미루는 최적화이고, `CLONE_VM`은 같은 주소 공간을 함께 쓰는 것이어서 서로 다르다.

자세한 설명: 4주차 [fork와 clone의 공통 생성 과정](/posts/linux-systems-week4-process-and-thread/#fork와-clone의-공통-생성-과정), [공유 플래그와 참조 수](/posts/linux-systems-week4-process-and-thread/#공유-플래그와-참조-수), [Copy-on-Write](/posts/linux-systems-week4-process-and-thread/#copy-on-write)

</details>

<details><summary>9. [비교] pthread로 만드는 스레드와 커널 스레드를 하는 일, 생성·종료에 쓰는 API, 종료와 자원 회수에서 지켜야 할 점으로 비교하라.</summary>

스레드는 프로그램 카운터, 실행 스택, ID 등 자체 실행 상태를 갖는 CPU 실행 흐름이다. 한 프로세스 안의 여러 스레드는 주소 공간과 전역 데이터를 공유하고, 스택·레지스터·실행 위치는 따로 갖는다. Linux에서 각 스레드는 스케줄링 대상 태스크다.

| 기준 | pthread 스레드 | 커널 스레드 |
|---|---|---|
| 하는 일 | 한 프로세스 안에서 여러 작업을 동시에 진행한다. 예: 문서 편집의 입력 처리와 화면 갱신 | 커널 내부의 백그라운드 작업을 수행한다. 예: 메모리 여유가 낮아지면 회수 작업을 하는 `kswapd`, ext4의 저널링에 관여하는 JBD2 스레드 |
| 생성 | `pthread_create()`: 새 스레드가 시작할 함수와 인자를 지정한다 | `kthread_create()`: 생성만 하고 깨우는 단계가 별도다. `kthread_run()`: 생성 후 깨우기까지 한다 |
| 종료 | `pthread_join()`: join 가능한 스레드의 종료를 기다리고 반환값을 회수한다 | `kthread_stop()`: 종료를 요청하고 스레드가 끝날 때까지 기다린다. worker는 `kthread_should_stop()`으로 요청을 확인한다 |
| 생성 오류 확인 | 반환값이 0이 아니면 그 값이 오류 번호다(`rc != 0`) | `kthread_run()`의 결과를 `IS_ERR()`·`PTR_ERR()`로 확인한다 |

종료와 회수에서 지킬 점은 다음과 같다.

- **pthread.** 종료된 joinable 스레드를 join하거나 detach하지 않으면 회수되지 않은 자원이 남을 수 있다. `pthread_join()`은 종료를 기다리는 동작이지 공유 변수 접근을 직렬화하는 락이 아니다. 실행 중 데이터 보호와 실행이 끝난 뒤 자원 회수는 각각 필요하다.
- **커널 스레드.** `kthread_stop()`은 worker를 그 자리에서 강제로 없애지 않는다. worker가 종료 조건을 확인하고 return하는 협력이 필요하다. 모듈을 내릴 때는 종료를 요청하고, 완료를 기다린 다음, 공유 객체와 모듈 자원을 정리한다. 요청만 표시하고 바로 메모리를 해제하면 늦게 실행된 worker가 이미 사라진 객체에 접근할 수 있다.

두 스레드의 구분은 어느 실행 영역에서 어떤 자원을 사용하고 누가 수명을 관리하는가로 이어진다.

자세한 설명: 4주차 [Thread와 pthread](/posts/linux-systems-week4-process-and-thread/#thread와-pthread), [커널 스레드](/posts/linux-systems-week4-process-and-thread/#커널-스레드)

</details>

<details><summary>10. [흐름] 생산자–소비자 구조에서 lost wakeup이 일어나는 실행 순서를 쓰고, 이를 막으려면 소비자의 수면과 생산자의 깨우기를 어떤 절차로 맞물려야 하는지 서술하라.</summary>

생산자는 목록에 사건을 넣고 소비자를 깨운다. 소비자는 목록에 일이 있으면 처리하고, 없으면 잠든다. 소비자를 "비었는지 확인한 뒤 잠든다"로만 구현하면 다음 순서가 가능하다.

1. 소비자가 목록이 비었다고 확인한다.
2. 생산자가 사건을 추가하고 wakeup을 보낸다. 소비자는 아직 잠들지 않았다.
3. 소비자가 뒤늦게 잠든다.

이미 발생한 깨우기를 놓쳤으므로 소비자는 일이 있는데도 잠든 상태로 남는다. 이것이 lost wakeup이다. 조건 검사와 수면 사이에 생산자의 변경과 깨우기가 끼어든 것이 원인이다.

막는 절차는 다음과 같다.

1. 조건 검사, 수면 상태 설정, 깨우기의 순서를 동기화한다. 소비자가 조건을 확인하고 잠드는 절차가 생산자의 변경과 맞물리도록 설계한다.
2. 소비자는 태스크 상태를 수면 상태(`TASK_INTERRUPTIBLE` 등)로 바꾸고 잠든다. 상태 변경에는 `set_current_state()` 같은 도우미를 쓴다.
3. 생산자는 사건을 넣은 뒤 소비자를 깨운다. 깨어난 태스크는 실행 가능한 상태가 될 뿐이고, CPU를 배정받기까지는 더 기다릴 수 있다.
4. 깨어난 소비자는 공유 조건을 다시 확인한다. 확인해야 하는 것은 "깨우기를 받았는가"가 아니라 "처리할 일이 있는가"다. 깨운 뒤 실제로 실행될 때까지 다른 소비자가 일을 가져갔을 수 있으므로, 깨어났다는 이유만으로 항목을 꺼내지 않는다.

실제 커널 코드에서는 wait queue 계열 인터페이스와 조건 재검사를 함께 고려한다.

자세한 설명: 4주차 [프로세스 상태와 수면·깨우기](/posts/linux-systems-week4-process-and-thread/#2-프로세스-상태와-수면깨우기), [Producer–Consumer와 lost wakeup](/posts/linux-systems-week4-process-and-thread/#producerconsumer와-lost-wakeup)

</details>

## 3. 경쟁 조건과 원자적 연산

<details><summary>11. [정의] 경쟁 조건과 임계 구역을 정의하라. 이어서 커널에서 임계 구역에 다른 실행이 끼어드는 경로를 모두 들고, 선점 제어와 인터럽트 제어가 그중 무엇을 막고 무엇을 막지 못하는지 쓰라.</summary>

공유 자원은 둘 이상의 실행 흐름이 접근하는 대상이다. 경쟁 조건(race condition)은 실행 순서에 따라 결과가 바뀌는 상황이다. 임계 구역(critical section)은 공유 자원에 접근하며 일관성을 지켜야 하는 코드 구간, 곧 다른 실행 흐름과 동시에 수행하면 문제가 생기는 구간이다. 임계 구역을 쓰는 코드는 진입 조건을 확인하고 락을 얻는 entry section, 공유 자원을 읽고 고치는 critical section, 락을 푸는 exit section, 나머지 작업인 remainder section으로 나뉜다.

`i++`가 대표적인 예다. 이 연산은 읽기, 계산, 쓰기의 세 단계이므로 `i = 7`에서 두 스레드가 모두 7을 읽고 각자 8을 계산해 저장하면 결과는 9가 아니라 8이 된다. 한 스레드의 갱신이 사라지는 lost update다. `volatile`은 이런 read-modify-write를 원자적 연산으로 바꿔 주지 않는다.

커널에서 실행이 끼어드는 경로는 다음과 같다. 앞의 셋은 단일 코어에서도 생긴다.

| 경로 | 끼어드는 방식 |
|---|---|
| Interrupt | 실행 중인 태스크를 멈추고 ISR이 같은 자료에 접근한다 |
| Kernel preemption | 커널 코드를 실행하던 태스크 대신 다른 태스크가 실행된다 |
| Sleep·blocking | 현재 태스크가 기다리는 동안 스케줄러가 다른 태스크를 실행한다. `kmalloc(..., GFP_KERNEL)`처럼 코드에 직접 `schedule()`이 없어도 잠들 수 있다 |
| 다른 CPU의 동시 실행 | 멀티코어에서는 다른 CPU가 실제로 같은 순간에 같은 자료에 접근한다 |

제어 수단의 범위는 다음과 같다.

- `preempt_disable()`은 현재 CPU에서 태스크 선점을 막고, `preempt_enable()`은 대응하는 선점 금지 범위를 끝낸다. 중첩 호출을 다루기 위해 Boolean이 아니라 카운터를 쓴다. 선점 금지는 인터럽트 금지가 아니므로 ISR의 접근과 다른 CPU의 접근은 막지 못한다.
- `local_irq_disable()` / `local_irq_enable()`은 현재 CPU의 마스킹 가능한 인터럽트를 제어한다. `local_irq_save(flags)`는 이전 상태를 저장한 뒤 끄고 `local_irq_restore(flags)`는 저장한 상태를 되돌리므로, 이미 인터럽트가 꺼진 문맥에서도 불릴 수 있는 코드는 이 쌍을 쓴다. 다른 CPU의 인터럽트나 메모리 접근은 막지 못한다.
- 선점·인터럽트 제어는 CPU 내부의 실행 관계를 다룬다. CPU 사이의 경쟁에는 원자적 연산이나 락이 필요하다.

임계 구역의 경계는 지키려는 조건에서 정한다. 큐에 항목을 넣고 개수도 늘려야 한다면 마지막 대입문 하나가 아니라 두 변경을 함께 보호한다.

자세한 설명: 5주차 [Shared resource와 Critical section](/posts/linux-systems-week5-synchronization/#shared-resource와-critical-section), [커널에서 실행이 끼어드는 세 가지 경우](/posts/linux-systems-week5-synchronization/#커널에서-실행이-끼어드는-세-가지-경우), [선점과 인터럽트 제어](/posts/linux-systems-week5-synchronization/#2-선점과-인터럽트-제어)

</details>

<details><summary>12. [정의] 원자적 연산을 정의하고, fetch-and-add·test-and-set·compare-and-swap(CAS)이 각각 무엇을 하고 무엇을 반환하는지 쓰라. CAS로 공유 카운터를 1 증가시키는 절차도 서술하라.</summary>

원자적 연산은 다른 참여자가 중간 상태를 관찰해 연산을 끼워 넣지 못하도록 수행하는 연산이다. 계산 속도가 빠르다는 뜻이 아니라, 공유 값에 대한 읽기·변경·쓰기가 하나의 단위로 보인다는 뜻이다. 커널은 `int` 기반의 `atomic_t`와 `atomic_inc()`, `atomic_add()` 같은 API로 이를 제공하고, x86의 `atomic_add`는 잠금 접두어(`LOCK_PREFIX`)가 붙은 덧셈으로 원자적 갱신을 구현한다.

GCC `__sync_*` built-in으로 본 세 연산은 모두 **변경 전 값**을 반환한다.

| 연산 | 동작 | 반환값 | 예 |
|---|---|---|---|
| Fetch-and-add | 값에 지정한 수를 더한다 | 더하기 전 값 | x=4에 3을 더하면 4를 반환하고 x는 7이 된다 |
| Test-and-set | 값을 지정한 값으로 설정한다 | 설정 전 값 | x=0을 1로 설정하면 0을 반환하고 x는 1이 된다 |
| CAS | 현재 값이 예상값과 같을 때만 새 값으로 바꾼다 | 바꾸기 전 값 | x=4에서 예상값 4, 새 값 9이면 4를 반환하고 x는 9가 된다. x=5였다면 5를 반환하고 x는 5로 남는다 |

CAS는 반환값과 예상값을 비교해 성공 여부를 안다. CAS로 카운터를 1 증가시키는 절차는 다음과 같다.

1. 현재 값을 읽어 `old`에 둔다.
2. 예상값 `old`, 새 값 `old + 1`로 교환을 시도한다.
3. 반환값이 `old`와 같으면 성공이다.
4. 다르면 다른 실행 흐름이 먼저 값을 바꿨다는 뜻이므로, 최신 값을 바탕으로 다음 후보를 다시 계산해 재시도한다.

실패했는데 오래된 `old + 1`을 일반 대입으로 저장하면 다른 갱신을 덮어써 원래의 갱신 손실 문제로 돌아간다.

**빠뜨리기 쉬운 것.** 연산 하나의 원자성과 여러 연산을 묶은 일관성은 다르다. `atomic_read()`로 읽고 조건을 검사한 뒤 `atomic_set()`하는 전체 구간은 원자적이지 않다. 남은 슬롯이 1일 때 두 태스크가 각각 값을 읽고 사용 가능하다고 판단하면, 뒤의 감소 연산이 원자적이어도 둘 다 진입한다.

자세한 설명: 5주차 [Atomic operation: atomic_t와 비트 연산](/posts/linux-systems-week5-synchronization/#atomic-operation-atomic_t와-비트-연산), [Fetch-and-add, Test-and-set, CAS](/posts/linux-systems-week5-synchronization/#fetch-and-add-test-and-set-cas)

</details>

<details><summary>13. [코드] 주어진 락 구현이 상호 배제를 이루는 원리를 설명하라. 이어서 이 방식의 한계, ticket lock이 그것을 고치는 방법, ARM ticket spinlock이 번호표를 원자적으로 발급하고 차례를 기다리는 과정을 순서대로 서술하라.</summary>

**주어진 것.**

```c
static int held;

static void acquire(void)
{
    while (__sync_lock_test_and_set(&held, 1)) {
    }
}

static void release(void)
{
    __sync_lock_release(&held);
}
```

1. **상호 배제.** `__sync_lock_test_and_set(&held, 1)`은 `held`를 1로 설정하면서 설정 전 값을 반환하는 원자적 연산이다. `held`가 0이었다면 0을 반환하므로 반복문을 빠져나와 락을 얻는다. 이미 1이었다면 1을 반환하므로 계속 반복한다. 값을 0에서 1로 바꾸는 데 성공한 실행 흐름 하나만 진입한다. CAS로 `while (__sync_val_compare_and_swap(&held, 0, 1) != 0)`처럼 써도 원리는 같다.
2. **대기와 해제.** 대기자는 반복 검사하며 CPU를 사용한다. `release()`가 락을 풀어 `held`가 0으로 돌아가야 대기자가 반복문을 빠져나온다. 아무도 0으로 돌려놓지 않으면 반복은 끝나지 않는다.
3. **한계.** 단순 경쟁에서는 나중에 온 스레드가 먼저 락을 얻을 수 있다. 얻는 순서가 정해져 있지 않다.
4. **Ticket lock.** 번호표를 뽑아 순서를 정한다. `next`는 다음에 나눠 줄 번호, `owner`는 지금 들어갈 번호다. 획득할 때 `my_ticket = atomic_fetch_add(next, 1)`로 번호표를 받고 `owner == my_ticket`이 될 때까지 기다린다. 임계 구역을 마치면 `owner`를 1 증가시키며 해제한다. 번호 발급과 입장 허용을 서로 다른 값으로 관리하고, 번호표 순서대로 들어가므로 FIFO 순서가 된다.
5. **ARM ticket spinlock의 번호표 발급.** 커널의 `spin_lock()`은 공통 코드가 선점·IRQ 제어와 락 추적을 맡고, 최종 원자적 동작은 `arch_spin_lock()` 같은 아키텍처별 함수로 내려간다. ARM 예제 구현은 32비트 `slock`을 16비트 `owner`와 `next`로 나눠 보며, little-endian 예에서 `owner`가 하위 16비트, `next`가 상위 16비트다. `ldrex`로 현재 락 값을 읽으며 exclusive 접근을 시작하고, `add`로 `1 << 16`(`0x00010000`)을 더해 `next` 필드가 증가한 새 값을 계산한 뒤, `strex`로 exclusive store를 시도한다. 상태값이 0이면 저장에 성공한 것이고, 실패하면 다시 읽어 재시도한다. 성공할 때 읽었던 이전 `next`가 자신의 번호표다.
6. **차례 대기와 해제.** 자기 번호와 공유 `owner`가 다르면 `wfe`로 이벤트를 기다렸다가 `READ_ONCE`로 `owner`를 다시 읽는다. 같아지면 필요한 메모리 장벽 뒤에 임계 구역에 들어간다. 해제할 때는 장벽을 거쳐 `owner`를 증가시키고 `dsb_sev()`로 갱신과 이벤트 전달을 조정한다.

이 구현에서는 세 역할을 구분해 읽는다. 번호를 중복 없이 나누는 원자성, 자기 번호가 `owner`와 같아질 때까지 기다리는 조건, 이전 소유자가 임계 구역에서 쓴 데이터를 새 소유자가 올바른 순서로 보게 하는 데이터 접근 순서의 보장이다.

**빠뜨리기 쉬운 것.** 대기자가 지켜보는 값은 `next`가 아니라 `owner`다. Ticket lock에서는 번호를 받은 앞 태스크가 오래 지연되면 뒤 태스크도 기다린다. `wfe`는 이벤트를 기다리는 CPU 명령이며 태스크를 sleep queue로 옮기는 semaphore의 대기와 다르다.

자세한 설명: 5주차 [원자적 연산으로 락 만들기](/posts/linux-systems-week5-synchronization/#원자적-연산으로-락-만들기), 6주차 [공통 API에서 아키텍처 구현까지](/posts/linux-systems-week6-synchronization/#공통-api에서-아키텍처-구현까지), [ARM ticket spinlock의 원자적 번호표 발급](/posts/linux-systems-week6-synchronization/#arm-ticket-spinlock의-원자적-번호표-발급)

</details>

## 4. 락의 선택과 커널 연결 리스트

<details><summary>14. [비교] spinlock, mutex, counting semaphore를 대기 방식, 동시에 들어갈 수 있는 수, 쓸 수 있는 실행 문맥, 적합한 상황으로 비교하라. spinlock을 가진 채 잠드는 연산을 호출하면 안 되는 이유도 쓰라.</summary>

| 기준 | spinlock | mutex | counting semaphore |
|---|---|---|---|
| 대기 방식 | 락이 풀릴 때까지 반복 검사한다(busy waiting). 기다리는 동안 CPU를 쓴다 | 경쟁하면 잠들 수 있다 | 자원이 없으면 `down`에서 잠들 수 있고, `up`이 자원을 돌려주며 필요하면 대기자를 깨운다 |
| 동시 진입 | 하나 | 하나. 소유자가 직접 해제한다 | 초기 count만큼 |
| 실행 문맥 | 잠들지 않는 구간. ISR과 공유하면 문맥에 맞는 IRQ 제어를 함께 쓴다 | 잠들 수 있는 태스크 문맥. 일반적인 interrupt context에서는 획득할 수 없다 | 잠들 수 있는 태스크 문맥. 일반적인 interrupt context에서는 획득할 수 없다 |
| 적합한 상황 | 아주 짧은 비수면 임계 구역 | 오래 걸리거나 잠들 수 있는 태스크 작업 | 동시에 쓸 수 있는 자원 수의 제한 |

Spinlock은 잠들고 깨는 스케줄링 비용을 피할 수 있어서 짧은 임계 구역에 적합하다. 락 보유 시간이 길면 여러 CPU가 기다리며 시간을 낭비한다. 읽기 공유·쓰기 배타가 유리하면 여러 reader 또는 하나의 writer를 허용하는 RW semaphore를, 단일 정수의 단순 갱신이면 atomic API를 먼저 생각한다.

Binary semaphore와 mutex는 한 번에 하나만 진입한다는 점에서 비슷하지만 동등한 API는 아니다. Mutex에는 소유자가 직접 해제한다는 규칙이 있고, counting semaphore는 자원 수나 이벤트 전달 같은 다른 의미도 표현한다.

Spinlock을 가진 채 `down()`, `mutex_lock()` 같은 잠들 수 있는 연산을 호출해서는 안 된다. 락을 가진 채 잠든 태스크는 다시 실행되어야 락을 풀 수 있는데, 그동안 다른 태스크·CPU가 그 spinlock을 기다리면 진행과 지연 문제가 생긴다. `kmalloc(GFP_KERNEL)`처럼 간접적으로 잠드는 함수도 같은 관점으로 확인한다.

**빠뜨리기 쉬운 것.** Semaphore 내부에 spinlock이 있다고 해서 자원을 기다리는 내내 spinning하는 것은 아니다. 대기자를 목록에 등록하는 짧은 과정만 내부 락으로 보호하고, 등록 뒤에는 그 락을 놓고 잠들 수 있다.

자세한 설명: 6주차 [Spinlock은 기다리는 동안 무엇을 하는가](/posts/linux-systems-week6-synchronization/#spinlock은-기다리는-동안-무엇을-하는가), [Mutex와 sleeping lock의 제약](/posts/linux-systems-week6-synchronization/#mutex와-sleeping-lock의-제약), [동기화 범위와 선택 기준](/posts/linux-systems-week6-synchronization/#동기화-범위와-선택-기준)

</details>

<details><summary>15. [코드] 주어진 코드에서 spin_lock 대신 spin_lock_irqsave를 쓰는 이유를 태스크와 ISR이 같은 락을 쓰는 경우로 설명하고, flags 변수를 락마다 따로 두어 역순으로 복원하는 이유를 서술하라.</summary>

**주어진 것.**

```c
unsigned long flags_a, flags_b;

spin_lock_irqsave(&lock_a, flags_a);
spin_lock_irqsave(&lock_b, flags_b);
/* 공유 데이터 처리 */
spin_unlock_irqrestore(&lock_b, flags_b);
spin_unlock_irqrestore(&lock_a, flags_a);
```

**`spin_lock()`만 쓸 때의 교착.** `spin_lock()`은 선점은 제어하지만 로컬 인터럽트까지 막지 않는다. 태스크가 락을 잡은 상태에서 같은 CPU에 인터럽트가 발생하고 ISR도 그 락을 잡으려 하면, 태스크는 인터럽트 때문에 실행이 중단되고, ISR은 락이 풀리기를 기다리고, 태스크는 ISR이 끝나야 다시 실행해 락을 풀 수 있다. 어느 것도 진행하지 못한다.

**irqsave의 두 역할.** 그래서 태스크와 ISR이 공유하는 락이라면 태스크가 락을 잡을 때 인터럽트에 의한 재진입도 막아야 한다. IRQ 금지는 같은 CPU에서 현재 태스크를 중단시킬 ISR의 재진입을 막고, 락 획득은 다른 CPU의 경쟁자를 막는다. 획득은 IRQ 저장·금지 → 선점 금지 → 락 획득 순서이고, 해제는 락 해제 → IRQ 상태 복원 → 선점 금지 해제 순서다.

| 획득·해제 쌍 | 추가 동작 | 사용할 때의 전제 |
|---|---|---|
| `spin_lock` / `spin_unlock` | 선점 제어 | 같은 CPU의 ISR이 그 락을 요구하지 않는다 |
| `spin_lock_irq` / `spin_unlock_irq` | 로컬 IRQ disable / enable | 해제할 때 IRQ를 켜도 된다 |
| `spin_lock_irqsave` / `spin_unlock_irqrestore` | 이전 IRQ 상태 저장·disable / 복원 | 진입 전 IRQ 상태를 보존해야 한다 |

**flags를 따로 두는 이유.** 첫 호출은 진입 전 상태(원래 enabled였다면 enabled)를 `flags_a`에 저장하고 인터럽트를 끈다. 둘째 호출은 이미 disabled인 상태를 `flags_b`에 저장한다. 두 호출에 같은 변수를 재사용하면 바깥 상태를 덮어써 진입 전의 원래 상태를 잃는다.

**역순 복원.** `lock_b`를 풀며 `flags_b`를 복원하면 인터럽트는 꺼진 상태로 돌아가므로 `lock_a`의 임계 구역이 유지된다. 마지막에 `flags_a`를 복원해야 원래 상태가 된다. 안쪽 락을 풀 때 인터럽트를 무조건 켜면 바깥 임계 구역이 깨진다.

IRQ 제어는 현재 CPU에만 적용되고, 다른 CPU와의 상호 배제는 공통 락을 통해 이루어진다. 인터럽트를 오래 막으면 I/O 처리와 응답 지연에 영향을 주므로, 가장 강한 형태를 무조건 쓰지 않고 실제 공유 문맥에 필요한 범위를 짧게 보호한다.

자세한 설명: 6주차 [태스크와 ISR이 같은 락을 쓰면](/posts/linux-systems-week6-synchronization/#태스크와-isr이-같은-락을-쓰면), [중첩 irqsave에는 서로 다른 flags](/posts/linux-systems-week6-synchronization/#중첩-irqsave에는-서로-다른-flags), [공통 API에서 아키텍처 구현까지](/posts/linux-systems-week6-synchronization/#공통-api에서-아키텍처-구현까지)

</details>

<details><summary>16. [코드] 주어진 구조체로 만든 리스트에서 list_entry(link, struct my_node, entry)가 하는 일을 container_of의 계산으로 설명하라. 또 어떤 구조체에서 내장된 list_head 멤버의 오프셋이 24바이트이고 리스트에서 얻은 멤버 주소가 4120일 때 바깥 객체의 시작 주소를 구하라.</summary>

**주어진 것.**

```c
struct list_head {
    struct list_head *next, *prev;
};

struct my_node {
    int data;
    struct list_head entry;
};

struct my_node *node;
node = list_entry(link, struct my_node, entry);
```

Linux의 리스트는 원형 이중 연결 리스트이고, 연결용 노드 `list_head`를 데이터 객체 안에 내장한다. `struct my_node`에서는 `entry`가 그 노드다. 리스트의 head는 실제 데이터가 없는 sentinel이며, 빈 리스트에서는 `head.next`와 `head.prev`가 자신을 가리킨다. 자료형마다 연결 포인터를 따로 두지 않고 `list_head`를 내장하므로 연결 자체는 공통 API로 처리할 수 있다.

리스트는 `list_head *`로 연결되어 있으므로 순회에서 얻는 `link`는 객체 안의 멤버 `entry`의 주소다. 실제로 필요한 것은 그 멤버를 포함한 `struct my_node *`다. `list_entry()`는 `container_of()`를 통해 바깥 객체의 시작 주소를 계산한다.

```text
객체 시작 주소 = 멤버 주소 − 객체 안에서의 멤버 오프셋
```

`container_of()` 매크로는 다음 문법으로 이 계산을 한다.

- `offsetof(type, member)`: 구조체 시작에서 멤버까지의 바이트 거리를 얻는다.
- `char *`로 바꾼 뒤 빼기: 포인터 산술을 바이트 단위로 수행하기 위해서다.
- `typeof(expr)`: 표현식의 자료형을 얻는다.
- `({ ...; value; })`: statement expression. 마지막 표현식의 값을 결과로 쓴다.

멤버 주소가 4120이고 오프셋이 24이므로 바깥 객체의 시작 주소는 `4120 − 24 = 4096`이다.

**빠뜨리기 쉬운 것.** 멤버의 오프셋에는 정렬과 padding이 반영된다. 정수 필드 크기를 더해 하드코딩하지 않고 `offsetof`를 쓴다. 전달한 주소는 정말 그 자료형의 해당 멤버를 가리켜야 하며, sentinel head를 실제 데이터 객체인 것처럼 변환해서는 안 된다.

자세한 설명: 6주차 [Linux의 원형 이중 연결 리스트](/posts/linux-systems-week6-synchronization/#linux의-원형-이중-연결-리스트), [list_entry와 container_of](/posts/linux-systems-week6-synchronization/#list_entry와-container_of), 7주차 [내장 리스트에서 Lock-free 구조로](/posts/linux-systems-week7-scheduler/#내장-리스트에서-lock-free-구조로)

</details>

<details><summary>17. [코드] 주어진 lock-free 리스트의 삽입 절차가 락 없이 삽입 순서를 정하는 원리와, 이 절차만으로는 남는 문제를 설명하라. 구조체의 removed와 gc_entry가 삭제에서 맡는 역할과, 중복 삭제 가능성이 있을 때 필요한 것도 서술하라.</summary>

**주어진 것.**

```c
struct cat {
    int var;
    struct list_head entry;
    atomic_t removed;
    struct list_head gc_entry;
};
```

```text
새 노드 초기화
old_tail = atomic_exchange(shared_tail, new_node)
new_node.prev = old_tail
old_tail.next = new_node
```

1. **출발점.** 기존 리스트의 삽입은 새 노드와 이웃의 next·prev를 여러 번 수정한다. 전역 락으로 이 구간을 보호하면 단순하지만 모든 삽입이 직렬화된다. 이 lock-free 방식은 원형 리스트가 아니라 `next=NULL`, `prev=self`로 시작하는 head를 두고 head의 prev를 tail로 쓴다.
2. **삽입 순서의 결정.** 삽입은 tail을 원자적으로 교체하고 이전 tail을 돌려받는다. 두 스레드가 동시에 삽입해도 exchange에 성공한 순서에 따라 서로 다른 이전 tail을 받으므로, 각자 자기 노드를 붙일 자리가 정해진다.
3. **남는 문제.** tail 교환과 `old_tail.next` 연결은 두 단계다. 앞 스레드가 교환 직후 멈추면 뒤 노드가 있어도 head에서 따라가는 경로가 잠시 끊길 수 있다. 빈 리스트에서 A가 tail을 자기 노드로 바꾸고 멈춘 사이 B가 그 뒤에 자기 노드를 붙이면, A가 `head->next`를 연결하기 전까지 head에서 출발한 검색은 두 노드에 도달하지 못한다. 삽입 순서가 예약된 것과 검색자에게 완성된 경로가 보이는 것은 별개이므로 검색의 종료 조건, 재시도, 공개 순서를 따로 정해야 한다.
4. **논리적 삭제.** 검색 중인 스레드가 노드 주소를 이미 가지고 있는데 다른 스레드가 즉시 `kfree()`하면 use-after-free가 된다. 그래서 `removed`를 표시해 더 이상 유효한 데이터로 선택하지 않게 하고, `gc_entry`로 GC 리스트에 연결한다. 기존 노드는 순회 연결을 위해 메모리에 남기고, 더 이상 참조자가 없음을 확인한 뒤 실제 연결 제거와 해제를 수행한다. 검색은 연결을 따라가되 sentinel과 논리 삭제된 노드를 건너뛴다.
5. **중복 삭제.** 중복 삭제 가능성이 있으면 `removed: 0 → 1`의 승자를 정해 GC 등록과 total 감소가 한 번만 일어나게 해야 한다. 로컬 반복자 `iter`에 CAS를 적용하는 것만으로는 공유 `next`나 객체 수명이 보호되지 않는다.
6. **표시 읽기.** `removed`는 바깥 `struct cat`의 멤버이므로 `list_head *`에서 바로 읽을 수 없다. GC 리스트의 노드라면 `list_entry(entry, struct cat, gc_entry)`로 바깥 객체를 복원한 뒤 `atomic_read(&cur->removed)`로 읽는다. 일반 리스트에서는 `entry`, GC 리스트에서는 `gc_entry`를 기준으로 복원한다.

**빠뜨리기 쉬운 것.** atomic 연산 하나를 썼다는 사실만으로 임의의 검색·삭제가 모두 안전해지거나 알고리즘 전체의 lock-free 진행성이 증명되는 것은 아니다. 여러 포인터를 함께 바꾸는 문제와 객체를 해제하는 문제까지 해결해야 한다.

자세한 설명: 7주차 [내장 리스트에서 Lock-free 구조로](/posts/linux-systems-week7-scheduler/#내장-리스트에서-lock-free-구조로), [Atomic exchange로 tail 자리 예약하기](/posts/linux-systems-week7-scheduler/#atomic-exchange로-tail-자리-예약하기), [논리적 삭제와 메모리 회수](/posts/linux-systems-week7-scheduler/#논리적-삭제와-메모리-회수)

</details>

## 5. 스케줄러의 발전

<details><summary>18. [정의] 스케줄러가 하는 일을 정의하고 스케줄링을 평가하는 다섯 가지 기준을 쓰라. Round Robin을 예로, time slice의 길이를 정할 때 이 기준들이 어떻게 충돌하는지도 서술하라.</summary>

스케줄러는 실행 가능한 태스크 중 누가, 언제, 얼마나 CPU를 사용할지 정한다. 한 논리 CPU에서 같은 순간 실행하는 태스크는 하나이므로, 시간을 나눠 사용하는 time-multiplexing과 실행 도중 CPU를 회수하는 preemption으로 여러 태스크를 번갈아 실행한다.

| 기준 | 묻는 것 |
|---|---|
| Utilization | CPU가 유용한 작업을 수행하는 비율이 높은가 |
| Throughput | 단위 시간에 얼마나 많은 일을 완료하는가 |
| Turnaround time | 작업 제출부터 완료까지 얼마나 걸리는가 |
| Fairness | 각 태스크·그룹이 정해진 몫을 받는가 |
| Responsiveness | 입력이나 이벤트에 얼마나 빨리 반응하는가 |

Round Robin은 FIFO 순서로 각 태스크에 time slice를 주고, 시간을 다 쓴 태스크를 뒤로 보낸 뒤 다음 태스크를 실행한다. 끝나거나 잠든 태스크는 그만큼 CPU를 일찍 내놓는다. 모든 태스크가 같은 slice q를 끝까지 쓰고, runnable 태스크 수 n이 고정되어 있으며, 전환 비용을 무시하면 한 바퀴 시간은 `q × n`이다.

같은 태스크를 오래 실행하면 전환 비용은 줄지만 다른 태스크의 응답이 늦어질 수 있다. 반대로 너무 짧게 나누면 context switch와 캐시 영향이 커진다. 긴 slice는 대기 지연을 늘리고 짧은 slice는 전환 비용을 늘리므로 응답성과 처리량이 충돌한다. 그래서 어떤 스케줄러가 좋다는 평가는 무엇을 빠르게 하려는지와 함께 읽어야 한다.

자세한 설명: 7주차 [스케줄링의 목표](/posts/linux-systems-week7-scheduler/#1-스케줄링의-목표), [Round Robin](/posts/linux-systems-week7-scheduler/#round-robin)

</details>

<details><summary>19. [비교] O(N) 스케줄러, O(1) 스케줄러, CFS를 run queue의 자료구조, 다음 태스크를 고르는 방식, CPU 시간을 배정하는 기준으로 비교하고, O(N)과 O(1)이 각각 남긴 문제를 서술하라.</summary>

| 기준 | O(N) | O(1) | CFS |
|---|---|---|---|
| Run queue | 하나의 전역 run queue와 락 | CPU마다 우선순위별 리스트 배열 둘(active, expired)과 bitmap | CPU별 run queue 안에서 엔티티를 red-black tree로 관리한다. 가장 왼쪽 노드를 가리키는 포인터와 `min_vruntime`을 유지한다 |
| 다음 태스크 선택 | 후보를 훑어 goodness가 가장 높은 태스크를 고른다 | bitmap으로 비어 있지 않은 가장 높은 우선순위의 큐를 찾아 고른다 | vruntime이 최소인 태스크를 우선 고른다 |
| CPU 시간 배정 | credit. 실행하면 소모하고 모두 소진하면 다시 채운다 | 우선순위에 따른 time slice. 몫을 다 쓰면 expired로 옮기고, active가 비면 두 배열의 포인터를 바꾼다 | nice를 weight로 바꾸고, scheduling period를 weight 비율로 나눈다 |
| 선택 비용 | 고를 때마다 N개를 살핀다 | 모든 태스크를 순회하지 않는다 | tree 삽입·삭제는 O(log n)이고, 최소 후보는 포인터로 빠르게 접근한다 |

O(N)의 goodness는 단순화하면 일반 태스크가 credit이 남아 있을 때 `credit + priority`, credit이 0일 때 0이고, 실시간 태스크는 `1000 + priority`다. Credit을 모두 소진하면 다시 채우는데, 이전 몫을 다 쓰지 않고 잠든 태스크에는 남은 time slice의 절반을 다음 epoch에 더한다. I/O를 기다리느라 CPU를 많이 쓰지 못한 태스크가 돌아왔을 때 응답성을 높이려는 방식이다.

O(N)이 남긴 문제는 선택 비용과 확장성이다. 다음 후보를 고를 때마다 N개를 살피므로 태스크가 많으면 스케줄러 자신이 CPU를 상당히 사용하고, 하나의 전역 run queue와 락에 의존하는 구조는 멀티코어에서 경쟁을 만든다.

O(1)은 선택 비용을 일정하게 만들었지만 공정성 문제를 남겼다.

1. **절대 시간 차이와 비율 차이.** 100ms와 95ms의 차이는 작지만 10ms와 5ms는 두 배 차이다. 같은 priority 한 단계가 같은 상대적 CPU 비중을 뜻하지 않는다.
2. **응답성과 처리량의 충돌.** 긴 slice는 대기 지연을 늘리고 짧은 slice는 전환 비용을 늘린다.
3. **Expired 대기.** active가 계속 채워지면 expired의 실행이 오래 지연될 수 있어 별도 방지 정책이 필요하다.
4. **대화형 작업 판별의 복잡성.** 오래 잠든 이유를 사용자 입력이라고 추정하지만 다른 이유로 잠들었을 수도 있다.

O(1)이 우선순위와 고정적인 시간 차이를 연결한 것과 달리, CFS는 가중치를 통해 CPU 시간의 상대적인 몫을 정한다.

**빠뜨리기 쉬운 것.** O(N)·O(1)이라는 이름은 다음 태스크 선택의 구조를 가리키며, 선택이 빠르다고 공정한 비율이 보장되는 것은 아니다. O(1)에서 expired로 가는 것은 종료한 태스크가 아니라 몫을 다 쓴 runnable 태스크이고, 배열 교체는 태스크를 하나씩 복사하지 않고 두 배열의 포인터를 바꾸는 것이다.

자세한 설명: 7주차 [O(N): Credit과 Goodness](/posts/linux-systems-week7-scheduler/#on-credit과-goodness), [O(1)이 공정성 문제를 모두 해결하지 못한 이유](/posts/linux-systems-week7-scheduler/#o1이-공정성-문제를-모두-해결하지-못한-이유), [Scheduling class와 Run queue](/posts/linux-systems-week7-scheduler/#scheduling-class와-run-queue)

</details>

<details><summary>20. [유도] vruntime을 정의하고, 최소 vruntime 태스크를 고르는 규칙이 CPU 시간을 weight에 비례하게 나누는 이유를 식으로 보이라. 새로 들어온 태스크의 vruntime을 0으로 두면 안 되는 이유도 쓰라.</summary>

Fair-share 모델은 정해진 가중치에 비례해 CPU 시간을 나눈다. 한 CPU에서 경쟁 집합과 가중치가 일정한 이상적인 상황에서 태스크 i의 몫은 다음과 같다.

```text
태스크 i의 이상적 CPU 시간
  = (weight_i / runnable 태스크들의 weight 합) × 관찰 시간
```

CFS는 nice를 weight로 바꾼다. 기준인 nice 0의 weight가 1024이고, nice 한 단계마다 weight가 대략 1.25배 비율로 바뀐다. vruntime은 실제 실행 시간에 가중치를 반영한 값이며, 가중치가 고정된 구간에서 다음처럼 증가한다.

```text
Δvruntime = Δ실제 실행 시간 × 1024 / weight
```

비례 분배가 되는 이유는 다음과 같다.

1. weight가 클수록 같은 실제 실행 시간에 대한 vruntime 증가가 작다. weight 1024인 태스크는 1ms 실행에 vruntime이 1ms 늘고, weight가 그 두 배인 태스크는 2ms를 실행해야 1ms 늘어난다.
2. CFS는 vruntime이 최소인 태스크를 우선 고른다. vruntime이 천천히 늘어나는 태스크는 더 많은 실제 CPU 시간을 받아야 다른 태스크와 비슷한 vruntime에 도달한다. 공정한 상태에서 비슷해지는 것은 실제 runtime이 아니라 가중치로 정규화한 vruntime이다.
3. 두 태스크 A, B가 충분한 시간 동안 실제로 실행한 시간을 `t_A`, `t_B`라 하고 두 태스크의 vruntime 증가량이 같다고 두면 `t_A × 1024 / weight_A = t_B × 1024 / weight_B`다.
4. 따라서 `t_A / t_B = weight_A / weight_B`다. 실제 CPU 시간이 weight에 비례하므로 fair-share 식의 몫과 일치한다.

CFS는 엔티티를 red-black tree로 관리하고 가장 왼쪽 노드를 가리키는 포인터를 유지해 최소 후보에 빠르게 접근한다.

새 태스크의 vruntime을 기존 태스크들과 무관하게 0으로 두면, 오래 실행한 태스크보다 값이 계속 작아 CPU를 독점할 수 있다. 그래서 run queue의 `min_vruntime`을 기준으로 배치해 현재 시간축에 맞춘다. `min_vruntime`은 실행 중인 엔티티를 포함한 진행 기준이며 단조 증가하도록 관리된다.

이 설명은 전통적인 CFS의 vruntime 모델이다. 현재 커널의 fair scheduling은 EEVDF로 발전하고 있으므로 최소 vruntime 선택을 모든 최신 커널의 정확한 선택 규칙으로 확대하지 않는다.

자세한 설명: 7주차 [Fair-share 모델과 CFS](/posts/linux-systems-week7-scheduler/#fair-share-모델과-cfs), [Nice에서 Weight로](/posts/linux-systems-week7-scheduler/#nice에서-weight로), [Virtual runtime](/posts/linux-systems-week7-scheduler/#virtual-runtime)

</details>

<details><summary>21. [계산] 주어진 O(1) 스케줄러 모델과 태스크 표에서 세 태스크의 time slice를 구하고, 실행 순서와 배열 교환 시각, 각 태스크의 완료 시각과 turnaround를 구하라.</summary>

**주어진 것.** O(1) 스케줄러를 다음처럼 단순화한다. CPU는 하나다. Active 배열에서 priority가 가장 높은 태스크를 골라 자기 time slice만큼 실행한다. Slice를 다 쓴 태스크는 expired로 옮기고, active가 비면 두 배열을 교환한다. 실행 도중 도착한 태스크는 active에 들어간다. 여기서 priority는 숫자가 클수록 먼저 고르는 설명용 값이며, priority가 한 단계 높을 때마다 time slice가 5ms 길다. priority 19의 slice는 100ms다.

| 태스크 | priority | 도착 | 총 요구 |
|---|---:|---:|---:|
| T1 | 35 | 0ms | 400ms |
| T2 | 27 | 0ms | 300ms |
| T3 | 21 | 250ms | 200ms |

**Time slice.** priority 19보다 몇 단계 높은지에 5ms를 곱해 100ms에 더한다.

```text
T1: 100 + 5 × (35 − 19) = 180ms
T2: 100 + 5 × (27 − 19) = 140ms
T3: 100 + 5 × (21 − 19) = 110ms
```

**실행 순서.**

| 구간(ms) | 실행·상태 변화 | 남은 요구 T1/T2/T3 |
|---|---|---|
| 0~180 | T1 실행 후 expired | 220 / 300 / 미도착 |
| 180~320 | T2 실행 후 expired. 250ms에 T3가 도착해 active에 들어감 | 220 / 160 / 200 |
| 320~430 | T3 실행 후 expired | 220 / 160 / 90 |
| 430 | active가 비어 두 배열 교환 | |
| 430~610 | T1 실행 후 expired | 40 / 160 / 90 |
| 610~750 | T2 실행 후 expired | 40 / 20 / 90 |
| 750~840 | T3가 남은 90ms를 slice 110ms 안에 끝내고 종료 | 40 / 20 / 0 |
| 840 | active가 비어 두 배열 교환 | |
| 840~880 | T1 종료 | 0 / 20 / 0 |
| 880~900 | T2 종료 | 0 / 0 / 0 |

배열 교환은 430ms와 840ms에 일어난다.

**완료 시각과 turnaround.** Turnaround는 완료 시각에서 도착 시각을 뺀 값이다.

| 태스크 | 완료 시각 | turnaround |
|---|---:|---:|
| T1 | 880ms | 880 − 0 = 880ms |
| T2 | 900ms | 900 − 0 = 900ms |
| T3 | 840ms | 840 − 250 = 590ms |

총 요구의 합 `400 + 300 + 200 = 900ms`가 마지막 완료 시각과 같으므로 CPU가 쉰 구간은 없다.

자세한 설명: 7주차 [Active와 Expired](/posts/linux-systems-week7-scheduler/#active와-expired), [O(1) 실행 예제](/posts/linux-systems-week7-scheduler/#o1-실행-예제)

</details>

<details><summary>22. [계산] 주어진 CFS 설정에서 세 태스크의 scheduling period, CPU 몫, ideal slice를 구하고, 각 태스크가 자기 slice만큼 실행했을 때의 vruntime 증가량을 비교하라. runnable 태스크가 nice 0짜리 8개로 바뀌었을 때의 period와 slice도 구하라.</summary>

**주어진 것.** `target_latency = 20ms`, `min_granularity = 4ms`다. 한 CPU의 run queue에 A(nice -1), B(nice 0), C(nice 1) 세 태스크만 계속 runnable이다. weight는 nice -1이 1277, nice 0이 1024, nice 1이 820이다.

**Period.** threshold는 태스크 수이고 period는 시간이다.

```text
threshold = target_latency / min_granularity = 20 / 4 = 5개
n = 3 ≤ 5 이므로 period = target_latency = 20ms
```

**몫과 ideal slice.** weight의 합은 `1277 + 1024 + 820 = 3121`이고, `ideal_slice_i = period × weight_i / Σweight`다.

| 태스크 | weight | 몫 = weight / 3121 | ideal slice = 20ms × 몫 |
|---|---:|---:|---:|
| A (nice -1) | 1277 | 40.92% | 8.183ms |
| B (nice 0) | 1024 | 32.81% | 6.562ms |
| C (nice 1) | 820 | 26.27% | 5.255ms |

세 slice의 합은 20ms다.

**vruntime 증가량.** `Δvruntime = Δ실제 실행 시간 × 1024 / weight`에 각자의 slice를 넣는다.

```text
A: 8.183 × 1024 / 1277 ≈ 6.562ms
B: 6.562 × 1024 / 1024 = 6.562ms
C: 5.255 × 1024 / 820  ≈ 6.562ms
```

세 값이 같다. slice가 `period × weight / Σweight`이므로 어느 태스크든 증가량은 `period × 1024 / Σweight = 20 × 1024 / 3121 ≈ 6.562ms`가 된다. 실제 실행 시간은 8.183ms, 6.562ms, 5.255ms로 다르지만 가중치로 정규화한 vruntime은 같은 만큼 늘어난다.

**nice 0 태스크 8개.** `n = 8 > 5`이므로 `period = n × min_granularity = 8 × 4 = 32ms`다. weight가 모두 같으므로 태스크당 `32 / 8 = 4ms`다. period를 20ms로 고정했다면 태스크당 2.5ms로 줄었을 것이다. 태스크 수가 임계값을 넘으면 더 잘게 나누는 대신 한 바퀴를 길게 잡으며, 그만큼 각 태스크가 다음 차례까지 기다리는 시간은 늘어날 수 있다.

**빠뜨리기 쉬운 것.** 이 slice는 어떤 상황에서도 선점되지 않고 그 시간만큼 실행한다는 보장이 아니다. 상위 클래스의 실행, block, wakeup 같은 사건이 개입한다. 한 CPU에서 경쟁 집합과 가중치가 일정한 이상적인 상황의 값이다.

자세한 설명: 7주차 [Nice에서 Weight로](/posts/linux-systems-week7-scheduler/#nice에서-weight로), [Virtual runtime](/posts/linux-systems-week7-scheduler/#virtual-runtime), [Scheduling period와 비례 slice 계산](/posts/linux-systems-week7-scheduler/#scheduling-period와-비례-slice-계산)

</details>

## 6. CFS의 실행

<details><summary>23. [정의] 그룹 스케줄링이 무엇인지 설명하고, sched_entity가 그 구조를 어떻게 표현하는지 cfs_rq와 my_q 필드의 차이와 함께 서술하라.</summary>

그룹 스케줄링은 CPU 시간을 태스크에 바로 나누지 않고, 먼저 그룹에 몫을 주고 그룹 안에서 다시 나누는 방식이다. 같은 weight의 태스크 5개에 20%씩 주면 태스크 관점에서는 공정하지만, 사용자 A가 4개, B가 1개를 실행했다면 사용자별 몫은 80%와 20%가 된다. 같은 weight의 그룹 A·B에 50%씩 배정하면 A의 태스크 4개는 각각 12.5%, B의 태스크 하나는 50%를 받는다(모든 태스크가 계속 runnable인 단일 CPU를 가정). 그룹 안에 다시 그룹을 둘 수 있고, 그때 태스크의 몫은 계층마다의 비율을 곱한 값이다.

`sched_entity`는 이 계층을 표현하는 공통 단위다. 태스크 자체뿐 아니라 태스크 그룹도 하나의 `sched_entity`로서 스케줄링 후보가 된다. 엔티티는 가중치 `load`, RB tree에 연결되는 노드 `run_node`, runnable 집합에 포함되는지를 나타내는 `on_rq`, 누적 실제 실행 시간 `sum_exec_runtime`, weight로 보정한 누적 실행 시간 `vruntime`, 그룹 계층의 부모와 깊이 `parent`·`depth`를 가진다.

`cfs_rq`와 `my_q`는 방향이 반대다. `cfs_rq`는 이 엔티티가 소속되어 다른 후보들과 경쟁하는 run queue이고, `my_q`는 그룹 엔티티가 내부에 가진 자식 run queue다. 상위 큐에서 그룹 엔티티가 선택되면 그 `my_q`로 내려가 실제로 실행할 자식을 고른다. 같은 엔티티가 상위 단계의 후보이면서 하위 단계로 들어가는 입구가 된다.

**빠뜨리기 쉬운 것.** 그룹별 몫은 Cgroup의 구성과 가중치에 따른 분배다. 사용자가 다르다는 이유만으로 자동으로 50:50이 되는 것은 아니다.

자세한 설명: 9주차 [태스크의 공정성과 사용자의 공정성](/posts/linux-systems-week9-scheduler/#태스크의-공정성과-사용자의-공정성), [sched_entity의 필드](/posts/linux-systems-week9-scheduler/#sched_entity의-필드)

</details>

<details><summary>24. [비교] CFS에서 엔티티가 runnable 집합에 속하는 것, RB tree에 연결된 것, 현재 실행 중인 것이 어떻게 다른지 비교하고, RB tree와 min_vruntime이 각각 어디에 쓰이는지 서술하라.</summary>

세 상태는 같지 않다.

| 상태 | runnable 회계에 포함 (`on_rq`) | RB tree에 연결 | `cfs_rq->curr` |
|---|---|---|---|
| 실행을 기다리는 엔티티 | 예 | 예 | 아니오 |
| 현재 실행 중인 엔티티 | 예 | 보통 제외 | 예 |
| 잠든 엔티티 | 아니오 | 제외 | 아니오 |

RB tree는 실행을 기다리는 엔티티를 `vruntime` 순으로 정렬해 둔다. 삽입할 때 `vruntime`을 비교하며 왼쪽·오른쪽으로 내려가 자리를 찾고, `rb_insert_color_cached()`가 균형과 leftmost cache를 갱신한다. 다음 엔티티를 고르는 전통적인 CFS의 `pick_next_entity()`는 tree의 leftmost를 현재 엔티티와 비교한다.

현재 실행 중인 엔티티는 실행할수록 `vruntime`이 바뀌므로 tree에서 빼 두고 `cfs_rq->curr`로 관리한다. 다시 기다리게 될 때 갱신된 키로 tree에 넣는다. 따라서 `on_rq = 1`이어도 tree 밖일 수 있다. Tree만 다루는 `__enqueue_entity()`·`__dequeue_entity()`와, 계층을 따라 runnable 수와 load까지 반영하는 `enqueue_task_fair()`·`dequeue_task_fair()`도 구분한다.

`min_vruntime`은 run queue가 가진 `vruntime`의 기준이고 `update_curr()`가 실행 시간을 정산할 때 함께 갱신된다. `enqueue_entity()`는 필요한 경우 이 기준을 더해 엔티티의 좌표를 그 큐에 맞춘다. CPU 이동 같은 특정 경로에서는 이전 큐의 `min_vruntime`을 빼 상대값으로 만들고, 새 큐에 넣을 때 새 기준을 더한다. 이전 큐의 기준이 100이고 태스크 값이 103이면 상대값은 3이고, 새 큐의 기준이 500이면 503으로 놓는다. CPU를 옮겼다는 이유로 임의로 큰 이득이나 손해를 받지 않도록 시간축을 맞추는 것이다.

**빠뜨리기 쉬운 것.** Tree의 노드 수만 세면 현재 실행 중인 엔티티가 빠진다. 또 `min_vruntime`을 더하고 빼는 처리는 모든 wakeup에 무조건 하는 것이 아니라 경로의 flags에 따라 달라진다.

자세한 설명: 9주차 [Runnable 집합과 RB tree는 같지 않다](/posts/linux-systems-week9-scheduler/#runnable-집합과-rb-tree는-같지-않다), [Tree 삽입·삭제](/posts/linux-systems-week9-scheduler/#tree-삽입삭제), [Enqueue·Dequeue와 상대 vruntime](/posts/linux-systems-week9-scheduler/#enqueuedequeue와-상대-vruntime)

</details>

<details><summary>25. [흐름] 스케줄링이 요청되는 세 시점(timer tick, wakeup, sleep)에서 각각 일어나는 일을 순서대로 쓰고, NEED_RESCHED가 설정되는 것과 실제 context switch가 어떻게 다른지 서술하라.</summary>

스케줄링 요청은 timer tick을 이용하는 주기적 검사와, wakeup·sleep·양보·우선순위나 클래스 변경에서 생기는 이벤트 기반 검사의 두 경로로 들어온다.

1. **Tick.** Timer interrupt에서 `scheduler_tick()`이 실행된다. 이 함수는 현재 CPU의 run queue와 현재 태스크를 얻고, run queue 락 아래에서 시계를 갱신한 뒤 현재 태스크가 속한 클래스의 `task_tick`을 부른다.
2. CFS에서는 `task_tick_fair()`가 현재 태스크의 엔티티부터 부모 그룹까지 올라가며 `entity_tick()`을 수행한다. 이 과정에서 `update_curr()`가 실행 시간과 `vruntime`을 갱신하고, `check_preempt_tick()`이 `sched_slice()`가 계산한 이상적 몫과 이번 실행량을 비교해 필요하면 `resched_curr()`를 부른다.
3. `resched_curr()`는 현재 CPU의 태스크에 `TIF_NEED_RESCHED`를 설정한다. 이미 요청이 있으면 중복 작업을 피한다.
4. **Wakeup.** `wake_up_process()`에서 `try_to_wake_up()`으로 들어가 잠든 태스크를 runnable로 만들고, 적절한 CPU의 run queue에 `enqueue_task()`로 넣는다. 이어서 `check_preempt_curr()`가 현재 태스크와 비교해, 클래스가 더 높거나 같은 fair 클래스에서 새 후보가 충분히 유리하면 `resched_curr()`를 부른다.
5. **Sleep.** 태스크가 기다려야 할 때는 스스로 상태를 바꾸고 CPU를 양보한다. `nanosleep`이라면 `TASK_INTERRUPTIBLE` 설정, 타이머 시작, `schedule()` 계열 호출, 타이머·시그널 확인 순서다.
6. **요청이 실행되는 지점.** `NEED_RESCHED`는 요청을 표시한 flag일 뿐이다. 실제 전환은 스케줄링이 가능한 지점에서 `schedule()` 계열이 실행될 때 일어난다. 선점 금지 동안 쌓인 요청은 `preempt_enable()` 경로에서 검사하고, IRQ 처리가 끝난 뒤에도 재스케줄링 가능 여부를 확인한다.

재스케줄링 요청과 context switch는 별개다. Flag가 섰다고 어떤 문맥에서든 즉시 스택과 태스크를 바꾸는 것이 아니고, `schedule()`이 실행되어도 다시 고른 태스크가 이전과 같으면 전환은 생략된다.

**빠뜨리기 쉬운 것.** Timer tick은 현재 실행량을 점검하는 계기이지 매 tick마다 태스크를 교체하라는 명령이 아니다. 몫이 남았거나 더 적절한 후보가 없으면 같은 태스크가 계속 실행한다.

자세한 설명: 9주차 [스케줄링 요청: tick, wakeup, sleep](/posts/linux-systems-week9-scheduler/#2-스케줄링-요청-tick-wakeup-sleep), [scheduler_tick과 update_curr](/posts/linux-systems-week9-scheduler/#scheduler_tick과-update_curr), [선점 금지가 풀릴 때와 인터럽트 반환](/posts/linux-systems-week9-scheduler/#선점-금지가-풀릴-때와-인터럽트-반환)

</details>

<details><summary>26. [흐름] __schedule()이 하는 일을 순서대로 쓰고, pick_next_task()가 다음 태스크를 정하는 과정을 CFS의 그룹 계층까지 포함해 서술하라.</summary>

`__schedule(bool preempt)`는 현재 CPU의 run queue `rq`와 이전 태스크 `prev`를 얻고, 동기화된 상태에서 다음 순서로 진행한다.

1. 자발적 대기라면 이전 태스크의 상태를 확인한다.
2. Interruptible 상태인데 처리할 시그널이 있으면 runnable로 되돌릴 수 있다.
3. 실제로 잠들어야 하면 `deactivate_task()`로 runnable 집합에서 제외한다.
4. `pick_next_task()`로 다음 태스크 `next`를 고른다.
5. 재스케줄링 요청을 정리한다.
6. `prev != next`이면 전환 횟수와 현재 태스크를 갱신하고 `context_switch()`한다.

`pick_next_task()`는 스케줄링 클래스를 따라 후보를 찾는다. 현재 태스크가 fair이고 runnable 태스크가 모두 fair이면 곧바로 fair 클래스에서 찾는 빠른 경로를 탄다. 거기서 후보가 없으면 부하 분산을 시도하거나 idle을 고를 수 있고, `RETRY_TASK`가 나오면 클래스 전체를 다시 살핀다. 일반 경로는 우선순위 순서대로 각 클래스의 `pick_next_task()`를 호출해 후보가 나오면 그것을 고른다.

CFS 안에서는 `pick_next_entity()`가 RB tree의 leftmost와 현재 엔티티를 비교해 엔티티를 고른다. 현재 엔티티는 tree 밖에 있으므로 따로 후보에 넣는다. 고른 엔티티가 그룹 엔티티면 그 `my_q`에 해당하는 내부 run queue로 내려가 다시 고르고, 최종 태스크 엔티티에 도달했을 때 `task_of(se)`로 실행할 태스크를 얻는다. 엔티티를 바꿀 때 `put_prev_entity()`는 이전 엔티티가 여전히 runnable이면 시간을 정산해 tree에 되돌리고, `set_next_entity()`는 새 엔티티를 tree에서 빼고 실행 시작 기준과 `prev_sum_exec_runtime`을 설정한다.

**빠뜨리기 쉬운 것.** `__schedule()`을 호출했다고 항상 다른 태스크로 바뀌지는 않는다. 고른 결과가 이전과 같으면 `context_switch()`는 생략된다.

자세한 설명: 9주차 [\_\_schedule: 이전 태스크 처리와 다음 태스크 선택](/posts/linux-systems-week9-scheduler/#__schedule-이전-태스크-처리와-다음-태스크-선택), [pick_next_task와 그룹 계층 내려가기](/posts/linux-systems-week9-scheduler/#pick_next_task와-그룹-계층-내려가기), [Runnable 집합과 RB tree는 같지 않다](/posts/linux-systems-week9-scheduler/#runnable-집합과-rb-tree는-같지-않다)

</details>

<details><summary>27. [계산] weight가 2048, 1024, 512인 세 태스크가 한 CPU에서 계속 runnable일 때, 1ms tick마다의 vruntime 변화를 따라가 28ms 시점과 33ms 시점에 고를 태스크를 구하라.</summary>

**주어진 것.** 태스크 A·B·C의 weight는 각각 2048, 1024, 512이고 처음 `vruntime`은 모두 0이다. Period는 8ms, tick은 1ms다. Tick에서는 이번에 선택된 뒤의 실행량이 이상적 몫을 넘었는지만 검사하고, 넘었으면 `vruntime`이 가장 작은 태스크를 고른다. `vruntime`이 같으면 A, B, C 순으로 고른다.

**이상적 몫과 증가율.** Weight 합은 `2048 + 1024 + 512 = 3584`이고 이상적 몫은 `period × weight / weight 합`이다. `update_curr()`는 실행한 시간 `Δ실행`에 대해 `vruntime += Δ실행 × 1024 / weight`를 더한다.

| 태스크 | weight | 이상적 몫(ms) | 초과가 확인되는 tick | 1ms 실행당 `vruntime` 증가 |
|---|---:|---:|---:|---:|
| A | 2048 | `8 × 2048/3584 ≈ 4.571` | 5ms째 | `1024/2048 = 0.5` |
| B | 1024 | `8 × 1024/3584 ≈ 2.286` | 3ms째 | `1024/1024 = 1.0` |
| C | 512 | `8 × 512/3584 ≈ 1.143` | 2ms째 | `1024/512 = 2.0` |

A는 4ms를 실행한 시점에는 4.571ms를 넘지 않았고 다음 tick인 5ms에서 초과가 확인되므로, 한 번 선택되면 5ms를 실행한다. 같은 식으로 B는 3ms, C는 2ms다. 한 차례에 늘어나는 `vruntime`은 A가 `5 × 0.5 = 2.5`, B가 `3 × 1.0 = 3.0`, C가 `2 × 2.0 = 4.0`이다.

**타임라인.** 각 구간이 끝날 때마다 세 값 가운데 가장 작은 쪽을 고른다.

| 실행 구간(ms) | 태스크 | 실행 뒤 그 태스크의 `vruntime` | 그 시점의 (A, B, C) |
|---|---|---:|---|
| 0~5 | A | 2.5 | (2.5, 0, 0) |
| 5~8 | B | 3.0 | (2.5, 3.0, 0) |
| 8~10 | C | 4.0 | (2.5, 3.0, 4.0) |
| 10~15 | A | 5.0 | (5.0, 3.0, 4.0) |
| 15~18 | B | 6.0 | (5.0, 6.0, 4.0) |
| 18~20 | C | 8.0 | (5.0, 6.0, 8.0) |
| 20~25 | A | 7.5 | (7.5, 6.0, 8.0) |
| 25~28 | B | 9.0 | (7.5, 9.0, 8.0) |
| 28~33 | A | 10.0 | (10.0, 9.0, 8.0) |

**28ms 시점.** `vruntime`은 A 7.5, C 8.0, B 9.0이다. 가장 작은 A를 고른다. 그때까지는 A, B, C가 차례로 돌았지만 여기서는 C보다 A가 먼저다. 고르는 기준이 순번이 아니라 `vruntime`이기 때문이다.

**33ms 시점.** A가 5ms를 더 실행해 10.0이 되었다. C 8.0, B 9.0, A 10.0이므로 C를 고른다.

0~28ms 동안 실행한 시간은 A 15ms, B 9ms, C 4ms다. 같은 실제 시간을 써도 weight가 작으면 자신의 몫을 더 많이 쓴 것으로 계산되므로(C는 1ms에 2.0), C가 선택되는 횟수가 가장 적다.

**빠뜨리기 쉬운 것.** `vruntime`의 증가분은 실제로 실행한 시간이 아니라 weight로 보정한 값이다. 또 이 타임라인은 tick에서 몫 소진만 검사하는 단순화한 계산이다. 실제 구현에는 granularity와 다른 후보의 `vruntime`을 고려하는 검사도 있다.

자세한 설명: 9주차 [scheduler_tick과 update_curr](/posts/linux-systems-week9-scheduler/#scheduler_tick과-update_curr), [CFS 실행 예제: 1ms Tick](/posts/linux-systems-week9-scheduler/#5-cfs-실행-예제-1ms-tick)

</details>

## 7. 물리 메모리 관리

<details><summary>28. [정의] UMA와 NUMA를 구분하고, 물리 메모리를 나누는 단위인 node, zone, page frame을 각각 정의하라. zone을 따로 나누는 이유도 쓰라.</summary>

UMA(Uniform Memory Access)는 어느 CPU에서 어느 메모리 위치를 접근하든 비용이 대체로 균일한 모델이다. NUMA(Non-Uniform Memory Access)는 메모리가 물리적으로 분산되어 있어, 어느 CPU에서 어느 메모리를 접근하느냐에 따라 지연과 대역폭이 달라지는 구조다. 가까운 node의 메모리에 접근하는 것이 local access, interconnect를 거쳐 다른 node의 메모리에 접근하는 것이 remote access다. 원격 메모리도 주소 공간상으로는 접근할 수 있지만 비용이 더 들 수 있다.

물리 메모리는 세 단계로 나뉜다.

- **Node**는 접근 위치와 거리의 단위다. 메모리 접근 특성을 나타내는 관리 단위이며 Linux는 `struct pglist_data`(`pg_data_t`)로 관리한다.
- **Zone**은 물리 메모리를 주소 범위나 용도 제약에 따라 묶은 것이다. 각 zone은 자체 buddy 할당 정보와 watermark를 가진다.
- **Page frame**은 고정 크기의 물리 메모리 블록이다. Page는 가상 메모리 문맥에서도 쓰는 단위이고, page frame은 물리 메모리의 그 크기 블록을 가리킨다.

Zone을 나누는 이유는 장치마다 DMA로 접근할 수 있는 주소 범위가 다를 수 있기 때문이다. x86 계열의 전형적인 경계로는 낮은 16MiB 영역인 `ZONE_DMA`(24비트 주소 제약의 구형 ISA 장치), 4GiB 아래인 `ZONE_DMA32`(32비트 DMA 주소 제약), 일반 커널 할당에 쓰는 `ZONE_NORMAL`이 있다. 낮은 주소 범위의 메모리만 쓸 수 있는 요청은 그 범위 안에서 여유를 찾아야 한다.

메모리 요청이 오면 node는 위치와 거리, zone은 사용할 수 있는 주소 범위 등의 제약, order는 필요한 연속 크기를 판단하는 축이 된다.

**빠뜨리기 쉬운 것.** Core, CPU socket, NUMA node는 항상 1:1이 아니다. 한 소켓이 여러 node로 나뉘거나 CPU 없는 메모리 node가 있을 수 있다. Zone의 경계와 종류도 아키텍처와 설정에 따라 다르다.

자세한 설명: 10주차 [NUMA: 물리적 분산, 논리적 공유](/posts/linux-systems-week10-memory-management/#numa-물리적-분산-논리적-공유), [Node → Zone → Page](/posts/linux-systems-week10-memory-management/#node--zone--page), [Zone 종류와 DMA](/posts/linux-systems-week10-memory-management/#zone-종류와-dma)

</details>

<details><summary>29. [정의] zonelist와 watermark를 각각 정의하고, zone의 free page가 줄어들 때 kswapd와 direct reclaim이 어떻게 관여하는지 MIN·LOW·HIGH 기준과 함께 서술하라.</summary>

**Zonelist**는 메모리를 할당할 때 어느 zone부터 시도할지 정한 참조 목록이다. Node의 `node_zones`가 그 node가 소유한 zone의 배열인 것과 달리, zonelist는 다른 node의 zone도 가리킬 수 있다. 로컬 후보와 원격 후보를 모두 담은 `ZONELIST_FALLBACK`과 해당 node로 제한하는 `ZONELIST_NOFALLBACK`(`__GFP_THISNODE` 관련)이 있다. 가능하면 가까운 메모리에서 할당하고 부족하면 허용된 원격 후보를 살핀다. 목록에 있다고 모든 요청이 모든 후보를 쓸 수 있는 것은 아니고, 요청이 허용한 zone 상한이 후보를 걸러 낸다. DMA32만 허용한 요청은 Normal 후보를 쓰지 않는다.

**Watermark**는 zone의 free page가 얼마나 남았는지에 따라 언제 회수를 시작하고 어느 문맥에서 수행할지 판단하는 임계값이다.

- 여유가 충분하면 `kswapd`는 잠들어 있다.
- Free page가 LOW 아래로 내려가면 background reclaim을 하는 `kswapd`를 깨우는 계기가 된다.
- 깨어난 `kswapd`는 HIGH 수준의 여유를 확보하려고 회수한다. LOW와 HIGH를 따로 두는 것은 회수 작업을 너무 자주 켰다 끄지 않기 위해서다.
- 여유가 더 부족해 할당 조건을 만족하지 못하면 메모리를 요청한 태스크가 direct reclaim에 참여할 수 있고, 그만큼 요청의 지연이 커진다.

Page allocator의 코드(5.4.214)로 보면, 첫 시도인 fastpath는 LOW watermark를 기준으로 zone을 검사한다. 실패해서 들어간 slowpath는 요청 조건이 허용하면 `kswapd`를 깨우고, 더 낮은 MIN watermark 기준으로 다시 시도하는 것부터 시작한다. 실제 판단에는 요청 order, GFP flags, 예약량도 함께 들어간다.

Direct reclaim은 별도의 데몬이 아니라 메모리를 요청한 태스크가 커널 안에서 직접 회수에 시간을 쓰는 경로다. 회수가 항상 swap-out인 것도 아니다. 깨끗한 파일 캐시는 버리고 나중에 파일에서 다시 읽을 수 있고, dirty 페이지는 쓰기 처리가 필요할 수 있으며, 익명 페이지는 swap이 설정되어 있을 때 swap-out 대상이 될 수 있다.

**빠뜨리기 쉬운 것.** Watermark는 free page의 여유에 대한 기준이다. Dirty page를 만드는 프로세스를 throttle하는 데 쓰는 임계값인 `vm.dirty_ratio`와는 다른 개념이다.

자세한 설명: 10주차 [Zone 구조와 Watermark](/posts/linux-systems-week10-memory-management/#zone-구조와-watermark), [Zonelist: 할당 후보의 탐색 순서](/posts/linux-systems-week10-memory-management/#zonelist-할당-후보의-탐색-순서), 13주차 [\_\_alloc_pages: fastpath와 slowpath](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#__alloc_pages-fastpath와-slowpath)

</details>

<details><summary>30. [비교] 외부 단편화와 내부 단편화를 정의해 비교하고, buddy allocator의 분할·병합 규칙과 compaction이 각각 외부 단편화에 어떻게 대응하는지 서술하라.</summary>

**외부 단편화**는 빈 공간의 합은 충분하지만 필요한 크기로 연속되어 있지 않은 상황이다. 4KiB가 비고, 그 옆 4KiB가 사용 중이고, 다시 4KiB가 비어 있으면 합은 8KiB지만 연속 8KiB 요청을 바로 만족시키지 못한다. **내부 단편화**는 할당받은 블록 안에서 실제로 쓰지 않는 공간이다. 29KiB가 필요해 32KiB 블록을 받으면 3KiB가 남는다. 앞의 것은 할당 블록 바깥의 구멍이고 뒤의 것은 블록 안의 낭비다.

Buddy allocator는 2의 거듭제곱 개수의 페이지로 된 블록을 order별 free 목록으로 관리한다. Order k의 블록은 `2^k`페이지다.

- **할당과 분할.** 요구량 이상인 가장 작은 order를 쓴다. 정확히 같은 크기여도 된다. 연속 3페이지 요청에는 4페이지인 order 2가 필요하다. 그 order의 목록이 비었으면 더 큰 블록을 반으로 나눠 한쪽을 내주고 나머지 절반은 free 목록에 둔다. 더 큰 블록밖에 없으면 여러 단계로 나눈다.
- **해제와 병합.** 해제한 블록과 같은 크기이며 정렬된 짝(buddy)이 모두 free이면 상위 order로 합치고, 상위 단계에서도 짝이 비어 있으면 반복한다. 주소가 붙어 있다는 이유만으로 합치지는 않는다. 프레임 0~3 블록을 나눈 order 1의 짝은 0~1과 2~3이다. 2~3과 4~5는 둘 다 비어 있어도 서로 다른 상위 블록에서 나온 조각이라 바로 합쳐지지 않는다.

병합은 이미 비어 있는 짝 블록을 합칠 뿐 사용 중인 페이지를 옮기지 않는다. **Compaction**은 이동 가능한 사용 중 페이지를 옮겨 free 공간을 모으는 작업이다. 둘 다 외부 단편화에 대응하지만 같은 연산이 아니다. 높은 order가 부족하면 회수와 compaction을 시도할 수 있고, 이동 불가능한 페이지가 있으면 큰 블록을 만들지 못할 수도 있다. 같은 order의 free block을 `MIGRATE_MOVABLE`·`MIGRATE_UNMOVABLE` 같은 migration type별 목록으로 나누어 두는 것도, 이동 가능한 것과 불가능한 것을 무작정 섞으면 나중에 연속 영역을 확보하기 어려워지기 때문이다.

**빠뜨리기 쉬운 것.** `/proc/buddyinfo`의 각 열은 페이지 수가 아니라 그 order의 free 블록 개수다. 또 여기서 문제가 되는 것은 물리적으로 연속된 블록을 요구하는 할당이며, 사용자 프로그램의 연속 가상 주소가 연속 물리 페이지를 뜻하지는 않는다.

자세한 설명: 10주차 [External·Internal fragmentation](/posts/linux-systems-week10-memory-management/#externalinternal-fragmentation), [해제와 병합](/posts/linux-systems-week10-memory-management/#해제와-병합), [Buddy merge와 Compaction의 차이](/posts/linux-systems-week10-memory-management/#buddy-merge와-compaction의-차이)

</details>

<details><summary>31. [흐름] page allocator가 order 0 페이지 한 장을 내주는 fastpath를 zone 선택부터 페이지 반환까지 순서대로 쓰고, per-CPU page list를 두는 이유와 그 목록을 다룰 때 인터럽트를 막는 이유를 서술하라.</summary>

5.4.214 기준이다. Page allocator의 입구는 먼저 `get_page_from_freelist()`를 부르고(fastpath), 페이지를 얻지 못했을 때만 `__alloc_pages_slowpath()`로 간다.

1. **Zone 선택.** `get_page_from_freelist()`는 zonelist가 정한 순서대로 zone을 하나씩 살핀다.
2. **Zone 검사.** 요청에 `__GFP_WRITE`가 있으면 그 zone이 속한 node가 dirty 한도를 넘었는지 보고, 넘었으면 다음 zone으로 간다. 이어서 watermark를 검사해(첫 시도의 기준은 LOW다), free page 수가 watermark와 예약분을 넘지 못하면 보통 그 zone을 건너뛴다.
3. **`rmqueue()`.** Order가 0이면 per-CPU page list(PCP)에서 꺼내고, 0보다 크면 buddy allocator를 직접 쓴다.
4. **PCP에서 꺼내기.** `rmqueue_pcplist()`가 `local_irq_save()`로 인터럽트를 막고 `this_cpu_ptr(zone->pageset)->pcp`로 이 CPU의 목록을 얻는다. `__rmqueue_pcplist()`가 해당 migratetype 목록의 맨 앞 한 장을 떼고 `pcp->count`를 줄인다.
5. **목록이 비었을 때.** `rmqueue_bulk()`가 `zone->lock`을 한 번 잡은 상태에서 `pcp->batch`번 `__rmqueue()`를 불러 buddy에서 한 장씩 꺼내 목록에 붙인다.
6. **Buddy에서 꺼내기.** `__rmqueue()`는 `__rmqueue_smallest()`로 요청한 order부터 위로 올라가며 빈 블록을 찾는다. 찾은 블록이 요청보다 크면 `expand()`가 반으로 쪼개며 뒤쪽 절반을 한 단계씩 낮은 order의 목록에 돌려놓는다.
7. **반환.** `prep_new_page()`가 페이지를 사용할 준비를 하고(`__GFP_ZERO`가 있는 요청이면 0으로 채운다) 페이지를 돌려준다. Zonelist가 끝날 때까지 얻지 못하면 `NULL`을 반환하고 slowpath로 넘어간다.

Buddy의 free list는 zone마다 하나이고 spinlock인 `zone->lock`으로 보호한다. 모든 CPU가 페이지 한 장이 필요할 때마다 이 lock을 잡으면 코어가 많을수록 기다리는 시간이 커진다. 그런데 요청의 대부분은 order 0이다. 그래서 각 zone이 CPU마다 작은 예비 목록을 두어, CPU가 자기 목록에서 꺼내는 동안에는 `zone->lock`이 필요 없게 한다. Lock은 목록이 비어 여러 장을 한꺼번에 가져올 때만 잡는다.

인터럽트를 막는 것은 이 목록을 lock 없이 다루기 때문이다. 다른 CPU는 이 목록을 건드리지 않으므로 막아야 할 것은 같은 CPU에서 끼어드는 실행뿐이다. 목록을 고치는 도중 인터럽트 핸들러가 같은 목록에서 페이지를 꺼내거나 넣으면 목록이 깨진다.

**빠뜨리기 쉬운 것.** Fastpath가 빠른 것은 이미 비어 있는 페이지를 목록에서 떼어 내기만 하기 때문이다. 누군가 쓰던 페이지를 비워 빈 페이지를 만드는 일은 slowpath에서 한다.

자세한 설명: 13주차 [get_page_from_freelist: zone을 고른다](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#get_page_from_freelist-zone을-고른다), [rmqueue와 per-CPU page list](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#rmqueue와-per-cpu-page-list), [전체 호출 경로](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#전체-호출-경로)

</details>

<details><summary>32. [계산] 4KiB 페이지를 쓰는 zone의 order별 free 블록 수가 주어졌을 때 free 용량을 구하고, 연속 11페이지 요청에서 일어나는 분할과 그 블록을 해제할 때의 병합을 추적하라.</summary>

**주어진 것.** 페이지 크기는 4KiB다. 어떤 zone의 order별 free 블록 수는 다음과 같고, order 6의 블록은 PFN 1024~1087이다. Migration type은 하나만 있다고 본다.

| order | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|---:|
| free 블록 수 | 5 | 3 | 0 | 2 | 0 | 0 | 1 |

- (1) 이 zone의 buddy free 용량은 얼마인가.
- (2) 연속 11페이지 요청은 어느 order로 처리되는가. 어느 블록이 어떻게 나뉘고, 요청 뒤의 order별 블록 수와 free 용량은 어떻게 되는가.
- (3) (2)에서 받은 블록을 곧바로 해제하면 어떻게 병합되는가.
- (4) (3)과 달리 (2)의 블록을 해제하지 않은 채 order 4 요청이 두 번 더 왔다. 차례로 할당된 세 블록을 X, Y, Z라 할 때 Y와 Z만 해제하면 free 목록은 어떻게 되는가.

**(1) Free 용량.** 각 열의 블록 수에 블록 크기 `2^k`페이지를 곱해 더한다.

```text
5×1 + 3×2 + 0×4 + 2×8 + 0×16 + 0×32 + 1×64 = 91페이지
91 × 4KiB = 364KiB
```

**(2) Order와 분할.** 11페이지 이상인 가장 작은 2의 거듭제곱은 16이므로 order 4(16페이지, 64KiB)가 필요하다. 받은 16페이지 가운데 5페이지(20KiB)는 요청이 쓰지 않는 내부 단편화다. Order 4와 order 5의 목록이 비었으므로 order 6 블록을 꺼내 두 번 나눈다. 나눌 때마다 뒤쪽 절반을 한 단계 낮은 목록에 돌려놓고 앞쪽 절반으로 계속한다.

| 반복 | 나누는 블록 | 목록에 돌려놓는 뒤쪽 절반 | 들어가는 곳 |
|---:|---|---|---|
| 1 | PFN 1024~1087 (order 6) | PFN 1056~1087 | order 5 |
| 2 | PFN 1024~1055 (order 5) | PFN 1040~1055 | order 4 |

남은 PFN 1024~1039(order 4)가 반환된다. Order 6 칸이 1 줄고 order 5와 order 4 칸이 1씩 늘어난다.

| order | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|---:|
| free 블록 수 | 5 | 3 | 0 | 2 | 1 | 1 | 0 |

Free 용량은 `91 - 16 = 75`페이지, 300KiB다.

**(3) 병합.** PFN 1024~1039의 짝은 같은 order 5 블록에서 갈라진 PFN 1040~1055다. 이 짝이 free이므로 합쳐 PFN 1024~1055(order 5)가 된다. 이 블록의 짝 PFN 1056~1087도 free이므로 다시 합쳐 PFN 1024~1087(order 6)이 된다. 목록은 처음 상태로 돌아간다.

**(4) 붙어 있어도 합쳐지지 않는 경우.** X는 (2)에서 받은 PFN 1024~1039다. 둘째 요청은 order 4 목록에 있던 PFN 1040~1055를 그대로 받는다(Y). 셋째 요청 때는 order 4 목록이 비었으므로 order 5 블록 PFN 1056~1087을 나눠, 뒤쪽 PFN 1072~1087을 order 4 목록에 두고 PFN 1056~1071을 받는다(Z).

- Y(PFN 1040~1055)를 해제한다. 짝은 X인데 사용 중이므로 병합하지 않고 order 4 목록에 둔다.
- Z(PFN 1056~1071)를 해제한다. 짝 PFN 1072~1087이 free이므로 합쳐 PFN 1056~1087(order 5)이 된다. 그 짝인 PFN 1024~1055에는 X가 사용 중이라 더 올라가지 못한다.

결과는 order 4에 PFN 1040~1055, order 5에 PFN 1056~1087이다. PFN 1040~1087의 48페이지가 연속으로 비어 있지만 하나의 블록이 되지 않는다. Y와 Z는 주소가 붙어 있어도 서로 다른 상위 블록에서 나온 조각이라 짝이 아니다.

**빠뜨리기 쉬운 것.** (1)의 답은 블록 수의 합 11이 아니라 블록 수에 크기를 곱한 합 91페이지다. 이 합은 buddy 목록에 있는 양일 뿐이고, per-CPU page list에 있는 페이지나 회수 가능한 cache는 들어 있지 않다.

자세한 설명: 10주차 [/proc/buddyinfo: 페이지 수가 아니라 블록 수](/posts/linux-systems-week10-memory-management/#procbuddyinfo-페이지-수가-아니라-블록-수), [해제와 병합](/posts/linux-systems-week10-memory-management/#해제와-병합), 13주차 [expand: 큰 블록을 반으로 쪼갠다](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#expand-큰-블록을-반으로-쪼갠다)

</details>

## 8. 주소 공간과 page fault

<details><summary>33. [정의] struct page가 무엇인지 page frame과 구별해 정의하고, PFN, struct page의 주소, 프레임의 물리주소, 프레임 내용을 읽는 가상주소가 서로 어떻게 대응하는지 서술하라.</summary>

`struct page`는 물리 페이지 프레임 하나를 설명하는 관리 정보이고, page frame은 실제 데이터가 들어가는 RAM의 공간이다. `struct page`에는 dirty·locked·LRU 같은 상태를 담는 `flags`, 파일 또는 익명 메모리와 연결되는 정보인 `mapping`, 연결된 객체 안에서의 위치인 `index`, 수명 관리에 쓰는 참조 수 `_refcount`, 사용자 페이지 테이블 매핑 수를 추적하는 `_mapcount`가 있다. 목록 연결에 쓰는 `lru`·`buddy_list`·`pcp_list`는 union 공간을 공유한다. 뒤의 두 이름은 최신 소스의 것이고 5.4.214에서는 모두 `lru`다. 한 페이지를 buddy 목록, per-CPU page 목록, LRU 목록에 동시에 연결하지 않고, 상태가 바뀌면 다른 목록으로 옮긴다.

**PFN(Page Frame Number)** 은 물리 페이지 프레임의 번호다. 4KiB 페이지에서 프레임의 시작 물리주소는 `PFN × 4096`, 즉 `PFN << 12`다. `vmemmap`은 `struct page`들을 가상주소상 연속된 배열처럼 다루는 모델이어서 `vmemmap[PFN]`이 그 프레임의 `struct page`다. 거꾸로 `struct page`의 주소에서 `vmemmap` 시작주소를 뺀 바이트 차이를 `sizeof(struct page)`로 나누면 PFN이 나온다.

물리주소를 알아도 그 값을 포인터로 캐스팅해 접근할 수는 없다. CPU는 그것을 가상주소로 해석한다. 프레임의 내용은 물리 메모리를 일정한 대응 관계로 매핑해 둔 커널 가상 영역인 direct map을 통해 `direct-map 시작주소 + 물리주소`로 읽는다. 따라서 프레임 하나에 대해 세 주소를 구별한다.

| 주소 | 가리키는 것 |
|---|---|
| `vmemmap` 영역 안의 주소 | 그 프레임을 설명하는 `struct page` 메타데이터 |
| `PFN << 12` | 프레임의 물리 위치 |
| direct-map 시작주소 + 물리주소 | 프레임의 데이터에 접근하는 가상주소 |

`alloc_pages()`가 돌려주는 `struct page *`는 첫째 종류다.

**빠뜨리기 쉬운 것.** Direct map의 주소로 접근할 때도 TLB나 페이지 테이블을 통한 주소 변환은 일어난다. Direct map은 변환을 건너뛴다는 뜻이 아니다. 또 C에서 `struct page *` 포인터끼리 뺀 결과는 이미 원소 개수이므로 `sizeof(struct page)`로 다시 나누면 틀린다.

자세한 설명: 11주차 [struct page는 데이터를 담는 페이지가 아니다](/posts/linux-systems-week11-address-space-and-xarray/#struct-page는-데이터를-담는-페이지가-아니다), [vmemmap과 PFN: 메타데이터에서 물리 위치 찾기](/posts/linux-systems-week11-address-space-and-xarray/#vmemmap과-pfn-메타데이터에서-물리-위치-찾기), [물리주소를 포인터로 캐스팅하면 되는가?](/posts/linux-systems-week11-address-space-and-xarray/#물리주소를-포인터로-캐스팅하면-되는가)

</details>

<details><summary>34. [유도] 57비트 가상주소와 4KiB 페이지를 쓸 때 페이지 테이블을 하나의 큰 배열로 두지 않고 5단계로 나누는 이유를 크기 계산으로 보이고, 가상주소 하나가 물리주소로 바뀌는 과정을 서술하라.</summary>

**단일 배열의 크기.** 57비트 주소 공간을 4KiB(`2^12`B) 페이지로 나누면 가상 페이지는 `2^57 / 2^12 = 2^45`개다. 모든 가상 페이지에 8B 항목을 하나씩 미리 두면 다음 크기가 필요하다.

```text
2^45 × 8B = 2^48B = 256TiB
```

프로세스가 주소 공간을 거의 쓰지 않아도 이 배열을 통째로 마련해야 한다. 다단계 페이지 테이블은 사용하는 주소 영역에 필요한 하위 테이블만 마련해 이 낭비를 줄인다.

**단계의 폭.** 테이블 하나에 8B 항목 512개를 두면 `8 × 512 = 4096B`로 4KiB 페이지 한 장에 맞는다. 512는 `2^9`이므로 단계마다 주소의 9비트를 쓴다. 페이지 내부 offset 12비트를 빼면 `57 - 12 = 45 = 9 × 5`비트가 남아 다섯 단계가 된다.

```text
부호 확장  PGD    P4D    PUD    PMD    PTE    페이지 내부 offset
  7비트    9비트  9비트  9비트  9비트  9비트       12비트
```

**변환 과정.**

1. 먼저 최근 변환을 담아 두는 캐시인 TLB를 본다. Hit이면 변환과 권한에 따라 접근한다.
2. Miss이면 페이지 테이블을 탐색한다. CR3가 최상위 테이블의 물리 위치를 찾는 출발점이다.
3. PGD → P4D → PUD → PMD → PTE 순으로 내려간다. 각 단계에서 주소의 9비트 `(VA >> shift) & 0x1ff`가 512개 항목 중 하나를 고른다. `shift`는 차례로 48, 39, 30, 21, 12다.
4. 마지막 항목에서 프레임 위치를 얻고 페이지 안의 offset `VA & 0xfff`를 더해 물리주소를 얻는다.
5. 탐색에서 페이지가 없거나 권한 문제가 있으면 page fault가 되어 커널이 처리한다.

이 구성에서 canonical address는 bit 63~57이 bit 56과 같은 주소다.

**빠뜨리기 쉬운 것.** TLB miss가 곧 page fault는 아니다. 페이지 테이블에 유효한 매핑이 있으면 탐색으로 끝난다. 또 주소의 하위 12비트는 페이지 내부 offset이며, PTE에 저장되는 present·접근 권한 flag 비트와 다른 것이다.

자세한 설명: 11주차 [왜 하나의 큰 배열로 만들지 않을까?](/posts/linux-systems-week11-address-space-and-xarray/#왜-하나의-큰-배열로-만들지-않을까), [주소의 비트가 페이지 테이블을 고른다](/posts/linux-systems-week11-address-space-and-xarray/#주소의-비트가-페이지-테이블을-고른다), [TLB miss와 page fault는 다르다](/posts/linux-systems-week11-address-space-and-xarray/#tlb-miss와-page-fault는-다르다)

</details>

<details><summary>35. [흐름] malloc()으로 4바이트를 요청하고 받은 주소에 처음 값을 쓸 때, 가상 주소 범위가 마련되는 단계부터 PTE가 valid가 되기까지를 순서대로 서술하라. malloc()이 돌아온 직후에 그 주소를 받칠 물리 페이지가 없는 이유도 쓰라.</summary>

가상 주소 범위를 받는 일과 물리 페이지를 받는 일은 서로 다른 시점의 다른 작업이다. `malloc()` 단계에서 커널이 하는 일은 "이 범위는 이 프로세스의 heap"이라고 장부에 적는 것뿐이고, 물리 페이지는 그 주소에 처음 접근하는 순간 필요한 만큼만 붙는다. 그 장부가 **VMA(`struct vm_area_struct`)** 다. VMA는 프로세스 주소 공간에서 같은 성격을 가진 연속 구간 하나를 나타내며 `vm_start`부터 `vm_end` 직전까지가 그 구간이다. 아래의 함수 이름은 v6.6 기준이다.

1. **요청.** `malloc()`은 시스템 콜이 아니라 C 라이브러리 함수다. 라이브러리가 확보해 둔 heap에 여유가 있으면 커널을 부르지 않고, 모자랄 때 `brk()`로 heap의 끝을 올린다.
2. **가상 메모리 할당.** `brk` 시스템 콜은 현재 break를 읽어 페이지 단위로 맞추고, 늘릴 자리에 다른 VMA가 없는지 확인한 뒤, `do_brk_flags()`로 heap VMA를 만들어(이미 있으면 그것을 늘릴 수 있다) maple tree에 등록하고 `mm->brk`를 새 값으로 바꾼다. 물리 페이지를 받거나 PTE를 채우는 코드는 여기에 없다.
3. **첫 접근.** 받은 주소에 쓰면 TLB에 변환이 없어 miss가 나고, 페이지 테이블을 탐색해도 유효한 PTE가 없어 page fault가 된다.
4. **상위 테이블 내려가기.** `__handle_mm_fault()`가 fault 정보를 `struct vm_fault`에 모으고 `pgd_offset()`, `p4d_alloc()`, `pud_alloc()`, `pmd_alloc()`으로 내려간다. 뒤의 세 함수는 다음 단계 테이블이 있으면 그 항목을 돌려주고 없으면 테이블을 새로 만들어 연결한다.
5. **PTE 단계.** `handle_pte_fault()`는 PMD 항목이 비어 있으면 `do_pte_missing()`을 부르고, VMA가 익명이면 `do_anonymous_page()`로 간다. Heap은 파일과 연결되지 않은 익명 VMA다.
6. **PTE table 마련.** `pte_alloc()`이 PTE table이 없으면 페이지 한 장을 받아 PMD 항목에 연결한다.
7. **데이터 페이지 할당.** `vma_alloc_zeroed_movable_folio()`가 `GFP_HIGHUSER_MOVABLE | __GFP_ZERO`, order 0으로 page allocator를 불러 0으로 채운 페이지를 받는다. 0으로 채우는 것은 그 프레임을 직전에 쓰던 프로세스나 커널의 데이터가 새 주인에게 보이면 안 되기 때문이다.
8. **PTE 기록.** `mk_pte()`가 새 페이지의 프레임 위치와 VMA의 접근 권한으로 PTE 값을 만들고, `pte_offset_map_lock()`으로 항목 위치를 얻어 page table lock을 잡은 뒤 `set_pte_at()`으로 기록한다. PTE가 valid가 되고, fault에서 돌아간 CPU가 같은 명령을 다시 실행해 이번에는 쓰기가 성공한다.

**빠뜨리기 쉬운 것.** PTE table이 없던 경우 이 fault 하나에서 물리 페이지가 두 장 나간다. PTE table용과 사용자 데이터용이다. 또 fault가 났다고 항상 페이지를 주는 것이 아니다. 접근한 주소가 어떤 VMA에도 속하지 않거나 권한이 맞지 않으면 할당하지 않는다. VMA를 먼저 만들어 두는 이유다.

자세한 설명: 13주차 [메모리 요청 한 번의 전체 흐름](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#1-메모리-요청-한-번의-전체-흐름), [brk 시스템 콜이 하는 일](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#brk-시스템-콜이-하는-일), [PTE 단계: 익명 페이지를 만들어 연결한다](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#pte-단계-익명-페이지를-만들어-연결한다)

</details>

<details><summary>36. [계산] 5단계 페이징과 4KiB 페이지에서 가상주소 0x00007f00cc811abc를 다섯 인덱스와 offset으로 나누고, 이 주소가 매핑된 프레임에 대해 물리주소, struct page의 주소, direct-map 주소를 구하라.</summary>

**주어진 것.** 주소의 구성은 `부호 확장 7비트 | PGD 9 | P4D 9 | PUD 9 | PMD 9 | PTE 9 | offset 12`다. 이 가상주소의 PTE는 PFN `0x2f1a5`인 프레임을 가리킨다. `vmemmap`의 시작 가상주소는 `0xffd4000000000000`, `sizeof(struct page)`는 `0x40`(64B), direct map의 시작주소는 `0xff11000000000000`이다.

**(1) Canonical 여부.** 맨 위 두 자리가 `0x00`이므로 bit 63~56이 모두 0이다. Bit 63~57이 bit 56과 같으므로 canonical이고, 낮은 쪽 영역(`0x0000000000000000`~`0x00ffffffffffffff`)에 속한다.

**(2) 인덱스와 offset.** Offset은 하위 12비트, 즉 16진수의 끝 세 자리다.

```text
offset   = VA & 0xfff = 0xabc
VA >> 12 = 0x7f00cc811
```

`0x7f00cc811`을 2진수로 쓰고 아래에서부터 9비트씩 끊는다. 36비트이므로 맨 위 9비트(PGD)는 0이다.

```text
0x7f00cc811 = 0111 1111 0000 0000 1100 1100 1000 0001 0001

  000000000 | 011111110 | 000000011 | 001100100 | 000010001
     PGD         P4D         PUD         PMD         PTE
      0          254          3          100          17
```

| PGD | P4D | PUD | PMD | PTE | offset |
|---:|---:|---:|---:|---:|---|
| 0 | 254 | 3 | 100 | 17 | `0xabc` |

식으로 쓰면 `(VA >> 48) & 0x1ff = 0`, `(VA >> 39) & 0x1ff = 254`, `(VA >> 30) & 0x1ff = 3`, `(VA >> 21) & 0x1ff = 100`, `(VA >> 12) & 0x1ff = 17`이다.

**(3) 물리주소.** 프레임의 시작 물리주소는 `PFN << 12 = 0x2f1a5000`이다. 여기에 offset을 더한다.

```text
PA = 0x2f1a5000 + 0xabc = 0x2f1a5abc
```

**(4) struct page의 주소.** `vmemmap[PFN]`이므로 시작주소에 `PFN × sizeof(struct page)`를 더한다.

```text
0x2f1a5 × 0x40 = 0xbc6940
0xffd4000000000000 + 0xbc6940 = 0xffd4000000bc6940
```

**(5) Direct-map 주소.** 물리주소에 direct map의 시작주소를 더한다.

```text
0xff11000000000000 + 0x2f1a5abc = 0xff1100002f1a5abc
```

`0x00007f00cc811abc`와 `0xff1100002f1a5abc`는 같은 프레임의 같은 offset에 닿는 가상주소이고, `0xffd4000000bc6940`은 그 데이터가 아니라 프레임의 관리 정보를 가리킨다.

**빠뜨리기 쉬운 것.** 인덱스만으로는 물리주소가 정해지지 않는다. 각 단계의 항목이 실제로 어느 테이블과 프레임에 연결되어 있는지를 알아야 하고, 여기서는 PTE가 가리키는 PFN이 그 정보다.

자세한 설명: 11주차 [주소의 비트가 페이지 테이블을 고른다](/posts/linux-systems-week11-address-space-and-xarray/#주소의-비트가-페이지-테이블을-고른다), [PFN 계산 예제](/posts/linux-systems-week11-address-space-and-xarray/#pfn-계산-예제), [물리주소를 포인터로 캐스팅하면 되는가?](/posts/linux-systems-week11-address-space-and-xarray/#물리주소를-포인터로-캐스팅하면-되는가)

</details>

## 9. Page cache와 쓰기 경로

<details><summary>37. [비교] anonymous page와 file-backed page를 정의하고, 메모리가 부족해 회수될 때 각각의 내용이 어디에 보존되고 어떻게 되돌아오는지 비교하라.</summary>

**Anonymous page**는 어떤 파일의 특정 위치에서 읽어 온 것이 아닌 데이터를 담는 페이지다. 프로세스의 heap과 stack, `mmap(MAP_ANONYMOUS)`로 만든 영역, private mapping의 copy-on-write로 생긴 페이지가 여기에 속한다. **File-backed page**는 파일의 내용과 연결된 페이지이고, buffered I/O에서 파일 내용을 RAM에 보관하는 page cache가 여기에 해당한다.

| 구분 | Anonymous page | File-backed page |
|---|---|---|
| 대표적인 내용 | heap·stack·익명 매핑 | 파일의 캐시·파일 매핑 |
| 구분하는 대상 | 프로세스의 가상 영역 | 파일 안의 위치 |
| 회수할 때 | 파일 원본이 없으므로 내용을 보존할 방법이 필요하다. Swap에 저장할 수 있다. | Clean이면 swap에 복사하지 않고 버릴 수 있다. Dirty면 변경 내용을 먼저 써야 회수할 수 있다. |
| 다시 읽어 올 곳 | 보존해 둔 swap | 원래 파일 |

익명 페이지를 swap에 내보내면 PTE에는 RAM의 프레임 대신 swap 위치를 찾을 정보가 남는다. 같은 주소에 다시 접근하면 fault 처리로 내용을 불러와 매핑을 복구한다. File-backed page는 clean 상태에서 버려진 뒤 다시 필요해지면 cache miss가 되어 파일에서 다시 읽는다.

어느 쪽이든 다시 가져온 물리 프레임이 원래 프레임일 필요는 없다. 프로세스가 쓰는 가상주소와 RAM의 실제 위치를 분리했기 때문에 가능한 일이다.

**빠뜨리기 쉬운 것.** 모든 익명 페이지가 반드시 swap으로 가는 것은 아니다. Swap이 없거나 페이지를 회수할 수 없는 조건이면 이 경로를 쓸 수 없다. 또 파일에서 읽은 내용을 사용자 버퍼에 복사했다면 그 버퍼가 든 페이지는 익명 페이지이고, 파일의 page cache 페이지와는 별개다.

자세한 설명: 11주차 [Anonymous page: 원래 파일이 없는 데이터](/posts/linux-systems-week11-address-space-and-xarray/#anonymous-page-원래-파일이-없는-데이터), [File-backed page: 다시 읽어 올 원본이 있다](/posts/linux-systems-week11-address-space-and-xarray/#file-backed-page-다시-읽어-올-원본이-있다), [같은 가상주소, 달라질 수 있는 물리 프레임](/posts/linux-systems-week11-address-space-and-xarray/#같은-가상주소-달라질-수-있는-물리-프레임)

</details>

<details><summary>38. [정의] page cache를 정의하고, 파일의 한 페이지가 무엇으로 식별되는지 struct page와 inode의 필드로 설명하라. 그런 인덱스 조회에 쓰이는 XArray의 구조와 조회 방법도 서술하라.</summary>

**Page cache**는 파일의 내용을 RAM에 보관하는 file-backed page들이다. 파일을 읽으면 내용이 page cache에 들어가고, 쓸 때도 먼저 page cache의 페이지만 고친다.

Page cache의 페이지는 `파일 + 파일 안의 페이지 위치`로 식별된다. `struct page`에서는 `mapping`이 파일 또는 익명 메모리와 연결되는 정보이고, `index`가 연결된 객체 안에서의 위치다. 파일의 `index`는 디스크의 물리 블록 주소가 아니라 파일 내부의 페이지 위치다. 파일 쪽에서는 VFS inode의 `i_mapping`(`struct address_space *`)이 그 파일의 page cache를 가리키는 연결 고리이고, 파일의 file-backed page가 여기에 매달린다. Buffered write의 `write_begin`도 `mapping`과 쓸 위치를 인자로 받아 page cache에서 해당 페이지를 얻는다.

이런 큰 정수 인덱스로 객체를 찾는 데 쓰는 자료구조가 **XArray(eXtensible Array)** 이고, page cache가 중요한 사용처다. 개념적으로는 큰 포인터 배열처럼 쓰지만 가능한 모든 인덱스의 저장 공간을 처음부터 확보하지 않고, 인덱스의 비트를 따라 필요한 노드로 내려간다.

- Anchor인 `struct xarray`에는 잠금, 동작 설정, 시작 항목 `xa_head`가 있다.
- 내부 노드 `struct xa_node`는 자식 노드나 저장 항목으로 이어지는 `slots` 배열을 가진다. `XA_CHUNK_SHIFT = 6`인 설정에서 노드당 64슬롯이고 번호는 0~63이다.
- `shift`는 그 노드의 슬롯 하나가 담당하는 인덱스 범위의 크기를 정한다. `shift = 6`인 노드의 슬롯 하나는 `2^6 = 64`개의 인덱스를 담당한다.
- 인덱스 0~63은 `shift = 0`인 노드 하나에 들어가고, 인덱스 64가 들어오면 `shift = 6`인 상위 노드와 다음 구간의 하위 노드가 필요해진다. 인덱스 67을 찾을 때는 상위 노드에서 `67 >> 6 = 1`번 슬롯, 하위 노드에서 `67 & 63 = 3`번 슬롯을 따라간다.

**빠뜨리기 쉬운 것.** `shift`는 슬롯 수가 아니다. 노드당 슬롯 수는 64로 같고, 노드의 높이에 따라 슬롯 하나가 담당하는 범위가 달라진다. `count`도 그 노드 아래에 저장된 객체의 총수가 아니라 그 노드에서 비어 있지 않은 슬롯 수다.

자세한 설명: 11주차 [큰 정수 인덱스로 객체 찾기](/posts/linux-systems-week11-address-space-and-xarray/#큰-정수-인덱스로-객체-찾기), [인덱스 64를 넣으면 왜 높이가 달라질까?](/posts/linux-systems-week11-address-space-and-xarray/#인덱스-64를-넣으면-왜-높이가-달라질까), 14주차 [Inode: ext4_inode와 ext4_inode_info](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#inode-ext4_inode와-ext4_inode_info)

</details>

<details><summary>39. [코드] 다음은 buffered write의 실제 작업을 하는 generic_perform_write()의 루프다. 페이지마다 반복되는 네 단계를 설명하고, write()가 성공을 돌려준 뒤 데이터가 저장장치에 반영되기까지 무엇이 더 일어나야 하는지 서술하라.</summary>

**주어진 것.**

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

`write()`는 VFS의 `ksys_write()` → `vfs_write()` → `__vfs_write()` → `new_sync_write()`를 거쳐 파일시스템의 `write_iter`에 닿는다. ext4에서는 `ext4_file_write_iter()`이고, 거기서 `__generic_file_write_iter()`가 이 루프를 가진 `generic_perform_write()`를 부른다. VFS는 파일시스템 종류를 모른 채 `file->f_op`의 함수 포인터만 호출한다. 루프는 쓸 데이터를 페이지 단위로 나누어 페이지마다 네 단계를 반복한다.

1. `write_begin`(ext4에서는 `ext4_write_begin()`): 쓸 위치의 페이지를 page cache에서 얻는다. Page cache에 그 페이지가 없으면 `__GFP_WRITE`를 붙여 order 0의 새 페이지를 page allocator에 요청한다.
2. `iov_iter_copy_from_user_atomic()`: 사용자 버퍼의 데이터를 그 페이지에 복사한다.
3. `write_end`(`ext4_write_end()`): 그 페이지를 dirty로 표시한다.
4. `balance_dirty_pages_ratelimited()`: 시스템의 dirty 상태를 주기적으로 점검하고 필요하면 writeback을 시작시킨다. Dirty page를 만드는 프로세스는 새로 dirty가 된 페이지마다 한 번씩 이 함수를 불러야 한다. 커널이 쓰는 쪽을 늦출 수 있는 자리가 여기다.

이 루프에는 저장장치에 쓰고 완료를 기다리는 단계가 없다. 데이터는 page cache로 복사되고 페이지에 dirty 표시가 붙을 뿐이다. 디스크와 내용이 같은 페이지가 clean, 디스크 쪽이 오래된 내용이라 갱신이 필요한 페이지가 dirty이고, dirty page를 저장장치에 반영하는 일이 writeback이다. Writeback이 따로 일어나야 디스크의 파일이 바뀌고, clean이 된 페이지는 필요에 따라 캐시에서 회수될 수 있다. `write()`가 성공을 돌려줬다는 것만으로는 데이터가 디스크에 있다고 말할 수 없으며, 저장까지 보장받으려면 `fsync()` 같은 동기화가 따로 필요하다.

**빠뜨리기 쉬운 것.** ext4에서 지연 할당(delalloc)이 켜져 있으면 1·3단계에서 `ext4_da_write_begin()`·`ext4_da_write_end()`가 불린다. 네 단계의 구조는 같다.

자세한 설명: 13주차 [write()가 ext4에 닿기까지](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#write가-ext4에-닿기까지), [generic_perform_write: 한 페이지씩 네 단계](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#generic_perform_write-한-페이지씩-네-단계), [Page cache와 writeback](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#page-cache와-writeback)

</details>

<details><summary>40. [계산] available memory가 5GiB이고 vm.dirty_background_ratio가 10일 때, vm.dirty_ratio가 30인 경우와 60인 경우의 두 임계값과 throttle이 걸리기 시작하는 선을 구하고, dirty page가 0.4GiB, 0.8GiB, 1.2GiB일 때 각각 무슨 일이 일어나는지 서술하라.</summary>

**주어진 것.** 어느 순간의 available memory가 5GiB라고 가정한다. `vm.dirty_background_ratio = 10`이고 `vm.dirty_ratio`는 30 또는 60이다. 동작은 5.4.214의 `balance_dirty_pages()`를 따른다.

**규칙.** `vm.dirty_background_ratio`는 writeback 스레드가 background writeback을 시작하는 비율이고, `vm.dirty_ratio`는 dirty page를 만드는 프로세스를 throttle하는 데 쓰는 임계값이다. 둘 다 available memory에 대한 백분율이다. `balance_dirty_pages()`는 available memory에 두 비율을 곱해 `dirty_ratio` 쪽의 thresh와 `dirty_background_ratio` 쪽의 bg를 구한다. Dirty 양이 두 값의 중간 `(thresh + bg) / 2` 이하이면 아무것도 하지 않고 돌아간다. 그보다 많으면 background writeback이 돌고 있는지 확인해 시작시키고, 그 태스크를 잠깐 재운다.

**임계값.**

| `vm.dirty_ratio` | thresh | bg | throttle이 걸리기 시작하는 선 |
|---:|---:|---:|---:|
| 30 | `5 × 0.30 = 1.5GiB` | `5 × 0.10 = 0.5GiB` | `(1.5 + 0.5) / 2 = 1.0GiB` |
| 60 | `5 × 0.60 = 3.0GiB` | `0.5GiB` | `(3.0 + 0.5) / 2 = 1.75GiB` |

**Dirty 양에 따른 동작.**

| Dirty 양 | `dirty_ratio = 30` (선 1.0GiB) | `dirty_ratio = 60` (선 1.75GiB) |
|---:|---|---|
| 0.4GiB | bg 0.5GiB 아래다. 이 기준으로는 background writeback이 시작되지 않고, 쓰는 태스크도 그대로 진행한다. | 같다. |
| 0.8GiB | bg를 넘었으므로 writeback 스레드가 뒤에서 쓰기 시작한다. 선 이하이므로 쓰는 태스크는 늦춰지지 않는다. | 같다. |
| 1.2GiB | 선을 넘었다. 쓰는 태스크가 `balance_dirty_pages()` 안에서 잠깐 잠든다. | 선 이하이므로 쓰는 태스크는 늦춰지지 않는다. bg는 넘었으므로 background writeback의 대상이다. |

`dirty_ratio`를 30에서 60으로 키우면 쓰는 쪽이 방해받지 않고 page cache에 쌓을 수 있는 양이 1.0GiB에서 1.75GiB로 늘어난다.

**빠뜨리기 쉬운 것.** 기준은 전체 RAM이 아니라 free page와 reclaimable page를 포함하는 available memory이고, 이 양은 실행 중에 계속 변한다. RAM이 16GiB라고 `16 × 0.30 = 4.8GiB`로 계산하면 맞지 않는다. 또 throttle은 오류가 아니다. `write()`가 실패하거나 일부만 쓰이는 것이 아니라, dirty page를 만들고 있는 그 태스크가 한 번에 최대 0.2초씩 쉬었다가 계속한다.

자세한 설명: 13주차 [dirty_ratio와 throttle: 언제 쓰는 쪽을 늦추는가](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#dirty_ratio와-throttle-언제-쓰는-쪽을-늦추는가), [generic_perform_write: 한 페이지씩 네 단계](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#generic_perform_write-한-페이지씩-네-단계)

</details>

## 10. ext4의 디스크 구조

<details><summary>41. [정의] file data와 metadata를 구분하고, ext4가 디스크에 두는 메타데이터 다섯 가지(superblock, group descriptor, block bitmap, inode bitmap, inode table)가 각각 어떤 물음에 답하는 정보인지 서술하라. superblock은 주요 필드도 함께 쓰라.</summary>

File data는 파일의 내용이고, metadata는 파일과 디렉터리를 기술하고 데이터를 찾아 관리하는 데 쓰는 정보다. 사용자가 저장하려던 것은 file data뿐이지만 그것을 다시 찾으려면 metadata가 함께 디스크에 남아 있어야 한다. 메타데이터는 파일을 저장할 때 생기는 물음을 차례로 풀면 하나씩 나온다.

1. **Inode table.** "이 파일의 내용은 몇 번 블록에 있고 크기와 권한은 무엇인가"에 답하는 것이 inode다. Inode는 파일 하나의 메타데이터를 모은 레코드로 파일의 종류, 권한, 크기, 데이터 블록의 위치를 담는다. 그룹의 on-disk inode를 차례로 늘어놓은 배열이 inode table이다. 파일의 이름은 inode가 아니라 디렉터리의 directory entry에 있다.
2. **Block bitmap.** "새 데이터를 쓸 때 어느 블록이 비어 있는가"에 답한다. 그룹마다 블록 한 장이고, 비트 하나가 블록 하나의 할당 여부다. 0이 free, 1이 allocated다.
3. **Inode bitmap.** "새 파일을 만들 때 어느 inode가 비어 있는가"에 답한다. 비트 하나가 그 그룹 inode table의 칸 하나다.
4. **Group descriptor.** "그 bitmap과 inode table은 몇 번 블록에 있는가"에 답한다. 그룹마다 하나씩 있고, 그 그룹의 block bitmap·inode bitmap·inode table이 시작하는 블록 번호, 빈 블록 수·빈 inode 수·디렉터리 수·아직 쓰지 않은 inode 수, checksum과 flag를 저장한다.
5. **Superblock.** "블록 크기는 얼마이고 전체 블록·inode 수와 그룹당 개수는 얼마인가"에 답한다. 파일시스템 전체에 대한 메타데이터로, 나머지를 해석하는 데 필요한 값을 가진다.

Superblock의 on-disk 형식 `struct ext4_super_block`은 1,024바이트이고 주요 필드는 다음과 같다.

| 필드 | 내용 |
|---|---|
| `s_inodes_count`, `s_blocks_count_lo` | 전체 inode 수, 전체 블록 수 |
| `s_free_blocks_count_lo`, `s_free_inodes_count` | 빈 블록 수, 빈 inode 수 |
| `s_log_block_size` | 블록 크기 = `1,024 << 값` |
| `s_blocks_per_group`, `s_inodes_per_group` | 그룹당 블록 수, 그룹당 inode 수 |
| `s_magic` | Magic signature `0xEF53` |
| `s_inode_size`, `s_desc_size` | Inode 한 개의 크기, group descriptor 한 개의 크기 |
| `s_feature_compat`, `s_feature_incompat`, `s_feature_ro_compat` | Feature 집합 셋 |
| `s_log_groups_per_flex` | Flex group의 크기 = `2^값` 그룹 |
| `s_checksum` | `metadata_csum`이 켜져 있을 때, superblock 앞 1,020바이트에 대한 CRC32C |

**빠뜨리기 쉬운 것.** 그룹 수는 superblock에 따로 저장되지 않는다. 전체 블록 수와 그룹당 블록 수로 계산한다. 또 superblock의 빈 블록·빈 inode 수는 그룹별 descriptor 값의 합이다.

자세한 설명: 14주차 [메타데이터가 하나씩 늘어나는 이유](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#메타데이터가-하나씩-늘어나는-이유), [struct ext4_super_block의 필드](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#struct-ext4_super_block의-필드), [GDT와 struct ext4_group_desc](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#gdt와-struct-ext4_group_desc)

</details>

<details><summary>42. [비교] 그룹마다 자기 메타데이터를 두는 원래의 block group 배치와 flex group 배치를 비교하고, superblock과 GDT의 위치와 백업이 어떻게 정해지는지 서술하라.</summary>

**Block group**은 연속한 블록을 일정한 개수씩 묶은 단위다. 그룹 하나의 블록 수는 block bitmap 한 장이 추적할 수 있는 수, 즉 `8 × 블록의 바이트 수`다. 4KiB 블록이면 32,768블록(128MiB)이다. 그룹으로 나누는 목적은 한 파일의 블록을 같은 그룹 안에 모아 탐색 거리를 줄이는 것이다.

| | 원래의 block group | Flex group (`flex_bg`) |
|---|---|---|
| Bitmap과 inode table의 위치 | 그룹마다 자기 bitmap 두 장과 inode table을 자기 안에 가진다. | 여러 block group을 큰 논리 그룹 하나로 묶고, 묶인 그룹들의 block bitmap·inode bitmap·inode table을 첫 번째 그룹에 연속으로 배치한다. |
| 묶는 개수 | 해당 없음 | Superblock의 `s_log_groups_per_flex`가 정한다. 값이 4이면 `2^4 = 16`그룹이 한 flex group이다. |

Flex group에서 바뀌는 것은 놓이는 위치뿐이고, 각 메타데이터 블록이 담당하는 그룹은 그대로다. 첫 번째 그룹이 아닌 그룹은 백업이 없으면 첫 블록부터 전부 데이터 블록이 된다. 모으는 이유는 지역성이다. 메타데이터가 그룹마다 흩어져 있으면 bitmap 여러 장을 읽을 때마다 디스크의 먼 위치를 오가야 하지만, 한곳에 붙여 두면 이어서 읽을 수 있고 데이터 영역이 메타데이터로 끊기지 않아 큰 파일을 연속한 블록에 둘 수 있다. 이 배치가 가능한 것은 group descriptor가 bitmap과 inode table의 위치를 그룹 안의 고정된 자리로 약속하지 않고 블록 번호로 적어 두기 때문이다.

위치가 고정된 것은 superblock과 GDT뿐이다. Primary superblock은 블록 크기와 관계없이 장치의 byte offset 1,024(`0x400`)에서 시작하는 1,024바이트이고, 4KiB 블록에서는 블록 0 안에 들어간다. Primary GDT는 primary superblock 바로 다음에 오고, 그 뒤에 파일시스템을 키울 때 GDT가 늘어날 자리인 reserved GDT 블록이 이어진다.

Superblock이 깨지면 블록 크기도 그룹 구성도 알 수 없으므로 사본을 둔다. `sparse_super`가 없으면 모든 block group의 첫 블록에, 있으면 group 1과 번호가 3·5·7의 거듭제곱인 그룹(1, 3, 5, 7, 9, 25, 27, 49, …)에만 둔다. GDT의 사본도 같은 그룹에 함께 놓인다. 백업 superblock과 백업 GDT는 flex group과 관계없이 각 그룹의 맨 앞에 놓인다.

**빠뜨리기 쉬운 것.** Superblock의 손상은 checksum으로 알아내지만, checksum은 손상을 발견할 뿐 고치지 못한다. 고치는 데 쓰는 것이 백업이다.

자세한 설명: 14주차 [Block과 block group](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#block과-block-group), [Flex group: 메타데이터를 한곳에 모은다](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#flex-group-메타데이터를-한곳에-모은다), [백업과 checksum](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#백업과-checksum)

</details>

<details><summary>43. [코드] 다음은 on-disk 구조체 struct ext4_group_desc의 일부다. descriptor 하나가 그룹에 대해 저장하는 내용을 필드와 짝지어 설명하고, _lo와 _hi로 나뉜 필드에서 값을 얻는 방법과 그렇게 나뉜 까닭을 서술하라.</summary>

**주어진 것.**

```c
/* 5.4.214 fs/ext4/ext4.h */
struct ext4_group_desc
{
        __le32  bg_block_bitmap_lo;      /* Blocks bitmap block */
        __le32  bg_inode_bitmap_lo;      /* Inodes bitmap block */
        __le32  bg_inode_table_lo;       /* Inodes table block */
        __le16  bg_free_blocks_count_lo; /* Free blocks count */
        __le16  bg_free_inodes_count_lo; /* Free inodes count */
        __le16  bg_used_dirs_count_lo;   /* Directories count */
        __le16  bg_flags;                /* EXT4_BG_flags (INODE_UNINIT, etc) */
        __le32  bg_exclude_bitmap_lo;    /* Exclude bitmap for snapshots */
        __le16  bg_block_bitmap_csum_lo; /* crc32c(s_uuid+grp_num+bbitmap) LE */
        __le16  bg_inode_bitmap_csum_lo; /* crc32c(s_uuid+grp_num+ibitmap) LE */
        __le16  bg_itable_unused_lo;     /* Unused inodes count */
        __le16  bg_checksum;             /* crc16(sb_uuid+group+desc) */
        __le32  bg_block_bitmap_hi;      /* Blocks bitmap block MSB */
        __le32  bg_inode_bitmap_hi;      /* Inodes bitmap block MSB */
        __le32  bg_inode_table_hi;       /* Inodes table block MSB */
        __le16  bg_free_blocks_count_hi; /* Free blocks count MSB */
        ...
};
```

Group Descriptor Table(GDT)은 block group마다 하나씩 있는 descriptor의 배열이고, descriptor 하나는 그 그룹에 대해 세 가지를 저장한다.

- **위치.** `bg_block_bitmap_lo`, `bg_inode_bitmap_lo`, `bg_inode_table_lo`는 그 그룹의 block bitmap, inode bitmap, inode table이 시작하는 블록 번호다. 커널은 bitmap이 superblock 몇 칸 뒤에 있다고 가정하지 않고 여기 적힌 블록 번호를 읽어 찾아간다.
- **개수.** `bg_free_blocks_count_lo`, `bg_free_inodes_count_lo`, `bg_used_dirs_count_lo`, `bg_itable_unused_lo`는 그 그룹의 빈 블록 수, 빈 inode 수, 디렉터리 수, 아직 쓰지 않은 inode 수다.
- **Checksum과 flag.** `bg_block_bitmap_csum_lo`·`bg_inode_bitmap_csum_lo`는 두 bitmap의 checksum, `bg_checksum`은 descriptor의 checksum, `bg_flags`는 그룹의 상태 flag다. Flag에는 inode table과 inode bitmap을 아직 쓰지 않았다는 `EXT4_BG_INODE_UNINIT`(`0x0001`)과 block bitmap을 아직 쓰지 않았다는 `EXT4_BG_BLOCK_UNINIT`(`0x0002`)이 있다.

`__le32`와 `__le16`은 little-endian으로 저장된 32비트·16비트 값이라는 표시다.

구조체는 앞 32바이트와 뒤 32바이트의 두 절반으로 되어 있고, 대부분의 값이 `_lo`와 `_hi` 두 필드로 나뉘어 한 절반에 하나씩 들어 있다. 값은 두 조각을 이어 붙여 얻는다. 블록 번호 같은 4바이트 필드는 `lo | (hi << 32)`로 64비트 값이 되고, 개수 같은 2바이트 필드는 `lo | (hi << 16)`으로 32비트 값이 된다.

ext2·ext3와 64bit feature를 켜지 않은 ext4의 descriptor는 `bg_checksum`에서 끝나는 32바이트였다. 블록 번호가 32비트이면 4KiB 블록으로 `2^32 × 4KiB = 16TiB`까지만 가리킬 수 있다. 이 한계를 넘기려고 폭을 늘리되, 원래의 32바이트는 건드리지 않고 상위 비트만 뒤에 덧붙인 것이 지금의 배치다. 그래서 뒤 절반은 64bit feature가 켜져 있을 때만 존재하고, descriptor의 크기는 superblock의 `s_desc_size`에 적힌다.

**빠뜨리기 쉬운 것.** `bg_checksum`의 주석은 crc16이지만 `metadata_csum`이 켜진 파일시스템에서는 CRC32C를 계산해 하위 16비트만 저장한다. 또 `bg_flags`와 `bg_checksum`에는 `_hi` 짝이 없다.

자세한 설명: 14주차 [GDT와 struct ext4_group_desc](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#gdt와-struct-ext4_group_desc), [lo와 hi: 64비트 값을 둘로 나눈다](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#lo와-hi-64비트-값을-둘로-나눈다), [16개 descriptor 비교](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#16개-descriptor-비교)

</details>

<details><summary>44. [코드] 다음은 마운트할 때 실행되는 ext4_fill_super()의 일부다. 이 코드가 superblock의 in-memory 구조와 on-disk 구조를 어떻게 잇는지 설명하고, group descriptor·bitmap·inode에서는 대응 방식이 어떻게 다른지 비교하라.</summary>

**주어진 것.**

```c
/* 5.4.214 fs/ext4/super.c, ext4_fill_super() 발췌. 오류 처리는 뺐다 */
sb->s_fs_info = sbi;                                        /* VFS → ext4_sb_info */
...
bh = sb_bread_unmovable(sb, logical_sb_block);              /* superblock이 든 블록을 읽는다 */
es = (struct ext4_super_block *) (bh->b_data + offset);     /* 버퍼 안의 on-disk 구조 */
sbi->s_es = es;
...
sbi->s_blocks_per_group = le32_to_cpu(es->s_blocks_per_group);
sbi->s_inodes_per_group = le32_to_cpu(es->s_inodes_per_group);
sbi->s_inodes_per_block = blocksize / EXT4_INODE_SIZE(sb);
...
sbi->s_desc_per_block = blocksize / EXT4_DESC_SIZE(sb);
sbi->s_sbh = bh;
```

On-disk 구조는 재부팅 뒤에도 남아야 하는 정보를 디스크에 놓는 형식이고, in-memory 구조는 커널이 파일시스템 연산을 하는 동안 읽고 고치는 대상이다. Superblock에는 구조체 셋이 관여한다. VFS의 `struct super_block`, ext4의 in-memory superblock인 `struct ext4_sb_info`, on-disk 형식인 `struct ext4_super_block`이다.

- `sb->s_fs_info = sbi`: VFS는 모든 파일시스템에 공통인 `struct super_block`만 안다. ext4만의 정보는 `s_fs_info`가 가리키는 `ext4_sb_info`에 있다.
- `sb_bread_unmovable()`과 `es = ... (bh->b_data + offset)`: 디스크의 블록을 읽으면 그 내용이 메모리의 페이지에 올라오고 `buffer_head`의 `b_data`가 그 데이터를 가리킨다. `s_es`는 그 버퍼 안의 on-disk 구조체를 직접 가리킨다. 4KiB 블록 크기로 읽을 때는 블록 0을 읽고 `offset`이 1,024가 된다. 이 구조체의 필드는 디스크의 바이트 그대로인 little-endian이다.
- `le32_to_cpu(es->...)`: 자주 쓰는 값은 CPU의 바이트 순서로 바꿔 `ext4_sb_info`에 옮긴다. 이후의 코드는 매번 변환하지 않고 `sbi->s_inodes_per_group`을 쓴다.
- `s_inodes_per_block`, `s_desc_per_block`: 디스크에는 없고 디스크의 값으로부터 계산한 값이다. In-memory 구조는 디스크의 사본이 아니라 쓰기 편하게 만든 작업용 구조다.
- `sbi->s_sbh = bh`: Superblock이 든 블록의 `buffer_head`를 가리킨다. 반대 방향인 `ext4_commit_super()`는 `s_es`가 가리키는 구조체에 값을 다시 써넣고 checksum을 새로 계산한 뒤 그 버퍼를 dirty로 표시한다.

대응 방식은 메타데이터마다 다르다.

| 메타데이터 | On-disk | In-memory | 관계 |
|---|---|---|---|
| Superblock | `struct ext4_super_block` | `struct super_block` → `struct ext4_sb_info` | 별도 구조체에 필요한 값을 옮기고, 원본 버퍼도 가리킨다. |
| Group descriptor | `struct ext4_group_desc` | 같은 `struct ext4_group_desc` | 읽어 온 GDT 블록의 버퍼 안에 있는 구조체를 그대로 쓴다. |
| Block bitmap, inode bitmap | 4KiB 블록 | 그 블록을 담은 4KiB 페이지 | 형식이 같다. 비트를 그대로 검사하고 고친다. |
| Inode | `struct ext4_inode` | `struct ext4_inode_info` (안에 `struct inode`) | 필드마다 변환해 별도 구조체로 옮긴다. |

Inode에서는 superblock과 반대로 ext4 구조체가 VFS inode를 안에 품는다. ext4 코드는 `EXT4_I(inode)`, 즉 `container_of()`로 그 `struct inode`를 품은 `ext4_inode_info`를 얻는다. 읽을 때는 `__ext4_iget()`이, 쓸 때는 `ext4_do_update_inode()`가 `le16_to_cpu()`·`cpu_to_le16()` 같은 변환을 거쳐 필드를 하나씩 옮긴다.

**빠뜨리기 쉬운 것.** 두 구조를 따로 두는 이유는 메모리와 디스크의 요구가 다르기 때문이다. 포인터와 lock, 상태 표시처럼 실행 중에만 의미가 있는 값은 디스크에 둘 필요가 없고, checksum은 디스크에만 필요하다. 이름으로는 `ext4_sb_info`·`ext4_inode_info`처럼 `_info`가 붙은 구조체가 in-memory다.

자세한 설명: 14주차 [Superblock: 세 구조체의 연결](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#superblock-세-구조체의-연결), [Group descriptor와 bitmap: 블록을 그대로 쓴다](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#group-descriptor와-bitmap-블록을-그대로-쓴다), [Inode: ext4_inode와 ext4_inode_info](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#inode-ext4_inode와-ext4_inode_info)

</details>

<details><summary>45. [계산] 4KiB 블록, 32,768바이트당 inode 하나의 비율로 포맷한 8GiB ext4 파티션에서 block group 수, 그룹당 블록·inode 수, inode table의 크기, flex group의 구성을 구하고, inode 100,010이 디스크의 어디에 있는지 계산하라.</summary>

**주어진 것.** 파티션 크기는 8GiB(8,589,934,592B), 블록 크기는 4KiB다. Inode 비율은 32,768바이트당 inode 하나, on-disk inode 크기는 256B, group descriptor 크기는 64B다. `s_log_groups_per_flex = 4`이고 `sparse_super`가 켜져 있다. Group 24의 descriptor에는 `bg_inode_bitmap_lo = 524,312`, `bg_inode_table_lo = 526,368`이 적혀 있다.

**(1) 블록과 그룹.**

| 항목 | 계산 | 값 |
|---|---|---:|
| 전체 블록 수 | 8GiB ÷ 4KiB = 8,589,934,592 ÷ 4,096 | 2,097,152 |
| 그룹당 블록 수 | Block bitmap 한 장의 비트 수 = 4,096 × 8 | 32,768 (128MiB) |
| Block group 수 | 2,097,152 ÷ 32,768 | 64 |
| GDT의 크기 | 64 × 64B = 4,096B | 1블록 |

4KiB 블록 한 장에 descriptor가 `4,096 ÷ 64 = 64`개 들어가므로 descriptor 64개가 한 블록을 정확히 채운다.

**(2) Inode.**

| 항목 | 계산 | 값 |
|---|---|---:|
| 전체 inode 수 | 8,589,934,592 ÷ 32,768 | 262,144 |
| 그룹당 inode 수 | 262,144 ÷ 64 | 4,096 |
| 블록당 inode 수 | 4,096 ÷ 256 | 16 |
| 그룹당 inode table | 4,096 × 256B = 1,048,576B | 256블록 |
| 전체 inode table | 64 × 256블록 | 16,384블록 (64MiB) |

Inode bitmap 블록의 32,768비트 가운데 앞의 4,096비트(512B)만 inode에 대응한다. 나머지 28,672비트(3,584B)는 대응하는 inode가 없으므로 1로 채워 할당되지 않게 한다. Inode table이 그룹에서 차지하는 비율은 `256 ÷ 32,768 = 1/128`이다.

**(3) Flex group과 백업.** `2^4 = 16`그룹이 한 flex group이므로 `64 ÷ 16 = 4`개다. Group 0~15, 16~31, 32~47, 48~63이 각각 하나이고, 각 flex group의 bitmap과 inode table은 그 첫 그룹인 group 0, 16, 32, 48에 모인다. Group 24는 둘째 flex group에 속하므로 그 메타데이터는 group 16에 있다. 주어진 블록 524,312와 526,368을 32,768로 나누면 몫이 모두 16이어서(group 16은 블록 524,288~557,055) 이와 맞는다. 백업 superblock은 group 1과 번호가 3·5·7의 거듭제곱인 그룹에 있으므로 0~63번 가운데 1, 3, 5, 7, 9, 25, 27, 49다.

**(4) Inode 100,010의 위치.** Inode 번호는 1부터 시작하므로 먼저 1을 뺀다.

```text
100,010 - 1 = 100,009
100,009 = 24 × 4,096 + 1,705      → group 24, index 1,705
1,705   = 106 × 16 + 9            → inode table 시작에서 106블록 뒤, 그 블록의 9번 칸
block   = 526,368 + 106 = 526,474
offset  = 9 × 256 = 2,304B
```

Inode 100,010은 블록 526,474의 offset 2,304바이트부터 256바이트다. Inode table의 시작 블록 526,368은 계산으로 가정하는 값이 아니라 group 24의 descriptor에서 읽는다. 그 descriptor는 GDT 블록 안에서 `24 × 64 = 1,536`(`0x600`)바이트 위치에 있고, GDT가 블록 1(`0x1000`번지)에서 시작하므로 장치의 `0x1600`번지다. Inode bitmap에서는 블록 524,312의 1,705번 비트이고, `1,705 = 213 × 8 + 1`이므로 213번 바이트의 낮은 자리부터 센 1번 비트다.

**빠뜨리기 쉬운 것.** 1을 빼지 않고 `100,010 ÷ 4,096`으로 계산하면 index가 하나 밀린다. 번호가 4,096의 배수인 inode는 그룹까지 틀린다.

자세한 설명: 14주차 [Block과 block group](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#block과-block-group), [Inode bitmap](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#inode-bitmap), [Inode 번호에서 inode table의 위치까지](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#inode-번호에서-inode-table의-위치까지)

</details>

## 11. 커널 안에서 시간 재기

<details><summary>46. [코드] 다음은 구간 시간을 CPU별로 누적하는 per-core calclock의 ktput 매크로다. 각 줄이 하는 일을 설명하고, 선점을 막는 이유, 전역 변수에 누적하는 방식과 달리 잠금이나 원자적 연산이 필요 없는 이유, ktget과 ktput 사이에 CPU가 바뀌어도 되는 이유를 서술하라.</summary>

**주어진 것.** `KTDEF(funcname)`은 `DEFINE_PER_CPU(struct calclock, funcname##_clock) = {0, 0}`으로 펼쳐지고, `struct calclock`은 `ktime_t time`과 `unsigned long long count`를 가진다. 호출하는 쪽은 지역 변수 `ktime_t stopwatch[2]`에 `ktget()`으로 시작 시각과 끝 시각을 적은 뒤 `ktput(stopwatch, funcname)`을 부른다.

```c
#define ktput(localclocks, funcname)                    \
do {                                                    \
        struct calclock *clock;                         \
        bool prmpt_enabled = preemptible();             \
                                                        \
        if (prmpt_enabled)                              \
                preempt_disable();                      \
        clock = this_cpu_ptr(&(funcname##_clock));      \
        __ktput(localclocks, &clock->time);             \
        clock->count++;                                 \
        if (prmpt_enabled)                              \
                put_cpu_ptr(&(funcname##_clock));       \
} while (0)
```

**각 줄.**

| 줄 | 하는 일 |
|---|---|
| `do { ... } while (0)` | 여러 문장을 한 문장처럼 쓰게 하는 매크로 관용구다. |
| `struct calclock *clock;` | 이번에 갱신할 슬롯을 가리킬 포인터다. |
| `prmpt_enabled = preemptible();` | 지금 이 코드가 선점될 수 있는 상태인지 기록한다. |
| `preempt_disable();` | 선점될 수 있는 상태였다면 선점을 막는다. 이 뒤로는 다른 CPU로 옮겨지지 않는다. |
| `this_cpu_ptr(&(funcname##_clock))` | `DEFINE_PER_CPU`가 CPU마다 한 벌씩 마련한 변수 가운데 지금 실행 중인 CPU의 슬롯 주소를 얻는다. |
| `__ktput(localclocks, &clock->time);` | 끝 시각에서 시작 시각을 뺀 값을 그 슬롯의 `time`에 더한다. |
| `clock->count++;` | 그 슬롯의 횟수를 1 늘린다. 원자적 연산이 아닌 보통의 증가다. |
| `put_cpu_ptr(...)` | 앞에서 막았던 경우에만 선점을 다시 허용한다. |

**선점을 막는 이유.** `this_cpu_ptr()`로 슬롯 주소를 얻은 뒤 `count++`를 마칠 때까지 CPU가 바뀌면 안 된다. 막지 않으면, CPU 2의 슬롯 주소를 얻은 태스크가 선점되어 CPU 5로 옮겨진 뒤에도 CPU 2의 슬롯을 고치게 된다. 그 사이 CPU 2에서 다른 태스크가 같은 슬롯을 고치면 원자적이지 않은 `count++`와 `time` 덧셈이 서로 덮어써, 두 번 불렸는데 1만 증가하는 일이 생긴다.

**잠금이 필요 없는 이유.** 전역 변수 `count`, `time`에 누적하는 original calclock에서는 어느 CPU에서 실행되든 모든 호출이 같은 두 변수에 값을 더하므로 덧셈을 원자적으로 수행한다. Per-core 방식에서는 슬롯을 그 CPU에서만 고치고, 선점을 막으면 그 CPU에서는 한 번에 한 태스크만 이 구간을 지난다. 그래서 잠금도 원자적 연산도 필요 없다. Linux 5.4의 `this_cpu_ops` 문서가 per-CPU 변수를 쓰는 이유로 설명하는 대로, 각 CPU가 자기 변수만 갱신하므로 같은 캐시 라인이 코어 사이를 옮겨 다니는 일도 없다. 그 대가로 값이 필요할 때 CPU별 값을 모두 더해야 하고, `ktprint`가 출력할 때 online CPU의 슬롯을 돌며 합산한다.

**CPU가 바뀌어도 되는 구간.** `ktget`과 `ktput` 사이에는 계측 대상 함수가 통째로 들어 있어 잠들 수도, 다른 CPU로 옮겨질 수도 있다. 이것은 막지 않으며 막을 필요도 없다. 시작·끝 시각은 스택의 지역 변수에 있으므로 구간 길이는 정확하다. 다만 구간은 `ktput`이 실행되는 순간의 CPU 슬롯에 더해지므로, 슬롯 하나의 값은 "그 CPU에서 실행된 시간"이 아니라 "그 CPU에서 끝난 호출들의 구간 합"이다. CPU별 값 하나하나가 아니라 합계를 읽는다.

**빠뜨리기 쉬운 것.** 선점 금지는 같은 CPU의 다른 태스크만 막는다. 같은 calclock을 인터럽트 핸들러 안에서도 `ktput`하면, 태스크의 갱신 도중 끼어든 인터럽트가 같은 슬롯을 고칠 수 있다. 또 측정값은 두 시각 사이의 경과 시간이므로 그 사이에 잠들었거나 선점되어 기다린 시간도 포함한다.

자세한 설명: 12주차 [ktput 한 줄씩 읽기](/posts/linux-systems-week12-per-core-calclock/#ktput-한-줄씩-읽기), [왜 선점을 막는가](/posts/linux-systems-week12-per-core-calclock/#왜-선점을-막는가), [ktget과 ktput 사이에 CPU가 바뀌면?](/posts/linux-systems-week12-per-core-calclock/#ktget과-ktput-사이에-cpu가-바뀌면)

</details>

## 12. 여러 주차를 잇는 문제

<details><summary>47. [종합] 사용자 프로그램이 ext4의 일반 파일에 write()를 한 번 호출했을 때, 그 데이터가 저장장치에 반영되기까지 커널에서 일어나는 일을 순서대로 서술하라. 사용자 공간에서 커널로 들어가는 과정, VFS와 ext4, page cache와 dirty page, throttle, writeback, 디스크의 메타데이터를 포함할 것.</summary>

1. **커널 진입.** 라이브러리가 시스템 콜 번호와 인자를 레지스터에 넣고 `syscall` 명령을 실행한다. 실행 모드가 사용자 모드에서 커널 모드로 바뀌는 mode switch이고, 현재 태스크는 그대로다. 커널은 번호로 시스템 콜 테이블에서 처리 함수를 골라 분기한다.
2. **VFS에서 ext4로.** `ksys_write()` → `vfs_write()`를 거쳐 `file->f_op`의 `write_iter`를 호출한다. VFS는 파일시스템 종류를 모른 채 함수 포인터만 호출하고, ext4에서는 `ext4_file_write_iter()`가 불려 `generic_perform_write()`에 이른다.
3. **페이지마다 네 단계.** 쓸 데이터를 페이지 단위로 나누어 반복한다. `write_begin`이 쓸 위치의 페이지를 page cache에서 얻고, 없으면 page allocator에 order 0의 새 페이지를 요청한다. 이어서 사용자 버퍼의 데이터를 그 페이지에 복사하고, `write_end`가 페이지를 dirty로 표시하고, `balance_dirty_pages_ratelimited()`가 시스템의 dirty 상태를 점검한다.
4. **Throttle.** Dirty page가 available memory에 `vm.dirty_background_ratio`를 곱한 양을 넘으면 writeback 스레드가 뒤에서 쓰기 시작하고 프로세스는 계속 진행한다. 그래도 dirty page가 늘어 두 임계의 중간 `(thresh + bg) / 2`를 넘으면 dirty page를 만드는 태스크가 잠깐 재워진다. 쓰는 속도가 저장장치의 처리 속도를 계속 앞지르면 dirty page가 메모리를 채우므로, 만드는 쪽의 속도를 치우는 쪽에 맞추는 것이다.
5. **반환.** 루프가 끝나면 `write()`는 쓴 바이트 수를 돌려주고 사용자 모드로 돌아간다. 이 시점에 데이터는 page cache에 있고 페이지에 dirty 표시가 붙어 있을 뿐이다. 이 경로에는 저장장치에 쓰고 완료를 기다리는 단계가 없다.
6. **Writeback.** Dirty page를 저장장치에 반영하는 일이 따로 일어나야 디스크의 파일이 바뀐다. 반영된 페이지는 clean이 되고, 필요에 따라 캐시에서 회수될 수 있다. 저장까지 보장받으려면 `fsync()` 같은 동기화가 따로 필요하다.
7. **디스크에서.** 파일의 내용은 data block에 놓이고, 그것을 다시 찾는 데 쓰는 정보가 메타데이터다. 어느 블록이 비어 있는지는 block bitmap이, 이 파일의 내용이 몇 번 블록에 있고 크기가 얼마인지는 inode table의 inode가, 그 bitmap과 inode table이 몇 번 블록에 있는지는 group descriptor가, 블록 크기와 그룹당 개수는 superblock이 답한다. 커널은 이 정보를 메모리로 읽어 와서 접근하고 수정한 뒤, 바뀐 내용을 다시 디스크에 쓴다.

**빠뜨리기 쉬운 것.** `write()`의 성공은 데이터가 page cache에 들어갔다는 뜻이고 디스크에 있다는 뜻이 아니다. 또 이 경로에서 태스크가 잠들 수 있는 자리가 있다. 4단계의 throttle이 그 하나이고, 태스크가 잠든 동안 CPU는 다른 태스크를 실행할 수 있다. Throttle은 오류가 아니며 프로그램에서는 `write()`가 늦게 돌아오는 것으로만 보인다.

자세한 설명: 3주차 [x86-64에서 read()가 커널로 들어가는 과정](/posts/linux-systems-week3-system-call/#x86-64에서-read가-커널로-들어가는-과정), 13주차 [generic_perform_write: 한 페이지씩 네 단계](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#generic_perform_write-한-페이지씩-네-단계), [dirty_ratio와 throttle: 언제 쓰는 쪽을 늦추는가](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#dirty_ratio와-throttle-언제-쓰는-쪽을-늦추는가), 14주차 [메타데이터가 하나씩 늘어나는 이유](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#메타데이터가-하나씩-늘어나는-이유)

</details>

<details><summary>48. [종합] 태스크 A가 read()를 호출했는데 데이터가 page cache에 없어 저장장치를 기다려야 한다. A가 잠들었다가 깨어나 read()에서 돌아오기까지를 실행 모드, 태스크 상태, run queue, 스케줄러의 동작으로 순서대로 서술하고, mode switch와 context switch가 각각 어디서 일어나는지 밝혀라.</summary>

1. **커널 진입.** A가 `read()`를 호출하면 커널 모드로 들어간다. Mode switch다. 현재 태스크는 여전히 A이고, A의 요청을 커널 모드에서 처리한다.
2. **Page cache 확인.** VFS를 거쳐 파일시스템의 읽기 함수가 page cache를 확인한다. 데이터가 없으면(cache miss) 파일시스템, 블록 계층, 장치 드라이버를 통해 저장장치에서 읽어 page cache를 채워야 한다.
3. **수면.** A는 실행을 이어 갈 수 없으므로 태스크 상태를 `TASK_RUNNING`에서 수면 상태로 바꾸고 `schedule()` 계열을 호출해 CPU를 양보한다. 조건 검사와 수면 사이에 깨우기가 끼어들면 그 깨우기를 놓치므로(lost wakeup), 조건 검사와 수면 상태 설정과 깨우기의 순서를 동기화해야 한다.
4. **다른 태스크로 전환.** `__schedule()`은 이전 태스크 A가 실제로 잠들어야 하면 `deactivate_task()`로 runnable 집합에서 제외하고, `pick_next_task()`로 다음 태스크 B를 고른다. A와 B가 다르므로 `context_switch()`가 실행된다. 첫 번째 context switch다.
5. **깨우기.** 장치가 완료를 알리면 기다리던 A를 깨운다. `try_to_wake_up()`이 A를 runnable로 만들어 적절한 CPU의 run queue에 넣고, `check_preempt_curr()`가 그 CPU에서 실행 중인 태스크와 비교해 A가 충분히 유리하면 `resched_curr()`로 `TIF_NEED_RESCHED`를 설정한다.
6. **A가 CPU를 받기까지.** 깨어난 A의 상태는 `TASK_RUNNING`이지만 실행 가능하다는 뜻일 뿐 아직 CPU에서 실행 중인 것은 아니다. `NEED_RESCHED`도 요청을 표시한 flag일 뿐이다. 실제 전환은 IRQ 처리가 끝난 뒤나 선점 금지가 풀리는 지점처럼 스케줄링이 가능한 곳에서 `schedule()` 계열이 실행될 때 일어나고, 그때 고른 태스크가 A이면 A로 context switch한다. 두 번째 context switch다.
7. **복귀.** 다시 실행된 A는 기다리던 조건을 다시 확인하고, page cache에 채워진 데이터를 사용자 버퍼로 복사한 뒤 사용자 모드로 돌아간다. 두 번째 mode switch다.

| 전환 | 일어나는 곳 | 바뀌는 것 |
|---|---|---|
| Mode switch | 1단계(진입), 7단계(복귀) | 실행 모드. 태스크는 A 그대로다 |
| Context switch | 4단계(A에서 B로), 6단계(다른 태스크에서 A로) | CPU가 실행하는 태스크 |

데이터가 page cache에 있었다면 3~6단계가 없다. A는 커널 모드에서 자기 요청을 처리하고 그대로 돌아오며, mode switch만 두 번 일어난다.

**빠뜨리기 쉬운 것.** 장치의 완료 통지, 기다리던 태스크의 깨우기, 그 태스크의 실제 재실행은 이어지는 별도의 단계다. 깨웠다고 바로 실행되는 것이 아니고, flag가 섰다고 바로 전환되는 것도 아니다.

자세한 설명: 3주차 [x86-64에서 read()가 커널로 들어가는 과정](/posts/linux-systems-week3-system-call/#x86-64에서-read가-커널로-들어가는-과정), 4주차 [프로세스 상태와 수면·깨우기](/posts/linux-systems-week4-process-and-thread/#2-프로세스-상태와-수면깨우기), 9주차 [스케줄링을 요청하는 두 경로](/posts/linux-systems-week9-scheduler/#스케줄링을-요청하는-두-경로), [\_\_schedule: 이전 태스크 처리와 다음 태스크 선택](/posts/linux-systems-week9-scheduler/#__schedule-이전-태스크-처리와-다음-태스크-선택)

</details>

<details><summary>49. [종합] 커널 코드가 공유 자료를 다룰 때 쓰는 수단인 선점 금지, 로컬 인터럽트 금지, 원자적 연산, spinlock, mutex와 semaphore, per-CPU 변수를 비교하라. 각 수단이 무엇을 막고 무엇을 막지 못하는지, 어떤 상황에 맞는지를 쓰라.</summary>

임계 구역에 다른 실행이 끼어드는 경로는 넷이다. 인터럽트, 커널 선점, 수면·blocking, 그리고 멀티코어에서 다른 CPU의 동시 실행이다. 수단마다 막는 경로가 다르다.

| 수단 | 막는 것 | 막지 못하는 것과 제약 | 맞는 상황 |
|---|---|---|---|
| 선점 금지 `preempt_disable()` | 현재 CPU에서의 태스크 선점 | ISR의 접근, 다른 CPU의 접근 | 그 CPU의 태스크끼리만 다투는 자료 |
| 로컬 인터럽트 금지 `local_irq_save()` | 현재 CPU의 마스킹 가능한 인터럽트 | 다른 CPU의 인터럽트와 메모리 접근 | 같은 CPU의 ISR과 다투는 자료 |
| 원자적 연산 | 다른 실행이 중간 상태를 보고 끼어들지 못하게 한다. 읽기·변경·쓰기가 하나의 단위로 보인다 | 여러 변수에 걸친 조건은 지키지 못한다 | 단일 정수의 단순 갱신 |
| Spinlock | 다른 CPU의 경쟁자를 포함한 상호 배제. 기다리는 쪽은 반복 검사한다 | 가진 채 잠들면 안 된다. ISR과 공유하면 IRQ 제어를 함께 써야 한다 | 아주 짧은 비수면 임계 구역 |
| Mutex | 한 번에 하나만 진입. 경쟁하면 잠든다 | 일반적인 interrupt context에서는 획득할 수 없다 | 오래 걸리거나 잠들 수 있는 태스크 작업 |
| Counting semaphore | 초기 count만큼 동시 진입 | Mutex와 같다 | 동시에 쓸 수 있는 자원 수의 제한 |
| Per-CPU 변수 | CPU마다 한 벌씩 두어 CPU 사이의 공유를 없앤다 | 접근하는 동안 선점을 막아야 한다. 값을 읽으려면 CPU별 값을 모두 더해야 한다 | CPU마다 따로 누적해도 되는 횟수와 시간 |

고르는 순서는 다음과 같이 정리된다.

1. 선점 제어와 인터럽트 제어는 CPU 내부의 실행 관계만 다룬다. CPU 사이의 경쟁에는 원자적 연산이나 락이 필요하다.
2. 단일 정수의 단순 갱신이면 원자적 연산을 먼저 생각한다. 큐에 항목을 넣고 개수도 늘려야 하는 것처럼 두 변경이 함께 지켜져야 하면 임계 구역 전체를 락으로 보호한다.
3. 임계 구역이 아주 짧고 잠들지 않으면 spinlock이다. 잠들고 깨는 스케줄링 비용을 피할 수 있다. 락 보유 시간이 길면 여러 CPU가 기다리며 시간을 낭비한다.
4. 태스크와 ISR이 같은 spinlock을 쓰면 `spin_lock_irqsave()`처럼 IRQ를 함께 끈다. `spin_lock()`만 쓰면 락을 잡은 태스크가 같은 CPU의 인터럽트로 중단되고, ISR은 락이 풀리기를 기다리고, 태스크는 ISR이 끝나야 락을 풀 수 있어 어느 쪽도 진행하지 못한다.
5. 오래 걸리거나 잠들 수 있는 작업이면 mutex, 동시에 쓸 수 있는 수를 제한하려면 semaphore다. Spinlock을 가진 채 이런 잠들 수 있는 연산을 호출해서는 안 된다.
6. 공유할 필요가 없는 자료는 per-CPU 변수로 나눈다. 슬롯을 그 CPU에서만 고치고 선점을 막으면 그 CPU에서는 한 번에 한 태스크만 그 구간을 지나므로 잠금도 원자적 연산도 필요 없다. 선점을 막지 않으면 슬롯 주소를 얻은 태스크가 다른 CPU로 옮겨진 뒤에 원래 CPU의 슬롯을 고치게 된다.

**빠뜨리기 쉬운 것.** 선점 금지는 같은 CPU의 다른 태스크만 막는다. Per-CPU 슬롯을 인터럽트 핸들러에서도 고치면 태스크의 갱신 도중 끼어든 인터럽트가 같은 슬롯을 고칠 수 있다. `kmalloc(GFP_KERNEL)`처럼 코드에 `schedule()`이 보이지 않아도 잠들 수 있는 함수가 있으므로, spinlock을 가진 구간에서는 간접적으로 잠드는 호출도 확인한다.

자세한 설명: 5주차 [커널에서 실행이 끼어드는 세 가지 경우](/posts/linux-systems-week5-synchronization/#커널에서-실행이-끼어드는-세-가지-경우), 6주차 [태스크와 ISR이 같은 락을 쓰면](/posts/linux-systems-week6-synchronization/#태스크와-isr이-같은-락을-쓰면), [동기화 범위와 선택 기준](/posts/linux-systems-week6-synchronization/#동기화-범위와-선택-기준), 12주차 [왜 선점을 막는가](/posts/linux-systems-week12-per-core-calclock/#왜-선점을-막는가)

</details>

<details><summary>50. [종합] 커널이 요청을 받은 즉시 일을 다 하지 않고 실제로 필요해질 때까지 미루는 예를 메모리 할당, 프로세스 생성, 파일 쓰기에서 하나씩 들어라. 각각에서 요청 시점에 하는 일, 미루는 일, 미룬 일이 실행되는 계기를 쓰라.</summary>

| | 요청 시점에 하는 일 | 미루는 일 | 미룬 일이 실행되는 계기 |
|---|---|---|---|
| 메모리 할당 (`malloc()`, `brk()`) | 가상 주소 범위를 마련한다. VMA를 만들거나 늘려 "이 범위는 이 프로세스의 heap"이라고 적는다 | 물리 페이지를 받고 PTE를 채우는 일 | 그 주소에 처음 접근할 때 나는 page fault |
| 프로세스 생성 (`fork()`) | 자식에게 별도의 주소 공간을 준다 | 물리 페이지의 복사 | 쓰기. Copy-on-write로 쓰기 시점까지 미룬다 |
| 파일 쓰기 (`write()`) | 데이터를 page cache의 페이지에 복사하고 dirty로 표시한다 | 저장장치에 쓰는 일 | Writeback. Background writeback이 임계에서 시작되고, 즉시 반영이 필요하면 `fsync()` 같은 동기화를 쓴다 |

**메모리 할당.** 가상 주소 범위를 받는 일과 물리 페이지를 받는 일은 서로 다른 시점의 다른 작업이다. `malloc()`이 돌아온 직후에는 주소만 유효하고 그 주소를 받칠 RAM은 아직 없다. 처음 접근하면 유효한 PTE가 없어 page fault가 나고, 커널은 접근한 주소가 VMA에 속하고 권한이 맞는지 확인한 뒤 page allocator에서 0으로 채운 페이지를 받아 PTE에 기록한다. 물리 페이지는 접근한 만큼만 붙는다.

**프로세스 생성.** `fork()`로 만든 자식은 부모와 별도의 주소 공간을 갖지만, 물리 페이지의 복사는 쓰기 시점까지 미뤄진다. Copy-on-write는 논리적으로 독립된 주소 공간의 복사를 미루는 최적화다. 같은 주소 공간을 함께 쓰는 `CLONE_VM`과는 다르다.

**파일 쓰기.** Buffered write는 페이지를 dirty로 만들 뿐 저장장치에 쓰고 완료를 기다리지 않는다. Dirty page를 저장장치에 반영하는 writeback이 따로 일어나야 디스크의 파일이 바뀐다. Dirty page가 메모리를 채우지 않도록, 임계를 넘기면 dirty page를 만드는 태스크가 잠깐 재워진다.

세 경우 모두 요청한 쪽에는 일이 끝난 것처럼 보이지만 실제 비용은 나중에 치른다. 그래서 요청이 성공했다는 사실이 말해 주는 범위를 구별해야 한다. `malloc()`의 성공은 물리 메모리가 붙었다는 뜻이 아니고, `write()`의 성공은 데이터가 디스크에 있다는 뜻이 아니다.

자세한 설명: 13주차 [메모리 요청 한 번의 전체 흐름](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#1-메모리-요청-한-번의-전체-흐름), [Page cache와 writeback](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#page-cache와-writeback), 4주차 [태스크 생성: 복사할 것과 공유할 것](/posts/linux-systems-week4-process-and-thread/#3-태스크-생성-복사할-것과-공유할-것)

</details>

## 참고 자료

중앙대학교 리눅스 시스템 응용 설계(Systems and Storage Laboratory) 강의를 정리한 아래 글들을 바탕으로 만들었다. 답안의 근거와 더 자세한 설명은 각 글에 있다.

- [week2 : Introduction](/posts/linux-systems-week2-introduction/)
- [week3 : System call](/posts/linux-systems-week3-system-call/)
- [week4 : Process and Thread](/posts/linux-systems-week4-process-and-thread/)
- [week5 : Synchronization](/posts/linux-systems-week5-synchronization/)
- [week6 : Synchronization](/posts/linux-systems-week6-synchronization/)
- [week7 : Scheduler](/posts/linux-systems-week7-scheduler/)
- [week9 : Scheduler](/posts/linux-systems-week9-scheduler/)
- [week10 : Memory Management와 CFS vruntime 실습](/posts/linux-systems-week10-memory-management/)
- [week11 : Address Space와 XArray](/posts/linux-systems-week11-address-space-and-xarray/)
- [week12 : Per-core calclock](/posts/linux-systems-week12-per-core-calclock/)
- [week13 : Page Allocation Fastpath와 Dirty Page 조절](/posts/linux-systems-week13-page-allocation-and-dirty-pages/)
- [week14 : EXT4 Metadata와 Disk Layout, PCP 우회 실습](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/)
