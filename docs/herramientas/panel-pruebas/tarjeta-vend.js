// Banco del panel del vendedor: tarjeta animada en la campanita (link 'tarjeta:navidad:facu'). node tarjeta-vend.js <carpeta del sitio> [captura.png]
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const mock=require('./mock.js'); const ROOT=process.argv[2], SHOT=process.argv[3];
const NS=[{id:5,rol:'vendedor',vendedor_id:2,tipo:'tarjeta',titulo:'🎄 ¡Feliz Navidad, Facu!',mensaje:'Tenés una tarjeta 💛',link:'tarjeta:navidad:facu',leida:false,created_at:new Date().toISOString()},
  {id:4,rol:'vendedor',vendedor_id:2,tipo:'pedido',titulo:'🛒 Pedido nuevo',mensaje:'Entró un pedido',link:'pedidos-web',leida:true,created_at:new Date(Date.now()-3e6).toISOString()}];
const CT=f=>/\.html$/.test(f)?'text/html':/\.js$/.test(f)?'application/javascript':/\.png$/.test(f)?'image/png':/\.json$/.test(f)?'application/json':'text/css';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1300,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname); if(f.endsWith('/')) f+='index.html'; var full=path.join(ROOT,f); if(!fs.existsSync(full)) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(full),contentType:CT(f)}); });
 await ctx.route('**/*supabase.co/**',r=>{ const req=r.request(), u=new URL(req.url()), me=req.method(); if(/realtime/.test(u.href)) return r.abort(); if(/\/auth\//.test(u.href)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)}); const t=u.pathname.split('/').pop();
   if(t==='notificaciones_staff'&&me==='GET') return J(u.searchParams.get('leida')==='eq.false'?NS.filter(n=>!n.leida):NS);
   if(/\/rpc\//.test(u.pathname)) return J([]); if(me!=='GET') return J([]); J(mock(u.href)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto('https://distribuidorabelle.com/ventas.html',{waitUntil:'load'}); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} try{VENDEDOR_ID=2;VENDEDOR_NOMBRE='Facu';}catch(e){} });
 const L=(k,v)=>console.log(k.padEnd(44),v);
 await p.evaluate(()=>abrirVNotif()); await p.waitForTimeout(2500);
 L('PC: tarjeta en la campanita', await p.evaluate(()=>{ var f=document.querySelector('#vNotifList iframe'); return f?f.getAttribute('src'):'NO'; }));
 L('PC: sin título ni texto en la tarjeta', await p.evaluate(()=>!/Feliz Navidad, Facu/.test(document.getElementById('vNotifList').textContent)));
 L('PC: la otra notificación sigue', await p.evaluate(()=>/Pedido nuevo/.test(document.getElementById('vNotifList').textContent)));
 if(SHOT){ await p.locator('#vNotifPanel').screenshot({path:SHOT}); }
 await p.evaluate(()=>document.querySelector('#vNotifList [role=button]').click()); await p.waitForTimeout(1500);
 L('PC: se abre en grande', await p.evaluate(()=>{ var m=document.getElementById('_moTarjeta'); return m?m.querySelector('iframe').getAttribute('src'):'NO'; }));
 L('PC: dentro de la ventana dice FACU', await p.frames().find(f=>/para=facu&en=modal/.test(f.url())).evaluate(()=>(document.querySelector('.nom')||{}).textContent||'NO'));
 L('PC: sin link "Ir al catálogo"', await p.frames().find(f=>/en=modal/.test(f.url())).evaluate(()=>!document.querySelector('.ir')));
 await p.goBack().catch(()=>{}); await p.waitForTimeout(800);
 L('PC: el atrás la cierra', await p.evaluate(()=>!document.getElementById('_moTarjeta')));
 // modo app (celular)
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>{ try{ _appMobileOpen(); }catch(e){} _appAbrirNotis(); }); await p.waitForTimeout(2500);
 L('App: tarjeta en notificaciones', await p.evaluate(()=>!!document.querySelector('#_appNotisBody iframe')));
 await p.evaluate(()=>document.querySelector('#_appNotisBody [role=button]').click()); await p.waitForTimeout(1200);
 L('App: se abre en grande', await p.evaluate(()=>!!document.getElementById('_moTarjeta')));
 L('App: atrás la cierra', await p.evaluate(()=>{ _appBack(); return !document.getElementById('_moTarjeta'); }));
 // aviso al celular: ventas.html?tarjeta=navidad&para=david
 await p.goto('https://distribuidorabelle.com/ventas.html?tarjeta=navidad&para=david',{waitUntil:'load'}); await p.waitForTimeout(3500);
 L('Aviso al celular abre la tarjeta de David', await p.evaluate(()=>{ var m=document.getElementById('_moTarjeta'); return m?m.querySelector('iframe').getAttribute('src'):'NO'; }));
 L('errores de página', errs.length+' '+JSON.stringify([...new Set(errs)].slice(0,4)));
 await b.close(); })();
