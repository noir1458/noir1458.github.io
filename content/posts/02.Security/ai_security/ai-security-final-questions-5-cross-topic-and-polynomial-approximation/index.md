---
title: '인공지능보안 기말대비 서술형 예상 문제 5: 종합 문제와 다항식 근사'
slug: ai-security-final-questions-5-cross-topic-and-polynomial-approximation
publishedAt: '2026-12-02T14:00:00+09:00'
categories: Modern Cryptography
tags: [기말대비, Zero-Knowledge Proof, SNARK, MPC, Polynomial Approximation, Chebyshev, 인공지능보안]
description: '시뮬레이터, 고정 순서와 건전성, 회로에서 SNARK 증명까지의 흐름, 동형암호·MPC·SNARK의 비교처럼 여러 글을 잇는 종합 문제와, 활성함수의 다항식 근사와 Baby-step/Giant-step 평가 문제를 모범 답안과 함께 묶었다.'
math: true
draft: false
---

학기 후반에 다룬 내용을 서술형 문제로 다시 묶은 다섯 편 가운데 마지막 편이다. 앞의 네 편은 주제별로 나누어 물었다. 이번 편의 첫 절은 여러 글의 내용을 한 답안으로 이어야 하는 문제다. 시뮬레이터가 영지식 증명과 MPC에서 맡는 일, 건전성이 기대는 고정 순서, 회로에서 SNARK 증명까지의 전체 흐름, 동형암호·MPC·SNARK의 비교를 묻는다. 나머지 세 절은 동형암호로 활성함수를 계산할 때 쓰는 다항식 근사를 다룬다. 동형암호 단원의 끝에 놓인 주제여서 이 편에 함께 넣었다.

주제마다 따로 정리한 글이 있고 그 글 끝에 복습문제가 있다. 여기 모은 문제는 그것과 겹치지 않게 새로 만든 것으로, 답안을 처음부터 끝까지 직접 써 보는 데 쓴다. 정의는 조건과 양화사의 순서까지, 프로토콜은 누가 무엇을 언제 보내는지까지 적어야 답이 된다.

문제는 10개이고 답안은 접어 두었다. 문제를 읽고 답을 먼저 쓴 다음 펴서 맞춰 본다. 답안 끝의 링크는 원래 글에서 그 내용을 설명하는 절이다. 문제 앞의 표시는 유형을 나타낸다.

| 표시 | 묻는 것 |
| --- | --- |
| [정의] | 용어와 성질의 정의. 조건, 양화사의 순서, 확률이 무엇에 대한 것인지까지 적는다 |
| [비교] | 두 개념의 차이. 같은 기준으로 나란히 놓는다 |
| [흐름] | 프로토콜이나 알고리즘의 순서. 누가 무엇을 만들어 누구에게 보내는지 적는다 |
| [유도] | 왜 성립하는지를 식이나 논증으로 보인다 |
| [계산] | 작은 숫자로 직접 실행한다 |
| [종합] | 여러 글의 내용을 한 답안으로 잇는다 |

문제는 모두 이 글을 쓰면서 만든 것이고 기출문제가 아니다. 계산 문제의 숫자는 원래 글의 예제와 다르게 골랐고, 답은 따로 계산해 확인했다.

| 편 | 범위 | 바탕이 된 글 |
| --- | --- | --- |
| 1 | [영지식 증명](/posts/ai-security-final-questions-1-zero-knowledge-proof/) | 13·14·15번 글 |
| 2 | [SNARK와 KZG](/posts/ai-security-final-questions-2-snark-and-kzg/) | 16·17번 글 |
| 3 | [Plonk](/posts/ai-security-final-questions-3-plonk/) | 18·19번 글 |
| 4 | [MPC와 Garbled Circuit](/posts/ai-security-final-questions-4-mpc-and-garbled-circuit/) | 20·21번 글 |
| 5 | 종합 문제와 다항식 근사 (이 글) | 12번 글과 앞의 네 편이 다룬 글 전부 |

## 1. 여러 글을 잇는 문제

<details><summary>1. [종합] 영지식 증명의 시뮬레이터와 다자간 계산(MPC)의 시뮬레이터를 비교하라. 각각 누구의 view를 무엇만 가지고 만드는지, 시뮬레이터가 존재한다는 것이 왜 "더 알아낸 것이 없다"는 뜻이 되는지 쓰고, HVZK와 full ZK의 구별을 준정직 안전성과 악의적 안전성의 구별과 나란히 놓아 서술하라.</summary>

두 정의는 같은 방법을 쓴다. 숨겨야 할 것을 받지 않은 알고리즘이 공격자가 본 것과 구별되지 않는 것을 만들 수 있으면, 공격자가 본 것에는 숨겨야 할 것에 대한 정보가 없다고 본다.

| | 영지식 증명 | MPC (준정직) |
| --- | --- | --- |
| 누구의 view를 만드는가 | 검증자 | 부패한 참여자들 |
| 시뮬레이터가 받는 것 | 공개 입력(statement)뿐. Witness는 받지 않는다 | 부패한 참여자들의 입력과 출력뿐. 정직한 참여자의 입력은 받지 않는다 |
| 얻는 결론 | 검증자는 주장이 참이라는 것만 안다 | 공격자는 자기 출력까지만 안다 |

**시뮬레이터가 존재한다는 것의 뜻.** 공격자가 실제 view에서 어떤 값을 효율적으로 계산해 낸다면, 먼저 시뮬레이터로 view를 만든 다음 같은 계산을 해도 구별할 수 없는 결과가 나온다. 그런데 시뮬레이터는 witness도, 정직한 참여자의 입력도 받지 않았다. 따라서 그 계산 능력은 프로토콜의 메시지가 새로 준 것이 아니다. 영지식에서는 증명자가 알려 준 비밀 덕분이 아니라는 말이 되고, MPC에서는 프로토콜의 메시지에 부패한 참여자들의 입력과 출력에서 계산할 수 없는 정보가 들어 있지 않다는 말이 된다.

