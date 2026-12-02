---
title: '인공지능보안 기말대비 서술형 예상 문제 1: 영지식 증명'
slug: ai-security-final-questions-1-zero-knowledge-proof
publishedAt: '2026-12-02T10:00:00+09:00'
categories: Modern Cryptography
tags: [기말대비, Zero-Knowledge Proof, Simulator, Proof of Knowledge, Sigma Protocol, 인공지능보안]
description: 'NP 증명과 대화형 증명, view와 시뮬레이터로 정의하는 영지식성, 지식 증명과 추출기, Graph Isomorphism과 Σ-protocol을 정의·비교·흐름·유도·계산 문제로 묶고 문제마다 모범 답안을 붙였다.'
math: true
draft: false
---

학기 후반에 다룬 내용을 서술형 문제로 다시 묶은 다섯 편 가운데 첫째 편이다. 범위는 영지식 증명이다. NP 증명과 witness에서 출발해 대화형 증명의 완전성과 건전성, view와 시뮬레이터로 정의하는 영지식성, 지식 증명과 추출기, Graph Isomorphism 프로토콜과 Σ-protocol까지 다룬다.

주제마다 따로 정리한 글이 있고 그 글 끝에 복습문제가 있다. 여기 모은 문제는 그것과 겹치지 않게 새로 만든 것으로, 답안을 처음부터 끝까지 직접 써 보는 데 쓴다. 정의는 조건과 양화사의 순서까지, 프로토콜은 누가 무엇을 언제 보내는지까지 적어야 답이 된다.

문제는 15개이고 답안은 접어 두었다. 문제를 읽고 답을 먼저 쓴 다음 펴서 맞춰 본다. 답안 끝의 링크는 원래 글에서 그 내용을 설명하는 절이다. 문제 앞의 표시는 유형을 나타낸다.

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
| 1 | 영지식 증명 (이 글) | 13·14·15번 글 |
| 2 | [SNARK와 KZG](/posts/ai-security-final-questions-2-snark-and-kzg/) | 16·17번 글 |
| 3 | [Plonk](/posts/ai-security-final-questions-3-plonk/) | 18·19번 글 |
| 4 | [MPC와 Garbled Circuit](/posts/ai-security-final-questions-4-mpc-and-garbled-circuit/) | 20·21번 글 |
| 5 | [종합 문제와 다항식 근사](/posts/ai-security-final-questions-5-cross-topic-and-polynomial-approximation/) | 12번 글과 앞의 네 편이 다룬 글 전부 |

## 1. NP 증명과 witness

<details><summary>1. [정의] 법 N의 단위군과 제곱잉여를 정의하고, 제곱잉여 언어의 NP 증명에서 공개 입력·witness·검증기의 검사 내용을 쓰라. witness를 그대로 보내는 방식의 한계도 서술하라.</summary>

$N\ge2$일 때 단위군은 $N$과 서로소인 나머지들의 집합이고, 원소마다 곱셈 역원이 존재한다.

$$
\mathbb Z_N^*=\{a\in\{0,\ldots,N-1\}:\gcd(a,N)=1\}
$$

제곱잉여는 이 단위군 안에서 정의한다.

$$
y\in\operatorname{QR}_N
\quad\Longleftrightarrow\quad
\exists r\in\mathbb Z_N^*:\ r^2\equiv y\pmod N
$$

제곱잉여 언어는 $L_{\mathrm{QR}}=\{(N,y):N\ge2,\ y\in\operatorname{QR}_N\}$이다. 이 언어의 NP 증명에서 공개 입력은 $x=(N,y)$이고 witness는 제곱근 $w=r$이다. 공개 입력은 주장이 무엇인지를 정하고, witness는 그 주장을 받아들여도 되는 근거다. 증명자가 $r$을 보내면 검증기는 입력 형식과 범위를 확인하고, $r\in\mathbb Z_N^*$인지와 $r^2\equiv y\pmod N$인지를 검사한다.

이 방식에서 검증자는 $y$가 제곱잉여라는 사실과 함께 그 제곱근 하나가 구체적으로 $r$이라는 사실까지 알게 된다. 완전성과 건전성은 검증 결과의 올바름을 다룰 뿐이고, witness를 비밀로 유지하는 조건은 포함하지 않는다. 그래서 제곱근이 존재한다는 사실은 믿게 하면서 그 $r$ 자체는 공개하지 않을 수 있는가가 영지식증명이 해결하려는 질문이 된다.

**빠뜨리기 쉬운 것.** 제곱하는 집합은 전체 나머지가 아니라 단위군이다. $0$은 단위군 원소가 아니므로 $\mathbb Z_4^*=\{1,3\}$, $\operatorname{QR}_4=\{1\}$이다. 또 여기서는 공개 입력 전체를 $x$, 제곱근을 $r$로 썼지만, QR 프로토콜에서는 비밀 제곱근을 $x$, 매 라운드의 난수를 $r$로 쓴다.

