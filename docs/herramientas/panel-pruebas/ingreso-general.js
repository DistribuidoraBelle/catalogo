// Banco del "📥 Ingreso parcial GENERAL" (todos los pedidos en camino, por producto). node ingreso-general.js <carpeta del sitio>
// Simula la función de la base (parte el renglón: lo que llegó pasa a en_stock, el resto sigue en camino) y revisa la ventana,
// lo que se manda, el resultado, el aviso a clientes, que el control después NO muestre lo ya ingresado y que el
// "en viaje" siga coincidiendo con los pedidos (regla del chequeo diario).
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js');
const ROOT=process.argv[2]||path.resolve(__dirname,'../../..');
const prods=mock('https://x.supabase.co/rest/v1/productos?select=*'); prods.forEach((p,i)=>{p.en_viaje=0;p.activo=true;p.stock_actual=0;p.genero=['♂️','♀️','U'][i%3];p.nombre=String(p.nombre).replace(/\s*\|\s*\d+\s*ml/i,'');p.ml=100;});
const P=id=>prods.find(p=>p.id===id);
P(1).en_viaje=19; P(2).en_viaje=7; P(3).en_viaje=4;
const T={
 pedidos_proveedor:[{id:1,nro_pedido:'PED-1',proveedor:'SUPREME',estado:'pendiente',total_usd:100,nro_guia:null,fecha_estimada:null,fecha_pedido:'2026-12-17',created_at:new Date(Date.now()-5*864e5).toISOString(),notas:''},
  {id:2,nro_pedido:'PED-2',proveedor:'STAR',estado:'pendiente',total_usd:50,nro_guia:null,fecha_estimada:null,fecha_pedido:'2026-12-19',created_at:new Date(Date.now()-3*864e5).toISOString(),notas:''}],
 pedidos_proveedor_items:[
  {id:11,pedido_id:1,nombre_proveedor:'AFNAN 9PM REBEL',precio_usd:10,cantidad_pedida:12,cantidad_recibida:0,cantidad_fallada:0,producto_id:1,estado_item:'borrador_match',observacion:''},
  {id:12,pedido_id:1,nombre_proveedor:'MY DEVOTION',precio_usd:10,cantidad_pedida:4,cantidad_recibida:0,cantidad_fallada:0,producto_id:2,estado_item:'borrador_match',observacion:''},
  {id:13,pedido_id:1,nombre_proveedor:'STRONGER TOGETHER',precio_usd:10,cantidad_pedida:4,cantidad_recibida:0,cantidad_fallada:0,producto_id:3,estado_item:'borrador_match',observacion:''},
  {id:14,pedido_id:1,nombre_proveedor:'SIN MACHEAR',precio_usd:10,cantidad_pedida:2,cantidad_recibida:0,cantidad_fallada:0,producto_id:null,estado_item:'pendiente',observacion:''},
  {id:15,pedido_id:1,nombre_proveedor:'REBEL BIS',precio_usd:10,cantidad_pedida:1,cantidad_recibida:0,cantidad_fallada:0,producto_id:1,estado_item:'borrador_match',observacion:''},
  {id:21,pedido_id:2,nombre_proveedor:'AFNAN REBEL STAR',precio_usd:10,cantidad_pedida:6,cantidad_recibida:0,cantidad_fallada:0,producto_id:1,estado_item:'borrador_match',observacion:''},
  {id:22,pedido_id:2,nombre_proveedor:'DEVOTION STAR',precio_usd:10,cantidad_pedida:3,cantidad_recibida:0,cantidad_fallada:0,producto_id:2,estado_item:'borrador_match',observacion:''}
 ], productos:prods, pedidos_stock_log:[], notif_campanias:[], stock_historial:[] };
function pasa(row,col,op){ const m=op.match(/^(not\.)?(eq|neq|gte|gt|lte|lt|in|is|like)\.(.*)$/); if(!m) return true; let [,neg,o,v]=m; const x=row[col]; let r=true;
 if(o==='eq') r=String(x)===String(v); else if(o==='neq') r=String(x)!==String(v); else if(o==='in'){ r=v.replace(/^\(|\)$/g,'').split(',').includes(String(x)); }
 else if(o==='is') r=(v==='null'?x==null:v==='true'?x===true:x===false); return neg?!r:r; }
