import json,re,numpy as np,wave
from difflib import SequenceMatcher as S
T="""لو جبت ورقة وخرمتها كده إنت كتبت واحد ومن غير خرم صفر كام خرم جنب بعض وكده كتبت حرف بس لو عايز تكتب أكتر هتحتاج جبل ورق فارمي الورق وهات مغناطيسات صغيرة ناحية كده يبقى واحد وناحية كده يبقى صفر نفس الفكرة من غير ولا خرم رصّهم على شريط طويل حلو لأ عشان توصل للي في الآخر لازم تلفّ الشريط كله طب خلّي الشريط قرص ولفّه 120 لفة في الثانية وهات إبرة وطيّرها فوقه أقرب من سُمك الشعرة بآلاف المرات ولو لمسته ممكن كل حاجة تضيع شغّالة بس بطيئة الإبرة كل مرة بتجري وتستنّى فارمي القرص وارمي الإبرة وارمي الموتور ماتسيبش أي حاجة بتتحرّك هات أوضة من غير باب وزقّ جوّاها إلكترونات من الحيطة نفسها مليانة تبقى صفر فاضية تبقى واحد دلوقتي اقطع الكهربا لسه جوّه اعمل منها مليارات ورصّهم أدوار فوق بعض وصغّرهم لحد ما يبقوا قد صباعك بص في إيدك عرفت إنت عملت إيه كل صورة صوّرتها وكل رسالة وكل لعبة عايشة هنا إنت عملت الهارد القرص اللي بيلفّ HDD الأوض المقفولة SSD والكارت اللي قد صباعك M.2 وكل ده بدأ من خرم في ورقة ولو عايز نبني الكمبيوتر كله من الصفر تابعني""".split()
H=json.load(open('wh.json'.replace('wh','s/../wh')))
# character-level alignment: every script letter gets a time, robust to split and merged words
N0=lambda w:re.sub('[أإآ]','ا',w).replace('ة','ه').replace('ى','ي').replace('_','').replace('?','').replace('.','').replace('-','')
N=lambda w:N0(w.replace('HDD','اتشديدي').replace('SSD','اساسدي').replace('M.2','امدوتتو').replace('AND','اند').replace('NOT','نوت').replace('OR','اور')).replace('آ','ا').replace('ّ','').replace('ُ','').replace('ارترانزيستور','')
hc=[];ht=[]
for a,b,w in H:
    w={'That':'ده','transistor':'الترانزستور','ار':'اور','نط':'نوت','250':'ميتينوخمسين','واط':'وات','200':'ميتين','50':'خمسين','70':'سبعين','80':'تمانين'}.get(N(w),N(w))
    for k,c in enumerate(w):hc.append(c);ht.append(a+(b-a)*k/len(w))
tc=[];own=[]
for i,w in enumerate(T):
    for c in N(w):tc.append(c);own.append(i)
n,m=len(tc),len(hc);D=np.zeros((n+1,m+1));D[:,0]=np.arange(n+1);D[0]=np.arange(m+1)
for i in range(1,n+1):
    for j in range(1,m+1):D[i,j]=min(D[i-1,j-1]+(tc[i-1]!=hc[j-1])*1.4,D[i-1,j]+1,D[i,j-1]+1)
i,j=n,m;tm=[None]*n
while i and j:
    if D[i,j]==D[i-1,j-1]+(tc[i-1]!=hc[j-1])*1.4:tm[i-1]=ht[j-1];i-=1;j-=1
    elif D[i,j]==D[i-1,j]+1:i-=1
    else:j-=1
idx=[k for k in range(n) if tm[k] is not None];tm=np.interp(range(n),idx,[tm[k] for k in idx])
st=[tm[own.index(i)] for i in range(len(T))]
w=wave.open('v90.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;e=np.sqrt(np.convolve(a**2,np.ones(960)/960,'same'))[::480];q=e<10**(-36/20)
out=[]
for s0 in st: # a word that starts inside a pause starts when the voice does
    k=int(s0*100)
    if k<len(q) and q[k]:
        while k<len(q)-1 and q[k]:k+=1
        s0=k/100-.02
    out.append(s0)
for i in range(1,len(out)):out[i]=max(out[i],out[i-1]+.09)
W=[]
for i,s0 in enumerate(out):
    nx=out[i+1] if i+1<len(out) else len(a)/48000;k=int(nx*100)-1
    while k>s0*100+8 and q[min(k,len(q)-1)]:k-=1
    W.append([round(s0,3),round(k/100-s0,3),T[i].replace('_',' ')])
json.dump(W,open('s/vo.json','w'),ensure_ascii=False)
print(len(W),*[f'{a:.2f}{w}' for a,b,w in W])
