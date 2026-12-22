const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{fs.rmSync('ov',{recursive:true,force:true});fs.mkdirSync('ov');const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve('ov.html'),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const N=+process.argv[2];for(let f=0;f<N;f++){await p.evaluate(t=>render(t),f/30);await p.screenshot({path:'ov/'+String(f).padStart(4,'0')+'.png',omitBackground:true})}
await b.close()})();
