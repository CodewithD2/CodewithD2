import numpy as np, wave
sr=48000;D=102.1;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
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


for k,t in enumerate([2.72, 5.45, 7.85, 10.85, 15.1, 16.5, 21.35, 23.6, 26.05, 28.05, 31.0, 33.05, 34.7, 36.2, 39.8, 41.8, 44.4, 47.35, 51.85, 55.4, 60.4, 64.35, 66.5, 68.2, 70.6, 72.45, 77.15, 80.45, 84.35, 86.95, 88.7, 92.3, 94.05, 96.3, 98.55, 100.05]):whoosh(t,.17,[.25,-.25][k%2])
def press(t0,g=.3):thud(t0,g*.7,95);click(t0,g)
def hum(t0,d,g=.03,f=120):t=ax(d);put(fx,fade((S(P*f*t)*.6+S(P*2*f*t)*.3+S(P*3*f*t)*.1)*(1+.15*S(P*7*t)),.04,.08),t0,g)
def flow(t0,d,f0,f1,g=.09):t=ax(d);put(fx,fade(S(sweep(f0+(f1-f0)*t/d))*.5+S(sweep(2*f0+2*(f1-f0)*t/d))*.2,.02,.05),t0,g);[tick(t0+k*.05,f0*2+k*70,.05) for k in range(int(d/.05))]
def on(t0):lamp(t0,.10);click(t0,.10)
def off(t0,g=.16):down(t0,.45,g,240);tick(t0,300,.12)

def engine(t0,d,g=.05):
    t=ax(d);f=72+14*S(P*.35*t);put(fx,fade(np.tanh(1.8*(S(sweep(f))+.5*S(sweep(2*f+3))))*.5+nz(d,200,1400)*.18,.15,.2),t0,g)
def sweepn(t0,f0,f1,d=.16,g=.1,p=0):t=ax(d);put(fx,fade(S(sweep(f0+(f1-f0)*t/d))*.6,.004,.03),t0,g,p)
def giggle(t0,n,f=520,g=.07):
    for k in range(n):sweepn(t0+k*.09,f+60*(k%4),f+60*(k%4)+260,.12,g,R()-.5)
