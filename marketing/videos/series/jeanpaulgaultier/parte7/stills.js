const {chromium}=require('playwright');const dir=process.argv[2];const T=process.argv.slice(3).map(Number);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+dir+'/index.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
for(const t of T){await p.evaluate(t=>render(t),t);await p.waitForTimeout(300);await p.screenshot({path:`${dir}/st_${t}.png`})}await b.close()})();
