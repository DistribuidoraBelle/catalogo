// Banco del cartel de CANCELAR PEDIDO del panel del vendedor (2026-12-21). node cancelar-vend.js <carpeta del sitio>
// Abre el cartel con distintos pedidos (base de mentira), elige opciones como lo haría el vendedor y muestra el lote que
// viaja a cobro_atomico. Casos: 1) reservado, un producto NO vuelve al stock · 2) cobrado, la plata queda A FAVOR ·
// 3) cobrado, se le devuelve · 4) con plan de cuotas activo · 5) entregado (arranca todo destildado) · 6) sin motivo no deja.
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js');
const ROOT=process.argv[2];
const prods=mock('https://x.supabase.co/rest/v1/productos?select=*'); prods.forEach(p=>{p.activo=true;p.stock_actual=20;p.reserva=5;});
const items=[{id:1,producto_id:1,nombre:'UNO',qty:1,precio:125900,total:125900},{id:2,producto_id:2,nombre:'DOS',qty:2,precio:100000,total:200000}];
const ped=(id,extra)=>Object.assign({id,nro_orden:'ORD-'+id,cliente_id:5,vendedor_id:2,estado:'reservado',estado_envio:'pendiente',total:325900,cobrado_parcial:0,cobrado_total:0,
  items_cobrados:'[]',items:JSON.stringify(items),es_cc:false,confirmado_cobro:false,created_at:'2026-12-20T15:00:00Z'},extra||{});
const T={ pedidos_catalogo:[ ped(1), ped(2,{estado:'cobrado',confirmado_cobro:true,cobrado_total:325900}), ped(3,{estado:'cobrado',confirmado_cobro:true,cobrado_total:325900}),
    ped(4,{cobrado_total:51920}), ped(5,{estado_envio:'entregado'}), ped(6) ],
  clientes:[{id:5,nombre:'Juan',apellido:'Pérez',saldo_cc:0}],
  ventas:[ {nro_orden:'ORD-2',total:125900,estado:'confirmada',periodo:'P',forma_cobro:'transferencia'},{nro_orden:'ORD-2',total:200000,estado:'confirmada',periodo:'P',forma_cobro:'transferencia'},
           {nro_orden:'ORD-3',total:325900,estado:'confirmada',periodo:'P',forma_cobro:'efectivo'},{nro_orden:'ORD-4',total:51920,estado:'confirmada',periodo:'P',forma_cobro:'efectivo'} ],
  financiaciones:[{id:9,pedido_id:4,estado:'activa',entregado:false,total_plan:103840}],
  financiacion_cuotas:[{financiacion_id:9,nro:1,monto:51920,pagada:true,pagada_monto:51920},{financiacion_id:9,nro:2,monto:51920,pagada:false}],
  cc_pagos:[], cc_pagos_aplicaciones:[], cc_cuotas:[], productos:prods };
function pasa(row,col,op){ const m=op.match(/^(not\.)?(eq|neq|gte|gt|lte|lt|in|is|like)\.(.*)$/); if(!m) return true; let [,neg,o,v]=m; const x=row[col]; let r=true;
 v=decodeURIComponent(v);
 if(o==='eq') r=String(x)===String(v); else if(o==='neq') r=String(x)!==String(v); else if(o==='in'){ r=v.replace(/^\(|\)$/g,'').split(',').includes(String(x)); }
 else if(o==='is') r=(v==='null'?x==null:v==='true'?x===true:x===false);
 return neg?!r:r; }
