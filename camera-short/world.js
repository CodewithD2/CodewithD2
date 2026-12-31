// ================= A ROOF IN CAIRO =================
const C={dark:M('#3b3a4c',{s:.25}),blk:M('#2d2b3a',{s:.3}),steel:M('#c9c6cc',{s:.18}),steel2:M('#8f90a3',{s:.2}),gold:M('#eeb33c',{s:.5}),org:M('#f0762a',{s:.14}),org2:M('#c9551f',{s:.2}),teal:M('#2b9c9a',{s:.14}),cream:M('#f6e6c0',{s:.12}),blue:M('#2f78c9',{s:.15}),red:M('#c8362c',{s:.3}),yel:M('#f6c22f',{s:.3}),white:M('#fff6e2',{s:.3}),green:M('#3f8f5a',{s:.3}),navy:M('#2a3a66',{s:.5}),wood:M('#a8653a',{s:.12,amt:1.2}),wood2:M('#7a4329',{s:.14,amt:1.2}),skin:M('#d99a68',{s:.12,amt:.25}),wall:M('#d9a877',{s:.05,amt:.9}),wall2:M('#c08a62',{s:.05,amt:.9})};
const RF={x:0,z:-2,w:164,d:152};
const tileT=cv(2048,1900,(x,w,h)=>{const n=16,m=15,a=w/n,b=h/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){x.fillStyle=(i+j)%2?'#c9775a':'#e8cfa2';x.fillRect(i*a,j*b,a,b);x.fillStyle=(i+j)%2?'#e8cfa2':'#c9775a';x.beginPath();x.moveTo((i+.5)*a,(j+.24)*b);x.lineTo((i+.76)*a,(j+.5)*b);x.lineTo((i+.5)*a,(j+.76)*b);x.lineTo((i+.24)*a,(j+.5)*b);x.fill();x.fillStyle='#4d8a86';x.beginPath();x.arc((i+.5)*a,(j+.5)*b,a*.09,0,7);x.fill();x.strokeStyle='#8d5a48';x.lineWidth=5;x.strokeRect(i*a,j*b,a,b)}});
const flM=M('#ffffff',{map:tileT,s:.05,amt:.8});
{const o=me(new T.BoxGeometry(RF.w,6,RF.d),[C.wall2,C.wall2,flM,C.wall2,C.wall2,C.wall2],X2,RF.x,-3,RF.z);rb(RF.w-6,180,RF.d-6,0,C.wall,X2,RF.x,-96,RF.z);
 // parapet, open where the track leaves
 const y=4.2,h=8.4,B=-78,F=74;rb(164,h,4,.6,C.wall,X2,0,y,B);rb(164,1.6,5.4,.5,C.cream,X2,0,y+h/2,B);
 for(const q of[-1,1]){rb(4,h,RF.d,.6,C.wall,X2,q*82,y,RF.z);rb(5.4,1.6,RF.d,.5,C.cream,X2,q*82,y+h/2,RF.z)}
 rb(20,h*.6,4,.6,C.wall,X2,-72,y-1.6,F);rb(20,h*.6,4,.6,C.wall,X2,72,y-1.6,F)}
