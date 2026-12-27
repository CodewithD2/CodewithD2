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
const OT=t=>{let i=0;while(i<OM.length-2&&OM[i+1][0]<=t)i++;const[a,b]=OM[i],[c,d]=OM[i+1];return b+(t-a)*(d-b)/(c-a)};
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
// ================= ACT 2 : building the cooler =================
const C=city.C,X2=new T.Group();scene.add(X2);const aux=U.aux.value;
const me=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rb=(w,h,d,e,m,p,x=0,y=0,z=0)=>me(e?new RoundedBoxGeometry(w,h,d,3,e):new T.BoxGeometry(w,h,d),m,p,x,y,z);
const cyl=(a,b,h,m,p,x=0,y=0,z=0,n=32)=>me(new T.CylinderGeometry(a,b,h,n),m,p,x,y,z);
const grp=()=>{const g=new T.Group();X2.add(g);return g};
const HOT=q=>`{float q=${q};vec3 c=vec3(.62,.12,.02);c=mix(c,vec3(1.15,.34,.03),smoothstep(.16,.18,q));c=mix(c,vec3(1.5,.75,.12),smoothstep(.45,.47,q));float a=smoothstep(0.,.02,q);diffuseColor.rgb*=1.-a*.8;totalEmissiveRadiance+=c*a;}`;
// copper base + slings
const copM=M('#e2905a',{s:.16,efrag:HOT('uAux.x*1.2-(vLP.y/7.+.5)+(fbm(vLP*.22+vec3(0.,uTime*.6,0.))-.5)*.8')});
const base=grp();rb(38,7,38,1,copM,base);rb(30,1.2,30,.4,copM,base,0,3.9,0);const slings=new T.Group();base.add(slings);for(const a of[-1,1])for(const b of[-1,1])cyl(.35,.35,400,C.blk,slings,a*15,203,b*15,8);
// heat pipes
const pipM=M('#e58a50',{s:.3,efrag:HOT('uAux.z*66.-(vWP.y-10.)+(fbm(vWP*.3+vec3(0.,-uTime*2.,0.))-.5)*16.>0.?.05+.5*(1.-smoothstep(10.,70.,vWP.y))*uAux.z:-1.')});
const pipes=[-13,-4.4,4.4,13].map((z,i)=>{const g=grp();const mk=q=>new T.TubeGeometry(new T.CatmullRomCurve3(q.map(a=>V(a[0],a[1],z)),false,'centripetal'),140,2.4,16);const L=[[-24,74],[-24,46],[-24,20],[-22.6,13.5],[-17,10.5],[0,10.5],[17,10.5],[22.6,13.5],[24,20]];
 const full=me(mk([...L,[24,46],[24,74]]),pipM,g);for(const s of[-1,1])me(new T.SphereGeometry(2.4,16,10),pipM,g,s*24,74,z);let cut=null;if(i===3){cut=new T.Group();g.add(cut);me(mk([...L.slice(0,8),[23.9,17]]),pipM,cut);
  const op=1.15,dm2=M('#e58a50',{s:.3,side:T.DoubleSide}),wk=M('#b8683a',{s:1.2,amt:1.3,side:T.DoubleSide});const h=58;me(new T.CylinderGeometry(2.5,2.5,h,40,1,true,op,6.2832-2*op),dm2,cut,24,17+h/2,z);me(new T.CylinderGeometry(2.0,2.0,h,40,1,true,op,6.2832-2*op),wk,cut,24,17+h/2,z);for(const s of[-1,1]){const e=rb(.52,h,.16,0,pipM,cut,24+Math.sin(s*op)*2.25,17+h/2,z+Math.cos(s*op)*2.25);e.rotation.y=s*(op-Math.PI/2)}}
 return{g,full,cut}});
const pool=cyl(1.95,1.95,1,M('#2fb4d8',{em:'#0a5672',ei:.6,amt:.4}),X2,24,17,13);
const dew=new T.InstancedMesh(new T.SphereGeometry(1,12,10),M('#5fd3f0',{em:'#1177a0',ei:.7,amt:.2}),90);dew.frustumCulled=false;scene.add(dew);
const heatB=new T.InstancedMesh(new T.SphereGeometry(1,12,10),M('#ff9a2a',{em:'#ff6a08',ei:1.5,amt:0}),150);heatB.frustumCulled=false;scene.add(heatB);
// fins
const FN=50,finM=M('#d8dbe4',{s:.2,amt:.6,efrag:`{float d=min(length(vWP.xz-vec2(-24.,0.)),length(vWP.xz-vec2(24.,0.)));totalEmissiveRadiance+=vec3(.55,.16,.02)*uAux.z*smoothstep(12.,3.,d)*step(20.,vWP.y)*step(vWP.y,75.);}`});
const fins=new T.InstancedMesh(new RoundedBoxGeometry(62,.5,40,1,.2),finM,FN);fins.castShadow=fins.receiveShadow=true;fins.frustumCulled=false;scene.add(fins);
const cap=rb(63,1.6,41,.7,C.dark,X2,0,73.4,0);
// fan
const fan=grp();{const sh=new T.Shape();const a=26,q=4;sh.moveTo(-a+q,-a);sh.lineTo(a-q,-a);sh.quadraticCurveTo(a,-a,a,-a+q);sh.lineTo(a,a-q);sh.quadraticCurveTo(a,a,a-q,a);sh.lineTo(-a+q,a);sh.quadraticCurveTo(-a,a,-a,a-q);sh.lineTo(-a,-a+q);sh.quadraticCurveTo(-a,-a,-a+q,-a);const h=new T.Path();h.absarc(0,0,24,0,Math.PI*2,true);sh.holes.push(h);
 const fr=me(new T.ExtrudeGeometry(sh,{depth:8,bevelEnabled:true,bevelSize:.4,bevelThickness:.4,bevelSegments:1,curveSegments:48}),C.dark,fan,0,0,-4);for(const i of[-1,1])for(const j of[-1,1]){const s=cyl(1.5,1.5,9.4,C.steel,fan,i*22.6,j*22.6,0,16);s.rotation.x=Math.PI/2}for(let k=0;k<4;k++){const b=rb(24,1.3,1,.2,C.dark,fan,0,0,-3.6);b.geometry=new T.BoxGeometry(22,1.3,1);const a=k*Math.PI/2+.4;b.position.set(Math.cos(a)*13,Math.sin(a)*13,-3.4);b.rotation.z=a}}
