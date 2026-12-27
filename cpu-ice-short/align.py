import json,re,numpy as np,wave
from difflib import SequenceMatcher as S
T="""لو حطيت مكعب تلج على البروسيسور وشغلت أتقل رندر عندك كده تبقى بردته ببلاش بس المشكلة إن التلجة تسيح في نص دقيقة والمية تنزل على البوردة وتعمل ماس والجهاز يموت طيب نقلل الكهربا الكهربا هي الشغل من غيرها الرندر يزحف والبروسيسور ده ممكن يسحب أكتر من ميتين وخمسين وات وكل سنتي فيه يطلع حرارة قد عين البوتاجاز الكهربا عشر مرات عشان كده ما_تجيبلوش برد اسحب منه الحرارة تجيب قاعدة نحاس وتركبها فوقه بس لو قربت هتلاقي السطحين مليانين حفر والهوا محبوس بينهم والهوا بيعزل الحرارة وهنا السر كله نقطة معجون حراري تملا الحفر وتطرد الهوا الحرارة وصلت للنحاس بس لسه واقفة مكانها فتركب مواسير نحاس مقفولة جواها شوية مية المية تتبخر عند البروسيسور وتطلع شايلة الحرارة وفوق تبرد وترجع مية وتنزل تاني لوحدها من غير موتور وفوق تركب خمسين ريشة ألومنيوم لو فردتهم يغطوا مكتب ومروحة تزق الهوا بينهم وتعرف إيه الغريب البروسيسور عنده خطة لو كل ده فشل لو وصل حوالي مية درجة يبطأ نفسه ولو فضل يسخن يطفي الجهاز بس مبردنا لسه ناقصه حاجة المروحة مش عارفة تلف بسرعة قد إيه فتخلي البروسيسور والمروحة يكلموا بعض كل ما يسخن تسرع وكل ما يبرد تهدى وكده فاضل عليك تدوس رندر وتستنى الحرارة تطلع سبعين تمانين المية تتبخر المروحة تصرخ والعداد يقف ميتين وخمسين وات على حتة قد ضفرك وشغالة من غير ما تتحرق والتلجة خليها لك حطها في العصير ومبروك عليك عملت مبرد بيشتغل لوحده ولو عايز تعرف باقي الجهاز شغال إزاي تابعني""".split()
H=json.load(open('wh.json'))
# character-level alignment: every script letter gets a time, robust to split and merged words
N=lambda w:re.sub('[أإآ]','ا',w).replace('ة','ه').replace('ى','ي').replace('_','').replace('?','').replace('.','').replace('-','')
hc=[];ht=[]
for a,b,w in H:
    w={'250':'ميتينوخمسين','واط':'وات','200':'ميتين','50':'خمسين','70':'سبعين','80':'تمانين'}.get(N(w),N(w))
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
json.dump(W,open('vo.json','w'),ensure_ascii=False)
print(len(W),*[f'{a:.2f}{w}' for a,b,w in W])
