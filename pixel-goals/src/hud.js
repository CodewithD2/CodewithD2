// Pixel HUD: every glyph is thresholded so Arabic text looks like game pixel-art
export const HW=360,HH=640;
const cache=new Map();
export function text(str,size,o={}){const key=JSON.stringify([str,size,o]);if(cache.has(key))return cache.get(key);
  const font=`${o.w||900} ${size}px ${o.font||'Lalezar'}`,m=document.createElement('canvas').getContext('2d');m.font=font;const p=o.stroke??2,w=Math.ceil(m.measureText(str).width+12+p*2+(o.skew?size*.45:0)),h=Math.ceil(size*1.7)+p*2;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.font=font;x.textBaseline='middle';x.textAlign='center';x.direction=/[\u0600-\u06ff]/.test(str)?'rtl':'ltr';
  if(o.skew)x.setTransform(1,0,-o.skew,1,o.skew*h/2,0);x.fillStyle='#fff';x.fillText(str,w/2,h/2);
  const I=x.getImageData(0,0,w,h),A=new Uint8Array(w*h);let y0=h,y1=0;for(let i=0;i<w*h;i++)if(I.data[i*4+3]>(o.th||110)){A[i]=1;const y=i/w|0;y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const g=(o.grad||['#ffffff']).map(q=>[1,3,5].map(k=>parseInt(q.slice(k,k+2),16))),O=x.createImageData(w,h),dk=o.dark?[1,3,5].map(k=>parseInt(o.dark.slice(k,k+2),16)):[17,12,26];
  const dr=o.drop??p;for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;let col=null;if(A[i]){const f=(y-y0)/Math.max(1,y1-y0);col=g[Math.min(g.length-1,Math.floor(f*g.length))];}
    else if(p){let hit=false;for(let b=-p-dr;b<=p&&!hit;b++)for(let a=-p;a<=p;a++){const yy=y+b,xx=X+a;if(yy<0||yy>=h||xx<0||xx>=w)continue;if(Math.abs(a)+Math.max(0,b)>p+1)continue;if(A[yy*w+xx]){hit=true;break;}}if(hit)col=dk;}
    if(col){O.data[i*4]=col[0];O.data[i*4+1]=col[1];O.data[i*4+2]=col[2];O.data[i*4+3]=255;}}
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.putImageData(O,0,0);c.bb=[y0,y1];cache.set(key,c);return c;}
export function put(x,c,cx,cy,s=1){const w=Math.round(c.width*s),h=Math.round(c.height*s),my=(c.bb[0]+c.bb[1])/2*s;x.imageSmoothingEnabled=false;x.drawImage(c,Math.round(cx-w/2),Math.round(cy-my),w,h);}
export function sprite(rows,pal){const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const x=c.getContext('2d');rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(pal[k]){x.fillStyle=pal[k];x.fillRect(i,j,1,1);}}));return c;}
export const CUP=['..kkkkkkkkkkk..','.kyYYYYYYYYook.','kkyYwYYYYYYookk','kykyYwYYYYoykYk','kykyYwYYYYookYk','kykyYwYYYYookYk','kkkyYYYYYYookkk','.kkkyYYYYookkk.','...kyYYYook....','....kyYYok.....','.....kYok......','.....kYok......','....kyYook.....','...kkkkkkkk....','...kbBBBBbk....','...kkkkkkkk....'];
export const CUPP={k:'#110c1a',y:'#ffe98a',Y:'#ffc928',o:'#e08a1c',w:'#ffffff',b:'#3b3357',B:'#54497a'};
export const SHIRT=['..kkkk...kkkk..','.kaabbkkkbbaak.','kaaabbaaabbaaak','kaaabbaaabbaaak','kaakbbaaabbkaak','.kkkbbaaabbkkk.','...kbbaaabbk...','...kbbaaabbk...','...kbbaaabbk...','...kbbaaabbk...','...kbbaaabbk...','...kccccccck...','...kkkkkkkkk...'];
