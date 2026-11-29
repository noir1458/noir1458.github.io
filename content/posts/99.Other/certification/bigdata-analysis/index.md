---
title: 빅데이터분석기사 실기 대비
slug: bigdata-analysis
publishedAt: '2026-11-28'
categories: certification
---

## 1유형
```python
import pandas as pd
df = pd.read_csv('data/data.csv')
print(df.head())
df.info()
print(df.isnull().sum())

# ===== 조건 필터 =====
cond = (df['a'] >= 20) & ((df['m'] == 3) | (df['m'] == 4))   # 비교식마다 괄호, | 묶음은 한 번 더
cond = df['city'].isin(['서울','부산'])
cond = df['col'].notna()                 # 부정은 ~ : ~df['col'].isna()
print(cond.sum())                        # 개수 (True = 1)
print(df.loc[cond,'col'].mean())         # loc[행, 열]
print((df['done'] == 1).mean())          # 비율 = True의 평균

# ===== 날짜 =====
df['date'] = pd.to_datetime(df['date'])  # pd.to_datetime (df['date'].to_datetime() 아님)
y = df['date'].dt.year
m = df['date'].dt.month
dow = df['date'].dt.dayofweek            # 월=0 ... 토=5, 일=6 → 주말: dow >= 5
cond = df['date'] > '2025-09-30'         # 문자열과 바로 비교
diff = (df['end'] - df['start']).dt.days

# ===== 결측치 =====
print(df.isnull().sum().sum())           # 전체 빈칸 수
print(len(df.dropna()))                  # 빈칸 하나라도 있는 행 지운 뒤 행 수
df = df.dropna(subset=['col'])           # 이 컬럼이 빈 행만 삭제
df['col'] = df['col'].fillna(df['col'].median())
df['cat'] = df['cat'].fillna(df['cat'].mode()[0])
df['col'] = df['col'].fillna(df.groupby('g')['col'].transform('mean'))   # 그룹별 값 → transform
print(df['col'].isnull().sum())          # 채운 다음 0인지 확인
raw = pd.read_csv('data/data.csv')       # "원래 데이터에서" → 다시 읽기

# ===== 그룹 집계 =====
s = df.groupby('g')['col'].mean()
print(s.max(), s.idxmax())               # 값 / 그룹 이름
print(s.sort_values(ascending=False).iloc[1])   # 2등 값 (index[1]이면 2등 이름)
print(df.groupby('g').size())            # 그룹별 행 수
print(df['g'].value_counts(normalize=True))     # 비율
r = df.groupby('g')['col'].agg(['mean','count'])
print(r.sort_values('mean',ascending=False).head())

# "~한 그룹의 ○○" → 두 단계
top = df.groupby('g')['col'].mean().sort_values(ascending=False).index[0]
print(top)
print(df[df['g'] == top]['other'].sum())
# 기준 2개: top이 튜플 → (df['a'] == top[0]) & (df['b'] == top[1])

# ===== 이상치 / 값 바꾸기 =====
cond = (df['cost'] < 0) | (df['km'] == 0)
print(cond.sum())                        # 지운 개수 (남은 개수 아님)
df = df[~cond].copy()

Q1 = df['cost'].quantile(0.25)
Q3 = df['cost'].quantile(0.75)
upper = Q3 + 1.5 * (Q3 - Q1)
df.loc[df['cost'] > upper,'cost'] = upper   # 값 바꿀 땐 loc[조건, 컬럼] (df[cond] = 값 X)

# ===== 표준화 / 스케일링 =====
z = (df['x'] - df['x'].mean()) / df['x'].std(ddof=0)   # 모표준편차 ddof=0, 표본 ddof=1
print((z.abs() > 2).sum())

from sklearn.preprocessing import MinMaxScaler, StandardScaler
df['x2'] = MinMaxScaler().fit_transform(df[['x']])     # 대괄호 두 개
# StandardScaler는 항상 ddof=0 → "판다스 .std()"라고 하면 직접 계산

# ===== 상관계수 =====
cols = ['a','b','c']
c = df[cols].corrwith(df['target'])
print(c)
best = c.abs().idxmax()                  # 절댓값이 가장 큰 변수
# corr() 표에서 꺼내면 자기 자신(1.0) 빼기: df.corr()['target'].drop('target')

# ===== 글자 섞인 숫자 =====
df['col'] = pd.to_numeric(df['col'],errors='coerce')   # 숫자 아닌 값 → NaN (기출 밖)

print(round(s.max(),2))                  # 반올림은 맨 마지막에
```

