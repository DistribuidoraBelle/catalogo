const {chromium}=require('playwright');
const S=process.argv[2];
const PARTS=[
 ['p1',1,'LA FAMILIA','LE MALE','#E2C26A'],['p2',2,'LA FAMILIA','LE BEAU','#9FE3D6'],['p3',3,'SCANDAL','POUR HOMME','#F3D27A'],
 ['p4',4,'SCANDAL','PARA ELLA','#F7B6C8'],['p5',5,'CLASSIQUE','Y LA BELLE','#F7C6D2'],['p6',6,'DIVINE Y','LA FAVORITE','#F3D27A'],['p7',7,'LES ATELIERS','GAULTIER','#E2C26A']];
(async()=>{const b=await chromium.launch();
for(const [d,n,t1,t2,col] of PARTS){
 const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+S+'/'+d+'/index.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1800);
 await p.evaluate(([n,t1,t2,col])=>{
  window.subs=function(){return ''};
  var k=Object.keys(window.CUES).filter(x=>x.endsWith('_e')).map(x=>window.CUES[x]).sort((a,b)=>a-b)[0];
  render(n<=4?1.4:Math.min(5.0,k-0.6));
  var sv=document.getElementById('sv');
  [...sv.querySelectorAll('text')].forEach(e=>{if(/^PARTE /.test(e.textContent))e.remove()});
  [...sv.querySelectorAll('rect')].forEach(e=>{if(e.getAttribute('y')=='560'&&e.getAttribute('height')=='4')e.remove()});
  function T(t,x,y,o){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="'+(o.f||'Montserrat')+'" font-weight="'+(o.w||800)+'" font-size="'+o.s+'" letter-spacing="'+(o.ls||0)+'" fill="'+(o.c||'#fff')+'"'+(o.st?' stroke="'+o.st+'" stroke-width="'+o.sw+'" paint-order="stroke"':'')+'>'+t+'</text>'}
  var c=document.createElement('canvas').getContext('2d');function fit(t,max,base){c.font=base+'px Anton';var w=c.measureText(t).width;return Math.min(base,base*max/w)}
  var s1=fit(t1,820,118),s2=fit(t2,860,128);var ty=(n<=2)?1330:595;var gy=(n<=2)?1240:440;
  var o='<linearGradient id="cvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".25" stop-color="#000" stop-opacity=".55"/><stop offset=".8" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><rect x="0" y="'+gy+'" width="1080" height="460" fill="url(#cvg)"/>';
  o+='<rect x="'+(540-280)+'" y="500" width="560" height="70" rx="35" fill="'+col+'"/>'+T('LA SERIE · PARTE '+n+' DE 7',540,547,{s:32,ls:4,c:'#14110A'});
  o+=T(t1,540,ty+s1*0.92,{f:'Anton',w:400,s:s1,ls:2,c:'#fff',st:'#000',sw:10});
  o+=T(t2,540,ty+s1*0.92+s2*0.98,{f:'Anton',w:400,s:s2,ls:2,c:col,st:'#000',sw:10});
  
  sv.insertAdjacentHTML('beforeend',o);
 },[n,t1,t2,col]);
 await p.waitForTimeout(500);
 await p.screenshot({path:S+'/portada_jpg_p'+n+'.png'});await p.close();console.log('ok',n)}
await b.close()})();
