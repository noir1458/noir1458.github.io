---
title: '인공지능보안 기말대비 서술형 예상 문제 2: SNARK와 KZG'
slug: ai-security-final-questions-2-snark-and-kzg
publishedAt: '2026-12-02T11:00:00+09:00'
categories: Modern Cryptography
tags: [기말대비, SNARK, KZG, Polynomial Commitment, Fiat-Shamir, IOP, 인공지능보안]
description: 'SNARK의 네 성질, statement와 witness로 읽는 응용, commitment와 무작위 한 점 검사, KZG의 setup부터 pairing 검증까지, Fiat-Shamir와 grinding, Poly-IOP에서 SNARK로 가는 구조를 서술형 문제와 모범 답안으로 묶었다.'
math: true
draft: false
---

학기 후반에 다룬 내용을 서술형 문제로 다시 묶은 다섯 편 가운데 둘째 편이다. 범위는 SNARK의 정의와 KZG 다항식 commitment다. SNARK라는 이름의 네 성질과 영지식, statement와 witness로 읽는 응용, commitment와 무작위 한 점 검사, KZG의 setup부터 pairing 검증까지, Fiat-Shamir 변환과 grinding, Poly-IOP가 SNARK가 되는 구조를 다룬다.

주제마다 따로 정리한 글이 있고 그 글 끝에 복습문제가 있다. 여기 모은 문제는 그것과 겹치지 않게 새로 만든 것으로, 답안을 처음부터 끝까지 직접 써 보는 데 쓴다. 정의는 조건과 양화사의 순서까지, 프로토콜은 누가 무엇을 언제 보내는지까지 적어야 답이 된다.

문제는 14개이고 답안은 접어 두었다. 문제를 읽고 답을 먼저 쓴 다음 펴서 맞춰 본다. 답안 끝의 링크는 원래 글에서 그 내용을 설명하는 절이다. 문제 앞의 표시는 유형을 나타낸다.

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
| 2 | SNARK와 KZG (이 글) | 16·17번 글 |
| 3 | [Plonk](/posts/ai-security-final-questions-3-plonk/) | 18·19번 글 |
| 4 | [MPC와 Garbled Circuit](/posts/ai-security-final-questions-4-mpc-and-garbled-circuit/) | 20·21번 글 |
| 5 | [종합 문제와 다항식 근사](/posts/ai-security-final-questions-5-cross-topic-and-polynomial-approximation/) | 12번 글과 앞의 네 편이 다룬 글 전부 |

## 1. SNARK의 네 성질과 영지식

<details><summary>1. [정의] SNARK의 S(Succinct)와 N(Non-interactive)이 각각 요구하는 것을 정의하고, 각 성질만으로는 따라오지 않는 것을 함께 서술하라.</summary>

Succinct는 증명 길이와 검증 비용이 원래의 큰 계산에 비해 작아야 한다는 요구다. 증명이 짧다는 것과 검증이 빠르다는 것을 모두 포함한다. 관계를 검사하는 계산의 크기를 $T$라 할 때, $T$에 비례하는 실행 기록 전체를 보내고 검증자가 전부 재검사하는 방식과 구별된다. 강한 간결성의 예로는 회로 $C$와 공개 입력 $x$에 대해 보안 매개변수 의존성을 생략한 $|\pi|=O(\log|C|)$, $\operatorname{time}(V)=O(|x|+\log|C|)$ 형태가 있다. 모든 SNARK의 복잡도가 이 식 하나라는 뜻은 아니다.

Succinct만으로 따라오지 않는 것이 있다. 공개 입력을 읽는 비용 $|x|$는 남고, 모든 SNARK가 같은 크기의 증명을 갖는 것도 아니다. 증명 생성이 빠르다는 것과 정보가 비공개라는 것도 별개의 요구다. 검증 비용을 줄이기 위해 증명 생성 쪽에는 상당한 계산이 들어갈 수 있고, 짧은 문자열에도 비밀의 특정 비트가 그대로 들어갈 수 있다.

Non-interactive는 증명자가 증명 메시지 $\pi$를 보내면 검증자가 자신의 무작위 질문에 대한 추가 응답을 기다리지 않고 검사한다는 요구다. 증명 생성·검증 단계에 대화가 없다는 성질이다. 공개 매개변수나 검증키가 필요 없다는 뜻이 아니며, 사전 설정을 어떻게 준비하는지는 별도의 문제다. 이 단어 자체가 모든 체계의 공개 검증 가능성을 뜻하지도 않는다.

