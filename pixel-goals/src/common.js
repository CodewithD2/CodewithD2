// Shared by every episode: poses, ball arcs, HUD drawing helpers, transitions
import {THREE,clamp,lerp,ss,hash,pose,keyed,runPose,mix} from './engine.js';
import {HW,HH,text,put} from './hud.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
let stage;export const setStage=s=>{stage=s;};
export const SK={a:'#dba179',b:'#c98a62',c:'#8a5637',d:'#5f3a28',e:'#e6b48e'};
/* ---- poses ---- */
export const P=pose;
export const headUp=P({sp:-14,hp:-16,la:[35,75,0,50],ra:[30,80,0,55],ll:[12,8,40,30],rl:[-14,8,62,35]}),headHit=P({pr:8,sp:22,hp:14,la:[-20,60,0,40],ra:[-25,65,0,45],ll:[22,8,40,20],rl:[8,8,50,25]}),land=P({pr:14,sp:10,la:[10,45,0,40],ra:[5,45,0,40],ll:[34,8,55,0],rl:[14,10,50,0]});
export const std=P({sp:4,la:[4,14,0,24],ra:[2,14,0,22],ll:[6,6,12,0],rl:[-4,6,12,0]});
export const jump=(t,h=.5,len=.62)=>({t0:t-.42,t1:t+.62,keys:[[0,land],[.14,land],[.30,headUp],[.42,headHit,'o'],[.62,headUp],[.78,land],[1.04,std]],air:u=>{const q=(u-.18)/len;return q>0&&q<1?h*4*q*(1-q):0;}});
export const bL=P({pr:4,pw:28,pt:4,sp:4,sw:-26,sl:-6,hp:14,la:[-38,48,0,30],ra:[48,62,0,25],ll:[-52,14,95,25],rl:[14,4,24,0]}),cL=P({pr:-6,pw:-10,pt:8,sp:16,sw:12,sl:-10,hp:18,la:[-52,58,0,20],ra:[36,70,0,20],ll:[34,14,16,32],rl:[4,8,20,0]}),fL=P({pr:-14,pw:-34,pt:8,sp:20,sw:24,sl:-8,hp:8,la:[-40,66,0,25],ra:[62,55,0,30],ll:[86,-4,10,34],rl:[-8,8,10,14]});
export const flip=p=>({...p,pw:-p.pw,pt:-p.pt,sw:-p.sw,sl:-p.sl,hw:-p.hw,hl:-p.hl,la:p.ra,ra:p.la,ll:p.rl,rl:p.ll});
export const kick=(t,f=x=>x)=>({t0:t-.42,t1:t+.62,fi:.14,fo:.25,keys:[[0,f(std)],[.22,f(bL)],[.30,f(bL)],[.42,f(cL),'i'],[.56,f(fL),'o'],[.76,f(fL)],[1.04,f(std)]]});
export const ready=P({pr:18,sp:16,hp:-22,la:[30,40,0,55],ra:[30,40,0,55],ll:[42,16,62,-8],rl:[42,16,62,-8]});
export const push=P({pr:10,pt:30,sp:6,sl:14,hw:10,la:[40,70,0,30],ra:[70,95,0,10],ll:[20,26,30,10],rl:[50,24,80,0]});
export const dive=P({pr:4,pt:82,sp:-4,sl:10,hl:-14,la:[26,178,0,6],ra:[8,182,0,0],ll:[-10,2,14,34],rl:[8,2,46,34]});
export const down=P({pr:26,pt:88,sp:14,sl:4,hp:14,la:[60,150,0,40],ra:[50,160,0,20],ll:[6,34,52,34],rl:[20,4,34,30]});
export const hands=P({sp:6,hp:16,la:[128,52,0,138],ra:[128,52,0,138],ll:[4,7,10,0],rl:[-6,7,12,0]});
export const knees=P({pr:10,sp:26,hp:22,la:[20,20,0,30],ra:[20,20,0,30],ll:[12,8,104,40],rl:[8,8,104,40]});
export const arms=u=>P({la:[10+4*Math.sin(u*9),96,0,8],ra:[10-4*Math.sin(u*9),96,0,8]});
export const sad=(t,k=hands)=>({t0:t,t1:19,keys:[[0,std],[.4,k]],fi:.3});

