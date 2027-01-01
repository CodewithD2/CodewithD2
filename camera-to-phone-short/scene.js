import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import {NOISE} from './glsl.js';
import {HAND} from './hand.js';
const W=1080,H=1920,FPS=30;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,rnd=(i,s=0)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
const words=await (await fetch('vo.json')).json();
await Promise.all(['80px Bukra','900 80px Mont','700 80px Mont'].map(f=>document.fonts.load(f,'سA')));
const SUNV={value:new T.Vector3()};const V=(x,y,z)=>new T.Vector3(x,y,z);
function camAt(KK,t,i=null){if(i===null){i=0;while(i<KK.length-1&&KK[i+1].t<=t)i++}const k=KK[i],q=Math.max(0,t-k.t),n=(KK[i+1]?.t??k.t+1.6)-k.t,u=q/Math.min(n,2.2);
 let p=k.p.map((v,j)=>v+k.dp[j]*u),g=k.g.map((v,j)=>v+k.dg[j]*u),f=k.f;if(i>0&&q<k.d){const b=camAt(KK,t,i-1),e=io(q/k.d);const arc=Math.sin(e*Math.PI)*4;p=p.map((v,j)=>lp(b.p[j],v,e)+(j===1?arc:0));g=g.map((v,j)=>lp(b.g[j],v,e));f=lp(b.f,f,e)+Math.sin(e*Math.PI)*5}return{p,g,f}}
const dm=new T.Object3D(),hide=new T.Matrix4().makeScale(0,0,0);
const me=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rb=(w,h,d,e,m,p,x=0,y=0,z=0)=>me(e?new RoundedBoxGeometry(w,h,d,3,e):new T.BoxGeometry(w,h,d),m,p,x,y,z);
const cyl=(a,b,h,m,p,x=0,y=0,z=0,n=32)=>me(new T.CylinderGeometry(a,b,h,n),m,p,x,y,z);
const between=(t,a,b)=>t>=a&&t<b;
const back=x=>{x=cl(x);return 1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const land=(t,T0,d,H)=>t<T0-d?H:t<T0?H*(1-Math.pow((t-T0+d)/d,2)):Math.abs(Math.sin((t-T0)*16))*Math.exp(-(t-T0)*9)*1.6;
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lp(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k[k.length-1][1]};
const put=(im,i,ok,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{if(ok){dm.position.set(x,y,z);dm.scale.set(sx,sy,sz);dm.rotation.set(rx,ry,rz);dm.updateMatrix()}im.setMatrixAt(i,ok?dm.matrix:hide)};
const lathe=(pts,m,p,x,y,z,sx=1,sz=1)=>{const o=me(new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])),48),m,p,x,y,z);o.scale.set(sx,1,sz);return o};
const YL='#ffd53e',BL='#8fd0ff';
function num(s,y,size,col=YL,X=W/2){x.save();x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.2;x.strokeStyle='#17131f';x.strokeText(s,X,y);x.fillStyle=col;x.fillText(s,X,y);x.restore()}
function cross(t,a,b,X,Y,s){const k=back(cl((t-a)/.18))*cl((b-t)/.1);if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.lineCap='round';for(const[c,w]of[['#17131f',s*.34],['#ff4a3a',s*.2]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-s*.5,-s*.5);x.lineTo(s*.5,s*.5);x.moveTo(s*.5,-s*.5);x.lineTo(-s*.5,s*.5);x.stroke()}x.restore()}
function name9(t,a,b,s,size=92){const k=back(cl((t-a)/.24))*cl((b-t)/.12);if(k<=0)return;x.save();x.translate(W/2,232);x.scale(k,k);x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';const w=Math.min(960,x.measureText(s).width+110),h=size*1.62;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect(-w/2+6,-h/2+12,w,h,34);x.fill();x.fillStyle='#17131f';x.strokeStyle='#ffd53e';x.lineWidth=9;x.beginPath();x.roundRect(-w/2,-h/2,w,h,34);x.fill();x.stroke();x.fillStyle='#ffd53e';x.fillText(s,0,size*.05,w-70);x.restore()}
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,W/H,2,1600);
const X2=new T.Group();scene.add(X2);const grp=(p=X2)=>{const g=new T.Group();p.add(g);return g};
const cv=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t};
// ---------- studio light: soft boxes, baked into an environment map
{const S=new T.Scene();S.background=new T.Color('#0d1016');const bx=(c,k,w,h,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);S.add(o)};
 bx('#fff0dc',9,7,5,6,8,-3);bx('#ffe2bd',4,1.2,9,9,1,5);bx('#bcd4ff',3.2,2,8,-9,2,-2);bx('#bcd4ff',2,6,1.2,-3,6,9);bx('#ffb27a',1.1,10,4,0,-7,0);bx('#e9dcc8',1.5,12,6,0,3,-11);bx('#ffffff',7,.5,5,3,4,9);bx('#e9dcc8',2.0,5,9,-9,-1,-6);bx('#d8c2a2',1.5,8,4,1,5,9);
 const g=new T.PMREMGenerator(r);scene.environment=g.fromScene(S,.03).texture}
