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
// ================= A NETWORK FROM ONE CABLE, IN THE BOARD CITY =================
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

const memeT=cv(768,900,(x,w,h)=>{x.fillStyle='#ffcf3a';x.fillRect(0,0,w,h);x.fillStyle='#ffb52b';for(let i=0;i<14;i++){x.beginPath();x.moveTo(w/2,430);x.arc(w/2,430,900,i/14*6.283,(i+.5)/14*6.283);x.fill()}
 x.lineWidth=14;x.strokeStyle='#241c30';x.lineJoin='round';x.fillStyle='#8d93b8';for(const s of[-1,1]){x.beginPath();x.moveTo(w/2+s*250,330);x.lineTo(w/2+s*235,110);x.lineTo(w/2+s*70,220);x.closePath();x.fill();x.stroke();x.fillStyle='#f3a6b5';x.beginPath();x.moveTo(w/2+s*215,270);x.lineTo(w/2+s*208,170);x.lineTo(w/2+s*125,225);x.closePath();x.fill();x.fillStyle='#8d93b8'}
 x.beginPath();x.ellipse(w/2,430,270,235,0,0,7);x.fill();x.stroke();x.fillStyle='#fff3dc';x.beginPath();x.ellipse(w/2,545,140,96,0,0,7);x.fill();x.fillStyle='#e76f7f';x.beginPath();x.moveTo(w/2-28,495);x.lineTo(w/2+28,495);x.lineTo(w/2,526);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(w/2,526);x.quadraticCurveTo(w/2+10,586,w/2+92,560);x.stroke();
 x.lineWidth=8;for(const s of[-1,1])for(const q of[-18,14,44]){x.beginPath();x.moveTo(w/2+s*165,540+q*.5);x.lineTo(w/2+s*330,528+q*1.5);x.stroke()}
 x.fillStyle='#17131f';x.beginPath();x.roundRect(w/2-236,330,212,118,[20,20,64,64]);x.roundRect(w/2+24,330,212,118,[20,20,64,64]);x.rect(w/2-40,338,80,24);x.fill();x.fillStyle='#7fd6ff';for(const s of[-190,70]){x.beginPath();x.moveTo(w/2+s,350);x.lineTo(w/2+s+46,350);x.lineTo(w/2+s+14,410);x.lineTo(w/2+s-10,392);x.fill()}
 x.fillStyle='#fff';x.fillRect(0,720,w,180);x.fillStyle='#241c30';x.font='128px Bukra';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText('شغّال عندي!',w/2,806)});
const memeM=M('#ffffff',{amt:.12,map:memeT});
function lab(txt,w,h,bg='#ffd53e',fg='#241c30',font='900 100px Mont',res=512){const H1=Math.round(res*h/w);const o=new T.Mesh(new T.PlaneGeometry(w,h),M('#ffffff',{amt:.1,map:cv(res,H1,(x,a,b)=>{x.fillStyle=bg;x.fillRect(0,0,a,b);x.strokeStyle='#241c30';x.lineWidth=res*.02;x.strokeRect(0,0,a,b);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.direction=/[\u0600-\u06ff]/.test(txt)?'rtl':'ltr';let s=parseInt(font.match(/(\d+)px/)[1]);x.font=font;const k=Math.min(1,a*.9/x.measureText(txt).width,b*.95/s);x.font=font.replace(/\d+px/,Math.floor(s*k)+'px');x.fillText(txt,a/2,b*.53)})}));return o}

const mg=(c,a=.6)=>M(c,{s:.06,amt:a}),PAS=['#f58fa8','#7fd6cf'].map(c=>mg(c,.45)),LEAF=[mg('#2fa36b',.5),mg('#237f57',.5)];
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
const SCM={off:sT((x,w,h)=>{x.strokeStyle='#3c4d7a';x.lineWidth=14;x.beginPath();for(let i=0;i<=40;i++)x.lineTo(40+i*10.8,h/2+Math.sin(i*.55)*34);x.stroke()}),meme:sT((x,w,h)=>x.drawImage(memeT.userData.c,0,0,w,h)),one:bigT('1','#ffd34d','900 460px Mont'),zero:bigT('0','#8fd0ff','900 460px Mont'),old:sT((x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(30,170,w-60,250,50);x.fill();x.beginPath();x.moveTo(110,400);x.lineTo(90,500);x.lineTo(210,410);x.fill();x.fillStyle='#241c30';x.direction='rtl';x.font='122px Bukra';x.fillText('قديمة',w/2,298)}),dots:sT((x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(90,210,w-180,180,80);x.fill();x.fillStyle='#8b93b0';for(const k of[-1,0,1]){x.beginPath();x.arc(w/2+k*82,300,26,0,7);x.fill()}})};
function machine(p,col,name,s=1){const g=grp(p);g.scale.setScalar(s);rb(25,3,21,.6,C.dark,g,0,1.5,0);const hz=rb(25.2,1.6,21.2,0,hzM,g,0,3.3,0);rb(19,37,15,1.2,C.steel2,g,0,22,0);for(const q of[-1,1]){rb(3.4,40,17,1,col,g,q*9.8,23,0);for(let k=0;k<7;k++)rb(1.3,3.4,13,.3,C.dark,g,q*12,9+k*4.7,0);for(let k=0;k<4;k++){const b=cyl(.7,.7,.6,C.steel,g,q*9.8,8+k*10,8.7,6);b.rotation.x=1.571}}rb(23,3.4,18,1,col,g,0,44,0);for(let k=0;k<3;k++)cyl(1.7,1.9,5+k*2.2,C.steel,g,-6+k*4.6,47+k,-4,18);rb(5,5,6,.6,C.org2,g,6.8,48,2);cyl(.35,.35,13,C.blk,g,8.6,56,-3,8);
 rb(16.8,19.4,1.6,.8,C.blk,g,0,30.6,7.7);const sc=me(new T.PlaneGeometry(14.6,17.1),SCM.off,g,0,30.6,8.62);sc.castShadow=false;rb(14,9.4,3.4,.8,C.dark,g,0,11,7.6);rb(9.6,6.4,.6,.2,C.blk,g,0,11,9.3);for(let k=0;k<8;k++)rb(.55,2.6,.4,0,C.gold,g,-3.7+k*1.06,12.4,9.6);const lm=M('#8d93a8',{em:'#ffb52e',ei:0,amt:.2}),lam=me(new T.SphereGeometry(2,20,14),lm,g,-8,47.6,5);if(name){const l=lab(name,13,3.7,'#f6c22f','#241c30','104px Bukra');l.position.set(0,18.2,8.9);g.add(l)}return{g,sc,lm,set(k,on){sc.material=SCM[k];lm.emissiveIntensity=on?1.5:0}}}
