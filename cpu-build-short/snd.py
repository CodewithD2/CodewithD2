import numpy as np, wave
sr=48000;D=153.0667;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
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
for k,t in enumerate([1.28, 3.28, 5.9, 7.32, 10.72, 13.12, 14.38, 16.36, 18.3, 21.62, 24.36, 25.9, 26.92, 28.12, 29.92, 32.42, 33.24, 35.02, 35.74, 36.78, 38.14, 39.02, 41.0, 42.92, 45.84, 47.84, 49.66, 52.1, 54.12, 56.7, 58.3, 59.72, 61.84, 64.08, 64.94, 65.78, 67.02, 69.98, 71.3, 72.6, 74.66, 75.96, 77.3, 78.62, 80.1, 81.32, 84.76, 87.12, 89.32, 90.52, 91.62, 93.24, 94.98, 96.0, 97.0, 99.14, 102.26, 104.36, 105.74, 106.5, 107.64, 110.46, 112.24, 115.38, 117.96, 119.54, 122.74, 124.88, 126.42, 129.8, 131.38, 134.12, 135.46, 137.36, 139.02, 141.82, 145.06, 146.74, 148.94, 150.36]):whoosh(t+.05,.17,[.25,-.25][k%2])

def button(t0,g=1):thud(t0,.62*g,58,.7);click(t0,.32*g);popp(t0+.02,.12*g,300);ding(t0+.06,.07*g,(784,1175))
def stamp(t0,n=0):thud(t0,.42,72,.8);clank(t0,.07);ding(t0+.12,.10,(988*2**(n/12),1482*2**(n/12)))
def hop(t0,d=.22):sweepn(t0-d,320,640,d,.07);thud(t0,.2,110,.6)
def snore(t0):sweepn(t0,120,85,.42,.07);sweepn(t0+.5,85,130,.3,.04)
def bleep(t0,f,d=.07,g=.05):t=ax(d);put(fx,fade(np.sign(S(P*f*t)),.002,.01),t0,g)
def blast(t0,d,g):bed(t0,d,60,1500,g,.15,.4);bed(t0,d,1500,6000,g*.35,.15,.4)
# opening: one press, one equation, a wall of wires
button(.2);tick(1.36,700,.08);popp(2.0,.10,500);popp(2.36,.10,620)
[popp(T,.12,400+60*k) for k,T in enumerate((3.45,3.55,3.68,3.6,3.8))]
[(sweepn(T,300+70*k,560+90*k,.3,.07,k*.3-.6),zap(T+.05,.10,4)) for k,T in enumerate((4.1,4.3,4.65,4.85,5.25))]
flow(5.95,.55,380,980,.12);boom(6.52,.14);ding(6.54,.18,(1047,1319,1568,2093));cheer(6.6,1.1,.10)
sweepn(7.4,900,500,.3,.05);down(9.32,.5,.2,320);[hum(9.34+k*.34,.17,.06,98) for k in range(4)]
zap(10.95,.22,12);bed(10.95,.6,800,7000,.12,.01,.4);chain(11.0,.6,.08);[popp(11.7+k*.12,.10,360+40*k) for k in range(5)];[zap(11.85+k*.21,.10,4) for k in range(6)]
slam(12.96);sweepn(13.0,500,140,.5,.10);[thud(13.2+k*.05,.10,80+R()*50,.8) for k in range(9)];down(13.35,.8,.12,240)
# the part that does sums
crane(14.4,1.1,.07);slam(15.5);boom(15.5,.2);cheer(15.55,.8,.08)
stamp(16.62,0);stamp(17.1,3);stamp(17.62,7);ding(17.9,.12,(1319,1976))
[(tick(18.9+k*.03,500+R()*500,.04,R()-.5)) for k in range(20)];[popp(T,.13,420+80*k) for k,T in enumerate((19.9,20.02,20.14))];[(popp(20.42+k*.22,.12,520+70*k),thud(20.42+k*.22,.12,120,.8)) for k in range(4)]
crane(20.95,1.0,.06);slam(21.95);sweepn(22.72,500,900,.34,.09);[tick(23.0+k*.12,900+80*(k%3),.07) for k in range(12)];ding(23.6,.10,(1319,1760))
[hum(24.5+k*.24,.2,.09,196) for k in range(3)];stamp(25.0,0);stamp(25.36,5);ding(25.42,.10,(1319,1976))
popp(26.0,.10,500);[(popp(27.0+k*.13,.09,440+50*k),tick(27.0+k*.13,900+60*k,.05)) for k in range(7)];stamp(27.6,0);stamp(28.12,5);ding(28.38,.18,(1047,1319,1568,2093));cheer(28.4,1.3,.11);boom(28.36,.12)
# a billion of them
button(30.62);[tick(30.98+k*.024,600+k*24,.055,R()-.5) for k in range(38)];riser(30.95,.95,150,900,.11);slam(31.9);ding(31.92,.14,(988,1482,1976))
engine(33.15,1.45,.11);popp(34.7,.13,420);stamp(35.3,0);engine(35.75,1.0,.11);thud(36.72,.25,80)
bed(36.85,1.3,30,260,.20,.1,.3);sweepn(36.9,520,120,1.2,.11);engine(38.0,1.3,.05);[thud(38.2+k*.3,.09,70) for k in range(3)]
snore(39.1);snore(40.0);[tick(39.6+k*.023,500+k*30,.055) for k in range(30)];slam(40.3);off(40.34,.16)
[bed(41.4+k*.13,.1,2500,7000,.06,.01,.04) for k in range(8)];[tick(41.3+k*1.0,1000,.09) for k in range(2)]
[tick(43.0+k*.055,900+(k%2)*250,.075,(k%2)-.5) for k in range(40)];sweepn(43.0,200,520,2.2,.05);snore(44.15);[sweepn(43.0+k*.42,240,190,.22,.05,.5) for k in range(7)];ding(45.22,.15,(1568,2093));ding(45.4,.12,(1568,2093));hum(45.25,.5,.05,98)
# drawers next to it, and a small store
crane(45.95,.7,.07);slam(46.66);boom(46.66,.14);[popp(46.92+k*.1,.10,420+45*k) for k in range(8)]
engine(47.9,1.7,.06);[(tick(47.9+k*.11,900+100*(k%4),.06,R()-.5),thud(47.95+k*.22,.11,95)) for k in range(8)];[tick(48.8+k*.11,1000+100*(k%4),.06) for k in range(8)]
crane(49.62,.66,.07);slam(50.28);cheer(50.35,.7,.06);[(sweepn(52.35+k*.24,380+50*k,900+60*k,.3,.08,.5-k*.25),popp(52.67+k*.24,.12,440+60*k)) for k in range(5)];ding(53.75,.10,(1175,1760))
[hum(54.45+k*.42,.2,.05,110) for k in range(2)];slam(55.5);boom(55.5,.12);ding(55.55,.18,(1047,1319,1568,2093));cheer(55.6,1.2,.11);[tick(55.5+k*.11,1200,.08) for k in range(4)]
[thud(57.05+k*.13,.24,90+8*k,.7) for k in range(5)];engine(57.0,1.4,.05);[tick(57.1+k*.1,900+90*(k%5),.05,R()-.5) for k in range(13)]
# squeeze
button(59.44);riser(59.8,.5,120,500,.11);slam(60.3);boom(60.3,.28);[(sweepn(60.35+k*.45,240,150,.4,.10),bed(60.35+k*.45,.35,200,1600,.07,.05,.2),drip(60.5+k*.45,.10),drip(60.62+k*.45,.09)) for k in range(4)]
# three steps in a row
bed(62.1,18.0,60,420,.030,.5,.5);[(lamp(T,.09,784+196*k)) for k,T in enumerate((63.02,63.35,63.68))]
sweepn(64.02,700,300,.24,.09);thud(64.26,.4,80);hop(65.02);[sweepn(65.1+k*.2,700,1500,.2,.07) for k in range(3)];hop(65.86);slam(65.98)
thud(67.6,.28,85);hop(67.98,.16);sweepn(68.0,700,1500,.2,.07);hop(68.32,.16);slam(68.42);thud(69.1,.28,85);hop(69.5,.16);sweepn(69.52,700,1500,.2,.07);hop(69.86,.16)
[(thud(69.97+k*.34,.5-.03*k,56,.8),clank(69.97+k*.34,.10)) for k in range(8)];snore(71.5);snore(72.0)
# the line: a hit every .55 s, on the beat
b=0
while True:
    T=73+.55*b if b<12.9 else 80.1+.3*(b-12.909)
    dd=.55 if b<12.9 else .3
    if T>81.4:break
    tick(T,620,.06);sweepn(T+.02,300,520,dd*.35,.05,-.3)
    if b>=1:sweepn(T+dd*.45,800,1400,.12,.045,.2)
    if b>=2:H=T+dd*.56;thud(H,.42,60,.8);clank(H,.10)
    b+=1
