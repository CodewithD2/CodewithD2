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
 const y=4.2,h=8.4,B=-78,F=74;rb(74,h,4,.6,C.wall,X2,-45,y,B);rb(56,h,4,.6,C.wall,X2,54,y,B);rb(74,1.6,5.4,.5,C.cream,X2,-45,y+h/2,B);rb(56,1.6,5.4,.5,C.cream,X2,54,y+h/2,B);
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
// the other roof, the road to it
const RMX=16,RMZ=-235,TRX=8;
{rb(170,6,80,0,C.wall2,X2,RMX,-3,RMZ-4);rb(164,180,74,0,C.wall,X2,RMX,-96,RMZ-4);for(const q of[-1,1])rb(62,7,4,.6,C.cream,X2,RMX+q*54,3.5,-198);
 rb(15,2.6,216,.4,C.wood,X2,TRX,-.2,-108);for(const q of[-1,1]){rb(1.6,3.4,206,.4,C.org,X2,TRX+q*6.6,2.2,-113);for(let k=0;k<8;k++)rb(1.4,7,1.4,.2,C.org2,X2,TRX+q*6.8,3,-84-k*16)}
 for(let k=0;k<42;k++)rb(11.6,.5,2.4,.15,k%2?C.wood2:C.wall2,X2,TRX,1.3,-12-k*4.9);for(let k=0;k<4;k++)rb(3,180,3,.3,C.wood2,X2,TRX+(k%2?5:-5),-92,-96-k*28)}
// things on the roof
{const q=grp();q.position.set(62,0,-52);for(const a of[-1,1])for(const b of[-1,1])rb(2,14,2,.3,C.steel2,q,a*8,7,b*8);cyl(12,12,20,C.blue,q,0,24,0,28);cyl(3,12.4,4,C.steel,q,0,36,0,28);
 for(const[x,z]of[[-76,40],[-76,20],[76,30],[76,-6],[-76,-60],[34,-72]]){const p=grp();p.position.set(x,0,z);lathe([[0,0],[3,0],[4,6],[4.6,6.4],[4.4,7.4],[3.6,7.2],[0,6.8]],C.org2,p,0,0,0);for(let i=0;i<7;i++){const a=i*.9,l=me(new T.SphereGeometry(2.6,10,8),C.green,p,Math.sin(a)*2.6,10+(i%3)*2.2,Math.cos(a)*2.6);l.scale.set(.8,1.3,.8)}}}
const cloth=[];{for(const x of[-74,-2])cyl(.7,.7,30,C.wood2,X2,x,15,-70,8);const l=cyl(.18,.18,72,C.blk,X2,-38,29,-70,6);l.rotation.z=Math.PI/2;[C.white,C.red,C.teal,C.yel,C.white,C.blue].forEach((m,i)=>{const g=grp();g.position.set(-66+i*11.4,29,-70);rb(8.4,i%2?11:14,.5,.2,m,g,0,i%2?-5.5:-7,0);cloth.push(g)})}

// ================= THE MAN =================
const limbG=new T.CylinderGeometry(1,1,1,16),UP=V(0,1,0);
const limb=(o,A,B,r)=>{const d=B.clone().sub(A),l=d.length();o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());o.scale.set(r,l,r)};
const lidM=M('#c98555',{s:.12,amt:.2}),eyeW=M('#fffaf0',{amt:0,em:'#fff6e8',ei:.25}),ink=M('#241c30',{amt:0}),hairM=M('#3a2c30',{s:.6}),lensM=M('#eec04a',{s:.5,em:'#7a4a00',ei:.25});
function man(p,o={}){const g=grp(p),vest=o.vest||C.teal,b=grp(g);
 cyl(5,5.6,2,C.wood2,g,0,10.5,-1,24);cyl(.9,.9,10,C.wood2,g,0,5,-1);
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
 const m={g,b,h,fz,ts,ey,mo,arms,
  arm(i,tip,pole=V(arms[i].q*.8,-.8,-.25)){const A=arms[i],S=V(A.q*5.6,24.3,.6),a=9.6,c=9.4,L9=4.9;let d=tip.clone().sub(S);const dir=d.clone().normalize();const hd9=dir.clone().add(V(0,-.12,.18)).normalize();const w=tip.clone().addScaledVector(hd9,-L9);d=w.clone().sub(S);let l=d.length();if(l>a+c-.2){d.multiplyScalar((a+c-.2)/l);w.copy(S).add(d);l=a+c-.2}const n=d.clone().normalize(),x9=(a*a-c*c+l*l)/(2*l),h9=Math.sqrt(Math.max(0,a*a-x9*x9)),po=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),E=S.clone().addScaledVector(n,x9).addScaledVector(po,h9);
   A.sh.position.copy(S);A.el.position.copy(E);limb(A.u,S,E,2.0);limb(A.f,E,w,1.55);limb(A.ga,S.clone().lerp(E,.52),S.clone().lerp(E,.6),1);const fd=w.clone().sub(E).normalize();A.cu.position.copy(w).addScaledVector(fd,-.4);A.cu.quaternion.setFromUnitVectors(UP,fd);A.hn.position.copy(w);A.hn.quaternion.setFromUnitVectors(V(0,0,1),hd9)},
  face(e,yaw=0,pit=0,px=0,py=0,bro=0,mth=0){h.rotation.set(pit,yaw,0);for(const E of ey){const cl9=e==='shut';E.w.visible=E.pu.visible=!cl9;E.cr.visible=cl9;const k=e==='wide'?1.18:1;E.w.scale.set(k,1.08*k,.5);E.pu.position.set(px,py,.62);E.lid.visible=true;E.lid.rotation.x=cl9?1.5:e==='wide'?-1.2:e==='tired'?.1:-.55;E.br.position.y=8.0+bro*.9;E.br.rotation.z=Math.PI/2+E.q*(bro<0?-.35*bro*-1:-.18*bro)}mo.scale.set(1.1,.25+mth*.9,.5);mo.position.y=.55-mth*.5}};
 return m}
// desk with an abacus
const AB={x:3.5,z:18.2,s:.68,dy:2.5,a:-1.02},bdM=['#d63f2f','#f6c22f','#2b9c9a','#f0762a','#2f78c9'].map(c=>M(c,{s:.3,amt:.4,em:c,ei:.08})),bdG=(()=>{const g=new T.SphereGeometry(1.12,16,12);g.scale(.74,1,1);return g})();
const papT=()=>dyn(512,600);
function desk(p,plateTxt){const g=grp(p);rb(42,2,20,.5,C.wood,g,0,15.4,14.5);rb(9,14.4,16,.4,C.wood2,g,-15,7.2,14.5);rb(9,14.4,16,.4,C.wood2,g,15,7.2,14.5);rb(22,8,1.4,.2,C.wood2,g,0,10.5,20);for(const q of[-1,1])for(const y of[4,9])cyl(.7,.7,.8,C.gold,g,q*15,y+1.4,22.9,12).rotation.x=Math.PI/2;
 const a=grp(g);a.position.set(AB.x,16.4,AB.z);a.scale.setScalar(AB.s);a.rotation.x=AB.a;for(const q of[-1,1])rb(1.2,5.6,1.2,.3,C.wood2,g,AB.x+q*7.6,18.9,10.2);rb(24.6,1.5,2.4,.4,C.wood2,a,0,.8,0);rb(24.6,1.5,2,.4,C.wood2,a,0,14.4,0);for(const q of[-1,1]){rb(1.5,14.6,2,.4,C.wood2,a,q*11.9,7.4,0);}for(let i=0;i<5;i++){const r=cyl(.22,.22,23,C.steel,a,0,2.5+i*AB.dy,0,8);r.rotation.z=Math.PI/2}
 const bd=bdM.map(m=>{const o=new T.InstancedMesh(bdG,m,10);o.castShadow=true;o.frustumCulled=false;a.add(o);return o});
 if(plateTxt){const l=lab(plateTxt,17,3.6,'#eeb33c','#3a2418','900 100px Mont',1024);l.position.set(0,10.6,20.9);g.add(l)}
 return{g,bd,beads(u){const n=Math.floor(u),f=u-n,blk=Math.floor(n/50)%2,k=n%50,e=io(cl(f/.62));let hp=null;for(let r=0;r<5;r++){for(let j=0;j<10;j++){const ord=blk?j:9-j,idx=r*10+ord;let v=idx<k?1:idx===k?e:0;if(blk)v=1-v;const xl=-10.3+j*1.72,xr=10.3-(9-j)*1.72,X=lp(xl,xr,v);dm.position.set(X,2.5+(4-r)*AB.dy,0);dm.rotation.set(0,0,0);dm.scale.setScalar(1);dm.updateMatrix();bd[r].setMatrixAt(j,dm.matrix);if(idx===k){const nk=(k+1)%50,nr=Math.floor(nk/10),nj=blk?nk%10:9-nk%10,xs=(v9=>lp(xl,xr,v9))(blk?1:0),x2=(nk?(blk?-10.3+nj*1.72+(10.3-(9-nj)*1.72-(-10.3+nj*1.72)):-10.3+nj*1.72):X);const back9=ss(.66,1,f);hp=V(lp(X,x2,back9),lp(2.5+(4-r)*AB.dy,2.5+(4-nr)*AB.dy,back9)+Math.sin(Math.PI*back9)*.8,0)}}bd[r].instanceMatrix.needsUpdate=true}{const q=hp.multiplyScalar(AB.s),y=q.y,z=1.0;return V(q.x+AB.x,16.4+.4+y*Math.cos(AB.a)-z*Math.sin(AB.a),AB.z+y*Math.sin(AB.a)+z*Math.cos(AB.a))}}}}
