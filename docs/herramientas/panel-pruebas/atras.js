// Botón ATRÁS del panel admin (2026-12-30): pantallas, pestañas de adentro, ventanas, confirmaciones, menú del celular y salida.
// node atras.js <carpeta del sitio>   → todo "ok" (celular y PC)
const { chromium, devices } = require('playwright'); const fs=require('fs'), path=require('path'); const mock=require('./mock.js');
const ROOT=process.argv[2];
let fallas=0; const ok=(c,t)=>{ if(!c) fallas++; console.log((c?'ok   ':'FALLA')+' '+t); };
async function correr(b, nombre, opc){
 console.log('=== '+nombre);
 const ctx=await b.newContext(opc); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':'application/octet-stream',body:fs.readFileSync(full)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const u=r.request().url(), me=r.request().method(); if(/realtime/.test(u)) return r.abort(); if(/\/auth\//.test(u)) return r.fulfill({status:200,contentType:'application/json',body:'{}'}); const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)}); if(me!=='GET') return J([]); J(mock(u)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 const abrir=async()=>{ await p.goto('about:blank'); await p.goto('https://distribuidorabelle.com/belle.html',{waitUntil:'load'});
   await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Prueba',rol:'admin'}); }); await p.waitForTimeout(5000); };
 const pg=()=>p.url()==='about:blank'?'SALIÓ':p.evaluate(()=>_SINC_CFG.paginaActual());
 const atras=async()=>{ await p.goBack({waitUntil:'commit'}).catch(()=>{}); await p.waitForTimeout(600); return pg(); };
 const ir=async(x)=>{ await p.evaluate(x=>{ var b=null; document.querySelectorAll('.sb-item').forEach(function(s){ if((s.getAttribute('onclick')||'').indexOf("navTo('"+x+"'")>=0) b=s; }); if(b) b.click(); else navTo(x,null); },x); await p.waitForTimeout(700); };
 const toca=async(sel)=>{ await p.evaluate(sel=>{ var e=document.querySelector(sel); e.click(); },sel); await p.waitForTimeout(500); };
 const est=()=>p.evaluate(()=>_atrasEstado());
 await abrir();

 // 0) ninguna pantalla se confunde con una ventana abierta
 const pags=await p.evaluate(()=>[].map.call(document.querySelectorAll('.page'),x=>x.id.replace('page-','')));
 let falsos=[]; for(const x of pags){ await p.evaluate(x=>{ try{ navTo(x,null); }catch(e){} },x); await p.waitForTimeout(350); const e=await est(); if(e.abiertos.length) falsos.push(x+':'+e.abiertos.join(',')); }
 ok(!falsos.length,'ninguna de las '+pags.length+' pantallas se toma por una ventana abierta '+falsos.join(' | '));
 await abrir();

 // 1) pantallas
 await ir('stock'); ok(await atras()==='dashboard','Dashboard → Stock → atrás = Dashboard (antes salía de la web)');
 await ir('stock'); await ir('reportes'); await ir('clientes');
 ok(await atras()==='reportes','… → Reportes → Clientes → atrás = Reportes'); ok(await atras()==='stock','atrás = Stock'); ok(await atras()==='dashboard','atrás = Dashboard');

 // 2) pestañas de adentro
 await ir('pedidos-proveedor'); await toca('#ppTab-productos');
 const tabPP=()=>p.evaluate(()=>document.getElementById('ppTab-productos').classList.contains('btn-a')?'productos':'pedidos');
 ok(await tabPP()==='productos','Pedidos en viaje: pestaña Productos puesta');
 await atras(); ok(await tabPP()==='pedidos' && await pg()==='pedidos-proveedor','atrás = vuelve a la pestaña Pedidos, en la misma pantalla');
 ok(await atras()==='dashboard','atrás = Dashboard');
 await ir('reportes'); await p.waitForTimeout(2500);
 const tabR=()=>p.evaluate(()=>{ var a=document.querySelector('._repTab.btn-a'); return a?a.getAttribute('data-tab'):'?'; });
 const t0=await tabR(); await toca('._repTab[data-tab="panorama"]'); await p.waitForTimeout(1200); await toca('._repTab[data-tab="financiero"]'); await p.waitForTimeout(1200);
 await atras(); ok(await tabR()==='panorama','Reportes: '+t0+' → Panorama → Financiero → atrás = Panorama ('+await tabR()+')');
 await atras(); ok(await tabR()===t0,'atrás = '+t0+' ('+await tabR()+')');
 ok(await atras()==='dashboard','atrás = Dashboard');

 // 3) ventanas
 await ir('stock');
 await p.evaluate(()=>{ document.body.click(); openProdModal(null); }); await p.waitForTimeout(400); await p.evaluate(()=>document.body.click()); await p.waitForTimeout(200);
 ok((await est()).abiertos.length===1,'ventana de producto abierta');
 ok(await atras()==='stock' && (await est()).abiertos.length===0,'atrás = cierra la ventana y queda en Stock');
 await p.evaluate(()=>{ window.__c=null; bellConfirm('¿Seguro?',function(){ window.__c='ok'; },function(){ window.__c='cancel'; }); document.body.click(); }); await p.waitForTimeout(300);
 await atras(); ok(await p.evaluate(()=>window.__c)==='cancel' && !(await p.$('#moBellConfirm')),'confirmación: atrás = Cancelar');
 await p.evaluate(()=>{ _ingParcialAbrir(1); document.body.click(); }); await p.waitForTimeout(900);
 ok(!!(await p.$('#ipOv')),'ventana de ingreso parcial abierta'); await atras(); ok(!(await p.$('#ipOv')) && await pg()==='stock','atrás = la cierra con su propio cierre');
 // una ventana encima de otra: cierra de a una
 await p.evaluate(()=>{ openProdModal(null); bellConfirm('otra',null,null); document.body.click(); }); await p.waitForTimeout(400);
 await atras(); ok(!(await p.$('#moBellConfirm')) && (await est()).abiertos.length===1,'dos ventanas: atrás cierra la de arriba');
 await atras(); ok((await est()).abiertos.length===0 && await pg()==='stock','atrás = cierra la otra');
 if(opc.isMobile){
   await p.evaluate(()=>{ var s=document.querySelector('.sidebar'); s.classList.add('mob-open'); document.body.click(); }); await p.waitForTimeout(300);
   await atras(); ok(!(await p.$('.sidebar.mob-open')) && await pg()==='stock','menú del celular: atrás lo cierra');
 }
 ok(await atras()==='dashboard','atrás = Dashboard');

 // 4) salida
 if(opc.isMobile){
   const r1=await atras(); const cartel=await p.evaluate(()=>/atr[aá]s otra vez/i.test(document.body.innerText));
   ok(r1==='dashboard' && cartel,'celular, en el Dashboard: atrás = aviso "tocá otra vez para salir" y sigue adentro');
   ok(await atras()==='SALIÓ','atrás otra vez = sale');
 } else {
   ok(await atras()==='SALIÓ','PC, en el Dashboard sin nada abierto: atrás sale como siempre');
 }
 ok(!errs.length,'sin errores '+JSON.stringify(errs.slice(0,3)));
 await ctx.close();
}
(async()=>{ const b=await chromium.launch();
 await correr(b,'CELULAR',{...devices['Pixel 7']});
 await correr(b,'PC',{viewport:{width:1440,height:900}});
 await b.close(); console.log(fallas?('FALLAS: '+fallas):'TODO OK'); })();
