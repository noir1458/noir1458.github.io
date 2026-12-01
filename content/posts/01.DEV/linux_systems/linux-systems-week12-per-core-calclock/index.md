---
title: 'week12 : Per-core calclock'
slug: linux-systems-week12-per-core-calclock
publishedAt: '2026-11-29'
categories: Linux Systems
tags: [Linux, Profiling, calclock, PerCPU, fio, 리눅스응용설계]
description: '전역 변수에 누적하는 original calclock과 CPU별로 누적하는 per-core calclock을 비교하고, KTDEF·ktget·ktput·ktprint 매크로와 Assignment-11의 fio 비교 실험을 정리한다.'
math: true
---

[9주차](/posts/linux-systems-week9-scheduler/)에서는 함수 앞뒤의 시각 차이를 전역 변수에 더하는 `calclock`으로 `pxt4_file_write_iter()`를 계측했다. [11주차](/posts/linux-systems-week11-address-space-and-xarray/)에서는 같은 함수의 호출 횟수를 CPU 번호별로 나누어 세었다. 이번에는 두 생각을 합친다. **계측 결과를 CPU마다 따로 쌓고 출력할 때만 합치는** per-core calclock을 읽고, 계측 도구 자체가 성능을 얼마나 바꾸는지 fio로 비교한다.

매크로의 세부는 수업에서 안내한 공개 저장소의 `calclock.h`·`calclock.c`와 대조했다. 실습 환경은 앞선 글과 같은 Linux `5.4.214`와 `pxt4`·`jbd3` 모듈을 전제로 한다. 본문의 출력 수치는 수업에서 제시된 예시 화면의 값이며, 이 글에서 커널 빌드·모듈 적재·fio를 수행한 결과가 아니다.

## 1. 왜 calclock을 다시 만드는가

수업에서 제시된 주장은 두 문장이다.

- Original calclock을 커널에 넣으면 시스템 성능을 **떨어뜨릴 수 있다.**
- Per-core calclock을 넣으면 시스템 성능에 **큰 영향을 주지 않는다.**

이 주장에는 이유도 수치도 붙어 있지 않다. 이유는 뒤의 구현을 읽으며 추론해야 하고, 차이의 크기는 과제(Assignment-11)에서 fio로 직접 비교한다.

### Original calclock은 무엇을 공유하는가

Original calclock의 코드에는 전역 변수 `unsigned long long count, time;`이 있다. 어느 CPU에서 실행되든, 계측한 함수가 반환할 때마다 **모든 호출이 이 두 변수에 값을 더한다.** 9주차에 정리했듯 여러 스레드가 동시에 기록하므로 덧셈은 원자적으로 수행한다.

원자적 덧셈은 값이 틀리지 않게 해 줄 뿐, 비용이 없는 연산이 아니다. CPU는 메모리를 캐시 라인 단위로 가져와 쓰고, 어떤 코어가 한 줄에 쓰려면 그 줄을 독점해야 한다. 여러 코어가 같은 변수에 번갈아 쓰면 그 캐시 라인이 코어 사이를 계속 옮겨 다닌다(cache-line bouncing). [6주차](/posts/linux-systems-week6-synchronization/)에서 "같은 캐시 라인에 경쟁이 몰리면 atomic 연산 자체가 병목이 된다"고 한 상황이다. 계측 대상 함수가 코어마다 서로 다른 파일을 다루며 대체로 독립적으로 실행되더라도, 계측 코드가 모든 코어를 변수 두 개로 모으게 된다.

Per-CPU 변수는 이 공유를 없앤다. Linux 5.4의 `this_cpu_ops` 문서는 per-CPU 변수를 쓰는 이유를 성능으로 설명한다. 여러 프로세서가 같은 코드 경로를 동시에 지나도 각자 자기 변수만 갱신하므로 캐시 라인이 옮겨 다니지 않고, 그 대가로 값이 필요할 때 CPU별 값을 모두 더해야 한다. Per-core calclock이 택한 교환이 바로 이것이다.

```text
Original calclock                           Per-core calclock

CPU0 ─┐                                     CPU0 → [CPU0 슬롯: time, count]
CPU1 ─┼→ [전역 time, count]                 CPU1 → [CPU1 슬롯: time, count]
CPU2 ─┤    호출마다 원자적 덧셈              CPU2 → [CPU2 슬롯: time, count]
CPU3 ─┘                                     CPU3 → [CPU3 슬롯: time, count]
                                                      └ 출력할 때만 전체를 합산
```

위 설명은 수업에서 제시된 것이 아니라 두 구현의 차이와 커널 문서를 근거로 붙인 해석이다. 수업에서 나온 말은 "떨어뜨릴 수 있다"와 "큰 영향이 없다"까지다.

계측에는 한 가지 성질이 더 있다. **계측 코드도 측정 대상의 일부가 된다.** 계측이 느리면 측정한 함수 시간에도, fio의 처리량에도 그 비용이 섞인다. 과제가 함수 시간이 아니라 fio 처리량을 두 방식으로 비교하게 하는 이유다.

### 사용법은 일대일로 대응한다

계측하는 쪽의 코드는 모양이 거의 같다. 먼저 original이다.

```c
#include "calclock.h"

unsigned long long count, time;          /* 모든 CPU가 함께 쓰는 전역 변수 */
int foo(void) {
        int ret;
        struct timespec stopwatch[2];

        getrawmonotonic(&stopwatch[0]);
        ret = function_A();
        getrawmonotonic(&stopwatch[1]);
        calclock(stopwatch, &time, &count);

        return ret;
}
```

Per-core 쪽은 다음과 같다.

```c
#include "calclock.h"

KTDEF(function_A);                       /* CPU마다 하나씩 있는 calclock을 정의 */
int foo(void) {
        int ret;
        ktime_t stopwatch[2];

        ktget(&stopwatch[0]);
        ret = function_A();
        ktget(&stopwatch[1]);
        ktput(stopwatch, function_A);

        return ret;
}
```

결과를 출력하는 쪽은 차이가 더 크다. Original은 다른 파일에서 `extern unsigned long long count, time;`으로 전역 변수를 가져와 `printk()`의 형식 문자열을 직접 쓴다. Per-core는 선언 한 줄과 출력 매크로 한 줄이다.

```c
#include "calclock.h"

KTDEC(function_A);                       /* 다른 파일에서 정의한 calclock을 선언 */
void exit_module(void) {
        ktprint(1, function_A);
}
```

| 역할 | Per-core calclock | Original calclock |
|---|---|---|
| 누적값의 정의 | `KTDEF(func_name)` | `unsigned long long count, time` |
| 다른 파일에서의 선언 | `KTDEC(func_name)` | `extern unsigned long long count, time` |
| 시각의 자료형 | `ktime_t` | `struct timespec` |
| 시각 읽기 | `ktget` | `getrawmonotonic` |
| 누적 | `ktput` | `calclock` |
| 출력 | `ktprint(depth, func_name)` | 직접 작성한 `printk()` |

