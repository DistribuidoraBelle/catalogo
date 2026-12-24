const {chromium}=require('playwright');const fs=require('fs');
const [,,a,b,out]=process.argv;const F=JSON.parse(fs.readFileSync('items.json'));
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('E',e.message));
await p.goto('http://localhost:8765/capa.html');await p.waitForFunction('window.__ready===true',{timeout:120000});
fs.mkdirSync(out,{recursive:true});
for(let i=+a;i<+b;i++){await p.evaluate(it=>render(it),F[i]);await p.screenshot({path:`${out}/c${String(i).padStart(4,'0')}.png`,omitBackground:true})}
await br.close()})();
