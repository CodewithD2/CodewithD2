// rng.cjs outdir k n a-b a-b ... : page k of n renders every n-th frame of the ranges
const {chromium}=require('playwright');const fs=require('fs');const [,,dir,k,n,...rs]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:400,height:400}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8131/index.html');await p.waitForFunction('window.ready',null,{timeout:60000});fs.mkdirSync(dir,{recursive:true});
const L=rs.flatMap(r=>{const[a,z=a]=r.split('-').map(Number);return Array.from({length:z-a+1},(_,i)=>a+i)}).filter((_,i)=>i%n==k);
for(const f of L){const o=`${dir}/${String(f).padStart(4,'0')}.jpg`;if(fs.existsSync(o))continue;const d=await p.evaluate(f=>{frame(f);return document.getElementById('out').toDataURL('image/jpeg',.95)},f);fs.writeFileSync(o+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(o+'.tmp',o)}
await b.close()})();
