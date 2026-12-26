import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {NOISE} from './glsl.js';
import {build,M,U,cv} from './city.js';
const W=1080,H=1920,FPS=30;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,rnd=(i,s=0)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
const words=await (await fetch('vo.json')).json();
await Promise.all(['80px Bukra','900 80px Mont','700 80px Mont'].map(f=>document.fonts.load(f,'سA')));
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.outputColorSpace=T.LinearSRGBColorSpace;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,W/H,.5,6000);
const city=build(scene);
const sun=new T.DirectionalLight('#ffe2ae',2.75);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;scene.add(sun,sun.target);
const hemi=new T.HemisphereLight('#b9b4f2','#c98f7a',1.35);scene.add(hemi);
const pl=new T.PointLight('#ff8a3a',0,0,1.2);pl.position.set(0,14,0);scene.add(pl);
// ---------- sky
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
// ---------- ice
const iceG=new RoundedBoxGeometry(30,30,30,14,2.6),ice0=iceG.attributes.position.array.slice();
const iceU=`{float e=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);float cr=abs(vn(vLP*.16+3.)-.5);float cr2=abs(vn(vLP*vec3(.09,.3,.11)+9.)-.5);
 diffuseColor.rgb=mix(vec3(.10,.42,.70),vec3(.25,.62,.82),smoothstep(.42,.46,fbm(vLP*.075)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.27,.56),.7*smoothstep(.58,.62,fbm(vLP*.1+20.)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,1.,1.),.85*(step(cr,.006)+step(cr2,.004)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.93,1.),smoothstep(.5,.56,e));
 float bub=vn(vLP*1.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.99,1.),smoothstep(.86,.88,bub));}`;
const iceE=`{float b=smoothstep(9.,0.,vWP.y-7.);float n=fbm(vLP*.2+vec3(0.,uTime,0.));totalEmissiveRadiance+=vec3(.0,.03,.05)+uHeat*(vec3(.75,.17,.02)*smoothstep(.45,.5,b*(.6+n*.8))+vec3(.5,.35,.08)*smoothstep(.78,.82,b*(.6+n*.8)));}`;
const ice=new T.Mesh(iceG,M('#ffffff',{amt:0,frag:iceU,efrag:iceE}));ice.castShadow=ice.receiveShadow=true;scene.add(ice);
function shapeIce(m,t){const p=iceG.attributes.position.array;for(let i=0;i<p.length;i+=3){let x=ice0[i],y=ice0[i+1],z=ice0[i+2];const h=(y+15)/30,a=Math.atan2(z,x);
  const rid=Math.sin(a*9+Math.sin(a*4)*2)*.5+Math.sin(a*17+1)*.3;let k=1-.42*m*Math.pow(h,1.3)+.16*m*(1-h)*(1-h)-m*.12;k+=rid*.05*m*(1-h*.4);const top=1-.74*m;let Y=h*30*top+Math.sin(x*.4+z*.3)*1.2*m*h;const rr=lp(1,1/Math.max(1,Math.hypot(x,z)/17),m*.75);p[i]=x*k*rr;p[i+1]=Y;p[i+2]=z*k*rr}iceG.attributes.position.needsUpdate=true;iceG.computeVertexNormals()}
// ---------- rig (hook + sling)
const rig=new T.Group();scene.add(rig);{const C=city.C,b=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.2),m);o.position.set(x,y,z);o.castShadow=true;rig.add(o);return o};
 const cyl=(a,c,rad,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...c),o=new T.Mesh(new T.CylinderGeometry(rad,rad,A.distanceTo(B),10),m);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());o.castShadow=true;rig.add(o)};
 for(const s of[-1,1]){b(3,31.6,1,C.org,s*9,15,15.3);b(3,31.6,1,C.org,s*9,15,-15.3);b(3,1,31.6,C.org,s*9,30.4,0);b(1,31.6,3,C.org,s*15.3,15,0);cyl([s*9,31,9],[0,48,0],.45,C.blk);cyl([s*9,31,-9],[0,48,0],.45,C.blk)}
 b(7,8,5,C.yel,0,52,0);b(7.4,1.6,5.4,C.blk,0,52,0);cyl([-1.6,56,0],[-1.6,400,0],.4,C.blk);cyl([1.6,56,0],[1.6,400,0],.4,C.blk);}
