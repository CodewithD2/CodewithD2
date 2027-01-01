// ================= TIMELINE: everything is a function of time =================
const DUR=3916/FPS,HR=.5,IR0=2;
const DN=q=>V(q*8.6,11.6,2.4),UPH=V(12.5,35,4);
function pose(o={}){MAN.position.set(0,0,o.z??MZ);MN.b.position.set(0,o.by||0,0);MN.g.rotation.set(0,o.ry||0,o.rz||0);MN.arm(0,o.r||DN(1),o.rp);MN.arm(1,o.l||DN(-1),o.lp);MN.face(o.eyes||'open',o.yaw||0,o.pit||0,o.px||0,o.py||0,o.bro||0,o.mth??.15);MN.fz.position.y=7.9;MN.ts.rotation.y=.7;MN.legs.forEach((L,i)=>L.rotation.x=Math.sin((o.walk||0)+i*Math.PI)*(o.wa||0))}
const PA=z=>()=>pose({z,bro:.4,mth:.4,r:UPH,rp:V(1,.2,-.2)}),PF=()=>snap('F',PA(-250)),PN=()=>snap('N',PA(-205));
const PS=()=>smear('S',[...Array(7)].map((_,i)=>()=>pose({z:-250,eyes:'tired',yaw:-.95+i*.32,by:Math.sin(i*1.3)*.5,ry:-.12+i*.04})));
const HALO=1,up=(t,T0,d,H)=>t<T0-d?H:H*(1-io(cl((t-T0+d)/d))),on=(t,a)=>t>=a;
const shk=(t,T0,a)=>t<T0?0:a*Math.exp(-(t-T0)*13)*Math.sin((t-T0)*70);
// ---------- cameras: [t0,t1, from, looking at, fov, to, looking at, fov, focus distance?, aperture, ease]
const S9=[
[0,1.24,[0,0,-26],[0,0,0],30,[30,15,-84],[0,-3,0],32,0,9,'start'],
[1.24,3.44,[24,68,98],[1,-9,-90],44,[10,62,86],[0,-9,-90],43,300,3],
[3.44,6.47,[132,50,-72],[4,-4,32],46,[112,40,-58],[2,-3,34],45,0,9],
[6.47,7.95,[40,11,8],[0,-3,63],36,[32,8,14],[0,-3.5,63],34,0,10],
[7.95,9.2,[32,8,14],[0,-3.5,63],34,[88,38,-20],[0,-3,46],40,0,10],
[9.2,11.05,[128,72,-84],[0,-4,26],36,[104,50,-66],[0,-3,30],35,0,10],
[11.05,12.55,[60,20,-34],[7,-1,60],36,[50,14,-16],[4,-1,62],36,0,10],
[12.55,13.84,[38,7,20],[1,-3,62.5],30,[27,5,27],[1,-4,62.5],28,0,13],
[13.84,17.22,[52,-24,12],[17,-30,-130],34,[46,-26,2],[15,-29,-130],32,82,13],
[17.22,20.6,[120,50,-84],[0,0,20],40,[104,38,-64],[0,0,27],38,0,9],
[20.6,22.89,[26,10,-140],[0,15,-250],34,[18,10,-152],[0,17,-250],32,0,11],
[22.89,24.41,[30,7,16],[0,-5,62.5],30,[22,4,22],[0,-6,62.5],27,0,12],
[24.41,25.71,[54,32,-84],[0,2,-4],30,[46,24,-70],[0,1,-4],29,0,11],
[25.71,28.2,[62,15,4],[0,-3,60],36,[34,8,14],[0,-5,62],32,0,11],
[28.2,29.9,[120,50,-84],[0,0,20],40,[108,38,-62],[0,0,28],39,0,9],
[29.9,31.5,[40,10,12],[0,-5,61],33,[32,7,18],[0,-6,62],30,0,11],
[31.5,33.9,[76,38,-96],[0,3,0],33,[54,22,-72],[0,1,0],31,0,11],
[33.9,36.7,[126,46,-78],[0,0,24],41,[108,30,-52],[0,0,30],40,0,8],
[36.7,38.05,[32,7,14],[0,-5.5,62.5],30,[23,4,21],[0,-6,62.5],27,0,12],
[38.05,39.55,[52,20,-96],[0,4,-230],34,[46,18,-90],[0,6,-215],34,0,11],
[39.55,41.07,[30,7,16],[0,-5.5,62.5],30,[25,5,20],[0,-5.5,62.5],29,0,12],
[41.07,45.26,[106,40,-112],[0,5,4],38,[110,34,-80],[0,4,14],40,0,7],
[45.26,48.48,[50,26,-166],[0,2,-6],32,[40,20,-154],[0,2,-6],32,0,10],
[48.48,50.86,[86,24,-26],[0,0,50],38,[66,17,-4],[0,-1,58],36,0,9],
[50.86,53.15,[104,44,-26],[4,0,54],39,[76,24,-4],[2,0,58],36,0,9],
[53.15,55.41,[62,19,4],[2,0,60],35,[54,15,10],[1,0,60],34,0,11],
[55.41,58.3,[18,7,8],[0,-3,62.5],40,[10,5,13],[0,-3,62.5],38,0,10],
[58.3,60.5,[84,30,-8],[2,0,58],37,[66,20,4],[1,0,60],35,0,10],
[60.5,62.05,[40,11,20],[3,-1,60],31,[32,8,26],[1,-1,60],30,0,13],
[62.05,67.02,[24,7,26],[0,-2,60],32,[17,5,33],[0,-1.5,60],30,0,13],
[67.02,68.67,[22,6,16],[0,-4,62.5],36,[14,5,18],[0,-4,62.5],34,0,11],
[68.67,71.05,[-156,62,-62],[-50,-2,56],38,[-142,48,-46],[-52,-2,60],37,0,8],
[71.05,74.4,[128,82,-44],[40,3,62],35,[112,68,-26],[42,6,64],34,0,9],
[74.4,77.31,[104,72,-46],[28,4,56],38,[88,46,-28],[16,2,58],37,0,9],
[77.31,80.55,[108,62,196],[4,2,52],36,[44,32,196],[0,1,50],34,0,8],
[80.55,83.46,[24,18,190],[0,1,50],32,[4,5,150],[0,0,58],30,0,10],
[83.46,85.55,[100,54,-34],[0,6,40],38,[86,38,-16],[0,5,42],37,0,10],
[85.55,88.15,[122,52,-46],[0,6,26],41,[110,58,-22],[0,9,32],39,0,8],
[88.15,90.98,[84,24,-2],[0,3,44],36,[74,18,4],[0,3,45],35,0,10],
[90.98,94.03,[16,76,146],[0,7.5,0],43,[3,71,140],[0,8,0],42,0,4],
[94.03,97.25,[124,76,-62],[0,28,38],38,[106,60,-44],[0,32,42],36,0,9],
[97.25,99.95,[116,52,-34],[0,31,43],36,[108,44,-20],[0,32,45],35,0,9],
[99.95,101.54,[34,46,138],[0,33,57],26,[7,37,122],[0,33,58],22.5,0,11],
[101.54,104.6,[88,32,-176],[1,4,-6],36,[66,22,-150],[0,2,-6],34,0,9],
[104.6,106.55,[30,7,14],[0,-4,62.5],32,[24,5,18],[0,-4,62.5],30,0,11],
[106.55,109.5,[28,13,-108],[0,0,-12],27,[16,8,-96],[0,0,-13],25,0,11],
[109.5,111.05,[12,6,-84],[0,0,-13],22,[7,3.5,-74],[0,0,-13],20,0,12],
[111.05,112.45,[104,62,-62],[28,33,46],38,[92,54,-50],[29,33,46],35,0,10],
[112.45,114.45,[84,26,-4],[0,4,44],36,[78,22,0],[0,4,45],35,0,10],
[114.45,117.95,[60,17,4],[1,0,60],34,[50,13,12],[0,0,60],32,0,11],
[117.95,119.55,[84,26,-4],[0,4,44],36,[78,22,0],[0,4,45],35,0,10],
[119.55,122.4,[128,66,-132],[6,8,28],35,[114,54,-120],[6,8,28],34,0,9],
[122.4,125.05,[166,84,-206],[0,4,34],34,[128,48,-214],[0,4,34],32,0,8],
[125.05,127.87,[96,30,-216],[26,0,0],33,[68,12,-188],[34,-5,-60],29,0,8,'photo'],
[127.87,DUR+.01,[86,40,-236],[0,4,10],33,[0,0,-117.6],[0,0,-13.6],30,0,9,'end']];
const pj=(a,b,c)=>{const v=V(a,b,c).project(cam);return[(v.x*.5+.5)*W,(.5-v.y*.5)*H]};
const nose=z=>V(0,-29.5+46.5*1.5,z+13);
const thru=(O,L,k=F)=>V(-O.x*k/-O.z,-O.y*k/-O.z,k);// where a point of the scene ends up
function state(t){lyN=0;const z0=t<38.35?-250:lp(-250,-205,io(cl((t-38.45)/.75))),near=t>39;
 const sh=S9.find(s=>t<s[1])||S9[S9.length-1],i9=S9.indexOf(sh),T0=sh[0],u=cl((t-T0)/(sh[1]-T0));
 // ---- parts on the bench
 PL.visible=t<32.2;PL.position.set(0,t>31.5?90*Math.pow(cl((t-31.55)/.6),2):0,0);
 RM.visible=between(t,24.41,25.95);RM.position.set(0,0,kf(t,[[24.41,-44],[24.8,-13],[24.9,-11],[25.5,-.2],[25.62,-.2],[25.9,-50]]));RM.rotation.z=t*26;hole(t<24.8?HR:t<25.5?Math.max(HR,4.2+3.3*RM.position.z/8.6):4.2);
 WL.visible=t>3.6&&t<71.05;WL.position.y=up(t,4.12,.45,110)+shk(t,4.12,.5);
 BX.visible=t>9;for(const[g,T,dx,dy,dz]of[[bxB,9.52,0,-16,-60],[bxS,9.85,-70,0,0],[bxT,10.1,0,80,0],[bxL,10.3,0,80,0],[bxF,10.56,0,90,0]]){const k=up(t,T,.36,1);g.visible=t>T-.36;g.position.set(g.b.x+dx*k,g.b.y+dy*k,g.b.z+dz*k)}
 if(t>83.5){const k=ss(83.55,84.1,t);bxL.position.y+=90*k*k;bxL.visible=k<1}
 bScr.forEach((s,i)=>drive(s,1-cl((t-10.56-i*.1)/.22)));
 // ---- film
 FILM.visible=t>11.1;const w0=io(cl((t-73.28)/1.0))+io(cl((t-75.2)/1.15))+(t>121.7?io(cl((t-121.7)/.5)):0),TPon=t>71.1;FU.uSh.value=38*w0;FU.uMin.value=t<68.67?-40:-62;FU.uMax.value=t<11.75?lp(-40,40,io(cl((t-11.12)/.6))):TPon?300:40;
 // ---- glass and its tube
 const fz=t<42.95?0:-3.6*io(cl((t-42.95)/1.25)),inT=t>42.0;GL.visible=t>32.3&&t<128.6;GL.position.set(0,up(t,32.95,.55,70),fz);if(between(t,41.07,42.0))GL.position.z=0;
 TB.visible=t>41.3;TF.position.z=-up(t,41.72,.4,80);TF.visible=t>41.32;{const k=1-cl((t-41.95)/.85);TR.visible=t>41.9;TR.position.z=fz-k*18-(t<42.0?0:0);TR.rotation.z=-(fz/-3.6)*1.885+k*9}
 // ---- iris
 BKD.visible=t>122.95;const IRk=up(t,107.55,.4,1);IR.visible=t>107.1;IR.scale.setScalar(1);iris(t<107.1?15.6:kf(t,[[107.1,15.6],[107.55,13.6],[108.05,13.6],[108.75,6.2],[109.75,6.2],[110.1,IR0]]));
 // ---- shutter
 const SHon=t>50.9&&!between(t,55.41,58.3)&&!between(t,67.02,68.67)&&!between(t,104.6,106.55);SH.visible=SHon;SH.position.x=up(t,51.5,.55,110);const two=t>58.45;C2.g.visible=two;C2.g.position.x=up(t,59.0,.5,-90);spL.visible=true;
 let a1=-20,a2=-21;
 if(t<58.3)a1=kf(t,[[53.2,-20],[53.62,20],[54.08,20],[54.5,-20]]);
 else if(t<60.5){a1=lp(-20,20,io(cl((t-59.42)/.8)));a2=lp(-21,19.4,io(cl((t-59.64)/.8)))}
 else if(t<62.05){a1=lp(-8,14,(t-60.5)/1.55);a2=a1-6}
 else if(t<67.02){a1=lp(-4.5,2,(t-62.05)/4.97);a2=a1-2}
 else if(t<75.2){a1=20;a2=19.4}
 else if(t<77.3){const k=io(cl((t-75.2)/1.15));a1=lp(20,-20,k);a2=lp(19.4,-21,k)}
 else if(t<119.55){a1=lp(-20,20,io(cl((t-114.95)/.55)));a2=lp(-21,19.4,io(cl((t-116.72)/.55)))}
 else {a1=lp(-20,20,cl((t-119.92)/.05));a2=lp(-21,19.4,cl((t-119.97)/.05))}
 c1(a1);c2(two?a2:-26.5);
 // ---- transport
 TP.visible=t>69.2;tpC.visible=t>69.25;tpC.position.set(tpC.b[0]-up(t,69.8,.5,50),0,tpC.b[2]);tpB.visible=tpS.visible=TPon;tpB.position.x=0;{const k=up(t,71.45,.4,70);tpB.position.x=k;tpS.position.y=0;tpS.position.x=k}tpG.visible=t>71.7;tpG.position.y=up(t,72.1,.4,60);tpK.visible=t>72.3;tpK.position.y=up(t,72.78,.45,60);
 {const a=w0>=2?2+(w0-2):w0;wind(a);if(t>74.28&&t<75.15)LV.rotation.y=Math.PI*.80-2.0944*(1-ss(74.45,75.05,t));if(t>76.4)LV.rotation.y=Math.PI*.80-2.0944*(1-ss(76.5,76.95,t));if(t>121)LV.rotation.y=Math.PI*.80-2.0944*(io(cl((t-121.7)/.5))-ss(122.25,122.5,t));if(between(t,75.15,76.4))LV.rotation.y=Math.PI*.80-2.0944*(w0-1)}
 // ---- mirror, screen, prism
 const MRon=t>84.1;MR.visible=MRon&&!between(t,104.6,111.05)&&t<128.6;MR.position.y=15.6+up(t,84.62,.45,70);
 let mk=t<84.98?1-io(cl((t-84.68)/.3)):0;if(t>84.98)mk=kf(t,[[89.5,0],[89.62,1],[90.35,1],[90.5,0],[112.95,0],[113.12,1],[118.5,1],[118.68,0],[119.85,0],[119.89,1],[120.06,1],[120.11,0]]);if(t<84.68)mk=1;mir(mk);
 const GGon=t>86.3;GG.visible=GGon;GG.position.set(0,GG.b[1]+up(t,86.8,.45,70),GG.b[2]);PR.visible=t>94.9;PR.position.set(0,PR.b[1]+up(t,95.55,.6,80),PR.b[2]);EY.visible=t>98.9;EY.position.set(0,EY.b[1],EY.b[2]+up(t,99.5,.5,70));
 // ---- button, body, print
 const bod=t>122.45;const prs=kf(t,[[111.1,0],[111.42,0],[111.56,1],[119,1],[119.2,0],[119.74,0],[119.84,1],[120.2,1],[120.3,0]]);BTN.visible=t>110.8;BTN.position.set(BTN.b[0],BTN.b[1]-prs*1.9,BTN.b[2]);BST.visible=BTN.visible&&!bod;
 BD2.visible=bod;bdL.position.x=-up(t,122.95,.42,120);bdR.position.x=up(t,122.95,.42,120);bdBt.position.y=-up(t,123.3,.3,30);bdBt.visible=t>123.0;bdT.visible=t>123.2;bdT.position.y=up(t,123.72,.45,100);EY.visible=EY.visible&&(t<123||t>123.5);
 if(t>123.72){BTN.position.y=33.6}if(bod&&t<123.72)BTN.position.y=33+bdT.position.y*ss(122.5,123,t);
 WP.visible=!bod;PT.visible=t>124.4;{const k=io(cl((t-124.45)/.75));PT.position.set(lp(0,44,k),lp(-2,-8,k),lp(-10,-62,k));PT.rotation.set(.04,Math.PI-.42*k-.1+.03*Math.sin(t*1.3),.05*k);PT.scale.setScalar(.35+.65*k);if(t>127.87)PT.visible=false}
 // ---- watch
 WT.visible=between(t,13.84,17.22);WT.position.set(30,-45.5,-68);WT.rotation.y=.26;wHn[1].rotation.z=-(t-13.84)*(t<15.5?5:9);wHn[0].rotation.z=-(t-13.84)*(t<15.5?5:9)/12-.6;
 // ---- the man
 {const o={z:z0,by:Math.sin(t*2.1)*.15,bro:.4,mth:.4,r:UPH.clone().add(V(Math.sin(t*5)*1.2,0,0)),rp:V(1,.2,-.2)};
  if(t<1.9)o.by=0;if(between(t,13.84,17.22)){o.eyes='tired';o.r=DN(1);o.mth=.1;o.bro=-.5;o.yaw=.35*Math.sin((t-13.84)*3.4)}
  if(between(t,20.6,24.4)){o.r=DN(1);o.eyes='tired';o.bro=-.6;o.mth=kf(t,[[20.6,.1],[20.95,1.5],[21.5,1.4],[21.75,.1]]);o.yaw=t<21.75?.1:.85*Math.sin((t-21.75)*8.5)*ss(21.72,21.95,t);o.pit=t<21.7?-.12:0}
  if(between(t,38.05,39.55)){o.walk=(t-38.45)*12;o.wa=.45*ss(38.4,38.5,t)*(1-ss(39.1,39.25,t))}
  if(between(t,90.98,94.03)){const k=back(cl((t-91.9)/.3));o.r=DN(1).lerp(V(15,38,4),cl(k,0,1.1)).add(V(Math.sin(t*9)*2*cl(k),0,0))}
  if(between(t,101.54,104.6)){o.eyes='tired';o.r=V(5,24.5,9)}
  pose(o);MAN.position.y=up(t,1.86,.42,150)+shk(t,1.86,.6);MAN.visible=t>1.4}
 // ---- hand
 HN.visible=false;const hnd=(X,Y,Z,rx,ry,rz,s)=>{HN.visible=true;HN.position.set(X,Y,Z);HN.rotation.set(rx,ry,rz);HN.scale.setScalar(s)};
 if(between(t,11.05,12.1)){const k=io(cl((t-11.12)/.6)),o=ss(11.78,12.05,t);hnd(lp(-36,22,k)-o*62,-2+o*5,61.6-o*16,-.5,2.5,-1.0,1)}
 if(between(t,42.8,44.5)){const k=io(cl((t-42.95)/1.25)),a=lp(2.1,.8,k),o=(1-ss(42.8,42.95,t))*60+ss(44.22,44.5,t)*80;hnd(Math.cos(a)*23.6,Math.sin(a)*23.6+o,fz-8,-.25,3.4,(a-1.571)*.3,1.0)}
 if(between(t,45.26,50.86)){const o=kf(t,[[45.26,0],[46.78,0],[47.1,1],[47.5,1],[47.85,0],[48.6,0],[50.2,1],[50.86,1]]);const e=t<48?io(o):o;const q9=[-16,-33,-36,0,3.14,.8,1.6];hnd(q9[0]+e*80,q9[1]+e*45,q9[2],q9[3],q9[4],q9[5],q9[6])}
 if(between(t,111.05,112.45))hnd(34,lp(70,36,io(cl((t-111.08)/.32)))-prs*1.9,48,...([-.2,3.3,.3]),.95);
 // ---- what the light does
 const bur=t<24.8?.0035:t<32.2?lp(.0035,.062,cl((plR-HR)/3.7)):t<32.95?.2:t<38.45?0:t<42.95?.032*cl((z0+250)/45):.032*cl(1+fz/3.6);
 const src=near?PN():t>22.5&&t<24.5?PS():PF(),smr=between(t,21.7,24.45);
 const lk=kf(t,[[4.85,0],[5.5,1]]);wPic.u.tI.value=src;wPic.u.uBlur.value=.0035;wPic.u.uGain.value=.85*lk;wPic.visible=t<11.75;
 const Rs=plR,hol=t<32.2?lp(.0,.55,cl((Rs-HR)/3.7)):.9;let live=0;
 if(t>32.95)live=.85;else if(t>12.9)live=between(t,31.5,32.95)?0:t<24.8?.05*ss(12.9,13.4,t):hol;
 if(between(t,45.26,48.48))live=.85*ss(.3,.9,cl((HN.position.x+13)/60));
 if(MRon)live=mk>.5?.85:0;if(t>109.9&&t<119.55)live*=.75;if(between(t,101.5,109.9)&&t<106.6)live=0;if(t>122.4)live=0;
 FU.tI.value=src;FU.uBlur.value=bur;FU.uK.value=SHon?1:0;FU.uWin.value.set(SHon?(two?Math.max(-21,a2):-21):-21,SHon?a1:21);if(!SHon)FU.uWin.value.set(-21,21);
 // what stays on the film: [from, to, left, right exposure]
 let ra=[-18,18,0,0],ta=src,rb9=[-18,18,0,0];const full=e=>[-19,19,e,e];
 if(t<20.6)ra=full(.04+.3*Math.pow(ss(13.1,20.6,t),1.2)*ss(12.94,13.2,t)-.04*(t<12.94));else if(t<24.41){ta=PS();ra=full(.75)}else if(t<31.5){ra=full(.75*ss(26,30,t)*0)}
 else if(between(t,48.48,50.86)){ta=PN();ra=full(.2+3.1*ss(49.1,50.3,t));live=.5*ss(48.6,49.6,t)}
 else if(between(t,53.15,55.41)){ta=PN();const k=t<54.08?cl((t-53.25)/.3)*.7:.7;ra=[-18,t<53.62?a1:18,k*1.5,k*.5]}
 else if(between(t,55.41,58.3)){ta=PN();ra=[-19,19,2.35,.28];live=0}
 else if(between(t,58.3,60.5)){ta=PN();ra=[-19,Math.max(-19.5,a2),.95,.95]}
 else if(between(t,60.5,67.02)){ta=PN();ra=[-19,a2,.95,.95]}
 else if(t>=67.02&&t<101.5){ta=PN();ra=full(1);live=t<84?0:live}
 else if(between(t,104.6,106.56)){ta=PN();ra=full(.9+2.6*ss(104.7,105.7,t));live=0}
 if(t>=77.31&&t<89.4)ra=[0,0,0,0];if(t>=89.4&&t<101.5)ra=[0,0,0,0];
 if(between(t,114.4,119.55)){ta=PN();ra=[-19,Math.max(-19.5,a2),.95,.95]}
 if(SHon&&t<68)live*=1;FU.tA.value=ta;FU.tB.value=ta;FU.uRA.value.set(...ra);FU.uRB.value.set(...rb9);FU.uLive.value=live;if(t>=77.31&&t<121)FU.uSh.value=0;
 const gk=(MRon&&mk<.05?1:0)*(t>86.85?ss(86.9,87.3,t):0);gPic.u.tI.value=src;gPic.u.uGain.value=.95*gk*(t>109.9?.6:1);ePic.u.tI.value=src;ePic.visible=t>99.3;ePic.u.uGain.value=ss(99.3,99.8,t)*gk*(t>109.9?.6:1);pPic.u.tI.value=PN();pPic.u.uGain.value=.95;
 // ---- rays
 if(between(t,5.55,9.2)){const k=ss(5.6,6.3,t)*1.0;for(const y of[41,-27])for(const X of[0]){const O=V(X,y,-250);way([O,V(0,0,0),thru(O,0,F+.6)],k,.2)}}
 if(between(t,17.5,20.6)){const O=V(0,30,-250);way([O,V(0,0,0),thru(O)],ss(17.4,18.2,t),.1)}
 if(between(t,28.2,31.5)){const O=V(0,31,-240),k=ss(28.2,29.1,t);for(let i=0;i<14;i++){const a=i/14*6.283,L=V(Math.cos(a)*4,Math.sin(a)*4,0),P=L.clone().sub(O).multiplyScalar(F/-O.z+1).add(O);way([O,L,P],k,.13)}}
 if(between(t,33.9,36.7)){const O=V(0,31,-240),k=ss(33.9,35.6,t),P=thru(O);for(let j=0;j<2;j++)for(let i=0;i<[8,14][j];i++){const a=i/[8,14][j]*6.283,q=[7.5,15][j];way([O,V(Math.cos(a)*q,Math.sin(a)*q,0),P],k,.13)}}
 if(between(t,39.55,41.07)&&0){}
 if(between(t,85.55,88.15)||between(t,112.45,112.95)){const k=ss(85.6,87.0,t);for(const O of[V(0,34,-195)]){const P=thru(O);for(const q of[-11,0,11]){const L=V(0,q,fz),d=P.clone().sub(L),s=(-42.7-(L.y-L.z))/(d.y-d.z),h=L.clone().addScaledVector(d,s);way([O,L,h,V(P.x,19.9,42.7+P.y)],k,.2)}}}
 if(between(t,97.25,101.54)){const g=(z,y,X)=>V(X,21.6+y,31.5+z);const pt=[V(3,-16,43.5),g(12,0,3),g(12,28.2,6),g(11.7,28.2,-6),g(-4.6,12,-3),g(24,12,-3),g(70,12,-3)],kk=kf(t,[[97.27,0],[97.8,2],[98.0,2],[98.3,3],[98.55,4],[98.95,5],[99.5,6]]);const n=Math.floor(kk);for(let i=0;i<Math.min(6,n);i++)ray(pt[i],pt[i+1],.17);if(n<6)ray(pt[n],pt[n].clone().lerp(pt[n+1],kk-n),.17)}
 if(between(t,101.54,104.6))for(let i=0;i<16;i++){const a=i/16*6.283+.2,O=V(Math.cos(a)*13+30,Math.sin(a)*13+36,-190);way([O,V(Math.cos(a)*14,Math.sin(a)*14,-8)],ss(102.7,103.5,t),.2)}
 // ---- camera
 {const e=sh[10],k=e==='start'?io(cl((t-.5)/.74)):e==='end'?io(cl(u*1.06)):lp(u,io(u),.55),P=sh[2].map((v,i)=>lp(v,sh[5][i],k)),G=sh[3].map((v,i)=>lp(v,sh[6][i],k));let fv=lp(sh[4],sh[7],k);
  const j=[1.86,4.12,9.85,10.1,10.56,32.95,41.72,51.5,59,69.8,71.45,72.78,84.62,86.8,95.55,99.5,107.5,122.95,123.72].reduce((a,T)=>a+shk(t,T,.35),0)+shk(t,113.12,.5)+shk(t,118.68,.6)+shk(t,89.62,.6)+shk(t,119.89,.5);const D=Math.hypot(P[0]-G[0],P[1]-G[1],P[2]-G[2])/110;
  cam.position.set(P[0]+(e?0:Math.sin(t*.9)*.25*D),P[1]+(e?0:Math.sin(t*1.3+1)*.2*D)+j*D,P[2]);cam.fov=fv;cam.near=P[2]<-25&&Math.abs(P[0])<1?4:2;cam.updateProjectionMatrix();cam.lookAt(...G);cam.updateMatrixWorld();dofU.value.set(sh[8]||cam.position.distanceTo(V(...G)),sh[9],0)}
 // ---- lamps
 const day=ss(2.5,2.62,t)*.93+.07+(between(t,2.55,2.7)?-.25*Math.sin((t-2.55)*80):0),sw=between(t,13.84,17.22)?(t-13.84)/3.38:0;
 spot.intensity=5.2*day*(between(t,101.54,104.6)?1+1.1*ss(102.9,103.4,t):1)*(sw?.35+.85*Math.abs(Math.sin(sw*Math.PI*3+.6)):1);spot.position.set(sw?100*Math.cos(sw*Math.PI*3+.4):75,105,-95);
 const inside=[3.44,13.84,17.22,20.6,22.89].length;let Lm=1,En=1;if(between(t,3.44,9.2)){const k=ss(4.5,5.1,t)*(t>8.3?1-ss(8.4,9.1,t):1);Lm=1-.9*k;En=1-.72*k}
 if(between(t,12.55,13.84)||between(t,22.89,24.41)){Lm=.5;En=.7}if(between(t,25.71,31.5)||between(t,33.9,38.05)||between(t,39.55,41.07)){Lm=.4;En=.6}if(between(t,60.5,68.67)||between(t,48.48,50.86)||between(t,85.55,88.15)||between(t,104.6,106.55)){Lm=.5;En=.7}if(between(t,97.25,101.54)){Lm=.45;En=.7}if(between(t,60.5,67.02)){Lm=.25;En=.5}
 if(between(t,77.31,83.46)){Lm=.8;En=1.1}
 sun.intensity=3.6*Lm;scene.environmentIntensity=En;
 const ctr=t<1.24?[0,0,0]:between(t,1.24,3.44)||between(t,20.6,22.89)||between(t,38.05,39.55)?[0,-10,-120]:between(t,90.98,94.03)?[0,-10,-70]:[6,0,20];sunAt(between(t,68.67,71.05)?110:ctr[2]<-50?190:i9>=S9.length-4?140:95,ctr)}
