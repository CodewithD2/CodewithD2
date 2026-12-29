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
// ================= A NETWORK FROM ONE CABLE =================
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

function person(p,shirt,s,cap){const skin=M('#e8b080',{amt:.2});const g=grp(p);g.scale.setScalar(s);me(new T.CapsuleGeometry(2.5,4,6,20),shirt,g,0,5,0);const h=grp(g);h.position.y=12.6;me(new T.SphereGeometry(4,32,24),skin,h);const cp=me(new T.SphereGeometry(4.3,28,14,0,7,0,1.45),cap,h,0,.5,-.2);rb(5.4,.7,4,.3,cap,h,0,1.9,4.2);const arms=[-1,1].map(q=>{const a=grp(g);a.position.set(q*3,8,0);me(new T.CapsuleGeometry(.85,4.6,4,12),shirt,a,0,-2.6,0);me(new T.SphereGeometry(1.25,14,12),skin,a,0,-5.8,0);return a}),legs=[-1,1].map(q=>{const a=grp(g);a.position.set(q*1.3,2.4,0);me(new T.CapsuleGeometry(1.05,3.4,4,12),C.navy,a,0,-2.2,0);rb(2.4,1.4,3.6,.5,C.blk,a,0,-4.6,.6);return a});return{g,h,arms,legs}}

// ---------- the picture that has to arrive, whole and in pieces
const memeT=cv(768,900,(x,w,h)=>{x.fillStyle='#ffcf3a';x.fillRect(0,0,w,h);x.fillStyle='#ffb52b';for(let i=0;i<14;i++){x.beginPath();x.moveTo(w/2,430);x.arc(w/2,430,900,i/14*6.283,(i+.5)/14*6.283);x.fill()}
 x.lineWidth=14;x.strokeStyle='#241c30';x.lineJoin='round';x.fillStyle='#8d93b8';for(const s of[-1,1]){x.beginPath();x.moveTo(w/2+s*250,330);x.lineTo(w/2+s*235,110);x.lineTo(w/2+s*70,220);x.closePath();x.fill();x.stroke();x.fillStyle='#f3a6b5';x.beginPath();x.moveTo(w/2+s*215,270);x.lineTo(w/2+s*208,170);x.lineTo(w/2+s*125,225);x.closePath();x.fill();x.fillStyle='#8d93b8'}
 x.beginPath();x.ellipse(w/2,430,270,235,0,0,7);x.fill();x.stroke();x.fillStyle='#fff3dc';x.beginPath();x.ellipse(w/2,545,140,96,0,0,7);x.fill();x.fillStyle='#e76f7f';x.beginPath();x.moveTo(w/2-28,495);x.lineTo(w/2+28,495);x.lineTo(w/2,526);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(w/2,526);x.quadraticCurveTo(w/2+10,586,w/2+92,560);x.stroke();
 x.lineWidth=8;for(const s of[-1,1])for(const q of[-18,14,44]){x.beginPath();x.moveTo(w/2+s*165,540+q*.5);x.lineTo(w/2+s*330,528+q*1.5);x.stroke()}
 x.fillStyle='#17131f';x.beginPath();x.roundRect(w/2-236,330,212,118,[20,20,64,64]);x.roundRect(w/2+24,330,212,118,[20,20,64,64]);x.rect(w/2-40,338,80,24);x.fill();x.fillStyle='#7fd6ff';for(const s of[-190,70]){x.beginPath();x.moveTo(w/2+s,350);x.lineTo(w/2+s+46,350);x.lineTo(w/2+s+14,410);x.lineTo(w/2+s-10,392);x.fill()}
 x.fillStyle='#fff';x.fillRect(0,720,w,180);x.fillStyle='#241c30';x.font='128px Bukra';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText('شغّال عندي!',w/2,806)});
const memeM=M('#ffffff',{amt:.12,map:memeT});
function card(p,w){const h=w*900/768,g=grp(p);rb(w+w*.09,h+w*.09,w*.09,w*.03,C.white,g);const o=me(new T.PlaneGeometry(w,h),memeM,g,0,0,w*.05+.03);o.castShadow=false;g.w=w;return g}
function lab(txt,w,h,bg='#ffd53e',fg='#241c30',font='900 100px Mont',res=512){const H1=Math.round(res*h/w);const o=new T.Mesh(new T.PlaneGeometry(w,h),M('#ffffff',{amt:.1,map:cv(res,H1,(x,a,b)=>{x.fillStyle=bg;x.fillRect(0,0,a,b);x.strokeStyle='#241c30';x.lineWidth=res*.02;x.strokeRect(0,0,a,b);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.direction=/[\u0600-\u06ff]/.test(txt)?'rtl':'ltr';let s=parseInt(font.match(/(\d+)px/)[1]);x.font=font;const k=Math.min(1,a*.9/x.measureText(txt).width,b*.95/s);x.font=font.replace(/\d+px/,Math.floor(s*k)+'px');x.fillText(txt,a/2,b*.53)})}));return o}
// ---------- characters: a phone, a switch, a router, a packet
function phone(p,col,cap,scr='#fff0c9'){const g=grp(p),b=grp(g);b.position.y=5;rb(20,31,4.6,2.8,col,b,0,17,0);const sm=M(scr,{s:.05,amt:.25,em:scr,ei:.10});rb(16.6,24.5,.8,1.2,sm,b,0,18,2.3);rb(5,.8,.5,.2,C.blk,b,0,31.2,2.4);const cp=grp(b);cp.position.set(0,32.6,0);if(cap){me(new T.SphereGeometry(7,32,14,0,7,0,1.5),cap,cp,0,-.6,0).scale.set(1,.72,.72);rb(8.6,.9,6,.4,cap,cp,0,.1,5.6)}
 const arms=[-1,1].map(q=>{const a=grp(b);a.position.set(q*10.4,17,0);me(new T.CapsuleGeometry(1.25,8,6,14),col,a,0,-5,0);me(new T.SphereGeometry(2.1,18,14),C.white,a,0,-10.4,0);return a}),legs=[-1,1].map(q=>{const a=grp(b);a.position.set(q*4.6,2,0);me(new T.CapsuleGeometry(1.35,3.4,6,14),col,a,0,-2.6,0);rb(4.6,2.4,6.4,1,C.blk,a,0,-5.7,1.1);return a});
 return{g,b,arms,legs,sm,cp,pose(t,m,i=0){b.position.y=5;b.rotation.set(0,0,0);legs.forEach(l=>l.rotation.set(0,0,0));const w=.12*Math.sin(t*4+i);if(m==='cheer'){const j=Math.abs(Math.sin(t*9+i));b.position.y=5+j*4;arms[0].rotation.set(0,0,-2.5+w);arms[1].rotation.set(0,0,2.5-w)}else if(m==='hold'){arms[0].rotation.set(-1.25,0,.25);arms[1].rotation.set(-1.25,0,-.25)}else if(m==='shrug'){arms[0].rotation.set(0,0,-1.25+w);arms[1].rotation.set(0,0,1.25-w)}else if(m==='walk'){const s=Math.sin(t*12);legs[0].rotation.x=s*.7;legs[1].rotation.x=-s*.7;arms[0].rotation.set(-s*.7,0,-.25);arms[1].rotation.set(s*.7,0,.25);b.position.y=5+Math.abs(s)*1.4}else{arms[0].rotation.set(0,0,-.32+w*.5);arms[1].rotation.set(0,0,.32-w*.5)}b.rotation.z=.02*Math.sin(t*2.3+i)},face(m,T0,sz=8.2){if(!g.visible)return;const s=g.getWorldScale(V(0,0,0)).x;faces.push([b.localToWorld(V(0,18.5,3)),sz*s,m,T0])}}}
