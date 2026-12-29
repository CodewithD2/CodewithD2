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


for k,t in enumerate([2.12, 4.22, 5.86, 8.3, 10.95, 12.3, 13.45, 14.85, 16.6, 18.75, 21.75, 24.7, 27.8, 30.55, 33.1, 36.25, 38.5, 41.0, 42.85, 44.75, 46.55, 50.35, 53.5, 55.5, 57.05, 59.72, 62.5, 63.75, 64.72, 67.6, 70.1, 72.75, 74.4, 75.75, 77.1, 80.35, 82.95, 84.12, 85.98, 88.4, 89.98]):whoosh(t+.05,.17,[.25,-.25][k%2])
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

def chain(t0,d,g=.07):
    for k in range(int(d*14)):t=ax(.07);put(fx,(S(P*(1900+500*R())*t)+.6*S(P*(2900+400*R())*t))*E(-t*70),t0+k/14,g*(.6+.5*R()),R()-.5)
def crane(t0,d,g=.05):
    t=ax(d);f=95+25*S(P*.6*t);put(fx,fade(np.tanh(2*S(sweep(f)))*.5+nz(d,300,1800)*.2,.08,.15),t0,g);chain(t0,d,g*.9)
def splash(t0,g=.3):bed(t0,1.3,250,5000,g,.02,.9);thud(t0,g*1.2,45,.3);[drip(t0+.2+R()*1.0,.07,R()-.5) for _ in range(16)]
def sea(t0,d,g=.06):
    t=ax(d);put(fx,fade(nz(d,150,1400)*(.6+.4*S(P*.45*t)),.3,.3),t0,g)
