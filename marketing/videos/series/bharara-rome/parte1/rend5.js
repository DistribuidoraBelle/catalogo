const {chromium}=require('playwright');const fs=require('fs');
const [,,dir,range]=process.argv;const [n0,n1]=range.split('-').map(Number);const O=process.env.OUT;const SPD=+process.env.SPD||1;
async function open(b){const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+dir+'/index.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForFunction('window.__ready===true',{timeout:60000});const T=[0.5,3,6,9,12,16,20,22,26,32,37,40,45,52,55,60,66,70,75,79,82,86,90,91.5,93,94];for(const t of T){await p.evaluate(t=>render(t),t);await p.waitForTimeout(120)}return p}
(async()=>{let b=await chromium.launch();let p=await open(b);fs.mkdirSync(O,{recursive:true});
for(let i=n0;i<n1;i++){const f=`${O}/f${String(i).padStart(4,'0')}.jpg`;if(fs.existsSync(f)&&fs.statSync(f).size>1000)continue;
 for(let tr=0;tr<4;tr++){try{await p.evaluate(t=>render(t),i/30*SPD);await p.screenshot({path:f,type:'jpeg',quality:93});break}catch(e){try{await b.close()}catch(_){}b=await chromium.launch();p=await open(b)}}}
await b.close()})();
