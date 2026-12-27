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
// ================= STORAGE FROM SCRATCH =================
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
const BITS=[0,1,0,0,0,0,1,1]; // the letter C in ASCII
// ---- 1. the sheet of paper
const PP=grp();PP.position.set(0,5,84);const holes=[];{
 const s=new T.Shape();s.moveTo(-28,0);s.lineTo(28,0);s.lineTo(28,88);s.lineTo(-19,88);s.lineTo(-28,79);s.lineTo(-28,0);
 me(new T.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false}),M('#fff3d6',{s:.05,amt:.35}),PP,0,0,-1.2);
 const ln=M('#e2cfa4',{amt:0});for(let i=0;i<7;i++)rb(48,.5,.1,0,ln,PP,0,[5,9,13,17,53,57,84][i],.06);
 const ring=(x,y,r)=>{const o=me(new T.TorusGeometry(r,.28,8,40),M('#c9b283',{amt:0}),PP,x,y,.1);return o};
 const hole=(x,y,r,b)=>{ring(x,y,r);const g=grp(PP);g.position.set(x,y,.12);const d=me(new T.CircleGeometry(r*.98,40),M('#ffc53a',{em:'#ffab1e',ei:.9,amt:0}),g);const e=me(new T.TorusGeometry(r,.55,10,40),M('#a98a55',{amt:.2}),g,0,0,.1);const n=grp(PP);holes.push({g,n,x,y,r,b,chad:cyl(r*.95,r*.95,.5,M('#fff3d6',{amt:.2}),PP,x,y,3)})};
 hole(-13,68,7.6,1);hole(13,68,7.6,0);BITS.forEach((b,i)=>hole(-19.5+13*(i%4),i<4?43:28.5,4.7,b))}
const HT=[.80,3.55,...BITS.map((b,i)=>5.42+i*.17)];
// ---- 2. a mountain of cards
const NC0=620,cards=new T.InstancedMesh(new RoundedBoxGeometry(9,.35,5.4,1,.1),M('#ffffff',{amt:.25}),NC0);cards.frustumCulled=false;cards.castShadow=true;for(let i=0;i<NC0;i++)cards.setColorAt(i,new T.Color(['#fff3d6','#f3e2b8','#ffe9b8','#fffaf0'][i%4]));scene.add(cards);
// ---- 3. magnets
const PM=panel(0,5,84,58,92),mags=BITS.map((b,i)=>{const g=grp(PM);g.position.set(-20+13.3*(i%4),i<4?68:36,3);rb(8,10,5,1,C.red,g,0,5,0);rb(8,10,5,1,M('#2f78c9',{amt:.5}),g,0,-5,0);const n=plate('N',5,5,'#d8402f','#fff',.9),s=plate('S',5,5,'#2f78c9','#fff',.9);n.position.set(0,5.4,2.7);s.position.set(0,-5.4,2.7);g.add(n,s);const p1=plate('1',7,6.4,'#241c30','#ffd53e',.9),p0=plate('0',7,6.4,'#241c30','#8fd0ff',.9);for(const p of[p1,p0]){p.position.set(-20+13.3*(i%4),(i<4?68:36)-14.6,.3);PM.add(p)}return{g,p1,p0,b}});
// ---- 4. tape machine: two reels, a flat tape, rollers, a head block, capstan and pinch roller
const PT=grp();PT.position.set(0,5,84);{const dk=M('#d9cdb2',{s:.08,amt:.45});rb(62,96,4,2,C.steel2,PT,0,46,-3.4);rb(58,92,3,1.4,dk,PT,0,46,-1.6);const ln=M('#a8987a',{amt:.2});rb(50,.5,.3,0,ln,PT,0,48.5,0);rb(50,.5,.3,0,ln,PT,0,18,0);for(const sx of[-1,1])for(const y of[4,88]){const b=cyl(1.2,1.2,.8,C.steel,PT,sx*25.6,y,.3,24);b.rotation.x=Math.PI/2;rb(1.7,.3,.3,0,C.blk,PT,sx*25.6,y,.8).rotation.z=.6*sx}
 for(let k=0;k<5;k++){rb(6,4,1.6,.5,[C.cream,C.cream,C.org,C.cream,C.red][k],PT,-16+k*8,11,.6)}}
const TW0=1.1,TW1=8.1; // the tape runs between these depths
const packT=cv(512,512,x=>{x.fillStyle='#4a2c20';x.fillRect(0,0,512,512);x.translate(256,256);for(let r=60;r<256;r+=2.2){const q=rnd(Math.floor(r*7),2);x.strokeStyle=q>.86?'#7d5340':q>.5?'#553426':'#3a2118';x.lineWidth=1.5;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}});
function reel(x){const g=grp(PT);g.position.set(x,69,0);const RF=14,flange=()=>{const s=new T.Shape();s.absarc(0,0,RF,0,Math.PI*2,false);for(let k=0;k<3;k++){const a=k*2.0944,h=new T.Path(),r0=6.1,r1=12.3,w0=.55,w1=.80;h.absarc(0,0,r1,a-w1,a+w1,false);h.absarc(0,0,r0,a+w0,a-w0,true);h.closePath();s.holes.push(h)}const c=new T.Path();c.absarc(0,0,2.3,0,Math.PI*2,true);s.holes.push(c);return new T.ExtrudeGeometry(s,{depth:.45,bevelEnabled:true,bevelSize:.14,bevelThickness:.14,bevelSegments:1,curveSegments:40})};
 const mt=M('#c9cfd4',{s:.1,amt:.35}),f=grp(g);me(flange(),mt,f,0,0,.3);me(flange(),mt,f,0,0,TW1+.35);const hub=cyl(4.6,4.6,TW1-TW0+.6,M('#efe6d0',{amt:.3}),f,0,0,(TW0+TW1)/2,40);hub.rotation.x=Math.PI/2;const cap=cyl(2.2,2.5,1.6,C.blk,f,0,0,TW1+1.4,32);cap.rotation.x=Math.PI/2;for(let k=0;k<3;k++){const o=rb(.9,2.2,.6,.2,C.steel,f,Math.sin(k*2.094)*1.1,Math.cos(k*2.094)*1.1,TW1+2.2);o.rotation.z=-k*2.094;const sc=cyl(.45,.45,.4,C.steel2,f,Math.sin(k*2.094+1.05)*3.9,Math.cos(k*2.094+1.05)*3.9,TW1+1,16);sc.rotation.x=Math.PI/2}
 const wd=grp(g);const side=cyl(1,1,TW1-TW0,M('#4a2c20',{amt:.7,s:.3}),wd,0,0,(TW0+TW1)/2,64);side.rotation.x=Math.PI/2;const face=me(new T.CircleGeometry(1,64),M('#ffffff',{map:packT,amt:.15}),wd,0,0,TW1+.02);const mk=me(new T.RingGeometry(.985,1,64),M('#ffd53e',{em:'#ffb400',ei:.8,amt:0}),g,0,0,TW1+.06);return{g,wd,f,mk}}
