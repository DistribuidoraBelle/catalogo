// Panel de ventas: el Catálogo se actualiza solo (2026-12-30). node cat-vivo.js <carpeta del sitio>  → TODO OK
// Contra la versión anterior fallan las primeras (no reconocía el Catálogo al entrar).
const { chromium, devices } = require('playwright'); const fs=require('fs'), path=require('path'); const mock=require('./mock.js');
const ROOT=process.argv[2]; let fallas=0; const ok=(c,t)=>{ if(!c) fallas++; console.log((c?'ok   ':'FALLA')+' '+t); };
async function nuevo(b,opc,q){ const ctx=await b.newContext(opc); const p=await ctx.newPage(); const st={version:'v1', stockQ:0, cambiar:null};
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':'application/octet-stream',body:fs.readFileSync(full)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const u=r.request().url(), me=r.request().method(), du=decodeURIComponent(u); if(/realtime/.test(u)) return r.abort(); if(/\/auth\//.test(u)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
   if(/rpc\/datos_version/.test(u)) return J(st.version); if(me!=='GET') return J([]);
   if(/\/productos\?select=id,stock_actual,reserva,en_viaje/.test(du)){ st.stockQ++; let d=mock(u); if(Array.isArray(d)&&st.cambiar) d=d.map(x=>x.id===st.cambiar.id?Object.assign({},x,{stock_actual:st.cambiar.stock}):x); return J(d); }
   J(mock(u)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/ventas.html'+(q||''),{waitUntil:'load'}); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Facu',vendedor_id:2,rol:'vendedor'}); }); await p.waitForTimeout(5000);
 await p.evaluate(()=>{ var n=document.getElementById('_nagNotis'); if(n) n.remove(); });
 return {ctx,p,st,errs}; }
(async()=>{ const b=await chromium.launch();
 console.log('=== VISTA DE PC'); let {ctx,p,st,errs}=await nuevo(b,{viewport:{width:1440,height:900}});
 ok(await p.evaluate(()=>_SINC_CFG.paginaActual())==='catalogo','al entrar, la pantalla actual es el Catálogo');
 await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(1200);
 const pr=await p.evaluate(()=>{ var x=prods.filter(function(q){ return q.stock_actual>3; })[0]; cstate[x.id]={qty:2}; return {id:x.id, stock:x.stock_actual}; });
 let q0=st.stockQ; st.cambiar={id:pr.id, stock:pr.stock-1}; st.version='v2'; await p.waitForTimeout(3200); await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(2000);
 ok(st.stockQ>q0,'otro panel cambia algo: el Catálogo vuelve a pedir el stock solo ('+(st.stockQ-q0)+')');
 ok(await p.evaluate(id=>prods.find(function(x){return x.id===id;}).stock_actual,pr.id)===pr.stock-1,'el stock del producto quedó actualizado en pantalla');
 ok(!(await p.$('#sincBanner')),'sin el cartel "Hay datos nuevos"');
 ok(await p.evaluate(id=>cstate[id]&&cstate[id].qty,pr.id)===2,'la cantidad que estaba eligiendo el vendedor no se tocó');
 q0=st.stockQ; st.version='v3'; await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(1500);
 ok(st.stockQ===q0,'otro cambio enseguida: no vuelve a pedir en el momento');
 await p.waitForTimeout(30000); ok(st.stockQ>q0,'…y a los 30 s se actualiza solo');
 await p.evaluate(()=>navTo('pedidos-web',null)); await p.waitForTimeout(1200); st.version='v4'; await p.waitForTimeout(3200); await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(1500);
 ok(!!(await p.$('#sincBanner')),'en otra pantalla (Pedidos) sigue el cartel de siempre');
 ok(!errs.length,'sin errores '+JSON.stringify(errs.slice(0,3))); await ctx.close();
 console.log('=== MODO APP'); ({ctx,p,st,errs}=await nuevo(b,{...devices['Pixel 7']},'?app=1'));
 ok(await p.evaluate(()=>_SINC_CFG.paginaActual())===null,'en el inicio de la app no hay pantalla "actual" (igual que antes)');
 await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(1200); st.version='w2'; await p.waitForTimeout(3200); await p.evaluate(()=>window._sincChequear(true)); await p.waitForTimeout(1500);
 ok(!(await p.$('#sincBanner')),'y no aparece ningún cartel encima del inicio de la app');
 ok(!errs.length,'sin errores '+JSON.stringify(errs.slice(0,3))); await ctx.close();
 await b.close(); console.log(fallas?('FALLAS: '+fallas):'TODO OK'); })();
