import re
s=open('../cpu-build-short/scene.js',encoding='utf8').read();c=open('../cpu-build-short/city.js',encoding='utf8').read()
L=s.split('\n')
def one(p):
    r=[l for l in L if l.startswith(p)];assert len(r)>=1,p;return r[0]
def cut(a,b):i=s.index(a);return s[i:s.index(b,i)]
open('mat.js','w',encoding='utf8').write(c[:c.index('export {cv};')]+'export {cv};\n')
H=["import * as T from 'three';","import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';","import {NOISE} from './glsl.js';","import {M,U,cv} from './mat.js';","import {HAND} from './hand.js';"]
H+=[one('const W=1080'),one('const cl='),one('const words='),one('await Promise.all'),one('const r=new T.WebGL'),one('const scene='),one('const sun='),one('const hemi='),
 cut('const G3=','// ---------- ice'),"const SUNV={value:new T.Vector3()};const V=(x,y,z)=>new T.Vector3(x,y,z);",
 cut('// ---------- puffs','// ---------- arcs').replace('wU.uSun','SUNV'),cut('// ---------- arcs','// ---------- timeline').replace('const V=(x,y,z)=>new T.Vector3(x,y,z);',''),
 cut('function camAt(','function screen('),one('const puffL='),one('const dm='),
 "const X2=new T.Group();scene.add(X2);"]
H+=[one(p) for p in('const me=','const rb=','const cyl=','const grp=','const between=','const back=','const land=','const kf=','const put=','const YE=','const dyn=','const scrM=','const txt=','const QC=','function qb(','const qbReset=','const arcP=','const lathe=','const skinM=','const hzT=','function lab(')]
H.append("skinM.vertexColors=true;"+"const nailM=M('#efb79a',{s:.05,amt:.12});nailM.vertexColors=true;")
H.append(one('const b64='))
HD=''.join(one(p)+'\n' for p in('const YL=','function num(','function cross(','function name9(','const fmt='))+cut('function bubble(','function cross(')
P=cut('// ---------- post','window.DUR=')
w=open('world.js',encoding='utf8').read();a=open('act.js',encoding='utf8').read()
open('scene.js','w',encoding='utf8').write('\n'.join(H)+'\n'+w+'\n'+P.replace('uDusk:skyU.uDusk','uDusk:skyU.uDusk')+HD+a)
print(len(open('scene.js').read()))