function finish(){for(let i=lyN;i<120;i++)LY.setMatrixAt(i,hide);LY.instanceMatrix.needsUpdate=true}
// ================= WORDS ON SCREEN =================
function nm(t,a,b,s,size=86){const k=back(cl((t-a)/.22))*cl((b-t)/.12);if(k<=0)return;x.save();x.translate(W/2,236);x.scale(k,k);x.direction='ltr';x.font=`900 ${size}px Mont`;x.textAlign='center';x.textBaseline='middle';const w=Math.min(960,x.measureText(s).width+96),h=size*1.55;x.fillStyle='rgba(12,13,17,.82)';x.beginPath();x.roundRect(-w/2,-h/2,w,h,h/2);x.fill();x.lineWidth=5;x.strokeStyle='#e7b02c';x.stroke();x.fillStyle='#fff';x.fillText(s,0,size*.05,w-60);x.restore()}
function hud(t){for(const[a,b,s,z]of[[.44,1.24,'Pinhole'],[11.74,13.7,'Film'],[32.7,34.9,'Lens'],[42.4,45.1,'Focus'],[51.34,53.1,'Shutter'],[71.38,74.3,'Film Advance',78],[84.64,86.6,'Reflex Mirror',78],[86.8,88.1,'Focusing Screen',72],[95.55,97.2,'Pentaprism'],[107.45,110.8,'Aperture']])nm(t,a,b,s,z);
 nm(t,62.9,67,'1/1000 s');
 if(between(t,64.9,67)){const k=ss(64.9,65.3,t),X=C1.l.position.x-.65,A=pj(X-2,9,60),B=pj(X,9,60),q=pj(X-1,9,60),y=640;x.save();x.globalAlpha=k;x.strokeStyle='#ffd35a';x.lineWidth=7;x.lineCap='round';x.beginPath();for(const X9 of[A[0],B[0]]){x.moveTo(X9,y-34);x.lineTo(X9,y+34)}x.moveTo(A[0],y);x.lineTo(B[0],y);x.stroke();if(t>65.89)num('2 mm',y-108,104,'#ffd35a',cl(q[0],240,W-240));x.restore()}
 if(between(t,92.5,94)){const k=back(cl((t-92.57)/.2));const h=pj(15*1.5,-29.5+38*1.5,-201),g=thru(V(22,27,-205),0),s=pj(g.x,20.2,42.7+g.y);x.save();x.lineWidth=8;x.strokeStyle='#ffd35a';for(const[P,r9]of[[h,62],[s,62]]){x.beginPath();x.arc(P[0],P[1],r9*Math.max(0,k),0,7);x.stroke()}x.restore()}}
