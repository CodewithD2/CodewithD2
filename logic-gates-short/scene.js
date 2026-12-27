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
// ================= LOGIC GATES =================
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
function hand(flip){const g=grp(X2);me(new T.CapsuleGeometry(3.1,19,8,20),skinM,g,0,12.6,0);const nl=me(new T.SphereGeometry(2,16,12),M('#f6cdb0',{amt:0}),g,0,3.2,2.25);nl.scale.set(1,1.35,.55);rb(17,14,12,4.5,skinM,g,flip*4.5,30,0);for(let k=0;k<3;k++){const c=me(new T.CapsuleGeometry(2.5,6,6,14),skinM,g,flip*(4.6+k*3.9),25.4,3.4);c.rotation.x=.25}const th=me(new T.CapsuleGeometry(2.6,9,6,14),skinM,g,-flip*4,27,5);th.rotation.z=flip*.7;cyl(8.2,8.6,5,C.white,g,flip*3.5,39,0);cyl(9.2,11,70,C.teal,g,flip*3.5,76,0);return g}
const HD=[hand(-1),hand(1)],hdir=[V(-.46,-.66,.60).normalize(),V(.46,-.66,.60).normalize()];HD.forEach((h,i)=>{h.quaternion.setFromUnitVectors(V(0,1,0),hdir[i])});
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
// ---- 1. AND / OR panel
const P1=panel(0,5,84,58,92),b1w=battery(P1,8,18),A=sw(P1,-14,30),B=sw(P1,-14,54),L1=bulb(P1,8,70);
const S0=wire(P1,[[-3,18],[-14,18],[-14,24]]),S1=wire(P1,[[-14,36],[-14,48]]),S2=wire(P1,[[-14,60],[-14,63.5],[6,63.5],[6,68]]),R0=wire(P1,[[10,68],[10,59],[24,59],[24,18],[16,18]]);
const Q0=wire(P1,[[-3,18],[-8,18],[-8,26]]),Qa=wire(P1,[[-8,26],[-19,26],[-19,34]]),Qb=wire(P1,[[-8,26],[3,26],[3,34]]),Qc=wire(P1,[[-19,46],[-19,54],[-8,54]]),Qd=wire(P1,[[3,46],[3,54],[-8,54]]),Q2=wire(P1,[[-8,54],[-8,63.5],[6,63.5],[6,68]]);
const bigAND=gate(P1,'AND',0,0),bigOR=gate(P1,'OR',0,0);
// ---- 2. the transistor, standing on the CPU
const TR=grp();TR.position.set(0,7,0);{rb(72,3,17,.8,C.navy,TR,0,1.5,0);rb(72,3.4,1.6,.4,C.cop,TR,0,4,-8);rb(72,1.6,1.6,.4,C.cop,TR,0,3.4,8);for(const s of[-1,1])rb(4,27,4,.8,C.org,TR,0,14,s*10.4);rb(6,5,26,1,C.org,TR,0,29,0);for(const s of[-1,1]){const p=plate(s<0?'IN':'OUT',9,4);p.position.set(s*15,1.6,8.95);TR.add(p)}}
const door=grp(TR);{const dt=cv(256,256,x=>{x.fillStyle='#f6c22f';x.fillRect(0,0,256,256);x.fillStyle='#2b2438';for(let k=-3;k<6;k++){x.beginPath();x.moveTo(k*64,256);x.lineTo(k*64+32,256);x.lineTo(k*64+288,0);x.lineTo(k*64+256,0);x.fill()}});rb(3,13,16,.3,M('#ffffff',{map:dt,amt:.4,s:.2}),door,0,9.6,0)}
const gw=wire(TR,[[0,31,0],[0,46,0],[-26,46,0],[-26,90,0]],'#8f4f8a',1.5);const DT=.01,FT=[0];const open=t=>press(t,[[31.45,33.15],[34.25,35.3]],.16);for(let i=1;i<4000;i++)FT[i]=FT[i-1]+open(i*DT)*46*DT;const passT=d=>{let a=0,b=FT.length-1;if(FT[b]<d)return 1e9;while(a<b){const m=(a+b)>>1;if(FT[m]<d)a=m+1;else b=m}return a*DT};const PT=[...Array(80)].map((_,i)=>passT(i*2.7+.01));
// ---- 3. domino: each lamp presses the next switch
const P2=panel(125,5,90,58,96),rail=wire(P2,[[-24,3],[-24,95]]),row=[];for(let k=0;k<4;k++){const y=17+k*22.5;const s=sw(P2,-10,y,.86),l=bulb(P2,14,y-4,.78);row.push({s,l,a:wire(P2,[[-24,y-5.2],[-10,y-5.2]]),b:wire(P2,[[-10,y+5.2],[-10,y+9],[3,y+9],[3,y-8],[14,y-8],[14,y-5]]),c:k<3?wire(P2,[[20,y+4],[25,y+4],[25,y+18.5],[-2.5,y+18.5],[-2.5,y+24.5,5.5],[-6.5,y+26,6]],'#8f4f8a'):null})}
const DM=[36.25,37.45,38.25,38.95];
// ---- 4. NOT panel
const P3=panel(-125,5,90,58,92);{const a=rb(12,9,5,1,C.org,P3,-14,14,1.5);const p=plate('+',7,6,'#f0762a','#fff',.95);p.position.set(-14,14,4.1);P3.add(p);rb(12,9,5,1,C.blk,P3,14,14,1.5);const q=plate('0',7,6,'#2d2b3a','#fff',.9);q.position.set(14,14,4.1);P3.add(q);rb(6,10,4,1,C.cream,P3,-14,29,2.4);for(let k=0;k<3;k++)rb(6.3,1.3,4.3,.2,[C.red,C.org,C.teal][k],P3,-14,26.4+k*2.6,2.4)}
const N1=wire(P3,[[-14,18],[-14,24]]),N2=wire(P3,[[-14,34],[-14,47]]),NB=wire(P3,[[-14,47],[-14,66]]),NC=wire(P3,[[-14,47],[14,47],[14,42]],'#8f4f8a'),ND=wire(P3,[[14,30],[14,18]],'#8f4f8a'),NS=sw(P3,14,36),NL=bulb(P3,-14,69,1.1),bigNOT=gate(P3,'NOT',0,0);
// ---- 5. the adder
const ca='#2fa39a',cb='#b4568f';const P4=panel(0,5,84,60,104);const IA=sw(P4,-17,20),IB=sw(P4,17,20),B2=bulb(P4,-17,82,.95),B1=bulb(P4,15,82,.95);
{const a=plate('2',6,6,'#ffd53e','#241c30',.85),b=plate('1',6,6,'#ffd53e','#241c30',.85);a.position.set(-26,86,.2);b.position.set(25,86,.2);P4.add(a,b);P4.userData.n=[a,b]}
const w4={A0:wire(P4,[[-17,26],[-17,31]],ca),A1:wire(P4,[[-17,31],[-21,31],[-21,38]],ca),A2:wire(P4,[[-17,31],[13,31],[13,38]],ca),B0:wire(P4,[[17,26],[17,34.5]],cb),B2:wire(P4,[[17,34.5],[21,34.5],[21,38]],cb),B1:wire(P4,[[17,34.5],[15.6,34.5,5],[10.4,34.5,5],[8.5,34.5],[-13,34.5],[-13,38]],cb),
 C0:wire(P4,[[-17,52],[-17,57]]),C1:wire(P4,[[-17,57],[-17,79]]),C2:wire(P4,[[-17,57],[-12,57]]),N:wire(P4,[[4.6,57],[11,57],[11,62]]),O:wire(P4,[[17,53],[17,58],[19,58],[19,62]]),S:wire(P4,[[15,76],[15,79]])};