// ---------- crane hook, the big picture, the stop sign
const HK=grp();{rb(6,8,5,.8,C.yel,HK,0,16,0);rb(6.4,1.6,5.4,.2,C.blk,HK,0,16,0);for(const q of[-1,1]){cyl(.35,.35,400,C.blk,HK,q*1.5,220,0,8);const a=cyl(.35,.35,16.5,C.blk,HK,q*4.6,6.4,0,8);a.rotation.z=q*.72}const h=me(new T.TorusGeometry(1.8,.6,10,20,4.4),C.steel,HK,0,11,0)}
const hookAt=(on,x,y,z,rz=0)=>{HK.visible=on;HK.position.set(x,y,z);HK.rotation.z=rz};
const MS=grp();{rb(26,30,2.6,.7,C.org2,MS,0,15,0);rb(24,27.8,3,.4,C.white,MS,0,15,0);const o=me(new T.PlaneGeometry(22,25.8),memeM,MS,0,15,1.62);o.castShadow=false;for(const a of[-1,1])for(const b of[0,1]){const q=cyl(1,1,3.8,C.steel,MS,a*11.8,b?28.6:1.4,0,6);q.rotation.x=1.571}for(const a of[-1,1])rb(3,2,12,.5,C.dark,MS,a*9,1,0);for(const a of[-1,1])cyl(.8,.8,2,C.steel,MS,a*10,31,0,12)}
const LBq=lab('TO : ?',22,6.8,'#fff6e2','#c8321f','900 110px Mont'),LBa=lab('TO : 192.168.1.7',22,6.8,'#fff6e2','#1c7f5c','900 110px Mont');for(const l of[LBq,LBa]){l.position.set(0,4.7,3);MS.add(l)}
const STP=grp();{cyl(.7,.7,26,C.steel,STP,0,13,0,14);const o=cyl(8.4,8.4,1.4,C.red,STP,0,30,.6,8);o.rotation.set(1.571,.3927,0);const r=cyl(7.6,7.6,1.5,C.white,STP,0,30,.7,8);r.rotation.set(1.571,.3927,0);const r2=cyl(7.1,7.1,1.6,C.red,STP,0,30,.75,8);r2.rotation.set(1.571,.3927,0);const l=lab('لحظة',11,5,'#d63f2f','#ffffff','150px Bukra');l.material=M('#ffffff',{amt:0,map:cv(512,232,(x,w,h)=>{x.fillStyle='#d63f2f';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.direction='rtl';x.font='150px Bukra';x.textAlign='center';x.textBaseline='middle';x.fillText('لحظة',w/2,h/2)})});l.position.set(0,30,1.7);STP.add(l);rb(8,1.4,8,.4,C.dark,STP,0,.7,0)}
// the dial shows traffic here
city.gauge.traverse(o=>{if(o.geometry&&o.geometry.type==='CircleGeometry'){const m=o.material.map,q=m.userData.x;q.fillStyle='#fbf0cf';q.fillRect(-95,92,190,95);q.fillStyle='#2b2438';q.direction='rtl';q.font='84px Bukra';q.textAlign='center';q.fillText('زحمة',0,168);m.needsUpdate=true}});
const ME=machine(X2,C.org,'إنت'),FR=machine(X2,C.teal,'صاحبك');
const W0=lw(X2,[[-24,11,58],[-24,10,65],[-20,2.4,72],[-4,2.2,70],[10,2.2,58],[17,3,41],[19,7.6,29],[18.5,13,21],[18,17.6,14],[18,18,6]],1.9);
const PLG=grp();{rb(8.6,5.8,11,.8,M('#cfe3ea',{amt:.4}),PLG,0,0,2);for(let k=0;k<8;k++)rb(.55,.5,6,0,C.gold,PLG,-3.7+k*1.06,2.8,4.6);rb(4,1.2,8,.3,C.org,PLG,0,3.6,-1);cyl(2.9,2.3,5,C.blk,PLG,0,0,-5.4,20).rotation.x=1.571}
const BUL=me(new T.SphereGeometry(4.6,28,20),hotM,X2);
// ---------- a hundred machines and a cable for every pair
const TP=[];for(let i=0;TP.length<100&&i<20000;i++){const x=(rnd(i,41)-.5)*186,z=-92+rnd(i,42)*188;if(TP.every(q=>Math.hypot(q[0]-x,q[1]-z)>13.2))TP.push([x,z,13+rnd(i,43)*25])}
const TW9=grp(),im9=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;TW9.add(o);return o};const tB=im9(mergeGeometries([bxg(8,1,8,0,.5,0)]),M('#ffffff',{s:.3,amt:.8}),100),tC=im9(mergeGeometries([bxg(9.4,1.6,9.4,0,0,0),bxg(3,3,3,-2,2,-2),bxg(.5,7,.5,3,4,-3),bxg(9.6,2,9.6,0,-6,0)]),C.dark,100),tS=im9(new T.BoxGeometry(5.8,5,.6),M('#7fe0ff',{em:'#4cc8ff',ei:.9,power:1,amt:0}),100);TP.forEach((p,i)=>tB.setColorAt(i,new T.Color(['#f0762a','#2b9c9a','#c9c6cc','#2f78c9','#d63f2f'][i%5])));
const CHN=4950,SG=5,chM=new T.InstancedMesh(new T.BoxGeometry(1,.34,.34),M('#ffffff',{amt:0}),CHN*SG);chM.frustumCulled=false;chM.castShadow=true;TW9.add(chM);{const L=[];for(let a=0;a<100;a++)for(let b=a+1;b<100;b++)L.push([a,b,rnd(a*7+b,b*3+a)]);L.sort((p,q)=>p[2]-q[2]);const cc=['#e8843a','#2fae9b','#b0673c','#3b4d86','#f6c22f','#d8402f'].map(c=>new T.Color(c)),up=V(1,0,0),d=V(0,0,0);L.forEach(([a,b],i)=>{const A=V(TP[a][0],TP[a][2]+2,TP[a][1]),B=V(TP[b][0],TP[b][2]+2,TP[b][1]),H=A.distanceTo(B)*(.10+.12*rnd(i,5))+5*rnd(i,6);const pt=u=>{const q=A.clone().lerp(B,u);q.y+=Math.sin(Math.PI*u)*H;return q};for(let k=0;k<SG;k++){const p=pt(k/SG),q=pt((k+1)/SG);d.copy(q).sub(p);dm.position.copy(p).addScaledVector(d,.5);dm.scale.set(d.length()*1.01,1,1);dm.quaternion.setFromUnitVectors(up,d.clone().normalize());dm.updateMatrix();chM.setMatrixAt(i*SG+k,dm.matrix);chM.setColorAt(i*SG+k,cc[i%6])}});dm.rotation.set(0,0,0)}
// ---------- the switch station
const SWB=grp(),swL=[];{rb(46,3,32,.8,C.dark,SWB,0,1.5,0);rb(46.2,1.5,32.2,0,hzM,SWB,0,3.4,0);rb(42,16,27,1.4,C.navy,SWB,0,12,0);rb(39,11.6,1.6,.6,C.steel2,SWB,0,11,13.6);for(let i=0;i<16;i++){const x=-16.6+(i%8)*4.75,y=i<8?13.6:7.8;rb(3.8,3.4,.8,.3,C.blk,SWB,x,y,14.5);rb(2.6,.8,.4,0,C.gold,SWB,x,y+.9,15);swL.push(rb(1.2,.8,.6,0,i%2?lamG:hotM,SWB,x,y+2.4,14.7))}for(const q of[-1,1]){rb(3,17,28.5,.8,C.teal,SWB,q*21,12,0);const b=cyl(1.8,2,3.4,lamR,SWB,q*17,23.4,8,20)}for(let k=0;k<8;k++)rb(34,3,1.3,.3,C.steel,SWB,0,21,-10+k*2.4);const l=lab('SWITCH',18,4.6,'#f6c22f');l.position.set(0,20.6,14.6);SWB.add(l);rb(18.8,5.4,1,.4,C.dark,SWB,0,20.6,14)}
const SP=[[-27,0,51,.2],[27,0,51,-.2],[-52,7.4,17,.4],[-52,7.4,-27,.5],[50,32,12,-.4],[50,32,-32,-.5],[-17,19,-66,.1],[17,19,-66,-.1]],SCc=[C.org,C.blue,C.red,C.gold,C.teal,C.red,C.blue,C.org2],MC=SP.map(([x,y,z,r],i)=>{const m=machine(X2,SCc[i],i===0?'إنت':i===4?'صاحبك':null,.62);m.g.position.set(x,y,z);m.g.rotation.y=r;const a=V(0,11,10).multiplyScalar(.62).applyAxisAngle(V(0,1,0),r).add(V(x,y,z)),e=V(cl(x*.4,-16,16),18,z>0?16:z<-50?-13:cl(z*.4,-10,12)),md=a.clone().lerp(e,.5);md.y=Math.min(a.y,e.y)*.5+(y>10?6:-2);md.y=Math.max(md.y,x<-40||y>10?12:3);const w=lw(X2,[a.toArray(),[lp(a.x,md.x,.35),lp(a.y,md.y,.7),lp(a.z,md.z,.35)+(z>40?4:0)],md.toArray(),e.toArray()],1.15);const l=lab('192.168.1.'+(i+3),19,5);const lg=grp();rb(20,6,1.2,.5,C.dark,lg);l.position.z=.7;lg.add(l);for(const q of[-1,1])rb(1,5,1,.2,C.steel,lg,q*7,-4.6,0);return{m,w,l:lg,x,y,z,r,a,e}});
// ---------- the highway: one wire, one at a time
const HW=grp(),HY=14.3;rb(22,2.4,200,.6,C.steel2,HW,0,13,136);for(const q of[-1,1]){rb(1.6,3.6,200,.4,C.org,HW,q*11,15,136);rb(1.8,1,200,0,C.dark,HW,q*11,17,136);for(let k=0;k<7;k++){rb(3,13,3,.4,C.steel,HW,q*8,6,50+k*29);rb(1.2,6,1.2,.2,C.steel2,HW,q*11,19.6,52+k*29);me(new T.SphereGeometry(1.1,14,10),hotM,HW,q*11,23,52+k*29)}}const stp=[...Array(24)].map(()=>rb(15,.3,2,0,C.gold,HW,0,HY,0));
{for(const q of[-1,1]){rb(5,30,8,.8,C.org,HW,q*14.5,29,40);rb(5.2,5,8.2,0,hzM,HW,q*14.5,17,40);rb(5.2,5,8.2,0,hzM,HW,q*14.5,36,40)}rb(38,9,9,1.2,C.teal,HW,0,45,40);const l=lab('SWITCH',19,5,'#f6c22f');l.position.set(-6,45,44.7);HW.add(l);for(const[m,x]of[[lamR,8],[lamG,14]]){const o=cyl(2.4,2.4,1.6,m,HW,x,45,44.8,28);o.rotation.x=1.571}rb(24,27,1,0,C.blk,HW,0,27.5,36)}
const reelT=cv(512,512,(x,w)=>{x.fillStyle='#241c30';x.fillRect(0,0,w,w);const c=w/2;x.fillStyle='#c9c6cc';x.beginPath();x.arc(c,c,250,0,7);x.fill();x.fillStyle='#3a2f4a';for(let i=0;i<5;i++){const a=i/5*6.283;x.beginPath();x.arc(c+Math.cos(a)*140,c+Math.sin(a)*140,66,0,7);x.fill()}x.fillStyle='#e2503f';x.beginPath();x.arc(c,c,52,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(c,c,18,0,7);x.fill();x.lineWidth=12;x.strokeStyle='#8f90a3';x.beginPath();x.arc(c,c,240,0,7);x.stroke()});
const FC=grp(HW),reels=[0,1,2].map(i=>{const g=grp(FC);g.position.z=i*31;rb(19,4,28,.8,i?C.dark:C.navy,g,0,2.6,0);for(const a of[-1,1])for(const b of[-1,0,1]){const w=cyl(2,2,1.4,C.blk,g,a*8.6,1.4,b*9,18);w.rotation.z=1.571}for(const q of[-1,1])for(const b of[-1,1]){const s=rb(1.6,15,2,.3,C.yel,g,q*6.4,9,b*8);s.rotation.x=b*.5}const r=grp(g);r.position.y=18;const m=M('#ffffff',{map:reelT,s:.12,amt:.6}),e=M('#5a3b2c',{s:.8,amt:1.2});const o=new T.Mesh(new T.CylinderGeometry(13,13,9,56),[e,m,m]);o.rotation.z=1.571;o.castShadow=o.receiveShadow=true;r.add(o);for(const q of[-1,1]){const t9=me(new T.TorusGeometry(13,.8,10,56),C.steel,r,q*4.6,0,0);t9.rotation.y=1.571}return r});{const l=lab('فيلم',15,7,'#e2503f','#fff','170px Bukra');l.position.set(0,8.6,-14.8);l.rotation.y=Math.PI;FC.add(l)}const FLg=grp(FC);{const l=lab('فيلم',22,9,'#e2503f','#fff','190px Bukra');l.position.set(9.9,33,31);l.rotation.y=1.571;l.position.set(12,7,15);FLg.add(l)}
// ---------- crates
const ipT=ip=>cv(384,256,(x,w,h)=>{x.fillStyle='#fff6e2';x.fillRect(0,0,w,h);x.fillStyle='#241c30';x.textAlign='center';x.font='900 64px Mont';x.fillText(ip,w/2,86,350);for(let i=0;i<26;i++)x.fillRect(34+i*12.4,126,3+rnd(i,3)*7,92)}),IPA=ipT('192.168.1.7'),IPB=ipT('203.0.113.7');
const PK=170,pkB=new T.InstancedMesh(new T.BoxGeometry(8,8,8),M('#ffffff',{amt:.9,s:.28}),PK),pkS=new T.InstancedMesh(mergeGeometries([[4,0],[-4,0]].flatMap(([a])=>[bxg(8.6,1.1,1.1,0,a,4),bxg(8.6,1.1,1.1,0,a,-4),bxg(1.1,1.1,8.6,4,a,0),bxg(1.1,1.1,8.6,-4,a,0)]).concat([-4,4].flatMap(a=>[bxg(1.1,8.6,1.1,a,0,4),bxg(1.1,8.6,1.1,a,0,-4)]))),C.dark,PK),pkH=new T.InstancedMesh(mergeGeometries([bxg(6,4,.5,0,.4,4.05)]),M('#ffffff',{amt:0,map:IPA}),PK),pcol=['#f08a3a','#3f7fd0','#2fae9b','#d8503f','#c9a06a'].map(c=>new T.Color(c));for(const o of[pkB,pkS,pkH]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o)}for(let i=0;i<PK;i++)pkB.setColorAt(i,pcol[i%5]);let pn=0;
function pkt(x,y,z,s,ry=0,col=0,rz=0,rx=0){if(pn>=PK||s<.02)return;dm.position.set(x,y,z);dm.scale.setScalar(s);dm.rotation.set(rx,ry,rz);dm.updateMatrix();pkB.setMatrixAt(pn,dm.matrix);pkS.setMatrixAt(pn,dm.matrix);pkH.setMatrixAt(pn,dm.matrix);pkB.setColorAt(pn,pcol[col]);pn++}
// ---------- the blade, and the frame that puts it back together
const CT=grp();CT.position.set(0,7,2);for(const q of[-1,1]){rb(6,80,8,.8,C.org,CT,q*32,42,0);rb(2,78,2,0,C.steel,CT,q*28.4,41,0);for(let k=0;k<5;k++)rb(6.3,3.4,8.3,0,hzM,CT,q*32,12+k*16,0);rb(12,4,20,.8,C.dark,CT,q*32,2,0)}rb(76,7,11,1,C.dark,CT,0,84,0);rb(60,3.4,15,.8,C.steel2,CT,0,1.7,0);
const PX=6,PY=7,PS=7.5,HOLE=20,OYt=31.5,pcs=[];for(let i=0;i<PX*PY;i++){const c=i%PX,r=Math.floor(i/PX),g=grp(CT),w=PS,h=PS*PX*900/768/PY;rb(w-.14,h-.14,4.4,.35,C.steel2,g,0,0,-.6);const G9=new T.PlaneGeometry(w-.35,h-.35),uv=G9.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,(c+uv.getX(k))/PX,1-(r+1-uv.getY(k))/PY);const o=me(G9,memeM,g,0,0,1.64);o.castShadow=false;const l=grp(g);l.position.set(0,-h/2+1.7,2.1);rb(6.2,2.9,.7,.3,C.dark,l);const n=lab('#'+(i+1),5.6,2.4,'#ffd53e','#241c30','900 60px Mont',128);n.position.z=.4;l.add(n);const l2=grp(g);l2.position.set(0,h/2-1.6,2.1);const n2=lab('192.168.1.7',6.8,1.8,'#fff6e2','#1c5f8a','900 40px Mont',192);l2.add(n2);pcs.push({g,l,l2,x:(c-(PX-1)/2)*w,y:((PY-1)/2-r)*h,h})}
const BLD=grp(CT);rb(56,13,1.8,.2,C.steel,BLD,0,7.5,0);{const e=me(new T.ConeGeometry(1.3,3,4),C.white,BLD,0,0,0);e.scale.set(30,1,.6);e.rotation.set(Math.PI,0,0);e.position.y=.2}rb(58,5,4,.4,hzM,BLD,0,15,0);for(const q of[-1,1])cyl(.5,.5,120,C.blk,BLD,q*20,77,0,8);const HF=grp(CT);{const m=M('#ff4a3a',{em:'#ff2a1a',ei:1.2,amt:0});for(const[w,h,x,y]of[[8.4,1,0,4.6],[8.4,1,0,-4.6],[1,9.6,3.8,0],[1,9.6,-3.8,0]])rb(w,h,1,.2,m,HF,x,y,0)}
// ---------- the second city and the towers between
const CB2=city.G.clone(true);CB2.position.set(0,-.35,-700);X2.add(CB2);
const RP=[[0,-290],[-64,-335],[56,-340],[-6,-388],[-60,-440],[58,-436]];function tower(x,z,col){const g=grp();g.position.set(x,-14,z);for(const a of[-1,1])for(const b of[-1,1])rb(2.6,36,2.6,.4,C.steel2,g,a*9,18,b*9);for(let k=0;k<3;k++)for(const q of[-1,1]){rb(18,1.4,1.4,0,C.steel,g,0,6+k*11,q*9);rb(1.4,1.4,18,0,C.steel,g,q*9,6+k*11,0);const d=rb(1,20,1,0,C.steel,g,0,11+k*11,q*9);d.rotation.z=(k%2?1:-1)*1.0}rb(28,3,28,.8,C.dark,g,0,36.5,0);rb(28.3,1.4,28.3,0,hzM,g,0,38,0);
 const bo=grp(g);bo.position.set(-7,38.6,-7);rb(11,11,11,.8,C.cream,bo,0,5.5,0);rb(8,5,.6,.3,M('#ffe28a',{em:'#ffb93b',ei:.7,power:1,amt:0}),bo,0,6.4,5.6);rb(.6,5,8,.3,M('#ffe28a',{em:'#ffb93b',ei:.7,power:1,amt:0}),bo,5.6,6.4,0);rb(13.4,2.4,13.4,.6,col,bo,0,12,0);cyl(.4,.4,12,C.blk,bo,-3,19,-3,8);me(new T.SphereGeometry(1.5,16,12),lamR,bo,-3,25,-3);const l=lab('ROUTER',11.4,3,'#241c30','#ffd53e');l.position.set(0,12.1,6.9);bo.add(l);
 const tb=grp(g);tb.position.set(5,38.6,3);cyl(6,7,3.4,C.steel2,tb,0,1.7,0,32);const ar=grp(tb);ar.position.y=6;for(const q of[-1,1])rb(1.4,7,4,.3,col,tb,q*3.4,5,0);rb(2.6,2.6,27,.4,C.yel,ar,0,0,2);rb(8,6,5,.6,C.dark,ar,0,0,-12);rb(10,1.4,10,.4,C.steel,ar,0,1.6,13);return{g,tb,ar,x,z}}
