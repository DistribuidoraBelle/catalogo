const { chromium } = require('playwright'); const fs=require('fs'), path=require('path'); const crear=require('./mock2.js');
const ROOT=process.argv[2]; (async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage(); const M=crear();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(full),contentType:/\.js$/.test(f)?'application/javascript':/\.css$/.test(f)?'text/css':'text/html'}); });
 const bad=[]; await ctx.route('**/*supabase.co/**',r=>{ const u=r.request().url(), me=r.request().method(); if(/realtime/.test(u)) return r.abort(); const o=M.handle(me,u,r.request().postData()); if(o.status>=400) bad.push(decodeURIComponent(u.split('/rest/v1/')[1]||u).slice(0,160)+' → '+JSON.stringify(o.body).slice(0,120)); r.fulfill({status:o.status,contentType:'application/json',body:JSON.stringify(o.body)}); });
 await ctx.route(/maps\.googleapis|fonts\.g|gstatic/,r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push('consola: '+m.text().slice(0,200)); });
 await p.goto('https://distribuidorabelle.com/belle.html',{waitUntil:'load'});
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Prueba',rol:'admin'}); }); await p.waitForTimeout(5000);
 await p.evaluate(()=>navTo('reportes',null)); await p.waitForTimeout(4000);
 for(const t of (process.argv[3]||'resumen,panorama,financiero,margenes,rentabilidad,vendedores,stock,muertos,compra,proyeccion').split(',')){ const n0=errs.length;
   await p.evaluate(t=>_repCambiarTab(t),t); await p.waitForTimeout(3500);
   const tx=await p.evaluate(()=>{ var e=document.getElementById('_repContenido'); return e?e.innerText.replace(/\s+/g,' ').slice(0,260):'(sin contenido)'; });
   console.log('· '+t+': '+tx+(errs.length>n0?'\n   ERRORES: '+JSON.stringify(errs.slice(n0)):'')); }
 console.log('consultas rechazadas:',bad.length,JSON.stringify(bad.slice(0,6))); await b.close(); })();
