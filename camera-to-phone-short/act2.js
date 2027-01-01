// ================= THE SECOND HALF'S TIMELINE, and the first half on the new recording =================
const TMAP=await (await fetch('tmap.json')).json(),T1=115.6,N9=4668;
const o9=T=>{for(const K of TMAP)if(T<K[K.length-1][0]){for(let i=1;i<K.length;i++)if(T<K[i][0])return Math.min(lp(K[i-1][1],K[i][1],(T-K[i-1][0])/(K[i][0]-K[i-1][0])),K[K.length-1][1]-.002)}return 127.855};
const OLD=[PL,RM,WL,BX,FILM,GL,TB,SH,TP,MR,GG,PR,EY,BD2,BST,PT,WT,HN,MAN,BD,RAIL],NEW=[DL,TY,SE,PG,SCR,ML,CAS,MOD,PK];
const SUNC=new T.Color('#ffe9cc'),REDC=new T.Color('#ff2a14');
const TBLE=X2.children.find(o=>o.geometry?.parameters?.width===1500);
function clear9(){OLD.forEach(o=>o.visible=false);lyN=0;scene.environmentIntensity=1;sun.intensity=3.6;spot.intensity=0;sun.color.copy(SUNC);sunAt(95,[6,0,20])}
// one camera move: from, looking at, fov, to, looking at, fov
function cm(T,a,b,P,G,f,P2,G2,f2,o={}){const u=cl((T-a)/(b-a)),k=o.k!==undefined?o.k:lp(u,io(u),.55),L=(p,q)=>p.map((v,i)=>lp(v,q[i],k)),p=L(P,P2),g=L(G,G2),D=Math.hypot(p[0]-g[0],p[1]-g[1],p[2]-g[2])/110,h=o.hand??1;cam.position.set(p[0]+Math.sin(T*.9)*.25*D*h,p[1]+Math.sin(T*1.3+1)*.2*D*h+(o.j||0)*D,p[2]);cam.fov=lp(f,f2,k);cam.near=o.near||2;cam.updateProjectionMatrix();cam.lookAt(...g);cam.updateMatrixWorld();dofU.value.set(o.fd||cam.position.distanceTo(V(...g)),o.ap??9,0)}
const lights=(s,e,ext=95,ctr=[6,0,20],dir)=>{sun.intensity=3.6*s;scene.environmentIntensity=e;sunAt(ext,ctr,dir)};
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);
// the square whose colour gets worked out: a red one on the vest's edge
const O9=[32,22],oc=px9(...O9);const GN=[[1,0],[-1,0],[0,1],[0,-1]],BNb=[[1,1],[-1,1],[1,-1],[-1,-1]];const gv=GN.map(q=>px9(O9[0]+q[0],O9[1]+q[1])[1]),bv=BNb.map(q=>px9(O9[0]+q[0],O9[1]+q[1])[2]),GA=avg(gv),BA=avg(bv);
function setChip(c,s,m,k=1){c.f.material.map=label(String(s),{s:String(s).length>2?112:140});c.b.material=m;c.scale.setScalar(Math.max(.001,k));c.visible=k>.01}
const pop9=(T,a,d=.24)=>back(cl((T-a)/d));
function screenOn(T,im=1,num=0,on=1){scM.uniforms.tI.value=live(T);scM.uniforms.uIm.value=im;scM.uniforms.uNum.value=num;scM.uniforms.uOn.value=on;scM.uniforms.uT.value=T}
// the open camera with the sensor in it
function openCam(T,mk){stateO(99.9);lyN=0;FILM.visible=TP.visible=false;c1(20);c2(-21);C2.g.visible=true;mir(mk);SE.visible=true;SCR.visible=true;SCR.position.set(0,-3,82);SCP.visible=true;gPic.u.uGain.value=ePic.u.uGain.value=0;iris(9)}
function dig(T){
 clear9();
 if(T<117.85){// ---- thirty-six and it is over
  stateO(124.2);PT.visible=false;DL.visible=true;const n=36*Math.pow(cl((T-115.95)/1.3),1.25),q=Math.floor(n)+ss(.35,.95,n-Math.floor(n)),e=shk(T,117.25,1.2);dlD.rotation.y=(n>=36?36:q)*6.283/40+e*.02;
  lights(1,1,110,[-20,20,60]);cm(T,T1,117.85,[-18,104,196],[-42,36,64],28,[-34,96,138],[-45,37,66],27,{ap:8,j:e*.3})}
 else if(T<121.2){// ---- developing
  const red=T<120.05?1:0;TY.visible=true;prM.uniforms.tI.value=SHUT;prM.uniforms.uT.value=T;prM.uniforms.uDev.value=ss(118.05,119.85,T);prM.uniforms.uRed.value=red;
  PRT.position.set(Math.sin(T*1.5)*1.2,10+Math.sin(T*2.2)*.35,Math.cos(T*1.2)*1);PRT.rotation.y=.04*Math.sin(T*1.1);liqT.offset.set(T*.045,Math.sin(T*.8)*.05);TNG.position.set(38+Math.sin(T*1.5)*1.6,15.5+Math.sin(T*2.2)*.5,26);TNG.rotation.set(-.42,.62,0);
  const fl=red?1:1+.5*Math.exp(-(T-120.05)*9);lights(red?.42:.62*fl,red?.10:.75*fl,130,[0,-60,0],[60,150,-50]);if(red)sun.color.copy(REDC);
  const k=ss(119.5,120.6,T);cm(T,117.85,121.2,[22,150,150],[4,-50,6],38,[3,76,50],[-1,-50,-10],31,{ap:6,k:lp(.22*cl((T-117.85)/1.9),1,k)})}
 else if(T<122.08){// ---- out with the film
  stateO(79.2);RAIL.visible=true;const k=Math.pow(cl((T-121.42)/.42),2);FILM.position.x=-k*260;TP.position.x=-k*260;FU.uSh.value=-k*60;FU.uLive.value=0;FU.tA.value=PN();
  cm(T,121.2,122.08,[84,48,190],[2,0,52],36,[66,38,182],[0,0,52],35,{ap:8})}
 else if(T<124.2){// ---- in with the sensor
  stateO(84.05);FILM.visible=TP.visible=SH.visible=MR.visible=false;FILM.position.x=TP.position.x=0;SE.visible=true;seM.uniforms.uG.value=0;const y=up(T,122.5,.36,70)+shk(T,122.5,.5);SE.position.y=y;SE.rotation.z=-up(T,122.5,.36,.25);
  lights(.8,1.15);const k=ss(122.8,124.2,T);cm(T,122.08,124.2,[74,22,-2],[0,1,60],34,[7,3.2,50.5],[1.2,.4,62.4],24,{ap:8,k,j:shk(T,122.5,.35)})}
 else if(T<136.05||T>=136.05&&T<140.72){pix(T)}
 else if(T<143){// ---- the screen on the back
  stateO(124.2);PT.visible=FILM.visible=false;tpB.visible=tpC.visible=tpS.visible=tpG.visible=false;SCR.visible=true;SCP.visible=false;const k=up(T,141.12,.38,90);SCR.position.set(0,-3,88.6+k);SCR.rotation.y=0;
  screenOn(T,ss(141.95,142.5,T)*(T>141.95),ss(141.2,141.85,T));lights(.75,1,120,[0,0,70],[70,140,110]);
  cm(T,140.72,143,[70,46,330],[2,6,80],36,[26,18,300],[0,3,88],34.5,{ap:7,j:shk(T,141.12,.4)})}
 else if(T<145.92){// ---- what is the mirror for?
  const mk=kf(T,[[143,1],[144.68,1],[144.84,0],[145.5,0],[145.62,1]]);openCam(T,mk);screenOn(T,1,0,mk>.5?1:.0);seM.uniforms.tI.value=live(T);seM.uniforms.uG.value=mk>.5?.55:0;if(mk>.95)for(const q of[-9,0,9]){const O=V(q*.6,26,-190);way([O,V(q,q*.4,0),V(-O.x*F/190+0,-26*F/190,62)],1,.16)}
  lights(.85,1,120,[0,0,50],[130,130,40]);if(T<144.6)cm(T,143,144.6,[134,50,222],[4,2,72],35,[140,48,186],[4,3,66],35,{ap:6});else{lights(.8,1,110,[0,10,40]);cm(T,144.6,145.92,[104,34,-52],[0,6,40],38,[122,62,-44],[0,16,40],38,{ap:7,j:shk(T,144.82,.3)+shk(T,145.62,.3)})}}
 else if(T<148.05){// ---- out with the mirror, and the glass above it
  openCam(T,1);screenOn(T,1);seM.uniforms.tI.value=live(T);seM.uniforms.uG.value=.5;const a=Math.pow(cl((T-146.05)/.42),2),b=Math.pow(cl((T-146.95)/.5),2),c=Math.pow(cl((T-147.12)/.5),2);
  mir(lp(1,.55,ss(146.0,146.2,T)));MR.position.x=a*150;MR.position.y=15.6+a*26;MR.rotation.y=-a*.7;MR.visible=a<1;for(const[o,k]of[[PR,b],[EY,b],[GG,c]]){o.position.y+=k*130;o.visible=k<1}PR.rotation.z=b*.3;
  lights(.8,1,110,[0,10,40]);cm(T,145.92,148.05,[122,62,-44],[0,16,40],38,[108,44,-30],[0,6,42],37,{ap:7})}
 else if(T<149.45){// ---- it got thin
  const k=pop9(T,148.5,.34),D=lp(64,22,T<148.5?0:k),h=1-ss(148.42,148.66,T);ML.visible=true;ML.position.set(0,-26,20);ML.scale.setScalar(1);ML.rotation.set(0,0,0);mlD(D,h);
  lights(1,1,110,[0,-10,0]);cm(T,148.05,149.45,[206,70,-196],[-12,-14,-10],37,[176,54,-206],[-4,-20,0],35,{ap:7,j:shk(T,148.56,.5)})}
 else if(T<151.95){// ---- smaller, smaller, smaller
  const s=T<149.64?1:T<150.8?lp(1,.56,pop9(T,149.64)):T<151.23?lp(.56,.30,pop9(T,150.8)):lp(.30,.1,pop9(T,151.23,.12)),m=T>151.33;ML.visible=!m;mlD(22,0);ML.scale.setScalar(s);ML.position.set(0,-62+35.5*s,0);ML.rotation.set(0,0,0);
  CAS.visible=true;CAS.position.set(-58,-61.6+22.5,16);MOD.visible=m;MOD.scale.setScalar(pop9(T,151.33,.22)*1.0);MOD.position.set(0,-55.5,0);MOD.rotation.set(.0,0,0);
  const k=T<149.64?0:T<150.8?.30*io(cl((T-149.64)/.7)):T<151.23?.30+.25*io(cl((T-150.8)/.42)):.55+.45*io(cl((T-151.23)/.6));
  lights(1,1,80,[-20,-50,0]);cm(T,149.45,151.95,[120,34,-214],[-16,-30,0],36,[26,-36,-66],[-2.5,-57,0],30,{ap:6,k,j:shk(T,149.7,.35)+shk(T,150.86,.3)+shk(T,151.33,.3)})}
 else{// ---- into the pocket, and back to the beginning
  TBLE.visible=false;PK.visible=true;PK.position.set(0,0,0);const y=T<152.62?128*(1-Math.pow(cl((T-151.98)/.64),1.7)):0;PHN.position.set(0,-22+y+shk(T,152.62,.8),2.5);PHN.rotation.z=.05*(1-cl((T-151.98)/.64));PHN.rotation.x=0;
  const L=[LX,LY9-22,-1.2],kx=8,k=T<153.55?0:io(cl((T-153.55)/1.75));lights(1,.95,110,[0,0,0]);
  const a=[-46,46,-236],b=[L[0],L[1],L[2]-.6-26];cm(T,0,1,a.map((v,i)=>v*(i===2?lp(1,.93,cl((T-151.95)/1.6)):1)),[4,6,0],37,b,[L[0],L[1],L[2]],30,{k,hand:1-k,ap:lp(7,9,k)})}
}
// ---------- the squares
function pix(T){
 PG.visible=true;scene.fog.near=2000;scene.fog.far=4000;const U=bdU;U.uDim.value=0;U.uS.value=0;U.uB.value=0;U.uF9.value=0;U.uLn.value=1;U.uO.value.set(35,30);U.uL.value=2;U.uN.value=2;WLS.scale.z=1;WLS.visible=true;BM.forEach(b=>b.visible=false);BN.forEach(b=>b.visible=false);CH.forEach(c=>c.visible=false);NB.forEach(c=>c.visible=false);TL.visible=false;
 const L=(s,e,c)=>lights(s,e,90,[c.x,c.y,c.z],[70,120,110]);
 if(T<129.95){// light falls in, every square says how much
  const c=cw(35,30);U.uL.value=cl((T-124.95)/1.25);U.uN.value=T<126.2?0:(T-126.2)*1.1;const k=T<127.75?0:io(cl((T-127.75)/1.45));WLS.scale.z=lp(1,.25,k);
  L(lp(.55,.3,k),lp(.55,.35,k),c);const rn=(1-ss(126.1,126.9,T))*ss(124.4,124.9,T);if(rn>0)for(let i=0;i<112;i++){const p=(T*1.9+rnd(i,3))%1,n=Math.floor(T*1.9+rnd(i,3)),a=35+Math.round((rnd(i+n*131,1)-.5)*11),b=31+Math.round((rnd(i+n*77,2)-.5)*20),y=lum(px9(a,b))/255;if(rnd(i+n*19,4)>y*1.15)continue;const z=130*(1-p);ray(cw(a,b,z+1),cw(a,b,z+lp(6,16,rn)),.34*rn)}
  cm(T,124.2,127.75,[c.x+24,c.y-76,112],[c.x,c.y+4,2],36,[c.x+8,c.y-52,108],[c.x,c.y+2,0],35,{ap:5});
  if(k>0){const a=cam.position.toArray(),q=lp(0,1,k),D=Math.exp(lp(Math.log(121),Math.log(880),q));const dir=V(lp(8,0,k),lp(-54,0,Math.pow(k,.6)),108).normalize().multiplyScalar(D),g=V(lp(c.x,-4,k),lp(c.y+2,PY,k),0);cam.position.copy(g).add(dir);cam.fov=lp(35,34,k);cam.updateProjectionMatrix();cam.lookAt(g);cam.updateMatrixWorld();dofU.value.set(D,lp(5,1,k),0)}}
 else if(T<132.4){// red, green, blue: all the same to it
  const c=cw(12,12);U.uO.value.set(12,12);U.uS.value=1;U.uN.value=0;const on=[130.15,130.5,130.85];U.uL.value=ss(130.2,131,T);BM.forEach((b,i)=>{const k=ss(on[i],on[i]+.3,T),q=cw(11+i,12);b.visible=k>0;const l=150;b.position.set(q.x,q.y-PY,l/2+150*(1-k)+.4);b.scale.set(1,l,1);b.material.opacity=.42*k});BN.forEach((n,i)=>{const q=cw(11+i,12),k=pop9(T,131.42+i*.07);n.visible=T>131.42+i*.07;n.position.set(q.x,q.y-PY-1,8);n.rotation.x=.55;n.scale.setScalar(Math.max(.01,k))});
  L(.4,.5,c);cm(T,129.95,132.4,[c.x+14,c.y-66,66],[c.x,c.y+5,5],38,[c.x+4,c.y-50,70],[c.x,c.y+4,5],35,{ap:5})}
 else{// coloured glass on every one of them
  const O=O9,c=cw(...O);U.uO.value.set(...O);TL.visible=true;const wave=[134.5,134.92,135.38];const near=T>136.05;if(near)U.uF9.value=T>139.72?Math.pow(cl((T-139.72)/.72),1.7)*.85+.001:0;
  for(let n=0;n<TLN;n++){const[a,b]=tile(n,O),h=bay(a,b),first=a===O[0]&&b===O[1],d=Math.hypot(a-O[0],b-O[1]),t0=first?133.55:wave[h]+d*.016+rnd(n,5)*.05;const ok=a>=0&&b>=0&&a<NX&&b<NY&&T>t0-.34;let z=4.4+up(T,t0,.34,46);
   let s=1;if(near){const g9=T>138.6?ss(138.65+.1,138.95,T)*(1-ss(139.6,139.9,T)):0;if(d<1.5&&!first&&g9>0)z+=3*g9;if(T>139.72){const fw=U.uF9.value*64;s=Math.max(.001,1-ss(d-2,d+1,fw))}}
   const q=cw(a,b);put(TL,n,ok&&s>.01,q.x,q.y-PY,z,s);if(!TL.done)TL.setColorAt(n,TC[h])}
  TL.instanceMatrix.needsUpdate=true;if(!TL.done){TL.instanceColor.needsUpdate=true;TL.done=1}
  U.uB.value=ss(135.5,136.0,T);if(!near){L(.55,.75,c);cm(T,132.4,136.05,[c.x+28,c.y-64,86],[c.x,c.y+2,5],36,[c.x-8,c.y-76,128],[c.x,c.y+5,2],36,{ap:5,j:shk(T,133.55,.15)})}
  else{// one square knows one colour, and asks its neighbours for the rest
   U.uB.value=1;U.uN.value=0;U.uDim.value=ss(136.1,136.6,T)*.75*(1-ss(139.7,140.0,T));
   const gone=1-ss(139.72,139.92,T),at=i=>V(c.x+(i-1)*9.6,c.y-PY+12,24);
   CH.forEach((h,i)=>{h.position.copy(at(i));h.rotation.x=.62;if(i===0)setChip(h,oc[0],chipC[0],pop9(T,136.78)*gone);else{const go=139.55+i*.06,kn=T>go;setChip(h,kn?[0,GA,BA][i]:'?',kn?chipC[i]:chipD,(kn?pop9(T,go,.2)*.25+.75:pop9(T,137.72+i*.09))*gone)}});
   [...GN,...BNb].forEach((q,i)=>{const h=NB[i],w=cw(O[0]+q[0],O[1]+q[1]),g=i<4?1:2,t0=138.66+(g-1)*.34+(i%4)*.05,k=pop9(T,t0)*(1-ss(139.6,139.8,T));h.position.set(w.x,w.y-PY,11.2);h.rotation.x=.3;setChip(h,i<4?gv[i]:bv[i-4],chipC[g],k);
    const u=cl((T-t0-.18)/.34);if(u>0&&T<139.66){const A=w.clone().setZ(12),B=at(g).add(V(0,PY,0)),Mx=A.clone().lerp(B,.5).add(V(0,2,9)),f=s=>A.clone().multiplyScalar((1-s)*(1-s)).addScaledVector(Mx,2*s*(1-s)).addScaledVector(B,s*s);for(let j=0;j<7;j++){if(j/7<u)ray(f(j/7),f(Math.min(u,(j+1)/7)),.10)}}});
   L(.5,.7,c);cm(T,136.05,140.5,[c.x+10,c.y-66,104],[c.x,c.y+4,6],36,[c.x+2,c.y-54,104],[c.x,c.y+4,7],34,{ap:4,k:ss(136.05,139.4,T)});
   if(T>139.7){const k=io(cl((T-139.75)/.93)),D=Math.exp(lp(Math.log(118),Math.log(860),k));const g=V(lp(c.x,-4,k),lp(c.y+4,PY,k),lp(7,0,k));WLS.scale.z=lp(1,.2,k);cam.position.copy(g).add(V(lp(2,0,k),lp(-58,0,Math.pow(k,.6)),97).normalize().multiplyScalar(D));cam.lookAt(g);cam.updateMatrixWorld();dofU.value.set(D,lp(4,1,k),0)}}}
}
function state(T){NEW.forEach(o=>o.visible=false);scene.fog.near=420;scene.fog.far=1300;sun.color.copy(SUNC);RAIL.visible=BD.visible=TBLE.visible=true;FILM.position.x=TP.position.x=0;MR.position.x=0;MR.rotation.y=0;PR.rotation.z=0;if(T<T1)stateO(o9(T));else dig(T)}
const NM=[[116.4,117.8,'36 Exposures',78],[118.3,120.9,'Film Developing',74],[122.6,124.15,'Image Sensor',78],[124.7,127.5,'Pixels'],[130.2,132.3,'Photodiode',84],[134.5,136.0,'Bayer Filter',80],[138.75,140.6,'Demosaicing',80],[141.1,142.9,'LCD Screen',80],[148.5,149.4,'Mirrorless',84],[151.4,151.9,'Camera Module',74]];
function hud(T){if(T<T1)hudO(o9(T));else for(const[a,b,s,z]of NM)nm(T,a,b,s,z);
 if(between(T,T1,117.85)){const n=Math.floor(36*Math.pow(cl((T-115.95)/1.3),1.25)+1e-6);if(n>0)num(`${n} / 36`,430,n>=36?150*(1+.18*Math.exp(-(T-117.25)*9)):132,n>=36?'#ff6a4a':'#ffd35a')}}
pose({});PF();PN();PS();window.state=state;window.hud=hud;window.N9=N9;window.D9={scene,sun,PHN,PK,cam,T,draw,x};window.ready=true;
