const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{fs.mkdirSync('cf',{recursive:true});const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve(process.argv[3]||'card.html'),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const N=+process.argv[2]||96;for(let f=0;f<N;f++){await p.evaluate(t=>render(t),f/30);await p.screenshot({path:'cf/'+String(f).padStart(4,'0')+'.png'})}
await b.close()})();
