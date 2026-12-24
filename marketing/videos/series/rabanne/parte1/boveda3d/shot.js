const {chromium}=require('playwright');const fs=require('fs');
const [,,a,b,N,out]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>console.log('C',m.text()));p.on('pageerror',e=>console.log('E',e.message));
await p.goto('http://localhost:8765/escena.html');await p.waitForFunction('window.__ready===true',{timeout:120000});
fs.mkdirSync(out,{recursive:true});
for(let i=+a;i<+b;i++){await p.evaluate(([f,n])=>render(f,n),[i,+N]);await p.screenshot({path:`${out}/v${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93})}
await br.close()})();
