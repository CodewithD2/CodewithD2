"""Builds the skinned low-poly footballer (body + hair styles) from a signed-distance field.
Rest pose: A-pose, y up, facing +z, character's left = +x. Writes assets/body.json"""
import numpy as np, json, os, math
from skimage.measure import marching_cubes
OUT=os.path.join(os.path.dirname(__file__),'..','assets','body.json')
A=math.radians(50); D=np.array([math.sin(A),-math.cos(A),0])
def m(p): return np.array([-p[0],p[1],p[2]])
S=np.array([.178,1.455,-.01]); E=S+D*.28; W=E+D*.25; H=W+D*.07
HIP=np.array([.095,.93,0]); K=np.array([.105,.50,.012]); AN=np.array([.105,.085,-.012]); TOE=np.array([.115,.035,.15])
BONES=['pelvis','spine','chest','head','armL','foreL','armR','foreR','legL','shinL','footL','legR','shinR','footR']
PIV={'pelvis':[0,.98,0],'spine':[0,1.10,0],'chest':[0,1.27,0],'head':[0,1.53,0],'armL':S,'foreL':E,'armR':m(S),'foreR':m(E),
 'legL':HIP,'shinL':K,'footL':AN,'legR':m(HIP),'shinR':m(K),'footR':m(AN)}
