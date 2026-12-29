// Aboutrika vs CS Sfaxien - CAF Champions League final 2006, 90+2'
import {THREE,W,H,clamp,lerp,ss,hash,Stage,Player,Ball,Goal,ring,pose,keyed,runPose,mix,loadBody} from './engine.js';
import {HW,HH,text,put,sprite,CUP,CUPP,SHIRT} from './hud.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
export const FPS=30;
/* ---- video timeline: [videoStart, videoEnd, sceneStart, sceneEnd, shot] ---- */
export const T={kick:.62,h1:3.3,h2:4.35,hit:5.5,line:6.27,net:6.36};
const SEG=[[0,1.0,0,1.0,'kick'],[1.0,4.7,1.0,4.70,'main'],[4.7,6.25,4.70,5.5,'main'],[6.25,6.37,5.5,5.5,'main'],[6.37,8.25,5.5,7.38,'main'],
 [8.25,11.15,5.12,6.44,'replay'],[11.15,14.15,20,23,'celeb'],[14.15,16.6,30,32.45,'hug']];
export const DUR=16.6;
export const at=v=>{const g=SEG.find(s=>v<s[1])||SEG[SEG.length-1];return{s:lerp(g[2],g[3],clamp((v-g[0])/(g[1]-g[0]))),shot:g[4],g};};
const KIT={ahly:{shirt:'#dd1a2b',trim:'#f4f4fb',shorts:'#f4f6ff',shorts2:'#dd1a2b',socks:'#dd1a2b',sock2:'#f4f4fb',boots:'#1b1826',numc:'#ffffff'},
 csf:{shirt:'#f1f2fa',shirt2:'#191725',stripe:1,trim:'#191725',shorts:'#1c1a29',shorts2:'#e9eaf5',socks:'#f1f2fa',sock2:'#191725',boots:'#d9dbe8',numc:'#f3bf2c'},
 gk:{shirt:'#4fc0e8',shirt2:'#2f93c4',trim:'#1c1a29',shorts:'#1c1a29',socks:'#f1f2fa',boots:'#e8c93a',numc:'#1c1a29',long:1,gloves:'#f4f4fb'},
 ref:{shirt:'#d6ea3a',trim:'#15131f',shorts:'#15131f',socks:'#15131f',boots:'#15131f',numc:'#d6ea3a'},
 bench:{shirt:'#23212f',shirt2:'#dd1a2b',trim:'#dd1a2b',shorts:'#23212f',shorts2:'#dd1a2b',socks:'#23212f',boots:'#f4f4fb',numc:'#23212f',long:1}};
const SK={a:'#dba179',b:'#c98a62',c:'#8a5637',d:'#5f3a28',e:'#e6b48e'};
/* ---- poses ---- */
const P=pose;
const headUp=P({sp:-14,hp:-16,la:[35,75,0,50],ra:[30,80,0,55],ll:[12,8,40,30],rl:[-14,8,62,35]}),headHit=P({pr:8,sp:22,hp:14,la:[-20,60,0,40],ra:[-25,65,0,45],ll:[22,8,40,20],rl:[8,8,50,25]}),land=P({pr:14,sp:10,la:[10,45,0,40],ra:[5,45,0,40],ll:[34,8,55,0],rl:[14,10,50,0]});
const std=P({sp:4,la:[4,14,0,24],ra:[2,14,0,22],ll:[6,6,12,0],rl:[-4,6,12,0]});
const jump=(t,h=.5,len=.62)=>({t0:t-.42,t1:t+.62,keys:[[0,land],[.14,land],[.30,headUp],[.42,headHit,'o'],[.62,headUp],[.78,land],[1.04,std]],air:u=>{const q=(u-.18)/len;return q>0&&q<1?h*4*q*(1-q):0;}});
const bL=P({pr:4,pw:28,pt:4,sp:4,sw:-26,sl:-6,hp:14,la:[-38,48,0,30],ra:[48,62,0,25],ll:[-52,14,95,25],rl:[14,4,24,0]}),cL=P({pr:-6,pw:-10,pt:8,sp:16,sw:12,sl:-10,hp:18,la:[-52,58,0,20],ra:[36,70,0,20],ll:[34,14,16,32],rl:[4,8,20,0]}),fL=P({pr:-14,pw:-34,pt:8,sp:20,sw:24,sl:-8,hp:8,la:[-40,66,0,25],ra:[62,55,0,30],ll:[86,-4,10,34],rl:[-8,8,10,14]});
const flip=p=>({...p,pw:-p.pw,pt:-p.pt,sw:-p.sw,sl:-p.sl,hw:-p.hw,hl:-p.hl,la:p.ra,ra:p.la,ll:p.rl,rl:p.ll});
const kick=(t,f=x=>x)=>({t0:t-.42,t1:t+.62,fi:.14,fo:.25,keys:[[0,f(std)],[.22,f(bL)],[.30,f(bL)],[.42,f(cL),'i'],[.56,f(fL),'o'],[.76,f(fL)],[1.04,f(std)]]});
const ready=P({pr:18,sp:16,hp:-22,la:[30,40,0,55],ra:[30,40,0,55],ll:[42,16,62,-8],rl:[42,16,62,-8]});
const push=P({pr:10,pt:30,sp:6,sl:14,hw:10,la:[40,70,0,30],ra:[70,95,0,10],ll:[20,26,30,10],rl:[50,24,80,0]});
const dive=P({pr:4,pt:82,sp:-4,sl:10,hl:-14,la:[26,178,0,6],ra:[8,182,0,0],ll:[-10,2,14,34],rl:[8,2,46,34]});
const down=P({pr:26,pt:88,sp:14,sl:4,hp:14,la:[60,150,0,40],ra:[50,160,0,20],ll:[6,34,52,34],rl:[20,4,34,30]});
const hands=P({sp:6,hp:16,la:[128,52,0,138],ra:[128,52,0,138],ll:[4,7,10,0],rl:[-6,7,12,0]});
const knees=P({pr:10,sp:26,hp:22,la:[20,20,0,30],ra:[20,20,0,30],ll:[12,8,104,40],rl:[8,8,104,40]});
const arms=u=>P({la:[10+4*Math.sin(u*9),96,0,8],ra:[10-4*Math.sin(u*9),96,0,8]});
const sad=(t,k=hands)=>({t0:t,t1:19,keys:[[0,std],[.4,k]],fi:.3});