두 방식은 같은 시계를 읽는다. Linux 5.4의 `getrawmonotonic()`은 내부에서 `ktime_get_raw_ts64()`를 불러 `struct timespec`으로 바꾸는 호환용 함수이고, `ktget()`이 부르는 `ktime_get_raw()`도 같은 raw monotonic 시계(`CLOCK_MONOTONIC_RAW`)를 `ktime_t`로 돌려준다. 달라지는 것은 표현이다. `struct timespec`은 초와 나노초를 따로 담아서 9주차에 본 "1초를 빌려 오는" 뺄셈이 필요했지만, `ktime_t`는 나노초를 담은 부호 있는 64비트 정수 하나라서 두 값을 그냥 빼면 된다. 5.4의 timekeeping 문서는 `getrawmonotonic()`을 deprecated 목록에 두고 `ktime_get_raw()` 계열을 대체 수단으로 안내한다.

## 2. calclock.h의 뼈대와 per-CPU 변수

### 헤더의 구조와 CONFIG_CALCLOCK

Per-core calclock을 쓰려면 먼저 `CONFIG_CALCLOCK`을 정의한다. 아래는 헤더의 전체 구조에, 뒤에서 읽을 매크로가 들어갈 자리를 표시한 것이다.

```c
#ifndef __CALCLOCK_H
#define __CALCLOCK_H
#include <linux/ktime.h>
#include <linux/percpu.h>

#define CONFIG_CALCLOCK              /* 이 정의가 계측을 켠다 */

struct calclock {
        ktime_t time;
        unsigned long long count;
};

/* KTDEF, KTDEC */

#ifdef CONFIG_CALCLOCK               /* 저장소 파일에 있는 줄이다 */
/* ktget, ktput, ktprint의 실제 정의 */
#else /* !CONFIG_CALCLOCK */
#define ktget(clock)
#define ktput(localclock, funcname)
#define ktprint(depth, funcname)
#endif /* CONFIG_CALCLOCK */

#endif /* __CALCLOCK_H */
```

위 구조는 저장소의 `calclock.h`를 기준으로 적었다. 저장소 파일에는 `#define CONFIG_CALCLOCK`이 이미 들어 있다.

`CONFIG_CALCLOCK`이 정의되지 않으면 `ktget`·`ktput`·`ktprint`가 **빈 매크로**가 된다. 계측 호출을 소스에 남겨 둔 채 스위치 하나로 끌 수 있다는 뜻이다.

> [!NOTE]
> 이름이 `CONFIG_`로 시작하지만 `make menuconfig`에 나타나는 Kconfig 옵션이 아니라, 헤더 안에서 직접 `#define`한 매크로다. 끄려면 그 줄을 지우거나 주석으로 막고 모듈을 다시 빌드한다. 2026-11-30에 확인한 저장소 파일에서는 `struct calclock`과 `KTDEF`·`KTDEC`가 `#ifdef` 바깥에 있어서, 계측을 꺼도 per-CPU 변수 자체는 남는다.

### struct calclock

| 필드 | 자료형 | 담는 값 |
|---|---|---|
| `time` | `ktime_t` | 측정한 구간 길이의 누적값 |
| `count` | `unsigned long long` | 누적한 횟수 |

`count`를 "이 calclock이 그 스레드에 의해 호출된 횟수"로 읽으면 맞지 않는다. 뒤의 `KTDEF`가 만드는 것은 **스레드별이 아니라 CPU별** 구조체다. 한 스레드가 여러 CPU를 옮겨 다니면 그 스레드의 호출은 여러 슬롯에 나뉘어 쌓이고, 한 CPU에서 여러 스레드가 실행되면 한 슬롯에 섞여 쌓인다. 코드 기준으로 `count`는 "그 CPU에서 `ktput`이 실행된 횟수"다.

Linux 5.4에서 `ktime_t`는 `s64`, 즉 나노초 단위의 부호 있는 64비트 정수다. $2^{63}\,\mathrm{ns}$는 약 292년이므로 누적 시간 자체가 넘칠 걱정은 실습 규모에서 하지 않아도 된다.

### KTDEF와 KTDEC: CPU마다 하나씩 있는 변수

```c
#define KTDEF(funcname) \
        DEFINE_PER_CPU(struct calclock, funcname##_clock) = {0, 0}

#define KTDEC(funcname) \
        DECLARE_PER_CPU(struct calclock, funcname##_clock)
```

`##`는 전처리기의 토큰 붙이기 연산자다. `KTDEF(pxt4_file_write_iter);`는 다음과 같이 펼쳐진다.

```c
DEFINE_PER_CPU(struct calclock, pxt4_file_write_iter_clock) = {0, 0};
```

`DEFINE_PER_CPU`는 같은 이름의 변수를 **CPU마다 한 벌씩** 마련한다. `pxt4_file_write_iter_clock`이라는 이름 하나에 CPU 0의 것, CPU 1의 것이 따로 있고, 모두 `{0, 0}`으로 시작한다. 보통의 전역 변수처럼 이름으로 직접 읽고 쓰지 않고, 뒤에 나오는 `this_cpu_ptr()`·`per_cpu_ptr()` 같은 접근 매크로로 "어느 CPU의 것인지"를 정해서 쓴다.

`KTDEF`와 `KTDEC`의 관계는 전역 변수의 정의와 `extern` 선언의 관계와 같다.

| | 하는 일 | 두는 위치 | 개수 |
|---|---|---|---|
| `KTDEF(name)` | 저장 공간을 만든다 | 계측할 함수가 있는 파일 | 이름마다 한 번 |
| `KTDEC(name)` | 다른 파일의 것을 쓰겠다고 알린다 | 출력하는 파일 | 필요한 파일마다 |

걸리기 쉬운 지점을 정리한다.

- **이름은 꼬리표다.** 이름은 자유롭게 지을 수 있다. 실제 함수 이름과 같을 필요가 없지만 `KTDEF`·`KTDEC`·`ktput`·`ktprint`에 **같은 토큰**을 써야 같은 변수를 가리킨다. 다르게 쓰면 `어떤이름_clock`이 선언되지 않았다는 컴파일 오류가 난다. 이 형태의 오류를 보면 해당 이름의 `KTDEF`나 `KTDEC`가 빠졌는지 확인한다.
- **함수와 충돌하지 않는다.** `KTDEF(pxt4_file_write_iter)`가 만드는 변수의 이름은 `pxt4_file_write_iter_clock`이므로 함수 `pxt4_file_write_iter`와 겹치지 않는다.
- **같은 이름의 `KTDEF`를 두 파일에 쓰면 안 된다.** 정의가 두 번이 되어 링크 단계에서 충돌한다. 한 파일에서만 정의하고 나머지는 `KTDEC`를 쓴다.
- **세미콜론은 사용하는 쪽이 붙인다.** 매크로 본문에는 세미콜론이 없다. 사용 예에서는 모두 `KTDEF(function_A);`처럼 함수 바깥, 파일 범위에 놓여 있다.

## 3. ktget과 ktput: 구간을 재서 CPU별로 누적한다

