---
title: '인공지능보안 중간대비'
slug: ai-security-midterm-essay-questions
publishedAt: '2026-11-01'
categories: Modern Cryptography
tags: [중간대비, LWE, Ring-LWE, Homomorphic Encryption, CKKS, Zero-Knowledge Proof, 인공지능보안]
description: '1~6주차 강의와 중간 필기를 바탕으로 LWE 공개키 암호, 동형 연산, CKKS의 슬롯 배치와 제곱잉여 프로토콜을 정리했다. 서술형·계산 문제 54개와 모의시험 3회분을 풀이와 함께 모았다.'
math: true
draft: false
---

중간고사 때는 강의자료를 보면서 두 단으로 필기를 정리했다. [필기 33쪽](/images/posts/cryptography-handwritten-notes/page-033.webp)을 보면 왼쪽에는 암호문 곱셈이, 오른쪽에는 rescaling이 있다. 왼쪽 마지막 줄에서 암호문이 다시 두 성분이 됐는데 왜 오른쪽에서 또 나눠야 할까? 왼쪽 식에서 $s$의 차수와 $\Delta$의 지수를 따로 적어 보면 답이 보인다.

이동하면서 볼 수 있게 3~6주차는 이런 식으로 질문을 적고 그 아래에 풀이를 처음부터 끝까지 써 뒀다. 그때 정리한 27문제에 1~2주차 내용과 손계산, 종합 문제를 더해 한 글에 모았다. [내용 정리](#내용-정리)에서 필기 쪽수를 찾아볼 수 있고, [문제 보는 법](#문제-보는-법) 아래에 54문제와 [모의시험 3회분](#6-모의시험)이 있다.

## 내용 정리

필기 1~45쪽과 47~53쪽에 해당한다. [46쪽](/posts/ai-security-polynomial-approximation-chebyshev-and-paterson-stockmeyer/#필기-원본)에 중간 범위에서 빠진다고 적어 둔 다항식 근사는 뺐다. 6주차는 제곱잉여 프로토콜을 반복해 건전성 오류를 줄이는 데까지다.

### 1주차. Private AI

필기 원본은 [1번 글 1쪽](/posts/ai-security-lwe-mathematical-foundations/#필기-원본)에서 볼 수 있다.

<details><summary>1주차 정리 · 병원과 서버 중 누가 무엇을 알아야 하는가</summary>

#### 같은 예에서 질문 세 개를 구분한다

병원이 환자 기록 $x$로 예측값 $f(x)$를 구하려고 한다. 모델은 외부 서버에 있다.

- **환자 기록을 서버에 보내도 되는가?** 병원이 $x$를 암호화해서 보낸다. 서버는 암호문 위에서 모델을 계산하고 결과 암호문을 돌려준다. 병원이 비밀키로 결과를 복호화한다. 암호문 위에서 덧셈과 곱셈을 조합해 임의의 산술회로를 평가하는 것이 완전동형암호(FHE)의 목표다.
- **병원이 여럿이면 어떻게 하는가?** 각각 $x_1,x_2$를 갖고 두 자료의 통계를 함께 계산한다고 하자. 다자간 계산(MPC)에서는 각자 입력을 가진 채 정해진 결과를 얻는다. 이때 자기 입력과 결과에서 알 수 있는 정보까지 숨긴다고 할 수는 없다.
- **서버가 약속한 모델을 썼는가?** 서버가 모델을 공개하지 않고도 출력이 미리 약속한 모델의 계산 결과임을 증명하고 싶다. 영지식 증명(ZKP)에서 우선 정할 것은 검증할 주장과 공개하지 않을 증거다. 단지 “어떤 모델로 계산했다”는 주장만으로는 모델을 바꿔 쓰지 않았는지 확인할 수 없다.

**확인 문제** 두 병원이 각각 환자 수를 하나씩 입력하고 정확한 합을 받았다. 한쪽은 다른 쪽의 환자 수를 알 수 있는가?

합에서 자기 입력을 빼면 안다. 결과와 자기 입력을 함께 보았을 때 무엇을 알아낼 수 있는지부터 따져야 한다.

</details>

### 2주차. 합동식과 LWE 공개키 암호

필기 원본은 [1번 글 1~5쪽](/posts/ai-security-lwe-mathematical-foundations/#필기-원본), [2번 글 6~10쪽](/posts/ai-security-lattices-and-lwe-hardness/#필기-원본), [3번 글 11~17쪽](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#필기-원본)에서 볼 수 있다.

<details><summary>2주차 정리 · 대표값, 격자, LWE 표본에서 한 비트의 복호화까지</summary>

#### 필기 1~3쪽. 같은 값을 여러 방식으로 쓰기

$a\equiv b\pmod q$는 $a-b$가 $q$의 배수라는 뜻이다. 반사성은 $a-a=0$, 대칭성은 $b-a=-(a-b)$, 추이성은 $a-c=(a-b)+(b-c)$로 보인다. 그래서 정수는 서로 겹치지 않는 합동류로 나뉜다. 각 합동류에서 하나씩 고른 것이 완전잉여계다.

$[a]+[b]=[a+b]$, $[a][b]=[ab]$라고 쓰려면 대표값을 바꿔도 같은 합동류가 나와야 한다. $a$를 $a+kq$로 바꿔도 합은 $kq$, 곱은 $kbq$만큼 달라져 이 조건을 만족한다. $b$도 마찬가지다.

$$
R_q=\mathbb Z_q[X]/(X^N+1)
$$

에서는 두 번 줄인다. $X^N=-1$로 차수를 줄이고 계수는 $q$로 줄인다. 예를 들어 $N=4$이면 $X^5=-X$다. $X^4=1$로 두면 넘어오는 항의 부호가 전부 달라진다.

#### 필기 4~10쪽. 표본과 격자

LWE 표본 하나는 $(\mathbf a,b)$이고 $b=\mathbf s^T\mathbf a+e\bmod q$다. $\mathbf s$는 여러 표본에서 같고 $\mathbf a$와 작은 오차 $e$는 새로 뽑는다. 열벡터들을 모아 $A$로 쓰면 $\mathbf y^T=\mathbf s^TA+\mathbf e^T$다. 표본 하나의 두 번째 값은 스칼라이고 $m$개를 모은 $\mathbf y^T$는 길이 $m$인 행벡터다.

소거법으로 풀어 볼 때는 표본을 행으로 쌓은 $\mathbf b=A\mathbf s+\mathbf e$가 편하다. 오차가 없으면 연립일차식이라 가우스 소거로 $\mathbf s$를 구한다. 오차가 있으면 $RA=I$가 되도록 소거해도 $R\mathbf b=\mathbf s+R\mathbf e$가 남고, $R\mathbf e$는 작다는 보장이 없다. 그렇다고 오차를 $\mathbb Z_q$ 전체에서 균등하게 뽑으면 $b$도 균등해져 표본에 $\mathbf s$의 정보가 남지 않는다.

선형독립인 열들을 가진 $B$에 대해 격자 $\mathcal L(B)$는 $B\mathbf z$ 중 $\mathbf z$가 **정수** 벡터인 점들의 집합이다. 기저가 달라도 격자는 같을 수 있다. 원점을 중심으로 반경을 늘릴 때 독립인 격자 벡터 $i$개가 처음 들어오는 반경을 $\lambda_i$라 쓴다. 닫힌 공으로 보면 최솟값이고 열린 공으로 보면 하한(infimum)이다.

0이 아닌 가장 짧은 벡터의 길이는 $\lambda_1$이고, 독립인 벡터 $n$개가 모두 들어오려면 $\lambda_n$이 기준이다. 한 방향에서 배수를 아무리 많이 세어도 독립인 방향은 하나다.

정확한 최솟값 대신 근사를 허용하는 문제도 있다. [GapSVP](/posts/ai-security-lattices-and-lwe-hardness/#7-근사-문제와-approximation-factor)는 기준이 $d$이고 근사 계수가 $\gamma\ge1$일 때 $\lambda_1\le d$가 YES, $\lambda_1>\gamma d$가 NO다. $d=10,\ \gamma=2$일 때 $10$은 YES이고 $20$은 아직 NO에 들어가지 않는다. $10<\lambda_1\le20$에서는 답을 요구하지 않는다. $\mathrm{SIVP}_\gamma$는 독립인 격자 벡터 $n$개를 모두 길이 $\gamma\lambda_n$ 이하로 찾는 문제다. LLL은 다항시간에 끝나지만, 보장하는 근사 계수가 차원에 대해 지수적으로 커진다.

[환원 기호](/posts/ai-security-lattices-and-lwe-hardness/#1-reduction-환원의-방향-다시-보기) $A\le_p B$를 읽을 때는 $A$가 원래 풀고 싶은 문제, $B$가 풀이에 쓸 수 있다고 가정한 문제다. $B$를 다항시간에 풀 수 있으면 이 환원을 통해 $A$도 다항시간에 풀 수 있다.

LWE가 어렵다는 근거도 환원으로 얻는다. [Regev의 정리](/posts/ai-security-lattices-and-lwe-hardness/#8-격자-문제에서-lwe로의-환원)에 따르면, $\alpha p>2\sqrt n$이고 오차 분포가 $\overline\Psi_\alpha$일 때 법이 $p$인 LWE를 효율적으로 풀 수 있으면 GapSVP와 SIVP를 근사 계수 $\widetilde O(n/\alpha)$로 푸는 효율적인 **양자** 알고리즘이 있다. 무작위로 뽑은 LWE 표본을 푸는 능력으로 아무 격자나 입력으로 받는 최악의 경우까지 풀게 된다. 거꾸로 그 격자 문제가 양자 알고리즘으로도 어렵다면 LWE도 어렵다.

#### 필기 11~17쪽. 복호화할 때 지워지는 항

공개키 암호에서는 비밀도 오차 분포 $\chi$에서 작게 뽑는다. [short-secret LWE](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#1-small-secret-lwe)라고 하며, 적절한 조건에서 표준 LWE로부터의 환원이 있다.

2주차의 비트 암호에서는 $h=\lfloor q/2\rfloor$로 두고 $m\in\{0,1\}$을 $0$ 또는 $h$에 싣는다. 공개키는 $(A,\mathbf y^T)$이고 암호문은

$$
\begin{aligned}
\mathbf a&=A\mathbf r+\mathbf x,\\
b&=\mathbf y^T\mathbf r+x'+mh\pmod q
\end{aligned}
$$

이다. $\mathbf s,\mathbf e$와 마찬가지로 $\mathbf r,\mathbf x,x'$도 작게 뽑는다. $b-\mathbf s^T\mathbf a$에서 $\mathbf s^TA\mathbf r$가 없어지므로 남는 식은

$$
mh+\underbrace{\mathbf e^T\mathbf r+x'-\mathbf s^T\mathbf x}_{\text{복호화 오차}}
\pmod q
$$

이다. $0$과 $h$ 중 **원 위에서** 더 가까운 쪽을 고른다. $q$가 짝수일 때 오차의 절댓값이 $q/4$ 미만이면 원래 비트를 얻는다. 경계에서 두 거리가 같을 수 있으므로 부등호에 주의한다. $\mathbf s$가 크면 $\mathbf s^T\mathbf x$가 커져 이 조건을 맞추기 어렵다.

안전성을 보일 때는 [LWE 가정을 두 번](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#6-ind-cpa-안전성의-논리) 쓴다. 먼저 공개키의 $\mathbf y$를 균등한 벡터로 바꾸고, 다음에는 $\mathbf r$을 비밀로 보고 암호문을 균등한 값으로 바꾼다. 그러면 암호문이 $m$과 무관해진다.

Ring-LWE에서는 $A$ 자리에 다항식 $a$를 놓는다. $s$와 오차, 암호화 난수는 모두 계수가 작은 다항식이다. 공개키가 $(a,b=as+e)$, 암호문이 $(u,v)=(ar+e_1,br+e_2+mh)$이면

$$
v-us=mh+er+e_2-e_1s\pmod q.
$$

여기서 $m$은 계수마다 한 비트씩 넣은 다항식이다. $N$개 계수를 각각 판정한다. 뒤에서 볼 CKKS의 복소수 슬롯 수와는 단위가 다르다.

Ring-LWE의 난해성은 [ideal lattice의 최악 경우 근사 SIVP](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#10-ring-lwe와-ideal-lattice의-난해성)와 연결된다. 이쪽도 양자 환원이고 근사 계수는 $\widetilde O(\sqrt N/\alpha)$다. 일반 격자 전체가 아니라 환의 곱셈 구조를 가진 격자만 다룬다.

**확인 문제** $q=32$에서 복호화 값이 $30$이면 어느 쪽인가?

$0$까지의 거리는 $2$, $16$까지는 $14$다. $30$을 $-2$로 읽어도 같은 결론이다.

</details>

### 3주차. 동형암호와 곱셈

필기 원본은 [4번 글 18~23쪽](/posts/ai-security-homomorphic-encryption-definitions-and-security/#필기-원본), [5번 글 24~27쪽](/posts/ai-security-real-number-encoding-and-scale/#필기-원본), [6번 글 28~33쪽](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#필기-원본)에서 볼 수 있다.

<details><summary>3주차 정리 · 공개 연산, 실수 인코딩, 재선형화와 rescaling</summary>

#### 필기 18~23쪽. 복호화한 다음에 비교한다

평문에서 $f$를 계산하는 경로와, 각각 암호화하고 평가한 뒤 복호화하는 경로가 있다. 두 경로의 마지막 값이 일치해야 한다. 근사 연산에서는 허용 오차 안에서 일치해야 한다.

$$
\begin{aligned}
ct_i&\leftarrow\mathrm{Enc}(m_i,pk),\\
ct_f&\leftarrow\mathrm{Eval}((ct_i)_i,f,evk).
\end{aligned}
$$

$$
\mathrm{Dec}(ct_f,sk)\approx f(m_1,\ldots,m_\ell)
$$

암호화에 난수를 쓰므로 같은 값을 암호화한 두 암호문의 모양은 달라도 된다. 정확성은 결과에 관한 조건이다. IND-CPA는 공개정보와 도전 암호문만 본 효율적인 알고리즘이 길이가 같은 두 후보 중 어느 쪽이 암호화됐는지 맞히는 확률에 관한 조건이다. 공개 평가키를 쓰는 경우에는 그 키까지 보이는 실험을 생각한다.

#### 필기 24~27쪽. 이번에는 더한다

2주차 공개키는 $b=as+e$라서 $as$를 뺐다. 3주차 공개키는 $b_{\rm pk}=-a_{\rm pk}s+e_{\rm pk}$이므로 $a_{\rm pk}s$를 더한다. 부호는 공개키 식에서 따라온다.

실수 계수 다항식을 $M=\lfloor\Delta m\rceil=\Delta m+\rho$로 바꾼다. 계수별 최근접 반올림이면 $|\rho_i|\le 1/2$이다. 암호문 순서는 $(b,a)$로 쓴다.

$$
\begin{aligned}
b&=rb_{\rm pk}+e_0+M,\\
a&=ra_{\rm pk}+e_1.
\end{aligned}
$$

따라서 $e=\rho+re_{\rm pk}+e_0+e_1s$로 두면

$$
\begin{aligned}
b+as&=r(b_{\rm pk}+a_{\rm pk}s)\\
&\quad+e_0+e_1s+M\\
&=\Delta m+e\pmod q.
\end{aligned}
$$

중심 대표값으로 읽을 수 있는 범위 안에서 $\Delta$로 나누면 $m+e/\Delta$를 얻는다. $\Delta$를 크게 잡으면 반올림 오차의 영향은 작아지지만 같은 $q$에서 표현할 수 있는 값의 범위도 좁아진다.

#### 필기 28~33쪽. 세 성분을 두 성분으로, 큰 스케일을 작은 스케일로

같은 키, 같은 법, 같은 스케일인 암호문 두 개를 더하면 오차끼리 더해진다. 이제 $e_1,e_2$를 각 암호문의 전체 오차로 두고, 두 암호문의 곱을 두 가지 방법으로 전개한다. 먼저 키에 대해 정리한다.

$$
\begin{aligned}
&(b_1+a_1s)(b_2+a_2s)\\
&=d_0+d_1s+d_2s^2.
\end{aligned}
$$

여기서 $d_0=b_1b_2$, $d_1=b_1a_2+a_1b_2$, $d_2=a_1a_2$다. 곱셈 키를 이용해 $\bar b+\bar a s\approx d_2s^2$인 쌍을 얻고 $(d_0+\bar b,d_1+\bar a)$를 만든다. 이것이 재선형화다. 이번에는 같은 곱을 평문과 오차로 전개한다.

$$
\begin{aligned}
&(\Delta m_1+e_1)(\Delta m_2+e_2)\\
&=\Delta^2m_1m_2\\
&\quad+\Delta(m_1e_2+m_2e_1)+e_1e_2.
\end{aligned}
$$

재선형화 과정에서 키 전환 오차가 더해져도 $m_1m_2$ 앞에는 여전히 $\Delta^2$가 붙어 있다.

| 단계 | 성분 수 | 스케일 | 법 |
| --- | --- | --- | --- |
| 입력 | 2 | $\Delta$ | $q$ |
| 곱 직후 | 3 | $\Delta^2$ | $q$ |
| 재선형화 | 2 | $\Delta^2$ | $q$ |
| $d$로 나눔 | 2 | $\Delta^2/d$ | $q/d$ |

키 전환 때는 보조 정수 $P$를 써서 $q\to Pq\to q$로 돌아온다. Rescaling에서는 $q=dq'$일 때 두 성분을 각각 $d$로 나눠 반올림하고 이후에도 작은 법 $q'$를 쓴다. 필기 33쪽 왼쪽과 오른쪽에서 나누는 수가 다른 이유다.

**확인 문제** 스케일 $\Delta$인 평문을 같은 스케일의 암호문에 곱했다. 위 표에서 어느 줄과 같은 상태인가?

재선형화 뒤와 같다. 두 성분에 평문을 각각 곱하므로 처음부터 $s^2$ 항이 생기지 않고 스케일만 $\Delta^2$가 된다.

</details>

### 4주차. 인코딩과 슬롯 회전

필기 원본은 [7번 글 34~36쪽](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#필기-원본), [8번 글 37~39쪽](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#필기-원본)에서 볼 수 있다.

<details><summary>4주차 정리 · 데이터가 들어갈 자리와 그 자리를 읽을 순서</summary>

#### 필기 34~36쪽. 계수에 넣은 값과 근에서 읽은 값

$(2,3)$과 $(4,5)$의 성분별 곱은 $(8,15)$다. 그런데 $(2+3X)(4+5X)=8+22X+15X^2$에서 $22$가 끼어든다. $X^2=-1$까지 적용하면 $-7+22X$다. 계수 두 개를 그대로 읽어서는 원하는 값이 나오지 않는다.

대신 서로 다른 점 $t_i$에서 $f(t_i)=z_i$가 되도록 다항식을 정한다. Lagrange 보간에서 $i$번째 기저 다항식은 자기 자리에서 $1$, 나머지 자리에서 $0$이다.

$$
L_i(X)=\prod_{j\ne i}\frac{X-t_j}{t_i-t_j},\qquad
f(X)=\sum_{i=0}^{N-1}z_iL_i(X).
$$

이제 $(fg)(t_i)=f(t_i)g(t_i)$다. 곱을 $X^N+1$로 나눈 나머지만 남겨도 이 성질을 쓰고 싶다. $fg=(X^N+1)h+r$에 $t_i$를 넣으면 $t_i^N+1=0$일 때 $f(t_i)g(t_i)=r(t_i)$이다.

$N$이 $2$ 이상의 2의 거듭제곱일 때 이 근들은 $e^{\pi i(2j+1)/N}$이다. 실수 계수 다항식은 $f(\bar t)=\overline{f(t)}$를 만족한다. 서로 켤레인 두 근 중 한쪽에만 값을 지정하면 다른 쪽도 정해져 복소수 슬롯이 $N/2$개다. 여기까지는 실수 계수에서의 대응이고, 실제 인코딩에서는 계수에 스케일을 곱하고 반올림한다.

#### 필기 37~39쪽. 다음 자리를 읽는 치환

$n=N/2$라 하고 $\zeta_k=e^{\pi i 5^k/N}$ 순서로 근을 놓는다. $g(X)=f(X^5)$이면 $g(\zeta_k)=f(\zeta_{k+1})$이다. 마지막 근 다음에는 첫 근이 온다. $N=8$이면 지수를 $16$으로 줄여 다음과 같이 읽는다.

| 출력 슬롯 | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| 원래 근의 지수 | 1 | 5 | 9 | 13 |
| 5를 곱한 지수 | 5 | 9 | 13 | 1 |
| 출력값 | $z_1$ | $z_2$ | $z_3$ | $z_0$ |

한 칸 **왼쪽** 회전이다. 한편 $X^{-1}=-X^{N-1}$을 넣으면 근의 역원은 그 근의 켤레이므로 같은 슬롯에서 $\bar z_k$를 읽는다.

암호문에 치환을 적용할 때는 $b+as$ 전체에 대입한다. $u=5^r$ 또는 $-1$이면

$$
b(X^u)+a(X^u)s(X^u)=\Delta m(X^u)+e(X^u).
$$

원하는 값은 이미 오른쪽에 있다. 왼쪽의 키가 $s(X^u)$이므로 원래 $s$로 읽으려면 키 전환을 한 번 더 한다.

**확인 문제** $(2+i,3,4,5)$에 왼쪽 한 칸 회전과 켤레를 차례로 적용하면?

먼저 $(3,4,5,2+i)$가 되고 이어서 $(3,4,5,2-i)$가 된다. 켤레를 취해도 $2-i$는 맨 끝에 있다.

</details>

### 5주차. 행렬 연산과 합성곱

필기 원본은 [9번 글 39~42쪽](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#필기-원본), [10번 글 42~43쪽](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#필기-원본), [11번 글 44~45쪽](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#필기-원본)에서 볼 수 있다.

<details><summary>5주차 정리 · 한 슬롯에 어떤 두 값을 가져와서 곱할 것인가</summary>

#### 필기 39~42쪽. 공개 행렬과 암호화한 벡터

왼쪽으로 $r$칸 회전한 벡터의 $j$번째 값은 $x_{(j+r)\bmod n}$이다. $\odot$는 슬롯별 곱이다. 아래 식은 슬롯에서 읽는 값으로 쓰고 인코딩과 근사 오차는 생략한다.

$A\mathbf x$의 $j$번째 슬롯에는 $A$의 $j$번째 행 전체가 필요하다. $x_{j+r}$가 도착했을 때 곱할 값은 $A_{j,j+r}$다. 이 값들을 $j$ 순서로 모은 것이 순환 대각선 $\mathbf a_r$이다. 열 번호는 $n$으로 줄인다.

$$
(\mathbf a_r)_j=A_{j,(j+r)\bmod n},\qquad
A\mathbf x=\sum_{r=0}^{n-1}\mathbf a_r\odot\mathrm{Rot}(\mathbf x,r).
$$

BSGS는 $n=bg$에서 회전량 $r=kb+j$를 작은 회전 $j$와 큰 회전 $kb$로 나누는 방법이다. $j$만큼 회전한 결과를 모든 묶음에서 재사용하고, 묶음 안에서 더한 다음에 $kb$만큼 한 번 돌린다. 이때 평문 대각선까지 같이 움직이므로 **평문을 먼저 $-kb$만큼** 돌려 놓는다.

| 슬롯 | $b\times g$ | 기본 | BSGS 회전 수 |
| --- | --- | --- | --- |
| 16 | $4\times4$ | 15 | $3+3=6$ |
| 256 | $16\times16$ | 255 | $15+15=30$ |

회전량 $0$은 세지 않는다. 필요한 회전 키가 준비되어 있고 모든 대각선을 쓰는 경우다. 평문 곱셈 수는 여전히 $n$번이다.

#### 필기 42~43쪽. 합성곱에서 행이 끝나는 곳

가로가 네 칸인 그림을 행 우선으로 펼치면 첫 행의 맨 오른쪽은 슬롯 3이다. 오른쪽 이웃을 가져오려고 한 칸 왼쪽으로 회전하면 그 자리에 슬롯 4가 들어온다. 슬롯 4는 **다음 행의 맨 왼쪽**이다. 경계 바깥을 0으로 채우기로 했다면 여기서 곱할 가중치를 0으로 바꿔야 한다.

너비가 $W$일 때 이웃 $(i+u,j+v)$는 $uW+v$칸 회전해 가져온다. 유효한 위치에는 커널 가중치를, 나머지에는 0을 넣은 평문을 곱한다. 한 출력 채널을 만들 때 입력 채널별 결과를 더하고 출력 채널이 바뀌면 가중치도 바뀐다. 같은 입력의 회전 결과는 다시 쓸 수 있다.

#### 필기 44~45쪽. 둘 다 암호화된 행렬

$A,B$가 모두 $d\times d$이다. $(i,j)$에 $A_{i,t}$와 $B_{t,j}$가 함께 들어오면 된다. $A$의 $i$행을 왼쪽으로 $i$칸, $B$의 $j$열을 위로 $j$칸 먼저 옮긴다. 각각 $\sigma,\tau$다. 이제 모든 행을 왼쪽으로 한 칸씩 옮기는 $\phi$, 모든 열을 위로 한 칸씩 옮기는 $\psi$를 같은 횟수 $k$만큼 적용한다.

$$
\begin{aligned}
\phi^k(\sigma(A))_{i,j}&=A_{i,t},\\
\psi^k(\tau(B))_{i,j}&=B_{t,j},\\
t&=(i+j+k)\bmod d.
\end{aligned}
$$

$k$를 $0$부터 $d-1$까지 움직이면 $t$가 모든 인덱스를 한 번씩 돈다. 해당 슬롯의 곱을 전부 더하면 $(AB)_{i,j}$다.

**확인 문제** 합성곱에서 막았던 행 끝 슬롯을 $\phi$에서도 0으로 만들면 되는가?

$\phi$는 행 안에서의 순환이다. 마지막 열에는 같은 행의 첫 값을 가져와야 한다. 행의 길이가 $d$이면 그 자리만 $1-d$칸 회전한 결과에서 골라 채운다.

</details>

### 6주차. NP 증명과 제곱잉여

필기 원본은 [13번 글 47~49쪽](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#필기-원본), [14번 글 50~53쪽](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#필기-원본)에서 볼 수 있다.

<details><summary>6주차 정리 · 증거를 보내는 방법에서 질문 하나에 답하는 방법으로</summary>

#### 필기 47~49쪽. 주장과 증거

두 그래프가 동형이라는 주장에서 공개하는 것은 그래프 두 개이고, 증거는 정점 사이의 대응이다. 검증자는 대응이 전단사인지, 간선 관계가 그대로 보존되는지 검사한다. 전달받은 대응으로 검사는 끝나지만 검증자는 그 대응까지 알게 됐다.

NP 언어에서는 참인 입력마다 다항 길이의 증거가 적어도 하나 있고, 거짓인 입력에는 통과하는 증거가 없다. 검증기는 결정적 다항시간에 동작한다. 이 조건들만으로는 증거가 숨겨지지 않는다. 영지식 증명에서는 참이라는 사실을 납득시키면서 그 밖의 정보를 주지 않는 것을 목표로 한다.

#### 필기 50~53쪽. 순서가 있는 세 메시지

공개 입력이 $(N,y)$이고 $y\in\mathbb Z_N^*$이다. 증명자는 $x^2\equiv y\pmod N$인 $x\in\mathbb Z_N^*$를 안다. 여기서 $N$은 정수 법이고 $s$는 첫 메시지다. 앞의 CKKS 기호와 뜻이 다르다.

1. 증명자는 균등한 $r\in\mathbb Z_N^*$를 새로 뽑아 $s=r^2\bmod N$을 보낸다.
2. 검증자는 $s$가 단위군에 속하는지 확인하고 공정한 비트 $b$를 보낸다.
3. 증명자는 아래 두 줄 중 질문에 해당하는 줄로만 답한다. 검증자는 $z$도 단위군 원소인지 확인하고 제곱해서 비교한다.

| 질문 | 보낼 $z$ | 검사할 $z^2\bmod N$ |
| --- | --- | --- |
| $b=1$ | $r$ | $s$ |
| $b=0$ | $rx\bmod N$ | $sy\bmod N$ |

완전성은 표의 각 줄을 제곱하면 확인된다. 건전성을 보일 때에는 **같은** $s$에 두 줄이 모두 성립한다고 가정하고 $b=1$, $b=0$의 응답을 각각 $z_1,z_0$이라 쓴다. 그러면 $(z_0z_1^{-1})^2\equiv y\pmod N$이다. 거짓 주장에는 그런 제곱근이 없으므로 첫 메시지를 정한 후에 답할 수 있는 질문은 많아야 하나다.

새 질문으로 순차 반복하고 전부 맞아야 통과한다면 거짓 주장을 받아들일 확률은 $k$회 후 $2^{-k}$ 이하다. 각 라운드마다 정직한 증명자도 새 난수를 쓴다.

**확인 문제** 색 구별 예에서는 검증자의 동전 결과를 숨겼다. 여기서 질문 비트를 공개해도 되는 이유는?

색 구별에서는 동전 결과 자체를 맞혀야 했다. 여기서는 이미 보낸 $s$에 맞는 제곱근을 답해야 한다. 질문을 받았을 때는 이미 $s$가 정해져 있다.

</details>

## 문제 보는 법

필기 옆에 식을 한 번씩 직접 써 본다. 3주차라면 $b+as$를 전개하고, 4주차라면 $g(\zeta_k)$가 몇 번째 슬롯인지 쓰고, 5주차라면 출력 한 칸에 모이는 곱을 적는다. 6주차에서는 검증자가 질문을 보내는 시점부터 표시한다.

3~6주차 서술형 답안 맨 아래에는 이동 중에 읽던 정리본처럼 **기억할 흐름**을 붙였다. 긴 풀이를 한 번 본 뒤에는 그 줄만 보고 중간 식을 채워 본다. 숫자가 있는 문제는 조건을 밖에 두고 풀이만 접었다. 모두 연습용으로 정리한 문제다.

| 주제 | 문제 | 시간이 없을 때 먼저 풀 문제 |
| --- | --- | --- |
| [1. LWE와 공개키 암호](#1-lwe와-공개키-암호) | 1~14 | 4, 9~12 |
| [2. 동형암호](#2-동형암호) | 15~25 | 17, 20~23, 25 |
| [3. 인코딩과 회전](#3-인코딩과-회전) | 26~34 | 27, 28, 30, 32 |
| [4. 행렬 연산과 합성곱](#4-행렬-연산과-합성곱) | 35~43 | 37, 39, 41, 42 |
| [5. 대화형 증명과 종합 문제](#5-대화형-증명과-종합-문제) | 44~54 | 47~49, 51, 53 |
| [6. 모의시험](#6-모의시험) | 0~2회 | [개념쓰기](#모의시험-0회) · [1회](#모의시험-1회) · [2회](#모의시험-2회) |

## 1. LWE와 공개키 암호

### Private AI와 몫환

<details><summary>1. [비교] 병원 한 곳의 예측, 두 병원의 공동 통계, 모델 사용 확인에서 감추려는 정보와 필요한 기술을 각각 쓰라.</summary>

예측에는 병원이 가진 환자 기록이 입력이다. 서버가 평문을 보지 않고 계산하도록 병원이 입력을 암호화해 보내고 결과도 암호문으로 받는다. 이 예에서 서버는 계산을 맡고 병원만 복호화한다. 동형암호를 쓰는 경우다.

공동 통계에는 입력을 가진 당사자가 여럿이다. MPC로 약속한 통계를 함께 구하면서 각자의 원자료를 상대에게 넘기지 않는다. 무엇을 출력할지는 미리 정해야 한다.

세 번째 경우에 확인할 것은 출력과 약속한 모델 사이의 관계다. 모델을 특정하는 공개 정보와 입력·출력을 주장에 포함하고, 비공개 가중치와 계산을 뒷받침하는 정보를 증거로 놓아 영지식으로 증명할 수 있다. 입력을 암호화해 보냈다는 사실만으로 어떤 모델을 실행했는지까지 보장되지는 않는다.

[1번 글 들어가며](/posts/ai-security-lwe-mathematical-foundations/#들어가며) · [13번 글 9절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#9-이-조건만으로-witness가-숨겨지지는-않는다)

</details>

<details><summary>2. [유도] 합동류 위의 덧셈과 곱셈이 잘 정의된다는 말을 두 대표값을 모두 바꿔 증명하라.</summary>

$a'=a+kq$, $b'=b+\ell q$라고 놓는다. 합과 곱의 차이는 각각

$$
\begin{aligned}
(a'+b')-(a+b)&=(k+\ell)q,\\
a'b'-ab&=(a\ell+bk+k\ell q)q
\end{aligned}
$$

이다. 둘 다 $q$의 배수다. 따라서 어느 대표값으로 계산하든 결과가 속하는 합동류는 같다.

예를 들어 법이 $7$이면 $[2]=[9]$이고 $[3]=[-4]$이다. 합은 양쪽 모두 $[5]$다. 곱도 $[6]=[-36]$으로 같다. 실제 정수 곱은 달라도 곱이 속한 동치류는 한 가지로 정해진다.

[1번 글 3절](/posts/ai-security-lwe-mathematical-foundations/#3-동치류와-분할) · [1번 글 5절](/posts/ai-security-lwe-mathematical-foundations/#5-합동류-위의-연산과-정수의-몫환)

</details>

**3. [계산] 몫환에서 곱을 줄이는 순서**

$R_7=\mathbb Z_7[X]/(X^4+1)$에서 $(X^3+3)(2X^2+1)$을 차수 4 미만, 계수 $0$부터 $6$까지인 대표값으로 쓰라.

<details><summary>3번 풀이</summary>

보통의 곱은 $2X^5+X^3+6X^2+3$이다. $X^5=-X$이므로 차수를 줄이면

$$
X^3+6X^2-2X+3
$$

이다. 계수까지 $7$로 줄이면 $X^3+6X^2+5X+3$을 얻는다. 반대로 $6$을 먼저 $-1$로 바꿔도 $X^3-X^2-2X+3$이므로 같은 원소다.

[1번 글 6절](/posts/ai-security-lwe-mathematical-foundations/#6-다항식의-몫환)

</details>

### LWE 표본과 격자

<details><summary>4. [정의] LWE 표본 하나를 쓰고 여러 표본을 열로 모았을 때 각 행렬과 벡터의 크기를 밝히라.</summary>

비밀 $\mathbf s\in\mathbb Z_q^n$을 한 번 정한다. $i$번째 표본은 균등하게 뽑은 열벡터 $\mathbf a_i\in\mathbb Z_q^n$와 오차 분포 $\chi$에서 뽑은 $e_i$를 써서

$$
(\mathbf a_i,y_i),\qquad y_i=\mathbf s^T\mathbf a_i+e_i\bmod q
$$

로 만든다. $m$개를 모은 $A=[\mathbf a_1\ \cdots\ \mathbf a_m]$는 $n\times m$이고 $\mathbf s^T$는 $1\times n$, $\mathbf y^T$와 $\mathbf e^T$는 $1\times m$이다. 따라서 $\mathbf y^T=\mathbf s^TA+\mathbf e^T$이다.

표본을 행으로 쌓은 표기에서는 $A^T\mathbf s+\mathbf e$가 된다. 두 표기의 $i$번째 스칼라를 써 보면 같은 식이다.

[1번 글 8절](/posts/ai-security-lwe-mathematical-foundations/#8-lwe-표본-분포와-작은-오차) · [1번 글 9절](/posts/ai-security-lwe-mathematical-foundations/#9-여러-표본을-행렬로-쓰기)

</details>

<details><summary>5. [비교] 오차가 없을 때, 작은 오차가 있을 때, 오차를 법 전체에서 균등하게 뽑을 때 LWE 표본에서 비밀을 구할 수 있는지 비교하라.</summary>

표본을 행으로 쌓아 $\mathbf b=A\mathbf s+\mathbf e\pmod q$로 쓴다. $q$는 소수이고, 독립인 식 $n$개를 골라 $A$가 $n\times n$ 가역행렬이라고 하자.

오차가 없으면 $\mathbf s=A^{-1}\mathbf b$다. 가우스 소거로 구할 수 있다.

작은 오차가 있으면 행 연산 $R$을 곱해 $RA=I$로 만들어도

$$
R\mathbf b=RA\mathbf s+R\mathbf e=\mathbf s+R\mathbf e\pmod q
$$

가 남는다. 행끼리 더하고 피벗의 역원을 곱하는 계산이 오차에도 똑같이 적용된다. 법 $17$에서 피벗 $5$를 $1$로 만들려고 $5^{-1}=7$을 곱하면 오차 $1$도 $7$이 된다. $R\mathbf e$가 작다는 보장이 없으므로 이 식에서 $\mathbf s$를 읽어 낼 수 없다.

오차를 $\mathbb Z_q$ 전체에서 균등하게 뽑으면 고정된 $\mathbf a,\mathbf s$에 대해 $b=\langle\mathbf a,\mathbf s\rangle+e$도 균등하다. 표본의 분포가 $\mathbf s$와 무관해져 아무리 많이 모아도 비밀을 알 수 없다. 그래서 LWE에서는 오차를 무작위로 뽑되 $0$ 근처의 작은 값에 몰리게 한다.

소거법이 통하지 않는다고 해서 다른 효율적인 알고리즘까지 없다고 할 수는 없다. LWE가 어렵다는 근거는 9번의 환원에서 얻는다.

[1번 글 8절](/posts/ai-security-lwe-mathematical-foundations/#8-lwe-표본-분포와-작은-오차) · [1번 글 10절](/posts/ai-security-lwe-mathematical-foundations/#10-가우스-소거법으로-바로-풀리지-않는-이유)

</details>

<details><summary>6. [비교] 서로 다른 두 기저가 같은 격자를 생성하는 예를 들고 두 집합의 포함 관계를 양방향으로 보이라.</summary>

$B=(\mathbf b_1,\mathbf b_2)$가 기저라고 하자. $C=(\mathbf b_1,\mathbf b_1+\mathbf b_2)$의 두 열은 모두 $B$의 정수 결합이므로 $\mathcal L(C)\subseteq\mathcal L(B)$다. 거꾸로 $\mathbf b_2=(\mathbf b_1+\mathbf b_2)-\mathbf b_1$이므로 $\mathcal L(B)\subseteq\mathcal L(C)$다.

두 번째 열을 $2\mathbf b_2$로 바꾸는 경우에는 실수 선형결합으로 원래 공간을 모두 만들 수 있어도 $\mathbf b_2$를 얻으려면 계수 $1/2$이 필요하다. 같은 실수 벡터공간을 생성한다는 사실만으로 격자가 같다고 결론 내릴 수 없다.

[2번 글 2절](/posts/ai-security-lattices-and-lwe-hardness/#2-lattice-정수-계수로-생성하는-점들의-집합) · [2번 글 3절](/posts/ai-security-lattices-and-lwe-hardness/#3-같은-격자와-서로-다른-기저)

</details>

<details><summary>7. [정의] 연속 최솟값에서 벡터의 개수 대신 독립인 방향을 세는 이유를 SVP와 SIVP의 조건에 연결하라.</summary>

$\lambda_i$는 원점 중심의 닫힌 공 안에서 선형독립인 격자 벡터를 $i$개 고를 수 있게 되는 최소 반경이다. $\mathbf v,-\mathbf v,2\mathbf v$가 모두 공 안에 있어도 이들이 생성하는 공간의 차원은 1이다. 영벡터는 차원을 늘리지 않는다.

SVP의 목표는 길이가 $\lambda_1$인 0이 아닌 격자 벡터 하나다. 격자의 랭크를 $n$이라 하면 SIVP는 독립인 벡터 $n$개를 요구하며 그중 가장 긴 벡터의 길이를 최소화한다. 이때의 기준이 $\lambda_n$이다. 독립인 벡터들이 격자 전체의 정수 기저를 이루어야 한다는 조건까지 붙이지 않는다.

[2번 글 4절](/posts/ai-security-lattices-and-lwe-hardness/#4-successive-minima-독립인-방향을-확보하는-반경) · [2번 글 5절](/posts/ai-security-lattices-and-lwe-hardness/#5-svp-가장-짧은-비영-격자-벡터-찾기) · [2번 글 6절](/posts/ai-security-lattices-and-lwe-hardness/#6-sivp-짧은-독립-벡터-여러-개-찾기)

</details>

<details><summary>8. [정의] GapSVP와 근사 SIVP를 정의하고 GapSVP에서 답을 요구하지 않는 구간의 예를 들라. LLL은 무엇을 보장하는가?</summary>

근사 계수를 $\gamma=\gamma(n)\ge1$이라 하자. GapSVP의 입력은 격자 기저 $B$와 기준값 $d>0$이고 출력은 YES 또는 NO다.

$$
\begin{aligned}
\mathrm{YES}:&\quad\lambda_1(\mathcal L(B))\le d,\\
\mathrm{NO}:&\quad\lambda_1(\mathcal L(B))>\gamma d.
\end{aligned}
$$

입력이 둘 중 하나에 속한다고 약속한 문제다. $d<\lambda_1\le\gamma d$인 입력에는 어느 쪽을 출력해도 틀린 것이 아니다. $d=5,\ \gamma=3$이면 $\lambda_1=5$는 YES, $\lambda_1=16$은 NO다. $\lambda_1=15$는 아직 중간 구간이다. $\gamma=1$이면 중간 구간이 없어진다.

$\mathrm{SIVP}_\gamma$는 벡터를 직접 찾는 문제다. 선형독립인 격자 벡터 $\mathbf v_1,\ldots,\mathbf v_n$을 모두 $\|\mathbf v_i\|\le\gamma\lambda_n$이 되도록 찾는다. $\gamma=1$이면 7번의 SIVP와 같다.

LLL은 입력 길이에 대한 다항시간에 끝난다. 표준적인 설정에서 LLL이 출력한 기저의 첫 벡터는 $\|\mathbf b_1\|\le2^{(n-1)/2}\lambda_1$을 만족한다. 지수적으로 커지는 것은 실행시간이 아니라 근사 계수다. 이 보장만으로는 $\gamma$가 $n$의 다항식인 문제를 풀었다고 할 수 없다.

[2번 글 7절](/posts/ai-security-lattices-and-lwe-hardness/#7-근사-문제와-approximation-factor)

</details>

<details><summary>9. [유도] Regev의 환원을 쓰고 LWE가 어렵다는 근거를 이끌어 내라. “SVP가 NP-hard이므로 LWE도 NP-hard”라는 말은 왜 따라오지 않는가?</summary>

정수 $n,p$와 $\alpha\in(0,1)$이 $\alpha p>2\sqrt n$을 만족한다고 하자. $p$는 LWE의 법이고 $\overline\Psi_\alpha$는 $\alpha$로 폭을 정하는 가우스형 오차 분포다. $\mathrm{LWE}_{p,\overline\Psi_\alpha}$를 효율적으로 푸는 알고리즘이 있으면, 최악의 경우에도 GapSVP와 SIVP를 근사 계수

$$
\gamma=\widetilde O(n/\alpha)
$$

로 푸는 효율적인 양자 알고리즘이 있다. $\widetilde O$는 로그 인자를 생략한 표기다. 환원의 방향은

$$
\text{worst-case GapSVP, SIVP}\longrightarrow\text{average-case LWE}
$$

이다. 왼쪽은 어떤 격자가 들어와도 풀어야 하고, 오른쪽은 $\mathbf a$와 오차를 정해진 분포에서 뽑은 표본을 푼다. 대우로 읽으면 이 근사 격자 문제가 최악의 경우에 양자 알고리즘으로도 어려울 때 LWE도 어렵다. 방향이 반대였다면 격자 문제를 풀어 LWE를 풀 수 있다는 말이 되어 LWE의 난해성을 뒷받침하지 못한다.

정확한 SVP의 NP-hardness는 여기로 바로 옮겨 오지 않는다. 정리에 나오는 것은 $\gamma=\widetilde O(n/\alpha)$만큼 느슨한 근사 문제다. 환원도 NP-hardness를 옮길 때 쓰는 보통의 다항시간 환원이 아니라 양자 환원이다. 그래서 LWE의 난해성은 위의 근사 격자 문제가 어렵다는 **가정** 아래에서 말한다.

Ring-LWE에도 같은 방향의 양자 환원이 있다. 왼쪽이 ideal lattice의 근사 SIVP로 바뀌고 근사 계수는 $\widetilde O(\sqrt N/\alpha)$다. 법과 오차 분포에 붙는 조건도 따로 있다. 대상 격자가 다르므로 근사 계수만 비교해서 Ring-LWE가 일반 LWE보다 더 어렵다고 할 수는 없다.

[2번 글 1절](/posts/ai-security-lattices-and-lwe-hardness/#1-reduction-환원의-방향-다시-보기) · [2번 글 8절](/posts/ai-security-lattices-and-lwe-hardness/#8-격자-문제에서-lwe로의-환원) · [2번 글 9절](/posts/ai-security-lattices-and-lwe-hardness/#9-worst-case에서-average-case로) · [2번 글 10절](/posts/ai-security-lattices-and-lwe-hardness/#10-정확한-svp의-np-hardness와-lwe-가정) · [3번 글 10절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#10-ring-lwe와-ideal-lattice의-난해성)

</details>

### 복호화, 크기, 안전성

<details><summary>10. [유도] LWE 공개키로 한 비트를 암호화하고 복호화할 때 남는 세 오차 항의 출처와 부호를 설명하라.</summary>

비밀키 $\mathbf s$와 오차 $\mathbf e$를 $\chi^n$에서 작게 뽑는다. $\mathbf y^T=\mathbf s^TA+\mathbf e^T$로 두고 $(A,\mathbf y^T)$를 공개한다. 암호화할 때는 $\mathbf r,\mathbf x,x'$를 새로 작게 뽑는다. $h=\lfloor q/2\rfloor$에 대해 암호문은 $\mathbf a=A\mathbf r+\mathbf x$, $b=\mathbf y^T\mathbf r+x'+mh$다. 대입하면

$$
\begin{aligned}
b-\mathbf s^T\mathbf a
&=(\mathbf s^TA+\mathbf e^T)\mathbf r+x'+mh\\
&\quad-\mathbf s^T(A\mathbf r+\mathbf x)\\
&=mh+\mathbf e^T\mathbf r+x'-\mathbf s^T\mathbf x\pmod q.
\end{aligned}
$$

공개키 오차 $\mathbf e$에는 암호화 난수 $\mathbf r$가 곱해진다. $b$에 넣은 오차 $x'$는 그대로 남고, $\mathbf a$에 넣은 오차 $\mathbf x$는 $\mathbf s^T\mathbf a$를 빼므로 음의 부호가 붙는다. 이 합이 두 중심을 구별할 수 있을 만큼 작아야 한다. $\mathbf s$를 $\mathbb Z_q^n$ 전체에서 균등하게 뽑으면 $\mathbf x$가 작아도 $\mathbf s^T\mathbf x$는 커질 수 있다. 그래서 비밀키도 작게 뽑는다.

[3번 글 2절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#2-lwe-공개키-암호-keygen) · [3번 글 3절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#3-lwe-공개키-암호-encryption) · [3번 글 4절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#4-lwe-공개키-암호-decryption)

</details>

**11. [계산] 원형 거리와 복호화 경계**

$q=40$이고 비트 0과 1의 중심이 각각 $0,20$이다. 복호화 중간값 $t$가 차례로 $37,12,30,9$라면 어느 쪽에 더 가까운가? 동점도 표시하라.

<details><summary>11번 풀이</summary>

$0$과 $20$을 원에 표시한다. 법이 $40$일 때 $0$까지는 $t$와 $40-t$ 중 작은 거리로 잰다.

| $t$ | $0$까지 | $20$까지 | 가까운 쪽의 비트 |
| --- | --- | --- | --- |
| 37 | 3 | 17 | 0 |
| 12 | 12 | 8 | 1 |
| 30 | 10 | 10 | 동점 |
| 9 | 9 | 11 | 0 |

$30$에서 구현이 동점 규칙에 따라 한쪽을 출력할 수는 있다. 그러나 원래 비트가 어느 쪽이었는지는 거리만으로 보장할 수 없다. 그래서 충분조건을 $|e|<10$으로 쓴다.

[3번 글 4절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#4-lwe-공개키-암호-decryption)

</details>

<details><summary>12. [유도] Ring-LWE 공개키 암호에서 암호문의 두 다항식을 쓰고 복호화의 정확성 조건을 계수별로 설명하라.</summary>

$R_q$에서 계수가 작은 $s,e$를 뽑아 $(a,b=as+e)$를 공개하고 $s$를 비밀키로 둔다. $m$은 계수가 0 또는 1인 다항식이고 $h=\lfloor q/2\rfloor$다. 암호화할 때는 작은 $r,e_1,e_2$를 새로 뽑아 $(u,v)=(ar+e_1,br+e_2+mh)$를 만든다.

$$
\begin{aligned}
v-us
&=(as+e)r+e_2+mh-(ar+e_1)s\\
&=mh+er+e_2-e_1s.
\end{aligned}
$$

다항식 곱이 교환 가능해서 $asr$와 $ars$가 상쇄된다. $X^N=-1$로 줄인 뒤 남은 오차 다항식의 **각 계수**가 충분히 작아야 한다. $e_1s$가 들어 있으므로 비밀키 $s$도 작아야 한다. 짝수 $q$에서 모든 오차 계수의 절댓값이 $q/4$ 미만이면 $0$ 또는 $q/2$ 중 가까운 쪽을 골라 $N$비트를 복호화한다.

[3번 글 11절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#11-ring-lwe-공개키-암호-keygen과-encryption) · [3번 글 12절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#12-ring-lwe-공개키-암호-decryption)

</details>

<details><summary>13. [비교] 행렬을 쓰는 공개키 암호와 Ring-LWE 공개키 암호의 크기를 같은 단위로 비교하라.</summary>

정사각행렬을 쓰는 LWE 공개키 암호에서는 $A$에 $n^2$개, $\mathbf y$에 $n$개의 법 $q$ 원소가 필요하다. 암호문 $(\mathbf a,b)$에는 $n+1$개가 들어가고 메시지는 한 비트다.

Ring-LWE의 공개키와 암호문은 각각 차수 $N$ 미만 다항식 두 개다. 따라서 각각 계수 $2N$개를 저장한다. 암호문 한 쌍에는 메시지 $N$비트를 담으므로 메시지 한 비트당 계수 두 개가 든다.

고정 길이로 계수 하나를 적을 때 $\lceil\log_2 q\rceil$비트가 필요하다. 따라서 압축을 생략한 Ring-LWE 암호문 **전체** 크기는 $2N\lceil\log_2 q\rceil$비트다. 두 방식에서 차원 기호를 똑같이 놓는다고 동일한 보안 수준까지 보장되는 것은 아니다.

[3번 글 7절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#7-행렬-기반-구성의-크기) · [3번 글 14절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#14-ring-lwe-공개키-암호의-안전성과-크기)

</details>

<details><summary>14. [유도] LWE 공개키 암호가 IND-CPA 안전함을 보일 때 LWE 가정을 어디에 두 번 쓰는가?</summary>

공격자가 공개키 $(A,\mathbf y^T)$와 암호문 $(\mathbf a,b)$를 보고도 어느 메시지를 암호화했는지 구별하지 못해야 한다. 실험의 정의는 16번에 있다. 여기서는 비밀도 $\chi^n$에서 뽑는 LWE의 **판정형** 가정을 쓴다. LWE 표본과 균등한 값을 효율적으로 구별할 수 없다는 가정이다. $\mathbf s$를 찾기 어렵다는 것만으로는 메시지를 구별하기 어렵다고 할 수 없다.

첫 번째는 공개키다. $\mathbf y^T=\mathbf s^TA+\mathbf e^T$는 비밀이 $\mathbf s$인 표본 $n$개다. 가정에 따라 $\mathbf y$를 $A$와 독립인 균등한 벡터로 바꿔도 공격자는 구별하지 못한다.

두 번째는 암호문이다. $A$와 균등한 $\mathbf y^T$를 위아래로 쌓으면 균등한 $(n+1)\times n$ 행렬이다. 암호문에서 메시지를 뺀 부분은

$$
\begin{pmatrix}\mathbf a\\b-mh\end{pmatrix}
=\begin{pmatrix}A\\\mathbf y^T\end{pmatrix}\mathbf r
+\begin{pmatrix}\mathbf x\\x'\end{pmatrix}\pmod q
$$

이므로 비밀이 $\mathbf r$인 표본 $n+1$개다. 가정을 한 번 더 써서 이 벡터도 균등한 값으로 바꾼다.

균등한 값에 $mh$를 더해도 균등하다. 마지막 암호문은 $m$과 독립이라 무작위로 찍는 것보다 잘 맞힐 수 없다. 원래 실험에서 공격자가 얻는 이점은 두 번 바꾸는 동안 생긴 무시 가능한 차이뿐이다.

Ring-LWE 공개키 암호도 순서가 같다. $(a,as+e)$를 균등한 $(a,b)$로 바꾼 뒤 $(ar+e_1,br+e_2)$를 비밀이 $r$인 표본 두 개로 본다.

[3번 글 1절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#1-small-secret-lwe) · [3번 글 6절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#6-ind-cpa-안전성의-논리) · [3번 글 14절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#14-ring-lwe-공개키-암호의-안전성과-크기)

</details>

## 2. 동형암호

### 정확성과 IND-CPA

<details><summary>15. [정의] 동형암호의 네 알고리즘을 쓰고 연산 전후에 어떤 값이 같아야 하는지 설명하라.</summary>

준동형사상은 연산을 보존하는 함수다. 두 대수적 구조의 연산을 각각 $\star,\circ$라고 할 때 함수 $h$가

$$
h(x\star y)=h(x)\circ h(y)
$$

를 만족하면 준동형사상이다. 동형암호는 암호화된 데이터에서 이 성질을 쓴다. 암호문을 복호화하지 않고 연산해도, 나중에 복호화하면 평문에 직접 연산한 것과 같은 결과가 나온다.

알고리즘은 네 개다.

$$
\mathcal E=(\mathrm{KeyGen},\mathrm{Enc},\mathrm{Eval},\mathrm{Dec}).
$$

$\mathrm{KeyGen}$은 비밀키 $sk$, 공개키 $pk$, 평가키 $evk$를 만든다. 공개키로 평문들을 암호화하고, 평가키로 암호문 위에서 함수 $f$를 계산한 뒤 비밀키로 복호화한다.

$$
(sk,pk,evk)\leftarrow\mathrm{KeyGen}(1^\lambda),
$$

$$
ct_i\leftarrow\mathrm{Enc}(m_i,pk),\qquad
ct_f\leftarrow\mathrm{Eval}(ct_1,\ldots,ct_\ell,f,evk).
$$

연산 전후에 맞아야 하는 식은

$$
\mathrm{Dec}(ct_f,sk)=f(m_1,\ldots,m_\ell)
$$

이다. 암호화부터 이어 쓰면

$$
\mathrm{Dec}\!\left(
\mathrm{Eval}\bigl(\mathrm{Enc}(m_1,pk),\ldots,
\mathrm{Enc}(m_\ell,pk),f,evk\bigr),sk
\right)=f(m_1,\ldots,m_\ell)
$$

가 성립해야 한다. 정확한 동형암호에서는 허용된 평문과 연산에 대해 이 식이 압도적으로 높은 확률로 성립한다. 실수를 다루는 근사 동형암호에서는 작은 오차를 허용해

$$
\mathrm{Dec}(ct_f,sk)\approx f(m_1,\ldots,m_\ell)
$$

로 쓴다.

암호화에 난수를 쓰므로 같은 평문도 암호화할 때마다 암호문이 달라질 수 있다. 그래서 암호문끼리 같은지가 아니라 **연산한 암호문을 복호화한 값이 평문 연산 결과와 같은지**를 식으로 쓴다.

**기억할 흐름**

평문 연산을 암호문에서 수행 → 복호화하면 같은 결과 → 근사 동형암호에서는 작은 오차 허용.

필기 18–20쪽 · [4번 글 5절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#5-동형암호의-네-알고리즘) · [4번 글 6절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#6-정확성-어떤-결과가-나와야-하는가)

</details>

<details><summary>16. [정의] 공개키 암호의 IND-CPA 실험을 순서대로 쓰고 안전성 조건을 설명하라.</summary>

공개키 암호(PKE)는 키 생성, 암호화, 복호화로 이루어진다.

$$
\mathcal E=(\mathrm{Gen},\mathrm{Enc},\mathrm{Dec}).
$$

공격자는 공개키를 알고 있어 원하는 평문을 직접 암호화해 볼 수 있다. 그래도 받은 암호문이 두 후보 평문 중 어느 쪽을 암호화한 것인지 의미 있는 확률로 구별하지 못하면 IND-CPA 안전하다.

실험은 이렇게 진행한다. 도전자가 키 쌍 $(pk,sk)$를 만들어 $pk$만 공격자에게 준다. 공격자는 길이가 같은 두 평문 $m_0,m_1$을 고른다. 도전자는 균등한 비트 $b\in\{0,1\}$를 뽑고

$$
ct^*\leftarrow\mathrm{Enc}(m_b,pk)
$$

를 공격자에게 준다. 공격자는 공개키와 도전 암호문을 보고 $b'$를 출력하며, $b'=b$이면 이긴다.

아무 정보 없이 찍어도 $1/2$은 맞는다. 모든 확률적 다항시간 공격자 $A$에 대해

$$
\Pr\!\left[\mathrm{PubK}^{CPA}_{A,\mathcal E}(\lambda)=1\right]
=\Pr[b'=b]
\le\frac12+\mathrm{negl}(\lambda)
$$

이면 이 PKE는 IND-CPA 안전하다. $\mathrm{negl}(\lambda)$는 보안 파라미터가 커질 때 어떤 역다항식보다도 작아지는 무시 가능한 함수다.

확률은 키 생성, 암호화, 도전 비트, 공격자의 난수 전체에 대해 잰다. 암호화에 난수를 써서 같은 평문이 매번 다른 암호문이 된다고 해도, 그것만으로 위 부등식이 나오지는 않는다.

**기억할 흐름**

공개키 → 공격자가 두 평문 선택 → 무작위 한쪽 암호화 → 어느 쪽인지 추측 → 성공 확률이 $1/2+\mathrm{negl}$ 이하.

필기 21–23쪽 · [4번 글 7절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#7-공개키-암호와-ind-cpa-실험) · [4번 글 8절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#8-ind-cpa-안전성의-정의)

</details>

<details><summary>17. [유도] 누구나 Eval을 실행할 수 있어도 IND-CPA와 모순되지 않는 이유를 보이라. 평가키는 어디에 포함되는가?</summary>

$\mathrm{Eval}$이 공개되어 있으니 공격자도 암호문에 연산할 수 있다. 하지만 암호문을 바꿀 수 있는 것과 평문을 아는 것은 다르다. IND-CPA가 제한하는 것은 두 후보 평문을 구별하는 능력이다.

$\mathrm{Eval}$을 써서 도전 암호문을 구별하는 공격자 $A$가 있다고 하자. 같은 공개키와 평가키를 받는 IND-CPA 실험에서 공격자 $B$를 만든다. $B$는 공개정보를 $A$에게 그대로 주고, $A$가 고른 두 평문은 도전자에게, 도전 암호문은 $A$에게 전달한다. $A$가 동형 연산을 하려고 하면 $B$가 공개된 다항시간 알고리즘 $\mathrm{Eval}$을 직접 실행한다. 마지막에는 $A$의 추측을 그대로 출력한다.

$A$가 보는 공개정보와 도전 암호문의 분포가 원래 실험과 같으므로

$$
\Pr[B\text{가 성공}]=\Pr[A\text{가 성공}]
$$

이다. $A$에게 의미 있는 이점이 있으면 $B$도 IND-CPA 실험에서 같은 이점을 얻어 안전성 가정에 어긋난다. 공개정보만으로 실행하는 $\mathrm{Eval}$은 공격자가 원래 할 수 있던 계산이라 새로운 구별 능력을 주지 않는다.

평가키 $evk$를 공개하는 방식이라면 여기서 말하는 안전성은 $evk$까지 공격자에게 준 실험에서의 안전성이다. $evk$는 비밀키로 만든 값이라, 공개해도 안전하다는 것이 기존 PKE의 안전성에서 저절로 따라오지는 않는다.

**기억할 흐름**

Eval 공격자 가정 → PKE 공격자가 공개 Eval을 그대로 실행 → 같은 구별 성공률 → PKE 안전성과 모순.

필기 23쪽 · [4번 글 9절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#9-공개-동형-연산이-있어도-ind-cpa를-쓰는-이유)

</details>

### 실수 인코딩과 기본 연산

<details><summary>18. [유도] 실수 계수 다항식을 인코딩하고 암호화한 뒤 복호화 식에 남는 오차를 모두 쓰라.</summary>

$N$을 $2$의 거듭제곱으로 잡고

$$
R_q=\mathbb Z_q[X]/(X^N+1)
$$

위에서 계산한다. 실수 계수 다항식 $m$은 정수 계수 환에 그대로 넣을 수 없다. 큰 스케일 $\Delta$를 곱하고 계수별로 반올림해

$$
M=\lfloor\Delta m\rceil=\Delta m+\rho
$$

로 인코딩한다. $\rho$는 인코딩 오차다. 스케일이 클수록 나중에 스케일로 나눈 오차는 작아진다. 대신 메시지와 오차가 법 $q$ 안에 들어오도록 파라미터를 정해야 한다.

비밀키 $s$와 오차 $e_{\mathrm{pk}}$를 작은 다항식으로 뽑아 공개키를

$$
pk=(b_{\mathrm{pk}},a_{\mathrm{pk}}),\qquad
b_{\mathrm{pk}}=-a_{\mathrm{pk}}s+e_{\mathrm{pk}}\pmod q
$$

로 만든다. 그러면 $b_{\mathrm{pk}}+a_{\mathrm{pk}}s=e_{\mathrm{pk}}$다. 암호화할 때는 작은 다항식 $r,e_0,e_1$을 새로 뽑아

$$
ct=(b,a)
=r(b_{\mathrm{pk}},a_{\mathrm{pk}})+(e_0,e_1)+(M,0)
$$

로 계산한다. 성분별로 쓰면

$$
b=rb_{\mathrm{pk}}+e_0+M,\qquad
a=ra_{\mathrm{pk}}+e_1.
$$

복호화 식을 전개하면

$$
\begin{aligned}
b+as
&=rb_{\mathrm{pk}}+e_0+M+(ra_{\mathrm{pk}}+e_1)s\\
&=r(b_{\mathrm{pk}}+a_{\mathrm{pk}}s)+e_0+e_1s+M\\
&=\Delta m+\rho+re_{\mathrm{pk}}+e_0+e_1s.
\end{aligned}
$$

오차 네 개를 $e$로 묶으면

$$
b+as=\Delta m+e\pmod q.
$$

값과 오차가 허용 범위에 있으면 중심 대표값을 취해

$$
\frac{b+as}{\Delta}=m+\frac e\Delta\approx m
$$

으로 복원한다. 뒤에 나오는 동형 연산은 모두 $b+as=\Delta m+e$가 어떻게 바뀌는지로 확인한다.

**기억할 흐름**

스케일·반올림 → 공개키의 큰 항이 비밀키로 상쇄 → $\Delta m+$작은 오차 → 스케일로 나누어 복원.

필기 24–26쪽 · [5번 글 4절](/posts/ai-security-real-number-encoding-and-scale/#4-실수-다항식용-ring-lwe-키-생성) · [5번 글 5절](/posts/ai-security-real-number-encoding-and-scale/#5-암호화와-근사-복호화)

</details>

<details><summary>19. [비교] 동형 덧셈과 평문 곱셈을 정의하고 각 연산에서 성분 수와 스케일이 어떻게 되는지 설명하라.</summary>

두 암호문의 스케일이 같고

$$
b_1+a_1s=\Delta m_1+e_1,\qquad
b_2+a_2s=\Delta m_2+e_2
$$

라고 하자. 동형 덧셈은 대응하는 성분끼리 더해

$$
ct_1\oplus ct_2=(b_1+b_2,a_1+a_2)
$$

로 정의한다. 복호화하면

$$
(b_1+b_2)+(a_1+a_2)s
=\Delta(m_1+m_2)+(e_1+e_2)
$$

가 되고, 스케일로 나누면 평문 합의 근삿값을 얻는다. 성분 수와 스케일은 그대로이고 오차는 더해진다.

평문 $p$를 $\bar p=\lfloor\Delta p\rceil$로 인코딩하면 평문 곱셈은

$$
\bar p\odot(b,a)=(\bar p b,\bar p a)
$$

이고 복호화 식은

$$
\bar p b+\bar p as
=\bar p(b+as)
=\bar p(\Delta m+e)
\approx\Delta^2pm
$$

이다. 여전히 두 성분이고 $s$에 대한 일차식이다. 그러나 곱하는 평문에도 스케일 $\Delta$가 붙어 있었으므로 결과의 스케일은 $\Delta^2$다.

**기억할 흐름**

덧셈은 성분끼리 더하고 스케일 유지 / 평문 곱셈은 두 성분에 같은 평문을 곱하고 스케일도 곱해짐.

필기 27–28쪽 · [5번 글 7절](/posts/ai-security-real-number-encoding-and-scale/#7-동형-덧셈-스케일은-유지되고-오차는-더해진다) · [5번 글 8절](/posts/ai-security-real-number-encoding-and-scale/#8-동형-평문-곱셈-두-입력의-스케일을-곱한다)

</details>

### 곱셈과 키 전환

<details><summary>20. [유도] 두 암호문의 곱을 키와 평문 양쪽에서 각각 전개하라. 왜 두 가지 후처리가 필요한가?</summary>

두 암호문의 복호화 식을 곱하면

$$
\begin{aligned}
(b_1+a_1s)(b_2+a_2s)
&=b_1b_2+(b_1a_2+a_1b_2)s+a_1a_2s^2\\
&=d_0+d_1s+d_2s^2,
\end{aligned}
$$

여기서

$$
d_0=b_1b_2,\quad d_1=b_1a_2+a_1b_2,\quad d_2=a_1a_2
$$

이다. $b+as$였던 식에 $s^2$항이 생겨 세 성분 $(d_0,d_1,d_2)$가 필요하다. 이대로 곱셈을 반복하면 비밀키의 차수와 암호문의 성분 수가 계속 늘어난다.

평문 쪽으로 전개하면

$$
\begin{aligned}
(\Delta m_1+e_1)(\Delta m_2+e_2)
&=\Delta^2m_1m_2+\widetilde e,\\
\widetilde e
&=\Delta(m_1e_2+m_2e_1)+e_1e_2.
\end{aligned}
$$

서로 다른 문제가 두 개 남는다. $s^2$항은 재선형화로 없앤다. 키 전환을 써서 $s^2$항을 $s$의 일차식으로 바꾸고 암호문을 두 성분으로 되돌린다. $\Delta^2$가 된 스케일은 rescaling으로 원래와 비슷한 크기까지 낮춘다.

**기억할 흐름**

곱 전개 → 세 성분·$s^2$·스케일 $\Delta^2$ → 재선형화로 두 성분 → rescaling으로 스케일 조정.

필기 28–30쪽 · [6번 글 2절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#2-암호문-두-개를-곱하면-세-성분이-필요하다) · [6번 글 3절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#3-relinearization-제곱-항을-두-성분으로-바꾸기)

</details>

<details><summary>21. [유도] 키 전환의 목표를 식으로 쓰고 보조 법을 쓰는 이유를 오차 항으로 설명하라.</summary>

키 전환은 비밀키 $s_1$에 대한 암호문 $(b,a)$를, 같은 평문을 담고 비밀키 $s_2$로 읽는 암호문 $(b',a')$로 바꾼다. 식으로 쓰면

$$
b'+a's_2=b+as_1+e_{\mathrm{KS}}\pmod q
$$

이고 $e_{\mathrm{KS}}$는 새로 생기는 작은 오차다. $b$에는 키가 곱해져 있지 않으니 그대로 두고

$$
\beta+\alpha s_2=as_1+e_{\mathrm{KS}}
$$

인 쌍을 구하면 최종 암호문은

$$
ct'=(b+\beta,\alpha)
$$

이다. $as_1$ 전체를 이 쌍으로 바꿨으므로 두 번째 성분에 원래의 $a$를 다시 더하지 않는다.

먼저 떠오르는 방법은 $s_1$을 $s_2$로 암호화해 둔 키를 쓰는 것이다. $b_0+a_0s_2=s_1+e_0$인 쌍에 $a$를 곱하면

$$
ab_0+aa_0s_2=as_1+ae_0
$$

가 된다. 암호문 성분 $a$는 작지 않으므로 오차 $ae_0$가 너무 커진다.

그래서 큰 보조 정수 $P$를 두고 법을 $Pq$로 넓힌 환에서

$$
ksk=(b_k,a_k)\in R_{Pq}^2,\qquad
b_k+a_ks_2=Ps_1+e_k\pmod{Pq}
$$

인 키를 만든다. 작은 $e_k$를 뽑아

$$
b_k=-a_ks_2+Ps_1+e_k\pmod{Pq}
$$

로 두면 된다. 이 키를 쓸 때는 $a$의 계수를 정수 대표값으로 읽어 $R_{Pq}$에서 두 키 성분에 곱하고, 그 결과의 대표값을 $P$로 나눠 반올림한다.

$$
\beta=\left\lfloor\frac{ab_k}{P}\right\rceil\bmod q,
\qquad
\alpha=\left\lfloor\frac{aa_k}{P}\right\rceil\bmod q.
$$

그러면

$$
\begin{aligned}
\beta+\alpha s_2
&=as_1+\frac{ae_k}{P}+e_{\mathrm{round}}\\
&=as_1+e_{\mathrm{KS}}\pmod q.
\end{aligned}
$$

앞에서 문제였던 $ae_0$ 자리에 $ae_k/P$가 들어가 오차가 작아진다. $e_{\mathrm{round}}$에는 두 성분의 반올림 오차가 들어 있고, 두 번째 성분의 것에는 비밀키가 곱해진다. 파라미터를 알맞게 잡으면 작은 $e_{\mathrm{KS}}$로

$$
(b+\beta)+\alpha s_2=b+as_1+e_{\mathrm{KS}}
$$

를 얻는다.

나누기와 반올림은 정수 대표값에 하는 계산이다. 법 안에서 역원 $P^{-1}$을 곱하는 것으로 바꿀 수 없다. 키 전환 키는 비밀키를 아는 쪽이 키를 만들 때 미리 준비하고, 평가자는 암호문과 공개된 키 전환 키만으로 변환한다.

**기억할 흐름**

$as_1$을 $s_2$ 아래의 쌍으로 바꿈 → 단순 곱은 오차 폭증 → $Ps_1$을 큰 법에서 준비 → 곱하고 $P$로 나누기·반올림 → 작은 추가 오차로 키 변환.

필기 30–32쪽 · [6번 글 4절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#4-일반적인-키-전환의-목표) · [6번 글 5절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#5-단순한-평가키에는-잡음이-증폭되는-문제가-있다) · [6번 글 7절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#7-보조-법-pqpqpq를-사용하는-키-전환)

</details>

<details><summary>22. [흐름] 곱셈 키의 조건을 쓰고 세 성분을 두 성분으로 되돌리는 과정을 설명하라.</summary>

$d_0+d_1s+d_2s^2$에서 $s^2$항만 키 전환으로 바꾼다. 출발 키가 $s^2$, 도착 키가 $s$다. 곱셈 키는

$$
mk=(b_{\mathrm{mul}},a_{\mathrm{mul}})\in R_{Pq}^2
$$

이고

$$
b_{\mathrm{mul}}+a_{\mathrm{mul}}s
=Ps^2+e_{\mathrm{mul}}\pmod{Pq}
$$

를 만족한다. 이 키로

$$
(\bar b,\bar a)=\mathrm{KS}_{s^2\to s}(d_2)
$$

를 계산하면

$$
\bar b+\bar a s=d_2s^2+e_{\mathrm{KS}}\pmod q
$$

가 된다. 출력 암호문은

$$
ct_\times=(b_\times,a_\times)
=(d_0+\bar b,d_1+\bar a)
$$

이다. 복호화하면

$$
\begin{aligned}
b_\times+a_\times s
&=(d_0+\bar b)+(d_1+\bar a)s\\
&=d_0+d_1s+d_2s^2+e_{\mathrm{KS}}\\
&=\Delta^2m_1m_2+\widetilde e+e_{\mathrm{KS}}
\end{aligned}
$$

이다. 평문 곱은 그대로이고, 암호문은 다시 두 성분이라 원래 비밀키 $s$로 복호화한다. 스케일은 아직 $\Delta^2$이므로 필요하면 이어서 rescaling을 한다.

**기억할 흐름**

$d_0,d_1,d_2$ 계산 → 곱셈 키로 $d_2s^2$를 일차식으로 바꿈 → $(d_0+\bar b,d_1+\bar a)$ → 두 성분·스케일 $\Delta^2$.

필기 33쪽 · [6번 글 8절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#8-최종-동형-암호문-곱셈-알고리즘)

</details>

<details><summary>23. [유도] Rescaling 전후의 복호화 식을 비교하라. 법과 스케일, 반올림 오차는 어떻게 되는가?</summary>

재선형화까지 끝난 암호문을 $(b,a)$, 평문 곱을 $m$이라고 하자. 오차에도 스케일 $\Delta$가 한 번 붙어 있다고 보고 전체 오차를 $\Delta e$로 쓰면

$$
b+as=\Delta^2m+\Delta e\pmod q
$$

이다. 곱셈을 반복하면 스케일이 계속 커져 법 안에 값을 담기 어렵다. 다른 암호문과 더할 때도 스케일을 맞춰야 한다. 그래서 두 성분을 알맞은 수로 나눠 스케일을 낮춘다.

$$
q=dq',\qquad d\approx\Delta
$$

라 하고 계수별로 나눠 반올림해

$$
b_{\mathrm{res}}=\left\lfloor\frac bd\right\rceil\bmod q',
\qquad
a_{\mathrm{res}}=\left\lfloor\frac ad\right\rceil\bmod q'
$$

를 계산한다. 그러면

$$
\begin{aligned}
b_{\mathrm{res}}+a_{\mathrm{res}}s
&=\frac1d(b+as)+e_{\mathrm{round}}\\
&=\frac{\Delta^2}{d}m+\frac\Delta d e+e_{\mathrm{round}}\pmod{q'}.
\end{aligned}
$$

새 스케일과 오차를

$$
\Delta'=\frac{\Delta^2}{d}\approx\Delta,\qquad
e_{\mathrm{res}}=\frac\Delta d e
$$

로 두면

$$
b_{\mathrm{res}}+a_{\mathrm{res}}s
=\Delta'm+e_{\mathrm{res}}+e_{\mathrm{round}}
$$

이다. 복원할 때는 새 스케일 $\Delta'$로 나눈다. 비밀키는 $s$ 그대로이고 법은 $q$에서 $q'=q/d$로 줄어든다. 오차도 $d$로 나뉘지만 스케일도 같이 줄어드니 상대적인 정밀도가 좋아지지는 않는다. 여기에 반올림 오차가 더해진다.

**기억할 흐름**

곱셈 뒤 스케일 $\Delta^2$ → $d\approx\Delta$로 성분별 나누기·반올림 → 새 스케일 $\Delta^2/d$ → 법도 $q/d$로 감소.

필기 33쪽 · [6번 글 9절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#9-rescaling-법과-스케일을-함께-줄인다)

</details>

### 스케일 손계산

**24. [계산] 작은 오차와 큰 스케일**

실수 계수 $m=1.18$을 $M=\lfloor\Delta m\rceil$로 바꾼다. 법은 $96$이고 인코딩 이후에 더해지는 오차가 $+1$이다. $\Delta=8,32$일 때의 복원값을 구하고 $64$로 키웠을 때도 확인하라.

<details><summary>24번 풀이</summary>

첫 번째는 $8\cdot1.18=9.44$에서 $M=9$, 두 번째는 $32\cdot1.18=37.76$에서 $M=38$이다. 복호화 직전의 값은 각각 $10,39$다. 둘 다 $[-48,48)$에 들어온다.

$$
10/8=1.25,\qquad 39/32=1.21875.
$$

실제 값과의 차이는 각각 $0.07$, $0.03875$다. $\Delta=64$이면 반올림한 값이 $76$이고 오차를 더하면 $77$이다. 중심 대표값이 $77-96=-19$가 되어 $-19/64$로 읽힌다. 이 경우에는 반올림보다 표현 범위를 넘은 것이 문제다.

[5번 글 2절](/posts/ai-security-real-number-encoding-and-scale/#2-실수-계수-다항식을-정수-계수로-옮기기) · [5번 글 3절](/posts/ai-security-real-number-encoding-and-scale/#3-스케일은-정밀도와-표현-범위를-함께-바꾼다)

</details>

**25. [계산] 두 성분을 나눠 반올림하기**

상수항만 남긴 예에서 재선형화 직후 $(b,a)=(53,19)$, $s=2$, $q=512$, 스케일은 $64$다. $d=8$로 rescaling하라. 전후 복원값의 차이를 반올림 오차로 설명하라.

<details><summary>25번 풀이</summary>

기존 복호화 값은 $53+19\cdot2=91$이다. 스케일이 $64$이므로 $91/64=1.421875$다. 두 성분의 반올림은 각각 $\lfloor53/8\rceil=7$, $\lfloor19/8\rceil=2$다.

새 법은 $64$, 새 스케일은 $8$이다. $(7,2)$를 같은 키로 읽으면 $(7+2\cdot2)/8=11/8=1.375$다. 차이는 $-3/64$다.

두 성분의 반올림 오차는 $3/8,-3/8$이다. 복호화 식에서는 두 번째 오차에 키가 곱해져 $3/8-2\cdot3/8=-3/8$이 남는다. 새 스케일 $8$로 나누면 앞의 차이와 일치한다.

[6번 글 9절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#9-rescaling-법과-스케일을-함께-줄인다) · [6번 글 10절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#10-검산-곱셈에서-rescaling까지-한-번-계산하기)

</details>

## 3. 인코딩과 회전

### 평가값과 복소수 슬롯

이 절에서 $N$은 2 이상의 2의 거듭제곱이고 법다항식은 $X^N+1$이다.

<details><summary>26. [비교] 벡터를 계수에 넣을 때와 평가값에 넣을 때 다항식 곱의 의미를 비교하라.</summary>

벡터의 성분을 다항식의 계수에 그대로 넣는 것이 계수 인코딩이다. $(m_0,m_1)$을 $m_0+m_1X$에 넣으면 다항식 덧셈은 벡터의 성분별 덧셈과 같다. 그러나 곱하면

$$
(m_0+m_1X)(u_0+u_1X)
=m_0u_0+(m_0u_1+m_1u_0)X+m_1u_1X^2
$$

가 되어 다른 자리의 값끼리 섞인다. 원하는 성분별 곱 $(m_0u_0,m_1u_1)$로 바로 읽을 수 없다.

그래서 계수 대신 정해진 점에서의 평가값에 데이터를 둔다. 서로 다른 점 $t_0,\ldots,t_{N-1}$에 대해

$$
f(t_i)=m_i,\qquad g(t_i)=u_i
$$

가 되도록 차수 $N-1$ 이하의 다항식을 보간하면

$$
(f+g)(t_i)=m_i+u_i,\qquad
(fg)(t_i)=m_iu_i
$$

이다. 평가값을 슬롯으로 읽으면 덧셈과 곱셈이 모두 성분별 연산이 된다.

남는 문제는 차수다. $fg$의 차수는 최대 $2N-2$까지 올라가므로 몫환에서 나머지를 취해 다시 $N$차 미만으로 줄여야 한다. 이때 슬롯의 평가값이 바뀌지 않아야 하고, 그래서 평가점을 법다항식의 근으로 고른다.

**기억할 흐름**

계수에 넣으면 곱할 때 값이 섞임 → 평가값에 넣으면 곱도 성분별 → 나머지 연산 후에도 평가값이 유지되어야 함.

필기 34쪽 · [7번 글 1절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#1-계수에-데이터를-넣는-방법에서-평가값에-넣는-방법으로) · [7번 글 2절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#2-lagrange-interpolation-값들로부터-다항식을-정한다)

</details>

<details><summary>27. [유도] 몫환에서 법다항식의 근을 평가점으로 골라야 하는 이유를 대표값으로 설명하라.</summary>

암호 연산은 $X^N+1$을 법으로 하는 몫환에서 한다. 몫환의 원소 $[f]$는 다항식 하나가 아니라

$$
p(X)=f(X)+(X^N+1)h(X)
$$

꼴의 다항식을 모두 모은 동치류다. $[f]$의 평가값으로 데이터를 나타내려면 대표값 $p$를 무엇으로 골라도 같은 값이 나와야 한다.

평가점 $t$에서

$$
p(t)=f(t)+(t^N+1)h(t)
$$

이므로 모든 $h$에 대해 $p(t)=f(t)$이려면

$$
t^N+1=0
$$

이어야 한다. 곧 평가점은 $X^N+1$의 근이다. 다른 점을 고르면 같은 동치류의 두 대표값이 서로 다른 데이터를 나타낼 수 있어 인코딩이 잘 정의되지 않는다.

근을 $\zeta_i$라 하고 평가 사상을

$$
\sigma([f])=(f(\zeta_0),\ldots,f(\zeta_{N-1}))
$$

로 정의하면 법다항식의 배수를 더해도 평가값이 그대로다. 다항식의 합과 곱은 평가값의 성분별 합과 곱이 되고, $fg$를 $X^N+1$로 나눠 차수를 줄여도 각 근에서의 값은 변하지 않는다.

그래서 몫환의 연산과 슬롯별 연산이 서로 어긋나지 않는다.

**기억할 흐름**

몫환은 동치류 → 대표값을 바꿔도 같은 데이터여야 함 → $(t^N+1)h(t)=0$ → 평가점은 $X^N+1$의 근.

필기 34–35쪽 · [7번 글 3절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#3-몫환의-원소를-평가하려면-대표값과-무관해야-한다)

</details>

<details><summary>28. [유도] 법다항식의 복소근을 모두 구하고 독립적인 복소수 슬롯 수를 설명하라.</summary>

$X^N+1=0$이면 $X^N=-1$이므로 근은 단위원 위에 있다. $-1=e^{(2k+1)\pi i}$를 쓰면 서로 다른 $N$개의 근은

$$
\widetilde\zeta_k=e^{\pi i(2k+1)/N},\qquad k=0,\ldots,N-1
$$

이다. $2N$차 단위근 중 지수가 홀수인 것들이다. $N$이 $2$의 거듭제곱이면 홀수 지수는 $2N$과 서로소이므로 모두 원시 $2N$차 단위근이다.

근은 켤레끼리 짝을 이루어

$$
\widetilde\zeta_{N-1-k}=\overline{\widetilde\zeta_k}
$$

이다. $f$의 계수가 실수이면

$$
f(\overline\zeta)=\overline{f(\zeta)}
$$

이므로

$$
f(\widetilde\zeta_{N-1-k})
=\overline{f(\widetilde\zeta_k)}.
$$

켤레 쌍에서 한쪽 값을 정하면 다른 쪽은 저절로 정해진다. 그래서 $N$개 평가값 중 자유롭게 고를 수 있는 복소수는 $N/2$개다. 홀수 지수를 $1,3,5,\ldots$ 순서로 놓고 전체 평가값을

$$
(z_0,\ldots,z_{N/2-1},
\overline{z_{N/2-1}},\ldots,\overline{z_0})
$$

로 채워 보간하면 실수 계수 다항식이 나온다. 실수 계수 $N$개의 자유도와 복소수 $N/2$개의 자유도도 서로 맞는다.

임의의 복소수 벡터와 정확히 대응하는 것은 실수 계수 다항식이다. 유리수 계수만으로는 모든 복소수 벡터를 정확히 나타낼 수 없다. 실제로 암호화할 때는 계수에 스케일을 곱해 정수로 반올림하므로 인코딩 오차가 생긴다.

**기억할 흐름**

$N$개의 홀수 지수 단위근 → 켤레 쌍 → 실수 계수이면 평가값도 켤레 → 쌍마다 독립 데이터 하나 → $N/2$개 복소수 슬롯.

필기 35–36쪽 · [7번 글 4절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#4-복소수의-극형식과-단위근) · [7번 글 5절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#5-canonical-embedding은-근에서-값을-읽는-사상이다) · [7번 글 6절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#6-스케일과-반올림을-거쳐-실제-정수-다항식으로-만든다)

</details>

### 치환과 키 전환

<details><summary>29. [유도] X를 X의 5제곱으로 바꾸는 치환이 대표값의 선택과 무관함을 보이라.</summary>

치환이 잘 정의되려면 같은 동치류의 두 대표값에 치환을 적용한 결과도 같은 동치류여야 한다. $[p]=[f]$이면 어떤 $h$에 대해

$$
p(X)-f(X)=(X^N+1)h(X)
$$

이다. $X$에 $X^5$를 넣으면

$$
p(X^5)-f(X^5)=(X^{5N}+1)h(X^5).
$$

여기서

$$
X^{5N}+1
=(X^N+1)(X^{4N}-X^{3N}+X^{2N}-X^N+1)
$$

이므로 치환한 뒤의 차이도 $X^N+1$의 배수다. 따라서

$$
[p(X^5)]=[f(X^5)]
$$

이고, 대표값을 무엇으로 골라도 결과가 같다.

양의 홀수 $u$에 대해서도 $(X^u)^N+1$이 $X^N+1$로 나누어떨어지므로 $\tau_u:f(X)\mapsto f(X^u)$가 잘 정의된다. $N$이 $2$의 거듭제곱이면 홀수 $u$는 $2N$과 서로소라서 근들의 순서만 바뀌고 역치환도 있다.

**기억할 흐름**

같은 동치류의 차이는 법다항식의 배수 → 치환 후 $X^{5N}+1$ 등장 → 이것도 $X^N+1$의 배수 → 같은 동치류 유지.

필기 36쪽 · [7번 글 8절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#8-다항식-치환은-슬롯-순서를-바꾸는-출발점이다)

</details>

<details><summary>30. [유도] 근을 어떤 순서로 배치해야 5제곱 치환이 왼쪽 한 칸 회전이 되는가?</summary>

치환 $g(X)=f(X^5)$에서는 $g(\zeta)=f(\zeta^5)$이다. 근을 놓는 순서에 따라 슬롯이 움직이는 모양이 달라진다. 홀수 지수를 크기순으로 놓으면 한 칸 회전으로 보이지 않는다. $n=N/2$라 두고 근을

$$
\zeta_k=e^{\pi i5^k/N},\qquad k=0,\ldots,n-1
$$

순서로 놓는다. 지수는 $2N$으로 줄인다. 여기서 쓰는 성질은 $5^0,\ldots,5^{n-1}$이 서로 다르고

$$
5^n\equiv1\pmod{2N}
$$

이며 나머지 근은 이들의 켤레라는 것이다. 그래서 켤레 쌍마다 한쪽을 골라 $5$의 거듭제곱 순서로 놓을 수 있다.

$$
f(\zeta_k)=z_k
$$

가 되도록 인코딩하면

$$
g(\zeta_k)=f(\zeta_k^5)=f(\zeta_{k+1})=z_{k+1}
$$

가 된다. 마지막 슬롯에서는

$$
g(\zeta_{n-1})
=f\!\left(e^{\pi i5^n/N}\right)
=f(\zeta_0)=z_0
$$

이다. 따라서

$$
(z_0,z_1,\ldots,z_{n-1})
\longmapsto(z_1,z_2,\ldots,z_{n-1},z_0).
$$

$N=8$이면 $2N=16$이고 지수는 $1,5,9,13$이다. 이 순서로 네 슬롯을 놓으면 지수에 $5$를 곱할 때 $1\to5\to9\to13\to1$이 되어 왼쪽으로 한 칸 회전한다. 일반적으로

$$
\tau_{5^r}:f(X)\mapsto f(X^{5^r})
$$

는 왼쪽 $r$칸 회전이다.

**기억할 흐름**

$g(\zeta)=f(\zeta^5)$ → 근을 $5^k$ 순서로 배치 → 다음 근의 값을 읽음 → 마지막은 첫 근으로 돌아감 → 왼쪽 순환 회전.

필기 37쪽 · [8번 글 2절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#2-5의-거듭제곱은-정확히-n2개의-근을-순환한다) · [8번 글 3절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#3-근을-이-순서로-읽으면-왼쪽-순환이동이-된다)

</details>

<details><summary>31. [유도] X 대신 그 곱셈 역원을 넣으면 각 슬롯에서 켤레를 얻는 이유를 보이라.</summary>

몫환에서는 $X^N=-1$이므로

$$
X\cdot(-X^{N-1})=1
$$

이다. $X$의 역원은 $-X^{N-1}$이고, $f(X^{-1})$은 $f(-X^{N-1})$을 줄여 쓴 것이다.

근은 단위원 위에 있어 $|\zeta_k|=1$이므로

$$
\zeta_k^{-1}=\overline{\zeta_k}.
$$

실수 계수 다항식 $f$에 대해 $g(X)=f(X^{-1})$로 두면

$$
g(\zeta_k)
=f(\zeta_k^{-1})
=f(\overline{\zeta_k})
=\overline{f(\zeta_k)}
=\overline{z_k}.
$$

슬롯의 위치는 그대로이고 각 슬롯의 값만 켤레로 바뀐다.

$X\mapsto X^{-1}$은 지수가 $-1$인 치환이고, $X\mapsto X^5$를 되돌리는 연산이 아니다. 반대 방향으로 한 칸 회전하려면 $2N$을 법으로 $5$의 역원을 지수로 써야 한다.

**기억할 흐름**

$X^{-1}=-X^{N-1}$ → 근의 역원은 켤레 → 실수 계수 다항식의 켤레 평가 → 슬롯별 켤레.

필기 38쪽 · [8번 글 4절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#4-x의-역원을-넣으면-슬롯별-켤레가-된다)

</details>

<details><summary>32. [흐름] 평문에서는 치환만 하면 됐다. 암호문에서는 회전 키와 켤레 키가 각각 왜 필요한가?</summary>

입력 암호문이 $b+as=\Delta m+e$를 만족한다고 하자. 왼쪽으로 $r$칸 회전하기 위해 $u=5^r$로 두고 두 성분에 $X\mapsto X^u$를 적용하면

$$
b(X^u)+a(X^u)s(X^u)
=\Delta m(X^u)+e(X^u)
$$

가 된다. 평문은 원하는 대로 회전했지만 복호화하는 키도 $s(X^u)$로 바뀌었다. 원래 키 $s(X)$로 읽으려면 키 전환이 필요하다.

회전 키는

$$
rk_r=(b_{\mathrm{rot},r},a_{\mathrm{rot},r})\in R_{Pq}^2
$$

이고

$$
b_{\mathrm{rot},r}+a_{\mathrm{rot},r}s
=P\,s(X^u)+e_{\mathrm{rot},r}\pmod{Pq}
$$

를 만족한다. 이 키로

$$
(\bar b,\bar a)
=\mathrm{KS}_{s(X^u)\to s}\bigl(a(X^u)\bigr)
$$

를 계산하면 $\bar b+\bar a s=a(X^u)s(X^u)+e_{\mathrm{KS}}$다. 출력은

$$
\mathrm{Rot}(ct,r)=\bigl(b(X^u)+\bar b,\bar a\bigr)
$$

이고 복호화하면

$$
b(X^u)+\bar b+\bar a s
=\Delta m(X^u)+e(X^u)+e_{\mathrm{KS}}
$$

이다. 원래 비밀키로 회전된 슬롯 벡터를 읽을 수 있다.

켤레도 같은 방법으로 한다. 두 성분에 $X\mapsto X^{-1}$을 적용하면 복호화 키가 $s(X^{-1})$로 바뀐다. 그래서

$$
ck=(b_{\mathrm{conj}},a_{\mathrm{conj}})\in R_{Pq}^2,
$$

$$
b_{\mathrm{conj}}+a_{\mathrm{conj}}s
=P\,s(X^{-1})+e_{\mathrm{conj}}\pmod{Pq}
$$

인 켤레 키를 준비한다. 이 키로

$$
(\widehat b,\widehat a)
=\mathrm{KS}_{s(X^{-1})\to s}\bigl(a(X^{-1})\bigr)
$$

를 계산하고

$$
\mathrm{Conj}(ct)=\bigl(b(X^{-1})+\widehat b,\widehat a\bigr)
$$

로 출력한다. 원래 비밀키 $s$로 복호화하면 슬롯별 켤레 값이 나온다. 회전 키와 켤레 키는 둘 다 다항식 하나가 아니라 **두 다항식의 쌍**이다.

**기억할 흐름**

암호문 성분 치환 → 평문뿐 아니라 비밀키도 치환됨 → 키 전환으로 원래 키에 맞춤 → 원래 키로 회전·켤레 결과 복호화.

필기 38–39쪽 · [8번 글 5절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#5-암호문-회전에는-바뀐-비밀키를-되돌리는-과정이-필요하다) · [8번 글 6절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#6-동형-켤레-연산도-같은-구조로-만든다)

</details>

### 근과 슬롯 손계산

**33. [계산] 보간에서 근 하나를 먼저 정해 보기**

$\mathbb R[X]/(X^2+1)$에서 $f(i)=3+2i$, $g(i)=1-i$다. $f(-i)$와 두 일차 대표값을 구하고 $fg$를 줄인 뒤 $i$에서 확인하라.

<details><summary>33번 풀이</summary>

실수 계수이므로 $f(-i)=3-2i$다. $a+bi=3+2i$에서 $a=3,b=2$이므로 $f(X)=3+2X$다. 마찬가지로 $g(X)=1-X$다.

$$
fg=3-X-2X^2\equiv5-X\pmod{X^2+1}.
$$

$i$에서 읽으면 $5-i$다. 슬롯에서 직접 곱해도 $(3+2i)(1-i)=5-i$다. 두 계수의 성분별 곱 $(3,-2)$와는 다른 결과다.

[7번 글 2절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#2-lagrange-interpolation-값들로부터-다항식을-정한다) · [7번 글 5절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#5-canonical-embedding은-근에서-값을-읽는-사상이다)

</details>

**34. [계산] 슬롯의 이동 방향**

$N=8$에서 근의 지수를 $(1,5,9,13)$ 순으로 놓고 슬롯에 $(1+i,3-i,7i,-2)$를 담았다. $X\mapsto X^{25}$를 적용한 결과와 그 뒤 $X\mapsto X^{-1}$까지 적용한 결과를 쓰라.

<details><summary>34번 풀이</summary>

$5^2=25\equiv9\pmod{16}$이다. 각 지수 $1,5,9,13$에 $9$를 곱하고 $16$으로 줄이면 $9,13,1,5$가 된다. 그러므로 출력은 $(7i,-2,1+i,3-i)$다.

$X^{-1}$을 이어서 대입하면 각 값의 켤레를 취하므로 $(-7i,-2,1-i,3+i)$가 된다. 두 번째 연산에서는 순서가 그대로다.

[8번 글 2절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#2-5의-거듭제곱은-정확히-n2개의-근을-순환한다) · [8번 글 3절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#3-근을-이-순서로-읽으면-왼쪽-순환이동이-된다) · [8번 글 4절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#4-x의-역원을-넣으면-슬롯별-켤레가-된다)

</details>

## 4. 행렬 연산과 합성곱

### CKKS와 순환 대각선

회전은 왼쪽을 양의 방향으로 잡고 인덱스는 0부터 센다. 벡터와 행렬 식에서는 복호화한 슬롯의 값을 기준으로 쓰고 근사 오차를 생략한다.

<details><summary>35. [비교] CKKS의 주요 매개변수와 기본 연산을 쓰고 회전 횟수를 줄이려는 이유를 설명하라.</summary>

CKKS는 복소수 벡터를 인코딩해 암호화하고 근사 연산을 하는 동형암호다. 법다항식의 차수 $N$을 정하면 복소수 슬롯은 $N/2$개다. 스케일 $\Delta$는 실수를 정수 계수로 옮길 때 곱하고, 오차 분포 $\chi$에서는 키 생성과 암호화에 쓸 작은 다항식을 뽑는다.

곱셈 뒤 rescaling을 할 때마다 법이 줄어들므로 처음부터

$$
Q_L=q_0q_1\cdots q_L,\qquad q_i\approx\Delta\quad(i\ge1)
$$

인 법 체인(modulus chain)을 준비한다. 지금 법이 $Q_\ell=q_0\cdots q_\ell$이면 $q_\ell$로 rescaling해 $Q_{\ell-1}$로 내려간다. 그만큼 이어서 곱할 수 있는 레벨이 줄어든다. 키 전환에 쓰는 보조 정수 $P$는 법을 잠깐 넓혔다가 되돌리는 것이라 레벨을 내리지 않는다.

기본 연산은 덧셈, 평문 곱셈, 암호문 곱셈, 회전, 켤레다. 덧셈과 두 곱셈은 슬롯별로 계산하고, 회전은 슬롯의 위치를 순환 이동하며, 켤레는 슬롯마다 복소켤레를 취한다. 이 가운데 암호문 곱셈의 재선형화, 회전, 켤레에 키 전환이 들어간다.

비용은 대략

$$
\mathrm{Add}\approx\mathrm{PMult}
\ll\mathrm{CMult}\approx\mathrm{Rot}\approx\mathrm{Conj}
$$

로 본다. 공개 행렬과 암호문 벡터의 곱에는 덧셈, 평문 곱셈, 회전을 쓰므로 이 중 비싼 회전의 횟수를 줄이는 것이 중요하다. 위 비교는 상대적인 크기이고 실제 시간은 구현마다 다르다.

**기억할 흐름**

$N/2$개 슬롯 → 스케일·법 체인 → 곱셈 뒤 레벨 감소 → 키 전환을 포함한 연산이 비쌈 → 회전 횟수 최적화.

필기 39–40쪽 · [9번 글 1절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#1-ckks-매개변수와-인코딩을-다시-정리한다) · [9번 글 3절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#3-사용할-기본-연산과-비용)

</details>

<details><summary>36. [유도] 공개 행렬과 암호화한 벡터의 곱을 순환 대각선의 합으로 쓰고 한 슬롯에서 확인하라.</summary>

$A\in\mathbb R^{n\times n}$, $\mathbf x\in\mathbb R^n$에 대해 $\mathbf y=A\mathbf x$를 구한다. $A$는 공개된 모델 가중치이고 $\mathbf x$는 슬롯에 넣어 암호화한 벡터다. $n=N/2$라고 하자.

슬롯별 곱은 같은 자리끼리만 곱한다. 출력 슬롯 $j$에 필요한 $x_{j+i}$를 회전으로 가져오고, 그 자리에 맞는 행렬 계수를 곱한다. $i$번째 순환 대각선을

$$
(\mathbf a_i)_j=A_{j,(j+i)\bmod n}
$$

로 정의하고 $\mathbf x^{(i)}=\mathrm{Rot}(\mathbf x,i)$라 하면

$$
\mathbf y=\sum_{i=0}^{n-1}\mathbf a_i\odot\mathbf x^{(i)}
$$

이다. $j$번째 성분을 확인하면

$$
\sum_{i=0}^{n-1}
A_{j,(j+i)\bmod n}\,x_{(j+i)\bmod n}
=\sum_{t=0}^{n-1}A_{j,t}x_t
=y_j
$$

가 된다. $i$가 $0$부터 $n-1$까지 도는 동안 $(j+i)\bmod n$도 모든 열을 한 번씩 지나므로 $j$번째 행의 내적이 된다.

$\mathbf a_i$를 인코딩한 평문을 $p_i$, 입력 암호문을 $ct=\mathrm{Enc}(\mathbf x)$라 하면

$$
ct_{\mathrm{out}}
=\sum_{i=0}^{n-1}p_i\odot\mathrm{Rot}(ct,i)
$$

로 계산한다. 암호문을 $0,1,\ldots,n-1$칸 회전하고 각각 다른 대각선 평문을 곱해 더한다. $0$칸 회전은 계산할 필요가 없으므로 기본 방식의 회전은 $n-1$번, 평문 곱셈은 $n$번이다.

**기억할 흐름**

행렬을 순환 대각선으로 분해 → 입력을 대각선 번호만큼 회전 → 같은 슬롯에서 곱 → 모든 대각선의 결과를 합.

필기 40–41쪽 · [9번 글 5절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#5-행렬벡터곱을-순환-대각선으로-분해한다) · [9번 글 7절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#7-대각선-분해를-암호문-연산으로-옮긴다)

</details>

<details><summary>37. [유도] BSGS에서 재사용하는 값은 무엇인가? 평문을 미리 회전하는 방향과 전체 회전 수를 유도하라.</summary>

기본 방식은

$$
\sum_{i=0}^{n-1}p_i\odot\mathrm{Rot}(ct,i)
$$

이고 회전이 $n-1$번 필요하다. BSGS는 회전량을 작은 회전과 블록 단위의 큰 회전으로 나누고, 작은 회전의 결과를 모든 블록에서 재사용한다.

$n=bg$라 하고 $i=kb+j$로 쓴다. $0\le j<b$, $0\le k<g$이다. 먼저

$$
ct_j=\mathrm{Rot}(ct,j),\qquad j=0,\ldots,b-1
$$

를 계산해 저장한다. baby step이다. $k$번째 블록에서 쓸 평문은 미리 오른쪽으로 $kb$칸 돌려

$$
\widetilde p_{kb+j}=\mathrm{Rot}(p_{kb+j},-kb)
$$

로 준비한다. 공개된 평문을 옮기는 것이라 암호문 회전이 들지 않는다. 블록 안의 합을

$$
T_k=\sum_{j=0}^{b-1}\widetilde p_{kb+j}\odot ct_j
$$

로 구하고 블록 전체를 왼쪽으로 $kb$칸 돌린다. giant step이다. 성분별 곱을 회전하면 두 인자가 함께 회전하므로

$$
\begin{aligned}
\mathrm{Rot}(T_k,kb)
&=\sum_{j=0}^{b-1}
\mathrm{Rot}(\widetilde p_{kb+j},kb)
\odot\mathrm{Rot}(ct,j+kb)\\
&=\sum_{j=0}^{b-1}p_{kb+j}\odot\mathrm{Rot}(ct,kb+j).
\end{aligned}
$$

블록을 모두 더하면

$$
ct_{\mathrm{out}}
=\sum_{k=0}^{g-1}
\mathrm{Rot}\!\left(
\sum_{j=0}^{b-1}\widetilde p_{kb+j}\odot\mathrm{Rot}(ct,j),kb
\right)
$$

이다. 평문을 미리 반대로 돌려 두는 것은 giant step에서 평문까지 같이 움직이는 만큼을 상쇄하기 위해서다.

회전은 baby step에서 $b-1$번, giant step에서 $g-1$번이므로 모두

$$
(b-1)+(g-1)=b+\frac nb-2
$$

번이다. $b\approx\sqrt n$으로 잡으면 약 $2\sqrt n-2$번, 곧 $O(\sqrt n)$번으로 줄어든다. 평문 곱셈은 그대로 $n$번이다. 재사용으로 줄인 것은 비싼 암호문 회전이다.

$n=256$, $b=g=16$이면 $255$번이 $15+15=30$번으로, $n=16$, $b=g=4$이면 $15$번이 $3+3=6$번으로 줄어든다. $b=4$일 때 작은 회전은 $0,1,2,3$, 큰 회전은 $0,4,8,12$다.

**기억할 흐름**

$i=kb+j$ → 작은 회전 $j$를 저장·재사용 → 평문을 $-kb$로 준비 → 블록 내부 합 → 블록마다 한 번 $kb$ 회전 → 약 $2\sqrt n$회.

필기 41–42쪽 · [9번 글 8절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#8-bsgs는-작은-회전을-재사용한다) · [9번 글 10절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#10-회전-횟수는-얼마나-줄어드는가)

</details>

### 합성곱과 두 암호화 행렬의 곱

<details><summary>38. [흐름] 이미지의 동형 합성곱을 회전과 마스크로 나타내고 입력 채널이 여러 개일 때까지 설명하라.</summary>

합성곱의 출력 한 칸은 주변 입력값에 커널 가중치를 곱해 더한 값이다. CKKS에서는 채널마다 이미지를 행 우선으로 펼쳐 슬롯에 넣는다. 회전으로 이웃 값을 출력 슬롯 자리에 가져오고, 평문 커널을 곱해 더한다.

한 채널의 $H\times W$ 이미지와 $3\times3$ 커널부터 보자. 픽셀 $(i,j)$는 슬롯 $iW+j$에 넣는다. 출력 $(i,j)$에 입력 $(i+u,j+v)$가 필요하면 왼쪽 회전량을

$$
\delta=uW+v,\qquad u,v\in\{-1,0,1\}
$$

로 잡는다. $W=32$이면 회전량은

$$
-33,-32,-31,-1,0,1,31,32,33
$$

이다. 회전할 때마다 각 출력 슬롯에 정해진 방향의 이웃 픽셀이 온다.

슬롯 회전은 순환이라 이미지 반대편의 값이나 옆 행의 값이 섞여 들어올 수 있다. 그래서 커널 가중치를 모든 자리에 반복해 넣되, 이웃이 이미지 밖인 자리에는 $0$을 넣은 평문 마스크를 쓴다.

커널 가중치를 $k_{u,v}$라 하고, 평문 벡터 $K_{u,v}$에서 이미지 위치 $(i,j)$의 값을

$$
(K_{u,v})_{iW+j}=
\begin{cases}
k_{u,v},&0\le i+u<H,\ 0\le j+v<W,\\
0,&\text{그 밖의 경우}
\end{cases}
$$

로 둔다. 이미지가 차지하지 않는 슬롯에도 $0$을 넣는다. 그러면 출력은

$$
ct_{\mathrm{out}}
=\sum_{u=-1}^{1}\sum_{v=-1}^{1}
K_{u,v}\odot\mathrm{Rot}(ct,uW+v)
$$

이다. 각 슬롯에 이웃 픽셀과 가중치의 곱이 모이고, 경계를 넘어온 값에는 $0$이 곱해진다. 커널 중심을 현재 픽셀에 놓고 stride 1, zero padding을 쓰는 경우다.

입력 채널이 여러 개이면 채널별 합성곱 결과를 더해 출력 채널 하나를 만든다. 입력 채널 $c$의 암호문을 $ct_c$, 출력 채널 $o$를 만들 때 쓰는 커널 마스크를 $K_{o,c,u,v}$라 하면

$$
ct_{\mathrm{out},o}
=\sum_c\sum_{u=-1}^{1}\sum_{v=-1}^{1}
K_{o,c,u,v}\odot\mathrm{Rot}(ct_c,uW+v).
$$

3차원 필터 하나를 적용한 결과가 채널별 2차원 합성곱의 합이고, 필터 수만큼 출력 채널이 나온다. 같은 입력 채널을 회전한 결과는 다른 필터에서도 다시 쓸 수 있다.

**기억할 흐름**

이미지를 1차원 슬롯에 배치 → 이웃 위치를 회전으로 정렬 → 커널 계수·경계 마스크 곱 → 위치별 합 → 입력 채널별 합 → 필터마다 출력 채널 생성.

필기 42–43쪽 · [10번 글 3절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#3-이미지의-이웃을-슬롯-회전으로-가져온다) · [10번 글 4절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#4-수정된-커널-벡터는-경계-마스크다) · [10번 글 7절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#7-입력-채널을-더하고-출력-채널을-늘린다)

</details>

<details><summary>39. [유도] 두 행렬이 모두 암호화되어 있다. 네 가지 순열로 행렬곱을 표현하고 회전과 마스크로 구현하라.</summary>

$d\times d$ 행렬 $A,B$가 모두 암호화되어 있다. 슬롯별로 곱하면 $A_{i,j}B_{i,j}$만 나오는데 필요한 것은

$$
(AB)_{i,j}=\sum_{t=0}^{d-1}A_{i,t}B_{t,j}
$$

이다. 곱할 두 성분이 같은 슬롯에 차례로 오도록 데이터를 재배열한다. 아래 행렬 인덱스는 모두 $d$로 줄인다.

먼저 행마다 다르게 왼쪽으로 옮기는 $\sigma$와 열마다 다르게 위로 옮기는 $\tau$를 정의한다.

$$
\sigma(A)_{i,j}=A_{i,i+j},\qquad
\tau(B)_{i,j}=B_{i+j,j}.
$$

$A$의 $i$번째 행은 왼쪽으로 $i$칸, $B$의 $j$번째 열은 위로 $j$칸 옮긴다. 다음으로 모든 행을 왼쪽으로 한 칸 옮기는 $\phi$와 모든 열을 위로 한 칸 옮기는 $\psi$를 정의한다.

$$
\phi(A)_{i,j}=A_{i,j+1},\qquad
\psi(B)_{i,j}=B_{i+1,j}.
$$

그러면

$$
(\phi^k\circ\sigma(A))_{i,j}=A_{i,i+j+k},
$$

$$
(\psi^k\circ\tau(B))_{i,j}=B_{i+j+k,j}.
$$

두 행렬을 성분별로 곱하고 $k$에 대해 더하면

$$
\begin{aligned}
\sum_{k=0}^{d-1}
(\phi^k\circ\sigma(A))_{i,j}
(\psi^k\circ\tau(B))_{i,j}
&=\sum_{k=0}^{d-1}A_{i,i+j+k}B_{i+j+k,j}\\
&=\sum_{t=0}^{d-1}A_{i,t}B_{t,j}\\
&=(AB)_{i,j}.
\end{aligned}
$$

행렬곱은

$$
AB=\sum_{k=0}^{d-1}
(\phi^k\circ\sigma(A))\odot(\psi^k\circ\tau(B))
$$

이다. 암호문에서는 항마다 성분별 곱을 암호문 곱셈으로 하고 더한다. 곱셈 뒤에는 재선형화와 rescaling이 필요하다.

슬롯 회전으로 구현할 때는 행 경계를 따로 처리한다. 행 우선으로 펼친 $d^2$개 슬롯이 회전 한 바퀴가 되도록 배치했다고 하자. $\phi$는 전체 벡터를 한 칸 돌리는 것만으로 되지 않는다. 각 행의 마지막 자리가 다음 행의 첫 값을 읽기 때문이다. 마지막 열을 뺀 나머지를 고르는 마스크 $U_0$와 마지막 열만 고르는 $U_1$을 써서

$$
\mathrm{Hom}\phi(ct_A)
=U_0\odot\mathrm{Rot}(ct_A,1)
+U_1\odot\mathrm{Rot}(ct_A,-(d-1))
$$

로 만든다. 반면 $\psi$는 한 행 길이만큼 돌리면 되므로

$$
\mathrm{Hom}\psi(ct_B)=\mathrm{Rot}(ct_B,d)
$$

이다.

처음의 재배열 $\sigma$도 행마다 필요한 회전을 마스크로 골라

$$
\mathrm{Hom}\sigma(ct_A)
=\sum_{k=-(d-1)}^{d-1}R_k\odot\mathrm{Rot}(ct_A,k)
$$

로 만든다. $k\ge0$인 $R_k$는 $k$번째 행의 열 $0,\ldots,d-1-k$만 고르고, $h>0$인 $R_{-h}$는 $d-h$번째 행의 열 $h,\ldots,d-1$만 고른다. 한 행이 두 조각으로 나뉘어, 행 끝에서 앞으로 돌아오는 부분은 다른 회전에서 온다.

$\tau$는 $k$번째 열만 고르는 마스크 $C_k$를 써서

$$
\mathrm{Hom}\tau(ct_B)
=\sum_{k=0}^{d-1}C_k\odot\mathrm{Rot}(ct_B,kd)
$$

로 만든다. 열을 위로 $k$칸 옮기는 것은 펼친 벡터에서 $kd$칸 회전이다.

전체 순서는 이렇다. 먼저 $\sigma(A)$와 $\tau(B)$를 만든다. 그다음 $k=0,\ldots,d-1$마다 $\phi^k(\sigma(A))$와 $\psi^k(\tau(B))$를 만들어 곱하고 더한다. $\phi^k$는 $\sigma(A)$를 $k$칸, $k-d$칸 돌린 두 결과에서 마스크로 골라 한 번에 만든다. $\phi$를 $k$번 이어서 적용하면 마스크 곱이 계속 쌓여 레벨을 더 쓴다. 처음의 두 재배열을 BSGS로 계산하면 전체 회전 수는 대략

$$
(2+2\sqrt2)\sqrt d+3d=O(d)
$$

이다. $3d$는 $k$마다 $\phi^k$에 두 번, $\psi^k$에 한 번 드는 회전을 더한 것이다. 행렬–벡터 곱의 $O(\sqrt n)$과는 세는 대상이 다르다.

**기억할 흐름**

행마다·열마다 사전 정렬 → 두 행렬을 같은 횟수만큼 행·열 이동 → 같은 슬롯에서 $A_{i,t}B_{t,j}$ 생성 → $d$개 항의 합 → 행렬곱.

필기 44–45쪽 · [11번 글 4절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#4-네-연산으로-행렬곱-항등식을-쓴다) · [11번 글 6절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#6-σ와-τ를-평문-마스크슬롯-회전으로-구현한다) · [11번 글 7절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#7-φ는-두-회전-ψ는-한-회전이다)

</details>

### 출력 한 칸부터 계산하기

**40. [계산] 순환 대각선과 직접 곱 비교**

네 슬롯에 $\mathbf x=(2,1,-1,3)$을 넣었다. 다음 행렬에 대해 대각선 네 개와 회전한 벡터를 쓰고 $A\mathbf x$를 계산하라.

$$
A=\begin{pmatrix}
1&2&0&1\\
0&3&1&2\\
1&0&2&4\\
5&0&2&1
\end{pmatrix}.
$$

<details><summary>40번 풀이</summary>

먼저 각 행에서 시작 열을 한 칸씩 늦춰 읽는다. 마지막 행의 1번 대각선 성분은 첫 열에서 가져온다.

| $r$ | $\mathbf a_r$ | $\mathrm{Rot}(\mathbf x,r)$ | 슬롯별 곱 |
| --- | --- | --- | --- |
| 0 | $(1,3,2,1)$ | $(2,1,-1,3)$ | $(2,3,-2,3)$ |
| 1 | $(2,1,4,5)$ | $(1,-1,3,2)$ | $(2,-1,12,10)$ |
| 2 | $(0,2,1,0)$ | $(-1,3,2,1)$ | $(0,6,2,0)$ |
| 3 | $(1,0,0,2)$ | $(3,2,1,-1)$ | $(3,0,0,-2)$ |

마지막 열을 세로로 더하면 $(7,8,12,11)$이다. 직접 계산한 마지막 행의 내적도 $5\cdot2+0\cdot1+2\cdot(-1)+1\cdot3=11$이다.

[9번 글 5절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#5-행렬벡터곱을-순환-대각선으로-분해한다) · [9번 글 6절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#6-세-값의-예제와-실제-네-슬롯을-구별한다)

</details>

**41. [계산] BSGS에서 한 항의 위치 추적**

$n=64$, $b=g=8$로 놓는다. 대각선 번호 $23$이 출력 슬롯 $5$에 더하는 항을 큰 회전 직전과 직후로 나누어 설명하고 전체 회전 수를 구하라. 슬롯과 대각선은 0부터 센다.

<details><summary>41번 풀이</summary>

$23=2\cdot8+7$이므로 작은 회전은 $7$, 큰 회전은 $16$이다. 미리 $\mathrm{Rot}(p_{23},-16)$을 만들어 둔다. 마지막에 슬롯 5로 올 값은 묶음 안의 슬롯 $5+16=21$에 있다.

그 자리에서 평문은 $(p_{23})_{21-16}=(p_{23})_5$이고 입력은 $x_{21+7}=x_{28}$이다. 최종 곱은 $(p_{23})_5x_{28}$이다. 평문을 미리 돌리지 않았다면 $(p_{23})_{21}$이 곱해진다.

전체 작은 회전은 $1$부터 $7$까지 7번, 큰 회전은 $8,16,\ldots,56$으로 7번이다. 기본 방식의 63번이 14번으로 줄어든다.

[9번 글 8절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#8-bsgs는-작은-회전을-재사용한다) · [9번 글 10절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#10-회전-횟수는-얼마나-줄어드는가)

</details>

**42. [계산] 행 경계를 넘은 값 지우기**

두 행을 $(1,2,3,4)$와 $(5,6,7,8)$로 둔다. 여덟 슬롯에 행 우선으로 넣고 각 위치에서 자기 값에 오른쪽 이웃의 두 배를 더하라. 경계 바깥은 0이다. 회전 벡터, 가중치를 포함한 마스크, 출력을 쓰라.

<details><summary>42번 풀이</summary>

한 칸 왼쪽으로 돌리면 $(2,3,4,5,6,7,8,1)$이다. 슬롯 3과 7에서는 오른쪽 이웃이 없으므로 평문은 $(2,2,2,0,2,2,2,0)$이다. 곱은 $(4,6,8,0,12,14,16,0)$이 된다.

원래 입력을 더하면 $(5,8,11,4,17,20,23,8)$이다. 마스크가 없었다면 첫 행 끝에서 $4+2\cdot5=14$를 얻게 된다. 다음 행 첫 값을 오른쪽 이웃으로 잘못 읽은 것이다.

[10번 글 3절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#3-이미지의-이웃을-슬롯-회전으로-가져온다) · [10번 글 4절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#4-수정된-커널-벡터는-경계-마스크다)

</details>

**43. [계산] 두 행렬에서 한 칸으로 모이는 항**

$A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$, $B=\begin{pmatrix}5&6\\7&8\end{pmatrix}$이다. 행과 열을 0부터 센다. $\sigma,\tau$로 정렬한 뒤 $(1,0)$에서 두 번에 걸쳐 곱하는 값을 구하고 전체 행렬로 검산하라.

<details><summary>43번 풀이</summary>

$i=1,j=0$이므로 $t=(1+k)\bmod 2$다. $k=0$에서 $t=1$, $k=1$에서 $t=0$이다. 따라서 $4\cdot7+3\cdot5=43$이다.

전체 행렬로 보면

$$
\sigma(A)=\begin{pmatrix}1&2\\4&3\end{pmatrix},\quad
\tau(B)=\begin{pmatrix}5&8\\7&6\end{pmatrix}.
$$

두 행렬의 슬롯별 곱과 한 번 이동한 뒤의 곱을 더하면

$$
\begin{pmatrix}5&16\\28&18\end{pmatrix}
+\begin{pmatrix}14&6\\15&32\end{pmatrix}
=\begin{pmatrix}19&22\\43&50\end{pmatrix}.
$$

$(1,0)$에서 내적의 두 항이 보통 쓰는 순서와 반대로 나왔다. 두 항이 한 번씩 들어갔으므로 합은 같다.

[11번 글 3절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#3-모든-출력-위치에-맞게-두-행렬을-재배치한다) · [11번 글 4절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#4-네-연산으로-행렬곱-항등식을-쓴다) · [11번 글 5절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#5-44-예제를-끝까지-계산한다)

</details>

## 5. 대화형 증명과 종합 문제

### NP 증명과 영지식

<details><summary>44. [정의] 언어가 NP에 속하는 조건을 쓰고 완전성과 건전성에 들어가는 양화사를 구분하라.</summary>

언어 $\mathcal L\subseteq\{0,1\}^*$은 답이 yes인 입력들의 집합이다. 계산 문제는 입력 $x$가 $\mathcal L$에 속하는지 묻는 문제가 된다. 참인 입력마다 다항 길이의 witness가 있고, 검증자가 그것을 받아 다항시간에 확인할 수 있으면 NP 언어다.

식으로 쓰면 어떤 다항식 $p$와 결정적 다항시간 검증자 $V$가 있어 모든 $x$에 대해

$$
x\in\mathcal L
\iff
\exists w:\ |w|\le p(|x|)\ \land\ V(x,w)=1
$$

이 성립한다. 길이 제한을 넘는 $w$는 $V$가 거부한다. $x$는 공개된 주장이고 $w$는 그 주장이 참임을 확인할 때 쓰는 witness다. witness를 찾는 데는 계산이 많이 들어도 되지만 검증은 효율적이어야 한다. 해를 찾기 어려워야 한다는 조건은 이 정의에 없다.

완전성은 참인 주장에 통과하는 짧은 witness가 **적어도 하나** 있다는 성질이다.

$$
x\in\mathcal L
\Longrightarrow
\exists w:\ |w|\le p(|x|),\ V(x,w)=1.
$$

참인 입력이라도 아무 witness나 통과하지는 않는다. 건전성은 거짓인 주장에는 **어떤** witness를 내도 통과하지 못한다는 성질이다.

$$
x\notin\mathcal L
\Longrightarrow
\forall w,\ V(x,w)=0.
$$

제곱잉여 언어를

$$
\mathcal L_{QR}
=\{(N,y):N\ge2,\ y\in\mathbb Z_N^*,\ \exists x\in\mathbb Z_N^*,\ x^2\equiv y\pmod N\}
$$

로 정의하면 공개 입력은 $(N,y)$이고 witness는 제곱근 $x$다. 이 $x$는 위에서 입력을 가리키던 $x$와 다른 기호다. 검증자는 $x\in\mathbb Z_N^*$와 $x^2\equiv y\pmod N$을 확인한다. 입력 $(15,4)$에는 witness $2$가 있다. $(15,2)$에는 제곱근이 없어 어떤 witness도 통과하지 못한다.

**기억할 흐름**

yes 입력들의 집합이 언어 → 참인 입력에는 짧은 witness 존재 → 다항시간 검증 → 참이면 통과할 witness가 있고 거짓이면 없음.

필기 47–49쪽 · [13번 글 7절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#7-계산-문제를-언어의-원소인지-묻는-문제로-쓴다) · [13번 글 8절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#8-np-증명의-완전성과-건전성)

</details>

<details><summary>45. [비교] 일반적인 NP 증명에서 witness를 보냈을 때 검증자가 알게 되는 정보와 영지식 증명의 목표를 비교하라.</summary>

일반적인 NP 증명에서는 증명자가 witness를 보내고 검증자가 확인한다. 검증자는 주장이 참이라는 사실과 함께 witness까지 알게 된다. $y$가 제곱잉여라는 주장에 제곱근 $x$를 보내면 검증자는 $x^2\equiv y\pmod N$을 확인하면서 제곱근도 얻는다. 두 그래프가 동형임을 보이려고 순열 $\pi$를 보내면 그 동형사상이 드러난다.

영지식 증명의 목표는 witness를 보내지 않고 주장이 참임을 납득시키는 것이다. 검증자는 주장이 참이라는 사실은 알게 되지만, witness에 관한 정보를 그 이상 얻지 않아야 한다.

세 성질은 따로 확인한다. 참인 주장을 정직한 증명자가 증명하면 통과하는 것이 완전성, 거짓인 주장은 속여서 통과시키기 어려운 것이 건전성, 검증 과정에서 witness에 관한 추가 정보가 새지 않는 것이 영지식성이다.

**기억할 흐름**

witness를 보내면 검증은 쉽지만 비밀 노출 → 비밀을 보내지 않고 참임을 납득시킴 → 완전성·건전성과 영지식성을 각각 구분.

필기 48–50쪽 · [13번 글 5절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#5-제곱잉여-존재하는-제곱근을-직접-보내기) · [13번 글 9절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#9-이-조건만으로-witness가-숨겨지지는-않는다)

</details>

### 색 구별과 제곱잉여 프로토콜

<details><summary>46. [흐름] 색 구별 예에서 상호작용과 무작위성이 어떤 역할을 하는지 설명하라.</summary>

대화형 증명에서는 witness를 한 번 보내는 대신 증명자와 검증자가 메시지를 주고받는다. 검증자는 확률적 다항시간 알고리즘이다. 자기 난수로 질문을 정하고 응답을 확인해 accept 또는 reject를 출력한다. 증명자의 계산 능력은 보통 제한하지 않는다. 계산 능력이 아무리 큰 상대라도 거짓 주장을 통과시키기 어렵게 하려는 것이다.

색을 구별하지 못하는 검증자에게 종이의 두 색이 다르다는 것을 증명한다고 하자. 검증자는 증명자가 보지 못하게 동전을 던져 종이를 뒤집거나 그대로 두고, 종이를 보여 주며 뒤집었는지 묻는다. 두 색이 정말 다르면 색을 구별하는 증명자는 항상 맞힌다. 완전성이다.

두 색이 같으면 뒤집어도 똑같이 보인다. 증명자는 동전 결과를 알 방법이 없어 한 라운드에 맞힐 확률이 최대 $1/2$이다. 이 예의 건전성은 여기서 나온다. 무작위성이 없으면 증명자가 질문을 미리 알고 한쪽 답만 준비하면 된다. 상호작용이 없으면 검증자가 고른 질문에 답하게 하고 그 답을 검사할 방법이 없다.

매번 동전을 새로 던져 $k$번 반복하고 모두 맞힐 때만 받아들이면

$$
\Pr[\text{거짓 주장이 모두 통과}]\le2^{-k}
$$

이다. 한 라운드의 오류 $1/2$은 이 예와 아래 제곱잉여 프로토콜의 값이고, 다른 대화형 증명에서는 달라질 수 있다.

**기억할 흐름**

검증자가 숨겨진 무작위 선택 → 증명자가 결과에 응답 → 참이면 항상 답함 → 거짓이면 추측 → 반복하면 오류 감소.

필기 50–51쪽 · [14번 글 2절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#2-새로-들어오는-두-요소) · [14번 글 3절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#3-두-색을-직접-구별하지-못하는-검증자)

</details>

<details><summary>47. [흐름] 제곱잉여 프로토콜의 한 라운드를 순서대로 쓰고 두 질문에 대해 완전성을 확인하라.</summary>

공개된 주장은 $y\in\mathbb Z_N^*$가 제곱잉여라는 것이고, 증명자는

$$
x^2\equiv y\pmod N
$$

인 제곱근 $x\in\mathbb Z_N^*$를 비밀로 알고 있다. 먼저 증명자가 새 난수

$$
r\leftarrow\mathbb Z_N^*
$$

를 뽑아 첫 메시지

$$
s=r^2\pmod N
$$

를 보낸다. 검증자는 $s$가 단위군 원소인지 확인하고 균등한 비트 $b\in\{0,1\}$를 뽑아 보낸다. 증명자는

$$
z=
\begin{cases}
r,&b=1,\\
rx\pmod N,&b=0
\end{cases}
$$

로 답한다. 검증자는 $z$가 단위군 원소이고

$$
z^2\equiv s\,y^{1-b}\pmod N
$$

이면 이 라운드를 받아들인다. $b=1$이면 $s$의 제곱근을, $b=0$이면 $sy$의 제곱근을 요구하는 셈이다.

완전성은 두 질문에서 각각 확인한다. $b=1$이면 $z=r$이므로

$$
z^2=r^2=s\pmod N.
$$

$b=0$이면 $z=rx$이므로

$$
z^2=r^2x^2=sy\pmod N.
$$

주장이 참이고 증명자가 절차를 따르면 어느 질문을 받아도 통과한다.

작은 수로 확인해 보자. $N=15$, $y=4$, $x=2$, $r=7$이면 $s=4$다. $b=1$의 응답 $z=7$은 $7^2\equiv4$를, $b=0$의 응답 $z=14$는 $14^2\equiv1\equiv4\cdot4$를 만족한다.

모든 계산은 단위군 $\mathbb Z_N^*$ 안에서 한다. 검증자가 $s$와 $z$를 검사하지 않으면 $s=z=0$이 두 질문을 모두 통과해 버린다.

**기억할 흐름**

비밀 제곱근 $x$ → 무작위 $r$로 $s=r^2$ 먼저 전송 → 검증자가 $b$ 선택 → $r$ 또는 $rx$ 하나만 응답 → 제곱 관계 확인.

필기 51–52쪽 · [14번 글 5절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#5-제곱잉여의-대화형-증명으로-옮기기) · [14번 글 6절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#6-완전성-정직한-증명자는-두-질문에-모두-답한다)

</details>

<details><summary>48. [유도] 같은 첫 메시지에 대한 두 응답을 가정해 건전성을 보이고 반복 후의 오류 상한을 구하라.</summary>

거짓 주장, 곧 $y$가 제곱잉여가 아닌 경우에 어떤 증명자도 높은 확률로 통과하지 못해야 한다. 첫 메시지 $s$를 고정했는데 두 질문 모두에 올바른 응답이 있다고 가정하자. $s$와 응답은 모두 $\mathbb Z_N^*$에 속한다. $b=1$의 응답을 $z_1$, $b=0$의 응답을 $z_0$이라 하면

$$
z_1^2\equiv s,\qquad z_0^2\equiv sy\pmod N.
$$

$z_1$은 단위군 원소이므로 역원이 존재하고,

$$
(z_0z_1^{-1})^2
\equiv z_0^2(z_1^2)^{-1}
\equiv(sy)s^{-1}
\equiv y\pmod N.
$$

$y$의 제곱근이 나왔으므로 $y$가 제곱잉여가 아니라는 가정에 모순된다. 거짓 주장에서는 $s$ 하나로 답할 수 있는 질문이 많아야 하나다.

증명자가 $s$를 먼저 보내고 그 뒤에 균등한 $b$를 받으므로, 거짓 주장이 한 라운드를 통과할 확률은 최대 $1/2$이다. 매번 새 난수와 새 질문으로 $k$번 반복하고 전부 통과할 때만 받아들이면

$$
\Pr[\text{거짓 주장이 }k\text{회 모두 통과}]\le\left(\frac12\right)^k.
$$

$100$번 반복하면 $2^{-100}$ 이하다. 이렇게 반복해서 거짓 주장을 받아들일 확률을 줄이는 것을 건전성 증폭(soundness amplification)이라고 한다.

여기서 보인 것은 건전성이다. 영지식성이나 증명자가 제곱근을 실제로 안다는 성질은 따로 증명해야 한다.

**기억할 흐름**

두 답이 있으면 그 비율로 $y$의 제곱근 계산 가능 → 거짓 주장에는 두 답이 없음 → 무작위 한 비트에 최대 $1/2$ 성공 → 반복하면 $2^{-k}$.

필기 52–53쪽 · [14번 글 7절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#7-건전성-거짓인-입력에서는-두-질문을-모두-통과할-수-없다) · [14번 글 9절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#9-반복과-건전성-증폭)

</details>

<details><summary>49. [비교] 증명자는 왜 한 질문에만 답하는가? 반복할 때 새로 뽑는 두 난수의 역할을 구분하라.</summary>

정직한 증명자는 $s=r^2$ 하나에 대해 $b=1$이면 $z_1=r$, $b=0$이면 $z_0=rx$로 답할 수 있다. 둘 다 보내면 검증자가

$$
z_0z_1^{-1}
\equiv(rx)r^{-1}
\equiv x\pmod N
$$

를 계산해 비밀 제곱근을 얻는다. 답을 모두 받으면 더 확실히 검사하는 것 같지만 비밀이 새어 나간다. 그래서 검증자는 한 질문만 무작위로 고르고 증명자는 그 답만 보낸다.

라운드마다 $r$을 새로 뽑는 이유도 같다. $r$을 다시 쓰면 어떤 라운드에서는 $r$이, 다른 라운드에서는 $rx$가 나갈 수 있고 둘을 나누면 $x$가 나온다. 새로 뽑은 $r_1,r_2$로 답하면 비율이 $(r_2/r_1)x$라서 $x$만 남지 않는다. 다만 $r_1\ne r_2$라는 것만으로는 부족하다. $N=15,\ x=2$에서 $r_1=7,\ r_2=8$이면 $s$가 둘 다 $4$다. 응답 $7$과 $8\cdot2\equiv1$의 비율은 $13$이고, $13^2\equiv4$이므로 $y=4$의 다른 제곱근이 나온다. 실제로는 $N$을 크게 잡고 매번 독립적으로 뽑아서 $s$가 겹칠 확률이 무시할 만큼 작다.

응답 하나만 보면 비밀이 가려진다. $r$이 $\mathbb Z_N^*$에서 균등하고 $x$가 고정된 단위군 원소이면 $rx$도 같은 집합에서 균등하다. 어느 질문을 받았든 검증자가 보는 $z$는 균등한 원소 하나다. 여기까지는 무작위로 질문하는 정직한 검증자를 두고 본 직관이고, 임의의 검증자에 대한 영지식 증명은 [15번 글](/posts/ai-security-zero-knowledge-proof-2/)에서 다룬다.

제곱근을 아는 증명자는 두 질문에 모두 답할 수 있지만 라운드마다 하나만 답한다. 새 난수로 여러 번 반복하고, 두 응답 중 어느 것을 볼지는 매번 검증자가 무작위로 고른다. 그래서 비밀을 드러내지 않으면서 검증자의 확신을 높일 수 있다.

**기억할 흐름**

같은 $r$의 두 답 $r,rx$ → 나누면 $x$ 노출 → 한 라운드에 한 답만 → 매 라운드 새로운 $r$ → 무작위 질문을 반복.

필기 52–53쪽 · [14번 글 9절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#9-반복과-건전성-증폭) · [14번 글 11절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#11-세-가지-구조)

</details>

**50. [계산] 같은 주장을 두 번 확인하기**

공개 입력은 $(N,y)=(21,4)$, 증명자의 제곱근은 $x=5$다. 두 라운드에서 $(r,b)$가 차례로 $(4,0),(8,1)$이었다. 각 라운드의 $s,z$와 검증 결과를 구하라. 거짓 주장에 대한 두 라운드 오류 상한과 구분하라.

<details><summary>50번 풀이</summary>

첫 라운드는 $s=4^2\bmod21=16$이다. $b=0$이므로 $z=4\cdot5=20$이고 $z^2\bmod21=1$이다. $sy=16\cdot4\equiv1\pmod{21}$과 일치한다.

다음 라운드는 $s=8^2\bmod21=1$, $b=1$이므로 $z=8$이다. $8^2\equiv1\pmod{21}$이라서 통과한다. 두 라운드의 첫 메시지와 응답 모두 $21$과 서로소다.

거짓 주장을 두 번 다 받아들일 확률의 상한은 $1/4$이다. 지금 수치를 넣어 계산한 것은 **참인 주장**이므로 정직하게 진행하면 두 번 다 통과한다.

[14번 글 5절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#5-제곱잉여의-대화형-증명으로-옮기기) · [14번 글 6절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#6-완전성-정직한-증명자는-두-질문에-모두-답한다) · [14번 글 9절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#9-반복과-건전성-증폭)

</details>

### 여러 글을 잇는 문제

<details><summary>51. [종합] Ring-LWE 비트 암호에서는 빼고 근사 동형암호에서는 더한다. 두 식에서 사라지는 항과 마지막 판정 방법을 비교하라.</summary>

비트 암호의 공개키에는 $as$가 양의 부호로 들어간다. 암호문에서 $v$에 들어 있는 $asr$를 $us$로 빼서 없앤다. 남은 $mh+er+e_2-e_1s$를 계수별로 읽어 두 중심 중 가까운 쪽에 대응하는 비트를 고른다.

근사 동형암호에서는 $b_{\rm pk}$에 $-a_{\rm pk}s$가 들어간다. $b+as$로 더하면 $-ra_{\rm pk}s$와 $ra_{\rm pk}s$가 지워진다. 남은 값은 $\Delta m+e$다. 중심 대표값을 고른 뒤 스케일로 나누어 근사값을 얻고, 벡터라면 정해진 근에서 평가해 슬롯을 읽는다.

어느 식이든 먼저 공개키 관계를 0에 가까운 꼴로 쓰면 부호를 정할 수 있다. 각각 $b-as=e$와 $b_{\rm pk}+a_{\rm pk}s=e_{\rm pk}$다.

[3번 글 12절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#12-ring-lwe-공개키-암호-decryption) · [5번 글 5절](/posts/ai-security-real-number-encoding-and-scale/#5-암호화와-근사-복호화)

</details>

<details><summary>52. [종합] 곱셈과 회전에 모두 키 전환이 쓰인다. 각각 어떤 항을 바꾸며 출력의 두 번째 성분은 왜 다르게 생기는가?</summary>

곱셈에서는 $d_0+d_1s+d_2s^2$ 중 $d_2s^2$만 바꾼다. $\beta+\alpha s\approx d_2s^2$를 얻으면 기존 $d_1s$가 남아 있으므로 출력이 $(d_0+\beta,d_1+\alpha)$다.

회전에서는 $b(X^u)+a(X^u)s(X^u)$의 둘째 항 전체를 바꾼다. $\beta+\alpha s\approx a(X^u)s(X^u)$인 쌍을 얻으면 출력이 $(b(X^u)+\beta,\alpha)$다. 여기서 $a(X^u)$를 두 번째 성분에 또 더하면 복호화할 때 $a(X^u)s$가 한 번 더 생긴다.

곱셈은 입력 스케일끼리 곱해진 상태다. 회전은 입력 하나의 자리를 옮겼으므로 입력 스케일을 유지한다.

[6번 글 8절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#8-최종-동형-암호문-곱셈-알고리즘) · [8번 글 5절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#5-암호문-회전에는-바뀐-비밀키를-되돌리는-과정이-필요하다)

</details>

<details><summary>53. [종합] 오른쪽 이웃을 읽는 합성곱과 행을 왼쪽으로 한 칸 옮기는 순열은 마지막 열을 어떻게 다르게 처리하는가?</summary>

한 행이 $(a,b,c,d)$이고 다음 행이 $(e,f,g,h)$라면 전체 왼쪽 회전의 첫 네 값은 $(b,c,d,e)$다. 앞의 세 값은 두 연산이 함께 쓸 수 있다.

Zero padding을 쓰는 합성곱의 오른쪽 이웃 항은 $(b,c,d,0)$이어야 하므로 마지막 열의 가중치를 0으로 둔다. 반면 행 안의 순환이동은 $(b,c,d,a)$다. 마지막 자리에는 전체 벡터를 오른쪽으로 세 칸 돌린 결과에서 $a$를 가져온다.

결국 같은 위치에 마스크를 쓰지만 한쪽은 그 항을 빼고, 다른 쪽은 두 번째 회전에서 값을 골라 넣는다.

[10번 글 4절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#4-수정된-커널-벡터는-경계-마스크다) · [11번 글 7절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#7-φ는-두-회전-ψ는-한-회전이다)

</details>

<details><summary>54. [종합] 암호문을 직접 계산할 수 있다는 말, 답이 맞다는 말, 답이 맞음을 확인할 수 있다는 말을 병원 예에서 구분하라.</summary>

공개된 평가 알고리즘과 필요한 평가키가 있으면 서버는 환자의 암호문으로 계산할 수 있다. 정해진 알고리즘을 따라 계산했을 때 병원이 복호화한 값이 허용 오차 안에서 예측값과 일치해야 한다. 이것이 정확성이다.

IND-CPA는 서버에 보이는 공개정보와 암호문에서 환자의 입력을 구별하는 문제를 다룬다. 이 성질만으로 서버가 어떤 모델을 골라 계산했는지는 확인할 수 없다.

검증까지 원한다면 어떤 입력과 모델에 대한 어떤 계산을 확인할지 공개 주장으로 정한다. 예를 들어 미리 고정한 모델과 입력 암호문을 이용해 정해진 평가 절차로 이 결과 암호문을 만들었다는 주장이다. 이때 모델의 비공개 정보를 증거로 쓰되 검증자가 그 내용을 추가로 배우지 않게 하는 것이 영지식의 역할이다.

[4번 글 6절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#6-정확성-어떤-결과가-나와야-하는가) · [4번 글 9절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#9-공개-동형-연산이-있어도-ind-cpa를-쓰는-이유) · [13번 글 9절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#9-이-조건만으로-witness가-숨겨지지는-않는다)

</details>

## 6. 모의시험

0회는 질문 하나에 한두 줄씩 적는다. 1회와 2회는 큰 문제 네 개에 각각 25점씩이다. 식을 전개하다 막히면 마지막으로 쓴 줄에 표시해 두고, 답안에서 그다음에 무엇을 대입했는지 찾아본다. 문제와 배점은 연습용으로 만들었다.

### 모의시험 0회

**문제 1. Private AI와 수학적 준비**

- (a) 외부 서버를 이용한 동형암호 예측에서 누가 무엇을 복호화하는가?
- (b) 두 집합의 합집합 크기를 비공개 입력으로부터 함께 계산하고 싶다. 어느 기술과 연결되는가?
- (c) 합동류와 대표값을 예를 들어 구분하라.
- (d) $X^N+1$을 법으로 할 때 $X^{2N+3}$을 줄이라. $N\ge4$다.
- (e) 격자에서 계수가 정수여야 한다는 조건을 빼면 무엇이 되는가?

<details><summary>모의시험 0회 문제 1 답안</summary>

**(a)** 서버는 입력 암호문에서 결과 암호문을 계산한다. 비밀키를 가진 의뢰인이 그 결과를 복호화한다.

**(b)** MPC다. 각자 자기 집합을 입력하고 약속한 합집합의 크기만 출력한다. 그 크기와 자기 집합에서 유추할 수 있는 정보는 남는다.

**(c)** 법 $5$에서 $[2]=\{\ldots,-3,2,7,\ldots\}$가 합동류이고 $-3,2,7$ 중 어느 하나를 그 대표값으로 쓸 수 있다.

**(d)** $X^N=-1$을 두 번 적용하므로 $X^{2N+3}=X^3$이다.

**(e)** 임의의 실수 계수를 허용하면 기저 벡터들의 실수 선형생성공간이 된다.

다시 볼 문제는 1~3, 6번이다.

</details>

**문제 2. LWE와 Ring-LWE**

- (a) 여러 LWE 표본에서 고정되는 것과 새로 뽑는 것을 각각 쓰라.
- (b) $n$차원 표본 12개를 열로 모은 $A$의 크기와 $\mathbf s^TA$의 크기를 쓰라.
- (c) LWE 비트 암호에서 복호화 오차를 쓰라.
- (d) 법이 $64$이고 중심이 $0,32$일 때 원래 비트가 보장되는 오차의 충분조건은 무엇인가?
- (e) Ring-LWE 비트 암호에서 공개키와 암호문에 필요한 계수 수를 각각 쓰라.

<details><summary>모의시험 0회 문제 2 답안</summary>

**(a)** 비밀 $\mathbf s$는 고정하고 균등한 $\mathbf a_i$와 작은 오차 $e_i$는 표본마다 독립적으로 뽑는다.

**(b)** $A$는 $n\times12$, $\mathbf s^TA$는 $1\times12$다.

**(c)** $\mathbf e^T\mathbf r+x'-\mathbf s^T\mathbf x$다. 마지막 항은 암호문의 첫 성분에 $\mathbf s^T$를 곱해 빼면서 나온다.

**(d)** $|e|<16$이면 된다. 중심 사이의 거리 $32$의 절반인 $16$에서는 동점이다.

**(e)** 각각 $2N$개다. 둘 다 차수 $N$ 미만인 다항식 두 개로 표현한다.

다시 볼 문제는 4, 10~13번이다.

</details>

**문제 3. 동형 연산**

- (a) 동형암호의 정확성을 네 알고리즘을 써서 한 줄로 나타내라.
- (b) IND-CPA 실험의 두 후보는 왜 길이를 맞추는가?
- (c) 평문 곱셈에도 스케일이 커질 수 있는가?
- (d) 두 암호문을 곱했을 때 $s$와 $s^2$의 계수는 각각 무엇인가?
- (e) 곱셈 키가 만족해야 하는 관계를 쓰라.
- (f) 보조 법과 rescaling에서 차례로 거치는 법을 쓰라.

<details><summary>모의시험 0회 문제 3 답안</summary>

**(a)** $\mathrm{KeyGen}$으로 얻은 키에 대해 $\mathrm{Dec}(\mathrm{Eval}((\mathrm{Enc}(m_i,pk))_i,f,evk),sk)=f(m_1,\ldots,m_\ell)$이 허용된 입력과 연산에서 압도적으로 높은 확률로 성립한다. 근사 연산이면 허용 오차 안에서 비교한다.

**(b)** 암호문 길이가 입력 길이를 반영할 수 있다. 길이 차이만으로 후보를 구분하는 경우를 실험에서 배제한다.

**(c)** 평문 스케일이 $\Delta_p$이면 출력 스케일은 $\Delta_p\Delta$다. 성분 수는 두 개 그대로다.

**(d)** $s$의 계수는 $b_1a_2+a_1b_2$, $s^2$의 계수는 $a_1a_2$다.

**(e)** $b_{\rm mul}+a_{\rm mul}s=Ps^2+e_{\rm mul}\pmod{Pq}$다.

**(f)** 키 전환은 $q\to Pq\to q$, rescaling은 $q\to q/d$다. 후자에서 스케일도 $d$로 나눈다.

다시 볼 문제는 15~17, 19~23번이다.

</details>

**문제 4. 복소수 슬롯**

- (a) Lagrange 기저 $L_i$에 $t_j$를 대입한 값은?
- (b) 몫환의 원소를 복소수에서 평가할 때 필요한 조건은?
- (c) 실수 계수 다항식에서 $N=32$이면 독립인 복소수 슬롯이 몇 개인가?
- (d) 왼쪽으로 세 칸 회전하는 치환의 지수는 얼마인가? $N=32$로 두고 줄이라.
- (e) 회전 뒤에 키를 바꾸는 이유는?

<details><summary>모의시험 0회 문제 4 답안</summary>

**(a)** $i=j$이면 $1$, 다르면 $0$이다. 따라서 $\sum_i z_i L_i(t_j)=z_j$다.

**(b)** 실수 계수 몫환에서 평가점 $t$가 $t^N+1=0$을 만족해야 한다. 그래야 법다항식의 배수를 더해도 값이 같다.

**(c)** $16$개다. 나머지 $16$개 평가값은 켤레로 정해진다.

**(d)** $5^3=125\equiv61\pmod{64}$다. 지수는 $2N$으로 줄인다.

**(e)** 두 성분을 치환하면 복호화 관계 속의 키도 $s(X^{61})$로 변한다. 키 전환으로 원래의 $s(X)$로 읽을 수 있게 한다.

다시 볼 문제는 26~32번이다.

</details>

**문제 5. 행렬과 이미지**

- (a) 순환 대각선 $\mathbf a_r$의 $j$번째 성분은?
- (b) $n=bg$일 때 BSGS의 암호문 회전 수는?
- (c) 묶음을 왼쪽으로 $kb$칸 돌린다면 평문은 먼저 어떻게 두는가?
- (d) 가로가 $12$칸일 때 왼쪽 아래 이웃을 가져오는 회전량은?
- (e) 입력 채널이 3개, 필터가 5개면 채널별 결과를 어떻게 모으는가?
- (f) 두 행렬의 곱에서 $\phi,\psi$를 같은 횟수만큼 적용하는 이유는?

<details><summary>모의시험 0회 문제 5 답안</summary>

**(a)** $A_{j,(j+r)\bmod n}$이다. 왼쪽으로 $r$칸 회전해 들어오는 $x_{j+r}$와 열 번호를 맞춘다.

**(b)** 필요한 회전 키가 있다면 $(b-1)+(g-1)$회다. 양쪽 모두 회전량 0은 생략한다.

**(c)** 오른쪽으로 $kb$칸 돌려 둔다. 마지막에 두 회전이 상쇄되어 원래 평문이 제 위치로 돌아온다.

**(d)** 아래쪽이 $+12$, 왼쪽이 $-1$이므로 $+11$이다. 마지막 행과 맨 왼쪽 열에서는 이 가중치를 0으로 둔다.

**(e)** 필터마다 세 입력 채널의 결과를 더한다. 그렇게 얻은 출력 채널은 다섯 개다.

**(f)** 두 인자의 안쪽 인덱스가 모두 $(i+j+k)\bmod d$여야 한 내적의 항이 된다.

다시 볼 문제는 36~39, 41~43번이다.

</details>

**문제 6. 증명과 검증**

- (a) NP 증명에서 참인 입력과 거짓인 입력에 대한 조건을 각각 쓰라.
- (b) 두 그래프의 동형을 보이는 witness와 검증 절차를 쓰라.
- (c) 제곱잉여 프로토콜에서 먼저 보내는 메시지는 무엇인가?
- (d) $b=0$과 $b=1$의 응답을 하나의 검증식으로 쓰라.
- (e) 건전성 증명에서 역원이 필요한 지점은 어디인가?
- (f) 열 번 모두 통과해야 하는 경우의 거짓 수락 확률 상한은?

<details><summary>모의시험 0회 문제 6 답안</summary>

**(a)** 참이면 다항 길이의 증거가 적어도 하나 통과하고, 거짓이면 어떤 증거도 통과하지 않는다. 검증기는 결정적 다항시간에 동작한다.

**(b)** 정점 집합 사이의 전단사 $\pi$다. 모든 정점 쌍에 대해 원래 그래프의 간선 여부와 옮긴 뒤의 간선 여부가 같은지 확인한다.

**(c)** 증명자가 새로 균등하게 뽑은 $r\in\mathbb Z_N^*$에 대해 $s=r^2\bmod N$을 먼저 보낸다.

**(d)** $s,z\in\mathbb Z_N^*$임을 확인하고 $z^2\equiv sy^{1-b}\pmod N$을 검사한다.

**(e)** 같은 $s$의 두 응답으로 $(z_0z_1^{-1})^2\equiv y\pmod N$을 보일 때다. $z_1$이 단위군에 있어야 나눌 수 있다.

**(f)** 매번 독립적이고 공정한 새 질문을 쓰면 $2^{-10}=1/1024$ 이하다.

다시 볼 문제는 44~50번이다.

</details>

### 모의시험 1회

**문제 1. 한 비트가 복호화될 때까지 (25점)**

법은 $32$, $\mathbf s=(1,-1)^T$, $\mathbf e=(1,0)^T$다. 다음 값으로 2주차의 LWE 공개키 암호를 계산하라. 작은 숫자는 식을 확인하기 위해 골랐다.

$$
A=\begin{pmatrix}4&9\\7&2\end{pmatrix},\quad
\mathbf r=\begin{pmatrix}1\\1\end{pmatrix},\quad
\mathbf x=\begin{pmatrix}0\\1\end{pmatrix},\quad x'=-1.
$$

- (a) 공개키에 들어갈 $\mathbf y^T$를 구하라. (5점)
- (b) $m=1$을 암호화해 $(\mathbf a,b)$를 구하라. (7점)
- (c) 복호화 값을 구하고 오차 식으로 검산하라. (8점)
- (d) 같은 식에서 $x'$만 $-3$으로 바꾸면 복호화 결과는 어떻게 되는가? (5점)

<details><summary>모의시험 1회 문제 1 답안</summary>

**(a)** $\mathbf s^TA=(4-7,9-2)=(-3,7)$이다. $\mathbf e^T$를 더하면 $\mathbf y^T=(-2,7)\equiv(30,7)\pmod{32}$다.

**(b)** $\mathbf a=(13,9)^T+(0,1)^T=(13,10)^T$다. $b=-2+7-1+16=20$이다.

**(c)** $\mathbf s^T\mathbf a=13-10=3$이므로 $b-\mathbf s^T\mathbf a=17$이다. 중심 $16$과의 거리가 $1$이어서 비트는 $1$이다. 오차만 구하면

$$
\mathbf e^T\mathbf r+x'-\mathbf s^T\mathbf x
=1-1-(-1)=1.
$$

$16+1=17$로 일치한다.

**(d)** $b$가 $18$로 바뀌고 중간값은 $15$가 된다. 오차 부호는 바뀌지만 여전히 $16$에 더 가까워 비트는 $1$이다.

다시 볼 문제는 10, 11번이다.

</details>

**문제 2. 암호문 곱셈과 두 번의 나눗셈 (25점)**

같은 키 $s$에 대해 $b_i+a_is=\Delta m_i+e_i$인 암호문 두 개가 있다. $\Delta=16$, $q=16\cdot257$이다.

- (a) 곱의 세 성분과 평문 쪽 오차를 전개하라. (7점)
- (b) $s^2$ 항의 키 전환에 쓰는 키의 관계와 출력 암호문을 쓰라. (7점)
- (c) 키 전환에 $P$를 쓰는 이유를 오차로 설명하라. (5점)
- (d) $d=16$으로 rescaling하기 직전과 직후의 성분 수, 법, 스케일을 쓰라. (6점)

<details><summary>모의시험 1회 문제 2 답안</summary>

**(a)** 세 성분은 $d_0=b_1b_2$, $d_1=b_1a_2+a_1b_2$, $d_2=a_1a_2$다.

$$
d_0+d_1s+d_2s^2
=256m_1m_2+16(m_1e_2+m_2e_1)+e_1e_2.
$$

마지막 두 항이 오차다. 교차항에는 스케일 $16$이 한 번 붙는다.

**(b)** $b_k+a_ks=Ps^2+e_k\pmod{Pq}$인 키를 쓴다. 두 성분에 $d_2$를 곱해 $P$로 나누고 반올림한 쌍을 $(\beta,\alpha)$라 하면 $\beta+\alpha s\approx d_2s^2\pmod q$다. 따라서 출력은 $(d_0+\beta,d_1+\alpha)$다.

**(c)** 키의 오차에도 $d_2$가 곱해진다. $Ps^2$를 담아 두면 나눗셈 뒤 원하는 $d_2s^2$를 유지하면서 오차 항은 $d_2e_k/P$가 된다. 여기에 두 성분의 반올림 오차가 더해진다.

**(d)** 직전에는 두 성분, 법 $4112$, 스케일 $256$이다. 직후에는 두 성분, 법 $257$, 스케일 $16$이다. 키 전환에서 이미 $Pq$에서 $q$로 돌아왔고 그 뒤에 $q$를 $16$으로 나눈다.

다시 볼 문제는 20~23, 25번이다.

</details>

**문제 3. 근에서 읽은 벡터를 회전하기 (25점)**

$N=16$이고 실수 계수 다항식 $f$에 벡터를 인코딩한다. $\omega=e^{\pi i/16}$이다.

- (a) 평가점으로 $\omega$의 어떤 거듭제곱을 쓰는가? 독립 슬롯 수까지 쓰라. (5점)
- (b) $5^k$를 $32$로 줄여 왼쪽 한 칸 회전에 쓰는 지수 순서를 모두 구하라. (7점)
- (c) $g(X)=f(X^5)$를 원래 순서로 읽을 때 출력의 처음과 끝에 오는 값을 쓰라. (5점)
- (d) 암호문에 같은 치환을 적용한 직후의 복호화 관계와 원래 키로 돌아오는 절차를 쓰라. (8점)

<details><summary>모의시험 1회 문제 3 답안</summary>

**(a)** $(\omega^j)^{16}=(-1)^j$이므로 홀수 $j$를 쓴다. 열여섯 근이 여덟 켤레 쌍으로 나뉘어 독립 슬롯은 여덟 개다.

**(b)** $1,5,25,29,17,21,9,13$이다. 다음은 $65\equiv1\pmod{32}$다. 고른 여덟 지수는 모두 $4$로 나눈 나머지가 $1$이고 그 음수들은 나머지가 $3$이다. 따라서 켤레를 중복해서 고르지 않았다.

**(c)** $z_k=f(\omega^{5^k})$라 두면 $g(\omega)=z_1$이다. 끝은 $g(\omega^{13})=f(\omega^{65})=z_0$이다.

**(d)** 치환 직후에는

$$
b(X^5)+a(X^5)s(X^5)=\Delta m(X^5)+e(X^5).
$$

회전 키는 $b_k+a_ks=Ps(X^5)+e_k\pmod{Pq}$를 만족한다. $a(X^5)$를 이 키의 두 성분에 곱해 $P$로 나누고 반올림하여 $(\beta,\alpha)$를 만든다. 출력은 $(b(X^5)+\beta,\alpha)$다. $s$로 복호화하면 회전한 평문에 기존 오차의 치환값과 키 전환 오차가 남는다.

다시 볼 문제는 28~32, 52번이다.

</details>

**문제 4. 대각선 32개를 묶어 계산하기 (25점)**

$32$슬롯을 전부 사용하고 $32\times32$ 공개 행렬의 모든 순환 대각선이 필요하다. $b=4$, $g=8$로 둔다. 필요한 회전 키가 모두 준비돼 있다.

- (a) 대각선 번호 $r$이 출력 슬롯 $j$에 더하는 항을 쓰라. (5점)
- (b) 대각선 번호 $19$의 작은 회전과 큰 회전을 구하고 평문을 어떻게 준비할지 쓰라. (6점)
- (c) 이 항에서 출력 슬롯 $27$에 오는 평문과 입력의 인덱스를 큰 회전 직전부터 추적하라. (8점)
- (d) 기본 방식과 BSGS에서 각각 암호문 회전 수와 평문 곱셈 수를 구하라. (6점)

<details><summary>모의시험 1회 문제 4 답안</summary>

**(a)** $t=(j+r)\bmod32$일 때 $A_{j,t}x_t$다.

**(b)** $19=4\cdot4+3$이므로 입력을 왼쪽으로 3칸, 묶음 합을 왼쪽으로 16칸 돌린다. 대각선 평문 $p_{19}$는 미리 오른쪽으로 16칸 돌린다.

**(c)** 출력 27번은 큰 회전 직전의 $(27+16)\bmod32=11$번이다. 이 자리에는 미리 돌린 평문의 $(11-16)\bmod32=27$번 원소와 입력의 $11+3=14$번 원소가 곱해져 있다. 따라서 $(p_{19})_{27}x_{14}=A_{27,14}x_{14}$다. 직접 계산해도 $(27+19)\bmod32=14$다.

**(d)** 기본 회전은 $31$번이다. BSGS의 작은 회전은 3번, 큰 회전은 7번으로 합해서 10번이다. 평문 곱셈은 두 방식 모두 32번이다.

다시 볼 문제는 36, 37, 40, 41번이다.

</details>

### 모의시험 2회

**문제 1. 두 개의 중심과 하나의 스케일 (25점)**

$R_{64}=\mathbb Z_{64}[X]/(X^4+1)$에서 Ring-LWE 비트 암호를 생각하자. $m=1+X^2$이고 복호화 오차가 $E=-2+3X+X^2-X^3$이다.

- (a) 공개키 $(a,b=as+e)$와 암호문 $(u,v)=(ar+e_1,br+e_2+32m)$에서 $E$를 유도하라. (6점)
- (b) $v-us$의 계수를 $0$ 이상 $64$ 미만으로 쓰고 비트를 복원하라. (7점)
- (c) 별도의 근사 암호에서 $b+as$의 한 계수가 $61\bmod64$다. 스케일이 $8$이면 어떻게 읽는가? (5점)
- (d) 두 암호의 정확성을 이렇게 확인하면 IND-CPA까지 보인 것인가? 안전성 실험의 승리 조건과 함께 설명하라. (7점)

<details><summary>모의시험 2회 문제 1 답안</summary>

**(a)** $v-us=(as+e)r+e_2+32m-(ar+e_1)s$이므로 $E=er+e_2-e_1s$다.

**(b)** 상수항부터 $32m+E$를 쓰면 $(30,3,33,-1)$이고 법 $64$에서 $(30,3,33,63)$이다. $30,33$은 $32$에 가깝고 $3,63$은 $0$에 가깝다. 비트는 $(1,0,1,0)$이다.

**(c)** $61$의 중심 대표값은 $-3$이다. $-3/8=-0.375$로 읽는다. 이 값은 다항식의 한 계수다. 슬롯 값까지 요구한다면 다항식을 정해진 근에서 평가해야 한다.

**(d)** 정확성은 정직하게 계산한 암호문을 비밀키로 복호화한 결과에 관한 조건이다. IND-CPA에서는 같은 길이의 두 메시지를 고르고 도전자가 균등한 비트 $b$를 뽑아 그쪽을 암호화한다. 추측 $b'$가 $b$와 같으면 승리한다. 모든 확률적 다항시간 공격자에 대해 이 확률이 $1/2+\mathrm{negl}(\lambda)$ 이하여야 한다. 앞의 복호화 계산만으로 이 확률 상한을 얻을 수는 없다.

다시 볼 문제는 12, 14, 16, 18, 51번이다.

</details>

**문제 2. 한 번 회전한 값을 두 곳에 쓰기 (25점)**

$2\times4$ 입력을 $(3,1,4,2,5,0,6,7)$로 펼쳐 여덟 슬롯에 채웠다. 왼쪽 회전을 양수로 쓴다.

- (a) 한 칸 왼쪽 회전을 구하고 각 행에서 잘못 넘어오는 값을 표시하라. (5점)
- (b) 오른쪽 이웃에서 자기 값을 뺀 결과를 구하라. 경계 바깥은 0이다. (7점)
- (c) 이번에는 각 행 안에서 왼쪽으로 순환이동하라. (a)의 결과를 재사용하고 추가 회전과 마스크를 쓰라. (8점)
- (d) 같은 입력에서 가중치만 다른 오른쪽 이웃 필터를 세 개 계산한다. 어떤 연산을 공유할 수 있는가? (5점)

<details><summary>모의시험 2회 문제 2 답안</summary>

**(a)** $R_1=(1,4,2,5,0,6,7,3)$이다. 슬롯 3의 $5$와 슬롯 7의 $3$이 각각 다음 행의 시작과 전체 벡터의 시작에서 넘어왔다.

**(b)** $U=(1,1,1,0,1,1,1,0)$으로 두면 $U\odot R_1=(1,4,2,0,0,6,7,0)$이다. 여기서 원래 입력을 빼면 $(-2,3,-2,-2,-5,6,1,-7)$이다. 행 끝에서도 자기 값을 빼는 항은 남는다.

**(c)** 오른쪽으로 세 칸 돌리면 $R_{-3}=(0,6,7,3,1,4,2,5)$다. 마지막 열만 고르는 $V=(0,0,0,1,0,0,0,1)$을 쓴다.

$$
U\odot R_1+V\odot R_{-3}=(1,4,2,3,0,6,7,5).
$$

첫 행의 $3$과 둘째 행의 $5$가 각각 자기 행의 끝으로 돌아왔다.

**(d)** 입력과 이동량이 같아 $R_1$은 한 번만 계산해도 된다. 필터별 가중치를 경계 마스크에 반영해 각각 곱한다. 자기 위치는 입력 자체를 쓴다.

다시 볼 문제는 38, 42, 53번이다.

</details>

**문제 3. 두 암호화 행렬의 곱 (25점)**

$4\times4$ 행렬 두 개를 각각 16슬롯에 행 우선으로 넣었다. 행과 열은 0부터 센다. $A$의 2번 행은 $(2,0,3,1)$, $B$의 3번 열은 $(4,5,1,2)^T$다.

- (a) $\sigma$와 $\tau$가 처음에 하는 일을 식으로 쓰라. (5점)
- (b) $(2,3)$ 위치에서 $k=0,1,2,3$일 때의 내부 인덱스와 곱을 구하라. (8점)
- (c) 모든 열을 한 칸 위로 옮길 때의 회전량과 모든 행을 왼쪽으로 한 칸 옮길 때 필요한 두 회전량을 쓰라. (6점)
- (d) 두 행렬이 모두 암호문인 이 계산과 공개 행렬에 암호화한 벡터를 곱하는 계산에서 재선형화가 필요한 지점을 비교하라. (6점)

<details><summary>모의시험 2회 문제 3 답안</summary>

**(a)** $\sigma(A)_{i,j}=A_{i,(i+j)\bmod4}$, $\tau(B)_{i,j}=B_{(i+j)\bmod4,j}$다. 전자는 행마다 행 번호만큼 왼쪽으로, 후자는 열마다 열 번호만큼 위로 옮긴다.

**(b)** $t=(2+3+k)\bmod4$다.

| $k$ | $t$ | $A_{2,t}B_{t,3}$ |
| --- | --- | --- |
| 0 | 1 | $0\cdot5=0$ |
| 1 | 2 | $3\cdot1=3$ |
| 2 | 3 | $1\cdot2=2$ |
| 3 | 0 | $2\cdot4=8$ |

합은 $13$이다. 보통 내적 순서로도 $8+0+3+2=13$이다.

**(c)** $\psi$는 $+4$ 한 번이다. $\phi$는 $+1$에서 앞 세 열, $-3$에서 마지막 열을 마스크로 골라 더한다.

**(d)** 정렬된 두 암호문을 곱하면 $s^2$ 항이 생긴다. 암호문 곱셈 절차에서는 이 항에 곱셈 키를 써서 두 성분으로 되돌린다. 공개 대각선과 암호문의 곱은 각 암호문 성분에 평문을 곱하므로 $s^2$ 항이 없다. 두 방식 모두 회전에는 별도로 키 전환이 필요하다.

다시 볼 문제는 19, 22, 36, 39, 43번이다.

</details>

**문제 4. 같은 첫 메시지라는 조건 (25점)**

$N=35$, $y=9$, $x=3$이고 첫 라운드의 난수가 $r=6$이다. 질문 $b=1$에 $r$, $b=0$에 $rx\bmod N$으로 답한다.

- (a) 공개 입력과 witness를 쓰고 일반 NP 검증에서 확인할 것을 쓰라. (5점)
- (b) 첫 메시지와 질문별 응답 후보를 구하고 제곱해 확인하라. 실제로는 몇 개의 응답을 보내는가? (7점)
- (c) 일반적인 $N,y$에서 같은 첫 메시지에 두 유효한 응답이 존재하면 왜 거짓 주장일 수 없는가? (7점)
- (d) 거짓 수락 확률의 상한을 $1/1000$ 이하로 보장하려면 최소 몇 라운드가 필요한가? 반복 조건도 쓰라. (6점)

<details><summary>모의시험 2회 문제 4 답안</summary>

**(a)** 공개 입력은 $(35,9)$, witness는 $3$이다. $9$와 $3$이 모두 $35$와 서로소이고 $3^2\equiv9\pmod{35}$인지 본다.

**(b)** $s=36\bmod35=1$이다. $b=1$이면 $z=6$이고 $z^2\equiv1=s$다. $b=0$이면 $z=18$이고 $18^2=324\equiv9=sy\pmod{35}$다. 두 후보 모두 단위군에 속한다. 실제로는 받은 질문에 대한 한 응답만 보낸다.

**(c)** $z_1^2\equiv s$, $z_0^2\equiv sy$이고 $z_1$이 단위군 원소다. 그러면

$$
(z_0z_1^{-1})^2\equiv(sy)s^{-1}\equiv y\pmod N.
$$

따라서 $y$의 제곱근이 존재한다. 두 응답의 첫 메시지가 서로 다르면 위 식에서 $s$가 약분되지 않아 이 결론을 얻을 수 없다.

**(d)** 거짓 입력에서는 첫 메시지를 고정한 뒤 답할 수 있는 질문이 많아야 하나다. 검증자가 매번 그 뒤에 독립적이고 공정한 비트를 고르고 전부 통과할 때만 받아들이면 상한은 $2^{-k}$다. $2^9=512<1000\le1024=2^{10}$이므로 이 상한으로 보장할 수 있는 최소 횟수는 10회다. 정직한 증명자도 매번 $r$을 새로 뽑는다.

다시 볼 문제는 44, 47~50번이다.

</details>

## 참고 자료

중앙대학교 인공지능보안(이준우 교수) 1~6주차 강의자료, 중간 정리 필기, 10월 26일에 정리한 3~6주차 서술형 문제와 풀이를 바탕으로 썼다. 필기 쪽수는 중간 정리본 기준이다. 39쪽과 42쪽은 한 장에 두 주제가 이어져 양쪽 글에 같이 실었다.

- [01. Algebraic Foundations of Learning With Errors](/posts/ai-security-lwe-mathematical-foundations/)
- [02. Lattice Problems and the Hardness of LWE](/posts/ai-security-lattices-and-lwe-hardness/)
- [03. Public-Key Encryption from LWE and Ring-LWE](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/)
- [04. Homomorphic Encryption: Definitions and IND-CPA Security](/posts/ai-security-homomorphic-encryption-definitions-and-security/)
- [05. Real-Number Encoding and Scaling in Approximate Homomorphic Encryption](/posts/ai-security-real-number-encoding-and-scale/)
- [06. Ciphertext Multiplication, Key Switching, and Rescaling](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/)
- [07. Lagrange Interpolation and Canonical Embedding](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/)
- [08. Slot Rotations and Complex Conjugation in CKKS](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/)
- [09. Matrix-Vector Multiplication in CKKS: Diagonal and BSGS Methods](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/)
- [10. Homomorphic Convolution: Rotations, Masks, and Multiple Channels](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/)
- [11. Homomorphic Matrix Multiplication via Slot Permutations](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/)
- [13. NP Proofs, Witnesses, and Zero Knowledge](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/)
- [14. Interactive Proofs: Quadratic Residuosity and Soundness Amplification](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/)