export let stage,ball,PL={},LIVE=[],CEL=[],HUG=[],rg,rg2;
export function init(j){loadBody(j);
  const bc=document.createElement('canvas');bc.width=520;bc.height=26;const b=bc.getContext('2d');b.fillStyle='#181a3c';b.fillRect(0,0,520,26);
  b.fillStyle='#d3152a';b.fillRect(200,0,104,26);b.fillStyle='#f0b51f';b.fillRect(416,0,104,26);
  put(b,text('أجوان مصرية',21,{stroke:0,grad:['#ffffff','#ffffff','#a9d4f5']}),100,13);put(b,text('رادس ٢٠٠٦',19,{stroke:0,grad:['#ffffff']}),252,13);put(b,text('90+2',19,{stroke:0,grad:['#ffd84a','#ff9b2b']}),360,13);put(b,text('جووون',21,{stroke:0,grad:['#181a3c']}),468,13);
  stage=new Stage(bc);const S=stage.scene;const add=(n,k,L=LIVE)=>{const p=new Player(S,k);PL[n]=p;L.push(p);return p;};
  const A=KIT.ahly,C=KIT.csf;
  add('p7',{kit:A,n:7,skin:SK.b,path:[[-.6,-17.2,-7.6],[.1,-15,-7.0],[.62,-13.2,-6.6],[1.4,-11.6,-6.2],[4,-4,-4],[9,4,-3]],act:[kick(T.kick,flip)]});
  add('t22',{kit:A,n:22,skin:SK.a,hair:'short',beard:1,path:[[-.6,10,-2],[1.5,19.5,-3],[3.3,28.6,-3.4],[4.35,31.9,-4.6],[5.0,33.6,-5.35],[5.5,34.75,-5.72],[5.9,35.8,-5.8],[6.6,38.4,-8],[7.6,41,-14],[9,42,-20]],
    act:[kick(T.hit),{t0:6.55,t1:12,keys:u=>mix(runPose(u*13,.9),arms(u),.0),fi:.1},{t0:6.7,t1:12,fi:.35,keys:u=>{const r=runPose(u*12.5,.9);const a=arms(u);r.la=a.la;r.ra=a.ra;return r;}}]});
  add('f23',{kit:A,n:23,skin:SK.d,hair:'buzz',hairc:'#120d14',path:[[-.6,24,2],[2,33.5,.5],[3.6,37.2,-2.2],[4.35,37.5,-2.55],[5.2,37.3,-2.9],[6.4,38.2,-3.4],[7.4,40.5,-10]],act:[jump(T.h2,.52),{t0:6.5,t1:12,fi:.3,keys:u=>{const r=runPose(u*12,.8);r.la=[165,20,0,10];r.ra=[165,20,0,10];return r;}}]});
  add('r9',{kit:A,n:9,skin:SK.a,path:[[-.6,15,8],[2.4,27,6.2],[3.3,28.6,5.7],[4.3,30.6,4.6],[5.5,34,3],[7.5,41,-6]],act:[jump(T.h1,.5)]});
  add('r10',{kit:A,n:10,skin:SK.b,hair:'buzz',path:[[-.6,8,16],[3,24,15],[5.5,34,12],[7.5,42,-2]]});
  add('r17',{kit:A,n:17,skin:SK.e,path:[[-.6,2,-1],[3,17,-1.5],[5.5,24.5,-3],[7.5,34,-9]]});
  const d=(n,k)=>add(n,{kit:C,skin:SK.b,...k});
  d('d1',{n:5,path:[[-.6,18,7.5],[2.5,28.4,6.7],[3.3,29.4,6.2],[4.3,31,4],[5.5,35,1.5],[6.5,40,0],[8,42,0]],act:[jump(T.h1+.04,.34),sad(6.6)]});
  d('d2',{n:25,skin:SK.a,path:[[-.6,28,1],[2.4,36.6,-.2],[3.6,38.1,-1.8],[4.35,38.2,-2.2],[5.1,38.4,-2.5],[5.9,40,-3.4],[7,41.5,-4]],act:[jump(T.h2+.05,.36),sad(6.5,knees)]});
  d('d3',{n:3,skin:SK.b,path:[[-.6,30,-4],[3,38.2,-3.6],[4.5,39.6,-3.2],[5.1,39.3,-3.2],[5.55,39.2,-3.5],[6.4,40.4,-4.3],[7.4,42,-5]],act:[{t0:5.3,t1:5.95,keys:[[0,std],[.2,P({pr:8,pt:-14,sp:10,la:[20,70,0,20],ra:[-10,60,0,30],ll:[30,44,14,0],rl:[4,14,42,0]}),'o'],[.65,std]]},sad(6.6)]});
  d('d4',{n:13,skin:SK.c,hair:'buzz',path:[[-.6,30,6],[3,36.6,3.4],[4.4,37.2,2.2],[5.4,37.8,.2],[6.4,41.5,-1],[7.4,43,-1]],act:[sad(6.55)]});
  d('d5',{n:8,skin:SK.b,path:[[-.6,8,-6],[2,20,-5],[3.6,27,-4.4],[4.8,31.2,-3.6],[5.6,33.8,-4.3],[6.6,37,-6],[8,38,-7]],act:[sad(6.8,knees)]});
  d('d6',{n:18,skin:SK.e,path:[[-.6,10,-15],[3.3,24.5,-13],[5.5,32.3,-11.2],[7,36,-12]],act:[sad(6.7)]});
  d('d7',{n:10,skin:SK.b,path:[[-.6,-3,4],[3,14,3],[5.5,22,2],[7.4,26,1]]});
  add('gk',{kit:KIT.gk,n:1,skin:SK.d,hair:'buzz',hairc:'#120d14',yaw:-PI/2,path:[[-.6,49,1],[4.3,50.4,-.1],[5.4,51.1,-.35],[5.72,51.2,-.7],[6.16,51.3,-1.75],[6.5,51.35,-2.2,'stop'],[9,51.35,-2.25]],
    act:[{t0:-.5,t1:19,yaw:-PI/2,fi:.01},{t0:4.3,t1:19,fi:.4,keys:[[0,std],[.5,ready],[1.32,ready],[1.52,push,'i'],[1.86,dive,'o'],[2.10,down,'l'],[2.6,down],[3.4,P({...down,hp:34,ra:[70,130,0,70]})]],air:u=>{const q=(u-1.46)/.56;return q>0&&q<1?.55*4*q*(1-q):0;}}]});
  add('ref',{kit:KIT.ref,n:0,skin:SK.b,path:[[-.6,6,9],[3.3,21,8.5],[5.5,28.5,6],[7.5,32,3]]});
  /* celebration */
  const run=(sp,k)=>({t0:19,t1:29,fi:.001,fo:.001,keys:u=>{const r=runPose(u*sp,.82);k&&k(r,u);return r;}});
  add('c22',{kit:A,n:22,skin:SK.a,beard:1,path:[[19.5,47.5,-13],[21.5,37,-17.2],[23.5,26.5,-21.4]],act:[run(11.5,(r,u)=>{const w=ss(u,1.9,2.4),a=arms(u);r.la=r.la.map((q,i)=>lerp(q,a.la[i],w));r.ra=r.ra.map((q,i)=>lerp(q,a.ra[i],w));r.hp=-6;r.pr=7;})]},CEL);
  add('c23',{kit:A,n:23,skin:SK.d,hair:'buzz',hairc:'#120d14',path:[[19.5,53,-11.5],[21.5,41.8,-17],[23.5,30.3,-22.2]],act:[run(12.1,(r,u)=>{r.la=[160,22,0,14];r.ra=[160+10*Math.sin(u*12),22,0,14];})]},CEL);
  add('c9',{kit:A,n:9,skin:SK.b,path:[[19.5,53,-15.5],[21.5,42.2,-13.4],[23.5,31,-17]],act:[run(11.8,(r,u)=>{r.ra=[165,18,0,20];})]},CEL);
  [[44.4,-6.5,5,sad(19)],[42.6,-3.4,3,sad(19,knees)],[46,-9.8,18,sad(19)]].forEach((q,i)=>add('cs'+i,{kit:C,skin:[SK.b,SK.a,SK.e][i],n:q[2],x:q[0],z:q[1],yaw:[-1.2,2.4,.6][i],act:[q[3]]},CEL));
  /* group hug */
  const hx=30,hz=-26,hop=(ph,k)=>({t0:29,t1:40,fi:.001,fo:.001,keys:u=>{const q=Math.abs(Math.sin(u*8.2+ph));const p=P({pr:6,sp:8+4*q,hp:-8,la:[92,40,0,22],ra:[92,40,0,22],ll:[12+14*q,6,30+16*(1-q),10],rl:[4+10*q,6,26+22*(1-q),10]});k&&k(p,u);return p;},air:u=>.26*Math.abs(Math.sin(u*8.2+ph))});
  const hug=(n,k,ang,R,ph,f)=>{const x=hx+Math.sin(ang)*R,z=hz+Math.cos(ang)*R;add(n,{...k,x,z,yaw:ang+PI,act:[hop(ph,f)]},HUG);};
  const up=(p,u)=>{p.ra=[168+8*Math.sin(u*11),16,0,8];},up2=(p,u)=>{p.la=[168+8*Math.sin(u*9),16,0,8];p.ra=[168,16,0,8];};
  add('h22',{kit:A,n:22,skin:SK.a,beard:1,x:hx,z:hz,yaw:-2.72,act:[hop(0,(p,u)=>{p.la=[20,100+5*Math.sin(u*9),0,8];p.ra=[20,100-5*Math.sin(u*9),0,8];p.sp=-6;p.hp=-14;})]},HUG);
  hug('h23',{kit:A,n:23,skin:SK.d,hair:'buzz',hairc:'#120d14'},-.55,1.02,.5,up2);hug('h9',{kit:A,n:9,skin:SK.b},.75,.98,.9,up);hug('h7',{kit:A,n:7,skin:SK.b},1.75,1.12,.3,up);hug('h10',{kit:A,n:10,skin:SK.b,hair:'buzz'},-1.75,1.12,1.2,up);
  hug('b1',{kit:KIT.bench,skin:SK.a},.1,1.85,.7,up2);hug('b2',{kit:KIT.bench,skin:SK.c,hair:'buzz'},-1.15,1.95,.2,up);hug('b3',{kit:KIT.bench,skin:SK.e},1.3,2.0,1.0,up2);
  ball=new Ball(S);rg=ring(S,'#ffd23c',.8);rg2=ring(S,'#ffffff',.55);}
