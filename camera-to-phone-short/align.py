import json,re,numpy as np,wave
from difflib import SequenceMatcher as S
import sys
T="""دي فتحة صغيرة وقّف راجل قدامها في الشمس وحط وراها حيطة هتلاقي الراجل عليها واقف على دماغه عايز تحتفظ بصورة حط الحيطة في علبة ضلمة ولزّق عليها شريط بيتغيّر لما النور يلمسه واستنى استنى كمان الفتحة ضيقة والنور اللي داخل قليل الراجل زهق وحرّك راسه فطلع من غير وش وسّع الفتحة النور زاد بس الصورة ساحت كل نقطة في وشه بقت بقعة على الشريط ركّب مكان الفتحة عدسة تلم نور كل نقطة وترجّعه نقطة أهو وشه بان طب خلّيه يقرّب خطوة ساحت تاني ركّب العدسة في ماسورة ولِفّها لحد ما الصورة تظبط دلوقتي عايزين حاجة تدخّل النور وتقطعه وإيدك أبطأ من كده بكتير علّق ستارة قماش قدام الشريط افتح واقفل بس الناحية اللي اتفتحت الأول خدت نور أكتر هات ستارة تانية تجري ورا الأولى والنور يعدّي من الشق اللي بينهم ولو الصورة في واحد على ألف من الثانية الشق ده عرضه حوالي اتنين مللي متر تمام دي صورة والتانية عايزة حتة شريط جديدة ركّب ترس يشد الشريط ودراع يلف الترس وخلّي نفس الدراع يرجّع الستارتين مكانهم فاضل بس مشكلة صغيرة إنت مش شايف بتصوّر إيه الشريط قاعد في المكان اللي المفروض عينك تبص منه حط قدامه مراية مايلة ترمي الصورة لفوق على إزازة مصنفرة ولما تدوس المراية تنط من السكة بص على الإزازة كده اليمين بقى شمال حط فوقها حتة إزاز مقطوعة بزوايا محسوبة النور يخبط جواها كذا خبطة ويطلع لعينك معدول وفي عز الشمس العدسة بتدخّل نور أكتر من اللازم محتاجين حاجة في نصها تضيّقها محتاجين فتحة صغيرة دوس بقى المراية فوق الستارة الأولى التانية المراية تحت أهي دي التكّة اللي بتسمعها لبّسها جسم معدن وحتة جلد والصورة نفس الراجل بس واقف على رجليه المرة دي بس الشريط آخره ستة وتلاتين صورة ولازم يتحمّض عشان تكتشف إن الراجل كان مغمّض شيله وحط مكانه ملايين المربعات كل مربع يقيس النور اللي نزل عليه ويطلّع رقم الصورة بقت أرقام بس أبيض وأسود المربع بيحس بالنور مش باللون غطّي كل مربع بإزازة ملونة أحمر أو أخضر أو أزرق كده كل مربع عارف لون وناقصه اتنين يبص على جيرانه ويخمّن والأرقام تطلع على شاشة في ضهر الكاميرا طب لو الشاشة بتوريك الصورة المراية لازمتها إيه شيلها وشيل الإزاز اللي فوقها الكاميرا خسّت صغّر كل حاجة كمان كمان حطها في جيبك وكل ده بدأ من إيه""".split()
H=json.load(open(sys.argv[1]))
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
FX={316:136.2,317:136.34,318:136.46,342:146.05,343:146.60,3: 2.03, 25: 10.15, 98: 42.07, 124: 52.07, 170: 71.24, 194: 79.98, 237: 98.62, 239: 99.84, 246: 106.14, 266: 114.98, 267: 115.76}
o=[q[0] for q in W]
for k,t9 in FX.items():assert abs(o[k]-t9)<1.1,(W[k],t9);o[k]=t9
for i in range(1,len(o)):assert o[i]>o[i-1]+.05,(W[i],o[i-1],o[i])
for i,s0 in enumerate(o):
    nx=o[i+1] if i+1<len(o) else len(a)/48000;k=int(nx*100)-1
    while k>s0*100+8 and q_[min(k,len(q_)-1)]:k-=1
    W[i]=[round(s0,3),round(k/100-s0,3),W[i][2]]
json.dump(W,open('s/vo.json','w'),ensure_ascii=False);print(*[f'{a:.2f}{w}' for a,b,w in W])
