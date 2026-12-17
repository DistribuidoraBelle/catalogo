// Banco de Pedidos en viaje (panel del vendedor). node viaje-vend.js <carpeta del sitio>  (FALLA=1: un renglón no se guarda y después se reintenta)
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js');
const ROOT=process.argv[2]; const FALLA=process.env.FALLA==='1';
const prods=mock('https://x.supabase.co/rest/v1/productos?select=*'); prods.forEach(p=>{p.en_viaje=0;p.activo=true;});
const P=id=>prods.find(p=>p.id===id);
P(1).en_viaje=5; P(2).en_viaje=3; P(3).en_viaje=5; P(4).en_viaje=2;
const hoy=new Date(Date.now()-3*36e5).toISOString().slice(0,10);
const manana=new Date(Date.now()-3*36e5+864e5).toISOString().slice(0,10);
const T={
 pedidos_proveedor:[{id:1,nro_pedido:'PP-1',proveedor:'ATACADO',estado:'pendiente',total_usd:100,nro_guia:'["111","222"]',fecha_estimada:manana,fecha_pedido:hoy,created_at:new Date(Date.now()-3*864e5).toISOString(),notas:''}],
 pedidos_proveedor_items:[
  {id:11,pedido_id:1,nombre_proveedor:'ZZA UNO',precio_usd:10,cantidad_pedida:4,cantidad_recibida:0,cantidad_fallada:0,producto_id:1,estado_item:'borrador_match',observacion:''},
  {id:12,pedido_id:1,nombre_proveedor:'ZZB DOS',precio_usd:10,cantidad_pedida:3,cantidad_recibida:0,cantidad_fallada:0,producto_id:2,estado_item:'borrador_match',observacion:''},
  {id:13,pedido_id:1,nombre_proveedor:'ZZC TRES',precio_usd:10,cantidad_pedida:5,cantidad_recibida:0,cantidad_fallada:0,producto_id:3,estado_item:'borrador_match',observacion:''},
  {id:14,pedido_id:1,nombre_proveedor:'ZZD CUATRO',precio_usd:10,cantidad_pedida:2,cantidad_recibida:0,cantidad_fallada:0,producto_id:4,estado_item:'macheado',observacion:''},
  {id:15,pedido_id:1,nombre_proveedor:'ZZE CANCELADO',precio_usd:10,cantidad_pedida:6,cantidad_recibida:0,cantidad_fallada:0,producto_id:5,estado_item:'cancelado',observacion:''},
  {id:16,pedido_id:1,nombre_proveedor:'QQQQ WWWW',precio_usd:10,cantidad_pedida:1,cantidad_recibida:0,cantidad_fallada:0,producto_id:null,es_nuevo:true,estado_item:'pendiente',observacion:''},
  {id:17,pedido_id:1,nombre_proveedor:'ZZA UNO BIS',precio_usd:10,cantidad_pedida:1,cantidad_recibida:0,cantidad_fallada:0,producto_id:1,estado_item:'borrador_match',observacion:''}
 ], productos:prods };
function pasa(row,col,op){ const m=op.match(/^(not\.)?(eq|neq|gte|gt|lte|lt|in|is|like)\.(.*)$/); if(!m) return true; let [,neg,o,v]=m; const x=row[col]; let r=true;
 if(o==='eq') r=String(x)===String(v); else if(o==='neq') r=String(x)!==String(v); else if(o==='in'){ r=v.replace(/^\(|\)$/g,'').split(',').includes(String(x)); }
 else if(o==='is') r=(v==='null'?x==null:v==='true'?x===true:x===false); else if(o==='gte') r=String(x)>=v; else if(o==='gt') r=x>+v;
 return neg?!r:r; }
function filtra(t,u){ let rows=T[t].slice(); for(const [k,v] of u.searchParams.entries()){ if(['select','order','limit','offset'].includes(k)) continue; rows=rows.filter(r=>pasa(r,k,v)); } return rows; }
function esperado(){ const e={}; T.pedidos_proveedor_items.forEach(i=>{ const p=T.pedidos_proveedor.find(x=>x.id===i.pedido_id); if(!p||!i.producto_id) return; const falta=Math.max(0,i.cantidad_pedida-(i.cantidad_recibida||0)); let q;
  if(p.estado==='recibido') q=i.estado_item==='parcial'?falta:0; else q=['en_stock','cancelado','recibido'].includes(i.estado_item)?0:i.estado_item==='parcial'?falta:i.cantidad_pedida; e[i.producto_id]=(e[i.producto_id]||0)+q; }); return e; }
