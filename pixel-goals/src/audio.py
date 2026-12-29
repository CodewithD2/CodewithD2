"""Chiptune score + synthesized stadium sfx, timed to scene.js. Writes build/audio.wav"""
import numpy as np, wave, os
from scipy.signal import butter, sosfilt
SR=44100; DUR=16.6; N=int(SR*DUR); rng=np.random.RandomState(7)
mus=np.zeros(N+SR*3); fx=np.zeros((N+SR*3,2)); crowd=np.zeros(N+SR*3)
def T(d): return np.arange(int(d*SR))/SR
def add(buf,x,t,g=1,pan=0):
    i=int(t*SR); 
    if buf.ndim==2: buf[i:i+len(x),0]+=x*g*(1-max(0,pan)); buf[i:i+len(x),1]+=x*g*(1+min(0,pan))
    else: buf[i:i+len(x)]+=x*g
def filt(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
def osc(f,d,k='sq',duty=.5,vib=0):
    t=T(d); f=np.broadcast_to(f,t.shape) if np.ndim(f)==0 else f
    ph=np.cumsum(f*(1+vib*np.sin(2*np.pi*6*t)*np.clip(t*6-.5,0,1)))/SR; p=ph%1
    return {'sq':np.where(p<duty,1.,-1.),'tri':np.round((4*np.abs(p-.5)-1)*8)/8,'saw':2*p-1,'sin':np.sin(2*np.pi*ph)}[k]
def env(x,a=.004,r=.05,dec=None):
    n=len(x); e=np.ones(n); A=int(a*SR); e[:A]=np.linspace(0,1,A); R=min(n,int(r*SR)); e[-R:]*=np.linspace(1,0,R)
    if dec: e*=np.exp(-np.arange(n)/SR*dec)
    return x*e
def hz(m): return 440*2**((m-69)/12)
def noise(d): return rng.uniform(-1,1,int(d*SR))
def crush(x,h=4): return np.repeat(x[::h],h)[:len(x)]
# ------------------------------------------------ drums
def dum(): t=T(.22); return env(np.sin(2*np.pi*np.cumsum(55+130*np.exp(-t*38))/SR),.001,.05,13)
def tek(): return env(filt(crush(noise(.07),3),1800,9000),.001,.02,60)+env(osc(900.,.07,'tri'),.001,.02,70)*.5
def snare(): return env(crush(noise(.16),4),.001,.04,24)*.8+env(osc(190.,.16,'tri'),.001,.04,26)*.6
def hat(): return env(filt(noise(.04),6500),.001,.01,110)
def crash(): return env(filt(crush(noise(1.2),2),2500),.001,.4,3.6)
B=.4; S=B/2   # 150 bpm, eighths
def groove(t0,t1,g=1,full=True):   # maqsoum: D T - T D - T -
    i=0;t=t0
    while t<t1-.02:
        k='DT-TD-T-'[i%8]
        if k=='D': add(mus,dum(),t,.95*g)
        if k=='T': add(mus,tek(),t,.55*g)
        if full:
            add(mus,hat(),t,.16*g); add(mus,hat(),t+S/2,.10*g)
            if i%8==4: add(mus,snare(),t,.30*g)
        i+=1;t+=S
def seq(notes,t0,k='sq',duty=.25,g=.2,step=S,vib=.006,gate=.92,oct=0,echo=True):
    t=t0
    for n in notes:
        m,l=n if isinstance(n,tuple) else (n,1); d=l*step
        if m is not None:
            x=env(osc(hz(m+oct),d*gate,k,duty,vib),.004,.03,2.2); add(mus,x,t,g)
            if echo: add(mus,x,t+S*1.5,g*.28)
        t+=d
# ------------------------------------------------ score (hijaz on D)
groove(0,4.7)
bass=[38,38,50,38,38,38,51,50, 38,38,50,38,36,36,48,39]
seq((bass*2)[:23],0,'tri',g=.42,oct=0,vib=0,gate=.8,echo=False)
seq([(62,1),(63,1),(66,2),(67,1),(66,1),(63,2),(62,1),(63,1),(66,1),(67,1),(69,2),(67,1),(66,1), (69,1),(70,1),(69,1),(67,1),(66,1),(67,1),(63,1)],0,'sq',.25,.15,oct=12)
for i in range(46): add(mus,env(osc(hz([50,54,57,62][i%4]+12),S/2*.8,'sq',.125),.002,.02),i*S/2,.045)
# slow-mo: heart beat + riser, then nothing until the strike
for i,t in enumerate([4.75,5.15,5.5,5.80,6.04]): add(mus,env(dum(),.001,.05),t,.8); add(mus,env(dum(),.001,.05),t+.13,.45)
t=T(1.42); add(mus,env(osc(140*2**(t/1.42*2.6),1.42,'sq',.25),.05,.02)*np.linspace(.15,1,len(t)),4.8,.13)
add(mus,env(filt(noise(1.42),1200,7000),.6,.02)*np.linspace(0,1,len(t))**2,4.8,.35)
for i in range(21): add(fx,env(osc(hz(64+i),.045,'sq',.5),.001,.01),4.8+1.42*i/21,.10)
# goal
G=7.14
groove(G,8.25,1.05); add(mus,crash(),G,.5)
seq([(74,1),(78,1),(81,1),(86,2)],G,'sq',.5,.17); seq([(50,1),(50,1),(57,1),(50,3)],G,'tri',g=.42,vib=0,echo=False)
# replay: half-time
for i in range(7): add(mus,dum(),8.25+i*B,.75); add(mus,tek(),8.25+i*B+S,.3)
seq([(38,4),(39,4),(36,4),(38,2)],8.25,'tri',g=.45,vib=0,echo=False)
seq([(69,1),(70,1),(69,1),(66,1),(67,2),(66,1),(63,1),(62,3)],8.45,'tri',g=.24)
# victory (starts on the shatter)
V=11.15; groove(V,16.35,1.05); add(mus,crash(),V,.55); add(mus,crash(),V+3.0,.4)
seq([(74,1),(74,.5),(74,.5),(78,1),(81,1),(79,1),(78,1),(79,1),(81,1), (83,1.5),(81,.5),(79,1),(78,1),(76,1),(78,1),(79,2), (81,1),(81,.5),(81,.5),(83,1),(81,1),(79,1),(78,1),(76,1),(74,3)],V,'sq',.5,.15)
seq([(66,1),(66,.5),(66,.5),(69,1),(74,1),(71,1),(69,1),(71,1),(74,1), (74,1.5),(74,.5),(71,1),(69,1),(67,1),(69,1),(71,2), (74,1),(74,.5),(74,.5),(74,1),(74,1),(71,1),(69,1),(67,1),(66,3)],V,'sq',.25,.085,echo=False)
seq([38,50,38,50,43,55,43,50, 43,55,43,55,45,57,45,57, 38,50,38,50,45,57,45,57,38,50],V,'tri',g=.44,vib=0,gate=.8,echo=False)
# ------------------------------------------------ sfx
def thump(p=1): t=T(.25); return env(np.sin(2*np.pi*np.cumsum(70+260*np.exp(-t*50))/SR),.001,.05,16)*1.1*p+np.pad(env(filt(noise(.05),500,5000),.001,.02,70),(0,len(t)-int(.05*SR)))*.9
def boom(): t=T(.9); x=np.sin(2*np.pi*np.cumsum(38+190*np.exp(-t*16))/SR)*np.exp(-t*4.5); n=filt(crush(noise(.9),5),None,3500)*np.exp(-t*9); return np.tanh((x*1.5+n)*1.5)
def whoosh(d=.4,lo=500,hi=5000): n=noise(d); t=np.linspace(0,1,len(n)); return filt(n,lo,hi)*np.sin(np.pi*t**.7)**2
def net(): return sum(np.pad(env(filt(noise(.05),2500,9000),.001,.02,50),(i*1234,(8-i)*1234))*(1-i/9) for i in range(8))
def chirp(a,b,d,du=.5): return env(osc(np.linspace(a,b,int(d*SR)),d,'sq',du),.002,.03)
add(fx,thump(),.62,.85); add(fx,whoosh(.9,700,4000),.64,.25)
for t,p in((3.3,66),(4.35,71)):
    add(fx,thump(),t,.7); [add(fx,env(osc(hz(p+q),.07,'sq',.5),.001,.02),t+.05*i,.16) for i,q in enumerate((0,4,7,12))]
add(fx,boom(),6.25,1.0); add(fx,thump(),6.25,.8); add(fx,whoosh(.8,900,8000),6.3,.45)
add(fx,net(),7.23,.55); add(fx,boom(),7.16,.45)
def swish(t): add(fx,whoosh(.36,1200,9000),t-.18,.5); add(fx,chirp(300,1500,.18),t-.1,.07)
swish(8.25); swish(14.15)
r=8.25+(.38/1.32)*2.9; add(fx,boom(),r,.6); add(fx,whoosh(1.3,300,3000),r+.05,.4); add(fx,net(),10.95,.5)
sh=np.zeros(int(1.3*SR)); 
for i in range(46):
    a=int(rng.uniform(0,.55)**1.6*SR); x=env(osc(rng.uniform(2200,7500),.16,'tri'),.001,.05,rng.uniform(18,45)); sh[a:a+len(x)]+=x*rng.uniform(.1,.4)
sh+=env(filt(noise(1.3),3000),.001,.4,9)*.8; add(fx,sh,11.15,.5); add(fx,boom(),11.15,.7)
for i in(0,1): add(fx,env(osc(118.,.12,'sq',.5),.002,.02),11.92+i*.17,.22)           # "failed" buzz
for i in range(8): add(fx,env(osc(hz(74+i*2),.05,'sq',.5),.001,.02),12.5+i*.1,.12)      # transfer
for i,q in enumerate((81,86,90,93)): add(fx,env(osc(hz(q),.3 if i==3 else .08,'sq',.5),.001,.08),13.35+i*.07,.15)
add(fx,thump(),14.45,.7); add(fx,thump(),14.75,.6)
for i in range(11): add(fx,env(osc(1250.,.025,'sq',.5),.001,.008),.3+i*.45,.05)       # loading ticks
def horn(d): t=T(d); return env(filt(sum(osc(f,d,'saw') for f in(311,392,466))/3,300,4200),.02,.1)
add(fx,horn(.28),7.55,.16,.3); add(fx,horn(.6),7.88,.16,.3)
# crowd: filtered noise with syllable-like modulation + whistles
n=len(crowd); t=np.arange(n)/SR; base=filt(rng.normal(0,1,n),350,1500)+.45*filt(rng.normal(0,1,n),1500,4200)
lfo=1+.25*np.interp(t,np.arange(0,t[-1]+1,.13),rng.uniform(-1,1,len(np.arange(0,t[-1]+1,.13))))
lvl=np.interp(t,[0,3.2,4.7,6.2,6.27,7.05,7.18,7.6,8.2,8.3,10.9,11.1,11.2,12,14,16.2,16.6],[.16,.2,.32,.22,.40,.48,1.25,1.15,.8,.22,.34,.4,1.2,.9,.8,.75,.4])
crowd=base*lfo*lvl*.34
chant=np.zeros(n)
for v0 in range(14):
    f=hz(rng.choice([50,57,62]))*rng.uniform(.975,1.025); x=2*((f*t*(1+.004*np.sin(2*np.pi*rng.uniform(4,6)*t+v0)))%1)-1; chant+=x
chant=filt(chant,450,1100)*np.interp(t,[0,7.14,7.25,8.1,8.25,11.15,11.3,16.2,16.6],[0,0,1,.7,0,0,.7,.5,0])*(.6+.4*np.sign(np.sin(2*np.pi*t/(2*B)))); crowd+=chant*.03
# ------------------------------------------------ mix
m=filt(mus,None,11000); duck=np.ones(n)
for a in(6.25,7.14,11.15): duck*=1-.55*np.exp(-np.clip(t-a,0,9)*6)*(t>=a)
gate=np.interp(t,[0,6.17,6.2,6.25,7.13,7.14],[1,1,0,0,0,1]); 
wide=np.stack([crowd,np.roll(crowd,int(.017*SR))],1)
mix=(m*duck*gate*.62)[:,None]+fx*.95+wide*.8; mix=mix[:N]; mix[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]; mix[:200]*=np.linspace(0,1,200)[:,None]
mix=np.tanh(mix*1.25); mix*=.80/np.abs(mix).max()
o=os.path.join(os.path.dirname(__file__),'..','build','audio.wav'); os.makedirs(os.path.dirname(o),exist_ok=True)
with wave.open(o,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
print('rms dB',20*np.log10(np.sqrt((mix**2).mean())))