/* ---- ball ---- */
const arc=(t,t0,t1,a,b,g=9.8)=>{const T0=t1-t0,u=t-t0,k=u/T0;const vy=(b.y-a.y+.5*g*T0*T0)/T0;return V(lerp(a.x,b.x,k),a.y+vy*u-.5*g*u*u,lerp(a.z,b.z,k));};
const B0=V(-12.75,.15,-6.45),B1=V(28.95,2.42,5.95),B2=V(37.75,2.45,-2.5),B3=V(35.36,.40,-6.02),B4=V(52.5,.42,-3.12),B5=V(54.35,.55,-2.95);
export function ballAt(s){
  if(s<T.kick)return B0.clone();if(s<T.h1)return arc(s,T.kick,T.h1,B0,B1);if(s<T.h2)return arc(s,T.h1,T.h2,B1,B2);if(s<T.hit)return arc(s,T.h2,T.hit,B2,B3);
  if(s<T.line){const k=(s-T.hit)/(T.line-T.hit);const p=B3.clone().lerp(B4,k);p.y=k<.72?lerp(.40,.16,k/.72)+.75*k*(.72-k):.16+1.0*(k-.72);return p;}
  if(s<T.net)return B4.clone().lerp(B5,(s-T.line)/(T.net-T.line));
  const u=s-T.net;return V(54.35-1.1*(1-Math.exp(-u*2.2)),Math.max(.15,.55+.9*u-4.9*u*u),-2.95+.9*(1-Math.exp(-u*2)));}