const LEDm=[M('#5dff9b',{em:'#39ff88',ei:1.2,amt:0}),M('#ffb52e',{em:'#ffae12',ei:1.2,amt:0})];
function hub(p){const g=grp(p);rb(38,17,24,3.4,C.teal,g,0,10.5,0);rb(33,3,20,1.2,C.cream,g,0,20,0);const L=[];for(let i=0;i<8;i++){rb(3.3,2.8,1,.4,C.blk,g,-14.4+i*4.1,5,12);L.push(rb(1.5,.8,.6,.2,LEDm[i%2],g,-14.4+i*4.1,7.3,12.1))}for(const q of[-1,1])rb(5,2.4,16,.8,C.blk,g,q*13,1.2,0);return{g,L}}
function router(p,col,s=1){const g=grp(p);g.scale.setScalar(s);const b=grp(g);rb(17,12,12,2.4,col,b,0,9,0);rb(14,1.6,10,.6,C.cream,b,0,15.2,0);for(const q of[-1,1]){rb(4,3,6,.9,C.blk,b,q*4.6,1.5,.6);const a=cyl(.55,.7,10,C.blk,b,q*6,20,-3,12);a.rotation.z=-q*.22;me(new T.SphereGeometry(1.3,16,12),C.red,b,q*7.1,25,-3)}const ar=grp(b);ar.position.y=21;rb(1.2,5,1.2,.3,C.steel2,ar,0,-3,0);rb(2.8,1.5,8,.4,C.yel,ar,0,0,-.5);const h=me(new T.ConeGeometry(3,4.6,4),C.yel,ar,0,0,5.4);h.rotation.set(Math.PI/2,Math.PI/4,0);h.scale.z=.5;return{g,b,ar,s,face(m,T0){faces.push([b.localToWorld(V(0,9.4,6.3)),6.4*g.getWorldScale(V(0,0,0)).x,m,T0])}}}
const PK=150,pkB=new T.InstancedMesh(new RoundedBoxGeometry(6.6,6.6,3.6,3,.8),M('#ffffff',{amt:.35,s:.14}),PK),pkH=new T.InstancedMesh(new RoundedBoxGeometry(5.4,1.7,.6,2,.2),M('#fff6e2',{amt:0}),PK),pcol=['#ff8a2c','#3f8fe0','#2fae9b','#e2503f','#b684e6'].map(c=>new T.Color(c));for(const o of[pkB,pkH]){o.castShadow=true;o.frustumCulled=false;scene.add(o)}for(let i=0;i<PK;i++)pkB.setColorAt(i,pcol[i%5]);
let pn=0;const hm=new T.Matrix4().makeTranslation(0,1.9,2);
function pkt(x,y,z,s,ry=0,col=0,rz=0,ey=true){if(pn>=PK||s<.02)return;dm.position.set(x,y,z);dm.scale.setScalar(s);dm.rotation.set(0,ry,rz);dm.updateMatrix();pkB.setMatrixAt(pn,dm.matrix);pkH.setMatrixAt(pn,dm.matrix.clone().multiply(hm));pkB.setColorAt(pn,pcol[col]);pn++;if(ey){const e=V(0,-.9,1.9).applyMatrix4(dm.matrix);eyes.push([e.x,e.y,e.z,2.3*s,0])}}
// ---------- sets
const mg=(c,a=.6)=>M(c,{s:.06,amt:a}),GR=mg('#8cc46a'),GR2=mg('#6fae5c'),SND=mg('#f3cf9a'),LEAF=[mg('#2fa36b',.5),mg('#237f57',.5)],PAS=['#f58fa8','#7fd6cf','#ffe3b0','#c9a2ea','#ffb27a','#8fc7f2'].map(c=>mg(c,.45));
function house(p,x,z,i,s=1,ry=0){const g=grp(p);g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=ry;rb(26,20,20,1,PAS[i%6],g,0,10,0);const r=me(new T.ConeGeometry(21,13,4),i%2?C.red:C.org2,g,0,26,0);r.rotation.y=Math.PI/4;r.scale.z=.86;rb(5.6,10,1,.6,C.navy,g,-5.5,5,10);rb(7,6.4,.9,.5,mg('#a9e2ef',.1),g,5.5,11,10);rb(8.2,1,1.4,.3,C.white,g,5.5,7.4,10.2);rb(3.4,8,3.4,.4,C.cream,g,7,28,-3);return g}
function tree(p,x,z,s=1){const g=grp(p);g.position.set(x,0,z);g.scale.setScalar(s);cyl(1,1.4,8,C.org2,g,0,4,0,10);me(new T.SphereGeometry(6,18,14),LEAF[0],g,0,12,0);me(new T.SphereGeometry(4.2,16,12),LEAF[1],g,3,16,1);return g}
function palm(p,x,z,q=1,s=1){const g=grp(p);g.position.set(x,0,z);g.scale.setScalar(s);let X=0;for(let k=0;k<7;k++){const c=cyl(1.05-.06*k,1.2-.06*k,5.6,C.org2,g,X,2.6+k*5,0,12);c.rotation.z=-.035*k*q;X+=.17*k*q}for(let k=0;k<9;k++){const a=k/9*6.283,l=grp(g);l.position.set(X,36.5,0);l.rotation.y=a;const o=me(new T.SphereGeometry(7,14,8),LEAF[k%2],l,6.4,-.8,0);o.scale.set(1,.13,.26);o.rotation.z=-.38}return g}
function hills(p,m){for(let i=0;i<9;i++){const o=me(new T.SphereGeometry(60,24,14),m,p,(i-4)*85+(rnd(i,1)-.5)*30,-14,-250-rnd(i,2)*60);o.scale.set(1.2,.5+.45*rnd(i,3),.7)}}
// the street
const HD0=grp();rb(1400,2,1000,0,GR,HD0,0,-1,-200);hills(HD0,GR2);house(HD0,-27,-24,0);house(HD0,27,-24,1);house(HD0,-62,-52,2);house(HD0,60,-54,3);house(HD0,-4,-92,4);house(HD0,42,-110,5);house(HD0,-46,-118,0);for(const[x,z,s]of[[-3,-30,1.1],[-46,-18,1.3],[47,-20,1.2],[14,-60,1.4],[-24,-72,1.5],[72,-90,1.6]])tree(HD0,x,z,s);rb(400,.5,16,0,mg('#e9d2ab'),HD0,0,.1,2);
const ME=phone(HD0,C.org,C.yel),FR=phone(HD0,C.teal,C.red,'#d6f6f1');ME.g.position.set(-15.5,0,0);FR.g.position.set(15.5,0,0);ME.g.scale.setScalar(.9);FR.g.scale.setScalar(.9);
const W0=lw(HD0,[[-9,17,3.6],[-6,11.5,4.4],[-2,8.6,4.8],[2,8.6,4.8],[6,11.5,4.4],[9,17,3.6]],.8);const M0=card(HD0,17);
// a hundred, everyone to everyone
const HN=grp(),HR0=31;rb(1400,2,1000,0,GR,HN,0,-1,-200);const pad=cyl(HR0+6,HR0+6,.8,mg('#2f3c6e'),HN,0,.2,0,96);const hB=new T.InstancedMesh(new RoundedBoxGeometry(1.75,.9,4.6,2,.35),M('#ffffff',{amt:.2}),100),hS=new T.InstancedMesh(new T.BoxGeometry(1.35,.2,3.4),M('#fff0c9',{em:'#fff0c9',ei:.35,amt:0}),100);for(const o of[hB,hS]){o.frustumCulled=false;o.castShadow=true;HN.add(o)}for(let i=0;i<100;i++)hB.setColorAt(i,new T.Color(['#f0762a','#2b9c9a','#d63f2f','#2f78c9','#8a5cc8'][i%5]));
const CHN=4950,chM=new T.InstancedMesh(new T.BoxGeometry(1,.13,.13),M('#ffffff',{amt:0,em:'#ffffff',ei:.06}),CHN);chM.frustumCulled=false;chM.castShadow=false;HN.add(chM);{const L=[];for(let a=0;a<100;a++)for(let b=a+1;b<100;b++)L.push([a,b,rnd(a*7+b,b*3+a)]);L.sort((p,q)=>p[2]-q[2]);const cc=['#ff8a3c','#3fc2b4','#ff5e4a','#5aa8f2','#ffd53e','#fff6e2'].map(c=>new T.Color(c));L.forEach(([a,b],i)=>{const A9=a/100*6.283,B9=b/100*6.283,x0=Math.cos(A9)*HR0,z0=Math.sin(A9)*HR0,x1=Math.cos(B9)*HR0,z1=Math.sin(B9)*HR0;dm.position.set((x0+x1)/2,1.0+i/CHN*1.6,(z0+z1)/2);dm.rotation.set(0,-Math.atan2(z1-z0,x1-x0),0);dm.scale.set(Math.hypot(x1-x0,z1-z0),1,1);dm.updateMatrix();chM.setMatrixAt(i,dm.matrix);chM.setColorAt(i,cc[i%6])})}
// one box in the middle
const SR=grp();rb(1400,2,1000,0,GR,SR,0,-1,-200);cyl(17+34,17+34,.7,mg('#e9d2ab'),SR,0,.1,0,80);const HB=hub(SR),SP=[[-19,33],[19,33],[-33,10],[33,10],[-33,-19],[33,-19],[-14,-42],[14,-42]],SC=[C.org,C.blue,C.red,C.gold,C.white,C.teal,C.blue,C.red],sph=SP.map(([x,z],i)=>{const p=phone(SR,SC[i],i===0?C.yel:i===5?C.red:null,i===5?'#d6f6f1':'#fff0c9');p.g.position.set(x,0,z);p.g.scale.setScalar(.56);const w=lw(SR,[[x*.93,1.4,z*.93+(z>20?-3:3)],[x*.55,1.4,z*.55],[x*.22,1.4,z*.3]],.75);const l=lab('192.168.1.'+(i+2),19,5.2);l.position.set(x,3.4,z+8);SR.add(l);return{p,w,l}});const M1=card(SR,11),M1L=lab('192.168.1.7',13,3.6);M1.add(M1L);M1L.position.set(0,-8.6,1.2);
for(const[x,z,s]of[[-62,-40,1.4],[60,-52,1.5],[-48,-78,1.4],[52,-90,1.6],[0,-84,1.5],[-70,10,1.3]])tree(SR,x,z,s);hills(SR,GR2);
// one wire, one at a time
const LN=grp();rb(1400,2,1000,0,GR,LN,0,-1,-200);rb(17,3,420,.8,C.navy,LN,0,1.5,-120);for(const q of[-1,1])rb(1.8,5.4,420,.6,C.cop,LN,q*9.3,2.7,-120);const stripes=[...Array(30)].map(()=>rb(12,.3,1.6,.1,mg('#4d5f9e'),LN,0,3.1,0));const GT=grp(LN);GT.position.z=50;for(const q of[-1,1])rb(4,38,5,1,C.teal,GT,q*13,19,0);rb(34,9,7,1.6,C.teal,GT,0,38,0);{const l=lab('SWITCH',18,4.6,'#fff6e2');l.position.set(-5,38,3.7);GT.add(l)}const lgR=M('#ff4a3a',{em:'#ff2a1a',ei:0,amt:.1}),lgG=M('#46d67a',{em:'#2aff78',ei:0,amt:.1});for(const[m,x]of[[lgR,8],[lgG,13]]){const o=cyl(2.1,2.1,1.4,m,GT,x,38,3.8,28);o.rotation.x=1.571}
const FLM=grp(LN),flT=cv(1024,512,(x,w,h)=>{x.fillStyle='#241c30';x.fillRect(0,0,w,h);x.fillStyle='#fff6e2';for(let i=0;i<16;i++)for(const y of[22,h-70])x.fillRect(12+i*64,y,38,48);x.fillStyle='#3f8fe0';x.fillRect(0,96,w,h-192);x.fillStyle='#fff';x.font='230px Bukra';x.textAlign='center';x.textBaseline='middle';x.fillText('فيلم',w/2,h*.5)});rb(15,28,52,1.4,C.navy,FLM,0,17.5,0);{const m=M('#ffffff',{amt:.15,map:flT}),a=new T.Mesh(new T.PlaneGeometry(50,26),m);a.position.set(7.62,17.5,0);a.rotation.y=1.571;FLM.add(a);rb(13,24,.8,1,mg('#3f8fe0',.3),FLM,0,17.5,26.1)}
for(const[x,z,s]of[[-34,-20,1.4],[34,-60,1.5],[-40,-90,1.6],[36,-120,1.7],[-32,30,1.2]])tree(LN,x,z,s);house(LN,-46,-52,2);house(LN,44,-100,3);hills(LN,GR2);
// cutting it, and putting it back together
const CT=grp();rb(1400,2,1000,0,GR,CT,0,-1,-200);hills(CT,GR2);house(CT,-44,-50,5);house(CT,46,-60,4);tree(CT,-26,-34,1.3);tree(CT,30,-30,1.2);cyl(32,32,3,C.org2,CT,0,3.4,0,64);cyl(6,9,3,C.blk,CT,0,1,0,32);
const PX=6,PY=7,PS=7,HOLE=20,pcs=[];for(let i=0;i<PX*PY;i++){const c=i%PX,r=Math.floor(i/PX),g=grp(CT),w=PS,h=PS*PX*900/768/PY;rb(w-.12,h-.12,1.8,.35,C.white,g);const G9=new T.PlaneGeometry(w-.3,h-.3),uv=G9.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,(c+uv.getX(k))/PX,1-(r+1-uv.getY(k))/PY);const o=me(G9,memeM,g,0,0,.95);o.castShadow=false;const l=grp(g);l.position.set(0,h/2-1.4,1.5);rb(5,2.3,.6,.3,C.yel,l);const n=lab('#'+(i+1),4.6,2,'#ffd53e','#241c30','900 60px Mont',128);n.position.z=.36;l.add(n);pcs.push({g,l,x:(c-(PX-1)/2)*w,y:((PY-1)/2-r)*h,h})}
const BLD=grp(CT);rb(56,9,.9,.3,C.steel,BLD,0,0,0);rb(56,2.4,2,.6,C.steel2,BLD,0,5,0);rb(16,5,4.4,1.8,C.red,BLD,35,3.4,0);const F2=phone(CT,C.teal,C.red,'#d6f6f1');F2.g.scale.setScalar(.62);F2.g.position.set(0,5,20);const HOLEm=M('#ff4a3a',{em:'#ff2a1a',ei:1,amt:0}),HF=grp(CT);for(const[w,h,x,y]of[[8,.9,0,4],[8,.9,0,-4],[.9,8,4,0],[.9,8,-4,0]])rb(w,h,1,.2,HOLEm,HF,x,y,0);
// networks and the boxes between them
const MP=grp();rb(1400,2,1000,0,SND,MP,0,-1,-200);{const a=cyl(38,38,.5,GR,MP,0,.05,66,72),b=cyl(36,36,.5,GR2,MP,-4,.05,-72,72)}hills(MP,mg('#e0b57c'));const RP=[[0,50],[-27,27],[21,24],[-5,2],[-29,-19],[25,-17],[3,-35],[-8,-56]],RCc=[C.org,C.blue,C.red,C.teal,C.gold,C.blue,C.org,C.teal],RTR=RP.map(([x,z],i)=>{const r=router(MP,RCc[i],.82);r.g.position.set(x,0,z);return r}),ED=[[0,1],[0,2],[1,3],[2,3],[1,4],[3,5],[2,5],[4,6],[5,6],[6,7],[4,7],[3,4]].map(([a,b])=>{const A9=RP[a],B9=RP[b];return{a,b,w:lw(MP,[[A9[0],1.2,A9[1]],[(A9[0]+B9[0])/2+(rnd(a,b)-.5)*5,1.2,(A9[1]+B9[1])/2],[B9[0],1.2,B9[1]]],.85)}});
const RG=[[0,66,33,C.org],[-4,-72,31,C.teal]].map(([x,z,r,m])=>{const o=me(new T.TorusGeometry(r,1.1,12,80),m,MP,x,1.2,z);o.rotation.x=1.571;return o});const NEARH=[];for(const[x,z,i,s]of[[-19,78,0,.62],[18,80,3,.62],[24,60,1,.5],[-23,-82,2,.62],[17,-84,5,.62],[-28,-64,4,.5],[2,-94,1,.6]]){const h=house(MP,x,z,i,s);if(z>50)NEARH.push(h)}for(const[x,z,s]of[[-46,8,26],[-58,-12,18],[50,2,20]]){const o=me(new T.ConeGeometry(s*.72,s*.8,4),mg('#e9b96e'),MP,x,s*.38,z);o.rotation.y=.6}for(const[x,z]of[[44,40],[-44,42],[40,-40],[-50,-44]]){const g=grp(MP);g.position.set(x,0,z);cyl(1.6,1.6,11,LEAF[1],g,0,5.5,0,12);cyl(1,1,5,LEAF[1],g,3,7,0,10);rb(3,1.6,1.6,.5,LEAF[1],g,1.8,5,0)}
const Y3=phone(MP,C.org,C.yel),F3=phone(MP,C.teal,C.red,'#d6f6f1');Y3.g.scale.setScalar(.42);F3.g.scale.setScalar(.42);Y3.g.position.set(-14,0,62);const BAG=grp(F3.b);rb(8,9,4,1.2,C.org2,BAG,15,1,0);rb(4,1,1,.3,C.blk,BAG,15,6.4,0);
// the planet
const EV=[[[-17,15],[-6,36],[11,37],[33,31],[43,12],[51,11],[40,-15],[33,-27],[19,-35],[12,-17],[9,4],[-8,5]],[[-10,37],[-9,43],[-1,44],[-5,48],[4,52],[8,57],[5,61],[20,70],[40,67],[60,69],[90,76],[140,73],[179,68],[162,60],[140,54],[134,44],[122,40],[121,30],[108,20],[106,10],[100,14],[92,22],[80,14],[77,8],[72,20],[60,25],[50,30],[57,20],[44,13],[35,29],[35,37],[27,38],[23,37],[18,41],[15,38],[8,44],[0,40]],[[-168,66],[-130,70],[-95,69],[-80,63],[-64,60],[-56,52],[-66,45],[-75,38],[-81,26],[-90,30],[-97,24],[-88,16],[-78,8],[-95,15],[-106,22],[-117,32],[-124,42],[-132,55],[-155,58]],[[-78,8],[-60,9],[-50,0],[-35,-7],[-40,-20],[-55,-34],[-66,-46],[-70,-54],[-74,-42],[-71,-18],[-81,-5]],[[114,-22],[130,-12],[142,-11],[153,-27],[147,-39],[131,-32],[115,-34]],[[-50,61],[-24,70],[-20,80],[-60,80],[-54,68]],[[-5,51],[0,52],[-3,58],[-6,57]],[[131,33],[140,37],[143,44],[139,36]],[[96,4],[106,-6],[119,-8],[118,5],[108,2]]];
const wT=cv(2048,1024,(x,w,h)=>{x.fillStyle='#3a8fc9';x.fillRect(0,0,w,h);x.fillStyle='#f3efe2';x.fillRect(0,h*.93,w,h*.07);x.fillRect(0,0,w,h*.035);for(const p of EV){x.beginPath();p.forEach(([a,b],i)=>{const X=(a+180)/360*w,Y=(90-b)/180*h;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();x.lineJoin='round';x.lineWidth=16;x.strokeStyle='#f1d79c';x.stroke();x.fillStyle='#7cbf62';x.fill()}});
const PL0=grp(),PLG=mg('#5a4a86');const PLB=rb(1400,2,1000,0,GR,PL0,0,-1,-200);hills(PL0,GR2);const GLB=grp(PL0);GLB.position.set(0,50,0);const GR0=30;me(new T.SphereGeometry(GR0,96,64),M('#ffffff',{map:wT,s:.08,amt:.35}),GLB);const ll=(lo,la,r=GR0)=>{const p=(lo+180)*Math.PI/180,q=la*Math.PI/180;return[-Math.cos(p)*Math.cos(q)*r,Math.sin(q)*r,Math.sin(p)*Math.cos(q)*r]};
const seaW=lw(GLB,[[30,31.5],[22,34],[11,37.6],[-6,36],[-20,39],[-40,42],[-58,42],[-73,40.6]].map(a=>ll(a[0],a[1],GR0+.35)),.42);
const CI=[[30,31],[2,48],[-74,40.7],[-122,37],[-46,-23],[37,-1],[18,-33],[55,25],[73,19],[104,1],[140,36],[151,-34],[-99,19],[13,52],[28,41],[-4,40],[3,6],[100,14],[-70,-33],[37,55]],NT=[[0,1],[0,14],[0,7],[1,13],[1,15],[2,1],[2,3],[2,12],[2,4],[15,4],[0,5],[5,6],[7,8],[8,9],[9,17],[9,11],[10,9],[3,10],[4,18],[16,15],[16,6],[14,19],[13,19],[3,12]].map(([a,b])=>{const A9=V(...ll(...CI[a],1)),B9=V(...ll(...CI[b],1)),P=[];const d=A9.angleTo(B9);for(let k=0;k<=8;k++){const u=k/8,v=A9.clone().multiplyScalar(Math.sin((1-u)*d)).add(B9.clone().multiplyScalar(Math.sin(u*d))).normalize().multiplyScalar(GR0+.3+Math.sin(u*Math.PI)*d*3.6);P.push([v.x,v.y,v.z])}return lw(GLB,P,.3)}),NB=CI.map(c=>{const p=ll(...c,GR0+.2);return me(new T.SphereGeometry(.95,16,12),hotM,GLB,...p)});
const F4=phone(GLB,C.teal,C.red,'#d6f6f1');F4.g.scale.setScalar(.24);const SAT=grp(PL0);rb(7,9,7,1,C.gold,SAT);for(const q of[-1,1]){rb(4,1,1,.2,C.steel,SAT,q*5,0,0);rb(15,7.4,.8,.3,C.blue,SAT,q*14.4,0,0);for(const k of[-1,0,1])rb(.5,7.4,1,.1,C.white,SAT,q*14.4+k*4,0,.1)}{const d=me(new T.SphereGeometry(5,28,12,0,7,0,1.1),C.white,SAT,0,-6,2);d.rotation.x=2.6}
const CLD=grp(PL0),clM=M('#ffffff',{amt:.3,em:'#ffffff',ei:.12});for(const[x,y,r]of[[0,0,14],[-15,-3,10],[15,-3,10.5],[-7,7,10],[8,8,9.5],[-24,-6,6],[24,-6,6.5]]){const o=me(new T.SphereGeometry(r,30,22),clM,CLD,x,y,0);o.scale.z=.7}
const RN=10,RR=[...Array(RN)].map((_,i)=>{const a=(i+.5)/RN*6.283,r=router(PL0,[C.org,C.teal,C.red,C.blue,C.gold][i%5],.74);r.a=a;r.g.position.set(Math.cos(a)*35,0,Math.sin(a)*36);r.ar.visible=false;return r}),HA=[...Array(RN)].map(()=>{const o=cyl(.95,.95,1,C.white,PL0,0,0,0,14);return o});
// the sea floor, the cable, the glass
const OC=grp(),bkT=cv(16,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6fd3e8');g.addColorStop(.45,'#2f8fc4');g.addColorStop(1,'#1a3f7c');x.fillStyle=g;x.fillRect(0,0,w,h)}),bkM=M('#000000',{amt:0});bkM.emissive=new T.Color('#ffffff');bkM.emissiveMap=bkT;bkM.emissiveIntensity=.8;const BK=me(new T.PlaneGeometry(1500,1100),bkM,X2,0,0,-330);BK.castShadow=BK.receiveShadow=false;
const sbd=mg('#5f8fa8',.8);rb(1400,2,1000,0,sbd,OC,0,-1,-200);for(let i=0;i<14;i++){const o=me(new T.SphereGeometry(6+rnd(i,1)*12,16,10),i%2?mg('#4a6f92'):mg('#577fa0'),OC,(i%2?1:-1)*(26+rnd(i,2)*70),0,60-i*22);o.scale.y=.6}const WD=[];for(let i=0;i<22;i++){const g=grp(OC);g.position.set((i%2?1:-1)*(12+rnd(i,3)*44),0,52-i*11);for(let k=0;k<3;k++){const o=me(new T.ConeGeometry(1.1,12+rnd(i,k)*12,8),LEAF[k%2],g,k*2.6-2.6,7,rnd(k,i)*3);o.scale.z=.4}WD.push(g)}for(let i=0;i<8;i++){const g=grp(OC);g.position.set((i%2?-1:1)*(15+rnd(i,6)*24),0,40-i*20);for(let k=0;k<5;k++){const c=cyl(.7,1,8+rnd(i,k)*5,i%3?C.red:C.org,g,(k-2)*1.5,4,rnd(k,i+4)*2,8);c.rotation.z=-(k-2)*.28}}
const CB=me(new T.TubeGeometry(new T.CatmullRomCurve3([V(8,2.6,90),V(-4,2.6,40),V(4,2.8,-10),V(-6,2.6,-80),V(6,2.6,-170),V(0,2.6,-300)]),160,2.7,18),C.blk,OC);const CBs=[...Array(9)].map((_,i)=>null);const FS=[...Array(12)].map((_,i)=>{const g=grp(OC),m=[C.org,C.yel,PAS[0],C.red][i%4];const b=me(new T.SphereGeometry(3,22,16),m,g);b.scale.set(1.5,1,.55);const tl=me(new T.ConeGeometry(2.4,3.6,4),m,g,-5.6,0,0);tl.rotation.z=-1.571;tl.scale.z=.35;return g});const BB=new T.InstancedMesh(new T.SphereGeometry(1,14,10),M('#d6f6ff',{em:'#c8f2ff',ei:.5,amt:0}),60);BB.frustumCulled=false;X2.add(BB);
const CX=grp();CX.position.set(-7,22,0);CX.rotation.z=-.62;const ax=(a,h,m,y,n=48)=>cyl(a,a,h,m,CX,0,y,0,n);ax(13,40,C.blk,-20);for(let i=0;i<22;i++){const a=i/22*6.283,c=cyl(1.35,1.35,52,C.steel,CX,Math.cos(a)*10.4,-15,Math.sin(a)*10.4,12)}ax(8.4,58,C.cop,-11);ax(6,64,C.cream,-7);const gls=M('#bff3ff',{em:'#7fe9ff',ei:.7,amt:0}),fib=[];for(let i=0;i<7;i++){const a=i/6*6.283,r=i<6?2.9:0,o=cyl(.55,.55,24,gls,CX,Math.cos(a)*r,34,Math.sin(a)*r,14);fib.push(o)}
const HX=grp();const hrM=mg('#5b3a26',.9);{const o=cyl(8,8,150,hrM,HX,-14,30,0,40);for(let i=0;i<16;i++){const r=cyl(8.7,8.1,3.4,mg('#6d4730',.9),HX,-14,-36+i*8.6,0,40);r.rotation.z=.10*Math.sin(i*2.1)}}const shM=mg('#a9dcec',.15);shM.side=T.DoubleSide;me(new T.CylinderGeometry(12.5,12.5,150,48,1,true,1.571,3.1416),shM,HX,15,30,0);const coM=M('#fff3b8',{em:'#ffd23c',ei:1.4,amt:0});cyl(1.0,1.0,150,coM,HX,15,30,0,20);
const FB=grp(),fbM=M('#7cc9e6',{s:.05,amt:.15,em:'#2f8fd0',ei:.25});fbM.side=T.BackSide;me(new T.CylinderGeometry(22,22,700,40,1,true),fbM,FB,0,0,-250).rotation.x=1.571;const RI=[...Array(16)].map(()=>me(new T.TorusGeometry(21.4,.7,10,48),gls,FB)),ST9=new T.InstancedMesh(new T.BoxGeometry(.35,.35,1),M('#fff3b8',{em:'#ffe27a',ei:1.4,amt:0}),90);ST9.frustumCulled=false;FB.add(ST9);
// far away
const BC=grp();rb(1400,2,560,0,SND,BC,0,-1,60);const SEA=rb(1600,1,900,0,M('#3aa3cf',{s:.3,amt:.3}),BC,0,-.6,-480);palm(BC,-22,-12,1,1.15);palm(BC,27,-26,-1,1.3);palm(BC,-40,-34,-1,1.2);{const l=lab('أمريكا',26,9,'#1c7f5c','#fff','90px Bukra');l.position.set(21,24,-7);BC.add(l);rb(27.6,10.4,1,1,C.white,BC,21,24,-7.7);for(const q of[-1,1])cyl(.7,.7,22,C.steel2,BC,21+q*9,10,-8.6,10)}{const um=grp(BC);um.position.set(-20,0,-6)}const F5=phone(BC,C.teal,C.red,'#d6f6f1');F5.g.position.set(-5,0,0);const M5=card(BC,15);const crab=grp(BC);me(new T.SphereGeometry(2.6,18,12),C.red,crab).scale.set(1.3,.7,1);for(const q of[-1,1]){me(new T.SphereGeometry(1.2,12,10),C.red,crab,q*4.4,1.4,1.4);for(let k=0;k<3;k++){const c=cyl(.3,.3,3,C.red,crab,q*3.4,-1,k*1.3-1.2,8);c.rotation.z=q*.9}}
// ---------- clock and cameras
const T2=-1,OT=t=>t;
const K3=[{t:-1,d:.01,p:[-28,27,92],g:[-8,15,0],dp:[14,2,-6],dg:[0,0,0],f:46},
 {t:1.62,d:.42,p:[10,34,146],g:[0,15,0],dp:[-8,-2,-10],dg:[0,0,0],f:46},
 {t:4.3,d:.4,p:[-26,28,96],g:[-11,17,0],dp:[10,0,-6],dg:[3,0,0],f:46},
 {t:5.95,d:.42,p:[-14,28,140],g:[0,14,0],dp:[14,0,-14],dg:[0,0,0],f:46},
 {t:9.8,d:.45,p:[18,30,138],g:[0,14,0],dp:[-10,0,-10],dg:[0,0,0],f:46},
 {t:12.35,d:.4,p:[28,28,92],g:[12,17,0],dp:[-8,0,-6],dg:[0,0,0],f:46},
 {t:13.45,d:.26,p:[-18,26,64],g:[-15,17,0],dp:[2,0,-6],dg:[0,0,0],f:44},
 {t:14.8,d:.42,p:[-26,100,118],g:[0,0,10],dp:[20,14,-20],dg:[0,0,0],f:46},
 {t:18.7,d:.5,p:[10,124,90],g:[0,0,9],dp:[-10,-6,-6],dg:[0,0,0],f:46},
 {t:21.75,d:.42,p:[-20,96,186],g:[0,4,8],dp:[20,8,-12],dg:[0,0,0],f:46},
 {t:27.75,d:.42,p:[22,44,112],g:[0,16,4],dp:[-16,0,-10],dg:[0,0,0],f:46},
 {t:30.45,d:.42,p:[0,112,172],g:[0,2,6],dp:[6,2,-6],dg:[0,0,0],f:46},
 {t:33.2,d:.42,p:[70,58,140],g:[-7,10,24],dp:[-8,-6,-8],dg:[0,0,-4],f:46},
 {t:36.3,d:.42,p:[34,34,52],g:[-2,10,-14],dp:[-4,-2,-2],dg:[0,0,-6],f:46},
 {t:38.5,d:.44,p:[-16,42,150],g:[0,28,0],dp:[14,0,-14],dg:[0,0,0],f:46},
 {t:41.0,d:.42,p:[8,46,62],g:[-3,37,0],dp:[-6,0,-10],dg:[0,0,0],f:44},
 {t:42.85,d:.42,p:[68,62,140],g:[-6,8,22],dp:[-12,-8,-8],dg:[0,0,-6],f:46},
 {t:46.55,d:.44,p:[-20,112,150],g:[0,0,24],dp:[18,14,-18],dg:[0,0,2],f:48},
 {t:50.35,d:.44,p:[14,150,112],g:[0,0,7],dp:[-14,-6,-6],dg:[0,0,-2],f:48},
 {t:53.6,d:.44,p:[34,34,98],g:[17,11,24],dp:[-8,-4,-10],dg:[2,0,0],f:46},
 {t:55.45,d:.46,p:[12,106,116],g:[2,0,10],dp:[-10,10,-10],dg:[-2,0,-6],f:48},
 {t:57.0,d:.5,p:[-16,118,96],g:[0,0,9],dp:[14,8,-4],dg:[0,0,0],f:48},
 {t:59.72,d:.4,p:[34,34,68],g:[25,11,-17],dp:[-10,-2,-12],dg:[0,0,0],f:46},
 {t:62.55,d:.3,p:[20,26,44],g:[24,12,-17],dp:[-2,2,6],dg:[0,0,0],f:48},
 {t:64.65,d:.42,p:[-14,50,176],g:[0,37,0],dp:[14,0,-10],dg:[0,0,0],f:46},
 {t:67.6,d:.42,p:[14,54,132],g:[1,46.5,0],dp:[-10,0,-10],dg:[0,0,0],f:46},
 {t:70.1,d:.42,p:[-10,60,146],g:[0,44,0],dp:[14,4,-10],dg:[0,0,0],f:46},
 {t:72.9,d:.4,p:[20,34,86],g:[0,8,-6],dp:[-14,-16,-18],dg:[0,0,-10],f:50},
 {t:74.4,d:.42,p:[-22,34,142],g:[2,26,0],dp:[20,4,-24],dg:[2,2,0],f:46},
 {t:75.75,d:.42,p:[8,34,124],g:[0,30,0],dp:[-6,-2,-12],dg:[0,0,0],f:46},
 {t:77.1,d:.42,p:[4,2,60],g:[0,0,-60],dp:[-8,-3,-10],dg:[0,0,0],f:62},
 {t:80.35,d:.44,p:[16,56,168],g:[0,40,0],dp:[-14,4,-10],dg:[0,0,0],f:46},
 {t:82.95,d:.4,p:[-12,58,150],g:[0,46,0],dp:[8,0,-6],dg:[0,0,0],f:46},
 {t:84.1,d:.44,p:[18,50,180],g:[0,34,0],dp:[-18,6,-8],dg:[0,0,0],f:46},
 {t:85.95,d:.42,p:[-20,34,128],g:[0,16,0],dp:[14,-2,-14],dg:[0,0,0],f:46},
 {t:88.45,d:.4,p:[8,28,94],g:[2,16,0],dp:[-6,0,-6],dg:[0,0,0],f:46},
 {t:89.95,d:.42,p:[-24,27,84],g:[-15,21,0],dp:[8,0,8],dg:[0,2,0],f:46}];
let SEA9=0,eyes=[],faces=[];function hideAct2(){}
const on=(t,L)=>L.some(([a,b])=>t>=a&&t<b),arc=(A9,B9,u,H)=>V(lp(A9[0],B9[0],u),lp(A9[1],B9[1],u)+Math.sin(Math.PI*u)*H,lp(A9[2],B9[2],u));
const mood=(t,L)=>{let r=L[0];for(const q of L)if(t>=q[0])r=q;return[r[1],r[0]]};
const pile=[...Array(64)].map((_,k)=>{const a=rnd(k,1)*6.283,r=9+rnd(k,2)*13;let x=Math.cos(a)*r,z=Math.sin(a)*r*.8,y=3+Math.max(0,(22-r)*1.15*rnd(k,3));if(z>2&&Math.abs(x)<9){z=8+rnd(k,4)*8;y=3}return[x,y,z,60.55+k*.032]});
function flat(p,q){p.position.copy(q)}
function state2(t){
 U.time.value=t;puffL.length=0;aN=0;eyes=[];faces=[];pn=0;const f=Math.round(t*FPS);
 let sh=0;const hit=(a,k,d=7)=>{if(t>a)sh+=k*Math.exp(-(t-a)*d)};for(const[a,k]of[[4.4,.5],[6.9,.8],[11.95,.4],[12.55,.5],[13.62,1],[21.28,1],[24.12,1.8],[30.75,.4],[35.65,1.3],[39.58,1],[39.82,1],[40.06,1],[53.0,1.1],[55.6,.6],[60.0,.9],[63.22,1],[63.6,1],[69.25,1.1],[72.18,1.2],[80.88,1.2],[82.5,1.3],[83.2,1],[83.72,1.2],[89.48,1.4]])hit(a,k);if(between(t,61,63.6))sh+=.12*ss(61,63,t);if(between(t,77.3,80.6))sh+=.14;
 const c=camAt(K3,t);cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;cam.up.set(Math.sin(t*1.3)*.010,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(const o of[water,rig,ice,drops,city.G,pulse])o.visible=false;
 const v={HD0:t<15.0||t>=90.15,HN:on(t,[[15.0,21.95]]),SR:on(t,[[21.95,33.4]]),LN:on(t,[[33.4,38.72],[43.05,46.77]]),CT:on(t,[[38.72,43.05],[64.86,70.3]]),MP:on(t,[[46.77,64.86]]),PL:on(t,[[70.3,73.1],[80.57,86.15]]),OC:on(t,[[73.1,74.6]]),CX:on(t,[[74.6,75.95]]),HX:on(t,[[75.95,77.3]]),FB:on(t,[[77.3,80.57]]),BC:on(t,[[86.15,90.15]])};
 HD0.visible=v.HD0;HN.visible=v.HN;SR.visible=v.SR;LN.visible=v.LN;CT.visible=v.CT;MP.visible=v.MP;PL0.visible=v.PL;OC.visible=v.OC;CX.visible=v.CX;HX.visible=v.HX;FB.visible=v.FB;BC.visible=v.BC;const sea=v.OC||v.CX||v.HX;BK.visible=sea;SEA9=sea||v.FB?1:0;
 const dusk=v.FB?.9:between(t,70.3,73.1)?.95:between(t,46.7,65)?.75*ss(57.1,57.6,t)*(1-ss(59.4,59.9,t)):t>90.15?.55:0;skyU.uDusk.value=dusk;U.power.value=1;sun.color.set(sea?'#a8e6ff':'#ffe2ae').lerp(new T.Color('#8f86ff'),dusk);sun.intensity=lp(sea?2.0:2.75,.8,dusk);hemi.intensity=v.FB?3.4:lp(1.35,.75,dusk);if(between(t,70.3,73.1)){sun.intensity=1.9;hemi.intensity=1.5;sun.color.set('#ffd9c8')}if(v.FB)sun.color.set('#dff4ff');U.heat.value=.1;pl.intensity=0;
 HD.forEach(h=>h.visible=false);skinM.emissiveIntensity=0;
 // --- two phones, one cable
 if(v.HD0){const end=t>90;const m1=end?['huh',90.2]:mood(t,[[-1,'happy'],[1.75,'look'],[2.4,'huh'],[4.38,'happy'],[8.0,'look'],[11.7,'happy'],[13.62,'huh']]),m2=mood(t,[[-1,'look'],[2.3,'huh'],[5.4,'look'],[8.6,'happy'],[10.15,'look'],[12.5,'happy'],[13.62,'look']]);
  ME.pose(t,end?'shrug':t<1.7?'hold':t<4.3?'shrug':t<5.6?'cheer':between(t,11.6,13.4)?'cheer':'idle');FR.pose(t,between(t,12.3,13.5)?'cheer':between(t,2.4,4.2)?'shrug':'idle',2);FR.g.visible=!end;
  setW(W0,end?0:ss(6.25,6.95,t),0,between(t,8.5,10.05)?ss(8.5,8.85,t):0);
  const w=W0.c;let ok=t<1.75||between(t,11.55,13.4),k=1;if(t<1.75){M0.position.set(-.5,23+1.2*Math.sin(t*5),6);M0.rotation.set(0,-.1,.05*Math.sin(t*4));k=back(cl(t/.25+.75))*.86*(1-ss(1.6,1.75,t))}else if(ok){const u=ss(11.65,12.3,t),p=w.getPointAt(u);M0.position.set(p.x,p.y+7+6*Math.sin(Math.PI*u),p.z+5);M0.rotation.set(0,0,.25*Math.sin(Math.PI*u*2));k=lp(.35,.55,Math.sin(Math.PI*u))+.25*ss(12.3,12.55,t);if(u>=1){const q=ss(12.3,12.5,t);M0.position.set(lp(M0.position.x,13,q),lp(M0.position.y,10.5,q),lp(M0.position.z,13,q))}}M0.visible=ok&&k>.02;M0.scale.setScalar(Math.max(.01,k));
  X2.updateMatrixWorld(true);ME.face(...m1);if(!end)FR.face(...m2);if(between(t,6.92,7.3))star(V(0,9,6),16*(1-(t-6.92)*2.6),f,14);if(between(t,12.3,12.7))star(V(13,14,14),20*(1-(t-12.3)*2.4),f,14)}
 // --- a hundred of them
 if(v.HN){for(let i=0;i<100;i++){const T0=15.05+rnd(i,5)*1.1,q=back(cl((t-T0)/.22)),a=i/100*6.283;put(hB,i,t>T0,Math.cos(a)*(HR0+2.4),1.1,Math.sin(a)*(HR0+2.4),q,q,q,0,-a+1.571,0);put(hS,i,t>T0,Math.cos(a)*(HR0+2.4),1.62,Math.sin(a)*(HR0+2.4),q,q,q,0,-a+1.571,0)}hB.instanceMatrix.needsUpdate=hS.instanceMatrix.needsUpdate=true;chM.count=chn(t)}
 // --- one box in the middle
 if(v.SR){HB.g.position.y=land(t,24.12,.36,90);HB.g.visible=t>23.7;HB.L.forEach((o,i)=>o.visible=t>25&&rnd(i,Math.floor(t*7))>.35);const lt=t>30.6;
  sph.forEach((s,i)=>{const T0=24.85+i*.2;setW(s.w,ss(T0,T0+.35,t),0,between(t,T0+.2,T0+.7)?1:i===0&&between(t,28.0,28.75)?1:i===5&&between(t,32.35,33.2)?1:0);s.p.pose(t,between(t,26.4,27.3)?'cheer':between(t,29.3,30.6)&&i!==0?(i%2?'shrug':'cheer'):'idle',i*1.7);const T1=31.0+i*.13,k=back(cl((t-T1)/.2));s.l.visible=t>T1;s.l.scale.setScalar(Math.max(.01,k));s.l.quaternion.copy(cam.quaternion)});
  const you=[SP[0][0],14,SP[0][1]+4],top=[0,33,3],fr=[SP[5][0]-1,30,SP[5][1]+1];let p=null,k=1;if(between(t,27.95,28.75))p=arc(you,top,ss(28.0,28.7,t),10);else if(between(t,28.75,32.4))p=V(top[0]+1.5*Math.sin(t*3),top[1]+Math.sin(t*4),top[2]);else if(t>=32.4)p=arc(top,fr,ss(32.4,33.0,t),12);M1.visible=!!p;if(p){M1.position.copy(p);M1.rotation.set(-.25,.2*Math.sin(t*2),.06*Math.sin(t*5));M1.scale.setScalar(t>32.9?.9:1.15)}M1L.visible=t>30.9;
  X2.updateMatrixWorld(true);sph.forEach((s,i)=>s.p.face(t>32.95&&i===5?'happy':between(t,29.3,30.7)?'look':'happy',i===5&&t>32.95?32.95:22));if(t>23.95){const m=mood(t,[[20,'happy'],[28.75,'huh'],[30.75,'look'],[32.3,'happy']]);faces.push([HB.g.localToWorld(V(0,13.4,12.3)),8.4,m[0],m[1]])}
  if(between(t,24.12,24.8)){const u=(t-24.12)/.68;for(let i=0;i<22;i++){const q=i/22*6.283;puff(Math.cos(q)*(20+u*18),2+u*3,Math.sin(q)*(14+u*16),(2+2.4*rnd(i,3))*Math.sin(Math.PI*u),-1,rnd(i,6))}}}
 // --- one wire
 if(v.LN){const jam=t<40,mv=jam?(t<35.65?(t-33.4)*16:36):t*46;stripes.forEach((o,i)=>o.position.z=((i*8+mv)%240+240)%240-180);lgR.emissiveIntensity=jam&&t>35.65?1.3:.0;lgG.emissiveIntensity=jam&&t>35.65?0:1.3;FLM.visible=jam;
  if(jam){const z=lp(12,24,ss(33.2,35.6,t))+.3*Math.sin(t*3)*(t>35.65?1:0);FLM.position.set(0,2.6,z);X2.updateMatrixWorld(true);faces.push([FLM.localToWorld(V(0,18,26.6)),6.4,t>35.65?'huh':'happy',t>35.65?35.65:33.4]);for(let i=0;i<9;i++){const zz=Math.min(z-35-i*9.6,((t-33.4)*30-60)-i*9.6+30),b=t>36&&i<8?Math.abs(Math.sin(t*5+i*1.3))*.7:0;const s=1.25;pkt(0,7.2+b,zz,s,0,[0,2,3,4,0,2,4,3,2][i],0,false);const p=V(0,6.4+b,zz+2.6);if(i<7&&i>=(t<36.5?3:2))faces.push([p,4.2,t<35.7?'look':['tired','sleep','tired','worry','sleep','tired'][i],35.7+i*.12])}}
  else{const n=22;for(let i=0;i<n;i++){const z=((i*9.4+(t-43)*46)%206.8)-150;pkt(0,7+.5*Math.abs(Math.sin(t*10+i)),z,1.15,0,t>44.5?[0,0,1,0,2,0,0,1][i%8]:[0,1,2][i%3],0,z>-90&&z<4)}}}
 // --- cut up, and put back together
 if(v.CT){const cutT=t<50,oy=cutT?33:52;const k=cutT?1+.34*back(cl((t-39.62)/.5)):1;BLD.visible=between(t,39.2,40.4);if(BLD.visible){const L=[[39.58,12],[39.82,0],[40.06,-12]];let y=70,a=0;for(const[T0,yy]of L)if(t>T0-.16&&t<T0+.10){y=lp(66,oy+yy,cl((t-T0+.16)/.14))}BLD.visible=y<69;BLD.position.set(0,y,7);BLD.rotation.z=a}
  F2.g.visible=!cutT;F2.pose(t,t>69.25?'cheer':between(t,67.6,69)?'shrug':'idle');const sr=[...Array(42).keys()];
  pcs.forEach((p,i)=>{let X=p.x*k,Y=oy+p.y*k,Z=1,rz=0,s=1,vis=true;if(cutT){if(t>39.62){Z=1+1.6*rnd(i,3)*cl((t-39.62)*3);rz=.05*Math.sin(t*3+i)*cl((t-39.62)*3)}}else{const T1=i===HOLE?69.22:65.0+((i*17)%42)*.052,u=cl((t-T1+.42)/.42);vis=u>0;const e=ss(0,1,u);X=lp(46+rnd(i,2)*10,p.x,e);Y=lp(92+rnd(i,4)*10,oy+p.y,e)+Math.sin(Math.PI*e)*8;Z=lp(30,1,e);rz=(1-e)*5}p.g.visible=vis;p.g.position.set(X,Y,Z);p.g.rotation.z=rz;const tk=cutT?back(cl((t-41.62-i*.012)/.2)):i===HOLE?1-cl((t-69.55)/.2):1-cl((t-65.25-((i*17)%42)*.052)/.18);p.l.visible=(cutT?t>41.62+i*.012:true)&&tk>.02;p.l.scale.setScalar(Math.max(.01,tk))});
  HF.visible=between(t,67.65,69.22)&&Math.floor(t*6)%2===0;HF.position.set(pcs[HOLE].x,oy+pcs[HOLE].y,1.4);
  if(!cutT)for(let i=0;i<42;i++){if(i===HOLE)continue;const u=(t-65.02-((i*17)%42)*.052)/.55;if(u>0&&u<1)pkt(lp(pcs[i].x,54,u),oy+pcs[i].y+u*26+Math.sin(u*3.14)*6,6+u*18,.42*(1-u*.4),0,2,0,false)}
  X2.updateMatrixWorld(true);if(!cutT){const m=mood(t,[[64,'happy'],[67.65,'worry'],[69.25,'happy']]);F2.face(m[0],m[1])}if(cutT)for(const T0 of[39.58,39.82,40.06])if(between(t,T0,T0+.25))star(V((rnd(f,3)-.5)*30,oy+(T0<39.7?12:T0<39.9?0:-12),6),14*(1-(t-T0)*3.6),f,12);if(between(t,69.22,69.7))star(V(pcs[HOLE].x,oy+pcs[HOLE].y,6),20*(1-(t-69.22)*2),f,16)}
 // --- networks joined
 if(v.MP){const wire0=ss(50.7,51.9,t),dark=between(t,57.3,59.9);RTR.forEach((r,i)=>{const T0=i===0||i===7?0:52.55+i*.09;r.g.visible=t>T0-.3&&!(t>59.92&&(i===2||i===0));r.g.position.y=T0?land(t,T0+.2,.3,80):0;const nx={0:2,2:3,3:5,5:6,6:7,1:3,4:6,7:6}[i],A9=RP[i],B9=RP[nx],aim=Math.atan2(B9[0]-A9[0],B9[1]-A9[1]);r.ar.rotation.y=(i===2&&between(t,54.2,55.55))?t*9:aim+.12*Math.sin(t*4+i);r.b.rotation.z=i===5&&between(t,61,63.7)?.07*Math.sin(t*34):0;r.b.scale.setScalar(1)});
  const hop=[[53.55,54.15,0,2],[55.6,56.1,2,3],[56.2,56.65,3,5],[56.72,57.15,5,6],[57.2,57.55,6,7]];ED.forEach((e,i)=>{let h=0;for(const[a,b,x0,x1]of hop)if((e.a===x0&&e.b===x1||e.a===x1&&e.b===x0)&&between(t,a-.05,b+.25))h=1;if(dark)h=e.a===3&&e.b===5?1:0;const g=e.a===0||e.b===7&&e.a===6?ss(50.7+i*.03,51.3+i*.03,t):ss(50.8+i*.05,51.5+i*.05,t);setW(e.w,g,0,h?1:between(t,51.5,52.2)?1:0)});RG.forEach((o,i)=>{const k=back(cl((t-49.05-i*.45)/.3))*(t<59.92?1:0);o.visible=k>.02;o.scale.setScalar(Math.max(.01,k))});
  NEARH.forEach(h=>h.visible=!on(t,[[53.82,55.6],[59.92,65]]));Y3.pose(t,'idle');const u=ss(47.3,48.55,t),fp=arc([12,0,62],[8,0,-66],u,34);F3.g.position.copy(fp);F3.pose(t,u>0&&u<1?'walk':'idle',1);BAG.visible=t<48.8;
  X2.updateMatrixWorld(true);const wide=t<53.8||between(t,55.6,59.92);if(wide){Y3.face('happy',46);F3.face('happy',46)}RTR.forEach((r,i)=>{if(!r.g.visible||t<(i===0||i===7?0:52.75+i*.09))return;const close=!wide;if(close&&(between(t,53.8,55.6)?i!==2&&i!==0:i!==5))return;if(t>59.92&&i!==5)return;const m=i===5&&t>60.4?mood(t,[[60.4,'look'],[61.2,'worry']]):i===2&&t<55.6?mood(t,[[53,'look'],[55.55,'happy']]):dark&&i!==3?['huh',57.3]:['happy',52];r.face(...m)});
  let P=null;const at=i=>[RP[i][0]-9,4,RP[i][1]+8];if(between(t,53.55,59.9)){for(const[a,b,x0,x1]of hop){if(t>=a){const q=cl((t-a)/(b-a));P=arc(at(x0),at(x1),ss(0,1,q),9)}}if(t>57.6)P=null}if(dark)P=V(RP[3][0]-9,4+Math.abs(Math.sin(t*5)),RP[3][1]+8);if(P)pkt(P.x,P.y,P.z,wide?1.0:.95,.1*Math.sin(t*5),0,0);
  // the crowded one
  if(t>59.9){const[X,Z]=RP[5];pile.forEach(([x,y,z,T0],k)=>{const u=cl((t-T0)/.34);if(u<=0)return;const e=ss(0,1,u);const p=arc([x*3.4+(k%2?30:-30),24,z-50],[X+x,y,Z+z],e,14);const jt=t>61.5?.25*Math.sin(t*30+k):0;pkt(e<1?lp(p.x+X*(1-e),p.x,e):p.x,p.y+jt,p.z,.82,(rnd(k,7)-.5)*.9,[1,2,3,4][k%4],(rnd(k,8)-.5)*.5+(1-e)*4,z>0&&k%2===0)});
   if(t>62.5){const u=Math.max(0,t-63.56),pp=u<=0?V(X,17.5+Math.sin(t*20)*.3,Z+5):V(X-u*17,17.5+34*u-40*u*u,Z+5+u*26);if(pp.y>-14)pkt(pp.x,pp.y,pp.z,1.25,u*3,0,u*7)}if(between(t,63.56,63.9))star(V(X-2,18,Z+7),18*(1-(t-63.56)*2.8),f,14)}}
 // --- the planet
 if(v.PL){const first=t<75;PLB.visible=!first;hillsOn(PL0,!first);const L=first?-24+2*Math.sin(t):lp(-60,-10,(t-80.5)/5.6);GLB.rotation.y=-(L+90)*Math.PI/180;GLB.position.y=first?44:52;
  F4.g.visible=first;if(first){const u=ss(70.75,71.75,t),lo=lp(28,-76,u),la=lp(29,41,u)+Math.sin(Math.PI*u)*6,n=V(...ll(lo,la,1)),r=GR0+Math.sin(Math.PI*u)*13;F4.g.position.copy(n.clone().multiplyScalar(r));const q=new T.Quaternion().setFromAxisAngle(V(0,1,0),-GLB.rotation.y),up=n.clone().applyQuaternion(GLB.quaternion);const w9=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(up.x*.8,Math.max(.3,up.y),0).normalize());F4.g.quaternion.copy(GLB.quaternion.clone().invert().multiply(w9));F4.pose(t,u<1?'walk':'cheer')}
  seaW.o.visible=true;setW(seaW,first?ss(72.45,73.05,t):1,0,first?1:0);const nk=first?0:cl((t-80.7)/1.6);NT.forEach((w,i)=>{const g=ss(i/30,i/30+.25,nk);setW(w,g,0,g>0?1:0)});NB.forEach((o,i)=>o.visible=first?i===0||i===2:nk>i/30);
  SAT.visible=between(t,71.7,72.95);{const u=cl((t-71.7)/.4),x=t<72.35?lp(-60,2,back(u)):2,w=Math.max(0,t-72.35);SAT.position.set(x+w*150,72+w*70,34-w*30);SAT.rotation.set(.3,.3+w*7,.2+w*9)}
  const cv9=between(t,83.05,83.72);CLD.visible=cv9;if(cv9){CLD.position.set(0,52+land(t,83.25,.2,40),38);CLD.scale.setScalar(1+.03*Math.sin(t*9))}if(between(t,83.72,84.3)){const u=(t-83.72)/.58;for(let i=0;i<30;i++){const a=i/30*6.283;puff(Math.cos(a)*(10+u*34),52+Math.sin(a)*(7+u*24),40,(3+3.4*rnd(i,3))*Math.sin(Math.PI*Math.min(1,u+.25)),-1,rnd(i,6))}}
  const ring=t>83.9;RR.forEach((r,i)=>{r.g.visible=ring;const T0=84.2+i*.05;r.g.position.y=ring?land(t,T0+.1,.3,70)+(t>85?Math.abs(Math.sin((t-85)*7+i*.6))*2.6:0):0});HA.forEach((o,i)=>{const a=RR[i],b=RR[(i+1)%RN],k=back(cl((t-84.95-i*.03)/.2));o.visible=ring&&k>.02;if(!o.visible)return;const A9=a.g.position.clone().add(V(-Math.sin(a.a)*6.4,7,Math.cos(a.a)*4)),B9=b.g.position.clone().add(V(Math.sin(b.a)*6.4,7,-Math.cos(b.a)*4)),d=B9.clone().sub(A9);o.position.copy(A9).addScaledVector(d,.5);o.scale.set(1,d.length()*k,1);o.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize())});
  X2.updateMatrixWorld(true);if(first)F4.face(t>71.75?'happy':'look',t>71.75?71.75:70);if(cv9)faces.push([CLD.localToWorld(V(0,0,10.4)),11,t>83.55?'worry':'happy',t>83.55?83.55:83.1]);if(ring)RR.forEach((r,i)=>{if(Math.sin(r.a)>-.2&&t>84.3+i*.05)r.face('happy',84.3)});if(between(t,72.14,72.5))star(V(2,72,40),30*(1-(t-72.14)*2.4),f,16)}
 // --- under the sea
 let bn=0;if(sea){WD.forEach((g,i)=>g.rotation.z=.12*Math.sin(t*1.6+i));FS.forEach((g,i)=>{const d=i%2?1:-1,x=((i*31+t*(9+i%4*3))%130)-65;g.position.set(x*d,13+rnd(i,2)*26,26-i*11);g.rotation.y=d>0?0:Math.PI;g.rotation.z=.08*Math.sin(t*6+i);g.scale.setScalar(.8+rnd(i,4)*.6)});X2.updateMatrixWorld(true);if(v.OC)FS.forEach((g,i)=>{const p=g.localToWorld(V(2.6,.6,1.7));if(i<8)eyes.push([p.x,p.y,p.z,1.5*g.scale.x,0])});for(;bn<60;bn++){const u=(rnd(bn,1)+t*(.10+.1*rnd(bn,2)))%1;put(BB,bn,true,(rnd(bn,3)-.5)*110+Math.sin(t*2+bn)*1.5,u*90,40-rnd(bn,4)*110,.35+.7*rnd(bn,5))}}for(;bn<60;bn++)BB.setMatrixAt(bn,hide);BB.instanceMatrix.needsUpdate=true;
 if(v.CX){CX.rotation.y=.25*Math.sin(t*1.2);gls.emissiveIntensity=.8+.4*Math.sin(t*9)}else gls.emissiveIntensity=.7;
 // --- light inside glass
 if(v.FB){RI.forEach((o,i)=>o.position.z=((i*30+(t-77)*150)%480)-420);for(let i=0;i<90;i++){const a=rnd(i,1)*6.283,r=5+rnd(i,2)*14,z=((rnd(i,3)*460+(t-77)*(380+200*rnd(i,4)))%460)-400;put(ST9,i,true,Math.cos(a)*r,Math.sin(a)*r,z,1,1,26)}ST9.instanceMatrix.needsUpdate=true;for(let i=0;i<9;i++){const u=((i/9+(t-77)*.62)%1),z=-330+u*400,ph=(u*5+i*.37)%2,b9=1+Math.pow(Math.max(0,u-.72)*3.4,2)*2.2,y=(ph<1?ph*2-1:3-ph*2)*10*b9+(u>.72?(u-.72)*26:0),x=((i%2?1:-1)*(5+i%3*2)+3*Math.sin(i))*b9;if(z<42)pkt(x,y,z,1.35,0,0,.12*Math.sin(t*6+i),z>-190)}}
 // --- it arrives
 if(v.BC){const m=mood(t,[[86,'happy'],[87.35,'look'],[88.62,'tired']]);F5.pose(t,t<87.3?'idle':t<88.6?'hold':'shrug');const u=ss(86.75,87.35,t),p=arc([60,66,-20],[9,15,10],u,10);M5.visible=t>86.75;M5.position.copy(p);M5.position.y+=.5*Math.sin(t*4)*u;M5.rotation.set(0,-.25,(1-u)*6+.04*Math.sin(t*3));M5.scale.setScalar(1);crab.position.set(-14+14*Math.sin(t*1.3),2.4,20);X2.updateMatrixWorld(true);F5.face(m[0],m[1]);{const q=crab.position;eyes.push([q.x,q.y+2.4,q.z+2,1.6,0])}if(between(t,87.35,87.7))star(V(9,15,14),20*(1-(t-87.35)*2.6),f,14)}
 for(let i=pn;i<PK;i++){pkB.setMatrixAt(i,hide);pkH.setMatrixAt(i,hide)}pkB.instanceMatrix.needsUpdate=pkH.instanceMatrix.needsUpdate=true;pkB.instanceColor.needsUpdate=true;
 // --- current in the wires
 let ci=0;const pv=V(0,0,0);for(const w of wires){let o=w.p,ok=w.o.visible&&w.u1-w.u0>.05&&w.p!==GLB;while(ok&&o){if(!o.visible)ok=false;o=o.parent}if(!ok)continue;const n=Math.max(1,Math.round(w.len/7));for(let k=0;k<n&&ci<400;k++){const u=(t*34/w.len+k/n)%1;if(u<w.u0||u>w.u1)continue;w.c.getPointAt(u,pv);pv.y+=.5;w.p.localToWorld(pv);put(cur,ci++,true,pv.x,pv.y,pv.z,1.05)}}
 for(;ci<420;ci++)cur.setMatrixAt(ci,hide);cur.instanceMatrix.needsUpdate=true;
 for(let i=0;i<300;i++)chips.setMatrixAt(i,hide);chips.instanceMatrix.needsUpdate=true;crowd(t,false,1);
 for(let i=0;i<240;i++){const u=t-80.9-rnd(i,1)*1.0;put(conf,i,u>0&&t<84.2&&v.PL,(rnd(i,2)-.5)*110+Math.sin(u*3+i)*3,122-u*(26+13*rnd(i,3)),20+(rnd(i,4)-.5)*90,1,1,1,u*5+i,u*3,i)}conf.instanceMatrix.needsUpdate=true;
 finish(c,v.MP?150:v.HN?70:v.HD0||v.BC?110:120,false)}
const chn=t=>t<16.62?0:t<18.9?Math.floor(300*Math.pow(ss(16.62,18.9,t),1.5)):Math.floor(lp(300,4950,ss(18.9,21.2,t)));
const hillsOn=(p,v)=>{for(const o of p.children)if(o.geometry&&o.geometry.type==='SphereGeometry'&&o.position.z<-200)o.visible=v};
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
 const cp=cam.position;for(const[X,Y,Z,q,sc]of eyes){const[a,b]=proj(X,Y,Z),k=Math.abs(proj(X+q,Y,Z)[0]-a)*.8;if(k<2.2||k>200)continue;x.save();x.translate(a,b);const bl=(f+Math.round((X*3+Z)*9))%50<3?.15:1,lk=Math.sin(t*4+X)*k*.1;for(const s of[-1,1]){x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=k*.06;x.beginPath();x.ellipse(s*k*.36,0,k*.28,k*.32*bl,0,0,7);x.fill();x.stroke();x.fillStyle='#241c30';x.beginPath();x.arc(s*k*.36+lk,0,k*.13*bl,0,7);x.fill()}x.restore()}
 faces.sort((a,b)=>b[0].distanceTo(cp)-a[0].distanceTo(cp));for(const[p,s,m,T0]of faces)if(s>.3)faceAt(p,s,m,T0,t,f);
 nonet(t,2.35,4.1,W/2,420,150);
 if(t<15){const p=[540,470];dig('1',p,t,9.05,10.0,330,YL);dig('0',p,t,10.7,11.5,330,BL)}
 if(between(t,13.66,14.75))big('بس لحظة',540,330,back(cl((t-13.66)/.18))*cl((14.75-t)/.1),150,-.05);
 if(between(t,15.5,16.7))num('100',300,200);if(between(t,17.0,21.95))num(fmt(chn(t)),300,190*(t>21.2?1+.12*Math.exp(-(t-21.2)*7):1),t>21.2?'#ff5a4a':YL);
 GF(25.2,27.1,'Switch',[0,20,12],0,-300,'900 56px Mont');if(between(t,28.8,30.7))for(let i=0;i<3;i++)big('؟',[250,850,560][i],[560,520,240][i],back(cl((t-28.8-i*.14)/.2)),[170,170,220][i],[-.2,.2,.1*Math.sin(t*7)][i]);
 if(between(t,31.2,33.2))num('IP',230,150);
 GF(41.75,43.0,'192.168.1.7',[pcs[14].g.position.x,pcs[14].g.position.y+1,3],-60,-420,'900 54px Mont');GF(42.3,43.0,'#15',[pcs[14].g.position.x+1,pcs[14].g.position.y+3,3],330,-160,'900 60px Mont');
 if(between(t,43.3,44.4))num('Packets',260,130);if(between(t,44.9,46.7)){num('≈ '+fmt(lp(1,2000,ss(45.1,45.9,t))),250,180);num('3 MB ÷ 1460 B',400,60,BL)}
 GF(53.0,53.75,'Router',[RP[3][0],12,RP[3][1]],0,-260,'900 56px Mont');bubble(t,54.45,55.6,'رايحة فين؟',620,360,640,640,96);GF(54.75,55.6,'203.0.113.7',[RP[2][0]-9,5,RP[2][1]+10],-160,230);
 if(between(t,57.5,59.75))for(const i of[0,2,6,7,1,4]){const[a,b]=proj(RP[i][0],24,RP[i][1]);big('؟',a,b-30,back(cl((t-57.5-i*.05)/.2)),110,.12*Math.sin(t*6+i))}
 if(between(t,59.96,61.2))big('بس لحظة',540,330,back(cl((t-59.96)/.18))*cl((61.2-t)/.1),150,-.05);
 if(between(t,63.7,64.8))num('Packet loss',300,130,'#ff5a4a');
 if(between(t,66.3,67.55))num('ACK',250,190,'#7dffb0');if(between(t,68.95,70.2))num('Resend',250,150);if(between(t,65.0,66.2))num('TCP',250,190);
 {const[a,b]=proj(SAT.position.x,SAT.position.y,SAT.position.z);cross(t,72.14,72.8,540,520,330)}
 G(73.55,74.45,'كابل بحري',[1,5,14],-160,-420);
 if(v9(t,74.85,75.8)){GF(74.95,75.8,'Fiber',CX.localToWorld(V(0,42,2)).toArray(),-300,-90,'900 56px Mont')}
 G(76.1,77.15,'شعرة',[-14,52,8],-60,-260);GF(76.2,77.15,'\u206670 µm\u2069',[-14,40,8],-60,60,'900 52px Mont');GF(76.3,77.15,'\u20669 µm\u2069',[15,46,2],90,-330,'900 60px Mont');
 if(between(t,78.6,80.45)){num(fmt(lp(0,2e5,ss(78.6,79.5,t))),300,170);num('km/s',450,110,BL)}
 if(between(t,82.46,83.0))big('الإنترنت',540,330,back(cl((t-82.46)/.2))*cl((83.0-t)/.06),200);cross(t,83.55,83.95,540,860,380);
 if(between(t,81.0,82.4))big('مبروك',540,330,back(cl((t-81.0)/.2))*cl((82.4-t)/.08),170,-.04);
 bubble(t,89.46,90.05,'قديمة',620,420,520,720,130);bubble(t,90.15,99,'قديمة',650,640,560,900,110);
 if(t>90.4){const k=back(cl((t-90.4)/.28));x.save();x.translate(W/2,330);x.scale(k,k);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#17131f';x.strokeText('Code With D',0,0);x.fillStyle=YL;x.fillText('Code With D',0,0);x.restore()}
}
const v9=(t,a,b)=>t>=a&&t<b;
const FL=[-9];

// ---------- post
const RT=new T.WebGLRenderTarget(W,H,{count:2,samples:4,type:T.HalfFloatType,depthBuffer:true});RT.textures[1].type=T.FloatType;RT.textures[1].minFilter=RT.textures[1].magFilter=T.NearestFilter;
const mk=(w,h)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});const b1=mk(270,480),b2=mk(270,480);
const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene();qs.add(q);q.frustumCulled=false;
const VS=`out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat=(fs,un)=>new T.ShaderMaterial({...G3,vertexShader:VS,uniforms:un,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;in vec2 u;out vec4 o;${fs}`});
const bright=mat(`uniform sampler2D a;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)s+=max(texture(a,u+(vec2(i,j)-1.5)/vec2(1080.,1920.)).rgb-1.02,0.);o=vec4(min(s/16.,3.),1.);}`,{a:{value:RT.textures[0]}});
const blur=mat(`uniform sampler2D a;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-12;i<=12;i++){float k=exp(-float(i*i)/50.);s+=k*texture(a,u+d*float(i)).rgb;w+=k;}o=vec4(s/w,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
const fin=mat(`uniform sampler2D a,g,b;uniform float uT,uDusk,uRew,uF,uFl,uSea;${NOISE}
vec3 L(vec3 s){return pow(s,vec3(2.2));}
void main(){vec2 px=1./vec2(1080.,1920.);vec2 uv=u;if(uRew>0.){float ln=floor(u.y*240.);uv.x+=uRew*.006*(h31(vec3(ln,uF,1.))-.5);float band=fract(u.y+uF*.045);uv.x+=uRew*.025*smoothstep(.035,.0,abs(band-.5));}
vec2 wob=(vec2(vn(vec3(u*vec2(90.,160.),1.)),vn(vec3(u*vec2(90.,160.),9.)))-.5)*1.6*px;
vec3 col=texture(a,uv).rgb;vec2 v=uv+wob;vec4 c=texture(g,v);float w=1.5;vec4 l=texture(g,v-vec2(w,0.)*px),r=texture(g,v+vec2(w,0.)*px),d=texture(g,v-vec2(0.,w)*px),t=texture(g,v+vec2(0.,w)*px);
float zz=(abs(l.a+r.a-2.*c.a)+abs(d.a+t.a-2.*c.a))/c.a;float mn=min(c.a,min(min(l.a,r.a),min(d.a,t.a)));vec3 N=c.xyz*2.-1.;float dn=max(length(l.xyz-r.xyz),length(d.xyz-t.xyz));float far=smoothstep(900.,130.,mn);
float e=max(smoothstep(.018,.05,zz),smoothstep(.22,.42,dn)*smoothstep(420.,110.,mn));e*=mix(.25,.92,far);if(mn>2900.)e=0.;
vec3 hz=mix(L(vec3(.98,.80,.60)),L(vec3(.62,.36,.44)),uDusk);hz=mix(hz,L(vec3(.20,.56,.78)),uSea);float fg=(1.-exp(-max(c.a-130.,0.)/650.))*step(c.a,2900.);
col=mix(col,mix(col*.16,L(vec3(.13,.08,.16)),.6),e);col=mix(col,hz,fg*.88);
col+=texture(b,uv).rgb*.95;
col=mix(col,col*vec3(1.05,1.,.93),.8);float lum=dot(col,vec3(.3,.6,.1));col=mix(vec3(lum),col,1.10);
if(uRew>0.){col=mix(col,vec3(lum)*vec3(1.05,1.02,.9)+.03,uRew*.5);col*=1.-uRew*.16*step(.5,fract(u.y*320.));float band=fract(u.y+uF*.045);col+=uRew*.35*smoothstep(.006,.0,abs(band-.5));col+=uRew*.18*step(.996,h31(vec3(floor(u*vec2(140.,700.)),uF)));}
col=mix(col,vec3(1.,.86,.62),uFl*.96);vec2 q=u-.5;col*=1.-.55*dot(q,q);col=col/(1.+max(max(col.r,max(col.g,col.b))-1.,0.)*.6);col=pow(clamp(col,0.,1.),vec3(1./2.2));col+=(h31(vec3(gl_FragCoord.xy,uF))-.5)*.022;o=vec4(col,1.);}`,{a:{value:RT.textures[0]},g:{value:RT.textures[1]},b:{value:b1.texture},uT:U.time,uDusk:skyU.uDusk,uRew:{value:0},uF:{value:0},uFl:{value:0},uSea:{value:0}});
const pass=(m,t)=>{q.material=m;r.setRenderTarget(t);r.render(qs,oc)};
const O=document.getElementById('out'),x=O.getContext('2d');
const proj=(X,Y,Z)=>{const v=V(X,Y,Z).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H]};
function tag(txt,p,ox,oy,a,font='46px Bukra'){if(a<=0)return;const[px,py]=proj(...p);x.save();x.globalAlpha=cl(a*1.4);x.font=font;x.direction='rtl';const hw=x.measureText(txt).width/2+60,X=cl(px+ox,hw,W-hw);let Y=py+oy;if(Y>1245&&Y<1510)Y=Y>1378?1530:1225;Y=cl(Y,190,1720);x.strokeStyle='#241c30';x.lineWidth=5;x.beginPath();x.moveTo(px,py);x.lineTo(X,Y);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(px,py,8,0,7);x.fill();x.stroke();x.translate(X,Y);const k=a<1?.6+.55*Math.sin(a*1.9):1;x.scale(k,k);x.font=font;x.direction='rtl';const w=x.measureText(txt).width+58;x.fillStyle='#ffd53e';x.beginPath();x.roundRect(-w/2,-43,w,82,16);x.fill();x.lineWidth=6;x.stroke();x.fillStyle='#241c30';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,-1);x.restore()}
const pop=(t,a,b)=>t<a||t>b?0:Math.min(cl((t-a)/.14),cl((b-t)/.1));
window.DUR=92.5;
window.frame=function(f){const T9=f/FPS,a2=T9>=T2;let t=a2?99:OT(T9);if(a2){drops.visible=false;state2(T9)}else{hideAct2();setState(t)}const rew=t>A0&&t<A1?Math.min(cl((t-A0)/.08),cl((A1-t)/.08)):0;fin.uniforms.uRew.value=rew;fin.uniforms.uF.value=f;fin.uniforms.uSea.value=SEA9;{let v=0;for(const a of FL)v=Math.max(v,T9<a?ss(a-.13,a,T9):1-ss(a,a+.2,T9));fin.uniforms.uFl.value=v}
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