## 2유형

```python
import pandas as pd

train = pd.read_csv('data/train.csv')
test = pd.read_csv('data/test.csv')

print(train.shape,test.shape)
train.info()
print(train.isnull().sum())
print(test.isnull().sum())

# 결측치 채울 값 (train 기준)
num_med = train['num_col'].median()      # 숫자 → 중앙값
cat_mode = train['cat_col'].mode()[0]    # 글자 → 최빈값

X = train.drop(columns=['id','target'])
y = train['target']
X_test = test.drop(columns=['id'])

X['num_col'] = X['num_col'].fillna(num_med)
X_test['num_col'] = X_test['num_col'].fillna(num_med)

X['cat_col'] = X['cat_col'].fillna(cat_mode)
X_test['cat_col'] = X_test['cat_col'].fillna(cat_mode)

# (날짜 있으면) 숫자 꺼내고 date 빼기
# X['date'] = pd.to_datetime(X['date'])
# X_test['date'] = pd.to_datetime(X_test['date'])
# X['month'] = X['date'].dt.month
# X_test['month'] = X_test['date'].dt.month
# X['dow'] = X['date'].dt.dayofweek
# X_test['dow'] = X_test['date'].dt.dayofweek
# X = X.drop(columns=['date'])
# X_test = X_test.drop(columns=['date'])

conc = pd.concat([X,X_test])
conc = pd.get_dummies(conc)
n = len(X)
X = conc[:n]
X_test = conc[n:]

from sklearn.model_selection import train_test_split
X_tr,X_val,y_tr,y_val = train_test_split(X,y,test_size=0.2,random_state=0)

from sklearn.ensemble import RandomForestClassifier
# 숫자 맞히면 RandomForestRegressor
model = RandomForestClassifier(random_state=0)
model.fit(X_tr,y_tr)

from sklearn.metrics import f1_score
val_pred = model.predict(X_val)
print(f1_score(y_val,val_pred))

test_pred = model.predict(X_test) 
#ROC-AUC면 model.predict_proba(X_test)[:,1]
submit = pd.DataFrame({'pred':test_pred})
submit.to_csv('result.csv',index=False)
print(len(submit),len(X_test))

```

## 3유형

