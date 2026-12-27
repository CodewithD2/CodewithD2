import numpy as np, wave
sr=48000;D=90.12;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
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
# ---- act 1
for t,g,p in((.52,.3,-.4),(1.74,.28,.4),(2.95,.28,.3),(3.72,.26,-.3),(5.86,.28,.2),(7.16,.3,-.2),(8.24,.3,.4),(8.9,.26,0)):whoosh(t,g,p)
for k in range(8):t=ax(.09);put(fx,S(P*(1500+400*R())*t)*E(-t*55),.05+k*.145,.05,.3)
thud(1.32,.75);bed(1.35,.8,3000,9000,.08,.01,.6)
for k in range(16):t=ax(.03);put(fx,nz(.03,2500,9000)*E(-t*160),1.34+R()*.45,.05+.16*R(),R()-.5)
ding(1.95,.16,(880,1320));[tick(2.2+k*.055,1200+k*60) for k in range(9)]
riser(2.75,.9,55,185,.12);t=ax(.35);put(fx,S(sweep(900*E(-t*4)))*E(-t*4),3.86,.15);ding(4.22)
for k in range(8):t=ax(.05);put(fx,nz(.05,900,3500)*E(-t*60),4.25+k*.1+R()*.03,.10,R()-.5)
bed(5.9,2.2,3500,10000,.05);[drip(6.0+k*.1+R()*.04,.12,R()-.5) for k in range(12)]
d=2.4;t=ax(d);put(fx,fade((nz(d,90,700)*.8+nz(d,700,4500)*.4)*np.minimum(1,t/.4),.02,.5),7.05,.34)
for k in range(18):d=.03+.08*R();t=ax(d);put(fx,fade((np.sign(S(P*(90+60*R())*t))*.5+nz(d,1500,9000))*E(-t*14),.001,.01),8.3+k*.052,.14+.12*R(),R()*1.4-.7)
def boom(t0,g):
    d=2.2;t=ax(d);put(fx,S(sweep(28+60*E(-t*7)))*E(-t*2.1),t0,.95*g);put(fx,nz(d,40,900)*E(-t*2.6),t0,.75*g);put(fx,nz(.5,900,8000)*E(-ax(.5)*9),t0,.35*g)