자세한 설명: 13번 글 [단위군과 제곱잉여](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#51-단위군과-제곱잉여), [제곱잉여 언어](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#73-제곱잉여-언어), [일반적인 증명은 주장보다 많은 정보를 줄 수 있다](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#91-일반적인-증명은-주장보다-많은-정보를-줄-수-있다)

</details>

<details><summary>2. [정의] 언어 L이 NP에 속한다는 것을 witness와 검증기 V로 정의하고, 그 정의에 들어 있는 완전성과 건전성을 양화사를 포함해 쓰라.</summary>

언어 $L$이 NP에 속한다는 것은 어떤 다항식 $p$와 결정적 다항시간 검증기 $V$가 존재해서, 모든 입력 $x$에 대해 아래 두 조건이 성립한다는 뜻이다. $V(x,w)$는 공개 입력 $x$와 증거 $w$를 받아 accept이면 $1$, reject이면 $0$을 출력한다. 형식이 틀리거나 $|w|>p(|x|)$인 증거는 거부하도록 정한다.

**완전성.** 참인 입력에는 통과하는 짧은 witness가 적어도 하나 있다.

$$
x\in L
\quad\Longrightarrow\quad
\exists w:\ |w|\le p(|x|)\ \land\ V(x,w)=1
$$

**건전성.** 거짓인 입력은 증명자가 어떤 문자열을 witness로 제출하더라도 통과하지 못한다.

$$
x\notin L
\quad\Longrightarrow\quad
\forall w\in\{0,1\}^*:\ V(x,w)=0
$$

두 조건을 묶으면 $x\in L\iff\exists w:\ |w|\le p(|x|)\ \land\ V(x,w)=1$이다. 왼쪽에서 오른쪽으로 가는 방향이 완전성이고, 오른쪽에서 왼쪽으로 가는 방향이 "통과하는 증거가 있다면 입력은 참이어야 한다"는 건전성이다.

NP가 요구하는 것은 제시된 증거를 다항시간에 확인할 수 있다는 성질이다. 유효한 witness를 찾는 일은 어려울 수 있으며, witness를 효율적으로 찾는 알고리즘은 정의에 포함되지 않는다.

**빠뜨리기 쉬운 것.** 같은 $V$와 $p$가 모든 입력에 적용된다. 완전성은 $\exists w$, 건전성은 $\forall w$다. 참인 입력에서 잘못된 witness 하나가 거부되는 것은 완전성 위반이 아니다. $V_{\mathrm{QR}}((15,4),1)=0$이어도 유효한 witness $2$가 여전히 존재한다.

자세한 설명: 13번 글 [같은 검증기와 길이 상한이 모든 입력에 적용된다](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#81-같은-검증기와-길이-상한이-모든-입력에-적용된다), [두 방향을 한 식으로 묶기](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#84-두-방향을-한-식으로-묶기), [NP는 모든 문제의 답을 찾기 어렵다는 정의가 아니다](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#23-np는-모든-문제의-답을-찾기-어렵다는-정의가-아니다)

</details>

## 2. 대화형 증명과 QR 프로토콜

<details><summary>3. [정의] 대화형 증명의 완전성(completeness)과 건전성(soundness)을 정의하라. 건전성 식의 양화사와 확률이 무엇에 대한 것인지, negligible이 무엇을 뜻하는지도 쓰라.</summary>

증명자 $P$와 검증자 $V$는 공개 입력 $u$를 공유하고 메시지를 주고받으며, 마지막에 $V$가 accept 또는 reject를 출력한다. 참인 입력들의 집합이 언어 $L$이고, $\langle P,V\rangle(u)$는 공개 입력 $u$를 두고 두 알고리즘이 대화한 결과다.

**완전성(completeness).** 정직한 증명자가 유효한 witness를 가지고 프로토콜을 따르면 항상 통과한다(perfect completeness).

$$
u\in L
\quad\Longrightarrow\quad
\Pr[\langle P,V\rangle(u)=\mathrm{accept}]=1
$$

**건전성(soundness).** 거짓인 입력은 증명자가 어떤 전략을 쓰더라도 negligible한 확률로만 통과한다.

$$
u\notin L
\quad\Longrightarrow\quad
\forall P^*,\quad
\Pr[\langle P^*,V\rangle(u)=\mathrm{accept}]\le\operatorname{negl}(\lambda)
$$

$P^*$는 규칙을 어기는 증명자다. $\forall P^*$는 특정한 속임수 하나만 막으면 된다는 뜻이 아니라 모든 전략에 대해 상한이 성립해야 한다는 뜻이며, 대화형 proof의 건전성은 계산 능력이 무제한인 $P^*$까지 상대한다. 검증자는 확률적 다항시간 알고리즘(PPT)이고, 확률은 참여자들의 난수 선택에 대해 계산한다. $\lambda$는 보안 매개변수다.

함수 $\mu(\lambda)$가 negligible이라는 것은 모든 양의 다항식 $p$에 대해, 충분히 큰 $\lambda$에서 $\mu(\lambda)<1/p(\lambda)$가 성립한다는 뜻이다. $2^{-\lambda}$는 negligible이고, $\lambda^{-10}$은 negligible이 아니다. 고정 상수 $2^{-100}$도 점근적 의미에서는 negligible이 아니다.

**빠뜨리기 쉬운 것.** 완전성은 정직한 실행에 대한 조건이어서, 그것만으로 거짓 주장을 막는다는 결론은 나오지 않는다. negligible은 작은 상수가 아니라 $\lambda$에 대한 점근적 조건이다.

자세한 설명: 15번 글 [완전성(completeness): 참인 주장은 통과한다](/posts/ai-security-zero-knowledge-proof-2/#완전성completeness-참인-주장은-통과한다), [건전성(soundness): 거짓인 주장을 받아들일 확률이 작다](/posts/ai-security-zero-knowledge-proof-2/#건전성soundness-거짓인-주장을-받아들일-확률이-작다), [Negligible은 단순히 작은 상수가 아니다](/posts/ai-security-zero-knowledge-proof-2/#negligible은-단순히-작은-상수가-아니다)

</details>

<details><summary>4. [비교] witness를 한 번 보내는 정적인 NP 증명과 비교해, 대화형 증명에 새로 들어오는 두 요소와 각 요소의 역할을 서술하라. 증명자와 검증자의 계산 능력에 두는 조건, 건전성의 형태가 달라지는 점도 쓰라.</summary>

정적인 NP 증명에서는 $P$가 witness를 보내고 결정적 다항시간 검증기 $V$가 검사한다. 대화형 증명은 여기에 두 요소를 더한다.

1. **상호작용.** 증명자의 메시지 $a_i$와 검증자의 질문 $q_i$가 $P\xrightarrow{a_1}V\xrightarrow{q_1}P\xrightarrow{a_2}V\xrightarrow{q_2}\cdots$처럼 번갈아 오간다. 검증자의 질문은 앞서 받은 메시지에 따라 달라질 수 있고, 검증자는 마지막에 accept 또는 reject를 출력한다. 완성된 문자열을 한 번 전달하는 모형에 대화의 순서와 질문 선택이 추가된다.
2. **무작위성.** 검증자가 동전 던지기 같은 무작위 선택으로 질문을 정한다. 증명자가 첫 메시지를 정할 때 검증자의 질문을 미리 알 수 없게 하는 역할이다. 두 질문 중 하나를 공정하게 고르고, 거짓 주장을 하는 증명자가 최대 한 질문에만 답할 수 있다면 한 번의 수락 확률은 최대 $1/2$이며, 반복하면 이 오류 확률을 줄일 수 있다.

계산 능력의 조건은 양쪽이 다르다. $P$의 계산 능력은 제한하지 않고, $V$는 확률적 다항시간 알고리즘(PPT)이어야 한다. 공개 입력의 비트 길이를 $n$이라 하면 대화 전체를 포함한 검증 시간이 $n$의 다항식으로 제한되고, 반복 횟수도 다항식 범위 안에서 정한다.

두 요소가 들어오면 건전성의 형태가 달라진다. 정적인 NP 증명의 $V$는 결정적이고, 건전성은 거짓인 입력에 통과하는 증거가 없다는 조건이다. 대화형 증명에서는 검증자의 무작위 선택 때문에 건전성을 통과 확률의 상한으로 표현한다.

**빠뜨리기 쉬운 것.** 무작위 선택을 끝까지 비공개로 유지해야 한다는 뜻이 아니다. QR 프로토콜에서는 첫 메시지를 받은 다음 질문 비트 $b$를 공개해서 보낸다.

자세한 설명: 14번 글 [새로 들어오는 두 요소](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#2-새로-들어오는-두-요소), 13번 글 [두 방향을 한 식으로 묶기](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#84-두-방향을-한-식으로-묶기)

</details>

<details><summary>5. [유도] QR 프로토콜에서 거짓인 입력이 한 라운드를 통과할 확률이 1/2 이하임을 보이고, k번 반복하면 그 확률이 2⁻ᵏ 이하가 되는 이유를 쓰라.</summary>

공개 입력은 $(N,y)$이고 $y,s,z\in\mathbb Z_N^*$를 요구한다. $P$가 첫 메시지 $s$를 보낸 뒤 $V$가 공정한 비트 $b$를 보내고, 응답 $z$가 $z^2\equiv s\,y^{1-b}\pmod N$을 만족하면 받아들인다.

1. 같은 첫 메시지 $s$에 대해 두 질문을 모두 통과하는 응답 $z_1$($b=1$)과 $z_0$($b=0$)가 있다고 가정한다. 그러면 $z_1^2\equiv s$, $z_0^2\equiv sy\pmod N$이다.
2. $z_1$에 역원이 있으므로 $\widetilde x=z_0z_1^{-1}\bmod N$을 계산할 수 있고, $\widetilde x^{\,2}\equiv z_0^2(z_1^2)^{-1}\equiv(sy)s^{-1}\equiv y\pmod N$이다. 같은 $s$의 두 질문을 모두 통과하는 응답은 $y$의 유효한 제곱근을 준다.
3. $(N,y)\notin L_{\mathrm{QR}}$이면 유효한 제곱근이 존재하지 않으므로 두 응답이 동시에 존재할 수 없다. 증명자의 계산 능력을 제한해서 얻은 결론이 아니라 대수적 결론이다. 따라서 어떤 $s$를 보내더라도 통과할 수 있는 질문은 최대 하나다.
4. 프로토콜을 따르지 않을 수도 있는 임의의 증명자 $P^*$도 $s$를 먼저 정해야 하고, 그 뒤에 $V$가 공정한 질문을 고른다. 따라서 $\Pr[\mathrm{accept}\mid(N,y)\notin L_{\mathrm{QR}},P^*]\le\frac12$이다.
5. 반복에서는 같은 공개 입력에 대해 $V$가 매 라운드 $s_i$를 받은 뒤 새 독립 질문 $b_i$를 보내고, 모든 라운드를 통과해야 최종 수락한다. $i$번째 라운드의 성공 사건을 $A_i$라 하면, 앞선 성공 이력을 조건으로 주어도 다음 질문을 미리 알 수 없으므로 $\Pr[A_i\mid A_1\cap\cdots\cap A_{i-1}]\le\frac12$이다.
6. 조건부확률의 곱으로 $\Pr\left[\bigcap_{i=1}^kA_i\right]=\prod_{i=1}^k\Pr[A_i\mid A_1\cap\cdots\cap A_{i-1}]\le2^{-k}$를 얻는다. 이 오류 확률 감소가 건전성 증폭(soundness amplification)이다. 정직한 $P$는 어느 질문에도 답할 수 있으므로 반복 후에도 수락 확률 $1$을 유지한다.

**빠뜨리기 쉬운 것.** 곱셈의 근거는 라운드마다의 조건부 성공 상한이고, 증명자의 성공 사건들이 독립이라는 가정이 아니다. 단위군 조건도 필요하다. $0$을 허용하면 $s=z=0$이 두 질문을 모두 통과한다.

자세한 설명: 14번 글 [건전성: 거짓인 입력에서는 두 질문을 모두 통과할 수 없다](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#7-건전성-거짓인-입력에서는-두-질문을-모두-통과할-수-없다), [증명자의 전략까지 독립이라고 가정할 필요는 없다](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#42-증명자의-전략까지-독립이라고-가정할-필요는-없다), [같은 주장에 새 라운드를 실행한다](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#91-같은-주장에-새-라운드를-실행한다)

</details>

<details><summary>6. [계산] 법 N=33, y=31에서 증명자가 비밀 제곱근 x=8과 난수 r=5로 QR 프로토콜 한 라운드를 실행한다. 첫 메시지 s와 b=1, b=0 각각의 응답 z를 구하고, 두 경우 모두 검증식이 성립함을 확인하라.</summary>

1. 전제 확인. $8,5,31$은 모두 $33$과 서로소이므로 $x,r,y\in\mathbb Z_{33}^*$다. $x^2=64=33+31$이므로 $x^2\equiv31=y\pmod{33}$이고, $x$는 유효한 witness다.
2. 첫 메시지. $s=r^2\bmod33=25$.
3. $b=1$일 때. 응답은 $z=r=5$다. 검증식 $z^2\equiv s\,y^{1-b}\pmod{33}$에서 지수가 $0$이므로 $z^2\equiv s$를 검사한다. $5^2=25=s$로 성립한다.
4. $b=0$일 때. 응답은 $z=rx\bmod33=40\bmod33=7$이다. 지수가 $1$이므로 $z^2\equiv sy$를 검사한다. $z^2=49\equiv16$이고 $sy=25\cdot31=775=23\cdot33+16\equiv16\pmod{33}$이므로 성립한다.

| 질문 | 보내는 $z$ | $z^2\bmod33$ | 검사할 값 |
| --- | --- | --- | --- |
| $b=1$ | $5$ | $25$ | $s=25$ |
| $b=0$ | $7$ | $16$ | $sy\bmod33=16$ |

실제 한 라운드에서는 검증자가 고른 $b$ 하나에 대한 응답만 보낸다. 같은 $s$에 대한 두 응답 $5$와 $7$을 함께 내놓으면 $5^{-1}\equiv20\pmod{33}$이므로 $7\cdot20=140\equiv8=x\pmod{33}$로 비밀이 계산된다.

**빠뜨리기 쉬운 것.** $b=1$에 $r$, $b=0$에 $rx\bmod N$이 대응한다. 비트의 역할을 뒤집으면 검증식 $z^2\equiv s\,y^{1-b}$와 맞지 않는다.

자세한 설명: 14번 글 [첫 메시지를 보낸 뒤 질문을 받는다](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#52-첫-메시지를-보낸-뒤-질문을-받는다), [N=15에서 두 분기를 확인하기](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#62-n15에서-두-분기를-확인하기), [같은 s, 같은 r의 두 응답](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#101-같은-s-같은-r의-두-응답)

</details>

## 3. 영지식의 정의와 시뮬레이터

<details><summary>7. [정의] 검증자의 view와 시뮬레이터(simulator)를 정의하고, 이를 써서 영지식성(zero-knowledge)을 정의하라. 구별 불가능성의 뜻과 perfect·statistical·computational ZK의 차이도 쓰라.</summary>

검증자가 무엇을 배웠는가를 직접 수학적 대상으로 삼기는 어려우므로, 검증자가 계산에 사용할 수 있는 입력 전체를 모은 **view**를 본다. 공개 입력 $u$를 고정하면 view는 대화 메시지와 검증자의 random tape $\rho_V$로 표현된다.

$$
\operatorname{View}_{V}^{P}(u)=(\rho_V,a_1,q_1,a_2,q_2,\ldots)
$$

$P$와 $V$가 난수를 쓰므로 view는 기록 하나가 아니라 확률분포로 다룬다.

**시뮬레이터** $S$는 witness 없이 공개 입력만 받아 검증자의 view처럼 보이는 출력 $S(u,1^\lambda)$를 만드는 효율적인 알고리즘이다. $1^\lambda$는 보안 매개변수를 단항으로 표시한 입력이고, 시뮬레이터에게 witness $w$를 주는 것은 허용하지 않는다.

**영지식성(zero-knowledge)** 은 참인 입력에서 실제 view의 분포와 시뮬레이터 출력의 분포가 구별 불가능하다는 조건이다. 임의의 효율적인 검증자까지 상대하는 정의는 다음과 같다.

$$
\forall\text{ PPT }V^*\quad\exists S_{V^*}
\quad\forall u\in L,\qquad
\operatorname{View}_{V^*}^{P}(u)\approx_c S_{V^*}(u,1^\lambda)
$$

$D_{0,\lambda}\approx_c D_{1,\lambda}$는 계산적 구별 불가능성(computational indistinguishability)이며, 모든 PPT 구별자 $D$에 대해 다음이 성립한다는 뜻이다.

$$
\left|
\Pr_{X\leftarrow D_{0,\lambda}}[D(X)=1]
-
\Pr_{X\leftarrow D_{1,\lambda}}[D(X)=1]
\right|
\le\operatorname{negl}(\lambda)
$$

실제 view와 시뮬레이션 view의 두 분포가 정확히 같으면 perfect ZK, 통계적 거리가 negligible하면 statistical ZK, 모든 효율적인 구별자의 이득이 negligible하면 computational ZK다.

이 조건이 추가 정보가 없다는 뜻이 되는 이유는 계산을 이어 붙여 보면 나온다. 검증자가 실제 view에서 비밀에 관한 어떤 값을 효율적으로 계산한다면, 먼저 $S$로 view를 만든 다음 같은 계산을 할 수도 있다. $S$는 witness를 받지 않았으므로 그 계산 능력은 증명자가 새로 알려 준 비밀 덕분이라고 할 수 없다.

**빠뜨리기 쉬운 것.** view에는 메시지뿐 아니라 검증자의 난수도 들어간다. 검증식을 만족하는 기록 하나를 만드는 것으로는 부족하고 분포 전체가 맞아야 한다. 영지식성은 참인 입력에 요구하는 조건이며, 거짓 입력을 받아들이지 않는 문제는 건전성이 담당한다.

자세한 설명: 15번 글 [검증자가 보는 모든 것: view](/posts/ai-security-zero-knowledge-proof-2/#검증자가-보는-모든-것-view), [시뮬레이션으로 영지식성(zero-knowledge)을 정의한다](/posts/ai-security-zero-knowledge-proof-2/#시뮬레이션으로-영지식성zero-knowledge을-정의한다), [계산적 구별 불가능성(computational indistinguishability)](/posts/ai-security-zero-knowledge-proof-2/#계산적-구별-불가능성computational-indistinguishability)

</details>

<details><summary>8. [비교] HVZK와 full ZK의 정의를 양화사와 함께 쓰고, 두 정의의 차이를 서술하라. 정직한 검증자용 시뮬레이터를 악의적인 검증자에게 그대로 쓸 수 없는 이유도 쓰라.</summary>

**HVZK.** Honest-Verifier Zero Knowledge는 정해진 절차를 따르는 $V$의 view를 시뮬레이션한다. 검증자가 공정한 동전을 던지기로 했다면 실제로 그 규칙을 지킨다고 가정한다.

$$
\exists S\quad\forall u\in L,\qquad
\operatorname{View}_{V}^{P}(u)\approx_c S(u,1^\lambda)
$$

**Full ZK.** 임의의 효율적인 검증자를 상대한다. 악의적인 $V^*$는 첫 메시지에 따라 질문을 고르거나 편향된 난수를 사용할 수 있고, 이런 검증자마다 대응하는 시뮬레이터가 있어야 한다.

$$
\forall\text{ PPT }V^*\quad\exists S_{V^*}
\quad\forall u\in L,\qquad
\operatorname{View}_{V^*}^{P}(u)\approx_c S_{V^*}(u,1^\lambda)
$$

| 구분 | HVZK | full ZK |
| --- | --- | --- |
| 상대하는 검증자 | 정해진 절차를 따르는 $V$ | computationally bounded인 임의의 검증자 $V^*$ |
| 시뮬레이터 | 하나의 $S$ | 검증자마다 $S_{V^*}$가 있으며 $V^*$에 의존할 수 있다 |
| QR 프로토콜에서 | $b,z$를 직접 고르고 $s$를 역산한다 | 질문을 추측해 만든 $s$를 $V^*$에게 주고, 추측이 틀리면 되감는다 |

Full ZK의 양화사 순서는 "효율적인 검증 전략을 하나 정하면, 그 전략이 보게 될 기록을 흉내 내는 시뮬레이터가 있어야 하고, 그 시뮬레이터는 모든 참인 공개 입력에서 작동해야 한다"로 읽는다. 검증 전략을 보고 시뮬레이터를 정할 수는 있지만, 입력마다 비밀 답을 미리 넣은 별도 프로그램을 골라서는 안 된다. 악의적이라는 말은 공격 의도를 추측한다는 뜻이 아니라 정해진 질문 선택 규칙을 따르지 않는 알고리즘까지 허용한다는 뜻이다.

정직한 검증자용 시뮬레이터를 그대로 쓸 수 없는 이유는 QR 프로토콜에서 드러난다. $V^*$는 $b'=V^*(N,y,s;\rho)$처럼 $s$와 자신의 random tape $\rho$에 따라 질문을 고를 수 있다. 시뮬레이터가 마음대로 만든 $b$가 이 $b'$와 맞지 않으면 그 기록은 그 검증자의 실제 view가 아니다.

**빠뜨리기 쉬운 것.** full ZK는 모든 검증자에 대해 하나의 똑같은 시뮬레이터를 요구하는 정의가 아니다. $\exists S_{V^*}$가 $\forall V^*$ 뒤에 온다.

자세한 설명: 15번 글 [HVZK와 full ZK](/posts/ai-security-zero-knowledge-proof-2/#hvzk와-full-zk), [악의적인 검증자와 rewinding](/posts/ai-security-zero-knowledge-proof-2/#4-악의적인-검증자와-rewinding)

</details>

<details><summary>9. [유도] QR 프로토콜이 perfect HVZK임을 보이라. 정직한 검증자를 위한 시뮬레이터를 제시하고 그 출력이 실제 기록과 같은 분포인 이유를 쓰라. 이 시뮬레이터가 건전성과 모순되지 않는 이유도 쓰라.</summary>

공개 입력은 $(N,y)$, witness는 $x^2\equiv y\pmod N$인 $x\in\mathbb Z_N^*$다. 한 라운드의 기록은 $(s,b,z)$이고, 정직한 검증자의 난수는 질문 비트 $b$다.

1. 실제 기록에서 $b$는 균등한 비트다. 각 $b$를 고정했을 때 $z$는 $\mathbb Z_N^*$에서 균등하다. $b=1$이면 $z=r$이므로 바로 균등하다. $b=0$이면 $z=rx$인데, 고정된 $x\in\mathbb Z_N^*$를 곱하는 함수 $r\mapsto rx$는 역함수 $z\mapsto zx^{-1}$을 가진 전단사이므로 균등성이 유지된다.
2. $s$는 $b,z$로 결정된다. $b=1$이면 $s=z^2\bmod N$이고, $b=0$이면 $s\equiv r^2\equiv z^2x^{-2}\equiv z^2y^{-1}\pmod N$이다. 두 경우를 합치면 $s=z^2y^{b-1}\bmod N$이다.
3. 따라서 실제 기록의 분포는 독립이고 균등한 $b,z$를 고른 뒤 이 식으로 $s$를 정하는 분포와 같다.
4. 시뮬레이터 $S(N,y)$는 $b\leftarrow\{0,1\}$과 $z\leftarrow\mathbb Z_N^*$를 균등하게 고르고, $s=z^2y^{b-1}\bmod N$을 계산해 $(s,b,z)$를 출력한다. 비밀 $x$를 쓰지 않고 공개된 $y$의 역원만 계산하며, 출력은 항상 $s\,y^{1-b}\equiv z^2\pmod N$을 만족한다.
5. 실제와 시뮬레이션 모두 $(b,z)$가 독립·균등하고 $s$가 같은 결정 함수이므로 두 분포가 정확히 일치한다. 따라서 perfect HVZK다.

시뮬레이터가 witness 없이 통과하는 기록을 만든다고 해서 건전성이 깨지지는 않는다. 실제 증명자는 $s$를 보낸 다음에야 검증자가 고른 $b$를 받고, 질문이 온 뒤에는 첫 메시지를 바꿀 수 없다. 시뮬레이터는 완성된 기록을 오프라인으로 쓰므로 $b,z$부터 고르고 $s$를 역산할 수 있다. 거짓 입력에서는 같은 $s$로 두 질문을 모두 통과할 수 없어 실제 대화의 한 라운드 성공 확률은 최대 $1/2$이다.

**빠뜨리기 쉬운 것.** 출력이 검증식을 만족한다는 사실만으로는 증명이 끝나지 않는다. 실제 실행과 같은 확률로 기록을 만든다는 것, 즉 분포의 일치를 보여야 한다. 균등성의 근거는 군 원소를 곱하는 함수가 전단사라는 조건이다.

자세한 설명: 15번 글 [실제 기록의 분포를 분석한다](/posts/ai-security-zero-knowledge-proof-2/#실제-기록의-분포를-분석한다), [정직한 검증자를 위한 시뮬레이터](/posts/ai-security-zero-knowledge-proof-2/#정직한-검증자를-위한-시뮬레이터), [시뮬레이터가 건전성(soundness)을 깨뜨리지 않는 이유](/posts/ai-security-zero-knowledge-proof-2/#시뮬레이터가-건전성soundness을-깨뜨리지-않는-이유)

</details>

<details><summary>10. [흐름] 악의적인 검증자 V*에 대한 QR 프로토콜의 rewinding 시뮬레이터를 단계별로 쓰고, 한 번의 시도가 성공할 확률이 1/2인 이유와 기대 시도 횟수를 설명하라. k라운드를 순차로 반복할 때와 병렬로 반복할 때의 차이도 쓰라.</summary>

악의적인 검증자는 $b'=V^*(N,y,s;\rho)$처럼 $s$와 자신의 random tape $\rho$에 따라 질문을 고를 수 있다. 시뮬레이터는 $V^*$의 random tape와 시작 상태를 고정한 뒤 다음을 반복한다.

1. 질문의 추측값 $\widehat b\leftarrow\{0,1\}$을 균등하게 고른다.
2. $z\leftarrow\mathbb Z_N^*$를 고른다.
3. $s=z^2y^{\widehat b-1}\bmod N$을 계산한다.
4. $V^*$에게 $s$를 주고 질문 $b'$를 받는다.
5. $b'=\widehat b$이면 $(s,b',z,\rho)$를 출력한다.
6. 다르면 같은 검증자의 시작 상태로 돌아가 새로운 $\widehat b,z$로 다시 시도한다.

**성공 확률.** 참인 입력에서 $y$는 제곱잉여다. $\widehat b=1$이면 $s=z^2$는 제곱잉여 집합 $\operatorname{QR}_N$에서 균등하다. $\widehat b=0$이면 $s=z^2y^{-1}$인데, 제곱잉여 $y$의 역원을 곱하는 것은 $\operatorname{QR}_N$ 위의 전단사이므로 역시 균등하다. 두 추측에서 $s$의 분포가 같으므로 $s$를 본 $V^*$는 $\widehat b$를 알아낼 수 없다. 고정된 $\rho$에 대해 $b'$는 $s$의 함수이고 추측 $\widehat b$는 그 $s$와 독립인 균등 비트이므로 $\Pr[b'=\widehat b]=\frac12$이고, 기대 시도 횟수는 $2$다.

**출력의 분포.** 각 $s,\rho$에서 성공 확률이 동일한 $1/2$이므로 성공 조건이 이들의 분포를 편향시키지 않는다. 성공한 질문 $b'$는 실제 $V^*$가 선택한 질문이고, 그때 $z$는 검증식을 만족하는 근들 사이에서 균등해 실제 응답의 조건부 분포와 일치한다. 따라서 기대 다항시간의 perfect ZK 시뮬레이션을 얻는다.

**여러 라운드.** 순차 반복에서는 현재 라운드의 시작 상태만 저장하고 되감으면 되므로 전체 기대 시도 횟수는 $2k$다. 라운드마다 최대 $\lambda$번만 시도하도록 제한하면 어느 라운드에서든 실패할 확률이 최대 $k\,2^{-\lambda}$이다. $k$가 $\lambda$의 다항식이면 이 값은 negligible하므로, strict polynomial time을 얻는 대신 perfect ZK가 statistical ZK로 바뀐다. 병렬 반복에서는 $V^*$가 첫 메시지 $s_1,\ldots,s_k$ 전체를 보고 질문 벡터를 고를 수 있어, 질문을 통째로 추측하는 방법의 성공 확률이 $2^{-k}$, 기대 시도 횟수가 $2^k$가 된다. $k=\lambda$이면 효율적인 시뮬레이터가 아니다. 이는 이 시뮬레이션 방법의 한계이지, 병렬 반복의 모든 보안 성질이 사라진다는 뜻은 아니다.

**빠뜨리기 쉬운 것.** 성공률 $1/2$은 검증자의 질문이 공정하다는 가정에서 나오는 값이 아니다. $V^*$가 항상 $0$만 질문해도 시뮬레이터의 추측이 공정한 비트이므로 절반의 시도에서 성공한다. 되감기는 실제 상대에게 시간을 되돌리라고 요청하는 것이 아니라, 보안 증명 속 시뮬레이터가 검증자 프로그램을 저장된 상태로 복원하는 것이다.

자세한 설명: 15번 글 [질문을 추측하고 틀리면 되감는다](/posts/ai-security-zero-knowledge-proof-2/#질문을-추측하고-틀리면-되감는다), [성공 확률이 정확히 1/2인 이유](/posts/ai-security-zero-knowledge-proof-2/#성공-확률이-정확히-12인-이유), [여러 라운드: 순차 반복과 병렬 반복](/posts/ai-security-zero-knowledge-proof-2/#여러-라운드-순차-반복과-병렬-반복)

</details>

## 4. 지식 증명과 추출기

<details><summary>11. [흐름] proof of knowledge를 knowledge extractor로 정의하고, QR 프로토콜의 추출기(extractor)가 witness를 얻는 절차를 순서대로 쓰라. 그 출력이 유효한 witness인 이유도 보이라.</summary>

QR에서 "$x^2\equiv y\pmod N$인 $x$가 존재한다"(membership)와 "증명자가 그런 $x$를 알고 있다"(knowledge)는 구별되는 주장이다. 기계가 무언가를 안다는 것은 그 증명자를 이용해 witness를 효율적으로 계산할 수 있는가로 정의한다. 공개 입력 $u$와 witness $w$의 관계를 $R(u,w)=1$로 쓸 때, knowledge extractor $E$는 공개 입력과 증명자 $P^*$에 대한 접근을 받아 유효한 $w$를 출력하는 알고리즘이다. 추출 대상은 검증자를 속일 만큼 잘 답하는 $P^*$다.

성공률이 단지 양수라는 이유만으로 효율적인 추출을 요구하지는 않는다. 성공률을 $p$, knowledge error를 $\kappa$라 하면 $p>\kappa$일 때 추출을 요구하며, 실행 시간에는 일반적으로 $1/(p-\kappa)$가 들어간다. knowledge error는 witness 없이도 우연히 통과할 수 있는 기준선으로 이해하면 된다. QR 한 라운드에서는 답할 수 있는 질문 하나를 미리 찍는 전략으로 $1/2$를 달성할 수 있으므로, 그 정도의 성공만으로는 지식을 결론 내릴 수 없다.

QR 프로토콜의 추출기는 $P^*$를 되감는다.

1. $P^*$의 random tape를 고정하고 첫 메시지 $s$를 받는다.
2. $b=1$을 보내 응답 $z_1$을 받는다.
3. $s$를 보낸 직후의 상태로 $P^*$를 되감는다.
4. $b=0$을 보내 응답 $z_0$을 받는다.
5. 두 응답이 모두 유효하면 $x'=z_0z_1^{-1}\bmod N$을 출력한다.

두 수락식 $z_1^2\equiv s$, $z_0^2\equiv sy\pmod N$에서

$$
(x')^2\equiv(z_0z_1^{-1})^2\equiv(sy)s^{-1}\equiv y\pmod N
$$

이므로 $x'$는 $y$의 제곱근이다. 정직한 응답에서는 $z_0=rx$, $z_1=r$이어서 비율을 취하면 공통으로 들어간 가림값 $r$이 없어지고 $x$가 남는다. 임의의 증명자가 보낸 값이라도 두 검증식을 만족하면 위 식으로 유효한 근이 된다. 추출 결과가 증명자가 사용한 근과 다를 수 있지만 $R((N,y),x')=1$이면 유효한 witness다. 같은 첫 메시지에 대한 서로 다른 질문의 수락 기록 두 개로 witness를 계산하는 이 성질이 special soundness다.

**빠뜨리기 쉬운 것.** 두 응답은 질문만 다르고 첫 메시지는 같아야 한다. 첫 메시지가 서로 다르면 $s$가 소거되지 않아 같은 결론을 얻지 못한다.

자세한 설명: 15번 글 [참이라는 증명과 안다는 증명](/posts/ai-security-zero-knowledge-proof-2/#참이라는-증명과-안다는-증명), [추출 시간은 지식 오류(knowledge error)와의 차이에 달린다](/posts/ai-security-zero-knowledge-proof-2/#추출-시간은-지식-오류knowledge-error와의-차이에-달린다), [QR에서 witness를 추출한다](/posts/ai-security-zero-knowledge-proof-2/#qr에서-witness를-추출한다)

</details>

<details><summary>12. [비교] 시뮬레이터(simulator)와 추출기(extractor)를 비교하고, "witness 없이 통과하는 기록을 만들 수 있다"는 것과 "잘 답하는 증명자에게서 witness를 얻을 수 있다"는 것이 모순되지 않는 이유를 서술하라.</summary>

| 구분 | Simulator | Extractor |
| --- | --- | --- |
| 보이려는 성질 | 검증자가 추가 정보를 얻지 못함 | 증명자의 동작에서 witness를 계산할 수 있음 |
| 되감는 상대 | 악의적인 검증자 $V^*$ | 증명자 $P^*$ |
| 처음 witness를 받는가 | 받지 않음 | 받지 않음 |
| 최종 출력 | 실제와 같은 분포의 view | 유효한 witness |
| QR에서의 방법 | 질문을 먼저 고르고 $s$를 역산 | 같은 $s$에 대한 두 응답 확보 |

두 알고리즘은 서로 다른 능력을 사용하므로 모순되지 않는다. 시뮬레이터는 스스로 정한 한 질문에 맞는 기록을 만든다. QR에서는 질문 $b$와 응답 $z$를 먼저 고르고 그에 맞는 $s$를 역산한다. 추출기는 같은 첫 메시지의 두 질문에 답하는 증명자의 능력을 이용하고, 그 두 응답에서 $x'=z_0z_1^{-1}\bmod N$을 계산한다.

추출기가 있다고 해서 일반 검증자가 실제 실행에서 두 응답을 받을 수 있는 것도 아니다. 되감기는 보안 증명의 접근 권한이다. 정상적인 두 번의 인증에서는 서로 다른 난수로 첫 메시지도 새로 만들므로, 첫 번째 인증의 $z_1$과 두 번째 인증의 $z_0$를 나누어도 추출식이 성립하지 않는다. 한 실행의 같은 상태에서 두 갈래의 응답을 얻는 능력과, 서로 독립적인 실행을 여러 번 관찰하는 능력은 다르다.

**빠뜨리기 쉬운 것.** 실제 구현에서 같은 난수와 첫 메시지를 재사용해 두 응답을 내놓으면 witness가 유출될 수 있다.

자세한 설명: 15번 글 [Simulator와 extractor는 모순되지 않는다](/posts/ai-security-zero-knowledge-proof-2/#simulator와-extractor는-모순되지-않는다), [QR에서 witness를 추출한다](/posts/ai-security-zero-knowledge-proof-2/#qr에서-witness를-추출한다)

</details>

<details><summary>13. [계산] 법 N=35, y=11에서 같은 첫 메시지 s=9에 대해 b=1의 응답 z₁=3과 b=0의 응답 z₀=13을 얻었다. 두 응답이 유효함을 확인하고 y의 제곱근을 추출하라. 또 한 라운드 성공률이 0.75인 증명자에서 두 질문에 모두 답하는 random tape의 비율 하한과 기대 시도 횟수 상한을 구하라.</summary>

**제곱근 추출.**

1. 두 응답의 유효성. $y,s,z_1,z_0$는 모두 $35$와 서로소다. $z_1^2=9=s$이므로 $b=1$의 검증식 $z^2\equiv s$가 성립한다. $z_0^2=169=4\cdot35+29$이고 $sy=99=2\cdot35+29$이므로 $z_0^2\equiv sy\equiv29\pmod{35}$이고, $b=0$의 검증식 $z^2\equiv sy$가 성립한다.
2. 역원. $3\cdot12=36\equiv1\pmod{35}$이므로 $z_1^{-1}\equiv12\pmod{35}$다.
3. 추출. $x'=z_0z_1^{-1}\bmod35=13\cdot12\bmod35=156\bmod35=16$.
4. 확인. $16^2=256=7\cdot35+11\equiv11=y\pmod{35}$.

추출된 근은 $x'=16$이다. $35=5\cdot7$은 서로 다른 홀수 소수의 곱이므로 $y=11$에는 네 개의 제곱근 $9,16,19,26$이 있다. 추출 결과는 증명자가 사용한 근과 다를 수 있지만 $(x')^2\equiv y\pmod{35}$이므로 유효한 witness다.

**성공률 0.75.** 한 라운드 성공 확률을 $p=\frac12+\epsilon$이라 하면 $\epsilon=0.25$다. random tape를 고정했을 때 증명자가 두 질문 중 $0,1,2$개를 맞히는 tape의 비율을 각각 $q_0,q_1,q_2$라 두면

$$
p=\frac{q_1+2q_2}{2},\qquad q_0+q_1+q_2=1
$$

이다. $q_1=1-q_0-q_2$를 대입하면 $2p=1+q_2-q_0$, 즉 $2\epsilon=q_2-q_0$이므로 $q_2\ge2\epsilon=0.5$다. 두 질문을 모두 통과하는 tape가 전체의 절반 이상이다. 새 tape로 시작해 두 응답을 검사하는 시도를 반복하면 기대 시도 횟수는 최대 $1/(2\epsilon)=2$회다.

자세한 설명: 15번 글 [QR에서 witness를 추출한다](/posts/ai-security-zero-knowledge-proof-2/#qr에서-witness를-추출한다), [1/2보다 더 잘 성공하면 왜 추출 가능한가](/posts/ai-security-zero-knowledge-proof-2/#12보다-더-잘-성공하면-왜-추출-가능한가)

</details>

## 5. Graph Isomorphism과 Σ-protocol

<details><summary>14. [정의] Σ-protocol을 정의하라. special soundness와 special HVZK가 각각 무엇을 요구하는지 QR 프로토콜을 예로 쓰고, proof와 argument의 차이도 쓰라.</summary>

QR 프로토콜과 Graph Isomorphism 프로토콜은 공통으로 첫 메시지(commit) → 무작위 challenge → response의 구조를 가진다. 이러한 public-coin 3단계 구조에 완전성(completeness), special soundness, special HVZK를 갖춘 것이 Σ-protocol이다. Public-coin은 검증자의 challenge가 정해진 공간에서 뽑은 공개 무작위 값이라는 뜻이다.

- **Special soundness.** 같은 첫 메시지에 대한 서로 다른 challenge의 수락 기록 두 개로 witness를 계산할 수 있다. QR에서는 $z_1^2\equiv s$, $z_0^2\equiv sy\pmod N$인 두 응답에서 $x'=z_0z_1^{-1}\bmod N$을 얻는다.
- **Special HVZK.** challenge를 지정해 주어도 그 challenge에 조건을 건 실제 기록의 분포를 시뮬레이션할 수 있다. QR에서는 주어진 $b$에 대해 $z$를 균등하게 뽑고 $s=z^2y^{b-1}$로 정한다.

Special soundness는 두 challenge의 답에서 witness를 얻는 조건이고, special HVZK는 한 challenge의 기록을 witness 없이 만드는 조건이다.

Proof와 argument는 건전성(soundness)의 상대 범위로 구별한다. Proof는 계산 능력이 무제한인 증명자까지 거짓 증명을 막아야 하고, argument는 효율적인 PPT 증명자를 상대한다. Proof/argument의 구별과 ZK 여부, knowledge 여부는 각각 따로 확인하는 성질이다.

**빠뜨리기 쉬운 것.** 메시지가 세 번 오간다는 사실만으로 Σ-protocol이 되지는 않는다. 첫 메시지를 commit이라고 부르지만, 별도의 commitment scheme의 모든 성질이 자동으로 붙는 것도 아니다.

자세한 설명: 15번 글 [Proof, argument, Σ-protocol](/posts/ai-security-zero-knowledge-proof-2/#proof-argument-σ-protocol)

</details>

<details><summary>15. [유도] Graph Isomorphism 프로토콜의 한 라운드를 쓰고, 완전성·건전성·영지식성이 성립하는 이유를 각각 보이라. 같은 첫 메시지에 대한 두 응답에서 witness를 추출하는 식도 쓰라.</summary>

공개 입력은 $(G_0,G_1)$이고 witness는 $\sigma(G_0)=G_1$인 동형사상 $\sigma$다.

1. $P$가 정점들의 균등한 무작위 순열 $\gamma$를 고르고 $H=\gamma(G_0)$를 보낸다.
2. $V$가 균등한 비트 $b$를 보낸다.
3. $P$가 $b=0$이면 $\tau=\gamma$를, $b=1$이면 $\tau=\gamma\circ\sigma^{-1}$을 응답한다.
4. $V$는 $\tau$가 유효한 정점 순열인지 확인하고 $\tau(G_b)=H$를 검사한다.

**완전성(completeness).** $b=0$이면 $\tau(G_0)=\gamma(G_0)=H$다. $b=1$이면 $\tau(G_1)=\gamma(\sigma^{-1}(G_1))=\gamma(G_0)=H$다. 정직한 증명자는 두 질문 모두에 답할 수 있다.

**건전성(soundness).** $G_0\not\cong G_1$이면 하나의 $H$가 두 그래프 모두와 동형일 수 없다. 둘 모두와 동형이면 그 대응들을 합성해 $G_0\cong G_1$을 얻어 모순이기 때문이다. 따라서 $H$를 먼저 고른 거짓 증명자는 두 질문 중 최대 하나에 답하고, 한 라운드 수락 확률은 최대 $1/2$이다. 독립된 새 질문으로 $k$회 반복해 모두 통과하게 하면 최대 $2^{-k}$다.

**영지식성(zero-knowledge).** 정직한 검증자를 위한 시뮬레이터는 $b$와 순열 $\tau$를 균등하게 고르고 $H=\tau(G_b)$로 정해 $(H,b,\tau)$를 출력한다. $\sigma$를 사용하지 않는다. 실제 실행의 $\tau$는 $\gamma$ 또는 $\gamma\circ\sigma^{-1}$인데, 고정 순열을 합성하는 연산은 순열 집합의 전단사이므로 두 경우 모두 $\tau$가 균등하다. $H$도 같은 식으로 결정되어 기록 분포가 정확히 일치하므로 perfect HVZK다. 악의적인 검증자에게는 $b$를 추측하고 $H$를 보낸 뒤 질문이 다르면 되감는다. 참인 입력에서 $G_0$와 $G_1$의 무작위 재명명 결과는 같은 분포이므로 $H$는 추측 비트를 드러내지 않고, 기대 시도 횟수는 라운드당 $2$회다.

**지식 추출.** 같은 $H$에 대해 $\tau_0(G_0)=H$, $\tau_1(G_1)=H$인 두 유효 응답을 얻으면 $\sigma'=\tau_1^{-1}\circ\tau_0$를 출력한다.

$$
\sigma'(G_0)=\tau_1^{-1}(\tau_0(G_0))=\tau_1^{-1}(H)=G_1
$$

이므로 $\sigma'$는 $G_0$에서 $G_1$로 가는 동형사상이다. 따라서 이 프로토콜은 ZK proof of knowledge, 즉 ZKPOK다.

**빠뜨리기 쉬운 것.** 순열의 합성은 일반적으로 교환법칙이 성립하지 않는다. $\gamma\circ\sigma^{-1}$은 오른쪽의 $\sigma^{-1}$을 먼저 적용해 $G_1$을 $G_0$로 되돌린 다음 $\gamma$로 $H$에 보낸다.

자세한 설명: 15번 글 [그래프 동형 프로토콜](/posts/ai-security-zero-knowledge-proof-2/#그래프-동형-프로토콜), [그래프 동형의 보안 성질과 지식 추출](/posts/ai-security-zero-knowledge-proof-2/#7-그래프-동형의-보안-성질과-지식-추출)

</details>

## 참고 자료

중앙대학교 인공지능보안(이준우 교수) 강의를 정리한 아래 글들을 바탕으로 만들었다. 답안의 근거와 더 자세한 설명은 각 글에 있다.

- [13. NP Proofs, Witnesses, and Zero Knowledge](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/)
- [14. Interactive Proofs: Quadratic Residuosity and Soundness Amplification](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/)
- [15. Zero Knowledge Proof (2)](/posts/ai-security-zero-knowledge-proof-2/)
