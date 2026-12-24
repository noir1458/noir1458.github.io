---
title: '인공지능보안 중간대비'
slug: ai-security-midterm-essay-questions
publishedAt: '2026-11-01'
categories: Modern Cryptography
tags: [중간대비, LWE, Ring-LWE, Homomorphic Encryption, CKKS, Zero-Knowledge Proof, 인공지능보안]
description: '1~6주차 강의와 중간 필기를 바탕으로 LWE 공개키 암호, 동형 연산, CKKS의 슬롯 배치와 제곱잉여 프로토콜을 정리했다. 서술형·계산 문제 50개와 모의시험 3회분을 풀이와 함께 모았다.'
math: true
draft: false
---

중간고사 때는 강의자료를 보면서 두 단으로 필기를 정리했다. [필기 33쪽](/images/posts/cryptography-handwritten-notes/page-033.webp)을 보면 왼쪽에는 암호문 곱셈이, 오른쪽에는 rescaling이 있다. 왼쪽 마지막 줄에서 암호문이 다시 두 성분이 됐는데 왜 오른쪽에서 또 나눠야 할까? 왼쪽 식에서 $s$의 차수와 $\Delta$의 지수를 따로 적어 보면 답이 보인다.

이동하면서 볼 수 있게 3~6주차는 이런 식으로 질문을 적고 그 아래에 풀이를 처음부터 끝까지 써 뒀다. 그때 정리한 27문제에 1~2주차 내용과 손계산, 종합 문제를 더해 한 글에 모았다. [내용 정리](#내용-정리)에서 필기 쪽수를 찾아볼 수 있고, [문제 보는 법](#문제-보는-법) 아래에 50문제와 [모의시험 3회분](#6-모의시험)이 있다.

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

<details><summary>2주차 정리 · 대표원, 격자, LWE 표본에서 한 비트의 복호화까지</summary>

#### 필기 1~5쪽. 같은 값을 여러 방식으로 쓰기

$a\equiv b\pmod q$는 $a-b$가 $q$의 배수라는 뜻이다. 반사성은 $a-a=0$, 대칭성은 $b-a=-(a-b)$, 추이성은 $a-c=(a-b)+(b-c)$로 보인다. 그래서 정수는 서로 겹치지 않는 합동류로 나뉜다. 각 합동류에서 하나씩 고른 것이 완전 나머지계다.

$[a]+[b]=[a+b]$, $[a][b]=[ab]$라고 쓰려면 대표원을 바꿔도 같은 합동류가 나와야 한다. $a$를 $a+kq$로 바꿔도 합은 $kq$, 곱은 $kbq$만큼 달라져 이 조건을 만족한다. $b$도 마찬가지다.

$$
R_q=\mathbb Z_q[X]/(X^N+1)
$$

에서는 두 번 줄인다. $X^N=-1$로 차수를 줄이고 계수는 $q$로 줄인다. 예를 들어 $N=4$이면 $X^5=-X$다. $X^4=1$로 두면 넘어오는 항의 부호가 전부 달라진다.

#### 필기 5~10쪽. 표본과 격자

LWE 표본 하나는 $(\mathbf a,b)$이고 $b=\mathbf s^T\mathbf a+e\bmod q$다. $\mathbf s$는 여러 표본에서 같고 $\mathbf a$와 작은 오차 $e$는 새로 뽑는다. 열벡터들을 모아 $A$로 쓰면 $\mathbf y^T=\mathbf s^TA+\mathbf e^T$다. 표본 하나의 두 번째 값은 스칼라이고 $m$개를 모은 $\mathbf y^T$는 길이 $m$인 행벡터다.

선형독립인 열들을 가진 $B$에 대해 격자 $\mathcal L(B)$는 $B\mathbf z$ 중 $\mathbf z$가 **정수** 벡터인 점들의 집합이다. 기저가 달라도 격자는 같을 수 있다. 원점을 중심으로 반경을 늘릴 때 독립인 격자 벡터 $i$개가 처음 들어오는 반경을 $\lambda_i$라 쓴다. 닫힌 공으로 보면 최솟값이고 열린 공으로 보면 하한(infimum)이다.

0이 아닌 가장 짧은 벡터의 길이는 $\lambda_1$이고, 독립인 벡터 $n$개가 모두 들어오려면 $\lambda_n$이 기준이다. 한 방향에서 배수를 아무리 많이 세어도 독립인 방향은 하나다.

필기에서 부등호를 확인할 곳은 [GapSVP의 두 조건](/posts/ai-security-lattices-and-lwe-hardness/#7-근사-문제와-approximation-factor)이다. 기준이 $d$이고 근사 계수가 $\gamma\ge1$이면 $\lambda_1\le d$가 YES, $\lambda_1>\gamma d$가 NO다. $d=10,\ \gamma=2$일 때 $10$은 YES이고 $20$은 아직 NO에 들어가지 않는다. $10<\lambda_1\le20$에서는 답을 요구하지 않는다.

또 [환원 기호](/posts/ai-security-lattices-and-lwe-hardness/#1-reduction-환원의-방향-다시-보기) $A\le_p B$를 읽을 때는 $A$가 원래 풀고 싶은 문제, $B$가 풀이에 쓸 수 있다고 가정한 문제다. $B$를 다항시간에 풀 수 있으면 이 환원을 통해 $A$도 다항시간에 풀 수 있다.

#### 필기 11~17쪽. 복호화할 때 지워지는 항

2주차의 비트 암호에서는 $h=\lfloor q/2\rfloor$로 두고 $m\in\{0,1\}$을 $0$ 또는 $h$에 싣는다. 공개키는 $(A,\mathbf y^T)$이고 암호문은

$$
\begin{aligned}
\mathbf a&=A\mathbf r+\mathbf x,\\
b&=\mathbf y^T\mathbf r+x'+mh\pmod q
\end{aligned}
$$

이다. $\mathbf r,\mathbf x,x'$는 작게 뽑는다. $b-\mathbf s^T\mathbf a$에서 $\mathbf s^TA\mathbf r$가 없어지므로 남는 식은

$$
mh+\underbrace{\mathbf e^T\mathbf r+x'-\mathbf s^T\mathbf x}_{\text{복호화 오차}}
\pmod q
$$

이다. $0$과 $h$ 중 **원 위에서** 더 가까운 쪽을 고른다. $q$가 짝수일 때 오차의 절댓값이 $q/4$ 미만이면 원래 비트를 얻는다. 경계에서 두 거리가 같을 수 있으므로 부등호에 주의한다.

Ring-LWE에서는 $A$ 자리에 다항식 $a$를 놓는다. 공개키가 $(a,b=as+e)$, 암호문이 $(u,v)=(ar+e_1,br+e_2+mh)$이면

$$
v-us=mh+er+e_2-e_1s\pmod q.
$$

여기서 $m$은 계수마다 한 비트씩 넣은 다항식이다. $N$개 계수를 각각 판정한다. 뒤에서 볼 CKKS의 복소수 슬롯 수와는 단위가 다르다.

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

중심 대표원으로 읽을 수 있는 범위 안에서 $\Delta$로 나누면 $m+e/\Delta$를 얻는다. $\Delta$를 크게 잡으면 반올림 오차의 영향은 작아지지만 같은 $q$에서 표현할 수 있는 값의 범위도 좁아진다.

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

강의자료는 $256$슬롯, 필기는 $16$슬롯으로 BSGS를 설명한다. $n=bg$에서 회전량 $r=kb+j$를 작은 회전 $j$와 큰 회전 $kb$로 나눈다. $j$만큼 회전한 결과를 모든 묶음에서 재사용하고, 묶음 안에서 더한 다음에 $kb$만큼 한 번 돌린다. 이때 평문 대각선까지 같이 움직이므로 **평문을 먼저 $-kb$만큼** 돌려 놓는다.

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

완전성은 표의 각 줄을 제곱하면 확인된다. 건전성을 보일 때에는 **같은 $s$**에 두 줄이 모두 성립한다고 가정한다. 그러면 $(z_0z_1^{-1})^2\equiv y\pmod N$이다. 거짓 주장에는 그런 제곱근이 없으므로 첫 메시지를 정한 후에 답할 수 있는 질문은 많아야 하나다.

새 질문으로 순차 반복하고 전부 맞아야 통과한다면 거짓 주장을 받아들일 확률은 $k$회 후 $2^{-k}$ 이하다. 각 라운드마다 정직한 증명자도 새 난수를 쓴다.

**확인 문제** 색 구별 예에서는 검증자의 동전 결과를 숨겼다. 여기서 질문 비트를 공개해도 되는 이유는?

색 구별에서는 동전 결과 자체를 맞혀야 했다. 여기서는 이미 보낸 $s$에 맞는 제곱근을 답해야 한다. 질문을 받았을 때는 이미 $s$가 정해져 있다.

</details>

## 문제 보는 법

필기 옆에 식을 한 번씩 직접 써 본다. 3주차라면 $b+as$를 전개하고, 4주차라면 $g(\zeta_k)$가 몇 번째 슬롯인지 쓰고, 5주차라면 출력 한 칸에 모이는 곱을 적는다. 6주차에서는 검증자가 질문을 보내는 시점부터 표시한다.

3~6주차 서술형 답안 맨 아래에는 이동 중에 읽던 정리본처럼 **기억할 흐름**을 붙였다. 긴 풀이를 한 번 본 뒤에는 그 줄만 보고 중간 식을 채워 본다. 숫자가 있는 문제는 조건을 밖에 두고 풀이만 접었다. 모두 연습용으로 정리한 문제다.

| 주제 | 문제 | 시간이 없을 때 먼저 풀 문제 |
| --- | --- | --- |
| [1. LWE와 공개키 암호](#1-lwe와-공개키-암호) | 1~10 | 4, 7, 8, 9 |
| [2. 동형암호](#2-동형암호) | 11~21 | 13, 16~19, 21 |
| [3. 인코딩과 회전](#3-인코딩과-회전) | 22~30 | 23, 24, 26, 28 |
| [4. 행렬 연산과 합성곱](#4-행렬-연산과-합성곱) | 31~39 | 33, 35, 37, 38 |
| [5. 대화형 증명과 종합 문제](#5-대화형-증명과-종합-문제) | 40~50 | 43~45, 47, 49 |
| [6. 모의시험](#6-모의시험) | 0~2회 | [개념쓰기](#모의시험-0회) · [1회](#모의시험-1회) · [2회](#모의시험-2회) |

## 1. LWE와 공개키 암호

### Private AI와 몫환

<details><summary>1. [비교] 병원 한 곳의 예측, 두 병원의 공동 통계, 모델 사용 확인에서 감추려는 정보와 필요한 기술을 각각 쓰라.</summary>

예측에는 병원이 가진 환자 기록이 입력이다. 서버가 평문을 보지 않고 계산하도록 병원이 입력을 암호화해 보내고 결과도 암호문으로 받는다. 이 예에서 서버는 계산을 맡고 병원만 복호화한다. 동형암호를 쓰는 경우다.

공동 통계에는 입력을 가진 당사자가 여럿이다. MPC로 약속한 통계를 함께 구하면서 각자의 원자료를 상대에게 넘기지 않는다. 무엇을 출력할지는 미리 정해야 한다.

세 번째 경우에 확인할 것은 출력과 약속한 모델 사이의 관계다. 모델을 특정하는 공개 정보와 입력·출력을 주장에 포함하고, 비공개 가중치와 계산을 뒷받침하는 정보를 증거로 놓아 영지식으로 증명할 수 있다. 입력을 암호화해 보냈다는 사실만으로 어떤 모델을 실행했는지까지 보장되지는 않는다.

[1번 글 들어가며](/posts/ai-security-lwe-mathematical-foundations/#들어가며) · [13번 글 9절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#9-이-조건만으로-witness가-숨겨지지는-않는다)

</details>

<details><summary>2. [유도] 합동류 위의 덧셈과 곱셈이 잘 정의된다는 말을 두 대표원을 모두 바꿔 증명하라.</summary>

$a'=a+kq$, $b'=b+\ell q$라고 놓는다. 합과 곱의 차이는 각각

$$
\begin{aligned}
(a'+b')-(a+b)&=(k+\ell)q,\\
a'b'-ab&=(a\ell+bk+k\ell q)q
\end{aligned}
$$

이다. 둘 다 $q$의 배수다. 따라서 어느 대표원으로 계산하든 결과가 속하는 합동류는 같다.

예를 들어 법이 $7$이면 $[2]=[9]$이고 $[3]=[-4]$이다. 합은 양쪽 모두 $[5]$다. 곱도 $[6]=[-36]$으로 같다. 실제 정수 곱은 달라도 곱이 속한 동치류는 한 가지로 정해진다.

[1번 글 3절](/posts/ai-security-lwe-mathematical-foundations/#3-동치류와-분할) · [1번 글 5절](/posts/ai-security-lwe-mathematical-foundations/#5-합동류-위의-연산과-정수의-몫환)

</details>

**3. [계산] 몫환에서 곱을 줄이는 순서**

$R_7=\mathbb Z_7[X]/(X^4+1)$에서 $(X^3+3)(2X^2+1)$을 차수 4 미만, 계수 $0$부터 $6$까지인 대표원으로 쓰라.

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

<details><summary>5. [비교] 서로 다른 두 기저가 같은 격자를 생성하는 예를 들고 두 집합의 포함 관계를 양방향으로 보이라.</summary>

$B=(\mathbf b_1,\mathbf b_2)$가 기저라고 하자. $C=(\mathbf b_1,\mathbf b_1+\mathbf b_2)$의 두 열은 모두 $B$의 정수 결합이므로 $\mathcal L(C)\subseteq\mathcal L(B)$다. 거꾸로 $\mathbf b_2=(\mathbf b_1+\mathbf b_2)-\mathbf b_1$이므로 $\mathcal L(B)\subseteq\mathcal L(C)$다.

두 번째 열을 $2\mathbf b_2$로 바꾸는 경우에는 실수 선형결합으로 원래 공간을 모두 만들 수 있어도 $\mathbf b_2$를 얻으려면 계수 $1/2$이 필요하다. 같은 실수 벡터공간을 생성한다는 사실만으로 격자가 같다고 결론 내릴 수 없다.

[2번 글 2절](/posts/ai-security-lattices-and-lwe-hardness/#2-lattice-정수-계수로-생성하는-점들의-집합) · [2번 글 3절](/posts/ai-security-lattices-and-lwe-hardness/#3-같은-격자와-서로-다른-기저)

</details>

<details><summary>6. [정의] 연속 최솟값에서 벡터의 개수 대신 독립인 방향을 세는 이유를 SVP와 SIVP의 조건에 연결하라.</summary>

$\lambda_i$는 원점 중심의 닫힌 공 안에서 선형독립인 격자 벡터를 $i$개 고를 수 있게 되는 최소 반경이다. $\mathbf v,-\mathbf v,2\mathbf v$가 모두 공 안에 있어도 이들이 생성하는 공간의 차원은 1이다. 영벡터는 차원을 늘리지 않는다.

SVP의 목표는 길이가 $\lambda_1$인 0이 아닌 격자 벡터 하나다. 격자의 랭크를 $n$이라 하면 SIVP는 독립인 벡터 $n$개를 요구하며 그중 가장 긴 벡터의 길이를 최소화한다. 이때의 기준이 $\lambda_n$이다. 독립인 벡터들이 격자 전체의 정수 기저를 이루어야 한다는 조건까지 붙이지 않는다.

[2번 글 4절](/posts/ai-security-lattices-and-lwe-hardness/#4-successive-minima-독립인-방향을-확보하는-반경) · [2번 글 5절](/posts/ai-security-lattices-and-lwe-hardness/#5-svp-가장-짧은-비영-격자-벡터-찾기) · [2번 글 6절](/posts/ai-security-lattices-and-lwe-hardness/#6-sivp-짧은-독립-벡터-여러-개-찾기)

</details>

### 복호화와 표현 크기

<details><summary>7. [유도] LWE 공개키로 한 비트를 암호화하고 복호화할 때 남는 세 오차 항의 출처와 부호를 설명하라.</summary>

$\mathbf y^T=\mathbf s^TA+\mathbf e^T$로 두고 $(A,\mathbf y^T)$를 공개한다. 비밀키는 $\mathbf s$다. $h=\lfloor q/2\rfloor$에 대해 암호문은 $\mathbf a=A\mathbf r+\mathbf x$, $b=\mathbf y^T\mathbf r+x'+mh$다. 대입하면

$$
\begin{aligned}
b-\mathbf s^T\mathbf a
&=(\mathbf s^TA+\mathbf e^T)\mathbf r+x'+mh\\
&\quad-\mathbf s^T(A\mathbf r+\mathbf x)\\
&=mh+\mathbf e^T\mathbf r+x'-\mathbf s^T\mathbf x\pmod q.
\end{aligned}
$$

공개키 오차 $\mathbf e$에는 암호화 난수 $\mathbf r$가 곱해진다. $b$에 넣은 오차 $x'$는 그대로 남고, $\mathbf a$에 넣은 오차 $\mathbf x$는 $\mathbf s^T\mathbf a$를 빼므로 음의 부호가 붙는다. 이 합이 두 중심을 구별할 수 있을 만큼 작아야 한다.

[3번 글 2절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#2-lwe-공개키-암호-keygen) · [3번 글 3절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#3-lwe-공개키-암호-encryption) · [3번 글 4절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#4-lwe-공개키-암호-decryption)

</details>

**8. [계산] 원형 거리와 복호화 경계**

$q=40$이고 비트 0과 1의 중심이 각각 $0,20$이다. 복호화 중간값 $t$가 차례로 $37,12,30,9$라면 어느 쪽에 더 가까운가? 동점도 표시하라.

<details><summary>8번 풀이</summary>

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

<details><summary>9. [유도] Ring-LWE 공개키 암호에서 암호문의 두 다항식을 쓰고 복호화의 정확성 조건을 계수별로 설명하라.</summary>

$R_q$에서 $(a,b=as+e)$를 공개한다. $m$은 계수가 0 또는 1인 다항식이고 $h=\lfloor q/2\rfloor$다. 작은 $r,e_1,e_2$를 뽑아 $(u,v)=(ar+e_1,br+e_2+mh)$를 만든다.

$$
\begin{aligned}
v-us
&=(as+e)r+e_2+mh-(ar+e_1)s\\
&=mh+er+e_2-e_1s.
\end{aligned}
$$

다항식 곱이 교환 가능해서 $asr$와 $ars$가 상쇄된다. $X^N=-1$로 줄인 뒤 남은 오차 다항식의 **각 계수**가 충분히 작아야 한다. 짝수 $q$에서 모든 오차 계수의 절댓값이 $q/4$ 미만이면 $0$ 또는 $q/2$ 중 가까운 쪽을 골라 $N$비트를 복호화한다.

[3번 글 11절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#11-ring-lwe-공개키-암호-keygen과-encryption) · [3번 글 12절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#12-ring-lwe-공개키-암호-decryption)

</details>

<details><summary>10. [비교] 행렬을 쓰는 공개키 암호와 Ring-LWE 공개키 암호의 크기를 같은 단위로 비교하라.</summary>

수업의 정사각행렬 예에서 $A$에 $n^2$개, $\mathbf y$에 $n$개의 법 $q$ 원소가 필요하다. 암호문 $(\mathbf a,b)$에는 $n+1$개가 들어가고 메시지는 한 비트다.

Ring-LWE 예의 공개키와 암호문은 각각 차수 $N$ 미만 다항식 두 개다. 따라서 각각 계수 $2N$개를 저장한다. 암호문 한 쌍에는 메시지 $N$비트를 담으므로 메시지 한 비트당 계수 두 개가 든다.

고정 길이로 계수 하나를 적을 때 $\lceil\log_2 q\rceil$비트가 필요하다. 따라서 압축을 생략한 Ring-LWE 암호문 **전체** 크기는 $2N\lceil\log_2 q\rceil$비트다. 두 방식에서 차원 기호를 똑같이 놓는다고 동일한 보안 수준까지 보장되는 것은 아니다.

[3번 글 7절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#7-행렬-기반-구성의-크기) · [3번 글 14절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#14-ring-lwe-공개키-암호의-안전성과-크기)

</details>

## 2. 동형암호

### 정확성과 IND-CPA

<details><summary>11. [정의] 동형암호의 네 알고리즘을 쓰고 연산 전후에 어떤 값이 같아야 하는지 설명하라.</summary>

준동형사상은 두 대수적 구조 사이에서 연산을 보존하는 함수이다. 두 연산을 각각 $\star,\circ$라고 할 때 함수 $h$가

$$
h(x\star y)=h(x)\circ h(y)
$$

를 만족하면 준동형사상이라고 한다. 동형암호는 이러한 연산 보존의 성질을 암호화된 데이터에 적용한 것이다. 즉, 평문을 복호화하지 않고 암호문에 연산하여, 복호화했을 때 평문에 직접 연산한 것과 같은 결과를 얻는 암호이다.

동형암호는 일반적으로 다음 네 알고리즘으로 구성된다.

$$
\mathcal E=(\mathrm{KeyGen},\mathrm{Enc},\mathrm{Eval},\mathrm{Dec}).
$$

키 생성 알고리즘은 비밀키 $sk$, 공개키 $pk$, 평가키 $evk$를 생성한다. 공개키로 평문들을 암호화하고, 평가키를 이용하여 암호문에 함수 $f$를 계산한 뒤 비밀키로 복호화한다.

$$
(sk,pk,evk)\leftarrow\mathrm{KeyGen}(1^\lambda),
$$

$$
ct_i\leftarrow\mathrm{Enc}(m_i,pk),\qquad
ct_f\leftarrow\mathrm{Eval}(ct_1,\ldots,ct_\ell,f,evk).
$$

핵심 관계는

$$
\mathrm{Dec}(ct_f,sk)=f(m_1,\ldots,m_\ell)
$$

이다. 즉,

$$
\mathrm{Dec}\!\left(
\mathrm{Eval}\bigl(\mathrm{Enc}(m_1,pk),\ldots,
\mathrm{Enc}(m_\ell,pk),f,evk\bigr),sk
\right)=f(m_1,\ldots,m_\ell)
$$

가 성립해야 한다. 정확한 동형암호에서는 허용된 평문과 연산에 대해 이 관계가 압도적으로 높은 확률로 성립해야 한다. 수업에서 다루는 실수의 근사 계산에서는 작은 오차를 허용하여

$$
\mathrm{Dec}(ct_f,sk)\approx f(m_1,\ldots,m_\ell)
$$

로 이해한다.

암호화는 난수를 사용하므로 같은 평문을 암호화해도 서로 다른 암호문이 나올 수 있다. 따라서 동형성을 설명할 때는 암호문 자체의 동일성이 아니라, **연산한 암호문의 복호화 결과가 원하는 평문 연산 결과와 일치한다는 관계**를 써야 한다.

**기억할 흐름**

평문 연산을 암호문에서 수행 → 복호화하면 같은 결과 → 근사 동형암호에서는 작은 오차 허용.

3주차 강의자료 2–9쪽 · 필기 18–20쪽 · [4번 글 5절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#5-동형암호의-네-알고리즘) · [4번 글 6절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#6-정확성-어떤-결과가-나와야-하는가)

</details>

<details><summary>12. [정의] 공개키 암호의 IND-CPA 실험을 순서대로 쓰고 안전성 조건을 설명하라.</summary>

공개키암호 PKE는 키 생성, 암호화, 복호화 알고리즘으로 이루어진다.

$$
\mathcal E=(\mathrm{Gen},\mathrm{Enc},\mathrm{Dec}).
$$

IND-CPA 안전성이란 공격자가 공개키를 알고 자신이 선택한 평문들을 암호화할 수 있더라도, 주어진 암호문이 두 후보 평문 중 어느 것을 암호화한 것인지 유의미하게 구별할 수 없다는 성질이다.

도전자는 먼저 키 쌍 $(pk,sk)$를 생성하여 공개키 $pk$를 공격자에게 주고 비밀키 $sk$는 보관한다. 공격자는 길이가 같은 두 평문 $m_0,m_1$을 선택한다. 도전자는 균등한 임의의 비트 $b\in\{0,1\}$를 선택하고

$$
ct^*\leftarrow\mathrm{Enc}(m_b,pk)
$$

를 계산하여 공격자에게 준다. 공격자는 공개키와 도전 암호문을 보고 추측값 $b'$를 출력하며, $b'=b$이면 승리한다.

아무 정보가 없어도 무작위로 추측하면 성공 확률이 $1/2$이다. 따라서 모든 확률적 다항시간 공격자 $A$에 대해

$$
\Pr\!\left[\mathrm{PubK}^{CPA}_{A,\mathcal E}(\lambda)=1\right]
=\Pr[b'=b]
\le\frac12+\mathrm{negl}(\lambda)
$$

가 성립하면 PKE가 IND-CPA 안전하다고 한다. $\mathrm{negl}(\lambda)$는 보안 파라미터가 증가할 때 어떤 역다항식보다도 작아지는 무시 가능한 함수이다.

확률은 키 생성, 암호화, 도전 비트 선택과 공격자가 쓰는 난수 전체에 대해 잰다. 공개키로 같은 평문을 다시 암호화해도 다른 암호문이 나올 수 있다. 난수를 쓴다는 사실만으로 위 부등식까지 따라오지는 않는다.

**기억할 흐름**

공개키 → 공격자가 두 평문 선택 → 무작위 한쪽 암호화 → 어느 쪽인지 추측 → 성공 확률이 $1/2+\mathrm{negl}$ 이하.

3주차 강의자료 10–12쪽 · 필기 21–23쪽 · [4번 글 7절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#7-공개키-암호와-ind-cpa-실험) · [4번 글 8절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#8-ind-cpa-안전성의-정의)

</details>

<details><summary>13. [유도] 누구나 Eval을 실행할 수 있어도 IND-CPA와 모순되지 않는 이유를 보이라. 평가키는 어디에 포함되는가?</summary>

동형암호에서는 공격자도 공개된 $\mathrm{Eval}$을 실행하여 암호문에 연산할 수 있다. 그러나 암호문을 변형할 수 있다는 사실만으로 평문을 알아낼 수 있는 것은 아니다. IND-CPA가 제한하는 것은 두 후보 평문을 구별하는 능력이다.

공개된 $\mathrm{Eval}$을 이용하여 도전 암호문을 구별하는 공격자 $A$가 있다고 가정하자. 같은 공개키와 평가키를 받는 IND-CPA 실험에서 $B$는 이 공개정보를 $A$에게 주고, $A$가 선택한 두 평문을 도전자에게 전달하고, 받은 도전 암호문을 그대로 $A$에게 전달한다. $A$가 동형 연산을 수행하려고 하면 $B$도 공개된 다항시간 알고리즘 $\mathrm{Eval}$을 직접 실행하여 같은 계산을 수행한다. 마지막에는 $A$의 추측을 자신의 추측으로 출력한다.

이때 $A$가 보는 공개정보와 도전 암호문의 분포가 동일하다면

$$
\Pr[B\text{가 성공}]=\Pr[A\text{가 성공}]
$$

이다. 따라서 $A$가 유의미한 이점을 얻는다면 $B$도 PKE의 IND-CPA 게임에서 같은 이점을 얻어 안전성 가정에 모순된다. 공개정보로 실행할 수 있는 Eval은 공격자가 원래 할 수 있는 계산에 포함되므로, 공개 알고리즘 자체를 추가하는 것은 새로운 구별 능력을 주지 않는다.

**전제**

평가키 $evk$를 공개하는 방식이라면 그것까지 포함한 공개정보에 대한 안전성을 전제로 한다. 기존 PKE에 임의의 비밀키 관련 정보를 추가로 공개해도 항상 안전하다는 주장은 아니다.

**기억할 흐름**

Eval 공격자 가정 → PKE 공격자가 공개 Eval을 그대로 실행 → 같은 구별 성공률 → PKE 안전성과 모순.

3주차 강의자료 13쪽 · 필기 23쪽 · [4번 글 9절](/posts/ai-security-homomorphic-encryption-definitions-and-security/#9-공개-동형-연산이-있어도-ind-cpa를-쓰는-이유)

</details>

### 실수 인코딩과 기본 연산

<details><summary>14. [유도] 실수 계수 다항식을 인코딩하고 암호화한 뒤 복호화 식에 남는 오차를 모두 쓰라.</summary>

수업에서는 $N$을 $2$의 거듭제곱으로 잡고

$$
R_q=\mathbb Z_q[X]/(X^N+1)
$$

위에서 계산한다. 실수 계수를 가진 다항식 $m$은 정수 계수 환에 그대로 넣을 수 없으므로, 충분히 큰 스케일 $\Delta$를 곱하고 계수별로 반올림하여

$$
M=\lfloor\Delta m\rceil=\Delta m+\rho
$$

로 인코딩한다. $\rho$는 인코딩 오차이다. 스케일이 클수록 다시 스케일로 나눈 뒤의 오차는 작아지지만, 메시지와 잡음이 모듈러스 안에서 표현될 수 있도록 파라미터를 정해야 한다.

공개키는

$$
pk=(b_{\mathrm{pk}},a_{\mathrm{pk}}),\qquad
b_{\mathrm{pk}}=-a_{\mathrm{pk}}s+e_{\mathrm{pk}}\pmod q
$$

로 생성하므로 $b_{\mathrm{pk}}+a_{\mathrm{pk}}s=e_{\mathrm{pk}}$이다. 작은 다항식 $r,e_0,e_1$을 뽑아

$$
ct=(b,a)
=r(b_{\mathrm{pk}},a_{\mathrm{pk}})+(e_0,e_1)+(M,0)
$$

로 암호화한다. 따라서

$$
b=rb_{\mathrm{pk}}+e_0+M,\qquad
a=ra_{\mathrm{pk}}+e_1.
$$

복호화 관계를 전개하면

$$
\begin{aligned}
b+as
&=rb_{\mathrm{pk}}+e_0+M+(ra_{\mathrm{pk}}+e_1)s\\
&=r(b_{\mathrm{pk}}+a_{\mathrm{pk}}s)+e_0+e_1s+M\\
&=\Delta m+\rho+re_{\mathrm{pk}}+e_0+e_1s.
\end{aligned}
$$

모든 오차를 $e$로 묶으면

$$
b+as=\Delta m+e\pmod q.
$$

값과 잡음이 허용 범위에 있으면 적절한 대표값을 취하여

$$
\frac{b+as}{\Delta}=m+\frac e\Delta\approx m
$$

으로 복원한다. 이후의 동형 연산은 $b+as=\Delta m+e$라는 관계가 어떻게 변하는지 확인하는 과정이다.

**기억할 흐름**

스케일·반올림 → 공개키의 큰 항이 비밀키로 상쇄 → $\Delta m+$작은 오차 → 스케일로 나누어 복원.

3주차 강의자료 15–18쪽 · 필기 24–26쪽 · [5번 글 4절](/posts/ai-security-real-number-encoding-and-scale/#4-실수-다항식용-ring-lwe-키-생성) · [5번 글 5절](/posts/ai-security-real-number-encoding-and-scale/#5-암호화와-근사-복호화)

</details>

<details><summary>15. [비교] 동형 덧셈과 평문 곱셈을 정의하고 각 연산에서 성분 수와 스케일이 어떻게 되는지 설명하라.</summary>

두 암호문이 같은 스케일에서

$$
b_1+a_1s=\Delta m_1+e_1,\qquad
b_2+a_2s=\Delta m_2+e_2
$$

를 만족한다고 하자. 동형 덧셈은 대응 성분을 더하여

$$
ct_1\oplus ct_2=(b_1+b_2,a_1+a_2)
$$

로 정의한다. 복호화하면

$$
(b_1+b_2)+(a_1+a_2)s
=\Delta(m_1+m_2)+(e_1+e_2)
$$

가 된다. 따라서 원래 스케일로 나누면 평문 합을 근사적으로 얻는다. 암호문의 성분 수와 스케일은 유지되며 잡음이 더해진다.

평문 $p$를 $\bar p=\lfloor\Delta p\rceil$로 인코딩하였다면 평문 곱셈은

$$
\bar p\odot(b,a)=(\bar p b,\bar p a)
$$

로 정의한다. 복호화 관계는

$$
\bar p b+\bar p as
=\bar p(b+as)
=\bar p(\Delta m+e)
\approx\Delta^2pm
$$

이다. 따라서 두 성분과 $s$에 대한 일차식 형태는 유지되지만, 곱하는 평문도 스케일 $\Delta$로 인코딩했다면 결과의 스케일은 $\Delta^2$가 된다.

**기억할 흐름**

덧셈은 성분끼리 더하고 스케일 유지 / 평문 곱셈은 두 성분에 같은 평문을 곱하고 스케일도 곱해짐.

3주차 강의자료 19–20쪽 · 필기 27–28쪽 · [5번 글 7절](/posts/ai-security-real-number-encoding-and-scale/#7-동형-덧셈-스케일은-유지되고-오차는-더해진다) · [5번 글 8절](/posts/ai-security-real-number-encoding-and-scale/#8-동형-평문-곱셈-두-입력의-스케일을-곱한다)

</details>

### 곱셈과 키 전환

<details><summary>16. [유도] 두 암호문의 곱을 키와 평문 양쪽에서 각각 전개하라. 왜 두 가지 후처리가 필요한가?</summary>

두 암호문의 복호화 관계를 곱하면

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

이다. 원래는 $b+as$ 형태였지만 곱셈 후에는 $s^2$항이 생겨 세 성분 $(d_0,d_1,d_2)$이 필요하다. 그대로 곱셈을 반복하면 비밀키에 대한 차수와 암호문의 성분 수가 증가한다.

평문 쪽을 전개하면

$$
\begin{aligned}
(\Delta m_1+e_1)(\Delta m_2+e_2)
&=\Delta^2m_1m_2+\widetilde e,\\
\widetilde e
&=\Delta(m_1e_2+m_2e_1)+e_1e_2.
\end{aligned}
$$

따라서 $s^2$항을 $s$에 대한 일차식으로 바꾸어 암호문을 두 성분으로 되돌리는 재선형화가 필요하다. 이 과정에는 키 스위칭을 사용한다. 한편 스케일도 $\Delta^2$로 증가하므로, 이를 원래와 비슷한 크기로 낮추기 위해 Rescaling을 수행한다. 재선형화와 Rescaling은 각각 서로 다른 문제를 해결한다.

**기억할 흐름**

곱 전개 → 세 성분·$s^2$·스케일 $\Delta^2$ → 재선형화로 두 성분 → Rescaling으로 스케일 조정.

3주차 강의자료 21–23쪽 · 필기 28–30쪽 · [6번 글 2절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#2-암호문-두-개를-곱하면-세-성분이-필요하다) · [6번 글 3절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#3-relinearization-제곱-항을-두-성분으로-바꾸기)

</details>

<details><summary>17. [유도] 키 전환의 목표를 식으로 쓰고 보조 법을 쓰는 이유를 오차 항으로 설명하라.</summary>

키 스위칭의 목표는 비밀키 $s_1$에 대한 암호문 $(b,a)$를 동일한 평문을 담는 비밀키 $s_2$에 대한 암호문 $(b',a')$로 바꾸는 것이다. 즉,

$$
b'+a's_2=b+as_1+e_{\mathrm{KS}}\pmod q
$$

를 만족하도록 만든다. 여기서 $e_{\mathrm{KS}}$는 추가되는 작은 오차이다. $b$는 그대로 사용할 수 있으므로

$$
\beta+\alpha s_2=as_1+e_{\mathrm{KS}}
$$

인 쌍을 구하면 최종 암호문은

$$
ct'=(b+\beta,\alpha)
$$

이다. 여기서 두 번째 성분에 원래의 $a$를 다시 더하지 않는다.

먼저 $s_1$을 $s_2$ 아래에 암호화한 키를 생각할 수 있다. $b_0+a_0s_2=s_1+e_0$인 쌍에 $a$를 곱하면

$$
ab_0+aa_0s_2=as_1+ae_0
$$

가 된다. 그러나 암호문 성분 $a$는 작지 않으므로 잡음 $ae_0$가 커지는 문제가 있다.

이를 해결하기 위해 큰 보조 정수 $P$를 사용하여 확장된 환에서

$$
ksk=(b_k,a_k)\in R_{Pq}^2,\qquad
b_k+a_ks_2=Ps_1+e_k\pmod{Pq}
$$

인 키를 만든다. 구체적으로 작은 $e_k$에 대해

$$
b_k=-a_ks_2+Ps_1+e_k\pmod{Pq}
$$

로 생성한다. $a$의 계수에 대한 정수 대표값을 잡아 $R_{Pq}$에서 두 키 성분에 곱하고, 그 결과의 대표값을 $P$로 나눈 뒤 반올림한다.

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

반올림 오차 $e_{\mathrm{round}}$는 두 성분에서 발생한 오차와 비밀키가 곱해진 효과를 포함한다. 적절한 파라미터 아래에서 $P$를 이용해 잡음을 제어하고, 최종적으로

$$
(b+\beta)+\alpha s_2=b+as_1+e_{\mathrm{KS}}
$$

를 얻는다.

여기서 나누기와 반올림은 정수 대표값에 대한 연산이며, 모듈러 역원 $P^{-1}$을 곱하는 것으로 대체하면 안 된다. 키 생성 시 필요한 비밀키 정보로 키 스위칭 키를 미리 만들며, 평가자는 암호문과 공개된 키 스위칭 키로 변환한다.

**기억할 흐름**

$as_1$을 $s_2$ 아래의 쌍으로 바꿈 → 단순 곱은 잡음 폭증 → $Ps_1$을 큰 모듈러스에서 준비 → 곱하고 $P$로 나누기·반올림 → 작은 추가 오차로 키 변환.

3주차 강의자료 24–28쪽 · 필기 30–32쪽 · [6번 글 4절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#4-일반적인-키-전환의-목표) · [6번 글 5절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#5-단순한-평가키에는-잡음이-증폭되는-문제가-있다) · [6번 글 7절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#7-보조-법-pqpqpq를-사용하는-키-전환)

</details>

<details><summary>18. [흐름] 곱셈 키의 조건을 쓰고 세 성분을 두 성분으로 되돌리는 과정을 설명하라.</summary>

곱셈 결과 $d_0+d_1s+d_2s^2$의 $s^2$항을 처리하기 위해 키 스위칭의 출발 키를 $s^2$, 도착 키를 $s$로 둔다. 곱셈 키는

$$
mk=(b_{\mathrm{mul}},a_{\mathrm{mul}})\in R_{Pq}^2
$$

이며,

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

가 된다. 따라서 출력 암호문을

$$
ct_\times=(b_\times,a_\times)
=(d_0+\bar b,d_1+\bar a)
$$

로 정의한다. 그 정확성은

$$
\begin{aligned}
b_\times+a_\times s
&=(d_0+\bar b)+(d_1+\bar a)s\\
&=d_0+d_1s+d_2s^2+e_{\mathrm{KS}}\\
&=\Delta^2m_1m_2+\widetilde e+e_{\mathrm{KS}}
\end{aligned}
$$

에서 확인된다. 평문 곱을 보존하면서 암호문은 다시 두 성분이 되고 원래 비밀키 $s$로 복호화할 수 있다. 다만 스케일은 여전히 $\Delta^2$이므로 필요하면 이어서 Rescaling을 한다.

**기억할 흐름**

$d_0,d_1,d_2$ 계산 → 곱셈 키로 $d_2s^2$를 일차식으로 바꿈 → $(d_0+\bar b,d_1+\bar a)$ → 두 성분·스케일 $\Delta^2$.

3주차 강의자료 29쪽 · 필기 33쪽 · [6번 글 8절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#8-최종-동형-암호문-곱셈-알고리즘)

</details>

<details><summary>19. [유도] Rescaling 전후의 복호화 식을 비교하라. 법과 스케일, 반올림 오차는 어떻게 되는가?</summary>

곱셈과 재선형화가 끝난 암호문을 $(b,a)$, 평문 곱을 $m$이라고 하자. 전체 오차를 수업 표기처럼 $\Delta e$로 묶으면

$$
b+as=\Delta^2m+\Delta e\pmod q
$$

이다. 곱셈을 반복하면 스케일이 계속 증가하여 모듈러스 안에서 값을 표현하기 어려워진다. 또한 다른 암호문과 덧셈하려면 스케일을 맞출 필요가 있다. 따라서 암호문의 성분을 적절한 값으로 나누어 스케일을 낮춘다.

$$
q=dq',\qquad d\approx\Delta
$$

라고 하자. 계수별 나누기·반올림으로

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

로 두면 결과는

$$
b_{\mathrm{res}}+a_{\mathrm{res}}s
=\Delta'm+e_{\mathrm{res}}+e_{\mathrm{round}}
$$

이다. 최종 평문은 새로운 스케일 $\Delta'$로 나누어 복원한다. 비밀키는 $s$로 유지되며 모듈러스는 $q$에서 $q'=q/d$로 줄어든다. 오차도 함께 나누어지지만 스케일도 줄어들므로 상대적인 정밀도가 그만큼 자동 개선된다는 뜻은 아니며, 반올림 오차가 추가된다.

우변의 $b,a$는 Rescaling 이전 암호문 성분이고, 나누는 값은 키 스위칭의 $P$가 아니라 $d$이다.

**기억할 흐름**

곱셈 뒤 스케일 $\Delta^2$ → $d\approx\Delta$로 성분별 나누기·반올림 → 새 스케일 $\Delta^2/d$ → 모듈러스도 $q/d$로 감소.

3주차 강의자료 30–31쪽 · 필기 33쪽 · [6번 글 9절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#9-rescaling-법과-스케일을-함께-줄인다)

</details>

### 스케일 손계산

**20. [계산] 작은 오차와 큰 스케일**

실수 계수 $m=1.18$을 $M=\lfloor\Delta m\rceil$로 바꾼다. 법은 $96$이고 인코딩 이후에 더해지는 오차가 $+1$이다. $\Delta=8,32$일 때의 복원값을 구하고 $64$로 키웠을 때도 확인하라.

<details><summary>20번 풀이</summary>

첫 번째는 $8\cdot1.18=9.44$에서 $M=9$, 두 번째는 $32\cdot1.18=37.76$에서 $M=38$이다. 복호화 직전의 값은 각각 $10,39$다. 둘 다 $[-48,48)$에 들어온다.

$$
10/8=1.25,\qquad 39/32=1.21875.
$$

실제 값과의 차이는 각각 $0.07$, $0.03875$다. $\Delta=64$이면 반올림한 값이 $76$이고 오차를 더하면 $77$이다. 중심 대표원이 $77-96=-19$가 되어 $-19/64$로 읽힌다. 이 경우에는 반올림보다 표현 범위를 넘은 것이 문제다.

[5번 글 2절](/posts/ai-security-real-number-encoding-and-scale/#2-실수-계수-다항식을-정수-계수로-옮기기) · [5번 글 3절](/posts/ai-security-real-number-encoding-and-scale/#3-스케일은-정밀도와-표현-범위를-함께-바꾼다)

</details>

**21. [계산] 나누고 반올림하는 위치**

상수항만 남긴 예에서 재선형화 직후 $(b,a)=(53,19)$, $s=2$, $q=512$, 스케일은 $64$다. $d=8$로 rescaling하라. 전후 복원값의 차이를 반올림 오차로 설명하라.

<details><summary>21번 풀이</summary>

기존 복호화 값은 $53+19\cdot2=91$이다. 스케일이 $64$이므로 $91/64=1.421875$다. 두 성분의 반올림은 각각 $\lfloor53/8\rceil=7$, $\lfloor19/8\rceil=2$다.

새 법은 $64$, 새 스케일은 $8$이다. $(7,2)$를 같은 키로 읽으면 $(7+2\cdot2)/8=11/8=1.375$다. 차이는 $-3/64$다.

두 성분의 반올림 오차는 $3/8,-3/8$이다. 복호화 식에서는 두 번째 오차에 키가 곱해져 $3/8-2\cdot3/8=-3/8$이 남는다. 새 스케일 $8$로 나누면 앞의 차이와 일치한다.

[6번 글 9절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#9-rescaling-법과-스케일을-함께-줄인다) · [6번 글 10절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#10-검산-곱셈에서-rescaling까지-한-번-계산하기)

</details>

## 3. 인코딩과 회전

### 평가값과 복소수 슬롯

이 절에서 $N$은 2 이상의 2의 거듭제곱이고 모듈러스 다항식은 $X^N+1$이다.

<details><summary>22. [비교] 벡터를 계수에 넣을 때와 평가값에 넣을 때 다항식 곱의 의미를 비교하라.</summary>

벡터의 각 성분을 다항식의 계수에 그대로 넣는 방법을 계수 인코딩이라고 한다. 예를 들어 $(m_0,m_1)$을 $m_0+m_1X$에 넣으면 다항식 덧셈은 계수별 덧셈이므로 벡터의 성분별 덧셈과 일치한다. 그러나 곱셈에서는

$$
(m_0+m_1X)(u_0+u_1X)
=m_0u_0+(m_0u_1+m_1u_0)X+m_1u_1X^2
$$

가 되어 서로 다른 위치의 값이 섞인다. 따라서 다항식 곱을 원하는 성분별 곱 $(m_0u_0,m_1u_1)$로 바로 해석할 수 없다.

이를 해결하려면 계수가 아니라 정해진 점에서의 평가값에 데이터를 대응시킨다. 서로 다른 점 $t_0,\ldots,t_{N-1}$에 대해

$$
f(t_i)=m_i,\qquad g(t_i)=u_i
$$

가 되도록 차수 $N-1$ 이하의 다항식을 보간하면

$$
(f+g)(t_i)=m_i+u_i,\qquad
(fg)(t_i)=m_iu_i
$$

가 성립한다. 따라서 평가값을 슬롯으로 해석하면 덧셈과 곱셈이 모두 성분별 연산으로 대응된다.

다만 $fg$의 차수는 최대 $2N-2$로 증가하므로 고정된 크기의 다항식 표현으로 돌아와야 한다. 몫환에서 모듈러스 다항식으로 나머지를 취하되 슬롯 평가값이 변하지 않도록 해야 하며, 이것이 평가점을 모듈러스 다항식의 근으로 선택하는 이유로 이어진다.

**기억할 흐름**

계수에 넣으면 곱할 때 값이 섞임 → 평가값에 넣으면 곱도 성분별 → 나머지 연산 후에도 평가값이 유지되어야 함.

4주차 강의자료 2–4쪽 · 필기 34쪽 · [7번 글 1절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#1-계수에-데이터를-넣는-방법에서-평가값에-넣는-방법으로) · [7번 글 2절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#2-lagrange-interpolation-값들로부터-다항식을-정한다)

</details>

<details><summary>23. [유도] 몫환에서 모듈러스 다항식의 근을 평가점으로 골라야 하는 이유를 대표원으로 설명하라.</summary>

수업의 암호 연산은 $X^N+1$을 법으로 하는 몫환에서 수행된다. 몫환의 원소 $[f]$는 하나의 다항식 자체가 아니라

$$
p(X)=f(X)+(X^N+1)h(X)
$$

꼴의 모든 다항식을 포함하는 동치류이다. 따라서 $[f]$의 평가값으로 데이터를 표현하려면 대표원 $p$를 어떻게 선택해도 같은 값을 얻어야 한다.

평가점 $t$에서

$$
p(t)=f(t)+(t^N+1)h(t)
$$

이므로 모든 $h$에 대해 $p(t)=f(t)$가 성립하려면

$$
t^N+1=0
$$

이어야 한다. 즉, 평가점은 $X^N+1$의 근이어야 한다. 임의의 평가점을 선택하면 같은 동치류의 다른 대표원이 서로 다른 데이터를 나타낼 수 있어 인코딩이 잘 정의되지 않는다.

이러한 근을 $\zeta_i$라고 하고 평가 사상을

$$
\sigma([f])=(f(\zeta_0),\ldots,f(\zeta_{N-1}))
$$

로 정의하면, 모듈러스의 배수를 더해도 평가값은 바뀌지 않는다. 또한 다항식의 합과 곱은 평가값의 성분별 합과 곱에 대응한다. 특히 $fg$를 $X^N+1$로 나누어 차수를 줄여도 각 근에서의 값이 보존된다.

따라서 이 인코딩은 **수업에서 정한 몫환의 연산과 슬롯별 연산을 양립시키는 방법**이다. 다른 다항식을 이용한 인코딩이 언제나 불가능하다는 뜻은 아니다.

**기억할 흐름**

몫환은 동치류 → 대표원을 바꿔도 같은 데이터여야 함 → $(t^N+1)h(t)=0$ → 평가점은 $X^N+1$의 근.

4주차 강의자료 5–7쪽 · 필기 34–35쪽 · [7번 글 3절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#3-몫환의-원소를-평가하려면-대표값과-무관해야-한다)

</details>

<details><summary>24. [유도] 모듈러스 다항식의 복소근을 모두 구하고 독립적인 복소수 슬롯 수를 설명하라.</summary>

$X^N+1=0$이면 $X^N=-1$이므로 근은 단위원 위에 있다. $-1=e^{(2k+1)\pi i}$를 이용하면 서로 다른 $N$개의 근은

$$
\widetilde\zeta_k=e^{\pi i(2k+1)/N},\qquad k=0,\ldots,N-1
$$

이다. 이는 $2N$차 단위근 중 지수가 홀수인 근들이다. $N$이 $2$의 거듭제곱이면 이 홀수 지수들은 $2N$과 서로소이므로 각 근은 원시 $2N$차 단위근이다.

근은 켤레 쌍을 이루며

$$
\widetilde\zeta_{N-1-k}=\overline{\widetilde\zeta_k}
$$

이다. 한편 $f$가 실수 계수 다항식이면

$$
f(\overline\zeta)=\overline{f(\zeta)}
$$

이므로

$$
f(\widetilde\zeta_{N-1-k})
=\overline{f(\widetilde\zeta_k)}.
$$

따라서 $N$개 평가값을 모두 독립적으로 지정할 수 없다. 한 켤레 쌍에서 한쪽 값을 정하면 다른 쪽 값이 자동으로 결정되어 독립적인 복소수 데이터는 $N/2$개이다. 자연스러운 홀수 지수 순서에서는 전체 평가값을

$$
(z_0,\ldots,z_{N/2-1},
\overline{z_{N/2-1}},\ldots,\overline{z_0})
$$

로 채운 뒤 보간하면 실수 계수 다항식을 얻는다. 이는 실수 계수 $N$개가 제공하는 $N$개의 실수 자유도가 복소수 $N/2$개의 자유도와 일치한다는 뜻이기도 하다.

엄밀히 말하면 임의의 복소수 벡터에 대한 정확한 대응은 실수 계수 공간에서 설명한다. 실제 암호화에서는 유리수·정수 계수로 근사하고 스케일을 곱해 반올림하므로 인코딩 오차가 생긴다. 임의의 복소수 벡터가 유리수 계수 다항식으로 항상 정확하게 표현된다는 뜻은 아니다.

**기억할 흐름**

$N$개의 홀수 지수 단위근 → 켤레 쌍 → 실수 계수이면 평가값도 켤레 → 쌍마다 독립 데이터 하나 → $N/2$개 복소수 슬롯.

4주차 강의자료 8–14쪽 · 필기 35–36쪽 · [7번 글 4절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#4-복소수의-극형식과-단위근) · [7번 글 5절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#5-canonical-embedding은-근에서-값을-읽는-사상이다) · [7번 글 6절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#6-스케일과-반올림을-거쳐-실제-정수-다항식으로-만든다)

</details>

### 치환과 키 전환

<details><summary>25. [유도] X를 X의 5제곱으로 바꾸는 치환이 대표원의 선택과 무관함을 보이라.</summary>

몫환에서 치환이 잘 정의된다는 것은 같은 동치류의 두 대표원에 치환을 적용한 결과도 같은 동치류여야 한다는 뜻이다. $[p]=[f]$이면 어떤 $h$에 대해

$$
p(X)-f(X)=(X^N+1)h(X)
$$

이다. $X$에 $X^5$를 대입하면

$$
p(X^5)-f(X^5)=(X^{5N}+1)h(X^5).
$$

여기서

$$
X^{5N}+1
=(X^N+1)(X^{4N}-X^{3N}+X^{2N}-X^N+1)
$$

이므로 치환 후의 차이도 $X^N+1$의 배수이다. 따라서

$$
[p(X^5)]=[f(X^5)]
$$

가 성립하여 대표원의 선택과 무관하게 치환을 정의할 수 있다.

같은 논리로 양의 홀수 $u$에 대해 $(X^u)^N+1$은 $X^N+1$로 나누어지므로 $\tau_u:f(X)\mapsto f(X^u)$가 잘 정의된다. 특히 $N$이 $2$의 거듭제곱이면 홀수 $u$는 $2N$과 서로소이므로 근들을 순열로 재배열하며 역치환도 존재한다.

**기억할 흐름**

같은 동치류의 차이는 모듈러스 배수 → 치환 후 $X^{5N}+1$ 등장 → 이것도 $X^N+1$의 배수 → 같은 동치류 유지.

4주차 강의자료 15–16쪽 · 필기 36쪽 · [7번 글 8절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#8-다항식-치환은-슬롯-순서를-바꾸는-출발점이다)

</details>

<details><summary>26. [유도] 근을 어떤 순서로 배치해야 5제곱 치환이 왼쪽 한 칸 회전이 되는가?</summary>

치환 $g(X)=f(X^5)$에 대해 $g(\zeta)=f(\zeta^5)$이다. 따라서 슬롯을 어떤 근의 순서로 배치하는가에 따라 슬롯 재배열의 형태가 달라진다. 자연스러운 홀수 지수 순서를 그대로 쓰면 단순한 한 칸 회전으로 보이지 않으므로, $n=N/2$라 두고 근을

$$
\zeta_k=e^{\pi i5^k/N},\qquad k=0,\ldots,n-1
$$

순서로 선택한다. 지수는 $2N$을 법으로 계산한다. 수업에서 사용하는 성질은 $5^0,\ldots,5^{n-1}$가 서로 다르고

$$
5^n\equiv1\pmod{2N}
$$

이며, 나머지 근은 이 근들의 켤레로 채워진다는 것이다. 따라서 각 켤레 쌍의 한쪽을 $5$의 거듭제곱 순서로 배치할 수 있다.

$$
f(\zeta_k)=z_k
$$

가 되도록 인코딩하면

$$
g(\zeta_k)=f(\zeta_k^5)=f(\zeta_{k+1})=z_{k+1}
$$

가 되고 마지막 슬롯에서는

$$
g(\zeta_{n-1})
=f\!\left(e^{\pi i5^n/N}\right)
=f(\zeta_0)=z_0
$$

가 된다. 따라서

$$
(z_0,z_1,\ldots,z_{n-1})
\longmapsto(z_1,z_2,\ldots,z_{n-1},z_0).
$$

예를 들어 $N=8$이면 $2N=16$이고 $5$의 거듭제곱 지수는 $1,5,9,13$이다. 이 순서로 네 슬롯을 배치하면 지수에 $5$를 곱할 때 $1\to5\to9\to13\to1$이 되어 왼쪽 한 칸 회전이 된다. 일반적으로

$$
\tau_{5^r}:f(X)\mapsto f(X^{5^r})
$$

는 왼쪽 $r$칸 회전에 대응한다.

**기억할 흐름**

$g(\zeta)=f(\zeta^5)$ → 근을 $5^k$ 순서로 배치 → 다음 근의 값을 읽음 → 마지막은 첫 근으로 돌아감 → 왼쪽 순환 회전.

4주차 강의자료 17–20쪽 · 필기 37쪽 · [8번 글 2절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#2-5의-거듭제곱은-정확히-n2개의-근을-순환한다) · [8번 글 3절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#3-근을-이-순서로-읽으면-왼쪽-순환이동이-된다)

</details>

<details><summary>27. [유도] X 대신 그 곱셈 역원을 넣으면 각 슬롯에서 켤레를 얻는 이유를 보이라.</summary>

몫환에서는 $X^N=-1$이므로

$$
X\cdot(-X^{N-1})=1
$$

이다. 따라서 $X$의 역원은 $-X^{N-1}$이고, $f(X^{-1})$는 $f(-X^{N-1})$를 뜻하는 표기로 사용할 수 있다.

단위원 위의 근은 $|\zeta_k|=1$이므로

$$
\zeta_k^{-1}=\overline{\zeta_k}.
$$

따라서 실수 계수 다항식 $f$에 대해 $g(X)=f(X^{-1})$로 두면

$$
g(\zeta_k)
=f(\zeta_k^{-1})
=f(\overline{\zeta_k})
=\overline{f(\zeta_k)}
=\overline{z_k}.
$$

즉, 이 치환은 슬롯의 위치를 바꾸는 회전이 아니라 각 슬롯의 복소수 값을 켤레로 바꾸는 연산이다.

여기서 $\tau_{-1}$은 치환의 지수가 $-1$이라는 뜻이다. $\tau_5$의 역연산이라는 뜻은 아니며, 반대 방향 회전과 혼동하면 안 된다.

**기억할 흐름**

$X^{-1}=-X^{N-1}$ → 근의 역원은 켤레 → 실수 계수 다항식의 켤레 평가 → 슬롯별 켤레.

4주차 강의자료 21–22쪽 · 필기 38쪽 · [8번 글 4절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#4-x의-역원을-넣으면-슬롯별-켤레가-된다)

</details>

<details><summary>28. [흐름] 평문에서는 치환만 하면 됐다. 암호문에서는 회전 키와 켤레 키가 각각 왜 필요한가?</summary>

입력 암호문이 $b+as=\Delta m+e$를 만족한다고 하자. 왼쪽 $r$칸 회전을 위해 $u=5^r$로 두고 두 성분에 $X\mapsto X^u$를 적용하면

$$
b(X^u)+a(X^u)s(X^u)
=\Delta m(X^u)+e(X^u)
$$

가 된다. 평문에는 원하는 회전이 적용되지만 암호문을 복호화하는 키도 $s(X^u)$로 바뀐다. 따라서 원래 키 $s(X)$로 복호화하려면 키 스위칭이 필요하다.

회전 키는

$$
rk_r=(b_{\mathrm{rot},r},a_{\mathrm{rot},r})\in R_{Pq}^2
$$

이며,

$$
b_{\mathrm{rot},r}+a_{\mathrm{rot},r}s
=P\,s(X^u)+e_{\mathrm{rot},r}\pmod{Pq}
$$

를 만족한다. 이 키로

$$
(\bar b,\bar a)
=\mathrm{KS}_{s(X^u)\to s}\bigl(a(X^u)\bigr)
$$

를 계산하면 $\bar b+\bar a s=a(X^u)s(X^u)+e_{\mathrm{KS}}$이다. 최종 출력은

$$
\mathrm{Rot}(ct,r)=\bigl(b(X^u)+\bar b,\bar a\bigr)
$$

이고, 그 복호화 관계는

$$
b(X^u)+\bar b+\bar a s
=\Delta m(X^u)+e(X^u)+e_{\mathrm{KS}}
$$

이다. 따라서 원래 비밀키로 회전된 슬롯 벡터를 복원할 수 있다.

켤레도 같은 구조이다. 두 성분을 $X\mapsto X^{-1}$로 치환하면 복호화 키가 $s(X^{-1})$로 바뀐다. 따라서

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

로 출력한다. 그러면 원래 비밀키 $s$ 아래에서 슬롯별 켤레 값을 복원할 수 있다. 회전 키와 켤레 키는 모두 단일 다항식이 아니라 **두 다항식의 쌍**이다.

**기억할 흐름**

암호문 성분 치환 → 평문뿐 아니라 비밀키도 치환됨 → 치환된 키에서 원래 키로 스위칭 → 원래 키로 회전·켤레 결과 복호화.

4주차 강의자료 23–28쪽 · 필기 38–39쪽 · [8번 글 5절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#5-암호문-회전에는-바뀐-비밀키를-되돌리는-과정이-필요하다) · [8번 글 6절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#6-동형-켤레-연산도-같은-구조로-만든다)

</details>

### 근과 슬롯 손계산

**29. [계산] 보간에서 근 하나를 먼저 정해 보기**

$\mathbb R[X]/(X^2+1)$에서 $f(i)=3+2i$, $g(i)=1-i$다. $f(-i)$와 두 일차 대표원을 구하고 $fg$를 줄인 뒤 $i$에서 확인하라.

<details><summary>29번 풀이</summary>

실수 계수이므로 $f(-i)=3-2i$다. $a+bi=3+2i$에서 $a=3,b=2$이므로 $f(X)=3+2X$다. 마찬가지로 $g(X)=1-X$다.

$$
fg=3-X-2X^2\equiv5-X\pmod{X^2+1}.
$$

$i$에서 읽으면 $5-i$다. 슬롯에서 직접 곱해도 $(3+2i)(1-i)=5-i$다. 두 계수의 성분별 곱 $(3,-2)$와는 다른 결과다.

[7번 글 2절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#2-lagrange-interpolation-값들로부터-다항식을-정한다) · [7번 글 5절](/posts/ai-security-lagrange-interpolation-and-canonical-embedding/#5-canonical-embedding은-근에서-값을-읽는-사상이다)

</details>

**30. [계산] 슬롯의 이동 방향**

$N=8$에서 근의 지수를 $(1,5,9,13)$ 순으로 놓고 슬롯에 $(1+i,3-i,7i,-2)$를 담았다. $X\mapsto X^{25}$를 적용한 결과와 그 뒤 $X\mapsto X^{-1}$까지 적용한 결과를 쓰라.

<details><summary>30번 풀이</summary>

$5^2=25\equiv9\pmod{16}$이다. 각 지수 $1,5,9,13$에 $9$를 곱하고 $16$으로 줄이면 $9,13,1,5$가 된다. 그러므로 출력은 $(7i,-2,1+i,3-i)$다.

$X^{-1}$을 이어서 대입하면 각 값의 켤레를 취하므로 $(-7i,-2,1-i,3+i)$가 된다. 두 번째 연산에서는 순서가 그대로다.

[8번 글 2절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#2-5의-거듭제곱은-정확히-n2개의-근을-순환한다) · [8번 글 3절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#3-근을-이-순서로-읽으면-왼쪽-순환이동이-된다) · [8번 글 4절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#4-x의-역원을-넣으면-슬롯별-켤레가-된다)

</details>

## 4. 행렬 연산과 합성곱

### CKKS와 순환 대각선

회전은 왼쪽을 양의 방향으로 잡고 인덱스는 0부터 센다. 벡터와 행렬 식에서는 복호화한 슬롯의 값을 기준으로 쓰고 근사 오차를 생략한다.

<details><summary>31. [비교] CKKS의 주요 매개변수와 기본 연산을 쓰고 회전 횟수를 줄이려는 이유를 설명하라.</summary>

CKKS는 복소수 벡터를 인코딩하고 암호화하여 근사 연산을 수행하는 동형암호이다. 다항식 모듈러스 차수 $N$을 정하면 복소수 슬롯은 $N/2$개이다. 스케일 $\Delta$는 실수를 정수 계수로 표현할 때 사용하며, 잡음 분포 $\chi$는 암호문과 키 생성에 필요한 작은 다항식을 뽑는 데 사용한다.

곱셈 후 Rescaling으로 모듈러스가 줄어들기 때문에 처음부터

$$
Q_L=q_0q_1\cdots q_L,\qquad q_i\approx\Delta\quad(i\ge1)
$$

인 모듈러스 체인을 준비한다. 현재 모듈러스가 $Q_\ell=q_0\cdots q_\ell$이면 $q_\ell$로 Rescaling하여 $Q_{\ell-1}$로 내려갈 수 있다. 이에 따라 연속 곱셈에 사용할 수 있는 레벨이 줄어든다. 특수 모듈러스 $P$는 키 스위칭 중 모듈러스를 일시적으로 확장하는 역할을 하며, 체인의 한 인수를 나누어 레벨을 내리는 것과 구분한다.

기본 연산은 덧셈, 평문 곱셈, 암호문 곱셈, 회전, 켤레이다. 덧셈은 슬롯별 합, 두 종류의 곱셈은 슬롯별 곱, 회전은 슬롯 위치의 순환 이동, 켤레는 슬롯별 복소켤레에 대응한다. 암호문 곱셈의 재선형화, 회전과 켤레에는 키 스위칭이 포함된다.

수업의 비용 비교는 대략

$$
\mathrm{Add}\approx\mathrm{PMult}
\ll\mathrm{CMult}\approx\mathrm{Rot}\approx\mathrm{Conj}
$$

이다. 특히 평문 행렬과 암호문 벡터의 곱에서는 덧셈·평문 곱셈·회전을 사용하므로, 비싼 회전 횟수를 줄이는 것이 중요한 최적화 목표이다. 이는 자료에서 사용하는 상대적인 비용 비교이며 모든 구현에서 정확히 같은 시간이 든다는 뜻은 아니다.

**기억할 흐름**

$N/2$개 슬롯 → 스케일·모듈러스 체인 → 곱셈 뒤 레벨 감소 → 키 스위칭을 포함한 연산이 비쌈 → 회전 횟수 최적화.

5주차 강의자료 2–7쪽 · 필기 39–40쪽 · [9번 글 1절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#1-ckks-매개변수와-인코딩을-다시-정리한다) · [9번 글 3절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#3-사용할-기본-연산과-비용)

</details>

<details><summary>32. [유도] 공개 행렬과 암호화한 벡터의 곱을 순환 대각선의 합으로 쓰고 한 슬롯에서 확인하라.</summary>

$A\in\mathbb R^{n\times n}$과 $\mathbf x\in\mathbb R^n$에 대해 $\mathbf y=A\mathbf x$를 계산하고자 한다. 행렬 $A$는 공개된 모델 가중치이고, 벡터 $\mathbf x$는 슬롯에 인코딩하여 암호화했다고 하자. 여기서는 $n=N/2$인 경우를 생각한다.

성분별 곱셈은 같은 슬롯끼리만 곱하므로, 각 출력 슬롯 $j$에 필요한 $x_{j+i}$를 회전으로 가져오고 그에 맞는 행렬 계수를 곱한다. 행렬의 $i$번째 순환 대각선 벡터를

$$
(\mathbf a_i)_j=A_{j,(j+i)\bmod n}
$$

로 정의하고 $\mathbf x^{(i)}=\mathrm{Rot}(\mathbf x,i)$라고 하면

$$
\mathbf y=\sum_{i=0}^{n-1}\mathbf a_i\odot\mathbf x^{(i)}
$$

이다. 실제로 $j$번째 성분은

$$
\sum_{i=0}^{n-1}
A_{j,(j+i)\bmod n}\,x_{(j+i)\bmod n}
=\sum_{t=0}^{n-1}A_{j,t}x_t
=y_j
$$

가 된다. $i$가 전체 범위를 돌면 $(j+i)\bmod n$도 모든 열을 한 번씩 방문하므로 행렬–벡터 곱의 각 행에 대한 내적이 계산된다.

$\mathbf a_i$를 인코딩한 평문을 $p_i$, 입력 암호문을 $ct=\mathrm{Enc}(\mathbf x)$라고 하면

$$
ct_{\mathrm{out}}
=\sum_{i=0}^{n-1}p_i\odot\mathrm{Rot}(ct,i)
$$

로 구현한다. 따라서 암호문을 $0,1,\ldots,n-1$칸 회전한 결과에 서로 다른 대각선 평문을 곱한 뒤 합한다. 회전 $0$은 계산할 필요가 없으므로 기본 방식의 회전 횟수는 $n-1$회이고, 평문 곱셈은 $n$회이다.

**기억할 흐름**

행렬을 순환 대각선으로 분해 → 입력을 대각선 번호만큼 회전 → 같은 슬롯에서 곱 → 모든 대각선의 결과를 합.

5주차 강의자료 6–12쪽 · 필기 40–41쪽 · [9번 글 5절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#5-행렬벡터곱을-순환-대각선으로-분해한다) · [9번 글 7절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#7-대각선-분해를-암호문-연산으로-옮긴다)

</details>

<details><summary>33. [유도] BSGS에서 재사용하는 값은 무엇인가? 평문을 미리 회전하는 방향과 전체 회전 수를 유도하라.</summary>

기본 식은

$$
\sum_{i=0}^{n-1}p_i\odot\mathrm{Rot}(ct,i)
$$

이며 서로 다른 큰 회전을 모두 계산하면 $n-1$회가 필요하다. BSGS는 회전 인덱스를 작은 회전과 블록 단위 회전으로 분해하여 작은 회전 결과를 재사용한다.

$n=bg$라 하고 $i=kb+j$로 쓰면 $0\le j<b$, $0\le k<g$이다. 먼저

$$
ct_j=\mathrm{Rot}(ct,j),\qquad j=0,\ldots,b-1
$$

를 계산하여 저장한다. 이것이 baby step이다. 다음으로 $k$번째 블록에서 사용할 평문을 미리 오른쪽 $kb$칸 회전하여

$$
\widetilde p_{kb+j}=\mathrm{Rot}(p_{kb+j},-kb)
$$

로 준비한다. 평문은 공개되어 있으므로 이 재배열은 암호문 회전을 요구하지 않는다. 블록 내부의 합을

$$
T_k=\sum_{j=0}^{b-1}\widetilde p_{kb+j}\odot ct_j
$$

로 계산하고, 블록 전체를 왼쪽 $kb$칸 회전한다. 이것이 giant step이다. 회전은 성분별 곱에 대해 함께 분배되므로

$$
\begin{aligned}
\mathrm{Rot}(T_k,kb)
&=\sum_{j=0}^{b-1}
\mathrm{Rot}(\widetilde p_{kb+j},kb)
\odot\mathrm{Rot}(ct,j+kb)\\
&=\sum_{j=0}^{b-1}p_{kb+j}\odot\mathrm{Rot}(ct,kb+j).
\end{aligned}
$$

따라서 전체 결과는

$$
ct_{\mathrm{out}}
=\sum_{k=0}^{g-1}
\mathrm{Rot}\!\left(
\sum_{j=0}^{b-1}\widetilde p_{kb+j}\odot\mathrm{Rot}(ct,j),kb
\right)
$$

이다. 평문을 미리 반대로 회전하는 이유는 마지막 giant step에서 평문 위치까지 함께 움직이는 효과를 상쇄하기 위해서이다.

회전 횟수는 baby step의 $b-1$회와 giant step의 $g-1$회를 합하여

$$
(b-1)+(g-1)=b+\frac nb-2
$$

이다. $b\approx\sqrt n$로 선택하면 약 $2\sqrt n-2$회, 즉 $O(\sqrt n)$회의 회전으로 줄어든다. 평문 곱셈 수까지 $O(\sqrt n)$으로 줄었다는 뜻은 아니며, 재사용으로 줄인 것은 비싼 암호문 회전이다.

강의자료의 $n=256$, $b=g=16$ 예에서는 $255$회에서 $15+15=30$회로 줄어든다. 개인 필기의 $n=16$, $b=g=4$ 예에서는 $15$회에서 $3+3=6$회로 줄어든다. 두 예의 블록 크기를 섞으면 안 된다. $b=4$일 때 블록 내부 회전은 항상 $0,1,2,3$이고, 외부 회전이 $0,4,8,12$이다.

**기억할 흐름**

$i=kb+j$ → 작은 회전 $j$를 저장·재사용 → 평문을 $-kb$로 준비 → 블록 내부 합 → 블록마다 한 번 $kb$ 회전 → 약 $2\sqrt n$회.

5주차 강의자료 13–15쪽 · 필기 41–42쪽 · [9번 글 8절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#8-bsgs는-작은-회전을-재사용한다) · [9번 글 10절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#10-회전-횟수는-얼마나-줄어드는가)

</details>

### 합성곱과 두 암호화 행렬의 곱

<details><summary>34. [흐름] 이미지의 동형 합성곱을 회전과 마스크로 나타내고 입력 채널이 여러 개일 때까지 설명하라.</summary>

합성곱의 각 출력 위치는 주변 입력값과 커널 가중치를 곱하여 더한 값이다. CKKS에서는 이미지의 각 채널을 행 우선 순서로 펼쳐 슬롯에 넣고, 회전으로 주변 입력값을 같은 출력 슬롯에 모은 뒤 평문 커널을 곱하여 합한다.

먼저 한 채널의 $H\times W$ 이미지와 $3\times3$ 커널을 생각하자. 픽셀 $(i,j)$를 슬롯 $iW+j$에 저장한다. 출력 $(i,j)$에 입력 $(i+u,j+v)$가 필요하면, 왼쪽 회전량을

$$
\delta=uW+v,\qquad u,v\in\{-1,0,1\}
$$

로 잡으면 된다. 예를 들어 $W=32$일 때 필요한 이동량은

$$
-33,-32,-31,-1,0,1,31,32,33
$$

이다. 이 회전은 각 출력 슬롯에 대응하는 이웃 픽셀을 가져온다.

그러나 슬롯 회전은 순환 연산이므로 이미지 밖의 값이 반대편에서 들어오거나 한 행의 끝에서 다음 행으로 넘어오는 값이 섞일 수 있다. 이를 제거하기 위해 커널 계수를 반복하되, 유효하지 않은 위치의 계수는 $0$으로 만든 평문 마스크를 사용한다.

커널 가중치를 $k_{u,v}$라 하고, 평문 벡터 $K_{u,v}$의 이미지 위치 $(i,j)$ 성분을

$$
(K_{u,v})_{iW+j}=
\begin{cases}
k_{u,v},&0\le i+u<H,\ 0\le j+v<W,\\
0,&\text{그 밖의 경우}
\end{cases}
$$

로 둔다. 이미지 밖의 추가 슬롯도 $0$으로 마스킹한다. 그러면 출력은

$$
ct_{\mathrm{out}}
=\sum_{u=-1}^{1}\sum_{v=-1}^{1}
K_{u,v}\odot\mathrm{Rot}(ct,uW+v)
$$

로 계산할 수 있다. 각 슬롯에는 해당 위치의 이웃 픽셀과 커널 계수의 곱이 모여 더해지고, 경계를 넘어온 불필요한 값은 마스크로 제거된다. 이 식은 강의자료 그림처럼 중심을 기준으로 한 stride 1, 경계의 zero padding을 설명한다.

입력 채널이 여러 개이면 출력 채널 하나에 대해 각 입력 채널의 합성곱 결과를 더한다. 입력 채널 $c$의 암호문을 $ct_c$, 출력 채널 $o$에 대한 커널·마스크를 $K_{o,c,u,v}$라 하면

$$
ct_{\mathrm{out},o}
=\sum_c\sum_{u=-1}^{1}\sum_{v=-1}^{1}
K_{o,c,u,v}\odot\mathrm{Rot}(ct_c,uW+v).
$$

즉, 3차원 입력과 하나의 3차원 필터의 연산은 채널별 2차원 합성곱의 합이며, 여러 필터를 사용하면 여러 출력 채널을 얻는다. 같은 입력 채널의 회전 결과는 서로 다른 출력 필터에서도 재사용할 수 있다.

**기억할 흐름**

이미지를 1차원 슬롯에 배치 → 이웃 위치를 회전으로 정렬 → 커널 계수·경계 마스크 곱 → 위치별 합 → 입력 채널별 합 → 필터마다 출력 채널 생성.

5주차 강의자료 16–24쪽 · 필기 42–43쪽 · [10번 글 3절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#3-이미지의-이웃을-슬롯-회전으로-가져온다) · [10번 글 4절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#4-수정된-커널-벡터는-경계-마스크다) · [10번 글 7절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#7-입력-채널을-더하고-출력-채널을-늘린다)

</details>

<details><summary>35. [유도] 두 행렬이 모두 암호화되어 있다. 네 가지 순열로 행렬곱을 표현하고 회전과 마스크로 구현하라.</summary>

두 $d\times d$ 행렬 $A,B$가 모두 암호화되어 있다고 하자. 슬롯별 곱셈을 하면 $A_{i,j}B_{i,j}$만 얻지만, 원하는 행렬곱의 성분은

$$
(AB)_{i,j}=\sum_{t=0}^{d-1}A_{i,t}B_{t,j}
$$

이다. 따라서 각 슬롯에 곱해야 하는 행과 열의 성분을 차례로 가져오도록 데이터를 재배열한다. 아래 행렬 인덱스는 모두 $d$를 법으로 계산한다.

먼저 행마다 서로 다르게 왼쪽 이동하는 $\sigma$와 열마다 서로 다르게 위로 이동하는 $\tau$를 정의한다.

$$
\sigma(A)_{i,j}=A_{i,i+j},\qquad
\tau(B)_{i,j}=B_{i+j,j}.
$$

즉, $A$의 $i$번째 행을 왼쪽 $i$칸, $B$의 $j$번째 열을 위로 $j$칸 이동한다. 다음으로 모든 행을 왼쪽 한 칸 이동하는 $\phi$와 모든 열을 위로 한 칸 이동하는 $\psi$를 정의한다.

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

따라서 이 두 행렬을 성분별로 곱하고 $k$에 대해 합하면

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

즉, 행렬곱은

$$
AB=\sum_{k=0}^{d-1}
(\phi^k\circ\sigma(A))\odot(\psi^k\circ\tau(B))
$$

로 표현된다. 암호문에서는 각 항의 성분별 곱을 암호문 곱셈으로 수행하고 합한다. 곱셈 결과에는 재선형화와 스케일 관리가 필요하다. 합의 상한은 $d-1$이며 각 항에는 같은 $k$에 대한 변환이 들어간다.

이 변환들을 실제 슬롯 회전으로 구현하려면 행 경계의 처리가 필요하다. 설명을 위해 한 회전 주기가 행 우선으로 펼친 $d^2$개 슬롯에 대응하도록 배치했다고 하자. 모든 행을 왼쪽 한 칸 이동하는 $\phi$는 전체 벡터를 한 칸 회전하는 것만으로는 구현되지 않는다. 각 행의 마지막 위치가 다음 행의 첫 위치를 읽기 때문이다. 따라서 마지막 열 이외의 위치를 선택하는 마스크 $U_0$와 마지막 열만 선택하는 $U_1$을 이용하여

$$
\mathrm{Hom}\phi(ct_A)
=U_0\odot\mathrm{Rot}(ct_A,1)
+U_1\odot\mathrm{Rot}(ct_A,-(d-1))
$$

로 구현한다. 반면 모든 열을 위로 한 칸 이동하는 $\psi$는 한 행 길이만큼 회전하면 되므로

$$
\mathrm{Hom}\psi(ct_B)=\mathrm{Rot}(ct_B,d)
$$

이다.

초기 재배열 $\sigma$도 각 행에 필요한 회전을 마스크로 선택하여

$$
\mathrm{Hom}\sigma(ct_A)
=\sum_{k=-(d-1)}^{d-1}R_k\odot\mathrm{Rot}(ct_A,k)
$$

로 구현한다. $k\ge0$인 $R_k$는 $k$번째 행의 열 $0,\ldots,d-1-k$만 선택하고, $h>0$인 $R_{-h}$는 $d-h$번째 행의 열 $h,\ldots,d-1$만 선택한다. 이는 행 내부에서 감기는 부분을 서로 다른 전체 회전으로 가져오는 것이다.

초기 재배열 $\tau$는 $k$번째 열만 선택하는 마스크 $C_k$를 이용하여

$$
\mathrm{Hom}\tau(ct_B)
=\sum_{k=0}^{d-1}C_k\odot\mathrm{Rot}(ct_B,kd)
$$

로 구현한다. 해당 열에 필요한 위쪽 $k$칸 이동은 펼친 벡터의 $kd$칸 회전이다.

전체 알고리즘에서는 먼저 $\sigma(A)$와 $\tau(B)$를 만든다. 그 뒤 두 행렬에 각각 $\phi,\psi$를 반복 적용하면서 $k=0,\ldots,d-1$의 성분별 암호문 곱을 계산하고 합한다. 수업에서는 초기 변환을 BSGS로 최적화하고, 이후 $d-1$번씩 필요한 $\phi,\psi$의 회전을 합하여 전체 회전 수를 대략

$$
(2+2\sqrt2)\sqrt d+3d=O(d)
$$

로 설명한다. 이는 행렬–벡터 곱의 $O(\sqrt n)$ 회전 결과와 다른 계산이므로 구분해야 한다.

**기억할 흐름**

행마다·열마다 사전 정렬 → 두 행렬을 같은 횟수만큼 행·열 이동 → 같은 슬롯에서 $A_{i,t}B_{t,j}$ 생성 → $d$개 항의 합 → 행렬곱.

5주차 강의자료 25–35쪽 · 필기 44–45쪽 · [11번 글 4절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#4-네-연산으로-행렬곱-항등식을-쓴다) · [11번 글 6절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#6-σ와-τ를-평문-마스크슬롯-회전으로-구현한다) · [11번 글 7절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#7-φ는-두-회전-ψ는-한-회전이다)

</details>

### 출력 한 칸부터 계산하기

**36. [계산] 순환 대각선과 직접 곱 비교**

네 슬롯에 $\mathbf x=(2,1,-1,3)$을 넣었다. 다음 행렬에 대해 대각선 네 개와 회전한 벡터를 쓰고 $A\mathbf x$를 계산하라.

$$
A=\begin{pmatrix}
1&2&0&1\\
0&3&1&2\\
1&0&2&4\\
5&0&2&1
\end{pmatrix}.
$$

<details><summary>36번 풀이</summary>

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

**37. [계산] BSGS에서 한 항의 위치 추적**

$n=64$, $b=g=8$로 놓는다. 대각선 번호 $23$이 출력 슬롯 $5$에 더하는 항을 큰 회전 직전과 직후로 나누어 설명하고 전체 회전 수를 구하라. 슬롯과 대각선은 0부터 센다.

<details><summary>37번 풀이</summary>

$23=2\cdot8+7$이므로 작은 회전은 $7$, 큰 회전은 $16$이다. 미리 $\mathrm{Rot}(p_{23},-16)$을 만들어 둔다. 마지막에 슬롯 5로 올 값은 묶음 안의 슬롯 $5+16=21$에 있다.

그 자리에서 평문은 $(p_{23})_{21-16}=(p_{23})_5$이고 입력은 $x_{21+7}=x_{28}$이다. 최종 곱은 $(p_{23})_5x_{28}$이다. 평문을 미리 돌리지 않았다면 $(p_{23})_{21}$이 곱해진다.

전체 작은 회전은 $1$부터 $7$까지 7번, 큰 회전은 $8,16,\ldots,56$으로 7번이다. 기본 방식의 63번이 14번으로 줄어든다.

[9번 글 8절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#8-bsgs는-작은-회전을-재사용한다) · [9번 글 10절](/posts/ai-security-ckks-matrix-vector-multiplication-and-bsgs/#10-회전-횟수는-얼마나-줄어드는가)

</details>

**38. [계산] 행 경계를 넘은 값 지우기**

두 행을 $(1,2,3,4)$와 $(5,6,7,8)$로 둔다. 여덟 슬롯에 행 우선으로 넣고 각 위치에서 자기 값에 오른쪽 이웃의 두 배를 더하라. 경계 바깥은 0이다. 회전 벡터, 가중치를 포함한 마스크, 출력을 쓰라.

<details><summary>38번 풀이</summary>

한 칸 왼쪽으로 돌리면 $(2,3,4,5,6,7,8,1)$이다. 슬롯 3과 7에서는 오른쪽 이웃이 없으므로 평문은 $(2,2,2,0,2,2,2,0)$이다. 곱은 $(4,6,8,0,12,14,16,0)$이 된다.

원래 입력을 더하면 $(5,8,11,4,17,20,23,8)$이다. 마스크가 없었다면 첫 행 끝에서 $4+2\cdot5=14$를 얻게 된다. 다음 행 첫 값을 오른쪽 이웃으로 잘못 읽은 것이다.

[10번 글 3절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#3-이미지의-이웃을-슬롯-회전으로-가져온다) · [10번 글 4절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#4-수정된-커널-벡터는-경계-마스크다)

</details>

**39. [계산] 두 행렬에서 한 칸으로 모이는 항**

$A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$, $B=\begin{pmatrix}5&6\\7&8\end{pmatrix}$이다. 행과 열을 0부터 센다. $\sigma,\tau$로 정렬한 뒤 $(1,0)$에서 두 번에 걸쳐 곱하는 값을 구하고 전체 행렬로 검산하라.

<details><summary>39번 풀이</summary>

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

<details><summary>40. [정의] 언어가 NP에 속하는 조건을 쓰고 완전성과 건전성에 들어가는 양화사를 구분하라.</summary>

계산 문제를 언어로 표현한다는 것은 정답이 yes인 입력들의 집합 $\mathcal L\subseteq\{0,1\}^*$을 정하고, 주어진 입력 $x$가 $\mathcal L$에 속하는지 묻는 것이다. NP 언어는 참인 입력에 대해 다항 길이의 witness가 존재하며, 검증자가 그 witness를 받아 다항시간에 주장을 확인할 수 있는 언어이다.

즉, 어떤 다항식 $p$와 결정적 다항시간 검증자 $V$가 존재하여 모든 $x$에 대해

$$
x\in\mathcal L
\iff
\exists w:\ |w|\le p(|x|)\ \land\ V(x,w)=1
$$

을 만족하면 $\mathcal L$은 NP 언어이다. 길이 제한을 넘는 증거는 $V$가 거부하도록 둔다. $x$는 증명하려는 공개된 문제나 주장이고, $w$는 그 주장이 참임을 확인하는 데 사용하는 증거이다. 증명자가 witness를 찾는 데 많은 계산이 필요할 수 있어도 검증 자체는 효율적이어야 한다. NP라는 정의가 모든 입력에서 해를 찾기 어렵다는 뜻은 아니다.

완전성은 참인 주장에 대해 검증을 통과하는 짧은 witness가 존재한다는 성질이다.

$$
x\in\mathcal L
\Longrightarrow
\exists w:\ |w|\le p(|x|),\ V(x,w)=1.
$$

참인 입력이라고 임의의 witness가 모두 통과한다는 뜻은 아니다. 건전성은 거짓인 주장에 대해서는 어떤 witness를 제출해도 검증을 통과하지 못한다는 성질이다.

$$
x\notin\mathcal L
\Longrightarrow
\forall w,\ V(x,w)=0.
$$

예를 들어 제곱잉여 언어를

$$
\mathcal L_{QR}
=\{(N,y):N\ge2,\ y\in\mathbb Z_N^*,\ \exists x\in\mathbb Z_N^*,\ x^2\equiv y\pmod N\}
$$

로 정의하면 공개 입력은 $(N,y)$이고 witness는 제곱근 $x$이다. 검증자는 $x\in\mathbb Z_N^*$인지와 $x^2\equiv y\pmod N$인지 확인한다. 입력 $(15,4)$에는 witness $2$가 존재하지만, $(15,2)$에는 해당 제곱근이 없으므로 어떤 witness로도 검증을 통과할 수 없다. 여기서 문제 입력을 나타내는 일반 기호 $x$와 제곱근을 나타내는 기호 $x$는 문맥상 서로 다른 역할이므로 구분한다.

**기억할 흐름**

yes 입력들의 집합이 언어 → 참인 입력에는 짧은 witness 존재 → 다항시간 검증 → 참이면 통과할 증거가 있고 거짓이면 없음.

6주차 강의자료 2–10쪽 · 필기 47–49쪽 · [13번 글 7절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#7-계산-문제를-언어의-원소인지-묻는-문제로-쓴다) · [13번 글 8절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#8-np-증명의-완전성과-건전성)

</details>

<details><summary>41. [비교] 일반적인 NP 증명에서 witness를 보냈을 때 검증자가 알게 되는 정보와 영지식 증명의 목표를 비교하라.</summary>

일반적인 NP 증명에서는 증명자가 witness를 검증자에게 보내고 검증자가 이를 확인한다. 이 방식은 주장의 참임을 확인하게 하지만, 주장을 확인하는 데 사용한 비밀 정보까지 드러낼 수 있다. 예를 들어 $y$가 제곱잉여라는 주장을 증명하기 위해 제곱근 $x$를 보내면 검증자는 $x^2\equiv y\pmod N$을 확인할 수 있지만 제곱근 자체도 알게 된다. 두 그래프가 동형임을 보이려고 동형사상인 순열 $\pi$를 보내는 경우에도 특정한 동형사상이 공개된다.

영지식증명은 증명자가 비밀 witness를 직접 공개하지 않으면서 검증자가 주장이 참임을 확신하게 하는 증명이다. 검증자는 주장이 참이라는 사실을 알게 되지만, 그 사실을 넘어 witness 등 비밀에 관한 추가 정보를 얻어서는 안 된다. 따라서 ‘아무것도 알 수 없다’는 표현보다는 ‘주장의 참임을 확인하는 것 이외의 추가 비밀 정보가 드러나지 않는다’고 설명하는 것이 정확하다.

참인 주장과 정당한 증명자는 검증을 통과해야 한다는 완전성, 거짓인 주장을 속여 통과시키기 어려워야 한다는 건전성, 검증 과정이 witness에 대한 추가 정보를 누설하지 않아야 한다는 영지식성을 구분한다. 주장을 납득시키는 것과 증거 자체를 공개하는 것을 분리하는 것이 핵심이다.

**기억할 흐름**

witness를 보내면 검증은 쉽지만 비밀 노출 → 비밀을 보내지 않고 참임을 납득시킴 → 완전성·건전성과 영지식성을 각각 구분.

6주차 강의자료 6–12쪽 · 필기 48–50쪽 · [13번 글 5절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#5-제곱잉여-존재하는-제곱근을-직접-보내기) · [13번 글 9절](/posts/ai-security-np-proofs-witnesses-and-zero-knowledge/#9-이-조건만으로-witness가-숨겨지지는-않는다)

</details>

### 색 구별과 제곱잉여 프로토콜

<details><summary>42. [흐름] 색 구별 예에서 상호작용과 무작위성이 어떤 역할을 하는지 설명하라.</summary>

대화형 증명에서는 증명자가 고정된 witness를 한 번 전달하는 대신 검증자와 메시지를 주고받는다. 검증자는 확률적 다항시간 알고리즘이며, 자신의 난수에 따라 질문하고 응답을 확인한 뒤 accept 또는 reject를 출력한다. 일반적인 증명 모델에서는 증명자의 계산 능력을 제한하지 않을 수 있다. 이는 증명자의 실제 구현이 무한한 계산을 해야 한다는 뜻이 아니라, 검증자가 어떤 상대에게도 거짓 주장을 쉽게 받아들이지 않도록 모델링하는 것이다.

색을 구분하지 못하는 검증자에게 두 색이 다르다는 것을 증명하는 예를 생각하자. 검증자는 증명자가 보지 못하는 동안 동전을 던져 페이지를 뒤집거나 그대로 두고, 결과를 보여 주며 뒤집었는지 묻는다. 두 색이 실제로 다르고 증명자가 구분할 수 있다면 증명자는 변화 여부를 항상 맞힐 수 있다. 이것이 완전성이다.

반대로 두 색이 실제로 같다면 증명자가 보는 모습은 뒤집었는지와 무관하다. 따라서 검증자의 무작위 선택을 예측할 정보가 없어 한 라운드의 성공 확률은 최대 $1/2$이다. 이것이 이 예에서의 건전성 보장이다. 검증자의 질문을 미리 알 수 있다면 한쪽 경우만 준비해도 되므로, 무작위성은 질문을 예측할 수 없게 한다. 상호작용은 검증자가 자신의 선택에 따라 실제로 질문하고 응답을 검사할 수 있게 한다.

매번 새로운 무작위 선택으로 $k$회 반복하고 모두 맞힐 때만 받아들이면 거짓 주장의 성공 확률은

$$
\Pr[\text{거짓 주장이 모두 통과}]\le2^{-k}
$$

로 줄어든다. $1/2$은 이 예와 아래 QR 프로토콜의 한 라운드 오차이며, 모든 대화형 증명의 오차가 반드시 $1/2$이라는 뜻은 아니다.

**기억할 흐름**

검증자가 숨겨진 무작위 선택 → 증명자가 결과에 응답 → 참이면 항상 답함 → 거짓이면 추측 → 반복하면 오류 감소.

6주차 강의자료 13–16쪽 · 필기 50–51쪽 · [14번 글 2절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#2-새로-들어오는-두-요소) · [14번 글 3절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#3-두-색을-직접-구별하지-못하는-검증자)

</details>

<details><summary>43. [흐름] 제곱잉여 프로토콜의 한 라운드를 순서대로 쓰고 두 질문에 대해 완전성을 확인하라.</summary>

공개된 주장은 $y\in\mathbb Z_N^*$가 제곱잉여라는 것이고, 증명자는

$$
x^2\equiv y\pmod N
$$

인 비밀 제곱근 $x\in\mathbb Z_N^*$를 알고 있다고 하자. 증명자는 먼저 새로운 난수

$$
r\leftarrow\mathbb Z_N^*
$$

를 선택하고 첫 메시지

$$
s=r^2\pmod N
$$

를 검증자에게 보낸다. 검증자는 $s$가 단위군 원소인지 확인한 뒤 균등한 무작위 비트 $b\in\{0,1\}$를 선택하여 보낸다. 증명자는

$$
z=
\begin{cases}
r,&b=1,\\
rx\pmod N,&b=0
\end{cases}
$$

로 응답한다. 검증자는 $z$가 단위군 원소이고

$$
z^2\equiv s\,y^{1-b}\pmod N
$$

이면 해당 라운드를 받아들인다. 즉, $b=1$일 때 $s$의 제곱근을, $b=0$일 때 $sy$의 제곱근을 요구한다.

완전성은 두 경우를 나누어 확인한다. $b=1$이면 $z=r$이므로

$$
z^2=r^2=s\pmod N.
$$

$b=0$이면 $z=rx$이므로

$$
z^2=r^2x^2=sy\pmod N.
$$

따라서 주장이 참이고 증명자가 올바르게 수행하면 어떤 질문에도 올바르게 답하여 항상 통과한다.

계산 확인용 예시로 $N=15$, $y=4$, $x=2$, $r=7$이면 $s=4$이다. $b=1$에 대한 응답 $z=7$은 $7^2\equiv4$를 만족하고, $b=0$에 대한 응답 $z=14$는 $14^2\equiv1\equiv4\cdot4$를 만족한다. 이는 프로토콜을 이해하기 위해 추가한 작은 예시이며 실제 보안 파라미터의 예는 아니다.

**수식의 전제**

이 프로토콜은 단위군 $\mathbb Z_N^*$에서 수행한다. 엄밀한 검증에서는 첫 메시지와 응답이 단위군 원소인지도 확인하여 $s=z=0$ 같은 입력을 배제해야 한다. 이는 수업에서 설정한 $r\in\mathbb Z_N^*$ 조건을 악의적 증명자에 대한 검증에도 반영한 것이다.

**기억할 흐름**

비밀 제곱근 $x$ → 무작위 $r$로 $s=r^2$ 먼저 전송 → 검증자가 $b$ 선택 → $r$ 또는 $rx$ 하나만 응답 → 제곱 관계 확인.

6주차 강의자료 17–18쪽 · 필기 51–52쪽 · [14번 글 5절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#5-제곱잉여의-대화형-증명으로-옮기기) · [14번 글 6절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#6-완전성-정직한-증명자는-두-질문에-모두-답한다)

</details>

<details><summary>44. [유도] 같은 첫 메시지에 대한 두 응답을 가정해 건전성을 보이고 반복 후의 오류 상한을 구하라.</summary>

건전성은 $y$가 제곱잉여가 아닌 거짓 주장일 때 어떤 증명자도 높은 확률로 통과할 수 없어야 한다는 성질이다. 첫 메시지와 응답이 모두 $\mathbb Z_N^*$에 속할 때, 고정된 첫 메시지 $s$에 대해 두 질문 모두에 올바른 응답이 존재한다고 가정하자. $b=1$의 응답을 $z_1$, $b=0$의 응답을 $z_0$라 하면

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

즉, $y$의 제곱근이 존재한다. 이는 $y$가 제곱잉여가 아니라는 가정과 모순된다. 따라서 거짓 주장에서는 하나의 $s$에 대해 두 질문 모두에 답할 수 없고, 많아야 한쪽 질문만 준비할 수 있다.

증명자가 먼저 $s$를 보내고 검증자가 그 뒤에 균등한 $b$를 선택하므로, 거짓 주장으로 한 라운드를 통과할 확률은 최대 $1/2$이다. 같은 주장을 매번 새로운 난수와 새로운 질문으로 $k$회 반복하고 모든 라운드가 성공할 때만 받아들이면

$$
\Pr[\text{거짓 주장이 }k\text{회 모두 통과}]\le\left(\frac12\right)^k.
$$

예를 들어 $100$회 반복하면 상한은 $2^{-100}$이다. 이렇게 거짓 주장을 받아들이는 오류를 줄이는 것을 soundness amplification, 즉 건전성 증폭이라고 한다.

이 논증은 거짓 주장에 대한 통과 확률을 제한하는 것이다. 참인 주장인 경우의 모든 지식 추출 성질이나 형식적인 영지식성을 이 한 계산으로 전부 증명한 것은 아니다.

**기억할 흐름**

두 답이 있으면 그 비율로 $y$의 제곱근 계산 가능 → 거짓 주장에는 두 답이 없음 → 무작위 한 비트에 최대 $1/2$ 성공 → 반복하면 $2^{-k}$.

6주차 강의자료 18–20쪽 · 필기 52–53쪽 · [14번 글 7절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#7-건전성-거짓인-입력에서는-두-질문을-모두-통과할-수-없다) · [14번 글 9절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#9-반복과-건전성-증폭)

</details>

<details><summary>45. [비교] 증명자는 왜 한 질문에만 답하는가? 반복할 때 새로 뽑는 두 난수의 역할을 구분하라.</summary>

정직한 증명자는 같은 $s=r^2$에 대해 $b=1$이면 $z_1=r$, $b=0$이면 $z_0=rx$로 답할 수 있다. 그러나 검증자에게 두 응답을 모두 공개하면

$$
z_0z_1^{-1}
\equiv(rx)r^{-1}
\equiv x\pmod N
$$

가 되어 비밀 제곱근 자체가 드러난다. 따라서 검증자가 하나의 질문만 무작위로 골라 확인하도록 한다. 양쪽 답을 모두 받는 것은 더 강하게 확인하는 것처럼 보이지만 비밀을 노출시킨다.

같은 이유로 매 라운드에 새로운 $r$을 사용해야 한다. 같은 $r$을 재사용하면 어떤 라운드에서 $r$을, 다른 라운드에서 $rx$를 공개할 수 있어 비율로 $x$가 복구된다. 독립적으로 뽑은 두 난수 $r_1,r_2$가 서로 다르면 두 응답을 나누어도 $(r_2/r_1)x$가 되어 같은 난수가 바로 소거되지 않는다.

개별 응답이 비밀을 가리는 직관은 난수의 분포에서 볼 수 있다. $r$이 $\mathbb Z_N^*$에서 균등하고 $x$가 고정된 단위군 원소이면 $rx$도 같은 집합에서 균등하다. 따라서 정직하게 무작위 질문을 선택하는 한 라운드에서 공개되는 $r$ 또는 $rx$ 하나는 비밀 $x$가 난수에 가려진 값이다. 이 분포 관찰은 수업의 영지식 직관을 설명하며, 임의의 검증자에 대한 형식적인 영지식 증명 전체를 대신하는 것은 아니다.

제곱근을 알고 있으면 두 질문에 모두 답할 수 있지만, 실제로는 한 답만 공개한다. 그리고 새로운 난수로 이 과정을 반복하여 비밀을 직접 드러내지 않으면서 검증자의 확신을 높인다. 이것이 자료 마지막의 ‘여러 증명 인스턴스, 두 종류의 응답, 검증자의 무작위 선택’이라는 구조이다.

**기억할 흐름**

같은 $r$의 두 답 $r,rx$ → 나누면 $x$ 노출 → 한 라운드에 한 답만 → 매 라운드 새로운 $r$ → 무작위 질문을 반복.

6주차 강의자료 19–20쪽 · 필기 52–53쪽 · [14번 글 9절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#9-반복과-건전성-증폭) · [14번 글 11절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#11-세-가지-구조)

</details>

**46. [계산] 같은 주장을 두 번 확인하기**

공개 입력은 $(N,y)=(21,4)$, 증명자의 제곱근은 $x=5$다. 두 라운드에서 $(r,b)$가 차례로 $(4,0),(8,1)$이었다. 각 라운드의 $s,z$와 검증 결과를 구하라. 거짓 주장에 대한 두 라운드 오류 상한과 구분하라.

<details><summary>46번 풀이</summary>

첫 라운드는 $s=4^2\bmod21=16$이다. $b=0$이므로 $z=4\cdot5=20$이고 $z^2\bmod21=1$이다. $sy=16\cdot4\equiv1\pmod{21}$과 일치한다.

다음 라운드는 $s=8^2\bmod21=1$, $b=1$이므로 $z=8$이다. $8^2\equiv1\pmod{21}$이라서 통과한다. 두 라운드의 첫 메시지와 응답 모두 $21$과 서로소다.

거짓 주장을 두 번 다 받아들일 확률의 상한은 $1/4$이다. 지금 수치를 넣어 계산한 것은 **참인 주장**이므로 정직하게 진행하면 두 번 다 통과한다.

[14번 글 5절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#5-제곱잉여의-대화형-증명으로-옮기기) · [14번 글 6절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#6-완전성-정직한-증명자는-두-질문에-모두-답한다) · [14번 글 9절](/posts/ai-security-interactive-proofs-quadratic-residues-and-soundness/#9-반복과-건전성-증폭)

</details>

### 여러 글을 잇는 문제

<details><summary>47. [종합] Ring-LWE 비트 암호에서는 빼고 근사 동형암호에서는 더한다. 두 식에서 사라지는 항과 마지막 판정 방법을 비교하라.</summary>

비트 암호의 공개키에는 $as$가 양의 부호로 들어간다. 암호문에서 $v$에 들어 있는 $asr$를 $us$로 빼서 없앤다. 남은 $mh+er+e_2-e_1s$를 계수별로 읽어 두 중심 중 가까운 쪽에 대응하는 비트를 고른다.

근사 동형암호에서는 $b_{\rm pk}$에 $-a_{\rm pk}s$가 들어간다. $b+as$로 더하면 $-ra_{\rm pk}s$와 $ra_{\rm pk}s$가 지워진다. 남은 값은 $\Delta m+e$다. 중심 대표원을 고른 뒤 스케일로 나누어 근사값을 얻고, 벡터라면 정해진 근에서 평가해 슬롯을 읽는다.

어느 식이든 먼저 공개키 관계를 0에 가까운 꼴로 쓰면 부호를 정할 수 있다. 각각 $b-as=e$와 $b_{\rm pk}+a_{\rm pk}s=e_{\rm pk}$다.

[3번 글 12절](/posts/ai-security-lwe-public-key-encryption-and-ring-lwe/#12-ring-lwe-공개키-암호-decryption) · [5번 글 5절](/posts/ai-security-real-number-encoding-and-scale/#5-암호화와-근사-복호화)

</details>

<details><summary>48. [종합] 곱셈과 회전에 모두 키 전환이 쓰인다. 각각 어떤 항을 바꾸며 출력의 두 번째 성분은 왜 다르게 생기는가?</summary>

곱셈에서는 $d_0+d_1s+d_2s^2$ 중 $d_2s^2$만 바꾼다. $\beta+\alpha s\approx d_2s^2$를 얻으면 기존 $d_1s$가 남아 있으므로 출력이 $(d_0+\beta,d_1+\alpha)$다.

회전에서는 $b(X^u)+a(X^u)s(X^u)$의 둘째 항 전체를 바꾼다. $\beta+\alpha s\approx a(X^u)s(X^u)$인 쌍을 얻으면 출력이 $(b(X^u)+\beta,\alpha)$다. 여기서 $a(X^u)$를 두 번째 성분에 또 더하면 복호화할 때 $a(X^u)s$가 한 번 더 생긴다.

곱셈은 입력 스케일끼리 곱해진 상태다. 회전은 입력 하나의 자리를 옮겼으므로 입력 스케일을 유지한다.

[6번 글 8절](/posts/ai-security-ciphertext-multiplication-key-switching-and-rescaling/#8-최종-동형-암호문-곱셈-알고리즘) · [8번 글 5절](/posts/ai-security-slot-rotation-and-homomorphic-conjugation/#5-암호문-회전에는-바뀐-비밀키를-되돌리는-과정이-필요하다)

</details>

<details><summary>49. [종합] 오른쪽 이웃을 읽는 합성곱과 행을 왼쪽으로 한 칸 옮기는 순열은 마지막 열을 어떻게 다르게 처리하는가?</summary>

한 행이 $(a,b,c,d)$이고 다음 행이 $(e,f,g,h)$라면 전체 왼쪽 회전의 첫 네 값은 $(b,c,d,e)$다. 앞의 세 값은 두 연산이 함께 쓸 수 있다.

Zero padding을 쓰는 합성곱의 오른쪽 이웃 항은 $(b,c,d,0)$이어야 하므로 마지막 열의 가중치를 0으로 둔다. 반면 행 안의 순환이동은 $(b,c,d,a)$다. 마지막 자리에는 전체 벡터를 오른쪽으로 세 칸 돌린 결과에서 $a$를 가져온다.

결국 같은 위치에 마스크를 쓰지만 한쪽은 그 항을 빼고, 다른 쪽은 두 번째 회전에서 값을 골라 넣는다.

[10번 글 4절](/posts/ai-security-homomorphic-convolution-rotations-masks-and-channels/#4-수정된-커널-벡터는-경계-마스크다) · [11번 글 7절](/posts/ai-security-homomorphic-matrix-multiplication-and-permutations/#7-φ는-두-회전-ψ는-한-회전이다)

</details>

<details><summary>50. [종합] 암호문을 직접 계산할 수 있다는 말, 답이 맞다는 말, 답이 맞음을 확인할 수 있다는 말을 병원 예에서 구분하라.</summary>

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
- (c) 합동류와 대표원을 예를 들어 구분하라.
- (d) $X^N+1$을 법으로 할 때 $X^{2N+3}$을 줄이라. $N\ge4$다.
- (e) 격자에서 계수가 정수여야 한다는 조건을 빼면 무엇이 되는가?

<details><summary>모의시험 0회 문제 1 답안</summary>

**(a)** 서버는 입력 암호문에서 결과 암호문을 계산한다. 비밀키를 가진 의뢰인이 그 결과를 복호화한다.

**(b)** MPC다. 각자 자기 집합을 입력하고 약속한 합집합의 크기만 출력한다. 그 크기와 자기 집합에서 유추할 수 있는 정보는 남는다.

**(c)** 법 $5$에서 $[2]=\{\ldots,-3,2,7,\ldots\}$가 합동류이고 $-3,2,7$ 중 어느 하나를 그 대표원으로 쓸 수 있다.

**(d)** $X^N=-1$을 두 번 적용하므로 $X^{2N+3}=X^3$이다.

**(e)** 임의의 실수 계수를 허용하면 기저 벡터들의 실수 선형생성공간이 된다.

다시 볼 문제는 1~3, 5번이다.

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

다시 볼 문제는 4, 7~10번이다.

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

다시 볼 문제는 11~13, 15~19번이다.

</details>

**문제 4. 복소수 슬롯**

- (a) Lagrange 기저 $L_i$에 $t_j$를 대입한 값은?
- (b) 몫환의 원소를 복소수에서 평가할 때 필요한 조건은?
- (c) 실수 계수 다항식에서 $N=32$이면 독립인 복소수 슬롯이 몇 개인가?
- (d) 왼쪽으로 세 칸 회전하는 치환의 지수는 얼마인가? $N=32$로 두고 줄이라.
- (e) 회전 뒤에 키를 바꾸는 이유는?

<details><summary>모의시험 0회 문제 4 답안</summary>

**(a)** $i=j$이면 $1$, 다르면 $0$이다. 따라서 $\sum_i z_i L_i(t_j)=z_j$다.

**(b)** 실수 계수 몫환에서 평가점 $t$가 $t^N+1=0$을 만족해야 한다. 그래야 모듈러스 다항식의 배수를 더해도 값이 같다.

**(c)** $16$개다. 나머지 $16$개 평가값은 켤레로 정해진다.

**(d)** $5^3=125\equiv61\pmod{64}$다. 지수는 $2N$으로 줄인다.

**(e)** 두 성분을 치환하면 복호화 관계 속의 키도 $s(X^{61})$로 변한다. 키 전환으로 원래의 $s(X)$로 읽을 수 있게 한다.

다시 볼 문제는 22~28번이다.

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

다시 볼 문제는 32~35, 37~39번이다.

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

다시 볼 문제는 40~46번이다.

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

다시 볼 문제는 7, 8번이다.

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

다시 볼 문제는 16~19, 21번이다.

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

다시 볼 문제는 24~28, 48번이다.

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

다시 볼 문제는 32, 33, 36, 37번이다.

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

**(c)** $61$의 중심 대표원은 $-3$이다. $-3/8=-0.375$로 읽는다. 이 값은 다항식의 한 계수다. 슬롯 값까지 요구한다면 다항식을 정해진 근에서 평가해야 한다.

**(d)** 정확성은 정직하게 계산한 암호문을 비밀키로 복호화한 결과에 관한 조건이다. IND-CPA에서는 같은 길이의 두 메시지를 고르고 도전자가 균등한 비트 $b$를 뽑아 그쪽을 암호화한다. 추측 $b'$가 $b$와 같으면 승리한다. 모든 확률적 다항시간 공격자에 대해 이 확률이 $1/2+\mathrm{negl}(\lambda)$ 이하여야 한다. 앞의 복호화 계산만으로 이 확률 상한을 얻을 수는 없다.

다시 볼 문제는 9, 12, 14, 47번이다.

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

다시 볼 문제는 34, 38, 49번이다.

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

**(d)** 정렬된 두 암호문을 곱하면 $s^2$ 항이 생긴다. 수업의 곱셈 절차에서는 이 항에 곱셈 키를 써서 두 성분으로 되돌린다. 공개 대각선과 암호문의 곱은 각 암호문 성분에 평문을 곱하므로 $s^2$ 항이 없다. 두 방식 모두 회전에는 별도로 키 전환이 필요하다.

다시 볼 문제는 15, 18, 32, 35, 39번이다.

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

따라서 $y$의 제곱근이 존재한다. 서로 다른 첫 메시지에 대한 응답 두 개로는 위 식의 $s$가 같다는 보장이 없다.

**(d)** 거짓 입력에서는 첫 메시지를 고정한 뒤 답할 수 있는 질문이 많아야 하나다. 검증자가 매번 그 뒤에 독립적이고 공정한 비트를 고르고 전부 통과할 때만 받아들이면 상한은 $2^{-k}$다. $2^9=512<1000\le1024=2^{10}$이므로 이 상한으로 보장할 수 있는 최소 횟수는 10회다. 정직한 증명자도 매번 $r$을 새로 뽑는다.

다시 볼 문제는 40, 43~46번이다.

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