**상대가 규칙을 따르는가.**

| | 규칙을 따르는 상대 | 규칙을 벗어나는 상대 |
| --- | --- | --- |
| 영지식 증명 | HVZK. 정해진 절차를 따르는 $V$. $\exists S$ | full ZK. 임의의 PPT 검증자 $V^*$. $\forall V^*\ \exists S_{V^*}$ |
| MPC | 준정직 안전성. 프로토콜을 따르는 공격자. $\exists\,\mathsf{Sim}\ \forall C$ | 악의적 안전성. 임의로 벗어나는 공격자. $\forall\mathcal A\ \exists\,\mathsf{Sim}$ |

규칙을 따르는 상대에 대해서는 시뮬레이터 하나가 모든 경우를 처리하고, 규칙을 벗어나는 상대에 대해서는 시뮬레이터가 그 상대에 의존해도 된다. 규칙을 따른다는 가정 위에 세운 논증은 그 가정이 깨지면 쓸 수 없다. QR 프로토콜의 정직한 검증자용 시뮬레이터는 $b$를 마음대로 고르는데, $V^*$가 첫 메시지를 보고 고르는 질문과 맞지 않으면 그 기록은 $V^*$의 view가 아니다. 공개키 암호로 만든 OT의 수신자 시뮬레이터도 수신자가 정해진 대로 키 하나를 비밀키 없이 뽑는다는 데 기대고, 키 쌍을 두 개 생성하는 악의적인 수신자에게는 통하지 않는다.

**같은 도구가 다시 쓰이는 곳.** 악의적인 검증자에 대한 영지식 시뮬레이터는 질문을 추측해 첫 메시지를 만들고, 추측이 틀리면 $V^*$를 되감는다. MPC의 악의적 시뮬레이터는 공격자 $\mathcal A$를 자기 안에서 실행하면서 공격자의 유효 입력을 추출해야 하고, 그 수단 가운데 하나가 되감기다. $\mathcal A$를 같은 상태에서 서로 다른 challenge로 두 번 실행하는 것으로, QR의 추출기가 같은 첫 메시지에 대한 두 응답에서 witness를 계산한 것과 같은 방법이다. 되감기는 보안 증명 안에서 시뮬레이터에게만 주어지는 권한이고 실제 참여자가 가지는 능력이 아니다.

**다른 점.** 영지식 증명에서 비밀을 가진 참여자는 증명자 하나이고 검증자에게는 비밀 입력이 없다. MPC에서는 모든 참여자가 비밀 입력을 가지고 출력을 받는다. 그래서 MPC의 정의는 view만이 아니라 view와 출력의 결합분포를 비교하고, 악의적 안전성에서는 부패한 참여자의 입력을 시뮬레이터가 정해 이상 세계의 제삼자에게 낸다.

**빠뜨리기 쉬운 것.** 시뮬레이터는 공격을 수행하는 주체가 아니라 정의에 등장하는 알고리즘이다. 시뮬레이터가 무엇을 받지 않는지를 적어야 정의가 된다. 영지식에서는 witness, MPC에서는 정직한 참여자의 입력이다.