### ktget: 지역 변수에 시각을 적는다

```c
static inline void ktget(ktime_t *clock)
{
        *clock = ktime_get_raw();
}
```

`ktget()`은 현재 시각을 읽어 인자로 받은 주소에 저장할 뿐이다. Local clock은 호출하는 함수의 지역 변수 `ktime_t stopwatch[2]`이고 `ktget()`에는 그 원소의 **주소**를 넘긴다.

- `stopwatch[0]`은 시작 시각, `stopwatch[1]`은 끝 시각이다. 사용 예에서는 `function_A()` 호출 앞뒤에 `ktget()`을 하나씩 둔다.
- 두 값은 **스택에 있는 지역 변수**다. 호출마다, 스레드마다 따로 존재하므로 시각을 읽는 단계에는 공유 데이터가 전혀 없다. 공유가 문제 되는 것은 누적 단계뿐이고, 그 단계를 `ktput`이 맡는다.
- 측정값은 두 시각 사이의 **경과 시간**이다. 그 사이에 잠들었거나 선점되어 기다린 시간도 포함된다. 9주차에 정리한 해석이 그대로 적용된다.

### ktput 한 줄씩 읽기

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

한 줄로 요약하면 "현재 per-core calclock을 얻고 시간 간격을 계산한다"이다. 인자는 `ktime_t` 지역 시계 배열과 calclock의 이름이다.

| 줄 | 하는 일 |
|---|---|
| `do { ... } while (0)` | 여러 문장을 한 문장처럼 쓰게 하는 매크로 관용구. `if` 뒤에 중괄호 없이 써도 깨지지 않는다 |
| `struct calclock *clock;` | 이번에 갱신할 슬롯을 가리킬 포인터 |
| `prmpt_enabled = preemptible();` | 지금 이 코드가 선점될 수 있는 상태인지 기록한다 |
| `preempt_disable();` | 선점될 수 있는 상태였다면 선점을 막는다. 이 뒤로는 다른 CPU로 옮겨지지 않는다 |
| `this_cpu_ptr(&(..._clock))` | **지금 실행 중인 CPU**의 슬롯 주소를 얻는다 |
| `__ktput(localclocks, &clock->time);` | 끝 시각에서 시작 시각을 뺀 값을 그 슬롯의 `time`에 더한다 |
| `clock->count++;` | 그 슬롯의 횟수를 1 늘린다. 원자적 연산이 아닌 보통의 증가다 |
| `put_cpu_ptr(&(..._clock));` | 앞에서 막았던 경우에만 선점을 다시 허용한다 |

`__ktput()`은 저장소의 `calclock.h`에 있으며, 확인한 내용은 세 단계다. 시작 시각이 끝 시각보다 뒤이면 `BUG_ON`으로 멈춘다. `ktime_sub()`로 차이를 구한다. `ktime_add_safe()`로 누적값에 더한다. `ktime_add_safe()`는 Linux 5.4에서 덧셈이 넘치면 상한값으로 고정하는 함수다. 따라서 `stopwatch[0]`과 `stopwatch[1]`의 순서를 바꿔 넣으면 음수가 조용히 누적되는 것이 아니라 `BUG_ON`에 걸려 커널 오류가 보고된다.

### 왜 선점을 막는가

`this_cpu_ptr()`로 주소를 얻은 뒤 `count++`를 마칠 때까지 CPU가 바뀌면 안 된다. 선점을 막지 않았다고 가정하면 다음 순서가 가능하다.

```text
태스크 A (CPU 2에서 실행)             태스크 B (CPU 2에서 실행)
clock = CPU 2 슬롯의 주소
  -- 선점되어 CPU 5로 옮겨짐 --
                                     clock = CPU 2 슬롯의 주소
CPU 5에서: count를 읽음 (10)          count를 읽음 (10)
CPU 5에서: 11을 씀                    11을 씀          → 두 번 불렸는데 1만 증가
```

A는 CPU 5에서 실행되면서 CPU 2의 슬롯을 고친다. "이 슬롯은 이 CPU에서만 고친다"는 전제가 깨지고, 원자적이지 않은 `count++`와 `time` 덧셈이 서로 덮어쓴다. Linux 5.4의 preempt-locking 문서가 첫째 규칙으로 드는 것이 이 상황이다. Per-CPU 데이터는 다른 CPU와의 잠금이 없는 대신, 접근하는 동안 선점을 막아야 한다.

선점을 막으면 그 CPU에서는 한 번에 한 태스크만 이 구간을 지나므로 잠금도 원자적 연산도 필요 없다. Per-core calclock이 가벼운 이유가 여기에 있다.

`preempt_disable()`의 짝이 `preempt_enable()`이 아니라 `put_cpu_ptr()`인 점도 눈에 띈다. Linux 5.4의 `put_cpu_ptr(var)`는 인자를 사용하지 않고 `preempt_enable()`만 호출하는 매크로다. 따라서 두 줄은 올바른 짝이다. 보통은 `get_cpu_ptr()`(선점 금지와 `this_cpu_ptr()`을 묶은 것)와 함께 쓰는데, 여기서는 앞쪽을 조건부로 만들기 위해 풀어 쓴 것으로 읽힌다.

`if (prmpt_enabled)`로 조건을 건 이유는 수업에서 설명되지 않았다. Linux 5.4의 `preemptible()`은 선점 카운터가 0이고 인터럽트가 켜져 있을 때만 참이다. 스핀락을 잡았거나 인터럽트를 끈 문맥에서 불렸다면 이미 CPU가 바뀔 수 없으므로 그대로 진행하고, 선점될 수 있는 문맥에서만 잠깐 막았다 푸는 구조로 볼 수 있다. `CONFIG_PREEMPT_COUNT`가 꺼진 커널에서는 `preemptible()`이 상수 0이라 두 `if`가 모두 건너뛰어진다. 그런 구성의 커널은 커널 코드를 임의의 지점에서 선점하지 않는다. 실습 커널이 어느 구성인지는 이 글에서 확인하지 않았다.

### ktget과 ktput 사이에 CPU가 바뀌면?

**막지 않으며, 막을 필요도 없다.** `ktget`과 `ktput` 사이에는 계측 대상 함수가 통째로 들어 있다. 그 함수는 잠들 수도 있고 다른 CPU로 옮겨질 수도 있다.

- 시작·끝 시각은 지역 변수에 있으므로 CPU가 바뀌어도 **구간 길이는 정확하다.**
- 구간은 `ktput`이 실행되는 순간의 CPU 슬롯에 더해진다. 즉 슬롯 하나의 값은 "그 CPU에서 실행된 시간"이 아니라 "**그 CPU에서 끝난 호출들의 구간 합**"이다.
- 그래서 CPU별 값 하나하나에는 큰 의미를 두지 않고 **합계만 읽는다.** `ktprint`가 CPU별 값을 따로 보여 주지 않고 합만 출력하는 것과 맞는다. CPU별 호출 분포가 필요하면 11주차의 `ds_monitoring`처럼 CPU 번호를 키로 따로 집계한다.