자세한 설명: 16번 글 [S: Succinct](/posts/ai-security-introduction-to-snark/#s-succinct), [N: Non-interactive](/posts/ai-security-introduction-to-snark/#n-non-interactive), 17번 글 [NARK에 간결성을 더하면 SNARK](/posts/ai-security-week9-kzg-and-polynomial-iop/#nark에-간결성을-더하면-snark)

</details>

<details><summary>2. [비교] proof와 argument의 차이를 건전성이 상대하는 증명자의 범위로 서술하고, SNARK의 K(Knowledge)가 요구하는 것이 membership soundness와 어떻게 다른지, zk-는 여기에 무엇을 더하는지 서술하라.</summary>

Proof와 argument는 건전성(soundness)을 어떤 증명자에 대해 요구하는지가 다르다. Proof는 계산 능력이 무제한인 증명자까지 거짓 증명을 만들지 못하게 한다. Argument는 효율적인 PPT 증명자에 대해서만 건전성을 요구하는 계산적 보장이다. SNARK의 엄밀한 분류는 argument이고, 공격자의 계산 제한과 암호학적 가정이 보안의 일부가 된다. $\pi$를 관례적으로 "proof"라고 불러도 이 분류는 바뀌지 않는다.

Knowledge는 검증자를 충분히 높은 확률로 설득하는 증명자의 동작에서 witness를 추출할 수 있어야 한다는 요구다(지식 건전성, knowledge soundness). 명제가 참이라는 것만 말하는 membership soundness와 구별된다. 추출기는 보안 정의에 등장하는 알고리즘이다. 실제 검증자가 받은 $\pi$를 해독해 비밀을 읽는 기능이 아니고, 검증자가 증명을 한 번 수락했다는 사실만으로 witness가 검증자에게 전달되는 것도 아니다.

zk-는 증명이 공개 입력과 주장의 참 여부를 넘어서는 witness 정보를 드러내지 않아야 한다는 영지식성(zero-knowledge)을 더한다. SNARK에서 zk-는 선택 사항이다. SNARK라는 이름은 지식 건전성까지 요구하고, zk-SNARK일 때 영지식성도 요구한다.

**빠뜨리기 쉬운 것.** Proof와 argument의 구별은 검증자가 빠른지가 아니라 건전성의 양화 범위(무제한 증명자인가, PPT 증명자인가)에 있다.

자세한 설명: 16번 글 [AR: Argument](/posts/ai-security-introduction-to-snark/#ar-argument), [K: Knowledge](/posts/ai-security-introduction-to-snark/#k-knowledge), [zk-: 선택적으로 추가하는 영지식성(zero-knowledge)](/posts/ai-security-introduction-to-snark/#zk--선택적으로-추가하는-영지식성zero-knowledge)

</details>

## 2. Statement와 witness로 읽는 응용

<details><summary>3. [정의] 서비스가 약속한 모델로 추론했다는 것과 그 모델의 테스트셋 정확도를 가중치를 공개하지 않고 증명하려 한다. 무엇을 공개 입력으로 두고 무엇을 witness로 숨기는지 정하고, 증명할 관계를 식으로 쓰라.</summary>

증명할 주장은 공개 입력 $u$와 witness $w$로 나누어 관계 $R(u,w)=1$로 적는다. $u$는 검증자가 확인하려는 공개 statement이고, $w$는 이를 만족시키는 증명자의 데이터다.

추론 검증에서는 입력 $a$, 가중치 $\theta$, 출력 $y$에 대해 $y=f_\theta(a)$를 보이려 한다. 모델 commitment를 $C_\theta=\operatorname{Com}(\theta;\rho)$라 하고 $u=(a,y,C_\theta)$, $w=(\theta,\rho)$로 둔다.

$$
R(u,w)=1
\iff
\begin{cases}
\operatorname{Com}(\theta;\rho)=C_\theta,\\
f_\theta(a)=y.
\end{cases}
$$

첫 식은 등록한 모델과 같은 모델인지를, 둘째 식은 그 모델로 이 출력을 계산했는지를 확인한다. 두 식을 같은 witness $\theta$에 묶어야 한다. 출력만 확인하도록 관계를 쓰면 "어떤 모델이 이 출력을 낸다"는 주장이 되어 약속한 모델과 연결되지 않는다.

정확도 증명에서도 가중치를 witness로 두고, 모델 commitment와 고정된 테스트셋 $D=\{(a_i,\ell_i)\}_{i=1}^n$에 대한 조건을 함께 묶는다. 정확도 90% 이상이라는 조건을 정수 연산으로 쓰면

$$
10\sum_{i=1}^n\mathbf1[f_\theta(a_i)=\ell_i]\ge9n
$$

이다. $\mathbf1[\cdot]$은 괄호 안 조건이 참이면 $1$, 거짓이면 $0$인 지시 함수다. $n=20$이면 정답이 최소 18개여야 한다. 모델뿐 아니라 테스트셋과 평가 규칙도 고정해야 유리한 데이터만 골라 평가하는 일을 막을 수 있다.

**빠뜨리기 쉬운 것.** 검증 성공은 선택한 관계 $R$에 관한 보장이다. $y$가 현실에서 올바른 답이라는 것, 그 테스트셋 밖에서의 정확도나 일반화 성능은 따라오지 않는다. 가중치를 숨기려면 commitment 자체도 적절한 은닉성을 가져야 한다.

자세한 설명: 16번 글 [무엇을 증명하는지 먼저 정한다](/posts/ai-security-introduction-to-snark/#무엇을-증명하는지-먼저-정한다), [예제: 모델 commitment와 계산 결과 연결](/posts/ai-security-introduction-to-snark/#예제-모델-commitment와-계산-결과-연결), [모델을 숨긴 채 성능을 증명하기](/posts/ai-security-introduction-to-snark/#모델을-숨긴-채-성능을-증명하기)

</details>

<details><summary>4. [비교] proof-based rollup과 비공개 거래에서 각각 무엇을 공개 입력으로 두고 무엇을 witness로 두는지 적고, 두 응용에서 succinctness와 영지식이 맡는 역할을 비교하라.</summary>

두 응용 모두 관계 $R(u,w)=1$에서 공개 입력 $u$와 witness $w$를 어떻게 나누는지로 읽는다.

| 항목 | Proof-based rollup | 비공개 거래 |
| --- | --- | --- |
| 증명할 관계 | 거래 배치의 처리 결과가 정해진 상태 전이 규칙을 만족한다 | 소유권 조건이 성립하고 $\sum_i\mathrm{input}_i=\sum_j\mathrm{output}_j+\mathrm{fee}$다 |
| 공개 입력의 예 | 이전·이후 상태에 대한 commitment, 배치 정보 | 공개 commitment와 중복 사용 방지 정보 |
| Witness의 예 | 거래 데이터와 실행에 필요한 내부 값 | 소유권 비밀, 금액, commitment의 opening |
| 관련이 큰 성질 | succinctness | 영지식 |

Rollup에서는 오프체인 서비스가 여러 거래를 묶어 처리하고, L1은 거래 전체를 재실행하는 대신 상태 전이 증명을 검증한다. 계산 결과의 정확성을 짧게 검증하는 succinctness가 중심이고 영지식이 반드시 필요한 것은 아니다. 거래 데이터를 숨기는지는 별도의 설계이므로, 이름에 zk가 들어간 zkRollup도 어떤 정보가 공개되는지 따로 확인해야 한다.

비공개 거래에서는 소유권과 금액 보존 같은 조건의 유효성을 공개적으로 확인하면서 거래의 세부 값을 숨기려 한다. 숨길 값을 witness에 두므로, 증명이 공개 statement를 넘어서는 witness 정보를 드러내지 않는다는 영지식이 이 목적에 대응하는 성질이다. 어떤 필드를 공개하는지는 프로토콜에 따라 달라진다.

두 경우 모두 검증 성공은 선택한 관계에 관한 보장이다. 관계에서 빠뜨린 조건까지 검사해 주지는 않는다. 올바른 상태 전이 증명을 받았다는 것과 사용자에게 필요한 데이터가 실제로 제공된다는 것은 다른 조건이다.

자세한 설명: 16번 글 [무엇을 증명하는지 먼저 정한다](/posts/ai-security-introduction-to-snark/#무엇을-증명하는지-먼저-정한다), [Proof-based rollup](/posts/ai-security-introduction-to-snark/#proof-based-rollup), [비공개 거래](/posts/ai-security-introduction-to-snark/#비공개-거래)

</details>

## 3. Commitment와 무작위 다항식 검사

<details><summary>5. [정의] commitment의 binding과 hiding을 각각 정의하고, 메시지 후보가 적을 때 c=H(m)만으로는 어느 성질이 깨지는지 서술하라.</summary>

Commitment는 값 $m$을 먼저 고정해 전달하고, 나중에 필요할 때 열어 확인하는 도구다. $\operatorname{Commit}(m,r)\to c$로 $c$를 만들고 $\operatorname{Verify}(m,r,c)\to\{0,1\}$로 연 값을 확인한다. 요구하는 성질은 둘이다.

- **Binding**: 같은 commitment를 서로 다른 메시지로 열 수 없어야 한다.
- **Hiding**: 열기 전에는 commitment로 메시지를 알아내지 못해야 한다.

가위바위보에서 Alice가 먼저 자신의 수를 고정하고 Bob이 수를 정한 뒤 Alice가 연다고 하자. Binding은 Alice가 뒤늦게 수를 바꾸는 것을 막고, hiding은 Bob이 Alice의 수를 미리 읽는 것을 막는다.

$c=H(m)$이면 메시지 후보가 세 개뿐이므로 Bob이 후보를 모두 해시해 $c$와 비교할 수 있다. 깨지는 것은 hiding이다. 충분히 긴 독립 난수 $r$를 넣은 $H(m,r)$가 이 문제를 피하는 출발점이다.

**빠뜨리기 쉬운 것.** 충돌 저항성만으로 hiding까지 증명되는 것은 아니다. Hiding은 적절한 해시와 난수 길이, random oracle 같은 모델을 함께 전제한다. Binding이 있다고 hiding이 따라오는 것도 아니다.

자세한 설명: 17번 글 [Commitment: 먼저 고정하고 나중에 확인한다](/posts/ai-security-week9-kzg-and-polynomial-iop/#commitment-먼저-고정하고-나중에-확인한다)

</details>

<details><summary>6. [유도] 차수 d 이하인 두 다항식의 동일성을 무작위 한 점의 값만으로 검사할 수 있는 이유를 오류 확률의 상계와 함께 보이고, 다항식을 먼저 고정해야 하는 이유를 서술하라.</summary>

1. 체 위에서 0이 아닌 차수 $d$ 이하의 다항식은 근이 최대 $d$개다.
2. 따라서 0이 아닌 $f$를 **먼저 고정한 뒤** $r$를 $\mathbb F_p$에서 균등하게 뽑으면, $r$가 그 근 가운데 하나일 확률은 $\Pr_r[f(r)=0]\le\min(1,d/p)$다.
3. $\deg f,\deg g\le d<p$인 두 다항식의 동일성은 $f-g$에 이 사실을 적용한다. $f\ne g$이면 $f-g$는 0이 아닌 차수 $d$ 이하의 다항식이므로 $\Pr_r[f(r)=g(r)]\le d/p$다.
4. $p\approx2^{256}$, $d\le2^{40}$이면 이 비율은 대략 $2^{-216}$ 이하다. 그래서 무작위 $r$에서 $f(r)=g(r)$임을 확인하고 $f=g$로 받아들여도, 서로 다른 다항식을 같다고 잘못 받아들일 확률이 작다.
5. 상계의 분자는 입력 다항식의 차수가 아니라 검사하는 식 전체의 차수다. 차수가 각각 $d$ 이하인 $f,q,h$에 대해 $f=qh$를 $f(r)=q(r)h(r)$로 검사하면 차이 다항식 $f-qh$의 차수가 최대 $2d$이므로 상계는 $2d/p$다.
6. 순서가 바뀌면 이 논증을 쓸 수 없다. $r$를 먼저 공개한 뒤 다항식을 고르게 하면 $h(X)=X-r$ 같은 0이 아닌 다항식이 항상 $h(r)=0$을 만족한다. 확률은 고정된 다항식에 대해 $r$를 뽑는 데서 나오므로, commitment를 먼저 보내고 그다음에 $r$를 정한다.

다변수에서는 SZDL lemma가 같은 역할을 한다. 0이 아닌 $F(X_1,\ldots,X_m)$의 총차수가 $d$ 이하이고, $F$를 고정한 뒤 각 $r_i$를 $\mathbb F_p$에서 독립적으로 균등하게 고르면 $\Pr[F(r_1,\ldots,r_m)=0]\le\min(1,d/p)$다.

**빠뜨리기 쉬운 것.** 이 결과는 "한 점에서 같으면 반드시 같은 다항식"이라는 말이 아니다. 서로 다른 고정 다항식을 같다고 잘못 받아들일 확률이 작다는 말이고, 검사를 통과한 뒤 두 다항식이 같을 사후확률을 계산한 것도 아니다.

자세한 설명: 17번 글 [무작위 지점 하나로 항등식을 검사하는 이유](/posts/ai-security-week9-kzg-and-polynomial-iop/#무작위-지점-하나로-항등식을-검사하는-이유), [KZG commitment끼리 비교하면 되지 않는가](/posts/ai-security-week9-kzg-and-polynomial-iop/#kzg-commitment끼리-비교하면-되지-않는가)

</details>

<details><summary>7. [계산] F₁₃ 위의 두 다항식 f(X)=X³+4X²+2X+5와 g(X)=X³+X²+3X+2가 무작위 한 점에서 일치할 확률의 상계와 실제 값을 구하라.</summary>

**주어진 것.** $\mathbb F_{13}$ 위에서 차수 한계를 $d=3$으로 두고

$$
f(X)=X^3+4X^2+2X+5,\qquad g(X)=X^3+X^2+3X+2
$$

를 먼저 고정한 뒤 $r\in\mathbb F_{13}$를 균등하게 뽑는다.

- (가) $\Pr_r[f(r)=g(r)]$의 상계를 차수 한계로 구하라.
- (나) $f(r)=g(r)$인 $r$를 모두 찾아 실제 확률을 구하고 상계와 비교하라.
- (다) 체의 크기가 $p\approx2^{128}$, 차수 한계가 $d\le2^{20}$이면 $f=g$ 검사와, 차수가 각각 $d$ 이하인 $f,q,h$에 대한 $f=qh$ 검사의 오류 상계는 각각 얼마인가.

**(가)** $f\ne g$이고 둘 다 차수 3 이하이므로 $f-g$는 0이 아닌 차수 3 이하의 다항식이다. 근이 최대 3개이므로

$$
\Pr_r[f(r)=g(r)]\le\frac dp=\frac3{13}.
$$

**(나)** 차이 다항식을 구한다.

$$
f(X)-g(X)=3X^2-X+3\equiv3X^2+12X+3=3(X^2+4X+1)\pmod{13}.
$$

$X^2+4X+1=(X+2)^2-3$이고 $4^2=16\equiv3$이므로 $X+2\equiv\pm4$, 곧 $X\equiv2$ 또는 $X\equiv-6\equiv7$이다. 값을 넣어 확인하면

$$
f(2)=8+16+4+5=33\equiv7,\qquad g(2)=8+4+6+2=20\equiv7,
$$

$$
f(7)=343+196+14+5=558\equiv12,\qquad g(7)=343+49+21+2=415\equiv12.
$$

일치하는 점은 $r\in\{2,7\}$의 두 개이고 실제 확률은 $2/13$이다. 상계 $3/13$보다 작다. 최고차항이 상쇄되어 차이 다항식의 실제 차수가 2이기 때문이며, 상계는 차수 한계 $d$로 잡은 값이다.

**(다)** $f=g$ 검사의 상계는

$$
\frac dp\le\frac{2^{20}}{2^{128}}=2^{-108}
$$

이다. $f=qh$ 검사에서는 차이 다항식 $f-qh$의 차수가 최대 $2d$이므로

$$
\frac{2d}p\le\frac{2^{21}}{2^{128}}=2^{-107}
$$

이다. 같은 검사라도 $\mathbb F_{13}$처럼 체가 작으면 오류가 크고, 체가 커질수록 상계가 작아진다.

자세한 설명: 17번 글 [무작위 지점 하나로 항등식을 검사하는 이유](/posts/ai-security-week9-kzg-and-polynomial-iop/#무작위-지점-하나로-항등식을-검사하는-이유), [KZG commitment끼리 비교하면 되지 않는가](/posts/ai-security-week9-kzg-and-polynomial-iop/#kzg-commitment끼리-비교하면-되지-않는가)

</details>

## 4. KZG 다항식 commitment

<details><summary>8. [흐름] KZG 다항식 commitment에서 setup, commit, 평가 증명 생성, 검증을 순서대로 쓰고, 검증식이 f(u)=v라는 주장을 확인하는 식이 되는 이유를 보이라.</summary>

소수 위수 $p$인 군 $\mathbb G$와 생성원 $G$를 덧셈 표기로 쓰고($aG+bG=(a+b)G$), $aG$만 보고 $a$를 찾는 이산로그 문제는 어렵다고 가정한다. 대칭 pairing $e:\mathbb G\times\mathbb G\to\mathbb G_T$는 $e(aG,bG)=e(G,G)^{ab}$를 만족한다.

1. **Setup.** 차수 한계 $d$에 대해 무작위 $\tau\in\mathbb F_p$를 고르고 $H_i=\tau^iG$ $(0\le i\le d)$를 계산해 $gp=(G,\tau G,\tau^2G,\ldots,\tau^dG)$를 공개한다. $\tau$ 자체는 남지 않도록 제거한다.
2. **Commit.** 증명자는 $f(X)=\sum_{i=0}^d f_iX^i$에 대해 $c_f=\sum_{i=0}^d f_iH_i=f(\tau)G$를 계산한다. $\tau$를 몰라도 공개된 $H_i$에 계수를 곱해 더하면 된다. Commitment는 군 원소 하나다.
3. **주장을 나눗셈으로 바꾼다.** 나머지 정리에 따라 $f(X)-v$를 $X-u$로 나눈 나머지는 $f(u)-v$다. 그러므로 $f(u)=v$라는 주장은 $f(X)-v=q(X)(X-u)$를 만족하는 다항식 $q$가 존재한다는 말과 같다.
4. **평가 증명.** 증명자는 $q(X)=\dfrac{f(X)-v}{X-u}$를 계산하고 $\pi=c_q=q(\tau)G$를 보낸다. 올바른 주장이면 $\deg q\le d-1$이다. $v\ne f(u)$이면 나머지가 0이 아니어서 정확히 나누어떨어지는 다항식 $q$가 없다.
5. **검증하려는 관계.** 항등식에 $X=\tau$를 대입하면 $f(\tau)-v=q(\tau)(\tau-u)$이고, 군 원소로 쓰면 $(\tau-u)c_q=c_f-vG$다. 검증자도 $\tau$를 모르므로 이 식을 스칼라 곱으로 실행할 수는 없다.
6. **Pairing 검증.** 검증자는 공개 정보로 $H_1-uG$와 $c_f-vG$를 계산하고 다음을 확인한다.

   $$
   e(c_q,H_1-uG)=e(c_f-vG,G).
   $$

   왼쪽은 $e(G,G)^{q(\tau)(\tau-u)}$, 오른쪽은 $e(G,G)^{f(\tau)-v}$다. 검증자가 $q(\tau)$나 $\tau$를 읽지 않고도 두 스칼라 사이의 곱셈 관계를 확인한다.

Commitment와 한 점의 평가 증명은 각각 군 원소 1개이고, 평가 검증은 상수 개의 pairing과 군 연산이다. 증명자는 몫 계산과 commitment 생성에 대략 $O(d)$ 작업을 하고, 공개 매개변수는 차수 한계에 비례하는 크기다.

**빠뜨리기 쉬운 것.** 증명자가 계산한 것은 $f(\tau)G$라는 군 원소이지 스칼라 $f(\tau)$가 아니다. $\tau$가 공개되면 $u\ne\tau$에 대해 임의의 $v$로 $\pi=(\tau-u)^{-1}(c_f-vG)$를 만들어 검증식을 통과시킬 수 있으므로 setup의 비밀은 제거해야 한다.

자세한 설명: 17번 글 [Setup: 비밀 τ는 버리고 그 거듭제곱의 군 표현을 남긴다](/posts/ai-security-week9-kzg-and-polynomial-iop/#setup-비밀-τtauτ는-버리고-그-거듭제곱의-군-표현을-남긴다), [KZG 평가 증명: 나눗셈의 나머지가 0인가](/posts/ai-security-week9-kzg-and-polynomial-iop/#kzg-평가-증명-나눗셈의-나머지가-0인가), [Pairing: 숨겨진 스칼라 사이의 곱셈 관계 검사](/posts/ai-security-week9-kzg-and-polynomial-iop/#pairing-숨겨진-스칼라-사이의-곱셈-관계-검사)

</details>

<details><summary>9. [비교] 기본형 KZG commitment가 hiding과 binding을 각각 만족하는지, 만족한다면 어떤 근거에서인지 비교해 서술하라.</summary>

기본형 KZG commitment $c_f=f(\tau)G$는 군 원소 하나여서 차수 $d$와 무관한 크기다. 짧다는 것과 별개로 두 성질의 사정은 다르다.

Hiding은 만족하지 않는다. 기본형은 난수 없이 $f$에서 결정적으로 계산된다. 후보 $f$가 몇 개뿐이라면 각 후보의 commitment를 계산해 $c_f$와 비교할 수 있다. 이산로그를 풀어야만 정보가 드러나는 것이 아니다. 영지식을 얻으려면 적절한 blinding과 전체 프로토콜 설계가 필요하다.

Binding은 계산적 가정 아래의 보장이다. $f\mapsto f(\tau)G$는 모든 다항식에 대한 수학적 일대일 함수가 아니다. 이산로그라는 직관과 근의 개수 계산만으로 끝나지 않고, 공개 매개변수를 보고 다항식을 고르는 공격자까지 다루려면 KZG의 계산적 가정(SDH 계열 가정)과 보안 정의가 필요하다. 보장의 내용은 공격자가 유효한 충돌이나 잘못된 opening을 효율적으로 만들기 어렵다는 것이다.

결정성은 비교에는 쓸모가 있다. 직접 commitment한 $f,g$라면 $c_f=c_g$를 비교하는 것이 유용하다. 다만 그 등식을 아무 가정 없는 $f=g$의 논리적 동치로 읽지는 않는다.

자세한 설명: 17번 글 [짧지만 기본형은 hiding이 아니다](/posts/ai-security-week9-kzg-and-polynomial-iop/#짧지만-기본형은-hiding이-아니다), [KZG commitment끼리 비교하면 되지 않는가](/posts/ai-security-week9-kzg-and-polynomial-iop/#kzg-commitment끼리-비교하면-되지-않는가)

</details>

<details><summary>10. [계산] F₁₃ 위의 f(X)=2X³+5X²+3X+4에 대해 u=3에서의 KZG 평가 증명에 쓰는 몫 다항식을 구하라.</summary>

**주어진 것.** 스칼라 체가 $\mathbb F_{13}$이고 차수 한계가 $d=3$이며 $f(X)=2X^3+5X^2+3X+4$, 평가점 $u=3$이다.

- (가) $v=f(3)$과 몫 다항식 $q(X)$를 구하고 곱해서 확인하라.
- (나) 증명자가 $v'=9$라고 주장하면 어떻게 되는가.
- (다) setup의 비밀이 $\tau=5$였다고 가정하고, 검증식 양변의 지수 $q(\tau)(\tau-u)$와 $f(\tau)-v$가 같은지 확인하라.

**(가)** 평가값은

$$
f(3)=2\cdot27+5\cdot9+3\cdot3+4=112=8\cdot13+8\equiv8\pmod{13}
$$

이므로 $v=8$이다. $f(X)-8\equiv2X^3+5X^2+3X+9$를 $X-3$으로 나눈다. 높은 차수부터 계수 $2,5,3,9$에 대해 "앞의 값에 3을 곱해 더하기"를 반복하면

$$
2,\qquad 5+2\cdot3=11,\qquad 3+11\cdot3=36\equiv10,\qquad 9+10\cdot3=39\equiv0.
$$

앞의 세 값이 몫의 계수이고 마지막 값이 나머지다.

$$
q(X)=2X^2+11X+10,\qquad\text{나머지 }0.
$$

곱해서 확인하면

$$
(X-3)(2X^2+11X+10)=2X^3+5X^2-23X-30\equiv2X^3+5X^2+3X+9=f(X)-8.
$$

$\deg q=2=d-1$이고, 증명으로 보내는 것은 $q$ 전체가 아니라 군 원소 $\pi=c_q=q(\tau)G$다.

**(나)** $f(X)-9$를 $X-3$으로 나눈 나머지는 $f(3)-9=-1\equiv12\ne0$이다. 정확히 나누어떨어지는 다항식 $q$가 없으므로 이 주장에 대한 몫 다항식을 만들 수 없다.

**(다)** 지수는 군의 위수 13을 법으로 계산한다.

$$
f(5)=2\cdot125+5\cdot25+3\cdot5+4=394\equiv4,\qquad f(\tau)-v\equiv4-8\equiv9,
$$

$$
q(5)=2\cdot25+11\cdot5+10=115\equiv11,\qquad q(\tau)(\tau-u)\equiv11\cdot2=22\equiv9.
$$

두 지수가 같으므로 $e(c_q,H_1-uG)=e(G,G)^{9}=e(c_f-vG,G)$가 성립한다. 실제로는 $\tau$를 아는 사람이 없고, 검증자는 pairing으로 이 곱셈 관계만 확인한다.

자세한 설명: 17번 글 [KZG 평가 증명: 나눗셈의 나머지가 0인가](/posts/ai-security-week9-kzg-and-polynomial-iop/#kzg-평가-증명-나눗셈의-나머지가-0인가), [Pairing: 숨겨진 스칼라 사이의 곱셈 관계 검사](/posts/ai-security-week9-kzg-and-polynomial-iop/#pairing-숨겨진-스칼라-사이의-곱셈-관계-검사)

</details>

## 5. Fiat-Shamir와 grinding

<details><summary>11. [흐름] public-coin 대화형 프로토콜을 Fiat-Shamir 변환으로 비대화형 증명으로 바꾸는 과정을 순서대로 쓰고, 이 변환만으로는 얻을 수 없는 것을 서술하라.</summary>

1. 출발점은 검증자가 무작위 challenge만 보내는 public-coin 프로토콜이다. 증명자의 첫 메시지 $a$, 검증자의 challenge $c$, 증명자의 응답 $z$ 순서로 진행된다.
2. 증명자가 첫 메시지 $a$를 만든다.
3. 검증자에게 질문을 받는 대신, 공개 입력 $u$와 앞선 transcript의 해시로 challenge를 유도한다: $c=H(\text{프로토콜 식별자},u,a,\text{앞선 transcript})$.
4. 증명자는 witness를 써서 이 $c$에 대한 응답 $z$를 계산하고, 메시지들을 한 번에 보낸다.
5. 검증자는 같은 공개 정보로 같은 해시를 다시 계산해 $c$를 얻고 응답을 검사한다. 온라인 질문이 필요 없어진다.
6. 해시 입력에는 공개 statement, 매개변수 문맥, 이전 commitment와 메시지가 순서대로 빠짐없이 들어가야 하고, 인코딩에서 각 필드를 모호하지 않게 구분해야 한다. Challenge가 transcript에서 정해지므로 증명자가 난수를 마음대로 고르는 것과 다르다.
7. 보안 분석에서는 해시를 random oracle로 다룬다. 처음 보는 입력에는 출력공간에서 독립적인 균등 값을 정하고, 같은 입력을 다시 받으면 이전 값을 그대로 돌려주는 이상적인 함수다. 질의할 때마다 답을 바꾸는 장치가 아니다. 그래서 증명자와 검증자가 같은 transcript에서 같은 질문을 얻는다는 점과, 처음 보는 입력의 응답을 미리 예측하기 어렵다는 점이 함께 성립한다. 구체적인 해시 함수가 이 이상적 모델과 완전히 같다는 정리를 얻은 것은 아니다.

이 변환만으로 얻을 수 없는 것은 세 가지다. 첫째, 모든 대화형 증명을 안전하게 비대화형으로 바꿔 주지 않는다. 적용할 프로토콜의 조건, 충분히 작은 검사 오류, 해시를 random oracle로 다루는 분석이 함께 있어야 한다. 둘째, 상호작용을 없앨 뿐 증명 길이까지 자동으로 줄여 주지는 않는다. 셋째, 영지식이나 지식 건전성을 자동으로 주지 않는다.

자세한 설명: 16번 글 [Fiat-Shamir: 질문을 해시로 만드는 아이디어](/posts/ai-security-introduction-to-snark/#fiat-shamir-질문을-해시로-만드는-아이디어), 17번 글 [Fiat-Shamir: 검증자의 질문을 transcript에서 만든다](/posts/ai-security-week9-kzg-and-polynomial-iop/#fiat-shamir-검증자의-질문을-transcript에서-만든다)

</details>

<details><summary>12. [유도] Fiat-Shamir를 적용한 다항식 동일성 검사에서 grinding이 오류를 어떻게 키우는지 식으로 보이고, 오류가 1/2인 한 비트 challenge 프로토콜을 그대로 해시로 바꾸면 안 되는 이유를 서술하라.</summary>

1. 대화형 검사에서는 증명자가 차수 $d$ 이하인 $f,g$의 commitment $c_f,c_g$를 보내고, 검증자가 무작위 $r\in\mathbb F_p$를 보내고, 증명자가 $f(r)$, $g(r)$와 각각의 평가 증명을 보낸다. 거짓 주장이 통과하려면 고정된 서로 다른 다항식이 우연히 같은 값을 내거나 PCS 검증을 속여야 한다. 적절한 PCS 보안 아래 오류를 $\dfrac dp+\operatorname{negl}(\lambda)$ 형태로 나누어 볼 수 있다. 앞 항은 대수적 검사의 오류, 뒤 항은 암호학적 실패 확률이다.
2. Fiat-Shamir를 적용하면 질문은 $r=H(\text{프로토콜 문맥},x,c_f,c_g,\text{이전 메시지들})$로 정해진다. 여기서 $x$는 공개 statement다. 질문이 증명자가 보낼 commitment에 따라 정해지므로, 증명자는 제출하기 전에 해시를 직접 계산해 볼 수 있다.
3. 증명자가 여러 commitment 후보를 만들고 해시해 보며 유리한 질문을 찾는 시도를 grinding이라고 한다. 단순한 무작위 다항식 검사의 직관에서는 $Q$번의 시도에 대해 오류가 대략 $Q\cdot\dfrac dp$만큼 커질 수 있다. 이 식은 이 검사와 random oracle 모델에서의 직관이며, 모든 다중 라운드 변환의 일반 보안 정리로 쓰지 않는다.
4. $d/p\approx2^{-216}$이면 $Q=2^{80}$을 대입해도 $2^{80}\cdot2^{-216}=2^{-136}$이다. 원래 검사의 오류가 충분히 작으면 grinding을 감안해도 작게 남는다.
5. 오류가 $1/2$인 한 비트 질문에서는 사정이 다르다. QR 프로토콜의 시뮬레이터처럼 원하는 비트 $b$와 응답 $z$를 먼저 정하고 그에 맞는 첫 메시지 $s$를 만든다. 해시가 낸 질문이 $b$와 같으면 그 기록을 제출한다. 해시 한 비트가 독립적인 공정한 값처럼 나온다고 보면 새 후보마다 성공 확률이 $1/2$이므로 평균 두 번의 시도로 맞출 수 있다.
6. 따라서 오류를 작게 만드는 구성 없이 "일단 해시로 바꾸고 나중에 반복하면 된다"고 할 수 없다. 상호작용을 지우는 것과 함께, 반복 시도로 질문을 골라 맞추는 공격을 막을 적절한 challenge 공간과 변환 전체의 분석이 필요하다.

자세한 설명: 17번 글 [PCS와 무작위 평가를 합치기](/posts/ai-security-week9-kzg-and-polynomial-iop/#pcs와-무작위-평가를-합치기), [Grinding 때문에 원래 오류가 작아야 한다](/posts/ai-security-week9-kzg-and-polynomial-iop/#grinding-때문에-원래-오류가-작아야-한다), 16번 글 [Fiat-Shamir: 질문을 해시로 만드는 아이디어](/posts/ai-security-introduction-to-snark/#fiat-shamir-질문을-해시로-만드는-아이디어)

</details>

## 6. Poly-IOP에서 SNARK까지

<details><summary>13. [흐름] IOP의 추상적 동작이 PCS와 Fiat-Shamir를 거쳐 비대화형 증명으로 바뀌는 대응을 순서대로 쓰고, 그 결과가 지식 건전한 SNARK가 되려면 각 구성요소에 무엇이 필요한지 서술하라.</summary>

1. **Oracle과 IOP.** Oracle은 입력 $u$를 주면 고정된 함수 $f$의 값 $f(u)$를 돌려주는 추상적인 장치다. IOP(interactive oracle proof)에서는 증명자가 이런 함수 oracle들을 보내고, 검증자는 함수 전체를 읽지 않고 일부 지점만 질의한다. 응답은 항상 같은 함수와 일치해야 한다.
2. **검사할 관계를 정한다.** Poly-IOP는 어떤 다항식 관계를 검사해야 원래 계산의 올바름을 얻는지 정한다. 패턴은 관계 → 다항식 나눗셈 → 몫 oracle → 무작위 평가 검사다. 집합 포함 $X\subseteq W$라면 $W$와 $X$의 원소를 각각 근으로 하는 다항식 $f,g$에 대해 $f=gq$인 $q$의 존재로 바꾸고, 무작위 $r$에서 $f(r)=g(r)q(r)$를 검사한다.
3. **Oracle을 commitment로.** 증명자가 oracle $f_i$를 보내는 동작은 $c_{f_i}$를 보내는 것으로 구현한다.
4. **질의를 평가 증명으로.** 검증자가 $u$에서 oracle을 질의하는 동작은 증명자가 $f_i(u)$와 평가 증명을 보내는 것으로 구현한다. 응답이 같은 함수와 일치한다는 것은 PCS의 보안이 보장한다.
5. **무작위 질문을 해시로.** 검증자가 보내던 무작위 질문은 비대화형 변환에서 이전 transcript의 해시로 계산한다.
6. **회로 구조는 전처리로.** 게이트와 배선 등 회로 자체의 구조를 표현한 공개 oracle들은 전처리한 회로 다항식의 commitment들이 된다. 증명 중 새로 보내는 다항식은 witness와 실행에 관한 정보를 담는다.
7. **결과.** 집합 포함 예의 비대화형 증명은 개략적으로 $\pi=(c_f,c_q,f(r),q(r),\pi_f,\pi_q)$이고, $r$는 공개 입력과 먼저 보낸 commitment들을 포함한 transcript에서 계산한다.

보안은 세 구성요소의 성질이 모여야 나온다. IOP의 지식 건전성, 적합한 PCS의 binding·추출 성질, Fiat-Shamir를 정당화하는 모델과 조건이 있으면 해당 가정 아래의 지식 건전한 SNARK가 된다. 여기에 별도의 영지식 설계와 증명이 있어야 zk-SNARK가 된다.

PCS에 추출 성질까지 요구하는 이유는 다음과 같다. IOP 모델의 추출기는 전체 함수 $f,q$에 접근하는 것으로 정의되지만, 실제 증명에 들어 있는 것은 짧은 commitment다. IOP의 추출 논리를 그대로 가져오려면 PCS 쪽에서도 필요한 다항식을 추출할 수 있어야 한다. Binding과 extractability는 같은 말이 아니다. 이를 다루려고 도입하는 Algebraic Group Model(AGM)에서는 공격자가 군 원소를 출력할 때 자신이 받은 군 원소들의 어떤 선형 결합으로 만들었는지도 추출기가 사용할 수 있다. 단순한 KZG 설정에서 $c_f=f_0H_0+f_1H_1+\cdots+f_dH_d$의 표현 계수가 주어지면 추출기는 이를 다항식으로 읽을 수 있다.

**빠뜨리기 쉬운 것.** 추출기가 다항식을 본다는 것은 공격자의 범위와 추출기가 받는 정보를 정한 보안 모델 안의 이야기다. 일반 검증자가 commitment 하나를 보고 계수를 복원할 수 있다는 뜻이 아니다.

자세한 설명: 17번 글 [IOP: 긴 함수는 고정하되 검증자는 일부만 읽는다](/posts/ai-security-week9-kzg-and-polynomial-iop/#iop-긴-함수는-고정하되-검증자는-일부만-읽는다), [집합 포함 관계를 나눗셈으로 바꾸기](/posts/ai-security-week9-kzg-and-polynomial-iop/#집합-포함-관계를-나눗셈으로-바꾸기), [IOP를 SNARK로 옮길 때 추출기는 무엇을 보는가](/posts/ai-security-week9-kzg-and-polynomial-iop/#iop를-snark로-옮길-때-추출기는-무엇을-보는가)

</details>

<details><summary>14. [계산] F₁₃ 위에서 공개 집합 X={1,4}, 비밀 집합 W={1,4,6,9}일 때 집합 포함 검사에 쓰는 다항식 f, g, q를 구하고 r=3에서 검사식을 확인하라. W에서 4를 뺀 경우도 분석하라.</summary>

**주어진 것.** $\mathbb F_{13}$ 위에서 $X=\{1,4\}$, $W=\{1,4,6,9\}$이다.

- (가) $f,g,q$를 구하고 $r=3$에서 $f(r)=g(r)q(r)$를 확인하라.
- (나) $W'=\{1,6,9\}$로 바꾸면 $g$가 $f'$를 나누지 못함을 보이라. 증명자가 잘못된 몫 $q'(Z)=Z-2$를 고정했다면 검사를 통과하는 $r$는 몇 개인가.

**(가)** 각 집합의 원소를 근으로 하는 다항식을 만든다.

$$
f(Z)=(Z-1)(Z-4)(Z-6)(Z-9),\qquad g(Z)=(Z-1)(Z-4).
$$

$X\subseteq W$이므로 $g\mid f$이고 몫은

$$
q(Z)=(Z-6)(Z-9)=Z^2-15Z+54\equiv Z^2+11Z+2\pmod{13}
$$

이다. $r=3$에서

$$
f(3)=2\cdot(-1)\cdot(-3)\cdot(-6)=-36\equiv3,
$$

$$
g(3)=2\cdot(-1)=-2\equiv11,\qquad q(3)=(-3)\cdot(-6)=18\equiv5,
$$

이므로 $g(3)q(3)=55\equiv3=f(3)$이다. 공개 집합으로 만든 $g(3)$은 검증자가 직접 계산하고, $f(3)$과 $q(3)$은 먼저 고정된 oracle에서 받는다.

**(나)** $f'(Z)=(Z-1)(Z-6)(Z-9)$로 둔다. 어떤 다항식 $h$에 대해 $f'=gh$라면 $g(4)=0$이므로 $f'(4)=0$이어야 한다. 그런데

$$
f'(4)=3\cdot(-2)\cdot(-5)=30\equiv4\ne0
$$

이므로 $g$는 $f'$를 나누지 못한다. 4가 $W'$에서 빠졌기 때문이다.

증명자가 $q'(Z)=Z-2$를 고정했을 때 검사를 통과하는 $r$는 차이 다항식의 근이다.

$$
f'(Z)-g(Z)q'(Z)=(Z-1)\bigl[(Z-6)(Z-9)-(Z-4)(Z-2)\bigr]=(Z-1)(-9Z+46)\equiv(Z-1)(4Z+7).
$$

근은 $Z=1$과 $4Z\equiv-7\equiv6$의 해다. $4\cdot10=40\equiv1$이므로 $4^{-1}\equiv10$이고 $Z\equiv6\cdot10=60\equiv8$이다. 통과하는 점은 $r\in\{1,8\}$의 두 개다.

- $r=8$: $f'(8)=7\cdot2\cdot(-1)=-14\equiv12$, $g(8)q'(8)=(7\cdot4)\cdot6\equiv2\cdot6=12$. 통과한다.
- $r=3$: $f'(3)=2\cdot(-3)\cdot(-6)=36\equiv10$, $g(3)q'(3)=11\cdot1=11$. 거절된다.

차이 다항식은 0이 아니고 차수가 최대 3이므로 근은 최대 3개, 오류 상계는 $3/13$이다. 실제로 통과하는 비율은 $2/13$이다. 잘못된 몫도 특정 점에서는 우연히 값이 맞으므로, 실제 보안 분석에는 차수와 체의 크기가 필요하다.

**빠뜨리기 쉬운 것.** $f=gq$ 검사만으로 $f$가 지정한 크기의 집합을 올바르게 인코딩했다는 보장은 없다. $f=q=0$이면 항등식은 통과하지만 집합 원소의 곱으로 만든 monic 다항식이 아니다. Monic 여부, 허용 차수·집합 크기, 서로 다른 근 같은 조건은 따로 정해야 한다.

자세한 설명: 17번 글 [집합 포함 관계를 나눗셈으로 바꾸기](/posts/ai-security-week9-kzg-and-polynomial-iop/#집합-포함-관계를-나눗셈으로-바꾸기), [F₁₁ 위의 예제](/posts/ai-security-week9-kzg-and-polynomial-iop/#f11mathbb-f_11f11-위의-예제), [이 예제가 보여 주는 것과 생략하는 것](/posts/ai-security-week9-kzg-and-polynomial-iop/#이-예제가-보여-주는-것과-생략하는-것)

</details>

## 참고 자료

중앙대학교 인공지능보안(이준우 교수) 강의를 정리한 아래 글들을 바탕으로 만들었다. 답안의 근거와 더 자세한 설명은 각 글에 있다.

- [16. Introduction to SNARK](/posts/ai-security-introduction-to-snark/)
- [17. KZG Commitments and Polynomial IOPs](/posts/ai-security-week9-kzg-and-polynomial-iop/)