const rot=new T.Group();fan.add(rot);{const h=cyl(6.4,6.4,6,C.blk,rot);h.rotation.x=Math.PI/2;const lb=me(new T.CircleGeometry(5.4,32),M('#ffffff',{amt:0,map:cv(256,256,x=>{x.fillStyle='#f6c22f';x.fillRect(0,0,256,256);x.fillStyle='#2b2438';x.font='900 200px Mont';x.textAlign='center';x.fillText('D',128,200)})}),rot,0,0,3.1);lb.castShadow=false;
 const g=new T.PlaneGeometry(1,1,12,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i),rr=5.5+17.6*u,an=v*(.62-.06*u)+u*.42;p.setXYZ(i,Math.cos(an)*rr,Math.sin(an)*rr,v*5.4)}g.computeVertexNormals();const bm=M('#f0762a',{s:.12,amt:.6,side:T.DoubleSide});for(let k=0;k<7;k++)me(g,bm,rot).rotation.z=k*6.2832/7}
const wind=new T.InstancedMesh(new T.BoxGeometry(1,1,1),M('#ffffff',{em:'#e8fbff',ei:.75,amt:0}),70);wind.frustumCulled=false;scene.add(wind);
// fan cable
const cabC=new T.CatmullRomCurve3([V(26,24,30),V(31,14,33),V(33,4,29),V(30,2.4,24),V(23,5.6,20)]);const cable=me(new T.TubeGeometry(cabC,60,.75,10),C.yel,X2);const plug=rb(5,3,3,.4,C.white,X2,30.5,2.2,24.5);
// syringe + blob
const syr=grp();{cyl(5,5,26,M('#eef3f7',{amt:.3}),syr,0,23,0);cyl(5.08,5.08,12,M('#9aa2b4',{amt:.4}),syr,0,17,0);cyl(5.1,1.3,5,C.org,syr,0,7.5,0);cyl(1.2,.8,5,C.org,syr,0,2.6,0);cyl(7.4,7.4,1.6,C.org,syr,0,36,0);}const plun=new T.Group();syr.add(plun);cyl(1.6,1.6,20,C.steel2,plun,0,44,0);cyl(5.4,5.4,1.8,C.org,plun,0,54.5,0);
const blob=me(new T.SphereGeometry(1,32,20),M('#b4b9c8',{amt:.5,s:.5}),X2);
// lever
const lev=grp();lev.position.set(-6,0,47);rb(16,3,11,.8,C.dark,lev,0,1.5,0);rb(12,.8,8,.2,C.yel,lev,0,3.2,0);for(const s of[-1,1])rb(1.6,6,3,.4,C.cop,lev,s*3.6,5.6,-2);const arm=new T.Group();arm.position.set(0,5.4,-2);lev.add(arm);for(const s of[-1,1])rb(1.1,14,1.6,.2,C.cop,arm,s*3.6,7,0);rb(9.6,1.6,2,.4,C.dark,arm,0,13,0);cyl(1.3,1.3,8,C.red,arm,0,17.5,0);me(new T.SphereGeometry(2,18,12),C.red,arm,0,22,0);
// seesaw
const saw=grp();saw.position.set(0,7,2);me(new T.ConeGeometry(7,15,4),C.navy,saw,0,7.5,0).rotation.y=Math.PI/4;const beam=new T.Group();beam.position.y=15.4;saw.add(beam);rb(48,1.4,7,.5,C.org,beam);rb(14,1,13,.4,C.steel,beam,17.6,1.2,0);rb(14,1,13,.4,C.steel,beam,-17.6,1.2,0);
const tile=rb(8,3,8,.5,M('#ffb545',{s:.3,efrag:HOT('.75+.4*(fbm(vec3(vLP.xz*.3,uTime))-.5)')}),beam,17.6,3.2,0);
const hobT=cv(256,256,x=>{x.fillStyle='#4a4654';x.fillRect(0,0,256,256);x.strokeStyle='#ff6a2a';x.lineWidth=13;x.beginPath();for(let a=0;a<25;a+=.1){const q=8+a*4.3;x.lineTo(128+Math.cos(a)*q,128+Math.sin(a)*q)}x.stroke()});
const hobs=[];for(let i=0;i<10;i++){const g=new T.Group();beam.add(g);rb(8,1.7,8,.3,C.dark,g);const p=me(new T.PlaneGeometry(7.4,7.4),M('#ffffff',{map:hobT,emap:hobT,em:'#ff8040',ei:.7,amt:0}),g,0,.9,0);p.rotation.x=-Math.PI/2;p.castShadow=false;rb(8.1,.5,8.1,.1,M('#ff7a35',{em:'#d33d08',ei:.8,amt:0}),g,0,.3,0);hobs.push(g)}
// heat arrows
const arr=[];for(let i=0;i<9;i++){const g=grp(),m=M('#ff8a26',{em:'#ff5a08',ei:.9,amt:.4});rb(2.6,9,2.6,.5,m,g,0,0,0);me(new T.ConeGeometry(3.7,6,4),m,g,0,7,0);arr.push(g)}
// render button
const btn=grp();btn.position.set(0,0,62);cyl(10.5,11.5,4,C.dark,btn,0,2,0,48);cyl(10.6,10.6,.9,C.yel,btn,0,4,0,48);const dome=cyl(7.6,8,4,M('#ff5a2c',{em:'#c22a08',ei:.5,amt:.4}),btn,0,6,0,48);{const l=me(new T.CircleGeometry(6.8,40),M('#ffffff',{amt:0,map:cv(512,512,x=>{x.fillStyle='#ff5a2c';x.fillRect(0,0,512,512);x.fillStyle='#fff';x.font='900 104px Mont';x.textAlign='center';x.fillText('RENDER',256,296)})}),dome,0,2.05,0);l.rotation.x=-Math.PI/2;l.castShadow=false}
// juice
const jui=grp();jui.position.set(-18,4.4,86);{cyl(11,9,25,M('#ff9a1f',{em:'#a84400',ei:.35,s:.12,amt:.7}),jui,0,12.7,0,48);const rim=me(new T.CylinderGeometry(11.9,9.6,33,48,1,true,1.0,6.2832-2.0),M('#cfeaf0',{amt:.3,side:T.DoubleSide}),jui,0,16.5,0);cyl(9.6,9.6,1.6,M('#cfeaf0',{amt:.3}),jui,0,.6,0,48);const st=cyl(1.1,1.1,44,C.red,jui,5.5,25,-3,14);st.rotation.z=-.2;const o=cyl(7,7,1.6,C.org,jui,-11,33,0,36);o.rotation.x=Math.PI/2;const o2=cyl(6,6,1.8,C.yel,jui,-11,33,0,36);o2.rotation.x=Math.PI/2}
const jd=new T.InstancedMesh(new T.SphereGeometry(1,12,9),M('#ffad3a',{em:'#b34d00',ei:.5,amt:.2}),46);jd.frustumCulled=false;scene.add(jd);
const conf=new T.InstancedMesh(new T.BoxGeometry(1.5,.12,.9),M('#ffffff',{amt:0}),220);conf.frustumCulled=false;for(let i=0;i<220;i++)conf.setColorAt(i,new T.Color(['#ff7a2c','#f6c22f','#2b9c9a','#2f78c9','#fff6e2'][i%5]));scene.add(conf);
// ---------- micro world: the seam between CPU and copper
const Mi=new T.Group();scene.add(Mi);const n2=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>rnd(a*1.7+b*57.3,s);return lp(lp(h(i,j),h(i+1,j),u),lp(h(i,j+1),h(i+1,j+1),u),v)};
const h1=(x,z)=>-6+9*n2(x*.13+40,z*.13+40,1)+3.4*n2(x*.4+90,z*.4+90,2),h2=(x,z)=>Math.max(h1(x,z),13-10*n2(x*.12+70,z*.12+70,3)-3.4*n2(x*.38+20,z*.38+20,4));
{const mk=(top,m)=>{const g=new T.BoxGeometry(150,60,60,220,1,70),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i)-30,y=p.getY(i);p.setZ(i,Z);if(top)p.setY(i,y<0?h2(X,Z):62);else p.setY(i,y>0?h1(X,Z):-62)}g.computeVertexNormals();me(g,m,Mi)};
 mk(0,M('#cfd0da',{s:.09,efrag:HOT('.62+(fbm(vWP*.09+vec3(0.,-uTime*.5,0.))-.5)*1.1-(vWP.y+26.)/26.')}));mk(1,M('#e2905a',{s:.09,efrag:HOT('uAux.w*1.5-max(vWP.y-2.,0.)/26.+(fbm(vWP*.09+vec3(0.,-uTime*.5,0.))-.5)*.9*uAux.w-.15')}));
 rb(150,44,50,0,M('#aeb4c6',{s:.1,amt:.7,frag:'if(vLP.x+(vn(vec3(vLP.y*.22,uTime*.8,1.))-.5)*9.>uAux.y)discard;'}),Mi,0,4,-25.7);const w=me(new T.PlaneGeometry(500,500),M('#4a3a5c',{s:.03}),Mi,0,0,-61);w.castShadow=false}