CPU가 두 개이고 호출이 두 번 있었다고 하자.

| 호출 | 시작 | 끝 | 시작한 CPU | `ktput`을 실행한 CPU |
|---|---:|---:|---|---|
| A | 1,000ns | 4,000ns | CPU 0 | CPU 1 (중간에 옮겨짐) |
| B | 2,000ns | 2,500ns | CPU 0 | CPU 0 |

CPU 0 슬롯은 `time=500, count=1`, CPU 1 슬롯은 `time=3,000, count=1`이 된다. A는 일부를 CPU 0에서 실행했지만 3,000ns 전부가 CPU 1에 기록된다. 합계는 `time=3,500ns, count=2`로 정확하다. 두 구간이 겹치므로 합계 3,500ns는 전체 경과 시간 3,000ns(1,000ns부터 4,000ns까지)보다 크다. 누적 구간 시간과 wall-clock을 구별해야 한다는 9주차의 주의가 그대로 적용된다.

### 그 밖의 주의

- 선점 금지는 **같은 CPU의 다른 태스크**만 막는다. 같은 이름의 calclock을 인터럽트 핸들러 안에서도 `ktput`한다면, 태스크의 갱신 도중에 끼어든 인터럽트가 같은 슬롯을 고칠 수 있다. 과제의 `pxt4_file_write_iter()`는 시스템 콜 경로에서 불리므로 해당하지 않지만, 다른 함수에 옮겨 쓸 때는 호출 문맥을 확인한다.
- `ktput`은 매크로라서 블록 안에 `clock`과 `prmpt_enabled`라는 지역 변수를 선언한다. 호출하는 쪽의 시계 배열 이름을 `clock`으로 지으면 매크로 안의 `clock`에 가려져 `__ktput(clock, ...)`에 의도한 배열이 전달되지 않는다. 예제처럼 `stopwatch`나 `localclock`을 쓴다.

## 4. ktprint: 출력할 때 합산한다

```c
#define ktprint(depth, funcname)                                                \
do {                                                                            \
        int cpu;                                                                \
        ktime_t timesum = 0;                                                    \
        unsigned long long countsum = 0;                                        \
                                                                                \
        for_each_online_cpu(cpu) {                                              \
                struct calclock *clock = per_cpu_ptr(&funcname##_clock, cpu);   \
                timesum += clock->time;                                         \
                countsum += clock->count;                                       \
        }                                                                       \
        __ktprint(depth, #funcname, timesum, countsum);                         \
} while (0)
```

| 줄 | 하는 일 |
|---|---|
| `for_each_online_cpu(cpu)` | 현재 online인 CPU 번호를 차례로 돈다 |
| `per_cpu_ptr(&..._clock, cpu)` | `this_cpu_ptr()`와 달리 **지정한 번호의 CPU** 슬롯 주소를 얻는다 |
| `timesum += ...`, `countsum += ...` | 모든 슬롯의 시간과 횟수를 더한다 |
| `#funcname` | 전처리기의 문자열화 연산자. 이름을 `"pxt4_file_write_iter"` 같은 문자열로 바꿔 출력에 쓴다 |
| `__ktprint(...)` | 합계를 형식에 맞춰 `printk()`한다. `calclock.c`에 구현되어 있다 |

인자는 둘이다. `depth`는 왼쪽에 넣을 "tab"의 개수이고, `funcname`은 calclock의 이름이다.