const winT=cv(512,1024,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<9;j++){const X=i*128+36,Y=j*112+26;x.fillStyle='#8a6a5c';x.fillRect(X-5,Y-6,66,80);x.fillStyle=(i*7+j*5)%6==0?'#ffd98a':'#54606e';x.beginPath();x.roundRect(X,Y,56,68,[28,28,0,0]);x.fill();x.fillStyle='#4d7a72';if((i+j)%3){x.fillRect(X,Y+14,18,54);x.fillRect(X+38,Y+14,18,54)}}});
{const L=[],T2=[],cols=['#e2b183','#d79a72','#ecc79a','#c98d6c','#d9b48c','#cfa27e'];let i=0;
 const addB=(x,z,w,d,top,ry)=>{L.push([x,z,w,d,top,ry]);if(rnd(i,5)<.6)T2.push([x+(rnd(i,6)-.5)*w*.4,z+(rnd(i,7)-.5)*d*.4,w*.3,d*.3,top+9+6*rnd(i,8),ry,top]);i++};
 for(let ring=0;ring<7;ring++){const D=190+ring*ring*24+ring*70,n=20+ring*7;for(let k=0;k<n;k++){const a=k/n*6.283+rnd(k,ring+20)*.12,w=44+rnd(k,ring+40)*46+ring*5,d=44+rnd(k,ring+50)*40+ring*5,x=Math.sin(a)*D,z=-Math.cos(a)*D;const street=Math.abs(x-16)<100+w/2&&z<-50&&z>-345;const front=z>40;let top=-70+rnd(k,ring+60)*62+ring*ring*2.6+(rnd(k,ring+70)<.12?26+ring*6:0);if(street)top=-128+rnd(k,ring+61)*34;if(front)top=Math.min(top,-40);addB(x,z,w,d,top,(rnd(k,ring+80)-.5)*.3)}}
 const g=new T.BoxGeometry(1,1,1);const mk=(S,m,f)=>{const o=new T.InstancedMesh(g,m,S.length),c=new T.Color();S.forEach((b,j)=>{f(b);dm.updateMatrix();o.setMatrixAt(j,dm.matrix);o.setColorAt(j,c.set(cols[Math.floor(rnd(j,9)*6)]))});o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;X2.add(o)};
 mk(L,M('#ffffff',{map:winT,s:.03,amt:.8}),b=>{const h=b[4]+190;dm.position.set(b[0],b[4]-h/2,b[1]);dm.scale.set(b[2],h,b[3]);dm.rotation.set(0,b[5],0)});
 mk(T2,M('#ffffff',{s:.05,amt:.8}),b=>{const h=b[4]-b[6];dm.position.set(b[0],b[4]-h/2,b[1]);dm.scale.set(b[2],h,b[3]);dm.rotation.set(0,b[5],0)});
 const st=me(new T.PlaneGeometry(6000,6000),M('#c99a6e',{s:.02}),X2,0,-186,0);st.rotation.x=-Math.PI/2;st.castShadow=false;
 const min=(x,z,s)=>{const q=grp();q.position.set(x,-120,z);q.scale.setScalar(s);const a=C.cream,b=C.wall2;rb(26,110,26,1,a,q,0,55,0);cyl(17,13,6,b,q,0,113,0,8);cyl(10,11,54,a,q,0,143,0,8);cyl(14.5,10,6,b,q,0,172,0,8);cyl(6,7,34,a,q,0,192,0,12);cyl(9,6,4,b,q,0,210,0,12);const d=me(new T.SphereGeometry(7,20,14),a,q,0,219,0);d.scale.set(1,1.35,1);cyl(.6,.6,10,C.gold,q,0,232,0,6);const cr=me(new T.TorusGeometry(2.6,.7,6,18,4.6),C.gold,q,0,239,0);cr.rotation.z=2.4;q.traverse(o=>{o.castShadow=false})};
 min(-150,-420,1.0);min(-80,-560,1.15);min(190,-470,1.1);min(-330,-330,1);min(320,-240,.95);min(300,-640,1.3);
 for(const[x,z,s]of[[-118,-500,1],[250,-520,1.2],[-300,-420,1]]){const q=grp();q.position.set(x,-20,z);q.scale.setScalar(s);rb(80,60,80,1,C.wall,q,0,-10,0);cyl(28,30,16,C.cream,q,0,28,0,24);const d=me(new T.SphereGeometry(28,28,16,0,7,0,1.6),M('#7fb0a2',{s:.06}),q,0,36,0);d.scale.y=1.12;cyl(.8,.8,12,C.gold,q,0,72,0,6)}}
// things on the roof
{const q=grp();q.position.set(-62,0,-30);for(const a of[-1,1])for(const b of[-1,1])rb(2,14,2,.3,C.steel2,q,a*8,7,b*8);cyl(12,12,20,C.blue,q,0,24,0,28);cyl(3,12.4,4,C.steel,q,0,36,0,28);
 for(const[x,z]of[[-76,40],[-76,20],[76,30],[76,-6],[-76,-60],[44,-70]]){const p=grp();p.position.set(x,0,z);lathe([[0,0],[3,0],[4,6],[4.6,6.4],[4.4,7.4],[3.6,7.2],[0,6.8]],C.org2,p,0,0,0);for(let i=0;i<7;i++){const a=i*.9,l=me(new T.SphereGeometry(2.6,10,8),C.green,p,Math.sin(a)*2.6,10+(i%3)*2.2,Math.cos(a)*2.6);l.scale.set(.8,1.3,.8)}}}
const cloth=[];{for(const x of[-74,-2])cyl(.7,.7,30,C.wood2,X2,x,15,-70,8);const l=cyl(.18,.18,72,C.blk,X2,-38,29,-70,6);l.rotation.z=Math.PI/2;[C.white,C.red,C.teal,C.yel,C.white,C.blue].forEach((m,i)=>{const g=grp();g.position.set(-66+i*11.4,29,-70);rb(8.4,i%2?11:14,.5,.2,m,g,0,i%2?-5.5:-7,0);cloth.push(g)})}