boom(9.25,1)
# ---- act 2
for t,p in((10.7,-.3),(11.8,.2),(12.86,-.4),(14.46,.3),(17.46,0),(21.2,.3),(24.42,-.3),(26.5,0),(38.72,.3),(47.75,-.3),(49.98,.2),(51.12,-.2),(52.85,.2),(56.15,.4),(57.42,-.4),(59.02,.3),(60.42,-.2),(64.3,.3),(66.2,-.3),(68.95,.2),(70.74,-.4),(71.95,.4),(74.2,-.3),(75.72,.2),(76.95,.3),(78.1,-.3),(80.5,.3),(82.42,-.2),(84.55,.3),(87.85,0)):whoosh(t,.22,p)
for t in(42.75,45.55):whoosh(t,.16,0,1.1)
def down(t0,d=.8,g=.2,f=190):t=ax(d);put(fx,fade(np.tanh(2*S(sweep(f*E(-t*2.6/d*.8)+25)))*(1-t/d),.01,.1),t0,g)
clank(11.2,.3);thud(11.2,.4);down(11.22)                     # lever, power sags
[tick(12.95+k*.36,300,.12) for k in range(4)]                # snail
clank(14.6,.3);thud(14.6,.5);riser(14.62,1.6,60,210,.14)     # power back
bed(15,2.4,60,260,.16)
popp(17.7,.14);thud(18.05,.45,50);[ (thud(19.15+i*.125,.2,90,.6),tick(19.15+i*.125,520+i*50,.10)) for i in range(10)];ding(20.45,.10)
thud(21.56,.4);t=ax(.28);put(fx,fade(np.tanh(3*S(P*140*t)),.01,.05),21.98,.12);put(fx,fade(np.tanh(3*S(P*105*t)),.01,.05),22.2,.12);whoosh(22.45,.3,.6,.4)
riser(23.0,1.3,120,520,.07);bed(23,1.4,300,1800,.09)
t=ax(1.4);put(fx,fade(S(sweep(260-90*t/1.4))*.5,.1,.1),24.6,.05);thud(26.0,.75);clank(26.0,.28)
def zoomin(t):whoosh(t-.25,.35,0,.6);d=.6;q=ax(d);put(fx,fade(S(sweep(90+500*(q/d)**2)),.05,.1),t-.45,.10)
for t in(26.94,31.72,34.36,36.34):zoomin(t)
bed(26.9,4.9,60,220,.16);bed(34.3,2.1,60,220,.14)             # inside the seam
[popp(27.2+k*.34+R()*.1,.07,300+200*R()) for k in range(12)]
[tick(29.9+k*.17,180+40*R(),.10,R()-.5) for k in range(10)]   # heat bouncing off
t=ax(.8);put(fx,fade(nz(.8,200,1200)*(1+.6*S(P*17*t)),.05,.1),33.12,.15);popp(33.98,.18,260)
d=1.5;t=ax(d);put(fx,fade(nz(d,150,900)*(1+.7*S(P*13*t)),.05,.2),34.45,.16);[popp(34.6+k*.15,.12,500+60*k) for k in range(9)]
riser(36.5,.9,90,300,.05);bed(36.5,2.2,50,200,.05)
[ (thud(39.05+i*.13,.4,60),clank(39.05+i*.13,.16)) for i in range(4)]
[drip(40.35+k*.07,.10,R()-.5) for k in range(8)];d=6.2;t=ax(d)
for k in range(70):t=ax(.06);put(fx,S(sweep(260+300*R()+1500*t))*E(-t*45),41.65+R()*5.6,.06+.05*R(),R()-.5)
bed(42.2,2.6,2500,8000,.05);[ding(44.5+k*.11,.022,(2093+R()*900,)) for k in range(12)];[drip(45.75+k*.085,.09,R()-.5) for k in range(18)]
for i in range(50):t=ax(.05);put(fx,(nz(.05,1800,9000)*.5+S(P*(1500+i*26)*t))*E(-t*75),48.4+i*.029,.085,(i%2-.5)*.6)
clank(50.0,.12);whoosh(50.0,.25,.3,.7);[tick(50.2+k*.02,900+30*k,.04,R()-.5) for k in range(20)];whoosh(50.95,.22,-.3,.5);clank(51.4,.10)
clank(51.62,.22);thud(51.62,.4)
# fan: hum and air follow the same speed curve as the picture
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1));lp=lambda a,b,t:a+(b-a)*t
T=np.arange(N)/sr;sp=np.select([T<51.6,T<54.95,T<60.42,T<64.4,T<66.4,T<67.55,T<70.2,T<75.7,T<84],[0*T,6*ss(51.6,52,T),6*(1-ss(54.95,55.7,T)),5+4.5*S((T-60.42)*6),5+0*T,lp(5,12,ss(66.6,67,T)),lp(12,2.4,ss(67.9,68.6,T)),lp(2.4,8,ss(70.4,74,T)),lp(8,12.5,ss(75.7,76.1,T))],8+0*T)
nn=sp/12.5;air=np.concatenate([nz(10,250,2600) for _ in range(10)])[:N];ph=P*np.cumsum(60+230*nn)/sr;hum=S(ph)+.5*S(2*ph)+.3*S(3*ph)
scr=np.clip((T-75.7)/.3,0,1)*np.clip((77.5-T)/.2,0,1);fan=(air*nn**1.3*.17+hum*nn**1.5*.028+S(P*np.cumsum(900+500*nn+25*S(P*9*T))/sr)*scr*.03);fx+=fan[:,None]
popp(53.9,.12);[tick(55.5+k*.2,980,.12) for k in range(8)];riser(56.2,.85,180,900,.08)
for k in range(3):t=ax(.16);put(fx,fade(np.sign(S(P*880*t))*.4+S(P*880*t),.005,.03),57.02+k*.24,.09)
down(57.5,1.1,.2,300);thud(59.32,.7);down(59.3,1.0,.26,240);riser(60.45,.5,60,200,.12);clank(60.5,.16)
[popp(t,.14,f) for t,f in((62.7,500),(65.0,560),(65.5,760),(66.5,620),(66.9,800),(67.95,480),(68.35,420))]
[tick(64.6+k*.11,1500+(k%2)*500,.05,(k%2)-.5) for k in range(38)];clank(64.8,.12)
whoosh(69.55,.2,.2,.5);thud(70.12,.7,60);ding(70.16,.16,(880,1320));[tick(70.9+k*.09,1000+k*22,.06) for k in range(12)]
[tick(72.0+k*.125,900+k*45,.09) for k in range(17)];bed(74.2,1.6,2500,9000,.08);bed(74.2,1.6,80,400,.12)
riser(75.8,1.6,140,620,.09);t=ax(.12);clank(77.42,.2);ding(77.45,.2)
def cheer(t0,d,g):
    for k in range(int(d*16)):t=ax(.05);put(fx,nz(.05,900,3500)*E(-t*60),t0+R()*d,g*(.5+R()),R()-.5)
