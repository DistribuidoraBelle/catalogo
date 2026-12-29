const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()=='error'||m.type()=='warning')console.log(m.type(),m.text().slice(0,200))});
await p.goto('http://localhost:8765/index.html');await p.waitForFunction('window.__ready===true',{timeout:120000});
const t0=Date.now();await p.evaluate(()=>render(1.0));console.log('ms',Date.now()-t0);
await p.screenshot({path:process.argv[2]||'s3d.jpg',type:'jpeg',quality:90});await b.close()})();