// ---------- pulses into the CPU
const pulse=new T.InstancedMesh(new T.BoxGeometry(1,1,1),M('#ffb52e',{em:'#ff8a10',ei:1.5,amt:0}),160);pulse.frustumCulled=false;scene.add(pulse);
// ---------- water
const wU={uT:U.time,uR:{value:-20},uLev:{value:.6},uCrest:{value:0},uSun:{value:new T.Vector3()},uDusk:skyU.uDusk};
const waterG=new T.PlaneGeometry(420,420,300,300);waterG.rotateX(-Math.PI/2);
const WF=`uniform float uT,uR,uLev,uCrest;${NOISE}
float sd(vec2 p){vec2 q=abs(p)-vec2(12.);return length(max(q,0.))+min(max(q.x,q.y),0.)-5.;}
float front(vec2 p){float a=atan(p.y,p.x);return uR*(1.+.0)+smoothstep(-6.,25.,uR)*(9.*(vn(vec3(p*.055,uT*.4))-.5)+5.*(vn(vec3(p*.17,uT*.8))-.5))+ (1.-smoothstep(-6.,25.,uR))*3.*(vn(vec3(p*.25,1.))-.5);}
float hgt(vec2 p){float d=sd(p),f=front(p)-d;float h=mix(7.25,uLev,smoothstep(.2,8.,d));float w=smoothstep(4.,16.,d);h+=w*(uCrest*exp(-pow((f-5.)/5.,2.))+.9*(vn(vec3(p*.11,uT*1.6))-.5)+.45*(vn(vec3(p*.35,uT*2.4))-.5));h=mix(h,min(h,mix(7.05,0.,step(1.,d))),smoothstep(1.2,0.,f));return h;}`;
const water=new T.Mesh(waterG,new T.ShaderMaterial({...G3,uniforms:wU,side:T.DoubleSide,vertexShader:`out vec3 w;out float vz;${WF}void main(){vec3 p=position;p.y=hgt(p.xz);w=p;vec4 m=viewMatrix*vec4(p,1.);vz=-m.z;gl_Position=projectionMatrix*m;}`,
fragmentShader:`precision highp float;in vec3 w;in float vz;layout(location=0) out vec4 c;layout(location=1) out vec4 g;uniform vec3 uSun;uniform float uDusk;${WF}
vec3 L(vec3 s){return pow(s,vec3(2.2));}
void main(){float d=sd(w.xz),f=front(w.xz)-d;if(f<0.)discard;float e=.35;vec3 n=normalize(vec3(hgt(w.xz-vec2(e,0.))-hgt(w.xz+vec2(e,0.)),2.*e,hgt(w.xz-vec2(0.,e))-hgt(w.xz+vec2(0.,e))));
float li=dot(n,normalize(uSun));vec2 dir=normalize(w.xz+1e-4);vec3 q=vec3(w.xz*.09-dir*uT*.9,uT*.3);float a=fbm(q),r=abs(vn(vec3(w.xz*.2-dir*uT*2.2,uT*.7))-.5);
vec3 col=mix(L(vec3(.10,.50,.62)),L(vec3(.16,.66,.74)),smoothstep(.46,.48,a));col=mix(col,L(vec3(.42,.84,.84)),smoothstep(.6,.62,a+li*.12));col*=mix(.62,1.1,smoothstep(.42,.47,li));
float foam=step(r,.028+.02*uCrest*.3);foam=max(foam,1.-smoothstep(2.2,2.5,f+2.*vn(vec3(w.xz*.6,uT*2.))));float fall=smoothstep(.0,1.,d)*smoothstep(9.,7.,d);float st=vn(vec3(atan(w.z,w.x)*26.,d*.35-uT*5.,2.));foam=max(foam,fall*step(.56,st));
col=mix(col,L(vec3(.97,.99,.94)),foam);col=mix(col,L(vec3(.08,.16,.26)),1.-smoothstep(1.5,3.,f/max(fwidth(f),1e-4)));float gl=smoothstep(.985,.99,dot(reflect(-normalize(cameraPosition-w),n),normalize(uSun)));col+=gl*1.2;
col=mix(col,col*vec3(.55,.45,.7),uDusk);c=vec4(col,1.);g=vec4(normalize((viewMatrix*vec4(n,0.)).xyz)*.2+.5,vz);}`}));water.frustumCulled=false;scene.add(water);
// ---------- drips / splash drops
const drops=new T.InstancedMesh(new T.SphereGeometry(1,12,9),M('#4fc3dc',{em:'#0d5d78',ei:.5,amt:.3}),260);drops.frustumCulled=false;scene.add(drops);
// ---------- puffs
const PN=240,pG=new T.InstancedBufferGeometry();{const s=new T.IcosahedronGeometry(1,11);pG.setAttribute('position',s.attributes.position);}
const pA=new T.InstancedBufferAttribute(new Float32Array(PN*4),4),pB=new T.InstancedBufferAttribute(new Float32Array(PN*2),2);pG.setAttribute('iP',pA);pG.setAttribute('iH',pB);
const pU={uT:U.time,uSun:wU.uSun};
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
let aN=0;const V=(x,y,z)=>new T.Vector3(x,y,z);
function bolt(A,B,w,s,amp){const n=15,pts=[];for(let i=0;i<=n;i++){const p=A.clone().lerp(B,i/n);const k=Math.sin(Math.PI*i/n)*amp;p.x+=(rnd(s+i,1)-.5)*k;p.y+=(rnd(s+i,2)-.5)*k+Math.sin(Math.PI*i/n)*amp*.5;p.z+=(rnd(s+i,3)-.5)*k;pts.push(p)}
 for(const[q,wd,bk]of[[0,w*2.3,.25],[1,w,0]])for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1],d=b.clone().sub(a),v=cam.position.clone().sub(a).normalize(),o=d.cross(v).normalize();const wa=wd*(1-.7*i/n),wb=wd*(1-.7*(i+1)/n);const off=v.multiplyScalar(-bk);const P=[a.clone().addScaledVector(o,wa),a.clone().addScaledVector(o,-wa),b.clone().addScaledVector(o,wb),b.clone().addScaledVector(o,-wb)];for(const j of[0,1,2,2,1,3]){if(aN>=aMax)return;const p=P[j].add(j<9?off.clone().multiplyScalar(1):off);AR.attributes.position.setXYZ(aN,p.x,p.y,p.z);AR.attributes.col.setX(aN,q);aN++}}}
