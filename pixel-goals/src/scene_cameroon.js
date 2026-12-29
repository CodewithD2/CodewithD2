// Aboutrika vs Cameroon - AFCON final 2008, 77' : staged as a fighting game (Zidan vs Song, then tag-in Aboutrika)
import {THREE,W,H,clamp,lerp,ss,hash,Stage,Player,Ball,Goal,ring,pose as P,keyed,runPose,mix,loadBody} from './engine.js';
import {HW,HH,text,put,sprite,CUP,CUPP} from './hud.js';
import TL from './cameroon_timeline.json';
import {V,PI,setStage,SK,std,kick,flip,ready,push,dive,down,hands,knees,arms,sad,arc,HOT,ICE,img,box,pop,proj,marker,burst,confetti,wipe,lens,iris,logo} from './common.js';
export const FPS=30;const T=TL.t;
let acc=0;const SEG=TL.seg.map(([d,a,b,k])=>{const r=[acc,acc+d,a,b,k];acc+=d;return r;});export const DUR=Math.round(acc*30)/30;
export const at=v=>{const g=SEG.find(s=>v<s[1])||SEG[SEG.length-1];return{s:lerp(g[2],g[3],clamp((v-g[0])/(g[1]-g[0]))),shot:g[4],g};};
const vt=s=>{const g=SEG.find(g=>s>=g[2]&&s<g[3]);return g[0]+(s-g[2])/(g[3]-g[2])*(g[1]-g[0]);};
const v0=k=>SEG.find(g=>g[4]==k)[0];
const VS=v0('vs'),DU=v0('duel'),RP=v0('replay'),CE=v0('celeb'),SU=v0('sujood'),VK=SEG[9][0],VPASS=vt(T.pass),VSL=SEG[11][0],VHIT=SEG[12][0],VLINE=vt(T.line);
const KIT={egy:{shirt:'#d8182a',trim:'#f4f4fb',shorts:'#f4f6ff',shorts2:'#d8182a',socks:'#1b1826',sock2:'#f4f4fb',boots:'#e9e9f3',numc:'#ffffff'},
 cmr:{shirt:'#12904d',shirt2:'#0d7540',trim:'#f3c62c',shorts:'#d0202c',shorts2:'#f3c62c',socks:'#f3c62c',sock2:'#12904d',boots:'#1b1826',numc:'#f7d23a'},
 gk:{shirt:'#8d93a8',shirt2:'#5b6078',trim:'#1c1a29',shorts:'#2a2838',socks:'#8d93a8',boots:'#f4f4fb',numc:'#1c1a29',long:1,gloves:'#f4f4fb'},
 ref:{shirt:'#f0d63a',trim:'#15131f',shorts:'#15131f',socks:'#15131f',boots:'#15131f',numc:'#f0d63a'}};
