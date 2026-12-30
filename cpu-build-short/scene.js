import {HAND} from './hand.js';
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
const OM=[[0,0],[1.32,1.42],[1.74,2.0],[2.95,2.86],[3.72,3.6],[4.18,4.02],[5.15,5.40],[5.86,6.24],[7.12,7.72],[8.24,9.1],[8.90,10.36],[9.25,10.72],[9.85,11.45],[10.02,11.72],[10.72,12.42],[12,13.7]];
const OT0=t=>{let i=0;while(i<OM.length-2&&OM[i+1][0]<=t)i++;const[a,b]=OM[i],[c,d]=OM[i+1];return b+(t-a)*(d-b)/(c-a)};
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
function finish(c,ext,mic){
 puffL.forEach((p,i)=>{pA.setXYZW(i,p[0],p[1],p[2],p[3]);pB.setXY(i,p[4],p[5])});pG.instanceCount=puffL.length;puffs.visible=puffL.length>0;pA.needsUpdate=pB.needsUpdate=true;
 AR.setDrawRange(0,aN);arcs.visible=aN>0;AR.attributes.position.needsUpdate=AR.attributes.col.needsUpdate=true;
 // sun follows the look target for crisp shadows
 const g=c.g;sun.target.position.set(g[0]*.6,0,g[2]*.6-10);sun.position.copy(sun.target.position).add(V(95,150,85));wU.uSun.value.set(95,150,85).normalize();const e=ext;const sc=sun.shadow.camera;sc.left=sc.bottom=-e;sc.right=sc.top=e;sc.near=10;sc.far=620;sc.updateProjectionMatrix();
 if(mic){sun.target.position.set(0,0,-10);sun.position.set(40,60,150);wU.uSun.value.set(40,60,150).normalize()}}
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
 finish(c,t>10.3&&t<11.45?150:105);
 return{s,pre};}
// ================= PARTS SHARED WITH THE EARLIER EPISODES =================
const C=city.C,X2=new T.Group();scene.add(X2);
const me=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rb=(w,h,d,e,m,p,x=0,y=0,z=0)=>me(e?new RoundedBoxGeometry(w,h,d,3,e):new T.BoxGeometry(w,h,d),m,p,x,y,z);
const cyl=(a,b,h,m,p,x=0,y=0,z=0,n=32)=>me(new T.CylinderGeometry(a,b,h,n),m,p,x,y,z);
const grp=(p=X2)=>{const g=new T.Group();p.add(g);return g};
const between=(t,a,b)=>t>=a&&t<b;
const back=x=>{x=cl(x);return 1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const land=(t,T0,d,H)=>t<T0-d?H:t<T0?H*(1-Math.pow((t-T0+d)/d,2)):Math.abs(Math.sin((t-T0)*16))*Math.exp(-(t-T0)*9)*1.6;
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lp(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k[k.length-1][1]};
const press=(t,L,d=.1)=>{let v=0;for(const[a,b]of L)v=Math.max(v,Math.min(cl((t-a)/d),cl((b-t)/d)));return v}; // closed between a and b
const put=(im,i,ok,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{if(ok){dm.position.set(x,y,z);dm.scale.set(sx,sy,sz);dm.rotation.set(rx,ry,rz);dm.updateMatrix()}im.setMatrixAt(i,ok?dm.matrix:hide)};
const plate=(txt,w,h,bg='#241c30',fg='#ffd53e',fs=.72)=>{const m=M('#ffffff',{amt:.15,map:cv(512,Math.round(512*h/w),(x,W1,H1)=>{x.fillStyle=bg;x.fillRect(0,0,W1,H1);x.fillStyle=fg;x.font=`900 ${Math.round(H1*fs)}px Mont`;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,W1/2,H1*.54)})});const o=new T.Mesh(new T.PlaneGeometry(w,h),m);return o};
// ---- parts
const wires=[];
function wire(p,pts,col='#b0673c',r=.95){const P=pts.map(a=>V(a[0],a[1],a[2]??2.6)),Q=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],d1=Math.min(2.2,a.distanceTo(b)*.45),d2=Math.min(2.2,b.distanceTo(c)*.45);Q.push(b.clone().lerp(a,d1/a.distanceTo(b)),b.clone().lerp(b,0).addScaledVector(a.clone().sub(b).normalize(),d1*.25).addScaledVector(c.clone().sub(b).normalize(),d2*.25),b.clone().lerp(c,d2/b.distanceTo(c)))}Q.push(P[P.length-1]);
 const full=[];for(let i=0;i<Q.length-1;i++){const n=Math.max(1,Math.round(Q[i].distanceTo(Q[i+1])/2));for(let k=0;k<n;k++)full.push(Q[i].clone().lerp(Q[i+1],k/n))}full.push(Q[Q.length-1]);
 const c=new T.CatmullRomCurve3(full,false,'centripetal'),len=c.getLength(),seg=Math.max(8,Math.round(len*1.2));const m=M(col,{em:'#ffae12',ei:0,amt:.5});const o=me(new T.TubeGeometry(c,seg,r,10),m,p);const w={o,m,c,len,lit:0,grow:1,p};wires.push(w);return w}
function sw(p,x,y,s=1){const g=grp(p);g.position.set(x,y,2);g.scale.setScalar(s);rb(9.5,17.5,1.8,.7,C.cream,g);rb(3.4,3,2.6,.4,C.steel2,g,0,-6,1.4);rb(3.4,3,2.6,.4,C.steel2,g,0,6,1.4);const a=grp(g);a.position.set(0,-6,2.9);const bm=M('#e5944f',{s:.3,em:'#ffae12',ei:0});rb(2.3,14,1.1,.3,bm,a,0,6,0);const k=me(new T.SphereGeometry(2.7,20,14),C.red,a,0,8.6,1.9);cyl(1.1,1.1,2,C.blk,a,0,8.6,.6).rotation.x=Math.PI/2;return{g,a,k,bm,v:0,set(v){this.v=v;a.rotation.x=lp(.78,0,v)}}}
function bulb(p,x,y,s=1){const g=grp(p);g.position.set(x,y,4);g.scale.setScalar(s);const m=M('#dbe6ea',{em:'#ffbf2e',ei:0,amt:.25});me(new T.SphereGeometry(7,32,24),m,g,0,11,0);cyl(5.2,3.8,5,m,g,0,4.2,0);cyl(3.9,3.9,1.2,C.steel2,g,0,1.8,0);cyl(3.6,3.6,1.2,C.steel,g,0,.6,0);cyl(3.9,3.9,1.2,C.steel2,g,0,-.6,0);cyl(3.4,2,1.6,C.blk,g,0,-2,0);return{g,m,v:0,s,set(v){this.v=v;m.emissiveIntensity=v*1.35}}}
const pegT=cv(660,1100,(x,w,h)=>{x.fillStyle='#2f3c6e';x.fillRect(0,0,w,h);x.fillStyle='#222c55';for(let i=0;i<20;i++)for(let j=0;j<33;j++){x.beginPath();x.arc(20+i*33,20+j*33,5,0,7);x.fill()}x.strokeStyle='#3d4d88';x.lineWidth=6;x.strokeRect(20,20,w-40,h-40)});
function panel(X,Y,Z,w,h){const g=grp();g.position.set(X,Y,Z);rb(w+4,h+4,3,1.2,C.org2,g,0,h/2,-2.2);const f=me(new T.PlaneGeometry(w,h),M('#ffffff',{map:pegT,s:.06,amt:.5}),g,0,h/2,-.6);for(const s of[-1,1]){rb(3,h*.9,3,.5,C.steel2,g,s*(w/2-6),h*.4,-6);for(const q of[0,1]){const b=cyl(1.3,1.3,1.4,C.steel,g,s*(w/2-.4),q?h-.4:1,-.2,6);b.rotation.x=Math.PI/2}}return g}
function shape(kind){const s=new T.Shape();if(kind==='AND'){s.moveTo(-8,0);s.lineTo(8,0);s.lineTo(8,6);s.absarc(0,6,8,0,Math.PI,false);s.lineTo(-8,0)}else if(kind==='OR'){s.moveTo(-8.6,-1);s.quadraticCurveTo(0,3.6,8.6,-1);s.quadraticCurveTo(8.6,9,0,15.5);s.quadraticCurveTo(-8.6,9,-8.6,-1)}else{s.moveTo(-8.6,0);s.lineTo(8.6,0);s.lineTo(0,13.5);s.lineTo(-8.6,0)}return s}
const gCol={AND:'#f0762a',OR:'#2f8fd6',NOT:'#d8402f'};
function gate(p,kind,x,y,rz=0){const g=grp(p);g.position.set(x,y,1);g.rotation.z=rz;const m=M(gCol[kind],{s:.16,amt:.6,em:gCol[kind],ei:0});me(new T.ExtrudeGeometry(shape(kind),{depth:5,bevelEnabled:true,bevelSize:.5,bevelThickness:.5,bevelSegments:2,curveSegments:28}),m,g);if(kind==='NOT')me(new T.SphereGeometry(2,20,14),C.cream,g,0,15.6,2.6);
 const pw=kind==='NOT'?9:11,pl=plate(kind,pw,4.4);pl.position.set(0,kind==='NOT'?3.4:kind==='OR'?5:4.6,5.65);if(rz){pl.rotation.z=-rz;pl.position.set(0,4.4,5.65);pl.scale.setScalar(.8)}g.add(pl);return{g,m,kind,x,y}}
function battery(p,x,y){const g=grp(p);g.position.set(x,y,3.4);const a=cyl(4.4,4.4,13,C.blk,g,1.6,0,0);a.rotation.z=Math.PI/2;const b=cyl(4.45,4.45,6,C.org,g,-7,0,0);b.rotation.z=Math.PI/2;const c=cyl(1.6,1.6,1.8,C.steel,g,-10.8,0,0);c.rotation.z=Math.PI/2;const pl=plate('+',4.4,4.4,'#f0762a','#fff');pl.position.set(-7,0,4.7);g.add(pl);return g}
const skinM=M('#d99a68',{s:.12,amt:.45,em:'#ff3a10',ei:0});
skinM.vertexColors=true;const nailM=M('#efb79a',{s:.05,amt:.12});nailM.vertexColors=true;
const b64=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);const handG={};for(const k in HAND){const h=HAND[k],g=new T.BufferGeometry(),p=Float32Array.from(b64(h.p,Int16Array),v=>v/500);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(b64(h.n,Int8Array),3,true));g.setAttribute('color',new T.BufferAttribute(b64(h.c,Uint8Array),3,true));g.setIndex(new T.BufferAttribute(b64(h.i,h.w?Uint32Array:Uint16Array),1));handG[k]=g}
const lathe=(pts,m,p,x,y,z,sx=1,sz=1)=>{const o=me(new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])),48),m,p,x,y,z);o.scale.set(sx,1,sz);return o};
function hand(flip){const o=grp(X2),g=grp(o);g.scale.x=flip;for(const k in handG)me(handG[k],k==='skin'?skinM:nailM,g);
 lathe([[6.1,0],[6.9,-.25],[7.35,.2],[7.45,3],[7.35,5.6],[7.0,6.2],[6.2,6.1]],C.white,g,7.3,48.6,-1.8,1.08,.9);const bt=cyl(.75,.75,.5,C.cream,g,2.6,51.8,4.1);bt.rotation.x=1.35;
 lathe([[7.2,0],[8.0,-.2],[8.5,.5],[8.55,2.2],[8.2,2.8],[8.5,3.6],[8.9,9],[8.6,12],[9.2,17],[9.0,21],[9.8,30],[10.6,70]],C.teal,g,7.3,53.4,-1.8,1.06,.92);return o}
const HD=[hand(1),hand(-1)],hdir=[V(-.46,-.66,.60).normalize(),V(.46,-.66,.60).normalize()];HD.forEach((h,i)=>{h.quaternion.setFromUnitVectors(V(0,1,0),hdir[i])});
const tipOn=(i,o,near)=>{const h=HD[i];h.visible=near>.01;if(!h.visible)return;const p=o.getWorldPosition(V(0,0,0));h.position.copy(p).addScaledVector(hdir[i],3.4+(1-near)*62)};
const cur=new T.InstancedMesh(new T.SphereGeometry(1,12,10),M('#fff3b8',{em:'#ffe27a',ei:1.1,amt:0}),420);cur.frustumCulled=false;scene.add(cur);
const conf=new T.InstancedMesh(new T.BoxGeometry(1.7,.14,1),M('#ffffff',{amt:0}),240);conf.frustumCulled=false;for(let i=0;i<240;i++)conf.setColorAt(i,new T.Color(['#ff7a2c','#f6c22f','#2b9c9a','#2f78c9','#fff6e2'][i%5]));scene.add(conf);
const chips=new T.InstancedMesh(new RoundedBoxGeometry(3.4,1.2,3.4,2,.3),M('#ffffff',{amt:.3,em:'#7a3a00',ei:.25}),300);chips.frustumCulled=false;for(let i=0;i<300;i++)chips.setColorAt(i,new T.Color(['#f0762a','#2f8fd6','#d8402f','#f6c22f'][i%4]));scene.add(chips);
// ---- crowd
const CN=260,crB=new T.InstancedMesh(new T.CapsuleGeometry(1.15,1.7,4,12),M('#ffffff',{amt:.3}),CN),crH=new T.InstancedMesh(new T.SphereGeometry(.95,14,10),C.skin,CN),crK=new T.InstancedMesh(new T.SphereGeometry(1.12,14,8,0,7,0,1.6),M('#ffffff',{amt:0}),CN),crA=new T.InstancedMesh(new T.CapsuleGeometry(.4,2,3,8),C.skin,CN*2);for(const o of[crB,crH,crK,crA]){o.castShadow=true;o.frustumCulled=false;scene.add(o)}
for(let i=0;i<CN;i++){crB.setColorAt(i,new T.Color(['#f0762a','#2b9c9a','#d63f2f','#2f78c9'][i%4]));crK.setColorAt(i,new T.Color(i%3?'#f6c22f':'#fff6e2'))}
const cm=new T.Object3D(),cq=new T.Object3D();cm.add(cq);
const tipP=(i,p,near,dir=hdir[i],sc=1,roll=i?.32:-.32)=>{const h=HD[i];h.visible=near>.01;h.scale.setScalar(sc);{const zz=V(0,.3,1).addScaledVector(dir,-V(0,.3,1).dot(dir)).normalize(),xx=dir.clone().cross(zz);h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx,dir,zz));h.rotateY(roll)}if(h.visible)h.position.copy(p).addScaledVector(dir,(3.4+(1-near)*62)*sc)};

// ---- live wires: a copper tube, and a hot tube drawn only where the current has reached
const hotM=M('#ffb52e',{em:'#ffae12',ei:1.15,amt:.25});
function lw(p,pts,r=1.0){const w=wire(p,pts,'#9a5f3f',r);w.seg=w.o.geometry.index.count/60;w.hot=me(new T.TubeGeometry(w.c,w.seg,r*1.14,10),hotM,p);w.hot.castShadow=false;w.m.emissiveIntensity=0;w.u0=0;w.u1=0;return w}
const setW=(w,grow,u0,u1)=>{w.o.visible=grow>.01;w.o.geometry.setDrawRange(0,Math.floor(w.seg*cl(grow))*60);const a=Math.floor(w.seg*cl(u0)),b=Math.ceil(w.seg*Math.min(cl(u1),cl(grow)));w.hot.visible=b>a;w.hot.geometry.setDrawRange(a*60,Math.max(0,b-a)*60);w.u0=cl(u0);w.u1=Math.min(cl(u1),cl(grow))};
function push(p,x,y,col,s=1){const g=grp(p);g.position.set(x,y,0);g.scale.setScalar(s);rb(17,17,2.6,1.4,C.cream,g,0,0,.8);for(const a of[-1,1])for(const b of[-1,1]){const q=cyl(.8,.8,.5,C.steel2,g,a*6.6,b*6.6,2.2,12);q.rotation.x=Math.PI/2}const rg=cyl(6.6,7,2.6,C.steel,g,0,0,3,40);rg.rotation.x=Math.PI/2;const m=M(col,{s:.2,amt:.5,em:col,ei:0});const k=grp(g);const c=me(new T.CylinderGeometry(5.2,5.4,4.4,40),m,k,0,0,2.2);c.rotation.x=Math.PI/2;const d=me(new T.SphereGeometry(5.2,36,14,0,7,0,1.57),m,k,0,0,4.4);d.rotation.x=Math.PI/2;d.scale.y=.28;const tip=grp(k);tip.position.set(0,0,5.9);return{g,k,m,tip,v:0,set(v){this.v=v;k.position.z=lp(3.4,.6,v);m.emissiveIntensity=.55*v}}}

function person(p,shirt,s,cap){const skin=M('#e8b080',{amt:.2});const g=grp(p);g.scale.setScalar(s);me(new T.CapsuleGeometry(2.5,4,6,20),shirt,g,0,5,0);const h=grp(g);h.position.y=12.6;me(new T.SphereGeometry(4,32,24),skin,h);const cp=me(new T.SphereGeometry(4.3,28,14,0,7,0,1.45),cap,h,0,.5,-.2);rb(5.4,.7,4,.3,cap,h,0,1.9,4.2);const arms=[-1,1].map(q=>{const a=grp(g);a.position.set(q*3,8,0);me(new T.CapsuleGeometry(.85,4.6,4,12),shirt,a,0,-2.6,0);me(new T.SphereGeometry(1.25,14,12),skin,a,0,-5.8,0);return a}),legs=[-1,1].map(q=>{const a=grp(g);a.position.set(q*1.3,2.4,0);me(new T.CapsuleGeometry(1.05,3.4,4,12),C.navy,a,0,-2.2,0);rb(2.4,1.4,3.6,.5,C.blk,a,0,-4.6,.6);return a});return{g,h,arms,legs}}

