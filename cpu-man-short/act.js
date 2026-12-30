// ================= TIMELINE =================
const DUR=119.3333;window.DUR=DUR;
// the tape runs back: real a..b shows the story from s0 back to s1
const RW=[[26.15,27.45,26.15,14.0,1,24.3,.52],[49.72,51.15,49.72,43.9,1],[89.15,89.85,0,0,.45],[96.0,98.35,95.98,92.0,1,95.55,.4]];
const rwAt=t=>{for(const[a,b,s0,s1,k,mv,mu]of RW)if(t>=a&&t<b){const u=(t-a)/(b-a);return{s:!s0?t:mv?(u<mu?lp(s0,mv,u/mu):lp(mv,s1,Math.pow((u-mu)/(1-mu),1.25))):lp(s0,s1,io(u)),k:k*Math.min(cl((t-a)/.08),cl((b-t)/.08))}}return{s:t,k:0}};
const Z3=[0,0,0],HOME={p:[-31,35,60],g:[-37.5,25,6],f:46};
const K=[
 {t:-1,d:.01,...HOME,dp:Z3,dg:Z3},
 {t:.05,d:2.0,p:[-34,33,46],g:[-37.6,28,6],dp:Z3,dg:Z3,f:46},
 {t:2.1,d:.4,p:[-46,47,-7],g:[-50.5,16.6,15.5],dp:[-1,-6,1.5],dg:[0,0,-1],f:50},
 {t:4.86,d:.34,p:[-27,36,36],g:[-35.5,20.5,13],dp:[-3,-1,-4],dg:Z3,f:46},
 {t:6.1,d:.34,p:[-47,40,-4],g:[-51,16.6,14.5],dp:[0,-2,1],dg:Z3,f:50},
 {t:7.3,d:.36,p:[-40,36,46],g:[-37.5,28,4],dp:[2,0,-3],dg:Z3,f:46},
 {t:8.22,d:.34,p:[-10,33,60],g:[-33,24,8],dp:[-2,3,2],dg:[0,3,0],f:50},
 {t:9.2,d:.44,p:[42,30,72],g:[26,17,0],dp:[-8,-4,-10],dg:[0,2,0],f:50},
 {t:11.85,d:.4,p:[25,9,52],g:[26,20,0],dp:[4,0,-4],dg:Z3,f:54},
 {t:13.62,d:.4,p:[40,24,56],g:[24,13,0],dp:[-5,-2,-7],dg:Z3,f:50},
 {t:18.15,d:.4,p:[4,16,66],g:[23,20,0],dp:[4,-2,2],dg:[0,3,0],f:52},
 {t:20.5,d:.36,p:[46,12,70],g:[25,26,0],dp:[-3,-2,3],dg:[0,3,0],f:54},
 {t:22.55,d:.4,p:[50,5,92],g:[25,54,0],dp:[-4,0,14],dg:[0,62,0],f:62},
 {t:24.68,d:.36,p:[42,64,232],g:[-26,92,0],dp:[-6,4,14],dg:[-6,-14,0],f:54},
 {t:27.4,d:.4,p:[-36,37,56],g:[-38,27,6],dp:[-2,0,-7],dg:Z3,f:46},
 {t:29.3,d:.32,p:[-30,36,32],g:[-35,20,13],dp:[-1,0,-3],dg:Z3,f:40},
 {t:30.16,d:.32,p:[-47,40,-4],g:[-51,16.6,14.5],dp:[0,-1,0],dg:Z3,f:48},
 {t:31.0,d:.3,p:[-55,45,-6],g:[-43.5,17,13],dp:[1,0,0],dg:Z3,f:50},
 {t:32.1,d:.42,p:[40,24,60],g:[24,14,0],dp:[-6,-3,-6],dg:Z3,f:50},
 {t:35.0,d:.42,p:[32,22,82],g:[21,54,-200],dp:[-2,3,4],dg:[0,-2,0],f:52},
 {t:36.72,d:.36,p:[8,26,62],g:[23,24,0],dp:[4,4,2],dg:Z3,f:50},
 {t:39.0,d:.4,p:[34,36,96],g:[20,50,-160],dp:[-4,0,-10],dg:[0,-3,0],f:50},
 {t:41.4,d:.36,p:[12,24,60],g:[23,20,0],dp:[4,0,-4],dg:Z3,f:50},
 {t:43.12,d:.34,p:[56,18,48],g:[36,14,8],dp:[-3,0,-5],dg:Z3,f:48},
 {t:44.22,d:.36,p:[22,10,-66],g:[8,6,-98],dp:[-3,-2,2],dg:[0,0,4],f:46},
 {t:45.26,d:.36,p:[32,20,48],g:[22,13,0],dp:[-3,0,-3],dg:Z3,f:48},
 {t:46.95,d:.4,p:[62,74,54],g:[10,22,-124],dp:[-8,8,10],dg:Z3,f:54},
 {t:48.1,d:.36,p:[1,7,-52],g:[9,8,-84],dp:[1,0,8],dg:[0,0,8],f:50},
 {t:49.6,d:.3,p:[52,48,60],g:[12,14,-90],dp:[-2,2,2],dg:Z3,f:54},
 {t:51.15,d:.4,p:[-32,35,50],g:[-37.5,30.5,4],dp:[-3,0,-6],dg:Z3,f:46},
 {t:54.75,d:.34,p:[-40,40,44],g:[-37.5,37,3],dp:[2,-1,2],dg:Z3,f:46},
 {t:56.36,d:.42,p:[50,24,56],g:[31,13,0],dp:[-6,-2,-6],dg:Z3,f:50},
 {t:58.35,d:.34,p:[44,17,36],g:[37,10,2],dp:[-3,0,2],dg:Z3,f:50},
 {t:60.15,d:.36,p:[20,24,62],g:[26,16,0],dp:[3,0,-3],dg:Z3,f:50},
 {t:61.05,d:.4,p:[-36,37,54],g:[-39,26,7],dp:[-1,0,-4],dg:Z3,f:46},
 {t:63.35,d:.3,p:[-24,36,34],g:[-34,20,13],dp:[-1,0,-1],dg:Z3,f:42},
 {t:64.28,d:.32,p:[-42,36,48],g:[-37.5,28,6],dp:[2,0,-6],dg:Z3,f:46},
 {t:66.3,d:.34,p:[-30,34,58],g:[-38,27,6],dp:[-2,0,-3],dg:Z3,f:46},
 {t:68.15,d:.42,p:[30,30,66],g:[24,21,0],dp:[-4,0,-4],dg:Z3,f:50},
 {t:71.0,d:.34,p:[10,18,48],g:[21,14,0],dp:[2,0,-2],dg:Z3,f:50},
 {t:72.6,d:.34,p:[8,40,46],g:[20,30,2],dp:[2,0,-1],dg:Z3,f:50},
 {t:74.0,d:.4,p:[36,34,76],g:[23,21,0],dp:[-6,-4,4],dg:Z3,f:50},
 {t:76.85,d:.36,p:[4,42,44],g:[17,30,0],dp:[2,0,-3],dg:Z3,f:48},
 {t:78.05,d:.42,p:[20,62,4],g:[16,53,-235],dp:[-2,0,-6],dg:Z3,f:50},
 {t:83.15,d:.42,p:[30,18,44],g:[23,12,0],dp:[-2,0,-5],dg:Z3,f:48},
 {t:84.45,d:.36,p:[-8,42,62],g:[18,28,-8],dp:[2,2,2],dg:Z3,f:52},
 {t:86.05,d:.34,p:[50,28,54],g:[32,18,0],dp:[-5,0,-6],dg:Z3,f:50},
 {t:87.2,d:.34,p:[26,28,74],g:[23,20,0],dp:[-3,0,-2],dg:Z3,f:50},
 {t:88.2,d:.3,p:[20,17,46],g:[23,12,0],dp:[1,0,-3],dg:Z3,f:48},
 {t:89.1,d:.3,p:[4,38,66],g:[21,25,-4],dp:[4,-4,2],dg:Z3,f:50},
 {t:91.7,d:.4,p:[42,28,70],g:[27,20,0],dp:[-4,-2,-4],dg:Z3,f:50},
 {t:92.86,d:.2,p:[14,24,58],g:[25,19,0],dp:[2,0,-3],dg:Z3,f:50},
 {t:93.68,d:.2,p:[42,14,50],g:[27,19,0],dp:[-2,0,-4],dg:Z3,f:52},
 {t:94.58,d:.2,p:[22,20,44],g:[26,19,0],dp:[1,0,-4],dg:Z3,f:54},
 {t:95.66,d:.18,p:[34,34,104],g:[25,24,0],dp:[0,3,8],dg:Z3,f:54},
 {t:98.35,d:.42,p:[-34,36,54],g:[-38,28,6],dp:[-3,0,-6],dg:Z3,f:46},
 {t:102.0,d:.7,p:[2,70,96],g:[-34,8,-24],dp:[-4,2,4],dg:Z3,f:52},
 {t:103.5,d:.46,p:[40,86,104],g:[30,4,-18],dp:[-4,-2,-2],dg:Z3,f:52},
 {t:105.7,d:.5,p:[8,52,86],g:[30,14,-10],dp:[4,-2,-4],dg:Z3,f:52},
 {t:108.0,d:.6,p:[31,66,74],g:[31,6,-10],dp:[0,-6,-6],dg:Z3,f:50},
 {t:109.75,d:.9,p:[31,45,50],g:[31,31,17],dp:[1,0,-3],dg:Z3,f:42},
 {t:113.0,d:1.6,p:[24,43,45],g:[31,33,18],dp:[-3,1,2],dg:Z3,f:42},
 {t:117.4,d:1.3,...HOME,dp:Z3,dg:Z3},
];
const Q=(s,i)=>s.charCodeAt(i);
// ---- how far the line has moved
const PHK=[[70.6,0],[78.0,9.25],[86.95,9.25],[89.15,11.6],[89.85,9.25],[91.8,11.7],[92.88,13.7],[93.7,16.6],[94.6,22],[95.7,31]];
const phi=t=>{if(t<=PHK[0][0])return 0;for(let i=1;i<PHK.length;i++)if(t<PHK[i][0]){const[a,b]=PHK[i-1],[c,d]=PHK[i];return lp(b,d,(t-a)/(c-a))}return 31};
const RDP=[MX-12.2,PY+AH+13,3],FNP=[MX-11.8,PY+13,0],OUT=[MX+3,PY+4,9];
function tokAt(q){ // place on the line: waiting, being read, being done, delivered
 if(q<0){const u=-q;return{p:[RDP[0]-u*2.6,RDP[1]+u*5.6,RDP[2]-u*11],k:.62*cl((9-u)/2),r:0}}
 if(q<1)return{p:[RDP[0],RDP[1]+Math.sin(q*6.28)*.5,RDP[2]],k:.62,r:0};
 if(q<1.3){const e=(q-1)/.3;return{p:[lp(RDP[0],FNP[0],e),lp(RDP[1],FNP[1],e*e),lp(RDP[2],FNP[2],e)],k:.62*(1-.8*e*e),r:e*2}}
 if(q<2)return null;
 const e=(q-2);return{p:[OUT[0]+e*3,Math.max(PY+2.6,OUT[1]+Math.sin(Math.min(1,e*2)*3.14)*4-e*2),OUT[2]+e*22],k:.55*back(cl(e*6))*cl((1.5-e)*4),r:e*4}}
