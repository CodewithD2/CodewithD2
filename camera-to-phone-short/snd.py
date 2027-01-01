# The sound: the recorded voice, and the sound of each part as it is fitted. No music.
import numpy as np,wave,json
sr=48000;N=int(4668/30*sr);P=2*np.pi;rng=np.random.default_rng(9);R=rng.random;E=np.exp;S=np.sin;ax=lambda d:np.arange(int(d*sr))/sr
def filt(x,lo,hi):
    f=np.fft.rfftfreq(len(x),1/sr);X=np.fft.rfft(x);return np.fft.irfft(X/np.sqrt(1+(lo/np.maximum(f,1e-3))**6)/np.sqrt(1+(f/hi)**6),len(x))
def nz(d,lo,hi):x=filt(rng.standard_normal(int(d*sr)),lo,hi);return x/np.abs(x).max()
fx=np.zeros((N,2))
# the first half keeps its old clock: every part's moment is moved onto the new recording
TM=json.load(open('s/tmap.json'));OLDT=True
def at(t):
    if not OLDT:return t
    for K in TM:
        if t<K[0][1]:return K[0][0]
        for(x0,o0),(x1,o1)in zip(K,K[1:]):
            if t<o1:return x0+(t-o0)*(x1-x0)/(o1-o0)
    return None
def put(x,t,g=1,p=0):
    t=at(t)
    if t is None:return
    i=int(t*sr);x=x[max(0,-i):];i=max(0,i);x=x[:max(0,N-i)];fx[i:i+len(x),0]+=x*g*np.sqrt((1-p)/2)*1.414;fx[i:i+len(x),1]+=x*g*np.sqrt((1+p)/2)*1.414
def fade(x,a=.005,r=.02):
    x=x.copy();n,m=int(a*sr),int(r*sr);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
# a struck body: its own set of modes, a contact click, and the weight behind it
def hit(t0,f,g,dec=18,n=9,body=70,bg=.5,br=.5,p=0,d=.7,spread=1.0):
    t=ax(d);x=np.zeros(len(t));r=1.
    for k in range(n):
        r=1+k*(.62+.33*R())*spread+.13*k*k*spread;x+=S(P*min(f*r,15000)*t*(1+.002*R())+R()*6)*E(-t*dec*(1+.45*k))/(1+k*.55)
    x*=np.minimum(1,t/.0006);x/=np.abs(x).max();put(x,t0,g*.55,p)
    q=nz(.03,1200,9000)*E(-ax(.03)*220);put(q,t0,g*br,p)
    if bg:t=ax(.25);put(S(P*(body*t+body*.02*(1-E(-t*60))))*E(-t*26),t0,g*bg,p)
def clk(t0,g=.2,f=2600,p=0):hit(t0,f,g,70,6,160,.15,.8,p,.16)      # small steel click
def metal(t0,g=.5,f=620,p=0):hit(t0,f,g,15,10,75,.8,.5,p)              # plate on plate
def steel(t0,g=.4,f=1500,p=0):hit(t0,f,g,9,9,110,.35,.5,p,.9)
def glass(t0,g=.3,f=2900,p=0):hit(t0,f,g,7,7,180,.1,.3,p,1.1,1.5)
def wood(t0,g=.5,f=210,p=0):hit(t0,f,g,34,7,62,.9,.5,p,.4)
def rub(t0,d,lo,hi,g,a=.05,r=.08,p=0,mod=None):
    x=nz(d,lo,hi);t=ax(d)
    if mod:x*=.55+.45*np.abs(S(np.pi*mod*t+R()*3))
    put(fade(x,min(a,d/2.1),min(r,d/2.1)),t0,g,p)
def air(t0,d,g=.1,p=0):t=ax(d);put(nz(d,180,1400)*S(np.pi*(t/d)**1.5)**2,t0,g,p)   # something moved past
def screw(t0,d=.22,g=.16,p=0):
    g*=1.7
    n=7
    for i in range(n):clk(t0+i*d/n,g*(.5+.5*i/n),3300+i*90+200*R(),p)
    rub(t0,d,1800,6000,g*.5,mod=34);metal(t0+d,g*1.1,980,p)
def thread(t0,d,g=.14,rate=16,p=0):                                    # metal thread turning, greased
    g*=1.6
    rub(t0,d,700,4200,g,.08,.12,p,rate);rub(t0,d,160,520,g*.9,.08,.12,p,rate/2)
    for i in range(int(d*rate)):clk(t0+i/rate+.008*R(),g*.28,2100+500*R(),p)
def ratchet(t0,d,n,g=.16,p=0):
    g*=1.8
    for i in range(n):q=(i+.5)/n;T=t0+d*(.5-np.arcsin(1-2*q)/np.pi);clk(T,g*(.8+.4*R()),2300+700*R(),p);hit(T,720+60*R(),g*.5,60,5,130,.4,.3,p,.12)
