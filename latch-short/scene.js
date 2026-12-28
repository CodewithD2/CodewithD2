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
// ================= A SWITCH THAT REMEMBERS =================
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
const PL=panel(0,5,84,66,106),bat=battery(PL,2,9),SET=push(PL,-20,26,'#d63f2f'),RST=push(PL,21,54,'#2f8fd6',.82),L=bulb(PL,0,72,1.25);
const W0=lw(PL,[[-9.5,9],[-20,9],[-20,18]]),WA1=lw(PL,[[-20,34],[-20,65],[0,65],[0,70]]),WA2=lw(PL,[[4,70],[4,60],[24,60],[24,9],[11.5,9]]);
const SP=lw(PL,[[-14,9],[-14,20.5],[0,20.5],[0,33]]),B1=lw(PL,[[-20,34],[-20,42],[-12,42]]),B2=lw(PL,[[0,51],[0,70]]),FB=lw(PL,[[0,64],[21,64],[21,42],[12,42]]);
// the way back to the minus side: the lamp, and one common pin for both coils
const GL=lw(PL,[[4,70],[4,67.6],[30.6,67.6],[30.6,9],[11.5,9]],.8),GC=lw(PL,[[8.4,33],[8.4,27],[30.6,27]],.8);
// the switch with two inputs: either coil pulls the arm shut
const BX=grp(PL);BX.position.set(0,42,0);rb(26,20,2.4,1.4,C.blue,BX,0,0,.4);const arm=sw(BX,0,0,.98);arm.k.visible=false;arm.a.children[2].visible=false;const coilM=[0,1].map(()=>M('#c9703a',{s:.4,amt:.6,em:'#ffae12',ei:0}));
[-1,1].forEach((s,i)=>{for(let k=0;k<7;k++){const o=me(new T.TorusGeometry(2.3,.72,8,24),coilM[i],BX,s*8.4,-4.2+k*1.4,3.9);o.rotation.x=Math.PI/2}for(const y of[-5.6,5.6])cyl(3.1,3.1,.9,C.steel,BX,s*8.4,y,3.9,24);rb(3,4,3.6,.5,C.steel2,BX,s*13,0,2)});
const p1=plate('1',5,5,'#ffd53e','#241c30',.86),p0=plate('0',5,5,'#8fd0ff','#241c30',.86);p1.position.set(-27.5,38,.4);p0.position.set(9,57.5,.4);PL.add(p1,p0);
// ---- the cage
const CG=grp();CG.position.set(0,7,0);cyl(19,20,2.4,C.dark,CG,0,1.2,0,48);cyl(17.4,17.4,.8,C.org,CG,0,2.7,0,48);const cage=grp(CG);for(let k=0;k<16;k++){const a=k/16*6.283;cyl(.62,.62,25,C.steel,cage,Math.cos(a)*15,12.5,Math.sin(a)*15,12)}for(const y of[.4,12.5,25]){const o=me(new T.TorusGeometry(15,.95,10,60),C.steel2,cage,0,y,0);o.rotation.x=Math.PI/2}for(let k=0;k<8;k++){const o=me(new T.TorusGeometry(15,.6,8,20,1.571),C.steel,cage,0,25,0);o.rotation.y=k/8*6.283;o.scale.y=.6}cyl(2.4,3,2.4,C.org,cage,0,35,0,24);const ho=me(new T.TorusGeometry(2.4,.7,10,28),C.steel,cage,0,38,0);
const NE=9,elM=M('#ffb92e',{em:'#ff9a10',ei:.6,amt:.2}),els=[...Array(NE)].map(()=>me(new T.SphereGeometry(2.9,28,20),elM,CG));
// ---- the wall of cells
const NX=45,NY=23,PC=7,CX=22,CY=7,NC=NX*NY,cT=new T.InstancedMesh(new RoundedBoxGeometry(6.3,6.3,1.8,2,.7),M('#4f6fd0',{amt:.35,s:.2}),NC),cF=new T.InstancedMesh(new T.TorusGeometry(2.25,.42,8,24),C.org,NC),cL=new T.InstancedMesh(new T.SphereGeometry(1.95,18,12),M('#ffffff',{amt:.1,em:'#ffffff',ei:.12}),NC),cG=new T.InstancedMesh(new T.SphereGeometry(2.05,18,12),M('#ffd23c',{amt:.1,em:'#ffae12',ei:1.05}),NC);const TW=grp();for(const o of[cT,cF,cL,cG]){o.frustumCulled=false;o.castShadow=o.receiveShadow=true;TW.add(o)}for(let i=0;i<NC;i++)cL.setColorAt(i,new T.Color('#27315c'));
const lOn=new T.Color('#ffb81c'),lOff=new T.Color('#1a2140'),beamM=M('#fff0a8',{em:'#ffe27a',ei:1.5,amt:0}),bR=me(new T.BoxGeometry(1,1.1,.8),beamM,TW),bC=me(new T.BoxGeometry(1.1,1,.8),beamM,TW),pk=me(new RoundedBoxGeometry(8.4,8.4,1.2,2,.8),M('#ffd53e',{em:'#ffb400',ei:.9,amt:0}),TW);
const PICK=[[69.83,20,11],[70.2,26,7],[70.74,23,9],[70.9,18,6],[71.06,27,11],[71.22,21,8]];
// ---- the lamps that live in the processor, and the big stick that forgets
const mini=[...Array(6)].map((_,i)=>{const p=grp(),b=bulb(p,0,0,.23);b.p=p;b.x=[-8.9,-5.4,-1.8,1.8,5.4,8.9][i];return b});
const HR=grp();rb(66,31,2.4,1.4,C.teal,HR,0,0,0);rb(66,2.2,2.7,.5,C.cream,HR,0,15.2,0);for(let i=0;i<26;i++)if(i!==15)rb(1.6,3.8,2.7,.3,C.gold,HR,-31.2+i*2.5,-15.2,0);for(const s of[-1,1])rb(3,7,3,.8,C.white,HR,s*32,-13,0);const HL=[],hOffM=M('#26305a',{amt:.3,s:.2});for(const x0 of[-27,-16.6,16.6,27])for(const y0 of[-6.2,6.8]){rb(9.4,11.6,2.2,.6,C.blk,HR,x0,y0,1.7);for(let a=0;a<2;a++)for(let b=0;b<3;b++){const X=x0-2+a*4,Y=y0-3.5+b*3.5,on=me(new T.SphereGeometry(1.35,16,12),hotM,HR,X,Y,3),off=me(new T.SphereGeometry(1.35,16,12),hOffM,HR,X,Y,3);HL.push({on,off,X,Y,T:79.3+rnd(HL.length,7)*.95})}}
const hp=plate('DRAM',15,5.2,'#ffd53e','#241c30',.72);hp.position.set(0,11,1.7);HR.add(hp);const HS=grp();rb(76,8,9,1.2,C.dark,HS,0,0,0);rb(70,1.4,5,.5,C.steel2,HS,0,4,0);HS.position.set(0,17,84);
// ---------- clock and cameras
const T2=-1,OT=t=>t;
const K3=[{t:-1,d:.01,p:[-22,50,262],g:[0,49,84],dp:[16,2,-22],dg:[0,1,0],f:46},
 {t:1.95,d:.45,p:[-16,72,196],g:[0,70,84],dp:[10,2,-26],dg:[0,6,0],f:44},
 {t:4.05,d:.36,p:[18,50,250],g:[0,50,84],dp:[-14,2,-10],dg:[0,0,0],f:46},
 {t:7.65,d:.4,p:[-36,42,190],g:[-13,44,84],dp:[10,2,-12],dg:[3,2,0],f:46},
 {t:9.6,d:.4,p:[24,54,244],g:[0,52,84],dp:[-18,0,-14],dg:[0,0,0],f:46},
 {t:11.8,d:.36,p:[-30,38,182],g:[-15,38,84],dp:[8,4,-4],dg:[2,4,0],f:44},
 {t:13.35,d:.45,p:[14,66,216],g:[0,64,84],dp:[-10,4,-30],dg:[0,8,0],f:44},
 {t:15.4,d:.36,p:[-10,82,176],g:[0,80,84],dp:[8,2,-10],dg:[0,2,0],f:44},
 {t:18.72,d:.46,p:[-44,26,92],g:[-10,14,0],dp:[22,6,-10],dg:[10,4,0],f:50},
 {t:21.45,d:.46,p:[-22,56,240],g:[0,49,84],dp:[20,-2,-20],dg:[0,0,0],f:46},
 {t:23.6,d:.36,p:[16,52,214],g:[-1,56,84],dp:[-14,4,-8],dg:[0,2,0],f:46},
 {t:27.05,d:.45,p:[-22,64,192],g:[3,60,84],dp:[20,-2,-8],dg:[4,0,0],f:46},
 {t:30.55,d:.45,p:[30,54,196],g:[9,52,84],dp:[-14,2,-8],dg:[0,0,0],f:46},
 {t:34.1,d:.4,p:[-34,38,184],g:[-14,38,84],dp:[12,4,-6],dg:[5,6,0],f:46},
 {t:36.3,d:.45,p:[14,58,196],g:[0,62,84],dp:[-6,2,-8],dg:[2,2,0],f:46},
 {t:37.75,d:.5,p:[26,58,178],g:[10,56,84],dp:[-18,2,18],dg:[-6,2,0],f:46},
 {t:41.2,d:.4,p:[-26,54,244],g:[0,52,84],dp:[18,0,-20],dg:[0,3,0],f:46},
 {t:44.3,d:.4,p:[18,72,206],g:[4,76,84],dp:[-12,2,-14],dg:[1,2,0],f:46},
 {t:47.4,d:.22,p:[-6,84,156],g:[0,85,84],dp:[4,0,-12],dg:[0,0,0],f:42},
 {t:50.35,d:.45,p:[-24,50,252],g:[0,51,84],dp:[26,6,-10],dg:[0,0,0],f:46},
 {t:54.7,d:.42,p:[30,62,220],g:[8,58,84],dp:[-10,0,-14],dg:[4,2,0],f:46},
 {t:57.0,d:.42,p:[36,58,176],g:[13,58,84],dp:[-10,2,2],dg:[-3,2,0],f:46},
 {t:58.7,d:.4,p:[-14,58,240],g:[0,55,84],dp:[12,0,-8],dg:[0,0,0],f:46},
 {t:60.95,d:.45,p:[-24,54,290],g:[0,56,90],dp:[24,6,-16],dg:[0,0,0],f:48},
 {t:64.7,d:.4,p:[14,66,238],g:[0,64,84],dp:[-10,0,-10],dg:[0,0,0],f:46},
 {t:66.0,d:.4,p:[-10,60,214],g:[0,58,84],dp:[-74,-14,70],dg:[8,10,0],f:46},
 {t:69.0,d:.5,p:[72,46,214],g:[2,62,84],dp:[-20,10,-14],dg:[0,4,0],f:48},
 {t:71.72,d:.55,p:[34,84,160],g:[17,13,0],dp:[-14,-10,-22],dg:[-3,0,0],f:49},
 {t:73.95,d:.4,p:[-20,40,86],g:[0,11,0],dp:[14,-6,-8],dg:[0,1,2],f:46},
 {t:75.3,d:.36,p:[12,25,72],g:[0,12.5,8],dp:[-16,-2,-10],dg:[0,0,0],f:44},
 {t:77.2,d:.42,p:[-18,50,246],g:[0,39,84],dp:[14,0,-16],dg:[0,0,0],f:46},
 {t:79.2,d:.34,p:[10,44,214],g:[0,38,84],dp:[-10,0,-18],dg:[0,2,0],f:46},
 {t:81.1,d:.4,p:[-6,50,240],g:[0,42,84],dp:[8,0,-8],dg:[0,0,0],f:46}];
