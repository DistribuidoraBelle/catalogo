// Recorre pantallas del panel tocando cada botón (una vez por tipo de acción) con la base de prueba estricta.
// node mono.js <carpeta del sitio> <salida.json> <pantallas separadas por coma | parte i/n> [html]
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path'); const crear=require('./mock2.js');
const ROOT=process.argv[2], OUT=process.argv[3], SEL=process.argv[4]||'1/1', HTML=process.argv[5]||'belle.html';
const MAXB=+(process.env.MAXB||90), MAXH=+(process.env.MAXH||14);
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage(); const M=crear();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':ext==='.json'?'application/json':'application/octet-stream',body:fs.readFileSync(full)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const u=r.request().url(), me=r.request().method(); if(/realtime/.test(u)) return r.abort(); const o=M.handle(me,u,r.request().postData()); r.fulfill({status:o.status,contentType:'application/json',body:JSON.stringify(o.body)}); });
 await ctx.route(/maps\.googleapis|fonts\.g|unsplash|jsdelivr|cdnjs|tesseract|gstatic/,r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 let cur='arranque'; const H=[]; const visto=new Set();
 function anota(tipo,msg){ msg=String(msg||'').slice(0,400); if(/Failed to load resource|net::ERR|favicon|ERR_FAILED|maps|\[saldos\] servidor|Notification|ServiceWorker|service worker/i.test(msg)) return; const k=tipo+'|'+msg.replace(/\d+/g,'#').slice(0,160); const nuevo=!visto.has(k); visto.add(k); H.push({donde:cur,tipo,msg,nuevo}); }
 p.on('pageerror',e=>anota('ERROR',e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).map(s=>s.trim().replace(/https:\/\/distribuidorabelle\.com\//,'')).join(' < ')));
 p.on('console',m=>{ const t=m.type(); const x=m.text(); if(t==='error') anota('consola',x); else if(t==='warning'&&/is not defined|not a function|Cannot read|Cannot set|TypeError|ReferenceError|undefined/.test(x)) anota('aviso',x); });
 p.on('dialog',d=>d.accept(d.type()==='prompt'?'1':undefined).catch(()=>{}));
 await p.addInitScript(()=>{ window.open=function(){ return {document:{write(){},close(){},open(){}},focus(){},close(){},print(){},location:{}}; }; window.print=function(){}; try{ Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.resolve(),readText:()=>Promise.resolve('')}}); }catch(e){} });
 if(process.env.COV) await p.coverage.startJSCoverage({resetOnNavigation:false});
 await p.goto('https://distribuidorabelle.com/'+HTML,{waitUntil:'load'});
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} window._authUid='00000000-0000-4000-8000-000000000001'; _entrarStaff({nombre:'Prueba',rol:'admin'});
   var _t=window.toast; window.__toasts=[]; window.toast=function(m,t){ try{ if(t==='terr'||/error|fall[oó]|no se pudo|undefined|NaN|\[object/i.test(String(m))) console.error('[cartel '+(t||'')+'] '+m); }catch(e){} return _t.apply(this,arguments); }; });
 await p.waitForTimeout(7000);
 let pages=await p.evaluate(()=>[].map.call(document.querySelectorAll('.page'),x=>x.id.replace('page-','')));
 if(/^\d+\/\d+$/.test(SEL)){ const [i,n]=SEL.split('/').map(Number); pages=pages.filter((_,k)=>k%n===i-1); } else pages=SEL.split(',');
 const nViol0=M.viol.length; const R={pages:{},html:HTML};
 const LISTA=`(function(pg,soloNuevos){ var sc=[document.getElementById('page-'+pg)].concat([].slice.call(document.body.children).filter(function(x){ return x.id!=='app'&&x.id!=='loginScreen'&&x.tagName!=='SCRIPT'&&x.tagName!=='STYLE'; }));
   var out=[], seen={}; sc.forEach(function(root){ if(!root) return; [].forEach.call(root.querySelectorAll('button,[onclick],select[onchange],input[onchange],input[oninput],input[onkeyup],a[href="#"],summary,[role=button]'),function(el){
     if(!el.offsetParent&&el.tagName!=='SUMMARY') return; if(el.disabled) return; if(el.type==='file') return; var h=(el.getAttribute('onclick')||el.getAttribute('onchange')||el.getAttribute('oninput')||el.getAttribute('onkeyup')||'')+''; var tx=(el.innerText||el.value||el.title||el.placeholder||'').trim().slice(0,40);
     if(/logout|cerrarSesion|signOut|location\\.reload|location\\.href|location=|_bioLock|doLogout|salir\\(/i.test(h)) return;
     var k=el.tagName+'|'+(h?h.replace(/\\d+/g,'#').replace(/'[^']*'|"[^"]*"|&quot;.*?&quot;/g,'S').slice(0,90):('t:'+tx.replace(/\\d+/g,'#'))); if(seen[k]) return; seen[k]=1; if(soloNuevos&&window.__base&&window.__base[k]) return; el.setAttribute('data-mk',k); out.push({k:k,h:h.slice(0,120),tx:tx,tag:el.tagName,type:el.type||''}); }); });
   if(!soloNuevos){ window.__base={}; out.forEach(function(o){ window.__base[o.k]=1; }); } return out; })`;
 const TOCA=`(function(k){ var el=null; [].some.call(document.querySelectorAll('[data-mk]'),function(x){ if(x.getAttribute('data-mk')===k&&(x.offsetParent||x.tagName==='SUMMARY')){ el=x; return true; } }); if(!el) return false;
   try{ if(el.tagName==='SELECT'){ if(el.options.length>1){ el.selectedIndex=(el.selectedIndex+1)%el.options.length; } el.dispatchEvent(new Event('change',{bubbles:true})); }
     else if(el.tagName==='INPUT'&&(el.type==='checkbox'||el.type==='radio')){ el.click(); }
     else if(el.tagName==='INPUT'){ if(el.type==='number'||el.type==='range') el.value='2'; else if(el.type==='date') el.value='2026-12-10'; else if(el.type==='color') el.value='#ff0000'; else if(el.type==='time') el.value='10:00'; else if(el.type==='month') el.value='2026-12'; else el.value='lat'; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); el.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,key:'a'})); }
     else el.click(); }catch(e){ console.error('[al tocar] '+e.message); } return true; })`;
 const LIMPIA=`(function(pg,ids){ [].slice.call(document.body.children).forEach(function(x){ if(x.tagName==='SCRIPT'||x.tagName==='STYLE'||x.id==='app'||x.id==='loginScreen') return; if(ids.indexOf(x.id||('#'+x.className))<0){ try{ x.remove(); }catch(e){} } else { if(x.classList) x.classList.remove('open','show','activo','active','visible'); if(x.style&&/^(mo|modal|drawer)/i.test(x.id||'')&&x.style.display&&x.style.display!=='none') x.style.display='none'; } });
   [].forEach.call(document.querySelectorAll('.mo.open,.modal.open,.open.mo'),function(x){ x.classList.remove('open'); }); document.body.style.overflow=''; var t=document.getElementById('page-'+pg); if(!t||t.style.display!=='block'){ try{ navTo(pg,null); }catch(e){} return true; } return false; })`;
 for(const pg of pages){ cur=pg+' › abrir'; const t0=Date.now();
   await p.evaluate(pg=>{ try{ navTo(pg,null); }catch(e){ console.error('[navTo] '+e.message); } },pg); await p.waitForTimeout(pg==='reportes'?5000:2200);
   const ids=await p.evaluate(()=>{ var o=[].slice.call(document.body.children).map(x=>x.id||('#'+x.className)); [].forEach.call(document.querySelectorAll('[id]'),function(x){ o.push(x.id); }); return o; });
   const texto=await p.evaluate(pg=>{ var el=document.getElementById('page-'+pg); return el?el.innerText.replace(/\s+/g,' ').slice(0,3000):''; },pg);
   const raro=(texto.match(/undefined|NaN|\[object Object\]|null(?= |$)|Invalid Date/g)||[]); if(raro.length){ cur=pg+' › texto de la pantalla'; anota('texto','aparece en pantalla: '+[...new Set(raro)].join(', ')+' — «'+(texto.match(/.{0,50}(undefined|NaN|\[object Object\]|Invalid Date).{0,40}/)||[''])[0]+'»'); }
   let base=await p.evaluate(LISTA+'('+JSON.stringify(pg)+',false)'); const total=base.length; base=base.slice(0,MAXB); let nHij=0;
   for(const it of base){ cur=pg+' › '+(it.tx||'')+' ['+it.h.slice(0,70)+']';
     await p.evaluate(LISTA+'('+JSON.stringify(pg)+',false)'); const ok=await p.evaluate(TOCA+'('+JSON.stringify(it.k)+')'); if(!ok) continue; await p.waitForTimeout(420);
     const hijos=(await p.evaluate(LISTA+'('+JSON.stringify(pg)+',true)')).slice(0,MAXH);
     for(const hj of hijos){ if(/eliminar todo|vaciar/i.test(hj.tx)) continue; cur=pg+' › '+(it.tx||it.h.slice(0,30))+' ›› '+(hj.tx||'')+' ['+hj.h.slice(0,70)+']'; const ok2=await p.evaluate(TOCA+'('+JSON.stringify(hj.k)+')'); if(ok2){ nHij++; await p.waitForTimeout(260); const nietos=(await p.evaluate(LISTA+'('+JSON.stringify(pg)+',true)')).filter(n=>!hijos.some(h=>h.k===n.k)).slice(0,6); for(const nt of nietos){ if(/eliminar todo|vaciar/i.test(nt.tx)) continue; const c0=cur; cur=c0+' ››› '+(nt.tx||'')+' ['+nt.h.slice(0,60)+']'; if(await p.evaluate(TOCA+'('+JSON.stringify(nt.k)+')')){ nHij++; await p.waitForTimeout(220); } cur=c0; } } }
     cur=pg+' › (cerrar) '+(it.tx||''); const renav=await p.evaluate(LIMPIA+'('+JSON.stringify(pg)+','+JSON.stringify(ids)+')'); await p.waitForTimeout(renav?900:120); }
   R.pages[pg]={botones:total,tocados:base.length,hijos:nHij,seg:Math.round((Date.now()-t0)/1000)}; process.stdout.write(pg+':'+total+'/'+nHij+' '); }
 if(process.env.COV){ const cov=await p.coverage.stopJSCoverage(); const ej={}; for(const e of cov){ if(!/distribuidorabelle\.com/.test(e.url)) continue; for(const f of e.functions){ if(f.functionName&&f.ranges[0].count>0) ej[f.functionName]=1; } } R.ejecutadas=Object.keys(ej); }
 R.hallazgos=H; R.viol=M.viol.slice(nViol0); R.violArranque=M.viol.slice(0,nViol0); fs.writeFileSync(OUT,JSON.stringify(R,null,1)); console.log('\n'+path.basename(OUT),'hallazgos',H.filter(h=>h.nuevo).length,'consultas inválidas',M.viol.length);
 await b.close(); })().catch(e=>{ console.error('FALLÓ',e); process.exit(1); });