/* ---- fight poses: Zidan (9) sits at -x of Song (4), both facing +x ---- */
const guard=P({pr:16,sp:10,hp:-14,la:[46,34,0,70],ra:[52,34,0,75],ll:[34,10,48,-6],rl:[-6,12,38,8]});
const wind=P({pr:2,pw:-26,sp:0,sw:-22,hp:-4,la:[-20,40,0,60],ra:[20,40,0,70],ll:[36,10,52,-6],rl:[-26,12,30,18]});
const barge=P({pr:30,pw:30,pt:4,sp:18,sw:26,hp:-22,la:[62,46,0,40],ra:[-30,50,0,70],ll:[58,8,50,-8],rl:[-34,8,14,30]});
const shield=P({pr:10,sp:8,hp:-4,la:[20,64,0,34],ra:[14,64,0,34],ll:[30,18,44,-6],rl:[2,18,40,0]});
const reel=n=>P({pr:20+4*n,pw:(n%2?-1:1)*16,sp:26,sl:(n%2?-1:1)*10,hp:16,la:[74,80,0,14],ra:[54,96,0,10],ll:[52,16,40,-4],rl:[-30,18,34,26]});
const tangle=P({pr:52,pt:14,sp:26,hp:-18,la:[96,50,0,20],ra:[84,60,0,30],ll:[48,12,86,10],rl:[-10,14,66,34]});
const allfours=P({pr:66,sp:20,hp:-34,la:[84,16,0,14],ra:[84,16,0,14],ll:[72,10,104,40],rl:[60,10,104,40]});
const prone=P({pr:86,sp:-10,hp:-30,la:[160,26,0,20],ra:[150,34,0,30],ll:[-4,12,14,40],rl:[2,16,30,40]});
const poke=P({pr:28,sp:18,hp:-10,la:[-16,50,0,40],ra:[50,50,0,40],ll:[10,8,56,0],rl:[62,4,20,10]});
const siton=P({pr:-16,sp:34,hp:24,la:[34,24,0,60],ra:[34,24,0,60],ll:[92,14,96,10],rl:[86,14,92,10]});
const rise=P({pr:44,sp:16,hp:-26,la:[60,20,0,20],ra:[30,30,0,60],ll:[84,8,96,-10],rl:[-6,10,80,36]});
const sj=P({pr:72,sp:44,hp:-14,la:[142,14,0,62],ra:[142,14,0,62],ll:[84,6,118,48],rl:[84,6,118,48]}),kn=P({pr:4,sp:4,hp:-20,la:[166,24,0,10],ra:[166,24,0,10],ll:[2,7,92,44],rl:[2,7,92,44]});
export let stage,ball,PL={},LIVE=[],CEL=[],SUJ=[],rg,rg2;
export function init(j){loadBody(j);
  const bc=document.createElement('canvas');bc.width=560;bc.height=26;const b=bc.getContext('2d');b.fillStyle='#181a3c';b.fillRect(0,0,560,26);
  b.fillStyle='#f0b51f';b.fillRect(200,0,104,26);b.fillStyle='#12804a';b.fillRect(304,0,120,26);b.fillStyle='#d3152a';b.fillRect(456,0,104,26);
  put(b,text('أجوان مصرية',21,{stroke:0,grad:['#ffffff','#ffffff','#a9d4f5']}),100,13);put(b,text('غانا ٢٠٠٨',19,{stroke:0,grad:['#181a3c']}),252,13);put(b,text('نهائي أفريقيا',19,{stroke:0,grad:['#ffffff']}),364,13);put(b,text("77'",19,{stroke:0,grad:['#ffd84a','#ff9b2b']}),440,13);put(b,text('جووون',21,{stroke:0,grad:['#ffffff']}),508,13);
  stage=new Stage(bc,{track:0,crowd:[['#d8182a',3.2],['#9c1424',1.4],['#f3c62c',2.4],['#12904d',2.4],['#e8e6ef',2.2],['#2c3050',4],['#17162a',4],['#4a4668',2.4]]});setStage(stage);const S=stage.scene;
  const add=(n,k,L=LIVE)=>{const p=new Player(S,k);PL[n]=p;L.push(p);return p;};const A=KIT.egy,C=KIT.cmr,h=T.hits;
  add('z9',{kit:A,n:9,skin:SK.a,path:[[-.6,18.4,-13.4],[.9,30.4,-10.7],[1.7,36.2,-9.2],[2.0,37.35,-8.75,'stop'],[3.35,37.7,-8.7],[3.9,38.05,-8.75],[4.4,38.15,-8.6],[4.65,38.55,-8.35],[5.0,39.9,-7.9],[5.28,40.75,-7.45],[5.7,41.6,-6.9],[6.4,42.6,-5.4],[7.8,46,2]],
    act:[{t0:1.78,t1:4.98,yaw:PI/2,fi:.25,fo:.3,keys:[[0,guard],[.30,guard],[.45,wind],[h[0]-1.78,barge,'i'],[h[0]-1.6,guard],[h[1]-1.93,wind],[h[1]-1.78,barge,'i'],[h[1]-1.6,guard],[h[2]-1.95,wind],[h[2]-1.78,barge,'i'],[1.82,tangle],[2.08,allfours],[2.32,allfours],[2.58,rise],[2.74,guard],[2.87,poke,'i'],[3.0,poke],[3.2,guard]]},kick(T.pass,flip),
      {t0:T.line+.1,t1:12,fi:.3,keys:u=>{const r=runPose(u*12,.9);r.la=[165,22,0,10];r.ra=[165,22,0,10];return r;}}]});
  add('s4',{kit:C,n:4,skin:SK.c,hair:'dreads',hairc:'#2c1a12',path:[[-.6,21.6,-12],[.9,31.8,-10.2],[1.7,37.0,-8.75],[2.0,38.15,-8.55,'stop'],[2.35,38.2,-8.55],[2.6,38.4,-8.5],[2.85,38.42,-8.5],[3.1,38.62,-8.45],[3.35,38.66,-8.45],[3.9,39.0,-8.3,'stop'],[9,39.0,-8.3]],
    act:[{t0:1.75,t1:19,yaw:PI/2,fi:.25,keys:[[0,shield],[h[0]-1.75,shield],[h[0]-1.67,reel(1),'o'],[h[0]-1.42,shield],[h[1]-1.75,shield],[h[1]-1.67,reel(2),'o'],[h[1]-1.42,shield],[h[2]-1.75,shield],[h[2]-1.65,reel(3),'o'],[1.92,tangle],[2.2,prone],[3.0,prone],[4.6,prone],[5.3,siton],[5.7,P({...siton,la:[118,50,0,138],ra:[118,50,0,138]})]]}]});
  add('t22',{kit:A,n:22,skin:SK.a,beard:1,path:[[-.6,9,6],[2,20,4.6],[4,28.2,2.6],[5.3,34.0,.6],[5.8,36.45,-.35],[6.1,37.55,-.66],[6.5,38.7,-.6],[7.0,41,.6],[7.9,45.5,5]],act:[kick(T.hit,flip),{t0:T.line+.05,t1:12,fi:.3,keys:u=>{const r=runPose(u*12.5,.9),a=arms(u);r.la=a.la;r.ra=a.ra;return r;}}]});
  add('e17',{kit:A,n:17,skin:SK.b,path:[[-.6,14,12],[3,27,11],[6,36,8.5],[7.8,43,4]]});
  add('e8',{kit:A,n:8,skin:SK.b,path:[[-.6,6,-4],[3,18,-4.5],[6,27.5,-4],[7.8,35,-1]]});
  const d=(n,k)=>add(n,{kit:C,skin:SK.c,hair:'buzz',...k});
  d('d1',{n:5,path:[[-.6,20,2],[2,34.5,-1.4],[4.2,39.4,-2.2],[5.3,41.1,-2.6],[5.9,41.6,-2.0],[6.6,43,-.4],[8,45,0]],act:[sad(6.95)]});
  d('d2',{n:3,skin:SK.d,hair:'short',path:[[-.6,22,8],[2.4,37,5.6],[4.6,41.4,4.2],[5.6,41.9,3.6],[6.1,41.5,2.7],[6.9,42.6,2.6],[8,44,3]],act:[{t0:5.95,t1:6.6,keys:[[0,std],[.22,P({pr:8,pt:12,sp:10,la:[-10,60,0,30],ra:[20,70,0,20],ll:[6,14,40,0],rl:[34,40,14,0]}),'o'],[.65,std]]},sad(6.95,knees)]});
  d('d3',{n:8,skin:SK.d,path:[[-.6,10,3],[2.5,22,2.4],[4.6,30.4,2.2],[6.1,34.6,1.0],[7,38,1.4],[8,40,2]],act:[sad(7.0)]});
  d('d4',{n:12,path:[[-.6,8,-16],[3,24,-14],[6,35,-11],[7.8,39,-9]],act:[sad(7.0)]});
  d('d5',{n:15,path:[[-.6,2,10],[3,16,11],[6,29,10],[7.8,36,8]]});
  add('gk',{kit:KIT.gk,n:1,skin:SK.d,hair:'buzz',hairc:'#120d14',path:[[-.6,49.5,-.6],[2.5,50.6,-1.7],[5.2,51.0,-1.6],[6.0,51.1,-.35],[6.28,51.15,.15],[6.72,51.3,1.45],[7.0,51.4,1.85,'stop'],[9.5,51.4,1.9]],
    act:[{t0:-.5,t1:19,yaw:-PI/2,fi:.01},{t0:2,t1:19,fi:.4,keys:[[0,std],[.6,ready],[4.18,ready],[4.36,flip(push),'i'],[4.70,flip(dive),'o'],[4.94,flip(down),'l'],[5.6,flip(down)]],air:u=>{const q=(u-4.3)/.55;return q>0&&q<1?.5*4*q*(1-q):0;}}]});
  add('ref',{kit:KIT.ref,n:0,skin:SK.c,hair:'buzz',path:[[-.6,10,-6],[3,25,-3],[6,31,-2.6],[7.8,34,-2]]});
  /* celebration run */
  const run=(sp,k)=>({t0:19,t1:29,fi:.001,fo:.001,keys:u=>{const r=runPose(u*sp,.82);k&&k(r,u);return r;}});
  add('c22',{kit:A,n:22,skin:SK.a,beard:1,path:[[19.5,47.5,13],[21.5,37,17.2],[23.5,26.5,21.4]],act:[run(11.5,(r,u)=>{const w=ss(u,1.3,1.8),a=arms(u);r.la=r.la.map((q,i)=>lerp(q,a.la[i],w));r.ra=r.ra.map((q,i)=>lerp(q,a.ra[i],w));r.hp=-6;r.pr=7;})]},CEL);
  add('c9',{kit:A,n:9,skin:SK.a,path:[[19.5,52.6,12.2],[21.5,41.4,16.6],[23.5,29.4,21.0]],act:[run(12.2,(r,u)=>{r.la=[162,22,0,14];r.ra=[162+10*Math.sin(u*12),22,0,14];})]},CEL);
  add('c17',{kit:A,n:17,skin:SK.b,path:[[19.5,53,16],[21.5,42,20.4],[23.5,31,24.2]],act:[run(11.8,r=>{r.la=[165,18,0,20];})]},CEL);
  [[45,6.5,5,sad(19)],[42.6,3.2,8,sad(19,knees)],[47,9.6,3,sad(19)]].forEach((q,i)=>add('cs'+i,{kit:C,skin:[SK.c,SK.d,SK.d][i],hair:'buzz',n:q[2],x:q[0],z:q[1],yaw:[-1.2,.6,2.4][i],act:[q[3]]},CEL));
  /* sujood */
  [[0,0,22,SK.a,1],[-1.5,-.5,9,SK.a,0],[1.45,-.45,17,SK.b,0],[-2.35,-1.75,8,SK.b,0],[2.3,-1.7,7,SK.b,0],[-.8,-2.75,20,SK.a,0],[.85,-2.85,14,SK.b,0]].forEach((q,i)=>{const dl=[0,.10,.16,.22,.28,.2,.3][i];
    add('j'+i,{kit:A,n:q[2],skin:q[3],beard:q[4],x:34+q[0],z:22+q[1],yaw:0,act:[{t0:29,t1:40,fi:.001,fo:.001,keys:[[0,kn],[1.12+dl,kn],[1.62+dl,sj],[6,sj]]}]},SUJ);});
  ball=new Ball(S);rg=ring(S,'#ffd23c',.8);rg2=ring(S,'#ffffff',.55);}