def film(t0,d,g=.16,p=0):g*=1.4;rub(t0,d,2200,9500,g,.03,.06,p,26);rub(t0,d,600,1800,g*.5,.03,.06,p,13)
def curtain(t0,d,g=.34,p=.2):                                          # cloth on a spring roller, then the stop
    t=ax(d);x=nz(d,500,5200)*(t/d)**.5;put(fade(x,.01,.008),t0,g,p);put(fade(S(P*(60*t+90*t*t/d))*(t/d),.01,.01),t0,g*.5,p)
    hit(t0+d,980,g*1.0,40,7,120,.8,.9,p,.3);clk(t0+d+.018,g*.35,1900,p)
def slap(t0,g=.6,p=0):hit(t0,330,g,26,8,88,.9,.9,p,.4);clk(t0+.012,g*.4,1700,p);hit(t0+.03,520,g*.25,30,6,90,.2,.3,p,.3)
def watch(a,b,f):
    t=a;k=0
    while t<b:clk(t,.10 if k%2 else .14,4200 if k%2 else 3500,-.15);t+=f;k+=1
# --- in the order of the film
steel(.02,.22,1900);steel(.06,.1,2700)
air(1.42,.45,.10);metal(1.86,.62,300);wood(1.865,.4);clk(1.99,.12,1500)
clk(2.55,.34,1300);hit(2.56,420,.2,30)                                  # the lamp switch
air(3.72,.4,.1);wood(4.12,.6,170);metal(4.125,.25,480)
for T,f in((9.52,300),(9.85,380),(10.1,430),(10.3,470),(10.56,350)):air(T-.25,.25,.05);metal(T,.44,f,-.1);wood(T+.004,.14,240)
for i in range(4):screw(10.58+i*.1,.2,.13,(-.3,.3)[i%2])
film(11.12,.62,.26);rub(11.14,.6,250,900,.10,mod=7);rub(11.8,.2,900,4000,.05)
watch(13.9,15.5,.2);watch(15.5,17.2,.1)
rub(20.95,.55,200,900,.05,.15,.25)                                      # a yawn, mostly breath
for q in(21.75,22.12,22.5):rub(q,.2,500,2600,.045,.06,.1)
air(24.42,.35,.08);clk(24.8,.3,1500)
rub(24.82,.72,900,5200,.27,.04,.05,0,52);rub(24.82,.72,180,700,.24,.04,.05,0,26)
t=ax(.74);put(fade((S(P*142*t)+.5*S(P*284*t+1)+.3*S(P*431*t))*(1+.3*S(P*26*t)),.06,.1),24.8,.055)
steel(25.6,.16,2200)
for q in range(5):clk(25.72+q*.07+.03*R(),.05,4200+900*R(),R()-.5)
rub(31.55,.45,900,4200,.12,mod=18);metal(31.57,.3,700);air(31.7,.4,.08)
air(32.5,.45,.06);glass(32.95,.42,2500);metal(32.96,.24,1100);clk(33.05,.14,2000)
for q in range(5):wood(38.52+q*.155,.17,230+25*(q%2))
rub(38.45,.75,700,3200,.07,mod=12);clk(39.21,.22,1400)
air(41.35,.36,.07);metal(41.72,.5,560);clk(41.8,.16)
thread(41.98,.8,.2,22);metal(42.8,.34,760)
thread(42.97,1.22,.2,15);clk(44.2,.26,1700)
rub(46.78,.32,300,1500,.05);rub(47.5,.35,300,1500,.05);rub(48.6,1.5,250,1200,.035,.4,.4)
rub(50.98,.5,500,3000,.10,mod=14);metal(51.5,.46,420);screw(51.6,.2,.10);rub(51.9,.35,400,2600,.06)
curtain(53.2,.42,.4,.15);curtain(54.08,.42,.4,-.15)
rub(58.55,.45,400,2800,.10);metal(59.0,.34,520);curtain(59.42,.76,.3,.2);curtain(59.66,.78,.3,-.1)
rub(60.52,1.5,400,2200,.035,.2,.3);rub(62.2,4.6,350,1500,.02,.6,.6)
air(69.35,.42,.07);hit(69.8,760,.42,38,9,95,.8,.7,.3,.3);clk(69.9,.2,1900,.3)
air(71.1,.34,.07);metal(71.45,.5,360,.1);clk(71.55,.2);steel(72.1,.32,1250,.1);clk(72.16,.2,2400);clk(72.24,.16,2900);steel(72.78,.34,1700,.1);screw(72.86,.18,.10)
ratchet(73.3,.96,16,.24,.1);film(73.3,.96,.13,.1);clk(74.3,.34,1300,.1)
rub(74.45,.6,800,3500,.05);ratchet(75.22,1.1,18,.26,.1);film(75.22,1.1,.10,.1);rub(75.22,1.1,450,2600,.13,.2,.05);clk(76.36,.4,1200);hit(76.37,640,.3,30);rub(76.5,.45,800,3500,.05);clk(76.95,.18,1900)
air(77.35,.7,.05)
rub(83.55,.5,500,3200,.13,mod=16);metal(83.56,.2,520)
air(84.25,.36,.06);glass(84.62,.2,1900);metal(84.63,.4,640);clk(84.98,.3,1500)
air(86.4,.4,.06);glass(86.8,.34,2300);metal(86.81,.34,820);screw(86.9,.2,.09)
slap(89.61,.55);slap(90.5,.42)
rub(91.9,.3,500,2400,.03)
air(95.0,.5,.07);glass(95.55,.46,1700);hit(95.55,240,.3,30)
for q,f in((97.8,3100),(98.3,3600),(98.55,4100),(98.95,4700)):glass(q,.06,f)
air(99.05,.4,.05);thread(99.1,.4,.10,20);metal(99.5,.3,700)
clk(102.9,.10,1300)
rub(107.15,.4,1600,7000,.09,mod=22);steel(107.55,.22,2000);clk(107.62,.14,2600)
def blades(t0,d,g):
    g*=2
    rub(t0,d,2400,9500,g,.03,.05,0,30)
    for i in range(8):clk(t0+d*i/8+.01*R(),g*.7,3400+1000*R(),R()*.6-.3)