// ================= THE MAN =================
const limbG=new T.CylinderGeometry(1,1,1,16),UP=V(0,1,0);
const limb=(o,A,B,r)=>{const d=B.clone().sub(A),l=d.length();o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());o.scale.set(r,l,r)};
const lidM=M('#c98555',{s:.12,amt:.2}),eyeW=M('#fffaf0',{amt:0,em:'#fff6e8',ei:.25}),ink=M('#241c30',{amt:0}),hairM=M('#3a2c30',{s:.6}),lensM=M('#eec04a',{s:.5,em:'#7a4a00',ei:.25});
function man(p,o={}){const g=grp(p),vest=o.vest||C.teal,b=grp(g);
 const legs=[-1,1].map(q=>{const L=grp(g);L.position.set(q*2.7,12.6,0);cyl(2.2,1.8,11.4,C.navy,L,0,-5.8,0,18);const f=me(new T.SphereGeometry(2.3,18,12),C.wood2,L,0,-11.5,1.2);f.scale.set(.9,.55,1.55);return L});cyl(5.3,4.4,3,C.navy,g,0,12.4,0,24).scale.z=.82;
 lathe([[0,0],[5.2,.2],[6.3,3],[6.5,7],[6.1,11],[4.6,14],[2.6,15.4],[0,15.6]],vest,b,0,11.5,0,1,.82);
 {const s=rb(4.6,10.5,1,.4,C.white,b,0,21.6,4.55);s.rotation.x=-.2;const tie=rb(1.7,7.4,.7,.3,C.red,b,0,21.2,5.3);tie.rotation.x=-.2;const kn=rb(2.4,1.7,1.2,.4,C.red,b,0,25.2,4.35)}
 cyl(2.9,3.3,1.8,C.white,b,0,27,.2,20);cyl(2.1,2.3,3,C.skin,b,0,28,.2,16);
 const h=grp(b);h.position.set(0,29,.2);const hd=me(new T.SphereGeometry(5,32,24),C.skin,h,0,4.6,0);hd.scale.set(1,1.1,.98);
 for(const q of[-1,1]){const e=me(new T.SphereGeometry(1.35,14,12),C.skin,h,q*4.95,4.4,-.2);e.scale.set(.55,1,.8)}
 const no=me(new T.SphereGeometry(1.35,16,14),M('#cf8558',{s:.2,amt:.2}),h,0,4.0,5.15);no.scale.set(1,1.1,1);
 // eyes, glasses, brows, moustache
 const ey=[-1,1].map(q=>{const e=grp(h);e.position.set(q*1.95,5.75,4.15);const w=me(new T.SphereGeometry(1.42,20,16),eyeW,e);w.scale.set(1,1.08,.5);w.castShadow=false;const pu=me(new T.SphereGeometry(.6,14,12),ink,e,0,0,.62);pu.scale.z=.35;const lid=me(new T.SphereGeometry(1.52,20,12,0,7,0,1.57),lidM,e);lid.scale.set(1,1.08,.6);lid.castShadow=false;const cr=me(new T.TorusGeometry(1.05,.2,6,16,3.14),ink,e,0,.25,.8);cr.rotation.z=Math.PI;cr.visible=false;const r=me(new T.TorusGeometry(1.72,.2,8,30),lensM,h,q*1.95,5.75,5.0);r.castShadow=false;const br=me(new T.CapsuleGeometry(.36,1.9,4,10),hairM,h,q*2.0,8.0,4.35);br.rotation.z=Math.PI/2;return{e,w,pu,lid,cr,br,q}});
 rb(.7,.3,.3,.1,lensM,h,0,5.9,5.2);
 for(const q of[-1,1]){const m=me(new T.TorusGeometry(1.7,.62,10,16,2.1),hairM,h,q*1.55,1.35,4.75);m.rotation.set(0,q*.28,q>0?.55:.5);m.scale.set(1,.8,.8)}
 const mo=me(new T.SphereGeometry(1,16,12),M('#7a2430',{amt:0}),h,0,.55,4.35);mo.scale.set(1.1,.3,.5);
 const fz=grp(h);fz.position.set(0,7.9,-.3);fz.rotation.x=-.08;const fzM=o.fez||C.red;cyl(3.5,4.55,5.6,fzM,fz,0,2.8,0,32);cyl(.35,.35,.6,C.blk,fz,0,5.8,0,8);const ts=grp(fz);ts.position.set(0,5.9,0);{const a=cyl(.16,.16,3.6,C.blk,ts,1.8,0,0,6);a.rotation.z=Math.PI/2;cyl(.34,.5,3,C.blk,ts,3.6,-1.4,0,8)}
 const arms=[1,-1].map(q=>{const u=me(limbG,C.white,b),f=me(limbG,C.white,b),el=me(new T.SphereGeometry(1.75,16,12),C.white,b),sh=me(new T.SphereGeometry(2.15,16,12),C.white,b),ga=me(new T.CylinderGeometry(1.95,1.95,.8,16),C.blk,b),cu=me(new T.CylinderGeometry(1.75,1.75,1.3,16),C.cream,b);const hn=grp(b);const pm=me(new T.SphereGeometry(1.75,16,12),C.skin,hn,0,0,1.5);pm.scale.set(1,.72,1.15);const fg=[];[-1.05,-.35,.35,1.05].forEach((k,i)=>{const F=me(new T.CapsuleGeometry(.42,i===(q>0?0:3)?2.0:1.0,4,10),C.skin,hn,k,-.2,i===(q>0?0:3)?4.1:3.4);F.rotation.x=Math.PI/2+.12;fg.push(F)});const th=me(new T.CapsuleGeometry(.44,1.2,4,10),C.skin,hn,-q*1.6,.2,2.3);th.rotation.set(Math.PI/2,0,q*.5);return{q,u,f,el,sh,ga,cu,hn,fg}});
 const m={legs,g,b,h,fz,ts,ey,mo,arms,
  arm(i,tip,pole=V(arms[i].q*.8,-.8,-.25)){const A=arms[i],S=V(A.q*5.6,24.3,.6),a=9.6,c=9.4,L9=4.9;let d=tip.clone().sub(S);const dir=d.clone().normalize();const hd9=dir.clone().add(V(0,-.12,.18)).normalize();const w=tip.clone().addScaledVector(hd9,-L9);d=w.clone().sub(S);let l=d.length();if(l>a+c-.2){d.multiplyScalar((a+c-.2)/l);w.copy(S).add(d);l=a+c-.2}const n=d.clone().normalize(),x9=(a*a-c*c+l*l)/(2*l),h9=Math.sqrt(Math.max(0,a*a-x9*x9)),po=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),E=S.clone().addScaledVector(n,x9).addScaledVector(po,h9);
   A.sh.position.copy(S);A.el.position.copy(E);limb(A.u,S,E,2.0);limb(A.f,E,w,1.55);limb(A.ga,S.clone().lerp(E,.52),S.clone().lerp(E,.6),1);const fd=w.clone().sub(E).normalize();A.cu.position.copy(w).addScaledVector(fd,-.4);A.cu.quaternion.setFromUnitVectors(UP,fd);A.hn.position.copy(w);A.hn.quaternion.setFromUnitVectors(V(0,0,1),hd9)},
  face(e,yaw=0,pit=0,px=0,py=0,bro=0,mth=0){h.rotation.set(pit,yaw,0);for(const E of ey){const cl9=e==='shut';E.w.visible=E.pu.visible=!cl9;E.cr.visible=cl9;const k=e==='wide'?1.18:1;E.w.scale.set(k,1.08*k,.5);E.pu.position.set(px,py,.62);E.lid.visible=true;E.lid.rotation.x=cl9?1.5:e==='wide'?-1.2:e==='tired'?.1:-.55;E.br.position.y=8.0+bro*.9;E.br.rotation.z=Math.PI/2+E.q*(bro<0?-.35*bro*-1:-.18*bro)}mo.scale.set(1.1,.25+mth*.9,.5);mo.position.y=.55-mth*.5}};
 return m}
