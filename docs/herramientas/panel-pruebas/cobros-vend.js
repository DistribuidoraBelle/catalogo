// Banco del cobro de cuenta corriente del panel del vendedor (_ccCobroLote). node cobros-vend.js <carpeta del sitio>
// Casos: A) plata a cuenta + cobro por productos parcial → se niega · B) plata a cuenta + todos los productos → cobra solo lo que falta
//        C) se corta la señal y se reintenta → MISMO identificador · D) el servidor rechaza → el reintento lleva identificador nuevo
//        E) el pedido vino de Marcela (transferida_por_id = 3) → no se pisa · F) buscador de clientes (teléfono, nombre y apellido)
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js');
const ROOT=process.argv[2];
const prods=mock('https://x.supabase.co/rest/v1/productos?select=*'); prods.forEach(p=>{p.activo=true;p.stock_actual=20;p.reserva=5;});
const items=[{id:1,producto_id:1,nombre:'UNO',qty:1,precio:125900,total:125900},{id:2,producto_id:2,nombre:'DOS',qty:2,precio:100000,total:200000}];
const ped=(id,extra)=>Object.assign({id,nro_orden:'ORD-'+id,cliente_id:5,vendedor_id:2,estado:'reservado',total:325900,cobrado_parcial:0,cobrado_total:0,items_cobrados:'[]',items:JSON.stringify(items),es_cc:false,confirmado_cobro:false,forma_pago:'efectivo',transferida_por_id:null,con_reserva:true},extra||{});
const T={ pedidos_catalogo:[ ped(1,{cobrado_parcial:140000,cobrado_total:140000,estado:'cobrado_parcial'}), ped(2), ped(3,{vendedor_id:1,transferida_por_id:3}) ],
  cc_cuotas:[], cc_pagos:[], cc_pagos_aplicaciones:[], financiaciones:[], ventas:[], productos:prods };
function pasa(row,col,op){ const m=op.match(/^(not\.)?(eq|neq|gte|gt|lte|lt|in|is|like)\.(.*)$/); if(!m) return true; let [,neg,o,v]=m; const x=row[col]; let r=true;
 if(o==='eq') r=String(x)===String(v); else if(o==='neq') r=String(x)!==String(v); else if(o==='in'){ r=v.replace(/^\(|\)$/g,'').split(',').includes(String(x)); }
 else if(o==='is') r=(v==='null'?x==null:v==='true'?x===true:x===false);
 return neg?!r:r; }