/* ---- ball ---- */
const B=[[-.6,20,-12.6,5.2],[.55,31.6,-10.1,.15],[.95,34.4,-9.5,.75],[1.3,36.4,-9.0,.15],[1.9,38.75,-8.55,.15],[2.35,38.95,-8.5,.15],[2.85,39.2,-8.45,.15],[3.35,39.4,-8.4,.15],[4.0,39.75,-8.2,.15],[4.65,39.5,-8.15,.15],[5.0,40.6,-7.55,.15],[T.pass,41.25,-7.15,.15]];
const BP=V(41.25,.15,-7.15),B3=V(38.12,.16,-.36),B4=V(52.5,.34,2.98),B5=V(54.35,.5,3.3);
export function ballAt(s){
  if(s<T.pass){let i=0;while(i<B.length-2&&s>B[i+1][0])i++;const a=B[i],b=B[i+1],u=clamp((s-a[0])/(b[0]-a[0]));if(i==0)return arc(s,a[0],b[0],V(a[1],a[3],a[2]),V(b[1],b[3],b[2]));let y=a[3];if(i==1||i==2)y=.15+.65*Math.sin(PI*(i==1?u*.5:.5+u*.5));return V(lerp(a[1],b[1],u),y,lerp(a[2],b[2],u));}
  if(s<T.hit){const k=(s-T.pass)/(T.hit-T.pass),e=1-(1-k)**1.35;return BP.clone().lerp(B3,e);}
  if(s<T.line){const k=(s-T.hit)/(T.line-T.hit);const p=B3.clone().lerp(B4,k);p.y=.16+.55*4*k*(1-k)*.5+.18*k;return p;}
  if(s<T.net)return B4.clone().lerp(B5,(s-T.line)/(T.net-T.line));
  const u=s-T.net;return V(54.35-1.0*(1-Math.exp(-u*2.2)),Math.max(.15,.5+.9*u-4.9*u*u),3.3-.8*(1-Math.exp(-u*2)));}
