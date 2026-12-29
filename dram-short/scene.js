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
// ================= A RAM MADE AT HOME =================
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
function crowd(t,on,mode){for(let i=0;i<CN;i++){if(!on){for(const o of[crB,crH,crK])o.setMatrixAt(i,hide);crA.setMatrixAt(i*2,hide);crA.setMatrixAt(i*2+1,hide);continue}
  const c=i%20,r=Math.floor(i/20);let x=(c-9.5)*7.4+(rnd(i,1)-.5)*4,z=108+r*7.2+(rnd(i,2)-.5)*4,p=i*1.7,j=Math.abs(Math.sin(t*10+p)),y=j*2.6,fall=0;
  if(mode===0){const run=1-ss(21.3,22.6,t);z+=run*70*(.6+rnd(i,3)*.6);fall=ss(23.25+rnd(i,4)*.35,23.5+rnd(i,4)*.35,t);y*=1-fall}
  if(Math.abs(x)<92&&[112,140,168].some(q=>Math.abs(z-q)<4.6)&&x<11)y+=9.6;if(x>24&&x<72&&z>96&&z<144)y+=8.6;
  cm.position.set(x,y+(1-fall)*0+fall*.4,z);cm.rotation.set(-fall*1.5,(rnd(i,5)-.5)*.8+Math.PI,(rnd(i,6)-.5)*fall);if(mode===1)cm.rotation.y=(rnd(i,5)-.5)*1.2;cm.scale.setScalar(1.25);
  const S=(im,k,X,Y,Z,rz=0)=>{cq.position.set(X,Y,Z);cq.rotation.set(0,0,rz);cm.updateMatrixWorld(true);im.setMatrixAt(k,cq.matrixWorld)};S(crB,i,0,2,0);S(crH,i,0,4.4,0);S(crK,i,0,4.6,0);const w=.35*Math.sin(t*18+p),u=1-fall;S(crA,i*2,-1.7,3+u*1.2,0,.35+w*u+fall);S(crA,i*2+1,1.7,3+u*1.2,0,-.35+w*u-fall)}
 for(const o of[crB,crH,crK,crA])o.instanceMatrix.needsUpdate=true}

const tipP=(i,p,near,dir=hdir[i],sc=1,roll=i?.32:-.32)=>{const h=HD[i];h.visible=near>.01;h.scale.setScalar(sc);{const zz=V(0,.3,1).addScaledVector(dir,-V(0,.3,1).dot(dir)).normalize(),xx=dir.clone().cross(zz);h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx,dir,zz));h.rotateY(roll)}if(h.visible)h.position.copy(p).addScaledVector(dir,(3.4+(1-near)*62)*sc)};

// ---- live wires: a copper tube, and a hot tube drawn only where the current has reached
const hotM=M('#ffb52e',{em:'#ffae12',ei:1.15,amt:.25});
function lw(p,pts,r=1.0){const w=wire(p,pts,'#9a5f3f',r);w.seg=w.o.geometry.index.count/60;w.hot=me(new T.TubeGeometry(w.c,w.seg,r*1.14,10),hotM,p);w.hot.castShadow=false;w.m.emissiveIntensity=0;w.u0=0;w.u1=0;return w}
const setW=(w,grow,u0,u1)=>{w.o.visible=grow>.01;w.o.geometry.setDrawRange(0,Math.floor(w.seg*cl(grow))*60);const a=Math.floor(w.seg*cl(u0)),b=Math.ceil(w.seg*Math.min(cl(u1),cl(grow)));w.hot.visible=b>a;w.hot.geometry.setDrawRange(a*60,Math.max(0,b-a)*60);w.u0=cl(u0);w.u1=Math.min(cl(u1),cl(grow))};
function push(p,x,y,col,s=1){const g=grp(p);g.position.set(x,y,0);g.scale.setScalar(s);rb(17,17,2.6,1.4,C.cream,g,0,0,.8);for(const a of[-1,1])for(const b of[-1,1]){const q=cyl(.8,.8,.5,C.steel2,g,a*6.6,b*6.6,2.2,12);q.rotation.x=Math.PI/2}const rg=cyl(6.6,7,2.6,C.steel,g,0,0,3,40);rg.rotation.x=Math.PI/2;const m=M(col,{s:.2,amt:.5,em:col,ei:0});const k=grp(g);const c=me(new T.CylinderGeometry(5.2,5.4,4.4,40),m,k,0,0,2.2);c.rotation.x=Math.PI/2;const d=me(new T.SphereGeometry(5.2,36,14,0,7,0,1.57),m,k,0,0,4.4);d.rotation.x=Math.PI/2;d.scale.y=.28;const tip=grp(k);tip.position.set(0,0,5.9);return{g,k,m,tip,v:0,set(v){this.v=v;k.position.z=lp(3.4,.6,v);m.emissiveIntensity=.55*v}}}

// ---------- one DRAM cell: a capacitor (the character) behind a transistor
function cell(p,x,y,s){const g=grp(p);g.position.set(x,y,2.4);g.scale.setScalar(s);const cap=grp(g),pm=M('#c9c6cc',{s:.18,em:'#ffae12',ei:0});rb(27,3.6,9.4,.8,pm,cap,0,9.8,0);rb(23,16.4,7.6,1.4,M('#f3dcae',{s:.12,amt:.5}),cap,0,0,0);rb(27,3.6,9.4,.8,C.steel2,cap,0,-9.8,0);cyl(1,1,5,C.cop,cap,0,-13.6,0,14);rb(12,1.3,2,.3,C.cop,cap,0,-16.4,0);rb(7.6,1.3,2,.3,C.cop,cap,0,-18.7,0);rb(3.4,1.3,2,.3,C.cop,cap,0,-21,0);
 const DW=lw(g,[[0,11],[0,28],[-34,28]],1.2),R1=lw(g,[[0,11],[0,28],[-7,28]],1.2),R2=lw(g,[[-25,28],[-34,28]],1.2),tr=grp(g);tr.position.set(-16,28,0);rb(21,14,4.4,1.2,C.blk,tr,0,.6,-.6);for(const q of[-1,1])rb(5.6,6.4,5.4,.7,C.cop,tr,q*7.2,0,2);const ch=rb(9.4,3.6,5,.4,hotM,tr,0,0,2.2),br=rb(3,9,8,.5,C.red,tr,0,0,2.4),gm=M('#eeb33c',{s:.4,em:'#ffd23c',ei:0});rb(11,1.4,6.6,.3,C.white,tr,0,6.2,1.4);rb(9.4,2.8,6.8,.6,gm,tr,0,8.4,1.6);
 return{g,cap,pm,DW,R1,R2,tr,ch,br,gm,s,open(v){br.scale.y=lp(1,.05,v);br.position.y=lp(0,-4.5,v);ch.visible=v>.5;gm.emissiveIntensity=v},at(a,b,z=5){return g.localToWorld(V(a,b,z))}}}
