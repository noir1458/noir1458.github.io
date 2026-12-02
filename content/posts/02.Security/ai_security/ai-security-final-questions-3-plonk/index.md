---
title: '인공지능보안 기말대비 서술형 예상 문제 3: Plonk'
slug: ai-security-final-questions-3-plonk
publishedAt: '2026-12-02T12:00:00+09:00'
categories: Modern Cryptography
tags: [기말대비, SNARK, Plonk, Polynomial IOP, ZeroTest, Permutation, 인공지능보안]
description: '단위근과 소멸다항식, ZeroTest, 누적곱과 ProdCheck, 순열 검사와 지정 순열 검사, trace 인코딩과 gate identity, 네 가지 검사로 이루어진 Plonk Poly-IOP를 서술형 문제와 모범 답안으로 묶었다.'
math: true
draft: false
---

학기 후반에 다룬 내용을 서술형 문제로 다시 묶은 다섯 편 가운데 셋째 편이다. 범위는 Plonk다. 검사 위치의 집합 Ω와 소멸다항식, ZeroTest, 누적곱과 ProdCheck, 순열 검사와 지정 순열 검사 같은 검사 도구를 먼저 다루고, 계산 trace를 다항식 하나에 담아 네 가지 검사로 확인하는 전체 Poly-IOP로 이어진다.

주제마다 따로 정리한 글이 있고 그 글 끝에 복습문제가 있다. 여기 모은 문제는 그것과 겹치지 않게 새로 만든 것으로, 답안을 처음부터 끝까지 직접 써 보는 데 쓴다. 정의는 조건과 양화사의 순서까지, 프로토콜은 누가 무엇을 언제 보내는지까지 적어야 답이 된다.

문제는 16개이고 답안은 접어 두었다. 문제를 읽고 답을 먼저 쓴 다음 펴서 맞춰 본다. 답안 끝의 링크는 원래 글에서 그 내용을 설명하는 절이다. 문제 앞의 표시는 유형을 나타낸다.

| 표시 | 묻는 것 |
| --- | --- |
| [정의] | 용어와 성질의 정의. 조건, 양화사의 순서, 확률이 무엇에 대한 것인지까지 적는다 |
| [비교] | 두 개념의 차이. 같은 기준으로 나란히 놓는다 |
| [흐름] | 프로토콜이나 알고리즘의 순서. 누가 무엇을 만들어 누구에게 보내는지 적는다 |
| [유도] | 왜 성립하는지를 식이나 논증으로 보인다 |
| [계산] | 작은 숫자로 직접 실행한다 |

문제는 모두 이 글을 쓰면서 만든 것이고 기출문제가 아니다. 계산 문제의 숫자는 원래 글의 예제와 다르게 골랐고, 답은 따로 계산해 확인했다.

| 편 | 범위 | 바탕이 된 글 |
| --- | --- | --- |
| 1 | [영지식 증명](/posts/ai-security-final-questions-1-zero-knowledge-proof/) | 13·14·15번 글 |
| 2 | [SNARK와 KZG](/posts/ai-security-final-questions-2-snark-and-kzg/) | 16·17번 글 |
| 3 | Plonk (이 글) | 18·19번 글 |
| 4 | [MPC와 Garbled Circuit](/posts/ai-security-final-questions-4-mpc-and-garbled-circuit/) | 20·21번 글 |
| 5 | [종합 문제와 다항식 근사](/posts/ai-security-final-questions-5-cross-topic-and-polynomial-approximation/) | 12번 글과 앞의 네 편이 다룬 글 전부 |

## 1. 검사 위치 Ω와 소멸다항식, ZeroTest

<details><summary>1. [정의] 원시 k차 단위근을 정의하고, 검사 위치의 집합 Ω를 단위근의 집합으로 잡는 이유와 그런 ω가 존재할 조건을 서술하라.</summary>

$\omega\in\mathbb F_p$가 원시 $k$차 단위근(primitive $k$-th root of unity)이라는 것은 $k$제곱이 1이고, 그보다 작은 양의 지수에서는 1이 되지 않는다는 뜻이다.

$$
\omega^k=1,\qquad\omega^j\ne1\quad(0<j<k)
$$

이런 $\omega$로 $\Omega=\{1,\omega,\omega^2,\ldots,\omega^{k-1}\}$을 잡으면 정확히 $k$개의 원소를 갖는 곱셈 부분군이 된다. $\mathbb F_p^*$는 크기 $p-1$인 순환군이므로 원시 $k$차 단위근이 존재하는 조건은 $k\mid(p-1)$이다.

$\Omega$를 이렇게 잡는 이유는 $\omega$를 한 번 곱하는 연산이 다음 위치로의 이동이 되기 때문이다. $1\to\omega\to\omega^2\to\cdots\to\omega^{k-1}$로 넘어가고, 마지막 위치 $\omega^{k-1}$에 $\omega$를 곱하면 다시 $1$로 돌아온다. 그래서 위치 $x$의 다음 위치에 놓인 값을 $f(\omega x)$로 읽을 수 있고, 누적곱의 $t(\omega x)=t(x)f(\omega x)$처럼 이웃한 위치 사이의 관계를 식 하나로 쓸 수 있다. 또 이 $\Omega$의 소멸다항식은 $X^k-1$이 되어, 검증자는 $k$개의 인수를 곱하지 않고 $r^k-1$만 계산하면 된다.

**빠뜨리기 쉬운 것.** $\omega^k=1$만 확인하면 부족하다. $\omega=1$도 $1^4=1$을 만족하지만 서로 다른 네 위치를 만들지 못한다.