function smoothBall(s,w=.35){const a=V(0,0,0);for(let i=-6;i<=6;i++)a.add(ballAt(s+i*w/6));return a.multiplyScalar(1/13);}
/* ---- cameras ---- */
const orb=(t,az,el,D,fov,sh=0,v=0)=>{const q=n=>sh*(hash(Math.floor(v*FPS)*3+n)-.5);stage.look([t[0]+Math.sin(az)*Math.cos(el)*D+q(1),t[1]+Math.sin(el)*D+q(2),t[2]+Math.cos(az)*Math.cos(el)*D+q(3)],[t[0]+q(4),t[1]+q(5),t[2]+q(6)],fov);};
function camera(v,s,shot){
  if(shot=='main'&&s<2){const b=smoothBall(s),k=ss(s,.7,1.9);orb([lerp(b.x-.6,b.x-.5,k),lerp(1.6,1.0,k),b.z],lerp(-2.45,-2.85,k),lerp(.50,.26,k),lerp(23,9.5,k),38);}
  else if(shot=='vs'){const u=(v-VS)/(DU-VS);orb([37.78,1.22,-8.6],-2.99+.10*u,.10,lerp(6.0,5.3,u),38);}
  else if(shot=='duel'){let sh=0;for(const h of T.hits)if(s>=h)sh+=.30*Math.exp(-(s-h)*13);const kv=v-VK;if(kv>0)sh+=.34*Math.exp(-kv*9);
    const dn=ss(s,3.45,4.0)*(1-ss(s,4.3,4.65)),z=ss(s,3.4,4.65);orb([lerp(38.35,38.75,z),lerp(1.12,.72,dn),-8.5],-2.92+.22*z,lerp(.17,.27,dn),lerp(6.4,6.9,z),38,sh,v);}
  else if(shot=='main'){const b=smoothBall(s,.25),t=PL.t22.pos,w=ss(s,5.25,6.0),e=ss(s,4.68,5.05);
    let tx=lerp(lerp(38.75,b.x-.6,e),t.x+1.5,w),ty=lerp(.9,1.15,w),tz=lerp(lerp(-8.5,lerp(b.z,t.z,.30),e),t.z-.3,w),D=lerp(lerp(6.9,15.5,e),11.5,ss(s,5.5,6.05)),az=lerp(-2.70,-2.30,ss(s,4.7,6.0)),el=lerp(.27,lerp(.50,.32,w),e);
    const g=ss(s,T.hit+.02,T.hit+.62),gb=ballAt(Math.min(s,T.net));tx=lerp(tx,lerp(gb.x,47.4,.4),g);tz=lerp(tz,gb.z*.75,g);ty=lerp(ty,1.2,g);D=lerp(D,24,g);el=lerp(el,.46,g);az=lerp(az,-2.12,g);
    const sh=s>T.line?.35*Math.exp(-(s-T.line)*4.5):s>=T.hit?.12*Math.exp(-(s-T.hit)*14):0;orb([tx,ty,tz],az,el,D,38,sh,v);}
  else if(shot=='replay'){const k=ss(s,T.hit,T.net);stage.look([55.75,1.05+.05*k,lerp(1.7,3.0,k)],[lerp(37,49,k*.7),lerp(1.5,.75,k),lerp(-1.2,2.95,k)],lerp(27,60,ss(s,T.hit-.05,T.net-.18)));}
  else if(shot=='celeb'){const p=PL.c22.pos,u=s-20,D=lerp(3.7,5.6,ss(u,1.3,2.6)),a=-1.19-.22*u;stage.look([p.x+Math.sin(a)*D,1.15+.25*ss(u,1.3,2.6),p.z+Math.cos(a)*D],[p.x,1.22,p.z],37);}
  else{const u=s-30,k=ss(u,1.0,2.7);orb([34,lerp(1.15,.35,k),lerp(21.9,21.0,k)],.20-.34*ss(u,0,2.9),lerp(.12,.50,k),lerp(7.4,12.4,k),38);}
}
/* ---- HUD ---- */
const HD={k:'#110c1a',s:'#c98a62',S:'#a76a48',h:'#1b1520',w:'#ffffff',d:'#8a5637',D:'#653c26',b:'#2c1a12',r:'#d8182a',g:'#12904d',y:'#f3c62c',e:'#8d93a8'};
const face=(sk,sh,hr,top,kit,beard)=>{const g=[...Array(16)].map(()=>Array(16).fill('.')),R=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(g[j]&&i>=0&&i<16)g[j][i]=c;};R(0,0,16,16,'k');R(1,1,14,14,kit);R(1,1,14,11,'.');
  R(4,3,8,9,sk);R(10,4,2,8,sh);R(3,7,1,2,sk);R(12,7,1,2,sh);R(3,2,10,3,hr);R(3,4,1,3,hr);R(12,4,1,3,hr);if(top=='dreads'){R(2,3,2,9,hr);R(12,3,2,9,hr);R(4,1,8,1,hr);}if(top=='buzz')R(3,4,10,1,sk);
  R(5,7,1,2,'k');R(9,7,1,2,'k');R(5,6,2,1,hr);R(9,6,2,1,hr);R(6,10,4,1,'k');if(beard){R(4,10,8,2,hr);R(6,10,4,1,'w');}R(3,12,10,3,kit);R(1,13,14,2,kit);return sprite(g.map(r=>r.join('')),HD);};