const PB=panel(0,5,84,66,106),BTL=lw(PB,[[-22,1],[-22,105]],1.5),A=cell(PB,12,38,1),GW=lw(PB,[[-4,76],[-4,84]],1),WB=push(PB,-4,91,'#2f8fd6',.78),door=grp(PB);door.position.set(-4,66,4);rb(13,20,2,.6,C.org2,door,0,0,0);rb(10.6,17,1.4,.4,C.cream,door,0,0,1.1);for(const y of[-4,4])rb(7.4,5.6,1,.4,C.org,door,0,y,1.7);me(new T.SphereGeometry(1,16,12),C.gold,door,3.9,-.2,2.6);
const NE=9,elM=M('#ffb92e',{em:'#ff9a10',ei:.6,amt:.2}),els=[...Array(NE)].map(()=>me(new T.SphereGeometry(2.25,28,20),elM,X2));
const home=i=>i<5?[(i-2)*4.8,13.9+.1]:[(i-6.5)*4.8,18.1];
// ---------- the long column and the sense amplifier
const TS=panel(0,5,84,66,106);rb(23,80,2,1,C.navy,TS,-8,63,.4);for(const q of[-1,1])rb(2.6,84,8,.9,C.cop,TS,-8+q*11.6,63,3.4);const lvM=M('#ffb52e',{em:'#ffae12',ei:.75,amt:.35}),lv=rb(20,1,4,.3,lvM,TS,-8,24,2.2),half=grp(TS);for(let i=0;i<6;i++)rb(2.4,.9,1,.2,C.white,half,-17+i*3.6,62,6.4);
const B=cell(TS,20.6,48,.545),AM=grp(TS);AM.position.set(-8,12,3);const amM=M('#7a4fc4',{s:.14,amt:.5,em:'#a070ff',ei:0});rb(25,15,8,2.4,amM,AM,0,0,0);rb(8,4,6,.8,C.cop,AM,0,8.6,0);const ears=[-1,1].map(q=>{const e=grp(AM);e.position.set(q*13,2,1);e.rotation.z=-q*.5;const c=me(new T.CylinderGeometry(6.2,1.4,5.4,36,1),C.org,e,0,0,0);c.rotation.z=-q*1.571;c.position.x=q*2.6;const d=me(new T.SphereGeometry(5.4,28,16),C.cream,e,q*4.8,0,0);d.scale.x=.22;return e});
// ---------- the grid
const GB=panel(0,5,84,66,106),GX=5,GY=6,gx=c=>(c-2)*12.4,gy=r=>32+r*12.2,cells=[],rowW=[],colW=[];for(let r=0;r<GY;r++)rowW.push(lw(GB,[[-32,gy(r)+5.6,4.4],[32,gy(r)+5.6,4.4]],.62));for(let c=0;c<GX;c++)colW.push(lw(GB,[[gx(c)-4.7,16],[gx(c)-4.7,103]],.62));
for(let r=0;r<GY;r++)for(let c=0;c<GX;c++){const g=grp(GB);g.position.set(gx(c),gy(r),1.6);const m=M('#39497f',{s:.2,amt:.3,em:'#ffae12',ei:0}),gm=M('#eeb33c',{s:.4,em:'#ffd23c',ei:0});rb(6.2,1.2,3.4,.3,C.steel,g,1.6,3,0);rb(5.6,4.4,3,.6,m,g,1.6,0,0);rb(6.2,1.2,3.4,.3,C.steel2,g,1.6,-3,0);rb(3.8,3.2,3,.5,C.blk,g,-3.4,2.9,.4);const k=rb(2.2,1.2,3.4,.3,gm,g,-3.4,5,.8);cells.push({g,m,gm,r,c,bit:rnd(r*7+c,3)>.42?1:0})}
const amps=[];for(let c=0;c<GX;c++){const g=grp(GB);g.position.set(gx(c)-2.4,11,3);rb(9.6,8,5,1.4,amM,g,0,0,0);for(const q of[-1,1]){const e=me(new T.CylinderGeometry(2.1,.6,2,20),C.org,g,q*5.2,1.6,0);e.rotation.z=-q*1.571}amps.push(g)}
// ---------- billions
const NX=45,NY=23,PC=7,CX=22,CY=7,NC=NX*NY,cT=new T.InstancedMesh(new RoundedBoxGeometry(6.3,6.3,1.8,2,.7),M('#4f6fd0',{amt:.35,s:.2}),NC),cF=new T.InstancedMesh(new T.TorusGeometry(2.25,.42,8,24),C.org,NC),cL=new T.InstancedMesh(new T.SphereGeometry(1.95,18,12),M('#ffffff',{amt:.1,em:'#ffffff',ei:.12}),NC),cG=new T.InstancedMesh(new T.SphereGeometry(2.05,18,12),M('#ffd23c',{amt:.1,em:'#ffae12',ei:1.05}),NC);const TW=grp();for(const o of[cT,cF,cL,cG]){o.frustumCulled=false;o.castShadow=o.receiveShadow=true;TW.add(o)}for(let i=0;i<NC;i++)cL.setColorAt(i,new T.Color('#27315c'));
const lOn=new T.Color('#ffb81c'),lOff=new T.Color('#1a2140'),beamM=M('#fff0a8',{em:'#ffe27a',ei:1.5,amt:0}),bR=me(new T.BoxGeometry(1,1.1,.8),beamM,TW),bC=me(new T.BoxGeometry(1.1,1,.8),beamM,TW),pk=me(new RoundedBoxGeometry(8.4,8.4,1.2,2,.8),M('#ffd53e',{em:'#ffb400',ei:.9,amt:0}),TW);
cT.material.color.set('#39497f');const SPG=grp(),spCol=[C.org,C.teal,C.red,C.yel,C.blue,C.cream],sp=[];for(let i=0;i<120;i++){const c=Math.floor(rnd(i,1)*19)-9+CX,r=Math.floor(rnd(i,2)*15),x0=(c-CX)*PC,y0=8+r*PC,pts=[V(x0,y0,87),V(x0+(rnd(i,3)-.5)*20,y0+4,99+rnd(i,4)*12),V(x0*.6+(rnd(i,5)-.5)*46,y0*.6+10+rnd(i,6)*22,104+rnd(i,7)*16),V((rnd(i,8)-.5)*50,16+rnd(i,9)*24,112+rnd(i,10)*12),V(34+(rnd(i,11)-.5)*9,6+rnd(i,12)*7,122),V(96,8+rnd(i,13)*6,118)];const o=me(new T.TubeGeometry(new T.CatmullRomCurve3(pts,false,'centripetal'),70,.62,7),spCol[i%6],SPG);sp.push({o,T:33.2+rnd(i,14)*1.0,n:70*7*6})}
// ---------- RAM sticks and the shop page
function stick(lab){const HR=grp();rb(66,31,2.4,1.4,C.teal,HR,0,0,0);rb(66,2.2,2.7,.5,C.cream,HR,0,15.2,0);for(let i=0;i<26;i++)if(i!==15)rb(1.6,3.8,2.7,.3,C.gold,HR,-31.2+i*2.5,-15.2,0);const HL=[];for(const x0 of[-27,-16.6,16.6,27])for(const y0 of[-6.2,6.8]){rb(9.4,11.6,2.2,.6,C.blk,HR,x0,y0,1.7);for(let a=0;a<2;a++)for(let b=0;b<3;b++)HL.push(me(new T.SphereGeometry(1.35,16,12),hotM,HR,x0-2+a*4,y0-3.5+b*3.5,3))}const p=plate(lab,15,5.2,'#ffd53e','#241c30',.72);p.position.set(0,11,1.7);HR.add(p);return{g:HR,HL}}
const ST=[0,1,2,3].map(i=>stick(i?'8 GB':'DRAM')),p8=plate('8 GB',15,5.2,'#ffd53e','#241c30',.72);p8.position.set(0,11,1.9);ST[0].g.add(p8);
const PG=grp();PG.position.set(0,56,84);rb(66,98,2.4,2.4,C.white,PG,0,0,-2);rb(66,11,2.6,1.6,C.blue,PG,0,43.4,-1.6);rb(40,5,1,1.2,C.white,PG,-7,43.4,0);const xb=grp(PG);xb.position.set(25.5,43.4,0);rb(8.4,7.4,2.4,1.4,C.red,xb);for(const q of[-1,1]){const o=rb(5.6,1.1,1,.2,C.white,xb,0,0,1.4);o.rotation.z=q*.785}const xt=grp(xb);xt.position.z=2;for(const[w,y]of[[46,-30],[34,-36]])rb(w,2.6,1,.8,C.steel,PG,-4,y,-.6);const buy=rb(30,8,1.6,2,C.org,PG,0,-19,0);
// ---------- the game: a pastel city by the sea, a convertible and its driver
const GM=grp();const pas=['#f58fa8','#7fd6cf','#ffe3b0','#c9a2ea','#ffb27a','#8fc7f2'].map(c=>M(c,{s:.06,amt:.45})),neon=['#ff4fa0','#37e6d8','#ffd53e'].map(c=>M(c,{em:c,ei:1.0,amt:0})),winA=M('#46518c',{s:.3,amt:.2,em:'#ffd98a',ei:.18});
const sandG=rb(700,2,900,0,M('#f3cf9a',{s:.05,amt:.6}),GM,0,-2.2,-200),RS=[];for(let i=0;i<14;i++){const g=grp(GM);rb(52,1.6,30,0,M('#4a4660',{s:.06,amt:.6}),g,0,-1.2,0);for(const q of[-1,1]){rb(9,2.2,30,.3,C.cream,g,q*30.5,-.9,0);rb(1.2,.3,30,0,C.white,g,q*23.5,-.3,0)}rb(1.8,.3,13,0,C.yel,g,0,-.3,0);RS.push(g)}
const BD=[];for(let i=0;i<26;i++){const q=i%2?1:-1,g=grp(GM),h=34+rnd(i,2)*66,w=26+rnd(i,3)*12,d=24;g.userData={x:q*(56+w/2+rnd(i,4)*10),q,h};const m=pas[i%6];rb(w,h,d,1.6,m,g,0,h/2,0);rb(w*.6,h*.16,d*.8,1.4,pas[(i+2)%6],g,0,h*1.06,0);for(let k=0;k<Math.floor(h/11);k++)for(let a=0;a<3;a++){rb(w*.2,5.4,.8,.3,winA,g,(a-1)*w*.29,8+k*11,d/2);rb(.8,5.4,d*.2,.3,winA,g,-q*w/2,8+k*11,(a-1)*d*.29)}rb(1.1,h*.8,1.1,.4,neon[i%3],g,-q*(w/2+.2),h*.55,d/2+.2);rb(w+1,1,d+1,.4,neon[(i+1)%3],g,0,h*.96,0);BD.push(g)}
const PM=[];for(let i=0;i<18;i++){const g=grp(GM),q=i%2?1:-1;g.userData={x:q*39};let X=0;for(let k=0;k<7;k++){const c=cyl(1.05-.06*k,1.2-.06*k,5.6,C.org2,g,X,2.6+k*5,0,12);c.rotation.z=-.035*k*q;X+=.17*k*q}for(let k=0;k<9;k++){const a=k/9*6.283,l=grp(g);l.position.set(X,36.5,0);l.rotation.y=a;const o=me(new T.SphereGeometry(7,14,8),M(k%2?'#2fa36b':'#237f57',{s:.1,amt:.5}),l,6.4,-.8,0);o.scale.set(1,.13,.26);o.rotation.z=-.38}PM.push(g)}
const sunM=M('#ffb06a',{em:'#ff7a5a',ei:.9,amt:0}),SN=me(new T.CircleGeometry(150,64),sunM,GM,-60,120,-1500);SN.castShadow=false;
const CAR=grp(GM),red=M('#e8344e',{s:.3,amt:.3});rb(23,5.4,50,2.4,red,CAR,0,5,0);{const o=rb(20.6,3.4,20,1.5,red,CAR,0,8,13.6);o.rotation.x=.10}rb(21.4,3.6,9,1.5,red,CAR,0,8.2,-19);rb(18,.8,3,.4,C.blk,CAR,0,12,-22);const ws=rb(19,6.4,.7,.3,M('#a9e2ef',{amt:0,em:'#a9e2ef',ei:.25}),CAR,0,12,3.4);ws.rotation.x=-.5;rb(18.4,3.8,1.4,.6,C.blk,CAR,0,4.2,25);for(const q of[-1,1]){rb(5,2,1.2,.7,M('#fff7d0',{em:'#fff0a8',ei:1.1,amt:0}),CAR,q*7.6,7.2,24.8);rb(9.4,4,3,1,C.blk,CAR,q*0,6,-1)}rb(17,5,15,1,C.navy,CAR,0,7.6,-5.4);const WH=[];for(const a of[-1,1])for(const b of[-1,1]){const w=grp(CAR);w.position.set(a*11,3.6,b*15.4);const c=cyl(4.5,4.5,3.4,C.blk,w,0,0,0,28);c.rotation.z=1.571;const h=cyl(2.5,2.5,3.7,C.steel,w,0,0,0,6);h.rotation.z=1.571;WH.push(w)}
function person(p,shirt,s,cap){const skin=M('#e8b080',{amt:.2});const g=grp(p);g.scale.setScalar(s);me(new T.CapsuleGeometry(2.5,4,6,20),shirt,g,0,5,0);const h=grp(g);h.position.y=12.6;me(new T.SphereGeometry(4,32,24),skin,h);const cp=me(new T.SphereGeometry(4.3,28,14,0,7,0,1.45),cap,h,0,.5,-.2);rb(5.4,.7,4,.3,cap,h,0,1.9,4.2);const arms=[-1,1].map(q=>{const a=grp(g);a.position.set(q*3,8,0);me(new T.CapsuleGeometry(.85,4.6,4,12),shirt,a,0,-2.6,0);me(new T.SphereGeometry(1.25,14,12),skin,a,0,-5.8,0);return a}),legs=[-1,1].map(q=>{const a=grp(g);a.position.set(q*1.3,2.4,0);me(new T.CapsuleGeometry(1.05,3.4,4,12),C.navy,a,0,-2.2,0);rb(2.4,1.4,3.6,.5,C.blk,a,0,-4.6,.6);return a});return{g,h,arms,legs}}
const DR=person(GM,C.yel,1.0,C.blue),wl=me(new T.TorusGeometry(3,.5,10,28),C.blk,DR.g,0,6,6.4);wl.rotation.x=-.5;
const cable=me(new T.CylinderGeometry(3.4,3.4,900,24),C.cop,GM,17,2.4,-150);cable.rotation.x=1.571;const sgn=grp(GM);for(const q of[-1,1])cyl(.9,.9,46,C.steel2,sgn,q*17,20,-3,12);{const m=M('#ffffff',{amt:.1,map:cv(1024,400,(x,a,b)=>{x.fillStyle='#1c7f5c';x.fillRect(0,0,a,b);x.strokeStyle='#fff';x.lineWidth=16;x.strokeRect(20,20,a-40,b-40);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='150px Bukra';x.fillText('فايس سيتي',a/2,b*.36);x.font='100px Bukra';x.fillText('بعيد أوي',a/2,b*.74)})});rb(46,18,1.4,1,C.white,sgn,0,42,-1);const o=new T.Mesh(new T.PlaneGeometry(45,17.4),m);o.position.set(0,42,.2);sgn.add(o)}
// ---------- the one who builds it cell by cell
const OLD=person(X2,C.org,1.75,C.yel);{const b=me(new T.ConeGeometry(3,9.4,24),C.white,OLD.h,0,-6,2.4);b.rotation.x=Math.PI-.12;b.scale.z=.6;me(new T.CapsuleGeometry(.7,2.6,4,10),C.white,OLD.h,0,-1.75,3.9).rotation.z=1.571}const iron=cyl(.35,.8,6,C.steel,OLD.arms[1],0,-7.2,2,12);iron.rotation.x=1.2;
// ---------- clock and cameras
const T2=-1,OT=t=>t;
const K3=[{t:-1,d:.01,p:[-52,20,96],g:[2,20,0],dp:[22,2,-16],dg:[0,0,0],f:50},
 {t:2.72,d:.42,p:[-14,62,238],g:[0,57,84],dp:[10,-2,-22],dg:[0,3,0],f:46},
 {t:5.45,d:.42,p:[-24,50,270],g:[0,52,84],dp:[16,4,-24],dg:[0,2,0],f:46},
 {t:7.85,d:.4,p:[18,56,250],g:[0,54,84],dp:[-18,0,-16],dg:[0,0,0],f:46},
 {t:10.85,d:.4,p:[-10,52,196],g:[4,47,84],dp:[14,2,-14],dg:[4,0,0],f:46},
 {t:15.1,d:.26,p:[8,48,142],g:[12,46,84],dp:[-2,0,-8],dg:[0,0,0],f:44},
 {t:16.5,d:.42,p:[-20,58,240],g:[1,52,84],dp:[14,0,-14],dg:[0,1,0],f:46},
 {t:21.35,d:.42,p:[-18,62,236],g:[1,55,84],dp:[12,0,-14],dg:[0,0,0],f:46},
 {t:23.6,d:.4,p:[18,68,232],g:[1,58,84],dp:[-18,-2,-10],dg:[2,-2,0],f:46},
 {t:26.05,d:.4,p:[-12,60,232],g:[2,53,84],dp:[16,2,-20],dg:[0,0,0],f:46},
 {t:28.05,d:.42,p:[-16,62,270],g:[0,58,84],dp:[8,0,-10],dg:[0,0,0],f:46},
 {t:31.0,d:.5,p:[-50,46,170],g:[0,62,84],dp:[34,6,58],dg:[0,0,0],f:46},
 {t:33.05,d:.4,p:[20,52,236],g:[0,50,92],dp:[-10,-4,-6],dg:[6,-4,4],f:46},
 {t:34.7,d:.44,p:[-26,28,-34],g:[4,20,-150],dp:[10,-6,-16],dg:[0,0,0],f:52},
 {t:36.2,d:.44,p:[-22,62,252],g:[0,60,84],dp:[14,-2,-26],dg:[0,0,0],f:46},
 {t:39.8,d:.4,p:[18,56,228],g:[0,56,84],dp:[-18,0,-12],dg:[0,-3,0],f:46},
 {t:41.8,d:.4,p:[-16,62,232],g:[0,60,84],dp:[14,4,-18],dg:[0,3,0],f:46},
 {t:44.4,d:.42,p:[16,74,196],g:[2,76,84],dp:[-10,-12,14],dg:[0,-12,0],f:46},
 {t:47.35,d:.4,p:[-18,64,236],g:[0,60,84],dp:[16,0,-18],dg:[0,0,0],f:46},
 {t:51.85,d:.42,p:[14,32,198],g:[-3,20,84],dp:[-20,0,-14],dg:[-2,0,0],f:46},
 {t:55.4,d:.42,p:[16,62,240],g:[0,59,84],dp:[-12,0,-16],dg:[0,0,0],f:46},
 {t:60.4,d:.4,p:[-14,56,236],g:[0,55,84],dp:[16,4,-14],dg:[2,1,0],f:46},
 {t:64.35,d:.44,p:[-50,20,92],g:[2,20,0],dp:[24,2,-12],dg:[0,0,0],f:50},
 {t:66.5,d:.2,p:[-10,17,50],g:[0,16,0],dp:[4,0,-4],dg:[0,0,0],f:46},
 {t:68.2,d:.34,p:[34,26,80],g:[0,18,-4],dp:[-24,4,4],dg:[0,0,0],f:52},
 {t:70.6,d:.3,p:[4,17,52],g:[0,15,0],dp:[-4,0,-6],dg:[0,0,0],f:48},
 {t:72.45,d:.42,p:[-20,62,234],g:[1,55,84],dp:[12,0,-16],dg:[0,0,0],f:46},
 {t:77.15,d:.42,p:[18,60,248],g:[0,60,84],dp:[-14,0,-10],dg:[0,0,0],f:46},
 {t:80.45,d:.4,p:[-16,62,236],g:[0,59,84],dp:[18,0,-14],dg:[0,0,0],f:46},
 {t:84.35,d:.44,p:[-20,54,286],g:[0,58,90],dp:[20,6,-20],dg:[0,0,0],f:48},
 {t:86.95,d:.4,p:[14,46,264],g:[0,40,84],dp:[-14,0,-14],dg:[0,0,0],f:46},
 {t:88.7,d:.46,p:[-34,40,150],g:[0,52,84],dp:[30,10,84],dg:[0,8,0],f:48},
 {t:92.3,d:.42,p:[-14,46,258],g:[0,42,84],dp:[8,0,-6],dg:[0,0,0],f:46},
 {t:94.05,d:.42,p:[10,80,312],g:[0,79,84],dp:[-8,0,-8],dg:[0,2,0],f:46},
 {t:96.3,d:.5,p:[-30,30,182],g:[8,24,96],dp:[20,0,-22],dg:[0,0,0],f:46},
 {t:98.55,d:.4,p:[2,31,164],g:[11,28,98],dp:[-4,0,-6],dg:[0,0,0],f:44},
 {t:100.05,d:.42,p:[-8,38,200],g:[8,40,96],dp:[8,2,-6],dg:[0,0,0],f:46}];
