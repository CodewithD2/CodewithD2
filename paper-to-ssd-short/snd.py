import numpy as np, wave
sr=48000;D=91.06;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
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

for t,p in((2.5,.2),(5.05,-.3),(8.35,.3),(12.55,-.4),(16.85,.3),(19.2,-.3),(20.95,.2),(22.3,-.15),(23.95,-.2),(24.72,.15),(25.55,.3),(29.85,-.3),(32.45,.2),(35.0,.3),(37.85,-.2),(43.4,.3),(48.35,-.3),(53.4,.2),(57.0,-.2),(60.25,.3),(63.55,-.2),(66.8,.2),(70.55,-.3),(75.35,.3),(77.75,-.2),(80.0,.3),(82.0,-.3),(84.75,.3),(87.55,0)):whoosh(t,.19,p)
def punch(t0,g=.4):thud(t0,g,85);t=ax(.09);put(fx,nz(.09,900,7000)*E(-t*60),t0,g*.8);bed(t0+.03,.22,1800,6000,g*.12,.01,.15)
def paper(t0,g=.1,d=.12):t=ax(d);put(fx,nz(d,1200,7000)*E(-t*30),t0,g,R()*1.4-.7)
punch(.80,.6);ding(1.02,.10,(1175,1760));popp(2.12,.18,660);ding(2.16,.08,(1319,));tick(3.52,500,.14);popp(4.0,.18,330);ding(4.03,.07,(659,))
for k in range(8):
    if k in(1,6,7):punch(5.42+k*.17,.34)
    else:tick(5.42+k*.17,520,.09)
[tick(6.72+k*.03,900+k*90,.05) for k in range(8)];popp(7.38,.2,520)
for f in(784,988,1175):ding(7.4,.05,(f,))
for k in range(95):paper(8.5+2.3*R()**.8,.05+.08*R())
riser(8.6,2.2,90,300,.07);thud(10.75,.35,50)
bed(12.05,.8,300,4000,.26,.05,.5);[paper(12.1+R()*.6,.12,.2) for k in range(26)]
for k in range(8):thud(13.4+k*.07,.16,140);clank(13.4+k*.07,.06)
for T0 in(14.72,15.95,17.15):
    for k in range(8):tick(T0+k*.045,(1250 if T0<15 else 640 if T0<17 else 640+610*(k in(1,6,7))),.10,k/8-.5);thud(T0+k*.045,.06,160)
popp(15.32,.14,660);popp(16.62,.14,330);popp(17.75,.18,520);ding(17.78,.06,(784,1175))
bed(19.6,2.3,200,900,.06,.2,.3);[tick(19.8+k*.17,300+40*(k%2),.05) for k in range(13)]
bed(22.3,1.9,200,700,.025,.2,.2);popp(22.9,.12,600)
riser(24.2,.92,200,1500,.13);bed(24.2,.95,500,5000,.12,.2,.05);[tick(24.25+k*.03,800+k*40,.05) for k in range(29)];clank(25.13,.2);ding(25.16,.16,(1319,1976))
for k in range(34):tick(26.15+k*.03,500+k*38,.055,np.sin(k*.6)*.6)
thud(26.4,.35,60);popp(27.35,.14,700)
riser(27.55,1.15,70,420,.14)
t=ax(7.1);put(fx,fade((S(P*120*t)*.5+S(P*240*t)*.3+S(P*360*t)*.12)*(1+.12*S(P*5*t)),.5,.25),28.4,.034);bed(28.3,7.2,300,1200,.035,.5,.3)
popp(28.14,.13,600);whoosh(30.45,.2,.5,.5);clank(30.75,.16)
t=ax(4.6);put(fx,fade(np.tanh(2*S(P*np.cumsum(92+14*S(P*1.4*t))/48000))*.5,.15,.2),30.8,.03)
popp(33.2,.12,500);popp(33.95,.12,800)
t=ax(1.2);put(fx,fade(nz(1.2,2500,9000)*(1+.6*S(P*38*t)),.01,.4),35.46,.20);zap(35.46,.24,14);boom(35.5,.26);down(35.5,1.7,.15,600);clank(35.48,.24)
for k in range(40):tick(36.55+R()*.9,900+2200*R(),.05,R()*1.4-.7)
bed(37.9,5.6,150,500,.03,.3,.2)
for T0 in(38.5,39.55,40.45,41.15,41.55):t=ax(.22);put(fx,fade(np.tanh(2*S(sweep(260+500*np.abs(S(P*2.3*t)))))*.4+nz(.22,600,3000)*.25,.01,.05),T0,.09);click(T0+.24,.16)
for k in range(5):tick(42.1+k*.18,1000-(k%2)*250,.09)
ding(42.95,.13,(1319,1976))
for T0,p in((44.12,-.4),(45.0,.3),(45.86,0)):thud(T0,.6,55);clank(T0,.18);whoosh(T0+.18,.26,p,.55)
t=ax(.7);put(fx,fade(S(P*(300+900*t/.7)*t)*E(-t*3),.01,.2),44.2,.05)
down(46.0,.45,.10,240)
slam(48.86);boom(48.86,.2);popp(49.2,.12,420)
for k in range(15):
    T0=50.35+k*.17;t=ax(.16);put(fx,fade(S(P*np.cumsum(280+k*22+900*t/.16*.5)/48000)*E(-t*9),.004,.03),T0+.24,.12,.4);thud(T0+.24,.09,120)