crane(0,1.4,.07);slam(1.42);boom(1.42,.16);down(2.3,.5,.2,240);[hum(2.3+k*.4,.18,.05,95) for k in range(5)];chain(1.6,.6,.04)
cheer(4.4,1.2,.09);ding(4.42,.12,(784,988,1175))
bed(5.95,1.55,120,900,.09,.15,.1);[thud(6.05+k*.17,.13,90,.6) for k in range(9)];slam(7.52);zap(7.54,.12,4)
on(8.72);zap(8.74,.2,9);hum(8.72,1.36,.045);off(10.1,.24);tick(10.75,260,.12)
flow(11.66,.44,380,900,.12);ding(12.12,.18,(988,1482,1976));cheer(12.15,1.2,.11)
slam(13.68);off(13.7,.18)
[(thud(15.15+k*.05,.10,80+R()*60,.8),popp(15.15+k*.05,.05,420+R()*400)) for k in range(24)]
[tick(16.7+k*.10,700+20*k,.06,R()*1.4-.7) for k in range(22)];[tick(18.9+k*.021,600+k*9,.05,R()*1.6-.8) for k in range(108)];riser(19.0,2.25,120,950,.13);[zap(19.6+k*.42,.06,3) for k in range(4)];boom(21.26,.34);zap(21.28,.16,8);off(21.4,.2)
crane(21.95,1.75,.07);down(23.72,.38,.10,700);slam(24.12);boom(24.12,.3);bed(24.15,.9,300,3500,.10,.01,.7);cheer(24.4,.9,.08)
for k in range(8):click(25.25+k*.19,.17);sweepn(24.98+k*.19,300+60*k,520+80*k,.2,.07,(k%4)/2-.75)
ding(26.7,.12,(988,1319,1976));cheer(26.4,.9,.06);crane(27.72,.72,.06);popp(28.7,.12,420);[sweepn(28.75+k*.37,300,240,.2,.06) for k in range(5)]
slam(30.95);ding(31.0,.10,(1047,1568))
for k in range(8):thud(31.02+k*.13,.22,95,.7);clank(31.02+k*.13,.07);tick(31.03+k*.13,800+110*k,.08)
sweepn(32.3,400,1100,.6,.11);ding(32.98,.15,(1047,1319,1568))
engine(33.25,2.4,.12);bed(33.3,2.35,40,260,.16,.2,.1);[click(33.4+k*.16,.09) for k in range(14)];slam(35.65);boom(35.65,.28);clank(35.7,.2);bed(35.7,.5,1200,6000,.11,.01,.35);[hum(35.85+k*.45,.2,.05,440) for k in range(3)]
for k in range(3):sweepn(36.7+k*.62,130,90,.5,.06)
crane(38.72,.8,.05)
for T0 in(39.58,39.82,40.06):bed(T0-.14,.15,2000,9000,.15,.05,.02);thud(T0,.7,60,.9);clank(T0,.16)
boom(40.06,.18);cheer(40.3,.7,.06)
[tick(41.6+k*.012,900+k*20,.05,R()-.5) for k in range(42)];slam(41.75);[tick(42.2+k*.012,1000+k*20,.05,R()-.5) for k in range(42)];thud(42.35,.4,80)
engine(43.05,3.6,.05);[thud(43.2+k*.26,.12,95,.8) for k in range(13)];cheer(43.1,1.0,.05);[tick(45.1+k*.03,700+k*28,.06) for k in range(27)];ding(45.92,.14,(1047,1319,1568))
crane(46.8,2.4,.06);sweepn(46.9,260,520,1.6,.06);thud(49.25,.5,55);clank(49.25,.1)
flow(50.62,.9,180,600,.12);[click(50.7+k*.08,.11) for k in range(10)];on(51.5);hum(51.5,1.2,.04)
for k in range(6):thud(52.72+k*.08,.35,70+8*k);clank(52.72+k*.08,.05)
boom(52.95,.16);sweepn(53.45,400,800,.7,.08);thud(54.2,.3,80);popp(54.45,.17,440);[tick(54.25+k*.1,900,.07) for k in range(12)]
for k,T0 in enumerate((55.6,56.22,56.84,57.4)):thud(T0,.35,75,.6);sweepn(T0,420+60*k,980+80*k,.45,.11,k*.3-.4);thud(T0+.56,.22,95)
down(57.25,1.0,.14,180);[hum(57.6+k*.5,.12,.03,70) for k in range(4)];[tick(58.0+k*.31,1150,.06) for k in range(5)]
slam(60.02);off(60.04,.16);[thud(60.9+k*.036,.09,70+R()*60,.9) for k in range(70)];riser(60.8,2.5,90,700,.13);chain(61.6,1.7,.05)
slam(63.35);sweepn(63.5,900,140,.85,.17);thud(64.42,.75,40);bed(64.42,.5,200,2500,.10,.01,.4)
[thud(65.0+k*.052,.10,110+R()*60,.8) for k in range(41)];[tick(65.0+k*.052,700+R()*900,.05,R()*1.4-.7) for k in range(41)];[sweepn(66.1+k*.13,1200,1700,.09,.05,R()-.5) for k in range(9)];ding(66.35,.11,(1319,1976))
down(67.65,.6,.2,260);[tick(67.7+k*.3333,980,.10) for k in range(5)]
sweepn(68.82,300,1200,.4,.13);slam(69.22);ding(69.25,.20,(1047,1319,1568,2093));cheer(69.35,.8,.10)
sea(70.2,2.8,.11);hum(70.3,.7,.08,98);hum(71.05,.4,.06,98);engine(70.2,2.7,.03);sweepn(71.6,1500,900,.4,.08);[tick(71.7+k*.09,2100,.05) for k in range(4)];slam(72.18);down(72.35,.6,.16,700)
splash(72.95,.34);bed(73.1,4.2,60,420,.11,.3,.3)
for k in range(26):drip(73.3+R()*3.8,.07,R()*1.4-.7)
ding(73.7,.08,(523,784));ding(75.0,.14,(1568,2349,3136));ding(76.15,.10,(988,1482));ding(76.4,.10,(1976,2960))
flow(77.3,1.2,500,1500,.09);bed(77.3,3.25,500,4000,.07,.3,.3)
for k in range(14):sweepn(77.35+k*.225,1700,700,.2,.07,(k%2)*1.2-.6)
[tick(78.6+k*.03,900+k*22,.05) for k in range(30)];ding(79.5,.15,(1047,1319,1568));riser(79.5,1.3,150,900,.09)
for k,f in enumerate((523,659,784,1047,1319)):t=ax(1.1);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*3.4),80.9+k*.07,.09)
boom(80.9,.24);cheer(80.95,1.7,.09);[on(80.95+k*.12) for k in range(9)];slam(82.5);ding(82.5,.18,(988,1482,1976))
thud(83.22,.45,60);sweepn(83.3,90,420,.7,.16);bed(83.45,.95,250,2600,.24,.15,.35);off(83.42,.14)
ding(84.95,.14,(784,988,1175,1568));cheer(84.5,1.5,.07);[thud(84.4+k*.52,.14,90) for k in range(4)]
crane(86.2,1.3,.06);slam(87.5);boom(87.5,.2);ding(87.55,.16,(988,1319,1568));cheer(87.6,1.4,.11);sweepn(88.4,700,1300,.3,.09);[tick(88.65+k*.18,700,.10) for k in range(4)]
popp(89.46,.24,360);thud(89.48,.6,60);off(89.75,.16);[thud(90.45+k*.045,.16,80+R()*50,.8) for k in range(8)];ding(90.44,.15)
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
