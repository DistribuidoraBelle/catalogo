const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const n of [1,2,3]){await p.goto('file://'+__dirname+'/cover.html#'+n,{waitUntil:'networkidle'});await p.reload({waitUntil:'networkidle'});await p.waitForFunction('window.__ready===true');await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/portada_bharara_rome_p'+n+'_9x16.png'});}
await b.close()})();