const airs=[];for(let i=0;i<34;i++){const X=-27+i*1.65,g=h2(X,-1)-h1(X,-1);if(g>3.4)airs.push([X,(h2(X,-1)+h1(X,-1))/2,g])}
// ---------- act-2 clock
const T2=10.70,MIC=[[26.94,31.72],[34.36,36.34]],inMic=t=>MIC.some(m=>t>=m[0]&&t<m[1]);
const k0=camAt(K2,OT(T2));
const K3=[{t:0,d:.01,p:k0.p,g:k0.g,dp:[0,0,0],dg:[0,0,0],f:k0.f},
 {t:T2,d:.36,p:[40,30,122],g:[-5,13,42],dp:[-10,-3,-8],dg:[0,0,0],f:42},
 {t:11.8,d:.34,p:[-46,34,86],g:[0,10,0],dp:[14,-3,-6],dg:[0,0,0],f:48},
 {t:12.86,d:.36,p:[-14,54,62],g:[-45,59,-47],dp:[-6,2,-5],dg:[0,0,0],f:46},
 {t:14.46,d:.36,p:[-60,24,92],g:[0,10,0],dp:[34,4,-10],dg:[0,1,0],f:46},
 {t:17.46,d:.36,p:[14,40,122],g:[0,25,2],dp:[-20,2,-6],dg:[0,1,0],f:46},
 {t:21.2,d:.36,p:[40,32,92],g:[0,15,0],dp:[-24,3,-2],dg:[0,11,0],f:48},
 {t:24.42,d:.36,p:[-52,38,108],g:[0,32,0],dp:[18,-6,-14],dg:[0,-19,0],f:48},
 {t:26.5,d:.42,p:[4,8,31],g:[0,7.1,0],dp:[-1,-.6,-4],dg:[0,0,0],f:26},
 {t:31.3,d:.01,p:[46,44,104],g:[0,30,0],dp:[-18,-12,-26],dg:[0,-15,0],f:48},
 {t:35.9,d:.01,p:[-50,27,82],g:[0,12,0],dp:[18,3,-8],dg:[0,1,0],f:46},
 {t:38.72,d:.36,p:[54,46,130],g:[0,38,0],dp:[-10,-4,-8],dg:[0,-3,0],f:48},
 {t:40.15,d:.5,p:[30,24,47],g:[24,22,13],dp:[-1,-1,-4],dg:[0,-1,0],f:42},
 {t:42.75,d:1.1,p:[32,66,44],g:[24,63,13],dp:[-2,0,-3],dg:[0,0,0],f:42},
 {t:45.55,d:1.1,p:[31,25,45],g:[24,23,13],dp:[-2,0,-2],dg:[0,0,0],f:42},
 {t:47.75,d:.36,p:[-78,80,140],g:[0,46,0],dp:[26,-6,-8],dg:[0,0,0],f:48},
 {t:49.98,d:.42,p:[0,430,250],g:[0,60,16],dp:[0,-10,0],dg:[0,0,0],f:52},
 {t:51.12,d:.36,p:[-84,62,140],g:[2,42,16],dp:[28,-6,6],dg:[-1,1,0],f:48},
 {t:52.85,d:.36,p:[-56,20,100],g:[0,22,0],dp:[16,2,-10],dg:[0,-3,0],f:46},
 {t:56.15,d:.34,p:[28,17,76],g:[32,14,36],dp:[2,-1,-6],dg:[0,0,0],f:44},
 {t:57.42,d:.34,p:[-74,52,38],g:[-47,59,-47],dp:[4,2,-8],dg:[0,0,0],f:46},
 {t:59.02,d:.34,p:[70,64,170],g:[0,38,0],dp:[-8,3,4],dg:[0,0,0],f:48},
 {t:60.42,d:.36,p:[-40,54,166],g:[0,45,24],dp:[34,-2,-18],dg:[0,0,0],f:46},
 {t:64.3,d:.36,p:[48,36,168],g:[7,37,22],dp:[-12,2,-10],dg:[-2,0,0],f:46},
 {t:66.2,d:.36,p:[-58,34,150],g:[0,34,16],dp:[28,4,-4],dg:[0,0,0],f:46},
 {t:68.95,d:.36,p:[22,30,104],g:[0,9,61],dp:[-8,-4,-8],dg:[0,0,0],f:44},
 {t:70.74,d:.34,p:[-76,52,42],g:[-47,59,-47],dp:[4,1,-8],dg:[0,0,0],f:46},
 {t:71.95,d:.34,p:[26,18,80],g:[32,14,36],dp:[4,-2,-10],dg:[0,0,0],f:44},
 {t:74.2,d:.34,p:[-74,24,82],g:[-12,20,6],dp:[10,2,-8],dg:[0,2,0],f:42},
 {t:75.72,d:.34,p:[-16,42,160],g:[0,46,27],dp:[12,4,-38],dg:[0,0,0],f:46},
 {t:76.95,d:.3,p:[34,16,70],g:[33,14,36],dp:[0,0,-3],dg:[0,0,0],f:42},
 {t:78.1,d:.36,p:[-96,28,146],g:[0,36,0],dp:[66,8,16],dg:[0,2,0],f:48},
 {t:80.5,d:.4,p:[60,46,166],g:[0,40,0],dp:[-28,8,4],dg:[0,1,0],f:46},
 {t:82.42,d:.36,p:[4,42,168],g:[-17,30,86],dp:[-18,-3,-8],dg:[0,-3,0],f:46},
 {t:84.55,d:.4,p:[92,60,172],g:[0,42,0],dp:[-76,6,14],dg:[0,0,0],f:50},
 {t:87.85,d:.7,p:[0,120,300],g:[0,34,0],dp:[0,30,60],dg:[0,-4,0],f:50}];