const F={z:face('s','S','h','','r'),t:face('s','S','h','','r',1),s:face('d','D','b','dreads','g'),k:face('D','k','h','buzz','e')};
const FL={egy:sprite(['rrrrrrrrrrrr','rrrrrrrrrrrr','wwwwwyywwwww','wwwwwyywwwww','kkkkkkkkkkkk','kkkkkkkkkkkk'].map(x=>x),{r:'#d8182a',w:'#ffffff',k:'#110c1a',y:'#e0a21c'}),cmr:sprite(['ggggrrrryyyy','ggggrrrryyyy','ggggryyryyyy','ggggryyryyyy','ggggrrrryyyy','ggggrrrryyyy'],{g:'#12904d',r:'#d0202c',y:'#f3c62c'})};
const star=on=>sprite(['....kk....','...kyyk...','kkkkyykkkk','kyyyyyyyyk','.kyyyyyyk.','..kyyyyk..','.kyyyyyyk.','.kyykkyyk.','.kkk..kkk.'],{k:'#110c1a',y:on?'#ffc928':'#3b3866'});const S1=star(1),S0=star(0);
function bar(x,X,w,hp,lag,right,c1,c2){box(x,X-2,64,w+4,18,'#110c1a');box(x,X,66,w,14,'#f4f5ff');box(x,X+2,68,w-4,10,'#3a0f1c');const L=(p,c)=>{const q=Math.round((w-4)*p);box(x,right?X+w-2-q:X+2,68,q,10,c);};L(lag,'#ffffff');L(hp,c1);const q=Math.round((w-4)*hp);box(x,right?X+w-2-q:X+2,75,q,3,c2);}
function fightHud(x,v,s,sl=0){ // left = Cameroon, right = Egypt
  const two=v>=VPASS+.25,Y=-Math.round(sl*120);x.save();x.translate(0,Y);
  let L=1,lag=1;const dm=(h,t,a)=>{const u=v-t;if(u>=0){L-=a;}if(u>=.25)lag-=a*ss(u,.25,.5);};
  if(!two){T.hits.forEach((h,i)=>dm(h,SEG[[3,5,7][i]][0],[.26,.27,.29][i]));dm(0,VK,.18);}else{dm(0,VHIT,.45);dm(0,VLINE,.55);}
  L=Math.max(0,L);const R=two?1:1-.18*ss(v,SEG[7][0]+.3,SEG[7][0]+.6),low=L<.3&&Math.floor(v*10)%2;
  bar(x,40,106,L,Math.max(L,lag),true,low?'#ff4a3c':L<.3?'#ff7d26':'#ffd23c',low?'#c4202a':'#f09a22');bar(x,214,106,R,R,false,'#5fd45a','#33a84a');
  box(x,154,56,52,38,'#110c1a');box(x,156,58,48,34,'#ffd23c');box(x,158,60,44,30,'#191633');put(x,text("77",18,{stroke:0,grad:['#ffffff','#ffd23c'],font:'"Press Start 2P"',w:400}),181,75);
  const fr=(f,X,c,fl)=>{box(x,X-2,54,36,36,'#110c1a');box(x,X,56,32,32,c);x.save();if(fl){x.translate(X+32,56);x.scale(-1,1);x.drawImage(f,0,0,32,32);}else x.drawImage(f,X,56,32,32);x.restore();};
  fr(two?F.k:F.s,6,v-(two?VLINE:VK)>0?'#3b394a':'#0b5a32',0);fr(two?F.t:F.z,322,'#6d1020',1);
  put(x,text(two?'كاميني':'سونج',17,{grad:['#ffffff'],stroke:2}),76,98);put(x,text(two?'تريكة':'زيدان',17,{grad:['#ffffff'],stroke:2}),284,98);
  x.restore();}
