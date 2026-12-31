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