const RL=reel(-14.5),RR=reel(14.5);
const roller=(x,y,r,m,cap=C.steel)=>{const g=grp(PT);g.position.set(x,y,0);const a=cyl(r,r,TW1-TW0+.3,m,g,0,0,(TW0+TW1)/2,40);a.rotation.x=Math.PI/2;for(const z of[TW0-.45,TW1+.45]){const b=cyl(r+.55,r+.55,.5,cap,g,0,0,z,40);b.rotation.x=Math.PI/2}const s=rb(r*1.1,.4,.3,0,C.blk,g,0,0,TW1+.75);return g};
const ROL=[[-24.6,44,2.3],[-17,33.2,2.6],[17,33.2,2.6],[24.6,44,2.3]],rolM=ROL.map(([x,y,r])=>roller(x,y,r,C.steel));
const capst=cyl(.8,.8,9.6,C.steel,PT,9.6,31.75,5,24);capst.rotation.x=Math.PI/2;const pinch=roller(9.9,35.3,2.5,M('#2a2630',{amt:.4}));
const headB=grp(PT);headB.position.set(0,35.55,0);for(const[x,c]of[[-5.4,'#d8402f'],[0,'#f0762a'],[5,'#2f8fd6']]){const s=new T.Shape();s.moveTo(-2,-5.4);s.lineTo(2,-5.4);s.lineTo(2,-1.4);s.quadraticCurveTo(1.9,0,0,0);s.quadraticCurveTo(-1.9,0,-2,-1.4);s.lineTo(-2,-5.4);me(new T.ExtrudeGeometry(s,{depth:7.4,bevelEnabled:false}),C.steel,headB,x,x?-1.78:0,.9).rotation.z=x?-Math.sign(x)*.3:0;const b=rb(4.4,3.4,8.6,.4,M(c,{amt:.4}),headB,x*1.12,-6.0,4.6)}rb(17.4,2,9.4,.5,C.blk,headB,0,-8.2,4.6);
const headL=me(new T.SphereGeometry(.95,16,12),M('#7bff9a',{em:'#3dff70',ei:0}),headB,0,-8.2,9.5);
// nine tracks across the tape, as on real computer tape: eight bits and a parity bit
const NCOL=96,colB=i=>{const L=[...'CODEWITHD'].map(c=>c.charCodeAt(0));const v=L[i%9];let p=0;const o=[];for(let k=7;k>=0;k--){const b=v>>k&1;p^=b;o.push(b)}o.push(p^1);return o};
const tapeT=cv(NCOL*32,320,(x,w,h)=>{x.fillStyle='#4a2a1d';x.fillRect(0,0,w,h);for(let i=0;i<NCOL;i++){const b=colB(i);for(let k=0;k<9;k++){x.fillStyle=b[k]?'#ff5a3c':'#4aa8ff';x.beginPath();x.roundRect(i*32+5,9+k*33.5,22,25,5);x.fill()}}});tapeT.wrapS=T.RepeatWrapping;
const brown=M('#6b4130',{amt:.3,s:.2}),NS=300,ribG=(n)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*2*3),u=new Float32Array(n*2*2),N=new Float32Array(n*2*3),ix=[];for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(ix);return g};
const tapeM=M('#ffffff',{map:tapeT,amt:.12,side:T.DoubleSide}),rib=me(ribG(NS),tapeM,PT),ribE=me(ribG(NS),brown,PT);brown.side=T.DoubleSide;rib.frustumCulled=ribE.frustumCulled=false;const CP=12.6; // units of tape per 9 columns
// the belt: straight tangents between circles, arcs around them. w=+1 counter-clockwise, -1 clockwise, 0 a point
function belt(cs){const pts=[],T1=[];for(let i=0;i<cs.length-1;i++){const[a,b]=[cs[i],cs[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),th=Math.atan2(dy,dx),q=(b[3]*b[2]-a[3]*a[2]),ph=Math.asin(cl(q/L,-1,1)),d=th-ph*-1*-1;const ang=th+Math.asin(cl((a[3]*a[2]-b[3]*b[2])/L,-1,1))*-1*-1;const nx=Math.sin(ang),ny=-Math.cos(ang);T1.push([[a[0]+nx*a[2]*a[3],a[1]+ny*a[2]*a[3]],[b[0]+nx*b[2]*b[3],b[1]+ny*b[2]*b[3]],ang])}
 for(let i=0;i<T1.length;i++){const[p,q,an]=T1[i];const n=Math.max(2,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.1));for(let k=0;k<n;k++)pts.push([lp(p[0],q[0],k/n),lp(p[1],q[1],k/n)]);if(i<T1.length-1){const c=cs[i+1];let da=T1[i+1][2]-an;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;const m=Math.max(1,Math.round(Math.abs(da)*c[2]/.45));for(let k=0;k<m;k++){const g=an+da*k/m;pts.push([c[0]+Math.sin(g)*c[2]*c[3],c[1]-Math.cos(g)*c[2]*c[3]])}}else pts.push(q)}return pts}
let beltP=[],beltL=[],beltH=0;
function setTape(rl,rr,F){const o=.18,cs=[[-14.5,69,rl,1],[...ROL[0].slice(0,2),ROL[0][2]+o,1],[...ROL[1].slice(0,2),ROL[1][2]+o,1],[0,35.55+.2,0,1],[...ROL[2].slice(0,2),ROL[2][2]+o,1],[...ROL[3].slice(0,2),ROL[3][2]+o,1],[14.5,69,rr,1]];
 beltP=belt(cs);beltL=[0];for(let i=1;i<beltP.length;i++)beltL.push(beltL[i-1]+Math.hypot(beltP[i][0]-beltP[i-1][0],beltP[i][1]-beltP[i-1][1]));let bi=0,bd=1e9;beltP.forEach((p,i)=>{const d=Math.hypot(p[0],p[1]-35.75);if(d<bd){bd=d;bi=i}});beltH=beltL[bi];
 for(const[G,z0,z1,off]of[[rib.geometry,TW0+.15,TW1-.15,0],[ribE.geometry,TW1-.15,TW1+.3,1]]){const P=G.attributes.position,N=G.attributes.normal,Uv=G.attributes.uv;for(let i=0;i<NS;i++){const j=Math.min(i,beltP.length-1),a=beltP[Math.max(0,j-1)],b=beltP[Math.min(beltP.length-1,j+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,p=beltP[j];P.setXYZ(i*2,p[0],p[1],z0);P.setXYZ(i*2+1,p[0],p[1],z1);N.setXYZ(i*2,nx,ny,off?1:0);N.setXYZ(i*2+1,nx,ny,off?1:0);const u=(beltL[j]-beltH-F)/CP*9/NCOL;Uv.setXY(i*2,u,0);Uv.setXY(i*2+1,u,1)}P.needsUpdate=N.needsUpdate=Uv.needsUpdate=true}}
const onBelt=s=>{let i=1;while(i<beltL.length-1&&beltL[i]<s)i++;const k=cl((s-beltL[i-1])/(beltL[i]-beltL[i-1]||1));return[lp(beltP[i-1][0],beltP[i][0],k),lp(beltP[i-1][1],beltP[i][1],k),Math.atan2(beltP[i][1]-beltP[i-1][1],beltP[i][0]-beltP[i-1][0])]};
const gold=me(new RoundedBoxGeometry(1.9,.5,TW1-TW0+.9,2,.2),M('#ffd53e',{em:'#ffb400',ei:.95}),PT);
const cRed=new T.Color('#ff5a3c'),cBlu=new T.Color('#4aa8ff');
const FA=(seg)=>{const N=9200,a=new Float32Array(N);for(let i=1;i<N;i++){const t=i*.01;let v=0;for(const[p,q,v0,v1]of seg)if(t>=p&&t<q)v=lp(v0,v1,ss(p,q,t));a[i]=a[i-1]+v*.01}return t=>{const f=cl(t*100,0,N-2),i=Math.floor(f);return lp(a[i],a[i+1],f-i)}};
const tapeF=FA([[19.3,22.0,9,12],[22.0,22.35,12,0],[24.1,24.5,0,260],[24.5,24.95,260,170],[24.95,25.14,170,0]]);
// ---- 5. the disc
const RINGS=[9.5,12,14.5,17,19.5,22,24.5],DC=[];RINGS.forEach((r,k)=>{const n=Math.round(6.283*r/3.6);for(let i=0;i<n;i++)DC.push([r,i/n*6.283,rnd(k*97+i,3)>.5?1:0])});
const discTex=cv(1024,1024,x=>{x.fillStyle='#c6ccd3';x.fillRect(0,0,1024,1024);const s=512/27.5;x.translate(512,512);for(const[r]of RINGS.map(r=>[r])){x.strokeStyle='#a9b1bb';x.lineWidth=2.05*s;x.beginPath();x.arc(0,0,r*s,0,7);x.stroke()}for(const[r,a,b]of DC){x.strokeStyle=b?'#ff5a3c':'#3f9cf5';x.lineWidth=1.5*s;x.beginPath();x.arc(0,0,r*s,-a-1.35/r,-a+1.35/r);x.stroke()}});
const blank=M('#c6ccd3',{amt:.15,s:.05}),dMat=M('#ffffff',{map:discTex,amt:.12});
function discModel(p){const g=grp(p),rot=grp(g);cyl(27.5,27.5,1.5,C.steel,rot,0,0,0,72);const top=me(new T.CircleGeometry(27.3,72),dMat,rot,0,.8,0);top.rotation.x=-Math.PI/2;cyl(6,6,2.6,C.steel2,rot,0,1,0,40);for(let k=0;k<6;k++)cyl(.7,.7,3,C.blk,rot,Math.cos(k*1.047)*4,1.4,Math.sin(k*1.047)*4,12);return{g,rot,top}}
const arP=V(31,0,20),arL=30,arD=Math.hypot(31,20),arA0=Math.atan2(20,-31);const armA=r=>arA0+Math.acos(cl((arD*arD+arL*arL-r*r)/(2*arD*arL),-1,1));
function armModel(p){const g=grp(p);g.position.set(arP.x,0,arP.z);const post=cyl(4.4,5,16,C.steel2,g,0,-5,0);const a=grp(g);const s=new T.Shape();s.moveTo(-4,-4);s.lineTo(arL-3,-1.1);s.lineTo(arL-3,1.1);s.lineTo(-4,4);s.lineTo(-4,-4);const b=me(new T.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:true,bevelSize:.3,bevelThickness:.3,bevelSegments:1}),C.steel,a,0,5.4,0);b.rotation.x=Math.PI/2;cyl(3.6,3.6,2.4,C.org,a,0,5.6,0);
 const pl=grp(a);pl.position.set(arL,5.5,0);pl.scale.setScalar(1.75);const f=me(new T.CapsuleGeometry(1.25,4.2,6,16),C.org,pl);f.rotation.x=Math.PI/2;rb(9.5,.45,2.2,.2,C.cream,pl,0,.3,0);rb(3.8,.4,1.3,.2,C.cream,pl,0,.5,-2.9);rb(.4,2,1.5,.15,C.red,pl,0,1.4,-2.9);const pr=grp(pl);pr.position.set(0,0,3.5);rb(4.4,.6,.3,.1,C.blk,pr);const tip=me(new T.ConeGeometry(.55,1.7,12),M('#ffd53e',{em:'#ffb400',ei:.7}),pl,0,-1.6,0);tip.rotation.x=Math.PI;rb(1.6,1.8,1.4,.2,C.steel2,pl,0,1.6,0);return{g,a,pl,pr,post}}