const G4={AND1:gate(P4,'AND',-17,38),OR:gate(P4,'OR',17,38),NOT:gate(P4,'NOT',-12,57,-Math.PI/2),AND2:gate(P4,'AND',15,62)};
const clones=[-2,-1,1,2].map(k=>{const c=P4.clone();c.position.x=k*68;X2.add(c);return c});
const GT={AND1:52.15,OR:58.55,NOT:60.75,AND2:62.55},WT={A0:52.5,A1:52.55,B0:52.5,B1:52.6,C0:52.7,C1:52.8,A2:58.9,B2:58.9,C2:60.5,N:61.0,O:62.3,S:62.9};
const inA=t=>press(t,[[53.3,54.85],[56.85,58.2],[59.35,60.0],[61.65,62.35],[65.5,77.1],[83.7,95]]),inB=t=>press(t,[[53.45,54.85],[61.7,62.35],[69.35,77.1],[83.9,95]]);
// ---------- clock and cameras
const T2=-1,OT=t=>t;const PZ=z=>z;
const K3=[{t:-1,d:.01,p:[-46,30,92],g:[0,14,0],dp:[34,-6,-26],dg:[0,-2,0],f:46},
 {t:1.42,d:.36,p:[-34,56,248],g:[0,43,84],dp:[20,-4,-8],dg:[0,0,0],f:46},
 {t:5.0,d:.4,p:[32,54,240],g:[0,42,84],dp:[-16,-2,-8],dg:[0,1,0],f:46},
 {t:8.5,d:.4,p:[-30,52,244],g:[0,42,84],dp:[22,2,-8],dg:[0,1,0],f:46},
 {t:13.3,d:.4,p:[22,42,212],g:[-6,40,84],dp:[-14,4,-8],dg:[0,0,0],f:46},
 {t:15.75,d:.36,p:[-10,56,64],g:[-45,58,-47],dp:[-6,2,-6],dg:[0,0,0],f:46},
 {t:19.1,d:.36,p:[12,48,206],g:[-17,38,84],dp:[-6,2,-14],dg:[0,3,0],f:44},
 {t:20.95,d:.42,p:[-20,72,268],g:[0,26,110],dp:[16,-10,-24],dg:[0,-2,0],f:48},
 {t:24.72,d:.5,p:[-26,46,190],g:[-19,42,84],dp:[12,0,-42],dg:[4,1,0],f:42},
 {t:28.5,d:.42,p:[-46,40,96],g:[0,20,0],dp:[26,-6,-8],dg:[0,0,0],f:48},
 {t:31.0,d:.4,p:[48,36,98],g:[0,24,0],dp:[-10,-4,-6],dg:[0,-2,0],f:48},
 {t:35.05,d:.4,p:[104,54,264],g:[125,43,90],dp:[24,0,-8],dg:[0,2,0],f:46},
 {t:39.4,d:.44,p:[-154,54,258],g:[-125,41,90],dp:[30,-2,-8],dg:[0,0,0],f:46},
 {t:45.2,d:.5,p:[18,60,252],g:[0,46,84],dp:[-18,0,-10],dg:[0,0,0],f:46},
 {t:49.7,d:.36,p:[-20,62,250],g:[0,48,84],dp:[12,-2,-8],dg:[0,0,0],f:46},
 {t:54.9,d:.4,p:[32,70,232],g:[3,54,84],dp:[-16,-6,-4],dg:[0,-2,0],f:46},
 {t:58.3,d:.4,p:[20,50,236],g:[0,46,84],dp:[-20,6,0],dg:[0,1,0],f:46},
 {t:64.75,d:.4,p:[-22,56,252],g:[0,47,84],dp:[18,0,-6],dg:[0,0,0],f:46},
 {t:68.4,d:.4,p:[24,56,250],g:[0,47,84],dp:[-16,2,-8],dg:[0,1,0],f:46},
 {t:72.5,d:.4,p:[-16,64,290],g:[0,62,84],dp:[12,0,-6],dg:[0,0,0],f:46},
 {t:77.25,d:.5,p:[-190,84,250],g:[-40,44,84],dp:[90,10,20],dg:[34,0,0],f:52},
 {t:80.0,d:.42,p:[54,64,110],g:[0,22,0],dp:[-34,-20,-26],dg:[0,-8,0],f:48},
 {t:83.3,d:.42,p:[-40,64,268],g:[0,46,90],dp:[34,-2,0],dg:[0,0,0],f:48},
 {t:86.75,d:.7,p:[0,150,390],g:[0,44,60],dp:[0,26,50],dg:[0,0,0],f:50}];
