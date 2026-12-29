"""Fighting-game chiptune score for scene_cameroon.js. Writes build/audio_cameroon.wav"""
import json, os
H=os.path.dirname(os.path.abspath(__file__)); TL=json.load(open(os.path.join(H,'cameroon_timeline.json'))); SEG=[];acc=0
for d,a,b,k in TL['seg']: SEG.append((acc,acc+d,a,b,k)); acc+=d
os.environ['PG_DUR']=str(round(acc*30)/30)
from synth import *; import synth
v0=lambda k:next(g[0] for g in SEG if g[4]==k)
def vt(s): g=next(g for g in SEG if g[2]<=s<g[3]); return g[0]+(s-g[2])/(g[3]-g[2])*(g[1]-g[0])
VS,DU,RP,CE,SU=map(v0,('vs','duel','replay','celeb','sujood')); HITS=[SEG[i][0] for i in(3,5,7)]; KO=SEG[9][0]; VP=vt(TL['t']['pass']); SL=SEG[11][0]; VH=SEG[12][0]; G=vt(TL['t']['line'])
def arp(t0,t1,ch,g=.045,o=12):
    n=int((t1-t0)/(S/2)); [add(mus,env(osc(hz(ch[i%len(ch)]+o),S/2*.8,'sq',.125),.002,.02),t0+i*S/2,g) for i in range(n)]
# chase
groove(0,VS); seq([38,38,50,38,39,39,51,39,38],0,'tri',g=.42,vib=0,gate=.8,echo=False)
seq([(74,1),(75,1),(78,1),(79,1),(78,1),(75,1),(74,2)],0,'sq',.25,.15); arp(0,VS,[50,54,57,62])
# VS sting
add(mus,crash(),VS,.45); [add(mus,dum(),VS+x,.9) for x in(0,.2,.4)]
for m in(50,57,62,66): add(mus,env(osc(hz(m),.75,'saw',.5,.006),.004,.3,1.5),VS,.10)
for i,m in enumerate((62,63,66,67,69,70)): add(mus,env(osc(hz(m+12),.09,'sq',.25),.002,.03),VS+.55+i*.085,.13)
# duel: heavier beat, minor-second bass riff
groove(DU,KO,1.15); n=int((KO-DU)/S)
seq(([38,50,38,39,38,51,50,39]*4)[:n],DU,'sq',.25,.17,vib=0,gate=.7,echo=False); seq(([38,38,38,39,38,38,36,39]*4)[:n],DU,'tri',g=.42,vib=0,gate=.8,echo=False)
seq([(74,.5),(74,.5),(75,1),(74,1),(72,1),(70,1),(69,1),(70,.5),(72,.5),(74,1),(78,1),(75,1),(74,1),(72,1),(74,1)][:14],DU,'sq',.5,.12)
# tag-in run
R0=SEG[10][0]; groove(R0+.02,SL,1.05); seq([50,50,57,50,55],R0+.02,'tri',g=.44,vib=0,echo=False); seq([(74,.5),(78,.5),(81,.5),(86,1.5)],VP,'sq',.5,.16)
# slow motion riser, silence into the strike
d=VH-SL-.03;t=T(d); add(mus,env(osc(140*2**(t/d*2.4),d,'sq',.25),.05,.02)*np.linspace(.15,1,len(t)),SL,.12); add(mus,env(filt(noise(d),1200,7000),.4,.02)*np.linspace(0,1,len(t))**2,SL,.32)
for x in(.05,.4,.68): add(mus,env(dum(),.001,.05),SL+x,.8); add(mus,env(dum(),.001,.05),SL+x+.12,.4)
# goal, replay, victory
groove(G,RP,1.05); add(mus,crash(),G,.5); seq([(74,1),(78,1),(81,1),(86,2)],G,'sq',.5,.17); seq([50,50,57,50],G,'tri',g=.42,vib=0,echo=False)
for i in range(7): add(mus,dum(),RP+i*B,.75); add(mus,tek(),RP+i*B+S,.3)
seq([(38,4),(39,4),(36,4),(38,2)],RP,'tri',g=.45,vib=0,echo=False); seq([(69,1),(70,1),(72,1),(70,1),(69,1),(66,1),(67,1),(62,3)],RP+.2,'tri',g=.24)
END=synth.DUR-.25; groove(CE,END,1.05); add(mus,crash(),CE,.55); add(mus,crash(),SU+.75,.45)
seq([(74,1),(76,1),(78,1.5),(79,.5),(81,2),(83,1),(81,1), (79,1),(78,1),(76,1.5),(78,.5),(79,2),(78,1),(76,1), (74,1),(78,1),(81,1.5),(83,.5),(86,2),(83,1),(81,1),(79,1),(76,1),(74,2)],CE,'sq',.5,.15)
seq([(66,1),(67,1),(69,1.5),(71,.5),(74,2),(74,1),(74,1), (71,1),(69,1),(67,1.5),(69,.5),(71,2),(69,1),(67,1), (66,1),(69,1),(74,1.5),(74,.5),(78,2),(74,1),(74,1),(71,1),(67,1),(66,2)],CE,'sq',.25,.085,echo=False)
seq(([38,50]*4+[43,55]*2+[45,57]*2+[38,50]*4+[45,57,38,50]),CE,'tri',g=.44,vib=0,gate=.8,echo=False)
# ---- sfx
add(fx,thump(),.55,.5); add(fx,thump(),1.3,.4); add(fx,thump(),.27,.35)
add(fx,whoosh(.35,600,6000),VS-.12,.6); add(fx,boom(),VS+.2,.7)
for i,m in enumerate((74,81,86)): add(fx,env(osc(hz(m),.10 if i<2 else .25,'sq',.5),.001,.05),DU+i*.09,.15)     # "ابدأ"
def punch(p): t=T(.3); return np.tanh((np.sin(2*np.pi*np.cumsum(60+300*np.exp(-t*40))/SR)*np.exp(-t*13)*1.6+filt(crush(noise(.3),6),300,5200)*np.exp(-t*26)*1.8)*p)
for i,h in enumerate(HITS):
    add(fx,whoosh(.16,900,7000),h-.13,.4); add(fx,punch(1.6+.4*i),h,.75+.1*i); [add(fx,env(osc(hz(69+i*3+q),.06,'sq',.5),.001,.02),h+.08+.045*k,.13) for k,q in enumerate((0,4,7,12))]