blades(108.05,.68,.17);clk(108.75,.26,1800);blades(109.75,.34,.20);clk(110.1,.34,1700)
clk(111.5,.34,1100);hit(111.56,540,.24,45)
slap(113.1,.85);curtain(114.95,.55,.62,.1);curtain(116.72,.55,.62,-.1);slap(118.66,.85)
clk(119.78,.3,1100);slap(119.88,.7);curtain(119.92,.05,.34,.1);curtain(119.97,.05,.34,-.1);slap(120.10,.62)
ratchet(121.72,.46,10,.18,.1);film(121.72,.46,.08);clk(122.2,.2,1300)
air(122.55,.38,.09);metal(122.95,.72,240,-.1);wood(122.955,.5,150);metal(122.97,.3,520,.2);clk(123.05,.2,1800)
metal(123.3,.42,420);air(123.34,.34,.07);metal(123.72,.62,330);clk(123.8,.3,1700);rub(123.84,.3,300,1800,.07)
film(124.45,.7,.10);rub(124.45,.75,900,5000,.10,.1,.3)
# --- the second half, on the new clock
OLDT=False
air(115.55,.35,.05)
for n in range(1,37):T=115.95+1.3*(n/36)**.8;clk(T,.24+.14*(n%4==0),2500+30*n,-.1);hit(T,760+12*n,.07,60,5,130,.4,.3,-.1,.12)
metal(117.25,.55,410);clk(117.26,.4,1300);hit(117.3,520,.25,30)
def drip(t0,g=.1,p=0):t=ax(.16);f=620+900*t/.16*(.7+.6*R());put(S(P*np.cumsum(f)/sr)*E(-t*26)*np.minimum(1,t/.004),t0,g,p)
rub(117.95,1.9,250,1300,.07,.3,.4,0,1.5);rub(118.4,1.5,900,3600,.025,.3,.4,.2,2.3)
for q in(118.0,118.35,118.52,119.0,119.42,119.9,120.5):drip(q,.09+.05*R(),R()-.5)
clk(120.05,.34,1300);hit(120.06,420,.2,30)
film(121.42,.42,.22,.2);ratchet(121.42,.4,14,.10,.2);air(121.5,.4,.12,-.4)
air(122.16,.34,.07);hit(122.5,1250,.34,40,8,120,.7,.8,0,.3);clk(122.51,.34,2600);clk(122.57,.2,3300)
def bell(t0,f,g,p=0,d=.5):t=ax(d);put((S(P*f*t)+.35*S(P*2.76*f*t)*E(-t*18))*E(-t*13)*np.minimum(1,t/.002),t0,g,p)
for i in range(34):T=124.5+2.0*R();clk(T,.09+.09*R(),3800+2600*R(),R()*1.4-.7)
for i in range(26):T=126.2+.55*(i/26)**.8;clk(T,.15+.07*R(),1500+1700*R(),R()*1.2-.6)
air(127.75,1.5,.10)
for i in range(30):clk(127.8+1.2*(i/30),.13*(1-i/40),1700+60*i,R()*1.2-.6)
def hum(t0,d,f,g,p):t=ax(d);put(fade((S(P*f*t)+.4*S(P*2*f*t)+.2*S(P*3*f*t))*(1+.25*S(P*9*t)),.08,.3),t0,g,p)
for q,f,p in((130.15,196,-.5),(130.5,247,0),(130.85,294,.5)):clk(q,.2,1700,p);hum(q,132.35-q,f,.034,p)
for i in range(3):clk(131.46+i*.07,.4,1500,(i-1)*.5)
air(133.25,.3,.05);glass(133.55,.36,2500);clk(133.56,.15,2100)
for b,f in((134.5,2300),(134.92,2700),(135.38,3100)):
    for i in range(11):T=b+.30*(i/11)+.03*R();glass(T,.18*(1-.5*i/11)+.03*R(),f+500*R(),R()*1.2-.6)
    hit(b+.02,700,.12,45)