engine(0,2.75,.07);bed(0,2.8,300,2500,.04,.2,.4);thud(.86,.35,60);ding(.88,.10,(784,1175,1568))
popp(2.95,.14,520);[ding(3.45+k*.22,.07+.015*k,(1200+160*k,1800+240*k)) for k in range(5)];click(4.88,.34);down(4.92,.35,.16,500);popp(5.1,.14,300)
sweepn(6.55,300,130,.55,.10);slam(7.15);boom(7.15,.2);cheer(7.2,.8,.05)
popp(9.05,.16,440);giggle(8.8,11,480,.045)
slam(11.18);giggle(11.95,9,560,.07);ding(12.42,.16,(988,1482));popp(12.42,.14,600)
[sweepn(13.3+k*.03,900-30*k,300,.3,.05,k/5-.8) for k in range(9)];off(13.62,.2);popp(13.62,.15,300)
ding(14.4,.08,(784,1175));giggle(14.85,8,620,.05);thud(15.42,.5,50);down(15.42,.4,.12,300)
flow(16.7,.6,260,520,.05);[tick(17.42+k*.143,900,.10) for k in range(10)]
for k in range(9):sweepn(18.96+k*.11,700+40*k,1500+40*k,.16,.08,.5-k*.12);
down(19.5,.9,.14,420);popp(19.57,.14,330);click(20.4,.12)
thud(22.42,.5,70);clank(22.42,.08);popp(22.62,.12,700);slam(22.95);zap(22.97,.14,6);thud(23.3,.3,80)
press(23.92,.4);on(23.95);hum(23.95,.95,.03);giggle(24.0,10,560,.07);press(24.96,.35);off(24.98,.12);clank(24.98,.2);ding(25.42,.14,(988,1482))
[thud(25.05+k*.18,.10,120,.2) for k in range(3)];ding(27.3,.13,(1047,1319,1568));popp(26.3,.13,620)
popp(29.3,.14,420);[tick(29.5+k*.2,500,.06) for k in range(7)];down(30.65,.45,.12,200)
[tick(31.3+k*.03,700+k*24,.05,R()*1.4-.7) for k in range(46)];riser(31.7,1.05,150,700,.09);ding(32.75,.12,(1047,1568))
[sweepn(33.25+k*.05,300+R()*600,500+R()*900,.18,.05,R()*1.6-.8) for k in range(26)];bed(33.2,1.5,300,1800,.05,.3,.2)
bed(34.9,1.4,200,1200,.06,.2,.3);sweepn(34.95,520,180,1.1,.05);popp(35.3,.12,360)
slam(36.9);[flow(37.8+k*.09,.4,240+40*k,420+40*k,.035) for k in range(6)]
[click(38.76+k*.17,.16) for k in range(6)];[tick(38.78+k*.17,900+110*k,.10) for k in range(6)]
[flow(39.95+k*.09,.4,300+50*k,620+50*k,.03) for k in range(5)];on(40.8);zap(40.8,.10,5);giggle(40.9,8,600,.06);ding(42.0,.10,(784,1175))
click(43.98,.24);on(44.0);zap(44.2,.08,5)
for k in range(4):sweepn(45.05+k*.12,900,420,.3,.10,k*.3-.4)
t=ax(3.0);put(fx,fade(S(sweep(220+40*S(P*.6*t)))*.4,.4,.5),46.4,.05);popp(46.6,.17,400);[tick(46.7+k*.4,1500,.05,R()-.5) for k in range(7)]
popp(47.75,.13,480);popp(48.55,.13,640);popp(49.45,.10,520)
[tick(49.5+k*.25,1050,.045) for k in range(9)];sweepn(49.9,500,560,.2,.05);down(50.9,.4,.09,170)
slam(54.2);boom(54.2,.12);[sweepn(54.78+k*.12,600,900,.1,.08,[-.6,.6][k%2]) for k in range(4)];popp(54.76,.12,560)
flow(55.8,1.0,180,440,.10);tick(56.9,1400,.12)
click(57.45,.16);sweepn(57.5,440,500,.22,.12);zap(57.95,.16,6);flow(57.95,.4,480,980,.12);ding(58.35,.16,(1047,1568));off(59.02,.08)
sweepn(59.12,440,380,.22,.12);zap(59.55,.16,6);flow(59.55,.35,380,140,.12);off(59.9,.2)
flow(60.45,.25,180,440,.06);sweepn(61.0,440,500,.2,.10);zap(61.6,.14,6);flow(61.6,.4,480,980,.11)
giggle(61.8,16,560,.06);ding(63.2,.17,(1047,1319,1568))
engine(64.5,2.15,.07);ding(64.8,.09,(784,988,1175,1568));thud(65.5,.3,60)
down(66.66,1.1,.24,300);thud(66.68,.5,46);[zap(66.8+k*.33,.09,3) for k in range(5)]
boom(68.55,.42);clank(68.55,.26);[clank(68.8+R()*.8,.05+.06*R()) for k in range(9)]
[popp(69.5+k*.045,.07,700-k*14) for k in range(26)];[thud(69.65+k*.07,.12,70+R()*40,.8) for k in range(13)];down(69.7,1.0,.14,220)
[popp(70.95+k*.12,.16,[440,520,390][k]) for k in range(3)];sweepn(72.1,900,160,.55,.13)
hum(72.7,1.2,.012,90)
for k in range(9):sweepn(74.05+k*.27,1300,760,.14,.09,.5-k*.1);tick(74.15+k*.27,2100,.05)
down(75.4,1.2,.14,300);off(76.4,.28);thud(76.42,.35,46)
popp(78.7,.13,520);click(78.75,.16);zap(79.0,.10,5);flow(79.02,.5,420,860,.09);ding(79.5,.12,(988,1482))
for k in range(28):T0=80.7+k*.13;click(T0,.10);sweepn(T0,520+70*(k%6),760+70*(k%6),.10,.07,(k%6)/4-.6)
popp(82.12,.16,520);popp(82.72,.16,680);popp(82.95,.10,840)
for k,f in enumerate((523,659,784,1047,1319)):t=ax(1.1);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*3.4),84.65+k*.07,.085)
boom(84.65,.2);cheer(84.7,2.2,.08);slam(86.25);ding(86.27,.15,(988,1482,1976));slam(87.2);ding(87.5,.09,(1047,1568))
[tick(89.0+k*.026,520+k*17,.05,R()*1.4-.7) for k in range(115)];riser(89.8,2.25,120,900,.11);boom(92.05,.22);ding(92.08,.16,(1047,1568,2093))
slam(93.15);ding(93.2,.14,(988,1482))
for k,T0 in enumerate((94.35,94.62,94.88)):slam(T0);ding(T0+.02,.09,(784*1.19**(k+1),))
ding(95.56,.18,(1047,1319,1568,2093));boom(95.56,.18);cheer(95.6,.9,.05)
[zap(96.7+k*.42,.08,4) for k in range(5)];bed(96.6,2.1,1500,7000,.025,.2,.3);down(98.7,.6,.10,240);ding(99.35,.12,(1319,));popp(99.35,.13,520)
thud(100.2,.42);ding(100.22,.15)
# ---- music, 112 bpm: light while the puzzle is open, full after the loop closes
B=60/112
def pl(f,d=.35,b=6):t=ax(d);return (S(P*f*t)+.4*S(2*P*f*t)*E(-t*9)+.15*S(3*P*f*t)*E(-t*20))*E(-t*b)*np.minimum(1,t/.004)
n2=lambda m:440*2**((m-69)/12);root=[45,41,48,43];tt=0;k=0
while tt<100.6:
    lvl=1
    if 15.3<tt<16.6 or 46.4<tt<47.5 or 49.4<tt<52.0 or 66.6<tt<77.2 or 99.8<tt:lvl=0
    elif 2.9<tt<7.1 or 18.9<=tt<22.4 or 28.2<tt<31.2 or 41.9<tt<46.4 or 47.5<=tt<49.4 or 96.4<tt:lvl=.6
    r=root[(k//8)%4];mi=(k//8)%4==0;ch=[0,3 if mi else 4,7,12]
    if lvl:
        if k%4 in(0,3):put(mu,pl(n2(r-12 if r>43 else r),.4,5),tt,.34*lvl)
        put(mu,pl(n2(r+24+ch[[0,2,1,3,2,1,3,2][k%8]]),.25,13),tt,.13,[-.4,.4][k%2])
        if lvl==1:
            if k%2:put(mu,nz(.05,5000,12000)*E(-ax(.05)*80),tt,.05,.2)
            if k%4==0:t=ax(.16);put(mu,S(sweep(48+90*E(-t*45)))*E(-t*16),tt,.36)
            if k%4==2:t=ax(.12);put(mu,nz(.12,1200,6000)*E(-t*32),tt,.10)
            if (24<tt<28 or 54<tt<66 or 84.6<tt) and k%2==0:put(mu,pl(n2(r+36+ch[[2,1,3,2][(k//2)%4]]),.5,7),tt,.07,.3)
    tt+=B/2;k+=1
for f in(440,554,659,880):t=ax(1.1);put(mu,fade(S(P*f*t)*E(-t*3),.004,.2),100.2,.09)
w=wave.open('vc.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
v=v*(10**(-17.8/20)/np.sqrt(np.mean(v**2)));mix=v[:,None]+mu*.48*(1-.5*k)[:,None]+fx*.74*(1-.55*k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'music',db(mu*.48*(1-.5*k)[:,None]),'fx',db(fx*.74*(1-.55*k)[:,None]))
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
