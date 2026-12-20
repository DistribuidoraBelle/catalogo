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
 L('errores de página', errs.length+' '+JSON.stringify([...new Set(errs)].slice(0,4)));
 await b.close(); })();