function filtra(t,u){ let rows=T[t].slice(); for(const [k,v] of u.searchParams.entries()){ if(['select','order','limit','offset'].includes(k)) continue; rows=rows.filter(r=>pasa(r,k,v)); } return rows; }
function dif(){ const e={}; T.pedidos_proveedor_items.forEach(i=>{ const p=T.pedidos_proveedor.find(x=>x.id===i.pedido_id); if(!p||!i.producto_id) return; let q;
  if(p.estado==='recibido') q=i.estado_item==='parcial'?Math.max(0,i.cantidad_pedida-(i.cantidad_recibida||0)):0; else q=['en_stock','cancelado','recibido'].includes(i.estado_item)?0:i.estado_item==='parcial'?Math.max(0,i.cantidad_pedida-(i.cantidad_recibida||0)):i.cantidad_pedida; e[i.producto_id]=(e[i.producto_id]||0)+q; });
  const out=[]; prods.forEach(p=>{ if((p.en_viaje||0)!==(e[p.id]||0)) out.push('#'+p.id+' figura '+p.en_viaje+' debería '+(e[p.id]||0)); }); return out.length?out.join('; '):'OK'; }
let nid=100; const llamadas=[]; const tokens={};
function ingreso(d){ // misma lógica que public.pedido_ingreso_parcial
  if(d.p_token && tokens[d.p_token]) return Object.assign({},tokens[d.p_token],{repetida:true});
  const ped=T.pedidos_proveedor.find(x=>x.id===d.p_pedido); if(ped.estado!=='pendiente') return {message:'no está en camino'};
  const agr=[]; let u=0;
  d.p_items.forEach(x=>{ const it=T.pedidos_proveedor_items.find(i=>i.id===x.item_id); const q=x.cantidad; const pr=P(it.producto_id); const s0=pr.stock_actual;
    pr.stock_actual+=q; pr.en_viaje-=q; let id=it.id;
    if(q===it.cantidad_pedida){ it.estado_item='en_stock'; it.cantidad_recibida=q; }
    else { id=++nid; T.pedidos_proveedor_items.push(Object.assign({},it,{id:id,cantidad_pedida:q,cantidad_recibida:q,estado_item:'en_stock'})); it.cantidad_pedida-=q; }
    u+=q; agr.push({item_id:id,producto_id:pr.id,nombre:pr.nombre,cantidad:q,stock_antes:s0,stock_despues:pr.stock_actual,estado:'en_stock',quedan:(it.estado_item==='en_stock'?0:it.cantidad_pedida)}); });
  let cerrado=false; if(!T.pedidos_proveedor_items.some(i=>i.pedido_id===ped.id&&!['en_stock','cancelado','recibido'].includes(i.estado_item))){ ped.estado='recibido'; cerrado=true; }
  const res={ok:true,parcial:true,token:d.p_token,pedido_id:ped.id,nro_pedido:ped.nro_pedido,proveedor:ped.proveedor,agregados:agr,unidades:u,cerrado:cerrado};
  tokens[d.p_token]=res; T.pedidos_stock_log.push({tipo:'agregado',ok:true,resultado:res,created_at:new Date().toISOString()}); return res; }