/* ---- cameras ---- */
function smoothBall(s,w=.35){const a=V(0,0,0);let n=0;for(let i=-6;i<=6;i++){const p=ballAt(s+i*w/6);a.add(p);n++;}return a.multiplyScalar(1/n);}
function camera(v,s,shot){const c=stage;let sh=0;
  if(shot=='kick'){const k=clamp(s/1.0);c.look([-17.6+.9*k,1.1+.5*k*k,-10.4-.4*k],[-13.1+.5*k,1.0+1.2*ss(s,.6,1),-5.75],lerp(38,42,k));}
  else if(shot=='main'){const b=smoothBall(s),t=PL.t22.pos;const w=ss(s,3.55,4.75);
    let tx=lerp(b.x+1,t.x+1.6,w),tz=lerp(b.z*.75-1.2,t.z+.9,w),ty=lerp(b.y*.55+.4,1.25,w),D=lerp(30,lerp(24,11.5,ss(s,4.5,5.45)),ss(s,1.5,4));
    const g=ss(s,T.hit+.02,T.hit+.72);const gb=ballAt(Math.min(s,6.36));tx=lerp(tx,lerp(gb.x,47.6,.35),g);tz=lerp(tz,gb.z+.4,g);ty=lerp(ty,1.2,g);D=lerp(D,25,g);
    const az=lerp(-2.35,lerp(-2.62,-2.36,ss(s,4.4,5.5)),ss(s,1,4))+.12*g; // camera azimuth (dir from target to camera)
    const el=lerp(.58,lerp(.52,.30,ss(s,4.5,5.45)),ss(s,1,4));const e2=lerp(el,.50,g);
    const px=tx+Math.sin(az)*Math.cos(e2)*D,pz=tz+Math.cos(az)*Math.cos(e2)*D,py=ty+Math.sin(e2)*D;sh=s>T.line?.35*Math.exp(-(s-T.line)*4.5):(s>=T.hit?.10*Math.exp(-(s-T.hit)*14):0);
    const q=n=>sh*(hash(Math.floor(v*FPS)*3+n)-.5);c.look([px+q(1),py+q(2),pz+q(3)],[tx+q(4),ty+q(5),tz+q(6)],38);}
  else if(shot=='replay'){const k=ss(s,5.5,6.36);const b=ballAt(s);c.look([55.75,1.05+.05*k,lerp(-1.75,-2.75,k)],[lerp(36,49,k*.7),lerp(1.7,.75,k),lerp(-4.6,-2.75,k)],lerp(27,60,ss(s,5.45,6.15)));}
  else if(shot=='celeb'){const p=PL.c22.pos,u=s-20;const D=lerp(3.7,5.6,ss(u,1.5,2.7));const a=-1.95+.22*u;c.look([p.x+Math.sin(a)*D,1.15+.25*ss(u,1.5,2.7),p.z+Math.cos(a)*D],[p.x,1.22,p.z],37);}
  else if(shot=='hug'){const u=s-30;const a=-2.80+.10*u,D=lerp(7.4,9.2,ss(u,0,2.4));c.look([30+Math.sin(a)*D,1.8+1.1*ss(u,0,2.4),-26+Math.cos(a)*D],[30,1.35,-26],38);}
}
/* ---- fx + hud ---- */
const cup=sprite(CUP,CUPP),sW=sprite(SHIRT,{k:'#110c1a',a:'#f4f5ff',b:'#24222f',c:'#24222f'}),sR=sprite(SHIRT,{k:'#110c1a',a:'#e3202f',b:'#e3202f',c:'#ffffff'}),sG=sprite(SHIRT,{k:'#110c1a',a:'#6d6a80',b:'#3b394a',c:'#3b394a'});
const HOT=['#fff3a0','#ffd23c','#ff9b2b','#f0452f'],ICE=['#ffffff','#ffffff','#bfe6ff','#7fc4ee'];
const img=(x,c,cx,cy,s)=>{x.imageSmoothingEnabled=false;x.drawImage(c,Math.round(cx-c.width*s/2),Math.round(cy-c.height*s/2),Math.round(c.width*s),Math.round(c.height*s));};
const box=(x,X,Y,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(h));};
const pop=(u,d=.18)=>u<0?0:u<d?lerp(1.35,.92,u/d):u<d+.08?lerp(.92,1,(u-d)/.08):1;
const VN=[[.55,.10],[.20,.4],[.8,.3],[.35,.75],[.65,.7]];
function panel(x,pct,sx=0,sy=0,mode=0,v=0){ // loading-bar scoreboard
  const X=34+sx,Y=66+sy,w=292,h=74;box(x,X-2,Y-2,w+4,h+4,'#110c1a');box(x,X,Y,w,h,'#c9d3ec');box(x,X+2,Y+2,w-4,h-4,'#191633');box(x,X+2,Y+2,w-4,24,'#262251');
  put(x,text('جاري تسليم الكاس للصفاقسي',15,{stroke:0,grad:['#ffffff']}),X+w/2+22,Y+15);put(x,text("90+2'",11,{stroke:0,grad:['#ffd23c'],font:'"Press Start 2P"',w:400}),X+34,Y+15);
  const bx=X+14,bw=202,by=Y+40,bh=18;box(x,bx-2,by-2,bw+4,bh+4,'#8b93b8');box(x,bx,by,bw,bh,'#0d0b1c');const f=Math.floor(pct*20.01/100);for(let i=0;i<20;i++)if(i<f)box(x,bx+1+i*10.1,by+2,8.6,bh-4,mode&&Math.floor(v*10)%2?'#ff4a3c':i%2?'#dfe3f4':'#a9b0cc');
  img(x,cup,bx+bw*pct/100-2,by+bh/2-1,1.6);img(x,sW,X+w-54,Y+48,2);put(x,text(Math.floor(pct)+'%',10,{stroke:0,grad:[pct>=99?'#ff5a45':'#ffffff'],font:'"Press Start 2P"',w:400}),X+w-20,Y+49);}
