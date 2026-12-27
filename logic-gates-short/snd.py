import numpy as np, wave
sr=48000;D=90.0;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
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
for t,p in((1.42,.3),(5.0,-.3),(8.5,.3),(13.3,-.2),(15.75,-.4),(19.1,.3),(20.95,0),(24.72,.2),(28.5,-.3),(31.0,.3),(35.05,.5),(39.4,-.5),(45.2,.3),(49.7,-.2),(54.9,.3),(58.3,-.2),(64.75,.2),(68.4,-.2),(72.5,0),(77.25,-.4),(80.0,.3),(83.3,-.2),(86.75,0)):whoosh(t,.21,p)
popp(.38,.2,300);bed(.0,1.5,60,300,.10)
for t0 in(1.95,2.25):thud(t0,.45,60);clank(t0,.10)
popp(2.72,.16,600);clank(2.74,.07)
for k in range(9):tick(3.8+k*.09,700+k*60,.07)
click(5.75);t=ax(.2);put(fx,fade(np.tanh(3*S(P*120*t)),.01,.05),6.0,.07);click(6.68,.36);lamp(6.72,.13)
def slam(t0):thud(t0,.65,46);clank(t0,.14);bed(t0,.5,2500,8000,.06,.01,.3)
slam(7.95);cheer(8.0,.6,.05);whoosh(8.75,.16,.2,.6);[tick(9.25+k*.07,800+k*70,.06) for k in range(8)]
click(10.35);lamp(10.4,.11);click(11.05,.15);click(11.3);lamp(11.35,.11,1320);slam(12.7);cheer(12.75,.6,.05)
for k in range(9):click(13.95+k*.185,.17);tick(13.97+k*.185,1100+(k%2)*300,.05)
riser(16.2,1.95,120,900,.10);[tick(16.3+1.8*(1-(1-k/40)**2),1500,.05) for k in range(40)];ding(18.12,.12)
for k in range(24):click(18.55+k*.07,.10)
bed(19.4,1.7,200,1800,.16,.4,.4);[tick(19.6+R()*1.3,2500+R()*2000,.05,R()-.5) for k in range(18)]
for k in range(70):t=ax(.05);put(fx,nz(.05,300,1400)*E(-t*55),21.1+R()*2.2,.05+.06*R(),R()*1.4-.7)
cheer(21.4,1.8,.06)
for k in range(22):thud(23.3+R()*.5,.07,90+40*R(),.8)
down(23.3,.8,.13,300)
bed(24.7,1.9,50,170,.16,.5,.05);riser(25.5,1.05,60,260,.07)
boom(26.62,.38);zap(26.6,.34,12);click(26.62,.4);lamp(26.66,.12)
zoomin(28.72);bed(28.7,6.5,50,200,.06)
[tick(29.0+k*.13,350+120*R(),.035,-.5) for k in range(18)]
def gate(t0,o):
    zap(t0-.1,.22,8);d=.3;t=ax(d);f=(180+500*t/d) if o else (680-500*t/d);put(fx,fade(np.tanh(2*S(sweep(f)))*.5+nz(d,400,2500)*.4,.01,.05),t0,.13);thud(t0+(.02 if o else .16),.3,70,.7)
gate(31.45,1);gate(33.05,0);gate(34.25,1)
for a0,b0 in((31.6,33.1),(34.4,35.1)):
    k=a0
    while k<b0:tick(k,900+500*R(),.045,R()-.3);k+=.045