function board(fn){const x=city.scr.userData.x;x.direction='ltr';x.fillStyle='#141a2b';x.fillRect(0,0,1024,640);x.textAlign='center';x.textBaseline='alphabetic';fn(x);city.scr.needsUpdate=true}
function pulsesAt(s,on){for(let i=0;i<160;i++){const ln=(i%27)-13,u=((s*1.9+rnd(i))%1),far=1-u,side=i%3;let x,z,ry=0;const e=lp(28,74,far);if(side===0){x=-e;z=ln*2.1}else if(side===1){x=ln*2.1+(ln>0?1:-1)*far*4;z=e;ry=Math.PI/2}else{x=e*.6+11;z=ln*2.1}dm.position.set(x,.35,z);dm.rotation.set(0,ry,0);dm.scale.set(4.6,.7,.8);dm.updateMatrix();pulse.setMatrixAt(i,on>rnd(i,4)?dm.matrix:hide)}pulse.instanceMatrix.needsUpdate=true}

let eyes=[];function hideAct2(){}
const PS=[[4.5,6.35],[8.3,13.1],[24.05,24.88],[34.8,41.9],[51.0,51.18],[51.42,51.6],[51.84,52.02],[52.26,52.44],[52.68,52.86],[53.1,53.28],[59.45,59.66],[60.45,60.66]],RS=[[58.05,58.95],[59.98,60.2]];
const ONS=[[4.56,6.38],[8.36,14.72],[24.1,24.92],[25.06,26.95],[37.0,58.1],[59.5,60.02],[60.5,99]];
const onAt=t=>ONS.some(([a,b])=>t>=a&&t<b)?1:0;
const moods=[[0,'sleep'],[2.9,'look'],[4.56,'happy'],[6.38,'huh'],[7.7,'look'],[8.36,'happy'],[13.2,'worry'],[14.72,'sleep'],[15.6,'huh'],[17.5,'look'],[21.5,'look'],[24.1,'happy'],[24.92,'look'],[25.06,'happy'],[26.95,'look'],[37.0,'happy'],[41.3,'worry'],[42.7,'happy'],[47.45,'worry'],[50.4,'tired'],[54.7,'look'],[58.1,'sleep'],[59.5,'happy'],[60.02,'sleep'],[60.5,'happy']];
const loopPt=(u,o)=>{const a=19,b=FB.len;let s=(u%1)*(a*.35+b);if(s<b)FB.c.getPointAt(s/b,o);else B2.c.getPointAt(cl((s-b)/B2.len),o);return o};
function state2(t){
 U.time.value=t;puffL.length=0;aN=0;eyes=[];const f=Math.round(t*FPS);
 let sh=0;const hit=(a,k,d=7)=>{if(t>a)sh+=k*Math.exp(-(t-a)*d)};hit(.62,.8);hit(1.08,.8);hit(1.56,.9);hit(4.52,.5);hit(8.34,.7);hit(13.25,.8);hit(20.5,1.8);hit(22.4,1.3);hit(25.05,.8);hit(32.8,.7);hit(34.84,.9);hit(37.0,.8);hit(39.08,.8);if(between(t,39.1,41.2))sh+=.18;hit(47.47,1);hit(55.72,1.2);hit(58.08,1.4);hit(59.5,.5);hit(60.02,.5);hit(60.5,.6);hit(61.15,1.2);hit(65.19,1.2);for(const p of PICK)hit(p[0],.5);hit(72.95,1.3);hit(73.1,.8);hit(78.0,1.6);hit(80.26,1.1);
 const c=camAt(K3,t);cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;cam.up.set(Math.sin(t*1.3)*.010,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(const o of[water,rig,ice,drops])o.visible=false;city.gauge.visible=false;city.trucks.forEach((g,i)=>g.visible=i>3);
 // nights pass while the lamp stays lit
 const nights=between(t,50.5,54.7)?.5-.5*Math.cos((t-50.5)/4.2*2*6.2832):0,dusk=Math.max(.9*ss(14.7,14.95,t)*(1-ss(17.2,17.6,t)),.95*nights,.35*ss(47.45,47.7,t)*(1-ss(50.2,50.5,t)),.4*ss(39,39.4,t)*(1-ss(42.6,43.1,t)),.5*ss(79.4,80.3,t));skyU.uDusk.value=dusk;U.power.value=1-.8*dusk;sun.color.set('#ffe2ae').lerp(new T.Color('#8f86ff'),dusk);sun.intensity=lp(2.75,.6,dusk);hemi.intensity=lp(1.35,.62,dusk);U.heat.value=t>71.7?0:.2;pl.intensity=3;pl.position.set(0,14,0);
 // --- the board
 PL.visible=t<18.95||between(t,21.68,66.55);const v=press(t,PS,.06),rv=press(t,RS,.06),on=onAt(t),B=t>21;SET.set(v);RST.set(rv);
 const fl=(T0,h,i)=>t<T0-.16?h+1.6*Math.sin(t*5+i*2):t<T0?h*(1-Math.pow((t-T0+.16)/.16,2)):land(t,T0,.1,0);{const a=fl(.62,34,0),b=fl(1.08,34,1),c=fl(1.56,34,2);bat.position.set(2,9+a*.42,3.4+a);bat.rotation.z=a*.012;SET.g.position.set(-20+a*0+b*.16,26+b*.30,b);SET.g.rotation.z=-b*.008;L.g.position.set(0,72-c*.18,4+c);L.g.rotation.z=c*.006*Math.sin(t*6)}
 const g0=ss(1.6,1.95,t),g1=ss(1.75,2.3,t),g2=ss(1.9,2.6,t);setW(W0,g0,0,1);setW(WA1,B?0:g1,between(t,13.1,15)?ss(13.25,14.0,t):0,between(t,13.1,14.7)||(!B&&v>.6)?1:0);setW(WA2,B?0:g2,between(t,14,15)?1:0,!B&&on&&t<14.0?1:0);
 BX.visible=t>22.0;BX.position.z=land(t,22.38,.36,80);BX.scale.setScalar(1);const gb=ss(22.55,23.05,t);
 const L1=t<34?v:t<36.5?ss(35.1,36.2,t):v,b1u=t<34||t>36.5?(v>.6?1:0):ss(35.1,36.2,t);
 const loopOn=(between(t,37.75,58.1)||between(t,59.55,60.0)||t>60.55),fbU=between(t,37.75,39.05)?ss(37.75,39.0,t):loopOn?1:rv>.5&&on?.5:0;
 const ext=between(t,25.05,26.9)?1:0;const c1=b1u>=.99?1:0,c2=ext||fbU>=.99?1:0,shut=c1||c2;const cl0=t<34?shut:between(t,34,37)?(t>36.25?1:0):on;
 setW(SP,B?gb:0,0,1);setW(B1,B?gb:0,0,b1u);setW(B2,B?gb:0,0,between(t,36.3,37)?ss(36.35,36.95,t):(cl0?1:0));
 const fg=kf(t,[[29.0,0],[29.5,.07],[30.7,.10],[31.6,.55],[32.72,1]]);setW(FB,B&&t>29?fg:0,0,fbU);
 setW(GL,B?gb:0,0,B&&(t<36.5||t>=37)&&on?1:0);setW(GC,B?gb:0,0,c1||c2?1:0);
 arm.set(cl(arm.v+0));{let a=0;const ev=[[24.1,1],[24.92,0],[25.06,1],[26.95,0],[36.25,1],[58.1,0],[59.48,1],[60.0,0],[60.48,1]];for(const[T0,q]of ev)if(t>T0)a=lp(a,q,cl((t-T0)/.09));arm.set(a);arm.bm.emissiveIntensity=a*.9}coilM[0].emissiveIntensity=c1*.95;coilM[1].emissiveIntensity=c2*.95;
 RST.g.visible=t>55.35;RST.g.position.z=land(t,55.72,.35,80);p1.visible=t>46.2;p0.visible=t>58.8;p1.scale.setScalar(Math.max(.01,back(cl((t-46.2)/.2))));p0.scale.setScalar(Math.max(.01,back(cl((t-58.8)/.2))));
 {const w=t>65.95?1-ss(66.0,66.5,t)*.935:1;PL.scale.setScalar(w);PL.position.set(0,lp(5,8+CY*PC-53*.065,w<1?ss(66.0,66.5,t):0),lp(84,85,w<1?1:0));PL.rotation.y=.035*Math.sin(t*1.1)}
 {const flick=between(t,14.1,14.72)?(Math.floor(t*22)%2?.35:.9)*(1-(t-14.1)):1,q=on*flick;L.set(q);PL.updateMatrixWorld(true);if(PL.visible&&q>.3){const s=Math.floor(t*7),p=L.g.localToWorld(V(0,11,-3));star(p,(17+3*rnd(s,3)+(between(t,43.2,44)?6*Math.sin((t-43.2)*3.9):0))*1.25*q*PL.scale.x,s,16)}}
 // --- the cage
 CG.visible=between(t,18.95,21.68);if(CG.visible){const T0=20.5;cage.position.y=2.6+land(t,T0,.32,90);cage.visible=t>19.6;els.forEach((o,i)=>{const a=t*(2.6+.5*rnd(i))+i*.7,r=t<T0?11+9*rnd(i,1):6+5.5*rnd(i,1);let X=Math.cos(a)*r,Z=Math.sin(a)*r,Y=6.5+Math.abs(Math.sin(t*(t>T0?6:4)+i*1.3))*(t>T0?13:10);const k=1-ss(18.9+i*.06,19.75+i*.08,t);X=lp(X,-95-i*9,k);Z=lp(Z,6+Math.sin(i*2)*8,k);const q=ss(T0-.35,T0-.02,t);if(q>0&&q<1){const R9=Math.hypot(X,Z),m=Math.min(1,lp(3,.65,q)*10/R9);X*=m;Z*=m}o.position.set(X,Y,Z);const p=CG.localToWorld(V(X,Y+.5,Z)),d=cam.position.clone().sub(p).normalize();p.addScaledVector(d,2.9);eyes.push([p.x,p.y,p.z,3,t>T0?1:0])});const s=Math.floor(f/2);for(let i=0;i<4;i++)bolt(CG.localToWorld(els[(s+i*2)%NE].position.clone()),CG.localToWorld(els[(s+i*2+3)%NE].position.clone()),.15,s*7+i*13,3)}
 // --- millions of them
 TW.visible=t>66.15;if(TW.visible){const k=ss(71.85,72.9,t),s=lp(1,.09,k);TW.scale.setScalar(s);TW.position.set(0,lp(0,7.35,k)+Math.sin(Math.PI*k)*26,lp(84,7.65,k));TW.rotation.x=-1.571*ss(.25,1,k);let P=null;for(const q of PICK)if(t>q[0])P=q;const u=P?cl((t-P[0])/(P[0]>70.5?.07:.12)):0;const show=P&&t<71.75;bR.visible=bC.visible=pk.visible=!!show;if(show){const X=(P[1]-CX)*PC,Y=8+P[2]*PC,wL=-NX/2*PC,hT=8+NY*PC;bR.scale.x=Math.max(.1,(X-wL)*u);bR.position.set(wL+(X-wL)*u/2,Y,2.6);bC.scale.y=Math.max(.1,(hT-Y)*u);bC.position.set(X,hT-(hT-Y)*u/2,2.6);pk.visible=u>=1;pk.position.set(X,Y,-.3);pk.scale.setScalar(1+.25*Math.exp(-(t-P[0]-.12)*9));if(between(t,P[0]+.1,P[0]+.4))star(TW.localToWorld(V(X,Y,4)),17*(1-(t-P[0]-.1)*2.6),f,14)}
  let n=0;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const d=Math.hypot(x-CX,(y-CY)*1.1),T0=66.42+d*.062,q=x===CX&&y===CY?(t>66.48?1:0):back(cl((t-T0)/.2)),ok=t>T0||(x===CX&&y===CY&&t>66.48),X=(x-CX)*PC,Y=8+y*PC,sel=show&&u>=1&&x===P[1]&&y===P[2];const z=(1-cl((t-T0)/.2))*20;put(cT,n,ok,X,Y,z,Math.max(.01,q));put(cF,n,ok,X,Y,z+1,Math.max(.01,q));const lit=sel||rnd(n,Math.floor(t*2.2+rnd(n,3)*5))>.55;put(cL,n,ok&&!lit,X,Y,z+1.1,Math.max(.01,q));put(cG,n,ok&&lit,X,Y,z+1.1,Math.max(.01,q)*(sel?1.35:1));n++}for(const o of[cT,cF,cL,cG])o.instanceMatrix.needsUpdate=true;}
 if(between(t,72.93,73.5))star(V(0,9,0),34*(1-(t-72.93)*1.6),f,18);
 // --- the lamps of the processor
 mini.forEach((b,i)=>{const T0=75.38+[2,0,4,1,5,3][i]*.13,u=cl((t-T0)/.3);b.p.visible=t>T0&&t<77.55;if(!b.p.visible)return;const j=Math.abs(Math.sin((t-T0)*7+i))*(t>T0+.35?1.5:0);b.p.position.set(b.x,9.4-7*(1-back(u))+j,10.5+(i%2)*2.6);b.p.rotation.z=.13*Math.sin(t*8+i*2);b.set(.95)});
 if(between(t,74.0,75.35)){const s=Math.floor(f/2);for(let i=0;i<3;i++)bolt(V((rnd(s,i)-.5)*26,8.4,(rnd(s,i+9)-.5)*12+2),V((rnd(s,i+3)-.5)*26,8.4,(rnd(s,i+12)-.5)*12+2),.22,s*13+i*7,5);star(V((rnd(s,30)-.5)*24,9,(rnd(s,31)-.5)*11+2),5,s,12)}
 // --- the big stick that forgets
 HR.visible=HS.visible=t>77.32;if(HR.visible){const T0=78.0;HR.position.set(0,36.4+(t<T0?34*Math.pow(cl((T0-t)/.5),2):land(t,T0,.1,0))+(t>78.4&&t<79.3?Math.abs(Math.sin(t*9))*1.1:0),84);HR.rotation.z=(t<79.3?.02*Math.sin(t*6):.045*Math.sin((t-79.3)*4.2));for(const h of HL){const d=t-h.T,l=d<0||(d<.3&&Math.floor(t*26)%2===0);h.on.visible=l;h.off.visible=!l}HR.updateMatrixWorld(true)}
 X2.updateMatrixWorld(true);
 // --- hands
 HD.forEach(h=>h.visible=false);skinM.emissiveIntensity=0;const tw=(b,dz=.2)=>{const p=b.tip.getWorldPosition(V(0,0,0));p.z+=dz;return p},hov=(q,near)=>near*(.93+.122*q);
 const n0=kf(t,[[3.6,0],[4.2,1],[6.36,1],[6.9,0],[7.75,0],[8.1,1],[13.15,1],[13.7,0],[23.6,0],[23.95,1],[24.95,1],[25.4,0],[34.2,0],[34.6,1],[41.95,1],[42.6,0],[50.6,0],[50.95,1],[53.4,1],[53.8,0],[59.0,0],[59.35,1],[60.72,1],[61.05,0]]);if(PL.visible){const p=tw(SET);if(between(t,9.7,12.5)){p.x+=.35*Math.sin(t*31);p.y+=.3*Math.sin(t*27)}tipP(0,p,hov(v,n0))}
 if(between(t,28.4,33.4)){const q=V(0,0,0);FB.c.getPointAt(cl(fg),q);q.z+=2.4;PL.localToWorld(q);tipP(1,q,kf(t,[[28.4,0],[28.95,1.05],[32.8,1.05],[33.3,0]]))}
 if(between(t,51.4,54)){const q=PL.localToWorld(V(6,83,11)),jab=.5+.5*Math.sin((t-52.0)*15);tipP(1,q,kf(t,[[51.6,0],[52.1,.9],[53.5,.9],[53.95,0]])+.13*jab)}
 if(between(t,57.2,61)){tipP(1,tw(RST),hov(rv,kf(t,[[57.3,0],[57.75,1],[60.3,1],[60.7,0]])))}
 if(between(t,32.72,33.1))star(PL.localToWorld(V(12.5,42,6)),13*(1-(t-32.72)*2.4),f,14);if(between(t,39.02,39.4))star(PL.localToWorld(V(12.5,42,6)),15*(1-(t-39.02)*2.4),f,14);if(between(t,58.06,58.4)||between(t,59.98,60.25))star(PL.localToWorld(V(21,54,9)),14*(1-(t-(t>59.5?59.98:58.06))*2.8),f,14);
 if(between(t,13.12,13.5)){const q=PL.localToWorld(V(-20,35,5));star(q,13*(1-(t-13.12)*2.4),f,12)}
 if(ext){const q=PL.localToWorld(V(13.5,42,6)),s=Math.floor(f/2);for(let i=0;i<3;i++)bolt(V(60+i*10,110+i*12,120),q,.55,s*31+i*7,18);star(q,7+3*rnd(s,2),s,12)}
 // --- current
 let ci=0;const pv=V(0,0,0);for(const w of wires){if(!PL.visible||!w.o.visible||w.u1-w.u0<.05)continue;if(w===FB&&fbU>=1)continue;const nn=Math.max(1,Math.round(w.len/9));for(let k=0;k<nn&&ci<200;k++){const u=(t*30/w.len+k/nn)%1;if(u<w.u0||u>w.u1)continue;w.c.getPointAt(u,pv);pv.z+=.9;PL.localToWorld(pv);put(cur,ci++,true,pv.x,pv.y,pv.z,1.1*PL.scale.x)}}
 if(PL.visible&&fbU>=1)for(let k=0;k<16;k++){loopPt(t*.95+k/16,pv);pv.z+=1;PL.localToWorld(pv);put(cur,ci++,true,pv.x,pv.y,pv.z,(k%4===0?1.75:1.15)*PL.scale.x)}
 if(HR.visible)for(const h of HL)for(let k=0;k<4;k++){const u=t-h.T-k*.11;if(u<0||u>.85||ci>=420)continue;const q=HR.localToWorld(V(h.X,h.Y,4.4));put(cur,ci++,true,q.x+(rnd(ci,2)-.5)*2*u,q.y-60*u*u,q.z+3*u,1.7*(1-u*.7))}
 for(;ci<420;ci++)cur.setMatrixAt(ci,hide);cur.instanceMatrix.needsUpdate=true;for(let i=0;i<300;i++)chips.setMatrixAt(i,hide);chips.instanceMatrix.needsUpdate=true;
 // --- people
 const cr=between(t,61.18,66.1);crowd(t,cr,1);const cheer=Math.max(press(t,[[4.7,6.2],[25.4,26.8],[43.0,44.2],[73.0,77.2]],.15));city.men.forEach((o,i)=>{const p=i*1.7,j=Math.abs(Math.sin(t*9+p));o.g.position.set(o.x*1.25,cheer*j*3,o.z);o.g.rotation.y=o.ry;o.arms[0].rotation.set(0,0,-.15-cheer*2.4);o.arms[1].rotation.set(0,0,.15+cheer*2.4);o.g.visible=!cr&&!between(t,18.95,21.68)});
 for(let i=0;i<240;i++){const u=t-61.12-rnd(i,1)*1.3;put(conf,i,u>0&&t<66.45,(rnd(i,2)-.5)*150+Math.sin(u*3+i)*3,132-u*(22+11*rnd(i,3)),100+(rnd(i,4)-.5)*110,1,1,1,u*5+i,u*3,i)}conf.instanceMatrix.needsUpdate=true;
 for(const[T0,x0,y0,z0,r0]of[[20.5,0,9,0,18],[78.0,0,21,84,34]])if(between(t,T0,T0+.65)){const u=(t-T0)/.65;for(let i=0;i<26;i++){const a=i/26*6.283;puff(x0+Math.cos(a)*(r0+u*18),y0+u*4,z0+Math.sin(a)*(r0+u*14),(1.5+2.6*rnd(i,3))*Math.sin(Math.PI*u)*1.2,-1,rnd(i,6))}}
 board(x=>{x.fillStyle=on?'#ffd34d':'#7f97c8';x.font='900 430px Mont';x.fillText(t>80.25?'?':on?'1':'0',512,475)});
 pulsesAt(t,t>79.4?.3:t>72.9?1:dusk>.5?.2:.55);
 finish(c,between(t,60.9,71.9)?230:130,false)}
