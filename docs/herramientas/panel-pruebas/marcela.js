// Banco del panel de Marcela: transferir el carrito a David en UNA llamada (pedido_crear_atomico). node marcela.js <carpeta del sitio>
// Casos: 1) perfumes + regalería + decant con reserva · 2) sin reserva · 3) corte de señal y reintento (mismo identificador y número)
//        4) el servidor rechaza por stock (identificador nuevo en el intento siguiente) · 5) doble toque
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js'); const ROOT=process.argv[2];
const env=[]; let modo='ok';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(full),contentType:/\.html$/.test(f)?'text/html':/\.js$/.test(f)?'application/javascript':'text/css'}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=(o,st)=>r.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(o)});
   if(/rpc\/pedido_crear_atomico/.test(u.pathname)){ const d=JSON.parse(req.postData()); env.push({token:d.p_token,nro:d.p_pedido.nro_orden,ped:d.p_pedido,aj:d.p_ajustes,movs:d.p_movs,modo});
     if(modo==='corte') return r.abort('internetdisconnected'); if(modo==='stock') return J({message:'Stock insuficiente: AAA (hay 1, se piden 2). No se guardó nada.'},400);
     return J({ok:true,id:77,nro_orden:d.p_pedido.nro_orden,stocks:[]}); }
   if(/rpc\/ajustar_stock/.test(u.pathname)){ env.push({suelto:'ajustar_stock'}); return J({ok:true}); }
   if(me==='POST'&&/pedidos_catalogo$/.test(u.pathname)){ env.push({suelto:'POST pedidos_catalogo'}); return J([{id:1}]); }
   if(/\/rpc\//.test(u.pathname)) return J([]); if(me!=='GET') return J([]); J(mock(u.href)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/marcela.html',{waitUntil:'load'}); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} try{VENDEDOR_ID=3;VENDEDOR_NOMBRE='Marcela';}catch(e){} window.__t=[]; window.toast=function(m){ window.__t.push(String(m).slice(0,200)); };
   window.bellConfirmP=function(){ return Promise.resolve(true); }; window.bellConfirm=function(m,ok){ ok&&ok(); };
   prods=[{id:1,nombre:'AAA - Uno',stock_actual:9,reserva:0,activo:true},{id:2,nombre:'BBB - Dos',stock_actual:9,reserva:0,activo:true},{id:3,nombre:'Bolsa',stock_actual:50,reserva:0,activo:true}];
   window._rgVMinBloquea=function(){ return ''; }; window._rgVTotItem=function(i){ return i.price*i.qty; }; window._rgVSegItem=function(){ return 'Precio lista'; };
   var d=document.createElement('div'); d.innerHTML="<input type='checkbox' id='marcConReserva' checked><span id='hPeriodo'>Sem X</span>"; document.body.appendChild(d); });
 const carro=()=>p.evaluate(()=>{ cart={}; cart[1]={id:1,nombre:'AAA - Uno',qty:2,seg:'pi',price:1000,isDecan:false}; cart[2]={id:2,nombre:'BBB - Dos',qty:1,seg:'pi',price:2000,isDecan:false};
   cart['decan_2']={id:'decan_2',nombre:'BBB (Decan)',qty:1,seg:'decan',price:500,isDecan:true,prodId:2}; cart['cosm_3_1']={id:'cosm_3_1',prodId:3,nombre:'Bolsa',qty:10,cajaCant:1,price:100,isCosm:true,isRegalo:true}; });
 const ir=async()=>{ const n0=env.length; await p.evaluate(()=>{ window.__t=[]; try{ marcTransferirCarrito(); }catch(e){ window.__t.push('EXC '+e.message); } }); await p.waitForTimeout(1500); return env.slice(n0); };
 const L=(k,v)=>console.log(k.padEnd(40),v);
 await carro(); let e=await ir();
 L('1) con reserva: llamadas', e.map(x=>x.suelto||'pedido_crear_atomico').join(', '));
 L('   apartado (pid:unidades)', (e[0].aj||[]).map(a=>a.pid+':'+a.reserva+(a.exacto?' exacto':'')).join('  ')+' · renglones '+e[0].ped.items.length+' · de Marcela '+(e[0].ped.transferida_por_id===3)+' · carrito vacío '+await p.evaluate(()=>Object.keys(cart).length===0));
 await carro(); await p.evaluate(()=>{ document.getElementById('marcConReserva').checked=false; }); e=await ir();
 L('2) sin reserva: apartado', (e[0].aj||[]).length+' · con_reserva='+e[0].ped.con_reserva); await p.evaluate(()=>{ document.getElementById('marcConReserva').checked=true; });
 await carro(); modo='corte'; e=await ir(); const t1=e[0].token, n1=e[0].nro;
 L('3) corte de señal', (await p.evaluate(()=>window.__t.slice(-1)[0]))+' · carrito sigue '+await p.evaluate(()=>Object.keys(cart).length));
 modo='ok'; e=await ir(); L('   reintento: mismo identificador / número', (e[0].token===t1)+' / '+(e[0].nro===n1)+' · '+await p.evaluate(()=>window.__t.slice(-1)[0]));
 await carro(); modo='stock'; e=await ir(); const t2=e[0].token; L('4) el servidor rechaza por stock', await p.evaluate(()=>window.__t.slice(-1)[0]));
 modo='ok'; e=await ir(); L('   intento siguiente: identificador nuevo', e[0].token!==t2);
 await carro(); const n0=env.length; await p.evaluate(()=>{ marcTransferirCarrito(); marcTransferirCarrito(); }); await p.waitForTimeout(1800);
 L('5) doble toque: envíos', env.length-n0);
 L('errores de página', errs.length+' '+JSON.stringify([...new Set(errs)].slice(0,4)));
 await b.close(); })();