const sun=new T.DirectionalLight('#ffe9cc',3.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.35;sun.shadow.radius=3;scene.add(sun,sun.target);
const spot=new T.SpotLight('#ffe2b4',5.2,0,.42,.5,0);spot.position.set(75,105,-95);spot.target.position.set(0,-4,-250);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.camera.near=20;spot.shadow.camera.far=400;spot.shadow.bias=-.0006;spot.shadow.normalBias=.4;spot.shadow.radius=3;scene.add(spot,spot.target);
function sunAt(ext,ctr,dir=[95,150,-85]){sun.target.position.set(...ctr);sun.position.copy(sun.target.position).add(new T.Vector3(...dir));const s=sun.shadow.camera;s.left=s.bottom=-ext;s.right=s.top=ext;s.near=5;s.far=520;s.updateProjectionMatrix();sun.updateMatrixWorld();sun.target.updateMatrixWorld()}
// ---------- materials
const nT=cv(512,512,(x,w,h)=>{x.fillStyle='#8a8a8a';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const a=rnd(i,1)*w,b=rnd(i,2)*h,q=4+rnd(i,3)*26,v=rnd(i,4)>.5?255:20;x.fillStyle=`rgba(${v},${v},${v},.012)`;x.beginPath();x.ellipse(a,b,q,q*.6,rnd(i,5)*6,0,7);x.fill()}for(let i=0;i<500;i++){x.strokeStyle=`rgba(255,255,255,${.05+.1*rnd(i,6)})`;x.lineWidth=.6;x.beginPath();const a=rnd(i,7)*w,b=rnd(i,8)*h,q=rnd(i,9)*6;x.moveTo(a,b);x.lineTo(a+Math.cos(q)*30,b+Math.sin(q)*30);x.stroke()}},false);
const brT=cv(512,512,(x,w,h)=>{x.fillStyle='#909090';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=rnd(i,4)>.5?255:0;x.fillStyle=`rgba(${v},${v},${v},${.05+.07*rnd(i,5)})`;x.fillRect(rnd(i,1)*w-60,rnd(i,2)*h,60+rnd(i,3)*300,1)}},false);
const leT=cv(512,512,(x,w,h)=>{x.fillStyle='#222';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const a=rnd(i,1)*w,b=rnd(i,2)*h,q=4+rnd(i,3)*4.5;for(const dx of[0,w,-w])for(const dy of[0,h,-h]){if(a+dx<-12||a+dx>w+12||b+dy<-12||b+dy>h+12)continue;const g=x.createRadialGradient(a+dx,b+dy,0,a+dx,b+dy,q);g.addColorStop(0,'rgba(235,235,235,1)');g.addColorStop(.7,'rgba(170,170,170,1)');g.addColorStop(1,'rgba(40,40,40,1)');x.fillStyle=g;x.beginPath();x.arc(a+dx,b+dy,q,0,7);x.fill()}}},false);
const clT=cv(128,128,(x,w,h)=>{for(let i=0;i<32;i++)for(let j=0;j<32;j++){const v=(i+j)%2?200:70;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i*4,j*4,4,4);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(i*4,j*4,(i+j)%2?4:1,(i+j)%2?1:4)}},false);
const wdT=cv(1024,1024,(x,w,h)=>{x.fillStyle='#5b3a24';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const y=rnd(i,1)*h,d=rnd(i,2);x.strokeStyle=d>.5?`rgba(30,15,6,${.05+.16*rnd(i,3)})`:`rgba(190,125,75,${.03+.09*rnd(i,3)})`;x.lineWidth=1+rnd(i,4)*3;x.beginPath();const a=6+rnd(i,5)*9,f=.002+.003*rnd(i,6),p=rnd(i,7)*6;for(let u=-20;u<=w+20;u+=24)x.lineTo(u,y+Math.sin(u*f*2+p)*a);x.stroke()}for(let k=1;k<5;k++){x.fillStyle='rgba(12,6,3,.9)';x.fillRect(0,k*h/5-2,w,4)}});
const rep=(t,a,b=a)=>{const q=t.clone();q.repeat.set(a,b);q.needsUpdate=true;return q};
const M=(c,o={})=>{const m=new T.MeshStandardMaterial({color:c,roughness:o.r??.48,metalness:o.m??0,side:o.side||T.FrontSide,emissive:o.em||'#000',emissiveIntensity:o.em?(o.ei??1):0,map:o.map||null,bumpMap:o.bump||null,bumpScale:o.bs??1,roughnessMap:o.rm||null,envMapIntensity:o.e??1,transparent:!!o.tr,opacity:o.op??1});return m};
const nT2=rep(nT,1.4),C={alu:M('#c9ccd0',{m:1,r:.62,rm:brT}),steel:M('#b9bcc2',{m:1,r:.55,rm:nT2}),chrome:M('#dfe2e6',{m:1,r:.2}),satin:M('#c9c7c1',{m:1,r:.36}),cast:M('#7d838a',{m:.75,r:.8,rm:rep(nT,3)}),brass:M('#d9a441',{m:1,r:.5,rm:nT2}),blk:M('#16171b',{m:.6,r:.62,rm:nT2}),blk2:M('#1b1c20',{r:.75}),flock:M('#1f2024',{r:.95,e:.5}),paper:M('#efeae0',{r:.85}),cloth:M('#4a4d57',{r:.8,bump:rep(clT,2,3),bs:1.6,e:.8}),leather:M('#6b3a20',{r:.62,bump:rep(leT,2.6,1),bs:2.4}),red:M('#c8362c',{r:.42}),teal:M('#2b8f8c',{r:.5}),white:M('#f6efe0',{r:.55}),cream:M('#f0e0bb',{r:.55}),navy:M('#2a3a66',{r:.55}),wood2:M('#5c3120',{r:.4}),skin:M('#d99a68',{r:.5}),yel:M('#e9b52a',{r:.45}),rub:M('#1d1d20',{r:.8})};
const b64=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const skinM=M('#e0a273',{r:.55});skinM.vertexColors=true;const nailM=M('#f0bd9f',{r:.28});nailM.vertexColors=true;
// glass: clear face on, bright at the edge
const glassM=(tint,lo=.07,hi=.8)=>{const m=M(tint,{r:.04,e:2.1,tr:true});m.depthWrite=false;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fr9=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);diffuseColor.a=clamp(${lo.toFixed(3)}+${hi.toFixed(3)}*fr9+.55*dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.33)),0.,1.);\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'glass'+lo+hi;return m};
// ---------- full-screen passes
const FS=new T.Mesh(new T.PlaneGeometry(2,2)),FSs=new T.Scene(),FSc=new T.Camera();FS.frustumCulled=false;FSs.add(FS);
const mat=(f,u)=>new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:u,vertexShader:'out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;in vec2 u;out vec4 o;'+f});
const pass=(m,t)=>{FS.material=m;r.setRenderTarget(t);r.render(FSs,FSc)};
const RT=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});RT.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
const hw=W/2,hh=H/2,mk=(w,h,t=T.HalfFloatType)=>new T.WebGLRenderTarget(w,h,{type:t,depthBuffer:false}),aoR=mk(hw,hh,T.UnsignedByteType),dfR=mk(hw,hh),b1=mk(270,480),b2=mk(270,480);
const ZL=`uniform sampler2D dp;uniform vec2 nf;float Z(vec2 q){float d=texture(dp,q).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}`;
const dU={value:RT.depthTexture},nfU={value:new T.Vector2(cam.near,cam.far)},tU={value:new T.Vector2()},dofU={value:new T.Vector3(100,6,0)};
const aoM=mat(`${ZL}uniform vec2 tn;vec3 P(vec2 q){float z=Z(q);return vec3((q*2.-1.)*tn*z,-z);}
void main(){vec3 p=P(u);if(-p.z>900.){o=vec4(1.);return;}vec2 e=vec2(1./${hw}.,1./${hh}.);vec3 a=P(u+vec2(e.x,0.)),b=P(u-vec2(e.x,0.)),c=P(u+vec2(0.,e.y)),d=P(u-vec2(0.,e.y));vec3 dx=abs(a.z-p.z)<abs(b.z-p.z)?a-p:p-b,dy=abs(c.z-p.z)<abs(d.z-p.z)?c-p:p-d;vec3 n=normalize(cross(dx,dy));
float R=11.,s=0.;ivec2 ip=ivec2(gl_FragCoord.xy);float an=float((ip.x&3)*4+(ip.y&3))*.3927+.2;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;float t=an+float(i)*2.39996;vec2 q=u+vec2(cos(t),sin(t))*f*R/(-p.z)/(2.*tn);vec3 v=P(q)-p;float l=dot(v,v);s+=max(0.,dot(v,n)-.012*-p.z*.1)/(l+1.)*smoothstep(R*R*1.6,R*R*.3,l);}
o=vec4(clamp(1.-s*.52*R/12.,0.,1.));}`,{dp:dU,nf:nfU,tn:tU});
const COC=`uniform vec3 uD;float K(float z){return clamp(uD.y*abs(z-uD.x)/z,0.,13.);}`;
const dfM=mat(`${ZL}${COC}uniform sampler2D a;void main(){float z0=Z(u),c0=K(z0);vec3 s=min(texture(a,u).rgb,vec3(9.));float w=1.;vec2 e=vec2(1./${hw}.,1./${hh}.);for(int i=0;i<34;i++){float f=sqrt((float(i)+.5)/34.)*13.;float t=float(i)*2.39996;vec2 q=u+vec2(cos(t),sin(t))*f*e;float z=Z(q),c=K(z);if(z>z0)c=min(c,c0*1.6+.3);float k=smoothstep(f-1.,f+1.,c);s+=min(texture(a,q).rgb,vec3(9.))*k;w+=k;}o=vec4(s/w,c0);}`,{a:{value:RT.texture},dp:dU,nf:nfU,uD:dofU});
const brM=mat(`uniform sampler2D a;void main(){vec3 c=min(texture(a,u).rgb,vec3(8.));o=vec4(c*smoothstep(1.,2.4,max(c.r,max(c.g,c.b))),1.);}`,{a:{value:dfR.texture}});
const blM=mat(`uniform sampler2D a;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/32.);s+=texture(a,u+d*float(i)).rgb*k;w+=k;}o=vec4(s/w,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
const fnU={a:{value:RT.texture},b:{value:dfR.texture},ao:{value:aoR.texture},bl:{value:b1.texture},dp:dU,nf:nfU,uD:dofU,uF:{value:0},uEx:{value:1},uFade:{value:0}};
const fin=mat(`${ZL}${COC}uniform sampler2D a,b,ao,bl;uniform float uF,uEx,uFade;${NOISE}
vec3 tm(vec3 x){x*=1.12;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 e=vec2(1./${hw}.,1./${hh}.);float A=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)A+=texture(ao,u+(vec2(float(i),float(j))-1.5)*e).r;A/=16.;vec4 d=texture(b,u);vec3 c=mix(texture(a,u).rgb,d.rgb,smoothstep(.35,1.1,d.a));c*=mix(1.,A,.85);
c+=texture(bl,u).rgb*.20;c*=uEx;c=tm(c);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);c=mix(c,c*vec3(1.03,1.,.95),.5);vec2 q=u-.5;c*=1.-.55*dot(q,q)*1.1;c+=(h31(vec3(gl_FragCoord.xy,mod(uF,61.)))-.5)*.016;o=vec4(mix(c,vec3(0.),uFade),1.);}`,fnU);
const out=document.getElementById('out'),x=out.getContext('2d');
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

// ================= ROOM =================
scene.background=new T.Color('#0b0e14');scene.fog=new T.Fog('#0b0e14',420,1300);
{const t=rep(wdT,2.2,2.2);const b=M('#8c6a55',{map:t,r:.5,bump:t,bs:.5,e:.7});const o=me(new T.PlaneGeometry(1500,1500),b,X2,0,-62,-60);o.rotation.x=-Math.PI/2;o.castShadow=false}
{const W9=[['#ffb765',3.4],['#ffd9a0',2.6],['#ff8f4a',2.4],['#9fc4ff',1.7]];for(let i=0;i<46;i++){const[c,k]=W9[Math.floor(rnd(i,1)*4)],a=rnd(i,2)*6.283,R=620+rnd(i,3)*240;const o=new T.Mesh(new T.SphereGeometry(5+rnd(i,5)*4,10,8),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k*.8),fog:false}));o.position.set(Math.cos(a)*R,-10+rnd(i,4)*330,Math.sin(a)*R);X2.add(o)}}
// ---------- rail
const RAIL=grp();{const t=rep(brT,1,6);const a=M('#a9adb3',{m:1,r:.66,rm:t});rb(30,6,470,1,a,RAIL,0,-59,-135);rb(22,4,470,.6,a,RAIL,0,-54.6,-135);rb(6,1.2,470,0,C.blk,RAIL,0,-52.9,-135);for(let i=0;i<46;i++)rb(i%5?3:6,.1,.5,0,C.blk,RAIL,i%5?9.2:7.6,-52.55,90-i*10)}
const post=(p,z,top,w=34)=>{const g=grp(p);g.position.z=z;rb(w,7,16,1.2,C.blk,g,0,-50.5,0);cyl(3,3,top+47,C.chrome,g,0,(top-47)/2,0,24);const k=cyl(3.6,3.6,6,C.steel,g,w/2+2.6,-50.5,0,20);k.rotation.z=Math.PI/2;for(let i=0;i<14;i++){const a=i/14*6.283;rb(5.6,.9,.7,.1,C.blk,g,w/2+2.7,-50.5+Math.sin(a)*3.6,Math.cos(a)*3.6).rotation.x=-a}return g};
// ---------- the man, on his own carriage, in front of a painted city
const MZ=-250,MAN=grp();const MN=man(MAN);MN.g.scale.setScalar(1.5);MN.g.position.y=-29.5;
{rb(44,7,40,1.2,C.blk,MAN,0,-50.5,0);cyl(4,4,16,C.chrome,MAN,0,-41,0,24);cyl(22,23,4,C.wood2,MAN,0,-32,0,48);const t=cv(512,512,(x,w)=>{for(let i=0;i<6;i++)for(let j=0;j<6;j++){x.fillStyle=(i+j)%2?'#c9603f':'#ecd6ac';x.fillRect(i*w/6,j*w/6,w/6,w/6);x.fillStyle=(i+j)%2?'#ecd6ac':'#2b8f8c';x.save();x.translate((i+.5)*w/6,(j+.5)*w/6);x.rotate(.785);x.fillRect(-14,-14,28,28);x.restore()}});const o=me(new T.CircleGeometry(21.4,48),M('#fff',{map:t,r:.35}),MAN,0,-29.9,0);o.rotation.x=-Math.PI/2}
const BD=grp();{const t=cv(1536,1152,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h*.8);g.addColorStop(0,'#3f93a8');g.addColorStop(.4,'#8fc3b6');g.addColorStop(.7,'#f6d9a0');g.addColorStop(1,'#f2b27a');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='rgba(255,250,232,.9)';for(const[a,b,s]of[[300,210,1],[1180,330,.8],[860,120,.6]])for(let i=0;i<7;i++){x.beginPath();x.ellipse(a+(i-3)*46*s,b+Math.sin(i*2)*12*s,56*s,24*s,0,0,7);x.fill()}
  x.fillStyle='#fff3c4';x.beginPath();x.arc(1120,470,64,0,7);x.fill();
  const city=(c,y0,s,sd)=>{x.fillStyle=c;for(let i=0;i<22;i++){const a=i/22*w-20+rnd(i,sd)*30,b=w/22+16,q=(60+rnd(i,sd+1)*130)*s;x.fillRect(a,y0-q,b,h)}};
  city('#dba983',760,1,1);
  const min=(X,Y,s,c)=>{x.fillStyle=c;x.fillRect(X-16*s,Y-330*s,32*s,340*s);x.fillRect(X-26*s,Y-250*s,52*s,14*s);x.fillRect(X-24*s,Y-335*s,48*s,12*s);x.fillRect(X-10*s,Y-390*s,20*s,60*s);x.beginPath();x.ellipse(X,Y-400*s,16*s,26*s,0,0,7);x.fill();x.fillRect(X-2*s,Y-460*s,4*s,50*s)};
  min(1230,800,1.25,'#b9764f');x.fillStyle='#b9764f';x.beginPath();x.ellipse(1060,760,110,100,0,Math.PI,0);x.fill();x.fillRect(930,755,290,300);x.fillRect(1056,620,8,46);
  city('#a8633f',880,1,5);for(let i=0;i<150;i++){x.fillStyle=rnd(i,9)>.55?'#ffd98a':'#6d3a2a';x.fillRect(rnd(i,7)*w,810+rnd(i,8)*210,15,22)}
  const rg=['#c8362c','#f0e0bb','#2b8f8c','#e9b52a'];x.strokeStyle='#3a2620';x.lineWidth=5;x.beginPath();x.moveTo(60,600);x.quadraticCurveTo(290,650,520,590);x.stroke();for(let i=0;i<4;i++){x.fillStyle=rg[i];x.fillRect(110+i*96,618+(i%2)*6,70,120)}
  x.fillStyle='#7d4630';x.fillRect(0,1010,w,h)});
 const g=new T.CylinderGeometry(420,420,172,48,1,true,-.30,.60);const o=me(g,(()=>{const m=M('#fff',{map:t,r:.9,side:T.DoubleSide,e:.6,em:'#fff',ei:.62});m.emissiveMap=t;return m})(),BD,0,24,-338+420);o.rotation.y=Math.PI;t.repeat.x=-1;t.offset.x=1;for(const q of[-1,1])cyl(2,2,178,C.chrome,BD,q*112,24,-330,16)}
// ================= THE IMAGE: what the hole really lets through =================
const F=62.5,CAP=[56,40],capC=new T.PerspectiveCamera(2*Math.atan(CAP[1]/2/F)*180/Math.PI,CAP[0]/CAP[1],5,1600);capC.position.set(0,0,0);capC.lookAt(0,0,-10);
const capR=new T.WebGLRenderTarget(1008,720,{type:T.HalfFloatType,samples:4});
const mkI=()=>{const t=new T.WebGLRenderTarget(1008,720,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true});t.texture.minFilter=T.LinearMipmapLinearFilter;return t};
const cpM=mat('uniform sampler2D a;void main(){o=texture(a,u);}',{a:{value:capR.texture}});const HIDE=[];
function capture(t){const v=HIDE.map(h=>h.visible);HIDE.forEach(h=>h.visible=false);const e=scene.environmentIntensity;scene.environmentIntensity=.7;const s9=spot.intensity,p9=spot.position.clone(),q9=sun.intensity,l9=WT.visible;spot.intensity=5.2;spot.position.set(75,105,-95);sun.intensity=3.6;sunAt(150,[0,0,-280]);scene.updateMatrixWorld();r.setRenderTarget(capR);r.clear();r.render(scene,capC);pass(cpM,t);HIDE.forEach((h,i)=>h.visible=v[i]);scene.environmentIntensity=e;spot.intensity=s9;spot.position.copy(p9);sun.intensity=q9}
const SN={};function snap(k,p){if(!SN[k]){SN[k]=mkI();p();capture(SN[k])}return SN[k].texture}
let avM=null;function smear(k,P){if(!SN[k]){const q=P.map((p,i)=>snap(k+i,p));avM||(avM=mat(`uniform sampler2D a0,a1,a2,a3,a4,a5,a6;void main(){o=vec4((texture(a0,u)+texture(a1,u)+texture(a2,u)+texture(a3,u)+texture(a4,u)+texture(a5,u)+texture(a6,u)).rgb/7.,1.);}`,Object.fromEntries([...Array(7)].map((_,i)=>['a'+i,{value:null}]))));q.forEach((t,i)=>avM.uniforms['a'+i].value=t);SN[k]=mkI();pass(avM,SN[k])}return SN[k].texture}
const SMP=`uniform sampler2D tI;uniform float uBlur;vec3 smp(vec2 s){vec2 q=.5-s/vec2(56.,40.);if(uBlur<.0015)return texture(tI,q).rgb;vec3 a=vec3(0.);for(int i=0;i<56;i++){float f=(float(i)+.5)/56.;float r=sqrt(f)*uBlur,t=float(i)*2.39996;a+=textureLod(tI,q+vec2(cos(t),sin(t)*1.4)*r,clamp(log2(uBlur*170.),0.,5.)).rgb;}return a/56.;}`;
const FOGV='varying vec2 p;varying vec2 p2;void main(){p=position.xy;p2=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// a plain screen: wall, frosted glass, prism window, print
function pic(w,h,p,o={}){const un={tI:{value:null},uBlur:{value:0},uGain:{value:1},uBase:{value:new T.Color(o.base||'#000')},uFl:{value:o.flip?-1:1},uV:{value:o.v??0},uO:{value:1}};const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:un,vertexShader:FOGV,fragmentShader:`varying vec2 p;varying vec2 p2;uniform float uGain,uFl,uV,uO;uniform vec3 uBase;${SMP}void main(){vec2 q=p*uFl*${(o.z||1).toFixed(4)};vec2 e=abs(p2-.5)*2.;float v=mix(1.,smoothstep(1.,.72,max(e.x,e.y)),uV);gl_FragColor=vec4(uBase+smp(q)*uGain*v,uO);}`});const b=me(new T.PlaneGeometry(w,h),m,p);b.castShadow=false;b.receiveShadow=false;b.u=un;return b}
// ================= PARTS =================
// the plate with the hole
const PL=grp();HIDE.push(PL);const plS=R=>{const s=new T.Shape(),a=25,b=23,c=4;s.moveTo(-a+c,b);s.lineTo(a-c,b);s.quadraticCurveTo(a,b,a,b-c);s.lineTo(a,-b+c);s.quadraticCurveTo(a,-b,a-c,-b);s.lineTo(6,-b);s.lineTo(6,-46);s.lineTo(-6,-46);s.lineTo(-6,-b);s.lineTo(-a+c,-b);s.quadraticCurveTo(-a,-b,-a,-b+c);s.lineTo(-a,b-c);s.quadraticCurveTo(-a,b,-a+c,b);const h=new T.Path();h.absarc(0,0,R,0,6.2832,true);s.holes.push(h);return new T.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:true,bevelThickness:.15,bevelSize:.15,bevelSegments:2,curveSegments:40})};
const plM=M('#b4b8be',{m:1,r:.58,rm:(()=>{const q=rep(brT,.017,.017);q.offset.set(.5,.5);return q})()}),plate=me(plS(1),plM,PL,0,0,-.6);let plR=1;const hole=R=>{R=Math.round(R*50)/50;if(R===plR)return;plR=R;plate.geometry.dispose();plate.geometry=plS(R)};
{rb(34,7,16,1.2,C.blk,PL,0,-50.5,0);rb(14,8,6,1,C.steel,PL,0,-43,0);const k=cyl(3.6,3.6,6,C.steel,PL,19.6,-50.5,0,20);k.rotation.z=Math.PI/2;for(const q of[-1,1])screw(PL,q*4,-43,-3.4,0,1.5)}
function screw(p,X,Y,Z,ax=0,R=1.3){const g=grp(p);g.position.set(X,Y,Z);if(ax===0)g.rotation.x=-Math.PI/2;if(ax===1)g.rotation.z=-Math.PI/2;if(ax===3)g.rotation.x=Math.PI/2;const s=grp(g);cyl(R,R*.92,R*.55,C.chrome,s,0,0,0,20);rb(R*1.5,R*.2,R*.28,0,C.blk,s,0,R*.25,0);cyl(R*.45,R*.45,R*4,C.steel,s,0,-R*2.2,0,10);g.s=s;g.b=g.position.clone();return g}
// a screw goes in: k 1 = out, 0 = seated
const drive=(g,k)=>{const n=V(0,1,0).applyQuaternion(g.quaternion);g.position.copy(g.b).addScaledVector(n,k*9);g.s.rotation.y=k*22;g.visible=k<.995};
// reamer that widens the hole
const RM=grp();HIDE.push(RM);{const a=grp(RM);a.rotation.x=-Math.PI/2;lathe([[0,-9],[.9,-8.6],[4.2,0],[4.2,4],[3,4.6],[3,20]],C.steel,a,0,0,0);for(let i=0;i<4;i++){const b=rb(.5,9,.7,.1,C.chrome,a,0,-4,0);const q=i*1.571;b.position.set(Math.cos(q)*2.5,-4.2,Math.sin(q)*2.5);b.rotation.set(0,-q,0)}cyl(7,7,16,C.blk,a,0,28,0,24);cyl(9.5,9.5,40,C.red,a,0,56,0,32)}
// wall
const WL=grp();HIDE.push(WL);const wallB=rb(60,44,1.6,.4,C.paper,WL,0,0,F+1.8);const WP=post(WL,F+1.8,-22);const wPic=pic(56,40,WL,{base:'#000',v:1,z:1});wPic.position.z=F+.85;wPic.material.blending=T.AdditiveBlending;wPic.material.depthWrite=false;
// box, open on our side so that we can look in
const BX=grp();HIDE.push(BX);const pan=(w,h,d,x9,y9,z9)=>{const g=grp(BX);const s=[Math.sign(x9),Math.sign(y9),0],ax=w<4?0:h<4?1:2;rb(w,h,d,.35,C.cast,g);const e=.25;const b=rb(ax===0?.3:w-1.5,ax===1?.3:h-1.5,d-1.5,0,C.flock,g);b.position.set(ax===0?-s[0]*(w/2):0,ax===1?-s[1]*(h/2):0,0);g.position.set(x9,y9,z9);g.b=g.position.clone();return g};
const bxB=pan(46,2,53,0,-20,31),bxT=pan(46,2,25,0,20,17),bxL=pan(46,2,28,0,20,43.5),bxS=pan(2,38,53,-22,0,31);
const bxF=grp(BX);{const s=new T.Shape();s.moveTo(-26,-23);s.lineTo(26,-23);s.lineTo(26,23);s.lineTo(-26,23);s.lineTo(-26,-23);const h=new T.Path();h.absarc(0,0,19.4,0,6.2832,true);s.holes.push(h);me(new T.ExtrudeGeometry(s,{depth:2,bevelEnabled:true,bevelSize:.3,bevelThickness:.3,bevelSegments:2,curveSegments:48}),C.cast,bxF,0,0,0);const s2=me(new T.RingGeometry(19.6,21.5,48),C.flock,bxF,0,0,2.4);s2.rotation.y=Math.PI}bxF.position.z=2.2;bxF.b=bxF.position.clone();
const bScr=[[-23,-20],[23,-20],[-23,20],[23,20]].map(q=>screw(BX,q[0],q[1],1.2,0,1.5));
// film: one long strip with teeth holes; the shader keeps what every frame has caught
const FU={tI:{value:null},uBlur:{value:0},uLive:{value:0},uWin:{value:new T.Vector2(-18,18)},tA:{value:null},tB:{value:null},uRA:{value:new T.Vector4(-18,18,0,0)},uRB:{value:new T.Vector4(-18,18,0,0)},uSh:{value:0},uMax:{value:40},uMin:{value:-62},uK:{value:1}};
const fpts=[];for(let i=0;i<=24;i++)fpts.push([-62+i*98/24,F]);{const A=[36,F],c=[60,66.5],R=7.4;fpts.push([42,61.8],[49,60.6],[55,59.9]);for(let i=0;i<=44;i++){const a=-2.0+i/44*8.6,q=R-.018*i;fpts.push([c[0]+Math.cos(a)*q,c[1]+Math.sin(a)*q])}}
const filmG=new T.BufferGeometry();{const P=[],N=[],S9=[],I=[];let s=-62;fpts.forEach((q,i)=>{if(i)s+=Math.hypot(q[0]-fpts[i-1][0],q[1]-fpts[i-1][1]);const a=fpts[Math.max(0,i-1)],b=fpts[Math.min(fpts.length-1,i+1)],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz);for(const y of[-17.5,17.5]){P.push(q[0],y,q[1]);N.push(tz/l,0,-tx/l);S9.push(s,y)}if(i){const k=i*2;I.push(k-2,k-1,k,k,k-1,k+1)}});filmG.setAttribute('position',new T.Float32BufferAttribute(P,3));filmG.setAttribute('normal',new T.Float32BufferAttribute(N,3));filmG.setAttribute('sy',new T.Float32BufferAttribute(S9,2));filmG.setIndex(I)}
const FILM=me(filmG,new T.ShaderMaterial({side:T.DoubleSide,uniforms:FU,vertexShader:'attribute vec2 sy;varying vec2 p;varying vec3 n;varying vec3 vv;void main(){p=sy;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vv=-m.xyz;gl_Position=projectionMatrix*m;}',
fragmentShader:`varying vec2 p;varying vec3 n;varying vec3 vv;uniform sampler2D tA,tB;uniform float uLive,uSh,uMax,uMin,uK;uniform vec2 uWin;uniform vec4 uRA,uRB;${SMP}
vec3 rec(sampler2D t,vec2 q,vec4 R,vec3 base){float e=mix(R.z,R.w,(q.x+18.)/36.);float on=smoothstep(R.x-.4,R.x+.4,q.x)*smoothstep(R.y+.4,R.y-.4,q.x)*step(.001,R.z+R.w);vec2 u9=.5-q/vec2(56.,40.);vec3 im=texture(t,u9).rgb*e;im=mix(im,vec3(1.25),smoothstep(1.35,2.6,e));return mix(base,im*.95+.015,on*smoothstep(0.,.25,e));}
void main(){if(p.x>uMax||p.x<uMin)discard;float s=p.x-uSh;float ph=mod(s+.9,4.75)-2.375;vec2 h=abs(vec2(ph,abs(p.y)-14.7))-vec2(.95,1.35);if(max(h.x,h.y)<0.)discard;float ed=smoothstep(.0,.45,max(h.x,h.y));
 vec3 N=normalize(n),E=normalize(vv);if(dot(N,E)<0.)N=-N;float fr=pow(1.-max(dot(N,E),0.),3.);vec3 b=vec3(.090,.062,.050)*(.8+.5*N.y)+fr*vec3(.10,.11,.13);b*=.7+.3*ed;
 float id=floor((s+19.)/38.);vec2 q=vec2(s-id*38.,p.y);float in9=step(abs(q.x),18.)*step(abs(q.y),12.);vec3 c=b;
 vec3 fb=b*1.25+vec3(.012,.010,.012);
 if(in9>.5){c=fb;if(id==0.)c=rec(tA,q,uRA,fb);if(id==-1.)c=rec(tB,q,uRB,fb);}
 if(uLive>0.&&abs(p.y)<17.2&&abs(p.x)<21.){float w=smoothstep(uWin.x-.25,uWin.x+.25,p.x)*smoothstep(uWin.y+.25,uWin.y-.25,p.x)*mix(1.,step(abs(p.x),18.3)*step(abs(p.y),12.3),uK);c+=smp(p)*uLive*w*mix(.35,1.,in9);}
 gl_FragColor=vec4(c,1.);}`}),X2);FILM.castShadow=true;HIDE.push(FILM);FILM.frustumCulled=false;
// glass
const gl1=glassM('#cfe6ea',.07,.85),GL=grp();HIDE.push(GL);{const P=[],R=17,a=(R*R+4.6*4.6)/(2*4.6);for(let i=0;i<=16;i++){const q=R*i/16;P.push([q,-(Math.sqrt(a*a-q*q)-(a-4.6))])}for(let i=16;i>=0;i--){const q=R*i/16;P.push([q,Math.sqrt(a*a-q*q)-(a-4.6)])}const o=lathe(P,gl1,GL,0,0,0);o.rotation.x=Math.PI/2;o.castShadow=false;o.renderOrder=6;const k=lathe([[16.9,-2],[19.2,-2],[19.2,2.4],[17.6,2.4],[17.6,-.6],[16.9,-.6],[16.9,-2]],C.brass,GL,0,0,0);k.rotation.x=Math.PI/2}
// lens tube: a fixed sleeve with a screw thread and the ring that turns on it
const TB=grp(),TF=grp(TB),TR=grp(TB);HIDE.push(TB);{const o=lathe([[19.8,-9],[20.4,-9],[20.4,2],[24.6,2],[24.6,4],[19.4,4],[19.4,-9]],C.chrome,TF,0,0,-2);o.rotation.x=Math.PI/2;
 class Hx extends T.Curve{getPoint(u){const a=u*6.283*7;return V(Math.cos(a)*20.5,Math.sin(a)*20.5,-10.6+u*9.5)}}me(new T.TubeGeometry(new Hx(),360,.5,6),C.chrome,TF);
 const q=lathe([[19.6,-21],[21.2,-21],[22.6,-20.2],[22.6,-16],[23.4,-15.6],[23.4,-13.2],[22.2,-13],[22.2,-2.6],[21,-2.2],[21,-9],[19.6,-9],[19.6,-21]],C.blk,TR,0,0,0);q.rotation.x=Math.PI/2;
 const kn=new T.InstancedMesh(new RoundedBoxGeometry(1.9,1.5,9.4,2,.35),C.rub,44);kn.castShadow=true;TR.add(kn);for(let i=0;i<44;i++){const a=i/44*6.283;put(kn,i,true,Math.cos(a)*22.7,Math.sin(a)*22.7,-7.8,1,1,1,0,0,a+Math.PI/2)}
 const ct=cv(1024,64,(x,w,h)=>{x.fillStyle='#17181b';x.fillRect(0,0,w,h);x.fillStyle='#f3efe4';x.font='700 30px Mont';x.textAlign='center';['0.5','0.7','1','1.5','2','3','5','10','∞'].forEach((s,i)=>{x.fillText(s,60+i*110,32);x.fillRect(58+i*110,42,4,20)})});const b=me(new T.CylinderGeometry(23.5,23.5,2.5,64,1,true),M('#fff',{map:ct,r:.5,m:.2}),TR,0,0,-14.4);b.rotation.x=-Math.PI/2;
 const fr=lathe([[17.2,-20.6],[19.8,-21.2],[19.8,-12],[17.2,-12],[17.2,-20.6]],C.blk2,TR,0,0,0);fr.rotation.x=Math.PI/2;
 const nt=cv(1024,1024,(x,w)=>{x.clearRect(0,0,w,w);x.fillStyle='#efeade';x.font='700 50px Mont';x.textAlign='center';const s='CODE WITH D  ·  50mm  ·  ';for(let k=0;k<2;k++)[...s].forEach((c,i)=>{x.save();x.translate(w/2,w/2);x.rotate((k+i/s.length)*Math.PI);x.fillText(c,0,-448);x.restore()})});const n=me(new T.RingGeometry(17.3,19.8,64),new T.MeshStandardMaterial({map:nt,transparent:true,roughness:.5}),TR,0,0,-21.3);n.rotation.y=Math.PI;n.castShadow=false;rb(1.2,1.2,2,.2,C.red,TF,0,24.3,-1)}
const BKD=me(new T.CircleGeometry(19.3,40),new T.MeshBasicMaterial({color:'#050506'}),TR,0,0,2.6);BKD.rotation.y=Math.PI;BKD.castShadow=false;
// iris: eight steel blades
const IR=grp(TR);IR.position.z=-10;const irM=M('#aeb3ba',{m:1,r:.5,rm:rep(brT,.03,.03),side:T.DoubleSide});irM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 wq;').replace('#include <project_vertex>','#include <project_vertex>\nwq=(modelMatrix*vec4(position,1.)).xy;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 wq;').replace('#include <clipping_planes_fragment>','if(length(wq)>18.6)discard;\n#include <clipping_planes_fragment>')};
const BLD=[];{const ri=15.6,ro=27,sp=2.75,s=new T.Shape();s.absarc(0,0,ro,0,sp,false);s.absarc(0,0,ri,sp,0,true);const G=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false,curveSegments:28});for(let i=0;i<8;i++){const a=grp(IR);a.rotation.z=i*.7854;const p=grp(a);p.position.x=17.6;const b=me(G,irM,p,-17.6,0,i*.17);b.receiveShadow=true;const pin=cyl(.55,.55,.9,C.brass,a,17.4,0,-.4,10);pin.rotation.x=Math.PI/2;BLD.push(p)}}
const iris=R=>{const d=Math.max(0,15.6-R);const f=2*Math.asin(Math.min(1,d/(2*17.6)));BLD.forEach(p=>p.rotation.z=f)};
// shutter
const SH=grp();HIDE.push(SH);const shF=grp(SH);{const s=new T.Shape();s.moveTo(-31,-19);s.lineTo(31,-19);s.lineTo(31,19);s.lineTo(-31,19);s.lineTo(-31,-19);const h=new T.Path();h.moveTo(-18.4,-12.4);h.lineTo(-18.4,12.4);h.lineTo(18.4,12.4);h.lineTo(18.4,-12.4);h.lineTo(-18.4,-12.4);s.holes.push(h);me(new T.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false}),C.blk,shF,0,0,F-1.4)}
const spR=grp(SH),spL=grp(SH);for(const[g,X]of[[spR,27],[spL,-27]]){g.position.set(X,0,59.6);cyl(2.3,2.3,32,C.cloth,g,0,0,0,20);for(const q of[-1,1]){cyl(3.1,3.1,1.2,C.chrome,g,0,q*16.4,0,20);cyl(1.1,1.1,4,C.steel,g,0,q*18.6,0,12)}}for(const q of[-1,1])rb(60,2,4,.4,C.steel,shF,0,q*19.2,59.8);
const cur=(z,m)=>{const g=grp(SH);const c=rb(1,29,.18,0,m,g,0,0,z),l=rb(1.3,29.6,.55,.12,C.chrome,g,0,0,z-.15);return{g,c,l}};const clo2=M('#7c2f2c',{r:.78,bump:rep(clT,2,3),bs:1.6,e:.8}),C1=cur(60.15,C.cloth),C2=cur(59.35,clo2);
const c1=X=>{C1.l.position.x=X+.65;C1.c.scale.x=Math.max(.1,27-X);C1.c.position.x=(27+X)/2;spR.rotation.y=X/2.4},c2=X=>{C2.l.position.x=X-.65;C2.c.scale.x=Math.max(.1,X+27);C2.c.position.x=(X-27)/2;spL.rotation.y=X/2.4};
// film transport
const TP=grp();HIDE.push(TP);const gear=(N,m,th,mt,p,X,Y,Z,hub=1.6)=>{const s=new T.Shape(),R=N*m/2,a=R+m*.95,d=R-m*1.15;for(let i=0;i<N;i++){const b=i/N*6.28318,q=6.28318/N;[[d,-.33],[d+.05,-.29],[R,-.24],[a,-.12],[a,.12],[R,.24],[d+.05,.29],[d,.33]].forEach(([k,f],j)=>{const X=Math.cos(b+f*q)*k,Y=Math.sin(b+f*q)*k;i||j?s.lineTo(X,Y):s.moveTo(X,Y)})}const n=R>10?5:0;for(let i=0;i<n;i++){const h=new T.Path();h.absarc(Math.cos(i/n*6.283)*R*.58,Math.sin(i/n*6.283)*R*.58,R*.2,0,6.2832,true);s.holes.push(h)}const g=grp(p);g.position.set(X,Y,Z);const o=me(new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:1}),mt,g);o.rotation.x=-Math.PI/2;cyl(hub,hub,th+1.4,C.steel,g,0,th/2,0,18);return g};
const tpB=grp(TP),tpC=grp(TP),tpS=grp(TP),tpG=grp(TP),tpK=grp(TP);{rb(150,2,26,.5,C.cast,tpB,0,-22.5,67);rb(52,1.6,26,.5,C.cast,tpB,50,20.8,68);for(const q of[[27,57.5],[73,57.5],[73,78]])cyl(1.3,1.3,42,C.steel,tpB,q[0],-1,q[1],12)}
post(tpB,67,-23,40);const sprK=grp(tpS);sprK.position.set(36,0,F+6.1);{cyl(5.6,5.6,35.6,C.blk,sprK,0,0,0,32);for(const q of[-1,1])for(let i=0;i<8;i++){const a=i/8*6.283+.39,b=rb(1.5,1.9,1.7,.3,C.chrome,sprK,Math.cos(a)*6.5,q*14.7,Math.sin(a)*6.5);b.rotation.y=-a}cyl(1.6,1.6,54,C.steel,sprK,0,3,0,16)}
const spoK=grp(tpS);spoK.position.set(60,0,66.5);for(const q of[-1,1]){cyl(11,11,1.2,C.blk,spoK,0,q*19,0,40);for(let i=0;i<3;i++)rb(3,.3,1,0,C.steel,spoK,Math.cos(i*2.1)*7,q*19.7,Math.sin(i*2.1)*7)}cyl(4.6,4.6,37,C.blk,spoK,0,0,0,24);
{const t=cv(1024,512,(x,w,h)=>{x.fillStyle='#e7b02c';x.fillRect(0,0,w,h);x.fillStyle='#1b1c20';x.fillRect(0,0,w,92);x.fillRect(0,h-70,w,70);x.fillStyle='#c8362c';x.fillRect(0,110,w,26);x.fillStyle='#1b1c20';x.textAlign='center';for(let k=0;k<2;k++){x.font='900 84px Mont';x.fillText('Code With D',w*(.25+k*.5),250);x.font='900 110px Mont';x.fillText('200',w*(.25+k*.5),370)}});const b=cyl(12.4,12.4,42,M('#fff',{map:t,r:.38,m:.3}),tpC,0,0,0,48);b.rotation.y=window.CR??1.57;for(const q of[-1,1])cyl(12.8,12.8,1.6,C.blk,tpC,0,q*21.6,0,48);cyl(4,4,48,C.blk2,tpC,0,1.5,0,20);rb(10,40,3.4,.8,M('#e7b02c',{r:.4,m:.3}),tpC,10.5,0,-8.6);tpC.b=[-64,0,F+8.2]}
const gB=gear(48,.7,1.8,C.brass,tpG,58.4,26.5,F+6.1,2.6),gS=gear(16,.7,1.8,C.steel,tpG,36,26.5,F+6.1),gS2=gear(16,.7,1.8,C.steel,tpG,36,23.2,F+6.1),gC=gear(20,.7,1.8,C.brass,tpG,27,23.2,59.7);cyl(1.2,1.2,8,C.steel,tpG,27,21,59.7,12);cyl(2,2,14,C.steel,tpG,58.4,26,F+6.1,16);
// one turn of the toothed drum for a third of a turn of the big wheel
const ph9=(A,Na,ax,az,B,Nb,bx,bz,a)=>{const f=Math.atan2(-(bz-az),bx-ax),pA=(f-a)*Na/6.28318,b=f+Math.PI-(-pA+.5)*6.28318/Nb;A.rotation.y=a;B.rotation.y=b;return b};
const LV=grp(tpK);LV.position.set(58.4,31.5,F+6.1);{cyl(6,6,2.6,C.chrome,LV,0,0,0,40);const s=new T.Shape();s.moveTo(0,-4);s.quadraticCurveTo(18,-5,33,-1.5);s.quadraticCurveTo(37,1,33,3);s.quadraticCurveTo(18,2.5,0,4.6);const o=me(new T.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:true,bevelSize:.3,bevelThickness:.3,bevelSegments:2}),C.chrome,LV,0,.8,0);o.rotation.x=Math.PI/2;o.position.y=.9;rb(7,7,1.6,.6,C.blk2,LV,33,-2.4,1)}
const wind=k=>{const a=-k*2.0944;gB.rotation.y=a;const b=ph9(gB,48,58.4,0,gS,16,36,0,a);gS2.rotation.y=b;sprK.rotation.y=b;ph9(gS2,16,36,F+6.1,gC,20,27,59.7,b);spoK.rotation.y=b*.62;LV.rotation.y=Math.PI*.80-k*2.0944};
// mirror
const MR=grp();HIDE.push(MR);MR.position.set(0,15.6,58.3);const MRp=grp(MR);{rb(38,1.6,42,.5,C.blk,MRp,0,-.95,-21);const m=rb(36,.5,40,.1,(()=>{const t=cv(256,256,(x,w)=>{const g=x.createLinearGradient(0,0,w,w);g.addColorStop(0,'#eef5f8');g.addColorStop(.35,'#9fb2bd');g.addColorStop(.5,'#dfeaf0');g.addColorStop(.62,'#8ba0ad');g.addColorStop(1,'#5f727e');x.fillStyle=g;x.fillRect(0,0,w,w)});const m=M('#cfd8de',{m:1,r:.2,e:.62,em:'#fff',ei:.07});m.emissiveMap=t;return m})(),MRp,0,.05,-21);const h=cyl(1.1,1.1,42,C.chrome,MRp,0,.6,0,14);h.rotation.z=Math.PI/2}
const mir=k=>MRp.rotation.x=-(.7854)*(1-k);// 0 tilted, 1 out of the way
// frosted glass
const GG=grp();HIDE.push(GG);{const s=new T.Shape();s.moveTo(-23,-14);s.lineTo(23,-14);s.lineTo(23,14);s.lineTo(-23,14);s.lineTo(-23,-14);const h=new T.Path();h.moveTo(-18.2,-12.2);h.lineTo(-18.2,12.2);h.lineTo(18.2,12.2);h.lineTo(18.2,-12.2);h.lineTo(-18.2,-12.2);s.holes.push(h);const f=me(new T.ExtrudeGeometry(s,{depth:2,bevelEnabled:true,bevelSize:.2,bevelThickness:.2,bevelSegments:1}),C.brass,GG,0,1.2,0);f.rotation.x=Math.PI/2;const g=rb(36.6,1,24.6,.1,glassM('#dfe8ec',.25,.5),GG,0,0,0);g.castShadow=false;g.renderOrder=3;for(const a of[-1,1])for(const b of[-1,1])screw(GG,a*20.6,1.6,b*12.2,2,1)}
const gPic=pic(36,24,GG,{base:'#0b0c0e'});gPic.rotation.x=Math.PI/2;gPic.position.y=.62;GG.b=[0,19.4,43.5];
// roof prism: the real cut, 22.5 degrees here and there
const PR=grp();HIDE.push(PR);const pA=24,PV=(()=>{const L=pA*1.0824,a=pA,c=Math.cos(2.7489),s=Math.sin(2.7489),P1=[a+L*c,a+L*s],P2=[L*Math.cos(1.9635),L*Math.sin(1.9635)];return{P1,P2,C:[a,a]}})();
{const a=pA,w=17.5,dr=w*.86,n=[-.3827*dr,-.9239*dr],pt=[];const add=(u,v,X)=>pt.push(V(X,v,u));for(const q of[-w,w]){add(0,0,q);add(a,0,q);add(PV.P2[0],PV.P2[1],q);add(a,a+n[1]+5.1,q);add(PV.P1[0]+n[0]+2,PV.P1[1]+n[1]+1,q)}add(a,a,0);add(...PV.P1,0);const o=me(new ConvexGeometry(pt),glassM('#9fc4cc',.05,.75),PR);o.castShadow=true;o.renderOrder=7;o.material.side=T.DoubleSide;const e=new T.LineSegments(new T.EdgesGeometry(o.geometry,12),new T.LineBasicMaterial({color:new T.Color(.9,1.05,1.1),transparent:true,opacity:.55}));e.renderOrder=8;PR.add(e)}
PR.b=[0,21.6,31.5];const ePic=pic(23,15.3,PR,{flip:1,z:36/23});ePic.position.set(0,12.3,pA+.3);
// eyepiece
const EY=grp();HIDE.push(EY);EY.b=[0,33.9,58.5];{const q=lathe([[7.4,0],[9.8,0],[9.8,5],[10.8,5.6],[10.8,8],[7.4,8],[7.4,0]],C.blk,EY,0,0,0);q.rotation.x=Math.PI/2;q.scale.x=1.4}
// body
const BD2=grp();HIDE.push(BD2);const bdR=grp(BD2),bdL=grp(BD2),bdT=grp(BD2),bdBt=grp(BD2);const le=M('#6e3a1e',{r:.56,bump:rep(leT,1.6,1.1),bs:3});
for(const[g,q]of[[bdR,1],[bdL,-1]]){rb(78,41,36,7,le,g,q*39.05,-1,68).geometry;rb(29.5,46,38,2.4,C.satin,g,q*14.8,-1,24.4);rb(30,41.6,1,.3,C.satin,g,q*15,-1,50.4)}
{rb(156.6,5,37,2.2,C.satin,bdBt,0,-24,68);rb(156.6,12,37,3.4,C.satin,bdT,0,25.4,68);const pt=[];for(const q of[-1,1]){pt.push(V(q*25,0,-5),V(q*25,0,42),V(q*25,13,-5),V(q*24,14,42),V(q*19,28,38),V(q*19,28,-4),V(q*8,38.5,6),V(q*8,38.5,14))}me(new ConvexGeometry(pt),C.satin,bdT,0,20,22);const t=cv(1024,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#15161a';x.font='900 136px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('Code With D',w/2,h/2)});const o=me(new T.PlaneGeometry(34,8.5),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.4}),bdT,0,39.6,16.75);o.rotation.y=Math.PI;o.castShadow=false;
 cyl(7.6,8,7,C.chrome,bdT,-46,34.6,68,44);for(let i=0;i<30;i++){const a=i/30*6.283;rb(.6,6,.6,.1,C.steel,bdT,-46+Math.cos(a)*8,34.4,68+Math.sin(a)*8).rotation.y=-a}cyl(9,9,1.4,C.blk,bdT,-46,31.8,68,40);cyl(8.4,8.4,5,C.satin,bdT,32,33.4,62,44);cyl(6,6,.4,C.blk,bdT,32,36,62,40);rb(12,2.4,14,.6,C.blk2,bdT,0,57.6,35)}
const BTN=grp(BD2);{cyl(3.2,3.2,5,C.chrome,BTN,0,0,0,28);cyl(5,5,2,C.steel,BTN,0,-2,0,32);BTN.b=[34,33,48]}const BST=grp();HIDE.push(BST);rb(2,76,2,.3,C.steel,BST,34,-8,48);
// the print
const PT=grp();HIDE.push(PT);rb(76,54,.6,.3,C.paper,PT);const pPic=pic(70.5,47,PT,{flip:1,z:36/70.5});pPic.position.z=.36;
// stopwatch on a little stand
const WT=grp();const wHn=[];{const g=grp(WT);const o=cyl(13,13,4.6,C.brass,g,0,0,0,64);o.rotation.x=Math.PI/2;const rm=lathe([[11.6,2],[13.6,2],[13.9,3],[13,3.8],[11.8,3.4],[11.6,2]],C.chrome,g,0,0,0);rm.rotation.x=Math.PI/2;const t=cv(512,512,(x,w)=>{x.fillStyle='#f4ecd8';x.fillRect(0,0,w,w);x.translate(w/2,w/2);for(let i=0;i<60;i++){x.save();x.rotate(i*Math.PI/30);x.fillStyle='#1b1c20';x.fillRect(i%5?-1.5:-4,-240,i%5?3:8,i%5?14:30);x.restore()}x.textAlign='center';x.textBaseline='middle';x.font='800 50px Mont';for(let i=1;i<=12;i++){const a=i*Math.PI/6;x.fillText(i,Math.sin(a)*182,-Math.cos(a)*182)}x.font='800 24px Mont';x.fillText('Code With D',0,76)});const f=me(new T.CircleGeometry(12,64),M('#fff',{map:t,r:.4}),g,0,0,2.4);f.castShadow=false;for(const[w,l,m]of[[1.1,6.4,C.blk2],[.8,9.4,C.blk2]]){const a=grp(g);rb(w,l+2,.3,.1,m,a,0,l/2-1,2.9+wHn.length*.35);wHn.push(a)}cyl(.9,.9,1.2,C.red,g,0,0,3.3,16).rotation.x=Math.PI/2;cyl(1.9,1.9,4,C.chrome,g,0,15,0,20);rb(18,3,12,1,C.wood2,WT,0,-15,0)}
// light you can see
const LYM=new T.MeshBasicMaterial({color:new T.Color(3.2,2.5,1.35),transparent:true,opacity:.62,blending:T.AdditiveBlending,depthWrite:false,fog:false}),LY=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8,1,true),LYM,120);LY.frustumCulled=false;LY.renderOrder=9;X2.add(LY);HIDE.push(LY);let lyN=0;const UP9=V(0,1,0);
const ray=(A,B,w=.16)=>{if(lyN>=120)return;const d=B.clone().sub(A),l=d.length();if(l<.05)return;dm.position.copy(A).addScaledVector(d,.5);dm.quaternion.setFromUnitVectors(UP9,d.normalize());dm.scale.set(w,l,w);dm.updateMatrix();LY.setMatrixAt(lyN++,dm.matrix)};
const way=(P,g,w)=>{let L=[],s=0;for(let i=1;i<P.length;i++){L.push(P[i].distanceTo(P[i-1]));s+=L[i-1]}let q=g*s;for(let i=1;i<P.length&&q>0;i++){const k=Math.min(1,q/L[i-1]);ray(P[i-1],P[i-1].clone().lerp(P[i],k),w);q-=L[i-1]}};
HIDE.push(HN,WT);
// ================= TIMELINE: everything is a function of time =================
const DUR=3916/FPS,HR=.5,IR0=2;
const DN=q=>V(q*8.6,11.6,2.4),UPH=V(12.5,35,4);
function pose(o={}){MAN.position.set(0,0,o.z??MZ);MN.b.position.set(0,o.by||0,0);MN.g.rotation.set(0,o.ry||0,o.rz||0);MN.arm(0,o.r||DN(1),o.rp);MN.arm(1,o.l||DN(-1),o.lp);MN.face(o.eyes||'open',o.yaw||0,o.pit||0,o.px||0,o.py||0,o.bro||0,o.mth??.15);MN.fz.position.y=7.9;MN.ts.rotation.y=.7;MN.legs.forEach((L,i)=>L.rotation.x=Math.sin((o.walk||0)+i*Math.PI)*(o.wa||0))}
const PA=z=>()=>pose({z,bro:.4,mth:.4,r:UPH,rp:V(1,.2,-.2)}),PF=()=>snap('F',PA(-250)),PN=()=>snap('N',PA(-205));
const PS=()=>smear('S',[...Array(7)].map((_,i)=>()=>pose({z:-250,eyes:'tired',yaw:-.95+i*.32,by:Math.sin(i*1.3)*.5,ry:-.12+i*.04})));
const HALO=1,up=(t,T0,d,H)=>t<T0-d?H:H*(1-io(cl((t-T0+d)/d))),on=(t,a)=>t>=a;
const shk=(t,T0,a)=>t<T0?0:a*Math.exp(-(t-T0)*13)*Math.sin((t-T0)*70);
// ---------- cameras: [t0,t1, from, looking at, fov, to, looking at, fov, focus distance?, aperture, ease]
const S9=[
[0,1.24,[0,0,-26],[0,0,0],30,[30,15,-84],[0,-3,0],32,0,9,'start'],
[1.24,3.44,[24,68,98],[1,-9,-90],44,[10,62,86],[0,-9,-90],43,300,3],
[3.44,6.47,[132,50,-72],[4,-4,32],46,[112,40,-58],[2,-3,34],45,0,9],
[6.47,7.95,[40,11,8],[0,-3,63],36,[32,8,14],[0,-3.5,63],34,0,10],
[7.95,9.2,[32,8,14],[0,-3.5,63],34,[88,38,-20],[0,-3,46],40,0,10],
[9.2,11.05,[128,72,-84],[0,-4,26],36,[104,50,-66],[0,-3,30],35,0,10],
[11.05,12.55,[60,20,-34],[7,-1,60],36,[50,14,-16],[4,-1,62],36,0,10],
[12.55,13.84,[38,7,20],[1,-3,62.5],30,[27,5,27],[1,-4,62.5],28,0,13],
[13.84,17.22,[52,-24,12],[17,-30,-130],34,[46,-26,2],[15,-29,-130],32,82,13],
[17.22,20.6,[120,50,-84],[0,0,20],40,[104,38,-64],[0,0,27],38,0,9],
[20.6,22.89,[26,10,-140],[0,15,-250],34,[18,10,-152],[0,17,-250],32,0,11],
[22.89,24.41,[30,7,16],[0,-5,62.5],30,[22,4,22],[0,-6,62.5],27,0,12],
[24.41,25.71,[54,32,-84],[0,2,-4],30,[46,24,-70],[0,1,-4],29,0,11],
[25.71,28.2,[62,15,4],[0,-3,60],36,[34,8,14],[0,-5,62],32,0,11],
[28.2,29.9,[120,50,-84],[0,0,20],40,[108,38,-62],[0,0,28],39,0,9],
[29.9,31.5,[40,10,12],[0,-5,61],33,[32,7,18],[0,-6,62],30,0,11],
[31.5,33.9,[76,38,-96],[0,3,0],33,[54,22,-72],[0,1,0],31,0,11],
[33.9,36.7,[126,46,-78],[0,0,24],41,[108,30,-52],[0,0,30],40,0,8],
[36.7,38.05,[32,7,14],[0,-5.5,62.5],30,[23,4,21],[0,-6,62.5],27,0,12],
[38.05,39.55,[52,20,-96],[0,4,-230],34,[46,18,-90],[0,6,-215],34,0,11],
[39.55,41.07,[30,7,16],[0,-5.5,62.5],30,[25,5,20],[0,-5.5,62.5],29,0,12],
[41.07,45.26,[106,40,-112],[0,5,4],38,[110,34,-80],[0,4,14],40,0,7],
[45.26,48.48,[50,26,-166],[0,2,-6],32,[40,20,-154],[0,2,-6],32,0,10],
[48.48,50.86,[86,24,-26],[0,0,50],38,[66,17,-4],[0,-1,58],36,0,9],
[50.86,53.15,[104,44,-26],[4,0,54],39,[76,24,-4],[2,0,58],36,0,9],
[53.15,55.41,[62,19,4],[2,0,60],35,[54,15,10],[1,0,60],34,0,11],
[55.41,58.3,[18,7,8],[0,-3,62.5],40,[10,5,13],[0,-3,62.5],38,0,10],
[58.3,60.5,[84,30,-8],[2,0,58],37,[66,20,4],[1,0,60],35,0,10],
[60.5,62.05,[40,11,20],[3,-1,60],31,[32,8,26],[1,-1,60],30,0,13],
[62.05,67.02,[24,7,26],[0,-2,60],32,[17,5,33],[0,-1.5,60],30,0,13],
[67.02,68.67,[22,6,16],[0,-4,62.5],36,[14,5,18],[0,-4,62.5],34,0,11],
[68.67,71.05,[-156,62,-62],[-50,-2,56],38,[-142,48,-46],[-52,-2,60],37,0,8],
[71.05,74.4,[128,82,-44],[40,3,62],35,[112,68,-26],[42,6,64],34,0,9],
[74.4,77.31,[104,72,-46],[28,4,56],38,[88,46,-28],[16,2,58],37,0,9],
[77.31,80.55,[108,62,196],[4,2,52],36,[44,32,196],[0,1,50],34,0,8],
[80.55,83.46,[24,18,190],[0,1,50],32,[4,5,150],[0,0,58],30,0,10],
[83.46,85.55,[100,54,-34],[0,6,40],38,[86,38,-16],[0,5,42],37,0,10],
[85.55,88.15,[122,52,-46],[0,6,26],41,[110,58,-22],[0,9,32],39,0,8],
[88.15,90.98,[84,24,-2],[0,3,44],36,[74,18,4],[0,3,45],35,0,10],
[90.98,94.03,[16,76,146],[0,7.5,0],43,[3,71,140],[0,8,0],42,0,4],
[94.03,97.25,[124,76,-62],[0,28,38],38,[106,60,-44],[0,32,42],36,0,9],
[97.25,99.95,[116,52,-34],[0,31,43],36,[108,44,-20],[0,32,45],35,0,9],
[99.95,101.54,[34,46,138],[0,33,57],26,[7,37,122],[0,33,58],22.5,0,11],
[101.54,104.6,[88,32,-176],[1,4,-6],36,[66,22,-150],[0,2,-6],34,0,9],
[104.6,106.55,[30,7,14],[0,-4,62.5],32,[24,5,18],[0,-4,62.5],30,0,11],
[106.55,109.5,[28,13,-108],[0,0,-12],27,[16,8,-96],[0,0,-13],25,0,11],
[109.5,111.05,[12,6,-84],[0,0,-13],22,[7,3.5,-74],[0,0,-13],20,0,12],
[111.05,112.45,[104,62,-62],[28,33,46],38,[92,54,-50],[29,33,46],35,0,10],
[112.45,114.45,[84,26,-4],[0,4,44],36,[78,22,0],[0,4,45],35,0,10],
[114.45,117.95,[60,17,4],[1,0,60],34,[50,13,12],[0,0,60],32,0,11],
[117.95,119.55,[84,26,-4],[0,4,44],36,[78,22,0],[0,4,45],35,0,10],
[119.55,122.4,[128,66,-132],[6,8,28],35,[114,54,-120],[6,8,28],34,0,9],
[122.4,125.05,[166,84,-206],[0,4,34],34,[128,48,-214],[0,4,34],32,0,8],
[125.05,127.87,[96,30,-216],[26,0,0],33,[68,12,-188],[34,-5,-60],29,0,8,'photo'],
[127.87,DUR+.01,[86,40,-236],[0,4,10],33,[0,0,-117.6],[0,0,-13.6],30,0,9,'end']];
const pj=(a,b,c)=>{const v=V(a,b,c).project(cam);return[(v.x*.5+.5)*W,(.5-v.y*.5)*H]};
const nose=z=>V(0,-29.5+46.5*1.5,z+13);
const thru=(O,L,k=F)=>V(-O.x*k/-O.z,-O.y*k/-O.z,k);// where a point of the scene ends up
function stateO(t){lyN=0;const z0=t<38.35?-250:lp(-250,-205,io(cl((t-38.45)/.75))),near=t>39;
 const sh=S9.find(s=>t<s[1])||S9[S9.length-1],i9=S9.indexOf(sh),T0=sh[0],u=cl((t-T0)/(sh[1]-T0));
 // ---- parts on the bench
 PL.visible=t<32.2;PL.position.set(0,t>31.5?90*Math.pow(cl((t-31.55)/.6),2):0,0);
 RM.visible=between(t,24.41,25.95);RM.position.set(0,0,kf(t,[[24.41,-44],[24.8,-13],[24.9,-11],[25.5,-.2],[25.62,-.2],[25.9,-50]]));RM.rotation.z=t*26;hole(t<24.8?HR:t<25.5?Math.max(HR,4.2+3.3*RM.position.z/8.6):4.2);
 WL.visible=t>3.6&&t<71.05;WL.position.y=up(t,4.12,.45,110)+shk(t,4.12,.5);
 BX.visible=t>9;for(const[g,T,dx,dy,dz]of[[bxB,9.52,0,-16,-60],[bxS,9.85,-70,0,0],[bxT,10.1,0,80,0],[bxL,10.3,0,80,0],[bxF,10.56,0,90,0]]){const k=up(t,T,.36,1);g.visible=t>T-.36;g.position.set(g.b.x+dx*k,g.b.y+dy*k,g.b.z+dz*k)}
 if(t>83.5){const k=ss(83.55,84.1,t);bxL.position.y+=90*k*k;bxL.visible=k<1}
 bScr.forEach((s,i)=>drive(s,1-cl((t-10.56-i*.1)/.22)));
 // ---- film
 FILM.visible=t>11.1;const w0=io(cl((t-73.28)/1.0))+io(cl((t-75.2)/1.15))+(t>121.7?io(cl((t-121.7)/.5)):0),TPon=t>71.1;FU.uSh.value=38*w0;FU.uMin.value=t<68.67?-40:-62;FU.uMax.value=t<11.75?lp(-40,40,io(cl((t-11.12)/.6))):TPon?300:40;
 // ---- glass and its tube
 const fz=t<42.95?0:-3.6*io(cl((t-42.95)/1.25)),inT=t>42.0;GL.visible=t>32.3&&t<128.6;GL.position.set(0,up(t,32.95,.55,70),fz);if(between(t,41.07,42.0))GL.position.z=0;
 TB.visible=t>41.3;TF.position.z=-up(t,41.72,.4,80);TF.visible=t>41.32;{const k=1-cl((t-41.95)/.85);TR.visible=t>41.9;TR.position.z=fz-k*18-(t<42.0?0:0);TR.rotation.z=-(fz/-3.6)*1.885+k*9}
 // ---- iris
 BKD.visible=t>122.95;const IRk=up(t,107.55,.4,1);IR.visible=t>107.1;IR.scale.setScalar(1);iris(t<107.1?15.6:kf(t,[[107.1,15.6],[107.55,13.6],[108.05,13.6],[108.75,6.2],[109.75,6.2],[110.1,IR0]]));
 // ---- shutter
 const SHon=t>50.9&&!between(t,55.41,58.3)&&!between(t,67.02,68.67)&&!between(t,104.6,106.55);SH.visible=SHon;SH.position.x=up(t,51.5,.55,110);const two=t>58.45;C2.g.visible=two;C2.g.position.x=up(t,59.0,.5,-90);spL.visible=true;
 let a1=-20,a2=-21;
 if(t<58.3)a1=kf(t,[[53.2,-20],[53.62,20],[54.08,20],[54.5,-20]]);
 else if(t<60.5){a1=lp(-20,20,io(cl((t-59.42)/.8)));a2=lp(-21,19.4,io(cl((t-59.64)/.8)))}
 else if(t<62.05){a1=lp(-8,14,(t-60.5)/1.55);a2=a1-6}
 else if(t<67.02){a1=lp(-4.5,2,(t-62.05)/4.97);a2=a1-2}
 else if(t<75.2){a1=20;a2=19.4}
 else if(t<77.3){const k=io(cl((t-75.2)/1.15));a1=lp(20,-20,k);a2=lp(19.4,-21,k)}
 else if(t<119.55){a1=lp(-20,20,io(cl((t-114.95)/.55)));a2=lp(-21,19.4,io(cl((t-116.72)/.55)))}
 else {a1=lp(-20,20,cl((t-119.92)/.05));a2=lp(-21,19.4,cl((t-119.97)/.05))}
 c1(a1);c2(two?a2:-26.5);
 // ---- transport
 TP.visible=t>69.2;tpC.visible=t>69.25;tpC.position.set(tpC.b[0]-up(t,69.8,.5,50),0,tpC.b[2]);tpB.visible=tpS.visible=TPon;tpB.position.x=0;{const k=up(t,71.45,.4,70);tpB.position.x=k;tpS.position.y=0;tpS.position.x=k}tpG.visible=t>71.7;tpG.position.y=up(t,72.1,.4,60);tpK.visible=t>72.3;tpK.position.y=up(t,72.78,.45,60);
 {const a=w0>=2?2+(w0-2):w0;wind(a);if(t>74.28&&t<75.15)LV.rotation.y=Math.PI*.80-2.0944*(1-ss(74.45,75.05,t));if(t>76.4)LV.rotation.y=Math.PI*.80-2.0944*(1-ss(76.5,76.95,t));if(t>121)LV.rotation.y=Math.PI*.80-2.0944*(io(cl((t-121.7)/.5))-ss(122.25,122.5,t));if(between(t,75.15,76.4))LV.rotation.y=Math.PI*.80-2.0944*(w0-1)}
 // ---- mirror, screen, prism
 const MRon=t>84.1;MR.visible=MRon&&!between(t,104.6,111.05)&&t<128.6;MR.position.y=15.6+up(t,84.62,.45,70);
 let mk=t<84.98?1-io(cl((t-84.68)/.3)):0;if(t>84.98)mk=kf(t,[[89.5,0],[89.62,1],[90.35,1],[90.5,0],[112.95,0],[113.12,1],[118.5,1],[118.68,0],[119.85,0],[119.89,1],[120.06,1],[120.11,0]]);if(t<84.68)mk=1;mir(mk);
 const GGon=t>86.3;GG.visible=GGon;GG.position.set(0,GG.b[1]+up(t,86.8,.45,70),GG.b[2]);PR.visible=t>94.9;PR.position.set(0,PR.b[1]+up(t,95.55,.6,80),PR.b[2]);EY.visible=t>98.9;EY.position.set(0,EY.b[1],EY.b[2]+up(t,99.5,.5,70));
 // ---- button, body, print
 const bod=t>122.45;const prs=kf(t,[[111.1,0],[111.42,0],[111.56,1],[119,1],[119.2,0],[119.74,0],[119.84,1],[120.2,1],[120.3,0]]);BTN.visible=t>110.8;BTN.position.set(BTN.b[0],BTN.b[1]-prs*1.9,BTN.b[2]);BST.visible=BTN.visible&&!bod;
 BD2.visible=bod;bdL.position.x=-up(t,122.95,.42,120);bdR.position.x=up(t,122.95,.42,120);bdBt.position.y=-up(t,123.3,.3,30);bdBt.visible=t>123.0;bdT.visible=t>123.2;bdT.position.y=up(t,123.72,.45,100);EY.visible=EY.visible&&(t<123||t>123.5);
 if(t>123.72){BTN.position.y=33.6}if(bod&&t<123.72)BTN.position.y=33+bdT.position.y*ss(122.5,123,t);
 WP.visible=!bod;PT.visible=t>124.4;{const k=io(cl((t-124.45)/.75));PT.position.set(lp(0,44,k),lp(-2,-8,k),lp(-10,-62,k));PT.rotation.set(.04,Math.PI-.42*k-.1+.03*Math.sin(t*1.3),.05*k);PT.scale.setScalar(.35+.65*k);if(t>127.87)PT.visible=false}
 // ---- watch
 WT.visible=between(t,13.84,17.22);WT.position.set(30,-45.5,-68);WT.rotation.y=.26;wHn[1].rotation.z=-(t-13.84)*(t<15.5?5:9);wHn[0].rotation.z=-(t-13.84)*(t<15.5?5:9)/12-.6;
 // ---- the man
 {const o={z:z0,by:Math.sin(t*2.1)*.15,bro:.4,mth:.4,r:UPH.clone().add(V(Math.sin(t*5)*1.2,0,0)),rp:V(1,.2,-.2)};
  if(t<1.9)o.by=0;if(between(t,13.84,17.22)){o.eyes='tired';o.r=DN(1);o.mth=.1;o.bro=-.5;o.yaw=.35*Math.sin((t-13.84)*3.4)}
  if(between(t,20.6,24.4)){o.r=DN(1);o.eyes='tired';o.bro=-.6;o.mth=kf(t,[[20.6,.1],[20.95,1.5],[21.5,1.4],[21.75,.1]]);o.yaw=t<21.75?.1:.85*Math.sin((t-21.75)*8.5)*ss(21.72,21.95,t);o.pit=t<21.7?-.12:0}
  if(between(t,38.05,39.55)){o.walk=(t-38.45)*12;o.wa=.45*ss(38.4,38.5,t)*(1-ss(39.1,39.25,t))}
  if(between(t,90.98,94.03)){const k=back(cl((t-91.9)/.3));o.r=DN(1).lerp(V(15,38,4),cl(k,0,1.1)).add(V(Math.sin(t*9)*2*cl(k),0,0))}
  if(between(t,101.54,104.6)){o.eyes='tired';o.r=V(5,24.5,9)}
  pose(o);MAN.position.y=up(t,1.86,.42,150)+shk(t,1.86,.6);MAN.visible=t>1.4}
 // ---- hand
 HN.visible=false;const hnd=(X,Y,Z,rx,ry,rz,s)=>{HN.visible=true;HN.position.set(X,Y,Z);HN.rotation.set(rx,ry,rz);HN.scale.setScalar(s)};
 if(between(t,11.05,12.1)){const k=io(cl((t-11.12)/.6)),o=ss(11.78,12.05,t);hnd(lp(-36,22,k)-o*62,-2+o*5,61.6-o*16,-.5,2.5,-1.0,1)}
 if(between(t,42.8,44.5)){const k=io(cl((t-42.95)/1.25)),a=lp(2.1,.8,k),o=(1-ss(42.8,42.95,t))*60+ss(44.22,44.5,t)*80;hnd(Math.cos(a)*23.6,Math.sin(a)*23.6+o,fz-8,-.25,3.4,(a-1.571)*.3,1.0)}
 if(between(t,45.26,50.86)){const o=kf(t,[[45.26,0],[46.78,0],[47.1,1],[47.5,1],[47.85,0],[48.6,0],[50.2,1],[50.86,1]]);const e=t<48?io(o):o;const q9=[-16,-33,-36,0,3.14,.8,1.6];hnd(q9[0]+e*80,q9[1]+e*45,q9[2],q9[3],q9[4],q9[5],q9[6])}
 if(between(t,111.05,112.45))hnd(34,lp(70,36,io(cl((t-111.08)/.32)))-prs*1.9,48,...([-.2,3.3,.3]),.95);
 // ---- what the light does
 const bur=t<24.8?.0035:t<32.2?lp(.0035,.062,cl((plR-HR)/3.7)):t<32.95?.2:t<38.45?0:t<42.95?.032*cl((z0+250)/45):.032*cl(1+fz/3.6);
 const src=near?PN():t>22.5&&t<24.5?PS():PF(),smr=between(t,21.7,24.45);
 const lk=kf(t,[[4.85,0],[5.5,1]]);wPic.u.tI.value=src;wPic.u.uBlur.value=.0035;wPic.u.uGain.value=.85*lk;wPic.visible=t<11.75;
 const Rs=plR,hol=t<32.2?lp(.0,.55,cl((Rs-HR)/3.7)):.9;let live=0;
 if(t>32.95)live=.85;else if(t>12.9)live=between(t,31.5,32.95)?0:t<24.8?.05*ss(12.9,13.4,t):hol;
 if(between(t,45.26,48.48))live=.85*ss(.3,.9,cl((HN.position.x+13)/60));
 if(MRon)live=mk>.5?.85:0;if(t>109.9&&t<119.55)live*=.75;if(between(t,101.5,109.9)&&t<106.6)live=0;if(t>122.4)live=0;
 FU.tI.value=src;FU.uBlur.value=bur;FU.uK.value=SHon?1:0;FU.uWin.value.set(SHon?(two?Math.max(-21,a2):-21):-21,SHon?a1:21);if(!SHon)FU.uWin.value.set(-21,21);
 // what stays on the film: [from, to, left, right exposure]
 let ra=[-18,18,0,0],ta=src,rb9=[-18,18,0,0];const full=e=>[-19,19,e,e];
 if(t<20.6)ra=full(.04+.3*Math.pow(ss(13.1,20.6,t),1.2)*ss(12.94,13.2,t)-.04*(t<12.94));else if(t<24.41){ta=PS();ra=full(.75)}else if(t<31.5){ra=full(.75*ss(26,30,t)*0)}
 else if(between(t,48.48,50.86)){ta=PN();ra=full(.2+3.1*ss(49.1,50.3,t));live=.5*ss(48.6,49.6,t)}
 else if(between(t,53.15,55.41)){ta=PN();const k=t<54.08?cl((t-53.25)/.3)*.7:.7;ra=[-18,t<53.62?a1:18,k*1.5,k*.5]}
 else if(between(t,55.41,58.3)){ta=PN();ra=[-19,19,2.35,.28];live=0}
 else if(between(t,58.3,60.5)){ta=PN();ra=[-19,Math.max(-19.5,a2),.95,.95]}
 else if(between(t,60.5,67.02)){ta=PN();ra=[-19,a2,.95,.95]}
 else if(t>=67.02&&t<101.5){ta=PN();ra=full(1);live=t<84?0:live}
 else if(between(t,104.6,106.56)){ta=PN();ra=full(.9+2.6*ss(104.7,105.7,t));live=0}
 if(t>=77.31&&t<89.4)ra=[0,0,0,0];if(t>=89.4&&t<101.5)ra=[0,0,0,0];
 if(between(t,114.4,119.55)){ta=PN();ra=[-19,Math.max(-19.5,a2),.95,.95]}
 if(SHon&&t<68)live*=1;FU.tA.value=ta;FU.tB.value=ta;FU.uRA.value.set(...ra);FU.uRB.value.set(...rb9);FU.uLive.value=live;if(t>=77.31&&t<121)FU.uSh.value=0;
 const gk=(MRon&&mk<.05?1:0)*(t>86.85?ss(86.9,87.3,t):0);gPic.u.tI.value=src;gPic.u.uGain.value=.95*gk*(t>109.9?.6:1);ePic.u.tI.value=src;ePic.visible=t>99.3;ePic.u.uGain.value=ss(99.3,99.8,t)*gk*(t>109.9?.6:1);pPic.u.tI.value=PN();pPic.u.uGain.value=.95;
 // ---- rays
 if(between(t,5.55,9.2)){const k=ss(5.6,6.3,t)*1.0;for(const y of[41,-27])for(const X of[0]){const O=V(X,y,-250);way([O,V(0,0,0),thru(O,0,F+.6)],k,.2)}}
 if(between(t,17.5,20.6)){const O=V(0,30,-250);way([O,V(0,0,0),thru(O)],ss(17.4,18.2,t),.1)}
 if(between(t,28.2,31.5)){const O=V(0,31,-240),k=ss(28.2,29.1,t);for(let i=0;i<14;i++){const a=i/14*6.283,L=V(Math.cos(a)*4,Math.sin(a)*4,0),P=L.clone().sub(O).multiplyScalar(F/-O.z+1).add(O);way([O,L,P],k,.13)}}
 if(between(t,33.9,36.7)){const O=V(0,31,-240),k=ss(33.9,35.6,t),P=thru(O);for(let j=0;j<2;j++)for(let i=0;i<[8,14][j];i++){const a=i/[8,14][j]*6.283,q=[7.5,15][j];way([O,V(Math.cos(a)*q,Math.sin(a)*q,0),P],k,.13)}}
 if(between(t,39.55,41.07)&&0){}
 if(between(t,85.55,88.15)||between(t,112.45,112.95)){const k=ss(85.6,87.0,t);for(const O of[V(0,34,-195)]){const P=thru(O);for(const q of[-11,0,11]){const L=V(0,q,fz),d=P.clone().sub(L),s=(-42.7-(L.y-L.z))/(d.y-d.z),h=L.clone().addScaledVector(d,s);way([O,L,h,V(P.x,19.9,42.7+P.y)],k,.2)}}}
 if(between(t,97.25,101.54)){const g=(z,y,X)=>V(X,21.6+y,31.5+z);const pt=[V(3,-16,43.5),g(12,0,3),g(12,28.2,6),g(11.7,28.2,-6),g(-4.6,12,-3),g(24,12,-3),g(70,12,-3)],kk=kf(t,[[97.27,0],[97.8,2],[98.0,2],[98.3,3],[98.55,4],[98.95,5],[99.5,6]]);const n=Math.floor(kk);for(let i=0;i<Math.min(6,n);i++)ray(pt[i],pt[i+1],.17);if(n<6)ray(pt[n],pt[n].clone().lerp(pt[n+1],kk-n),.17)}
 if(between(t,101.54,104.6))for(let i=0;i<16;i++){const a=i/16*6.283+.2,O=V(Math.cos(a)*13+30,Math.sin(a)*13+36,-190);way([O,V(Math.cos(a)*14,Math.sin(a)*14,-8)],ss(102.7,103.5,t),.2)}
 // ---- camera
 {const e=sh[10],k=e==='start'?io(cl((t-.5)/.74)):e==='end'?io(cl(u*1.06)):lp(u,io(u),.55),P=sh[2].map((v,i)=>lp(v,sh[5][i],k)),G=sh[3].map((v,i)=>lp(v,sh[6][i],k));let fv=lp(sh[4],sh[7],k);
  const j=[1.86,4.12,9.85,10.1,10.56,32.95,41.72,51.5,59,69.8,71.45,72.78,84.62,86.8,95.55,99.5,107.5,122.95,123.72].reduce((a,T)=>a+shk(t,T,.35),0)+shk(t,113.12,.5)+shk(t,118.68,.6)+shk(t,89.62,.6)+shk(t,119.89,.5);const D=Math.hypot(P[0]-G[0],P[1]-G[1],P[2]-G[2])/110;
  cam.position.set(P[0]+(e?0:Math.sin(t*.9)*.25*D),P[1]+(e?0:Math.sin(t*1.3+1)*.2*D)+j*D,P[2]);cam.fov=fv;cam.near=P[2]<-25&&Math.abs(P[0])<1?4:2;cam.updateProjectionMatrix();cam.lookAt(...G);cam.updateMatrixWorld();dofU.value.set(sh[8]||cam.position.distanceTo(V(...G)),sh[9],0)}
 // ---- lamps
 const day=ss(2.5,2.62,t)*.93+.07+(between(t,2.55,2.7)?-.25*Math.sin((t-2.55)*80):0),sw=between(t,13.84,17.22)?(t-13.84)/3.38:0;
 spot.intensity=5.2*day*(between(t,101.54,104.6)?1+1.1*ss(102.9,103.4,t):1)*(sw?.35+.85*Math.abs(Math.sin(sw*Math.PI*3+.6)):1);spot.position.set(sw?100*Math.cos(sw*Math.PI*3+.4):75,105,-95);
 const inside=[3.44,13.84,17.22,20.6,22.89].length;let Lm=1,En=1;if(between(t,3.44,9.2)){const k=ss(4.5,5.1,t)*(t>8.3?1-ss(8.4,9.1,t):1);Lm=1-.9*k;En=1-.72*k}
 if(between(t,12.55,13.84)||between(t,22.89,24.41)){Lm=.5;En=.7}if(between(t,25.71,31.5)||between(t,33.9,38.05)||between(t,39.55,41.07)){Lm=.4;En=.6}if(between(t,60.5,68.67)||between(t,48.48,50.86)||between(t,85.55,88.15)||between(t,104.6,106.55)){Lm=.5;En=.7}if(between(t,97.25,101.54)){Lm=.45;En=.7}if(between(t,60.5,67.02)){Lm=.25;En=.5}
 if(between(t,77.31,83.46)){Lm=.8;En=1.1}
 sun.intensity=3.6*Lm;scene.environmentIntensity=En;
 const ctr=t<1.24?[0,0,0]:between(t,1.24,3.44)||between(t,20.6,22.89)||between(t,38.05,39.55)?[0,-10,-120]:between(t,90.98,94.03)?[0,-10,-70]:[6,0,20];sunAt(between(t,68.67,71.05)?110:ctr[2]<-50?190:i9>=S9.length-4?140:95,ctr)}
function finish(){for(let i=lyN;i<120;i++)LY.setMatrixAt(i,hide);LY.instanceMatrix.needsUpdate=true}
// ================= WORDS ON SCREEN =================
function nm(t,a,b,s,size=86){const k=back(cl((t-a)/.22))*cl((b-t)/.12);if(k<=0)return;x.save();x.translate(W/2,236);x.scale(k,k);x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';const w=Math.min(960,x.measureText(s).width+96),h=size*1.55;x.fillStyle='rgba(12,13,17,.82)';x.beginPath();x.roundRect(-w/2,-h/2,w,h,h/2);x.fill();x.lineWidth=5;x.strokeStyle='#e7b02c';x.stroke();x.fillStyle='#fff';x.fillText(s,0,size*.05,w-60);x.restore()}
function hudO(t){for(const[a,b,s,z]of[[.44,1.24,'Pinhole'],[11.74,13.7,'Film'],[32.7,34.9,'Lens'],[42.4,45.1,'Focus'],[51.34,53.1,'Shutter'],[71.38,74.3,'Film Advance',78],[84.64,86.6,'Reflex Mirror',78],[86.8,88.1,'Focusing Screen',72],[95.55,97.2,'Pentaprism'],[107.45,110.8,'Aperture']])nm(t,a,b,s,z);
 nm(t,62.9,67,'1/1000 s');
 if(between(t,64.9,67)){const k=ss(64.9,65.3,t),X=C1.l.position.x-.65,A=pj(X-2,9,60),B=pj(X,9,60),q=pj(X-1,9,60),y=640;x.save();x.globalAlpha=k;x.strokeStyle='#ffd35a';x.lineWidth=7;x.lineCap='round';x.beginPath();for(const X9 of[A[0],B[0]]){x.moveTo(X9,y-34);x.lineTo(X9,y+34)}x.moveTo(A[0],y);x.lineTo(B[0],y);x.stroke();if(t>65.89)num('2 mm',y-108,104,'#ffd35a',cl(q[0],240,W-240));x.restore()}
 if(between(t,92.5,94)){const k=back(cl((t-92.57)/.2));const h=pj(15*1.5,-29.5+38*1.5,-201),g=thru(V(22,27,-205),0),s=pj(g.x,20.2,42.7+g.y);x.save();x.lineWidth=8;x.strokeStyle='#ffd35a';for(const[P,r9]of[[h,62],[s,62]]){x.beginPath();x.arc(P[0],P[1],r9*Math.max(0,k),0,7);x.stroke()}x.restore()}}
window.frame=function(f){const t=f/FPS;state(t);finish();draw(t,f);hud(t);
 const i=words.findLastIndex(w=>w[0]<=t+.02);if(i>=0){const w=words[i],end=(words[i+1]?.[0])??w[0]+w[1]+.3;if(t<Math.min(end,w[0]+w[1]+.5)){const n=Math.round((t-w[0])*FPS),k=[.8,1.03,1.07,1.04,1.01][Math.max(0,n)]??1;x.save();x.translate(W/2,H*.717);x.scale(k,k);x.font='104px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.45)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeStyle='#111216';x.lineWidth=20;x.strokeText(w[2],0,0);x.shadowColor='transparent';x.fillStyle='#fff';x.fillText(w[2],0,0);x.restore()}}
 x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()};
function draw(t,f){nfU.value.set(cam.near,cam.far);const h=Math.tan(cam.fov*Math.PI/360);tU.value.set(h*W/H,h);r.setRenderTarget(RT);r.clear();r.render(scene,cam);pass(aoM,aoR);pass(dfM,dfR);pass(brM,b1);blM.uniforms.a.value=b1.texture;blM.uniforms.d.value.set(1.4/270,0);pass(blM,b2);blM.uniforms.a.value=b2.texture;blM.uniforms.d.value.set(0,1.4/480);pass(blM,b1);fnU.uF.value=f;pass(fin,null);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(r.domElement,0,0)}

// ================= FROM FILM TO THE POCKET: the parts of the second half =================
const ng=()=>{const g=grp();g.visible=false;return g};
const tx=(w,h,f)=>{const t=cv(w,h,f);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t};
const label=(s,o={})=>{const k=label.c??={},key=s+JSON.stringify(o);return k[key]??=tx(o.w||256,o.h||256,(x,w,h)=>{if(o.bg){x.fillStyle=o.bg;x.fillRect(0,0,w,h)}x.fillStyle=o.c||'#fff';x.font=`900 ${o.s||110}px Mont`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,w/2,h/2+4)})};
const flat=(w,h,t,p,X=0,Y=0,Z=0,k=1)=>{const o=me(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,fog:false,color:new T.Color(k,k,k)}),p,X,Y,Z);o.castShadow=o.receiveShadow=false;return o};
// pictures for the digital half: the man closer to the camera
const ZD=-150,CRP=[.5,.655,.536,.5];
const snD=(k,p)=>{if(!SN[k]){SN[k]=mkI();p();spot.target.position.z=ZD;capture(SN[k]);spot.target.position.z=-250}return SN[k].texture};
const WV=[...Array(8)].map((_,i)=>snD('W'+i,()=>{const a=i/8*6.283;pose({z:ZD,bro:.5,mth:.55,r:UPH.clone().add(V(Math.sin(a)*2.6-1.5,Math.cos(a)*.3-2,0)),rp:V(1,.2,-.2),by:Math.sin(a)*.12,yaw:Math.sin(a)*.05})}));
const SHUT=snD('SHUT',()=>pose({z:ZD,eyes:'shut',bro:.5,mth:.3,r:UPH.clone().add(V(-1.5,-2,0)),rp:V(1,.2,-.2)}));
const live=t=>WV[Math.floor(((t*1.15)%1)*8)];
// a picture you can look at the right way up
const photoM=(frag,un={},o={})=>new T.ShaderMaterial({side:T.DoubleSide,transparent:!!o.tr,uniforms:{tI:{value:WV[0]},uC:{value:new T.Vector4(...CRP)},uT:{value:0},...un},vertexShader:'varying vec2 q;varying vec3 n;varying vec3 vv;void main(){q=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vv=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:`varying vec2 q;varying vec3 n;varying vec3 vv;uniform sampler2D tI;uniform vec4 uC;uniform float uT;vec3 im(vec2 p){return texture(tI,uC.xy+(p-.5)*uC.zw).rgb;}${frag}`});
// ---------- the counter on top of the film camera
const DL=ng();DL.position.set(-46,31.4,68);const dlD=grp(DL);{cyl(14.6,15,3,C.steel,DL,0,1.5,0,64);cyl(13.4,13.4,8,C.blk,dlD,0,4.6,0,64);for(let i=0;i<48;i++){const a=i/48*6.283;rb(.7,5.4,.8,.15,C.blk2,dlD,Math.cos(a)*13.5,4.9,Math.sin(a)*13.5).rotation.y=-a}
 const t=tx(1024,1024,(x,w)=>{x.fillStyle='#101114';x.fillRect(0,0,w,w);x.translate(w/2,w/2);for(let i=0;i<=36;i++){x.save();x.rotate(i*6.283/40);x.fillStyle=i===36?'#ff5a3c':'#f4efe2';const b=i%4===0;x.fillRect(-(b?5:3),-488,b?10:6,b?62:36);if(b){x.font=`800 ${i===36?96:74}px Mont`;x.textAlign='center';x.fillText(i,0,-345)}x.restore()}x.fillStyle='#3a3c42';x.beginPath();x.arc(0,0,215,0,7);x.fill();x.fillStyle='#e9e4d6';x.font='800 44px Mont';x.textAlign='center';x.fillText('Code',0,-18);x.fillText('With D',0,34)});
 const d=me(new T.CircleGeometry(13.1,64),M('#fff',{map:t,r:.42}),dlD,0,8.66,0);d.rotation.x=-Math.PI/2;d.castShadow=false;const rg=lathe([[13.2,8.2],[14.5,8.2],[14.6,9],[13.6,9.4],[13.2,8.8],[13.2,8.2]],C.chrome,DL,0,0,0);const a=rb(2.2,1.4,5,.3,C.red,DL,0,9.6,-15.4);a.rotation.x=-.1}
// ---------- darkroom tray
const TY=ng();TY.position.set(0,-61,0);const enam=M('#e9e6dd',{r:.25});{rb(128,2,172,1,enam,TY,0,1,0);for(const q of[-1,1]){const a=rb(4,18,176,1.8,enam,TY,q*64,9,0);a.rotation.z=-q*.16;const b=rb(132,18,4,1.8,enam,TY,0,9,q*87);b.rotation.x=q*.16}for(const q of[-1,1])rb(5,2.4,182,1.2,M('#2a3a66',{r:.3}),TY,q*66,18,0),rb(136,2.4,5,1.2,M('#2a3a66',{r:.3}),TY,0,18,q*90)}
const prM=photoM(`uniform float uDev,uRed;void main(){vec2 w=vec2(sin(q.y*19.+uT*2.1)+sin(q.x*13.-uT*1.6),cos(q.x*17.+uT*1.9))*.0016;vec2 b=min(q,1.-q);float bd=step(.035,b.x*.72)*step(.035,b.y);vec3 c=im((q-.5)*1.05+.5+w);float l=dot(c,vec3(.3,.6,.1));float k=smoothstep(l*.75,l*.75+.55,uDev*1.45);vec3 pa=vec3(.80,.78,.72);vec3 g=mix(vec3(l),c,1.-uRed);vec3 o=mix(pa,mix(pa,g,k),bd);float ca=.5+.5*sin(q.x*31.+uT*1.7+sin(q.y*23.+uT*1.3)*2.);o*=.93+.12*ca*ca;o*=mix(vec3(1.),vec3(1.15,.10,.05),uRed);gl_FragColor=vec4(o,1.);}`,{uDev:{value:0},uRed:{value:1}});
const PRT=grp(TY);{const o=me(new T.PlaneGeometry(108,76,1,1),prM,PRT);o.rotation.x=-Math.PI/2;o.castShadow=false}
const liqT=rep(cv(256,256,(x,w)=>{x.fillStyle='#808080';x.fillRect(0,0,w,w);for(let i=0;i<260;i++){const v=rnd(i,4)>.5?255:0,a=rnd(i,1)*w,b=rnd(i,2)*w,q=8+rnd(i,3)*26;for(const dx of[0,w,-w])for(const dy of[0,w,-w]){const g=x.createRadialGradient(a+dx,b+dy,0,a+dx,b+dy,q);g.addColorStop(0,`rgba(${v},${v},${v},.16)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(0,0,w,w)}}},false),2.2,3);const liqM=M('#3a1712',{r:.06,e:1.0,tr:true,op:.20,bump:liqT,bs:5});liqM.depthWrite=false;{const o=me(new T.PlaneGeometry(126,170),liqM,TY,0,12.5,0);o.rotation.x=-Math.PI/2;o.castShadow=false;o.renderOrder=5}
const TNG=grp(TY);for(const q of[-1,1]){const g=grp(TNG);const a=rb(3.2,1.1,96,.5,C.chrome,g,0,0,48);a.rotation.x=0;const b=rb(5,2.2,11,.9,M('#c8362c',{r:.5}),g,0,0,2);g.position.y=q*1.4;g.rotation.x=-q*.035}
// ---------- the image sensor
const SE=ng();SE.position.set(0,0,62.4);const seM=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tI:{value:WV[0]},uBlur:{value:0},uG:{value:0},uGr:{value:1}},vertexShader:'varying vec2 p;varying vec3 n;varying vec3 vv;varying vec3 wp;void main(){p=position.xy;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vv=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec2 p;varying vec3 n;varying vec3 vv;uniform float uG,uGr;${SMP}void main(){vec3 N=normalize(n),E=normalize(vv);float d=abs(dot(N,E));vec2 g=abs(fract(p*2.)-.5);float w=fwidth(p.x*2.)+.001;float ln=max(smoothstep(.42-w,.42+w,g.x),smoothstep(.42-w,.42+w,g.y));float ph=p.x*.16+p.y*.10+d*7.;vec3 ir=.5+.5*cos(6.283*(ph*.35+vec3(0.,.33,.67)));ir=mix(vec3(dot(ir,vec3(.33))),ir,.62);vec3 c=mix(vec3(.035,.05,.075),ir*vec3(.20,.26,.34),(.30+.4*pow(1.-d,1.3))*(1.-.85*step(.01,uG)));c=mix(c,c*.25+vec3(.02,.03,.04),ln*uGr*clamp(1.2-w*2.5,0.,1.));float hl=pow(max(0.,1.-abs(p.x*.05+p.y*.03+E.x*1.4-.3)),9.);c+=ir*hl*.3*(1.-.8*step(.01,uG));c+=smp(vec2(-p.x,p.y)*vec2(-1.,1.))*uG;gl_FragColor=vec4(c,1.);}`});
{const die=me(new T.PlaneGeometry(36,24),seM,SE,0,0,0);die.rotation.y=0;die.castShadow=false;rb(44,32,3,.5,M('#25272e',{r:.55}),SE,0,0,1.65);for(const q of[-1,1]){rb(38.4,1,1,.2,M('#15161a',{r:.5}),SE,0,q*12.6,-.1);rb(1,26,1,.2,M('#15161a',{r:.5}),SE,q*18.7,0,-.1)}
 rb(52,42,1.5,.6,M('#14532f',{r:.5}),SE,0,0,3.9);const n=new T.InstancedMesh(new T.BoxGeometry(1,2.2,.5),C.brass,76),m2=new T.InstancedMesh(new T.CylinderGeometry(.11,.11,3.4,6),C.brass,76);SE.add(n,m2);for(let i=0;i<76;i++){const q=i%2?1:-1,X=-18.5+Math.floor(i/2);put(n,i,true,X,q*17.4,3,1);put(m2,i,true,X,q*14.5,.1,1,1,1,q*.35)}
 const t=label('Code With D',{w:512,h:96,s:64,c:'#e8e4cf'});for(const[w9,X,Y]of[[3,-23,-6],[3,-23,2],[2.4,23,5],[2.4,23,-3]])rb(w9,5,1.6,.3,C.blk2,SE,X,Y,2.6);for(const a of[-1,1])for(const b of[-1,1])cyl(1.5,1.5,1.7,C.brass,SE,a*23.5,b*18.5,3.9,18).rotation.x=Math.PI/2}
