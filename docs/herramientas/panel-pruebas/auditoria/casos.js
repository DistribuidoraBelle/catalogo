// Casos puntuales de los arreglos de la auditoría (base de prueba estricta). node casos.js <carpeta del sitio>
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path'); const crear=require('./mock2.js');
const ROOT=process.argv[2]; let fallas=0; const ok=(c,m)=>{ console.log((c?'  OK  ':'  MAL ')+m); if(!c) fallas++; };
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage(); const M=crear(); const T=M.T;
 const W=[]; // escrituras
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':'text/css',body:fs.readFileSync(full)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const u=r.request().url(), me=r.request().method(); if(/realtime/.test(u)) return r.abort(); const body=r.request().postData();
   if(me!=='GET') W.push({m:me,u:decodeURIComponent(u.split('/rest/v1/')[1]||u),b:body?JSON.parse(body):null});
   if(/rpc\/ajustar_stock/.test(u)){ const a=JSON.parse(body); const pr=T.productos.find(x=>x.id===a.p_pid); if(global.FALLA_STOCK) return r.fulfill({status:500,contentType:'application/json',body:'{"message":"falla de prueba"}'}); if(pr){ pr.stock_actual=Math.max(0,pr.stock_actual+(a.p_stock||0)); pr.en_viaje=Math.max(0,pr.en_viaje+(a.p_en_viaje||0)); pr.reserva=Math.max(0,pr.reserva+(a.p_reserva||0)); } return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,stock_actual:pr&&pr.stock_actual,en_viaje:pr&&pr.en_viaje,reserva:pr&&pr.reserva})}); }
   const o=M.handle(me,u,body); r.fulfill({status:o.status,contentType:'application/json',body:JSON.stringify(o.body)}); });
 await ctx.route(/maps\.googleapis|fonts\.g|gstatic/,r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept().catch(()=>{}));
 await p.goto('https://distribuidorabelle.com/belle.html',{waitUntil:'load'});
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Prueba',rol:'admin'}); window.bellConfirm=function(m,si){ si&&si(); }; }); await p.waitForTimeout(6000);
 const prod=id=>T.productos.find(x=>x.id===id);
 // ── 1. Reclamos: llegó parcialmente ──
 console.log('1. Reclamos · llegó una parte de un renglón parcial (10 pedidas, 6 recibidas, llegan 2), pedido ya recibido');
 T.pedidos_proveedor.length=0; T.pedidos_proveedor.push({id:1,nro_pedido:'PED-1',proveedor:'STAR',estado:'recibido'},{id:2,nro_pedido:'PED-2',proveedor:'STAR',estado:'controlado'});
 T.pedidos_proveedor_items.length=0; T.pedidos_proveedor_items.push(
   {id:101,pedido_id:1,producto_id:5,cantidad_pedida:10,cantidad_recibida:6,cantidad_fallada:0,estado_item:'parcial',nombre_proveedor:'A'},
   {id:102,pedido_id:1,producto_id:6,cantidad_pedida:10,cantidad_recibida:0,cantidad_fallada:0,estado_item:'faltante',nombre_proveedor:'B'},
   {id:103,pedido_id:2,producto_id:7,cantidad_pedida:4,cantidad_recibida:0,cantidad_fallada:0,estado_item:'faltante',nombre_proveedor:'C'},
   {id:104,pedido_id:1,producto_id:8,cantidad_pedida:5,cantidad_recibida:2,cantidad_fallada:0,estado_item:'parcial',nombre_proveedor:'D'});
 const it=id=>T.pedidos_proveedor_items.find(x=>x.id===id);
 prod(5).stock_actual=3; prod(5).en_viaje=4; prod(6).stock_actual=1; prod(6).en_viaje=0; prod(7).stock_actual=0; prod(7).en_viaje=4; prod(8).stock_actual=0; prod(8).en_viaje=3;
 let r=await p.evaluate(()=>_recLlego(101,5,2).then(x=>({ok:x.ok,quedan:x.quedan,ya:x.ya}),e=>({err:e.message})));
 ok(r.ok&&r.quedan===2,'devuelve quedan 2 → '+JSON.stringify(r)); ok(it(101).cantidad_recibida===8&&it(101).estado_item==='parcial','renglón: recibidas 8 (antes pisaba con 2), sigue parcial → '+it(101).cantidad_recibida+' '+it(101).estado_item);
 ok(prod(5).stock_actual===5&&prod(5).en_viaje===2,'stock 3→5, en viaje 4→2 → '+prod(5).stock_actual+' / '+prod(5).en_viaje);
 r=await p.evaluate(()=>_recLlego(101,5,2).then(x=>x,e=>({err:e.message})));
 ok(it(101).cantidad_recibida===10&&it(101).estado_item==='en_stock'&&prod(5).stock_actual===7&&prod(5).en_viaje===0,'llegan las 2 últimas: recibidas 10, en stock, stock 7, en viaje 0 → '+it(101).cantidad_recibida+' '+it(101).estado_item+' '+prod(5).stock_actual+'/'+prod(5).en_viaje);
 r=await p.evaluate(()=>_recLlego(101,5,1).then(x=>x,e=>({err:e.message}))); ok(r.ya===true&&prod(5).stock_actual===7,'tercera vez no suma nada → '+JSON.stringify(r));
 console.log('   faltante total de un pedido YA recibido (en viaje ya bajado): llegan 3 de 10, después 7');
 await p.evaluate(()=>_recLlego(102,6,3)); ok(it(102).cantidad_recibida===3&&it(102).estado_item==='faltante'&&prod(6).stock_actual===4&&prod(6).en_viaje===0,'recibidas 3, stock 1→4, en viaje sigue 0 → '+it(102).cantidad_recibida+' '+prod(6).stock_actual+'/'+prod(6).en_viaje);
 await p.evaluate(()=>_recLlego(102,6,7)); ok(it(102).cantidad_recibida===10&&it(102).estado_item==='en_stock'&&prod(6).stock_actual===11,'recibidas 10, en stock, stock 11 (antes: 3+7 quedaba recibidas 7) → '+it(102).cantidad_recibida+' '+prod(6).stock_actual);
 console.log('   faltante de un pedido controlado SIN agregar al stock (en viaje todavía sumado: 4)');
 await p.evaluate(()=>_recLlego(103,7,4)); ok(it(103).estado_item==='en_stock'&&prod(7).stock_actual===4&&prod(7).en_viaje===0,'llegó entero: stock 4, en viaje 4→0 → '+prod(7).stock_actual+'/'+prod(7).en_viaje);
 console.log('   pide más de lo que falta'); r=await p.evaluate(()=>_recLlego(104,8,9).then(x=>x,e=>({err:e.message}))); ok(!!r.err&&prod(8).stock_actual===0,'lo rechaza sin tocar nada → '+(r.err||'').slice(0,60));
 console.log('   el stock falla: el renglón vuelve a como estaba'); await p.evaluate(()=>{ window._fetchOrig=window.fetch; });
 await ctx.route('**/rpc/ajustar_stock',r=>r.fulfill({status:500,contentType:'application/json',body:'{"message":"falla de prueba"}'}));
 r=await p.evaluate(()=>_recLlego(104,8,1).then(x=>x,e=>({err:e.message}))); ok(!!r.err&&it(104).cantidad_recibida===2&&it(104).estado_item==='parcial','renglón intacto (recibidas 2, parcial) y avisa → '+it(104).cantidad_recibida+' '+it(104).estado_item);
 await ctx.unroute('**/rpc/ajustar_stock');
 console.log('   "definitivamente no llega" en un parcial de pedido recibido: baja de en viaje solo lo que le queda (3)');
 prod(8).en_viaje=3; await p.evaluate(()=>recMarcarFaltanteDefinitivo(104)); await p.waitForTimeout(900); ok(it(104).estado_item==='cancelado'&&prod(8).en_viaje===0,'cancelado, en viaje 3→0 → '+it(104).estado_item+' '+prod(8).en_viaje);
 T.pedidos_proveedor_items.push({id:105,pedido_id:1,producto_id:9,cantidad_pedida:6,cantidad_recibida:0,cantidad_fallada:0,estado_item:'faltante',nombre_proveedor:'E'}); prod(9).en_viaje=6;
 await p.evaluate(()=>recMarcarFaltanteDefinitivo(105)); await p.waitForTimeout(900); ok(prod(9).en_viaje===6,'faltante de pedido recibido: NO toca el en viaje (es de otro pedido): sigue 6 → '+prod(9).en_viaje);
 // ── 2. Ajuste rápido de stock con la memoria vieja ──
 console.log('2. Ajuste rápido 📦: la pantalla dice 10 pero en la base hay 7 (hubo 3 ventas); el admin solo cambia "en viaje" 0→5');
 prod(12).stock_actual=7; prod(12).en_viaje=0; prod(12).reserva=0;
 await p.evaluate(()=>{ var x=prods.find(q=>q.id===12); x.stock_actual=10; x.en_viaje=0; openStkModal(12); }); await p.waitForTimeout(700);
 await p.evaluate(()=>{ document.getElementById('stkV').value=5; saveStkModal(); }); await p.waitForTimeout(900);
 ok(prod(12).stock_actual===7&&prod(12).en_viaje===5,'stock queda 7 (antes lo subía a 10) y en viaje 5 → '+prod(12).stock_actual+' / '+prod(12).en_viaje);
 console.log('   el admin escribe stock 9 viendo 7: suma 2'); await p.evaluate(()=>{ openStkModal(12); }); await p.waitForTimeout(700); await p.evaluate(()=>{ document.getElementById('stkN').value=9; saveStkModal(); }); await p.waitForTimeout(900); ok(prod(12).stock_actual===9,'stock 9 → '+prod(12).stock_actual);
 // ── 3. Editar venta: solo lo que cambió ──
 console.log('3. Editar una venta x3 de un período cerrado: se corrige solo el nombre');
 Object.assign(T.ventas[300],{id:9001,segmento:'pe',estado:'archivada_periodo',forma_cobro:'mixto',origen:'financiacion',descuento:5000,total:92000,cantidad:2,precio_unitario:46000,producto_nombre:'Nombre viejo',nro_orden:'ORD-9',descuento_motivo:null});
 W.length=0; await p.evaluate(()=>adminEditarVenta(9001)); await p.waitForTimeout(700);
 const sel=await p.evaluate(()=>['aev-seg','aev-cobro','aev-estado','aev-origen'].map(i=>document.getElementById(i).value).join(','));
 ok(sel==='pe,mixto,archivada_periodo,financiacion','las listas muestran los valores reales → '+sel);
 await p.evaluate(()=>{ document.getElementById('aev-nom').value='Nombre nuevo'; adminSaveEditVenta(); }); await p.waitForTimeout(900);
 let w=W.filter(x=>x.m==='PATCH'&&/^ventas/.test(x.u)); ok(w.length===1&&JSON.stringify(w[0].b)==='{"producto_nombre":"Nombre nuevo"}','se manda solo el nombre → '+JSON.stringify(w.map(x=>x.b)));
 console.log('   cambiar la cantidad 2→3 recalcula el total'); await p.evaluate(()=>adminEditarVenta(9001)); await p.waitForTimeout(600);
 const tot=await p.evaluate(()=>{ var c=document.getElementById('aev-cant'); c.value=3; c.dispatchEvent(new Event('input')); return document.getElementById('aev-tot').value; }); ok(tot==='138000','total 3 × 46.000 = 138.000 → '+tot);
 await p.evaluate(()=>cerrarModal('moAdminEditVenta'));
 // ── 4. Cobro total desde el admin con seña previa, cliente sin cuenta corriente ──
 console.log('4. Admin · "Marcar cobrado → Total" en un pedido con seña de un cliente sin cuenta corriente');
 const ped=T.pedidos_catalogo[1]; Object.assign(ped,{id:7001,nro_orden:'ORD-7001',estado:'cobrado_parcial',total:100000,cobrado_total:40000,cobrado_parcial:40000,confirmado_cobro:false,es_cc:false,cliente_id:2,vendedor_id:1,items:[{producto_id:20,nombre:'X',qty:1,precio:100000,total:100000,segmento:'pi'}],items_cobrados:'[]',transferida_por_id:null,con_reserva:true});
 T.clientes[1].cuenta_corriente_habilitada=false; T.financiaciones.length=0; T.cc_cuotas.length=0;
 await p.evaluate(()=>{ navTo('pedidos',null); }); await p.waitForTimeout(1500); W.length=0;
 await p.evaluate(()=>{ _adminMarcarCobrado(7001); }); await p.waitForTimeout(700);
 await p.evaluate(()=>{ var v=document.getElementById('_marcarCobVend'); if(v) v.value='1'; var t=document.querySelector('input[name="_cobModo"][value="total"]'); if(t) t.checked=true; _adminGuardarCobro(7001); }); await p.waitForTimeout(1500);
 w=W.filter(x=>/rpc\/cobro_atomico/.test(x.u)); const lote=w[0]&&w[0].b&&w[0].b.p_lote;
 ok(!!lote,'se mandó un lote'); if(lote){ ok(lote.pago&&Math.abs(lote.pago.monto-60000)<1,'lleva el PAGO de lo que faltaba: $60.000 (antes no lo anotaba) → '+JSON.stringify(lote.pago&&lote.pago.monto)); ok((lote.aplicaciones||[]).length===1&&lote.aplicaciones[0].monto_aplicado===60000,'y su aplicación al pedido'); ok((lote.ventas||[]).length>=1,'crea las ventas → '+(lote.ventas||[]).length); const pp=(lote.pedidos||[])[0]; ok(pp&&/-03:00$/.test(pp.patch.confirmado_at||''),'la hora del cobro va con la zona de Argentina → '+(pp&&pp.patch.confirmado_at)); }
 console.log('   pedido financiado: no deja marcarlo cobrado'); T.financiaciones.push({id:1,pedido_id:7001,estado:'activa',entregado:false}); W.length=0;
 await p.evaluate(()=>{ _adminGuardarCobro(7001); }); await p.waitForTimeout(1200); ok(!W.some(x=>/cobro_atomico/.test(x.u)),'no manda nada');
 console.log('   cancelar un pedido financiado sin entregar: devuelve desde lo apartado (no como vendido)'); Object.assign(ped,{estado:'reservado',cobrado_total:50000,cobrado_parcial:50000}); T.ventas.push({id:9500,nro_orden:'ORD-7001',estado:'confirmada',segmento:'financiacion',total:50000,cantidad:1,vendedor_id:1,producto_id:null});
 W.length=0; await p.evaluate(()=>{ _adminCancelarPedido(7001); }); await p.waitForTimeout(1500); w=W.filter(x=>/cobro_atomico/.test(x.u)); const l2=w[0]&&w[0].b.p_lote; const aj=l2&&(l2.ajustes||[])[0];
 ok(aj&&aj.stock_actual===1&&aj.reserva===-1&&!aj.vendido_david,'ajuste = disponible +1, apartado −1 (antes: disponible +1 y vendido −1, la unidad quedaba dos veces) → '+JSON.stringify(aj));
 // ── 5. Borrador del control ──
 console.log('5. Borrador del control de pedido');
 T.pedidos_proveedor.push({id:3,nro_pedido:'PED-3',proveedor:'STAR',estado:'pendiente',controlado_por:null});
 T.pedidos_proveedor_items.push({id:201,pedido_id:3,producto_id:30,cantidad_pedida:5,cantidad_recibida:0,cantidad_fallada:0,estado_item:'borrador_match',nombre_proveedor:'P30',es_nuevo:false,observacion:null},{id:202,pedido_id:3,producto_id:31,cantidad_pedida:3,cantidad_recibida:0,cantidad_fallada:0,estado_item:'borrador_match',nombre_proveedor:'P31',es_nuevo:false,observacion:null},{id:203,pedido_id:3,producto_id:null,cantidad_pedida:2,cantidad_recibida:0,cantidad_fallada:0,estado_item:'pendiente',nombre_proveedor:'Lattafa Perfume 40 raro',es_nuevo:true,observacion:null});
 prod(30).en_viaje=5; prod(31).en_viaje=3; prod(32).en_viaje=0;
 await p.evaluate(()=>abrirControlPedido(3)); await p.waitForTimeout(1500);
 let d=await p.evaluate(()=>({a:_controlDecisions[201],b:_controlDecisions[202],c:_controlDecisions[203],cat:prods[0].cat,pm:prods[0].precio_may_ars}));
 ok(d.a.cantRecibida===5&&d.b.cantRecibida===3,'primer control: arranca con "llegó todo"'); ok(d.c.catalogoAccion==='nuevo'&&!d.c.prodId,'el renglón que el Ayudante cargó como producto nuevo arranca "Nuevo", sin macheo aproximado → '+d.c.catalogoAccion);
 ok(d.cat!=null&&d.pm>0,'la lista global de productos sigue completa después de abrir el control (categoría y precios)');
 await p.evaluate(()=>{ _controlDecisions[202].cantRecibida=0; _controlDecisions[201].prodId=32; guardarBorradorControl(); }); await p.waitForTimeout(1500);
 ok(it(201).producto_id===32&&prod(30).en_viaje===0&&prod(32).en_viaje===5,'cambio de producto en el borrador: en viaje pasa del 30 al 32 → 30:'+prod(30).en_viaje+' 32:'+prod(32).en_viaje);
 ok(it(202).cantidad_recibida===0&&it(202).estado_item==='borrador','el "no llegó" queda anotado → '+it(202).estado_item);
 await p.evaluate(()=>abrirControlPedido(3)); await p.waitForTimeout(1500); d=await p.evaluate(()=>({b:_controlDecisions[202],a:_controlDecisions[201]}));
 ok(d.b.cantRecibida===0,'al reabrir, el "no llegó" sigue en 0 (antes volvía a "llegó todo") → '+d.b.cantRecibida); ok(d.a.cantRecibida===5,'y lo que llegó sigue en 5');
 console.log('\nerrores de página:',errs.length,errs.slice(0,4)); console.log(fallas?('\n>>> '+fallas+' CASOS MAL'):'\n>>> TODO OK'); await b.close(); process.exit(fallas?1:0); })().catch(e=>{ console.error('FALLÓ',e); process.exit(2); });