add(fx,punch(1.2),vt(3.92),.5); add(fx,filt(noise(.35),400,3000)*np.exp(-T(.35)*9),vt(3.95),.35)
add(fx,boom(),KO,1.0); add(fx,punch(2),KO,.5)
for k in range(3): add(fx,env(osc(1568.,.5,'tri'),.001,.2,7)+env(osc(2349.,.5,'sin'),.001,.2,8)*.6,KO+.04+k*.17,.28)   # ring bell
add(fx,thump(),VP,.6); add(fx,chirp(300,1300,.22),VP+.02,.12); add(fx,whoosh(.4,800,6000),VP,.3)
for i in range(16): add(fx,env(osc(hz(66+i),.04,'sq',.5),.001,.01),SL+(VH-SL-.05)*i/16,.09)
add(fx,boom(),VH,1.0); add(fx,thump(),VH,.8); add(fx,whoosh(.7,900,8000),VH+.05,.45); add(fx,net(),G+.08,.55); add(fx,boom(),G+.02,.45)
swish(RP); swish(SU)
g=SEG[14]; rv=lambda s:g[0]+(s-g[2])/(g[3]-g[2])*(g[1]-g[0])
add(fx,thump(),RP+.12,.35); add(fx,boom(),rv(TL['t']['hit']),.6); add(fx,whoosh(1.2,300,3000),rv(6.12),.4); add(fx,net(),CE-.2,.5)
sh=np.zeros(int(1.3*SR))
for i in range(46):
    a=int(rng.uniform(0,.55)**1.6*SR); x=env(osc(rng.uniform(2200,7500),.16,'tri'),.001,.05,rng.uniform(18,45)); sh[a:a+len(x)]+=x*rng.uniform(.1,.4)
add(fx,sh+env(filt(noise(1.3),3000),.001,.4,9)*.8,CE,.5); add(fx,boom(),CE,.7)
for i in range(5): add(fx,env(osc(hz(79+i*2),.07,'sq',.5),.001,.03),CE+.85+.7+i*.12-.0,.12)
for i,q in enumerate((81,86,90,93)): add(fx,env(osc(hz(q),.32 if i==3 else .08,'sq',.5),.001,.08),CE+2.45+i*.07,.16)
add(fx,thump(),SU+.75,.7); add(fx,thump(),SU+1.05,.6); add(fx,horn(.28),G+.35,.16,.3); add(fx,horn(.6),G+.68,.16,.3)
# ---- crowd + mix
n=len(mus); t=np.arange(n)/SR; base=filt(rng.normal(0,1,n),350,1500)+.45*filt(rng.normal(0,1,n),1500,4200); k=np.arange(0,t[-1]+1,.13); lfo=1+.25*np.interp(t,k,rng.uniform(-1,1,len(k)))
X=[0,VS,DU]; Y=[.18,.26,.24]
for h in HITS+[KO]: X+=[h-.02,h+.08,h+.38]; Y+=[.26,.60,.30]
X+=[SL,VH-.05,VH+.02,G-.08,G+.05,G+.5,RP-.05,RP+.05,CE-.2,CE-.05,CE+.05,SU,synth.DUR-.3,synth.DUR]; Y+=[.36,.22,.42,.5,1.25,1.15,.8,.22,.34,.4,1.2,.9,.75,.4]
crowd=base*lfo*np.interp(t,X,Y)*.34
m=filt(mus,None,11000); duck=np.ones(n)
for a in HITS+[KO,VH,G,CE]: duck*=1-.5*np.exp(-np.clip(t-a,0,9)*7)*(t>=a)
gate=np.interp(t,[0,VH-.06,VH-.03,VH,G-.01,G],[1,1,0,0,0,1])
mix=(m*duck*gate*.62)[:,None]+fx*.95+np.stack([crowd,np.roll(crowd,int(.017*SR))],1)*.8; mix=mix[:N]; f=int(.12*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]; mix[:200]*=np.linspace(0,1,200)[:,None]
mix=np.tanh(mix*1.25); mix*=.80/np.abs(mix).max()
o=os.path.join(H,'..','build','audio_cameroon.wav'); os.makedirs(os.path.dirname(o),exist_ok=True)
with wave.open(o,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
print('rms dB',20*np.log10(np.sqrt((mix**2).mean())),'marks',[round(x,2) for x in(VS,DU,*HITS,KO,VP,SL,VH,G,RP,CE,SU,synth.DUR)])
