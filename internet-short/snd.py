import numpy as np, wave
sr=48000;D=92.5;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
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


for k,t in enumerate([1.62, 4.3, 5.95, 9.8, 12.35, 13.45, 14.8, 18.7, 21.75, 27.75, 30.45, 33.2, 36.3, 38.5, 41.0, 42.85, 46.55, 50.35, 53.6, 55.45, 57.0, 59.72, 62.55, 64.65, 67.6, 70.1, 72.9, 74.4, 75.75, 77.1, 80.35, 82.95, 84.1, 85.95, 88.45, 89.95]):whoosh(t,.17,[.25,-.25][k%2])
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
popp(.05,.16,520);ding(1.35,.08,(1047,1568));popp(1.6,.10,300);down(2.35,.5,.18,240);popp(2.35,.14,300);[tick(2.6+k*.25,420,.06) for k in range(5)]
cheer(4.4,1.0,.09);ding(4.45,.12,(784,988,1175));[popp(4.45+k*.35,.08,500) for k in range(3)]
sweepn(6.25,200,620,.6,.10);slam(6.92);click(6.92,.3)
on(8.72);hum(8.72,1.3,.035);giggle(9.05,1,700,.10);off(10.1,.22);tick(10.75,260,.14)
flow(11.67,.6,420,900,.09);sweepn(11.7,300,900,.55,.10);ding(12.3,.17,(988,1482,1976));cheer(12.4,.9,.08)
off(13.62,.26);popp(13.68,.16,300)
[popp(15.08+k*.036,.06,520+R()*500) for k in range(32)]
[tick(16.7+k*.10,700+20*k,.06,R()*1.4-.7) for k in range(22)];[tick(18.9+k*.021,600+k*9,.05,R()*1.6-.8) for k in range(108)];riser(19.0,2.25,120,950,.13);boom(21.26,.3);zap(21.28,.14,6)
down(21.95,.5,.10,240);down(23.72,.38,.10,700);slam(24.12);boom(24.12,.2);ding(24.4,.10,(784,1175))
for k in range(8):click(25.05+k*.2,.16);sweepn(24.88+k*.2,300+60*k,520+80*k,.18,.07,(k%4)/2-.75)
ding(26.7,.12,(988,1319,1976));flow(28.0,.7,300,760,.08);popp(28.75,.12,420);[popp(28.82+k*.14,.12,360-40*k) for k in range(3)];[tick(29.3+k*.2,480,.06) for k in range(6)]
ding(30.75,.12,(1047,1568))
for k in range(8):click(31.02+k*.13,.18);tick(31.03+k*.13,800+110*k,.09)
sweepn(32.4,400,1100,.55,.11);ding(33.0,.15,(1047,1319,1568))
engine(33.45,2.2,.09);bed(33.4,2.3,60,300,.10,.2,.1);slam(35.65);clank(35.7,.2);bed(35.7,.4,1200,6000,.10,.01,.3);[popp(35.9+k*.12,.07,300+30*k) for k in range(4)]
for k in range(3):sweepn(36.7+k*.62,130,90,.5,.06)
popp(38.78,.12,560)
for T0 in(39.58,39.82,40.06):bed(T0-.14,.15,2000,9000,.14,.05,.02);thud(T0,.6,80,.8);clank(T0,.12)
[tick(41.65+k*.03,900+k*20,.06,R()-.5) for k in range(40)];ding(41.8,.10,(1047,1568));ding(42.35,.10,(1175,1760))
engine(43.05,3.5,.05);[popp(43.2+k*.19,.06,460+90*(k%4)) for k in range(17)];[tick(45.1+k*.03,700+k*28,.06) for k in range(27)];ding(45.92,.14,(1047,1319,1568))
[tick(47.4+k*.13,300+60*(k%2),.10) for k in range(9)];popp(48.55,.14,520);ding(49.1,.09,(784,1175));ding(49.55,.09,(880,1319))
flow(50.7,1.2,220,700,.09);[click(50.95+k*.09,.13) for k in range(11)]
for k in range(6):thud(52.75+k*.09,.3,90+8*k);popp(52.75+k*.09,.07,500+50*k)
ding(53.05,.10,(988,1482));sweepn(53.55,400,800,.5,.08);popp(54.45,.17,440);[tick(54.3+k*.1,900,.06) for k in range(12)]
for k,T0 in enumerate((55.6,56.2,56.72,57.2)):sweepn(T0,420+60*k,980+80*k,.4,.11,k*.3-.4);popp(T0+.42,.12,480+60*k)
down(57.35,1.0,.13,180);[popp(57.5+k*.05,.06,420-20*k) for k in range(6)];[tick(58.0+k*.31,1150,.06) for k in range(5)]
off(59.95,.22);[popp(60.75+k*.034,.07,300+R()*500) for k in range(62)];riser(60.8,2.45,90,700,.12);[thud(60.9+k*.12,.10,80+R()*50,.8) for k in range(20)]
slam(63.22);sweepn(63.58,900,140,.6,.16);off(63.75,.2);thud(64.35,.2,60)
[tick(65.0+k*.052,700+R()*900,.07,R()*1.4-.7) for k in range(42)];[sweepn(66.1+k*.13,1200,1700,.09,.05,R()-.5) for k in range(9)];ding(66.35,.11,(1319,1976))
down(67.65,.6,.2,260);[tick(67.7+k*.3333,980,.10) for k in range(5)]
sweepn(68.85,300,1200,.36,.13);slam(69.22);ding(69.25,.20,(1047,1319,1568,2093));cheer(69.35,.7,.07)
sweepn(70.75,300,900,.95,.10);popp(71.75,.16,480);sweepn(71.72,1500,900,.4,.07);[tick(71.8+k*.09,2100,.05) for k in range(4)];slam(72.16);down(72.4,.5,.16,700)
flow(72.45,.6,200,420,.08);bed(72.95,4.2,60,420,.10,.3,.3)
for k in range(26):drip(73.1+R()*4,.07,R()*1.4-.7)
ding(73.6,.08,(523,784));sweepn(74.75,300,700,.4,.07);ding(75.0,.14,(1568,2349,3136));ding(76.15,.10,(988,1482));ding(76.4,.10,(1976,2960))
flow(77.35,1.2,500,1500,.09);bed(77.3,3.2,500,4000,.06,.3,.3)
for k in range(14):sweepn(77.35+k*.225,1700,700,.2,.07,(k%2)*1.2-.6)
[tick(78.6+k*.03,900+k*22,.05) for k in range(30)];ding(79.5,.15,(1047,1319,1568));riser(79.5,1.25,150,900,.09)
for k,f in enumerate((523,659,784,1047,1319)):t=ax(1.1);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*3.4),80.88+k*.07,.09)
boom(80.88,.22);cheer(80.95,1.7,.08);[click(80.95+k*.07,.07) for k in range(20)];slam(82.48);ding(82.5,.18,(988,1482,1976))
popp(83.25,.17,320);off(83.55,.2);bed(83.72,.6,300,3000,.16,.01,.4);popp(83.72,.2,240)
[popp(84.25+k*.05,.09,420+45*k) for k in range(10)];[click(84.97+k*.03,.10) for k in range(10)];ding(85.05,.14,(784,988,1175,1568));cheer(85.0,.9,.06)
bed(86.15,3.8,200,900,.05,.5,.4);sweepn(86.75,1200,500,.55,.10);popp(87.35,.16,520);ding(87.4,.12,(988,1482));down(88.6,.6,.12,220)
popp(89.46,.22,360);thud(89.48,.5,60);off(89.7,.16);popp(90.15,.14,340);thud(90.42,.42);ding(90.44,.15)
# ---- music, 112 bpm: light while the puzzle is open, full after the loop closes
B=60/112
def pl(f,d=.35,b=6):t=ax(d);return (S(P*f*t)+.4*S(2*P*f*t)*E(-t*9)+.15*S(3*P*f*t)*E(-t*20))*E(-t*b)*np.minimum(1,t/.004)
n2=lambda m:440*2**((m-69)/12);root=[45,41,48,43];tt=0;k=0
while tt<90.75:
    lvl=1
    if 13.4<tt<14.9 or 28.7<tt<30.6 or 35.6<tt<38.6 or 57.3<tt<61.0 or 63.5<tt<64.8 or 67.6<tt<69.2 or 71.95<tt<72.6 or 83.5<tt<84.2 or 89.3<tt:lvl=0
    elif 2.2<tt<4.3 or 10.0<tt<11.6 or 18.9<=tt<24.0 or 54.3<tt<55.6 or 61.0<=tt<63.5 or 72.9<tt<77.2 or 86<tt:lvl=.6
    r=root[(k//8)%4];mi=(k//8)%4==0;ch=[0,3 if mi else 4,7,12]
    if lvl:
        if k%4 in(0,3):put(mu,pl(n2(r-12 if r>43 else r),.4,5),tt,.34*lvl)
        put(mu,pl(n2(r+24+ch[[0,2,1,3,2,1,3,2][k%8]]),.25,13),tt,.13,[-.4,.4][k%2])
        if lvl==1:
            if k%2:put(mu,nz(.05,5000,12000)*E(-ax(.05)*80),tt,.05,.2)
            if k%4==0:t=ax(.16);put(mu,S(sweep(48+90*E(-t*45)))*E(-t*16),tt,.36)
            if k%4==2:t=ax(.12);put(mu,nz(.12,1200,6000)*E(-t*32),tt,.10)
            if (24<tt<28.7 or 43<tt<57.3 or 77.3<tt<86) and k%2==0:put(mu,pl(n2(r+36+ch[[2,1,3,2][(k//2)%4]]),.5,7),tt,.07,.3)
    tt+=B/2;k+=1
for f in(440,554,659,880):t=ax(1.1);put(mu,fade(S(P*f*t)*E(-t*3),.004,.2),90.42,.09)
w=wave.open('vc.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
v=v*(10**(-17.8/20)/np.sqrt(np.mean(v**2)));mix=v[:,None]+mu*.48*(1-.5*k)[:,None]+fx*.74*(1-.55*k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'music',db(mu*.48*(1-.5*k)[:,None]),'fx',db(fx*.74*(1-.55*k)[:,None]))
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