popp(54.82,.18,330);ding(54.85,.07,(659,))
for k in range(15):tick(55.45+k*.02,1500-k*50,.06,.4);tick(56.95+k*.022,800+k*50,.06,.4)
popp(56.14,.18,660);ding(56.17,.08,(1319,))
down(58.17,.9,.26,320);thud(58.17,.55,45);clank(58.17,.15)
for k in range(5):t=ax(.3);put(fx,fade(S(P*(520+90*k)*t)*E(-t*9),.01,.1),59.2+k*.14,.06,R()-.5)
riser(60.05,.5,120,400,.07)
for k in range(46):tick(60.85+k*.028,420+k*26,.055,R()-.5)
for k in range(9):thud(62.35+k*.125,.26,64+k*7);clank(62.35+k*.125,.05)
t=ax(1.8);put(fx,fade(S(P*np.cumsum(300+1500*(t/1.8)**2)/48000)*.6,.1,.1),63.9,.07);zap(65.6,.12,4);clank(65.74,.24);ding(65.78,.18,(1568,2349))
bed(67.2,3.4,50,170,.15,.5,.1);[thud(T,.30,44) for T in(67.6,68.5,69.4,70.0,70.45)];popp(69.12,.16,480)
for k in range(27):popp([71.1,72.75,73.6][k%3]+(k//3)*.045+.02,.045,500+(k%3)*140+k*12)
riser(74.2,.55,300,1400,.10);[tick(74.3+k*.02,1600+k*50,.05) for k in range(22)];thud(74.8,.3,70)
riser(75.6,1.15,90,420,.13);boom(76.8,.36);cheer(76.8,1.3,.10)
for f,o in((523,0),(659,.0),(784,.0),(1047,.12),(1319,.24)):t=ax(1.1);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*3.4),76.82+o,.085)
for T0 in(79.42,81.42,83.65):slam(T0);ding(T0,.10,(988,1482))
popp(82.95,.1,700)
bed(85.0,2.4,50,170,.06);riser(86.3,1.3,120,900,.09);zoomin(87.6);cheer(88.2,2.6,.06);thud(90.15,.45);ding(90.17,.14)
# ---- music, 112 bpm: sparse for the secret, full for the finale
B=60/112
def pl(f,d=.35,b=6):t=ax(d);return (S(P*f*t)+.4*S(2*P*f*t)*E(-t*9)+.15*S(3*P*f*t)*E(-t*20))*E(-t*b)*np.minimum(1,t/.004)
n2=lambda m:440*2**((m-69)/12);root=[45,41,48,43];tt=0;k=0
while tt<90.4:
    lvl=1
    if 45.9<tt<48.8 or 58.15<tt<60.7 or 67.2<tt<70.9 or 75.4<tt<76.75 or 90.1<tt or 35.4<tt<37.9:lvl=0
    elif tt<8.4 or 48.8<tt<58.1:lvl=.6
    elif 84.9<tt<87.6 or 29.9<tt<35.4:lvl=.55
    r=root[(k//8)%4];mi=(k//8)%4==0;ch=[0,3 if mi else 4,7,12]
    if lvl:
        if k%4 in(0,3):put(mu,pl(n2(r-12 if r>43 else r),.4,5),tt,.34*lvl)
        put(mu,pl(n2(r+24+ch[[0,2,1,3,2,1,3,2][k%8]]),.25,13),tt,.13,[-.4,.4][k%2])
        if lvl==1:
            if k%2:put(mu,nz(.05,5000,12000)*E(-ax(.05)*80),tt,.05,.2)
            if k%4==0:t=ax(.16);put(mu,S(sweep(48+90*E(-t*45)))*E(-t*16),tt,.36)
            if tt>12 and k%4==2:t=ax(.12);put(mu,nz(.12,1200,6000)*E(-t*32),tt,.10)
            if (60.7<tt<67 or tt>70.9) and k%2==0:put(mu,pl(n2(r+36+ch[[2,1,3,2][(k//2)%4]]),.5,7),tt,.07,.3)
    tt+=B/2;k+=1
for f in(440,554,659,880):t=ax(1.1);put(mu,fade(S(P*f*t)*E(-t*3),.004,.2),90.15,.09)
w=wave.open('v90c.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
v=v*(10**(-17.8/20)/np.sqrt(np.mean(v**2)));mix=v[:,None]+mu*.48*(1-.5*k)[:,None]+fx*.74*(1-.55*k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'music',db(mu*.48*(1-.5*k)[:,None]),'fx',db(fx*.74*(1-.55*k)[:,None]))
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
