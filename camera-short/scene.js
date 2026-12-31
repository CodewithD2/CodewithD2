import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {NOISE} from './glsl.js';
import {M,U,cv} from './mat.js';
import {HAND} from './hand.js';
const W=1080,H=1920,FPS=30;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,rnd=(i,s=0)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
const words=await (await fetch('vo.json')).json();
await Promise.all(['80px Bukra','900 80px Mont','700 80px Mont'].map(f=>document.fonts.load(f,'سA')));
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.outputColorSpace=T.LinearSRGBColorSpace;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,W/H,.5,6000);
const sun=new T.DirectionalLight('#ffe2ae',2.75);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;scene.add(sun,sun.target);
const hemi=new T.HemisphereLight('#b9b4f2','#c98f7a',1.35);scene.add(hemi);
const G3={glslVersion:T.GLSL3};
const skyU={uT:U.time,uDusk:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(4000,48,32),new T.ShaderMaterial({...G3,side:T.BackSide,depthWrite:false,uniforms:skyU,vertexShader:`out vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`precision highp float;in vec3 d;layout(location=0) out vec4 c;layout(location=1) out vec4 g;uniform float uT,uDusk;${NOISE}
vec3 L(vec3 s){return pow(s,vec3(2.2));}
void main(){vec3 n=normalize(d);float y=n.y;vec3 a=mix(L(vec3(1.,.86,.62)),L(vec3(.98,.90,.68)),smoothstep(0.,.16,y));a=mix(a,L(vec3(.62,.80,.74)),smoothstep(.14,.42,y));a=mix(a,L(vec3(.33,.62,.68)),smoothstep(.4,.95,y));
vec3 k=mix(L(vec3(.93,.52,.40)),L(vec3(.52,.36,.52)),smoothstep(0.,.25,y));k=mix(k,L(vec3(.17,.17,.38)),smoothstep(.2,.7,y));a=mix(a,k,uDusk);
vec2 q=n.xz/(max(y,0.)+.22);float f=fbm(vec3(q*1.25+vec2(uT*.012,0.),2.))+.12*fbm(vec3(q*6.,5.));float s=fbm(vec3(q*1.25+vec2(uT*.012+.07,.07),2.));
float m=smoothstep(.60,.625,f)*smoothstep(.02,.12,y);vec3 cc=mix(L(vec3(.80,.76,.88)),L(vec3(1.,.97,.86)),smoothstep(-.012,.012,f-.02-s));cc=mix(cc,L(vec3(.55,.42,.58)),uDusk);
a=mix(a,cc,m*.92);a*=1.+.05*(vn(vec3(q*9.,1.))-.5);c=vec4(a,1.);g=vec4(.5,.5,1.,3000.);}`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);

const SUNV={value:new T.Vector3()};const V=(x,y,z)=>new T.Vector3(x,y,z);
// ---------- puffs
const PN=240,pG=new T.InstancedBufferGeometry();{const s=new T.IcosahedronGeometry(1,11);pG.setAttribute('position',s.attributes.position);}
const pA=new T.InstancedBufferAttribute(new Float32Array(PN*4),4),pB=new T.InstancedBufferAttribute(new Float32Array(PN*2),2);pG.setAttribute('iP',pA);pG.setAttribute('iH',pB);
const pU={uT:U.time,uSun:SUNV};
const puffs=new T.Mesh(pG,new T.ShaderMaterial({...G3,uniforms:pU,vertexShader:`in vec4 iP;in vec2 iH;out vec3 vN;out vec3 vL;out float vz;out float hh;out float sd;${NOISE}
float D(vec3 p){float a=abs(2.*vn(p*2.1+iH.y*13.)-1.),b=abs(2.*vn(p*4.6+iH.y*7.)-1.);float q=iH.x<0.?.75:1.;return 1.+q*(.55*sqrt(a+.01)+.22*sqrt(b+.01)-.42);}
void main(){vec3 n=normalize(position);vec3 t=normalize(cross(n,vec3(.31,.9,.29))),b=cross(n,t);float e=.035;vec3 p0=n*D(n);vec3 p1=normalize(n+t*e);p1*=D(p1);vec3 p2=normalize(n+b*e);p2*=D(p2);vec3 nn=normalize(cross(p1-p0,p2-p0));if(dot(nn,n)<0.)nn=-nn;
vN=nn;vL=p0;hh=iH.x;sd=iH.y;vec4 m=viewMatrix*vec4(iP.xyz+p0*iP.w,1.);vz=-m.z;gl_Position=projectionMatrix*m;}`,
fragmentShader:`precision highp float;in vec3 vN;in vec3 vL;in float vz;in float hh;in float sd;layout(location=0) out vec4 c;layout(location=1) out vec4 g;uniform vec3 uSun;uniform float uT;${NOISE}
vec3 L(vec3 s){return pow(s,vec3(2.2));}
void main(){vec3 n=normalize(vN);float li=dot(normalize(n+.7*normalize(vL)),normalize(vec3(.45,1.,.28)));float f=fbm(vL*3.4+sd*9.);vec3 col;
if(hh<0.){float k=li+.25*(f-.5);col=mix(L(vec3(.74,.70,.86)),L(vec3(.97,.93,.88)),smoothstep(-.12,-.08,k));col=mix(col,L(vec3(1.,.99,.95)),smoothstep(.45,.49,k));}
else{float k=li+.35*(f-.5);vec3 s=mix(L(vec3(.24,.19,.28)),L(vec3(.40,.34,.42)),smoothstep(.0,.03,k));s=mix(s,L(vec3(.57,.49,.54)),smoothstep(.42,.45,k));s=mix(s,L(vec3(.70,.61,.63)),smoothstep(.80,.83,k));
float q=hh+(f-.5)*.62+li*.10;vec3 fi=L(vec3(.45,.17,.14));fi=mix(fi,L(vec3(.93,.33,.08)),smoothstep(.40,.42,q));fi=mix(fi,L(vec3(1.,.56,.10))*1.1,smoothstep(.55,.57,q));fi=mix(fi,L(vec3(1.,.84,.28))*1.25,smoothstep(.72,.74,q));fi=mix(fi,vec3(1.7,1.6,1.15),smoothstep(.90,.92,q));
col=mix(s,fi,smoothstep(.27,.29,q));}
c=vec4(col,1.);g=vec4(normalize((viewMatrix*vec4(n,0.)).xyz)*.5+.5,vz);}`}));puffs.frustumCulled=false;scene.add(puffs);

// ---------- arcs
const AR=new T.BufferGeometry(),aMax=9000;AR.setAttribute('position',new T.BufferAttribute(new Float32Array(aMax*3),3));AR.setAttribute('col',new T.BufferAttribute(new Float32Array(aMax),1));
const arcs=new T.Mesh(AR,new T.ShaderMaterial({...G3,side:T.DoubleSide,vertexShader:`in float col;out float k;out float vz;void main(){k=col;vec4 m=viewMatrix*vec4(position,1.);vz=-m.z;gl_Position=projectionMatrix*m;}`,fragmentShader:`precision highp float;in float k;in float vz;layout(location=0) out vec4 c;layout(location=1) out vec4 g;void main(){c=vec4(k>.5?vec3(3.2,3.1,2.1):vec3(1.9,1.0,.12),1.);g=vec4(.5,.5,1.,vz);}`}));arcs.frustumCulled=false;scene.add(arcs);
let aN=0;
function bolt(A,B,w,s,amp){const n=15,pts=[];for(let i=0;i<=n;i++){const p=A.clone().lerp(B,i/n);const k=Math.sin(Math.PI*i/n)*amp;p.x+=(rnd(s+i,1)-.5)*k;p.y+=(rnd(s+i,2)-.5)*k+Math.sin(Math.PI*i/n)*amp*.5;p.z+=(rnd(s+i,3)-.5)*k;pts.push(p)}
 for(const[q,wd,bk]of[[0,w*2.3,.25],[1,w,0]])for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1],d=b.clone().sub(a),v=cam.position.clone().sub(a).normalize(),o=d.cross(v).normalize();const wa=wd*(1-.7*i/n),wb=wd*(1-.7*(i+1)/n);const off=v.multiplyScalar(-bk);const P=[a.clone().addScaledVector(o,wa),a.clone().addScaledVector(o,-wa),b.clone().addScaledVector(o,wb),b.clone().addScaledVector(o,-wb)];for(const j of[0,1,2,2,1,3]){if(aN>=aMax)return;const p=P[j].add(j<9?off.clone().multiplyScalar(1):off);AR.attributes.position.setXYZ(aN,p.x,p.y,p.z);AR.attributes.col.setX(aN,q);aN++}}}
function star(c,rad,s,n=14){const right=V(1,0,0).applyQuaternion(cam.quaternion),up=V(0,1,0).applyQuaternion(cam.quaternion);for(let q=0;q<2;q++)for(let i=0;i<n;i++){const a=i/n*6.283+rnd(s+i)*.4,l=rad*(.45+.75*rnd(s+i,5))*(q?.66:1),w=rad*.10*(q?.7:1);const tip=c.clone().addScaledVector(right,Math.cos(a)*l).addScaledVector(up,Math.sin(a)*l),o=c.clone().addScaledVector(right,-Math.sin(a)*w).addScaledVector(up,Math.cos(a)*w),o2=c.clone().addScaledVector(right,Math.sin(a)*w).addScaledVector(up,-Math.cos(a)*w);const f=cam.position.clone().sub(c).normalize().multiplyScalar(q?.6:0);for(const p of[tip,o,o2]){if(aN>=aMax)return;p.add(f);AR.attributes.position.setXYZ(aN,p.x,p.y,p.z);AR.attributes.col.setX(aN,q);aN++}}}

function camAt(KK,t,i=null){if(i===null){i=0;while(i<KK.length-1&&KK[i+1].t<=t)i++}const k=KK[i],q=Math.max(0,t-k.t),n=(KK[i+1]?.t??k.t+1.6)-k.t,u=q/Math.min(n,2.2);
 let p=k.p.map((v,j)=>v+k.dp[j]*u),g=k.g.map((v,j)=>v+k.dg[j]*u),f=k.f;if(i>0&&q<k.d){const b=camAt(KK,t,i-1),e=io(q/k.d);const arc=Math.sin(e*Math.PI)*4;p=p.map((v,j)=>lp(b.p[j],v,e)+(j===1?arc:0));g=g.map((v,j)=>lp(b.g[j],v,e));f=lp(b.f,f,e)+Math.sin(e*Math.PI)*5}return{p,g,f}}

const puffL=[];const puff=(x,y,z,rad,h,s)=>{if(puffL.length<PN&&rad>.02)puffL.push([x,y,z,rad,h,s])};
const dm=new T.Object3D(),hide=new T.Matrix4().makeScale(0,0,0);
const X2=new T.Group();scene.add(X2);
const me=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rb=(w,h,d,e,m,p,x=0,y=0,z=0)=>me(e?new RoundedBoxGeometry(w,h,d,3,e):new T.BoxGeometry(w,h,d),m,p,x,y,z);
const cyl=(a,b,h,m,p,x=0,y=0,z=0,n=32)=>me(new T.CylinderGeometry(a,b,h,n),m,p,x,y,z);
const grp=(p=X2)=>{const g=new T.Group();p.add(g);return g};
const between=(t,a,b)=>t>=a&&t<b;
const back=x=>{x=cl(x);return 1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const land=(t,T0,d,H)=>t<T0-d?H:t<T0?H*(1-Math.pow((t-T0+d)/d,2)):Math.abs(Math.sin((t-T0)*16))*Math.exp(-(t-T0)*9)*1.6;
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lp(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k[k.length-1][1]};
const put=(im,i,ok,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{if(ok){dm.position.set(x,y,z);dm.scale.set(sx,sy,sz);dm.rotation.set(rx,ry,rz);dm.updateMatrix()}im.setMatrixAt(i,ok?dm.matrix:hide)};
const YE='#ffd34d',GRN='#7dffb0',RD='#ff5a4a';
const dyn=(w,h)=>{const m=cv(w,h,()=>{});return{m,key:null,set(k,f){if(k===this.key)return;this.key=k;const x=m.userData.x;x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle='#141a2b';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.direction='ltr';f(x,w,h);x.restore();m.needsUpdate=true}}};
const scrM=(d,ei=1.1)=>M('#000000',{em:'#ffffff',emap:d.m,ei,power:1,amt:0});
const txt=(x,s,X,Y,f,c,w)=>{x.font=f;x.fillStyle=c;x.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';w?x.fillText(s,X,Y,w):x.fillText(s,X,Y)};
const QC={o:'#f0762a',b:'#2f78c9',t:'#2b9c9a',r:'#d63f2f',y:'#eeb33c',g:'#3fae6a',w:'#8f90a3',p:'#8a62c9'},QP=['o','b','t','r','y','g','p'],QB={},qG=new RoundedBoxGeometry(9,9,9,3,1.1);
function qb(s,c,x,y,z,k=1,ry=0,rz=0,rx=0){if(k<.02)return;const key=s+c,L=QB[key]||(QB[key]={m:M('#ffffff',{s:.12,amt:.5,em:QC[c],ei:.12,map:cv(256,256,(x,w)=>{x.fillStyle=QC[c];x.fillRect(0,0,w,w);x.fillStyle='#fff6e2';x.beginPath();x.roundRect(34,34,w-68,w-68,34);x.fill();const ar=/[\u0600-\u06ff]/.test(s);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#241c30';x.font=ar?'120px Bukra':`900 ${s.length>2?84:s.length>1?116:150}px Mont`;x.fillText(s,w/2,w/2+6)})}),a:[],n:0});if(L.n>=L.a.length)L.a.push(me(qG,L.m,X2));const o=L.a[L.n++];o.visible=true;o.position.set(x,y,z);o.scale.setScalar(k);o.rotation.set(rx,ry,rz);return o}
const qbReset=()=>{for(const k in QB)QB[k].n=0},qbDone=()=>{for(const k in QB){const L=QB[k];for(let i=L.n;i<L.a.length;i++)L.a[i].visible=false}};
const arcP=(A9,B9,u,H)=>V(lp(A9[0],B9[0],u),lp(A9[1],B9[1],u)+Math.sin(Math.PI*u)*H,lp(A9[2],B9[2],u));
const lathe=(pts,m,p,x,y,z,sx=1,sz=1)=>{const o=me(new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])),48),m,p,x,y,z);o.scale.set(sx,1,sz);return o};
const skinM=M('#d99a68',{s:.12,amt:.45,em:'#ff3a10',ei:0});
const hzT=cv(512,64,(x,w,h)=>{x.fillStyle='#f6c22f';x.fillRect(0,0,w,h);x.fillStyle='#2b2a3a';for(let i=-1;i<9;i++){x.beginPath();x.moveTo(i*64,h);x.lineTo(i*64+32,h);x.lineTo(i*64+64,0);x.lineTo(i*64+32,0);x.fill()}}),hzM=M('#ffffff',{map:hzT,s:.1,amt:.4});
function lab(txt,w,h,bg='#ffd53e',fg='#241c30',font='900 100px Mont',res=512){const H1=Math.round(res*h/w);const o=new T.Mesh(new T.PlaneGeometry(w,h),M('#ffffff',{amt:.1,map:cv(res,H1,(x,a,b)=>{x.fillStyle=bg;x.fillRect(0,0,a,b);x.strokeStyle='#241c30';x.lineWidth=res*.02;x.strokeRect(0,0,a,b);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.direction=/[\u0600-\u06ff]/.test(txt)?'rtl':'ltr';let s=parseInt(font.match(/(\d+)px/)[1]);x.font=font;const k=Math.min(1,a*.9/x.measureText(txt).width,b*.95/s);x.font=font.replace(/\d+px/,Math.floor(s*k)+'px');x.fillText(txt,a/2,b*.53)})}));return o}
skinM.vertexColors=true;const nailM=M('#efb79a',{s:.05,amt:.12});nailM.vertexColors=true;
const b64=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);const handG={};for(const k in HAND){const h=HAND[k],g=new T.BufferGeometry(),p=Float32Array.from(b64(h.p,Int16Array),v=>v/500);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(b64(h.n,Int8Array),3,true));g.setAttribute('color',new T.BufferAttribute(b64(h.c,Uint8Array),3,true));g.setIndex(new T.BufferAttribute(b64(h.i,h.w?Uint32Array:Uint16Array),1));handG[k]=g}
// ================= A ROOF IN CAIRO =================
const C={dark:M('#3b3a4c',{s:.25}),blk:M('#2d2b3a',{s:.3}),steel:M('#c9c6cc',{s:.18}),steel2:M('#8f90a3',{s:.2}),gold:M('#eeb33c',{s:.5}),org:M('#f0762a',{s:.14}),org2:M('#c9551f',{s:.2}),teal:M('#2b9c9a',{s:.14}),cream:M('#f6e6c0',{s:.12}),blue:M('#2f78c9',{s:.15}),red:M('#c8362c',{s:.3}),yel:M('#f6c22f',{s:.3}),white:M('#fff6e2',{s:.3}),green:M('#3f8f5a',{s:.3}),navy:M('#2a3a66',{s:.5}),wood:M('#a8653a',{s:.12,amt:1.2}),wood2:M('#7a4329',{s:.14,amt:1.2}),skin:M('#d99a68',{s:.12,amt:.25}),wall:M('#d9a877',{s:.05,amt:.9}),wall2:M('#c08a62',{s:.05,amt:.9})};
const RF={x:0,z:-2,w:164,d:152};
const tileT=cv(2048,1900,(x,w,h)=>{const n=16,m=15,a=w/n,b=h/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){x.fillStyle=(i+j)%2?'#c9775a':'#e8cfa2';x.fillRect(i*a,j*b,a,b);x.fillStyle=(i+j)%2?'#e8cfa2':'#c9775a';x.beginPath();x.moveTo((i+.5)*a,(j+.24)*b);x.lineTo((i+.76)*a,(j+.5)*b);x.lineTo((i+.5)*a,(j+.76)*b);x.lineTo((i+.24)*a,(j+.5)*b);x.fill();x.fillStyle='#4d8a86';x.beginPath();x.arc((i+.5)*a,(j+.5)*b,a*.09,0,7);x.fill();x.strokeStyle='#8d5a48';x.lineWidth=5;x.strokeRect(i*a,j*b,a,b)}});
const flM=M('#ffffff',{map:tileT,s:.05,amt:.8});
{const o=me(new T.BoxGeometry(RF.w,6,RF.d),[C.wall2,C.wall2,flM,C.wall2,C.wall2,C.wall2],X2,RF.x,-3,RF.z);rb(RF.w-6,180,RF.d-6,0,C.wall,X2,RF.x,-96,RF.z);
 // parapet, open where the track leaves
 const y=4.2,h=8.4,B=-78,F=74;rb(164,h,4,.6,C.wall,X2,0,y,B);rb(164,1.6,5.4,.5,C.cream,X2,0,y+h/2,B);
 for(const q of[-1,1]){rb(4,h,RF.d,.6,C.wall,X2,q*82,y,RF.z);rb(5.4,1.6,RF.d,.5,C.cream,X2,q*82,y+h/2,RF.z)}
 rb(20,h*.6,4,.6,C.wall,X2,-72,y-1.6,F);rb(20,h*.6,4,.6,C.wall,X2,72,y-1.6,F)}
const winT=cv(512,1024,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<9;j++){const X=i*128+36,Y=j*112+26;x.fillStyle='#8a6a5c';x.fillRect(X-5,Y-6,66,80);x.fillStyle=(i*7+j*5)%6==0?'#ffd98a':'#54606e';x.beginPath();x.roundRect(X,Y,56,68,[28,28,0,0]);x.fill();x.fillStyle='#4d7a72';if((i+j)%3){x.fillRect(X,Y+14,18,54);x.fillRect(X+38,Y+14,18,54)}}});
{const L=[],T2=[],cols=['#e2b183','#d79a72','#ecc79a','#c98d6c','#d9b48c','#cfa27e'];let i=0;
 const addB=(x,z,w,d,top,ry)=>{L.push([x,z,w,d,top,ry]);if(rnd(i,5)<.6)T2.push([x+(rnd(i,6)-.5)*w*.4,z+(rnd(i,7)-.5)*d*.4,w*.3,d*.3,top+9+6*rnd(i,8),ry,top]);i++};
 for(let ring=0;ring<7;ring++){const D=190+ring*ring*24+ring*70,n=20+ring*7;for(let k=0;k<n;k++){const a=k/n*6.283+rnd(k,ring+20)*.12,w=44+rnd(k,ring+40)*46+ring*5,d=44+rnd(k,ring+50)*40+ring*5,x=Math.sin(a)*D,z=-Math.cos(a)*D;const street=Math.abs(x-16)<100+w/2&&z<-50&&z>-345;const front=z>40;let top=-70+rnd(k,ring+60)*62+ring*ring*2.6+(rnd(k,ring+70)<.12?26+ring*6:0);if(street)top=-128+rnd(k,ring+61)*34;if(front)top=Math.min(top,-40);addB(x,z,w,d,top,(rnd(k,ring+80)-.5)*.3)}}
 const g=new T.BoxGeometry(1,1,1);const mk=(S,m,f)=>{const o=new T.InstancedMesh(g,m,S.length),c=new T.Color();S.forEach((b,j)=>{f(b);dm.updateMatrix();o.setMatrixAt(j,dm.matrix);o.setColorAt(j,c.set(cols[Math.floor(rnd(j,9)*6)]))});o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;X2.add(o)};
 mk(L,M('#ffffff',{map:winT,s:.03,amt:.8}),b=>{const h=b[4]+190;dm.position.set(b[0],b[4]-h/2,b[1]);dm.scale.set(b[2],h,b[3]);dm.rotation.set(0,b[5],0)});
 mk(T2,M('#ffffff',{s:.05,amt:.8}),b=>{const h=b[4]-b[6];dm.position.set(b[0],b[4]-h/2,b[1]);dm.scale.set(b[2],h,b[3]);dm.rotation.set(0,b[5],0)});
 const st=me(new T.PlaneGeometry(6000,6000),M('#c99a6e',{s:.02}),X2,0,-186,0);st.rotation.x=-Math.PI/2;st.castShadow=false;
 const min=(x,z,s)=>{const q=grp();q.position.set(x,-120,z);q.scale.setScalar(s);const a=C.cream,b=C.wall2;rb(26,110,26,1,a,q,0,55,0);cyl(17,13,6,b,q,0,113,0,8);cyl(10,11,54,a,q,0,143,0,8);cyl(14.5,10,6,b,q,0,172,0,8);cyl(6,7,34,a,q,0,192,0,12);cyl(9,6,4,b,q,0,210,0,12);const d=me(new T.SphereGeometry(7,20,14),a,q,0,219,0);d.scale.set(1,1.35,1);cyl(.6,.6,10,C.gold,q,0,232,0,6);const cr=me(new T.TorusGeometry(2.6,.7,6,18,4.6),C.gold,q,0,239,0);cr.rotation.z=2.4;q.traverse(o=>{o.castShadow=false})};
 min(-150,-420,1.0);min(-80,-560,1.15);min(190,-470,1.1);min(-330,-330,1);min(320,-240,.95);min(300,-640,1.3);
 for(const[x,z,s]of[[-118,-500,1],[250,-520,1.2],[-300,-420,1]]){const q=grp();q.position.set(x,-20,z);q.scale.setScalar(s);rb(80,60,80,1,C.wall,q,0,-10,0);cyl(28,30,16,C.cream,q,0,28,0,24);const d=me(new T.SphereGeometry(28,28,16,0,7,0,1.6),M('#7fb0a2',{s:.06}),q,0,36,0);d.scale.y=1.12;cyl(.8,.8,12,C.gold,q,0,72,0,6)}}
// things on the roof
{const q=grp();q.position.set(-62,0,-30);for(const a of[-1,1])for(const b of[-1,1])rb(2,14,2,.3,C.steel2,q,a*8,7,b*8);cyl(12,12,20,C.blue,q,0,24,0,28);cyl(3,12.4,4,C.steel,q,0,36,0,28);
 for(const[x,z]of[[-76,40],[-76,20],[76,30],[76,-6],[-76,-60],[44,-70]]){const p=grp();p.position.set(x,0,z);lathe([[0,0],[3,0],[4,6],[4.6,6.4],[4.4,7.4],[3.6,7.2],[0,6.8]],C.org2,p,0,0,0);for(let i=0;i<7;i++){const a=i*.9,l=me(new T.SphereGeometry(2.6,10,8),C.green,p,Math.sin(a)*2.6,10+(i%3)*2.2,Math.cos(a)*2.6);l.scale.set(.8,1.3,.8)}}}
const cloth=[];{for(const x of[-74,-2])cyl(.7,.7,30,C.wood2,X2,x,15,-70,8);const l=cyl(.18,.18,72,C.blk,X2,-38,29,-70,6);l.rotation.z=Math.PI/2;[C.white,C.red,C.teal,C.yel,C.white,C.blue].forEach((m,i)=>{const g=grp();g.position.set(-66+i*11.4,29,-70);rb(8.4,i%2?11:14,.5,.2,m,g,0,i%2?-5.5:-7,0);cloth.push(g)})}

// ================= THE MAN =================
const limbG=new T.CylinderGeometry(1,1,1,16),UP=V(0,1,0);
const limb=(o,A,B,r)=>{const d=B.clone().sub(A),l=d.length();o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());o.scale.set(r,l,r)};
const lidM=M('#c98555',{s:.12,amt:.2}),eyeW=M('#fffaf0',{amt:0,em:'#fff6e8',ei:.25}),ink=M('#241c30',{amt:0}),hairM=M('#3a2c30',{s:.6}),lensM=M('#eec04a',{s:.5,em:'#7a4a00',ei:.25});
function man(p,o={}){const g=grp(p),vest=o.vest||C.teal,b=grp(g);
 const legs=[-1,1].map(q=>{const L=grp(g);L.position.set(q*2.7,12.6,0);cyl(2.2,1.8,11.4,C.navy,L,0,-5.8,0,18);const f=me(new T.SphereGeometry(2.3,18,12),C.wood2,L,0,-11.5,1.2);f.scale.set(.9,.55,1.55);return L});cyl(5.3,4.4,3,C.navy,g,0,12.4,0,24).scale.z=.82;
 lathe([[0,0],[5.2,.2],[6.3,3],[6.5,7],[6.1,11],[4.6,14],[2.6,15.4],[0,15.6]],vest,b,0,11.5,0,1,.82);
 {const s=rb(4.6,10.5,1,.4,C.white,b,0,21.6,4.55);s.rotation.x=-.2;const tie=rb(1.7,7.4,.7,.3,C.red,b,0,21.2,5.3);tie.rotation.x=-.2;const kn=rb(2.4,1.7,1.2,.4,C.red,b,0,25.2,4.35)}
 cyl(2.9,3.3,1.8,C.white,b,0,27,.2,20);cyl(2.1,2.3,3,C.skin,b,0,28,.2,16);
 const h=grp(b);h.position.set(0,29,.2);const hd=me(new T.SphereGeometry(5,32,24),C.skin,h,0,4.6,0);hd.scale.set(1,1.1,.98);
 for(const q of[-1,1]){const e=me(new T.SphereGeometry(1.35,14,12),C.skin,h,q*4.95,4.4,-.2);e.scale.set(.55,1,.8)}
 const no=me(new T.SphereGeometry(1.35,16,14),M('#cf8558',{s:.2,amt:.2}),h,0,4.0,5.15);no.scale.set(1,1.1,1);
 // eyes, glasses, brows, moustache
 const ey=[-1,1].map(q=>{const e=grp(h);e.position.set(q*1.95,5.75,4.15);const w=me(new T.SphereGeometry(1.42,20,16),eyeW,e);w.scale.set(1,1.08,.5);w.castShadow=false;const pu=me(new T.SphereGeometry(.6,14,12),ink,e,0,0,.62);pu.scale.z=.35;const lid=me(new T.SphereGeometry(1.52,20,12,0,7,0,1.57),lidM,e);lid.scale.set(1,1.08,.6);lid.castShadow=false;const cr=me(new T.TorusGeometry(1.05,.2,6,16,3.14),ink,e,0,.25,.8);cr.rotation.z=Math.PI;cr.visible=false;const r=me(new T.TorusGeometry(1.72,.2,8,30),lensM,h,q*1.95,5.75,5.0);r.castShadow=false;const br=me(new T.CapsuleGeometry(.36,1.9,4,10),hairM,h,q*2.0,8.0,4.35);br.rotation.z=Math.PI/2;return{e,w,pu,lid,cr,br,q}});
 rb(.7,.3,.3,.1,lensM,h,0,5.9,5.2);
 for(const q of[-1,1]){const m=me(new T.TorusGeometry(1.7,.62,10,16,2.1),hairM,h,q*1.55,1.35,4.75);m.rotation.set(0,q*.28,q>0?.55:.5);m.scale.set(1,.8,.8)}
 const mo=me(new T.SphereGeometry(1,16,12),M('#7a2430',{amt:0}),h,0,.55,4.35);mo.scale.set(1.1,.3,.5);
 const fz=grp(h);fz.position.set(0,7.9,-.3);fz.rotation.x=-.08;const fzM=o.fez||C.red;cyl(3.5,4.55,5.6,fzM,fz,0,2.8,0,32);cyl(.35,.35,.6,C.blk,fz,0,5.8,0,8);const ts=grp(fz);ts.position.set(0,5.9,0);{const a=cyl(.16,.16,3.6,C.blk,ts,1.8,0,0,6);a.rotation.z=Math.PI/2;cyl(.34,.5,3,C.blk,ts,3.6,-1.4,0,8)}
 const arms=[1,-1].map(q=>{const u=me(limbG,C.white,b),f=me(limbG,C.white,b),el=me(new T.SphereGeometry(1.75,16,12),C.white,b),sh=me(new T.SphereGeometry(2.15,16,12),C.white,b),ga=me(new T.CylinderGeometry(1.95,1.95,.8,16),C.blk,b),cu=me(new T.CylinderGeometry(1.75,1.75,1.3,16),C.cream,b);const hn=grp(b);const pm=me(new T.SphereGeometry(1.75,16,12),C.skin,hn,0,0,1.5);pm.scale.set(1,.72,1.15);const fg=[];[-1.05,-.35,.35,1.05].forEach((k,i)=>{const F=me(new T.CapsuleGeometry(.42,i===(q>0?0:3)?2.0:1.0,4,10),C.skin,hn,k,-.2,i===(q>0?0:3)?4.1:3.4);F.rotation.x=Math.PI/2+.12;fg.push(F)});const th=me(new T.CapsuleGeometry(.44,1.2,4,10),C.skin,hn,-q*1.6,.2,2.3);th.rotation.set(Math.PI/2,0,q*.5);return{q,u,f,el,sh,ga,cu,hn,fg}});
 const m={legs,g,b,h,fz,ts,ey,mo,arms,
  arm(i,tip,pole=V(arms[i].q*.8,-.8,-.25)){const A=arms[i],S=V(A.q*5.6,24.3,.6),a=9.6,c=9.4,L9=4.9;let d=tip.clone().sub(S);const dir=d.clone().normalize();const hd9=dir.clone().add(V(0,-.12,.18)).normalize();const w=tip.clone().addScaledVector(hd9,-L9);d=w.clone().sub(S);let l=d.length();if(l>a+c-.2){d.multiplyScalar((a+c-.2)/l);w.copy(S).add(d);l=a+c-.2}const n=d.clone().normalize(),x9=(a*a-c*c+l*l)/(2*l),h9=Math.sqrt(Math.max(0,a*a-x9*x9)),po=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),E=S.clone().addScaledVector(n,x9).addScaledVector(po,h9);
   A.sh.position.copy(S);A.el.position.copy(E);limb(A.u,S,E,2.0);limb(A.f,E,w,1.55);limb(A.ga,S.clone().lerp(E,.52),S.clone().lerp(E,.6),1);const fd=w.clone().sub(E).normalize();A.cu.position.copy(w).addScaledVector(fd,-.4);A.cu.quaternion.setFromUnitVectors(UP,fd);A.hn.position.copy(w);A.hn.quaternion.setFromUnitVectors(V(0,0,1),hd9)},
  face(e,yaw=0,pit=0,px=0,py=0,bro=0,mth=0){h.rotation.set(pit,yaw,0);for(const E of ey){const cl9=e==='shut';E.w.visible=E.pu.visible=!cl9;E.cr.visible=cl9;const k=e==='wide'?1.18:1;E.w.scale.set(k,1.08*k,.5);E.pu.position.set(px,py,.62);E.lid.visible=true;E.lid.rotation.x=cl9?1.5:e==='wide'?-1.2:e==='tired'?.1:-.55;E.br.position.y=8.0+bro*.9;E.br.rotation.z=Math.PI/2+E.q*(bro<0?-.35*bro*-1:-.18*bro)}mo.scale.set(1.1,.25+mth*.9,.5);mo.position.y=.55-mth*.5}};
 return m}
skinM.emissiveIntensity=0;const HN=grp();{const g=grp(HN);const handG={};for(const k in HAND){const h=HAND[k],G=new T.BufferGeometry(),p=Float32Array.from(b64(h.p,Int16Array),v=>v/500);G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(b64(h.n,Int8Array),3,true));G.setAttribute('color',new T.BufferAttribute(b64(h.c,Uint8Array),3,true));G.setIndex(new T.BufferAttribute(b64(h.i,h.w?Uint32Array:Uint16Array),1));me(G,k==='skin'?skinM:nailM,g)}
 lathe([[6.1,0],[6.9,-.25],[7.35,.2],[7.45,3],[7.35,5.6],[7.0,6.2],[6.2,6.1]],C.white,g,7.3,48.6,-1.8,1.08,.9);lathe([[7.2,0],[8.0,-.2],[8.5,.5],[8.55,2.2],[8.2,2.8],[8.5,3.6],[8.9,9],[8.6,12],[9.2,17],[9.0,21],[9.8,30],[10.6,70]],C.teal,g,7.3,53.4,-1.8,1.06,.92)}
// ================= THE IMAGE: what really comes through the hole =================
const HY=24,IZ=26,IH=[17,20],MZ=-34;
const capC=new T.PerspectiveCamera(2*Math.atan(IH[1]/IZ)*180/Math.PI,IH[0]/IH[1],.5,6000);capC.position.set(0,HY,-1);capC.lookAt(0,HY,-10);
const CW=680,CH9=800,capR=new T.WebGLRenderTarget(CW,CH9,{count:2,samples:4,type:T.HalfFloatType});capR.textures[1].type=T.FloatType;capR.textures[1].minFilter=capR.textures[1].magFilter=T.NearestFilter;
const mkI=()=>{const t=new T.WebGLRenderTarget(CW,CH9,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true});t.texture.minFilter=T.LinearMipmapLinearFilter;return t};
const HIDE=[];// not in front of the hole when the picture is taken
let inkP=null,avgP=null;
function capture(t){if(!inkP){inkP=mat(`uniform sampler2D a,g;void main(){vec2 px=1./vec2(${CW}.,${CH9}.);vec3 c=texture(a,u).rgb;vec4 q=texture(g,u);float w=1.;vec4 l=texture(g,u-vec2(w,0.)*px),r=texture(g,u+vec2(w,0.)*px),d=texture(g,u-vec2(0.,w)*px),t=texture(g,u+vec2(0.,w)*px);float zz=(abs(l.a+r.a-2.*q.a)+abs(d.a+t.a-2.*q.a))/q.a;float dn=max(length(l.xyz-r.xyz),length(d.xyz-t.xyz));float mn=min(q.a,min(min(l.a,r.a),min(d.a,t.a)));float e=max(smoothstep(.03,.08,zz),smoothstep(.3,.5,dn)*smoothstep(300.,100.,mn));if(mn>2900.)e=0.;float fg=(1.-exp(-max(q.a-130.,0.)/650.))*step(q.a,2900.);c=mix(c,c*.12,e*.9);c=mix(c,pow(vec3(.98,.80,.60),vec3(2.2)),fg*.7);o=vec4(c,1.);}`,{a:{value:capR.textures[0]},g:{value:capR.textures[1]}})}
 const v=HIDE.map(h=>h.visible);HIDE.forEach(h=>h.visible=false);scene.updateMatrixWorld();r.setRenderTarget(capR);r.clear();r.render(scene,capC);pass(inkP,t);HIDE.forEach((h,i)=>h.visible=v[i])}
const SN={};let capLight=()=>{};function snap(k,pose){if(!SN[k]){SN[k]=mkI();capLight(1);pose();capture(SN[k])}return SN[k].texture}
const LV9=mkI();function live(pose){capLight(0);pose();capture(LV9);return LV9.texture}
function smear(k,P){if(SN[k])return SN[k].texture;const T5=P.map((p,i)=>snap(k+i,p));avgP||(avgP=mat(`uniform sampler2D a0,a1,a2,a3,a4,a5,a6;void main(){o=vec4((texture(a0,u)+texture(a1,u)+texture(a2,u)+texture(a3,u)+texture(a4,u)+texture(a5,u)+texture(a6,u)).rgb/7.,1.);}`,Object.fromEntries([...Array(7)].map((_,i)=>['a'+i,{value:null}]))));T5.forEach((t,i)=>avgP.uniforms['a'+i].value=t);SN[k]=mkI();pass(avgP,SN[k]);return SN[k].texture}
const dgT=cv(640,96,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='900 84px Mont';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<10;i++)x.fillText(String(i),i*64+32,h/2+5)});
const GRID=[17,20];
const DEF={uAng:0,uBlur:0,uGain:1,uGray:0,uDev:1,uGrid:0,uNum:0,uBay:0,uSel:0,uDem:0,uRow:-1,uNoise:0,uSeed:0,uFan:0,uFA:0,uFT:0,uWipe:0,uFine:0,uOff:0,uHot:0};
function pic(w,h,p,ih=IH){const un={tI:{value:null},tD:{value:dgT},uP:{value:new T.Vector2(w/2,h/2)},uI:{value:new T.Vector2(...ih)}};for(const k in DEF)un[k]={value:DEF[k]};
 const m=new T.ShaderMaterial({...G3,side:T.DoubleSide,uniforms:un,vertexShader:`out vec2 p;out float vz;out vec3 nn;void main(){p=position.xy;nn=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vz=-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`precision highp float;in vec2 p;in float vz;in vec3 nn;layout(location=0) out vec4 c;layout(location=1) out vec4 g;uniform sampler2D tI,tD;uniform vec2 uP,uI;uniform float ${Object.keys(DEF).join(',')};${NOISE}
 vec2 UV(vec2 s){float a=cos(uAng),b=sin(uAng);s=mat2(a,b,-b,a)*s;return .5-s/(2.*uI);}
 vec3 smp(vec2 s,float lod){vec2 q=UV(s);if(uBlur<.002)return textureLod(tI,q,lod).rgb;vec3 a=vec3(0.);for(int i=0;i<56;i++){float f=(float(i)+.5)/56.;float r=sqrt(f)*uBlur,t=float(i)*2.39996;a+=textureLod(tI,q+vec2(cos(t),sin(t)*.85)*r,clamp(log2(uBlur*140.),0.,4.5)).rgb;}return a/56.;}
 float lum(vec3 v){return dot(v,vec3(.3,.59,.11));}
 vec3 L(vec3 s){return pow(s,vec3(2.2));}
 vec3 look(vec2 s,float lod){vec3 v=smp(s,lod);
  if(uFan>0.){float row=.5-s.y/(2.*uP.y);float r=length(s);float th=atan(s.y,s.x)-uFA-row*uFT;float b=fract(th*4./6.28318+.012*r);float gr=length(.63662*vec2(-s.y/(r*r),s.x/(r*r)+uFT/(2.*uP.y))+.012*s/r);float ol=.42*gr,aa=.06*gr+.0005;float e9=min(b,.46-b);float k=smoothstep(0.,aa,e9)*smoothstep(11.2,11.0,r);float in9=smoothstep(ol,ol+aa,e9)*smoothstep(10.8,10.6,r);v=mix(v,L(vec3(.09,.07,.14)),k);v=mix(v,L(b<.2?vec3(.45,.75,.95):vec3(.18,.47,.79)),in9);float h=smoothstep(2.3,2.2,r);v=mix(v,L(vec3(.09,.07,.14)),h);v=mix(v,L(vec3(.96,.76,.18)),smoothstep(2.,1.9,r));}
  v*=uGain;if(uGray>0.)v=mix(v,vec3(lum(v)),uGray);return v;}
 void main(){vec3 v;vec2 N=vec2(${GRID[0]}.,${GRID[1]}.);vec2 gp=(p/uP*.5+.5)*N;vec2 id=floor(gp),f=fract(gp);vec2 s=p;
  if(uGrid>0.){vec2 cp=((id+.5)/N-.5)*2.*uP;v=look(cp,5.);vec3 raw=v;float par=mod(id.x,2.)+2.*mod(id.y,2.);int ch=par==0.||par==3.?1:par==1.?0:2;
   float ord=h31(vec3(id,3.))*.35+(1.-id.y/N.y)*.65;float ba=smoothstep(ord-.02,ord+.02,uBay*1.05);
   vec3 fc=ch==0?L(vec3(1.,.22,.16)):ch==1?L(vec3(.25,.86,.36)):L(vec3(.22,.45,1.));float cv=ch==0?raw.r:ch==1?raw.g:raw.b;vec3 full=smp(cp,5.)*uGain;cv=ch==0?full.r:ch==1?full.g:full.b;vec3 by=fc*(.22+1.35*cv);
   if(uSel>.5){float on=abs(float(ch)-(uSel-1.))<.5?1.:0.;by=mix(vec3(lum(by))*.10+.012,by*1.35,on);}
   float dd=length((id-vec2(9.,12.))/N);float de=uDem>0.?smoothstep(dd-.03,dd+.03,uDem*1.3):0.;
   v=mix(v,by,ba);v=mix(v,full,de);
   if(uNum>0.){float nv=floor(clamp(pow(clamp(lum(raw),0.,1.),1./2.2),0.,1.)*255.+.5);vec2 q=(f-vec2(.10,.24))/vec2(.80,.52);float hit=0.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float k=floor(q.x*3.);float d9=k==0.?floor(nv/100.):k==1.?mod(floor(nv/10.),10.):mod(nv,10.);bool sk=(k==0.&&nv<100.)||(k==1.&&nv<10.);vec2 du=vec2((d9+.12+.76*fract(q.x*3.))/10.,q.y);if(!sk)hit=smoothstep(.35,.6,textureLod(tD,du,1.).r);}
     vec3 bg=mix(vec3(.010,.014,.03),v,uNum<1.?(1.-uNum):0.);vec3 dc=mix(L(vec3(.35,.95,.70)),vec3(1.),clamp(nv/255.,0.,1.))*(.35+.75*nv/255.);v=mix(bg,uNum<1.?mix(v,dc,uNum):dc,hit*min(1.,uNum*2.));}
   float w=uWipe>0.?step(id.y/N.y,uWipe):0.;v=mix(v,vec3(.012,.016,.03),w);
   float ln=max(step(f.x,.045)+step(.955,f.x),step(f.y,.045)+step(.955,f.y));v=mix(v,vec3(.012,.012,.03),min(1.,ln)*uGrid);if(uFine>0.)v=mix(v,look(p,0.),uFine);
  }else v=look(p,0.);
  if(uNoise>0.){vec2 z=floor(p*5.5);vec3 n=vec3(h31(vec3(z,uSeed)),h31(vec3(z,uSeed+7.)),h31(vec3(z,uSeed+13.)))-.5;v=max(v+n*uNoise,0.);}
  if(uRow>=0.){float row=.5-p.y/(2.*uP.y);float rr=uGrid>0.?1.-(id.y+.5)/N.y:row;float on=step(rr,uRow);v=mix(v*.10+vec3(.004,.005,.012),v,on);float hl=smoothstep(uGrid>0.?.03:.012,0.,abs(rr-uRow));if(uRow<1.)v+=hl*vec3(.25,1.1,.7);}
  vec3 pa=L(vec3(1.,.95,.84))*(.72+.1*vn(vec3(p*1.7,1.)));v=mix(pa,v*(.94+.12*vn(vec3(p*3.,2.))),uDev);
  v=mix(v,vec3(.010,.012,.02),uOff);v+=uHot;
  c=vec4(min(v,vec3(2.4)),1.);g=vec4(normalize(nn)*.5+.5,vz);}`});
 const o=me(new T.PlaneGeometry(w,h),m,p);o.castShadow=false;o.set=(t,q={})=>{un.tI.value=t;for(const k in DEF)un[k].value=q[k]??DEF[k]};return o}

// ================= THE BOX =================
const RIG=grp();HIDE.push(RIG);const ink2=M('#40344e',{s:.08,amt:.5}),ink3=M('#332840',{s:.08,amt:.5});
const RO=grp(RIG),RR=grp(RO),RB=grp(RIG);{const sh=new T.Shape();sh.moveTo(-20,0);sh.lineTo(20,0);sh.lineTo(20,47);sh.lineTo(-20,47);sh.lineTo(-20,0);const ho=new T.Path();ho.absarc(0,HY,6.4,0,6.2832,true);sh.holes.push(ho);const f=me(new T.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false,curveSegments:40}),C.wood,RO,0,0,-1.4);const f2=me(new T.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false,curveSegments:40}),ink2,RO,0,0,-.2);
 rb(1.4,47,30,0,ink2,RO,-19.3,23.5,15);rb(1.2,47.6,30.6,0,C.wood,RO,-20.6,23.5,14.6);rb(40,1.2,30,0,ink3,RO,0,46.4,15);rb(42.6,1.6,31.6,.3,C.wood2,RO,-.3,47.8,14.4);rb(40,1,30,0,ink3,RO,0,.5,15);
 rb(1.4,47,30,0,ink2,RR,19.3,23.5,15);rb(1.2,47.6,30.6,0,C.wood,RR,20.6,23.5,14.6);
 rb(2,47,2,.3,C.wood2,RO,20.2,23.5,-.6);rb(2,2,30,.3,C.wood2,RO,20.2,1,14.6);
 rb(40,47,1.4,0,M('#cfc3b4',{s:.06}),RB,0,23.5,28);rb(1.6,47,1.6,.3,C.wood2,RB,20,23.5,28);rb(1.6,47,1.6,.3,C.wood2,RB,-20,23.5,28)}
