import numpy as np, wave
sr=48000;D=119.9333;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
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
def button(t0,g=1):thud(t0,.62*g,58,.7);click(t0,.32*g);popp(t0+.02,.12*g,300);ding(t0+.06,.07*g,(784,1175))
def stamp(t0,n=0):thud(t0,.42,72,.8);clank(t0,.07);ding(t0+.12,.10,(988*2**(n/12),1482*2**(n/12)))
def hop(t0,d=.22):sweepn(t0-d,320,640,d,.07);thud(t0,.2,110,.6)
def snore(t0):sweepn(t0,120,85,.42,.07);sweepn(t0+.5,85,130,.3,.04)
def bleep(t0,f,d=.07,g=.05):t=ax(d);put(fx,fade(np.sign(S(P*f*t)),.002,.01),t0,g)
def blast(t0,d,g):bed(t0,d,60,1500,g,.15,.4);bed(t0,d,1500,6000,g*.35,.15,.4)

def bead(t0,g=.10,p=0):
    for f in(1850+300*R(),3100+500*R()):t=ax(.045);put(fx,S(P*f*t)*E(-t*95),t0,g,p)
    t=ax(.03);put(fx,nz(.03,900,5000)*E(-t*160),t0,g*.8,p)
def beads(a,b,g=.10,r=4.19):
    [bead((n+.6)/r,g*(.7+.5*R()),.1) for n in range(int(a*r),int(b*r)) if a<=(n+.6)/r<b]
def paperf(t0,g=.12,d=.28):t=ax(d);put(fx,nz(d,1500,9000)*S(np.pi*(t/d)**.6)**2*(.6+.4*S(P*31*t)),t0,g)
def tape(a,b,g=.17):
    d=b-a;t=ax(d);n=len(t);f=500+900*S(np.pi*t/d)+260*S(P*13*t)
    put(fx,fade((np.sign(S(sweep(f)))*.28+S(sweep(2.03*f))*.4+nz(d,1200,8000)*.55)*(.65+.35*S(P*17*t)),.03,.05),a,g);click(a,.35);click(b-.03,.35);thud(b-.02,.28,80)
