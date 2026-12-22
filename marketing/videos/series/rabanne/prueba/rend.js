const {chromium}=require('playwright');const fs=require('fs');
const [,,dir,range]=process.argv;const [n0,n1]=range.split('-').map(Number);const O=process.env.OUT;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+dir+'/index.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForFunction('window.__ready===true');
for(const t of [1,6,9,13]){await p.evaluate(t=>render(t),t);await p.waitForTimeout(150)}
fs.mkdirSync(O,{recursive:true});for(let i=n0;i<n1;i++){await p.evaluate(t=>render(t),i/30);await p.screenshot({path:`${O}/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92})}await b.close()})();
