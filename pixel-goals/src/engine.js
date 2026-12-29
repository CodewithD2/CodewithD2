// Pixel Goals engine: low-res cel-shaded football renderer (three.js + custom GLSL)
import * as THREE from 'three';
export {THREE};
export const W=216,H=384;
const V3=THREE.Vector3, rad=Math.PI/180;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ss=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const hex=h=>new THREE.Color().setStyle(h,THREE.LinearSRGBColorSpace);

const SUN=new V3(-.42,.78,.46).normalize();      // light direction (towards light)
const HEAD=`precision highp float;precision highp int;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;`;
const mat=(o)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,...o,fragmentShader:HEAD+o.fragmentShader});

/* ------------------------------------------------------------------ pitch */
export const PITCH={L:52.5,W:34};
function ground(track=1){
  const m=mat({uniforms:{trk:{value:track}},vertexShader:`out vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`in vec3 p;uniform float trk;
  float h(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}
  float ln(float d,float w){float f=max(length(vec2(dFdx(d),dFdy(d))),1e-5);return step(abs(d),max(w,.62*f));}
  void main(){vec2 q=p.xz;vec2 a=abs(q);
   float g=.32;vec2 c=floor(q/g);vec2 cc=(c+.5)*g;
   float band=mod(floor((cc.x+52.5)/5.25),2.);
   vec3 A=vec3(.318,.722,.333),B=vec3(.235,.627,.290);vec3 col=mix(A,B,band);
   float px=max(length(dFdx(q)),length(dFdy(q)));
   if(px<.16){vec2 s=floor(q/.09);vec2 k=floor(s/vec2(9.,5.));vec2 l=mod(s,vec2(9.,5.));float r=h(k);
     if(r<.34){vec2 o=l-floor(vec2(h(k+3.)*5.,h(k+7.)*2.));bool v=(o==vec2(0,0)||o==vec2(1,1)||o==vec2(2,0));if(v)col*=r<.17?1.10:.90;}
   }
   vec2 bl=floor(q/vec2(1.9,1.1));float br=h(bl+19.);vec2 bf=abs(fract(q/vec2(1.9,1.1))-.5);
   if(br<.12&&floor(bf.x*8.)/8.+floor(bf.y*6.)/6.<.45)col*=1.07;
   bool inP=a.x<54.6&&a.y<36.;
   if(!inP){col=vec3(.17,.50,.31); if(trk>.5&&(a.x>56.6||a.y>37.6)){col=vec3(.62,.36,.40);float tr=max(a.x-56.6,a.y-37.6);if(abs(fract(tr/1.1)-.5)<.03+px*.25&&px<.5)col=vec3(.80,.62,.62);}}
   float L=0.;vec2 e=vec2(52.5,34.);
   if(a.x<52.56&&a.y<34.06){L=max(L,ln(a.x-e.x,.06));L=max(L,ln(a.y-e.y,.06));L=max(L,ln(q.x,.06));
     float r=length(q);L=max(L,ln(r-9.15,.06));if(r<.25)L=1.;
     if(a.x>35.9&&a.y<20.22){L=max(L,ln(a.x-36.,.06));L=max(L,ln(a.y-20.16,.06));}
     if(a.x>46.9&&a.y<9.22){L=max(L,ln(a.x-47.,.06));L=max(L,ln(a.y-9.16,.06));}
     vec2 pn=vec2(a.x-41.5,a.y);if(length(pn)<max(.14,px*.6))L=1.;
     if(a.x<36.)L=max(L,ln(length(pn)-9.15,.06));
     L=max(L,ln(length(a-e)-1.,.06));}
   col=mix(col,vec3(.93,.985,.95),L);
   oC=vec4(col,1.);oG=vec4(0.,0.,0.,1.);}`});
  const g=new THREE.PlaneGeometry(260,220).rotateX(-Math.PI/2);const o=new THREE.Mesh(g,m);o.renderOrder=-10;return o;
}
/* ---------------------------------------------------------------- stands */
const crowdU={t:{value:0},ex:{value:0}};
export const CROWD=[['#c4162c',2.6],['#8f1326',1.4],['#dfe2ee',3.2],['#2c3a66',5],['#3d4a78',4],['#17162a',4],['#5a6488',2]];
function crowd(pal=CROWD){
  const G=new THREE.Group(),pos=[],col=[],rot=[];
  const sum=pal.reduce((a,b)=>a+b[1],0);let n=0;
  const side=(ax,az,dx,dz,len,ry)=>{ // start, along dir, outward = perpendicular
    const ox=Math.sin(ry+Math.PI),oz=Math.cos(ry+Math.PI);
    for(let r=0;r<34;r++)for(let i=0;i<len/.62;i++){n++;if(hash(n)<.05)continue;
      const u=(i+(r%2)*.5+(hash(n*3.1)-.5)*.3)*.62,d=1.2+r*.86;
      pos.push(ax+dx*u+ox*d,1.15+r*.56,az+dz*u+oz*d);rot.push(ry);
      let k=hash(n*7.7)*sum,j=0;while((k-=pal[j][1])>0)j++;const c=hex(pal[j][0]);const f=1.0-.72*clamp(r/30);
      col.push(c.r*f,c.g*f,c.b*f,hash(n*1.7));}};
  const X=59.5,Z=41;
  side(X,-Z,0,1,2*Z,-Math.PI/2);side(-X,-Z,0,1,2*Z,Math.PI/2);side(-X,-Z,1,0,2*X,0);side(-X,Z,1,0,2*X,Math.PI);
  const g=new THREE.InstancedBufferGeometry();const q=new THREE.PlaneGeometry(.66,1.15);
  g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  g.setAttribute('ip',new THREE.InstancedBufferAttribute(new Float32Array(pos),3));
  g.setAttribute('ic',new THREE.InstancedBufferAttribute(new Float32Array(col),4));
  g.setAttribute('ir',new THREE.InstancedBufferAttribute(new Float32Array(rot),1));g.instanceCount=rot.length;
  const m=mat({side:THREE.DoubleSide,uniforms:crowdU,vertexShader:`in vec3 ip;in vec4 ic;in float ir;uniform float t,ex;out vec4 c;out vec2 u;out float dk;
   void main(){u=uv;c=ic;float j=ex*max(0.,sin(t*(9.+ic.a*4.)+ic.a*40.))*.42*step(.18,ic.a)+.03*sin(t*3.+ic.a*50.);
   dk=1.-.7*clamp((ip.y-1.)/17.,0.,1.);
   vec3 p=position;p.y+=j;p=vec3(p.x*cos(ir),p.y,-p.x*sin(ir));gl_Position=projectionMatrix*viewMatrix*vec4(p+ip,1.);}`,
  fragmentShader:`in vec4 c;in vec2 u;in float dk;uniform float ex;
   void main(){vec2 g=floor(u*vec2(8.,12.));vec3 k=c.rgb;float s=fract(c.a*7.);vec3 sk=mix(vec3(.80,.55,.40),vec3(.42,.25,.18),step(.5,s))*dk;
    vec3 hr=vec3(.09,.07,.11);bool arm=ex>.3&&fract(c.a*13.)<.5;
    if(g.y>=7.){ if(arm&&(g.x==0.||g.x==7.)){k=sk;}
      else{ if(g.x<2.||g.x>5.||g.y>=12.)discard; k=(g.y>=10.)?hr:sk; if(g.y==9.&&(g.x==2.||g.x==5.))k=hr; if(g.y==8.&&(g.x==3.||g.x==5.))k=hr*1.2;}}
    else { if(!(arm)&&(g.x==0.||g.x==7.)&&g.y>5.)discard; if(g.x<=0.||g.x>=7.)k*=.62; if(g.x>=5.)k*=.8;}
    oC=vec4(k,1.);oG=vec4(0.,0.,0.,1.);}`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;G.add(o);
  // dark tiers behind spectators + roof edge
  const flat=(c)=>mat({side:THREE.DoubleSide,uniforms:{c:{value:hex(c)}},vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 c;void main(){oC=vec4(c,1.);oG=vec4(0.,0.,0.,1.);}`});
  const slope=(len,ry,x,z)=>{const h=new THREE.Group();const L=len+60;
    const p=new THREE.Mesh(new THREE.PlaneGeometry(L,36.5),flat('#15101f'));p.rotation.x=-Math.PI/2+Math.atan2(.56,.86);p.position.set(0,.4+10,-1.6-15.2);h.add(p);
    const rf=new THREE.Mesh(new THREE.BoxGeometry(L,2.2,.5),flat('#0c0914'));rf.position.set(0,23,-32);h.add(rf);
    h.position.set(x,0,z);h.rotation.y=ry;G.add(h);};
  slope(2*Z,-Math.PI/2,X,0);slope(2*Z,Math.PI/2,-X,0);slope(2*X,0,0,-Z);slope(2*X,Math.PI,0,Z);
  return G;
}
function boards(cv){
  const G=new THREE.Group(),tx=new THREE.CanvasTexture(cv);tx.magFilter=tx.minFilter=THREE.NearestFilter;tx.generateMipmaps=false;tx.wrapS=THREE.RepeatWrapping;tx.colorSpace=THREE.NoColorSpace;
  const mk=(len,ry,x,z)=>{const m=mat({side:THREE.DoubleSide,uniforms:{m:{value:tx},r:{value:len/ (1.25*cv.width/cv.height)},t:crowdU.t},vertexShader:`out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`in vec2 u;uniform sampler2D m;uniform float r,t;void main(){vec3 c=u.y>.93?vec3(.80,.92,.98):texture(m,vec2(u.x*r,u.y/.93)).rgb;oC=vec4(c,1.);oG=vec4(0.,0.,0.,1.);}`});
   const o=new THREE.Mesh(new THREE.PlaneGeometry(len,1.35),m);o.position.set(x,.675,z);o.rotation.y=ry;G.add(o);};
  mk(82,-Math.PI/2,59.2,0);mk(82,Math.PI/2,-59.2,0);mk(118.4,0,0,-40.8);mk(118.4,Math.PI,0,40.8);return G;
}
/* ------------------------------------------------------------------ goal */
function solid(c,id,extra={}){return mat({uniforms:{c:{value:hex(c)},c2:{value:hex(extra.c2||c)},id:{value:id},sun:{value:SUN}},vertexShader:`out vec3 n;out float d;void main(){n=mat3(modelMatrix)*normal;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`in vec3 n;in float d;uniform vec3 c,c2,sun;uniform float id;void main(){oC=vec4(dot(normalize(n),sun)>.0?c:c2,1.);oG=vec4(id,0.,d,1.);}`});}
export class Goal{
  constructor(sx,id){this.g=new THREE.Group();const x=52.5*sx,hw=3.66,h=2.44,D=2.1*sx;const m=solid('#f7faff',id,{c2:'#b9c4dc'});
    const bar=(a,b,r)=>{const A=new V3(...a),B=new V3(...b),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize());this.g.add(o);};
    bar([x,0,-hw],[x,h,-hw],.07);bar([x,0,hw],[x,h,hw],.07);bar([x,h,-hw-.06],[x,h,hw+.06],.07);
    const P=[];const N=22,M=9,add=(f,nu,nv)=>{for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){if(i<nu)P.push(...f(i/nu,j/nv),...f((i+1)/nu,j/nv));if(j<nv)P.push(...f(i/nu,j/nv),...f(i/nu,(j+1)/nv));}};
    add((u,v)=>[x+D,v*h*.96,lerp(-hw,hw,u)],N*2,M*2);add((u,v)=>[x+D*v,h-.04*v*h,lerp(-hw,hw,u)],N*2,6);
    for(const s of[-1,1])add((u,v)=>[x+D*u,v*h*(1-.04*u),s*hw],8,M*2);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
    this.u={hit:{value:new V3(0,0,0)},amp:{value:0},ox:{value:sx}};
    const nm=mat({uniforms:this.u,vertexShader:`uniform vec3 hit;uniform float amp,ox;void main(){vec3 p=position;float d=length((p-hit)*vec3(.6,1.,1.));float k=amp*exp(-d*d*1.1);p.x+=ox*k;p.y+=.12*k;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`void main(){oC=vec4(.72,.78,.88,1.);oG=vec4(0.,0.,0.,1.);}`});
    const l=new THREE.LineSegments(g,nm);l.frustumCulled=false;this.g.add(l);}
}
/* ---------------------------------------------------------------- player */
let BODY,geoB,geoH={},INV;
export function loadBody(j){BODY=j;const mk=(o,head)=>{const g=new THREE.BufferGeometry(),n=o.v.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(o.v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setIndex(o.f);
   if(head){const si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=3;sw[i*4]=1;}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('part',new THREE.Float32BufferAttribute(new Float32Array(n).fill(6),1));}
   else{g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(o.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(o.sw,4));g.setAttribute('part',new THREE.Float32BufferAttribute(o.part,1));}return g;};
  geoB=mk(j.body);for(const k of['short','buzz','dreads'])geoH[k]=mk(j['hair_'+k],true);}
const VS=`in float part;out vec3 r,n,wp;out float d;flat out float pt;
#include <skinning_pars_vertex>
uniform float shad;uniform vec3 sun;
void main(){r=position;pt=part;
 #include <skinbase_vertex>
 vec4 sv=bindMatrix*vec4(position,1.);vec4 s=boneMatX*sv*skinWeight.x+boneMatY*sv*skinWeight.y+boneMatZ*sv*skinWeight.z+boneMatW*sv*skinWeight.w;
 vec4 nn=bindMatrix*vec4(normal,0.);vec4 m=boneMatX*nn*skinWeight.x+boneMatY*nn*skinWeight.y+boneMatZ*nn*skinWeight.z+boneMatW*nn*skinWeight.w;
 n=m.xyz;vec4 w=s;if(shad>.5){w.xyz-=sun*(w.y/sun.y);w.y=.015;}wp=w.xyz;vec4 v=viewMatrix*w;d=-v.z;gl_Position=projectionMatrix*v;}`;
const FS=`in vec3 r,n,wp;in float d;flat in float pt;uniform vec3 sun,shirt,shirt2,trim,shorts,shorts2,socks,sock2,boots,skin,hair,numc,S,D,gloves;uniform float id,shad,beard,mouth,blink,flash,lsl,stripe;uniform sampler2D num;uniform sampler2D fnum;
 void main(){
  if(shad>.5){oC=vec4(.10,.40,.27,1.);oG=vec4(0.,0.,0.,1.);return;}
  vec3 N=normalize(n);float l=dot(N,sun);vec3 c,k;vec3 q=vec3(abs(r.x),r.yz);
  k=skin*vec3(.70,.62,.66);c=skin;
  if(pt>5.5){c=hair;k=hair*.55; if(l>.72){c=hair*1.35+.03;}}
  else if(pt>4.5){ // head
    bool f=r.z>.03;
    if(beard>.5&&q.y<1.662&&q.y>1.57&&r.z>-.02&&!(q.x<.034&&abs(q.y-1.638)<.012)&&(q.y<1.635||q.x>.052||beard>1.5)){c=mix(skin,hair,.62);k=c*.72;}
    if(f){ float ex=q.x-.043; 
      if(abs(ex)<.0125&&abs(q.y-1.702)<(blink>.5?.005:.020)){c=vec3(.07,.05,.09);k=c;}
      else if(abs(ex)<.024&&abs(q.y-1.702)<.017&&blink<.5){c=vec3(.95);k=vec3(.78);}
      if(abs(ex)<.028&&abs(q.y-1.742-.08*ex)<.0085){c=hair*.8;k=c;}
      if(mouth<.5){if(q.x<.026&&abs(q.y-1.630)<.0065){c=skin*.42;k=c;}}
      else if(length((r.xy-vec2(0.,1.625))/vec2(.034,.024*mouth))<1.){c=r.y>1.625+.010*mouth?vec3(.96):vec3(.42,.06,.10);k=c*.85;}}
  }
  else if(pt>.5&&pt<2.5){ float t=dot(q-S,D); if(t<lsl){c=(stripe>.5&&fract(t/.09)<.5)?shirt2:shirt;if(t>lsl-.035)c=trim;k=c*vec3(.66,.64,.74);if(c.r>.8&&c.g>.8)k=vec3(.66,.71,.83);} else if(t>.50&&gloves.r>=0.){c=gloves;k=c*.7;} }
  else if(pt>2.5&&r.y<.90){ 
    if(r.y<.092||(r.z>.055&&r.y<.12)){c=boots;k=c*.6;if(r.y<.022){c=vec3(.93);k=vec3(.7);}}
    else if(r.y<.445){c=socks;if(r.y>.405)c=sock2;k=c*vec3(.66,.64,.74);}
    else if(r.y>.596){c=shorts;if(q.x>.185)c=shorts2;k=c*vec3(.66,.64,.74);if(c.r>.8&&c.g>.8)k=vec3(.66,.71,.83);
       if(r.z>0.&&r.x>.05){vec2 u=(r.xy-vec2(.075,.66))/vec2(.10,.09);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&texture(num,u).r>.5){c=numc;k=c*.75;}}}
  }
  else { if(r.y<.925+.0&&q.x<.2&&r.y<.90){c=shorts;k=c*.66;} else {
    c=shirt; if(stripe>.5&&fract(r.x/.082+.25)<.5)c=shirt2; else if(stripe<.5&&q.x>.135&&r.y<1.34&&q.x<.2)c=shirt2; if(r.y>1.475&&length(r.xz-vec2(0.,-.01))<.088)c=trim; if(r.y>1.51&&length(r.xz-vec2(0.,-.01))<.072)c=skin;
    vec2 u; if(r.z<0.){u=vec2((-r.x+.105)/.21,(r.y-1.13)/.235);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&texture(num,u).r>.5)c=numc;}
    else{u=vec2((r.x+.05)/.10,(r.y-1.235)/.105);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&texture(num,u).r>.5)c=numc;}
    k=c*vec3(.66,.64,.74);if(c.r>.8&&c.g>.8)k=vec3(.66,.71,.83);if(c==skin)k=skin*vec3(.7,.62,.66);}
  }
  vec3 o=l>.10?c:k; o=mix(o,vec3(1.),flash);
  oC=vec4(o,1.);oG=vec4(id,pt>5.5?5.:pt,d,1.);}`;
export function numTex(n){const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,48,48);x.fillStyle='#fff';
  const S7={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'},h=48,T=8;
  const dg=(d,o,w)=>{const s=S7[d],R=(a,b,p,q)=>x.fillRect(o+a,b,p,q);if(d==1){R((w-T)/2,0,T,h);R((w-T)/2-5,3,6,T-1);return;}
    if(d==7){R(0,0,w,T);for(let i=0;i<h-T;i++)R(w-T-(i*.22),T+i,T,1);return;}
    if(s.includes('a'))R(0,0,w,T);if(s.includes('d'))R(0,h-T,w,T);if(s.includes('g'))R(0,20,w,T);if(s.includes('f'))R(0,0,T,26);if(s.includes('b'))R(w-T,0,T,26);if(s.includes('e'))R(0,22,T,26);if(s.includes('c'))R(w-T,22,T,26);};
  const s=String(n);if(n){if(s.length==1)dg(s,11,27);else{dg(s[0],s[0]=='1'?-2:0,22);dg(s[1],26,22);}}
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.NoColorSpace;return t;}
const J0=()=>({pr:0,pt:0,pw:0,sp:0,sw:0,sl:0,hp:0,hw:0,hl:0, la:[0,10,0,15],ra:[0,10,0,15], ll:[0,3,8,0],rl:[0,3,8,0], lift:0});
// joint pose: pr pelvis pitch(+fwd) pt pelvis roll pw twist | sp spine pitch sw twist sl lean | hp/hw/hl head
// la/ra arm [swing fwd, abduct, twist, elbow]  ll/rl leg [swing fwd, abduct, knee, foot]
export const pose=(o={})=>{const p=J0();for(const k in o)p[k]=Array.isArray(o[k])?o[k].slice():o[k];return p;};
export function mix(a,b,t){const o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>lerp(v,b[k][i],t)):lerp(a[k],b[k],t);return o;}
export function keyed(keys,t){ // [[t,pose,ease?]]
  if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(t<keys[i][0]){const u=(t-keys[i-1][0])/(keys[i][0]-keys[i-1][0]);const e=keys[i][2]||'s';return mix(keys[i-1][1],keys[i][1],e=='l'?u:e=='o'?1-(1-u)**3:e=='i'?u*u*u:u*u*(3-2*u));}return keys[keys.length-1][1];}
export function runPose(ph,a){ // a 0..1 intensity
  const s=Math.sin(ph),leg=q=>{const th=lerp(18,48,a)*Math.sin(q)+lerp(4,14,a);const kn=lerp(10,14,a)+lerp(28,98,a)*Math.pow(Math.max(0,Math.cos(q+.55)),1.2);return[th,2,kn,-12*Math.cos(q)*a];};
  const arm=q=>[lerp(14,52,a)*Math.sin(q)-4*a,lerp(9,15,a),0,lerp(22,88,a)];
  return pose({pr:lerp(2,13,a),pw:9*a*s,pt:3*a*Math.cos(ph),sp:lerp(1,6,a),sw:-20*a*s,hp:-lerp(0,12,a),hw:8*a*s,ll:leg(ph),rl:leg(ph+Math.PI),la:arm(ph+Math.PI),ra:arm(ph),lift:.07*a*Math.pow(Math.abs(Math.sin(ph*1)),2)});}
const idp=(t,s)=>pose({sp:4+1.5*Math.sin(t*3+s),la:[4,14,0,24],ra:[2,14,0,22],ll:[6,6,12,0],rl:[-4,6,12,0],hp:-2});
const PTS=[['footL',[.115,.0,.18]],['footL',[.105,0,-.06]],['footR',[-.115,.0,.18]],['footR',[-.105,0,-.06]],['shinL',[.105,.5,.07]],['shinR',[-.105,.5,.07]],['foreL',[.56,1.02,0]],['foreR',[-.56,1.02,0]],['head',[0,1.70,.12]],['head',[0,1.84,0]],['head',[0,1.70,-.13]],['pelvis',[0,.95,-.17]],['pelvis',[0,.95,.15]],['pelvis',[.16,.92,0]],['pelvis',[-.16,.92,0]],['chest',[.1,1.36,.14]],['chest',[-.1,1.36,.14]],['chest',[.13,1.40,-.13]],['chest',[-.13,1.40,-.13]],['foreL',[.42,1.18,-.04]],['foreR',[-.42,1.18,-.04]]].map(([b,p])=>[b,new V3(...p)]);
const E=new THREE.Euler(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion();
let NID=2;
export class Player{
  constructor(scene,k){this.k=k;this.id=NID++;this.h=k.h||1;this.bones={};const list=[];
    for(const b of BODY.bones){const o=new THREE.Bone();o.name=b;this.bones[b]=o;list.push(o);const p=BODY.par[b],a=BODY.piv[b];if(p){const q=BODY.piv[p];o.position.set(a[0]-q[0],a[1]-q[1],a[2]-q[2]);this.bones[p].add(o);}else o.position.set(...a);}
    this.root=new THREE.Group();this.root.add(this.bones.pelvis);scene.add(this.root);this.root.updateMatrixWorld(true);
    this.sk=new THREE.Skeleton(list);
    const kit=k.kit,U={sun:{value:SUN},id:{value:this.id},shad:{value:0},beard:{value:k.beard||0},mouth:{value:0},blink:{value:0},flash:{value:0},lsl:{value:kit.long?.50:.245},stripe:{value:kit.stripe||0},num:{value:numTex(k.n||0)},S:{value:new V3(...BODY.S)},D:{value:new V3(...BODY.D)},gloves:{value:kit.gloves?hex(kit.gloves):new THREE.Color(-1,0,0)}};
    for(const c of['shirt','shirt2','trim','shorts','shorts2','socks','sock2','boots','numc'])U[c]={value:hex(kit[c]||kit[{shirt2:'shirt',trim:'shirt',shorts2:'shorts',sock2:'socks'}[c]]||'#111119')};
    if(k.boots)U.boots={value:hex(k.boots)};U.skin={value:hex(k.skin)};U.hair={value:hex(k.hairc||'#1b1520')};this.U=U;
    const mk=(g,sh)=>{const u={...U,shad:{value:sh}};const m=mat({uniforms:u,vertexShader:VS,fragmentShader:FS,side:sh?THREE.DoubleSide:THREE.FrontSide});
      const o=new THREE.SkinnedMesh(g,m);o.bind(this.sk,new THREE.Matrix4());o.frustumCulled=false;o.renderOrder=sh?-5:0;if(sh)m.depthWrite=false;scene.add(o);return o;};
    this.ms=[mk(geoB,0),mk(geoB,1)];if(k.hair!=='bald')this.ms.push(mk(geoH[k.hair||'short'],0),mk(geoH[k.hair||'short'],1));
    this.path=k.path;this.act=k.act||[];if(this.path)this.bake();}
  set visible(v){this.ms.forEach(m=>m.visible=v);} get visible(){return this.ms[0].visible;}
  bake(){const P=this.path,t0=P[0][0],t1=P[P.length-1][0],dt=1/60;this.B=[];this.t0=t0;let ph=hash(this.id)*6,yaw=null;
    const tan=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=Math.max(1e-3,b[0]-a[0]);return P[i][3]=='stop'?[0,0]:[(b[1]-a[1])/d,(b[2]-a[2])/d];};
    const at=t=>{let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const a=P[i],b=P[i+1]||a,d=b[0]-a[0]||1,u=clamp((t-a[0])/d),T=tan(i),R=P[i+1]?tan(i+1):T,u2=u*u,u3=u2*u;const f=j=>(2*u3-3*u2+1)*a[1+j]+(u3-2*u2+u)*d*T[j]+(-2*u3+3*u2)*b[1+j]+(u3-u2)*d*R[j];return[f(0),f(1)];};
    for(let t=t0;t<=t1+dt;t+=dt){const a=at(t-dt/2),b=at(t+dt/2),p=at(t);const vx=(b[0]-a[0])/dt,vz=(b[1]-a[1])/dt,v=Math.hypot(vx,vz);
      const ty=v>.7?Math.atan2(vx,vz):yaw;if(yaw===null)yaw=ty??(this.k.yaw??0);else if(ty!==null){let d=((ty-yaw+Math.PI*3)%(Math.PI*2))-Math.PI;yaw+=d*Math.min(1,dt*9);}
      ph+=v*dt*Math.PI*2/lerp(1.9,4.1,clamp(v/8));this.B.push([p[0],p[1],yaw,v,ph]);}}
  setPose(p,x,z,yaw,air){const b=this.bones,s=this.h;
    const R=(o,x,y,z,ord='YXZ')=>{E.set(x*rad,y*rad,z*rad,ord);o.quaternion.setFromEuler(E);};
    R(b.pelvis,p.pr,p.pw,p.pt);R(b.spine,p.sp*.5,p.sw*.5,p.sl*.5);R(b.chest,p.sp*.5,p.sw*.5,p.sl*.5);R(b.head,p.hp,p.hw,p.hl);
    const arm=(n,f,a,sd)=>{E.set(-a[0]*rad,a[2]*rad*sd,sd*a[1]*rad,'YXZ');Q.setFromEuler(E);Q2.setFromAxisAngle(new V3(0,0,1),-sd*50*rad);n.quaternion.copy(Q).multiply(Q2);
      const ax=new V3(1,0,0).applyAxisAngle(new V3(0,0,1),sd*50*rad);f.quaternion.setFromAxisAngle(ax,-a[3]*rad);};
    arm(b.armL,b.foreL,p.la,1);arm(b.armR,b.foreR,p.ra,-1);
    const leg=(n,k,f,a,sd)=>{E.set(-a[0]*rad,0,sd*a[1]*rad,'XYZ');n.quaternion.setFromEuler(E);R(k,a[2],0,0);R(f,a[3],0,0);};
    leg(b.legL,b.shinL,b.footL,p.ll,1);leg(b.legR,b.shinR,b.footR,p.rl,-1);
    this.root.position.set(x,0,z);this.root.rotation.set(0,yaw,0);this.root.scale.setScalar(s);b.pelvis.position.y=.98;this.root.updateMatrixWorld(true);
    let mn=9;const v=new V3();for(const[bn,q]of PTS){const a=BODY.piv[bn];v.copy(q).sub(new V3(...a)).applyMatrix4(b[bn].matrixWorld);mn=Math.min(mn,v.y);}
    b.pelvis.position.y+=(-mn)/s+p.lift+(air||0);this.root.updateMatrixWorld(true);this.sk.update();
    this.pos=new V3(x,0,z);this.headW=v.set(0,.36,0).applyMatrix4(b.head.matrixWorld).clone();this.hipW=v.set(0,0,0).applyMatrix4(b.pelvis.matrixWorld).clone();}
  update(t){let x,z,y,p;if(this.B){const i=clamp((t-this.t0)*60,0,this.B.length-1),a=this.B[Math.floor(i)],b=this.B[Math.min(this.B.length-1,Math.floor(i)+1)],u=i%1;
      x=lerp(a[0],b[0],u);z=lerp(a[1],b[1],u);y=lerp(a[2]??0,b[2]??0,Math.abs((a[2]??0)-(b[2]??0))>3?0:u);const v=lerp(a[3],b[3],u),ph=lerp(a[4],b[4],u);
      p=mix(idp(t,this.id),runPose(ph,clamp((v-1)/6.5)),ss(v,.3,1.8));}
    else{x=this.k.x||0;z=this.k.z||0;y=this.k.yaw||0;p=idp(t,this.id);}
    let air=0;for(const a of this.act){ // {t0,t1,keys,fi,fo,yaw,air}
      if(t<a.t0||t>a.t1)continue;const w=Math.min(ss(t,a.t0,a.t0+(a.fi??.12)),1-ss(t,a.t1-(a.fo??.15),a.t1+1e-4));
      if(a.keys)p=mix(p,typeof a.keys=='function'?a.keys(t-a.t0,t):keyed(a.keys,t-a.t0),w);
      if(a.yaw!==undefined){const ty=typeof a.yaw=='function'?a.yaw(t):a.yaw;let d=((ty-y+Math.PI*5)%(Math.PI*2))-Math.PI;y+=d*w;}
      if(a.air)air+=a.air(t-a.t0)*w;}
    this.setPose(p,x,z,y,air);}
}
/* ------------------------------------------------------------------ ball */
export class Ball{
  constructor(scene,id=250){this.r=.135;const m=mat({uniforms:{sun:{value:SUN},id:{value:id},hot:{value:0}},vertexShader:`out vec3 r,n;out float d;void main(){r=normalize(position);n=mat3(modelMatrix)*normal;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`in vec3 r,n;in float d;uniform vec3 sun;uniform float id,hot;void main(){float l=dot(normalize(n),sun);vec3 c=vec3(.99,.99,1.);
     vec3 a=abs(r);float w=abs(sin(atan(r.z,r.x)*1.5)*.45-r.y);if(w<.15)c=vec3(.13,.13,.20);if(a.y>.90)c=vec3(.13,.13,.20);
     vec3 k=c*vec3(.70,.74,.86);vec3 o=l>.05?c:k;o=mix(o,vec3(1.,.93,.55),hot);oC=vec4(o,1.);oG=vec4(id,0.,d,1.);}`});
    this.u=m.uniforms;this.m=new THREE.Mesh(new THREE.SphereGeometry(this.r,20,14),m);scene.add(this.m);
    this.s=new THREE.Mesh(new THREE.CircleGeometry(this.r*1.05,14).rotateX(-Math.PI/2),mat({uniforms:{},vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`void main(){oC=vec4(.10,.40,.27,1.);oG=vec4(0.,0.,0.,1.);}`}));this.s.renderOrder=-4;scene.add(this.s);this.last=null;}
  set(p,dist,dir){this.m.position.copy(p);this.s.position.set(p.x+.42/.78*(p.y-.1)*1,.02,p.z-.46/.78*(p.y-.1));
    const ax=new V3(dir.z,0,-dir.x);if(ax.lengthSq()>1e-6)this.m.quaternion.setFromAxisAngle(ax.normalize(),dist/this.r*.55);}
}
/* ------------------------------------------------------------------ ring */
export function ring(scene,color,R=.75){const o=new THREE.Mesh(new THREE.RingGeometry(R-.07,R+.07,40).rotateX(-Math.PI/2),mat({uniforms:{c:{value:hex(color)}},vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 c;void main(){oC=vec4(c,1.);oG=vec4(0.,0.,0.,1.);}`}));o.position.y=.03;o.renderOrder=-3;scene.add(o);return o;}
/* ---------------------------------------------------------------- render */
export class Stage{
  constructor(boardCanvas,o={}){this.cv=document.createElement('canvas');this.R=new THREE.WebGLRenderer({canvas:this.cv,antialias:false,preserveDrawingBuffer:true});this.R.setSize(W,H,false);this.R.outputColorSpace=THREE.LinearSRGBColorSpace;THREE.ColorManagement.enabled=false;
    this.scene=new THREE.Scene();this.scene.background=null;this.cam=new THREE.PerspectiveCamera(40,W/H,.05,400);
    this.scene.add(ground(o.track??1),crowd(o.crowd),boards(boardCanvas));this.goal=new Goal(1,200);this.goal2=new Goal(-1,201);this.scene.add(this.goal.g,this.goal2.g);
    this.rt=new THREE.WebGLRenderTarget(W,H,{count:2,type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});
    this.pm=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{a:{value:this.rt.textures[0]},g:{value:this.rt.textures[1]},fl:{value:0}},vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
     fragmentShader:`precision highp float;uniform sampler2D a,g;uniform float fl;out vec4 o;
     void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(a,p,0),m=texelFetch(g,p,0);vec3 k=c.a<.5?vec3(.055,.043,.086):c.rgb;ivec2 S=ivec2(${W-1},${H-1});
      bool e=false,inn=false;for(int i=0;i<4;i++){ivec2 d=i==0?ivec2(1,0):i==1?ivec2(-1,0):i==2?ivec2(0,1):ivec2(0,-1);vec4 q=texelFetch(g,clamp(p+d,ivec2(0),S),0);
        if(q.r>.5&&q.r!=m.r&&(m.r<.5||q.b<m.b))e=true;
        if(m.r>1.5&&m.r<199.&&q.r==m.r&&q.g!=m.g&&q.b<m.b-.055)inn=true;}
      if(e)k=vec3(.067,.047,.10);else if(inn)k*=.42;
      o=vec4(mix(k,vec3(1.),fl),1.);}`});
    this.ps=new THREE.Scene();this.ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.pm));this.ps.children[0].frustumCulled=false;}
  look(p,q,fov=40,roll=0){this.cam.fov=fov;this.cam.position.set(...p);this.cam.up.set(Math.sin(roll),Math.cos(roll),0);this.cam.lookAt(...q);this.cam.updateProjectionMatrix();this.cam.updateMatrixWorld(true);}
  project(v){const q=new V3(v.x,v.y,v.z).project(this.cam);return{x:(q.x*.5+.5),y:(.5-q.y*.5),z:q.z};}
  render(t,ex,fl=0){crowdU.t.value=t;crowdU.ex.value=ex;this.pm.uniforms.fl.value=fl;this.R.setRenderTarget(this.rt);this.R.setClearColor(0,0);this.R.clear();this.R.render(this.scene,this.cam);this.R.setRenderTarget(null);this.R.render(this.ps,this.cam);}
}
