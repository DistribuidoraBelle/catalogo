const {chromium}=require('playwright');const fs=require('fs');
const [,,mode,arg]=process.argv;const dir=process.cwd();
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+dir+'/idx.html',{waitUntil:'networkidle'});await p.waitForFunction('window.__ready===true',{timeout:90000});
if(mode==='stills'){for(const t of arg.split(',').map(Number)){await p.evaluate(t=>window.R(t),t);await p.screenshot({path:`${dir}/st_${t}.jpg`,type:'jpeg',quality:85});}}
else{const [n0,n1]=arg.split('-').map(Number);fs.mkdirSync(dir+'/out',{recursive:true});for(let i=n0;i<n1;i++){await p.evaluate(t=>window.R(t),i/30);await p.screenshot({path:`${dir}/out/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}}
await b.close();})();
