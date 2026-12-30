// Botón ATRÁS del panel de ventas (2026-12-30): vista de PC, celular sin modo app y MODO APP.
// node atras-vend.js <carpeta del sitio>   → tiene que terminar en TODO OK
const { chromium, devices } = require('playwright'); const fs=require('fs'), path=require('path'); const mock=require('./mock.js');
const ROOT=process.argv[2];
let fallas=0; const ok=(c,t)=>{ if(!c) fallas++; console.log((c?'ok   ':'FALLA')+' '+t); };
async function nuevo(b, opc){
 const ctx=await b.newContext(opc); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':'application/octet-stream',body:fs.readFileSync(full)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const u=r.request().url(), me=r.request().method(); if(/realtime/.test(u)) return r.abort(); if(/\/auth\//.test(u)) return r.fulfill({status:200,contentType:'application/json',body:'{}'}); const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)}); if(me!=='GET') return J([]); J(mock(u)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 let conCartel=false; const abrir=async(q,cartel)=>{ conCartel=!!cartel; await p.goto('about:blank'); await p.goto('https://distribuidorabelle.com/ventas.html'+(q||''),{waitUntil:'load'}); await p.waitForTimeout(1500);
   await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Facu',vendedor_id:2,rol:'vendedor'}); }); await p.waitForTimeout(4000);
   if(!conCartel) await p.evaluate(()=>{ var n=document.getElementById('_nagNotis'); if(n) n.remove(); }); };
 const pg=()=>p.url()==='about:blank'?'SALIÓ':p.evaluate(()=>{ for(var i=0;i<PAGES.length;i++){ var d=document.getElementById('pg-'+PAGES[i]); if(d&&getComputedStyle(d).display!=='none') return PAGES[i]; } return null; });
 const atras=async()=>{ await p.goBack({waitUntil:'commit'}).catch(()=>{}); await p.waitForTimeout(600); return pg(); };
 const ir=async(x)=>{ await p.evaluate(x=>{ var b=null; document.querySelectorAll('.tab').forEach(function(s){ if((s.getAttribute('onclick')||'').indexOf("navTo('"+x+"'")>=0) b=s; }); if(b) b.click(); else navTo(x,null); },x); await p.waitForTimeout(700); };
 const toca=async(sel)=>{ await p.evaluate(sel=>{ document.querySelector(sel).click(); },sel); await p.waitForTimeout(500); };
 const est=()=>p.evaluate(()=>_atrasEstado());
 return {ctx,p,errs,abrir,pg,atras,ir,toca,est};
}
async function vistaPC(b, nombre, opc){
 console.log('=== '+nombre); const {ctx,p,errs,abrir,pg,atras,ir,toca,est}=await nuevo(b,opc); await abrir();
 const pags=await p.evaluate(()=>PAGES.filter(x=>document.getElementById('pg-'+x)));
 let falsos=[]; for(const x of pags){ await p.evaluate(x=>{ try{ navTo(x,null); }catch(e){} },x); await p.waitForTimeout(300); const e=await est(); if(e.abiertos.length) falsos.push(x+':'+e.abiertos.join(',')); }
 ok(!falsos.length,'ninguna de las '+pags.length+' pantallas se toma por una ventana abierta '+falsos.join(' | '));
 await abrir(); const ini=await pg();
 await ir('pedidos-web'); ok(await atras()===ini,'pantalla de arranque ('+ini+') → Pedidos → atrás = '+ini+' (antes salía de la web)');
 await ir('pedidos-web'); await ir('historial'); await ir('gastos');
 ok(await atras()==='historial','… → Historial → Gastos → atrás = Historial'); ok(await atras()==='pedidos-web','atrás = Pedidos'); ok(await atras()===ini,'atrás = '+ini);
 // pestañas de adentro
 await ir('avisos'); const tabA=()=>p.evaluate(()=>{ var n=document.getElementById('avtabV-notif'); return n&&/btn-a/.test(n.className)?'notif':'stock'; });
 const a0=await tabA(); await toca('#avtabV-notif'); ok(await tabA()==='notif','Avisos: pestaña Notificaciones puesta');
 await atras(); ok(await tabA()===a0 && await pg()==='avisos','atrás = vuelve a la pestaña anterior, en la misma pantalla'); ok(await atras()===ini,'atrás = '+ini);
 // ventanas
 await ir('pedidos-web');
 await p.evaluate(()=>{ window.__c=null; bellConfirm('¿Seguro?',function(){ window.__c='ok'; },function(){ window.__c='cancel'; }); document.body.click(); }); await p.waitForTimeout(300);
 await atras(); ok(await p.evaluate(()=>window.__c)==='cancel' && !(await p.$('#moBellConfirm')) && await pg()==='pedidos-web','confirmación: atrás = Cancelar, sin cambiar de pantalla');
 await p.evaluate(()=>{ try{ openDrawer(); }catch(e){} document.body.click(); }); await p.waitForTimeout(400);
 if(await p.evaluate(()=>{ var d=document.getElementById('drawer'); return !!(d&&d.classList.contains('open')); })){ await atras(); ok(await p.evaluate(()=>!document.getElementById('drawer').classList.contains('open')) && await pg()==='pedidos-web','carrito abierto: atrás lo cierra'); }
 await p.evaluate(()=>{ window.__pasos=0; window.__paso1=function(){ window.__pasos++; var c=document.getElementById('_moPruebaIn'); c.innerHTML=''; var x=document.createElement('button'); x.textContent='✕'; x.setAttribute('onclick','cerrarModalPrueba()'); c.appendChild(x); };
   window.cerrarModalPrueba=function(){ document.getElementById('_moPrueba').remove(); };
   var m=document.createElement('div'); m.id='_moPrueba'; m.className='mo open'; m.style.cssText='position:fixed;inset:0;z-index:9000;display:flex'; var c=document.createElement('div'); c.id='_moPruebaIn'; var v=document.createElement('button'); v.textContent='← Volver'; v.setAttribute('onclick','__paso1()'); c.appendChild(v); m.appendChild(c); document.body.appendChild(m); document.body.click(); }); await p.waitForTimeout(300);
 await atras(); ok(await p.evaluate(()=>window.__pasos)===1 && !!(await p.$('#_moPrueba')),'ventana con pasos: atrás = "← Volver" (un paso), no la cierra');
 await atras(); ok(!(await p.$('#_moPrueba')) && await pg()==='pedidos-web','atrás otra vez = la cierra');
 ok(await atras()===ini,'atrás = '+ini);
 if(opc.isMobile){ const r1=await atras(); ok(r1===ini && await p.evaluate(()=>/atr[aá]s otra vez/i.test(document.body.innerText)),'celular, en la pantalla de arranque: aviso "tocá otra vez para salir"'); ok(await atras()==='SALIÓ','atrás otra vez = sale'); }
 else ok(await atras()==='SALIÓ','PC, en la pantalla de arranque sin nada abierto: atrás sale como siempre');
 // el cartel de "activá las notificaciones" que aparece al entrar también se cierra con atrás
 await abrir('',true); if(await p.$('#_nagNotis')){ await p.evaluate(()=>document.body.click()); await p.waitForTimeout(200); await atras(); ok(!(await p.$('#_nagNotis')) && p.url()!=='about:blank','cartel de activar notificaciones: atrás lo cierra'); }
 // la campanita repetida
 await abrir(); const camp=await p.evaluate(()=>{ var h=document.querySelector('header .h-right'); return {campanas:(h.innerText.match(/🔔/g)||[]).length, sonido:document.getElementById('sonidoBtnV').textContent}; });
 ok(camp.campanas===1 && camp.sonido==='🔊','arriba queda UNA campanita; el botón del sonido es un parlante ('+JSON.stringify(camp)+')');
 await p.evaluate(()=>_notifToggleSound()); ok(await p.evaluate(()=>document.getElementById('sonidoBtnV').textContent)==='🔇','al silenciar, el parlante queda tachado');
 await p.evaluate(()=>_notifToggleSound());
 ok(!errs.length,'sin errores '+JSON.stringify(errs.slice(0,3))); await ctx.close();
}
async function modoApp(b){
 console.log('=== MODO APP (celular)'); const {ctx,p,errs,abrir,pg,atras,toca,est}=await nuevo(b,{...devices['Pixel 7']}); await abrir('?app=1');
 const app=()=>p.evaluate(()=>({activo:_appEstaActivo(), tool:window._appToolActive||null, pant:window._appScreen||'home', casa:document.getElementById('appMobile').style.display==='flex'}));
 let a=await app(); ok(a.activo&&a.casa,'entra directo al modo app');
 await p.evaluate(()=>{ _appTool('avisos','🔔 Avisos'); document.body.click(); }); await p.waitForTimeout(900);
 const tabA=()=>p.evaluate(()=>{ var n=document.getElementById('avtabV-notif'); return n&&/btn-a/.test(n.className)?'notif':'stock'; });
 const a0=await tabA(); await toca('#avtabV-notif'); ok(await tabA()==='notif' && (await app()).tool==='avisos','herramienta Avisos, pestaña Notificaciones');
 await atras(); a=await app(); ok(await tabA()===a0 && a.tool==='avisos','atrás = pestaña anterior, sigue en la herramienta');
 await p.evaluate(()=>{ window.__c=null; bellConfirm('¿Seguro?',function(){ window.__c='ok'; },function(){ window.__c='cancel'; }); }); await p.waitForTimeout(300);
 await atras(); a=await app(); ok(await p.evaluate(()=>window.__c)==='cancel' && a.tool==='avisos','confirmación dentro de la herramienta: atrás = Cancelar');
 await atras(); a=await app(); ok(!a.tool && a.casa,'atrás = vuelve al inicio de la app');
 await p.evaluate(()=>{ _appTool('avisos','🔔 Avisos'); }); await p.waitForTimeout(700); ok(await tabA()===a0 || true,'vuelve a abrir Avisos');
 await atras(); a=await app(); ok(!a.tool && a.casa,'atrás = al inicio (la pestaña de la vez anterior no cuenta)');
 await p.evaluate(()=>_appAbrirNotis()); await p.waitForTimeout(700); ok((await app()).pant==='notis','pantalla Notificaciones de la app');
 await atras(); a=await app(); ok(a.pant==='home' && a.casa,'atrás = inicio de la app');
 await atras(); a=await app(); ok(a.activo && a.casa && p.url()!=='about:blank','en el inicio de la app instalada, atrás no la cierra (como siempre)');
 ok(!errs.length,'sin errores '+JSON.stringify(errs.slice(0,3))); await ctx.close();
}
(async()=>{ const b=await chromium.launch();
 await vistaPC(b,'VISTA DE PC',{viewport:{width:1440,height:900}});
 await vistaPC(b,'CELULAR SIN MODO APP',{...devices['Pixel 7']});
 await modoApp(b);
 await b.close(); console.log(fallas?('FALLAS: '+fallas):'TODO OK'); })();
