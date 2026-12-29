# sculpt a pointing right hand as a signed distance field, mesh it, bake skin tints, write hand.js
import numpy as np,base64,sys
from skimage.measure import marching_cubes
import fast_simplification
H=float(sys.argv[1]) if len(sys.argv)>1 else .26
A=lambda *v:np.array(v,float)
def rc(p,a,b,r1,r2):
    ba=b-a;t=np.clip(((p-a)@ba)/(ba@ba),0,1);return np.linalg.norm(p-a-t[...,None]*ba,axis=-1)-(r1+(r2-r1)*t)
def sm(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
IX=[A(0,2.15,0),A(0,8.2,.75),A(.05,16.2,1.9),A(.4,25.6,.9)]
MC=[IX[3],A(5.5,26.4,1.5),A(10.3,25.3,.8),A(14.4,23.0,-.7)]
CR=[]
for m,L in zip(MC[1:],(1.0,.95,.78)):
    a=m;d1=A(0,-.52,-.85);b=a+d1*11.4*L;c=b+A(-.02,.62,-.78)/np.linalg.norm(A(-.02,.62,-.78))*7*L;d=c+A(0,.97,.25)*5.2*L;CR.append((a,b,c,d,L))
TH=[A(1.2,41,-5.2),A(-4.9,33.4,-5.0),A(-6.3,24.6,-4.4),A(-4.4,18.0,-4.0)]
def frame(tip,prev,n):
    y=prev-tip;y/=np.linalg.norm(y);n=n-(n@y)*y;n/=np.linalg.norm(n);return np.cross(y,n),y,n
FI=frame(IX[0],IX[1],A(0,0,1));FT=frame(TH[3],TH[2],A(-.62,0,.78))
def index(p):
    d=sm(rc(p,IX[0],IX[1],2.12,2.38),rc(p,IX[1],IX[2],2.36,2.72),.5);d=sm(d,rc(p,IX[2],IX[3],2.72,3.3),.6)
    d=sm(d,np.linalg.norm((p-IX[2]-A(0,0,.25))/A(1.04,1.25,1),axis=-1)-2.72,.8)           # knuckle
    d=sm(d,np.linalg.norm((p-IX[0]-A(0,.9,-.45))/A(1,1.3,1),axis=-1)-2.05,.9);return d      # fingertip pad
def thumb(p):
    d=sm(rc(p,TH[3],TH[2],2.25,2.6),rc(p,TH[2],TH[1],2.55,3.0),.6);d=sm(d,rc(p,TH[1],TH[0],3.1,4.4),1.4);return sm(d,np.linalg.norm(p-TH[2]-A(-.25,0,.2),axis=-1)-2.68,.7)
def curled(p,c):
    a,b,cc,d,L=c;q=sm(rc(p,a,b,3.05*L**.4,2.62*L**.5),rc(p,b,cc,2.62*L**.5,2.35*L**.5),.5);return sm(q,rc(p,cc,d,2.35*L**.5,2.05*L**.5),.5)
def palm(p):
    W=[A(3.6,45,-1.6),A(6.0,46,-1.3),A(8.6,46,-1.5),A(10.4,45,-2.2)];d=None
    for m,w in zip(MC,W):
        q=rc(p,m+A(0,.4,-1.2),w,3.0,3.5);d=q if d is None else sm(d,q,2.6)
    d=sm(d,rc(p,A(4.5,31,-3.6),A(7.5,42,-3.6),3.8,3.8),3)
    d=sm(d,rc(p,A(6.0,45,-1.8),A(6.2,60,-1.8),4.3,4.6),3);d=sm(d,rc(p,A(8.4,45,-1.8),A(8.6,60,-1.8),4.1,4.4),2.5)
    for m,w in zip(MC,W):
        d=sm(d,np.linalg.norm(p-m-A(0,.2,.55),axis=-1)-2.75,1.1)                              # knuckles
        d=sm(d,rc(p,m+A(0,2.5,1.05),(w+A(0,-4,2.2)),.8,.5),1.5)                               # tendons
    return d
def nailmask(p,tip,F,hw,y0,y1):
    q=p-tip;u=q@F[0];v=q@F[1];w=q@F[2];r=min(hw,1.25)*.95;ax=np.abs(u)-hw+r;ay=np.abs(v-(y0+y1)/2)-(y1-y0)/2+r
    return np.hypot(np.maximum(ax,0),np.maximum(ay,0))+np.minimum(np.maximum(ax,ay),0)-r,w,v
def along(p,a,b):ba=b-a;L=np.linalg.norm(ba);return (p-a)@(ba/L)
def crease(p,c,ax,n,offs,amp,w,R):
    q=p-c;s=q@ax;h=q@n;near=np.exp(-(np.maximum(np.linalg.norm(q,axis=-1)-R,0)/.6)**2);o=0
    for k,off in enumerate(offs):o=o+np.exp(-((s-off-.10*np.sin(2.2*(q@np.cross(ax,n))+k*2))/w)**2)
    return amp*o*ss(.2,1.6,h)*near
UY=A(0,1,0);UZ=A(0,0,1)
def creases(p):
    f=lambda a,b:(b-a)/np.linalg.norm(b-a);ax=f(IX[1],IX[2]);c=crease(p,IX[2],ax,UZ,(-1.15,-.38,.42,1.2),.17,.20,3.2);c=c+crease(p,IX[1],ax,UZ,(-.45,.3,1.0),.12,.17,2.8)
    c=c+crease(p,IX[1],ax,-UZ,(0,),.18,.26,2.8)+crease(p,IX[2],ax,-UZ,(0,.7),.18,.26,3.2)
    return c+crease(p,TH[2],FT[1],FT[2],(-.8,0,.8),.15,.19,3.1)
def skin(p,cr=True):
    i=index(p);t=thumb(p);d=sm(palm(p),i,1.4)
    q=None
    for c in CR:
        e=curled(p,c);q=e if q is None else sm(q,e,.22)
    d=sm(d,q,.55);d=sm(d,t,.5)
    if cr:d=d+creases(p)
    for tip,F,hw,y1 in((IX[0],FI,1.42,3.9),(TH[3],FT,1.55,3.9)):
        m,w,v=nailmask(p,tip,F,hw,-2.2,y1);on=ss(0,.8,w);d=d+on*(.16*(m<0)*ss(0,-.25,m))-on*.17*np.exp(-((m-.28)/.24)**2)*ss(-1.6,-.2,v)
    return d
def nail(k):
    tip,F,hw,y1,fn=((IX[0],FI,1.42,3.9,index),(TH[3],FT,1.55,3.9,thumb))[k]
    def f(p):
        m,w,v=nailmask(p,tip,F,hw,-2.75,y1);b=fn(p);return np.maximum(np.maximum(b-.11,-(b+.35)),np.maximum(m,.35-w))
    return f
def mesh(f,lo,hi,h,red):
    n=np.ceil((hi-lo)/h).astype(int)+1;g=[lo[i]+h*np.arange(n[i]) for i in range(3)];V=np.empty(n,np.float32);Y,Z=np.meshgrid(g[1],g[2],indexing='ij')
    for i,x in enumerate(g[0]):V[i]=f(np.stack([np.full_like(Y,x),Y,Z],-1))
    v,t,_,_=marching_cubes(V,0,spacing=(h,)*3);v=v+lo
    if red:v,t=fast_simplification.simplify(v.astype(np.float32),t.astype(np.int32),red)
    e=.09;N=np.stack([f(v+e*np.eye(3)[k])-f(v-e*np.eye(3)[k]) for k in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);
    if (c*N[t[:,0]]).sum()<0:t=t[:,::-1]
    return v,t,N
out={}
v,t,N=mesh(skin,A(-11,-.6,-17),A(19,56,7),H,.62)
C=np.ones((len(v),3));red=A(1.04,.80,.74)
def tint(c,r,a):
    global C;w=(a*np.exp(-(np.linalg.norm(v-c,axis=1)/r)**2))[:,None];C=C*(1-w)+C*red*w
for m in MC:tint(m+A(0,-.5,2.6),2.6,.6)
tint(IX[2]+A(0,0,2.4),2.4,.65);tint(IX[1]+A(0,0,2),1.9,.45);tint(IX[0]+A(0,-1.6,0),2.6,.75);tint(TH[3]-FT[1]*1.5,2.8,.7);tint(TH[2]+FT[2]*2.4,2.2,.5)
for c in CR:tint(c[1],3.0,.6)
C*=(1-1.9*np.clip(creases(v),0,.2))[:,None]
out['skin']=(v,t,N,C)
for k,(tip,F) in enumerate(((IX[0],FI),(TH[3],FT))):
    n,tt,NN=mesh(nail(k),tip-4.6,tip+4.6,.13,.4);s=(n-tip)@F[1];w=(1-ss(-2.05,-1.7,s))[:,None];lu=ss(2.75,3.3,s+.10*((n-tip)@F[0])**2)[:,None];c=np.ones((len(n),3))*A(1,.80,.74);c=c*(1-w)+A(1,.98,.93)*w;c=c*(1-.6*lu)+A(1,.93,.89)*.6*lu;out['nail%d'%k]=(n,tt,NN,c)
b=lambda a:base64.b64encode(a.tobytes()).decode()
js='export const HAND={'
for k,(v,t,N,C) in out.items():
    print(k,len(v),len(t));js+=f"{k}:{{p:'{b((v*500).round().astype(np.int16))}',n:'{b((N*127).round().astype(np.int8))}',c:'{b((np.clip(C,0,1)*255).round().astype(np.uint8))}',i:'{b(t.astype(np.uint32 if len(v)>65535 else np.uint16))}',w:{int(len(v)>65535)}}},"
open('hand.js','w').write(js+'};\n')