function star(c,rad,s,n=14){const right=V(1,0,0).applyQuaternion(cam.quaternion),up=V(0,1,0).applyQuaternion(cam.quaternion);for(let q=0;q<2;q++)for(let i=0;i<n;i++){const a=i/n*6.283+rnd(s+i)*.4,l=rad*(.45+.75*rnd(s+i,5))*(q?.66:1),w=rad*.10*(q?.7:1);const tip=c.clone().addScaledVector(right,Math.cos(a)*l).addScaledVector(up,Math.sin(a)*l),o=c.clone().addScaledVector(right,-Math.sin(a)*w).addScaledVector(up,Math.cos(a)*w),o2=c.clone().addScaledVector(right,Math.sin(a)*w).addScaledVector(up,-Math.cos(a)*w);const f=cam.position.clone().sub(c).normalize().multiplyScalar(q?.6:0);for(const p of[tip,o,o2]){if(aN>=aMax)return;p.add(f);AR.attributes.position.setXYZ(aN,p.x,p.y,p.z);AR.attributes.col.setX(aN,q);aN++}}}
// ---------- timeline
const LAND=1.42,A0=5.40,A1=6.24,MELT=A1,FLOOD=7.72,ARC=9.2,BOOM=10.72;
const st=t=>t<A0?t:t<A1?lp(A0,LAND+.02,io((t-A0)/(A1-A0))*.999):t; // story time, rewound once
// camera keys: t, whip duration, position, look, drift position, drift look
const K=[
 {t:-1,d:.01,p:[46,8,104],g:[4,40,0],dp:[-12,6,-8],dg:[0,-11,0],f:54},
 {t:.62,d:.44,p:[-46,50,96],g:[2,24,-6],dp:[10,-3,-10],dg:[0,-4,0],f:50},
 {t:2.0,d:.36,p:[-12,52,34],g:[-45,57,-47],dp:[-4,3,-4],dg:[0,1,0],f:52},
 {t:2.86,d:.36,p:[-38,40,76],g:[0,10,4],dp:[14,0,-6],dg:[0,0,0],f:50},
 {t:3.6,d:.36,p:[41,15,86],g:[27,14,34],dp:[-6,2,-8],dg:[0,-1,0],f:46},
];
const K2=[
 {t:MELT-1,d:.01,p:[-44.6,49.2,93.4],g:[2,23,-6],dp:[0,0,0],dg:[0,0,0],f:50},
 {t:MELT,d:.42,p:[40,30,62],g:[0,15,0],dp:[-22,4,-4],dg:[0,-3,0],f:50},
 {t:FLOOD+.06,d:.42,p:[38,22,92],g:[4,6,22],dp:[-8,6,20],dg:[0,-2,12],f:54},
 {t:ARC-.1,d:.36,p:[-8,22,36],g:[-44,9,-4],dp:[-4,-3,-6],dg:[0,0,-4],f:50},
 {t:10.36,d:.36,p:[60,66,150],g:[-4,26,-10],dp:[-3,2,-6],dg:[0,6,0],f:50},
 {t:11.45,d:.02,p:[26,44,70],g:[0,8,-4],dp:[-8,-6,-14],dg:[0,-1,3],f:46},
];
function camAt(KK,t,i=null){if(i===null){i=0;while(i<KK.length-1&&KK[i+1].t<=t)i++}const k=KK[i],q=Math.max(0,t-k.t),n=(KK[i+1]?.t??k.t+1.6)-k.t,u=q/Math.min(n,2.2);
 let p=k.p.map((v,j)=>v+k.dp[j]*u),g=k.g.map((v,j)=>v+k.dg[j]*u),f=k.f;if(i>0&&q<k.d){const b=camAt(KK,t,i-1),e=io(q/k.d);const arc=Math.sin(e*Math.PI)*4;p=p.map((v,j)=>lp(b.p[j],v,e)+(j===1?arc:0));g=g.map((v,j)=>lp(b.g[j],v,e));f=lp(b.f,f,e)+Math.sin(e*Math.PI)*5}return{p,g,f}}