cheer(77.6,2.2,.06);thud(78.2,.5);[drip(83.99+k*.045,.14,R()-.5) for k in range(9)];thud(83.98,.35,70);t=ax(.5);put(fx,nz(.5,500,5000)*E(-t*9),83.98,.28);[ding(84.05+k*.09,.05,(2637+300*k,)) for k in range(4)]
for f,o in((523,0),(659,.09),(784,.18),(1047,.27)):t=ax(.7);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*5),84.75+o,.10)
cheer(84.8,4.5,.06);thud(88.9,.4);ding(88.92,.14)
# ---- music, 112 bpm: sparse for the secret, full for the finale
B=60/112
def pl(f,d=.35,b=6):t=ax(d);return (S(P*f*t)+.4*S(2*P*f*t)*E(-t*9)+.15*S(3*P*f*t)*E(-t*20))*E(-t*b)*np.minimum(1,t/.004)
n2=lambda m:440*2**((m-69)/12);root=[45,41,48,43];tt=0;k=0
while tt<89.4:
    lvl=1
    if 9.2<tt<10.6 or 59.3<tt<60.5 or 88.85<tt:lvl=0
    elif 10.6<tt<14.5:lvl=.6
    elif 26.9<tt<36.4:lvl=.5
    r=root[(k//8)%4];mi=(k//8)%4==0;ch=[0,3 if mi else 4,7,12]
    if lvl:
        if k%4 in(0,3):put(mu,pl(n2(r-12 if r>43 else r),.4,5),tt,.34*lvl)
        put(mu,pl(n2(r+24+ch[[0,2,1,3,2,1,3,2][k%8]]),.25,13),tt,.13,[-.4,.4][k%2])
        if lvl==1:
            if k%2:put(mu,nz(.05,5000,12000)*E(-ax(.05)*80),tt,.05,.2)
            if k%4==0:t=ax(.16);put(mu,S(sweep(48+90*E(-t*45)))*E(-t*16),tt,.36)
            if tt>38.7 and k%4==2:t=ax(.12);put(mu,nz(.12,1200,6000)*E(-t*32),tt,.10)
            if (47.7<tt<52.8 or tt>70.1) and k%2==0:put(mu,pl(n2(r+36+ch[[2,1,3,2][(k//2)%4]]),.5,7),tt,.07,.3)
    tt+=B/2;k+=1
for f in(440,554,659,880):t=ax(1.1);put(mu,fade(S(P*f*t)*E(-t*3),.004,.2),88.95,.10)
# rewind
a,b=int(5.15*sr),int(5.86*sr);src=(mu+fx)[int(2.7*sr):int(5.15*sr)][::-1];mu[a:b]=src[np.linspace(0,len(src)-1,b-a).astype(int)]*.8
d=.71;t=ax(d);put(fx,fade(S(sweep(1500+900*S(P*2.3*t)+500*S(P*13*t)))*.5+nz(d,1500,7000)*.5,.02,.04),5.15,.09)
w=wave.open('v90.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
mix=v[:,None]*1.0+mu*.48*(1-.5*k)[:,None]+fx*.78*(1-.45*k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'music',db(mu*.48*(1-.5*k)[:,None]),'fx',db(fx*.78*(1-.45*k)[:,None]))
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
