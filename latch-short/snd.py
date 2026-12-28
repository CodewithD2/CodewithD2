import numpy as np, wave
sr=48000;D=83.3;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
ax=lambda d:np.arange(int(d*sr))/sr
def filt(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);return np.fft.irfft(X,len(x))
def nz(d,lo,hi):x=filt(rng.standard_normal(int(d*sr)),lo,hi);return x/np.abs(x).max()
fx=np.zeros((N,2));mu=np.zeros((N,2))
def put(b,x,t,g=1,p=0):
    i=int(t*sr);x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.sqrt((1-p)/2)*1.41;b[i:i+len(x),1]+=x*g*np.sqrt((1+p)/2)*1.41
def fade(x,a=.005,r=.02):
    n=max(1,int(a*sr));m=max(1,int(r*sr));x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
S=np.sin;P=2*np.pi;E=np.exp
sweep=lambda f:P*np.cumsum(f)/sr
def whoosh(t0,g=.28,p=0,d=.45):
    t=ax(d);e=S(np.pi*(t/d)**.8)**2;k=t/d;put(fx,(nz(d,300,1200)*(1-k)+nz(d,600,3000)*k)*e,t0-.05,g,p)
def thud(t0,g=.6,f=38,cr=.4):t=ax(.8);put(fx,S(sweep(f+56*E(-t*16)))*E(-t*6),t0,g);put(fx,nz(.22,100,1600)*E(-ax(.22)*24),t0,g*cr)
def ding(t0,g=.13,fs=(1568,2093,3136)):
    for k,f in enumerate(fs):t=ax(.9);put(fx,S(P*f*t)*E(-t*5),t0,g/(1+k*.6))
def tick(t0,f=1300,g=.08,p=0):t=ax(.04);put(fx,S(P*f*t)*E(-t*100),t0,g,p)
def drip(t0,g=.12,p=0):d=.09;t=ax(d);put(fx,S(sweep(700+900*t/d+300*R()))*E(-t*38),t0,g,p)
def clank(t0,g=.2):
    for f in(523,1290,2210,3470):t=ax(.5);put(fx,S(P*f*t)*E(-t*(9+f/500)),t0,g/2)
def popp(t0,g=.16,f=420):t=ax(.09);put(fx,S(sweep(f+900*t/.09))*E(-t*30),t0,g)
def bed(t0,d,lo,hi,g,a=.3,r=.4,p=0):put(fx,fade(nz(d,lo,hi),a,r),t0,g,p)
def riser(t0,d,f0,f1,g):t=ax(d);put(fx,fade(np.tanh(1.6*S(sweep(f0+(f1-f0)*(t/d)**2)))*(t/d)**1.4,.01,.08),t0,g)
def boom(t0,g):
    d=2.2;t=ax(d);put(fx,S(sweep(28+60*E(-t*7)))*E(-t*2.1),t0,.95*g);put(fx,nz(d,40,900)*E(-t*2.6),t0,.75*g);put(fx,nz(.5,900,8000)*E(-ax(.5)*9),t0,.35*g)
def down(t0,d=.8,g=.2,f=190):t=ax(d);put(fx,fade(np.tanh(2*S(sweep(f*E(-t*2.6/d*.8)+25)))*(1-t/d),.01,.1),t0,g)
def cheer(t0,d,g):
    for k in range(int(d*16)):t=ax(.05);put(fx,nz(.05,900,3500)*E(-t*60),t0+R()*d,g*(.5+R()),R()-.5)
def zoomin(t):whoosh(t-.25,.35,0,.6);d=.6;q=ax(d);put(fx,fade(S(sweep(90+500*(q/d)**2)),.05,.1),t-.45,.10)

def click(t0,g=.3):
    t=ax(.05);put(fx,nz(.05,1500,8000)*E(-t*130),t0,g);t=ax(.08);put(fx,S(P*190*t)*E(-t*50),t0,g*.8)
def lamp(t0,g=.09,f=1175):
    ding(t0+.03,g,(f,f*1.5));bed(t0,.5,90,300,.05,.01,.3)
def zap(t0,g=.2,n=7):
    for k in range(n):
        d=.03+.07*R();t=ax(d);put(fx,fade((np.sign(S(P*(90+60*R())*t))*.5+nz(d,1500,9000))*E(-t*14),.001,.01),t0+k*.045,g*(.6+.5*R()),R()-.5)
def slam(t0):thud(t0,.65,46);clank(t0,.14);bed(t0,.5,2500,8000,.06,.01,.3)
def gate(t0,o):
    zap(t0-.1,.22,8);d=.3;t=ax(d);f=(180+500*t/d) if o else (680-500*t/d);put(fx,fade(np.tanh(2*S(sweep(f)))*.5+nz(d,400,2500)*.4,.01,.05),t0,.13);thud(t0+(.02 if o else .16),.3,70,.7)