function lab(txt,w,h,bg='#ffd53e',fg='#241c30',font='900 100px Mont',res=512){const H1=Math.round(res*h/w);const o=new T.Mesh(new T.PlaneGeometry(w,h),M('#ffffff',{amt:.1,map:cv(res,H1,(x,a,b)=>{x.fillStyle=bg;x.fillRect(0,0,a,b);x.strokeStyle='#241c30';x.lineWidth=res*.02;x.strokeRect(0,0,a,b);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.direction=/[\u0600-\u06ff]/.test(txt)?'rtl':'ltr';let s=parseInt(font.match(/(\d+)px/)[1]);x.font=font;const k=Math.min(1,a*.9/x.measureText(txt).width,b*.95/s);x.font=font.replace(/\d+px/,Math.floor(s*k)+'px');x.fillText(txt,a/2,b*.53)})}));return o}
// ================= THE MACHINE THAT RUNS ANY EQUATION =================
const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
const bxg=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
const hzT=cv(512,64,(x,w,h)=>{x.fillStyle='#f6c22f';x.fillRect(0,0,w,h);x.fillStyle='#2b2a3a';for(let i=-1;i<9;i++){x.beginPath();x.moveTo(i*64,h);x.lineTo(i*64+32,h);x.lineTo(i*64+64,0);x.lineTo(i*64+32,0);x.fill()}}),hzM=M('#ffffff',{map:hzT,s:.1,amt:.4});
const lamR=M('#ff4a3a',{em:'#ff2a1a',ei:0,amt:.1}),lamG=M('#46d67a',{em:'#2aff78',ei:0,amt:.1});
// ---------- workers, drawn in one go
let crN=0;cm.rotation.order='YXZ';
function wk(t,X,Y,Z,ry=0,m='idle',s=.85){if(crN>=CN)return;const i=crN++,p=i*1.7;let y=Y,rx=0,ay=2.1,az=.25,ar=0,ex=1.7;if(m==='cheer'){y+=Math.abs(Math.sin(t*9+p))*2.6*s;ay=4.2;az=-.35+.35*Math.sin(t*18+p)}else if(m==='run'){y+=Math.abs(Math.sin(t*22+p))*.9*s;rx=.22;ay=4;az=-.5*Math.sin(t*22+p)}else if(m==='haul'){y+=Math.abs(Math.sin(t*14+p))*.4;rx=.42;ay=2.9;ar=-1.2;az=0;ex=1.2}else if(m==='lie'){rx=-1.5;y+=.9;ay=3.6;az=-.9}else if(m==='look'){rx=-.16;ay=4;az=-.6;ex=1.5}else if(m==='hold'){y+=Math.abs(Math.sin(t*6))*1.6;ay=3.3;az=1.57;ex=2.7}else y+=.12*Math.sin(t*4+p);
 cm.position.set(X,y,Z);cm.rotation.set(rx,ry,0);cm.scale.setScalar(s);const S=(im,k,x1,y1,rz=0,r2=0)=>{cq.position.set(x1,y1,r2?1.3:0);cq.rotation.set(r2,0,rz);cm.updateMatrixWorld(true);im.setMatrixAt(k,cq.matrixWorld)};S(crB,i,0,2);S(crH,i,0,4.4);S(crK,i,0,4.6);S(crA,i*2,-ex,ay,-az,ar);S(crA,i*2+1,ex,ay,az,ar)}
