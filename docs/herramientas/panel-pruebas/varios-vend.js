// Banco del panel del vendedor: campanita de PC, transferir carrito (cliente + regalo) y Rutas con lectura fallida. node varios-vend.js <carpeta del sitio>
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js'); const ROOT=process.argv[2];
const notis=[]; for(let i=0;i<60;i++) notis.push({id:i+1,rol:'vendedor',vendedor_id:2,tipo:'pedido',titulo:'N'+(i+1),mensaje:'m',leida:i>=4&&i<56,created_at:new Date(Date.now()-i*36e5).toISOString()});
// sin leer: los 4 más nuevos (0..3) y los 4 más viejos (56..59)
const W=[]; let fallaBorr=false;
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(full),contentType:/\.html$/.test(f)?'text/html':/\.js$/.test(f)?'application/javascript':'text/css'}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=(o,st)=>r.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(o)}); const t=u.pathname.split('/').pop();
   if(t==='notificaciones_staff'){ let rows=notis.filter(n=>n.vendedor_id===2); if(u.searchParams.get('leida')==='eq.false') rows=rows.filter(n=>!n.leida);
     if(me==='GET'){ const lim=+(u.searchParams.get('limit')||1000); return J(rows.slice(0,lim)); }
     if(me==='PATCH'){ const tope=(u.searchParams.get('created_at')||'').replace('lte.',''); rows.filter(n=>!tope||n.created_at<=tope).forEach(n=>n.leida=true); W.push('PATCH notis'); return J([]); } }
   if(/rpc\/pedido_crear_atomico/.test(u.pathname)){ const d=JSON.parse(req.postData()); W.push('CREAR '+JSON.stringify({cliente_id:d.p_pedido.cliente_id,items:d.p_pedido.items.map(i=>[i.producto_id,i.isBonificado||false,i.total]),aj:d.p_ajustes.map(a=>a.pid)})); return J({ok:true,pedido:{id:99}}); }
   if(t==='rutas_borradores'&&me==='GET'&&fallaBorr) return J({message:'x'},500);
   if(t==='pedidos_catalogo'&&me==='GET'&&/estado_envio=eq\.en_reparto/.test(u.search)) return J([{id:501,nro_orden:'ORD-501',estado_envio:'en_reparto',vendedor_id:2,items:[],total:1}]);
   if(t==='pedidos_catalogo'&&me==='PATCH'){ W.push('PATCH pedido '+u.search.slice(0,40)+' '+(req.postData()||'').slice(0,80)); return J([]); }
   if(/\/rpc\//.test(u.pathname)) return J([]); if(me!=='GET') return J([]); J(mock(u.href)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/ventas.html',{waitUntil:'load'}); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} try{VENDEDOR_ID=2;VENDEDOR_NOMBRE='Facu';}catch(e){} window.bellConfirm=function(m,ok){ ok&&ok(); }; });
 const L=(k,v)=>console.log(k.padEnd(44),v);
 await p.evaluate(()=>_vNotifBadge()); await p.waitForTimeout(600);
 L('numerito PC (8 sin leer)', await p.evaluate(()=>{ var b=document.getElementById('vNotifBadge'); return b.textContent+' visible='+(b.style.display!=='none'); }));
 await p.evaluate(()=>abrirVNotif()); await p.waitForTimeout(800);
 L('lista: filas / sin leer mostradas', await p.evaluate(()=>document.querySelectorAll('#vNotifList .ni').length+' / '+document.querySelectorAll('#vNotifList .ni.unread').length));
 await p.waitForTimeout(2600);
 L('después de abrir: sin leer en la base', notis.filter(n=>!n.leida).length+' · numerito '+await p.evaluate(()=>{ var b=document.getElementById('vNotifBadge'); return b.style.display==='none'?'oculto':b.textContent; }));
 // transferir carrito con cliente y regalo
 await p.evaluate(()=>{ prods=[{id:1,nombre:'AAA - Uno',stock_actual:9,precio_min_ars:1000,precio_med_ars:900,precio_may_ars:800,activo:true},{id:2,nombre:'BBB - Dos',stock_actual:9,precio_min_ars:1000,precio_med_ars:900,precio_may_ars:800,activo:true}]; var pr=prods[0], pr2=prods[1]; cart={}; cart[pr.id]={id:pr.id,nombre:pr.nombre,qty:2,seg:'pi',price:1000,isDecan:false,cajaCant:1,isCosm:false,descuento:0};
   window.recomputarBonificados=function(){}; cart['bonif_7']={id:'bonif_7',ofertaId:7,prodId:pr2.id,nombre:pr2.nombre,qty:1,price:0,seg:'bonificado',isBonificado:true,isDecan:false,descuento:0};
   _carritoCliente={id:55,nombre:'Cli',apellido:'Ente'}; var d=document.createElement('div'); d.innerHTML="<div id='moTransfer' class='open'></div><input type='checkbox' id='transferConReserva' checked>"; document.body.appendChild(d); });
 await p.evaluate(()=>ejecutarTransfer(1,'David')); await p.waitForTimeout(1500);
 L('transferir', (W.find(x=>x.startsWith('CREAR'))||'SIN ENVÍO').slice(0,200)); L('  cliente del carrito después', await p.evaluate(()=>JSON.stringify(_carritoCliente)));
 // rutas con lectura fallida de borradores
 fallaBorr=true; W.length=0; await p.evaluate(()=>{ try{ loadRutas(); }catch(e){} }); await p.waitForTimeout(2500);
 L('rutas, borradores NO se leen: escrituras', W.filter(x=>/PATCH pedido/.test(x)).length+' '+W.slice(0,2).join(' | ').slice(0,120));
 fallaBorr=false; W.length=0; await p.evaluate(()=>{ try{ loadRutas(); }catch(e){} }); await p.waitForTimeout(2500);
 L('rutas, borradores leídos (huérfano real)', W.filter(x=>/PATCH pedido/.test(x)).length+' '+W.slice(0,1).join('').slice(0,120));
 L('errores de página', errs.length+' '+JSON.stringify([...new Set(errs)].slice(0,4)));
 await b.close(); })();
