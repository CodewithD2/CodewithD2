"""Shared chiptune + stadium-sfx synth. An episode script adds to mus / fx, then calls its own mix."""
import numpy as np, wave, os
from scipy.signal import butter, sosfilt
SR=44100; DUR=float(os.environ.get('PG_DUR','16.6')); N=int(SR*DUR); rng=np.random.RandomState(7)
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
# ------------------------------------------------ sfx
def thump(p=1): t=T(.25); return env(np.sin(2*np.pi*np.cumsum(70+260*np.exp(-t*50))/SR),.001,.05,16)*1.1*p+np.pad(env(filt(noise(.05),500,5000),.001,.02,70),(0,len(t)-int(.05*SR)))*.9
def boom(): t=T(.9); x=np.sin(2*np.pi*np.cumsum(38+190*np.exp(-t*16))/SR)*np.exp(-t*4.5); n=filt(crush(noise(.9),5),None,3500)*np.exp(-t*9); return np.tanh((x*1.5+n)*1.5)
def whoosh(d=.4,lo=500,hi=5000): n=noise(d); t=np.linspace(0,1,len(n)); return filt(n,lo,hi)*np.sin(np.pi*t**.7)**2
def net(): return sum(np.pad(env(filt(noise(.05),2500,9000),.001,.02,50),(i*1234,(8-i)*1234))*(1-i/9) for i in range(8))
def chirp(a,b,d,du=.5): return env(osc(np.linspace(a,b,int(d*SR)),d,'sq',du),.002,.03)
def swish(t): add(fx,whoosh(.36,1200,9000),t-.18,.5); add(fx,chirp(300,1500,.18),t-.1,.07)
def horn(d): t=T(d); return env(filt(sum(osc(f,d,'saw') for f in(311,392,466))/3,300,4200),.02,.1)