function screen(p){const x=city.scr.userData.x,c=x;c.fillStyle='#141a2b';c.fillRect(0,0,1024,640);c.fillStyle='#1d2740';c.fillRect(0,0,1024,96);['#ff5f57','#febc2e','#28c840'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(54+i*46,48,15,0,7);c.fill()});c.fillStyle='#cfe3ff';c.font='800 50px Mont';c.textAlign='right';c.fillText('final_v7.mp4',975,66);
 c.textAlign='center';c.fillStyle='#fff';c.font='900 104px Mont';c.fillText('RENDERING',512,248);c.fillStyle='#2c3a5c';c.beginPath();c.roundRect(82,318,860,92,46);c.fill();c.fillStyle='#ff9d2e';c.beginPath();c.roundRect(92,328,Math.max(74,840*p),72,36);c.fill();c.fillStyle='#ffd34d';c.font='900 130px Mont';c.fillText(Math.round(p*100)+'%',512,560);city.scr.needsUpdate=true}
const puffL=[];const puff=(x,y,z,rad,h,s)=>{if(puffL.length<PN&&rad>.02)puffL.push([x,y,z,rad,h,s])};
const dm=new T.Object3D(),hide=new T.Matrix4().makeScale(0,0,0);
function setState(t){
 const s=st(t),pre=t<A1;U.time.value=s;puffL.length=0;aN=0;
 // camera
 const c=pre?camAt(K,s):camAt(K2,t);let sh=0;sh+=1.5*Math.exp(-Math.max(0,s-LAND)*7)*(s>LAND&&t<A0?1:0);if(t>ARC)sh+=.35*ss(ARC,ARC+.2,t)*(t<10.4?1:0);if(t>BOOM&&t<11.45)sh+=3.2*Math.exp(-(t-BOOM)*3.2);
 const f=Math.round(t*FPS);cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;cam.up.set(Math.sin(t*1.3)*.012,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 // power / dusk
 const dead=ss(BOOM+.05,BOOM+.2,t);U.power.value=(t>ARC&&t<BOOM)?(rnd(Math.floor(f/2),9)>.42?1:.15):1-dead;const dusk=ss(11.35,11.5,t);skyU.uDusk.value=dusk;sun.color.set('#ffe2ae').lerp(new T.Color('#ff9a86'),dusk);sun.intensity=lp(2.75,1.0,dusk);hemi.intensity=lp(1.35,1.0,dusk);
 // ice descend
 const m=pre?0:cl(Math.pow(cl((t-MELT-.1)/1.75),.85)*.93+ss(FLOOD,ARC,t)*.05);let y;{const k=cl((s-1.17)/(LAND-1.17));y=7.1+lp(38,13,ss(-.35,1.12,s))-13*k*k;if(s>=LAND)y=7.1}
 shapeIce(m,t);ice.position.set(0,y,0);ice.visible=t<11.4;const sw=Math.sin(s*3.1)*.035*(s<LAND?1:0);ice.rotation.set(0,.12+(s<LAND?(LAND-s)*.10:0),sw);
 const sq=s>LAND&&pre?Math.exp(-(s-LAND)*9)*Math.cos((s-LAND)*34)*.07:0;ice.scale.set(1+sq*.6,1-sq,1+sq*.6);
 const up=s>LAND+.12?Math.pow(s-LAND-.12,2)*150:0;rig.visible=pre?up<300:t<A1+.45;rig.position.set(0,y+(pre?up:Math.pow(t-A1,2)*620),0);rig.rotation.copy(ice.rotation);
 // heat, screen, gauge
 let heat=.40;if(s>2.0)heat=lp(.40,1.0,ss(2.95,3.45,s));if(!pre)heat=lp(.40,1.1,ss(A1,A1+.4,t));if(t>11.4)heat=1.15+.12*Math.sin(t*9);U.heat.value=heat;pl.intensity=heat*lp(14,70,dusk)*(t>11.4||true?1:0);pl.position.y=t>11.4?15:12;
 screen(pre?cl(ss(2.2,3.5,s)*.34):cl(.34+(t-A1)*.045));
 let nd=.62+.03*Math.sin(s*7);if(s>3.55)nd=lp(.9,.09,1-Math.exp(-(s-3.78)*3.4)*Math.cos((s-3.78)*8))*(s>3.78?1:0)+(s<=3.78?.9:0);if(!pre)nd=.97+.02*Math.sin(t*40);city.needle.rotation.z=-(cl(nd,0,1)-.5)*Math.PI*1.4;
 // pulses along the traces
 let n=0;const on=pre?ss(2.35,2.8,s):ss(A1,A1+.4,t);for(let i=0;i<160;i++){const ln=(i%27)-13,u=((s*1.9+rnd(i))%1),far=1-u;const side=i%3;let x,z,ry;const e=lp(28,74,far);if(side===0){x=e*-1;z=ln*2.1;ry=0}else if(side===1){x=ln*2.1+(ln>0?1:-1)*far*4;z=e;ry=Math.PI/2}else{x=e*.6+11;z=ln*2.1;ry=0}dm.position.set(x,.35,z);dm.rotation.set(0,ry,0);dm.scale.set(4.6,.7,.8);dm.updateMatrix();const show=on>rnd(i,4)&&t<BOOM&&!(side===0&&x>-34&&false);pulse.setMatrixAt(i,show?dm.matrix:hide)}pulse.instanceMatrix.needsUpdate=true;
 // landing frost dust
 if(s>LAND&&s<LAND+1.1&&t<A1+.4){const u=(s-LAND);for(let i=0;i<46;i++){const a=i/46*6.283+rnd(i)*.2,e=1-Math.exp(-u*4.2),d=17+e*(16+rnd(i,2)*16);puff(Math.cos(a)*d,5+rnd(i,3)*3+u*6,Math.sin(a)*d,(1.6+3.4*rnd(i,4))*Math.sin(Math.PI*cl(u/1.1))*1.2,-1,rnd(i,6))}}
 // steam while melting
 if(!pre&&t<FLOOD+2.2){for(let i=0;i<60;i++){const co=Math.floor(i/6),u=((t*.62+co/10+rnd(co)*.05)%1),a=3.5+(co*.618%1)*2.5,d=15+rnd(co,2)*5,k=.55+u*.9;const r0=(1.5+1.7*rnd(i,4))*k*Math.pow(1-u,.5)*ss(0,.15,u)*1.25*ss(A1,A1+.4,t);puff(Math.cos(a)*d+u*6+(rnd(i,3)-.5)*7*k,9+u*30+(rnd(i,5)-.5)*4*k,Math.sin(a)*d+(rnd(i,7)-.5)*4*k,r0,-1,rnd(i,6))}}
 if(s>3.2&&pre)for(let i=0;i<12;i++){const u=((s*.8+rnd(i))%1),a=rnd(i,2)*6.283;puff(Math.cos(a)*18,8+u*18,Math.sin(a)*18,2.2*Math.sin(Math.PI*u)*ss(3.2,3.6,s),-1,rnd(i,6))}
 // water
 wU.uR.value=pre?-30:t<FLOOD?lp(-6,1.2,ss(A1+.1,FLOOD-.25,t)):lp(1.2,150,Math.pow(cl((t-FLOOD)/2.6),1.12));wU.uLev.value=lp(.7,2.3,ss(FLOOD+.3,9.6,t));wU.uCrest.value=3.9*ss(FLOOD+.1,FLOOD+.6,t)*(1-.5*ss(9.2,10.2,t));water.visible=!pre&&t<11.45;
 // drops: drips from the ice, spray at the front
 for(let i=0;i<260;i++){let ok=false;if(!pre&&t<11.4){if(i<110){const T0=.42+rnd(i,1)*.2,u=((t/T0+rnd(i,2))%1),a=rnd(i,3)*6.283;const R0=15.5-m*2,h=lp(26,8,m)*(.3+.6*rnd(i,4));if(t>A1+.1){const sq2=lp(1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),1,m*.8);dm.position.set(Math.cos(a)*(R0*sq2+.6),Math.max(7,7+h-26*u*u),Math.sin(a)*(R0*sq2+.6));const q=(.16+.30*rnd(i,5))*(1-ss(FLOOD+.4,ARC,t));dm.scale.set(q,q*1.7,q);ok=q>.05}}
   else if(t>FLOOD+.1){const per=.55,u=((t/per+rnd(i,2))%1),a=rnd(i,3)*6.283,Rf=Math.max(2,wU.uR.value-6+u*9)+17;dm.position.set(Math.cos(a)*Rf*1.02,1+wU.uCrest.value+13*u*(1-u)*(1+rnd(i,4)),Math.sin(a)*Rf*1.02);const q=(.3+.7*rnd(i,5))*Math.sin(Math.PI*u);dm.scale.set(q,q*1.2,q);ok=true}}
  dm.rotation.set(0,0,0);dm.updateMatrix();drops.setMatrixAt(i,ok?dm.matrix:hide)}drops.instanceMatrix.needsUpdate=true;
 // people
 city.men.forEach((o,i)=>{const ph=i*1.7;let run=0;o.g.position.set(o.x,0,o.z);o.g.rotation.set(0,o.ry,0);o.arms.forEach(a=>a.rotation.set(0,0,0));o.legs.forEach(a=>a.rotation.x=0);
  if(pre){const ch=ss(3.95,4.1,s);const j=Math.abs(Math.sin(s*9+ph));o.g.position.y=ch*j*3.4;o.arms[0].rotation.z=-ch*(2.5+.3*Math.sin(s*18+ph));o.arms[1].rotation.z=ch*(2.5+.3*Math.sin(s*18+ph+1));if(s<LAND){o.arms[1].rotation.z=1.9+.5*Math.sin(s*8+ph)}}
  else{run=ss(FLOOD-.25,FLOOD+.05,t);const tt=Math.max(0,t-FLOOD+.2);const L=Math.hypot(o.x,o.z),dx=o.x/L*.45,dz=.9;o.g.position.x=o.x+dx*tt*30*run;o.g.position.z=o.z+dz*tt*30*run;if(run>.1)o.g.rotation.y=Math.atan2(dx,dz)+Math.sin(t*20+ph)*.12;const q=Math.sin(t*26+ph)*1.0*run;o.legs[0].rotation.x=q;o.legs[1].rotation.x=-q;o.arms[0].rotation.set(-q*.6,0,-2.6*run);o.arms[1].rotation.set(q*.6,0,2.6*run);o.g.position.y=Math.abs(Math.sin(t*26+ph))*.6*run;o.g.visible=t<10.2}
  if(pre)o.g.visible=true;});
 // arcs
 if(t>ARC&&t<BOOM+.05){const sd=Math.floor(f/2);const P=city.capPos;for(let i=0;i<9;i++){const a=P[Math.floor(rnd(sd*13+i,1)*8)],b=rnd(i+sd,7)<.5?P[Math.floor(rnd(sd*17+i,2)*8)]:[-51+rnd(sd+i,3)*8,2.5,-30+rnd(sd+i,4)*50];if(a===b||rnd(sd+i,6)>.35+.65*ss(ARC,ARC+.35,t))continue;bolt(V(...a),V(...b),.13,sd*31+i*77,6);if(i<4)star(V(...a),3.2+rnd(sd+i,8)*3.4,sd+i*9)}
  if(t>10.56)for(let i=0;i<7;i++){const a=rnd(sd+i,1)*6.283,q=30+rnd(sd+i,2)*50;bolt(V(Math.cos(a)*14,8,Math.sin(a)*14),V(Math.cos(a)*q,4,Math.sin(a)*q),.3,sd*7+i*51,15)}}
 // explosion
 if(t>BOOM-.1&&t<11.45){const u=t-BOOM;if(u>0&&u<.2)star(V(-22,20,0),30+u*560,3,18);
  for(let i=0;i<64;i++){const d=rnd(i,1)*.22,v=u-d;if(v<0)continue;const a=rnd(i,2)*6.283,e=1-Math.exp(-v*6),q=e*(16+58*rnd(i,3));puff(-16+Math.cos(a)*q,8+e*62*rnd(i,4),4+Math.sin(a)*q*.8,(7+15*rnd(i,5))*e*1.15,cl(1.18-v*1.75,0,1.2),rnd(i,6))}}
 // curtain right in front of the lens: hides the cut, then clears
 if(t>BOOM+.16){const g=cl((t-BOOM-.16)/.34),open=cl((t-11.72)/.75);const D=24;const hh=Math.tan(cam.fov*Math.PI/360)*(D+3),ww=hh*W/H;const rt=V(1,0,0).applyQuaternion(cam.quaternion),upv=V(0,1,0).applyQuaternion(cam.quaternion),fw=V(0,0,-1).applyQuaternion(cam.quaternion);
  for(let i=0;i<135;i++){const cx=(i%9)/8*2-1,cyy=Math.floor(i/9)/14*2-1;let x=cx*1.12+(rnd(i,1)-.5)*.3,yy=cyy*1.08+(rnd(i,2)-.5)*.2;const dl=rnd(i,3)*.35;const gg=ss(dl,dl+.6,g);const o=ss(rnd(i,4)*.35,rnd(i,4)*.35+.65,open);const out=1+o*1.5;x*=out;yy*=out;const z=D+rnd(i,7)*15;const rad=(2.1+1.5*rnd(i,5))*(z/D*.92)*gg*(1-o);const p=cam.position.clone().addScaledVector(fw,z).addScaledVector(rt,x*ww*z/(D+3)).addScaledVector(upv,yy*hh*z/(D+3)+o*3+(t-BOOM)*2.2*(rnd(i,9)-.2));puff(p.x,p.y,p.z,rad,cl(1.16-(t-BOOM-.16)*1.75-(cyy*.10)-rnd(i,8)*.12,0,1.2),rnd(i,6))}}
 puffL.forEach((p,i)=>{pA.setXYZW(i,p[0],p[1],p[2],p[3]);pB.setXY(i,p[4],p[5])});pG.instanceCount=puffL.length;puffs.visible=puffL.length>0;pA.needsUpdate=pB.needsUpdate=true;
 AR.setDrawRange(0,aN);arcs.visible=aN>0;AR.attributes.position.needsUpdate=AR.attributes.col.needsUpdate=true;
 // sun follows the look target for crisp shadows
 const g=c.g;sun.target.position.set(g[0]*.6,0,g[2]*.6-10);sun.position.copy(sun.target.position).add(V(95,150,85));wU.uSun.value.set(95,150,85).normalize();const e=t>10.3&&t<11.45?150:105;const sc=sun.shadow.camera;sc.left=sc.bottom=-e;sc.right=sc.top=e;sc.near=10;sc.far=420;sc.updateProjectionMatrix();
 return{s,pre};}
