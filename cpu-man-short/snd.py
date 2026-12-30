import numpy as np, wave
sr=48000;D=119.3333;N=int(D*sr);rng=np.random.default_rng(3);R=rng.random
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
cuts=[2.1,4.86,6.1,7.3,8.22,9.2,11.85,13.62,18.15,20.5,22.55,24.68,29.3,30.16,31.0,32.1,35.0,36.72,39.0,41.4,43.12,44.22,45.26,46.95,48.1,54.75,56.36,58.35,60.15,61.05,63.35,64.28,66.3,68.15,71.0,72.6,74.0,76.85,78.05,83.15,84.45,86.05,87.2,88.2,91.7,102.0,103.5,105.7,108.0,109.75,117.3]
for k,t in enumerate(cuts):whoosh(t+.05,.15,[.25,-.25][k%2])
# the man and his beads
beads(0,2.1,.12);tick(2.9,900,.06);paperf(2.45,.10);beads(4.9,6.1,.17);sweepn(6.3,700,1100,.12,.07);ding(6.5,.09,(1319,1976));beads(7.3,8.1,.12,8)
[paperf(8.42+k*.075,.10,.12) for k in range(12)];thud(9.3,.3,70);down(8.5,.6,.10,300)
popp(9.4,.2,420);[tick(11.95+k*.03,700+k*45,.055,R()-.5) for k in range(30)];riser(11.9,.95,150,800,.07);ding(12.86,.14,(988,1482,1976))
# one block per question
slamb(14.75);ding(14.9,.08,(988,1482));[(sweepn(T,420,820,.2,.07,p),plop(T+.46,.14)) for T,p in((16.1,-.5),(16.5,.5))];[bleep(16.95+k*.1,440+110*k,.06,.04) for k in range(4)];popp(17.36,.2,420);ding(17.44,.17,(1047,1319,1568,2093))
slamb(19.25);slamb(21.2);[(thud(22.95+i*.118,.34,70+4*i,.9),bleep(22.95+i*.118,330*2**(i/12),.06,.035)) for i in range(17)]
[sweepn(24.75+k*.16,150-12*k,95-6*k,.16,.10) for k in range(4)];bed(24.8,1.3,60,500,.16,.4,.2);[(thud(25.45+k*.085,.45,60+R()*50,.9),clank(25.45+k*.085,.07)) for k in range(8)]
tape(26.15,27.45)
# back to him
beads(27.6,30.1,.12);ding(29.42,.09,(1568,2093));paperf(30.25,.10);ding(30.32,.08,(1319,1760));sweepn(31.08,400,1100,.34,.09);beads(31.4,32.0,.13)
slamb(33.12,.66);boom(33.12,.10);[(click(33.55+k*.36,.18),bleep(33.6+k*.36,(523,659,784,988)[k%4],.09,.04)) for k in range(5)]
sweepn(35.6,900,200,.5,.07);slamb(36.12,.7);boom(36.12,.30);slamb(37.2,.5);ding(37.3,.09,(1175,1760));sweepn(37.78,500,900,.14,.06);sweepn(38.28,900,420,.36,.09);thud(38.64,.25,95);bleep(38.68,784,.1,.05)
[paperf(40.36+k*.09,.13,.12) for k in range(7)];ding(41.0,.11,(1319,1760));[(bleep(41.5+k*.5,523+130*k,.08,.05),popp(41.55+k*.5,.12,480+60*k)) for k in range(3)]
# slow
clank(43.4,.18);thud(43.6,.5,60);riser(43.62,.45,60,240,.10);down(44.1,.5,.12,220);[thud(44.3+k*.42,.17,100,.5) for k in range(3)];click(45.65,.2);zap(45.9,.10,3);ding(45.97,.15,(1047,1319,1568))
bed(47.0,2.7,120,700,.045,.4,.4);snore(47.35);ding(47.32,.05,(196,294));[thud(48.15+k*.38,.19,95,.5) for k in range(4)];snore(48.8)
tape(49.72,51.15)
beads(51.2,51.6,.10);[tick(51.95+k*.224,520,.10) for k in range(5)];popp(53.2,.13,600);sweepn(54.82,420,1000,.16,.08);sweepn(55.05,900,300,.3,.07);popp(55.36,.15,300);thud(55.72,.2,140,.7)
slamb(57.42,.52);ding(57.55,.09,(1047,1568));[(sweepn(58.1+k*.32,700,400,.26,.05),popp(58.42+k*.32,.13,440+70*k)) for k in range(4)]
[(sweepn(60.1+k*.15,600+60*(k%4),1200,.13,.05,R()-.5),popp(60.4+k*.15,.09,480+70*(k%4))) for k in range(8)];ding(60.35,.10,(1319,1760,2637))
# he stops, one half at a time
beads(61.1,61.6,.10);tick(62.4,800,.05);snore(63.5);beads(64.35,66.2,.14);snore(65.2);sweepn(66.35,500,330,.3,.06)
for k in range(5):
    T=68.2+.62*k
    if k:
        if k%2:bleep(T+.05,587,.12,.045)
        else:tick(T+.05,1100,.08)