function camAt3(t,i=null){return camAt(K3,t,i)}
function board(fn){const x=city.scr.userData.x;x.direction='ltr';x.fillStyle='#141a2b';x.fillRect(0,0,1024,640);x.textAlign='center';x.textBaseline='alphabetic';fn(x);city.scr.needsUpdate=true}
function pulsesAt(s,on){for(let i=0;i<160;i++){const ln=(i%27)-13,u=((s*1.9+rnd(i))%1),far=1-u,side=i%3;let x,z,ry=0;const e=lp(28,74,far);if(side===0){x=-e;z=ln*2.1}else if(side===1){x=ln*2.1+(ln>0?1:-1)*far*4;z=e;ry=Math.PI/2}else{x=e*.6+11;z=ln*2.1}dm.position.set(x,.35,z);dm.rotation.set(0,ry,0);dm.scale.set(4.6,.7,.8);dm.updateMatrix();pulse.setMatrixAt(i,on>rnd(i,4)?dm.matrix:hide)}pulse.instanceMatrix.needsUpdate=true}
let eyes=[];function hideAct2(){}
const showGate=(G,t,a,b,s,x,y,z)=>{G.g.visible=between(t,a,b);if(!G.g.visible)return;const k=back(cl((t-a)/.28))*(1-ss(b-.16,b,t));G.g.scale.setScalar(Math.max(.01,s*k));G.g.position.set(x,y,z);G.g.rotation.y=.12*Math.sin(t*4)};
const lamp=(L,v,on)=>{L.set(v);if(v>.3&&on){const f=Math.floor(U.time.value*15),p=L.g.localToWorld(V(0,11,0));star(p,(15+3*rnd(f,3))*L.s*v,0,16)}};
function state2(t){
 U.time.value=t;puffL.length=0;aN=0;eyes=[];const f=Math.round(t*FPS);
 let sh=0;const hit=(a,k,d=7)=>{if(t>a)sh+=k*Math.exp(-(t-a)*d)};hit(1.95,.9);hit(2.25,.9);hit(2.7,.7);hit(7.95,1.2);hit(12.7,1.2);hit(26.62,2.4);hit(34.5,1);hit(44.65,1.2);for(const k in GT)hit(GT[k],.7);hit(46.5,.8);hit(46.85,.8);hit(47.15,.8);if(between(t,17.9,20.7))sh+=.4;if(between(t,22.6,23.3))sh+=.5;hit(80.3,.5);if(between(t,80.6,83))sh+=.35;
 const c=camAt3(t);cam.position.set(c.p[0]+(rnd(f,1)-.5)*sh,c.p[1]+(rnd(f,2)-.5)*sh,c.p[2]+(rnd(f,3)-.5)*sh);cam.fov=c.f;cam.up.set(Math.sin(t*1.3)*.010,1,0);cam.lookAt(c.g[0]+(rnd(f,4)-.5)*sh,c.g[1]+(rnd(f,5)-.5)*sh,c.g[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(const o of[water,rig,ice,drops])o.visible=false;city.gauge.visible=false;city.trucks.forEach((g,i)=>g.visible=i>3);
 const dusk=ss(24.5,25.1,t)*(1-ss(26.62,26.8,t));skyU.uDusk.value=dusk;U.power.value=1-.8*dusk;sun.color.set('#ffe2ae').lerp(new T.Color('#ff9a86'),dusk);sun.intensity=lp(2.75,.8,dusk);hemi.intensity=lp(1.35,.8,dusk);
 const heat=t<1.8?1.0:t>80?lp(.3,1.2,ss(80.6,82.8,t)):.25;U.heat.value=heat;pl.intensity=heat*16;pl.position.set(0,14,0);
 // --- panel 1
 P1.visible=between(t,1.2,28.75);const m=ss(8.75,9.35,t);
 A.g.position.set(lp(-14,-19,m),lp(30,40,m),2+land(t,1.95,.35,80));B.g.position.set(lp(-14,3,m),lp(54,40,m)+Math.sin(m*Math.PI)*6,2+land(t,2.25,.35,80)+Math.sin(m*Math.PI)*8);L1.g.position.y=70+land(t,2.72,.4,70);A.g.visible=t>1.6;B.g.visible=t>1.9;L1.g.visible=t>2.3;
 const g1=cl((t-3.8)/.8),tap=(o,s)=>Math.sin(t*s+o)>0?1:0;let a=press(t,[[5.75,8.35],[10.35,11.05]]),b=press(t,[[6.68,8.35],[11.3,13.1]]);
 if(between(t,13.9,15.8)){a=tap(0,17);b=tap(Math.PI,17)}if(between(t,18.5,20.9)){a=tap(0,60);b=0}if(between(t,20.9,24.3)){a=t<23.3?tap(1,30):0;b=t<23.3?tap(2,24):0}if(t>26.6)a=press(t,[[26.62,28.6]]);
 A.set(a);B.set(b);const ser=t<8.8,litS=a*b;const o1=ser?litS:Math.max(a,b);S0.lit=ser?1*g1:0;S1.lit=ser?a:0;S2.lit=litS;R0.lit=o1;Q0.lit=ser?0:1;Qa.lit=Qb.lit=ser?0:1;Qc.lit=a;Qd.lit=b;Q2.lit=ser?0:o1;
 for(const w of[S0,S1,S2])w.grow=ser?(t<8.6?g1:1-ss(8.6,8.8,t)):0;R0.grow=g1;for(const w of[Q0,Qa,Qb])w.grow=ser?0:ss(9.2,9.6,t);for(const w of[Qc,Qd,Q2])w.grow=ser?0:ss(9.4,9.8,t);
 A.bm.emissiveIntensity=a*(ser?1:1)*.8;B.bm.emissiveIntensity=b*(ser?a:1)*.8;lamp(L1,o1*(t>3.4?1:0),P1.visible);
 showGate(bigAND,t,7.7,8.75,2.2,0,34,16);showGate(bigOR,t,12.45,13.4,2.2,0,34,16);
 // --- transistor
 TR.visible=between(t,28.45,35.45);const op=open(t);door.position.y=op*13;gw.lit=t>31.0?Math.max(op,press(t,[[31.25,33.1],[34.1,35.4]])):0;gw.grow=1;
 // --- domino
 P2.visible=between(t,34.95,39.95);rail.lit=1;row.forEach((r,k)=>{const v=press(t,[[DM[k],60]],.08);r.s.set(v);r.a.lit=1;r.b.lit=v;r.s.bm.emissiveIntensity=v*.8;lamp(r.l,ss(DM[k]+.05,DM[k]+.15,t),P2.visible);if(r.c)r.c.lit=ss(DM[k]+.2,DM[k]+.35,t)});
 // --- NOT
 P3.visible=between(t,39.3,45.75);const n=press(t,[[40.6,41.35],[41.95,42.85]]);NS.set(n);N1.lit=N2.lit=1;NB.lit=1-n;NC.lit=ND.lit=n;NS.bm.emissiveIntensity=n*.8;lamp(NL,1-n,P3.visible);showGate(bigNOT,t,44.35,45.75,2.2,2,34,16);
 // --- adder
 P4.visible=t>45.15&&!between(t,80.24,83.45);P4.userData.n.forEach(o=>o.visible=t>50.4);const X=inA(t),Y=inB(t),AN=X*Y,ORv=Math.max(X,Y),built=t>62.9?1:0;IA.set(X);IB.set(Y);IA.bm.emissiveIntensity=X*.8;IB.bm.emissiveIntensity=Y*.8;const st4={A0:X,A1:X,A2:X,B0:Y,B1:Y,B2:Y,C0:AN,C1:AN,C2:AN,N:(1-AN)*(t>61.2?1:0),O:ORv,S:ORv*(1-AN)*built};
 for(const k in w4){w4[k].lit=st4[k];w4[k].grow=ss(WT[k],WT[k]+.3,t)}for(const k in GT){const g=G4[k],q=back(cl((t-GT[k])/.25));g.g.visible=t>GT[k];g.g.scale.setScalar(Math.max(.01,q));g.g.position.z=1+(1-cl((t-GT[k])/.2))*26;const on={AND1:AN,OR:ORv,NOT:(1-AN)*(t>65?1:0),AND2:ORv*(1-AN)}[k];g.m.emissiveIntensity=on*.35}
 IA.g.visible=IB.g.visible=t>49.6;for(const[L,T0]of[[B2,50.6],[B1,50.8]]){L.g.visible=t>T0-.35;L.g.position.y=82+land(t,T0,.35,70)}
 lamp(B2,AN,P4.visible&&t>49);lamp(B1,ORv*(1-AN)*built,P4.visible&&t>49);
 if(between(t,51.2,52.1))lamp(B2,.55+.45*Math.sin(t*14),true);if(between(t,55.2,58.3))lamp(B1,.55+.45*Math.sin(t*14),true);
 clones.forEach((c,i)=>c.visible=between(t,77.4,80.45)&&t>77.45+Math.abs(i-1.5)*.12);if(between(t,77.3,80.5)){const q=Math.floor(t*7);B1.set(rnd(q,1)>.5?1:0);B2.set(rnd(q,2)>.5?1:0)}
 // three blocks fly in while they are being named
 if(between(t,46.2,49.75)){const L=[[G4.AND1,46.5,-19],[G4.OR,46.85,0],[G4.NOT,47.15,19]];L.forEach(([g,T0,x0],i)=>{g.g.visible=t>T0-.3;const out=ss(49.3,49.7,t);g.g.scale.setScalar(Math.max(.01,1.05*(1-out)));g.g.position.set(x0,54+land(t,T0,.3,60)+Math.abs(Math.sin(t*6+i))*2*ss(47.3,47.6,t),8);if(g===G4.NOT){g.g.rotation.z=0;g.g.children[2].rotation.z=0}g.m.emissiveIntensity=.1})}else{const N=G4.NOT;N.g.rotation.z=-Math.PI/2;N.g.children[2].rotation.z=Math.PI/2;for(const k in GT){const q=G4[k];q.g.position.x=q.x;q.g.position.y=q.y}}
 X2.updateMatrixWorld(true);
 // --- fingers
 HD.forEach(h=>h.visible=false);let burn=0;const hov=(v,on)=>on*(.86+.14*v);
 if(t<8.75){tipOn(0,A.k,hov(a,kf(t,[[5.2,0],[5.6,1],[8.4,1],[8.7,0]])));tipOn(1,B.k,hov(b,kf(t,[[6.1,0],[6.5,1],[8.4,1],[8.7,0]])))}
 else if(t<20.95){tipOn(0,A.k,hov(a,kf(t,[[9.9,0],[10.25,1],[11.1,1],[11.4,0],[13.5,0],[13.85,1]])));tipOn(1,B.k,hov(b,kf(t,[[10.8,0],[11.2,1],[13.2,1],[13.6,1],[16,1],[16.2,0]])));burn=ss(19.4,20.2,t)}
 if(between(t,39.4,45)){tipOn(1,NS.k,hov(n,kf(t,[[40.1,0],[40.5,1],[43,1],[43.5,0]])))}
 if(t>52.8){tipOn(0,IA.k,hov(X,kf(t,[[52.85,0],[53.2,1],[54.85,1],[55.15,0],[56.35,0],[56.75,1],[58.15,1],[58.5,0],[58.8,0],[59.25,1],[60,1],[60.4,0],[61.2,0],[61.6,1],[62.35,1],[62.75,0],[64.95,0],[65.4,1],[77.1,1],[77.4,0],[83.4,0],[83.65,1],[86.5,1],[86.9,0]])));tipOn(1,IB.k,hov(Y,kf(t,[[52.95,0],[53.3,1],[54.85,1],[55.15,0],[61.2,0],[61.6,1],[62.35,1],[62.75,0],[68.75,0],[69.2,1],[77.1,1],[77.4,0],[83.5,0],[83.8,1],[86.5,1],[86.9,0]])))}
 skinM.emissiveIntensity=burn*.75;if(burn>0&&t<21.3){const p=HD[0].position.clone();for(let i=0;i<34;i++){const u=(t*1.7+rnd(i))%1;puff(p.x+(rnd(i,1)-.5)*7+Math.sin(t*9+i)*u,p.y-2+u*18,p.z+2+(rnd(i,2)-.5)*6,(2.1+2*rnd(i,3))*Math.sin(Math.PI*Math.pow(u,.6))*burn,1.05-u*.85,rnd(i,6))}}
 if(between(t,14,19.4))for(let i=0;i<10;i++){const u=(t*1.6+rnd(i))%1,k=A.k.getWorldPosition(V(0,0,0));puff(k.x+(rnd(i,1)-.5)*8,k.y+u*12,k.z+3,(1+1.2*rnd(i,3))*Math.sin(Math.PI*u)*ss(18,18.6,t),-1,rnd(i,6))}
 // --- electricity presses the switch by itself
 if(between(t,25.9,28.4)){const k=A.k.getWorldPosition(V(0,0,0)),sd=Math.floor(f/2);if(t>26.55&&t<27.1)for(let i=0;i<3;i++)bolt(V(-40+i*26,150,110),k,.9,sd*31+i*7,26);if(t>26.55){star(k,7+rnd(sd,2)*5*Math.exp(-(t-26.6)*2)+ (t<26.75?26:0),sd,12);for(let i=0;i<4;i++)bolt(k,V(k.x+(rnd(sd+i,1)-.5)*20,k.y+(rnd(sd+i,2)-.5)*20,k.z+2),.16,sd*7+i*13,4)}}
 if(TR.visible){const sd=Math.floor(f/2);if(gw.lit>.3){const q=V(0,36,0);for(let i=0;i<3;i++)bolt(V((rnd(sd+i,1)-.5)*6,39,(rnd(sd+i,2)-.5)*18),V((rnd(sd+i,3)-.5)*4,20+op*13,(rnd(sd+i,4)-.5)*14),.18,sd*9+i*11,4);if(t<31.6)star(q,14,sd,12)}}
 if(P2.visible)row.forEach((r,k)=>{if(t>DM[k]-.12&&t<DM[k]+.25){const q=r.s.k.getWorldPosition(V(0,0,0));star(q,9,f,12)}});
 // --- current in the wires, and at the transistor
 let ci=0;const pv=V(0,0,0);for(const w of wires){w.o.visible=w.grow>.01;w.m.emissiveIntensity=w.lit*1.25;const N=w.o.geometry.index.count;w.o.geometry.setDrawRange(0,Math.floor(N/60*w.grow)*60);if(w.lit<.5||w.grow<.95||!w.p.visible)continue;const nn=Math.max(1,Math.round(w.len/9));for(let k=0;k<nn&&ci<250;k++){const u=((t*30/w.len+k/nn)%1);w.c.getPointAt(u,pv);pv.z+=.75;w.p.localToWorld(pv);put(cur,ci++,true,pv.x,pv.y,pv.z,1.05)}}
 for(;ci<250;ci++)cur.setMatrixAt(ci,hide);for(let i=0;i<160;i++){const r=i>>1,ln=i%2?3:-3;let x,ok=TR.visible;const F=FT[Math.min(FT.length-1,Math.floor(t/DT))];if(t<PT[r])x=-4.2-r*2.7+F+.25*Math.sin(t*12+i);else x=-4.2+46*(t-PT[r]);ok=ok&&x>-35&&x<35;put(cur,250+i,ok,x,11.8+Math.abs(Math.sin(x*.4+i))*.5,ln,1.55)}for(let i=410;i<420;i++)cur.setMatrixAt(i,hide);cur.instanceMatrix.needsUpdate=true;
 // --- people, confetti, chips
 crowd(t,between(t,21,25)||t>83.3,t<30?0:1);const cheer=Math.max(press(t,[[8,8.6],[12.7,13.3],[54.4,54.8],[74.7,77.2]],.15),ss(83.5,83.8,t));city.men.forEach((o,i)=>{const p=i*1.7,j=Math.abs(Math.sin(t*9+p));o.g.position.set(o.x*1.25,cheer*j*3,o.z<60?o.z:o.z);o.g.rotation.y=o.ry;o.arms[0].rotation.set(0,0,-.15-cheer*2.4);o.arms[1].rotation.set(0,0,.15+cheer*2.4);o.g.visible=!between(t,21,25)&&t<83.3});
 for(let i=0;i<240;i++){const u=t-83.75-rnd(i,1)*1.2;put(conf,i,u>0,(rnd(i,2)-.5)*150+Math.sin(u*3+i)*3,128-u*(19+9*rnd(i,3)),100+(rnd(i,4)-.5)*110,1,1,1,u*5+i,u*3,i)}conf.instanceMatrix.needsUpdate=true;
 for(let i=0;i<300;i++){const T0=80.35+rnd(i,1)*2.1,u=(t-T0)/.62;const a=rnd(i,2)*6.283,R0=30+rnd(i,3)*60,k=1-cl(u)*cl(u);put(chips,i,u>0&&u<1,Math.cos(a)*R0*k*.8+(rnd(i,5)-.5)*22*(1-k),8+k*(60+rnd(i,4)*30),Math.sin(a)*R0*k*.8+(rnd(i,6)-.5)*22*(1-k),1.2*(.4+.6*k),undefined,undefined,u*6+i,i,u*4)}chips.instanceMatrix.needsUpdate=true;
 for(const[T0,x0,y0,z0,r0]of[[7.95,0,34,102,18],[12.7,0,34,102,18],[44.65,-123,34,108,18],[34.52,0,9,2,26]])if(between(t,T0-.05,T0+.6)){const u=(t-T0+.05)/.65;for(let i=0;i<26;i++){const a=i/26*6.283;puff(x0+Math.cos(a)*(r0+u*16),y0+(z0<50?u*4:22+Math.sin(a)*(r0+u*16)),z0+(z0<50?Math.sin(a)*(14+u*14):0),(1.5+2.6*rnd(i,3))*Math.sin(Math.PI*u)*1.2,-1,rnd(i,6))}}
 // --- screen
 if(between(t,15.4,19.6))board(x=>{const n=Math.floor(3e9*Math.pow(cl((t-16.2)/1.9),3));x.fillStyle='#fff';x.font='900 76px Mont';x.fillText('CPU SWITCHING',512,150);x.fillStyle='#ffd34d';x.font='900 118px Mont';x.fillText(n.toLocaleString('en-US'),512,350);x.fillStyle='#ff7a3c';x.font='900 84px Mont';x.fillText('TIMES / SEC',512,510)});
 else board(x=>{x.fillStyle='#cfe3ff';x.font='900 210px Mont';x.fillText(t>74.6?'1+1=2':'1+1=?',512,390)});
 pulsesAt(t,t<2||t>80?1:.5);
 // gates that know no arithmetic
 if(between(t,75.3,77.2))for(const k in G4){const G=G4[k],p=G.g.localToWorld(k==='NOT'?V(-4.6,4.4,6):V(0,9.6,6));eyes.push([p.x,p.y,p.z,3.1])}
 finish(c,t>77&&t<80.5||t>83?230:Math.abs(c.g[0])>60?170:120,false)}
function tagAt(t,a,b,...q){tag(...q,pop(t,a,b))}
function eq(list,y,t,size){x.save();x.direction='ltr';x.font=`900 ${size}px Mont`;x.textBaseline='middle';x.lineJoin='round';const w=list.map(l=>x.measureText(l[0]).width+size*.22),tot=w.reduce((a,b)=>a+b,0);let X=W/2-tot/2;list.forEach((l,i)=>{const q=(t-l[1])/.22;if(q>0){const k=back(cl(q));x.save();x.translate(X+w[i]/2,y);x.scale(k,k);x.textAlign='center';x.lineWidth=size*.2;x.strokeStyle='#17131f';x.strokeText(l[0],0,0);x.fillStyle=l[2]||'#fff';x.fillText(l[0],0,0);x.restore()}X+=w[i]});x.restore()}
function hud2(t,f){
 const G=(a,b,...q)=>tagAt(t,a,b,...q);
 if(t<1.6){const k=pop(t,.35,1.6);if(k>0){const[a,b]=proj(0,26,0);x.save();x.translate(a,b);x.rotate(.12*Math.sin(t*7));const q=.6+.55*Math.sin(k*1.9);x.scale(q,q);x.font='420px Bukra';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=54;x.strokeStyle='#241c30';x.strokeText('؟',0,0);x.fillStyle='#ffd53e';x.fillText('؟',0,0);x.restore()}}
 G(5.9,6.7,'مفتاح واحد',[-14,46,88],-60,-330);G(29.95,31.2,'بوابة',[0,29,10],230,-200);G(31.4,32.9,'كهربا',[0,46,2],250,-150);G(34.5,35.2,'ترانزستور',[-2,40,2],190,-190);
 G(36.6,37.4,'لمبة',[139,28,96],60,-150);G(37.55,38.3,'مفتاح',[115,48,98],-60,-190);G(40.75,41.9,'سكة أسهل',[-111,52,94],20,-230);
 G(57.45,58.4,'إزاي؟',[15,88,92],-190,120);G(58.75,59.8,'فيه حد داس؟',[17,52,92],-60,-330);G(61.2,62.4,'بس مش الاتنين',[-4,64,92],-40,-330);G(63.3,64.7,'الاتنين صح؟',[15,76,92],-190,-250);
 if(between(t,48.1,49.7))eq([['1',48.2,'#fff'],['+',48.8,'#ffd53e'],['1',49.1,'#fff']],330,t,250);
 if(between(t,73,77.2))eq([['1',73.05],['+',73.48,'#ffd53e'],['1',73.76],['=',74.2,'#ffd53e'],['2',74.62,'#6dff9c']],235,t,190);
 if(between(t,78.8,80.1))eq([['128',78.8],['+',79.0,'#ffd53e'],['64',79.1],['=',79.3,'#ffd53e'],['192',79.45,'#6dff9c']],330,t,130);
 for(const[X,Y,Z,q]of eyes){const[a,b]=proj(X,Y,Z),k=Math.abs(proj(X+q,Y,Z)[0]-a),k0=pop(t,75.35,77.2);x.save();x.translate(a,b);x.scale(k0,k0);const bl=(f+Math.round(X*9))%50<4?.15:1,lk=Math.sin(t*5+X)*k*.09;for(const s of[-1,1]){x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=k*.06;x.beginPath();x.ellipse(s*k*.42,0,k*.32,k*.36*bl,0,0,7);x.fill();x.stroke();x.fillStyle='#241c30';x.beginPath();x.arc(s*k*.42+lk,0,k*.15*bl,0,7);x.fill()}x.restore()}
 if(t>89.2){const k=back(cl((t-89.2)/.28));x.save();x.translate(W/2,430);x.scale(k,k);x.font='900 118px Mont';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#17131f';x.strokeText('Code With D',0,0);x.fillStyle='#ffd53e';x.fillText('Code With D',0,0);x.restore()}
}
const FL=[28.72,80.3];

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
window.DUR=90;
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
 if(T9<89.2){x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()}
};
window.ready=true;
