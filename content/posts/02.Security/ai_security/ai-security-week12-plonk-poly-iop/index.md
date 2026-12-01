---
title: '19. Week 12: Plonk의 지정 순열 검사와 전체 Poly-IOP'
slug: ai-security-week12-plonk-poly-iop
publishedAt: '2026-11-30'
categories: Modern Cryptography
tags: [SNARK, Plonk, Polynomial IOP, Permutation, Arithmetic Circuit, 인공지능보안]
description: '위치와 값의 쌍을 두 번째 변수로 묶어 지정 순열 검사를 비율 ProdCheck로 줄이고, computation trace·selector·배선 순열로 Plonk Poly-IOP 전체를 조립한다.'
math: true
draft: false
---

[Week 11](/posts/ai-security-week11-plonk-proof-gadgets/)에서는 ZeroTest와 ProdCheck를 만들고, 두 평가 벡터가 **어떤 순열로든** 서로 같다는 순열 검사까지 갔다. 회로의 배선을 검사하려면 한 단계가 더 필요하다. 아무 순열이 아니라 **회로가 정해 둔 바로 그 순열**이어야 한다. 이번 글은 그 지정 순열 검사(prescribed permutation check)를 만들고, 지금까지의 도구를 조립해 임의의 산술회로에 대한 Plonk Poly-IOP를 완성한다. Poly-IOP를 PCS와 Fiat-Shamir로 SNARK로 옮기는 과정은 [Week 9](/posts/ai-security-week9-kzg-and-polynomial-iop/)에서 다뤘으므로 여기서는 연결만 한다.

글은 네 부분으로 이어진다. 지정 순열 검사와 도구 요약, computation trace와 그 다항식 인코딩, 네 가지 유효성 검사와 전체 프로토콜, 보안 정리와 SNARK 변환이다. 정리의 증명과 오류 상한 $7|C|/p$의 유도, 영지식으로 만드는 방법, custom gate나 lookup 같은 확장, 구체적인 opening batching은 다루지 않는다.

표기는 Week 11 글을 그대로 잇는다. 이 글에서 쓰는 기호는 다음과 같다.

| 기호 | 역할 |
| --- | --- |
| $\langle f\rangle$ | 다항식 oracle |
| $Y$ | 값을 근으로 만드는 변수. Week 11 글의 $Y$와 같다 |
| $Z$ | 위치와 값을 한 인수로 묶는 변수 |
| $\beta$ | 첫 변수 $Y$에 대입하는 무작위 값. Week 11 글의 $\beta$와 같은 역할 |
| $\gamma$ | 둘째 변수 $Z$에 대입하는 무작위 값. 이번에 새로 생긴 challenge |
| $r$ | ProdCheck·ZeroTest 안의 평가점. Week 11 글과 같다 |

대문자 $X,Y,Z$는 형식 변수이고, 소문자 $a,y$는 $\Omega$의 원소다.

## 1. 지정 순열 검사: 위치와 값을 함께 비교한다

### 지정 순열 검사의 목표

$\Omega=\{1,\omega,\ldots,\omega^{k-1}\}$ 위의 함수 $W:\Omega\to\Omega$가 **순열**이라는 것은 전단사라는 뜻이다. 각 위치 $\omega^i$가 어떤 위치 $\omega^j$로 가고, 서로 다른 두 위치가 같은 곳으로 가지 않는다. $k=3$인 예를 하나 들면

$$
W(\omega^0)=\omega^2,\qquad W(\omega^1)=\omega^0,\qquad W(\omega^2)=\omega^1
$$

이다. $f,g\in\mathbb F_p^{(\le d)}[X]$이고 검증자가 $\langle f\rangle,\langle g\rangle,\langle W\rangle$를 가지고 있을 때 증명할 것은

$$
\boxed{f(y)=g(W(y))\quad\text{for all }y\in\Omega}
$$

이다. $f$의 $y$번째 값이 $g$의 $W(y)$번째 값과 같다는 뜻이므로, $g(\Omega)$를 **지정된 $W$로** 재배열한 것이 $f(\Omega)$다. 방향을 뒤집어 $g(y)=f(W(y))$로 읽으면 다른 주장이 된다.

$W$는 원래 $k$개 점 위의 대응표다. Oracle로 주려면 $\Omega$의 각 점에서 그 표와 값이 같은 다항식이어야 하므로, $k$개 점을 보간한 차수 $k$ 미만의 다항식을 $W$라고 부른다. $\Omega$ 밖에서 $W(r)$는 그 다항식의 값일 뿐 "위치"라는 뜻이 없다.

| | Week 11의 순열 검사 | 지정 순열 검사 |
| --- | --- | --- |
| 주장 | $f(\Omega)$와 $g(\Omega)$가 같은 다중집합 | 주어진 $W$에 대해 $f(y)=g(W(y))$ |
| 순열 | 어떤 것이든 하나 존재하면 된다 | 미리 주어진 하나 |
| 검증자가 가진 것 | $\langle f\rangle,\langle g\rangle$ | $\langle f\rangle,\langle g\rangle,\langle W\rangle$ |

순열을 지정해야 하는 이유는 배선이다. Plonk에서 $W$는 회로의 연결을 담는다. "3번 게이트의 출력이 7번 게이트의 입력이다"가 "이 두 칸의 값이 같아야 한다"로 바뀐다. 순열을 지정한다는 것은 연결 관계를 고정한다는 뜻이고, 검증자는 그 $W$를 oracle로 갖는다.

### ZeroTest를 바로 쓰면 왜 비싼가

가장 먼저 떠오르는 방법은 $f(y)-g(W(y))$가 $\Omega$에서 0이라는 ZeroTest다. 이 방법의 문제는 차수다. $g(W(X))$는 다항식 안에 다항식을 넣은 **합성**이다. 차수 $k$ 정도인 두 다항식을 합성하면 차수가 $k^2$까지 올라간다. 증명자가 몫을 만들려면 차수 $k^2$인 다항식을 다뤄야 하므로 증명 시간이 $k$의 제곱에 비례한다. 목표는 선형 시간 증명자이고, 계획은 **차수 $2k$ 정도의 다항식에 대한 ProdCheck로 줄이는 것**이다.