# the line: a step every .8 s
def ph(t):
    K=[(70.6,0),(78,9.25),(86.95,9.25),(89.15,11.6),(89.85,9.25),(91.8,11.7),(92.88,13.7),(93.7,16.6),(94.6,22),(95.7,31)];return np.interp(t,[a for a,_ in K],[b for _,b in K])
last=0
for i in range(int(70.6*200),int(95.7*200)):
    T=i/200
    if 78<T<86.95 or 88.3<T<89.85:last=int(ph(T));continue
    n=int(ph(T))
    if n>last:
        dd=min(.4,.4*(1 if T<92 else max(.15,(95.8-T)/3.8)));tick(T,720,.08,-.3);sweepn(T+.01,340,560,dd*.5,.05,-.2);bleep(T+dd*.6,(523,659,784,988)[n%4],dd*.3,.035);popp(T+dd,.10,460+50*(n%4))
    last=n
ding(73.05,.12,(1047,1319,1568,2093));ding(75.2,.12,(1319,1760,2637));ding(76.0,.10,(1319,1760,2637))
sweepn(76.95,900,380,.35,.09);popp(77.3,.13,360);paperf(78.3,.10);sweepn(80.45,500,1100,.4,.08);ding(80.85,.08,(1319,1976));sweepn(81.3,700,420,.3,.08);ding(81.6,.08,(784,1175))
[tick(83.2+k*.25,620,.07) for k in range(11)];sweepn(84.55,520,380,.4,.07);[hum(84.7+k*.3,.12,.03,196) for k in range(4)];sweepn(86.12,300,150,.22,.10)
slamb(86.42,.5);[tick(86.55+k*.09,900+120*k,.09) for k in range(5)];ding(87.05,.12,(1319,1976))
sweepn(88.35,320,120,.4,.13);hum(88.36,.35,.09,110);thud(88.36,.35,60);tape(89.15,89.85,.13)
# faster
riser(91.95,3.75,80,1150,.10);bed(92.0,3.72,400,6000,.06,2.8,.03);[thud(T,.4,60) for T in(92.88,93.69,94.6)];[bleep(94.1+k*.2,880+220*(k%2),.09,.035) for k in range(8)];[zap(93.9+k*.3,.09,4) for k in range(6)]
slamb(95.72,.7);boom(95.72,.5);tape(96.05,98.35,.17)
# he is no machine either
beads(98.5,101.5,.13,15);bed(98.9,2.7,2500,9000,.055,1.2,.25);[sweepn(99.0+k*.35,900,1300,.12,.04) for k in range(6)];bed(100.6,1.1,400,3000,.09,.2,.15);down(101.55,.35,.12,300);bed(101.7,.9,3000,9000,.05,.02,.7)
[(popp(102.25+i*.13,.14,380+50*i),thud(102.25+i*.13,.2,90)) for i in range(7)];beads(102.5,103.5,.09,22);ding(103.05,.10,(1047,1319,1568))
[slamb(104.0+i*.13,.40) for i in range(8)];boom(104.9,.16);ding(105.0,.15,(1047,1319,1568,2093))
[(sweepn(105.65+k*.16,1000,500,.14,.04,R()-.5),popp(105.8+k*.16,.09,430+60*(k%5),R()-.5) if 0 else popp(105.8+k*.16,.09,430+60*(k%5))) for k in range(14)]
# small enough
sweepn(108.15,900,2600,1.4,.09);[(popp(109.32+i*.09,.12,500*2**(i/12)),bleep(109.32+i*.09,523*2**((0,4,7,12,16,19,24,28)[i]/12),.07,.03)) for i in range(8)];ding(109.35,.10,(1568,2093))
sweepn(109.8,600,300,.9,.06);popp(110.72,.15,300);thud(110.75,.2,110);sweepn(111.6,900,400,.35,.06);thud(111.97,.5,70);clank(111.97,.13);boom(111.97,.12)
for k,f in enumerate((523,659,784,1047,1319)):t=ax(1.4);put(fx,(S(P*f*t)+.4*S(2*P*f*t))*E(-t*2.8),112.02+k*.07,.08)
ding(113.7,.17,(1047,1319,1568,2093));cheer(113.75,1.2,.07);[tick(116.1+k*.05,900,.07) for k in range(8)];stamp(117.4,0);beads(117.9,119.25,.12)