function board(fn){const x=city.scr.userData.x;x.direction='ltr';x.fillStyle='#141a2b';x.fillRect(0,0,1024,640);x.textAlign='center';x.textBaseline='alphabetic';fn(x);city.scr.needsUpdate=true}
function pulsesAt(s,on){for(let i=0;i<160;i++){const ln=(i%27)-13,u=((s*1.9+rnd(i))%1),far=1-u,side=i%3;let x,z,ry=0;const e=lp(28,74,far);if(side===0){x=-e;z=ln*2.1}else if(side===1){x=ln*2.1+(ln>0?1:-1)*far*4;z=e;ry=Math.PI/2}else{x=e*.6+11;z=ln*2.1}dm.position.set(x,.35,z);dm.rotation.set(0,ry,0);dm.scale.set(4.6,.7,.8);dm.updateMatrix();pulse.setMatrixAt(i,on>rnd(i,4)?dm.matrix:hide)}pulse.instanceMatrix.needsUpdate=true}

let eyes=[],faces=[];function hideAct2(){}
const inn=(t,L)=>L.some(([a,b])=>t>=a&&t<b);
const gameT=t=>t<2.95||between(t,34.92,36.42)||between(t,64.57,72.66);
// where each electron is, in the frame of cell A
const poly=(P,s)=>{for(let i=0;i<P.length-1;i++){const d=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);if(s<=d||i===P.length-2){const k=Math.min(1.6,s/d);return[lp(P[i][0],P[i+1][0],k),lp(P[i][1],P[i+1][1],k)]}s-=d}};
const inP=i=>[[-34,-44],[-34,28],[0,28],[0,20],home(i)],outP=i=>[home(i),[0,20],[0,28],[-34,28],[-34,84]],downP=i=>[home(i),[0,20],[0,28],[-34,28],[-34,-50]];
function ePos(i,t){const h=home(i),j=.35*Math.sin(t*9+i*2);
 if(between(t,8.6,11.86)){const a=ss(8.6+i*.08,9+i*.08,t);return[-12+Math.sin(t*(1.7+rnd(i))+i*2.1)*17,20+Math.sin(t*(2.1+rnd(i,2))+i*1.3)*30,a]}
 if(between(t,11.86,13.3)){const q=cl((t-11.9-i*.045)/.3),x0=-12+Math.sin(11.86*(1.7+rnd(i))+i*2.1)*17,y0=20+Math.sin(11.86*(2.1+rnd(i,2))+i*1.3)*30;return[lp(x0,h[0],ss(0,1,q)),lp(y0,h[1],ss(0,1,q))+Math.sin(Math.PI*q)*9+(q>=1?j:0),1]}
 if(between(t,13.3,14.2)){const u=t-13.3-i*.03;if(u<0)return[h[0],h[1],1];return[h[0]+(h[0]*3+(rnd(i,3)-.5)*20)*u,h[1]+70*u-60*u*u+j,1-ss(.55,.75,u)]}
 if(between(t,14.75,18.9)){const q=cl((t-14.8-i*.05)/.28);return[h[0],h[1]+(1-back(q))*26+(q>=1?Math.abs(Math.sin(t*6+i))*.8:0),q>0?1:0]}
 if(between(t,18.9,21.6)){const u=(t-18.96-i*.11);if(u<0)return[h[0],h[1]+j,1];const p=poly(outP(i),u*92);return[...p,1]}
 if(between(t,23.95,31.25)){const u=(t-23.98-i*.055);if(u<0)return[0,0,0];const P=inP(i),L=poly(P,u*210+10);const end=u*210+10>72+34+8+Math.hypot(h[0],h[1]-20);const push=between(t,24.95,25.7)?Math.sin((t-24.95)*26)*.7:0;return end?[h[0]+push-(between(t,24.95,25.7)&&i<5?1:0),h[1]+Math.abs(Math.sin(t*6+i))*.8,1]:[...L,1]}
 if(between(t,72.6,77.4)){const u=t-73.9-i*.27;if(u<0)return[h[0],h[1]+j*.6,1];const s=u*46,p=poly(downP(i),s);return[...p,1]}
 if(between(t,84.5,87.2))return[h[0],h[1]+Math.abs(Math.sin(t*8+i))*1.4,1];
 return[0,0,0]}
