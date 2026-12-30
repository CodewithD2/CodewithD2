import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {NOISE} from './glsl.js';
export const U={power:{value:1},heat:{value:0},time:{value:0},aux:{value:new T.Vector4()}};
const gm=new T.DataTexture(new Uint8Array([30,30,30,45,150,215,255,255].flatMap(v=>[v,v,v,255])),8,1);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
let seed=7;export const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
export function M(color,o={}){
  const m=new T.MeshToonMaterial({color,gradientMap:gm,map:o.map||null,emissive:o.em||0,emissiveIntensity:o.ei||1,emissiveMap:o.emap||null,side:o.side||T.FrontSide});
  const s=(o.s||.35).toFixed(3),amt=(o.amt??1).toFixed(3);
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uPow:U.power,uHeat:U.heat,uTime:U.time,uAux:U.aux});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLP;varying vec3 vWP;varying float vVZ;')
    .replace('#include <project_vertex>',`#include <project_vertex>
      vLP=position;
      #ifdef USE_INSTANCING
      vLP=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+instanceMatrix[3].xyz*3.17;
      vWP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      #else
      vWP=(modelMatrix*vec4(position,1.)).xyz;
      #endif
      vVZ=-mvPosition.z;`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      layout(location=1) out highp vec4 gInfo;varying vec3 vLP;varying vec3 vWP;varying float vVZ;uniform float uPow,uHeat,uTime;uniform vec4 uAux;${NOISE}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      {float a=fbm(vLP*${s});float b=vn(vLP*vec3(${s}*9.,${s}*1.6,${s}*9.));float c=vn(vLP*${s}*7.);
       float k=1.+${amt}*(.20*(smoothstep(.47,.5,a)-.5)+.14*(smoothstep(.62,.66,b)*-1.)+.10*smoothstep(.74,.78,c));
       diffuseColor.rgb*=k;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.72,.95),${amt}*.45*smoothstep(.56,.6,a));}
      ${o.frag||''}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n${o.power?'totalEmissiveRadiance*=uPow;':''}${o.efrag||''}`)
    .replace('#include <dithering_fragment>',`#include <dithering_fragment>\ngInfo=vec4(normalize(normal)*.5+.5,vVZ);`);};
  m.customProgramCacheKey=()=>s+amt+(o.frag||'')+(o.efrag||'')+(o.power?1:0);
  return m;}
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData={c,x};return t};
export {cv};
export function build(scene){
  const G=new T.Group();scene.add(G);const out={G};
  const add=(g,m,x,y,z,ry=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const bx=(w,h,d,m,x,y,z,r=0,ry=0,p=G)=>add(r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,x,y+h/2,z,ry,p);
  const cy=(r,h,m,x,y,z,p=G,r2=r,n=28)=>add(new T.CylinderGeometry(r2,r,h,n),m,x,y+h/2,z,0,p);
  const inst=(g,m,L)=>{const o=new T.InstancedMesh(g,m,L.length),q=new T.Object3D();L.forEach((l,i)=>{q.position.set(l[0],l[1],l[2]);q.scale.set(l[3]??1,l[4]??1,l[5]??1);q.rotation.set(0,l[6]||0,0);q.updateMatrix();o.setMatrixAt(i,q.matrix)});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o);return o};
  const C={dark:M('#3b3a4c',{s:.25}),blk:M('#2d2b3a',{s:.3}),steel:M('#c9c6cc',{s:.18}),steel2:M('#8f90a3',{s:.2}),gold:M('#eeb33c',{s:.5}),org:M('#f0762a',{s:.14}),org2:M('#c9551f',{s:.2}),teal:M('#2b9c9a',{s:.14}),cream:M('#f6e6c0',{s:.12}),blue:M('#2f78c9',{s:.15}),red:M('#d63f2f',{s:.3}),yel:M('#f6c22f',{s:.3}),white:M('#fff6e2',{s:.3}),cop:M('#d9824a',{s:.3}),skin:M('#c88a5c',{amt:.2}),navy:M('#2a3a66',{s:.5})};out.C=C;
  // ---- board texture
  const BW=360,BD=440,bz=-20;const K=11;
  const tex=cv(BW*K,BD*K,(x,w,h)=>{x.fillStyle='#1f7a70';x.fillRect(0,0,w,h);const P=(X,Z)=>[(X+BW/2)*K,(Z-bz+BD/2)*K];
    for(let i=0;i<70;i++){x.fillStyle=R()<.5?'#1b6d66':'#268478';const a=R(40,300);x.fillRect(R(w)-a,R(h)-a,a*R(1,5),a*R(1,5))}
    x.lineCap='round';x.lineJoin='round';
    const tr=(X,Z,X2,Z2,col,lw)=>{const[a,b]=P(X,Z),[c,d]=P(X2,Z2);const dx=c-a,dy=d-b,m=Math.min(Math.abs(dx),Math.abs(dy));x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.moveTo(a,b);const sx=Math.sign(dx),sy=Math.sign(dy);if(Math.abs(dx)>Math.abs(dy))x.lineTo(c-sx*m,b);else x.lineTo(a,d-sy*m);x.lineTo(c,d);x.stroke()};
    for(let i=-26;i<=26;i++){const c=i%5?'#3fa593':'#e3ad45',l=i%5?5:8;tr(26,i,44,i*2.3,c,l);tr(-26,i,-36,i*1.7,c,l);tr(i,26,i*2.6+(i>0?8:-8),70,c,l);tr(i,-26,i*2.2,-52,c,l);tr(i*3,72,i*4.6,190,c,l)}
    for(let i=0;i<120;i++){const X=R(-170,170),Z=R(-230,190);tr(X,Z,X+R(-60,60),Z+R(-60,60),'#3a9c8c',R()<.2?9:5)}
    for(let i=0;i<900;i++){const[a,b]=P(R(-175,175),R(-235,195));x.fillStyle='#e8b850';x.beginPath();x.arc(a,b,7,0,7);x.fill();x.fillStyle='#124d49';x.beginPath();x.arc(a,b,3.4,0,7);x.fill()}
    // hazard square around the socket, silk-screen
    {const[a,b]=P(-33,-33),s=66*K;x.save();x.lineWidth=2.6*K;x.strokeStyle='#2b2a3a';x.strokeRect(a,b,s,s);x.setLineDash([2.6*K,2.6*K]);x.lineCap='butt';x.strokeStyle='#f6c22f';x.strokeRect(a,b,s,s);x.restore()}
    x.strokeStyle='#f3ead0';x.lineWidth=6;for(let i=0;i<60;i++){const X=R(-170,160),Z=R(-230,190);if(Math.abs(X+5)<50&&Z>16&&Z<66)continue;const[a,b]=P(X,Z);x.strokeRect(a,b,R(60,200),R(50,160))}
    x.fillStyle='#f3ead0';x.font='700 70px Mont';for(let i=0;i<70;i++){const X=R(-165,160),Z=R(-225,190);if(Math.abs(X+5)<50&&Z>24&&Z<66)continue;const[a,b]=P(X,Z);x.fillText(['C','R','U','L','Q'][i%5]+(100+i*7),a,b)}
    x.font='900 190px Mont';let[a,b]=P(-30,52);x.fillText('CODE WITH D',a,b)});
  const bm=M('#ffffff',{map:tex,s:.05,amt:.6});out.board=add(new T.BoxGeometry(BW,3,BD),[C.teal,C.teal,bm,C.teal,C.teal,C.teal],0,-1.5,bz);
  // desk
  const desk=add(new T.PlaneGeometry(9000,9000),M('#e6ad66',{s:.012,amt:1.1,frag:'float gr=vn(vec3(vLP.x*.02,vLP.y*.4,1.));diffuseColor.rgb*=1.-.14*smoothstep(.6,.64,gr);'}),0,-14,-1500);desk.rotation.x=-Math.PI/2;desk.castShadow=false;
  // mesas: far heatsink towers
  const mes=[M('#b9796a',{s:.02}),M('#a86f78',{s:.02}),M('#c98d6c',{s:.02})];
  for(let i=0;i<26;i++){const a=R(-1.05,1.05),d=R(620,1500),h=R(60,210)*(d/900),w=R(60,170)*(d/900),x=Math.sin(a)*d,z=-Math.cos(a)*d;const m=mes[i%3],g=new T.Group();g.position.set(x,-14,z);g.rotation.y=-a+R(-.4,.4);G.add(g);bx(w,h*.35,w*.5,m,0,0,0,0,0,g);const n=7;for(let k=0;k<n;k++)bx(w/n*.55,h*R(.8,1),w*.5,m,(k-(n-1)/2)*w/n,0,0,0,0,g)}
  // ---- socket + CPU
  bx(54,2.6,54,C.dark,0,0,0,1);bx(54,2,5,C.steel2,0,2.4,-24.5,.8);bx(54,2,5,C.steel2,0,2.4,24.5,.8);bx(5,2,46,C.steel2,-24.5,2.4,0,.8);bx(5,2,46,C.steel2,24.5,2.4,0,.8);
  for(const[a,b]of[[-24.5,-24.5],[24.5,-24.5],[-24.5,24.5],[24.5,24.5]]){cy(1.9,1.6,C.steel,a,4.2,b,G,1.9,6)}
  const lev=add(new T.CylinderGeometry(.6,.6,50,10),C.steel,30,3.4,0);lev.rotation.x=Math.PI/2;
  out.cpu=new T.Group();G.add(out.cpu);bx(43,1.6,43,M('#2f8f6b',{s:.3}),0,2.6,0,.4,0,out.cpu);{const L=[];for(let i=-9;i<=9;i++)for(const s of[-1,1]){L.push([i*2.1,4.5,s*20,1.2,.7,.8]);L.push([s*20,4.5,i*2.1,.8,.7,1.2])}out.cpu.add(inst(new T.BoxGeometry(1,1,1),C.gold,L))}
  const ihsT=cv(1024,1024,(x,w)=>{x.fillStyle='#fff';x.fillRect(0,0,w,w);x.fillStyle='#8d8b9a';x.textAlign='center';x.fillStyle='#3b3a4c';x.font='900 330px Mont';x.fillText('CPU',w/2,560);x.fillStyle='#8d8b9a';x.font='900 84px Mont';x.fillText('CODE WITH D',w/2,720);x.font='700 60px Mont';x.fillText('8 CORES',w/2,820);x.strokeStyle='#a9a6b4';x.lineWidth=9;x.strokeRect(70,70,w-140,w-140);x.beginPath();x.moveTo(110,914);x.lineTo(190,914);x.lineTo(110,834);x.fill()});
  const glow=`{float d=length(vWP.xz)/19.;float n=fbm(vec3(vWP.xz*.17,uTime*.8));float q=uHeat*(1.12-d*.62)+(n-.5)*.75*uHeat;
    vec3 c=vec3(.55,.05,.03);c=mix(c,vec3(1.25,.24,.02),smoothstep(.62,.64,q));c=mix(c,vec3(1.55,.62,.06),smoothstep(.80,.82,q));c=mix(c,vec3(2.1,1.45,.45),smoothstep(1.0,1.02,q));
    float a=smoothstep(.44,.46,q);float ink=1.-dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb*=1.-a;totalEmissiveRadiance+=c*a*(1.-.35*step(.45,ink));}`;
  const ihs=M('#d9d5d6',{s:.12,efrag:glow}),ihsTop=M('#d9d5d6',{s:.12,map:ihsT,efrag:glow});
  bx(37,1.3,37,ihs,0,4.1,0,.5,0,out.cpu);bx(33,2,33,ihs,0,5,0,.7,0,out.cpu);const tp=add(new T.PlaneGeometry(31.6,31.6),ihsTop,0,7.03,0,0,out.cpu);tp.rotation.x=-Math.PI/2;tp.castShadow=false;
  // ---- VRM: chokes, mosfets, caps, heatsinks
  const chT=cv(256,256,(x,w)=>{x.fillStyle='#fff';x.fillRect(0,0,w,w);x.fillStyle='#55525f';x.font='900 92px Mont';x.textAlign='center';x.fillText('R22',128,160)});
  const chM=M('#9a97a4',{map:chT,s:.3});const capPos=[];out.capPos=capPos;
  const cap=(x,z,r,h,c)=>{const g=new T.Group();g.position.set(x,0,z);G.add(g);cy(r*1.12,.8,C.blk,0,0,0,g);cy(r,h,C.steel,0,.8,0,g);const t=add(new T.CylinderGeometry(r*1.005,r*1.005,h*.26,28,1,false,0,2.4),c,0,.8+h*.88,0,0,g);cy(r*.86,.25,C.steel2,0,h+.8,0,g);const sl=bx(r*1.4,.12,.25,C.blk,0,h+1.05,0,0,0,g);bx(.25,.12,r*1.4,C.blk,0,h+1.05,0,0,0,g);capPos.push([x,h+1,z])};
  for(let i=0;i<8;i++){const z=-44+i*12.5;bx(9,7,9,chM,-51,0,z,1);bx(5,1.2,6,C.blk,-60.5,0,z);cap(-39.5,z,3.3,10,[C.org,C.blue,C.teal][i%3])}
  for(let i=0;i<6;i++){const x=-30+i*12.5;bx(9,7,9,chM,x,0,-53,1);cap(x,-42,3.3,10,[C.org,C.blue][i%2])}
  const hs=(w,h,d,x,z,ry=0)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;G.add(g);bx(w,h*.3,d,C.org2,0,0,0,.6,0,g);const n=Math.round(d/5);for(let k=0;k<n;k++)bx(w*.96,h*R(.92,1),2.6,C.org,0,h*.2,(k-(n-1)/2)*d/n,.5,0,g);bx(w*.5,2.2,d*.9,C.cream,0,h*1.12,0,.4,0,g)};
  hs(17,20,104,-74,0);hs(15,17,84,0,-66,Math.PI/2);
  // ---- RAM
  const strip=M('#7dffb0',{em:'#1fcf6a',ei:.42,power:1,amt:0});
  out.ram=new T.Group();G.add(out.ram);[45,56,67,78].forEach((x,i)=>{bx(7,5,134,i%2?C.dark:C.steel2,x,0,0,.6,0,out.ram);bx(3.4,27,126,i%2?C.cream:C.teal,x,4,0,.5,0,out.ram);for(let k=0;k<9;k++)bx(4.4,14,8,i%2?C.org:C.navy,x,10,-54+k*13.5,.4,0,out.ram);bx(4,1.1,126,strip,x,31,0,.4,0,out.ram);bx(8,9,5,C.white,x,0,69,.6,0,out.ram);bx(8,9,5,C.white,x,0,-69,.6,0,out.ram)});
  // ---- lower board
  bx(84,3,24,C.dark,-18,0,84,.5);bx(80,1.2,21,C.blue,-18,3,84,.3);for(let k=0;k<4;k++)bx(13,2,16,C.blk,-48+k*18,4.2,84,.3);
  [112,140,168].forEach((z,i)=>{bx(100,9,7,i?C.dark:C.cream,-40,0,z,.7);bx(94,1,2,C.gold,-40,9,z)});
  bx(46,7,46,C.dark,48,0,120,1.5);bx(38,2,38,C.org,48,7,120,1);
  // ---- back city: IO boxes, chips
  for(let i=0;i<7;i++){const x=-140+i*21,h=R(18,38);bx(17,h,20,i%2?C.steel:C.cream,x,0,-130,.8);for(let k=0;k<Math.floor(h/9);k++){bx(11,4,1,C.blk,x,3+k*8.5,-119.8);bx(8,1.1,1.2,[C.blue,C.org,C.teal][(i+k)%3],x,4.4+k*8.5,-119.7)}}
  const winM=M('#ffe28a',{em:'#ffb93b',ei:.55,power:1,amt:0});
  const chip=(x,z,w,d,h)=>{bx(w,h,d,C.blk,x,.6,z,.5);const L=[];for(let k=0;k<w/2.2;k++)for(const s of[-1,1])L.push([x-w/2+1.2+k*2.2,.7,z+s*(d/2+.8),.9,1.2,1.8]);inst(new T.BoxGeometry(1,1,1),C.steel,L);cy(.7,.1,C.cream,x-w/2+2,h+.6,z-d/2+2)};
  for(let i=0;i<30;i++){const x=R(-165,165),z=R(-225,-90);if(z>-150&&x<10)continue;chip(x,z,R(10,26),R(9,20),R(2.5,14))}
  for(let i=0;i<46;i++){const x=R(-165,170),z=R(-230,-88);if(z>-150&&x<10)continue;cap(x,z,R(2.6,6),R(8,24),[C.org,C.blue,C.teal,C.red][i%4])}
  for(let i=0;i<9;i++)chip(R(100,165),-60+i*28,R(12,24),R(9,16),R(2.5,7));
  for(let i=0;i<14;i++)cap(R(95,170),R(-80,190),R(2.6,5),R(8,17),[C.org,C.blue,C.teal][i%3]);
  for(let i=0;i<9;i++)cap(R(-165,-95),R(-60,190),R(2.6,6),R(8,20),[C.org,C.red,C.teal][i%3]);
  for(let i=0;i<7;i++)chip(R(-160,-105),-50+i*36,R(12,24),R(9,18),R(3,8));
  {const A=[],B=[];for(let i=0;i<620;i++){const x=R(-172,172),z=R(-60,196);if(Math.abs(x)<36&&Math.abs(z)<36)continue;if(x>40&&x<84&&Math.abs(z)<74)continue;const r=R()<.5?0:Math.PI/2;A.push([x,.55,z,2.3,1.1,1.2,r]);B.push([x,.5,z,3.2,.9,1.1,r])}inst(new T.BoxGeometry(1,1,1),M('#6b4a3a',{amt:.3}),A);inst(new T.BoxGeometry(1,1,1),C.steel,B)}
  // LEDs
  {const L=[];for(let i=0;i<10;i++)for(const s of[-1,1]){L.push([s*35.5,2,-31+i*7]);if(s>0)L.push([-31+i*7,2,s*35.5])}for(let i=0;i<60;i++)L.push([R(-170,170),2.4,R(-220,60)<-85?R(-220,-88):R(100,190)]);
   inst(new T.CylinderGeometry(.35,.5,3,8),C.dark,L.map(l=>[l[0],1.2,l[2]]));out.led=inst(new T.SphereGeometry(.55,12,9),M('#6dff9c',{em:'#2bff78',ei:1.25,power:1,amt:0}),L.map(l=>[l[0],2.9,l[2]]))}
  // billboard
  const scr=cv(1024,640,()=>{});out.scr=scr;{const g=new T.Group();g.position.set(-46,0,-47);g.rotation.y=.42;G.add(g);out.bill=g;for(const s of[-1,1])bx(2.4,52,2.4,C.steel2,s*17,0,-1.5,.3,0,g);for(let k=0;k<5;k++)bx(34,1,1,C.steel2,0,6+k*7,-1.5,0,0,g);bx(52,34,3,C.dark,0,44,0,1,0,g);const m=M('#000000',{em:'#ffffff',emap:scr,ei:1.15,power:1,amt:0});add(new T.PlaneGeometry(47,29.4),m,0,61,1.7,0,g).castShadow=false;for(const s of[-1,0,1]){bx(3,1.2,5,C.org,s*18,78,2.5,.3,0,g)}}
  // gauge
  {const g=new T.Group();g.position.set(33,0,36);g.rotation.y=-.12;G.add(g);out.gauge=g;const ft=cv(512,512,(x)=>{x.translate(256,256);x.fillStyle='#fbf0cf';x.beginPath();x.arc(0,0,250,0,7);x.fill();const seg=(a,b,c)=>{x.strokeStyle=c;x.lineWidth=54;x.beginPath();x.arc(0,0,196,a,b);x.stroke()};const s=Math.PI*.8,e=Math.PI*2.2,q=(e-s)/4;['#3f8fe0','#4cb56a','#f2a52b','#dd3b2a'].forEach((c,i)=>seg(s+q*i,s+q*(i+1),c));x.strokeStyle='#2b2438';x.lineWidth=7;for(let i=0;i<=20;i++){const a=s+(e-s)*i/20;x.beginPath();x.moveTo(Math.cos(a)*225,Math.sin(a)*225);x.lineTo(Math.cos(a)*(i%5?198:172),Math.sin(a)*(i%5?198:172));x.stroke()}x.fillStyle='#2b2438';x.font='900 84px Mont';x.textAlign='center';x.fillText('°C',0,170)});
   bx(13,2,8,C.dark,0,0,0,.5,0,g);bx(5,6,3,C.steel2,0,1.5,0,.4,0,g);const f=new T.Group();f.position.set(0,14.5,0);g.add(f);const r=add(new T.CylinderGeometry(9,9,2.4,48),C.dark,0,0,0,0,f);r.rotation.x=Math.PI/2;const p=add(new T.CircleGeometry(8.1,48),M('#ffffff',{map:ft,s:.2,amt:.25}),0,0,1.25,0,f);p.castShadow=false;const n=new T.Group();n.position.z=1.6;f.add(n);bx(.9,7,.4,C.red,0,-.8,0,0,0,n);const hb=add(new T.CylinderGeometry(1.1,1.1,.7,20),C.steel,0,0,.2,0,n);hb.rotation.x=Math.PI/2;out.needle=n}
  // people
  out.men=[];const man=(x,z,ry,v,h)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;G.add(g);const s=1.45;g.scale.setScalar(s);const legs=[-.32,.32].map(k=>{const l=new T.Group();l.position.set(k,1.15,0);g.add(l);bx(.42,1.15,.45,C.navy,0,-1.15,0,.1,0,l);bx(.46,.25,.7,C.blk,0,-1.2,.1,.05,0,l);return l});bx(1.25,1.35,.75,v,0,1.1,0,.25,0,g);bx(.18,1.2,.8,C.white,-.32,1.15,0,0,0,g);bx(.18,1.2,.8,C.white,.32,1.15,0,0,0,g);const arms=[-.78,.78].map(k=>{const a=new T.Group();a.position.set(k,2.3,0);g.add(a);bx(.34,1.15,.36,v,0,-1.1,0,.12,0,a);add(new T.SphereGeometry(.22,10,8),C.skin,0,-1.2,0,0,a);return a});add(new T.SphereGeometry(.52,16,12),C.skin,0,2.95,0,0,g);add(new T.SphereGeometry(.62,16,10,0,7,0,1.6),h,0,3.05,0,0,g);cy(.78,.1,h,0,3.02,.08,g);out.men.push({g,arms,legs,x,z,ry});};
  man(24,40,.3,C.org,C.yel);man(19.5,43,.1,C.teal,C.white);man(42,42,-.4,C.red,C.yel);man(12,41,.35,C.org,C.yel);man(-22,42,.7,C.teal,C.white);man(-30,38,1,C.org,C.yel);man(38,50,-.3,C.teal,C.yel);man(4,47,0,C.red,C.white);man(-8,44,.2,C.org,C.white);
  // trucks
  out.trucks=[];const truck=(x,z,ry,c)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;G.add(g);bx(4,4.6,8,c,0,1,-1.4,.4,0,g);bx(3.8,3.4,3,C.white,0,1,4.4,.5,0,g);bx(3.4,1.2,.4,C.navy,0,2.8,5.8,0,0,g);for(const a of[-1.8,1.8])for(const b of[-3.6,3.6]){const w=cy(.95,.8,C.blk,0,0,0,g);w.rotation.z=Math.PI/2;w.position.set(a,.95,b)}out.trucks.push(g)};
  truck(-16,60,1.4,C.blue);truck(14,61,-1.7,C.red);truck(31.5,58,.1,C.org);truck(-33,58,.6,C.teal);truck(96,40,0,C.blue);truck(-92,-20,.05,C.red);truck(97,-30,Math.PI,C.yel);
  // everything east of the memory can step aside for the road
  out.east=new T.Group();G.add(out.east);{const q=new T.Matrix4();for(const o of[...G.children]){let X=o.position.x;if(o.isInstancedMesh){if(o.count>60)continue;o.getMatrixAt(0,q);X=q.elements[12]}if(X>86&&X<200&&o!==out.board&&!out.trucks.includes(o))out.east.add(o)}}
  return out;}