clk(136.8,.4,1500,-.4);clk(137.74,.36,1200);clk(137.83,.36,1250,.4)
for i in range(8):clk(138.68+(i//4)*.34+(i%4)*.05,.30,1900+120*i,(i%4-1.5)*.35)
rub(138.85,.8,2600,8000,.02,.2,.3)
clk(139.57,.34,1400);clk(139.63,.34,1700,.3)
for i in range(40):T=139.74+.7*(i/40);glass(T,.05*(1-i/70),2400+1500*R(),R()*1.4-.7)
air(139.8,.85,.10)
air(140.78,.34,.06);metal(141.12,.44,560);clk(141.13,.34,1900);clk(141.2,.16,2600)
for i in range(30):clk(141.26+.6*i/30,.11,2800+800*R(),R()*.6-.3)
clk(141.95,.2,1500)
slap(144.82,.5);slap(145.6,.42)
steel(146.02,.2,1700);rub(146.05,.34,700,4200,.24,mod=20);air(146.1,.45,.13,.5)
glass(146.95,.28,1900);metal(146.96,.2,900);rub(146.98,.3,500,2800,.08);air(147.0,.5,.12);metal(147.12,.24,1000);air(147.15,.5,.08)
air(148.35,.2,.08);rub(148.44,.16,120,900,.26,.03,.05);metal(148.56,.7,260);wood(148.565,.5,150);clk(148.66,.3,1600);rub(148.6,.25,300,1800,.08)
for T,g,f in((149.66,.50,420),(150.82,.42,700),(151.25,.24,1200)):air(T-.08,.16,.10);metal(T+.05,g,f);wood(T+.055,g*.5,230*f/420);clk(T+.1,g*.4,1500+f)
clk(151.35,.34,2300);hit(151.36,1500,.24,50)
rub(152.0,.62,300,3600,.24,.06,.1,0,9);rub(152.0,.62,110,500,.20,.06,.1);wood(152.62,.34,120);rub(152.66,.25,400,2400,.07)
air(153.6,1.8,.07)
# a small workshop around it all
M=int(.5*sr);h=rng.standard_normal((M,2))*E(-np.arange(M)/sr*13)[:,None];h[:int(.008*sr)]=0
for c in(0,1):
    k=filt(h[:,c],250,5200);k/=np.sqrt((k**2).sum());L=N+M;fx[:,c]+=.20*np.fft.irfft(np.fft.rfft(fx[:,1-c]*.3+fx[:,c]*.7,L)*np.fft.rfft(k,L),L)[:N]
w=wave.open('v1.wav');v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,16000)
env=np.sqrt(np.maximum(np.convolve(v**2,np.ones(4800)/4800,'same'),0));k=np.clip(env/.08,0,1)
v=v*(10**(-17.8/20)/np.sqrt(np.mean(v**2)));gx=fx*.95*(1-.35*k)[:,None]
W=json.load(open('s/vo.json'));bp=lambda x:filt(x,300,4000);bv=bp(v);r=lambda x,i,j:np.sqrt(np.mean(x[i:j]**2)+1e-12)
for n in range(2):
    bx=bp(gx.mean(1));gd=np.zeros(N);low=[]
    for q in W:
        i,j=int(q[0]*sr),int((q[0]+max(q[1],.15))*sr);d=20*np.log10(r(bv,i,j)/r(bx,i,j))
        if d<8:gd[max(0,i-int(.02*sr)):j]=np.maximum(gd[max(0,i-int(.02*sr)):j],min(8-d,16));low.append((round(d,1),q[0],q[2]))
    print(len(low),'words close to an effect, worst',sorted(low)[:6]);w9=np.hanning(int(.05*sr));gx=gx*(10**(-np.convolve(gd,w9/w9.sum(),'same')/20))[:,None]
mix=v[:,None]+gx+np.stack([filt(rng.standard_normal(N),80,900)]*2,1)*.0011
db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('voice',db(v),'parts',db(gx),'peak',np.abs(gx).max())
mix=np.tanh(mix*.95);mix/=np.abs(mix).max()/.95
def wr(f,m):o=wave.open(f,'wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((m*32767).astype(np.int16).tobytes())
wr('mix.wav',mix);wr('fx.wav',np.clip(gx,-.99,.99))