# ---- music: maqsum on a .2 s grid, so the line's .8 s step falls on the beat; D hijaz
G=.2
def oud(f,d=.5):
    t=ax(d);return sum(S(P*f*h*t*(1+.0006*h*h))*E(-t*(4+2.6*h))/h**1.15 for h in range(1,9))*np.minimum(1,t/.002)+.12*np.pad(nz(.02,1500,7000),(0,len(t)-960))
def dum(T,g):t=ax(.3);put(mu,S(sweep(66+70*E(-t*38)))*E(-t*11),T,g)
def tek(T,g,p=.2):t=ax(.1);put(mu,(nz(.1,1400,7000)*.7+.5*S(P*430*t))*E(-t*42),T,g,p)
n2=lambda m:440*2**((m-69)/12)
MEL=[62,None,66,67,69,None,67,66, 63,None,66,None,62,None,None,None, 69,None,70,69,67,None,66,67, 66,63,66,None,62,None,None,None,
     74,None,72,70,69,None,70,69, 67,None,66,67,69,None,None,None, 67,66,67,69,66,None,63,None, 62,None,63,66,62,None,None,None]
BASS=[38,38,38,38,43,43,38,38]
OFF=[(9.15,9.6),(24.7,27.5),(44.0,45.2),(47.0,51.2),(66.3,68.2),(83.1,86.4),(88.3,90.0),(95.65,98.4),(101.5,102.1),(110.7,111.9),(116.0,117.3)]
LOW=[(0,2.1),(27.5,32.1),(43.1,44.0),(45.2,47.0),(51.2,56.4),(61.0,66.3),(68.2,71.0),(76.9,83.1),(98.4,101.5),(114.8,116.0),(117.3,119.4)]
tt=.2;k=0;inn=lambda L:any(a<=tt<b for a,b in L)
while tt<119.0:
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
v=v*10**(np.interp(np.arange(N)/sr,[91.6,91.75,92.7,92.8,95.2,95.4],[0,7,7,12,12,0])/20);v=v*(10**(-17.8/20)/np.sqrt(np.mean(v**2)));gm=mu*.48*(1-.5*k)[:,None];gx=fx*.74*(1-.55*k)[:,None]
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