ding(78.82,.17,(1047,1319,1568,2093));cheer(78.9,1.1,.09)
# the fork
sweepn(81.45,1300,300,.7,.12);bed(81.45,.7,1500,7000,.08,.02,.3);slam(82.2);boom(82.2,.2);[hum(82.5+k*.2,.12,.05,233) for k in range(3)];popp(83.3,.13,500);ding(84.95,.13,(1047,1568));ding(86.3,.13,(784,1175))
[hum(87.3+k*.33,.13,.05,196+30*(k%3)) for k in range(8)];[thud(87.3+k*.16,.09,110,.6) for k in range(18)];popp(89.46,.2,320);hum(89.6,.4,.05,147)
[ding(90.45+k*.07,.06,(1568+180*k,2093+200*k)) for k in range(7)];thud(90.72,.45,60);[ding(91.0+k*.13,.035,(2093+260*(k%4),)) for k in range(8)];popp(91.15,.14,400);[(tick(92.15+k*.13,900 if k!=3 else 600,.10),popp(92.15+k*.13,.10,520 if k!=3 else 340)) for k in range(5)];ding(92.72,.12,(1319,1976))
clank(93.72,.22);thud(93.72,.35,80);bed(94.25,.9,60,700,.14,.1,.1);sweepn(94.25,200,700,.8,.09);cheer(94.35,.65,.07)
off(95.12,.26);[hum(95.14+k*.3,.2,.10,92) for k in range(3)];thud(95.12,.5,55);sweepn(96.02,300,2600,.26,.13);sweepn(96.28,2600,500,.24,.11);bed(96.02,.5,1500,9000,.10,.02,.1);clank(96.44,.25);sweepn(96.55,260,900,.5,.10)
# wings
blast(96.95,2.3,.17);sweepn(96.95,120,360,.9,.12);ding(97.15,.14,(1047,1319,1568,2093));cheer(97.3,1.5,.09);whoosh(98.0,.22,.4,.7);thud(99.36,.5,60)
button(100.4);slam(100.8);ding(100.82,.16,(988,1319,1976));riser(101.2,1.0,150,500,.05)
# the clock: ticks follow the picture
kt=[102.3,104.6,105.6,106.3,107.0,107.9,109.28];kg=[1,1,2,3,4,5,5];ph=0;last=0
for i in range(1,2000):
    T=102.3+i/60;s3=lambda a,b2:(lambda u:u*u*(3-2*u))(np.clip((T-a)/(b2-a),0,1))
    r=np.interp(T,kt,kg)**1.35*2 if T<109.28 else 0 if T<110.5 else 3.6-1.4*s3(112.4,114.4) if T<115.4 else 2
    ph+=r/60
    if ph>=last+1:
        last=int(ph)
        if T<119.6 and not 109.2<T<112.3:hot=np.clip((T-105.6)/3.6,0,1) if T<109.3 else 0;tick(T,(1150,820)[last%2]*(1+.35*hot),.13-.05*hot,(-.3,.3)[last%2]);thud(T,.16+.05*hot,85,.7)