const MP=V(-38,0,0),HQ=grp();HQ.position.copy(MP);const DK=desk(HQ,'COMPUTER'),MN=man(HQ);
// paper on the desk, readable from his side
const PD=dyn(512,620),PPM=M('#ffffff',{map:PD.m,amt:.15});const PP=grp(HQ);PP.position.set(-14.5,16.6,14.2);PP.rotation.y=.1;{rb(12.4,.4,14.8,.1,C.wood2,PP,0,0,0);const q=me(new T.PlaneGeometry(11.6,14),PPM,PP,0,.3,0);q.rotation.order='YXZ';q.rotation.set(-Math.PI/2,Math.PI,0)}
const pile=new T.InstancedMesh(new T.BoxGeometry(8,.3,10),M('#ffffff',{s:.2,amt:.4}),90);pile.castShadow=true;pile.frustumCulled=false;HQ.add(pile);
const TEA=grp(HQ);{TEA.position.set(-6.2,16.4,20.4);cyl(1.5,1.1,3.4,M('#b5481d',{s:.2,em:'#7a2408',ei:.4}),TEA,0,1.9,0,18);cyl(1.55,1.45,.5,C.white,TEA,0,3.5,0,18);cyl(2.4,2,.4,C.white,TEA,0,.2,0,20)}
const STEPS=[['5 + 3','8'],['× 2','16'],['− 6','10'],['÷ 5','2']];
function paper(n,hl=-1){PD.set(n+'|'+hl,(x,w,h)=>{x.fillStyle='#fff6e2';x.fillRect(0,0,w,h);x.strokeStyle='#e3cfa6';x.lineWidth=5;for(let i=0;i<5;i++){x.beginPath();x.moveTo(20,34+i*145);x.lineTo(w-20,34+i*145);x.stroke()}STEPS.forEach((s,i)=>{const y=106+i*145;if(i===hl){x.fillStyle='#ffd34d';x.beginPath();x.roundRect(16,y-64,w-32,128,24);x.fill()}x.beginPath();x.arc(66,y,34,0,7);x.fillStyle='#241c30';x.fill();txt(x,String(i+1),66,y+3,'900 44px Mont','#fff');txt(x,s[0],268,y+4,'900 92px Mont','#241c30');if(i<n){x.strokeStyle='#2f9a5a';x.lineWidth=16;x.lineCap='round';x.beginPath();x.moveTo(426,y);x.lineTo(446,y+22);x.lineTo(484,y-26);x.stroke()}})})}

// ================= THE BLOCKS =================
const stud=(p,w,d,y,m,r=1.7)=>{for(const a of[-1,1])for(const b of[-1,1])cyl(r,r,1.1,m,p,a*w*.25,y,b*d*.25,18)};
function block(p,w,h,d,col,trim,o={}){const g=grp(p),q=grp(g),bm=M(col,{s:.14,em:'#ff2406',ei:0}),tm=M(trim,{s:.16,em:'#ff2406'});bm.emissiveIntensity=tm.emissiveIntensity=0;rb(w,h,d,1.3,bm,q,0,h/2,0);rb(w+.7,1.7,d+.7,.5,tm,q,0,1.1,0);if(!o.nostud)stud(q,w,d,h+.45,tm,o.sr||w*.13);
 const sw=o.sw||w*.76,sh=o.sh||h*.62,D=dyn(512,Math.round(512*sh/sw)),sy=o.sy??h*.56;rb(sw+1.6,sh+1.6,.9,.4,C.blk,q,0,sy,d/2+.1);const f=me(new T.PlaneGeometry(sw,sh),scrM(D,1.05),q,0,sy,d/2+.62);f.castShadow=false;
 for(const a of[-1,1]){const b=cyl(.55,.55,.5,C.steel,q,a*w*.44,2.6,d/2+.3,6);b.rotation.x=Math.PI/2}
 return{g,q,D,w,h,d,heat(v){bm.emissiveIntensity=tm.emissiveIntensity=v},sq(v){q.scale.set(1+v*.5,1-v,1+v*.5)}}}
// what a screen can show: a sign, a face, dots
const SC={sign:(s,c='#fff')=>[s+c,(x,w,h)=>txt(x,s,w/2,h*.54,`900 ${Math.round(h*(s.length>3?.36:s.length>1?.5:.92))}px Mont`,c,w*.92)],
 happy:['happy',(x,w,h)=>{x.fillStyle='#7dffb0';x.strokeStyle='#7dffb0';x.lineWidth=h*.08;x.lineCap='round';for(const q of[-1,1]){x.beginPath();x.arc(w/2+q*w*.2,h*.42,h*.11,3.3,6.1);x.stroke()}x.beginPath();x.arc(w/2,h*.55,h*.2,.35,2.79);x.stroke()}],
 awake:k=>['aw'+k,(x,w,h)=>{x.fillStyle='#fff';for(const q of[-1,1]){x.beginPath();x.ellipse(w/2+q*w*.18,h*.45,h*.13,h*.19,0,0,7);x.fill()}x.fillStyle='#141a2b';for(const q of[-1,1]){x.beginPath();x.arc(w/2+q*w*.18+k*h*.05,h*.47,h*.08,0,7);x.fill()}x.strokeStyle='#fff';x.lineWidth=h*.05;x.beginPath();x.moveTo(w*.42,h*.78);x.lineTo(w*.58,h*.78);x.stroke()}],
 sleep:n=>['sl'+n,(x,w,h)=>{x.strokeStyle='#8fa4c9';x.lineWidth=h*.06;x.lineCap='round';for(const q of[-1,1]){x.beginPath();x.arc(w/2+q*w*.18,h*.5,h*.12,.4,2.74);x.stroke()}for(let i=0;i<=n;i++)txt(x,'z',w*(.66+.1*i),h*(.34-.1*i),`900 ${Math.round(h*(.16+.05*i))}px Mont`,'#8fd0ff')}],
 dots:n=>['dt'+n,(x,w,h)=>{x.fillStyle='#ffd34d';for(let i=0;i<3;i++){x.globalAlpha=i<=n?1:.25;x.beginPath();x.arc(w/2+(i-1)*w*.2,h*.5,h*.09,0,7);x.fill()}}],
 rew:n=>['rw'+n,(x,w,h)=>{x.fillStyle='#ffd34d';x.globalAlpha=n?1:.35;for(const k of[0,1]){x.beginPath();x.moveTo(w*(.2+.28*k),h*.5);x.lineTo(w*(.5+.28*k),h*.2);x.lineTo(w*(.5+.28*k),h*.8);x.fill()}}],
 bad:s=>['bad'+s,(x,w,h)=>{x.fillStyle='#5a1220';x.fillRect(0,0,w,h);txt(x,s,w/2,h*.36,`900 ${Math.round(h*.34)}px Mont`,'#fff');x.strokeStyle='#ff5a4a';x.lineWidth=h*.11;x.lineCap='round';const r=h*.13;x.beginPath();x.moveTo(w/2-r,h*.72-r);x.lineTo(w/2+r,h*.72+r);x.moveTo(w/2+r,h*.72-r);x.lineTo(w/2-r,h*.72+r);x.stroke()}]};