const DG=grp();DG.position.set(0,34,86);const dk=discModel(DG),ar=armModel(DG);const mot=grp(DG);cyl(8,9.5,8,C.blk,mot,0,-5.4,0);for(let k=0;k<9;k++){const o=rb(2.4,5,2.4,.4,C.cop,mot,Math.cos(k*.698)*9,-5.4,Math.sin(k*.698)*9);o.rotation.y=-k*.698}const base=grp(DG);rb(66,5,58,2,C.navy,base,2,-12,0);for(const sx of[-1,1])for(const sz of[-1,1])cyl(2.4,2.4,18,C.steel2,base,2+sx*28,-22,sz*24);
const gCell=me(new RoundedBoxGeometry(3.6,1.2,2.4,2,.3),M('#ffd53e',{em:'#ffb400',ei:.9}),dk.rot);
const dc=new T.InstancedMesh(new RoundedBoxGeometry(1.5,.6,2.7,2,.15),M('#ffffff',{amt:.2}),DC.length);dc.frustumCulled=false;DC.forEach((d,i)=>dc.setColorAt(i,d[2]?cRed:cBlu));scene.add(dc);
const hair=cyl(17,17,120,M('#6b4028',{s:.12,amt:.9}),DG,0,18,-24,48);hair.rotation.z=Math.PI/2;for(let k=0;k<14;k++){const o=me(new T.TorusGeometry(17.1,.5,8,48),M('#4e2d1b',{amt:.4}),hair,0,-54+k*8.3,0);o.rotation.x=Math.PI/2+.12*Math.sin(k*3)}
const cellT=cv(DC.length*10,64,(x,w,h)=>{x.fillStyle='#4a2a1d';x.fillRect(0,0,w,h);DC.forEach((d,i)=>{x.fillStyle=d[2]?'#ff5a3c':'#3f9cf5';x.fillRect(i*10+1.2,6,7.6,h-12)})});cellT.generateMipmaps=false;cellT.minFilter=T.LinearFilter;
const SP=6,NM=DC.length*SP+1,morph=me(ribG(NM),M('#ffffff',{map:cellT,amt:.1,side:T.DoubleSide}),X2);morph.frustumCulled=false;const mP=morph.geometry.attributes.position,mN=morph.geometry.attributes.normal,mU=morph.geometry.attributes.uv;for(let i=0;i<NM;i++){mU.setXY(i*2,i/(NM-1),0);mU.setXY(i*2+1,i/(NM-1),1)}
function setMorph(t){let a=0,pr=DC[0][0];const turns=[];for(let i=0;i<NM;i++){const u=i/(NM-1),c=Math.min(DC.length-1,Math.floor(i/SP)),[R0,a0]=DC[c],n=Math.round(6.283*R0/3.6),fr=(i/SP-c)-.5,ang=a0+fr*6.283/n,ring=RINGS.indexOf(R0),inR=(ang/6.283+.5/n);
  const T0=26.12+u*.82,k=ss(T0,T0+.4,t),q=ss(27.0,27.3,t),r=lp(R0-1.25+2.5*inR,R0,q);
  const X=Math.cos(ang)*r,Z=-Math.sin(ang)*r*-1,sg=u*46,lx=Math.sin(sg*.11+t*1.7)*5.5*Math.min(1,sg/14),lz=Math.cos(sg*.09+t*1.3)*4,ly=36+u*150-(t-25.6)*46;
  const y0=Math.max(ly,35.4+u*1.2),px=lp(lx,X,k),py=lp(y0,35.05,k)+Math.sin(Math.PI*k)*3,pz=86+lp(lz,Z,k);
  const hw=lp(1.5,.75,q)*(q>.5&&(fr<-.42&&a0<.01)?0:1),tw=sg*.05+t*.6;let wx=lp(Math.cos(tw),Math.cos(ang),k),wz=lp(Math.sin(tw),Math.sin(ang),k);const l=Math.hypot(wx,wz)||1;wx*=-hw/l;wz*=-hw/l;mP.setXYZ(i*2,px-wx,py,pz-wz);mP.setXYZ(i*2+1,px+wx,py,pz+wz);const nx=-Math.sin(tw)*(1-k),nz=Math.cos(tw)*(1-k),nl=Math.hypot(nx,nz,k)||1;mN.setXYZ(i*2,nx/nl,k/nl,nz/nl);mN.setXYZ(i*2+1,nx/nl,k/nl,nz/nl)}mP.needsUpdate=mN.needsUpdate=true}