// a gold plate whose hole can grow
const irG=new T.RingGeometry(1,9,56,1),irM=M('#eeb33c',{s:.4,side:T.DoubleSide}),IR=grp(RIG);me(irG,irM,IR,0,HY,-1.9);{const o=me(new T.TorusGeometry(9,.7,10,48),C.wood2,IR,0,HY,-1.9)}for(let i=0;i<4;i++){const a=i*1.5708+.785,b=cyl(.6,.6,.8,C.steel2,IR,Math.cos(a)*7.8,HY+Math.sin(a)*7.8,-2.2,8);b.rotation.x=Math.PI/2}
const lip=me(new T.TorusGeometry(1,.16,8,40),C.org2,IR,0,HY,-2);
let irR=-1;function iris(v){if(v===irR)return;irR=v;const P=irG.attributes.position;for(let i=0;i<=56;i++){const a=i/56*6.28318;P.setXY(i,Math.cos(a)*v,Math.sin(a)*v)}P.needsUpdate=true;lip.scale.set(v,v,1)}
// where the picture lands
const SCR=grp(RIG);SCR.position.set(0,HY,IZ);const frW=grp(SCR),frS=grp(SCR);
for(const[g,m,m2]of[[frW,C.wood,C.wood2],[frS,M('#2f8f6b',{s:.2}),C.steel2]]){for(const q of[-1,1]){rb(2.6,45,2.2,.5,m,g,q*18.4,0,.2);rb(39.4,2.6,2.2,.5,m,g,0,q*21.4,.2);rb(3,6,3,.5,m2,g,q*18.4,-21,.2)}}
for(let i=0;i<9;i++)for(const q of[-1,1]){rb(1.4,1.1,.8,.2,C.gold,frS,q*18.4,-16+i*4,1.5);rb(1.1,1.4,.8,.2,C.gold,frS,-16+i*4,q*21.4,1.5)}
const PIC=pic(34,40,SCR);PIC.position.z=0;
const TLM=M('#ffffff',{s:.3,amt:.5}),TL=new T.InstancedMesh(new RoundedBoxGeometry(1.86,1.86,.9,2,.22),TLM,GRID[0]*GRID[1]);TL.castShadow=true;TL.frustumCulled=false;SCR.add(TL);{const c=new T.Color();for(let i=0;i<TL.count;i++)TL.setColorAt(i,c.set(['#4a5a9c','#5468ae','#42508c'][Math.floor(rnd(i,4)*3)]))}
// glass
const LG=grp(RIG);{LG.position.set(0,HY,-3);const b=grp(LG);b.rotation.x=-Math.PI/2;const G=C.steel2;lathe([[8.2,-1.4],[9.2,-1.2],[9.2,.6],[8.9,1],[8.9,5.4],[9.7,5.8],[9.7,8.4],[9.0,9],[7.6,9],[7.4,7.6],[7.2,1],[7.2,-1.4]],C.dark,b,0,0,0);for(let i=0;i<40;i++){const a=i/40*6.283,k=rb(.5,2,.5,.1,C.steel,b,Math.sin(a)*9.8,7.1,Math.cos(a)*9.8);k.rotation.y=a}lathe([[9.0,2.6],[9.15,2.7],[9.15,3.4],[9.0,3.5]],C.gold,b,0,0,0)}
const glM=M('#a9e0ea',{s:.04,amt:.25,em:'#4aa6c0',ei:.22,frag:'{float d=length(vLP.xy-vec2(-2.2,2.6));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),step(d,1.5)*.95);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),step(length(vLP.xy-vec2(-.1,4.3)),.55)*.95);diffuseColor.rgb*=1.-.35*smoothstep(.0,.2,dot(normalize(vLP.xy),vec2(.6,-.8))-.72);}'});
const GLS=grp(RIG);{const o=me(new T.SphereGeometry(7.3,40,24),glM,GLS);o.scale.z=.30;const g=me(new T.TorusGeometry(7.3,.55,10,48),C.gold,GLS)}
// a door from a balcony
const DR=grp(RIG),LF=[];{DR.position.set(0,HY,-13.4);const m=M('#3f8f5a',{s:.12}),m2=M('#2f6f48',{s:.12});for(const q of[-1,1]){rb(1.8,25,2.4,.4,C.cream,DR,q*11,0,0);rb(23.8,1.8,2.4,.4,C.cream,DR,0,q*12.2,0);const L=grp(DR);L.position.set(q*10,0,-.6);rb(1.2,22.4,1,.2,m2,L,-q*.6,0,0);rb(1.2,22.4,1,.2,m2,L,-q*9.3,0,0);for(const v of[-1,0,1])rb(9.6,1.3,1,.2,m2,L,-q*5,v*10.5,0);for(let i=0;i<12;i++){const s=rb(8,1.1,.4,.1,m,L,-q*5,-9.2+i*1.68,0);s.rotation.x=.5}me(new T.SphereGeometry(.6,10,8),C.gold,L,-q*8.8,0,-1);LF.push(L)}for(const q of[-1,1])rb(1.2,1.2,10,.2,C.steel2,DR,q*10.6,-11.6,6)}
const door=k=>LF.forEach((L,i)=>L.rotation.y=(i?-1:1)*k*1.9);
// pictures on paper
const CRD=[...Array(7)].map((_,i)=>{const g=grp();HIDE.push(g);rb(17,20.5,.5,.3,C.white,g,0,0,-.3);const p=pic(14.6,17.2,g,[7.3,8.6]);p.position.set(0,.6,.02);const pb=null;return{g,p}});
const PAP=new T.InstancedMesh(new T.BoxGeometry(17,20,.25),M('#fff6e2',{s:.2,amt:.4}),60);PAP.frustumCulled=false;PAP.castShadow=true;X2.add(PAP);HIDE.push(PAP);
// a fan
const FAN=grp(),FB=grp(FAN);{FAN.position.set(0,0,-21);cyl(6,7,1.6,C.blue,FAN,0,.8,0,30);cyl(.9,1.1,14,C.steel,FAN,0,8,1);const h=cyl(2.4,2.8,4,C.blue,FAN,0,HY,-2.6,20);h.rotation.x=Math.PI/2;for(const[r9,z]of[[10.8,1.6],[10.8,-1.2],[7,2],[3.4,2.2]]){me(new T.TorusGeometry(r9,.28,8,48),C.steel,FAN,0,HY,z)}for(let i=0;i<12;i++){const a=i/12*6.283;const s=cyl(.14,.14,8,C.steel,FAN,Math.cos(a)*7,HY+Math.sin(a)*7,2,6);s.rotation.z=a+Math.PI/2}
 FB.position.set(0,HY,0);HIDE.push(FB);const sh=new T.Shape();sh.moveTo(1.2,-.3);sh.quadraticCurveTo(5,-1.6,9.2,.6);sh.quadraticCurveTo(9.8,4,7.4,6.4);sh.quadraticCurveTo(4,4.5,1.4,1);const G=new T.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false});for(let i=0;i<4;i++){const b=me(G,C.blue,FB);b.rotation.set(.12,0,i*1.5708)}const n=me(new T.SphereGeometry(1.9,18,12),C.yel,FB,0,0,.6);n.scale.z=.6}