const show=(b,s)=>b.D.set(s[0],s[1]);
const MX=24,PY=2,AH=16,CH=12;
const PED=grp();PED.position.set(MX+4,0,0);{cyl(25,26,2,C.steel2,PED,0,1,0,48);const h9=hzT.clone();h9.wrapS=T.RepeatWrapping;h9.repeat.set(5,1);h9.needsUpdate=true;const o=me(new T.CylinderGeometry(26.2,26.2,1.4,48,1,true),M('#ffffff',{map:h9,amt:.4}),PED,0,.8,0)}
function alu(p,name=1){const b=block(p,18,AH,15,'#f0762a','#2b9c9a');if(name){const l=lab('ALU',7,2.4,'#f6c22f');l.position.set(0,2,8.15);b.q.add(l)}const fn=grp(b.q);fn.position.set(-11.4,0,0);rb(5,6,6,.6,C.teal,fn,1.2,4,0);lathe([[1.4,0],[1.6,2],[4.6,6],[4.9,6],[4.9,6.8],[4.2,6.8],[1.2,2.4]],C.yel,fn,-.4,6,0);b.fn=fn;return b}
function cu(p,name=1){const b=block(p,14,CH,13,'#2f78c9','#f6e6c0',{nostud:1});const tw=grp(b.q);tw.position.set(0,CH,0);cyl(2.6,3.2,2.4,C.cream,tw,0,1,0,20);const e=grp(tw);e.position.y=5.6;me(new T.SphereGeometry(4.2,30,22),eyeW,e).castShadow=true;const ir=me(new T.SphereGeometry(4.35,30,14,0,7,0,.52),M('#2b9c9a',{amt:.3,em:'#1a6a68',ei:.4}),e);ir.rotation.x=Math.PI/2;const pu=me(new T.SphereGeometry(4.5,24,10,0,7,0,.28),ink,e);pu.rotation.x=Math.PI/2;const gl=me(new T.SphereGeometry(.7,10,8),M('#ffffff',{em:'#ffffff',ei:1,amt:0}),e,-1.1,1.5,4.0);const lid=grp(e);me(new T.SphereGeometry(4.7,30,16,0,7,0,1.3),M('#f0762a',{s:.16}),lid);b.eye=e;b.lid=lid;b.look=(yaw,pit,open)=>{e.rotation.set(0,0,0);e.rotation.order='YXZ';e.rotation.set(pit,yaw,0);lid.rotation.x=lp(1.35,-.75,open)};b.look(0,0,1);return b}
const AL=alu(X2),CN=cu(X2);AL.g.position.set(MX,PY,0);CN.g.position.set(MX,PY+AH+.6,0);
const CA=block(X2,10,10,11,'#f6c22f','#c9551f',{sr:1.3}),PR=block(X2,10,9,11,'#8a62c9','#f6e6c0',{sr:1.2});
// the great page on the other roof
const RM=grp();RM.position.set(RMX,0,RMZ);const RPD=dyn(1000,1100);{const tm=M('#1f7d7b',{s:.05}),bm=M('#2b9c9a',{s:.04});rb(108,126,26,3,bm,RM,0,63,0);rb(111,8,29,1.5,tm,RM,0,4,0);for(let i=-1;i<2;i++)cyl(9,9,6,tm,RM,i*34,128,0,28);rb(98,108,2,1,C.wood2,RM,0,67,13);const f=me(new T.PlaneGeometry(93,102.3),M('#ffffff',{map:RPD.m,amt:.12}),RM,0,67,14.3);f.castShadow=false;const l=lab('RAM',26,6.6,'#f6c22f');l.position.set(0,7,15);RM.add(l)}
function page(key,L,hl,ex){RPD.set(key+'|'+hl,(x,w,h)=>{x.fillStyle='#fff6e2';x.fillRect(0,0,w,h);const n=L.length,R9=h/n;L.forEach((s,i)=>{const y=R9*(i+.5);if(i===hl){x.fillStyle='#ffd34d';x.beginPath();x.roundRect(20,y-R9*.44,w-40,R9*.88,36);x.fill()}x.strokeStyle='#e3cfa6';x.lineWidth=6;if(i){x.beginPath();x.moveTo(24,R9*i);x.lineTo(w-24,R9*i);x.stroke()}x.fillStyle='#241c30';x.beginPath();x.arc(110,y,Math.min(56,R9*.34),0,7);x.fill();txt(x,String(i+1),110,y+4,`900 ${Math.round(Math.min(74,R9*.42))}px Mont`,'#fff');txt(x,s,w*.52,y+6,`900 ${Math.round(Math.min(170,R9*.72))}px Mont`,'#241c30',w*.66)});ex&&ex(x,w,h,R9)})}
const P1=['5 + 3','× 2','− 6','÷ 5'],P2=['9 − 4','× 7','+ 1','÷ 6'],P3=['5 + 3','× 2','x > 10 ?','− 4','+ 1','× 9'];
// a tortoise with a number on its back
const TU=grp(),TUp={};{const sk=M('#8fb35a',{s:.3}),sh=M('#4a7a45',{s:.35,amt:1.4});const s=me(new T.SphereGeometry(4.6,28,16,0,7,0,1.6),sh,TU,0,2.4,0);s.scale.set(1,.95,1.2);const rim=me(new T.TorusGeometry(4.5,.7,8,30),C.yel,TU,0,2.6,0);rim.rotation.x=Math.PI/2;rim.scale.set(1,1.2,1);const hd=grp(TU);hd.position.set(0,3.6,6);const nk=me(new T.CapsuleGeometry(1.1,2.4,4,12),sk,hd,0,.3,.2);nk.rotation.x=1.1;me(new T.SphereGeometry(2,20,16),sk,hd,0,1.6,2.4);for(const q of[-1,1]){me(new T.SphereGeometry(.75,12,10),eyeW,hd,q*1.1,2.6,3.5);me(new T.SphereGeometry(.36,10,8),ink,hd,q*1.15,2.6,4.15)}TUp.hd=hd;TUp.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>{const l=grp(TU);l.position.set(a*3.8,2,b*3.4);me(new T.CapsuleGeometry(1.1,1.4,4,12),sk,l,0,-.6,0);return l});rb(5.4,1,5.4,.3,C.wood,TU,0,7.0,0)}
// lever
const LV=grp();LV.position.set(MX+17,2,13);{rb(7,4,6,.8,C.steel2,LV,0,2,0);rb(7.3,1.2,6.3,0,hzM,LV,0,1,0)}const LVa=grp(LV);LVa.position.set(0,3.6,0);cyl(.8,.8,12,C.steel,LVa,0,6,0);me(new T.SphereGeometry(2.3,20,16),C.red,LVa,0,12.6,0);
// blocks of the naive tower
const TW=[];{const S='+−×÷√%^π'.split(''),CO=['#f0762a','#2f78c9','#3fae6a','#d63f2f','#8a62c9','#f6c22f','#2b9c9a'];for(let i=0;i<20;i++){const b=block(X2,13,13,13,CO[i%7],i%7===5?'#c9551f':'#f6e6c0',{sr:1.6});show(b,SC.sign(S[i%8]));TW.push(b)}}
const FN=grp();lathe([[1.6,0],[1.8,1.6],[5.6,6.4],[6,6.4],[6,7.4],[5.2,7.4],[1.4,2]],C.yel,FN,0,0,0);
// webs
const webs=[];{const m=M('#ffffff',{side:T.DoubleSide,amt:0,em:'#ffffff',ei:.25});for(const[x,y,z,rz,s]of[[-9,16,7.7,0,1],[9,16,7.7,-Math.PI/2,.9],[-7,28.4,6.7,0,.75]]){const g=grp();g.position.set(MX+x,PY+y,z);g.rotation.z=rz;g.scale.setScalar(s);const pt=(k,r)=>V(Math.cos(-k*.39)*r,Math.sin(-k*.39)*r,0);const L=(a,b,w)=>{const o=me(limbG,m,g);limb(o,a,b,w);o.castShadow=false};for(let k=0;k<5;k++)L(V(0,0,0),pt(k,9),.11);for(let r=2;r<9;r+=2)for(let k=0;k<4;k++)L(pt(k,r),pt(k+1,r),.09);webs.push(g)}}
// the others
const CLG=[];const CPOS=[[-62,-36],[-62,-4],[-14,-36],[-38,-36],[-14,-66],[-62,-66],[-38,-66]];const VC=[C.org,C.blue,C.navy,C.green,C.org2,C.teal,C.gold],FZ=[C.red,C.navy,C.red,C.teal,C.red,C.org2,C.red];
CPOS.forEach(([x,z],i)=>{const g=grp();g.position.set(x+(x===-62?-4:0),0,z);g.scale.setScalar(.82);const d=desk(g,null),m=man(g,{vest:VC[i],fez:FZ[i]});CLG.push({g,d,m,i})});
// eight machines
const M8=[];for(let i=0;i<8;i++){const g=grp();const a=alu(g,0),c=cu(g,0);c.g.position.set(0,AH+.6,0);M8.push({g,a,c,x:i%2?47:15,z:26-Math.floor(i/2)*30})}
// the finished chip and a fingertip
const CP=grp();{rb(20,1.6,20,.4,M('#2f8f6b',{s:.3}),CP,0,.8,0);for(let i=-4;i<=4;i++)for(const q of[-1,1]){rb(1.2,.5,.9,.1,C.gold,CP,i*2,1.7,q*9.2);rb(.9,.5,1.2,.1,C.gold,CP,q*9.2,1.7,i*2)}}
const DIM=[],DIE=[...Array(8)].map((_,i)=>{const g=grp(CP);g.position.set((i%2-.5)*7,1.6,(1.5-(i>>1))*4.1);const m=M(i%2^(i>>1)%2?'#2f78c9':'#f0762a',{s:.3,em:i%2^(i>>1)%2?'#7fc4ff':'#ffb52e',ei:.3});DIM.push(m);rb(5.8,.9,3.3,.2,m,g,0,.45,0);return g});
const LD=grp(CP);{const m=M('#d9d5d6',{s:.2});rb(17,1.4,17,.4,m,LD,0,.7,0);rb(14.6,1,14.6,.4,m,LD,0,1.7,0);const t=cv(512,512,(x,w)=>{x.fillStyle='#e6e2e2';x.fillRect(0,0,w,w);x.strokeStyle='#a9a6b4';x.lineWidth=8;x.strokeRect(26,26,w-52,w-52);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#3b3a4c';x.font='900 190px Mont';x.fillText('CPU',w/2,236);x.fillStyle='#8d8b9a';x.font='900 46px Mont';x.fillText('CODE WITH D',w/2,360)});const f=me(new T.PlaneGeometry(13.6,13.6),M('#ffffff',{map:t,s:.1,amt:.3}),LD,0,2.25,0);f.rotation.x=-Math.PI/2}
skinM.emissiveIntensity=0;const HN=grp();{const g=grp(HN);const handG={};for(const k in HAND){const h=HAND[k],G=new T.BufferGeometry(),p=Float32Array.from(b64(h.p,Int16Array),v=>v/500);G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(b64(h.n,Int8Array),3,true));G.setAttribute('color',new T.BufferAttribute(b64(h.c,Uint8Array),3,true));G.setIndex(new T.BufferAttribute(b64(h.i,h.w?Uint32Array:Uint16Array),1));me(G,k==='skin'?skinM:nailM,g)}
 lathe([[6.1,0],[6.9,-.25],[7.35,.2],[7.45,3],[7.35,5.6],[7.0,6.2],[6.2,6.1]],C.white,g,7.3,48.6,-1.8,1.08,.9);lathe([[7.2,0],[8.0,-.2],[8.5,.5],[8.55,2.2],[8.2,2.8],[8.5,3.6],[8.9,9],[8.6,12],[9.2,17],[9.0,21],[9.8,30],[10.6,70]],C.teal,g,7.3,53.4,-1.8,1.06,.92)}
function finish(c,ext,sx=1){puffL.forEach((p,i)=>{pA.setXYZW(i,p[0],p[1],p[2],p[3]);pB.setXY(i,p[4],p[5])});pG.instanceCount=puffL.length;puffs.visible=puffL.length>0;pA.needsUpdate=pB.needsUpdate=true;
 AR.setDrawRange(0,aN);arcs.visible=aN>0;AR.attributes.position.needsUpdate=AR.attributes.col.needsUpdate=true;
 const g=c.g;sun.target.position.set(g[0]*.8,0,g[2]*.8);sun.position.copy(sun.target.position).add(V(95,150,85));SUNV.value.set(95,150,85).normalize();const sc=sun.shadow.camera;sc.left=sc.bottom=-ext;sc.right=sc.top=ext;sc.near=10;sc.far=700;sc.updateProjectionMatrix()}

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
const DUR=119.3333;window.DUR=DUR;
// the tape runs back: real a..b shows the story from s0 back to s1
const RW=[[26.15,27.45,26.15,14.0,1,24.3,.52],[49.72,51.15,49.72,43.9,1],[89.15,89.85,0,0,.45],[96.0,98.35,95.98,92.0,1,95.55,.4]];
const rwAt=t=>{for(const[a,b,s0,s1,k,mv,mu]of RW)if(t>=a&&t<b){const u=(t-a)/(b-a);return{s:!s0?t:mv?(u<mu?lp(s0,mv,u/mu):lp(mv,s1,Math.pow((u-mu)/(1-mu),1.25))):lp(s0,s1,io(u)),k:k*Math.min(cl((t-a)/.08),cl((b-t)/.08))}}return{s:t,k:0}};
const Z3=[0,0,0],HOME={p:[-31,35,60],g:[-37.5,25,6],f:46};
const K=[
 {t:-1,d:.01,...HOME,dp:Z3,dg:Z3},
 {t:.05,d:2.0,p:[-34,33,46],g:[-37.6,28,6],dp:Z3,dg:Z3,f:46},
 {t:2.1,d:.4,p:[-46,47,-7],g:[-50.5,16.6,15.5],dp:[-1,-6,1.5],dg:[0,0,-1],f:50},
 {t:4.86,d:.34,p:[-27,36,36],g:[-35.5,20.5,13],dp:[-3,-1,-4],dg:Z3,f:46},
 {t:6.1,d:.34,p:[-47,40,-4],g:[-51,16.6,14.5],dp:[0,-2,1],dg:Z3,f:50},
 {t:7.3,d:.36,p:[-40,36,46],g:[-37.5,28,4],dp:[2,0,-3],dg:Z3,f:46},
 {t:8.22,d:.34,p:[-10,33,60],g:[-33,24,8],dp:[-2,3,2],dg:[0,3,0],f:50},
 {t:9.2,d:.44,p:[42,30,72],g:[26,17,0],dp:[-8,-4,-10],dg:[0,2,0],f:50},
 {t:11.85,d:.4,p:[25,9,52],g:[26,20,0],dp:[4,0,-4],dg:Z3,f:54},
 {t:13.62,d:.4,p:[40,24,56],g:[24,13,0],dp:[-5,-2,-7],dg:Z3,f:50},
 {t:18.15,d:.4,p:[4,16,66],g:[23,20,0],dp:[4,-2,2],dg:[0,3,0],f:52},
 {t:20.5,d:.36,p:[46,12,70],g:[25,26,0],dp:[-3,-2,3],dg:[0,3,0],f:54},
 {t:22.55,d:.4,p:[50,5,92],g:[25,54,0],dp:[-4,0,14],dg:[0,62,0],f:62},
 {t:24.68,d:.36,p:[42,64,232],g:[-26,92,0],dp:[-6,4,14],dg:[-6,-14,0],f:54},
 {t:27.4,d:.4,p:[-36,37,56],g:[-38,27,6],dp:[-2,0,-7],dg:Z3,f:46},
 {t:29.3,d:.32,p:[-30,36,32],g:[-35,20,13],dp:[-1,0,-3],dg:Z3,f:40},
 {t:30.16,d:.32,p:[-47,40,-4],g:[-51,16.6,14.5],dp:[0,-1,0],dg:Z3,f:48},
 {t:31.0,d:.3,p:[-55,45,-6],g:[-43.5,17,13],dp:[1,0,0],dg:Z3,f:50},
 {t:32.1,d:.42,p:[40,24,60],g:[24,14,0],dp:[-6,-3,-6],dg:Z3,f:50},
 {t:35.0,d:.42,p:[32,22,82],g:[21,54,-200],dp:[-2,3,4],dg:[0,-2,0],f:52},
 {t:36.72,d:.36,p:[8,26,62],g:[23,24,0],dp:[4,4,2],dg:Z3,f:50},
 {t:39.0,d:.4,p:[34,36,96],g:[20,50,-160],dp:[-4,0,-10],dg:[0,-3,0],f:50},
 {t:41.4,d:.36,p:[12,24,60],g:[23,20,0],dp:[4,0,-4],dg:Z3,f:50},
 {t:43.12,d:.34,p:[56,18,48],g:[36,14,8],dp:[-3,0,-5],dg:Z3,f:48},
 {t:44.22,d:.36,p:[22,10,-66],g:[8,6,-98],dp:[-3,-2,2],dg:[0,0,4],f:46},
 {t:45.26,d:.36,p:[32,20,48],g:[22,13,0],dp:[-3,0,-3],dg:Z3,f:48},
 {t:46.95,d:.4,p:[62,74,54],g:[10,22,-124],dp:[-8,8,10],dg:Z3,f:54},
 {t:48.1,d:.36,p:[1,7,-52],g:[9,8,-84],dp:[1,0,8],dg:[0,0,8],f:50},
 {t:49.6,d:.3,p:[52,48,60],g:[12,14,-90],dp:[-2,2,2],dg:Z3,f:54},
 {t:51.15,d:.4,p:[-32,35,50],g:[-37.5,30.5,4],dp:[-3,0,-6],dg:Z3,f:46},
 {t:54.75,d:.34,p:[-40,40,44],g:[-37.5,37,3],dp:[2,-1,2],dg:Z3,f:46},
 {t:56.36,d:.42,p:[50,24,56],g:[31,13,0],dp:[-6,-2,-6],dg:Z3,f:50},
 {t:58.35,d:.34,p:[44,17,36],g:[37,10,2],dp:[-3,0,2],dg:Z3,f:50},
 {t:60.15,d:.36,p:[20,24,62],g:[26,16,0],dp:[3,0,-3],dg:Z3,f:50},
 {t:61.05,d:.4,p:[-36,37,54],g:[-39,26,7],dp:[-1,0,-4],dg:Z3,f:46},
 {t:63.35,d:.3,p:[-24,36,34],g:[-34,20,13],dp:[-1,0,-1],dg:Z3,f:42},
 {t:64.28,d:.32,p:[-42,36,48],g:[-37.5,28,6],dp:[2,0,-6],dg:Z3,f:46},
 {t:66.3,d:.34,p:[-30,34,58],g:[-38,27,6],dp:[-2,0,-3],dg:Z3,f:46},
 {t:68.15,d:.42,p:[30,30,66],g:[24,21,0],dp:[-4,0,-4],dg:Z3,f:50},
 {t:71.0,d:.34,p:[10,18,48],g:[21,14,0],dp:[2,0,-2],dg:Z3,f:50},
 {t:72.6,d:.34,p:[8,40,46],g:[20,30,2],dp:[2,0,-1],dg:Z3,f:50},
 {t:74.0,d:.4,p:[36,34,76],g:[23,21,0],dp:[-6,-4,4],dg:Z3,f:50},
 {t:76.85,d:.36,p:[4,42,44],g:[17,30,0],dp:[2,0,-3],dg:Z3,f:48},
 {t:78.05,d:.42,p:[20,62,4],g:[16,53,-235],dp:[-2,0,-6],dg:Z3,f:50},
 {t:83.15,d:.42,p:[30,18,44],g:[23,12,0],dp:[-2,0,-5],dg:Z3,f:48},
 {t:84.45,d:.36,p:[-8,42,62],g:[18,28,-8],dp:[2,2,2],dg:Z3,f:52},
 {t:86.05,d:.34,p:[50,28,54],g:[32,18,0],dp:[-5,0,-6],dg:Z3,f:50},
 {t:87.2,d:.34,p:[26,28,74],g:[23,20,0],dp:[-3,0,-2],dg:Z3,f:50},
 {t:88.2,d:.3,p:[20,17,46],g:[23,12,0],dp:[1,0,-3],dg:Z3,f:48},
 {t:89.1,d:.3,p:[4,38,66],g:[21,25,-4],dp:[4,-4,2],dg:Z3,f:50},
 {t:91.7,d:.4,p:[42,28,70],g:[27,20,0],dp:[-4,-2,-4],dg:Z3,f:50},
 {t:92.86,d:.2,p:[14,24,58],g:[25,19,0],dp:[2,0,-3],dg:Z3,f:50},
 {t:93.68,d:.2,p:[42,14,50],g:[27,19,0],dp:[-2,0,-4],dg:Z3,f:52},
 {t:94.58,d:.2,p:[22,20,44],g:[26,19,0],dp:[1,0,-4],dg:Z3,f:54},
 {t:95.66,d:.18,p:[34,34,104],g:[25,24,0],dp:[0,3,8],dg:Z3,f:54},
 {t:98.35,d:.42,p:[-34,36,54],g:[-38,28,6],dp:[-3,0,-6],dg:Z3,f:46},
 {t:102.0,d:.7,p:[2,70,96],g:[-34,8,-24],dp:[-4,2,4],dg:Z3,f:52},
 {t:103.5,d:.46,p:[40,86,104],g:[30,4,-18],dp:[-4,-2,-2],dg:Z3,f:52},
 {t:105.7,d:.5,p:[8,52,86],g:[30,14,-10],dp:[4,-2,-4],dg:Z3,f:52},
 {t:108.0,d:.6,p:[31,66,74],g:[31,6,-10],dp:[0,-6,-6],dg:Z3,f:50},
 {t:109.75,d:.9,p:[31,45,50],g:[31,31,17],dp:[1,0,-3],dg:Z3,f:42},
 {t:113.0,d:1.6,p:[24,43,45],g:[31,33,18],dp:[-3,1,2],dg:Z3,f:42},
 {t:117.4,d:1.3,...HOME,dp:Z3,dg:Z3},
];
const Q=(s,i)=>s.charCodeAt(i);
// ---- how far the line has moved
const PHK=[[70.6,0],[78.0,9.25],[86.95,9.25],[89.15,11.6],[89.85,9.25],[91.8,11.7],[92.88,13.7],[93.7,16.6],[94.6,22],[95.7,31]];
const phi=t=>{if(t<=PHK[0][0])return 0;for(let i=1;i<PHK.length;i++)if(t<PHK[i][0]){const[a,b]=PHK[i-1],[c,d]=PHK[i];return lp(b,d,(t-a)/(c-a))}return 31};
const RDP=[MX-12.2,PY+AH+13,3],FNP=[MX-11.8,PY+13,0],OUT=[MX+3,PY+4,9];
function tokAt(q){ // place on the line: waiting, being read, being done, delivered
 if(q<0){const u=-q;return{p:[RDP[0]-u*2.6,RDP[1]+u*5.6,RDP[2]-u*11],k:.62*cl((9-u)/2),r:0}}
 if(q<1)return{p:[RDP[0],RDP[1]+Math.sin(q*6.28)*.5,RDP[2]],k:.62,r:0};
 if(q<1.3){const e=(q-1)/.3;return{p:[lp(RDP[0],FNP[0],e),lp(RDP[1],FNP[1],e*e),lp(RDP[2],FNP[2],e)],k:.62*(1-.8*e*e),r:e*2}}
 if(q<2)return null;
 const e=(q-2);return{p:[OUT[0]+e*3,Math.max(PY+2.6,OUT[1]+Math.sin(Math.min(1,e*2)*3.14)*4-e*2),OUT[2]+e*22],k:.55*back(cl(e*6))*cl((1.5-e)*4),r:e*4}}
const OPS=['+','×','−','÷'];
// ---- one machine at work, seen from outside
function eyeTo(cn,x,y,z,open=1){const o=cn.eye.getWorldPosition(V(0,0,0)),d=V(x,y,z).sub(o);cn.look(Math.atan2(d.x,d.z),-Math.atan2(d.y,Math.hypot(d.x,d.z)),open)}
const T3=(m,x,y,z)=>V(x,y,z);
function manWork(m,dk,u,t,o={}){const hp=dk.beads(u);const L=o.row??0;const pap=V(-9.8,17.4,18.2-L*3.4);
 m.arm(0,o.r||hp.clone().add(V(0,0,-.3)));m.arm(1,o.l||pap,V(-1,-.5,-.2));
 m.face(o.eyes||'open',o.yaw??(.12+hp.x*.018),o.pit??.24,o.px??(hp.x*.03),o.py??-.35,o.bro??0,o.mth??0);m.b.position.y=o.by??Math.sin(t*2.4)*.08;m.fz.position.y=7.9+(o.fy||0);m.fz.rotation.z=o.fr||0;m.ts.rotation.y=.7+Math.sin(t*2)*.12+(o.tr||0);return hp}
const setPile=(n,t)=>{for(let i=0;i<90;i++){const k=cl((n-i)*.7),ok=i<n;put(pile,i,ok,16.2+(rnd(i,3)-.5)*1.3,16.6+i*.34+(1-k)*16,11.5+(rnd(i,4)-.5)*1.2,1,1,1,0,(rnd(i,5)-.5)*.35,0)}pile.instanceMatrix.needsUpdate=true};
const dust=(t,T0,x,y,z,r,n=26,k=1)=>{const u=t-T0;if(u<0||u>.9)return;for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i)*.2,e=1-Math.pow(1-u/.9,3);puff(x+Math.sin(a)*r*(.7+e*.6),y+1+e*3*rnd(i,2),z+Math.cos(a)*r*(.7+e*.6),k*(2.4+1.8*rnd(i,1))*(1-u/.9),-1,rnd(i,3))}};
const steam=(t,x,y,z,n,k,hot=-1,sp=20)=>{for(let i=0;i<n;i++){const u=(t*1.1+rnd(i,71))%1;puff(x+(rnd(i,72)-.5)*7+u*5,y+u*sp,z+(rnd(i,73)-.5)*6,k*(1+2.2*u)*(1-u*u),hot<0?-1:hot*(1-u*1.3),rnd(i,74))}};
const flash=(t,T0,p,r,k=.34)=>{if(between(t,T0,T0+k))star(V(...p),r*(1-(t-T0)/k*.8),Math.round(t*FPS),15)};
// blocks that arrive from above
const drop=(b,t,T0,x,y,z,H=70)=>{b.g.visible=t>T0-.42;b.g.position.set(x,y+(t<T0?land(t,T0,.42,H):0),z);b.g.rotation.set(0,0,0);b.sq(t>T0?.22*Math.exp(-(t-T0)*9)*Math.cos((t-T0)*26):0);dust(t,T0,x,Math.max(0,y-1),z,9)};
const HOT=(v)=>{for(const b of[AL,CN,CA,PR])b.heat(v)};
const BOOM=95.72;
function burst(b,t,i,x,y,z){const u=t-BOOM;b.g.visible=true;b.sq(0);if(u<=0){b.g.position.set(x,y,z);b.g.rotation.set(0,0,0);return}const a=i*1.7+.5,vx=Math.cos(a)*46+(i-1.5)*8,vz=24+Math.sin(a)*18,vy=78+14*i;b.g.position.set(x+vx*u,Math.max(2,y+vy*u-75*u*u),z+vz*u);b.g.rotation.set(u*(3+i),u*(2+i*.7),u*(4-i))}
let HANDP=V(0,0,0),HEADP=V(0,0,0);
function state(t0){
 const{s:t}=rwAt(t0),c=camAt(K,t0);puffL.length=0;aN=0;qbReset();let sh=0;const shk=(a,k,d=7)=>{if(t0>=a)sh+=k*Math.exp(-(t0-a)*d)};
 for(const[a,k]of[[33.1,1.1],[36.12,2.2],[37.2,.8],[57.42,.7],[86.42,.6],[95.72,4],[14.75,.6],[19.25,.6],[21.2,.6],[111.95,.3]])shk(a,k);
 if(between(t0,91.9,95.72))sh+=.9*Math.pow((t0-91.9)/3.8,2);if(between(t0,25.0,26.1))sh+=1.0;
 cam.position.set(c.p[0]+sh*Math.sin(t0*71)*.8,c.p[1]+sh*Math.sin(t0*83+1)*.8,c.p[2]);cam.fov=c.f;cam.updateProjectionMatrix();cam.lookAt(c.g[0]+sh*.4*Math.sin(t0*59),c.g[1],c.g[2]);cam.updateMatrixWorld();
 U.time.value=t0>112?t0-DUR:t0;
 cloth.forEach((g,i)=>{g.rotation.x=.22*Math.sin(t0*6.283*9/DUR*2+i*.9)+.08});
 // ---- who is on stage
 const A2=t0>=13.0&&t0<27.5,A3=t0>=32.0&&t0<98.42,OTH=between(t0,101.9,104.0),EI=between(t0,103.4,110.4);
 HQ.visible=true;PED.visible=!(t0>=103.4&&t0<112.6)||t0>=117.0;for(const g of CLG)g.g.visible=OTH;for(const m of M8)m.g.visible=false;CP.visible=false;HN.visible=false;TU.visible=false;LV.visible=between(t0,41.3,51.1);for(const w of webs)w.visible=false;FN.visible=false;for(const b of TW)b.g.visible=false;
 for(const b of[AL,CN,CA,PR])b.g.visible=false;RM.visible=t0>=35.5&&t0<117.3;HOT(0);
 // ================= the man
 const u0=t0*500/DUR;let done=0,hl=0,pileN=6,mw={};
 if(between(t0,2.1,7.3)){hl=t0<6.5?0:1;done=t0<6.25?0:1;mw={row:t0<6.5?0:lp(0,1,ss(6.5,6.8,t0)),yaw:t0<4.8||t0>6?-.35:.15,pit:.4,px:t0<4.8||t0>6?-.3:.1}}
 else if(between(t0,7.3,8.22)){done=1;hl=1;mw={eyes:'open',bro:.5,mth:.25,pit:.06,yaw:.05+.12*Math.sin(t0*9),py:-.1,px:0,by:Math.abs(Math.sin(t0*11))*.35}}
 else if(between(t0,8.22,9.6)){done=1;hl=1;pileN=lp(6,84,ss(8.4,9.35,t0));mw={eyes:'tired',bro:-.6,pit:.16,yaw:.2,by:-.3};const p=V(-38,36,8);}
 else if(between(t0,22.4,27.5)){const w=ss(24.7,25.1,t);mw={eyes:t>24.6?'wide':'open',yaw:lp(.1,.7,ss(22.6,23,t)),pit:lp(.2,-.45,ss(22.6,23,t)),bro:w,mth:w*1.4,r:w>.05?V(7,34+Math.sin(t*30)*1.5,8):null,l:w>.05?V(-7,34+Math.sin(t*30+1)*1.5,8):null,fy:w*(1.5+Math.sin(t*22)*.6)}}
 else if(between(t0,51.0,56.8)){const k=ss(51.7,52.1,t0),tap=Math.max(0,Math.sin(t0*14)),lf=ss(54.8,55.0,t0)-ss(55.6,55.72,t0);mw={r:k>.02?V(lp(8,5.8,k),lp(20,34.6,k),lp(14,2.2+tap*.9,k)):null,yaw:-.12,pit:-.06,px:-.25,py:.45,bro:.6,mth:.12,fy:lf*8,fr:lf*.25};done=2;hl=2}
 else if(between(t0,61.0,68.3)){done=2;hl=2;const rd=t0<64.25,sh2=t0>66.3;mw=sh2?{r:V(12,25.5+Math.sin(t0*5)*.4,11),l:V(-12,25.5+Math.sin(t0*5)*.4,11),yaw:.12*Math.sin(t0*3),pit:.02,bro:.9,mth:.2,py:0,px:0,by:.5*ss(66.35,66.6,t0)}:rd?{yaw:-.42,pit:.42,px:-.35,row:2,r:V(9,19.4,14.4)}:{eyes:'shut',yaw:.1,pit:.25,row:2}}
 else if(between(t0,98.3,101.9)){const st=t0<101.55?1:0;mw={eyes:'wide',bro:-.8,mth:st?.9:.5,yaw:st*.3*Math.sin(t0*17),pit:.12+st*.08*Math.sin(t0*23),by:st*.6*Math.abs(Math.sin(t0*19)),px:.3*Math.sin(t0*14),fy:st*(1.2+1.2*Math.abs(Math.sin(t0*12))),fr:.12*Math.sin(t0*15),tr:t0*9}}
 let ub=u0;if(between(t0,61.0,64.25))ub=Math.floor(61.6*500/DUR)+.05;if(between(t0,66.3,68.4))ub=279.05;if(between(t0,98.3,101.9))ub=u0+Math.min(t0,101.55)*16-1500>0?(Math.min(t0,101.55)-98)*22:0;if(between(t0,7.3,8.22))ub=u0*2.2;
 const hp=manWork(MN,DK,ub,t0,mw);HANDP=hp.clone().add(MP);HEADP=V(-38,34,1);paper(done,hl);setPile(pileN,t0);
 if(between(t0,98.9,102.6)){const k=ss(98.9,101.2,t0)*(1-.5*ss(101.7,102.6,t0));steam(t0,-38,42,0,14,1.4*k);if(between(t0,100.6,101.75)){for(let i=0;i<10;i++){const u=(t0*1.9+rnd(i,7))%1;puff(-38+(rnd(i,1)-.5)*7,43+u*8,(rnd(i,2)-.5)*5,1.7*(1-u)*ss(100.6,101.1,t0),1.05-u*.7,rnd(i,4))}}}
 // ================= the empty spot
 if(between(t0,9.0,13.7)){const y=17+Math.sin(t0*3)*1.2;qb('؟','p',MX+4,y,0,1.9*back(cl((t0-9.35)/.4)),t0*1.6);flash(t0,9.5,[MX+4,18,0],12)}
 // ================= one block per question
 if(A2){const Y=i=>PY+i*13.6;const TI=i=>i===0?14.75:i===1?19.25:i===2?21.2:22.95+(i-3)*.118;const F0=24.72;
  TW.forEach((b,i)=>{const T0=TI(i);if(t<T0-.42)return;b.g.visible=true;let x=MX+(i?(rnd(i,3)-.5)*1.6:0),y=Y(i),z=(i?(rnd(i,4)-.5)*1.6:0),rz=0,rx=0,ry=(i?(rnd(i,5)-.5)*.16:0);if(t<T0)y+=land(t,T0,.42,i>2?46:60);
   const up=cl((t-22.9)/1.9),wob=Math.sin(t*3.6)*.0028*up*i*i*.5;x-=wob;
   if(t>F0){const u=t-F0,th=Math.min(1.5,.10*u+.42*u*u+.12*u*u*u)*(i/19*.35+.75),y6=y+6.5,ch=Math.sin(th),k=i<1?0:1;const h=y6;x=MX-ch*h*k-k*u*u*i*1.1;y=(Math.cos(th)*h-6.5)-k*Math.max(0,u-.55)*34*rnd(i,8);z+=k*u*u*(rnd(i,6)-.35)*34;rz=k*(th*1.0+u*u*(rnd(i,7)-.3)*2.4);rx=k*u*u*(rnd(i,9)-.5)*3;if(x>-82&&y<1)y=1+Math.abs(Math.sin(u*9+i))*4}
   b.g.position.set(x,y,z);b.g.rotation.set(rx,ry,rz);b.sq(t>T0&&t<F0?.2*Math.exp(-(t-T0)*10)*Math.cos((t-T0)*28):0);if(i<3||i%3===0)dust(t,T0,x,y-1,z,8,14,.8)});
  show(TW[0],t>17.3&&t<18.3?SC.happy:SC.sign('+'));
  // 5 and 3 in, 8 out
  FN.visible=between(t,14.3,18.95);FN.position.set(MX,PY+13.4+(t<14.75?land(t,14.75,.42,60):0),0);FN.scale.setScalar(1-ss(18.7,18.95,t));
  for(const[ch,co,T0,dx]of[['5','o',16.1,-16],['3','b',16.5,16]]){const u=(t-T0)/.5;if(u>-1.2&&u<1){const e=cl(u);const p=arcP([MX+dx,30,8],[MX,PY+17,0],e,12);qb(ch,co,p.x,p.y,p.z,(u<0?back(cl((u+1.2)/.5)):1)*lp(.85,.45,e*e),e*3)}}
  if(between(t,17.36,18.6)){const e=cl((t-17.36)/.45);qb('8','g',MX+2,lp(PY+4,11,Math.sin(e*2.2))-(e>=1?0:0),lp(8,15,back(e)),.78*back(e),.3*Math.sin(t*4));flash(t,17.42,[MX,14,12],13)}}
 // ================= the machine
 if(A3){
  const cx=MX+15.8;
  if(t0<43.2||t0<51.2||1){
   drop(AL,t,33.12,MX,PY,0);if(t0>36.7)drop(CN,t,37.2,MX,PY+AH+.6,0);
   if(t0>56.3)drop(CA,t,57.42,cx,PY,1);if(t0>85.9)drop(PR,t,86.42,cx,PY+10.8,1);}
  // the page
  if(t0<38.98)page('A',P1,between(t,37.8,39)?0:-1);
  if(between(t0,35.5,117)){const T0=36.12,y=t<T0?land(t,T0,.62,330):Math.abs(Math.sin((t-T0)*14))*Math.exp(-(t-T0)*7)*4;RM.position.y=y;if(between(t,T0,T0+1)){for(let i=0;i<26;i++){const u=(t-T0),a=i/26*6.283,e=1-Math.pow(1-cl(u),3);puff(RMX+Math.sin(a)*66*(.8+e*.4),4+e*14*rnd(i,1),RMZ+20+Math.cos(a)*24*(.8+e*.5),(9+7*rnd(i,2))*(1-u),-1,rnd(i,3))}}}
  if(between(t0,38.98,43.1)){const f=Math.floor((t-40.36)/.09),P=t<40.36?P1:t<40.95?[...'0123'].map((q,i)=>OPS[(f+i)%4]+' '+(f*7+i*3)%10+' '+OPS[(f*3+i)%4]):P2;page(t<40.36?'A':t<40.95?'f'+f:'B',P,t>41.0?0:-1);if(between(t,40.36,40.95))RM.scale.y=1;}
  if(between(t0,43.1,76.9))page('B',P2,Math.floor(Math.max(0,phi(t)))%4);
  const o=t0; // ---- faces and eyes by scene
  if(o<36.72){const k=t<33.55?-1:Math.floor((t-33.55)/.36);show(AL,k<0?SC.dots(2):SC.sign(OPS[k%4],['#fff','#ffd34d','#8fd0ff','#7dffb0'][k%4]));if(k>=0&&t<35)AL.sq(.10*Math.exp(-((t-33.55)%.36)*14))}
  else if(o<43.15){const rd=t<38.2,ph=t>41.45?Math.floor((t-41.45)/.5):-1;show(AL,t<38.3?SC.awake(0):t<39.1?SC.sign('+'):ph>=0?(ph%2?SC.happy:SC.sign(OPS[(ph>>1)+2&3])):SC.dots(Math.floor(t*4)%3));show(CN,t<37.7?SC.awake(0):t<38.3?SC.sign('5 + 3','#ffd34d'):t<39.1?SC.sign('+','#ffd34d'):t<41.0?SC.dots(Math.floor(t*4)%3):ph>=0?SC.sign(P2[(ph>>1)%4],'#ffd34d'):SC.sign('9 − 4','#ffd34d'));
   if(t<37.75)CN.look(.2*Math.sin(t*5),0,1);else if(t<38.2)eyeTo(CN,RMX,70,-235);else if(t<39)CN.look(-.2,.6,1);else if(t<41.4)eyeTo(CN,RMX,70,-235);else CN.look(.25*Math.sin(t*4),-.05,1);
   if(between(t,38.28,38.75)){const e=(t-38.28)/.4;qb('+','y',MX-12,lp(PY+AH+8,PY+13,cl(e)**2),3,.6*back(cl((t-38.28)/.12))*(1-.6*cl(e)),0)}if(t>38.3&&t<39)AL.sq(.14*Math.exp(-(t-38.62)*(t>38.62?9:0)))*(t>38.62);
   if(between(t,41.5,43)){const q=(t-41.5)%.5;if(q<.45)qb(String([5,35,36][Math.floor((t-41.5)/.5)%3]),'g',MX+3+q*4,PY+5+Math.sin(q*7)*4,9+q*18,.5*back(cl(q*7)))}}
  else if(o<51.2){ // slow
   LVa.rotation.z=lp(.75,-.75,io(cl((t-43.36)/.25)));flash(t,43.62,[MX+14,17,14],10);
   const sl=t>47;show(AL,t<43.6?SC.awake(1):t<45.6?SC.dots(Math.floor(t*4)%3):t<45.95?SC.sign('9 − 4'):t<46.95?SC.sign('= 5','#7dffb0'):SC.sleep(Math.floor(t*2)%3));show(CN,t<47?SC.dots(Math.floor(t*3)%3):SC.sleep(Math.floor(t*2+1)%3));if(t<47)eyeTo(CN,TRX,6,-90);else CN.look(.2,.25,.25+.12*Math.sin(t*2));
   for(let i=0;i<3;i++){webs[i].visible=t>47.2+i*.25;webs[i].scale.setScalar([1,.9,.75][i]*ss(47.2+i*.25,48+i*.25,t))}
   if(between(t,45.62,46.95)){const e=(t-45.95);if(e>0){qb('5','g',MX+3,PY+3.5+Math.sin(cl(e*3)*2.6)*5,9+cl(e*3)*5,.62*back(cl(e*5)),.2);flash(t,45.97,[MX,12,10],11)}}
   TU.visible=true;const z=t<47?lp(-104,-97,(t-43.9)/3.1):lp(-97,-88,(t-47)/2.72);TU.position.set(TRX,1.55+Math.abs(Math.sin(t*5))*.15,z);TU.rotation.z=.05*Math.sin(t*5);TUp.hd.rotation.y=.25*Math.sin(t*2.2);TUp.legs.forEach((l,i)=>{l.rotation.x=.55*Math.sin(t*7+(i===0||i===3?0:3.14))});qb('7','o',TRX,1.55+12,z,.92,.06*Math.sin(t*5),.05*Math.sin(t*5))}
  else if(o<61.1){ // a small store
   const n=t<58.4?0:Math.min(4,1+Math.floor((t-58.4)/.32));CA.D.set('c'+n+(t>60.2?Math.floor(t*9)%4:''),(x,w,h)=>{[7,4,9,6].forEach((v,i)=>{const X=(i%2)*w/2+10,Y=(i>>1)*h/2+10;x.fillStyle=i<n?(t>60.2&&Math.floor(t*9)%4===i?'#fff':'#ffd34d'):'#26304e';x.beginPath();x.roundRect(X,Y,w/2-20,h/2-20,18);x.fill();if(i<n)txt(x,String(v),X+w/4-10,Y+h/4-6,`900 ${Math.round(h*.36)}px Mont`,'#241c30')})});
   for(let i=0;i<4;i++){const T0=58.42+i*.32,e=(t-T0+.4)/.4;if(e>0&&e<1){const p=arcP([MX+30,34,20],[cx,PY+11,1],e,10);qb(String([7,4,9,6][i]),'oybt'[i],p.x,p.y,p.z,.7*(1-.4*e),e*3)}}
   show(AL,t<60.2?SC.awake(t>57?1:0):Math.floor(t*6)%2?SC.happy:SC.sign(OPS[Math.floor(t*3)%4]));show(CN,SC.awake(1));CN.look(.7,.35,1);
   if(t>60.1)for(let i=0;i<8;i++){const T0=60.1+i*.15,e=(t-T0)/.3;if(e>0&&e<1){const p=arcP([cx,PY+12,2],[FNP[0],FNP[1]+1,1],e,22);qb(String([7,4,9,6][i%4]),'oybt'[i%4],p.x,p.y,p.z,.55,e*4)}const e2=(t-T0-.3)/.7;if(e2>0&&e2<1)qb(String([5,8,3,2][i%4]),'g',OUT[0]+e2*3,PY+3+Math.abs(Math.sin(e2*6))*5*(1-e2),OUT[2]+e2*24,.55*cl(e2*9)*cl((1-e2)*6),e2*5)}}
  else{ // the line
   CA.D.set('cf',(x,w,h)=>{[7,4,9,6].forEach((v,i)=>{const X=(i%2)*w/2+10,Y=(i>>1)*h/2+10;x.fillStyle='#ffd34d';x.beginPath();x.roundRect(X,Y,w/2-20,h/2-20,18);x.fill();txt(x,String(v),X+w/4-10,Y+h/4-6,`900 ${Math.round(h*.36)}px Mont`,'#241c30')})});
   const ser=t0<70.95;const f=ser?Math.max(0,(t-68.2)/.62):phi(t);const kq=9,hold=between(t,78.0,86.95),gst=t>86.95&&t<89.85;
   if(t<BOOM&&t0>68)for(let k=0;k<40;k++){const q=ser?f-k*2:f-k;if(q>3.5||q<(ser?-6:-6))continue;const a=tokAt(q);if(!a||(t>82.9&&hold&&q>=2)||(gst&&q>=2))continue;const Qk=!ser&&k===kq;let lb=Qk?'؟':String((k%9)+1),co=Qk?'p':'oybt'[k%4];if(!ser&&k>kq)co=gst?'w':t>89.85?'g':co;qb(lb,co,a.p[0],a.p[1]+(hold&&q<0?Math.sin(t*5+k)*.5:0),a.p[2],a.k*(Qk?1.15:1),a.r+(hold?0:.2*Math.sin(t*3+k)))}
   const fr=f-Math.floor(f),inR=ser?Math.floor(f)%2===0:true,inA=ser?!inR:f>1;
   if(t<68.15){show(AL,SC.awake(0));show(CN,SC.awake(0))}
   else if(ser){show(AL,inA?SC.sign(OPS[Math.floor(f/2)%4]):SC.sleep(Math.floor(t*4)%3));show(CN,inR?SC.awake(-1):SC.sleep(Math.floor(t*4)%3));if(inR)eyeTo(CN,...RDP);else CN.look(0,.3,0);AL.sq(inA?.05*Math.sin(fr*12):0)}
   else if(t<83.1||t>89.86){const op=OPS[Math.floor(f)%4],hot=t>92.8;show(AL,hot&&t>94.4?SC.sign('!!!','#ff5a4a'):fr>.75&&!hold?SC.happy:hold?SC.sign('x','#ffd34d'):SC.sign(op));show(CN,hold||between(t,76.95,86.9)?SC.sign('?','#c9a6ff'):hot&&t>94.4?SC.sign('!!!','#ff5a4a'):SC.awake(-1));if(hold)CN.look(-1.1+.2*Math.sin(t*4),.05,1);else eyeTo(CN,...RDP);if(!hold)AL.sq(.07*Math.exp(-((fr+.7)%1)*7))}
   else if(t<86.95){show(AL,SC.dots(Math.floor(t*4)%3));show(CN,SC.sign('?','#c9a6ff'));CN.look(t>84.5?.5*Math.sin(t*3):.0,.35,1)}
   else if(t<88.35){show(AL,SC.dots(Math.floor(t*6)%3));show(CN,SC.awake(-1));eyeTo(CN,...RDP)}
   else if(t0<89.15){show(AL,SC.bad('x = 16'));show(CN,SC.awake(0));CN.look(0,.5,1);AL.sq(.12*Math.exp(-(t-88.36)*8)*Math.cos((t-88.36)*30))}
   else{show(AL,SC.rew(Math.floor(t0*9)%2));show(CN,SC.rew(Math.floor(t0*9)%2));CN.look(-1,0,1)}
   // the page with the question
   if(between(t0,76.9,117)){const y=t<77.7?-1:2;const br=t<80.45?0:t<81.3||t>89.85?1:2;page('C'+br,P3,between(t,77.2,92)?2:Math.floor(f)%6,(x,w,h,R9)=>{x.lineWidth=22;x.lineCap='round';x.lineJoin='round';const ar=(y1,y2,X,col)=>{x.strokeStyle=x.fillStyle=col;x.beginPath();x.moveTo(X-90,y1);x.bezierCurveTo(X+40,y1,X+40,y2,X-90,y2);x.stroke();x.beginPath();x.moveTo(X-150,y2);x.lineTo(X-86,y2-42);x.lineTo(X-86,y2+42);x.fill()};if(br===1)ar(R9*2.55,R9*5.5,930,'#2f9a5a');if(br===2)ar(R9*2.62,R9*3.5,930,'#d63f2f')})}
   // the guesser
   if(t0>85.9){const n=t<86.55?0:Math.min(5,1+Math.floor((t-86.55)/.09));PR.D.set('p'+n+(t>88.35&&t<89.9?'x':''),(x,w,h)=>{const bad=t>88.35&&t<89.9;for(let i=0;i<5;i++){x.fillStyle=i<n?(bad&&i===4?'#ff5a4a':'#7dffb0'):'#26304e';x.beginPath();x.arc(w*(.14+.18*i),h*.26,h*.10,0,7);x.fill()}if(n>4)txt(x,bad?'✗':'↷',w/2,h*.68,`900 ${Math.round(h*.5)}px Mont`,bad?'#ff5a4a':'#ffd34d')});PR.g.visible&&flash(t,86.42,[cx,PY+16,8],10)}
   // too fast
   if(t>91.7&&t0>91.6){const h=ss(92.6,95.6,t);HOT(h*1.15);if(t<BOOM){steam(t,MX,PY+34,0,Math.round(18*h),2.0*h,-1,30);if(t>94)steam(t,MX+6,PY+22,6,10,1.6*(t-94)/1.7,1.0,12)}
    if(t>=BOOM){[[AL,MX,PY,0],[CN,MX,PY+AH+.6,0],[CA,cx,PY,1],[PR,cx,PY+10.8,1]].forEach((q,i)=>burst(q[0],t,i,q[1],q[2],q[3]));flash(t,BOOM,[MX+4,20,4],60,.4);const u=t-BOOM;for(let i=0;i<60;i++){const a=rnd(i,1)*6.283,b=rnd(i,2)*1.4,r=(26+30*rnd(i,3))*(1-Math.pow(1-cl(u/.9),3));puff(MX+4+Math.cos(a)*Math.cos(b)*r,14+Math.sin(b)*r*1.2,Math.sin(a)*Math.cos(b)*r,(4+6*rnd(i,4))*back(cl(u/.12))*(1-.35*cl(u/1.2)),1.1-u*2.2-rnd(i,5)*.3,rnd(i,6))}}}
  }
  // the tape has cleared the table by the time it stops
 }
 // ================= the others come
 if(OTH)CLG.forEach((q,i)=>{manWork(q.m,q.d,t0*5+i*13.3,t0+i,{pit:.22,bro:.2});const T0=102.25+i*.13;q.g.scale.setScalar(.82*back(cl((t0-T0+.2)/.3)));dust(t0,T0,q.g.position.x,0,q.g.position.z+12,14,12)});
 // ================= eight of them
 if(EI){M8.forEach((m,i)=>{const T0=104.0+i*.13;if(t0<T0-.42)return;m.g.visible=t0<109.36+i*.09;const y=t0<T0?land(t0,T0,.42,80):0,e=ss(108.15+i*.09,109.35+i*.09,t0),k=lp(1,.34,e);m.g.position.set(lp(m.x,31+(i%2-.5)*16,e),y+Math.sin(e*3.14)*16+e*4,lp(m.z,-10+(1.5-(i>>1))*9.4,e));m.g.scale.setScalar(k);m.g.rotation.y=e*6.283;dust(t0,T0,m.x,0,m.z,11,16);const f=Math.floor(t0*3.4+i*1.7);show(m.a,t0<105.6?SC.happy:SC.sign(OPS[f&3],['#fff','#ffd34d','#8fd0ff','#7dffb0'][(f+i)&3]));show(m.c,SC.awake(0));m.c.look(.3*Math.sin(t0*3+i),-.1,1);if(t0>105.6&&t0<108.2){for(let j=0;j<3;j++){const q=(t0-105.6)*1.5+i*.17-j*.42;const v=((q%1.26)+1.26)%1.26;if(q>0&&v<1){const p=arcP([31,96,-60],[m.x-11.8,14,m.z],v,14);qb(String((i*3+j*2+Math.floor(q/1.26))%9+1),'oybtr'[(i+j)%5],p.x,p.y,p.z,.62*(1-.5*v*v),v*5)}}m.a.sq(.06*Math.sin(t0*21+i))}})}
 if(between(t0,108.2,118.75)){const ap=back(cl((t0-108.3)/.3)),e=ss(109.7,110.75,t0);CP.visible=true;const F=[31,32.5,18];CP.position.set(31,lp(.4,F[1],e)+Math.sin(e*3.14)*5,lp(-10,F[2],e));CP.scale.setScalar(Math.max(.01,ap*lp(2.3,.40,e)));CP.rotation.set(lp(0,.62,e),lp(0,.18*Math.sin((t0-111)*1.1),e),0);DIE.forEach((d,i)=>{d.visible=t0>109.3+i*.09;d.scale.setScalar(Math.max(.01,back(cl((t0-109.3-i*.09)/.2))));DIM[i].emissiveIntensity=.25+.75*(Math.floor(t0*5+i*1.7)%2)});LD.visible=t0>111.45;LD.position.y=1.5+(t0<111.95?land(t0,111.95,.4,26):0);flash(t0,111.97,[31,34,20],9,.4);if(between(t0,109.2,109.75))flash(t0,109.3,[31,8,-10],30,.4);
  const r=1-ss(110.2,110.8,t0);HN.visible=r<.99;const dir=V(.05,-1,-.10).normalize(),zz=V(0,.1,1).addScaledVector(dir,-V(0,.1,1).dot(dir)).normalize(),xx=dir.clone().cross(zz);HN.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx,dir,zz));HN.position.set(F[0],F[1]-.4,F[2]-1.6).addScaledVector(dir,3.4+r*60)}
 if(t0>=98.42||t0<35)page('D',P3,2);
 qbDone();finish(c,t0>=22.4&&t0<27.4?230:between(t0,35,37)||between(t0,39,41.4)||between(t0,46.9,48.2)||between(t0,49.5,51.2)?230:between(t0,78,83.2)?240:between(t0,101.9,109)?130:80);
}
// ================= ON SCREEN =================
function ring(t,a,b,p,rad){const k=back(cl((t-a)/.2))*cl((b-t)/.1);if(k<=0)return;const[X,Y]=proj(p.x,p.y,p.z);x.save();x.lineWidth=20;x.strokeStyle='#17131f';x.beginPath();x.arc(X,Y,rad*k,0,7);x.stroke();x.lineWidth=11;x.strokeStyle='#ffd53e';x.stroke();x.restore()}
function think(t,a,b,s){const k=back(cl((t-a)/.25))*cl((b-t)/.12);if(k<=0)return;const[hx,hy]=proj(HEADP.x+3,HEADP.y+8,HEADP.z);const X=Math.min(820,hx+260),Y=Math.max(330,hy-190);x.save();x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=10;for(const[u,r]of[[.12,16],[.32,26]]){x.beginPath();x.arc(lp(hx,X,u),lp(hy,Y,u),r*k,0,7);x.fill();x.stroke()}x.translate(X,Y);x.scale(k,k);const C9=[[-90,10,78],[0,-46,96],[92,8,80],[40,52,78],[-40,54,78]];for(const q of C9){x.beginPath();x.arc(q[0],q[1],q[2],0,7);x.stroke()}for(const q of C9){x.beginPath();x.arc(q[0],q[1],q[2]-3,0,7);x.fill()}x.font='900 170px Mont';x.fillStyle='#d9541f';x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillText(s,0,12);x.restore()}
function zz9(t,a,b,p,s=1){if(t<a||t>b)return;const[X,Y]=proj(p.x,p.y,p.z);for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;x.save();x.globalAlpha=Math.sin(Math.PI*u)*cl((t-a)*5);x.font=`900 ${Math.round((60+60*u)*s)}px Mont`;x.lineWidth=14;x.strokeStyle='#17131f';x.textAlign='center';x.strokeText('z',X+60*u+20,Y-190*u-30);x.fillStyle='#8fd0ff';x.fillText('z',X+60*u+20,Y-190*u-30);x.restore()}}
function arrow(t,a,b,P9,Q9){const e=ss(a,a+.35,t)*1,k=cl((b-t)/.1);if(t<a||k<=0)return;const A=proj(P9.x,P9.y,P9.z),B=proj(Q9.x,Q9.y,Q9.z),mx=(A[0]+B[0])/2,my=Math.min(A[1],B[1])-190;x.save();x.globalAlpha=k;x.lineCap='round';for(const[w,c]of[[30,'#17131f'],[17,'#ffd53e']]){x.lineWidth=w;x.strokeStyle=x.fillStyle=c;x.beginPath();let q=null;for(let i=0;i<=24;i++){const u=i/24*e*.94,X=(1-u)*(1-u)*A[0]+2*u*(1-u)*mx+u*u*B[0],Y=(1-u)*(1-u)*A[1]+2*u*(1-u)*my+u*u*B[1];i?x.lineTo(X,Y):x.moveTo(X,Y);if(i===22)q=[X,Y];if(i===24&&q){x.stroke();const g=Math.atan2(Y-q[1],X-q[0]);x.save();x.translate(X,Y);x.rotate(g);x.beginPath();const s=w>20?52:40;x.moveTo(s*.8,0);x.lineTo(-s*.4,-s*.7);x.lineTo(-s*.4,s*.7);x.fill();x.restore()}}}x.restore()}
function word1613(t,a,b){const k=back(cl((t-a)/.25))*cl((b-t)/.15);if(k<=0)return;x.save();x.translate(W/2,330);x.scale(k,k);x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect(-452,-138,908,300,40);x.fill();x.fillStyle='#fff6e2';x.strokeStyle='#17131f';x.lineWidth=10;x.beginPath();x.roundRect(-460,-150,920,300,40);x.fill();x.stroke();x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillStyle='#17131f';x.font='900 136px Mont';x.fillText('COMPUTER',0,-52,850);x.fillStyle='#d63f2f';x.font='900 92px Mont';if(t>117.35){const q=back(cl((t-117.35)/.2));x.save();x.translate(0,72);x.scale(q,q);x.fillText('1613',-90,0);x.font='92px Bukra';x.fillText('= ؟',150,2);x.restore()}x.restore()}
function hud(t){
 if(between(t,11.9,13.6)){const k=back(cl((t-11.9)/.2))*cl((13.6-t)/.1),n=Math.pow(10,9*ss(11.95,12.85,t));num('×'+fmt(n),300,Math.max(1,(n>1e8?118:132)*k))}
 name9(t,33.55,35.0,'ALU',120);name9(t,36.2,37.0,'RAM',120);name9(t,37.35,39.0,'Control Unit',92);name9(t,57.5,60.1,'Cache',110);name9(t,73.0,76.8,'Pipelining',104);name9(t,78.5,83.1,'if (x > 10)',100);name9(t,86.45,88.3,'Branch Predictor',84);name9(t,91.95,93.08,'Clock',110);name9(t,104.6,107.9,'Multi-Core',104);name9(t,113.68,115.9,'CPU',140);
 if(between(t,23.0,25.3))num(String(Math.min(20,3+Math.max(0,Math.floor((t-22.95)/.118)+1))),300,190*(1+.08*Math.sin(t*50)));
 ring(t,29.4,30.12,HANDP,190);ring(t,30.3,30.98,V(-52.5,17,14.2),265);
 arrow(t,31.08,32.15,V(-51,18,18),HANDP);
 if(between(t,47.3,48.1))num('×300',300,190*back(cl((t-47.3)/.2)),'#ff5a4a');
 think(t,53.2,54.95,'7');if(between(t,54.95,55.65)){const e=(t-54.95)/.6;}
 zz9(t,63.4,64.25,V(-29,21,14.4),1.2);zz9(t,65.1,66.2,V(-36,36,6),1.1);
 if(between(t,68.4,70.95)){const f=(t-68.2)/.62,r=Math.floor(f)%2===0;zz9(t,68.4,70.95,r?V(MX+6,PY+12,8):V(MX+5,PY+AH+14,7),1.1)}
 if(between(t,75.2,76.8))num('2 / 2',1560,140*(1+.08*Math.exp(-((t-75.2)%.8)*8)),'#7dffb0');
 if(between(t,84.55,86.05)){const k=back(cl((t-84.55)/.2))*cl((86.05-t)/.1);if(k>0)num('؟',330,300*k)}
 cross(t,86.12,86.7,W/2,330,250);
 if(between(t,92.0,95.7)){const g=t<92.88?lp(1,1.6,ss(92,92.8,t)):t<93.69?lp(1.6,2.8,ss(92.88,93.1,t)):t<94.6?lp(2.8,4.4,ss(93.69,93.9,t)):lp(4.4,6.2,ss(94.6,95.6,t));num(g.toFixed(1)+' GHz',t<93.1?1570:250,140*(1+.05*Math.sin(t*40)*ss(92.8,95,t)),g>4?'#ff5a4a':g>2.4?'#ff9d2e':YL)}
 if(between(t,102.6,103.5)){}
 if(between(t,104.0,105.7))num('×'+Math.min(8,Math.max(1,Math.floor((t-104.0)/.13)+1)),1570,170,YL);
 word1613(t,116.08,119.1);
}
window.frame=function(f){const T9=f/FPS;state(T9);const rew=rwAt(T9).k;fin.uniforms.uRew.value=rew;fin.uniforms.uF.value=f;fin.uniforms.uFog.value=.8;
 r.setRenderTarget(RT);r.clear();r.render(scene,cam);pass(bright,b1);blur.uniforms.a.value=b1.texture;blur.uniforms.d.value.set(1.3/270,0);pass(blur,b2);blur.uniforms.a.value=b2.texture;blur.uniforms.d.value.set(0,1.3/480);pass(blur,b1);pass(fin,null);
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(r.domElement,0,0);
 hud(T9);
 if(rew>0){x.save();x.globalAlpha=(rew>.5?1:rew*2)*(Math.floor(f/5)%3===2?.55:1);x.fillStyle='#fff';x.shadowColor='#0008';x.shadowBlur=14;for(const k of[0,1]){x.beginPath();x.moveTo(90+k*92,330);x.lineTo(182+k*92,274);x.lineTo(182+k*92,386);x.fill()}x.restore()}
 const i=words.findLastIndex(w=>w[0]<=T9+.02);if(i>=0){const w=words[i],end=(words[i+1]?.[0])??w[0]+w[1]+.3;if(T9<Math.min(end,w[0]+w[1]+.5)){const n=Math.round((T9-w[0])*FPS),k=[.72,1.05,1.12,1.07,1.02][Math.max(0,n)]??1;x.save();x.translate(W/2,H*.717);x.scale(k,k);x.font='104px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.45)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeStyle='#17131f';x.lineWidth=22;x.strokeText(w[2],0,0);x.shadowColor='transparent';x.fillStyle='#fff';x.fillText(w[2],0,0);x.restore()}}
 x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore();
};
window.ready=true;