function dif(){ const e=esperado(); const out=[]; prods.forEach(p=>{ if((p.en_viaje||0)!==(e[p.id]||0)) out.push('#'+p.id+' figura '+p.en_viaje+' debería '+(e[p.id]||0)); }); return out.length?out.join('; '):'OK'; }
const escr=[];
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':'application/octet-stream',body:fs.readFileSync(full)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=(o,st)=>r.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(o)});
   const t=u.pathname.split('/').pop();
   if(/\/rpc\/ajustar_stock/.test(u.pathname)){ const d=JSON.parse(req.postData()||'{}'); const pr=P(+d.p_pid); if(!pr) return J({ok:false,error:'no existe'}); pr.en_viaje=Math.max(0,(pr.en_viaje||0)+(d.p_en_viaje||0)); pr.stock_actual=(pr.stock_actual||0)+(d.p_stock||0); escr.push('ajustar_stock #'+d.p_pid+' en_viaje '+d.p_en_viaje+' · '+d.p_motivo); return J({ok:true,en_viaje:pr.en_viaje,stock_actual:pr.stock_actual,reserva:pr.reserva||0}); }
   if(/\/rpc\//.test(u.pathname)) return J([]);
   if(T[t]){ if(me==='GET') return J(filtra(t,u));
     if(me==='PATCH'){ const d=JSON.parse(req.postData()||'{}'); const rows=filtra(t,u);
       if(FALLA&&!global.__sinFalla&&t==='pedidos_proveedor_items'&&rows.some(x=>x.id===12)){ escr.push('PATCH item 12 → FALLA'); return J({message:'falla provocada'},500); }
       rows.forEach(x=>Object.assign(x,d)); if(t!=='productos'||d.en_viaje!==undefined) escr.push('PATCH '+t+' '+rows.map(x=>x.id).join(',')+' '+JSON.stringify(d).slice(0,110)); return J(rows); }
     if(me==='DELETE'){ const rows=filtra(t,u); T[t]=T[t].filter(x=>!rows.includes(x)); escr.push('DELETE '+t+' '+rows.map(x=>x.id).join(',')); return J(rows); }
     if(me==='POST'){ return J([]); } }
   if(me!=='GET') return J([]);
   J(mock(u.href)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/ventas.html',{waitUntil:'load'});
 await p.waitForTimeout(2500);
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} try{VENDEDOR_ID=2;}catch(e){} window.bellConfirm=function(m,ok){ ok&&ok(); }; var d=document.createElement('div'); d.innerHTML="<div id='pedidosProveedorDavidList'></div><div id='ppStatsDavid'></div>"; if(!document.getElementById('pedidosProveedorDavidList')) document.body.appendChild(d); window.__t=[]; var _to=window.toast; window.toast=function(m,c){ window.__t.push(String(m).slice(0,90)); try{_to&&_to(m,c);}catch(e){} }; });
 const L=(k,v)=>console.log(k.padEnd(34),v);
 await p.evaluate(()=>loadPedidosProveedorDavid()); await p.waitForTimeout(1500);
 L('lista vendedor (llega '+manana+')', await p.evaluate(()=>document.getElementById('pedidosProveedorDavidList').innerText.replace(/\s+/g,' ').slice(0,150)));
 await p.evaluate(()=>abrirControlDavid(1)); await p.waitForTimeout(1800);
 L('control: renglones', await p.evaluate(()=>_dCtrlItems.map(i=>i.id+':'+_dCtrlDecisions[i.id].catalogoAccion+'/'+_dCtrlDecisions[i.id].cantRecibida).join(' ')));
 // llegó todo salvo el 13; 11 → producto 7 · 12 → nuevo · 14 → agregar después
 await p.evaluate(()=>{ _dCtrlItems.forEach(function(i){ if(i.id!==13){ var e=document.getElementById('drec-'+i.id); if(e){ e.value=i.cantidad_pedida; dCtrlSetFisico(i.id); } } }); dCtrlSetMatch(11,7); dCtrlSetAccion(12,'nuevo'); dCtrlSetAccion(14,'pendiente_catalogo'); });
 escr.length=0; await p.evaluate(()=>confirmarControlDavid()); await p.waitForTimeout(4000);
 L('control guardado → pedido', T.pedidos_proveedor[0].estado+' · renglones '+T.pedidos_proveedor_items.map(i=>i.id+':'+i.estado_item+'/'+(i.producto_id||'-')+'/'+i.cantidad_recibida).join(' '));
 L('  en viaje vs pedidos', dif()); L('  avisos', await p.evaluate(()=>JSON.stringify(window.__t.slice(-2))));
 L('  escrituras', escr.map(x=>x.split(' ').slice(0,3).join(' ')).join(' | ').slice(0,420));
 if(FALLA){ global.__sinFalla=true; escr.length=0; await p.evaluate(()=>confirmarControlDavid()); await p.waitForTimeout(4000);
   L('REINTENTO → pedido', T.pedidos_proveedor[0].estado+' · '+T.pedidos_proveedor_items.map(i=>i.id+':'+i.estado_item+'/'+(i.producto_id||'-')+'/'+i.cantidad_recibida).join(' '));
   L('  en viaje vs pedidos', dif()); L('  escrituras', escr.map(x=>x.split(' ').slice(0,3).join(' ')).join(' | ').slice(0,300)); }
 L('errores de página', errs.length+' '+JSON.stringify([...new Set(errs)].slice(0,4)));
 await b.close(); })();