`__ktprint()`의 본문은 저장소의 `calclock.c`에 있다. 거기서 확인한 내용과 [뒤의 예시 출력](#화면-1-dmesg)을 맞춰 보면 한 줄의 구성은 다음과 같다.

```text
<depth만큼 들여쓰기><이름> is called <횟수> times, and the time interval is <누적 시간>ns (per thread is <나눈 값>ns) (<비율>%)
```

| 출력 항목 | 저장소 코드 기준의 의미 |
|---|---|
| 들여쓰기 | `depth` 한 단계마다 공백 네 칸. 탭 문자가 아니다 |
| 횟수 | 모든 online CPU 슬롯의 `count` 합. 세 자리마다 쉼표를 넣는다 |
| 누적 시간 | 모든 online CPU 슬롯의 `time` 합. 나노초 단위 |
| per thread | 누적 시간을 **`num_online_cpus()`로 나눈 값** |
| 비율 | 누적 시간 × 10000 ÷ (지금까지 출력한 것 중 가장 큰 누적 시간)을 정수로 계산해 소수 둘째 자리까지 표시 |

저장소 코드를 기준으로 출력을 읽을 때 조심할 점이다.

- **"per thread"는 스레드 수로 나눈 값이 아니다.** 나눗수는 online CPU 수다. fio의 `numjobs`를 CPU 수와 같게 맞추는 수업 규칙을 따르면 스레드당 평균과 같아지지만, job 수가 다르면 이름과 뜻이 어긋난다.
- **비율의 기준은 "가장 큰 값"이다.** `__ktprint()` 안의 정적 변수가 지금까지 본 최대 시간을 기억한다. 호출 계층을 출력할 때 가장 바깥 함수를 먼저 찍고 안쪽 함수를 더 깊은 `depth`로 찍으면, 안쪽 함수의 비율이 바깥 함수 대비로 나온다. 9주차의 계층 출력 예제와 같은 쓰임이다. `ktprint`를 하나만 호출하면 자기 자신이 기준이므로 비율은 **언제나** 100.00%다.
- **출력은 계측이 끝난 뒤에 한다.** `ktprint`는 잠금 없이 다른 CPU의 슬롯을 읽는다. 다른 CPU에서 아직 `ktput`이 실행 중이면 `time`과 `count`의 시점이 어긋난 값을 읽을 수 있다. 과제 절차가 umount와 rmmod 뒤에 결과를 보게 하는 것은 이 조건을 만족시킨다.
- **초기화 매크로는 없다.** 수업에서 다룬 매크로에도 저장소 파일에도 누적값을 0으로 되돌리는 것이 없다. 슬롯은 모듈을 적재할 때 0에서 시작하고 모듈을 제거하면 사라지므로, 실험을 다시 하려면 모듈을 다시 적재한다.

> [!NOTE]
> 합산 대상은 online CPU뿐이다. 계측 도중 offline이 된 CPU가 있다면 그 슬롯은 합계에서 빠진다. 또 비율 계산의 `누적 시간 × 10000`은 부호 있는 64비트 범위 안에서 이루어지므로 누적 시간이 약 $9.22\times10^{14}\,\mathrm{ns}$(약 256시간)를 넘으면 비율이 틀어질 수 있다. [뒤의 예시 화면](#화면-1-dmesg)에 나온 누적 시간은 그 한계의 1.4% 수준이다.

## 5. 실습: per-core와 original을 fio로 비교하기

### 무엇을 비교하는가

과제의 제목은 "Per-core vs Original Calclock"이고 단계는 셋이다. 단계에 나오는 Practical Class 8은 fio와 original calclock을 다룬 앞선 실습이고, original calclock은 [9주차](/posts/linux-systems-week9-scheduler/#calclock-호출-구간의-시간을-합산하기)에 정리했다.

1. **Per-core calclock**으로 `pxt4_file_write_iter()`를 프로파일링한다. pxt4 모듈을 빌드해 테스트 장치를 pxt4로 마운트하고, Practical Class 8을 참고해 fio를 실행한 뒤, 장치를 언마운트하고 모듈을 제거하고 `dmesg`로 결과를 확인한다.
2. **Original calclock**으로 같은 함수를 프로파일링한다. 방법은 Practical Class 8을 따르고 절차는 1과 같다.
3. 두 경우에 **fio가 측정한 pxt4의 성능**을 비교한다.

비교 대상이 calclock이 출력한 함수 시간이 아니라 **fio의 처리량**이라는 점이 핵심이다. 두 실험에서 파일시스템 코드는 같고, 달라지는 것은 계측 코드뿐이다. 처리량의 차이는 계측 방식이 만든 차이로 읽는다.

제출물은 다음과 같다.

| 제출 항목 | 내용 |
|---|---|
| 화면 1 | per-core calclock의 `ktprint()`가 남긴 `dmesg` 결과 |
| 화면 2 | per-core calclock을 넣은 상태에서 실행한 fio 결과 |
| 표 | Per-core와 Original 각각의 IOPS와 MB/s |

`calclock.h`와 `calclock.c`는 수업의 공개 저장소에서 받는다. 화면은 per-core 쪽만 요구하지만, 표의 Original 열을 채우려면 original calclock을 넣은 fio 수치가 있어야 한다.

### fio 조건

과제에는 fio 조건이 직접 적혀 있지 않고 Practical Class 8을 참조하게 되어 있다. 그 규칙은 [9주차](/posts/linux-systems-week9-scheduler/#fio-측정-조건)에 정리했다. 블록 크기 4K, `numjobs`는 CPU 수, 전체 크기는 RAM의 약 3배, 순차 I/O를 random I/O보다 먼저 실행하고 buffered random I/O는 두 번째 실행 결과를 쓴다는 것이다.

수업의 예시 화면에는 **sequential write를 수행한 뒤의 random write** 결과라는 설명이 붙어 있다. 한편 9주차의 과제 8은 buffered sequential write였다. 예시 표의 Original 칸에는 "[From previous class]"라고만 적혀 있어서, 과제 8에서 얻은 수치를 그대로 옮겨도 되는 것처럼 읽힐 수 있다. 그러나 I/O 패턴이 다른 두 결과를 나란히 놓으면 계측 방식의 차이와 패턴의 차이가 섞인다. 어떤 패턴으로 제출해야 하는지는 주어진 내용만으로 단정하지 않는다. **두 열을 같은 조건으로 측정해야 비교가 성립한다**는 점만 분명하다.

같게 맞출 조건은 job 파일(`rw`, `bs`, `direct`, `numjobs`, `size`), 테스트 장치와 `mkfs` 직후라는 초기 상태, 실행 순서, 커널과 모듈의 나머지 코드다.

### file.c에 넣기: `_internal` 래퍼

과제의 주의 사항은 세 가지를 요구한다.

- per-core와 original의 `calclock.h`는 **이름이 같고 내용이 다르다.** per-core로 프로파일링할 때는 original의 `calclock.h`를 pxt4 폴더 밖으로 옮긴다.
- `calclock.h`를 `./file.c`와 `./super.c`에 include한다.
- `./Makefile`의 `pxt4-y`에 `calclock.o`를 추가한다.

`file.c`는 다음과 같이 고친다. 원래 함수의 본문은 이름만 `pxt4_file_write_iter_internal()`로 바꿔 그대로 두고, 원래 이름으로는 시각을 재는 얇은 함수를 새로 만든다.

```c
#include "calclock.h"

/* 원래 함수의 본문. 이름만 _internal로 바꾼다 */
static ssize_t pxt4_file_write_iter_internal(struct kiocb *iocb, struct iov_iter *from)
{
        struct inode *inode = file_inode(iocb->ki_filp);
        /* ... 원래 코드 그대로 ... */
}

KTDEF(pxt4_file_write_iter);

/* 원래 이름을 이어받은 래퍼 */
static ssize_t pxt4_file_write_iter(struct kiocb *iocb, struct iov_iter *from)
{
        ssize_t ret;
        ktime_t localclock[2];

        ktget(&localclock[0]);
        ret = pxt4_file_write_iter_internal(iocb, from);
        ktget(&localclock[1]);
        ktput(localclock, pxt4_file_write_iter);

        return ret;
}
```

`_internal` 함수의 본문 첫 줄은 Linux 5.4.214의 `ext4_file_write_iter()` 첫 줄을 따라 `file_inode(iocb->ki_filp)`로 적었다. 실제 작업에서는 줄을 새로 쓰는 것이 아니라 **기존 함수의 이름만 바꾼다.**

이 패턴의 이유와 주의점을 정리하면 다음과 같다.

- **반환 경로가 여러 개다.** 5.4.214의 `ext4_file_write_iter()`에는 오류나 특수 경로에서 일찍 반환하는 `return`이 여러 곳에 있다. 본문 안에 계측 코드를 넣으면 `return`마다 끝 시각을 재야 한다. 래퍼로 감싸면 어느 경로로 나오든 한 지점에서 잰다.
- **파일 연산 표를 고칠 필요가 없다.** `file_operations`의 `.write_iter`는 여전히 원래 이름을 가리키고, 그 이름이 이제 래퍼다.
- **순서가 중요하다.** `_internal` 함수가 래퍼보다 위에 있어야 선언 없이 호출할 수 있다. `KTDEF`는 두 함수 사이, 파일 범위에 둔다.
- **반환값은 그대로 전달한다.** 래퍼가 `ret`을 바꾸거나 버리면 쓰기 동작이 달라진다.

9주차의 original 계측도 같은 래퍼 구조였다. 따라서 두 실험 사이에 바뀌는 곳은 다음 정도다.

| 위치 | Original calclock | Per-core calclock |
|---|---|---|
| `calclock.h`, `calclock.c` | Practical Class 8의 파일 | 저장소의 per-core 파일 |
| `file.c` 전역 | 누적용 전역 변수 두 개 | `KTDEF(pxt4_file_write_iter);` |
| `file.c` 래퍼 | `struct timespec`, `getrawmonotonic()`, `calclock()` | `ktime_t`, `ktget()`, `ktput()` |
| `super.c` | `extern` 선언과 직접 쓴 `printk()` | `KTDEC(...)`와 `ktprint(...)` |
| `Makefile` | `pxt4-y`에 `calclock.o` | 같음 |

### super.c와 Makefile

`super.c`에 넣을 코드는 따로 주어지지 않는다. [앞의 사용 예](#사용법은-일대일로-대응한다)가 모듈 종료 함수에서 `KTDEC`와 `ktprint`를 쓰고, 위의 세 가지 요구 가운데 `super.c`에 헤더를 include하라는 것이 있으므로 둘을 이으면 된다. 9주차 과제 8에서 출력 위치는 `pxt4_exit_fs()`였다.

```c
/* super.c: 앞의 exit_module 예를 pxt4에 옮긴 스케치 */
#include "calclock.h"

KTDEC(pxt4_file_write_iter);

static void __exit pxt4_exit_fs(void)
{
        ktprint(1, pxt4_file_write_iter);
        /* ... 기존 정리 코드 ... */
}
```

```text
# Makefile: pxt4-y의 객체 목록 끝에 calclock.o를 더한다 (목록의 나머지는 생략)
pxt4-y := ... calclock.o
```

`ktget`과 `ktput`은 헤더 안의 inline 함수와 매크로라서 헤더만으로 동작하지만, `ktprint`가 부르는 `__ktprint()`는 `calclock.c`에 있다. `calclock.o`를 링크하지 않으면 이 심볼을 찾지 못한다.

### 같은 이름, 다른 내용

2026-11-30에 확인한 저장소의 `calclock.h` 끝에는 `calclock(a, b, c)`와 `CALCLOCK_DEF(a)`를 **빈 매크로로 정의하는 줄**이 있다. per-core 헤더를 include한 파일에 original 방식의 `calclock(stopwatch, &time, &count);` 호출이 남아 있으면 오류 없이 사라진다는 뜻이다. 빌드는 되지만 아무것도 누적되지 않아 횟수와 시간이 0으로 출력될 수 있다. 반대로 per-core 매크로의 정의가 없는 헤더를 둔 채 `KTDEF`나 `ktput`을 쓰면 컴파일이 실패한다.

헤더만이 아니라 구현 파일도 두 방식 모두 `calclock.c`라는 이름을 쓴다. 실험을 바꿀 때는 헤더와 구현을 한 쌍으로 교체하고, 다시 빌드한 모듈이 실제로 적재되었는지 확인한다. 두 실험용 폴더를 따로 두면 섞일 일이 줄어든다.

### 실행 순서

모듈을 빌드한 뒤 잊지 말아야 할 순서다.

```bash
# 장치와 경로는 예시이며 실제 실습 장치로 바꾼다
sudo insmod pxt4.ko                        # 수업의 표기: insmod [module.ko]
sudo mkfs -t ext4 /dev/<실습용-장치>        # 수업의 예: /dev/nvme0n1
sudo mount -t pxt4 /dev/<실습용-장치> /mnt/test
fio <job 파일>
sudo umount /mnt/test
sudo rmmod pxt4                            # 수업의 표기: rmmod [module.ko]
dmesg                                      # ktprint가 남긴 줄을 확인
```

- `mkfs`는 장치의 기존 내용을 지운다. 장치 이름은 위의 예를 그대로 쓰지 말고 실습용으로 추가한 디스크를 확인해서 넣는다. 매 실험 전에 `mkfs`를 다시 하면 두 실험이 같은 초기 상태에서 출발한다는 장점도 있다.
- `mkfs -t ext4`로 디스크 형식을 만들고 `mount -t pxt4`로 그 형식을 해석할 구현을 고르는 구조는 [5주차](/posts/linux-systems-week5-synchronization/#새-디스크와-마운트)와 같다.
- 위 블록에는 `jbd3`가 없다. 5주차 구성에서 pxt4는 jbd3에 의존하므로 적재는 jbd3 다음에 pxt4, 제거는 그 반대 순서다.
- **결과는 `rmmod` 뒤에 나온다.** 위 순서도 마지막 단계를 `dmesg` 확인으로 둔다. `ktprint`를 모듈 종료 함수에 두었으므로 fio가 끝난 것만으로는 출력되지 않는다. 언마운트하지 않으면 모듈이 사용 중이라 제거되지 않는다.

위 순서를 per-core와 original에 대해 한 번씩, 같은 job 파일로 반복한다.

## 6. 예시 화면 읽기

아래 값은 모두 **수업에서 제시된 예시 화면**에서 옮긴 것이다. fio 화면에는 2023년 날짜가 찍혀 있고 job 수가 128이다. 수업 VM에서 같은 숫자가 나올 것으로 기대하지 않는다.

### 화면 1: dmesg

한쪽 터미널에서 `umount`와 `rmmod`를 실행하고, 다른 쪽 커널 로그에 다음 한 줄이 나타난 모습이다.

```text
pxt4_file_write_iter is called 100,663,296 times, and the time interval is 12,912,089,604,147ns (per thread is 100,875,700,032ns) (100.00%)
```

### 화면 2: fio

fio 화면에서 해석에 쓰는 줄만 추렸고, 줄 안의 일부 항목도 생략했다. 백분위 줄은 여러 줄에 걸친 원래 표에서 네 값만 골라 한 줄로 적은 것이다.

```text
file1: (groupid=0, jobs=128): err= 0
  write: IOPS=967k, BW=3777MiB/s (3960MB/s)(384GiB/104119msec)
    clat (nsec): min=1082, max=293326k, avg=128718.91, stdev=3361997.34
    clat percentiles (nsec): 50.00th=[3120], 99.00th=[211968], 99.90th=[69730304], 99.99th=[109576192]
  cpu          : usr=0.14%, sys=7.84%
  issued rwts: total=0,100663296,0,0
  WRITE: bw=3777MiB/s (3960MB/s), io=384GiB (412GB), run=104119-104119msec
```

### 화면 3: 비교 표

| Throughput | Per-core Calclock | Original Calclock |
|---|---|---|
| IOPS | 967k | [From previous class] |
| MB/s | 3960MB/s | [From previous class] |

표에 옮길 값은 fio 출력 `write:` 줄의 `IOPS`와 `BW`다. Original 열은 예시에서도 비어 있다. 즉 **수업의 예시에는 두 방식의 차이를 보여 주는 수치가 없다.** [1절](#1-왜-calclock을-다시-만드는가)의 주장이 맞는지는 각자의 측정으로 확인하게 되어 있다.

단위도 맞춘다. fio는 `3777MiB/s (3960MB/s)`처럼 2진 단위와 10진 단위를 함께 보여 준다. 표의 행 이름이 MB/s이고 예시가 괄호 안의 3960을 옮겼으므로, 두 열 모두 괄호 안의 값을 쓴다.

### 숫자끼리 맞춰 보기

예시 화면의 값들이 서로 맞는지 다시 계산했다.

| 항목 | 화면의 값 | 다시 계산한 값 |
|---|---|---|
| 호출 횟수 | 100,663,296 | 384GiB ÷ 4KiB = 100,663,296 |
| fio가 발행한 write 수 | 100,663,296 | 호출 횟수와 같다 |
| IOPS | 967k | 100,663,296 ÷ 104.119s ≈ 966,810 |
| BW | 3777MiB/s (3960MB/s) | 384GiB ÷ 104.119s ≈ 3,776.6MiB/s ≈ 3,960.1MB/s |
| per thread | 100,875,700,032ns | 12,912,089,604,147 ÷ 128의 몫 |

첫 줄의 4KiB는 화면에 적힌 값이 아니라 수업 규칙의 블록 크기를 넣은 것이며, 그렇게 넣었을 때 횟수가 정확히 맞는다. 이 예시에서는 `write()` 한 번이 계측 함수 호출 한 번에 대응했다. 384GiB를 128개 job으로 나누면 job당 3GiB다.

per thread 값은 누적 시간을 128로 나눈 몫과 일치한다. [4절](#4-ktprint-출력할-때-합산한다)에서 본 대로 저장소 코드의 나눗수는 online CPU 수다. 그 코드로 찍은 화면이라면 online CPU가 128개였다는 뜻이고, fio의 job 수 128과 같다.

호출 한 번의 평균 구간 길이는 화면에 없지만 구할 수 있다.

$$
\frac{12{,}912{,}089{,}604{,}147\,\mathrm{ns}}{100{,}663{,}296} \approx 128{,}270\,\mathrm{ns}
$$

fio가 보고한 평균 완료 지연 `clat avg`는 128,718.91ns다. 커널 안에서 잰 함수 구간의 평균과 사용자 공간에서 잰 I/O 한 번의 평균이 약 449ns, 비율로 0.35% 차이다. 이 워크로드에서 `write()` 한 번의 시간은 거의 전부 `pxt4_file_write_iter()` 안에서 흘렀다고 읽을 수 있다. 서로 다른 도구의 값이 맞아떨어지는지 보는 것은 계측을 제대로 넣었는지 점검하는 방법이기도 하다.

마지막으로 per thread 값을 실행 시간과 비교한다.

$$
\frac{100.876\,\mathrm{s}}{104.119\,\mathrm{s}} \approx 0.969
$$

job 수와 online CPU 수가 같다고 보면, 스레드 하나가 평균적으로 실행 시간의 약 97%를 이 함수 구간에서 보냈다. 그런데 fio가 보고한 `sys`는 7.84%다. 구간의 경과 시간 대부분은 CPU를 쓴 시간이 아니라 **기다린 시간**이었다고 읽힌다. 백분위도 같은 방향을 가리킨다. 중앙값은 3,120ns인데 평균은 128,719ns이고, 99.9번째 백분위는 약 69.7ms다. 평균을 끌어올린 것은 드물게 나오는 아주 긴 호출이다. 그 대기가 어디에서 생기는지는 이 화면만으로 알 수 없다. 다음 주차 실습이 쓰기 경로 안의 `balance_dirty_pages_ratelimited()`를 calclock으로 재는 것이 이 질문과 이어진다.

### 결과를 해석할 때

표를 채운 뒤 결론을 쓸 때의 주의다.

- per-core 결과 하나만으로는 "오버헤드가 작다"고 말할 수 없다. 같은 조건의 original 결과와 나란히 놓아야 한다.
- 한 번의 fio 실행에는 편차가 있다. 차이가 작게 나오면 반복 측정 없이 우열을 단정하지 않는다.
- 두 방식 모두 호출마다 시계를 두 번 읽는다. 달라지는 것은 누적 방식이므로, 코어 수가 적은 VM에서는 두 방식의 차이가 작게 나타날 수 있다. 이 문장은 구조에서 나온 예상이며 측정한 결과가 아니다.

## 7. 복습문제

<details><summary>1. Original calclock과 per-core calclock은 누적값을 각각 어디에 두는가?</summary>

Original은 전역 변수 두 개에 두고 모든 CPU의 호출이 그 변수에 원자적으로 더한다. Per-core는 CPU마다 한 벌씩 있는 `struct calclock`에 두고, 각 호출은 `ktput`을 실행한 CPU의 슬롯만 고친다.

</details>

<details><summary>2. file.c에서 KTDEF로 정의한 calclock을 super.c에서 출력하려면 무엇이 필요한가?</summary>

`super.c`에 `calclock.h`를 include하고 같은 이름으로 `KTDEC(...)`를 쓴 뒤 `ktprint(...)`를 호출한다. `super.c`에도 `KTDEF`를 쓰면 정의가 두 번이 된다. Makefile의 `pxt4-y`에는 `calclock.o`가 있어야 `__ktprint()`가 링크된다.

</details>

<details><summary>3. ktget과 ktput 사이에 스레드가 다른 CPU로 옮겨지면 측정한 구간 길이가 틀어지는가?</summary>

틀어지지 않는다. 시작·끝 시각은 스택의 지역 변수에 있다. 다만 구간은 `ktput`을 실행한 CPU의 슬롯에 더해지므로 CPU별 값 하나하나는 "그 CPU에서 쓴 시간"이 아니다. 합계만 의미를 갖는다.

</details>

<details><summary>4. ktput이 선점을 막는 구간은 어디이며 왜 필요한가?</summary>

현재 CPU의 슬롯 주소를 얻는 순간부터 `time`과 `count`의 갱신을 마칠 때까지다. 그 사이에 다른 CPU로 옮겨지면 남의 슬롯을 원자적이지 않은 연산으로 고치게 되어 갱신이 유실될 수 있다.

</details>

<details><summary>5. ktprint 출력의 per thread 값은 무엇으로 나눈 값인가?</summary>

저장소의 `calclock.c` 기준으로 누적 시간을 online CPU 수로 나눈 값이다. fio의 job 수가 CPU 수와 같을 때만 스레드당 평균과 일치한다.

</details>

<details><summary>6. ktprint를 한 번만 호출하면 비율이 항상 100.00%인 이유는?</summary>

비율의 분모가 지금까지 출력한 것 중 가장 큰 누적 시간이기 때문이다. 하나만 출력하면 자기 자신이 분모다. 여러 함수를 계층으로 출력할 때는 가장 바깥 함수를 먼저 찍어야 안쪽 함수의 비율이 뜻을 갖는다.

</details>

<details><summary>7. 예시 화면의 누적 시간 12,912,089,604,147ns와 횟수 100,663,296으로 호출당 평균을 구하면?</summary>

약 128,270ns다. 같은 화면의 fio `clat avg` 128,718.91ns와 약 449ns 차이로 가깝다. 이 값은 수업의 예시이며 직접 측정한 값이 아니다.

</details>

<details><summary>8. per-core의 calclock.h를 include한 채 original 방식의 calclock(...) 호출을 남겨 두면 어떻게 되는가?</summary>

확인한 저장소 헤더에서는 `calclock(a, b, c)`가 빈 매크로라서 호출이 오류 없이 사라진다. 빌드는 되지만 누적이 일어나지 않는다. 헤더와 `calclock.c`를 한 쌍으로 교체하고 계측 코드도 그 방식에 맞춰야 한다.

</details>

<details><summary>9. 비교 표의 두 열을 채울 때 반드시 같아야 하는 것은?</summary>

fio job 조건(`rw`, `bs`, `direct`, `numjobs`, `size`), 테스트 장치와 초기 상태, 실행 순서, 계측 외의 커널·모듈 코드다. I/O 패턴이 다른 과거 결과를 그대로 옮기면 계측 방식의 차이만 분리해 볼 수 없다.

</details>

<details><summary>10. fio가 끝났는데 dmesg에 ktprint의 줄이 없다. 무엇부터 확인하는가?</summary>

언마운트와 모듈 제거를 했는지 확인한다. `ktprint`는 모듈 종료 함수에 있으므로 `rmmod`가 끝나야 출력된다. 그다음 수정한 모듈이 실제로 적재되었는지, 종료 함수에 `ktprint`를 넣었는지 본다.

</details>

## 부록: 수업 자료와 다른 점

이 글은 수업 자료의 예제와 순서를 따랐지만 몇 군데는 자료와 다르게 적었다. 자료를 옆에 두고 볼 때 헷갈리지 않도록 모아 둔다.

- **실습 번호.** 이 실습의 번호는 `Practical Class 11`, 과제는 `Assignment-11`이다. **12주차와 실습 번호 11은 서로 다른 번호**다. 다음 주차 실습 자료의 표지에도 같은 `Practical Class 11`·`Assignment-11`이 적혀 있어 번호 표기가 겹친다. 12주차에는 별도의 강의 자료 없이 이 실습 자료 하나만 있다.
- **Original calclock의 출처 표기.** 자료의 한 곳은 original calclock을 "practical class 7-a"의 것이라고 적었지만, 다른 곳은 `[Practical Class 8]`을 참조하라고 한다. 이 블로그에서 original calclock을 정리한 것도 Practical Class 8의 내용이다. 두 표기가 다르다는 사실만 기록한다.
- **사용법 대응표.** 정의·자료형·시각 읽기·누적의 네 행과 선언 행은 자료의 표에 있다. 출력 행은 두 코드를 비교해 이 글에서 덧붙였다.
- **`#ifdef CONFIG_CALCLOCK`.** 헤더 구조를 보여 주는 코드 상자는 중간을 주석 한 줄로 줄이면서 `#ifdef CONFIG_CALCLOCK`도 함께 빠졌다. 상자만 보면 `#else`가 맨 위의 include guard와 짝을 이루는 것처럼 읽히므로, 저장소의 `calclock.h`를 기준으로 줄을 복원해 읽는다.
- **`count`의 설명.** 자료는 `count`를 "이 calclock이 그 스레드에 의해 호출된 횟수"라는 취지로 설명한다. `KTDEF`가 만드는 것은 CPU별 구조체이므로 본문은 코드 기준으로 적었다.
- **Local clock.** 자료는 "local clock은 `ktime_t`의 포인터"라고 표현했다. 정확히는 호출하는 함수의 지역 변수 `ktime_t stopwatch[2]`가 local clock이고 `ktget()`에는 그 원소의 주소를 넘긴다.
- **`depth`의 "tab".** 자료는 `depth`를 왼쪽에 넣을 "tab"의 개수라고 설명한다. 저장소 코드가 넣는 것은 탭 문자가 아니라 단계마다 공백 네 칸이다.
- **`struct inode *inode = file_inode;`.** `file.c` 수정 예의 코드 상자는 `_internal` 함수의 본문 첫 줄을 이렇게 줄여 적었고 나머지를 말줄임표로 생략했다. 그대로는 컴파일되는 코드가 아니다.
- **`–t`.** 실행 순서의 일부 명령은 옵션이 `–t`처럼 **긴 줄표**(en dash)로 조판되어 있다. 복사해 붙이면 옵션으로 인식되지 않으므로 하이픈 `-t`로 직접 입력한다.
- **`sudo`와 `jbd3`.** 자료의 실행 순서에는 `sudo`와 `jbd3`가 적혀 있지 않다. 본문 블록의 `sudo`는 예시 화면의 명령을 따른 것이다.
- **자료에 없는 것.** 두 주장의 이유와 두 방식의 차이를 보여 주는 수치, `__ktput()`과 `__ktprint()`의 본문, `if (prmpt_enabled)`로 조건을 건 이유, 래퍼 패턴의 이유, `super.c`에 넣을 코드, fio 조건은 자료에 적혀 있지 않다. 이름이 같은 파일로 자료가 언급한 것도 헤더뿐이다. 본문의 해당 부분은 저장소 코드와 Linux 5.4.214의 소스·문서, 앞선 실습을 근거로 적었다.
- **예시 화면.** 자료는 fio 출력의 `write:` 줄에 표시를 하고 비교 표로 화살표를 그어, 표에 옮길 값이 이 줄의 `IOPS`와 `BW`임을 보인다. 표의 Original 칸은 자료에서도 "[From previous class]"로 비어 있다. 화면을 옮기면서 프롬프트의 사용자·호스트 이름은 옮기지 않았다.
- **과제 제출 형식.** 화면 두 개와 표를 이름과 학번을 넣은 PDF로 낸다.
- **복습문제.** 자료에 있는 문제가 아니라 복습용으로 만든 보충 질문이다.

## 참고 자료

중앙대학교 리눅스 시스템 응용 설계(Systems and Storage Laboratory) 12주차 실습을 바탕으로 정리했다.

- 실습 코드: [syslab-CAU/CAU-CSE-LinuxApplicationsPracticalClass](https://github.com/syslab-CAU/CAU-CSE-LinuxApplicationsPracticalClass)의 `calclock.h`, `calclock.c`. 2026-11-30에 확인한 내용이며 이후 바뀔 수 있다.
- 커널 소스 (v5.4.214): [`percpu-defs.h`](https://elixir.bootlin.com/linux/v5.4.214/source/include/linux/percpu-defs.h), [`preempt.h`](https://elixir.bootlin.com/linux/v5.4.214/source/include/linux/preempt.h), [`ktime.h`](https://elixir.bootlin.com/linux/v5.4.214/source/include/linux/ktime.h), [`timekeeping32.h`](https://elixir.bootlin.com/linux/v5.4.214/source/include/linux/timekeeping32.h), [`hrtimer.c`의 `ktime_add_safe()`](https://elixir.bootlin.com/linux/v5.4.214/source/kernel/time/hrtimer.c), [`fs/ext4/file.c`](https://elixir.bootlin.com/linux/v5.4.214/source/fs/ext4/file.c).
- 커널 문서 (v5.4.214): [`this_cpu_ops.txt`](https://elixir.bootlin.com/linux/v5.4.214/source/Documentation/this_cpu_ops.txt), [`preempt-locking.txt`](https://elixir.bootlin.com/linux/v5.4.214/source/Documentation/preempt-locking.txt), [Linux 5.4 timekeeping](https://www.kernel.org/doc/html/v5.4/core-api/timekeeping.html).

앞선 내용: [week9 : Scheduler](/posts/linux-systems-week9-scheduler/), [week11 : Address Space와 XArray](/posts/linux-systems-week11-address-space-and-xarray/), [week6 : Synchronization](/posts/linux-systems-week6-synchronization/), [week5 : Synchronization](/posts/linux-systems-week5-synchronization/).

다음 내용: [week13 : Page Allocation Fastpath와 Dirty Page 조절](/posts/linux-systems-week13-page-allocation-and-dirty-pages/).