function tagAt(t,a,b,...q){tag(...q,pop(t,a,b))}
function eq(list,y,t,size){x.save();x.direction='ltr';x.font=`900 ${size}px Mont`;x.textBaseline='middle';x.lineJoin='round';const w=list.map(l=>x.measureText(l[0]).width+size*.22),tot=w.reduce((a,b)=>a+b,0);let X=W/2-tot/2;list.forEach((l,i)=>{const q=(t-l[1])/.22;if(q>0){const k=back(cl(q));x.save();x.translate(X+w[i]/2,y);x.scale(k,k);x.textAlign='center';x.lineWidth=size*.2;x.strokeStyle='#17131f';x.strokeText(l[0],0,0);x.fillStyle=l[2]||'#fff';x.fillText(l[0],0,0);x.restore()}X+=w[i]});x.restore()}

function dig(ch,p,t,a,b,sz,col){const k=pop(t,a,b);if(k<=0)return;const[X,Y]=p.length===2?p:proj(...p);const q=back(cl((t-a)/.25))*cl((b-t)/.1);x.save();x.translate(X,Y);x.scale(q,q);x.font=`900 ${sz}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=sz*.18;x.strokeStyle='#17131f';x.strokeText(ch,0,0);x.fillStyle=col;x.fillText(ch,0,0);x.restore()}
const YL='#ffd53e',BL='#8fd0ff';
function big(txt,X,Y,k,size,rot=0,ar=true){x.save();x.translate(X,Y);x.rotate(rot);x.scale(k,k);x.font=ar?`${size}px Bukra`:`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.14;x.strokeStyle='#241c30';x.strokeText(txt,0,0);x.fillStyle=YL;x.fillText(txt,0,0);x.restore()}
function face(t,f){if(PL.visible&&L.g.visible&&t<=66.05){let m='sleep',T0=0;for(const[a,q]of moods)if(t>=a){m=q;T0=a}faceAt(L.g.localToWorld(V(0,11.6,7)),8,m,T0,t,f)}
 mini.forEach((b,i)=>{if(b.p.visible&&t>75.5+[2,0,4,1,5,3][i]*.13){b.p.updateMatrixWorld(true);faceAt(b.g.localToWorld(V(0,11.6,7)),8*.23,'happy',75.5+[2,0,4,1,5,3][i]*.13,t,f+i*17)}});
 if(HR.visible){let m='happy',T0=77.3;for(const[a,q]of[[78.9,'look'],[79.45,'worry'],[80.23,'huh']])if(t>=a){m=q;T0=a}faceAt(HR.localToWorld(V(0,.6,1.6)),10.5,m,T0,t,f)}}