for t,p in((1.95,.2),(4.05,-.3),(7.65,.3),(9.6,-.2),(11.8,.3),(13.35,-.3),(15.4,.2),(18.72,.3),(21.45,-.3),(23.6,.2),(27.05,-.3),(30.55,.3),(34.1,-.3),(36.3,.2),(37.75,.3),(41.2,-.2),(44.3,.3),(47.4,0),(50.35,-.3),(54.7,.3),(57.0,.2),(58.7,-.3),(60.95,.2),(64.7,-.2),(66.0,.3),(69.0,-.3),(71.72,.3),(73.95,-.3),(75.3,.3),(77.2,-.3),(79.2,.2),(81.1,-.2)):whoosh(t,.18,p)
def press(t0,g=.3):thud(t0,g*.7,95);click(t0,g)
def hum(t0,d,g=.03,f=120):t=ax(d);put(fx,fade((S(P*f*t)*.6+S(P*2*f*t)*.3+S(P*3*f*t)*.1)*(1+.15*S(P*7*t)),.04,.08),t0,g)
def flow(t0,d,f0,f1,g=.09):t=ax(d);put(fx,fade(S(sweep(f0+(f1-f0)*t/d))*.5+S(sweep(2*f0+2*(f1-f0)*t/d))*.2,.02,.05),t0,g);[tick(t0+k*.05,f0*2+k*70,.05) for k in range(int(d/.05))]
def on(t0):lamp(t0,.10);click(t0,.10)
def off(t0,g=.16):down(t0,.45,g,240);tick(t0,300,.12)
for T0,f in((.62,120),(1.08,160)):thud(T0,.42,f*.5);clank(T0,.09)
thud(1.56,.35,75);ding(1.58,.09,(1568,2349))
flow(1.68,.6,300,700,.05);popp(2.95,.14,620)
press(4.5);on(4.58);hum(4.6,1.75);click(6.36,.18);off(6.4);popp(6.45,.13,300)
press(8.32,.4);on(8.38);hum(8.4,5.6,.028);[tick(9.8+k*.09,190,.05) for k in range(27)]
click(13.12,.25);zap(13.15,.14,5);t=ax(.75);put(fx,fade(S(sweep(900-650*t/.75))*.5,.01,.1),13.25,.09);zap(14.1,.15,10);off(14.72,.26);thud(14.72,.35,48)
popp(15.97,.16,520);popp(17.92,.18,420)
for k in range(9):t=ax(.28);put(fx,fade(S(P*np.cumsum(420+60*k+500*np.abs(S(P*3*t)))/sr)*E(-t*8),.004,.04),19.05+k*.1,.08,R()*1.4-.7)
zap(19.2,.10,20);riser(19.75,.75,120,500,.08);slam(20.5);boom(20.5,.22);zap(20.6,.13,12)
for k in range(8):t=ax(.16);put(fx,fade(S(P*np.cumsum(620+90*(k%3)+400*t/.16)/sr)*E(-t*12),.004,.03),20.68+k*.1,.06,R()-.5)
slam(22.38);flow(22.55,.45,300,650,.05);popp(22.74,.15,560);popp(22.98,.15,760)
press(24.06);clank(24.12,.16);on(24.14);hum(24.1,.8);click(24.9,.15);off(24.92,.08)
zap(25.05,.24,38);clank(25.1,.18);on(25.12);hum(25.06,1.85);off(26.95,.10)
popp(29.02,.16,500);t=ax(3.6);put(fx,fade(nz(3.6,500,2600)*(.35+.65*(.5+.5*S(P*6*t))),.2,.2),29.1,.035);[tick(30.75+k*.075,420+k*22,.055,k/30-.4) for k in range(26)];clank(32.74,.24);ding(32.77,.11,(988,1482))
press(34.8,.45);flow(35.1,1.1,220,620,.11);clank(36.26,.26);flow(36.38,.55,620,980,.10);on(37.0);thud(37.0,.3,60)
flow(37.76,1.25,500,1250,.13);clank(39.06,.22);ding(39.08,.16,(784,1175,1568))
t=ax(19.0);tr=.55+.45*S(P*1.9*t);put(fx,fade((S(P*98*t)*.6+S(P*196*t)*.35+S(P*294*t)*.15)*tr,.3,.05),39.08,.030)
for k in range(9):tick(39.2+k*.25,1200+(k%4)*180,.06,[-.5,.5][k%2])
popp(40.17,.17,440);click(41.92,.18);bed(41.9,.9,60,180,.10,.1,.2);[thud(T,.26,46) for T in(41.95,42.4)]
ding(43.15,.15,(1047,1319,1568));cheer(43.15,1.0,.07);popp(46.02,.18,660);ding(46.05,.09,(1319,))
down(47.47,.8,.24,360);thud(47.47,.5,42);bed(48.3,2.0,50,160,.12,.4,.2)
for k in range(6):press(51.0+k*.42,.26)
for k in range(4):thud(52.3+k*.42,.13,210);ding(52.3+k*.42,.05,(2093,))
for T0 in(50.7,52.75):t=ax(1.7);put(fx,fade(S(sweep(300+260*S(P*t/3.4)))*.4,.3,.4),T0,.035)
slam(55.72);popp(55.8,.1,520)
press(58.05,.5);zap(58.08,.2,7);off(58.12,.30);clank(58.12,.18);popp(58.88,.18,330);ding(58.9,.07,(659,))
press(59.45);on(59.5);press(59.98);off(60.02,.14);press(60.45);on(60.5)
for k,f in enumerate((523,659,784,1047,1319)):t=ax(1.1);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*3.4),61.12+k*.07,.085)
boom(61.12,.22);cheer(61.15,4.4,.075);popp(63.35,.15,520);popp(63.52,.15,700);slam(65.19);ding(65.21,.14,(988,1482))
riser(66.0,.5,900,200,.08);[popp(66.6+k*.04,.05,480+k*22) for k in range(32)];bed(66.6,1.9,300,2500,.06,.2,.5)
for k,T0 in enumerate((69.83,70.2,70.74,70.9,71.06,71.22)):t=ax(.13);put(fx,fade(S(sweep(700+2600*t/.13))*.6,.003,.03),T0,.13,[-.4,.5,0][k%3]);ding(T0+(.12 if k<2 else .07),.13,(1568+140*k,2349+200*k))
riser(71.95,.95,200,1100,.12);boom(72.93,.32);clank(72.93,.2);ding(73.06,.17,(1047,1568,2093));popp(73.05,.14,560)
for k in range(5):zap(74.0+k*.26,.09,6)
popp(74.24,.15,700);ding(74.34,.14,(2093,3136));[tick(74.45+k*.04,1500+k*30,.05) for k in range(18)]
for k in range(6):popp(75.38+k*.13,.15,520+k*90);t=ax(.14);put(fx,fade(S(sweep(500+k*70+900*t/.14))*.5,.004,.04),75.4+k*.13,.09,k/3-.8)
cheer(75.9,1.3,.05);popp(76.32,.12,620)
down(77.6,.38,.12,600);slam(78.0);boom(78.0,.2);clank(78.02,.16);ding(78.12,.08,(784,1175))
popp(78.92,.12,420)
for k in range(24):t0=79.3+k*.042;t=ax(.16);f=1500-k*38;put(fx,fade(S(sweep(f+500*E(-t*30)))*E(-t*22),.002,.03),t0,.075,[-.6,.5,-.2,.7][k%4]);tick(t0+.02,f*1.5,.035)
down(79.75,.75,.16,420);off(80.24,.26);thud(80.26,.45,45)
for k in range(3):popp(80.25+k*.13,.17,[440,330,392][k])
thud(81.4,.42);ding(81.42,.15)
# ---- music, 112 bpm: light while the puzzle is open, full after the loop closes
B=60/112
def pl(f,d=.35,b=6):t=ax(d);return (S(P*f*t)+.4*S(2*P*f*t)*E(-t*9)+.15*S(3*P*f*t)*E(-t*20))*E(-t*b)*np.minimum(1,t/.004)
n2=lambda m:440*2**((m-69)/12);root=[45,41,48,43];tt=0;k=0
while tt<82.0:
    lvl=1
    if 14.7<tt<17.5 or 34.1<tt<37.0 or 41.7<tt<42.9 or 47.4<tt<50.3 or 57.7<tt<58.6 or 71.7<tt<72.9 or 79.3<tt:lvl=0
    elif tt<14.7 or 17.5<=tt<21.5 or 27<tt<34.2:lvl=.6
    r=root[(k//8)%4];mi=(k//8)%4==0;ch=[0,3 if mi else 4,7,12]
    if lvl:
        if k%4 in(0,3):put(mu,pl(n2(r-12 if r>43 else r),.4,5),tt,.34*lvl)
        put(mu,pl(n2(r+24+ch[[0,2,1,3,2,1,3,2][k%8]]),.25,13),tt,.13,[-.4,.4][k%2])
        if lvl==1:
            if k%2:put(mu,nz(.05,5000,12000)*E(-ax(.05)*80),tt,.05,.2)
            if k%4==0:t=ax(.16);put(mu,S(sweep(48+90*E(-t*45)))*E(-t*16),tt,.36)
            if k%4==2:t=ax(.12);put(mu,nz(.12,1200,6000)*E(-t*32),tt,.10)
            if (37<tt<47 or 60.9<tt) and k%2==0:put(mu,pl(n2(r+36+ch[[2,1,3,2][(k//2)%4]]),.5,7),tt,.07,.3)
    tt+=B/2;k+=1
for f in(440,554,659,880):t=ax(1.1);put(mu,fade(S(P*f*t)*E(-t*3),.004,.2),81.4,.09)
w=wave.open('vall.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
v=v*(10**(-17.8/20)/np.sqrt(np.mean(v**2)));mix=v[:,None]+mu*.48*(1-.5*k)[:,None]+fx*.74*(1-.55*k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'music',db(mu*.48*(1-.5*k)[:,None]),'fx',db(fx*.74*(1-.55*k)[:,None]))
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