riser(105.7,3.55,90,1100,.15);bed(105.8,3.45,300,5000,.09,2.5,.03);[bleep(107.9+k*.23,880+220*(k%2),.1,.035) for k in range(6)];[zap(107.85+k*.24,.09,4) for k in range(6)]
slam(109.28);boom(109.28,.46);clank(109.3,.25);down(109.36,1.0,.22,420)
sweepn(110.55,220,880,1.15,.09);[bleep(111.0+k*.2,988,.09,.04) for k in range(6)];bed(110.5,1.8,2500,9000,.05,.2,.2)
down(112.4,1.3,.2,520);bed(112.35,3.0,1800,8000,.09,.05,1.2)
lamp(118.06,.16,1319);ding(118.1,.17,(1319,1760,2637));popp(118.0,.18,420)
# whoever is ready goes
popp(120.0,.16,360);[hum(120.2+k*.36,.14,.05,220) for k in range(3)];[thud(121.1+k*.17,.10,115,.6) for k in range(10)]
[(sweepn(T,380+60*k,1100+90*k,.42,.10,(k%2)-.5),popp(T+.42,.15,480+80*k),ding(T+.44,.09,(1047*2**(k*3/12),1568*2**(k*3/12)))) for k,T in enumerate((122.95,123.45,123.95,124.35))]
bed(125.0,2.5,400,5000,.09,.2,.2);[bleep(125.2+k*.3,784,.11,.03) for k in range(5)];sweepn(127.5,200,1300,.45,.12)
[(slam(T),boom(T,.12+.05*k)) for k,T in enumerate((128.12,128.4,128.72))];cheer(128.8,1.3,.10);ding(128.8,.16,(988,1319,1568,1976))
[(tick(129.9+k*.114,700+110*(k%8),.045,((k*3)%8)/4-1),thud(129.9+k*.4545,.13,90,.7) if k<10 else 0) for k in range(38)]
[button(T,.8) for T in(131.62,131.98,132.4,133.05)];ding(133.1,.14,(1319,1976))
# close it, step back
crane(134.2,.9,.07);slam(135.14);boom(135.14,.36);bed(135.45,1.0,150,2600,.20,.3,.5);sweepn(135.5,900,180,.95,.10);thud(136.5,.35,55)
sweepn(137.3,200,900,.62,.10);boom(137.95,.30);cheer(138.0,1.1,.08)
for k,f in enumerate((523,659,784,1047,1319)):t=ax(1.2);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*3.2),137.95+k*.06,.09)
# the newcomer
bed(139.05,2.6,30,220,.14,.6,.8);sweepn(139.5,900,90,.8,.13);slam(140.3);boom(140.3,.46);[bleep(140.75+k*.11,(660,880,1175)[k],.08,.035) for k in range(3)]
bed(141.86,3.1,1500,8000,.12,.7,.4);[tick(141.9+2.8*(k/90)**.8,700+R()*1300,.05,R()*1.6-.8) for k in range(90)];riser(142.0,2.9,80,620,.13);[bleep(141.95+k*.21,1175+(k%3)*140,.05,.022) for k in range(13)];down(144.9,.5,.16,300)
# the old card
bed(146.05,.9,200,3000,.18,.05,.6);sweepn(146.2,90,200,.7,.07);slam(146.98);thud(147.46,.45,75)
[bleep(147.05+k*.115,(330,392,494,587,494,392,440,523)[k%8],.08,.032) for k in range(16)];[sweepn(147.3+k*.5,1900,500,.14,.05) for k in range(4)]
slam(149.04);boom(149.04,.5);blast(149.0,1.6,.16);sweepn(149.0,110,520,1.2,.13);cheer(149.1,1.4,.13);ding(149.1,.2,(1047,1319,1568,2093));[tick(149.1+k*.02,700+R()*1500,.05,R()*1.8-.9) for k in range(65)]
# back to the button
thud(150.6,.35,60);sweepn(150.8,400,2800,.4,.12);sweepn(151.2,2800,500,.42,.10);bed(150.8,.82,1500,9000,.10,.02,.1);tick(151.7,900,.08)

