# ties the first film's clock to the new recording: shot by shot, on the words both have
import json,re
from difflib import SequenceMatcher
O=json.load(open('vo-first.json'));N=json.load(open('s/vo.json'))
n=lambda w:re.sub('[ًٌٍَُِّْ]','',re.sub('[أإآ]','ا',w)).replace('ة','ه')
EQ={'خرم':'فتحه','الخرم':'الفتحه','اذاذه':'عدسه'}
a=[n(q[2]) for q in O];b=[n(q[2]) for q in N]
a=[{'خرم':'فتحه','الخرم':'الفتحه','ازازه':'ازازه'}.get(w,w) for w in a]
a[66]='عدسه';a[84]='العدسه';a[225]='العدسه';a[5]=b[5];a[87]='_'
E_=271-4;P=[]
for m in SequenceMatcher(None,a[:E_],b[:267],False).get_matching_blocks():
    for k in range(m.size):P.append((O[m.a+k][0],N[m.b+k][0]))
P=[(0,0)]+P
def w(t):
    for (o,q),(o2,q2) in zip(P,P[1:]):
        if o<=t<o2:return q+(t-o)*min(1.6,(q2-q)/(o2-o)) if q2-(q+(t-o)*(q2-q)/(o2-o))<0 else q+(t-o)*(q2-q)/(o2-o)
    return P[-1][1]+t-P[-1][0]
src=open('s/act.js').read();S=[tuple(map(float,m)) for m in re.findall(r'^\[([\d.]+),([\d.]+),\[',src,re.M)]
EV=[1.42,4.12,9.52,11.12,24.8,31.55,32.95,38.45,41.72,42.95,46.78,51.5,53.2,59.0,59.42,72.78,73.28,75.2,84.62,86.8,89.5,90.35,91.9,92.57,95.55,97.27,101.9,104.7,107.55,109.75,111.42,113.0,114.95,116.72,118.5,119.84,121.7,122.95,123.72,124.45]
SK={99.95:99.95,101.54:102.9}   # where a shot starts later than it used to
M=[]
for i,(A,B) in enumerate(S[:-1]):
    a0=SK.get(A,A);x0=w(A) if A not in(101.54,) else w(102.78)-.12;x1=w(B) if B!=101.54 else w(102.78)-.12
    K=[(x0,a0)];
    for e in EV:
        if a0+.3<e<B-.3:
            y=w(e);p=K[-1];g=p[0]+(e-p[1])*(x1-p[0])/(B-p[1])
            if abs(y-g)>.10 and y-p[0]>.25 and x1-y>.25:K.append((y,e))
    K.append((x1,B));M.append(K)
M[-1][-1]=(115.6,127.86) # LAST
M[0][0]=(0,0)
for K in M:
    r=[(q[1]-p[1])/(q[0]-p[0]) for p,q in zip(K,K[1:])];print(*[f'{x:.2f}<{y:.2f}' for x,y in K],' rate',*[f'{v:.2f}' for v in r],'  <<<' if max(r)>1.5 or min(r)<.62 else '')
json.dump([[[round(x,3),round(y,3)] for x,y in K] for K in M],open('s/tmap.json','w'))
