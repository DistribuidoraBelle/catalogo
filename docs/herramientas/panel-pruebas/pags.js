// Entra al panel con la base de mentira, anota las consultas del arranque y recorre TODAS las pantallas guardando su texto.
// node pags.js <carpeta del sitio> <salida.json>
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path'); const mock=require('./mock.js');
const ROOT=process.argv[2], OUT=process.argv[3];
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:1000}}); const p=await ctx.newPage();
 await ctx.route('https://distribuidorabelle.com/**',r=>{ var f=decodeURIComponent(new URL(r.request().url()).pathname), full=path.join(ROOT,f); if(!fs.existsSync(full)||fs.statSync(full).isDirectory()) return r.fulfill({status:404,body:''}); var ext=path.extname(full); r.fulfill({status:200,contentType:ext==='.html'?'text/html; charset=utf-8':ext==='.js'?'application/javascript; charset=utf-8':ext==='.css'?'text/css':'application/octet-stream',body:fs.readFileSync(full)}); });
 const gets=[]; let fase='arranque';
 await ctx.route('**/*supabase.co/**',r=>{ const u=r.request().url(), me=r.request().method(); if(/realtime/.test(u)) return r.abort(); if(/\/auth\//.test(u)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
   if(me!=='GET'){ if(/\/rpc\//.test(u)) gets.push({fase,q:'POST '+decodeURIComponent(u.split('/rest/v1/')[1]||u).slice(0,200)}); return J([]); }
   gets.push({fase,q:decodeURIComponent(u.split('/rest/v1/')[1]||u)}); J(mock(u)); });
 await ctx.route('**/maps.googleapis.com/**',r=>r.abort()); await ctx.route('**/js/vendor/supabase-*',r=>r.abort());
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.goto('https://distribuidorabelle.com/belle.html',{waitUntil:'load'});
 await p.evaluate(()=>{ try{_authToken='x';}catch(e){} _entrarStaff({nombre:'Prueba',rol:'admin'}); }); await p.waitForTimeout(8000);
 const limpia=t=>String(t||'').replace(/[ \t]+\n/g,'\n').replace(/\n{2,}/g,'\n').replace(/\$\d{1,3}(\.\d{3})*(?= ?\n?proyección simple)/g,'$X').trim();
 const R={arranque:gets.filter(g=>g.fase==='arranque').map(g=>g.q), pags:{}, errPag:{}};
 R.barra=limpia(await p.evaluate(()=>{ var s=document.querySelector('.sidebar,#sidebar,nav'); return s?s.innerText:''; }));
 const pages=await p.evaluate(()=>[].map.call(document.querySelectorAll('.page'),x=>x.id.replace('page-','')));
 for(const pg of ['dashboard'].concat(pages.filter(x=>x!=='dashboard'))){ fase=pg; const n=errs.length;
   if(pg!=='dashboard') await p.evaluate(pg=>{ try{ navTo(pg,null); }catch(e){ window.__e=(window.__e||[]).concat(pg+': '+e.message); } },pg);
   await p.waitForTimeout(pg==='reportes'?4500:1600);
   R.pags[pg]=limpia(await p.evaluate(pg=>{ var el=document.getElementById('page-'+pg); return el?el.innerText:''; },pg));
   if(errs.length>n) R.errPag[pg]=errs.slice(n); }
 R.navErr=await p.evaluate(()=>window.__e||[]); R.errores=[...new Set(errs)]; R.porPantalla={}; gets.forEach(g=>{ if(g.fase!=='arranque') R.porPantalla[g.fase]=(R.porPantalla[g.fase]||0)+1; });
 fs.writeFileSync(OUT,JSON.stringify(R,null,1));
 console.log(path.basename(OUT),'consultas al entrar',R.arranque.length,'· pantallas',Object.keys(R.pags).length,'· errores',R.errores.length,R.errores.slice(0,5),R.navErr);
 await b.close(); })();