자세한 설명: 15번 글 [시뮬레이션으로 영지식성(zero-knowledge)을 정의한다](/posts/ai-security-zero-knowledge-proof-2/#시뮬레이션으로-영지식성zero-knowledge을-정의한다), [HVZK와 full ZK](/posts/ai-security-zero-knowledge-proof-2/#hvzk와-full-zk), 20번 글 [시뮬레이터: 이상 세계의 공격자](/posts/ai-security-introduction-to-mpc/#시뮬레이터-이상-세계의-공격자), [블랙박스 시뮬레이션, 되감기, trapdoor](/posts/ai-security-introduction-to-mpc/#블랙박스-시뮬레이션-되감기-trapdoor), 21번 글 [악의적인 수신자에게는 깨진다](/posts/ai-security-garbled-circuit/#악의적인-수신자에게는-깨진다)

</details>

<details><summary>2. [종합] 건전성이 "증명자가 먼저 고정하고, 그 뒤에 무작위 질문을 받는다"는 순서에 기대는 것을 QR 프로토콜, 무작위 한 점 다항식 검사, Plonk, Fiat-Shamir 변환에서 차례로 설명하라. 영지식 시뮬레이터가 witness 없이 통과하는 기록을 만드는 것이 이 순서와 어떤 관계인지도 쓰라.</summary>

1. **QR 프로토콜.** $P$가 첫 메시지 $s$를 보낸 뒤에 $V$가 공정한 비트 $b$를 고른다. 거짓인 입력에서는 같은 $s$로 두 질문을 모두 통과할 수 없으므로 한 라운드의 수락 확률이 최대 $1/2$이다. 질문을 미리 알면 이 논증이 무너진다. $b=1$을 미리 알면 임의의 $t\in\mathbb Z_N^*$로 $s=t^2$, $z=t$를 준비하고, $b=0$을 미리 알면 $s=t^2y^{-1}$, $z=t$를 준비하면 된다. 어느 쪽에도 witness가 필요하지 않다.
2. **무작위 한 점 다항식 검사.** 0이 아닌 차수 $d$ 이하의 다항식은 근이 최대 $d$개이므로, 다항식을 먼저 고정한 뒤 $r$를 $\mathbb F_p$에서 균등하게 뽑으면 $\Pr_r[f(r)=0]\le d/p$다. $r$를 먼저 공개하고 다항식을 고르게 하면 $h(X)=X-r$ 같은 0이 아닌 다항식이 항상 $h(r)=0$을 만족한다. 그래서 증명자가 commitment를 먼저 보내고 그다음에 $r$를 정한다. 같은 commitment를 다른 다항식으로 열 수 없다는 binding이 "먼저 고정했다"를 뜻하게 해 준다.
3. **Plonk.** 고정 순서는 세 겹이다. $S,W$는 setup에서, $T$는 $\beta,\gamma$보다 먼저, 누적곱 $t$와 몫들은 평가점 $r$보다 먼저 고정한다. $\beta,\gamma$를 본 뒤 $T$를 고를 수 있으면 한 점에서만 곱이 맞는 표를 만들 수 있다.
4. **Fiat-Shamir 변환.** 검증자가 없으므로 질문을 공개 입력과 앞선 메시지들의 해시로 정한다. 해시 입력에 이전 commitment와 메시지가 순서대로 빠짐없이 들어가야 질문이 그것들에 따라 정해진다. 다만 증명자는 commitment 후보를 여러 개 만들어 해시해 보며 유리한 질문을 찾을 수 있고(grinding), 단순한 무작위 다항식 검사의 직관에서는 $Q$번의 시도에 대해 오류가 대략 $Q\cdot d/p$만큼 커질 수 있다. 원래 검사의 오류가 충분히 작아야 하는 이유다. 오류가 $1/2$인 한 비트 질문을 그대로 해시로 바꾸면, 원하는 $b$와 $z$를 먼저 정해 $s$를 만들고 해시가 낸 비트가 $b$와 같을 때 제출하는 방법이 평균 두 번의 시도로 성공한다.
5. **시뮬레이터와의 관계.** 영지식 시뮬레이터는 이 순서를 뒤집는다. QR의 정직한 검증자용 시뮬레이터는 $b$와 $z$를 먼저 고르고 $s=z^2y^{b-1}\bmod N$을 역산한다. 완성된 기록을 오프라인으로 쓰기 때문에 가능한 일이다. 실제 증명자는 $s$를 보낸 다음에야 $b$를 받고, 질문이 온 뒤에는 첫 메시지를 바꿀 수 없다. 그래서 witness 없이 통과하는 기록을 만들 수 있다는 것(영지식성)과 거짓인 입력이 실제 대화를 통과하기 어렵다는 것(건전성)이 함께 성립한다. 악의적인 검증자에 대해서는 질문을 추측해 첫 메시지를 만들고 틀리면 되감는다.

**빠뜨리기 쉬운 것.** 1과 4의 마지막 문장은 같은 계산이다. 질문을 먼저 정하고 첫 메시지를 맞추는 방법은 시뮬레이터에게는 허용된 권한이고, 실제 증명자가 쓸 수 있게 되면 공격이다. 한 비트 질문의 프로토콜에 Fiat-Shamir를 그대로 적용하면 증명자가 그 방법을 쓸 수 있게 된다.

자세한 설명: 14번 글 [질문을 먼저 알려 주면 왜 실패하는가](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#8-질문을-먼저-알려-주면-왜-실패하는가), 15번 글 [시뮬레이터가 건전성(soundness)을 깨뜨리지 않는 이유](/posts/ai-security-zero-knowledge-proof-2/#시뮬레이터가-건전성soundness을-깨뜨리지-않는-이유), 17번 글 [무작위 지점 하나로 항등식을 검사하는 이유](/posts/ai-security-week9-kzg-and-polynomial-iop/#무작위-지점-하나로-항등식을-검사하는-이유), [Grinding 때문에 원래 오류가 작아야 한다](/posts/ai-security-week9-kzg-and-polynomial-iop/#grinding-때문에-원래-오류가-작아야-한다), 19번 글 [끝까지 유지해야 하는 조건](/posts/ai-security-week12-plonk-poly-iop/#끝까지-유지해야-하는-조건)

</details>

<details><summary>3. [종합] 회로 C와 공개 입력 x, witness w에서 출발해 Plonk Poly-IOP를 KZG와 Fiat-Shamir로 옮긴 SNARK의 증명이 만들어지고 검증되기까지를 한 흐름으로 쓰라. 증명의 간결성, 비대화형, 지식 건전성이 그 흐름의 어느 구성요소에서 나오는지도 밝혀라.</summary>

1. **계산을 회로로 쓴다.** 검증할 계산을 체 $\mathbb F_p$ 위의 산술회로 $C$로 나타내고, 공개 입력 $x$와 witness $w$에 대해 $C(x,w)=0$을 증명할 관계로 삼는다.
2. **회로를 전처리한다.** $\mathrm{Setup}(C)$가 게이트의 종류를 담은 selector $S$와 배선을 담은 순열 $W$를 계산해 고정한다. 회로에만 의존하고 비밀을 쓰지 않으므로 untrusted setup이다. PCS의 매개변수 생성은 이것과 별개의 단계이고, KZG는 비밀 $\tau$를 쓰는 setup이 필요하다.
3. **Trace를 다항식 하나에 담는다.** 증명자가 $x,w$로 회로를 계산해 모든 입력과 각 게이트의 왼쪽 입력, 오른쪽 입력, 출력을 표로 적고, 크기 $d=3\lvert C\rvert+\lvert I\rvert$인 $\Omega$의 점들에 배치해 보간한 다항식 $T$를 고정한다.
4. **$T$가 올바른 trace임을 네 조건으로 나눈다.** 공개 입력이 맞는가(ZeroTest), 모든 게이트가 gate identity를 만족하는가(ZeroTest), 배선으로 이어진 칸의 값이 같은가(지정 순열 검사), 출력이 맞는가(평가 한 번)다.
5. **각 검사를 무작위 한 점의 다항식 항등식으로 바꾼다.** ZeroTest는 소멸다항식으로 나눈 몫을, 지정 순열 검사는 challenge $\beta,\gamma$를 받은 뒤 비율의 누적곱 $t$와 몫을 증명자가 고정하게 하고, 검증자가 무작위 평가점 $r$에서 필요한 값들을 질의해 항등식을 확인한다. 여기까지가 Poly-IOP이고, 증명자가 보내는 것은 다항식의 oracle이다.
6. **Oracle을 commitment로 바꾼다.** $\langle T\rangle,\langle S\rangle,\langle W\rangle$와 도구의 추가 oracle을 KZG commitment로, oracle 질의를 평가값과 평가 증명으로 바꾼다. 평가 증명은 $f(X)-v$를 $X-u$로 나눈 몫의 commitment이고 검증자는 pairing 식 하나로 확인한다.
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

<details><summary>4. [종합] 동형암호를 쓰는 외주 계산, 다자간 계산(MPC), SNARK를 쓰는 검증 가능한 계산을 비교하라. 데이터의 주인과 계산하는 주체가 누구인지, 각 기술이 보장하려는 것이 무엇인지, 비용이 어디에 드는지를 포함할 것.</summary>

| | 외주 계산 (동형암호) | 다자간 계산 (MPC) | 검증 가능한 계산 (SNARK) |
| --- | --- | --- | --- |
| 데이터의 주인 | 한 참여자 | 모든 참여자 | 증명자가 witness를 가진다 |
| 계산하는 주체 | 데이터를 볼 수 없는 서버 | 데이터의 주인들 자신. 프로토콜을 함께 실행한다 | 증명자. 검증자는 계산을 다시 하지 않고 증명을 검사한다 |
| 보장하려는 것 | 서버가 아무것도 알지 못한다 | 각 참여자가 출력 이외에는 아무것도 알지 못한다 | 정한 관계와 계산 규칙에 맞는 결과라는 것. zk-를 더하면 witness도 드러나지 않는다 |
| 대표적인 도구 | 동형암호 | garbled circuit, secret sharing | Poly-IOP, 다항식 commitment, Fiat-Shamir |

**외주 계산과 MPC.** 둘 다 비밀을 유지한 채 계산하는 방법이다. 외주 계산에서 서버는 데이터를 암호문으로만 받아 계산하고 결과도 암호문으로 돌려준다. MPC에서는 모든 참여자가 데이터의 주인이면서 동시에 계산하는 주체다. 비용 구조가 다르다. FHE는 주고받는 데이터가 적은 대신 계산이 무겁고, MPC는 계산이 가벼운 대신 통신량이 회로 크기에 따라 늘어난다. 어느 것이 나은지는 계산 비용과 대역폭 비용의 상대적인 크기에 달려 있다.

**영지식 증명·SNARK와 MPC.** 영지식 증명에서 비밀을 가진 참여자는 증명자 하나다. 검증자는 주장이 참이라는 사실 말고는 아무것도 알지 못한다. MPC는 모든 참여자가 비밀 입력을 가진 대칭적인 상황을 다룬다.

**SNARK가 더하는 것.** 검증 가능한 계산에서는 계산을 수행하는 주체와 결과를 신뢰할지 결정하는 주체가 나뉜다. 큰 계산이라고 해서 모든 검증자가 그만큼 다시 실행해야 하는 것은 아니다. 다만 증명자의 작업량, 증명 생성 시간, 검증 시간, 공개 입력 크기는 서로 다른 비용이고, 검증 비용이 줄어든다고 시스템 전체의 계산량이 줄어드는 것은 아니다. 숨기는 성질은 선택 사항이다. SNARK는 지식 건전성을 요구하고, zk-SNARK가 되어야 영지식성도 요구한다.

**빠뜨리기 쉬운 것.** 계산이 규칙대로 수행되었다는 보장과 그 결과가 좋은 결과라는 것은 다르다. 검증 가능한 추론이 보장하는 것은 정한 모델과 계산 규칙에 맞는 출력이고, 예측의 진실성이나 공정성, 일반화 성능은 따라오지 않는다.

자세한 설명: 20번 글 [외주 계산과 다자간 계산](/posts/ai-security-introduction-to-mpc/#외주-계산과-다자간-계산), [영지식 증명에서 MPC로](/posts/ai-security-introduction-to-mpc/#영지식-증명에서-mpc로), 16번 글 [계산보다 검증을 싸게 하기](/posts/ai-security-introduction-to-snark/#계산보다-검증을-싸게-하기), [성질을 나눠서 확인하기](/posts/ai-security-introduction-to-snark/#7-성질을-나눠서-확인하기)

</details>

## 2. 활성함수를 다항식으로 근사하기

<details><summary>5. [정의] 동형암호로 신경망의 활성함수를 계산할 때 다항식 근사를 쓰는 이유를 서술하고, 근사 계수를 정하는 단계와 암호문에서 평가하는 단계가 각각 무엇을 줄이려 하는지 구별하라.</summary>

뉴런은 입력의 가중합 $z=w_1x_1+w_2x_2+w_3x_3+b$에 활성함수를 적용해 $y=f(z)$를 낸다. 이 비선형성이 신경망이 비선형 결정 경계를 학습하게 한다.

비선형이라는 이유만으로 동형암호에서 계산할 수 없는 것은 아니다. 제곱은 암호문 곱으로 계산할 수 있다. 다항식 근사가 필요한 대상은 ReLU $\max(0,x)$나 Sigmoid $1/(1+e^{-x})$처럼 비교·분기나 지수·나눗셈을 포함하는 함수다. 이런 함수를 정해진 입력 범위에서

$$
f(x)\approx p(x),\qquad p(x)=\sum_{j=0}^d a_jx^j
$$

로 바꾸면 덧셈과 곱셈으로 평가할 수 있는 형태가 된다.

과정은 두 단계이고 줄이려는 것이 서로 다르다. 첫 단계는 목표 함수와 근사 구간을 바탕으로 계수를 정하는 일이며, 여기서는 근사 오차를 줄인다. 이 계수 탐색은 공개된 목표 함수와 구간으로 미리 수행하고, 암호화된 입력을 복호화해서 하는 일이 아니다. 둘째 단계는 평가자가 암호화된 입력에서 $p(x)$를 계산하는 일이며, 여기서는 암호문 곱의 횟수와 곱셈 깊이를 줄인다. 암호문에 $\boldsymbol x=(x_0,\ldots,x_{n-1})$를 넣으면 각 슬롯에 독립적으로 $p(x_i)$가 계산되고, 이 평가 자체에는 슬롯 회전이 필요하지 않다.

자세한 설명: 12번 글 [가중합 다음에 비선형 함수를 적용한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#11-가중합-다음에-비선형-함수를-적용한다), [덧셈과 곱셈으로 평가할 수 있는 형태를 만든다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#12-덧셈과-곱셈으로-평가할-수-있는-형태를-만든다), [입력 슬롯마다 같은 다항식을 계산한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#101-입력-슬롯마다-같은-다항식을-계산한다)

</details>

<details><summary>6. [정의] 다항식 근사의 오차를 재는 기준을 근사 구간과 최대오차로 정의하고, 입력이 근사 구간을 벗어날 때 생기는 일을 서술하라.</summary>

근사는 구간을 정해 두고 말한다. $a<b$이고 $f\in C([a,b])$이면 임의의 $\varepsilon>0$에 대해 $\sup_{x\in[a,b]}|f(x)-p(x)|<\varepsilon$인 다항식 $p$가 존재한다. 닫히고 유계인 구간에서의 서술이며, 필요한 차수는 함수와 구간, 목표 정확도에 따라 달라진다.

오차의 기준은 구간 전체에서 가장 큰 절대오차다. 차수 $d$ 이하의 다항식 공간 $\mathcal P_d$에서 최소최대 근사는

$$
p_d^*\in\operatorname*{arg\,min}_{p\in\mathcal P_d}\|f-p\|_{\infty,D},\qquad
\|f-p\|_{\infty,D}=\sup_{x\in D}|f(x)-p(x)|
$$

를 구하는 문제다. 평균오차가 작아도 특정 위치의 오차는 클 수 있으므로 최대오차를 쓴다. $D=[a,b]$에서 $d$차 이하 다항식의 최소최대 근사는 오차 $r=f-p$가 $a\le x_0<x_1<\cdots<x_{d+1}\le b$인 $d+2$개의 교대점에서 $r(x_i)=\sigma(-1)^iE$ ($E=\|r\|_\infty$, $\sigma\in\{-1,1\}$)처럼 최대 크기로 부호를 번갈아 바꾸는 것으로 특성화된다. Remez 알고리즘은 교대점 후보와 계수를 번갈아 갱신하며 이 계수를 찾는다.

보장은 근사 구간 안에서만 성립한다. $[-1,1]$의 ReLU를 근사한 $p(x)=\frac{x^2}{2}+\frac x2+\frac1{16}$은 그 구간에서 최대오차가 $1/16$이다. 그러나 $x=2$에서는 $p(2)=49/16$이고 $\operatorname{ReLU}(2)=2$여서, 암호 계산 오차가 없어도 근사 오차만 $17/16$이다. 구간이 바뀌면 새 구간에 맞는 계수를 정하거나 함수와 구간을 함께 변환해야 한다. 여러 구간의 합집합에서 근사한 경우에도 제외한 틈의 구간에는 같은 보장이 생기지 않는다.

암호문에서 계산한 값 $\widehat y$의 전체 오차는 두 항의 합으로 묶인다. 근사 구간 안에서 $|p(x)-f(x)|\le\varepsilon_{\mathrm{approx}}$, $|\widehat y-p(x)|\le\varepsilon_{\mathrm{CKKS}}$이면 $|\widehat y-f(x)|\le\varepsilon_{\mathrm{approx}}+\varepsilon_{\mathrm{CKKS}}$다.

**빠뜨리기 쉬운 것.** 최대오차의 보장은 모든 입력에서 정확한 값을 낸다는 보장이 아니다. 위의 2차 근사는 $x=-1/2$에서 $-1/16$을 내므로 비음수 출력도 보장하지 않는다.

자세한 설명: 12번 글 [연속함수의 근사에는 구간 조건이 있다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#21-연속함수의-근사에는-구간-조건이-있다), [minimax는 최대오차를 작게 만든다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#22-minimax는-최대오차를-작게-만든다), [함수 근사 오차와 암호 계산 오차](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#103-함수-근사-오차와-암호-계산-오차)

</details>

## 3. Chebyshev 기저와 평가 비용

<details><summary>7. [정의] 제1종 Chebyshev 다항식을 정의하고, 근사 다항식을 power basis 대신 Chebyshev 기저로 표현하는 이유와 일반 구간 [a,b]에서 쓰는 방법을 서술하라.</summary>

제1종 Chebyshev 다항식은

$$
T_n(\cos\theta)=\cos(n\theta)
$$

로 정의된다. 따라서 $-1\le x\le1$에서 $|T_n(x)|\le1$이다. 이 기저로 쓴 다항식은 $p(t)=\sum_{j=0}^d c_jT_j(t)$이고, 상수항도 $c_0T_0$로 쓴다.

Power basis $1,x,x^2,\ldots$에서는 값의 크기가 벌어질 수 있다. $x=0.1$이면 거듭제곱이 $10^{-j}$로 작아지고, $|x|>1$에서는 높은 거듭제곱이 커진다. 항과 계수 사이의 규모 차이와 상쇄가 수치 계산을 어렵게 할 수 있다. Chebyshev 기저는 $[-1,1]$에서 기저값의 크기가 1 이하로 묶인다.

기저 사이의 관계는 코사인의 합 공식에서 나오는 곱 공식 $2T_n(x)T_m(x)=T_{n+m}(x)+T_{|n-m|}(x)$이다. 여기서 $T_0=1$, $T_1=x$, $T_{n+1}=2xT_n-T_{n-1}$, $T_{2n}=2T_n^2-1$, $T_{2n+1}=2T_nT_{n+1}-x$를 얻는다.

일반 구간 $x\in[a,b]$는 $t=\dfrac{2x-(a+b)}{b-a}$로 $[-1,1]$에 옮긴다. 계수는 바뀐 함수 $g(t)=f\!\left(\dfrac{a+b}{2}+\dfrac{b-a}{2}t\right)$를 대상으로 정한다. 입력만 정규화하고 원래 함수의 계수를 그대로 쓰지 않는다.

**빠뜨리기 쉬운 것.** 기저를 바꾸는 것은 같은 다항식을 다른 좌표로 쓰는 일이어서, 근사 계수를 최소최대로 정하는 문제와는 별개다. $|T_n|\le1$은 값이 0에서 떨어져 있다는 뜻이 아니고($T_1(0)=0$), 큰 계수나 상쇄, CKKS의 근사 오차까지 해결해 주는 것도 아니다.

자세한 설명: 12번 글 [정의와 크기 조건](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#52-정의와-크기-조건), [곱과 점화식](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#53-곱과-점화식), [일반 구간을 옮기고 계수를 정한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#55-일반-구간을-옮기고-계수를-정한다)

</details>

<details><summary>8. [정의] 암호문에서 다항식을 평가할 때 세는 암호문 곱 횟수와 곱셈 깊이가 각각 무엇인지 설명하고, 두 값을 따로 세어야 하는 이유를 서술하라.</summary>

곱에는 두 종류가 있다. 공개 계수 $c_j$와 $T_j(x)$의 곱은 평문·암호문 곱이고, 비밀 입력에 의존하는 두 값, 예컨대 $q(x)$와 $T_k(x)$의 곱은 암호문·암호문 곱이다. 곱셈 횟수는 후자의 개수를 센다. 평문 계수 곱과 덧셈을 횟수에서 뺀다고 해서 비용이나 스케일·레벨 소비가 없다는 뜻은 아니다. 곱셈 깊이는 암호문·암호문 곱의 의존 경로, 곧 출력에 이르기까지 암호문 곱이 몇 단 이어지는지를 센다.

곱셈 횟수가 적다고 깊이까지 작아지는 것은 아니므로 둘을 따로 본다. 이미 구한 기저를 저장해 재사용하면 새 기저 하나에 암호문 곱 한 번을 쓴다. 그런데 한 단계 전 값에 계속 $x$를 곱하는 식을 순차 실행하면 긴 의존 경로가 생긴다. 균형 점화식

$$
T_{a+b}=2T_aT_b-T_{|a-b|}
$$

에서 $a,b$를 비슷하게 잡으면 차수 $j$의 기저를 암호문 곱 깊이 $\lceil\log_2j\rceil$ 이내로 만들 수 있다. 이 깊이는 균형 구성과 기저 재사용을 전제로 한 값이다.

7차식 $\sum_{j=0}^7(j+1)T_j$를 $T_4$로 한 번 분할해 평가하는 경우 암호문 곱은 $T_2$, $T_3$, $T_4$의 계산과 $q(x)\cdot T_4(x)$의 네 번이다. $T_3$과 $T_4$를 준비하는 의존 경로가 병렬로 갈라지므로 출력의 깊이는 4가 아니라 3이다.

두 값이 실제 CKKS 계산에서 뜻하는 것도 다르다. 암호문 곱을 줄이면 곱 뒤에 따르는 재선형화와 rescaling의 부담을 줄일 수 있다. 그러나 암호문 곱의 횟수만으로 실제 남는 레벨이나 최종 오차를 모두 정할 수는 없다. 서로 다른 깊이의 가지를 더할 때는 법·레벨·스케일이 맞는지도 따로 확인해야 한다.

자세한 설명: 12번 글 [평문 계수 곱과 암호문 곱을 구별한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#62-평문-계수-곱과-암호문-곱을-구별한다), [균형 점화식을 사용해야 깊이도 작아진다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#63-균형-점화식을-사용해야-깊이도-작아진다), [스케일과 레벨을 맞춰 결합한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#102-스케일과-레벨을-맞춰-결합한다)

</details>

## 4. Baby-step/Giant-step 평가

<details><summary>9. [흐름] 차수 d인 다항식을 Chebyshev 기저에서 재귀 Baby-step/Giant-step으로 평가하는 절차를 순서대로 쓰고, 암호문 곱이 어느 단계에서 몇 번 드는지 적으라.</summary>

1. **차수와 블록 크기.** $d\ge2$일 때 $m=\min\{r\in\mathbb N:2^r>d\}=\lceil\log_2(d+1)\rceil$로 둔다. $1\le\ell<m$을 $\ell\approx m/2$로 골라 블록 크기를 $B=2^\ell$로 정한다.
2. **Baby 기저.** $T_0(x),T_1(x),\ldots,T_{B-1}(x)$를 준비한다. 모든 잎이 공유하는 재사용 자료다. $T_0,T_1$은 준비돼 있으므로 $T_2$부터 $T_{B-1}$까지 암호문 곱 $2^\ell-2$번이 든다.
3. **Giant 기저.** $T_B,T_{2B},T_{4B},\ldots,T_{2^{m-1}}$를 배각식 $T_{2n}=2T_n^2-1$로 제곱을 반복해 만든다. 암호문 곱 $m-\ell$번이 든다.
4. **분할.** $p(t)=q(t)T_{2^{m-1}}(t)+r(t)$, $\deg q<2^{m-1}$, $\deg r<2^{m-1}$로 나눈다. 공개된 다항식 계수 사이의 나눗셈이고, 암호화된 입력값으로 나누는 연산이 아니다. 몫과 나머지도 Chebyshev 계수로 표현한다.
5. **재귀.** $q,r$을 각각 $T_{2^{m-2}}$로 나누고 같은 과정을 $T_B$까지 반복한다. 이진 트리가 되며, 완전한 트리로 보면 잎 다항식은 최대 $2^{m-\ell}$개이고 각각의 차수는 $B$ 미만이다.
6. **잎 평가.** 각 잎 $u_i(t)=\sum_{j=0}^{B-1}u_{i,j}T_j(t)$를 baby 기저에 공개 계수를 곱하고 더해 평가한다. 평문 곱과 덧셈뿐이어서 암호문 곱이 들지 않는다.
7. **결합.** 아래에서 위로 $\widetilde p(x)=\widetilde q(x)T_{2^s}(x)+\widetilde r(x)$를 수행한다. 가장 아래 분할에서 $s=\ell$이고 위로 올라가며 $s=\ell+1,\ldots,m-1$이다. 몫이 입력에 의존하면 암호문 곱이고 공개 상수이면 평문 곱이다. 암호문 곱인 결합의 상한은 $\lceil d/2^\ell\rceil-1$번이다.
8. **합계와 깊이.** 세 항을 더하면 $(2^\ell-2)+(m-\ell)+(\lceil d/2^\ell\rceil-1)$이다. 주요 항이 $B+d/B$이므로 $B\approx\sqrt d$에서 균형을 이루고, 이를 요약한 것이 $\#\operatorname{Mul}\approx2\sqrt d$라는 근사다. 깊이는 $m=\lceil\log_2(d+1)\rceil$을 상한으로 읽는다.

Giant 기저를 $T_{2^m}$까지 준비하는 범위로 세면 둘째 항이 $m-\ell+1$이 되어 합이 1 커진다. $d<2^m$이므로 $T_{2^m}$은 이 출력의 결합에 쓰이지 않는다.

**빠뜨리기 쉬운 것.** 계수 목록을 $B$개씩 잘라 낮은 묶음과 높은 묶음으로 넣는 것만으로는 4단계의 분해가 되지 않는다. Chebyshev 기저의 곱은 $16T_3T_4=8T_7+8T_1$처럼 높은 차수 항과 낮은 차수 항을 함께 만들기 때문에 다항식 나눗셈으로 나머지를 조정해야 한다. 또 트리의 모든 층에서 같은 $T_B$를 곱하는 것이 아니다.

자세한 설명: 12번 글 [낮은 차수 기저와 큰 차수 기저를 준비한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#72-낮은-차수-기저와-큰-차수-기저를-준비한다), [계수의 다항식 나눗셈으로 분할한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#73-계수의-다항식-나눗셈으로-분할한다), [잎을 평가하고 큰 기저로 결합한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#74-잎을-평가하고-큰-기저로-결합한다), [마지막 giant 항의 준비 범위를 맞춘다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#93-마지막-giant-항의-준비-범위를-맞춘다)

</details>

<details><summary>10. [계산] Chebyshev 계수가 c₀=10, c₁=9, …, c₉=1인 9차 다항식을 ℓ=2인 재귀 Baby-step/Giant-step으로 평가할 때의 분할을 구하고, 암호문 곱 횟수와 출력 깊이를 세라.</summary>

**주어진 것.**

$$
p(t)=\sum_{j=0}^{9}(10-j)T_j(t)=10T_0+9T_1+8T_2+7T_3+6T_4+5T_5+4T_6+3T_7+2T_8+T_9,\qquad\ell=2.
$$

- (가) $m$, $B$와 준비할 baby·giant 기저를 정하라.
- (나) 재귀 분할의 몫과 나머지를 모두 구하라.
- (다) $x=1/2$에서 분할한 식이 원래 값과 같은지 확인하라.
- (라) 암호문 곱 횟수와 출력의 깊이를 세고, 세 항의 식과 비교하라. Giant 기저를 $T_{2^{m-1}}$까지 준비하는 범위로 셀 때 $\ell=1$, $\ell=3$이면 세 항의 합은 얼마인가.

**(가)** $d=9$이고 $2^3\le9<2^4$이므로 $m=\lceil\log_210\rceil=4$다. $B=2^2=4$이므로 baby 기저는 $T_0,T_1,T_2,T_3$, giant 기저는 $T_4$와 $T_{2^{m-1}}=T_8$이다.

**(나)** 곱 공식에서 $k\ge1$일 때 $T_{K+k}=2T_kT_K-T_{K-k}$다. 먼저 $T_8$로 나눈다.

$$
2T_8+T_9=(2T_0+2T_1)T_8-T_7
$$

이므로

$$
q(t)=2T_0+2T_1,\qquad
r(t)=10T_0+9T_1+8T_2+7T_3+6T_4+5T_5+4T_6+2T_7.
$$

$T_7$의 계수가 $3-1=2$로 바뀐다. $q$는 차수가 1이어서 이미 잎이다. $r$을 $T_4$로 나눈다.

$$
6T_4+5T_5+4T_6+2T_7=(6T_0+10T_1+8T_2+4T_3)T_4-5T_3-4T_2-2T_1
$$

이므로

$$
q'(t)=6T_0+10T_1+8T_2+4T_3,\qquad
r'(t)=10T_0+7T_1+4T_2+2T_3.
$$

$r'$의 계수는 $9-2=7$, $8-4=4$, $7-5=2$다. 잎은 $q,q',r'$의 세 개이고

$$
p(t)=q(t)T_8(t)+\bigl(q'(t)T_4(t)+r'(t)\bigr).
$$

**(다)** $x=1/2$에서

$$
\begin{aligned}
T_0&=1,&T_1&=\tfrac12,&T_2&=-\tfrac12,&T_3&=-1,&T_4&=-\tfrac12,\\
T_5&=\tfrac12,&T_6&=1,&T_7&=\tfrac12,&T_8&=-\tfrac12,&T_9&=-1.
\end{aligned}
$$

직접 합하면

$$
p(1/2)=10+\frac92-4-7-3+\frac52+4+\frac32-1-1=\frac{13}{2}.
$$

분할한 식은

$$
q(1/2)=2+1=3,\qquad q'(1/2)=6+5-4-4=3,\qquad r'(1/2)=10+\frac72-2-2=\frac{19}{2},
$$

$$
r(1/2)=3\cdot\left(-\frac12\right)+\frac{19}{2}=8,\qquad
q(1/2)T_8(1/2)+r(1/2)=3\cdot\left(-\frac12\right)+8=\frac{13}{2}
$$

로 같다.

**(라)** 공개 계수 곱을 별도로 두면 암호문 곱은 다음 여섯 번이다.

1. $T_2=2x^2-1$ 계산.
2. $T_3=2T_1T_2-T_1$ 계산.
3. $T_4=2T_2^2-1$ 계산.
4. $T_8=2T_4^2-1$ 계산.
5. 평가한 $q'(x)$와 $T_4(x)$의 곱.
6. 평가한 $q(x)$와 $T_8(x)$의 곱.

세 항의 식도 $(2^2-2)+(4-2)+(\lceil9/4\rceil-1)=2+2+2=6$이다. Giant 기저를 $T_{2^m}=T_{16}$까지 준비하는 범위로 세면 7이다.

기저의 깊이는 $T_2$가 1, $T_3$과 $T_4$가 2, $T_8$이 3이다. 잎 $q'$와 $r'$는 $T_3$까지 쓰므로 깊이 2이고, $q'(x)T_4(x)$는 깊이 3, 여기에 $r'$를 더한 $r(x)$도 깊이 3이다. 잎 $q$는 $T_1$까지만 쓰지만 깊이 3인 $T_8$과 곱하므로 $q(x)T_8(x)$의 깊이는 4다. 출력의 깊이는 4이고, 상한 $m=4$와 같다.

$\ell$을 바꾸면 세 항의 합은

| $\ell$ | $B$ | Baby $2^\ell-2$ | Giant $m-\ell$ | 결합 $\lceil d/2^\ell\rceil-1$ | 합 |
| --- | --- | --- | --- | --- | --- |
| $1$ | $2$ | $0$ | $3$ | $4$ | $7$ |
| $2$ | $4$ | $2$ | $2$ | $2$ | $6$ |
| $3$ | $8$ | $6$ | $1$ | $1$ | $8$ |

이다. $\ell$이 커지면 baby 항은 늘고 결합 항은 줄어, 이 차수에서는 $\ell=2$에서 합이 가장 작다.

자세한 설명: 12번 글 [몫과 나머지를 실제로 구한다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#82-몫과-나머지를-실제로-구한다), [필요한 암호문 곱을 센다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#84-필요한-암호문-곱을-센다), [마지막 giant 항의 준비 범위를 맞춘다](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#93-마지막-giant-항의-준비-범위를-맞춘다)

</details>

## 참고 자료

중앙대학교 인공지능보안(이준우 교수) 강의를 정리한 아래 글들을 바탕으로 만들었다. 답안의 근거와 더 자세한 설명은 각 글에 있다.

- [12. Polynomial Approximation and Evaluation: Chebyshev and Paterson-Stockmeyer](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/)
- [13. NP Proofs, Witnesses, and Zero Knowledge](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/)
- [14. Interactive Proofs: Quadratic Residuosity and Soundness Amplification](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/)
- [15. Zero Knowledge Proof (2)](/posts/ai-security-zero-knowledge-proof-2/)
- [16. Introduction to SNARK](/posts/ai-security-introduction-to-snark/)
- [17. KZG Commitments and Polynomial IOPs](/posts/ai-security-week9-kzg-and-polynomial-iop/)
- [18. Plonk의 ZeroTest, 누적곱과 순열 검사](/posts/ai-security-week11-plonk-proof-gadgets/)
- [19. Plonk의 지정 순열 검사와 전체 Poly-IOP](/posts/ai-security-week12-plonk-poly-iop/)
- [20. 다자간 계산(MPC)의 정의와 실제-이상 패러다임](/posts/ai-security-introduction-to-mpc/)
- [21. Oblivious Transfer와 Garbled Circuit](/posts/ai-security-garbled-circuit/)
