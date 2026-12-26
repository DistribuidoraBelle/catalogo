const {chromium}=require('playwright');const fs=require('fs');
const [,,tema,a,b,out]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1080}});p.on('pageerror',e=>console.log('E',e.message));
await p.goto('http://localhost:8766/b.html?tema='+tema);await p.waitForFunction('window.__ready===true',{timeout:120000});
fs.mkdirSync(out,{recursive:true});
for(let i=+a;i<+b;i++){await p.evaluate(t=>render(t),i/30);await p.screenshot({path:`${out}/b${String(i).padStart(4,'0')}.png`,omitBackground:true})}
await br.close()})();
