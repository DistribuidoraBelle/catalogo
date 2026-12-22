// Banco del "📥 Ingreso parcial" de Pedidos en viaje (panel admin). node ingreso-parcial.js <carpeta del sitio>
// Simula la función de la base (parte el renglón: lo que llegó pasa a en_stock, el resto sigue en camino) y revisa la ventana,
// lo que se manda, el resultado, el aviso a clientes, que el control después NO muestre lo ya ingresado y que el
// "en viaje" siga coincidiendo con los pedidos (regla del chequeo diario).
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js');
const ROOT=process.argv[2]||path.resolve(__dirname,'../../..');
const prods=mock('https://x.supabase.co/rest/v1/productos?select=*'); prods.forEach(p=>{p.en_viaje=0;p.activo=true;p.stock_actual=0;});
const P=id=>prods.find(p=>p.id===id);
P(1).en_viaje=13; P(2).en_viaje=4; P(3).en_viaje=4;
const T={
 pedidos_proveedor:[{id:1,nro_pedido:'PED-1',proveedor:'SUPREME',estado:'pendiente',total_usd:100,nro_guia:null,fecha_estimada:null,fecha_pedido:'2026-12-17',created_at:new Date(Date.now()-5*864e5).toISOString(),notas:''}],
 pedidos_proveedor_items:[
  {id:11,pedido_id:1,nombre_proveedor:'AFNAN 9PM REBEL',precio_usd:10,cantidad_pedida:12,cantidad_recibida:0,cantidad_fallada:0,producto_id:1,estado_item:'borrador_match',observacion:''},
  {id:12,pedido_id:1,nombre_proveedor:'MY DEVOTION',precio_usd:10,cantidad_pedida:4,cantidad_recibida:0,cantidad_fallada:0,producto_id:2,estado_item:'borrador_match',observacion:''},
  {id:13,pedido_id:1,nombre_proveedor:'STRONGER TOGETHER',precio_usd:10,cantidad_pedida:4,cantidad_recibida:0,cantidad_fallada:0,producto_id:3,estado_item:'borrador_match',observacion:''},
  {id:14,pedido_id:1,nombre_proveedor:'SIN MACHEAR',precio_usd:10,cantidad_pedida:2,cantidad_recibida:0,cantidad_fallada:0,producto_id:null,estado_item:'pendiente',observacion:''},
  {id:15,pedido_id:1,nombre_proveedor:'REBEL BIS',precio_usd:10,cantidad_pedida:1,cantidad_recibida:0,cantidad_fallada:0,producto_id:1,estado_item:'borrador_match',observacion:''}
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
(async()=>{ const b=await chromium.launch();
 for(const [nom,vp] of [['pc',{width:1440,height:1000}],['cel',{width:390,height:844}]]){
 const ctx=await b.newContext({viewport:vp}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':'application/octet-stream',body:fs.readFileSync(full)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=(o,st)=>r.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(o)});
   const t=u.pathname.split('/').pop();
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
 await p.evaluate(()=>_ingParcialAbrir(1)); await p.waitForTimeout(800);
 L('ventana: renglones', await p.evaluate(()=>document.querySelectorAll('#ipLista .ipRow').length+' · sin machear: '+(/SIN MACHEAR/.test(document.getElementById('ipCaja').innerText)?'avisado':'NO')));
 L('botón sin marcar', await p.evaluate(()=>document.getElementById('ipOk').disabled?'deshabilitado':'HABILITADO'));
 await p.evaluate(()=>{ var i=document.getElementById('ipQ11'); i.value='11'; i.dispatchEvent(new Event('input')); _ingParcialMas(12,1); _ingParcialMas(12,1); _ingParcialSet(13,4,1); var j=document.getElementById('ipQ15'); j.value='9'; j.dispatchEvent(new Event('input')); });
 L('tope (pidió 9 de 1)', await p.evaluate(()=>document.getElementById('ipQ15').value));
 await p.evaluate(()=>{ _ingParcialSet(15,0,1); var bs=document.getElementById('ipBus'); bs.value='devotion'; bs.oninput(); });
 L('buscador "devotion"', await p.evaluate(()=>[].filter.call(document.querySelectorAll('#ipLista .ipRow'),r=>r.style.display!=='none').length+' visible'));
 L('pie', await p.evaluate(()=>document.getElementById('ipTot').innerText));
 await p.screenshot({path:(process.env.FOTOS||'/tmp')+'/ip-ventana.png'}).catch(()=>{});
 await p.evaluate(()=>_ingParcialEnviar()); await p.waitForTimeout(1500);
 L('confirmación', await p.evaluate(()=>(window.__conf||'').split('\n')[0]));
 L('mandó', JSON.stringify(llamadas[0]&&llamadas[0].p_items));
 L('resultado', await p.evaluate(()=>(document.getElementById('ipCaja')||{}).innerText.replace(/\s+/g,' ').slice(0,200)));
 L('en viaje vs pedidos', dif());
 L('stock', [1,2,3].map(i=>'#'+i+' '+P(i).stock_actual+'/'+P(i).en_viaje).join(' · '));
 await p.evaluate(()=>document.getElementById('ipFin').click()); await p.waitForTimeout(300);
 L('aviso a clientes', await p.evaluate(()=>JSON.stringify((window.__aviso||[]).map(x=>x.id))));
 // "Ver items": el renglón partido se muestra junto (pedido total, recibido lo que entró, falta lo que sigue en viaje)
 await p.evaluate(()=>{ var el=document.getElementById('pp-items-1'); if(el) el.style.display='none'; verDetallePedido(1); }); await p.waitForTimeout(800);
 L('ver items: 9pm (12 pedidos, 11 entraron)', await p.evaluate(()=>{ var tr=[].filter.call(document.querySelectorAll('#pp-items-1 tr'),t=>/AFNAN 9PM REBEL/.test(t.innerText))[0]; return tr?[].map.call(tr.cells,c=>c.innerText.replace(/\s+/g,' ').trim()).slice(3,7).concat([tr.cells[9].innerText]).join(' | '):'?'; }));
 L('ver items: renglones', await p.evaluate(()=>document.querySelectorAll('#pp-items-1 tbody tr').length));
 // reintento con el mismo token (señal cortada)
 const r2=ingreso(Object.assign({},llamadas[0])); L('reintento mismo token', r2.repetida?'repetida, no suma':'SUMÓ DE NUEVO');
 // control después: no tiene que mostrar lo ya ingresado y el primer control sigue en "llegó todo"
 await p.evaluate(()=>abrirControlPedido(1)); await p.waitForTimeout(1500);
 L('control: renglones', await p.evaluate(()=>_controlItems.map(i=>i.id+':'+_controlDecisions[i.id].cantRecibida+'/'+i.cantidad_pedida).join(' ')));
 L('control: cartel', await p.evaluate(()=>/ya ingresado/.test(document.getElementById('ctrlPedidoInfo').innerText)?'avisa lo ya ingresado':'NO'));
 await p.evaluate(()=>{ try{cerrarModal('moControlPedido');}catch(e){} });
 // ingreso del resto → el pedido se cierra solo
 await p.evaluate(()=>_ingParcialAbrir(1)); await p.waitForTimeout(800);
 await p.evaluate(()=>{ [11,12,15].forEach(id=>{ var it=document.getElementById('ipQ'+id); if(it){ var b=it.parentNode.querySelectorAll('button'); b[b.length-1].click(); } }); _ingParcialEnviar(); }); await p.waitForTimeout(1500);
 L('ingreso del resto', await p.evaluate(()=>(document.getElementById('ipCaja')||{}).innerText.replace(/\s+/g,' ').slice(0,140)));
 L('  pedido', T.pedidos_proveedor[0].estado+' · en viaje '+dif());
 } else {
 T.pedidos_proveedor[0].estado='pendiente'; T.pedidos_proveedor_items=T.pedidos_proveedor_items.filter(i=>i.id<=15); T.pedidos_proveedor_items.forEach(i=>{ if(i.producto_id){ i.estado_item='borrador_match'; i.cantidad_recibida=0; } });
 await p.evaluate(()=>_ingParcialAbrir(1)); await p.waitForTimeout(800); await p.evaluate(()=>_ingParcialSet(11,3,1));
 await p.screenshot({path:(process.env.FOTOS||'/tmp')+'/ip-cel.png'}).catch(()=>{});
 L('celular: ancho sin desbordar', await p.evaluate(()=>{ var c=document.getElementById('ipCaja').getBoundingClientRect(); return Math.round(c.left)+'..'+Math.round(c.right)+' de '+innerWidth+' · scroll horizontal '+(document.documentElement.scrollWidth>innerWidth?'SÍ':'no'); }));
 }
 L('errores de la página', errs.length?errs.join(' | '):'0');
 await ctx.close(); }
 await b.close(); })();
