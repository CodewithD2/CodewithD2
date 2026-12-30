import json,re,numpy as np,wave
from difflib import SequenceMatcher as S
T="""عايزين نصنع آلة تحسب أي معادلة نطلبها منها بسيطة نوصّل أسلاك على قد المعادلة وتطلع النتيجة في لحظة بس لحظة المعادلة اتغيّرت نفك الأسلاك ونلحم من الصفر كل مرة لأ نعمل جزء واحد بيعرف يجمع ويطرح ويقارن ومكان كبير نكتب فيه الأرقام والخطوات بالترتيب وجزء تالت يقرا الخطوة يفهمها ويقول للأول يعمل إيه معادلة جديدة نكتب خطوات جديدة وبس حلو أوي دلوقتي عايزين مليار حسبة في الثانية طبيعي تجيب الرقم من المكان الكبير تحسبه وترجّعه لكن عشان هو كبير بطيء أبطأ منها بمئات المرات تخيّل حسبة بتاخد منك ثانية وكل رقم فيها بيوصلك بعد خمس دقايق فحطينا جواها كام خانة صغيرة للأرقام اللي بتحسبها حالًا وجنبهم مخزن صغير وسريع فيه نسخة من اللي بترجعله كتير وبدل خمس دقايق بقوا كام ثانية الأرقام حضرت دلوقتي عايزين نعصر كل جزء فيها كل أمر بيعدّي على تلات خطوات نجيبه نفهمه ننفّذه والمنطقي نخلّص أمر وبعدين اللي بعده بس كده جزء شغال والباقي نايم فقلبناها خط إنتاج أمر بيتنفّذ واللي وراه بيتفهم واللي وراه بيوصل في نفس اللحظة الخط بيجري وفجأة سؤال لو الرقم أكبر من عشرة روح يمين لو لأ شمال والرقم لسه مطلعش نقف لأ نخمّن نبص على اللي حصل قبل كده نختار طريق ونكمّل ولو طلع غلط نرجع الآلة بقت طيارة وهنا طمعنا عايزين السرعة تتضاعف هي ماشية على دقّات زي الساعة يبقى نسرّع الدقّات ونسرّع ونسرّع لحد ما الفيزياء قالت ستوب الحرارة قرّبت من مية درجة والآلة بتبطّأ نفسها عشان متتحرقش طيب مش هنعرف نجري أسرع نبطّل نقف أمر مستني رقمه والطابور كله واقف وراه اللي جاهز يعدّي الأول ولسه مش كفاية بدل آلة واحدة بتغلي نحط تمانية جنب بعض ويقسموا الشغل أربع مرات بس قولنا عايزين والآلة دي شغالة دلوقتي جوه الجهاز اللي بتتفرج منه اسمها البروسيسور وبعدين جه الذكاء الاصطناعي وطلب آلاف الحسابات السهلة في نفس اللحظة والحل كان موجود من زمان ومعمول أصلًا للألعاب كارت الشاشة وكل ده بدأ من كلمة واحدة""".split()
H=json.load(open('wh.json'))
# character-level alignment: every script letter gets a time, robust to split and merged words
N0=lambda w:re.sub('[أإآ]','ا',w).replace('ة','ه').replace('ى','ي').replace('_','').replace('?','').replace('.','').replace('-','')
N=lambda w:N0(w.replace('GTA_VII','جيتيايهسفن').replace('GTA_VI','جيتيايهسكس').replace('DRAM','ديرام').replace('HDD','اتشديدي').replace('SSD','اساسدي').replace('M.2','امدوتتو').replace('AND','اند').replace('NOT','نوت').replace('OR','اور')).replace('آ','ا').replace('ّ','').replace('ُ','')
hc=[];ht=[]
for a,b,w in H:
    if w=='stop.' or w=='stop':w='ستوب'
    w={'4':'اربعتلاف','950':'تسعميهوخمسين','4,950':'اربعتلافتسعميهوخمسين','GTA':'جيتيايه','6':'سكس','A7':'ايهسفن','64':'اربعهوستين','70':'سبعين','8':'تمانيه','32':'اتنينوتلاتين','That':'ده','transistor':'الترانزستور','ار':'اور','نط':'نوت','250':'ميتينوخمسين','واط':'وات','200':'ميتين','50':'خمسين','70':'سبعين','80':'تمانين'}.get(N(w),N(w))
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
w=wave.open('v1.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;e=np.sqrt(np.convolve(a**2,np.ones(960)/960,'same'))[::480];q=e<10**(-36/20)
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
json.dump(W,open('vo.json','w'),ensure_ascii=False)
print(len(W),*[f'{a:.2f}{w}' for a,b,w in W])