window.frame=function(f){const t=f/FPS;state(t);finish();draw(t,f);hud(t);
 const i=words.findLastIndex(w=>w[0]<=t+.02);if(i>=0){const w=words[i],end=(words[i+1]?.[0])??w[0]+w[1]+.3;if(t<Math.min(end,w[0]+w[1]+.5)){const n=Math.round((t-w[0])*FPS),k=[.8,1.03,1.07,1.04,1.01][Math.max(0,n)]??1;x.save();x.translate(W/2,H*.717);x.scale(k,k);x.font='104px Bukra';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.45)';x.shadowOffsetY=8;x.shadowBlur=6;x.strokeStyle='#111216';x.lineWidth=20;x.strokeText(w[2],0,0);x.shadowColor='transparent';x.fillStyle='#fff';x.fillText(w[2],0,0);x.restore()}}
 x.save();x.font='800 34px Mont';x.fillStyle='rgba(255,255,255,.78)';x.shadowColor='#0007';x.shadowBlur=8;x.textAlign='center';x.direction='ltr';x.fillText('Code With D',W/2,96);x.restore()};
function draw(t,f){nfU.value.set(cam.near,cam.far);const h=Math.tan(cam.fov*Math.PI/360);tU.value.set(h*W/H,h);r.setRenderTarget(RT);r.clear();r.render(scene,cam);pass(aoM,aoR);pass(dfM,dfR);pass(brM,b1);blM.uniforms.a.value=b1.texture;blM.uniforms.d.value.set(1.4/270,0);pass(blM,b2);blM.uniforms.a.value=b2.texture;blM.uniforms.d.value.set(0,1.4/480);pass(blM,b1);fnU.uF.value=f;pass(fin,null);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(r.domElement,0,0)}
pose({});PF();PN();PS();window.state=state;window.hud=hud;window.ready=true;
