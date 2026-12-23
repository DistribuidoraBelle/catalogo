const {chromium}=require('playwright');const fs=require('fs');
const [,,file,a,b,out,solo]=process.argv;
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+process.cwd()+'/'+file,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForFunction('window.__ready===true');
fs.mkdirSync(out,{recursive:true});for(let i=+a;i<+b;i++){await p.evaluate(([t,s])=>render(t,s),[i/30,!!solo]);await p.screenshot({path:`${out}/f${String(i).padStart(4,'0')}.png`,omitBackground:!!solo,type:'png'})}await br.close()})();
