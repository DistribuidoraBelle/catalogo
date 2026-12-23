// Banco del panel del vendedor: "📲 WhatsApp para enviar" (avisos que llegaron, para mandar a mano). node avisos-wa.js <carpeta del sitio> [captura.png]
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js'); const ROOT=process.argv[2], SHOT=process.argv[3];
const AV=[ {id:1,producto_id:10,producto_nombre:'LATTAFA - Uno | EDP',whatsapp:'3511234567',cliente_id:100,cantidad:1,avisado:true,wa_estado:'pendiente',avisado_at:new Date().toISOString()},
  {id:2,producto_id:11,producto_nombre:'ARMAF - Dos | EDP',whatsapp:'5493517654321',cliente_id:101,cantidad:3,avisado:true,wa_estado:'pendiente',avisado_at:new Date().toISOString()},
  {id:3,producto_id:10,producto_nombre:'LATTAFA - Uno | EDP',whatsapp:'3519999999',cliente_id:102,cantidad:1,avisado:true,wa_estado:'pendiente',avisado_at:new Date().toISOString()},   // de otro vendedor: no se ve
  {id:4,producto_id:11,producto_nombre:'ARMAF - Dos | EDP',whatsapp:'03518888888',cliente_id:null,cantidad:1,avisado:true,wa_estado:'pendiente',avisado_at:new Date().toISOString()} ];  // sin cuenta: se ve
const CLI=[{id:100,nombre:'Juan Carlos',apellido:'Pérez',vendedor_asignado_id:1},{id:101,nombre:'Ana',apellido:'Gómez',vendedor_asignado_id:null},{id:102,nombre:'Otro',apellido:'X',vendedor_asignado_id:2}];
const PR=[{id:10,nombre:'LATTAFA - Uno | EDP',stock_actual:5,imagen_url:'',ml:100},{id:11,nombre:'ARMAF - Dos | EDP',stock_actual:2,imagen_url:'',ml:100}];
const W=[], abiertos=[];
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1300,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(full),contentType:/\.html$/.test(f)?'text/html':/\.js$/.test(f)?'application/javascript':'text/css'}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)}); const t=u.pathname.split('/').pop();
   if(t==='avisos_stock'){ if(me==='GET'){ if(u.searchParams.get('wa_estado')==='eq.pendiente') return J(AV.filter(a=>a.wa_estado==='pendiente')); if(u.searchParams.get('avisado')==='eq.false') return J([]); return J([]); }
     if(me==='PATCH'){ const id=+(u.searchParams.get('id')||'').replace('eq.',''), body=JSON.parse(req.postData()); W.push('PATCH '+id+' '+body.wa_estado+' por '+body.wa_por+' filtro '+u.searchParams.get('wa_estado')); const a=AV.find(x=>x.id===id); if(a&&a.wa_estado==='pendiente') Object.assign(a,body); return J([]); } }
   if(t==='clientes'&&me==='GET'&&/id=in/.test(u.search)) return J(CLI);
   if(t==='productos'&&me==='GET'&&/id=in/.test(u.search)) return J(PR);
   if(/\/rpc\//.test(u.pathname)) return J([]); if(me!=='GET') return J([]); J(mock(u.href)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/ventas.html',{waitUntil:'load'}); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} try{VENDEDOR_ID=1;VENDEDOR_NOMBRE='David';}catch(e){} window.bellConfirm=function(m,ok){ ok&&ok(); }; window.open=function(u){ (window._ab=window._ab||[]).push(u); return null; }; });
 const L=(k,v)=>console.log(k.padEnd(40),v);
 await p.evaluate(()=>{ document.querySelectorAll('.page').forEach(x=>x.classList.remove('active')); var g=document.getElementById('pg-avisos'); g.classList.add('active'); g.style.display='block'; loadAvisosStockV(); }); await p.waitForTimeout(1200);
 L('filas visibles (esperado 3)', await p.evaluate(()=>document.querySelectorAll('#avisosWaV button').length/2));
 L('título', await p.evaluate(()=>(document.querySelector('#avisosWaV b')||{}).textContent));
 L('no se ve el cliente de otro vendedor', await p.evaluate(()=>!/Otro X/.test(document.getElementById('avisosWaV').textContent)));
 if(SHOT){ await p.evaluate(()=>{ var d=document.createElement('div'); d.id='_shot'; d.style.cssText='position:fixed;left:0;top:0;width:760px;z-index:999999;background:var(--bg,#111);padding:14px'; d.innerHTML=document.getElementById('avisosWaV').innerHTML; document.body.appendChild(d); }); await p.locator('#_shot').screenshot({path:SHOT}); await p.evaluate(()=>document.getElementById('_shot').remove()); }
 await p.evaluate(()=>_awaEnviar(1)); await p.waitForTimeout(1200);
 const ab=await p.evaluate(()=>window._ab||[]); L('wa.me abierto', ab[0]? decodeURIComponent(ab[0]).slice(0,200):'NADA');
 L('número normalizado', (ab[0]||'').split('?')[0]);
 await p.evaluate(()=>_awaOmitir(4)); await p.waitForTimeout(1200);
 L('escrituras', W.join(' | '));
 L('quedan en pantalla (esperado 1)', await p.evaluate(()=>document.querySelectorAll('#avisosWaV button').length/2));
 await p.evaluate(()=>checkDotAvisos()); await p.waitForTimeout(900);
 L('punto del menú prendido', await p.evaluate(()=>document.getElementById('dotAvisos').classList.contains('show')));
 L('campanita app link avisos', await p.evaluate(()=>{ var x=null; window._appTool=function(pg){ x=pg; }; _appNotisIr('avisos'); return x; }));
 L('errores de página', errs.length+' '+JSON.stringify([...new Set(errs)].slice(0,4)));
 await b.close(); })();
