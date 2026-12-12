const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve('index.html'),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
for(const t of process.argv.slice(2)){await p.evaluate(t=>render(+t),t);await p.waitForTimeout(80);await p.screenshot({path:'st_'+t+'.jpg',quality:80})}
await b.close()})();