skinM.emissiveIntensity=0;const HN=grp();{const g=grp(HN);const handG={};for(const k in HAND){const h=HAND[k],G=new T.BufferGeometry(),p=Float32Array.from(b64(h.p,Int16Array),v=>v/500);G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(b64(h.n,Int8Array),3,true));G.setAttribute('color',new T.BufferAttribute(b64(h.c,Uint8Array),3,true));G.setIndex(new T.BufferAttribute(b64(h.i,h.w?Uint32Array:Uint16Array),1));me(G,k==='skin'?skinM:nailM,g)}
 lathe([[6.1,0],[6.9,-.25],[7.35,.2],[7.45,3],[7.35,5.6],[7.0,6.2],[6.2,6.1]],C.white,g,7.3,48.6,-1.8,1.08,.9);lathe([[7.2,0],[8.0,-.2],[8.5,.5],[8.55,2.2],[8.2,2.8],[8.5,3.6],[8.9,9],[8.6,12],[9.2,17],[9.0,21],[9.8,30],[10.6,70]],C.teal,g,7.3,53.4,-1.8,1.06,.92)}
// ================= THE IMAGE: what really comes through the hole =================
const HY=24,IZ=26,IH=[17,20],MZ=-34;
const capC=new T.PerspectiveCamera(2*Math.atan(IH[1]/IZ)*180/Math.PI,IH[0]/IH[1],.5,6000);capC.position.set(0,HY,-1);capC.lookAt(0,HY,-10);
const CW=680,CH9=800,capR=new T.WebGLRenderTarget(CW,CH9,{count:2,samples:4,type:T.HalfFloatType});capR.textures[1].type=T.FloatType;capR.textures[1].minFilter=capR.textures[1].magFilter=T.NearestFilter;
const mkI=()=>{const t=new T.WebGLRenderTarget(CW,CH9,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true});t.texture.minFilter=T.LinearMipmapLinearFilter;return t};
const HIDE=[];// not in front of the hole when the picture is taken
let inkP=null,avgP=null;
function capture(t){if(!inkP){inkP=mat(`uniform sampler2D a,g;void main(){vec2 px=1./vec2(${CW}.,${CH9}.);vec3 c=texture(a,u).rgb;vec4 q=texture(g,u);float w=1.;vec4 l=texture(g,u-vec2(w,0.)*px),r=texture(g,u+vec2(w,0.)*px),d=texture(g,u-vec2(0.,w)*px),t=texture(g,u+vec2(0.,w)*px);float zz=(abs(l.a+r.a-2.*q.a)+abs(d.a+t.a-2.*q.a))/q.a;float dn=max(length(l.xyz-r.xyz),length(d.xyz-t.xyz));float mn=min(q.a,min(min(l.a,r.a),min(d.a,t.a)));float e=max(smoothstep(.03,.08,zz),smoothstep(.3,.5,dn)*smoothstep(300.,100.,mn));if(mn>2900.)e=0.;float fg=(1.-exp(-max(q.a-130.,0.)/650.))*step(q.a,2900.);c=mix(c,c*.12,e*.9);c=mix(c,pow(vec3(.98,.80,.60),vec3(2.2)),fg*.7);o=vec4(c,1.);}`,{a:{value:capR.textures[0]},g:{value:capR.textures[1]}})}
 const v=HIDE.map(h=>h.visible);HIDE.forEach(h=>h.visible=false);scene.updateMatrixWorld();r.setRenderTarget(capR);r.clear();r.render(scene,capC);pass(inkP,t);HIDE.forEach((h,i)=>h.visible=v[i])}
