const {chromium}=require('playwright');
const [,,q,out,tt]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const u=new URLSearchParams(q);const p=await br.newPage({viewport:{width:+(u.get('w')||1080),height:+(u.get('h')||1080)}});p.on('pageerror',e=>console.log('E',e.message));
await p.goto('http://localhost:8766/t3.html?'+q);await p.waitForFunction('window.__ready===true',{timeout:120000});
await p.evaluate(t=>render(t),+(tt||3));await p.screenshot({path:out,omitBackground:true});await br.close()})();