export const arc=(t,t0,t1,a,b,g=9.8)=>{const T0=t1-t0,u=t-t0,k=u/T0;const vy=(b.y-a.y+.5*g*T0*T0)/T0;return V(lerp(a.x,b.x,k),a.y+vy*u-.5*g*u*u,lerp(a.z,b.z,k));};
export const HOT=['#fff3a0','#ffd23c','#ff9b2b','#f0452f'],ICE=['#ffffff','#ffffff','#bfe6ff','#7fc4ee'];
export const img=(x,c,cx,cy,s)=>{x.imageSmoothingEnabled=false;x.drawImage(c,Math.round(cx-c.width*s/2),Math.round(cy-c.height*s/2),Math.round(c.width*s),Math.round(c.height*s));};
export const box=(x,X,Y,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(h));};
export const pop=(u,d=.18)=>u<0?0:u<d?lerp(1.35,.92,u/d):u<d+.08?lerp(.92,1,(u-d)/.08):1;
export function proj(p){const q=stage.project(p);return[q.x*HW,q.y*HH,q.z];}
export function marker(x,p,c,lab,v){const[a,b]=proj(p);const y=Math.round(b-12+2*Math.sin(v*10));for(let i=0;i<6;i++)box(x,a-6+i,y-6+i,12-2*i,1,c);box(x,a-8,y-8,16,2,'#110c1a');if(lab)put(x,lab,a,y-17);}
export function burst(x,p,u,seed,n=16,col=['#fff','#ffd23c','#ff9b2b'],R=60){if(u<0||u>.45)return;const[a,b]=proj(p);for(let i=0;i<n;i++){const an=hash(seed+i)*6.28,r=R*(.35+hash(seed+i*3))*(1-(1-u/.45)**2),s=Math.max(2,6*(1-u/.45));box(x,a+Math.cos(an)*r-s/2,b+Math.sin(an)*r-s/2,s,s,col[i%col.length]);}
  if(u<.1){x.fillStyle='#fff';for(let i=0;i<8;i++){const an=i*PI/4,L=26;for(let q=8;q<L;q+=3)box(x,a+Math.cos(an)*q-2,b+Math.sin(an)*q-2,4,4,'#fff');}}}
export function confetti(x,v,t0){const u=v-t0;if(u<0)return;const C=['#e3202f','#ffffff','#ffd23c','#110c1a'];for(let i=0;i<70;i++){const y=((hash(i)*700+u*(90+90*hash(i*2)))%700)-40,X=hash(i*5)*HW+14*Math.sin(u*3+i);if(hash(i)*700+u*150<700*.0)continue;const f=Math.abs(Math.sin(u*6+i));box(x,X,y,5,2+5*f,C[i%4]);}}
export function wipe(o,v,t0,cols){const u=(v-t0+.2)/.4;if(u<0||u>1)return;const w=1080,h=1920,X=lerp(-1500,w+700,u);o.save();o.transform(1,0,-.55,1,.55*h/2,0);const seg=1500/ cols.length;cols.forEach((c,i)=>{o.fillStyle=c[0];o.fillRect(Math.round((X-1100+c[1])/15)*15,0,c[2],h);});o.restore();}
export function lens(O,e){if(e<=0||e>1)return;const r=lerp(60,1300,e*e*e);const px=15,cx=lerp(560,540,e),cy=lerp(1250,960,e);for(let y=-r-px;y<r+px;y+=px)for(let q=-r-px;q<r+px;q+=px){const d=Math.hypot(q,y);if(d>r+px)continue;const X=cx+q,Y=cy+y;if(X<-px||X>1080||Y<-px||Y>1920)continue;const m=q*.8+y*.6,k=y*.8-q*.6,w=Math.min(Math.abs(k-.38*r-.26*r*Math.sin(m/r*3.2)),Math.abs(k+.42*r-.26*r*Math.sin(m/r*3.2+1.6)));O.fillStyle=d>r-px*.7?'#110c1a':w<r*.12?'#24222f':(q+y>r*.55?'#b9c2de':'#ffffff');O.fillRect(Math.round(X/px)*px,Math.round(Y/px)*px,px,px);}}
export function iris(O,v,DUR){const k=v>DUR-.42?1-(v-(DUR-.42))/.36:v<.2?lerp(.42,1,v/.2):1;if(k<1){const r=Math.max(0,k)*1150;O.fillStyle='#110c1a';for(let y=0;y<1920;y+=15)for(let q=0;q<1080;q+=15)if(Math.hypot(q-540,y-900)>r)O.fillRect(q,y,15,15);}}
export function logo(x){put(x,text('أجوان',19,{grad:ICE,stroke:2}),322,22);put(x,text('مصرية',19,{grad:HOT,stroke:2}),322,42);}