const spin=FA([[27.5,28.6,0,17],[28.6,35.4,17,17],[35.4,36.6,17,2],[37.8,43.3,1.9,1.9]]);
const armR=t=>t<37.7?kf(t,[[30.4,33],[31.0,20],[32.5,20],[33.5,17],[35.2,17]]):kf(t,[[38.4,22],[38.8,11],[39.5,11],[39.85,24],[40.4,24],[40.75,12],[41.1,12],[41.5,23],[41.85,17]]);
// ---- 6. the sealed room
const RM=grp();RM.position.set(0,10,84);{const w=M('#f0dcae',{s:.12,amt:.6});rb(52,4,30,1,w,RM,0,2,0);rb(52,4,30,1,w,RM,0,60,0);rb(4,58,30,1,w,RM,-24,31,0);rb(44,54,3,.4,M('#27315c',{s:.1,amt:.7}),RM,0,31,-13);for(const s of[-1,1])for(const y of[3,60]){const b=cyl(1.1,1.1,1,C.steel,RM,s*24,y,15.2);b.rotation.x=Math.PI/2}rb(54,3,2,.6,C.org,RM,0,62.5,14);rb(54,3,2,.6,C.org,RM,0,-.5,14)}
const wallM=M('#f0dcae',{s:.12,amt:.6,em:'#ffae12',ei:0}),wallR=rb(4,58,30,1,wallM,RM,24,31,0);
const NE=15,els=[];for(let i=0;i<NE;i++){const c=i%4,r=Math.floor(i/4);els.push({o:me(new T.SphereGeometry(4.1,24,18),M('#ffd53e',{em:'#ffae12',ei:.75,amt:.2}),RM),x:-14.5+9.7*c+(r%2)*1.2,y:10+r*12.6,T0:50.35+i*.17})}
// ---- 7. billions of rooms
const TW=grp(),NX=8,NY=13,NZ=3,NR=NX*NY*NZ,rmB=new T.InstancedMesh(new RoundedBoxGeometry(5.1,5.1,5.1,2,.5),M('#f0dcae',{amt:.4,s:.1}),NR),rmL=new T.InstancedMesh(new T.BoxGeometry(3.7,3.7,.5),M('#ffffff',{em:'#ffffff',ei:.12,amt:0}),NR);for(const o of[rmB,rmL]){o.frustumCulled=false;o.castShadow=true;TW.add(o)}
const lOn=new T.Color('#ffc21e'),lOff=new T.Color('#27315c');
function cardModel(p){const g=grp(p);rb(15,52,1.4,.6,M('#1f8a5b',{s:.12,amt:.5}),g,0,26,0);for(let k=0;k<9;k++)if(k!==6)rb(1,3.4,1.6,.1,C.gold??C.cop,g,-6+k*1.5,1.4,0);for(const y of[13,27])rb(11.4,11,2.2,.5,C.blk,g,0,y,1);rb(8,6.4,2.2,.5,C.steel2,g,0,38,1);for(let k=0;k<4;k++)rb(1.6,1,1.6,.2,C.cream,g,-5+k*3.2,44,.8);const c=cyl(2,2,1.6,C.steel,g,0,51,0);c.rotation.x=Math.PI/2;return g}
const CD=cardModel(X2);
// ---- 8. what lives inside: photos, messages, games
const tex=[cv(256,256,x=>{x.fillStyle='#fff';x.fillRect(0,0,256,256);x.fillStyle='#8fd6f2';x.fillRect(16,16,224,190);x.fillStyle='#ffd53e';x.beginPath();x.arc(186,66,26,0,7);x.fill();x.fillStyle='#2b9c6a';x.beginPath();x.moveTo(16,206);x.lineTo(92,90);x.lineTo(150,170);x.lineTo(184,130);x.lineTo(240,206);x.fill()}),cv(256,256,x=>{x.fillStyle='#2fbf71';x.fillRect(0,0,256,256);x.fillStyle='#fff';x.beginPath();x.roundRect(36,54,184,116,34);x.fill();x.beginPath();x.moveTo(70,160);x.lineTo(66,214);x.lineTo(122,166);x.fill();x.fillStyle='#2fbf71';for(let k=0;k<3;k++){x.beginPath();x.arc(84+k*44,112,13,0,7);x.fill()}}),cv(256,256,x=>{x.fillStyle='#6a4fd0';x.fillRect(0,0,256,256);x.fillStyle='#fff';x.beginPath();x.roundRect(30,80,196,104,50);x.fill();x.fillStyle='#241c30';x.fillRect(62,122,44,14);x.fillRect(77,107,14,44);x.fillStyle='#ff5a3c';x.beginPath();x.arc(168,142,12,0,7);x.fill();x.fillStyle='#ffb400';x.beginPath();x.arc(190,118,12,0,7);x.fill()})];
const tiles=[];for(let i=0;i<27;i++){const g=grp();rb(9.4,9.4,1,.8,C.white,g);const p=me(new T.PlaneGeometry(8.6,8.6),M('#ffffff',{map:tex[i%3],amt:.1}),g,0,0,.56);tiles.push({g,k:i%3,T0:[71.1,72.75,73.6][i%3]+Math.floor(i/3)*.045,a:i/27*6.283*3.3,r:15+13*rnd(i,2),y:rnd(i,3)*62})}
// ---- 9. names, at last
const PS=panel(0,5,84,58,96),shelf=[];[[72,'HDD',79.42,78.2],[47,'SSD',81.42,80.3],[22,'M.2',83.65,82.3]].forEach(([y,n,T0,T1],k)=>{rb(54,1.8,12,.5,C.org,PS,0,y-1,5);const pl=grp(PS);rb(25,12,2,1,C.navy,pl);const q=plate(n,23,10,'#241c30','#ffd53e',.86);q.position.z=1.1;pl.add(q);pl.position.set(13.6,y+8,5);const ob=grp(PS);ob.position.set(-14,y,6);let m=null;if(k===0){m=discModel(ob);const a=armModel(ob);for(const o of[m.g,a.g]){o.scale.setScalar(.4)}a.g.position.multiplyScalar(.4);a.a.rotation.y=armA(17);const w=grp(ob);w.add(m.g,a.g);w.position.set(0,9.6,0);w.rotation.x=.95;m.w=w}else if(k===1){for(let i=0;i<12;i++){const c=grp(ob);rb(5,5,5,.5,M('#f0dcae',{amt:.4}),c);rb(3.6,3.6,.6,0,i%5===1||i%7===3?M('#27315c',{amt:0}):M('#ffc21e',{em:'#ffae12',ei:.6,amt:0}),c,0,0,2.4);c.position.set(-8.1+(i%4)*5.4,3+Math.floor(i/4)*5.4,0)}}else{const c=cardModel(ob);c.scale.setScalar(.42);c.rotation.z=-Math.PI/2;c.position.set(-11,7.5,1)}shelf.push({pl,ob,T0,T1,m,y})});

