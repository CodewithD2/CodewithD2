import json,re,numpy as np,wave
from difflib import SequenceMatcher as S
T="""الراجل ده شغلته يحسب قدامه ورقة فيها الخطوات يقرا خطوة يحرّك الخرز ويدخل على اللي بعدها شاطر بس بطيء عايزين آلة تعمل نفس شغله أسرع مليار مرة سهلة مكعب يجمع تدخّله رقمين يطلّع الناتج عايز تطرح مكعب يطرح تضرب مكعب يضرب ومسألة فيها عشرين خطوة عشرين مكعب لأ ارجع هو كان بيعملها إزاي إيد واحدة وورقة بتقولها تعمل إيه يبقى مكعب واحد يعمل كل العمليات ومكعب كبير للورقة ومكعب يقرا منها ويأمر عايز مسألة تانية غيّر الورقة والآلة زي ما هي شغّل إيه البطء ده المكعب بيحسب في لحظة بس الورقة بعيدة وكل رقم محتاج مشوار هو كان بيعمل إيه الرقم اللي بيستخدمه كتير كان بيحفظه في دماغه يبقى مكعب صغير جنبه يحفظ فيه الأرقام دي أحسن بكتير بس صاحبنا وهو بيقرا إيده واقفة ولما يحسب عينه واقفة معذور ده بني آدم واحد لكن المكعبات مستنية بعض ليه ده يحسب خطوة وده في نفس اللحظة يقرا اللي بعدها ماشية زي الساعة لحد خطوة بتقول لو الناتج أكبر من عشرة روح آخر الورقة لو أقل كمّل والناتج لسه مطلعش نقف نستنى لأ نخمّن ونكمّل ولو طلع غلط نرجع ما إحنا بقينا خبرة في الرجوع خلاص نسرّعها بقى أسرع أسرع أسرع ارجع ارجع ارجع ارجع هو لما الشغل كان بيكتر عليه كان بيجري لحد ما يولّع لأ كان بيجيب زمايله يبقى تمانية جنب بعض وكل واحدة تاخد حتة من الشغل وصغّرهم كلهم لحد ما يبقوا قد ضفرك مبروك إنت لسه باني البروسيسور بس تعرف كلمة كمبيوتر دي زمان كانت معناها إيه""".split()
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
FX=[('الراجل',0,.12),('عايزين',0,9.27),('آلة',0,9.75),('تعمل',0,10.40),('نفس',0,10.72),('شغله',0,10.98),('أسرع',0,11.92),('سهلة',0,13.74),('مكعب',0,14.52),('يجمع',0,15.12),('ارجع',0,26.0),
('هو',0,27.64),('كان',0,27.86),('بيعملها',0,28.02),('إزاي',0,28.55),('إيد',0,29.40),('واحدة',0,29.62),('وورقة',0,30.24),('بتقولها',0,31.04),('تعمل',1,31.36),('إيه',0,31.60),('يبقى',0,32.24),
('شغّل',0,43.34),('إيه',1,44.33),('البطء',0,44.47),('ده',1,44.76),('خلاص',0,91.79),('نسرّعها',0,91.98),('بقى',0,92.42),('أسرع',1,92.88),('أسرع',2,93.69),('أسرع',3,94.60),
('ارجع',1,95.98),('ارجع',2,96.55),('ارجع',3,96.75),('ارجع',4,96.97),('هو',2,98.55),('لما',0,98.79),('الشغل',0,98.98)]
o=[q[0] for q in W]
for w9,k,t9 in FX:
    i=[j for j,q in enumerate(W) if q[2]==w9][k];assert abs(o[i]-t9)<3.5,(w9,k,o[i],t9);o[i]=t9
for i in range(1,len(o)):assert o[i]>o[i-1]+.05,(W[i],o[i-1],o[i])
for i,s0 in enumerate(o):
    nx=o[i+1] if i+1<len(o) else len(a)/48000;k=int(nx*100)-1
    while k>s0*100+8 and q_[min(k,len(q_)-1)]:k-=1
    W[i]=[round(s0,3),round(k/100-s0,3),W[i][2]]
json.dump(W,open('s/vo.json','w'),ensure_ascii=False);print(*[f'{a:.2f}{w}' for a,b,w in W])