function faceAt(p,sz,m,T0,t,f){const[a,b]=proj(p.x,p.y,p.z),k=Math.abs(proj(p.x+sz,p.y,p.z)[0]-a);const pop1=1+.18*Math.exp(-(t-T0)*9)*Math.cos((t-T0)*26);x.save();x.translate(a,b);x.scale(pop1,2-pop1);x.lineCap='round';x.strokeStyle='#241c30';x.fillStyle='#241c30';
 const bl=(f%67<4)&&m!=='sleep'?.12:1,ew=k*.27,ex=k*.38;let lx=0,ly=0,eh=k*.34;if(m==='look'){lx=Math.sin(t*2.6)*k*.11;ly=.03*k}if(m==='worry'){ly=k*.10;lx=-k*.04+Math.sin(t*24)*k*.012;eh=k*.38}if(m==='huh'){lx=Math.sin(t*5)*k*.12}
 for(const s of[-1,1]){if(m==='sleep'){x.lineWidth=k*.09;x.beginPath();x.arc(s*ex,-k*.06,ew*.85,.35,2.79);x.stroke();continue}
  x.save();x.translate(s*ex,0);x.scale(1,bl);x.fillStyle='#fff';x.lineWidth=k*.055;x.beginPath();x.ellipse(0,0,ew,eh,0,0,7);x.fill();x.stroke();x.save();x.clip();x.fillStyle='#241c30';x.beginPath();x.arc(lx,ly,k*(m==='happy'?.165:.135),0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(lx+k*.05,ly-k*.06,k*.045,0,7);x.fill();if(m==='tired'){x.fillStyle='#e8a93a';x.fillRect(-ew*1.2,-eh*1.2,ew*2.4,eh*1.15);x.lineWidth=k*.06;x.beginPath();x.moveTo(-ew,-eh*.05);x.lineTo(ew,-eh*.05);x.stroke()}x.restore();x.restore();
  if(m==='worry'||m==='huh'){x.lineWidth=k*.07;x.beginPath();const up=m==='worry'?1:s;x.moveTo(s*ex-s*k*.2,-eh-k*(.10+.10*up));x.lineTo(s*ex+s*k*.2,-eh-k*(.10-.02*up));x.stroke()}}
 x.lineWidth=k*.075;const my=k*.56;x.beginPath();if(m==='happy'){x.moveTo(-k*.24,my-k*.05);x.quadraticCurveTo(0,my-k*.05,k*.24,my-k*.05);x.quadraticCurveTo(k*.16,my+k*.24,0,my+k*.24);x.quadraticCurveTo(-k*.16,my+k*.24,-k*.24,my-k*.05);x.fillStyle='#8e2430';x.fill();x.stroke()}else if(m==='sleep'){x.arc(0,my,k*.07,0,7);x.stroke()}else if(m==='worry'||m==='tired'){x.moveTo(-k*.18,my+k*.08);for(let i=1;i<=6;i++)x.lineTo(-k*.18+i*k*.06,my+k*(i%2?-.01:.08));x.stroke()}else{x.moveTo(-k*.12,my+k*.03);x.lineTo(k*.13,my-k*.02);x.stroke()}
 if(m==='sleep'&&t<14.9===false||m==='sleep'&&t<2.9){for(let i=0;i<2;i++){const u=(t*.7+i*.5)%1;x.globalAlpha=Math.sin(Math.PI*u);x.font=`900 ${k*(.32+.25*u)}px Mont`;x.textAlign='center';x.lineWidth=k*.09;x.strokeText('z',k*(1.1+.5*u),-k*(.8+.9*u));x.fillStyle='#fff';x.fillText('z',k*(1.1+.5*u),-k*(.8+.9*u))}}x.restore()}
function hud2(t,f){
 const G=(a,b,...q)=>tagAt(t,a,b,...q);face(t,f);const at=(a,b,z=4)=>{const p=PL.localToWorld(V(a,b,z));return[p.x,p.y,p.z]};
 if(between(t,15.95,17.3))big('؟',800,430,back(cl((t-15.95)/.2))*cl((17.3-t)/.1),300,.1*Math.sin(t*6));
 if(between(t,17.9,18.85))big('؟',800,430,back(cl((t-17.9)/.2)),380,.12*Math.sin(t*8));
 G(22.72,23.65,'مدخل 1',at(-13,42),-60,-330);G(22.95,23.65,'مدخل 2',at(13,42),60,-330);
 G(29.5,30.6,'السلك من هنا',at(0,64),210,-170);
 if(between(t,40.15,41.3)){const q=proj(...at(10.8,54,3));big('∞',q[0],q[1],back(cl((t-40.15)/.2))*cl((41.3-t)/.1),190,0,false)};
 const D=(a,b,ch)=>dig(ch,at(21,90),t,a,b,250,ch==='1'?YL:BL);D(46.0,47.4,'1');D(58.86,59.46,'0');D(59.52,60.0,'1');D(60.04,60.46,'0');D(60.52,61.1,'1');
 if(between(t,63.3,64.65))eq([['1',63.33,YL],['BIT',63.5]],300,t,210);
 if(between(t,65.17,66.05))big('LATCH',540,300,back(cl((t-65.17)/.22))*cl((66.05-t)/.1),230,0,false);
 if(between(t,73.04,73.98))big('SRAM',540,330,back(cl((t-73.04)/.22))*cl((73.98-t)/.08),270,0,false);
 if(between(t,74.2,75.32))eq([['≈',74.22],['1',74.3,YL],['ns',74.42]],330,t,230);
 G(76.3,77.2,'كاش المعالج',[7,8.6,0],60,-430);
 if(t>80.23)for(let i=0;i<3;i++){const u=cl((t-80.23-i*.13)/.2)*cl((81.4-t)/.12);if(u>0)big('؟',[250,540,830][i],[560,430,560][i],back(u),[190,260,190][i],[-.2,.1*Math.sin(t*7),.2][i])}
 for(const p of PICK)if(p[0]<70.5&&between(t,p[0]+.1,p[0]+.36)){const X=(p[1]-CX)*PC,Y=8+p[2]*PC;dig('1',[X,Y+13,90],t,p[0]+.1,p[0]+.36,150,YL)}
 for(const[X,Y,Z,q,sc]of eyes){const[a,b]=proj(X,Y,Z),k=Math.abs(proj(X+q,Y,Z)[0]-a)*.8;x.save();x.translate(a,b);const bl=(f+Math.round(X*9))%50<4?.15:1,lk=Math.sin(t*(sc?9:4)+X)*k*.1,bg=sc?1.2:1;for(const s of[-1,1]){x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=k*.06;x.beginPath();x.ellipse(s*k*.36,0,k*.28*bg,k*.32*bl*bg,0,0,7);x.fill();x.stroke();x.fillStyle='#241c30';x.beginPath();x.arc(s*k*.36+lk,0,k*.13*bl,0,7);x.fill()}x.restore()}
 if(t>81.4){const k=back(cl((t-81.4)/.28));x.save();x.translate(W/2,430);x.scale(k,k);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#17131f';x.strokeText('Code With D',0,0);x.fillStyle=YL;x.fillText('Code With D',0,0);x.restore()}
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
window.DUR=83.3;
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
 if(T9<81.4){x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()}
};
window.ready=true;