function general(d){ // misma lógica que public.pedidos_ingreso_parcial_general: de la nota más vieja a la más nueva
  const porPed={}, rep={}; d.p_productos.forEach(x=>{ let r=x.cantidad;
    const its=T.pedidos_proveedor_items.filter(i=>i.producto_id===x.producto_id&&!['en_stock','cancelado'].includes(i.estado_item)&&T.pedidos_proveedor.find(p=>p.id===i.pedido_id).estado==='pendiente')
      .sort((a,b)=>Date.parse(T.pedidos_proveedor.find(p=>p.id===a.pedido_id).created_at)-Date.parse(T.pedidos_proveedor.find(p=>p.id===b.pedido_id).created_at)||a.id-b.id);
    its.forEach(i=>{ if(r<=0) return; const t=Math.min(r,i.cantidad_pedida); r-=t; (porPed[i.pedido_id]=porPed[i.pedido_id]||[]).push({item_id:i.id,cantidad:t}); (rep[x.producto_id]=rep[x.producto_id]||[]).push({nro_pedido:'PED-'+i.pedido_id,cantidad:t}); }); });
  const prodsR={}; let u=0; Object.keys(porPed).forEach(k=>{ const r=ingreso({p_pedido:+k,p_items:porPed[k],p_token:d.p_token+'#'+k}); u+=r.unidades; r.agregados.forEach(a=>{ const o=prodsR[a.producto_id]=prodsR[a.producto_id]||{producto_id:a.producto_id,nombre:a.nombre,cantidad:0,stock_antes:a.stock_antes}; o.cantidad+=a.cantidad; o.stock_despues=a.stock_despues; }); });
  return {ok:true,unidades:u,cerrados:[],productos:Object.values(prodsR).map(o=>Object.assign(o,{reparto:rep[o.producto_id],quedan:P(o.producto_id).en_viaje}))}; }
