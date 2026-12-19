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
 // ── A. Producto nuevo desde un pedido ──
 console.log('A. Producto nuevo desde un pedido: abrir antes otro producto (deja basura en el formulario) y crear');
 let r=await p.evaluate(()=>{ var otro=prods.find(x=>x.costo_log>0)||prods[0]; openProdModal(otro.id); return {id:otro.id,cl:document.getElementById('fpCL').value,gen:document.getElementById('fpGen').value,ml:document.getElementById('fpML').value}; });
 await p.waitForTimeout(400);
 await p.evaluate(()=>{ try{closeProdModal();}catch(e){} try{cerrarModal('moProd');}catch(e){} });
 T.pedidos_proveedor_items.push({id:901,pedido_id:2,producto_id:null,cantidad_pedida:6,cantidad_recibida:6,cantidad_fallada:0,estado_item:'nuevo',nombre_proveedor:'PERFUME NUEVO 100ML',marca:'SUPREME',precio_usd:21.5,es_nuevo:true});
 W.length=0;
 await p.evaluate(()=>{ _newProdsQueue=[{item:{id:901,pedido_id:2,producto_id:null,cantidad_pedida:6,cantidad_recibida:6,estado_item:'nuevo',nombre_proveedor:'PERFUME NUEVO 100ML',marca:'SUPREME',precio_usd:21.5},recibido:6,_fromStock:true}]; window._pendingStockPedidoId=null; procesarNuevoProducto(); });
 await p.waitForTimeout(600);
 const f=await p.evaluate(()=>({nom:document.getElementById('fpNom').value,emp:document.getElementById('fpEmp').value,ci:document.getElementById('fpCI').value,cl:document.getElementById('fpCL').value,gm:document.getElementById('fpGM').value,ge:document.getElementById('fpGE').value,ml:document.getElementById('fpML').value,gen:document.getElementById('fpGen').value,tit:document.getElementById('mProdTit').textContent,modo:window._modeSavingNewProd,abierto:document.getElementById('moProd').classList.contains('open')}));
 console.log('   formulario:',JSON.stringify(f));
 ok(f.abierto&&f.modo===true,'el asistente quedó abierto en modo producto nuevo');
 ok(f.ci==='21.5'&&/PERFUME|Perfume/i.test(f.nom)&&f.emp==='SUPREME','trae nombre, marca y costo del renglón');
 ok(f.cl==='2.3'&&f.gm==='0'&&f.ge==='0'&&f.ml==='0'&&f.gen==='U','el resto arranca limpio (logística 2,3; márgenes 0; ML 0; unisex), no con lo del producto anterior ('+JSON.stringify(r)+')');
 ok(f.tit.indexOf('&#')<0,'el título no muestra código → '+f.tit);
 await p.evaluate(()=>{ document.getElementById('fpGen').value='fem'; document.getElementById('fpGM').value='6'; document.getElementById('fpGE').value='4'; document.getElementById('fpML').value='90000'; var m=document.getElementById('fpMl'); if(m)m.value='100'; saveProd(); });
 await p.waitForTimeout(1500);
 const post=W.find(w=>w.m==='POST'&&/^productos/.test(w.u));
 console.log('   alta:',post?JSON.stringify({g:post.b.genero,cl:post.b.costo_log,gm:post.b.gan_usd_may,ge:post.b.gan_usd_med,pm:post.b.precio_may_ars,pe:post.b.precio_med_ars,pi:post.b.precio_min_ars,pml:post.b.precio_ml,ml:post.b.ml,st:post.b.stock_actual,dec:post.b.precio_decan,emp:post.b.empresa}):'NO HUBO ALTA');
 ok(!!post,'se creó el producto');
 if(post){ const b=post.b; ok(b.genero==='\u2640\ufe0f','género guardado como en el editor normal → '+b.genero); ok(b.costo_log===2.3&&b.gan_usd_med===4&&b.precio_ml===90000&&b.ml===100,'logística, margen x3, Mercado Libre y ml del formulario');
   ok(b.precio_may_ars>0&&b.precio_med_ars>b.precio_may_ars&&b.precio_min_ars>b.precio_med_ars,'precios x10 < x3 < lista calculados → '+b.precio_may_ars+' / '+b.precio_med_ars+' / '+b.precio_min_ars); ok(b.stock_actual===0,'nace con stock 0 (lo suma la recepción)'); }
 const pt=W.find(w=>w.m==='PATCH'&&/pedidos_proveedor_items/.test(w.u)&&/901/.test(w.u));
 ok(pt&&pt.b.producto_id&&pt.b.estado_item==='macheado','el renglón quedó vinculado → '+(pt?JSON.stringify(pt.b):'no'));
 // ── B. Pedido del que no llegó nada ──
 console.log('B. Pedido controlado del que no llegó nada: se puede cerrar por el servidor');
 T.pedidos_proveedor_items.length=0; T.pedidos_proveedor_items.push({id:201,pedido_id:2,producto_id:7,cantidad_pedida:4,cantidad_recibida:0,cantidad_fallada:0,estado_item:'faltante',nombre_proveedor:'C'});
 W.length=0; await p.evaluate(()=>agregarControlAlStock(2)); await p.waitForTimeout(1200);
 const rpc=W.find(w=>/rpc\/pedido_agregar_al_stock/.test(w.u)); ok(!!rpc,'llama a pedido_agregar_al_stock (antes: "No hay productos macheados" y quedaba trabado)');
 ok(!W.find(w=>w.m==='PATCH'&&/^pedidos_proveedor\?/.test(w.u)),'no marca el pedido "recibido" a mano');
 // ── C. Eliminar cliente con pagos ──
 console.log('C. Eliminar un cliente que tiene pagos registrados');
 const cid=T.clientes[0].id; T.cc_pagos.push({id:9001,cliente_id:cid,monto:1000,fecha:'2026-12-01',vendedor_id:1});
 T.pedidos_catalogo.forEach(x=>{ if(x.cliente_id===cid) x.estado='cobrado'; });
 await p.evaluate(()=>loadClientes()); await p.waitForTimeout(1500);
 W.length=0; let msgs=[]; await p.exposeFunction('_anota',m=>msgs.push(m));
 await p.evaluate((cid)=>{ window._cliDeudaMap={}; var c=clientesData.find(x=>x.id===cid); if(c) c.saldo_cc=0; window.bellConfirm=function(m,si){ window._anota(String(m).slice(0,90)); si&&si(); }; _eliminarClienteAdmin(cid); },cid); await p.waitForTimeout(1500);
 ok(!W.find(w=>w.m==='DELETE'),'no borra nada → '+JSON.stringify(msgs)); ok(msgs.some(m=>/pagos registrados/.test(m)),'avisa por qué');
 // ── D. Ficha sin cargar ──
 console.log('D. Guardar una ficha que no terminó de cargar');
 W.length=0; r=await p.evaluate(()=>{ window._fichaCargadaProd=null; var e=document.getElementById('fichaEditProdId'); if(e) e.value='5'; window._fichaProds=[{id:5,nombre:'X'}]; var t=null; var _t=window.toast; window.toast=function(m){ t=m; }; try{ fichaGuardar(); }catch(e){ t='ERR '+e.message; } window.toast=_t; return t; }); await p.waitForTimeout(500);
 ok(/no terminó de cargar/.test(r||'')&&!W.length,'no guarda y avisa → '+r);
 // ── E. Reactivar un pedido cancelado ──
 console.log('E. Reactivar un pedido cancelado sin stock suficiente / con stock');
 T.pedidos_catalogo.push({id:7001,nro_orden:'ORD-7001',estado:'cancelado',vendedor_id:1,cliente_id:null,total:100000,items:JSON.stringify([{producto_id:40,nombre:'P40',qty:3,precio:30000}]),created_at:new Date().toISOString()});
 prod(40).stock_actual=1; prod(40).reserva=0; W.length=0; msgs.length=0;
 await p.evaluate(()=>{ window.bellConfirmP=function(){ return Promise.resolve(true); }; _adminReactivarPedido(7001); }); await p.waitForTimeout(1800);
 ok(!W.find(w=>/rpc\/cobro_atomico/.test(w.u)),'con 1 en stock y 3 pedidas NO manda nada'); ok(msgs.some(m=>/No se puede reactivar/.test(m)),'y avisa cuál falta → '+JSON.stringify(msgs.slice(-1)));
 prod(40).stock_actual=5; W.length=0;
 await p.evaluate(()=>_adminReactivarPedido(7001)); await p.waitForTimeout(1800);
 const lr=W.find(w=>/rpc\/cobro_atomico/.test(w.u)); ok(!!lr,'con 5 en stock sí manda el lote'); if(lr){ const aj=(lr.b.p_lote.ajustes||[])[0]||{}; ok(aj.stock_actual===-3&&aj.reserva===3,'aparta 3 → '+JSON.stringify(aj)); }
 // ── F. Productos en viaje: cambiar el producto de un renglón ──
 console.log('F. Productos en viaje · "Cambiar" el producto de un renglón ya macheado (4 pedidas)');
 T.pedidos_proveedor.length=0; T.pedidos_proveedor.push({id:3,nro_pedido:'PED-3',proveedor:'STAR',estado:'pendiente'});
 T.pedidos_proveedor_items.length=0; T.pedidos_proveedor_items.push({id:301,pedido_id:3,producto_id:5,cantidad_pedida:4,cantidad_recibida:0,cantidad_fallada:0,estado_item:'borrador_match',nombre_proveedor:'Z',es_nuevo:false});
 prod(5).en_viaje=4; prod(6).en_viaje=0; W.length=0;
 const mach=async(pid)=>{ await p.evaluate((pid)=>{ var it=null; return apiGet('pedidos_proveedor_items','select=*&id=eq.301').then(function(r){ it=r[0]; _ppData=[{key:'c'+it.producto_id,pid:it.producto_id,qtot:4,items:[it]}]; window._ppMatchKey='c'+it.producto_id; ppConfirmarMatch({dataset:{pid:String(pid),pnom:'X'}}); }); },pid); await p.waitForTimeout(1500); };
 await mach(6);
 ok(prod(5).en_viaje===0&&prod(6).en_viaje===4,'pasa del producto 5 al 6: en viaje 5→0, 6→4 (antes: 5 seguía en 4 y 6 sumaba 4) → '+prod(5).en_viaje+' / '+prod(6).en_viaje);
 ok(T.pedidos_proveedor_items[0].producto_id===6&&T.pedidos_proveedor_items[0].estado_item==='macheado','el renglón quedó en el producto 6');
 await mach(6);
 ok(prod(6).en_viaje===4,'elegir el mismo producto otra vez no suma de nuevo → '+prod(6).en_viaje);
 const botones=await p.evaluate(()=>{ try{ ppRender(); }catch(e){} var pn=document.getElementById('ppProductosPanel'); var t=pn?pn.innerHTML:''; return t.indexOf('ppAgregar')>=0; });
 ok(!botones,'ya no están los botones "+ Stock" / "+ Todos al stock"');
 // ── G. Cancelar un pedido transferido SIN reserva ──
 console.log('G. Cancelar un pedido transferido sin reserva (nunca se apartó la mercadería)');
 T.pedidos_catalogo.push({id:7002,nro_orden:'ORD-7002',estado:'reservado',origen:'transferencia',con_reserva:false,vendedor_id:1,cliente_id:null,total:60000,cobrado_total:0,cobrado_parcial:0,items_cobrados:'[]',items:JSON.stringify([{producto_id:41,nombre:'P41',qty:2,precio:30000}]),created_at:new Date().toISOString()},
   {id:7003,nro_orden:'ORD-7003',estado:'reservado',origen:'vendedor',con_reserva:true,vendedor_id:1,cliente_id:null,total:60000,cobrado_total:0,cobrado_parcial:0,items_cobrados:'[]',items:JSON.stringify([{producto_id:41,nombre:'P41',qty:2,precio:30000}]),created_at:new Date().toISOString()});
 const cancelar=async(id)=>{ W.length=0; await p.evaluate((id)=>{ window.bellConfirmP=function(){ return Promise.resolve(true); }; window.bellConfirm=function(m,si){ si&&si(); }; window._bellePedir=function(){ return Promise.resolve('prueba'); }; _adminCancelarPedido(id); },id); await p.waitForTimeout(2000); const l=W.find(w=>/rpc\/cobro_atomico/.test(w.u)); return l?l.b.p_lote:null; };
 let lt=await cancelar(7002); ok(!!lt,'manda el lote de cancelación'); if(lt) ok(!(lt.ajustes||[]).length,'sin reserva: NO mueve stock (antes: disponible +2 y apartado −2) → '+JSON.stringify(lt.ajustes||[]));
 lt=await cancelar(7003); if(lt){ const aj=(lt.ajustes||[])[0]||{}; ok(aj.stock_actual===2&&aj.reserva===-2,'pedido común: devuelve lo apartado → '+JSON.stringify(aj)); } else ok(false,'no mandó el lote del pedido común');
 // ── H. Editar un combo de campaña ──
 console.log('H. Editor de campaña · editar un combo que tiene 2 productos y guardarlo sin cambios');
 const cmp=T.ofertas_campanias[0]; T.combos.length=0; T.combo_items.length=0;
 T.combos.push({id:801,nombre:'Combo H',precio:50000,activo:true,campania_id:cmp.id,pestanas_ids:[cmp.pestana_id],orden:1,created_at:new Date().toISOString(),es_kit:false});
 T.combo_items.push({id:8011,combo_id:801,producto_id:10,cantidad:1,producto_nombre:'P10',es_decan:false,precio_ref:30000},{id:8012,combo_id:801,producto_id:11,cantidad:1,producto_nombre:'P11',es_decan:false,precio_ref:30000});
 await p.evaluate(()=>{ navTo('ofertas',null); }); await p.waitForTimeout(2500);
 r=await p.evaluate((cid)=>new Promise(res=>{ var abrir=function(){ try{ campEditorAbrir(cid,'combos'); }catch(e){ return res('ERR abrir '+e.message); } setTimeout(function(){ try{ _ceComboEditar(801); setTimeout(function(){ try{ _ceComboGuardar(); }catch(e){ return res('ERR guardar '+e.message); } setTimeout(function(){ res('ok'); },2500); },600); }catch(e){ res('ERR editar '+e.message); } },2500); }; if(campEditorAbrir._cargar) campEditorAbrir._cargar(abrir); else abrir(); }),cmp.id);
 const its=T.combo_items.filter(x=>x.combo_id===801);
 ok(r==='ok','se pudo abrir, editar y guardar → '+r); ok(its.length===2,'el combo sigue con 2 productos (antes quedaban 4: cada uno dos veces) → '+its.length+' ['+its.map(x=>x.producto_id).join(',')+']');
 // ── I. Campanita del admin ──
 console.log('I. Campanita · 4 avisos sin leer que quedaron detrás de 60 más nuevos (ya leídos)');
 T.notificaciones_staff.length=0; const t0=Date.now();
 for(let i=1;i<=4;i++) T.notificaciones_staff.push({id:i,rol:'admin',vendedor_id:null,tipo:'pedido',titulo:'Vieja '+i,mensaje:'m',leida:false,created_at:new Date(t0-3*864e5+i*1000).toISOString()});
 for(let i=5;i<=64;i++) T.notificaciones_staff.push({id:i,rol:'admin',vendedor_id:null,tipo:'cobro',titulo:'Nueva '+i,mensaje:'m',leida:true,created_at:new Date(t0-864e5+i*1000).toISOString()});
 T.notificaciones_staff.push({id:99,rol:'vendedor',vendedor_id:1,tipo:'pedido',titulo:'De David',mensaje:'m',leida:false,created_at:new Date(t0-2*864e5).toISOString()});
 await p.evaluate(()=>_admNotisBadge()); await p.waitForTimeout(700);
 let bd=await p.evaluate(()=>{ var b=document.getElementById('_admNotisBadge'); return b?(b.style.display==='none'?'':b.textContent):'(no hay)'; });
 ok(bd==='4','antes de abrir el numerito dice 4 → '+bd);
 await p.evaluate(()=>_admAbrirNotis()); await p.waitForTimeout(1500);
 const tx=await p.evaluate(()=>{ var b=document.getElementById('_admNotisBody'); return b?b.innerText:''; });
 ok(/sin leer de antes · 4/i.test(tx)&&/Vieja 1/.test(tx)&&/Vieja 4/.test(tx),'las 4 viejas se ven arriba, en "Sin leer de antes" (antes no aparecían nunca)');
 ok(T.notificaciones_staff.filter(n=>n.rol==='admin'&&!n.leida).length===0,'quedan todas leídas');
 ok(T.notificaciones_staff.find(n=>n.id===99).leida===false,'no toca las del vendedor');
 bd=await p.evaluate(()=>{ var b=document.getElementById('_admNotisBadge'); return b?(b.style.display==='none'?'':b.textContent):'(no hay)'; });
 ok(bd==='','el numerito desaparece → "'+bd+'"');
 console.log('\nerrores de página:',errs.length,JSON.stringify(errs.slice(0,5))); console.log(fallas?('\n>>> '+fallas+' FALLA(S)'):'\n>>> TODO OK'); await b.close(); })();
