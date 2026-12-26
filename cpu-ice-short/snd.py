import numpy as np, wave
sr=48000;N=int(13*sr);rng=np.random.default_rng(3)
def ax(d):return np.arange(int(d*sr))/sr
def filt(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);X*=1/(1+(lo/np.maximum(f,1))**4)*1/(1+(f/hi)**4);return np.fft.irfft(X,len(x))
def nz(d,lo,hi):x=filt(rng.standard_normal(int(d*sr)),lo,hi);return x/np.abs(x).max()
fx=np.zeros((N,2));mu=np.zeros((N,2))
def put(b,x,t,g=1,p=0):
    i=int(t*sr);x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.sqrt((1-p)/2)*1.41;b[i:i+len(x),1]+=x*g*np.sqrt((1+p)/2)*1.41
def fade(x,a=.005,r=.02):
    n=int(a*sr);m=int(r*sr);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def whoosh(d=.45,lo=300,hi=3000):
    t=ax(d);e=np.sin(np.pi*(t/d)**.8)**2;a=nz(d,lo,hi*.4);b=nz(d,lo*2,hi);k=t/d;return (a*(1-k)+b*k)*e
for t,g,p in[(.62,.30,-.4),(2.0,.30,.4),(2.86,.30,.3),(3.6,.26,-.3),(6.24,.30,.2),(7.78,.32,-.2),(9.1,.32,.4),(10.36,.28,0)]:put(fx,whoosh(),t-.05,g,p)
# crane chain creaks
for k in range(9):
    d=.09;t=ax(d);put(fx,np.sin(2*np.pi*(1500+400*rng.random())*t)*np.exp(-t*55)+.6*np.sin(2*np.pi*2730*t)*np.exp(-t*70),.05+k*.145,.05,.3)
t=ax(1.3);put(fx,fade(np.sin(2*np.pi*(95+10*np.sin(2*np.pi*3*t))*t)*.6+nz(1.3,80,300)*.5,.1,.2),.05,.07)
# landing: thud + ice crackle + frost hiss
t=ax(.9);thud=np.sin(2*np.pi*(38*t+28*(1-np.exp(-t*16))/16*2))*np.exp(-t*5.5);put(fx,thud,1.42,.75);put(fx,nz(.25,100,1500)*np.exp(-ax(.25)*22),1.42,.5)
for k in range(16):
    d=.03;t=ax(d);put(fx,nz(d,2500,9000)*np.exp(-t*160),1.44+rng.random()*.45,.16*rng.random()+.05,rng.random()*1.4-.7)
put(fx,nz(.8,3000,9000)*np.exp(-ax(.8)*5),1.45,.10)
# render button + progress ticks + power hum
for f,o in((880,0),(1320,.07)):t=ax(.16);put(fx,np.sin(2*np.pi*f*t)*np.exp(-t*20),2.2+o,.20)
for k in range(9):t=ax(.03);put(fx,np.sin(2*np.pi*(1200+k*60)*t)*np.exp(-t*110),2.42+k*.055,.08)
d=.95;t=ax(d);ph=2*np.pi*np.cumsum(55+130*(t/d)**2)/sr;put(fx,fade(np.tanh(2*np.sin(ph))*(t/d)**1.5,.01,.12),2.6,.14)
# gauge falls + bell
d=.35;t=ax(d);put(fx,np.sin(2*np.pi*np.cumsum(900*np.exp(-t*4))/sr)*np.exp(-t*4),3.78,.16)
for f,g in((1568,.16),(2093,.12),(3136,.05)):t=ax(.9);put(fx,np.sin(2*np.pi*f*t)*np.exp(-t*5),4.12,g)
for k in range(8):t=ax(.05);put(fx,nz(.05,900,3500)*np.exp(-t*60),4.1+k*.115+rng.random()*.03,.10,rng.random()-.5)
# melting sizzle + drips
d=2.6;t=ax(d);put(fx,fade(nz(d,3500,10000)*(1+.5*np.sin(2*np.pi*7*t)),.3,.8),6.3,.055)
for k in range(13):
    d=.09;t=ax(d);put(fx,np.sin(2*np.pi*np.cumsum(700+900*t/d+300*rng.random())/sr)*np.exp(-t*38),6.4+k*.115+rng.random()*.04,.13,rng.random()*1.4-.7)