const KM=[{t:26.94,d:.01,p:[-9,4,92],g:[-3,3,0],dp:[4,1,-26],dg:[0,0,0],f:44},{t:28.72,d:.5,p:[8,6,52],g:[4,3,0],dp:[-8,-1,-6],dg:[-4,0,0],f:44},{t:34.36,d:.01,p:[-7,6,62],g:[-4,4,0],dp:[12,0,-4],dg:[8,1,0],f:44}];
const spd=t=>t<51.6?0:t<54.95?6*ss(51.6,52,t):t<60.42?6*(1-ss(54.95,55.7,t)):t<64.4?5+4.5*Math.sin((t-60.42)*6):t<66.4?5:t<67.55?lp(5,12,ss(66.6,67,t)):t<70.2?lp(12,2.4,ss(67.9,68.6,t)):t<75.7?lp(2.4,8,ss(70.4,74,t)):t<84?lp(8,12.5,ss(75.7,76.1,t)):8;
const ANG=[0];for(let i=1;i<2760;i++)ANG[i]=ANG[i-1]-spd(i/30)/30;
const back=x=>{x=cl(x);return 1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};const land=(t,T0,d,H)=>t<T0-d?H:t<T0?H*(1-Math.pow((t-T0+d)/d,2)):Math.abs(Math.sin((t-T0)*16))*Math.exp(-(t-T0)*9)*1.6;
function board(fn){const x=city.scr.userData.x;x.fillStyle='#141a2b';x.fillRect(0,0,1024,640);x.textAlign='center';x.textBaseline='alphabetic';fn(x);city.scr.needsUpdate=true}
function snail(x,X,Y,t){x.save();x.translate(X,Y);x.fillStyle='#8fd37a';x.beginPath();x.ellipse(10,28,120+6*Math.sin(t*6),24,0,0,7);x.fill();x.beginPath();x.roundRect(84,-52,38,88,19);x.fill();x.strokeStyle='#8fd37a';x.lineWidth=9;x.beginPath();x.moveTo(94,-44);x.lineTo(86,-92);x.moveTo(112,-44);x.lineTo(124,-92);x.stroke();x.fillStyle='#fff';for(const e of[86,124]){x.beginPath();x.arc(e,-94,13,0,7);x.fill()}x.fillStyle='#141a2b';for(const e of[89,127]){x.beginPath();x.arc(e,-94,6,0,7);x.fill()}x.fillStyle='#ff9d2e';x.beginPath();x.arc(-14,-30,68,0,7);x.fill();x.strokeStyle='#b85a10';x.lineWidth=12;x.beginPath();for(let a=0;a<14;a+=.2)x.lineTo(-14+Math.cos(a)*a*4,-30+Math.sin(a)*a*4);x.stroke();x.restore()}
function pulsesAt(s,on,q=1){for(let i=0;i<160;i++){const ln=(i%27)-13,u=((s*1.9*q+rnd(i))%1),far=1-u,side=i%3;let x,z,ry=0;const e=lp(28,74,far);if(side===0){x=-e;z=ln*2.1}else if(side===1){x=ln*2.1+(ln>0?1:-1)*far*4;z=e;ry=Math.PI/2}else{x=e*.6+11;z=ln*2.1}dm.position.set(x,.35,z);dm.rotation.set(0,ry,0);dm.scale.set(4.6,.7,.8);dm.updateMatrix();pulse.setMatrixAt(i,on>rnd(i,4)?dm.matrix:hide)}pulse.instanceMatrix.needsUpdate=true}
const between=(t,a,b)=>t>=a&&t<b;
const put=(im,i,ok,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{if(ok){dm.position.set(x,y,z);dm.scale.set(sx,sy,sz);dm.rotation.set(rx,ry,rz);dm.updateMatrix()}im.setMatrixAt(i,ok?dm.matrix:hide)};
let eyes=[];
function hideAct2(){X2.visible=false;Mi.visible=false;for(const o of[dew,heatB,fins,wind,jd,conf])o.visible=false}
function state2(t){
 U.time.value=t;puffL.length=0;aN=0;eyes=[];const f=Math.round(t*FPS),mic=inMic(t);
 let sh=0;const hit=(a,k,d=7)=>{if(t>a)sh+=k*Math.exp(-(t-a)*d)};hit(11.2,1);hit(14.62,.9);hit(26.0,1.6);hit(39.0,.8);hit(39.4,.8);hit(51.62,1);hit(57.05,1);hit(59.32,1.6);hit(70.12,1.4);hit(83.98,.8);if(between(t,48.4,49.9))sh+=.35;if(between(t,75.85,77.4))sh+=.55;if(between(t,56.4,57.4))sh+=.3;
 const c=mic?camAt(KM,t):camAt(K3,t);if(mic)sh*=.2;cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;cam.up.set(Math.sin(t*1.3)*.012,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 city.G.visible=!mic;sky.visible=!mic;X2.visible=!mic;Mi.visible=mic;water.visible=false;rig.visible=false;drops.visible=t<0;pulse.visible=!mic;
 for(const o of[dew,heatB,fins,wind,jd,conf])o.visible=true;
 // light and power
 let pw=t<11.2?1:t<12.8?.22:t<14.6?.6:1;if(between(t,14.6,14.85))pw=f%2?1:.3;if(between(t,59.3,60.5))pw=0;if(between(t,60.5,60.75))pw=f%2?1:.2;U.power.value=pw;
 const dusk=cl(1-ss(14.5,15.1,t)+ss(59.25,59.45,t)*(1-ss(60.45,60.95,t)));skyU.uDusk.value=dusk;const nite=between(t,59.3,60.5)?.45:1;sun.color.set('#ffe2ae').lerp(new T.Color('#ff9a86'),dusk);sun.intensity=lp(2.75,1.0,dusk)*nite;hemi.intensity=lp(1.35,1.0,dusk)*nite;
 let heat=1.15;if(t>11.2)heat=lp(1.15,.52,ss(11.25,12.1,t));if(t>14.6)heat=lp(.55,1.22,ss(14.6,16.4,t));if(t>23)heat=lp(1.22,.8,ss(23,24.2,t));if(t>36)heat=1;if(t>53)heat=lp(.7,1.25,ss(55,57,t));if(t>59.3)heat=.3;if(t>60.6)heat=.7;if(t>66)heat=lp(.7,1.25,ss(66.3,66.8,t));if(t>67.6)heat=lp(1.25,.45,ss(67.7,68.4,t));if(t>70.2)heat=lp(.45,1.1,ss(70.3,73,t));U.heat.value=heat;pl.intensity=heat*lp(14,70,dusk)*(mic?0:1);pl.position.set(0,t<24?14:9,t<24?0:24);
 // which props exist
 lev.visible=t<13.8;arm.rotation.x=lp(-.12,1.32,t<14.5?Math.pow(cl((t-11.02)/.18),2):1-back(cl((t-14.44)/.2)));
 city.gauge.visible=between(t,52.9,60.6)||between(t,71.8,78.3);saw.visible=between(t,17.62,21.4);btn.visible=t>69.12;jui.visible=t>82.3;city.trucks.forEach((g,i)=>g.visible=i>1);
 const cool=t>=T2&&!mic;base.visible=t>24.3;let by=land(t,26.0,1.55,64);if(between(t,31,35))by=54+Math.sin(t*2)*1.5;if(t>35)by=0;base.position.set(0,7+3.5+by,0);slings.visible=t<36;aux.x=t<36?0:cl(ss(36.55,37.5,t)-(t>60?.35:0)+(t>66?ss(66.3,66.8,t)*.35-ss(67.7,68.4,t)*.6+ss(70.3,73,t)*.55:0),0,1.1);if(between(t,59.4,60.6))aux.x=.3;
 // pipes
 pipes.forEach((p,i)=>{const T0=39.05+i*.13;p.g.visible=t>38.5;p.g.position.y=land(t,T0,.35,120);if(p.cut){const k=t<47.95;p.cut.visible=k;p.full.visible=!k}});aux.z=ss(42.9,44.2,t)*(t<47.9?.55:.8)*(between(t,59.4,60.6)?.2:1);if(t>66)aux.z=.5+.4*ss(66.3,66.8,t)-.6*ss(67.7,68.4,t)+.6*ss(70.4,74,t);
 const cw=between(t,39.5,47.95);pool.visible=cw;const ph=5*ss(40.35,40.95,t)*(1-.35*ss(42,44,t)+.35*ss(46,47.2,t));pool.scale.y=Math.max(.01,ph);pool.position.y=16.9+ph/2;
 const boil=ss(41.6,42,t);for(let i=0;i<90;i++){let ok=false,x=0,y=0,z=0,q=0;if(cw){if(i<26){const u=(t*1.6+rnd(i))%1;ok=boil>rnd(i,3)&&ph>1;x=24+(rnd(i,1)-.5)*2.6;z=14.6;y=17.4+u*ph;q=.13+.2*rnd(i,4)*u}
   else if(i<62){const a=(rnd(i,1)-.5)*3+Math.PI;const T0=44.45+rnd(i,2)*1.3,g=cl((t-T0)/.35);x=24+Math.sin(a)*1.8;z=13+Math.cos(a)*1.8;const y0=56+rnd(i,3)*16;const dn=t-Math.max(45.7,T0+.5);const loop=dn>0?(dn*(26+10*rnd(i,5)))%48:0;y=y0-loop;q=(.2+.22*rnd(i,4))*g;ok=t>T0&&y>17+ph}
   else{const u=(t*1.1+rnd(i))%1;ok=t>46.1;x=24+(rnd(i,1)-.5)*2.4;z=14.4+rnd(i,2)*.4;y=60-u*42;q=.22}}put(dew,i,ok,x,y,z,q,q*1.5,q)}dew.instanceMatrix.needsUpdate=true;
 if(cw&&t>41.7){const top=lp(20,70,ss(42.1,43.9,t));for(let i=0;i<54;i++){const u=(t*.62+rnd(i))%1,y=17+ph+u*52;if(y<top)puff(24+(rnd(i,2)-.5)*1.6+Math.sin(t*3+i)*.3,y,13.2+rnd(i,3)*.8,(.55+.6*rnd(i,4))*(1-.45*u)*ss(0,.08,u)*(1-ss(.86,1,u))*boil,-1,rnd(i,6))}}
 // glowing heat balls: riding the vapour, or crossing the seam
 const fill=t<34?-90:lp(-34,44,ss(34.42,35.95,t));aux.y=fill;aux.w=t<34?0:ss(35,36.2,t);
 for(let i=0;i<150;i++){let ok=false,x=0,y=0,z=0,q=1;if(mic){x=-26+rnd(i,1)*54;const sp=.5+.25*rnd(i,2),u=(t*sp+rnd(i,3))%1;z=.9;const top=h1(x,0)-1.2;if(x<fill-4){y=-28+u*62;ok=true}else{const w=u<.55?u/.55:1-(u-.55)/.45*.55;y=lp(-28,top,w);ok=true}q=.62+.35*rnd(i,4)}
  else if(cw&&t>42.3&&i<40){const u=(t*.62+rnd(i))%1;y=19+u*50;x=24+(rnd(i,2)-.5)*2;z=14.7;if(u>.8){const o=(u-.8)/.2;x+=(i%2?1:-1)*(1.5+o*8);z+=o*3}ok=y<lp(20,74,ss(42.4,44.1,t));q=.24*(1-ss(.93,1,u))}put(heatB,i,ok,x,y,z,q)}heatB.instanceMatrix.needsUpdate=true;
 if(mic)airs.forEach((a,i)=>{let[x,y,g]=a;const gone=cl((fill+3-x)/9);if(gone<1){x+=gone*16;const q=g*.33*(1-gone*.8);const yy=y+Math.sin(t*3+i)*.3;puff(x,yy,.4,q,-1,rnd(i,6));if(g>5.4&&i%2===0)eyes.push([x,yy+.2,.4+q*1.2,q,gone])}});
 // seesaw comparison
 if(saw.visible){const td=land(t,18.05,.45,60);tile.position.y=3.2+td;let n=0;hobs.forEach((h,i)=>{const T0=19.15+i*.125;h.visible=t>T0-.3;h.position.set(-17.6+(rnd(i,3)-.5)*.7,2.6+i*1.95+land(t,T0,.28,46),0);n+=ss(T0-.02,T0+.1,t)});const tilt=-.27*ss(17.98,18.2,t)*(1-n/10)+.03*Math.sin(t*5)*ss(20.4,20.6,t)*Math.exp(-Math.max(0,t-20.5)*2);beam.rotation.z=tilt}
 // ice again: placed, then thrown away; later into the juice
 ice.visible=between(t,21.1,23.0)||t>82.4;if(ice.visible){shapeIce(t<30?.06:0,t);if(t<30){const k=cl((t-22.42)/.6);ice.scale.setScalar(.5);ice.position.set(k*150,7.1+land(t,21.56,.3,50)+k*(1-k)*170,k*20);ice.rotation.set(k*5,.3,-k*7)}else{const u=t-83.98;ice.scale.setScalar(.36);const y=u<0?25+12+Math.min(60,u*u*250+0)+(u<-.5?Math.sin(t*3)*1:0):25-1.5+Math.sin(u*9)*2.2*Math.exp(-u*2.4);ice.position.set(-20,4.4+y-(u>0?4:0),86);ice.rotation.set(u<0?t*1.3:.35,t<83.98?t*1.7:.6,.25)}}
 for(let i=0;i<46;i++){const u=t-83.98-rnd(i,4)*.05,a=rnd(i,1)*6.283,v=8+16*rnd(i,2),q=.5+.8*rnd(i,3);put(jd,i,u>0&&u<1.1,-18+Math.cos(a)*(5+v*u),31+(26+18*rnd(i,5))*u-55*u*u,86+Math.sin(a)*(5+v*u),q,q*1.3,q)}jd.instanceMatrix.needsUpdate=true;
 // arrows of heat being pulled out
 arr.forEach((g,i)=>{const u=((t*.95+i/9)%1);g.visible=between(t,22.95,24.6);g.position.set((i%3-1)*11,10+u*46,(Math.floor(i/3)-1)*9);g.scale.setScalar(Math.max(.01,Math.sin(Math.PI*cl(u*1.05))*.95*ss(22.95,23.15,t)))});
 // syringe, blob
 syr.visible=between(t,31,34.4);syr.position.set(0,13+70*(1-back(cl((t-32.0)/.6)))+ss(33.95,34.3,t)*50,0);syr.rotation.z=-.42;plun.position.y=-13*ss(33.1,33.95,t);const br=6.4*ss(33.12,33.95,t);blob.visible=syr.visible&&br>.1;blob.position.set(0,7,0);blob.scale.set(br,br*.72,br);
 // fins
 const sp=ss(50.06,50.62,t)*(1-ss(50.98,51.42,t));for(let i=0;i<FN;i++){const T0=48.4+i*.029,y=22.4+i*1.01+land(t,T0,.3,150);const cx=i%8-3.5,cz=Math.floor(i/8)-3;const e=ss(rnd(i)*.25,.75+rnd(i)*.25,sp);put(fins,i,t>T0-.3,lp(0,cx*65,e),lp(y,92,e)+Math.sin(e*Math.PI)*30,lp(0,cz*43+16,e),1,1,1,0,0,Math.sin(e*Math.PI)*(i%2?1:-1)*.6)}fins.instanceMatrix.needsUpdate=true;cap.visible=t>49.85&&sp<.02;cap.position.y=73.4+land(t,50,.1,8);
 // fan, wind, cable
 fan.visible=t>51.1;fan.position.set(0,47.5,26+land(t,51.62,.45,130));rot.rotation.z=ANG[f]||0;const w=spd(t);for(let i=0;i<70;i++){const u=(t*(.35+w*.12)+rnd(i))%1;const n=w/12.5;put(wind,i,fan.visible&&t>51.75&&n>.12&&rnd(i,4)<n*.95+.1,-21+rnd(i,1)*42,27+rnd(i,2)*41,72-u*150,.36,.36,(6+9*n)*Math.sin(Math.PI*u))}wind.instanceMatrix.needsUpdate=true;
 cable.visible=plug.visible=t>64.35;const cg=cl((t-64.4)/.45);cable.geometry.setDrawRange(0,Math.floor(cable.geometry.index.count/60*Math.floor(60*cg)));plug.visible=cg>.8;if(cg>=1&&t<68.95)for(let i=0;i<6;i++){const u=((t*.9+i/6)%1),p=cabC.getPoint(i%2?u:1-u);star(p.add(V(0,0,.9)),2.1,i*7,9)}
 // steam from the pipes when it works hard
 if(between(t,74.1,75.95))for(let i=0;i<44;i++){const u=(t*.9+rnd(i))%1,z=[-13,-4.4,4.4,13][i%4];puff((i%4?-1:1)*(25+rnd(i,1)*5+u*8),12+u*26,17+z*.35+(rnd(i,2)-.5)*6,(1.4+2.2*rnd(i,3))*Math.sin(Math.PI*u)*ss(74.25,74.6,t),-1,rnd(i,6))}
 if(between(t,55.3,59.4))for(let i=0;i<30;i++){const u=(t*.7+rnd(i))%1,a=rnd(i,1)*6.283;puff(Math.cos(a)*23,8+u*26,Math.sin(a)*23,(1.4+2*rnd(i,3))*Math.sin(Math.PI*u)*ss(55.4,56.4,t),.05,rnd(i,6))}
 for(const[T0,R0,Y0,Z0,k]of[[26,20,8,0,1],[39.45,24,10,0,.7],[51.62,18,22,28,.6],[70.12,11,3,62,.6]])if(between(t,T0,T0+.8)){const u=(t-T0)/.8;for(let i=0;i<30;i++){const a=i/30*6.283+rnd(i)*.2;puff(Math.cos(a)*(R0+u*14*k),Y0+u*5+rnd(i,2)*2,Z0+Math.sin(a)*(R0+u*14*k),(1.4+2.4*rnd(i,3))*Math.sin(Math.PI*u)*k*1.2,-1,rnd(i,6))}}
 // screen
 if(between(t,10,14.75))board(x=>{x.fillStyle='#fff';x.font='900 96px Mont';x.fillText('RENDERING',512,170);x.fillStyle='#2c3a5c';x.beginPath();x.roundRect(82,440,860,80,40);x.fill();x.fillStyle='#ff9d2e';x.beginPath();x.roundRect(92,450,90+(t-12.8)*10,60,30);x.fill();snail(x,215+(t-12.8)*26,384,t);x.fillStyle='#ffd34d';x.font='900 84px Mont';x.fillText('3%',860,600)});
 else if(between(t,56,59.3))board(x=>{const k=1-.78*ss(57.5,58.3,t);x.fillStyle=f%10<6?'#ff5a3c':'#fff';x.font='900 104px Mont';x.fillText('100°C',512,170);x.fillStyle='#cfe3ff';x.font='800 60px Mont';x.fillText('CPU SPEED',512,300);x.fillStyle='#2c3a5c';x.beginPath();x.roundRect(82,350,860,110,55);x.fill();x.fillStyle=k>.5?'#ff9d2e':'#4fc3dc';x.beginPath();x.roundRect(94,362,836*k,86,43);x.fill();x.fillStyle='#ffd34d';x.font='900 84px Mont';x.fillText(k>.5?'MAX':'SLOW',512,586)});
 else if(between(t,59.3,60.5))board(x=>{x.fillStyle='#000';x.fillRect(0,0,1024,640)});
 else screen(t<55?.62:t<70.1?0:t<84?cl((t-70.3)*.075):1);
 // needle: 0..1 = 0..125 degrees on the dial
 let nd=.5+.01*Math.sin(t*8);if(t>54)nd=lp(.55,.8,ss(55.4,57,t))+(t>56.9&&t<59?.012*Math.sin(t*60):0);if(t>59.4)nd=.35;if(t>66)nd=.5;if(t>70)nd=lp(.34,.56,ss(71.2,72.95,t));if(t>73.2)nd=lp(.56,.64,ss(73.25,73.6,t));if(t>76.9)nd=lp(.64,.7,ss(76.95,77.4,t));city.needle.rotation.z=-(nd-.5)*Math.PI*1.4;
 pulsesAt(t,t<11.2?1:t<14.6?.10:between(t,57.6,59.3)?.2:between(t,59.3,60.5)?0:t>68.4&&t<70.15?.3:1,between(t,11.2,14.6)?.3:1);
 // crew
 const cheer=Math.max(ss(77.5,77.7,t)*(1-ss(82.2,82.4,t)),ss(84.7,84.9,t));city.men.forEach((o,i)=>{const p=i*1.7;let x=o.x,z=o.z,y=0,ry=o.ry;const j=Math.abs(Math.sin(t*9+p));y=cheer*j*3.2;const wv=Math.sin(t*4+p);o.arms[0].rotation.set(0,0,-.15-cheer*(2.35+.3*Math.sin(t*18+p)));o.arms[1].rotation.set(0,0,.15+Math.max(cheer*(2.35+.3*Math.sin(t*18+p+1)),0));o.legs.forEach(l=>l.rotation.x=0);ry+=.12*wv;
  if(i===7&&t>68.6){const u=cl((t-69.55)/.57);x=lp(9,0,u);z=lp(76,62,u);y=u*(1-u)*52+u*lp(8.1,6.1,ss(70.1,70.16,t))+cheer*j*3;ry=lp(3.4,0,u);if(u>0&&u<1){o.arms[0].rotation.z=-2.6;o.arms[1].rotation.z=2.6}}
  o.g.position.set(x,y,z);o.g.rotation.set(0,ry,0);o.g.visible=!(t<13.8&&(i===7||i===8||i===3));});
 dome.position.y=6-1.9*ss(70.1,70.16,t);
 for(let i=0;i<220;i++){const u=t-84.75-rnd(i,1)*1.2;put(conf,i,u>0,(rnd(i,2)-.5)*150+Math.sin(u*3+i)*3,108-u*(17+9*rnd(i,3)),(rnd(i,4)-.35)*110,1,1,1,u*5+i,u*3,i)}conf.instanceMatrix.needsUpdate=true;
 finish(c,between(t,49.9,51.5)||t>87.8?260:mic?70:115,mic);return{}}
function hud2(t,f){
 const T2g=(a,b,...q)=>tag(...q,pop(t,a,b));
 T2g(16.1,17.4,'+٢٥٠ وات',[0,7,8],210,-300);T2g(18.2,21.1,'١ سم² بروسيسور',[17.6,27,6],-60,-150);T2g(20.1,21.1,'١٠ سم² بوتاجاز',[-17.6,45,4],120,-170);
 T2g(25.1,26.4,'نحاس',[14,base.position.y,18],190,170);T2g(27.5,31.4,'نحاس',[10,16,0],150,-330);T2g(27.8,31.4,'بروسيسور',[-6,-8,0],-140,250);if(airs.length)T2g(29.1,31.4,'هوا محبوس',[airs[Math.floor(airs.length*.55)][0],airs[Math.floor(airs.length*.55)][1],1],-120,-300);
 T2g(33.4,34.3,'معجون حراري',[0,10,6],200,190);T2g(39.7,40.7,'ماسورة مقفولة',[24,34,15],-190,-240);T2g(40.9,42.4,'مية',[24,19,15],230,120);T2g(43.6,44.9,'بخار',[24,60,14],-220,-140);T2g(46.55,47.7,'من غير موتور',[24,24,15],-230,-220);
 T2g(49.2,49.95,'٥٠ ريشة',[20,60,20],160,-330);T2g(54.4,55.9,'خطة الطوارئ',[0,7,17],150,260);T2g(56.95,57.4,'١٠٠°',[33,24,37],-60,-190);
 T2g(72.9,73.4,'٧٠°',[33,24,37],-60,-190);T2g(73.42,74.15,'٨٠°',[33,24,37],-60,-190);T2g(78.3,80.3,'٢٥٠ وات',[0,8,19],190,250);
 for(const[X,Y,Z,q,g]of eyes){const[a,b]=proj(X,Y,Z),k=Math.abs(proj(X+q,Y,Z)[0]-a);x.save();x.globalAlpha=(1-g)*(1-fin.uniforms.uFl.value);const bl=(f+Math.round(X*9))%74<4?.15:1;for(const s of[-1,1]){x.fillStyle='#241c30';x.beginPath();x.ellipse(a+s*k*.3,b,k*.12,k*.19*bl,0,0,7);x.fill()}x.strokeStyle='#241c30';x.lineWidth=k*.07;x.lineCap='round';x.beginPath();if(t>34)x.arc(a,b+k*.5,k*.16,3.5,5.9);else x.arc(a,b+k*.2,k*.2,.5,2.6);x.stroke();x.restore()}
 const xx=pop(t,21.96,22.95);if(xx>0){const[a,b]=proj(0,15,0);x.save();x.translate(a,b);const k=.6+.55*Math.sin(xx*1.9);x.scale(k,k);x.lineCap='round';for(const[c2,l]of[['#241c30',74],['#ff4a32',46]]){x.strokeStyle=c2;x.lineWidth=l;x.beginPath();x.moveTo(-190,-190);x.lineTo(190,190);x.moveTo(190,-190);x.lineTo(-190,190);x.stroke()}x.restore()}
 const qm=pop(t,62.7,64.25);if(qm>0){const[a,b]=proj(0,66,26);x.save();x.translate(a,b);x.rotate(.12*Math.sin(t*7));const k=.6+.55*Math.sin(qm*1.9);x.scale(k,k);x.font='300px Bukra';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=44;x.strokeStyle='#241c30';x.strokeText('؟',0,0);x.fillStyle='#ffd53e';x.fillText('؟',0,0);x.restore()}
 const bub=(p,txt,a,b,ox,oy,col='#fff')=>{const k0=pop(t,a,b);if(!k0)return;const[X0,Y0]=proj(...p);const X=cl(X0+ox,230,W-230);let Y=Y0+oy;if(Y>1230&&Y<1520)Y=Y>Y0?1550:1200;Y=cl(Y,300,1690);const k=.6+.55*Math.sin(k0*1.9);x.save();x.translate(X,Y);x.scale(k,k);x.font='62px Bukra';x.direction='rtl';const w=Math.max(170,x.measureText(txt).width+80);x.fillStyle=col;x.strokeStyle='#241c30';x.lineWidth=7;x.lineJoin='round';const dx=cl(X0-X,-w/2+40,w/2-40),dy=Math.sign(Y0-Y);x.beginPath();x.roundRect(-w/2,-62,w,124,40);x.fill();x.stroke();x.beginPath();x.moveTo(dx-26,dy*59);x.lineTo(dx+(X0-X-dx)*.3,dy*112);x.lineTo(dx+26,dy*59);x.fill();x.stroke();x.fillRect(dx-24,dy*59-6,48,12);x.fillStyle='#241c30';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,2);x.restore()};
 bub([14,9,19],'أنا سخنت!',65.0,66.15,-130,250);bub([10,60,30],'جايالك!',65.5,66.15,-60,-240,'#ffe08a');bub([0,9,19],'سخنت!',66.5,67.5,-90,250);bub([4,66,30],'حاضر!',66.9,67.55,120,-230,'#ffe08a');bub([0,9,19],'بردت',67.95,68.9,-90,250);bub([4,66,30],'ههدى',68.35,68.9,120,-230,'#ffe08a');
 if(t>88.9){const k=back(cl((t-88.9)/.3));x.save();x.translate(W/2,430);x.scale(k,k);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#17131f';x.strokeText('Code With D',0,0);x.fillStyle='#ffd53e';x.fillText('Code With D',0,0);x.restore()}
}
const FL=[26.94,31.72,34.36,36.34];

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
window.DUR=90.12;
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
 if(T9<88.9){x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()}
};
window.ready=true;