const RTR=RP.map(([x,z],i)=>tower(x,z,[C.red,C.teal,C.blue,C.org,C.gold,C.red][i])),RY=24.6,ED=[[-1,0,0,3,-236],[0,1],[0,2],[1,3],[2,3],[1,4],[3,4],[3,5],[2,5],[4,-2],[5,-2]].map(([a,b])=>{const P=i=>i===-1?[0,5,-236]:i===-2?[0,5,-504]:[RP[i][0],20,RP[i][1]],A=P(a),B=P(b);return{a,b,w:lw(X2,[A,[lp(A[0],B[0],.5),-10,lp(A[2],B[2],.5)],B],1.25)}});
const DW=lw(X2,[[0,5,-236],[4,-8,-256],[-10,-11,-330],[12,-11,-410],[-4,-8,-484],[0,5,-504]],2.6);
// ---------- the sea around the boards
const seaM=M('#3795c0',{s:.012,amt:.5,frag:`{float a=abs(vn(vec3(vWP.xz*.05+vec2(uTime*.25,0.),uTime*.25))-.5);float b=abs(vn(vec3(vWP.xz*.13-vec2(0.,uTime*.5),uTime*.4+7.))-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.86,.90),.8*step(a,.014)+.55*step(b,.012));diffuseColor.rgb*=mix(.86,1.1,smoothstep(.45,.5,vn(vec3(vWP.xz*.02,uTime*.1))));}`});const SEAp=me(new T.PlaneGeometry(9000,9000),seaM,X2,0,-9,-1500);SEAp.rotation.x=-1.571;SEAp.castShadow=false;
const SHP=grp();{const s=new T.Shape();s.moveTo(-13,-34);s.lineTo(13,-34);s.lineTo(14,14);s.quadraticCurveTo(10,34,0,44);s.quadraticCurveTo(-10,34,-14,14);const h=me(new T.ExtrudeGeometry(s,{depth:9,bevelEnabled:true,bevelSize:.6,bevelThickness:.6,bevelSegments:1,curveSegments:14}),C.navy,SHP,0,8,0);h.rotation.x=1.571;h.scale.y=-1;h.scale.z=1;const d=me(new T.ExtrudeGeometry(s,{depth:3,bevelEnabled:false}),C.red,SHP,0,-1,0);d.rotation.x=1.571;d.scale.y=-1;rb(26,1.6,46,.3,C.cop,SHP,0,8.8,8);rb(18,14,12,1,C.cream,SHP,0,15,26);rb(19,2,13,.5,C.org,SHP,0,23,26);cyl(3,3.4,10,C.org,SHP,0,28,28,24);cyl(3.2,3.2,2.4,C.blk,SHP,0,32,28,24);rb(14,3,.6,.2,C.navy,SHP,0,18,19.8)}
const FRs=machine(X2,C.teal,'صاحبك',.8);const SAT=grp();rb(9,12,9,1,C.gold,SAT);for(const q of[-1,1]){rb(5,1.4,1.4,.2,C.steel,SAT,q*7,0,0);rb(22,10,1,.3,C.blue,SAT,q*20,0,0);for(const k of[-2,-1,0,1,2])rb(.6,10.2,1.3,0,C.white,SAT,q*20+k*4.4,0,0);rb(22,.6,1.3,0,C.white,SAT,q*20,0,0)}{const d=me(new T.SphereGeometry(6.5,30,12,0,7,0,1.1),C.white,SAT,0,-7,3);d.rotation.x=2.6;cyl(.3,.3,7,C.steel,SAT,0,-10,5,8)}
function sign(w,h,H,x,y,z){const g=grp();g.position.set(x,y,z);rb(w+2,h+2,1.4,.8,C.white,g,0,H,0);const l=lab('أمريكا',w,h,'#1c7f5c','#fff','190px Bukra',1024);l.position.set(0,H,.8);g.add(l);for(const q of[-1,1])rb(2,H,2,.3,C.steel2,g,q*w*.36,H/2,-1.4);return g}
const AM1=sign(74,26,42,0,0,-505),AM2=sign(34,12,46,-27,0,-12);
const OC=grp(),bkT=cv(16,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6fd3e8');g.addColorStop(.45,'#2f8fc4');g.addColorStop(1,'#1a3f7c');x.fillStyle=g;x.fillRect(0,0,w,h)}),bkM=M('#000000',{amt:0});bkM.emissive=new T.Color('#ffffff');bkM.emissiveMap=bkT;bkM.emissiveIntensity=.8;const BK=me(new T.PlaneGeometry(1500,1100),bkM,X2,0,0,-330);BK.castShadow=BK.receiveShadow=false;
const sbd=mg('#5f8fa8',.8);rb(1400,2,1000,0,sbd,OC,0,-1,-200);for(let i=0;i<14;i++){const o=me(new T.SphereGeometry(6+rnd(i,1)*12,16,10),i%2?mg('#4a6f92'):mg('#577fa0'),OC,(i%2?1:-1)*(26+rnd(i,2)*70),0,60-i*22);o.scale.y=.6}const WD=[];for(let i=0;i<22;i++){const g=grp(OC);g.position.set((i%2?1:-1)*(12+rnd(i,3)*44),0,52-i*11);for(let k=0;k<3;k++){const o=me(new T.ConeGeometry(1.1,12+rnd(i,k)*12,8),LEAF[k%2],g,k*2.6-2.6,7,rnd(k,i)*3);o.scale.z=.4}WD.push(g)}for(let i=0;i<8;i++){const g=grp(OC);g.position.set((i%2?-1:1)*(15+rnd(i,6)*24),0,40-i*20);for(let k=0;k<5;k++){const c=cyl(.7,1,8+rnd(i,k)*5,i%3?C.red:C.org,g,(k-2)*1.5,4,rnd(k,i+4)*2,8);c.rotation.z=-(k-2)*.28}}
const CB=me(new T.TubeGeometry(new T.CatmullRomCurve3([V(8,2.6,90),V(-4,2.6,40),V(4,2.8,-10),V(-6,2.6,-80),V(6,2.6,-170),V(0,2.6,-300)]),160,2.7,18),C.blk,OC);const FS=[...Array(12)].map((_,i)=>{const g=grp(OC),m=[C.org,C.yel,PAS[0],C.red][i%4];const b=me(new T.SphereGeometry(3,22,16),m,g);b.scale.set(1.5,1,.55);const tl=me(new T.ConeGeometry(2.4,3.6,4),m,g,-5.6,0,0);tl.rotation.z=-1.571;tl.scale.z=.35;return g});const BB=new T.InstancedMesh(new T.SphereGeometry(1,14,10),M('#d6f6ff',{em:'#c8f2ff',ei:.5,amt:0}),60);BB.frustumCulled=false;X2.add(BB);
const CX=grp();CX.position.set(-7,22,0);CX.rotation.z=-.62;const ax=(a,h,m,y,n=48)=>cyl(a,a,h,m,CX,0,y,0,n);ax(13,40,C.blk,-20);for(let i=0;i<22;i++){const a=i/22*6.283,c=cyl(1.35,1.35,52,C.steel,CX,Math.cos(a)*10.4,-15,Math.sin(a)*10.4,12)}ax(8.4,58,C.cop,-11);ax(6,64,C.cream,-7);const gls=M('#bff3ff',{em:'#7fe9ff',ei:.7,amt:0}),fib=[];for(let i=0;i<7;i++){const a=i/6*6.283,r=i<6?2.9:0,o=cyl(.55,.55,24,gls,CX,Math.cos(a)*r,34,Math.sin(a)*r,14);fib.push(o)}
const HX=grp();const hrM=mg('#5b3a26',.9);{const o=cyl(8,8,150,hrM,HX,-14,30,0,40);for(let i=0;i<16;i++){const r=cyl(8.7,8.1,3.4,mg('#6d4730',.9),HX,-14,-36+i*8.6,0,40);r.rotation.z=.10*Math.sin(i*2.1)}}const shM=mg('#a9dcec',.15);shM.side=T.DoubleSide;me(new T.CylinderGeometry(12.5,12.5,150,48,1,true,1.571,3.1416),shM,HX,15,30,0);const coM=M('#fff3b8',{em:'#ffd23c',ei:1.4,amt:0});cyl(1.0,1.0,150,coM,HX,15,30,0,20);
const FB=grp(),fbM=M('#7cc9e6',{s:.05,amt:.15,em:'#2f8fd0',ei:.25});fbM.side=T.BackSide;me(new T.CylinderGeometry(22,22,700,40,1,true),fbM,FB,0,0,-250).rotation.x=1.571;const RI=[...Array(16)].map(()=>me(new T.TorusGeometry(21.4,.7,10,48),gls,FB)),ST9=new T.InstancedMesh(new T.BoxGeometry(.35,.35,1),M('#fff3b8',{em:'#ffe27a',ei:1.4,amt:0}),90);ST9.frustumCulled=false;FB.add(ST9);

// ---------- many cities
const FIN=grp(),FP=[[-52,60],[56,-90],[-56,-250],[58,-410],[-60,-580],[50,-760]];FP.forEach(([x,z],i)=>{const g=city.G.clone(true);g.scale.setScalar(.42);g.position.set(x,-.3*i,z);FIN.add(g)});const FE=[[0,1],[1,2],[2,3],[3,4],[4,5],[0,2],[1,3],[2,4],[3,5]].map(([a,b],i)=>{const A=FP[a],B=FP[b],o=i%2?1:-1;return lw(FIN,[[A[0]+o*16,6,A[1]-20],[lp(A[0],B[0],.25)+o*8,24,lp(A[1],B[1],.3)],[lp(A[0],B[0],.75)+o*8,24,lp(A[1],B[1],.7)],[B[0]+o*16,6,B[1]+20]],1.5)});
// fan
const fan=grp();const V9=0;{const sh=new T.Shape();const a=26,q=4;sh.moveTo(-a+q,-a);sh.lineTo(a-q,-a);sh.quadraticCurveTo(a,-a,a,-a+q);sh.lineTo(a,a-q);sh.quadraticCurveTo(a,a,a-q,a);sh.lineTo(-a+q,a);sh.quadraticCurveTo(-a,a,-a,a-q);sh.lineTo(-a,-a+q);sh.quadraticCurveTo(-a,-a,-a+q,-a);const h=new T.Path();h.absarc(0,0,24,0,Math.PI*2,true);sh.holes.push(h);
 const fr=me(new T.ExtrudeGeometry(sh,{depth:8,bevelEnabled:true,bevelSize:.4,bevelThickness:.4,bevelSegments:1,curveSegments:48}),C.dark,fan,0,0,-4);for(const i of[-1,1])for(const j of[-1,1]){const s=cyl(1.5,1.5,9.4,C.steel,fan,i*22.6,j*22.6,0,16);s.rotation.x=Math.PI/2}for(let k=0;k<4;k++){const b=rb(24,1.3,1,.2,C.dark,fan,0,0,-3.6);b.geometry=new T.BoxGeometry(22,1.3,1);const a=k*Math.PI/2+.4;b.position.set(Math.cos(a)*13,Math.sin(a)*13,-3.4);b.rotation.z=a}}
const rot=new T.Group();fan.add(rot);{const h=cyl(6.4,6.4,6,C.blk,rot);h.rotation.x=Math.PI/2;const lb=me(new T.CircleGeometry(5.4,32),M('#ffffff',{amt:0,map:cv(256,256,x=>{x.fillStyle='#f6c22f';x.fillRect(0,0,256,256);x.fillStyle='#2b2438';x.font='900 200px Mont';x.textAlign='center';x.fillText('D',128,200)})}),rot,0,0,3.1);lb.castShadow=false;
 const g=new T.PlaneGeometry(1,1,12,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i),rr=5.5+17.6*u,an=v*(.62-.06*u)+u*.42;p.setXYZ(i,Math.cos(an)*rr,Math.sin(an)*rr,v*5.4)}g.computeVertexNormals();const bm=M('#f0762a',{s:.12,amt:.6,side:T.DoubleSide});for(let k=0;k<7;k++)me(g,bm,rot).rotation.z=k*6.2832/7}