// the phone
const PH=grp();HIDE.push(PH);let PHS;{const m=M('#2b9c9a',{s:.06,amt:.5}),e=C.steel;rb(22.4,44,2.4,1.1,e,PH);rb(21.4,43,.6,.25,m,PH,0,0,-1.2);const g=rb(21,42.6,.5,.2,C.blk,PH,0,0,1.15);PHS=pic(19.4,40,PH,[17*1.02,20*1.02]);PHS.position.z=1.44;rb(5,1.2,.1,.05,C.blk,PH,0,18.4,1.5);
 for(const[y,h]of[[8,6],[-1,3.4]])rb(.6,h,1,.2,C.steel2,PH,11.3,y,0);const l=lab('Code With D',10,2.2,'#2b9c9a','#f6e6c0','800 52px Mont',512);l.position.set(0,-5,-1.56);l.rotation.y=Math.PI;PH.add(l);
 rb(10.6,17.4,1.4,.7,M('#1f7d7b',{s:.05,amt:.4}),PH,4.6,11.4,-1.9)}
const PLZ=[4.6,15,-2.6];{const mk9=(x9,y9,R)=>{const g=grp(PH);g.position.set(x9,y9,-2.6);g.rotation.x=-Math.PI/2;lathe([[R*.86,-.4],[R,-.4],[R*1.06,.4],[R*1.0,1],[R*.88,1],[R*.8,.5],[R*.8,-.3]],C.steel,g,0,0,0);cyl(R*.84,R*.84,.4,C.blk,g,0,.1,0,40);for(const[k,c]of[[.68,'#4a3f6e'],[.56,'#332c52'],[.43,'#4a3f6e'],[.35,'#241f3c'],[.21,'#0a0810']]){const d=cyl(R*k,R*k,.06,M(c,{amt:.05,s:.05}),g,0,.34+(.7-k)*.2,0,40);d.castShadow=false}const hl=me(new T.SphereGeometry(R*.13,12,8),M('#cfefff',{em:'#cfefff',ei:.7,amt:0}),g,-R*.4,.45,R*.42);hl.scale.set(1.2,.3,.8)};mk9(4.6,15,4.0);mk9(4.6,6.6,2.8);const f=cyl(.9,.9,.5,C.white,PH,.6,18.9,-2.7,16);f.rotation.x=Math.PI/2}
const PHO=new T.InstancedMesh(new T.SphereGeometry(1,12,10),M('#ffe27a',{em:'#ffcf3a',ei:1.3,amt:0}),80);PHO.frustumCulled=false;PHO.castShadow=false;X2.add(PHO);HIDE.push(PHO);let phN=0;const pho=(x,y,z,k)=>{if(phN<80&&k>.02)put(PHO,phN++,true,x,y,z,k)};
HIDE.push(HN);
const MN=man(X2);
function beam(A,B,wa,wb=wa,k=1){const d=B.clone().sub(A),v=cam.position.clone().sub(A).normalize(),o=d.cross(v).normalize();const P=[A.clone().addScaledVector(o,wa),A.clone().addScaledVector(o,-wa),B.clone().addScaledVector(o,wb),B.clone().addScaledVector(o,-wb)];for(const j of[0,1,2,2,1,3]){if(aN>=aMax)return;const p=P[j];AR.attributes.position.setXYZ(aN,p.x,p.y,p.z);AR.attributes.col.setX(aN,k);aN++}}
HIDE.push(arcs,puffs);
const SD=[95,150,85];
function finish(c,ext,ctr){puffL.forEach((p,i)=>{pA.setXYZW(i,p[0],p[1],p[2],p[3]);pB.setXY(i,p[4],p[5])});pG.instanceCount=puffL.length;puffs.visible=puffL.length>0;pA.needsUpdate=pB.needsUpdate=true;
 AR.setDrawRange(0,aN);arcs.visible=aN>0;AR.attributes.position.needsUpdate=AR.attributes.col.needsUpdate=true;for(let i=phN;i<80;i++)PHO.setMatrixAt(i,hide);PHO.instanceMatrix.needsUpdate=true}