function filtra(t,u){ let rows=T[t].slice(); for(const [k,v] of u.searchParams.entries()){ if(['select','order','limit','offset','or','and'].includes(k)) continue; rows=rows.filter(r=>pasa(r,k,v)); } return rows; }
const lotes=[];
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1300,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(full),contentType:/\.html$/.test(f)?'text/html':/\.js$/.test(f)?'application/javascript':/\.css$/.test(f)?'text/css':'application/octet-stream'}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=(o,st)=>r.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(o)});
   const t=u.pathname.split('/').pop();
   if(/\/rpc\/cobro_atomico/.test(u.pathname)){ const d=JSON.parse(req.postData()||'{}'); lotes.push(d.p_lote); return J({ok:true}); }
   if(/\/rpc\//.test(u.pathname)) return J([]);
   if(T[t]&&me==='GET') return J(filtra(t,u));
   if(me!=='GET') return J([]);
   J(mock(u.href)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/ventas.html',{waitUntil:'load'}); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} try{VENDEDOR_ID=2;VENDEDOR_NOMBRE='Facu';periodoActual='P';}catch(e){} window.__t=[]; var t0=window.toast; window.toast=function(m){ window.__t.push(String(m).slice(0,160)); }; });
 const L=(k,v)=>console.log(k.padEnd(44),v);
 // abre el cartel, aplica las elecciones y confirma
 const caso=async(id,o)=>{ const n0=lotes.length;
   await p.evaluate((id)=>{ cancelarPedidoWeb(id,null); }, id); await p.waitForSelector('#_moCancPed',{timeout:5000});
   const info=await p.evaluate((o)=>{
     var M=document.getElementById('_moCancPed');
     var r={ checks:[].map.call(M.querySelectorAll('._cancVuelve'),function(c){return c.checked?1:0;}).join(''), btnAntes:document.getElementById('_cancBtn').disabled };
     if(o.plata){ var rd=M.querySelector('input[name=_cancPlata][value='+o.plata+']'); rd.checked=true; rd.dispatchEvent(new Event('change')); }
     (o.noVuelve||[]).forEach(function(i){ var c=M.querySelector('._cancVuelve[data-i="'+i+'"]'); c.checked=false; c.dispatchEvent(new Event('change')); });
     if(o.motivo){ var bt=[].find.call(M.querySelectorAll('._cancMot'),function(x){return x.getAttribute('data-m')===o.motivo;}); _cancMotivo(bt); }
     r.btnDespues=document.getElementById('_cancBtn').disabled;
     r.resumen=document.getElementById('_cancRes').innerText.replace(/\s+/g,' ').slice(0,330);
     r.texto=M.innerText.replace(/\s+/g,' ');
     return r; }, o);
   if(!info.btnDespues){ await p.click('#_cancBtn'); await p.waitForTimeout(1500); }
   const l=lotes.length>n0?lotes[lotes.length-1]:null;
   const abierto=await p.evaluate(()=>!!document.getElementById('_moCancPed'));
   if(abierto) await p.evaluate(()=>{ document.getElementById('_moCancPed').remove(); });
   return { info, l, abierto };
 };
 const resumenLote=(l)=>!l?'SIN LOTE':('borrar_cobros='+l.deshacer.borrar_cobros+' estado='+l.pedidos.map(q=>q.patch.estado).join('/')+' ajustes='+JSON.stringify(l.ajustes.map(a=>{ const x=Object.assign({},a); delete x.motivo; return x; }))
   +' movs='+l.movs.map(m=>m.tipo).join(',')+' pago='+(l.pago?(l.pago.monto+'/a favor '+l.pago.saldo_a_favor+'/'+l.pago.forma_pago):'-')+' saldos='+JSON.stringify(l.saldos)+' fin='+JSON.stringify(l.financiaciones)+' log="'+(l.logs[0]||{}).nota+'"');
 let r;
 r=await caso(1,{noVuelve:[1],motivo:'El cliente se arrepintió'}); L('1) reservado, DOS no vuelve: tildados al abrir', r.info.checks+' · botón bloqueado al abrir '+r.info.btnAntes); L('   resumen', r.info.resumen); L('   lote', resumenLote(r.l)); L('   cartel cerrado', !r.abierto);
 r=await caso(2,{plata:'favor',motivo:'Se rehace en otro pedido'}); L('2) cobrado → a favor', resumenLote(r.l));
 L('   muestra "Ya cobrado $325.900"', /Ya cobrado \$325\.900/.test(r.info.texto));
 r=await caso(3,{plata:'devolver',motivo:'No pagó / no contesta'}); L('3) cobrado → se devuelve', resumenLote(r.l));
 r=await caso(4,{plata:'devolver',motivo:'Otro'}); L('4) plan de cuotas', resumenLote(r.l)); L('   texto del plan', (r.info.texto.match(/Tiene un plan[^.]*\./)||['-'])[0]);
 r=await caso(5,{motivo:'Otro'}); L('5) entregado: tildados al abrir', r.info.checks); L('   lote', resumenLote(r.l));
 r=await caso(6,{}); L('6) sin motivo: botón bloqueado', r.info.btnDespues+' · lote '+(r.l?'SÍ (mal)':'no'));
 L('errores de página', errs.length+' '+JSON.stringify([...new Set(errs)].slice(0,4)));
 await b.close(); })();
