---
title: 'week14 : EXT4 Metadata와 Disk Layout, PCP 우회 실습'
slug: linux-systems-week14-ext4-metadata-and-disk-layout
publishedAt: '2026-12-02'
updatedAt: '2026-12-08'
categories: Linux Systems
tags: [Linux, FileSystem, EXT4, Superblock, BlockGroup, Inode, Bitmap, PageAllocation, Buddy, 리눅스응용설계]
description: '2GiB ext4 파티션을 예로 block group 배치와 superblock·group descriptor·bitmap·inode table의 내용을 계산과 hexdump 해독으로 확인하고 in-memory·on-disk 구조의 대응을 정리한다. 실습에서는 6.6.8 커널의 rmqueue()를 고쳐 order-0 할당이 PCP를 건너뛰게 한다.'
math: false
---

[13주차](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#write가-ext4에-닿기까지)에서는 `write()`가 VFS와 ext4를 지나 page cache의 페이지를 dirty로 만들고, 그 페이지가 나중에 writeback으로 저장장치에 반영된다는 데까지 봤다. [11주차](/posts/linux-systems-week11-address-space-and-xarray/#file-backed-page-다시-읽어-올-원본이-있다)에서는 파일의 내용을 RAM에 보관하는 page cache를 봤고, [5주차](/posts/linux-systems-week5-synchronization/#새-디스크와-마운트)에서는 `mkfs -t ext4`로 디스크 형식을 만들어 pxt4로 마운트했다. 남은 질문은 **그 디스크에 실제로 무엇이 어떤 모양으로 놓여 있는가**다.

이번 글은 ext4가 저장장치에 두는 메타데이터를 다룬다. Superblock, group descriptor, block bitmap, inode bitmap, inode table이 각각 무엇을 담고 어디에 놓이는지를, 4KiB 블록으로 포맷한 2GiB 파티션 하나를 예로 계산한다. 이어서 그 파티션의 블록을 hexdump로 읽어 계산한 값이 디스크에 그대로 적혀 있음을 확인하고, 마지막으로 같은 정보를 커널이 메모리에서 다루는 구조체와 짝짓는다.

구조체와 함수는 실습 커널인 Linux `5.4.214`의 소스를 기준으로 한다. 실습 모듈 pxt4·jbd3는 이 소스의 ext4·jbd2를 이름만 바꾼 것이므로 디스크 형식은 같다. hexdump는 수업에서 제시된 예시 출력이며 이 글에서 장치를 직접 읽어 얻은 값이 아니다. 덤프의 바이트를 해독한 값과 산술은 모두 다시 계산해 확인했다.

글의 끝에는 이번 주 [실습](#6-실습-order-0-할당이-pcp를-건너뛰게-하기)을 붙였다. 실습은 ext4가 아니라 13주차의 page allocator를 다루고, 커널도 5.4.214가 아니라 Linux `6.6.8`이다.

## 1. 파일시스템과 메타데이터

### 파일 데이터와 메타데이터

저장장치는 번호가 붙은 블록의 배열일 뿐이고, 사용자는 `/syslab/a.txt` 같은 경로 이름으로 파일을 찾는다. **파일시스템**은 그 사이를 잇는 계층이다. 데이터를 파일과 디렉터리로 조직하고, 각 데이터가 저장장치의 어디에 있는지를 추적한다.

```text
/                         이름으로 된 계층
└─ syslab/
     └─ a.txt  ───────►   저장장치의 블록 몇 개 (서로 떨어져 있을 수 있다)
```

**EXT4**(Fourth Extended File System)는 리눅스에서 널리 쓰는 파일시스템이다. 저장 공간을 **block**이라는 고정 크기 단위로 관리하고, 블록에 두 종류의 내용을 저장한다.

| 종류 | 무엇인가 | 예 |
|---|---|---|
| File data | 파일의 내용 | `a.txt` 안의 `"Hello"` |
| Metadata | 파일과 디렉터리를 기술하고 데이터를 찾아 관리하는 데 쓰는 정보 | 파일 크기, 권한, 데이터 블록의 위치, directory entry, 빈 공간 기록 |

사용자가 저장하려던 것은 file data뿐이지만, 그것을 다시 찾으려면 metadata가 함께 디스크에 남아 있어야 한다. 이 글의 대상은 전부 metadata다.

### 메타데이터가 하나씩 늘어나는 이유

메타데이터의 종류가 많아 보이지만, 디스크에 파일을 저장한다고 할 때 생기는 질문을 차례로 풀면 하나씩 나온다.

```text
질문                                                 답을 담는 메타데이터
──────────────────────────────────────────────────────────────────────────
a.txt의 내용은 몇 번 블록에 있는가? 크기와 권한은?     inode (파일마다 하나)
"a.txt"라는 이름은 몇 번 inode인가?                   directory entry
새 데이터를 쓸 때 어느 블록이 비어 있는가?            block bitmap
새 파일을 만들 때 어느 inode가 비어 있는가?           inode bitmap
그 bitmap과 inode들은 몇 번 블록에 있는가?            group descriptor
블록 크기는? 전체 블록·inode 수와 그룹당 개수는?      superblock
```

- **inode**는 파일 하나의 메타데이터를 모은 레코드다. 파일의 종류, 권한, 크기, 데이터 블록의 위치가 여기에 있다. inode에는 번호가 붙고, `a.txt`와 `b.txt`는 서로 다른 번호의 inode를 가진다. 파일의 **이름**은 inode가 아니라 디렉터리의 directory entry에 들어 있다.
- **bitmap**은 사용 여부를 대상 하나당 비트 하나로 적은 표다. 데이터 블록에 대한 것이 block bitmap, inode에 대한 것이 inode bitmap이다.
- bitmap과 inode를 모아 둔 영역(inode table)도 결국 디스크의 어떤 블록에 있다. 그 시작 블록 번호를 적어 둘 곳이 필요하고, 그것이 **group descriptor**다.
- 마지막으로, 이 모든 것을 해석하는 데 필요한 파일시스템 전체의 값(블록 크기, 그룹당 블록 수 등)을 **superblock**이 가진다.

이 정보는 모두 디스크에 저장되어 있어야 한다. 메모리에만 있으면 전원이 꺼지는 순간 어느 블록이 어느 파일의 것인지 알 수 없게 된다.

### In-memory 구조와 on-disk 구조

ext4는 같은 메타데이터를 두 종류의 구조체로 다룬다.

| | In-memory 구조 | On-disk 구조 |
|---|---|---|
| 있는 곳 | RAM | 저장장치 |
| 역할 | 커널이 파일시스템 연산을 하는 동안 읽고 고치는 대상 | 재부팅 뒤에도 남아야 하는 정보를 디스크에 놓는 형식의 정의 |
| 담는 것 | 디스크에 저장할 값 + 실행 중에만 의미가 있는 값(포인터, lock 등) | 지속되어야 하는 값만 |
| 예 | `struct super_block`, `struct ext4_sb_info`, `struct inode`, `struct ext4_inode_info` | `struct ext4_super_block`, `struct ext4_group_desc`, `struct ext4_inode` |

커널은 디스크의 정보를 메모리로 읽어 와서 접근하고 수정한 뒤, 바뀐 내용을 다시 디스크에 쓴다. In-memory 구조에 있는 정보 가운데 일부만 디스크로 가고, 실행 중에만 쓰는 정보는 메모리에 남는다.

```text
메모리 (in-memory)                                      저장장치 (on-disk)
struct super_block                                      struct ext4_super_block
  s_fs_info ──► struct ext4_sb_info                       s_blocks_per_group
                  s_blocks_per_group                      s_inodes_per_group
                  s_inodes_per_group                      s_mkfs_time
                  s_sbh, s_es              writeback      s_last_mounted
                                          ──────────►     s_checksum ...
struct ext4_inode_info                                  struct ext4_inode
  struct inode vfs_inode                                  i_mode
    i_size, i_mode, i_state, i_ino, i_lock                i_size_lo, i_size_high
  i_data[15] ...                                          l_i_checksum_lo, i_checksum_hi ...
```

두 구조를 나누는 이유는 메모리와 디스크의 요구가 다르기 때문이다.

- **디스크에 둘 필요가 없는 값이 있다.** 포인터(`s_fs_info`, `s_es`)는 이번 부팅의 메모리 주소라서 다음 부팅에는 의미가 없다. Lock(`i_lock`)과 상태 표시(`i_state`)도 실행 중인 커널의 상태다. 이런 값까지 저장하면 공간만 쓴다.
- **디스크에만 필요한 값이 있다.** `s_checksum`, `i_checksum_hi` 같은 checksum은 디스크의 바이트가 손상됐는지 확인하려고 쓰는 시점에 계산해 넣는 값이다.
- **표현이 다르다.** 디스크 형식은 어떤 CPU에서 읽어도 같은 바이트여야 하므로 폭과 바이트 순서가 고정된 타입(`__le16`, `__le32`)을 쓴다. 파일 크기는 디스크에서 `i_size_lo`와 `i_size_high` 두 조각이지만 메모리에서는 `i_size` 하나다.

이름으로 구분하는 요령도 있다. `ext4_sb_info`, `ext4_inode_info`처럼 **`_info`가 붙은 구조체가 in-memory**이고, `ext4_super_block`, `ext4_inode`처럼 붙지 않은 것이 on-disk다.

파일 데이터에서 본 흐름과 같은 모양이다. `write()`는 page cache의 페이지만 고쳐 dirty로 표시하고, 저장장치 반영은 나중의 writeback이 한다([13주차](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#generic_perform_write-한-페이지씩-네-단계)). 메타데이터도 먼저 메모리의 구조체에서 바뀌고 나중에 디스크 형식으로 옮겨진다. `fsync()`는 그 반영을 기다리지 않고 지금 저장장치와 맞추도록 요청하는 호출이다([fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)).

## 2. 디스크 레이아웃: 2GiB 예제

여기부터 끝까지 예제는 하나다. 4KiB 블록으로 포맷한 2GiB ext4 파티션이다. 이 배치는 `mkfs`가 만든다.

### Block과 block group

ext4는 블록에 0부터 번호를 붙이고, 구조의 위치를 바이트 offset이 아니라 **블록 번호**로 적는다. 연속한 블록을 일정한 개수씩 묶은 단위가 **block group**이다.

| 항목 | 계산 | 값 |
|---|---|---:|
| 블록 크기 | | 4KiB (4,096B) |
| 전체 블록 수 | 2GiB ÷ 4KiB = 2,147,483,648 ÷ 4,096 | 524,288 |
| Block group 크기 | | 128MiB |
| 그룹당 블록 수 | 128MiB ÷ 4KiB | 32,768 |
| Block group 수 | 2GiB ÷ 128MiB | 16 |
| 검산 | 32,768 × 16 | 524,288 |

Block group `g`는 블록 `g × 32,768`부터 `(g + 1) × 32,768 - 1`까지다. Group 1은 32768~65535, 마지막인 group 15는 491520~524287이다. 거꾸로 블록 번호를 32,768로 나눈 몫이 그 블록이 속한 group 번호다.

128MiB라는 크기는 임의로 정한 값이 아니다. 뒤에서 볼 [block bitmap](#block-bitmap)이 블록 한 장이고, 4KiB 블록 한 장의 비트 수가 32,768이라서 group 하나가 32,768블록이 된다. 커널 문서도 group 크기를 `8 × 블록의 바이트 수`로 계산할 수 있다고 적는다([ext4 High Level Design](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/overview.html)). 그룹으로 나누는 목적은 한 파일의 블록을 같은 그룹 안에 모아 탐색 거리를 줄이는 데 있다.

### Block group 0과 나머지 그룹

Group 0의 앞부분에 메타데이터가 모여 있다. 칸 아래의 숫자는 블록 개수다.

```text
Block group 0 (블록 0 ~ 32767)

  0        1      2 ~ 256     257 ~ 272   273 ~ 288   289 ~ 8480   8481 ~ 8486   8487 ~ 32767
+--------+------+-----------+-----------+-----------+------------+-------------+--------------+
| super  | GDT  | reserved  | block     | inode     | inode      | special     | data blocks  |
| block  |      | GDT       | bitmap    | bitmap    | table      | inode       |              |
|        |      | blocks    | BG 0~15   | BG 0~15   | BG 0~15    | blocks      |              |
+--------+------+-----------+-----------+-----------+------------+-------------+--------------+
  1        1      255         16          16          8192         6             24281
```

| 블록 | 개수 | 내용 | 개수가 그렇게 되는 이유 |
|---|---:|---|---|
| 0 | 1 | Primary superblock | 구조체는 1,024B지만 블록 하나를 차지한다. |
| 1 | 1 | Group descriptor table (GDT) | descriptor 16개 × 64B = 1,024B |
| 2~256 | 255 | Reserved GDT blocks | 파일시스템을 키울 때 GDT가 늘어날 자리 |
| 257~272 | 16 | Block bitmap, group 0~15의 것 | 그룹당 1블록 |
| 273~288 | 16 | Inode bitmap, group 0~15의 것 | 그룹당 1블록 |
| 289~8480 | 8,192 | Inode table, group 0~15의 것 | 그룹당 512블록 |
| 8481~8486 | 6 | Special inode blocks | 루트 디렉터리(inode 2), lost+found(inode 11), resize inode(inode 7)가 쓰는 블록 |
| 8487~32767 | 24,281 | Data blocks | 32,768 - 8,487 |

GDT와 reserved GDT를 합치면 256블록(1~256)이고, 메타데이터와 special inode 블록을 모두 더하면 `1 + 1 + 255 + 16 + 16 + 8,192 + 6 = 8,487`이다.

나머지 그룹은 superblock의 백업이 있느냐로 두 가지 모양이다.

| Group | 블록 범위 | 백업 superblock | 백업 GDT | 백업 reserved GDT | 데이터 블록 |
|---:|---|---:|---:|---|---|
| 1 | 32768~65535 | 32768 | 32769 | 32770~33024 | 33025~65535 |
| 2 | 65536~98303 | | | | 65536~98303 |
| 3 | 98304~131071 | 98304 | 98305 | 98306~98560 | 98561~131071 |
| 4 | 131072~163839 | | | | 131072~163839 |
| 5 | 163840~196607 | 163840 | 163841 | 163842~164096 | 164097~196607 |
| 6 | 196608~229375 | | | | 196608~229375 |
| 7 | 229376~262143 | 229376 | 229377 | 229378~229632 | 229633~262143 |
| 8 | 262144~294911 | | | | 262144~294911 |
| 9 | 294912~327679 | 294912 | 294913 | 294914~295168 | 295169~327679 |
| 10 | 327680~360447 | | | | 327680~360447 |
| 11 | 360448~393215 | | | | 360448~393215 |
| 12 | 393216~425983 | | | | 393216~425983 |
| 13 | 425984~458751 | | | | 425984~458751 |
| 14 | 458752~491519 | | | | 458752~491519 |
| 15 | 491520~524287 | | | | 491520~524287 |

백업이 있는 group 1, 3, 5, 7, 9는 맨 앞 `1 + 1 + 255 = 257`블록을 백업 superblock, 백업 GDT, 백업 reserved GDT가 쓰고 나머지 32,511블록이 데이터 블록이다. 그 밖의 그룹은 첫 블록부터 전부 데이터 블록이다. 이 그룹들에 bitmap과 inode table이 없는 이유는 바로 다음의 flex group이다.

메타데이터 영역은 기본적으로 포맷할 때 정해진 위치와 크기를 그대로 쓴다. 특히 inode table은 `mkfs` 시점에 통째로 할당되므로([ext4 Global Structures](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/globals.html)), 만들 수 있는 파일의 개수도 그때 정해진다.

> [!NOTE]
> Reserved GDT가 255블록인 것도 계산으로 나온다. `mke2fs`는 파일시스템이 처음 크기의 1024배까지 커질 수 있도록 GDT 자리를 잡아 둔다([ext4(5)](https://man7.org/linux/man-pages/man5/ext4.5.html)의 `resize_inode`). 2GiB의 1024배는 2TiB이고, 2TiB ÷ 128MiB = 16,384그룹, 16,384 × 64B = 1,048,576B = 256블록이다. 지금 쓰는 GDT 1블록을 빼면 255다.

> [!NOTE]
> Special inode 블록 6개가 세 inode에 어떻게 나뉘는지는 덤프만으로는 알 수 없다. `mke2fs` 소스는 lost+found 디렉터리를 16KiB가 될 때까지 늘리므로 4블록이고([`misc/mke2fs.c`](https://github.com/tytso/e2fsprogs/blob/v1.47.0/misc/mke2fs.c)), 루트 디렉터리 1블록을 더하면 5블록이다. 남는 1블록이 resize inode의 몫이라는 계산이 되지만 이 마지막 한 블록은 소스로 확인하지 못했다.

### Flex group: 메타데이터를 한곳에 모은다

원래의 block group은 그룹마다 자기 bitmap 두 장과 inode table을 자기 안에 가진다. **Flex group**(`flex_bg`)은 여러 block group을 하나의 큰 논리 그룹으로 묶고, 묶인 그룹들의 block bitmap, inode bitmap, inode table을 **첫 번째 그룹에 연속으로 배치**한다.

묶는 개수는 superblock의 `s_log_groups_per_flex`가 정한다. 예제에서는 이 값이 4이고 `2^4 = 16`그룹이 한 flex group이다. 예제의 그룹이 정확히 16개이므로 전체가 flex group 하나이고, 그래서 group 0에 16그룹분의 메타데이터가 전부 들어 있다. 그룹이 32개였다면 group 16~31이 둘째 flex group이 되고 그 메타데이터는 group 16에 모인다.

위치만 group 0일 뿐, **각 메타데이터 블록이 담당하는 그룹은 그대로**다.

| 블록 | 담당 |
|---|---|
| 257 + g | group g의 block bitmap |
| 273 + g | group g의 inode bitmap |
| 289 + 512 × g ~ 289 + 512 × g + 511 | group g의 inode table |

예를 들어 블록 260은 group 0 안에 있지만 group 3의 블록 98304~131071의 사용 여부를 적은 bitmap이다.

이렇게 모으는 이유는 지역성이다. 메타데이터가 그룹마다 흩어져 있으면 bitmap 여러 장을 읽을 때마다 디스크의 먼 위치를 오가야 한다. 한곳에 붙여 두면 한 번에 이어서 읽을 수 있고, 데이터 영역이 메타데이터로 끊기지 않아 큰 파일을 연속한 블록에 둘 수 있다([Flexible Block Groups](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/overview.html#flexible-block-groups)). 백업 superblock과 백업 GDT는 flex group과 관계없이 각 그룹의 맨 앞에 놓인다.

### Block bitmap

Block bitmap은 **그 그룹의 어느 블록이 할당되어 있는지**를 적는다.

- 그룹마다 하나씩 있다. 그룹이 16개이므로 block bitmap 블록도 16개(257~272)다.
- 한 그룹의 bitmap은 4KiB 블록 한 장이다.
- 비트 하나가 블록 하나다. `0`은 free(할당할 수 있음), `1`은 allocated(파일 데이터나 파일시스템 메타데이터에 이미 배정됨)다.
- 4,096B × 8 = 32,768비트이므로 블록 32,768개를 추적할 수 있다.

Group `g`의 bitmap에서 `i`번째 비트는 블록 `g × 32,768 + i`에 대응한다. 마지막 항목의 32,768이 그룹당 블록 수와 같은 것이 앞에서 말한 group 크기의 근거다. Bitmap 한 장으로 추적할 수 있는 만큼을 한 그룹으로 삼은 것이다.

Group 0을 예로 들면 블록 0~8486이 메타데이터와 special inode 블록으로 쓰이고 있으므로 bitmap의 처음 8,487비트가 1이고 나머지 24,281비트가 0이다.

### Inode bitmap

Inode bitmap은 **그 그룹의 inode table에서 어느 칸이 쓰이고 있는지**를 적는다. 비트 하나가 inode 하나이고, `0`은 새 inode로 쓸 수 있음, `1`은 이미 어떤 파일이나 디렉터리에 배정됨이다. Block bitmap과 같은 이유로 그룹마다 하나씩, 모두 16블록(273~288)이다.

그런데 그룹당 inode 수는 블록 수와 다르다. Inode는 "저장 공간 몇 바이트마다 하나"라는 비율로 만든다. 예제의 비율은 16,384바이트(16KiB)당 inode 하나다.

```text
전체 inode 수    = 파일시스템 크기 ÷ inode 비율 = 2,147,483,648 ÷ 16,384 = 131,072
그룹당 inode 수  = 131,072 ÷ 16 그룹                                    = 8,192
```

이 비율은 `mke2fs`의 `-i bytes-per-inode`로 정하는 포맷 옵션이고, 만든 뒤에는 바꿀 수 없다([mke2fs(8)](https://man7.org/linux/man-pages/man8/mke2fs.8.html)). 파일을 많이 만들 파일시스템이면 비율을 작게 잡아 inode를 늘린다.

Bitmap 블록에는 32,768비트가 있지만 그룹의 inode는 8,192개뿐이다. 그래서 **앞의 8,192비트(1,024B)만 inode에 대응**하고, 나머지 24,576비트(3,072B)는 대응하는 inode가 없다.

```text
inode bitmap 블록 한 장 (4,096B = 32,768bit)

0x000 +-------------------------------+
      | 8,192bit  inode의 사용 여부    |  1,024B   이 그룹의 inode 8,192개
0x400 +-------------------------------+
      | 24,576bit 모두 1              |  3,072B   대응하는 inode가 없다
0xFFF +-------------------------------+
```

남는 비트를 0이 아니라 **1로 채우는** 데는 이유가 있다. 할당 코드는 bitmap에서 0인 비트를 찾아 inode를 준다. 남는 비트가 0이면 존재하지 않는 inode를 빈 것으로 보고 내줄 수 있으므로, 이미 쓰는 중인 것처럼 표시해 두어 고를 수 없게 한다. 5.4.214의 커널은 탐색 범위도 그룹당 inode 수까지로 제한하므로(`find_inode_bit()`), 1로 채운 padding은 범위 밖의 비트가 어떤 경로로도 빈 것으로 읽히지 않게 하는 이중 장치다.

### Inode table

Inode table은 그 그룹의 on-disk inode를 차례로 늘어놓은 배열이다. 크기는 inode 개수와 inode 한 개의 크기로 정해진다.

| 항목 | 계산 | 값 |
|---|---|---:|
| 그룹당 inode 수 | | 8,192 |
| On-disk inode 크기 | | 256B |
| 블록당 inode 수 | 4,096 ÷ 256 | 16 |
| 그룹당 inode table 크기 | 8,192 × 256B = 2,097,152B | 512블록 |
| 전체 inode table 크기 | 16그룹 × 512블록 | 8,192블록 (32MiB) |

전체 바이트로 계산해도 같다. 16 × 8,192 × 256B = 33,554,432B이고 4,096으로 나누면 8,192블록이다. Group `g`의 table은 블록 `289 + 512 × g`에서 시작한다. Group 1의 table은 801에서 시작하는데, `801 - 289 = 512`블록에 inode 8,192개가 블록당 16개씩 들어 있다는 뜻이다.

여기서 8,192라는 숫자가 세 번 나온다. 그룹당 inode 수, 전체 inode table의 블록 수, inode bitmap에서 실제로 쓰는 비트 수다. 앞의 둘이 같은 것은 이 예제의 숫자(16그룹 × 512블록)가 우연히 맞아떨어진 결과다. 파티션이 4GiB였다면 그룹당 inode 수는 그대로 8,192지만 inode table은 32그룹 × 512 = 16,384블록이 된다.

Inode table이 차지하는 비율도 볼 만하다. 16,384B마다 256B짜리 inode를 하나 두므로 `256 ÷ 16,384 = 1/64`, 2GiB 가운데 32MiB가 파일을 하나도 만들기 전에 inode용으로 잡힌다.

## 3. Superblock

### 담는 내용과 위치

Superblock은 **파일시스템 전체에 대한 메타데이터**를 가진다.

- 전체 블록·inode 수와 빈 블록·inode 수
- 블록 크기, 그룹당 블록 수와 inode 수 (파일시스템이 어떻게 나뉘어 있는가)
- Feature flag, 상태, 시각, UUID와 그 밖의 관리 정보

On-disk 형식인 `struct ext4_super_block`은 정확히 **1,024바이트**다. Primary superblock은 블록 크기와 관계없이 항상 파일시스템이 올라간 장치(파티션)의 **byte offset 1,024(`0x400`)** 에서 시작한다. 맨 앞 1,024바이트는 boot sector 등을 둘 수 있게 비워 둔 padding이다.

```text
블록 0 (4KiB 블록일 때)

0x000          0x400              0x800                      0x1000
+--------------+------------------+--------------------------+---------------------
| padding      | superblock       | 쓰지 않음                | 블록 1: group descriptor
| 1,024B       | 1,024B           | 2,048B                   |
+--------------+------------------+--------------------------+---------------------
```

4KiB 블록에서는 padding과 superblock이 모두 블록 0 안에 들어가고, 블록 0의 4KiB 가운데 superblock이 쓰는 것은 1KiB뿐이다. 나머지 3KiB(앞의 padding 1KiB와 뒤의 2KiB)는 쓰지 않는다. 블록 크기가 1KiB인 파일시스템이라면 padding이 블록 0 전체이고 superblock은 블록 1이 된다. Superblock의 `s_first_data_block`이 4KiB 블록에서 보통 0이고 1KiB 블록에서 1인 것이 이 차이다.

### 백업과 checksum

Superblock이 깨지면 블록 크기도 그룹 구성도 알 수 없어 파일시스템 전체를 해석할 수 없다. 그래서 group 0 한 곳에만 두지 않고 사본을 둔다.

- `sparse_super` feature가 없으면 **모든 block group**의 첫 블록에 사본이 있다.
- `sparse_super`가 있으면 **group 1과, 번호가 3·5·7의 거듭제곱인 그룹**에만 둔다. 1, 3, 5, 7, 9, 25, 27, 49, … 순서다.

예제는 그룹이 16개이므로 백업은 group 1, 3, 5, 7, 9의 다섯 곳이다.

```text
group    0   1   2   3   4   5   6   7   8   9   10  11  12  13  14  15
사본     P   B   .   B   .   B   .   B   .   B   .   .   .   .   .   .

P = primary (group 0)    B = backup    . = 사본 없음
```

GDT의 사본도 superblock 사본과 같은 그룹에 함께 놓인다. Primary가 손상됐을 때는 `e2fsck -b <백업 superblock의 블록 번호>`나 mount 옵션 `sb=`로 백업을 지정해 복구할 수 있다([e2fsck(8)](https://man7.org/linux/man-pages/man8/e2fsck.8.html)). 예제에서 백업 superblock의 블록 번호는 32768, 98304, 163840, 229376, 294912다.

손상 여부는 **checksum**으로 알아낸다. `metadata_csum` feature가 켜져 있으면 superblock의 **앞 1,020바이트**(`0x000~0x3FB`, `s_checksum` 앞의 모든 필드)에 대해 CRC32C를 계산하고, 결과를 마지막 4바이트인 `s_checksum`(offset `0x3FC`)에 저장한다.

```text
0x000                                              0x3FC        0x400
+--------------------------------------------------+------------+
| superblock의 필드 1,020B                         | s_checksum |
|                                                  | 4B         |
+--------------------------------------------------+------------+
        이 1,020B에 대한 CRC32C  ───────────────────────►  여기에 저장
```

```c
/* 5.4.214 fs/ext4/super.c */
static __le32 ext4_superblock_csum(struct super_block *sb,
                                   struct ext4_super_block *es)
{
    struct ext4_sb_info *sbi = EXT4_SB(sb);
    int offset = offsetof(struct ext4_super_block, s_checksum);   /* 0x3FC = 1,020 */
    __u32 csum;

    csum = ext4_chksum(sbi, ~0, (char *)es, offset);

    return cpu_to_le32(csum);
}
```

계산 범위가 1,020바이트에서 끝나는 것은 checksum을 저장할 자리 자체를 계산에 넣을 수 없기 때문이다. 마운트할 때 커널은 읽어 온 superblock으로 같은 계산을 다시 해서 저장된 값과 비교하고(`ext4_superblock_csum_verify()`), 다르면 손상된 것으로 본다. Checksum은 손상을 **발견**할 뿐 고치지는 못한다. 고치는 데 쓰는 것이 위의 백업이다.

### struct ext4_super_block의 필드

구조체의 앞부분과 끝은 다음과 같다. 주석의 `/*00*/`, `/*10*/`은 구조체 안의 16진 offset이다.

```c
/* 5.4.214 fs/ext4/ext4.h 발췌 */
struct ext4_super_block {
/*00*/  __le32  s_inodes_count;         /* Inodes count */
        __le32  s_blocks_count_lo;      /* Blocks count */
        __le32  s_r_blocks_count_lo;    /* Reserved blocks count */
        __le32  s_free_blocks_count_lo; /* Free blocks count */
/*10*/  __le32  s_free_inodes_count;    /* Free inodes count */
        __le32  s_first_data_block;     /* First Data Block */
        __le32  s_log_block_size;       /* Block size */
        __le32  s_log_cluster_size;     /* Allocation cluster size */
/*20*/  __le32  s_blocks_per_group;     /* # Blocks per group */
        __le32  s_clusters_per_group;   /* # Clusters per group */
        __le32  s_inodes_per_group;     /* # Inodes per group */
        __le32  s_mtime;                /* Mount time */
        ...
        __le32  s_reserved[95];         /* Padding to the end of the block */
        __le32  s_checksum;             /* crc32c(superblock) */
};
```

`__le32`는 "little-endian으로 저장된 32비트 값"이라는 표시다. 필드를 순서대로 놓으면 정확히 1,024바이트가 된다. 아래 표는 모든 필드를 offset 순서로 적은 것이고, offset과 크기는 5.4.214의 구조체 정의에서 다시 계산했다. 크기의 단위는 바이트다.

**기본 정보 (`0x000~0x053`).** 가장 오래된 형식부터 있던 필드다.

| Offset | 크기 | 필드 | 내용 |
|---|---:|---|---|
| `0x000` | 4 | `s_inodes_count` | 전체 inode 수 |
| `0x004` | 4 | `s_blocks_count_lo` | 전체 블록 수 (하위 32비트) |
| `0x008` | 4 | `s_r_blocks_count_lo` | 예약 블록 수. 관리자만 쓸 수 있는 몫 |
| `0x00C` | 4 | `s_free_blocks_count_lo` | 빈 블록 수 |
| `0x010` | 4 | `s_free_inodes_count` | 빈 inode 수 |
| `0x014` | 4 | `s_first_data_block` | 첫 데이터 블록 번호 |
| `0x018` | 4 | `s_log_block_size` | 블록 크기 = `1,024 << 값` |
| `0x01C` | 4 | `s_log_cluster_size` | 할당 cluster 크기. bigalloc을 쓰지 않으면 블록 크기와 같다. |
| `0x020` | 4 | `s_blocks_per_group` | 그룹당 블록 수 |
| `0x024` | 4 | `s_clusters_per_group` | 그룹당 cluster 수 |
| `0x028` | 4 | `s_inodes_per_group` | 그룹당 inode 수 |
| `0x02C` | 4 | `s_mtime` | 마지막 mount 시각 |
| `0x030` | 4 | `s_wtime` | 마지막 쓰기 시각 |
| `0x034` | 2 | `s_mnt_count` | 마지막 검사 뒤의 mount 횟수 |
| `0x036` | 2 | `s_max_mnt_count` | 이 횟수를 넘으면 검사가 필요하다는 한도 |
| `0x038` | 2 | `s_magic` | Magic signature `0xEF53` |
| `0x03A` | 2 | `s_state` | 파일시스템 상태 |
| `0x03C` | 2 | `s_errors` | 오류를 발견했을 때의 동작 |
| `0x03E` | 2 | `s_minor_rev_level` | Minor revision |
| `0x040` | 4 | `s_lastcheck` | 마지막 검사 시각 |
| `0x044` | 4 | `s_checkinterval` | 검사 사이의 최대 간격 |
| `0x048` | 4 | `s_creator_os` | 파일시스템을 만든 OS |
| `0x04C` | 4 | `s_rev_level` | Revision |
| `0x050` | 2 | `s_def_resuid` | 예약 블록을 쓸 수 있는 기본 uid |
| `0x052` | 2 | `s_def_resgid` | 예약 블록을 쓸 수 있는 기본 gid |

**식별과 feature (`0x054~0x0CF`).** 여기부터는 `EXT4_DYNAMIC_REV` 형식의 superblock에만 있는 필드다.

| Offset | 크기 | 필드 | 내용 |
|---|---:|---|---|
| `0x054` | 4 | `s_first_ino` | 예약되지 않은 첫 inode의 번호 |
| `0x058` | 2 | `s_inode_size` | Inode 한 개의 크기 |
| `0x05A` | 2 | `s_block_group_nr` | 이 superblock 사본이 들어 있는 block group 번호 |
| `0x05C` | 4 | `s_feature_compat` | Compatible feature 집합 |
| `0x060` | 4 | `s_feature_incompat` | Incompatible feature 집합 |
| `0x064` | 4 | `s_feature_ro_compat` | Read-only compatible feature 집합 |
| `0x068` | 16 | `s_uuid[16]` | 볼륨의 128비트 UUID |
| `0x078` | 16 | `s_volume_name[16]` | 볼륨 이름 |
| `0x088` | 64 | `s_last_mounted[64]` | 마지막으로 mount된 디렉터리 |
| `0x0C8` | 4 | `s_algorithm_usage_bitmap` | 압축용 |
| `0x0CC` | 1 | `s_prealloc_blocks` | 미리 할당을 시도할 블록 수 |
| `0x0CD` | 1 | `s_prealloc_dir_blocks` | 디렉터리에 미리 할당할 블록 수. 위 필드와 함께 `EXT4_FEATURE_COMPAT_DIR_PREALLOC`이 켜져 있을 때만 쓰는 성능 힌트다. |
| `0x0CE` | 2 | `s_reserved_gdt_blocks` | 온라인 확장을 위해 예약한 GDT 블록 수 |

Feature 집합이 셋으로 나뉜 것은 **모르는 feature를 만났을 때의 처리**가 다르기 때문이다. 커널이 모르는 비트가 incompatible 집합에 있으면 mount를 거부해야 한다. Read-only compatible 집합에 있으면 읽기 전용으로는 mount할 수 있고 읽기·쓰기 mount만 거부한다(5.4.214의 `ext4_feature_set_ok()`). Compatible 집합의 모르는 비트는 mount를 막지 않는다. 검사 도구인 `e2fsck`는 더 엄격해서 compatible이든 incompatible이든 모르는 feature가 있으면 중단하고 건드리지 않는다.

**Journal과 디렉터리 hash (`0x0D0~0x14F`).** Journal 관련 필드는 `EXT4_FEATURE_COMPAT_HAS_JOURNAL`이 켜져 있을 때 유효하다.

| Offset | 크기 | 필드 | 내용 |
|---|---:|---|---|
| `0x0D0` | 16 | `s_journal_uuid[16]` | Journal superblock의 UUID |
| `0x0E0` | 4 | `s_journal_inum` | Journal 파일의 inode 번호 |
| `0x0E4` | 4 | `s_journal_dev` | Journal 파일의 장치 번호 (외부 journal일 때) |
| `0x0E8` | 4 | `s_last_orphan` | 삭제할 inode 목록의 시작 |
| `0x0EC` | 16 | `s_hash_seed[4]` | HTREE hash seed |
| `0x0FC` | 1 | `s_def_hash_version` | 기본으로 쓸 hash 버전 |
| `0x0FD` | 1 | `s_jnl_backup_type` | `s_jnl_blocks`에 무엇을 백업했는지 |
| `0x0FE` | 2 | `s_desc_size` | Group descriptor 한 개의 크기 |
| `0x100` | 4 | `s_default_mount_opts` | 기본 mount 옵션 |
| `0x104` | 4 | `s_first_meta_bg` | 첫 metablock block group |
| `0x108` | 4 | `s_mkfs_time` | 파일시스템을 만든 시각 |
| `0x10C` | 68 | `s_jnl_blocks[17]` | Journal inode의 백업 |

**64비트 확장, 부가 기능, 오류 기록 (`0x150~0x1FF`).** `_hi` 필드는 64bit feature가 켜져 있을 때 유효하다. 소스의 주석은 이 조건을 `EXT4_FEATURE_COMPAT_64BIT`라고 적지만 실제 flag 이름은 `EXT4_FEATURE_INCOMPAT_64BIT`(`0x0080`)다.

| Offset | 크기 | 필드 | 내용 |
|---|---:|---|---|
| `0x150` | 4 | `s_blocks_count_hi` | 전체 블록 수의 상위 32비트 |
| `0x154` | 4 | `s_r_blocks_count_hi` | 예약 블록 수의 상위 32비트 |
| `0x158` | 4 | `s_free_blocks_count_hi` | 빈 블록 수의 상위 32비트 |
| `0x15C` | 2 | `s_min_extra_isize` | 모든 inode가 최소한 갖는 추가 바이트 수 |
| `0x15E` | 2 | `s_want_extra_isize` | 새 inode가 확보하려는 추가 바이트 수 |
| `0x160` | 4 | `s_flags` | 그 밖의 flag |
| `0x164` | 2 | `s_raid_stride` | RAID stride |
| `0x166` | 2 | `s_mmp_update_interval` | MMP 검사에서 기다리는 초 |
| `0x168` | 8 | `s_mmp_block` | Multi-mount protection용 블록 |
| `0x170` | 4 | `s_raid_stripe_width` | 모든 데이터 디스크에 걸친 블록 수 (N × stride) |
| `0x174` | 1 | `s_log_groups_per_flex` | Flex group의 크기 = `2^값` 그룹 |
| `0x175` | 1 | `s_checksum_type` | Metadata checksum 알고리즘. 1 = CRC32C |
| `0x176` | 1 | `s_encryption_level` | 암호화의 버전 수준 |
| `0x177` | 1 | `s_reserved_pad` | 다음 필드를 32비트 경계에 맞추는 padding |
| `0x178` | 8 | `s_kbytes_written` | 지금까지 쓴 양 (KiB) |
| `0x180` | 4 | `s_snapshot_inum` | 활성 snapshot의 inode 번호 |
| `0x184` | 4 | `s_snapshot_id` | 활성 snapshot의 순차 ID |
| `0x188` | 8 | `s_snapshot_r_blocks_count` | 활성 snapshot이 앞으로 쓸 예약 블록 수 |
| `0x190` | 4 | `s_snapshot_list` | 디스크의 snapshot 목록 head의 inode 번호 |
| `0x194` | 4 | `s_error_count` | 파일시스템 오류 횟수 |
| `0x198` | 4 | `s_first_error_time` | 첫 오류가 난 시각 |
| `0x19C` | 4 | `s_first_error_ino` | 첫 오류와 관련된 inode |
| `0x1A0` | 8 | `s_first_error_block` | 첫 오류와 관련된 블록 |
| `0x1A8` | 32 | `s_first_error_func[32]` | 첫 오류가 난 함수의 이름 |
| `0x1C8` | 4 | `s_first_error_line` | 첫 오류가 난 줄 번호 |
| `0x1CC` | 4 | `s_last_error_time` | 가장 최근 오류의 시각 |
| `0x1D0` | 4 | `s_last_error_ino` | 가장 최근 오류와 관련된 inode |
| `0x1D4` | 4 | `s_last_error_line` | 가장 최근 오류가 난 줄 번호 |
| `0x1D8` | 8 | `s_last_error_block` | 가장 최근 오류와 관련된 블록 |
| `0x1E0` | 32 | `s_last_error_func[32]` | 가장 최근 오류가 난 함수의 이름 |

소스에는 이 오류 기록 구간의 경계를 나타내는 매크로가 있다. `EXT4_S_ERR_START`는 `s_error_count`의 offset(`0x194`), `EXT4_S_ERR_END`는 바로 다음 필드인 `s_mount_opts`의 offset(`0x200`)이다.

**Mount 옵션부터 checksum까지 (`0x200~0x3FF`).**

| Offset | 크기 | 필드 | 내용 |
|---|---:|---|---|
| `0x200` | 64 | `s_mount_opts[64]` | Mount 옵션 문자열 (ASCII) |
| `0x240` | 4 | `s_usr_quota_inum` | User quota를 추적하는 inode |
| `0x244` | 4 | `s_grp_quota_inum` | Group quota를 추적하는 inode |
| `0x248` | 4 | `s_overhead_clusters` | 파일시스템의 overhead 블록(cluster) 수 |
| `0x24C` | 8 | `s_backup_bgs[2]` | `sparse_super2`에서 백업 superblock이 있는 그룹 두 개 |
| `0x254` | 4 | `s_encrypt_algos[4]` | 쓰고 있는 암호화 알고리즘 |
| `0x258` | 16 | `s_encrypt_pw_salt[16]` | string2key 알고리즘에 쓰는 salt |
| `0x268` | 4 | `s_lpf_ino` | lost+found의 inode 번호 |
| `0x26C` | 4 | `s_prj_quota_inum` | Project quota를 추적하는 inode |
| `0x270` | 4 | `s_checksum_seed` | `csum_seed`가 켜져 있을 때의 `crc32c(uuid)` |
| `0x274` | 1 | `s_wtime_hi` | `s_wtime`의 상위 8비트 |
| `0x275` | 1 | `s_mtime_hi` | `s_mtime`의 상위 8비트 |
| `0x276` | 1 | `s_mkfs_time_hi` | `s_mkfs_time`의 상위 8비트 |
| `0x277` | 1 | `s_lastcheck_hi` | `s_lastcheck`의 상위 8비트 |
| `0x278` | 1 | `s_first_error_time_hi` | `s_first_error_time`의 상위 8비트 |
| `0x279` | 1 | `s_last_error_time_hi` | `s_last_error_time`의 상위 8비트 |
| `0x27A` | 2 | `s_pad[2]` | Padding |
| `0x27C` | 2 | `s_encoding` | 파일 이름의 문자 인코딩 |
| `0x27E` | 2 | `s_encoding_flags` | 파일 이름 인코딩 flag |
| `0x280` | 380 | `s_reserved[95]` | 블록 끝까지의 padding |
| `0x3FC` | 4 | `s_checksum` | `crc32c(superblock)` |

1,024바이트 가운데 380바이트가 아직 쓰지 않는 `s_reserved`다. 형식에 필드를 추가할 때 이 자리를 줄여 쓰므로 `s_checksum`은 언제나 마지막 4바이트에 남는다.

### Little-endian으로 읽기

ext4는 여러 바이트로 된 필드를 **little-endian**으로 저장한다. 값의 가장 낮은 자리 바이트(LSB)가 가장 낮은 주소에 온다. hexdump는 낮은 주소를 왼편에 출력하므로 **필드의 바이트를 오른편부터 거꾸로 읽어야** 값이 된다. 덤프의 한 칸은 1바이트이고 16진수 두 자리(`0x00~0xFF`)다.

```text
디스크에 놓인 순서      00   e3   01   00         낮은 주소 → 높은 주소
값으로 읽는 순서        00   01   e3   00         0x0001E300 = 123,648
```

Superblock의 첫 필드로 해 보면 다음과 같다. `s_inodes_count`는 `__le32`, 4바이트다.

```text
주소        0x400   0x401   0x402   0x403
바이트       00      00      02      00
            LSB                     MSB

값 = 0x00020000 = 131,072        파일시스템의 전체 inode 수
```

`s_uuid[16]`처럼 1바이트짜리의 배열과 `__u8` 필드는 뒤집지 않고 주소 순서대로 읽는다. 뒤집는 단위는 필드 하나이지 줄 전체가 아니다. 커널 코드도 디스크에서 온 값을 그대로 쓰지 않고 `le32_to_cpu()`, `le16_to_cpu()`를 거쳐 읽는다.

> [!NOTE]
> ext4의 on-disk 필드는 모두 little-endian이지만 journal(jbd2)의 필드는 big-endian으로 기록된다([ext4 High Level Design](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/overview.html)). Journal 영역의 덤프를 읽을 때는 바이트를 뒤집지 않는다.

### 블록 0 덤프 해독

장치의 첫 블록을 읽어 16진수로 출력한다. `dd`는 `if=`로 준 장치에서 4,096바이트짜리 블록 하나를 읽기만 하고, `hexdump -C`는 offset, 바이트 16개, 같은 바이트의 문자 표현을 한 줄로 출력한다. 내용이 같은 줄이 이어지면 `*` 한 줄로 줄여 보여 준다([hexdump(1)](https://man7.org/linux/man-pages/man1/hexdump.1.html)).

```bash
sudo dd if=/dev/<장치> bs=4096 count=1 | hexdump -C
```

```text
00000000  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00000400  00 00 02 00 00 00 08 00  66 66 00 00 d4 99 07 00  |........ff......|
00000410  f5 ff 01 00 00 00 00 00  02 00 00 00 02 00 00 00  |................|
00000420  00 80 00 00 00 80 00 00  00 20 00 00 00 00 00 00  |......... ......|
00000430  f2 30 ce 6a 00 00 ff ff  53 ef 01 00 01 00 00 00  |.0.j....S.......|
00000440  f2 30 ce 6a 00 00 00 00  00 00 00 00 01 00 00 00  |.0.j............|
00000450  00 00 00 00 0b 00 00 00  00 01 00 00 3c 00 00 00  |............<...|
00000460  c2 02 00 00 6b 04 00 00  39 c9 ce b4 df 9c 43 fb  |....k...9.....C.|
00000470  9f f5 3b d8 81 d4 33 30  00 00 00 00 00 00 00 00  |..;...30........|
00000480  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
000004c0  00 00 00 00 00 00 00 00  00 00 00 00 00 00 ff 00  |................|
000004d0  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
000004e0  08 00 00 00 00 00 00 00  00 00 00 00 63 68 82 78  |............ch.x|
000004f0  10 35 49 46 bc 6f bd 9e  9a b1 52 51 01 01 40 00  |.5IF.o....RQ..@.|
00000500  0c 00 00 00 00 00 00 00  f2 30 ce 6a 0a f3 01 00  |.........0.j....|
00000510  04 00 00 00 00 00 00 00  00 00 00 00 00 40 00 00  |.............@..|
00000520  00 00 04 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000530  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000540  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 04  |................|
00000550  00 00 00 00 00 00 00 00  00 00 00 00 20 00 20 00  |............ . .|
00000560  01 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000570  00 00 00 00 04 01 00 00  15 04 00 00 00 00 00 00  |................|
00000580  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00000640  00 00 00 00 00 00 00 00  26 66 00 00 00 00 00 00  |........&f......|
00000650  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
000007f0  00 00 00 00 00 00 00 00  00 00 00 00 54 0c 53 bd  |............T.S.|
00000800  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00001000
```

먼저 큰 구획이 [앞의 그림](#담는-내용과-위치)과 같은지 본다. `0x000~0x3FF`의 1,024바이트는 전부 0인 padding이다. Superblock은 `0x400`에서 시작해 `0x7FF`에서 끝난다. `0x800~0xFFF`의 2,048바이트는 블록 0의 쓰지 않는 나머지다.

덤프의 주소는 블록 0의 처음부터 센 것이므로 **superblock 안의 offset은 주소에서 `0x400`을 뺀 값**이다.

| 덤프 주소 | Offset | 필드 | 바이트 | 값 | 의미 |
|---|---|---|---|---|---|
| `0x400` | `0x000` | `s_inodes_count` | `00 00 02 00` | `0x00020000` = 131,072 | 전체 inode 수 |
| `0x404` | `0x004` | `s_blocks_count_lo` | `00 00 08 00` | `0x00080000` = 524,288 | 전체 블록 수 |
| `0x408` | `0x008` | `s_r_blocks_count_lo` | `66 66 00 00` | `0x00006666` = 26,214 | 예약 블록 수 (5%) |
| `0x40C` | `0x00C` | `s_free_blocks_count_lo` | `d4 99 07 00` | `0x000799D4` = 498,132 | 빈 블록 수 |
| `0x410` | `0x010` | `s_free_inodes_count` | `f5 ff 01 00` | `0x0001FFF5` = 131,061 | 빈 inode 수 |
| `0x414` | `0x014` | `s_first_data_block` | `00 00 00 00` | 0 | 첫 데이터 블록 |
| `0x418` | `0x018` | `s_log_block_size` | `02 00 00 00` | 2 | 블록 크기 `1,024 << 2` = 4,096B |
| `0x420` | `0x020` | `s_blocks_per_group` | `00 80 00 00` | `0x00008000` = 32,768 | 그룹당 블록 수 |
| `0x428` | `0x028` | `s_inodes_per_group` | `00 20 00 00` | `0x00002000` = 8,192 | 그룹당 inode 수 |
| `0x438` | `0x038` | `s_magic` | `53 ef` | `0xEF53` | Magic number |
| `0x454` | `0x054` | `s_first_ino` | `0b 00 00 00` | 11 | 예약되지 않은 첫 inode |
| `0x458` | `0x058` | `s_inode_size` | `00 01` | `0x0100` = 256 | Inode 크기 256B |
| `0x468` | `0x068` | `s_uuid` | `39 c9 … 33 30` | 16바이트 그대로 | 볼륨 UUID (`0x468~0x477`) |
| `0x4CE` | `0x0CE` | `s_reserved_gdt_blocks` | `ff 00` | `0x00FF` = 255 | Reserved GDT 블록 (블록 2~256) |
| `0x4E0` | `0x0E0` | `s_journal_inum` | `08 00 00 00` | 8 | Journal의 inode 번호 |
| `0x4FE` | `0x0FE` | `s_desc_size` | `40 00` | `0x0040` = 64 | Group descriptor 크기 64B |
| `0x574` | `0x174` | `s_log_groups_per_flex` | `04` | 4 | Flex group = `2^4` = 16그룹 |
| `0x575` | `0x175` | `s_checksum_type` | `01` | 1 | CRC32C |
| `0x7FC` | `0x3FC` | `s_checksum` | `54 0c 53 bd` | `0xBD530C54` | Superblock checksum |

[2절](#2-디스크-레이아웃-2gib-예제)에서 계산한 값이 전부 여기에 적혀 있다. 숫자끼리도 맞춰 볼 수 있다.

- **전체 수.** 131,072 = 16 × 8,192, 524,288 = 16 × 32,768. 그룹 수 16은 superblock에 따로 저장되지 않고 전체 블록 수와 그룹당 블록 수로 계산한다.
- **예약 블록.** 524,288의 5%는 26,214.4이고 저장된 값은 26,214다. 관리자 몫으로 남겨 두는 비율의 `mke2fs` 기본값이 5%다.
- **빈 inode.** 131,072 - 131,061 = 11. 이미 쓰이는 inode가 11개라는 뜻이고, [뒤의 inode bitmap](#가리킨-곳-확인-블록-273의-inode-bitmap)에서 그 11개를 확인한다.
- **빈 블록.** 524,288 - 498,132 = 26,156블록이 쓰이고 있다. Group 0의 8,487블록, 백업이 있는 다섯 그룹의 257 × 5 = 1,285블록, journal의 16,384블록을 더하면 26,156이다.
- **Journal.** `s_journal_inum`이 8이므로 journal은 장치 안의 inode 8번 파일이다. 그 위치는 [뒤에서](#extent-tree-root-읽어-보기) 이 덤프만으로 찾아본다.

표에 넣지 않은 바이트도 같은 방법으로 읽힌다. Feature 세 필드를 5.4.214 `ext4.h`의 flag 값으로 풀면 이 글에 나온 기능들이 켜져 있음을 볼 수 있다.

| 필드 | 값 | 켜진 flag |
|---|---|---|
| `s_feature_compat` | `0x0000003C` | `HAS_JOURNAL`(`0x04`), `EXT_ATTR`(`0x08`), `RESIZE_INODE`(`0x10`), `DIR_INDEX`(`0x20`) |
| `s_feature_incompat` | `0x000002C2` | `FILETYPE`(`0x02`), `EXTENTS`(`0x40`), `64BIT`(`0x80`), `FLEX_BG`(`0x200`) |
| `s_feature_ro_compat` | `0x0000046B` | `SPARSE_SUPER`(`0x01`), `LARGE_FILE`(`0x02`), `HUGE_FILE`(`0x08`), `DIR_NLINK`(`0x20`), `EXTRA_ISIZE`(`0x40`), `METADATA_CSUM`(`0x400`) |

`FLEX_BG`가 flex group, `SPARSE_SUPER`가 백업의 배치, `METADATA_CSUM`이 checksum, `RESIZE_INODE`가 reserved GDT 블록, `64BIT`가 64바이트 group descriptor에 해당한다. 또 `0x434`의 `s_mnt_count`와 `0x42C`의 `s_mtime`이 0이고 `0x43A`의 `s_state`가 1(정상적으로 unmount된 상태)이므로, 이 덤프는 포맷한 뒤 한 번도 mount하지 않은 파일시스템의 것으로 읽힌다.

## 4. Block group descriptor

### GDT와 struct ext4_group_desc

**Group Descriptor Table(GDT)** 은 파일시스템의 block group마다 하나씩 있는 **block group descriptor**의 배열이다. Descriptor 하나는 그 그룹에 대해 세 가지를 저장한다.

- **위치.** 그 그룹의 block bitmap, inode bitmap, inode table이 시작하는 블록 번호
- **개수.** 그 그룹의 빈 블록 수, 빈 inode 수, 디렉터리 수, 아직 쓰지 않은 inode 수
- **Checksum과 flag.** 메타데이터 checksum과 그룹의 상태 flag

Primary GDT는 primary superblock 바로 다음에 온다. 예제에서는 descriptor가 16개이고 하나가 64바이트이므로 `16 × 64B = 1,024B`, 블록 1 한 장이면 되고 그 블록의 나머지 3KiB는 쓰지 않는다. 4KiB 블록 한 장에는 descriptor가 64개까지 들어간다.

```text
블록 1 (GDT)
+-----+-----+-----+-----+--   --+------+--------------------------------+
| BG0 | BG1 | BG2 | BG3 |  ...  | BG15 | 쓰지 않음 (3KiB)               |
+-----+-----+-----+-----+--   --+------+--------------------------------+
  64B씩 16개 = 1,024B
```

[Flex group](#flex-group-메타데이터를-한곳에-모은다)에서 bitmap과 inode table이 자기 그룹 밖에 놓일 수 있는 것은 이 descriptor 덕분이다. 위치를 그룹 안의 고정된 자리로 약속하지 않고 **블록 번호로 적어 두기** 때문에 어디에 놓아도 찾을 수 있다. 위치가 고정된 것은 superblock과 GDT뿐이다.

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
        __le16  bg_free_inodes_count_hi; /* Free inodes count MSB */
        __le16  bg_used_dirs_count_hi;   /* Directories count MSB */
        __le16  bg_itable_unused_hi;     /* Unused inodes count MSB */
        __le32  bg_exclude_bitmap_hi;    /* Exclude bitmap block MSB */
        __le16  bg_block_bitmap_csum_hi; /* crc32c(s_uuid+grp_num+bbitmap) BE */
        __le16  bg_inode_bitmap_csum_hi; /* crc32c(s_uuid+grp_num+ibitmap) BE */
        __u32   bg_reserved;
};
```

`bg_checksum`의 주석은 crc16이라고 적혀 있지만 `metadata_csum`이 켜진 파일시스템에서는 CRC32C를 계산해 하위 16비트만 저장한다(5.4.214 `ext4_group_desc_csum()`). 예제가 그 경우다.

### lo와 hi: 64비트 값을 둘로 나눈다

구조체는 앞 32바이트(`0x00~0x1F`)와 뒤 32바이트(`0x20~0x3F`)의 두 절반으로 되어 있고, 대부분의 값이 `_lo`와 `_hi` 두 필드로 나뉘어 한 절반에 하나씩 들어 있다. `lo`는 low, `hi`는 high다.

| 값 | lo (offset, 크기) | hi (offset, 크기) | 합친 폭 |
|---|---|---|---:|
| Block bitmap의 블록 번호 | `0x00`, 4B | `0x20`, 4B | 64비트 |
| Inode bitmap의 블록 번호 | `0x04`, 4B | `0x24`, 4B | 64비트 |
| Inode table의 시작 블록 번호 | `0x08`, 4B | `0x28`, 4B | 64비트 |
| 빈 블록 수 | `0x0C`, 2B | `0x2C`, 2B | 32비트 |
| 빈 inode 수 | `0x0E`, 2B | `0x2E`, 2B | 32비트 |
| 디렉터리 수 | `0x10`, 2B | `0x30`, 2B | 32비트 |
| Flag (`bg_flags`) | `0x12`, 2B | 없음 | 16비트 |
| Exclude bitmap의 블록 번호 (snapshot용) | `0x14`, 4B | `0x34`, 4B | 64비트 |
| Block bitmap의 checksum | `0x18`, 2B | `0x38`, 2B | 32비트 |
| Inode bitmap의 checksum | `0x1A`, 2B | `0x3A`, 2B | 32비트 |
| 쓰지 않은 inode 수 (`bg_itable_unused`) | `0x1C`, 2B | `0x32`, 2B | 32비트 |
| Descriptor의 checksum (`bg_checksum`) | `0x1E`, 2B | 없음 | 16비트 |
| 예약 (`bg_reserved`) | 없음 | `0x3C`, 4B | |

값은 두 조각을 이어 붙여 얻는다. 4바이트 필드는 `lo | (hi << 32)`, 2바이트 필드는 `lo | (hi << 16)`이다.

```c
/* 5.4.214 fs/ext4/super.c */
ext4_fsblk_t ext4_block_bitmap(struct super_block *sb,
                               struct ext4_group_desc *bg)
{
        return le32_to_cpu(bg->bg_block_bitmap_lo) |
                (EXT4_DESC_SIZE(sb) >= EXT4_MIN_DESC_SIZE_64BIT ?
                 (ext4_fsblk_t)le32_to_cpu(bg->bg_block_bitmap_hi) << 32 : 0);
}

__u32 ext4_free_group_clusters(struct super_block *sb,
                               struct ext4_group_desc *bg)
{
        return le16_to_cpu(bg->bg_free_blocks_count_lo) |
                (EXT4_DESC_SIZE(sb) >= EXT4_MIN_DESC_SIZE_64BIT ?
                 (__u32)le16_to_cpu(bg->bg_free_blocks_count_hi) << 16 : 0);
}
```

코드의 조건이 보여 주듯 **뒤 절반은 64bit feature가 켜져 있을 때만 존재한다.** ext2·ext3와 64bit를 켜지 않은 ext4의 descriptor는 `bg_checksum`에서 끝나는 32바이트였다. 블록 번호가 32비트이면 4KiB 블록으로 `2^32 × 4KiB = 16TiB`까지만 가리킬 수 있다. 이 한계를 넘기려고 폭을 늘리되, 원래의 32바이트는 건드리지 않고 상위 비트만 뒤에 덧붙인 것이 지금의 배치다. Descriptor 크기는 superblock의 `s_desc_size`에 적혀 있고 예제에서는 64다.

같은 방식이 superblock의 `s_blocks_count_lo`·`s_blocks_count_hi`, inode의 `i_size_lo`·`i_size_high`에도 쓰인다. 2GiB짜리 예제에서는 위치와 개수가 모두 lo에 들어가므로 그 hi 필드가 전부 0이다. 0이 아닌 hi는 bitmap checksum뿐인데, 이것은 32비트 checksum의 상위 절반이라 파일시스템 크기와 관계가 없다.

### BG 0의 descriptor 해독

블록 1은 장치의 `0x1000`번지에서 시작하고, group `n`의 descriptor는 `0x1000 + n × 0x40`에 있다. 첫 64바이트가 group 0의 것이다.

```text
00001000  01 01 00 00 11 01 00 00  21 01 00 00 d9 5e f5 1f
00001010  02 00 00 00 00 00 00 00  4c c8 f7 27 f5 1f 2a 50
00001020  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00
00001030  00 00 00 00 00 00 00 00  c1 52 5a c8 00 00 00 00
```

| 주소 | 필드 | 바이트 | 값 | 맞춰 볼 것 |
|---|---|---|---|---|
| `0x1000` | `bg_block_bitmap_lo` | `01 01 00 00` | `0x0101` = 257 | Group 0의 block bitmap은 블록 257 |
| `0x1004` | `bg_inode_bitmap_lo` | `11 01 00 00` | `0x0111` = 273 | Group 0의 inode bitmap은 블록 273 |
| `0x1008` | `bg_inode_table_lo` | `21 01 00 00` | `0x0121` = 289 | Inode table은 289~800의 512블록 |
| `0x100C` | `bg_free_blocks_count_lo` | `d9 5e` | `0x5ED9` = 24,281 | 32,768 - 8,487 (블록 0~8486 사용) |
| `0x100E` | `bg_free_inodes_count_lo` | `f5 1f` | `0x1FF5` = 8,181 | 8,192 - 11 |
| `0x1010` | `bg_used_dirs_count_lo` | `02 00` | 2 | `/`(inode 2)와 lost+found(inode 11) |
| `0x1012` | `bg_flags` | `00 00` | `0x0000` | 초기화되지 않은 것이 없다 |
| `0x1018` | `bg_block_bitmap_csum_lo` | `4c c8` | `0xC84C` | hi `0x52C1`(`0x1038`)과 합쳐 32비트 |
| `0x101A` | `bg_inode_bitmap_csum_lo` | `f7 27` | `0x27F7` | hi `0xC85A`(`0x103A`)과 합쳐 32비트 |
| `0x101C` | `bg_itable_unused_lo` | `f5 1f` | `0x1FF5` = 8,181 | Inode table에서 아직 쓴 적 없는 칸 |
| `0x101E` | `bg_checksum` | `2a 50` | `0x502A` | Descriptor의 checksum |

표에 없는 `0x1014`의 `bg_exclude_bitmap_lo`와 `0x1020~0x1037`의 hi 필드는 모두 0이다. Block bitmap의 위치를 64비트로 쓰면 `0x0000000000000101`, 블록 257이다.

[2절의 그림](#block-group-0과-나머지-그룹)에서 257, 273, 289라는 경계를 그렸는데, 그 숫자를 커널에 알려 주는 곳이 이 descriptor다. 커널은 "bitmap은 superblock 몇 칸 뒤"라고 가정하지 않고 여기 적힌 블록 번호를 읽어 찾아간다.

### 16개 descriptor 비교

블록 1의 1,024바이트를 64바이트씩 끊어 같은 방법으로 풀면 16그룹의 descriptor가 나온다. Group 1과 group 8의 바이트는 다음과 같다.

```text
00001040  02 01 00 00 12 01 00 00  21 03 00 00 ff 7e 00 20     BG 1
00001050  00 00 03 00 00 00 00 00  00 00 00 00 00 20 93 8d
00001060  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00
*
00001200  09 01 00 00 19 01 00 00  21 11 00 00 00 40 00 20     BG 8
00001210  00 00 01 00 00 00 00 00  cc 77 00 00 00 20 e4 e6
00001220  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00
00001230  00 00 00 00 00 00 00 00  b0 11 00 00 00 00 00 00
```

| BG | 주소 | Block bitmap | Inode bitmap | Inode table | 빈 블록 | 빈 inode | Flag | 비고 |
|---:|---|---:|---:|---:|---:|---:|---|---|
| 0 | `0x1000` | 257 | 273 | 289 | 24,281 | 8,181 | `0x0000` | Primary superblock + GDT, flex group의 메타데이터 |
| 1 | `0x1040` | 258 | 274 | 801 | 32,511 | 8,192 | `0x0003` | 백업 superblock + GDT |
| 2 | `0x1080` | 259 | 275 | 1,313 | 32,768 | 8,192 | `0x0003` | |
| 3 | `0x10C0` | 260 | 276 | 1,825 | 32,511 | 8,192 | `0x0003` | 백업 superblock + GDT |
| 4 | `0x1100` | 261 | 277 | 2,337 | 32,768 | 8,192 | `0x0003` | |
| 5 | `0x1140` | 262 | 278 | 2,849 | 32,511 | 8,192 | `0x0003` | 백업 superblock + GDT |
| 6 | `0x1180` | 263 | 279 | 3,361 | 32,768 | 8,192 | `0x0003` | |
| 7 | `0x11C0` | 264 | 280 | 3,873 | 32,511 | 8,192 | `0x0003` | 백업 superblock + GDT |
| 8 | `0x1200` | 265 | 281 | 4,385 | 16,384 | 8,192 | `0x0001` | Journal (16,384블록) |
| 9 | `0x1240` | 266 | 282 | 4,897 | 32,511 | 8,192 | `0x0003` | 백업 superblock + GDT |
| 10 | `0x1280` | 267 | 283 | 5,409 | 32,768 | 8,192 | `0x0003` | |
| 11 | `0x12C0` | 268 | 284 | 5,921 | 32,768 | 8,192 | `0x0003` | |
| 12 | `0x1300` | 269 | 285 | 6,433 | 32,768 | 8,192 | `0x0003` | |
| 13 | `0x1340` | 270 | 286 | 6,945 | 32,768 | 8,192 | `0x0003` | |
| 14 | `0x1380` | 271 | 287 | 7,457 | 32,768 | 8,192 | `0x0003` | |
| 15 | `0x13C0` | 272 | 288 | 7,969 | 32,768 | 8,192 | `0x0001` | 마지막 그룹 |

표에서 읽을 것은 다음과 같다.

- **위치의 규칙.** Block bitmap은 `257 + n`, inode bitmap은 `273 + n`, inode table은 `289 + 512 × n`이다. Group 15의 table은 7,969에서 시작해 8,480에서 끝나고, 이것이 inode table 영역 289~8480의 끝이다. [Flex group의 표](#flex-group-메타데이터를-한곳에-모은다)가 디스크에 그대로 적혀 있다.
- **빈 블록.** 아무것도 없는 그룹은 32,768, 백업이 있는 그룹은 32,768 - 257 = 32,511이다. Group 8은 16,384블록짜리 journal이 놓여 절반인 16,384만 남았다. Group 0은 앞에서 본 24,281이다.
- **빈 inode.** 쓰인 inode 11개가 모두 group 0에 있으므로 group 0만 8,181이고 나머지는 8,192다.
- **합계.** 빈 블록을 모두 더하면 `24,281 + 32,511 × 5 + 16,384 + 32,768 × 9 = 498,132`, 빈 inode는 `8,181 + 8,192 × 15 = 131,061`이다. Superblock의 `s_free_blocks_count_lo`, `s_free_inodes_count`와 같다. Superblock의 값은 그룹별 값의 합이다.

Flag의 비트는 5.4.214 `ext4.h`에서 `EXT4_BG_INODE_UNINIT`(`0x0001`, inode table과 inode bitmap을 아직 쓰지 않음)과 `EXT4_BG_BLOCK_UNINIT`(`0x0002`, block bitmap을 아직 쓰지 않음)이다. `0x0003`인 그룹은 둘 다 켜져 있다. `mkfs`가 이 그룹들의 bitmap 블록을 실제로 써넣지 않았고, 커널이 그 그룹을 처음 쓸 때 내용을 계산해 만든다는 뜻이다. 포맷 시간을 줄이기 위한 장치다([Lazy Block Group Initialization](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/overview.html#lazy-block-group-initialization)). 덤프에서도 이 그룹들은 bitmap checksum 자리가 0이다.

- Group 0은 `0x0000`이다. 메타데이터와 inode 11개가 이미 있으므로 두 bitmap이 모두 써져 있다.
- Group 8은 `0x0001`이다. Journal 16,384블록을 "사용 중"으로 표시해야 하므로 block bitmap은 써져 있고, inode는 하나도 쓰지 않았다.
- Group 15도 `0x0001`이다. `mke2fs`는 마지막 그룹에는 `BLOCK_UNINIT`을 켜지 않는다([`lib/ext2fs/initialize.c`](https://github.com/tytso/e2fsprogs/blob/v1.47.0/lib/ext2fs/initialize.c)).

### 가리킨 곳 확인: 블록 273의 inode bitmap

Group 0의 descriptor는 inode bitmap이 블록 273에 있다고 했다. 그 블록을 읽어 본다. `skip=273`은 앞의 273블록을 건너뛰라는 뜻이고, 출력의 주소는 읽기 시작한 블록의 처음부터 다시 센다.

```bash
sudo dd if=/dev/<장치> bs=4096 skip=273 count=1 | hexdump -C
```

```text
00000000  ff 07 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000010  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00000400  ff ff ff ff ff ff ff ff  ff ff ff ff ff ff ff ff  |................|
*
00001000
```

[Inode bitmap](#inode-bitmap)에서 계산한 구획 그대로다. `0x000~0x3FF`의 1,024바이트가 inode 8,192개의 bitmap이고(8,192 ÷ 8 = 1,024), `0x400~0xFFF`의 3,072바이트는 절대 할당되지 않도록 전부 `ff`로 채운 padding이다. 블록의 1KiB만 쓰고 3KiB는 쓰지 않는 셈이다.

Bitmap에서 0이 아닌 것은 처음 두 바이트 `ff 07`뿐이다. 규칙은 **`k`번 비트가 1이면 inode `k + 1`이 사용 중**이라는 것이다. Inode 번호가 1부터 시작하므로 하나씩 어긋난다. `k`번 비트는 `k ÷ 8`번째 바이트의, 낮은 자리부터 센 `k % 8`번째 비트다. 두 바이트를 16비트 little-endian 값으로 읽으면 `0x07FF`가 되고, 이 값의 `k`번 비트가 곧 bitmap의 `k`번 비트다.

```text
디스크       ff (0x000)   07 (0x001)
값           0x07FF

bit     15  14  13  12  11 | 10   9   8 |  7   6   5   4   3   2   1   0
         0   0   0   0   0 |  1   1   1 |  1   1   1   1   1   1   1   1
inode   16  15  14  13  12 | 11  10   9 |  8   7   6   5   4   3   2   1
                             바이트 07    바이트 ff
```

비트 0~10이 1이므로 inode 1~11이 사용 중이고 나머지 8,181개가 비어 있다. Descriptor의 `bg_free_inodes_count_lo`와 같은 수다. 이 11개는 다음과 같다.

| bit | inode | 용도 |
|---:|---:|---|
| 0 | 1 | Bad blocks 목록 |
| 1 | 2 | 루트 디렉터리 `/` |
| 2 | 3 | User quota |
| 3 | 4 | Group quota |
| 4 | 5 | Boot loader |
| 5 | 6 | Undelete directory |
| 6 | 7 | Resize inode (reserved GDT 블록을 관리) |
| 7 | 8 | Journal |
| 8 | 9 | 예약 |
| 9 | 10 | 예약 |
| 10 | 11 | lost+found 디렉터리 |

정확히 구분하면 ext4가 특별한 용도로 **예약한 inode는 1~10**이고, superblock의 `s_first_ino`가 가리키는 11번이 예약되지 않은 첫 inode다([Special inodes](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/overview.html#special-inodes)). `mkfs`가 lost+found 디렉터리를 만들면서 그 11번을 이미 썼기 때문에 사용 중인 inode가 11개가 된 것이다. Group 0에서 다음에 줄 수 있는 가장 낮은 번호는 12번(비트 11)이고, 새 파일이 그 번호를 받으면 bitmap의 둘째 바이트는 `07`에서 `0f`로 바뀐다.

Descriptor의 디렉터리 수 2도 여기서 설명된다. 11개 가운데 디렉터리는 2번(`/`)과 11번(lost+found)이다.

## 5. 메모리의 구조와 디스크의 구조

[1절](#in-memory-구조와-on-disk-구조)에서 구분한 두 종류의 구조를 메타데이터별로 짝지으면 다음과 같다. 모양이 세 가지로 갈린다.

| 메타데이터 | On-disk | In-memory | 관계 |
|---|---|---|---|
| Superblock | `struct ext4_super_block` | `struct super_block` → `struct ext4_sb_info` | 별도 구조체에 필요한 값을 옮기고, 원본 버퍼도 가리킨다. |
| Group descriptor | `struct ext4_group_desc` | 같은 `struct ext4_group_desc` | 읽어 온 블록 안의 구조체를 그대로 쓴다. |
| Block bitmap, inode bitmap | 4KiB 블록 | 그 블록을 담은 4KiB 페이지 | 형식이 같다. |
| Inode | `struct ext4_inode` | `struct ext4_inode_info` (안에 `struct inode`) | 필드마다 변환해 별도 구조체로 옮긴다. |

디스크의 블록을 읽으면 그 내용이 메모리의 4KiB 페이지에 올라오고, `struct buffer_head`의 `b_data`가 페이지 안의 그 데이터를 가리킨다. 아래에서 "버퍼"라고 부르는 것이 이것이다.

### Superblock: 세 구조체의 연결

Superblock에는 구조체가 셋 관여한다.

```text
메모리
  struct super_block                 VFS의 superblock. 파일시스템 종류와 무관
    s_blocksize_bits, s_blocksize, s_type, s_op, s_root, s_bdev
    s_fs_info ───► struct ext4_sb_info            ext4의 in-memory superblock
                     s_blocks_per_group, s_inodes_per_group, s_groups_count
                     s_inodes_per_block, s_inode_size
                     s_desc_size, s_desc_per_block, s_log_groups_per_flex
                     s_sbh ───► superblock이 든 블록의 buffer_head
                     s_es  ───► 버퍼(4KiB 페이지) 안의 struct ext4_super_block
─────────────────────────────────────────────────────────────── 읽기 / writeback
디스크
  블록 0의 0x400 ~ 0x7FF: struct ext4_super_block  ext4의 on-disk superblock
    s_inodes_count, s_blocks_count_lo, s_first_data_block, s_log_block_size
    s_blocks_per_group, s_inodes_per_group, s_inode_size, s_log_groups_per_flex
    ... s_last_mounted ... s_checksum
```

| 구조체 | 정의된 곳 (5.4.214) | 필드 | 내용 |
|---|---|---|---|
| `struct super_block` | `include/linux/fs.h` | `s_blocksize_bits`, `s_blocksize` | 블록 크기의 log2와 바이트 값 |
| | | `s_type` | 파일시스템의 종류 (`struct file_system_type`) |
| | | `s_op` | Superblock 연산의 함수 표 (`struct super_operations`) |
| | | `s_root` | 루트 디렉터리의 dentry |
| | | `s_bdev` | 파일시스템이 올라간 블록 장치 |
| | | `s_fs_info` | 파일시스템 전용 정보를 가리키는 `void *` |
| `struct ext4_sb_info` | `fs/ext4/ext4.h` | `s_blocks_per_group`, `s_inodes_per_group` | 그룹당 블록 수, inode 수 (예제: 32,768과 8,192) |
| | | `s_groups_count` | 그룹 수 (16) |
| | | `s_inodes_per_block`, `s_inode_size` | 블록당 inode 수와 inode 크기 (16과 256) |
| | | `s_desc_size`, `s_desc_per_block` | Descriptor 크기와 블록당 개수 (64와 64) |
| | | `s_log_groups_per_flex` | Flex group 크기의 log2 (4) |
| `struct ext4_super_block` | `fs/ext4/ext4.h` | [3절의 표](#struct-ext4_super_block의-필드) | 디스크에 놓이는 1,024바이트 |

VFS는 모든 파일시스템에 공통인 `struct super_block`만 알고, ext4만의 정보는 `s_fs_info`가 가리키는 `struct ext4_sb_info`에 있다. 마운트할 때 `ext4_fill_super()`가 이 연결을 만든다.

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

여기서 세 가지를 읽을 수 있다.

1. **`s_es`는 버퍼 안의 on-disk 구조를 직접 가리킨다.** 4KiB 블록 크기로 읽을 때는 블록 0을 읽고 `offset`이 1,024가 되어 `0x400`번지의 구조체를 가리킨다. 이 구조체의 필드는 디스크의 바이트 그대로(little-endian)다.
2. **자주 쓰는 값은 `ext4_sb_info`로 옮긴다.** `le32_to_cpu()`로 CPU의 바이트 순서로 바꿔 평범한 `unsigned long`에 넣는다. 이후의 코드는 매번 변환하지 않고 `sbi->s_inodes_per_group`을 쓴다.
3. **디스크에 없는 값도 있다.** `s_inodes_per_block`(4,096 ÷ 256 = 16)과 `s_desc_per_block`(4,096 ÷ 64 = 64)은 디스크의 값으로부터 계산한 것이다. In-memory 구조가 "디스크의 사본"이 아니라 "쓰기 편하게 만든 작업용 구조"라는 점이 드러난다.

반대 방향은 `ext4_commit_super()`다. 빈 블록·inode 수 같은 값을 `s_es`가 가리키는 구조체에 다시 써넣고, checksum을 새로 계산한 뒤, 그 버퍼를 dirty로 표시한다. Dirty가 된 버퍼가 저장장치에 써지면 디스크의 superblock이 갱신된다.

### Group descriptor와 bitmap: 블록을 그대로 쓴다

Group descriptor는 **on-disk와 in-memory에 같은 `struct ext4_group_desc`를 쓴다.** 따로 변환한 구조체를 만들지 않고, 읽어 온 GDT 블록의 버퍼 안에 있는 64바이트를 그대로 가리킨다. 4KiB 블록 한 장에 descriptor가 64개 있으므로 메모리의 4KiB 페이지 한 장에도 64개가 그대로 있다.

```c
/* 5.4.214 fs/ext4/balloc.c, ext4_get_group_desc() 발췌 */
group_desc = block_group >> EXT4_DESC_PER_BLOCK_BITS(sb);     /* 몇 번째 GDT 블록인가 */
offset = block_group & (EXT4_DESC_PER_BLOCK(sb) - 1);         /* 그 블록 안에서 몇 번째인가 */
bh_p = sbi_array_rcu_deref(sbi, s_group_desc, group_desc);
...
desc = (struct ext4_group_desc *)(
        (__u8 *)bh_p->b_data +
        offset * EXT4_DESC_SIZE(sb));
```

`sbi->s_group_desc`는 마운트할 때 읽어 둔 GDT 블록들의 `buffer_head` 배열이다. Group 5를 찾으면 `5 >> 6 = 0`번째 GDT 블록, 그 안의 `5 & 63 = 5`번째, 버퍼의 `5 × 64 = 320`(`0x140`)바이트 위치다. [덤프](#16개-descriptor-비교)에서 group 5의 주소가 `0x1000 + 0x140`이었던 것과 같은 계산이다. 구조체가 디스크의 것 그대로이므로 필드를 읽을 때마다 [`ext4_block_bitmap()`](#lo와-hi-64비트-값을-둘로-나눈다) 같은 함수가 `le32_to_cpu()`와 lo·hi 결합을 해 준다.

Bitmap도 마찬가지다. Block bitmap이든 inode bitmap이든 4KiB 블록 한 장을 메모리의 4KiB 페이지에 읽어 와 그 비트를 그대로 검사하고 고친다. 비트의 의미는 메모리와 디스크에서 같다.

| Bitmap | 비트 하나의 대상 | 0 | 1 |
|---|---|---|---|
| Block bitmap | 그룹의 블록 하나 | Free. 할당할 수 있다. | Allocated. 파일 데이터나 파일시스템 메타데이터에 배정됨 |
| Inode bitmap | 그룹 inode table의 칸 하나 | Free. 새 inode로 쓸 수 있다. | Allocated. 파일이나 디렉터리에 배정됨 |

블록을 할당하면 메모리의 페이지에서 비트를 1로 바꾸고 descriptor의 빈 블록 수를 줄인다(5.4.214 `ext4_mb_mark_diskspace_used()`). 두 버퍼 모두 바뀐 것으로 표시되어 나중에 디스크의 같은 블록으로 써진다.

> [!NOTE]
> Descriptor는 구조체를 공유하지만, 그룹에 대해 메모리에만 있는 정보가 없는 것은 아니다. 5.4.214의 `struct ext4_group_info`는 그룹의 빈 블록 수(`bb_free`), 크기별 빈 영역의 개수(`bb_counters[]`), lock(`alloc_sem`) 등을 가지며 디스크에 저장되지 않는다. 디스크에 남길 값은 on-disk 형식에, 실행 중에만 쓰는 값은 in-memory 구조에 둔다는 원칙은 여기서도 같다.

### Inode: ext4_inode와 ext4_inode_info

Inode에도 구조체가 셋이다.

```c
/* 5.4.214. 관련 필드만 발췌 */
struct inode {                          /* include/linux/fs.h: VFS inode */
        ...
        struct super_block      *i_sb;          /* 이 inode가 속한 superblock */
        struct address_space    *i_mapping;     /* page cache mapping */
        unsigned long           i_ino;          /* inode 번호 */
        ...
};

struct ext4_inode_info {                /* fs/ext4/ext4.h: ext4의 in-memory inode */
        __le32  i_data[15];                     /* extent tree root */
        ...
        struct inode vfs_inode;                 /* VFS inode를 안에 품는다 */
        ...
};

struct ext4_inode {                     /* fs/ext4/ext4.h: ext4의 on-disk inode */
        __le16  i_mode;                         /* 파일 종류와 권한 */
        ...
        __le32  i_size_lo;                      /* 파일 크기의 하위 32비트 */
        ...
        __le16  i_links_count;                  /* hard link 수 */
        __le32  i_blocks_lo;                    /* 할당된 블록 수 */
        __le32  i_flags;                        /* 파일 flag */
        ...
        __le32  i_block[EXT4_N_BLOCKS];         /* extent tree root */
        ...
};
```

Superblock에서는 VFS 구조체가 ext4 구조체를 포인터(`s_fs_info`)로 가리켰다. Inode에서는 반대로 **ext4 구조체가 VFS inode를 안에 품는다.** VFS는 `struct inode *`만 주고받고, ext4 코드는 `EXT4_I(inode)`로 그것을 품은 `ext4_inode_info`를 얻는다. 이 함수는 `container_of(inode, struct ext4_inode_info, vfs_inode)` 한 줄이다. `i_mapping`은 이 파일의 page cache를 가리키는 연결 고리로, [11주차](/posts/linux-systems-week11-address-space-and-xarray/#file-backed-page-다시-읽어-올-원본이-있다)의 file-backed page가 여기에 매달린다.

| On-disk (`struct ext4_inode`) | Offset, 크기 | 내용 | In-memory에서 |
|---|---|---|---|
| `i_mode` | `0x00`, 2B | 파일의 종류와 권한 | `inode->i_mode` |
| `i_size_lo`, `i_size_high` | `0x04`와 `0x6C`, 4B씩 | 파일 크기의 하위·상위 32비트 | `inode->i_size` 하나 |
| `i_links_count` | `0x1A`, 2B | Hard link 수 | VFS inode의 link 수 |
| `i_blocks_lo` | `0x1C`, 4B | 할당된 블록 수. 기본은 512바이트 단위로 센다. | `inode->i_blocks` |
| `i_flags` | `0x20`, 4B | 파일 flag | `ei->i_flags` |
| `i_block[15]` | `0x28`, 60B | Extent tree root | `ei->i_data[15]` |
| `l_i_checksum_lo`, `i_checksum_hi` | `0x7C`와 `0x82`, 2B씩 | Inode checksum | 없음. 쓸 때 계산한다. |
| 없음 | | | `i_state`, `i_lock`, `i_sb`, `i_mapping` 등 실행 중의 정보 |

읽을 때는 `__ext4_iget()`이 inode가 든 블록을 읽고 필드를 하나씩 변환해 옮긴다. 쓸 때는 `ext4_do_update_inode()`가 반대로 옮긴다.

```c
/* 5.4.214 fs/ext4/inode.c에서 한 줄씩 */
inode->i_mode = le16_to_cpu(raw_inode->i_mode);         /* __ext4_iget(): 디스크 → 메모리 */
raw_inode->i_mode = cpu_to_le16(inode->i_mode);         /* ext4_do_update_inode(): 메모리 → 디스크 */
```

`raw_inode`는 버퍼 안의 on-disk inode를 가리키는 포인터다. `ext4_do_update_inode()`는 값을 옮긴 뒤 checksum을 계산해 넣고(`ext4_inode_csum_set()`), 그 버퍼가 바뀌었음을 journal 계층에 알린다(`ext4_handle_dirty_metadata()`). 그 뒤에 버퍼가 저장장치로 써진다.

두 가지를 덧붙인다.

**256바이트와 160바이트.** Inode table의 한 칸, 즉 on-disk inode 레코드의 크기는 superblock의 `s_inode_size`인 256바이트다. 그런데 5.4.214의 `struct ext4_inode` 자체는 160바이트다. 원래의 128바이트에 추가 필드 32바이트를 더한 것이고, 덤프의 `s_min_extra_isize`와 `s_want_extra_isize`가 `0x20` = 32였던 것과 맞는다. 레코드의 나머지 96바이트는 extended attribute를 넣는 데 쓸 수 있다([Index Nodes](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/dynamic.html#inode-size)).

**Inode 하나를 고쳐도 블록 한 장이 써진다.** 저장장치와의 입출력은 블록 단위다. 4KiB 블록 한 장에 inode 16개가 들어 있으므로, 256바이트짜리 inode 하나만 바뀌어도 그것이 든 4KiB 블록 전체가 다시 써지고 이웃한 inode 15개의 바이트도 함께 나간다.

### Inode 번호에서 inode table의 위치까지

Inode 번호만 알면 그 inode가 디스크의 어디에 있는지 계산할 수 있다. Inode 번호는 1부터 시작하므로 먼저 1을 뺀다.

```text
group   = (ino - 1) ÷ 그룹당 inode 수          의 몫
index   = (ino - 1) ÷ 그룹당 inode 수          의 나머지
block   = (그 group의 inode table 시작 블록) + index ÷ 블록당 inode 수   의 몫
offset  = (index ÷ 블록당 inode 수 의 나머지) × inode 크기
```

5.4.214의 `__ext4_get_inode_loc()`이 하는 계산이 이것이고, inode table의 시작 블록은 group descriptor에서 읽는다. 예제의 값(그룹당 8,192개, 블록당 16개, 256바이트)을 넣으면 다음과 같다.

| Inode | group | index | Inode table 시작 | block | 블록 안의 offset |
|---:|---:|---:|---:|---:|---:|
| 2 (`/`) | 0 | 1 | 289 | 289 | 256 |
| 12 | 0 | 11 | 289 | 289 | 2,816 |
| 8,193 | 1 | 0 | 801 | 801 | 0 |
| 20,000 | 2 | 3,615 | 1,313 | 1,538 | 3,840 |

마지막 줄을 풀면 `19,999 = 2 × 8,192 + 3,615`이고 `3,615 = 225 × 16 + 15`이므로 블록은 `1,313 + 225 = 1,538`, offset은 `15 × 256 = 3,840`이다. Inode bitmap에서 같은 inode는 group 2의 bitmap(블록 275)의 3,615번 비트다.

### Extent tree root 읽어 보기

Inode의 `i_block`은 60바이트(`EXT4_N_BLOCKS` 15 × 4바이트)이고, 파일의 데이터 블록이 어디 있는지를 담는다. ext4에서는 이 자리에 **extent tree의 root**가 들어간다. Extent를 쓰는 inode라는 표시는 `i_flags`의 `EXT4_EXTENTS_FL`(`0x80000`)이다. Extent는 "파일의 논리 블록 몇 번부터 몇 개가 디스크의 몇 번 블록부터 연속으로 있다"는 기록 하나다. 블록 번호를 하나씩 나열하는 대신 연속 구간을 한 줄로 적으므로, 연속으로 놓인 큰 파일을 아주 적은 메타데이터로 표현한다.

5.4.214 `ext4_extents.h`의 형식은 12바이트짜리 header 하나와 12바이트짜리 항목들이다.

| 구조체 | 필드 | 크기 | 내용 |
|---|---|---:|---|
| `struct ext4_extent_header` | `eh_magic` | 2 | `0xF30A` |
| | `eh_entries` | 2 | 들어 있는 항목 수 |
| | `eh_max` | 2 | 들어갈 수 있는 항목 수 |
| | `eh_depth` | 2 | Tree의 깊이. 0이면 항목이 곧 extent다. |
| | `eh_generation` | 4 | Tree의 generation |
| `struct ext4_extent` | `ee_block` | 4 | 이 extent가 덮는 첫 논리 블록 |
| | `ee_len` | 2 | 덮는 블록 수 |
| | `ee_start_hi` | 2 | 물리 블록 번호의 상위 16비트 |
| | `ee_start_lo` | 4 | 물리 블록 번호의 하위 32비트 |

60바이트에는 header 하나와 extent 넷(`12 + 4 × 12`)이 들어간다. 연속 구간이 넷보다 많아지면 `eh_depth`가 커지고, root의 항목이 extent 대신 다음 단계의 블록을 가리키는 `struct ext4_extent_idx`가 된다.

실제 값은 [블록 0의 덤프](#블록-0-덤프-해독)에 하나 들어 있다. Superblock의 `s_jnl_blocks[17]`은 journal inode의 백업으로, 앞의 15개 원소가 그 inode의 `i_block[15]` 사본이고 뒤의 두 원소가 파일 크기의 상위·하위 32비트다. Offset `0x10C`, 덤프 주소로 `0x50C`부터다.

```text
0x50C   0a f3 | 01 00 | 04 00 | 00 00 | 00 00 00 00
        eh_magic = 0xF30A   eh_entries = 1   eh_max = 4   eh_depth = 0   eh_generation = 0

0x518   00 00 00 00 | 00 40 | 00 00 | 00 00 04 00
        ee_block = 0   ee_len = 0x4000 = 16,384   ee_start_hi = 0   ee_start_lo = 0x00040000 = 262,144

0x54C   00 00 00 04
        파일 크기 = 0x04000000 = 67,108,864B = 64MiB
```

읽으면 이렇다. Extent가 하나뿐이고(`eh_entries` = 1), 최대 넷까지 들어가며(`eh_max` = 4), 깊이가 0이라 바로 extent다. 그 extent는 "논리 블록 0부터 16,384블록이 물리 블록 262,144부터 연속"이다. `262,144 = 8 × 32,768`이므로 journal은 **group 8의 첫 블록부터 16,384블록**을 차지한다. 크기도 `16,384 × 4KiB = 64MiB`로 맞는다. [Descriptor 표](#16개-descriptor-비교)에서 group 8의 빈 블록이 16,384였던 이유가 이것이다. 16,384블록짜리 파일의 위치를 적는 데 24바이트면 충분했다.

### 경로 이름에서 데이터 블록까지

지금까지의 구조를 이으면 처음의 질문, 즉 `/syslab/a.txt`라는 이름에서 `"Hello"`가 든 블록까지 가는 길이 된다.

```text
1. 마운트     블록 0의 0x400에서 superblock을 읽는다 → 블록 크기, 그룹당 블록·inode 수
              블록 1에서 GDT를 읽는다               → 각 그룹의 bitmap·inode table 위치
2. "/"        루트 디렉터리는 항상 inode 2
              inode 2 → group 0, index 1 → 블록 289의 offset 256 → struct ext4_inode
              i_block의 extent → 루트 디렉터리의 데이터 블록
3. "syslab"   그 블록의 directory entry들에서 이름 "syslab"을 찾는다 → inode 번호
              2번과 같은 계산으로 그 inode를 읽고, extent로 디렉터리의 데이터 블록을 찾는다
4. "a.txt"    그 블록에서 이름 "a.txt"를 찾는다 → inode 번호 → inode
5. 데이터     a.txt inode의 extent → 데이터 블록 → "Hello"
```

디렉터리는 내용이 directory entry의 나열인 파일이다. 5.4.214의 `struct ext4_dir_entry_2`는 entry 하나를 inode 번호(`inode`, 4바이트), entry의 길이(`rec_len`, 2바이트), 이름의 길이(`name_len`, 1바이트), 파일 종류(`file_type`, 1바이트), 이름(`name`)으로 적는다. 디렉터리가 하는 일은 **이름을 inode 번호로 바꾸는 것**이 전부이고, 크기·권한·블록 위치는 모두 그 번호의 inode에 있다. Entry가 많은 디렉터리는 hash tree 색인을 함께 쓰지만 결과로 inode 번호를 얻는다는 점은 같다([Directory Entries](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/dynamic.html#directory-entries)).

코드에서도 같은 순서다. `ext4_fill_super()`는 마운트 과정에서 `ext4_iget(sb, EXT4_ROOT_INO, ...)`로 inode 2를 읽어 `sb->s_root`에 루트의 dentry를 만든다. 경로의 각 단계에서는 `ext4_lookup()`이 디렉터리에서 이름에 해당하는 entry를 찾아 `le32_to_cpu(de->inode)`로 번호를 얻고, 그 번호로 `ext4_iget()`을 부른다.

이 과정에서 읽은 것들이 [1절](#in-memory-구조와-on-disk-구조)의 in-memory 구조로 메모리에 남는다. Superblock은 `ext4_sb_info`로, 각 단계의 inode는 `ext4_inode_info`로, 파일의 내용은 그 inode의 `i_mapping`에 매달린 page cache 페이지로 올라온다. 반대로 새 파일을 만들 때는 inode bitmap에서 0인 비트를 찾아 1로 바꾸고, inode table의 그 칸을 채우고, 디렉터리 블록에 entry를 더하고, 데이터 블록을 할당할 때 block bitmap에서 빈 블록을 찾아 extent에 적는다. 그때마다 group descriptor의 빈 개수가 함께 줄고, 파일시스템 전체의 합계에도 반영된다.

## 6. 실습: order-0 할당이 PCP를 건너뛰게 하기

이번 주 실습은 ext4가 아니라 [13주차](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#5-page-allocator의-fastpath)에서 본 page allocator의 fastpath를 다룬다. 커널의 `rmqueue()`를 몇 줄 고쳐서, 태스크 이름이 `page_buddy`인 프로세스의 order-0 요청만 per-CPU page list(PCP)를 건너뛰고 buddy allocator에서 직접 받게 한다. 이름이 `page_normal`인 프로세스는 원래 경로를 그대로 탄다. 같은 프로그램을 두 이름으로 실행하고, 어느 경로로 페이지를 받았는지 커널 로그로 확인한다.

대상은 Linux `6.6.8`, x86-64 Ubuntu VM, 기본 페이지 4KiB다. 12·13주차 실습은 pxt4 모듈만 다시 빌드하면 됐지만 `rmqueue()`는 커널 본체(`mm/page_alloc.c`)에 있다. 그래서 [10주차 실습](/posts/linux-systems-week10-memory-management/#6-실습-vruntime을-멈추면-공정성은-어떻게-되는가)처럼 커널 전체를 빌드해 그 커널로 부팅한다. 순서는 수정 → 빌드 → 부팅 → 실행 → 확인이다.

아래의 원래 코드는 v6.6.8 소스와 대조했다. 실행 결과는 수업 자료에도 측정한 출력이 없고, 이 글에서 수정한 커널을 빌드해 얻은 값도 없다. 그래서 출력은 형식과 읽는 법만 적는다.

### 실험 설계

두 번의 실행에서 달라지는 것은 order-0 요청이 PCP를 건너뛰는지 하나뿐이어야 한다.

| | Test A: `page_normal` | Test B: `page_buddy` |
|---|---|---|
| 프로그램 | 같은 C 프로그램, 같은 매핑 크기(64MiB) | 같다 |
| 태스크 이름 | `prctl(PR_SET_NAME)`으로 `page_normal` | `prctl(PR_SET_NAME)`으로 `page_buddy` |
| `rmqueue()`의 선택 | 원래대로 PCP를 먼저 시도한다 | order가 0이면 PCP를 건너뛴다 |
| 로그의 `route` | `pcp` 또는 `buddy` | `buddy` |

CPU, 매핑 크기, 페이지 크기, 커널은 두 실행에서 같게 둔다. 어느 쪽이 빠를 것이라고 미리 정해 두지 않는다. 확인하려는 것은 수정한 대로 경로가 갈렸는가이고, 실행 시간은 그다음이다.

### 첫 쓰기에서 물리 페이지까지

시험 프로그램은 익명 메모리를 `mmap()`으로 잡고 페이지마다 한 번씩 쓴다. 주소 범위가 먼저 생기고 첫 접근에서 물리 페이지가 붙는다는 점은 13주차의 [`malloc()` 예](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#malloc과-brk-주소-범위만-늘어난다)와 같다.

```text
1. mmap()           가상 주소 범위만 만든다. 물리 페이지는 아직 없다.
2. 첫 쓰기           매핑이 없는 주소이므로 page fault가 난다.
3. fault handler    do_anonymous_page()
4. page allocator   __alloc_pages() → get_page_from_freelist() → rmqueue()
5. PTE 설치          가상 주소가 물리 프레임에 연결된다.
```

`mmap()`은 RAM을 바로 할당하지 않는다. 첫 쓰기 한 번이 fault 한 번, 0으로 채운 페이지 한 장, PTE 하나에 해당한다. 그래서 64MiB를 페이지마다 한 번씩 건드리면 `rmqueue()`까지 내려가는 order-0 요청이 페이지 수만큼 생긴다. Fault에서 PTE까지의 코드는 [13주차의 PTE 단계](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#pte-단계-익명-페이지를-만들어-연결한다)에 있다.

### PCP와 buddy: fastpath 안의 두 갈래

`rmqueue()`가 빈 페이지를 얻는 방법은 둘이다.

| | PCP | Buddy |
|---|---|---|
| 무엇인가 | CPU마다 두는 작은 빈 페이지 목록 | Zone이 order별로 관리하는 free block 목록 |
| 특징 | 자기 CPU의 목록에서 꺼내므로 zone 공용 lock의 경합을 피한다. | Order N 블록은 연속한 페이지 `2^N`장이다. 맞는 크기가 없으면 큰 블록을 쪼갠다. |
| 목록이 비면 | `rmqueue_bulk()`로 buddy에서 여러 장을 가져와 채운다. | 더 큰 order의 블록을 찾는다. |

Buddy가 블록을 쪼개는 모양은 [`expand()`](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#expand-큰-블록을-반으로-쪼갠다)에서 본 그대로다. Order 3 블록 하나로 order-0 요청을 처리하면 한 장을 내주고 4장, 2장, 1장짜리 블록이 각 order의 free list로 돌아간다.

```text
order 3   [8장]
             ├─ 4장 → order 2 free list
             └─ 4장
                  ├─ 2장 → order 1 free list
                  └─ 2장
                       ├─ 1장 → order 0 free list
                       └─ 1장 → 요청한 쪽으로
```

두 가지를 구분해 둔다.

- **둘 다 fastpath다.** `get_page_from_freelist()`가 `rmqueue()`로 페이지를 얻으면 그것이 PCP에서 왔든 buddy에서 직접 왔든 fastpath다. 회수, compaction, 재시도를 하는 `__alloc_pages_slowpath()`는 fastpath가 페이지를 얻지 못했을 때만 간다. Buddy에서 받았다는 것이 slowpath에 들어갔다는 뜻은 아니다.
- **PCP가 비어 buddy에서 채우는 것과 buddy를 직접 쓰는 것은 다르다.** PCP 목록이 비면 PCP 경로 안에서 `rmqueue_bulk()`가 buddy의 페이지를 가져온다. 이 요청은 PCP 경로로 끝난 것이고 이 실습에서도 `pcp`로 기록한다. 직접 할당은 `rmqueue()`가 PCP를 거치지 않고 `rmqueue_buddy()`를 부르는 것이다.

```text
__alloc_pages()
  ├─ get_page_from_freelist() → rmqueue()                 fastpath
  │     ├─ PCP 경로    rmqueue_pcplist()   목록에서 한 장. 비었으면 rmqueue_bulk()로 채운 뒤 한 장
  │     └─ buddy 경로  rmqueue_buddy()     zone->lock을 잡고 free list에서 직접
  └─ __alloc_pages_slowpath()                             fastpath가 실패했을 때만
```

### rmqueue()의 원래 분기

6.6.8의 `rmqueue()`에서 경로를 고르는 부분은 다음과 같다.

```c
/* 6.6.8 mm/page_alloc.c, rmqueue() */
    if (likely(pcp_allowed_order(order))) {         /* PCP로 처리하는 order인가 */
        page = rmqueue_pcplist(preferred_zone, zone, order,
                               migratetype, alloc_flags);
        if (likely(page))                           /* 1. PCP 경로에서 얻었으면 끝 */
            goto out;
    }

    page = rmqueue_buddy(preferred_zone, zone, order, alloc_flags,
                         migratetype);              /* 2. 아니면 buddy에서 직접 */

out:
```

[13주차](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#rmqueue와-per-cpu-page-list)에서 본 5.4.214는 order가 0일 때만 PCP를 썼다. 6.6.8의 조건은 `order == 0`이 아니라 `pcp_allowed_order(order)`다. 이 함수는 order가 `PAGE_ALLOC_COSTLY_ORDER`(3) 이하이면 참이고, THP를 지원하는 커널에서는 order가 `pageblock_order`와 같을 때도 참이다. 작은 order 몇 개도 PCP로 처리한다는 뜻이다.

| order | 페이지 수 | 크기 (4KiB 페이지) |
|---:|---:|---:|
| 0 | 1 | 4KiB |
| 1 | 2 | 8KiB |
| 2 | 4 | 16KiB |
| 3 | 8 | 32KiB |

이 실습이 바꾸는 것은 이 가운데 order 0뿐이다.

원래 코드에서도 PCP를 시도한 요청이 buddy로 넘어갈 수 있다. 6.6.8의 `rmqueue_pcplist()`는 이 CPU의 PCP를 `pcp_spin_trylock()`으로 잠그는데, 잠그지 못하면 기다리지 않고 `NULL`을 돌려준다. 소스의 주석은 그 원인으로 병행하는 drain과 IRQ 재진입을 든다. 목록이 비어 `rmqueue_bulk()`를 불렀는데 한 장도 채우지 못한 경우에도 `NULL`이다. 어느 쪽이든 `rmqueue()`는 이어서 `rmqueue_buddy()`를 부른다. `page_normal`의 로그에 `buddy`가 섞일 수 있는 이유다.

### 수정 1: page_buddy만 PCP를 건너뛴다

`rmqueue()`에 변수 둘을 더하고 PCP를 시도하는 조건을 바꾼다.

```c
/* mm/page_alloc.c, rmqueue() */
    struct page *page;
    bool skip_pcp;                                  /* 추가 */
    const char *route = "buddy";                    /* 추가: 로그에 남길 경로 이름 */

    WARN_ON_ONCE((gfp_flags & __GFP_NOFAIL) && (order > 1));

    skip_pcp = order == 0 &&                        /* 추가: order가 0이고 */
            !strcmp(current->comm, "page_buddy");   /*       태스크 이름이 page_buddy일 때만 참 */

    if (likely(pcp_allowed_order(order)) && !skip_pcp) {    /* 조건에 && !skip_pcp */
        page = rmqueue_pcplist(preferred_zone, zone, order,
                               migratetype, alloc_flags);
        if (likely(page)) {
            route = "pcp";                          /* 추가: PCP 경로에서 얻었다 */
            goto out;
        }
    }

    /* 원래의 rmqueue_buddy() 호출은 그대로 둔다 */
```

- **`current->comm`.** 지금 실행 중인 태스크의 이름이다. NUL을 포함해 16바이트(`TASK_COMM_LEN`)이고, 프로그램을 실행하면 실행 파일 이름이 들어가며 `prctl(PR_SET_NAME)`으로 바꿀 수 있다. 시험 프로그램은 이 이름으로 모드를 고른다. [10주차 실습](/posts/linux-systems-week10-memory-management/#이름으로-태스크를-구별하기)에서 `vip_task`를 가려낸 것과 같은 방법이다.
- **`skip_pcp`.** Order가 0이고 이름이 `page_buddy`일 때만 참이다. `&&`는 왼쪽이 거짓이면 오른쪽을 계산하지 않으므로 order가 0이 아닌 요청에서는 `strcmp()`를 부르지 않는다.
- **`route`.** `"buddy"`에서 시작하고 `rmqueue_pcplist()`가 페이지를 돌려줬을 때만 `"pcp"`가 된다. PCP 목록이 비어 buddy에서 채워 온 뒤 꺼낸 페이지도 `rmqueue_pcplist()`가 돌려준 것이므로 `pcp`다.
- **바꾸는 범위.** 경로를 고르는 조건만 바꾼다. 통계 갱신과 페이지 검사는 `rmqueue_pcplist()`와 `rmqueue_buddy()` 안에 있고 손대지 않는다. 해제 쪽도 그대로여서 `page_buddy`가 돌려주는 페이지는 평소처럼 PCP를 거친다.
- **용도.** 태스크 이름으로 할당 경로를 가르는 것은 실험을 위한 장치이고 실제 allocator 정책으로 쓸 방식은 아니다.

수정한 뒤 `page_buddy`의 order-0 요청은 한 장마다 `rmqueue_buddy()`에서 `zone->lock`을 잡는다. `page_normal`의 요청은 PCP 목록에서 꺼내고, 목록이 비었을 때 lock을 한 번 잡아 [여러 장을 한꺼번에](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#rmqueue와-per-cpu-page-list) 가져온다.

### 수정 2: 고른 경로를 로그로 남긴다

`out:` 바로 아래에 로그를 넣는다.

```c
out:
    if (page && order == 0 &&
        (!strcmp(current->comm, "page_normal") ||
         !strcmp(current->comm, "page_buddy")))
        pr_info_ratelimited(
            "mmfp: comm=%s order=%u route=%s\n",
            current->comm, order, route);

    /* 원래 코드는 이 아래에 그대로 둔다 */
```

할당에 성공했고(`page`가 `NULL`이 아니다) order가 0이며 태스크 이름이 둘 중 하나일 때만 한 줄을 남긴다. 줄의 모양은 `mmfp: comm=page_buddy order=0 route=buddy`다.

`pr_info_ratelimited()`는 같은 자리에서 나오는 메시지의 수를 제한한다. 6.6.8의 기본값은 5초 구간에 10줄이다(`DEFAULT_RATELIMIT_INTERVAL`, `DEFAULT_RATELIMIT_BURST`). 64MiB를 건드리면 order-0 할당이 만 번 넘게 일어나지만 로그에 남는 것은 그 가운데 몇 줄이다. 로그를 읽을 때 다음을 기억한다.

- **로그는 표본이다.** 할당 횟수가 아니므로 `pcp`와 `buddy`가 찍힌 줄 수를 세어 비율로 비교하면 안 된다.
- **두 모드가 같은 제한을 나눠 쓴다.** 제한 상태는 호출 지점마다 하나이고 두 모드가 같은 지점을 지난다. 한 모드를 실행한 직후에 다른 모드를 실행하면 같은 5초 구간에 걸려 한 줄도 나오지 않을 수 있다. 그때는 몇 초 뒤에 다시 실행한다.
- **데이터 페이지만 찍히는 것이 아니다.** 조건은 그 이름의 태스크가 실행 중일 때 성공한 order-0 할당이다. 프로그램이 건드린 페이지뿐 아니라 그 과정에서 커널이 받는 page table용 페이지도 order 0이면 같은 줄을 남긴다.

### 커널 빌드와 부팅

VM의 snapshot을 먼저 찍어 두고, 원래 쓰던 커널은 지우지 않는다.

```bash
tar -xf linux-6.6.8.tar.xz
cd linux-6.6.8
cp /boot/config-$(uname -r) .config
make olddefconfig
scripts/config --set-str LOCALVERSION "-mmfp"
scripts/config --disable LOCALVERSION_AUTO
scripts/config --set-str SYSTEM_TRUSTED_KEYS ""
scripts/config --set-str SYSTEM_REVOCATION_KEYS ""
make olddefconfig
vi mm/page_alloc.c          # 위의 두 수정을 넣는다
make -s kernelrelease
make -j$(nproc)
sudo make modules_install
sudo make install
sudo update-grub && sudo reboot
```

| 명령 | 뜻 |
|---|---|
| `cp /boot/config-$(uname -r) .config` | 지금 실행 중인 배포판 커널의 설정을 출발점으로 삼는다. |
| `make olddefconfig` | 그 설정에 없는 옵션을 기본값으로 채운다. 옵션을 바꾼 뒤 한 번 더 실행해 설정을 정리한다. |
| `--set-str LOCALVERSION "-mmfp"` | 커널 이름 뒤에 `-mmfp`를 붙여 원래 커널과 구분한다. |
| `--disable LOCALVERSION_AUTO` | 버전 문자열에 자동으로 붙는 접미사를 끈다. |
| `--set-str SYSTEM_TRUSTED_KEYS ""`, `SYSTEM_REVOCATION_KEYS ""` | 배포판 설정이 가리키는 인증서 파일을 찾지 않도록 값을 비운다. kernel.org 소스에는 그 파일이 없어서 그대로 두면 빌드가 멈춘다. |
| `make -s kernelrelease` | 빌드될 커널의 이름을 출력한다. `6.6.8-mmfp`인지 확인한다. |
| `make -j$(nproc)` | CPU 수만큼 병렬로 빌드한다. |
| `make modules_install`, `make install` | 모듈과 커널 이미지를 설치한다. |
| `update-grub`, `reboot` | 부트 메뉴를 갱신하고 재부팅한다. |

재부팅하기 전에 확인할 것은 셋이다. VM snapshot을 찍었는지, 디스크에 여유 공간이 충분한지, 고친 소스를 다시 읽어 봤는지다. 재부팅할 때는 GRUB에서 수정한 커널을 고르고, 부팅한 뒤 `uname -r`이 `6.6.8-mmfp`를 출력하는지 확인한다. 부팅에 실패하면 원래 커널로 부팅해 복구한다.

### 시험 프로그램 page_touch

한 번 컴파일하고 `argv[1]`로 `page_normal`이나 `page_buddy`를 준다.

```c
/* page_touch.c */
#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>
#include <sys/mman.h>
#include <sys/prctl.h>

static double now(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec + t.tv_nsec / 1e9;
}

int main(int argc, char **argv) {
    const char *name = argc > 1 ? argv[1] : "page_normal";
    size_t bytes = 64UL * 1024 * 1024;              /* 64MiB */
    long ps = sysconf(_SC_PAGESIZE);
    double a, b, c;
    volatile unsigned char *p;

    if (ps <= 0 || (strcmp(name, "page_normal") &&
                    strcmp(name, "page_buddy"))) return 1;
    if (prctl(PR_SET_NAME, name, 0, 0, 0)) return 1;    /* 태스크 이름을 바꾼다 */

    p = mmap(NULL, bytes, PROT_READ | PROT_WRITE,
             MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    if (p == MAP_FAILED) { perror("mmap"); return 1; }
    if (madvise((void *)p, bytes, MADV_NOHUGEPAGE)) {
        perror("madvise"); munmap((void *)p, bytes);
        return 1;
    }

    a = now();
    for (size_t i = 0; i < bytes; i += (size_t)ps) p[i] = 1;    /* first: 페이지마다 첫 쓰기 */
    b = now();
    for (size_t i = 0; i < bytes; i += (size_t)ps) p[i] = 2;    /* second: 같은 자리에 다시 쓰기 */
    c = now();
    printf("%s first=%.6f s second=%.6f s\n",
           name, b-a, c-b);
    munmap((void *)p, bytes);
    return 0;
}
```

| 부분 | 하는 일 |
|---|---|
| `argv[1]` | 모드 이름이다. 생략하면 `page_normal`이고, 두 이름이 아니면 바로 1로 끝난다. |
| `prctl(PR_SET_NAME, ...)` | 태스크 이름을 바꾼다. 이 호출이 끝난 뒤부터 커널의 `current->comm`이 그 이름이다. |
| `mmap()` | 64MiB 익명 영역의 주소 범위를 얻는다. |
| `madvise(..., MADV_NOHUGEPAGE)` | 이 영역에 huge page를 쓰지 않게 한다. |
| 첫 번째 루프 | 페이지마다 첫 바이트에 1을 쓴다. Page fault, 할당, 0으로 채우기, 매핑이 일어난다. |
| 두 번째 루프 | 같은 자리에 2를 쓴다. 대부분 이미 있는 매핑을 다시 쓴다. |
| `now()` | `CLOCK_MONOTONIC`으로 경과 시간을 잰다. |

- 페이지 크기는 `sysconf(_SC_PAGESIZE)`로 얻는다. 4KiB에서 64MiB는 16,384페이지이므로 루프 한 번이 16,384번의 쓰기다.
- `prctl()` 전의 태스크 이름은 실행 파일 이름인 `page_touch`다. 커널에 넣은 두 조건 어디에도 맞지 않으므로, 그때까지의 할당은 원래 경로를 타고 로그도 남지 않는다.
- `MADV_NOHUGEPAGE`는 huge page의 영향을 줄이려는 것이다. THP가 이 영역에 적용되면 첫 쓰기가 2MiB 단위로 처리될 수 있고, 그 요청은 order 0이 아니어서 수정한 조건에도 로그 조건에도 걸리지 않는다.
- `p`를 `volatile`로 선언해서 `-O2`로 컴파일해도 쓰기가 생략되거나 합쳐지지 않는다.
- 두 시간은 allocator만 잰 값이 아니다. First에는 fault 처리와 0으로 채우는 시간이 함께 들어 있다.

### 실행

터미널을 둘 쓴다. 한쪽에서 커널 로그를 보고 다른 쪽에서 프로그램을 실행한다.

```bash
# 터미널 B: 경로 기록만 골라 본다
sudo dmesg -w | grep --line-buffered "mmfp:"
```

```bash
# 터미널 A
gcc -O2 -Wall -Wextra -o page_touch page_touch.c
uname -r                                # 수정한 커널로 부팅했는가
getconf PAGESIZE                        # 이 VM에서는 4096
taskset -c 0 ./page_touch page_normal
taskset -c 0 ./page_touch page_buddy
```

- `taskset -c 0`은 프로세스를 CPU 0에 묶는다. PCP는 CPU마다 따로 있으므로 두 실행이 같은 CPU의 목록을 쓰게 하려는 것이다.
- `dmesg -w`는 끝나지 않고 새 메시지를 기다렸다가 계속 출력하고, `grep --line-buffered`는 걸러 낸 줄을 모아 두지 않고 바로 내보낸다.
- 프로그램은 `page_normal first=<초> s second=<초> s` 모양의 한 줄을 출력한다.
- 어느 모드의 로그가 한 줄도 없으면 rate limit에 걸린 것일 수 있으므로 다시 실행한다. 기록으로 남기는 것은 자기 환경에서 실제로 나온 출력이어야 한다.

### 결과 해석

경로에 대한 질문에 먼저 답하고, 실행 시간 비교는 그다음에 둔다.

| 수정이 맞게 들어갔다는 근거 | 이 실험이 증명하지 않는 것 |
|---|---|
| `page_buddy`의 order-0 로그에는 `route=buddy`만 나온다. | Buddy 할당이 항상 더 빠르다거나 항상 더 느리다는 것 |
| `page_normal`의 로그에는 `pcp`도 `buddy`도 나올 수 있다. | 모든 할당이 로그에 남았다는 것 |
| 커널이 부팅되고 프로그램이 끝까지 실행된다. | First 시간이 allocator에서 쓴 시간과 같다는 것 |
| First 시간이 대체로 second 시간보다 길다. | `page_buddy`가 `__alloc_pages_slowpath()`에 들어갔다는 것 |

- `route=buddy`는 그 요청이 PCP 목록을 거치지 않고 `rmqueue_buddy()`에서 페이지를 받았다는 뜻이다. Free list에서 바로 얻었으므로 여전히 fastpath다.
- `page_normal`에서 나온 `route=buddy`는 [원래 분기](#rmqueue의-원래-분기)에서 본 대로 `rmqueue_pcplist()`가 `NULL`을 돌려준 요청이다. PCP가 비어 buddy에서 채운 요청은 `pcp`로 남는다.
- First 시간에는 fault 진입, 할당, 페이지를 0으로 채우기, PTE 설치가 페이지 수만큼 들어 있고 allocator의 경로 차이는 그 일부다. 두 모드의 first 시간이 달라도 그 차이를 PCP와 buddy의 속도 차이로 바로 읽을 수 없다.

## 7. 복습문제

<details><summary>1. File data와 metadata를 구분하고, ext4의 metadata 다섯 가지가 각각 무엇을 저장하는지 설명하라.</summary>

File data는 파일의 내용이고 metadata는 파일을 찾고 관리하는 데 쓰는 정보다. Superblock은 파일시스템 전체의 값(전체·빈 블록과 inode 수, 블록 크기, 그룹당 블록·inode 수, feature, 상태)을 저장한다. Group descriptor는 그룹 하나의 block bitmap, inode bitmap, inode table의 블록 번호와 빈 블록·inode 수, 디렉터리 수, checksum, flag를 저장한다. Block bitmap은 그룹의 블록마다 사용 여부를 한 비트로, inode bitmap은 그룹의 inode마다 사용 여부를 한 비트로 저장한다. Inode table은 on-disk inode의 배열이고, inode 하나는 파일의 종류, 권한, 크기, 데이터 블록의 위치를 저장한다.

</details>

<details><summary>2. ext4가 in-memory 구조와 on-disk 구조를 따로 두는 이유는 무엇인가? 각각의 예를 들어라.</summary>

On-disk 구조는 재부팅 뒤에도 남아야 하는 정보를 디스크에 놓는 형식이고, in-memory 구조는 커널이 연산 중에 읽고 고치는 대상이다. In-memory 구조에는 포인터와 lock, 상태처럼 실행 중에만 의미가 있는 값이 더 들어 있고 이런 값은 디스크에 저장할 필요가 없다. 반대로 checksum처럼 디스크에만 필요한 값도 있다. 표현도 달라서 디스크는 little-endian의 고정 폭 필드를 쓰고 큰 값을 lo·hi로 나누지만 메모리에서는 변환한 값 하나를 쓴다. In-memory의 예는 `struct super_block`, `struct ext4_sb_info`, `struct inode`, `struct ext4_inode_info`이고 on-disk의 예는 `struct ext4_super_block`, `struct ext4_group_desc`, `struct ext4_inode`다. 이름에 `_info`가 붙은 것이 in-memory다. Group descriptor와 bitmap은 예외적으로 디스크의 형식을 메모리에서도 그대로 쓴다.

</details>

<details><summary>3. 4KiB 블록의 2GiB 파티션에서 블록 300,000은 몇 번 block group의 어떤 블록인가? 그룹 하나가 32,768블록인 이유는 무엇인가?</summary>

그룹당 32,768블록이므로 `300,000 ÷ 32,768`의 몫 9, group 9다. Group 9는 294,912에서 시작하므로 그룹 안에서 5,088번째 블록이다. Group 9는 백업이 있는 그룹이라 294912가 백업 superblock, 294913이 백업 GDT, 294914~295168이 백업 reserved GDT이고 295169부터가 데이터 블록이다. 따라서 300,000은 데이터 블록이다.

그룹 크기는 block bitmap에서 나온다. Block bitmap은 그룹마다 블록 한 장이고 비트 하나가 블록 하나를 나타낸다. 4KiB 블록 한 장에는 `4,096 × 8 = 32,768`비트가 있으므로 bitmap 한 장으로 추적할 수 있는 블록이 32,768개이고, 이것이 한 그룹이다. 크기로는 `32,768 × 4KiB = 128MiB`다.

</details>

<details><summary>4. 예제에서 inode table이 8,192블록인 과정을 유도하라. Inode 크기가 128바이트였다면 그룹당 몇 블록인가?</summary>

전체 inode 수는 `2,147,483,648 ÷ 16,384 = 131,072`이고 16그룹으로 나누면 그룹당 8,192개다. Inode 하나가 256바이트이므로 그룹당 `8,192 × 256 = 2,097,152B = 512블록`, 16그룹이면 `16 × 512 = 8,192블록`(32MiB)이다. 블록당 inode 수로 보면 `4,096 ÷ 256 = 16`개이고 `8,192 ÷ 16 = 512`블록이다. Inode가 128바이트였다면 블록당 32개가 들어가 그룹당 `8,192 ÷ 32 = 256`블록, 전체 4,096블록이 된다.

</details>

<details><summary>5. 4KiB 블록에서 primary superblock은 블록 0의 어디에 있는가? sparse_super가 켜진 30그룹짜리 파일시스템에서 백업은 어느 그룹에 있는가?</summary>

블록 0의 byte offset 1,024(`0x400`)부터 1,024바이트다. 그 앞 1,024바이트는 padding이고 뒤의 2,048바이트는 쓰지 않는다. `sparse_super`에서는 group 1과 3·5·7의 거듭제곱인 그룹에 백업이 있으므로, 0~29번 그룹 가운데 1, 3, 5, 7, 9, 25, 27이다. 다음 차례인 49는 범위 밖이다. 백업이 있는 그룹에는 GDT의 사본도 함께 있다.

</details>

<details><summary>6. Superblock checksum은 어느 범위를 계산해 어디에 저장하는가? 왜 1,024바이트 전체가 아닌가? Checksum이 맞지 않으면 무엇으로 복구하는가?</summary>

`metadata_csum`이 켜져 있으면 superblock의 앞 1,020바이트(`0x000~0x3FB`)에 대해 CRC32C를 계산하고 마지막 4바이트인 `s_checksum`(`0x3FC`)에 저장한다. 결과를 저장할 자리 자체는 계산에 넣을 수 없으므로 그 앞까지만 계산한다. Checksum은 손상을 발견할 뿐 고치지 못한다. 복구에는 다른 block group에 있는 백업 superblock을 쓴다.

</details>

<details><summary>7. Group 5의 descriptor는 장치의 몇 번지에 있고, group 5의 inode table은 몇 번 블록에서 시작하는가? 그룹이 100개라면 GDT는 몇 블록인가?</summary>

GDT는 블록 1, 즉 `0x1000`번지에서 시작하고 descriptor가 64바이트(`0x40`)이므로 group 5는 `0x1000 + 5 × 0x40 = 0x1140`이다. Inode table은 `289 + 512 × 5 = 2,849`번 블록에서 시작한다. 그룹이 100개면 `100 × 64 = 6,400`바이트이고 4KiB 블록 한 장에 descriptor가 64개 들어가므로 2블록이 필요하다.

</details>

<details><summary>8. Group descriptor의 필드가 _lo와 _hi로 나뉜 이유와 값을 합치는 방법을 설명하라.</summary>

ext2·ext3와 64bit feature가 없는 ext4의 descriptor는 32바이트였고 블록 번호가 32비트였다. 더 큰 파일시스템을 가리키려고 폭을 늘리면서, 원래의 32바이트 배치는 그대로 두고 상위 비트를 뒤 32바이트에 덧붙였다. 블록 번호 같은 4바이트 필드는 `lo | (hi << 32)`로 64비트 값이 되고, 개수 같은 2바이트 필드는 `lo | (hi << 16)`으로 32비트 값이 된다. 뒤 절반은 64bit feature가 켜져 descriptor 크기(`s_desc_size`)가 64바이트일 때만 있다. 2GiB 예제에서는 위치와 개수의 hi 필드가 모두 0이다.

</details>

<details><summary>9. GDT 덤프에서 빈 블록 수 필드(__le16)가 group 0은 `d9 5e`, group 1은 `ff 7e`, group 8은 `00 40`이다. 각 값을 구하고 그 값이 되는 이유를 설명하라.</summary>

Little-endian이므로 바이트를 거꾸로 읽는다. Group 0은 `0x5ED9` = 24,281이다. 블록 0~8486의 8,487블록이 superblock, GDT, reserved GDT 255블록, bitmap 32블록, inode table 8,192블록, special inode 블록 6개로 쓰여 `32,768 - 8,487 = 24,281`이다. Group 1은 `0x7EFF` = 32,511이다. 백업 superblock, 백업 GDT, 백업 reserved GDT 255블록의 257블록이 쓰여 `32,768 - 257 = 32,511`이다. Group 8은 `0x4000` = 16,384다. 16,384블록짜리 journal이 놓여 `32,768 - 16,384 = 16,384`가 남았다. 16그룹의 값을 모두 더하면 superblock의 빈 블록 수 498,132가 된다.

</details>

<details><summary>10. Inode bitmap 블록의 처음 두 바이트가 `ff 07`이고 0x400부터 끝까지는 전부 `ff`다. 사용 중인 inode는 몇 번인가? 뒷부분이 `ff`인 이유는 무엇인가? 12번 inode가 할당되면 처음 두 바이트는 어떻게 되는가?</summary>

`k`번 비트가 1이면 inode `k + 1`이 사용 중이다. 첫 바이트 `ff`는 비트 0~7이 모두 1이므로 inode 1~8, 둘째 바이트 `07`은 비트 8~10이 1이므로 inode 9~11이다. 따라서 1~11번이 사용 중이고, 1~10은 예약된 inode, 11은 lost+found다.

Bitmap 블록에는 32,768비트가 있지만 그룹의 inode는 8,192개뿐이라 앞의 8,192비트(1,024바이트, `0x000~0x3FF`)만 inode에 대응한다. 나머지 24,576비트(3,072바이트)에는 대응하는 inode가 없다. Inode를 할당할 때는 0인 비트를 찾으므로, 이 비트들을 1로 채워 존재하지 않는 inode가 할당되지 않게 한다.

12번 inode는 비트 11이다. 둘째 바이트의 비트 3이 켜져 `07`이 `0f`가 되고 두 바이트는 `ff 0f`가 된다.

</details>

<details><summary>11. Inode 20,000은 디스크의 어디에 있는가? (그룹당 inode 8,192개, inode 256바이트, 블록 4KiB)</summary>

`20,000 - 1 = 19,999`를 8,192로 나누면 몫 2, 나머지 3,615이므로 group 2의 3,615번째 칸이다. Group 2의 inode table은 `289 + 512 × 2 = 1,313`번 블록에서 시작한다. 블록당 16개이므로 `3,615 ÷ 16`의 몫 225, 나머지 15다. 블록 `1,313 + 225 = 1,538`의 offset `15 × 256 = 3,840`바이트에서 256바이트가 그 inode다. Inode table의 시작 블록 1,313은 계산으로 가정하는 값이 아니라 group 2의 descriptor에 적힌 값을 읽는다.

</details>

<details><summary>12. /syslab/a.txt를 읽을 때 경로 이름이 데이터 블록에 이르는 과정을 메타데이터 순서로 서술하라.</summary>

Superblock에서 블록 크기와 그룹당 블록·inode 수를 얻고 GDT에서 각 그룹의 inode table 위치를 얻는다. 루트 디렉터리는 inode 2다. Inode 번호로 그룹과 칸을 계산하고 descriptor의 inode table 위치를 더해 inode가 든 블록을 읽는다. 그 inode의 `i_block`에 있는 extent tree가 루트 디렉터리의 데이터 블록을 가리키고, 그 블록의 directory entry에서 이름 `syslab`을 찾아 inode 번호를 얻는다. 같은 방법으로 `syslab`의 inode와 데이터 블록을 읽어 `a.txt`의 inode 번호를 얻고, `a.txt`의 inode에 있는 extent가 파일 내용이 든 데이터 블록을 가리킨다. 이름은 directory entry에, 그 밖의 정보는 inode에 있다.

</details>

<details><summary>13. 6.6.8의 rmqueue()는 어떤 요청에서 PCP를 먼저 시도하는가? 5.4.214와 무엇이 다르고, PCP를 시도한 요청이 rmqueue_buddy()로 넘어가는 것은 어떤 경우인가?</summary>

`pcp_allowed_order(order)`가 참인 요청이다. Order가 `PAGE_ALLOC_COSTLY_ORDER`(3) 이하이거나, THP를 지원하는 커널에서 `pageblock_order`와 같은 요청이 해당한다. 5.4.214는 order가 0일 때만 PCP를 썼다. PCP를 시도한 요청이 buddy로 넘어가는 것은 `rmqueue_pcplist()`가 `NULL`을 돌려준 경우다. `pcp_spin_trylock()`으로 PCP를 잠그지 못했거나, 목록이 비어 `rmqueue_bulk()`를 불렀는데도 한 장도 채우지 못했을 때다.

</details>

<details><summary>14. 실습의 수정에서 PCP 목록이 비어 buddy에서 채워 온 뒤 꺼낸 페이지는 pcp와 buddy 가운데 어느 쪽으로 기록되는가? 코드의 어느 부분이 그렇게 만드는가?</summary>

`pcp`로 기록된다. `route`는 `"buddy"`에서 시작하고 `rmqueue_pcplist()`가 페이지를 돌려줬을 때 `"pcp"`로 바뀐다. 목록을 채우는 `rmqueue_bulk()`는 `rmqueue_pcplist()` 안에서 불리므로, 채운 뒤 꺼낸 페이지도 이 함수가 돌려준 페이지다. `buddy`로 남는 것은 `rmqueue()`가 `rmqueue_buddy()`를 직접 부른 경우뿐이다. `skip_pcp`가 참이어서 PCP를 건너뛰었거나 PCP 경로가 `NULL`을 돌려준 요청이다.

</details>

<details><summary>15. ./page_touch page_buddy를 실행하면 어느 시점부터 PCP를 건너뛰는가? 프로그램에서 prctl() 호출을 빼면 로그는 어떻게 되는가?</summary>

`prctl(PR_SET_NAME)`이 끝난 뒤부터다. 그 전의 `current->comm`은 실행 파일 이름인 `page_touch`이므로 프로그램을 적재하는 동안의 할당은 원래 경로를 탄다. `prctl()`을 빼면 이름이 끝까지 `page_touch`여서 `skip_pcp`가 참이 되는 일이 없고 로그 조건에도 맞지 않아 `mmfp:` 줄이 한 줄도 나오지 않는다. 커널이 보는 것은 명령행 인자가 아니라 태스크 이름이다.

</details>

<details><summary>16. 4KiB 페이지에서 64MiB 영역을 페이지마다 한 번씩 쓰면 first 루프에서 order-0 요청은 적어도 몇 번 생기는가? 로그가 그만큼 찍히지 않는 이유와, 두 모드를 연달아 실행했을 때 둘째 모드의 로그가 보이지 않을 수 있는 이유를 설명하라.</summary>

`64MiB ÷ 4KiB = 16,384`번이다. 페이지마다 첫 쓰기에서 fault가 나고 한 장씩 할당한다. 로그는 `pr_info_ratelimited()`로 남기는데 6.6.8의 기본 제한은 5초 구간에 10줄이어서 나머지는 찍히지 않는다. 제한 상태는 호출 지점마다 하나이고 두 모드가 같은 지점을 지나므로, 첫 모드가 그 구간의 몫을 다 쓰면 같은 구간에 실행한 둘째 모드의 줄은 나오지 않는다. 그래서 로그는 표본으로만 읽고 줄 수를 횟수처럼 비교하지 않으며, 한 모드가 보이지 않으면 몇 초 뒤에 다시 실행한다.

</details>

<details><summary>17. 시험에서 MADV_NOHUGEPAGE와 taskset -c 0은 각각 무엇을 통제하려는 것인가?</summary>

`MADV_NOHUGEPAGE`는 영역이 4KiB 페이지로 채워지게 한다. THP가 적용되면 첫 쓰기가 2MiB 단위의 요청이 될 수 있고, 그 요청은 order 0이 아니어서 수정한 조건과 로그 조건에 걸리지 않는다. `taskset -c 0`은 두 실행을 같은 CPU에 묶는다. PCP는 CPU마다 따로 있으므로 두 실행이 같은 CPU의 목록을 쓰게 해서, 의도한 차이가 PCP를 건너뛰는지 하나만 남게 한다.

</details>

<details><summary>18. First 시간이 second 시간보다 대체로 긴 이유는 무엇인가? 두 모드의 first 시간 차이만으로 buddy가 PCP보다 느리다고 말할 수 없는 이유는 무엇인가?</summary>

First 루프에서는 페이지마다 page fault가 나고 물리 페이지를 할당해 0으로 채운 뒤 PTE를 설치한다. Second 루프는 이미 매핑된 페이지에 쓰기만 한다. First 시간에는 fault 처리와 0으로 채우는 시간처럼 allocator 밖의 비용이 함께 들어 있고, 경로 차이는 그 일부일 뿐이다. 로그도 표본이어서 각 경로가 실제로 몇 번 쓰였는지 알려 주지 않는다. 이 실험이 보여 주는 것은 경로가 갈렸다는 사실이고, 어느 경로가 항상 빠르거나 느리다는 결론은 여기서 나오지 않는다.

</details>

## 부록: 수업 자료와 다른 점

이 글은 수업 자료의 예제와 순서를 따랐지만 몇 군데는 자료와 다르게 적었다. 자료를 옆에 두고 볼 때 헷갈리지 않도록 모아 둔다.

- **Group 0의 데이터 블록 시작 번호.** 전체 16그룹을 그린 그림은 group 0의 데이터 블록을 8488~32767로 적고, 그 뒤의 그림들은 8487~32767로 적는다. Special inode 블록이 8481~8486이고 빈 블록 24,281이 `32,768 - 8,487`이므로 8487이 맞다.
- **단위 표기.** 그림의 주석 "2GB (2,147,483,648B)", "128MB", "4KB"는 각각 2GiB, 128MiB, 4KiB다.
- **"Block size of 1024 Bytes unused".** 블록 0 덤프의 주석에 이렇게 적힌 곳이 있다. 파일시스템의 블록 크기가 1,024라는 뜻이 아니라 맨 앞 1,024바이트가 padding이라는 뜻이다. 블록 크기는 4,096바이트다.
- **Superblock의 위치.** "device의 byte offset 1,024"에서 device는 파일시스템이 올라간 파티션이다.
- **Superblock 바이트 배치 그림의 버전.** 그림은 `0x280`에 `s_orphanfile_inum`을 두고 padding을 `s_reserved[94]`로 적는다. 이 필드는 v5.15 소스부터 있고 이름은 `s_orphan_file_inum`이다. 실습 커널 5.4.214에서는 `0x280`부터 `s_reserved[95]`이며, 같은 자료의 구조체 코드도 `s_reserved[95]`로 되어 있다.
- **바이트 배치 그림의 필드 이름.** 구조체와 다르게 적힌 이름이 있다. `s_free_inode_count`는 `s_free_inodes_count`, `s_check_interval`은 `s_checkinterval`, `s_feature_rc_compat`은 `s_feature_ro_compat`, `s_want_extra_size`는 `s_want_extra_isize`, `s_kbyptes_written`은 `s_kbytes_written`, `s_overhead_blocks`는 `s_overhead_clusters`, `s_ipf_ino`는 `s_lpf_ino`, `s_lastcheck_time_hi`는 `s_lastcheck_hi`다. `s_journal_uuid`의 설명 "UUID of Superblock"은 journal superblock의 UUID를 뜻한다. `0x170` 줄의 `s_log_groups_per_flex`와 `s_checksum_type`은 2바이트씩 그려져 있지만 각각 1바이트이고 그 뒤에 `s_encryption_level`, `s_reserved_pad`가 1바이트씩 있다.
- **Group descriptor 그림의 이름과 "32bit".** 첫 그림의 `free_block_count_lo`, `free_block_inode_lo`, `bd_inode_bitmap_hi`, `bg_itable_unsused_lo`, `bg_used_dirs._count_lo`는 구조체의 `bg_free_blocks_count_lo`, `bg_free_inodes_count_lo`, `bg_inode_bitmap_hi`, `bg_itable_unused_lo`, `bg_used_dirs_count_lo`다. 줄 옆의 "Low 32bit", "High 32bit"와 "each 32-bit value is split"이라는 설명은 블록 번호 필드를 기준으로 한 말이다. 블록 번호는 64비트 값을 32비트 둘로, 개수와 bitmap checksum은 32비트 값을 16비트 둘로 나눈다. 구조체의 두 절반은 각각 32바이트다.
- **구조체의 소스 파일.** `struct ext4_sb_info`, `struct ext4_super_block`, `struct ext4_group_desc`, `struct ext4_inode_info`, `struct ext4_inode`의 출처가 `include/linux/fs.h`로 적힌 그림이 있다. 5.4.214에서 이 다섯은 모두 `fs/ext4/ext4.h`에 있고, `include/linux/fs.h`에 있는 것은 `struct super_block`과 `struct inode`다.
- **`i_size_hi`.** On-disk inode 그림에 이렇게 적힌 필드의 실제 이름은 `i_size_high`다.
- **"ext4_inode size: 256 bytes".** 256바이트는 inode table 한 칸의 크기(`s_inode_size`)다. 5.4.214의 `struct ext4_inode`는 160바이트이고 나머지는 extended attribute용 공간이다.
- **예약 inode의 범위.** 자료는 "inodes 1–11 (reserved)", "8,192 − 11 reserved inodes", "first normal inode = 12"라고 적는다. 예약된 것은 1~10이고 `s_first_ino`가 11이다(자료의 superblock 해독도 "First non-reserved inode = 11"이라고 적는다). 11번을 lost+found가 쓰고 있어서 새 파일이 12번부터 받는다는 결과는 같다.
- **Bitmap 그림.** Inode bitmap의 in-memory·on-disk 그림은 1을 13개 그렸는데, 실제 덤프에서 1인 비트는 11개다. Block bitmap 그림은 on-disk 블록에도 "4KB in-memory page"라는 이름을 붙였다.
- **자료에 없는 것.** GDT 덤프를 얻은 명령과 block bitmap의 덤프는 자료에 없다. Feature 필드와 `s_jnl_blocks`의 해독, flag 값의 뜻, inode 번호로 위치를 구하는 식, extent와 directory entry의 형식, 경로 탐색의 순서, 각 구조체를 잇는 커널 코드는 5.4.214 소스와 커널 문서, e2fsprogs 문서를 보고 덧붙인 것이다.
- **실습의 주제와 번호.** 이번 주 실습 자료의 표지는 `Practical Class 13`·`Assignment-13`이고, 내용은 이번 주 강의(ext4 metadata)가 아니라 13주차 강의의 page allocation fastpath다.
- **실습 코드의 따옴표.** 실습 자료의 코드와 명령은 문자열을 둥근 따옴표(“ ”)로 적었고, 시험 프로그램과 `grep` 명령에는 여는 따옴표 뒤에 공백이 하나 들어가 있다(`“ page_normal”`, `“ mmfp:”`). C 소스와 셸에서는 곧은 따옴표 `"`를 쓰고 공백을 넣지 않는다. `strcmp(name, " page_normal")`처럼 공백이 들어가면 인자와 일치하지 않아 프로그램이 바로 1로 끝난다. 셸은 둥근 따옴표를 따옴표로 처리하지 않으므로 `scripts/config` 명령에 그대로 쓰면 그 글자가 설정값에 들어간다.
- **`mm/page_alloc`.** PCP를 건너뛰는 수정을 설명하는 쪽의 파일 이름에는 `.c`가 빠져 있다. 고칠 파일은 `mm/page_alloc.c`다.
- **실습의 예시 로그.** 실행 명령 옆의 주석은 예로 "page_normal → buddy; page_buddy → buddy"를 든다. 실험 설계와 해석 쪽은 `page_normal`에서 `pcp`와 `buddy`가 모두 나올 수 있다고 적는다. 자료는 이 예시가 측정한 결과가 아니라고 밝힌다.
- **실습에서 자료에 없는 것.** `rmqueue_pcplist()`가 `NULL`을 돌려주는 조건, rate limit의 기본값과 두 모드가 제한을 나눠 쓴다는 점, page table용 페이지도 로그 조건에 걸린다는 점, 해제 경로가 그대로라는 점, `prctl()` 전의 태스크 이름, THP가 적용될 때의 order, 빌드 명령과 설정 옵션의 뜻은 v6.6.8 소스와 man page를 보고 덧붙인 것이다. 시험 프로그램은 두 쪽에 나뉜 코드를 하나로 이어 적었다.
- **과제.** 수정한 커널로 부팅해 `uname -r` 화면(Evidence A), 두 모드의 실행 출력(Evidence B), 모드마다 `route`가 보이는 `dmesg` 화면(Evidence C)을 캡처한다. `page_normal`은 PCP를 쓸 수 있는데 `page_buddy`는 buddy를 직접 쓰는 이유와, 성공한 `route=buddy`가 증명하는 것과 증명하지 않는 것을 한두 문장으로 설명한다. 세 화면을 PDF 하나로 내고 화면마다 제출자 식별 정보(이름·학번)가 보이게 한다. 둘째 질문은 자료에 "Why does … prove"로 적혀 있는데 "What does … prove"로 읽는다.
- **복습문제.** 자료에 있는 문제가 아니라 내용을 점검하려고 만든 문제다.

## 참고 자료

중앙대학교 리눅스 시스템 응용 설계(Systems and Storage Laboratory) 14주차 강의와 실습을 바탕으로 정리했다.

- 커널 소스 (5.4.214): [`fs/ext4/ext4.h`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/ext4.h), [`fs/ext4/ext4_extents.h`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/ext4_extents.h), [`fs/ext4/super.c`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/super.c), [`fs/ext4/balloc.c`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/balloc.c), [`fs/ext4/ialloc.c`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/ialloc.c), [`fs/ext4/inode.c`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/inode.c), [`fs/ext4/namei.c`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/namei.c), [`include/linux/fs.h`](https://elixir.bootlin.com/linux/v5.4.214/source/include/linux/fs.h), [`include/linux/buffer_head.h`](https://elixir.bootlin.com/linux/v5.4.214/source/include/linux/buffer_head.h). `s_orphan_file_inum`의 유무는 v5.14와 [v5.15](https://elixir.bootlin.com/linux/v5.15/source/fs/ext4/ext4.h)의 `fs/ext4/ext4.h`로 확인했다.
- 커널 소스 (6.6.8, 실습): [`mm/page_alloc.c`](https://elixir.bootlin.com/linux/v6.6.8/source/mm/page_alloc.c), [`include/linux/mmzone.h`](https://elixir.bootlin.com/linux/v6.6.8/source/include/linux/mmzone.h), [`include/linux/sched.h`](https://elixir.bootlin.com/linux/v6.6.8/source/include/linux/sched.h), [`include/linux/printk.h`](https://elixir.bootlin.com/linux/v6.6.8/source/include/linux/printk.h), [`include/linux/ratelimit_types.h`](https://elixir.bootlin.com/linux/v6.6.8/source/include/linux/ratelimit_types.h), [`lib/ratelimit.c`](https://elixir.bootlin.com/linux/v6.6.8/source/lib/ratelimit.c).
- 커널 문서 (v5.4): [ext4 High Level Design](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/overview.html), [Global Structures](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/globals.html), [Dynamic Structures](https://www.kernel.org/doc/html/v5.4/filesystems/ext4/dynamic.html). 최신판은 [docs.kernel.org의 ext4 문서](https://docs.kernel.org/filesystems/ext4/index.html)에 있다.
- e2fsprogs: [mke2fs(8)](https://man7.org/linux/man-pages/man8/mke2fs.8.html), [ext4(5)](https://man7.org/linux/man-pages/man5/ext4.5.html), [e2fsck(8)](https://man7.org/linux/man-pages/man8/e2fsck.8.html), 소스 v1.47.0의 [`lib/ext2fs/initialize.c`](https://github.com/tytso/e2fsprogs/blob/v1.47.0/lib/ext2fs/initialize.c), [`misc/mke2fs.c`](https://github.com/tytso/e2fsprogs/blob/v1.47.0/misc/mke2fs.c).
- 도구: [hexdump(1)](https://man7.org/linux/man-pages/man1/hexdump.1.html), [dd(1)](https://man7.org/linux/man-pages/man1/dd.1.html), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html). 실습: [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html), [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html), [madvise(2)](https://man7.org/linux/man-pages/man2/madvise.2.html), [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html), [taskset(1)](https://man7.org/linux/man-pages/man1/taskset.1.html), [dmesg(1)](https://man7.org/linux/man-pages/man1/dmesg.1.html).

앞선 내용: [week13 : Page Allocation Fastpath와 Dirty Page 조절](/posts/linux-systems-week13-page-allocation-and-dirty-pages/), [week12 : Per-core calclock](/posts/linux-systems-week12-per-core-calclock/), [week11 : Address Space와 XArray](/posts/linux-systems-week11-address-space-and-xarray/), [week9 : Scheduler와 fio 계측](/posts/linux-systems-week9-scheduler/), [week5 : Synchronization](/posts/linux-systems-week5-synchronization/).