일반적으로는 $\deg g\le d$이고 보간한 $W$의 차수가 $k-1$ 이하이므로 합성의 차수는 최대 $d(k-1)$이다. 위의 $k^2$는 $d\approx k$인 경우를 적은 것이다. [F₁₇의 작은 예](#3-예제-f에서-지정-순열-검사를-끝까지)에서도 $g$와 $W$가 각각 3차인데 $g(W(X))$는 9차가 된다. 검증자 쪽에서 $g(W(r))$ 값을 얻는 것은 oracle 질의 두 번이면 되므로, 문제는 검증이 아니라 **증명자가 만드는 몫의 크기**다.

### 핵심 관찰: 위치와 값의 쌍이 서로 순열인가

값만 비교하면 어느 위치로 갔는지 알 수 없다. 그래서 위치를 값 옆에 붙여 **쌍**으로 비교한다. 두 목록을 만든다.

$$
\text{왼쪽: }\bigl(W(a),\,f(a)\bigr)_{a\in\Omega},
\qquad
\text{오른쪽: }\bigl(a,\,g(a)\bigr)_{a\in\Omega}.
$$

관찰은 다음 방향이다.

> 왼쪽 목록이 오른쪽 목록의 순열이면, 모든 $y\in\Omega$에서 $f(y)=g(W(y))$다.

증명은 짧다. 오른쪽 목록의 첫 좌표에는 $\Omega$의 원소가 정확히 한 번씩 나온다. 왼쪽의 쌍 $(W(y),f(y))$는 오른쪽의 어떤 쌍 $(a,g(a))$와 같아야 하는데, 첫 좌표를 비교하면 $a=W(y)$로 정해진다. 둘째 좌표를 비교하면 $f(y)=g(W(y))$다.

앞의 $k=3$ 예에 적용하면 다음과 같다.

| $a$ | 왼쪽 쌍 $(W(a),f(a))$ | 첫 좌표가 같은 오른쪽 쌍 | 얻는 등식 |
| --- | --- | --- | --- |
| $\omega^0$ | $(\omega^2,f(\omega^0))$ | $(\omega^2,g(\omega^2))$ | $f(\omega^0)=g(\omega^2)$ |
| $\omega^1$ | $(\omega^0,f(\omega^1))$ | $(\omega^0,g(\omega^0))$ | $f(\omega^1)=g(\omega^0)$ |
| $\omega^2$ | $(\omega^1,f(\omega^2))$ | $(\omega^1,g(\omega^1))$ | $f(\omega^2)=g(\omega^1)$ |

역방향도 확인한다. 위의 관찰은 건전성에 필요한 방향이고, 정직한 증명자가 통과하려면 반대 방향이 있어야 한다. 모든 $y$에서 $f(y)=g(W(y))$이면 왼쪽 목록은 $(W(a),g(W(a)))_{a\in\Omega}$다. $W$가 전단사이므로 $b=W(a)$는 $\Omega$의 원소를 한 번씩 지나가고, 왼쪽 목록은 $(b,g(b))_{b\in\Omega}$를 순서만 바꾼 것이다. 따라서 두 조건은 동치다.

이제 필요한 것은 **쌍에 대한 순열 검사**다. Week 11의 순열 검사는 체의 원소 하나짜리 값만 다뤘으므로, 쌍을 원소 하나처럼 다루는 방법이 필요하다.

### 두 번째 변수로 쌍을 인수 하나에 묶는다

Week 11에서는 값 $v$를 일차식 $Y-v$의 근으로 만들었다. 이번에는 쌍 $(u,v)$를 변수가 둘인 일차식

$$
(u,v)\ \longmapsto\ Y-Z\cdot u-v
$$

로 만든다. 두 목록을 각각 곱하면

$$
\widehat f(Y,Z)=\prod_{a\in\Omega}\bigl(Y-Z\cdot W(a)-f(a)\bigr),
\qquad
\widehat g(Y,Z)=\prod_{a\in\Omega}\bigl(Y-Z\cdot a-g(a)\bigr)
$$

이고, 둘 다 전체 차수 $k$인 2변수 다항식이다.

$$
\boxed{\widehat f(Y,Z)=\widehat g(Y,Z)
\iff
\bigl(W(a),f(a)\bigr)_{a\in\Omega}\text{가 }\bigl(a,g(a)\bigr)_{a\in\Omega}\text{의 순열}}
$$

증명에는 $\mathbb F_p[Y,Z]$가 **유일 인수분해 정역(UFD)** 이라는 사실을 쓴다. 풀어 쓰면 다음과 같다.

1. $\Leftarrow$: 두 목록이 순열이면 같은 인수들을 순서만 바꿔 곱한 것이므로 곱이 같다.
2. $\Rightarrow$: 일차식 $Y-uZ-v$는 더 쪼개지지 않는다. UFD에서는 이런 인수들로의 분해가 상수배와 순서를 빼면 하나뿐이다. 각 인수는 $Y$의 계수가 1이므로 상수배의 여지도 없다. 따라서 두 곱이 같으면 인수의 다중집합이 같다.
3. 인수 $Y-uZ-v$에서 $Z$의 계수와 상수항을 읽으면 $(u,v)$가 하나로 정해진다. 인수의 다중집합이 같다는 것은 쌍의 다중집합이 같다는 것이다.

이 단계는 당연하지 않다. $12=3\cdot2\cdot2$ 같은 분해를 생각하면, 더 쪼개지지 않는 것들의 곱으로 쓰는 방법이 유일하지 않은 경우도 있지만 2변수 다항식에서는 다행히 유일하다.

### 변수 Z가 하는 일

$Z$는 쌍의 두 좌표를 한 인수에 "붙인다". 변수 없이 $u+v$ 하나로 합치면 $(1,3)$과 $(3,1)$이 구별되지 않는다. $Z$를 두면 $Y-Z-3$과 $Y-3Z-1$은 다른 다항식이다.

Week 11과의 관계도 이렇게 읽을 수 있다. $Z$에 값 $\gamma$를 넣으면 각 쌍이 체의 원소 하나, 즉 왼쪽은 $\gamma W(a)+f(a)$, 오른쪽은 $\gamma a+g(a)$로 접힌다. 남는 것은 이 값들에 대한 Week 11의 순열 검사 그대로다. **지정 순열 검사는 위치와 값을 무작위 $\gamma$로 접은 뒤 하는 순열 검사**다.

## 2. 지정 순열 검사 프로토콜: 두 challenge와 비율 ProdCheck

다항식 등식 $\widehat f=\widehat g$를 무작위 점 하나에서 검사한다. 순서는 다음과 같다.

1. $f,g,W$는 이미 고정되어 있다.
2. 검증자가 무작위 $\beta,\gamma\in\mathbb F_p$를 보낸다. $\beta$는 첫 변수에, $\gamma$는 둘째 변수에 넣는다.
3. 증명자는 $\widehat f(\beta,\gamma)=\widehat g(\beta,\gamma)$를 ProdCheck로 증명한다.
4. 통과하면 Schwartz-Zippel에 의해 높은 확률로 $\widehat f=\widehat g$이고, [두 곱의 동치](#두-번째-변수로-쌍을-인수-하나에-묶는다)와 [쌍에 대한 관찰](#핵심-관찰-위치와-값의-쌍이-서로-순열인가)에 의해 $f(y)=g(W(y))$다.

3단계의 등식은 분모가 0이 아닐 때 비율의 곱으로 쓸 수 있다.

$$
\prod_{a\in\Omega}\frac{\beta-\gamma\,W(a)-f(a)}{\beta-\gamma\,a-g(a)}=1.
$$

이것은 [Week 11](/posts/ai-security-week11-plonk-proof-gadgets/#분수의-곱도-분모를-곱해-다항식으로-검사한다)의 유리함수 ProdCheck를 두 다항식

$$
F(X)=\beta-\gamma W(X)-f(X),\qquad G(X)=\beta-\gamma X-g(X)
$$

에 적용한 것이다. 누적곱은 Week 11의 관례 그대로 첫 비율을 이미 곱한 값에서 시작한다.

$$
t(1)=\frac{F(1)}{G(1)},\qquad
t(\omega^s)=\prod_{i=0}^{s}\frac{F(\omega^i)}{G(\omega^i)}\quad(1\le s\le k-1),
\qquad t(\omega^{k-1})=1.
$$

증명자는 $t$와 몫 $q(X)=\bigl(t(\omega X)G(\omega X)-t(X)F(\omega X)\bigr)/(X^k-1)$을 고정하고, 검증자는 평가점 $r$를 뽑아 경계값 $t(\omega^{k-1})\stackrel?=1$과

$$
\boxed{t(\omega r)\bigl(\beta-\gamma\,\omega r-g(\omega r)\bigr)
-t(r)\bigl(\beta-\gamma\,W(\omega r)-f(\omega r)\bigr)
\stackrel?=q(r)(r^k-1)}
$$

을 검사한다. $G(\omega r)$에 들어가는 $\gamma\,\omega r$는 검증자가 직접 계산하고, $F(\omega r)$에는 $W(\omega r)$ 질의가 필요하다.

```mermaid
sequenceDiagram
    participant P as 증명자
    participant V as 검증자
    Note over P,V: f, g, W는 이미 고정됨
    V->>P: 무작위 β, γ
    P->>V: 누적곱 t와 몫 q를 고정
    V->>P: 무작위 평가점 r
    P->>V: 질의된 평가값 일곱 개
    Note over P,V: 경계값과 몫 항등식 검사
```

*위의 순서에 Week 11의 비율 ProdCheck를 풀어 넣은 그림이다.*

### 보안과 비용

이 프로토콜의 보안 조건은 **$2d/p$가 negligible이면 complete and sound**로 주어진다. 증명자가 다루는 다항식의 차수가 약 $2k$이므로 증명 시간은 quasi-linear다. [앞에서는](#zerotest를-바로-쓰면-왜-비싼가) 목표를 linear라고 했고 여기의 결론은 quasi-linear다. 누적곱·보간·나눗셈을 NTT로 처리할 때 붙는 로그 인자의 차이로 읽으면 된다.

차수 $2k$는 다음에서 나온다. $\deg t\le k$, $\deg G\le d$, $\deg F\le d$이므로 $t(\omega X)G(\omega X)-t(X)F(\omega X)$의 차수는 $d+k$ 이하이고, $d\approx k$이면 약 $2k$다. 합성 $g(W(X))$를 만들지 않고 $W$를 **한 번 곱하고 더하는 데에만** 썼기 때문에 차수가 제곱으로 커지지 않는다.

### 2d/p를 항별로 풀어 보기

아래는 그 조건이 어디서 나오는지 확인하려고 이 글에서 따로 해 본 분석이다. $d\ge k$이고 주장이 거짓, 즉 어떤 $y$에서 $f(y)\ne g(W(y))$라고 하자. [쌍에 대한 관찰](#핵심-관찰-위치와-값의-쌍이-서로-순열인가)과 [두 곱의 동치](#두-번째-변수로-쌍을-인수-하나에-묶는다)에 의해 $\widehat f\ne\widehat g$다. 검증자가 속으려면 다음 중 하나가 일어나야 한다.

| 사건 | 확률 상한 | 근거 |
| --- | --- | --- |
| $\widehat f(\beta,\gamma)=\widehat g(\beta,\gamma)$가 우연히 성립 | $k/p$ | 전체 차수 $k$ 이하인 0이 아닌 2변수 다항식에 대한 Schwartz-Zippel |
| 어떤 $a\in\Omega$에서 분모 $\beta-\gamma a-g(a)=0$ | $k/p$ | 각 $a$마다 $\beta$가 한 값을 피해야 한다 |
| 몫 항등식이 다항식으로는 틀렸는데 $r$에서 통과 | $(d+k)/p$ | 차수 $d+k$ 이하인 0이 아닌 다항식의 근 |

둘째 사건을 따로 세는 이유는 Week 11에서 본 것과 같다. 분모가 모두 0이 아니면, 경계값 $t(\omega^{k-1})=1$과 $\Omega$ 위의 관계 $t(\omega x)G(\omega x)=t(x)F(\omega x)$로부터 $t$가 어디서도 0이 아니고 $\prod F(a)=\prod G(a)$임이 따라 나온다. 분모에 0이 있으면 이 추론이 끊긴다. 세 항을 더하면 $(d+3k)/p$이고, 어느 항이든 $d/p$의 상수배다. 조건으로 주어진 $2d/p$는 셋째 항 $(d+k)/p\le2d/p$와 같은 모양이며, 나머지 항까지 포함해 센 것인지는 따로 적혀 있지 않다. 참인 주장에서도 분모가 0이 되는 $\beta$가 뽑히면 정직한 증명자가 비율을 만들 수 없다. 이 완전성 쪽 예외도 확률 $k/p$ 이하다.

비용을 Week 11의 방식으로 세면 새 oracle은 $t,q$ 두 개이고, 평가값은 $t(\omega^{k-1}),t(r),t(\omega r),q(r),f(\omega r),g(\omega r),W(\omega r)$ 일곱 개다. Week 11 순열 검사의 여섯 개에 $W(\omega r)$가 하나 늘었다.

## 3. 예제: F₁₇에서 지정 순열 검사를 끝까지

이 절은 프로토콜을 숫자로 끝까지 따라가는 계산 예제다. Week 11과 같은 $\mathbb F_{17}$, $\omega=4$, $k=4$, $\Omega=(1,4,16,13)$을 쓴다. 순열은 세 위치를 돌리고 한 위치를 고정하는 것으로 고른다.

| 위치 $a$ | $1=\omega^0$ | $4=\omega^1$ | $16=\omega^2$ | $13=\omega^3$ |
| --- | --- | --- | --- | --- |
| $W(a)$ | 4 | 13 | 16 | 1 |
| $g(a)$ | 3 | 5 | 7 | 2 |
| $f(a)=g(W(a))$ | 5 | 2 | 7 | 3 |

쌍으로 보면 왼쪽 목록은 $(4,5),(13,2),(16,7),(1,3)$이고 오른쪽 목록은 $(1,3),(4,5),(16,7),(13,2)$다. 같은 네 쌍이 순서만 다르다.

검증자의 challenge가 $\beta=8$, $\gamma=3$이었다고 하자. 모든 계산은 법 17이다.

| 위치 $a$ | 1 | 4 | 16 | 13 |
| --- | --- | --- | --- | --- |
| $F(a)=8-3W(a)-f(a)$ | 8 | 1 | 4 | 2 |
| $G(a)=8-3a-g(a)$ | 2 | 8 | 4 | 1 |
| $G(a)^{-1}$ | 9 | 15 | 13 | 1 |
| 비율 $F(a)/G(a)$ | 4 | 15 | 1 | 2 |
| 누적곱 $t(a)$ | 4 | $60\equiv9$ | 9 | $18\equiv1$ |

예를 들어 $F(4)=8-3\cdot13-2=-33\equiv1$이다. $F$의 값 $(8,1,4,2)$는 $G$의 값 $(2,8,4,1)$을 재배열한 것이고, 마지막 누적곱이 1이다. 고정점 $a=16$에서는 분자와 분모가 같은 인수라서 비율이 1이다.

### 몫과 표 밖의 점에서의 검사

네 점의 값을 차수 4 미만으로 보간하면 다음과 같다. Week 11 예제처럼 $f,g$도 보간다항식으로 선택했다.

$$
\begin{aligned}
f&=9X+6X^2+7X^3,& g&=13X+5X^2+2X^3,& W&=2X+10X^2+9X^3,\\
F&=8+2X+15X^2,& G&=8+X+12X^2+15X^3,& t&=10+12X+5X^2+11X^3.
\end{aligned}
$$

순환 관계를 다항식으로 계산하면

$$
t(4X)G(4X)-t(X)F(4X)=10X+12X^2+7X^5+5X^6=(7X+5X^2)(X^4-1),
$$

이므로 $q(X)=7X+5X^2$이고 나머지는 0이다. 증명자가 $t,q$를 고정한 뒤 검증자가 $r=5$를 골랐다고 하자. $\omega r=20\equiv3$이다.

| 질의 또는 계산 | 값 |
| --- | --- |
| 경계값 $t(\omega^3)=t(13)$ | 1 |
| $t(r)=t(5)$ | 6 |
| $t(\omega r)=t(3)$ | 14 |
| $q(r)=q(5)$ | 7 |
| $f(\omega r)=f(3)$ | 15 |
| $g(\omega r)=g(3)$ | 2 |
| $W(\omega r)=W(3)$ | 16 |
| 검증자 계산 $F(3)=8-3\cdot16-15$ | $-55\equiv13$ |
| 검증자 계산 $G(3)=8-3\cdot3-2$ | $-3\equiv14$ |
| 검증자 계산 $r^4-1=624$ | 12 |

$$
\begin{aligned}
t(3)G(3)-t(5)F(3)&=14\cdot14-6\cdot13=118\equiv16,\\
q(5)(5^4-1)&=7\cdot12=84\equiv16\pmod{17}.
\end{aligned}
$$

경계값과 항등식이 모두 통과한다.

### 같은 값들이지만 지정된 순열이 아닌 경우

$f$를 $g$와 완전히 같은 값 $(3,5,7,2)$로 바꾸면 Week 11의 순열 검사는 당연히 통과한다. 두 벡터가 같기 때문이다. 그러나 $W$가 항등이 아니므로 $f(1)=3\ne5=g(W(1))$이다. 같은 $\beta=8,\gamma=3$에서 $F=(10,15,4,3)$, $G=(2,8,4,1)$, $t=(5,3,3,9)$이고 마지막 누적곱이 $9\ne1$이라 경계 검사에서 거부된다. 다만 $17^2=289$개의 $(\beta,\gamma)$ 중 48개에서는 두 곱 $\widehat f(\beta,\gamma)$와 $\widehat g(\beta,\gamma)$가 우연히 같아진다. Schwartz-Zippel 상한 $k/p=4/17$, 즉 68쌍 이하와 어긋나지 않는 수치이고, 작은 체에서는 이 오류가 무시할 수 없다는 것을 보여 준다. 이 예제의 체와 숫자는 계산을 따라가기 위한 것이며 보안 매개변수가 아니다.

> [!NOTE]
> 이 예에서 [ZeroTest를 바로 쓰는 단순한 방법](#zerotest를-바로-쓰면-왜-비싼가)을 쓰면 $g(W(X))$는 9차이고, $f(X)-g(W(X))$를 $X^4-1$로 나눈 몫은 5차다. 위에서 만든 $q$는 2차다.

## 4. PLONK: 계산 전체를 다항식 하나에 담는다

지정 순열 검사까지 갖췄으므로, 도구를 한 번 정리한 뒤 회로 전체로 넘어간다.

### 검사 도구 요약

| 도구 | 증명하는 것 | 재료 |
| --- | --- | --- |
| 다항식 동일성 검사 | $f=g$ (계산해서 얻는 다항식 포함) | 무작위 점 평가, Schwartz-Zippel |
| $\Omega$ 위 ZeroTest | $\Omega$에서 $f=0$ | $Z_\Omega=X^k-1$로 나누기 |
| ProdCheck | $\prod_{a\in\Omega}f(a)=1$ | 누적곱 $t$와 ZeroTest |
| 순열 검사 | $f(\Omega)$가 $g(\Omega)$의 순열 | 값을 근으로 만드는 Lipton의 방법과 ProdCheck |
| 지정 순열 검사 | $\Omega$에서 $f(y)=g(W(y))$ | 두 번째 변수로 묶은 쌍과 ProdCheck |

각 줄은 바로 위 줄을 재료로 쓴다. Plonk는 이 중 두 가지를 조합한다. ZeroTest로 모든 **게이트**가 올바르게 계산되었음을, 지정 순열 검사로 모든 **wire**가 일관된 값을 운반함을 보인다.

### 계산 전체를 표로 적는다

PLONK(Gabizon–Williamson–Ciobotaru, 2019)는 임의의 산술회로 $C(x,w)$에 대한 Poly-IOP다. 계획은 두 단계다.

- **Step 1**: 계산 전체를 표, 즉 computation trace로 적고 다항식 $T$ 하나에 인코딩한다.
- **Step 2**: $T$가 올바른 trace임을 ZeroTest와 지정 순열 검사로 증명한다.

요약하면 증명할 것을 모두 "이 다항식은 이 점들에서 0이다"와 "이 값들은 저 값들을 정해진 방식으로 재배열한 것이다" 두 종류의 주장으로 줄인다.

### 예제 회로

게이트의 입력이 두 개씩인 회로 $(x_1+x_2)(x_2+w_1)$을 쓴다. $x_1,x_2$는 공개 입력, $w_1$은 비밀 witness다. 증명할 문장은 "공개된 $x_1=5$, $x_2=6$, $y=77$에 대해 $(x_1+x_2)(x_2+w_1)=77$인 $w_1$을 안다"이고, 증명자가 가진 값은 $w_1=1$이다.

Computation trace는 모든 게이트의 왼쪽 입력, 오른쪽 입력, 출력을 기록한 표다.

| 행 | 왼쪽 입력 | 오른쪽 입력 | 출력 |
| --- | --- | --- | --- |
| 입력 $(x_1,x_2,w_1)$ | 5 | 6 | 1 |
| Gate 0 ($+$): $x_1+x_2$ | 5 | 6 | 11 |
| Gate 1 ($+$): $x_2+w_1$ | 6 | 1 | 7 |
| Gate 2 ($\times$) | 11 | 7 | 77 |

위 표는 입력 행도 같은 세 열 아래에 적었지만, 입력 행의 세 값은 왼쪽·오른쪽·출력이 아니라 $x_1,x_2,w_1$이다. Trace는 계산의 완전한 기록이므로 **trace를 검사하는 것이 회로를 검사하는 것**이다. 중간 게이트 값까지 모두 검증 대상이고, 비밀을 안다는 주장을 표의 형태로 바꾼 것이다.

### 표를 다항식 T 하나로 인코딩한다

매개변수는 다음과 같이 정한다.

$$
\begin{aligned}
|C|&=\text{게이트의 총 개수},\qquad |I|=|I_x|+|I_w|=\text{입력의 개수 (공개와 비밀)},\\
d&=3|C|+|I|,\qquad \Omega=\{1,\omega,\omega^2,\ldots,\omega^{d-1}\}\quad(\omega\text{는 원시 }d\text{차 단위근}).
\end{aligned}
$$

게이트마다 값 세 개, 입력마다 값 하나이므로 $d$는 trace에 있는 값의 총 개수다. 예제에서는 $|C|=3$, $|I|=2+1=3$, $d=3\cdot3+3=12$다. 증명자는 $\Omega$의 점 하나에 trace 값 하나를 놓고 보간해 $T\in\mathbb F_p^{(\le d)}[X]$를 만든다.

여기서부터 $\Omega$의 크기는 $d$다. Week 11의 $k$ 자리에 $d$가 들어가므로 $Z_\Omega(X)=X^d-1$이고 ProdCheck의 경계는 $t(\omega^{d-1})=1$이다. 두 가지를 적어 둔다. 원시 $d$차 단위근이 있으려면 $d\mid(p-1)$이어야 하는데, $d$를 그렇게 맞추는 방법은 여기서 다루지 않는다. 또 Week 11에서는 $\Omega$의 원소 하나가 게이트 하나에 대응한다고 했지만, 이번 인코딩에서는 원소 하나가 **trace의 칸 하나**에 대응하고 게이트 하나는 점 세 개를 쓴다.

### 인코딩 규칙

$$
\begin{aligned}
T(\omega^{-j})&=\text{입력 }\#j&&(j=1,\ldots,|I|),\\
T(\omega^{3l})&=\text{게이트 }l\text{의 왼쪽 입력}&&(l=0,\ldots,|C|-1),\\
T(\omega^{3l+1})&=\text{게이트 }l\text{의 오른쪽 입력},\\
T(\omega^{3l+2})&=\text{게이트 }l\text{의 출력}.
\end{aligned}
$$

게이트는 $\omega^0,\ldots,\omega^{3|C|-1}$을 앞에서부터 쓰고, 입력은 $\omega^{-1},\omega^{-2},\ldots$를 쓴다. $\omega^d=1$이므로 $\omega^{-j}=\omega^{d-j}$이고, 입력은 $\Omega$의 **끝에서부터** 채워진다. 게이트 $l$은 연속한 세 점 $y,\omega y,\omega^2y$ $(y=\omega^{3l})$를 차지한다. 점의 개수는 $3|C|+|I|=d$로 정확히 맞는다.

예제에서는 다음과 같다. 입력 행에는 $\omega^{-j}=\omega^{12-j}$로 바꾼 표기를 함께 적었다.

| 행 | 첫째 | 둘째 | 셋째 |
| --- | --- | --- | --- |
| 입력 | $T(\omega^{-1})=T(\omega^{11})=5$ | $T(\omega^{-2})=T(\omega^{10})=6$ | $T(\omega^{-3})=T(\omega^{9})=1$ |
| Gate 0 | $T(\omega^0)=5$ | $T(\omega^1)=6$ | $T(\omega^2)=11$ |
| Gate 1 | $T(\omega^3)=6$ | $T(\omega^4)=1$ | $T(\omega^5)=7$ |
| Gate 2 | $T(\omega^6)=11$ | $T(\omega^7)=7$ | $T(\omega^8)=77$ |

점이 12개이므로 보간다항식의 차수는 정확히는 11 **이하**이고, 프로토콜의 허용 한계는 $\mathbb F_p^{(\le d)}$, 즉 12다. Week 11에서 $\deg t<k$와 허용 한계 $k$를 구별한 것과 같다. 계수는 NTT로 $O(d\log d)$ 시간에 구할 수 있다. 값 77이 그대로 의미를 가지려면 $p>77$이어야 하고, 실제로는 $p$가 매우 크다.

## 5. T가 올바른 trace라는 것: 네 가지 검사

### 네 가지 조건

증명자는 $T$를 만들어 $\langle T\rangle$를 보낸다. 증명할 조건은 넷이다.

1. $T$가 올바른 **입력**을 담고 있다.
2. 모든 **게이트**가 올바르게 계산되었다.
3. **배선**이 올바르게 구현되었다.
4. 마지막 게이트의 **출력**이 0이다.

(4)는 평가 질의 한 번이면 된다. 마지막 게이트 $l=|C|-1$의 출력 칸은 $\omega^{3l+2}=\omega^{3|C|-1}$이므로 $T(\omega^{3|C|-1})=0$을 확인한다. 공개된 값 $y$에 대해 $C(x,w)=y$를 증명하려면 $T(\omega^{3|C|-1})=y$를 확인하면 되고, 이는 $C(x,w)-y=0$을 증명하는 것과 같으므로 $C(x,w)=0$이라는 정의에 맞는다. 예제에서는 $y=77$이고 검증자는 $T(\omega^8)=77$을 확인한다. 일반성을 잃지 않고 $77-77=0$으로 보는 것이다.

### 조건 (1): 공개 입력은 검증자가 직접 만든 다항식과 비교한다

증명자와 검증자가 **둘 다** 공개 입력을 담은 다항식 $v\in\mathbb F_p^{(\le|I_x|)}[X]$를 보간한다. 조건은 $j=1,\ldots,|I_x|$에 대해 $v(\omega^{-j})=$ 입력 $\#j$다. 예제에서는 $v(\omega^{-1})=5$, $v(\omega^{-2})=6$이고 두 점을 지나므로 $v$는 일차식이다. $v$를 만드는 시간은 $x$의 크기에 비례한다. 검증자는 어차피 $x$를 읽어야 하므로 이 정도 시간은 쓸 수 있다.

공개 입력이 놓인 점들을 $\Omega_{\mathrm{inp}}$라 하고, 조건 (1)을 그 위의 ZeroTest로 증명한다.

$$
\Omega_{\mathrm{inp}}=\{\omega^{-1},\omega^{-2},\ldots,\omega^{-|I_x|}\}\subseteq\Omega,
\qquad
T(y)-v(y)=0\quad\text{for all }y\in\Omega_{\mathrm{inp}}.
$$

**검사하는 것은 공개 입력뿐이다.** Witness 칸, 예제의 $T(\omega^{-3})=w_1$에는 아무 제약이 없다. 증명자는 어떤 witness든 넣을 수 있고, 계산이 그 값과 일관되는지는 게이트 검사와 배선 검사가 보장한다. 그래서 공개 입력이 입력 번호의 앞쪽 $j\le|I_x|$를 차지한다.

### 부분집합 위의 ZeroTest

Week 11의 ZeroTest는 $\Omega$ 전체에서 했고 $Z_\Omega=X^k-1$이었다. $\Omega_{\mathrm{inp}}$는 부분군이 아니므로 그 공식을 쓸 수 없다. 검사식 옆에는 $=q(X)Z_{\Omega_{\mathrm{inp}}}(X)$가 붙고, 남는 문제는 이 집합의 소멸다항식이다. [Week 11의 소멸다항식 정의](/posts/ai-security-week11-plonk-proof-gadgets/#소멸다항식-ω-전체에서-0인-조건을-묶기)로 돌아가면

$$
Z_{\Omega_{\mathrm{inp}}}(X)=\prod_{j=1}^{|I_x|}(X-\omega^{-j}),
\qquad
T(r)-v(r)\stackrel?=q_{\mathrm{inp}}(r)\,Z_{\Omega_{\mathrm{inp}}}(r)
$$

이다. 검증자는 $T(r)$와 $q_{\mathrm{inp}}(r)$를 질의하고, $v(r)$와 $Z_{\Omega_{\mathrm{inp}}}(r)$는 $|I_x|$에 비례하는 시간에 직접 계산한다. 몫의 이름 $q_{\mathrm{inp}}$는 이 글에서 붙인 것이다. ZeroTest를 쓰는 것은 oracle에 값을 묻는 횟수를 줄이는 편이 좋아서다. 풀어 쓰면, 점마다 $T(\omega^{-j})$를 따로 열 때는 질의가 $|I_x|$번 필요하다.

### 조건 (2): selector 다항식과 gate identity

게이트마다 덧셈인지 곱셈인지가 다르다. 이 정보를 **selector 다항식** $S\in\mathbb F_p^{(\le d)}[X]$에 담는다. 각 게이트의 첫 점에서

$$
S(\omega^{3l})=\begin{cases}1&\text{게이트 }l\text{이 덧셈}\\0&\text{게이트 }l\text{이 곱셈}\end{cases}
\qquad(l=0,\ldots,|C|-1)
$$

이 되도록 정한다. 예제에서는 $S(\omega^0)=1$, $S(\omega^3)=1$, $S(\omega^6)=0$이다. **$S$는 회로 $C$에만 의존하고 입력에는 의존하지 않는다.** 정의가 정하는 것은 $|C|$개 점의 값뿐이다. 예제처럼 점이 셋일 때는 "2차면 유일"하다. 세 점을 지나는 2차 이하의 다항식은 하나뿐이라는 뜻으로 읽으면 된다.

각 게이트의 첫 점을 모아

$$
\Omega_{\mathrm{gates}}=\{1,\omega^3,\omega^6,\ldots,\omega^{3(|C|-1)}\}
$$

라 하면, 모든 $y\in\Omega_{\mathrm{gates}}$에서 다음이 성립해야 한다.

$$
\boxed{S(y)\bigl[T(y)+T(\omega y)\bigr]+\bigl(1-S(y)\bigr)\,T(y)\,T(\omega y)=T(\omega^2y)}
$$

$T(y)$가 왼쪽 입력, $T(\omega y)$가 오른쪽 입력, $T(\omega^2y)$가 출력이다. $\omega$를 곱하면 다음 점으로 가므로 $\omega y$와 $\omega^2y$는 같은 게이트 행의 나머지 두 칸을 읽는다. $S(y)=1$이면 둘째 항이 사라져 "왼쪽 + 오른쪽 = 출력"이 되고, $S(y)=0$이면 첫째 항이 사라져 "왼쪽 × 오른쪽 = 출력"이 된다.

| $y$ | $S(y)$ | 종류 | 식 | 결과 |
| --- | --- | --- | --- | --- |
| $\omega^0$ | 1 | 덧셈 | $1\cdot(5+6)+0\cdot(5\cdot6)$ | $11=T(\omega^2)$ |
| $\omega^3$ | 1 | 덧셈 | $1\cdot(6+1)+0\cdot(6\cdot1)$ | $7=T(\omega^5)$ |
| $\omega^6$ | 0 | 곱셈 | $0\cdot(11+7)+1\cdot(11\cdot7)$ | $77=T(\omega^8)$ |

### 게이트 검사

Setup이 $S$를 준비한다. 표기로는 $\mathrm{Setup}(C)\to pp:=S$, $vp:=\langle S\rangle$이다. 증명자는

$$
S(y)\bigl[T(y)+T(\omega y)\bigr]+\bigl(1-S(y)\bigr)T(y)T(\omega y)-T(\omega^2y)=0
\quad\text{for all }y\in\Omega_{\mathrm{gates}}
$$

를 ZeroTest로 증명하고, 검증자는 이를 위해 $\langle S\rangle$와 $\langle T\rangle$를 몇 점 $r,\omega r,\omega^2r$에서 질의한다. 풀어 쓰면 검증자가 얻는 값은 $S(r),T(r),T(\omega r),T(\omega^2r)$와 몫 $q_{\mathrm{gate}}(r)$이고, 좌변을 직접 조립해 $q_{\mathrm{gate}}(r)\,Z_{\Omega_{\mathrm{gates}}}(r)$와 비교한다.

주의할 점이 셋 있다.

- **$\Omega$ 전체가 아니라 $\Omega_{\mathrm{gates}}$에서만 0이다.** $y=\omega^1$에서 식이 읽는 세 칸은 $(6,11,6)$으로 두 게이트에 걸쳐 있고, 어떤 게이트의 행도 아니다. $\Omega$ 전체에서 ZeroTest를 하면 정직한 증명자도 통과하지 못한다.
- **검사식의 차수는 $T$의 차수보다 크다.** $S\cdot T\cdot T$ 항 때문에 좌변의 차수는 $3d$까지 될 수 있다. ZeroTest의 오류는 입력 다항식이 아니라 검사식 전체의 차수로 정해진다.
- **$Z_{\Omega_{\mathrm{gates}}}$는 $X^d-1$이 아니다.** 정의대로면 $\prod_{l=0}^{|C|-1}(X-\omega^{3l})$인데, 검증자가 이 값을 어떻게 빠르게 계산하는지는 따로 주어지지 않았다. $3\mid d$인 경우에는 $\{\omega^{3l}\}_{0\le l<d/3}$이 크기 $d/3$인 부분군이고 $\Omega_{\mathrm{gates}}$는 그 앞쪽 $|C|$개이므로, $X^{d/3}-1$을 남는 $|I|/3$개 점의 인수로 나눈 것과 같다. 예제에서는 $Z_{\Omega_{\mathrm{gates}}}(X)=(X^4-1)/(X-\omega^9)$다.

### 조건 (3): 배선을 지정 순열로 표현한다

게이트는 wire로 연결되어 있다. 같은 wire의 값은 trace의 여러 칸에 나타나므로 그 칸들의 값이 같아야 한다. 예제의 trace를 점 순서대로 늘어놓으면 다음과 같다.

| 점 | $\omega^{-1}$ | $\omega^{-2}$ | $\omega^{-3}$ | $\omega^0$ | $\omega^1$ | $\omega^2$ | $\omega^3$ | $\omega^4$ | $\omega^5$ | $\omega^6$ | $\omega^7$ | $\omega^8$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 값 | 5 | 6 | 1 | 5 | 6 | 11 | 6 | 1 | 7 | 11 | 7 | 77 |

회로 $C$의 wire 제약은 다섯 개다.

| 제약 | 의미 | 공통 값 |
| --- | --- | --- |
| $T(\omega^{-2})=T(\omega^1)=T(\omega^3)$ | $x_2$가 gate 0과 gate 1에 들어간다 | 6 |
| $T(\omega^{-1})=T(\omega^0)$ | $x_1$이 gate 0에 들어간다 | 5 |
| $T(\omega^2)=T(\omega^6)$ | gate 0의 출력이 gate 2에 들어간다 | 11 |
| $T(\omega^{-3})=T(\omega^4)$ | $w_1$이 gate 1에 들어간다 | 1 |
| $T(\omega^5)=T(\omega^7)$ | gate 1의 출력이 gate 2에 들어간다 | 7 |

이 제약이 없으면 부정한 증명자가 **같은 wire에 대해 게이트마다 다른 값**을 쓸 수 있다. 게이트 검사는 한 행 안의 세 칸만 보기 때문이다.

### 같아야 하는 칸끼리 한 바퀴 돌린다

같아야 하는 위치의 묶음마다 그 안에서 한 칸씩 **회전**시키는 순열 $W:\Omega\to\Omega$를 정의한다. 처음 두 묶음에서는

$$
W(\omega^{-2},\omega^1,\omega^3)=(\omega^1,\omega^3,\omega^{-2}),
\qquad
W(\omega^{-1},\omega^0)=(\omega^0,\omega^{-1}),\ \ldots
$$

이고, 다른 것과 연결되지 않은 위치는 $W(y)=y$로 둔다. 예제에서는 $\omega^8$이 그런 위치다. 나머지 세 묶음도 같은 규칙으로 채우면 $W$ 전체는 cycle 여섯 개가 된다.

| cycle | 길이 | 지수로 쓴 위치 |
| --- | --- | --- |
| $(\omega^{-2}\ \omega^1\ \omega^3)$ | 3 | 10, 1, 3 |
| $(\omega^{-1}\ \omega^0)$ | 2 | 11, 0 |
| $(\omega^2\ \omega^6)$ | 2 | 2, 6 |
| $(\omega^{-3}\ \omega^4)$ | 2 | 9, 4 |
| $(\omega^5\ \omega^7)$ | 2 | 5, 7 |
| $(\omega^8)$ | 1 | 8 |

길이를 더하면 $3+2+2+2+2+1=12=d$로 모든 점이 한 번씩 들어간다. $\omega^0$부터 $\omega^{11}$까지 늘어놓으면 첫 cycle은 1, 3, 10번 자리다. 같은 것끼리 묶되 연결이 없는 출력은 그대로 둔다.

이 $W$에 대한 보조정리는 다음과 같다.

$$
\boxed{T(y)=T(W(y))\ \text{for all }y\in\Omega
\ \Longrightarrow\ \text{모든 wire 제약이 성립}}
$$

Cycle 안에서 각 값이 다음 값과 같으므로 cycle 전체의 값이 같다. 예를 들어 $T(\omega^{-2})=T(W(\omega^{-2}))=T(\omega^1)=T(W(\omega^1))=T(\omega^3)$이다. 역도 성립한다. Wire 제약이 모두 성립하면 $y$와 $W(y)$는 같은 묶음에 있으므로 $T(y)=T(W(y))$다. 또 묶음을 cycle로 갖는 순열이면 어느 방향으로 돌려도 보조정리가 성립한다. 다만 setup이 하나를 정하면 증명자와 검증자가 같은 $W$를 써야 한다.

이것은 **$f=g=T$인 지정 순열 검사**다. [앞의 프로토콜](#2-지정-순열-검사-프로토콜-두-challenge와-비율-prodcheck)의 식에 넣으면 증명할 곱은

$$
\prod_{a\in\Omega}\frac{\beta-\gamma\,W(a)-T(a)}{\beta-\gamma\,a-T(a)}=1
$$

이다. $W$는 회로에만 의존하므로 setup에서 준비하고 검증자는 $\langle W\rangle$를 받는다.

### 예제: witness 없이 표를 채우면 어디서 걸리는가

$w_1$을 모르는 증명자가 입력 칸에 $(5,6,0)$을 넣고, gate 1 행을 $(6,0,6)$, gate 2 행을 $(11,7,77)$로 채웠다고 하자. 공개 입력은 맞고, 세 행은 각각 $5+6=11$, $6+0=6$, $11\cdot7=77$로 gate identity를 만족하며, 출력 칸도 77이다. 조건 (1), (2), (4)가 모두 통과한다. 걸리는 곳은 배선뿐이다. Gate 1의 출력 $T(\omega^5)=6$과 gate 2의 오른쪽 입력 $T(\omega^7)=7$이 다르다. 배선 검사가 없으면 witness를 몰라도 증명을 만들 수 있다.

## 6. 전체 PLONK Poly-IOP

지금까지의 조각을 모으면 전체 프로토콜은 다음과 같다.

$$
\mathrm{Setup}(C)\to pp:=(S,W),\qquad vp:=\bigl(\langle S\rangle,\langle W\rangle\bigr)\qquad\text{(untrusted)}
$$

증명자 $P(pp,x,w)$는 $T\in\mathbb F_p^{(\le d)}[X]$를 만들어 $\langle T\rangle$를 보내고, 검증자 $V(vp,x)$는 $v\in\mathbb F_p^{(\le\lvert I_x\rvert)}[X]$를 직접 만든다. 증명자가 증명하는 것은 다음 넷이다. 번호는 [네 가지 조건](#네-가지-조건)에서 붙인 것을 따랐다.

| 조건 | 주장 | 범위 | 도구 |
| --- | --- | --- | --- |
| (1) 입력 | $T(y)-v(y)=0$ | $y\in\Omega_{\mathrm{inp}}$ | ZeroTest |
| (2) 게이트 | $S(y)[T(y)+T(\omega y)]+(1-S(y))T(y)T(\omega y)-T(\omega^2y)=0$ | $y\in\Omega_{\mathrm{gates}}$ | ZeroTest |
| (3) 배선 | $T(y)-T(W(y))=0$ | $y\in\Omega$ | 지정 순열 검사 |
| (4) 출력 | $T(\omega^{3\lvert C\rvert-1})=0$. 일반적으로는 공개 출력 $y$, 예제에서는 $T(\omega^8)=77$ | 한 점 | 평가 한 번 |

### 전처리와 증명별 메시지를 구별한다

| 시점 | 누가 | 무엇 | 의존하는 것 |
| --- | --- | --- | --- |
| Setup, 회로마다 한 번 | 누구나 할 수 있다 | $S$, $W$를 계산해 고정. $pp=(S,W)$, $vp=(\langle S\rangle,\langle W\rangle)$ | 회로 $C$뿐 |
| 증명마다 | 증명자 | trace 다항식 $T$ | $x$, $w$ |
| 증명마다 | 증명자 | ZeroTest의 몫 $q_{\mathrm{gate}},q_{\mathrm{inp}}$ | $T,S,v$ |
| 증명마다 | 증명자 | 배선 검사의 누적곱 $t$와 몫 $q_W$ | $T,W$와 challenge $\beta,\gamma$ |
| 증명마다 | 검증자 | $v$ 보간, challenge 선택, 소멸다항식 값 계산 | $x$ |

$S$와 $W$는 증명마다 다시 보내지 않는다. 같은 회로에 대한 모든 증명이 같은 $vp$를 쓴다. 위 표의 아래첨자 이름은 이 글에서 붙였다.

### 도구들을 한 줄로 세우면

아래는 각 도구의 순서 조건을 지키면서 하나의 대화로 세운 예다. 평가점 $r$를 세 검사가 함께 쓰도록 그렸는데, 각 검사에 들어가는 다항식이 모두 $r$보다 먼저 고정되어 있으면 오류를 검사별로 더해 분석할 수 있다. 검사마다 따로 뽑아도 된다.

```mermaid
sequenceDiagram
    participant P as 증명자
    participant V as 검증자
    Note over P,V: Setup에서 S, W 고정
    P->>V: trace 다항식 T를 고정
    Note over P,V: 검증자가 x로 v를 보간
    V->>P: 무작위 β, γ
    P->>V: t, q_W, q_gate, q_inp를 고정
    V->>P: 무작위 평가점 r
    P->>V: 질의된 평가값들
    Note over P,V: 입력·게이트·배선·출력 검사
```

*위의 표와 앞에서 만든 도구들을 조합한 그림이다.*

검증자가 마지막에 확인하는 식을 모으면 다음과 같다.

$$
\begin{aligned}
\text{(1)}\quad&T(r)-v(r)\stackrel?=q_{\mathrm{inp}}(r)\,Z_{\Omega_{\mathrm{inp}}}(r),\\
\text{(2)}\quad&S(r)\bigl[T(r)+T(\omega r)\bigr]+\bigl(1-S(r)\bigr)T(r)T(\omega r)-T(\omega^2r)\\
&\qquad\stackrel?=q_{\mathrm{gate}}(r)\,Z_{\Omega_{\mathrm{gates}}}(r),\\
\text{(3)}\quad&t(\omega^{d-1})\stackrel?=1,\\
&t(\omega r)\bigl(\beta-\gamma\,\omega r-T(\omega r)\bigr)-t(r)\bigl(\beta-\gamma\,W(\omega r)-T(\omega r)\bigr)\\
&\qquad\stackrel?=q_W(r)(r^d-1),\\
\text{(4)}\quad&T(\omega^{3|C|-1})\stackrel?=y.
\end{aligned}
$$

이 배치에서 질의되는 값은 $S(r)$, $T(r)$, $T(\omega r)$, $T(\omega^2r)$, $q_{\mathrm{gate}}(r)$, $q_{\mathrm{inp}}(r)$, $t(\omega^{d-1})$, $t(r)$, $t(\omega r)$, $q_W(r)$, $W(\omega r)$, $T(\omega^{3|C|-1})$ 열두 개다. $f=g=T$이므로 배선 검사의 $f(\omega r)$와 $g(\omega r)$가 $T(\omega r)$ 하나로 합쳐진다. 이 개수는 최적화하지 않은 단순 합계이며 이 글에서 직접 센 것이다.

### 예제: F₉₇에서 ω를 실제 숫자로

지금까지는 $\omega$를 기호로만 썼다. $12\mid(p-1)$이고 $p>77$인 작은 소수로 $p=97$을 고르면 예제의 값을 그대로 넣을 수 있다. $\omega=6$은 $6^6\equiv96=-1$, $6^4\equiv35\ne1$이므로 원시 12차 단위근이다.

아래 표의 마지막 세 열은 배선 검사에서 $\beta=10$, $\gamma=3$일 때의 $F(\omega^i)=10-3W(\omega^i)-T(\omega^i)$, $G(\omega^i)=10-3\omega^i-T(\omega^i)$와 누적곱 $t(\omega^i)$다.

| $i$ | 앞에서 쓴 표기 | $\omega^i$ | $T(\omega^i)$ | 역할 | $W(\omega^i)$ | $F$ | $G$ | $t$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | $\omega^0$ | 1 | 5 | gate 0 왼쪽 | $\omega^{11}=81$ | 53 | 2 | 75 |
| 1 | $\omega^1$ | 6 | 6 | gate 0 오른쪽 | $\omega^{3}=22$ | 35 | 83 | 55 |
| 2 | $\omega^2$ | 36 | 11 | gate 0 출력 | $\omega^{6}=96$ | 2 | 85 | 7 |
| 3 | $\omega^3$ | 22 | 6 | gate 1 왼쪽 | $\omega^{10}=62$ | 12 | 35 | 80 |
| 4 | $\omega^4$ | 35 | 1 | gate 1 오른쪽 | $\omega^{9}=75$ | 75 | 1 | 83 |
| 5 | $\omega^5$ | 16 | 7 | gate 1 출력 | $\omega^{7}=91$ | 21 | 52 | 13 |
| 6 | $\omega^6$ | 96 | 11 | gate 2 왼쪽 | $\omega^{2}=36$ | 85 | 2 | 19 |
| 7 | $\omega^7$ | 91 | 7 | gate 2 오른쪽 | $\omega^{5}=16$ | 52 | 21 | 84 |
| 8 | $\omega^8$ | 61 | 77 | gate 2 출력 | $\omega^{8}=61$ | 41 | 41 | 84 |
| 9 | $\omega^{-3}$ | 75 | 1 | 입력 3, $w_1$ | $\omega^{4}=35$ | 1 | 75 | 5 |
| 10 | $\omega^{-2}$ | 62 | 6 | 입력 2, $x_2$ | $\omega^{1}=6$ | 83 | 12 | 75 |
| 11 | $\omega^{-1}$ | 81 | 5 | 입력 1, $x_1$ | $\omega^{0}=1$ | 2 | 53 | 1 |

모든 행에서 $T(\omega^i)$와 $T(W(\omega^i))$가 같다. $F$ 열과 $G$ 열은 같은 열두 수를 다른 순서로 담고 있고 $t(\omega^{11})=1$이다. 고정점 $i=8$에서는 $F=G$다. 열두 점을 보간한 $T$의 계수는 상수항부터 $(20,85,22,20,80,10,47,38,27,70,6,65)$이고 차수는 11이다. 회로 쪽 다항식은 $S$를 세 게이트 점을 지나는 가장 낮은 차수로 골라

$$
\begin{aligned}
S(X)&=68+49X+78X^2,\qquad v(X)=45+51X,\\
Z_{\Omega_{\mathrm{gates}}}(X)&=(X-1)(X-22)(X-96)=X^3+75X^2+96X+22=\frac{X^4-1}{X-75},\\
Z_{\Omega_{\mathrm{inp}}}(X)&=(X-81)(X-62)=X^2+51X+75
\end{aligned}
$$

이다. 게이트 검사식은 24차이고 $Z_{\Omega_{\mathrm{gates}}}$로 나누어떨어져 몫 $q_{\mathrm{gate}}$는 21차다. $T-v$도 $Z_{\Omega_{\mathrm{inp}}}$로 나누어떨어지고 몫은 9차다. 배선 쪽에서 $t$는 11차, 몫 $q_W$는 10차다.

평가점이 $r=2$였다면 $\omega r=12$, $\omega^2r=72$이고 열두 질의값은 다음과 같다.

| 질의 | 값 | 질의 | 값 |
| --- | --- | --- | --- |
| $S(2)$ | 90 | $t(\omega^{11})=t(81)$ | 1 |
| $T(2)$ | 60 | $t(2)$ | 84 |
| $T(12)$ | 63 | $t(12)$ | 77 |
| $T(72)$ | 38 | $q_W(2)$ | 59 |
| $q_{\mathrm{gate}}(2)$ | 17 | $W(12)$ | 36 |
| $q_{\mathrm{inp}}(2)$ | 44 | $T(\omega^8)=T(61)$ | 77 |

검증자가 직접 계산하는 값은 $v(2)=50$, $Z_{\Omega_{\mathrm{inp}}}(2)=84$, $Z_{\Omega_{\mathrm{gates}}}(2)=37$, $2^{12}-1\equiv21$이다. 네 검사는 법 97에서

$$
\begin{aligned}
\text{(1)}\quad&60-50=10,&&44\cdot84=3696\equiv10,\\
\text{(2)}\quad&90(60+63)+(1-90)\cdot60\cdot63-38\equiv47,&&17\cdot37=629\equiv47,\\
\text{(3)}\quad&77\,(10-3\cdot12-63)-84\,(10-3\cdot36-63)\\
&\qquad=77\cdot8-84\cdot33\equiv75,&&59\cdot21=1239\equiv75,
\end{aligned}
$$

그리고 $t(81)=1$, $T(61)=77$로 모두 통과한다. [witness 없는 표](#예제-witness-없이-표를-채우면-어디서-걸리는가)를 같은 방법으로 넣으면 입력과 게이트 검사의 나눗셈은 나머지 없이 떨어지고 출력 칸도 77이지만, 같은 $\beta=10,\gamma=3$에서 배선의 누적곱이 $t(\omega^{11})=8\ne1$로 끝난다. 이 절의 다항식 선택, challenge, 평가점은 모두 계산을 보이기 위해 고른 것이고 보안 매개변수가 아니다.

## 7. 보안 정리와 SNARK로의 변환

### 보안 정리와 untrusted setup

보안 정리는 다음과 같이 주어진다.

> PLONK Poly-IOP는 $7|C|/p$가 negligible이라는 가정 아래 complete하고 knowledge sound하다.

이 정리는 증명 없이 문장만 옮긴 것이고, 상수 7도 이 글에서 유도하지 않았다. [지정 순열 검사의 오류 분석](#2dp를-항별로-풀어-보기)과 [게이트 검사](#게이트-검사)에서 본 것처럼 각 검사의 오류가 검사식 차수를 $p$로 나눈 크기이고 그 차수가 회로 크기에 비례한다는 것까지가 본문에서 확인한 범위다. Knowledge soundness는 [Week 9](/posts/ai-security-week9-kzg-and-polynomial-iop/#iop를-snark로-옮길-때-추출기는-무엇을-보는가)의 의미다. IOP의 추출기는 $T$ 전체를 볼 수 있고, witness는 $T$의 입력 칸 $T(\omega^{-j})$ $(|I_x|<j\le|I|)$에 들어 있다. 정리는 영지식을 말하지 않는다. 영지식으로 만드는 방법은 이 글의 범위 밖이다.

**Setup은 untrusted다.** $\mathrm{Setup}(C)$는 결정적이고 비밀을 쓰지 않는다. 누구나 $C$로부터 $S$와 $W$를 다시 계산해 $vp$를 확인할 수 있다. Trusted setup이 필요한 것은 PCS가 그것을 요구할 때뿐이다. KZG의 $\tau$가 그 예다. 즉 회로 전처리와 PCS의 매개변수 생성은 별개의 단계다.

### SNARK로 옮기기

SNARK로 옮기는 방법은 Week 9에서 본 세 가지 치환이다.

| Poly-IOP | 컴파일한 SNARK (예: KZG) |
| --- | --- |
| $\langle T\rangle,\langle S\rangle,\langle W\rangle$와 도구의 추가 oracle $\langle q\rangle,\langle t\rangle$ | KZG commitment |
| oracle 질의 | 평가값과 batch한 평가 증명 |
| 검증자의 무작위 점 | Fiat-Shamir |

결과로 증명은 $|C|$와 무관하게 $O(1)$개의 commitment와 평가값이고 검증자가 빠르다. 이 $O(1)$은 개수에 대한 말이다. 검증자는 여전히 $x$를 읽고 $v$를 다뤄야 하고, 증명자의 비용은 $d$에 대해 quasi-linear로 남는다.

전체를 요약하면 이렇다. Step 1에서 $C$의 computation trace를 $\Omega$ 위의 다항식 $T$ 하나에 담는다. Step 2에서 $T$에 네 검사를 한다. 입력과 게이트는 ZeroTest, 배선은 지정 순열 검사, 출력은 평가 한 번이다. 회로는 게이트 종류를 담은 $S$와 배선을 담은 $W$로 기술되고, 둘 다 untrusted setup에서 준비된다.

> [!NOTE]
> [ZKP MOOC Lecture 5](https://rdi.berkeley.edu/zkp-course/assets/lecture5-2023.pdf)와 대조하면 예제와 구성이 같다. 차이는 두 곳이다. 그 자료는 출력 검사를 $T(\omega^{3|C|-1})=0$으로만 적는데 여기서는 공개 출력 $y$로 일반화해 예제의 $T(\omega^8)=77$을 명시한다. 또 그 자료는 wire 제약을 네 줄만 적는데 여기서는 $T(\omega^5)=T(\omega^7)$까지 다섯 줄을 적는다.

### 끝까지 유지해야 하는 조건

1. **고정 순서**: $S,W$는 setup에서, $T$는 $\beta,\gamma$보다 먼저, $t$와 몫들은 평가점 $r$보다 먼저 고정한다. $\beta,\gamma$를 본 뒤 $T$를 고를 수 있으면 한 점에서만 곱이 맞는 표를 만들 수 있다.
2. **순열의 방향**: 주장은 $f(y)=g(W(y))$이고, 쌍은 왼쪽이 $(W(a),f(a))$, 오른쪽이 $(a,g(a))$다. $W$를 붙이는 쪽을 바꾸면 $W^{-1}$에 대한 주장이 된다.
3. **0이 아닌 분모**: $\beta-\gamma a-g(a)$가 $\Omega$의 모든 점에서 0이 아니어야 비율과 누적곱이 정의된다. 배선 검사에서는 $\beta-\gamma a-T(a)$다.
4. **경계 관례**: 누적곱은 $t(1)=F(1)/G(1)$에서 시작하고 $t(\omega^{k-1})=1$을 검사한다. Plonk에서는 $k=d$다.
5. **차수**: 보간한 $W$는 $k$차 미만, $T$의 허용 한계는 $d$다. 오류는 입력 다항식이 아니라 검사식 전체의 차수로 계산한다. 지정 순열 검사의 몫 항등식은 $d+k$ 이하, 게이트 검사식은 $3d$까지다.
6. **ZeroTest의 집합**: 입력은 $\Omega_{\mathrm{inp}}$, 게이트는 $\Omega_{\mathrm{gates}}$, 배선의 ProdCheck는 $\Omega$ 전체다. 집합이 바뀌면 소멸다항식도 바뀐다.
7. **지수는 법 $d$로 읽는다**: $\omega^{-j}=\omega^{d-j}$다. 입력은 끝에서부터, 게이트는 앞에서부터 채운다.
8. **공개 입력과 witness**: $v$로 고정하는 것은 공개 입력 칸뿐이다. Witness 칸은 게이트와 배선 검사로만 묶인다.

## 8. 복습문제

<details><summary>1. f와 g가 완전히 같은 다항식이고 W가 항등이 아니면 두 순열 검사는 각각 어떻게 되는가?</summary>

Week 11의 순열 검사는 통과한다. 두 평가 벡터가 같은 다중집합이기 때문이다. 지정 순열 검사의 주장은 모든 $y$에서 $g(y)=g(W(y))$일 때만 참이다. [F₁₇ 예제](#같은-값들이지만-지정된-순열이-아닌-경우)의 값 $(3,5,7,2)$에서는 $g(1)=3\ne5=g(W(1))$이므로 거부되어야 하고, $\beta=8,\gamma=3$에서 누적곱이 $(5,3,3,9)$로 끝나 경계 검사에서 걸린다.

</details>

<details><summary>2. 쌍 (u,v)를 u+v 하나로 합쳐 Week 11의 순열 검사에 넣으면 왜 안 되는가?</summary>

서로 다른 쌍이 같은 값이 된다. $(1,3)$과 $(3,1)$은 둘 다 4다. 변수 $Z$를 두면 $Y-Z-3$과 $Y-3Z-1$이 다른 인수이므로 구별된다. 무작위 $\gamma$를 넣은 $\gamma u+v$는 서로 다른 두 쌍에 대해 $\gamma$의 값 많아야 하나에서만 충돌한다.

</details>

<details><summary>3. 증명자가 β=8, γ=3을 미리 알고 f를 고를 수 있다면 F₁₇ 예제에서 어떻게 속일 수 있는가?</summary>

$f(a)=g(a)+\gamma\,(a-W(a))$로 두면 모든 $a$에서 $F(a)=\beta-\gamma W(a)-f(a)=\beta-\gamma a-g(a)=G(a)$가 된다. [F₁₇ 예제](#3-예제-f에서-지정-순열-검사를-끝까지)의 숫자로는 $f=(11,12,7,4)$이고 $F=G=(2,8,4,1)$이라 비율이 전부 1이다. 그런데 올바른 값은 $g(W(a))=(5,2,7,3)$이다. 다른 challenge, 예를 들어 $\beta=5,\gamma=7$에서는 두 곱이 0과 8로 달라진다. $f$를 challenge보다 먼저 고정해야 하는 이유다.

</details>

<details><summary>4. F₁₇ 예제의 t, q를 그대로 두고 평가점 r=3을 받았다. 일곱 질의값과 검사 결과는?</summary>

$\omega r=12$다. $t(13)=1$, $t(3)=14$, $t(12)=9$, $q(3)=15$, $f(12)=12$, $g(12)=14$, $W(12)=16$이다. 검증자는 $F(12)=8-3\cdot16-12=-52\equiv16$, $G(12)=8-3\cdot12-14=-42\equiv9$, $3^4-1=80\equiv12$를 계산한다.

$$
\begin{aligned}
t(12)G(12)-t(3)F(12)&=9\cdot9-14\cdot16=-143\equiv10,\\
q(3)\cdot12&=180\equiv10\pmod{17}.
\end{aligned}
$$

경계값과 항등식이 모두 통과한다.

</details>

<details><summary>5. 게이트 7개, 공개 입력 3개, 비밀 입력 2개인 회로의 d는? 입력과 출력은 어느 점에 놓이는가?</summary>

$d=3\cdot7+5=26$이다. 게이트는 $\omega^0,\ldots,\omega^{20}$을, 입력은 $\omega^{-1},\ldots,\omega^{-5}$ 즉 $\omega^{25},\ldots,\omega^{21}$을 쓴다. $\Omega_{\mathrm{inp}}=\{\omega^{-1},\omega^{-2},\omega^{-3}\}$이고 witness는 $\omega^{-4},\omega^{-5}$에 놓인다. 출력 검사는 $T(\omega^{20})$이다. 원시 26차 단위근이 있으려면 $26\mid(p-1)$이어야 한다.

</details>

<details><summary>6. Gate identity를 Ω_gates가 아니라 Ω 전체에서 ZeroTest하면 왜 안 되는가?</summary>

$y$가 게이트의 첫 점이 아니면 $y,\omega y,\omega^2y$가 한 게이트의 행이 아니다. 예제의 $y=\omega^1$은 $(6,11,6)$을 읽는다. 덧셈으로도 곱셈으로도 맞지 않고, 그 점에서 $S$의 값은 회로가 정한 것도 아니다. 앞의 $\mathbb F_{97}$ [예제](#예제-f에서-ω를-실제-숫자로)에서는 $S(\omega^1)=66$이고 검사식의 값이 27로 0이 아니다.

</details>

<details><summary>7. Witness 칸 T(ω⁻³)는 왜 Ω_inp에 넣지 않는가? 그러면 그 값은 무엇으로 묶이는가?</summary>

검증자는 $w_1$을 모르므로 $v$에 넣을 수 없다. 넣는다면 witness를 공개하는 것이다. 그 칸은 배선 제약 $T(\omega^{-3})=T(\omega^4)$로 gate 1의 오른쪽 입력과 묶이고, gate identity와 출력 검사를 거쳐 공개 값 77과 연결된다.

</details>

<details><summary>8. Setup이 untrusted라는 말과 KZG에 trusted setup이 필요하다는 말은 어떻게 함께 성립하는가?</summary>

대상이 다르다. $\mathrm{Setup}(C)$는 회로에서 $S,W$를 결정적으로 계산할 뿐 비밀을 쓰지 않는다. KZG의 trusted setup은 PCS의 공개 매개변수를 만들 때 비밀 $\tau$를 쓰고 버리는 단계다. Poly-IOP 자체는 trusted setup을 요구하지 않으며, 그것이 필요한지는 어떤 PCS로 컴파일하느냐에 달려 있다.

</details>

## 부록: 수업 자료와 다른 점

이 글은 수업 자료의 순서와 예제를 따랐지만 몇 군데는 자료와 다르게 적거나 자료에 없는 내용을 덧붙였다. 자료를 옆에 두고 볼 때 헷갈리지 않도록 모아 둔다.

표기는 다음과 같이 바꿔 적었다. 자료처럼 $X$를 두 용도로 쓰면 $f(X)$의 입력 변수와 $\hat f(X,Y)$의 변수가 겹치기 때문이다.

| 수업 자료 | 이 글 | 역할 |
| --- | --- | --- |
| $\llbracket f\rrbracket$ 또는 상자 안의 $f$ | $\langle f\rangle$ | 다항식 oracle |
| $\hat f(X,Y)$의 첫 변수 $X$ | $Y$ | 값을 근으로 만드는 변수. Week 11 글의 $Y$와 같다 |
| $\hat f(X,Y)$의 둘째 변수 $Y$ | $Z$ | 위치와 값을 한 인수로 묶는 변수 |
| 무작위 $r$ (첫 변수에 대입) | $\beta$ | Week 11 글의 $\beta$와 같은 역할 |
| 무작위 $s$ (둘째 변수에 대입) | $\gamma$ | 이번에 새로 생긴 challenge |
| ProdCheck·ZeroTest 안의 평가점 | $r$ | Week 11 글과 같다 |

그 밖에 다른 점은 다음과 같다.

- **Challenge의 이름.** 자료의 $r,s$가 이 글의 $\beta,\gamma$다. 자료에서도 $r$를 첫 변수에, $s$를 둘째 변수에 넣는다. 비율의 곱을 자료의 표기로 쓰면 $\prod_{a\in\Omega}\frac{r-s\cdot W(a)-f(a)}{r-s\cdot a-g(a)}=1$이다.
- **표지와 바닥글.** 자료의 표지는 "Week 12. Plonk SNARK (2)"인데 본문 바닥글에는 이전 자료의 이름 "Week 11. Plonk SNARK"가 그대로 남아 있다.
- **합성의 차수.** 자료는 ZeroTest를 바로 쓸 때의 차수를 $k^2$까지라고만 적는다. $d\approx k$인 경우이고, 일반적인 상한 $d(k-1)$은 본문에서 덧붙였다.
- **관찰의 방향.** 쌍에 대한 관찰은 자료에 건전성에 필요한 한 방향만 적혀 있다. 역방향의 증명은 본문에서 덧붙였다.
- **linear와 quasi-linear.** 자료는 처음에 목표를 linear 시간 증명자라고 적고, 프로토콜을 만든 뒤의 결론은 quasi-linear라고 적는다. 로그 인자의 차이라는 설명은 이 글의 읽기다.
- **오류 상한 $2d/p$.** 자료에는 "$2d/p$가 negligible이면 complete and sound"라는 문장만 있다. 항별 분석과 합 $(d+3k)/p$는 이 글에서 따로 계산한 것이다. 지정 순열 검사의 평가값 일곱 개와 전체 프로토콜의 평가값 열두 개도 자료에 있는 숫자가 아니다.
- **참조 번호 [8], [22].** 계획을 두 단계로 소개하는 대목에 붙은 참조 번호 [8], [22]는 이 자료의 쪽수와 맞지 않는다. Week 11 자료 뒤에 이 자료를 이어 붙인 번호로 읽으면 [8]은 Week 11의 ZeroTest 보조정리, [22]는 지정 순열 검사 프로토콜에 해당한다. 이 대응은 추정이다.
- **Trace 표의 입력 행.** 자료의 표는 입력 행도 왼쪽·오른쪽·출력 세 열 아래에 적는다. 본문의 표도 같은 모양을 따랐다.
- **단위근이 있을 조건.** 자료는 $d\mid(p-1)$이 되도록 $d$를 맞추는 방법을 다루지 않고, $\omega$를 기호로만 쓴다.
- **$\Omega$의 원소 하나가 가리키는 것.** Week 11 자료는 $\Omega$의 원소 하나가 게이트 하나에 대응한다고 적었다. 이번 자료의 인코딩에서는 원소 하나가 trace의 칸 하나다.
- **$T$의 차수.** 자료는 "12개 점이므로 $\deg T=11$"이라고 적는다. 정확히는 11 이하다.
- **$S_p,S_v$.** 네 조건을 소개하는 도식은 증명자와 검증자의 매개변수를 $S_p,S_v$로 적는데, 뒤에서 $pp,vp$로 바뀌며 selector $S$와는 다른 것이다.
- **조건 번호.** 자료의 종합 표는 (1)을 게이트, (2)를 입력으로 번호를 바꿔 적는다. 이 글은 조건을 하나씩 다룰 때의 번호, 즉 (1) 입력과 (2) 게이트를 끝까지 썼다.
- **부분집합의 소멸다항식.** 수업에서는 $\Omega_{\mathrm{inp}}$의 소멸다항식을 구체적으로 다루지 않고 넘어갔고, $Z_{\Omega_{\mathrm{gates}}}$의 값을 검증자가 빠르게 계산하는 방법도 자료에 없다. 본문의 두 소멸다항식은 Week 11의 정의에서 풀어 쓴 것이다.
- **몫의 이름.** 자료는 증명자가 추가로 보내는 oracle을 $q$와 $t$라고만 적는다. $q_{\mathrm{gate}}$, $q_{\mathrm{inp}}$, $q_W$는 이 글에서 붙인 이름이다.
- **$W$의 cycle 표.** 자료에 명시된 것은 처음 두 줄과 마지막 줄이고, 가운데 세 줄은 wire 제약에 같은 규칙을 적용한 것이다.
- **전체 프로토콜의 순서.** 자료는 네 조건의 표까지만 제시한다. 네 검사를 하나의 대화로 세운 순서와 모아 쓴 검증식은 이 글에서 조합한 것이다.
- **순서도.** 본문의 두 순서도는 자료의 그림을 옮긴 것이 아니다. 첫째는 자료의 프로토콜 순서에 Week 11의 비율 ProdCheck를 풀어 넣어, 둘째는 자료의 종합 표와 앞에서 만든 도구들을 조합해 새로 작성했다.
- **정리의 증명.** 자료에는 정리의 증명과 상수 7의 유도가 없다. 영지식으로 만드는 방법, custom gate나 lookup 같은 확장, 구체적인 opening batching도 자료에 들어 있지 않다.
- **공개 자료와의 차이.** ZKP MOOC 자료와 다른 두 곳, 즉 공개 출력으로의 일반화와 다섯째 wire 제약은 수업 자료에 있는 내용이다.
- **자료에 없는 예제.** F₁₇의 지정 순열 검사 예제, witness 없이 채운 표, F₉₇에서 $\omega$를 숫자로 바꾼 예제는 자료에 없는 것을 이 글에서 계산했다.
- **복습문제.** 본문 이해를 확인하기 위해 만든 문제이며 수업의 기출문제가 아니다.

## 참고 자료

중앙대학교 인공지능보안(이준우 교수) Week 12 강의를 바탕으로 정리했다.

- Dan Boneh 외, [ZKP MOOC Lecture 5: The Plonk SNARK](https://rdi.berkeley.edu/zkp-course/assets/lecture5-2023.pdf). 수업이 가깝게 따르는 자료다. 지정 순열 검사, trace 인코딩, 네 조건, 정리의 문장을 대조했고 차이는 [SNARK로 옮기기](#snark로-옮기기)에 적었다.
- 앞 내용: [Week 11: Plonk의 ZeroTest, 누적곱과 순열 검사](/posts/ai-security-week11-plonk-proof-gadgets/), [Week 9: KZG와 Poly-IOP](/posts/ai-security-week9-kzg-and-polynomial-iop/), [Introduction to SNARK](/posts/ai-security-introduction-to-snark/).
