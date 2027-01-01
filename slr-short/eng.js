import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import {NOISE} from './glsl.js';
import {HAND} from './hand.js';
//UTIL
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
