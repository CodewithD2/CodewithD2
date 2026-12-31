// ================= TIMELINE =================
const DUR=119.9333;window.DUR=DUR;const Z3=[0,0,0];
const S0={p:[6,25.5,25],g:[.4,24,0],f:50},DG={p:[126,50,-40],g:[0,24,-6],f:57};
const K=[
 {t:-1,d:.01,p:[5.4,25.4,24],g:[.4,24,0],dp:[-1.4,-.6,-5],dg:[-.3,0,0],f:50},
 {t:2.1,d:.4,p:[66,34,12],g:[4,22,-24],dp:[-8,-2,-4],dg:[0,1,-2],f:46},
 {t:4.15,d:.34,p:[4,24,.8],g:[0,18.6,26],dp:[-3,-1,0],dg:Z3,f:86},
 {t:6.05,d:.42,...DG,dp:[-10,-4,4],dg:[0,-1,0]},
 {t:7.62,d:.4,p:[24,33,6],g:[0,29,-34],dp:[-3,0,-6],dg:Z3,f:42},
 {t:9.05,d:.42,p:[64,46,98],g:[2,24,14],dp:[-16,-6,-8],dg:Z3,f:46},
 {t:12.45,d:.4,p:[26,31,8],g:[0,26,-34],dp:[-3,0,-5],dg:[0,2,0],f:44},
 {t:14.4,d:.3,p:[-22,33,6],g:[0,30,-34],dp:[4,0,-6],dg:[0,1,0],f:40},
 {t:16.3,d:.34,p:[14,33,-2],g:[0,33,-34],dp:[-2,0,-4],dg:Z3,f:42},
 {t:18.4,d:.36,p:[20,24,84],g:[0,17.5,26],dp:[-8,0,-16],dg:Z3,f:44},
 {t:19.95,d:.36,p:[19,29,-27],g:[-.5,24,0],dp:[-3,0,6],dg:Z3,f:44},
 {t:23.45,d:.34,p:[22,28,82],g:[0,24,26],dp:[-7,0,-8],dg:Z3,f:46},
 {t:25.75,d:.4,...DG,dp:[-8,-3,4],dg:[0,-1,0]},
 {t:28.7,d:.4,p:[31,33,-38],g:[0,24,-1],dp:[-4,-2,5],dg:Z3,f:44},
 {t:31.7,d:.42,...DG,dp:[-6,-2,3],dg:[0,-1,0]},
 {t:33.95,d:.3,p:[14,23,80],g:[0,17.5,26],dp:[-4,0,-6],dg:Z3,f:46},
 {t:34.72,d:.34,p:[62,33,14],g:[2,23,-20],dp:[-6,0,-2],dg:Z3,f:46},
 {t:35.95,d:.3,p:[-14,27,80],g:[0,24,26],dp:[4,0,-6],dg:Z3,f:46},
 {t:36.92,d:.36,p:[62,34,-26],g:[0,25,6],dp:[-3,-1,3],dg:Z3,f:50},
 {t:39.8,d:.36,p:[20,24,84],g:[0,17.5,26],dp:[-6,0,-8],dg:Z3,f:46},
 {t:41.85,d:.38,p:[36,32,-52],g:[0,24,-6],dp:[-5,-1,5],dg:Z3,f:46},
 {t:44.9,d:.4,p:[8,28,122],g:[0,25,30],dp:[-3,0,-8],dg:Z3,f:44},
 {t:46.75,d:.4,p:[12,34,132],g:[3,24,30],dp:[-6,0,5],dg:[0,1,0],f:50},
 {t:51.85,d:.3,p:[10,32,130],g:[0,24,28],dp:[-4,2,4],dg:Z3,f:50},
 {t:54.75,d:.4,p:[34,36,88],g:[0,24,26],dp:[-10,-2,-6],dg:Z3,f:48},
 {t:57.2,d:.36,p:[8,30,11],g:[0,25.4,26],dp:[-3,-2,1.5],dg:Z3,f:52},
 {t:60.25,d:.36,p:[1,32,52],g:[0,31,26],dp:[0,-1,5],dg:[0,-1,0],f:46},
 {t:62.5,d:.6,p:[8,28,86],g:[0,24.5,26],dp:[-6,0,-3],dg:Z3,f:46},
 {t:66.45,d:.36,p:[-10,27,84],g:[0,24.5,26],dp:[8,0,-4],dg:Z3,f:46},
 {t:69.25,d:.4,p:[13,30,134],g:[12,25,30],dp:[0,0,-6],dg:Z3,f:50},
 {t:71.4,d:.38,p:[1,35,47],g:[.5,34.4,26],dp:[-1,0,-3],dg:Z3,f:42},
 {t:74.8,d:.38,p:[8,29,74],g:[0,26,26],dp:[-6,0,-6],dg:Z3,f:46},
 {t:76.9,d:.34,p:[1,29,54],g:[0,28,26],dp:[0,0,2],dg:Z3,f:46},
 {t:80.85,d:.4,p:[2,29.6,44],g:[2,29.4,26],dp:[0,0,-1],dg:Z3,f:42},
 {t:83.5,d:.7,p:[6,28,88],g:[0,25,26],dp:[-4,0,-4],dg:Z3,f:46},
 {t:86.45,d:.4,p:[36,32,-54],g:[0,25,-6],dp:[-5,0,3],dg:Z3,f:46},
 {t:88.2,d:.36,p:[12,28,84],g:[0,24.5,26],dp:[-6,0,-4],dg:Z3,f:46},
 {t:90.4,d:.38,p:[48,30,24],g:[2,23,-24],dp:[-5,0,-3],dg:Z3,f:46},
 {t:92.42,d:.32,p:[8,27,80],g:[0,24.5,26],dp:[-4,0,-12],dg:Z3,f:46},
 {t:96.0,d:.34,p:[-10,27,82],g:[0,24.5,26],dp:[8,0,-4],dg:Z3,f:46},
 {t:97.4,d:.42,p:[72,56,-76],g:[0,25,6],dp:[-22,-14,22],dg:[0,2,0],f:44},
 {t:99.1,d:.24,p:[34,37,22],g:[0,25,-26],dp:[-6,-1,-8],dg:Z3,f:44},
 {t:100.75,d:.4,p:[24,45,-34],g:[2,34,6],dp:[-5,-1,8],dg:[2,3,0],f:42},
 {t:102.35,d:.42,p:[46,38,96],g:[6,24,-4],dp:[-6,0,-4],dg:Z3,f:46},
 {t:103.95,d:.4,p:[5,27,70],g:[0,25,8],dp:[-3,0,-6],dg:Z3,f:46},
 {t:105.05,d:.36,p:[20,31,6],g:[0,26,-34],dp:[-3,0,-3],dg:Z3,f:46},
 {t:106.95,d:.4,p:[12,30,122],g:[0,26,24],dp:[-6,0,-4],dg:Z3,f:46},
 {t:109.45,d:.4,p:[-10,29,110],g:[0,26,30],dp:[8,0,-6],dg:Z3,f:46},
 {t:112.45,d:.45,p:[10,28,84],g:[0,25,8],dp:[-6,0,-4],dg:Z3,f:46},
 {t:115.4,d:.8,p:[-12,38,48],g:[-4.2,35,8],dp:[5,1,-10],dg:[-.4,3,0],f:44},
 {t:117.15,d:2.45,p:[-4.6,39.05,12.25],g:[-4.6,39.05,0],dp:Z3,dg:Z3,f:44},
];
// ================= HIS POSES =================
const PV=(a,b,c)=>V(a,b,c),DN=[()=>V(8.6,11.6,2.4),()=>V(-8.6,11.6,2.4)];
function pose(o={}){MN.g.visible=true;MN.g.position.set(o.x||0,o.y||0,o.z??MZ);MN.g.rotation.set(0,o.ry||0,o.rz||0);MN.g.scale.setScalar(1);MN.b.position.set(0,o.by||0,0);MN.arm(0,o.r||DN[0](),o.rp);MN.arm(1,o.l||DN[1](),o.lp);MN.face(o.eyes||'open',o.yaw||0,o.pit||0,o.px||0,o.py||0,o.bro||0,o.mth??.15);MN.fz.position.y=7.9+(o.fy||0);MN.fz.rotation.z=o.fr||0;MN.ts.rotation.y=.7+(o.tr||0);const w=o.walk||0;MN.legs.forEach((L,i)=>L.rotation.x=Math.sin(w+(i?Math.PI:0))*(o.wa??0));MN.g.updateMatrixWorld(true)}
const PA=()=>pose({bro:.3,mth:.2,r:V(9,22,7),l:V(-8.6,11.6,2.4)});          // the first picture: a hand on the vest
const PB=()=>pose({bro:.8,mth:.7,r:V(13,38,3),l:V(-13,38,3),rp:V(1,.2,-.2),lp:V(-1,.2,-.2)}); // arms up
const PC=()=>pose({bro:.4,mth:.3,r:V(7,33,6),l:V(-6,18,6),yaw:.15});          // touching the glasses
const PN9=()=>pose({bro:.5,mth:.6,r:V(12,36,4),rp:V(1,.2,-.2),l:V(-8,17,5)});
const PSM=[-.9,-.55,-.2,.1,.35,.65,.95].map((a,i)=>()=>{pose({yaw:a,x:Math.sin(i*2.1)*1.4,rz:a*.10,bro:.3,mth:.2,r:V(9,22,7)})});
const PNM=[-5,-3,-1.2,.8,2.4,4,5.6].map((a,i)=>()=>pose({x:a,rz:-a*.02,r:V(12,30+3*Math.sin(i*2),4),l:V(-12,30-3*Math.sin(i*2),4)}));
const flash=(t,T0,p,r9,k=.34)=>{if(between(t,T0,T0+k))star(V(...p),r9*(1-(t-T0)/k*.8),Math.round(t*FPS),15)};
const dust=(t,T0,x,y,z,r9,n=22,k=1)=>{const u=t-T0;if(u<0||u>.9)return;for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i)*.2,e=1-Math.pow(1-u/.9,3);puff(x+Math.sin(a)*r9*(.7+e*.6),y+1+e*3*rnd(i,2),z+Math.cos(a)*r9*(.7+e*.6),k*(2+1.6*rnd(i,1))*(1-u/.9),-1,rnd(i,3))}};
const imgP=(x,y,z=MZ)=>V(-x*IZ/-z*1,HY-(y-HY)*IZ/-z,IZ-.3);
const clo=tl=>cloth.forEach((g,i)=>{g.rotation.x=.2*Math.sin(tl*3.1+i*.9)+.08});
capLight=s=>{skyU.uDusk.value=0;sun.intensity=2.75;sun.color.set('#ffe2ae');hemi.intensity=1.35;hemi.color.set('#b9b4f2');hemi.groundColor.set('#c98f7a');if(s){U.time.value=3;clo(3)}sunAt(95,[0,0,-4],SD)};
function state(t){
 if(t>=119.6)return state(t-DUR);
 const c=camAt(K,t);puffL.length=0;aN=0;phN=0;qbReset();let sh=0;for(const[a,k]of[[10.2,.7],[22.72,.9],[30.12,.6],[42.35,.6],[45.84,.5],[53.0,.5],[55.2,.6],[91.75,.6],[98.95,.7],[111.75,.6]])if(t>=a)sh+=k*Math.exp(-(t-a)*7);
 cam.position.set(c.p[0]+sh*Math.sin(t*71)*.7,c.p[1]+sh*Math.sin(t*83+1)*.7,c.p[2]);cam.fov=c.f;cam.near=t>116?.12:.5;cam.updateProjectionMatrix();cam.lookAt(...c.g);cam.updateMatrixWorld();
 const tl=t;U.time.value=tl;clo(tl);
 const loop=t<0,L0=t;
 // ---- light
 const inside=L0<2.3||between(t,4.32,6.26);let nd=ss(102.5,103.3,t)*(1-ss(112.55,113.1,t)),dir=SD;
 if(between(t,12.6,16.4)){const u=(t-12.6)/3.8,a=.5*Math.sin(Math.min(1,u*2.9)*Math.PI)+(t>14.45?(t-14.45)/1.95*12.566:0);dir=[95*Math.cos(a)+85*Math.sin(a),150-(t>14.45?0:50*Math.sin(u*2.9*Math.PI)),85*Math.cos(a)-95*Math.sin(a)];if(t>14.45)nd=.5-.5*Math.cos((t-14.45)/1.95*12.566)}
 const lights=()=>{skyU.uDusk.value=nd;sun.intensity=2.75*(1-.80*nd);sun.color.set('#ffe2ae').lerp(new T.Color('#9fb4ff'),nd*.8);hemi.intensity=1.35*(1-.42*nd);hemi.color.set('#b9b4f2').lerp(new T.Color('#5a68c8'),nd);hemi.groundColor.set('#c98f7a').lerp(new T.Color('#4a4a86'),nd);};
 // ---- what is on stage
 const cam1=L0<98.95,rs=ss(97.6,98.85,t);RIG.visible=cam1&&![[7.8,9.25],[12.62,18.55],[34.86,36.08],[90.6,92.55]].some(q=>between(t,...q));RIG.scale.setScalar(lp(1,.02,rs));RIG.position.set(4.6*rs,(39-24*lp(1,.02,rs))*rs,6*rs);RIG.rotation.set(0,rs*0,0);
 RR.visible=L0<2.3||between(t,4.32,6.26)||between(t,10.6,12.6)||between(t,18.5,20.1);
 const wy=t<9.3?0:90*Math.pow((t-9.3)/.55,2);RB.visible=t<9.85;RB.position.y=wy;
 frW.visible=t>9.7&&t<54.4;frS.visible=t>54.7;frW.position.set(t>53.55?-(t-53.55)*(t-53.55)*260:0,t<10.22?land(t,10.22,.42,80):t>53.55?(t-53.55)*40:0,0);frW.rotation.z=t>53.55?(t-53.55)*2:0;frS.position.y=t<55.2?land(t,55.2,.42,80):0;
 IR.visible=lip.visible=!0;iris(L0<1?lp(.05,.95,back(cl((L0+.3)/.45))):t<22.72?.95:lp(.95,6.2,back(cl((t-22.72)/.35))));
 GLS.visible=t>29.4;const lz=t<36?0:kf(t,[[37.75,0],[38.1,-3.6],[38.55,2.6],[39.0,-3.4],[39.45,-2.2]]);GLS.position.set(0,HY+(t<30.12?land(t,30.12,.6,46):0),-3+lz-(t>37.05?3:0)*ss(37.0,37.2,t));GLS.rotation.y=t<30.12?(30.12-t)*7:0;
 LG.visible=t>36.7;LG.position.set(0,HY,-3+lz-(t<37.1?land(t,37.1,.34,50):0));LG.rotation.z=lz*.5;
 DR.visible=t>42&&t<88.4;{const f=Math.max(0,t-87.45);DR.position.set(f*70,HY+(t<42.35?land(t,42.35,.42,60):0)+f*60-60*f*f,-13.4-f*40);DR.rotation.set(f*4,f*3,f*5);}
 const DK9=[[42.9,0],[43.2,1],[43.62,1],[43.78,0],[44.05,0],[44.1,1],[44.17,0],[44.24,1],[44.31,0],[44.38,1],[44.45,0],[48.72,0],[48.77,1],[48.84,0],[51.02,0],[51.07,1],[51.14,0],[57.0,0],[57.05,1]];let dk=0;for(let i=1;i<DK9.length;i++)if(t>=DK9[i-1][0])dk=t<DK9[i][0]?lp(DK9[i-1][1],DK9[i][1],(t-DK9[i-1][0])/(DK9[i][0]-DK9[i-1][0])):DK9[i][1];door(dk);
 FAN.visible=FB.visible=between(t,91.3,97.6);FAN.position.y=t<91.75?land(t,91.75,.42,70):0;FB.rotation.z=-t*17;dust(t,91.75,0,0,-21,9);
 for(const q of CRD)q.g.visible=false;PAP.visible=false;TL.visible=false;PH.visible=false;HN.visible=false;PIC.visible=!loop&&t>4;PIC.position.z=t>57?.75:0;
 // ================= the picture itself
 const Pn=(k,p,o)=>PIC.set(snap(k,p),o),Lv=(p,o)=>PIC.set(live(p),o);
 const zM=t<35.15?MZ:t<54?lp(MZ,-25,ss(35.2,35.75,t)):MZ;
 const wv=()=>pose({z:zM,bro:.4,mth:.4,r:V(12.5,34+2.2*Math.sin(t*9),4),rp:V(1,.2,-.2)});
 if(t<4){PIC.set(null)}
 else if(t<9.9)Lv(wv,{uGain:.62,uBlur:.003});
 else if(t<16.35){Pn('A',PA,{uDev:kf(t,[[10.5,0],[11.6,.3],[12.6,.42],[16,.75]]),uGain:.7,uBlur:.003});PIC.visible=t>10.0;PIC.position.y=frW.position.y}
 else if(t<22.75){PIC.set(smear('SM',PSM),{uDev:ss(16.4,18.6,t)*.35+.6,uGain:.75,uBlur:.004})}
 else if(t<35.1){const s=t<30.2?0:ss(32.1,33.5,t);Lv(wv,{uBlur:lp(.082,0,s),uGain:lp(1.5,1.08,s)})}
 else if(t<39.8){const bl=t<36.5?.075*ss(35.2,35.75,t):.02*Math.abs(lz+2.2)*1.5+.0;Lv(wv,{uBlur:t<37.75?.075*ss(35.2,35.75,t):Math.min(.075,.033*Math.abs(lz+2.2)),uGain:1.08})}
 else if(t<42.3){const g=ss(40.0,41.5,t);Pn('A2',()=>{pose({z:-25,bro:.8,mth:.3,r:V(9,22,7)})},{uGain:1.08+5*g,uHot:.35*g})}
 else if(t<54.6){PIC.visible=t<53.5&&!between(t,46.9,48.5);PIC.position.y=0;const n9=t<46.9?0:t<49.9?1:2;const fresh=n9===0?ss(44.1,44.5,t):n9===1?ss(48.75,48.95,t):t<50.75?0:ss(51.05,51.2,t);
  const sl=n9===1?land(t,48.62,.3,50):n9===2?(t<50.4?0:land(t,50.98,.3,50)):0;PIC.position.y=t>48.3?sl:0;PIC.visible=PIC.visible&&!(n9===2&&t<50.7);Pn(n9===0?'A':n9===1?'B':'C',n9===0?PA:n9===1?PB:PC,{uDev:fresh,uGain:1.05})}
 else if(t<61.0)Pn('A',PA,{uGrid:1,uNum:1,uOff:1-ss(60.3,60.6,t)}),PIC.visible=t>60.22;
 else if(t<65.55)Pn('A',PA,{uGrid:1,uNum:1,uWipe:t<65.2?0:ss(65.2,65.5,t)*1.01});
 else if(t<69.3)Pn('B',PB,{uGrid:t<66.4?1:1-.6*ss(66.5,67.2,t),uGray:1,uNum:1-ss(66.4,67.3,t),uWipe:1.01*(1-ss(65.6,66.1,t)),uAng:Math.PI*back(cl((t-67.87)/.55))});
 else if(t<77.02)Pn('B',PB,{uAng:Math.PI,uGray:1,uGrid:t<71.6?.35:1,uNum:t<71.5?0:t<75?.62:.62*(1-ss(75,75.2,t)),uBay:ss(75.02,76.4,t)});
 else if(t<86.5)Pn('B',PB,{uAng:Math.PI,uGray:t<84?1:0,uGrid:1-.75*ss(84.3,85.5,t),uFine:ss(84.75,85.5,t),uBay:1,uSel:t<78.08?1:t<79.22?2:t<80.7?3:0,uDem:ss(83.38,84.4,t)});
 else if(t<90.6){const e=cl((t-88.5)/1.75);Pn(t<88.4?'B':'C',t<88.4?PB:PC,{uAng:Math.PI,uRow:t<88.4?-1:e>=1?-1:e,uFine:1,uGrid:t<88.4?.25:0})}
 else if(t<98.95){const cyc=t<93.96?-1:t<95.75?cl((t-94.0)/1.7):t<96.1?-1:((t-96.1)*3.2)%1;const ft=t<96.0?5.2:t<96.3?lp(5.2,.35,(t-96)/.3):.35,fr=t<93.96?Math.floor(t*5)/5:t<96?93.8:Math.floor((t-96.1)*3.2)/3.2+96;Pn('F',()=>{pose({bro:.9,mth:.6,r:V(9,22,7)});FAN.visible=true;FAN.position.y=0},{uAng:Math.PI,uFan:1,uFA:-fr*17,uFT:-ft,uRow:cyc>=1?-1:cyc,uGain:1.05});FAN.visible=FB.visible=between(t,91.3,97.6);FAN.position.y=t<91.75?land(t,91.75,.42,70):0}
 // ================= the man, for real
 let m={};const br=Math.sin(t*2.4)*.08;
 if(t<4.1){const u=cl((t-1.9)/1.6);m={x:lp(-46,0,u),ry:u<1?lp(1.35,.0,ss(.86,1,u)):0,walk:t*11,wa:u<1?.55*(1-ss(.9,1,u)):0,by:u<1?Math.abs(Math.sin(t*11))*.5:br,bro:.3,mth:.2,r:u<1?V(8.6,13,2.4+4*Math.sin(t*11)):null,l:u<1?V(-8.6,13,2.4-4*Math.sin(t*11)):null}}
 else if(t<9.9)m=null;
 else if(t<16.35){const ti=t>14.45;m={eyes:ti?'tired':'open',bro:ti?-.5:.3,mth:ti&&t>15.2?.2+.9*Math.sin(cl((t-15.2)/.9)*3.14):.2,r:V(9,22,7),by:br-(ti?.4:0),px:ti?.25*Math.sin(t*3):0,py:ti?-.2:0}}
 else if(t<20){const s=between(t,16.9,18.6);m={eyes:t<16.9?'tired':'shut',yaw:s?.75*Math.sin((t-16.9)*15):0,rz:s?.05*Math.sin((t-16.9)*15):0,bro:-.6,mth:.4,r:V(9,22,7),tr:s?Math.sin(t*15)*1.2:0}}
 else if(t<34.7)m=null;
 else if(t<36.4){const w=between(t,35.15,35.8);m={z:zM,walk:(t-35.15)*9.6,wa:w?.6:0,by:w?Math.abs(Math.sin((t-35.15)*9.6))*.6:br,bro:.6,mth:.3}}
 else if(t<41)m={z:zM,bro:.3,mth:.2,r:V(9,22,7),by:br};
 else if(t<47)m={z:zM,bro:.4,r:V(9,22,7),by:br};
 else if(t<69.2)m={bro:.4,r:t<65?V(9,22,7):V(13,38,3),l:t<65?null:V(-13,38,3),by:br};
 else if(t<71.6){const p9=ss(69.7,70.0,t);m={x:32,z:32,bro:t>70.5?-.6:.4,yaw:lp(-.65,-.55,p9),px:-.45,py:.05,eyes:t>70.5?'wide':'open',mth:t>70.5?.6:.2,r:V(lp(8.6,8.4,p9),lp(11.6,36.5+Math.sin(t*12)*.5,p9),lp(2.4,2,p9)),rp:V(-1,.5,0),by:br}}
 else if(t<90.4)m={bro:.4,r:V(7,33,6),l:V(-6,18,6),by:br};
 else if(t<97.5){const f=ss(91.8,92.0,t);m={eyes:f>.5?'wide':'open',bro:f,mth:.2+.5*f,fy:f*(1.2+Math.sin(t*24)*.5),fr:.16*f*Math.sin(t*19),tr:f*(2+Math.sin(t*30)*.4),r:f>.5?V(6,38.5,1):V(9,22,7),rp:V(1,.4,-.3),by:br}}
 else if(t<100.9){const p9=ss(99.3,99.7,t);m={bro:.5,mth:.3,r:V(9,22,7),l:V(-8.6,11.6,2.4),px:.1,py:-.2*p9,pit:.12*p9,r:t>99.3?V(4.2,22+(t>100.15?Math.abs(Math.sin((t-100.15)*13))*1.6:0),8.4):V(9,22,7),by:br}}
 else if(t<105.1)m=null;
 else if(t<107){const d=t>105.95?1:0;m={x:d*5.5*Math.sin((t-105.95)*6.2),rz:-d*.12*Math.sin((t-105.95)*6.2+1),walk:t*12,wa:d*.35,by:d*Math.abs(Math.sin((t-105.95)*6.2))*1.4+br,bro:.8,mth:.5,r:d?V(12,30+5*Math.sin(t*9),4):V(9,22,7),l:d?V(-12,30-5*Math.sin(t*9),4):null}}
 else m={bro:.5,mth:.6,r:V(12,36,4),rp:V(1,.2,-.2),l:V(-8,17,5),by:br};
 // ================= the phone
 if(t>98.4){PH.visible=true;let y=HY+(t<98.95?land(t,98.95,.4,80):0),s=1,X=0,Zp=8,ry=0;
  if(between(t,99.3,100.95)){const e=cl((t-99.3)/.7),q=io(e);s=lp(1,.115,q);X=lp(0,3.3,q);y=lp(HY,21-2.4*ss(.86,1,e),q)+Math.sin(Math.PI*e)*16;Zp=lp(8,-28.9,q);ry=q*6.283;if(t>100.05)PH.visible=t<100.3}
  if(t>113.93)ry=Math.PI*back(cl((t-113.93)/.75));PH.position.set(X,y+(t>112.5&&t<117?Math.sin(t*2)*.4*ss(112.5,113,t)*(1-ss(116,117,t)):0),Zp);PH.scale.setScalar(s);PH.rotation.set(0,ry,0);
  const gd=1-nd*.86,ns=.075*nd;if(t<99.3)PHS.set(snap('C',PC),{uAng:Math.PI,uGain:1.05});else if(t<107.05){const mv=t>105.9;PHS.set(mv?smear('NM',PNM):snap('N',PN9),{uAng:Math.PI,uGain:gd*1.05,uNoise:ns,uSeed:Math.floor(t*12)%50})}else if(t<112.05)PHS.set(snap('N',PN9),{uAng:Math.PI,uGain:gd,uNoise:ns,uSeed:Math.floor(t*12)%50});else PHS.set(snap('N',PN9),{uAng:Math.PI,uGain:1.08})}
 if(t>97.5&&t<99.3){flash(t,98.93,[4.6,39,4],22,.4);dust(t,98.95,0,0,8,12)}
 // ================= pictures on paper
 const card=(i,k,p,o,x,y,z,s=1,ry=0,rz=0)=>{const q=CRD[i];q.g.visible=s>.02;q.g.position.set(x,y,z);q.g.scale.setScalar(s);q.g.rotation.set(0,ry,rz);q.p.set(snap(k,p),{uAng:Math.PI,...o})};
 if(between(t,45.0,54.4)){const KP=[['A',PA],['B',PB],['C',PC]];const T0=[45.05,49.0,51.2],G9=[[-10,38,58,.13],[13,37,60,-.12],[-10,16,62,-.09]];
  for(let i=0;i<3;i++){if(t<T0[i])continue;const e=back(cl((t-T0[i])/.5)),f=Math.max(0,t-53.0-i*.05);let X,Y,Z,s,rz;if(i===0&&t<47.6){const h=ss(46.75,47.3,t);X=lp(0,G9[0][0],h);Y=lp(25+(t<45.5?0:0),G9[0][1],h);Z=lp(lp(28,64,e),G9[0][2],h);s=lp(1.45*e,.86,h);rz=lp(-.06,G9[0][3],h)}else{X=lp(0,G9[i][0],e);Y=lp(HY,G9[i][1],e);Z=lp(28,G9[i][2],e);s=.86*e;rz=G9[i][3]*e}
   card(i,KP[i][0],i===0?PA:KP[i][1],{uGain:1.05},X-f*f*190,Y+f*50-30*f*f,Z+f*20,s,f*5,rz+f*4+.03*Math.sin(t*2+i))}
  if(t>47.2){PAP.visible=true;const n=Math.floor(kf(t,[[47.2,0],[48.6,10],[50.0,30],[51.5,58]]));for(let i=0;i<60;i++){const T1=i<10?47.2+i*.14:i<30?48.6+(i-10)*.07:50+(i-30)*.0517,u=t-T1,f=Math.max(0,t-53.0-rnd(i)*.35);const col=i%2;let x=22+(rnd(i,3)-.5)*2,y=1+i*.42,z=50+(rnd(i,4)-.5)*2;if(u<.35)y+=(1-cl(u/.35))*40;put(PAP,i,u>0,x-f*f*(140+90*rnd(i,5)),y+f*(26+40*rnd(i,6))-30*f*f,z+f*(rnd(i,7)-.4)*60,1,1,1,-1.5708+f*3*(rnd(i,8)-.5),f*6*rnd(i,9),(rnd(i,2)-.5)*.3)}PAP.instanceMatrix.needsUpdate=true}
  if(between(t,52.6,53.9)){const e=(t-52.6)/1.3;HN.visible=true;HN.position.set(lp(46,-52,io(e)),22,68);HN.quaternion.setFromEuler(new T.Euler(.2,.3,-.9+e*.9))}}
 flash(t,45.84,[0,28,58],30);
 // ================= the squares
 if(between(t,54.9,99)){TL.visible=t>55.4;for(let i=0;i<340;i++){const X=-16+(i%17)*2,Y=-19+Math.floor(i/17)*2,T1=55.55+(Math.floor(i/17)/20)*1.1+rnd(i,2)*.3,u=cl((t-T1)/.35),e=back(u);put(TL,i,u>0,lp(X+(rnd(i,5)-.5)*60,X,e),lp(Y+50+30*rnd(i,6),Y,e),lp(50*rnd(i,7)+10,-.65,e),1,1,1,(1-u)*6*rnd(i,8),(1-u)*5,0)}if(t<57.6||between(t,97,99))TL.instanceMatrix.needsUpdate=true}
 if(between(t,57.3,60.4)){for(let i=0;i<34;i++){const cx=-6+2*Math.floor(rnd(i,1)*7),cy=-4+2*Math.floor(rnd(i,2)*8)+1,P9=.62,u=((t*1.0+rnd(i,3)*P9)%P9)/P9,go=t>57.9;if(!go)continue;pho(cx+(1-u)*(rnd(i,4)-.5)*5,HY+cy+(1-u)*5,lp(12,IZ-1.4,u),.34*(1-ss(.96,1,u)));if(t>58.8&&u<.42&&i%2===0){const s=Math.floor(t*15)+i*9;bolt(V(cx,HY+cy,IZ-1.5),V(cx+(rnd(s,1)-.5)*4,HY+cy+(rnd(s,2)-.5)*4,IZ-1.9),.10,s,.6)}if(u<.12)star(V(cx,HY+cy,IZ-2),1.5,i,8)}}
 // ================= light, drawn
 if(L0<2.4){for(let i=0;i<9;i++){const a=i*.7+.3;beam(V(0,HY,.2),V(Math.cos(a)*9.5,HY+Math.sin(a)*12,26),.02,.09+.04*Math.sin(tl*2+i),1)}flash(L0,.16,[0,24,.8],3.4,.5);for(let i=0;i<26;i++){const u=(rnd(i,1)+tl*.03*(1+rnd(i,2))+1)%1;pho((rnd(i,3)-.5)*14*u,HY+(rnd(i,4)-.5)*18*u+Math.sin(tl+i)*.3,u*20+1,.045+.04*rnd(i,5))}}
 if(between(t,6.2,7.75)){const g=ss(6.3,6.9,t);[[0,43],[0,1]].forEach(([X,Y])=>{const A=V(X,Y,MZ+2),H=V(0,HY,-.8),B=imgP(X,Y);const u1=cl(g*2),u2=cl(g*2-1);beam(A,A.clone().lerp(H,u1),.28,.2,1);if(u2>0)beam(H,H.clone().lerp(B,u2),.2,.28,1)})}
 if(between(t,20.3,23.6)){const big=t>22.75;for(let i=0;i<60;i++){const T9=1.1,u=((t+rnd(i,1)*T9)%T9)/T9,a=rnd(i,2)*6.283,rr=Math.sqrt(rnd(i,3))*8.6,X=Math.cos(a)*rr,Y=HY+Math.sin(a)*rr,hole=big?6:0.9;if(rr<hole)pho(X*(1-u*.5),Y,lp(-26,18,u),.3);else{const v=u*1.7;pho(X+(v>1?(v-1)*X*1.2:0),Y+(v>1?(v-1)*(Y-HY)*1.2-(v-1)*(v-1)*14:0),v<1?lp(-26,-2.6,v):-2.6-(v-1)*16,.3*(1-ss(1.45,1.7,v)))}}flash(t,22.72,[0,24,-3],20,.4)}
 const cone=(X,Y,z,R,foc,g)=>{const A=V(X,Y,z);const n=9;for(let i=0;i<n;i++){const a=i/n*6.283,H=V(Math.cos(a)*R,HY+Math.sin(a)*R,-1.5);const kk=IZ/-z,I=V(-X*kk,HY-(Y-HY)*kk,IZ-.4),F=V(H.x+(H.x-X)*kk,H.y+(H.y-Y)*kk,IZ-.4),B=F.lerp(I,foc);const u1=cl(g*2),u2=cl(g*2-1);beam(A,A.clone().lerp(H,u1),.12,.2,1);if(u2>0)beam(H,H.clone().lerp(B,u2),.2,.16,1)}};
 if(between(t,25.95,28.8))cone(0,34,MZ+5.5,5.9,0,ss(26.3,27.4,t));
 if(between(t,31.9,34.0))cone(0,34,MZ+5.5,5.9,ss(32.3,33.4,t),ss(31.9,32.3,t));
 flash(t,30.12,[0,24,-7],18);flash(t,33.62,[0,24-10*26/28.5,25],9);flash(t,39.45,[0,24,25],14);
 dust(t,10.22,0,0,26,20);dust(t,55.2,0,0,26,20);
 if(between(t,37.2,39.75)){HN.visible=true;HN.position.set(2,HY+10.2+(t<37.6?(1-ss(37.2,37.6,t))*30:0)+(t>39.5?(t-39.5)*90:0),-10+lz);HN.quaternion.setFromEuler(new T.Euler(-.25,.5,-.18))}
 // ================= six quick ones, one on top of the other
 if(between(t,107.9,112.5)){const N6=6,mg=ss(110.95,111.75,t),out=ss(112.1,112.45,t);const done=t<110.95?0:1+Math.floor(5*mg);
  for(let i=0;i<N6;i++){const T0=108.08+i*.2,e=back(cl((t-T0)/.32));if(t<T0)continue;const T1=109.62+i*.2,h=io(cl((t-T1)/.32));const gx=(i%2?10.4:-10.4),gy=[43,26,9][i>>1];const X=lp(lp(0,gx,e),0,h),Y=lp(lp(25,gy,e),26,h),Z=lp(lp(10,38,e),40+i*lp(1.3,.12,mg),h);const top=i===5;const n=top?done||1:1;if(!top&&mg>=1)continue;
   card(i,'N',PN9,{uGain:lp(.15,1.12,top?mg:0),uNoise:.085/Math.sqrt(n)*(top&&mg>=1?.1:1),uSeed:i*17+3},X,Y+out*0,Z*(1-out)+8*out,lp(lp(.2,.98,e),1.22,h)*(1-out),0,(1-h)*(i%2?-.06:.06))}
  flash(t,111.75,[0,28,44],30,.4)}
 if(m)pose(m);else wvReal(t,zM);lights();U.time.value=tl;clo(tl);if(between(t,41.95,44.95)||between(t,86.55,88.3)||between(t,28.97,31.72))MN.g.visible=false;
 qbDone();finish(c);sunAt(between(t,57.3,60.3)?40:95,[0,0,between(t,44,56)||between(t,106,112.6)?16:-4],dir);if(inside){sun.intensity*=.9;hemi.intensity*=.42}
}
function wvReal(t,z){t<20||t>100.9?pose(t>100.9?{bro:.5,mth:.6,r:V(12,36,4),rp:V(1,.2,-.2),l:V(-8,17,5)}:{z,bro:.4,mth:.4,r:V(12.5,34+2.2*Math.sin(t*9),4),rp:V(1,.2,-.2)}):pose({z,bro:.4,mth:.4,r:V(12.5,34+2.2*Math.sin(t*9),4),rp:V(1,.2,-.2)})}
// ================= ON SCREEN =================
function ring(t,a,b,p,rad,col='#ffd53e'){const k=back(cl((t-a)/.2))*cl((b-t)/.1);if(k<=0)return;const[X,Y]=proj(...p);x.save();x.lineWidth=20;x.strokeStyle='#17131f';x.beginPath();x.arc(X,Y,rad*k,0,7);x.stroke();x.lineWidth=11;x.strokeStyle=col;x.stroke();x.restore()}
function clock(t,a,b){const k=back(cl((t-a)/.25))*cl((b-t)/.12);if(k<=0)return;const u=t-a,h=u<1.85?u*1.1:u<1.85?0:2.035+(u-1.85)*9;x.save();x.translate(230,340);x.scale(k,k);x.lineCap='round';x.fillStyle='#17131f';x.beginPath();x.arc(0,0,128,0,7);x.fill();x.fillStyle='#ffd53e';x.beginPath();x.arc(0,0,117,0,7);x.fill();x.fillStyle='#fff6e2';x.beginPath();x.arc(0,0,98,0,7);x.fill();x.strokeStyle='#17131f';for(let i=0;i<12;i++){const q=i/12*6.283;x.lineWidth=i%3?6:11;x.beginPath();x.moveTo(Math.cos(q)*78,Math.sin(q)*78);x.lineTo(Math.cos(q)*88,Math.sin(q)*88);x.stroke()}for(const[q,l,w,c]of[[h,46,16,'#17131f'],[h*12,72,10,'#d63f2f']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(0,0);x.lineTo(Math.sin(q)*l,-Math.cos(q)*l);x.stroke()}x.fillStyle='#17131f';x.beginPath();x.arc(0,0,12,0,7);x.fill();x.restore()}
function dot9(X,Y,r9,col,s,k){if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.beginPath();x.arc(0,0,r9,0,7);x.fillStyle=s?'rgba(20,16,30,.88)':col;x.fill();x.lineWidth=12;x.strokeStyle='#17131f';x.stroke();x.lineWidth=8;x.setLineDash(s?[18,14]:[]);x.strokeStyle=col;x.beginPath();x.arc(0,0,r9-8,0,7);x.stroke();x.setLineDash([]);if(s){x.font=`${Math.round(r9*1.1)}px Bukra`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(s,0,4)}x.restore()}
function arr(A,B,e,col){if(e<=0)return;const X=lp(A[0],B[0],e),Y=lp(A[1],B[1],e),g=Math.atan2(B[1]-A[1],B[0]-A[0]);x.save();x.lineCap='round';for(const[w,c,s]of[[34,'#17131f',48],[20,col,36]]){x.strokeStyle=x.fillStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(...A);x.lineTo(X,Y);x.stroke();x.save();x.translate(X,Y);x.rotate(g);x.beginPath();x.moveTo(s,0);x.lineTo(-s*.4,-s*.8);x.lineTo(-s*.4,s*.8);x.fill();x.restore()}x.restore()}
function hud(t){
 name9(t,4.6,6.0,'Pinhole',110);clock(t,12.55,16.35);name9(t,11.0,12.4,'Film',110);
 name9(t,30.2,31.65,'Lens',120);name9(t,37.5,39.75,'Focus',110);name9(t,42.5,44.8,'Shutter',110);
 name9(t,55.9,57.2,'Image Sensor',92);name9(t,57.5,60.1,'Pixel',110);name9(t,75.6,77.0,'Bayer Filter',96);name9(t,82.75,84.4,'Demosaicing',96);name9(t,93.2,95.95,'Rolling Shutter',92);name9(t,109.75,112.2,'Night Mode',100);
 if(between(t,51.9,52.75))cross(t,51.9,52.75,W/2,760,460);
 ring(t,27.3,28.6,[0,24-10*26/28.5,25.6],105);
 if(between(t,70.0,71.35)){ring(t,70.0,71.35,[0,HY+15*26/34,26],95,'#c9c6cc');ring(t,70.3,71.35,[32,39.6,32],120,'#ff4a3a')}
 {const k=back(cl((t-73.4)/.2))*cl((74.6-t)/.1);if(k>0)for(const[c,X]of[['#ff5a4a',330],['#6be38a',540],['#6fa8ff',750]])dot9(X,330,82,c,'؟',k)}
 for(const[a,b,c]of[[77.05,78.05,'#ff5a4a'],[78.12,79.2,'#6be38a'],[79.26,80.7,'#6fa8ff']]){const k=back(cl((t-a)/.18))*cl((b-t)/.08);if(k>0)dot9(W/2,300,104,c,'',k)}
 if(between(t,81.0,83.55)){const P=(i,j)=>proj((i+.5)*2-17,HY+(j+.5)*2-20,26.8),k=cl((83.55-t)/.12),C0=P(9,12),e=cl((t-82.74)/.4);x.globalAlpha=k;ring(t,81.0,83.55,[2,29,26.8],205);
  if(t<82.75){dot9(300,330,96,'#6be38a','؟',back(cl((t-81.35)/.2)));dot9(780,330,96,'#6fa8ff','؟',back(cl((t-81.55)/.2)))}
  else for(const[i,j,c]of[[8,12,'#6be38a'],[10,12,'#6be38a'],[9,13,'#6be38a'],[9,11,'#6be38a'],[8,13,'#6fa8ff'],[10,13,'#6fa8ff'],[8,11,'#6fa8ff'],[10,11,'#6fa8ff']]){const A=P(i,j);arr([lp(A[0],C0[0],.1),lp(A[1],C0[1],.1)],[lp(A[0],C0[0],.62),lp(A[1],C0[1],.62)],io(e),c)}x.globalAlpha=1}
 {const k=back(cl((t-84.9)/.22))*cl((86.45-t)/.1);if(k>0)num('2/3',320,230*k)}
 ring(t,101.2,102.3,[4.6,39,4.5],150);
 if(between(t,109.6,111.9)){const n=t<109.62?0:Math.min(6,1+Math.floor((t-109.62)/.2));if(n)num('×'+n,1560,150,YL)}
}
window.frame=function(f){const T9=f/FPS;state(T9);fin.uniforms.uRew.value=0;fin.uniforms.uF.value=f;fin.uniforms.uFog.value=.8;
 fin.uniforms.uFl.value=[44.1,44.24,44.38].reduce((a,q)=>Math.max(a,between(T9,q,q+.06)?.25:0),0);
 r.setRenderTarget(RT);r.clear();r.render(scene,cam);pass(bright,b1);blur.uniforms.a.value=b1.texture;blur.uniforms.d.value.set(1.3/270,0);pass(blur,b2);blur.uniforms.a.value=b2.texture;blur.uniforms.d.value.set(0,1.3/480);pass(blur,b1);pass(fin,null);
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(r.domElement,0,0);
 if(T9>119.4){x.globalAlpha=T9<119.6?ss(119.4,119.55,T9):1-ss(119.63,119.88,T9);x.fillStyle='#08060c';x.fillRect(0,0,W,H);x.globalAlpha=1}
 hud(T9);
 const i=words.findLastIndex(w=>w[0]<=T9+.02);if(i>=0){const w=words[i],end=(words[i+1]?.[0])??w[0]+w[1]+.3;if(T9<Math.min(end,w[0]+w[1]+.5)){const n=Math.round((T9-w[0])*FPS),k=[.72,1.05,1.12,1.07,1.02][Math.max(0,n)]??1;x.save();x.translate(W/2,H*.717);x.scale(k,k);x.font='104px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.45)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeStyle='#17131f';x.lineWidth=22;x.strokeText(w[2],0,0);x.shadowColor='transparent';x.fillStyle='#fff';x.fillText(w[2],0,0);x.restore()}}
 x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore();
};
window.state=state;window.ready=true;
