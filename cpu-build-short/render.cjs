const {chromium}=require('playwright');const fs=require('fs');const [,,mode,dir,...a]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:400,height:400}});
p.on('console',m=>{if(m.type()!='log'&&!/GPU stall|swiftshader/i.test(m.text()))console.log(m.text().slice(0,1500))});p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,400)));
await p.goto('http://127.0.0.1:8127/index.html');await p.waitForFunction('window.ready',null,{timeout:60000});fs.mkdirSync(dir,{recursive:true});
let L=mode=='t'?a.map(t=>Math.round(t*30)):(()=>{const[s,n]=a.map(Number),r=[];for(let f=s;f<+(a[2]||4592);f+=n)r.push(f);return r})();
for(const f of L){const o=`${dir}/${String(f).padStart(4,'0')}.jpg`;if(mode!='t'&&fs.existsSync(o))continue;const t=Date.now();const d=await p.evaluate(f=>{frame(f);return document.getElementById('out').toDataURL('image/jpeg',.95)},f);fs.writeFileSync(o+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(o+'.tmp',o);if(mode=='t')console.log(f,Date.now()-t,'ms')}
await b.close()})();