const SN={};let capLight=()=>{};function snap(k,pose){if(!SN[k]){SN[k]=mkI();capLight(1);pose();capture(SN[k])}return SN[k].texture}
const LV9=mkI();function live(pose){capLight(0);pose();capture(LV9);return LV9.texture}
function smear(k,P){if(SN[k])return SN[k].texture;const T5=P.map((p,i)=>snap(k+i,p));avgP||(avgP=mat(`uniform sampler2D a0,a1,a2,a3,a4,a5,a6;void main(){o=vec4((texture(a0,u)+texture(a1,u)+texture(a2,u)+texture(a3,u)+texture(a4,u)+texture(a5,u)+texture(a6,u)).rgb/7.,1.);}`,Object.fromEntries([...Array(7)].map((_,i)=>['a'+i,{value:null}]))));T5.forEach((t,i)=>avgP.uniforms['a'+i].value=t);SN[k]=mkI();pass(avgP,SN[k]);return SN[k].texture}
const dgT=cv(640,96,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='900 84px Mont';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<10;i++)x.fillText(String(i),i*64+32,h/2+5)});
const GRID=[17,20];
const DEF={uAng:0,uBlur:0,uGain:1,uGray:0,uDev:1,uGrid:0,uNum:0,uBay:0,uSel:0,uDem:0,uRow:-1,uNoise:0,uSeed:0,uFan:0,uFA:0,uFT:0,uWipe:0,uFine:0,uOff:0,uHot:0};
function pic(w,h,p,ih=IH){const un={tI:{value:null},tD:{value:dgT},uP:{value:new T.Vector2(w/2,h/2)},uI:{value:new T.Vector2(...ih)}};for(const k in DEF)un[k]={value:DEF[k]};
 const m=new T.ShaderMaterial({...G3,side:T.DoubleSide,uniforms:un,vertexShader:`out vec2 p;out float vz;out vec3 nn;void main(){p=position.xy;nn=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vz=-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`precision highp float;in vec2 p;in float vz;in vec3 nn;layout(location=0) out vec4 c;layout(location=1) out vec4 g;uniform sampler2D tI,tD;uniform vec2 uP,uI;uniform float ${Object.keys(DEF).join(',')};${NOISE}
 vec2 UV(vec2 s){float a=cos(uAng),b=sin(uAng);s=mat2(a,b,-b,a)*s;return .5-s/(2.*uI);}
 vec3 smp(vec2 s,float lod){vec2 q=UV(s);if(uBlur<.002)return textureLod(tI,q,lod).rgb;vec3 a=vec3(0.);for(int i=0;i<56;i++){float f=(float(i)+.5)/56.;float r=sqrt(f)*uBlur,t=float(i)*2.39996;a+=textureLod(tI,q+vec2(cos(t),sin(t)*.85)*r,clamp(log2(uBlur*140.),0.,4.5)).rgb;}return a/56.;}
 float lum(vec3 v){return dot(v,vec3(.3,.59,.11));}
 vec3 L(vec3 s){return pow(s,vec3(2.2));}
 vec3 look(vec2 s,float lod){vec3 v=smp(s,lod);
  if(uFan>0.){float row=.5-s.y/(2.*uP.y);float r=length(s);float th=atan(s.y,s.x)-uFA-row*uFT;float b=fract(th*4./6.28318+.012*r);float gr=length(.63662*vec2(-s.y/(r*r),s.x/(r*r)+uFT/(2.*uP.y))+.012*s/r);float ol=.42*gr,aa=.06*gr+.0005;float e9=min(b,.46-b);float k=smoothstep(0.,aa,e9)*smoothstep(11.2,11.0,r);float in9=smoothstep(ol,ol+aa,e9)*smoothstep(10.8,10.6,r);v=mix(v,L(vec3(.09,.07,.14)),k);v=mix(v,L(b<.2?vec3(.45,.75,.95):vec3(.18,.47,.79)),in9);float h=smoothstep(2.3,2.2,r);v=mix(v,L(vec3(.09,.07,.14)),h);v=mix(v,L(vec3(.96,.76,.18)),smoothstep(2.,1.9,r));}
  v*=uGain;if(uGray>0.)v=mix(v,vec3(lum(v)),uGray);return v;}
 void main(){vec3 v;vec2 N=vec2(${GRID[0]}.,${GRID[1]}.);vec2 gp=(p/uP*.5+.5)*N;vec2 id=floor(gp),f=fract(gp);vec2 s=p;
  if(uGrid>0.){vec2 cp=((id+.5)/N-.5)*2.*uP;v=look(cp,5.);vec3 raw=v;float par=mod(id.x,2.)+2.*mod(id.y,2.);int ch=par==0.||par==3.?1:par==1.?0:2;
   float ord=h31(vec3(id,3.))*.35+(1.-id.y/N.y)*.65;float ba=smoothstep(ord-.02,ord+.02,uBay*1.05);
   vec3 fc=ch==0?L(vec3(1.,.22,.16)):ch==1?L(vec3(.25,.86,.36)):L(vec3(.22,.45,1.));float cv=ch==0?raw.r:ch==1?raw.g:raw.b;vec3 full=smp(cp,5.)*uGain;cv=ch==0?full.r:ch==1?full.g:full.b;vec3 by=fc*(.22+1.35*cv);
   if(uSel>.5){float on=abs(float(ch)-(uSel-1.))<.5?1.:0.;by=mix(vec3(lum(by))*.10+.012,by*1.35,on);}
   float dd=length((id-vec2(9.,12.))/N);float de=uDem>0.?smoothstep(dd-.03,dd+.03,uDem*1.3):0.;
   v=mix(v,by,ba);v=mix(v,full,de);
   if(uNum>0.){float nv=floor(clamp(pow(clamp(lum(raw),0.,1.),1./2.2),0.,1.)*255.+.5);vec2 q=(f-vec2(.10,.24))/vec2(.80,.52);float hit=0.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float k=floor(q.x*3.);float d9=k==0.?floor(nv/100.):k==1.?mod(floor(nv/10.),10.):mod(nv,10.);bool sk=(k==0.&&nv<100.)||(k==1.&&nv<10.);vec2 du=vec2((d9+.12+.76*fract(q.x*3.))/10.,q.y);if(!sk)hit=smoothstep(.35,.6,textureLod(tD,du,1.).r);}
     vec3 bg=mix(vec3(.010,.014,.03),v,uNum<1.?(1.-uNum):0.);vec3 dc=mix(L(vec3(.35,.95,.70)),vec3(1.),clamp(nv/255.,0.,1.))*(.35+.75*nv/255.);v=mix(bg,uNum<1.?mix(v,dc,uNum):dc,hit*min(1.,uNum*2.));}
   float w=uWipe>0.?step(id.y/N.y,uWipe):0.;v=mix(v,vec3(.012,.016,.03),w);
   float ln=max(step(f.x,.045)+step(.955,f.x),step(f.y,.045)+step(.955,f.y));v=mix(v,vec3(.012,.012,.03),min(1.,ln)*uGrid);if(uFine>0.)v=mix(v,look(p,0.),uFine);
  }else v=look(p,0.);
  if(uNoise>0.){vec2 z=floor(p*5.5);vec3 n=vec3(h31(vec3(z,uSeed)),h31(vec3(z,uSeed+7.)),h31(vec3(z,uSeed+13.)))-.5;v=max(v+n*uNoise,0.);}
  if(uRow>=0.){float row=.5-p.y/(2.*uP.y);float rr=uGrid>0.?1.-(id.y+.5)/N.y:row;float on=step(rr,uRow);v=mix(v*.10+vec3(.004,.005,.012),v,on);float hl=smoothstep(uGrid>0.?.03:.012,0.,abs(rr-uRow));if(uRow<1.)v+=hl*vec3(.25,1.1,.7);}
  vec3 pa=L(vec3(1.,.95,.84))*(.72+.1*vn(vec3(p*1.7,1.)));v=mix(pa,v*(.94+.12*vn(vec3(p*3.,2.))),uDev);
  v=mix(v,vec3(.010,.012,.02),uOff);v+=uHot;
  c=vec4(min(v,vec3(2.4)),1.);g=vec4(normalize(nn)*.5+.5,vz);}`});
 const o=me(new T.PlaneGeometry(w,h),m,p);o.castShadow=false;o.set=(t,q={})=>{un.tI.value=t;for(const k in DEF)un[k].value=q[k]??DEF[k]};return o}

// ================= THE BOX =================
const RIG=grp();HIDE.push(RIG);const ink2=M('#40344e',{s:.08,amt:.5}),ink3=M('#332840',{s:.08,amt:.5});
const RO=grp(RIG),RR=grp(RO),RB=grp(RIG);{const sh=new T.Shape();sh.moveTo(-20,0);sh.lineTo(20,0);sh.lineTo(20,47);sh.lineTo(-20,47);sh.lineTo(-20,0);const ho=new T.Path();ho.absarc(0,HY,6.4,0,6.2832,true);sh.holes.push(ho);const f=me(new T.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false,curveSegments:40}),C.wood,RO,0,0,-1.4);const f2=me(new T.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false,curveSegments:40}),ink2,RO,0,0,-.2);
 rb(1.4,47,30,0,ink2,RO,-19.3,23.5,15);rb(1.2,47.6,30.6,0,C.wood,RO,-20.6,23.5,14.6);rb(40,1.2,30,0,ink3,RO,0,46.4,15);rb(42.6,1.6,31.6,.3,C.wood2,RO,-.3,47.8,14.4);rb(40,1,30,0,ink3,RO,0,.5,15);
 rb(1.4,47,30,0,ink2,RR,19.3,23.5,15);rb(1.2,47.6,30.6,0,C.wood,RR,20.6,23.5,14.6);
 rb(2,47,2,.3,C.wood2,RO,20.2,23.5,-.6);rb(2,2,30,.3,C.wood2,RO,20.2,1,14.6);
 rb(40,47,1.4,0,M('#cfc3b4',{s:.06}),RB,0,23.5,28);rb(1.6,47,1.6,.3,C.wood2,RB,20,23.5,28);rb(1.6,47,1.6,.3,C.wood2,RB,-20,23.5,28)}
// a gold plate whose hole can grow
const irG=new T.RingGeometry(1,9,56,1),irM=M('#eeb33c',{s:.4,side:T.DoubleSide}),IR=grp(RIG);me(irG,irM,IR,0,HY,-1.9);{const o=me(new T.TorusGeometry(9,.7,10,48),C.wood2,IR,0,HY,-1.9)}for(let i=0;i<4;i++){const a=i*1.5708+.785,b=cyl(.6,.6,.8,C.steel2,IR,Math.cos(a)*7.8,HY+Math.sin(a)*7.8,-2.2,8);b.rotation.x=Math.PI/2}
const lip=me(new T.TorusGeometry(1,.16,8,40),C.org2,IR,0,HY,-2);
let irR=-1;function iris(v){if(v===irR)return;irR=v;const P=irG.attributes.position;for(let i=0;i<=56;i++){const a=i/56*6.28318;P.setXY(i,Math.cos(a)*v,Math.sin(a)*v)}P.needsUpdate=true;lip.scale.set(v,v,1)}
// where the picture lands
const SCR=grp(RIG);SCR.position.set(0,HY,IZ);const frW=grp(SCR),frS=grp(SCR);
for(const[g,m,m2]of[[frW,C.wood,C.wood2],[frS,M('#2f8f6b',{s:.2}),C.steel2]]){for(const q of[-1,1]){rb(2.6,45,2.2,.5,m,g,q*18.4,0,.2);rb(39.4,2.6,2.2,.5,m,g,0,q*21.4,.2);rb(3,6,3,.5,m2,g,q*18.4,-21,.2)}}
for(let i=0;i<9;i++)for(const q of[-1,1]){rb(1.4,1.1,.8,.2,C.gold,frS,q*18.4,-16+i*4,1.5);rb(1.1,1.4,.8,.2,C.gold,frS,-16+i*4,q*21.4,1.5)}
const PIC=pic(34,40,SCR);PIC.position.z=0;
const TLM=M('#ffffff',{s:.3,amt:.5}),TL=new T.InstancedMesh(new RoundedBoxGeometry(1.86,1.86,.9,2,.22),TLM,GRID[0]*GRID[1]);TL.castShadow=true;TL.frustumCulled=false;SCR.add(TL);{const c=new T.Color();for(let i=0;i<TL.count;i++)TL.setColorAt(i,c.set(['#4a5a9c','#5468ae','#42508c'][Math.floor(rnd(i,4)*3)]))}
// glass
const LG=grp(RIG);{LG.position.set(0,HY,-3);const b=grp(LG);b.rotation.x=-Math.PI/2;const G=C.steel2;lathe([[8.2,-1.4],[9.2,-1.2],[9.2,.6],[8.9,1],[8.9,5.4],[9.7,5.8],[9.7,8.4],[9.0,9],[7.6,9],[7.4,7.6],[7.2,1],[7.2,-1.4]],C.dark,b,0,0,0);for(let i=0;i<40;i++){const a=i/40*6.283,k=rb(.5,2,.5,.1,C.steel,b,Math.sin(a)*9.8,7.1,Math.cos(a)*9.8);k.rotation.y=a}lathe([[9.0,2.6],[9.15,2.7],[9.15,3.4],[9.0,3.5]],C.gold,b,0,0,0)}
const glM=M('#a9e0ea',{s:.04,amt:.25,em:'#4aa6c0',ei:.22,frag:'{float d=length(vLP.xy-vec2(-2.2,2.6));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),step(d,1.5)*.95);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),step(length(vLP.xy-vec2(-.1,4.3)),.55)*.95);diffuseColor.rgb*=1.-.35*smoothstep(.0,.2,dot(normalize(vLP.xy),vec2(.6,-.8))-.72);}'});
const GLS=grp(RIG);{const o=me(new T.SphereGeometry(7.3,40,24),glM,GLS);o.scale.z=.30;const g=me(new T.TorusGeometry(7.3,.55,10,48),C.gold,GLS)}
// a door from a balcony
const DR=grp(RIG),LF=[];{DR.position.set(0,HY,-13.4);const m=M('#3f8f5a',{s:.12}),m2=M('#2f6f48',{s:.12});for(const q of[-1,1]){rb(1.8,25,2.4,.4,C.cream,DR,q*11,0,0);rb(23.8,1.8,2.4,.4,C.cream,DR,0,q*12.2,0);const L=grp(DR);L.position.set(q*10,0,-.6);rb(1.2,22.4,1,.2,m2,L,-q*.6,0,0);rb(1.2,22.4,1,.2,m2,L,-q*9.3,0,0);for(const v of[-1,0,1])rb(9.6,1.3,1,.2,m2,L,-q*5,v*10.5,0);for(let i=0;i<12;i++){const s=rb(8,1.1,.4,.1,m,L,-q*5,-9.2+i*1.68,0);s.rotation.x=.5}me(new T.SphereGeometry(.6,10,8),C.gold,L,-q*8.8,0,-1);LF.push(L)}for(const q of[-1,1])rb(1.2,1.2,10,.2,C.steel2,DR,q*10.6,-11.6,6)}
const door=k=>LF.forEach((L,i)=>L.rotation.y=(i?-1:1)*k*1.9);
// pictures on paper
const CRD=[...Array(7)].map((_,i)=>{const g=grp();HIDE.push(g);rb(17,20.5,.5,.3,C.white,g,0,0,-.3);const p=pic(14.6,17.2,g,[7.3,8.6]);p.position.set(0,.6,.02);const pb=null;return{g,p}});
const PAP=new T.InstancedMesh(new T.BoxGeometry(17,20,.25),M('#fff6e2',{s:.2,amt:.4}),60);PAP.frustumCulled=false;PAP.castShadow=true;X2.add(PAP);HIDE.push(PAP);
// a fan
const FAN=grp(),FB=grp(FAN);{FAN.position.set(0,0,-21);cyl(6,7,1.6,C.blue,FAN,0,.8,0,30);cyl(.9,1.1,14,C.steel,FAN,0,8,1);const h=cyl(2.4,2.8,4,C.blue,FAN,0,HY,-2.6,20);h.rotation.x=Math.PI/2;for(const[r9,z]of[[10.8,1.6],[10.8,-1.2],[7,2],[3.4,2.2]]){me(new T.TorusGeometry(r9,.28,8,48),C.steel,FAN,0,HY,z)}for(let i=0;i<12;i++){const a=i/12*6.283;const s=cyl(.14,.14,8,C.steel,FAN,Math.cos(a)*7,HY+Math.sin(a)*7,2,6);s.rotation.z=a+Math.PI/2}
 FB.position.set(0,HY,0);HIDE.push(FB);const sh=new T.Shape();sh.moveTo(1.2,-.3);sh.quadraticCurveTo(5,-1.6,9.2,.6);sh.quadraticCurveTo(9.8,4,7.4,6.4);sh.quadraticCurveTo(4,4.5,1.4,1);const G=new T.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false});for(let i=0;i<4;i++){const b=me(G,C.blue,FB);b.rotation.set(.12,0,i*1.5708)}const n=me(new T.SphereGeometry(1.9,18,12),C.yel,FB,0,0,.6);n.scale.z=.6}
// the phone
const PH=grp();HIDE.push(PH);let PHS;{const m=M('#2b9c9a',{s:.06,amt:.5}),e=C.steel;rb(22.4,44,2.4,1.1,e,PH);rb(21.4,43,.6,.25,m,PH,0,0,-1.2);const g=rb(21,42.6,.5,.2,C.blk,PH,0,0,1.15);PHS=pic(19.4,40,PH,[17*1.02,20*1.02]);PHS.position.z=1.44;rb(5,1.2,.1,.05,C.blk,PH,0,18.4,1.5);
 for(const[y,h]of[[8,6],[-1,3.4]])rb(.6,h,1,.2,C.steel2,PH,11.3,y,0);const l=lab('Code With D',10,2.2,'#2b9c9a','#f6e6c0','800 52px Mont',512);l.position.set(0,-5,-1.56);l.rotation.y=Math.PI;PH.add(l);
 rb(10.6,17.4,1.4,.7,M('#1f7d7b',{s:.05,amt:.4}),PH,4.6,11.4,-1.9)}
const PLZ=[4.6,15,-2.6];{const mk9=(x9,y9,R)=>{const g=grp(PH);g.position.set(x9,y9,-2.6);g.rotation.x=-Math.PI/2;lathe([[R*.86,-.4],[R,-.4],[R*1.06,.4],[R*1.0,1],[R*.88,1],[R*.8,.5],[R*.8,-.3]],C.steel,g,0,0,0);cyl(R*.84,R*.84,.4,C.blk,g,0,.1,0,40);for(const[k,c]of[[.68,'#4a3f6e'],[.56,'#332c52'],[.43,'#4a3f6e'],[.35,'#241f3c'],[.21,'#0a0810']]){const d=cyl(R*k,R*k,.06,M(c,{amt:.05,s:.05}),g,0,.34+(.7-k)*.2,0,40);d.castShadow=false}const hl=me(new T.SphereGeometry(R*.13,12,8),M('#cfefff',{em:'#cfefff',ei:.7,amt:0}),g,-R*.4,.45,R*.42);hl.scale.set(1.2,.3,.8)};mk9(4.6,15,4.0);mk9(4.6,6.6,2.8);const f=cyl(.9,.9,.5,C.white,PH,.6,18.9,-2.7,16);f.rotation.x=Math.PI/2}
const PHO=new T.InstancedMesh(new T.SphereGeometry(1,12,10),M('#ffe27a',{em:'#ffcf3a',ei:1.3,amt:0}),80);PHO.frustumCulled=false;PHO.castShadow=false;X2.add(PHO);HIDE.push(PHO);let phN=0;const pho=(x,y,z,k)=>{if(phN<80&&k>.02)put(PHO,phN++,true,x,y,z,k)};
HIDE.push(HN);
const MN=man(X2);
function beam(A,B,wa,wb=wa,k=1){const d=B.clone().sub(A),v=cam.position.clone().sub(A).normalize(),o=d.cross(v).normalize();const P=[A.clone().addScaledVector(o,wa),A.clone().addScaledVector(o,-wa),B.clone().addScaledVector(o,wb),B.clone().addScaledVector(o,-wb)];for(const j of[0,1,2,2,1,3]){if(aN>=aMax)return;const p=P[j];AR.attributes.position.setXYZ(aN,p.x,p.y,p.z);AR.attributes.col.setX(aN,k);aN++}}
HIDE.push(arcs,puffs);
const SD=[95,150,85];
function finish(c,ext,ctr){puffL.forEach((p,i)=>{pA.setXYZW(i,p[0],p[1],p[2],p[3]);pB.setXY(i,p[4],p[5])});pG.instanceCount=puffL.length;puffs.visible=puffL.length>0;pA.needsUpdate=pB.needsUpdate=true;
 AR.setDrawRange(0,aN);arcs.visible=aN>0;AR.attributes.position.needsUpdate=AR.attributes.col.needsUpdate=true;for(let i=phN;i<80;i++)PHO.setMatrixAt(i,hide);PHO.instanceMatrix.needsUpdate=true}
function sunAt(ext,ctr=[0,0,-6],dir=SD){sun.target.position.set(...ctr);sun.position.copy(sun.target.position).add(V(...dir));SUNV.value.set(...dir).normalize();const sc=sun.shadow.camera;if(sc.right!==ext){sc.left=sc.bottom=-ext;sc.right=sc.top=ext;sc.near=10;sc.far=700;sc.updateProjectionMatrix()}sun.updateMatrixWorld();sun.target.updateMatrixWorld()}
