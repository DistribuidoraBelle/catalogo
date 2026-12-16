const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
const [html,dir,a,b]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve(html),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
for(let f=+a;f<+b;f++){await p.evaluate(t=>render(t),f/30);
 await p.screenshot({path:dir+'/'+String(f).padStart(5,'0')+'.png'});}
await br.close()})();
