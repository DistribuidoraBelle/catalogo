const {chromium}=require('playwright');const fs=require('fs');
const [,,file,a,b,out,solo]=process.argv;
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+process.cwd()+'/'+file,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForFunction('window.__ready===true');
for(const t of [8,17,26,34,41,49,58,66]){await p.evaluate(t=>render(t,false),t);await p.waitForTimeout(200)}
fs.mkdirSync(out,{recursive:true});for(let i=+a;i<+b;i++){const f=`${out}/f${String(i).padStart(4,'0')}.${solo?'png':'jpg'}`;if(fs.existsSync(f))continue;await p.evaluate(([t,s])=>render(t,s),[i/30,!!solo]);await p.waitForFunction(()=>Array.from(document.images).every(function(m){return !m.src||m.complete}),{timeout:8000}).catch(()=>{});await p.waitForTimeout(solo?0:8);await p.screenshot(solo?{path:f,omitBackground:true,type:'png'}:{path:f,type:'jpeg',quality:92})}await br.close()})();