function sunAt(ext,ctr=[0,0,-6],dir=SD){sun.target.position.set(...ctr);sun.position.copy(sun.target.position).add(V(...dir));SUNV.value.set(...dir).normalize();const sc=sun.shadow.camera;if(sc.right!==ext){sc.left=sc.bottom=-ext;sc.right=sc.top=ext;sc.near=10;sc.far=700;sc.updateProjectionMatrix()}sun.updateMatrixWorld();sun.target.updateMatrixWorld()}

// ---------- post
const RT=new T.WebGLRenderTarget(W,H,{count:2,samples:4,type:T.HalfFloatType,depthBuffer:true});RT.textures[1].type=T.FloatType;RT.textures[1].minFilter=RT.textures[1].magFilter=T.NearestFilter;
const mk=(w,h)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});const b1=mk(270,480),b2=mk(270,480);
const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene();qs.add(q);q.frustumCulled=false;
const VS=`out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat=(fs,un)=>new T.ShaderMaterial({...G3,vertexShader:VS,uniforms:un,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;in vec2 u;out vec4 o;${fs}`});
const bright=mat(`uniform sampler2D a;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)s+=max(texture(a,u+(vec2(i,j)-1.5)/vec2(1080.,1920.)).rgb-1.02,0.);o=vec4(min(s/16.,3.),1.);}`,{a:{value:RT.textures[0]}});
const blur=mat(`uniform sampler2D a;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-12;i<=12;i++){float k=exp(-float(i*i)/50.);s+=k*texture(a,u+d*float(i)).rgb;w+=k;}o=vec4(s/w,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
const fin=mat(`uniform sampler2D a,g,b;uniform float uT,uDusk,uRew,uF,uFl,uSea,uFog;${NOISE}
vec3 L(vec3 s){return pow(s,vec3(2.2));}
void main(){vec2 px=1./vec2(1080.,1920.);vec2 uv=u;if(uRew>0.){float ln=floor(u.y*240.);uv.x+=uRew*.006*(h31(vec3(ln,uF,1.))-.5);float band=fract(u.y+uF*.045);uv.x+=uRew*.025*smoothstep(.035,.0,abs(band-.5));}
vec2 wob=(vec2(vn(vec3(u*vec2(90.,160.),1.)),vn(vec3(u*vec2(90.,160.),9.)))-.5)*1.6*px;
vec3 col=texture(a,uv).rgb;vec2 v=uv+wob;vec4 c=texture(g,v);float w=1.5;vec4 l=texture(g,v-vec2(w,0.)*px),r=texture(g,v+vec2(w,0.)*px),d=texture(g,v-vec2(0.,w)*px),t=texture(g,v+vec2(0.,w)*px);
float zz=(abs(l.a+r.a-2.*c.a)+abs(d.a+t.a-2.*c.a))/c.a;float mn=min(c.a,min(min(l.a,r.a),min(d.a,t.a)));vec3 N=c.xyz*2.-1.;float dn=max(length(l.xyz-r.xyz),length(d.xyz-t.xyz));float far=smoothstep(900.,130.,mn);
float e=max(smoothstep(.018,.05,zz),smoothstep(.22,.42,dn)*smoothstep(420.,110.,mn));e*=mix(.25,.92,far);if(mn>2900.)e=0.;
vec3 hz=mix(L(vec3(.98,.80,.60)),L(vec3(.62,.36,.44)),uDusk);hz=mix(hz,L(vec3(.20,.56,.78)),uSea);float fg=(1.-exp(-max(c.a-130.,0.)/650.))*step(c.a,2900.);
col=mix(col,mix(col*.16,L(vec3(.13,.08,.16)),.6),e);col=mix(col,hz,fg*.88*uFog);
col+=texture(b,uv).rgb*.95;
col=mix(col,col*vec3(1.05,1.,.93),.8);float lum=dot(col,vec3(.3,.6,.1));col=mix(vec3(lum),col,1.10);
if(uRew>0.){col=mix(col,vec3(lum)*vec3(1.05,1.02,.9)+.03,uRew*.5);col*=1.-uRew*.16*step(.5,fract(u.y*320.));float band=fract(u.y+uF*.045);col+=uRew*.35*smoothstep(.006,.0,abs(band-.5));col+=uRew*.18*step(.996,h31(vec3(floor(u*vec2(140.,700.)),uF)));}
col=mix(col,vec3(1.,.86,.62),uFl*.96);vec2 q=u-.5;col*=1.-.55*dot(q,q);col=col/(1.+max(max(col.r,max(col.g,col.b))-1.,0.)*.6);col=pow(clamp(col,0.,1.),vec3(1./2.2));col+=(h31(vec3(gl_FragCoord.xy,uF))-.5)*.022;o=vec4(col,1.);}`,{a:{value:RT.textures[0]},g:{value:RT.textures[1]},b:{value:b1.texture},uT:U.time,uDusk:skyU.uDusk,uRew:{value:0},uF:{value:0},uFl:{value:0},uSea:{value:0},uFog:{value:1}});
const pass=(m,t)=>{q.material=m;r.setRenderTarget(t);r.render(qs,oc)};
const O=document.getElementById('out'),x=O.getContext('2d');
const proj=(X,Y,Z)=>{const v=V(X,Y,Z).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H]};
function tag(txt,p,ox,oy,a,font='46px Bukra'){if(a<=0)return;const[px,py]=proj(...p);x.save();x.globalAlpha=cl(a*1.4);x.font=font;x.direction='rtl';const hw=x.measureText(txt).width/2+60,X=cl(px+ox,hw,W-hw);let Y=py+oy;if(Y>1245&&Y<1510)Y=Y>1378?1530:1225;Y=cl(Y,190,1720);x.strokeStyle='#241c30';x.lineWidth=5;x.beginPath();x.moveTo(px,py);x.lineTo(X,Y);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(px,py,8,0,7);x.fill();x.stroke();x.translate(X,Y);const k=a<1?.6+.55*Math.sin(a*1.9):1;x.scale(k,k);x.font=font;x.direction='rtl';const w=x.measureText(txt).width+58;x.fillStyle='#ffd53e';x.beginPath();x.roundRect(-w/2,-43,w,82,16);x.fill();x.lineWidth=6;x.stroke();x.fillStyle='#241c30';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,-1);x.restore()}
const pop=(t,a,b)=>t<a||t>b?0:Math.min(cl((t-a)/.14),cl((b-t)/.1));
const YL='#ffd53e',BL='#8fd0ff';
function num(s,y,size,col=YL,X=W/2){x.save();x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.2;x.strokeStyle='#17131f';x.strokeText(s,X,y);x.fillStyle=col;x.fillText(s,X,y);x.restore()}
function cross(t,a,b,X,Y,s){const k=back(cl((t-a)/.18))*cl((b-t)/.1);if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.lineCap='round';for(const[c,w]of[['#17131f',s*.34],['#ff4a3a',s*.2]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-s*.5,-s*.5);x.lineTo(s*.5,s*.5);x.moveTo(s*.5,-s*.5);x.lineTo(-s*.5,s*.5);x.stroke()}x.restore()}
function name9(t,a,b,s,size=92){const k=back(cl((t-a)/.24))*cl((b-t)/.12);if(k<=0)return;x.save();x.translate(W/2,232);x.scale(k,k);x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';const w=Math.min(960,x.measureText(s).width+110),h=size*1.62;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect(-w/2+6,-h/2+12,w,h,34);x.fill();x.fillStyle='#17131f';x.strokeStyle='#ffd53e';x.lineWidth=9;x.beginPath();x.roundRect(-w/2,-h/2,w,h,34);x.fill();x.stroke();x.fillStyle='#ffd53e';x.fillText(s,0,size*.05,w-70);x.restore()}
const fmt=n=>Math.round(n).toLocaleString('en-US');
function bubble(t,a,b,txt,X,Y,tx,ty,size=84,ar=true){const k=back(cl((t-a)/.22))*cl((b-t)/.1);if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.font=ar?`${size}px Bukra`:`900 ${size}px Mont`;x.direction=ar?'rtl':'ltr';const w=x.measureText(txt).width/2+52,h=size*.95;x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=10;x.lineJoin='round';x.beginPath();x.moveTo(-34,h-20);x.lineTo(tx-X,ty-Y);x.lineTo(34,h-20);x.closePath();x.stroke();x.fill();x.beginPath();x.roundRect(-w,-h,w*2,h*2,46);x.stroke();x.fill();x.beginPath();x.moveTo(-28,h-24);x.lineTo((tx-X)*.9,(ty-Y)*.9);x.lineTo(28,h-24);x.closePath();x.fill();x.fillStyle='#241c30';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,size*.02);x.restore()}
// ================= TIMELINE =================
const DUR=119.9333;window.DUR=DUR;const Z3=[0,0,0];
const S0={p:[6,25.5,25],g:[.4,24,0],f:50},DG={p:[126,50,-40],g:[0,24,-6],f:57};
const K=[
 {t:-1,d:.01,p:[5.4,25.4,24],g:[.4,24,0],dp:[-1.4,-.6,-5],dg:[-.3,0,0],f:50},
 {t:2.1,d:.4,p:[66,34,12],g:[4,22,-24],dp:[-8,-2,-4],dg:[0,1,-2],f:46},
 {t:4.15,d:.34,p:[4,24,.8],g:[0,18.6,26],dp:[-3,-1,0],dg:Z3,f:86},
 {t:6.05,d:.42,...DG,dp:[-10,-4,4],dg:[0,-1,0]},
 {t:7.62,d:.4,p:[24,33,6],g:[0,29,-34],dp:[-3,0,-6],dg:Z3,f:42},
 {t:9.05,d:.42,p:[64,46,98],g:[2,24,14],dp:[-16,-6,-8],dg:Z3,f:46},
 {t:12.45,d:.4,p:[26,31,8],g:[0,26,-34],dp:[-3,0,-5],dg:[0,2,0],f:44},
 {t:14.4,d:.3,p:[-22,33,6],g:[0,30,-34],dp:[4,0,-6],dg:[0,1,0],f:40},
 {t:16.3,d:.34,p:[14,33,-2],g:[0,33,-34],dp:[-2,0,-4],dg:Z3,f:42},
 {t:18.4,d:.36,p:[20,24,84],g:[0,17.5,26],dp:[-8,0,-16],dg:Z3,f:44},
 {t:19.95,d:.36,p:[19,29,-27],g:[-.5,24,0],dp:[-3,0,6],dg:Z3,f:44},
 {t:23.45,d:.34,p:[22,28,82],g:[0,24,26],dp:[-7,0,-8],dg:Z3,f:46},
 {t:25.75,d:.4,...DG,dp:[-8,-3,4],dg:[0,-1,0]},
 {t:28.7,d:.4,p:[31,33,-38],g:[0,24,-1],dp:[-4,-2,5],dg:Z3,f:44},
 {t:31.7,d:.42,...DG,dp:[-6,-2,3],dg:[0,-1,0]},
 {t:33.95,d:.3,p:[14,23,80],g:[0,17.5,26],dp:[-4,0,-6],dg:Z3,f:46},
 {t:34.72,d:.34,p:[62,33,14],g:[2,23,-20],dp:[-6,0,-2],dg:Z3,f:46},
 {t:35.95,d:.3,p:[-14,27,80],g:[0,24,26],dp:[4,0,-6],dg:Z3,f:46},
 {t:36.92,d:.36,p:[62,34,-26],g:[0,25,6],dp:[-3,-1,3],dg:Z3,f:50},
 {t:39.8,d:.36,p:[20,24,84],g:[0,17.5,26],dp:[-6,0,-8],dg:Z3,f:46},
 {t:41.85,d:.38,p:[36,32,-52],g:[0,24,-6],dp:[-5,-1,5],dg:Z3,f:46},
 {t:44.9,d:.4,p:[8,28,122],g:[0,25,30],dp:[-3,0,-8],dg:Z3,f:44},
 {t:46.75,d:.4,p:[12,34,132],g:[3,24,30],dp:[-6,0,5],dg:[0,1,0],f:50},
 {t:51.85,d:.3,p:[10,32,130],g:[0,24,28],dp:[-4,2,4],dg:Z3,f:50},
 {t:54.75,d:.4,p:[34,36,88],g:[0,24,26],dp:[-10,-2,-6],dg:Z3,f:48},
 {t:57.2,d:.36,p:[8,30,11],g:[0,25.4,26],dp:[-3,-2,1.5],dg:Z3,f:52},
 {t:60.25,d:.36,p:[1,32,52],g:[0,31,26],dp:[0,-1,5],dg:[0,-1,0],f:46},
 {t:62.5,d:.6,p:[8,28,86],g:[0,24.5,26],dp:[-6,0,-3],dg:Z3,f:46},
 {t:66.45,d:.36,p:[-10,27,84],g:[0,24.5,26],dp:[8,0,-4],dg:Z3,f:46},
 {t:69.25,d:.4,p:[13,30,134],g:[12,25,30],dp:[0,0,-6],dg:Z3,f:50},
 {t:71.4,d:.38,p:[1,35,47],g:[.5,34.4,26],dp:[-1,0,-3],dg:Z3,f:42},
 {t:74.8,d:.38,p:[8,29,74],g:[0,26,26],dp:[-6,0,-6],dg:Z3,f:46},
 {t:76.9,d:.34,p:[1,29,54],g:[0,28,26],dp:[0,0,2],dg:Z3,f:46},
 {t:80.85,d:.4,p:[2,29.6,44],g:[2,29.4,26],dp:[0,0,-1],dg:Z3,f:42},
 {t:83.5,d:.7,p:[6,28,88],g:[0,25,26],dp:[-4,0,-4],dg:Z3,f:46},
 {t:86.45,d:.4,p:[36,32,-54],g:[0,25,-6],dp:[-5,0,3],dg:Z3,f:46},
 {t:88.2,d:.36,p:[12,28,84],g:[0,24.5,26],dp:[-6,0,-4],dg:Z3,f:46},
 {t:90.4,d:.38,p:[48,30,24],g:[2,23,-24],dp:[-5,0,-3],dg:Z3,f:46},
 {t:92.42,d:.32,p:[8,27,80],g:[0,24.5,26],dp:[-4,0,-12],dg:Z3,f:46},
 {t:96.0,d:.34,p:[-10,27,82],g:[0,24.5,26],dp:[8,0,-4],dg:Z3,f:46},
 {t:97.4,d:.42,p:[72,56,-76],g:[0,25,6],dp:[-22,-14,22],dg:[0,2,0],f:44},
 {t:99.1,d:.24,p:[34,37,22],g:[0,25,-26],dp:[-6,-1,-8],dg:Z3,f:44},
 {t:100.75,d:.4,p:[24,45,-34],g:[2,34,6],dp:[-5,-1,8],dg:[2,3,0],f:42},
 {t:102.35,d:.42,p:[46,38,96],g:[6,24,-4],dp:[-6,0,-4],dg:Z3,f:46},
 {t:103.95,d:.4,p:[5,27,70],g:[0,25,8],dp:[-3,0,-6],dg:Z3,f:46},
 {t:105.05,d:.36,p:[20,31,6],g:[0,26,-34],dp:[-3,0,-3],dg:Z3,f:46},
 {t:106.95,d:.4,p:[12,30,122],g:[0,26,24],dp:[-6,0,-4],dg:Z3,f:46},
 {t:109.45,d:.4,p:[-10,29,110],g:[0,26,30],dp:[8,0,-6],dg:Z3,f:46},
 {t:112.45,d:.45,p:[10,28,84],g:[0,25,8],dp:[-6,0,-4],dg:Z3,f:46},
 {t:115.4,d:.8,p:[-12,38,48],g:[-4.2,35,8],dp:[5,1,-10],dg:[-.4,3,0],f:44},
 {t:117.15,d:2.45,p:[-4.6,39.05,12.25],g:[-4.6,39.05,0],dp:Z3,dg:Z3,f:44},
];
// ================= HIS POSES =================
const PV=(a,b,c)=>V(a,b,c),DN=[()=>V(8.6,11.6,2.4),()=>V(-8.6,11.6,2.4)];
function pose(o={}){MN.g.visible=true;MN.g.position.set(o.x||0,o.y||0,o.z??MZ);MN.g.rotation.set(0,o.ry||0,o.rz||0);MN.g.scale.setScalar(1);MN.b.position.set(0,o.by||0,0);MN.arm(0,o.r||DN[0](),o.rp);MN.arm(1,o.l||DN[1](),o.lp);MN.face(o.eyes||'open',o.yaw||0,o.pit||0,o.px||0,o.py||0,o.bro||0,o.mth??.15);MN.fz.position.y=7.9+(o.fy||0);MN.fz.rotation.z=o.fr||0;MN.ts.rotation.y=.7+(o.tr||0);const w=o.walk||0;MN.legs.forEach((L,i)=>L.rotation.x=Math.sin(w+(i?Math.PI:0))*(o.wa??0));MN.g.updateMatrixWorld(true)}
const PA=()=>pose({bro:.3,mth:.2,r:V(9,22,7),l:V(-8.6,11.6,2.4)});          // the first picture: a hand on the vest
const PB=()=>pose({bro:.8,mth:.7,r:V(13,38,3),l:V(-13,38,3),rp:V(1,.2,-.2),lp:V(-1,.2,-.2)}); // arms up
const PC=()=>pose({bro:.4,mth:.3,r:V(7,33,6),l:V(-6,18,6),yaw:.15});          // touching the glasses
const PN9=()=>pose({bro:.5,mth:.6,r:V(12,36,4),rp:V(1,.2,-.2),l:V(-8,17,5)});
const PSM=[-.9,-.55,-.2,.1,.35,.65,.95].map((a,i)=>()=>{pose({yaw:a,x:Math.sin(i*2.1)*1.4,rz:a*.10,bro:.3,mth:.2,r:V(9,22,7)})});
const PNM=[-5,-3,-1.2,.8,2.4,4,5.6].map((a,i)=>()=>pose({x:a,rz:-a*.02,r:V(12,30+3*Math.sin(i*2),4),l:V(-12,30-3*Math.sin(i*2),4)}));
const flash=(t,T0,p,r9,k=.34)=>{if(between(t,T0,T0+k))star(V(...p),r9*(1-(t-T0)/k*.8),Math.round(t*FPS),15)};
const dust=(t,T0,x,y,z,r9,n=22,k=1)=>{const u=t-T0;if(u<0||u>.9)return;for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i)*.2,e=1-Math.pow(1-u/.9,3);puff(x+Math.sin(a)*r9*(.7+e*.6),y+1+e*3*rnd(i,2),z+Math.cos(a)*r9*(.7+e*.6),k*(2+1.6*rnd(i,1))*(1-u/.9),-1,rnd(i,3))}};
const imgP=(x,y,z=MZ)=>V(-x*IZ/-z*1,HY-(y-HY)*IZ/-z,IZ-.3);
const clo=tl=>cloth.forEach((g,i)=>{g.rotation.x=.2*Math.sin(tl*3.1+i*.9)+.08});
capLight=s=>{skyU.uDusk.value=0;sun.intensity=2.75;sun.color.set('#ffe2ae');hemi.intensity=1.35;hemi.color.set('#b9b4f2');hemi.groundColor.set('#c98f7a');if(s){U.time.value=3;clo(3)}sunAt(95,[0,0,-4],SD)};
function state(t){
 if(t>=119.6)return state(t-DUR);
 const c=camAt(K,t);puffL.length=0;aN=0;phN=0;qbReset();let sh=0;for(const[a,k]of[[10.2,.7],[22.72,.9],[30.12,.6],[42.35,.6],[45.84,.5],[53.0,.5],[55.2,.6],[91.75,.6],[98.95,.7],[111.75,.6]])if(t>=a)sh+=k*Math.exp(-(t-a)*7);
 cam.position.set(c.p[0]+sh*Math.sin(t*71)*.7,c.p[1]+sh*Math.sin(t*83+1)*.7,c.p[2]);cam.fov=c.f;cam.near=t>116?.12:.5;cam.updateProjectionMatrix();cam.lookAt(...c.g);cam.updateMatrixWorld();
 const tl=t;U.time.value=tl;clo(tl);
 const loop=t<0,L0=t;
 // ---- light
 const inside=L0<2.3||between(t,4.32,6.26);let nd=ss(102.5,103.3,t)*(1-ss(112.55,113.1,t)),dir=SD;
 if(between(t,12.6,16.4)){const u=(t-12.6)/3.8,a=.5*Math.sin(Math.min(1,u*2.9)*Math.PI)+(t>14.45?(t-14.45)/1.95*12.566:0);dir=[95*Math.cos(a)+85*Math.sin(a),150-(t>14.45?0:50*Math.sin(u*2.9*Math.PI)),85*Math.cos(a)-95*Math.sin(a)];if(t>14.45)nd=.5-.5*Math.cos((t-14.45)/1.95*12.566)}
 const lights=()=>{skyU.uDusk.value=nd;sun.intensity=2.75*(1-.80*nd);sun.color.set('#ffe2ae').lerp(new T.Color('#9fb4ff'),nd*.8);hemi.intensity=1.35*(1-.42*nd);hemi.color.set('#b9b4f2').lerp(new T.Color('#5a68c8'),nd);hemi.groundColor.set('#c98f7a').lerp(new T.Color('#4a4a86'),nd);};
 // ---- what is on stage
 const cam1=L0<98.95,rs=ss(97.6,98.85,t);RIG.visible=cam1&&![[7.8,9.25],[12.62,18.55],[34.86,36.08],[90.6,92.55]].some(q=>between(t,...q));RIG.scale.setScalar(lp(1,.02,rs));RIG.position.set(4.6*rs,(39-24*lp(1,.02,rs))*rs,6*rs);RIG.rotation.set(0,rs*0,0);
 RR.visible=L0<2.3||between(t,4.32,6.26)||between(t,10.6,12.6)||between(t,18.5,20.1);
 const wy=t<9.3?0:90*Math.pow((t-9.3)/.55,2);RB.visible=t<9.85;RB.position.y=wy;
 frW.visible=t>9.7&&t<54.4;frS.visible=t>54.7;frW.position.set(t>53.55?-(t-53.55)*(t-53.55)*260:0,t<10.22?land(t,10.22,.42,80):t>53.55?(t-53.55)*40:0,0);frW.rotation.z=t>53.55?(t-53.55)*2:0;frS.position.y=t<55.2?land(t,55.2,.42,80):0;
 IR.visible=lip.visible=!0;iris(L0<1?lp(.05,.95,back(cl((L0+.3)/.45))):t<22.72?.95:lp(.95,6.2,back(cl((t-22.72)/.35))));
 GLS.visible=t>29.4;const lz=t<36?0:kf(t,[[37.75,0],[38.1,-3.6],[38.55,2.6],[39.0,-3.4],[39.45,-2.2]]);GLS.position.set(0,HY+(t<30.12?land(t,30.12,.6,46):0),-3+lz-(t>37.05?3:0)*ss(37.0,37.2,t));GLS.rotation.y=t<30.12?(30.12-t)*7:0;
 LG.visible=t>36.7;LG.position.set(0,HY,-3+lz-(t<37.1?land(t,37.1,.34,50):0));LG.rotation.z=lz*.5;
 DR.visible=t>42&&t<88.4;{const f=Math.max(0,t-87.45);DR.position.set(f*70,HY+(t<42.35?land(t,42.35,.42,60):0)+f*60-60*f*f,-13.4-f*40);DR.rotation.set(f*4,f*3,f*5);}
 const DK9=[[42.9,0],[43.2,1],[43.62,1],[43.78,0],[44.05,0],[44.1,1],[44.17,0],[44.24,1],[44.31,0],[44.38,1],[44.45,0],[48.72,0],[48.77,1],[48.84,0],[51.02,0],[51.07,1],[51.14,0],[57.0,0],[57.05,1]];let dk=0;for(let i=1;i<DK9.length;i++)if(t>=DK9[i-1][0])dk=t<DK9[i][0]?lp(DK9[i-1][1],DK9[i][1],(t-DK9[i-1][0])/(DK9[i][0]-DK9[i-1][0])):DK9[i][1];door(dk);
 FAN.visible=FB.visible=between(t,91.3,97.6);FAN.position.y=t<91.75?land(t,91.75,.42,70):0;FB.rotation.z=-t*17;dust(t,91.75,0,0,-21,9);
 for(const q of CRD)q.g.visible=false;PAP.visible=false;TL.visible=false;PH.visible=false;HN.visible=false;PIC.visible=!loop&&t>4;PIC.position.z=t>57?.75:0;
 // ================= the picture itself
 const Pn=(k,p,o)=>PIC.set(snap(k,p),o),Lv=(p,o)=>PIC.set(live(p),o);
 const zM=t<35.15?MZ:t<54?lp(MZ,-25,ss(35.2,35.75,t)):MZ;
 const wv=()=>pose({z:zM,bro:.4,mth:.4,r:V(12.5,34+2.2*Math.sin(t*9),4),rp:V(1,.2,-.2)});
 if(t<4){PIC.set(null)}
 else if(t<9.9)Lv(wv,{uGain:.62,uBlur:.003});
 else if(t<16.35){Pn('A',PA,{uDev:kf(t,[[10.5,0],[11.6,.3],[12.6,.42],[16,.75]]),uGain:.7,uBlur:.003});PIC.visible=t>10.0;PIC.position.y=frW.position.y}
 else if(t<22.75){PIC.set(smear('SM',PSM),{uDev:ss(16.4,18.6,t)*.35+.6,uGain:.75,uBlur:.004})}
 else if(t<35.1){const s=t<30.2?0:ss(32.1,33.5,t);Lv(wv,{uBlur:lp(.082,0,s),uGain:lp(1.5,1.08,s)})}
 else if(t<39.8){const bl=t<36.5?.075*ss(35.2,35.75,t):.02*Math.abs(lz+2.2)*1.5+.0;Lv(wv,{uBlur:t<37.75?.075*ss(35.2,35.75,t):Math.min(.075,.033*Math.abs(lz+2.2)),uGain:1.08})}
 else if(t<42.3){const g=ss(40.0,41.5,t);Pn('A2',()=>{pose({z:-25,bro:.8,mth:.3,r:V(9,22,7)})},{uGain:1.08+5*g,uHot:.35*g})}
 else if(t<54.6){PIC.visible=t<53.5&&!between(t,46.9,48.5);PIC.position.y=0;const n9=t<46.9?0:t<49.9?1:2;const fresh=n9===0?ss(44.1,44.5,t):n9===1?ss(48.75,48.95,t):t<50.75?0:ss(51.05,51.2,t);
  const sl=n9===1?land(t,48.62,.3,50):n9===2?(t<50.4?0:land(t,50.98,.3,50)):0;PIC.position.y=t>48.3?sl:0;PIC.visible=PIC.visible&&!(n9===2&&t<50.7);Pn(n9===0?'A':n9===1?'B':'C',n9===0?PA:n9===1?PB:PC,{uDev:fresh,uGain:1.05})}
 else if(t<61.0)Pn('A',PA,{uGrid:1,uNum:1,uOff:1-ss(60.3,60.6,t)}),PIC.visible=t>60.22;
 else if(t<65.55)Pn('A',PA,{uGrid:1,uNum:1,uWipe:t<65.2?0:ss(65.2,65.5,t)*1.01});
 else if(t<69.3)Pn('B',PB,{uGrid:t<66.4?1:1-.6*ss(66.5,67.2,t),uGray:1,uNum:1-ss(66.4,67.3,t),uWipe:1.01*(1-ss(65.6,66.1,t)),uAng:Math.PI*back(cl((t-67.87)/.55))});
 else if(t<77.02)Pn('B',PB,{uAng:Math.PI,uGray:1,uGrid:t<71.6?.35:1,uNum:t<71.5?0:t<75?.62:.62*(1-ss(75,75.2,t)),uBay:ss(75.02,76.4,t)});
 else if(t<86.5)Pn('B',PB,{uAng:Math.PI,uGray:t<84?1:0,uGrid:1-.75*ss(84.3,85.5,t),uFine:ss(84.75,85.5,t),uBay:1,uSel:t<78.08?1:t<79.22?2:t<80.7?3:0,uDem:ss(83.38,84.4,t)});
 else if(t<90.6){const e=cl((t-88.5)/1.75);Pn(t<88.4?'B':'C',t<88.4?PB:PC,{uAng:Math.PI,uRow:t<88.4?-1:e>=1?-1:e,uFine:1,uGrid:t<88.4?.25:0})}
 else if(t<98.95){const cyc=t<93.96?-1:t<95.75?cl((t-94.0)/1.7):t<96.1?-1:((t-96.1)*3.2)%1;const ft=t<96.0?5.2:t<96.3?lp(5.2,.35,(t-96)/.3):.35,fr=t<93.96?Math.floor(t*5)/5:t<96?93.8:Math.floor((t-96.1)*3.2)/3.2+96;Pn('F',()=>{pose({bro:.9,mth:.6,r:V(9,22,7)});FAN.visible=true;FAN.position.y=0},{uAng:Math.PI,uFan:1,uFA:-fr*17,uFT:-ft,uRow:cyc>=1?-1:cyc,uGain:1.05});FAN.visible=FB.visible=between(t,91.3,97.6);FAN.position.y=t<91.75?land(t,91.75,.42,70):0}
 // ================= the man, for real
 let m={};const br=Math.sin(t*2.4)*.08;
 if(t<4.1){const u=cl((t-1.9)/1.6);m={x:lp(-46,0,u),ry:u<1?lp(1.35,.0,ss(.86,1,u)):0,walk:t*11,wa:u<1?.55*(1-ss(.9,1,u)):0,by:u<1?Math.abs(Math.sin(t*11))*.5:br,bro:.3,mth:.2,r:u<1?V(8.6,13,2.4+4*Math.sin(t*11)):null,l:u<1?V(-8.6,13,2.4-4*Math.sin(t*11)):null}}
 else if(t<9.9)m=null;
 else if(t<16.35){const ti=t>14.45;m={eyes:ti?'tired':'open',bro:ti?-.5:.3,mth:ti&&t>15.2?.2+.9*Math.sin(cl((t-15.2)/.9)*3.14):.2,r:V(9,22,7),by:br-(ti?.4:0),px:ti?.25*Math.sin(t*3):0,py:ti?-.2:0}}
 else if(t<20){const s=between(t,16.9,18.6);m={eyes:t<16.9?'tired':'shut',yaw:s?.75*Math.sin((t-16.9)*15):0,rz:s?.05*Math.sin((t-16.9)*15):0,bro:-.6,mth:.4,r:V(9,22,7),tr:s?Math.sin(t*15)*1.2:0}}
 else if(t<34.7)m=null;
 else if(t<36.4){const w=between(t,35.15,35.8);m={z:zM,walk:(t-35.15)*9.6,wa:w?.6:0,by:w?Math.abs(Math.sin((t-35.15)*9.6))*.6:br,bro:.6,mth:.3}}
 else if(t<41)m={z:zM,bro:.3,mth:.2,r:V(9,22,7),by:br};
 else if(t<47)m={z:zM,bro:.4,r:V(9,22,7),by:br};
 else if(t<69.2)m={bro:.4,r:t<65?V(9,22,7):V(13,38,3),l:t<65?null:V(-13,38,3),by:br};
 else if(t<71.6){const p9=ss(69.7,70.0,t);m={x:32,z:32,bro:t>70.5?-.6:.4,yaw:lp(-.65,-.55,p9),px:-.45,py:.05,eyes:t>70.5?'wide':'open',mth:t>70.5?.6:.2,r:V(lp(8.6,8.4,p9),lp(11.6,36.5+Math.sin(t*12)*.5,p9),lp(2.4,2,p9)),rp:V(-1,.5,0),by:br}}
 else if(t<90.4)m={bro:.4,r:V(7,33,6),l:V(-6,18,6),by:br};
 else if(t<97.5){const f=ss(91.8,92.0,t);m={eyes:f>.5?'wide':'open',bro:f,mth:.2+.5*f,fy:f*(1.2+Math.sin(t*24)*.5),fr:.16*f*Math.sin(t*19),tr:f*(2+Math.sin(t*30)*.4),r:f>.5?V(6,38.5,1):V(9,22,7),rp:V(1,.4,-.3),by:br}}
 else if(t<100.9){const p9=ss(99.3,99.7,t);m={bro:.5,mth:.3,r:V(9,22,7),l:V(-8.6,11.6,2.4),px:.1,py:-.2*p9,pit:.12*p9,r:t>99.3?V(4.2,22+(t>100.15?Math.abs(Math.sin((t-100.15)*13))*1.6:0),8.4):V(9,22,7),by:br}}
 else if(t<105.1)m=null;
 else if(t<107){const d=t>105.95?1:0;m={x:d*5.5*Math.sin((t-105.95)*6.2),rz:-d*.12*Math.sin((t-105.95)*6.2+1),walk:t*12,wa:d*.35,by:d*Math.abs(Math.sin((t-105.95)*6.2))*1.4+br,bro:.8,mth:.5,r:d?V(12,30+5*Math.sin(t*9),4):V(9,22,7),l:d?V(-12,30-5*Math.sin(t*9),4):null}}
 else m={bro:.5,mth:.6,r:V(12,36,4),rp:V(1,.2,-.2),l:V(-8,17,5),by:br};
 // ================= the phone
 if(t>98.4){PH.visible=true;let y=HY+(t<98.95?land(t,98.95,.4,80):0),s=1,X=0,Zp=8,ry=0;
  if(between(t,99.3,100.95)){const e=cl((t-99.3)/.7),q=io(e);s=lp(1,.115,q);X=lp(0,3.3,q);y=lp(HY,21-2.4*ss(.86,1,e),q)+Math.sin(Math.PI*e)*16;Zp=lp(8,-28.9,q);ry=q*6.283;if(t>100.05)PH.visible=t<100.3}
  if(t>113.93)ry=Math.PI*back(cl((t-113.93)/.75));PH.position.set(X,y+(t>112.5&&t<117?Math.sin(t*2)*.4*ss(112.5,113,t)*(1-ss(116,117,t)):0),Zp);PH.scale.setScalar(s);PH.rotation.set(0,ry,0);
  const gd=1-nd*.86,ns=.075*nd;if(t<99.3)PHS.set(snap('C',PC),{uAng:Math.PI,uGain:1.05});else if(t<107.05){const mv=t>105.9;PHS.set(mv?smear('NM',PNM):snap('N',PN9),{uAng:Math.PI,uGain:gd*1.05,uNoise:ns,uSeed:Math.floor(t*12)%50})}else if(t<112.05)PHS.set(snap('N',PN9),{uAng:Math.PI,uGain:gd,uNoise:ns,uSeed:Math.floor(t*12)%50});else PHS.set(snap('N',PN9),{uAng:Math.PI,uGain:1.08})}
 if(t>97.5&&t<99.3){flash(t,98.93,[4.6,39,4],22,.4);dust(t,98.95,0,0,8,12)}
 // ================= pictures on paper
 const card=(i,k,p,o,x,y,z,s=1,ry=0,rz=0)=>{const q=CRD[i];q.g.visible=s>.02;q.g.position.set(x,y,z);q.g.scale.setScalar(s);q.g.rotation.set(0,ry,rz);q.p.set(snap(k,p),{uAng:Math.PI,...o})};
 if(between(t,45.0,54.4)){const KP=[['A',PA],['B',PB],['C',PC]];const T0=[45.05,49.0,51.2],G9=[[-10,38,58,.13],[13,37,60,-.12],[-10,16,62,-.09]];
  for(let i=0;i<3;i++){if(t<T0[i])continue;const e=back(cl((t-T0[i])/.5)),f=Math.max(0,t-53.0-i*.05);let X,Y,Z,s,rz;if(i===0&&t<47.6){const h=ss(46.75,47.3,t);X=lp(0,G9[0][0],h);Y=lp(25+(t<45.5?0:0),G9[0][1],h);Z=lp(lp(28,64,e),G9[0][2],h);s=lp(1.45*e,.86,h);rz=lp(-.06,G9[0][3],h)}else{X=lp(0,G9[i][0],e);Y=lp(HY,G9[i][1],e);Z=lp(28,G9[i][2],e);s=.86*e;rz=G9[i][3]*e}
   card(i,KP[i][0],i===0?PA:KP[i][1],{uGain:1.05},X-f*f*190,Y+f*50-30*f*f,Z+f*20,s,f*5,rz+f*4+.03*Math.sin(t*2+i))}
  if(t>47.2){PAP.visible=true;const n=Math.floor(kf(t,[[47.2,0],[48.6,10],[50.0,30],[51.5,58]]));for(let i=0;i<60;i++){const T1=i<10?47.2+i*.14:i<30?48.6+(i-10)*.07:50+(i-30)*.0517,u=t-T1,f=Math.max(0,t-53.0-rnd(i)*.35);const col=i%2;let x=22+(rnd(i,3)-.5)*2,y=1+i*.42,z=50+(rnd(i,4)-.5)*2;if(u<.35)y+=(1-cl(u/.35))*40;put(PAP,i,u>0,x-f*f*(140+90*rnd(i,5)),y+f*(26+40*rnd(i,6))-30*f*f,z+f*(rnd(i,7)-.4)*60,1,1,1,-1.5708+f*3*(rnd(i,8)-.5),f*6*rnd(i,9),(rnd(i,2)-.5)*.3)}PAP.instanceMatrix.needsUpdate=true}
  if(between(t,52.6,53.9)){const e=(t-52.6)/1.3;HN.visible=true;HN.position.set(lp(46,-52,io(e)),22,68);HN.quaternion.setFromEuler(new T.Euler(.2,.3,-.9+e*.9))}}
 flash(t,45.84,[0,28,58],30);
 // ================= the squares
 if(between(t,54.9,99)){TL.visible=t>55.4;for(let i=0;i<340;i++){const X=-16+(i%17)*2,Y=-19+Math.floor(i/17)*2,T1=55.55+(Math.floor(i/17)/20)*1.1+rnd(i,2)*.3,u=cl((t-T1)/.35),e=back(u);put(TL,i,u>0,lp(X+(rnd(i,5)-.5)*60,X,e),lp(Y+50+30*rnd(i,6),Y,e),lp(50*rnd(i,7)+10,-.65,e),1,1,1,(1-u)*6*rnd(i,8),(1-u)*5,0)}if(t<57.6||between(t,97,99))TL.instanceMatrix.needsUpdate=true}
 if(between(t,57.3,60.4)){for(let i=0;i<34;i++){const cx=-6+2*Math.floor(rnd(i,1)*7),cy=-4+2*Math.floor(rnd(i,2)*8)+1,P9=.62,u=((t*1.0+rnd(i,3)*P9)%P9)/P9,go=t>57.9;if(!go)continue;pho(cx+(1-u)*(rnd(i,4)-.5)*5,HY+cy+(1-u)*5,lp(12,IZ-1.4,u),.34*(1-ss(.96,1,u)));if(t>58.8&&u<.42&&i%2===0){const s=Math.floor(t*15)+i*9;bolt(V(cx,HY+cy,IZ-1.5),V(cx+(rnd(s,1)-.5)*4,HY+cy+(rnd(s,2)-.5)*4,IZ-1.9),.10,s,.6)}if(u<.12)star(V(cx,HY+cy,IZ-2),1.5,i,8)}}
 // ================= light, drawn
 if(L0<2.4){for(let i=0;i<9;i++){const a=i*.7+.3;beam(V(0,HY,.2),V(Math.cos(a)*9.5,HY+Math.sin(a)*12,26),.02,.09+.04*Math.sin(tl*2+i),1)}flash(L0,.16,[0,24,.8],3.4,.5);for(let i=0;i<26;i++){const u=(rnd(i,1)+tl*.03*(1+rnd(i,2))+1)%1;pho((rnd(i,3)-.5)*14*u,HY+(rnd(i,4)-.5)*18*u+Math.sin(tl+i)*.3,u*20+1,.045+.04*rnd(i,5))}}
 if(between(t,6.2,7.75)){const g=ss(6.3,6.9,t);[[0,43],[0,1]].forEach(([X,Y])=>{const A=V(X,Y,MZ+2),H=V(0,HY,-.8),B=imgP(X,Y);const u1=cl(g*2),u2=cl(g*2-1);beam(A,A.clone().lerp(H,u1),.28,.2,1);if(u2>0)beam(H,H.clone().lerp(B,u2),.2,.28,1)})}
 if(between(t,20.3,23.6)){const big=t>22.75;for(let i=0;i<60;i++){const T9=1.1,u=((t+rnd(i,1)*T9)%T9)/T9,a=rnd(i,2)*6.283,rr=Math.sqrt(rnd(i,3))*8.6,X=Math.cos(a)*rr,Y=HY+Math.sin(a)*rr,hole=big?6:0.9;if(rr<hole)pho(X*(1-u*.5),Y,lp(-26,18,u),.3);else{const v=u*1.7;pho(X+(v>1?(v-1)*X*1.2:0),Y+(v>1?(v-1)*(Y-HY)*1.2-(v-1)*(v-1)*14:0),v<1?lp(-26,-2.6,v):-2.6-(v-1)*16,.3*(1-ss(1.45,1.7,v)))}}flash(t,22.72,[0,24,-3],20,.4)}
 const cone=(X,Y,z,R,foc,g)=>{const A=V(X,Y,z);const n=9;for(let i=0;i<n;i++){const a=i/n*6.283,H=V(Math.cos(a)*R,HY+Math.sin(a)*R,-1.5);const kk=IZ/-z,I=V(-X*kk,HY-(Y-HY)*kk,IZ-.4),F=V(H.x+(H.x-X)*kk,H.y+(H.y-Y)*kk,IZ-.4),B=F.lerp(I,foc);const u1=cl(g*2),u2=cl(g*2-1);beam(A,A.clone().lerp(H,u1),.12,.2,1);if(u2>0)beam(H,H.clone().lerp(B,u2),.2,.16,1)}};
 if(between(t,25.95,28.8))cone(0,34,MZ+5.5,5.9,0,ss(26.3,27.4,t));
 if(between(t,31.9,34.0))cone(0,34,MZ+5.5,5.9,ss(32.3,33.4,t),ss(31.9,32.3,t));
 flash(t,30.12,[0,24,-7],18);flash(t,33.62,[0,24-10*26/28.5,25],9);flash(t,39.45,[0,24,25],14);
 dust(t,10.22,0,0,26,20);dust(t,55.2,0,0,26,20);
 if(between(t,37.2,39.75)){HN.visible=true;HN.position.set(2,HY+10.2+(t<37.6?(1-ss(37.2,37.6,t))*30:0)+(t>39.5?(t-39.5)*90:0),-10+lz);HN.quaternion.setFromEuler(new T.Euler(-.25,.5,-.18))}
 // ================= six quick ones, one on top of the other
 if(between(t,107.9,112.5)){const N6=6,mg=ss(110.95,111.75,t),out=ss(112.1,112.45,t);const done=t<110.95?0:1+Math.floor(5*mg);
  for(let i=0;i<N6;i++){const T0=108.08+i*.2,e=back(cl((t-T0)/.32));if(t<T0)continue;const T1=109.62+i*.2,h=io(cl((t-T1)/.32));const gx=(i%2?10.4:-10.4),gy=[43,26,9][i>>1];const X=lp(lp(0,gx,e),0,h),Y=lp(lp(25,gy,e),26,h),Z=lp(lp(10,38,e),40+i*lp(1.3,.12,mg),h);const top=i===5;const n=top?done||1:1;if(!top&&mg>=1)continue;
   card(i,'N',PN9,{uGain:lp(.15,1.12,top?mg:0),uNoise:.085/Math.sqrt(n)*(top&&mg>=1?.1:1),uSeed:i*17+3},X,Y+out*0,Z*(1-out)+8*out,lp(lp(.2,.98,e),1.22,h)*(1-out),0,(1-h)*(i%2?-.06:.06))}
  flash(t,111.75,[0,28,44],30,.4)}
 if(m)pose(m);else wvReal(t,zM);lights();U.time.value=tl;clo(tl);if(between(t,41.95,44.95)||between(t,86.55,88.3)||between(t,28.97,31.72))MN.g.visible=false;
 qbDone();finish(c);sunAt(between(t,57.3,60.3)?40:95,[0,0,between(t,44,56)||between(t,106,112.6)?16:-4],dir);if(inside){sun.intensity*=.9;hemi.intensity*=.42}
}
function wvReal(t,z){t<20||t>100.9?pose(t>100.9?{bro:.5,mth:.6,r:V(12,36,4),rp:V(1,.2,-.2),l:V(-8,17,5)}:{z,bro:.4,mth:.4,r:V(12.5,34+2.2*Math.sin(t*9),4),rp:V(1,.2,-.2)}):pose({z,bro:.4,mth:.4,r:V(12.5,34+2.2*Math.sin(t*9),4),rp:V(1,.2,-.2)})}
// ================= ON SCREEN =================
function ring(t,a,b,p,rad,col='#ffd53e'){const k=back(cl((t-a)/.2))*cl((b-t)/.1);if(k<=0)return;const[X,Y]=proj(...p);x.save();x.lineWidth=20;x.strokeStyle='#17131f';x.beginPath();x.arc(X,Y,rad*k,0,7);x.stroke();x.lineWidth=11;x.strokeStyle=col;x.stroke();x.restore()}
function clock(t,a,b){const k=back(cl((t-a)/.25))*cl((b-t)/.12);if(k<=0)return;const u=t-a,h=u<1.85?u*1.1:u<1.85?0:2.035+(u-1.85)*9;x.save();x.translate(230,340);x.scale(k,k);x.lineCap='round';x.fillStyle='#17131f';x.beginPath();x.arc(0,0,128,0,7);x.fill();x.fillStyle='#ffd53e';x.beginPath();x.arc(0,0,117,0,7);x.fill();x.fillStyle='#fff6e2';x.beginPath();x.arc(0,0,98,0,7);x.fill();x.strokeStyle='#17131f';for(let i=0;i<12;i++){const q=i/12*6.283;x.lineWidth=i%3?6:11;x.beginPath();x.moveTo(Math.cos(q)*78,Math.sin(q)*78);x.lineTo(Math.cos(q)*88,Math.sin(q)*88);x.stroke()}for(const[q,l,w,c]of[[h,46,16,'#17131f'],[h*12,72,10,'#d63f2f']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(0,0);x.lineTo(Math.sin(q)*l,-Math.cos(q)*l);x.stroke()}x.fillStyle='#17131f';x.beginPath();x.arc(0,0,12,0,7);x.fill();x.restore()}
function dot9(X,Y,r9,col,s,k){if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.beginPath();x.arc(0,0,r9,0,7);x.fillStyle=s?'rgba(20,16,30,.88)':col;x.fill();x.lineWidth=12;x.strokeStyle='#17131f';x.stroke();x.lineWidth=8;x.setLineDash(s?[18,14]:[]);x.strokeStyle=col;x.beginPath();x.arc(0,0,r9-8,0,7);x.stroke();x.setLineDash([]);if(s){x.font=`${Math.round(r9*1.1)}px Bukra`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(s,0,4)}x.restore()}
function arr(A,B,e,col){if(e<=0)return;const X=lp(A[0],B[0],e),Y=lp(A[1],B[1],e),g=Math.atan2(B[1]-A[1],B[0]-A[0]);x.save();x.lineCap='round';for(const[w,c,s]of[[34,'#17131f',48],[20,col,36]]){x.strokeStyle=x.fillStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(...A);x.lineTo(X,Y);x.stroke();x.save();x.translate(X,Y);x.rotate(g);x.beginPath();x.moveTo(s,0);x.lineTo(-s*.4,-s*.8);x.lineTo(-s*.4,s*.8);x.fill();x.restore()}x.restore()}
function hud(t){
 name9(t,4.6,6.0,'Pinhole',110);clock(t,12.55,16.35);name9(t,11.0,12.4,'Film',110);
 name9(t,30.2,31.65,'Lens',120);name9(t,37.5,39.75,'Focus',110);name9(t,42.5,44.8,'Shutter',110);
 name9(t,55.9,57.2,'Image Sensor',92);name9(t,57.5,60.1,'Pixel',110);name9(t,75.6,77.0,'Bayer Filter',96);name9(t,82.75,84.4,'Demosaicing',96);name9(t,93.2,95.95,'Rolling Shutter',92);name9(t,109.75,112.2,'Night Mode',100);
 if(between(t,51.9,52.75))cross(t,51.9,52.75,W/2,760,460);
 ring(t,27.3,28.6,[0,24-10*26/28.5,25.6],105);
 if(between(t,70.0,71.35)){ring(t,70.0,71.35,[0,HY+15*26/34,26],95,'#c9c6cc');ring(t,70.3,71.35,[32,39.6,32],120,'#ff4a3a')}
 {const k=back(cl((t-73.4)/.2))*cl((74.6-t)/.1);if(k>0)for(const[c,X]of[['#ff5a4a',330],['#6be38a',540],['#6fa8ff',750]])dot9(X,330,82,c,'؟',k)}
 for(const[a,b,c]of[[77.05,78.05,'#ff5a4a'],[78.12,79.2,'#6be38a'],[79.26,80.7,'#6fa8ff']]){const k=back(cl((t-a)/.18))*cl((b-t)/.08);if(k>0)dot9(W/2,300,104,c,'',k)}
 if(between(t,81.0,83.55)){const P=(i,j)=>proj((i+.5)*2-17,HY+(j+.5)*2-20,26.8),k=cl((83.55-t)/.12),C0=P(9,12),e=cl((t-82.74)/.4);x.globalAlpha=k;ring(t,81.0,83.55,[2,29,26.8],205);
  if(t<82.75){dot9(300,330,96,'#6be38a','؟',back(cl((t-81.35)/.2)));dot9(780,330,96,'#6fa8ff','؟',back(cl((t-81.55)/.2)))}
  else for(const[i,j,c]of[[8,12,'#6be38a'],[10,12,'#6be38a'],[9,13,'#6be38a'],[9,11,'#6be38a'],[8,13,'#6fa8ff'],[10,13,'#6fa8ff'],[8,11,'#6fa8ff'],[10,11,'#6fa8ff']]){const A=P(i,j);arr([lp(A[0],C0[0],.1),lp(A[1],C0[1],.1)],[lp(A[0],C0[0],.62),lp(A[1],C0[1],.62)],io(e),c)}x.globalAlpha=1}
 {const k=back(cl((t-84.9)/.22))*cl((86.45-t)/.1);if(k>0)num('2/3',320,230*k)}
 ring(t,101.2,102.3,[4.6,39,4.5],150);
 if(between(t,109.6,111.9)){const n=t<109.62?0:Math.min(6,1+Math.floor((t-109.62)/.2));if(n)num('×'+n,1560,150,YL)}
}
window.frame=function(f){const T9=f/FPS;state(T9);fin.uniforms.uRew.value=0;fin.uniforms.uF.value=f;fin.uniforms.uFog.value=.8;
 fin.uniforms.uFl.value=[44.1,44.24,44.38].reduce((a,q)=>Math.max(a,between(T9,q,q+.06)?.25:0),0);
 r.setRenderTarget(RT);r.clear();r.render(scene,cam);pass(bright,b1);blur.uniforms.a.value=b1.texture;blur.uniforms.d.value.set(1.3/270,0);pass(blur,b2);blur.uniforms.a.value=b2.texture;blur.uniforms.d.value.set(0,1.3/480);pass(blur,b1);pass(fin,null);
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(r.domElement,0,0);
 if(T9>119.4){x.globalAlpha=T9<119.6?ss(119.4,119.55,T9):1-ss(119.63,119.88,T9);x.fillStyle='#08060c';x.fillRect(0,0,W,H);x.globalAlpha=1}
 hud(T9);
 const i=words.findLastIndex(w=>w[0]<=T9+.02);if(i>=0){const w=words[i],end=(words[i+1]?.[0])??w[0]+w[1]+.3;if(T9<Math.min(end,w[0]+w[1]+.5)){const n=Math.round((T9-w[0])*FPS),k=[.72,1.05,1.12,1.07,1.02][Math.max(0,n)]??1;x.save();x.translate(W/2,H*.717);x.scale(k,k);x.font='104px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.45)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeStyle='#17131f';x.lineWidth=22;x.strokeText(w[2],0,0);x.shadowColor='transparent';x.fillStyle='#fff';x.fillText(w[2],0,0);x.restore()}}
 x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore();
};
window.state=state;window.ready=true;
