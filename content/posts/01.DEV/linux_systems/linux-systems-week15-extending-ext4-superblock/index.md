---
title: 'week15 : Ext4 Superblock에 On-disk 필드 추가하기'
slug: linux-systems-week15-extending-ext4-superblock
publishedAt: '2026-12-08'
categories: Linux Systems
tags: [Linux, FileSystem, EXT4, Superblock, ioctl, BufferHead, 리눅스응용설계]
description: 'ext4 superblock의 예약 공간 끝 4바이트를 새 on-disk 필드로 바꾸고, ioctl로 값을 쓰고 읽은 뒤 sync 전후의 hexdump와 재마운트로 값이 디스크에 남는 과정을 확인하는 실습을 정리한다.'
math: false
---

[14주차](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#struct-ext4_super_block의-필드)에서는 superblock 1,024바이트의 필드를 offset별로 읽고, 블록 0의 hexdump에서 그 값을 하나씩 해독했다. 메모리 쪽에서는 `sbi->s_es`가 버퍼 안의 on-disk 구조를 [직접 가리킨다](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#superblock-세-구조체의-연결)는 것도 봤다. 이번에는 읽기만 하던 그 구조를 직접 고친다.

할 일은 네 가지다. Superblock의 예약 공간에서 4바이트를 떼어 `s_lab_value`라는 새 필드를 만들고, 그 값을 쓰고 읽는 ioctl 두 개를 ext4에 추가하고, 사용자 프로그램으로 값을 저장한 다음, 디스크 이미지의 해당 바이트를 덤프해 값이 언제 디스크에 닿는지 확인한다. 필드 하나를 추가하는 작은 수정이지만 on-disk 형식, 메모리의 버퍼, dirty 표시와 writeback, 재마운트가 한 줄로 이어진다.

기준 커널은 Linux `6.6.8`이다. ext4를 다룬 앞선 실습은 5.4.214의 ext4를 복사한 pxt4 모듈을 고쳤지만, 이번에는 [14주차 실습](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#6-실습-order-0-할당이-pcp를-건너뛰게-하기)처럼 커널 본체를 고치고 커널을 다시 빌드해 부팅한다. 실행 예와 hexdump는 수업에서 제시된 예시 출력이며 이 글에서 커널을 빌드해 직접 얻은 것이 아니다. 구조체와 함수는 v6.6.8 소스에서 확인했고, offset과 바이트 값은 다시 계산했다.

## 1. Superblock의 빈 자리

### Superblock의 위치와 크기

Superblock은 파일시스템 전체를 설명하는 메타데이터다. 블록 크기, inode와 블록의 수, feature flag, UUID, label, mount 횟수 같은 값이 들어 있다. 커널은 마운트할 때 이것을 읽고, mount·umount 때와 관리 명령이 값을 바꿀 때 다시 쓴다.

Primary superblock은 블록 크기와 관계없이 장치의 **byte offset 1,024**에서 시작하고 크기는 **1,024바이트**다. 4KiB 블록이면 블록 0 안에 padding 1KiB, superblock 1KiB, 쓰지 않는 2KiB가 차례로 놓인다.

```text
블록 0 (4KiB)

0              1024             2048                       4096
+--------------+----------------+--------------------------+----------------------------
| padding      | superblock     | 쓰지 않음                | group descriptor, bitmap,
| 1KiB         | 1KiB           | 2KiB                     | inode table, 데이터 블록 ...
+--------------+----------------+--------------------------+----------------------------
```

블록 0 뒤에 무엇이 어떤 순서로 놓이는지는 [14주차의 디스크 레이아웃](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#2-디스크-레이아웃-2gib-예제)에서 계산했다. 이번 실습에서 건드리는 것은 위 그림의 둘째 칸뿐이다.

### struct ext4_super_block의 끝부분

On-disk 형식은 `fs/ext4/ext4.h`의 `struct ext4_super_block`이다. 정확히 1,024바이트이고 모든 필드가 little-endian(`__le16`, `__le32`)이다. 구조체의 끝은 아직 쓰지 않는 padding `s_reserved[]`이다.

```c
/* 6.6.8 fs/ext4/ext4.h 발췌 */
struct ext4_super_block {
/*00*/  __le32  s_inodes_count;         /* Inodes count */
        __le32  s_blocks_count_lo;      /* Blocks count */
        ...
/*38*/  __le16  s_magic;                /* Magic signature (0xEF53) */
        ...
/*78*/  char    s_volume_name[EXT4_LABEL_MAX];  /* volume name */
        ...
        __le32  s_orphan_file_inum;     /* Inode for tracking orphan inodes */
        __le32  s_reserved[94];         /* Padding to the end of the block */
        __le32  s_checksum;             /* crc32c(superblock) */
};
```

`s_reserved[94]`는 4바이트 94칸, 376바이트다. 14주차에서 본 5.4.214의 구조체와는 이 끝부분이 다르다.

| 커널 | `0x280` | Padding | `0x3FC` |
|---|---|---|---|
| 5.4.214 | `s_reserved[95]`의 첫 칸 | `s_reserved[95]`, `0x280~0x3FB`, 380B | `s_checksum` |
| 6.6.8 | `s_orphan_file_inum` | `s_reserved[94]`, `0x284~0x3FB`, 376B | `s_checksum` |

5.4.214와 6.6.8 사이에 `s_orphan_file_inum`이 생기면서 padding의 **맨 앞 칸**이 하나 줄었다. 14주차에서 "형식에 필드를 추가할 때 이 자리를 줄여 쓴다"고 한 것이 실제로 일어난 예다. 새 필드가 padding의 앞에서부터 자리를 잡기 때문에 `s_checksum`은 계속 마지막 4바이트에 남고, padding의 마지막 칸도 `0x3F8`에 그대로 있다.

### 어느 4바이트를 쓸 것인가

실습은 `s_reserved`의 **마지막 4바이트**를 새 필드로 바꾼다. 배열을 94칸에서 93칸으로 줄이고 그 뒤에 `__le32 s_lab_value`를 둔다.

```text
구조체 offset   필드

0x000          s_inodes_count
0x004          s_blocks_count_lo
 ...
0x038          s_magic (0xEF53)
 ...
0x078          s_volume_name[16]
 ...
0x280          s_orphan_file_inum
0x284          s_reserved[93]            372바이트
0x3F8          s_lab_value               새 필드, 4바이트
0x3FC          s_checksum
0x400          끝 (합계 1,024바이트)
```

- **구조체 크기는 그대로다.** 4바이트를 줄이고 4바이트를 넣었으므로 합계는 1,024바이트이고, `s_lab_value`보다 앞에 있는 필드와 `s_checksum`의 offset은 하나도 움직이지 않는다. 이 조건이 깨지면 기존 파일시스템의 모든 필드를 엉뚱한 자리에서 읽게 된다.
- **끝 칸을 고른 이유.** 커널은 새 필드를 `s_reserved`의 앞에서부터 추가한다. 앞 칸을 쓰면 나중 버전의 커널이 같은 자리에 다른 뜻의 필드를 둘 수 있다. 마지막 칸은 이 커널 버전에서 `0x3F8`에 머물러 있고 앞에서 자라는 필드와 가장 늦게 만난다.
- **덤프에서 볼 위치.** Superblock이 장치의 1,024(`0x400`)에서 시작하므로 `s_lab_value`의 장치 offset은 `0x400 + 0x3F8 = 0x7F8`, 10진수로 2,040이다.

새로 만든 파일시스템에서 이 자리의 값은 0이다. 뒤의 실행 예에서도 값을 쓰기 전의 첫 조회가 0을 출력한다.

한 가지 더 볼 것이 있다. `0x3F8`은 [superblock checksum의 계산 범위](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#백업과-checksum)인 `0x000~0x3FB` 안에 있다. 이 값을 바꾸면 `s_checksum`도 다시 계산해야 디스크의 superblock이 손상된 것으로 판정되지 않는다. 값을 쓰는 코드가 checksum 함수를 부르는 이유가 여기에 있다.

## 2. 메모리의 superblock과 디스크의 superblock

### s_sbh와 s_es

마운트된 ext4의 in-memory superblock은 `struct ext4_sb_info`이고, `EXT4_SB(sb)`로 얻는다.

```c
struct ext4_sb_info *sbi = EXT4_SB(sb);
```

이 가운데 두 필드가 디스크의 superblock과 이어진다.

- `sbi->s_sbh`: superblock이 든 블록을 캐시하는 `buffer_head`
- `sbi->s_es`: 그 버퍼 **안**을 가리키는 `struct ext4_super_block *`

```text
RAM                                                    디스크

buffer_head (sbi->s_sbh)
+------------------------------+
| padding 1KiB                 |
+------------------------------+    마운트할 때 읽는다    +---------------------+
| struct ext4_super_block      |  ◄───────────────────   | superblock          |
|   sbi->s_es가 가리키는 곳    |  ───────────────────►   | byte offset 1,024   |
+------------------------------+         sync()          +---------------------+
| ...                          |
+------------------------------+
```

`s_es`는 superblock의 사본을 따로 가리키는 것이 아니라 버퍼 속 on-disk 구조 그 자체를 가리킨다. 그래서 `s_es->s_lab_value`에 값을 쓰면 버퍼의 바이트가 곧바로 바뀐다. 다만 바뀐 것은 RAM에 있는 버퍼이고, 디스크의 바이트는 아직 예전 그대로다.

### 버퍼를 dirty로 표시하고 sync()를 기다린다

필드를 바꾼 뒤 `mark_buffer_dirty()`를 부르면 그 버퍼는 dirty가 된다. "메모리의 내용이 디스크보다 새롭다"는 표시다. [13주차에서 본 dirty page](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#page-cache와-writeback)와 같은 생각이고, 대상이 파일의 데이터 페이지가 아니라 메타데이터 블록의 버퍼라는 점만 다르다.

Dirty 버퍼를 디스크로 내려보내는 계기는 둘이다.

- `sync()`를 부르면 그 시점의 dirty 버퍼가 디스크에 써진다.
- 아무도 부르지 않아도 flusher thread가 약 30초 뒤에 써 준다.

이 실습이 확인하려는 것이 바로 이 시간차다. 값을 쓴 직후에는 메모리의 버퍼만 바뀌어 있고, `sync()` 뒤에야 디스크의 `0x7F8`이 바뀐다.

### 값이 디스크에 닿는 경로

사용자 프로그램은 마운트 지점을 열어 얻은 file descriptor에 ioctl을 건다. 커널 안에서는 VFS가 ext4의 ioctl 함수로 넘기고, 새로 추가한 함수가 메모리의 필드를 바꾼 뒤 버퍼를 dirty로 표시한다. 디스크에 쓰는 것은 그 다음의 `sync()`다.

```text
사용자    fd = open(마운트 지점)
          ioctl(fd, EXT4_IOC_LAB_SET, &val)                  sync()
────────────────┬───────────────────────────────────────────────┬──────────────
커널            ▼                                               ▼
          vfs_ioctl()                                    dirty 버퍼를 쓴다
                ▼                                               ▼
          ext4_ioctl()                                   디스크의 superblock
                ▼                                        장치 offset 0x7F8
          ext4_ioctl_lab_set()
                ▼
          s_es->s_lab_value = val
                ▼
          mark_buffer_dirty(s_sbh)    ─ ─ ─ dirty 버퍼 ─ ─ ─►  (sync가 가져간다)
```

ext4는 일반 파일과 디렉터리의 `unlocked_ioctl`을 모두 `ext4_ioctl()`로 등록해 두었다. 마운트 지점은 디렉터리이지만 같은 함수로 들어오고, `ext4_ioctl()`은 곧바로 `__ext4_ioctl()`을 불러 `switch`로 명령을 가른다. 아래에서 분기를 추가하는 곳이 이 `switch`다.

## 3. 커널 수정

고칠 파일은 `fs/ext4/ext4.h`와 `fs/ext4/ioctl.c` 둘이다.

### ext4.h: 필드와 ioctl 번호

```c
/* <linux src dir>/fs/ext4/ext4.h */
struct ext4_super_block {
        ...
        __le32  s_orphan_file_inum;     /* Inode for tracking orphan inodes */
        __le32  s_reserved[93];         /* Padding to the end of the block */   /* 94 → 93 */
        __le32  s_lab_value;            /* [LAB] offset 0x3F8 */                /* 새 필드 */
        __le32  s_checksum;             /* crc32c(superblock) */
};

/* [LAB] must be identical to the user program (labctl.c) */
#define EXT4_IOC_LAB_GET        _IOR('f', 60, __u32)
#define EXT4_IOC_LAB_SET        _IOW('f', 61, __u32)
```

ioctl 번호는 사용자 프로그램과 커널이 같은 값을 써야 한다. `_IOR`과 `_IOW`는 네 가지를 한 정수에 묶는다.

| 항목 | `EXT4_IOC_LAB_GET` | `EXT4_IOC_LAB_SET` |
|---|---|---|
| 방향 | `_IOR`: 커널에서 사용자로 읽어 온다 | `_IOW`: 사용자가 커널로 써 준다 |
| 종류 문자 | `'f'` (`0x66`) | `'f'` (`0x66`) |
| 번호 | 60 | 61 |
| 인자 크기 | `sizeof(__u32)` = 4 | `sizeof(__u32)` = 4 |
| 합친 값 | `0x8004663C` | `0x4004663D` |

`'f'`는 ext4의 다른 ioctl이 쓰는 종류 문자다. 6.6.8의 ext4 헤더와 공통 파일시스템 헤더(`include/uapi/linux/`의 `ext4.h`, `fs.h`, `fscrypt.h`, `fsverity.h`)가 `'f'`로 정의한 번호는 44 이하와 133~135뿐이어서 60과 61은 비어 있다. 인자의 크기도 값에 들어가므로, 사용자 프로그램이 `uint32_t` 대신 크기가 다른 타입을 적으면 번호가 달라져 커널이 명령을 알아보지 못한다.

### ioctl.c: 값을 쓰는 ext4_ioctl_lab_set()

`ext4_ioctl_getuuid()` 앞에 두 함수를 추가한다. 먼저 쓰는 쪽이다.

```c
/* <linux src dir>/fs/ext4/ioctl.c, ext4_ioctl_getuuid() 앞 */

/* [LAB] update the in-memory superblock; sync() writes it to disk */
static int ext4_ioctl_lab_set(struct super_block *sb, const __u32 __user *uval)
{
        struct ext4_sb_info *sbi = EXT4_SB(sb);
        __u32 val;

        if (!capable(CAP_SYS_ADMIN))            /* root만 */
                return -EPERM;
        if (sb_rdonly(sb))
                return -EROFS;
        if (get_user(val, uval))
                return -EFAULT;

        lock_buffer(sbi->s_sbh);                /* 메모리의 사본을 고친다 */
        sbi->s_es->s_lab_value = cpu_to_le32(val);
        ext4_superblock_csum_set(sb);           /* keep the checksum valid */
        unlock_buffer(sbi->s_sbh);

        mark_buffer_dirty(sbi->s_sbh);          /* written back by sync() */
        return 0;
}
```

| 줄 | 하는 일 | 실패하면 |
|---|---|---|
| `capable(CAP_SYS_ADMIN)` | 호출한 프로세스에 관리자 권한이 있는지 본다. Superblock은 파일시스템 전체의 것이므로 아무나 바꾸게 두지 않는다. | `-EPERM` (Operation not permitted) |
| `sb_rdonly(sb)` | 읽기 전용으로 마운트된 파일시스템이면 거절한다. | `-EROFS` |
| `get_user(val, uval)` | 사용자 공간의 4바이트를 커널로 복사한다. | `-EFAULT` |
| `lock_buffer()` ~ `unlock_buffer()` | 버퍼를 잠근 동안 필드를 쓰고 checksum을 다시 계산한다. | |
| `cpu_to_le32(val)` | CPU의 바이트 순서를 디스크 형식인 little-endian으로 바꾼다. | |
| `ext4_superblock_csum_set(sb)` | `0x000~0x3FB`의 CRC32C를 다시 구해 `s_checksum`에 넣는다. `metadata_csum` feature가 꺼져 있으면 아무 일도 하지 않는다. | |
| `mark_buffer_dirty()` | 버퍼를 dirty로 표시한다. 디스크에 쓰지는 않는다. | |

필드를 쓰는 줄과 checksum을 계산하는 줄은 같은 잠금 안에 있어야 한다. 둘 사이에 버퍼가 디스크로 나가면 값은 새것이고 checksum은 옛것인 superblock이 써진다.

> [!NOTE]
> 커널이 원래 가지고 있는 label·UUID 변경 ioctl은 이보다 일을 더 한다. 6.6.8의 `ext4_update_superblocks_fn()`은 journal transaction 안에서 primary superblock을 고치고 `sync_dirty_buffer()`로 곧바로 디스크에 쓴 뒤, 백업 superblock들도 같은 값으로 고친다. 실습의 함수는 primary의 메모리 사본만 바꾸고 쓰는 시점을 `sync()`에 맡긴다. 그래서 `sync()` 전후의 덤프가 달라지는 것을 볼 수 있고, 백업 superblock에는 이 값이 들어가지 않는다.

### ioctl.c: 값을 읽는 ext4_ioctl_lab_get()과 분기

```c
/* <linux src dir>/fs/ext4/ioctl.c */

/* [LAB] read s_lab_value from the in-memory superblock */
static int ext4_ioctl_lab_get(struct super_block *sb, __u32 __user *uval)
{
        struct ext4_sb_info *sbi = EXT4_SB(sb);
        __u32 val;

        BUILD_BUG_ON(sizeof(struct ext4_super_block) != 1024);   /* 크기는 1,024바이트여야 한다 */

        lock_buffer(sbi->s_sbh);
        val = le32_to_cpu(sbi->s_es->s_lab_value);
        unlock_buffer(sbi->s_sbh);

        return put_user(val, uval);
}
```

읽는 쪽은 디스크를 읽지 않는다. **메모리의 superblock**에서 값을 꺼내 `le32_to_cpu()`로 바꾸고 `put_user()`로 사용자 공간에 돌려준다. 권한 검사가 없으므로 일반 사용자도 읽을 수 있다.

`BUILD_BUG_ON()`은 조건이 참이면 **컴파일을 실패**시킨다. `s_reserved`를 줄이지 않고 필드만 추가했거나 칸 수를 잘못 고쳐 구조체가 1,024바이트가 아니게 되면 커널이 빌드되지 않는다. 형식을 깨뜨린 커널이 부팅되어 디스크를 망가뜨리기 전에 막는 장치다.

마지막으로 `__ext4_ioctl()`의 `switch` 끝, `default` 앞에 두 명령을 넣는다.

```c
/* __ext4_ioctl() 의 switch 끝 */
        case EXT4_IOC_LAB_SET:          /* [LAB] */
                return ext4_ioctl_lab_set(sb, (const __u32 __user *)arg);
        case EXT4_IOC_LAB_GET:          /* [LAB] */
                return ext4_ioctl_lab_get(sb, (__u32 __user *)arg);
        default:
                return -ENOTTY;
```

`arg`는 `unsigned long`으로 넘어온 사용자 공간 주소다. `switch`에 없는 번호는 `default`로 떨어져 `-ENOTTY`가 된다. 사용자 프로그램과 번호가 어긋났을 때 보게 되는 오류가 이것이다.

### 빌드와 부팅

커널 본체를 고쳤으므로 모듈만 다시 빌드해서는 안 되고 커널 전체를 빌드해 그 커널로 부팅한다.

```bash
git clone --depth 1 --branch v6.6.8 https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git linux-6.6.8
cd linux-6.6.8
```

위의 세 군데를 고친 뒤 설정하고 빌드한다.

```bash
cp /boot/config-$(uname -r) .config
make olddefconfig
scripts/config --set-str LOCALVERSION "-sblab" --disable SYSTEM_TRUSTED_KEYS
make -j$(nproc)
sudo make modules_install && sudo make install
sudo reboot        # GRUB에서 6.6.8-sblab을 고른다
```

| 명령 | 뜻 |
|---|---|
| `cp /boot/config-$(uname -r) .config` | 지금 돌고 있는 배포판 커널의 설정을 출발점으로 삼는다. |
| `make olddefconfig` | 그 설정에 없는 새 옵션을 기본값으로 채운다. |
| `--set-str LOCALVERSION "-sblab"` | 커널 이름 뒤에 `-sblab`을 붙여 원래 커널과 구분한다. |
| `--disable SYSTEM_TRUSTED_KEYS` | 배포판 설정이 가리키는 인증서 파일을 찾지 않게 한다. |
| `make modules_install`, `make install` | 모듈과 커널 이미지를 설치한다. |

부팅한 뒤 실행 중인 커널을 확인한다.

```console
$ uname -r
6.6.8-sblab
```

## 4. 사용자 프로그램 labctl

```c
/* <lab dir>/labctl.c (#include 줄은 생략) */

#define EXT4_IOC_LAB_GET        _IOR('f', 60, uint32_t)      /* 커널과 같아야 한다 */
#define EXT4_IOC_LAB_SET        _IOW('f', 61, uint32_t)

int main(int argc, char **argv)
{
        int fd = open(argv[2], O_RDONLY);               /* mount point */
        uint32_t val;

        if (!strcmp(argv[1], "set")) {
                val = atoi(argv[3]);
                if (ioctl(fd, EXT4_IOC_LAB_SET, &val) < 0)
                        perror("set");
        }
        ioctl(fd, EXT4_IOC_LAB_GET, &val);
        printf("s_lab_value = %u\n", val);
        close(fd);
        return 0;
}
```

사용법은 두 가지다.

```bash
./labctl get <mount point>
sudo ./labctl set <mount point> <value>
```

- **여는 대상은 마운트 지점이다.** 그 파일시스템에 속한 파일이나 디렉터리라면 어느 것을 열어도 같은 superblock에 닿는다. 값을 바꾸는 권한은 파일을 어떻게 열었는지가 아니라 커널 함수의 `capable()` 검사가 정하므로 `O_RDONLY`로 열어도 된다.
- **`set`은 쓴 뒤에 다시 읽는다.** `set`이 성공하든 실패하든 아래의 `GET`이 이어서 실행되어 현재 값을 출력한다. `set`이 거절됐을 때 값이 그대로인 것을 같은 실행에서 볼 수 있다.
- **매크로는 커널과 같아야 한다.** 커널은 `__u32`, 사용자 프로그램은 `uint32_t`로 적었지만 둘 다 4바이트여서 같은 번호가 된다.
- **생략된 `#include`.** 코드에 쓰인 함수와 매크로를 기준으로 하면 `stdio.h`, `stdlib.h`, `string.h`, `stdint.h`, `fcntl.h`, `unistd.h`, `sys/ioctl.h`가 필요하다.

## 5. 확인

### 저장하고 다시 읽기

시험용 이미지 파일에 ext4를 만들고 loop 장치로 마운트한다. 실제 디스크 대신 파일을 쓰면 `hexdump`로 그 파일을 바로 들여다볼 수 있다.

```bash
truncate -s 256M disk.img && mkfs.ext4 -L labfs disk.img
sudo mount -o loop disk.img /mnt/lab
gcc -o labctl labctl.c
```

커널을 거쳐 값을 저장하고 다시 읽는다.

```console
$ ./labctl get /mnt/lab
s_lab_value = 0
$ sudo ./labctl set /mnt/lab 2026
s_lab_value = 2026
$ ./labctl get /mnt/lab
s_lab_value = 2026
$ ./labctl set /mnt/lab 1
set: Operation not permitted
s_lab_value = 2026
```

- 첫 `get`의 0은 새 파일시스템에서 이 자리가 비어 있었다는 뜻이다.
- `sudo` 없이 실행한 마지막 `set`은 `capable(CAP_SYS_ADMIN)`에서 `-EPERM`으로 거절된다. 이어지는 `GET`은 권한 검사가 없으므로 그대로 2026을 출력한다.

여기까지는 값이 **메모리의 superblock**에 들어갔다는 것만 보여 준다. `get`이 읽는 곳이 메모리이기 때문이다.

### sync 전후의 디스크

디스크에 무엇이 있는지는 이미지 파일의 `0x7F8`(= 1,024 + `0x3F8`)을 직접 읽어야 알 수 있다.

```console
$ sudo ./labctl set /mnt/lab 2026
$ hexdump -C -s 0x7f0 -n 12 disk.img          # before sync
000007f0  00 00 00 00 00 00 00 00  00 00 00 00              |............|
$ sync
$ hexdump -C -s 0x7f0 -n 12 disk.img          # after sync
000007f0  00 00 00 00 00 00 00 00  ea 07 00 00              |............|
$ dd if=disk.img bs=1 skip=2040 count=4 status=none | od -An -tu4
       2026
```

`hexdump -C -s 0x7f0 -n 12`는 `0x7F0`부터 12바이트를 보여 준다.

```text
장치 offset    0x7F0 ~ 0x7F3     0x7F4 ~ 0x7F7     0x7F8 ~ 0x7FB
구조체 offset  0x3F0             0x3F4             0x3F8
필드           s_reserved[91]    s_reserved[92]    s_lab_value

sync 전        00 00 00 00       00 00 00 00       00 00 00 00
sync 후        00 00 00 00       00 00 00 00       ea 07 00 00
```

- **`sync` 전.** `set` 직후에는 메모리의 버퍼만 바뀌었다. 디스크의 4바이트는 아직 0이다. 같은 시점에 `./labctl get`은 2026을 낸다. 메모리와 디스크가 서로 다른 값을 가진 상태다.
- **`sync` 후.** Dirty 버퍼가 써져 `ea 07 00 00`이 나타난다. [Little-endian](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#little-endian으로-읽기)이므로 뒤에서부터 읽어 `0x000007EA` = 2026이다.
- **`dd`와 `od`.** `skip=2040`으로 `0x7F8`까지 건너뛰고 4바이트를 꺼내 부호 없는 4바이트 10진수(`-tu4`)로 읽는다. 바이트를 손으로 뒤집지 않고 같은 값을 확인하는 방법이다. Little-endian 기계에서 실행했으므로 `od`가 2026을 낸다.

첫 덤프는 `set` 바로 다음에 떠야 한다. 너무 오래 기다리면 flusher thread가 그 사이에 버퍼를 써 버려서 `sync` 전인데도 값이 보일 수 있다.

덤프 범위를 `-n 16`으로 늘리면 `0x7FC`의 `s_checksum`까지 볼 수 있다. `metadata_csum`이 켜진 파일시스템이라면 `sync` 전후로 이 4바이트도 함께 바뀐다.

### 다시 마운트해도 남는가

마지막으로 값이 umount와 mount를 넘어 살아남는지 본다. 마운트할 때 커널은 superblock을 디스크에서 다시 읽으므로, 재마운트 뒤의 `get`은 디스크에 있던 값을 보여 준다.

```console
$ sudo umount /mnt/lab
$ hexdump -C -s 0x7f0 -n 12 disk.img
000007f0  00 00 00 00 00 00 00 00  ea 07 00 00              |............|
$ sudo mount -o loop disk.img /mnt/lab
$ ./labctl get /mnt/lab
s_lab_value = 2026
```

세 시험이 각각 확인하는 것은 다르다.

| 시험 | 읽는 곳 | 확인하는 것 |
|---|---|---|
| 저장하고 다시 읽기 | 메모리의 superblock | ioctl 경로와 권한 검사가 동작한다. |
| `sync` 전후의 덤프 | 디스크 이미지의 `0x7F8` | 값은 `set`이 아니라 `sync`에서 디스크에 닿는다. 필드의 위치와 바이트 순서가 계산과 같다. |
| 재마운트 뒤 조회 | 디스크에서 다시 읽은 superblock | 값이 on-disk 형식의 일부로 남았다. |

### 학번으로 해 보기

같은 절차를 2026 대신 자신의 학번으로 수행하고 `0x7F8`의 4바이트를 설명하는 것이 이번 과제다.

1. `sudo ./labctl set /mnt/lab <학번>`
2. `hexdump -C -s 0x7f0 -n 12 disk.img` (`sync` 전)
3. `sync` 뒤에 같은 `hexdump`
4. `umount`, `mount` 뒤에 `./labctl get /mnt/lab`

바이트를 읽는 방법은 2026과 같다. 예를 들어 값이 20261234라면 16진수로 `0x01352972`이고, 낮은 자리 바이트부터 놓이므로 디스크에는 `72 29 35 01`로 보인다.

```text
값            20261234 = 0x01352972
디스크의 순서  72  29  35  01          0x7F8 → 0x7FB
```

## 6. 복습문제

<details><summary>1. s_lab_value의 구조체 안 offset과 장치 offset은 각각 얼마인가?</summary>

구조체 안에서는 `0x3F8`이다. Superblock이 장치의 1,024(`0x400`)에서 시작하므로 장치 offset은 `0x400 + 0x3F8 = 0x7F8`, 10진수 2,040이다.

</details>

<details><summary>2. s_reserved[94]를 그대로 두고 s_lab_value만 추가하면 어떻게 되는가?</summary>

구조체가 1,028바이트가 되고 `s_checksum`이 `0x400`으로 밀려 1,024바이트 밖으로 나간다. `ext4_ioctl_lab_get()`의 `BUILD_BUG_ON(sizeof(struct ext4_super_block) != 1024)`가 참이 되어 커널 빌드가 실패한다.

</details>

<details><summary>3. 새 필드를 s_reserved의 맨 앞이 아니라 맨 끝에 둔 이유는 무엇인가?</summary>

커널은 새 on-disk 필드를 `s_reserved`의 앞에서부터 추가한다. 5.4.214의 `s_reserved[95]`가 6.6.8에서 `s_orphan_file_inum`과 `s_reserved[94]`로 바뀐 것이 그 예다. 앞 칸을 쓰면 이후 버전의 커널 필드와 자리가 겹칠 수 있다. 끝 칸은 `0x3F8`에 그대로 있고 가장 늦게 쓰인다.

</details>

<details><summary>4. 값 305419896(0x12345678)을 저장하고 sync한 뒤 0x7F8부터 4바이트를 덤프하면 무엇이 보이는가?</summary>

`78 56 34 12`다. `cpu_to_le32()`로 little-endian이 되어 낮은 자리 바이트 `0x78`이 가장 낮은 주소 `0x7F8`에 놓인다.

</details>

<details><summary>5. set 직후 ./labctl get은 2026을 내는데 hexdump에는 00 00 00 00이 보인다. 모순인가?</summary>

아니다. `get`은 메모리의 superblock(`sbi->s_es`)을 읽고 `hexdump`는 디스크 이미지를 읽는다. `set`은 버퍼를 고치고 dirty로 표시했을 뿐 디스크에 쓰지 않았다. `sync()`를 부르거나 flusher thread가 버퍼를 쓴 뒤에야 둘이 같아진다.

</details>

<details><summary>6. ext4_ioctl_lab_set()에서 ext4_superblock_csum_set() 호출을 빼면 무엇이 문제인가?</summary>

`s_lab_value`는 checksum 계산 범위(`0x000~0x3FB`) 안에 있다. Checksum을 다시 계산하지 않고 버퍼가 디스크에 써지면, `metadata_csum`이 켜진 파일시스템에서 superblock의 내용과 `s_checksum`이 맞지 않게 된다. 그 상태의 디스크를 마운트하면 `ext4_superblock_csum_verify()`가 다시 계산한 값과 저장된 값이 달라 손상된 superblock으로 판정한다.

</details>

<details><summary>7. 일반 사용자가 get은 할 수 있고 set은 할 수 없는 이유는 무엇인가?</summary>

`ext4_ioctl_lab_set()`은 맨 먼저 `capable(CAP_SYS_ADMIN)`을 검사해 권한이 없으면 `-EPERM`을 돌려준다. `ext4_ioctl_lab_get()`에는 권한 검사가 없다. 파일을 `O_RDONLY`로 열었는지는 이 구분과 관계가 없다.

</details>

<details><summary>8. labctl.c의 매크로를 _IOW('f', 61, uint64_t)로 잘못 적으면 set은 어떻게 되는가?</summary>

인자 크기가 번호에 들어가므로 값이 `0x4004663D`가 아니라 `0x4008663D`가 된다. 커널의 `switch`에 그 번호가 없어 `default`로 가고 `-ENOTTY`가 돌아온다. `perror("set")`은 "Inappropriate ioctl for device"를 출력하고 값은 바뀌지 않는다.

</details>

<details><summary>9. umount하지 않고 ./labctl get만 반복해서는 값이 디스크에 저장됐다고 말할 수 없는 이유는 무엇인가?</summary>

`get`은 메모리의 superblock에서 값을 읽기 때문이다. 디스크에 써지지 않았어도 같은 값이 나온다. 디스크에 있다는 것은 이미지의 `0x7F8`을 직접 덤프하거나, umount 뒤 다시 마운트해 디스크에서 읽어 온 값을 조회해야 확인된다.

</details>

<details><summary>10. 이 실습의 set과 커널의 label·UUID 변경 ioctl은 디스크에 쓰는 방식이 어떻게 다른가?</summary>

실습의 함수는 primary superblock의 버퍼를 고치고 `mark_buffer_dirty()`만 부른다. 디스크에 쓰는 시점은 `sync()`나 flusher thread에 달려 있고 백업 superblock은 고치지 않는다. 6.6.8의 `ext4_update_superblocks_fn()`은 journal transaction 안에서 primary를 고치고 `sync_dirty_buffer()`로 바로 쓰며, 백업 superblock도 함께 고친다.

</details>

## 부록: 수업 자료와 다른 점

이 글은 수업 자료의 예제와 순서를 따랐지만 몇 군데는 자료와 다르게 적거나 덧붙였다. 자료를 옆에 두고 볼 때 헷갈리지 않도록 모아 둔다.

- **구조체 발췌의 버전.** 자료의 구조체 그림은 Linux 6.12의 `fs/ext4/ext4.h`에서 가져온 것이고 6.6부터 6.17까지 같다고 적혀 있다. 실습 커널은 6.6.8이다. 이 글은 v6.6.8, v6.12, v6.17 세 태그에서 구조체의 끝 세 줄(`s_orphan_file_inum`, `s_reserved[94]`, `s_checksum`)이 같은 것을 확인했다.
- **"Practical Class 11".** 자료는 dirty 버퍼를 설명하며 "Practical Class 11의 dirty page와 같은 생각"이라고 적는다. [13주차 글의 dirty page 실습](/posts/linux-systems-week13-page-allocation-and-dirty-pages/#6-buffered-write와-dirty-page)을 가리킨다.
- **ioctl 번호를 두는 파일.** 자료는 두 매크로를 `fs/ext4/ext4.h`에 추가한다. 6.6.8에서 ext4의 기존 ioctl 번호는 `include/uapi/linux/ext4.h`에 정의되어 있고 `fs/ext4/ext4.h`가 그것을 include한다. 실습에서는 자료대로 `fs/ext4/ext4.h`에 두어도 된다.
- **빌드 절차.** [14주차 실습의 빌드 절차](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/#커널-빌드와-부팅)는 `SYSTEM_TRUSTED_KEYS`와 `SYSTEM_REVOCATION_KEYS`를 빈 문자열로 두고 `LOCALVERSION_AUTO`를 끄며 `update-grub`을 따로 실행한다. 이번 자료는 `SYSTEM_TRUSTED_KEYS`만 끈다. 배포판 설정을 복사해 빌드하다가 인증서 파일을 찾지 못해 멈추면 14주차 절차처럼 `SYSTEM_REVOCATION_KEYS`도 비운다. 재부팅했는데 부트 메뉴에 새 커널이 보이지 않으면 `sudo update-grub`을 실행한다.
- **hexdump의 마지막 줄.** `hexdump -C`는 덤프 끝에 마지막 offset(여기서는 `000007fc`)만 적힌 줄을 하나 더 출력한다. 자료의 출력 예는 그 줄을 뺀 것이다.
- **과제.** 학번을 값으로 실습을 수행하고 **단계마다 화면을 캡처**해, 제출자 식별 정보(이름·학번)와 함께 PDF로 낸다. `0x7F8`의 4바이트에 대한 설명을 포함한다.
- **자료에 없는 것.** 5.4.214와 6.6.8의 구조체 비교, ioctl 번호를 합친 수치와 비어 있는 번호의 확인, checksum 범위와 `ext4_superblock_csum_set()`을 부르는 이유, 커널의 label·UUID 변경 경로와의 비교, 디렉터리의 ioctl이 `ext4_ioctl()`로 들어온다는 점, `labctl.c`에 필요한 `#include` 목록, 12바이트 덤프를 필드별로 나눈 그림과 `-n 16`은 6.6.8 소스와 도구의 동작을 보고 덧붙인 것이다.
- **복습문제.** 자료에 있는 문제가 아니라 내용을 점검하려고 만든 문제다.

## 참고 자료

중앙대학교 리눅스 시스템 응용 설계(Systems and Storage Laboratory) 15주차 실습을 바탕으로 정리했다.

- 커널 소스 (v6.6.8): [`fs/ext4/ext4.h`](https://elixir.bootlin.com/linux/v6.6.8/source/fs/ext4/ext4.h), [`fs/ext4/ioctl.c`](https://elixir.bootlin.com/linux/v6.6.8/source/fs/ext4/ioctl.c), [`fs/ext4/super.c`](https://elixir.bootlin.com/linux/v6.6.8/source/fs/ext4/super.c), [`fs/ext4/dir.c`](https://elixir.bootlin.com/linux/v6.6.8/source/fs/ext4/dir.c), [`include/uapi/linux/ext4.h`](https://elixir.bootlin.com/linux/v6.6.8/source/include/uapi/linux/ext4.h). 구조체 끝부분은 v6.12와 v6.17의 `fs/ext4/ext4.h`와도 비교했다.
- 커널 문서: [ext4 Global Structures](https://docs.kernel.org/filesystems/ext4/globals.html), [Ioctl Numbers](https://docs.kernel.org/userspace-api/ioctl/ioctl-number.html).
- 도구와 시스템 콜: [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html), [sync(2)](https://man7.org/linux/man-pages/man2/sync.2.html), [capabilities(7)](https://man7.org/linux/man-pages/man7/capabilities.7.html), [hexdump(1)](https://man7.org/linux/man-pages/man1/hexdump.1.html), [dd(1)](https://man7.org/linux/man-pages/man1/dd.1.html), [od(1)](https://man7.org/linux/man-pages/man1/od.1.html).

앞선 내용: [week14 : EXT4 Metadata와 Disk Layout, PCP 우회 실습](/posts/linux-systems-week14-ext4-metadata-and-disk-layout/), [week13 : Page Allocation Fastpath와 Dirty Page 조절](/posts/linux-systems-week13-page-allocation-and-dirty-pages/).
