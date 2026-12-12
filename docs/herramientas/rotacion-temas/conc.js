// Las 20 opciones en prueba, cada una sobre una tarjeta real del catálogo (no toca el repo ni la base).
// uso: node conc.js [solo=tema1,tema2]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const dir = __dirname + '/conc/';
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const CAMP = '7c1f0c52-3b6e-4d57-9a41-5e8b2a6d9f10';
const L = [[2437,29500],[2444,55500],[2241,58000],[2182,38500],[2239,48500],[2243,47000],[2423,32000],[2142,27500],[2473,56500],[2383,67500],[2206,57000],[2058,36000],[2645,43000],[2661,34500],[2034,36000],[2026,58500],[2013,35500],[2446,41000],[2451,35500],[2081,63000],[2441,35000],[2582,74000],[2642,54500],[2019,30500],[2474,30000],[2009,37000],[2182,38500],[2239,48500],[2243,47000]];
const ORDEN = ['cupon','etiqueta','sticker','toldo','pase','gondola','comic','almanaque','mensaje','notificacion','frasco','polaroid','bolsa','caramelo','marquesina','sol','flash','banderines','globos','estampilla','premio','memphis','retro','liquida','cuaderno'];
const CSS = ORDEN.map(t => fs.readFileSync('/home/user/catalogo/rotacion/t/' + t + '.css', 'utf8')).join('\n');
const MODO = process.env.MODO || 'pc';
const solo = (process.argv[2] || '').split(',').filter(Boolean);
const DESDE = parseInt(process.env.DESDE || '0', 10);
(async () => { const b = await chromium.launch(); const ctx = MODO === 'cel' ? await b.newContext({ viewport: { width: 390, height: 1500 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }) : await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  const cors = (j) => ({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'content-range': '0-' + (j.length - 1) + '/' + j.length }, body: JSON.stringify(j) });
  await ctx.route('**/rest/v1/ofertas_campanias*', async (route) => { if (route.request().method() !== 'GET') return route.continue(); const r = await route.fetch(); let j = []; try { j = await r.json(); } catch (e) {}
    j.forEach(c => { if (c.slug === 'rotacion') { c.activa = true; c.nombre = 'Ofertas del día'; c.plantilla_textos = Object.assign({}, c.plantilla_textos || {}, { rot: { titulo: 'Ofertas del día', tema: 'cupon', frecuencia: 'diaria', cambia: new Date(Date.now() + 5.2 * 3600e3).toISOString() } }); } if (c.slug === 'navidad') c.activa = false; }); route.fulfill(cors(j)); });
  await ctx.route('**/rest/v1/ofertas_campania_productos*', async (route) => { if (route.request().method() !== 'GET') return route.continue(); const r = await route.fetch(); let j = []; try { j = await r.json(); } catch (e) {}
    L.forEach((x, i) => j.push({ campania_id: CAMP, producto_id: x[0], precio_unico: x[1], orden: 101 + i })); route.fulfill(cors(j)); });
  await ctx.route('https://distribuidorabelle.com/**', (route) => { var u = new URL(route.request().url()), f = decodeURIComponent(u.pathname), full = path.join('/home/user/catalogo', f); if (f.slice(-1) === '/') full = path.join(full, 'index.html');
    if (!full.startsWith('/home/user/catalogo/') || !fs.existsSync(full)) return route.fulfill({ status: 404, body: 'no existe' }); route.fulfill({ status: 200, contentType: tipos[path.extname(full)] || 'application/octet-stream', body: fs.readFileSync(full) }); });
  await p.goto('https://distribuidorabelle.com/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000);
  await p.evaluate(() => { var ts = document.querySelectorAll('[onclick]'); for (var i = 0; i < ts.length; i++) { if (/switchTab\(['"]arabes/.test(ts[i].getAttribute('onclick') || '')) { ts[i].click(); return; } } }); await p.waitForTimeout(3500);
  await p.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Bebas+Neue&family=Bangers&family=Baloo+2:wght@700;800&family=Lilita+One&family=Alfa+Slab+One&family=Righteous&family=Pacifico&family=Caveat:wght@700&family=Permanent+Marker&display=swap' });
  await p.addStyleTag({ content: CSS + '\n#rtTira,#bmBottom,.wa-float,[class*="whats"],#hbWa{display:none !important}' });
  await p.evaluate((d) => { window.DESDE0 = d; }, DESDE);
  const n = await p.evaluate((ORDEN) => { var cs = document.querySelectorAll('#listContainer .card[data-rt]');
    for (var i = 0, k = window.DESDE0; i < cs.length && k < ORDEN.length; i++, k++) { var c = cs[i]; c.className = c.className.replace(/\brt-cupon\b/, 'rt-' + ORDEN[k]); c.setAttribute('data-conc', ORDEN[k]); if (ORDEN[k] === 'frasco' && window.RT_TEMAS) { var f = RT_TEMAS.frasco(RT_TEMAS.formas[(window.__ff || 5) % RT_TEMAS.formas.length].id, RT_TEMAS.paleta('frasco', {})); c.style.setProperty('--s1', f.s1); c.style.setProperty('--s2', f.s2); } }
    for (; i < cs.length; i++) cs[i].style.display = 'none'; return k; }, ORDEN);
  await p.evaluate(() => { document.querySelectorAll('#listContainer .card[data-conc] img').forEach(function(i){ i.loading = 'eager'; i.removeAttribute('loading'); i.onerror = null; }); });
  // que carguen las fotos (son perezosas): se recorre la página
  const alto = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < alto; y += 700) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(160); }
  await p.evaluate(() => { window.scrollTo(0, 0); var all = document.body.getElementsByTagName('*'); for (var i = 0; i < all.length; i++) { var cs = getComputedStyle(all[i]); if (cs.position === 'fixed') all[i].style.setProperty('display', 'none', 'important'); } }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
  await p.evaluate(() => Promise.all([].map.call(document.querySelectorAll('#listContainer .card[data-conc] .cimg img'), function(i){ i.style.display = 'block'; return i.complete && i.naturalWidth ? 1 : new Promise(function(r){ i.onload = i.onerror = r; setTimeout(r, 6000); }); })));
  console.log('fotos sin cargar:', await p.evaluate(() => [].filter.call(document.querySelectorAll('#listContainer .card[data-conc] .cimg img'), function(i){ return !(i.complete && i.naturalWidth); }).length));
  console.log('tarjetas con tema:', n, errs.length ? 'ERRORES ' + JSON.stringify(errs) : '');
  for (let i = DESDE; i < ORDEN.length; i++) { if (solo.length && solo.indexOf(ORDEN[i]) < 0) continue;
    const r = await p.evaluate((t) => { var c = document.querySelector('#listContainer .card[data-conc="' + t + '"]'); if (!c) return null; var a = c.getBoundingClientRect(); return { x: a.left + scrollX, y: a.top + scrollY, w: a.width, h: a.height }; }, ORDEN[i]);
    if (!r) { console.log('falta', ORDEN[i]); continue; }
    await p.evaluate((t) => { document.querySelectorAll('#listContainer .card').forEach(function(c){ c.style.visibility = c.getAttribute('data-conc') === t ? '' : 'hidden'; }); }, ORDEN[i]);
    await p.evaluate((y) => window.scrollTo(0, y), Math.max(0, r.y - (MODO === 'cel' ? 170 : 120))); await p.waitForTimeout(350);
    const v = await p.evaluate((t) => { var a = document.querySelector('#listContainer .card[data-conc="' + t + '"]').getBoundingClientRect(); return { x: a.left, y: a.top, w: a.width, h: a.height }; }, ORDEN[i]);
    await p.screenshot({ path: dir + MODO + '-' + String(i + 1).padStart(2, '0') + '-' + ORDEN[i] + '.png', clip: MODO === 'cel' ? { x: 0, y: Math.max(0, v.y - 34), width: 390, height: Math.min(v.h + 52, 1500 - Math.max(0, v.y - 34)) } : { x: Math.max(0, v.x - 70), y: Math.max(0, v.y - 34), width: v.w + 140, height: v.h + 52 } }); }
  await b.close(); })();