const OPS=['+','×','−','÷'];
// ---- one machine at work, seen from outside
function eyeTo(cn,x,y,z,open=1){const o=cn.eye.getWorldPosition(V(0,0,0)),d=V(x,y,z).sub(o);cn.look(Math.atan2(d.x,d.z),-Math.atan2(d.y,Math.hypot(d.x,d.z)),open)}
const T3=(m,x,y,z)=>V(x,y,z);
function manWork(m,dk,u,t,o={}){const hp=dk.beads(u);const L=o.row??0;const pap=V(-9.8,17.4,18.2-L*3.4);
 m.arm(0,o.r||hp.clone().add(V(0,0,-.3)));m.arm(1,o.l||pap,V(-1,-.5,-.2));
 m.face(o.eyes||'open',o.yaw??(.12+hp.x*.018),o.pit??.24,o.px??(hp.x*.03),o.py??-.35,o.bro??0,o.mth??0);m.b.position.y=o.by??Math.sin(t*2.4)*.08;m.fz.position.y=7.9+(o.fy||0);m.fz.rotation.z=o.fr||0;m.ts.rotation.y=.7+Math.sin(t*2)*.12+(o.tr||0);return hp}
const setPile=(n,t)=>{for(let i=0;i<90;i++){const k=cl((n-i)*.7),ok=i<n;put(pile,i,ok,16.2+(rnd(i,3)-.5)*1.3,16.6+i*.34+(1-k)*16,11.5+(rnd(i,4)-.5)*1.2,1,1,1,0,(rnd(i,5)-.5)*.35,0)}pile.instanceMatrix.needsUpdate=true};
const dust=(t,T0,x,y,z,r,n=26,k=1)=>{const u=t-T0;if(u<0||u>.9)return;for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i)*.2,e=1-Math.pow(1-u/.9,3);puff(x+Math.sin(a)*r*(.7+e*.6),y+1+e*3*rnd(i,2),z+Math.cos(a)*r*(.7+e*.6),k*(2.4+1.8*rnd(i,1))*(1-u/.9),-1,rnd(i,3))}};
const steam=(t,x,y,z,n,k,hot=-1,sp=20)=>{for(let i=0;i<n;i++){const u=(t*1.1+rnd(i,71))%1;puff(x+(rnd(i,72)-.5)*7+u*5,y+u*sp,z+(rnd(i,73)-.5)*6,k*(1+2.2*u)*(1-u*u),hot<0?-1:hot*(1-u*1.3),rnd(i,74))}};
const flash=(t,T0,p,r,k=.34)=>{if(between(t,T0,T0+k))star(V(...p),r*(1-(t-T0)/k*.8),Math.round(t*FPS),15)};
// blocks that arrive from above
const drop=(b,t,T0,x,y,z,H=70)=>{b.g.visible=t>T0-.42;b.g.position.set(x,y+(t<T0?land(t,T0,.42,H):0),z);b.g.rotation.set(0,0,0);b.sq(t>T0?.22*Math.exp(-(t-T0)*9)*Math.cos((t-T0)*26):0);dust(t,T0,x,Math.max(0,y-1),z,9)};
const HOT=(v)=>{for(const b of[AL,CN,CA,PR])b.heat(v)};
const BOOM=95.72;
function burst(b,t,i,x,y,z){const u=t-BOOM;b.g.visible=true;b.sq(0);if(u<=0){b.g.position.set(x,y,z);b.g.rotation.set(0,0,0);return}const a=i*1.7+.5,vx=Math.cos(a)*46+(i-1.5)*8,vz=24+Math.sin(a)*18,vy=78+14*i;b.g.position.set(x+vx*u,Math.max(2,y+vy*u-75*u*u),z+vz*u);b.g.rotation.set(u*(3+i),u*(2+i*.7),u*(4-i))}
let HANDP=V(0,0,0),HEADP=V(0,0,0);
function state(t0){
 const{s:t}=rwAt(t0),c=camAt(K,t0);puffL.length=0;aN=0;qbReset();let sh=0;const shk=(a,k,d=7)=>{if(t0>=a)sh+=k*Math.exp(-(t0-a)*d)};
 for(const[a,k]of[[33.1,1.1],[36.12,2.2],[37.2,.8],[57.42,.7],[86.42,.6],[95.72,4],[14.75,.6],[19.25,.6],[21.2,.6],[111.95,.3]])shk(a,k);
 if(between(t0,91.9,95.72))sh+=.9*Math.pow((t0-91.9)/3.8,2);if(between(t0,25.0,26.1))sh+=1.0;
 cam.position.set(c.p[0]+sh*Math.sin(t0*71)*.8,c.p[1]+sh*Math.sin(t0*83+1)*.8,c.p[2]);cam.fov=c.f;cam.updateProjectionMatrix();cam.lookAt(c.g[0]+sh*.4*Math.sin(t0*59),c.g[1],c.g[2]);cam.updateMatrixWorld();
 U.time.value=t0>112?t0-DUR:t0;
 cloth.forEach((g,i)=>{g.rotation.x=.22*Math.sin(t0*6.283*9/DUR*2+i*.9)+.08});
 // ---- who is on stage
 const A2=t0>=13.0&&t0<27.5,A3=t0>=32.0&&t0<98.42,OTH=between(t0,101.9,104.0),EI=between(t0,103.4,110.4);
 HQ.visible=true;PED.visible=!(t0>=103.4&&t0<112.6)||t0>=117.0;for(const g of CLG)g.g.visible=OTH;for(const m of M8)m.g.visible=false;CP.visible=false;HN.visible=false;TU.visible=false;LV.visible=between(t0,41.3,51.1);for(const w of webs)w.visible=false;FN.visible=false;for(const b of TW)b.g.visible=false;
 for(const b of[AL,CN,CA,PR])b.g.visible=false;RM.visible=t0>=35.5&&t0<117.3;HOT(0);
 // ================= the man
 const u0=t0*500/DUR;let done=0,hl=0,pileN=6,mw={};
 if(between(t0,2.1,7.3)){hl=t0<6.5?0:1;done=t0<6.25?0:1;mw={row:t0<6.5?0:lp(0,1,ss(6.5,6.8,t0)),yaw:t0<4.8||t0>6?-.35:.15,pit:.4,px:t0<4.8||t0>6?-.3:.1}}
 else if(between(t0,7.3,8.22)){done=1;hl=1;mw={eyes:'open',bro:.5,mth:.25,pit:.06,yaw:.05+.12*Math.sin(t0*9),py:-.1,px:0,by:Math.abs(Math.sin(t0*11))*.35}}
 else if(between(t0,8.22,9.6)){done=1;hl=1;pileN=lp(6,84,ss(8.4,9.35,t0));mw={eyes:'tired',bro:-.6,pit:.16,yaw:.2,by:-.3};const p=V(-38,36,8);}
 else if(between(t0,22.4,27.5)){const w=ss(24.7,25.1,t);mw={eyes:t>24.6?'wide':'open',yaw:lp(.1,.7,ss(22.6,23,t)),pit:lp(.2,-.45,ss(22.6,23,t)),bro:w,mth:w*1.4,r:w>.05?V(7,34+Math.sin(t*30)*1.5,8):null,l:w>.05?V(-7,34+Math.sin(t*30+1)*1.5,8):null,fy:w*(1.5+Math.sin(t*22)*.6)}}
 else if(between(t0,51.0,56.8)){const k=ss(51.7,52.1,t0),tap=Math.max(0,Math.sin(t0*14)),lf=ss(54.8,55.0,t0)-ss(55.6,55.72,t0);mw={r:k>.02?V(lp(8,5.8,k),lp(20,34.6,k),lp(14,2.2+tap*.9,k)):null,yaw:-.12,pit:-.06,px:-.25,py:.45,bro:.6,mth:.12,fy:lf*8,fr:lf*.25};done=2;hl=2}
 else if(between(t0,61.0,68.3)){done=2;hl=2;const rd=t0<64.25,sh2=t0>66.3;mw=sh2?{r:V(12,25.5+Math.sin(t0*5)*.4,11),l:V(-12,25.5+Math.sin(t0*5)*.4,11),yaw:.12*Math.sin(t0*3),pit:.02,bro:.9,mth:.2,py:0,px:0,by:.5*ss(66.35,66.6,t0)}:rd?{yaw:-.42,pit:.42,px:-.35,row:2,r:V(9,19.4,14.4)}:{eyes:'shut',yaw:.1,pit:.25,row:2}}
 else if(between(t0,98.3,101.9)){const st=t0<101.55?1:0;mw={eyes:'wide',bro:-.8,mth:st?.9:.5,yaw:st*.3*Math.sin(t0*17),pit:.12+st*.08*Math.sin(t0*23),by:st*.6*Math.abs(Math.sin(t0*19)),px:.3*Math.sin(t0*14),fy:st*(1.2+1.2*Math.abs(Math.sin(t0*12))),fr:.12*Math.sin(t0*15),tr:t0*9}}
 let ub=u0;if(between(t0,61.0,64.25))ub=Math.floor(61.6*500/DUR)+.05;if(between(t0,66.3,68.4))ub=279.05;if(between(t0,98.3,101.9))ub=u0+Math.min(t0,101.55)*16-1500>0?(Math.min(t0,101.55)-98)*22:0;if(between(t0,7.3,8.22))ub=u0*2.2;
 const hp=manWork(MN,DK,ub,t0,mw);HANDP=hp.clone().add(MP);HEADP=V(-38,34,1);paper(done,hl);setPile(pileN,t0);
 if(between(t0,98.9,102.6)){const k=ss(98.9,101.2,t0)*(1-.5*ss(101.7,102.6,t0));steam(t0,-38,42,0,14,1.4*k);if(between(t0,100.6,101.75)){for(let i=0;i<10;i++){const u=(t0*1.9+rnd(i,7))%1;puff(-38+(rnd(i,1)-.5)*7,43+u*8,(rnd(i,2)-.5)*5,1.7*(1-u)*ss(100.6,101.1,t0),1.05-u*.7,rnd(i,4))}}}
 // ================= the empty spot
 if(between(t0,9.0,13.7)){const y=17+Math.sin(t0*3)*1.2;qb('؟','p',MX+4,y,0,1.9*back(cl((t0-9.35)/.4)),t0*1.6);flash(t0,9.5,[MX+4,18,0],12)}
 // ================= one block per question
 if(A2){const Y=i=>PY+i*13.6;const TI=i=>i===0?14.75:i===1?19.25:i===2?21.2:22.95+(i-3)*.118;const F0=24.72;
  TW.forEach((b,i)=>{const T0=TI(i);if(t<T0-.42)return;b.g.visible=true;let x=MX+(i?(rnd(i,3)-.5)*1.6:0),y=Y(i),z=(i?(rnd(i,4)-.5)*1.6:0),rz=0,rx=0,ry=(i?(rnd(i,5)-.5)*.16:0);if(t<T0)y+=land(t,T0,.42,i>2?46:60);
   const up=cl((t-22.9)/1.9),wob=Math.sin(t*3.6)*.0028*up*i*i*.5;x-=wob;
   if(t>F0){const u=t-F0,th=Math.min(1.5,.10*u+.42*u*u+.12*u*u*u)*(i/19*.35+.75),y6=y+6.5,ch=Math.sin(th),k=i<1?0:1;const h=y6;x=MX-ch*h*k-k*u*u*i*1.1;y=(Math.cos(th)*h-6.5)-k*Math.max(0,u-.55)*34*rnd(i,8);z+=k*u*u*(rnd(i,6)-.35)*34;rz=k*(th*1.0+u*u*(rnd(i,7)-.3)*2.4);rx=k*u*u*(rnd(i,9)-.5)*3;if(x>-82&&y<1)y=1+Math.abs(Math.sin(u*9+i))*4}
   b.g.position.set(x,y,z);b.g.rotation.set(rx,ry,rz);b.sq(t>T0&&t<F0?.2*Math.exp(-(t-T0)*10)*Math.cos((t-T0)*28):0);if(i<3||i%3===0)dust(t,T0,x,y-1,z,8,14,.8)});
  show(TW[0],t>17.3&&t<18.3?SC.happy:SC.sign('+'));
  // 5 and 3 in, 8 out
  FN.visible=between(t,14.3,18.95);FN.position.set(MX,PY+13.4+(t<14.75?land(t,14.75,.42,60):0),0);FN.scale.setScalar(1-ss(18.7,18.95,t));
  for(const[ch,co,T0,dx]of[['5','o',16.1,-16],['3','b',16.5,16]]){const u=(t-T0)/.5;if(u>-1.2&&u<1){const e=cl(u);const p=arcP([MX+dx,30,8],[MX,PY+17,0],e,12);qb(ch,co,p.x,p.y,p.z,(u<0?back(cl((u+1.2)/.5)):1)*lp(.85,.45,e*e),e*3)}}
  if(between(t,17.36,18.6)){const e=cl((t-17.36)/.45);qb('8','g',MX+2,lp(PY+4,11,Math.sin(e*2.2))-(e>=1?0:0),lp(8,15,back(e)),.78*back(e),.3*Math.sin(t*4));flash(t,17.42,[MX,14,12],13)}}
 // ================= the machine
 if(A3){
  const cx=MX+15.8;
  if(t0<43.2||t0<51.2||1){
   drop(AL,t,33.12,MX,PY,0);if(t0>36.7)drop(CN,t,37.2,MX,PY+AH+.6,0);
   if(t0>56.3)drop(CA,t,57.42,cx,PY,1);if(t0>85.9)drop(PR,t,86.42,cx,PY+10.8,1);}
  // the page
  if(t0<38.98)page('A',P1,between(t,37.8,39)?0:-1);
  if(between(t0,35.5,117)){const T0=36.12,y=t<T0?land(t,T0,.62,330):Math.abs(Math.sin((t-T0)*14))*Math.exp(-(t-T0)*7)*4;RM.position.y=y;if(between(t,T0,T0+1)){for(let i=0;i<26;i++){const u=(t-T0),a=i/26*6.283,e=1-Math.pow(1-cl(u),3);puff(RMX+Math.sin(a)*66*(.8+e*.4),4+e*14*rnd(i,1),RMZ+20+Math.cos(a)*24*(.8+e*.5),(9+7*rnd(i,2))*(1-u),-1,rnd(i,3))}}}
  if(between(t0,38.98,43.1)){const f=Math.floor((t-40.36)/.09),P=t<40.36?P1:t<40.95?[...'0123'].map((q,i)=>OPS[(f+i)%4]+' '+(f*7+i*3)%10+' '+OPS[(f*3+i)%4]):P2;page(t<40.36?'A':t<40.95?'f'+f:'B',P,t>41.0?0:-1);if(between(t,40.36,40.95))RM.scale.y=1;}
  if(between(t0,43.1,76.9))page('B',P2,Math.floor(Math.max(0,phi(t)))%4);
  const o=t0; // ---- faces and eyes by scene
  if(o<36.72){const k=t<33.55?-1:Math.floor((t-33.55)/.36);show(AL,k<0?SC.dots(2):SC.sign(OPS[k%4],['#fff','#ffd34d','#8fd0ff','#7dffb0'][k%4]));if(k>=0&&t<35)AL.sq(.10*Math.exp(-((t-33.55)%.36)*14))}
  else if(o<43.15){const rd=t<38.2,ph=t>41.45?Math.floor((t-41.45)/.5):-1;show(AL,t<38.3?SC.awake(0):t<39.1?SC.sign('+'):ph>=0?(ph%2?SC.happy:SC.sign(OPS[(ph>>1)+2&3])):SC.dots(Math.floor(t*4)%3));show(CN,t<37.7?SC.awake(0):t<38.3?SC.sign('5 + 3','#ffd34d'):t<39.1?SC.sign('+','#ffd34d'):t<41.0?SC.dots(Math.floor(t*4)%3):ph>=0?SC.sign(P2[(ph>>1)%4],'#ffd34d'):SC.sign('9 − 4','#ffd34d'));
   if(t<37.75)CN.look(.2*Math.sin(t*5),0,1);else if(t<38.2)eyeTo(CN,RMX,70,-235);else if(t<39)CN.look(-.2,.6,1);else if(t<41.4)eyeTo(CN,RMX,70,-235);else CN.look(.25*Math.sin(t*4),-.05,1);
   if(between(t,38.28,38.75)){const e=(t-38.28)/.4;qb('+','y',MX-12,lp(PY+AH+8,PY+13,cl(e)**2),3,.6*back(cl((t-38.28)/.12))*(1-.6*cl(e)),0)}if(t>38.3&&t<39)AL.sq(.14*Math.exp(-(t-38.62)*(t>38.62?9:0)))*(t>38.62);
   if(between(t,41.5,43)){const q=(t-41.5)%.5;if(q<.45)qb(String([5,35,36][Math.floor((t-41.5)/.5)%3]),'g',MX+3+q*4,PY+5+Math.sin(q*7)*4,9+q*18,.5*back(cl(q*7)))}}
  else if(o<51.2){ // slow
   LVa.rotation.z=lp(.75,-.75,io(cl((t-43.36)/.25)));flash(t,43.62,[MX+14,17,14],10);
   const sl=t>47;show(AL,t<43.6?SC.awake(1):t<45.6?SC.dots(Math.floor(t*4)%3):t<45.95?SC.sign('9 − 4'):t<46.95?SC.sign('= 5','#7dffb0'):SC.sleep(Math.floor(t*2)%3));show(CN,t<47?SC.dots(Math.floor(t*3)%3):SC.sleep(Math.floor(t*2+1)%3));if(t<47)eyeTo(CN,TRX,6,-90);else CN.look(.2,.25,.25+.12*Math.sin(t*2));
   for(let i=0;i<3;i++){webs[i].visible=t>47.2+i*.25;webs[i].scale.setScalar([1,.9,.75][i]*ss(47.2+i*.25,48+i*.25,t))}
   if(between(t,45.62,46.95)){const e=(t-45.95);if(e>0){qb('5','g',MX+3,PY+3.5+Math.sin(cl(e*3)*2.6)*5,9+cl(e*3)*5,.62*back(cl(e*5)),.2);flash(t,45.97,[MX,12,10],11)}}
   TU.visible=true;const z=t<47?lp(-104,-97,(t-43.9)/3.1):lp(-97,-88,(t-47)/2.72);TU.position.set(TRX,1.55+Math.abs(Math.sin(t*5))*.15,z);TU.rotation.z=.05*Math.sin(t*5);TUp.hd.rotation.y=.25*Math.sin(t*2.2);TUp.legs.forEach((l,i)=>{l.rotation.x=.55*Math.sin(t*7+(i===0||i===3?0:3.14))});qb('7','o',TRX,1.55+12,z,.92,.06*Math.sin(t*5),.05*Math.sin(t*5))}
  else if(o<61.1){ // a small store
   const n=t<58.4?0:Math.min(4,1+Math.floor((t-58.4)/.32));CA.D.set('c'+n+(t>60.2?Math.floor(t*9)%4:''),(x,w,h)=>{[7,4,9,6].forEach((v,i)=>{const X=(i%2)*w/2+10,Y=(i>>1)*h/2+10;x.fillStyle=i<n?(t>60.2&&Math.floor(t*9)%4===i?'#fff':'#ffd34d'):'#26304e';x.beginPath();x.roundRect(X,Y,w/2-20,h/2-20,18);x.fill();if(i<n)txt(x,String(v),X+w/4-10,Y+h/4-6,`900 ${Math.round(h*.36)}px Mont`,'#241c30')})});
   for(let i=0;i<4;i++){const T0=58.42+i*.32,e=(t-T0+.4)/.4;if(e>0&&e<1){const p=arcP([MX+30,34,20],[cx,PY+11,1],e,10);qb(String([7,4,9,6][i]),'oybt'[i],p.x,p.y,p.z,.7*(1-.4*e),e*3)}}
   show(AL,t<60.2?SC.awake(t>57?1:0):Math.floor(t*6)%2?SC.happy:SC.sign(OPS[Math.floor(t*3)%4]));show(CN,SC.awake(1));CN.look(.7,.35,1);
   if(t>60.1)for(let i=0;i<8;i++){const T0=60.1+i*.15,e=(t-T0)/.3;if(e>0&&e<1){const p=arcP([cx,PY+12,2],[FNP[0],FNP[1]+1,1],e,22);qb(String([7,4,9,6][i%4]),'oybt'[i%4],p.x,p.y,p.z,.55,e*4)}const e2=(t-T0-.3)/.7;if(e2>0&&e2<1)qb(String([5,8,3,2][i%4]),'g',OUT[0]+e2*3,PY+3+Math.abs(Math.sin(e2*6))*5*(1-e2),OUT[2]+e2*24,.55*cl(e2*9)*cl((1-e2)*6),e2*5)}}
  else{ // the line
   CA.D.set('cf',(x,w,h)=>{[7,4,9,6].forEach((v,i)=>{const X=(i%2)*w/2+10,Y=(i>>1)*h/2+10;x.fillStyle='#ffd34d';x.beginPath();x.roundRect(X,Y,w/2-20,h/2-20,18);x.fill();txt(x,String(v),X+w/4-10,Y+h/4-6,`900 ${Math.round(h*.36)}px Mont`,'#241c30')})});
   const ser=t0<70.95;const f=ser?Math.max(0,(t-68.2)/.62):phi(t);const kq=9,hold=between(t,78.0,86.95),gst=t>86.95&&t<89.85;
   if(t<BOOM&&t0>68)for(let k=0;k<40;k++){const q=ser?f-k*2:f-k;if(q>3.5||q<(ser?-6:-6))continue;const a=tokAt(q);if(!a||(t>82.9&&hold&&q>=2)||(gst&&q>=2))continue;const Qk=!ser&&k===kq;let lb=Qk?'؟':String((k%9)+1),co=Qk?'p':'oybt'[k%4];if(!ser&&k>kq)co=gst?'w':t>89.85?'g':co;qb(lb,co,a.p[0],a.p[1]+(hold&&q<0?Math.sin(t*5+k)*.5:0),a.p[2],a.k*(Qk?1.15:1),a.r+(hold?0:.2*Math.sin(t*3+k)))}
   const fr=f-Math.floor(f),inR=ser?Math.floor(f)%2===0:true,inA=ser?!inR:f>1;
   if(t<68.15){show(AL,SC.awake(0));show(CN,SC.awake(0))}
   else if(ser){show(AL,inA?SC.sign(OPS[Math.floor(f/2)%4]):SC.sleep(Math.floor(t*4)%3));show(CN,inR?SC.awake(-1):SC.sleep(Math.floor(t*4)%3));if(inR)eyeTo(CN,...RDP);else CN.look(0,.3,0);AL.sq(inA?.05*Math.sin(fr*12):0)}
   else if(t<83.1||t>89.86){const op=OPS[Math.floor(f)%4],hot=t>92.8;show(AL,hot&&t>94.4?SC.sign('!!!','#ff5a4a'):fr>.75&&!hold?SC.happy:hold?SC.sign('x','#ffd34d'):SC.sign(op));show(CN,hold||between(t,76.95,86.9)?SC.sign('?','#c9a6ff'):hot&&t>94.4?SC.sign('!!!','#ff5a4a'):SC.awake(-1));if(hold)CN.look(-1.1+.2*Math.sin(t*4),.05,1);else eyeTo(CN,...RDP);if(!hold)AL.sq(.07*Math.exp(-((fr+.7)%1)*7))}
   else if(t<86.95){show(AL,SC.dots(Math.floor(t*4)%3));show(CN,SC.sign('?','#c9a6ff'));CN.look(t>84.5?.5*Math.sin(t*3):.0,.35,1)}
   else if(t<88.35){show(AL,SC.dots(Math.floor(t*6)%3));show(CN,SC.awake(-1));eyeTo(CN,...RDP)}
   else if(t0<89.15){show(AL,SC.bad('x = 16'));show(CN,SC.awake(0));CN.look(0,.5,1);AL.sq(.12*Math.exp(-(t-88.36)*8)*Math.cos((t-88.36)*30))}
   else{show(AL,SC.rew(Math.floor(t0*9)%2));show(CN,SC.rew(Math.floor(t0*9)%2));CN.look(-1,0,1)}
   // the page with the question
   if(between(t0,76.9,117)){const y=t<77.7?-1:2;const br=t<80.45?0:t<81.3||t>89.85?1:2;page('C'+br,P3,between(t,77.2,92)?2:Math.floor(f)%6,(x,w,h,R9)=>{x.lineWidth=22;x.lineCap='round';x.lineJoin='round';const ar=(y1,y2,X,col)=>{x.strokeStyle=x.fillStyle=col;x.beginPath();x.moveTo(X-90,y1);x.bezierCurveTo(X+40,y1,X+40,y2,X-90,y2);x.stroke();x.beginPath();x.moveTo(X-150,y2);x.lineTo(X-86,y2-42);x.lineTo(X-86,y2+42);x.fill()};if(br===1)ar(R9*2.55,R9*5.5,930,'#2f9a5a');if(br===2)ar(R9*2.62,R9*3.5,930,'#d63f2f')})}
   // the guesser
   if(t0>85.9){const n=t<86.55?0:Math.min(5,1+Math.floor((t-86.55)/.09));PR.D.set('p'+n+(t>88.35&&t<89.9?'x':''),(x,w,h)=>{const bad=t>88.35&&t<89.9;for(let i=0;i<5;i++){x.fillStyle=i<n?(bad&&i===4?'#ff5a4a':'#7dffb0'):'#26304e';x.beginPath();x.arc(w*(.14+.18*i),h*.26,h*.10,0,7);x.fill()}if(n>4)txt(x,bad?'✗':'↷',w/2,h*.68,`900 ${Math.round(h*.5)}px Mont`,bad?'#ff5a4a':'#ffd34d')});PR.g.visible&&flash(t,86.42,[cx,PY+16,8],10)}
   // too fast
   if(t>91.7&&t0>91.6){const h=ss(92.6,95.6,t);HOT(h*1.15);if(t<BOOM){steam(t,MX,PY+34,0,Math.round(18*h),2.0*h,-1,30);if(t>94)steam(t,MX+6,PY+22,6,10,1.6*(t-94)/1.7,1.0,12)}
    if(t>=BOOM){[[AL,MX,PY,0],[CN,MX,PY+AH+.6,0],[CA,cx,PY,1],[PR,cx,PY+10.8,1]].forEach((q,i)=>burst(q[0],t,i,q[1],q[2],q[3]));flash(t,BOOM,[MX+4,20,4],60,.4);const u=t-BOOM;for(let i=0;i<60;i++){const a=rnd(i,1)*6.283,b=rnd(i,2)*1.4,r=(26+30*rnd(i,3))*(1-Math.pow(1-cl(u/.9),3));puff(MX+4+Math.cos(a)*Math.cos(b)*r,14+Math.sin(b)*r*1.2,Math.sin(a)*Math.cos(b)*r,(4+6*rnd(i,4))*back(cl(u/.12))*(1-.35*cl(u/1.2)),1.1-u*2.2-rnd(i,5)*.3,rnd(i,6))}}}
  }
  // the tape has cleared the table by the time it stops
 }
 // ================= the others come
 if(OTH)CLG.forEach((q,i)=>{manWork(q.m,q.d,t0*5+i*13.3,t0+i,{pit:.22,bro:.2});const T0=102.25+i*.13;q.g.scale.setScalar(.82*back(cl((t0-T0+.2)/.3)));dust(t0,T0,q.g.position.x,0,q.g.position.z+12,14,12)});
 // ================= eight of them
 if(EI){M8.forEach((m,i)=>{const T0=104.0+i*.13;if(t0<T0-.42)return;m.g.visible=t0<109.36+i*.09;const y=t0<T0?land(t0,T0,.42,80):0,e=ss(108.15+i*.09,109.35+i*.09,t0),k=lp(1,.34,e);m.g.position.set(lp(m.x,31+(i%2-.5)*16,e),y+Math.sin(e*3.14)*16+e*4,lp(m.z,-10+(1.5-(i>>1))*9.4,e));m.g.scale.setScalar(k);m.g.rotation.y=e*6.283;dust(t0,T0,m.x,0,m.z,11,16);const f=Math.floor(t0*3.4+i*1.7);show(m.a,t0<105.6?SC.happy:SC.sign(OPS[f&3],['#fff','#ffd34d','#8fd0ff','#7dffb0'][(f+i)&3]));show(m.c,SC.awake(0));m.c.look(.3*Math.sin(t0*3+i),-.1,1);if(t0>105.6&&t0<108.2){for(let j=0;j<3;j++){const q=(t0-105.6)*1.5+i*.17-j*.42;const v=((q%1.26)+1.26)%1.26;if(q>0&&v<1){const p=arcP([31,96,-60],[m.x-11.8,14,m.z],v,14);qb(String((i*3+j*2+Math.floor(q/1.26))%9+1),'oybtr'[(i+j)%5],p.x,p.y,p.z,.62*(1-.5*v*v),v*5)}}m.a.sq(.06*Math.sin(t0*21+i))}})}
 if(between(t0,108.2,118.75)){const ap=back(cl((t0-108.3)/.3)),e=ss(109.7,110.75,t0);CP.visible=true;const F=[31,32.5,18];CP.position.set(31,lp(.4,F[1],e)+Math.sin(e*3.14)*5,lp(-10,F[2],e));CP.scale.setScalar(Math.max(.01,ap*lp(2.3,.40,e)));CP.rotation.set(lp(0,.62,e),lp(0,.18*Math.sin((t0-111)*1.1),e),0);DIE.forEach((d,i)=>{d.visible=t0>109.3+i*.09;d.scale.setScalar(Math.max(.01,back(cl((t0-109.3-i*.09)/.2))));DIM[i].emissiveIntensity=.25+.75*(Math.floor(t0*5+i*1.7)%2)});LD.visible=t0>111.45;LD.position.y=1.5+(t0<111.95?land(t0,111.95,.4,26):0);flash(t0,111.97,[31,34,20],9,.4);if(between(t0,109.2,109.75))flash(t0,109.3,[31,8,-10],30,.4);
  const r=1-ss(110.2,110.8,t0);HN.visible=r<.99;const dir=V(.05,-1,-.10).normalize(),zz=V(0,.1,1).addScaledVector(dir,-V(0,.1,1).dot(dir)).normalize(),xx=dir.clone().cross(zz);HN.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx,dir,zz));HN.position.set(F[0],F[1]-.4,F[2]-1.6).addScaledVector(dir,3.4+r*60)}
 if(t0>=98.42||t0<35)page('D',P3,2);
 qbDone();finish(c,t0>=22.4&&t0<27.4?230:between(t0,35,37)||between(t0,39,41.4)||between(t0,46.9,48.2)||between(t0,49.5,51.2)?230:between(t0,78,83.2)?240:between(t0,101.9,109)?130:80);
}
// ================= ON SCREEN =================
function ring(t,a,b,p,rad){const k=back(cl((t-a)/.2))*cl((b-t)/.1);if(k<=0)return;const[X,Y]=proj(p.x,p.y,p.z);x.save();x.lineWidth=20;x.strokeStyle='#17131f';x.beginPath();x.arc(X,Y,rad*k,0,7);x.stroke();x.lineWidth=11;x.strokeStyle='#ffd53e';x.stroke();x.restore()}
function think(t,a,b,s){const k=back(cl((t-a)/.25))*cl((b-t)/.12);if(k<=0)return;const[hx,hy]=proj(HEADP.x+3,HEADP.y+8,HEADP.z);const X=Math.min(820,hx+260),Y=Math.max(330,hy-190);x.save();x.fillStyle='#fff';x.strokeStyle='#241c30';x.lineWidth=10;for(const[u,r]of[[.12,16],[.32,26]]){x.beginPath();x.arc(lp(hx,X,u),lp(hy,Y,u),r*k,0,7);x.fill();x.stroke()}x.translate(X,Y);x.scale(k,k);const C9=[[-90,10,78],[0,-46,96],[92,8,80],[40,52,78],[-40,54,78]];for(const q of C9){x.beginPath();x.arc(q[0],q[1],q[2],0,7);x.stroke()}for(const q of C9){x.beginPath();x.arc(q[0],q[1],q[2]-3,0,7);x.fill()}x.font='900 170px Mont';x.fillStyle='#d9541f';x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillText(s,0,12);x.restore()}
function zz9(t,a,b,p,s=1){if(t<a||t>b)return;const[X,Y]=proj(p.x,p.y,p.z);for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;x.save();x.globalAlpha=Math.sin(Math.PI*u)*cl((t-a)*5);x.font=`900 ${Math.round((60+60*u)*s)}px Mont`;x.lineWidth=14;x.strokeStyle='#17131f';x.textAlign='center';x.strokeText('z',X+60*u+20,Y-190*u-30);x.fillStyle='#8fd0ff';x.fillText('z',X+60*u+20,Y-190*u-30);x.restore()}}
function arrow(t,a,b,P9,Q9){const e=ss(a,a+.35,t)*1,k=cl((b-t)/.1);if(t<a||k<=0)return;const A=proj(P9.x,P9.y,P9.z),B=proj(Q9.x,Q9.y,Q9.z),mx=(A[0]+B[0])/2,my=Math.min(A[1],B[1])-190;x.save();x.globalAlpha=k;x.lineCap='round';for(const[w,c]of[[30,'#17131f'],[17,'#ffd53e']]){x.lineWidth=w;x.strokeStyle=x.fillStyle=c;x.beginPath();let q=null;for(let i=0;i<=24;i++){const u=i/24*e*.94,X=(1-u)*(1-u)*A[0]+2*u*(1-u)*mx+u*u*B[0],Y=(1-u)*(1-u)*A[1]+2*u*(1-u)*my+u*u*B[1];i?x.lineTo(X,Y):x.moveTo(X,Y);if(i===22)q=[X,Y];if(i===24&&q){x.stroke();const g=Math.atan2(Y-q[1],X-q[0]);x.save();x.translate(X,Y);x.rotate(g);x.beginPath();const s=w>20?52:40;x.moveTo(s*.8,0);x.lineTo(-s*.4,-s*.7);x.lineTo(-s*.4,s*.7);x.fill();x.restore()}}}x.restore()}
function word1613(t,a,b){const k=back(cl((t-a)/.25))*cl((b-t)/.15);if(k<=0)return;x.save();x.translate(W/2,330);x.scale(k,k);x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect(-452,-138,908,300,40);x.fill();x.fillStyle='#fff6e2';x.strokeStyle='#17131f';x.lineWidth=10;x.beginPath();x.roundRect(-460,-150,920,300,40);x.fill();x.stroke();x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillStyle='#17131f';x.font='900 136px Mont';x.fillText('COMPUTER',0,-52,850);x.fillStyle='#d63f2f';x.font='900 92px Mont';if(t>117.35){const q=back(cl((t-117.35)/.2));x.save();x.translate(0,72);x.scale(q,q);x.fillText('1613',-90,0);x.font='92px Bukra';x.fillText('= ؟',150,2);x.restore()}x.restore()}
function hud(t){
 if(between(t,11.9,13.6)){const k=back(cl((t-11.9)/.2))*cl((13.6-t)/.1),n=Math.pow(10,9*ss(11.95,12.85,t));num('×'+fmt(n),300,Math.max(1,(n>1e8?118:132)*k))}
 name9(t,33.55,35.0,'ALU',120);name9(t,36.2,37.0,'RAM',120);name9(t,37.35,39.0,'Control Unit',92);name9(t,57.5,60.1,'Cache',110);name9(t,73.0,76.8,'Pipelining',104);name9(t,78.5,83.1,'if (x > 10)',100);name9(t,86.45,88.3,'Branch Predictor',84);name9(t,91.95,93.08,'Clock',110);name9(t,104.6,107.9,'Multi-Core',104);name9(t,113.68,115.9,'CPU',140);
 if(between(t,23.0,25.3))num(String(Math.min(20,3+Math.max(0,Math.floor((t-22.95)/.118)+1))),300,190*(1+.08*Math.sin(t*50)));
 ring(t,29.4,30.12,HANDP,190);ring(t,30.3,30.98,V(-52.5,17,14.2),265);
 arrow(t,31.08,32.15,V(-51,18,18),HANDP);
 if(between(t,47.3,48.1))num('×300',300,190*back(cl((t-47.3)/.2)),'#ff5a4a');
 think(t,53.2,54.95,'7');if(between(t,54.95,55.65)){const e=(t-54.95)/.6;}
 zz9(t,63.4,64.25,V(-29,21,14.4),1.2);zz9(t,65.1,66.2,V(-36,36,6),1.1);
 if(between(t,68.4,70.95)){const f=(t-68.2)/.62,r=Math.floor(f)%2===0;zz9(t,68.4,70.95,r?V(MX+6,PY+12,8):V(MX+5,PY+AH+14,7),1.1)}
 if(between(t,75.2,76.8))num('2 / 2',1560,140*(1+.08*Math.exp(-((t-75.2)%.8)*8)),'#7dffb0');
 if(between(t,84.55,86.05)){const k=back(cl((t-84.55)/.2))*cl((86.05-t)/.1);if(k>0)num('؟',330,300*k)}
 cross(t,86.12,86.7,W/2,330,250);
 if(between(t,92.0,95.7)){const g=t<92.88?lp(1,1.6,ss(92,92.8,t)):t<93.69?lp(1.6,2.8,ss(92.88,93.1,t)):t<94.6?lp(2.8,4.4,ss(93.69,93.9,t)):lp(4.4,6.2,ss(94.6,95.6,t));num(g.toFixed(1)+' GHz',t<93.1?1570:250,140*(1+.05*Math.sin(t*40)*ss(92.8,95,t)),g>4?'#ff5a4a':g>2.4?'#ff9d2e':YL)}
 if(between(t,102.6,103.5)){}
 if(between(t,104.0,105.7))num('×'+Math.min(8,Math.max(1,Math.floor((t-104.0)/.13)+1)),1570,170,YL);
 word1613(t,116.08,119.1);
}
window.frame=function(f){const T9=f/FPS;state(T9);const rew=rwAt(T9).k;fin.uniforms.uRew.value=rew;fin.uniforms.uF.value=f;fin.uniforms.uFog.value=.8;
 r.setRenderTarget(RT);r.clear();r.render(scene,cam);pass(bright,b1);blur.uniforms.a.value=b1.texture;blur.uniforms.d.value.set(1.3/270,0);pass(blur,b2);blur.uniforms.a.value=b2.texture;blur.uniforms.d.value.set(0,1.3/480);pass(blur,b1);pass(fin,null);
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(r.domElement,0,0);
 hud(T9);
 if(rew>0){x.save();x.globalAlpha=(rew>.5?1:rew*2)*(Math.floor(f/5)%3===2?.55:1);x.fillStyle='#fff';x.shadowColor='#0008';x.shadowBlur=14;for(const k of[0,1]){x.beginPath();x.moveTo(90+k*92,330);x.lineTo(182+k*92,274);x.lineTo(182+k*92,386);x.fill()}x.restore()}
 const i=words.findLastIndex(w=>w[0]<=T9+.02);if(i>=0){const w=words[i],end=(words[i+1]?.[0])??w[0]+w[1]+.3;if(T9<Math.min(end,w[0]+w[1]+.5)){const n=Math.round((T9-w[0])*FPS),k=[.72,1.05,1.12,1.07,1.02][Math.max(0,n)]??1;x.save();x.translate(W/2,H*.717);x.scale(k,k);x.font='104px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.45)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeStyle='#17131f';x.lineWidth=22;x.strokeText(w[2],0,0);x.shadowColor='transparent';x.fillStyle='#fff';x.fillText(w[2],0,0);x.restore()}}
 x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore();
};
window.ready=true;