PAR=dict(pelvis=None,spine='pelvis',chest='spine',head='chest',armL='chest',foreL='armL',armR='chest',foreR='armR',legL='pelvis',shinL='legL',footL='shinL',legR='pelvis',shinR='legR',footR='shinR')
def cone(P,a,b,ra,rb,sc=(1,1,1)):
    sc=np.array(sc); a=np.array(a)*sc; b=np.array(b)*sc; Q=P*sc; ab=b-a
    t=np.clip(((Q-a)@ab)/(ab@ab),0,1); return np.linalg.norm(Q-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def ell(P,c,r):
    r=np.array(r); q=(P-np.array(c))/r; k=np.linalg.norm(q,axis=-1); return (k-1)*r.min()
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def body(P):
    P=P.copy(); P[...,0]=np.abs(P[...,0])          # symmetric
    z=(1,1,1.35)
    tor=cone(P,[0,1.02,0],[0,1.13,0],.142,.138,z)
    tor=smin(tor,cone(P,[.045,1.18,.0],[.065,1.36,.0],.125,.132,z),.05)
    tor=smin(tor,cone(P,[0,1.47,-.01],[.15,1.445,-.01],.075,.072),.06)
    hem=cone(P,[0,.955,0],[0,1.02,0],.152,.146,(1,1,1.25)); tor=np.minimum(tor,hem)
    tor=np.maximum(tor,.925-P[...,1])
    sl=cone(P,S,S+D*.25,.072,.066); sl=np.maximum(sl,(P-S)@D-.255); d=smin(tor,sl,.035)
    arm=smin(cone(P,S+D*.1,E,.046,.042),cone(P,E,W,.043,.03),.02); arm=smin(arm,ell(P,H,[.04,.045,.036]),.02)
    d=np.minimum(d,arm)
    sh=cone(P,HIP+[0,0,0],[.112,.60,.008],.108,.098); sh=smin(sh,cone(P,[0,.95,0],[.05,.93,0],.135,.12,(1,1,1.15)),.04)
    sh=np.maximum(sh,.60-P[...,1]); sh=np.maximum(sh,.012-P[...,0]+np.clip(P[...,1]-.80,0,1)*9); d=np.minimum(d,sh)
    leg=smin(cone(P,HIP,K,.085,.055),cone(P,[.105,.40,-.018],AN,.062,.040),.035); d=np.minimum(d,leg)
    ft=smin(cone(P,AN-[0,.03,.02],TOE,.048,.040),cone(P,AN-[0,.03,.03],AN+[0,.03,0],.045,.043),.02); ft=np.maximum(ft,-P[...,1]); d=np.minimum(d,ft)
    nk=cone(P,[0,1.46,-.012],[0,1.60,0],.056,.052); d=smin(d,nk,.02)
    hd=smin(ell(P,[0,1.715,-.005],[.108,.118,.118]),ell(P,[0,1.645,.022],[.078,.085,.085]),.04)
    hd=smin(hd,ell(P,[0,1.685,.115],[.016,.024,.022]),.012); hd=smin(hd,ell(P,[.108,1.69,-.005],[.016,.032,.022]),.008)
    return np.minimum(d,hd)
def shell(P,g):
    return smin(ell(P,[0,1.72,-.008],[.108+g,.118+g,.12+g]),ell(P,[0,1.655,-.03],[.085+g*.7,.085,.08+g]),.03)
def cut(P,front,back):   # keep above a sloping hairline
    t=np.clip((P[...,2]+.02)/.10,0,1); return (back+(front-back)*t)-P[...,1]
def hair_short(P): return np.maximum(shell(P,.022)-.006*np.sin(P[...,0]*70)*np.sin(P[...,2]*60),cut(P,1.785,1.635))
def hair_buzz(P): return np.maximum(shell(P,.009),cut(P,1.79,1.645))
def hair_dreads(P):
    d=np.maximum(shell(P,.026),cut(P,1.785,1.62)); rng=np.random.RandomState(3)
    for a in np.linspace(math.radians(150),math.radians(390),13):
        x,z=math.cos(a),math.sin(a); L=.20+.05*rng.rand()
        p0=[.105*x,1.70,.10*z-.015]; p1=[.135*x,1.70-L*.5,.13*z-.03]; p2=[.128*x,1.70-L,.125*z-.035]
        d=np.minimum(d,np.minimum(cone(P,p0,p1,.022,.021),cone(P,p1,p2,.021,.015)))
    return d
def mesh(f,lo,hi,h):
    ax=[np.arange(l,u,h) for l,u in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); v=f(G)
    V,F,_,_=marching_cubes(v,0,spacing=(h,)*3); V=V+np.array(lo); e=.004
    N=np.stack([f(V+np.eye(3)[i]*e)-f(V-np.eye(3)[i]*e) for i in range(3)],-1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    # outward winding
    t=V[F]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); flip=(n*N[F].mean(1)).sum(1)<0; F[flip]=F[flip][:,::-1]; return V,N,F
def seg(P,a,b): a=np.array(a);b=np.array(b);ab=b-a;t=np.clip(((P-a)@ab)/(ab@ab),0,1);return np.linalg.norm(P-a-t[:,None]*ab,axis=1)
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def weights(V):
    n=len(V); w=np.zeros((n,14)); ix=BONES.index; x,y=V[:,0],V[:,1]
    ax=np.abs(x); L=x>0; Q=np.stack([ax,y,V[:,2]],1); t=(Q-S)@D; perp=np.linalg.norm(Q-S-t[:,None]*D,axis=1)
    isarm=(t>-.02)&(perp<.095)&(ax>.17)&(y>1.0)&(y<1.6)&~((ax<.215)&(y<1.36))
    leg=(~isarm)&(y<.93)
    # torso column
    c=(~isarm)&(~leg)
    s1=smooth(y,1.02,1.16); s2=smooth(y,1.2,1.34); s3=smooth(y,1.5,1.57)
    w[c,ix('pelvis')]=(1-s1)[c]; w[c,ix('spine')]=(s1*(1-s2))[c]; w[c,ix('chest')]=(s2*(1-s3))[c]; w[c,ix('head')]=s3[c]
    a1=smooth(t,-.03,.08); a2=smooth(t,.235,.325)
    for side,sel in(('L',isarm&L),('R',isarm&~L)):
        w[sel,ix('chest')]=(1-a1)[sel]; w[sel,ix('arm'+side)]=(a1*(1-a2))[sel]; w[sel,ix('fore'+side)]=(a1*a2)[sel]
    l1=1-smooth(y,.84,.97); l2=1-smooth(y,.455,.545); l3=1-smooth(y,.075,.125)
    for side,sel in(('L',leg&L),('R',leg&~L)):
        shorts=(y>.6)&(np.abs(V[:,2])>.085)
        w[sel,ix('pelvis')]=(1-l1)[sel]; w[sel,ix('leg'+side)]=(l1*(1-l2))[sel]; w[sel,ix('shin'+side)]=(l1*l2*(1-l3))[sel]; w[sel,ix('foot'+side)]=(l1*l2*l3)[sel]
    o=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,o,1); ww/=ww.sum(1,keepdims=True)
    part=np.zeros(n); part[isarm&L]=1; part[isarm&~L]=2; part[(y<.88)&L]=3; part[(y<.88)&~L]=4; part[y>1.565]=5
    return o,ww,part
def pack(V,N,F,**k): return dict(v=[round(float(a),4) for a in V.ravel()],n=[round(float(a),2) for a in N.ravel()],f=F.ravel().tolist(),**k)
V,N,F=mesh(body,(-.80,-.02,-.24),(.80,1.90,.24),.0165); o,w,part=weights(V)
out=dict(bones=BONES,piv={k:[float(a) for a in v] for k,v in PIV.items()},par=PAR,
 body=pack(V,N,F,si=o.ravel().tolist(),sw=[round(float(a),3) for a in w.ravel()],part=part.tolist()),
 S=S.tolist(),D=D.tolist())
for nm,f in(('short',hair_short),('buzz',hair_buzz),('dreads',hair_dreads)):
    a,b,c=mesh(f,(-.2,1.4,-.2),(.2,1.92,.2),.0125); out['hair_'+nm]=pack(a,b,c); print(nm,len(c))
json.dump(out,open(OUT,'w'),separators=(',',':')); print('tris',len(F),os.path.getsize(OUT)//1024,'KB')