(async()=>{ const b=await chromium.launch();
 for(const [nom,vp] of [['pc',{width:1440,height:1000}],['cel',{width:390,height:844}]]){
 const ctx=await b.newContext({viewport:vp}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':'application/octet-stream',body:fs.readFileSync(full)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=(o,st)=>r.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(o)});
   const t=u.pathname.split('/').pop();
   if(/\/rpc\/pedidos_ingreso_parcial_general/.test(u.pathname)){ const d=JSON.parse(req.postData()||'{}'); llamadas.push(d); return J(general(d)); }
   if(/\/rpc\/pedido_ingreso_parcial/.test(u.pathname)){ const d=JSON.parse(req.postData()||'{}'); llamadas.push(d); const res=ingreso(d); return J(res, res.ok?200:400); }
   if(/\/rpc\//.test(u.pathname)) return J([]);
   if(T[t]){ if(me==='GET') return J(filtra(t,u)); if(me==='PATCH'){ const d=JSON.parse(req.postData()||'{}'); const rows=filtra(t,u); rows.forEach(x=>Object.assign(x,d)); return J(rows); } return J([]); }
   if(me!=='GET') return J([]); J(mock(u.href)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/belle.html',{waitUntil:'load'});
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Prueba',rol:'admin'}); window.bellConfirm=function(m,ok){ window.__conf=String(m); ok&&ok(); }; window._pedStockOfrecerAviso=function(l){ window.__aviso=l; }; }); await p.waitForTimeout(5000);
 const L=(k,v)=>console.log((nom+' · '+k).padEnd(40),v);
 await p.evaluate(()=>navTo('pedidos-proveedor',null)); await p.waitForTimeout(1500);
 L('botón en la tarjeta', await p.evaluate(()=>/Ingreso parcial/.test(document.getElementById('pedidosProveedorList').innerText)?'sí':'NO'));
 if(nom==='pc'){
 L('botón general', await p.evaluate(()=>/Ingreso parcial \(todos/.test(document.getElementById('ppPane-pedidos').innerText)?'sí':'NO'));
 await p.evaluate(()=>_ingGeneralAbrir()); await p.waitForTimeout(900);
 L('productos en la lista', await p.evaluate(()=>[].map.call(document.querySelectorAll('#igLista .igRow'),r=>r.innerText.split('\n')[0]+' ['+[].map.call(r.querySelectorAll('span[style*="999px"]'),c=>c.innerText).join(', ')+']').join(' | ')));
 L('aviso sin machear', await p.evaluate(()=>/sin producto del catálogo/.test(document.getElementById('igLista').innerText)?'sí':'NO'));
 await p.evaluate(()=>{ var bs=document.getElementById('igBus'); bs.value='afnan star'; bs.oninput(); });
 L('buscar "afnan star" (nombre proveedor)', await p.evaluate(()=>[].filter.call(document.querySelectorAll('#igLista .igRow'),r=>r.style.display!=='none').length+' visible'));
 await p.evaluate(()=>{ var bs=document.getElementById('igBus'); bs.value='ped-2'; bs.oninput(); });
 L('buscar "ped-2" (nota)', await p.evaluate(()=>[].filter.call(document.querySelectorAll('#igLista .igRow'),r=>r.style.display!=='none').length+' visibles'));
 await p.evaluate(()=>{ var bs=document.getElementById('igBus'); bs.value=''; bs.oninput(); var i=document.getElementById('igQ1'); i.value='16'; i.dispatchEvent(new Event('input')); _ingGeneralSet(2,5,1); _ingGeneralSet(3,99,1); });
 L('reparto 16 del #1', await p.evaluate(()=>document.getElementById('igRep1').innerText));
 L('reparto 5 del #2', await p.evaluate(()=>document.getElementById('igRep2').innerText));
 L('tope (#3 pidió 99)', await p.evaluate(()=>document.getElementById('igQ3').value));
 // clic afuera NO cierra; lo cargado queda guardado aunque se recargue la página
 await p.mouse.click(5,5); await p.waitForTimeout(300);
 L('clic afuera', await p.evaluate(()=>document.getElementById('igOv')?'sigue abierta':'SE CERRÓ'));
 await p.evaluate(()=>{ window.__c=0; var bc=window.bellConfirm; window.bellConfirm=function(m,ok){ window.__c++; }; _ingGeneralCerrar(); window.bellConfirm=bc; });
 L('× con cantidades', await p.evaluate(()=>(window.__c?'pregunta antes':'NO pregunta')+' · '+(document.getElementById('igOv')?'sigue abierta':'cerró')));
 await p.reload({waitUntil:'load'}); await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Prueba',rol:'admin'}); window.bellConfirm=function(m,ok){ window.__conf=String(m); ok&&ok(); }; window._pedStockOfrecerAviso=function(l){ window.__aviso=l; }; }); await p.waitForTimeout(3000);
 await p.evaluate(()=>_ingGeneralAbrir()); await p.waitForTimeout(900);
 L('después de recargar', await p.evaluate(()=>[1,2,3].map(i=>'#'+i+'='+document.getElementById('igQ'+i).value).join(' ')+' · '+(/Recuperé/.test(document.getElementById('igCaja').innerText)?'avisa que recuperó':'sin aviso')));
 await p.evaluate(()=>_ingGeneralSolo());
 L('ver solo lo marcado', await p.evaluate(()=>[].filter.call(document.querySelectorAll('#igLista .igRow'),r=>r.style.display!=='none').length+' visibles'));
 await p.screenshot({path:(process.env.FOTOS||'/tmp')+'/ig-pc.png'}).catch(()=>{});
 await p.evaluate(()=>_ingGeneralEnviar()); await p.waitForTimeout(1500);
 L('mandó', JSON.stringify(llamadas[0]&&llamadas[0].p_productos));
 L('resultado', await p.evaluate(()=>(document.getElementById('igCaja')||{}).innerText.replace(/\s+/g,' ').slice(0,330)));
 L('renglones', T.pedidos_proveedor_items.filter(i=>i.producto_id).map(i=>'P'+i.pedido_id+'#'+i.id+':'+i.cantidad_pedida+'/'+i.estado_item).join(' '));
 L('en viaje vs pedidos', dif());
 await p.evaluate(()=>document.getElementById('igFin').click()); await p.waitForTimeout(300);
 L('borrador después de ingresar', await p.evaluate(()=>localStorage.getItem('belle_ing_general_borrador')?'QUEDÓ':'borrado'));
 L('aviso a clientes', await p.evaluate(()=>JSON.stringify((window.__aviso||[]).map(x=>x.id))));
 } else {
 await p.evaluate(()=>_ingGeneralAbrir()); await p.waitForTimeout(900); await p.evaluate(()=>_ingGeneralSet(1,3,1));
 await p.screenshot({path:(process.env.FOTOS||'/tmp')+'/ig-cel.png'}).catch(()=>{});
 L('celular: ancho sin desbordar', await p.evaluate(()=>{ var c=document.getElementById('igCaja').getBoundingClientRect(); return Math.round(c.left)+'..'+Math.round(c.right)+' de '+innerWidth+' · scroll horizontal '+(document.documentElement.scrollWidth>innerWidth?'SÍ':'no'); }));
 }
 L('errores de la página', errs.length?errs.join(' | '):'0');
 await ctx.close(); }
 await b.close(); })();