// ---------- the squares, close up: 72 x 48 of them, holding the real picture
const PG=ng(),PY=430;PG.position.y=PY;const NX=72,NY=48,CP=10;
const cT=new T.WebGLRenderTarget(NX,NY,{type:T.UnsignedByteType,depthBuffer:false});
pass(mat(`uniform sampler2D a;uniform vec4 c;void main(){vec3 s=vec3(0.);for(int i=0;i<5;i++)for(int j=0;j<5;j++)s+=texture(a,c.xy+(u+(vec2(float(i),float(j))-2.)/5./vec2(${NX}.,${NY}.)-.5)*c.zw).rgb;s/=25.;s*=1.15;s=clamp((s*(2.51*s+.03))/(s*(2.43*s+.59)+.14),0.,1.);o=vec4(pow(s,vec3(1./2.2)),1.);}`,{a:{value:WV[0]},c:{value:new T.Vector4(...CRP)}}),cT);
const CD=new Uint8Array(NX*NY*4);r.readRenderTargetPixels(cT,0,0,NX,NY,CD);const px9=(i,j)=>[0,1,2].map(k=>CD[(j*NX+i)*4+k]),lum=c=>Math.round(.299*c[0]+.587*c[1]+.114*c[2]),bay=(i,j)=>(i+j)%2?1:(i%2?2:0);
const cD=new T.DataTexture(CD.slice(),NX,NY);cD.minFilter=cD.magFilter=T.NearestFilter;cD.needsUpdate=true;
const dgT=(()=>{const S=56,t=tx(NX*S,NY*S,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='800 25px Mont';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){x.fillStyle='#fff';x.fillText(lum(px9(i,j)),(i+.5)*S,(NY-1-j+.5)*S+1)}});t.colorSpace=T.NoColorSpace;return t})();
const bdU={tC:{value:cD},tN:{value:dgT},uL:{value:0},uN:{value:0},uB:{value:0},uF9:{value:0},uDim:{value:0},uO:{value:new T.Vector2(36,30)},uS:{value:0},uLn:{value:1}};
const bdM=new T.ShaderMaterial({uniforms:bdU,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform sampler2D tC,tN;uniform float uL,uN,uB,uF9,uDim,uS,uLn;uniform vec2 uO;float h9(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 g=q*vec2(${NX}.,${NY}.),id=floor(g),l=abs(fract(g)-.5);float h=h9(id);vec3 c=texture(tC,(id+.5)/vec2(${NX}.,${NY}.)).rgb;float Y=dot(c,vec3(.299,.587,.114));
 float d=length(id-uO);float on=smoothstep(h*.7,h*.7+.3,uL),nm=smoothstep(0.,.18,uN-h*.35-d*.012);
 float odd=mod(id.x+id.y,2.),bl=(1.-odd)*mod(id.x,2.),rd=(1.-odd)*(1.-bl);vec3 ch=vec3(rd,odd,bl);float raw=dot(c,ch);
 vec3 gray=vec3(pow(Y,2.2)),bay=pow(raw,2.2)*(ch*1.25+.04),ful=pow(c,vec3(2.2));
 vec3 o=mix(gray,bay,uB);float fw=uF9*64.;o=mix(o,ful,smoothstep(fw,fw-5.,d)*step(.001,uF9));o=o*1.02+.004;
 if(uS>.5){o=vec3(.30)*step(abs(id.y-uO.y),.1)*step(abs(id.x-uO.x),1.1);on=uL;nm=0.;}
 vec3 si=vec3(.016,.02,.032)*(1.-.5*max(l.x,l.y));o=mix(si,o,on);o*=1.-uDim*smoothstep(1.2,3.2,d);
 float a=texture(tN,q).a*nm*(1.-smoothstep(.035,.075,fwidth(g.x))*.9);float fa=smoothstep(.03,.07,fwidth(g.x));o=mix(o,vec3(pow(smoothstep(.16,.90,Y),2.3)*1.05)*on,fa*(1.-uB));o=mix(o,Y>.52?vec3(.0):vec3(1.5),a*.95);
 float w=fwidth(g.x);float ln=smoothstep(.44-w,.44+w,max(l.x,l.y));o=mix(o,o*.35,ln*uLn*clamp(1.25-w*9.,0.,1.));gl_FragColor=vec4(o,1.);}`});
const BRD=me(new T.PlaneGeometry(NX*CP,NY*CP),bdM,PG);BRD.castShadow=false;
const WLS=grp(PG);{const m=M('#aab0b8',{m:1,r:.4,rm:nT2});const a=new T.InstancedMesh(new T.BoxGeometry(1,NY*CP,2.6),m,NX+1),b=new T.InstancedMesh(new T.BoxGeometry(NX*CP,1,2.6),m,NY+1);a.castShadow=b.castShadow=a.receiveShadow=b.receiveShadow=true;WLS.add(a,b);for(let i=0;i<=NX;i++)put(a,i,true,(i-NX/2)*CP,0,1.3,1);for(let j=0;j<=NY;j++)put(b,j,true,0,(j-NY/2)*CP,1.27,1);a.frustumCulled=b.frustumCulled=false}
for(const q of[-1,1]){rb(NX*CP+40,16,12,2,M('#1c1e24',{r:.5}),PG,0,q*(NY*CP/2+9),0);rb(16,NY*CP+4,12,2,M('#1c1e24',{r:.5}),PG,q*(NX*CP/2+9),0,0)}
const cw=(i,j,z=0)=>V((i-NX/2+.5)*CP,PY+(j-NY/2+.5)*CP,z);
// beams of one colour
const beam=c=>{const o=new T.Mesh(new T.CylinderGeometry(3.3,3.3,1,28,1,true),new T.MeshBasicMaterial({color:new T.Color(c),transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));o.rotation.x=Math.PI/2;o.visible=false;o.renderOrder=9;PG.add(o);return o};
const BM=[beam('#ff2418'),beam('#22ff3a'),beam('#2a55ff')],BN=[0,1,2].map(()=>{const o=flat(8.6,8.6,label('140',{s:112}),PG,0,0,.5,1.6);o.visible=false;return o});
// coloured glass, one over every square
const TI=[35,49],TLN=TI[0]*TI[1],TLM=new T.MeshStandardMaterial({color:'#fff',roughness:.08,metalness:0,transparent:true,opacity:.58,envMapIntensity:1.5,emissive:'#fff',emissiveIntensity:.0,depthWrite:false});const TL=new T.InstancedMesh(new RoundedBoxGeometry(9.1,9.1,2.4,3,.6),TLM,TLN);TL.castShadow=false;TL.frustumCulled=false;TL.renderOrder=6;TL.visible=false;PG.add(TL);
const TC=[new T.Color('#ff1d12'),new T.Color('#16e03a'),new T.Color('#1a4cff')];
const tile=(n,O)=>{const a=n%TI[0]-17,b=Math.floor(n/TI[0])-18;return[O[0]+a,O[1]+b]};
// chips that carry a number
const chip=(w=8.2)=>{const g=grp(PG);const b=rb(w,w,1.3,.6,M('#22242b',{r:.35}),g);const f=flat(w*.92,w*.92,label('?'),g,0,0,.72,1.4);g.f=f;g.b=b;g.visible=false;return g};
const chipC=['#e0281c','#169c34','#2350e0'].map(c=>M(c,{r:.3})),chipD=M('#2a2d35',{r:.4});const CH=[chip(),chip(),chip()],NB=[...Array(8)].map(()=>chip(6.6));
// ---------- the screen on the back
const SCR=ng();SCR.position.set(0,-3,88.6);const scM=photoM(`uniform sampler2D tN;uniform float uNum,uIm,uOn;void main(){vec2 g=q*vec2(36.,24.);vec2 zq=(q-.5)*.34+vec2(.5,.63);float d=texture(tN,zq).a;vec3 o=vec3(.006,.008,.012);float rw=1.-q.y;o+=vec3(.25,1.,.45)*d*step(rw,uNum)*.9*step(.001,uNum);float k=step(rw,uIm);vec3 c=im(q)*1.15;o=mix(o,c,k);o+=vec3(.5,1.,.7)*smoothstep(.02,.0,abs(rw-uIm))*step(.001,uIm)*step(uIm,.999);o*=uOn;vec3 E=normalize(vv),N=normalize(n);float f=pow(1.-abs(dot(N,E)),4.);o+=vec3(.10,.12,.15)*f;gl_FragColor=vec4(o+.008,1.);}`,{tN:{value:dgT},uNum:{value:0},uIm:{value:0},uOn:{value:1}});
{rb(70,48,5,2,C.blk,SCR,0,0,0);rb(66,44,1,.4,M('#050608',{r:.12}),SCR,0,0,2.4);const o=me(new T.PlaneGeometry(61.5,41),scM,SCR,0,0,3.0);o.castShadow=false;o.receiveShadow=false}
const SCP=grp(SCR);{rb(30,7,16,1.2,C.blk,SCP,0,-47.5,-2);cyl(2.6,2.6,24,C.chrome,SCP,0,-35,-2,20)}
// ---------- the camera without a mirror
const ML=ng();const mlB=grp(ML),mlF=grp(ML),mlH=grp(ML),mlR=grp(ML);{rb(122,58,1,.45,le,mlB,0,-2,-.5);rb(122.4,9,1,.45,C.satin,mlB,0,31,-.5);rb(122.4,5,1,.45,C.satin,mlB,0,-33,-.5);
 cyl(27,28,4,C.satin,mlF,0,-2,-1,64).rotation.x=Math.PI/2;cyl(24,24,3,C.chrome,mlF,0,-2,-3,64).rotation.x=Math.PI/2;const k=iris(5),tr=TR.clone();tr.position.set(0,-2,-4);tr.rotation.set(0,0,0);tr.visible=true;tr.traverse(o=>{if(o.material===BKD.material)o.visible=true});mlF.add(tr);const gl=GL.clone();gl.visible=true;gl.position.set(0,-2,-7);gl.scale.setScalar(.95);mlF.add(gl);tr.children.filter(o=>o.isGroup).forEach(o=>o.visible=false);const di=me(new T.RingGeometry(5.5,19,48),M('#3a3d44',{m:.9,r:.5}),mlF,0,-2,-12);di.rotation.y=Math.PI;const bb=me(new T.CircleGeometry(19.4,40),new T.MeshBasicMaterial({color:'#07080b'}),mlF,0,-2,-5);bb.rotation.y=Math.PI;
 const pt=[];for(const q of[-1,1])pt.push(V(q*25,0,-2),V(q*25,0,-50),V(q*19,20,-46),V(q*19,20,-6),V(q*9,29,-30),V(q*9,29,-14));me(new ConvexGeometry(pt),C.satin,mlH,0,35,0);
 const t=tx(1024,256,(x,w,h)=>{x.fillStyle='#15161a';x.font='900 136px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('Code With D',w/2,h/2)});const o=me(new T.PlaneGeometry(30,7.5),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.4}),mlF,-38,31,-.6);o.rotation.y=Math.PI;o.castShadow=false;
 cyl(3.6,3.6,3,C.chrome,mlR,44,37,-12,28);cyl(7,7,4,C.blk2,mlR,-44,37,-12,40);for(let i=0;i<30;i++){const a=i/30*6.283;rb(.6,3.8,.6,.1,C.blk,mlR,-44+Math.cos(a)*7,37,-12+Math.sin(a)*7)}}
const mlD=(D,h)=>{mlB.scale.z=D;mlF.position.z=-D;mlH.scale.set(1,Math.max(.001,h),D/52);mlH.visible=h>.01;mlR.position.z=D>30?-D/2+12:0};
const CAS=ng();{const c=tpC.clone();c.position.set(0,0,0);c.visible=true;c.rotation.y=2.2;CAS.add(c)}
// the camera of a phone, out of its phone
const MOD=ng();{rb(12,12,5,.9,C.blk2,MOD,0,0,2.5);rb(11,11,1,.3,C.steel,MOD,0,0,-.1);const a=lathe([[2.9,0],[4.9,0],[4.9,2.2],[4.3,2.9],[2.9,1.6],[2.9,0]],C.blk,MOD,0,0,-.4);a.rotation.x=-Math.PI/2;const g=me(new T.SphereGeometry(2.9,24,16),M('#0c1426',{r:.05,e:2.4}),MOD,0,0,-.4);g.scale.z=.45;const f=rb(6,22,.35,.1,M('#c98a2c',{m:.7,r:.45}),MOD,0,-15,5);f.rotation.x=0;rb(8,4,1.4,.4,C.blk2,MOD,0,-26,4.8);for(let i=0;i<5;i++)rb(.45,18,.1,0,M('#7a4b12',{r:.5}),MOD,-2+i,-14.5,4.78)}
// ---------- phone and pocket
const PK=ng(),PHN=grp(PK);const LX=17,LY9=50;{const s=new T.Shape(),a=36,b=76,c=11;s.moveTo(-a+c,b);s.lineTo(a-c,b);s.quadraticCurveTo(a,b,a,b-c);s.lineTo(a,-b+c);s.quadraticCurveTo(a,-b,a-c,-b);s.lineTo(-a+c,-b);s.quadraticCurveTo(-a,-b,-a,-b+c);s.lineTo(-a,b-c);s.quadraticCurveTo(-a,b,-a+c,b);
 const fr=me(new T.ExtrudeGeometry(s,{depth:6,bevelEnabled:true,bevelSize:.9,bevelThickness:.9,bevelSegments:3,curveSegments:16}),C.satin,PHN,0,0,0);const bk=me(new T.ExtrudeGeometry(s,{depth:.4,bevelEnabled:true,bevelSize:.1,bevelThickness:.3,bevelSegments:2,curveSegments:16}),M('#1f5f63',{r:.22,m:.1,e:1.2}),PHN,0,0,-1.5);
 const pl=rb(31,31,2.6,1.2,M('#25282f',{m:.6,r:.35}),PHN,LX,LY9,-2.4);const L=grp(PHN);L.position.set(LX+0,LY9,-3.7);const a9=lathe([[5,0],[5,1.2],[7.6,2.6],[9.6,2.8],[10.4,2.2],[10.6,0]],C.chrome,L);a9.rotation.x=-Math.PI/2;const nt=tx(1024,1024,(x,w)=>{x.fillStyle='#0d0e11';x.fillRect(0,0,w,w);x.fillStyle='#d9d4c6';x.font='700 58px Mont';x.textAlign='center';const s='CODE WITH D · ';for(let k=0;k<2;k++)[...s].forEach((c,i)=>{x.save();x.translate(w/2,w/2);x.rotate((k+i/s.length)*Math.PI);x.fillText(c,0,-392);x.restore()})});const g=new T.RingGeometry(4.9,7.7,64);const o=me(g,M('#fff',{map:nt,r:.35}),L,0,0,-1.25);o.rotation.y=Math.PI;
 // the little hole it all started with
 const sh=new T.Shape();sh.absarc(0,0,5.1,0,Math.PI*2,false);const h=new T.Path();h.absarc(0,0,.5,0,6.2832,true);sh.holes.push(h);me(new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false,curveSegments:48}),M('#b4b8be',{m:1,r:.58,rm:(()=>{const q=rep(brT,.03,.03);q.offset.set(.5,.3);return q})()}),L,0,0,-.6);const b9=me(new T.CircleGeometry(5,32),new T.MeshBasicMaterial({color:'#020203'}),L,0,0,.4);b9.rotation.y=Math.PI;
 const fl=cyl(2.2,2.2,.6,M('#fff4d0',{r:.3,em:'#ffe9b0',ei:.4}),PHN,LX-11.5,LY9+11.5,-3.9,20);fl.rotation.x=Math.PI/2;
 const t=label('Code With D',{w:1024,h:160,s:120,c:'#dfeeea'});const n9=flat(40,6.25,t,PHN,0,4,-2.0,.75);n9.rotation.y=Math.PI;PHN.L=L}
const denT=cv(512,512,(x,w)=>{x.fillStyle='#2c4568';x.fillRect(0,0,w,w);for(let i=-64;i<128;i++){x.strokeStyle=i%2?'rgba(150,178,214,.34)':'rgba(10,20,44,.45)';x.lineWidth=2.6;x.beginPath();x.moveTo(i*8,0);x.lineTo(i*8+w,w);x.stroke()}for(let i=0;i<5200;i++){const v=rnd(i,4);x.fillStyle=v>.5?'rgba(205,222,244,.16)':'rgba(8,14,32,.2)';x.fillRect(rnd(i,1)*w,rnd(i,2)*w,2,2+rnd(i,3)*9)}});
const denM=(a,b)=>{const t=rep(denT,a,b);return M('#dfe6f2',{map:t,bump:t,bs:2.2,r:.88,e:.6,side:T.DoubleSide})};
{const bulge=(X,Y)=>-7.5*ss(50,30,Math.abs(X))*ss(18,-22,Y)*ss(-150,-90,Y)*1.25+Math.sin(X*.05+Y*.09)*1.1+Math.sin(X*.11-Y*.05)*.6;
 const g=new T.PlaneGeometry(330,420,60,70);{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-(Math.sin(p.getX(i)*.035)*2+Math.sin(p.getY(i)*.05+p.getX(i)*.02)*1.6));g.computeVertexNormals()}me(g,denM(9,11.4),PK,0,0,15);
 const TOP=X=>2-9*Math.pow(Math.abs(X)/56,2.2)*-1-4,NXx=70,NYy=60,P=[],U=[],I=[];for(let j=0;j<=NYy;j++)for(let i=0;i<=NXx;i++){const X=-58+116*i/NXx,top=TOP(X),Y=top-(150+top)*j/NYy,e=Math.max(ss(50,58,Math.abs(X)),ss(-138,-150,Y));P.push(X,Y,lp(-6+bulge(X,Y),12.5,e));U.push(X/36,Y/36);if(i<NXx&&j<NYy){const a=j*(NXx+1)+i;I.push(a,a+1,a+NXx+1,a+1,a+NXx+2,a+NXx+1)}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();me(G,denM(1,1),PK);
 // hem, seams, rivets
 const at=(X,Y)=>{const e=Math.max(ss(50,58,Math.abs(X)),ss(-138,-150,Y));return lp(-6+bulge(X,Y),12.5,e)};
 const pth=[...Array(41)].map((_,i)=>{const X=-57+114*i/40;return V(X,TOP(X),at(X,TOP(X)))});me(new T.TubeGeometry(new T.CatmullRomCurve3(pth),80,1.5,8),denM(8,.4),PK);
 const stM=M('#e0913a',{r:.7}),L=[];const line=f=>{for(let i=0;i<400;i++){const q=f(i);if(!q)break;L.push(q)}};
 for(const o of[5,9.5])line(i=>{const X=-55+i*2.6;return X>55?null:[X,TOP(X)-o,0]});for(const q of[-1,1])for(const o of[3.5,7.5])line(i=>{const Y=-4-i*2.6;return Y<-146?null:[q*(58-o),Y,1.571]});
 const st=new T.InstancedMesh(new T.CapsuleGeometry(.42,1.3,3,6),stM,L.length);st.castShadow=true;PK.add(st);L.forEach((q,i)=>put(st,i,true,q[0],q[1],at(q[0],q[1])-.45,1,1,1,0,0,q[2]?0:1.571));
 for(const q of[-1,1]){const X=q*52,Y=TOP(X)-7;const c=cyl(2.9,3.2,1.4,M('#c0703a',{m:1,r:.35}),PK,X,Y,at(X,Y)-.8,28);c.rotation.x=Math.PI/2;cyl(1.2,1.2,1.9,M('#8a4a24',{m:1,r:.4}),PK,X,Y,at(X,Y)-.8,16).rotation.x=Math.PI/2}}
HIDE.push(DL,TY,SE,PG,SCR,ML,CAS,MOD,PK);
// ================= THE SECOND HALF'S TIMELINE, and the first half on the new recording =================
const TMAP=await (await fetch('tmap.json')).json(),T1=115.6,N9=4668;
const o9=T=>{for(const K of TMAP)if(T<K[K.length-1][0]){for(let i=1;i<K.length;i++)if(T<K[i][0])return Math.min(lp(K[i-1][1],K[i][1],(T-K[i-1][0])/(K[i][0]-K[i-1][0])),K[K.length-1][1]-.002)}return 127.855};
const OLD=[PL,RM,WL,BX,FILM,GL,TB,SH,TP,MR,GG,PR,EY,BD2,BST,PT,WT,HN,MAN,BD,RAIL],NEW=[DL,TY,SE,PG,SCR,ML,CAS,MOD,PK];
const SUNC=new T.Color('#ffe9cc'),REDC=new T.Color('#ff2a14');
const TBLE=X2.children.find(o=>o.geometry?.parameters?.width===1500);
function clear9(){OLD.forEach(o=>o.visible=false);lyN=0;scene.environmentIntensity=1;sun.intensity=3.6;spot.intensity=0;sun.color.copy(SUNC);sunAt(95,[6,0,20])}
// one camera move: from, looking at, fov, to, looking at, fov
function cm(T,a,b,P,G,f,P2,G2,f2,o={}){const u=cl((T-a)/(b-a)),k=o.k!==undefined?o.k:lp(u,io(u),.55),L=(p,q)=>p.map((v,i)=>lp(v,q[i],k)),p=L(P,P2),g=L(G,G2),D=Math.hypot(p[0]-g[0],p[1]-g[1],p[2]-g[2])/110,h=o.hand??1;cam.position.set(p[0]+Math.sin(T*.9)*.25*D*h,p[1]+Math.sin(T*1.3+1)*.2*D*h+(o.j||0)*D,p[2]);cam.fov=lp(f,f2,k);cam.near=o.near||2;cam.updateProjectionMatrix();cam.lookAt(...g);cam.updateMatrixWorld();dofU.value.set(o.fd||cam.position.distanceTo(V(...g)),o.ap??9,0)}
const lights=(s,e,ext=95,ctr=[6,0,20],dir)=>{sun.intensity=3.6*s;scene.environmentIntensity=e;sunAt(ext,ctr,dir)};
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);
// the square whose colour gets worked out: a red one on the vest's edge
const O9=[32,22],oc=px9(...O9);const GN=[[1,0],[-1,0],[0,1],[0,-1]],BNb=[[1,1],[-1,1],[1,-1],[-1,-1]];const gv=GN.map(q=>px9(O9[0]+q[0],O9[1]+q[1])[1]),bv=BNb.map(q=>px9(O9[0]+q[0],O9[1]+q[1])[2]),GA=avg(gv),BA=avg(bv);
function setChip(c,s,m,k=1){c.f.material.map=label(String(s),{s:String(s).length>2?112:140});c.b.material=m;c.scale.setScalar(Math.max(.001,k));c.visible=k>.01}
const pop9=(T,a,d=.24)=>back(cl((T-a)/d));
function screenOn(T,im=1,num=0,on=1){scM.uniforms.tI.value=live(T);scM.uniforms.uIm.value=im;scM.uniforms.uNum.value=num;scM.uniforms.uOn.value=on;scM.uniforms.uT.value=T}
// the open camera with the sensor in it
function openCam(T,mk){stateO(99.9);lyN=0;FILM.visible=TP.visible=false;c1(20);c2(-21);C2.g.visible=true;mir(mk);SE.visible=true;SCR.visible=true;SCR.position.set(0,-3,82);SCP.visible=true;gPic.u.uGain.value=ePic.u.uGain.value=0;iris(9)}
function dig(T){
 clear9();
 if(T<117.85){// ---- thirty-six and it is over
  stateO(124.2);PT.visible=false;DL.visible=true;const n=36*Math.pow(cl((T-115.95)/1.3),1.25),q=Math.floor(n)+ss(.35,.95,n-Math.floor(n)),e=shk(T,117.25,1.2);dlD.rotation.y=(n>=36?36:q)*6.283/40+e*.02;
  lights(1,1,110,[-20,20,60]);cm(T,T1,117.85,[-18,104,196],[-42,36,64],28,[-34,96,138],[-45,37,66],27,{ap:8,j:e*.3})}
 else if(T<121.2){// ---- developing
  const red=T<120.05?1:0;TY.visible=true;prM.uniforms.tI.value=SHUT;prM.uniforms.uT.value=T;prM.uniforms.uDev.value=ss(118.05,119.85,T);prM.uniforms.uRed.value=red;
  PRT.position.set(Math.sin(T*1.5)*1.2,10+Math.sin(T*2.2)*.35,Math.cos(T*1.2)*1);PRT.rotation.y=.04*Math.sin(T*1.1);liqT.offset.set(T*.045,Math.sin(T*.8)*.05);TNG.position.set(38+Math.sin(T*1.5)*1.6,15.5+Math.sin(T*2.2)*.5,26);TNG.rotation.set(-.42,.62,0);
  const fl=red?1:1+.5*Math.exp(-(T-120.05)*9);lights(red?.42:.62*fl,red?.10:.75*fl,130,[0,-60,0],[60,150,-50]);if(red)sun.color.copy(REDC);
  const k=ss(119.5,120.6,T);cm(T,117.85,121.2,[22,150,150],[4,-50,6],38,[3,76,50],[-1,-50,-10],31,{ap:6,k:lp(.22*cl((T-117.85)/1.9),1,k)})}
 else if(T<122.08){// ---- out with the film
  stateO(79.2);RAIL.visible=true;const k=Math.pow(cl((T-121.42)/.42),2);FILM.position.x=-k*260;TP.position.x=-k*260;FU.uSh.value=-k*60;FU.uLive.value=0;FU.tA.value=PN();
  cm(T,121.2,122.08,[84,48,190],[2,0,52],36,[66,38,182],[0,0,52],35,{ap:8})}
 else if(T<124.2){// ---- in with the sensor
  stateO(84.05);FILM.visible=TP.visible=SH.visible=MR.visible=false;FILM.position.x=TP.position.x=0;SE.visible=true;seM.uniforms.uG.value=0;const y=up(T,122.5,.36,70)+shk(T,122.5,.5);SE.position.y=y;SE.rotation.z=-up(T,122.5,.36,.25);
  lights(.8,1.15);const k=ss(122.8,124.2,T);cm(T,122.08,124.2,[74,22,-2],[0,1,60],34,[7,3.2,50.5],[1.2,.4,62.4],24,{ap:8,k,j:shk(T,122.5,.35)})}
 else if(T<136.05||T>=136.05&&T<140.72){pix(T)}
 else if(T<143){// ---- the screen on the back
  stateO(124.2);PT.visible=FILM.visible=false;tpB.visible=tpC.visible=tpS.visible=tpG.visible=false;SCR.visible=true;SCP.visible=false;const k=up(T,141.12,.38,90);SCR.position.set(0,-3,88.6+k);SCR.rotation.y=0;
  screenOn(T,ss(141.95,142.5,T)*(T>141.95),ss(141.2,141.85,T));lights(.75,1,120,[0,0,70],[70,140,110]);
  cm(T,140.72,143,[70,46,330],[2,6,80],36,[26,18,300],[0,3,88],34.5,{ap:7,j:shk(T,141.12,.4)})}
 else if(T<145.92){// ---- what is the mirror for?
  const mk=kf(T,[[143,1],[144.68,1],[144.84,0],[145.5,0],[145.62,1]]);openCam(T,mk);screenOn(T,1,0,mk>.5?1:.0);seM.uniforms.tI.value=live(T);seM.uniforms.uG.value=mk>.5?.55:0;if(mk>.95)for(const q of[-9,0,9]){const O=V(q*.6,26,-190);way([O,V(q,q*.4,0),V(-O.x*F/190+0,-26*F/190,62)],1,.16)}
  lights(.85,1,120,[0,0,50],[130,130,40]);if(T<144.6)cm(T,143,144.6,[134,50,222],[4,2,72],35,[140,48,186],[4,3,66],35,{ap:6});else{lights(.8,1,110,[0,10,40]);cm(T,144.6,145.92,[104,34,-52],[0,6,40],38,[122,62,-44],[0,16,40],38,{ap:7,j:shk(T,144.82,.3)+shk(T,145.62,.3)})}}
 else if(T<148.05){// ---- out with the mirror, and the glass above it
  openCam(T,1);screenOn(T,1);seM.uniforms.tI.value=live(T);seM.uniforms.uG.value=.5;const a=Math.pow(cl((T-146.05)/.42),2),b=Math.pow(cl((T-146.95)/.5),2),c=Math.pow(cl((T-147.12)/.5),2);
  mir(lp(1,.55,ss(146.0,146.2,T)));MR.position.x=a*150;MR.position.y=15.6+a*26;MR.rotation.y=-a*.7;MR.visible=a<1;for(const[o,k]of[[PR,b],[EY,b],[GG,c]]){o.position.y+=k*130;o.visible=k<1}PR.rotation.z=b*.3;
  lights(.8,1,110,[0,10,40]);cm(T,145.92,148.05,[122,62,-44],[0,16,40],38,[108,44,-30],[0,6,42],37,{ap:7})}
 else if(T<149.45){// ---- it got thin
  const k=pop9(T,148.5,.34),D=lp(64,22,T<148.5?0:k),h=1-ss(148.42,148.66,T);ML.visible=true;ML.position.set(0,-26,20);ML.scale.setScalar(1);ML.rotation.set(0,0,0);mlD(D,h);
  lights(1,1,110,[0,-10,0]);cm(T,148.05,149.45,[206,70,-196],[-12,-14,-10],37,[176,54,-206],[-4,-20,0],35,{ap:7,j:shk(T,148.56,.5)})}
 else if(T<151.95){// ---- smaller, smaller, smaller
  const s=T<149.64?1:T<150.8?lp(1,.56,pop9(T,149.64)):T<151.23?lp(.56,.30,pop9(T,150.8)):lp(.30,.1,pop9(T,151.23,.12)),m=T>151.33;ML.visible=!m;mlD(22,0);ML.scale.setScalar(s);ML.position.set(0,-62+35.5*s,0);ML.rotation.set(0,0,0);
  CAS.visible=true;CAS.position.set(-58,-61.6+22.5,16);MOD.visible=m;MOD.scale.setScalar(pop9(T,151.33,.22)*1.0);MOD.position.set(0,-55.5,0);MOD.rotation.set(.0,0,0);
  const k=T<149.64?0:T<150.8?.30*io(cl((T-149.64)/.7)):T<151.23?.30+.25*io(cl((T-150.8)/.42)):.55+.45*io(cl((T-151.23)/.6));
  lights(1,1,80,[-20,-50,0]);cm(T,149.45,151.95,[120,34,-214],[-16,-30,0],36,[26,-36,-66],[-2.5,-57,0],30,{ap:6,k,j:shk(T,149.7,.35)+shk(T,150.86,.3)+shk(T,151.33,.3)})}
 else{// ---- into the pocket, and back to the beginning
  TBLE.visible=false;PK.visible=true;PK.position.set(0,0,0);const y=T<152.62?128*(1-Math.pow(cl((T-151.98)/.64),1.7)):0;PHN.position.set(0,-22+y+shk(T,152.62,.8),2.5);PHN.rotation.z=.05*(1-cl((T-151.98)/.64));PHN.rotation.x=0;
  const L=[LX,LY9-22,-1.2],kx=8,k=T<153.55?0:io(cl((T-153.55)/1.75));lights(1,.95,110,[0,0,0]);
  const a=[-46,46,-236],b=[L[0],L[1],L[2]-.6-26];cm(T,0,1,a.map((v,i)=>v*(i===2?lp(1,.93,cl((T-151.95)/1.6)):1)),[4,6,0],37,b,[L[0],L[1],L[2]],30,{k,hand:1-k,ap:lp(7,9,k)})}
}
// ---------- the squares
function pix(T){
 PG.visible=true;scene.fog.near=2000;scene.fog.far=4000;const U=bdU;U.uDim.value=0;U.uS.value=0;U.uB.value=0;U.uF9.value=0;U.uLn.value=1;U.uO.value.set(35,30);U.uL.value=2;U.uN.value=2;WLS.scale.z=1;WLS.visible=true;BM.forEach(b=>b.visible=false);BN.forEach(b=>b.visible=false);CH.forEach(c=>c.visible=false);NB.forEach(c=>c.visible=false);TL.visible=false;
 const L=(s,e,c)=>lights(s,e,90,[c.x,c.y,c.z],[70,120,110]);
 if(T<129.95){// light falls in, every square says how much
  const c=cw(35,30);U.uL.value=cl((T-124.95)/1.25);U.uN.value=T<126.2?0:(T-126.2)*1.1;const k=T<127.75?0:io(cl((T-127.75)/1.45));WLS.scale.z=lp(1,.25,k);
  L(lp(.55,.3,k),lp(.55,.35,k),c);const rn=(1-ss(126.1,126.9,T))*ss(124.4,124.9,T);if(rn>0)for(let i=0;i<112;i++){const p=(T*1.9+rnd(i,3))%1,n=Math.floor(T*1.9+rnd(i,3)),a=35+Math.round((rnd(i+n*131,1)-.5)*11),b=31+Math.round((rnd(i+n*77,2)-.5)*20),y=lum(px9(a,b))/255;if(rnd(i+n*19,4)>y*1.15)continue;const z=130*(1-p);ray(cw(a,b,z+1),cw(a,b,z+lp(6,16,rn)),.34*rn)}
  cm(T,124.2,127.75,[c.x+24,c.y-76,112],[c.x,c.y+4,2],36,[c.x+8,c.y-52,108],[c.x,c.y+2,0],35,{ap:5});
  if(k>0){const a=cam.position.toArray(),q=lp(0,1,k),D=Math.exp(lp(Math.log(121),Math.log(880),q));const dir=V(lp(8,0,k),lp(-54,0,Math.pow(k,.6)),108).normalize().multiplyScalar(D),g=V(lp(c.x,-4,k),lp(c.y+2,PY,k),0);cam.position.copy(g).add(dir);cam.fov=lp(35,34,k);cam.updateProjectionMatrix();cam.lookAt(g);cam.updateMatrixWorld();dofU.value.set(D,lp(5,1,k),0)}}
 else if(T<132.4){// red, green, blue: all the same to it
  const c=cw(12,12);U.uO.value.set(12,12);U.uS.value=1;U.uN.value=0;const on=[130.15,130.5,130.85];U.uL.value=ss(130.2,131,T);BM.forEach((b,i)=>{const k=ss(on[i],on[i]+.3,T),q=cw(11+i,12);b.visible=k>0;const l=150;b.position.set(q.x,q.y-PY,l/2+150*(1-k)+.4);b.scale.set(1,l,1);b.material.opacity=.42*k});BN.forEach((n,i)=>{const q=cw(11+i,12),k=pop9(T,131.42+i*.07);n.visible=T>131.42+i*.07;n.position.set(q.x,q.y-PY-1,8);n.rotation.x=.55;n.scale.setScalar(Math.max(.01,k))});
  L(.4,.5,c);cm(T,129.95,132.4,[c.x+14,c.y-66,66],[c.x,c.y+5,5],38,[c.x+4,c.y-50,70],[c.x,c.y+4,5],35,{ap:5})}
 else{// coloured glass on every one of them
  const O=O9,c=cw(...O);U.uO.value.set(...O);TL.visible=true;const wave=[134.5,134.92,135.38];const near=T>136.05;if(near)U.uF9.value=T>139.72?Math.pow(cl((T-139.72)/.72),1.7)*.85+.001:0;
  for(let n=0;n<TLN;n++){const[a,b]=tile(n,O),h=bay(a,b),first=a===O[0]&&b===O[1],d=Math.hypot(a-O[0],b-O[1]),t0=first?133.55:wave[h]+d*.016+rnd(n,5)*.05;const ok=a>=0&&b>=0&&a<NX&&b<NY&&T>t0-.34;let z=4.4+up(T,t0,.34,46);
   let s=1;if(near){const g9=T>138.6?ss(138.65+.1,138.95,T)*(1-ss(139.6,139.9,T)):0;if(d<1.5&&!first&&g9>0)z+=3*g9;if(T>139.72){const fw=U.uF9.value*64;s=Math.max(.001,1-ss(d-2,d+1,fw))}}
   const q=cw(a,b);put(TL,n,ok&&s>.01,q.x,q.y-PY,z,s);if(!TL.done)TL.setColorAt(n,TC[h])}
  TL.instanceMatrix.needsUpdate=true;if(!TL.done){TL.instanceColor.needsUpdate=true;TL.done=1}
  U.uB.value=ss(135.5,136.0,T);if(!near){L(.55,.75,c);cm(T,132.4,136.05,[c.x+28,c.y-64,86],[c.x,c.y+2,5],36,[c.x-8,c.y-76,128],[c.x,c.y+5,2],36,{ap:5,j:shk(T,133.55,.15)})}
  else{// one square knows one colour, and asks its neighbours for the rest
   U.uB.value=1;U.uN.value=0;U.uDim.value=ss(136.1,136.6,T)*.75*(1-ss(139.7,140.0,T));
   const gone=1-ss(139.72,139.92,T),at=i=>V(c.x+(i-1)*9.6,c.y-PY+12,24);
   CH.forEach((h,i)=>{h.position.copy(at(i));h.rotation.x=.62;if(i===0)setChip(h,oc[0],chipC[0],pop9(T,136.78)*gone);else{const go=139.55+i*.06,kn=T>go;setChip(h,kn?[0,GA,BA][i]:'?',kn?chipC[i]:chipD,(kn?pop9(T,go,.2)*.25+.75:pop9(T,137.72+i*.09))*gone)}});
   [...GN,...BNb].forEach((q,i)=>{const h=NB[i],w=cw(O[0]+q[0],O[1]+q[1]),g=i<4?1:2,t0=138.66+(g-1)*.34+(i%4)*.05,k=pop9(T,t0)*(1-ss(139.6,139.8,T));h.position.set(w.x,w.y-PY,11.2);h.rotation.x=.3;setChip(h,i<4?gv[i]:bv[i-4],chipC[g],k);
    const u=cl((T-t0-.18)/.34);if(u>0&&T<139.66){const A=w.clone().setZ(12),B=at(g).add(V(0,PY,0)),Mx=A.clone().lerp(B,.5).add(V(0,2,9)),f=s=>A.clone().multiplyScalar((1-s)*(1-s)).addScaledVector(Mx,2*s*(1-s)).addScaledVector(B,s*s);for(let j=0;j<7;j++){if(j/7<u)ray(f(j/7),f(Math.min(u,(j+1)/7)),.10)}}});
   L(.5,.7,c);cm(T,136.05,140.5,[c.x+10,c.y-66,104],[c.x,c.y+4,6],36,[c.x+2,c.y-54,104],[c.x,c.y+4,7],34,{ap:4,k:ss(136.05,139.4,T)});
   if(T>139.7){const k=io(cl((T-139.75)/.93)),D=Math.exp(lp(Math.log(118),Math.log(860),k));const g=V(lp(c.x,-4,k),lp(c.y+4,PY,k),lp(7,0,k));WLS.scale.z=lp(1,.2,k);cam.position.copy(g).add(V(lp(2,0,k),lp(-58,0,Math.pow(k,.6)),97).normalize().multiplyScalar(D));cam.lookAt(g);cam.updateMatrixWorld();dofU.value.set(D,lp(4,1,k),0)}}}
}
function state(T){NEW.forEach(o=>o.visible=false);scene.fog.near=420;scene.fog.far=1300;sun.color.copy(SUNC);RAIL.visible=BD.visible=TBLE.visible=true;FILM.position.x=TP.position.x=0;MR.position.x=0;MR.rotation.y=0;PR.rotation.z=0;if(T<T1)stateO(o9(T));else dig(T)}
const NM=[[116.4,117.8,'36 Exposures',78],[118.3,120.9,'Film Developing',74],[122.6,124.15,'Image Sensor',78],[124.7,127.5,'Pixels'],[130.2,132.3,'Photodiode',84],[134.5,136.0,'Bayer Filter',80],[138.75,140.6,'Demosaicing',80],[141.1,142.9,'LCD Screen',80],[148.5,149.4,'Mirrorless',84],[151.4,151.9,'Camera Module',74]];
function hud(T){if(T<T1)hudO(o9(T));else for(const[a,b,s,z]of NM)nm(T,a,b,s,z);
 if(between(T,T1,117.85)){const n=Math.floor(36*Math.pow(cl((T-115.95)/1.3),1.25)+1e-6);if(n>0)num(`${n} / 36`,430,n>=36?150*(1+.18*Math.exp(-(T-117.25)*9)):132,n>=36?'#ff6a4a':'#ffd35a')}}
pose({});PF();PN();PS();window.state=state;window.hud=hud;window.N9=N9;window.D9={scene,sun,PHN,PK,cam,T,draw,x};window.ready=true;