let shardSrc=null;
function proj(p){const q=stage.project(p);return[q.x*HW,q.y*HH,q.z];}
function marker(x,p,c,lab,v){const[a,b]=proj(p);const y=Math.round(b-12+2*Math.sin(v*10));for(let i=0;i<6;i++)box(x,a-6+i,y-6+i,12-2*i,1,c);box(x,a-8,y-8,16,2,'#110c1a');if(lab)put(x,lab,a,y-17);}
function burst(x,p,u,seed,n=16,col=['#fff','#ffd23c','#ff9b2b'],R=60){if(u<0||u>.45)return;const[a,b]=proj(p);for(let i=0;i<n;i++){const an=hash(seed+i)*6.28,r=R*(.35+hash(seed+i*3))*(1-(1-u/.45)**2),s=Math.max(2,6*(1-u/.45));box(x,a+Math.cos(an)*r-s/2,b+Math.sin(an)*r-s/2,s,s,col[i%col.length]);}
  if(u<.1){x.fillStyle='#fff';for(let i=0;i<8;i++){const an=i*PI/4,L=26;for(let q=8;q<L;q+=3)box(x,a+Math.cos(an)*q-2,b+Math.sin(an)*q-2,4,4,'#fff');}}}
function trail(x,s,hot){const n=hot?16:9;for(let i=n;i>0;i--){const p=ballAt(Math.max(.62,s-i*(hot?.016:.03)));if(s-i*(hot?.016:.03)<(hot?T.hit:T.kick))continue;const[a,b]=proj(p);const z=hot?Math.max(3,16-i):5-i*.35;const c=hot?(i<3?'#fff3a0':i<7?'#ffc02e':i<11?'#ff7d26':'#d93a2a'):'#ffffff';box(x,a-z/2+(hot?(hash(i+Math.floor(s*60))-.5)*5:0),b-z/2+(hot?(hash(i*2+Math.floor(s*60))-.5)*5:0),z,z,c);}}
function confetti(x,v,t0){const u=v-t0;if(u<0)return;const C=['#e3202f','#ffffff','#ffd23c','#110c1a'];for(let i=0;i<70;i++){const y=((hash(i)*700+u*(90+90*hash(i*2)))%700)-40,X=hash(i*5)*HW+14*Math.sin(u*3+i);if(hash(i)*700+u*150<700*.0)continue;const f=Math.abs(Math.sin(u*6+i));box(x,X,y,5,2+5*f,C[i%4]);}}
function hud(x,v,s,shot){x.clearRect(0,0,HW,HH);const mainish=shot=='kick'||shot=='main';
  // loading percentage
  const pct=v<1?lerp(88,91,v):s<T.h2?lerp(91,97,clamp((s-1)/3.3)):s<T.hit?lerp(97,99,ss(s,T.h2,5.1)):99;
  if(mainish){ if(s>T.kick&&s<T.hit)trail(x,s,false); if(s>=T.hit&&s<T.net+.25)trail(x,s,true);
    if(shot=='main'&&s<6.6){const hp=PL.t22.headW.clone();hp.y+=.04;marker(x,hp,'#ffd23c',v>4.55&&s<T.hit?text('تريكة',19,{grad:HOT}):null,v);}
    burst(x,B1,s-T.h1,11);burst(x,B2,s-T.h2,31);burst(x,B3,s>T.hit||v>6.25?(v-6.25):-1,51,26,['#fff','#ffd23c','#ff7d26','#f0452f'],120);
    const combo=(t0,str,big,y)=>{const u=s-t0;if(u>0&&u<.85)put(x,text(str,big,{grad:HOT,skew:.18,stroke:3}),92,y,pop(u));};
    if(shot=='main'){combo(T.h1,'راسية ×1',34,196);combo(T.h2,'راسية ×2',40,196);}
    // power meter while the ball drops
    if(v>4.7&&v<6.37){const k=clamp((v-4.8)/1.42),X=26,Y=250,h=210;box(x,X-3,Y-3,30,h+6,'#110c1a');box(x,X,Y,24,h,'#2b2748');const n=21;for(let i=0;i<n;i++)if(i/n<k){const q=i/n;box(x,X+3,Y+h-10-i*9.9,18,8,q<.4?'#5fd45a':q<.75?'#ffd23c':Math.floor(v*16)%2?'#ff4a3c':'#fff3a0');}
      put(x,text(k>=.97?'MAX!':'POWER',10,{grad:k>=.97?HOT:['#ffffff'],font:'"Press Start 2P"',w:400}),48,Y+h+20);
      if(v>=6.25)put(x,text('بالشماااال!',50,{grad:HOT,skew:.18,stroke:3}),180,196,pop(v-6.25,.12));}
    if(v>=6.37&&v<6.85)put(x,text('بالشماااال!',50,{grad:HOT,skew:.18,stroke:3}),180,196);
    panel(x,pct,s>T.line?(hash(Math.floor(v*30))-.5)*8*Math.exp(-(s-T.line)*2):0,0,s>5.1?1:0,v);
    if(s>T.line){const u=s-T.line,z=pop(u,.14);if(Math.floor(u*12)%6!=5)put(x,text('جووووون!',86,{grad:u<.9&&Math.floor(u*14)%2?['#ffffff','#fff3a0']:HOT,skew:.14,stroke:4}),180,470,z);}
  }
  if(shot=='replay'){if(s>=T.hit)trail(x,s,true);panel(x,99,0,0,1,v);if(Math.floor(v*2.4)%2==0){box(x,38,160,12,12,'#110c1a');box(x,40,162,8,8,'#ff3b3b');}put(x,text('إعادة',21,{grad:['#ffffff','#ffffff','#d5d9ee']}),78,166);}
  if(shot=='celeb'||shot=='hug'){const u=v-11.15;
    if(u<1.0){ // shards of the old panel
      if(!shardSrc){shardSrc=document.createElement('canvas');shardSrc.width=HW;shardSrc.height=160;panel(shardSrc.getContext('2d'),99);}
      const cw=24,ch=20;for(let j=3;j<7;j++)for(let i=1;i<14;i++){const cx=i*cw+12,cy=j*ch+10,vx=(cx-190)*2.6+(hash(i*9+j)-.5)*240,vy=-190-hash(i+j*5)*260;const X=cx+vx*u,Y=cy+vy*u+620*u*u;x.save();x.translate(Math.round(X),Math.round(Y));x.rotate((hash(i*3+j)-.5)*16*u);x.imageSmoothingEnabled=false;x.beginPath();x.moveTo(-cw/2,-ch/2);x.lineTo(cw/2,-ch/2+4);x.lineTo(cw/2-6*hash(i),ch/2);x.lineTo(-cw/2+4,ch/2-2);x.clip();x.drawImage(shardSrc,i*cw,j*ch,cw,ch,-cw/2,-ch/2,cw,ch);x.restore();}}
    confetti(x,v,11.5);
    const k=u-.75;if(k>0){const z=pop(k),cy=104;x.save();x.translate(180,cy);x.scale(z,z);x.translate(-180,-cy);
      const X=34,Y=62,w=292,h=88;box(x,X-2,Y-2,w+4,h+4,'#110c1a');box(x,X,Y,w,h,'#ffd23c');box(x,X+3,Y+3,w-6,h-6,'#191633');box(x,X+3,Y+3,w-6,26,u>2.2?'#b3121f':'#262251');
      put(x,text(u>2.2?'تم تحويل الكاس للأهلي':'فشل التسليم! جاري التحويل',17,{stroke:0,grad:['#ffffff']}),180,Y+17);
      const m=ss(u,1.35,2.15);img(x,u>2.2?sG:sW,X+w-44,Y+58,3);img(x,sR,X+44,Y+58,u>2.2?3.3+.2*Math.sin(v*12):3);
      const cxp=lerp(X+w-92,X+94,m);img(x,cup,cxp,Y+56-10*Math.sin(m*PI),m>=1?2.7:2.2);
      if(m<1){for(let i=0;i<4;i++){const a=Math.floor(v*10+i)%4;box(x,178-18+i*11,Y+56,5,5,a==0?'#ffd23c':'#54497a');}}
      else put(x,text('1-0',20,{stroke:0,grad:['#ffd23c','#ff9b2b'],font:'"Press Start 2P"',w:400}),X+w/2+24,Y+58);x.restore();}
    if(shot=='hug'){const q=v-14.45;if(q>0){put(x,text('أبطال أفريقيا',56,{grad:HOT,stroke:4,skew:.1}),180,500,pop(q));if(q>.3)put(x,text('2006',28,{grad:ICE,stroke:3,font:'"Press Start 2P"',w:400}),180,556,pop(q-.3));}}
  }
  // logo
  put(x,text('أجوان',19,{grad:ICE,stroke:2}),322,22);put(x,text('مصرية',19,{grad:HOT,stroke:2}),322,42);
}
function wipe(o,v,t0,cols){const u=(v-t0+.2)/.4;if(u<0||u>1)return;const w=1080,h=1920,X=lerp(-1500,w+700,u);o.save();o.transform(1,0,-.55,1,.55*h/2,0);const seg=1500/ cols.length;cols.forEach((c,i)=>{o.fillStyle=c[0];o.fillRect(Math.round((X-1100+c[1])/15)*15,0,c[2],h);});o.restore();}
let wc,hc,hx2;
export function frame(v,out){const{s,shot}=at(v);const O=out.getContext('2d');
  const show=(L,b)=>L.forEach(p=>{p.visible=b;});const live=shot=='kick'||shot=='main'||shot=='replay';
  show(LIVE,live);show(CEL,shot=='celeb');show(HUG,shot=='hug');
  (live?LIVE:shot=='celeb'?CEL:HUG).forEach(p=>p.update(s));
  const bl=n=>Math.floor(v*30+n*17)%83<4?1:0;Object.values(PL).forEach((p,i)=>p.U.blink.value=bl(i));
  PL.t22.U.mouth.value=s>6.4?1:0;PL.c22.U.mouth.value=.75+.3*Math.sin(v*9);PL.c23.U.mouth.value=PL.c9.U.mouth.value=1;HUG.forEach(p=>p.U.mouth.value=.9);
  const b=live?ballAt(s):V(54,.15,-2.3);const b0=live?ballAt(s-.03):b;const dir=b.clone().sub(b0);ball.set(b,live?(s<T.kick?0:s*14):0,s<T.hit&&s>T.h1?V(1,0,-1):V(1,0,.1));ball.u.hot.value=live&&s>T.hit&&s<T.net?.35:0;ball.m.visible=ball.s.visible=live||shot=='celeb';
  const A=ss(s,T.net-.02,T.net+.05)*Math.exp(-Math.max(0,s-T.net-.05)*1.6);stage.goal.u.hit.value.set(54.5,.6,-2.95);stage.goal.u.amp.value=live?.75*A:.12;
  rg.visible=shot=='main'&&s<6.6;rg2.visible=false;if(rg.visible){const k=PL.t22.pos;rg.position.set(k.x,.03,k.z);const z=v>4.7&&s<T.hit?1+.18*Math.sin(v*18):1;rg.scale.set(z,1,z);}
  camera(v,s,shot);
  const ex=(live&&s>T.line)||!live&&v>11?1:.22;const fl=v>=6.25&&v<6.30?.55:(live&&shot=='main'&&s>T.line&&s<T.line+.05?.5:0);
  stage.render(v,shot=='replay'?.15:ex,fl);
  if(!hc){hc=document.createElement('canvas');hc.width=HW;hc.height=HH;hx2=hc.getContext('2d');}hud(hx2,v,s,shot);
  O.imageSmoothingEnabled=false;O.drawImage(stage.cv,0,0,1080,1920);O.drawImage(hc,0,0,1080,1920);
  // ball smashes into the lens at the end of the replay
  const e=(v-10.93)/.22;if(e>0&&v<11.15){const r=lerp(60,1300,e*e*e);O.fillStyle='#110c1a';const px=15,cx=lerp(560,540,e),cy=lerp(1250,960,e);for(let y=-r-px;y<r+px;y+=px)for(let q=-r-px;q<r+px;q+=px){const d=Math.hypot(q,y);if(d>r+px)continue;const X=cx+q,Y=cy+y;if(X<-px||X>1080||Y<-px||Y>1920)continue;const m=q*.8+y*.6,k=y*.8-q*.6,w=Math.min(Math.abs(k-.38*r-.26*r*Math.sin(m/r*3.2)),Math.abs(k+.42*r-.26*r*Math.sin(m/r*3.2+1.6)));O.fillStyle=d>r-px*.7?'#110c1a':w<r*.12?'#24222f':(q+y>r*.55?'#b9c2de':'#ffffff');O.fillRect(Math.round(X/px)*px,Math.round(Y/px)*px,px,px);}}
  if(v>=11.15&&v<11.25){O.fillStyle=`rgba(255,255,255,${1-(v-11.15)/.1})`;O.fillRect(0,0,1080,1920);}
  wipe(O,v,8.25,[['#110c1a',-30,1160],['#ffffff',0,1100],['#dd1a2b',60,980],['#110c1a',330,440],['#ffffff',480,140]]);
  wipe(O,v,14.15,[['#110c1a',-30,1160],['#ffd23c',0,1100],['#dd1a2b',60,980],['#ffffff',330,440],['#dd1a2b',480,140]]);
  // iris out / in for a clean loop
  const iris=v>DUR-.42?1-(v-(DUR-.42))/.36:v<.2?lerp(.42,1,v/.2):1;if(iris<1){const r=Math.max(0,iris)*1150;O.fillStyle='#110c1a';for(let y=0;y<1920;y+=15)for(let q=0;q<1080;q+=15)if(Math.hypot(q-540,y-900)>r)O.fillRect(q,y,15,15);}
}