// ---------- clock and cameras
const T2=-1,OT=t=>t;
const K3=[{t:-1,d:.01,p:[26,11,112],g:[0,30,46],dp:[-12,3,-8],dg:[0,-9,0],f:52},
 {t:2.12,d:.38,p:[-11,51,34],g:[-46,58,-47],dp:[-3,3,-2],dg:[0,1,0],f:50},
 {t:4.22,d:.4,p:[30,19,104],g:[-8,19,42],dp:[-14,-3,-8],dg:[2,2,0],f:52},
 {t:5.86,d:.4,p:[-52,24,104],g:[-6,10,58],dp:[40,2,-8],dg:[14,2,-22],f:48},
 {t:8.3,d:.42,p:[-14,26,64],g:[16,31,0],dp:[12,2,-10],dg:[2,2,0],f:46},
 {t:10.95,d:.4,p:[-52,34,116],g:[-2,18,40],dp:[24,-6,-14],dg:[4,2,-10],f:50},
 {t:12.3,d:.36,p:[44,22,70],g:[15,31,0],dp:[-14,0,-10],dg:[0,2,0],f:48},
 {t:13.45,d:.28,p:[4,10,104],g:[2,25,66],dp:[-5,1,-8],dg:[0,0,0],f:46},
 {t:14.85,d:.42,p:[92,74,176],g:[0,12,6],dp:[-34,-4,-26],dg:[0,0,0],f:50},
 {t:16.6,d:.42,p:[-10,25,101],g:[4,62,0],dp:[14,3,-6],dg:[-2,2,0],f:62},
 {t:18.75,d:.46,p:[-96,100,176],g:[0,22,0],dp:[36,18,-8],dg:[0,0,0],f:52},
 {t:21.75,d:.42,p:[-46,12,104],g:[0,38,0],dp:[14,4,-6],dg:[0,-10,0],f:52},
 {t:24.7,d:.42,p:[-26,84,186],g:[0,20,2],dp:[30,10,-16],dg:[0,0,0],f:48},
 {t:27.8,d:.42,p:[-34,40,92],g:[0,37,4],dp:[24,4,-14],dg:[0,3,0],f:46},
 {t:30.55,d:.42,p:[8,78,186],g:[2,24,2],dp:[-4,6,-12],dg:[0,0,0],f:48},
 {t:33.1,d:.42,p:[54,40,150],g:[-2,26,72],dp:[-8,-6,-22],dg:[0,2,-14],f:50},
 {t:36.25,d:.42,p:[-40,48,214],g:[2,20,150],dp:[8,-3,-14],dg:[0,0,-10],f:46},
 {t:38.5,d:.44,p:[34,20,118],g:[0,43,0],dp:[-14,10,-8],dg:[0,0,0],f:52},
 {t:41.0,d:.42,p:[-22,50,56],g:[-6,41,4],dp:[14,2,-8],dg:[4,0,0],f:44},
 {t:42.85,d:.42,p:[-38,38,132],g:[2,22,66],dp:[8,2,-14],dg:[0,2,0],f:50},
 {t:44.75,d:.42,p:[50,60,172],g:[0,30,80],dp:[-14,-6,-16],dg:[0,0,-8],f:48},
 {t:46.55,d:.44,p:[40,58,22],g:[12,38,-90],dp:[-18,20,-262],dg:[-12,-20,-410],f:52},
 {t:50.35,d:.5,p:[74,120,-150],g:[-2,-2,-372],dp:[-26,6,-14],dg:[0,0,0],f:50},
 {t:53.5,d:.44,p:[34,36,-236],g:[1,31,-288],dp:[-8,-3,-8],dg:[0,1,0],f:48},
 {t:55.5,d:.42,p:[-26,66,-226],g:[14,22,-352],dp:[14,8,-20],dg:[6,-4,-40],f:52},
 {t:57.05,d:.5,p:[66,126,-206],g:[0,0,-374],dp:[-16,-6,-12],dg:[0,0,0],f:50},
 {t:59.72,d:.4,p:[92,34,-284],g:[58,32,-338],dp:[-8,2,-6],dg:[0,0,0],f:48},
 {t:62.5,d:.34,p:[34,30,-292],g:[60,33,-338],dp:[6,2,-6],dg:[0,0,0],f:46},
 {t:63.75,d:.3,p:[106,74,-272],g:[72,8,-318],dp:[0,-6,4],dg:[0,-14,0],f:52},
 {t:64.72,d:.44,p:[46,44,124],g:[-13,44,-12],dp:[-14,2,-8],dg:[3,0,0],f:52},
 {t:67.6,d:.42,p:[-20,50,74],g:[0,44,2],dp:[10,0,-10],dg:[2,0,0],f:48},
 {t:70.1,d:.46,p:[56,48,-178],g:[-8,18,-290],dp:[-26,-4,-34],dg:[8,12,-50],f:50},
 {t:72.75,d:.62,p:[14,34,86],g:[0,6,-6],dp:[-10,-16,-18],dg:[0,2,-10],f:52},
 {t:74.4,d:.42,p:[-22,34,142],g:[2,26,0],dp:[20,4,-24],dg:[2,2,0],f:46},
 {t:75.75,d:.42,p:[8,34,124],g:[0,30,0],dp:[-6,-2,-12],dg:[0,0,0],f:46},
 {t:77.1,d:.42,p:[4,2,60],g:[0,0,-60],dp:[-8,-3,-10],dg:[0,0,0],f:62},
 {t:80.35,d:.46,p:[20,150,270],g:[0,2,-120],dp:[-16,26,-10],dg:[0,0,0],f:50},
 {t:82.95,d:.42,p:[-8,96,232],g:[0,46,0],dp:[8,0,-8],dg:[0,-14,-40],f:50},
 {t:84.12,d:.42,p:[-14,19,102],g:[0,20,30],dp:[24,-3,-12],dg:[0,1,0],f:60},
 {t:85.98,d:.42,p:[42,14,100],g:[-2,32,0],dp:[-18,6,-14],dg:[0,0,0],f:52},
 {t:88.4,d:.4,p:[-14,36,62],g:[0,34,0],dp:[8,0,-10],dg:[0,3,0],f:46},
 {t:89.98,d:.42,p:[8,15,124],g:[-15,27,48],dp:[-8,3,-4],dg:[-1,1,0],f:50}];