def plop(t0,g=.13):sweepn(t0,260,760,.1,g);popp(t0+.03,g*.6,500)
def slamb(t0,g=.6):thud(t0,g,46);clank(t0,.10);bed(t0,.45,300,3000,.07,.01,.35)
cuts=[2.1,4.15,6.05,7.62,9.05,12.45,16.3,18.4,19.95,23.45,25.75,28.7,31.7,33.95,34.72,35.95,36.92,39.8,41.85,44.9,46.75,54.75,57.2,60.25,66.45,69.25,71.4,74.8,76.9,80.85,86.45,88.2,90.4,92.42,96.0,99.1,100.75,102.35,103.95,105.05,106.95,109.45,115.4]
for k,t in enumerate(cuts):whoosh(t+.05,.15,[.25,-.25][k%2])
# the hole, the man, his picture
popp(0,.2,260);ding(.12,.13,(1047,1568,2093));bed(0,2.1,2500,9000,.03,.05,.4)
[thud(2.2+k*.286,.17,105,.6) for k in range(5)];ding(4.4,.11,(1319,1976));sweepn(6.3,500,1100,.3,.07);sweepn(6.62,1100,420,.3,.07);popp(6.85,.15,380)
sweepn(9.3,400,900,.4,.09);bed(9.3,.5,200,1200,.12,.05,.2);slamb(10.22,.5);bed(10.5,1.9,3000,9000,.04,.3,.5);ding(11.05,.10,(988,1482))
[tick(12.65+k*.25,900 if k%2 else 700,.08) for k in range(8)];[tick(14.5+k*.10,1100 if k%2 else 850,.07) for k in range(19)];sweepn(14.45,200,330,.95,.05);sweepn(15.4,330,200,.9,.05);snore(15.3)
for k in range(8):sweepn(16.95+k*.21,300 if k%2 else 420,420 if k%2 else 300,.17,.09,(-1)**k*.4)
down(18.55,.7,.13,300)
# few of them get in
[(bead(20.3+k*.11,.07,R()-.5)) for k in range(21)];thud(22.72,.6,50);popp(22.72,.25,220);riser(22.5,.24,150,500,.10);[bead(22.8+k*.035,.08,R()-.5) for k in range(26)];ding(23.6,.12,(1047,1319,1568));down(24.95,.6,.14,320)
flow(26.0,.55,500,900,.05);sweepn(27.25,700,240,.4,.09);popp(27.35,.13,300)
sweepn(29.5,1400,700,.6,.06);clank(30.12,.18);thud(30.12,.35,90);ding(30.2,.16,(1319,1976,2637));flow(31.9,.35,500,900,.05);riser(32.3,1.2,300,1100,.06);ding(33.62,.17,(1568,2093,3136))
[thud(35.2+k*.327,.22,100,.7) for k in range(2)];down(35.3,.55,.13,320)
clank(37.1,.12);thud(37.1,.3,85)
for a,b in((37.75,38.1),(38.1,38.55),(38.55,39.0),(39.0,39.45)):[tick(a+j*.035,1500+R()*300,.05) for j in range(int((b-a)/.035))];sweepn(a,300,420,b-a,.05)
click(39.45,.3);ding(39.47,.18,(1319,1760,2637))
riser(40.0,1.6,300,1500,.08);bed(40.0,1.8,3000,9000,.05,1.2,.2)
# a door from a balcony
slamb(42.35,.5);bed(42.9,.3,300,1500,.12,.05,.1);bed(43.62,.15,300,1500,.10,.02,.05);[slamb(T,.42) for T in(43.78,44.17,44.31,44.45)];[bed(T,.06,400,2000,.12,.01,.03) for T in(44.05,44.24,44.38)]
paperf(45.05,.16);thud(45.84,.3,90);ding(45.86,.17,(1047,1319,1568,2093));click(46.9,.15)
[paperf(47.2+i*.14,.09,.13) for i in range(10)];[paperf(48.6+i*.07,.08,.11) for i in range(20)];[paperf(50+i*.0517,.08,.10) for i in range(28)];[(slamb(T,.3),paperf(T2,.14)) for T,T2 in((48.84,49.0),(51.14,51.2))]
thud(51.9,.6,60);bleep(51.9,165,.35,.09);bed(52.6,1.0,200,2500,.16,.3,.4);[paperf(53.0+k*.05,.15,.2,) for k in range(14)];clank(53.7,.10)
# little squares
slamb(55.2,.55);[bead(55.85+k*.028,.09,R()-.5) for k in range(48)];ding(56.95,.15,(1047,1319,1568,2093))
[popp(57.95+k*.21,.08,700+200*R()) for k in range(12)];[zap(58.85+k*.32,.09,4) for k in range(5)];hum(58.8,1.5,.03,110)
[bleep(60.4+k*.075,(523,587,659,784,880,1047)[int(R()*6)],.05,.035) for k in range(11)];[tick(62.0+k*.06,900+500*R(),.05,R()-.5) for k in range(22)];ding(63.2,.12,(1319,1760,2637))
sweepn(65.2,1400,300,.32,.10);bed(65.2,.32,1500,8000,.10,.03,.08);[bleep(65.62+k*.05,600+70*k,.04,.035) for k in range(10)];sweepn(67.87,300,800,.4,.12);thud(68.3,.3,90);ding(68.36,.16,(1047,1319,1568))
ding(70.0,.08,(784,1175));sweepn(70.35,500,300,.5,.10);[popp(73.45+k*.12,.13,420+90*k) for k in range(3)]
[bead(75.05+k*.03,.09,R()-.5) for k in range(44)];ding(76.4,.13,(1319,1760,2637))
for T,f in((77.08,523),(78.14,659),(79.28,784)):ding(T,.15,(f,f*2,f*3));click(T,.15)
[popp(T,.15,500) for T in(81.05,81.37,81.57)];[(sweepn(82.76+k*.03,900-50*k,1300,.25,.04,R()-.5)) for k in range(8)];popp(83.2,.16,560);riser(83.38,.95,400,1300,.06);ding(84.35,.13,(1047,1319,1568));thud(84.93,.4,75);riser(84.75,.7,500,1600,.05);ding(85.5,.17,(1319,1760,2637))
# the door has to go
clank(87.45,.2);sweepn(87.45,400,1400,.45,.10);bed(87.45,.6,300,2500,.12,.05,.3);slamb(88.35,.35)
flow(88.5,1.7,1300,420,.07);ding(90.28,.12,(1319,1976))
sweepn(91.35,900,300,.36,.08);slamb(91.75,.55);t=ax(1.0);put(fx,fade(nz(1.0,150,1100)*(.6+.4*S(P*11*t)),.15,.15),91.6,.12)
sweepn(92.6,300,900,.25,.11);popp(92.85,.2,560);[sweepn(93.2+k*.12,600-90*k,420-60*k,.14,.09) for k in range(4)];flow(94.0,1.65,1200,420,.08);[flow(96.1+k*.3125,.27,1700,800,.06) for k in range(4)];ding(96.35,.14,(1319,1760,2637))
sweepn(97.55,900,2600,1.3,.09);riser(97.6,1.2,200,1400,.06);popp(98.85,.25,600);slamb(98.95,.5);ding(98.98,.16,(1047,1319,1568,2093))
sweepn(99.35,500,1200,.35,.08);sweepn(99.7,1200,400,.32,.08);plop(100.05,.18);[thud(100.21+k*.242,.18,120,.7) for k in range(3)]
sweepn(101.2,700,1300,.2,.09);down(102.5,.9,.14,260);bed(103.0,4.0,3500,9000,.035,.5,.4)
for k in range(8):sweepn(103.1+k*.5,3900,4100,.05,.02,.4);sweepn(103.18+k*.5,3900,4100,.05,.02,.4)
bed(104.0,1.0,1500,9000,.06,.05,.2);snore(105.15);[hop(106.1+k*.25,.12) for k in range(4)]
[(click(108.08+k*.2,.28),paperf(108.1+k*.2,.12,.12),popp(108.12+k*.2,.10,420+40*k)) for k in range(6)]
[(thud(109.9+k*.2,.32,110-6*k,.8),bleep(109.9+k*.2,392*2**((0,2,4,7,9,12)[k]/12),.09,.045)) for k in range(6)]
riser(110.95,.8,250,1500,.10);boom(111.75,.16);ding(111.76,.2,(1047,1319,1568,2093));sweepn(112.12,900,500,.3,.07);popp(112.42,.15,420)
sweepn(113.95,300,1000,.45,.13);thud(114.45,.35,90);ding(114.5,.10,(988,1482))
riser(116.6,2.7,60,420,.10);bed(116.6,2.8,100,900,.09,2.2,.1);boom(119.35,.12)