// ---------- post
const RT=new T.WebGLRenderTarget(W,H,{count:2,samples:4,type:T.HalfFloatType,depthBuffer:true});RT.textures[1].type=T.FloatType;RT.textures[1].minFilter=RT.textures[1].magFilter=T.NearestFilter;
const mk=(w,h)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});const b1=mk(270,480),b2=mk(270,480);
const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene();qs.add(q);q.frustumCulled=false;
const VS=`out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat=(fs,un)=>new T.ShaderMaterial({...G3,vertexShader:VS,uniforms:un,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;in vec2 u;out vec4 o;${fs}`});
const bright=mat(`uniform sampler2D a;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)s+=max(texture(a,u+(vec2(i,j)-1.5)/vec2(1080.,1920.)).rgb-1.02,0.);o=vec4(min(s/16.,3.),1.);}`,{a:{value:RT.textures[0]}});
const blur=mat(`uniform sampler2D a;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-12;i<=12;i++){float k=exp(-float(i*i)/50.);s+=k*texture(a,u+d*float(i)).rgb;w+=k;}o=vec4(s/w,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
const fin=mat(`uniform sampler2D a,g,b;uniform float uT,uDusk,uRew,uF;${NOISE}
vec3 L(vec3 s){return pow(s,vec3(2.2));}
void main(){vec2 px=1./vec2(1080.,1920.);vec2 uv=u;if(uRew>0.){float ln=floor(u.y*240.);uv.x+=uRew*.006*(h31(vec3(ln,uF,1.))-.5);float band=fract(u.y+uF*.045);uv.x+=uRew*.025*smoothstep(.035,.0,abs(band-.5));}
vec2 wob=(vec2(vn(vec3(u*vec2(90.,160.),1.)),vn(vec3(u*vec2(90.,160.),9.)))-.5)*1.6*px;
vec3 col=texture(a,uv).rgb;vec2 v=uv+wob;vec4 c=texture(g,v);float w=1.5;vec4 l=texture(g,v-vec2(w,0.)*px),r=texture(g,v+vec2(w,0.)*px),d=texture(g,v-vec2(0.,w)*px),t=texture(g,v+vec2(0.,w)*px);
float zz=(abs(l.a+r.a-2.*c.a)+abs(d.a+t.a-2.*c.a))/c.a;float mn=min(c.a,min(min(l.a,r.a),min(d.a,t.a)));vec3 N=c.xyz*2.-1.;float dn=max(length(l.xyz-r.xyz),length(d.xyz-t.xyz));float far=smoothstep(900.,130.,mn);
float e=max(smoothstep(.018,.05,zz),smoothstep(.22,.42,dn)*smoothstep(420.,110.,mn));e*=mix(.25,.92,far);if(mn>2900.)e=0.;
vec3 hz=mix(L(vec3(.98,.80,.60)),L(vec3(.62,.36,.44)),uDusk);float fg=(1.-exp(-max(c.a-130.,0.)/650.))*step(c.a,2900.);
col=mix(col,mix(col*.16,L(vec3(.13,.08,.16)),.6),e);col=mix(col,hz,fg*.88);
col+=texture(b,uv).rgb*.95;
col=mix(col,col*vec3(1.05,1.,.93),.8);float lum=dot(col,vec3(.3,.6,.1));col=mix(vec3(lum),col,1.10);
if(uRew>0.){col=mix(col,vec3(lum)*vec3(1.05,1.02,.9)+.03,uRew*.5);col*=1.-uRew*.16*step(.5,fract(u.y*320.));float band=fract(u.y+uF*.045);col+=uRew*.35*smoothstep(.006,.0,abs(band-.5));col+=uRew*.18*step(.996,h31(vec3(floor(u*vec2(140.,700.)),uF)));}
vec2 q=u-.5;col*=1.-.55*dot(q,q);col=col/(1.+max(max(col.r,max(col.g,col.b))-1.,0.)*.6);col=pow(clamp(col,0.,1.),vec3(1./2.2));col+=(h31(vec3(gl_FragCoord.xy,uF))-.5)*.022;o=vec4(col,1.);}`,{a:{value:RT.textures[0]},g:{value:RT.textures[1]},b:{value:b1.texture},uT:U.time,uDusk:skyU.uDusk,uRew:{value:0},uF:{value:0}});
const pass=(m,t)=>{q.material=m;r.setRenderTarget(t);r.render(qs,oc)};
const O=document.getElementById('out'),x=O.getContext('2d');
const proj=(X,Y,Z)=>{const v=V(X,Y,Z).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H]};
function tag(txt,p,ox,oy,a,font='46px Bukra'){if(a<=0)return;const[px,py]=proj(...p);x.save();x.globalAlpha=cl(a*1.4);const X=cl(px+ox,190,W-190),Y=py+oy;x.strokeStyle='#241c30';x.lineWidth=5;x.beginPath();x.moveTo(px,py);x.lineTo(X,Y);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(px,py,8,0,7);x.fill();x.stroke();x.translate(X,Y);const k=a<1?.6+.55*Math.sin(a*1.9):1;x.scale(k,k);x.font=font;x.direction='rtl';const w=x.measureText(txt).width+58;x.fillStyle='#ffd53e';x.beginPath();x.roundRect(-w/2,-43,w,82,16);x.fill();x.lineWidth=6;x.stroke();x.fillStyle='#241c30';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,-1);x.restore()}
const pop=(t,a,b)=>t<a||t>b?0:Math.min(cl((t-a)/.14),cl((b-t)/.1));
window.DUR=13.0;
window.frame=function(f){const t=f/FPS;const S=setState(t);const rew=t>A0&&t<A1?Math.min(cl((t-A0)/.08),cl((A1-t)/.08)):0;fin.uniforms.uRew.value=rew;fin.uniforms.uF.value=f;
 r.setRenderTarget(RT);r.clear();r.render(scene,cam);pass(bright,b1);blur.uniforms.a.value=b1.texture;blur.uniforms.d.value.set(1.3/270,0);pass(blur,b2);blur.uniforms.a.value=b2.texture;blur.uniforms.d.value.set(0,1.3/480);pass(blur,b1);pass(fin,null);
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(r.domElement,0,0);
 // tags
 tag('بروسيسور',[-13,7,16],-60,190,pop(t,.95,1.9));
 tag('٣٠ ثانية',[4,lp(36,14,cl((t-A1)/1.6)),8],250,-190,pop(t,6.95,7.8));
 tag('مكثفات',[-39.5,11,-6.5],230,-250,pop(t,9.45,10.3));
 if(rew>0){x.save();x.globalAlpha=rew*(Math.floor(f/5)%3===2?.55:1);x.fillStyle='#fff';x.shadowColor='#0008';x.shadowBlur=14;for(const k of[0,1]){x.beginPath();x.moveTo(90+k*62,330);x.lineTo(152+k*62,292);x.lineTo(152+k*62,368);x.fill()}x.restore()}
 // caption
 const i=words.findLastIndex(w=>w[0]<=t+.02);if(i>=0){const w=words[i],end=(words[i+1]?.[0])??w[0]+w[1]+.45;if(t<Math.min(end,w[0]+w[1]+.5)){const n=Math.round((t-w[0])*FPS),k=[.72,1.05,1.12,1.07,1.02][Math.max(0,n)]??1;x.save();x.translate(W/2,H*.717);x.scale(k,k);x.font='104px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.45)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeStyle='#17131f';x.lineWidth=22;x.strokeText(w[2],0,0);x.shadowColor='transparent';x.fillStyle='#fff';x.fillText(w[2],0,0);x.restore()}}
 x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,150);x.restore();
};
window.ready=true;