let SEA9=0,FOG9=1,eyes=[],faces=[];function hideAct2(){}
const on=(t,L)=>L.some(([a,b])=>t>=a&&t<b);const arc=(A9,B9,u,H)=>V(lp(A9[0],B9[0],u),lp(A9[1],B9[1],u)+Math.sin(Math.PI*u)*H,lp(A9[2],B9[2],u));
const chn=t=>t<16.62?0:t<18.9?Math.floor(420*Math.pow(ss(16.62,18.9,t),1.4)):Math.floor(lp(420,4950,ss(18.9,21.2,t)));
function board(fn){const x=city.scr.userData.x;x.save();x.direction='ltr';x.fillStyle='#141a2b';x.fillRect(0,0,1024,640);x.fillStyle='#1d2740';x.fillRect(0,0,1024,96);['#ff5f57','#febc2e','#28c840'].forEach((k,i)=>{x.fillStyle=k;x.beginPath();x.arc(54+i*46,48,15,0,7);x.fill()});x.fillStyle='#cfe3ff';x.font='800 50px Mont';x.textAlign='right';x.textBaseline='alphabetic';x.fillText('meme.jpg',975,66);x.textAlign='center';fn(x);x.restore();city.scr.needsUpdate=true}
const scrn=(a,p,b,ca='#fff',cb='#ffd34d',cp='#ff9d2e')=>board(x=>{x.fillStyle=ca;x.font='900 104px Mont';x.fillText(a,512,248,900);x.fillStyle='#2c3a5c';x.beginPath();x.roundRect(82,318,860,92,46);x.fill();if(p>0){x.fillStyle=cp;x.beginPath();x.roundRect(92,328,Math.max(74,840*p),72,36);x.fill()}x.fillStyle=cb;x.font='900 122px Mont';x.fillText(b,512,556,900)});
function billAt(t){const fl=Math.floor(t*5)%2;if(t<2.28)scrn('SENDING',0,'0%');else if(t<4.4)scrn('NO NETWORK',0,'0%',fl?'#ff5a4a':'#7a2b33','#ff5a4a');else if(t<11.6)scrn('SENDING',0,'0%');else if(t<13.6)scrn('DELIVERED',ss(11.67,12.1,t),Math.round(100*ss(11.67,12.1,t))+'%','#7dffb0','#7dffb0','#2fc977');else if(t<22)scrn('CABLES',chn(t)/4950,fmt(chn(t)),'#fff',t>21.2?'#ff5a4a':'#ffd34d','#ff5a4a');else if(t<28.7)scrn('SENDING',0,'0%');else if(t<30.8)scrn('SEND TO ?',0,'? ? ?','#fff','#ff5a4a');else if(t<33.2)scrn('SEND TO',ss(32.3,33,t),'192.168.1.7','#fff','#7dffb0','#2fc977');else if(t<43)scrn(t>35.6&&fl?'WAITING':'SENDING',.03,'3%',t>35.6?'#ff5a4a':'#fff');else if(t<46.77)board(()=>{});else if(t<64)scrn('PACKETS',1,'≈ 2,000');else if(t<67.65){const n=Math.min(41,Math.floor(ss(65,67.2,t)*41));scrn('RECEIVED',n/42,n+' / 42','#7dffb0','#7dffb0','#2fc977')}else if(t<69.22)scrn('#21 LOST',41/42,'41 / 42',fl?'#ff5a4a':'#7a2b33','#ffd34d');else if(t<86.5)scrn('RECEIVED',1,'42 / 42','#7dffb0','#7dffb0','#2fc977');else scrn(t>87.5?'DELIVERED':'SENDING',ss(86.5,87.5,t),Math.round(100*ss(86.5,87.5,t))+'%',t>87.5?'#7dffb0':'#fff','#7dffb0','#2fc977')}
function pulsesAt(s,on){for(let i=0;i<160;i++){const ln=(i%27)-13,u=((s*1.9+rnd(i))%1),far=1-u,side=i%3;let x,z,ry=0;const e=lp(28,74,far);if(side===0){x=-e;z=ln*2.1}else if(side===1){x=ln*2.1+(ln>0?1:-1)*far*4;z=e;ry=Math.PI/2}else{x=e*.6+11;z=ln*2.1}dm.position.set(x,.35,z);dm.rotation.set(0,ry,0);dm.scale.set(4.6,.7,.8);dm.updateMatrix();pulse.setMatrixAt(i,on>rnd(i,4)?dm.matrix:hide)}pulse.instanceMatrix.needsUpdate=true}
function dust(t,T0,x,y,z,r,n=34,k=1){const u=t-T0;if(u<0||u>1)return;for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i)*.2,e=1-Math.exp(-u*4.2),d=r+e*(r*.7+rnd(i,2)*r*.6);puff(x+Math.cos(a)*d,y+1.6+rnd(i,3)*2.4+u*6,z+Math.sin(a)*d,(1.6+3.2*rnd(i,4))*k*Math.sin(Math.PI*cl(u)),-1,rnd(i,6))}}
function state2(t){
 U.time.value=t;puffL.length=0;aN=0;eyes=[];faces=[];pn=0;crN=0;pkH.material.map=t>46.77?IPB:IPA;const f=Math.round(t*FPS);
 let sh=0;const hit=(a,k,d=7)=>{if(t>a)sh+=k*Math.exp(-(t-a)*d)};for(const[a,k]of[[1.42,1.8],[2.3,.7],[4.4,.5],[7.52,1.6],[8.72,.5],[12.12,.6],[13.68,1.2],[21.26,1.6],[24.12,2.4],[30.95,.6],[35.65,2.6],[39.58,1.7],[39.82,1.7],[40.06,1.7],[53.0,1.2],[55.62,.8],[63.35,1],[64.42,1.6],[69.22,1.8],[72.18,1.2],[72.5,.9],[80.9,1],[82.5,1],[83.6,1],[87.5,1.8],[89.48,1.4]])hit(a,k);if(between(t,61,63.6))sh+=.15*ss(61,63,t);if(between(t,77.3,80.58))sh+=.16;if(between(t,33.3,35.6))sh+=.16;if(between(t,19,21.2))sh+=.2*ss(19,21,t);
 const c=camAt(K3,t);cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;cam.up.set(Math.sin(t*1.3)*.012,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(const o of[water,rig,ice,drops])o.visible=false;
 const S1=t<15.05,S100=between(t,15.05,21.95),S4=between(t,21.95,33.3),S5=between(t,33.3,38.72)||between(t,43.05,46.77),S6=between(t,38.72,43.05)||between(t,64.94,70.33),S7=between(t,46.77,64.94),S9=between(t,70.33,73.06),vO=between(t,73.06,74.6),vX=between(t,74.6,75.95),vH=between(t,75.95,77.3),vF=between(t,77.3,80.57),SF=between(t,80.57,84.32),SH=between(t,84.32,86.18),SA=between(t,86.18,90.18),SE=t>=90.18,sea=vO||vX||vH,main=!(sea||vF||SF);
 city.G.visible=main;pulse.visible=main;CB2.visible=S7||S9;TW9.visible=S100;SWB.visible=S4||S5;HW.visible=S5;CT.visible=S6;FIN.visible=SF;SEAp.visible=S9||SF;OC.visible=vO;CX.visible=vX;HX.visible=vH;FB.visible=vF;BK.visible=sea;SEA9=sea||vF?1:0;FOG9=SF?.32:S7||S9?.55:1;
 const near=S7&&t>50.5&&t<64.9;city.gauge.visible=(S1&&t<6)||S5||(S1&&t>13.4)||S100;let nd=.1;if(S100)nd=lp(.1,1,ss(16.6,20.6,t))+.02*Math.sin(t*40)*ss(18,20,t);if(S5&&t<40)nd=lp(.3,.97,ss(34.6,35.9,t))+.015*Math.sin(t*44);if(S5&&t>40)nd=.34+.05*Math.sin(t*6);city.needle.rotation.z=-(cl(nd)-.5)*Math.PI*1.4;
 city.trucks.forEach((g,i)=>g.visible=i>3||(S1&&t>50));
 const dusk=vF?.9:S9?.32:between(t,57.2,59.95)?.9*ss(57.2,57.7,t):between(t,21.26,24.1)?.85*ss(21.26,21.34,t)*(1-ss(23.7,24.12,t)):SF?.5:SE?.45:between(t,2.3,4.3)?.25:0;skyU.uDusk.value=dusk;U.power.value=between(t,21.26,24.12)?.12:between(t,2.3,4.3)?(rnd(Math.floor(f/3),9)>.3?1:.5):1-.35*(SF?0:dusk);
 sun.color.set(sea?'#a8e6ff':vF?'#dff4ff':'#ffe2ae').lerp(new T.Color(SF||SE?'#ff9a86':'#8f86ff'),vF?0:dusk);sun.intensity=lp(sea?2:2.75,SF?1.2:.7,dusk);hemi.intensity=vF?3.4:lp(1.35,SF?1.2:.7,dusk);U.heat.value=main&&!S6?.28:.1;pl.intensity=0;lamR.emissiveIntensity=S5?(t<40&&t>35.65?1.7:0):Math.sin(t*7)>0?1.5:.2;lamG.emissiveIntensity=S5?(t<40&&t>35.65?0:1.6):1.1;billAt(t);
 HD.forEach(h=>h.visible=false);skinM.emissiveIntensity=0;let hk=[false,0,0,0,0];MS.visible=false;LBq.visible=LBa.visible=false;STP.visible=false;
 // --- one cable, two machines
 ME.g.visible=S1||SE||SH;FR.g.visible=S1||SA||SH;PLG.visible=S1&&t>5.9;BUL.visible=false;setW(W0,S1?ss(6.0,7.5,t):0,0,between(t,8.7,10.08)?ss(8.7,9.0,t):between(t,11.55,14)?1:0);
 if(S1){ME.g.position.set(-24,0,48);ME.g.rotation.y=.1;FR.g.position.set(18,7,-4);FR.g.rotation.y=-.06;ME.set(t<11.67?'meme':'meme',t>8.7&&t<10.1||t>11.5);FR.set(t>12.08?'meme':between(t,8.95,10.08)?'one':between(t,10.6,11.6)?'zero':'off',between(t,8.9,10.08)||t>12.05);
  const y=t<1.4?lp(44,7,Math.pow(cl((t+.4)/1.75),1.6)):0,Y=t<1.42?Math.max(0,y-7*ss(1.28,1.42,t)):0;if(t<6.05){MS.visible=true;MS.position.set(4,Y,52);MS.scale.setScalar(1);MS.rotation.set(0,-.12,t<1.42?.05*Math.sin(t*3.4):0);if(t<2.3)hk=[true,4,Y+31+Math.pow(Math.max(0,t-1.6),2)*160,52,MS.rotation.z]}dust(t,1.42,4,0,52,13);
  const g=ss(6.0,7.5,t),gg=Math.min(.999,g),p=W0.c.getPointAt(gg),tg=W0.c.getTangentAt(gg);if(PLG.visible){PLG.position.copy(p);PLG.lookAt(p.clone().add(tg));PLG.position.addScaledVector(tg,g>=1?-1.5:1)}
  if(between(t,5.9,7.56)){for(let k=0;k<9;k++){const q=W0.c.getPointAt(cl(gg+.05-k*.035)),s=k%2?1:-1;if(q.y<9)wk(t,q.x+tg.z*4.4*s,q.y>4?q.y-3:0,q.z-tg.x*4.4*s,Math.atan2(tg.x,tg.z),'haul')}}else if(t<14.9){for(let k=0;k<7;k++)wk(t,28+rnd(k,1)*14-12*(k%2),0,34+rnd(k,2)*8,-.6,on(t,[[4.35,5.7],[12.1,13.45]])?'cheer':'look')}
  dust(t,7.52,18,16,8,6,18,.6);if(between(t,7.5,7.85))star(V(18,18,11),16*(1-(t-7.5)*2.6),f,14);if(between(t,8.72,9.3)){for(let i=0;i<4;i++)bolt(V(18+(rnd(f+i,1)-.5)*14,18+(rnd(f+i,2)-.5)*10,8),V(18+(rnd(f+i,3)-.5)*26,30+(rnd(f+i,4)-.5)*24,8),.2,f*7+i,5)}
  row(t,10,-34,34,0,80,t<1.4?Math.PI:Math.PI+.2,t<1.4?'look':between(t,2.3,4.3)?'idle':on(t,[[1.42,2.2],[4.35,5.8],[12.1,13.4]])?'cheer':'idle',7);
  if(between(t,11.66,12.12)){BUL.visible=true;const q=W0.c.getPointAt(ss(11.66,12.1,t));BUL.position.copy(q);BUL.scale.setScalar(1+.12*Math.sin(t*40))}if(between(t,12.08,12.5))star(V(18,38,8),15*(1-(t-12.08)*2.2),f,16);
  if(t>13.5){STP.visible=true;STP.position.set(2,land(t,13.68,.16,30),72);dust(t,13.68,2,0,72,5,16,.6);for(let k=0;k<5;k++)wk(t,-9+k*5.2,0,80+rnd(k,4)*3,Math.PI,'look')}}
 // --- a hundred machines
 if(S100){TP.forEach(([x,z,h],i)=>{const T0=15.12+rnd(i,5)*1.15,k=Math.max(.001,back(cl((t-T0)/.24))),ok=t>T0,H=h*k;put(tB,i,ok,x,0,z,1,H,1);put(tC,i,ok,x,H+.6,z,1);put(tS,i,ok,x,H-6.2+(h<16?1:0),z+4.1,1)});for(const o of[tB,tC,tS])o.instanceMatrix.needsUpdate=true;chM.count=chn(t)*SG;const pan=t>17.2;row(t,15,-60,60,0,104,pan?t*.0+Math.PI:Math.PI,t>19?'run':pan?'look':'cheer',9);if(t<16.4)for(let i=0;i<100;i+=3){const T0=15.12+rnd(i,5)*1.15;const u=(t-T0)/.5;if(u>0&&u<1)for(let k=0;k<5;k++)puff(TP[i][0]+Math.cos(k*1.26)*(6+u*4),1.5+u*2,TP[i][1]+Math.sin(k*1.26)*(6+u*4),2.2*Math.sin(Math.PI*u),-1,rnd(i,k))}
  if(t>18.8)for(let i=0;i<5;i++){const a=TP[Math.floor(rnd(f*3+i,1)*100)];if(rnd(f+i,6)>.5*ss(19,21,t))continue;star(V(a[0],a[2]+3,a[1]),5+6*rnd(f+i,8),f+i*9)}}
 // --- one box
 MC.forEach((m,i)=>{m.m.g.visible=S4;m.l.visible=false;if(!S4){setW(m.w,0,0,0);return}const T0=24.95+i*.19,on9=t>T0+.3;setW(m.w,ss(T0,T0+.32,t),0,between(t,T0+.2,T0+.75)?1:i===4&&between(t,32.35,33.4)?1:i===0&&between(t,27.4,28.2)?1:0);m.m.set(i===0||(i===4&&t>32.95)?'meme':'off',on9);const T1=31.02+i*.13;m.l.visible=t>T1-.25;m.l.position.set(m.x,m.y+37+land(t,T1,.24,50),m.z);m.l.quaternion.setFromAxisAngle(V(0,1,0),m.r*.5);wk(t,m.x+10,m.y>10?-50:0,m.z+6,-.3,t>26.3&&t<27.5?'cheer':'idle')});
 if(S4){const y=t<24.12?Math.max(0,lp(66,20,ss(21.9,23.7,t))-20*Math.pow(cl((t-23.72)/.4),2)):0;SWB.position.set(0,7+y,0);SWB.rotation.z=t<24.1?.03*Math.sin(t*2.6):0;hk=[t<25,0,7+y+23+Math.pow(Math.max(0,t-24.35),2)*260,0,SWB.rotation.z];dust(t,24.12,0,5,0,25,50,1.3);row(t,16,-44,44,0,62,Math.PI,t<24.1?'look':on(t,[[24.2,25.4],[26.3,27.5]])?'cheer':between(t,28.6,30.6)?'look':'idle',7);swL.forEach((o,i)=>o.visible=t>24.5&&rnd(i,Math.floor(t*8))>.35);
  if(t>27.7){const top=[0,29.5,2],fr=[50,64,14];let p=arc([-27,34,54],top,ss(27.72,28.4,t),14);if(t>32.3)p=arc(top,fr,ss(32.3,32.95,t),16);const k=t>32.3?1-.75*ss(32.6,32.95,t):lp(.3,1,ss(27.72,28.4,t));MS.visible=t<32.95;MS.scale.setScalar(k);MS.position.copy(p);MS.position.y+=t>32.3?0:.4*Math.sin(t*3);MS.rotation.set(0,between(t,28.5,30.7)?.35*Math.sin((t-28.5)*4.2):0,0);LBq.visible=t<30.92;LBa.visible=!LBq.visible;hk=[t<32.3,p.x,p.y+31*k,p.z,0];if(t<30.9)for(let k=0;k<5;k++)wk(t,[-14,-9,9,14,17][k],30.2,[9,12,12,9,3][k],Math.PI+[.6,.3,-.3,-.6,-1][k],'look');if(between(t,30.92,31.25))star(V(0,33,8),16*(1-(t-30.92)*3),f,14)}}
 // --- one wire
 if(S5){SWB.position.set(0,7,4);SWB.rotation.z=0;const jam=t<40,mv=jam?(t<35.65?(t-33)*26:69):t*52;stp.forEach((o,i)=>o.position.z=(((i*8.6-mv)%206+206)%206)+36);FC.visible=jam;swL.forEach((o,i)=>o.visible=rnd(i,Math.floor(t*8))>.35);
  if(jam){const z=lp(104,52.4,Math.pow(cl((t-33.1)/2.55),1.15))+(t>35.65?1.6*Math.exp(-(t-35.65)*6)*Math.sin((t-35.65)*30):0);FC.position.set(0,HY,z);reels.forEach((r,i)=>r.rotation.x=0);if(t>35.6&&t<36.1){star(V(0,40,46),26*(1-(t-35.6)*1.9),f,16);for(let i=0;i<5;i++)star(V((rnd(f+i,1)-.5)*22,38+rnd(f+i,2)*6,48),5,f+i)}dust(t,35.65,0,HY,50,10,26,.8);
   for(let i=0;i<8;i++){const zz=z+88+i*12+(1-ss(33.4,36,t))*24;pkt(0,HY+5.6,zz,1.3,0,[0,1,2,3,4,2,3,1][i])}{const zz=z+88+(1-ss(33.4,36,t))*24;MS.visible=true;MS.scale.setScalar(.42);MS.position.set(0,HY+10.8,zz);MS.rotation.set(0,.5,0)}if(t>35.9)for(let i=0;i<9;i++)wk(t,i%2?7.4:-7.6,HY+.3,z+92+i*10,i%2?-1.57:1.57,i%3===0?'lie':'idle');for(const q of[-1,1])wk(t,q*7,HY+.3,33+18,q*.8,t>35.7?'look':'idle')}
  else{for(let i=0;i<17;i++){const z=230-((i*12+(t-43)*46)%196);if(z>37)pkt(0,HY+4.6+.4*Math.abs(Math.sin(t*12+i)),z,1.1,0,t>44.6?[0,0,1,0,2,0,3,0][i%8]:[0,1,2,3][i%4])}for(let i=0;i<8;i++)wk(t,i%2?15:-15,0,56+i*15,i%2?-1.2:1.2,'cheer')}row(t,8,-40,-16,0,62,.8,jam&&t>35.7?'look':'idle',14)}
 // --- the blade
 if(S6){const cutT=t<50;const k=cutT?1+.05*back(cl((t-39.58)/.2))+.05*back(cl((t-39.82)/.2))+.10*back(cl((t-40.06)/.3)):1;BLD.visible=cutT&&t<40.6;if(BLD.visible){let y=62;for(const[T0]of[[39.58],[39.82],[40.06]])if(t>T0-.12&&t<T0+.14)y=t<T0?lp(62,3,Math.pow((t-T0+.12)/.12,2)):lp(3,62,(t-T0)/.14);if(t>40.2)y=62+(t-40.2)*60;BLD.position.set(0,y,4.6)}
  pcs.forEach((p,i)=>{let X=p.x*k,Y=OYt+p.y*k,Z=0,rz=0,vis=true;if(cutT){if(t>39.58){const q=cl((t-39.58)*2);Z=2.6*rnd(i,3)*q;rz=.035*Math.sin(t*3+i)*q}}else{const T1=i===HOLE?69.22:65.0+((i*17)%42)*.052,u=cl((t-T1+.4)/.4);vis=u>0;const e=ss(0,1,u);X=lp(60+rnd(i,2)*14,p.x,e);Y=lp(104+rnd(i,4)*10,OYt+p.y,e)+Math.sin(Math.PI*e)*8;Z=lp(34,0,e);rz=(1-e)*5}p.g.visible=vis;p.g.position.set(X,Y,Z);p.g.rotation.z=rz;const a=cutT?back(cl((t-41.55-i*.01)/.18)):0,b=cutT?back(cl((t-42.15-i*.01)/.18)):i===HOLE&&t<69.6?1:0;p.l2.visible=a>.02;p.l2.scale.setScalar(Math.max(.01,a));p.l.visible=b>.02;p.l.scale.setScalar(Math.max(.01,b))});
  HF.visible=between(t,67.65,69.22)&&Math.floor(t*6)%2===0;HF.position.set(pcs[HOLE].x,OYt+pcs[HOLE].y,2.2);if(cutT)for(const T0 of[39.58,39.82,40.06])if(between(t,T0,T0+.25))for(let i=0;i<4;i++)star(V((rnd(f+i,3)-.5)*44,12+rnd(f+i,5)*46,12),8*(1-(t-T0)*3.6),f+i,10);if(between(t,69.22,69.7))star(V(pcs[HOLE].x,7+OYt+pcs[HOLE].y,8),24*(1-(t-69.22)*2),f,16);dust(t,40.06,0,8,4,26,30,.9);
  row(t,14,-46,46,0,52,Math.PI,cutT?(t<39.5?'look':'cheer'):t>69.3?'cheer':between(t,67.6,69.2)?'look':'idle',8);for(let k=0;k<4;k++)wk(t,-18+k*12,10.6,13,Math.PI,cutT?'look':t>69.3?'cheer':'look')}
 // --- between two cities
 RTR.forEach(r=>r.g.visible=false);ED.forEach(e=>setW(e.w,0,0,0));setW(DW,0,0,0);FRs.g.visible=false;SHP.visible=false;SAT.visible=false;AM1.visible=S9;AM2.visible=SA;
 if(S7){const u=ss(46.5,49.3,t);if(t<53){FRs.g.visible=true;const p=arc([10,14,-96],[0,8,-560],u,46);FRs.g.position.copy(p);FRs.g.rotation.set(0,.2+u*.6,.07*Math.sin(t*3)*(u>0&&u<1?1:0));FRs.set('off',true);hk=[t<50.2,p.x,p.y+37+Math.pow(Math.max(0,t-49.5),2)*200,p.z,FRs.g.rotation.z]}
  RTR.forEach((r,i)=>{const T0=52.72+i*.08;r.g.visible=t>T0-.4;r.g.position.y=-14-lp(60,0,cl(back(cl((t-T0+.4)/.4))));const nx=[2,3,3,5,5,4][i],ai=Math.atan2(RP[nx][0]-r.x,RP[nx][1]-r.z);let spin=ai;if(i===0&&between(t,54.2,55.5))spin=ai+Math.sin((t-54.2)*5.5)*1.5*(1-ss(55.1,55.5,t));if(i===2&&between(t,60.4,63.6))spin=ai+Math.sin(t*13)*.9;r.tb.rotation.y=spin;let sw=.42;for(const[T9,j]of[[55.6,0],[56.22,2],[56.84,3],[57.4,5]])if(j===i&&t>T9-.08)sw=lp(.42,-1.15,cl((t-T9+.08)/.12))+1.57*ss(T9+.25,T9+.8,t);if(i===2&&between(t,60.4,63.5))sw=.42-.7*Math.max(0,Math.sin(t*17));r.ar.rotation.x=sw;if(between(t,T0,T0+.8)&&i<4)dust(t,T0,r.x,-14,r.z,14,12,2.2)});
  setW(DW,t<52.75?ss(50.62,51.5,t):0,0,t>51.46?ss(51.46,51.75,t):0);const dark=between(t,57.55,59.95),hops=[[53.45,54.2,-1,0,46],[55.6,56.2,0,2,38],[56.22,56.82,2,3,38],[56.84,57.38,3,5,38],[57.4,57.95,5,-2,40]],P=i=>i===-1?[0,12,-232]:i===-2?[0,10,-520]:[RP[i][0]+5+11*Math.sin(i===0?.5:0),RY+9,RP[i][1]+13];
  ED.forEach((e,i)=>{const g=ss(52.8+i*.03,53.05+i*.03,t);let h=0;for(const[a,b,x0,x1]of hops)if((e.a===x0&&e.b===x1)||(e.a===x1&&e.b===x0))if(between(t,a,b+.2))h=1;if(dark)h=e.a===3&&e.b===5?1:0;setW(e.w,g,0,h)});
  let q=null,rr=0;for(const[a,b,x0,x1,H]of hops)if(t>=a){const w=cl((t-a)/(b-a));q=arc(P(x0),P(x1),w,H);rr=w<1?w*6.283:0}if(q&&t<57.98)pkt(q.x,q.y,q.z,1.25,.2,0,0,rr);if(dark)pkt(P(3)[0],P(3)[1],P(3)[2],1.25,.2,0);
  if(t>52.9)for(const r of RTR){wk(t,r.x+10,RY,r.z+9,-.6,r===RTR[0]&&between(t,54.2,55.5)?'look':'idle');wk(t,r.x-10,RY,r.z+10,.5,'idle')}
  if(t>59.95){const[X,Z]=RP[2];if(t<61.6){STP.visible=true;STP.position.set(X-9,RY+land(t,60.02,.14,26),Z+11);STP.scale.setScalar(.62)}for(let i=0;i<74;i++){const T0=60.55+i*.036,u=cl((t-T0)/.36);if(u<=0)continue;const e=ss(0,1,u),a=rnd(i,1)*6.283,R0=3+rnd(i,2)*11,lv=Math.floor(i/16),x=X+Math.cos(a)*R0,z=Z+Math.sin(a)*R0,y=RY+3+lv*5.2*(1-R0/22);const p=arc([X+(i%2?60:-60),50,Z-70+rnd(i,6)*60],[x,y,z],e,20);if(i===61&&t>63.35)continue;pkt(p.x,p.y+(t>62?.3*Math.sin(t*31+i):0),p.z,.78,(rnd(i,7)-.5)*1.2,1+i%4,(rnd(i,8)-.5)*.5+(1-e)*5)}
   if(t>62.4){const u=Math.max(0,t-63.35);const p=u<=0?V(X+7,RY+25+Math.sin(t*22)*.4,Z+9):V(X+7+u*17,RY+25+20*u-52*u*u,Z+9+u*17);const gr=p.y<-10;if(gr)p.y=-10;pkt(p.x,p.y,p.z,1.3,u*2.4,0,gr?.5:u*4)}dust(t,64.42,X+25,-14,Z+27,8,34,1.3);if(between(t,63.35,63.7))star(V(X+9,RY+24,Z+14),20*(1-(t-63.35)*2.8),f,14)}}
 // --- across the sea
 if(S9){SHP.visible=true;const u=ss(70.2,73.2,t);SHP.position.set(-10+u*8,-8+.6*Math.sin(t*3),lp(-262,-420,u));SHP.rotation.set(.03*Math.sin(t*2.4),Math.PI+.1,.04*Math.sin(t*2));FRs.g.visible=true;FRs.g.position.copy(SHP.position).add(V(0,9,-4));FRs.g.rotation.set(0,.25,SHP.rotation.z);FRs.set('off',true);for(let i=0;i<26;i++){const w=(i/26+t*.7)%1;puff(SHP.position.x+(i%2?1:-1)*(10+w*16),-8+Math.sin(w*3)*1.5,SHP.position.z+34-w*4+w*30,2.6*(1-w)*1.4,-1,rnd(i,6))}for(let i=0;i<8;i++){const w=(i/8+t*.6)%1;puff(SHP.position.x+w*8,27+w*18,SHP.position.z-28+w*14,1.4+w*3.4*(1-w*.6),-1,rnd(i,4))}
  SAT.visible=t>71.55;const w=Math.max(0,t-72.24);SAT.position.set(lp(-150,14,back(cl((t-71.55)/.5)))+w*30,60+20*w-150*w*w,-318);SAT.rotation.set(.35,.4+w*4,.18+w*5);SAT.scale.setScalar(1.25);if(between(t,72.16,72.5))star(V(14,60,-306),34*(1-(t-72.16)*2.6),f,16);if(t>72.9){const u=(t-72.9)/.3,fw=V(0,0,-1).applyQuaternion(cam.quaternion),rt=V(1,0,0).applyQuaternion(cam.quaternion),uv9=V(0,1,0).applyQuaternion(cam.quaternion);for(let i=0;i<50;i++){const p=cam.position.clone().addScaledVector(fw,24).addScaledVector(rt,(rnd(i,1)-.5)*20).addScaledVector(uv9,(rnd(i,2)-.5)*32-8+u*8);puff(p.x,p.y,p.z,4*cl(u*1.6),-1,rnd(i,6))}}}
 if(vO&&t<73.45){const u=1-(t-73.06)/.39,fw=V(0,0,-1).applyQuaternion(cam.quaternion),rt=V(1,0,0).applyQuaternion(cam.quaternion),uv9=V(0,1,0).applyQuaternion(cam.quaternion);for(let i=0;i<50;i++){const p=cam.position.clone().addScaledVector(fw,24).addScaledVector(rt,(rnd(i,1)-.5)*20).addScaledVector(uv9,(rnd(i,2)-.5)*32+(1-u)*12);puff(p.x,p.y,p.z,4*u,-1,rnd(i,6))}}
 let bn=0;if(sea){WD.forEach((g,i)=>g.rotation.z=.12*Math.sin(t*1.6+i));FS.forEach((g,i)=>{const d=i%2?1:-1,x=((i*31+t*(9+i%4*3))%130)-65;g.position.set(x*d,13+rnd(i,2)*26,26-i*11);g.rotation.y=d>0?0:Math.PI;g.rotation.z=.08*Math.sin(t*6+i);g.scale.setScalar(.8+rnd(i,4)*.6)});for(;bn<60;bn++){const u=(rnd(bn,1)+t*(.10+.1*rnd(bn,2)))%1;put(BB,bn,true,(rnd(bn,3)-.5)*110+Math.sin(t*2+bn)*1.5,u*90,40-rnd(bn,4)*110,.35+.7*rnd(bn,5))}}for(;bn<60;bn++)BB.setMatrixAt(bn,hide);BB.instanceMatrix.needsUpdate=true;
 if(vX){CX.rotation.y=.25*Math.sin(t*1.2);gls.emissiveIntensity=.8+.4*Math.sin(t*9)}else gls.emissiveIntensity=.7;
 if(vF){RI.forEach((o,i)=>o.position.z=((i*30+(t-77)*150)%480)-420);for(let i=0;i<90;i++){const a=rnd(i,1)*6.283,r=5+rnd(i,2)*14,z=((rnd(i,3)*460+(t-77)*(380+200*rnd(i,4)))%460)-400;put(ST9,i,true,Math.cos(a)*r,Math.sin(a)*r,z,1,1,26)}ST9.instanceMatrix.needsUpdate=true;for(let i=0;i<9;i++){const u=((i/9+(t-77)*.62)%1),z=-330+u*400,ph=(u*5+i*.37)%2,b9=1+Math.pow(Math.max(0,u-.72)*3.4,2)*2.2,y=(ph<1?ph*2-1:3-ph*2)*10*b9+(u>.72?(u-.72)*26:0),x=((i%2?1:-1)*(5+i%3*2)+3*Math.sin(i))*b9;if(z<42)pkt(x,y,z,1.1,0,0,.12*Math.sin(t*6+i))}}
 // --- the whole thing
 FE.forEach((w,i)=>setW(w,SF?ss(80.75+i*.12,81.2+i*.12,t):0,0,SF?1:0));fan.visible=SF&&t>83.1;if(SF){fan.scale.setScalar(.62);fan.position.set(-17,lp(20,74,back(cl((t-83.2)/.3))),158);fan.rotation.y=2.75;rot.rotation.z=-Math.pow(Math.max(0,t-83.4),1.5)*46;if(t>82.95){const gone=Math.max(0,t-83.62),dn=land(t,83.2,.24,70);for(let i=0;i<190;i++){const a=rnd(i,1)*6.283,r=Math.sqrt(rnd(i,2)),hh=rnd(i,3),x=Math.cos(a)*r*46*(1-.4*hh),y=46+hh*34+dn,z=70+Math.sin(a)*r*26,dl=.10*(x+46)/92,g=Math.max(0,gone-dl);puff(x+g*g*420,y+g*g*60*(rnd(i,7)-.2),z-g*120,(9+7*rnd(i,4))*(1-ss(.1,.6,g)),-1,rnd(i,6))}}}
 if(SH){ME.g.position.set(-17,0,8);FR.g.position.set(17,0,8);ME.g.rotation.y=.3;FR.g.rotation.y=-.3;ME.set('meme',true);FR.set('meme',true);for(let i=0;i<13;i++)wk(t,(i-6)*4.62,0,52+2*Math.sin(i*.5),0,'hold');for(let i=0;i<11;i++)wk(t,(i-5)*4.62,0,40,0,'hold')}
 if(SA){FR.g.position.set(0,7,-2);FR.g.rotation.y=0;FR.set(t>89.46?'old':t>88.5?'dots':t>87.5?'meme':'off',t>87.5);const T0=87.5,y=t<T0?lp(70,7,Math.pow(cl((t-86.1)/1.3),1.3)):0,Y=7+(t<T0?Math.max(0,y-7*ss(87.36,T0,t)):0),ot=ss(88.4,88.75,t);MS.visible=ot<1;MS.scale.setScalar(.8*(1-ot)+.01);MS.position.set(16,Y,20);MS.rotation.set(0,-.25,t<T0?.05*Math.sin(t*3):0);hk=[t<88.3,16,Y+25+Math.pow(Math.max(0,t-87.7),2)*200,20,MS.rotation.z];dust(t,T0,16,7,20,10,26,.8);row(t,13,-40,40,0,58,Math.PI,between(t,87.5,89.4)?'cheer':t>89.46?'idle':'look',8);if(between(t,89.46,89.85))star(V(8,50,12),13*(1-(t-89.46)*2.5),f,14)}
 if(SE){ME.g.position.set(-24,0,48);ME.g.rotation.y=.1;ME.set('old',true);const fall=t>90.45;for(let k=0;k<13;k++)wk(t,-44+k*5.4,0,72+rnd(k,2)*10,rnd(k,3)*6,t>90.4+rnd(k,5)*.3?'lie':'look');}
 hookAt(...hk);if(!(S7&&t>59.9))STP.scale.setScalar(1);
 for(let i=pn;i<PK;i++)for(const o of[pkB,pkS,pkH])o.setMatrixAt(i,hide);for(const o of[pkB,pkS,pkH])o.instanceMatrix.needsUpdate=true;pkB.instanceColor.needsUpdate=true;
 for(let i=crN;i<CN;i++){for(const o of[crB,crH,crK])o.setMatrixAt(i,hide);crA.setMatrixAt(i*2,hide);crA.setMatrixAt(i*2+1,hide)}for(const o of[crB,crH,crK,crA])o.instanceMatrix.needsUpdate=true;
 const cheer=on(t,[[1.42,2.2],[4.35,5.8],[12.1,13.4],[24.2,25.4]])?1:0;city.men.forEach((o,i)=>{const p=i*1.7,j=Math.abs(Math.sin(t*9+p));o.g.position.set(o.x,cheer*j*3,o.z);o.g.rotation.y=o.ry;o.arms[0].rotation.set(0,0,-.15-cheer*2.4);o.arms[1].rotation.set(0,0,.15+cheer*2.4);o.g.visible=(S1&&(t<5.8||t>8))||S5||SA});
 let ci=0;const pv=V(0,0,0);for(const w of wires){let o=w.p,ok=w.hot.visible&&w.u1-w.u0>.05;while(ok&&o){if(!o.visible)ok=false;o=o.parent}if(!ok)continue;const n=Math.max(1,Math.round(w.len/9)),rr=SF?1.9:S7?1.6:1.5;for(let k=0;k<n&&ci<400;k++){const u=(t*46/w.len+k/n)%1;if(u<w.u0||u>w.u1)continue;w.c.getPointAt(u,pv);pv.y+=.7;w.p.localToWorld(pv);put(cur,ci++,true,pv.x,pv.y,pv.z,rr)}}for(;ci<420;ci++)cur.setMatrixAt(ci,hide);cur.instanceMatrix.needsUpdate=true;
 for(let i=0;i<300;i++)chips.setMatrixAt(i,hide);chips.instanceMatrix.needsUpdate=true;
 {const T0=SF?80.9:t>80?87.5:12.1,k=between(t,12.1,13.4)||SF||between(t,87.5,89.4),fw=V(0,0,-1).applyQuaternion(cam.quaternion),rt=V(1,0,0).applyQuaternion(cam.quaternion);for(let i=0;i<240;i++){const u=t-T0-rnd(i,1)*.9,p=cam.position.clone().addScaledVector(fw,45+rnd(i,4)*70).addScaledVector(rt,(rnd(i,2)-.5)*80+Math.sin(u*3+i)*3);put(conf,i,k&&u>0&&t<83,p.x,cam.position.y+(SF?-20:0)+46-u*(26+13*rnd(i,3)),p.z,.9,.9,.9,u*5+i,u*3,i);if(k&&u>0&&t>87)put(conf,i,true,p.x,cam.position.y+46-u*(26+13*rnd(i,3)),p.z,.9,.9,.9,u*5+i,u*3,i)}conf.instanceMatrix.needsUpdate=true}
 pulsesAt(t,main?(dusk>.5?.2:.6):0);
 sun.shadow.normalBias=S7||S9?1.3:SF?2:.25;finish(c,S100?150:S7||S9?170:SF?260:S5?130:110,false);if(S7||S9||SF){const g=c.g;sun.target.position.set(c.p[0]*.4+g[0]*.6,0,lp(c.p[2],g[2],.55));sun.position.copy(sun.target.position).add(V(95,150,85))}}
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

function hud2(t,f){
 const G=(a,b,...q)=>tagAt(t,a,b,...q),GF=(a,b,s,p,ox,oy,fo='900 48px Mont')=>tag(s,p,ox,oy,pop(t,a,b),fo);
 G(6.7,8.0,'سلك نحاس',W0.c.getPointAt(.45).toArray(),-120,-300);
 if(between(t,17.0,21.95))num(fmt(chn(t)),300,190*(t>21.2?1+.12*Math.exp(-(t-21.2)*7):1),t>21.2?'#ff5a4a':YL);
 GF(25.2,27.3,'Switch',[0,28,10],-260,-220,'900 56px Mont');GF(31.4,33.1,'IP',[MC[0].x,MC[0].y+38,MC[0].z],60,-330,'900 60px Mont');
 G(33.7,35.5,'فيلم',reels[1].getWorldPosition(V(0,0,0)).toArray(),220,-330);if(between(t,36.6,38.4))for(let i=0;i<3;i++){const u=(t*.6+i/3)%1,[a,b]=proj(-7,HY+5,150+i*9);big('z',a+40+u*50,b-60-u*150,Math.sin(Math.PI*u),70+40*u,0,false)}
 GF(43.35,44.7,'Packets',[0,24,96],-190,-300,'900 56px Mont');if(between(t,45.0,46.7)){num('≈ '+fmt(lp(1,2000,ss(45.1,45.9,t))),250,170);num('3 MB ÷ 1460 B',392,60,BL)}
 GF(52.95,53.6,'Router',[RP[3][0],30,RP[3][1]],0,-260,'900 56px Mont');bubble(t,54.45,55.55,'رايحة فين؟',640,330,...proj(RP[0][0]+5,RY+15.4,RP[0][1]+12),92);
 if(between(t,57.7,59.8))for(const i of[0,1,2,4]){const[a,b]=proj(RP[i][0],RY+32,RP[i][1]);big('؟',Math.max(80,a),b-30,back(cl((t-57.7-i*.06)/.2)),110,.12*Math.sin(t*6+i))}
 GF(63.45,64.6,'Packet loss',[RP[2][0]+18,14,RP[2][1]+20],-120,-330,'900 54px Mont');GF(65.1,66.2,'TCP',[-20,62,6],-120,-200,'900 60px Mont');GF(66.35,67.5,'ACK',[-46,72,-46],60,-170,'900 60px Mont');GF(68.95,70.1,'Resend',[pcs[HOLE].x,7+OYt+pcs[HOLE].y,6],-230,-330,'900 56px Mont');
 cross(t,72.14,72.62,540,500,330);G(73.6,74.45,'كابل بحري',[1,5,14],-160,-420);GF(74.95,75.8,'Fiber',CX.localToWorld(V(0,42,2)).toArray(),-300,-90,'900 56px Mont');G(76.1,77.15,'شعرة',[-14,52,8],-60,-260);GF(76.2,77.15,'\u206670 µm\u2069',[-14,40,8],-60,60,'900 52px Mont');GF(76.3,77.15,'\u20669 µm\u2069',[15,46,2],90,-330,'900 60px Mont');
 if(between(t,78.6,80.45)){num(fmt(lp(0,2e5,ss(78.6,79.5,t))),300,170);num('km/s',450,110,BL)}
 if(between(t,82.46,83.0))big('الإنترنت',540,330,back(cl((t-82.46)/.2))*cl((83.0-t)/.06),200);cross(t,83.4,83.72,690,720,340);
 if(t>90.4){const k=back(cl((t-90.4)/.28));x.save();x.translate(W/2,330);x.scale(k,k);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#17131f';x.strokeText('Code With D',0,0);x.fillStyle=YL;x.fillText('Code With D',0,0);x.restore()}
}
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
window.DUR=92.5;
window.frame=function(f){const T9=f/FPS,a2=T9>=T2;let t=a2?99:OT(T9);if(a2){drops.visible=false;state2(T9)}else{hideAct2();setState(t)}const rew=t>A0&&t<A1?Math.min(cl((t-A0)/.08),cl((A1-t)/.08)):0;fin.uniforms.uRew.value=rew;fin.uniforms.uF.value=f;fin.uniforms.uSea.value=SEA9;fin.uniforms.uFog.value=FOG9;{let v=0;for(const a of FL)v=Math.max(v,T9<a?ss(a-.13,a,T9):1-ss(a,a+.2,T9));fin.uniforms.uFl.value=v}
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
 if(T9<90.4){x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()}
};
window.ready=true;