# ---- music: maqsum, D hijaz
G=.2
def oud(f,d=.5):
    t=ax(d);return sum(S(P*f*h*t*(1+.0006*h*h))*E(-t*(4+2.6*h))/h**1.15 for h in range(1,9))*np.minimum(1,t/.002)+.12*np.pad(nz(.02,1500,7000),(0,len(t)-960))
def dum(T,g):t=ax(.3);put(mu,S(sweep(66+70*E(-t*38)))*E(-t*11),T,g)
def tek(T,g,p=.2):t=ax(.1);put(mu,(nz(.1,1400,7000)*.7+.5*S(P*430*t))*E(-t*42),T,g,p)
n2=lambda m:440*2**((m-69)/12)
MEL=[62,None,66,67,69,None,67,66, 63,None,66,None,62,None,None,None, 69,None,70,69,67,None,66,67, 66,63,66,None,62,None,None,None,
     74,None,72,70,69,None,70,69, 67,None,66,67,69,None,None,None, 67,66,67,69,66,None,63,None, 62,None,63,66,62,None,None,None]
BASS=[38,38,38,38,43,43,38,38]
OFF=[(14.45,16.35),(18.6,20.0),(24.9,25.8),(35.3,36.9),(39.5,41.9),(51.9,54.8),(65.2,65.6),(70.4,71.4),(92.5,93.1),(102.5,103.9),(111.7,112.5),(116.6,119.9)]
LOW=[(0,2.1),(12.45,14.45),(20.0,22.7),(57.2,60.2),(71.4,75.0),(80.85,83.3),(103.9,107.0),(115.4,116.6)]
tt=.2;k=0;inn=lambda L:any(a<=tt<b for a,b in L)
while tt<119.6:
    lvl=0 if inn(OFF) else .55 if inn(LOW) else 1;q=k%8
    if lvl:
        if q in(0,4):put(mu,oud(n2(BASS[(k//8)%8]),.7),tt,.17*lvl)
        m=MEL[k%64]
        if m:put(mu,oud(n2(m)),tt,.105*(1 if lvl==1 else .75),-.25)
        if lvl==1:
            if q in(0,4):dum(tt,.42)
            if q in(1,3,6):tek(tt,.13)
            if q in(2,5,7):tek(tt,.045,-.3)
        elif q in(0,4):dum(tt,.2)
    tt+=G;k+=1
w=wave.open('v1.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
v=v*(10**(-17.8/20)/np.sqrt(np.mean(v**2)));gm=mu*.48*(1-.5*k)[:,None];gx=fx*.74*(1-.55*k)[:,None]
# keep every word clear: where the effects come within 9 dB of a word, pull them down for that word only
import json
bp=lambda x:filt(x,300,4000);bv=bp(v);bx=bp((gx+gm).mean(1));gd=np.zeros(N);low=[]
for q in json.load(open('s/vo.json')):
    i,j=int(q[0]*sr),int((q[0]+max(q[1],.15))*sr);r=lambda x:np.sqrt(np.mean(x[i:j]**2)+1e-12);d=20*np.log10(r(bv)/r(bx))
    if d<9:gd[max(0,i-int(.02*sr)):j]=np.maximum(gd[max(0,i-int(.02*sr)):j],min(9-d,18));low.append((round(d,1),q[0],q[2]))
print(len(low),'words protected, worst',sorted(low)[:8])
w9=np.hanning(int(.06*sr));gd=np.convolve(gd,w9/w9.sum(),'same');gx=gx*(10**(-gd/20))[:,None];gm=gm*(10**(-np.minimum(gd,8)/20))[:,None];mix=v[:,None]+gm+gx
bx=bp((gx+gm).mean(1));af=[]
for q in json.load(open('s/vo.json')):
    i,j=int(q[0]*sr),int((q[0]+max(q[1],.15))*sr);af.append((round(20*np.log10(np.sqrt(np.mean(bv[i:j]**2)+1e-12)/np.sqrt(np.mean(bx[i:j]**2)+1e-12)),1),q[0],q[2]))
print('after',sorted(af)[:8])
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'music',db(gm),'fx',db(gx))
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((mix*32767).astype(np.int16).tobytes())
