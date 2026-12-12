const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
const [a,b]=process.argv.slice(2).map(Number);fs.mkdirSync('fr',{recursive:true});
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve('index.html'),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
for(let f=a;f<b;f++){await p.evaluate(t=>{render(t);const i=document.getElementById('bgA');return (i.complete&&i.naturalWidth)||!i.getAttribute('src')?0:new Promise(r=>{i.onload=r;i.onerror=r})},f/30);
 await p.screenshot({path:'fr/'+String(f).padStart(5,'0')+'.jpg',type:'jpeg',quality:90});}
await br.close()})();
