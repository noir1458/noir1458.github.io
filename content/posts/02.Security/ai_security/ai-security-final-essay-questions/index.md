---
title: '인공지능보안 기말대비'
slug: ai-security-final-essay-questions
publishedAt: '2026-12-02T10:00:00+09:00'
categories: Modern Cryptography
tags: [기말대비, Zero-Knowledge Proof, SNARK, KZG, Plonk, MPC, Garbled Circuit, 인공지능보안]
description: '영지식 증명, SNARK와 KZG, Plonk, MPC와 Garbled Circuit을 주차별로 정리하고, 서술형 문제 65개와 모의시험 3회분을 모범 답안과 함께 모았다.'
math: true
draft: false
---

학기 후반에 다룬 내용을 한 글에 모았다. 앞쪽 [내용 정리](#내용-정리)에는 6~9주차와 11~14주차를 주차별로 접어 두었고, 뒤쪽에는 서술형 문제 65개와 모의시험 3회분이 있다. 바로 문제를 풀려면 [문제 보는 법](#문제-보는-법)으로 간다.

## 내용 정리

주차마다 접어 두었다. 필요한 주차만 펴서 본다. 끝에는 짧은 확인 문제가 있다.

### 6주차. NP 증명과 대화형 증명

더 자세한 설명은 [13번 글](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/), [14번 글](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/)에 있다.

<details><summary>6주차 정리: witness, NP language, 상호작용과 무작위성, QR 프로토콜</summary>

일반 증명에서 시작해 NP 증명, 세 가지 예제, ZKP의 아이디어를 거쳐 QR 프로토콜까지 간다.

#### 고전 증명에서 NP 증명(witness)으로

- **고전적인 증명:** 수학에서 증명은 명제가 참임을 보이는 논리적 논증이다. 한 사람이 쓰고 다른 사람이 각 단계를 검사한다. 컴퓨터과학에서는 이것을 두 당사자의 통신으로 본다. 명제가 참이라고 주장하는 쪽이 prover, 그 주장을 받아들일지 검사하는 쪽이 verifier다. 지금은 메시지가 한 방향으로 한 번 가지만, 뒤에서 왕복(interaction)이 되고 verifier가 동전을 던지게(randomness) 된다.
- **Claim과 proof의 구분:** prover $P$는 성립시키고 싶은 claim $x$에 대해 proof라는 정보를 verifier $V$에게 준다. $V$는 proof가 claim을 잘 뒷받침하면 accept, 아니면 reject를 출력한다. claim은 무엇을 주장하는지이고, proof는 왜 그걸 믿어야 하는지에 대한 증거다. ZKP는 claim이 참임을 납득시키면서 proof 안의 비밀(witness)은 보여주지 않으려는 것이므로 이 구분이 출발점이 된다.
- **효율적으로 검증할 수 있는 증명(NP-proof):** proof를 찾는 데는 계산이 많이 들 수 있다. 하지만 proof가 주어지면 verifier는 polynomial time에 검사할 수 있어야 하고, proof의 길이도 claim 크기에 대해 polynomial이어야 한다. 찾기는 어려워도 확인은 쉬운 비대칭이 NP의 기본 직관이다.
    - **예 (INDSET):** "그래프 $G$에 서로 간선으로 이어지지 않은 꼭짓점 $k$개짜리 집합이 있는가"를 묻는 문제다. 그래프와 $k$를 함께 입력받는 이 결정 문제는 NP-complete다. 그런데 $k = 3$이고 $w = (1, 4, 5)$를 받았다면 verifier는 ① 서로 다른 세 꼭짓점이 모두 $G$에 속하는지, ② 1–4, 1–5, 4–5 사이에 간선이 없는지만 보면 된다. 확인할 쌍이 $\binom{k}{2}$개라 polynomial이다.
    - P는 다항시간에 결정할 수 있는 문제의 모임이고, NP는 참인 입력에 대해 다항시간에 검증할 수 있는 짧은 witness가 존재하는 문제의 모임이다. $\mathrm P\subseteq\mathrm{NP}$이며, NP의 정의 자체가 문제를 풀기 어렵다는 뜻은 아니다.
- **Witness와 NP 증명:**
    - $x$는 statement(문제 인스턴스)이고, prover가 주는 proof $w$를 witness라 부른다.
    - witness 길이는 polynomial이어야 한다: $|w| \le \mathrm{poly}(|x|)$. verifier가 poly-time 안에 끝나야 하는데 $w$가 지수적으로 길면 끝까지 읽는 것만으로 시간이 넘어가기 때문이다.
    - verifier는 $|x|$에 대한 polynomial time 안에 $V(x, w)$를 계산하고, $V(x, w) = 1$이면 accept한다.
    - prover는 보통 computationally unbounded로 둔다. 정의는 유효한 witness가 존재하는지만 따지고, 그것을 얼마나 효율적으로 찾았는지는 보지 않기 때문이다.
- **NP proof system의 필수 요소:** $x$ (instance), $w$ (witness), $|w| \le \mathrm{poly}(|x|)$, $V(x, w) \in \{0, 1\}$, $V$는 poly-time, $P$는 unbounded.

#### 일반 증명의 한계: witness가 너무 많이 드러난다

##### Factoring

- claim은 "$N$은 큰 소수 두 개의 곱이다"이다. prover가 두 소수 $w = (p, q)$를 주면 verifier는 $N = pq$인지 확인한다. 곱셈 한 번(및 다항시간 소수 판정)이라 poly-time이다.
- verifier는 두 가지를 알게 된다. ① $N$이 정말 두 소수의 곱이라는 것은 알려도 된다. ② 실제 인수 $p, q$는 알릴 필요가 없던 추가 정보다. RSA에서는 두 인수가 비밀키에 해당하는 민감한 정보다.

##### Quadratic Residues

- claim은 "$y$는 mod $N$에서 quadratic residue(이차잉여)다"이다. $y = x^2 \bmod N$을 만족하는 $x \in \mathbb{Z}_N^*$가 존재한다는 뜻이고, 자연스러운 witness는 제곱근 $x$다. verifier는 $x^2 \bmod N$을 계산해 $y$와 비교한다.
- 이번에도 ① $y$가 QR이라는 사실과 함께 ② 제곱근 $x$까지 드러난다. 제곱근 $x$를 드러내지 않고 $y$가 QR임을 증명할 수 있을까?
- **정의에서 주의할 점:** $x$는 $\mathbb{Z}_N^*$(mod $N$에서 역원이 있는 단위군)에서 고른다. $N = 4$라면 $\mathbb{Z}_4^* = \{1, 3\}$이고 $1^2 = 3^2 = 1$이므로 QR은 $1$, non-residue는 $3$이다.
- $N=pq$이고 $p,q$가 서로 다른 홀수 소수이면, 단위군 안의 이차잉여 $y$마다 제곱근이 정확히 네 개 있다. 따라서 주어진 $y$의 제곱근을 하나 안다는 주장과 특정한 제곱근을 안다는 주장을 구별한다.

##### Graph Isomorphism

- 두 그래프 $G_0, G_1$이 동형(isomorphic)이란 한쪽 그래프의 꼭짓점 이름을 일관되게 바꾸면 다른 쪽이 된다는 것이다. witness는 순열 $\pi: [N] \to [N]$이고, verifier는 이 순열이 모든 간선 관계를 보존하는지 확인한다: $(i, j) \in E_0 \iff (\pi(i), \pi(j)) \in E_1$.
- 조건이 $\Rightarrow$가 아니라 $\iff$다. 간선이 있는 쌍은 간선으로, 없는 쌍은 없는 쌍으로 가야 한다. 모든 꼭짓점 쌍을 확인하면 $O(N^2)$으로 poly-time이다.
- 이번에도 ① 두 그래프가 동형이라는 사실과 함께 ② 구체적인 동형사상 $\pi$가 드러난다.

##### 예제 3개 비교

| 문제 | claim $x$ | witness $w$ | $V$가 하는 일 | 추가로 새는 것 |
|---|---|---|---|---|
| Factoring | $N$은 두 소수의 곱 | $(p, q)$ | $N = pq$ 확인 (+ 소수성) | 인수 $p, q$ |
| QR | $y$는 mod $N$에서 QR | $x$ | $x^2 \bmod N = y$ 확인 | 제곱근 $x$ |
| GI | $G_0 \cong G_1$ | $\pi$ | 모든 $(i, j)$에서 간선 보존 확인 | 동형사상 $\pi$ |

#### NP language와 ZKP의 아이디어

##### NP language의 정의

- 복잡도 이론에서는 계산 문제를 language로 표현한다. language $L$은 이진 문자열들의 집합, 곧 답이 yes인 인스턴스들의 집합이고, 계산 문제는 "$x \in L$인가?"가 된다. 예: $L_{QR} = \{(N, y) : y \text{ is a quadratic residue mod } N\}$. 원소가 $y$ 하나가 아니라 $(N, y)$ 쌍인 이유는 같은 $y$라도 $N$이 바뀌면 QR 여부가 달라지기 때문이다.
- $\mathrm{poly}(|x|)$ 시간 verifier $V$가 존재해서 다음을 만족하면 $L$을 NP-language(NP 결정 문제)라 한다.
    - **Completeness** (참인 claim에는 짧은 proof가 있다): $x \in L$이면, $V(x, w) = 1$을 만족하는 $\mathrm{poly}(|x|)$ 길이의 witness $w \in \{0, 1\}^*$가 존재한다.
    - **Soundness** (거짓인 명제에는 proof가 없다): $x \notin L$이면 모든 $w \in \{0, 1\}^*$에 대해 $V(x, w) = 0$이다.

| 성질 | 경우 | 누구 기준 | 조건 |
|---|---|---|---|
| Completeness | $x \in L$ (claim 참) | 정직한 prover | 통과하는 $w$가 하나라도 존재 ($\exists w$) |
| Soundness | $x \notin L$ (claim 거짓) | 속이려는 prover | 어떤 $w$를 내도 통과 못 함 ($\forall w$) |

- 양화사가 $\exists$와 $\forall$로 다른 것이 핵심이다. 뒤의 QR 대화형 증명에서는 건전성 오류를 허용하고(한 라운드에서 최대 $1/2$, $k$라운드에서 최대 $2^{-k}$), ZKP에서는 세 번째 성질인 영지식이 추가된다.

##### Witness를 드러내지 않고 증명하기

- "$y$는 mod $N$에서 QR이다"에서 prover가 제곱근을 드러내지 않고 그런 제곱근이 존재한다고 납득시킬 수 있을까? 목표가 명제가 참임을 증명하는 것에서, 증명에 쓰인 비밀을 공개하지 않고 증명하는 것으로 바뀐다. 이 아이디어에서 zero-knowledge proof(Goldwasser–Micali–Rackoff 1985)가 나왔다.
- 영지식은 검증자가 공개 입력만으로 알아낼 수 있는 것 이상을 대화에서 얻지 않는다는 성질이다. 증명자가 실제로 witness를 안다고 주장하려면 7주차의 지식 증명 조건도 필요하다.
- 아래 QR 프로토콜에서 이 능력을 시험하려면 verifier가 질문을 내야 하고, prover가 질문을 미리 알면 안 된다. 그래서 interaction과 randomness가 필요하다.

#### 상호작용과 무작위성

##### 두 가지 새 재료

- **Interaction:** verifier는 이전 메시지에 의존하는 질문을 던질 수 있다.
- **Randomness:** verifier는 동전을 던져 확률적으로 동작하고, accept/reject 판단에 작은 오류 확률을 허용한다. prover가 verifier의 무작위 선택을 미리 알 수 없으므로, 속이려는 prover(cheating prover)가 답을 미리 준비해 두기 어렵다.
- **이 조건이 빠지면 뭐가 망가지는가?**
    - Randomness가 빠지면 verifier의 질문 규칙이 고정된다. prover가 verifier의 동작을 미리 시뮬레이션해 모든 질문의 답을 준비할 수 있으므로 정적인 NP 증명과 다를 바가 없다.
    - Interaction이 빠지면 질문을 던지고 실시간으로 능력을 증명하는 구조 자체가 성립하지 않는다.
- 거짓 명제의 수락 확률에 상한을 두는 것이 건전성이다. 대화를 하거나 작은 오류를 허용하는 것만으로 영지식까지 보장되지는 않는다.

##### Interactive Proof 모델

- prover와 verifier는 공통 입력 $x$를 공유하고 메시지 $a_1, q_1, a_2, q_2, \ldots$를 번갈아 주고받는다. 대화가 끝나면 verifier가 accept 또는 reject를 출력한다. 고정된 witness 하나를 건네받는 대신 verifier가 증명 과정에 참여하는 것이 NP 증명과 다르다.
- **왜 verifier는 PPT인가?** 효율적으로 검증해야 하므로 polynomial-time이어야 하고, 동전을 던져야 하므로 probabilistic이어야 한다.
- **왜 prover는 unbounded인가?** 계산 능력이 무한한 cheating prover $P^*$가 와도 거짓 주장이 통과할 확률이 정해진 상한 이하라는 보장(statistical soundness)을 모델링하기 위해서다. $P^*$를 PPT로 낮추면 proof가 아니라 argument가 된다(8주차). 정직한 prover는 witness를 이미 갖고 있으면 각 라운드의 응답을 효율적으로 계산할 수 있다.

##### 색깔 예제: 색을 구별하지 못하는 verifier에게 증명하기

- claim은 "이 종이에는 서로 다른 두 색이 있다"이다. verifier는 두 색을 구별할 수 없지만 prover는 구별할 수 있고, verifier는 자신이 종이를 뒤집었는지 안다.
    1. verifier가 동전을 던져 앞면(heads)이면 종이를 뒤집고, 뒷면(tails)이면 그대로 둔다.
    2. 결과 종이를 prover에게 보여준다.
    3. prover는 뒤집혔으면 $\mathrm{coin}' = \text{heads}$, 안 뒤집혔으면 $\mathrm{coin}' = \text{tails}$라고 답한다.
    4. verifier는 실제 동전 결과 $\mathrm{coin}$과 $\mathrm{coin}'$이 같으면 accept, 다르면 reject한다.
- **Completeness:** 두 색이 정말 다르면 정직한 prover는 뒤집혔는지 구별할 수 있으므로 항상 정확히 답한다.
- **Soundness:** 실제로 한 색뿐이면 prover는 뒤집힘을 구별할 수 없고 verifier의 선택은 무작위이므로, 맞힐 확률은 최대 $1/2$이다.
- **반복:** 독립적으로 $k$번 반복해 모든 라운드를 맞혔을 때만 accept하면 $\Pr[\text{cheating prover succeeds}] \le (1/2)^k$이다.
    - cheating prover의 전략까지 라운드마다 독립이라고 가정할 필요는 없다. verifier의 동전이 매 라운드 새로 독립적으로 던져지면 $i$번째 라운드 성공 사건 $A_i$에 대해 $\Pr[A_i \mid A_1 \cap \cdots \cap A_{i-1}] \le 1/2$이므로, 조건부 확률의 곱으로 전체 성공 확률 $\le 2^{-k}$가 성립한다.
- **왜 동전 결과를 숨겨야 하나?** prover가 동전 결과를 알면 색이 하나뿐이어도 무조건 맞힐 수 있다. 뒤의 QR 프로토콜은 무작위성을 끝까지 숨기는 대신, prover가 첫 메시지 $s$를 먼저 고정한 뒤 verifier가 질문 비트 $b$를 공개하는 순서로 이 문제를 막는다.
- **왜 영지식인가?** claim이 참일 때 prover의 답은 verifier가 방금 던진 동전 결과와 똑같다. verifier는 이미 알던 값을 확인했을 뿐 추가 정보를 얻지 못한다.

**NP 증명에서 interactive proof로 바뀐 것 3가지:** 정적 전달 → 다회 왕복(interaction), 결정적 검증 → 동전 던지기(randomness), 오류 0 → 반복으로 줄이는 건전성 오류(위 예에서 최대 $2^{-k}$, $k=\lambda$이면 negligible).

#### QR 대화형 프로토콜

##### 프로토콜

- $QR = \{(N, y) : N\ge 2,\ y\in\mathbb Z_N^*,\ \exists x\in\mathbb Z_N^*:\ y\equiv x^2\pmod N\}$이고 prover가 제곱근 $x$ 하나를 안다고 하자. prover는 $s = r^2 \bmod N$을 보낸다. $s$와 $sy$의 제곱근을 둘 다 주면 명제가 참임은 납득되지만 $y$의 한 제곱근까지 드러난다. 그래서 둘 중 하나만 주고, 어느 쪽을 받을지는 verifier가 고르게 한다.
- **한 라운드 절차:**
    1. $P$는 곱셈군 $\mathbb{Z}_N^*$에서 $r$을 균등하게 뽑아 $s = r^2 \bmod N$을 보낸다.
    2. $V$는 $s \in \mathbb{Z}_N^*$인지 확인하고, 공정한 무작위 비트 $b \in \{0, 1\}$을 보낸다.
    3. $P$는 $b = 1$이면 $z = r$, $b = 0$이면 $z = rx \bmod N$을 보낸다.
    4. $V$는 $z \in \mathbb{Z}_N^*$인지와 $z^2 \equiv s \cdot y^{1-b} \pmod N$을 검사한다.
- **이 조건이 빠지면 뭐가 망가지는가?**
    - $\mathbb{Z}_N^*$ 범위 검사를 빼면: 0처럼 역원이 없는 값이 허용되어 soundness 유도(역원을 곱해 나누는 단계)가 막히고, 거짓 입력에서도 0을 보내 통과하는 허점이 생긴다.
    - 질문 $b$를 $s$보다 먼저 보내면: 속이려는 prover가 $b$를 보고 그에 맞춰 $s$를 준비할 수 있다($b = 1$이면 $s = r^2$, $b = 0$이면 $s = r^2 y^{-1}$). 반드시 $P$가 $s$ 전송 → $V$가 $b$ 선택 → $P$가 $z$ 응답 순서를 지켜야 한다.

##### Completeness와 soundness

- **Completeness** ($(N, y) \in QR$): prover는 제곱근 $x$를 알고 두 질문 모두에 답할 수 있다. $b = 1$이면 $z = r$이므로 $z^2 = r^2 = s$이고, $b = 0$이면 $z = rx$이므로 $z^2 = r^2 x^2 = sy$이다. 따라서 항상 accept한다.
- **Soundness** ($(N, y) \notin QR$): 같은 첫 메시지 $s$에 대해 두 질문의 유효한 응답 $z_1, z_0 \in \mathbb{Z}_N^*$가 모두 존재한다고 가정하자.

    $$
    z_1^2 \equiv s \pmod N, \qquad z_0^2 \equiv sy \pmod N
    $$

    $z_1 \in \mathbb{Z}_N^*$이므로 역원 $z_1^{-1}$이 존재한다. 이때 $x' = z_0 \cdot z_1^{-1} \bmod N$으로 두면 다음이 성립한다.

    $$
    (x')^2 \equiv z_0^2 (z_1^2)^{-1} \equiv (sy)\, s^{-1} \equiv y \pmod N
    $$

    즉 $y$의 유효한 제곱근 $x'$이 존재하게 되어 $(N, y) \notin QR$이라는 가정에 모순이다. 따라서 어떤 cheating prover라도(무제한 계산이라도) 고정된 $s$에 대해 답할 수 있는 질문은 최대 1개뿐이고, $b$가 그 뒤에 균등하게 선택되므로 성공 확률은 최대 $1/2$이다.

##### 반복과 soundness amplification

- 프로토콜을 독립적으로 100번 반복해 모든 라운드가 성공할 때만 accept하면 거짓 입력의 수락 확률은 최대 $(1/2)^{100}$이다. 이렇게 반복으로 거짓 명제의 수락 확률을 줄이는 기법을 soundness amplification(건전성 증폭)이라 부른다.
- **반복 방식:** 공개 입력 $(N, y)$와 비밀 $x$는 고정하고, 매 라운드 새로운 독립 난수 $r_i \in \mathbb{Z}_N^*$로 $s_i = r_i^2 \bmod N$을 만들며 verifier도 새 독립 비트 $b_i$를 고른다. $k$번 반복하면 전체 사기 확률은 $2^{-k}$ 이하다.
- **왜 같은 $r$을 재사용하면 안 되는가?** 같은 라운드에서 두 답을 모두 주거나, 서로 다른 두 라운드에서 같은 $r$을 재사용해 $b = 1$ ($z_1 = r$)과 $b = 0$ ($z_0 = rx \bmod N$)이 한 번씩 걸리면, $r$이 소거되어 $x = z_0 \cdot z_1^{-1} \bmod N$으로 비밀이 바로 복원된다.
- **왜 하나만 주면 안전한가?** $b = 1$이면 $z = r$은 $\mathbb{Z}_N^*$의 균등 난수다. $b = 0$이면 $z = rx$인데, 고정된 $x \in \mathbb{Z}_N^*$를 곱하는 것은 전단사(bijection)이므로 역시 균등하다. 어느 쪽이든 단독으로는 $x$에 대한 정보를 새지 않는다.

##### 무엇이 이것을 가능하게 했나

1. **가능한 증명이 아주 많다:** prover는 매번 새로운 난수(fresh randomness)로 서로 다른 증명 인스턴스를 만들 수 있다. QR 프로토콜에서는 매 라운드 새 $r$을 고른다.
2. **각 증명을 두 개의 응답으로 나눌 수 있다:** 하나만 봐서는 witness가 드러나지 않지만, 둘 다 답할 수 있다는 능력은 witness가 존재한다는 증거가 된다.
3. **어느 응답을 요구할지는 verifier가 무작위로 고른다:** prover는 challenge를 알기 전에 commit해야 한다. 필요한 지식을 가진 prover는 어느 쪽에도 답할 수 있지만, 한쪽에만 답할 수 있는 cheating prover는 제한된 확률로만 성공한다.

**왜 셋 다 필수인가?**

- 같은 난수로 만든 첫 메시지에 서로 다른 두 질문이 오면 두 응답이 함께 드러날 수 있다. 따라서 라운드마다 새 난수를 고른다.
- 한 응답에서 비밀이 드러나지 않는지는 영지식의 문제다. 같은 첫 메시지에 대한 두 수락 응답에서 witness를 얻을 수 있는지는 특수 건전성의 문제다.
- 3번(무작위 challenge)이 없으면 prover가 어느 쪽을 물을지 미리 알고 그 답에만 맞춰 $s$를 준비할 수 있어 soundness가 깨진다.

#### 6주차 확인 문제

1. QR 프로토콜에서 $(N, y) \notin QR$일 때 1라운드 soundness 오류가 왜 최대 $1/2$인가?

    → 같은 $s$에 대해 두 응답 $z_1, z_0$가 모두 존재하면 $(z_0 \cdot z_1^{-1})^2 \equiv y \pmod N$이 되어 모순이므로 최대 1개 질문만 대비할 수 있고, $V$가 $s$를 받은 뒤 무작위 $b$를 선택하기 때문이다.

2. 왜 매 라운드 새로운 난수 $r$을 뽑아야 하며, 두 응답을 동시에 주면 안 되는가?

    → 같은 $r$(즉 같은 $s$)에 대해 $z_1 = r$과 $z_0 = rx$가 모두 노출되면 $x = z_0 \cdot z_1^{-1} \bmod N$으로 비밀 제곱근이 그대로 추출되어 영지식이 깨지기 때문이다.

</details>

### 7주차. 영지식과 지식 증명

더 자세한 설명은 [15번 글](/posts/ai-security-zero-knowledge-proof-2/)에 있다.

<details><summary>7주차 정리: view와 시뮬레이터, HVZK와 Full ZK, rewinding, 추출기, GI, Σ-protocol</summary>

대화형 증명을 정식으로 정의하고, 검증자의 view와 시뮬레이터로 영지식을 정의한다. 이어서 QR 프로토콜의 시뮬레이터와 추출기, Graph Isomorphism, Σ-protocol과 신원인증을 본다.

#### 대화형 증명의 정식 정의와 Negligible 함수

##### 모델과 정의

- **대화형 증명 모델:** 증명자 $P$와 검증자 $V$는 공통 입력 $x$를 공유하고 메시지 $a_1, q_1, a_2, q_2, \ldots$를 번갈아 주고받은 뒤, 마지막에 $V$가 accept 또는 reject를 출력한다.
- **표기법:** 입력 $x$에 대해 $P$와 상호작용한 뒤 $V$가 내는 출력을 $(P, V)(x)$로 표기한다.
- **Completeness (완전성):** $x \in L$이면 정직한 실행에서 항상 통과한다.

    $$
    \Pr[(P, V)(x) = \text{accept}] = 1
    $$

- **Soundness (건전성):** $x \notin L$이면 모든 속이려는 증명자 $P^*$에 대해 통과 확률이 negligible 이하여야 한다.

    $$
    \Pr[(P^*, V)(x) = \text{accept}] \le \mathrm{negl}(|x|)
    $$

    위 확률은 $V$와 $P^*$의 랜덤 코인에 대해 계산되며, $P^*$는 계산 능력이 무제한(unbounded)이고 프로토콜 규칙을 임의로 어길 수 있다.
- **Negligible 함수 정의:** 모든 양의 다항식 $p$에 대해, 충분히 큰 보안 매개변수 $\lambda$에서 아래 부등식이 성립하면 $\mathrm{negl}(\lambda)$를 negligible이라 한다.

    $$
    \mathrm{negl}(\lambda) < \frac{1}{p(\lambda)}
    $$

- **예시:** $2^{-\lambda}$는 negligible이지만, $1/\lambda^{10}$은 negligible이 아니다. 6주차의 QR 프로토콜을 $k$라운드 반복하면 건전성 오류는 최대 $(1/2)^k$이며, $k = \lambda$로 잡으면 negligible이 된다.

##### 정의에서 놓치기 쉬운 점

- **Completeness는 정직한 실행 기준:** 참인 입력이라도 증명자가 일부러 잘못된 답을 보내면 거절될 수 있으며, 이는 완전성 위반이 아니다.
- **왜 $\forall P^*$인가?** 특정 속임수 하나만 막는 것이 아니라, 계산 능력이 무제한인 증명자가 어떤 전략을 쓰더라도 거짓 입력을 통과시킬 확률이 상한 이하임을 보장해야 하기 때문이다. (여기서 $P^*$의 범위를 효율적인 PPT로 좁히면 8주차의 Argument가 된다.)
- **Negligible vs 단순히 작은 수:**

| 함수 | Negligible 여부 | 이유 |
|---|---|---|
| $2^{-\lambda}$ | 해당 | 어떤 역다항식보다도 결국 더 빨리 작아진다 |
| $\lambda^{-10}$ | 해당 X | 예컨대 $p(\lambda) = \lambda^{11}$을 고르면 $\lambda^{-11}$보다 작아지지 않는다 |
| $2^{-100}$ (고정 상수) | 점근적 의미에서 X | $\lambda$가 커져도 값이 줄어들지 않는다 |

#### "배운 게 없다"를 수학으로 바꾸기 — View

##### What Is Zero Knowledge?

- 직관적으로 영지식이란 참인 명제에 대해 "상호작용 이후에 검증자가 계산할 수 있는 것 = 상호작용 이전에도 이미 계산할 수 있었던 것"을 뜻한다. 즉, $V$는 $x \in L$이라는 사실 외에는 아무것도 얻지 못한다.
- **문제 제기:** 그런데 "지식(knowledge)" 자체는 수학적 대상이 아니므로, "지식을 얻지 못했다"를 어떻게 수학적으로 포착할지가 과제다.

##### The Verifier's View

- 상호작용이 끝난 뒤 검증자가 본 모든 것을 view로 정의한다.

    $$
    \mathrm{view}_V(P, V)(x) = (q_1, a_1, q_2, a_2, \ldots, \text{coins of } V)
    $$

    $P$와 $V$가 모두 확률적으로 동작하므로, view는 고정된 문자열 하나가 아니라 $P$와 $V$의 동전 선택에 의해 결정되는 확률분포(probability distribution)다. 검증자가 프로토콜로부터 "배우는" 어떤 정보든 결국 자신의 view에서 계산해 내야 한다. 따라서 질문은 "이 view에 $x \in L$을 넘어서는 정보가 담겨 있는가?"로 바뀐다.
- **이 조건이 빠지면 뭐가 망가지는가?**
    - **왜 메시지 목록뿐 아니라 '검증자의 난수(coins of $V$)'까지 view에 넣는가?** 메시지들만 따로 떼어 보면 무작위처럼 보이더라도, 검증자는 자신이 쓴 난수(random tape $\rho_V$)를 알고 있고 이를 수신 메시지와 결합해 비밀을 계산할 수 있기 때문이다. 메시지와 난수 사이의 상관관계까지 통째로 비교해야 검증자가 가진 정보 전체를 빠짐없이 포착할 수 있다.
    - **왜 '결과 하나'가 아니라 '확률분포'인가?** 특정 유효 기록 하나만 그럴듯하게 만들어서는 실제 실행과 비교가 안 되며, 실행마다 달라지는 기록 전체의 확률분포를 비교해야 통계적 편향이나 상관관계에서 정보를 캐내는 경우까지 막을 수 있다.

#### Simulation Paradigm · 계산적 구별 불가능성 · HVZK vs Full ZK

##### The Simulation Paradigm

- 핵심 아이디어는 "검증자가 혼자서도 똑같은 view를 만들어낼 수 있었다면, 실제 대화가 새로 알려준 것은 아무것도 없다"는 것이다.
- **Simulator ($Sim$):** witness $w$를 받지 않고 오직 공개 입력 $x$만 받아서, 가짜 대화 기록(fake transcript = simulated view)을 만들어 내는 PPT 알고리즘이다. 만약 시뮬레이터가 만든 view 분포와 실제 대화의 view 분포를 구별할 수 없다면, 대화는 $V$가 혼자 계산할 수 없던 어떤 새 정보도 주지 않았다고 결론 내린다.
- **왜 $Sim$에게 witness $w$를 주면 안 되는가?** 비밀을 넘겨주고 비슷한 기록을 만들게 하면 "비밀 없이도 혼자 가능한 계산"이라는 영지식의 비교 기준 자체가 사라지기 때문이다.

##### Computational Indistinguishability (계산적 구별 불가능성)

- $k$-비트 문자열 위의 두 확률분포 $D_1, D_2$가 있을 때, 샘플 하나를 받아 어느 분포에서 나왔는지 맞히려는 PPT 알고리즘을 Distinguisher ($D$)라 한다. 모든 PPT 구별자 $D$에 대해 두 분포를 구별하는 이득이 negligible이면, 두 분포는 계산적으로 구별 불가능($D_1 \approx_c D_2$)하다고 정의한다.

    $$
    \bigl|\Pr[D(X) = 1 : X \leftarrow D_1] - \Pr[D(X) = 1 : X \leftarrow D_2]\bigr| \le \mathrm{negl}(k)
    $$

    동치 표현은 균등한 $b\in\{1,2\}$를 뽑아 $D_b$의 샘플을 줄 때, 모든 PPT 구별자가 $b$를 맞힐 확률이 최대 $1/2+\mathrm{negl}(k)$라는 것이다.
- **영지식 3단계 강도 비교:**

| 종류 | 실제 view와 시뮬레이션 view의 관계 |
|---|---|
| Perfect ZK | 두 확률분포가 수학적으로 완전히 동일 (뒤의 QR 시뮬레이션이 여기 해당) |
| Statistical ZK | 두 분포의 통계적 거리(statistical distance)가 negligible (계산 능력에 제한이 없는 구별자도 이득이 negligible) |
| Computational ZK | 모든 PPT 구별자의 구별 이득이 negligible |

##### Zero Knowledge 정식 정의

- 먼저 강의에서처럼 정직한 검증자 $V$를 고정한다. PPT 시뮬레이터 $\mathsf{Sim}$ 하나가 존재해 모든 $x\in L$에 대해 다음을 만족하면 **정직한 검증자에 대한 계산적 영지식**(HVZK)이다. Full ZK에서는 아래와 같이 검증자의 범위를 넓힌다.

    $$
    \mathrm{view}_V(P, V)[x] \approx_c Sim(x, 1^\lambda)
    $$

    **완전성**(Completeness), **건전성**(Soundness), **영지식성**(Zero Knowledge)을 모두 만족하는 대화형 증명을 영지식 대화형 증명(Zero-Knowledge Interactive Proof)이라 부른다. 영지식성을 설명할 때는 정직한 검증자만 다루는지, 모든 PPT 검증자를 다루는지도 명시한다.
- **필수 비고 2가지 (Remarks):**
    1. **ZK는 오직 $x \in L$ (참인 명제)에 대해서만 요구한다:** 거짓 명제에는 보호할 비밀 witness 자체가 없기 때문이다. (거짓 입력 거부는 Soundness의 몫이다.)
    2. **$Sim$은 기댓값 다항시간(expected polynomial time)을 허용한다:** 뒤에서 나올 Rewinding 시뮬레이터가 확률적 반복으로 평균 2회 만에 끝나기 때문에, 최악의 경우(strict poly-time)가 아니라 기댓값 기준을 허용해 둔 것이다.
- **참고:** 입력 $1^\lambda$는 보안 매개변수 $\lambda$를 단항(unary)으로 적어 시뮬레이터가 $\lambda$에 대한 다항시간 안에 동작하도록 맞추는 표기다.

##### What If the Verifier Is Not Honest? (HVZK vs Full ZK)

- 위의 정의는 검증자 $V$가 프로토콜 규칙(공정한 동전 던지기)을 정직하게 따른다고 가정한다. 하지만 악의적인 검증자 $V^*$는 정보를 빼내기 위해 이전 메시지에 맞춰 편향된 질문을 던질 수 있다.
- **Honest-Verifier ZK (HVZK):** 정직한 $V$에 대해서만 시뮬레이터가 존재한다.

    $$
    \exists\, \text{PPT } Sim \;\; \forall x \in L,\quad \mathrm{view}_V(P, V)[x] \approx Sim(x, 1^\lambda)
    $$

- **(Full) Zero Knowledge:** 임의의 PPT 악의적 검증자 $V^*$마다 대응하는 시뮬레이터가 존재한다.

    $$
    \forall\, \text{PPT } V^* \;\; \exists\, \text{PPT } Sim_{V^*} \;\; \forall x \in L,\quad \mathrm{view}_{V^*}(P, V^*)[x] \approx Sim_{V^*}(x, 1^\lambda)
    $$

    Full ZK가 우리가 실제로 원하는 보안 성질이며, HVZK는 보통 먼저 확인하는 쉬운 첫 단계다.
- **양화사 순서:** Full ZK는 모든 검증자에 대해 단 하나의 만능 시뮬레이터를 강요하는 것이 아니라 $\forall\, \text{PPT } V^* \; \exists\, Sim_{V^*}$ 순서다. 즉, 시뮬레이터는 상대할 $V^*$의 코드(또는 블랙박스)에 의존해서 만들어질 수 있다.

#### 7주차 확인 문제: 정의와 시뮬레이션

1. $1/\lambda^{10}$이나 $2^{-100}$이 negligible이 아닌 이유는?

    → 모든 역다항식 $1/p(\lambda)$보다 결국 작아져야 하는데, $1/\lambda^{10}$은 $1/\lambda^{11}$보다 작아지지 않고 고정 상수 $2^{-100}$은 $\lambda$가 커져도 줄어들지 않기 때문이다.

2. View에 메시지뿐 아니라 검증자의 난수(random tape)까지 포함하고, 단일 기록이 아니라 '확률분포'를 비교하는 이유는?

    → 검증자가 자신의 난수와 메시지를 결합해 계산할 수 있으므로 상관관계까지 담아야 하고, 유효한 기록 하나를 만드는 것만으로는 실제 분포를 재현했다고 할 수 없기 때문이다.

3. ZK 정의에서 참인 명제($x \in L$)만 다루는 이유와, 시뮬레이터에 기댓값 다항시간을 허용하는 이유는?

    → 거짓 명제에는 보호할 witness가 없기 때문이며, 악의적 검증자용 rewinding 시뮬레이터의 실행 시간이 기댓값 다항시간이기 때문이다.

#### 정직한 검증자 시뮬레이터와 Perfect HVZK 증명

$b = 1$이면 $z = r$, $b = 0$이면 $z = rx \bmod N$이고, 검증식은 $z^2 \equiv s \cdot y^{1-b} \pmod N$이다. 자료에 따라 0과 1의 역할을 반대로 쓰기도 한다.

##### QR 프로토콜의 View와 목표

- 한 라운드에서 정직한 검증자 $V$의 난수는 공정한 동전 비트 $b$이고, 대화 기록(transcript)은 $(s, b, z)$다. 목표는 비밀 제곱근 $x$를 전혀 모르는 상태에서 공개 입력 $(N, y)$만 받아, 실제 view와 정확히 같은 분포의 $(s, b, z)$를 출력하는 PPT 시뮬레이터 $Sim(N, y)$를 만드는 것이다.

##### 실제 대화 기록(Real Transcript)의 분포 분석

실제 정직한 실행에서 $(s, b, z)$의 분포를 분해하면 다음과 같다.

1. $b$는 $\{0, 1\}$에서 균등하게 뽑힌다.
2. $b$가 무엇이든 $z$는 곱셈군 $\mathbb{Z}_N^*$에서 균등하며 $b$와 독립이다.
    - $b = 1$일 때: $z = r$이므로 당연히 $\mathbb{Z}_N^*$에서 균등하다.
    - $b = 0$일 때: $z = rx \bmod N$이다. 고정된 원소 $x \in \mathbb{Z}_N^*$를 곱하는 연산은 역원 $x^{-1}$이 존재하는 전단사(bijection)이므로, 균등한 $r$에 $x$를 곱한 $rx$ 역시 $\mathbb{Z}_N^*$에서 완전히 균등하다 (원타임 패드처럼 $r$이 $x$를 완전히 가림).
3. $(b, z)$가 정해지면 $s$는 아래 식으로 결정적으로(deterministic) 고정된다.
    - $b = 1 \implies s = z^2 \bmod N$
    - $b = 0 \implies s = r^2 = (rx)^2 / x^2 = z^2 / y \bmod N$

$$
\text{Real View} = (z^2 y^{b-1} \bmod N,\; b,\; z), \qquad b \leftarrow \{0, 1\},\; z \leftarrow \mathbb{Z}_N^* \;\;(\text{독립·균등})
$$

- **이 조건이 빠지면 뭐가 망가지는가?** "fix × uniform = uniform"은 반드시 $x$가 역원이 존재하는 단위군 $\mathbb{Z}_N^*$의 원소일 때만 성립한다. 일반 나머지 집합 $\mathbb{Z}_N$에서 0이나 $\gcd(x, N) > 1$인 원소를 곱하면 값이 뭉개져 전단사가 깨지고 균등 분포가 무너진다.

##### 정직한 검증자용 시뮬레이터와 Perfect HVZK 증명

- $Sim(N, y)$는 프로토콜과 반대 순서로 값을 생성한다.
    1. 무작위 비트 $b \leftarrow \{0, 1\}$을 균등하게 고른다.
    2. $z \leftarrow \mathbb{Z}_N^*$를 균등하게 고른다.
    3. $s = z^2 y^{b-1} \bmod N$ (즉 $z^2 / y^{1-b} \bmod N$)을 계산하고 $(s, b, z)$를 출력한다.
- **핵심 포인트:** $Sim$은 비밀 제곱근 $x$를 전혀 쓰지 않으며, 공개된 $y$의 모듈러 역원 $y^{-1} \bmod N$만 계산하면 된다. 확장 유클리드 알고리즘으로 역원은 다항시간에 쉽게 구할 수 있으므로, 역원 계산(쉬움)과 제곱근 찾기(어려움)를 분명히 구분해야 한다.
- **Perfect HVZK 증명:**
    - 실제 실행과 시뮬레이션 모두 $(b, z)$가 완전히 동일한 균등·독립 분포를 따르고, $s$ 역시 $(b, z)$에 대한 동일한 결정적 함수 $z^2 y^{b-1} \bmod N$이다.
    - 따라서 계산적 구별 불가능성($\approx_c$)보다 훨씬 강한, 두 확률분포가 수학적으로 완전히 일치하는 Perfect HVZK가 성립한다.
    - $k$라운드 전체 기록은 $Sim$을 독립적으로 $k$번 실행해 이어 붙이면 된다.

#### 시뮬레이터가 Soundness를 깨뜨리지 않는 이유와 비전달성

##### Wait — Doesn't the Simulator Break Soundness?

시뮬레이터 $Sim$이 비밀 $x$ 없이도 검증을 통과하는 대화 기록을 만들어 낸다면, 사기 증명자 $P^*$도 똑같이 통과할 수 있지 않을까 하는 의문이 든다. 결정적 차이는 메시지 생성 순서(Order of Messages)에 있다.

| 구분 | 실제 대화 (온라인) | 시뮬레이터 (오프라인) |
|---|---|---|
| 생성 순서 | $s \to b \to z$ 순서 강제 | $b, z$를 먼저 정하고 $s$를 역산 |
| 질문 통제 | 검증자의 미래 질문 $b$를 모른 채 $s$를 먼저 고정 | 출력할 기록의 질문 $b$를 직접 선택 |
| 결과 | 거짓 입력이면 최대 1개 질문만 대비 가능 (성공률 $\le 1/2$) | 누구와도 상호작용하지 않고 기록만 작성 |

- **부수 효과 — 비전달성 (Non-transferability):**
    - 완성된 대화 기록 $(s, b, z)$를 제3자에게 보여 줘도 "실제로 비밀을 아는 사람과 대화했다"는 증거가 되지 못한다. 제3자 역시 시뮬레이터로 똑같은 기록을 혼자 만들 수 있기 때문이다.
    - 오직 적절한 시점에 $b$를 직접 무작위로 선택한 검증자만 증명자의 주장을 납득할 수 있다. (대화형 ZK에서는 이를 '부인 가능성(deniability)'이라는 장점으로 보지만, 8주차의 SNARK에서는 반대로 누구나 검증 가능한 공개 검증성(public verifiability)을 목표로 삼는다.)

#### 악의적 검증자 $V^*$와 Rewinding 시뮬레이터 · 다중 라운드

##### 악의적 검증자 $V^*$와 Rewinding 알고리즘

- **문제 제기:** 악의적 검증자 $V^*$는 공정한 동전을 던지지 않고, 증명자의 첫 메시지 $s$와 자신의 난수 테이프 $\rho$를 입력받아 편향된 질문 $b^* = V^*(N, y, s; \rho)$를 고를 수 있다. 앞서 만든 HVZK 시뮬레이터는 $b$를 임의로 먼저 뽑으므로, 실제 $V^*$가 내놓는 질문 $b^*$와 다르면 유효한 view가 되지 못한다.
- **핵심 아이디어 — 추측하고 틀리면 되감기(Guess & Rewind):** $Sim^*$는 $V^*$를 블랙박스(black-box) 프로그램처럼 실행할 수 있으므로, 난수 테이프 $\rho$를 고정한 채 질문을 추측해 보고 틀리면 이전 상태로 되감아(rewind) 다시 시도한다.
- **$Sim^*(N, y)$ 알고리즘:**
    1. $V^*$가 사용할 난수 테이프 $\rho$를 하나 무작위로 뽑아 고정한다.
    2. 추측 비트 $b \leftarrow \{0, 1\}$을 균등하게 고른다.
    3. $z \leftarrow \mathbb{Z}_N^*$를 균등하게 뽑아 $s = z^2 y^{b-1} \bmod N$을 계산한다.
    4. $V^*$에게 $(N, y, s)$와 고정된 $\rho$를 입력해 실제 질문 $b^* = V^*(N, y, s; \rho)$를 받는다.
    5. $b^* = b$이면 $(s, b, z, \rho)$를 출력하고 종료한다. 다르면 모두 버리고 같은 $\rho$를 유지한 채 2단계로 되감아(rewind) 새 $b, z$로 다시 시도한다.
- **이 조건이 빠지면 뭐가 망가지는가?**
    - **되감을 때 $\rho$를 고정하지 않으면:** $\rho$를 매번 새로 뽑을 경우 일반적으로는 특정 난수 테이프에서 더 빨리 성공하는 편향이 생길 수 있고, 같은 검증자 실행을 되감는 의미가 깨진다. (QR에서는 어떤 $\rho$에서든 성공률이 정확히 $1/2$이라 이 편향은 실제로 생기지 않는다.)
    - **실제 통신의 시간 역행이 아니다:** Rewinding은 실제 프로토콜 중 상대에게 시간을 되돌려 달라는 기능이 아니라, 보안 증명 속에서 시뮬레이터가 $V^*$ 프로그램을 실행하고 상태를 복원하는 사고 실험이다.

##### Rewinding 시뮬레이터가 정확히 작동하는 이유

핵심 사실은 첫 메시지 $s$가 추측 비트 $b$에 대해 아무 정보도 드러내지 않는다는 점이다. 참인 입력($y \in QR_N$)에서 각 경우의 $s$ 분포를 확인해 보면 다음과 같다.

- **$b = 1$일 때:** $s = z^2 \bmod N$은 이차잉여 집합 $QR_N$ 위에서 균등 분포다.
- **$b = 0$일 때:** $s = z^2 y^{-1} \bmod N$이다. 참인 입력이므로 $y \in QR_N$이고, 그 역원 $y^{-1}$ 역시 $QR_N$의 원소다. $QR_N$에서 고정된 원소 $y^{-1}$을 곱하는 연산은 $QR_N$ 위의 전단사(bijection)이므로, $s$는 여전히 $QR_N$ 위에서 완전히 동일한 균등 분포를 따른다.

여기서 결론이 3단계로 유도된다.

1. $b = 0$이든 $b = 1$이든 $V^*$가 받는 $s$의 분포가 수학적으로 완벽히 같으므로, $V^*$는 $s$를 아무리 분석해도 시뮬레이터의 추측 $b$를 알아낼 수 없다.
2. 따라서 $V^*$가 $s$와 $\rho$로 어떤 전략을 쓰든(심지어 항상 $b^* = 0$만 출력하더라도), $b^*$는 공정한 추측 $b$와 독립이므로 매 시도 성공 확률은 정확히 $\Pr[b^* = b] = 1/2$이다. (성공률 $1/2$은 검증자가 공정해서가 아니라 시뮬레이터의 추측이 공정하고 $s$가 이를 완전히 숨기기 때문에 나온다.)
3. 성공 확률이 $1/2$인 독립 시행의 기댓값은 정확히 2회다 (정의에서 시뮬레이터에 기대 다항시간을 허용한 이유). 성공한 조건부에서 $(s, b, z, \rho)$의 분포는 실제 실행과 완벽히 일치하므로, QR 프로토콜은 임의의 검증자에 대해 Perfect Zero Knowledge (Full ZK)다.

##### 다중 라운드: 순차 반복 · 엄격한 다항시간 · 병렬 반복

- **순차 반복 (Sequential repetition):** $k$개 라운드를 차례대로 수행하면, 한 라운드씩 시뮬레이션하되 현재 라운드 시작 시점의 $V^*$ 내부 상태와 과거 기록을 유지한 채 그 라운드 안에서만 되감으면 된다. 전체 기대 시도 횟수는 $2k$회(기대 다항시간)다.
- **기대 다항시간 → 엄격한 다항시간(Strict poly-time):** 라운드마다 최대 $\lambda$번만 시도하고, 모두 실패하면 실패 표식 $\bot$을 출력하고 중단한다. 한 라운드에서 $\lambda$번 연속 실패할 확률은 $2^{-\lambda}$이므로, 합집합 상계(union bound)에 의해 전체 실패 확률은 $\Pr[\bot] \le k \cdot 2^{-\lambda}$다. $k$가 $\lambda$의 다항식으로 제한되면 이 상한은 negligible이다. 대신 아주 작은 확률로 $\bot$이 출력되어 실제 분포와 미세한 차이가 생기므로, Perfect ZK에서 Statistical ZK로 바뀐다.
- **병렬 반복 (Parallel repetition)에서 단순 추측이 안 통하는 이유:** $k$라운드를 동시에 병렬로 보내면 $V^*$가 $(s_1, \ldots, s_k)$를 한꺼번에 보고 $k$개의 질문 비트를 동시에 고른다. 시뮬레이터가 $k$개 비트를 한 번에 다 맞힐 확률은 $2^{-k}$로 줄어들어 기대 시도 횟수가 $2^k$(지수 시간)로 폭발한다. 따라서 병렬 반복의 ZK 증명은 단순 되감기가 아닌 별도의 논증이 필요하다.

#### 7주차 확인 문제: 시뮬레이터와 rewinding

1. 시뮬레이터가 $x$ 없이도 수락되는 기록을 만드는데 왜 Soundness가 깨지지 않는가?

    → 실제 증명자는 $s$를 먼저 보낸 뒤 사후에 $b$를 받지만, 시뮬레이터는 오프라인에서 $b, z$를 먼저 정하고 $s$를 역산하기 때문이다(메시지 순서의 차이). 같은 이유로 대화 기록은 제3자에게 전달해도 증명이 되지 않는 non-transferable 성질을 갖는다.

2. 악의적 검증자 $V^*$가 $s$를 보고 편향된 질문 $b^* = V^*(s; \rho)$를 골라도 매 시도 성공 확률이 정확히 $1/2$인 이유는?

    → 참인 입력($y \in QR_N$)에서 $b = 1$이면 $s = z^2$, $b = 0$이면 $s = z^2 y^{-1}$이며, 이차잉여 $y^{-1}$을 곱하는 연산은 $QR_N$ 위의 전단사이므로 두 경우 모두 $s$가 $QR_N$에서 동일한 균등 분포를 따른다. 따라서 $s$가 추측 $b$를 전혀 드러내지 않아 $b^*$와 $b$가 독립이 되고 $\Pr[b^* = b] = 1/2$이 성립한다.

3. 순차 $k$회 시뮬레이션에서 라운드당 시도 횟수를 $\lambda$로 제한하면 무엇이 얻어지고 무엇이 바뀌는가? 또 병렬 반복은 왜 단순 추측이 안 되는가?

    → 시도 제한을 두면 기대 다항시간 대신 엄격한 다항시간을 얻지만, $k$가 $\lambda$의 다항식일 때 최대 $k \cdot 2^{-\lambda}$의 negligible 확률로 실패($\bot$)가 발생해 Perfect ZK가 Statistical ZK로 바뀐다. 병렬 반복에서는 $k$개 질문을 한 번에 맞혀야 해 성공 확률이 $2^{-k}$가 되어 기대 시간이 지수적으로 폭발하기 때문이다.

#### Proof of Knowledge · Rewinding Extractor · Simulator vs. Extractor

##### Proof of Knowledge (POK)의 직관과 정의

- **문제 제기:** QR 프로토콜을 본 검증자는 "$y$가 이차잉여다"라는 사실(membership)을 넘어, 증명자가 실제로 제곱근 $x$를 알고 있다(knowledge)는 더 강한 인상을 받는다.
    - Membership 주장: "$y = x^2 \bmod N$인 $x$가 존재한다."
    - Knowledge 주장: "나는 $y = x^2 \bmod N$인 $x$를 안다."
- **우회 정의의 직관:** 기계가 무언가를 "안다"는 것은 철학적으로 정의하기 어려우므로, "증명자 $P^*$로부터 witness $w$를 효율적으로 추출(extract)할 수 있다면 $P^*$가 그것을 알고 있는 것"으로 정의한다.
- **정식 정의:** 관계 $R$에 대한 지식 증명(Proof of Knowledge, PoK)에서는 지식 추출기(knowledge extractor) $E$가 존재해, 모든 증명자 $P^*$와 공개 입력 $u$에 대해 다음이 성립한다. $P^*$의 수락 확률 $p$가 지식 오류 $\kappa$를 무시할 수 없는 차이로 넘으면 $E^{P^*}(u)$는 $R(u,w)=1$인 witness $w$를 기대 다항시간에 출력한다. 추출기는 $P^*$를 블랙박스(black-box)로 실행하고 되감을 수 있다. QR에서는 $u=(N,y)$이고 $w$는 $y$의 제곱근 하나다.
- **건전성 오류**(soundness error)와 **지식 오류**(knowledge error)는 서로 다른 질문에 답한다. 건전성 오류는 거짓 명제를 받아들일 확률의 상한이다. 지식 오류 $\kappa$는 수락 확률이 이 값을 무시할 수 없는 차이로 넘을 때 효율적인 추출을 요구하는 기준이다. 명제가 참이어도 특정 증명자가 witness를 아는지는 따로 따져야 한다.
- **QR 한 라운드에서는 두 값이 모두 $1/2$이다.** 강의의 지식 증명 정의에서 말한 soundness error가 여기서는 지식 추출의 기준과 일치한다. 질문 하나를 미리 찍어도 절반은 통과할 수 있으므로 한 번의 수락만으로 지식을 결론 내릴 수 없다. 아래에서는 수락 확률을 $p$, 기준을 넘는 차이를 $\varepsilon=p-1/2$로 쓴다.

##### Rewinding 기법과 QR 프로토콜의 Extractor

- **아이디어:** 실제 실행에서 검증자는 한 라운드에 질문 하나만 던지지만, 추출기 $E$는 $P^*$를 프로그램처럼 통제해 같은 첫 메시지 $s$에 대해 두 질문의 응답을 모두 받아낸다 (보안 증명 속 사고 실험).
- **QR 추출기 $E^{P^*}(N, y)$ 알고리즘:**
    1. $P^*$의 random tape를 고정해 실행하고 첫 메시지 $s$를 받는다.
    2. 질문 $b = 1$을 보내 응답 $z_1$을 받는다 (통과 시 $z_1^2 \equiv s \pmod N$).
    3. $s$를 보낸 직후의 상태로 $P^*$를 되감기(rewind)한다.
    4. 질문 $b = 0$을 보내 응답 $z_0$을 받는다 (통과 시 $z_0^2 \equiv sy \pmod N$).
    5. 두 응답이 모두 유효하면 $x' = z_0 \cdot z_1^{-1} \bmod N$을 계산해 출력한다.
- **검산:**

    $$
    (x')^2 \equiv (z_0 \cdot z_1^{-1})^2 \equiv (sy) \cdot s^{-1} \equiv y \pmod N
    $$

- **참고:** $N=pq$에서 $p,q$가 서로 다른 홀수 소수이고 $y$가 단위군의 이차잉여이면 $y$는 4개의 제곱근을 갖는다. 추출된 $x'$가 원래 증명자가 갖고 있던 $x$와 다를 수 있지만, 여전히 $y$의 유효한 제곱근(witness)이다.
- **이 조건이 빠지면 뭐가 망가지는가?** 같은 첫 메시지 $s$가 아니면 두 응답에서 $s_1 \neq s_2$가 되어 나누었을 때 $s$가 소거되지 않으므로 제곱근을 추출할 수 없다. 반드시 같은 random tape로 실행해 같은 $s$ 직후로 되감아야 한다.

##### 추출이 작동하는 이유 — Special Soundness와 정량적 유도

- **Special Soundness:** 같은 첫 메시지 $s$에 대한 서로 다른 두 질문의 수락 기록 $(s, 1, z_1)$과 $(s, 0, z_0)$만 있으면 다항시간에 witness를 계산할 수 있는 성질이다. 한 번의 수락과 두 질문에 모두 답할 수 있는 능력은 구별해야 한다.
- **정량적 유도 (1라운드 성공률이 $1/2 + \varepsilon$일 때):**
    - $P^*$의 random tape를 하나 고정하면, $P^*$가 두 질문($b = 0, 1$) 중 올바르게 답하는 개수는 0, 1, 2개 중 하나다. 각각의 tape 비율을 $q_0, q_1, q_2$라 하자 ($q_0 + q_1 + q_2 = 1$).
    - 검증자가 $b$를 균등하게 고르므로 전체 수락 확률은 $\frac{1}{2} q_1 + q_2 = \frac{1}{2} + \varepsilon$이다.
    - 여기서 $q_1 \le 1 - q_2$를 대입하면 다음을 얻는다.

        $$
        \tfrac{1}{2}(1 - q_2) + q_2 = \tfrac{1}{2} + \tfrac{1}{2} q_2 \ge \tfrac{1}{2} + \varepsilon \;\implies\; q_2 \ge 2\varepsilon
        $$

    - 즉, 전체 random tape 중 최소 $2\varepsilon$ 비율의 "좋은 tape"에서는 $P^*$가 두 질문 모두에 올바르게 답한다.
    - 따라서 $E$가 매번 새로운 random tape를 뽑아 두 질문을 시험하면, 기하분포의 기댓값에 의해 기대 시도 횟수는 $1/q_2\le 1/(2\varepsilon)$이다. 두 수락 응답으로 witness를 계산한다.
    - $k$라운드 확장: 성공률이 $2^{-k}$를 눈에 띄게 넘으면 같은 취지로 추출이 가능하지만, 여러 라운드의 추출은 대화의 분기(트리) 구조를 다뤄야 하므로 1라운드 식에 숫자만 단순 치환하는 것과는 구별해야 한다.

##### Simulator vs. Extractor

둘 다 Rewinding(되감기)을 사용하지만, 대상과 목적이 완전히 반대다.

| 구분 | Simulator (ZK) | Extractor (POK) |
|---|---|---|
| 되감는 대상 | 악의적 검증자 $V^*$ | 증명자 $P^*$ |
| 증명 목표 | $V^*$가 추가 정보를 배우지 못함 | $P^*$가 실제로 witness $w$를 알고 있음 |
| 초기 witness 보유 | 없음 (입력으로 받지 않음) | 없음 (입력으로 받지 않고, 출력으로 계산) |
| 최종 출력 | 실제와 같은 분포의 view | 유효한 witness $w$ |
| QR에서의 핵심 트릭 | 질문 $b$를 먼저 정하고 $s$를 역산 | 같은 $s$에 대해 두 응답 $z_1, z_0$를 모두 확보 |

- **왜 모순이 아닌가?** $Sim$은 자신이 미리 고른 단 하나의 질문에 맞춰 $s$를 역산할 뿐, 하나의 $s$에 대해 두 질문 모두에 답하지 못한다. 반면 $E$는 같은 $s$에 대한 두 응답을 확보하며, 그 두 응답으로부터 유효한 witness를 계산할 수 있다. 또한 실제 프로토콜 실행에서는 누구도 상대를 되감을 수 없으며, 둘 다 오직 보안 증명 속에서만 쓰는 도구다. (단, 실제 구현에서 증명자가 같은 난수로 $s$를 재사용해 두 응답을 내놓으면 witness가 바로 유출된다.)

#### Example 2 — Graph Isomorphism (GI) ZKPOK

##### 그래프 동형 문제와 프로토콜 설계

- **문제 정의:** 두 그래프 $G_0 = (V, E_0)$와 $G_1 = (V, E_1)$에 대해 모든 정점 쌍 $(i, j)$가 $(i, j) \in E_0 \iff (\sigma(i), \sigma(j)) \in E_1$을 만족하는 정점 순열(permutation) $\sigma$가 존재하면 두 그래프는 동형(isomorphic)이며 $\sigma(G_0) = G_1$로 쓴다. Witness는 동형사상 $\sigma$다.
- **핵심 아이디어:** $G_0$의 정점 이름을 무작위로 섞은 새 그래프 $H$를 만들고, 검증자가 $b = 0$을 고르면 $G_0 \to H$ 대응을, $b = 1$을 고르면 $G_1 \to H$ 대응을 보여 준다. 둘 다 보여 줄 수 있다면 합성해서 $G_0 \to G_1$ 동형사상을 얻을 수 있지만, 하나만 보여 주면 $H$가 매번 새로 섞인 그래프이므로 $\sigma$가 드러나지 않는다.
- **한 라운드 절차 ($k$회 독립 반복):**
    1. **Commit:** $P$가 정점의 균등 무작위 순열 $\gamma$를 골라 $H = \gamma(G_0)$를 보낸다.
    2. **Challenge:** $V$가 공정한 동전 비트 $b \leftarrow \{0, 1\}$을 보낸다.
    3. **Response:** $P$는 $b = 0$이면 $\tau = \gamma$ ($G_0 \to H$), $b = 1$이면 $\tau = \gamma \circ \sigma^{-1}$ ($G_1 \to H$)를 보낸다.
    4. **Verify:** $V$는 $\tau$가 유효한 정점 순열인지와 $\tau(G_b) = H$인지 검사한다.
- **합성 순서 주의 ($b = 1$ 검산):** 함수 합성은 오른쪽부터 적용되므로 $\sigma^{-1}$이 먼저 $G_1$을 $G_0$으로 되돌리고, 그다음 $\gamma$가 $G_0$을 $H$로 보낸다.

    $$
    \tau(G_1) = (\gamma \circ \sigma^{-1})(G_1) = \gamma(\sigma^{-1}(G_1)) = \gamma(G_0) = H
    $$

    (순서를 거꾸로 $\sigma^{-1} \circ \gamma$로 쓰면 프로토콜이 깨진다.)

##### GI 프로토콜의 4가지 성질 (QR과 완전히 대칭)

- **Completeness:** 정직한 $P$는 $\sigma$를 알므로 $b = 0, 1$ 모두 통과한다.
- **Soundness:** 만약 $G_0 \not\cong G_1$이면, $P^*$가 보낸 $H$는 $G_0, G_1$ 중 최대 하나와만 동형일 수 있다. 라운드당 적발 확률 $\ge 1/2$이므로 $k$라운드 반복 시 사기 확률 $\le (1/2)^k$다.
- **Perfect Zero Knowledge:**
    - **HVZK:** $b = 0$이든 $b = 1$이든 (순열군에서 고정 순열 $\sigma^{-1}$을 합성하는 것은 전단사이므로) $\tau$는 균등 무작위 순열이고 $H = \tau(G_b)$다. 따라서 시뮬레이터가 $b$와 무작위 순열 $\tau$를 먼저 뽑고 $H=\tau(G_b)$로 두고 $(H,b,\tau)$를 출력하면 분포가 완전히 일치한다.
    - **Full ZK (악의적 $V^*$):** 참인 입력($G_0 \cong G_1$)에서 $G_0$와 $G_1$에 무작위 순열을 적용한 그래프 분포는 완벽히 동일하므로 $H$는 추측 비트 $b$와 독립이다. 따라서 QR과 똑같이 되감기 시뮬레이터가 라운드당 기대 2회 만에 성공한다.
- **Proof of Knowledge (Extractor):**
    1. $P^*$를 실행해 $H$를 받는다.
    2. $b = 0$을 보내 $\tau_0(G_0) = H$인 $\tau_0$를 받는다.
    3. 되감기 후 $b = 1$을 보내 $\tau_1(G_1) = H$인 $\tau_1$을 받는다.
    4. $\sigma' = \tau_1^{-1} \circ \tau_0$를 출력한다. 검산: $\sigma'(G_0) = \tau_1^{-1}(\tau_0(G_0)) = \tau_1^{-1}(H) = G_1$. 따라서 GI 프로토콜은 ZKPOK다.

#### Unbounded Prover와 Argument · Σ-protocol · ZK 신원인증

##### Unbounded Prover에게 POK는 의미가 있는가?

- 계산 능력이 무제한(unbounded)인 증명자는 참인 NP 명제에서 다항식 길이의 witness 후보를 전부 brute force로 탐색해 언제든 $w$를 찾아낼 수 있으므로, "witness를 안다"는 개념이 자명(trivial)해진다.
- **결론:** POK는 증명자가 계산적으로 제한된(PPT) 존재일 때 비로소 실질적 의미를 갖는다. 거짓 증명을 막아야 하는 상대를 무제한 $P^*$가 아닌 PPT 증명자로 제한한 시스템을 Argument라 부르며, 이것이 다음 주 주제인 SNARK = Succinct Non-interactive ARgument of Knowledge로 이어진다.

##### 공통 구조: Σ-protocol

| 구성 요소 | QR 프로토콜 | GI 프로토콜 |
|---|---|---|
| Witness | $x$ ($x^2 \equiv y \bmod N$) | $\sigma$ ($\sigma(G_0) = G_1$) |
| 1st message (Commit) | $s = r^2 \bmod N$ | $H = \gamma(G_0)$ |
| Challenge (Public-coin) | $b \in \{0, 1\}$ | $b \in \{0, 1\}$ |
| Response | $r$ 또는 $rx \bmod N$ | $\gamma$ 또는 $\gamma \circ \sigma^{-1}$ |
| 난수의 은닉 역할 | $r$이 $x$를 가림 (mask) | $\gamma$가 $\sigma$를 가림 (mask) |
| Extraction (Special Soundness) | $x' = z_0 \cdot z_1^{-1} \bmod N$ | $\sigma' = \tau_1^{-1} \circ \tau_0$ |

- **Σ-protocol 정의 및 주의점:** Commit → Public-coin Challenge → Response의 3단계 형식에 더해 Completeness · Special Soundness · Special HVZK를 모두 만족해야 Σ-protocol이라 부른다. 단순히 메시지를 3번 주고받는다고 모두 Σ-protocol이 아니며, 첫 메시지를 관습적으로 commit이라 부른다고 해서 별도의 commitment scheme이 갖는 모든 보안 성질이 자동으로 보장되는 것도 아니다. Schnorr 신원인증 및 전자서명 등 실용 암호 프로토콜의 핵심 토대가 된다.

##### 첫 번째 응용: ZK 신원인증 (Identification, Fiat-Shamir 86)

- **기존 비밀번호 인증의 한계:** Alice가 서버(Bob)에게 비밀번호를 직접 전송하면, ① 네트워크 도청자가 비밀번호를 훔칠 수 있고, ② 서버가 해킹당하거나 서버 자체가 악의적일 때 공격자가 나중에 Alice를 사칭(impersonate)할 수 있다.
- **ZK 신원인증 설계 (QR ZKPOK 활용):**
    - **Setup:** $N = pq$에서 Alice가 무작위 비밀 $x$를 뽑고, 공개키 $y = x^2 \bmod N$만 등록한다.
    - **Login:** Alice가 QR ZKPOK를 실행해 "$y$의 제곱근을 알고 있다"를 증명한다.

| 비교 항목 | Password 인증 | ZK Identification |
|---|---|---|
| 서버(Bob)가 저장하는 값 | 비밀번호 (또는 그 해시) | 공개키 $y$만 저장 |
| 수동 도청자가 보는 것 | 평문 전송 시 비밀번호 | 공개 입력으로 시뮬레이션할 수 있는 기록 |
| 등록 정보만 유출된 경우 | 평문 저장 시 비밀번호가 유출됨 | 공개값 $y$만으로는 추가 비밀이 드러나지 않음 |

- **왜 두 성질(ZK + POK)이 모두 필수인가?**
    1. **영지식**은 검증자가 보는 대화 기록을 비밀 없이도 모사할 수 있음을 보장한다. 공개 입력과 기록을 보는 것만으로는 비밀에 관한 추가 정보를 얻지 못한다.
    2. **지식 증명**은 지식 오류를 눈에 띄게 넘는 성공률을 보이는 증명자에게서 유효한 witness를 추출할 수 있음을 보장한다. $k$번 반복한 QR에서 지식 오류는 $2^{-k}$이다. 인증의 안전성을 설명하려면 공개 입력만으로 witness를 구하기 어렵다는 가정도 필요하다.

#### 7주차 확인 문제: 지식 증명과 Σ-protocol

1. QR 프로토콜에서 증명자의 1라운드 성공률이 $1/2+\varepsilon$이고 $\varepsilon>0$일 때, 왜 추출기의 기대 시도 횟수는 $1/(2\varepsilon)$ 이하인가? 왜 같은 $s$에 대한 두 응답이 필요한가?

    → 각 random tape에서 $P^*$가 맞히는 질문 수는 0, 1, 2개이며, 두 질문을 다 맞히는 tape 비율 $q_2$에 대해 $\frac{1}{2}(1 - q_2) + q_2 \ge \frac{1}{2} + \varepsilon$이므로 $q_2 \ge 2\varepsilon$이다. 새 tape를 뽑아 두 질문을 시험하면 평균 $1/q_2\le 1/(2\varepsilon)$회 만에 같은 $s$에 대한 두 수락 응답 $(s, 1, z_1)$, $(s, 0, z_0)$을 얻고, Special Soundness로 $x' = z_0 \cdot z_1^{-1} \bmod N$을 계산한다. 만약 첫 메시지 $s$가 다르면 $s$가 소거되지 않아 제곱근을 추출할 수 없다.

2. Simulator와 Extractor는 둘 다 Rewinding을 쓰는데 왜 모순되지 않으며, 역할이 어떻게 다른가?

    → Simulator는 악의적 검증자 $V^*$를 되감아 질문 $b$를 먼저 정하고 $s$를 역산해 witness 없이 view를 모사한다(ZK). 반면 Extractor는 증명자 $P^*$를 되감아 같은 첫 메시지 $s$에 대한 두 응답을 확보해 witness를 계산한다(POK). Simulator는 하나의 $s$에 두 답을 내지 못하며 둘 다 실제 실행이 아닌 증명 도구이므로 모순되지 않는다.

3. 세 번 메시지를 주고받는 프로토콜이면 모두 Σ-protocol인가? 또 Unbounded prover에게 POK가 무의미한 이유는?

    → 아니다. Public-coin 3단계 형식(Commit–Challenge–Response)과 함께 Completeness · Special Soundness · Special HVZK를 모두 만족해야 Σ-protocol이다. 또한 계산 능력이 무제한인 증명자는 brute force로 언제든 witness를 찾을 수 있어 "안다"는 구별이 자명하므로, POK는 증명자를 PPT로 제한한 Argument(SNARK)에서 실질적인 의미를 갖는다.

4. ZK 신원인증(Fiat-Shamir)에서 Zero Knowledge와 Proof of Knowledge가 각각 어떤 공격을 막는가?

    → 영지식은 로그인 기록이 공개 입력 이상의 정보를 주지 않음을 보장한다. 지식 증명은 수락 확률이 지식 오류 $2^{-k}$를 무시할 수 없는 차이로 넘는 증명자에게서 witness를 효율적으로 얻을 수 있음을 보장한다. 한 번의 수락만으로 비밀을 안다고 단정할 수는 없다.

</details>

### 8주차. SNARK 입문

더 자세한 설명은 [16번 글](/posts/ai-security-introduction-to-snark/)에 있다.

<details><summary>8주차 정리: 산술 회로, 전처리 NARK, proof와 argument, succinctness, zk-SNARK</summary>

대화형 ZKP의 한계에서 SNARK의 동기와 이름을 풀고, 임의의 계산을 담는 산술 회로 $C(x, w) = 0$을 도입한다. 이어서 전처리 NARK의 문법과 proof · argument의 차이를 보고, trivial NARK의 세 가지 문제를 해결하는 SNARK와 zk-SNARK를 정의한다.

#### 왜 SNARK인가? — 동기 · 이름 해부 · 외주 계산 검증

##### 대화형 증명에서 zk-SNARK로

- **대화형 ZKP의 한계:** 증명자와 검증자가 여러 번 메시지를 주고받아야 하고, 검증자가 온라인 상태에서 직접 난수 질문을 골라야 하며, 대화 기록이 제3자에게 전달되어도 증명이 되지 않는다(비전달성, non-transferable).
- **실제 응용이 원하는 것:** 증명자가 단 하나의 메시지(증명 $\pi$)만 보내고, 나중에 누구나 공개적으로 검증할 수 있으며, 거대한 계산에 대해서도 $\pi$가 짧고 검증이 빠른 시스템이다.
- **직관적 예제:** "나는 $\mathrm{SHA256}(m) = 0$인 메시지 $m$을 알고 있다"는 주장. 만약 $m$이 1GB라면 $m$ 자체를 보내는 자명한 증명(trivial proof)은 1GB를 전송하고 검증자가 전부 해시해야 하므로 짧지도 빠르지도 않다. SNARK는 짧은 증명과 빠른 검증을 제공하며, zk-SNARK는 여기에 $m$의 내용을 숨기는 프라이버시(영지식성)를 덧붙인다.
- **흔한 오해:** SNARK는 이미 witness $m$을 알고 있는 증명자를 가정한다. SNARK가 SHA-256의 원상을 쉽게 찾아 주는 것이 아니며, witness를 찾는 어려움과 알고 있는 witness로 주장을 짧게 증명하는 문제는 별개다.

##### SNARK 이름 해부 (Decoding the Name)

| 약자 | 의미 | 7주차 개념과의 연결 |
|---|---|---|
| **S**uccinct | 증명이 짧고, 검증이 빠름 | 새로 추가된 요구사항 |
| **N**on-interactive | $P \to V$ 단 하나의 메시지 | Fiat-Shamir: 검증자 난수를 해시로 대체 |
| **AR**gument | 효율적인(PPT) 증명자에 대해 건전성을 요구 | Proof(무제한 $P^*$)보다 약한 건전성 |
| of Knowledge | 충분히 높은 확률로 통과하는 증명자에게서 유효한 $w$를 추출할 수 있음 | Knowledge soundness · POK · Extractor |
| zk- (optional) | 공개 입력과 주장의 참 여부 이상의 정보를 주지 않음 | Zero knowledge · Simulator |

- **전달성(Transferability) 관점의 전환:** 대화형 ZK에서는 제3자에게 증명되지 않는 비전달성(부인 가능성, deniability)이 장점이었지만, SNARK에서는 반대로 $\pi$를 가진 누구나 검증할 수 있는 공개 검증성(public verifiability)이 핵심 목표다.
- **참고:** zk-는 선택 사항(optional)이다. 따라서 SNARK는 기본적으로 지식 건전성 + 간결성을 뜻하며, 이름만으로 영지식성(정보 비공개)이나 빠른 증명 생성을 보장하지 않는다.

##### 왜 SNARK가 주목받는가?

- **외주 계산 검증 (Verifiable Computation):** Babai–Fortnow–Levin–Szegedy(1991)는 "신뢰할 수 있는 PC 한 대가 신뢰할 수 없는 소프트웨어를 돌리는 슈퍼컴퓨터 무리를 감시할 수 있다"고 표현했다.
- **현대적 해석:** 느리고 비싼 컴퓨터(L1 블록체인)가 신뢰할 수 없는 GPU 무리의 계산 결과를 감시할 수 있다. 핵심 통찰은 "계산을 검증하는 비용은 직접 계산을 수행하는 비용보다 훨씬 쌀 수 있다"는 점이다.
- **응용 분야:** 퍼블릭 블록체인 위의 비밀 거래(Zcash, Tornado Cash 등), 규정 준수 및 지급능력(solvency) 증명(자산 ≥ 부채 증명), 그리고 AI 보안의 검증 가능한 추론(zkML) 등. (단, zkML에서 검증하는 것은 정해진 모델·규칙대로 추론했다는 계산의 올바름이지, 예측의 공정성이나 일반화 성능 자체가 아니다.)

#### 임의의 명제를 담는 공통 언어 — 산술 회로(Arithmetic Circuit)

##### 왜 회로(Circuit)가 필요한가?

- SNARK는 QR이나 GI 같은 특정 문제 하나만이 아니라 회로로 표현한 일반적인 NP 관계를 다룰 수 있다.
- **핵심 전환:** NP 검증자 $V(x, w)$의 검사 과정 자체를 하나의 계산 회로 $C$로 작성하고, "나는 $C(x, w) = 0$을 만족하는 $w$를 안다"는 통일된 형태로 바꾼다.
- **왜 유한체(Finite Field) $\mathbb{F}$ 위의 산술 회로인가?** 대수적으로 다루기 쉽고(나눗셈 포함 체 연산 가능), 뒤에서 쓸 Schwartz-Zippel 보조정리 등의 보안성 때문에 충분히 큰 유한체 위에서 동작하도록 설계한다.

##### 산술 회로(Arithmetic Circuit)의 정의와 크기

- **정의:** 산술 회로 $C: \mathbb{F}^n \to \mathbb{F}$는 아래 구조를 갖는 방향성 비순환 그래프(DAG)다.
    - 입력 노드: 상수 $1$과 변수 $x_1, \ldots, x_n$
    - 내부 노드(게이트): $+, -, \times$ 연산
    - 최종 게이트: 회로의 출력값
- **의미와 크기:** 회로는 $n$-변수 다항식과 그것을 평가하는 레시피를 동시에 정의한다. 회로의 크기 $|C|$는 게이트의 개수로 정의하며, 회로를 직접 평가하는 데 걸리는 시간은 $|C|$에 비례한다.
- **예제 계산:** $C(x_1, x_2) = x_1 (x_1 + x_2 + 1)(x_2 - 1)$을 유한체 $\mathbb{F}_7$에서 $x_1 = 2$, $x_2 = 3$으로 평가:

| 게이트 | 입력 | 출력 (mod 7) |
|---|---|---|
| $+$ | $x_1, x_2, 1$ | $2 + 3 + 1 = 6$ |
| $-$ | $x_2, 1$ | $3 - 1 = 2$ |
| $\times$ | $x_1$, ($+$ 출력), ($-$ 출력) | $2 \times 6 \times 2 = 24 \equiv 3$ |

- **게이트 모델:** 위 예제는 다중 입력 게이트를 1개로 세어 $|C| = 3$이지만, 입력이 2개씩인(fan-in 2) 게이트 모델로 바꾸면 게이트 개수가 달라진다. 회로 크기를 비교할 때는 게이트 모델 기준이 같아야 한다.

##### 명제를 $C(x, w) = 0$으로 인코딩하기 · 비트 인코딩

- **입출력 분리:** 입력을 공개 명제 $x$와 비밀 witness $w$로 나누어, $w$가 $x$의 유효한 witness일 때만 정확히 $C(x, w) = 0$이 되도록 설계한다.
    - **제곱근:** $C(x, w) = w^2 - x$ (즉, "$x$의 제곱근을 안다")
    - **인수분해:** $C(N, (w_1, w_2)) = N - w_1 \cdot w_2$ (단, 자명한 해를 막으려면 $w_1, w_2 \neq 1$ 조건을 게이트로 추가해야 한다)
    - **이 조건이 빠지면 뭐가 망가지는가?:** 유한체 위의 등식 $N - w_1 w_2 = 0$ 하나만 두면 $w_1 = 1$ 같은 자명한 해뿐 아니라 모듈러 wrap-around로 생기는 가짜 해까지 통과한다. 정수 범위·비자명성 조건을 함께 인코딩해야 정수 인수분해와 정확히 대응한다.
- **비트와 불리언 논리 인코딩:** 실제 프로그램의 비트·논리 연산도 $\mathbb{F}_p$ 위의 산술 연산으로 변환할 수 있다.
    - 비트 제약: $b \in \{0, 1\} \iff b(b - 1) = 0$
    - $\mathrm{NOT}\ a = 1 - a$
    - $a\ \mathrm{AND}\ b = a \cdot b$
    - $a\ \mathrm{OR}\ b = a + b - a \cdot b$
    - $a\ \mathrm{XOR}\ b = a + b - 2\, a \cdot b$
- **이 조건이 빠지면 뭐가 망가지는가?** $b(b - 1) = 0$ 제약을 빼고 AND를 $a \cdot b$로만 쓰면, 악의적 증명자가 $\{0, 1\}$이 아닌 임의의 유한체 원소(예: $a = 2, b = 4$)를 넣어 불리언 논리의 의미를 깨뜨릴 수 있다.
- **한계와 비용:** 실행 시간이 유한한 어떤 프로그램도 불리언 회로를 거쳐 산술 회로로 바꿀 수 있지만, SHA-256 같은 비트 중심 연산은 산술 게이트가 엄청나게 많이 필요하다.

#### 전처리 NARK 문법과 Proof vs. Argument

##### 전처리 NARK (Preprocessing NARK)의 구조

공개 산술 회로 $C: \mathbb{F}^{n+m}\to \mathbb{F}$ (공개 입력 $x \in \mathbb{F}^n$, 비밀 witness $w \in \mathbb{F}^m$)에 대해, 전처리 NARK는 세 알고리즘의 조합 $(S, P, V)$로 정의된다.

1. **Setup (전처리):** $S(C) \to (pp, vp)$ — 증명자용 공개 매개변수 $pp$와 검증자용 공개 매개변수 $vp$를 생성한다.
2. **Prove:** $P(pp, x, w) \to \pi$ — 단 하나의 메시지(증명 $\pi$)를 출력한다.
3. **Verify:** $V(vp, x, \pi) \to$ accept / reject — 검증 후 수락 여부를 결정한다.

- **핵심 비고:**
    - **회로당 1회 전처리:** Setup $S(C)$는 증명을 만들 때마다 실행하는 게 아니라, 회로 $C$당 딱 한 번 실행해 두고 여러 증명에 재사용한다.
    - **Random Oracle 접근:** 모든 알고리즘과 공격자가 Random Oracle(이상적 암호 해시 함수 모델)에 접근할 수 있다고 가정하며, 이것이 Fiat-Shamir 비대화형 변환을 가능하게 한다.
    - **참고:** $pp$와 $vp$는 둘 다 공개 매개변수이며 어느 쪽도 비밀키가 아니다. 또한 전처리 모델이라고 해서 모든 SNARK가 회로마다 신뢰된 설정(trusted setup)을 요구하는 것은 아니다.

##### Proof vs. Argument · Argument of Knowledge

- **왜 "Proof"가 아니라 "Argument"인가?:**
    - **Interactive Proof:** 거짓 명제($x \notin L$)에 대해 계산 능력이 무제한(unbounded)인 모든 $P^*$를 상대로 통과 확률이 $\mathrm{negl}(|x|)$ 이하임을 보장한다 (통계적/정보이론적 건전성, Statistical Soundness).
    - **Interactive Argument:** 거짓 명제에 대해 효율적인(PPT) 증명자 $P^*$에 대해서만 통과 확률이 $\mathrm{negl}(\lambda)$ 이하임을 보장한다 (계산적 건전성, Computational Soundness).

        $$
        \forall\, \text{PPT } P^*,\; \forall x \notin L,\quad \Pr[(P^*, V)(x, 1^\lambda) = \text{accept}] \le \mathrm{negl}(\lambda)
        $$

- **Argument of Knowledge:** 효율적인 증명자를 대상으로 지식 건전성을 요구한다. 강의의 SNARK 정의에서는 모든 PPT 증명자 $\mathcal A$에 대해 효율적인 추출기 $E$가 존재한다. 검증은 통과하지만 추출한 $w$가 $C(x,w)=0$을 만족하지 않는 경우의 확률이 negligible이어야 한다.
- **Proof vs. Argument 한눈에 비교:**

| 비교 항목 | Proof | Argument |
|---|---|---|
| 상대하는 사기 증명자 $P^*$ | 임의의 $P^*$ (무제한 계산 포함) | PPT 증명자로 제한 |
| 건전성(Soundness) 성격 | 통계적 (정보이론적) | 계산적 (Computational) |
| 건전성의 기반 가정 | 암호학적 가정 불필요 | 암호학적 가정 의존 (해시, 이산로그, Random Oracle 등) |
| 계산적 가정에 문제가 생기면 | 원래의 통계적 오류 상한은 유지됨 | 그 가정에 의존한 건전성 증명을 더는 적용할 수 없음 |
| 대표 예시 | QR, GI 프로토콜 | Fiat-Shamir 변환, SNARK |

- **왜 더 약한 보장을 받아들이는가?** 강의에서 다루는 SNARK는 짧은 증명과 빠른 공개 검증을 위해 계산적 binding을 갖는 커밋먼트와 Fiat-Shamir 변환을 쓴다. 이 구성의 건전성은 효율적인 증명자를 대상으로 분석한다.

#### Trivial NARK의 3가지 한계 → Succinct NARK · SNARK vs. zk-SNARK

##### NARK 요구사항과 Trivial NARK의 한계

- **NARK의 요구사항:**
    1. **Completeness:** $C(x, w) = 0$이면 정직한 증명은 확률 1로 수락된다.
    2. **Knowledge Soundness:** 수락 확률이 충분히 높은 효율적인 증명자에게서 $C(x,w)=0$인 $w$를 효율적으로 추출할 수 있어야 한다. 수락할 때마다 검증자가 $w$를 받는다는 뜻은 아니다.
    3. **(선택) Zero Knowledge:** $(C, pp, vp, x, \pi)$가 $w$에 대해 새 정보를 드러내지 않는다.
- **Trivial NARK:** 증명자가 그냥 witness $w$ 전체를 그대로 보내고, 검증자가 $C(x, w) = 0$을 직접 계산해 검사하는 방식이다. 완전성과 지식 건전성은 만족하지만 3가지 치명적 문제가 있다: ① $w$가 매우 길 수 있다 → 짧은 증명(short proof) 필요, ② $C(x, w)$ 계산이 매우 비쌀 수 있다 → 빠른 검증자(fast verifier) 필요, ③ $w$가 비밀일 수 있다 → 영지식(zero knowledge) 필요.

##### Succinct NARK와 SNARK · zk-SNARK 정의

- **(강한) 간결한 전처리 NARK — (Strongly) Succinct Preprocessing NARK:**

    $$
    \lvert \pi \rvert = O(\log \lvert C \rvert), \qquad \mathrm{time}(V(vp, x, \pi)) = O(\lvert x \rvert + \log \lvert C \rvert)
    $$

    강의의 $O(|x|,\log |C|)$는 공개 입력을 읽는 비용과 회로 크기에 따른 비용을 구분해 쓴 표기다. 위 식은 두 비용을 더해 썼고 보안 매개변수에 대한 의존성은 생략했다. 강의에서는 $|C|$에 대한 선형보다 작은 비용(예를 들어 $\sqrt{|C|}$)과 로그 수준의 강한 간결성을 구분한다.
- **필수 통찰 3가지:**
    1. 검증자는 공개 입력 $x$는 최소한 읽어야 하므로 $|x|$에 선형인 시간은 피할 수 없다.
    2. $|C|$에 대해 sublinear하다는 것은 검증자가 회로 $C$를 직접 평가하는 것보다 훨씬 빠르다는 뜻이다.
    3. 검증자는 회로 $C$ 전체를 읽을 시간조차 없다! ($|C|$는 수백만 개 게이트일 수 있다.) 바로 이 때문에 전처리 $S(C)$가 회로 $C$의 짧은 요약본인 $vp$를 미리 만들어 검증자에게 넘겨주어야 한다.
- **최종 매핑:**

| 성질 | 해결하는 Trivial NARK의 문제 |
|---|---|
| Succinct proof (짧은 증명) | 1. $w$가 너무 길다 |
| Fast verifier (빠른 검증) | 2. $C(x, w)$ 계산이 너무 비싸다 |
| Zero knowledge (선택 사항) | 3. $w$가 비밀이다 |

- **SNARK** = Complete + Knowledge Sound + Succinct NARK (문제 1, 2 해결).
- **zk-SNARK** = SNARK + Zero Knowledge (문제 3까지 해결).

#### 8주차 확인 문제

1. Proof와 Argument의 본질적 차이는 무엇이며, SNARK는 왜 Proof가 아니라 Argument인가?

    → 건전성을 요구하는 증명자의 범위가 다르다. Proof는 계산 능력에 제한이 없는 증명자에게도 **통계적 건전성**(statistical soundness)을 보장한다. Argument는 PPT 증명자를 상대로 **계산적 건전성**(computational soundness)을 요구한다. 강의의 SNARK는 커밋먼트의 계산적 binding 등 암호학적 가정에 의존하므로 argument다.

2. 산술 회로에서 비트 연산을 인코딩할 때 $b(b - 1) = 0$ 제약을 빼고 AND를 $a \cdot b$로만 쓰면 왜 문제가 되는가?

    → 회로는 유한체 $\mathbb{F}_p$ 위에서 동작하므로, $b(b - 1) = 0$ 제약이 없으면 입력이 0이나 1이 아닌 임의의 체 원소가 될 수 있어 불리언 논리 연산과 등가가 깨지기 때문이다.

3. Trivial NARK(증명자가 $w$를 그대로 전송)가 갖는 3가지 문제점과, 각각을 SNARK의 어떤 성질이 해결하는지 쓰시오.

    → ① $w$가 너무 길다는 문제는 짧은 증명(Succinct proof)으로, ② $C(x, w)$ 계산이 비싸다는 문제는 빠른 검증자(Fast verifier)로 해결한다(합쳐서 Succinctness → SNARK). ③ $w$의 비밀 노출 문제는 선택적 성질인 Zero Knowledge로 해결한다(→ zk-SNARK).

4. 강의의 strongly succinct NARK에서 검증 시간은 왜 $O(|x|+\log |C|)$로 $|x|$에는 선형이고 $|C|$에는 로그(sublinear)이며, 이때 전처리 $S(C) \to (pp, vp)$가 왜 필수적인가?

    → 검증자는 공개 명제 $x$ 자체는 최소한 읽어야 하므로 $|x|$에 선형인 시간은 불가피하다. 반면 수백만 게이트에 달하는 $|C|$에 대해 sublinear 시간으로 검증하려면 검증자가 회로 $C$ 전체를 읽거나 직접 실행할 시간조차 없으므로, 회로당 1회 전처리 $S(C)$를 통해 회로 구조를 압축·요약한 검증자용 매개변수 $vp$를 미리 준비해야 한다.

</details>

### 9주차. KZG와 Poly-IOP

더 자세한 설명은 [17번 글](/posts/ai-security-week9-kzg-and-polynomial-iop/)에 있다.

<details><summary>9주차 정리: commitment, SZDL, KZG, Fiat-Shamir와 grinding, Poly-IOP, AGM</summary>

Commitment에서 시작해 KZG 다항식 commitment, 다항식 동일성 검사와 Fiat-Shamir, Poly-IOP를 거쳐 AGM에서의 추출까지 간다.

#### SNARK 일반 패러다임과 Commitment → Polynomial Commitment

##### General Paradigm: SNARK의 2대 재료

일반 산술 회로용 SNARK는 서로 성격이 다른 두 부품을 조합하고 Fiat-Shamir 변환을 얹어 만든다.

1. **Functional Commitment Scheme (암호학적 객체):** 특히 Polynomial Commitment Scheme (PCS)를 쓴다. 암호학적 보안성(binding 등)을 담당한다.
2. **Compatible Interactive Oracle Proof (IOP, 정보이론적 객체):** 특히 Poly-IOP를 쓴다. "$C(x, w) = 0$"이라는 논리 문제를 소수의 다항식 항등식으로 환원하는 논리를 담당한다.

- **결합 공식:** PCS + Poly-IOP + Fiat-Shamir $\implies$ 일반 회로용 SNARK.

##### Commitment의 개념 · 문법 · 해시 기반 구성

- **직관:** 봉인된 봉투(sealed envelope) 비유다. Commit 시점에 메시지 $m$을 봉투에 넣어 고정하고, 나중에 Open 시점에 열어 $m$을 드러낸다. 온라인 가위바위보에서 Alice가 먼저 수를 commit하고 Bob이 낸 뒤 Alice가 여는 것과 같으며, QR의 $s$나 GI의 $H$를 먼저 고정하는 패턴과 연결된다.
- **문법과 2대 성질:**
    - $\mathrm{commit}(m, r) \to com$ (무작위 난수 $r$ 사용), $\mathrm{verify}(m, com, r) \to$ accept / reject
    - **Binding (구속성):** 같은 $com$에 대해 서로 다른 두 유효한 열기 $(m, r)$와 $(m', r')$ ($m \neq m'$)를 만들어 낼 수 없다.
    - **Hiding (은닉성):** 같은 길이의 두 후보 메시지 중 어느 쪽을 커밋했는지 열기 전에 구별하기 어려워야 한다. 메시지 전체를 복원할 수 없다는 것보다 강한 조건이다.
- **왜 난수 $r$이 필수인가? (이 조건이 빠지면 뭐가 망가지는가?):** 가위/바위/보처럼 가능한 $m$의 후보 집합이 작을 때 난수 없이 결정적으로 $com := H(m)$만 계산하면, 상대가 후보 3개를 전부 해시해 보고 $m$을 바로 알아내므로 Hiding이 즉시 붕괴한다. 충분히 긴 무작위 $r$ (예: 128-bit 이상)을 붙여 $com := H(m, r)$로 만들면 전수조사가 불가능해진다.
- **해시 기반 Commitment:** $com := H(m, r)$로 구성한다.
    - **Binding ← 충돌 저항성(Collision Resistance):** 서로 다른 두 열기 $(m, r), (m', r')$가 같은 $com$을 만들면 곧 $H(m, r) = H(m', r')$인 해시 충돌이다.
    - **Hiding ← 긴 난수 $r$ + Random Oracle 모델:** 해시의 충돌 저항성만으로 hiding이 자동 증명되지는 않으며, 충분한 길이의 $r$과 Random Oracle 같은 모델이 함께 필요하다.
    - **중요 비고:** 이 해시 커밋먼트의 binding은 계산적 보장이다. 건전성 증명에 이 성질을 사용하면 그 증명으로 얻는 것은 PPT 증명자에 대한 건전성이다.

##### Functional Commitment → Polynomial Commitment

- **Functional Commitment:** 단순 메시지가 아니라 함수족 $\mathcal{F} = \{f: X \to Y\}$의 함수 $f$에 커밋한다.
    - **봉투 비유와의 결정적 차이:** 함수 $f$ 전체를 절대 열지 않는다(never open the whole function). 검증자가 원하는 특정 입력 $x \in X$를 물어보면, 증명자가 출력 $y \in Y$와 함께 "$f(x) = y$이고 $f \in \mathcal{F}$이며 $com_f$와 일치한다"는 짧은 증명 $\pi$만 보낸다.
    - **문법:** $\mathrm{setup}(1^\lambda) \to gp$, $\mathrm{commit}(gp, f, r) \to com_f$, 그리고 평가 프로토콜 $\mathrm{eval}(P, V)$.
    - 검증자 입장에서는 미리 고정한 함수 $f$에 필요한 점만 질의하는 오라클(oracle)을 받은 셈이다. 평가 증명으로 각 답이 처음 커밋한 함수의 값인지 확인한다. 평가 증명이 짧다는 성질과 함수의 다른 정보를 숨기는 영지식성은 별도로 확인해야 한다.
- **Polynomial Commitment (PCS):** 함수족을 차수 $d$ 이하의 유한체 다항식 집합 $\mathbb{F}_p^{(\le d)}[X]$로 택한다. 검증자는 $(d, com_f, u, v)$만 들고 있고, 증명자는 커밋된 $f$가 $f(u) = v$이고 $\deg(f) \le d$임을 증명한다. 효율 목표: eval 증명 크기와 검증자 시간 모두 $O(\log d)$ 이하 (KZG는 $O(1)$).
- **자명한(Trivial) 해시 커밋먼트가 PCS가 아닌 이유:** 계수 전체를 해시해 $com_f \leftarrow H((a_0, \ldots, a_d), r)$로 만들면 commitment 자체는 짧다. 하지만 eval 단계에서 검증자가 $f(u) = v$를 확인하려면 증명자가 계수 $(a_0, \ldots, a_d)$ 전체를 보내야 하므로, 증명 크기와 검증 시간이 $O(d)$(선형)가 되어 간결성(succinctness)이 깨진다. ("Commitment가 짧은 것"과 "평가 증명(eval proof)이 짧은 것"은 별개의 요구사항이다.)

#### KZG의 수학적 재료 — SZDL 보조정리 · 타원곡선 · 이산로그

##### Schwartz-Zippel (SZDL) 보조정리와 다항식 동일성 검사

- **핵심 대수 사실:** 유한체 $\mathbb{F}_p$ 위에서 0이 아닌 차수 $d$ 이하의 다항식 $f \in \mathbb{F}_p^{(\le d)}[X]$는 근을 최대 $d$개만 갖는다. 따라서 $\mathbb{F}_p$에서 무작위 점 $r$을 균등하게 뽑았을 때 우연히 $f(r) = 0$이 걸릴 확률은 다음과 같다.

    $$
    \Pr[f(r) = 0] \le \frac{d}{p}
    $$

- **SZDL 보조정리**(Schwartz–Zippel–DeMillo–Lipton lemma)는 이 사실을 다변수로 확장한다. 영다항식이 아닌 다항식을 먼저 고정하고 각 좌표를 $\mathbb F_p$에서 독립·균등하게 뽑으면 같은 상한 $d/p$가 성립한다. 이때 $d$는 **전체 차수**의 상한이다.
- **수치 예:** $p\approx 2^{256}$, $d=2^{40}$이면 $d/p\approx 2^{-216}$이다.
- **다항식 동일성 검사:** 차수 $d$ 이하의 서로 다른 $f,g$를 먼저 고정하면 $f-g$는 영다항식이 아니다. 따라서 균등한 $r$에서 두 다항식을 같다고 잘못 받아들일 확률이 $\Pr_r[f(r)=g(r)]\le d/p$다. 한 번 통과한 뒤 $f=g$일 확률을 계산한 것이 아니다.
- **KZG로의 연결 직관:** 무작위 한 점의 함숫값 $f(r)$이 다항식 $f$ 전체를 대표(압축)한다. KZG는 이 아이디어를 "아무도 모르는 비밀 무작위 점 $\tau$"에 적용한다.

##### 타원곡선(Elliptic Curves)과 이산로그(Discrete Logarithm)

- **타원곡선 군:** 소수 $q>3$에 대해 $\mathbb F_q$ 위의 $y^2=x^3+ax+b$에서 $4a^3+27b^2\ne0$이라 하자. 이 곡선의 점과 무한원점(항등원) $\mathcal O$는 점 덧셈에 대해 아벨 군을 이룬다.
    - **예:** $\mathbb{F}_{17}$ 위의 $y^2 = x^3 + 2x + 2$는 $O$ 포함 19개 점(소수 위수 $p = 19$)을 가지며, 생성원 $G = (5, 1)$을 계속 더하면 모든 점을 순회한다($18 \cdot G = -G$, $19 \cdot G = O$).
- **이산로그와 선형성:** 소수 위수 $p$인 순환군 $\mathbb{G} = \{0, G, 2 \cdot G, \ldots, (p-1) \cdot G\}$에서 스칼라 곱 $k \cdot G = G + \cdots + G$ ($k$번):
    1. **쉬운 연산 (선형성):** $k$를 알면 $k \cdot G$ 계산은 쉽고, $a \cdot G + b \cdot G = (a + b) \cdot G$가 성립한다.
    2. **이산로그 문제(DLOG):** 생성원 $G$와 군 원소 $kG$가 주어졌을 때 스칼라 $k\bmod p$를 구하는 문제다. 강의에서는 적절히 선택한 군에서 이 문제가 계산적으로 어렵다고 가정한다.
- **핵심 귀결:** $\tau$ 값을 전혀 모르는 사람도 공개된 $\tau \cdot G$를 이용해 지수(스칼라) 위에서의 선형결합을 비밀 $\tau$ 없이 계산할 수 있다.

#### KZG 다항식 커밋먼트 완전 해부

##### KZG Setup과 Commit

1. **$\mathrm{setup}(1^\lambda) \to gp$ (Trusted Setup):** 신뢰된 설정자가 무작위 비밀 $\tau \leftarrow \mathbb{F}_p$를 뽑고, 아래 공개 매개변수(Structured Reference String)를 만든 뒤 $\tau$를 완전히 파기(delete $\tau$!!)한다.

    $$
    gp = (H_0 = G,\; H_1 = \tau \cdot G,\; H_2 = \tau^2 \cdot G,\; \ldots,\; H_d = \tau^d \cdot G) \in \mathbb{G}^{d+1}
    $$

2. **$\mathrm{commit}(gp, f) \to com_f$:** 다항식 $f(X) = f_0 + f_1 X + \cdots + f_d X^d$에 대해 증명자는 $\tau$를 몰라도 $gp$의 선형결합만으로 $com_f := f(\tau) \cdot G$를 계산한다.

    $$
    com_f = \sum_{i=0}^{d} f_i \cdot H_i = \Bigl(\sum_{i=0}^{d} f_i \tau^i\Bigr) \cdot G = f(\tau) \cdot G \in \mathbb{G}
    $$

- **이 조건이 빠지면 뭐가 망가지는가?**
    - **설정 비밀을 지우는 이유:** $\tau$가 공개되면 기본형 KZG의 binding을 보장하는 전제가 사라진다. 증명과 검증에는 공개 매개변수 $gp$만 필요하다.
    - **흔한 오해:** 증명자가 $f(\tau) \cdot G$를 계산했다는 것은 스칼라 $f(\tau)$나 $\tau$를 알아냈다는 뜻이 아니라, 군 원소 $f(\tau) \cdot G$만 계산했다는 뜻이다.

##### KZG Commitment의 성질 3가지

1. **크기 (Succinctness):** 차수 $d$가 아무리 커도 $com_f$는 단 1개의 타원곡선 군 원소다.
2. **Binding:** $\tau$와 독립적으로 정한 차수 $d$ 이하의 두 다항식 $f \neq g$인데 $f(\tau) \cdot G = g(\tau) \cdot G$이려면 $\tau$가 $f - g$의 근이어야 하며, 무작위 $\tau$에서 그 확률은 $\le d/p$다. 엄밀하게는 $gp$를 보고 다항식을 고르는 공격자까지 막아야 하므로 이산로그 계열의 계산적 가정인 $d$-SDH 가정에 의존한다.
3. **Not Hiding (기본형은 은닉성 없음!):** 기본형 $com_f = f(\tau) \cdot G$는 난수 $r$이 없는 결정적(deterministic) 함수다. 따라서 가능한 다항식 후보가 추측 가능하면, 누구나 후보마다 $com_f$를 직접 계산해 비교해 볼 수 있다. (이산로그를 풀어야만 정보가 새는 것이 아니다!) 영지식이 필요하면 랜덤 blinding 항을 추가한 hiding 변형을 써야 한다.

##### KZG Eval: 핵심 대수와 평가 프로토콜

목표는 $f$ 전체를 공개하지 않고, $com_f$에 묶인 다항식이 $f(u) = v$를 만족함을 증명하는 것이다.

- **핵심 대수 동치 (인수정리):**

    $$
    \begin{aligned}
    f(u) = v &\iff u \text{는 } f(X) - v \text{의 근} \\
    &\iff (X - u) \mid (f(X) - v) \\
    &\iff \exists\, q(X) \in \mathbb{F}_p^{(\le d-1)}[X] \text{ s.t. } q(X) \cdot (X - u) = f(X) - v
    \end{aligned}
    $$

    예: $f(X) = X^2 + 1$, $u = 2$, $v = 5$이면 $f(X) - 5 = X^2 - 4 = (X + 2)(X - 2)$이므로 몫 다항식 $q(X) = X + 2$가 존재한다. 반면 $f(u) \neq v$이면 나머지가 남으므로 다항식 $q(X)$가 존재하지 않는다.
- **KZG Eval 프로토콜:**
    - **Prover** $(gp, f, u, v)$: 몫 다항식 $q(X) = (f(X) - v)/(X - u)$를 계산하고, 그 커밋먼트 $\pi := com_q = q(\tau) \cdot G \in \mathbb{G}$를 평가 증명으로 보낸다.
    - **Verifier가 확인하고 싶은 식 (비밀 점 $\tau$에서의 항등식 검사):**

        $$
        (\tau - u) \cdot com_q \overset{?}{=} com_f - v \cdot G
        $$

        양변을 풀어 보면 $(\tau - u) \cdot q(\tau) \cdot G = (f(\tau) - v) \cdot G$이므로, 다항식 항등식 $q(X)(X - u) = f(X) - v$를 비밀 점 $X = \tau$에서 검사하는 것이다.
    - **증명 크기:** $d$와 무관하게 군 원소 1개($com_q$)뿐이다.

##### 검증자는 $\tau$를 모르는데 어떻게 곱셈을 검사하는가? — Pairings

- **문제:** 검증식 $(\tau - u) \cdot com_q = com_f - v \cdot G$의 좌변은 숨겨진 두 값 $(\tau - u)$와 $q(\tau)$를 곱해야 한다. 일반 타원곡선 군에서는 점끼리 덧셈과 공개 상수배만 가능하고, 두 숨겨진 값의 곱셈은 불가능하다. (검증자가 들고 있는 것은 $(\tau - u) \cdot G = H_1 - u \cdot G$와 $q(\tau) \cdot G = com_q$ 두 점뿐이다.)
- **해결 — Bilinear Pairing (쌍선형 페어링):** $e: \mathbb{G} \times \mathbb{G} \to \mathbb{G}_T$ with $e(a \cdot G, b \cdot G) = e(G, G)^{a \cdot b}$. 효율적으로 계산 가능하고 $e(G,G)\ne 1$인 쌍선형 사상을 쓴다. 두 스칼라의 곱은 목표 군 $\mathbb G_T$의 지수에 나타난다. (실제 구현에서는 비대칭 페어링 $e: \mathbb{G}_1 \times \mathbb{G}_2 \to \mathbb{G}_T$로 두 군을 구분해 $e(com_f - v G_1, G_2) = e(\pi, \tau G_2 - u G_2)$ 형태로 맞춘다.)
- **최종 검증식:** 검증자는 $gp$에서 오직 $H_0 = G$와 $H_1 = \tau \cdot G$만 꺼내어 아래 등식을 확인한다.

    $$
    e(com_q,\; H_1 - u \cdot G) \overset{?}{=} e(com_f - v \cdot G,\; G)
    $$

    - 좌변: $e(q(\tau) \cdot G, (\tau - u) \cdot G) = e(G, G)^{q(\tau)(\tau - u)}$
    - 우변: $e((f(\tau) - v) \cdot G, G) = e(G, G)^{f(\tau) - v}$
- **주의:** Pairing 결과는 목표 군 $\mathbb{G}_T$에 떨어지므로, 같은 커밋먼트 군 $\mathbb{G}$ 안에서 $com_f, com_g$로 $com_{fg}$를 자유롭게 만드는 연산과는 다르다.

##### KZG 비용 분석 (Cost of KZG)

| 항목 | 비용 (차수 $d$ 기준) | 핵심 포인트 |
|---|---|---|
| Commitment $com_f$ | 군 원소 1개 ($O(1)$) | 차수 $d$와 무관 |
| Eval 증명 $\pi$ | 군 원소 1개 ($O(1)$) | 차수 $d$와 무관 (목표 $O(\log d)$보다 훨씬 좋음) |
| Verifier 시간 | Pairing 2회 ($O(1)$) | $gp$에서 $H_0, H_1$만 사용 |
| Prover 시간 | $O(d)$ | 몫 다항식 $q(X)$ 계산 + $com_q$ 계산 (큰 $d$에서 부담) |
| Public parameters $gp$ | $d + 1$개 군 원소 | Trusted setup ($\tau$ 파기) 필수 |

#### 9주차 확인 문제: commitment와 KZG

1. 해시 기반 Commitment $com = H(m, r)$에서 난수 $r$을 빼고 $H(m)$만 쓰면 어떤 성질이 깨지는가? 또 계수 전체를 해시한 $H((a_0, \ldots, a_d), r)$이 왜 Polynomial Commitment Scheme으로 부적합한가?

    → $r$이 없으면 후보 집합이 작을 때 모든 후보를 해시해 대조할 수 있어 Hiding이 깨진다. 또한 계수 전체를 해시하면 commitment는 짧지만, eval에서 $f(u) = v$를 검증하려면 계수 전체와 $r$을 보내야 하므로 평가 증명 크기와 검증 시간이 $O(d)$가 되어 간결성(succinctness)을 만족하지 못한다.

2. KZG에서 증명자가 비밀 $\tau$를 모르는데도 어떻게 $com_f = f(\tau) \cdot G$를 계산할 수 있으며, 기본형 KZG가 왜 Hiding이 아닌가?

    → Trusted setup이 공개한 $gp = (G, \tau G, \ldots, \tau^d G)$에 다항식 계수 $f_i$를 곱해 더하는 선형결합 $\sum f_i (\tau^i G) = f(\tau) G$로 $\tau$ 없이 계산할 수 있다. 하지만 기본형 KZG는 난수 없이 결정적으로 계산되므로, 다항식 후보가 추측 가능하면 누구나 직접 $com_f$를 계산해 대조할 수 있어 hiding이 아니다.

3. KZG Eval 프로토콜이 $f(u) = v$를 군 원소 1개로 증명하는 대수적 원리와, 검증자가 $\tau$ 없이 검증식을 확인하기 위해 Pairing이 필요한 이유를 수식으로 설명하시오.

    → $f(u) = v \iff f(X) - v = q(X)(X - u)$인 몫 다항식 $q(X)$가 존재하므로, 증명자는 $\pi = com_q = q(\tau) G$를 보낸다. 검증자는 $(\tau - u) \cdot q(\tau) \cdot G = (f(\tau) - v) \cdot G$를 확인해야 하는데, 일반 타원곡선 군에서는 숨겨진 두 값 $(\tau - u)$와 $q(\tau)$를 곱할 수 없으므로 쌍선형 페어링 $e(aG, bG) = e(G, G)^{ab}$를 이용해 $e(com_q, H_1 - uG) = e(com_f - vG, G)$로 상수 시간(페어링 2회)에 검증한다.

#### 다항식 동일성 검사(Equality Test)와 덧셈 준동형의 한계

##### The Equality Test Protocol · Why Does It Work?

- **설정:** 증명자는 차수 $d$ 이하의 다항식 $f, g \in \mathbb{F}_p^{(\le d)}[X]$를 가지고 있고, 검증자는 커밋먼트 $com_f, com_g$만 가지고 있다. 목표는 $f = g$임을 간결하게 증명하는 것이다.
- **프로토콜 절차 (Public-coin):**
    1. 검증자가 무작위 점 $r \leftarrow \mathbb{F}_p$를 뽑아 보낸다.
    2. 증명자가 $y = f(r)$, $y' = g(r)$을 계산하고, 각각의 KZG 평가 증명 $\pi_f, \pi_g$와 함께 $(y, y', \pi_f, \pi_g)$를 보낸다.
    3. 검증자는 ① $\pi_f, \pi_g$가 모두 유효하고 ② $y = y'$이면 수락한다.
- **성질 분석:**
    - **Completeness:** $f = g$이면 모든 $r$에서 $f(r) = g(r)$이므로 항상 수락된다.
    - **Soundness ($f \neq g$일 때):** PCS의 평가 증명이 건전하다는 가정 아래, 무시할 수 있는 실패 확률을 제외하면 $y = f(r)$, $y' = g(r)$이 강제된다. 여기에 Schwartz-Zippel 보조정리를 적용하면 $\Pr[f(r) = g(r)] \le d/p$이므로, 전체 수락 확률은 $\Pr[V \text{ accepts}] \le d/p + \mathrm{negl}(\lambda)$다. $d/p$도 보안 매개변수에 대해 negligible하게 잡는다.
    - **비용 (KZG 사용 시):** 증명 크기는 체 원소 2개($y, y'$) + 군 원소 2개($\pi_f, \pi_g$)로 $O(1)$이며, 검증자도 차수 $d$와 무관하게 몇 번의 페어링만으로 끝난다.
    - **중요 비고:** Soundness가 PCS의 계산적 binding에 의존하므로, 이 프로토콜은 Proof가 아니라 Argument다.

##### Why Not Just Compare the Commitments?

- **의문:** 기본형 KZG 커밋먼트 $com_f = f(\tau) \cdot G$는 결정적(deterministic)이므로, 단순히 $f = g$를 확인할 거라면 그냥 $com_f = com_g$를 직접 비교하면 되지 않을까?
- **답:** 같은 공개 매개변수를 쓴 결정적 KZG에서 직접 커밋한 두 다항식은 binding 가정 아래 커밋먼트를 비교할 수 있다. 강의에서 무작위 점 검사를 도입하는 이유는 직접 커밋되지 않은 곱까지 다루기 위해서다.
    - KZG 커밋먼트는 덧셈 준동형(additively homomorphic) 성질을 갖는다: $com_f + com_h = com_{f+h}$, $a \cdot com_f = com_{af}$. 그래서 합이나 스칼라배의 커밋먼트는 검증자 혼자서도 만들 수 있다.
    - 하지만 곱셈 준동형은 아니다! $com_q$와 $com_h$만 가지고 같은 커밋먼트 군 안의 $com_{q \cdot h}$를 계산할 수 없다. (Pairing의 결과는 목표 군 $\mathbb{G}_T$에 떨어지므로 같은 커밋먼트 군의 $com_{q \cdot h}$를 만들어 주지 않는다.)
    - 따라서 커밋된 $f, q, h$ 사이에 $f = q \cdot h$가 성립하는지 검사하려면, 무작위 점 $r$에서 $f(r), q(r), h(r)$을 각각 받아 $f(r) = q(r) \cdot h(r)$인지 비교할 수 있다. (이것이 SNARK에서 모든 다항식 항등식을 검사하는 기본 도구가 된다.)

#### Fiat-Shamir 비대화형 변환과 Grinding 공격

##### Making It Non-Interactive: Fiat-Shamir · A SNARK for Polynomial Equality Testing

- **Fiat-Shamir 변환:** Public-coin 대화형 프로토콜(검증자가 보내는 메시지가 오직 순수 공개 난수뿐인 프로토콜)을 비대화형(non-interactive) 프로토콜로 바꾸는 일반 변환이다.
- **핵심 아이디어:** 검증자가 난수 $r$을 직접 뽑아 보내는 대신, 증명자가 암호학적 해시 함수 $H$ (Random Oracle로 모델링)를 이용해 지금까지의 공개 입력과 커밋먼트(transcript)를 해시하여 스스로 $r$을 생성한다.

    $$
    r \leftarrow H(\text{프로토콜 문맥},\; x,\; com_f,\; com_g,\; \text{이전 메시지들})
    $$

    ($r \leftarrow H(x)$로 줄여 쓸 때는 공개 입력 $x$에 $com_f, com_g$가 포함된 것이다. 반드시 이전 커밋먼트와 메시지 순서 전체를 해시 입력에 넣어야 증명자가 $r$을 본 뒤 커밋먼트를 바꾸지 못한다.)
- **결과:** 증명자가 $(y, y', \pi_f, \pi_g)$를 단 한 번의 메시지로 보내면 되고, 검증자도 같은 공개 정보로 $r$을 재계산해 검증한다. 이로써 증명 $\pi$를 가진 누구나 검증할 수 있는 전달 가능하고 공개 검증 가능한(transferable, publicly verifiable) 증명이 된다.

##### When Is This a SNARK? — Grinding 공격과 원래 오류의 크기

- **강의의 분석 조건:** 이 다항식 검사에서는 원래 검사의 건전성 오류 $d/p$가 negligible하다고 가정하고 $H$를 random oracle로 모델링한다. SNARK 전체의 지식 건전성에는 아래에서 다루는 Poly-IOP와 PCS의 성질도 필요하다.
- **조건 1이 빠지면 뭐가 망가지는가? — Grinding 공격:**
    - 비대화형 환경에서는 검증자가 온라인에 없으므로, 사기 증명자가 오프라인에서 여러 입력(커밋먼트 후보 등)을 바꿔 가며 해시 $H$에 넣어 보고 우연히 자신에게 유리한 $r$이 나올 때까지 반복 시도(grinding)할 수 있다.
    - 매번 새로 뽑은 균등한 점에서 거짓 등식이 통과할 확률이 최대 $d/p$라면, $Q$번 중 한 번이라도 통과할 확률은 합집합 상계에 의해 $\min(1,Qd/p)$ 이하다.
    - **수치 예제:** $d/p\approx 2^{-216}$이고 $Q=2^{80}$이면 이 상한은 약 $2^{-136}$이다.
    - **1라운드 QR 프로토콜(오류 $1/2$)에 바로 Fiat-Shamir를 쓰면?** 사기꾼이 원하는 답에 맞춰 $s$ 후보를 바꿔 가며 해시해 보면 평균 2번 만에 자기가 답할 수 있는 비트 $b$가 튀어나와 건전성이 완전히 무너진다.
    - **결론:** 강의의 변환에서는 먼저 원래 검사의 건전성 오류를 충분히 줄인다. 이미 비대화형으로 만든 같은 검사를 그대로 반복한다고 해서 독립적인 새 질문이 생기지는 않는다.

#### Component 2 — $\mathcal{F}$-IOP와 Oracle 추상화

##### Component 2: $\mathcal{F}$-IOP · What Is an "Oracle"?

- **역할 분담:**
    - **PCS (암호학적 객체):** 커밋먼트와 평가 증명을 통해 보안성(binding 등)을 담당한다.
    - **Poly-IOP (정보이론적 객체):** "$C(x, w) = 0$"이라는 회로 검증을 소수의 다항식 항등식 검사로 환원하는 논리(logic)를 담당한다.
    - **결합:** 강의의 구성은 필요한 차수를 지원하는 PCS와 호환되는 public-coin Poly-IOP를 결합하고 Fiat-Shamir로 비대화형으로 만든다. 간결성과 지식 건전성에 필요한 조건은 아래에서 따로 확인한다.
- **Oracle과 IOP:**
    - **Oracle:** 함수 $f$를 담아 둔 블랙박스다. 점 $u$를 질의하면 항상 하나의 고정된 함수 $f$와 일치하는 $f(u)$를 돌려주며, 검증자는 $f$ 전체를 절대 읽지 않는다.
    - **IOP = Interactive Proof + Oracles:** 일반 대화형 증명에서는 검증자가 증명자의 메시지 전체를 읽지만, IOP에서는 증명자가 거대한 함수 oracle을 보내고 검증자는 몇 개 지점만 질의(query)한다.
    - **왜 완벽한 추상화인가?** "oracle $f$를 보낸다" ↔ $com_f$ 전송, "점 $u$에서 질의한다" ↔ $f(u)$와 평가 증명 $\pi$ 전송으로 1:1 대응하며, PCS의 binding이 "항상 같은 고정 함수 $f$와 일치한다"는 오라클 성질을 구현해 준다.

##### $\mathcal{F}$-IOP: Setup · Proving $C(x, w) = 0$

- **Setup:** $S(C) \to pp$와 검증자용 오라클 목록 $vp = ([f_0], [f_{-1}], \ldots, [f_{-s}])$를 만든다. 이 다항식들은 회로 $C$의 구조(어떤 게이트, 어떤 배선인지)를 인코딩하며, 컴파일 후에는 몇 개의 짧은 커밋먼트($vp$)로 압축된다.
- **증명 과정:** 증명자가 오라클 $f_1 \in \mathcal{F}$를 보내면 검증자가 무작위 원소 $r_1 \leftarrow \mathbb{F}_p$를 보내고, 이를 $t$라운드 반복한 뒤 마지막에 빠른 검증자 $\mathrm{verify}^{f_{-s}, \ldots, f_t}(x, r_1, \ldots, r_{t-1})$가 오라클들에 몇 점만 질의해 수락 여부를 결정한다. 검증자 메시지가 순수 무작위 원소뿐이므로 강의에서 다루는 public-coin 형태다. 위의 조건 아래 Fiat-Shamir로 비대화형으로 바꾼다.
- **IOP 단계의 성질:**
    - **Completeness:** $\exists w: C(x, w) = 0$이면 수락 확률 1.
    - **무조건적 지식 건전성 (Unconditional Knowledge Soundness):** IOP 모델 자체에서는 추출기 $E$에게 전체 기록 $(x, f_1, r_1, \ldots, r_{t-1}, f_t)$, 즉 오라클 함수 $f_i$의 전체 실체가 그대로 주어지므로 rewinding도 필요 없고 계산적 가정도 필요 없다 (무제한 증명자에 대해서도 성립).
    - **컴파일 후의 변화:** 이 IOP를 PCS로 컴파일하는 순간 암호학적 가정(PCS binding 등)이 들어오면서 건전성이 계산적(computational)으로 바뀌고, 결과물인 SNARK는 Argument가 된다.

#### Poly-IOP 연습 예제 — 부분집합 증명 ($X \subseteq W$)

##### 명제 인코딩 · 프로토콜 · $\mathbb{F}_{11}$ 수치 예제

- **명제:** 공개 집합 $X \subseteq \mathbb{F}_p$, 비밀 witness 집합 $W \subseteq \mathbb{F}_p$에 대해 관계 $C(X, W) = 0 \iff X \subseteq W$ ("나는 $X$를 포함하는 비밀 집합 $W$를 안다")를 증명한다.
- **핵심 대수 아이디어 — 집합을 다항식의 근(roots)으로 인코딩:**

    $$
    f(Z) := \prod_{w \in W} (Z - w) \;\;(\text{증명자만 보유}), \qquad g(Z) := \prod_{x \in X} (Z - x) \;\;(\text{누구나 계산 가능})
    $$

    $$
    X \subseteq W \iff g \text{의 모든 근이 } f \text{의 근} \iff g \mid f \iff \exists\, q(Z) = f(Z)/g(Z) \in \mathbb{F}_p^{(\le d)}[Z]
    $$

- **프로토콜:**
    1. 증명자가 두 오라클 $f, q$를 보낸다.
    2. 검증자가 무작위 점 $r \leftarrow \mathbb{F}_p$를 고른다.
    3. 검증자는 오라클에 질의해 $w = f(r)$과 $q' = q(r)$을 얻고, 직접 $x = g(r)$을 계산한 뒤 $x \cdot q' = w$인지 검사한다. (곧 $f = g \cdot q$에 대한 다항식 동일성 검사다.)
- **수치 예제 ($p = 11$):** $X = \{2, 5\}$, $W = \{2, 3, 5\}$일 때 $f(Z) = (Z - 2)(Z - 3)(Z - 5)$, $g(Z) = (Z - 2)(Z - 5)$, $q(Z) = Z - 3$이다.
    - 검증자가 $r = 7$을 고르면: $w = f(7) = 5 \cdot 4 \cdot 2 = 40 \equiv 7$, $q' = q(7) = 4$, $x = g(7) = 5 \cdot 2 = 10$이고, $x \cdot q' = 10 \cdot 4 = 40 \equiv 7 = w \pmod{11}$로 통과한다.
    - 만약 $W = \{2, 3\}$이면 $5 \notin W$이므로 $g$가 $f$를 나누지 못해 $f = g \cdot q$인 다항식 $q$가 존재하지 않는다.

##### Why Is It Knowledge Sound?

- **건전성:** $f,g,q$의 차수가 각각 $d$ 이하이고 $r$보다 먼저 고정되었다고 하자. $f\ne gq$이면 $f-gq$의 차수는 최대 $2d$이고, Schwartz–Zippel 보조정리에 의해 잘못된 항등식을 받아들일 확률은 $\Pr_r[f(r)=g(r)q(r)]\le 2d/p$다. 이는 나눗셈 관계에 대한 검사다. $f$가 요구된 집합을 올바르게 인코딩했다는 조건까지 이 식 하나로 검사하지는 않는다(29번).
- **IOP 추출기:** 강의 예제처럼 $f(Z)=\prod_{w\in W}(Z-w)$로 주어졌다면 전체 다항식 $f$의 근 집합이 $W$다. 검증자는 한 점만 질의하지만 증명에 쓰는 추출기는 오라클을 나타내는 다항식 전체를 받는다.
- **왜 "인위적(contrived)" 예제인가?** 실제 Plonk 같은 Poly-IOP는 회로의 게이트와 배선 제약을 다항식으로 인코딩하지만, "관계 → 다항식 나눗셈 → 몫 오라클 전송 → 무작위 점 평가 검사"라는 핵심 패턴은 이 예제와 정확히 동일하다.

#### IOP → SNARK 컴파일과 AGM 기반 2단계 추출

##### Compiling an IOP into a SNARK — 1:1 변환표

| IOP 추상 단계 | 컴파일된 SNARK 구현 |
|---|---|
| $P$가 오라클 $f_i$ 전송 | $P$가 커밋먼트 $com_{f_i}$ 전송 (KZG: 군 원소 1개) |
| $V$가 점 $u$에서 $f_i$ 질의 | $P$가 평가값 $f_i(u)$와 평가 증명 $\pi$ 전송 |
| $V$가 무작위 $r_i$ 전송 | Fiat-Shamir: $r_i = H(\text{지금까지의 transcript})$ |
| $vp$ = 회로용 오라클들 | $vp$ = 회로 다항식들의 커밋먼트들 |

- **위 $X \subseteq W$ 예제를 컴파일한 최종 비대화형 증명 $\pi$:**

    $$
    \pi = (com_f,\; com_q,\; f(r),\; q(r),\; \pi_f,\; \pi_q), \qquad r = H(X, com_f, com_q)
    $$

- **결합 보안 정리:** IOP 지식 건전성(무조건적) + PCS binding & extractability + Random Oracle $\implies$ 지식 건전한 SNARK (Argument).

##### 컴파일 후 추출의 난제와 Algebraic Group Model (AGM)

- **컴파일 시 생기는 문제:** IOP 추출기는 다항식 전체를 사용하지만, 컴파일 후 일반 검증자가 받는 것은 짧은 커밋먼트와 몇 점의 평가값 및 증명이다. 커밋먼트 하나가 다항식 계수를 유일하게 정하는 것은 아니다. 강의의 보안 증명에서는 다음 두 단계를 잇는다.
    1. **PCS 추출기:** 증명자의 동작과 보안 모델이 허용하는 정보를 사용해 커밋먼트에 대응하는 다항식을 얻는다. Binding만으로는 이 추출 성질이 따라오지 않는다.
    2. **IOP 추출기:** $f \to w$ (예: $f$의 모든 근 계산)
- **해결책 — Algebraic Group Model (AGM, Fuchsbauer–Kiltz–Loss 2018):**
    - 지식 건전성 정의에서 상대하는 공격자 범위를 "모든 PPT 공격자"에서 "모든 PPT 대수적(algebraic) 공격자"로 제한한다.
    - **대수적 공격자란?** 어떤 군 원소 $Z \in \mathbb{G}$를 출력할 때마다, 자신이 지금까지 받은 군 원소들(예: $gp = (H_0, \ldots, H_d)$)의 어떤 선형결합으로 $Z$를 만들었는지 표현 계수 $(z_0, \ldots, z_d)$를 함께 출력하는 공격자다.

        $$
        Z = z_0 \cdot H_0 + z_1 \cdot H_1 + \cdots + z_d \cdot H_d
        $$

    - **모델의 범위:** AGM에서는 군 원소와 함께 선형결합의 표현을 받는다고 가정한다. 이 표현은 일반 검증자가 공개 커밋먼트만 보고 얻는 정보가 아니다.
- **KZG에 AGM 적용 결과:**
    - 공격자가 $com_f$를 출력할 때 함께 내놓는 선형결합 계수가 곧 다항식의 계수 $(f_0, \ldots, f_d)$이므로, 추출기는 rewinding 없이도 $f(X)$를 바로 읽어낼 수 있다.
    - 추출된 $f(X)$와 다른 값으로 평가 증명 $\pi$를 속이려 하면, $(G, \tau G, \ldots, \tau^d G)$로부터 $\tau$를 계산하는 $q$-DLOG 난제를 풀 수 있게 되어 모순이 발생한다.
- **흔한 오해 주의:** AGM 추출이 가능하다는 말은 "일반 검증자가 공개된 $com_f$ 하나만 보고 다항식 계수 $(f_0, \ldots, f_d)$를 복호화할 수 있다"는 뜻이 절대 아니다! AGM은 보안 증명 모델 안에서 추출기가 공격자의 내부 선형결합 계수를 활용할 수 있도록 정의한 이론적 분석 모델이다.

#### 9주차 확인 문제: Fiat-Shamir와 Poly-IOP

1. KZG는 결정적이라 $com_f = com_g$로 직접 비교할 수 있는데도, 왜 무작위 점 평가 기반 Equality Test 프로토콜이 유용한가?

    → KZG 커밋먼트는 덧셈 준동형($com_f + com_h = com_{f+h}$)은 만족하지만 곱셈 준동형은 아니므로, $com_q, com_h$로부터 같은 군의 $com_{q \cdot h}$를 계산할 수 없다. 따라서 $f = q \cdot h$처럼 곱으로 표현된 다항식 항등식을 검사하려면 무작위 점 $r$에서 $f(r) = q(r) \cdot h(r)$을 평가해 비교할 수 있다.

2. Fiat-Shamir 변환 시 원래 대화형 프로토콜의 건전성 오류가 왜 반드시 negligible이어야 하는가? (1라운드 QR 프로토콜과 다항식 검사를 비교해 설명)

    → 비대화형 환경에서는 사기 증명자가 오프라인에서 입력을 바꿔 가며 유리한 해시 결과가 나올 때까지 반복 시도(grinding)할 수 있고, $Q$번 시도 시 성공 확률은 최대 $Q \cdot (\text{오류})$까지 커진다. 다항식 검사는 오류가 $d/p \approx 2^{-216}$이라 $Q = 2^{80}$번 시도해도 안전하지만, 1라운드 QR 프로토콜(오류 $1/2$)은 평균 2번의 시도로 깨지므로 변환 전에 미리 오류를 negligible로 만들어야 한다.

3. IOP를 PCS로 컴파일해 SNARK를 만들 때, 왜 IOP 추출기만으로는 부족하며 AGM(Algebraic Group Model)이 어떤 역할을 하는가? (그리고 일반 검증자와의 차이점은?)

    → IOP 추출기는 다항식 $f$ 전체를 입력으로 요구하지만, 컴파일 후 증명자는 짧은 커밋먼트 $com_f = f(\tau) G$만 보내며 커밋먼트 하나에서 원래의 계수가 유일하게 정해지지는 않는다. 따라서 PCS 추출기($com_f \to f$)와 IOP 추출기($f \to w$)의 2단계 추출이 필요하다. AGM에서는 대수적 공격자가 $com_f$를 만들 때 사용한 $gp$의 선형결합 계수 $(f_0, \ldots, f_d)$를 추출기가 받아 rewinding 없이 $f$를 복원할 수 있게 해주며, 이는 보안 모델 내 추출기의 능력일 뿐 일반 검증자가 커밋먼트만으로 계수를 복호화할 수 있다는 뜻이 아니다.

</details>

### 11주차. Plonk의 ZeroTest와 순열 검사

더 자세한 설명은 [18번 글](/posts/ai-security-week11-plonk-proof-gadgets/)에 있다.

<details><summary>11주차 정리: 단위근과 소멸 다항식, ZeroTest, ProdCheck, Permutation Check</summary>

IOP 관점과 KZG 곱셈 항등식 검사를 복습하고, 회로 위치를 담는 단위근 집합 $\Omega$와 소멸 다항식 $Z_\Omega(X)$를 세운다. 그 위에 ZeroTest → ProdCheck(누적곱 · 유리함수 확장) → Permutation Check(Lipton's Trick) 순서로 도구를 쌓는다.

#### Proof Gadgets 로드맵 · IOP 뷰 복습 · KZG 곱셈 검사

##### 로드맵과 IOP 뷰 vs. 컴파일 뷰

- **로드맵:** 일반 산술 회로 $C(x, w) = 0$을 검사하려면 크게 두 종류의 질문에 답해야 한다.
    1. "이 다항식이 모든 게이트 위치에서 0인가?" → ZeroTest
    2. "이 배선들의 값이 저 배선들의 값을 재배열(순열)한 것인가?" → ProdCheck → Permutation Check → Prescribed Permutation Check(12주차)
- **표기 통일:** 앞으로는 오라클을 $[f]$로 적고 IOP 뷰(검증자가 오라클 $[f]$에 몇 점만 질의)로 도구를 설계한다. 실제 SNARK로 옮길 때는 9주차의 공식 그대로 $[f] \to com_f$, 질의 → 평가값 + KZG eval proof, 무작위 점 $r$ → Fiat-Shamir 해시로 컴파일한다.

##### KZG에서의 곱셈 항등식 검사

- 같은 설정의 기본형 KZG에서 $f=g$이면 $com_f=com_g$다. 역방향의 근거는 계산적 binding이다. 덧셈과 공개 스칼라배는 커밋먼트끼리 계산할 수 있지만, 곱의 커밋먼트까지 같은 군 안에서 얻는 연산은 제공되지 않는다.
- **예:** 검증자가 $[f], [g_1], [g_2], [g_3]$ (모두 차수 $\le d$)을 들고 $f = g_1 g_2 g_3$를 검사하려면, 무작위 점 $r \leftarrow \mathbb{F}_p$에서 4개를 모두 질의해 $f(r) = g_1(r)\, g_2(r)\, g_3(r)$인지 확인한다.
- **건전성 오류:** 우변의 차수가 최대 $3d$이므로, Schwartz-Zippel 보조정리에 의해 $3d/p$가 negligible이면 건전하다.

#### 단위근 집합 $\Omega$ · 소멸 다항식 $Z_\Omega$ · ZeroTest

##### $\Omega$의 선택: 원시 $k$차 단위근(Roots of Unity)과 소멸 다항식

- **3대 도구 목표:** 크기 $k$인 부분집합 $\Omega \subseteq \mathbb{F}_p$와 차수 한계가 $d \ge k$인 다항식 $f$에 대해 아래 세 작업을 효율적으로 검사한다.
    1. **ZeroTest:** 모든 $a \in \Omega$에서 $f(a) = 0$ (Plonk 핵심)
    2. **SumCheck:** $\sum_{a \in \Omega} f(a) = 0$ (참고: Plonk에서는 사용하지 않음)
    3. **ProdCheck:** $\prod_{a \in \Omega} f(a) = 1$ (Plonk 핵심)
- **주의:** "$\Omega$ 위에서 0이다"(지정된 $k$개 점에서 모두 0)는 것은 "$f$가 항등적으로 영다항식이다"보다 훨씬 약한 조건이다. (예: $X^k - 1$은 $\Omega$에서 모두 0이지만 영다항식이 아니다.)
- **왜 하필 단위근(Roots of Unity)을 쓰는가?:**
    - $\omega \in \mathbb{F}_p$가 $\omega^k = 1$이고 모든 $0 < j < k$에 대해 $\omega^j \neq 1$이면 원시 $k$차 단위근(primitive $k$-th root of unity)이라 한다. (주의: $\omega = 1$은 $1^4 = 1$이지만 위수가 1이므로 원시 4차 단위근이 아니다.)
    - 이들이 만드는 크기 $k$인 곱셈 부분군 $\Omega = \{1, \omega, \omega^2, \ldots, \omega^{k-1}\}$은 $k \mid (p - 1)$일 때만 존재한다. 그래서 SNARK 친화적 유한체는 $p - 1$이 $2^{32}$ 같은 큰 2의 거듭제곱으로 나누어떨어지도록 고른다.
    - $\Omega$가 주는 두 가지 마법:
        1. **순환 이동(Rotation):** $\omega$를 곱하면 $\omega \cdot \omega^i = \omega^{i+1}$로 다음 칸으로 이동하고, 끝 원소에서는 $\omega \cdot \omega^{k-1} = \omega^k = 1$로 다시 첫 칸으로 돌아온다(wrap-around). (뒤의 ProdCheck와 Plonk 게이트 행 이동에 결정적!)
        2. **소멸 다항식(Vanishing Polynomial)의 초고속 계산:** $\Omega$의 원소들을 정확히 근으로 갖는 최소 차수 다항식 $Z_\Omega(X) := \prod_{a \in \Omega} (X - a)$가 단위근 집합에서는 놀랍게도 단 두 항으로 접힌다.

            $$
            Z_\Omega(X) = \prod_{i=0}^{k-1} (X - \omega^i) = X^k - 1
            $$

    - **검증자 이득:** 정의대로 $k$개 인수를 곱하면 $O(k)$번의 연산이 든다. 여기서는 반복 제곱(repeated squaring)으로 $r^k$를 구한 뒤 1을 빼면 되므로 $O(\log k)$번의 연산이면 된다. 검증자는 $\Omega$의 원소를 일일이 읽을 필요가 없다.
    - **예 ($p = 17, \omega = 4, k = 4$):** $\Omega = \{1, 4, 16, 13\}$이고 $(X-1)(X-4)(X-16)(X-13) \equiv X^4 - 1 \pmod{17}$.

##### ZeroTest: 보조정리 · 프로토콜 · 보안성과 비용

- **핵심 보조정리:** KZG 평가 증명($f(u) = 0 \iff (X-u) \mid f$)을 $\Omega$의 모든 점 $k$개에 한꺼번에 적용한 것이다.

    $$
    \forall a \in \Omega,\; f(a) = 0 \iff Z_\Omega(X) \mid f(X) \iff \exists\, q(X) \in \mathbb{F}_p^{(\le d)}[X] \text{ s.t. } f(X) = q(X) \cdot Z_\Omega(X)
    $$

- **ZeroTest 프로토콜:** 검증자는 이미 $[f]$를 가지고 있다.
    1. 증명자가 몫 다항식 $q(X) = f(X) / (X^k - 1)$을 계산해 오라클 $[q]$를 먼저 보낸다 ($r$이 정해지기 전에 반드시 고정!).
    2. 검증자가 무작위 점 $r \leftarrow \mathbb{F}_p$를 뽑아 보낸다.
    3. 검증자는 $[f], [q]$에 $r$을 질의해 $f(r), q(r)$을 얻고, 직접 $Z_\Omega(r) = r^k - 1$을 계산한 뒤 $f(r) = q(r) \cdot (r^k - 1)$이면 수락한다.
- **보안성과 비용:**
    - **Completeness:** $f$가 $\Omega$에서 0이면 $q$가 존재해 모든 $r$에서 등식이 성립한다.
    - **Soundness:** $f$가 $\Omega$의 어떤 점에서 0이 아니면 차수 $d$ 이하인 어떤 $q$에 대해서도 $f - q \cdot Z_\Omega$는 차수 $\le d + k$인 0이 아닌 다항식이다. Schwartz-Zippel에 의해 통과 확률은 다음과 같다.

        $$
        \Pr[\text{check passes}] \le \frac{d + k}{p} \le \frac{2d}{p}
        $$

    - **비용:** 검증자 시간 $O(\log k)$ + 질의 2회(KZG batch proof로 1회 수준으로 압축 가능). 증명자 시간은 $q(X)$ 계산과 커밋이 지배한다.
- **이 조건이 빠지면 뭐가 망가지는가?**
    - $q$를 고정하기 전에 $r$이 먼저 공개되면 증명자가 $r$에 맞춰 조작된 몫을 고를 수 있어 건전성이 깨진다.

#### ProdCheck (누적곱 다항식과 유리함수 확장)

##### 목표와 핵심 보조정리 — 누적곱 다항식 $t(X)$

- **목표:** 검증자가 $k$개 값을 일일이 곱하지 않고도 $\prod_{a \in \Omega}f(a)=1$인지 확인하게 한다.
- **아이디어 — Accumulator Polynomial $t(X)$:** $\Omega$의 각 위치까지의 누적곱(running product)을 저장하는 다항식 $t \in \mathbb{F}_p^{(\le k)}[X]$를 보간(interpolation)한다.

    $$
    t(1) = f(1), \qquad t(\omega^s) = \prod_{i=0}^{s} f(\omega^i) \quad (s = 1, \ldots, k-1)
    $$

- **예 ($p = 17, \omega = 4, k = 4$):**

| $x \in \Omega$ | $1$ | $\omega = 4$ | $\omega^2 = 16$ | $\omega^3 = 13$ |
|---|---|---|---|---|
| $f(x)$ | $2$ | $3$ | $5$ | $4$ |
| $t(x)$ | $2$ | $6$ | $30 \equiv 13$ | $52 \equiv 1$ |

- **핵심 보조정리:** 어떤 다항식 $t(X)$가 아래 두 조건을 만족하기만 하면 반드시 $\prod_{a \in \Omega} f(a) = 1$이 성립한다.
    1. **경계 조건:** $t(\omega^{k-1}) = 1$
    2. **순환 관계(Recurrence):** 모든 $x \in \Omega$에 대해 $t(\omega \cdot x) - t(x) \cdot f(\omega \cdot x) = 0$
- **증명 스케치 (Wrap-around의 마법):**
    - 먼저 $x = \omega^{k-1}$에 조건 (2)를 대입하면 $\omega \cdot \omega^{k-1} = 1$ (wrap-around!)이므로 다음이 된다.

        $$
        t(1) = t(\omega^{k-1}) \cdot f(1) = 1 \cdot f(1) = f(1) \qquad (\text{조건 (1) 사용})
        $$

    - 이어서 나머지 점 $x = 1, \omega, \ldots, \omega^{k-2}$에 조건 (2)를 차례로 적용하면 $t(\omega^s) = t(\omega^{s-1}) \cdot f(\omega^s)$가 되어 마지막 항이 전체 곱 $t(\omega^{k-1}) = \prod_{a \in \Omega} f(a)$가 된다.
    - 다시 조건 (1) $t(\omega^{k-1}) = 1$과 합치면 결국 $\prod_{a \in \Omega} f(a) = 1$이 증명된다.
    - (주의: 다른 문헌에서는 $t(1) = 1$로 시작하는 관례도 있지만, 여기서는 첫 값 $f(1)$을 이미 곱한 누적곱을 쓰므로 경계값이 마지막 위치 $\omega^{k-1}$에 놓인다.)
- **이 조건이 빠지면 뭐가 망가지는가?:**
    - **조건 (1) $t(\omega^{k-1}) = 1$ (경계 조건)이 빠지면:** 증명자가 $t(X) \equiv 0$ (영다항식)을 보내면, $f$의 전체 곱이 무엇이든 모든 $x \in \Omega$에서 $0 - 0 \cdot f(\omega x) = 0$으로 조건 (2)를 자명하게 통과해 버린다! 경계 조건 $t(\omega^{k-1}) = 1$이 이 치명적 반례($t \equiv 0$)를 원천 봉쇄한다. (0이 아닌 상수배 $c \cdot t$도 조건 (2)를 만족하지만, 한 바퀴 돌면 $t(1) = t(1) \cdot \prod_{a \in \Omega} f(a)$이므로 이때는 전체 곱이 실제로 1이다. 그래서 거짓을 통과시키는 반례는 $\Omega$ 위에서 $t = 0$인 경우뿐이다.)

##### ProdCheck 프로토콜과 비용

조건 (2)는 새 다항식 $t_1(X) := t(\omega \cdot X) - t(X) \cdot f(\omega \cdot X)$에 대한 $\Omega$ 위의 ZeroTest다.

- **프로토콜 절차:**
    1. 증명자가 $t(X) \in \mathbb{F}_p^{(\le k)}[X]$와 아래 몫 다항식을 계산해 두 오라클 $[t], [q]$를 먼저 보낸다.

        $$
        q(X) = \frac{t(\omega \cdot X) - t(X) \cdot f(\omega \cdot X)}{X^k - 1} \in \mathbb{F}_p^{(\le d)}[X]
        $$

    2. 검증자가 무작위 점 $r \leftarrow \mathbb{F}_p$를 뽑아 보낸다.
    3. 검증자는 총 5번 질의하여 $t(\omega^{k-1}), t(r), t(\omega r), q(r), f(\omega r)$을 얻는다.
    4. 검증자는 아래 두 식을 모두 만족하면 수락한다.

        $$
        t(\omega^{k-1}) = 1, \qquad t(\omega r) - t(r) \cdot f(\omega r) = q(r) \cdot (r^k - 1)
        $$

- **비용:**
    - 증명 크기: 커밋먼트 2개($[t], [q]$) + 평가값 5개
    - 검증자 시간: $O(\log k)$ ($r^k - 1$ 계산)
    - 증명자 시간: $O(k \log k)$ ($d=O(k)$이고 NTT를 쓰는 강의의 비용 모형에서 $t$ 보간 및 $X^k - 1$ 나눗셈)
    - Public-coin이므로 Fiat-Shamir 적용 가능.

##### 유리함수(Rational Function) 버전 ProdCheck

- **목표:** 검증자가 $[f], [g]$를 갖고 있고 $g$가 $\Omega$ 위에서 0이 아닐 때, 비율의 곱 $\prod_{a \in \Omega} (f(a)/g(a)) = 1$을 증명한다.
- **누적곱 정의:** 유한체 안에서 나눗셈(역원 곱)을 이용해 $t(\omega^s) = \prod_{i=0}^{s} (f(\omega^i)/g(\omega^i))$로 보간한다.
- **나눗셈 제거 트릭 (양변에 $g(\omega x)$ 곱하기):** 분수 형태 그대로는 다항식 ZeroTest를 할 수 없으므로, 순환식 $t(\omega x) = t(x) \cdot (f(\omega x)/g(\omega x))$의 양변에 $g(\omega x)$를 곱해 다항식 등식으로 바꾼다.
    1. **경계 조건:** $t(\omega^{k-1}) = 1$
    2. **순환 관계 (ZeroTest):** 모든 $x \in \Omega$에 대해 $t(\omega \cdot x) \cdot g(\omega \cdot x) - t(x) \cdot f(\omega \cdot x) = 0$
- **이 조건이 빠지면 뭐가 망가지는가?:** 식에서 분모를 곱해 없앴다고 해서 "$g$가 $\Omega$에서 0이 아니다"라는 조건이 사라지는 것은 아니다. 만약 $f \equiv 0$, $g \equiv 0$, $t \equiv 1$이면 곱해 둔 두 조건을 모두 통과하지만 원래의 $f/g$는 정의조차 되지 않는다.

#### Permutation Check (순열 검사 — Lipton's Trick)

##### 다중집합(Multiset) 동치와 Lipton's Trick

- **목표:** 검증자가 $[f], [g]$를 갖고 있을 때, 두 평가 벡터 $(f(1), f(\omega), \ldots, f(\omega^{k-1}))$와 $(g(1), g(\omega), \ldots, g(\omega^{k-1}))$가 서로 순열(permutation)임을 증명한다.
    - 즉, 단순 집합이 아니라 원소의 중복 횟수까지 같은 다중집합(multiset)으로 동일해야 한다. (예: $(2, 2, 3)$과 $(2, 3, 3)$은 원소 종류는 같지만 순열이 아니다.)
- **핵심 아이디어 — 다중집합을 다항식의 근으로 인코딩:** 9주차의 $X \subseteq W$ 예제와 똑같은 발상이다.

    $$
    \hat{f}(Y) := \prod_{a \in \Omega} (Y - f(a)), \qquad \hat{g}(Y) := \prod_{a \in \Omega} (Y - g(a))
    $$

    - 다항식은 일차인수로 유일하게 인수분해되고 곱셈은 교환법칙이 성립하므로, $\hat{f}(Y) = \hat{g}(Y) \iff g(\Omega)$가 $f(\Omega)$의 순열이다. (각 근의 중복도 = 다중집합에서 등장 횟수!)
- **Lipton's Trick (1989) — ProdCheck로 환원:**
    - 다항식 $\hat{f}(Y)$와 $\hat{g}(Y)$가 같은지 확인하려면 Schwartz-Zippel에 따라 검증자가 무작위 점 $\beta \leftarrow \mathbb{F}_p$ (뒤의 평가점 $r$과 구분하려고 $\beta$로 적는다)를 하나 뽑아 $\hat{f}(\beta) = \hat{g}(\beta)$인지 검사하면 된다.
    - **왜 여기서 ProdCheck를 쓰는가?:** 검증자가 $\hat{f}(\beta) = \prod_{a \in \Omega}(\beta - f(a))$를 직접 계산하려면 $f$의 값 $k$개를 모두 질의해야 한다($\hat{g}(\beta)$도 마찬가지). 검증자에게는 $[f], [g]$만 있고 $\hat{f}, \hat{g}$의 오라클은 없으므로 $\hat{f}(\beta)$를 한 번에 질의할 수도 없다. 그래서 곱의 계산은 증명자가 하고, 두 곱이 같다는 것을 ProdCheck로 증명한다. 질의는 $k$와 관계없이 6번으로 끝난다.
    - 분모가 0이 아닌 한, $\hat{f}(\beta) = \hat{g}(\beta)$는 정확히 아래의 유리함수 ProdCheck와 동치다.

        $$
        \frac{\hat{f}(\beta)}{\hat{g}(\beta)} = \prod_{a \in \Omega} \frac{\beta - f(a)}{\beta - g(a)} = 1
        $$

- **프로토콜 실행 순서 (반드시 이 순서를 지켜야 함!):**
    1. 증명자가 원래 다항식 $[f], [g]$를 먼저 고정한다.
    2. 검증자가 무작위 원소 $\beta \leftarrow \mathbb{F}_p$를 보낸다.
    3. 증명자는 고정된 $\beta$에 대해 $F_\beta(X) = \beta - f(X)$, $G_\beta(X) = \beta - g(X)$의 비율 누적곱 $t(X)$와 몫 $q(X)$를 계산해 $[t], [q]$를 보낸다.
    4. 검증자가 ProdCheck용 새 무작위 평가점 $r \leftarrow \mathbb{F}_p$를 뽑아 경계값 $t(\omega^{k-1}) = 1$과 순환 ZeroTest 식을 검사한다. (비용: 커밋먼트 2개 + 평가값 6개 — 기존 5개에서 $g(\omega r)$이 추가되어 6개!)
- **한계와 12주차로의 연결:** 여기까지의 Permutation Check는 "$f(\Omega)$와 $g(\Omega)$가 아무 순열로든 같은 다중집합인가"만 검사한다. 실제 회로 배선("게이트 3의 출력이 정확히 게이트 7의 입력과 같다")을 검증하려면 지정된 순열 $W$에 대해 $f(y) = g(W(y))$를 검사해야 하며, 이것이 바로 12주차의 Prescribed Permutation Check다.

#### 11주차 확인 문제

1. Plonk에서 검사 지점 집합 $\Omega$로 임의의 $k$개 점이 아니라 원시 $k$차 단위근 $\omega$가 생성하는 부분군 $\{1, \omega, \ldots, \omega^{k-1}\}$을 쓰는 이유 2가지는?

    → ① 소멸 다항식이 $Z_\Omega(X) = X^k - 1$로 단순화되어 검증자가 $\Omega$ 전체를 읽지 않고 반복 제곱으로 $O(\log k)$ 시간에 직접 $Z_\Omega(r)$을 계산할 수 있고, ② $\omega$를 곱할 때마다 다음 원소로 순환 이동($\omega \cdot \omega^{k-1} = 1$, wrap-around)하므로 ProdCheck의 누적곱 순환식과 Plonk 게이트 행 이동을 간결한 다항식 항등식으로 쓸 수 있기 때문이다.

2. ProdCheck에서 두 조건 중 경계 조건 $t(\omega^{k-1}) = 1$을 빼고 순환 조건 $t(\omega x) - t(x) f(\omega x) = 0$만 검사하면 왜 건전성이 깨지는가? (반례 제시)

    → 증명자가 항등적으로 0인 다항식 $t(X) \equiv 0$을 제출하면, $\prod_{a \in \Omega} f(a)$가 1이 아니더라도 모든 $x \in \Omega$에서 $0 - 0 \cdot f(\omega x) = 0$을 만족해 통과하기 때문이다. 또한 $t(\omega^{k-1}) = 1$은 $x = \omega^{k-1}$에서의 wrap-around 식 $t(1) = t(\omega^{k-1}) f(1)$을 통해 $t(1) = f(1)$이 되도록 시작점까지 동시에 고정하는 역할을 한다.

3. 유리함수 ProdCheck에서 나눗셈을 없애기 위해 $t(\omega x) g(\omega x) - t(x) f(\omega x) = 0$으로 바꿀 때 주의할 점은 무엇이며, Lipton's Trick이 순열 검사를 어떻게 유리함수 ProdCheck로 환원하는지 설명하시오.

    → 분모를 곱해 없애더라도 $g$가 $\Omega$ 위에서 0이 되지 않는다는 전제 조건은 유지되어야 한다(예: $f \equiv g \equiv 0$, $t \equiv 1$이면 식은 통과하지만 비율은 미정의). 순열 검사에서는 두 다중집합을 근으로 갖는 다항식 $\hat{f}(Y) = \prod (Y - f(a))$와 $\hat{g}(Y) = \prod (Y - g(a))$가 항등적으로 같음($\iff$ 서로 순열)을 보이기 위해, 무작위 $\beta \leftarrow \mathbb{F}_p$를 뽑고 $\hat{g}(\beta)\ne 0$일 때 $\hat{f}(\beta)/\hat{g}(\beta) = \prod_{a \in \Omega} \frac{\beta - f(a)}{\beta - g(a)} = 1$인지 유리함수 ProdCheck로 검증한다.

</details>

### 12주차. Plonk의 지정 순열 검사와 전체 Poly-IOP

더 자세한 설명은 [19번 글](/posts/ai-security-week12-plonk-poly-iop/)에 있다.

<details><summary>12주차 정리: 지정 순열 검사, 계산 trace, 4가지 검사, Untrusted Setup</summary>

11주차의 순열 검사를 회로 배선에 쓸 수 있는 Prescribed Permutation Check(지정 순열 검사)로 바꾼다. 그다음 회로 계산 전체를 단일 다항식 $T(X)$에 인코딩하고, $T(X)$가 올바른 계산 기록임을 공개 입력 · 게이트 · 배선 · 출력의 4가지 검사로 확인한 뒤, 전체 PLONK의 보안 정리와 Untrusted Setup의 의미를 본다.

#### Prescribed Permutation Check (지정 순열 검사)

##### 목표와 Naive ZeroTest가 실패하는 이유

- **목표:** $\Omega$ 위의 고정된 순열(전단사) $W: \Omega \to \Omega$를 다항식 오라클 $[W]$로 갖고 있을 때, 검증자($[f], [g], [W]$ 보유)에게 아래 식을 증명한다.

    $$
    \forall y \in \Omega, \quad f(y) = g(W(y))
    $$

    - **11주차와의 차이:** 11주차는 "아무 순열로든 다중집합이 같다"였지만, 여기서는 회로가 지정한 바로 그 순열 $W$대로 옮겨졌음을 검사한다.
- **Naive 접근법이 망하는 이유:** 가장 먼저 떠오르는 방법은 $f(y) - g(W(y)) = 0$을 $\Omega$ 위에서 바로 ZeroTest하는 것이다.
    - **치명적 문제:** 차수 $k$인 두 다항식을 합성한 $g(W(X))$는 차수가 최대 $k^2$까지 폭발한다.
    - 그러면 증명자가 차수 $k^2$인 다항식과 몫을 다뤄야 하므로 증명자 시간이 $O(k^2)$ (이차 시간)으로 폭증한다 (목표는 준선형(quasi-linear) 시간!).
    - **해결 전략:** 차수 $k^2$ 합성 대신, 차수 $\approx 2k$인 다항식들의 유리함수 ProdCheck로 환원한다.

##### 핵심 관찰(순서쌍 순열)과 2변수 다항식 인코딩

- **핵심 관찰 (좌표와 값의 순서쌍 묶기):**

    $$
    (W(a), f(a))_{a \in \Omega} \text{가 } (a, g(a))_{a \in \Omega} \text{의 순열} \iff \forall y \in \Omega,\; f(y) = g(W(y))
    $$

    - **이유:** $W$가 $\Omega \to \Omega$ 전단사이므로, 왼쪽의 각 쌍 $(W(y), f(y))$는 첫 번째 좌표가 같은 오른쪽 쌍 $(a, g(a))$ ($a = W(y)$)와 반드시 1:1 매칭되어야 하고, 따라서 두 번째 좌표끼리 같아져 $f(y) = g(W(y))$가 강제된다.
    - **순열 방향 주의:** $W$를 왼쪽 쌍 $(W(a), f(a))$에 붙이면 $f(y) = g(W(y))$가 되며, $W$를 붙이는 쪽을 바꾸면 역순열 $W^{-1}$에 대한 주장이 된다.
- **2변수 다항식으로 순서쌍 묶기:** 두 값의 쌍 $(u, v)$를 하나의 일차식 $X - Y \cdot u - v$로 인코딩하여 두 개의 2변수 다항식(전체 차수 $k$)을 정의한다.

    $$
    \hat{f}(X, Y) := \prod_{a \in \Omega} (X - Y \cdot W(a) - f(a)), \qquad \hat{g}(X, Y) := \prod_{a \in \Omega} (X - Y \cdot a - g(a))
    $$

- **핵심 보조정리:** $\mathbb{F}_p[X, Y]$는 유일 인수분해 정역(UFD)이므로, 각 일차인수 $X - Y \cdot u - v$가 정확히 하나의 순서쌍 $(u, v)$에 대응한다. 즉,

    $$
    \hat{f}(X, Y) = \hat{g}(X, Y) \iff (W(a), f(a))_{a \in \Omega} \text{가 } (a, g(a))_{a \in \Omega} \text{의 순열}
    $$

    - **변수 $Y$의 역할:** 순서쌍의 두 좌표 $(u, v)$를 하나의 인수 안에 서로 섞이지 않게 접착("glue")해 주는 역할을 한다.

##### 완성된 프로토콜과 4대 가젯 계층 요약

- **프로토콜:**
    1. 지정 순열 $W$가 주어지고 $[f],[g]$가 고정된 뒤, 검증자가 두 개의 무작위 원소 $r, s \leftarrow \mathbb{F}_p$를 뽑아 보낸다. (뒤의 평가점 $r$과 기호가 겹치지 않도록 이 두 challenge를 $\beta, \gamma$로 적기도 한다.)
    2. 모든 $a\in\Omega$에서 $r-sa-g(a)\ne 0$일 때, 증명자와 검증자는 $\hat{f}(r, s) = \hat{g}(r, s)$를 아래의 유리함수 ProdCheck로 검증한다.

        $$
        \prod_{a \in \Omega} \frac{r - s \cdot W(a) - f(a)}{r - s \cdot a - g(a)} = 1
        $$

- **보안성과 비용:** 강의는 $2d/p$가 negligible일 것을 가정한다. $d$는 $f,g$의 차수 한계이고 $k=|\Omega|\le d$다. 두 변수의 항등식 검사에는 SZDL 보조정리를 적용하고, 뒤의 ProdCheck에는 새 무작위 점을 쓴다. $2d/p$를 모든 단계의 오류를 합한 정확한 확률로 해석하지 않는다(39번). $d$와 $k$가 비슷하면 차수 약 $2k$인 다항식만 다뤄 증명 시간이 준선형(quasi-linear)이다.
- **Proof Gadgets 계층 요약 (기본 도구인 계층 0 + 4대 가젯):**

| 계층 | 가젯 | 증명하는 내용 | 핵심 구성 원리 |
|---|---|---|---|
| 0 | Polynomial Equality Test | $f = g$ (곱 포함) | 무작위 점 평가 + Schwartz-Zippel |
| 1 | ZeroTest on $\Omega$ | $\forall a \in \Omega,\; f(a) = 0$ | 소멸 다항식 $Z_\Omega = X^k - 1$로 나눗셈 |
| 2 | ProdCheck | $\prod_{a \in \Omega} f(a) = 1$ | 누적곱 다항식 $t(X)$ + ZeroTest |
| 3 | Permutation Check | $f(\Omega)$와 $g(\Omega)$가 순열 | Lipton's Trick + 유리함수 ProdCheck |
| 4 | Prescribed Permutation Check | $\forall y \in \Omega,\; f(y) = g(W(y))$ | 2변수 순서쌍 인코딩 + 유리함수 ProdCheck |

#### PLONK Step 1 — 회로 계산 전체를 단일 다항식 $T(X)$로

##### PLONK의 2단계 전략과 예제 회로 Trace

- **PLONK (Gabizon–Williamson–Ciobotaru, 2019):** 임의의 산술 회로 $C(x, w)$에 대한 Poly-IOP다.
    - **Step 1:** 회로의 모든 계산 과정을 표(Computation Trace)로 적고 단일 다항식 $T(X)$ 하나에 보간해 인코딩한다.
    - **Step 2:** $T(X)$가 올바른 trace임을 ZeroTest(게이트·입력)와 Prescribed Permutation Check(배선)로 증명한다.
- **예제 회로:** fan-in 2 회로 $(x_1 + x_2)(x_2 + w_1)$
    - 공개 입력 $x_1 = 5$, $x_2 = 6$, 공개 출력 $y = 77$, 비밀 witness $w_1 = 1$.
    - 명제: "$(x_1 + x_2)(x_2 + w_1) = 77$을 만족하는 비밀 $w_1$을 안다."

| 행 | 첫째 (Left Input) | 둘째 (Right Input) | 셋째 (Output) | 비고 |
|---|---|---|---|---|
| Inputs | $5$ ($x_1$) | $6$ ($x_2$) | $1$ ($w_1$) | 입력 행은 공개+비밀 입력값 |
| Gate 0 ($+$) | $5$ | $6$ | $11$ | $x_1 + x_2$ |
| Gate 1 ($+$) | $6$ | $1$ | $7$ | $x_2 + w_1$ |
| Gate 2 ($\times$) | $11$ | $7$ | $77$ | 최종 출력 |

- Trace는 중간 게이트 값까지 담은 계산의 완전한 기록이므로, trace를 검사하는 것이 곧 회로를 검사하는 것이다.

##### $T(X)$의 파라미터와 인코딩 규칙

- **파라미터:**
    - $|C|$ = 게이트 수 (예제: 3), $|I| = |I_x| + |I_w|$ = 전체 입력 수 (예제: $2 + 1 = 3$)
    - 총 셀 개수: $d := 3|C| + |I|$ (게이트당 3칸 + 입력당 1칸, 예제에서는 $d = 3 \cdot 3 + 3 = 12$)
    - 평가 집합: 원시 $d$차 단위근 $\omega$로 만든 $\Omega = \{1, \omega, \omega^2, \ldots, \omega^{d-1}\}$
- **인코딩 규칙 (음수 지수 = $\Omega$의 뒤쪽!):**
    - **모든 입력 ($j = 1, \ldots, |I|$):** $T(\omega^{-j}) = \text{input } \#j$ (여기서 $\omega^{-j} = \omega^{d - j}$로 $\Omega$의 끝부분에 배치)
    - **모든 게이트 ($l = 0, \ldots, |C| - 1$):** $y = \omega^{3l}$을 시작점으로 연속된 3칸에 배치한다.
        - $T(\omega^{3l})$ = 게이트 $l$의 왼쪽 입력
        - $T(\omega^{3l+1})$ = 게이트 $l$의 오른쪽 입력
        - $T(\omega^{3l+2})$ = 게이트 $l$의 출력
    - **왜 연속된 3칸 $(y, \omega y, \omega^2 y)$인가?** 시작점 $y = \omega^{3l}$에 $\omega$만 한 번, 두 번 곱하면 같은 게이트의 오른쪽 입력 $T(\omega y)$와 출력 $T(\omega^2 y)$를 즉시 읽어 올 수 있기 때문이다!
- **예제 인코딩과 비용:** 12개 점을 보간하므로 $\deg(T) \le 11$ (프로토콜 허용 한계 $d = 12$)이며, 증명자는 FFT(NTT)를 이용해 $O(d \log d)$ 시간에 $T(X)$의 계수를 계산한다.

#### PLONK Step 2 — $T(X)$의 4가지 유효성 검사

증명자가 $[T]$를 보낸 뒤, $T$가 올바른 계산 기록임을 아래 4가지 조건으로 증명한다.

여기서는 (1) 입력 · (2) 게이트 · (3) 배선 · (4) 출력으로 번호를 붙인다. 뒤의 총정리 표는 게이트가 (1), 입력이 (2)로 순서가 바뀌어 있다.

##### 조건 (4) 최종 출력 검사

- 마지막 게이트의 출력 위치인 $\omega^{3|C|-1}$에서 단 한 번의 평가 질의로 확인한다.

    $$
    T(\omega^{3|C|-1}) = 0 \qquad (\text{또는 공개 출력 } y,\ \text{예제에서는 } T(\omega^8) = 77)
    $$

- $C(x, w) = y$는 $C(x, w) - y = 0$과 동치이므로 일반성을 잃지 않는다.

##### 조건 (1) 공개 입력 일치 검사 — Input ZeroTest

- **방법:** 증명자와 검증자 모두 공개 입력 $x$만을 보간한 다항식 $v(X) \in \mathbb{F}_p^{(\le |I_x|)}[X]$를 직접 만든다 ($j = 1, \ldots, |I_x|$에 대해 $v(\omega^{-j}) = x_j$, 예제에서는 $v(\omega^{-1}) = 5$, $v(\omega^{-2}) = 6$).
    - 검증자가 필요한 값은 평가점에서의 $v(r)$다. 보간에 필요한 가중치를 미리 준비하면 공개 입력 크기 $|I_x|$에 비례하는 시간에 계산할 수 있다.
- **검사:** 공개 입력 위치 집합 $\Omega_{inp} := \{\omega^{-1}, \ldots, \omega^{-|I_x|}\}$ 위에서 ZeroTest를 수행한다.

    $$
    \forall y \in \Omega_{inp},\; T(y) - v(y) = 0 \;\;\rightsquigarrow\;\; T(r) - v(r) = q_{inp}(r) \cdot Z_{\Omega_{inp}}(r)
    $$

- **핵심 주의 (이 조건이 빠지면 / 잘못 적용되면?):**
    - 오직 공개 입력 칸만 검사한다! Witness 칸(예제: $T(\omega^{-3}) = w_1$)은 $v(X)$에 넣지 않으며 제약하지 않는다. 증명자는 그 칸에 어떤 witness든 넣을 수 있고, 뒤의 게이트·배선 검사가 그 witness가 실제로 $C(x, w) = y$를 만족하게 묶어 준다.

##### 조건 (2) 모든 게이트 연산 검사 — Selector $S(X)$와 Gate Identity

- **아이디어 — 선택자 다항식 (Selector Polynomial $S(X)$):** 각 게이트 $l = 0, \ldots, |C| - 1$의 시작 위치 $\omega^{3l}$에 게이트 종류를 인코딩한다.
    - 게이트 $l$이 덧셈($+$)이면 $S(\omega^{3l}) = 1$
    - 게이트 $l$이 곱셈($\times$)이면 $S(\omega^{3l}) = 0$
    - 예제: $S(\omega^0) = 1$ ($+$), $S(\omega^3) = 1$ ($+$), $S(\omega^6) = 0$ ($\times$).
    - $S(X)$는 입력 $(x, w)$와 무관하게 오직 회로 $C$의 구조에만 의존하므로 전처리 $\mathrm{Setup}(C)$에서 미리 만들어 검증자에게 $[S]$로 넘긴다.
- **Gate Identity:** 게이트 시작점 집합 $\Omega_{gates} := \{1, \omega^3, \omega^6, \ldots, \omega^{3(|C|-1)}\}$ 위의 모든 $y$에 대해 아래 식이 0임을 ZeroTest로 증명한다.

    $$
    S(y) \cdot [T(y) + T(\omega y)] + (1 - S(y)) \cdot T(y) \cdot T(\omega y) - T(\omega^2 y) = 0, \qquad \forall y \in \Omega_{gates}
    $$

    - $S(y) = 1$일 때: $[T(y) + T(\omega y)] - T(\omega^2 y) = 0$ (덧셈 게이트 검사)
    - $S(y) = 0$일 때: $T(y) \cdot T(\omega y) - T(\omega^2 y) = 0$ (곱셈 게이트 검사)
    - 게이트 식의 좌변을 $A(y)$라 하자. 증명자가 몫 $q_{\rm gate}$를 먼저 고정한다. 검증자는 $S(r),T(r),T(\omega r),T(\omega^2r)$로 $A(r)$을 계산하고 $A(r)=q_{\rm gate}(r)Z_{\Omega_{\rm gates}}(r)$인지 확인한다. 임의의 $r$에서 $A(r)=0$을 요구하는 검사가 아니다.
- **이 조건이 빠지면 뭐가 망가지는가?** 게이트 검사의 차수는 $(1 - S(y))\, T(y)\, T(\omega y)$ 항 때문에 최대 $3d$까지 올라간다. 또한 ZeroTest 집합은 $\Omega$ 전체가 아니라 반드시 $\Omega_{gates}$여야 한다($\omega^1, \omega^2$ 같은 게이트 중간 칸에서는 이 식이 일반적으로 0이 아니기 때문)!

##### 조건 (3) 배선 일관성 검사 — Wiring as a Prescribed Permutation $W(X)$

- **왜 배선 검사가 필수인가?:** 조건 (1), (2), (4)만 통과해도, 악의적 증명자가 같은 전선(wire)에 연결된 두 칸에 서로 다른 가짜 숫자를 채워 넣어 각 게이트 식만 따로따로 맞추고 통과할 수 있다!
- **예제의 Wire 제약 5줄:**
    - $T(\omega^{-1}) = T(\omega^0)$ ($x_1$ → Gate 0 왼쪽)
    - $T(\omega^{-2}) = T(\omega^1) = T(\omega^3)$ ($x_2$ → Gate 0 오른쪽, Gate 1 왼쪽)
    - $T(\omega^{-3}) = T(\omega^4)$ ($w_1$ → Gate 1 오른쪽)
    - $T(\omega^2) = T(\omega^6)$ (Gate 0 출력 → Gate 2 왼쪽)
    - $T(\omega^5) = T(\omega^7)$ (Gate 1 출력 → Gate 2 오른쪽)
- **순환 치환(Cycle) 트릭:** 값이 같아야 하는 위치들의 묶음마다 한 바퀴 도는 순환(cycle)이 되도록 순열 $W: \Omega \to \Omega$를 정의하고, 다른 곳과 연결되지 않은 칸(예: 최종 출력 $\omega^8$)은 자기 자신으로 보내는 고정점 $W(y) = y$로 둔다.
    - 예: $W(\omega^{-2}) = \omega^1$, $W(\omega^1) = \omega^3$, $W(\omega^3) = \omega^{-2}$ (3-cycle)
    - 예: $W(\omega^{-1}) = \omega^0$, $W(\omega^0) = \omega^{-1}$ (2-cycle)
- **핵심 보조정리:** 모든 $y \in \Omega$에 대해 $T(y) = T(W(y))$가 성립하면, 하나의 cycle 안에서 $T(a_1) = T(a_2) = \cdots = T(a_m)$이 연쇄적으로 같아지므로 모든 배선 제약이 동시에 만족된다!
- **가젯 연결:** $T(y) = T(W(y))$는 정확히 앞에서 본 Prescribed Permutation Check에서 $f = g = T$로 둔 경우다! $W$ 역시 회로 $C$의 배선 구조에만 의존하므로 $\mathrm{Setup}(C)$에서 미리 준비해 검증자에게 $[W]$로 넘긴다.

#### 전체 PLONK Poly-IOP · 보안 정리 · Untrusted Setup

##### 전체 PLONK Poly-IOP 총정리

- **전처리 ($\mathrm{Setup}(C)$):** $pp := (S, W)$, $vp := ([S], [W])$ — Untrusted Setup!
- **증명자 $P(pp, x, w)$:** 전체 trace 다항식 $T(X) \in \mathbb{F}_p^{(\le d)}[X]$를 만들어 $[T]$를 보내고, 4가지 검사를 수행한다.
- **검증자 $V(vp, x)$:** 공개 입력 $x$로 $v(X)$를 직접 보간하고, 아래 4개 검사를 모두 통과하면 수락한다.

| 검사 항목 | 수학적 조건 | 사용 가젯 | 검사 영역 |
|---|---|---|---|
| (1) Gates | $S(y)[T(y) + T(\omega y)] + (1 - S(y))\, T(y)\, T(\omega y) - T(\omega^2 y) = 0$ | ZeroTest | $\Omega_{gates}$ |
| (2) Inputs | $T(y) - v(y) = 0$ | ZeroTest | $\Omega_{inp}$ |
| (3) Wires | $T(y) - T(W(y)) = 0$ | Prescribed Permutation Check ($f = g = T$) | $\Omega$ 전체 |
| (4) Output | $T(\omega^{3\lvert C \rvert - 1}) = 0$ (또는 공개 출력 $y$) | 평가 1회 (one evaluation) | 점 $\omega^{3\lvert C \rvert - 1}$ 하나 |

##### 보안 정리 · Untrusted Setup의 정확한 의미 · SNARK 컴파일

- **보안 정리:** $7|C|/p$가 negligible이면 PLONK Poly-IOP는 완전성(completeness)과 지식 건전성(knowledge soundness)을 만족한다.
- **Setup의 신뢰 경계 구분:**
    - **PLONK 회로 전처리 $\mathrm{Setup}(C)$는 Untrusted(신뢰 불필요)다:** 회로 $C$로부터 $S(X)$와 $W(X)$를 만드는 과정은 완전히 결정적(deterministic)이며 비밀값이 전혀 들어가지 않는다. 따라서 누구나 $C$에서 $S, W$를 직접 재계산해 $vp = ([S], [W])$가 정직하게 만들어졌는지 검증할 수 있다.
    - **Trusted Setup은 언제 필요한가?** 회로 전처리와 별개로, 사용하는 PCS가 비밀 설정을 요구할 수 있다. KZG의 비밀 $\tau$가 그 예다. 투명한(transparent) PCS를 쓰는 경우에는 이 비밀 설정이 필요 없다.
- **KZG + Fiat-Shamir 컴파일 결과:**
    - 오라클 $[T], [S], [W]$ 및 가젯의 보조 오라클 $[q], [t]$ → KZG 커밋먼트
    - 점 질의 → 평가값 + (batched) KZG eval proofs
    - 검증자 난수 → Fiat-Shamir 해시
    - **최종 성능:** 회로 크기 $|C|$와 무관하게 증명 크기는 $O(1)$개 커밋먼트와 평가값이며 검증자가 매우 빠르다. (단, 검증자는 공개 입력 $x$를 읽고 $v(X)$를 처리해야 하므로 $|x|$에는 선형, 증명자는 $d$에 대해 quasi-linear $O(d \log d)$다.)
- **끝까지 지켜야 할 고정 순서:** $S, W$는 Setup에서 → $T$는 배선 검사의 두 난수 $(\beta, \gamma)$보다 먼저 → 누적곱 $t$와 각 몫 $q$들은 최종 평가점 $r$보다 먼저 고정해야 건전성이 깨지지 않는다.

#### 12주차 확인 문제

1. Prescribed Permutation Check($f(y) = g(W(y))$)를 왜 단순 ZeroTest로 처리하지 않고 2변수 순서쌍 인코딩 + ProdCheck로 바꾸는가?

    → $f(y) - g(W(y))$를 직접 ZeroTest하면 차수 $k$ 다항식 두 개를 합성하게 되어 차수가 $k^2$까지 폭발하고 증명자 시간이 $O(k^2)$으로 늘어나기 때문이다. 대신 $f(y) = g(W(y)) \iff (W(a), f(a))_{a \in \Omega}$가 $(a, g(a))_{a \in \Omega}$의 순열임을 이용해, 2변수 다항식 $\hat{f}(X, Y) = \prod (X - Y W(a) - f(a))$와 $\hat{g}(X, Y) = \prod (X - Y a - g(a))$가 같음을 무작위 $(r, s)$에서의 유리함수 ProdCheck로 검증하면 차수 $\approx 2k$만 다루어 준선형(quasi-linear) 증명자 시간을 얻는다.

2. PLONK에서 계산 기록(trace)을 $T(X)$에 인코딩하는 방식과, 4가지 유효성 검사 중 Gate Check($S(X)$)와 Wiring Check($W(X)$)가 각각 어떻게 동작하는지 수식으로 쓰시오.

    → $d = 3|C| + |I|$개의 단위근 $\Omega$에 대해 입력은 $\omega^{-1}, \ldots, \omega^{-|I|}$에, 게이트 $l$의 (왼쪽 입력, 오른쪽 입력, 출력)은 연속 3칸 $(\omega^{3l}, \omega^{3l+1}, \omega^{3l+2})$에 보간한다.

    - **Gate Check:** 덧셈이면 1, 곱셈이면 0인 selector $S(X)$를 이용해 $\Omega_{gates}$ 위에서 $S(y)[T(y) + T(\omega y)] + (1 - S(y))\, T(y)\, T(\omega y) - T(\omega^2 y) = 0$을 ZeroTest한다.
    - **Wiring Check:** 값이 같아야 하는 위치들끼리 cycle을 이루는 순열 $W: \Omega \to \Omega$를 정의해, 모든 $y \in \Omega$에서 $T(y) = T(W(y))$임을 Prescribed Permutation Check($f = g = T$)로 검증한다.

3. PLONK에서 공개 입력 검사 시 왜 witness 칸($T(\omega^{-3})$ 등)은 $v(X)$에 넣어 검사하지 않으며, 또 PLONK의 회로 전처리 $\mathrm{Setup}(C)$가 "Untrusted"라는 말이 KZG의 Trusted Setup과 어떻게 다른지 설명하시오.

    → Witness는 비밀 값이므로 검증자가 알 수 없고 $v(X)$로 고정할 수 없다. 대신 게이트 검사와 배선 검사가 그 칸의 값이 최종 출력을 올바르게 만들어 내도록 강제한다. 또한 PLONK의 $\mathrm{Setup}(C)$가 만드는 $S, W$는 비밀 난수 없이 회로 $C$에서 결정적으로 계산되므로 누구나 검증 가능한 untrusted setup이며, 신뢰 설정이 필요한 부분은 오직 KZG 커밋먼트의 비밀 $\tau$처럼 하부 PCS 계층에 국한된다.

</details>

### 13주차. MPC의 정의와 실제-이상 패러다임

더 자세한 설명은 [20번 글](/posts/ai-security-introduction-to-mpc/)에 있다.

<details><summary>13주차 정리: Real–Ideal, Secure Sum, 준정직 안전성, 악의적 안전성과 입력 추출</summary>

ZKP · FHE와 MPC의 차이를 짚고, 위반 목록 방식의 한계를 넘는 Real–Ideal 패러다임과 예제 Secure Sum을 세운다. 준정직(Semi-Honest) 안전성에서 결합분포가 필요한 이유를 본 뒤, 악의적(Malicious) 안전성(정직한 출력 비교 · 입력 추출 · 2단계 시뮬레이터 · 양화사 순서)까지 간다.

13~14주차에서는 보안 매개변수를 $\lambda$ 대신 $\kappa$로 쓴다. 신뢰된 제3자는 $T$, 그가 계산하는 기능은 $F$, 부패한 참여자 집합은 $C$다.

#### ZKP · FHE에서 MPC로 — 동기 · 비교 · 응용

##### 비대칭 비밀(ZKP)에서 모두가 비밀을 가진 계산(MPC)으로

- **ZKP와의 차이:** 영지식 증명에서는 증명자 한 사람만 비밀(witness)을 쥐고 있고 검증자는 $x \in L$ 여부만 안다.
- **MPC의 목표:** 서로 신뢰하지 않는 참여자 $P_1, \ldots, P_n$이 각자 비밀 입력 $x_i$를 가진 상태에서, 신뢰된 제3자 없이 함께 함수값 $F(x_1, \ldots, x_n)$을 계산하되 각 참여자가 자기 입력과 허용된 출력에서 알 수 있는 것 외에 추가 정보를 얻지 못하게 하는 것이다.
- **가정:** 모든 참여자 쌍 사이에는 도청 불가능한 직접 보안 채널(direct secure channel)이 존재한다고 가정한다.

##### 외주 계산(FHE) vs. 다자간 계산(MPC)

| 비교 항목 | 외주 계산 (Outsourced Computation) | 다자간 계산 (MPC) |
|---|---|---|
| 데이터 주인 | 한 참여자 | 모든 참여자 |
| 계산 주체 | 데이터를 볼 수 없는 외부 서버 | 데이터 주인들 자신 (프로토콜 공동 실행) |
| 대표 도구 | 동형암호 (PHE, FHE) | Garbled Circuit, Secret Sharing |
| 보안 목표 | 서버에 입력의 내용을 숨김 | 각 참여자가 자기 입력과 출력에서 알 수 있는 것 외에 추가 정보를 얻지 못함 |
| 비용 트레이드오프 | 통신량 적음, 계산 매우 무거움 | 계산 가벼움, 통신량이 회로 크기에 비례 |

- **선택 기준:** 계산 비용과 네트워크 대역폭(bandwidth)의 상대적 비용에 따라 달라진다. 대역폭이 넉넉한 환경(같은 데이터센터 등)에서는 MPC가 유리하고, 통신이 비싸면 FHE가 유리하다.

##### 대표 문제와 실전 응용

- **Yao의 백만장자 문제 (Yao, 1982):** 두 백만장자가 서로의 재산을 숨긴 채 $x_1 \le x_2$ (누가 더 부자인가) 딱 1비트만 알아내는 문제 → Garbled Circuit의 출발점.
- **봉인 입찰 경매 (Sealed-bid auction):** 입찰가 비공개(bid privacy)뿐 아니라, 남의 입찰가 $n$을 보고 $n + 1$로 변조하지 못하는 bid non-malleability(뒤의 input independence로 보장)가 필수다.
- **프라이버시 보존 머신러닝 (PPML):** 모델과 질의 데이터를 모두 숨기는 Oblivious Inference 및 공동 학습(Joint Training).
- **실제 배포 사례:** 덴마크 사탕무 경매(3PC), 에스토니아 학생 연구(Sharemind), 보스턴 임금 격차 조사, 비밀분산 키 관리.

#### Real–Ideal 패러다임과 Running Example (Secure Sum)

##### 왜 "위반 목록(Laundry List)" 대신 Real–Ideal 패러다임을 쓰는가?

- **위반 목록 방식의 한계:** "상대 입력의 술어를 알면 안 된다", "불가능한 출력을 만들면 안 된다", "상대 입력에 의존해 내 입력을 고르면 안 된다" 등을 일일이 열거하면 번거롭고 오류가 나기 쉬우며, 목록이 완전한지(놓친 공격이 없는지) 알 수 없다.
- **Real–Ideal 패러다임의 핵심:** 정의상 완벽하게 안전한 이상 세계(Ideal World)를 기준(benchmark)으로 세워 두고, "실제 세계에서 공격자가 할 수 있는 모든 효과는 이상 세계의 어떤 공격자(시뮬레이터)도 똑같이 낼 수 있다"는 단 한 문장으로 모든 보안 요구사항을 한꺼번에 포착한다. (Goldwasser–Micali 1984에서 시작해 7주차의 ZK 정의에서도 똑같이 쓴 방식이다.)

##### 이상 세계(Ideal World)가 자동으로 보장하는 3가지

이상 세계에서는 모든 참여자가 완전히 신뢰할 수 있는 제3자 $T$ (functionality $F$)에게 자기 입력 $x_i$를 비공개로 보내고, $T$가 $(y_1, \ldots, y_n) = F(x_1, \ldots, x_n)$을 계산해 각자에게 자기 몫의 출력 $y_i$만 돌려준다. 공격자는 참여자 $P_i$는 부패시킬 수 있지만 $T$는 절대 부패시킬 수 없다.

| 자동 보장 성질 | 의미 | 이상 세계에서 성립하는 이유 |
|---|---|---|
| Privacy | 공격자는 자기 입력과 출력에서 알 수 있는 것 외에 추가 정보를 못 얻음 | 공격자가 받는 메시지는 $T$가 주는 출력뿐 |
| Correctness | 정직한 참여자들의 출력이 일관되고(consistent) 적법함(legal) | 모든 출력이 $T$의 단일 계산 $F(x_1, \ldots, x_n)$에서 나옴 |
| Input Independence | 공격자가 정직한 참여자의 입력을 전달받지 않고 자기 입력을 결정 | $T$는 입력 제출이 끝난 뒤에 출력을 돌려줌 |

##### 실제 세계(Real World)와 Next-Message 함수

실제 세계에는 $T$가 없고, 프로토콜 $\pi$는 각 참여자 $P_i$의 next-message 함수 $\pi_i$로 정의된다.

- **입력:** 보안 매개변수 $\kappa$, 비밀 입력 $x_i$, random tape, 지금까지 받은 메시지 목록.
- **출력:** (다음 보낼 메시지, 수신자) 또는 "출력 $y_i$를 내고 종료".
- 자신이 보낸 메시지는 입력·난수·받은 메시지로부터 결정적으로 계산되므로 view에 넣지 않아도 된다.

##### Running Example: 3자 Secure Sum (큰 모듈러스 $M$ 위에서의 덧셈)

직원 $P_1, P_2, P_3$이 급여 $x_1, x_2, x_3$의 합 $y = x_1 + x_2 + x_3 \pmod M$을 구한다.

1. $P_1$이 균등 난수 $r \leftarrow \mathbb{Z}_M$을 뽑아 $a = x_1 + r$을 $P_2$에게 보낸다.
2. $P_2$가 $b = a + x_2$를 계산해 $P_3$에게 보낸다.
3. $P_3$이 $s = b + x_3$을 계산해 $P_1$에게 보낸다.
4. $P_1$이 $y = s - r = x_1 + x_2 + x_3 \pmod M$을 계산해 모두에게 발표한다.

- **이상 세계 기준 판정 3가지:**
    1. **$P_2$ 부패:** $P_2$가 보는 $a = x_1 + r$은 원타임 패드처럼 $r$이 $x_1$을 완전히 가린 균등 난수이므로 이상 세계에서도 스스로 뽑을 수 있다 → **안전** (추가 정보 없음).
    2. **$r$을 뺀 변형($P_1$이 $x_1$을 직접 전송), $P_2$ 부패:** 실제 세계에서 $P_2$는 $x_1$을 정확히 알게 되지만, 이상 세계에서 $P_2$는 $y - x_2 = x_1 + x_3$까지만 알 수 있다 → **안전하지 않음**.
    3. **$P_1$과 $P_3$이 공모(Collusion):** 둘이 합치면 $x_2$를 알아내지만, 이상 세계에서도 $x_2 = y - x_1 - x_3$을 똑같이 계산할 수 있다 → **보안 위반이 아니다!**
- **핵심 기준:** MPC의 기준은 "아무것도 새지 않는다"가 아니라 "이상 세계보다 더 새지 않는다"다.

#### 준정직(Semi-Honest) 안전성과 결합분포(Joint Distribution)

##### 준정직(Semi-Honest) 공격자와 View

- **정의:** 부패한 참여자들이 프로토콜 규칙을 정확히 따르면서 받은 메시지로부터 최대한 많은 정보를 알아내려는 공격자다 (passive / honest-but-curious).
- **View:** 참여자 $P_i$의 view $V_i$ = (비밀 입력 $x_i$, random tape, 받은 모든 메시지). 공격자의 view는 부패 집합 $C$에 속한 참여자들의 view를 합친 것이다.

| 구분 | ZK (7주차) | MPC (Semi-Honest) |
|---|---|---|
| 모사하는 view | 검증자 $V$의 view | 부패한 참여자들($C$)의 view |
| 시뮬레이터 입력 | 공개 명제 $x$만 | 부패한 참여자들의 입력과 출력 $\{(x_i, y_i) \mid i \in C\}$ |
| 증명하는 바 | 공개 명제가 참이라는 사실 외에 증명 과정에서 추가로 배우는 것이 없음 | 자기 입력과 출력에서 알 수 있는 것 외에 추가로 배우는 것이 없음 |

##### 준정직 안전성의 정식 정의

부패 집합을 $C$라 할 때 두 실험을 정의한다.

- **실제 실험:** 모든 참여자가 정직하게 $\pi$를 실행한 뒤, 부패한 참여자들의 view와 모든 참여자의 출력 벡터를 출력한다.

    $$
    \mathrm{Real}_\pi(\kappa, C; x_1, \ldots, x_n) = (\{V_i \mid i \in C\},\; (y_1, \ldots, y_n))
    $$

- **이상 실험:** $(y_1, \ldots, y_n) \leftarrow F(x_1, \ldots, x_n)$을 계산하고, 시뮬레이터가 부패 집합의 입출력만으로 만든 view와 $F$의 출력 벡터를 출력한다.

    $$
    \mathrm{Ideal}_{F, Sim}(\kappa, C; x_1, \ldots, x_n) = (Sim(\kappa, C, \{(x_i, y_i) \mid i \in C\}),\; (y_1, \ldots, y_n))
    $$

- **정의:** 어떤 PPT 시뮬레이터 $Sim$이 존재하여, 모든 부패 집합 $C$와 모든 입력 $(x_1, \ldots, x_n)$에 대해 아래가 성립하면 $\pi$는 준정직 공격자에 대해 $F$를 안전하게 실현한다.

    $$
    \exists\, Sim \;\; \forall C \;\; \forall (x_1, \ldots, x_n), \quad \mathrm{Real}_\pi(\kappa, C; x_1, \ldots, x_n) \approx \mathrm{Ideal}_{F, Sim}(\kappa, C; x_1, \ldots, x_n)
    $$

##### 왜 View만 비교하지 않고 "정직한 참여자의 출력까지 묶은 결합분포"를 비교하는가?

이 조건이 빠지면 두 가지 치명적 결함이 생긴다.

1. **$C = \emptyset$일 때 (정확성 내장):** 부패한 참여자가 없으면 view가 비어 있으므로, 정의는 (프로토콜 출력) $\approx$ ($F$의 출력)을 요구하게 된다. 만약 출력 벡터를 빼면 "아무 메시지도 안 보내고 모두가 0을 출력하는 가짜 프로토콜"이 아무것도 새지 않으므로 통과해 버린다.
2. **확률적 Functionality $F$일 때 (결합분포가 잡는 누출 반례!):**
    - **Functionality $F$:** $P_1$에게만 균등 무작위 비트 $r$을 주고, $P_2$에게는 아무것도 주지 않는다.
    - **나쁜 프로토콜:** $P_1$이 무작위 비트 $r$을 뽑아 자기 출력으로 내면서 그 $r$을 $P_2$에게도 그대로 보낸다.
    - **View만 비교하면?** $P_2$가 받은 메시지는 균등 비트 1개뿐이므로, 시뮬레이터가 아무 무작위 비트 $r'$을 뽑아 내놓으면 $P_2$의 view 분포가 100% 똑같아 누출을 못 잡는다!
    - **View와 $P_1$ 출력을 함께(결합분포로) 비교하면?** 실제 세계에서는 $P_2$의 view에 든 비트와 $P_1$의 출력이 항상 일치(확률 1)하지만, 이상 세계에서는 $T$가 뽑은 $r$과 시뮬레이터가 뽑은 $r'$이 독립이므로 확률 $1/2$로만 일치해 즉시 구별되어 탈락한다!

##### Secure Sum의 준정직 시뮬레이터와 준정직 모델을 공부하는 이유

- **시뮬레이터 예시 ($C = \{P_2\}$):** $Sim(\{P_2\}, (x_2, y))$는 $a \leftarrow \mathbb{Z}_M$을 균등하게 뽑아 $(x_2, a, y)$를 출력한다. 실제 세계에서도 $a = x_1 + r$이 $r$ 덕분에 $\mathbb{Z}_M$에서 균등하므로 완벽한 시뮬레이션(Perfect Simulation)이다 (7주차 QR 프로토콜의 Perfect HVZK와 같다).
    - (다른 부패 집합 예: $C = \{P_1\}$이면 $r \leftarrow \mathbb{Z}_M$을 뽑고 $s = y + r$ 생성; $C = \{P_1, P_3\}$이면 $r \leftarrow \mathbb{Z}_M$을 뽑고 $b = y - x_3 + r$, $s = y + r$ 생성.)
- **왜 이렇게 약한 준정직 모델을 공부하는가?**
    1. 수동적 공격자에게도 아무것도 안 새게 만드는 것 자체가 결코 자명하지 않다.
    2. 악의적 안전 프로토콜을 만드는 출발점(기초)이 된다.
    3. 실행 당시에는 프로토콜을 정직히 따랐지만 나중에 저장장치·로그가 해킹당해 유출되는 현실 시나리오에 정확히 부합한다.

#### 악의적(Malicious) 안전성 · 입력 추출 · 양화사 순서 비교

악의적 공격자 $A$가 부패시킨 참여자들은 프로토콜을 임의로 벗어나 어떤 메시지든 보내거나 조작할 수 있다. 이때 준정직 정의로는 해결할 수 없는 두 가지 새 문제가 생긴다.

##### 새 문제 ①: 정직한 참여자의 출력 조작 → 정직한 출력만 비교

- **Secure Sum 예시:** 악의적 $P_1$이 마지막 단계에서 $P_2$에게는 "100", $P_3$에게는 "200"이라고 서로 다른 합을 발표한다. 이상 세계의 $T$는 모두에게 같은 합을 주므로 절대 불가능한 일이며, 따라서 Secure Sum은 악의적 공격자에 대해 안전하지 않다.
- **정의 수정:** 악의적 참여자는 프로토콜이 아무리 완벽해도 자기 최종 출력으로 아무 값이나 뱉을 수 있으므로, 부패한 참여자의 출력은 보장할 수 없다. 따라서 정직한 참여자들의 출력만 비교하며, 공격자가 얻은 정보는 공격자의 view 출력 $V^*$ 안에 이미 모두 담긴다.

##### 새 문제 ②: 악의적 참여자의 입력이 불분명 → 입력 추출(Input Extraction)

- **Secure Sum 예시:** 악의적 $P_2$가 자기 진짜 급여 $x_2$ 대신 $x_2 + 1{,}000{,}000$을 더해 보냈다. 이것은 보안 위반인가? 아니다! 이상 세계에서도 $P_2$는 $T$에게 그냥 $x_2 + 1{,}000{,}000$을 입력으로 낼 수 있기 때문이다.
    - **핵심 명제:** MPC는 참여자가 "진짜" 입력을 쓰도록 강제하지 않는다. 공격자가 실제 실행에 미치는 영향은 이상 세계에서도 허용되는 행동으로 설명할 수 있어야 한다.
- **입력 추출 (Input Extraction):** 시뮬레이터 $Sim$은 부패한 참여자의 행동을 설명하는 유효 입력(effective input)을 정해 $T$에게 제출한다. 아래 예에서는 $Sim$이 공격자 $A$를 내부에서 실행하고 정직한 참여자 역할을 맡아 이 값을 구한다. 7주차 PoK에서 추출하는 대상은 명제를 만족하는 witness이고, 여기서는 부패한 참여자의 유효 입력이다.
- **악의적 $P_2$에 대한 Secure Sum 시뮬레이션 (단계별 추적):**
    1. $Sim$이 $P_1$ 역할을 맡아 균등 난수 $a \leftarrow \mathbb{Z}_M$을 $A$에게 보낸다.
    2. $Sim$이 $P_3$ 역할을 맡아 $A$가 보낸 임의의 값 $b$를 받는다.
    3. **Extract:** $Sim$이 유효 입력 $x_2' = (b - a) \bmod M$을 추출해 $T$에게 제출하고 합 $y$를 돌려받는다.
    4. $Sim$이 $P_1$ 역할을 맡아 $y$를 $A$에게 알려 준다.

    **검산:** 실제 세계에서 $P_1$이 발표하는 합은 $(b + x_3) - r = (a + x_2' + x_3) - r = x_1 + x_2' + x_3 = y$로 이상 세계의 출력과 완벽히 일치한다. (단, 실제 암호 프로토콜에서는 메시지가 암호화·커밋되어 있어 $b - a$처럼 간단하지 않으므로 Rewinding이나 CRS Trapdoor 같은 기법을 써서 추출한다.)

##### 악의적 안전성의 정식 정의와 2단계 시뮬레이터

- **실제 실험 $\mathrm{Real}_{\pi, A}(\kappa; \{x_i \mid i \notin \mathrm{corrupt}(A)\})$:** 정직한 참여자는 $x_i$로 $\pi$를 따르고 부패한 참여자 메시지는 $A$가 결정한다. 출력:

    $$
    (\{V_i \mid i \in \mathrm{corrupt}(A)\},\; \{y_i \mid i \notin \mathrm{corrupt}(A)\})
    $$

- **이상 실험 $\mathrm{Ideal}_{F, Sim}(\kappa; \{x_i \mid i \notin \mathrm{corrupt}(A)\})$:** 2단계 시뮬레이터 $Sim = (Sim_1, Sim_2)$로 동작한다.
    1. **1단계 ($Sim_1(\kappa)$):** 부패한 참여자들의 입력과 내부 상태 $\Sigma$를 만든다. $F$에는 부패한 참여자들의 입력만 제출하고 $\Sigma$는 $Sim_2$에 넘긴다.
    2. $F$가 정직 입력과 추출된 부패 입력으로 $(y_1, \ldots, y_n) \leftarrow F(x_1, \ldots, x_n)$을 계산한다.
    3. **2단계 ($Sim_2(\Sigma, \{y_i \mid i \in \mathrm{corrupt}(Sim)\})$):** 부패한 참여자 몫의 출력만 받아 최종 view $V^*$를 출력한다.
    4. **실험 출력:** $(V^*, \{y_i \mid i \notin \mathrm{corrupt}(Sim)\})$.
- **정의:** 모든 PPT 공격자 $A$에 대해 $\mathrm{corrupt}(A) = \mathrm{corrupt}(Sim)$인 PPT 시뮬레이터 $Sim$이 존재하여, 정직한 참여자들의 모든 입력에 대해 두 실험이 구별 불가능하면 악의적 안전성이 성립한다.

    $$
    \forall A \;\; \exists\, Sim \;\; \forall \{x_i \mid i \notin \mathrm{corrupt}(A)\}, \quad \mathrm{Real}_{\pi, A} \approx \mathrm{Ideal}_{F, Sim}
    $$

- **왜 2단계($Sim_1 \to F \to Sim_2$) 순서가 필수이며, 왜 정직한 입력만 양화하는가?**
    - $Sim$이 출력을 먼저 보고 입력을 결정하지 못하게 막아야 이상 세계의 Input Independence가 유지된다.
    - 부패한 참여자의 입력은 미리 지정해도 무시하고 딴짓할 수 있는 "제안"에 불과하므로 정직한 입력만 양화하고, 부패 입력은 $Sim_1$의 제출을 통해 간접적으로만 결정된다.

##### Semi-Honest vs. Malicious 한눈에 비교 & 양화사 순서

| 비교 항목 | Semi-Honest | Malicious |
|---|---|---|
| 공격자 행동 | 프로토콜 규칙 그대로 따름 | 프로토콜에서 임의로 벗어남 |
| 양화사 순서 | $\exists\, Sim\; \forall C\; \forall \mathbf{x}$ (모든 입력) | $\forall A\; \exists\, Sim\; \forall \mathbf{x}_{\mathrm{honest}}$ (정직한 참여자들의 모든 입력) |
| 부패 참여자 입력 | 미리 주어짐 ($x_i$) | $Sim$이 추출(extract)해 $F$에 제출 |
| 시뮬레이터가 받는 값 | 부패 참여자의 입력과 출력 | 자신이 제출한 입력에 대한 부패 출력 |
| 비교하는 출력 벡터 | 모든 참여자의 출력 | 정직한 참여자의 출력만 |

- **양화사 순서의 핵심 포인트 2가지:**
    1. **왜 Semi-Honest는 $\exists\, Sim\; \forall C$이고, Malicious는 $\forall A\; \exists\, Sim$인가?** 준정직 공격자는 부패 집합 $C$만 정해지면 행동이 프로토콜로 완전히 고정되므로 $C$를 입력받는 시뮬레이터 1개로 충분하다 (7주차의 HVZK와 대응). 악의적 공격자 $A$는 임의의 전략을 쓸 수 있으므로, 정의에서 시뮬레이터가 $A$의 전략에 의존하는 것을 허용한다 (7주차의 Full ZK와 대응).
    2. **두 정의의 공통점 ($Sim$이 정직한 입력보다 먼저 고정!):** 만약 $\forall\, \text{inputs}\; \exists\, Sim$으로 순서가 뒤집히면, 정직한 참여자의 비밀 입력을 코드 안에 하드코딩해 둔 시뮬레이터를 입력마다 따로 고를 수 있어 아무리 비밀을 흘리는 프로토콜도 "안전" 판정을 받아 정의가 무너진다.

#### 13주차 확인 문제

1. 이상 세계(Ideal World)를 정의하고, 왜 "위반 목록"을 따로 적지 않아도 Privacy · Correctness · Input Independence가 자동으로 성립하는지 쓰시오.

    → 모든 참여자가 신뢰된 $T$에게 입력을 비공개 전송하고 $T$가 $F(x_1, \ldots, x_n)$을 계산해 각자 몫의 출력만 돌려주는 세계다 ($T$는 부패 불가). 공격자가 받는 메시지는 자기 출력뿐이므로 Privacy, 모든 출력이 $T$의 단일 계산에서 나오므로 Correctness, 입력 제출 시점에 정직한 입력과 출력을 전혀 모르므로 Input Independence가 자동 성립한다.

2. 준정직 안전성 정의에서 View만 비교하지 않고 "정직한 참여자의 출력까지 묶은 결합분포"를 비교하는 이유를 2가지 경우로 나누어 반례와 함께 설명하시오.

    → ① $C = \emptyset$일 때 출력 벡터 비교가 없으면 아무것도 안 하고 모두가 0만 출력하는 틀린 프로토콜이 통과하므로 정확성을 내장하기 위해 필요하다. ② 확률적 functionality(예: $P_1$에게만 무작위 비트 $r$을 주는 $F$)에서 $P_1$이 $r$을 $P_2$에게 흘려보내면, $P_2$의 view만 볼 때는 균등 비트라 시뮬레이션되지만, $(V_2, y_1)$ 결합분포를 보면 받은 비트와 출력이 실제에서는 항상 같고 이상에서는 확률 $1/2$로만 같아 누출을 잡아낼 수 있다.

3. Secure Sum에서 (a) $P_1, P_3$이 공모해 $x_2$를 알아내는 것, (b) 악의적 $P_2$가 $x_2 + 1{,}000{,}000$을 더하는 것, (c) 악의적 $P_1$이 $P_2, P_3$에게 서로 다른 합을 발표하는 것 중 각각이 보안 위반인지 이상 세계 기준으로 판정하시오.

    → (a) 이상 세계에서도 $x_2 = y - x_1 - x_3$을 계산할 수 있으므로 위반 아님. (b) 이상 세계에서도 $P_2$가 $x_2 + 1{,}000{,}000$을 입력으로 낼 수 있으므로 위반 아님 (유효 입력 $x_2' = b - a$ 추출 가능). (c) 이상 세계의 $T$는 모두에게 같은 합을 주므로 서로 다른 정직 출력은 불가능 → 보안 위반 (Secure Sum은 악의적 공격자에 불안전).

4. Semi-Honest와 Malicious 정의에서 양화사 순서가 $\exists\, Sim\; \forall C$ vs. $\forall A\; \exists\, Sim$으로 다른 이유와, 두 정의 모두에서 $Sim$이 정직한 입력보다 먼저 양화되어야 하는 이유를 서술하시오.

    → 준정직은 $C$로 행동이 고정되어 범용 시뮬레이터 하나로 충분하지만, 악의적 공격자는 전략을 임의로 정할 수 있어 시뮬레이터도 $A$에 맞춰 구성할 수 있기 때문이다. 반면 두 정의 모두 정직한 입력이 $Sim$보다 뒤에 와야 하며, 순서가 바뀌면 입력마다 정직한 비밀을 하드코딩한 시뮬레이터가 허용되어 정의가 무의미해진다.

</details>

### 14주차. Oblivious Transfer와 Garbled Circuit

더 자세한 설명은 [21번 글](/posts/ai-security-garbled-circuit/)에 있다.

<details><summary>14주차 정리: OT, Point-and-Permute, wire label, 시뮬레이터, 3게이트 손계산, 비용</summary>

암호화를 비밀 분산(secret sharing)으로 보는 관점에서 Oblivious Transfer(OT)로 가고, 함수 전체를 조회표로 암호화하는 방식과 Point-and-Permute를 본다. 이를 게이트 단위로 쪼갠 것이 Garbled Circuit이다. 뒤쪽에서는 해시 $H$와 XOR로 만든 구체적인 프로토콜, 1게이트와 3게이트 회로의 손계산, 재사용 금지, 비용과 4대 개선 기법을 다룬다.

#### 비밀 분산 관점과 Oblivious Transfer (OT)

##### 암호화는 비밀 분산(Secret Sharing)의 한 형태다

- MPC의 여러 방법을 비밀을 나눠 가진다는 관점에서 이해할 수 있다. 나누는 대상과 표현 방식은 프로토콜마다 다르다.
- 예를 들어 대칭키 암호에서는 키 $k$와 암호문 $\mathrm{Enc}_k(m)$을 두 조각으로 보면 둘을 합쳐 $m$을 복원할 수 있다. 일반적인 암호의 계산적 안전성과 일회용 패드의 정보이론적 안전성은 구별한다.
- **Yao의 Garbled Circuit에서는:** 각 전선(wire)의 값이 "두 레이블과 그 의미(0/1)"를 가진 생성자($P_1$)와 "레이블 하나"만 가진 평가자($P_2$)에게 나뉘어 있다.

##### Oblivious Transfer (1-out-of-2 OT)의 정의와 위상

- **Functionality $F_{OT}$:**
    - **입력:** 송신자 $S$는 두 문자열 $x_0, x_1 \in \{0, 1\}^n$, 수신자 $R$은 선택 비트 $b \in \{0, 1\}$.
    - **출력:** $R$은 $x_b$만 받고, $S$는 $\bot$ (아무것도 받지 않음)을 받는다.
- **보안 요구사항:**
    - $R$은 선택하지 않은 $x_{1-b}$에 대해 자기 입력과 $x_b$로부터 알 수 있는 것 외에 추가 정보를 얻지 못해야 한다.
    - $S$는 $R$의 선택 비트 $b$에 대해 아무것도 알 수 없어야 한다.
- **이론적 위상 (Kilian 88):** OT는 이론적으로 일반 MPC와 동등(equivalent)하다. 추가 암호 가정 없이 OT만으로 임의의 MPC를 만들 수 있고(OT → MPC), 반대로 MPC로 OT를 곧바로 구현할 수 있다(MPC → OT). (확장형: 1-out-of-$k$ OT)

##### 공개키 암호 기반 준정직 OT와 보안 증명

- **필수 가정 (Assumption):** 비밀키를 전혀 알지 못한 채로 무작위 공개키 $pk'$를 샘플링할 수 있으며, 그렇게 뽑은 $pk'$가 정상적으로 키 생성한 $pk$와 구별 불가능한 공개키 암호를 쓴다. 수신자가 샘플링에 쓴 난수를 보더라도 $pk'$의 비밀키를 알 수 없고, 그 키 아래의 같은 길이 메시지에 대한 암호문을 구별할 수 없어야 한다.
- **프로토콜 ($S$: $x_0, x_1$; $R$: $b$):**
    1. $R$은 정상 키 쌍 $(sk, pk)$를 생성하고, 비밀키 없이 무작위 공개키 $pk'$를 하나 뽑는다.
        - $b = 0$이면 $(pk_0, pk_1) = (pk, pk')$를, $b = 1$이면 $(pk_0, pk_1) = (pk', pk)$를 $S$에게 보낸다.
    2. $S$는 받은 두 공개키로 각각 암호화해 $e_0 = \mathrm{Enc}_{pk_0}(x_0)$, $e_1 = \mathrm{Enc}_{pk_1}(x_1)$을 $R$에게 보낸다.
    3. $R$은 자기가 비밀키 $sk$를 아는 $e_b$만 복호화해 $x_b$를 얻고, 나머지 암호문 $e_{1-b}$는 열지 못한다.
- **준정직 보안 증명 (시뮬레이터 2종):**
    - **송신자 $S$ 부패:** $S$의 view에 들어오는 메시지는 $(pk_0, pk_1)$뿐이다. 시뮬레이터 $Sim_S$는 무작위 공개키 두 개를 뽑아 놓는다. 정상 생성된 공개키와 무작위 샘플링 공개키가 구별 불가능하므로, 균등한 선택 비트 $b$를 PPT 송신자가 맞힐 확률은 최대 $1/2+\mathrm{negl}(\kappa)$다.
    - **수신자 $R$ 부패:** $Sim_R(b, x_b)$는 1단계를 그대로 실행해 $(sk, pk)$와 무작위 $pk'$를 만든 뒤, 받은 암호문을 아래처럼 채운다.

        $$
        e_b = \mathrm{Enc}_{pk}(x_b), \qquad e_{1-b} = \mathrm{Enc}_{pk'}(0^n)
        $$

    - 실제 view와의 차이는 $e_{1-b}$가 $x_{1-b}$와 $0^n$ 중 무엇을 암호화했는지뿐이다. $pk'$를 뽑을 때 쓴 난수가 view에 포함된 상태에서도 두 암호문 분포가 계산적으로 구별 불가능해야 한다.
- **이 조건이 빠지면 뭐가 망가지는가? — Random Tape의 미묘한 함정 (Subtlety):**
    - "무작위 공개키 $pk'$를 그냥 키 생성 알고리즘을 한 번 더 돌려 $(sk', pk')$를 뽑은 뒤 $sk'$만 지우면 안 되나?" → 절대 안 된다!
    - 준정직 $R$의 view에는 $pk'$를 뽑을 때 사용한 random tape(난수)도 포함된다. 만약 키 생성을 돌리고 $sk'$를 지우는 방식이라면, random tape에 남은 난수로 키 생성을 다시 돌려 $sk'$를 복원할 수 있어 $R$이 $x_{1-b}$까지 복호화해 버린다. 즉, 준정직 안전성부터 즉시 붕괴한다. 반드시 "뽑을 때 쓴 난수를 보더라도 비밀키를 계산할 수 없는" 방식으로 $pk'$를 샘플링해야 한다.

##### 악의적 수신자(Malicious Receiver)는 이 OT를 어떻게 깨뜨리는가?

- **공격:** 악의적 $R$은 $pk'$를 무작위로 뽑으라는 규칙을 무시하고, 정상 키 쌍 두 개 $(sk_0, pk_0), (sk_1, pk_1)$를 모두 생성해 $(pk_0, pk_1)$을 보낸다.
- **결과:** $S$는 차이를 구별하지 못하고 $e_0, e_1$을 보내며, 악의적 $R$은 둘 다 복호화해 $x_0, x_1$을 모두 얻는다.
- **왜 보안 위반인가?** 이상 세계의 $F_{OT}$는 어떤 시뮬레이터가 와도 선택 비트 1개에 대해 문자열 1개만 돌려주므로, $x_0, x_1$이 모두 드러나는 view는 절대 시뮬레이션 불가능하다.
- **준정직과의 차이:** 준정직 $R$은 프로토콜 규칙대로 한 키를 비밀키 없이 뽑기 때문에 이 공격을 할 수 없다.
- **비용:** 이 방식은 OT마다 공개키 연산이 든다. OT Extension은 $\kappa$개의 기본 OT를 이용해 더 많은 OT를 처리한다.

#### 조회표(Lookup Table) 암호화와 Point-and-Permute

##### Yao의 Garbled Circuit 설정과 특징

- **참여자:** $P_1$은 입력 $x \in X$를 가진 생성자(generator / garbler), $P_2$는 입력 $y \in Y$를 가진 평가자(evaluator)이며, 공개 함수 $F(x, y)$를 함께 계산한다.
- **결정적 강점 — 상수 라운드(Constant Rounds):** 회로 크기나 깊이와 무관하게 상수 번의 왕복으로 끝난다. 회로 깊이에 비례해 라운드(네트워크 지연)가 늘어나는 GMW 프로토콜의 한계를 피한다. (단, 통신량 자체가 알려진 최소는 아니다.)

##### 함수를 조회표(Lookup Table) 하나로 암호화하기 & 부분 키 누출 조건

- **아이디어:** 입력 영역이 작을 때 $F(x, y)$를 $|X| \cdot |Y|$ 행짜리 표 $T$ ($T_{x, y} = F(x, y)$)로 적는다.
    1. $P_1$은 모든 $x \in X$마다 키 $k_x \in_R \{0, 1\}^\kappa$, 모든 $y \in Y$마다 키 $k_y \in_R \{0, 1\}^\kappa$를 뽑는다.
    2. 표의 모든 칸을 두 키로 이중 암호화 $\mathrm{Enc}_{k_x, k_y}(T_{x, y})$한 뒤, 행을 무작위로 섞어(permute) $P_2$에게 보낸다.
    3. $P_1$은 자기 입력에 해당하는 $k_x$를 직접 보내고, $P_2$는 1-out-of-$|Y|$ OT로 자기 입력에 해당하는 $k_y$를 얻는다.
    4. $P_2$는 $(k_x, k_y)$로 정확히 한 행 $T_{x, y}$만 복호화해 $F(x, y)$를 얻는다.
- **암호화에 필요한 두 가지 조건:**
    - $P_2$가 $k_x, k_y$ 중 한쪽 키만 들고 있는 나머지 행들에서는 ① 부분 복호화가 되면 안 되고, ② 그 키가 특정 행에 쓰였는지 여부조차 알 수 없어야 한다.
    - **행 개수를 셀 때 주의:** 모든 입력 쌍을 넣은 표에서는 어떤 $x$를 택해도 $k_x$가 쓰인 행이 정확히 $\lvert Y\rvert$개다. 개수만으로 $x$를 알아낼 수는 없다. 여기서 요구하는 것은 한쪽 키만으로 다른 행의 내용이나 그 키의 사용 여부를 알아낼 수 없어야 한다는 것이다.

##### 어느 행을 복호화할 것인가? — 0 채우기 vs. Point-and-Permute

표의 행이 섞여 있으므로, $P_2$는 자기 키 $(k_x, k_y)$로 어느 행을 열어야 할지 알아야 한다.

- **단순 해결책 (0 채우기):** 각 항목 뒤에 $0^\sigma$ (예: 0을 40개)를 붙여 암호화한다. 틀린 행 하나를 복호화한 결과가 균등한 문자열처럼 보인다면 우연히 끝이 $0^\sigma$로 끝날 확률은 $2^{-\sigma}$뿐이므로 거를 수 있다.
    - **단점:** 비효율적이다! $N$행 표에서 올바른 행을 찾으려면 평균 절반(기댓값 $(N+1)/2$번)을 복호화해 봐야 한다.
- **해결책 — Point-and-Permute (Beaver–Micali–Rogaway 90):**
    - 각 키에 섞인 표 안의 자리를 직접 가리키는 무작위 포인터 비트(pointer bits)를 덧붙인다.
    - $k_x$ 쪽에 $\lceil \log_2 |X| \rceil$ 비트, $k_y$ 쪽에 $\lceil \log_2 |Y| \rceil$ 비트를 붙이되, 같은 쪽 키끼리는 포인터가 충돌하지 않게(서로 다르게) 배정하고 표의 행을 포인터 순서대로 정렬한다.
    - **보안성 주의:** 기존 키에서 비트를 떼어 쓰면 키 길이(보안 강도 $\kappa$)가 줄어들므로, 반드시 기존 $\kappa$비트 키 뒤에 포인터 비트를 덧붙인다(append).
    - **왜 이름이 Point-and-Permute인가?** 포인터가 무작위이므로 포인터 순으로 행을 배치하는 것 자체가 곧 무작위 순열(permute)이 되고, 평가자는 두 키의 포인터를 읽어 자기 행을 곧바로 짚어서 딱 1번만 복호화(point)한다. (0 채우기도 불필요!)

#### 표에서 회로로 · Wire Labels · Garbled Gates · 평가자 시뮬레이터

##### 조회표의 폭발 → 불리언 회로(Boolean Circuit) · Wire Label · Garbled Gate

- **조회표 방식의 한계:** 두 입력이 각각 32비트이면 표의 행이 $|X| \cdot |Y| = 2^{64}$개로 폭발해 쓸 수 없다.
- **핵심 전환:** 함수 $F$를 2-입력 불리언 회로 $C$로 분해하면, 각 게이트의 입력 영역 크기는 고작 $2 \times 2 = 4$행뿐이다!
    - **새 문제:** 중간 게이트의 출력 비트(0 또는 1)가 평문으로 나오면 중간 계산 값이 $P_2$에게 다 새어 나간다.
    - **해결:** 각 게이트의 출력으로 다음 게이트에 쓸 레이블을 준다. 평가자는 중간 비트의 뜻을 따로 해독할 필요 없이 이 레이블로 다음 게이트를 평가한다.
- **Wire Labels:** 모든 전선(wire) $w_i$마다 $P_1$이 값 0과 1에 대응하는 무작위 키 두 개 $k_i^0, k_i^1$ (wire labels)를 배정한다.
    - 실행 중 선의 실제 비트를 active value라고 한다. 평가자가 게이트 사이에 넘기는 것은 그 비트에 대응하는 active label이다.
    - **핵심 불변량 (Invariant):** 평가자 $P_2$는 각 중간 선에서 실제 값에 대응하는 active label 하나만 얻는다. 반대 값에 대응하는 inactive label은 받지 않는다. 레이블 자체는 값과의 대응을 알려 주지 않는다. 자기 입력과 최종 출력, 공개 회로에서 논리적으로 따라오는 값은 알 수 있다.
- **Garbled Gates:** 입력선 $w_i, w_j$, 출력선 $w_t$인 게이트 $G$에 대해 $P_1$은 아래 4행 표를 만들고 행 순서를 섞는다(garbled table).

| 입력 $(v_i, v_j)$ | 일반 게이트 $G$ | AND 게이트 예시 |
|---|---|---|
| $(0, 0)$ | $\mathrm{Enc}_{k_i^0, k_j^0}(k_t^{G(0, 0)})$ | $\mathrm{Enc}_{k_i^0, k_j^0}(k_t^0)$ |
| $(0, 1)$ | $\mathrm{Enc}_{k_i^0, k_j^1}(k_t^{G(0, 1)})$ | $\mathrm{Enc}_{k_i^0, k_j^1}(k_t^0)$ |
| $(1, 0)$ | $\mathrm{Enc}_{k_i^1, k_j^0}(k_t^{G(1, 0)})$ | $\mathrm{Enc}_{k_i^1, k_j^0}(k_t^0)$ |
| $(1, 1)$ | $\mathrm{Enc}_{k_i^1, k_j^1}(k_t^{G(1, 1)})$ | $\mathrm{Enc}_{k_i^1, k_j^1}(k_t^1)$ |

- **행을 섞지 않으면 뭐가 망가지는가?** 위 표를 섞지 않고 그대로 주면, 4번째 행을 연 평가자는 두 입력선이 모두 $(1, 1)$이라는 사실을 즉시 알아내 보안이 깨진다.

##### 전체 조립 (Putting It Together)

1. $P_1$이 모든 게이트의 garbled table을 $P_2$에게 보낸다.
2. **입력 레이블 전달:** $P_1$의 입력선 active label은 직접 보내고, $P_2$의 입력선 active label은 각 비트마다 1-out-of-2 OT로 전달한다.
3. $P_2$는 Point-and-Permute(4행 표이므로 입력선당 포인터 1비트, 행당 2비트)를 써서 게이트를 위상 순서대로 하나씩 평가한다.
4. 최종 출력선의 레이블을 얻으면 $P_1$에게 보내 해독받거나, 라운드 1회를 아끼기 위해 $P_1$이 애초에 출력 해독표(output decoding table: label → 0/1)를 garbled circuit에 함께 넣어 보내 $P_2$가 직접 해독한다.

##### 보안 직관과 평가자 시뮬레이터 $Sim_{P_2}$

- **준정직한 생성자 $P_1$이 부패한 경우:** 안전한 OT를 가정하면 $P_1$은 OT에서 $P_2$의 선택 비트를 배우지 못한다. 두 사람 모두 출력하는 버전에서 $P_2$가 마지막에 보내는 것은 허용된 출력 $F(x,y)$다.
- **평가자 $P_2$ 부패 시 직관:**
    - 입력선에서 $P_2$는 각 선당 active label 1개만 받는다.
    - 게이트의 두 입력선에서 active label을 하나씩 갖고 있으면, 그 둘로 지정된 한 행을 열어 출력선의 active label 하나를 얻는다. 위상 순서대로 이 과정을 반복한다.
    - 레이블에서 중간 비트를 따로 읽을 수는 없다. 다만 $y$와 $F(x,y)$에서 이미 추론할 수 있는 비트까지 숨기는 것은 아니다.
- **평가자 시뮬레이터 $Sim_{P_2}(y, F(x, y))$:** $x$를 전혀 모르는 상태에서 오직 $y$와 최종 출력 $F(x, y)$만으로 $P_2$의 view를 모사한다.
    1. 모든 전선(입력·내부·출력)에 대해 무작위 레이블을 딱 1개씩만 뽑아 active label로 삼는다 (실제 0/1 값은 정하지 않음!).
    2. 각 garbled gate에서 두 입력 active label이 가리키는 딱 1개 칸에만 출력 active label을 정상 암호화해 넣고, 나머지 3개의 "inactive" 칸은 아무 내용 없는 dummy 암호문(무작위 문자열)으로 채운다.
    3. 최종 출력선의 active label이 주어진 출력 $F(x, y)$로 해독되도록 출력 해독표를 만든다.
    4. 입력선 active label들을 $P_1$이 보낸 메시지 및 OT 출력 자리에 배치한다.
- **왜 실제 view와 구별 불가능한가?**
    - 나머지 세 행에는 $P_2$가 받지 않은 키가 하나 이상 필요하다. 강의의 보안 가정 아래에서는 이 행들을 같은 길이의 무작위 문자열로 바꾸어도 효율적으로 구별할 수 없다.
    - **7주차 QR 시뮬레이터와의 공통점:** 실제 비밀($x$)을 모른 채, 상대방이 실제로 확인·열어볼 수 있는 단 하나의 경로만 일관되게 끼워 맞추고 확인할 수 없는 나머지는 채워 넣는 방식이다.

#### 14주차 확인 문제: OT와 garbled gate

1. 공개키 기반 준정직 OT에서 (a) 수신자 $R$ 부패 시 시뮬레이터를 쓰고, (b) 무작위 공개키 $pk'$를 "키 생성을 한 번 더 돌려 $sk'$를 지우는 방식"으로 만들면 왜 준정직 안전성부터 깨지며, (c) 악의적 $R$이 프로토콜을 어떻게 깨는지 서술하시오.

    → (a) $Sim_R(b, x_b)$는 $(sk, pk)$와 무작위 $pk'$를 만든 뒤 $e_b = \mathrm{Enc}_{pk}(x_b)$, $e_{1-b} = \mathrm{Enc}_{pk'}(0^n)$로 채우며, 샘플링 난수를 포함한 view에서도 두 암호문 분포가 구별 불가능하다는 가정을 쓴다. (b) $R$의 view에는 random tape가 포함되므로, 키 생성을 돌리고 $sk'$를 지우면 random tape로 키 생성을 재실행해 $sk'$를 복원하고 $x_{1-b}$를 해독할 수 있어 준정직부터 깨진다. (c) 악의적 $R$은 정상 키 쌍 두 개 $(sk_0, pk_0), (sk_1, pk_1)$를 모두 만들어 보내 $e_0, e_1$을 둘 다 복호화해 $x_0, x_1$을 모두 얻으며, 이는 1개만 주는 이상 세계 $F_{OT}$에서 불가능하다.

2. 조회표 암호화에서 (a) 한쪽 키만 가진 행에서는 무엇이 숨겨져야 하는가? 전체 표에서 그 키를 쓴 행의 개수만으로 $x$를 알 수 있는가? (b) 0 채우기 대비 Point-and-Permute의 이점과 포인터 비트를 기존 키에서 떼지 않고 덧붙이는(append) 이유는?

    → (a) 부분 복호화도, 특정 행에 그 키가 쓰였는지 판별하는 일도 불가능해야 한다. 전체 표에서 각 $k_x$는 똑같이 $\lvert Y\rvert$번 쓰이므로 개수만으로 $x$를 알 수 없다. (b) 0 채우기는 평균 절반($(N+1)/2$회)을 복호화해야 하지만, Point-and-Permute는 무작위 포인터 순으로 정렬해 순열과 인덱싱을 동시에 해결하므로 단 1회 복호화로 끝나며 0 채우기도 불필요하다. 기존 키에서 비트를 떼면 키 길이(보안 강도 $\kappa$)가 줄어들므로 반드시 덧붙여야 한다.

3. Yao GC에서 평가자 $P_2$가 부패했을 때의 시뮬레이터 $Sim_{P_2}(y, F(x, y))$를 서술하고, 왜 실제 view와 구별 불가능한지 설명하시오.

    → $Sim_{P_2}$는 모든 선에 무작위 active label을 하나씩만 정하고, 각 게이트의 active 포인터 위치 1칸만 출력 active label로 정상 암호화하며 나머지 3칸은 dummy(무작위 문자열)로 채운 뒤, 출력선 active label이 $F(x, y)$로 해독되도록 해독표를 만든다. $P_2$는 게이트당 1행만 열 수 있고 나머지 3행은 갖지 못한 키로 암호화되어 있어 진짜 암호문과 dummy를 구별할 수 없기 때문이다.

#### Yao의 구체 프로토콜 — 레이블 생성 · 게이트 Garbling · 출력 해독표

구체 프로토콜에서는 설명을 깔끔하게 하기 위해 Random Oracle(이상적 해시 함수) $H$를 사용한다. (실제 Yao GC 자체는 더 약한 가정인 PRF로도 안전하다.)

##### Wire Label 생성 (키 + 포인터 비트)

모든 전선(wire) $i$마다 생성자 $P_1$은 무작위 키 두 개 $k_i^0, k_i^1 \in_R \{0, 1\}^\kappa$와 무작위 포인터 마스크 비트 $\lambda_i \in_R \{0, 1\}$을 뽑는다.

- **값 $v \in \{0, 1\}$의 포인터 비트:** $p_i^v = v \oplus \lambda_i$ (즉 $p_i^0 = \lambda_i$, $p_i^1 = 1 - p_i^0 = p_i^0 \oplus 1$).
- **최종 wire label:** $w_i^v = (k_i^v, p_i^v) \in \{0, 1\}^{\kappa+1}$ (총 $\kappa + 1$ 비트).
- **핵심:** $P_1$은 선마다 마스크 $\lambda_i$를 독립적으로 뽑는다. $P_2$는 자기 입력선처럼 값과 포인터를 모두 아는 선에서는 그 선의 마스크를 계산할 수 있다. 이 마스크로 다른 선의 포인터를 해석할 수는 없다.

##### 게이트 $G_i$ Garbling 수식

$P_1$은 게이트들을 위상 순서(topological order)로 처리한다. $i$번째 게이트 $G_i$ (논리함수 $g_i$, 입력선 $a, b$, 출력선 $c$)의 4가지 입력 조합 $(v_a, v_b) \in \{0, 1\}^2$에 대해 아래 암호문을 만들고, 포인터 자리 $\langle p_a^{v_a}, p_b^{v_b} \rangle$에 배치한다.

$$
e_{v_a, v_b} = H(k_a^{v_a} \,\Vert\, k_b^{v_b} \,\Vert\, i) \oplus w_c^{g_i(v_a, v_b)} \quad\longrightarrow\quad \text{자리 } \langle p_a^{v_a}, p_b^{v_b} \rangle \text{에 저장}
$$

- **수식 4요소 해부 & "이 조건이 빠지면 뭐가 망가지는가?"**
    1. **$H(k_a^{v_a} \,\Vert\, k_b^{v_b} \,\Vert\, i)$ (길이 $\kappa + 1$ 비트):** 두 키를 이어 붙인 해시값으로 만든 일회용 패드다. 두 키 중 하나라도 모르면 패드가 완전히 무작위라 부분 복호화도, 키 사용 여부 판별도 불가능하다.
    2. **출력 레이블 $w_c^{g_i(v_a, v_b)}$ 전체를 가림:** 키 $k_c$뿐만 아니라 다음 게이트에서 쓸 포인터 비트 $p_c$까지 함께 XOR해 가린다. (위첨자 $g_i(v_a, v_b)$는 거듭제곱이 아니라 0/1 중 어느 레이블인지 고르는 인덱스다.)
    3. **자리 $\langle p_a^{v_a}, p_b^{v_b} \rangle$ 정렬:** 각 선의 두 포인터가 서로 반대($p_a^1 = p_a^0 \oplus 1$)이므로 4개 조합이 정확히 서로 다른 4칸에 충돌 없이 들어가며, 값 순서가 아닌 무작위 포인터 순으로 섞인다.
    4. **게이트 번호 $i$를 빼면 뭐가 망가지는가?:** 만약 같은 두 입력선 $a, b$가 서로 다른 두 게이트에 함께 입력된다고 하자. 게이트 번호 $i$가 없으면 두 게이트 표의 같은 위치가 똑같은 패드 $H(k_a \,\Vert\, k_b)$로 암호화된다. 평가자가 두 암호문을 XOR하면 패드가 소거되어 두 출력 레이블의 XOR이 드러나고, 그중 하나가 active label이면 다른 선의 비밀 정보(inactive label 등)가 유출될 수 있다! 따라서 게이트 번호 $i$로 모든 게이트의 암호화를 독립화한다.

##### 출력 해독표 (Output Decoding Table)

라운드 1회를 아끼기 위해, $P_1$은 게이트 $G_j$의 출력인 각 회로 출력선 $w_i$마다 아래 2비트짜리 해독표 $D_i$를 함께 보낸다.

$$
e_v = \mathrm{lsb}(H(k_i^v \,\Vert\, \text{"out"} \,\Vert\, j)) \oplus v \quad (v \in \{0, 1\}), \qquad \text{자리 } p_i^v \text{에 저장}
$$

- **특징 3가지:**
    1. 평문 출력 $v$가 1비트이므로 $H$ 출력의 최하위 1비트(lsb)만 XOR한다.
    2. 도메인 분리 문자열 "out"을 넣어 일반 게이트 암호화 해시 입력과 절대 겹치지 않게 한다.
    3. $p_i^1 = p_i^0 \oplus 1$이므로 두 항목이 자리 0과 1에 충돌 없이 들어가며, 해독표의 두 비트가 같을 수도 있어(예: 둘 다 1) 해독표 자체만 봐서는 어느 자리가 0인지 1인지 알 수 없다.

##### 전체 5단계 프로토콜과 귀납법 기반 정확성 증명

1. **$P_1$ Garbling:** 회로 $C$의 모든 레이블 · garbled table · 출력 해독표를 만들어 $\hat{C}$를 $P_2$에게 보낸다.
2. **$P_1$ 입력 전달:** $P_1$이 자기 입력선들의 active label을 직접 보낸다.
3. **$P_2$ 입력 전달 (OT):** $P_2$의 각 입력선마다 1-out-of-2 OT를 실행해 $P_2$가 자기 입력 비트에 해당하는 active label만 얻는다.
4. **$P_2$ 게이트 평가:** 위상 순서대로 각 게이트 $G_i$의 표 $T_i$에서 두 입력 active label $(k_a, p_a), (k_b, p_b)$의 포인터 자리 $\langle p_a, p_b \rangle$ 딱 1칸을 읽어 출력 active label을 복원한다.

    $$
    w_c = H(k_a \,\Vert\, k_b \,\Vert\, i) \oplus T_i\langle p_a, p_b \rangle
    $$

5. **출력 해독:** 최종 출력선 active label $(k, p)$로 해독표 $D\langle p \rangle$를 열어 평문 비트 $v = \mathrm{lsb}(H(k \,\Vert\, \text{"out"} \,\Vert\, j)) \oplus D\langle p \rangle$를 얻고 $P_1$에게 보내 둘 다 출력한다.

- **정확성 증명 (위상 순서 귀납법):** 입력선에서는 2·3단계 덕분에 $P_2$가 실제 입력값의 active label을 갖는다. 게이트 $G_i$의 두 입력선에서 실제 값 $(v_a, v_b)$의 active label을 갖고 있다고 가정하면, 포인터 $(p_a^{v_a}, p_b^{v_b})$가 정확히 $e_{v_a, v_b}$가 놓인 칸을 가리키고, 같은 패드를 한 번 더 XOR하면 패드가 상쇄되어 실제 출력값의 active label $w_c^{g_i(v_a, v_b)}$가 정확히 남는다. 출력선에서도 같은 패드가 상쇄되어 실제 비트 $v$가 복원된다.

#### 손계산 완전 추적 — AND 1게이트 & 3게이트 회로

##### 예제 1: AND 게이트 1개 ($c = a \land b$, 입력 $x = 1, y = 1$)

- **포인터 설정:** $p_a^0 = 1, p_a^1 = 0$ ($\lambda_a = 1$); $p_b^0 = 0, p_b^1 = 1$ ($\lambda_b = 0$).
- **포인터 순서로 정렬된 Garbled Table** (값 순서 $(0,0), (0,1), (1,0), (1,1)$이 자리 $(1,0), (1,1), (0,0), (0,1)$로 완전히 섞임):

| 자리 $\langle p_a, p_b \rangle$ | 저장된 암호문 ($P_2$가 받는 표) | 해당 행에 배정한 입력 조합 $(v_a,v_b)$ (생성자가 정한 대응) |
|---|---|---|
| $\langle 0, 0 \rangle$ | $e_{1, 0} = H(k_a^1 \,\Vert\, k_b^0 \,\Vert\, 1) \oplus w_c^0$ | $(1, 0) \to 0$ |
| $\langle 0, 1 \rangle$ | $e_{1, 1} = H(k_a^1 \,\Vert\, k_b^1 \,\Vert\, 1) \oplus w_c^1$ | $(1, 1) \to 1$ |
| $\langle 1, 0 \rangle$ | $e_{0, 0} = H(k_a^0 \,\Vert\, k_b^0 \,\Vert\, 1) \oplus w_c^0$ | $(0, 0) \to 0$ |
| $\langle 1, 1 \rangle$ | $e_{0, 1} = H(k_a^0 \,\Vert\, k_b^1 \,\Vert\, 1) \oplus w_c^0$ | $(0, 1) \to 0$ |

- **평가:** $P_2$는 $w_a^1 = (k_a^1, 0)$ (직접)과 $w_b^1 = (k_b^1, 1)$ (OT)를 받아 자리 $\langle 0, 1 \rangle$만 읽고 $H(k_a^1 \,\Vert\, k_b^1 \,\Vert\, 1)$을 XOR해 $w_c^1$을 얻는다. ($\kappa = 4$인 예: $01000 \oplus 11001 = 10001 = (1000, 1)$, 해독표 $D\langle 0 \rangle = 1$, $D\langle 1 \rangle = 1$에서 $0 \oplus D\langle 1 \rangle = 1$ 출력.)

##### 예제 2: 3게이트 회로 전체 추적

- **회로:** $F(x, y) = (x_0 \land y_1) \land (x_2 \lor y_3)$
    - Gate 0 (AND): wire 0($x_0$), wire 1($y_1$) → wire 4
    - Gate 1 (OR): wire 2($x_2$), wire 3($y_3$) → wire 5
    - Gate 2 (AND): wire 4, wire 5 → wire 6 (최종 출력)
- **마스크 비트 $\lambda_i$:** $\lambda_0 = 1, \lambda_1 = 0, \lambda_2 = 0, \lambda_3 = 1, \lambda_4 = 1, \lambda_5 = 0, \lambda_6 = 1$.
- **실행 1:** 입력 $x = (x_0, x_2) = (1, 0)$, $y = (y_1, y_3) = (0, 1)$
    1. $P_2$가 받는 입력 레이블 4개: $w_0^1 = (k_0^1, 0)$, $w_1^0 = (k_1^0, 0)$ (OT), $w_2^0 = (k_2^0, 0)$, $w_3^1 = (k_3^1, 0)$ (OT).
    2. Gate 0 (AND): 포인터 $\langle 0, 0 \rangle$ 읽기 → $w_4^0 = (k_4^0, 1)$ (내부값 $1 \land 0 = 0$).
    3. Gate 1 (OR): 포인터 $\langle 0, 0 \rangle$ 읽기 → $w_5^1 = (k_5^1, 1)$ (내부값 $0 \lor 1 = 1$).
    4. Gate 2 (AND): wire 4, 5의 출력 레이블 $(k_4^0, 1), (k_5^1, 1)$이 그대로 Gate 2의 입력 키가 되어(chaining!) 포인터 $\langle 1, 1 \rangle$ 읽기 → $w_6^0 = (k_6^0, 1)$.
    5. 해독: $p_6 = 1$이므로 해독표 자리 1 읽기 → $\mathrm{lsb}(H(k_6^0 \,\Vert\, \text{"out"} \,\Vert\, 2)) \oplus D\langle 1 \rangle = 0$ 출력.
- **$P_2$가 알게 된 것의 정확한 경계:**
    - 위 실행에서 $P_2$는 $y_1 = 0, y_3 = 1$이므로 회로 구조상 $x$가 무엇이든 $v_4 = 0, v_5 = 1, F = 0$임을 스스로 안다 → $x$에 대해 아무것도 못 배움.
    - 반면 만약 $y = (1, 1)$이었다면 $F(x, y) = x_0$이므로 $P_2$가 $x_0$를 정확히 알게 되지만, 이는 출력 $F(x, y)$와 자기 입력 $y$에서 논리적으로 따라 나오는 정보이므로 허용된다 ("출력 외에 아무것도 안 배움" ≠ "아무것도 안 배움").

##### 추가자료 연습문제: 입력을 바꿔 세 게이트 평가하기

14주차 추가자료 36~37쪽의 **Exercise: Evaluate It Yourself**다. 위 예제의 레이블과 표를 그대로 두고 입력을 $x=(x_0,x_2)=(0,1)$, $y=(y_1,y_3)=(1,0)$으로 바꾼다. 두 입력은 각각 독립된 손계산 예시다. 실제 프로토콜에서는 실행마다 새로 garble한다.

**1. 입력 레이블을 선 번호 순서로 적는다.** $x$는 선 0과 2에, $y$는 선 1과 3에 들어간다. 따라서 $(v_0,v_1,v_2,v_3)=(0,1,1,0)$이다. 각 선에서 $p_i^{v_i}=v_i\oplus\lambda_i$를 계산한다.

| 선 | 실제 값 | 포인터 계산 | $P_2$가 갖는 레이블 |
| --- | --- | --- | --- |
| 0 | $x_0=0$ | $0\oplus1=1$ | $w_0^0=(k_0^0,1)$ |
| 1 | $y_1=1$ | $1\oplus0=1$ | $w_1^1=(k_1^1,1)$ |
| 2 | $x_2=1$ | $1\oplus0=1$ | $w_2^1=(k_2^1,1)$ |
| 3 | $y_3=0$ | $0\oplus1=1$ | $w_3^0=(k_3^0,1)$ |

선 0과 2의 레이블은 $P_1$이 직접 보내고, 선 1과 3의 레이블은 $P_2$가 OT로 얻는다. 실제 값과 키의 위첨자는 풀이를 위해 적었다. $P_2$에게 보이는 것은 키의 비트열과 포인터다.

**2. 포인터로 행을 고르고 키로 연다.** 게이트 0에서 두 입력 레이블의 포인터가 모두 1이므로 $T_0\langle1,1\rangle$을 읽는다. 이 행에 든 값은 $H(k_0^0\Vert k_1^1\Vert 0)\oplus w_4^0$이다. 같은 해시값을 한 번 더 XOR하면 패드가 사라져 다음 레이블이 나온다.

$$
H(k_0^0\Vert k_1^1\Vert 0)\oplus T_0\langle1,1\rangle
= w_4^0=(k_4^0,1).
$$

게이트 1에서도 $w_2^1,w_3^0$의 포인터로 행을 고른다. 게이트 2에서는 앞에서 얻은 **두 레이블을 그대로 입력**으로 쓴다. 선 4와 5의 비트를 먼저 해독할 필요가 없다.

| 게이트 | 입력 레이블 | 읽는 자리 | 실제 값으로 검산 | 얻는 레이블 |
| --- | --- | --- | --- | --- |
| 0 (AND) | $w_0^0,w_1^1$ | $\langle1,1\rangle$ | $0\land1=0$ | $w_4^0=(k_4^0,1)$ |
| 1 (OR) | $w_2^1,w_3^0$ | $\langle1,1\rangle$ | $1\lor0=1$ | $w_5^1=(k_5^1,1)$ |
| 2 (AND) | $w_4^0,w_5^1$ | $\langle1,1\rangle$ | $0\land1=0$ | $w_6^0=(k_6^0,1)$ |

얻은 포인터도 검산할 수 있다. 선 4는 $0\oplus1=1$, 선 5는 $1\oplus0=1$, 선 6은 $0\oplus1=1$이다. 게이트 0과 1의 실제 입력은 각각 $(0,1)$과 $(1,0)$인데 읽은 자리는 같다. 선마다 마스크가 다를 수 있어 **같은 자리라는 사실만으로 실제 입력이 같은지 알 수 없다.**

**3. 최종 출력을 해독한다.** $w_6^0=(k_6^0,1)$의 포인터 1은 해독표에서 읽을 자리다. 그 자리를 열어 얻는 **출력은 0**이다.

$$
\mathrm{lsb}\bigl(H(k_6^0\Vert\texttt{out}\Vert 2)\bigr)\oplus D\langle1\rangle=0.
$$

**4. 출력으로 알 수 있는 범위를 구한다.** $P_2$가 아는 자기 입력 $y=(1,0)$만 먼저 대입한다.

$$
F(x,y)=(x_0\land1)\land(x_2\lor0)=x_0\land x_2.
$$

출력이 0이므로 $x_0,x_2$가 **둘 다 1인 경우만 제외**된다. 가능한 $x$는 $(0,0),(0,1),(1,0)$ 세 가지다. 실제 입력은 $(0,1)$이지만 $P_2$는 어느 쪽이 0인지 특정할 수 없다. 앞의 실행 1에서는 $y=(0,1)$이라 모든 $x$에서 출력이 0이었다. 출력 비트가 같아도 자기 입력에 따라 추론할 수 있는 내용이 달라진다.

#### Garbled Circuit 재사용 금지 · 비용 계산 · 4대 개선 기법

##### 왜 Garbled Circuit은 딱 한 번만 써야 하는가? (Reuse Attack)

- 기본 Yao GC의 안전성은 한 번의 실행을 전제로 한다. 다른 입력으로 다시 계산할 때 같은 $\hat C$와 같은 레이블을 재사용하면 이 보장이 사라진다.
- **이유:** 입력이 바뀌면 평가자 $P_2$가 같은 전선의 두 레이블(0과 1)을 모두 손에 쥐게 되기 때문이다!
- 위 3게이트 회로에서 $(x = (1, 0), y = (0, 1))$ 뒤에 $(x = (0, 1), y = (1, 0))$을 같은 $\hat{C}$로 한 번 더 돌리면:
    1. $P_2$는 자기 입력선 1, 3의 0/1 레이블을 다 갖고 뜻도 알므로, $y$를 마음대로 바꿔 회로를 오프라인으로 무한 재평가할 수 있다.
    2. $y = (1, 1)$로 두고 wire 0의 두 레이블을 번갈아 넣어 보면($F = x_0$) wire 0의 어느 레이블이 1인지 바로 드러난다.
    3. wire 0에 1의 레이블을 넣고 $y = (1, 0)$으로 두면($F = x_2$) wire 2의 두 레이블 뜻까지 전부 노출된다.
- **결론:** 새 입력으로 다시 계산하려면 반드시 새 키와 새 $\lambda_i$로 회로를 처음부터 새로 garble해야 한다.

##### Yao GC 비용 총정리

게이트 수 $g$, $P_1$ 입력 $n_1$ 비트, $P_2$ 입력 $n_2$ 비트, 출력 $m$ 비트일 때 (괄호는 위 3게이트 예제: $g = 3$, $n_1 = n_2 = 2$, $m = 1$):

| 비용 항목 | 일반 공식 | 3게이트 예제 |
|---|---|---|
| 전송할 Garbled rows | $4g$개 암호문 (각 $\kappa + 1$ 비트) + 해독표 $2m$ 비트 | 12행 + 2비트 |
| $P_1$ (생성자)의 $H$ 호출 | $4g + 2m$회 (게이트당 4회 + 출력당 2회) | $12 + 2 = 14$회 |
| $P_2$ (평가자)의 $H$ 호출 | $g + m$회 (게이트당 1회 + 출력당 1회) | $3 + 1 = 4$회 |
| OT 횟수 | $n_2$회 ($P_2$ 입력 비트당 1회) | 2회 |
| 라운드 수 | 상수 라운드 (회로 크기·깊이와 무관!) | 상수 |

- **핵심 포인트:** Point-and-Permute 덕분에 생성자($P_1$)가 평가자($P_2$)보다 게이트당 정확히 4배의 해시 연산을 하며, 평가자는 게이트당 단 1번만 해시한다.

##### 실전 성능을 끌어올리는 4대 개선 기법

| 개선 기법 | 무엇을 얼마나 줄이는가? | 핵심 효과 |
|---|---|---|
| Row Reduction (GRR3) / Half-Gates | 통신량(Garbled table 크기) | 게이트당 암호문 4개 → GRR3 3개 → Half-Gates 2개 (AND 게이트 기준) |
| Free-XOR | XOR 게이트의 통신량 + $H$ 호출 | XOR 게이트를 암호화 없이 평가 → 암호문 0개, $H$ 호출 0회 |
| $H$의 효율적 구현 (고정 키 AES) | 게이트당 계산량 | $H$를 CPU 하드웨어 가속 명령어(AES-NI)를 쓰는 고정 키 AES로 구현 |
| OT Extension (IKNP 03) | 대량 OT의 공개키 연산 비용 | $\kappa$개의 기본 OT와 추가 대칭키 연산으로 많은 OT를 처리 |

강의에서는 OT Extension의 공개키 비용을 **$\kappa$번의 공개키 연산**으로 요약한다. 핵심은 보안 매개변수 $\kappa$를 고정하면 확장할 OT 개수 $n_2$가 늘어도 기본 OT는 $\kappa$개만 필요하다는 점이다. 기본 OT 한 번에 실제로 필요한 공개키 연산 횟수는 구현에 따라 달라진다.

#### 14주차 확인 문제: 구체 프로토콜과 비용

1. 구체 Yao GC의 게이트 암호화 식 $e_{v_a, v_b} = H(k_a^{v_a} \,\Vert\, k_b^{v_b} \,\Vert\, i) \oplus w_c^{g_i(v_a, v_b)}$에서 (a) 게이트 번호 $i$를 빼면 어떤 공격이 가능해지며, (b) 출력 해독표에서 "out"과 lsb를 쓰는 이유는 무엇인가?

    → (a) 같은 두 입력선 $a, b$가 두 게이트에 함께 들어갈 때 $i$가 없으면 동일한 패드 $H(k_a \,\Vert\, k_b)$가 재사용된다. 두 암호문을 XOR하면 패드가 지워져 두 출력 레이블의 XOR이 노출되고, 하나가 active label이면 다른 선의 비밀 정보가 샐 수 있다. (b) "out"은 해독표 해시 입력을 게이트 암호화 해시와 도메인 분리하기 위함이며, 출력 평문 $v$가 1비트이므로 최하위 1비트(lsb)만 XOR한다.

2. Yao GC에서 생성자 $P_1$과 평가자 $P_2$의 $H$ 호출 횟수가 왜 게이트당 4회 vs. 1회로 차이가 나며, 같은 Garbled Circuit을 다른 입력으로 재사용하면 왜 보안이 깨지는가?

    → $P_1$은 4가지 입력 조합을 모두 암호화해야 하므로 게이트당 $H$를 4번 부르지만, $P_2$는 Point-and-Permute 포인터 $\langle p_a, p_b \rangle$가 가리키는 단 1개 행만 열므로 1번만 부른다. 같은 garbled table과 레이블을 재사용하면 입력이 바뀐 선의 두 레이블이 모두 전달될 수 있다. 그러면 한 번의 실행에서 허용된 출력 이상의 정보가 드러날 수 있다.

3. 기본 Yao GC의 비용 병목을 줄이는 4가지 개선 기법(Half-Gates, Free-XOR, 고정 키 AES, OT Extension)이 각각 어떤 비용을 얼마나 줄이는지 쓰고, 특히 OT Extension이 공개키 연산을 완전히 0번으로 만드는지 설명하시오.

    → Half-Gates는 AND 게이트당 암호문을 4개에서 2개로 줄이고, Free-XOR은 XOR 게이트의 암호문과 해시 호출을 없앤다. 고정 키 AES는 $H$ 계산을 빠르게 한다. 강의의 OT Extension은 $\kappa$개의 기본 OT에 공개키 비용을 지불하고 나머지를 대칭키 연산으로 처리한다. 따라서 공개키 비용이 0이 되지는 않는다.

</details>

## 문제 보는 법

앞에서 정리한 내용을 서술형 문제로 다시 묶었다. 영지식 증명에서 시작해 SNARK와 KZG 다항식 commitment, Plonk, 다자간 계산과 Garbled Circuit 순서로 간다. 그 뒤에 여러 글의 내용을 한 답안으로 이어야 하는 종합 문제를 두었다. 마지막에는 앞의 내용을 시험처럼 묶은 모의시험 3회분이 있다.

주제마다 따로 정리한 글이 있고 그 글 끝에 복습문제가 있다. 여기 모은 문제는 그것과 겹치지 않게 새로 만든 것으로, 답안을 처음부터 끝까지 직접 써 보는 데 쓴다. 정의는 조건과 양화사의 순서까지, 프로토콜은 누가 무엇을 언제 보내는지까지 적어야 답이 된다.

낱개 문제는 65개이고 답안은 접어 두었다. 계산 조건이 긴 문제는 먼저 조건과 소문항이 보이고, 그 안에서 풀이를 따로 펼칠 수 있다. 문제를 읽고 답을 먼저 쓴 다음 펴서 맞춰 본다. 답안 끝의 링크는 원래 글에서 그 내용을 설명하는 절이다. 문제 앞의 표시는 유형을 나타낸다.

| 표시 | 묻는 것 |
| --- | --- |
| [정의] | 용어와 성질의 정의. 조건, 양화사의 순서, 확률이 무엇에 대한 것인지까지 적는다 |
| [비교] | 두 개념의 차이. 같은 기준으로 나란히 놓는다 |
| [흐름] | 프로토콜이나 알고리즘의 순서. 누가 무엇을 만들어 누구에게 보내는지 적는다 |
| [유도] | 왜 성립하는지를 식이나 논증으로 보인다 |
| [계산] | 작은 숫자로 직접 실행한다 |
| [종합] | 여러 글의 내용을 한 답안으로 잇는다 |

문제는 모두 이 글을 쓰면서 만든 것이고 기출문제가 아니다. 계산 문제의 숫자는 원래 글의 예제와 다르게 골랐고, 답은 따로 계산해 확인했다.

| 절 | 문제 | 바탕이 된 글 |
| --- | --- | --- |
| [1. 영지식 증명](#1-영지식-증명) | 1~15 | 13·14·15번 글 |
| [2. SNARK와 KZG](#2-snark와-kzg) | 16~29 | 16·17번 글 |
| [3. Plonk](#3-plonk) | 30~45 | 18·19번 글 |
| [4. MPC와 Garbled Circuit](#4-mpc와-garbled-circuit) | 46~61 | 20·21번 글 |
| [5. 여러 글을 잇는 문제](#5-여러-글을-잇는-문제) | 62~65 | 14~21번 글 |
| [6. 모의시험](#6-모의시험) | 0회(한 줄 개념쓰기), 1·2회(계산 포함) | 13~21번 글 |

시간이 부족하면 [모의시험 0회](#모의시험-0회)부터 답을 가리고 쓴다. 정의에서 조건이 빠지거나 식이 막히면 아래 표에서 해당 문제를 찾아 풀고, 다시 0회 질문만 보고 쓴다.

| 주제 | 0회 | 서술형 | 계산 |
| --- | --- | --- | --- |
| 영지식 증명 | 1~2 | 3, 7~12 | 6, 13 |
| SNARK와 KZG | 3~6 | 17, 20, 21, 23, 24, 26, 28 | 22, 25, 29 |
| Plonk | 7~8 | 30~32, 34, 36, 38, 40~42, 44 | 33, 35, 37, 43 |
| MPC | 9~10 | 46~48, 52~54 | 50, 51 |
| OT와 Garbled Circuit | 11~12 | 55~60 | 61 |

## 1. 영지식 증명

### NP 증명과 witness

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

### 대화형 증명과 QR 프로토콜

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

### 영지식의 정의와 시뮬레이터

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

### 지식 증명과 추출기

<details><summary>11. [흐름] proof of knowledge를 knowledge extractor로 정의하고, QR 프로토콜의 추출기(extractor)가 witness를 얻는 절차를 순서대로 쓰라. 그 출력이 유효한 witness인 이유도 보이라.</summary>

QR에서 "$x^2\equiv y\pmod N$인 $x$가 존재한다"(membership)와 "증명자가 그런 $x$를 알고 있다"(knowledge)는 구별되는 주장이다. 기계가 무언가를 안다는 것은 그 증명자를 이용해 witness를 효율적으로 계산할 수 있는가로 정의한다. 공개 입력 $u$와 witness $w$의 관계를 $R(u,w)=1$로 쓸 때, knowledge extractor $E$는 공개 입력과 증명자 $P^*$에 대한 접근을 받아 유효한 $w$를 출력하는 알고리즘이다. 핵심은 어떤 수락 확률부터 효율적인 추출을 요구하느냐다.

성공률이 단지 양수라는 이유만으로 효율적인 추출을 요구하지는 않는다. 성공률을 $p$, knowledge error를 $\kappa$라 하면 $p-\kappa$가 무시할 수 없을 만큼 클 때 기대 다항시간 추출을 보장한다. QR 한 라운드에서 추출의 기대 시도 횟수는 $1/[2(p-\kappa)]$ 이하다. knowledge error는 witness 없이도 우연히 통과할 수 있는 기준선으로 이해하면 된다. QR 한 라운드에서는 답할 수 있는 질문 하나를 미리 찍는 전략으로 $1/2$를 달성할 수 있으므로, 그 정도의 성공만으로는 지식을 결론 내릴 수 없다.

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

### Graph Isomorphism과 Σ-protocol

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

## 2. SNARK와 KZG

### SNARK의 네 성질과 영지식

<details><summary>16. [정의] SNARK의 S(Succinct)와 N(Non-interactive)이 각각 요구하는 것을 정의하고, 각 성질만으로는 따라오지 않는 것을 함께 서술하라.</summary>

Succinct는 증명 길이와 검증 비용이 원래의 큰 계산에 비해 작아야 한다는 요구다. 증명이 짧다는 것과 검증이 빠르다는 것을 모두 포함한다. 관계를 검사하는 계산의 크기를 $T$라 할 때, $T$에 비례하는 실행 기록 전체를 보내고 검증자가 전부 재검사하는 방식과 구별된다. 강한 간결성의 예로는 회로 $C$와 공개 입력 $x$에 대해 보안 매개변수 의존성을 생략한 $|\pi|=O(\log|C|)$, $\operatorname{time}(V)=O(|x|+\log|C|)$ 형태가 있다. 모든 SNARK의 복잡도가 이 식 하나라는 뜻은 아니다.

Succinct만으로 따라오지 않는 것이 있다. 공개 입력을 읽는 비용 $|x|$는 남고, 모든 SNARK가 같은 크기의 증명을 갖는 것도 아니다. 증명 생성이 빠르다는 것과 정보가 비공개라는 것도 별개의 요구다. 검증 비용을 줄이기 위해 증명 생성 쪽에는 상당한 계산이 들어갈 수 있고, 짧은 문자열에도 비밀의 특정 비트가 그대로 들어갈 수 있다.

Non-interactive는 증명자가 증명 메시지 $\pi$를 보내면 검증자가 자신의 무작위 질문에 대한 추가 응답을 기다리지 않고 검사한다는 요구다. 증명 생성·검증 단계에 대화가 없다는 성질이다. 공개 매개변수나 검증키가 필요 없다는 뜻이 아니며, 사전 설정을 어떻게 준비하는지는 별도의 문제다. 이 단어 자체가 모든 체계의 공개 검증 가능성을 뜻하지도 않는다.

자세한 설명: 16번 글 [S: Succinct](/posts/ai-security-introduction-to-snark/#s-succinct), [N: Non-interactive](/posts/ai-security-introduction-to-snark/#n-non-interactive), 17번 글 [NARK에 간결성을 더하면 SNARK](/posts/ai-security-week9-kzg-and-polynomial-iop/#nark에-간결성을-더하면-snark)

</details>

<details><summary>17. [비교] proof와 argument의 차이를 건전성이 상대하는 증명자의 범위로 서술하고, SNARK의 K(Knowledge)가 요구하는 것이 membership soundness와 어떻게 다른지, zk-는 여기에 무엇을 더하는지 서술하라.</summary>

Proof와 argument는 건전성(soundness)을 어떤 증명자에 대해 요구하는지가 다르다. Proof는 계산 능력이 무제한인 증명자까지 거짓 입력의 수락 확률을 제한한다. Argument는 효율적인 PPT 증명자에 대해서만 건전성을 요구하는 계산적 보장이다. SNARK의 엄밀한 분류는 argument이고, 공격자의 계산 제한과 암호학적 가정이 보안의 일부가 된다. $\pi$를 관례적으로 "proof"라고 불러도 이 분류는 바뀌지 않는다.

Knowledge는 검증자를 충분히 높은 확률로 설득하는 증명자의 동작에서 witness를 추출할 수 있어야 한다는 요구다(지식 건전성, knowledge soundness). 명제가 참이라는 것만 말하는 membership soundness와 구별된다. 추출기는 보안 정의에 등장하는 알고리즘이다. 실제 검증자가 받은 $\pi$를 해독해 비밀을 읽는 기능이 아니고, 검증자가 증명을 한 번 수락했다는 사실만으로 witness가 검증자에게 전달되는 것도 아니다.

zk-는 증명이 공개 입력과 주장의 참 여부를 넘어서는 witness 정보를 드러내지 않아야 한다는 영지식성(zero-knowledge)을 더한다. SNARK에서 zk-는 선택 사항이다. SNARK라는 이름은 지식 건전성까지 요구하고, zk-SNARK일 때 영지식성도 요구한다.

**빠뜨리기 쉬운 것.** Proof와 argument의 구별은 검증자가 빠른지가 아니라 건전성의 양화 범위(무제한 증명자인가, PPT 증명자인가)에 있다.

자세한 설명: 16번 글 [AR: Argument](/posts/ai-security-introduction-to-snark/#ar-argument), [K: Knowledge](/posts/ai-security-introduction-to-snark/#k-knowledge), [zk-: 선택적으로 추가하는 영지식성(zero-knowledge)](/posts/ai-security-introduction-to-snark/#zk--선택적으로-추가하는-영지식성zero-knowledge)

</details>

### Statement와 witness로 읽는 응용

<details><summary>18. [정의] 서비스가 약속한 모델로 추론했다는 것과 그 모델의 테스트셋 정확도를 가중치를 공개하지 않고 증명하려 한다. 무엇을 공개 입력으로 두고 무엇을 witness로 숨기는지 정하고, 증명할 관계를 식으로 쓰라.</summary>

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

<details><summary>19. [비교] proof-based rollup과 비공개 거래에서 각각 무엇을 공개 입력으로 두고 무엇을 witness로 두는지 적고, 두 응용에서 succinctness와 영지식이 맡는 역할을 비교하라.</summary>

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

### Commitment와 무작위 다항식 검사

<details><summary>20. [정의] commitment의 binding과 hiding을 각각 정의하고, 메시지 후보가 적을 때 c=H(m)만으로는 어느 성질이 깨지는지 서술하라.</summary>

Commitment는 값 $m$을 먼저 고정해 전달하고, 나중에 필요할 때 열어 확인하는 도구다. $\operatorname{Commit}(m,r)\to c$로 $c$를 만들고 $\operatorname{Verify}(m,r,c)\to\{0,1\}$로 연 값을 확인한다. 요구하는 성질은 둘이다.

- **Binding**: 같은 commitment를 서로 다른 메시지로 열 수 없어야 한다.
- **Hiding:** 같은 길이의 두 후보 메시지 중 어느 쪽에 대한 commitment인지 열기 전에 구별하기 어려워야 한다.

가위바위보에서 Alice가 먼저 자신의 수를 고정하고 Bob이 수를 정한 뒤 Alice가 연다고 하자. Binding은 Alice가 뒤늦게 수를 바꾸는 것을 막고, hiding은 Bob이 Alice의 수를 미리 읽는 것을 막는다.

$c=H(m)$이면 메시지 후보가 세 개뿐이므로 Bob이 후보를 모두 해시해 $c$와 비교할 수 있다. 깨지는 것은 hiding이다. 충분히 긴 독립 난수 $r$를 넣은 $H(m,r)$가 이 문제를 피하는 출발점이다.

**빠뜨리기 쉬운 것.** 충돌 저항성만으로 hiding까지 증명되는 것은 아니다. Hiding은 적절한 해시와 난수 길이, random oracle 같은 모델을 함께 전제한다. Binding이 있다고 hiding이 따라오는 것도 아니다.

자세한 설명: 17번 글 [Commitment: 먼저 고정하고 나중에 확인한다](/posts/ai-security-week9-kzg-and-polynomial-iop/#commitment-먼저-고정하고-나중에-확인한다)

</details>

<details><summary>21. [유도] 차수 d 이하인 두 다항식의 동일성을 무작위 한 점의 값만으로 검사할 수 있는 이유를 오류 확률의 상계와 함께 보이고, 다항식을 먼저 고정해야 하는 이유를 서술하라.</summary>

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

<details><summary>22. [계산] F₁₃ 위의 두 다항식 f(X)=X³+4X²+2X+5와 g(X)=X³+X²+3X+2가 무작위 한 점에서 일치할 확률의 상계와 실제 값을 구하라.</summary>

**주어진 것.** $\mathbb F_{13}$ 위에서 차수 한계를 $d=3$으로 두고

$$
f(X)=X^3+4X^2+2X+5,\qquad g(X)=X^3+X^2+3X+2
$$

를 먼저 고정한 뒤 $r\in\mathbb F_{13}$를 균등하게 뽑는다.

- (가) $\Pr_r[f(r)=g(r)]$의 상계를 차수 한계로 구하라.
- (나) $f(r)=g(r)$인 $r$를 모두 찾아 실제 확률을 구하고 상계와 비교하라.
- (다) 체의 크기가 $p\ge 2^{128}$, 차수 한계가 $d\le2^{20}$이면 $f=g$ 검사와, 차수가 각각 $d$ 이하인 $f,q,h$에 대한 $f=qh$ 검사의 오류 상계는 각각 얼마인가.

<details><summary>22번 풀이</summary>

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

</details>

### KZG 다항식 commitment

<details><summary>23. [흐름] KZG 다항식 commitment에서 setup, commit, 평가 증명 생성, 검증을 순서대로 쓰고, 검증식이 f(u)=v라는 주장을 확인하는 식이 되는 이유를 보이라.</summary>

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

<details><summary>24. [비교] 기본형 KZG commitment가 hiding과 binding을 각각 만족하는지, 만족한다면 어떤 근거에서인지 비교해 서술하라.</summary>

기본형 KZG commitment $c_f=f(\tau)G$는 군 원소 하나여서 차수 $d$와 무관한 크기다. 짧다는 것과 별개로 두 성질의 사정은 다르다.

Hiding은 만족하지 않는다. 기본형은 난수 없이 $f$에서 결정적으로 계산된다. 후보 $f$가 몇 개뿐이라면 각 후보의 commitment를 계산해 $c_f$와 비교할 수 있다. 이산로그를 풀어야만 정보가 드러나는 것이 아니다. 영지식을 얻으려면 적절한 blinding과 전체 프로토콜 설계가 필요하다.

Binding은 만족한다. 직관은 근의 개수에서 나온다.

1. 서로 다른 두 다항식 $f\ne g$가 같은 commitment를 갖는다고 하자. $f(\tau)G=g(\tau)G$이고 $G$의 위수가 $p$이므로 $f(\tau)=g(\tau)$다.
2. 그러면 $\tau$는 0이 아닌 다항식 $f-g$의 근이다. $\deg(f-g)\le d$이므로 근은 최대 $d$개다.
3. $\tau$는 setup에서 균등하게 뽑은 비밀이다. $\tau$와 무관하게 정한 $f,g$에 대해 $\tau$가 그 근 가운데 하나일 확률은 $d/p$ 이하다. Schwartz-Zippel을 무작위 점 $\tau$에 적용한 것이다.

여기서 끝내면 안 되는 이유는 증명자가 공개 매개변수 $gp$를 본 뒤에 $f,g$를 정할 수 있기 때문이다. 이 경우에는 두 다항식이 $\tau$와 독립이라고 할 수 없다. 강의에서는 고정된 두 다항식에 대한 근 개수 논증을 직관으로 쓰고, 실제 KZG의 binding은 $d$-SDH라는 계산적 가정에 근거한다고 구별한다. 이는 $f\mapsto f(\tau)G$가 일대일이라는 뜻이 아니다.

결정성은 비교에는 쓸모가 있다. 직접 commitment한 $f,g$라면 $c_f=c_g$를 비교하는 것이 유용하다. 다만 그 등식을 아무 가정 없는 $f=g$의 논리적 동치로 읽지는 않는다.

자세한 설명: 17번 글 [짧지만 기본형은 hiding이 아니다](/posts/ai-security-week9-kzg-and-polynomial-iop/#짧지만-기본형은-hiding이-아니다), [KZG commitment끼리 비교하면 되지 않는가](/posts/ai-security-week9-kzg-and-polynomial-iop/#kzg-commitment끼리-비교하면-되지-않는가)

</details>

<details><summary>25. [계산] F₁₃ 위의 f(X)=2X³+5X²+3X+4에 대해 u=3에서의 KZG 평가 증명에 쓰는 몫 다항식을 구하라.</summary>

**주어진 것.** 스칼라 체가 $\mathbb F_{13}$이고 차수 한계가 $d=3$이며 $f(X)=2X^3+5X^2+3X+4$, 평가점 $u=3$이다.

- (가) $v=f(3)$과 몫 다항식 $q(X)$를 구하고 곱해서 확인하라.
- (나) 증명자가 $v'=9$라고 주장하면 어떻게 되는가.
- (다) setup의 비밀이 $\tau=5$였다고 가정하고, 검증식 양변의 지수 $q(\tau)(\tau-u)$와 $f(\tau)-v$가 같은지 확인하라.

<details><summary>25번 풀이</summary>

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

</details>

### Fiat-Shamir와 grinding

<details><summary>26. [흐름] public-coin 대화형 프로토콜을 Fiat-Shamir 변환으로 비대화형 증명으로 바꾸는 과정을 순서대로 쓰고, 이 변환만으로는 얻을 수 없는 것을 서술하라.</summary>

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

<details><summary>27. [유도] Fiat-Shamir를 적용한 다항식 동일성 검사에서 grinding이 오류를 어떻게 키우는지 식으로 보이고, 오류가 1/2인 한 비트 challenge 프로토콜을 그대로 해시로 바꾸면 안 되는 이유를 서술하라.</summary>

1. 대화형 검사에서는 증명자가 차수 $d$ 이하인 $f,g$의 commitment $c_f,c_g$를 보내고, 검증자가 무작위 $r\in\mathbb F_p$를 보내고, 증명자가 $f(r)$, $g(r)$와 각각의 평가 증명을 보낸다. 거짓 주장이 통과하려면 고정된 서로 다른 다항식이 우연히 같은 값을 내거나 PCS 검증을 속여야 한다. 적절한 PCS 보안 아래 오류를 $\dfrac dp+\operatorname{negl}(\lambda)$ 형태로 나누어 볼 수 있다. 앞 항은 대수적 검사의 오류, 뒤 항은 암호학적 실패 확률이다.
2. Fiat-Shamir를 적용하면 질문은 $r=H(\text{프로토콜 문맥},x,c_f,c_g,\text{이전 메시지들})$로 정해진다. 여기서 $x$는 공개 statement다. 질문이 증명자가 보낼 commitment에 따라 정해지므로, 증명자는 제출하기 전에 해시를 직접 계산해 볼 수 있다.
3. 증명자가 여러 commitment 후보를 만들고 해시해 보며 유리한 질문을 찾는 시도를 grinding이라고 한다. 단순한 무작위 다항식 검사의 직관에서는 $Q$번의 시도에 대해 오류가 대략 $Q\cdot\dfrac dp$만큼 커질 수 있다. 이 식은 이 검사와 random oracle 모델에서의 직관이며, 모든 다중 라운드 변환의 일반 보안 정리로 쓰지 않는다.
4. $d/p\approx2^{-216}$이면 $Q=2^{80}$을 대입해도 $2^{80}\cdot2^{-216}=2^{-136}$이다. 원래 검사의 오류가 충분히 작으면 grinding을 감안해도 작게 남는다.
5. 오류가 $1/2$인 한 비트 질문에서는 사정이 다르다. QR 프로토콜의 시뮬레이터처럼 원하는 비트 $b$와 응답 $z$를 먼저 정하고 그에 맞는 첫 메시지 $s$를 만든다. 해시가 낸 질문이 $b$와 같으면 그 기록을 제출한다. 해시 한 비트가 독립적인 공정한 값처럼 나온다고 보면 새 후보마다 성공 확률이 $1/2$이므로 평균 두 번의 시도로 맞출 수 있다.
6. 따라서 오류를 작게 만드는 구성 없이 "일단 해시로 바꾸고 나중에 반복하면 된다"고 할 수 없다. 상호작용을 지우는 것과 함께, 반복 시도로 질문을 골라 맞추는 공격을 막을 적절한 challenge 공간과 변환 전체의 분석이 필요하다.

자세한 설명: 17번 글 [PCS와 무작위 평가를 합치기](/posts/ai-security-week9-kzg-and-polynomial-iop/#pcs와-무작위-평가를-합치기), [Grinding 때문에 원래 오류가 작아야 한다](/posts/ai-security-week9-kzg-and-polynomial-iop/#grinding-때문에-원래-오류가-작아야-한다), 16번 글 [Fiat-Shamir: 질문을 해시로 만드는 아이디어](/posts/ai-security-introduction-to-snark/#fiat-shamir-질문을-해시로-만드는-아이디어)

</details>

### Poly-IOP에서 SNARK까지

<details><summary>28. [흐름] IOP의 추상적 동작이 PCS와 Fiat-Shamir를 거쳐 비대화형 증명으로 바뀌는 대응을 순서대로 쓰고, 그 결과가 지식 건전한 SNARK가 되려면 각 구성요소에 무엇이 필요한지 서술하라.</summary>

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

<details><summary>29. [계산] F₁₃ 위에서 공개 집합 X={1,4}, 비밀 집합 W={1,4,6,9}일 때 집합 포함 검사에 쓰는 다항식 f, g, q를 구하고 r=3에서 검사식을 확인하라. W에서 4를 뺀 경우도 분석하라.</summary>

**주어진 것.** $\mathbb F_{13}$ 위에서 $X=\{1,4\}$, $W=\{1,4,6,9\}$이다.

- (가) $f,g,q$를 구하고 $r=3$에서 $f(r)=g(r)q(r)$를 확인하라.
- (나) $W'=\{1,6,9\}$로 바꾸면 $g$가 $f'$를 나누지 못함을 보이라. 증명자가 잘못된 몫 $q'(Z)=Z-2$를 고정했다면 검사를 통과하는 $r$는 몇 개인가.

<details><summary>29번 풀이</summary>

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

</details>

## 3. Plonk

### 검사 위치 Ω와 소멸다항식, ZeroTest

<details><summary>30. [정의] 원시 k차 단위근을 정의하고, 검사 위치의 집합 Ω를 단위근의 집합으로 잡는 이유와 그런 ω가 존재할 조건을 서술하라.</summary>

$\omega\in\mathbb F_p$가 원시 $k$차 단위근(primitive $k$-th root of unity)이라는 것은 $k$제곱이 1이고, 그보다 작은 양의 지수에서는 1이 되지 않는다는 뜻이다.

$$
\omega^k=1,\qquad\omega^j\ne1\quad(0<j<k)
$$

이런 $\omega$로 $\Omega=\{1,\omega,\omega^2,\ldots,\omega^{k-1}\}$을 잡으면 정확히 $k$개의 원소를 갖는 곱셈 부분군이 된다. $\mathbb F_p^*$는 크기 $p-1$인 순환군이므로 원시 $k$차 단위근이 존재하는 조건은 $k\mid(p-1)$이다.

$\Omega$를 이렇게 잡는 이유는 $\omega$를 한 번 곱하는 연산이 다음 위치로의 이동이 되기 때문이다. $1\to\omega\to\omega^2\to\cdots\to\omega^{k-1}$로 넘어가고, 마지막 위치 $\omega^{k-1}$에 $\omega$를 곱하면 다시 $1$로 돌아온다. 그래서 위치 $x$의 다음 위치에 놓인 값을 $f(\omega x)$로 읽을 수 있고, 누적곱의 $t(\omega x)=t(x)f(\omega x)$처럼 이웃한 위치 사이의 관계를 식 하나로 쓸 수 있다. 또 이 $\Omega$의 소멸다항식은 $X^k-1$이 되어, 검증자는 $k$개의 인수를 곱하지 않고 $r^k-1$만 계산하면 된다.

**빠뜨리기 쉬운 것.** $\omega^k=1$만 확인하면 부족하다. $\omega=1$도 $1^4=1$을 만족하지만 서로 다른 네 위치를 만들지 못한다.

자세한 설명: 18번 글 [단위근: 다음 위치로 이동하는 연산을 곱셈으로 만들기](/posts/ai-security-week11-plonk-proof-gadgets/#단위근-다음-위치로-이동하는-연산을-곱셈으로-만들기), [예: p=17, ω=4](/posts/ai-security-week11-plonk-proof-gadgets/#예-p17-ω4), [소멸다항식: Ω 전체에서 0인 조건을 묶기](/posts/ai-security-week11-plonk-proof-gadgets/#소멸다항식-ω-전체에서-0인-조건을-묶기)

</details>

<details><summary>31. [유도] Ω의 소멸다항식을 정의하고, f가 Ω의 모든 점에서 0이라는 조건이 소멸다항식으로 나누어떨어진다는 조건과 같은 이유를 설명하라. Ω에서 0인 것과 영다항식인 것은 어떻게 다른가.</summary>

크기 $k$인 집합 $\Omega\subseteq\mathbb F_p$의 소멸다항식(vanishing polynomial)은 $\Omega$의 원소마다 일차 인수를 하나씩 두어 곱한 다항식이다.

$$
Z_\Omega(X)=\prod_{a\in\Omega}(X-a)
$$

차수는 $k$이고 근은 정확히 $\Omega$의 원소들이다. $\Omega$가 원시 $k$차 단위근이 만드는 부분군 $\{1,\omega,\ldots,\omega^{k-1}\}$이면 $Z_\Omega(X)=X^k-1$이다. 서로 다른 $k$개의 $\omega^i$가 모두 $X^k-1$의 근이고, 두 다항식이 같은 차수의 monic 다항식이기 때문이다. 검증자는 $r^k-1$을 반복 제곱으로 $O(\log k)$번의 체 연산에 계산한다.

$\Omega$의 원소들이 서로 다르므로 다음 동치가 성립한다.

$$
\bigl(\forall a\in\Omega,\ f(a)=0\bigr)\iff Z_\Omega(X)\mid f(X)
$$

KZG에서 $f(X)-v$를 $X-u$로 나눈 것과 같은 원리를 여러 위치의 인수에 한꺼번에 쓴 것이다. 따라서 $k$개 위치에서 0이라는 조건은, 어떤 다항식 $q$에 대해 $f(X)=q(X)Z_\Omega(X)$라는 나눗셈 관계 하나를 검사하는 것으로 바뀐다.

$\Omega$에서 0이라는 것과 영다항식이라는 것은 다르다. $X^k-1$은 $k$개 단위근에서 모두 0이지만 계수 전체가 0인 다항식은 아니다. $\Omega$에서 0이라는 것은 $Z_\Omega$가 $f$를 나눈다는 조건일 뿐이고, 여기에 $\deg f<k$가 더해질 때에만 서로 다른 근 $k$개를 갖는 $f$가 영다항식이어야 한다.

자세한 설명: 18번 글 [검사할 위치들을 집합 Ω로 정한다](/posts/ai-security-week11-plonk-proof-gadgets/#검사할-위치들을-집합-ω로-정한다), [소멸다항식: Ω 전체에서 0인 조건을 묶기](/posts/ai-security-week11-plonk-proof-gadgets/#소멸다항식-ω-전체에서-0인-조건을-묶기), [모든 위치에서 0이라는 조건은 나누어떨어진다는 조건이다](/posts/ai-security-week11-plonk-proof-gadgets/#모든-위치에서-0이라는-조건은-나누어떨어진다는-조건이다)

</details>

<details><summary>32. [흐름] ZeroTest의 전체 순서를 증명자가 보내는 것, 검증자의 challenge, 질의, 검사식으로 나누어 쓰고 건전성 오류를 구하라.</summary>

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

<details><summary>33. [계산] F₁₇에서 ω=2가 원시 8차 단위근임을 확인해 Ω를 구하고, 소멸다항식의 r=3에서의 값을 계산한 뒤 주어진 f와 q에 대한 ZeroTest 검사식을 확인하라.</summary>

**주어진 것.** 체는 $\mathbb F_{17}$이고 $f(X)=X^9+3X^8-X-3$이다. 증명자가 먼저 보낸 몫은 $q(X)=X+3$이고, 검증자가 고른 평가점은 $r=3$이다.

<details><summary>33번 풀이</summary>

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

</details>

### 누적곱과 ProdCheck

<details><summary>34. [흐름] ProdCheck의 목표와 누적곱 다항식 t가 만족해야 하는 두 조건을 쓰고, 경계 조건이 필요한 이유와 검증자가 두 조건을 검사하는 순서, 오류 확률을 서술하라.</summary>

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

<details><summary>35. [계산] F₁₇, ω=4에서 f의 값이 위치 순서대로 (6,5,3,7)일 때 누적곱 표를 만들고 경계 조건과 순환 관계를 네 위치 모두에서 확인하라. 마지막 값을 2로 바꾸면 두 조건은 어떻게 되는가.</summary>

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

### 비율의 곱과 순열 검사

<details><summary>36. [흐름] 비율의 곱 ∏ f(a)/g(a) = 1을 검사하는 방법을 쓰고, 이를 이용해 두 평가 벡터가 서로 순열임을 검사하는 과정과 오류 확률을 순서대로 서술하라.</summary>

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

<details><summary>37. [계산] F₁₇에서 f의 평가 벡터 (2,5,5,8)이 g의 평가 벡터 (5,8,2,5), h의 평가 벡터 (2,5,8,8)과 각각 서로 순열인지 β=10에서의 곱으로 검사하고, 비율의 누적곱 표로 다시 확인하라.</summary>

**주어진 것.** $\mathbb F_{17}$, $\omega=4$, 위치 순서 $\Omega=(1,4,16,13)$이고 평가 벡터는 다음과 같다. 검증자의 challenge는 $\beta=10$이다.

| 위치 $a$ | 1 | 4 | 16 | 13 |
| --- | --- | --- | --- | --- |
| $f(a)$ | 2 | 5 | 5 | 8 |
| $g(a)$ | 5 | 8 | 2 | 5 |
| $h(a)$ | 2 | 5 | 8 | 8 |

<details><summary>37번 풀이</summary>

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

</details>

### 지정 순열 검사

<details><summary>38. [비교] 순열 검사와 지정 순열 검사의 차이를 쓰고, 지정 순열 검사가 값이 아니라 (위치, 값)의 쌍을 비교하며 그 쌍을 두 번째 변수로 묶는 이유를 설명하라.</summary>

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

<details><summary>39. [흐름] 지정 순열 검사 프로토콜의 순서를 두 challenge와 비율 ProdCheck를 포함해 쓰고, 오류 한계와 증명자의 비용을 서술하라.</summary>

검증자가 $\langle f\rangle,\langle g\rangle,\langle W\rangle$를 가지고 있고 $f,g\in\mathbb F_p^{(\le d)}[X]$일 때, 증명할 것은 모든 $y\in\Omega$에서 $f(y)=g(W(y))$다. 이 주장은 2변수 다항식의 등식 $\widehat f(Y,Z)=\widehat g(Y,Z)$와 동치이고, 프로토콜은 이 등식을 무작위 점 하나에서 검사한다.

1. $f,g,W$는 이미 고정되어 있다.
2. 검증자가 무작위 $\beta,\gamma\in\mathbb F_p$를 보낸다. $\beta$는 첫 변수 $Y$에, $\gamma$는 둘째 변수 $Z$에 넣는다.
3. 증명자는 $\widehat f(\beta,\gamma)=\widehat g(\beta,\gamma)$를 ProdCheck로 증명한다. 분모가 0이 아닐 때 이 등식은 $F(X)=\beta-\gamma W(X)-f(X)$, $G(X)=\beta-\gamma X-g(X)$에 대한 비율의 곱 $\prod_{a\in\Omega}F(a)/G(a)=1$이다.
4. 증명자는 누적곱 $t$와 몫 $q$를 고정한다. $t(1)=F(1)/G(1)$, $t(\omega^s)=\prod_{i=0}^{s}F(\omega^i)/G(\omega^i)$이고 $q(X)=\bigl(t(\omega X)G(\omega X)-t(X)F(\omega X)\bigr)/(X^k-1)$이다.
5. 검증자가 평가점 $r$를 뽑아 경계값 $t(\omega^{k-1})=1$과 아래의 몫 항등식을 검사한다. 질의하는 평가값은 $t(\omega^{k-1}),t(r),t(\omega r),q(r),f(\omega r),g(\omega r),W(\omega r)$ 일곱 개이고, $\gamma\,\omega r$는 검증자가 직접 계산한다.
6. 실제로 $f(y)=g(W(y))$가 성립하지 않으면 두 쌍 목록이 서로 순열일 수 없고 $\widehat f-\widehat g$는 영다항식이 아니다. 이때 두 단계의 무작위 검사에서 잘못 수락할 확률을 아래처럼 나누어 센다.

$$
t(\omega r)\bigl(\beta-\gamma\,\omega r-g(\omega r)\bigr)
-t(r)\bigl(\beta-\gamma\,W(\omega r)-f(\omega r)\bigr)
\stackrel?=q(r)(r^k-1)
$$

보안 조건은 "$2d/p$가 negligible이면 complete and sound"로 주어진다. $d\ge k$이고 주장이 거짓일 때 검증자가 속는 경우를 항별로 풀어 보면 세 가지다. $\widehat f(\beta,\gamma)=\widehat g(\beta,\gamma)$가 우연히 성립하는 경우가 $k/p$ 이하(전체 차수 $k$ 이하인 0이 아닌 2변수 다항식에 대한 Schwartz-Zippel), 어떤 $a\in\Omega$에서 분모 $\beta-\gamma a-g(a)$가 0이 되는 경우가 $k/p$ 이하, 몫 항등식이 다항식으로는 틀렸는데 $r$에서 통과하는 경우가 $(d+k)/p$ 이하다. 합집합 상계는 $(d+3k)/p$이고 어느 항이든 $d/p$의 상수배다. 따라서 강의의 $2d/p$가 negligible이면 이 상계도 negligible이다. $2d/p$를 세 경우를 합한 정확한 오류 확률로 외우지 않는다.

증명자가 다루는 다항식 $t(\omega X)G(\omega X)-t(X)F(\omega X)$의 차수는 $d+k$ 이하이고 $d\approx k$이면 약 $2k$여서, 증명 시간은 quasi-linear다. $f(y)-g(W(y))$를 바로 ZeroTest하면 차수 $k$ 정도인 두 다항식의 합성 $g(W(X))$가 차수 $k^2$까지 올라가 증명 시간이 $k$의 제곱에 비례한다. 지정 순열 검사는 $W$를 한 번 곱하고 더하는 데에만 쓰므로 차수가 제곱으로 커지지 않는다.

**빠뜨리기 쉬운 것.** $f,g,W$는 $\beta,\gamma$보다 먼저, $t$와 $q$는 $r$보다 먼저 고정되어야 한다. $\beta,\gamma$를 미리 알고 $f$를 고를 수 있으면 그 한 점에서만 곱이 맞는 $f$를 만들 수 있다.

자세한 설명: 19번 글 [지정 순열 검사 프로토콜: 두 challenge와 비율 ProdCheck](/posts/ai-security-week12-plonk-poly-iop/#2-지정-순열-검사-프로토콜-두-challenge와-비율-prodcheck), [보안과 비용](/posts/ai-security-week12-plonk-poly-iop/#보안과-비용), [2d/p를 항별로 풀어 보기](/posts/ai-security-week12-plonk-poly-iop/#2dp를-항별로-풀어-보기)

</details>

### 계산 trace의 인코딩과 게이트·배선 제약

<details><summary>40. [정의] computation trace를 정의하고, 이를 Ω 위의 다항식 T 하나로 인코딩하는 매개변수와 규칙을 쓰라.</summary>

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

<details><summary>41. [정의] selector 다항식 S와 gate identity를 쓰고, 이 식 하나가 덧셈 게이트와 곱셈 게이트를 모두 검사하는 원리와 식이 성립해야 하는 점의 집합을 설명하라.</summary>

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

**빠뜨리기 쉬운 것.** 식이 0인 곳은 $\Omega$ 전체가 아니라 $\Omega_{\mathrm{gates}}$다. 게이트의 첫 점이 아닌 $y$에서는 $y,\omega y,\omega^2y$가 한 게이트의 행이 아니어서, $\Omega$ 전체에서 ZeroTest를 하면 정직한 증명자도 거절될 수 있다. 또 $S\cdot T\cdot T$ 항 때문에 검사식의 차수는 $3d$까지 될 수 있고, ZeroTest의 오류 상한은 이 식에서 몫과 소멸다항식의 곱을 뺀 차이 다항식의 차수로 정한다.

자세한 설명: 19번 글 [조건 (2): selector 다항식과 gate identity](/posts/ai-security-week12-plonk-poly-iop/#조건-2-selector-다항식과-gate-identity), [게이트 검사](/posts/ai-security-week12-plonk-poly-iop/#게이트-검사)

</details>

<details><summary>42. [유도] 회로의 배선 제약을 순열 W로 표현하는 방법을 쓰고, 모든 y∈Ω에서 T(y)=T(W(y))이면 모든 wire 제약이 성립함을 보이라. 이 조건은 어떤 도구로 검사하는가.</summary>

1. **배선 제약.** 게이트는 wire로 연결되어 있고, 같은 wire의 값은 trace의 여러 칸에 나타나므로 그 칸들의 값이 같아야 한다. 예를 들어 회로 $(x_1+x_2)(x_2+w_1)$에서 둘째 입력 $x_2$는 gate 0의 오른쪽과 gate 1의 왼쪽에 들어가므로 $T(\omega^{-2})=T(\omega^1)=T(\omega^3)$이어야 한다. 이 제약이 없으면 부정한 증명자가 같은 wire에 대해 게이트마다 다른 값을 쓸 수 있다. 게이트 검사는 한 행 안의 세 칸만 보기 때문이다.
2. **순열의 정의.** 같아야 하는 위치의 묶음마다 그 안에서 한 칸씩 회전시키는 순열 $W:\Omega\to\Omega$를 정의한다. 위의 묶음에서는 $W(\omega^{-2})=\omega^1$, $W(\omega^1)=\omega^3$, $W(\omega^3)=\omega^{-2}$다. 다른 것과 연결되지 않은 위치는 $W(y)=y$로 둔다. 묶음 하나가 cycle 하나가 되고, 고정된 위치를 길이 1인 cycle로 세면 길이의 합은 $d$여서 모든 점이 한 번씩 들어간다.
3. **보조정리.** 모든 $y\in\Omega$에서 $T(y)=T(W(y))$이면 모든 wire 제약이 성립한다. Cycle 안에서 각 값이 다음 값과 같으므로 cycle 전체의 값이 같기 때문이다. 위의 묶음에서는 $T(\omega^{-2})=T(W(\omega^{-2}))=T(\omega^1)=T(W(\omega^1))=T(\omega^3)$이다.
4. **역.** Wire 제약이 모두 성립하면 $y$와 $W(y)$는 같은 묶음에 있으므로 $T(y)=T(W(y))$다.
5. **도구.** 이 조건은 $f=g=T$인 지정 순열 검사다. 모든 $a\in\Omega$에서 분모가 0이 아닐 때 증명할 곱은 $\prod_{a\in\Omega}\frac{\beta-\gamma\,W(a)-T(a)}{\beta-\gamma\,a-T(a)}=1$이다. $W$는 회로에만 의존하므로 setup에서 준비하고 검증자는 $\langle W\rangle$를 받는다.

공개 입력, gate identity, 출력 칸을 모두 맞춘 표라도 한 wire의 두 칸에 다른 값을 적으면 이 배선 검사에서만 걸린다. 배선 검사가 없으면 witness를 몰라도 증명을 만들 수 있다.

**빠뜨리기 쉬운 것.** 묶음을 cycle로 갖는 순열이면 어느 방향으로 돌려도 보조정리가 성립한다. 다만 setup이 하나를 정하면 증명자와 검증자가 같은 $W$를 써야 한다.

자세한 설명: 19번 글 [조건 (3): 배선을 지정 순열로 표현한다](/posts/ai-security-week12-plonk-poly-iop/#조건-3-배선을-지정-순열로-표현한다), [같아야 하는 칸끼리 한 바퀴 돌린다](/posts/ai-security-week12-plonk-poly-iop/#같아야-하는-칸끼리-한-바퀴-돌린다), [예제: witness 없이 표를 채우면 어디서 걸리는가](/posts/ai-security-week12-plonk-poly-iop/#예제-witness-없이-표를-채우면-어디서-걸리는가)

</details>

<details><summary>43. [계산] 게이트가 둘인 회로 (x₁+w₁)·w₁에서 x₁=3, w₁=2일 때 trace 표를 채워 Ω의 점에 배치하고, selector 값과 gate identity, 배선 순열 W의 cycle을 구하라.</summary>

**주어진 것.** Gate 0은 덧셈 $x_1+w_1$이고, gate 1은 gate 0의 출력에 $w_1$을 곱하는 곱셈이다. $x_1$은 공개 입력(입력 #1), $w_1$은 비밀 witness(입력 #2)이고 공개 출력은 $y=10$이다. 체는 $\mathbb F_{17}$, $\omega=2$를 쓴다.

<details><summary>43번 풀이</summary>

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

</details>

### 네 가지 검사와 전체 Plonk Poly-IOP

<details><summary>44. [흐름] 증명자가 보낸 T가 올바른 trace임을 뜻하는 네 조건을 쓰고, 각 조건을 어느 점들 위에서 어떤 도구로 검사하는지 서술하라.</summary>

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

**빠뜨리기 쉬운 것.** (1)이 검사하는 것은 공개 입력뿐이다. 공개 입력 검사는 witness 칸을 직접 고정하지 않고, 계산이 그 값과 일관되는지는 게이트 검사와 배선 검사가 보장한다. 그리고 집합이 바뀌면 소멸다항식도 바뀐다. 입력은 $\Omega_{\mathrm{inp}}$, 게이트는 $\Omega_{\mathrm{gates}}$, 배선의 ProdCheck는 $\Omega$ 전체다.

자세한 설명: 19번 글 [네 가지 조건](/posts/ai-security-week12-plonk-poly-iop/#네-가지-조건), [부분집합 위의 ZeroTest](/posts/ai-security-week12-plonk-poly-iop/#부분집합-위의-zerotest), [전체 PLONK Poly-IOP](/posts/ai-security-week12-plonk-poly-iop/#6-전체-plonk-poly-iop)

</details>

<details><summary>45. [비교] Plonk Poly-IOP에서 전처리(Setup)로 고정되는 것과 증명마다 만들어지는 것을 구별하고, 보안 정리의 내용과 이 Poly-IOP를 SNARK로 옮기는 단계를 서술하라.</summary>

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

## 4. MPC와 Garbled Circuit

### 실제-이상 패러다임과 준정직 안전성

<details><summary>46. [정의] 실제-이상 패러다임이 MPC의 안전성을 정의하는 방식을 서술하라. 위반 목록으로 정의할 때의 문제, 이상 세계의 실행 절차, 이상 세계가 보장하는 세 성질을 포함할 것.</summary>

일어나면 안 되는 일을 하나씩 적는 위반 목록(laundry list) 방식에는 두 가지 문제가 있다. 첫째로 번거롭고 틀리기 쉽다. "공격자는 다른 참여자의 입력에 대한 어떤 술어도 알아내면 안 된다"는 항목만 해도 출력에서 따라 나오는 술어는 제외해야 하는데, 그 단서를 정확히 적기가 어렵다. 둘째로 목록이 언제 완성되었는지 알 방법이 없다. 항목이 더 필요한지 판단할 기준이 목록 안에 없다.

실제-이상 패러다임은 조건을 나열하지 않는다. 정의상 안전한 이상 세계(ideal world)를 하나 정해 두고, 실제 프로토콜이 그 이상 세계만큼 안전할 것을 요구한다. 요구는 한 문장이다. 공격자가 실제 세계에서 얻을 수 있는 어떤 효과든 이상 세계의 어떤 공격자도 얻을 수 있다. 이상 세계는 다음 순서로 진행된다.

1. 각 참여자 $P_i$가 입력 $x_i$를 완전히 신뢰할 수 있는 참여자 $T$에게 비공개로 보낸다. $T$를 functionality라고 부른다.
2. $T$가 $(y_1,\ldots,y_n)=\mathcal F(x_1,\ldots,x_n)$을 계산한다.
3. $T$가 각 $P_i$에게 그 사람 몫의 출력 $y_i$를 돌려준다.

공격자는 어떤 $P_i$든 부패시킬 수 있지만 $T$는 부패시킬 수 없다. 그래서 부패한 참여자가 할 수 있는 일은 $T$에게 보낼 입력을 고르는 것과 받은 출력으로 계산하는 것뿐이고, 다음 세 성질이 따로 요구하지 않아도 성립한다.

- **Privacy**: 공격자는 자기 입력과 허용된 출력에서 알 수 있는 것 외에 추가 정보를 얻지 못한다. 공격자가 받는 메시지는 $T$가 주는 출력뿐이고, 정직한 참여자의 입력은 $T$에게만 간다.
- **Correctness**: 정직한 참여자들의 출력은 서로 일관되고 적법하다. 모든 출력이 $T$가 한 번 계산한 $\mathcal F(x_1,\ldots,x_n)$에서 나오고, 공격자는 그 계산을 바꿀 수 없다.
- **Input independence**: 공격자는 정직한 참여자의 입력을 보지 못한 채 자기 입력을 고른다. 입력을 낼 때 아는 것은 자기 입력뿐이고, 출력은 모든 입력이 모인 뒤에야 나온다.

실제 프로토콜이 이상 세계만큼 안전하면 이 성질들을 한꺼번에 물려받는다. 목록에 적지 못한 항목도 이상 세계에서 불가능한 일이면 함께 막힌다. 이상 세계는 프로토콜이 아니라 실제 프로토콜을 평가하는 기준이다.

자세한 설명: 20번 글 [위반 목록으로 정의하면 왜 부족한가](/posts/ai-security-introduction-to-mpc/#위반-목록으로-정의하면-왜-부족한가), [이상 세계: 신뢰할 수 있는 제삼자 T](/posts/ai-security-introduction-to-mpc/#이상-세계-신뢰할-수-있는-제삼자-t), [이상 세계가 자동으로 보장하는 세 가지](/posts/ai-security-introduction-to-mpc/#이상-세계가-자동으로-보장하는-세-가지)

</details>

<details><summary>47. [정의] 준정직 공격자와 view를 정의하고, 프로토콜 π가 준정직 공격자에 대해 functionality F를 안전하게 실현한다는 것을 두 실험과 식으로 정의하라. 양화사의 순서와 시뮬레이터가 받는 입력을 분명히 적을 것.</summary>

**준정직(semi-honest) 공격자**가 부패시킨 참여자들은 프로토콜을 정확히 따른다. 다만 받은 메시지에서 알아낼 수 있는 것은 최대한 알아내려 한다. passive 또는 honest-but-curious라고도 부른다. 참여자 $P_i$의 **view**는 비밀 입력, random tape, 받은 모든 메시지다.

$$
V_i=\bigl(x_i,\ \rho_i,\ P_i\text{가 받은 모든 메시지}\bigr)
$$

보낸 메시지는 넣지 않아도 된다. Next-message 함수가 결정적 함수여서 이 세 가지로부터 다시 계산되기 때문이다. 공격자의 view는 부패한 참여자들의 view를 모두 합친 것이다.

부패한 참여자들의 집합을 $C$라 하고 두 실험을 둔다.

- **실제 실험** $\mathsf{Real}_\pi(\kappa,C;x_1,\ldots,x_n)$: 부패한 참여자를 포함해 모든 $P_i$가 입력 $x_i$로 $\pi$를 정직하게 실행한다. $P_i$의 최종 view를 $V_i$, 출력을 $y_i$라 할 때 $\bigl(\{V_i\mid i\in C\},\ (y_1,\ldots,y_n)\bigr)$을 출력한다.
- **이상 실험** $\mathsf{Ideal}_{\mathcal F,\mathsf{Sim}}(\kappa,C;x_1,\ldots,x_n)$: $(y_1,\ldots,y_n)\leftarrow\mathcal F(x_1,\ldots,x_n)$을 계산하고 $\bigl(\mathsf{Sim}(C,\{(x_i,y_i)\mid i\in C\}),\ (y_1,\ldots,y_n)\bigr)$을 출력한다.

$\pi$가 준정직 공격자에 대해 $\mathcal F$를 안전하게 실현한다는 것은, 어떤 시뮬레이터 $\mathsf{Sim}$이 존재해서 모든 부패 집합 $C$와 모든 입력 $(x_1,\ldots,x_n)$에 대해 다음이 성립한다는 뜻이다.

$$
\mathsf{Real}_\pi(\kappa,C;x_1,\ldots,x_n)\ \approx\ \mathsf{Ideal}_{\mathcal F,\mathsf{Sim}}(\kappa,C;x_1,\ldots,x_n)
$$

$\approx$는 두 분포를 $\kappa$에 대해 구별할 수 없다는 뜻이다. 양화사의 순서는 $\exists\,\mathsf{Sim}\ \forall C\ \forall(x_1,\ldots,x_n)$이다. $C$를 입력으로 받는 시뮬레이터 하나가 모든 경우를 처리한다. 시뮬레이터는 $\kappa$에 대한 다항시간 알고리즘이므로 $\kappa$도 입력으로 받는다고 보고, 그 밖에 $C$ 말고 받는 것은 부패한 참여자들의 $(x_i,y_i)$뿐이다. 정직한 참여자의 입력은 받지 않는다. 비교하는 대상은 view만이 아니라 view와 출력 벡터의 결합분포다.

**빠뜨리기 쉬운 것.** 출력 벡터 $(y_1,\ldots,y_n)$에는 정직한 참여자의 출력도 들어 있다. 준정직 공격자는 프로토콜을 따르므로 부패한 참여자의 입력은 실제 실험에서 쓴 $x_i$ 그대로 주어진다.

자세한 설명: 20번 글 [준정직 공격자와 view](/posts/ai-security-introduction-to-mpc/#준정직-공격자와-view), [준정직 안전성의 정의](/posts/ai-security-introduction-to-mpc/#준정직-안전성의-정의)

</details>

<details><summary>48. [유도] 준정직 안전성의 정의가 view만이 아니라 view와 출력 벡터의 결합분포를 비교해야 하는 이유를 보이라. P₁만 균등한 무작위 비트 r을 받는 functionality와, P₁이 r을 뽑아 출력하면서 P₂에게도 보내는 프로토콜을 예로 쓸 것.</summary>

출력 벡터를 두 실험에 넣는 것은 정확성을 정의 안에 포함시키기 위해서다. $C=\varnothing$이면 view가 없으므로 정의는 프로토콜의 출력들과 $\mathcal F$의 출력들이 구별되지 않을 것을 요구한다. 모두가 메시지를 보내지 않고 0을 출력하는 프로토콜은 아무것도 흘리지 않아 view만 비교하는 정의라면 통과한다. 그러나 secure sum의 functionality에 대해 실제 실험은 $(0,0,0)$을, 이상 실험은 실제 합을 출력하므로 이 정의에서는 탈락한다.

출력만의 분포가 아니라 view와 출력이 함께 가지는 분포가 맞아야 한다는 것은 주어진 예에서 드러난다. 이 functionality에서 $P_2$는 아무것도 받지 않으므로 이상 세계의 $P_2$는 $r$에 대해 아무것도 모른다. 프로토콜에서는 $P_2$가 $r$을 그대로 안다. $P_2$가 부패했다고 하자.

**View만 비교하면 잡히지 않는다.** $P_2$의 view는 받은 메시지인 균등한 비트 하나다. 시뮬레이터가 무작위 비트 $r'$를 출력하면 분포가 정확히 같다.

**View와 $P_1$의 출력을 함께 보면 잡힌다.** 실제 실험에서 $P_2$가 받은 비트는 언제나 $P_1$의 출력과 같다. 이상 실험에서 $P_1$의 출력 $r$은 $T$가 뽑고 시뮬레이터의 $r'$는 그것과 독립이다.

| ($P_2$의 view, $P_1$의 출력) | (0, 0) | (0, 1) | (1, 0) | (1, 1) |
| --- | --- | --- | --- | --- |
| 실제 실험 | $1/2$ | 0 | 0 | $1/2$ |
| 이상 실험 | $1/4$ | $1/4$ | $1/4$ | $1/4$ |

"view와 출력이 같으면 1을 낸다"는 구별자는 실제 실험에서 확률 1로, 이상 실험에서 확률 $1/2$로 1을 내므로 이득이 $1/2$이다.

**다른 시뮬레이터로도 고칠 수 없다.** 시뮬레이터가 받는 것은 $P_2$의 입력과 출력인데 둘 다 비어 있다. 그러므로 시뮬레이터의 출력 $m$은 $T$가 뽑은 $r$과 독립이고, 어떤 분포로 $m$을 내든

$$
\Pr[m=r]=\Pr[m=0]\cdot\tfrac12+\Pr[m=1]\cdot\tfrac12=\tfrac12
$$

이다. 실제 실험의 1과 맞출 수 없으므로 이 프로토콜은 functionality를 안전하게 실현하지 못한다. 위 표의 두 실험 모두 view만 따로 보면 0과 1이 반반이고 출력만 따로 봐도 반반이다. 다른 것은 둘 사이의 관계이고, 그것은 결합분포를 비교해야 보인다.

확률적인 functionality에서는 이처럼 출력을 정의에 넣는 것이 필수다. 반대로 $\mathcal F$가 결정적이고 프로토콜의 출력이 항상 $\mathcal F$의 값과 같으면 입력이 정해지는 순간 출력 벡터가 상수이므로, 결합분포의 비교는 view의 비교와 같아진다.

자세한 설명: 20번 글 [정직한 참여자의 출력까지 비교하는 이유](/posts/ai-security-introduction-to-mpc/#정직한-참여자의-출력까지-비교하는-이유), [예제: 결합분포를 봐야 잡히는 누출](/posts/ai-security-introduction-to-mpc/#예제-결합분포를-봐야-잡히는-누출)

</details>

### Secure sum과 시뮬레이터

<details><summary>49. [흐름] 세 참여자의 secure sum 프로토콜을 순서대로 쓰고 정확성을 보이라. 이어서 P₂가 준정직하게 부패한 경우의 시뮬레이터를 쓰고 그 시뮬레이션이 perfect한 이유를 서술하라.</summary>

Functionality는 세 입력을 받아 모두에게 합을 돌려주는 $\mathcal F(x_1,x_2,x_3)=(y,y,y)$, $y=x_1+x_2+x_3$이다. 모든 계산은 큰 수 $M$을 법으로 한다.

1. $P_1$이 $r\in_R\mathbb Z_M$을 뽑고 $a=x_1+r$을 $P_2$에게 보낸다.
2. $P_2$가 $b=a+x_2$를 $P_3$에게 보낸다.
3. $P_3$이 $s=b+x_3$을 $P_1$에게 보낸다.
4. $P_1$이 $y=s-r$을 모두에게 알리고, 모두 $y$를 출력한다.

**정확성.** $P_1$에게 돌아온 값이 $s=x_1+x_2+x_3+r$이므로

$$
y=s-r=x_1+x_2+x_3\pmod M
$$

이다. $M$을 가능한 합보다 크게 잡으면 이 값이 정수로서의 합과 같다.

**시뮬레이터.** $P_2$의 view는 자기 입력, $P_1$에게서 받은 메시지, 발표된 합으로 이루어진 $V_2=(x_2,\ a,\ y)$다. $P_2$는 난수를 쓰지 않으므로 random tape는 적지 않는다. 시뮬레이터 $\mathsf{Sim}(\{P_2\},(x_2,y))$는 $a\in_R\mathbb Z_M$을 뽑아 "$P_1$에게서 온 메시지"로 삼고 $(x_2,a,y)$를 출력한다.

**Perfect한 이유.** 고정된 $x_1$에 대해 $r\mapsto x_1+r$은 $\mathbb Z_M$ 위의 전단사이므로 $r$이 균등하면 $a$도 균등하다. 어떤 $\alpha$에 대해서든 $\Pr[a=\alpha]=\Pr[r=\alpha-x_1]=1/M$이고 이 확률은 $x_1$과 무관하다. 입력이 정해지면 $x_2$와 $y$는 상수이고 $a$만 확률변수인데, 두 세계 모두에서 $\mathbb Z_M$ 위의 균등분포다. $y$는 실제에서는 프로토콜이 발표한 합이고 시뮬레이션에서는 $T$가 준 합이어서 같은 값이며, 출력 벡터 $(y,y,y)$도 두 세계에서 같은 상수다. 두 실험의 분포가 정확히 같으므로 시뮬레이션은 perfect하다.

정의는 모든 부패 집합에 대해 하나의 시뮬레이터를 요구한다. 다른 부패 집합에서도 시뮬레이터는 실제 실행과 같은 관계식을 쓰되, 모르는 값이 들어가는 자리를 균등한 난수나 $y$에서 계산한 값으로 채운다. 예를 들어 $C=\{P_1,P_3\}$이면 $r\in_R\mathbb Z_M$을 뽑고 $b=y-x_3+r$, $s=y+r$로 둔다. $x_1+x_2=y-x_3$이므로 이 $b$는 실제 값 $x_1+x_2+r$과 같은 식이다.

**빠뜨리기 쉬운 것.** $P_1$과 $P_3$이 공모해 $x_2=y-x_1-x_3$을 계산하는 것은 이상 세계에서도 똑같이 할 수 있으므로 위반이 아니다. 기준은 "아무것도 새지 않는다"가 아니라 "이상 세계에서 새는 것보다 더 새지 않는다"다.

자세한 설명: 20번 글 [세 사람이 합을 구하는 프로토콜](/posts/ai-security-introduction-to-mpc/#세-사람이-합을-구하는-프로토콜), [이 프로토콜은 안전한가](/posts/ai-security-introduction-to-mpc/#이-프로토콜은-안전한가), [예제: secure sum의 시뮬레이터](/posts/ai-security-introduction-to-mpc/#예제-secure-sum의-시뮬레이터)

</details>

<details><summary>50. [계산] M=600, (x₁,x₂,x₃)=(215,140,190), r=480인 secure sum을 따라가 모든 메시지와 출력, 세 참여자의 view를 구하고, P₂가 부패한 경우의 시뮬레이터 출력을 쓰라. 또 P₂가 악의적으로 b=20을 보냈다면 유효 입력과 두 세계의 발표값은 각각 얼마인가?</summary>

**정직한 실행.** 모든 계산은 법 600이다.

| 단계 | 계산 | 값 |
| --- | --- | --- |
| $P_1\to P_2$ | $a=(215+480)\bmod 600$ | 95 |
| $P_2\to P_3$ | $b=95+140$ | 235 |
| $P_3\to P_1$ | $s=235+190$ | 425 |
| $P_1$의 발표 | $y=(425-480)\bmod 600$ | 545 |

실제 합 $215+140+190=545$와 같다.

**View.** 각 참여자의 view는 입력, random tape, 받은 메시지다. 난수를 쓰는 것은 $P_1$뿐이므로 $P_2$와 $P_3$의 view에는 random tape가 없다.

$$
\begin{aligned}
V_1&=(x_1,r,s)=(215,\,480,\,425),\\
V_2&=(x_2,a,y)=(140,\,95,\,545),\\
V_3&=(x_3,b,y)=(190,\,235,\,545).
\end{aligned}
$$

**$P_2$에 대한 시뮬레이터.** $\mathsf{Sim}(\{P_2\},(140,545))$는 $a'\in_R\mathbb Z_{600}$을 뽑아 $(140,\,a',\,545)$를 출력한다. $a'$가 95일 확률은 $1/600$이고, 실제 실행에서 $a=95$가 나올 확률도 $r=480$이 뽑힐 확률인 $1/600$이다. 시뮬레이터는 $x_1=215$도 $r=480$도 모르는 채로 같은 분포를 만든다.

**악의적인 $P_2$.** $P_2$가 $a=95$를 받고 프로토콜을 벗어나 $b=20$을 보냈다.

| | 계산 | 값 |
| --- | --- | --- |
| 유효 입력 | $x_2'=(b-a)\bmod 600=(-75)\bmod 600$ | 525 |
| 실제 세계: $P_3$이 보내는 값 | $s=20+190$ | 210 |
| 실제 세계: $P_1$의 발표 | $(210-480)\bmod 600$ | 330 |
| 이상 세계: $T$의 계산 | $(215+525+190)\bmod 600$ | 330 |

두 세계의 발표값이 같다. $P_2$가 한 일은 입력 525를 고른 것과 구별되지 않는다.

**빠뜨리기 쉬운 것.** View에는 보낸 메시지를 적지 않는다. $P_2$의 view에 $b$가 없고 $P_1$의 view에 $a$가 없다.

자세한 설명: 20번 글 [숫자로 따라가기](/posts/ai-security-introduction-to-mpc/#숫자로-따라가기), [예제: secure sum의 시뮬레이터](/posts/ai-security-introduction-to-mpc/#예제-secure-sum의-시뮬레이터), [시뮬레이터는 공격자를 안에서 실행한다](/posts/ai-security-introduction-to-mpc/#시뮬레이터는-공격자를-안에서-실행한다)

</details>

<details><summary>51. [계산] 법 7에서 비밀 x를 균등한 난수 r로 가려 a = x + r을 만든다. x=2와 x=6 각각에 대해 r에 따른 a의 표를 써서 a 하나만으로는 x를 알 수 없음을 보이고, r=5와 a=4를 함께 가진 사람이 복원하는 x를 구하라.</summary>

**표.** $a=x+r \bmod 7$을 $r=0,\ldots,6$에 대해 계산한다.

| $r$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $x=2$일 때 $a$ | 2 | 3 | 4 | 5 | 6 | 0 | 1 |
| $x=6$일 때 $a$ | 6 | 0 | 1 | 2 | 3 | 4 | 5 |

어느 행에서도 0부터 6까지가 한 번씩 나온다. 고정된 $x$에 대해 $r\mapsto x+r$이 $\mathbb Z_7$ 위의 전단사이기 때문이다(역함수는 $a\mapsto a-x$). $r$이 균등하면 어떤 $\alpha$에 대해서든

$$
\Pr[a=\alpha]=\Pr[r=\alpha-x]=\frac17
$$

이고 이 확률은 $x$와 무관하다. 예를 들어 $a=4$는 $x=2$이면 $r=2$일 때, $x=6$이면 $r=5$일 때 나오고 두 경우의 확률이 같다. $a=4$를 본 사람은 $x$가 2인지 6인지 가릴 수 없다.

**복원.** $r$과 $a$를 함께 가지면 $r$을 빼면 된다.

$$
x=a-r=4-5=-1\equiv 6\pmod 7
$$

**두 조각으로 읽기.** $r$은 $x$를 가리는 one-time pad다. 암호화를 비밀을 키와 암호문이라는 두 조각으로 나누는 일로 읽으면, 여기서는 $r$이 키의 자리에, $a$가 암호문의 자리에 있다. $r$만 가진 사람은 $r$이 $x$와 무관하게 뽑은 값이므로 $x$에 대해 아무것도 얻지 못한다. $a$만 가진 사람도 위에서 본 대로 아무것도 얻지 못한다. 둘이 다 있어야 $x$가 복원된다. Secure sum에서 $P_2$가 받는 $a=x_1+r$이 $x_1$에 대한 정보를 주지 않는 것이 이 계산이다.

자세한 설명: 20번 글 [이 프로토콜은 안전한가](/posts/ai-security-introduction-to-mpc/#이-프로토콜은-안전한가), 21번 글 [암호화는 비밀 분산의 한 형태다](/posts/ai-security-garbled-circuit/#암호화는-비밀-분산의-한-형태다)

</details>

### 악의적 공격자와 두 정의의 비교

<details><summary>52. [정의] 악의적 공격자를 정의하고, 이 공격자에 대한 안전성 정의에서 정직한 참여자의 출력만 비교하는 이유와 부패한 참여자의 입력을 시뮬레이터가 추출해야 하는 이유를 secure sum의 예로 서술하라.</summary>

**악의적(malicious) 공격자**가 부패시킨 참여자들은 프로토콜에서 임의로 벗어날 수 있다. Active 공격자라고도 한다. 준정직 공격자의 능력, 곧 실행을 관찰하고 분석하는 능력을 모두 가지면서 실행 도중 어떤 행동이든 할 수 있다. 이 공격자에 대한 정의를 쓰려면 준정직 정의에 없던 두 문제를 풀어야 한다.

**정직한 출력에 대한 영향.** Secure sum에서 악의적인 $P_1$이 마지막 단계에서 $P_2$에게는 100을, $P_3$에게는 200을 알려 주면 정직한 두 참여자가 서로 다른 값을 출력한다. 이상 세계의 $T$는 모두에게 같은 값을 주므로 이상 세계에 없는 효과이고, secure sum은 악의적 공격자에 대해 안전하지 않다. 정직한 참여자의 출력은 이상 실험에서 시뮬레이터가 아니라 $T$가 정하므로 어떤 시뮬레이터도 이 차이를 메울 수 없다. 준정직 정의에서는 모두가 프로토콜을 따랐으므로 출력이 공격자에게 의존하지 않았지만 이제는 의존한다. 그래서 정의는 정직한 참여자의 출력만 비교한다. 악의적 참여자는 무엇이든 출력할 수 있어 그 출력에는 어떤 보장도 할 수 없고, 공격자가 알아낸 것은 이미 view가 담고 있기 때문이다.

**추출.** 악의적 참여자의 입력은 실제 세계에서 잘 정의되지 않는다. $P_2$가 $x_2$ 대신 $x_2+1{,}000{,}000$을 더하더라도 이상 세계에서 그 값을 자기 입력이라고 $T$에게 내는 것과 효과가 같으므로 위반이 아니다. 이상 세계에서도 자기 입력을 고를 수 있으므로 MPC가 입력의 진실성까지 보장하지는 않는다. 따라서 악의적 참여자의 이상 세계 입력은 미리 주어지지 않고 시뮬레이터가 정한다. 시뮬레이터는 공격자의 실제 세계 행동을 설명하는 **유효 입력(effective input)** 을 뽑아내 $T$에게 낸다. Secure sum에서 $P_2$가 $a$를 받고 $b$를 보냈다면 그 행동은 입력

$$
x_2'=(b-a)\bmod M
$$

를 가진 정직한 $P_2$의 행동과 똑같다. 시뮬레이터가 $b$를 볼 수 있는 것은 실제 세계의 공격자 $\mathcal A$를 자기 안에서 실행하고 정직한 참여자들의 역할을 직접 맡기 때문이다. $\mathcal A$가 보내는 메시지는 모두 시뮬레이터에게 간다.

**빠뜨리기 쉬운 것.** $P_2$가 어떤 $b$를 보내든 입력 선택 하나로 설명된다고 해서 secure sum이 안전해지는 것은 아니다. 악의적 안전성은 모든 공격자에 대해 성립해야 하고, $P_1$이 악의적인 경우에는 이상 세계에 없는 효과가 생긴다.

자세한 설명: 20번 글 [악의적 공격자와 두 가지 새 문제](/posts/ai-security-introduction-to-mpc/#악의적-공격자와-두-가지-새-문제), [첫째 문제: 정직한 참여자의 출력이 바뀐다](/posts/ai-security-introduction-to-mpc/#첫째-문제-정직한-참여자의-출력이-바뀐다), [둘째 문제: 악의적 참여자의 입력은 무엇인가](/posts/ai-security-introduction-to-mpc/#둘째-문제-악의적-참여자의-입력은-무엇인가)

</details>

<details><summary>53. [정의] 악의적 공격자에 대한 안전성을 두 실험과 식으로 정의하라. 이상 실험의 순서에 따라 시뮬레이터가 두 단계로 나뉘는 것을 secure sum의 악의적 P₂에 대한 시뮬레이터로 설명할 것.</summary>

$\operatorname{corrupt}(\mathcal A)$와 $\operatorname{corrupt}(\mathsf{Sim})$은 각각 $\mathcal A$와 $\mathsf{Sim}$이 부패시킨 참여자들의 집합이다.

**실제 실험** $\mathsf{Real}_{\pi,\mathcal A}(\kappa;\{x_i\mid i\notin\operatorname{corrupt}(\mathcal A)\})$. 정직한 $P_i$는 입력 $x_i$로 $\pi$를 따르고, 부패한 참여자들이 보내는 메시지는 $\mathcal A$가 정한다. $V_i$를 view, $y_i$를 출력이라 할 때 다음을 출력한다.

$$
\bigl(\{V_i\mid i\in\operatorname{corrupt}(\mathcal A)\},\ \{y_i\mid i\notin\operatorname{corrupt}(\mathcal A)\}\bigr)
$$

**이상 실험** $\mathsf{Ideal}_{\mathcal F,\mathsf{Sim}}(\kappa;\{x_i\mid i\notin\operatorname{corrupt}(\mathcal A)\})$.

1. $\mathsf{Sim}$을 실행해 부패한 참여자들의 입력 $\{x_i\mid i\in\operatorname{corrupt}(\mathcal A)\}$를 출력하게 한다.
2. $(y_1,\ldots,y_n)\leftarrow\mathcal F(x_1,\ldots,x_n)$을 계산한다.
3. $\{y_i\mid i\in\operatorname{corrupt}(\mathcal A)\}$를 $\mathsf{Sim}$에게 준다. $\mathsf{Sim}$의 최종 출력을 $V^*$라 한다.
4. $\bigl(V^*,\ \{y_i\mid i\notin\operatorname{corrupt}(\mathsf{Sim})\}\bigr)$을 출력한다.

**정의.** $\pi$가 악의적 공격자에 대해 $\mathcal F$를 안전하게 실현한다는 것은, 모든 PPT 공격자 $\mathcal A$에 대해 $\operatorname{corrupt}(\mathcal A)=\operatorname{corrupt}(\mathsf{Sim})$인 PPT 시뮬레이터 $\mathsf{Sim}$이 존재해서 정직한 참여자들의 모든 입력에 대해 다음이 성립한다는 뜻이다.

$$
\mathsf{Real}_{\pi,\mathcal A}\ \approx\ \mathsf{Ideal}_{\mathcal F,\mathsf{Sim}}
$$

계산적 안전성에서 "모든 공격자"는 다항시간 공격자다. 두 실험의 앞 성분은 공격자가 본 것(실제에서는 view, 이상에서는 $V^*$)이고 뒤 성분은 정직한 참여자들의 출력이며, 둘의 결합분포를 비교한다.

**두 단계 시뮬레이터.** 이상 실험의 1단계와 3단계를 따로 적으면 $\mathsf{Sim}=(\mathsf{Sim}_1,\mathsf{Sim}_2)$이다. $\mathsf{Sim}_1$은 $\kappa$를 받아 부패한 참여자들의 입력과 내부 상태 $\Sigma$를 출력하고, $\mathsf{Sim}_2$는 $\Sigma$와 $\{y_i\mid i\in\operatorname{corrupt}(\mathcal A)\}$를 받아 $V^*$를 출력한다. Secure sum에서 $P_2$가 악의적인 경우에는 다음과 같다.

- $\mathsf{Sim}_1$: $\mathcal A$를 안에서 실행한다. 균등한 $a$를 $\mathcal A$에게 주고, $P_3$ 역할을 맡아 $\mathcal A$가 보내는 $b$를 받아 $x_2'=(b-a)\bmod M$를 출력한다. $\Sigma$에는 $a$와 그때까지의 $\mathcal A$의 상태를 담는다.
- $\mathsf{Sim}_2$: 받은 $y$를 $\mathcal A$에게 발표값으로 주고, $\Sigma$에 저장한 상태를 이어서 받은 메시지 $(a,y)$와 공격자의 난수 등을 포함한 최종 view를 $V^*$로 출력한다.

실제 세계에서 $P_1$이 발표하는 값은

$$
s-r=b+x_3-r=(b-a)+(x_1+r)+x_3-r=x_1+x_2'+x_3
$$

이고 $T$가 입력 $(x_1,x_2',x_3)$으로 계산한 $y$와 같다. 따라서 같은 난수로 $\mathcal A$를 실행하면 받은 메시지 $(a,y)$까지 같아진다. 공격자의 view와 정직한 $P_1,P_3$의 출력의 결합분포가 두 세계에서 일치한다. 준정직 시뮬레이터가 입력과 출력을 한꺼번에 받던 것과 달리 여기서는 입력을 먼저 내야 출력을 받는다. 이상 세계의 공격자가 따르는 순서와 같고, 입력 독립성이 유지되는 이유다.

**빠뜨리기 쉬운 것.** 실험의 인자에는 정직한 참여자의 입력만 있다. 부패한 참여자의 입력은 $\mathsf{Sim}$이 $\mathcal F$에게 무엇을 내는가에 의해 간접적으로만 정해진다.

자세한 설명: 20번 글 [악의적 안전성의 정의](/posts/ai-security-introduction-to-mpc/#악의적-안전성의-정의), [정의 읽기: 양화되는 입력과 두 단계 시뮬레이터](/posts/ai-security-introduction-to-mpc/#정의-읽기-양화되는-입력과-두-단계-시뮬레이터), [시뮬레이터는 공격자를 안에서 실행한다](/posts/ai-security-introduction-to-mpc/#시뮬레이터는-공격자를-안에서-실행한다)

</details>

<details><summary>54. [비교] 준정직 안전성의 정의와 악의적 안전성의 정의를 비교하라. 양화사의 순서가 다른 이유와, 두 정의 모두에서 시뮬레이터가 정직한 참여자의 입력보다 먼저 고정되어야 하는 이유를 포함할 것.</summary>

| | 준정직 | 악의적 |
| --- | --- | --- |
| 공격자의 행동 | 프로토콜을 따른다 | 임의로 벗어난다 |
| 양화사 | $\exists\,\mathsf{Sim}\ \forall C\ \forall \mathbf{x}$ | $\forall\mathcal A\ \exists\,\mathsf{Sim}\ \forall \mathbf{x}_{\mathrm{honest}}$ |
| 부패한 참여자의 입력 | 주어진다 ($x_i$) | $\mathsf{Sim}$이 추출한다 |
| 시뮬레이터가 받는 것 | 부패한 참여자들의 입력과 출력 | 자기가 제출한 입력에 대한 출력 |
| 비교하는 출력 | 모든 참여자 | 정직한 참여자만 |

**양화사의 순서.** 뒤에 오는 것은 앞에 온 것을 보고 고를 수 있다. 준정직 공격자는 프로토콜을 따르므로 그 행동이 $C$로 완전히 정해진다. 그래서 $C$를 입력으로 받는 범용 시뮬레이터 하나면 충분하다. 악의적 공격자는 같은 $C$에 대해서도 서로 다른 전략을 쓸 수 있으므로 시뮬레이터가 $\mathcal A$에 의존해도 된다. 강의 예시에서는 $\mathcal A$마다 전혀 다른 시뮬레이터를 만드는 것이 아니라 $\mathcal A$에 블랙박스로 접근하는 하나의 처방 $\mathsf{Sim}^{\mathcal A}$를 준다.

**시뮬레이터가 받는 순서.** 준정직 시뮬레이터는 부패한 참여자들의 입력과 출력을 한꺼번에 받는다. 악의적 정의에서는 시뮬레이터가 입력을 내고, $\mathcal F$가 계산하고, 그 뒤에 시뮬레이터가 출력을 받는다.

**공통점.** 두 정의 모두 공격자가 본 것과 출력의 결합분포를 비교하고, 시뮬레이터는 정직한 참여자의 입력을 받지 않는다. 또 두 정의 모두에서 "모든 입력에 대해"가 "$\mathsf{Sim}$이 존재해서"보다 뒤에 온다. 순서가 반대라면 입력마다 다른 시뮬레이터를 고를 수 있고, 정직한 입력을 코드 안에 적어 둔 시뮬레이터가 실제 view를 그대로 만들어 낼 수 있다. 그러면 $r$을 뺀 secure sum처럼 입력을 그대로 흘리는 프로토콜도 "안전"해져 정의가 아무 뜻도 갖지 못한다.

자세한 설명: 20번 글 [양화사의 순서](/posts/ai-security-introduction-to-mpc/#양화사의-순서), [한눈에 보는 비교](/posts/ai-security-introduction-to-mpc/#한눈에-보는-비교), [정의를 적을 때 빠뜨리기 쉬운 것](/posts/ai-security-introduction-to-mpc/#정의를-적을-때-빠뜨리기-쉬운-것)

</details>

### Oblivious Transfer와 조회표 방식

<details><summary>55. [정의] 1-out-of-2 OT의 functionality와 그 정의에 들어 있는 두 가지 안전성 요구를 쓰고, 공개키 암호로 만든 준정직 OT의 메시지 흐름을 순서대로 쓰라.</summary>

참여자는 송신자 $S$와 수신자 $R$이다. $S$는 길이 $\ell$인 문자열 두 개 $x_0,x_1\in\{0,1\}^\ell$을, $R$은 선택 비트 $b\in\{0,1\}$을 갖는다. Functionality $\mathcal F_{\mathsf{OT}}$는 $R$에게서 $b$를, $S$에게서 $(x_0,x_1)$을 받아 $R$에게 $x_b$를, $S$에게 아무 정보도 없는 빈 출력 $\bot$을 준다. 1-out-of-2 OT는 $\mathcal F_{\mathsf{OT}}$를 안전하게 구현하는 프로토콜이다. 이 정의에 두 요구가 들어 있다.

- $R$은 $x_{1-b}$에 대해 $b,x_b$로부터 알 수 있는 것 외에 추가 정보를 얻지 못한다. 이상 세계에서 $R$이 받는 것은 $x_b$뿐이다.
- $S$는 어느 문자열이 전달되었는지, 즉 선택 비트 $b$에 관한 정보를 얻지 못한다.

공개키 암호로 만드는 준정직 OT에 필요한 가정은 비밀키를 모르는 채로 무작위 공개키를 뽑을 수 있는 공개키 암호다. 메시지는 두 번 오간다.

1. $R$이 키 쌍 $(sk,pk)$를 생성하고, 비밀키 없이 무작위 공개키 $pk'$을 하나 뽑는다. $b=0$이면 $(pk,pk')$을, $b=1$이면 $(pk',pk)$을 보낸다. 보낸 쌍을 $(pk_0,pk_1)$이라 하면 $pk_b=pk$, $pk_{1-b}=pk'$이다.
2. $S$가 $e_0=\mathsf{Enc}_{pk_0}(x_0)$, $e_1=\mathsf{Enc}_{pk_1}(x_1)$을 보낸다.
3. $R$이 $e_b$를 $sk$로 복호화한다. 다른 암호문은 복호화할 수 없다.

**정확성.** $pk_b=pk$이므로 $e_b=\mathsf{Enc}_{pk}(x_b)$이고 $\mathsf{Dec}_{sk}(e_b)=x_b$다.

각 단계의 이유는 다음과 같다. $R$은 $b$를 숨겨야 하므로 "생성한 키를 몇 번째 자리에 두는가"로만 $b$를 표현한다. $S$는 어느 자리가 생성한 키인지 모르므로 두 문자열을 각 자리의 키로 암호화해 둘 다 보낸다. $R$이 가진 비밀키는 하나뿐이므로 열 수 있는 암호문도 하나다.

자세한 설명: 21번 글 [1-out-of-2 OT의 정의](/posts/ai-security-garbled-circuit/#1-out-of-2-ot의-정의), [공개키 암호로 만드는 준정직 OT](/posts/ai-security-garbled-circuit/#공개키-암호로-만드는-준정직-ot)

</details>

<details><summary>56. [유도] 공개키 암호로 만든 OT에서 송신자가 부패한 경우와 수신자가 부패한 경우의 시뮬레이터를 각각 쓰고, 그 출력이 실제 view와 구별되지 않는 이유를 서술하라. 이어서 수신자가 악의적이면 이 프로토콜이 안전하지 않음을 보이라.</summary>

**송신자가 부패한 경우.** $S$의 view는 입력 $(x_0,x_1)$, random tape, 받은 메시지 $(pk_0,pk_1)$이다. 시뮬레이터 $\mathsf{Sim}_S$는 무작위 공개키 두 개를 뽑아 받은 메시지 자리에 놓는다. 실제 view에는 생성한 키 하나와 무작위 키 하나가 들어 있고, 시뮬레이션에는 무작위 키만 둘 들어 있다. 생성한 공개키와 직접 뽑은 무작위 공개키가 구별되지 않으면 두 view도 구별되지 않는다. $b$는 둘 중 어느 것이 비밀키와 함께 생성된 키인가에만 담겨 있으므로, 균등한 $b$에 대해 PPT 송신자의 정답 확률은 최대 $1/2+\mathrm{negl}(\kappa)$다. 가정이 요구하는 것은 무작위 공개키를 뽑을 수 있다는 것에 더해, 그렇게 뽑은 키가 생성한 키와 구별되지 않는다는 것이다.

**수신자가 부패한 경우.** $R$의 view는 입력 $b$, random tape, 받은 암호문 $(e_0,e_1)$이다. 시뮬레이터 $\mathsf{Sim}_R$이 아는 것은 $b$와 출력 $x_b$뿐이다.

1. 프로토콜의 첫 단계를 그대로 실행해 $(sk,pk)$와 무작위 $pk'$을 만든다.
2. 받은 암호문을 $e_b=\mathsf{Enc}_{pk}(x_b)$, $e_{1-b}=\mathsf{Enc}_{pk'}(0^\ell)$으로 정한다.

실제 view와 다른 곳은 $\mathsf{Enc}_{pk'}(x_{1-b})$가 있어야 할 자리에 $\mathsf{Enc}_{pk'}(0^\ell)$이 들어 있다는 한 군데다. $R$이 $pk'$를 뽑을 때 쓴 난수까지 포함한 view에서 이 두 암호문 분포를 효율적으로 구별할 수 없어야 한다.

**악의적인 수신자.** 악의적인 $R$은 첫 단계에서 키 쌍을 두 개 생성해 $(sk_0,pk_0)$, $(sk_1,pk_1)$을 만들고 $(pk_0,pk_1)$을 보낸다. 생성한 키와 무작위 키가 구별되지 않으므로 $S$는 차이를 알아챌 수 없고 평소처럼 두 암호문을 보낸다. $R$은 둘 다 복호화해 $x_0$과 $x_1$을 모두 얻는다. 이상 세계에서 $R$은 값 하나만 받는다. 악의적인 공격자에 대한 정의에서 시뮬레이터는 $\mathcal F_{\mathsf{OT}}$에 선택 비트 하나를 제출하고 그에 해당하는 문자열 하나만 돌려받으므로, 두 문자열이 모두 계산되는 view를 만들어 낼 수 없다. 따라서 이 프로토콜은 악의적인 공격자에 대해 안전하지 않다. 준정직 $R$은 프로토콜이 정한 대로 키 하나를 비밀키 없이 뽑으므로 이렇게 할 수 없다.

**빠뜨리기 쉬운 것.** $R$의 view에는 $pk'$을 뽑을 때 쓴 난수도 들어 있다. 그 난수를 알아도 $pk'$의 비밀키를 알 수 없어야 수신자에 대한 논증이 선다. 키 생성을 한 번 더 돌린 뒤 비밀키를 지우는 방식은 random tape에 남은 난수로 키 생성을 다시 돌리면 비밀키가 나오므로 준정직 공격자에 대해서도 안전하지 않다.

자세한 설명: 21번 글 [송신자가 부패한 경우](/posts/ai-security-garbled-circuit/#송신자가-부패한-경우), [수신자가 부패한 경우](/posts/ai-security-garbled-circuit/#수신자가-부패한-경우), [악의적인 수신자에게는 깨진다](/posts/ai-security-garbled-circuit/#악의적인-수신자에게는-깨진다)

</details>

<details><summary>57. [비교] 함수 F의 조회표 전체를 암호화해 넘기는 방식의 절차를 쓰고, 이 방식에 남는 두 문제인 평가자가 열 행을 찾는 일과 표의 크기를 point-and-permute와 게이트 단위의 garbling이 각각 어떻게 푸는지 서술하라.</summary>

$P_1$이 $x\in X$를, $P_2$가 $y\in Y$를 갖고 공개된 함수 $F(x,y)$를 계산한다. 입력 집합이 작으면 $F$는 행이 $\lvert X\rvert\cdot\lvert Y\rvert$개이고 $(x,y)$ 행의 내용이 $T_{x,y}=F(x,y)$인 조회표 $T$와 같다.

1. $P_1$이 각 $x\in X$마다 키 $k_x\in_R\{0,1\}^\kappa$를, 각 $y\in Y$마다 키 $k_y\in_R\{0,1\}^\kappa$를 뽑는다.
2. $P_1$이 모든 항목을 두 키로 암호화한 $\mathsf{Enc}_{k_x,k_y}(T_{x,y})$를 만들고, 행의 순서를 무작위로 섞어 $P_2$에게 보낸다. 섞지 않으면 열린 행의 자리가 $(x,y)$를 알려 준다.
3. $P_1$이 자기 입력 $x$의 키 $k_x$를 그대로 보낸다. $k_x$는 무작위 문자열이고 $P_2$는 어느 키가 어느 $x$의 것인지 모른다.
4. $P_2$가 자기 입력 $y$의 키 $k_y$를 1-out-of-$\lvert Y\rvert$ OT로 얻는다. $P_1$이 $k_y$를 골라 주려면 $y$를 알아야 하고, 키를 전부 주면 $P_2$가 $x$를 고정한 채 모든 $y$에 대해 $F(x,y)$를 열어 볼 수 있기 때문이다.
5. $P_2$가 두 키로 열리는 항목 하나를 복호화해 $F(x,y)$를 얻는다.

**열 행을 찾는 문제.** 표가 섞여 있어 $P_2$는 어느 행이 자기 것인지 모르고, 올바른 행의 자리는 두 사람의 입력에 함께 달린 민감한 정보다. 각 항목 뒤에 0을 $\sigma$개 붙여 암호화하고 행을 하나씩 복호화해 보는 방법은, 틀린 행 하나의 복호 결과가 균등하다고 볼 때 그 행이 통과할 확률은 $2^{-\sigma}$뿐이지만 평균적으로 행의 절반을 복호화해 봐야 해서 비효율적이다. Point-and-permute는 키의 일부를 섞인 표 안의 자리를 가리키는 포인터로 쓴다. 첫째 키의 마지막 $\lceil\log_2\lvert X\rvert\rceil$비트와 둘째 키의 마지막 $\lceil\log_2\lvert Y\rvert\rceil$비트가 행의 자리를 가리키고, $P_1$은 각 행을 그 자리에 놓는다. 포인터 비트는 키의 길이를 그대로 두기 위해 키 뒤에 덧붙이고, $k_x$들 사이와 $k_y$들 사이에서 겹치지 않게 한다. 포인터가 무작위이므로 값에 대해 아무것도 드러내지 않고 그 배치가 곧 무작위 순열이다. $P_2$는 손에 든 두 키의 포인터를 읽어 행 하나만 복호화하고, 항목에 0을 붙일 필요도 없다.

**표의 크기.** 표는 정의역의 크기 $\lvert X\rvert\cdot\lvert Y\rvert$에 비례한다. 두 입력이 각각 $n$비트이면 행이 $2^{2n}$개다. Boolean 게이트 하나는 정의역의 크기가 4이므로, $F$를 Boolean 회로 $C$로 나타내고 게이트마다 4행짜리 표를 쓴다. 이때 새 문제가 하나 생긴다. 조회표 방식에서는 복호화한 항목이 최종 출력이어서 $P_2$가 봐도 됐지만, 회로에서는 게이트의 출력이 대부분 중간 값이고 중간 값은 드러나면 안 된다. 그래서 게이트의 출력도 키로 만든다. 평가자는 얻은 키의 뜻을 따로 해독할 필요 없이 그 키를 다음 게이트에 쓴다.

자세한 설명: 21번 글 [함수를 조회표로 본다](/posts/ai-security-garbled-circuit/#함수를-조회표로-본다), [Point-and-permute: 키에 붙인 포인터](/posts/ai-security-garbled-circuit/#point-and-permute-키에-붙인-포인터), [게이트마다 4행짜리 표를 쓴다](/posts/ai-security-garbled-circuit/#게이트마다-4행짜리-표를-쓴다)

</details>

### Garbled gate와 Yao의 GC 프로토콜

<details><summary>58. [정의] wire label, active label, inactive label을 정의하고, random oracle H를 쓰는 Yao 프로토콜에서 레이블, garbled table의 항목과 그 자리, 출력 해독표를 만드는 식을 쓰라. 식의 각 부분이 맡는 일도 서술할 것.</summary>

**Wire label**은 생성자 $P_1$이 회로의 선마다 그 선이 가질 수 있는 두 값에 하나씩 대응시킨 두 키다. 이번 실행에서 선이 실제로 갖는 값이 active value이고, 그에 대응하는 레이블이 **active label**, 나머지 하나가 **inactive label**이다. 평가자는 각 선에서 active label 하나만 얻는다. 레이블 자체는 값과의 대응을 드러내지 않지만, 자기 입력이나 허용된 출력으로 추론할 수 있는 값은 알 수 있다.

**레이블.** 선 $i$와 값 $v\in\{0,1\}$에 대해 레이블은 키와 포인터 비트의 쌍이다.

$$
w_i^v=\bigl(k_i^v,\;p_i^v\bigr),\qquad k_i^v\in_R\{0,1\}^\kappa,\quad p_i^v\in_R\{0,1\},\qquad p_i^v=1-p_i^{1-v}
$$

$p_i^0$을 무작위로 정하고 $p_i^1$은 그 반대 비트로 둔다. 레이블 하나의 길이는 $\kappa+1$비트다.

**Garbled table.** $i$번째 게이트 $G_i$가 함수 $g_i$를 계산하고 입력선이 $a,b$, 출력선이 $c$일 때, 네 입력 조합 $v_a,v_b\in\{0,1\}$ 각각에 대해

$$
e_{v_a,v_b}=H\bigl(k_a^{v_a}\,\Vert\,k_b^{v_b}\,\Vert\,i\bigr)\oplus w_c^{\,g_i(v_a,v_b)}
$$

를 계산하고 표의 $\langle p_a^{v_a},p_b^{v_b}\rangle$ 자리에 놓는다. 곧 $T_i\langle p_a^{v_a},p_b^{v_b}\rangle=e_{v_a,v_b}$다.

**출력 해독표.** 회로의 출력선 $i$가 게이트 $G_j$의 출력일 때 두 값 $v\in\{0,1\}$에 대해

$$
d_v=H\bigl(k_i^v\,\Vert\,\texttt{out}\,\Vert\,j\bigr)\oplus v
$$

를 만들어 해독표의 $p_i^v$ 자리에 놓는다. XOR하는 것이 비트 하나이므로 $H$의 출력 가운데 최하위 비트 하나만 쓴다.

식의 각 부분이 맡는 일은 다음과 같다.

- $H(k_a\,\Vert\,k_b\,\Vert\,i)$는 두 키로 만든 일회용 패드다. 두 키 가운데 하나라도 모르면 $H$의 입력을 만들 수 없고 패드는 무작위 값일 뿐이다. 키 하나만으로는 부분적인 복호화도 할 수 없고 그 키가 그 항목에 쓰였는지도 알 수 없어야 한다는 암호화의 조건이 이렇게 채워진다.
- 가려지는 것은 출력 레이블 전체, 곧 키와 포인터 비트다. 평가자는 다음 게이트에서 쓸 키와 함께 다음 표에서 읽을 자리도 얻는다. 그래서 여기서 쓰는 $H$의 출력도 $\kappa+1$비트다.
- 항목은 값의 순서가 아니라 포인터의 순서로 놓인다. 포인터가 무작위이므로 자리는 아무것도 드러내지 않고, 한 선의 두 포인터 비트가 반대이므로 네 조합이 서로 다른 네 자리로 간다.
- 게이트 번호 $i$는 게이트마다 암호화가 달라지게 한다. 없으면 같은 두 선이 함께 들어가는 두 게이트의 같은 자리 항목이 같은 패드로 가려져, 둘을 XOR하면 패드가 지워지고 두 출력 레이블의 XOR이 남는다.
- 고정 문자열 $\texttt{out}$은 해독표의 $H$ 호출이 게이트 행을 가리는 호출과 섞이지 않게 한다.

자세한 설명: 21번 글 [Wire label: 선마다 키 두 개](/posts/ai-security-garbled-circuit/#wire-label-선마다-키-두-개), [게이트 하나를 garble하는 식](/posts/ai-security-garbled-circuit/#게이트-하나를-garble하는-식), [출력 해독표](/posts/ai-security-garbled-circuit/#출력-해독표)

</details>

<details><summary>59. [흐름] Yao의 GC 프로토콜을 다섯 단계로 쓰라. 누가 무엇을 만들고 보내는지, OT가 어디에 쓰이는지를 밝히고, 게이트가 g개이고 P₂의 입력이 n₂비트인 회로에서 암호문 수, OT 횟수, 라운드 수를 적을 것.</summary>

생성자 $P_1$의 입력은 $x$, 평가자 $P_2$의 입력은 $y$이고, $F$를 계산하는 Boolean 회로 $C$는 두 사람이 모두 안다.

1. $P_1$이 $C$를 garble한다. 모든 선의 레이블을 생성하고, 모든 게이트의 garbled table과 출력 해독표를 만든다. 이렇게 만든 $\widehat C$를 $P_2$에게 보낸다.
2. $P_1$이 자기 입력선들의 active label을 그대로 보낸다. $x$의 한 비트 $x_j$가 들어가는 선에서는 값 $x_j$의 레이블이다. 레이블은 무작위 문자열이라 그대로 보내도 값이 드러나지 않는다.
3. $P_2$의 입력선마다 1-out-of-2 OT를 한다. $P_1$이 송신자로서 그 선의 두 레이블을 넣고, $P_2$가 수신자로서 자기 입력 비트를 선택 비트로 넣어 active label을 얻는다. $P_1$은 그 비트를 모르는 채로 레이블을 넘겨주고, $P_2$는 나머지 레이블을 얻지 못한다.
4. $P_2$가 게이트를 하나씩 평가한다. 게이트 $G_i$의 표 $T_i$와 두 입력선의 active label $w_a=(k_a,p_a)$, $w_b=(k_b,p_b)$로부터 출력선의 active label $w_c$를 계산한다.
5. $P_2$가 출력선의 레이블을 해독표로 해독해 출력을 얻고 그 값을 $P_1$에게 보낸다. 두 사람 모두 그 값을 출력한다.

4단계에서 평가자가 게이트마다 하는 계산은 두 포인터가 가리키는 항목 하나를 읽어 패드와 XOR하는 것이다.

$$
w_c=H\bigl(k_a\,\Vert\,k_b\,\Vert\,i\bigr)\oplus T_i\langle p_a,p_b\rangle
$$

**비용.** 게이트 하나에 garbled row, 곧 암호문이 4개이므로 표의 항목은 모두 $4g$개이고 각각 $\kappa+1$비트다. OT는 $P_2$의 입력 비트마다 한 번이므로 $n_2$번이고, 기본 공개키 OT를 그대로 쓰면 OT마다 공개키 연산이 든다. $H$ 호출은 게이트마다 생성자가 4번, 평가자가 1번이다. 라운드 수는 상수다. 수신자가 먼저 보내는 두 메시지짜리 공개키 OT를 모든 입력 비트에 대해 나란히 실행하면, $P_2$가 공개키 쌍들을 보내고, $P_1$이 garbled circuit과 자기 입력의 레이블과 OT의 암호문들을 보내고, $P_2$가 출력을 보내는 세 번으로 끝난다. 이 횟수는 회로의 크기와 깊이에 무관하다.

**빠뜨리기 쉬운 것.** OT는 $P_2$의 입력선에만 쓴다. $P_1$의 입력선에서는 $P_1$이 active label을 그대로 보낸다.

자세한 설명: 21번 글 [프로토콜 다섯 단계](/posts/ai-security-garbled-circuit/#프로토콜-다섯-단계), [조립: 입력 레이블 전달과 출력 해독](/posts/ai-security-garbled-circuit/#조립-입력-레이블-전달과-출력-해독), [비용을 센다](/posts/ai-security-garbled-circuit/#비용을-센다)

</details>

<details><summary>60. [유도] Yao 프로토콜에서 평가자가 모든 선의 active label을 정확히 얻게 됨을 보이라. 이어서 평가자가 garbled table의 나머지 세 행을 열 수 없는 이유와, 그것이 부패한 평가자에 대한 안전성으로 이어지는 과정을 서술하라.</summary>

**평가가 올바른 이유.** 보일 것은 "$P_2$는 처리를 마친 모든 선에 대해 정확히 그 선의 active label을 갖고 있다"는 불변식이다.

1. 기초. 입력선에서는 $P_1$이 자기 입력 비트의 레이블을 보내고, $P_2$의 입력선에서는 OT가 $P_2$의 비트에 해당하는 레이블을 준다.
2. 귀납 단계. 게이트 $G_i$의 입력선 $a,b$의 실제 값이 $v_a,v_b$이고 $P_2$가 $(k_a^{v_a},p_a^{v_a})$와 $(k_b^{v_b},p_b^{v_b})$를 갖고 있다고 하자. $P_1$은 $e_{v_a,v_b}$를 $\langle p_a^{v_a},p_b^{v_b}\rangle$ 자리에 놓았으므로 $P_2$의 두 포인터가 가리키는 항목은 정확히 $e_{v_a,v_b}$다.
3. 평가할 때 XOR하는 패드가 garble할 때의 패드와 같아서 지워지고 레이블만 남는다. 곧 $H\bigl(k_a^{v_a}\,\Vert\,k_b^{v_b}\,\Vert\,i\bigr)\oplus e_{v_a,v_b}=w_c^{\,g_i(v_a,v_b)}$이다.
4. $g_i(v_a,v_b)$가 선 $c$의 실제 값이므로 얻은 것은 $c$의 active label이고, 키와 포인터 비트가 함께 들어 있다. 위상 순서에 대한 귀납법으로 모든 선에서 불변식이 성립한다.
5. 게이트 $G_j$의 출력인 출력선 $i$에서는 active label이 $w_i^v$일 때 $\mathrm{lsb}\bigl(H(k_i^v\,\Vert\,\texttt{out}\,\Vert\,j)\bigr)\oplus d_v=v$이므로 해독 결과가 실제 출력 비트다.

**나머지 세 행.** 다른 세 행의 패드는 $P_2$가 갖지 못한 키가 적어도 하나 들어간 $H$의 값이다. 그 키를 받은 적이 없는 $P_2$는 $H$의 입력을 만들 수 없고, 그 행들은 $P_2$에게 무작위 문자열로 보인다. 키 하나를 한 번에 맞힐 확률은 $2^{-\kappa}$다.

**안전성으로 이어지는 과정.** 평가자는 같은 선의 두 레이블을 함께 보는 일이 없다. 입력선에서 참이다. $P_1$의 입력선에서는 active label 하나만 받았고, 자기 입력선에서는 OT가 하나만 준다. 내부 선에서는 귀납적으로 참이다. 게이트의 입력선마다 레이블을 하나씩만 갖고 있으면 암호문 넷 가운데 하나만 복호화할 수 있고, 거기서 나오는 출력 레이블도 하나다. 레이블 자체는 중간 비트의 뜻을 알려 주지 않는다. 공개 회로와 자기 입력, 허용된 출력에서 논리적으로 알아낼 수 있는 값은 예외가 된다. 이 관찰에서 시뮬레이터가 나온다. $y$와 $F(x,y)$만 아는 $\mathsf{Sim}_{P_2}$는 모든 선에 무작위 레이블을 하나씩 골라 active label로 삼고, 각 게이트에서 두 입력 active label로 열리는 항목 하나에만 출력선의 active label을 제대로 암호화해 넣고, 나머지 세 항목은 같은 길이의 무작위 문자열로 채우며, 출력선의 active label이 $F(x,y)$로 해독되도록 해독 정보를 만든다. $P_2$는 열 수 없는 암호문이 진짜 레이블을 담고 있는지 내용 없는 dummy인지 구별할 수 없다. 안전성 부분은 논증의 개요다.

자세한 설명: 21번 글 [평가가 올바른 이유](/posts/ai-security-garbled-circuit/#평가가-올바른-이유), [안전성의 직관](/posts/ai-security-garbled-circuit/#안전성의-직관), [평가자의 view를 만드는 시뮬레이터](/posts/ai-security-garbled-circuit/#평가자의-view를-만드는-시뮬레이터)

</details>

<details><summary>61. [계산] 게이트가 OR 하나뿐인 회로 c = a ∨ b를 아래에 주어진 레이블과 H의 값으로 garble하고, 입력이 x=0, y=1일 때 평가자의 계산을 끝까지 따라가라.</summary>

**주어진 것.** 선은 $a$, $b$, $c$ 셋이고 $c=a\vee b$다. $a$는 $P_1$의 입력선, $b$는 $P_2$의 입력선, $c$는 회로의 출력선이며 게이트 번호는 $i=1$이다. 키의 길이는 $\kappa=4$이고 레이블은 다음과 같다. 이 길이와 아래의 값들은 손으로 계산하기 위해 고른 것이고 보안 매개변수가 아니다.

| 선 | 값 0의 레이블 $(k,p)$ | 값 1의 레이블 $(k,p)$ |
| --- | --- | --- |
| $a$ | $(0101,\,0)$ | $(1110,\,1)$ |
| $b$ | $(1001,\,1)$ | $(0011,\,0)$ |
| $c$ | $(1100,\,1)$ | $(0001,\,0)$ |

Random oracle $H$의 답은 다음과 같이 정해졌다고 한다.

| 질의 | $H$의 답 |
| --- | --- |
| $0101\,\Vert\,1001\,\Vert\,1$ | $00011$ |
| $0101\,\Vert\,0011\,\Vert\,1$ | $11110$ |
| $1110\,\Vert\,1001\,\Vert\,1$ | $00111$ |
| $1110\,\Vert\,0011\,\Vert\,1$ | $10000$ |
| $1100\,\Vert\,\texttt{out}\,\Vert\,1$ | 최하위 비트 1 |
| $0001\,\Vert\,\texttt{out}\,\Vert\,1$ | 최하위 비트 1 |

<details><summary>61번 풀이</summary>

**표를 만든다.** 레이블을 5비트 문자열로 붙여 쓰면 $w_c^0=11001$, $w_c^1=00010$이다. 네 입력 조합마다 $e_{v_a,v_b}=H(k_a^{v_a}\,\Vert\,k_b^{v_b}\,\Vert\,1)\oplus w_c^{\,v_a\vee v_b}$를 계산해 $\langle p_a^{v_a},p_b^{v_b}\rangle$ 자리에 놓는다.

| $(v_a,v_b)$ | $v_a\vee v_b$ | 패드 | 가릴 레이블 | 항목 $e_{v_a,v_b}$ | 자리 $\langle p_a^{v_a},p_b^{v_b}\rangle$ |
| --- | --- | --- | --- | --- | --- |
| $(0,0)$ | 0 | $00011$ | $w_c^0=11001$ | $11010$ | $\langle0,1\rangle$ |
| $(0,1)$ | 1 | $11110$ | $w_c^1=00010$ | $11100$ | $\langle0,0\rangle$ |
| $(1,0)$ | 1 | $00111$ | $w_c^1=00010$ | $00101$ | $\langle1,1\rangle$ |
| $(1,1)$ | 1 | $10000$ | $w_c^1=00010$ | $10010$ | $\langle1,0\rangle$ |

자리 순서로 다시 늘어놓은 것이 $P_2$가 받는 garbled table이다.

| 자리 $\langle p_a,p_b\rangle$ | $\langle0,0\rangle$ | $\langle0,1\rangle$ | $\langle1,0\rangle$ | $\langle1,1\rangle$ |
| --- | --- | --- | --- | --- |
| 항목 | $11100$ | $11010$ | $10010$ | $00101$ |

**출력 해독표.** $c$가 게이트 1의 출력이므로 $j=1$이다.

$$
\begin{aligned}
d_0&=\mathrm{lsb}\bigl(H(1100\,\Vert\,\texttt{out}\,\Vert\,1)\bigr)\oplus0=1\oplus0=1,\\
d_1&=\mathrm{lsb}\bigl(H(0001\,\Vert\,\texttt{out}\,\Vert\,1)\bigr)\oplus1=1\oplus1=0.
\end{aligned}
$$

$d_0$은 $p_c^0=1$ 자리에, $d_1$은 $p_c^1=0$ 자리에 놓이므로 $D\langle0\rangle=0$, $D\langle1\rangle=1$이다.

**평가.** $P_2$는 garbled table과 해독표, $P_1$이 그대로 보낸 $a$의 레이블 $w_a^0=(0101,\,0)$, OT로 얻은 $b$의 레이블 $w_b^1=(0011,\,0)$을 갖는다. OT에서 $P_1$은 송신자로서 $(10011,\,00110)$을 넣었고 $P_2$는 선택 비트 $y=1$을 넣었다.

1. 두 포인터 비트가 $(0,0)$이므로 $\langle0,0\rangle$ 자리의 항목 $11100$을 읽는다.
2. $H(0101\,\Vert\,0011\,\Vert\,1)=11110$을 계산해 XOR한다. $11110\oplus11100=00010$이므로 출력 레이블은 $(k_c,p_c)=(0001,\,0)$이다.
3. 해독한다. $\mathrm{lsb}\bigl(H(0001\,\Vert\,\texttt{out}\,\Vert\,1)\bigr)\oplus D\langle0\rangle=1\oplus0=1$이다.

출력은 $1=0\vee1$이고, $P_2$는 이 값을 $P_1$에게 보낸다. $y=1$이면 $x$가 무엇이든 출력이 1이므로 $P_2$는 이 출력에서 $x$에 대해 아무것도 알 수 없다.

**열 수 없는 세 행.** $P_2$가 가진 패드 $11110$을 나머지 세 자리에 대어 보면 $\langle0,1\rangle$에서 $00100$, $\langle1,0\rangle$에서 $01100$, $\langle1,1\rangle$에서 $11011$이 나온다. 어느 것도 $c$의 레이블 $11001$, $00010$이 아니다. 다른 행을 열려면 $k_a^1=1110$이나 $k_b^0=1001$이 들어간 질의의 답이 필요한데 $P_2$는 그 키들을 받은 적이 없다.

**빠뜨리기 쉬운 것.** 항목은 값의 순서가 아니라 포인터가 정하는 자리에 놓는다. 해독표의 칸도 $p_c^v$ 자리다. 이 예에서 $D\langle0\rangle=0$이지만 포인터 비트가 0인 레이블이 뜻하는 값은 1이다.

자세한 설명: 21번 글 [표를 만든다](/posts/ai-security-garbled-circuit/#표를-만든다), [평가하고 출력을 해독한다](/posts/ai-security-garbled-circuit/#평가하고-출력을-해독한다), [평가자가 열 수 없는 세 행](/posts/ai-security-garbled-circuit/#평가자가-열-수-없는-세-행)

</details>

</details>

## 5. 여러 글을 잇는 문제

<details><summary>62. [종합] 영지식 증명의 시뮬레이터와 다자간 계산(MPC)의 시뮬레이터를 비교하라. 각각 누구의 view를 무엇만 가지고 만드는지, 시뮬레이터가 존재한다는 것이 왜 "더 알아낸 것이 없다"는 뜻이 되는지 쓰고, HVZK와 full ZK의 구별을 준정직 안전성과 악의적 안전성의 구별과 나란히 놓아 서술하라.</summary>

두 정의 모두 허용된 정보만 받은 시뮬레이터가 실제 view와 구별되지 않는 분포를 만들 수 있어야 한다. 따라서 허용된 정보에서 이미 알아낼 수 있는 사실은 보안 위반으로 보지 않는다.

| | 영지식 증명 | MPC (준정직) |
| --- | --- | --- |
| 누구의 view를 만드는가 | 검증자 | 부패한 참여자들 |
| 시뮬레이터가 받는 것 | 공개 입력(statement)뿐. Witness는 받지 않는다 | 부패한 참여자들의 입력과 출력뿐. 정직한 참여자의 입력은 받지 않는다 |
| 얻는 결론 | 공개 명제가 참이라는 사실 외에 증명 과정에서 추가로 얻는 정보가 없다 | 부패한 참여자들의 입력과 출력에서 알 수 있는 것 외에 추가로 얻는 정보가 없다 |

**시뮬레이터가 존재한다는 것의 뜻.** 공격자가 실제 view에서 어떤 값을 효율적으로 계산해 낸다면, 먼저 시뮬레이터로 view를 만든 다음 같은 계산을 해도 구별할 수 없는 결과가 나온다. 그런데 시뮬레이터는 witness도, 정직한 참여자의 입력도 받지 않았다. 따라서 그 계산 능력은 프로토콜의 메시지가 새로 준 것이 아니다. 영지식에서는 증명자가 알려 준 비밀 덕분이 아니라는 말이 되고, MPC에서는 프로토콜의 메시지에 부패한 참여자들의 입력과 출력에서 계산할 수 없는 정보가 들어 있지 않다는 말이 된다.

**상대가 규칙을 따르는가.**

| | 규칙을 따르는 상대 | 규칙을 벗어나는 상대 |
| --- | --- | --- |
| 영지식 증명 | HVZK. 정해진 절차를 따르는 $V$. $\exists S$ | full ZK. 임의의 PPT 검증자 $V^*$. $\forall V^*\ \exists S_{V^*}$ |
| MPC | 준정직 안전성. 프로토콜을 따르는 공격자. $\exists\,\mathsf{Sim}\ \forall C$ | 악의적 안전성. 임의로 벗어나는 공격자. $\forall\mathcal A\ \exists\,\mathsf{Sim}$ |

규칙을 따르는 상대에 대해서는 시뮬레이터 하나가 모든 경우를 처리하고, 규칙을 벗어나는 상대에 대해서는 시뮬레이터가 그 상대에 의존해도 된다. 규칙을 따른다는 가정 위에 세운 논증은 그 가정이 깨지면 쓸 수 없다. QR 프로토콜의 정직한 검증자용 시뮬레이터는 $b$를 마음대로 고르는데, $V^*$가 첫 메시지를 보고 고르는 질문과 맞지 않으면 그 기록은 $V^*$의 view가 아니다. 공개키 암호로 만든 OT의 수신자 시뮬레이터도 수신자가 정해진 대로 키 하나를 비밀키 없이 뽑는다는 데 기대고, 키 쌍을 두 개 생성하는 악의적인 수신자에게는 통하지 않는다.

**같은 도구가 다시 쓰이는 곳.** QR에서 악의적인 검증자에 대한 영지식 시뮬레이터는 질문을 추측해 첫 메시지를 만들고, 추측이 틀리면 $V^*$를 되감는다. 악의적 공격자에 대한 MPC 시뮬레이터는 이상 세계에 낼 유효 입력을 정해야 한다. 프로토콜에 따라 되감기를 쓸 수도 있지만, secure sum에서 $P_2$의 유효 입력은 받은 두 값으로 바로 정해진다. 되감기는 보안 증명에서 시뮬레이터나 추출기가 사용하는 기법이다.

**다른 점.** 여기서 다룬 영지식 증명에서는 증명자가 witness를 가진다. MPC에서는 여러 참여자가 각자 비밀 입력을 가질 수 있고, 받을 출력도 서로 다를 수 있다. 그래서 MPC의 정의는 view만이 아니라 view와 출력의 결합분포를 비교하고, 악의적 안전성에서는 부패한 참여자의 입력을 시뮬레이터가 정해 이상 세계의 제삼자에게 낸다.

**빠뜨리기 쉬운 것.** 시뮬레이터는 공격을 수행하는 주체가 아니라 정의에 등장하는 알고리즘이다. 시뮬레이터가 무엇을 받지 않는지를 적어야 정의가 된다. 영지식에서는 witness, MPC에서는 정직한 참여자의 입력이다.

자세한 설명: 15번 글 [시뮬레이션으로 영지식성(zero-knowledge)을 정의한다](/posts/ai-security-zero-knowledge-proof-2/#시뮬레이션으로-영지식성zero-knowledge을-정의한다), [HVZK와 full ZK](/posts/ai-security-zero-knowledge-proof-2/#hvzk와-full-zk), 20번 글 [시뮬레이터: 이상 세계의 공격자](/posts/ai-security-introduction-to-mpc/#시뮬레이터-이상-세계의-공격자), [블랙박스 시뮬레이션, 되감기, trapdoor](/posts/ai-security-introduction-to-mpc/#블랙박스-시뮬레이션-되감기-trapdoor), 21번 글 [악의적인 수신자에게는 깨진다](/posts/ai-security-garbled-circuit/#악의적인-수신자에게는-깨진다)

</details>

<details><summary>63. [종합] 건전성이 "증명자가 먼저 고정하고, 그 뒤에 무작위 질문을 받는다"는 순서에 기대는 것을 QR 프로토콜, 무작위 한 점 다항식 검사, Plonk, Fiat-Shamir 변환에서 차례로 설명하라. 영지식 시뮬레이터가 witness 없이 통과하는 기록을 만드는 것이 이 순서와 어떤 관계인지도 쓰라.</summary>

1. **QR 프로토콜.** $P$가 첫 메시지 $s$를 보낸 뒤에 $V$가 공정한 비트 $b$를 고른다. 거짓인 입력에서는 같은 $s$로 두 질문을 모두 통과할 수 없으므로 한 라운드의 수락 확률이 최대 $1/2$이다. 질문을 미리 알면 이 논증이 무너진다. $b=1$을 미리 알면 임의의 $t\in\mathbb Z_N^*$로 $s=t^2$, $z=t$를 준비하고, $b=0$을 미리 알면 $s=t^2y^{-1}$, $z=t$를 준비하면 된다. 어느 쪽에도 witness가 필요하지 않다.
2. **무작위 한 점 다항식 검사.** 0이 아닌 차수 $d$ 이하의 다항식은 근이 최대 $d$개이므로, 다항식을 먼저 고정한 뒤 $r$를 $\mathbb F_p$에서 균등하게 뽑으면 $\Pr_r[f(r)=0]\le d/p$다. $r$를 먼저 공개하고 다항식을 고르게 하면 $h(X)=X-r$ 같은 0이 아닌 다항식이 항상 $h(r)=0$을 만족한다. 그래서 증명자가 commitment를 먼저 보내고 그다음에 $r$를 정한다. 같은 commitment를 다른 다항식으로 열 수 없다는 binding이 "먼저 고정했다"를 뜻하게 해 준다.
3. **Plonk.** 고정 순서는 세 겹이다. $S,W$는 setup에서, $T$는 $\beta,\gamma$보다 먼저, 누적곱 $t$와 몫들은 평가점 $r$보다 먼저 고정한다. $\beta,\gamma$를 본 뒤 $T$를 고를 수 있으면 한 점에서만 곱이 맞는 표를 만들 수 있다.
4. **Fiat-Shamir 변환.** 검증자가 없으므로 질문을 공개 입력과 앞선 메시지들의 해시로 정한다. 해시 입력에 이전 commitment와 메시지가 순서대로 빠짐없이 들어가야 질문이 그것들에 따라 정해진다. 다만 증명자는 commitment 후보를 여러 개 만들어 해시해 보며 유리한 질문을 찾을 수 있고(grinding), 단순한 무작위 다항식 검사의 직관에서는 $Q$번의 시도에 대해 오류가 대략 $Q\cdot d/p$만큼 커질 수 있다. 원래 검사의 오류가 충분히 작아야 하는 이유다. 오류가 $1/2$인 한 비트 질문을 그대로 해시로 바꾸면, 원하는 $b$와 $z$를 먼저 정해 $s$를 만들고 해시가 낸 비트가 $b$와 같을 때 제출하는 방법이 평균 두 번의 시도로 성공한다.
5. **시뮬레이터와의 관계.** 영지식 시뮬레이터는 이 순서를 뒤집는다. QR의 정직한 검증자용 시뮬레이터는 $b$와 $z$를 먼저 고르고 $s=z^2y^{b-1}\bmod N$을 역산한다. 완성된 기록을 오프라인으로 쓰기 때문에 가능한 일이다. 실제 증명자는 $s$를 보낸 다음에야 $b$를 받고, 질문이 온 뒤에는 첫 메시지를 바꿀 수 없다. 그래서 witness 없이 통과하는 기록을 만들 수 있다는 것(영지식성)과 거짓인 입력이 실제 대화를 통과하기 어렵다는 것(건전성)이 함께 성립한다. 악의적인 검증자에 대해서는 질문을 추측해 첫 메시지를 만들고 틀리면 되감는다.

**빠뜨리기 쉬운 것.** 1과 4의 마지막 문장은 같은 계산이다. 질문을 먼저 정하고 첫 메시지를 맞추는 방법은 시뮬레이터에게는 허용된 권한이고, 실제 증명자가 쓸 수 있게 되면 공격이다. 한 비트 질문의 프로토콜에 Fiat-Shamir를 그대로 적용하면 증명자가 그 방법을 쓸 수 있게 된다.

자세한 설명: 14번 글 [질문을 먼저 알려 주면 왜 실패하는가](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#8-질문을-먼저-알려-주면-왜-실패하는가), 15번 글 [시뮬레이터가 건전성(soundness)을 깨뜨리지 않는 이유](/posts/ai-security-zero-knowledge-proof-2/#시뮬레이터가-건전성soundness을-깨뜨리지-않는-이유), 17번 글 [무작위 지점 하나로 항등식을 검사하는 이유](/posts/ai-security-week9-kzg-and-polynomial-iop/#무작위-지점-하나로-항등식을-검사하는-이유), [Grinding 때문에 원래 오류가 작아야 한다](/posts/ai-security-week9-kzg-and-polynomial-iop/#grinding-때문에-원래-오류가-작아야-한다), 19번 글 [끝까지 유지해야 하는 조건](/posts/ai-security-week12-plonk-poly-iop/#끝까지-유지해야-하는-조건)

</details>

<details><summary>64. [종합] 회로 C와 공개 입력 x, witness w에서 출발해 Plonk Poly-IOP를 KZG와 Fiat-Shamir로 옮긴 SNARK의 증명이 만들어지고 검증되기까지를 한 흐름으로 쓰라. 증명의 간결성, 비대화형, 지식 건전성이 그 흐름의 어느 구성요소에서 나오는지도 밝혀라.</summary>

1. **계산을 회로로 쓴다.** 검증할 계산을 체 $\mathbb F_p$ 위의 산술회로 $C$로 나타내고, 공개 입력 $x$와 witness $w$에 대해 $C(x,w)=0$을 증명할 관계로 삼는다.
2. **회로를 전처리한다.** $\mathrm{Setup}(C)$가 게이트의 종류를 담은 selector $S$와 배선을 담은 순열 $W$를 계산해 고정한다. 공개 회로 $C$만으로 $S,W$가 결정되고 비밀 난수를 쓰지 않는다. 누구나 다시 계산해서 결과를 확인할 수 있으므로 이 단계는 **untrusted setup**이다. PCS의 매개변수 생성은 이것과 별개의 단계이고, KZG는 비밀 $\tau$를 쓰는 setup이 필요하다.
3. **Trace를 다항식 하나에 담는다.** 증명자가 $x,w$로 회로를 계산해 모든 입력과 각 게이트의 왼쪽 입력, 오른쪽 입력, 출력을 표로 적고, 크기 $d=3\lvert C\rvert+\lvert I\rvert$인 $\Omega$의 점들에 배치해 보간한 다항식 $T$를 고정한다.
4. **$T$가 올바른 trace임을 네 조건으로 나눈다.** 공개 입력이 맞는가(ZeroTest), 모든 게이트가 gate identity를 만족하는가(ZeroTest), 배선으로 이어진 칸의 값이 같은가(지정 순열 검사), 출력이 맞는가(평가 한 번)다.
5. **각 검사를 무작위 한 점의 다항식 항등식으로 바꾼다.** ZeroTest는 소멸다항식으로 나눈 몫을, 지정 순열 검사는 challenge $\beta,\gamma$를 받은 뒤 비율의 누적곱 $t$와 몫을 증명자가 고정하게 하고, 검증자가 무작위 평가점 $r$에서 필요한 값들을 질의해 항등식을 확인한다. 여기까지가 Poly-IOP이고, 증명자가 보내는 것은 다항식의 oracle이다.
6. **Oracle을 commitment로 바꾼다.** $\langle T\rangle,\langle S\rangle,\langle W\rangle$와 도구의 추가 oracle을 KZG commitment로, oracle 질의를 평가값과 평가 증명으로 바꾼다. 평가 증명은 $f(X)-v$를 $X-u$로 나눈 몫의 commitment이고 검증자는 각 평가 증명을 pairing 등식으로 확인한다.
7. **무작위 점을 해시로 바꾼다.** $\beta,\gamma,r$를 Fiat-Shamir로, 곧 공개 입력과 앞서 보낸 commitment들을 포함한 transcript의 해시로 계산한다. 증명자는 commitment, 평가값, 평가 증명을 한 번에 보낸다.
8. **검증한다.** 검증자는 같은 해시로 challenge를 다시 계산하고, $x$로 $v$를 보간해 $v(r)$와 소멸다항식의 값을 직접 계산하며, 평가 증명을 확인한 뒤 네 검사의 식에 평가값을 대입해 본다.

성질이 나오는 곳은 다음과 같다.

| 성질 | 나오는 곳 |
| --- | --- |
| 간결성 | 6단계. 다항식 전체 대신 commitment와 평가값을 보내므로 증명이 $\lvert C\rvert$와 무관하게 $O(1)$개의 commitment와 평가값이다. 개수에 대한 말이고, 검증자는 여전히 $x$를 읽고 $v$를 다룬다. 증명자의 비용은 $d$에 대해 quasi-linear로 남는다 |
| 비대화형 | 7단계. Fiat-Shamir는 상호작용을 없앨 뿐 증명 길이를 줄이지 않고, 영지식이나 지식 건전성을 주지도 않는다 |
| 지식 건전성 | 세 구성요소가 모여야 한다. Poly-IOP의 지식 건전성($7\lvert C\rvert/p$가 negligible이라는 가정 아래의 정리로 주어진다), PCS의 binding과 추출 성질, Fiat-Shamir를 정당화하는 모델과 조건이다 |
| 영지식 | 위의 어느 단계에서도 자동으로 나오지 않는다. 별도의 설계와 증명이 있어야 zk-SNARK가 된다 |

**빠뜨리기 쉬운 것.** 5단계까지는 증명자가 다항식의 oracle을 보내는 추상적인 모형이고, 실제로 오가는 증명은 6·7단계에서 commitment와 해시로 만들어진다. 보안의 전제도 그때 들어온다. KZG의 binding에는 SDH 계열 가정이, Fiat-Shamir의 분석에는 해시를 random oracle로 다루는 모델이 쓰인다.

자세한 설명: 17번 글 [KZG 평가 증명: 나눗셈의 나머지가 0인가](/posts/ai-security-week9-kzg-and-polynomial-iop/#kzg-평가-증명-나눗셈의-나머지가-0인가), [IOP를 SNARK로 옮길 때 추출기는 무엇을 보는가](/posts/ai-security-week9-kzg-and-polynomial-iop/#iop를-snark로-옮길-때-추출기는-무엇을-보는가), 19번 글 [도구들을 한 줄로 세우면](/posts/ai-security-week12-plonk-poly-iop/#도구들을-한-줄로-세우면), [SNARK로 옮기기](/posts/ai-security-week12-plonk-poly-iop/#snark로-옮기기)

</details>

<details><summary>65. [종합] 동형암호를 쓰는 외주 계산, 다자간 계산(MPC), SNARK를 쓰는 검증 가능한 계산을 비교하라. 데이터의 주인과 계산하는 주체가 누구인지, 각 기술이 보장하려는 것이 무엇인지, 비용이 어디에 드는지를 포함할 것.</summary>

| | 외주 계산 (동형암호) | 다자간 계산 (MPC) | 검증 가능한 계산 (SNARK) |
| --- | --- | --- | --- |
| 데이터의 주인 | 한 참여자 | 모든 참여자 | 증명자가 witness를 가진다 |
| 계산하는 주체 | 데이터를 볼 수 없는 서버 | 데이터의 주인들 자신. 프로토콜을 함께 실행한다 | 증명자. 검증자는 계산을 다시 하지 않고 증명을 검사한다 |
| 보장하려는 것 | 서버에 입력 데이터의 내용을 숨긴다 | 각 참여자가 자기 입력과 허용된 출력으로 알 수 있는 것 외에 추가 정보를 얻지 못한다 | 정한 관계와 계산 규칙에 맞는 결과임을 검증한다. 영지식성까지 갖추면 witness에 대한 추가 정보도 숨긴다 |
| 대표적인 도구 | 동형암호 | garbled circuit, secret sharing | Poly-IOP, 다항식 commitment, Fiat-Shamir |

**외주 계산과 MPC.** 둘 다 비밀을 유지한 채 계산하는 방법이다. 외주 계산에서 서버는 데이터를 암호문으로만 받아 계산하고 결과도 암호문으로 돌려준다. MPC에서는 모든 참여자가 데이터의 주인이면서 동시에 계산하는 주체다. 비용 구조가 다르다. 강의에서 비교한 방식에서는 FHE의 암호문 계산 비용이 크고, 기본 Yao GC에서는 게이트 수에 비례해 표의 전송량이 늘어난다. 어느 것이 나은지는 계산 비용과 대역폭 비용의 상대적인 크기에 달려 있다.

**영지식 증명·SNARK와 MPC.** 영지식 증명에서는 공개 명제의 참 여부 외에 검증자가 증명 과정에서 추가 정보를 얻지 않는다. MPC에서는 여러 참여자가 각자 비밀 입력을 가질 수 있고, 자기 입력과 출력만으로 상대 입력의 일부가 논리적으로 결정되기도 한다.

**SNARK가 더하는 것.** 검증 가능한 계산에서는 계산을 수행하는 주체와 결과를 신뢰할지 결정하는 주체가 나뉜다. 큰 계산이라고 해서 모든 검증자가 그만큼 다시 실행해야 하는 것은 아니다. 다만 증명자의 작업량, 증명 생성 시간, 검증 시간, 공개 입력 크기는 서로 다른 비용이고, 검증 비용이 줄어든다고 시스템 전체의 계산량이 줄어드는 것은 아니다. 숨기는 성질은 선택 사항이다. SNARK는 지식 건전성을 요구하고, zk-SNARK가 되어야 영지식성도 요구한다.

**빠뜨리기 쉬운 것.** 계산이 규칙대로 수행되었다는 보장과 그 결과가 좋은 결과라는 것은 다르다. 검증 가능한 추론이 보장하는 것은 정한 모델과 계산 규칙에 맞는 출력이고, 예측의 진실성이나 공정성, 일반화 성능은 따라오지 않는다.

자세한 설명: 20번 글 [외주 계산과 다자간 계산](/posts/ai-security-introduction-to-mpc/#외주-계산과-다자간-계산), [영지식 증명에서 MPC로](/posts/ai-security-introduction-to-mpc/#영지식-증명에서-mpc로), 16번 글 [계산보다 검증을 싸게 하기](/posts/ai-security-introduction-to-snark/#계산보다-검증을-싸게-하기), [성질을 나눠서 확인하기](/posts/ai-security-introduction-to-snark/#7-성질을-나눠서-확인하기)

</details>

## 6. 모의시험

앞의 문제는 하나씩 떼어 연습하는 것이고, 여기서는 시험처럼 묶어서 쓴다. 0회는 "정의하라", "왜 그런가"를 한 줄로 묻는 개념쓰기이고, 1회와 2회는 조건을 주고 정의, 이유, 과정, 작은 숫자 계산을 섞어 묻는다. 1회와 2회는 큰 문제 네 개이고 문제마다 25점, 합해서 100점이다. 안 보고 끝까지 쓴 다음 답안을 펴서 채점하고, 틀린 소문항만 표시해 두었다가 다시 쓴다.

각 답안 끝에 같은 주제를 더 자세히 다룬 서술형 문제의 번호를 붙였다. 0회는 개념을 떠올리는 연습이라 해설에 근거와 예시까지 담았다. 1회와 2회는 시험에서 쓸 만한 길이로 답안을 줄였다.

### 모의시험 0회

마지막 수업에서 짚은 개념을 중심으로 열두 문제를 묶었다. 마지막 12번 (g)는 수업 후 추가자료에 나온 세 게이트 평가 연습이다. 네 문제씩 끊어 **질문만 보고** 답을 쓴다. "파라미터를 사용하여"라는 말이 있으면 기호의 뜻과 식을 함께 적는다. 답안을 펼친 뒤에는 정의에 필요한 **조건**과 그 조건이 필요한 **이유**까지 스스로 설명했는지 확인한다.

**문제 1. 영지식 증명의 정의**

- (a) 대화형 증명의 completeness와 soundness를 정의하라.
- (b) 검증자의 view란 무엇인가?
- (c) 시뮬레이터란 무엇이며 영지식 증명에 어떻게 쓰이는가?
- (d) 파라미터를 사용하여 zero-knowledge를 정의하라.
- (e) HVZK와 full ZK를 정의하고 차이를 쓰라.

<details><summary>모의시험 0회 문제 1 답안</summary>

**(a)** 언어 $L$, 공통 입력 $x$, 증명자 $P$, 다항시간 검증자 $V$에 대해

- Completeness: $x\in L$이면 $\Pr[\langle P,V\rangle(x)=\mathrm{accept}]=1$이다.
- Soundness: $x\notin L$이면 모든 $P^*$에 대해 $\Pr[\langle P^*,V\rangle(x)=\mathrm{accept}]\le\operatorname{negl}(\lambda)$다.

확률은 $V$와 증명자의 난수에 대한 것이다. $P^*$는 계산 능력에 제한이 없고 프로토콜을 어겨도 된다. 여기서는 강의의 완전성 1, 무시할 수 있는 건전성 오류를 기준으로 썼다. 2번 QR의 $1/2$은 **한 라운드**의 오류다. 독립적인 질문으로 $k$번 순차 반복해 모두 통과해야 수락하면 거짓 명제의 수락 확률은 최대 $2^{-k}$이다.

**(b)** 검증자가 프로토콜 동안 본 모든 것이다. 입력 $x$, 자신의 난수, 받은 메시지로 이루어진다. $P$와 $V$가 난수를 쓰므로 view는 값 하나가 아니라 확률분포다.

**(c)** 시뮬레이터 $\mathsf{Sim}$은 witness $w$ 없이 공개 입력 $x$와 보안 매개변수만으로 검증자의 view를 만들어 내는 확률적 다항시간(PPT) 알고리즘이다. 영지식임을 보이려면 효율적인 시뮬레이터를 제시하고, 그 출력이 실제 view와 구별되지 않음을 보인다. 검증자가 공개 정보만으로도 실제와 구별할 수 없는 기록을 만들 수 있다면 대화에서 비밀에 관한 추가 정보를 얻을 수 없다는 것이 직관이다.

**(d)** 정직한 $V$를 고정한 강의의 첫 정의(HVZK)에서는 PPT 시뮬레이터 $\mathsf{Sim}$ 하나가 존재해서 모든 $x\in L$에 대해

$$
\mathrm{view}_V(P,V)[x]\approx_c\mathsf{Sim}(x,1^\lambda)
$$

가 성립해야 한다. $\lambda$는 보안 매개변수이고, $\approx_c$는 어떤 PPT 구별자 $D$도 두 분포를 구별할 때 무시할 수 있는 이득밖에 얻지 못한다는 뜻이다. 영지식성은 $x\in L$인 경우에 요구한다. 거짓 명제의 수락 확률을 제한하는 역할은 건전성이 맡는다.

**완전성, 건전성, 영지식성**을 모두 만족하면 영지식 대화형 증명(Zero-Knowledge Interactive Proof)이라고 한다. 영지식성을 어느 검증자에 대해 보였는지에 따라 (e)의 두 정의가 갈린다.

**(e)**

- HVZK: $V$가 프로토콜을 그대로 따른다고 보고, PPT $\mathsf{Sim}$이 존재해서 모든 $x\in L$에 대해 $\mathrm{view}_V(P,V)[x]\approx_c\mathsf{Sim}(x,1^\lambda)$이다.
- Full ZK: 모든 PPT $V^*$에 대해 PPT $\mathsf{Sim}$이 존재해서 모든 $x\in L$에 대해 $\mathrm{view}_{V^*}(P,V^*)[x]\approx_c\mathsf{Sim}(x,1^\lambda)$이다.

차이는 검증자의 범위다. HVZK는 정직한 검증자에게만 보장하고, full ZK는 질문을 마음대로 고르는 악의적인 검증자에게도 보장한다. 실제로 원하는 것은 full ZK이고 HVZK는 그 첫 단계다.

더 자세한 답안: 3, 7, 8번 문제.

</details>

**문제 2. QR 프로토콜과 "안다"의 정의**

- (a) 파라미터를 사용하여 QR 프로토콜의 한 라운드를 쓰라.
- (b) $x$ 없이 QR의 대화 기록을 어떻게 시뮬레이션하는가? 실제 기록과 비교하라.
- (c) 시뮬레이터가 있는데도 soundness가 깨지지 않는 이유를 쓰라.
- (d) 프로토콜의 기록을 제삼자에게 보여 주면 증명이 되는가?
- (e) 검증자가 악의적이면 시뮬레이터를 어떻게 만드는가?
- (f) "$x$를 안다"는 것은 무슨 뜻인가? Proof of knowledge를 정의하라.

<details><summary>모의시험 0회 문제 2 답안</summary>

**(a)** 공통 입력은 $(N,y)$이고 증명자는 $y\equiv x^2\pmod N$인 $x\in\mathbb Z_N^*$를 안다.

1. $P$가 무작위 $r\in\mathbb Z_N^*$를 골라 $s=r^2$을 보낸다.
2. $V$는 $y,s\in\mathbb Z_N^*$인지 확인하고 균등한 무작위 비트 $b\in\{0,1\}$을 보낸다.
3. $P$가 $b=1$이면 $z=r$, $b=0$이면 $z=rx$를 보낸다.
4. $V$는 $z\in\mathbb Z_N^*$인지 확인하고 $z^2\equiv s y^{1-b}\pmod N$을 검사한다. 즉 $b=1$이면 $z^2\equiv s$, $b=0$이면 $z^2\equiv sy$다.

$b$의 0과 1을 서로 바꿔 정해도 되지만, 답안 안에서는 하나로 통일한다.

**(b)** $b$와 $z\in\mathbb Z_N^*$를 먼저 무작위로 고르고, $s$를 거꾸로 계산한다. $b=1$이면 $s=z^2$, $b=0$이면 $s=z^2y^{-1}$이다. 검증식이 항상 성립하고 $x$는 쓰지 않는다.

$s,b,z$는 확률변수이므로 같다는 것은 값이 아니라 분포가 같다는 뜻이다. 실제 기록에서도 $b$와 $z$는 서로 독립이고 균등하며 $s$는 둘로 정해진다. 그래서 두 분포가 정확히 같고, QR 프로토콜은 perfect HVZK다.

**(c)** 실제 대화에서는 $s$를 먼저 고정한 뒤 검증자가 $b$를 고른다. **거짓 입력**에서는 같은 $s$에 두 질문을 모두 통과하는 응답이 있을 수 없으므로 한 라운드의 수락 확률은 최대 $1/2$이다. 시뮬레이터는 **참인 입력**에서 $b,z$를 먼저 고르고 $s$를 역산해 기록을 만들 뿐이다.

**(d)** 되지 않는다. $x$를 몰라도 누구나 같은 분포의 기록을 만들 수 있기 때문이다. 확신을 얻는 것은 $s$를 받은 뒤에 자기가 $b$를 무작위로 고른 검증자뿐이다.

**(e)** $V^*$의 질문 $b$를 추측하고, 틀리면 되감는다.

1. $V^*$의 난수 테이프 $\rho$를 뽑아 고정하고 시작 상태를 저장한다.
2. 추측 비트 $b'$과 $z\in\mathbb Z_N^*$를 독립적으로 균등하게 뽑는다. (b)에서 $b$ 대신 $b'$을 써서 $s$를 계산하고 $V^*$에게 보내 실제 질문 $b$를 받는다.
3. $b=b'$이면 $(s,b,z,\rho)$를 출력한다. 다르면 $\rho$는 유지하고 시작 상태로 되감아 2부터 다시 한다.

$s$의 분포는 $b'$과 무관하므로 $V^*$는 추측에 맞춰 질문을 바꿀 수 없다. 한 번에 성공할 확률이 $1/2$이고 평균 두 번이면 끝난다.

**(f)** QR에서 공개 입력은 $u=(N,y)$이고, witness는 $w^2\equiv y\pmod N$을 만족하는 $w\in\mathbb Z_N^*$다. 증명자가 제곱근 $x$를 안다는 것은 **그 증명자로부터 유효한 제곱근을 효율적으로 추출할 수 있다**는 뜻이다. 이는 "그런 $w$가 존재한다"는 것보다 강한 주장이다.

**정의.** 관계 $R$에 대한 지식 증명(proof of knowledge)에서는 지식 추출기(knowledge extractor) $E$가 존재해서 모든 증명자 $P^*$와 공개 입력 $u$에 대해 다음이 성립한다. $P^*$의 수락 확률 $p$가 지식 오류(knowledge error) $\kappa$를 무시할 수 없는 차이로 넘으면 $E^{P^*}(u)$는 $R(u,w)=1$인 $w$를 기대 다항시간에 출력한다.

**왜 QR에서는 기준이 $1/2$인가?** 질문 하나를 미리 찍어도 절반은 통과할 수 있다. 따라서 **한 번 통과했다고 지식을 보인 것은 아니다.** QR 한 라운드에서는 거짓 명제를 받아들일 확률의 상한인 건전성 오류(soundness error)와 지식 오류가 모두 $1/2$이다.

**왜 그 기준을 넘으면 추출할 수 있는가?** 증명자의 난수 테이프를 고정해 보자. 두 질문 중 하나에만 답할 수 있으면 그 테이프에서 수락 확률은 최대 $1/2$이다. 두 질문에 모두 답할 수 있는 테이프의 비율을 $q_2$라 하면

$$
p=\frac12+\varepsilon\le (1-q_2)\frac12+q_2
\quad\Longrightarrow\quad q_2\ge 2\varepsilon.
$$

추출기 $E$는 $P^*$를 블랙박스로 실행하고, 첫 메시지 $s$를 보낸 직후의 상태로 되감아 같은 난수 테이프에서 두 질문을 각각 던진다. 두 응답이 모두 수락되면 $z_1^2\equiv s$, $z_0^2\equiv sy\pmod N$이다. 두 응답의 **첫 메시지가 같으므로** 두 식을 나누면 $s$가 소거된다. 따라서 $w=z_0z_1^{-1}\bmod N$에 대해 $w^2\equiv y\pmod N$을 얻는다. 독립적으로 테이프를 다시 뽑을 때 기대 시도 횟수는 $1/q_2\le 1/(2\varepsilon)$이다. 그래서 $\varepsilon$이 무시할 수 없을 만큼 크다는 조건이 필요하다.

더 자세한 답안: 9, 10, 11, 12번 문제.

</details>

**문제 3. SNARK와 argument**

- (a) SNARK란 무엇인가? 글자마다 뜻을 쓰라.
- (b) 산술회로를 정의하고, 증명할 내용을 $C(x,w)=0$으로 바꾸는 이유를 쓰라.
- (c) 파라미터를 사용하여 interactive argument를 정의하라.
- (d) Proof와 argument의 차이를 쓰라.
- (e) 일반적인 회로의 SNARK를 만드는 두 재료는 무엇인가?

<details><summary>모의시험 0회 문제 3 답안</summary>

**(a)** Succinct Non-interactive ARgument of Knowledge다.

- **Succinct:** 증명은 짧고 검증은 빠르다. 큰 회로를 직접 다시 계산하는 것보다 결과를 검증하는 비용이 훨씬 작을 수 있다. 강의의 strongly succinct 예에서는 $|\pi|=O(\log |C|)$이고 검증 시간은 $O(|x|+\log |C|)$이다. 공개 입력 $x$를 읽는 비용은 남는다.
- **Non-interactive:** 증명자가 $\pi$ 하나를 보내면 검증을 위해 더 대화할 필요가 없다. 강의의 구성은 공개 검증도 가능하다.
- **Argument:** 다항시간 증명자에 대해 건전성을 요구한다.
- **of Knowledge:** 수락 확률이 지식 오류를 무시할 수 없는 차이로 넘는 효율적인 증명자에게서 유효한 witness를 추출할 수 있다.

공개 명제가 참이라는 사실 외에 증명에서 추가 정보를 얻지 못하도록 영지식성까지 갖추면 zk-SNARK다.

**(b)** 유한체 $\mathbb F_p$ 위의 산술회로는 방향 비순환 그래프(DAG)다. 입력 노드에는 상수와 변수가, 내부 노드인 게이트에는 $+$, $-$, $\times$가 붙고, 마지막 게이트가 출력을 낸다. 다변수 다항식 하나와 그것을 계산하는 순서를 함께 나타내며, 크기 $|C|$는 게이트 수다.

SNARK는 특정 문제 하나가 아니라 회로로 표현한 일반적인 NP 관계를 다룬다. NP 증명에서 검증자가 하는 검사를 회로 $C$로 쓰면 모든 주장이 "$C(x,w)=0$인 $w$를 안다"는 한 모양이 된다. 여기서 $x$는 공개 입력, $w$는 비밀 witness다. 산술회로로 쓰면 다항식으로 다룰 수 있다.

**(c)** 언어 $L$과 관계 $R$, 보안 매개변수 $\lambda$에 대해 $(P,V)$가 interactive argument라는 것은 다음을 뜻한다. $V$는 PPT이고, 정직한 $P$도 witness $w$를 받으면 PPT다.

- Completeness: $(x,w)\in R$이면 $\Pr[\langle P(w),V\rangle(x,1^\lambda)=\mathrm{accept}]=1$이다.
- Computational soundness: 모든 **PPT** $P^*$와 모든 $x\notin L$에 대해 $\Pr[\langle P^*,V\rangle(x,1^\lambda)=\mathrm{accept}]\le\operatorname{negl}(\lambda)$다.

**(d)**

| | Proof | Argument |
| --- | --- | --- |
| 속이는 증명자 | 계산 능력에 제한 없음 | PPT만 |
| Soundness | 통계적 | 계산적 |
| 기대는 것 | 가정 없음 | 해시, 이산로그 같은 암호학적 가정 |
| 계산적 가정이 깨지면 | 통계적 오류 상한은 유지된다 | 그 가정에 의존한 건전성 증명을 더는 적용할 수 없다 |
| 예 | QR, GI 프로토콜 | Fiat-Shamir 증명, SNARK |

**(e)** Functional commitment scheme과 그에 맞는 interactive oracle proof(IOP)다. 앞의 것은 암호학적 도구이고 뒤의 것은 가정 없이 성립하는 정보이론적 도구다. 둘을 합치고 Fiat-Shamir를 적용하면 일반 회로의 SNARK가 된다.

더 자세한 답안: 16, 17, 28번 문제.

</details>

**문제 4. Commitment**

- (a) Commitment란 무엇인가? Binding과 hiding을 정의하라.
- (b) 해시 함수로 commitment를 만들고, binding과 hiding이 성립하는 이유를 쓰라.
- (c) Commit할 때 난수 $r$을 넣는 이유를 쓰라.
- (d) 파라미터를 사용하여 functional commitment를 정의하라.
- (e) 계수 전체를 해시하는 방식은 왜 succinct polynomial commitment에 부적합한가?

<details><summary>모의시험 0회 문제 4 답안</summary>

**(a)** 값을 먼저 봉투에 넣어 고정해 두고 나중에 열어 보이는 도구다. $\mathrm{commit}(m,r)\to\mathrm{com}$과 $\mathrm{verify}(m,\mathrm{com},r)\to$ accept/reject로 이루어진다.

- Binding: $m\ne m'$이면서 같은 $\mathrm{com}$에 대해 둘 다 통과하는 $(m,r)$, $(m',r')$을 만들 수 없다. 보낸 사람이 나중에 값을 바꿀 수 없다는 뜻이다.
- **Hiding:** 같은 길이의 두 후보 메시지 중 어느 쪽에 대한 $\mathrm{com}$인지 열기 전에 구별하기 어려워야 한다.

**(b)** $\mathrm{com}=H(m,r)$로 두고, 검증은 $\mathrm{com}=H(m,r)$인지 확인한다.

- Binding: 서로 다른 두 방법으로 열면 $H(m,r)=H(m',r')$인 충돌을 찾은 것이다. $H$가 충돌 저항성을 가지면 어렵다.
- Hiding: $r$이 무작위이고 충분히 길면, $H$를 random oracle로 볼 때 $H(m,r)$은 $m$을 드러내지 않는다.

이 binding은 다항시간 공격자에게만 성립한다. 그래서 이 binding을 근거로 건전성을 보인 프로토콜은 argument다.

**(c)** $m$의 후보가 적으면 $\mathrm{com}=H(m)$은 후보를 모두 해시해 비교하는 것만으로 $m$이 드러난다. 가위바위보라면 세 번이면 된다. $r$을 새로 뽑아 넣으면 같은 $m$이라도 commitment가 매번 달라지고 무작위로 보인다.

**(d)** 함수족 $\mathcal F=\{f:X\to Y\}$에 대한 functional commitment는 세 부분으로 이루어진다.

- $\mathrm{setup}(1^\lambda)\to gp$: 공개 매개변수를 만든다.
- $\mathrm{commit}(gp,f,r)\to\mathrm{com}_f$: $f\in\mathcal F$에 대한 commitment다. Binding은 필수이고 hiding은 선택이다.
- $\mathrm{eval}(P,V)$: $\mathrm{com}_f$와 $x\in X$, $y\in Y$에 대해 $P(gp,f,x,y,r)$이 짧은 증명 $\pi$를 만들고 $V(gp,\mathrm{com}_f,x,y,\pi)$가 accept 또는 reject한다.

$\mathrm{eval}$이 증명하는 것은 "$f(x)=y$이고, $f\in\mathcal F$이고, $\mathrm{commit}(gp,f,r)=\mathrm{com}_f$"다. 함수 전체를 여는 것이 아니라 물어본 점의 값만 보인다. $\mathcal F$가 차수 $d$ 이하 다항식 $\mathbb F_p^{(\le d)}[X]$이면 polynomial commitment다.

**(e)** $\mathrm{com}_f=H((f_0,\ldots,f_d),r)$로 계수 전체에 커밋하면 해시값 자체는 짧다. 하지만 이 커밋먼트를 직접 열어 $f(u)=v$를 확인하려면 계수 전체와 $r$을 보내야 한다. 검증자가 해시를 다시 계산하고 $f(u)$도 직접 구해야 하기 때문이다. 증명 크기와 검증 시간이 $d$에 비례한다. 강의의 목표는 계수를 전부 보내지 않고도 증명 크기와 검증 시간을 모두 $O(\log d)$ 수준으로 줄이는 것이다.

더 자세한 답안: 20번 문제. Functional commitment는 17번 글에 있다.

</details>

**문제 5. KZG**

- (a) 다항식이 0인지 무작위 한 점에서만 확인해도 되는 이유를 쓰라.
- (b) 파라미터를 사용하여 KZG의 setup과 commit을 쓰라.
- (c) 이산로그 문제를 정의하고, KZG에서 무엇을 지켜 주는지 쓰라.
- (d) KZG commitment가 binding인 이유를 쓰라.
- (e) $f(u)=v$를 어떻게 증명하는가? 증명자가 만드는 것과 검증할 식을 쓰라.
- (f) Pairing을 정의하고, KZG 검증에 왜 필요한지 쓰라.

<details><summary>모의시험 0회 문제 5 답안</summary>

**(a)** **영다항식은 모든 점에서 0이지만, 0이 아닌 차수 $d$ 이하의 다항식은 근이 최대 $d$개다.** 따라서 영다항식이 아닌 $f\in\mathbb F_p[X]$를 먼저 고정하고 $r$을 $\mathbb F_p$에서 균등하게 뽑으면

$$
\Pr_r[f(r)=0]\le \frac{d}{p}.
$$

$p$가 $d$보다 충분히 크면 틀린 주장이 우연히 통과할 확률이 작다. 이 상한은 영다항식이 아닌 $f$에 대한 것이다. $f(r)=0$을 관찰한 뒤 $f$가 영다항식일 확률을 뜻하지 않는다. **먼저 고정**하는 순서도 중요하다. $r$을 먼저 알려 주면 $f(X)=X-r$도 그 점에서 0이 된다.

다변수로 확장한 것이 **SZDL lemma**(Schwartz–Zippel–DeMillo–Lipton 보조정리)다. $d$를 전체 차수의 상한으로 두고 각 좌표를 독립·균등하게 뽑으면 같은 상한이 성립한다. 두 다항식 $f,g$가 같은지 검사할 때는 $f-g$에 적용한다.

**(b)** 위수가 소수 $p$인 군 $\mathbb G$의 생성원을 $G$라 한다.

- Setup: 무작위 $\tau\in\mathbb F_p$를 뽑아 $gp=(H_0=G,\ H_1=\tau G,\ \ldots,\ H_d=\tau^dG)$를 공개하고 $\tau$를 지운다.
- Commit: $f(X)=f_0+f_1X+\cdots+f_dX^d$에 대해 $\mathrm{com}_f=f_0H_0+\cdots+f_dH_d=f(\tau)G$다.

증명자는 $\tau$를 모르고 $gp$만으로 계산한다. 결과는 차수와 상관없이 타원곡선 위의 점 하나다.

**(c)** $G$와 $kG$가 주어졌을 때 $k$를 구하는 문제다. 큰 타원곡선 군에서는 효율적으로 풀 수 없다고 가정한다. KZG에서는 공개된 $\tau G$에서 $\tau$를 알아내지 못하게 한다. $\tau$를 알면 $f(\tau)=g(\tau)$인 다른 $g$를 만들어 binding을 깰 수 있다.

**(d)** $\tau$와 독립적으로 정한 서로 다른 두 다항식 $f,g$의 차수가 각각 $d$ 이하라고 하자. $f(\tau)G=g(\tau)G$이면 $\tau$가 $f-g$의 근이다. 근은 최대 $d$개이므로 균등한 $\tau$에서 두 commitment가 같을 확률은 $d/p$ 이하다. **이 계산은 직관이다.** 공개 매개변수 $gp$를 본 뒤 다항식을 고르는 경우까지 설명하려면 강의에서 제시한 $d$-SDH 가정이 필요하다.

**(e)** 다음 세 가지가 같은 말이라는 점을 쓴다.

$$
f(u)=v\iff (X-u)\mid f(X)-v\iff \exists\,q\in\mathbb F_p[X]:\ q(X)(X-u)=f(X)-v
$$

증명자는 몫 $q(X)=\dfrac{f(X)-v}{X-u}$를 계산해 $\pi=\mathrm{com}_q=q(\tau)G$를 보낸다. $q$가 $f(u)=v$의 witness 역할을 한다. 검증할 식은 위 항등식을 $X=\tau$에서 본 것이다.

$$
(\tau-u)\cdot\mathrm{com}_q=\mathrm{com}_f-v\cdot G
$$

$f(u)\ne v$이면 이런 다항식 $q$가 없다. 증명은 군 원소 하나다.

**(f)** Pairing은 $e(aG,bG)=e(G,G)^{ab}$와 $e(G,G)\ne 1$을 만족하는 효율적으로 계산 가능한 쌍선형 사상 $e:\mathbb G\times\mathbb G\to\mathbb G_T$다. (e)의 식은 숨겨진 두 값 $\tau-u$와 $q(\tau)$의 곱인데, 검증자는 $\tau$를 모르고 군 원소만으로는 덧셈과 공개 스칼라배만 할 수 있다. Pairing은 지수에서 곱셈을 한 번 할 수 있게 해 준다. 검증자는 다음을 확인한다.

$$
e(\mathrm{com}_q,\ H_1-uG)=e(\mathrm{com}_f-vG,\ G)
$$

좌변은 $e(G,G)^{q(\tau)(\tau-u)}$, 우변은 $e(G,G)^{f(\tau)-v}$다. 공개 매개변수에서 쓰는 것은 $G$와 $H_1=\tau G$뿐이고, pairing을 두 번 쓰므로 검증 시간이 $d$와 무관하다.

더 자세한 답안: 21, 23, 24번 문제.

</details>

**문제 6. Fiat-Shamir와 IOP**

- (a) Public-coin 프로토콜이란 무엇인가?
- (b) Fiat-Shamir 변환을 다항식 동일성 검사를 예로 들어 설명하라.
- (c) Oracle이란 무엇인가?
- (d) IOP란 무엇인가? 보통의 대화형 증명과 무엇이 다른가?
- (e) 공개 집합 $X$가 비밀 집합 $W$에 포함됨을 증명하는 Poly-IOP를 쓰라.
- (f) IOP를 실제 증명으로 바꿀 때 oracle과 질의는 각각 무엇이 되는가?

<details><summary>모의시험 0회 문제 6 답안</summary>

**(a)** 검증자의 난수가 모두 공개되는 프로토콜이다. 검증자가 보내는 메시지는 무작위 비트뿐이다.

**(b)** Public-coin 대화형 프로토콜을 비대화형으로 바꾸는 방법이다. 검증자가 보내는 메시지는 공개 난수뿐이므로, 증명자가 암호학적 해시 함수 $H$로 그 난수를 직접 계산한다. 증명자가 값을 마음대로 고르지 못하는 이유는 입력과 앞서 보낸 메시지가 해시에 들어가기 때문이다.

$\mathrm{com}_f,\mathrm{com}_g$가 공개되어 있고 $f=g$를 증명할 때는 다음과 같다.

1. 증명자가 $r=H(\mathrm{com}_f,\mathrm{com}_g)$를 계산한다.
2. $y=f(r)$, $y'=g(r)$과 두 평가 증명 $\pi_f,\pi_g$를 한 번에 보낸다.
3. 검증자는 같은 해시로 $r$을 다시 계산하고, 두 평가 증명이 유효한지와 $y=y'$인지 확인한다.

메시지가 하나이고 누구나 검증할 수 있다. 해시는 random oracle로 보고 분석한다.

**(c)** 함수 $f$에 대한 oracle은 점 $u$를 주면 $f(u)$를 돌려주는 블랙박스다. 모든 답은 미리 고정된 $f$ 하나와 일치한다. 검증자는 함수의 표현 전체를 전달받지 않고 필요한 점에만 질의한다.

**(d)** Interactive Oracle Proof, 곧 대화형 증명에 oracle을 더한 것이다. 보통의 대화형 증명에서는 증명자가 보낸 메시지를 검증자가 전부 읽는다. 강의의 public-coin IOP에서는 증명자가 함수 $f_1,\ldots,f_t\in\mathcal F$를 oracle로 보내고, 검증자는 그 사이에 난수 $r_1,\ldots,r_{t-1}$을 보낸 뒤 몇 개의 점에서만 값을 물어 accept 여부를 정한다. 검증자의 메시지가 난수뿐이라 public-coin이고, Fiat-Shamir를 적용할 수 있다.

**(e)** 집합의 원소를 근으로 하는 다항식을 쓴다.

$$
f(Z)=\prod_{w\in W}(Z-w),\qquad g(Z)=\prod_{x\in X}(Z-x)
$$

$X\subseteq W$는 $g$가 $f$를 나눈다는 것과 같다.

1. 증명자가 $q=f/g$를 계산해 $f$와 $q$의 oracle을 보낸다.
2. 검증자가 무작위 $r\in\mathbb F_p$를 고르고 $f(r)$, $q(r)$을 묻는다.
3. $g(r)$은 공개된 $X$로 직접 계산하고, $f(r)=g(r)\,q(r)$이면 accept한다.

$f,q$를 먼저 고정한다는 점이 중요하다. $f,g,q$의 차수가 각각 $d$ 이하이고 $f\ne gq$이면 차이 다항식 $f-gq$는 0이 아니고 차수가 최대 $2d$다. 따라서 Schwartz–Zippel 보조정리에 의해 잘못 통과할 확률은 최대 $2d/p$다. $g\mid f$를 집합 포함으로 읽으려면 $f,g$가 위의 집합 다항식이라는 전제도 필요하다.

**(f)** "$f$의 oracle을 보낸다"는 $\mathrm{com}_f$를 보내는 것이 되고, "$u$에서 묻는다"는 증명자가 $f(u)$와 평가 증명을 보내는 것이 된다. 검증자는 평가 증명을 확인한다. 같은 commitment와 같은 점에서 서로 다른 두 값을 유효하게 열지 못하게 하는 것이 evaluation binding이다. 지식 건전성을 보일 때는 다항식의 추출 성질도 따로 쓴다.

더 자세한 답안: 21, 26, 28, 29번 문제.

</details>

**문제 7. ZeroTest, ProdCheck, 순열 검사**

- (a) 원시 $k$차 단위근을 정의하고, 이것을 쓰는 이유를 쓰라.
- (b) ZeroTest의 목표와 프로토콜을 쓰라.
- (c) ZeroTest의 soundness를 보이라.
- (d) ProdCheck의 목표와 누적곱 다항식 $t$를 정의하라.
- (e) $t$의 두 조건을 쓰고 전체 곱이 1임을 보이라.
- (f) $\prod_{a\in\Omega}f(a)/g(a)=1$은 어떻게 검사하는가?
- (g) Permutation check의 목표를 쓰고, ProdCheck로 바꾸는 방법을 쓰라.

<details><summary>모의시험 0회 문제 7 답안</summary>

**(a)** $\omega\in\mathbb F_p$가 원시 $k$차 단위근이라는 것은 $\omega^k=1$이고 $0<i<k$인 모든 $i$에서 $\omega^i\ne1$이라는 뜻이다. $\Omega=\{1,\omega,\ldots,\omega^{k-1}\}$은 크기 $k$인 곱셈 부분군이고, $k\mid p-1$일 때 이런 $\omega$가 있다.

$\Omega$의 소멸다항식은 $Z_\Omega(X)=X^k-1$이다. 검증자는 $k$개 인수를 직접 곱할 필요 없이 반복 제곱으로 $r^k-1$을 구하므로 $O(\log k)$번의 연산이면 된다. 또 $\omega$를 곱하면 다음 점으로 이동하고 마지막에는 처음으로 돌아온다. 이 구조 덕분에 (e)에서 누적곱의 관계를 식 하나로 쓸 수 있다. 보간과 다항식 연산에는 NTT를 쓸 수 있다.

**(b)** 목표는 $f\in\mathbb F_p^{(\le d)}[X]$가 $\Omega$의 모든 점에서 0임을 증명하는 것이다. 이것은 $Z_\Omega(X)=X^k-1$이 $f$를 나눈다는 것과 같다.

1. 증명자가 $q(X)=f(X)/(X^k-1)$을 계산해 $q$의 oracle을 먼저 보낸다. 여기서는 $\deg f,\deg q\le d$, $k\le d$를 전제로 한다.
2. 검증자가 무작위 $r\in\mathbb F_p$를 고르고 $f(r)$, $q(r)$을 묻는다.
3. $f(r)=q(r)(r^k-1)$이면 accept한다.

**(c)** $f$가 $\Omega$의 한 점에서라도 0이 아니면 $X^k-1$이 $f$를 나누지 않는다. 그러면 차수 $d$ 이하인 어떤 $q$에 대해서도 $f(X)-q(X)(X^k-1)$은 0이 아닌 다항식이고 차수는 $d+k$ 이하다. $q$가 고정된 뒤 $r$을 뽑으므로 Schwartz-Zippel에 의해

$$
\Pr[\text{통과}]\le\frac{d+k}{p}\le\frac{2d}{p}
$$

이다. 마지막 부등식은 $k\le d$일 때다.

**(d)** 목표는 $\prod_{a\in\Omega}f(a)=1$을 증명하는 것이다. $t$는 $\Omega$ 위에서 앞에서부터의 누적곱을 담는 다항식이다.

$$
t(1)=f(1),\qquad t(\omega^s)=\prod_{i=0}^{s}f(\omega^i)\quad(s=1,\ldots,k-1)
$$

그러면 $t(\omega^{k-1})$이 전체 곱이다.

**(e)** 두 조건은 다음과 같다.

1. $t(\omega^{k-1})=1$
2. 모든 $x\in\Omega$에서 $t(\omega x)-t(x)f(\omega x)=0$

이 두 조건을 만족하는 $t$가 하나라도 있으면 $\prod_{a\in\Omega}f(a)=1$이다. 조건 2에 $x=\omega^{k-1}$을 넣으면 $\omega x=1$이므로 $t(1)=t(\omega^{k-1})f(1)=f(1)$이다. 여기서 조건 1을 썼다. 이어서 $x=1,\omega,\ldots$를 차례로 넣으면 $t(\omega^s)=\prod_{i=0}^{s}f(\omega^i)$이고, $s=k-1$에서 $\prod_{a\in\Omega}f(a)=t(\omega^{k-1})=1$이다. 조건 1은 값 하나를 물어 확인하고, 조건 2는 ZeroTest로 확인한다. 경계 조건을 빼면 $t\equiv0$이 어떤 $f$에 대해서도 순환식을 만족하므로 전체 곱이 1인지 알 수 없다.

**(f)** 모든 $a\in\Omega$에서 $g(a)\ne0$이라고 하고, $t$에 $f/g$의 누적곱을 담는다. $t(\omega x)=t(x)\,f(\omega x)/g(\omega x)$의 양변에 $g(\omega x)$를 곱해 나눗셈을 없앤다. 검사할 조건은 $t(\omega^{k-1})=1$과, 모든 $x\in\Omega$에서 $t(\omega x)g(\omega x)-t(x)f(\omega x)=0$이다. 뒤의 것은 다시 ZeroTest다.

**(g)** 목표는 $(f(1),f(\omega),\ldots,f(\omega^{k-1}))$이 $(g(1),g(\omega),\ldots,g(\omega^{k-1}))$의 순서만 바꾼 것임을 증명하는 것이다. 중복까지 세는 multiset으로서 같다는 뜻이다. 값들을 근으로 하는 다항식을 만든다.

$$
\hat f(X)=\prod_{a\in\Omega}(X-f(a)),\qquad \hat g(X)=\prod_{a\in\Omega}(X-g(a))
$$

인수분해가 유일하므로 $\hat f=\hat g$와 두 벡터가 서로 순열이라는 주장은 동치다. $f,g$를 먼저 고정한 뒤 검증자가 무작위 $r$을 뽑아 $\hat f(r)=\hat g(r)$를 검사한다. **모든 $a\in\Omega$에서 $r\ne g(a)$일 때** 다음과 같이 비율의 ProdCheck로 바꾼다. 누적곱과 몫을 고정한 뒤에는 ZeroTest용 평가점을 새로 뽑는다.

$$
\frac{\hat f(r)}{\hat g(r)}=\prod_{a\in\Omega}\frac{r-f(a)}{r-g(a)}=1
$$

**왜 ProdCheck까지 하는가?** 무작위 점 $r$ 하나만 정해도 $\hat f(r)$을 직접 계산하려면 여전히 $f(a)$를 $k$개 모두 읽어야 한다. ProdCheck를 쓰면 누적곱 계산은 증명자가 맡고, 검증자는 마지막 값과 누적곱이 이어지는 규칙만 확인하면 된다.

더 자세한 답안: 30, 31, 32, 34, 36번 문제.

</details>

**문제 8. Plonk**

- (a) Prescribed permutation check와 일반 permutation check의 차이는 무엇인가?
- (b) 왜 쌍을 비교하는가? 이를 다항식으로 나타내라.
- (c) Computation trace란 무엇인가? 파라미터를 사용하여 trace 다항식 $T$를 정의하라.
- (d) $T$가 올바른 trace임을 보이려면 무엇을 검증해야 하는가?
- (e) Gate identity를 쓰고 설명하라.
- (f) 배선이 올바르다는 것을 어떻게 검사하는가?

<details><summary>모의시험 0회 문제 8 답안</summary>

**(a)** 전단사 $W:\Omega\to\Omega$가 주어졌을 때, 모든 $y\in\Omega$에서 $f(y)=g(W(y))$임을 증명하는 것이다. Permutation check는 어떤 순열이든 하나 있으면 되지만, 여기서는 어느 자리가 어느 자리로 가는지를 $W$로 고정한다. Plonk에서는 회로의 연결 관계를 $W$로 지정한다.

**(b)** 값만 비교하면 어느 자리의 값인지 알 수 없다. 자리를 값 옆에 붙여 $(W(a),f(a))_{a\in\Omega}$와 $(a,g(a))_{a\in\Omega}$를 비교한다. 두 목록이 서로 순열이면, 첫 좌표가 $W(y)$인 오른쪽 쌍은 $(W(y),g(W(y)))$ 하나뿐이므로 모든 $y$에서 $f(y)=g(W(y))$다.

쌍 $(u,v)$는 변수를 하나 더 써서 일차식 $X-Y\cdot u-v$로 나타낸다.

$$
\hat f(X,Y)=\prod_{a\in\Omega}(X-Y\cdot W(a)-f(a)),\qquad \hat g(X,Y)=\prod_{a\in\Omega}(X-Y\cdot a-g(a))
$$

$\mathbb F_p[X,Y]$에서도 인수분해가 유일하므로 $\hat f=\hat g$이면 쌍들의 목록이 서로 순열이다. $f,g,W$를 먼저 고정하고 무작위 $(r,s)$에서 두 곱을 비교한다. 쌍들의 목록이 다르면 $\hat f-\hat g$는 전체 차수가 $|\Omega|$ 이하인 영이 아닌 다항식이다. 따라서 이 비교에서 우연히 두 값이 같을 확률은 SZDL 보조정리에 의해 $|\Omega|/p$ 이하다. 모든 $a\in\Omega$에서 $r-sa-g(a)\ne0$이면 비율의 ProdCheck를 쓸 수 있다.

**(c)** 회로의 모든 게이트에 대해 왼쪽 입력, 오른쪽 입력, 출력을 적고 입력값까지 적은 표다. 게이트의 중간값도 모두 들어가는, 계산 전체의 기록이다.

게이트 수를 $|C|$, 입력 수를 $|I|=|I_x|+|I_w|$라 하고 $d=3|C|+|I|$로 둔다. $\omega$는 원시 $d$차 단위근이고 $\Omega=\{1,\omega,\ldots,\omega^{d-1}\}$이다. $T\in\mathbb F_p^{(\le d)}[X]$는 다음 값을 보간한 다항식이다.

- 입력: $T(\omega^{-j})=$ 입력 $j$ $(j=1,\ldots,|I|)$
- 게이트 $l$ $(l=0,\ldots,|C|-1)$: $T(\omega^{3l})=$ 왼쪽 입력, $T(\omega^{3l+1})=$ 오른쪽 입력, $T(\omega^{3l+2})=$ 출력

$d$개 점을 보간하면 차수 $d-1$ 이하인 $T$가 유일하게 정해진다. 위의 $\le d$는 강의에서 허용한 차수 한계다. NTT를 쓰면 계수는 $O(d\log d)$ 시간에 구한다.

**(d)** 네 가지다.

1. $T$가 올바른 공개 입력을 담고 있다. 공개 입력을 보간한 $v(X)$에 대해, 공개 입력 자리에서 $T-v$가 0인지 ZeroTest한다. 비밀 입력은 여기서 검사하지 않는다.
2. 모든 게이트가 올바르게 계산되었다. **게이트 시작점** $\Omega_{\rm gates}$에서만 gate identity를 ZeroTest한다.
3. 배선이 올바르다. Prescribed permutation check를 쓴다.
4. 마지막 게이트의 출력이 맞다. $C(x,w)=0$이면 $T(\omega^{3|C|-1})=0$인지 한 점에서 확인한다. 공개 출력이 $y$이면 같은 위치를 $y$와 비교한다.

예를 들어 한 게이트의 출력을 다음 게이트가 다른 값으로 읽어도 두 게이트의 계산식은 각각 맞을 수 있다. 그래서 게이트 계산과 배선을 따로 검사한다. 비밀 입력은 값을 공개해 대조하는 대신, 그 값이 모든 제약을 만족하는 계산에 일관되게 쓰였는지 확인한다.

**(e)** 게이트 종류를 담는 selector 다항식 $S$를 쓴다. 게이트 $l$이 덧셈이면 $S(\omega^{3l})=1$, 곱셈이면 $0$이다. 각 게이트의 첫 자리를 모은 $\Omega_{\mathrm{gates}}=\{1,\omega^3,\ldots,\omega^{3(|C|-1)}\}$의 모든 $y$에서 다음이 성립해야 한다.

$$
S(y)\,[T(y)+T(\omega y)]+(1-S(y))\,T(y)\,T(\omega y)=T(\omega^2y)
$$

$T(y)$, $T(\omega y)$, $T(\omega^2y)$는 같은 게이트의 왼쪽 입력, 오른쪽 입력, 출력이다. $S(y)=1$이면 더한 값이, $S(y)=0$이면 곱한 값이 출력과 같다는 식이 된다. $S$는 회로에만 의존하므로 setup에서 만든다.

**(f)** 같은 선의 값은 trace의 여러 자리에 나타나고 모두 같아야 한다. 같아야 하는 자리끼리 묶어 한 칸씩 돌리는 순열 $W:\Omega\to\Omega$를 만든다. 다른 자리와 연결되지 않은 자리는 $W(y)=y$다. 모든 $y\in\Omega$에서 $T(y)=T(W(y))$이면 한 묶음 안의 값이 차례로 같으므로 모두 같고, 배선 제약이 전부 성립한다. 이것은 $f=g=T$인 prescribed permutation check다. $W$도 회로에만 의존하므로 setup에서 만든다.

이 검사가 없으면 증명자가 같은 선에 게이트마다 다른 값을 쓸 수 있다.

더 자세한 답안: 38, 40, 41, 42, 44번 문제. 38번은 $X,Y$ 대신 $Y,Z$로 적었다.

</details>

**문제 9. MPC와 준정직 공격자**

- (a) MPC의 안전성을 어떻게 정의하는가? 위반 목록만으로는 왜 부족한가?
- (b) 이상 세계에서 저절로 성립하는 성질을 쓰라.
- (c) Semi-honest 공격자를 정의하라.
- (d) 참여자의 view를 정의하라.
- (e) MPC 시뮬레이터의 입력과 출력, 그 의미를 쓰라.
- (f) 파라미터를 사용하여 semi-honest 안전성을 정의하라.
- (g) 정의에 정직한 참여자의 출력까지 넣는 이유를 쓰라.

<details><summary>모의시험 0회 문제 9 답안</summary>

**(a)** 목록은 길고 틀리기 쉬우며, 언제 다 적었는지 알 수 없다. 대신 정의부터 안전한 이상 세계를 정해 두고, 실제 프로토콜이 그만큼 안전할 것을 요구한다. 이상 세계에서는 모두가 입력을 믿을 수 있는 제삼자 $T$에게 보내고 $T$가 $\mathcal F(x_1,\ldots,x_n)$을 계산해 돌려준다. 실제 세계에서 공격자가 얻는 것을 이상 세계에서도 만들 수 있음을 보이는 것이므로, 시뮬레이터를 제시하면 된다.

**(b)**

- Privacy: 공격자가 받는 것은 $\mathcal F$의 출력뿐이다.
- Correctness: 정직한 참여자의 출력이 서로 맞고 올바르다.
- Input independence: 공격자는 정직한 참여자의 입력을 보지 못한 채 자기 입력을 정한다.

**(c)** 프로토콜은 그대로 따르지만, 받은 메시지에서 다항시간에 알아낼 수 있는 것은 최대한 알아내려는 공격자다. Passive 또는 honest-but-curious라고도 한다.

**(d)** 참여자의 비밀 입력, random tape, 받은 모든 메시지다. 공격자의 view는 부패한 참여자들의 view를 합친 것이다.

**(e)** 준정직 모델에서 시뮬레이터는 부패한 참여자들의 입력과 허용된 출력만 받아 실제 view와 계산적으로 구별되지 않는 view를 만드는 다항시간 알고리즘이다. 예를 들어 합만 공개하는 프로토콜에서는 자기 입력과 합으로 나머지 사람들의 입력을 합한 값까지 알 수 있다. 그 사실은 이미 허용된 정보다. 시뮬레이션은 실제 메시지를 봐도 그 이상을 효율적으로 알아내지 못한다는 것을 보인다.

**(f)** 프로토콜 $\pi$, functionality $\mathcal F$, 보안 매개변수 $\kappa$, 부패한 참여자의 집합 $C$에 대해

- $\mathsf{Real}_\pi(\kappa,C;x_1,\ldots,x_n)$: $\pi$를 정직하게 실행하고 $(\{V_i\mid i\in C\},\ (y_1,\ldots,y_n))$을 출력한다. $V_i$와 $y_i$는 $P_i$의 view와 출력이다.
- $\mathsf{Ideal}_{\mathcal F,\mathsf{Sim}}(\kappa,C;x_1,\ldots,x_n)$: $(y_1,\ldots,y_n)\leftarrow\mathcal F(x_1,\ldots,x_n)$을 계산하고 $(\mathsf{Sim}(C,\{(x_i,y_i)\mid i\in C\}),\ (y_1,\ldots,y_n))$을 출력한다.

확률적 다항시간(PPT) 시뮬레이터 $\mathsf{Sim}$이 존재해서 모든 $C$와 모든 입력에 대해 $\mathsf{Real}_\pi\approx\mathsf{Ideal}_{\mathcal F,\mathsf{Sim}}$이면, $\pi$는 semi-honest 공격자에 대해 $\mathcal F$를 안전하게 실현한다.

**(g)** $C=\varnothing$일 때도 출력 벡터의 분포를 비교하므로 정확성을 확인할 수 있다. 예를 들어 모두가 항상 0을 출력하면 합이 0이 아닌 입력에서 secure sum과 구별된다. 또 $\mathcal F$가 확률적이면 view와 출력 사이의 관계도 맞아야 한다. $P_1$만 받아야 할 균등 비트가 $P_2$에게도 전달되면, $P_2$가 받은 비트와 $P_1$의 출력이 실제 세계에서는 항상 같고 이상 세계에서는 확률 $1/2$로만 같다. 이를 잡아내려면 결합분포를 비교해야 한다.

더 자세한 답안: 46, 47, 48번 문제.

</details>

**문제 10. MPC와 악의적 공격자**

- (a) Malicious 공격자를 정의하고, 정의를 새로 해야 하는 두 가지 이유를 쓰라.
- (b) 악의적인 참여자의 입력이 "잘 정의되지 않는다"는 말은 무슨 뜻인가?
- (c) Secure sum에서 $P_2$가 $a$를 받고 $b$를 보낸 예로 input extraction을 설명하라.
- (d) 시뮬레이터는 공격자의 메시지를 어떻게 볼 수 있는가?
- (e) 파라미터를 사용하여 malicious 안전성을 정의하라.
- (f) 부패한 참여자의 출력은 왜 비교하지 않는가?

<details><summary>모의시험 0회 문제 10 답안</summary>

**(a)** 부패한 참여자가 프로토콜을 마음대로 어길 수 있는 공격자다. Active 공격자라고도 한다. 새로 생기는 문제는 둘이다. 공격자가 정직한 참여자의 출력을 바꿀 수 있고, 부패한 참여자의 입력이 무엇인지 정해져 있지 않다.

**(b)** 악의적인 참여자는 받은 입력 $x_i$를 쓰지 않고 아무 메시지나 보낼 수 있다. 그래서 실제 세계에서 "이 참여자의 입력"이라고 부를 값이 없고, 이상 세계에서 $T$에게 무엇을 내야 하는지도 바로 알 수 없다.

**(c)** 시뮬레이터가 공격자의 행동을 보고, 그 행동을 설명하는 유효 입력을 뽑아 $T$에게 내는 것이다. Secure sum에서 $P_2$는 원래 $a=x_1+r$을 받아 $a+x_2$를 보낸다. $b$를 보냈다면 $x_2'=(b-a)\bmod M$을 입력으로 넣은 것과 같으므로, 시뮬레이터는 이 값을 $T$에게 낸다. $P_2$가 $x_2+1000$을 더했더라도 입력을 그렇게 고른 것일 뿐 위반이 아니다. MPC는 참여자가 진짜 입력을 쓰는 것까지 보장하지 않는다. 이 예는 부패한 $P_2$의 행동만 설명한다. 다른 참여자가 부패한 경우까지 안전하다는 결론은 나오지 않는다.

**(d)** 공격자 $\mathcal A$를 안에서 실행하면서 정직한 참여자 역할을 맡는다. 그러면 $\mathcal A$가 보내는 메시지가 모두 시뮬레이터에게 온다. Secure sum에서는 균등한 $a$를 $\mathcal A$에게 주고, $P_3$ 역할로 $b$를 받아 $x_2'=(b-a)\bmod M$를 $T$에 낸 다음, 돌려받은 합 $y$를 $P_1$의 발표값으로 $\mathcal A$에게 준다.

**(e)** $\operatorname{corrupt}(\mathcal A)$를 $\mathcal A$가 부패시킨 참여자의 집합이라 한다.

- $\mathsf{Real}_{\pi,\mathcal A}(\kappa;\{x_i\mid i\notin\operatorname{corrupt}(\mathcal A)\})$: 정직한 참여자는 $\pi$를 따르고 부패한 참여자의 메시지는 $\mathcal A$가 정한다. $(\{V_i\mid i\in\operatorname{corrupt}(\mathcal A)\},\ \{y_i\mid i\notin\operatorname{corrupt}(\mathcal A)\})$를 출력한다.
- $\mathsf{Ideal}_{\mathcal F,\mathsf{Sim}}(\kappa;\{x_i\mid i\notin\operatorname{corrupt}(\mathcal A)\})$: $\mathsf{Sim}$이 부패한 참여자의 입력을 먼저 낸다. $\mathcal F$를 계산해 부패한 참여자의 출력을 $\mathsf{Sim}$에게 주고, $\mathsf{Sim}$의 최종 출력을 $V^*$라 한다. $(V^*,\ \{y_i\mid i\notin\operatorname{corrupt}(\mathsf{Sim})\})$을 출력한다.

모든 PPT 공격자 $\mathcal A$에 대해 $\operatorname{corrupt}(\mathcal A)=\operatorname{corrupt}(\mathsf{Sim})$인 PPT 시뮬레이터 $\mathsf{Sim}$이 존재해서, 정직한 참여자의 모든 입력에 대해 $\mathsf{Real}_{\pi,\mathcal A}\approx\mathsf{Ideal}_{\mathcal F,\mathsf{Sim}}$이면 $\pi$는 malicious 공격자에 대해 $\mathcal F$를 안전하게 실현한다.

두 세계에서 **공격자의 view와 정직한 참여자의 출력이 이루는 결합분포**를 비교한다. 시뮬레이터는 이상 기능에 입력을 내기 전의 내부 상태를 보관했다가, 결과를 받은 뒤 같은 실행을 이어서 view를 완성한다.

**(f)** 악의적인 참여자는 무엇이든 출력할 수 있어서 그 출력에 대해 보장할 수 있는 것이 없다. 공격자가 알아낸 것은 이미 view에 들어 있으므로, 공격자의 view와 정직한 참여자들의 출력으로 이루어진 **결합분포**를 비교한다.

더 자세한 답안: 52, 53, 54번 문제.

</details>

**문제 11. Oblivious Transfer**

- (a) 파라미터를 사용하여 1-out-of-2 OT를 정의하라.
- (b) 공개키 암호로 OT를 만드는 방법을 쓰라.
- (c) (b)의 프로토콜은 semi-honest 공격자에 대해 왜 안전한가?
- (d) (b)의 프로토콜은 악의적인 수신자에 대해서도 안전한가?

<details><summary>모의시험 0회 문제 11 답안</summary>

**(a)** 송신자 $S$는 $x_0,x_1\in\{0,1\}^n$을, 수신자 $R$은 선택 비트 $b\in\{0,1\}$을 갖는다. Functionality $\mathcal F_{\mathsf{OT}}$는 $R$에게 $x_b$를, $S$에게 $\bot$을 준다. $R$은 $b,x_b$로부터 알 수 있는 것 외에 $x_{1-b}$에 관한 추가 정보를 얻지 못하고, $S$는 $b$에 관한 정보를 얻지 못한다. 1-out-of-2 OT는 $\mathcal F_{\mathsf{OT}}$를 안전하게 구현하는 프로토콜이다.

**(b)** 비밀키를 모른 채 공개키를 샘플링할 수 있고, 송신자가 그 키와 정상 생성한 공개키를 효율적으로 구별할 수 없는 공개키 암호를 쓴다.

1. $R$이 키 쌍 $(sk,pk)$를 만들고 무작위 공개키 $pk'$을 뽑는다. $b=0$이면 $(pk,pk')$, $b=1$이면 $(pk',pk)$을 보낸다.
2. $S$가 받은 것을 $(pk_0,pk_1)$이라 하고 $e_0=\mathsf{Enc}_{pk_0}(x_0)$, $e_1=\mathsf{Enc}_{pk_1}(x_1)$을 보낸다.
3. $R$이 $sk$로 $e_b$를 복호화해 $x_b$를 얻는다.

**(c)** 부패한 쪽이 자기 입력과 허용된 출력만 알면, 그쪽이 보는 메시지와 난수를 실제와 구별되지 않게 시뮬레이션할 수 있기 때문이다.

- **송신자 $S$가 부패한 경우.** $S$가 받는 메시지는 공개키 두 개뿐이다. $\mathsf{Sim}_S$는 선택 비트 $b$를 모르므로 무작위 공개키 두 개를 준다. 정상 생성한 공개키와 무작위로 뽑은 공개키를 효율적으로 구별할 수 없다는 가정 덕분에 $S$는 어느 쪽이 선택된 키인지 알아낼 수 없다.
- **수신자 $R$이 부패한 경우.** $\mathsf{Sim}_R(b,x_b)$는 실제 절차대로 $(sk,pk)$와 $pk'$를 뽑고 $e_b=\mathsf{Enc}_{pk}(x_b)$를 만든다. 모르는 $x_{1-b}$는 같은 길이의 $0^n$으로 바꿔 $e_{1-b}=\mathsf{Enc}_{pk'}(0^n)$을 만든다.

**왜 수신자의 난수 테이프(random tape)까지 따지는가?** $R$의 view에는 $pk'$를 뽑은 난수도 들어간다. 이 난수를 보아도 비밀키를 알아낼 수 없고, $x_{1-b}$와 $0^n$ 중 어느 쪽을 암호화했는지 효율적으로 구별할 수 없어야 한다. 키 쌍을 한 번 더 생성한 뒤 비밀키만 지우면 남아 있는 난수로 키 생성 과정을 그대로 재현할 수 있어 이 조건을 만족하지 못한다.

**(d)** 안전하지 않다. 악의적인 $R$은 $pk'$도 비밀키와 함께 만들어 두 쌍 $(sk_0,pk_0)$, $(sk_1,pk_1)$을 갖고 $(pk_0,pk_1)$을 보낼 수 있다. $S$는 차이를 알 수 없고, $R$은 두 암호문을 모두 열어 $x_0,x_1$을 다 얻는다. 이상 세계에서는 하나만 받으므로 있을 수 없는 일이다.

더 자세한 답안: 55, 56번 문제.

</details>

**문제 12. Garbled Circuit**

- (a) Wire label과 active label을 정의하라.
- (b) Garbled table이란 무엇인가? AND 게이트를 예로 쓰라.
- (c) 평가자는 중간 선의 값을 아는가? 이유와 함께 쓰라.
- (d) Point-and-permute란 무엇인가? 쓰지 않으면 어떻게 되는가?
- (e) 파라미터를 사용하여 레이블과 garbled table의 항목을 식으로 쓰라.
- (f) 게이트가 셋인 회로 $v_4=v_0\land v_1$, $v_5=v_2\lor v_3$, $v_6=v_4\land v_5$를 garble하고 평가하는 과정을 설명하라. 생성자의 입력은 $(v_0,v_2)=(1,0)$, 평가자의 입력은 $(v_1,v_3)=(0,1)$이다.
- (g) <span id="mock-0-12-g">14주차 추가자료 연습문제.</span> (f)의 회로에서 레이블과 표는 그대로 두고 입력을 $x=(x_0,x_2)=(0,1)$, $y=(y_1,y_3)=(1,0)$으로 바꾼다. 선 $i$의 레이블은 $w_i^v=(k_i^v,v\oplus\lambda_i)$이고 $(\lambda_0,\ldots,\lambda_6)=(1,0,0,1,1,0,1)$이다. 이 입력으로 한 번 평가할 때 다음을 구하라.
    1. $P_2$가 선 0~3에서 갖는 레이블은 무엇인가? 게이트 0, 1, 2에서 각각 어느 포인터 쌍을 읽는가?
    2. 선 4, 5, 6에서 얻는 레이블은 무엇이며, 최종 출력은 얼마인가?
    3. $P_2$는 출력에서 $x$에 대해 무엇을 알 수 있는가?

<details><summary>모의시험 0회 문제 12 답안</summary>

**(a)** 생성자 $P_1$이 선 $w_i$마다 값 0과 1에 하나씩 대응시킨 두 키 $k_i^0,k_i^1$이 wire label이다. 이번 실행에서 그 선이 실제로 갖는 값에 대응하는 것이 active label이고 다른 하나가 inactive label이다. 평가자 $P_2$가 받거나 계산하는 것은 선마다 active label 하나다. (e)의 구체적인 구현에서는 키에 포인터 비트도 붙인다.

**(b)** 게이트의 입력 조합마다 출력선의 레이블을 두 입력 레이블로 암호화한 표다. 입력선 $w_i,w_j$, 출력선 $w_t$인 AND 게이트에서는 다음과 같다.

| 입력 | 암호문 |
| --- | --- |
| $(0,0)$ | $\mathsf{Enc}_{k_i^0,k_j^0}(k_t^0)$ |
| $(0,1)$ | $\mathsf{Enc}_{k_i^0,k_j^1}(k_t^0)$ |
| $(1,0)$ | $\mathsf{Enc}_{k_i^1,k_j^0}(k_t^0)$ |
| $(1,1)$ | $\mathsf{Enc}_{k_i^1,k_j^1}(k_t^1)$ |

이 순서대로 보내면 몇 번째 행이 열렸는지로 값이 드러나므로, $P_1$이 행의 순서를 섞어서 보낸다.

**(c)** **레이블 자체로는 그 값이 0인지 1인지 알 수 없다.** 평가자는 중간 선마다 active label 하나만 얻고, 그 레이블과 실제 비트의 대응표는 받지 않는다. 그래도 레이블을 다음 게이트의 키로 쓸 수 있어 계산은 계속할 수 있다.

다만 공개 회로, 자기 입력 $y$, 출력 $F(x,y)$로부터 추론되는 값은 알 수 있다. 예를 들어 AND 게이트에서 자기 입력이 0이면 상대의 입력과 관계없이 그 게이트의 출력은 0이다. (f)에서도 이 구분이 중요하다.

**평가자의 view를 시뮬레이션하는 방법.** 준정직 평가자의 시뮬레이터는 공개 회로와 $y,F(x,y)$만으로 다음과 같이 view를 만든다.

1. 선마다 무작위 active label을 하나씩 뽑는다.
2. 각 게이트에서 평가자가 열 수 있는 한 행에는 다음 active label을 넣어 암호화하고, 나머지 세 행은 무작위 문자열로 채운다.
3. 출력 레이블은 주어진 $F(x,y)$로 해독되게 한다.

평가자는 열리는 행을 따라가면 올바른 출력을 얻는다. 나머지 세 행에는 평가자가 받지 못한 키가 적어도 하나씩 필요하다. 강의에서 다룬 구성의 보안 가정 아래에서는 이 행들을 같은 길이의 무작위 문자열로 바꿔도 평가자가 효율적으로 구별할 수 없다.

**(d)** 레이블에 포인터 비트를 붙여 어느 행을 열지 알려 주는 방법이다. 한 선의 두 레이블은 서로 반대인 포인터 비트를 갖고, $P_1$은 암호문을 포인터가 가리키는 자리에 놓는다. 포인터는 무작위라 값에 대해 아무것도 드러내지 않는다.

쓰지 않으면 $P_2$가 어느 행이 맞는지 몰라 행을 하나씩 열어 보아야 한다. 맞는 행을 알아보려면 평문 끝에 0을 $\sigma$개 붙이는 것 같은 표시도 필요해서 비효율적이다.

**(e)** 선 $i$의 값 $v$에 대한 레이블은 키와 포인터 비트의 쌍이다.

$$
w_i^v=(k_i^v,p_i^v),\qquad k_i^v\in_R\{0,1\}^\kappa,\quad p_i^v\in_R\{0,1\},\quad p_i^v=1-p_i^{1-v}
$$

$i$번째 게이트의 함수가 $g_i$이고 입력선이 $a,b$, 출력선이 $c$이면, 각 $v_a,v_b\in\{0,1\}$에 대해

$$
e_{v_a,v_b}=H(k_a^{v_a}\,\Vert\,k_b^{v_b}\,\Vert\,i)\oplus w_c^{\,g_i(v_a,v_b)}
$$

를 표의 $\langle p_a^{v_a},p_b^{v_b}\rangle$ 자리에 놓는다. 가려지는 것은 출력선의 레이블 전체, 곧 다음 게이트에서 쓸 키와 포인터 비트다. 게이트 번호 $i$는 게이트마다 암호화가 달라지게 한다.

**(f)**

1. $P_1$이 일곱 선의 레이블을 만들고, 세 게이트의 garbled table과 출력선 $v_6$의 해독표를 만들어 보낸다.
2. $P_1$이 자기 입력의 레이블 $w_0^1,w_2^0$을 그대로 보낸다.
3. $P_2$의 입력선에서는 OT를 한다. $P_1$이 두 레이블을 넣고 $P_2$가 자기 비트를 넣어 $w_1^0,w_3^1$을 얻는다. $P_1$은 그 비트를 모른다.
4. 첫째 게이트에서 $w_0^1,w_1^0$으로 한 행을 열어 $w_4^0$을 얻는다.
5. 둘째 게이트에서 $w_2^0,w_3^1$으로 한 행을 열어 $w_5^1$을 얻는다.
6. 셋째 게이트에서 $w_4^0,w_5^1$으로 한 행을 열어 $w_6^0$을 얻고, 해독표로 출력 0을 얻는다. $P_2$가 이 값을 $P_1$에게 알려 준다.

위 첨자는 설명을 위해 쓴 값이다. **이 예에서는 $P_2$가 중간값을 둘 다 안다.** 자기 입력이 $v_1=0,\ v_3=1$이므로 $v_4=v_0\land 0=0$, $v_5=v_2\lor 1=1$이다. $v_0,v_2$가 무엇이든 성립하므로 레이블을 받기 전부터 알 수 있고, 생성자의 입력에 관한 추가 정보는 없다.

**(g)**

**① 입력 레이블과 포인터 쌍.** 선 번호 순서로 값을 적으면 $(x_0,y_1,x_2,y_3)=(0,1,1,0)$이다. 각 값에 해당 선의 마스크를 XOR하면 포인터가 차례로 $(1,1,1,1)$이다.

- $P_1$에게 직접 받는 레이블은 $w_0^0=(k_0^0,1)$과 $w_2^1=(k_2^1,1)$이다.
- $P_2$가 OT로 받는 레이블은 $w_1^1=(k_1^1,1)$과 $w_3^0=(k_3^0,1)$이다.

게이트 0과 1은 각각 $\langle1,1\rangle$을 읽는다. 두 게이트가 내놓은 레이블의 포인터도 모두 1이므로 게이트 2도 $\langle1,1\rangle$을 읽는다.

**② 중간 레이블과 출력.** 각 행을 두 입력 키와 게이트 번호로 만든 해시값과 XOR하면 다음 레이블을 얻는다.

| 게이트 | 읽는 자리 | 실제 값으로 검산 | 얻는 레이블 |
| --- | --- | --- | --- |
| 0 | $T_0\langle1,1\rangle$ | $0\land1=0$ | $w_4^0=(k_4^0,1)$ |
| 1 | $T_1\langle1,1\rangle$ | $1\lor0=1$ | $w_5^1=(k_5^1,1)$ |
| 2 | $T_2\langle1,1\rangle$ | $0\land1=0$ | $w_6^0=(k_6^0,1)$ |

게이트 2는 $w_4^0,w_5^1$을 입력으로 쓴다. 마지막 레이블의 포인터가 1이므로 해독표의 1번 자리를 읽고, 키 $k_6^0$으로 해독해 **출력 0**을 얻는다.

**③ (f)와 (g)는 둘 다 출력이 0인데, 왜 알 수 있는 정보가 다를까?** 문제를 푸는 우리는 $x$를 알지만 평가자 $P_2$는 모른다. $P_2$의 입장에서 공개된 회로에 **자기 입력 $y$만 먼저 대입**해 보자.

- **(f)** $y=(0,1)$이면 $F=(x_0\land0)\land(x_2\lor1)=0\land1=0$이다. $x$가 무엇이든 출력은 0이다.
- **(g)** $y=(1,0)$이면 $F=(x_0\land1)\land(x_2\lor0)=x_0\land x_2$이다. $x=(1,1)$일 때만 출력이 1이다.

실제로 관찰한 출력 0과 일치하는 $x$만 남기면 다음과 같다.

| 생성자 입력 $x=(x_0,x_2)$ | (f) $y=(0,1)$ | (g) $y=(1,0)$ |
| --- | --- | --- |
| $(0,0)$ | 가능 | 가능 |
| $(0,1)$ | 가능 | 가능 |
| $(1,0)$ | 가능 | 가능 |
| $(1,1)$ | 가능 | 제외 (출력 1) |
| **남는 후보** | **4개** | **3개** |

(f)에서는 후보를 하나도 지울 수 없다. (g)에서는 $P_2$가 **두 비트가 동시에 1일 수 없다는 것**을 안다. $(0,0),(0,1),(1,0)$이 모두 가능하므로 어느 비트가 0인지는 특정할 수 없다.

**④ 왜 보안 위반이 아닌가?** MPC의 프라이버시(privacy)는 참여자가 **자기 입력과 허용된 출력으로부터 알 수 있는 것 이상의 정보**를 프로토콜에서 얻지 못하도록 보장한다. 이상 세계에서 신뢰할 수 있는 제삼자가 계산해 $P_2$에게 결과 0만 알려 줘도, $P_2$는 자기 입력 $y=(1,0)$을 알고 있으므로 똑같이 $(1,1)$을 제외할 수 있다.

세 게이트에서 모두 $\langle1,1\rangle$을 읽었다는 사실도 후보를 더 줄여 주지 않는다. 선마다 마스크를 독립적으로 뽑기 때문이다. 실제로 같은 자리를 읽었어도 게이트 0의 입력은 $(0,1)$이고 게이트 1의 입력은 $(1,0)$이다.

(f)와 (g)는 같은 표로 각각 손계산하는 연습이다. 실제 실행마다 새 레이블과 표를 쓴다.

더 자세한 답안: 58, 59, 60번 문제와 [21번 글의 복습문제 14번](/posts/ai-security-garbled-circuit/#9-복습문제). 표의 자리까지 계산하는 변형 문제는 1회 문제 4에 있다.

</details>

### 모의시험 1회

**문제 1. 영지식 증명과 QR 프로토콜 (25점)**

공개 입력은 $(N,y)$이고 증명자는 $x^2\equiv y\pmod N$인 비밀 $x$를 안다. $x,y,r,s,z$는 모두 $\mathbb Z_N^*$의 원소이고 계산은 법 $N$에서 한다. 한 라운드에서 증명자는 $s=r^2$을 보내고, 검증자는 $b\in\{0,1\}$을 무작위로 골라 보낸다. 증명자는 $b=1$이면 $z=r$, $b=0$이면 $z=rx$로 답하고, 검증자는 $b=1$이면 $z^2\equiv s$, $b=0$이면 $z^2\equiv sy$인지 확인한다.

- (a) 대화형 증명의 완전성과 건전성을 식으로 정의하라. (6점)
- (b) 영지식성을 시뮬레이터로 정의하고, 시뮬레이터가 존재하면 왜 "검증자가 더 알아낸 것이 없다"고 말할 수 있는지 쓰라. (5점)
- (c) 정직한 검증자를 위한 시뮬레이터를 쓰고, $N=39$, $y=10$에서 $b=0$, $z=5$를 골랐을 때의 기록 $(s,b,z)$를 구해 검증식을 확인하라. (5점)
- (d) (c)의 기록을 제삼자에게 보여 주면 $x$를 안다는 증거가 되는가? 시뮬레이터가 건전성을 깨뜨리지 않는 이유와 함께 쓰라. (4점)
- (e) 증명자가 $x$를 "안다"는 것을 추출기로 정의하라. $N=39$, $y=10$에서 같은 $s=4$에 대해 $b=1$의 응답 $z_1=2$와 $b=0$의 응답 $z_0=14$를 얻었을 때 유효한 제곱근 하나를 구하라. (5점)

<details><summary>모의시험 1회 문제 1 답안</summary>

**(a)** $L$은 참인 입력들의 언어다.

- 완전성: $u\in L$이면 유효한 witness를 가진 정직한 $P$에 대해 $\Pr[\langle P,V\rangle(u)=\mathrm{accept}]=1$이다.
- 건전성: $u\notin L$이면 모든 $P^*$에 대해 $\Pr[\langle P^*,V\rangle(u)=\mathrm{accept}]\le\operatorname{negl}(\lambda)$다.

참이면 통과한다는 쪽이 완전성이고, 거짓이면 어떤 증명자라도 수락 확률이 정해진 상한 이하라는 쪽이 건전성이다. 건전성에는 "모든 $P^*$에 대해"가 반드시 들어간다.

**(b)** 검증자의 view는 검증자가 본 모든 것, 곧 입력과 난수와 받은 메시지다. 확률적 다항시간 시뮬레이터 $\mathsf{Sim}$이 존재해서 모든 $u\in L$에 대해

$$
\mathrm{view}_V(P,V)[u]\approx\mathsf{Sim}(u,1^\lambda)
$$

이면 (정직한 검증자에 대해) 영지식이다. $\mathsf{Sim}$은 witness를 받지 않는다. 검증자가 본 것과 구별되지 않는 것을 공개 입력만으로 혼자 만들 수 있으므로, 대화에서 얻은 것은 원래 혼자서도 얻을 수 있던 것이다. 비교하는 것은 기록 하나의 값이 아니라 기록의 확률분포다.

**(c)** 시뮬레이터는 $b\in\{0,1\}$과 $z\in\mathbb Z_N^*$를 균등하게 먼저 고르고, $b=1$이면 $s=z^2$, $b=0$이면 $s=z^2y^{-1}$로 정해 $(s,b,z)$를 출력한다. $10\cdot4=40\equiv1\pmod{39}$이므로 $y^{-1}=4$이고

$$
s=5^2\cdot4=100\equiv22\pmod{39}.
$$

기록은 $(22,0,5)$다. 검증하면 $z^2=25$, $sy=220\equiv25$로 같다. $x$는 쓰지 않았다.

**(d)** 증거가 되지 않는다. (c)처럼 누구나 $x$ 없이 통과하는 기록을 만들 수 있으므로, 제삼자는 이 기록이 실제 대화에서 나왔는지 알 수 없다. 건전성이 깨지지 않는 이유는 순서다. 실제 증명자는 $s$를 먼저 보내고 나서 $b$를 받지만, 시뮬레이터는 $b,z$를 먼저 정하고 $s$를 거꾸로 계산한다. 검증자가 확신을 얻는 것은 $s$가 고정된 뒤에 자기가 $b$를 골랐기 때문이고, 기록만 보는 사람에게는 그 순서가 보이지 않는다.

**(e)** 지식 증명(proof of knowledge)에서는 추출기 $E$가 존재해, 수락 확률이 지식 오류를 눈에 띄게 넘는 임의의 증명자 $P^*$로부터 유효한 witness를 기대 다항시간에 얻을 수 있어야 한다. QR 한 라운드의 지식 오류는 $1/2$이므로 한 번의 수락만으로 지식을 결론 내릴 수 없다. 추출기 $E$는 $P^*$를 블랙박스로 실행하고 첫 메시지 $s$를 보낸 직후로 되감아 서로 다른 두 질문을 한다. 같은 $s$에 대한 두 수락 응답은 $z_1^2\equiv s$, $z_0^2\equiv sy$를 만족하므로 $(z_0z_1^{-1})^2\equiv y\pmod N$이다.

먼저 두 응답이 유효하다. $2^2=4=s$, $14^2=196\equiv1$, $sy=40\equiv1$이다. $2\cdot20=40\equiv1$이므로 $z_1^{-1}=20$이고

$$
x=14\cdot20=280\equiv7\pmod{39},\qquad 7^2=49\equiv10=y.
$$

더 자세한 답안: 3, 7, 9, 11, 12, 13번 문제. 기록을 제삼자에게 넘길 수 없다는 점은 15번 글 [시뮬레이터가 건전성(soundness)을 깨뜨리지 않는 이유](/posts/ai-security-zero-knowledge-proof-2/#시뮬레이터가-건전성soundness을-깨뜨리지-않는-이유)에 있다.

</details>

**문제 2. Commitment와 KZG (25점)**

- (a) Commitment의 binding과 hiding을 정의하고, 가위바위보의 수 $m$을 $c=H(m)$으로 commit하면 어느 성질이 깨지는지, 어떻게 고치는지 쓰라. (5점)
- (b) 다항식 $f$의 계수 전체를 해시해 $c=H(f_0,\ldots,f_d,r)$로 commit하고, 평가를 증명할 때 계수와 $r$을 모두 보내는 방법이 있다. 왜 SNARK에 쓸 다항식 commitment로는 부족한가? (4점)
- (c) KZG의 setup, commit, 평가 증명, 검증을 순서대로 쓰고, 검증에 pairing이 필요한 이유를 쓰라. (8점)
- (d) $f\ne g$인데 commitment가 같을 확률을 이용해 KZG가 binding인 이유를 쓰고, 이 논증만으로 부족한 점을 쓰라. (5점)
- (e) $\mathbb F_{11}$에서 $f(X)=X^3+2X+1$, $u=2$일 때 $v=f(u)$와 몫 $q(X)$를 구하고, $\tau=4$라고 가정해 검증식 양변의 지수가 같은지 확인하라. (3점)

<details><summary>모의시험 1회 문제 2 답안</summary>

**(a)** Binding은 같은 commitment를 서로 다른 두 메시지로 열 수 없다는 것이고, hiding은 열기 전에는 commitment에서 메시지를 알아낼 수 없다는 것이다. $c=H(m)$은 hiding이 깨진다. 후보가 셋뿐이라 상대가 세 값을 모두 해시해 $c$와 비교하면 된다. 충분히 긴 난수 $r$을 넣어 $c=H(m,r)$로 만들고, 열 때 $(m,r)$을 함께 보낸다.

**(b)** Commitment는 짧지만 평가 증명이 짧지 않다. 증명에 계수 $d+1$개가 그대로 들어가므로 증명의 크기와 검증 시간이 모두 $d$에 비례한다. 다항식의 차수는 회로 크기만큼 커지므로 이 방법으로는 succinct하지 않다. $f$ 전체가 검증자에게 공개되는 문제도 있다.

**(c)** 위수가 소수 $p$인 군의 생성원을 $G$라 한다.

1. Setup: 무작위 비밀 $\tau$를 뽑아 $gp=(G,\tau G,\ldots,\tau^dG)$를 공개하고 $\tau$를 없앤다. $H_1=\tau G$다.
2. Commit: $c_f=\sum_i f_i(\tau^iG)=f(\tau)G$. $\tau$를 몰라도 계산할 수 있다.
3. 평가 증명: $f(u)=v$인 것과 $f(X)-v=q(X)(X-u)$인 다항식 $q$가 존재하는 것은 같다. 증명자는 $q$를 구해 $\pi=c_q=q(\tau)G$를 보낸다.
4. 검증: $X=\tau$에서 보면 확인할 식은 $(\tau-u)\,c_q=c_f-vG$다.

검증자는 $\tau$를 모르므로 4의 왼쪽을 계산할 수 없다. 가진 것은 $q(\tau)G$와 $(\tau-u)G=H_1-uG$이고, 필요한 것은 군 원소 안에 숨은 두 스칼라의 **곱**이다. 덧셈만 되는 군에서는 이 곱을 만들 수 없다. Pairing은 $e(aG,bG)=e(G,G)^{ab}$이므로 두 스칼라의 곱을 지수에서 비교하게 해 준다.

$$
e(c_q,\;H_1-uG)=e(c_f-vG,\;G)
$$

**(d)** $\tau$와 독립적으로 정한 서로 다른 $f,g$에 대해 $f(\tau)G=g(\tau)G$이면 $f(\tau)=g(\tau)$이고, $\tau$는 0이 아닌 다항식 $f-g$의 근이다. 차수가 $d$ 이하이므로 근은 최대 $d$개고, $\tau$는 무작위 비밀이므로 이 일이 일어날 확률은 $d/p$ 이하다(Schwartz-Zippel). 부족한 점은 $f,g$가 $\tau$와 무관하게 정해졌다고 본 것이다. 실제 공격자는 $\tau G,\tau^2G,\ldots$를 보고 $f,g$를 고른다. 그래서 엄밀한 binding은 $d$-SDH라는 계산적 가정에 기댄다.

**(e)** $v=8+4+1=13\equiv2$다. $f(X)-2=X^3+2X-1$을 $X-2$로 나누면 계수가 차례로 $1$, $0+2=2$, $2+4=6$이고 나머지는 $-1+12=11\equiv0$이다.

$$
q(X)=X^2+2X+6
$$

$\tau=4$이면 왼쪽 지수는 $q(4)(4-2)=30\cdot2=60\equiv5$, 오른쪽 지수는 $f(4)-2=73-2=71\equiv5$로 같다.

더 자세한 답안: 20, 23, 24, 25번 문제. (b)는 17번 글 [다항식을 공개하지 않고 값 하나를 증명하기](/posts/ai-security-week9-kzg-and-polynomial-iop/#다항식을-공개하지-않고-값-하나를-증명하기)에 있다.

</details>

**문제 3. ZeroTest, ProdCheck, 순열 검사 (25점)**

$\Omega=\{1,\omega,\ldots,\omega^{k-1}\}$이고 $\omega$는 원시 $k$차 단위근이다.

- (a) $f$가 $\Omega$에서 0임을 보이는 ZeroTest의 순서를 쓰고, $\deg f,\deg q\le d$, $k\le d$일 때 건전성 오류를 구하라. (8점)
- (b) $\prod_{a\in\Omega}f(a)=1$을 보이는 누적곱 $t$의 두 조건을 쓰고, 두 조건이 성립하면 전체 곱이 1임을 증명하라. 경계 조건을 빼면 어떻게 되는가? (7점)
- (c) $\mathbb F_{13}$, $\omega=5$, $k=4$에서 $f$의 값이 위치 순서대로 $(3,6,4,2)$일 때 누적곱 표를 만들고 두 조건을 확인하라. (4점)
- (d) 두 평가 벡터가 서로 순열인지를 곱 검사로 바꾸는 방법을 쓰고, $\mathbb F_{13}$의 $(2,2,3,7)$과 $(2,3,3,7)$을 $\beta=5$에서 검사하라. (6점)

<details><summary>모의시험 1회 문제 3 답안</summary>

**(a)** $Z_\Omega(X)=\prod_{a\in\Omega}(X-a)=X^k-1$이다. $f$가 $\Omega$에서 0인 것과 $Z_\Omega$가 $f$를 나누는 것은 같다.

1. 검증자는 $\langle f\rangle$를 이미 갖고 있다. 증명자가 $q=f/Z_\Omega$를 계산해 $\langle q\rangle$를 **먼저** 보낸다.
2. 검증자가 무작위 $r\in\mathbb F_p$를 고른다.
3. 검증자가 $f(r)$, $q(r)$을 질의하고 $Z_\Omega(r)=r^k-1$은 직접 계산한다.
4. $f(r)=q(r)(r^k-1)$이면 수락한다.

$f$가 $\Omega$의 어떤 점에서 0이 아니면 어떤 $q$를 보내도 $h=f-qZ_\Omega$는 0이 아닌 다항식이고 차수는 $d+k$ 이하다. $q$가 고정된 뒤에 $r$을 뽑으므로 Schwartz-Zippel에 의해 통과 확률의 상한은 $(d+k)/p\le2d/p$다.

**(b)** $t(1)=f(1)$, $t(\omega^s)=\prod_{i=0}^{s}f(\omega^i)$로 둔다. 조건은 다음 둘이다.

$$
t(\omega^{k-1})=1,\qquad t(\omega x)=t(x)f(\omega x)\quad\text{for all }x\in\Omega
$$

증명: 둘째 조건에 $x=\omega^{k-1}$을 넣으면 $\omega x=\omega^k=1$이므로 $t(1)=t(\omega^{k-1})f(1)=f(1)$이다. 이어서 $x=1,\omega,\ldots$를 차례로 넣으면 $t(\omega)=f(1)f(\omega)$, …, $t(\omega^{k-1})=\prod_{a\in\Omega}f(a)$다. 첫 조건에서 이 값이 1이므로 전체 곱이 1이다. 이런 $t$가 **하나라도 존재하면** 결론이 성립하므로, 증명자가 보낸 $t$가 정직하게 만든 것인지는 따로 묻지 않아도 된다.

경계 조건을 빼면 $t=0$이 어떤 $f$에 대해서도 둘째 조건을 만족하므로 아무것도 보장하지 못한다.

**(c)** $5^2=25\equiv12$, $5^3\equiv8$, $5^4\equiv1$이므로 $\Omega$의 순서는 $(1,5,12,8)$이다.

| 위치 | $1$ | $5$ | $12$ | $8$ |
| --- | --- | --- | --- | --- |
| $f$ | 3 | 6 | 4 | 2 |
| $t$ | 3 | $18\equiv5$ | $20\equiv7$ | $14\equiv1$ |

경계값은 $t(8)=1$이다. 순환 관계는 $3\cdot6\equiv5$, $5\cdot4\equiv7$, $7\cdot2\equiv1$이고, 마지막 위치에서 처음으로 돌아올 때도 $t(8)f(1)=1\cdot3=3=t(1)$로 성립한다.

**(d)** 값들을 근으로 갖는 다항식 $\widehat f(Y)=\prod_{a\in\Omega}(Y-f(a))$, $\widehat g(Y)=\prod_{a\in\Omega}(Y-g(a))$를 만든다. 두 벡터가 서로 순열인 것과 $\widehat f=\widehat g$인 것은 같다. 순서는 사라지고 중복 횟수는 남는다. $f,g$를 고정한 뒤 무작위 $\beta$에서 비교하면 되고, 모든 $a\in\Omega$에서 $\beta-g(a)\ne0$일 때는 다음 비율의 곱으로 검사할 수 있다.

$$
\prod_{a\in\Omega}\frac{\beta-f(a)}{\beta-g(a)}=1
$$

$\beta=5$이면 $(2,2,3,7)$의 곱은 $3\cdot3\cdot2\cdot(-2)=-36\equiv3$, $(2,3,3,7)$의 곱은 $3\cdot2\cdot2\cdot(-2)=-24\equiv2$다. 다르므로 거부한다. 두 벡터는 값의 종류 $\{2,3,7\}$이 같지만 중복 횟수가 달라서 순열이 아니다.

더 자세한 답안: 32, 34, 35, 36, 37번 문제

</details>

**문제 4. 게이트가 셋인 Garbled Circuit (25점)**

회로는 $v_4=v_0\wedge v_1$ (게이트 0), $v_5=v_2\vee v_3$ (게이트 1), $v_6=v_4\wedge v_5$ (게이트 2)이고 $v_6$이 출력이다. 선 0과 2는 생성자 $P_1$의 입력, 선 1과 3은 평가자 $P_2$의 입력이다. 선 $i$의 값 $v$에 대한 레이블은 $w_i^v=(k_i^v,\,p_i^v)$이고 $p_i^v=v\oplus\lambda_i$다. $\lambda_0,\ldots,\lambda_6$은 차례로 $0,1,1,0,1,1,0$이다. 입력은 $(x_0,x_2)=(1,1)$, $(y_1,y_3)=(1,0)$이다.

- (a) $P_2$가 네 입력선의 레이블을 각각 어떻게 받는지 쓰고, 선 1과 3에 OT를 쓰는 이유를 양쪽 입장에서 쓰라. (5점)
- (b) 세 게이트의 garbled table $T_0,T_1,T_2$를 만들라. 자리 $\langle p_a,p_b\rangle$마다 어느 키로 어느 출력 레이블을 가리는지 적을 것. (7점)
- (c) $P_2$의 평가를 게이트 순서대로 따라가고, 해독표로 출력을 구하라. (7점)
- (d) $P_2$는 선 4와 5의 값을 레이블에서 알 수 있는가? 이 실행에서 $P_2$가 $P_1$의 입력에 대해 알게 되는 것은 무엇이며 그것은 안전성에 어긋나는가? (3점)
- (e) 포인터 비트가 없다면 $P_2$는 열 행을 어떻게 찾아야 하는가? (3점)

<details><summary>모의시험 1회 문제 4 답안</summary>

**(a)** 선 0과 2에서는 $P_1$이 자기 입력의 레이블 $w_0^1$, $w_2^1$을 그대로 보낸다. 레이블은 무작위 문자열이라 값을 드러내지 않는다. 선 1과 3에서는 $P_1$이 $(w_1^0,w_1^1)$, $(w_3^0,w_3^1)$을 넣고 $P_2$가 $y_1=1$, $y_3=0$을 골라 OT로 $w_1^1$, $w_3^0$을 얻는다. $P_1$이 직접 골라 주려면 $y$를 알아야 하고, 두 레이블을 다 주면 $P_2$가 다른 입력으로도 회로를 평가해 $x$에 대해 더 알아낼 수 있다. OT는 $P_1$에게 $y$를 숨기고 $P_2$에게는 레이블 하나만 준다.

받은 레이블의 포인터는 $p_0=1\oplus0=1$, $p_1=1\oplus1=0$, $p_2=1\oplus1=0$, $p_3=0\oplus0=0$이다.

**(b)** 게이트 $i$의 행은 $H(k_a^{v_a}\,\Vert\,k_b^{v_b}\,\Vert\,i)\oplus w_c^{\,g_i(v_a,v_b)}$이고 자리는 $\langle v_a\oplus\lambda_a,\,v_b\oplus\lambda_b\rangle$다. 자리에서 값을 거꾸로 구하면 $v_a=p_a\oplus\lambda_a$, $v_b=p_b\oplus\lambda_b$다.

| 자리 | $T_0$ (AND, 선 0·1 → 4) | $T_1$ (OR, 선 2·3 → 5) | $T_2$ (AND, 선 4·5 → 6) |
| --- | --- | --- | --- |
| $\langle0,0\rangle$ | $H(k_0^0\Vert k_1^1\Vert0)\oplus w_4^0$ | $H(k_2^1\Vert k_3^0\Vert1)\oplus w_5^1$ | $H(k_4^1\Vert k_5^1\Vert2)\oplus w_6^1$ |
| $\langle0,1\rangle$ | $H(k_0^0\Vert k_1^0\Vert0)\oplus w_4^0$ | $H(k_2^1\Vert k_3^1\Vert1)\oplus w_5^1$ | $H(k_4^1\Vert k_5^0\Vert2)\oplus w_6^0$ |
| $\langle1,0\rangle$ | $H(k_0^1\Vert k_1^1\Vert0)\oplus w_4^1$ | $H(k_2^0\Vert k_3^0\Vert1)\oplus w_5^0$ | $H(k_4^0\Vert k_5^1\Vert2)\oplus w_6^0$ |
| $\langle1,1\rangle$ | $H(k_0^1\Vert k_1^0\Vert0)\oplus w_4^0$ | $H(k_2^0\Vert k_3^1\Vert1)\oplus w_5^1$ | $H(k_4^0\Vert k_5^0\Vert2)\oplus w_6^0$ |

AND 표에는 값 1의 레이블이 한 번, OR 표에는 세 번 들어간다. 이 개수로 빠르게 검산할 수 있다.

**(c)** 게이트마다 두 포인터가 가리키는 행 하나만 읽어 같은 패드로 XOR한다.

| 게이트 | 든 레이블 | 읽는 자리 | 얻는 레이블 |
| --- | --- | --- | --- |
| 0 | $(k_0^1,1)$, $(k_1^1,0)$ | $T_0\langle1,0\rangle$ | $w_4^1=(k_4^1,\,0)$ |
| 1 | $(k_2^1,0)$, $(k_3^0,0)$ | $T_1\langle0,0\rangle$ | $w_5^1=(k_5^1,\,0)$ |
| 2 | $(k_4^1,0)$, $(k_5^1,0)$ | $T_2\langle0,0\rangle$ | $w_6^1=(k_6^1,\,1)$ |

게이트 0과 1에서 얻은 레이블이 게이트 2의 키가 된다. 해독표는 선 6에만 있고, $D_6\langle p_6^v\rangle=\mathrm{lsb}\bigl(H(k_6^v\Vert\texttt{out}\Vert2)\bigr)\oplus v$다. $P_2$는 포인터 1이 가리키는 $D_6\langle1\rangle$을 읽어

$$
\mathrm{lsb}\bigl(H(k_6^1\Vert\texttt{out}\Vert2)\bigr)\oplus D_6\langle1\rangle=1
$$

을 얻는다. 평문 계산 $(1\wedge1)\wedge(1\vee0)=1$과 같다. $P_2$가 이 값을 $P_1$에게 보낸다.

**(d)** 레이블에서는 알 수 없다. $P_2$가 든 것은 무작위 문자열이고, 선 4와 5에는 값을 알려 주는 해독표가 없다. 다만 $P_2$는 출력 1과 자기 입력 $(1,0)$을 안다. $y=(1,0)$이면 $F=x_0\wedge x_2$이므로 출력이 1인 데서 $x_0=x_2=1$을 알게 되고, 선 4와 5의 값이 1인 것도 따라 나온다. 안전성에 어긋나지 않는다. 신뢰할 수 있는 제삼자가 출력만 알려 주어도 똑같이 알게 되는 정보이기 때문이다.

**(e)** 올바른 행에 표식을 넣는 방법이 있다. $P_1$이 레이블 뒤에 0을 $\sigma$개 붙여 암호화하고, $P_2$가 행을 하나씩 복호화해 끝이 0 $\sigma$개인 것을 고른다. 4행이면 평균 2.5번 시도해야 하고 암호문도 길어진다. Point-and-permute는 레이블에 붙인 포인터가 자리를 바로 가리키므로 한 행만 열면 되고, 포인터가 무작위라 값은 드러나지 않는다.

더 자세한 답안: 55, 57, 58, 59, 60번 문제. 같은 회로를 다른 입력으로 따라가는 예제는 21번 글 [예제: 게이트 세 개짜리 회로를 끝까지 따라간다](/posts/ai-security-garbled-circuit/#7-예제-게이트-세-개짜리-회로를-끝까지-따라간다)에 있다.

</details>

### 모의시험 2회

**문제 1. SNARK와 Fiat-Shamir (25점)**

- (a) Proof와 argument의 차이를 쓰고, SNARK의 이름에 들어 있는 성질을 하나씩 설명하라. (7점)
- (b) "$w_1,w_2$는 비트이고 $w_1\oplus w_2=x$"를 $\mathbb F_p$ 위의 제약식으로 쓰라. $\mathbb F_{13}$에서 비트 제약을 빼면 $x=1$일 때 $w_1=2$로도 통과할 수 있음을 보이라. (5점)
- (c) SNARK를 만드는 두 재료를 쓰고, 이 둘과 Fiat-Shamir를 합쳐 SNARK가 되는 과정을 쓰라. (6점)
- (d) 차수 $d$ 이하인 $f,q,h$에 대해 $f=qh$를 무작위 한 점에서 검사할 때의 오류 상한을 구하라. $p\approx2^{128}$, $d=2^{20}$이면 얼마인가? (3점)
- (e) Fiat-Shamir를 적용한 (d)의 검사에서 증명자가 $Q=2^{60}$번 시도하면 오류는 얼마나 커지는가? QR 프로토콜 한 라운드를 그대로 해시로 바꾸면 안 되는 이유는 무엇인가? (4점)

<details><summary>모의시험 2회 문제 1 답안</summary>

**(a)** Proof는 계산 능력이 무제한인 $P^*$에 대해서도 건전하다. Argument는 다항시간 $P^*$에 대해 건전성을 요구한다. Commitment의 binding처럼 계산적 가정에 근거해 건전성을 보이므로 강의의 SNARK는 argument다.

- Succinct: 증명이 짧고 검증이 빠르다. 큰 회로를 처음부터 다시 계산하는 것보다 결과를 검증하는 비용이 훨씬 작을 수 있다. 공개 입력을 읽는 비용은 남는다.
- Non-interactive: 증명자가 메시지 하나를 보내면 끝난다.
- ARgument: 다항시간 증명자에 대한 건전성이다.
- of Knowledge: 충분히 높은 확률로 통과하는 PPT 증명자에게서 $C(x,w)=0$인 $w$를 추출할 수 있다. 그런 $w$가 존재한다는 것보다 강하다.

zk-는 선택으로 붙는 성질이고, 증명이 $w$에 대해 더 알려 주는 것이 없다는 뜻이다.

**(b)** 비트 제약 둘과 XOR 식 하나다.

$$
w_1(w_1-1)=0,\qquad w_2(w_2-1)=0,\qquad w_1+w_2-2w_1w_2-x=0
$$

비트 제약을 빼고 $x=1$, $w_1=2$를 넣으면 $2+w_2-4w_2=1$, 곧 $3w_2=1$이다. $\mathbb F_{13}$에서 $3\cdot9=27\equiv1$이므로 $w_2=9$이고, $2+9-2\cdot2\cdot9=-25\equiv1$로 식을 만족한다. 비트가 아닌 값이 통과하므로 비트 제약을 함께 검사해야 한다.

**(c)** 두 재료는 **functional commitment**(여기서는 다항식 commitment, PCS)와 그에 맞는 **interactive oracle proof**(Poly-IOP)다.

1. Poly-IOP에서는 증명자가 다항식 oracle $\langle f\rangle$를 보내고, 검증자가 무작위 challenge를 보내고, 몇 점의 값을 질의한다.
2. Oracle을 PCS로 바꾼다. 다항식을 보내는 대신 commitment $c_f$를 보내고, 질의에는 값과 평가 증명으로 답한다.
3. 검증자가 보내는 것은 무작위 challenge뿐이므로(public-coin) Fiat-Shamir를 적용한다. Challenge를 공개 입력과 앞선 메시지 전체의 해시로 정한다.
4. 증명자가 commitment, 값, 평가 증명을 한 번에 보내면 비대화형 증명이 된다.

적은 질의 수, 짧은 commitment와 평가 증명, 빠른 검증에서 간결성이, Fiat-Shamir에서 비대화형이 나온다.

**(d)** $f-qh$의 차수가 최대 $2d$이므로 오류는 $2d/p$ 이하다. 주어진 크기로 상한을 근사하면 $2^{21}/2^{128}=2^{-107}$이다.

**(e)** 무작위 오라클 모형에서 각 새 질의의 오류 상한을 $2d/p$로 보면, 합집합 상계에 따라 $Q$번 중 한 번이라도 잘못 통과할 확률은 최대 $\min(1,Q\cdot 2d/p)$다. 주어진 수치로는 상한이 약 $2^{60}\cdot 2^{-107}=2^{-47}$이다. 실제 오류가 정확히 $Q$배라는 뜻은 아니다. QR 한 라운드는 지식 없이도 통과할 확률이 $1/2$이어서 이 방식으로는 작은 오류를 보장하지 못한다. 변환 전에 원래 검사의 오류를 충분히 줄여야 한다.

더 자세한 답안: 16, 17, 21, 26, 27, 28번 문제. (b)는 17번 글 [비트도 제약식으로 표현한다](/posts/ai-security-week9-kzg-and-polynomial-iop/#비트도-제약식으로-표현한다)에 있다.

</details>

**문제 2. 시뮬레이터와 추출기 (25점)**

- (a) 두 분포가 계산적으로 구별 불가능하다는 것을 정의하라. (4점)
- (b) HVZK와 full ZK의 정의를 양화사를 포함해 비교하라. (5점)
- (c) 악의적인 검증자 $V^*$에 대한 QR 프로토콜의 시뮬레이터를 순서대로 쓰고, 한 번의 시도가 성공할 확률과 기대 시도 횟수를 구하라. (8점)
- (d) 시뮬레이터와 추출기를 비교하라. 누구를 실행하고, 무엇을 만들고, 무엇을 보장하는가? (5점)
- (e) $k$라운드를 순차로 반복할 때는 (c)의 방법이 통하지만 병렬로 반복하면 통하지 않는 이유를 쓰라. (3점)

<details><summary>모의시험 2회 문제 2 답안</summary>

**(a)** 분포 $D_1,D_2$에 대해, 모든 확률적 다항시간 구별자 $A$가

$$
\bigl|\Pr[A(z)=1:z\leftarrow D_1]-\Pr[A(z)=1:z\leftarrow D_2]\bigr|\le\operatorname{negl}(\lambda)
$$

를 만족하면 계산적으로 구별 불가능하다.

**(b)** HVZK는 프로토콜을 따르는 검증자 $V$ 하나만 상대한다. $\exists\,\mathsf{Sim}$, $\forall u\in L$에 대해 $\mathrm{view}_V(P,V)[u]\approx\mathsf{Sim}(u,1^\lambda)$다. Full ZK는 모든 다항시간 검증자를 상대한다. $\forall V^*$, $\exists\,\mathsf{Sim}$, $\forall u\in L$에 대해 $\mathrm{view}_{V^*}(P,V^*)[u]\approx\mathsf{Sim}(u,1^\lambda)$다. 시뮬레이터가 $V^*$에 따라 달라져도 된다. 정직한 검증자는 $b$를 $s$와 무관하게 뽑지만, $V^*$는 $s$를 보고 $b$를 정할 수 있다는 점이 다르다.

**(c)**

1. $V^*$의 난수 테이프 $\rho$를 뽑아 고정하고 시작 상태를 저장한다.
2. $b\in\{0,1\}$을 추측하고 $z$를 무작위로 뽑아, $b=1$이면 $s=z^2$, $b=0$이면 $s=z^2y^{-1}$로 만든다.
3. $s$를 $V^*$에게 주고 실제 질문 $b'$을 받는다.
4. $b'=b$이면 $(s,b,z,\rho)$를 출력한다. 다르면 $\rho$를 유지한 채 $V^*$를 되감고 2부터 새 $b,z$로 다시 한다.

$y$가 제곱잉여이므로 $s$의 분포는 $b$가 0이든 1이든 균등한 제곱잉여로 같다. 그래서 $s$는 추측 $b$를 드러내지 않고, $V^*$가 어떤 전략으로 $b'$을 정하든 $\Pr[b'=b]=1/2$이다. 기대 시도 횟수는 2번이다.

**(d)**

| | 시뮬레이터 | 추출기 |
| --- | --- | --- |
| 상대 | 검증자 $V^*$ | 증명자 $P^*$ |
| 만드는 것 | 실제 view와 구별되지 않는 분포의 표본 | 유효한 witness |
| 보장하는 성질 | 영지식성 | 지식 증명(proof of knowledge) |
| 되감아서 하는 일 | 추측이 맞을 때까지 다시 시도 | 같은 첫 메시지에 다른 질문을 준다 |

둘 다 상대를 되감는 권한을 쓴다. 실제 대화에는 없는 권한이므로, 실제 검증자가 witness를 뽑아내거나 실제 증명자가 질문을 미리 아는 일은 생기지 않는다. 그래서 두 알고리즘이 함께 존재해도 모순이 아니다.

**(e)** 순차 반복에서는 라운드마다 따로 되감으면 되므로 기대 시도 횟수가 모두 합해 $2k$번이다. 병렬 반복에서는 $k$개의 질문을 한꺼번에 맞혀야 하므로 한 번에 성공할 확률이 $2^{-k}$이고 기대 시도 횟수가 $2^k$번이 된다. 따라서 $k=\lambda$이면 이 방식은 기대 다항시간에 끝나지 않는다.

더 자세한 답안: 7, 8, 10, 11, 12번 문제

</details>

**문제 3. Plonk (25점)**

공개 입력이 $x_1=2$, $x_2=3$, 비밀이 $w_1=4$이고, 증명할 식은 $(x_1\cdot w_1)(w_1+x_2)=56$이다. 게이트 0은 $x_1\cdot w_1$, 게이트 1은 $w_1+x_2$, 게이트 2는 두 결과의 곱이다. 입력 번호는 $x_1,x_2,w_1$ 순서다. $p>56$이고 $\mathbb F_p$에 필요한 단위근이 있다고 한다.

- (a) 계산 trace를 표로 쓰고, 이를 다항식 $T$로 인코딩할 때의 $|C|,|I|,d$와 각 값이 놓이는 점을 쓰라. (7점)
- (b) Selector $S$의 값과 gate identity를 쓰고, 세 게이트에서 확인하라. (5점)
- (c) 배선 제약을 모두 쓰고 순열 $W$의 cycle을 구하라. 모든 점에서 $T(y)=T(W(y))$이면 배선이 맞는 이유는 무엇인가? (6점)
- (d) $T$가 만족해야 하는 네 조건과 각각을 검사하는 도구를 쓰라. (4점)
- (e) $w_1$을 모르는 증명자가 입력 칸에 $w_1=0$을 넣고, 게이트 행을 차례로 $(2,0,0)$, $(0,3,3)$, $(8,7,56)$으로 채웠다. 어느 검사에서 걸리는가? (3점)

<details><summary>모의시험 2회 문제 3 답안</summary>

**(a)** $|C|=3$, $|I|=3$, $d=3|C|+|I|=12$이고 $\omega$는 원시 12차 단위근이다. 입력 $\#j$는 $\omega^{-j}$에, 게이트 $l$의 왼쪽 입력·오른쪽 입력·출력은 $\omega^{3l},\omega^{3l+1},\omega^{3l+2}$에 놓는다.

| 행 | 첫째 | 둘째 | 셋째 |
| --- | --- | --- | --- |
| 입력 $(x_1,x_2,w_1)$ | $T(\omega^{-1})=2$ | $T(\omega^{-2})=3$ | $T(\omega^{-3})=4$ |
| 게이트 0 ($\times$) | $T(\omega^0)=2$ | $T(\omega^1)=4$ | $T(\omega^2)=8$ |
| 게이트 1 ($+$) | $T(\omega^3)=4$ | $T(\omega^4)=3$ | $T(\omega^5)=7$ |
| 게이트 2 ($\times$) | $T(\omega^6)=8$ | $T(\omega^7)=7$ | $T(\omega^8)=56$ |

증명자는 이 12개 점을 보간해 $T$를 얻고, $\langle T\rangle$를 보낸다. 보간은 NTT로 $O(d\log d)$다.

**(b)** 덧셈이면 1, 곱셈이면 0이므로 $S(\omega^0)=0$, $S(\omega^3)=1$, $S(\omega^6)=0$이다. $S$는 회로에만 의존해 setup에서 정해진다. $y\in\Omega_{\mathrm{gates}}=\{1,\omega^3,\omega^6\}$에서

$$
S(y)\bigl[T(y)+T(\omega y)\bigr]+\bigl(1-S(y)\bigr)T(y)T(\omega y)=T(\omega^2y)
$$

가 성립해야 한다. 게이트 0은 $2\cdot4=8$, 게이트 1은 $4+3=7$, 게이트 2는 $8\cdot7=56$으로 모두 맞다.

**(c)**

| 제약 | 뜻 | 값 |
| --- | --- | --- |
| $T(\omega^{-1})=T(\omega^0)$ | $x_1$이 게이트 0으로 | 2 |
| $T(\omega^{-2})=T(\omega^4)$ | $x_2$가 게이트 1로 | 3 |
| $T(\omega^{-3})=T(\omega^1)=T(\omega^3)$ | $w_1$이 게이트 0과 1로 | 4 |
| $T(\omega^2)=T(\omega^6)$ | 게이트 0의 출력이 게이트 2로 | 8 |
| $T(\omega^5)=T(\omega^7)$ | 게이트 1의 출력이 게이트 2로 | 7 |

묶음마다 한 칸씩 돌리면 cycle은 $(\omega^{-1}\ \omega^0)$, $(\omega^{-2}\ \omega^4)$, $(\omega^{-3}\ \omega^1\ \omega^3)$, $(\omega^2\ \omega^6)$, $(\omega^5\ \omega^7)$, $(\omega^8)$이다. 길이의 합은 $2+2+3+2+2+1=12=d$다. 모든 $y$에서 $T(y)=T(W(y))$이면 cycle을 따라 각 값이 다음 값과 같으므로 한 묶음의 값이 모두 같고, 그것이 곧 배선 제약이다.

**(d)**

1. 공개 입력이 맞다: $\Omega_{\mathrm{inp}}=\{\omega^{-1},\omega^{-2}\}$에서 $T-v=0$, ZeroTest. $v$는 검증자가 공개 입력으로 직접 보간한다.
2. 게이트 계산이 맞다: $\Omega_{\mathrm{gates}}$에서 gate identity, ZeroTest.
3. 배선이 맞다: $\Omega$ 전체에서 $T(y)=T(W(y))$, 지정 순열 검사.
4. 출력이 맞다: $T(\omega^8)=56$, 한 점 평가. $56$을 빼서 0으로 만든 것과 같다.

**(e)** 배선 검사에서만 걸린다. 공개 입력 칸은 $(2,3)$으로 맞고, 세 행은 $2\cdot0=0$, $0+3=3$, $8\cdot7=56$으로 gate identity를 만족하고, 출력도 56이다. 그러나 게이트 0의 출력 $T(\omega^2)=0$과 게이트 2의 왼쪽 입력 $T(\omega^6)=8$이 다르고, $T(\omega^5)=3$과 $T(\omega^7)=7$도 다르다. 게이트 검사는 한 행 안의 세 칸만 보므로 행 사이의 연결은 배선 검사가 맡는다.

더 자세한 답안: 40, 41, 42, 43, 44번 문제

</details>

**문제 4. MPC의 안전성과 Oblivious Transfer (25점)**

- (a) 실제-이상 패러다임으로 "프로토콜이 안전하다"를 설명하고, 안전성을 보이려면 무엇을 제시해야 하는지 쓰라. (5점)
- (b) 준정직 안전성의 정의에서 실제 실험과 이상 실험의 출력을 쓰고, 정직한 참여자의 출력까지 비교하는 이유를 쓰라. (6점)
- (c) Secure sum에서 $P_1$은 $a=x_1+r$을 $P_2$에게, $P_2$는 $b=a+x_2$를 $P_3$에게, $P_3$은 $s=b+x_3$을 $P_1$에게 보내고, $P_1$이 $s-r$을 발표한다. 계산은 모두 법 $M$에서 한다. $M=100$, $x_1=30$, $x_3=25$, $r=85$이고 악의적인 $P_2$가 $b=40$을 보냈다. 시뮬레이터가 추출하는 $P_2$의 입력과 두 세계의 발표값을 구하라. 이것이 공격으로 치지 않는 이유는 무엇인가? (5점)
- (d) 공개키 암호로 만드는 1-out-of-2 OT의 메시지를 순서대로 쓰고, 송신자가 부패한 경우와 수신자가 부패한 경우에 왜 안전한지 각각 시뮬레이터로 설명하라. (6점)
- (e) 수신자가 악의적이면 (d)의 프로토콜은 어떻게 깨지는가? (3점)

<details><summary>모의시험 2회 문제 4 답안</summary>

**(a)** 이상 세계에서는 모두가 입력을 신뢰할 수 있는 제삼자 $T$에게 보내고 $T$가 계산한 출력만 받는다. 여기서는 프라이버시, 정확성, 입력 독립성이 저절로 성립한다. 실제 세계에서 공격자가 할 수 있는 일이 모두 이상 세계에서도 할 수 있는 일이면 프로토콜은 안전하다. 이것을 보이려면 **시뮬레이터를 제시한다.** 준정직한 경우, 부패한 참여자의 입력과 출력만으로 실제 view와 구별되지 않는 view를 만들면, 실제 view에는 그 입력과 출력에서 나오는 것 이상이 없다.

**(b)** 부패한 참여자의 집합을 $C$라 한다.

- 실제: 모두 프로토콜을 정직하게 실행하고 $\bigl(\{V_i\mid i\in C\},\ (y_1,\ldots,y_n)\bigr)$을 출력한다.
- 이상: $(y_1,\ldots,y_n)\leftarrow\mathcal F(x_1,\ldots,x_n)$을 계산하고 $\bigl(\mathsf{Sim}(C,\{(x_i,y_i)\mid i\in C\}),\ (y_1,\ldots,y_n)\bigr)$을 출력한다.

PPT 시뮬레이터 하나가 모든 $C$와 모든 입력에 대해 두 분포를 구별할 수 없게 만들면 안전하다.

출력을 함께 비교하는 첫째 이유는 정확성이다. 프로토콜의 출력이 $\mathcal F$의 출력과 같아야 한다는 것이 정의 안에 들어온다. 둘째 이유는 view와 출력의 관계다. $\mathcal F$가 $P_1$에게만 무작위 비트 $r$을 주는데, 프로토콜에서는 $P_1$이 $r$을 뽑아 출력하고 $P_2$에게도 보낸다고 하자. $P_2$의 view만 보면 무작위 비트 하나이므로 시뮬레이터가 흉내 낼 수 있다. 그러나 실제에서는 그 비트가 $P_1$의 출력과 항상 같고, 이상에서는 절반만 같다. 함께 비교해야 이 누출이 드러난다.

**(c)** $a=30+85=115\equiv15$다. 시뮬레이터가 추출하는 입력은

$$
x_2'=b-a=40-15=25
$$

다. 실제 세계에서는 $s=40+25=65$이고 발표값은 $(65-85)\bmod 100=80$이다. 이상 세계에서는 $T$가 $30+25+25=80$을 계산한다. 두 값이 같다. $P_2$가 어떤 $b$를 보내든 그 효과는 입력 $x_2'$을 고른 것과 같고, 이상 세계에서도 $P_2$는 자기 입력을 마음대로 낼 수 있으므로 공격이 아니다.

**(d)** 송신자 $S$는 $x_0,x_1\in\{0,1\}^\ell$을, 수신자 $R$은 $b$를 갖는다.

1. $R$이 $(sk,pk)$를 생성하고, 비밀키를 모르는 무작위 공개키 $pk'$을 뽑는다. $pk_b=pk$, $pk_{1-b}=pk'$으로 놓아 $(pk_0,pk_1)$을 보낸다.
2. $S$가 $e_0=\mathsf{Enc}_{pk_0}(x_0)$, $e_1=\mathsf{Enc}_{pk_1}(x_1)$을 보낸다.
3. $R$이 $sk$로 $e_b$를 복호화해 $x_b$를 얻는다.

송신자가 부패한 경우 $S$가 받는 것은 공개키 두 개뿐이다. 시뮬레이터는 무작위 공개키 두 개를 준다. 생성한 키와 무작위로 뽑은 키를 구별할 수 없으므로 실제 view와 구별되지 않고, $S$는 $b$를 알 수 없다.

수신자가 부패한 경우 시뮬레이터는 $b$와 $x_b$만 안다. $(sk,pk)$와 $pk'$을 그대로 만들고 $e_b=\mathsf{Enc}_{pk}(x_b)$, $e_{1-b}=\mathsf{Enc}_{pk'}(0^\ell)$을 준다. $R$의 view에는 $pk'$를 뽑은 난수도 포함된다. 이 난수가 주어져도 비밀키가 드러나지 않고, $x_{1-b}$와 $0^\ell$의 암호문 분포가 계산적으로 구별 불가능해야 한다.

**(e)** 악의적인 $R$은 키 쌍을 둘 다 직접 생성해 $(pk_0,pk_1)$을 보낸다. 그러면 두 비밀키를 모두 알아 $x_0$과 $x_1$을 다 얻는다. $S$는 생성한 키와 무작위 키를 구별할 수 없으므로 알아채지 못한다. 이상 세계에서는 $R$이 하나만 받을 수 있으므로 이 프로토콜은 악의적인 수신자에 대해 안전하지 않다. (d)의 논증은 $R$이 키 하나를 정말로 비밀키 없이 뽑는다는 것, 곧 준정직에 기대고 있었다.

더 자세한 답안: 46, 47, 48, 50, 52, 55, 56번 문제

</details>

## 참고 자료

중앙대학교 인공지능보안(이준우 교수) 강의를 바탕으로 했다. 내용 정리는 강의 자료를, 문제와 답안은 강의를 정리한 아래 글들을 바탕으로 만들었다. 답안의 근거와 더 자세한 설명은 각 글에 있다.

- [13. NP Proofs, Witnesses, and Zero Knowledge](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/)
- [14. Interactive Proofs: Quadratic Residuosity and Soundness Amplification](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/)
- [15. Zero Knowledge Proof (2)](/posts/ai-security-zero-knowledge-proof-2/)
- [16. Introduction to SNARK](/posts/ai-security-introduction-to-snark/)
- [17. KZG Commitments and Polynomial IOPs](/posts/ai-security-week9-kzg-and-polynomial-iop/)
- [18. Plonk의 ZeroTest, 누적곱과 순열 검사](/posts/ai-security-week11-plonk-proof-gadgets/)
- [19. Plonk의 지정 순열 검사와 전체 Poly-IOP](/posts/ai-security-week12-plonk-poly-iop/)
- [20. 다자간 계산(MPC)의 정의와 실제-이상 패러다임](/posts/ai-security-introduction-to-mpc/)
- [21. Oblivious Transfer와 Garbled Circuit](/posts/ai-security-garbled-circuit/)
