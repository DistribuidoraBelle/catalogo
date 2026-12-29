// Dashboard que se actualiza solo (2026-12-29): al aprobar algo desde el propio panel y cuando otro panel carga una venta.
// node dash-vivo.js <carpeta del sitio>   → tiene que dar todo "ok"
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path'); const mock=require('./mock.js');
const ROOT=process.argv[2];
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':'application/octet-stream',body:fs.readFileSync(full)}); });
 let version='v1', cargas=0;
 await ctx.route('**/*supabase.co/**',r=>{ const u=r.request().url(), me=r.request().method(); if(/realtime/.test(u)) return r.abort(); if(/\/auth\//.test(u)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
   if(/rpc\/datos_version/.test(u)) return J(version);
   if(me!=='GET') return J([]);
   if(/\/ventas\?select=vendedor_id,total,cantidad/.test(decodeURIComponent(u))) cargas++;   // primera consulta de loadDashboard
   J(mock(u)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.goto('https://distribuidorabelle.com/belle.html',{waitUntil:'load'});
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Prueba',rol:'admin'}); }); await p.waitForTimeout(8000);
 const ok=(c,t)=>console.log((c?'ok   ':'FALLA')+' '+t);
 const pg=await p.evaluate(()=>window._SINC_CFG.paginaActual()); ok(pg==='dashboard','sin navegar, la pantalla actual es el Dashboard ('+pg+')');
 await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(1500);   // fija la versión
 let c0=cargas; await p.evaluate(()=>{ document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); apiPatch('gastos_vendedor',{aprobado:true},'id=eq.1'); }); await p.waitForTimeout(2500);
 ok(cargas>c0,'aprobar un gasto vuelve a cargar el Dashboard ('+(cargas-c0)+')');
 await p.waitForTimeout(3500); c0=cargas; version='v2'; await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(2500);
 const banner1=await p.$('#sincBanner')!==null;
 ok(cargas>c0,'venta cargada desde otro panel: el Dashboard se actualiza solo ('+(cargas-c0)+')'); ok(!banner1,'sin el cartel "Hay datos nuevos"');
 c0=cargas; version='v3'; await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(2000);
 ok(cargas===c0,'otro cambio enseguida: no recarga en el momento (espera 30 s)');
 await p.waitForTimeout(29500); ok(cargas>c0,'…y a los 30 s se actualiza solo ('+(cargas-c0)+')');
 await p.evaluate(()=>navTo('stock',null)); await p.waitForTimeout(1500); c0=cargas; version='v4'; await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(2500);
 ok(cargas===c0,'en otra pantalla, un cambio remoto no recarga el Dashboard');
 await p.evaluate(()=>navTo('dashboard',null)); await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>window._SINC_CFG.paginaActual())==='dashboard','después de navegar sigue reconociendo el Dashboard');
 ok(!errs.length,'sin errores '+JSON.stringify(errs.slice(0,3)));
 await b.close(); })();