slam(34.52)
for k,t0 in enumerate((36.25,37.45,38.25,38.95)):zap(t0-.1,.13,4);click(t0,.32);lamp(t0+.05,.12,880*2**([0,4,7,12][k]/12))
bed(39.5,6,90,220,.03);click(40.6);down(40.62,.4,.10,400);click(41.35,.16);lamp(41.4,.07);click(41.95);down(41.97,.4,.12,400);click(42.85,.2);lamp(42.9,.12);slam(44.65)
for k,t0 in enumerate((46.5,46.85,47.15)):thud(t0,.4,60+k*12);popp(t0,.12,400+k*120)
for t0,f in((48.2,523),(48.8,659),(49.1,784)):popp(t0,.13,f);ding(t0,.06,(f*2,))
for t0 in(50.6,50.8):thud(t0,.3,70);popp(t0,.12,600)
[ding(51.25+k*.225,.05,(1175,)) for k in range(4)];[ding(55.25+k*.2,.05,(988,)) for k in range(7)]
for t0 in(52.15,58.55,60.75,62.55):thud(t0,.42,60);popp(t0,.13,480);[tick(t0+.35+k*.05,900+k*80,.05) for k in range(6)]
click(56.85,.3);click(58.2,.15);click(53.3,.25);click(53.45,.25);lamp(53.5,.12,880);click(59.35,.25);tick(59.4,1200,.09);click(61.65,.25);click(61.7,.2);down(61.75,.3,.08,420)
click(65.5,.36);lamp(65.55,.15,1175);click(69.35,.4);down(69.37,.35,.08,420);lamp(69.42,.17,880);ding(69.6,.10,(1760,2637))
for t0,f in((73.05,523),(73.48,587),(73.76,659),(74.2,698),(74.62,1047)):popp(t0,.12,f);ding(t0,.07,(f*2,))
cheer(74.7,2.2,.05);[popp(75.4+k*.07,.10,700+k*130) for k in range(4)]
for k in range(5):thud(77.5+k*.12,.28,60+k*8);clank(77.5+k*.12,.06)
[tick(78+k*.07,900+600*R(),.05,R()-.5) for k in range(30)]
zoomin(80.3)
for k in range(75):t=ax(.05);put(fx,(S(P*(1200+1600*R())*t)+nz(.05,2000,9000)*.4)*E(-t*80),80.95+R()*2.1,.05,R()*1.4-.7)
riser(80.6,2.3,80,420,.10);bed(80.6,2.6,60,260,.14)
for f,o in((523,0),(659,.09),(784,.18),(1047,.27)):t=ax(.7);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*5),83.6+o,.10)
click(83.7,.3);lamp(83.95,.14,880);cheer(83.7,3.4,.07);cheer(87,2.6,.035);thud(89.2,.4);ding(89.22,.13)
# ---- music, 112 bpm: sparse for the secret, full for the finale
B=60/112
def pl(f,d=.35,b=6):t=ax(d);return (S(P*f*t)+.4*S(2*P*f*t)*E(-t*9)+.15*S(3*P*f*t)*E(-t*20))*E(-t*b)*np.minimum(1,t/.004)
n2=lambda m:440*2**((m-69)/12);root=[45,41,48,43];tt=0;k=0
while tt<89.4:
    lvl=1
    if 24.6<tt<26.9 or 89.0<tt or 69.3<tt<69.9:lvl=0
    elif 20.9<tt<24.6:lvl=.8
    elif 26.9<tt<35.2 or 62.6<tt<69.3:lvl=.55
    r=root[(k//8)%4];mi=(k//8)%4==0;ch=[0,3 if mi else 4,7,12]
    if lvl:
        if k%4 in(0,3):put(mu,pl(n2(r-12 if r>43 else r),.4,5),tt,.34*lvl)
        put(mu,pl(n2(r+24+ch[[0,2,1,3,2,1,3,2][k%8]]),.25,13),tt,.13,[-.4,.4][k%2])
        if lvl==1:
            if k%2:put(mu,nz(.05,5000,12000)*E(-ax(.05)*80),tt,.05,.2)
            if k%4==0:t=ax(.16);put(mu,S(sweep(48+90*E(-t*45)))*E(-t*16),tt,.36)
            if tt>35 and k%4==2:t=ax(.12);put(mu,nz(.12,1200,6000)*E(-t*32),tt,.10)
            if (35.2<tt<39.4 or tt>69.9) and k%2==0:put(mu,pl(n2(r+36+ch[[2,1,3,2][(k//2)%4]]),.5,7),tt,.07,.3)
    tt+=B/2;k+=1
for f in(440,554,659,880):t=ax(1.1);put(mu,fade(S(P*f*t)*E(-t*3),.004,.2),89.2,.09)
w=wave.open('v90.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
v=v*.72;mix=v[:,None]+mu*.48*(1-.5*k)[:,None]+fx*.78*(1-.45*k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'music',db(mu*.48*(1-.5*k)[:,None]),'fx',db(fx*.78*(1-.45*k)[:,None]))
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