// level of the long column: 0 empty, .5 precharged, 1 full
function lev(t){if(t<49.62)return .0;if(t<51.9)return .035*Math.exp(-Math.pow((t-49.98)/.16,2));if(t<55.75)return 0;if(t<57.5)return .5*ss(55.8,56.8,t);if(t<59.0)return t<57.95?.5+.055*ss(57.5,57.72,t):lp(.555,1,ss(57.95,58.35,t));if(t<59.12)return lp(1,.5,ss(59.0,59.1,t));if(t<60.35)return t<59.55?.5-.055*ss(59.12,59.34,t):lp(.445,0,ss(59.55,59.9,t));if(t<61.0)return lp(0,.5,ss(60.45,60.7,t));if(t<61.6)return .5+.055*ss(61.0,61.2,t);return lp(.555,1,ss(61.6,62.0,t))}
function state2(t){
 U.time.value=t;puffL.length=0;aN=0;eyes=[];faces=[];const f=Math.round(t*FPS),GMv=gameT(t);
 let sh=0;const hit=(a,k,d=7)=>{if(t>a)sh+=k*Math.exp(-(t-a)*d)};for(const[a,k]of[[3.55,.4],[3.8,.5],[4.05,.7],[4.88,.9],[7.15,1.8],[11.18,1.3],[15.42,1],[22.42,.9],[22.95,1.5],[23.9,.5],[24.97,.9],[28.3,.5],[36.9,1.2],[54.2,1.6],[58.0,1],[59.58,1],[66.68,1.2],[68.55,1.5],[69.75,.8],[76.4,.8],[84.8,1.2],[86.25,1.4],[87.2,1],[93.15,1.3],[94.35,1],[94.62,1],[94.88,1],[95.56,1]])hit(a,k);if(between(t,0,2.95)||between(t,64.6,68.5))sh+=.10;
 const c=camAt(K3,t);cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;cam.up.set(Math.sin(t*1.3)*.010,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(const o of[water,rig,ice,drops])o.visible=false;city.gauge.visible=false;city.trucks.forEach((g,i)=>g.visible=i>3);city.G.visible=!GMv;pulse.visible=!GMv;
 const dusk=GMv?(t>68.5?lp(.62,.9,ss(68.6,71,t)):.62):Math.max(.8*ss(75.6,76.5,t)*(1-ss(77.2,77.6,t)),.35*ss(46.5,47,t)*(1-ss(47.3,47.7,t)),.6*ss(96.4,97.4,t));skyU.uDusk.value=dusk;U.power.value=1-.7*(GMv?0:dusk);sun.color.set('#ffe2ae').lerp(new T.Color(GMv?'#ff9f8a':'#8f86ff'),dusk);sun.intensity=lp(2.75,GMv?1.5:.6,dusk);hemi.intensity=lp(1.35,GMv?1.25:.62,dusk);U.heat.value=.2;pl.intensity=3;pl.position.set(0,14,0);
 // --- the game
 GM.visible=GMv;if(GMv){const T0=t<3?0:t<40?34:64.3,go=t>68.4?68.4-64.3:t-T0,dz=go*85,er=t>68.4;SN.visible=!er||t<70.9;sandG.visible=!(t>70.3);
  RS.forEach((g,i)=>{let z=((i*30-dz)%420+420)%420-330;g.position.set(0,0,z);const T1=69.62+cl((90-z)/420)*.95;const u=t-T1;g.visible=!er||u<.8;if(er&&u>0){g.position.y=-70*u*u;g.rotation.x=u*1.2}else g.rotation.x=0});
  BD.forEach((g,i)=>{let z=((i*33-dz)%858+858)%858-760;g.position.set(g.userData.x,0,z);const u=t-69.5-rnd(i,8)*1.1;g.scale.y=er&&u>0?Math.max(.001,1-u*3):1;g.visible=!er||u<.33;if(er&&u>0&&u<.33)for(let k=0;k<3;k++)puff(g.position.x+(rnd(i,k)-.5)*30,4+k*3,z+14,7*Math.sin(Math.PI*u/.33),-1,rnd(i,k+4))});
  PM.forEach((g,i)=>{let z=((i*46-dz)%828+828)%828-720;g.position.set(g.userData.x,0,z);g.rotation.z=.03*Math.sin(t*2+i);const u=t-69.4-rnd(i,9)*1.0;const k=er&&u>0?Math.max(.001,1-u*4):1;g.scale.setScalar(k);g.visible=!er||u<.25});
  const glitch=between(t,66.66,68.55)&&Math.floor(t*14)%5===0;CAR.visible=(!er||t<68.55)&&!glitch&&!between(t,34,37);DR.g.visible=!between(t,34,37);CAR.position.set(3*Math.sin(t*1.1)*(er?.3:1),.35*Math.abs(Math.sin(t*17)),0);CAR.rotation.set(0,.05*Math.cos(t*1.1),.02*Math.sin(t*1.1));WH.forEach(w=>w.rotation.x=dz/4.5);
  const fall=t>72.1?-90*Math.pow(t-72.1,2):0;DR.g.position.set(CAR.position.x+0,CAR.position.y*(er?0:1)+7.4+fall+(t>68.6?.5*Math.sin(t*3):0),-5);DR.g.rotation.set(0,t>70.6?.25*Math.sin(t*3):0,0);DR.legs.forEach((l,q)=>{l.rotation.x=-1.35+(t>70.8?.35*Math.sin(t*12+q*3):0)});const wv=t>70.85;DR.arms.forEach((a,q)=>{a.rotation.set(wv?-2.7:-1.15+.1*Math.sin(t*3+q*2),0,(q?-1:1)*(wv?-.5+.25*Math.sin(t*14):.35))});wl.visible=!wv;wl.rotation.z=.25*Math.sin(t*1.1);
  cable.visible=between(t,34,37);sgn.visible=cable.visible;sgn.position.set(0,0,-150);
  if(t<66.6&&DR.g.visible)for(let i=0;i<10;i++){const u=(t*1.7+i*.1)%1;puff(CAR.position.x+(i%2?9:-9),2.4+u*5,-26-u*42,(1.2+3.6*u)*(1-u)*1.5,-1,rnd(i))}
  X2.updateMatrixWorld(true);if(DR.g.visible){const p=DR.h.localToWorld(V(0,-.3,3.9));faces.push([p,4.4,t<66.66?'happy':t<68.55?'look':t<69.6?'huh':'worry',t<66.66?0:t<68.55?66.66:t<69.6?68.55:69.6])}
  if(between(t,68.55,69.1))star(V(0,8,6),40*(1-(t-68.55)*1.8),f,18)}
 // --- the shop page
 const pgv=between(t,2.95,5.66);PG.visible=pgv;if(pgv){const q=t>4.92?cl((t-4.92)/.16):0,q2=t>5.08?cl((t-5.08)/.14):0;PG.scale.set(Math.max(.001,1-q2),Math.max(.012,1-q),1);PG.visible=q2<1;buy.scale.setScalar(1+.05*Math.sin(t*9))}
 // --- the board with one cell
 PB.visible=between(t,5.68,31.25)||between(t,72.66,77.37)||between(t,84.58,87.15);const late=t>70;
 {const up=late?0:t<7.15?-120*Math.pow(1-cl((t-6.5)/.65),1.6):land(t,7.15,.1,0)*-.6;PB.position.set(0,5+up,84);PB.rotation.y=.035*Math.sin(t*1.1);
 const wo=inn(t,[[23.9,24.95]])?1:0;A.g.visible=late||t>10.7;A.cap.position.z=late?0:land(t,11.18,.35,80);const trOn=late||t>22.62;A.tr.visible=trOn;A.tr.position.z=late?0:land(t,22.95,.32,70);A.open(cl(wo));WB.g.visible=GW.o.visible=late||t>23.05;if(!WB.g.visible)GW.hot.visible=false;WB.g.position.z=late?0:land(t,23.3,.24,60);WB.set(press(t,[[23.9,24.95]],.06));setW(GW,WB.g.visible?1:0,0,wo);
 door.visible=between(t,22.05,22.8);door.position.z=4+land(t,22.42,.3,70);door.scale.set(t>22.62?1-cl((t-22.62)/.16):1,1,1);
 const wg=late?1:t<16.6?ss(14.5,14.75,t)*0+(t>16.55?1:0):1,w1=ss(16.6,17.2,t);const fl1=between(t,17.4,18.9)?(Math.sin(t*22)>0?1:0):0;BTL.o.visible=true;setW(BTL,late||t>23?1:w1,0,0);if(!late&&t<22.75)setW(A.DW,t>16.6?ss(16.7,17.3,t):0,0,fl1);else setW(A.DW,0,0,0);const ta=trOn&&(late||t>22.75)?1:0;setW(A.R1,ta,0,0);setW(A.R2,ta,0,0)}
 const q9=inn(t,[[12.15,13.3],[15.0,19.2],[24.6,31.25],[84.5,87.2]])?1:late&&between(t,72.6,76.6)?1-ss(74.2,76.5,t):0;A.pm.emissiveIntensity=.85*q9;X2.updateMatrixWorld(true);
 els.forEach((o,i)=>{let q=[0,0,0];if(PB.visible)q=ePos(i,t);o.visible=q[2]>.02;if(!o.visible)return;const p=A.at(q[0],q[1],7.4);o.position.copy(p);let sx=1,sy=1;if(late&&t<78){const d=Math.abs(q[0]+16);if(q[1]>27&&d<7){sy=.42;sx=1.35;p.y-=0;o.position.y-=3.0}}o.scale.set(q[2]*sx,q[2]*sy,q[2]);const d=cam.position.clone().sub(p).normalize();const e=o.position.clone().addScaledVector(d,2.3);eyes.push([e.x,e.y,e.z,2.35*q[2],(between(t,18.9,21.6)||between(t,73.9,77.4))?1:0])});
 if(PB.visible&&A.g.visible){const m=late?(t>84?['happy',84.6]:t<74.3?['sleep',72]:t<76.3?['worry',74.3]:['huh',76.3]):t<11.95?['look',11]:t<13.3?['happy',12]:t<14.35?['look',13.35]:t<15.4?['happy',14.4]:t<18.95?['look',15.42]:t<20.1?['worry',18.95]:t<22.95?['huh',20.1]:t<24.6?['look',22.95]:t<28.3?['happy',24.6]:['look',28.3];if(t>10.95)faces.push([A.at(0,-.2,4.2),9.6,m[0],m[1]])}
 // --- billions of them, first with a wire each
 TW.visible=between(t,31.25,34.92)||between(t,88.93,92.5)||t>96.55;if(TW.visible){const few=t>96.5,T1=t<40?31.25:88.95;TW.scale.setScalar(1);TW.position.set(0,0,84);TW.rotation.x=0;bR.visible=bC.visible=pk.visible=false;let n=0;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const d=Math.hypot(x-CX,(y-5)*1.1),T0=T1+d*(t<40?.05:.085),q=few?1:back(cl((t-T0)/.2)),k9=y*9+(x-CX+4),ok=few?(Math.abs(x-CX)<=4&&k9<(t>99.35?14:13)):t>T0,X=(x-CX)*PC,Y=8+y*PC,z=few?0:(1-cl((t-T0)/.2))*20,lit=rnd(n,Math.floor(t*2.2+rnd(n,3)*5))>.5;put(cT,n,ok,X,Y,z,Math.max(.01,q));put(cF,n,ok,X,Y,z+1,Math.max(.01,q));put(cL,n,ok&&!lit,X,Y,z+1.1,Math.max(.01,q));put(cG,n,ok&&lit,X,Y,z+1.1,Math.max(.01,q));n++}for(const o of[cT,cF,cL,cG])o.instanceMatrix.needsUpdate=true}
 SPG.visible=between(t,33.0,34.92);if(SPG.visible)for(const s of sp){const u=ss(s.T,s.T+.55,t);s.o.visible=u>0;s.o.geometry.setDrawRange(0,Math.floor(70*u)*42)}
 // --- the grid
 GB.visible=between(t,36.42,44.61)||between(t,77.37,84.57);if(GB.visible){const lt=t>70;GB.rotation.y=.03*Math.sin(t*1.1);GB.position.y=5+(lt?0:land(t,36.9,.3,60));let act=-1,gl=0;const Rv=[];
  if(!lt){for(let r=0;r<GY;r++)setW(rowW[r],ss(37.78+r*.09,38.2+r*.09,t),0,0);for(let c=0;c<GX;c++)setW(colW[c],t>39.9?1:0,0,0);if(t>39.9)for(let c=0;c<GX;c++){const u=ss(39.95+c*.09,40.4+c*.09,t);colW[c].o.geometry.setDrawRange(Math.floor(colW[c].seg*(1-u))*60,1e9)}if(between(t,38.76,39.8))act=Math.min(5,Math.floor((t-38.76)/.17));if(between(t,40.8,41.7))act=3;if(t>43.98)act=3;gl=between(t,40.8,41.7)||t>44.25?1:0}
  else{for(const w of rowW)setW(w,1,0,0);for(const w of colW)setW(w,1,0,0);if(between(t,78.75,80.45)){act=2;gl=t>79.0&&t<80.2?1:0}if(t>80.7){act=5-Math.floor((t-80.7)/.13)%6;gl=1}}
  if(act>=0)setW(rowW[act],1,0,1);if(gl)for(let c=0;c<GX;c++){const b=cells[act*GX+c].bit;if(b)setW(colW[c],1,0,cl((gy(act)+6-16)/87))}
  for(const q of cells){let v=q.bit;if(lt&&q.bit){if(t<80.7){v=q.r===2&&t>79.3?1:1-.78*ss(77.4,79,t+rnd(q.r*5+q.c,6)*.5)}else{const ph=((t-80.7)/.13-(5-q.r))%6;const seen=(t-80.7)/.13>=(5-q.r);v=seen?1-.55*((ph+6)%6)/6:.22}}q.m.emissiveIntensity=v*1.0;q.m.color.set(v>.05?'#ffc23a':'#39497f').lerp(new T.Color('#39497f'),1-Math.min(1,v*1.4));q.gm.emissiveIntensity=q.r===act?1.2:0;q.g.position.z=1.6+(q.r===act?1.6:0)}
  amM.emissiveIntensity=0;amps.forEach((g,c)=>{g.visible=lt;g.scale.setScalar(1+(gl?.07*Math.sin(t*30+c*2):0))});X2.updateMatrixWorld(true);if(lt)amps.forEach((g,c)=>faces.push([g.localToWorld(V(0,.4,2.6)),3.9,'happy',78]))}
 // --- the long column
 TS.visible=between(t,44.61,64.57);if(TS.visible){TS.rotation.y=.03*Math.sin(t*1.1);const op=inn(t,[[44.9,51.4],[57.5,58.95],[59.12,60.3],[61.0,63.95]])?1:0;B.open(op);setW(B.DW,0,0,0);setW(B.R1,1,0,op&&(t<47||t>57)?1:0);setW(B.R2,1,0,op&&(t<47||t>57)?1:0);const l=lev(t),h=Math.max(.2,l*76);lv.visible=l>.004;lv.scale.y=h;lv.position.y=25+h/2;lvM.emissiveIntensity=.75;half.visible=t>55.7;AM.visible=t>53.8;AM.position.z=3+land(t,54.2,.36,80);amM.emissiveIntensity=(between(t,57.95,58.6)||between(t,59.55,60.1)||between(t,61.6,62.3))?.6+.4*Math.sin(t*40):0;const eq9=1+.5*Math.exp(-Math.max(0,t-54.76)*6)*(t>54.76?1:0)+(t>57.4&&t<62?.06*Math.sin(t*20):0);ears.forEach((e,i)=>{e.scale.setScalar(eq9);e.rotation.z=(i?-1:1)*(.45+.14*Math.sin(t*5))});
  const qq=t<45.1?1:t<57.5?0:t<58.0?.5:t<59.0?1:t<61.5?0:ss(61.7,62.9,t);B.pm.emissiveIntensity=.9*(t>59.0&&t<61.0?0:qq);X2.updateMatrixWorld(true);
  const m=t<45.1?['happy',44]:t<47.4?['worry',45.1]:t<57.45?['sleep',47.4]:t<59.0?['happy',57.5]:t<61.9?['look',59.0]:['happy',62];faces.push([B.at(0,-.2,4.2),9.6*.545,m[0],m[1]]);if(AM.visible&&t>54.0){const a=t<55.6?['happy',54.2]:t<57.5?['look',55.6]:t<57.95?['huh',57.5]:t<59.1?['happy',57.95]:t<59.55?['huh',59.12]:['happy',59.55];faces.push([AM.localToWorld(V(0,.6,4.1)),8.2,a[0],a[1]])}
  // the charge: it falls into the column and is lost there, later it is written back
  els.forEach((o,i)=>{let P=null;if(t<51.4&&i<4){const u=t-45.05-i*.12;if(u<0){const h=home(i);P=B.at(h[0],h[1],6.4)}else{const s=u*62,L=70;if(s<L+10)P=B.at(...poly([home(i),[0,20],[0,28],[-32,28]],Math.min(s,L+4)),6.4);if(s>=L-2){const w=u-(L-2)/62,a=TS.localToWorld(V(-8+Math.sin(w*1.3+i*2)*7.4*ss(0,.4,w)+(1-ss(0,.4,w))*9,lp(62,[34,52,74,88][i],ss(0,1.1,w))+3*Math.sin(w*1.9+i),7.6));P=a}}}
   if(between(t,60.55,64.6)&&i<7){const u=t-61.75-i*.12;if(u>0){const s=u*78,P1=[[-34-19,-30],[-34-19,28],[0,28],[0,20],home(i)],L=58+53+8+Math.hypot(home(i)[0],home(i)[1]-20);P=B.at(...(s>=L?[home(i)[0],home(i)[1]+Math.abs(Math.sin(t*7+i))*.8]:poly(P1,s)),6.4)}}
   if(P){o.visible=true;o.position.copy(P);const k=t<51.4&&P.x<4?.95:.62;o.scale.setScalar(k);const d=cam.position.clone().sub(P).normalize();const e=P.clone().addScaledVector(d,2.3*k);eyes.push([e.x,e.y,e.z,2.35*k,t<51.4?1:0])}})}
 // --- sticks
 ST.forEach((s,i)=>{let v=false,y=0,k=1;if(pgv&&i===0){v=PG.visible;y=61;k=.72*(PG.scale.y);s.g.position.set(0,56+4*PG.scale.y,87);s.g.rotation.set(0,.12*Math.sin(t*3),.05*Math.sin(t*4));s.g.scale.set(.72*PG.scale.x,.72*PG.scale.y,.72)}else{v=(i===0&&(between(t,87.15,88.93)||between(t,92.5,94.2)))||between(t,94.2,96.55)&&t>[0,94.05,94.32,94.58][i];const T1=[t<90?87.2:93.15,94.35,94.62,94.88][i];s.g.position.set(0,(t<94.05?39:lp(39,23,ss(94.05,94.35,t)))+i*33+land(t,T1,.26,60),84);if(i===0&&t>93.4)s.g.position.y=t<94.05?39:lp(39,23,ss(94.05,94.35,t));s.g.scale.setScalar(1);s.g.rotation.set(0,.05*Math.sin(t*2+i),.012*Math.sin(t*5+i))}s.g.visible=v&&s.g.scale.y>.01;s.HL.forEach((h,j)=>h.visible=rnd(j+i*50,Math.floor(t*5+rnd(j,3)*4))>.35)});p8.visible=t>92;X2.updateMatrixWorld(true);ST.forEach((s,i)=>{if(s.g.visible)faces.push([s.g.localToWorld(V(0,.6,1.6)),10.5*(pgv?.72*Math.min(PG.scale.x,PG.scale.y):1),pgv?(t>4.3?'huh':'happy'):'happy',pgv?(t>4.3?4.35:2):[87.2,94.35,94.62,94.88][i]])});if(pgv&&t>4.95)faces=[];
 // --- the old one
 OLD.g.visible=t>96.55;if(OLD.g.visible){const kx=(13%9-4)*PC,s=Math.sin(t*9);OLD.g.position.set(kx+15,9.6,97);OLD.g.rotation.y=t>98.6?-.12:-.75;OLD.arms[1].rotation.set(-1.4+.14*s,0,.5);OLD.arms[0].rotation.set(t>98.6?-.2:-1.35-.14*s,0,-.25);OLD.legs.forEach(l=>l.rotation.x=0);OLD.h.rotation.z=.05*Math.sin(t*2);X2.updateMatrixWorld(true);if(t<98.6){const p=TW.localToWorld(V(kx,8+PC,5));star(p,5+3*rnd(f,3),f,10)}faces.push([OLD.h.localToWorld(V(0,.6,3.9)),4.0,t>98.6?'tired':'look',t>98.6?98.6:96])}
 X2.updateMatrixWorld(true);
 // --- hands
 HD.forEach(h=>h.visible=false);skinM.emissiveIntensity=0;const topD=V(.52,.60,.60).normalize();
 if(pgv){const p=xt.getWorldPosition(V(0,0,0));tipP(1,p,kf(t,[[4.3,0],[4.75,.94],[4.88,1.05],[5.0,1],[5.3,0]]))}
 if(between(t,5.9,8)){const e=kf(t,[[6.3,0],[6.55,1],[7.25,1],[7.7,0]]);tipP(0,PB.localToWorld(V(-27,8,3)),e);tipP(1,PB.localToWorld(V(27,8,3)),e)}
 if(PB.visible&&between(t,23.2,25.6)){const p=WB.tip.getWorldPosition(V(0,0,0));p.z+=.2;tipP(1,p,kf(t,[[23.45,0],[23.8,.93],[23.92,1.05],[24.93,1.05],[25.05,.9],[25.4,0]]),topD)}
 // --- sparks
 for(const[a,p,r]of[[11.18,[12,38],20],[22.95,[-4,66],18],[24.97,[-4,66],12]])if(between(t,a,a+.4)&&PB.visible)star(PB.localToWorld(V(p[0],p[1],10)),r*(1-(t-a)*2.4),f,14);
 if(TS.visible)for(const a of[57.97,59.57,61.62])if(between(t,a,a+.4))star(TS.localToWorld(V(-8,24,9)),18*(1-(t-a)*2.4),f,14);if(between(t,54.2,54.6))star(TS.localToWorld(V(-8,12,10)),24*(1-(t-54.2)*2.4),f,14);
 for(const[a,y,z,r0]of[[7.15,4,92,38],[36.9,6,92,36],[87.2,22,92,34],[93.15,22,92,34]])if(between(t,a,a+.65)){const u=(t-a)/.65;for(let i=0;i<26;i++){const q=i/26*6.283;puff(Math.cos(q)*(r0+u*18),y+u*4,z+Math.sin(q)*(8+u*14),(1.5+2.6*rnd(i,3))*Math.sin(Math.PI*u)*1.2,-1,rnd(i,6))}}
 // --- current
 let ci=0;const pv=V(0,0,0);for(const w of wires){let o=w.p,ok=w.o.visible&&w.u1-w.u0>.05;while(ok&&o){if(!o.visible)ok=false;o=o.parent}if(!ok)continue;const ws=w.p.getWorldScale(V(0,0,0)).x,n=Math.max(1,Math.round(w.len/9));for(let k=0;k<n&&ci<330;k++){let u=(t*34/w.len+k/n)%1;if(w===rowW[0]||rowW.includes(w)){}else if(colW.includes(w))u=1-u;if(u<w.u0||u>w.u1)continue;w.c.getPointAt(u,pv);pv.z+=.9;w.p.localToWorld(pv);put(cur,ci++,true,pv.x,pv.y,pv.z,1.05*ws*(w.len>70&&w!==BTL?.85:1))}}
 for(;ci<420;ci++)cur.setMatrixAt(ci,hide);cur.instanceMatrix.needsUpdate=true;
 for(let i=0;i<300;i++){const u=t-68.55;const ok=u>0&&u<1.3;const a=rnd(i,1)*6.283,v=20+60*rnd(i,2);put(chips,i,ok,(rnd(i,3)-.5)*24+Math.cos(a)*v*u,3+rnd(i,4)*9+(40+30*rnd(i,5))*u-50*u*u,(rnd(i,6)-.5)*50+Math.sin(a)*v*u,(1-u/1.3)*1.1,(1-u/1.3)*1.1,(1-u/1.3)*1.1,u*6+i,u*5,i)}chips.instanceMatrix.needsUpdate=true;
 // --- people
 const cr=between(t,84.7,86.95);crowd(t,cr,1);const cheer=press(t,[[7.1,8.0],[12.2,13.0],[26.4,27.8],[87.2,88.6],[93.2,96.3]],.15);city.men.forEach((o,i)=>{const p=i*1.7,j=Math.abs(Math.sin(t*9+p));o.g.position.set(o.x*1.25,cheer*j*3,o.z);o.g.rotation.y=o.ry;o.arms[0].rotation.set(0,0,-.15-cheer*2.4);o.arms[1].rotation.set(0,0,.15+cheer*2.4);o.g.visible=!cr});
 for(let i=0;i<240;i++){const T0=t>90?95.55:84.75,u=t-T0-rnd(i,1)*.9;put(conf,i,u>0&&(t<87||t>95)&&t<96.6,(rnd(i,2)-.5)*150+Math.sin(u*3+i)*3,140-u*(26+13*rnd(i,3)),100+(rnd(i,4)-.5)*100,1,1,1,u*5+i,u*3,i)}conf.instanceMatrix.needsUpdate=true;
 if(!GMv)board(x=>{x.fillStyle='#ffd34d';x.font='900 170px Mont';x.fillText('RAM v'+(t<16?1:t<28?2:t<41?3:t<72?4:5),512,380)});
 pulsesAt(t,dusk>.5?.2:.6);
 finish(c,GMv?170:130,false)}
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
function num(s,y,size,col=YL){x.save();x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.2;x.strokeStyle='#17131f';x.strokeText(s,W/2,y);x.fillStyle=col;x.fillText(s,W/2,y);x.restore()}
function loadBar(t,a,b,p,lab,y=300){const k=back(cl((t-a)/.2))*cl((b-t)/.12);if(k<=0)return;x.save();x.translate(W/2,y);x.scale(k,k);x.fillStyle='#17131f';x.beginPath();x.roundRect(-400,-105,800,210,44);x.fill();x.fillStyle='#fff';x.font='900 64px Mont';x.textAlign='left';x.textBaseline='middle';x.fillText('LOADING',-350,-42);x.textAlign='right';x.fillStyle=YL;x.fillText(lab,350,-42);x.fillStyle='#3a3350';x.beginPath();x.roundRect(-350,14,700,50,25);x.fill();x.fillStyle='#ff7a2c';x.beginPath();x.roundRect(-350,14,Math.max(50,700*p),50,25);x.fill();x.restore()}
// voltage of the column against time
function scope(t,a,b){const k=back(cl((t-a)/.22))*cl((b-t)/.12);if(k<=0)return;const w=860,h=330;x.save();x.translate(W/2,440);x.scale(k,k);x.fillStyle='#17131f';x.beginPath();x.roundRect(-w/2,-h/2,w,h,40);x.fill();x.strokeStyle='#2fa39f';x.lineWidth=6;x.stroke();const x0=-w/2+110,x1=w/2-40,y0=h/2-50,y1=-h/2+50,Y=v=>lp(y0,y1,v);x.lineWidth=3;x.strokeStyle='#36506a';for(const v of[0,.5,1]){x.setLineDash(v===.5?[16,14]:[]);x.beginPath();x.moveTo(x0,Y(v));x.lineTo(x1,Y(v));x.stroke()}x.setLineDash([]);x.fillStyle='#cfe3ff';x.font='900 44px Mont';x.textAlign='center';x.textBaseline='middle';for(const[v,s]of[[0,'0'],[.5,'½'],[1,'1']])x.fillText(s,-w/2+58,Y(v));x.strokeStyle='#7dffb0';x.lineWidth=11;x.lineJoin=x.lineCap='round';x.beginPath();const n=110,X1=x1-20;for(let i=0;i<=n;i++){const s=t-2.0*(1-i/n);const v=lev(s)+.004*Math.sin(s*60);i?x.lineTo(lp(x0,X1,i/n),Y(v)):x.moveTo(x0,Y(v))}x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(X1,Y(lev(t)),15,0,7);x.fill();x.restore()}
function ver(t,a,b,n){const k=back(cl((t-a)/.2))*cl((b-t)/.12);if(k<=0)return;x.save();x.translate(140,180);x.scale(k,k);x.rotate(-.06);x.fillStyle=YL;x.strokeStyle='#241c30';x.lineWidth=10;x.beginPath();x.roundRect(-92,-60,184,120,30);x.fill();x.stroke();x.fillStyle='#241c30';x.font='900 84px Mont';x.textAlign='center';x.textBaseline='middle';x.fillText('v'+n,0,5);x.restore()}
function hud2(t,f){
 const G=(a,b,...q)=>tagAt(t,a,b,...q),GF=(a,b,s,p,ox,oy,fo)=>tag(s,p,ox,oy,pop(t,a,b),fo),P=(a,b,z=6)=>{const p=A.at(a,b,z);return[p.x,p.y,p.z]},Q=(a,b,z=8)=>{const p=TS.localToWorld(V(a,b,z));return[p.x,p.y,p.z]};
 for(const[X,Y,Z,q,sc]of eyes){const[a,b]=proj(X,Y,Z),k=Math.abs(proj(X+q,Y,Z)[0]-a)*.8;x.save();x.translate(a,b);const bl=(f+Math.round(X*9))%50<4?.15:1,lk=Math.sin(t*(sc?9:4)+X)*k*.1,bg=sc?1.2:1;for(const s of[-1,1]){x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=k*.06;x.beginPath();x.ellipse(s*k*.36,0,k*.28*bg,k*.32*bl*bg,0,0,7);x.fill();x.stroke();x.fillStyle='#241c30';x.beginPath();x.arc(s*k*.36+lk,0,k*.13*bl,0,7);x.fill()}x.restore()}
 for(const[p,s,m,T0]of faces)if(s>.5)faceAt(p,s,m,T0,t,f);
 if(between(t,3.4,4.92)){const n=Math.min(5,1+Math.floor((t-3.45)/.22));if(n>0){x.save();x.translate(W/2+(rnd(f,1)-.5)*n*3,1130);const k=back(cl((t-3.4)/.2));x.scale(k,k);num0('$'.repeat(n),0,0,200,'#ff5a4a');x.restore()}}
 if(between(t,9.05,9.6))big('؟',540,420,back(cl((t-9.05)/.2)),300,.1*Math.sin(t*8));
 ver(t,11.3,16.0,1);ver(t,23.0,28.0,2);ver(t,37.0,41.6,3);ver(t,54.4,64.0,4);ver(t,80.7,82.0,5);
 const D=(a,b,ch,p,s=260)=>dig(ch,p,t,a,b,s,ch==='1'?YL:BL);if(PB.visible){D(12.4,13.28,'1',[190,1010]);D(13.62,14.7,'0',[190,1010]);D(25.4,28.0,'1',[250,1130]);D(73.0,76.35,'1',P(-27,2));D(76.4,77.2,'0',P(-27,2))}
 if(between(t,15.42,16.45))big('بس لحظة',540,330,back(cl((t-15.42)/.18))*cl((16.45-t)/.1),150,-.05);
 loadBar(t,19.55,21.4,.03,'1%');loadBar(t,29.3,31.05,.02+.004*Math.sin(t*20),'0.000%');
 G(11.5,13.2,'مكثّف',P(12,-6),20,330);G(23.15,23.85,'ترانزستور',P(-16,28),-40,-330);G(26.3,28.0,'ترانزستور + مكثّف',P(-16,24),30,-420);
 if(between(t,31.7,33.1))num(fmt(Math.pow(10,lp(1,10,ss(31.7,32.7,t)))),300,120);
 GF(37.95,39.7,'Wordline',[18,100,90],60,-90,'900 46px Mont');GF(40.1,41.7,'Bitline',[-29,40,90],90,190,'900 46px Mont');
 if(between(t,46.6,47.5))big('؟',330,470,back(cl((t-46.6)/.2)),260,.12*Math.sin(t*8));
 G(47.75,49.25,'سعة السلك',Q(-8,84),-130,-180);G(48.55,49.25,'سعة المكثّف',Q(20.6,48),20,250);
 scope(t,49.45,51.8);scope(t,55.75,60.35);GF(54.75,55.6,'Sense Amplifier',Q(-8,16,12),170,-300,'900 46px Mont');
 if(TS.visible){D(58.05,58.95,'1',[890,1440],220);D(59.62,60.35,'0',[890,1440],220);D(62.9,63.95,'1',Q(20,80),220)}
 if(between(t,66.68,68.4))big('بس لحظة',540,330,back(cl((t-66.68)/.18))*cl((68.4-t)/.1),150,-.05);
 if(between(t,70.95,72.4))for(let i=0;i<3;i++)big('؟',[230,540,850][i],[520,330,520][i],back(cl((t-70.95-i*.12)/.2)),[190,280,190][i],[-.2,.1*Math.sin(t*7),.2][i]);
 G(74.0,75.4,'تسريب',P(-16,24),0,-340);
 if(between(t,82.95,84.2))num('DDR5: 32 ms',455,56,'#8fd0ff');if(between(t,82.1,84.2))eq([['64',82.12,YL],['ms',82.72]],290,t,230);GF(80.75,82.0,'Refresh',[0,104,90],0,-110,'900 60px Mont');
 if(between(t,86.24,86.98))big('DRAM',540,310,back(cl((t-86.24)/.2))*cl((86.98-t)/.06),250,0,false);
 if(between(t,89.75,92.45))num(fmt(t>92?7e10:Math.pow(10,lp(0,Math.log10(7e10),ss(89.8,92.0,t)))),300,116);
 if(between(t,93.15,94.12))big('8 GB',540,330,back(cl((t-93.15)/.2))*cl((94.12-t)/.08),230,0,false);
 if(between(t,94.62,95.5))big('× 4',540,250,back(cl((t-94.62)/.2))*cl((95.5-t)/.08),220,0,false);if(between(t,95.55,96.5))big('32 GB',540,250,back(cl((t-95.55)/.2))*cl((96.5-t)/.08),230,0,false);
 if(between(t,97.0,100.1)){num((t>99.35?'14':'13')+' / 70,000,000,000',330,84)}
 if(t>100.2){const k=back(cl((t-100.2)/.28));x.save();x.translate(W/2,430);x.scale(k,k);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#17131f';x.strokeText('Code With D',0,0);x.fillStyle=YL;x.fillText('Code With D',0,0);x.restore()}
}
function num0(s,X,Y,size,col){x.font=`900 ${size}px Mont`;x.direction='ltr';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.18;x.strokeStyle='#17131f';x.strokeText(s,X,Y);x.fillStyle=col;x.fillText(s,X,Y)}
const FL=[-9];

// ---------- post
const RT=new T.WebGLRenderTarget(W,H,{count:2,samples:4,type:T.HalfFloatType,depthBuffer:true});RT.textures[1].type=T.FloatType;RT.textures[1].minFilter=RT.textures[1].magFilter=T.NearestFilter;
const mk=(w,h)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});const b1=mk(270,480),b2=mk(270,480);
const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene();qs.add(q);q.frustumCulled=false;
const VS=`out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat=(fs,un)=>new T.ShaderMaterial({...G3,vertexShader:VS,uniforms:un,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;in vec2 u;out vec4 o;${fs}`});
const bright=mat(`uniform sampler2D a;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)s+=max(texture(a,u+(vec2(i,j)-1.5)/vec2(1080.,1920.)).rgb-1.02,0.);o=vec4(min(s/16.,3.),1.);}`,{a:{value:RT.textures[0]}});
const blur=mat(`uniform sampler2D a;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-12;i<=12;i++){float k=exp(-float(i*i)/50.);s+=k*texture(a,u+d*float(i)).rgb;w+=k;}o=vec4(s/w,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
const fin=mat(`uniform sampler2D a,g,b;uniform float uT,uDusk,uRew,uF,uFl;${NOISE}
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
col=mix(col,vec3(1.,.86,.62),uFl*.96);vec2 q=u-.5;col*=1.-.55*dot(q,q);col=col/(1.+max(max(col.r,max(col.g,col.b))-1.,0.)*.6);col=pow(clamp(col,0.,1.),vec3(1./2.2));col+=(h31(vec3(gl_FragCoord.xy,uF))-.5)*.022;o=vec4(col,1.);}`,{a:{value:RT.textures[0]},g:{value:RT.textures[1]},b:{value:b1.texture},uT:U.time,uDusk:skyU.uDusk,uRew:{value:0},uF:{value:0},uFl:{value:0}});
const pass=(m,t)=>{q.material=m;r.setRenderTarget(t);r.render(qs,oc)};
const O=document.getElementById('out'),x=O.getContext('2d');
const proj=(X,Y,Z)=>{const v=V(X,Y,Z).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H]};
function tag(txt,p,ox,oy,a,font='46px Bukra'){if(a<=0)return;const[px,py]=proj(...p);x.save();x.globalAlpha=cl(a*1.4);x.font=font;x.direction='rtl';const hw=x.measureText(txt).width/2+60,X=cl(px+ox,hw,W-hw);let Y=py+oy;if(Y>1245&&Y<1510)Y=Y>1378?1530:1225;Y=cl(Y,190,1720);x.strokeStyle='#241c30';x.lineWidth=5;x.beginPath();x.moveTo(px,py);x.lineTo(X,Y);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(px,py,8,0,7);x.fill();x.stroke();x.translate(X,Y);const k=a<1?.6+.55*Math.sin(a*1.9):1;x.scale(k,k);x.font=font;x.direction='rtl';const w=x.measureText(txt).width+58;x.fillStyle='#ffd53e';x.beginPath();x.roundRect(-w/2,-43,w,82,16);x.fill();x.lineWidth=6;x.stroke();x.fillStyle='#241c30';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,-1);x.restore()}
const pop=(t,a,b)=>t<a||t>b?0:Math.min(cl((t-a)/.14),cl((b-t)/.1));
window.DUR=102.1;
window.frame=function(f){const T9=f/FPS,a2=T9>=T2;let t=a2?99:OT(T9);if(a2){drops.visible=false;state2(T9)}else{hideAct2();setState(t)}const rew=t>A0&&t<A1?Math.min(cl((t-A0)/.08),cl((A1-t)/.08)):0;fin.uniforms.uRew.value=rew;fin.uniforms.uF.value=f;{let v=0;for(const a of FL)v=Math.max(v,T9<a?ss(a-.13,a,T9):1-ss(a,a+.2,T9));fin.uniforms.uFl.value=v}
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
 if(T9<100.2){x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()}
};
window.ready=true;