// ---------- clock and cameras
const T2=-1,OT=t=>t;
const K3=[{t:-1,d:.01,p:[-12,60,178],g:[-6,58,84],dp:[8,-2,14],dg:[4,-1,0],f:46},
 {t:2.5,d:.4,p:[10,58,216],g:[0,50,84],dp:[-8,0,-6],dg:[0,0,0],f:46},
 {t:5.05,d:.36,p:[-14,50,214],g:[0,43,84],dp:[16,2,-6],dg:[0,1,0],f:46},
 {t:8.35,d:.45,p:[-30,46,262],g:[0,28,100],dp:[40,14,6],dg:[0,3,0],f:50},
 {t:12.55,d:.45,p:[26,54,236],g:[0,42,84],dp:[-16,0,-8],dg:[0,1,0],f:46},
 {t:16.85,d:.4,p:[-22,54,232],g:[0,43,84],dp:[16,0,-8],dg:[0,0,0],f:46},
 {t:19.2,d:.4,p:[-30,76,132],g:[-7,33,88],dp:[14,-1,2],dg:[7,.5,0],f:40},
 {t:20.95,d:.6,p:[-26,78,222],g:[0,46,86],dp:[12,-4,4],dg:[0,0,0],f:46},
 {t:22.3,d:.4,p:[-26,84,150],g:[-11,68,88],dp:[4,-1,-10],dg:[-1,.5,0],f:40},
 {t:23.95,d:.35,p:[-20,88,196],g:[-4,48,87],dp:[8,-2,-10],dg:[2,-3,0],f:46},
 {t:24.72,d:.34,p:[-12,68,136],g:[0,31,88],dp:[8,-3,-8],dg:[0,0,0],f:44},
 {t:25.55,d:.42,p:[-20,112,206],g:[0,30,86],dp:[18,-10,-8],dg:[0,0,0],f:46},
 {t:29.85,d:.42,p:[-26,72,186],g:[2,33,84],dp:[16,-8,-10],dg:[0,0,0],f:44},
 {t:32.45,d:.4,p:[-22,47,152],g:[2,39,82],dp:[8,-5,-12],dg:[3,0,0],f:46},
 {t:35.0,d:.4,p:[24,72,176],g:[2,33,86],dp:[-14,8,4],dg:[0,0,0],f:46},
 {t:37.85,d:.42,p:[14,122,196],g:[2,28,86],dp:[-14,-6,-6],dg:[0,0,0],f:46},
 {t:43.4,d:.4,p:[-22,76,238],g:[0,36,86],dp:[10,-4,-4],dg:[0,0,0],f:46},
 {t:46.45,d:.5,p:[0,60,232],g:[0,36,80],dp:[0,0,0],dg:[0,0,0],f:46},
 {t:48.35,d:.45,p:[-24,44,232],g:[0,34,84],dp:[18,0,-10],dg:[2,0,0],f:46},
 {t:53.4,d:.4,p:[18,46,214],g:[0,36,84],dp:[-12,-2,-6],dg:[0,0,0],f:46},
 {t:57.0,d:.45,p:[-14,42,214],g:[0,30,84],dp:[12,0,-10],dg:[0,0,0],f:46},
 {t:60.25,d:.45,p:[26,58,240],g:[0,42,84],dp:[-20,6,-4],dg:[0,2,0],f:48},
 {t:63.55,d:.45,p:[-20,56,226],g:[0,40,84],dp:[16,-2,-16],dg:[0,2,0],f:46},
 {t:66.8,d:.45,p:[10,54,214],g:[0,43,84],dp:[-8,-2,-34],dg:[0,0,0],f:44},
 {t:70.55,d:.4,p:[-18,56,238],g:[0,40,84],dp:[18,0,-8],dg:[0,0,0],f:46},
 {t:75.35,d:.42,p:[-22,56,262],g:[0,40,90],dp:[20,-4,-6],dg:[0,0,0],f:46},
 {t:77.75,d:.42,p:[-14,72,226],g:[0,62,84],dp:[8,0,-4],dg:[0,-1,0],f:46},
 {t:80.0,d:.36,p:[12,58,226],g:[0,46,84],dp:[-8,0,-4],dg:[0,-1,0],f:46},
 {t:82.0,d:.36,p:[-10,48,228],g:[0,33,84],dp:[8,2,8],dg:[0,3,0],f:46},
 {t:84.75,d:.42,p:[-14,62,196],g:[-7,62,84],dp:[4,3,-54],dg:[-5,8,0],f:46},
 {t:87.55,d:.6,p:[0,136,372],g:[0,42,60],dp:[0,26,46],dg:[0,0,0],f:50}];
function board(fn){const x=city.scr.userData.x;x.direction='ltr';x.fillStyle='#141a2b';x.fillRect(0,0,1024,640);x.textAlign='center';x.textBaseline='alphabetic';fn(x);city.scr.needsUpdate=true}
function pulsesAt(s,on){for(let i=0;i<160;i++){const ln=(i%27)-13,u=((s*1.9+rnd(i))%1),far=1-u,side=i%3;let x,z,ry=0;const e=lp(28,74,far);if(side===0){x=-e;z=ln*2.1}else if(side===1){x=ln*2.1+(ln>0?1:-1)*far*4;z=e;ry=Math.PI/2}else{x=e*.6+11;z=ln*2.1}dm.position.set(x,.35,z);dm.rotation.set(0,ry,0);dm.scale.set(4.6,.7,.8);dm.updateMatrix();pulse.setMatrixAt(i,on>rnd(i,4)?dm.matrix:hide)}pulse.instanceMatrix.needsUpdate=true}