const row=(t,n,x0,x1,y,z,ry,m,jz=3)=>{for(let i=0;i<n;i++)wk(t,lp(x0,x1,n<2?0:i/(n-1))+(rnd(i,31)-.5)*2,y,z+(rnd(i,32)-.5)*jz,ry+(rnd(i,33)-.5)*.6,m)};
// ---------- screens on the machines
const sT=f=>M('#000000',{em:'#ffffff',emap:cv(512,600,(x,w,h)=>{x.fillStyle='#141a2b';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';f(x,w,h)}),ei:1.1,power:1,amt:0});
const bigT=(s,c,f)=>sT((x,w,h)=>{x.fillStyle=c;x.font=f;x.fillText(s,w/2,h/2)});
// ---------- crane hook, the big picture, the stop sign
const HK=grp();{rb(6,8,5,.8,C.yel,HK,0,16,0);rb(6.4,1.6,5.4,.2,C.blk,HK,0,16,0);for(const q of[-1,1]){cyl(.35,.35,400,C.blk,HK,q*1.5,220,0,8);const a=cyl(.35,.35,16.5,C.blk,HK,q*4.6,6.4,0,8);a.rotation.z=q*.72}const h=me(new T.TorusGeometry(1.8,.6,10,20,4.4),C.steel,HK,0,11,0)}
const hookAt=(on,x,y,z,rz=0)=>{HK.visible=on;HK.position.set(x,y,z);HK.rotation.z=rz};

const YE='#ffd34d',GRN='#7dffb0',RD='#ff5a4a';
// a canvas screen that is redrawn only when its key changes
const dyn=(w,h)=>{const m=cv(w,h,()=>{});return{m,key:null,set(k,f){if(k===this.key)return;this.key=k;const x=m.userData.x;x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle='#141a2b';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.direction='ltr';f(x,w,h);x.restore();m.needsUpdate=true}}};
const scrM=(d,ei=1.1)=>M('#000000',{em:'#ffffff',emap:d.m,ei,power:1,amt:0});
const txt=(x,s,X,Y,f,c,w)=>{x.font=f;x.fillStyle=c;x.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';w?x.fillText(s,X,Y,w):x.fillText(s,X,Y)};
function gear(p,r,n,d,m,x,y,z){const s=new T.Shape();for(let i=0;i<n*4;i++){const a=(i+.5)/(n*4)*6.2832,q=i%4<2?r:r*.78;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}s.closePath();const h=new T.Path();h.absarc(0,0,r*.26,0,6.2832,true);s.holes.push(h);return me(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,p,x,y,z)}
// ---------- number blocks, made on demand
const QC={o:'#f0762a',b:'#2f78c9',t:'#2b9c9a',r:'#d63f2f',y:'#eeb33c',g:'#3fae6a',w:'#8f90a3',p:'#8a62c9'},QP=['o','b','t','r','y','g','p'],QB={},qG=new RoundedBoxGeometry(9,9,9,3,1.1);
function qb(s,c,x,y,z,k=1,ry=0,rz=0,rx=0){if(k<.02)return;const key=s+c,L=QB[key]||(QB[key]={m:M('#ffffff',{s:.12,amt:.5,em:QC[c],ei:.12,map:cv(256,256,(x,w)=>{x.fillStyle=QC[c];x.fillRect(0,0,w,w);x.fillStyle='#fff6e2';x.beginPath();x.roundRect(34,34,w-68,w-68,34);x.fill();const ar=/[\u0600-\u06ff]/.test(s);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#241c30';x.font=ar?'120px Bukra':`900 ${s.length>2?84:s.length>1?116:150}px Mont`;x.fillText(s,w/2,w/2+6)})}),a:[],n:0});if(L.n>=L.a.length)L.a.push(me(qG,L.m,X2));const o=L.a[L.n++];o.visible=true;o.position.set(x,y,z);o.scale.setScalar(k);o.rotation.set(rx,ry,rz);return o}
const qbReset=()=>{for(const k in QB)QB[k].n=0},qbDone=()=>{for(const k in QB){const L=QB[k];for(let i=L.n;i<L.a.length;i++)L.a[i].visible=false}};
const arcP=(A9,B9,u,H)=>V(lp(A9[0],B9[0],u),lp(A9[1],B9[1],u)+Math.sin(Math.PI*u)*H,lp(A9[2],B9[2],u));
// ---------- the plot: the empty socket
const FL9=grp(),PY=5.1;rb(47.5,1.6,47.5,.3,C.steel2,FL9,0,4.3,0);for(const q of[-1,1]){rb(47.6,1.7,2.4,0,hzM,FL9,0,4.32,q*22.6);rb(2.4,1.7,47.6,0,hzM,FL9,q*22.6,4.34,0)}for(let i=0;i<4;i++)for(let j=0;j<4;j++)rb(9.6,.3,9.6,.1,(i+j)%2?C.steel:C.steel2,FL9,-15+i*10,5.05,-15+j*10);
// ---------- the arithmetic part
function alu(p,s=1,det=1){const g=grp(p);g.scale.setScalar(s);const q=grp(g),bm=M('#f0762a',{s:.14,em:'#ff2406',ei:0}),tm=M('#2b9c9a',{s:.14,em:'#ff2406',ei:0}),d=dyn(512,400);
 rb(28,3,20,.6,C.dark,q,0,1.5,0);rb(28.3,1.4,20.3,0,hzM,q,0,3.3,0);rb(21,22,15,1.4,bm,q,0,14.5,0);for(const k of[-1,1]){rb(3.4,24,16.8,.9,tm,q,k*11.2,15,0);if(det)for(let i=0;i<4;i++){const b=cyl(.8,.8,.7,C.steel,q,k*11.2,6.5+i*5.6,8.5,6);b.rotation.x=1.571}}rb(26,3,17.4,1,tm,q,0,26.4,0);
 for(const k of[-1,1]){cyl(5.4,2.2,6.4,C.steel,q,k*6,31,0,28);cyl(5.7,5.7,1.1,C.yel,q,k*6,34,0,28)}
 rb(17,13.4,1.6,.8,C.blk,q,0,17.6,7.6);const sc=me(new T.PlaneGeometry(15,11.7),scrM(d),q,0,17.6,8.5);sc.castShadow=false;rb(13,5.4,6,.8,C.dark,q,0,7.4,9);rb(9.6,2.8,.4,0,C.gold,q,0,7.4,12.1);
 const g1=gear(q,6.4,10,2.2,C.yel,14.6,12.5,5.2),g2=gear(q,4.2,8,2.2,C.steel,15.6,22.6,5.2);const lm=M('#8d93a8',{em:'#ffb52e',ei:0,amt:.2});me(new T.SphereGeometry(1.7,18,12),lm,q,-10.6,29.4,5);
 const pl9=grp(q);if(det){const l=lab('ALU',12,4.2,'#f6c22f');l.position.set(0,3,10.4);pl9.add(l)}
 bm.emissiveIntensity=tm.emissiveIntensity=lm.emissiveIntensity=0;return{g,q,d,lm,pl9,heat(v){bm.emissiveIntensity=tm.emissiveIntensity=v},spin(a){g1.rotation.z=a;g2.rotation.z=-a*1.25+.2},sq(v){q.scale.set(1+v*.6,1-v,1+v*.6)}}}
// ---------- the reading part: a tower with one eye and a horn
function cun(p){const g=grp(p),d=dyn(512,300);rb(17,3,17,.6,C.dark,g,0,1.5,0);rb(17.3,1.4,17.3,0,hzM,g,0,3.3,0);rb(9,15,9,.8,C.navy,g,0,11,0);for(const a of[-1,1])for(const b of[-1,1])rb(1.6,15,1.6,.2,C.steel,g,a*6,11,b*6);rb(18,12,14,1.4,C.blue,g,0,24.5,0);rb(15.4,9.4,1,.5,C.blk,g,0,24.6,7);const sc=me(new T.PlaneGeometry(14,8.2),scrM(d),g,0,24.6,7.56);sc.castShadow=false;rb(20,2,16.4,.7,C.org,g,0,31.4,0);
 cyl(1.4,1.8,4,C.steel,g,0,33.6,0,14);const ey=grp(g);ey.position.set(0,40,0);me(new T.SphereGeometry(6,36,26),M('#fff6e2',{amt:.1}),ey);const ir=me(new T.SphereGeometry(3.3,26,18),M('#1fa8c9',{em:'#22d3ff',ei:.35,amt:.1}),ey,0,0,3.7);ir.scale.z=.8;me(new T.SphereGeometry(1.8,20,14),C.blk,ey,0,0,5.3);const lid=me(new T.SphereGeometry(6.4,36,14,0,7,0,1.25),C.org,ey,0,.1,0);
 const hn=grp(g);hn.position.set(-10,25,3);hn.rotation.z=1.75;hn.rotation.y=-.35;const hc=me(new T.CylinderGeometry(5,1.2,9,28,1,true),M('#f6c22f',{s:.2,side:T.DoubleSide}),hn,0,6,0);cyl(1.6,1.6,3,C.dark,hn,0,.6,0,16);const l=lab('Control Unit',14,3.6,'#f6c22f','#241c30','900 74px Mont');l.position.set(0,3,8.8);g.add(l);return{g,d,ey,lid,hn,l}}
const EN=grp(),AL=alu(EN),CU=cun(EN);AL.g.position.set(-8,0,4);CU.g.position.set(15,0,-12);
// small drawers on top of it
const RG=grp(EN),rgD=dyn(832,360);{for(const q of[-1,1])rb(1.8,14,1.8,.3,C.steel,RG,q*11,-6,0);rb(28,13,6,1,C.navy,RG,0,6,0);rb(28.3,1.4,6.3,0,hzM,RG,0,-1,0);const o=me(new T.PlaneGeometry(26,11.3),scrM(rgD),RG,0,6,3.1);o.castShadow=false}
// the small fast store
const CSH=grp(EN);{rb(17,3,14,.6,C.dark,CSH,0,1.5,0);rb(17.3,1.4,14.3,0,hzM,CSH,0,3.3,0);rb(16,21,2,.5,C.teal,CSH,0,14,-5);for(const q of[-1,1])rb(1.8,21,11,.4,C.org,CSH,q*7.6,14,0);for(let k=0;k<4;k++)rb(14,1,10,.2,C.cream,CSH,0,4.4+k*6,0);for(let k=0;k<6;k++){const o=rb(3,1,8,.2,k%2?C.white:C.red,CSH,-7.5+k*3,25.5,6.5);o.rotation.x=.5}const l=lab('Cache',11,3.6,'#f6c22f');l.position.set(0,29.6,5);rb(13,5,1.4,.5,C.dark,CSH,0,29.6,4);CSH.add(l)}
// wings and jets, for one flight
const WNG=grp(EN);for(const q of[-1,1]){const w=rb(44,1.8,15,.7,C.white,WNG,q*36,18,2);w.rotation.z=q*.10;const w2=rb(45,2,3,.5,C.red,WNG,q*36,18,9.4);w2.rotation.z=q*.10;const j=cyl(3.4,4,12,C.steel2,WNG,q*30,12,2,24);j.rotation.x=1.571;const j2=cyl(4.1,4.1,2,C.yel,WNG,q*30,12,8,24);j2.rotation.x=1.571}rb(2,20,13,.7,C.red,WNG,-8,42,-10);
// ---------- the wired version
const PNL=panel(0,5,0,46,64);const PW=[];function chip9(s,col,x,y,w=10){const g=grp(PNL);g.position.set(x,y,1.6);rb(w,10,4,1.2,M(col,{s:.2,amt:.6}),g);const l=lab(s,w*.72,7,'#fff6e2','#241c30','900 230px Mont',256);l.position.z=2.1;g.add(l);return g}
const PC2=[chip9('9','#2f78c9',-14,9),chip9('4','#2f78c9',4,9),chip9('−','#8a62c9',-5,27),chip9('7','#2f78c9',15,27),chip9('×','#d63f2f',4,43)];
const PC=[chip9('3','#2f78c9',-14,9),chip9('5','#2f78c9',4,9),chip9('+','#f0762a',-5,27),chip9('2','#2f78c9',15,27),chip9('×','#d63f2f',4,43)],pcT=[3.45,3.55,3.68,3.6,3.8],prD=dyn(512,256);{const g=grp(PNL);g.position.set(4,57,1.6);rb(20,10.6,4,1.2,C.blk,g);const o=me(new T.PlaneGeometry(18,8.8),scrM(prD),g,0,0,2.1);o.castShadow=false}
const WP=[[[-14,14],[-14,18],[-8,18],[-8,22]],[[4,14],[4,18],[-2,18],[-2,22]],[[-5,32],[-5,35],[1,35],[1,38]],[[15,32],[15,35],[7,35],[7,38]],[[4,48],[4,51.6]]].map(p=>lw(PNL,p.map(([a,b])=>[a,b,3]),.95));
const WQ=[[[-14,14],[-14,38],[-10,43],[-1,43]],[[4,14],[10,20],[10,34],[-1,36],[-5,32]],[[15,32],[19,45],[14,57]]].map(p=>lw(PNL,p.map(([a,b])=>[a,b,3.4]),.95));
const PILE=grp();[[-16,5,20,9],[2,6,26,11],[17,5,19,8],[-6,4,32,7],[12,10,24,7]].forEach(([x,y,z,r],i)=>{const o=me(new T.TorusKnotGeometry(r,.95,120,8,2+i%3,5+i%2*2),[C.cop,hotM,M('#9a5f3f',{s:.5}),C.red,C.teal][i%5],PILE,x,y,z);o.rotation.set(1.2+i,.4*i,.3)});
// ---------- memory: numbers and steps written on the big wall
const RWD=dyn(4096,900),RAMG=city.ram;{const o=new T.Mesh(new T.PlaneGeometry(118,26),scrM(RWD,.95));o.position.set(42.5,17.6,0);o.rotation.y=-Math.PI/2;RAMG.add(o)}
const RC=12,cellP=(c,r)=>[42.5,17.6+13-26*(r+.5)/3,-59+118*(c+.5)/RC];
function ramWall(key,cells,hot){RWD.set(key,(x,w,h)=>{x.fillStyle='#123c44';x.fillRect(0,0,w,h);const cw=w/RC,ch=h/3;for(let c=0;c<RC;c++)for(let r=0;r<3;r++){const k=c+','+r,v=cells[k];x.fillStyle=v?(k===hot?'#ffd34d':v[1]||'#fff6e2'):'#1d5a62';x.beginPath();x.roundRect(c*cw+12,r*ch+12,cw-24,ch-24,26);x.fill();txt(x,String(r*RC+c).padStart(2,'0'),c*cw+56,r*ch+44,'800 40px Mont',v?'#7a6f86':'#3f8a90');if(v){const a=/[\u0600-\u06ff]/.test(v[0]);txt(x,v[0],(c+.5)*cw,(r+.56)*ch,a?'92px Bukra':'900 170px Mont','#241c30',cw-60)}}})}
// ---------- the road to memory
const RDG=grp(),RY9=17,rdB=rb(1,1.8,15,0,C.dark,RDG),rdE=[-1,1].map(q=>rb(1,2.6,1.4,0,C.org,RDG)),rdS=new T.InstancedMesh(new T.BoxGeometry(5,.3,1),M('#fff6e2',{amt:0}),70),rdP=[...Array(16)].map(()=>rb(3,30,8,.4,C.steel2,RDG));rdS.frustumCulled=false;RDG.add(rdS);
const TRK=city.trucks[0].clone();X2.add(TRK);TRK.scale.setScalar(1.7);TRK.rotation.set(0,1.571,0);
// ---------- someone doing sums by hand
const PSN=grp(),HU=person(PSN,C.teal,2.3,C.org);HU.g.position.set(-2,14,-6);rb(48,3,18,1,C.cop,PSN,0,22,13);for(const a of[-1,1])for(const b of[-1,1])rb(3,17,3,.4,C.org2,PSN,a*20,13,13+b*6);const nbD=dyn(512,360),NBK=grp(PSN);NBK.position.set(-2,24.2,20);NBK.rotation.x=-1.0;rb(21,15,1,.4,C.white,NBK,0,5,0);{const o=me(new T.PlaneGeometry(19.6,13.8),M('#ffffff',{map:nbD.m,amt:.05}),NBK,0,5,.56);o.castShadow=false}
const SNL=grp();{const b=me(new T.CapsuleGeometry(3,20,6,18),M('#e8b46a',{s:.2,amt:.5}),SNL,0,3,0);b.rotation.z=1.571;b.scale.y=1;const h=me(new T.SphereGeometry(4.2,22,16),M('#e8b46a',{s:.2,amt:.5}),SNL,-13,6.4,0);for(const q of[-1,1]){const s=cyl(.5,.5,6,C.gold,SNL,-14,11.4,q*1.8,8);s.rotation.z=.25;me(new T.SphereGeometry(1.5,14,10),C.white,SNL,-14.8,14.6,q*1.9);me(new T.SphereGeometry(.7,10,8),C.blk,SNL,-15.9,14.8,q*2.1)}for(let k=0;k<3;k++){const s=me(new T.TorusGeometry(8.4-k*2.7,2.3,14,40),k%2?C.org:C.org2,SNL,2,12.6,0);s.scale.z=1.7+k*.5}me(new T.SphereGeometry(2.6,18,12),C.org,SNL,2,12.6,2.4)}
// ---------- a clock with a pendulum
const ckT=cv(700,700,(x,w)=>{x.translate(350,350);x.fillStyle='#fbf0cf';x.beginPath();x.arc(0,0,346,0,7);x.fill();x.strokeStyle='#2b2438';for(let i=0;i<60;i++){const a=i/60*6.2832;x.lineWidth=i%5?6:20;x.beginPath();x.moveTo(Math.cos(a)*320,Math.sin(a)*320);x.lineTo(Math.cos(a)*(i%5?296:262),Math.sin(a)*(i%5?296:262));x.stroke()}});
const CK=grp();{const r=cyl(17.4,17.4,4,C.org,CK,0,0,-1,56);r.rotation.x=1.571;const f=me(new T.CircleGeometry(15.6,56),M('#ffffff',{map:ckT,s:.15,amt:.25}),CK,0,0,1.12);f.castShadow=false;const e=me(new T.TorusGeometry(16.4,1,10,60),C.yel,CK,0,0,1)}const ckH=[[1.6,9.4,C.blk],[1.2,13,C.blk],[.8,14.4,C.red]].map(([w,l,m],i)=>{const g=grp(CK);g.position.z=1.9+i*.5;rb(w,l,.45,.1,m,g,0,l*.42,0);return g});{const h=cyl(1.5,1.5,1.8,C.steel,CK,0,0,2.8,20);h.rotation.x=1.571}
const CKP=grp(CK);CKP.position.set(0,-15,-2.4);rb(1.4,26,.8,.2,C.gold,CKP,0,-13,0);{const b=cyl(5,5,1.8,C.gold,CKP,0,-28,0,36);b.rotation.x=1.571}
const CKS=grp();for(const q of[-1,1])rb(3,62,3,.5,C.steel2,CKS,q*19,31,-20);rb(44,4,8,.8,C.dark,CKS,0,63.6,-20);
// ---------- the big button
const BTN=grp();BTN.position.set(0,0,62);rb(44,6,30,1.2,C.dark,BTN,0,3,-2);rb(44.3,1.6,30.3,0,hzM,BTN,0,6.6,-2);rb(32,12,16,1,C.steel2,BTN,0,11,-6);const BTF=grp(BTN);BTF.position.set(0,20,0);BTF.rotation.x=-.78;rb(42,34,4,2.4,C.cream,BTF,0,0,-2);{const r=cyl(12.6,13.4,3,C.steel,BTF,0,4,1.2,48);r.rotation.x=1.571}const BTK=grp(BTF);BTK.position.set(0,4,0);{const m=M('#e0301f',{s:.2,amt:.35,em:'#ff2a10',ei:.25}),c=cyl(10.4,10.8,6,m,BTK,0,0,3,48);c.rotation.x=1.571;const d=me(new T.SphereGeometry(10.4,48,16,0,7,0,1.571),m,BTK,0,0,6);d.rotation.x=1.571;d.scale.y=.26}{const l=lab('عايزين',30,8,'#241c30','#ffd53e','150px Bukra');l.position.set(0,-12.4,.2);BTF.add(l)}const btD=dyn(200,150);{rb(9,7.4,1.4,.5,C.blk,BTF,15,12,.4);const o=me(new T.PlaneGeometry(7.8,5.9),scrM(btD),BTF,15,12,1.16);o.castShadow=false}for(const a of[-1,1])for(const b of[-1,1]){const s=cyl(1,1,.8,C.steel2,BTF,a*18.4,b*14.4,.3,6);s.rotation.x=1.571}
// ---------- the squeeze
const PRS=grp();rb(46,7,34,1.2,C.steel2,PRS,0,3.5,0);rb(46.3,2,34.3,0,hzM,PRS,0,1.2,0);cyl(6,6,120,C.steel,PRS,0,66,0,28);cyl(8,8,8,C.org,PRS,0,10,0,28);
// ---------- the line: three stations over a belt
const DK=15,BT=19,LN=grp(),dkT=cv(1024,1024,(x,w)=>{x.fillStyle='#fff';x.fillRect(0,0,w,w);x.strokeStyle='#c4bccb';x.lineWidth=7;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,w);x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke()}x.fillStyle='#d6cedb';for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i*3+j*5)%7==0)x.fillRect(i*128+8,j*128+8,112,112)});
const DEC=grp();rb(108,3,196,.8,C.dark,DEC,0,DK-1.6,26);{const o=me(new T.PlaneGeometry(106,194),M('#b8a9bd',{map:dkT,s:.05,amt:.5}),DEC,0,DK,26);o.rotation.x=-1.571;o.castShadow=false}for(const q of[-1,1]){rb(2,4,196,0,hzM,DEC,q*54,DK-1,26);for(let k=0;k<9;k++)rb(1,7,1,.2,C.org,DEC,q*52,DK+3.5,-66+k*23);rb(1,1,192,.2,C.org,DEC,q*52,DK+7,26)}
const belt=(p,len,w=15)=>{const g=grp(p);rb(w,3,len,.6,C.steel2,g,0,BT-1.6,0);for(const q of[-1,1])rb(1.5,4,len,.4,C.org,g,q*w/2,BT-1,0);const n=Math.round(len/7),s=[...Array(n)].map(()=>rb(w-2.4,.3,1.6,0,C.gold,g,0,BT,0));return{g,len,n,s,run(m){s.forEach((o,i)=>{o.position.z=((((i*len/n+m)%len)+len)%len)-len/2})}}};
const BL1=belt(LN,176);BL1.g.position.z=22;const ST=[-34,6,46],stL=[],stN=['1 نجيب','2 نفهم','3 ننفّذ'];
ST.forEach((z,i)=>{const g=grp(LN);g.position.set(0,DK,z);rb(14,5,20,.8,C.dark,g,-20,2.5,0);rb(14.3,1.5,20.3,0,hzM,g,-20,5.4,0);rb(6,36,7,1,[C.teal,C.blue,C.red][i],g,-21,22,0);if(i!==1){rb(34,5,6,1,[C.teal,C.blue,C.org2][i],g,-6,40,0)}else{rb(5,30,6,.8,C.blue,g,13,15,0);rb(42,5,8,1,C.blue,g,-4,32,0)}
 const s=grp(g);s.position.set(-7,i===1?40.6:48.4,3);s.rotation.y=.12;s.rotation.x=-.22;rb(27,10.6,2,.9,C.dark,s);const l=lab(stN[i],25,8.8,'#f6c22f','#241c30','150px Bukra');l.position.z=1.1;s.add(l);const m=M('#5d6a80',{em:'#2aff78',ei:0,amt:.1});me(new T.SphereGeometry(2.6,20,14),m,g,10.6,i===1?37:45,3);stL.push(m)});
const CLW=grp(LN);{cyl(.5,.5,60,C.blk,CLW,0,34,0,8);rb(9,2.6,6,.5,C.yel,CLW,0,3.4,0);for(const q of[-1,1]){const a=rb(1.2,8,4,.3,C.steel,CLW,q*5.2,-1,0);a.rotation.z=q*-.18}}
const SCN=grp(LN);SCN.position.set(0,DK+27,ST[1]);{const t9=me(new T.TorusGeometry(4.6,1.2,12,36),C.gold,SCN);t9.rotation.x=1.571;me(new T.SphereGeometry(3.6,24,18),M('#bdf3ff',{em:'#22d3ff',ei:.8,amt:.1}),SCN,0,-.6,0)}const SCB=grp(LN);SCB.position.set(0,BT,ST[1]);{const m=M('#7fe6ff',{em:'#22d3ff',ei:1.1,amt:0});const r=me(new T.TorusGeometry(8.6,.8,10,44),m,SCB);r.rotation.x=1.571;r.castShadow=false;for(let k=0;k<6;k++){const a=k/6*6.283+.3,o=cyl(.22,.22,20,m,SCB,Math.cos(a)*4.6,11,Math.sin(a)*4.6,6);o.rotation.set(-Math.sin(a)*-.42,0,Math.cos(a)*.42);o.castShadow=false}}
const HMR=grp(LN);HMR.position.z=ST[2];cyl(1.6,1.6,19,C.steel,HMR,0,14.5,0,16);rb(13,9,12,1.2,C.red,HMR,0,4.5,0);rb(13.3,1.8,12.3,0,hzM,HMR,0,1.2,0);
// ---------- the question on the line
const BRK=grp(),BL2=belt(BRK,96);BL2.g.position.set(0,0,62);const BRA=.42,BLs=[1,-1].map(s=>{const b=belt(BRK,58);b.g.rotation.y=-s*BRA;b.g.position.set(s*Math.sin(BRA)*29,.05*s,14-Math.cos(BRA)*29);return b});cyl(11.5,11.5,3.6,C.dark,BRK,0,BT-1.6,13,40);const BLD9=grp(BRK);BLD9.position.set(0,BT+.8,17);rb(2.6,4,20,.8,C.red,BLD9,0,1.4,-8);
const brEnd=[1,-1].map(s=>{const g=grp(BRK);g.position.set(s*Math.sin(BRA)*58,DK,14-Math.cos(BRA)*58);g.rotation.y=-s*BRA*.6;for(const q of[-1,1])rb(3.4,20,5,.8,s>0?C.teal:C.blue,g,q*9.6,10,0);const m=M(s>0?'#2fae6a':'#2f78c9',{em:s>0?'#2aff78':'#3aa0ff',ei:0});rb(25,11,6,1.2,m,g,0,24,0);const l=lab(s>0?'يمين':'شمال',21,8.4,'#fff6e2','#241c30','150px Bukra');l.position.set(0,24,3.2);g.add(l);return{g,m,s}});
const GTY=grp(BRK),gtD=dyn(1024,360);{for(const q of[-1,1])rb(4,48,5,.8,C.org,GTY,q*20,DK+24,10);rb(50,19,4,1.4,C.dark,GTY,0,DK+50,10);const o=me(new T.PlaneGeometry(47,16.5),scrM(gtD),GTY,0,DK+50,12.1);o.castShadow=false;rb(50.3,2,4.3,0,hzM,GTY,0,DK+40,10)}
const PRD=grp(),FTN=person(PRD,M('#8a62c9',{s:.2,amt:.5}),2.2,M('#8a62c9',{s:.2,amt:.4}));FTN.g.position.set(0,11,-4);{for(let k=0;k<3;k++){const o=me(new T.TorusGeometry(4.2-k*1.1,1.5,12,30),k%2?C.white:C.yel,FTN.h,0,2.4+k*1.7,0);o.rotation.x=1.571+.12*(k%2?1:-1)}me(new T.SphereGeometry(1.2,14,10),C.red,FTN.h,0,3.8,4.6)}cyl(11,13,12,C.navy,PRD,0,6,14,32);cyl(11.6,11.6,1.6,C.gold,PRD,0,12.4,14,32);cyl(4,5,2.6,C.gold,PRD,0,14.2,14,24);const orbM=M('#bfa3ff',{em:'#9a5cff',ei:.7,amt:.5,s:.2}),ORB=me(new T.SphereGeometry(6.6,32,24),orbM,PRD,0,20.6,14);
const HSD=dyn(1100,520),HST=grp();rb(46,24,3,1.2,C.dark,HST,0,30,0);{const o=me(new T.PlaneGeometry(43,20.3),scrM(HSD),HST,0,30,1.6);o.castShadow=false}for(const q of[-1,1])rb(3,20,3,.4,C.steel2,HST,q*16,9,-1);
// ---------- eight of them, and the lid
const C8=grp(),CO=[...Array(8)].map((_,i)=>{const a=alu(C8,.385,0);a.g.position.set(-17.2+(i%4)*11.2,PY,i<4?-11:10);return a});
// ---------- the thing in your hand
const PH=grp();{const rr=(s,w,h,r)=>{s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h)};const o=new T.Shape();rr(o,212,436,62);const h=new T.Path();rr(h,192,416,46);o.holes.push(h);const f=me(new T.ExtrudeGeometry(o,{depth:44,bevelEnabled:true,bevelSize:3,bevelThickness:3,bevelSegments:2,curveSegments:16}),M('#3a4668',{s:.02,amt:.4}),PH,0,-16,130);f.rotation.x=-1.571;const b=new T.Shape();rr(b,205,430,56);const k=me(new T.ExtrudeGeometry(b,{depth:3,bevelEnabled:false}),M('#20283f',{s:.02,amt:.5}),PH,0,-15.8,130);k.rotation.x=-1.571;
 rb(330,16,236,10,M('#2d2b3a',{s:.02}),PH,0,-4,356);const l=lab('BATTERY',190,56,'#2d2b3a','#f6c22f','900 100px Mont',1024);l.rotation.x=-1.571;l.position.set(0,4.3,296);PH.add(l);rb(300,12,54,8,C.teal,PH,0,-6,512);for(const q of[-1,1])rb(9,20,70,3,M('#8f90a3',{s:.05}),PH,q>0?217:-217,6,q>0?-60:-20);for(let k=0;k<3;k++){cyl(17,17,16,C.steel,PH,-140+k*44,0,-262,32);cyl(12,12,18,C.blk,PH,-140+k*44,0,-262,32)}rb(120,10,26,8,C.dark,PH,90,-2,-262)}
// ---------- the newcomer
const AIH=grp(),aiD=dyn(800,440);{const w=M('#eef0f6',{s:.05,amt:.4});rb(84,62,52,18,w,AIH);rb(70,42,6,10,C.blk,AIH,0,2,24.4);const o=me(new T.PlaneGeometry(62,34),scrM(aiD,1.3),AIH,0,2,27.6);o.castShadow=false;for(const q of[-1,1]){const e=cyl(13,13,8,C.org,AIH,q*44,2,0,40);e.rotation.z=1.571;const e2=cyl(8,8,10,C.steel2,AIH,q*45,2,0,32);e2.rotation.z=1.571}cyl(1.4,1.4,18,C.steel,AIH,0,40,0,12);me(new T.SphereGeometry(5,24,18),M('#7fe6ff',{em:'#22d3ff',ei:1.1,amt:0}),AIH,0,51,0);const l=lab('AI',26,11,'#241c30','#ffd53e','900 220px Mont');l.position.set(0,-24.4,26.4);AIH.add(l)}
const TKN=330,TK=['2×3','7+1','9−4'].map((s,i)=>{const o=new T.InstancedMesh(new T.BoxGeometry(7.4,4.6,.5),M('#ffffff',{amt:.05,map:cv(256,160,(x,w,h)=>{x.fillStyle=['#fff6e2','#ffe9b0','#d8f1ff'][i];x.fillRect(0,0,w,h);x.strokeStyle='#241c30';x.lineWidth=10;x.strokeRect(0,0,w,h);x.fillStyle='#241c30';x.font='900 96px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText(s,w/2,h/2+5)})}),TKN);o.frustumCulled=false;o.castShadow=true;scene.add(o);return o});
// ---------- the graphics card
const GP=grp();GP.position.set(-38,9,112);{rb(104,46,13,2.4,C.dark,GP,0,27,0);rb(105,6,13.6,1.6,C.org,GP,0,48,0);rb(105,3,13.6,.8,C.org,GP,0,6.5,0);rb(98,4,3,.3,C.gold,GP,0,2,-3);rb(104,40,1.6,.4,C.teal,GP,0,27,-7.4);rb(2.6,60,16,.4,C.steel,GP,-53.6,24,0);for(let k=0;k<3;k++){const t9=me(new T.TorusGeometry(15.6,1.5,12,56),C.steel,GP,-33+k*33,27,6.6);const d=me(new T.CircleGeometry(15.4,48),C.blk,GP,-33+k*33,27,6.56);d.castShadow=false}}
const gpF=[0,1,2].map(k=>{const g=grp(GP);g.position.set(-33+k*33,27,8);const h=cyl(4.4,4.4,3,C.yel,g,0,0,.4,28);h.rotation.x=1.571;const p9=new T.PlaneGeometry(1,1,10,5),p=p9.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i),rr=4+10.4*u,an=v*(.66-.06*u)+u*.45;p.setXYZ(i,Math.cos(an)*rr,Math.sin(an)*rr,v*3)}p9.computeVertexNormals();const bm=M('#c9c6cc',{s:.2,amt:.4,side:T.DoubleSide});for(let i=0;i<9;i++)me(p9,bm,g).rotation.z=i*6.2832/9;return g}),gpM=M('#ffb52e',{em:'#ff9a1a',ei:0,amt:.1});rb(92,1.6,1,.3,gpM,GP,0,44.4,6.8);{}const gpL=lab('GPU',24,8,'#f6c22f');gpL.position.set(34,48,7);GP.add(gpL);
const AD=grp();rb(104,3,62,.8,C.steel2,AD,-38,11,156);rb(104.4,1.6,62.4,0,hzM,AD,-38,9.6,156);const AN9=40*23,aB=new T.InstancedMesh(mergeGeometries([new T.CapsuleGeometry(.62,.9,3,8).translate(0,1.1,0)]),M('#ffffff',{amt:.2}),AN9),aH=new T.InstancedMesh(new T.SphereGeometry(.66,10,8),M('#ffffff',{amt:0}),AN9);for(const o of[aB,aH]){o.frustumCulled=false;o.castShadow=true;AD.add(o)}for(let i=0;i<AN9;i++){aB.setColorAt(i,new T.Color(['#f0762a','#2b9c9a','#2f78c9','#d63f2f'][(i*7)%4]));aH.setColorAt(i,new T.Color(i%3?'#f6c22f':'#fff6e2'))}
// a game pad, and a web over the old card
const PAD=grp();{const m=M('#f6e6c0',{s:.06,amt:.4});rb(40,8,20,4,m,PAD,0,6,0);for(const q of[-1,1]){const h=me(new T.CapsuleGeometry(6.4,14,8,20),m,PAD,q*17,4.6,9);h.rotation.set(1.3,0,q*.35);cyl(3.4,3.8,2.4,C.blk,PAD,q*7.6,11,5,24);me(new T.SphereGeometry(3.4,24,12,0,7,0,1.4),C.dark,PAD,q*7.6,11.6,5)}rb(10,1.6,3.2,.3,C.dark,PAD,-13,10.6,-3);rb(3.2,1.6,10,.3,C.dark,PAD,-13,10.6,-3);[[0,-4,C.red],[0,4,C.gold],[-4,0,C.blue],[4,0,C.teal]].forEach(([a,b,c])=>cyl(1.9,1.9,2,c,PAD,13+a,10.6,-3+b,20))}
const TVS=grp();TVS.position.set(-36,0,140);{rb(58,38,4,1.4,C.blk,TVS,0,25,0);const o=me(new T.PlaneGeometry(54,33.75),M('#000000',{em:'#ffffff',emap:city.scr,ei:1.1,power:1,amt:0}),TVS,0,25,2.1);o.castShadow=false;rb(6,7,4,.4,C.dark,TVS,0,3.5,-1);rb(26,1.6,10,.5,C.dark,TVS,0,.8,0)}
const BLB=bulb(X2,0,0,1.5);
const SPS=grp();{cyl(.8,.8,26,C.steel,SPS,0,13,0,14);for(const[a,m,z]of[[10.4,C.red,.6],[9.5,C.white,.7],[8.9,C.red,.75]]){const o=cyl(a,a,1.4+z*.2,m,SPS,0,32,z,8);o.rotation.set(1.571,.3927,0)}const l=lab('ستوب!',14,6.4,'#d63f2f','#fff','170px Bukra');l.material=M('#ffffff',{amt:0,map:cv(512,234,(x,w,h)=>{x.fillStyle='#d63f2f';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.direction='rtl';x.font='128px Bukra';x.textAlign='center';x.textBaseline='middle';x.fillText('ستوب!',w/2,h/2)})});l.position.set(0,32,1.8);SPS.add(l);const n=lab('الفيزياء',17,5,'#241c30','#ffd53e','120px Bukra');n.position.set(0,18.6,1);SPS.add(n);rb(9,1.6,9,.4,C.dark,SPS,0,.8,0)}
// ---------- clock and cameras
const T2=-1,OT=t=>t,END=153.0667,B0={p:[17,40,124],g:[-3,30,44],f:50};
const K3=[{t:-1,d:.01,p:[14,54,156],g:[0,29,46],dp:[-4.4,-2.2,-8],dg:[0,0,0],f:50},
 {t:1.28,d:.36,p:[-42,54,50],g:[-46,60,-47],dp:[2,2,-4],dg:[0,0,0],f:50},
 {t:3.28,d:.38,p:[34,34,112],g:[0,27,0],dp:[-26,4,-10],dg:[0,1,0],f:52},
 {t:5.9,d:.36,p:[-16,48,74],g:[3,54,0],dp:[10,2,-6],dg:[0,2,0],f:48},
 {t:7.32,d:.36,p:[-42,52,54],g:[-46,60,-47],dp:[2,4,-6],dg:[0,0,0],f:52},
 {t:10.72,d:.38,p:[-36,26,104],g:[0,27,0],dp:[14,6,-8],dg:[0,0,0],f:50},
 {t:13.12,d:.3,p:[30,40,122],g:[0,26,14],dp:[-4,-6,-12],dg:[0,-4,0],f:50},
 {t:14.38,d:.38,p:[-34,24,96],g:[-7,28,4],dp:[14,4,-8],dg:[0,-2,0],f:50},
 {t:16.36,d:.34,p:[14,34,72],g:[-7,25,8],dp:[-10,-2,-4],dg:[0,0,0],f:50},
 {t:18.3,d:.42,p:[-2,40,28],g:[43,20,-4],dp:[6,-6,-4],dg:[0,-1,0],f:50},
 {t:21.62,d:.4,p:[34,38,70],g:[6,37,-8],dp:[-6,2,-4],dg:[0,0,0],f:50},
 {t:24.36,d:.36,p:[36,40,84],g:[1,29,-2],dp:[-10,-2,-4],dg:[0,0,0],f:52},
 {t:25.9,d:.34,p:[-40,52,54],g:[-46,60,-47],dp:[2,3,-5],dg:[0,0,0],f:50},
 {t:26.92,d:.36,p:[-6,36,26],g:[43,20,-2],dp:[8,-3,-4],dg:[0,0,0],f:48},
 {t:28.12,d:.36,p:[-36,34,104],g:[0,30,0],dp:[18,4,-12],dg:[0,0,0],f:52},
 {t:29.92,d:.36,p:[-12,52,152],g:[0,30,46],dp:[8,-2,-8],dg:[0,0,0],f:50},
 {t:32.42,d:.4,p:[-46,48,50],g:[60,20,-2],dp:[6,-4,-6],dg:[4,0,0],f:52},
 {t:33.24,d:.36,p:[-6,38,44],g:[60,20,0],dp:[44,-2,-6],dg:[34,2,-4],f:52},
 {t:35.02,d:.3,p:[12,42,72],g:[-7,28,6],dp:[-8,-2,-4],dg:[0,0,0],f:46},
 {t:35.74,d:.34,p:[36,42,56],g:[70,20,0],dp:[34,0,-6],dg:[26,0,0],f:52},
 {t:36.78,d:.42,p:[-52,58,58],g:[66,18,0],dp:[4,8,4],dg:[24,6,0],f:54},
 {t:38.14,d:.36,p:[94,30,52],g:[70,22,0],dp:[4,-2,-6],dg:[6,0,0],f:46},
 {t:39.02,d:.4,p:[-46,40,78],g:[6,30,0],dp:[10,2,-8],dg:[6,0,0],f:54},
 {t:41.0,d:.4,p:[18,36,112],g:[0,46,0],dp:[-8,4,-8],dg:[0,-1,0],f:50},
 {t:42.92,d:.38,p:[-32,26,112],g:[4,40,2],dp:[12,2,-10],dg:[0,0,0],f:50},
 {t:45.84,d:.4,p:[-34,56,86],g:[-7,40,4],dp:[14,2,-8],dg:[0,2,0],f:50},
 {t:47.84,d:.36,p:[16,56,66],g:[-7,42,4],dp:[-10,2,-6],dg:[0,0,0],f:48},
 {t:49.66,d:.38,p:[52,38,84],g:[8,24,6],dp:[-12,-2,-8],dg:[0,0,0],f:50},
 {t:52.1,d:.38,p:[-14,46,66],g:[22,24,4],dp:[8,-2,-4],dg:[4,0,0],f:52},
 {t:54.12,d:.38,p:[14,36,110],g:[0,44,0],dp:[-10,2,-10],dg:[0,-2,0],f:50},
 {t:56.7,d:.38,p:[-30,18,104],g:[-2,27,8],dp:[10,4,-6],dg:[0,0,0],f:50},
 {t:58.3,d:.34,p:[-12,52,150],g:[0,30,46],dp:[8,-2,-8],dg:[0,0,0],f:50},
 {t:59.72,d:.34,p:[34,30,110],g:[-3,32,2],dp:[-10,4,-10],dg:[0,0,0],f:52},
 {t:61.84,d:.44,p:[32,122,156],g:[-4,30,6],dp:[-6,-4,-8],dg:[0,0,0],f:50},
 {t:64.08,d:.32,p:[46,56,30],g:[-4,37,-34],dp:[-3,-2,0],dg:[0,0,0],f:52},
 {t:64.94,d:.3,p:[46,54,72],g:[-4,35,6],dp:[-3,-2,0],dg:[0,0,0],f:52},
 {t:65.78,d:.3,p:[40,56,128],g:[-4,38,46],dp:[-3,-2,-4],dg:[0,0,0],f:52},
 {t:67.02,d:.4,p:[34,120,154],g:[-4,30,6],dp:[-8,-4,-8],dg:[0,0,0],f:50},
 {t:69.98,d:.34,p:[40,52,124],g:[-4,37,46],dp:[-4,-2,-4],dg:[0,0,0],f:50},
 {t:71.3,d:.38,p:[44,60,60],g:[-6,28,-4],dp:[-5,-3,-4],dg:[0,0,0],f:52},
 {t:72.6,d:.42,p:[36,118,154],g:[-4,31,6],dp:[-14,2,-6],dg:[0,0,0],f:50},
 {t:74.66,d:.36,p:[40,54,126],g:[-4,37,46],dp:[-4,0,-4],dg:[0,0,0],f:52},
 {t:75.96,d:.34,p:[46,54,72],g:[-4,35,6],dp:[-4,0,-2],dg:[0,0,0],f:52},
 {t:77.3,d:.34,p:[46,56,30],g:[-4,37,-34],dp:[-4,0,-2],dg:[0,0,0],f:52},
 {t:78.62,d:.42,p:[24,124,150],g:[-3,29,6],dp:[-6,-2,-8],dg:[0,0,0],f:50},
 {t:80.1,d:.36,p:[-15,32,122],g:[0,28,40],dp:[4,0,-10],dg:[0,0,0],f:56},
 {t:81.32,d:.42,p:[16,72,136],g:[0,42,8],dp:[-8,-4,-10],dg:[0,0,0],f:54},
 {t:84.76,d:.4,p:[-6,84,128],g:[0,40,-20],dp:[6,-2,-8],dg:[0,0,-4],f:56},
 {t:87.12,d:.38,p:[14,48,82],g:[0,52,6],dp:[-6,2,-8],dg:[0,0,0],f:52},
 {t:89.32,d:.36,p:[34,38,96],g:[-2,26,34],dp:[-6,0,-6],dg:[0,0,0],f:50},
 {t:90.52,d:.34,p:[-8,40,104],g:[-29,40,36],dp:[-2,-2,-10],dg:[0,0,0],f:50},
 {t:91.62,d:.38,p:[4,54,128],g:[30,45,28],dp:[4,-1,-8],dg:[0,0,0],f:50},
 {t:93.24,d:.4,p:[-8,86,118],g:[2,28,-8],dp:[6,-4,-8],dg:[4,0,-6],f:52},
 {t:94.98,d:.36,p:[4,58,54],g:[22,28,-24],dp:[2,0,-4],dg:[0,0,0],f:54},
 {t:96.0,d:.34,p:[4,88,120],g:[-2,30,-12],dp:[-4,-4,-6],dg:[-4,0,0],f:52},
 {t:97.0,d:.44,p:[-50,112,128],g:[-2,114,0],dp:[34,-8,-14],dg:[0,2,0],f:54},
 {t:99.14,d:.4,p:[-12,52,152],g:[0,30,46],dp:[8,-2,-12],dg:[0,0,0],f:50},
 {t:102.26,d:.42,p:[-34,46,138],g:[2,48,-4],dp:[16,4,-12],dg:[0,0,0],f:52},
 {t:104.36,d:.36,p:[36,48,132],g:[0,47,-4],dp:[-10,2,-10],dg:[0,0,0],f:52},
 {t:105.74,d:.24,p:[-28,46,124],g:[-1,46,-2],dp:[8,2,-10],dg:[0,0,0],f:52},
 {t:106.5,d:.24,p:[26,46,116],g:[1,46,0],dp:[-8,0,-8],dg:[0,0,0],f:54},
 {t:107.64,d:.3,p:[-4,42,124],g:[0,44,4],dp:[4,0,-10],dg:[0,0,0],f:54},
 {t:110.46,d:.38,p:[23,20,80],g:[32,17,34],dp:[2,1,-5],dg:[0,0,0],f:46},
 {t:112.24,d:.38,p:[-30,40,124],g:[0,42,2],dp:[12,2,-8],dg:[0,0,0],f:52},
 {t:115.38,d:.4,p:[32,38,128],g:[0,40,4],dp:[-10,4,-8],dg:[0,0,0],f:52},
 {t:117.96,d:.34,p:[-6,52,112],g:[-3,58,8],dp:[4,2,-6],dg:[0,0,0],f:50},
 {t:119.54,d:.42,p:[46,58,92],g:[-2,30,6],dp:[-6,-2,-8],dg:[0,0,0],f:54},
 {t:122.74,d:.36,p:[-34,60,96],g:[2,32,-2],dp:[8,0,-10],dg:[0,0,-4],f:54},
 {t:124.88,d:.38,p:[-32,28,104],g:[-2,30,2],dp:[8,2,-6],dg:[0,0,0],f:52},
 {t:126.42,d:.38,p:[32,58,104],g:[0,20,2],dp:[-8,4,-10],dg:[0,-2,0],f:50},
 {t:129.8,d:.38,p:[-26,60,82],g:[0,18,0],dp:[10,4,-8],dg:[0,0,0],f:52},
 {t:131.38,d:.34,p:[12,52,148],g:[0,30,46],dp:[-8,-2,-8],dg:[0,0,0],f:50},
 {t:134.12,d:.36,p:[30,46,88],g:[0,20,0],dp:[-6,6,-8],dg:[0,-4,0],f:52},
 {t:135.46,d:.95,p:[0,1010,320],g:[0,0,122],dp:[0,-20,-20],dg:[0,0,0],f:52},
 {t:137.36,d:.62,p:[14,58,50],g:[0,6,0],dp:[-8,-8,-6],dg:[0,0,0],f:46},
 {t:139.02,d:.42,p:[12,20,120],g:[0,66,-40],dp:[-6,3,-8],dg:[0,0,0],f:60},
 {t:141.82,d:.42,p:[-30,66,128],g:[0,46,-20],dp:[14,4,-8],dg:[0,-3,0],f:58},
 {t:145.06,d:.44,p:[-148,58,226],g:[-46,32,116],dp:[16,-2,-14],dg:[0,0,0],f:50},
 {t:146.74,d:.4,p:[14,62,258],g:[-36,33,136],dp:[-12,-2,-12],dg:[0,0,0],f:52},
 {t:148.94,d:.42,p:[18,66,250],g:[-38,30,124],dp:[-12,-4,-14],dg:[0,0,0],f:52},
 {t:150.36,d:.44,p:[20,56,164],g:[0,29,46],dp:[0,0,0],dg:[0,0,0],f:50}];
// the last shot lands exactly on the first frame
{const a=K3[0],k=K3[K3.length-1],n=1/2.2*(2.2/Math.min(2.28,2.2)),st0=a.p.map((v,j)=>v+a.dp[j]*n),u=(END-k.t)/1.6;k.dp=st0.map((v,j)=>(v-k.p[j])/u)}
let SEA9=0,FOG9=1,RW9=0,eyes=[],faces=[];function hideAct2(){}
const on=(t,L)=>L.some(([a,b])=>t>=a&&t<b);
const PRSS=[.2,30.62,59.44,100.4,131.62,131.98,132.4,133.05,END+.2];
const hopz=(t,L,d=.22)=>{let v=L[0][1];for(let i=1;i<L.length;i++)v=lp(v,L[i][1],io(cl((t-L[i][0]+d)/d)));return v};
// beats of the big clock: phase and frequency
const GK=[[102.3,1],[104.6,1],[105.6,2],[106.3,3],[107.0,4],[107.9,5],[109.28,5]],ghz=t=>t<109.28?kf(t,GK):lp(5,3.4,ss(112.4,113.8,t));
const PHS=(()=>{const a=[0];for(let i=1;i<2000;i++){const t=102.3+i/60;let r=t<109.28?Math.pow(ghz(t),1.35)*2:t<110.5?0:t<115.4?lp(3.6,2.2,ss(112.4,114.4,t)):2;a.push(a[i-1]+r/60)}return a})(),phs=t=>PHS[Math.max(0,Math.min(1999,Math.round((t-102.3)*60)))];
const beatL=t=>t<80.1?(t-73.0)/.55:(80.1-73)/.55+(t-80.1)/.3;
function board(fn,ttl='Code With D'){const x=city.scr.userData.x;x.save();x.direction='ltr';x.fillStyle='#141a2b';x.fillRect(0,0,1024,640);x.fillStyle='#1d2740';x.fillRect(0,0,1024,96);['#ff5f57','#febc2e','#28c840'].forEach((k,i)=>{x.fillStyle=k;x.beginPath();x.arc(54+i*46,48,15,0,7);x.fill()});x.fillStyle='#cfe3ff';x.font='800 50px Mont';x.textAlign='right';x.textBaseline='alphabetic';x.fillText(ttl,975,66);x.textAlign='center';x.textBaseline='middle';fn(x);x.restore();city.scr.needsUpdate=true}
const eqB=(e,r,c=YE,ce='#fff')=>board(x=>{txt(x,e,512,268,'900 168px Mont',ce,930);txt(x,r,512,488,'900 210px Mont',c,930)});
function billAt(t){const fl=Math.floor(t*6)%2;
 if(t<1.36||t>END-1.4)board(x=>txt(x,'؟',512,360,'360px Bukra',YE));
 else if(t<9.3)eqB(t<2.0?'(3+5)':'(3+5)×2',t<2.36?'':t<6.55?'= ?':'= 16',t<6.55?YE:GRN);
 else if(t<14.4)eqB('(9−4)×7','= ?',fl?RD:'#7a2b33',t<10.3&&fl?RD:'#fff');
 else if(t<25.6)eqB('(3+5)×2',t<25.3?'= ?':'= 16',t<25.3?YE:GRN);
 else if(t<29.9){eqB('(9−4)×7',t<28.35?'= ?':'= 35',t<28.35?YE:GRN)}
 else if(t<32.6)board(()=>{});else if(t<146.7)board(x=>{txt(x,'حسبة في الثانية',512,220,'104px Bukra','#fff',900);txt(x,t<32?'?':t<46?'≈ 12,000,000':t<56?'≈ 1,000,000,000':'1,000,000,000+',512,440,'900 170px Mont',t<46?RD:GRN,920)});
 else board(x=>{for(let r=0;r<3;r++)for(let c=0;c<7;c++){const X=170+c*112+Math.sin(t*2)*40,Y=180+r*88,al=['00100100','01111110','11011011','11111111','01011010','10000001'];x.fillStyle=['#7dffb0','#ffd34d','#ff7a6a'][r];al.forEach((s,j)=>[...s].forEach((b,i)=>{if(b==='1')x.fillRect(X+i*9-36,Y+j*9-27,9,9)}))}const px=512+Math.sin(t*2.6)*260;x.fillStyle='#8fd0ff';x.fillRect(px-44,560,88,22);x.fillRect(px-10,540,20,22);x.fillStyle='#fff';for(let k=0;k<3;k++)x.fillRect(px-4,520-((t*420+k*120)%360),8,26)})}
function pulsesAt(s,on){for(let i=0;i<160;i++){const ln=(i%27)-13,u=((s*1.9+rnd(i))%1),far=1-u,side=i%3;let x,z,ry=0;const e=lp(28,74,far);if(side===0){x=-e;z=ln*2.1}else if(side===1){x=ln*2.1+(ln>0?1:-1)*far*4;z=e;ry=Math.PI/2}else{x=e*.6+11;z=ln*2.1}dm.position.set(x,.35,z);dm.rotation.set(0,ry,0);dm.scale.set(4.6,.7,.8);dm.updateMatrix();pulse.setMatrixAt(i,on>rnd(i,4)?dm.matrix:hide)}pulse.instanceMatrix.needsUpdate=true}
function dust(t,T0,x,y,z,r,n=34,k=1){const u=t-T0;if(u<0||u>1)return;for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i)*.2,e=1-Math.exp(-u*4.2),d=r+e*(r*.7+rnd(i,2)*r*.6);puff(x+Math.cos(a)*d,y+1.6+rnd(i,3)*2.4+u*6,z+Math.sin(a)*d,(1.6+3.2*rnd(i,4))*k*Math.sin(Math.PI*cl(u)),-1,rnd(i,6))}}
const smoke=(t,x,y,z,n,k,hot=-1,sp=24)=>{for(let i=0;i<n;i++){const u=(t*.9+rnd(i,71))%1;puff(x+(rnd(i,72)-.5)*8+u*5,y+u*sp,z+(rnd(i,73)-.5)*8,(1.2+3.4*u)*k*(1-u*.75),hot<0?-1:hot*(1-u),rnd(i,74))}};
const flash=(t,T0,p,r,k=.36)=>{if(between(t,T0,T0+k))star(V(...p),r*(1-(t-T0)/k*.8),Math.round(t*FPS),15)};
// one sum: two blocks drop in, the answer rolls out of the front
function sum(t,T0,a,b,o,r,hold=.45,ax=null){const X=AL.g.position.x+EN.position.x,Y=EN.position.y,Z=AL.g.position.z+EN.position.z,u=(t-T0+.36)/.36;if(u>0&&u<1){const p=arcP(ax?.[0]||[X-22,Y+56,Z+14],[X-6,Y+34,Z],u*u,4),q=arcP(ax?.[1]||[X+20,Y+58,Z+14],[X+6,Y+34,Z],u*u,4);qb(a,'b',p.x,p.y,p.z,.92-.2*u,.3+u);qb(b,'t',q.x,q.y,q.z,.92-.2*u,-.3-u)}const v=(t-T0-.14)/.3;if(v>0&&t<T0+hold+.14){const e=cl(v),k=.55+.5*e;qb(r,/^[<>✓]/.test(r)?'g':'y',X,Y+7+Math.abs(Math.sin(e*3.14))*7-2.2*e,Z+11+15*e,k,0,0,(1-e)*-3)}}
function alSc(k,f){AL.d.set(k,f)}
const face9=(x,m)=>{x.strokeStyle='#7fe6ff';x.fillStyle='#7fe6ff';x.lineWidth=16;x.lineCap='round'};
function state2(t){
 U.time.value=t>150.58?t-END:t;puffL.length=0;aN=0;eyes=[];faces=[];crN=0;qbReset();const f=Math.round(t*FPS);
 let sh=0;const hit=(a,k,d=7)=>{if(t>a)sh+=k*Math.exp(-(t-a)*d)};for(const[a,k]of[[.24,1],[6.55,.8],[9.4,1.6],[15.5,2.2],[16.56,.5],[17.02,.5],[17.54,.5],[21.95,1.8],[28.35,1.2],[30.66,1.2],[46.66,1.6],[50.28,1.6],[55.5,1.6],[59.48,1.2],[60.3,2],[65.98,1.3],[82.2,2.2],[90.72,1.6],[95.12,1.4],[100.44,1.4],[109.28,3.4],[118.06,.8],[128.12,1],[128.4,1],[128.72,1.4],[131.66,.8],[132.02,.8],[132.44,.8],[133.1,1],[135.14,2.6],[140.3,3],[147.46,1.2],[149.04,1.8]])hit(a,k);
 if(between(t,36.8,38))sh+=.3;if(between(t,59.9,61.7))sh+=.35;if(between(t,105.7,109.28))sh+=lp(.1,1.1,ss(105.7,109.2,t));if(between(t,142,144.9))sh+=.35;if(between(t,97,99.1))sh+=.12;
 const c=camAt(K3,t);if(between(t,135.46,136.5)||between(t,137.36,138)){}cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;cam.up.set(Math.sin(t*1.3)*.012,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(const o of[water,rig,ice,drops])o.visible=false;for(const h of HD)h.visible=false;skinM.emissiveIntensity=0;for(const w of wires)setW(w,0,0,0);
 // which set is up
 const bt=on(t,[[-1,1.42],[30.1,32.6],[58.46,59.9],[99.3,102.44],[131.54,134.3],[150.54,999]]),wired=between(t,1.42,14.62),road=between(t,32.6,41.2),psn=between(t,41.2,46.02)||between(t,54.3,56.88),deck=between(t,62.06,97.22)||between(t,119.75,125.06),line=between(t,62.06,81.52),br=between(t,81.52,97.22),ooo=between(t,119.75,125.06),fly=between(t,97.22,99.32),ck=between(t,102.44,119.75),core=between(t,128.0,135.16),phn=between(t,135.7,137.62),ai=between(t,139.2,145.28),gpu=between(t,145.28,150.56),lid=t>134.2&&t<150.9;
 const en=(t>14.3&&t<62.06&&!psn)||fly||between(t,99.3,119.75)||ooo||between(t,125.06,128.15);
 EN.visible=en;PNL.visible=wired;PILE.visible=between(t,12.9,14.62);FL9.visible=!(t>135.14&&t<150.9)&&!deck;city.cpu.visible=lid;BTN.visible=bt;PSN.visible=psn;SNL.visible=between(t,42.9,46.02);CK.visible=psn||ck;CKS.visible=CK.visible;DEC.visible=deck;LN.visible=line||ooo;BRK.visible=br;PRD.visible=between(t,90.4,97.22);HST.visible=between(t,90.9,97.22);C8.visible=core;PH.visible=phn;AIH.visible=ai&&t>139.5;GP.visible=gpu||phn;AD.visible=gpu;PAD.visible=between(t,147.1,149.02);TVS.visible=between(t,146.74,149.02);PRS.visible=between(t,59.7,61.95);SPS.visible=false;BLB.g.visible=false;RDG.visible=TRK.visible=road;WNG.visible=fly;
 city.east.visible=!road;city.men.forEach((o,i)=>o.g.visible=wired||between(t,14.62,30));city.trucks.forEach((g,i)=>g.visible=i>3&&!road);city.gauge.visible=between(t,110.3,112.5)||between(t,112.5,119.75);city.bill.visible=!phn&&!line&&!ooo;
 // light
 FOG9=phn?.02:road?.45:fly?.5:gpu?.6:1;const dusk=ai?.55*ss(139.3,140.2,t):between(t,109.28,110.5)?.35:between(t,107.6,109.28)?.45*ss(107.6,109,t):0;skyU.uDusk.value=dusk;U.power.value=1-.3*dusk;sun.color.set('#ffe2ae').lerp(new T.Color('#ff9a86'),dusk);sun.intensity=lp(2.75,1.5,dusk);hemi.intensity=lp(1.35,1.1,dusk);U.heat.value=ai?lp(.3,1.05,ss(141.9,144,t)):.22;pl.intensity=0;lamR.emissiveIntensity=Math.sin(t*7)>0?1.5:.2;lamG.emissiveIntensity=1.1;billAt(t);RW9=Math.max(Math.min(cl((t-96.05)/.06),cl((96.6-t)/.08)),Math.min(cl((t-150.8)/.08),cl((151.62-t)/.1)));
 let hk=[false,0,0,0,0];
 // ---- the button
 let pv=0,nr=0,pi=0;PRSS.forEach((T0,i)=>{pv=Math.max(pv,Math.min(cl((t-T0+.05)/.07),cl((T0+.26-t)/.12)));const q=i>3&&i<8;nr=Math.max(nr,Math.min(ss(T0-(q?.3:.62),T0-.02,t),1-ss(T0+(q?.16:.3),T0+(q?.34:.72),t)));if(t>=T0)pi=i+1});if(between(t,131.6,133.1))nr=Math.max(nr,.86);
 if(bt){BTK.position.z=4-3.4*pv;const n=t<1.4?pi:t<100?pi:t<131?4:t<150?Math.max(1,pi-4):t<151.6?Math.max(0,4-Math.floor((t-150.85)/.19)):0,nn=t>150.5?Math.min(4,n):n;btD.set('b'+nn,(x,w,h)=>txt(x,'×'+nn,w/2,h/2+4,'900 92px Mont',YE));const tp=BTF.localToWorld(V(0,0,BTK.position.z+8.2));tipP(0,tp,nr,V(.60,.74,.42).normalize(),1.05,-.5);for(const T0 of PRSS)flash(t,T0+.02,[tp.x,tp.y+1,tp.z],20,.26);
  row(t,9,-27,27,0,30,0,t<.2||t>151.7?'look':on(t,[[.2,1.4],[30.66,32.5],[100.4,102.4],[131.6,134.2]])?'cheer':'idle',5);if(between(t,150.8,151.7))city.cpu.position.y=0}
 // ---- wires for one equation
 if(wired){PC.forEach((g,i)=>{const T1=11.7+i*.12,k=back(cl((t-pcT[i])/.2))*(1-cl((t-T1+.12)/.12));g.visible=t>pcT[i]&&k>.01;g.scale.setScalar(Math.max(.01,k));const g2=PC2[i],k2=back(cl((t-T1)/.2));g2.visible=t>T1;g2.scale.setScalar(Math.max(.01,k2))});const ph=t<10.95,lk=ss(5.95,6.5,t);
  WP.forEach((w,i)=>{const T0=[4.1,4.3,4.65,4.85,5.25][i],T1=10.98+i*.09;w.o.position.set(0,0,0);w.hot.position.set(0,0,0);if(t<T1)setW(w,ss(T0,T0+.42,t),0,t>5.95&&t<10.9?ss([5.95,5.95,6.15,6.0,6.35][i],[6.15,6.15,6.35,6.35,6.55][i],t):0);else{const u=t-T1;setW(w,u<.8?1:0,0,0);w.o.position.set((rnd(i,1)-.5)*24*u,16*u-90*u*u,20*u);}});
  WQ.forEach((w,i)=>setW(w,ss(11.8+i*.42,12.5+i*.42,t),0,0));
  prD.set(t<6.5?'q':t<9.4?'16':'x'+Math.floor(t*4)%2,(x,w,h)=>txt(x,t<6.5?'?':t<9.4?'16':'✕',w/2,h/2+8,'900 200px Mont',t<6.5?YE:t<9.4?GRN:Math.floor(t*4)%2?RD:'#7a2b33'));
  flash(t,6.5,[4,64,8],15,.2);for(let i=0;i<5;i++)flash(t,pcT[i],[PC[i].position.x,5+PC[i].position.y,7],11,.22);
  if(between(t,4.1,5.7)||between(t,11.8,13.2))for(let i=0;i<4;i++){const w=(t<8?WP:WQ)[Math.floor(rnd(f+i,3)*(t<8?5:3))],g=t<8?1:.9;const p=w.c.getPointAt(cl(rnd(Math.floor(f/3)+i,5)*g));if(rnd(f+i,8)>.45){star(V(p.x,p.y+5,p.z+3),4+5*rnd(f+i,2),f+i*5,9)}}
  if(between(t,10.95,11.9))for(let i=0;i<5;i++)bolt(V((rnd(f+i,1)-.5)*30,20+rnd(f+i,2)*40,5),V((rnd(f+i,3)-.5)*44,14+rnd(f+i,4)*50,7),.2,f*7+i,5);
  // welders on the frame
  for(let k=0;k<6;k++){const q=k%2?1:-1;if(t>3.9&&t<13.1)wk(t,q*(17+rnd(k,2)*8),PY,14+k*2.6,q>0?-2.2:2.2,on(t,[[6.55,7.4]])?'cheer':t<5.8?'haul':'look')}
  const dead=t>13.2;row(t,13,-36,36,0,46,Math.PI,on(t,[[6.55,7.4]])?'cheer':dead?'lie':t>9.4?'look':'idle',12);if(dead)for(let k=0;k<8;k++)wk(t,-20+k*5.6,PY,14+rnd(k,1)*8,rnd(k,2)*6,'lie');
  if(t>12.9)PILE.scale.setScalar(back(cl((t-12.95)/.25)))}
 // ---- the machine
 EN.position.set(0,PY,0);EN.rotation.set(0,0,0);EN.scale.setScalar(1);AL.g.visible=true;CU.g.visible=t>20.9&&!ooo;RG.visible=t>45.9&&!ooo;CSH.visible=t>49.6&&!ooo&&!fly;AL.pl9.visible=t>15.9;CU.l.visible=t>22.2;AL.g.position.set(-8,0,4);CU.g.position.set(15,0,-12);RG.position.set(-8,41,1);CSH.position.set(16,0,11);
 let sq=0,spin=t*.6,ht=0,scr=['=',YE];AL.lm.emissiveIntensity=.3;const bump=(T0,k=.16)=>{const u=t-T0;if(u>0&&u<.6)sq+=k*Math.exp(-u*9)*Math.cos(u*26)};
 if(en&&t<62.06){
  if(t<16){const y=t<15.5?lp(62,0,Math.pow(cl((t-14.35)/1.15),1.7)):0;AL.g.position.y=y;hk=[true,-8,PY+y+37+Math.pow(Math.max(0,t-15.6),2)*300,4,.02*Math.sin(t*4)];if(t<14.62){}dust(t,15.5,-8,PY,4,17,34,1.1);bump(15.5,.2)}
  const ops=[[16.62,'5','3','+','8'],[17.1,'5','3','−','2'],[17.62,'5','3','>','✓'],[25.0,'3','5','+','8'],[25.36,'8','2','×','16'],[27.6,'9','4','−','5'],[28.12,'5','7','×','35'],[35.3,'3','5','+','8']];for(const[T0,a,b,o,r]of ops){if(between(t,T0-.4,T0+.62))sum(t,T0,a,b,o,r,T0===28.12?1.6:T0===17.62?.75:.36);if(between(t,T0-.1,T0+.45))scr=[o,'#fff'];bump(T0,.14);if(between(t,T0,T0+.4)){spin+=(t-T0)*8;AL.lm.emissiveIntensity=1.6}flash(t,T0+.04,[-8,42,10],10,.2)}
  row(t,9,-32,32,0,44,t<29?Math.PI:Math.PI+.2,on(t,[[15.5,16.3],[28.35,30]])?'cheer':'look',8);
  // the reader
  if(t<23){const y=t<21.95?lp(70,0,Math.pow(cl((t-20.95)/1.0),1.7)):0;CU.g.position.y=y;if(t>20.9)hk=[true,15,PY+y+48+Math.pow(Math.max(0,t-22.05),2)*300,-12,0];dust(t,21.95,15,PY,-12,11,26,1)}
  if(between(t,21.9,26)){const T1=22.72,u=ss(T1,T1+.34,t),p=arcP([42,30,2],[1,PY+45,3],u,16);const q=t>24.55?1-ss(24.55,24.8,t):1;if(t>T1&&q>0){const o=qb('3+5','p',p.x,p.y,p.z,1.05*q,.25,0,0)}}
  if(between(t,29.3,30.2))row(t,8,-24,24,0,52,Math.PI,'cheer',6)}
 {const lk=between(t,23.0,24.5)?.22*Math.sin((t-23)*9):0;CU.ey.rotation.set(t<22.7?.1:.02,(t<22.7?.2+.4*Math.sin(t*1.5):t<24.6?-.8+lk*.6:-.1+.3*Math.sin(t*1.1)),0);CU.lid.rotation.x=-.55+((f%80)<4?.5:0)+(ck&&t>112?.35:0);const say=on(t,[[24.5,25.6]]);CU.hn.scale.setScalar(say?1+.12*Math.abs(Math.sin(t*20)):1);
  CU.d.set(t<23.6?'dots'+Math.floor(t*4)%4:t<26?'a':t<27?'b':'c',(x,w,h)=>{if(t<23.6){for(let k=0;k<3;k++){x.fillStyle=k<Math.floor(t*4)%4?'#7fe6ff':'#2c3a5c';x.beginPath();x.arc(w/2+(k-1)*100,h/2,30,0,7);x.fill()}}else txt(x,t<26?'3 + 5':'اجمع · اضرب',w/2,h/2+6,t<26?'900 150px Mont':'96px Bukra',t<26?'#7fe6ff':YE,w-30)});if(say)for(let k=0;k<3;k++){const u=((t-24.5)*2.6+k/3)%1;const o=CU.hn.localToWorld(V(0,12+u*10,0));puff(o.x,o.y,o.z,1+2.2*u,-1,k)}}
 // ---- memory
 {const cl2={},A2=[['3,1','3',19.9],['4,1','5',20.02],['5,1','2',20.14]],S2=[['5,0','1 هات 3'],['6,0','2 اجمع 5'],['7,0','3 اضرب 2'],['8,0','4 اعرض']];let hot=null;
  if(t>18.86&&t<26.9){A2.forEach(([k,v,T0],i)=>{if(t>T0-.5)cl2[k]=[v]});S2.forEach(([k,v],i)=>{if(t>20.42+i*.22)cl2[k]=[v,'#cdeccf']});if(between(t,22.6,25.6))hot='5,0'}
  else if(t>=26.9&&t<140){[['3,1','9'],['4,1','4'],['5,1','7'],['5,0','1 هات 9'],['6,0','2 اطرح 4'],['7,0','3 اضرب 7'],['8,0','4 اعرض']].forEach(([k,v],i)=>{if(t>27.0+i*.13)cl2[k]=[v,i>2?'#ffe08a':undefined]});if(t>32.4)for(let i=0;i<36;i++)if(rnd(i,51)<.8&&!cl2[(i%12)+','+Math.floor(i/12)])cl2[(i%12)+','+Math.floor(i/12)]=[String(Math.floor(rnd(i,52)*90+10))]}
  ramWall(Object.keys(cl2).map(k=>k+cl2[k][0]).join('|')+hot,cl2,hot);
  if(between(t,18.4,21.7))for(const[k,v,T0]of A2.concat(S2.map((s,i)=>[s[0],s[1],20.42+i*.22]))){const[c,r]=k.split(',').map(Number),p=cellP(c,r);flash(t,T0-(v.length<2?.5:0),[p[0]-3,p[1],p[2]],7,.2)}
  const off=road?(t<36.8?70:lp(70,330,io(cl((t-36.85)/1.15)))):0,s=road?lp(1,1.7,ss(36.8,38,t)):1;RAMG.position.set(42.9+off-42.9*s,road?-lp(4,14,ss(36.8,38,t)):0,0);RAMG.scale.setScalar(s);
  if(road){const X1=25,X9=42.9+off-3;rdB.position.set((X1+X9)/2,RY9,0);rdB.scale.x=X9-X1;rdE.forEach((o,i)=>{o.position.set((X1+X9)/2,RY9+.6,(i?1:-1)*7.8);o.scale.x=X9-X1});for(let i=0;i<70;i++)put(rdS,i,X1+4+i*10<X9,X1+4+i*10,RY9+1,0,1);rdS.instanceMatrix.needsUpdate=true;rdP.forEach((o,i)=>{const x=X1+14+i*24;o.visible=x<X9;o.position.set(x,RY9-16,0)});
   let x9,d9=1,cg=null;if(t<35.02){x9=lp(34,X9-14,ss(33.2,34.55,t));cg=t>34.7?'5':null}else if(t<36.8){x9=lp(44,X9-14,ss(35.75,36.7,t));cg='8'}else{x9=62+(t-36.8)*5;cg=null}TRK.position.set(x9,RY9+1.1+.12*Math.sin(t*40),1);TRK.rotation.y=1.571*d9;if(cg)qb(cg,cg==='5'?'t':'y',x9-2.4,RY9+16.4,1,1.05,.2);const mv=on(t,[[33.3,34.6],[35.8,36.7]]);for(let i=0;i<(mv?10:5);i++){const u=(t*(mv?2:.9)+i/10)%1;puff(x9-13-u*(mv?22:7),RY9+4+u*5,1+(rnd(i,5)-.5)*6,1+2.6*u*(1-u*.6),-1,rnd(i,6))}
   if(t>39){for(let k=0;k<4;k++)wk(t,-22+k*9,PY,24+rnd(k,1)*6,rnd(k,3)*5,'lie');scr=['z',YE]}else if(t>36.8)scr=['…',YE]}}
 // ---- drawers and the small store
 if(en&&t>45.9&&t<62.06){const y=t<46.66?lp(46,0,Math.pow(cl((t-45.95)/.71),1.7)):0;RG.position.y=41+y;if(t<48)hk=[true,-8,PY+41+y+14+Math.pow(Math.max(0,t-46.8),2)*260,1,0];flash(t,46.66,[-8,52,8],24);bump(46.66,.10);
  const y2=t<50.28?lp(54,0,Math.pow(cl((t-49.6)/.68),1.7)):0;CSH.position.y=y2;if(between(t,49.5,51.6))hk=[true,16,PY+y2+34+Math.pow(Math.max(0,t-50.4),2)*260,11,0];dust(t,50.28,16,PY,11,11,26,1);
  if(t>49.6)for(let k=0;k<9;k++){const T0=k<4?0:52.35+(k-4)*.24;if(t<T0)continue;const u=k<4?1:ss(T0,T0+.34,t),H=[10.5+(k%3)*4.7,PY+y2+7.6+Math.floor(k/3)*6,14],p=arcP([42,24,10],H,u,16);qb('3529174'.charAt(k%7),QP[k%7],p.x,p.y,p.z,lp(.8,.44,u),(1-u)*4)}
  if(between(t,52.2,54.2))for(let k=0;k<5;k++)flash(t,52.35+k*.24,[40,24,10],9,.18);
  if(between(t,47.9,49.7)||between(t,56.9,58.4)){for(let k=0;k<4;k++){const u=((t-47.9)*2.2+k/4)%1,s=k%2?1:-1,p=arcP([-8+s*(3+k*2),PY+47,6],[-8+s*6,PY+34,5],u,5);qb('3529'.charAt((k+Math.floor((t-47.9)*2.2+k/4))%4),s>0?'t':'b',p.x,p.y,p.z+3,.55,u*3)}for(let k=0;k<3;k++){const u=((t-47.9)*1.6+k/3)%1;qb('8','y',-8,PY+6+Math.sin(u*3.14)*5,16+u*22,.5+.2*u,0,0,-u*4)}scr=['+−>'.charAt(Math.floor(t*6)%3),'#fff'];spin+=(t-47.9)*6;sq+=.03*Math.sin(t*34)}
  if(between(t,49.7,54.3))spin+=t*2}
 rgD.set(t<62.06?'r'+Math.floor(cl((t-46.9)/.9)*8)+(t>47.9?Math.floor(t*4):''):'rr'+Math.floor(t*6),(x,w,h)=>{for(let i=0;i<8;i++){const a=i%4,b=Math.floor(i/4),o=t>46.9+i*.1;x.fillStyle=o?'#ffd34d':'#26385f';x.beginPath();x.roundRect(14+a*204,14+b*170,190,156,20);x.fill();if(o)txt(x,String(Math.floor(rnd(i,Math.floor(t*4)*(t>47.9?1:0))*90+3)),109+a*204,96+b*170,'900 100px Mont','#241c30',170)}});
 // ---- doing sums by hand
 if(psn){const slow=t<50,wt=t>42.9&&slow,slp=t>44.1&&slow,A9=slow?t-41.2:t-54.3;CK.position.set(0,68,-13.5);CKS.position.set(0,0,0);CKS.scale.y=1.13;CKP.rotation.z=.3*Math.sin(t*6);const sec=t<42.9?Math.floor((t-41)*1)+cl(((t-41)%1)/.12):t<46?2+lp(0,300,cl((t-43)/2.2)):t<55.5?300:300+Math.floor((t-55.5)*5);ckH[2].rotation.z=-sec/60*6.2832;ckH[1].rotation.z=-sec/3600*6.2832*3;ckH[0].rotation.z=-.9;
  HU.h.rotation.set(slp?.42:between(t,41.3,42.6)?.34:.05,wt&&!slp?.5*Math.sin(t*2.6):0,slp?.22:0);const wr=on(t,[[41.35,42.4],[55.6,56.2]]);HU.arms[1].rotation.set(-1.35+(wr?.12*Math.sin(t*34):0),0,wr?-.25+.1*Math.sin(t*20):-.2);HU.arms[0].rotation.set(slp?-1.5:-1.2,0,.2);if(t>55.55){HU.arms[0].rotation.set(-2.9,0,-.35);HU.arms[1].rotation.set(-2.9,0,.35);HU.g.position.y=14+Math.abs(Math.sin(t*10))*2.4}else HU.g.position.y=14;
  faces.push({p:HU.h.localToWorld(V(0,-.2,4.05)),sz:8.2,m:slp?'sleep':t>55.5?'happy':wt?'look':t>54?'tired':'happy',T0:slp?44.1:t>55.5?55.5:41.2});
  nbD.set(t<42.3?'a':t<50?'b':t<55.6?'c':'d',(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#bcd4ee';for(let i=1;i<5;i++)x.fillRect(0,i*72,w,4);txt(x,t<42.3?'3+5=':t<50?'3+5=8':t<55.6?'8+?':'8+5=13',w/2,150,'900 124px Mont','#241c30',480);if(between(t,42.3,50))txt(x,'8+?',w/2,284,'900 124px Mont','#d63f2f')});
  if(slow){SNL.position.set(lp(40,10,cl((t-42.9)/3.1)),PY-.2+.3*Math.abs(Math.sin(t*5)),38);SNL.scale.set(1.15*(1+.07*Math.sin(t*10)),1.15,1.15);qb('5','t',SNL.position.x+2,PY+29.4,38,.95,.15)}else{const T0=55.5,y=t<T0?60:24+3.6;if(t>T0-.2){const k=t<T0?lp(70,31,(t-T0+.2)/.2):31+Math.abs(Math.sin((t-T0)*14))*Math.exp(-(t-T0)*7)*4;qb('5','t',15,k,16,.95,.3)}flash(t,T0,[15,32,20],20);if(t>54.4){for(let k=0;k<6;k++)qb('352917'.charAt(k),QP[k],-29+(k%2)*8,PY+4+Math.floor(k/2)*7.6,30,.8,rnd(k,3)*.6)}}
  row(t,7,-30,30,0,60,Math.PI,t>55.5?'cheer':'idle',6)}
 if(CSH.visible&&EN.visible&&t>62.06)for(let k=0;k<9;k++){const p=CSH.localToWorld(V(-5.5+(k%3)*4.7,7.6+Math.floor(k/3)*6,3));qb('3529174'.charAt(k%7),QP[k%7],p.x,p.y,p.z,.44)}
 // ---- squeeze every part of it
 if(between(t,59.7,62.06)){const k=t<60.3?0:.42*Math.abs(Math.sin((t-60.3)*7))*Math.exp(-(t-60.3)*.5)+.1,y=t<60.3?lp(60,0,Math.pow(cl((t-59.8)/.5),2)):0;EN.scale.set(1+k*.35,1-k,1+k*.35);PRS.position.set(-2,PY+55*(1-k)+y,-2);for(let i=0;i<26;i++){const u=(t-60.3)*1.4+rnd(i,1);const w=u%1;if(t>60.35){const a=rnd(i+Math.floor(u)*7,2)*6.283,d=16+w*30;put(drops,i,true,Math.cos(a)*d-2,PY+20+w*22-52*w*w,Math.sin(a)*d*.8+4,.9*(1-w*.4),1.4)}else put(drops,i,false)}drops.visible=t>60.35;for(let i=26;i<260;i++)drops.setMatrixAt(i,hide);drops.instanceMatrix.needsUpdate=true;if(t>60.3)smoke(t,-2,PY+18,14,8,1,-1,16);row(t,9,-34,34,0,50,Math.PI,'cheer',8);scr=['!','#fff']}
 if(between(t,56.88,58.46)){for(let k=0;k<5;k++){const T0=56.95+k*.13;qb('35291'.charAt(k),QP[k],-22+k*10,PY+4.6+(t<T0?40*(T0-t)*6:Math.abs(Math.sin((t-T0)*9+k))*3.4*(t<57.6?0:1)),34,.95,.1)}}
 // ---- three steps, one belt
 stL.forEach(m=>m.emissiveIntensity=0);
 if(line){const P=t>=72.75,b=P?beatL(t):0,fr=((b%1)+1)%1,bi=Math.floor(b);DEC.position.y=0;let cz=[],lit=[0,0,0],hy=1,cy9=26,m9=0;
  if(!P){const A=[[0,-34],[65.02,6],[65.86,46],[66.8,104]],Bq=[[0,-34],[67.98,6],[68.32,46],[68.72,104]],Cq=[[0,-34],[69.5,6],[69.86,46]];const a=hopz(t,A),b2=hopz(t,Bq),c3=hopz(t,Cq);const drop=(T0)=>t<T0?null:lp(46,0,Math.pow(cl((t-T0)/.24),2));const L=[['1','r',a,64.02],['2','b',b2,67.36],['3','y',c3,68.86]];L.forEach(([n,cc,z,T0],i)=>{const d=t<T0?46:drop(T0);if(i===0&&t<T0)qb(n,cc,0,BT+4.6+30+1.5*Math.sin(t*3),-34,1,.1*Math.sin(t*2));else if(t>=T0&&z<100)qb(n,cc,0,BT+4.6+d,z);if(t>T0+.2){[-34,6,46].forEach((q,j)=>{if(Math.abs(z-q)<3)lit[j]=1})}if(i===0)cy9=t<T0?30:lp(d,30,ss(T0+.3,T0+.6,t));else if(t>T0-.1)cy9=lp(d,30,ss(T0+.3,T0+.6,t))});m9=a+b2+c3+110;
   if(between(t,63.0,64.0))lit=[t<63.4?1:0,between(t,63.3,63.75)?1:0,t>63.6?1:0];
   for(const T0 of[65.96,68.4,69.96,70.3,70.64,70.98,71.32,71.66,72.0,72.34]){const u=t-T0;if(u>-.14&&u<.2)hy=Math.min(hy,u<0?-u/.14:u/.2);flash(t,T0,[4,BT+10,52],15,.2);if(between(t,T0,T0+.12))qb('','r',0,-99,0,.03)}
   SCB.visible=lit[1]>0;
   const zz=t>69.95;for(let i=0;i<2;i++)wk(t,-9+i*2,DK,ST[i]+15,1.2,zz?'lie':lit[i]?'cheer':'idle');if(zz)[[21,13],[29,21],[17,25],[21,-28],[29,-19]].forEach(([X,Z],i)=>wk(t,X,DK,Z,.6+rnd(i,4)*2,'lie',1.35));wk(t,16,DK,ST[2],-1.4,lit[2]?'cheer':'idle');wk(t,-13,DK,ST[2]+16,1,lit[2]?'cheer':'idle')}
  else{const e=ss(0,.42,fr);for(let k=Math.max(0,bi-4);k<=bi+1;k++){const s=bi+e-k;if(s<0||s>3.4)continue;const z=-34+40*(s-1);if(z>112)continue;let y=0;if(s<1){y=lp(44,0,Math.pow(cl(s),2));qb(String(k+4),QP[k%7],0,BT+4.6+y,-34);continue}qb(String(k+4),QP[k%7],0,BT+4.6,z)}m9=(bi+e)*40;lit=bi>=2?[1,1,1]:bi>=1?[1,1,0]:[1,0,0];if(t<73)lit=[0,0,0];const u=fr-.56;hy=bi>=2?(u<0?cl(-u/.2):cl(u/.3)):1;cy9=fr<.42?lp(44,0,Math.pow(cl(e),2)):lp(0,44,ss(.45,.9,fr));if(bi>=2&&fr>.56&&fr<.8)star(V(4,BT+10,52),13*(1-(fr-.56)*3),f,13);SCB.visible=bi>=1&&fr>.38;
   for(let i=0;i<3;i++){wk(t,16,DK,ST[i]+3,-1.5,'cheer');wk(t,-12,DK,ST[i]+16,1,'cheer')}if(between(t,78.7,80.1)){for(let i=0;i<3;i++)flash(t,78.8+i*0,[-4,BT+12,ST[i]+6],20,.3)}}
  BL1.run(m9);CLW.position.set(0,BT+9+cy9,-34);HMR.position.y=BT+9.2+17*hy;SCN.position.y=DK+25+Math.sin(t*5)*.6;SCB.children[0].position.y=5+4.6*Math.sin(t*13);stL.forEach((m,i)=>{m.emissiveIntensity=lit[i]?1.5:0;m.color.set(lit[i]?'#46d67a':'#5d6a80')})}
 // ---- a question in the middle
 if(br){const ps=(s,sd)=>s<0?[0,14-s]:[sd*Math.sin(BRA)*s,14-Math.cos(BRA)*s];let ad=t<82.2?lp(-120,-15,1-Math.pow(1-cl((t-81.4)/.8),2)):t<94.25?-15:t<95.4?-15+44*ss(94.25,95.35,t):t<96.05?29:t<96.52?lp(29,-15,ss(96.05,96.5,t)):-15+(t-96.52)*82;const sd=t<96.52?1:-1;for(let k=0;k<7;k++){const s=ad-13*k,[X,Z]=ps(s,sd);const wob=between(t,87.2,90.2)?Math.abs(Math.sin(t*11+k*1.4))*1.6:0;if(Z<112&&s<62)qb(k?String(k+1):'x',k?QP[(k+1)%7]:'y',X,BT+4.6+wob,Z,1,s>0?-sd*BRA:0)}BL2.run(ad);BLs.forEach((b,i)=>b.run((sd>0)===(i===0)&&ad>-14?-ad:0));
  BLD9.rotation.y=t<93.7?.0+.5*Math.sin(t*5)*(between(t,83,90)?1:0):t<96.4?-BRA*back(cl((t-93.7)/.2)):lp(-BRA,BRA,cl((t-96.38)/.12));
  GTY.position.y=land(t,82.2,.24,80);dust(t,82.2,0,DK,10,18,30,1);const xk=t<83.3?'؟':t<95.1?(Math.floor(t*5)%2&&t>87.2?'x = ?':'x > 10'):'x = 7';gtD.set(xk+(t>95.1?Math.floor(t*6)%2:''),(x,w,h)=>txt(x,xk,w/2,h/2+8,xk==='؟'?'300px Bukra':'900 230px Mont',t>95.1?(Math.floor(t*6)%2?RD:'#fff'):xk==='x = ?'?RD:YE));
  brEnd.forEach(e=>{const T0=e.s>0?84.95:86.3;const on9=between(t,T0,T0+1.2)||(e.s>0?between(t,93.6,95.1):t>96.4);e.m.emissiveIntensity=on9?.9+.3*Math.sin(t*20):0;if(between(t,T0,T0+.3))flash(t,T0,[e.g.position.x,DK+24,e.g.position.z+6],20,.24)});
  const y=t<90.72?lp(-52,0,back(cl((t-90.45)/.27))):0;PRD.position.set(-31,DK+y,34);PRD.rotation.y=.42;dust(t,90.6,-31,DK,34,12,30,1.3);FTN.h.rotation.set(.1,.18*Math.sin(t*2),.05*Math.sin(t*3));FTN.arms[0].rotation.set(-1.5+.2*Math.sin(t*7),0,-.5);FTN.arms[1].rotation.set(-1.5+.2*Math.cos(t*7),0,.5);orbM.emissiveIntensity=.7+.45*Math.sin(t*9);if(t>90.75&&t<94)faces.push({p:FTN.h.localToWorld(V(0,-.2,4.05)),sz:7.8,m:t<91.5?'huh':'happy',T0:90.75});if(between(t,90.75,94))for(let i=0;i<2;i++)star(ORB.localToWorld(V((rnd(f+i,1)-.5)*12,(rnd(f+i,2)-.5)*12,5)),2.4+2.4*rnd(f+i,3),f+i,8);
  HST.position.set(31,DK+(t<91.5?lp(-60,0,back(cl((t-91.1)/.35))):-Math.pow(Math.max(0,t-93.42),2)*500),28);HST.rotation.y=-.36;const hn=Math.floor(cl((t-92.02)/.65)*5);HSD.set('h'+hn,(x,w,h)=>{txt(x,'آخر خمس مرات',w/2,84,'92px Bukra','#fff');for(let i=0;i<5;i++){const a=130+i*210;x.fillStyle=i<hn?(i===3?'#5fb4ff':GRN):'#26385f';x.beginPath();x.roundRect(a-92,170,184,184,28);x.fill();if(i<hn){x.fillStyle='#141a2b';const s=i===3?-1:1;x.beginPath();x.moveTo(a-s*52,214);x.lineTo(a+s*58,262);x.lineTo(a-s*52,310);x.fill()}}if(hn>4)txt(x,'يمين: 4 من 5',w/2,440,'96px Bukra',YE)});
  if(between(t,87.2,90.2))for(let k=0;k<4;k++)wk(t,(k%2?1:-1)*13,DK,30+k*10,k%2?-1.4:1.4,t>89.4?'look':'idle');if(t>94.2&&t<95.1)for(let k=0;k<6;k++)wk(t,(k%2?1:-1)*14,DK,26+k*8,k%2?-1.4:1.4,'cheer');flash(t,95.12,[32,BT+14,-20],26,.36)}
 // ---- the flight
 if(fly){EN.position.set(4*Math.sin(t*2),92+6*Math.sin(t*1.7)+land(t,0,1,0),-6);EN.rotation.set(-.10,.34+.12*Math.sin(t*1.4),.16*Math.sin(t*2.1));EN.scale.setScalar(.72);spin+=t*6;scr=['✓',GRN];EN.updateMatrixWorld(true);for(const q of[-1,1])for(let i=0;i<9;i++){const u=(t*3+i/9)%1,p=EN.localToWorld(V(q*30,12,-6-u*34));puff(p.x,p.y,p.z,(3.4-2*u),1.1*(1-u),rnd(i,6))}for(let i=0;i<30;i++){const u=(t*.55+rnd(i,1))%1,s=i%2?1:-1;puff(s*(46+rnd(i,2)*90)-10,70+rnd(i,3)*70,-240+u*420,7+8*rnd(i,4),-1,rnd(i,5))}}
 // ---- ticks
 if(ck){const p=phs(t),b=p%1,hotK=t<109.28?ss(105.6,109.2,t):t<112.4?1:1-.65*ss(112.4,115,t)-.35*ss(115.4,117,t);CK.position.set(9,81,-14.5);CKS.position.set(9,0,0);CKS.scale.y=1.28;ckH[2].rotation.z=-(Math.floor(p)+cl(b/.18))*.5236;ckH[1].rotation.z=-p*.12;ckH[0].rotation.z=-1.1;CKP.rotation.z=.32*Math.sin(p*Math.PI);if(t<109.28||t>112.3){sq+=.07*Math.exp(-b*7);spin=(Math.floor(p)+cl(b/.2))*.42;const k=(p*.5)%1,mv=cl((p%1)/.9);qb(String(1+Math.floor(p)%9),QP[Math.floor(p)%7],-8,PY+4.6+Math.sin(mv*3.14)*6,16+mv*26,.9,0,0,-(1-mv)*3)}else spin=Math.floor(phs(109.28))*.42;ht=hotK;scr=[t<109.28?'+−>×'.charAt(Math.floor(p)%4):t<110.5?'!':t<115.4?'°C':'+',t<115.4&&t>109.28?RD:'#fff'];
  if(ht>.25&&t<116)smoke(t,-8,PY+44,2,Math.round(14*ht),1.1+ht*.7,ht>.85&&t<112.4?.62:-1,34);if(between(t,107.8,109.28))for(let i=0;i<3;i++)if(rnd(f+i,4)>.4)bolt(V(-20+(rnd(f+i,1))*24,PY+8+rnd(f+i,2)*30,13),V(-26+(rnd(f+i,3))*40,PY+4+rnd(f+i,5)*52,16),.22,f*3+i,6);
  if(between(t,109.0,110.72)){SPS.visible=true;SPS.position.set(-1,land(t,109.28,.18,70),54);SPS.scale.setScalar(1.15);dust(t,109.28,-1,0,54,8,26,1);flash(t,109.28,[-22,60,48],22,.26);flash(t,109.28,[24,14,58],16,.26)}
  if(between(t,112.3,115.5))for(let i=0;i<8;i++){const u=(t*1.6+i/8)%1,s=i%2?1:-1;puff(-8+s*(14+u*24),PY+16+u*7,10,1+3*u*(1-u*.7),-1,rnd(i,6))}
  row(t,11,-38,38,0,50,Math.PI,t<104.4?(b<.4?'cheer':'idle'):t<109.28?(t>107.7?'run':'cheer'):t<112.3?'look':t<118?'idle':'cheer',9);
  if(t>117.7){BLB.g.visible=true;const k=back(cl((t-117.9)/.22));BLB.g.position.set(-8,PY+60,8);BLB.g.scale.setScalar(1.15*Math.max(.01,k));BLB.set(t>118.05?1.1:0);flash(t,118.06,[-8,PY+74,16],24,.3)}
  city.needle.rotation.z=-(cl(t<112?lp(.55,.955,ss(110.5,111.7,t))+.008*Math.sin(t*50):lp(.955,.7,ss(112.4,114.6,t)))-.5)*Math.PI*1.4}
 // ---- let the ready ones pass
 if(ooo){EN.position.set(8,DK,-40);LN.children.forEach(o=>o.visible=o===BL1.g);const go=[0,122.95,123.45,123.95,124.35],q0=[8,21,34,47,60];q0.forEach((z,k)=>{if(k===0){qb('1','r',Math.sin(t*26)*.3*(t<122.8?1:.4),BT+4.6,z,1);return}const T0=go[k],u=cl((t-T0)/.42);if(u<=0){const adv=[0,122.95,123.45,123.95].slice(1,k).filter(a=>t>a+.1).length;qb(String(k+1),'g',Math.sin(t*9+k)*.4*(t>121&&t<122.8?1:0),BT+4.6+(between(t,121.1,122.8)?Math.abs(Math.sin(t*9+k))*1.4:0),lp(z,q0[k-Math.min(adv,k-1)],ss(0,1,cl(adv))),1);return}if(u<1){const p=arcP([0,BT+4.6,21],[k%2?-6:6,DK+36,-36],u,24);qb(String(k+1),'g',p.x,p.y,p.z,1-.3*u,0,0,-u*6.28)}else bump(T0+.42,.12)});BL1.run(0);for(const T0 of go.slice(1))flash(t,T0+.42,[0,DK+40,-30],12,.2);scr=t<123.3?['…',YE]:['✓',GRN];for(let k=0;k<5;k++)wk(t,(k%2?1:-1)*13,DK,14+k*11,k%2?-1.4:1.4,t>122.9?'cheer':'idle')}else LN.children.forEach(o=>o.visible=true);
 if(!line)SCB.visible=false;
 // ---- one boiling, then eight
 if(between(t,125.06,128.15)){ht=.95;scr=['°C',RD];smoke(t,-8,PY+44,2,14,1.6,.55,34);sq+=.04*Math.sin(t*22);row(t,9,-34,34,0,48,Math.PI,'look',8);if(t>127.5){const y=Math.pow(t-127.5,2)*260;EN.position.y=PY+y;hk=[true,-2,PY+y+60,2,0]}}
 if(core){CO.forEach((a,i)=>{const T0=[128.12,128.12,128.4,128.4,128.72,128.72,128.72,128.72][i],y=t<T0?lp(70,0,Math.pow(cl((t-T0+.42)/.42),1.6)):0;a.g.visible=t>T0-.42;a.g.position.y=PY+y;const w=(t*2.2+i*.13)%1,run=t>129.9;a.sq(run?.10*Math.exp(-w*6):t>T0?.2*Math.exp(-(t-T0)*8)*Math.cos((t-T0)*26):0);a.spin(run?t*7+i:0);a.d.set(run?'r'+Math.floor(t*4+i)%4:'n'+i,(x,W1,h)=>txt(x,run?'+−×>'.charAt(Math.floor(t*4+i)%4):String(i+1),W1/2,h/2+10,'900 330px Mont',run?GRN:YE));if(y===0)dust(t,T0,a.g.position.x,PY,a.g.position.z,5,9,.6);if(run&&t<134.2){const u=w,p=arcP([(rnd(i,3)-.5)*10,PY+58,0],[a.g.position.x,PY+14,a.g.position.z],u*u,3);qb(String((i+Math.floor(t*2.2+i*.13))%9+1),QP[i%7],p.x,p.y,p.z,.5,u*3)}});
  row(t,11,-36,36,0,44,Math.PI,t>128.7&&t<134?'cheer':'look',8)}
 // ---- the lid
 if(lid){const y=t<135.14?lp(72,0,Math.pow(cl((t-134.22)/.92),1.8)):0,up=between(t,150.82,150.95)?(t-150.82)*500:0;city.cpu.position.y=y+up;if(t<136)hk=[t<135.6,0,y+8+Math.pow(Math.max(0,t-135.2),2)*400,0,0];dust(t,135.14,0,2,0,24,46,1.3);if(between(t,137.6,139.3)){flash(t,137.95,[0,9,0],34,.36)}}else city.cpu.position.y=0;
 // ---- the newcomer and its homework
 if(ai){const y=t<140.3?lp(230,0,Math.pow(cl((t-139.55)/.75),1.6)):0;AIH.position.set(0,96+y+(t>140.4?1.6*Math.sin(t*2.4):0),-96);AIH.rotation.set(.12,.10*Math.sin(t*1.3),0);dust(t,140.3,0,4,-70,40,46,2.4);const m=t<141.8?'a':'b';aiD.set(m+((f%70)<4?'k':'')+(m==='b'?Math.floor(t*9)%2:''),(x,w,h)=>{x.fillStyle='#0c1322';x.fillRect(0,0,w,h);x.fillStyle='#7fe6ff';const bl=(f%70)<4;for(const s of[-1,1]){x.beginPath();x.ellipse(w/2+s*180,170,70,bl?10:84,0,0,7);x.fill()}x.strokeStyle='#7fe6ff';x.lineWidth=20;x.lineCap='round';x.beginPath();if(m==='a')x.arc(w/2,280,80,.4,2.74);else x.ellipse(w/2,336,70,Math.floor(t*9)%2?52:22,0,0,7);x.stroke()});row(t,11,-40,40,0,40,Math.PI,t<140.3?'look':t>142?'run':'look',9)}
 {const go=t>141.8&&t<145.3,g2=gpu&&t>149.0;TK.forEach((o,j)=>{o.visible=go||g2;if(!o.visible)return;for(let i=0;i<TKN;i++){const n=i*3+j;let ok=false;if(go){const T0=141.86+2.7*(n/990),u=cl((t-T0)/.62);if(u>0){const a=rnd(n,1)*6.283,R0=Math.sqrt(rnd(n,2))*36,h=8+n/990*20*(1-R0/44)+rnd(n,3)*2,p=arcP([(rnd(n,4)-.5)*46,84,-66],[Math.cos(a)*R0,h,Math.sin(a)*R0+2],u,26);put(o,i,true,p.x,p.y,p.z,1,1,1,-1.35*u+(rnd(n,5)-.5)*.5+(1-u)*4,(rnd(n,6)-.5)*2,(rnd(n,7)-.5)*.5);ok=true}}else{const u=((t-149)*1.5+rnd(n,1))%1,X=-88+rnd(n,2)*100,Z=128+rnd(n,3)*56;if(t-149>rnd(n,4)*.35&&n<760){put(o,i,true,X,lp(92,15,u*u),Z,.62*(u>.9?(1-u)*10:1),undefined,undefined,-.5,u*3,0);ok=true}}if(!ok)o.setMatrixAt(i,hide)}o.instanceMatrix.needsUpdate=true})}
 // ---- the old card
 if(gpu){const on9=t>149.02,w=on9?14:between(t,146.2,149)?1.5:0;gpF.forEach((g,i)=>g.rotation.z=-(t-146.2)*(on9?26:3)*(t>146.2?1:0)-i);gpM.emissiveIntensity=on9?1.3+.4*Math.sin(t*18):0;gpM.color.set(on9?'#ffb52e':'#5d5a68');if(t<147.2)for(let i=0;i<70;i++){const u=cl((t-146.1-rnd(i,1)*.25)/.7),x=-92+rnd(i,2)*108;if(u<1)puff(x+u*60*(rnd(i,3)-.2),18+rnd(i,4)*42+u*20,121+u*34,(2.4+2.6*rnd(i,5))*(1-u),-1,rnd(i,6))}
  if(PAD.visible){PAD.position.set(-34,13.4+land(t,147.46,.24,60),170);PAD.scale.setScalar(1.05);PAD.rotation.set(.5,-.3+.12*Math.sin(t*5),0);dust(t,147.46,-34,12.6,170,20,26,1)}TVS.position.y=12.6+land(t,146.98,.24,70);gpL.visible=on9;dust(t,146.98,-36,12.6,138,22,20,.8);const k9=on9;for(let i=0;i<AN9;i++){const cx=i%40,r9=Math.floor(i/40),T0=149.0+rnd(i,81)*.18,k=back(cl((t-T0)/.16)),y=12.6+(t>T0?Math.abs(Math.sin(t*13+cx*.35+r9*.5))*1.7:0);put(aB,i,k9&&t>T0,-88+cx*2.56,y,129+r9*2.45,1.05*k);put(aH,i,k9&&t>T0,-88+cx*2.56,y+2.6*k,129+r9*2.45,1.05*k)}aB.instanceMatrix.needsUpdate=aH.instanceMatrix.needsUpdate=true;flash(t,149.04,[-38,40,126],46,.36);
  if(on9)for(let i=0;i<10;i++){if(rnd(f*3+i,1)>.6)star(V(-88+rnd(f+i,2)*100,17+rnd(f+i,3)*4,130+rnd(f+i,4)*54),3+3*rnd(f+i,5),f+i,8)}if(t<149)for(let k=0;k<6;k++)wk(t,-80+k*16,12.6,136+rnd(k,1)*8,k%2?Math.PI:.4,t>147.5?'cheer':'look')}
 // ---- common tail
 AL.heat(ht*1.05);AL.sq(sq);AL.spin(spin);if(ht>.3)AL.lm.emissiveIntensity=1.5*(Math.floor(t*8)%2);AL.d.set(scr[0]+scr[1],(x,w,h)=>txt(x,scr[0],w/2,h/2+(scr[0]==='>'||scr[0]==='−'||scr[0]==='+'?-8:10),`900 ${scr[0].length>1?210:360}px Mont`,scr[1]));qbDone();
 hookAt(...hk);for(let i=crN;i<CN;i++){for(const o of[crB,crH,crK])o.setMatrixAt(i,hide);crA.setMatrixAt(i*2,hide);crA.setMatrixAt(i*2+1,hide)}for(const o of[crB,crH,crK,crA])o.instanceMatrix.needsUpdate=true;
 const cheer=on(t,[[6.55,7.4],[15.5,16.3],[28.35,30]])?1:0;city.men.forEach((o,i)=>{const p=i*1.7,j=Math.abs(Math.sin(t*9+p));o.g.position.set(o.x,cheer*j*3,o.z);o.g.rotation.y=o.ry;o.arms[0].rotation.set(0,0,-.15-cheer*2.4);o.arms[1].rotation.set(0,0,.15+cheer*2.4)});
 let ci=0;const pw=V(0,0,0);for(const w of wires){if(!wired||!w.hot.visible||w.u1-w.u0<.05)continue;const n=Math.max(1,Math.round(w.len/7));for(let k=0;k<n&&ci<400;k++){const u=(t*40/w.len+k/n)%1;if(u<w.u0||u>w.u1)continue;w.c.getPointAt(u,pw);w.p.localToWorld(pw);put(cur,ci++,true,pw.x,pw.y,pw.z+.9,1.3)}}for(;ci<420;ci++)cur.setMatrixAt(ci,hide);cur.instanceMatrix.needsUpdate=true;
 for(let i=0;i<300;i++)chips.setMatrixAt(i,hide);chips.instanceMatrix.needsUpdate=true;
 {let T0=null;for(const a of[6.55,28.4,55.55,97.3,128.75,137.95,149.1])if(t>a&&t<a+2.2)T0=a;const fw=V(0,0,-1).applyQuaternion(cam.quaternion),rt=V(1,0,0).applyQuaternion(cam.quaternion);for(let i=0;i<240;i++){const u=T0===null?-1:t-T0-rnd(i,1)*.5,p=cam.position.clone().addScaledVector(fw,45+rnd(i,4)*70).addScaledVector(rt,(rnd(i,2)-.5)*80+Math.sin(u*3+i)*3);put(conf,i,u>0&&u<1.9,p.x,cam.position.y+44-u*(34+15*rnd(i,3)),p.z,.9,.9,.9,u*5+i,u*3,i)}conf.instanceMatrix.needsUpdate=true}
 pulse.visible=!deck&&!phn&&!fly;pulsesAt(t,pulse.visible?.6:0);
 sun.shadow.normalBias=road?.9:phn?6:gpu?.5:.25;finish(c,phn?520:road?230:deck?125:gpu?120:ai?130:fly?120:105,false);if(road){const X=cl(c.p[0]*.35+c.g[0]*.65,0,260);sun.target.position.set(X,0,0);sun.position.set(X+95,150,85)}if(gpu){sun.target.position.set(-38,0,130);sun.position.set(40,150,230)}if(fly){sun.target.position.set(0,60,0);sun.position.set(95,210,85)}if(phn){sun.target.position.set(0,0,130);sun.position.set(380,900,470);const s=sun.shadow.camera;s.near=100;s.far=1900;s.updateProjectionMatrix()}}
function tagAt(t,a,b,...q){tag(...q,pop(t,a,b))}
function eq(list,y,t,size){x.save();x.direction='ltr';x.font=`900 ${size}px Mont`;x.textBaseline='middle';x.lineJoin='round';const w=list.map(l=>x.measureText(l[0]).width+size*.22),tot=w.reduce((a,b)=>a+b,0);let X=W/2-tot/2;list.forEach((l,i)=>{const q=(t-l[1])/.22;if(q>0){const k=back(cl(q));x.save();x.translate(X+w[i]/2,y);x.scale(k,k);x.textAlign='center';x.lineWidth=size*.2;x.strokeStyle='#17131f';x.strokeText(l[0],0,0);x.fillStyle=l[2]||'#fff';x.fillText(l[0],0,0);x.restore()}X+=w[i]});x.restore()}

function dig(ch,p,t,a,b,sz,col){const k=pop(t,a,b);if(k<=0)return;const[X,Y]=p.length===2?p:proj(...p);const q=back(cl((t-a)/.25))*cl((b-t)/.1);x.save();x.translate(X,Y);x.scale(q,q);x.font=`900 ${sz}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=sz*.18;x.strokeStyle='#17131f';x.strokeText(ch,0,0);x.fillStyle=col;x.fillText(ch,0,0);x.restore()}
const YL='#ffd53e',BL='#8fd0ff';
function big(txt,X,Y,k,size,rot=0,ar=true){x.save();x.translate(X,Y);x.rotate(rot);x.scale(k,k);x.font=ar?`${size}px Bukra`:`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.14;x.strokeStyle='#241c30';x.strokeText(txt,0,0);x.fillStyle=YL;x.fillText(txt,0,0);x.restore()}
function faceAt(p,sz,m,T0,t,f){const[a,b]=proj(p.x,p.y,p.z),k=Math.abs(proj(p.x+sz,p.y,p.z)[0]-a);const pop1=1+.18*Math.exp(-Math.max(0,t-T0)*9)*Math.cos(Math.max(0,t-T0)*26);x.save();x.translate(a,b);x.scale(pop1,2-pop1);x.lineCap='round';x.strokeStyle='#241c30';x.fillStyle='#241c30';
 const bl=(f>4&&f%67<4)&&m!=='sleep'?.12:1,ew=k*.27,ex=k*.38;let lx=0,ly=0,eh=k*.34;if(m==='look'){lx=Math.sin(t*2.6)*k*.11;ly=.03*k}if(m==='worry'){ly=k*.10;lx=-k*.04+Math.sin(t*24)*k*.012;eh=k*.38}if(m==='huh'){lx=Math.sin(t*5)*k*.12}
 for(const s of[-1,1]){if(m==='sleep'){x.lineWidth=k*.09;x.beginPath();x.arc(s*ex,-k*.06,ew*.85,.35,2.79);x.stroke();continue}
  x.save();x.translate(s*ex,0);x.scale(1,bl);x.fillStyle='#fff';x.lineWidth=k*.055;x.beginPath();x.ellipse(0,0,ew,eh,0,0,7);x.fill();x.stroke();x.save();x.clip();x.fillStyle='#241c30';x.beginPath();x.arc(lx,ly,k*(m==='happy'?.165:.135),0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(lx+k*.05,ly-k*.06,k*.045,0,7);x.fill();if(m==='tired'){x.fillStyle='#e8a93a';x.fillRect(-ew*1.2,-eh*1.2,ew*2.4,eh*1.15);x.lineWidth=k*.06;x.beginPath();x.moveTo(-ew,-eh*.05);x.lineTo(ew,-eh*.05);x.stroke()}x.restore();x.restore();
  if(m==='worry'||m==='huh'){x.lineWidth=k*.07;x.beginPath();const up=m==='worry'?1:s;x.moveTo(s*ex-s*k*.2,-eh-k*(.10+.10*up));x.lineTo(s*ex+s*k*.2,-eh-k*(.10-.02*up));x.stroke()}}
 x.lineWidth=k*.075;const my=k*.56;x.beginPath();if(m==='happy'){x.moveTo(-k*.24,my-k*.05);x.quadraticCurveTo(0,my-k*.05,k*.24,my-k*.05);x.quadraticCurveTo(k*.16,my+k*.24,0,my+k*.24);x.quadraticCurveTo(-k*.16,my+k*.24,-k*.24,my-k*.05);x.fillStyle='#8e2430';x.fill();x.stroke()}else if(m==='sleep'){x.arc(0,my,k*.07,0,7);x.stroke()}else if(m==='worry'||m==='tired'){x.moveTo(-k*.18,my+k*.08);for(let i=1;i<=6;i++)x.lineTo(-k*.18+i*k*.06,my+k*(i%2?-.01:.08));x.stroke()}else{x.moveTo(-k*.12,my+k*.03);x.lineTo(k*.13,my-k*.02);x.stroke()}
 if(m==='sleep'){for(let i=0;i<2;i++){const u=(t*.7+i*.5)%1;x.globalAlpha=Math.sin(Math.PI*u);x.font=`900 ${k*(.32+.25*u)}px Mont`;x.textAlign='center';x.lineWidth=k*.09;x.strokeText('z',k*(1.1+.5*u),-k*(.8+.9*u));x.fillStyle='#fff';x.fillText('z',k*(1.1+.5*u),-k*(.8+.9*u))}}x.restore()}


const fmt=n=>Math.round(n).toLocaleString('en-US');
function num(s,y,size,col=YL,X=W/2){x.save();x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.2;x.strokeStyle='#17131f';x.strokeText(s,X,y);x.fillStyle=col;x.fillText(s,X,y);x.restore()}
function bubble(t,a,b,txt,X,Y,tx,ty,size=84,ar=true){const k=back(cl((t-a)/.22))*cl((b-t)/.1);if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.font=ar?`${size}px Bukra`:`900 ${size}px Mont`;x.direction=ar?'rtl':'ltr';const w=x.measureText(txt).width/2+52,h=size*.95;x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=10;x.lineJoin='round';x.beginPath();x.moveTo(-34,h-20);x.lineTo(tx-X,ty-Y);x.lineTo(34,h-20);x.closePath();x.stroke();x.fill();x.beginPath();x.roundRect(-w,-h,w*2,h*2,46);x.stroke();x.fill();x.beginPath();x.moveTo(-28,h-24);x.lineTo((tx-X)*.9,(ty-Y)*.9);x.lineTo(28,h-24);x.closePath();x.fill();x.fillStyle='#241c30';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,size*.02);x.restore()}
function cross(t,a,b,X,Y,s){const k=back(cl((t-a)/.18))*cl((b-t)/.1);if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.lineCap='round';for(const[c,w]of[['#17131f',s*.34],['#ff4a3a',s*.2]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-s*.5,-s*.5);x.lineTo(s*.5,s*.5);x.moveTo(s*.5,-s*.5);x.lineTo(-s*.5,s*.5);x.stroke()}x.restore()}
function nonet(t,a,b,X,Y,s){const k=back(cl((t-a)/.22))*cl((b-t)/.1);if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.lineCap='round';for(const[c,w]of[['#17131f',s*.24],['#fff6e2',s*.13]]){x.strokeStyle=c;x.lineWidth=w;for(const r of[.35,.68,1]){x.beginPath();x.arc(0,s*.4,s*r,-2.35,-.79);x.stroke()}x.fillStyle=c;x.beginPath();x.arc(0,s*.4,w*.75,0,7);x.fill()}for(const[c,w]of[['#17131f',s*.26],['#ff4a3a',s*.14]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-s*.8,-s*.75);x.lineTo(s*.8,s*.6);x.stroke()}x.restore()}

// the name of the thing, always in the same place
function name9(t,a,b,s,size=92){const k=back(cl((t-a)/.24))*cl((b-t)/.12);if(k<=0)return;x.save();x.translate(W/2,232);x.scale(k,k);x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';const w=Math.min(960,x.measureText(s).width+110),h=size*1.62;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect(-w/2+6,-h/2+12,w,h,34);x.fill();x.fillStyle='#17131f';x.strokeStyle='#ffd53e';x.lineWidth=9;x.beginPath();x.roundRect(-w/2,-h/2,w,h,34);x.fill();x.stroke();x.fillStyle='#ffd53e';x.fillText(s,0,size*.05,w-70);x.restore()}
function hud2(t,f){
 for(const q of faces)faceAt(q.p,q.sz,q.m,q.T0,t,f);
 name9(t,16.0,18.24,'ALU');name9(t,18.95,21.56,'RAM');name9(t,22.2,25.8,'Control Unit',84);name9(t,46.95,49.6,'Registers');name9(t,50.35,54.0,'Cache');name9(t,72.95,78.55,'Pipelining');name9(t,83.35,86.95,'if (x > 10)',88);name9(t,90.9,93.18,'Branch Predictor',80);name9(t,102.6,104.3,'Clock');name9(t,122.95,124.8,'Out-of-Order Execution',66);name9(t,128.75,131.3,'Multi-Core');name9(t,137.8,139.0,'CPU',120);name9(t,149.15,150.3,'GPU',120);
 if(between(t,30.98,32.5)){num(fmt(lp(1,1e9,Math.pow(ss(30.98,31.9,t),3))),330,126);big('في الثانية',540,470,back(cl((t-31.74)/.2)),84)}
 if(between(t,39.05,40.95)){num('×'+Math.round(lp(1,300,ss(39.6,40.3,t))),300,230,'#ff5a4a')}
 if(between(t,42.1,42.95))num('00:01',215,140);if(between(t,43.0,45.8)){const s=Math.round(lp(1,300,cl((t-43)/2.2)));num(String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'),215,140,s>299?'#ff5a4a':YL)}
 if(between(t,54.4,55.5))num('05:00',215,140,'#ff5a4a');if(between(t,55.5,56.7))num('00:0'+Math.min(4,1+Math.floor((t-55.5)*9)),215,140*(1+.14*Math.exp(-(t-55.5)*8)),'#7dffb0');
 if(between(t,71.45,72.7))for(let i=0;i<4;i++){const[a,b]=proj([21,29,17,21][i],DK+6,[13,21,25,-28][i]),u=(t*.7+i*.27)%1;big('z',a+u*70,b-60-u*190,Math.sin(Math.PI*u),80+50*u,0,false)}
 if(between(t,78.8,80.1))num('3 / 3',1555,150*(1+.1*Math.exp(-(t-78.8)*8)),'#7dffb0');
 if(between(t,89.45,90.4)){const k=back(cl((t-89.45)/.2))*cl((90.4-t)/.1);big('؟',540,420,k,320)}
 cross(t,95.12,96.0,700,640,280);
 if(between(t,100.8,102.3))num('×2',330,260*back(cl((t-100.8)/.2)));
 if(between(t,104.5,109.3)||between(t,112.35,115.3)){const g=ghz(t);num(g.toFixed(1)+' GHz',1555,140*(1+(t<109?.05*Math.exp(-(phs(t)%1)*5):0)),t>112?'#8fd0ff':g>4?'#ff5a4a':g>2.4?'#ff9d2e':YL)}
 if(between(t,110.6,112.3))num(Math.round(lp(60,97,ss(110.6,111.75,t)))+'°C',300,220,'#ff5a4a');
 if(ooo9(t)){const[a,b]=proj(0,BT+10,8);bubble(t,119.95,122.75,'فين الرقم؟',cl(a+120,330,720),b-330,a,b-20,92)}
 if(between(t,141.95,145.0))num(fmt(lp(1,9999,Math.pow(ss(141.95,144.5,t),1.4)))+'+',1570,165,'#ff5a4a');
}
const ooo9=t=>between(t,119.75,125.06);
const FL=[-9];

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
window.DUR=153.0667;
window.frame=function(f){const T9=f/FPS,a2=T9>=T2;let t=a2?99:OT(T9);if(a2){drops.visible=false;state2(T9)}else{hideAct2();setState(t)}const rew=a2?RW9:0;fin.uniforms.uRew.value=rew;fin.uniforms.uF.value=f;fin.uniforms.uSea.value=SEA9;fin.uniforms.uFog.value=FOG9;{let v=0;for(const a of FL)v=Math.max(v,T9<a?ss(a-.13,a,T9):1-ss(a,a+.2,T9));fin.uniforms.uFl.value=v}
 r.setRenderTarget(RT);r.clear();r.render(scene,cam);pass(bright,b1);blur.uniforms.a.value=b1.texture;blur.uniforms.d.value.set(1.3/270,0);pass(blur,b2);blur.uniforms.a.value=b2.texture;blur.uniforms.d.value.set(0,1.3/480);pass(blur,b1);pass(fin,null);
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(r.domElement,0,0);
 // tags
 if(a2)hud2(T9,f);
 tag('بروسيسور',[-13,7,16],-60,190,pop(t,.95,1.9));
 tag('٣٠ ثانية',[4,lp(36,14,cl((t-A1)/1.6)),8],250,-190,pop(t,6.95,7.8));
 tag('مكثفات',[-39.5,11,-6.5],230,-250,pop(t,9.45,10.3));
 if(rew>0){x.save();x.globalAlpha=rew*(Math.floor(f/5)%3===2?.55:1);x.fillStyle='#fff';x.shadowColor='#0008';x.shadowBlur=14;for(const k of[0,1]){x.beginPath();x.moveTo(90+k*62,330);x.lineTo(152+k*62,292);x.lineTo(152+k*62,368);x.fill()}x.restore()}
 // caption
 const i=words.findLastIndex(w=>w[0]<=T9+.02);if(i>=0){const w=words[i],end=(words[i+1]?.[0])??w[0]+w[1]+.45;if(T9<Math.min(end,w[0]+w[1]+.5)){const n=Math.round((T9-w[0])*FPS),k=[.72,1.05,1.12,1.07,1.02][Math.max(0,n)]??1;x.save();x.translate(W/2,H*.717);x.scale(k,k);x.font='104px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.45)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeStyle='#17131f';x.lineWidth=22;x.strokeText(w[2],0,0);x.shadowColor='transparent';x.fillStyle='#fff';x.fillText(w[2],0,0);x.restore()}}
 if(1){x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()}
};
window.ready=true;