function titlePanel(x,o){const Y=60-Math.round(o*130);box(x,38,Y,284,70,'#110c1a');box(x,40,Y+2,280,66,'#c9d3ec');box(x,42,Y+4,276,62,'#191633');box(x,42,Y+4,276,26,'#262251');
  put(x,text('نهائي أمم أفريقيا 2008',18,{stroke:0,grad:['#ffffff']}),180,Y+17);img(x,FL.cmr,74,Y+48,3);img(x,FL.egy,286,Y+48,3);put(x,text('0-0',16,{stroke:0,grad:['#ffd23c','#ff9b2b'],font:'"Press Start 2P"',w:400}),181,Y+49);
  put(x,text("77'",10,{stroke:0,grad:['#ffffff'],font:'"Press Start 2P"',w:400}),118,Y+49);put(x,text("90'",10,{stroke:0,grad:['#6d6a95'],font:'"Press Start 2P"',w:400}),244,Y+49);}
function trail(x,s,hot){const t0=hot?T.hit:T.pass,n=hot?16:9;for(let i=n;i>0;i--){const q=s-i*(hot?.016:.03);if(q<t0)continue;const[a,b]=proj(ballAt(q));const z=hot?Math.max(3,16-i):6-i*.4,c=hot?(i<3?'#fff3a0':i<7?'#ffc02e':i<11?'#ff7d26':'#d93a2a'):'#ffffff',j=k=>hot?(hash(i*k+Math.floor(s*60))-.5)*5:0;box(x,a-z/2+j(1),b-z/2+j(2),z,z,c);}}
let shard=null;
function hud(x,v,s,shot){x.clearRect(0,0,HW,HH);const mid=shot=='duel'||shot=='main';
  if(shot=='main'&&v<VS){titlePanel(x,1-ss(v,-.2,.12));put(x,text('خناقة على الكاس!',42,{grad:HOT,skew:.14,stroke:3}),180,520,pop(v-.25,.14));
    marker(x,V(PL.z9.headW.x,PL.z9.headW.y+.05,PL.z9.headW.z),'#ff4a3c',null,v);}
  if(shot=='vs'){const u=v-VS,k=ss(u,0,.16),o=1-ss(u,1.0,1.15),q=k*o;
    x.fillStyle='#0b5a32';x.beginPath();x.moveTo(0,0);x.lineTo(HW,0);x.lineTo(HW,150*q-60);x.lineTo(0,230*q-60);x.fill();x.fillStyle='#b3121f';x.beginPath();x.moveTo(0,HH);x.lineTo(HW,HH);x.lineTo(HW,HH+60-230*q);x.lineTo(0,HH+60-150*q);x.fill();
    for(let i=0;i<HW;i+=3){box(x,i,150*q-60+(HW-i)/HW*80*q-3,3,6,'#ffd23c');box(x,i,HH+60-150*q-i/HW*80*q-3,3,6,'#ffd23c');}
    const sl=(1-k)*400;put(x,text('سونج',74,{grad:['#ffffff','#fff3a0','#ffd23c'],stroke:4,skew:.1}),118-sl,84-(1-o)*200);put(x,text('زيدان',74,{grad:['#ffffff','#ffe0dc','#ffb3a8'],stroke:4,skew:.1}),236+sl,566+(1-o)*200);
    if(u>.2&&o>.5)put(x,text('VS',46,{grad:HOT,stroke:4,skew:.2,font:'"Press Start 2P"',w:400}),180,425,pop(u-.2,.12));}
  if(mid&&v>=DU){
    if(shot=='main'&&s>T.pass&&s<T.hit)trail(x,s,false);if(shot=='main'&&s>=T.hit&&s<T.net+.25)trail(x,s,true);
    if(shot=='duel'){[3,5,7].forEach((i,n)=>{const u=v-SEG[i][0],p=PL.s4.hipW;burst(x,V(38.0+.2*n,1.25,-8.75),u,11+n*20,18+n*5,['#fff','#ffd23c','#ff9b2b'],70+18*n);
        if(u>0&&u<.52)put(x,text(['كتف ×1','كتف ×2','كومبو ×3'][n],[38,44,54][n],{grad:HOT,skew:.18,stroke:3}),[250,250,190][n],[190,190,190][n],pop(u,.1));});
      if(v-DU<.36)put(x,text('ابدأ!',70,{grad:HOT,stroke:4,skew:.16}),180,500,pop(v-DU,.1));
      const u=v-VK;burst(x,V(39.5,.3,-8.15),u,91,26,['#fff','#ffd23c','#ff4a3c'],120);if(u>0)put(x,text('K.O.',58,{grad:HOT,stroke:5,skew:.16,font:'"Press Start 2P"',w:400}),184,215,pop(u,.12));}
    if(shot=='main'){const u=v-VPASS;if(v-SEG[10][0]<.35)put(x,text('K.O.',58,{grad:HOT,stroke:5,skew:.16,font:'"Press Start 2P"',w:400}),184,215);
      if(u>0&&v<VSL+.12)put(x,text('تبديل! تريكة',46,{grad:ICE,stroke:3,skew:.14}),180,190,pop(u,.12));
      if(v>VPASS&&s<T.hit){const p=PL.t22.headW.clone();p.y+=.04;marker(x,p,'#ffd23c',v>VSL-.2?text('تريكة',19,{grad:HOT}):null,v);}
      if(v>VSL+.12&&v<VHIT)put(x,text('خلّصهااا!',46,{grad:HOT,stroke:3,skew:.16}),180,190,pop(v-VSL-.12,.12));
      burst(x,B3,v-VHIT,51,26,['#fff','#ffd23c','#ff7d26','#f0452f'],120);if(v>=VHIT&&v<VHIT+.5)put(x,text('القاضية!',62,{grad:HOT,stroke:4,skew:.16}),180,190,pop(v-VHIT,.12));
      if(s>T.line){const u=s-T.line;if(Math.floor(u*12)%6!=5)put(x,text('جووووون!',86,{grad:u<.9&&Math.floor(u*14)%2?['#ffffff','#fff3a0']:HOT,skew:.14,stroke:4}),180,480,pop(u,.14));}}
    fightHud(x,v,s,1-ss(v,DU,DU+.18));}
  if(shot=='replay'){if(s>=T.hit)trail(x,s,true);else trail(x,s,false);fightHud(x,VLINE+.6,s);if(Math.floor(v*2.4)%2==0){box(x,38,124,12,12,'#110c1a');box(x,40,126,8,8,'#ff3b3b');}put(x,text('إعادة',21,{grad:['#ffffff','#ffffff','#d5d9ee']}),78,130);}
  if(shot=='celeb'||shot=='sujood'){const u=v-CE;
    if(u<1){if(!shard){shard=document.createElement('canvas');shard.width=HW;shard.height=120;fightHud(shard.getContext('2d'),VLINE+.6,7);}
      const cw=24,ch=20;for(let j=2;j<6;j++)for(let i=0;i<15;i++){const cx=i*cw+12,cy=j*ch+10,vx=(cx-190)*2.6+(hash(i*9+j)-.5)*240,vy=-190-hash(i+j*5)*260;x.save();x.translate(Math.round(cx+vx*u),Math.round(cy+vy*u+620*u*u));x.rotate((hash(i*3+j)-.5)*16*u);x.imageSmoothingEnabled=false;x.beginPath();x.moveTo(-cw/2,-ch/2);x.lineTo(cw/2,-ch/2+4);x.lineTo(cw/2-6*hash(i),ch/2);x.lineTo(-cw/2+4,ch/2-2);x.clip();x.drawImage(shard,i*cw,j*ch,cw,ch,-cw/2,-ch/2,cw,ch);x.restore();}}
    confetti(x,v,CE+.35);
    const k=u-.7;if(k>0){const z=pop(k);x.save();x.translate(180,106);x.scale(z,z);x.translate(-180,-106);box(x,32,60,296,92,'#110c1a');box(x,34,62,292,88,'#ffd23c');box(x,37,65,286,82,'#191633');box(x,37,65,286,26,'#b3121f');
      put(x,text('الفائز: مصر',19,{stroke:0,grad:['#ffffff']}),180,78);img(x,cup,62,120,2.5);img(x,FL.egy,300,120,2.8);
      const six=u>1.75;for(let i=0;i<6;i++){const on=i<5?u>.85+i*.12:six;img(x,on?S1:S0,101+i*30,107,i==5&&six?2.4*pop(u-1.75,.2)+.15*Math.sin(v*12):2.3);}
      put(x,text(six?'البطولة السادسة':'خمس بطولات',19,{stroke:0,grad:[six?'#ffd23c':'#a9b0cc']}),178,133);x.restore();}
    if(shot=='sujood'){const q=v-SU-.75;if(q>0)put(x,text('أبطال أفريقيا',56,{grad:HOT,stroke:4,skew:.1}),180,512,pop(q));if(q>.3)put(x,text('2008',28,{grad:ICE,stroke:3,font:'"Press Start 2P"',w:400}),180,568,pop(q-.3));}}
  logo(x);}