# flood
d=3.3;t=ax(d);e=np.minimum(1,t/.5)*np.where(t<1.6,1,np.maximum(.35,1-(t-1.6)));put(fx,fade((nz(d,90,700)*.8+nz(d,700,4500)*.4)*e,.02,.15),7.65,.36)
# electricity
for k in range(26):
    d=.03+.09*rng.random();t=ax(d);f=90+60*rng.random();z=np.sign(np.sin(2*np.pi*f*t))*.5+nz(d,1500,9000);put(fx,fade(z*np.exp(-t*14),.001,.01),9.22+k*.057+rng.random()*.03,.15+.12*rng.random(),rng.random()*1.4-.7)
d=1.4;t=ax(d);put(fx,fade(np.tanh(3*np.sin(2*np.pi*100*t))*(rng.random(len(t)//2400+1).repeat(2400)[:len(t)]>.4),.05,.05),9.25,.07)
# explosion
d=2.2;t=ax(d);boom=np.sin(2*np.pi*np.cumsum(28+60*np.exp(-t*7))/sr)*np.exp(-t*2.1);put(fx,boom,10.72,.95);put(fx,nz(d,40,900)*np.exp(-t*2.6),10.72,.75);put(fx,nz(.5,900,8000)*np.exp(-ax(.5)*9),10.72,.35)
d=1.0;t=ax(d);put(fx,fade(np.tanh(1.5*np.sin(2*np.pi*np.cumsum(420*np.exp(-t*2.6)+30)/sr))*(1-t/d),.02,.1),10.95,.13)
# embers under the last shot
d=1.3;t=ax(d);put(fx,fade(np.sin(2*np.pi*55*t)*.7+np.sin(2*np.pi*82.5*t)*.4+nz(d,60,250)*.4,.5,.35),11.7,.20)
for k in range(12):t=ax(.02);put(fx,nz(.02,2000,8000)*np.exp(-t*200),11.95+rng.random()*.95,.09,rng.random()-.5)
# music: playful pizzicato + bass, 112 bpm
B=60/112;S=[(0,9),(1,5),(2,0),(3,7)]
def pl(f,d=.35,b=6):t=ax(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*9)+.15*np.sin(6*np.pi*f*t)*np.exp(-t*20))*np.exp(-t*b)*np.minimum(1,t/.004)
root=[45,41,48,43];n2=lambda m:440*2**((m-69)/12);tt=0;k=0
while tt<10.6:
    r=root[(k//8)%4];mi=(k//8)%4==0
    if k%4 in(0,3):put(mu,pl(n2(r-12 if r>43 else r),.4,5),tt,.34)
    ch=[0,3 if mi else 4,7,12];put(mu,pl(n2(r+24+ch[[0,2,1,3,2,1,3,2][k%8]]),.25,13),tt,.13,[-.4,.4][k%2])
    if k%2:put(mu,nz(.05,5000,12000)*np.exp(-ax(.05)*80),tt,.05,.2)
    if k%4==0:t=ax(.16);put(mu,np.sin(2*np.pi*np.cumsum(48+90*np.exp(-t*45))/sr)*np.exp(-t*16),tt,.36)
    tt+=B/2;k+=1
# rewind: play what was just heard backwards and fast, with tape squeal
a,b=int(5.40*sr),int(6.24*sr);src=(mu+fx)[int(2.9*sr):int(5.42*sr)][::-1];idx=np.linspace(0,len(src)-1,b-a).astype(int);mu[a:b]=src[idx]*.8
d=.84;t=ax(d);sq=np.sin(2*np.pi*np.cumsum(1500+900*np.sin(2*np.pi*2.3*t)+500*np.sin(2*np.pi*13*t))/sr);put(fx,fade(sq*.5+nz(d,1500,7000)*.5,.02,.04),5.40,.10)
mu*=np.interp(np.arange(N)/sr,[0,7.6,9.2,10.3,10.7,10.74],[1,1,1.1,1.1,1,0])[:,None]
w=wave.open('vo.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=filt(v,80,15000);env=np.sqrt(np.convolve(v**2,np.ones(4800)/4800,'same'));duck=1-.5*np.clip(env/.08,0,1)
v=np.tanh(v*1.5)*.8
mix=v[:,None]*.95+mu*.42*duck[:,None]+fx*.62*(1-.35*np.clip(env/.08,0,1))[:,None]
mix=np.tanh(mix*.9);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
db=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print('voice',db(v),'music',db(mu*.42),'fx',db(fx*.62))
