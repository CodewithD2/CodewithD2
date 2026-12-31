import json,re,numpy as np,wave
from difflib import SequenceMatcher as S
T="""خرم صغير في أوضة ضلمة وقّف راجل قدامه في الشمس هتلاقيه جوه على الحيطة واقف على دماغه عايز تحتفظ بيه حط مكان الحيطة ورقة بتتغير لما النور يلمسها واستنى استنى كمان الراجل زهق وحرّك راسه فطلع من غير وش الخرم ضيق والنور اللي داخل قليل وسّعه النور زاد بس الصورة ساحت كل نقطة في وشه بقت بقعة على الورقة حط في الخرم حتة إزاز مقوّسة تلم نور كل نقطة وترجّعه نقطة طب قرّب خطوة ساحت تاني حرّك الإزازة قدام وورا لحد ما تظبط ودلوقتي النور بقى كتير فمحتاجين باب يفتح ويقفل بسرعة تمام دي صورة والتانية عايزة ورقة جديدة والتالتة عايزة ورقة كمان لأ شيل الورق ده خالص حط مكانه ملايين المربعات كل مربع يقع عليه نور يطلّع كهربا قيسها واكتبها رقم الصورة بقت أرقام عايز واحدة جديدة امسح واكتب تاني والراجل المقلوب اقلب الأرقام بس طربوشه الأحمر طالع رمادي المربع عارف النور قد إيه مش عارف لونه إيه غطّي كل مربع بلون ده يشوف الأحمر بس وده الأخضر وده الأزرق واللونين الناقصين في كل مربع خمّنهم من جيرانه أيوه تلتين الألوان في صورك تخمين والباب كمان مالوش لازمة نقرا المربعات صف صف من فوق لتحت جرّب صوّر مروحة إيه ده الريش اتعوج لفّت قبل ما نوصل لآخر صف يبقى نقرا أسرع صغّر كل ده بقى لحد ما يدخل جيبك بس الخرم صغر معاه والدنيا ليّلت والنور رجع قليل نستنى تاني ما الراجل هيتحرك ناخد كذا صورة سريعة ورا بعض ونرصّهم فوق بعض ونجمع نورهم دلوقتي اقلب موبايلك وبص على ضهره عارف إنت دافع كل الفلوس دي في إيه""".split()
H=json.load(open('wh.json'))
# character-level alignment: every script letter gets a time, robust to split and merged words
N0=lambda w:re.sub('[أإآ]','ا',w).replace('ة','ه').replace('ى','ي').replace('_','').replace('?','').replace('.','').replace('-','')
N=lambda w:N0(w.replace('GTA_VII','جيتيايهسفن').replace('GTA_VI','جيتيايهسكس').replace('DRAM','ديرام').replace('HDD','اتشديدي').replace('SSD','اساسدي').replace('M.2','امدوتتو').replace('AND','اند').replace('NOT','نوت').replace('OR','اور')).replace('آ','ا').replace('ّ','').replace('ُ','')
hc=[];ht=[]
for a,b,w in H:
    if w=='stop.' or w=='stop':w='ستوب'
    w={'4':'اربعتلاف','950':'تسعميهوخمسين','4,950':'اربعتلافتسعميهوخمسين','GTA':'جيتيايه','6':'سكس','A7':'ايهسفن','64':'اربعهوستين','70':'سبعين','8':'تمانيه','32':'اتنينوتلاتين','That':'ده','transistor':'الترانزستور','ار':'اور','نط':'نوت','250':'ميتينوخمسين','البروسسر':'البروسيسور','واط':'وات','200':'ميتين','50':'خمسين','70':'سبعين','80':'تمانين'}.get(N(w),N(w))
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
w=wave.open('v1.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;e=np.sqrt(np.convolve(a**2,np.ones(960)/960,'same'))[::480];q=e<10**(-36/20);q_=q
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
# corrections read from the pauses in the wave
FX=[('خرم',0,.33),('واقف',0,6.27),('الراجل',0,16.35),('واستنى',0,12.60),('استنى',0,14.49),('الخرم',0,20.08),('حط',1,28.77),('تلم',0,31.69),('طب',0,34.80),('ساحت',1,36.08),('دي',0,45.82),('والتالتة',0,49.33),('لأ',0,51.90),('شيل',0,52.90),('حط',2,54.94),('قيسها',0,60.29),('واكتبها',0,61.24),('الصورة',1,62.51),('امسح',0,65.24),('اقلب',0,67.87),('بس',1,69.39),('مش',0,73.39),('نقرا',0,88.23),('جرّب',0,91.15),('إيه',2,92.59),('الريش',0,93.21),('صغّر',0,97.55),('بس',3,100.94),('دلوقتي',0,112.65),('اقلب',1,113.93),('وبص',0,115.53),('عارف',2,117.14)]
o=[q[0] for q in W]
for w9,k,t9 in FX:
    i=[j for j,q in enumerate(W) if q[2]==w9][k];assert abs(o[i]-t9)<1.6,(w9,k,o[i],t9);o[i]=t9
for i in range(1,len(o)):assert o[i]>o[i-1]+.05,(W[i],o[i-1],o[i])
for i,s0 in enumerate(o):
    nx=o[i+1] if i+1<len(o) else len(a)/48000;k=int(nx*100)-1
    while k>s0*100+8 and q_[min(k,len(q_)-1)]:k-=1
    W[i]=[round(s0,3),round(k/100-s0,3),W[i][2]]
json.dump(W,open('s/vo.json','w'),ensure_ascii=False);print(*[f'{a:.2f}{w}' for a,b,w in W])
