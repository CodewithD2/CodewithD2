import {init,frame,DUR,FPS,at} from './scene.js';
const f=async(n,u,d)=>{const a=new FontFace(n,`url(${u})`,d);await a.load();document.fonts.add(a);};
window.boot=async()=>{const F='/fonts/';await f('Lalezar',F+'lalezar-arabic-400-normal.woff2',{unicodeRange:'U+0600-06FF,U+200C-200E,U+2010-2011'});await f('Lalezar',F+'lalezar-latin-400-normal.woff2',{unicodeRange:'U+0000-00FF'});await f('Press Start 2P',F+'press-start-2p-latin-400-normal.woff2',{});
  init(await(await fetch('/assets/body.json')).json());const c=document.getElementById('o');window.draw=v=>{frame(v,c);};window.shot=(v,q)=>{frame(v,c);return c.toDataURL('image/jpeg',q||.95);};return{DUR,FPS};};