```python
import numpy as np
import pandas as pd
from scipy import stats
from statsmodels.formula.api import ols, logit
from statsmodels.stats.anova import anova_lm

df = pd.read_csv('data/data.csv')
print(df.head())

# ===== 함수 고르기 =====
# 한 집단 평균 = 특정값?        → ttest_1samp
# 같은 대상 전/후               → ttest_rel
# 다른 두 집단                  → levene → ttest_ind
# 3개 이상 집단                 → f_oneway 또는 ols + anova_lm
# 요인 2개                      → ols('y ~ C(A) * C(B)') + anova_lm
# 관측 빈도 vs 기대 비율        → chisquare
# 범주형 두 변수 독립?          → crosstab → chi2_contingency
# 연속형 y 회귀                 → ols
# 0/1 y 회귀                    → logit
# 정규성 X (shapiro p < 0.05)   → wilcoxon / mannwhitneyu / kruskal

# ===== 결과 꺼내기 / 해석 =====
# r = stats.ttest_1samp(...)  →  r.statistic, r.pvalue
# p < 0.05 → 귀무가설 기각 (차이 있음 / 관계 있음)
# alternative='greater' → 첫 번째 인자 > 두 번째 인자 (인자 순서 = 방향)

# ===== 단일표본 t검정 =====
print(stats.shapiro(df['score']))                              # p > 0.05면 정규성 OK
r = stats.ttest_1samp(df['score'],75,alternative='greater')    # H1: 평균 > 75
print(round(r.statistic,3), round(r.pvalue,4))
print(stats.wilcoxon(df['score'] - 75,alternative='greater'))  # 정규성 X일 때

# ===== 대응표본 t검정 (같은 사람 전/후) =====
diff = df['after'] - df['before']
print(stats.shapiro(diff))                                     # 차이의 정규성
print(stats.ttest_rel(df['after'],df['before'],alternative='greater'))
print(stats.wilcoxon(df['after'],df['before'],alternative='greater'))

# ===== 독립표본 t검정 (다른 두 집단) =====
a = df[df['group'] == 'A']['score']
b = df[df['group'] == 'B']['score']
print(stats.shapiro(a), stats.shapiro(b))
print(stats.levene(a,b))                                       # p > 0.05 → equal_var=True
print(stats.ttest_ind(a,b,equal_var=True))
print(stats.mannwhitneyu(a,b))                                 # 정규성 X일 때

# ===== 일원분산분석 (3개 이상) =====
g1 = df[df['비료'] == 'A']['성장']                              # 변수 이름 C 금지 (공식의 C()와 충돌)
g2 = df[df['비료'] == 'B']['성장']
g3 = df[df['비료'] == 'C']['성장']
print(stats.f_oneway(g1,g2,g3))
model = ols('성장 ~ C(비료)',data=df).fit()
print(anova_lm(model))                                         # PR(>F)가 p-value
print(stats.kruskal(g1,g2,g3))                                 # 정규성 X일 때

# ===== 이원분산분석 =====
model = ols('y ~ C(A) * C(B)',data=df).fit()                   # * = 주효과 2개 + 상호작용
table = anova_lm(model)                                        # Type II라고 하면 anova_lm(model,typ=2)
print(table)
print(table.loc['C(A):C(B)','PR(>F)'])                         # 상호작용 p-value

# ===== 카이제곱 =====
obs = [45,30,25]                                               # 적합도: 관측 개수
ratio = [0.5,0.3,0.2]
exp = [sum(obs) * r for r in ratio]                            # 비율 → 기대 개수
print(stats.chisquare(obs,exp))

table = pd.crosstab(df['a'],df['b'])                           # 독립성
chi2, p, dof, expected = stats.chi2_contingency(table)
print(round(chi2,3), round(p,4), dof)
# 2x2는 연속성 보정이 기본. "보정 없이"면 correction=False
# 집계된 표가 주어지면: stats.chi2_contingency([[10,20],[30,40]])

# ===== 상관계수 =====
print(df['x'].corr(df['y']))
print(stats.pearsonr(df['x'],df['y']))                         # 결측치 있으면 dropna 먼저

# ===== 선형회귀 (ols) =====
model = ols('y ~ x1 + x2 + cat',data=df).fit()
print(model.summary())
print(model.params['x1'])                                      # 회귀계수
print(model.pvalues['x1'])                                     # p-value
print(model.rsquared, model.rsquared_adj)                      # R², 수정 R²
print(model.fvalue, model.f_pvalue)                            # 모형 F검정
print(model.conf_int(alpha=0.05))                              # 95% 신뢰구간 (90%면 0.1)
print(model.pvalues.drop('Intercept').idxmin())                # 가장 유의한 변수
new = pd.DataFrame({'x1':[50],'x2':[3],'cat':['강의']})
print(model.predict(new))
# 글자 변수 계수 이름: 'cat[T.값]'

# ===== 로지스틱 회귀 (logit) =====
model = logit('y ~ x1 + x2',data=df).fit()
print(model.params)                                            # 로그 오즈
print(np.exp(model.params['x1']))                              # 오즈비
print(np.exp(model.params['x1'] * 5))                          # x1이 5 늘 때 오즈비
print(-2 * model.llf)                                          # 잔차 이탈도
print(model.aic)
prob = model.predict(df)                                       # 확률 (train/test 주면 test로)
pred = (prob > 0.5).astype(int)
acc = (pred == df['y']).mean()
print(round(acc,3), round(1 - acc,3))                          # 정확도, 오류율
```