let eyes=[];function hideAct2(){}
const vis=(o,t,a,b)=>o.visible=between(t,a,b);
function state2(t){
 U.time.value=t;puffL.length=0;aN=0;eyes=[];const f=Math.round(t*FPS);
 let sh=0;const hit=(a,k,d=7)=>{if(t>a)sh+=k*Math.exp(-(t-a)*d)};hit(.8,1.6);for(let i=0;i<8;i++)if(BITS[i])hit(HT[i+2],.6);if(between(t,9.2,11))sh+=.4;hit(12.2,1);hit(17.5,.5);hit(25.12,.8);if(between(t,24.3,25.1))sh+=.3;hit(35.5,1.8,3);if(between(t,35.5,36.9))sh+=.5;hit(44.15,.9);hit(45.0,.9);hit(45.85,1.2);hit(48.86,1.3);for(const e of els)hit(e.T0+.3,.25,12);hit(58.2,1.2);if(between(t,62.2,63.5))sh+=.35;hit(65.75,.9);hit(76.8,1.4);hit(79.44,1.2);hit(81.44,1.2);hit(83.67,1.2);
 const c=camAt(K3,t);cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;const still=between(t,46.95,48.35);cam.up.set(still?0:Math.sin(t*1.3)*.010,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(const o of[water,rig,ice,drops])o.visible=false;city.gauge.visible=false;city.trucks.forEach((g,i)=>g.visible=i>3);
 const cut=ss(58.16,58.3,t)*(1-ss(60.3,60.6,t)),dusk=Math.max(cut,.75*ss(67.2,68.0,t)*(1-ss(70.55,70.85,t)));skyU.uDusk.value=dusk;U.power.value=1-.9*dusk;sun.color.set('#ffe2ae').lerp(new T.Color('#8f86ff'),dusk);sun.intensity=lp(2.75,.55,dusk);hemi.intensity=lp(1.35,.55,dusk);U.heat.value=.2;pl.intensity=3;pl.position.set(0,14,0);
 // --- paper
 PP.visible=t<8.57||between(t,84.96,87.6);const back2=t>80;holes.forEach((h,i)=>{const T0=HT[i],on=back2||t>T0;h.g.visible=h.b===1&&on;h.n.visible=on;const q=back2?1:back(cl((t-T0)/.22));h.n.scale.setScalar(Math.max(.01,q));h.g.scale.setScalar(Math.max(.01,q));const u=t-T0;h.chad.visible=!back2&&h.b===1&&u>0&&u<1.1;h.chad.position.set(h.x+u*9*(i%2?1:-1),h.y+8*u-58*u*u,4+u*26);h.chad.rotation.set(1.57+u*9,u*6,0);if(h.b&&between(u,0,.3)&&!back2){const p=h.g.getWorldPosition(V(0,0,0));p.z+=1;star(p,h.r*2.6*(1-u/.45),f,14)}});PP.rotation.y=.05*Math.sin(t*1.1);
 // --- mountain of paper
 {const on=between(t,8.55,13.05);for(let i=0;i<NC0;i++){if(!on){cards.setMatrixAt(i,hide);continue}const hh=Math.pow(rnd(i,1),1.5),r=(1-hh)*46*Math.sqrt(rnd(i,2)*.7+.3),a=rnd(i,3)*6.283,y=6+hh*62,T0=8.35+hh*2.1+rnd(i,4)*.35,u=(t-T0)/.55;let X=Math.cos(a)*r,Y=y,Z=100+Math.sin(a)*r*.8,rx=(rnd(i,5)-.5)*.7,rz=(rnd(i,6)-.5)*.7;const k=1-cl(u);Y+=k*(90+40*rnd(i,7));rx+=k*7;rz+=k*4;const v=t-12.12-rnd(i,8)*.12-(X+46)/92*.12;if(v>0){X+=v*(120+120*rnd(i,9));Y+=v*(60+120*rnd(i,4))-40*v*v;Z+=v*60*(rnd(i,5)-.3);rx+=v*14;rz+=v*11}put(cards,i,u>0,X,Y,Z,1,1,1,rx,a,rz)}cards.instanceMatrix.needsUpdate=true}
 // --- magnets
 vis(PM,t,12.6,19.4);mags.forEach((g,i)=>{const T0=13.2+i*.07;g.g.visible=t>T0;const w=i*.045;const st=[[13,i%2],[14.72+w,1],[15.95+w,0],[17.15+w,g.b]];let r=st[0][1]?0:Math.PI,cur=st[0][1];for(let k=1;k<4;k++)if(t>st[k][0]){const to=st[k][1]?0:Math.PI,u=cl((t-st[k][0])/.22);r=lp(r,to,back(u));cur=st[k][1]}g.g.rotation.z=r;g.g.scale.setScalar(Math.max(.01,back(cl((t-T0)/.22))));g.g.position.z=3+land(t,T0+.2,.2,30);const nm=t>14.72+w;g.p1.visible=nm&&cur===1;g.p0.visible=nm&&cur===0});
 // --- tape
 vis(PT,t,19.4,25.75);if(PT.visible){const F=tapeF(t),tot=tapeF(26),pr=cl(F/tot),rad=(p)=>Math.sqrt(lp(12.0*12.0,6.2*6.2,p)),rl=rad(pr),rr=rad(1-pr);for(const[W,r]of[[RL,rl],[RR,rr]])W.wd.scale.set(r,r,1);RL.f.rotation.z=RL.wd.rotation.z=F/rl;RR.f.rotation.z=RR.wd.rotation.z=F/rr;RR.mk.visible=false;RL.mk.visible=t>21.95&&rl>6.75;RL.mk.scale.set(6.7,6.7,1);setTape(rl,rr,F);rolM.forEach((g,i)=>g.rotation.z=F/ROL[i][2]);pinch.rotation.z=-F/2.5;capst.rotation.y=F/.8;
  const s=beltH-(tot-F);gold.visible=t>21.95;if(s<0){const a=F/rl+2.2,r=6.7;gold.position.set(-14.5+Math.cos(a)*r,69+Math.sin(a)*r,TW1/2+.9);gold.rotation.z=a+Math.PI/2}else{const[x,y,a]=onBelt(s);gold.position.set(x-Math.sin(a)*.2,y+Math.cos(a)*.2,(TW0+TW1)/2+.2);gold.rotation.z=a}
  headL.material.emissiveIntensity=t>25.1?1.8:0;if(between(t,25.1,25.6))star(headB.localToWorld(V(0,.5,8.6)),11*(1-(t-25.1)),f,14)}
 // --- disc, needle, motor
 vis(DG,t,25.75,46.4);{const th=spin(t),thr=t-44.12,ta=t-45.0,tm=t-45.86,grow=back(cl((t-26.35)/.5));dk.g.visible=t>26.35;dk.g.scale.setScalar(Math.max(.01,grow));dk.rot.rotation.y=-th;const crash=between(t,36.55,37.95);dk.top.material=t<27.42||crash?blank:dMat;dk.g.position.set(0,0,0);dk.g.rotation.set(0,0,0);if(thr>0){dk.g.position.set(-thr*150,thr*95-20*thr*thr,thr*40);dk.g.rotation.set(thr*3,0,thr*7);dk.g.visible=thr<1.2}
  const slow=between(t,37.9,44.6);gCell.visible=slow;{const a0=spin(42.95)+Math.PI*0;const hx=arP.x+Math.cos(armA(17))*arL,hz=arP.z-Math.sin(armA(17))*arL;const hang=Math.atan2(-hz,hx),a=hang+a0;gCell.position.set(Math.cos(a)*17,1.2,-Math.sin(a)*17);gCell.rotation.y=a+Math.PI/2}
  ar.g.visible=t>30.3;const r=armR(t);let ay=armA(r);if(t<31)ay=lp(armA(22)+-1.1,armA(20),back(cl((t-30.45)/.5)));if(!Number.isFinite(ay))ay=armA(22);ar.a.rotation.y=ay;const fly=ss(31.3,31.7,t)*(1-ss(32.35,32.75,t));let hv=t<31.3?.5:fly*(8+1.6*Math.sin(t*9))+.6;if(t>32.7&&t<35.4)hv=.6+.12*Math.sin(t*20);if(between(t,35.4,37.8))hv=-.5;ar.pl.position.y=5.1+hv;ar.pl.rotation.z=.18*Math.sin(t*6)*fly;ar.pr.rotation.z=t*41;ar.g.position.set(arP.x,0,arP.z);ar.g.rotation.set(0,0,0);if(ta>0){ar.g.position.set(arP.x-ta*60,ta*135-30*ta*ta,arP.z+ta*30);ar.g.rotation.set(ta*4,ta*9,-ta*5);ar.g.visible=ta<1.2}
  mot.position.set(0,0,0);mot.rotation.set(0,0,0);if(tm>0){mot.position.set(-tm*40,tm*190-60*tm*tm,tm*60);mot.rotation.set(tm*7,tm*9,tm*3)}base.position.y=t>46?-(t-46)*(t-46)*260:0;hair.visible=between(t,32.6,35.2);
  // cells: from a hanging ribbon into rings, and off the disc in the crash
  const w=V(0,0,0),show=crash;morph.visible=between(t,25.75,27.42);if(morph.visible)setMorph(t);for(let i=0;i<DC.length;i++){const[R0,a0]=DC[i];if(!show){dc.setMatrixAt(i,hide);continue}const X=Math.cos(a0-th)*R0,Z=-Math.sin(a0-th)*R0*-1;if(!crash){const T0=26.15+i/DC.length*.75,u=ss(T0,T0+.42,t),lx=Math.sin(i*.07+t*2)*5,ly=36+(i*.62-(t-25.5)*34);const y0=Math.max(ly,34.6+i*.02);put(dc,i,true,lp(lx,X,u),lp(y0,35.2,u),86+lp(Math.cos(i*.07)*4,Z,u),1,1,1,lp(1.57,0,u),lp(0,-a0+th,u),0)}else{const v=t-36.55-rnd(i,1)*.18,q=Math.max(0,v),dx=(rnd(i,2)-.5)*110,dz=(rnd(i,3)-.3)*90;put(dc,i,true,X+dx*q,35.2+q*(40+60*rnd(i,4))-70*q*q,86+Z+dz*q,1,1,1,q*12*rnd(i,5),-a0+th,q*9)}}dc.instanceMatrix.needsUpdate=true;
  X2.updateMatrixWorld(true);const hp=ar.pl.localToWorld(V(0,-2.2,0));if(between(t,35.42,36.9)){star(hp,8+5*rnd(f,3),f,12);for(let i=0;i<3;i++)bolt(hp,V(hp.x+(rnd(f+i,1)-.5)*26,hp.y+4+rnd(f+i,2)*14,hp.z+(rnd(f+i,3)-.2)*16),.22,f*5+i*11,4)}if(between(t,35.5,38))for(let i=0;i<22;i++){const u=(t*1.3+rnd(i))%1;puff(hp.x+(rnd(i,1)-.5)*8,hp.y+u*26,hp.z+(rnd(i,2)-.5)*6,(1.6+2.4*rnd(i,3))*Math.sin(Math.PI*Math.pow(u,.6))*ss(35.5,35.8,t),i%3?.55-u*.5:1,rnd(i,6))}
  if(slow&&between(t,42.93,43.4))star(hp,12*(1-(t-42.93)*1.6),f,14);for(const[T0,q]of[[44.12,V(0,34,90)],[45.0,V(30,38,106)],[45.86,V(0,30,88)]])if(between(t,T0,T0+.22))star(q,20*(1-(t-T0)*3),f,14)}
 // --- the sealed room
 vis(RM,t,48.55,61.15);{RM.position.y=10+land(t,48.86,.3,90);const sc=1-ss(60.72,61.1,t)*.9;RM.scale.setScalar(sc);let glow=0;const ex=[55.35,56.75];els.forEach((e,i)=>{const T0=e.T0,wob=1.1;let x=e.x+Math.sin(t*2.1+i*1.9)*wob,y=e.y+Math.sin(t*2.7+i*2.3)*wob,z=-2+4*rnd(i,2);const s=ss(T0,T0+.55,t),o=ss(ex[0]+i*.018,ex[0]+.42+i*.018,t),b=ss(ex[1]+i*.02,ex[1]+.42+i*.02,t),k=t<ex[0]?1-s:o*(1-b);x=lp(x,70+rnd(i,4)*10,k);y=lp(y,24+(i%3)*6,k);e.o.position.set(x,y,z);e.o.visible=t>T0-.1&&k<.985;const cr=Math.exp(-Math.pow((x-24)/5,2));glow=Math.max(glow,k>.02&&k<.98?cr:0);const sq=1+.35*cr;e.o.scale.set(sq,1/sq,1/sq);if(cr>.3&&k>.02&&k<.98)star(RM.localToWorld(V(24,y,16)),8*cr,f+i,12);if(e.o.visible&&t<60.7){const p=RM.localToWorld(V(x,y+.4,z+4.1));eyes.push([p.x,p.y,p.z,4.1,t>58.3?1:0])}});wallM.emissiveIntensity=glow*.9}
 // --- billions of rooms, then smaller and smaller
 vis(TW,t,60.75,66.0);{const k=ss(63.9,65.7,t),s=lp(1,.09,k);TW.scale.setScalar(s);TW.position.set(lp(0,-10,k),lp(9,57,k),lp(84,90,k));TW.rotation.y=.12*Math.sin(t*.9)+k*6.283;let n=0;for(let y=0;y<NY;y++)for(let z=0;z<NZ;z++)for(let x=0;x<NX;x++){const T0=y<4?60.85+Math.hypot(x-3.5,(y-1.5)*1.6)*.13+z*.06:62.2+(y-4)*.125+rnd(n,1)*.05,q=back(cl((t-T0)/.2)),ok=t>T0;const X=(x-3.5)*5.6,Y=3+y*5.6+(1-cl((t-T0)/.2))*14*(y>3?1:0),Z=(1-z)*5.6;put(rmB,n,ok,X,Y,Z,Math.max(.01,q));put(rmL,n,ok,X,Y,Z+2.45,Math.max(.01,q));rmL.setColorAt(n,rnd(n,Math.floor(t*5+rnd(n,3)*5))>.45?lOn:lOff);n++}rmB.instanceMatrix.needsUpdate=rmL.instanceMatrix.needsUpdate=rmL.instanceColor.needsUpdate=true}
 // --- the little card beside a finger
 CD.visible=between(t,64.6,77.96);{const u=back(cl((t-64.7)/.45)),mid=ss(70.6,71.0,t);CD.position.set(lp(-10,0,mid),lp(-60,10,u)+(t>70.6?1.5*Math.sin(t*2.4):0),88);CD.scale.setScalar(1+.12*Math.exp(-Math.pow((t-65.8)/.12,2))+.1*Math.sin(Math.PI*cl((t-74.4)/.5))+(t>75.9?.12:0));CD.rotation.y=t>70.6?.35*Math.sin(t*1.7):.10*Math.sin(t*2)}if(between(t,65.7,66.15))star(V(-10,57,92),20*(1-(t-65.7)*2),f,14);
 if(between(t,76.8,77.3))star(V(0,42,84),50*(1-(t-76.8)*1.6),f,18);
 tiles.forEach((o,i)=>{const u=back(cl((t-o.T0)/.5)),v=ss(74.25+rnd(i,5)*.35,74.75+rnd(i,5)*.35,t),k=u*(1-v),a=o.a+t*.7;o.g.visible=t>o.T0&&v<.99;o.g.position.set(Math.cos(a)*o.r*k*1.0,lp(38,8+o.y,k),90+Math.sin(a)*14*k+4);o.g.scale.setScalar(Math.max(.01,Math.min(1,k*1.05)));o.g.rotation.set(0,.25*Math.sin(t*2+i),.2*Math.sin(t*1.6+i*2))});
 // --- names
 PS.visible=between(t,77.96,84.96)||t>87.6;shelf.forEach(s=>{s.pl.visible=t>s.T0-.22;s.pl.position.z=5+land(t,s.T0,.22,70);const on=ss(s.T1-.1,s.T1+.15,t)*(t>84.7?0:1-ss(s.T0+1.3,s.T0+1.6,t));s.ob.scale.setScalar(1+.12*on*Math.abs(Math.sin((t-s.T1)*5)));if(s.m)s.m.rot.rotation.y=-t*(5+8*on);if(between(t,s.T0,s.T0+.3))star(PS.localToWorld(V(13.6,s.y+8,4)),24*(1-(t-s.T0)*2.4),f,16)});
 X2.updateMatrixWorld(true);
 // --- hands
 HD.forEach(h=>h.visible=false);skinM.emissiveIntensity=0;const pw=(i,dz=0)=>PP.localToWorld(V(holes[i].x,holes[i].y,dz));
 if(t<8.2){if(t<5){const m=ss(2.45,2.95,t),a=pw(0),b=pw(1),p=a.lerp(b,m);const dn=t<2.4?kf(t,[[0,.55],[.5,.72],[.80,1.05],[1.35,1.05],[1.7,.8]]):kf(t,[[2.4,.8],[3.0,.84],[3.5,1],[4.1,1],[4.7,.2]]);p.z+=2;tipP(1,p,dn)}else{const q=cl((t-5.42)/.17,0,7.0),i=Math.floor(q),fr=q-i,p=pw(2+Math.min(7,i)).lerp(pw(2+Math.min(7,i+1)),ss(.45,1,fr));const dn=(t>5.35&&t<6.75?.93+.09*Math.cos(fr*6.283):kf(t,[[5,.2],[5.38,.95],[6.75,1],[7.1,.0]]));p.z+=1.5;tipP(1,p,dn)}}
 if(between(t,11.6,12.9)){const u=ss(11.95,12.45,t);tipP(1,V(lp(-46,95,u),34,132),1,V(-.25,-.55,.8).normalize(),1.25)}
 if(between(t,43.5,46.5)){const J=[[44.12,V(4,34,112),1],[45.0,V(14,35,112),1],[45.86,V(4,28,108),0]];for(const[T0,p,i]of J)if(between(t,T0-.5,T0+.36)){const n=kf(t,[[T0-.5,0],[T0-.12,.86],[T0,1.12],[T0+.1,1.05],[T0+.36,0]]);tipP(i,p,n)}}
 if(between(t,49.9,53.4)){const n=kf(t,[[49.9,0],[50.3,.9],[52.95,.9],[53.35,0]]);tipP(1,V(43+2.5*Math.sin(t*18),40,92),n,V(.72,-.5,.48).normalize())}
 if(between(t,64.7,71)){const n=kf(t,[[64.7,0],[65.3,1],[70.55,1],[70.95,0]]);tipP(1,V(13,56,88),n,V(.07,-1,.05).normalize(),1.9,.12)}
 // --- wires (none here), people, confetti
 for(let i=0;i<420;i++)cur.setMatrixAt(i,hide);cur.instanceMatrix.needsUpdate=true;for(let i=0;i<300;i++)chips.setMatrixAt(i,hide);chips.instanceMatrix.needsUpdate=true;
 crowd(t,between(t,75.5,77.96)||t>87.6,1);const cheer=Math.max(press(t,[[7.4,8.2],[25.1,25.7],[59.6,60.2],[65.8,66.5]],.15),ss(75.9,76.2,t)),tz=t>46.95&&t<48.35?46.95:t;city.men.forEach((o,i)=>{const p=i*1.7,j=Math.abs(Math.sin(tz*9+p));o.g.position.set(o.x*1.25,cheer*j*3,o.z);o.g.rotation.y=o.ry;o.arms[0].rotation.set(0,0,-.15-cheer*2.4);o.arms[1].rotation.set(0,0,.15+cheer*2.4);o.g.visible=t<75.4});
 for(let i=0;i<240;i++){const u=t-(t>87?88.2:76.75)-rnd(i,1)*1.1;put(conf,i,u>0&&(t<78.2||t>87.7),(rnd(i,2)-.5)*150+Math.sin(u*3+i)*3,128-u*(24+11*rnd(i,3)),100+(rnd(i,4)-.5)*110,1,1,1,u*5+i,u*3,i)}conf.instanceMatrix.needsUpdate=true;
 for(const[T0,x0,y0,z0,r0]of[[48.86,0,10,88,28],[45.86,0,16,88,16]])if(between(t,T0,T0+.65)){const u=(t-T0)/.65;for(let i=0;i<26;i++){const a=i/26*6.283;puff(x0+Math.cos(a)*(r0+u*18),y0+u*4,z0+Math.sin(a)*(16+u*14),(1.5+2.6*rnd(i,3))*Math.sin(Math.PI*u)*1.2,-1,rnd(i,6))}}
 board(x=>{x.fillStyle='#cfe3ff';x.font='900 '+(t>76.8?170:230)+'px Mont';const b=(Math.floor(t*4)*7)%16;x.fillText(t>76.8?'STORAGE':['1010','0110','1001','0011'][b%4],512,t>76.8?380:395)});
 pulsesAt(tz,dusk>.5?0:.6);
 finish(c,t>87.5||between(t,8.3,13)||between(t,75.3,78)?230:130,false)}
function tagAt(t,a,b,...q){tag(...q,pop(t,a,b))}
function eq(list,y,t,size){x.save();x.direction='ltr';x.font=`900 ${size}px Mont`;x.textBaseline='middle';x.lineJoin='round';const w=list.map(l=>x.measureText(l[0]).width+size*.22),tot=w.reduce((a,b)=>a+b,0);let X=W/2-tot/2;list.forEach((l,i)=>{const q=(t-l[1])/.22;if(q>0){const k=back(cl(q));x.save();x.translate(X+w[i]/2,y);x.scale(k,k);x.textAlign='center';x.lineWidth=size*.2;x.strokeStyle='#17131f';x.strokeText(l[0],0,0);x.fillStyle=l[2]||'#fff';x.fillText(l[0],0,0);x.restore()}X+=w[i]});x.restore()}

function dig(ch,p,t,a,b,sz,col){const k=pop(t,a,b);if(k<=0)return;const[X,Y]=p.length===2?p:proj(...p);const q=back(cl((t-a)/.25))*cl((b-t)/.1);x.save();x.translate(X,Y);x.scale(q,q);x.font=`900 ${sz}px Mont`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=sz*.18;x.strokeStyle='#17131f';x.strokeText(ch,0,0);x.fillStyle=col;x.fillText(ch,0,0);x.restore()}
const YL='#ffd53e',BL='#8fd0ff';
function hud2(t,f){
 const G=(a,b,...q)=>tagAt(t,a,b,...q);
 dig('1',[300,330],t,2.12,4.95,330,YL);dig('0',[780,330],t,4.0,4.95,330,BL);
 dig('C',[540,300],t,7.38,8.3,360,'#fff');dig('1',[540,235],t,15.32,15.75,270,YL);dig('0',[540,235],t,16.62,17.05,270,BL);dig('C',[540,235],t,17.75,19.2,270,'#fff');
 if(t<8.3)for(let i=2;i<10;i++){const h=holes[i],p=PP.localToWorld(V(h.x,h.y,.6));dig(h.b?'1':'0',[p.x,p.y,p.z],t,6.72+i*.03,8.3,88,h.b?YL:BL)}
 G(22.9,23.95,'عايز دي',[gold.position.x,gold.position.y+5,gold.position.z+88],210,-250);
 if(between(t,28.1,29.75))eq([['120',28.14,YL],['/SEC',28.82]],330,t,170);
 G(33.2,34.9,'سُمك شعرة',[-14,58,78],-60,-200);{const h=ar.pl.getWorldPosition(V(0,0,0));G(33.95,34.95,'المسافة هنا',[h.x,34.9,h.z],210,170)}
 G(42.3,43.3,'مستنّية…',(()=>{const h=ar.pl.getWorldPosition(V(0,0,0));return[h.x,h.y+2,h.z]})(),-120,-300);
 G(49.2,50.2,'مفيش باب!',[-24,52,99],150,-230);
 dig('0',[540,250],t,54.82,55.38,300,BL);dig('1',[540,250],t,56.14,56.95,300,YL);
 if(between(t,69.1,70.75)){const k=cl((t-69.1)/.2)*cl((70.75-t)/.12),q=back(k)*(1+.06*Math.sin(t*9));x.save();x.translate(770,350);x.rotate(.1*Math.sin(t*5));x.scale(q,q);x.font='330px Bukra';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=46;x.strokeStyle='#241c30';x.strokeText('؟',0,0);x.fillStyle=YL;x.fillText('؟',0,0);x.restore()}
 if(between(t,76.78,77.95)){const q=back(cl((t-76.78)/.24))*cl((77.95-t)/.1);x.save();x.translate(540,300);x.scale(q,q);x.font='230px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=44;x.strokeStyle='#241c30';x.strokeText('الهارد!',0,0);x.fillStyle=YL;x.fillText('الهارد!',0,0);x.restore()}
 G(82.95,84.7,'نفس الأوض بشكل أصغر',[-14,38,94],200,-560);
 for(const[X,Y,Z,q,sc]of eyes){const[a,b]=proj(X,Y,Z),k=Math.abs(proj(X+q,Y,Z)[0]-a)*.8;x.save();x.translate(a,b);x.globalAlpha=1-fin.uniforms.uFl.value;const bl=(f+Math.round(X*9))%50<4?.15:1,lk=Math.sin(t*(sc?9:4)+X)*k*.1,big=sc?1.2:1;for(const s of[-1,1]){x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=k*.06;x.beginPath();x.ellipse(s*k*.36,0,k*.28*big,k*.32*bl*big,0,0,7);x.fill();x.stroke();x.fillStyle='#241c30';x.beginPath();x.arc(s*k*.36+lk,0,k*.13*bl,0,7);x.fill()}x.restore()}
 if(t>90.15){const k=back(cl((t-90.15)/.28));x.save();x.translate(W/2,430);x.scale(k,k);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#17131f';x.strokeText('Code With D',0,0);x.fillStyle=YL;x.fillText('Code With D',0,0);x.restore()}
}
const FL=[87.6];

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
window.DUR=91.06;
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
 if(T9<90.15){x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()}
};
window.ready=true;