function filtra(t,u){ let rows=T[t].slice(); for(const [k,v] of u.searchParams.entries()){ if(['select','order','limit','offset','or','and'].includes(k)) continue; rows=rows.filter(r=>pasa(r,k,v)); } return rows; }
const lotes=[], busq=[]; let modo='ok';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(full),contentType:/\.html$/.test(f)?'text/html':/\.js$/.test(f)?'application/javascript':/\.css$/.test(f)?'text/css':'application/octet-stream'}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=(o,st)=>r.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(o)});
   const t=u.pathname.split('/').pop();
   if(/\/rpc\/cobro_atomico/.test(u.pathname)){ const d=JSON.parse(req.postData()||'{}'); lotes.push({token:d.p_token,lote:d.p_lote,modo});
     if(modo==='corte') return r.abort('internetdisconnected'); if(modo==='rechazo') return J({ok:false,error:'PEDIDO_CAMBIO'}); return J({ok:true}); }
   if(/\/rpc\//.test(u.pathname)) return J([]);
   if(t==='clientes'&&me==='GET'&&(u.searchParams.get('or')||u.searchParams.get('and')||/^eq\./.test(u.searchParams.get('id')||''))){ busq.push(decodeURIComponent(u.search).slice(0,260)); return J([]); }
   if(T[t]&&me==='GET'){ if(process.env.VER&&t==='ventas') console.log('GET ventas',decodeURIComponent(u.search).slice(0,200),'→',filtra(t,u).length); return J(filtra(t,u)); }
   if(me!=='GET') return J([]);
   J(mock(u.href)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/ventas.html',{waitUntil:'load'}); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} try{VENDEDOR_ID=2;VENDEDOR_NOMBRE='Facu';}catch(e){} });
 const L=(k,v)=>console.log(k.padEnd(46),v);
 const cobrar=(o)=>p.evaluate((o)=>{ o.nota=function(){ return 'prueba'; }; o.sufijoLog=''; return _ccCobroLote(o).then(function(R){ return 'OK monto='+R.monto+' saldado='+R.esSaldado+' ajustado='+R.ajustado; }, function(e){ return 'ERROR: '+(e&&e.message||e)+(e&&e._sinRespuesta?' [sin respuesta]':''); }); }, o);
 const ult=()=>{ const l=lotes[lotes.length-1]; if(!l) return '-'; const x=l.lote||{}; if(process.env.VER) console.log(JSON.stringify(x).slice(0,1500)); return 'pago='+(x.pago&&x.pago.monto)+' aplic='+JSON.stringify((x.aplicaciones||[]).map(a=>a.monto_aplicado))+' ventas='+(x.ventas||[]).length+' pedido='+JSON.stringify((x.pedidos||[]).map(q=>[q.patch.estado,q.patch.cobrado_total,q.patch.transferida_por_id])); };
 // A
 let n=lotes.length; L('A) a cuenta 140.000, tilda 1 de 2', (await cobrar({pedidoId:1,clienteId:5,monto:125900,forma:'efectivo',idxs:[0],totalPed:325900,cobradoHasta:0})).slice(0,150)); L('   lotes enviados', lotes.length-n);
 // B
 n=lotes.length; L('B) a cuenta 140.000, tilda todo (325.900)', await cobrar({pedidoId:1,clienteId:5,monto:325900,forma:'efectivo',idxs:[0,1],totalPed:325900,cobradoHasta:0})); L('   lote', ult());
 // C
 modo='corte'; L('C) pedido 2, por monto 100.000, SIN SEÑAL', (await cobrar({pedidoId:2,clienteId:5,monto:100000,forma:'efectivo',idxs:null,totalPed:325900,cobradoHasta:0})).slice(0,120)); const tk1=lotes[lotes.length-1].token;
 modo='ok'; L('   reintento', await cobrar({pedidoId:2,clienteId:5,monto:100000,forma:'efectivo',idxs:null,totalPed:325900,cobradoHasta:0})); L('   mismo identificador', tk1===lotes[lotes.length-1].token);
 L('   otro cobro después → identificador nuevo', (await cobrar({pedidoId:2,clienteId:5,monto:100000,forma:'efectivo',idxs:null,totalPed:325900,cobradoHasta:0}), tk1!==lotes[lotes.length-1].token));
 // D
 modo='rechazo'; L('D) el servidor rechaza', (await cobrar({pedidoId:2,clienteId:5,monto:50000,forma:'efectivo',idxs:null,totalPed:325900,cobradoHasta:0})).slice(0,120)); const tk2=lotes[lotes.length-1].token;
 modo='ok'; await cobrar({pedidoId:2,clienteId:5,monto:50000,forma:'efectivo',idxs:null,totalPed:325900,cobradoHasta:0}); L('   reintento con identificador nuevo', tk2!==lotes[lotes.length-1].token);
 // E
 L('E) pedido de Marcela cobrado por Facu', await cobrar({pedidoId:3,clienteId:5,monto:325900,forma:'efectivo',idxs:null,totalPed:325900,cobradoHasta:0})); L('   lote (no pisa transferida_por_id)', ult());
 // F
 await p.evaluate(()=>{ var d=document.createElement('div'); d.innerHTML="<input id='_busqCli'><div id='_busqCliResultados'></div>"; document.body.appendChild(d); });
 for(const q of ['3515551234','#12','12','juan perez','o\'brien (x)']){ busq.length=0; await p.evaluate((q)=>{ document.getElementById('_busqCli').value=q; _buscarClienteDrawer(); }, q); await p.waitForTimeout(500); L('F) busca "'+q+'"', (busq[0]||'(sin consulta)').replace(/^\?select=[^&]*&/,'').slice(0,200)); }
 // G) Gestionar → "Cobrar seleccionados"
 const gest=async (rec,its,tildados,fin)=>{ const n0=lotes.length; const r=await p.evaluate(([rec,its,tildados,fin])=>{ window.__t=[]; window.toast=function(m){ window.__t.push(String(m).slice(0,150)); }; window.toastInfo=function(o){ window.__t.push('INFO '+JSON.stringify(o).slice(0,150)); };
     window.bellConfirm=function(m,ok){ ok&&ok(); }; window.bellConfirmP=function(){ return Promise.resolve(true); };
     window._mgTipo='web'; window._mgId=rec.id; window._mgRec=rec; window._mgItems=its; window._mgCobradoYa=0; window._mgTotalPed=rec.total; window._finPorPedido=fin?{[rec.id]:{id:9,estado:'activa',cuotas:[]}}:{};
     var old=document.getElementById('__g'); if(old) old.remove(); var d=document.createElement('div'); d.id='__g';
     d.innerHTML="<select id='_mgForma'><option value='efectivo' selected>e</option></select>"+its.map(function(it,i){ return "<input type='checkbox' class='_mgCb' data-idx='"+i+"' data-qty='"+it.qty+"' data-cajacant='1' data-precio='"+it.precio+"' data-total='"+it.total+"' data-nombre='"+it.nombre+"'"+(tildados.indexOf(i)>=0?" checked":"")+">"; }).join('');
     document.body.appendChild(d); try{ _mgConfirmarCobro(); }catch(e){ return 'EXC '+e.message; } return 'ok'; }, [rec,its,tildados,fin]);
   await p.waitForTimeout(1500); const l=lotes.length>n0?lotes[lotes.length-1].lote:null;
   return r+' · '+(l?('ventas='+l.ventas.length+' ajustes='+l.ajustes.length+' estado='+l.pedidos.map(q=>q.patch.estado||'-').join('/')+' cobrados='+l.pedidos.map(q=>q.patch.items_cobrados||'').join('')+' cobrado='+l.pedidos[0].patch.cobrado_total):'SIN LOTE · '+(await p.evaluate(()=>(window.__t||[]).slice(-1)[0]||''))); };
 const R3=[{producto_id:1,nombre:'A',qty:1,precio:100000,total:100000,segmento:'pi'},{producto_id:2,nombre:'B',qty:1,precio:50000,total:50000,segmento:'pi'},{producto_id:3,nombre:'REGALO',qty:1,precio:0,total:0,segmento:'bonificado',isBonificado:true}];
 const R2=[{producto_id:1,nombre:'A',qty:1,precio:100000,total:100000,segmento:'pi'},{producto_id:2,nombre:'BOLSA',qty:1,precio:500,total:500,segmento:'pi'}];
 const pg=(id,its,tot)=>{ const o=ped(id,{total:tot,items:JSON.stringify(its)}); T.pedidos_catalogo.push(o); return o; };
 L('G1) tilda A y B, queda el regalo de $0', await gest(pg(11,R3,150000),R3,[0,1],false));
 L('G2) tilda solo A (de A, B, regalo)', await gest(pg(12,R3,150000),R3,[0],false));
 L('G3) tilda A, queda la bolsa de $500 (99,5 %)', await gest(pg(13,R2,100500),R2,[0],false));
 L('G4) pedido con plan de cuotas activo', (await gest(pg(14,R2,100500),R2,[0,1],true)).slice(0,170));
 // H) editar un pedido con el mismo producto en dos renglones (orden unificada)
 T.pedidos_catalogo.push(ped(21,{nro_orden:'UNI-21',total:300000,notas:'Cliente: X | Entrega: 2026-12-24',cliente_id:null,items:JSON.stringify([{producto_id:1,nombre:'A',qty:2,precio:100000,total:200000,segmento:'pi'},{producto_id:1,nombre:'A',qty:1,precio:100000,total:100000,segmento:'pi',de_orden:'ORD-9'},{producto_id:2,nombre:'B',qty:1,precio:0,total:0,segmento:'bonificado',isBonificado:true},{producto_id:2,nombre:'B',qty:3,precio:1,total:3,segmento:'pi'}])}));
 await p.evaluate(()=>{ try{ editarPedido(21); }catch(e){} }); await p.waitForTimeout(1500);
 L('H) editar UNI: carrito', await p.evaluate(()=>Object.keys(cart).map(function(k){ return k+'×'+cart[k].qty+(cart[k].isBonificado?'(regalo)':''); }).join('  ')));
 // I) Entrega + cobro en ruta (_ecEjecutar)
 let finAct=false; await ctx.route('**/rest/v1/financiaciones*',r=>{ const u=new URL(r.request().url()); if(/pedido_id=eq\./.test(u.search)) return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(finAct?[{id:9,estado:'activa'}]:[])}); return r.fallback(); });
 const ruta=async (rec,modo)=>{ const n0=lotes.length; await p.evaluate(([rec,modo])=>{ window.__t=[]; window.toast=function(m){ window.__t.push(String(m).slice(0,170)); }; window._ecPedidoActual=rec; window._ecFormaSel='efectivo'; window._ecModoCobro=modo; window._ecMontoACuenta=50000; try{ _ecEjecutar(); }catch(e){ window.__t.push('EXC '+e.message); } }, [rec,modo]);
   await p.waitForTimeout(1800); const l=lotes.length>n0?lotes[lotes.length-1].lote:null;
   return l?('pago='+(l.pago?l.pago.monto:'-')+' aplic='+JSON.stringify(l.aplicaciones.map(a=>a.monto_aplicado))+' ventas='+l.ventas.length+' estado='+l.pedidos.map(q=>q.patch.estado||'-').join('/')+' comis='+((lotes[lotes.length-1].lote._comis)||'').length):('SIN LOTE · '+(await p.evaluate(()=>(window.__t||[]).slice(-1)[0]||''))); };
 const R2b=[{producto_id:1,nombre:'A',qty:1,precio:100000,total:100000,segmento:'pi'},{producto_id:2,nombre:'B',qty:1,precio:50000,total:50000,segmento:'pi'}];
 const pr=(id,extra)=>{ const o=ped(id,Object.assign({total:150000,items:JSON.stringify(R2b)},extra||{})); T.pedidos_catalogo.push(o); return o; };
 L('I1) común, sin nada a cuenta', await ruta(pr(31),'pedido'));
 L('I2) común, con 40.000 a cuenta', await ruta(pr(32,{cobrado_parcial:40000,cobrado_total:40000,estado:'cobrado_parcial'}),'pedido'));
 L('I3) común ya COBRADO (cobrado guardado 0)', (await ruta(pr(33,{estado:'cobrado',confirmado_cobro:true}),'pedido')).slice(0,150));
 finAct=true; L('I4) con plan de cuotas activo', (await ruta(pr(34),'pedido')).slice(0,190)); finAct=false;
 L('I5) cuenta corriente sin cuotas, "a cuenta"', (await ruta(pr(35,{es_cc:true}),'a_cuenta')).slice(0,220));
 // J) Pago repartido entre pedidos (_vcFIFOConfirmarPago): el pedido cambió desde que se abrió la ventana
 const fifo=async (pid,aplica)=>{ const n0=lotes.length; await p.evaluate(([pid,aplica])=>{ window.__t=[]; window.toast=function(m){ window.__t.push(String(m).slice(0,190)); }; window.toastInfo=function(o){ window.__t.push('INFO '+JSON.stringify(o).slice(0,120)); };
     var old=document.getElementById('__f'); if(old) old.remove(); var d=document.createElement('div'); d.id='__f'; d.innerHTML="<input id='_vcFIFOMonto' value='"+aplica+"'><select id='_vcFIFOForma'><option value='efectivo' selected>e</option></select><input id='_vcFIFOFecha' value=''><input id='_vcFIFONota' value=''><button id='_vcFIFOBtnConfirmar'></button>"; document.body.appendChild(d);
     window._vcFIFOAplicaciones=[{pedido:{id:pid,nro_orden:'ORD-'+pid},aplica:aplica,cubre:false}]; window._vcFIFOSaldoFavor=0; window._vcFIFOClienteData={id:5,nombre:'X'}; window._finPorPedido={};
     try{ _vcFIFOConfirmarPago(5); }catch(e){ window.__t.push('EXC '+e.message); } }, [pid,aplica]);
   await p.waitForTimeout(1600); const l=lotes.length>n0?lotes[lotes.length-1].lote:null;
   return l?('pago='+l.pago.monto+' aplic='+JSON.stringify(l.aplicaciones.map(a=>a.monto_aplicado))+' estado='+l.pedidos.map(q=>q.patch.estado||'-').join('/')):('SIN LOTE · '+(await p.evaluate(()=>(window.__t||[]).slice(-1)[0]||''))); };
 T.pedidos_catalogo.push(ped(41,{cobrado_total:300000,cobrado_parcial:300000,estado:'cobrado_parcial'}), ped(42), ped(43,{estado:'cobrado',confirmado_cobro:true,cobrado_total:325900}));
 L('J1) aplica 100.000 pero ya solo debe 25.900', (await fifo(41,100000)).slice(0,200));
 L('J2) pedido ya cobrado por otro', (await fifo(43,100000)).slice(0,200));
 L('J3) el pedido ya no existe (unificado)', (await fifo(999,100000)).slice(0,200));
 L('J4) normal', await fifo(42,100000));
 L('errores de página', errs.length+' '+JSON.stringify([...new Set(errs)].slice(0,4)));
 await b.close(); })();