자세한 설명: 18번 글 [단위근: 다음 위치로 이동하는 연산을 곱셈으로 만들기](/posts/ai-security-week11-plonk-proof-gadgets/#단위근-다음-위치로-이동하는-연산을-곱셈으로-만들기), [예: p=17, ω=4](/posts/ai-security-week11-plonk-proof-gadgets/#예-p17-ω4), [소멸다항식: Ω 전체에서 0인 조건을 묶기](/posts/ai-security-week11-plonk-proof-gadgets/#소멸다항식-ω-전체에서-0인-조건을-묶기)

</details>

<details><summary>2. [유도] Ω의 소멸다항식을 정의하고, f가 Ω의 모든 점에서 0이라는 조건이 소멸다항식으로 나누어떨어진다는 조건과 같은 이유를 설명하라. Ω에서 0인 것과 영다항식인 것은 어떻게 다른가.</summary>

크기 $k$인 집합 $\Omega\subseteq\mathbb F_p$의 소멸다항식(vanishing polynomial)은 $\Omega$의 원소마다 일차 인수를 하나씩 두어 곱한 다항식이다.

$$
Z_\Omega(X)=\prod_{a\in\Omega}(X-a)
$$

차수는 $k$이고 근은 정확히 $\Omega$의 원소들이다. $\Omega$가 원시 $k$차 단위근이 만드는 부분군 $\{1,\omega,\ldots,\omega^{k-1}\}$이면 $Z_\Omega(X)=X^k-1$이다. 서로 다른 $k$개의 $\omega^i$가 모두 $X^k-1$의 근이고, 두 다항식이 같은 차수의 monic 다항식이기 때문이다. 검증자는 $r^k-1$을 반복 제곱으로 $O(\log k)$번의 체 연산에 계산한다.

$\Omega$의 원소들이 서로 다르므로 다음 동치가 성립한다.

$$
\bigl(\forall a\in\Omega,\ f(a)=0\bigr)\iff Z_\Omega(X)\mid f(X)
$$

KZG에서 $f(u)-v$를 $X-u$로 나눈 것과 같은 원리를 여러 위치의 인수에 한꺼번에 쓴 것이다. 따라서 $k$개 위치에서 0이라는 조건은, 어떤 다항식 $q$에 대해 $f(X)=q(X)Z_\Omega(X)$라는 나눗셈 관계 하나를 검사하는 것으로 바뀐다.

$\Omega$에서 0이라는 것과 영다항식이라는 것은 다르다. $X^k-1$은 $k$개 단위근에서 모두 0이지만 계수 전체가 0인 다항식은 아니다. $\Omega$에서 0이라는 것은 $Z_\Omega$가 $f$를 나눈다는 조건일 뿐이고, 여기에 $\deg f<k$가 더해질 때에만 서로 다른 근 $k$개를 갖는 $f$가 영다항식이어야 한다.

자세한 설명: 18번 글 [검사할 위치들을 집합 Ω로 정한다](/posts/ai-security-week11-plonk-proof-gadgets/#검사할-위치들을-집합-ω로-정한다), [소멸다항식: Ω 전체에서 0인 조건을 묶기](/posts/ai-security-week11-plonk-proof-gadgets/#소멸다항식-ω-전체에서-0인-조건을-묶기), [모든 위치에서 0이라는 조건은 나누어떨어진다는 조건이다](/posts/ai-security-week11-plonk-proof-gadgets/#모든-위치에서-0이라는-조건은-나누어떨어진다는-조건이다)

</details>

<details><summary>3. [흐름] ZeroTest의 전체 순서를 증명자가 보내는 것, 검증자의 challenge, 질의, 검사식으로 나누어 쓰고 건전성 오류를 구하라.</summary>

검증자는 $\langle f\rangle$를 이미 갖고 있고 $\deg f\le d$, $d\ge k$다. 다항식 oracle $\langle f\rangle$가 있다는 것은 검증자가 원하는 점 $u$에서 $f(u)$를 질의할 수 있다는 뜻이다. 증명할 것은 모든 $a\in\Omega$에서 $f(a)=0$, 즉 $Z_\Omega(X)\mid f(X)$다.

1. 증명자가 $q=f/Z_\Omega$를 계산하고, 차수 $d$ 이하인 $q$의 oracle을 먼저 보낸다.
2. 검증자가 균등한 무작위 $r\in\mathbb F_p$를 고른다.
3. 검증자가 $f(r)$와 $q(r)$를 질의하고, $Z_\Omega(r)=r^k-1$은 직접 계산한다.
4. $f(r)=q(r)(r^k-1)$이면 수락한다.

주장이 참이면 정확한 몫이 존재하므로 모든 $r$에서 검사식이 성립한다. 주장이 거짓이면 어떤 $q$를 고정하더라도 $h(X)=f(X)-q(X)Z_\Omega(X)$가 영다항식일 수 없다. $q$의 허용 차수가 $d$이므로 $\deg h\le d+k$이고, 검사식이 통과하는 것은 $r$가 $h$의 근일 때다.

$$
\Pr_r[h(r)=0]\le\min\left(1,\frac{d+k}{p}\right)\le\min\left(1,\frac{2d}{p}\right)
$$

이것은 IOP의 대수적 오류다. Oracle을 PCS commitment로 바꾼 프로토콜에서는 질의 응답마다 평가값과 평가 증명을 제공하고, opening 검증을 속이는 계산적 실패 항이 여기에 더해진다.

**빠뜨리기 쉬운 것.** 정직한 몫의 차수는 $d-k$ 이하지만, 오류는 악의적인 증명자에게 실제로 강제한 차수 한계로 계산한다. 허용 차수가 $d$이면 $(d+k)/p$이고, $\deg q\le d-k$를 강제한 경우에만 $d/p$다.

자세한 설명: 18번 글 [ZeroTest의 순서와 건전성](/posts/ai-security-week11-plonk-proof-gadgets/#zerotest의-순서와-건전성), [모든 위치에서 0이라는 조건은 나누어떨어진다는 조건이다](/posts/ai-security-week11-plonk-proof-gadgets/#모든-위치에서-0이라는-조건은-나누어떨어진다는-조건이다), [Oracle 표기와 실제 증명을 구별하기](/posts/ai-security-week11-plonk-proof-gadgets/#1-oracle-표기와-실제-증명을-구별하기)

</details>

<details><summary>4. [계산] F₁₇에서 ω=2가 원시 8차 단위근임을 확인해 Ω를 구하고, 소멸다항식의 r=3에서의 값을 계산한 뒤 주어진 f와 q에 대한 ZeroTest 검사식을 확인하라.</summary>

**주어진 것.** 체는 $\mathbb F_{17}$이고 $f(X)=X^9+3X^8-X-3$이다. 증명자가 먼저 보낸 몫은 $q(X)=X+3$이고, 검증자가 고른 평가점은 $r=3$이다.

**1. 단위근 확인.** 법 17에서 $2^1=2$, $2^2=4$, $2^3=8$, $2^4=16$, $2^5=32\equiv15$, $2^6\equiv30\equiv13$, $2^7\equiv26\equiv9$, $2^8\equiv18\equiv1$이다. 지수 1부터 7까지에서는 1이 나오지 않고 8에서 처음 1이 되므로 $\omega=2$는 원시 8차 단위근이다. $k=8$은 $p-1=16$을 나눈다.

**2. 검사 위치.** $\Omega=\{1,2,4,8,16,15,13,9\}$이다. 이 나열은 $\omega^0,\omega^1,\ldots,\omega^7$의 순서여서 $2$를 곱할 때마다 다음 위치로 가고, 마지막 $9$에 $2$를 곱하면 $18\equiv1$로 돌아온다.

**3. 소멸다항식의 값.** $\Omega$가 단위근 부분군이므로 $Z_\Omega(X)=X^8-1$이다. $3^2=9$, $3^4=81\equiv13$, $3^8\equiv169\equiv16$이므로

$$
Z_\Omega(3)=3^8-1\equiv15\pmod{17}.
$$

인수 여덟 개를 직접 곱해도 같은 값이다. $3-a$를 $\Omega$의 순서대로 법 17로 쓰면 $2,1,16,12,4,5,7,11$이고, 차례로 곱한 값은 $2,2,15,10,6,13,6,15$로 15에서 끝난다.

**4. 검사식.** 좌변은 $3^9\equiv3\cdot16=48\equiv14$와 $3\cdot3^8\equiv48\equiv14$를 써서

$$
f(3)=3^9+3\cdot3^8-3-3\equiv14+14-6=22\equiv5,
$$

우변은

$$
q(3)\,Z_\Omega(3)=6\cdot15=90\equiv5\pmod{17}
$$

이다. $f(3)=q(3)(3^8-1)$이 성립하므로 검증자는 수락한다.

**5. 확인.** 실제로 $f(X)=(X+3)(X^8-1)$이다. $a\in\Omega$이면 $a^8=1$이므로 $f(a)=a+3-a-3=0$이고, 여덟 위치에서 0이라는 조건이 몫 하나와 항등식 하나로 바뀐 것이다.

**빠뜨리기 쉬운 것.** $2^8\equiv1$만으로는 원시 8차 단위근이라고 할 수 없다. $4$도 $4^8\equiv1$을 만족하지만 $4^4\equiv1$이어서 서로 다른 위치를 네 개만 만든다.

자세한 설명: 18번 글 [예: p=17, ω=4](/posts/ai-security-week11-plonk-proof-gadgets/#예-p17-ω4), [소멸다항식: Ω 전체에서 0인 조건을 묶기](/posts/ai-security-week11-plonk-proof-gadgets/#소멸다항식-ω-전체에서-0인-조건을-묶기), [예제: 몫이 숫자 하나인 경우](/posts/ai-security-week11-plonk-proof-gadgets/#예제-몫이-숫자-하나인-경우)

</details>

## 2. 누적곱과 ProdCheck

<details><summary>5. [흐름] ProdCheck의 목표와 누적곱 다항식 t가 만족해야 하는 두 조건을 쓰고, 경계 조건이 필요한 이유와 검증자가 두 조건을 검사하는 순서, 오류 확률을 서술하라.</summary>

목표는 $\prod_{a\in\Omega}f(a)=1$이다. 검증자가 $k$개 값을 모두 읽고 곱하지 않도록, 증명자가 누적곱을 담은 다항식 $t$를 만든다.

$$
t(1)=f(1),\qquad t(\omega^s)=\prod_{i=0}^{s}f(\omega^i)\quad(1\le s\le k-1)
$$

$t$가 만족해야 하는 조건은 경계값과 순환 관계 둘이다.

$$
t(\omega^{k-1})=1,\qquad t(\omega x)-t(x)f(\omega x)=0\quad\text{for all }x\in\Omega
$$

1. **두 조건이면 충분하다.** $x=\omega^{k-1}$이면 $\omega x=1$이므로 순환 관계는 $t(1)=t(\omega^{k-1})f(1)=f(1)$이 된다. 나머지 위치를 따라가면 $t(\omega)=f(1)f(\omega)$, …, $t(\omega^{k-1})=\prod_{a\in\Omega}f(a)$이고, 경계 조건에 의해 이 곱이 1이다.
2. **경계 조건이 없으면 반례가 생긴다.** $t=0$은 어떤 $f$에 대해서도 $t(\omega x)=t(x)f(\omega x)$를 만족한다. 순환 관계만 검사하면 전체 곱이 1인지 알 수 없고, $t(\omega^{k-1})=1$이 이 무의미한 해를 제외한다.
3. **순환 관계를 ZeroTest로 바꾼다.** $t_1(X)=t(\omega X)-t(X)f(\omega X)$로 두면 순환 관계는 $t_1$이 $\Omega$에서 0이라는 조건이다. 증명자는 $q(X)=t_1(X)/(X^k-1)$을 계산하고, $t$와 $q$를 평가점이 정해지기 전에 고정한다. $\deg f\le d$일 때 허용 한계는 $\deg t\le k$, $\deg q\le d$다.
4. **질의.** 검증자는 무작위 $r\in\mathbb F_p$를 뽑은 뒤 $t(\omega^{k-1})$, $t(r)$, $t(\omega r)$, $q(r)$, $f(\omega r)$ 다섯 값을 질의한다.
5. **검사.** $t(\omega^{k-1})=1$과 $t(\omega r)-t(r)f(\omega r)=q(r)(r^k-1)$을 확인한다. $t_1$ 자체를 따로 commitment할 필요는 없고, 이미 고정된 $t,f$의 평가값으로 좌변을 계산한다.
6. **오류.** 경계 검사가 통과했는데 전체 곱이 1이 아니면 $E(X)=t(\omega X)-t(X)f(\omega X)-q(X)(X^k-1)$는 0이 아닌 차수 $d+k$ 이하의 다항식이다. 무작위 $r$에서 우연히 통과할 확률은 최대 $(d+k)/p$다.

**빠뜨리기 쉬운 것.** 이 누적곱은 첫 값을 이미 곱한 $t(1)=f(1)$에서 시작하므로 경계값이 마지막 위치 $\omega^{k-1}$에 놓인다. $t(1)=1$에서 시작하는 관례로 바꾸려면 순환 관계와 경계 조건을 함께 바꿔야 한다.

자세한 설명: 18번 글 [순환 관계만으로는 부족하다: 경계값 1](/posts/ai-security-week11-plonk-proof-gadgets/#순환-관계만으로는-부족하다-경계값-1), [ProdCheck를 ZeroTest로 바꾸기](/posts/ai-security-week11-plonk-proof-gadgets/#prodcheck를-zerotest로-바꾸기), [오류 확률과 비용](/posts/ai-security-week11-plonk-proof-gadgets/#오류-확률과-비용)

</details>

<details><summary>6. [계산] F₁₇, ω=4에서 f의 값이 위치 순서대로 (6,5,3,7)일 때 누적곱 표를 만들고 경계 조건과 순환 관계를 네 위치 모두에서 확인하라. 마지막 값을 2로 바꾸면 두 조건은 어떻게 되는가.</summary>

**1. 누적곱 표.** 위치 순서는 $(1,\omega,\omega^2,\omega^3)=(1,4,16,13)$이고 모든 계산은 법 17이다. $t(1)=f(1)$에서 시작해 다음 위치의 값을 차례로 곱한다.

| 위치 $x$ | $1$ | $\omega=4$ | $\omega^2=16$ | $\omega^3=13$ |
| --- | --- | --- | --- | --- |
| $f(x)$ | 6 | 5 | 3 | 7 |
| $t(x)$ | 6 | $30\equiv13$ | $39\equiv5$ | $35\equiv1$ |

**2. 경계 조건.** $t(\omega^3)=t(13)=1$이다. 전체 곱 $6\cdot5\cdot3\cdot7=630=17\cdot37+1\equiv1$과 일치한다.

**3. 순환 관계.** 모든 $x\in\Omega$에서 $t(\omega x)=t(x)f(\omega x)$인지 본다.

| $x$ | $\omega x$ | $t(\omega x)$ | $t(x)f(\omega x)$ |
| --- | --- | --- | --- |
| 1 | 4 | 13 | $6\cdot5=30\equiv13$ |
| 4 | 16 | 5 | $13\cdot3=39\equiv5$ |
| 16 | 13 | 1 | $5\cdot7=35\equiv1$ |
| 13 | 1 | 6 | $1\cdot6=6$ |

네 위치 모두에서 성립한다. 마지막 줄은 $\omega\cdot\omega^3=1$로 처음 위치로 돌아가는 식이고, 경계값이 1이기 때문에 $t(1)=f(1)$과 맞는다.

**4. 마지막 값을 2로 바꾼 경우.** $f=(6,5,3,2)$이면 전체 곱은 $180\equiv10$이고 누적곱은 $(6,13,5,10)$이다. 경계값이 $t(13)=10\ne1$이어서 경계 검사에서 걸린다. 순환 관계는 $x=1,4,16$에서는 그대로 성립하지만($5\cdot2=10$), $x=13$에서는 $t(1)=6$과 $t(13)f(1)=10\cdot6=60\equiv9$가 달라 성립하지 않는다.

**5. 경계 조건이 없다면.** 같은 $f=(6,5,3,2)$에 대해 $t=0$을 내면 네 위치 모두에서 $0=0\cdot f(\omega x)$로 순환 관계가 성립한다. 전체 곱이 10인데도 순환 관계만으로는 걸러지지 않고, $t(13)=0\ne1$을 보는 경계 검사가 이 해를 제외한다.

자세한 설명: 18번 글 [예: 누적곱 표](/posts/ai-security-week11-plonk-proof-gadgets/#예-누적곱-표), [순환 관계만으로는 부족하다: 경계값 1](/posts/ai-security-week11-plonk-proof-gadgets/#순환-관계만으로는-부족하다-경계값-1), [경계 조건이 없으면 생기는 반례](/posts/ai-security-week11-plonk-proof-gadgets/#경계-조건이-없으면-생기는-반례)

</details>

## 3. 비율의 곱과 순열 검사

<details><summary>7. [흐름] 비율의 곱 ∏ f(a)/g(a) = 1을 검사하는 방법을 쓰고, 이를 이용해 두 평가 벡터가 서로 순열임을 검사하는 과정과 오류 확률을 순서대로 서술하라.</summary>

**비율의 곱.** 목표는 $\prod_{a\in\Omega}f(a)/g(a)=1$이다. 먼저 모든 $a\in\Omega$에서 $g(a)\ne0$이어야 한다. 이 조건 아래 비율의 누적곱을 $t$에 저장하면 $t(\omega x)=t(x)f(\omega x)/g(\omega x)$이고, 분모를 곱해 $t(\omega x)g(\omega x)-t(x)f(\omega x)=0$으로 바꾼다. 이 식을 $\Omega$에서 ZeroTest하고, 경계값 $t(\omega^{k-1})=1$을 검사한다.

**순열 검사.** 주장은 평가 벡터 $\bigl(f(1),f(\omega),\ldots,f(\omega^{k-1})\bigr)$와 $\bigl(g(1),g(\omega),\ldots,g(\omega^{k-1})\bigr)$가 서로 순열이라는 것이다. 비교 대상은 집합이 아니라 다중집합(multiset)이어서 각 값의 등장 횟수까지 같아야 한다.

1. 평가값을 새 변수 $Y$에 대한 다항식의 근으로 삼는다. $\widehat f(Y)=\prod_{a\in\Omega}(Y-f(a))$, $\widehat g(Y)=\prod_{a\in\Omega}(Y-g(a))$이고 둘 다 차수 $k$의 monic 다항식이다.
2. 인수분해의 유일성에 따라 $\widehat f=\widehat g$는 두 평가 벡터가 같은 다중집합을 가진다는 것과 동치다. 값이 반복되면 그 근의 인수도 같은 횟수만큼 나타나므로 중복이 보존된다.
3. $f,g$를 먼저 고정한 뒤 검증자가 무작위 $\beta$를 보내고, $\widehat f(\beta)=\widehat g(\beta)$를 검사한다. 서로 다른 monic 차수 $k$ 다항식은 최고차항이 상쇄되어 차이가 최대 $k-1$차이므로, 우연히 같은 값을 낼 확률은 최대 $(k-1)/p$다.
4. 모든 $a\in\Omega$에서 $\beta-g(a)\ne0$이면 이 등식은 $\prod_{a\in\Omega}\frac{\beta-f(a)}{\beta-g(a)}=1$로 바뀐다. 위의 비율 ProdCheck를 $F_\beta(X)=\beta-f(X)$, $G_\beta(X)=\beta-g(X)$에 적용한다.
5. 증명자가 이 $\beta$로 만든 비율의 누적곱 $t$와 몫 $q$를 고정한다.
6. 검증자가 ProdCheck용 평가점 $r$를 고르고 경계값 $t(\omega^{k-1})=1$과 $t(\omega r)(\beta-g(\omega r))-t(r)(\beta-f(\omega r))=q(r)(r^k-1)$을 검사한다. 새로 고정되는 것은 $t,q$ 둘이고, 평가값 여섯 개는 $t(\omega^{k-1}),t(r),t(\omega r),q(r),f(\omega r),g(\omega r)$로 풀어 읽을 수 있다.

$(k-1)/p$는 다중집합을 비교하는 단계의 대수적 오류다. $\beta$가 어떤 $g(a)$와 같으면 분모가 0이 되고, 이런 예외 집합의 크기는 최대 $k$다. $(k-1)/p$는 ProdCheck의 오류와 이 예외까지 모두 합친 최종 보안 상한이 아니다.

**빠뜨리기 쉬운 것.** 분모를 곱해 식에서 없앴다고 $g(a)\ne0$이라는 정의 조건이 없어지지 않는다. $f=g=0$, $t=1$은 분모를 곱한 등식과 경계 검사를 통과하지만 원래 비율 $f/g$는 정의되지 않는다.

자세한 설명: 18번 글 [분수의 곱도 분모를 곱해 다항식으로 검사한다](/posts/ai-security-week11-plonk-proof-gadgets/#분수의-곱도-분모를-곱해-다항식으로-검사한다), [순열 검사: 순서 대신 중복 횟수까지 같은지 확인한다](/posts/ai-security-week11-plonk-proof-gadgets/#순열-검사-순서-대신-중복-횟수까지-같은지-확인한다), [앞의 곱 검사와 어떻게 이어지는가](/posts/ai-security-week11-plonk-proof-gadgets/#앞의-곱-검사와-어떻게-이어지는가)

</details>

<details><summary>8. [계산] F₁₇에서 f의 평가 벡터 (2,5,5,8)이 g의 평가 벡터 (5,8,2,5), h의 평가 벡터 (2,5,8,8)과 각각 서로 순열인지 β=10에서의 곱으로 검사하고, 비율의 누적곱 표로 다시 확인하라.</summary>

**주어진 것.** $\mathbb F_{17}$, $\omega=4$, 위치 순서 $\Omega=(1,4,16,13)$이고 평가 벡터는 다음과 같다. 검증자의 challenge는 $\beta=10$이다.

| 위치 $a$ | 1 | 4 | 16 | 13 |
| --- | --- | --- | --- | --- |
| $f(a)$ | 2 | 5 | 5 | 8 |
| $g(a)$ | 5 | 8 | 2 | 5 |
| $h(a)$ | 2 | 5 | 8 | 8 |

**1. 값을 근으로 만든다.** $\widehat f(Y)=(Y-2)(Y-5)^2(Y-8)$, $\widehat g(Y)=(Y-5)(Y-8)(Y-2)(Y-5)$, $\widehat h(Y)=(Y-2)(Y-5)(Y-8)^2$이다. $\widehat f$와 $\widehat g$는 같은 인수를 순서만 바꿔 곱한 것이고, $\widehat h$는 근 $5$와 $8$의 중복 횟수가 다르다.

**2. β=10에서의 곱.** 법 17에서

$$
\begin{aligned}
\widehat f(10)&=8\cdot5\cdot5\cdot2=400\equiv9,\\
\widehat g(10)&=5\cdot2\cdot8\cdot5=400\equiv9,\\
\widehat h(10)&=8\cdot5\cdot2\cdot2=160\equiv7.
\end{aligned}
$$

$\widehat f(10)=\widehat g(10)$이므로 $f$와 $g$는 통과하고, $\widehat f(10)\ne\widehat h(10)$이므로 $f$와 $h$는 거부된다. $f$와 $h$는 값의 종류 $\{2,5,8\}$은 같지만 다중집합이 다르다.

**3. 비율의 누적곱, f와 g.** $\beta=10$은 $g$의 어떤 값과도 같지 않으므로 분모가 0이 아니다.

| 위치 $a$ | 1 | 4 | 16 | 13 |
| --- | --- | --- | --- | --- |
| $\beta-f(a)$ | 8 | 5 | 5 | 2 |
| $\beta-g(a)$ | 5 | 2 | 8 | 5 |
| $(\beta-g(a))^{-1}$ | 7 | 9 | 15 | 7 |
| 비율 | $56\equiv5$ | $45\equiv11$ | $75\equiv7$ | 14 |
| 누적곱 $t(a)$ | 5 | $55\equiv4$ | $28\equiv11$ | $154\equiv1$ |

마지막 누적곱이 $t(\omega^3)=1$이므로 경계 검사를 통과한다.

**4. 비율의 누적곱, f와 h.** 분모는 $\beta-h(a)=(8,5,2,2)$이고 비율은 $8/8=1$, $5/5=1$, $5/2=5\cdot9=45\equiv11$, $2/2=1$이다. 누적곱은 $(1,1,11,11)$로 끝값이 $11\ne1$이어서 경계 검사에서 거부된다. 이 값은 $\widehat f(10)/\widehat h(10)=9\cdot7^{-1}=9\cdot5=45\equiv11$과 일치한다.

**5. 우연히 통과하는 β.** 두 곱다항식의 차이는

$$
\widehat f(Y)-\widehat h(Y)=(Y-2)(Y-5)(Y-8)\bigl[(Y-5)-(Y-8)\bigr]=3(Y-2)(Y-5)(Y-8)
$$

이다. 최고차항이 상쇄되어 차수가 $k-1=3$이고, 두 곱이 같아지는 $\beta$는 $2,5,8$ 세 개뿐이다. 17개 중 3개이므로 상한 $(k-1)/p=3/17$과 같다. 이 세 값에서는 $\beta-h(a)$가 0이 되는 위치가 있어 비율 식을 쓸 수 없다.

자세한 설명: 18번 글 [순열 검사: 순서 대신 중복 횟수까지 같은지 확인한다](/posts/ai-security-week11-plonk-proof-gadgets/#순열-검사-순서-대신-중복-횟수까지-같은지-확인한다), [앞의 곱 검사와 어떻게 이어지는가](/posts/ai-security-week11-plonk-proof-gadgets/#앞의-곱-검사와-어떻게-이어지는가), [분수의 곱도 분모를 곱해 다항식으로 검사한다](/posts/ai-security-week11-plonk-proof-gadgets/#분수의-곱도-분모를-곱해-다항식으로-검사한다)

</details>

## 4. 지정 순열 검사

<details><summary>9. [비교] 순열 검사와 지정 순열 검사의 차이를 쓰고, 지정 순열 검사가 값이 아니라 (위치, 값)의 쌍을 비교하며 그 쌍을 두 번째 변수로 묶는 이유를 설명하라.</summary>

| | 순열 검사 | 지정 순열 검사 |
| --- | --- | --- |
| 주장 | $f(\Omega)$와 $g(\Omega)$가 같은 다중집합 | 주어진 $W$에 대해 모든 $y\in\Omega$에서 $f(y)=g(W(y))$ |
| 순열 | 어떤 것이든 하나 존재하면 된다 | 미리 주어진 하나 |
| 검증자가 가진 것 | $\langle f\rangle,\langle g\rangle$ | $\langle f\rangle,\langle g\rangle,\langle W\rangle$ |

여기서 $W:\Omega\to\Omega$는 전단사인 순열이고, oracle로 줄 때는 $k$개 점의 대응표를 보간한 차수 $k$ 미만의 다항식이다. 순열을 지정해야 하는 이유는 배선이다. Plonk에서 $W$는 회로의 연결을 담고, 순열을 지정한다는 것은 "이 두 칸의 값이 같아야 한다"는 연결 관계를 고정한다는 뜻이다.

값만 비교하면 어느 위치로 갔는지 알 수 없다. 그래서 위치를 값 옆에 붙인 두 목록, 왼쪽 $\bigl(W(a),f(a)\bigr)_{a\in\Omega}$와 오른쪽 $\bigl(a,g(a)\bigr)_{a\in\Omega}$를 비교한다. 왼쪽이 오른쪽의 순열이면 모든 $y\in\Omega$에서 $f(y)=g(W(y))$다. 오른쪽 목록의 첫 좌표에는 $\Omega$의 원소가 정확히 한 번씩 나오므로, 왼쪽의 쌍 $(W(y),f(y))$와 같은 오른쪽 쌍 $(a,g(a))$는 첫 좌표에서 $a=W(y)$로 정해지고 둘째 좌표에서 $f(y)=g(W(y))$가 나온다. 역으로 모든 $y$에서 $f(y)=g(W(y))$이면, $W$가 전단사이므로 왼쪽 목록은 오른쪽 목록의 순서만 바꾼 것이다.

18번 글의 순열 검사는 체의 원소 하나짜리 값만 다루므로, 쌍을 원소 하나처럼 다루는 방법이 필요하다. 쌍 $(u,v)$를 변수가 둘인 일차식 $Y-Z\cdot u-v$로 만들고 두 목록을 각각 곱한다.

$$
\widehat f(Y,Z)=\prod_{a\in\Omega}\bigl(Y-Z\cdot W(a)-f(a)\bigr),\qquad
\widehat g(Y,Z)=\prod_{a\in\Omega}\bigl(Y-Z\cdot a-g(a)\bigr)
$$

$\mathbb F_p[Y,Z]$는 유일 인수분해 정역(UFD)이고, 인수 $Y-uZ-v$에서 $Z$의 계수와 상수항을 읽으면 $(u,v)$가 하나로 정해진다. 그래서 $\widehat f=\widehat g$는 두 쌍 목록이 서로 순열이라는 것과 동치다. 변수 없이 $u+v$ 하나로 합치면 $(1,3)$과 $(3,1)$이 구별되지 않지만, $Y-Z-3$과 $Y-3Z-1$은 다른 다항식이다. $Z$에 무작위 $\gamma$를 넣으면 각 쌍이 $\gamma W(a)+f(a)$와 $\gamma a+g(a)$로 접히고, 남는 것은 이 값들에 대한 순열 검사다.

**빠뜨리기 쉬운 것.** 방향이다. 주장은 $f(y)=g(W(y))$이고 $W$는 왼쪽 쌍 $(W(a),f(a))$에 붙는다. $W$를 붙이는 쪽을 바꾸면 $W^{-1}$에 대한 주장이 된다.

자세한 설명: 19번 글 [지정 순열 검사의 목표](/posts/ai-security-week12-plonk-poly-iop/#지정-순열-검사의-목표), [핵심 관찰: 위치와 값의 쌍이 서로 순열인가](/posts/ai-security-week12-plonk-poly-iop/#핵심-관찰-위치와-값의-쌍이-서로-순열인가), [두 번째 변수로 쌍을 인수 하나에 묶는다](/posts/ai-security-week12-plonk-poly-iop/#두-번째-변수로-쌍을-인수-하나에-묶는다)

</details>

<details><summary>10. [흐름] 지정 순열 검사 프로토콜의 순서를 두 challenge와 비율 ProdCheck를 포함해 쓰고, 오류 한계와 증명자의 비용을 서술하라.</summary>

검증자가 $\langle f\rangle,\langle g\rangle,\langle W\rangle$를 가지고 있고 $f,g\in\mathbb F_p^{(\le d)}[X]$일 때, 증명할 것은 모든 $y\in\Omega$에서 $f(y)=g(W(y))$다. 이 주장은 2변수 다항식의 등식 $\widehat f(Y,Z)=\widehat g(Y,Z)$와 동치이고, 프로토콜은 이 등식을 무작위 점 하나에서 검사한다.

1. $f,g,W$는 이미 고정되어 있다.
2. 검증자가 무작위 $\beta,\gamma\in\mathbb F_p$를 보낸다. $\beta$는 첫 변수 $Y$에, $\gamma$는 둘째 변수 $Z$에 넣는다.
3. 증명자는 $\widehat f(\beta,\gamma)=\widehat g(\beta,\gamma)$를 ProdCheck로 증명한다. 분모가 0이 아닐 때 이 등식은 $F(X)=\beta-\gamma W(X)-f(X)$, $G(X)=\beta-\gamma X-g(X)$에 대한 비율의 곱 $\prod_{a\in\Omega}F(a)/G(a)=1$이다.
4. 증명자는 누적곱 $t$와 몫 $q$를 고정한다. $t(1)=F(1)/G(1)$, $t(\omega^s)=\prod_{i=0}^{s}F(\omega^i)/G(\omega^i)$이고 $q(X)=\bigl(t(\omega X)G(\omega X)-t(X)F(\omega X)\bigr)/(X^k-1)$이다.
5. 검증자가 평가점 $r$를 뽑아 경계값 $t(\omega^{k-1})=1$과 아래의 몫 항등식을 검사한다. 질의하는 평가값은 $t(\omega^{k-1}),t(r),t(\omega r),q(r),f(\omega r),g(\omega r),W(\omega r)$ 일곱 개이고, $\gamma\,\omega r$는 검증자가 직접 계산한다.
6. 통과하면 Schwartz-Zippel에 의해 높은 확률로 $\widehat f=\widehat g$이고, 두 쌍 목록이 서로 순열이므로 $f(y)=g(W(y))$다.

$$
t(\omega r)\bigl(\beta-\gamma\,\omega r-g(\omega r)\bigr)
-t(r)\bigl(\beta-\gamma\,W(\omega r)-f(\omega r)\bigr)
\stackrel?=q(r)(r^k-1)
$$

보안 조건은 "$2d/p$가 negligible이면 complete and sound"로 주어진다. $d\ge k$이고 주장이 거짓일 때 검증자가 속는 경우를 항별로 풀어 보면 세 가지다. $\widehat f(\beta,\gamma)=\widehat g(\beta,\gamma)$가 우연히 성립하는 경우가 $k/p$ 이하(전체 차수 $k$ 이하인 0이 아닌 2변수 다항식에 대한 Schwartz-Zippel), 어떤 $a\in\Omega$에서 분모 $\beta-\gamma a-g(a)$가 0이 되는 경우가 $k/p$ 이하, 몫 항등식이 다항식으로는 틀렸는데 $r$에서 통과하는 경우가 $(d+k)/p$ 이하다. 합은 $(d+3k)/p$이고 어느 항이든 $d/p$의 상수배다. 조건의 $2d/p$는 셋째 항 $(d+k)/p\le2d/p$와 같은 모양이며, 나머지 항까지 포함해 센 것인지는 따로 적혀 있지 않다.

증명자가 다루는 다항식 $t(\omega X)G(\omega X)-t(X)F(\omega X)$의 차수는 $d+k$ 이하이고 $d\approx k$이면 약 $2k$여서, 증명 시간은 quasi-linear다. $f(y)-g(W(y))$를 바로 ZeroTest하면 차수 $k$ 정도인 두 다항식의 합성 $g(W(X))$가 차수 $k^2$까지 올라가 증명 시간이 $k$의 제곱에 비례한다. 지정 순열 검사는 $W$를 한 번 곱하고 더하는 데에만 쓰므로 차수가 제곱으로 커지지 않는다.

**빠뜨리기 쉬운 것.** $f,g,W$는 $\beta,\gamma$보다 먼저, $t$와 $q$는 $r$보다 먼저 고정되어야 한다. $\beta,\gamma$를 미리 알고 $f$를 고를 수 있으면 그 한 점에서만 곱이 맞는 $f$를 만들 수 있다.

자세한 설명: 19번 글 [지정 순열 검사 프로토콜: 두 challenge와 비율 ProdCheck](/posts/ai-security-week12-plonk-poly-iop/#2-지정-순열-검사-프로토콜-두-challenge와-비율-prodcheck), [보안과 비용](/posts/ai-security-week12-plonk-poly-iop/#보안과-비용), [2d/p를 항별로 풀어 보기](/posts/ai-security-week12-plonk-poly-iop/#2dp를-항별로-풀어-보기)

</details>

## 5. 계산 trace의 인코딩과 게이트·배선 제약

<details><summary>11. [정의] computation trace를 정의하고, 이를 Ω 위의 다항식 T 하나로 인코딩하는 매개변수와 규칙을 쓰라.</summary>

Computation trace는 모든 게이트의 왼쪽 입력, 오른쪽 입력, 출력을 기록한 표다. 계산의 완전한 기록이므로 trace를 검사하는 것이 회로를 검사하는 것이다.

매개변수는 게이트의 총 개수 $|C|$와 입력의 개수 $|I|=|I_x|+|I_w|$(공개와 비밀)로 정한다.

$$
d=3|C|+|I|,\qquad\Omega=\{1,\omega,\omega^2,\ldots,\omega^{d-1}\}\quad(\omega\text{는 원시 }d\text{차 단위근})
$$

게이트마다 값 세 개, 입력마다 값 하나이므로 $d$는 trace에 있는 값의 총 개수다. 증명자는 $\Omega$의 점 하나에 trace 값 하나를 놓고 보간해 $T\in\mathbb F_p^{(\le d)}[X]$를 만든다. 값을 놓는 규칙은 다음과 같다.

$$
\begin{aligned}
T(\omega^{-j})&=\text{입력 }\#j&&(j=1,\ldots,|I|),\\
T(\omega^{3l})&=\text{게이트 }l\text{의 왼쪽 입력}&&(l=0,\ldots,|C|-1),\\
T(\omega^{3l+1})&=\text{게이트 }l\text{의 오른쪽 입력},\\
T(\omega^{3l+2})&=\text{게이트 }l\text{의 출력}.
\end{aligned}
$$

게이트는 $\omega^0,\ldots,\omega^{3|C|-1}$을 앞에서부터 쓰고, 게이트 $l$은 연속한 세 점 $y,\omega y,\omega^2y$ $(y=\omega^{3l})$를 차지한다. 입력은 $\omega^{-j}=\omega^{d-j}$이므로 $\Omega$의 끝에서부터 채워지고, 공개 입력이 입력 번호의 앞쪽 $j\le|I_x|$를 차지한다.

**빠뜨리기 쉬운 것.** 이 인코딩에서 $\Omega$의 원소 하나는 게이트 하나가 아니라 trace의 칸 하나에 대응한다. $\Omega$의 크기가 $d$이므로 소멸다항식은 $X^d-1$이고, 원시 $d$차 단위근이 있으려면 $d\mid(p-1)$이어야 한다.

자세한 설명: 19번 글 [예제 회로](/posts/ai-security-week12-plonk-poly-iop/#예제-회로), [표를 다항식 T 하나로 인코딩한다](/posts/ai-security-week12-plonk-poly-iop/#표를-다항식-t-하나로-인코딩한다), [인코딩 규칙](/posts/ai-security-week12-plonk-poly-iop/#인코딩-규칙)

</details>

<details><summary>12. [정의] selector 다항식 S와 gate identity를 쓰고, 이 식 하나가 덧셈 게이트와 곱셈 게이트를 모두 검사하는 원리와 식이 성립해야 하는 점의 집합을 설명하라.</summary>

Selector 다항식 $S\in\mathbb F_p^{(\le d)}[X]$는 게이트마다 덧셈인지 곱셈인지를 담는다. 각 게이트의 첫 점에서 다음 값을 갖도록 정한다.

$$
S(\omega^{3l})=\begin{cases}1&\text{게이트 }l\text{이 덧셈}\\0&\text{게이트 }l\text{이 곱셈}\end{cases}
\qquad(l=0,\ldots,|C|-1)
$$

$S$는 회로 $C$에만 의존하고 입력에는 의존하지 않는다. 각 게이트의 첫 점을 모은 집합을 $\Omega_{\mathrm{gates}}=\{1,\omega^3,\omega^6,\ldots,\omega^{3(|C|-1)}\}$라 하면, gate identity는 모든 $y\in\Omega_{\mathrm{gates}}$에서 다음이 성립해야 한다는 조건이다.

$$
S(y)\bigl[T(y)+T(\omega y)\bigr]+\bigl(1-S(y)\bigr)\,T(y)\,T(\omega y)=T(\omega^2y)
$$

$T(y)$가 왼쪽 입력, $T(\omega y)$가 오른쪽 입력, $T(\omega^2y)$가 출력이다. $\omega$를 곱하면 다음 점으로 가므로 $\omega y$와 $\omega^2y$는 같은 게이트 행의 나머지 두 칸을 읽는다. $S(y)=1$이면 둘째 항이 사라져 "왼쪽 + 오른쪽 = 출력"이 되고, $S(y)=0$이면 첫째 항이 사라져 "왼쪽 × 오른쪽 = 출력"이 된다. 이 조건은 좌변에서 $T(\omega^2y)$를 뺀 식이 $\Omega_{\mathrm{gates}}$에서 0이라는 ZeroTest로 증명한다.

**빠뜨리기 쉬운 것.** 식이 0인 곳은 $\Omega$ 전체가 아니라 $\Omega_{\mathrm{gates}}$다. 게이트의 첫 점이 아닌 $y$에서는 $y,\omega y,\omega^2y$가 한 게이트의 행이 아니어서, $\Omega$ 전체에서 ZeroTest를 하면 정직한 증명자도 통과하지 못한다. 또 $S\cdot T\cdot T$ 항 때문에 검사식의 차수는 $3d$까지 될 수 있고, ZeroTest의 오류는 이 검사식 전체의 차수로 정해진다.

자세한 설명: 19번 글 [조건 (2): selector 다항식과 gate identity](/posts/ai-security-week12-plonk-poly-iop/#조건-2-selector-다항식과-gate-identity), [게이트 검사](/posts/ai-security-week12-plonk-poly-iop/#게이트-검사)

</details>

<details><summary>13. [유도] 회로의 배선 제약을 순열 W로 표현하는 방법을 쓰고, 모든 y∈Ω에서 T(y)=T(W(y))이면 모든 wire 제약이 성립함을 보이라. 이 조건은 어떤 도구로 검사하는가.</summary>

1. **배선 제약.** 게이트는 wire로 연결되어 있고, 같은 wire의 값은 trace의 여러 칸에 나타나므로 그 칸들의 값이 같아야 한다. 예를 들어 회로 $(x_1+x_2)(x_2+w_1)$에서 둘째 입력 $x_2$는 gate 0의 오른쪽과 gate 1의 왼쪽에 들어가므로 $T(\omega^{-2})=T(\omega^1)=T(\omega^3)$이어야 한다. 이 제약이 없으면 부정한 증명자가 같은 wire에 대해 게이트마다 다른 값을 쓸 수 있다. 게이트 검사는 한 행 안의 세 칸만 보기 때문이다.
2. **순열의 정의.** 같아야 하는 위치의 묶음마다 그 안에서 한 칸씩 회전시키는 순열 $W:\Omega\to\Omega$를 정의한다. 위의 묶음에서는 $W(\omega^{-2})=\omega^1$, $W(\omega^1)=\omega^3$, $W(\omega^3)=\omega^{-2}$다. 다른 것과 연결되지 않은 위치는 $W(y)=y$로 둔다. 묶음 하나가 cycle 하나가 되고, 고정된 위치를 길이 1인 cycle로 세면 길이의 합은 $d$여서 모든 점이 한 번씩 들어간다.
3. **보조정리.** 모든 $y\in\Omega$에서 $T(y)=T(W(y))$이면 모든 wire 제약이 성립한다. Cycle 안에서 각 값이 다음 값과 같으므로 cycle 전체의 값이 같기 때문이다. 위의 묶음에서는 $T(\omega^{-2})=T(W(\omega^{-2}))=T(\omega^1)=T(W(\omega^1))=T(\omega^3)$이다.
4. **역.** Wire 제약이 모두 성립하면 $y$와 $W(y)$는 같은 묶음에 있으므로 $T(y)=T(W(y))$다.
5. **도구.** 이 조건은 $f=g=T$인 지정 순열 검사다. 증명할 곱은 $\prod_{a\in\Omega}\frac{\beta-\gamma\,W(a)-T(a)}{\beta-\gamma\,a-T(a)}=1$이다. $W$는 회로에만 의존하므로 setup에서 준비하고 검증자는 $\langle W\rangle$를 받는다.

공개 입력, gate identity, 출력 칸을 모두 맞춘 표라도 한 wire의 두 칸에 다른 값을 적으면 이 배선 검사에서만 걸린다. 배선 검사가 없으면 witness를 몰라도 증명을 만들 수 있다.

**빠뜨리기 쉬운 것.** 묶음을 cycle로 갖는 순열이면 어느 방향으로 돌려도 보조정리가 성립한다. 다만 setup이 하나를 정하면 증명자와 검증자가 같은 $W$를 써야 한다.

자세한 설명: 19번 글 [조건 (3): 배선을 지정 순열로 표현한다](/posts/ai-security-week12-plonk-poly-iop/#조건-3-배선을-지정-순열로-표현한다), [같아야 하는 칸끼리 한 바퀴 돌린다](/posts/ai-security-week12-plonk-poly-iop/#같아야-하는-칸끼리-한-바퀴-돌린다), [예제: witness 없이 표를 채우면 어디서 걸리는가](/posts/ai-security-week12-plonk-poly-iop/#예제-witness-없이-표를-채우면-어디서-걸리는가)

</details>

<details><summary>14. [계산] 게이트가 둘인 회로 (x₁+w₁)·w₁에서 x₁=3, w₁=2일 때 trace 표를 채워 Ω의 점에 배치하고, selector 값과 gate identity, 배선 순열 W의 cycle을 구하라.</summary>

**주어진 것.** Gate 0은 덧셈 $x_1+w_1$이고, gate 1은 gate 0의 출력에 $w_1$을 곱하는 곱셈이다. $x_1$은 공개 입력(입력 #1), $w_1$은 비밀 witness(입력 #2)이고 공개 출력은 $y=10$이다. 체는 $\mathbb F_{17}$, $\omega=2$를 쓴다.

**1. 매개변수.** $|C|=2$, $|I|=|I_x|+|I_w|=1+1=2$이므로 $d=3\cdot2+2=8$이다. $\mathbb F_{17}$에서 $2^4=16\equiv-1$, $2^8\equiv1$이므로 $\omega=2$는 원시 8차 단위근이고 $8\mid16$이다. $\Omega=\{\omega^0,\ldots,\omega^7\}=\{1,2,4,8,16,15,13,9\}$이다.

**2. Trace 표.** 입력 행의 두 값은 왼쪽·오른쪽 입력이 아니라 $x_1,w_1$이다.

| 행 | 왼쪽 입력 | 오른쪽 입력 | 출력 |
| --- | --- | --- | --- |
| 입력 $(x_1,w_1)$ | 3 | 2 | |
| Gate 0 ($+$): $x_1+w_1$ | 3 | 2 | 5 |
| Gate 1 ($\times$) | 5 | 2 | 10 |

**3. Ω 위의 배치.** 게이트 $l$은 $\omega^{3l},\omega^{3l+1},\omega^{3l+2}$를 쓰고, 입력 $\#j$는 $\omega^{-j}=\omega^{8-j}$에 놓인다.

| 점 | $\omega^0$ | $\omega^1$ | $\omega^2$ | $\omega^3$ | $\omega^4$ | $\omega^5$ | $\omega^6=\omega^{-2}$ | $\omega^7=\omega^{-1}$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $\mathbb F_{17}$의 원소 | 1 | 2 | 4 | 8 | 16 | 15 | 13 | 9 |
| $T$의 값 | 3 | 2 | 5 | 5 | 2 | 10 | 2 | 3 |
| 역할 | gate 0 왼쪽 | gate 0 오른쪽 | gate 0 출력 | gate 1 왼쪽 | gate 1 오른쪽 | gate 1 출력 | 입력 2, $w_1$ | 입력 1, $x_1$ |

점의 개수는 $3\cdot2+2=8=d$로 정확히 맞는다.

**4. Selector와 gate identity.** Gate 0이 덧셈, gate 1이 곱셈이므로 $S(\omega^0)=1$, $S(\omega^3)=0$이고 $\Omega_{\mathrm{gates}}=\{\omega^0,\omega^3\}$이다.

| $y$ | $S(y)$ | 종류 | $S(y)[T(y)+T(\omega y)]+(1-S(y))T(y)T(\omega y)$ | $T(\omega^2y)$ | 차 |
| --- | --- | --- | --- | --- | --- |
| $\omega^0$ | 1 | 덧셈 | $1\cdot(3+2)+0\cdot(3\cdot2)=5$ | $T(\omega^2)=5$ | 0 |
| $\omega^3$ | 0 | 곱셈 | $0\cdot(5+2)+1\cdot(5\cdot2)=10$ | $T(\omega^5)=10$ | 0 |

두 게이트 점에서 gate identity의 좌변과 우변의 차가 0이다. 게이트의 첫 점이 아닌 $y=\omega^1$에서는 식이 $(2,5,5)$를 읽는데 $2+5\ne5$, $2\cdot5\ne5$로 덧셈으로도 곱셈으로도 맞지 않는다.

**5. Wire 제약.**

| 제약 | 의미 | 공통 값 |
| --- | --- | --- |
| $T(\omega^{-1})=T(\omega^0)$ | $x_1$이 gate 0에 들어간다 | 3 |
| $T(\omega^{-2})=T(\omega^1)=T(\omega^4)$ | $w_1$이 gate 0과 gate 1에 들어간다 | 2 |
| $T(\omega^2)=T(\omega^3)$ | gate 0의 출력이 gate 1에 들어간다 | 5 |

Gate 1의 출력 칸 $\omega^5$는 다른 칸과 연결되지 않는다.

**6. 배선 순열의 cycle.** 묶음마다 한 칸씩 회전시키고 연결이 없는 $\omega^5$는 고정한다.

| cycle | 길이 | 지수로 쓴 위치 |
| --- | --- | --- |
| $(\omega^{-2}\ \omega^1\ \omega^4)$ | 3 | 6, 1, 4 |
| $(\omega^{-1}\ \omega^0)$ | 2 | 7, 0 |
| $(\omega^2\ \omega^3)$ | 2 | 2, 3 |
| $(\omega^5)$ | 1 | 5 |

길이를 더하면 $3+2+2+1=8=d$로 모든 점이 한 번씩 들어간다. 점마다 쓰면 $W(\omega^0)=\omega^7$, $W(\omega^1)=\omega^4$, $W(\omega^2)=\omega^3$, $W(\omega^3)=\omega^2$, $W(\omega^4)=\omega^6$, $W(\omega^5)=\omega^5$, $W(\omega^6)=\omega^1$, $W(\omega^7)=\omega^0$이고, 여덟 점 모두에서 $T(y)=T(W(y))$다.

**7. 입력과 출력의 점.** $\Omega_{\mathrm{inp}}=\{\omega^{-1}\}$이고 공개 입력과 비교되는 값은 $T(\omega^{-1})=3$ 하나다. Witness 칸 $T(\omega^{-2})=2$에는 직접 거는 제약이 없고 배선으로 gate 0과 gate 1의 오른쪽 입력에 묶인다. 출력 칸은 $\omega^{3|C|-1}=\omega^5$이고 $T(\omega^5)=10=y$다. 이 줄의 $y$는 $\Omega$의 점이 아니라 공개된 출력값이다.

자세한 설명: 19번 글 [인코딩 규칙](/posts/ai-security-week12-plonk-poly-iop/#인코딩-규칙), [조건 (2): selector 다항식과 gate identity](/posts/ai-security-week12-plonk-poly-iop/#조건-2-selector-다항식과-gate-identity), [같아야 하는 칸끼리 한 바퀴 돌린다](/posts/ai-security-week12-plonk-poly-iop/#같아야-하는-칸끼리-한-바퀴-돌린다)

</details>

## 6. 네 가지 검사와 전체 Plonk Poly-IOP

<details><summary>15. [흐름] 증명자가 보낸 T가 올바른 trace임을 뜻하는 네 조건을 쓰고, 각 조건을 어느 점들 위에서 어떤 도구로 검사하는지 서술하라.</summary>

증명자는 $T$를 만들어 $\langle T\rangle$를 보내고, 다음 네 조건을 증명한다.

| 조건 | 주장 | 범위 | 도구 |
| --- | --- | --- | --- |
| (1) 입력 | $T(y)-v(y)=0$ | $y\in\Omega_{\mathrm{inp}}$ | ZeroTest |
| (2) 게이트 | $S(y)[T(y)+T(\omega y)]+(1-S(y))T(y)T(\omega y)-T(\omega^2y)=0$ | $y\in\Omega_{\mathrm{gates}}$ | ZeroTest |
| (3) 배선 | $T(y)-T(W(y))=0$ | $y\in\Omega$ | 지정 순열 검사 |
| (4) 출력 | $T(\omega^{3\lvert C\rvert-1})=0$. 공개 출력 $y$가 있으면 $T(\omega^{3\lvert C\rvert-1})=y$ | 한 점 | 평가 한 번 |

1. **입력.** 증명자와 검증자가 둘 다 공개 입력을 담은 다항식 $v\in\mathbb F_p^{(\le|I_x|)}[X]$를 보간한다. $j=1,\ldots,|I_x|$에 대해 $v(\omega^{-j})$가 입력 $\#j$다. 공개 입력이 놓인 점들 $\Omega_{\mathrm{inp}}=\{\omega^{-1},\ldots,\omega^{-|I_x|}\}$ 위에서 $T-v$를 ZeroTest한다. 이 집합은 부분군이 아니므로 소멸다항식은 정의대로 $Z_{\Omega_{\mathrm{inp}}}(X)=\prod_{j=1}^{|I_x|}(X-\omega^{-j})$이고, 검사식은 $T(r)-v(r)=q_{\mathrm{inp}}(r)\,Z_{\Omega_{\mathrm{inp}}}(r)$이다. $v(r)$와 $Z_{\Omega_{\mathrm{inp}}}(r)$는 검증자가 $|I_x|$에 비례하는 시간에 직접 계산한다.
2. **게이트.** 각 게이트의 첫 점을 모은 $\Omega_{\mathrm{gates}}$ 위에서 gate identity를 ZeroTest한다. 검증자는 $S(r),T(r),T(\omega r),T(\omega^2r)$와 몫 $q_{\mathrm{gate}}(r)$를 얻어 좌변을 직접 조립하고 $q_{\mathrm{gate}}(r)\,Z_{\Omega_{\mathrm{gates}}}(r)$와 비교한다.
3. **배선.** $\Omega$ 전체에서 $T(y)=T(W(y))$를 $f=g=T$인 지정 순열 검사로 증명한다.
4. **출력.** 마지막 게이트의 출력 칸 $\omega^{3|C|-1}$에서 평가 질의 한 번이면 된다. 공개된 값 $y$에 대해 $C(x,w)=y$를 증명하려면 $T(\omega^{3|C|-1})=y$를 확인하면 되고, 이는 $C(x,w)-y=0$을 증명하는 것과 같으므로 $C(x,w)=0$이라는 정의에 맞는다. 이 줄의 $y$는 $\Omega$의 점이 아니라 공개된 출력값이다.

**빠뜨리기 쉬운 것.** (1)이 검사하는 것은 공개 입력뿐이다. Witness 칸에는 아무 제약이 없고, 계산이 그 값과 일관되는지는 게이트 검사와 배선 검사가 보장한다. 그리고 집합이 바뀌면 소멸다항식도 바뀐다. 입력은 $\Omega_{\mathrm{inp}}$, 게이트는 $\Omega_{\mathrm{gates}}$, 배선의 ProdCheck는 $\Omega$ 전체다.

자세한 설명: 19번 글 [네 가지 조건](/posts/ai-security-week12-plonk-poly-iop/#네-가지-조건), [부분집합 위의 ZeroTest](/posts/ai-security-week12-plonk-poly-iop/#부분집합-위의-zerotest), [전체 PLONK Poly-IOP](/posts/ai-security-week12-plonk-poly-iop/#6-전체-plonk-poly-iop)

</details>

<details><summary>16. [비교] Plonk Poly-IOP에서 전처리(Setup)로 고정되는 것과 증명마다 만들어지는 것을 구별하고, 보안 정리의 내용과 이 Poly-IOP를 SNARK로 옮기는 단계를 서술하라.</summary>

**전처리.** $\mathrm{Setup}(C)$는 회로 $C$로부터 selector $S$와 배선 순열 $W$를 계산해 $pp:=(S,W)$, $vp:=(\langle S\rangle,\langle W\rangle)$로 고정한다. 회로마다 한 번 하고 회로에만 의존한다. $S$와 $W$는 증명마다 다시 보내지 않으며, 같은 회로에 대한 모든 증명이 같은 $vp$를 쓴다. 이 setup은 untrusted다. 결정적이고 비밀을 쓰지 않으므로 누구나 $C$로부터 $S$와 $W$를 다시 계산해 $vp$를 확인할 수 있다.

**증명별 메시지.** 증명자는 $x,w$에 의존하는 trace 다항식 $T$를 만들어 $\langle T\rangle$를 보낸다. 이어서 $T,S,v$에 의존하는 ZeroTest의 몫 $q_{\mathrm{gate}},q_{\mathrm{inp}}$와, $T,W$ 및 challenge $\beta,\gamma$에 의존하는 배선 검사의 누적곱 $t$와 몫 $q_W$를 고정한다. 검증자는 $x$로 $v$를 보간하고 challenge를 고르며 소멸다항식의 값을 계산한다. 고정 순서는 $S,W$가 setup에서, $T$가 $\beta,\gamma$보다 먼저, $t$와 몫들이 평가점 $r$보다 먼저다.

**보안 정리.** "PLONK Poly-IOP는 $7|C|/p$가 negligible이라는 가정 아래 complete하고 knowledge sound하다"로 주어진다. 이 정리는 영지식을 말하지 않는다.

**SNARK로 옮기기.** 세 가지를 치환한다.

1. Oracle $\langle T\rangle,\langle S\rangle,\langle W\rangle$와 도구의 추가 oracle $\langle q\rangle,\langle t\rangle$를 KZG 같은 PCS의 commitment로 바꾼다.
2. Oracle 질의를 평가값과 batch한 평가 증명으로 바꾼다.
3. 검증자의 무작위 점을 Fiat-Shamir로 만든다.

결과로 증명은 $|C|$와 무관하게 $O(1)$개의 commitment와 평가값이고 검증자가 빠르다. 이 $O(1)$은 개수에 대한 말이다. 검증자는 여전히 $x$를 읽고 $v$를 다뤄야 하고, 증명자의 비용은 $d$에 대해 quasi-linear로 남는다.

**빠뜨리기 쉬운 것.** 회로 전처리와 PCS의 매개변수 생성은 별개의 단계다. Trusted setup이 필요한 것은 PCS가 그것을 요구할 때뿐이고 KZG의 $\tau$가 그 예다. 그래서 $\mathrm{Setup}(C)$가 untrusted라는 말과 KZG에 trusted setup이 필요하다는 말이 함께 성립한다.

자세한 설명: 19번 글 [전처리와 증명별 메시지를 구별한다](/posts/ai-security-week12-plonk-poly-iop/#전처리와-증명별-메시지를-구별한다), [보안 정리와 untrusted setup](/posts/ai-security-week12-plonk-poly-iop/#보안-정리와-untrusted-setup), [SNARK로 옮기기](/posts/ai-security-week12-plonk-poly-iop/#snark로-옮기기)

</details>

## 참고 자료

중앙대학교 인공지능보안(이준우 교수) 강의를 정리한 아래 글들을 바탕으로 만들었다. 답안의 근거와 더 자세한 설명은 각 글에 있다.

- [18. Plonk의 ZeroTest, 누적곱과 순열 검사](/posts/ai-security-week11-plonk-proof-gadgets/)
- [19. Plonk의 지정 순열 검사와 전체 Poly-IOP](/posts/ai-security-week12-plonk-poly-iop/)