# ---- music, 109 bpm so the belt's hits land on the beat (.158 s phase)
B=.55
def pl(f,d=.35,b=6):t=ax(d);return (S(P*f*t)+.4*S(2*P*f*t)*E(-t*9)+.15*S(3*P*f*t)*E(-t*20))*E(-t*b)*np.minimum(1,t/.004)
n2=lambda m:440*2**((m-69)/12);root=[45,41,48,43];tt=.158;k=0
OFF=[(9.2,10.7),(13.0,14.4),(36.7,40.9),(45.1,45.95),(59.4,60.3),(71.3,72.75),(81.4,82.2),(87.1,90.4),(95.05,97.0),(100.3,100.8),(109.1,112.4),(115.3,118.05),(127.3,128.1),(135.1,136.4),(139.0,141.8),(144.8,146.9),(150.4,153.1)]
LOW=[(0,3.3),(18.2,21.9),(41,45.1),(54.2,55.5),(62,72),(82.2,87.1),(90.4,94.2),(112.4,115.3),(118.05,122.9),(125,127.3),(136.4,137.9)]
inn=lambda L:any(a<=tt<b for a,b in L)
while tt<152.5:
    lvl=0 if inn(OFF) else .6 if inn(LOW) else 1
    r=root[(k//8)%4];mi=(k//8)%4==0;ch=[0,3 if mi else 4,7,12]
    if lvl:
        if k%4 in(0,3):put(mu,pl(n2(r-12 if r>43 else r),.4,5),tt,.34*lvl)
        put(mu,pl(n2(r+24+ch[[0,2,1,3,2,1,3,2][k%8]]),.25,13),tt,.13,[-.4,.4][k%2])
        if lvl==1:
            if k%2:put(mu,nz(.05,5000,12000)*E(-ax(.05)*80),tt,.05,.2)
            if k%4==0:t=ax(.16);put(mu,S(sweep(48+90*E(-t*45)))*E(-t*16),tt,.36)
            if k%4==2:t=ax(.12);put(mu,nz(.12,1200,6000)*E(-t*32),tt,.10)
            if (28<tt<36 or 46<tt<54 or 72.7<tt<81.4 or 97<tt<109 or 128<tt<135 or 146.9<tt) and k%2==0:put(mu,pl(n2(r+36+ch[[2,1,3,2][(k//2)%4]]),.5,7),tt,.07,.3)
    tt+=B/2;k+=1
w=wave.open('vc.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
v=v*(10**(-17.8/20)/np.sqrt(np.mean(v**2)));gm=mu*.48*(1-.5*k)[:,None];gx=fx*.74*(1-.55*k)[:,None]
# keep every word clear: where the effects come within 9 dB of a word, pull them down for that word only
import json
bp=lambda x:filt(x,300,4000);bv=bp(v);bx=bp((gx+gm).mean(1));gd=np.zeros(N);low=[]
for q in json.load(open('vo.json')):
    i,j=int(q[0]*sr),int((q[0]+max(q[1],.15))*sr);r=lambda x:np.sqrt(np.mean(x[i:j]**2)+1e-12);d=20*np.log10(r(bv)/r(bx))
    if d<9:gd[max(0,i-int(.02*sr)):j]=np.maximum(gd[max(0,i-int(.02*sr)):j],min(9-d,11));low.append((round(d,1),q[0],q[2]))
print(len(low),'words protected, worst',sorted(low)[:8])
w9=np.hanning(int(.06*sr));gd=np.convolve(gd,w9/w9.sum(),'same');gx=gx*(10**(-gd/20))[:,None];mix=v[:,None]+gm+gx
bx=bp((gx+gm).mean(1));af=[]
for q in json.load(open('vo.json')):
    i,j=int(q[0]*sr),int((q[0]+max(q[1],.15))*sr);af.append((round(20*np.log10(np.sqrt(np.mean(bv[i:j]**2)+1e-12)/np.sqrt(np.mean(bx[i:j]**2)+1e-12)),1),q[0],q[2]))
print('after',sorted(af)[:8])
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'music',db(gm),'fx',db(gx))
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