const cup=sprite(CUP,CUPP);
let hc,hx2;
export function frame(v,out){const{s,shot}=at(v);const O=out.getContext('2d'),show=(L,b)=>L.forEach(p=>{p.visible=b;});const live=!['celeb','sujood'].includes(shot);
  show(LIVE,live);show(CEL,shot=='celeb');show(SUJ,shot=='sujood');(live?LIVE:shot=='celeb'?CEL:SUJ).forEach(p=>p.update(s));
  Object.values(PL).forEach((p,i)=>p.U.blink.value=Math.floor(v*30+i*17)%83<4?1:0);SUJ.forEach(p=>{if(s>31.4)p.U.blink.value=1;p.U.mouth.value=s<31.3?.8:0;});
  PL.t22.U.mouth.value=PL.z9.U.mouth.value=s>T.line+.2?1:0;PL.c22.U.mouth.value=.75+.3*Math.sin(v*9);PL.c9.U.mouth.value=PL.c17.U.mouth.value=1;PL.s4.U.mouth.value=s>2.35&&s<4.6?.8:0;
  PL.s4.U.flash.value=[3,5,7,9].some(i=>v>=SEG[i][0]&&v<SEG[i][0]+.07)?1:0;
  const b=live?ballAt(s):V(54,.15,2.3),b0=live?ballAt(s-.03):b;ball.set(b,live?(s<1.9||s>4.65?s*12:s*2):0,b.clone().sub(b0).length()>.02?b.clone().sub(b0).setY(0).normalize():V(1,0,0));ball.u.hot.value=live&&s>T.hit&&s<T.net?.35:0;
  const A=ss(s,T.net-.02,T.net+.05)*Math.exp(-Math.max(0,s-T.net-.05)*1.6);stage.goal.u.hit.value.set(54.5,.6,3.3);stage.goal.u.amp.value=live?.75*A:.12;
  rg2.visible=false;const q=shot=='main'&&s>4.68&&s<T.hit+.5?(v<VPASS?PL.z9.pos:PL.t22.pos):shot=='main'&&v<VS?PL.z9.pos:null;rg.visible=!!q;if(q){rg.position.set(q.x,.03,q.z);const z=v>VSL&&s<T.hit?1+.18*Math.sin(v*18):1;rg.scale.set(z,1,z);}
  camera(v,s,shot);const F2=t=>v>=t&&v<t+.05;
  stage.render(v,shot=='replay'?.15:(live?s>T.line:true)?1:shot=='duel'?.32:.22,F2(VHIT)||F2(VLINE)||F2(VK)?.55:F2(SEG[7][0])?.3:0);
  if(!hc){hc=document.createElement('canvas');hc.width=HW;hc.height=HH;hx2=hc.getContext('2d');}hud(hx2,v,s,shot);
  O.imageSmoothingEnabled=false;O.drawImage(stage.cv,0,0,1080,1920);O.drawImage(hc,0,0,1080,1920);
  if(v<CE)lens(O,(v-CE+.22)/.22);if(v>=CE&&v<CE+.1){O.fillStyle=`rgba(255,255,255,${1-(v-CE)/.1})`;O.fillRect(0,0,1080,1920);}
  const W1=[['#110c1a',-30,1160],['#ffffff',0,1100],['#d8182a',60,980],['#110c1a',330,440],['#ffffff',480,140]];wipe(O,v,RP,W1);wipe(O,v,SU,[['#110c1a',-30,1160],['#ffd23c',0,1100],['#d8182a',60,980],['#ffffff',330,440],['#d8182a',480,140]]);
  iris(O,v,DUR);}
