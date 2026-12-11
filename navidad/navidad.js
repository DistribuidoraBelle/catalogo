/* ═══════════════════════════════════════════════════════════════════════════
   NAVIDAD BELLE · lógica (2026-12)
   Campaña REAL: ofertas_campanias.slug = "navidad" (con su pestaña "navidad").
   · No hace nada mientras la campaña esté pausada: la carga index.html solo si la campaña está al aire o en
     la vista previa (index.html?vista=navidad). Se apaga sola cuando la campaña termina o se pausa.
   · Productos, precios y fechas salen de la base (no están escritos acá):
       - ofertas_campania_productos (precio_unico + orden)  → las bolitas (1 a 5) y los regalos (6 a 10) del árbol
       - ofertas sueltas de un producto cuya etiqueta dice "Navidad" → "ofertas de hoy" (van primero en el árbol)
   · El precio que se muestra es el que cobra el carrito (lo aplica el motor de ofertas de siempre).
   Dibujos: navidad/arte.js · Estilos: navidad/navidad.css · Prefijo xm-.
   ═══════════════════════════════════════════════════════════════════════════ */
(function(){
  if (window.__XM_CARGADO) return; window.__XM_CARGADO = 1;
  var A = window.XM_ARTE; if (!A) return;
  // el año sale solo (hora de Argentina): la misma campaña sirve para cualquier diciembre sin tocar el código
  var ANIO = new Date(Date.now() - 3 * 36e5).getUTCFullYear();
  var SLUG = 'navidad', NAVIDAD = Date.UTC(ANIO, 11, 25, 3);   // 25/12 00:00 de Argentina
  var on = false, fue = false, firma = '', LIST = [], HOY = [], INI = 0, FIN = 0, DEMO = false, ultimoRepaso = 0, refProds = null, nProds = 0;
  var anchoLuces = 0, firmaEscena = '', firmaPromo = '', MAPA = {}, DEMO_IDS = {}, DEMO_FIJO = false;

  // ── utilidades ──────────────────────────────────────────────────────────────────────────────
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plata(n){ try { return '$' + Math.round(n).toLocaleString('es-AR'); } catch (e) { return '$' + n; } }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function previa(){ try { return window._catVistaPrevia === SLUG; } catch (e) { return false; } }
  function camp(){ try { var cs = window._ofertaCampanias || []; for (var i = 0; i < cs.length; i++) { if (cs[i] && cs[i].slug === SLUG) return cs[i]; } } catch (e) {} return null; }
  function prod(id){ try { var ps = window.allProds || []; for (var i = 0; i < ps.length; i++) { if (Number(ps[i].id) === Number(id)) return ps[i]; } } catch (e) {} return null; }
  function foto(p){ var u = p.imagen_url || ''; try { if (window.fixImgUrl) u = fixImgUrl(u) || u; } catch (e) {} return u; }
  function nombre(p){ var nm = p.nombre || '', br = ''; try { br = (window.getBrand && getBrand(p.nombre)) || ''; } catch (e) {}
    if (!br) { var i = nm.indexOf(' - '); if (i > 0) br = nm.slice(0, i); }
    if (br && nm.indexOf(br + ' - ') === 0) nm = nm.slice((br + ' - ').length);
    var partes = nm.split('|'), chips = []; for (var k = 1; k < partes.length; k++) { var c = partes[k].replace(/^\s+|\s+$/g, ''); if (c) chips.push(window._concNombre ? window._concNombre(c) : c); }
    return { marca: br, nombre: partes[0].replace(/\s{2,}/g, ' ').replace(/^\s+|\s+$/g, ''), chips: chips }; }
  function pct(antes, ahora){ return (antes > ahora && antes > 0) ? Math.round((antes - ahora) / antes * 100) : 0; }
  function movil(){ return (window.innerWidth || 1200) <= 820; }
  function enTab(t){ return typeof curTab !== 'undefined' && curTab === t; }
  function enInicio(){ return typeof curTab === 'undefined' || curTab === 'inicio'; }
  function vigente(o){ if (!o || o.activa === false) return false; var ah = Date.now();
    if (o.fecha_desde && new Date(o.fecha_desde).getTime() > ah) return false;
    if (o.fecha_hasta && new Date(o.fecha_hasta).getTime() <= ah) return false; return true; }

  // ── qué hay para mostrar: lee lo que ya cargó el catálogo. Devuelve true si la temática va prendida ──
  function sync(){
    var prods = window.allProds || []; if (!prods.length) return on;             // el catálogo todavía está cargando
    var c = camp();
    if (!c) { if (!previa()) return false; }                                       // sin campaña al aire y sin vista previa: apagado
    // vista previa con productos de ejemplo: si el catálogo volvió a traer las ofertas y los pisó, hay que cargarlos ya (sin esperar el repaso)
    var pisado = false; try { if (DEMO_FIJO && c) { var o0 = (window._ofertaCampaniaProductosOv || {})[c.id], hay = false; for (var k0 in (o0 || {})) { hay = true; break; } pisado = !hay; } } catch (e) {}
    if (!pisado && firma && refProds === prods && nProds === prods.length && Date.now() - ultimoRepaso < 8000) return true;
    refProds = prods; nProds = prods.length; ultimoRepaso = Date.now();
    var lista = [], hoy = [], vistos = {}, i, p;
    INI = 0; FIN = 0;
    if (!DEMO_FIJO) DEMO = false;
    if (c) {
      var of = null, ofs = window._ofertas || [];
      for (i = 0; i < ofs.length; i++) { if (ofs[i] && ofs[i].campania_id === c.id) { of = ofs[i]; break; } }
      if (of) {
        INI = of.fecha_desde ? new Date(of.fecha_desde).getTime() : 0; FIN = of.fecha_hasta ? new Date(of.fecha_hasta).getTime() : 0;
        // vista previa: se muestra como va a quedar en vivo, sin esperar la fecha de inicio
        if (previa() && of.fecha_desde && INI > Date.now()) { of.fecha_desde = null; INI = 0; try { if (typeof applyFilters === 'function') applyFilters(); } catch (e) {} }
      }
      if (!previa()) { if (!of || !vigente(of)) return false; }                    // pausada, sin empezar o terminada
      var ov = (window._ofertaCampaniaProductosOv || {})[c.id] || {};
      for (var pid in ov) { if (!Object.prototype.hasOwnProperty.call(ov, pid)) continue;
        p = prod(pid); if (!p || p.activo === false || p.oculto || !((p.stock_actual || 0) > 0) || !/^http/.test(p.imagen_url || '')) continue;
        var antes = parseFloat(p.precio_min_ars) || 0, pu = parseFloat(ov[pid].precio_unico) || 0, dp = parseFloat(ov[pid].descuento_pct) || 0, ahora = 0;
        if (pu > 0) ahora = pu; else if (dp > 0 && antes > 0) ahora = Math.round(antes * (1 - dp / 100));
        if (!(ahora > 0)) continue;
        lista.push({ id: Number(pid), antes: antes, ahora: ahora, o: parseInt(ov[pid].orden, 10) > 0 ? parseInt(ov[pid].orden, 10) : 9999 });
      }
      lista.sort(function(a, b){ return a.o - b.o || a.id - b.id; });
    }
    // ofertas de hoy: ofertas sueltas de un producto, vigentes, con etiqueta "Navidad"
    try { var todas = window._ofertas || [];
      for (i = 0; i < todas.length; i++) { var o = todas[i];
        if (!o || o.campania_id || !o.producto_id || !vigente(o) || !/navid/i.test(o.etiqueta || '')) continue;
        p = prod(o.producto_id); if (!p || p.activo === false || p.oculto || !((p.stock_actual || 0) > 0) || !/^http/.test(p.imagen_url || '')) continue;
        var a2 = parseFloat(p.precio_min_ars) || 0, n2 = 0;
        try { if (typeof calcP === 'function') { var r = calcP(p); if (r && r.oferta) { n2 = (r.oferta_tipo === 'precio_unico') ? (parseFloat(r.precio_unico) || r.pi) : r.pi; if (r.pi_orig) a2 = r.pi_orig; } } } catch (e) {}
        if (!(n2 > 0)) { if (parseFloat(o.precio_unico) > 0) n2 = parseFloat(o.precio_unico); else if (parseFloat(o.descuento_pct) > 0 && a2 > 0) n2 = Math.round(a2 * (1 - parseFloat(o.descuento_pct) / 100)); }
        if (!(n2 > 0) || vistos[o.producto_id]) continue; vistos[o.producto_id] = 1;
        hoy.push({ id: Number(o.producto_id), antes: a2, ahora: n2, hasta: o.fecha_hasta ? new Date(o.fecha_hasta).getTime() : 0, hoy: true });
      } } catch (e) {}
    var reiny = false;
    if (!lista.length && !hoy.length) {
      if (!previa()) return false;
      // vista previa sin productos cargados: 10 de EJEMPLO para ver el diseño. Quedan solo en la memoria de esta página
      // (no se guardan en la base) y no se pueden pedir. Si hay campaña, se cargan como si fueran de ella, así las
      // tarjetas, el orden y los precios se ven igual que cuando esté al aire.
      DEMO = true; DEMO_IDS = {};
      var cand = prods.filter(function(x){ return x.activo !== false && !x.oculto && (x.stock_actual || 0) > 0 && /^http/.test(x.imagen_url || '') && (parseFloat(x.precio_min_ars) || 0) > 20000 && !(parseFloat(x.precio_pestana) > 0); });
      cand.sort(function(a, b){ return (b.stock_actual || 0) - (a.stock_actual || 0) || a.id - b.id; });
      for (i = 0; i < cand.length && lista.length < 10; i += 3) { var l = parseFloat(cand[i].precio_min_ars) || 0; lista.push({ id: Number(cand[i].id), antes: l, ahora: Math.round(l * 0.8 / 500) * 500, o: lista.length + 1 }); DEMO_IDS[cand[i].id] = 1; }
      if (c && window._ofertaCampaniaProductosOv && window._ofertaCampaniaProductos) { var ovd = {}, idsd = [];
        for (i = 0; i < lista.length; i++) { ovd[lista[i].id] = { precio_unico: lista[i].ahora, orden: i + 1 }; idsd.push(lista[i].id); }
        window._ofertaCampaniaProductosOv[c.id] = ovd; window._ofertaCampaniaProductos[c.id] = idsd; reiny = true; }
    }
    var f = (c ? c.id : 'demo') + '|' + INI + '|' + FIN + '|' + lista.map(function(x){ return x.id + ':' + x.ahora; }).join(',') + '|' + hoy.map(function(x){ return x.id + ':' + x.ahora; }).join(',');
    if (DEMO) DEMO_FIJO = true;
    if (f !== firma || reiny) { firma = f; LIST = lista; HOY = hoy; MAPA = {}; var sl = seleccion(); for (i = 0; i < sl.length; i++) MAPA[sl[i].id] = i + 1;
      window._xmListo = true; window._xmListoT = Date.now();   // el catálogo espera esto para dibujar las pestañas una sola vez, ya ordenadas (y el redibujo lo pide esta misma línea de abajo)
      // cambió la selección: las pestañas se reordenan (las ofertas de Navidad van primero)
      setTimeout(function(){ try { if (!enInicio() && typeof applyFilters === 'function') applyFilters(); } catch (e) {} }, 30); }
    return true;
  }
  // lo que va en el árbol: primero las de hoy, después la selección de la campaña (sin repetir)
  function seleccion(){ var out = [], v = {}, i;
    for (i = 0; i < HOY.length; i++) { if (!v[HOY[i].id]) { v[HOY[i].id] = 1; out.push(HOY[i]); } }
    for (i = 0; i < LIST.length; i++) { if (!v[LIST[i].id]) { v[LIST[i].id] = 1; out.push(LIST[i]); } }
    return out; }

  // ── cuenta regresiva ────────────────────────────────────────────────────────────────────────
  function cuenta(){
    var ah = Date.now(), fin = 0, txt;
    if (HOY.length) { for (var i = 0; i < HOY.length; i++) { if (HOY[i].hasta && (!fin || HOY[i].hasta < fin)) fin = HOY[i].hasta; } }
    if (fin > ah) txt = 'Las ofertas de hoy terminan en';
    else if (FIN > ah && FIN - ah < 3 * 864e5) { fin = FIN; txt = 'Las ofertas de Navidad terminan en'; }
    else if (NAVIDAD > ah) { var d = Math.ceil((NAVIDAD - ah) / 864e5); return { txt: d === 1 ? 'Mañana es' : 'Faltan', val: d === 1 ? 'Navidad' : d + ' días', pos: d === 1 ? '' : 'para Navidad' }; }
    else return { txt: '¡Feliz', val: 'Navidad!', pos: '' };
    var r = fin - ah, h = Math.floor(r / 36e5), m = Math.floor(r % 36e5 / 6e4), s = Math.floor(r % 6e4 / 1e3);
    return { txt: txt, val: pad(h) + ':' + pad(m) + ':' + pad(s), pos: '' };
  }
  function cuentaDia(){ var r = Math.max(0, finDelDia() - Date.now()), h = Math.floor(r / 36e5), m = Math.floor(r % 36e5 / 6e4), sg = Math.floor(r % 6e4 / 1e3);
    return (quedan() ? 'Las ofertas de hoy cambian en' : 'Último día · terminan en') + ' <b>' + pad(h) + ':' + pad(m) + ':' + pad(sg) + '</b>'; }
  function tic(){ if (!on) return; var c2 = document.querySelectorAll('[data-xmcd2]'); if (c2.length) { var h2 = cuentaDia(); for (var j = 0; j < c2.length; j++) { if (c2[j].__h !== h2) { c2[j].__h = h2; c2[j].innerHTML = h2; } } }
    var c = cuenta(), xs = document.querySelectorAll('[data-xmcd]');
    for (var i = 0; i < xs.length; i++) { var h = esc(c.txt) + ' <b>' + esc(c.val) + '</b>' + (c.pos ? ' ' + esc(c.pos) : ''); if (xs[i].__h !== h) { xs[i].__h = h; xs[i].innerHTML = h; } } }

  // ── barra de pestañas: luces, bolitas colgando y la pestaña Navidad ─────────────────────────
  function fila(){ return document.querySelector('.bmTabsFila'); }
  function luces(){
    var f = fila(); if (!f) return;
    var l = $('xmLuces'); if (!l) { l = document.createElement('div'); l.id = 'xmLuces'; l.setAttribute('aria-hidden', 'true'); f.appendChild(l); anchoLuces = 0; }
    var w = f.clientWidth || 0; if (!w || Math.abs(w - anchoLuces) < 30) return; anchoLuces = w;
    var ps = movil() ? 34 : 52, n = Math.ceil(w / ps) + 1, h = ''; for (var i = 0; i < n; i++) h += '<i style="left:' + (ps / 2 + i * ps) + 'px"></i>'; l.innerHTML = h;   // en el celular van más chicas y más juntas
    var c = $('xmColgantes'); if (!c) { c = document.createElement('div'); c.id = 'xmColgantes'; c.setAttribute('aria-hidden', 'true'); f.appendChild(c);
      var def = [[16, 74, 44, 'rojo', 0, 4.8, 0, 'iz'], [70, 32, 32, 'oro', 3, 4.1, -1.2, 'iz'], [116, 96, 38, 'verde', 1, 5.3, -2.1, 'iz'],
                 [-60, 62, 44, 'verde', 2, 4.6, -.8, ''], [-108, 112, 36, 'blanco', 0, 5.1, -1.9, ''], [-152, 40, 32, 'rojo', 3, 4.3, -2.6, '']], hh = '';
      for (var k = 0; k < def.length; k++) { var d = def[k];
        hh += '<div class="xm-cg ' + d[7] + '" style="' + (d[0] >= 0 ? 'left:' + d[0] + 'px' : 'right:' + (-d[0] - d[2]) + 'px') + ';--h:' + d[1] + 'px;--w:' + d[2] + 'px;--t:' + d[5] + 's;--d:' + d[6] + 's">' + A.bolita(d[3], d[4]) + '</div>'; }
      c.innerHTML = hh; }
  }
  var TAB_AR = '<svg class="xm-tab-ar" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 6 L30 20 H25 L34 32 H26 L36 42 H4 L14 32 H6 L15 20 H10 Z" fill="#2fd27f" stroke="#1d1a3a" stroke-width="2.4" stroke-linejoin="round"/><rect x="17" y="42" width="6" height="4" fill="#8a5a33"/><path class="e" d="M20 0 L21.8 4.6 L26.6 5 L23 8.2 L24.2 13 L20 10.4 L15.8 13 L17 8.2 L13.4 5 L18.2 4.6 Z" fill="#ffd866" stroke="#1d1a3a" stroke-width="1.4" stroke-linejoin="round"/><circle cx="16" cy="26" r="2" fill="#ff3b4b"/><circle cx="24" cy="34" r="2" fill="#ffd866"/><circle cx="14" cy="37" r="2" fill="#6fc3ff"/></svg>';
  function tabEl(){ try { var ts = document.querySelectorAll('.tabs .tab'); for (var i = 0; i < ts.length; i++) { if (new RegExp('switchTab\\([\'"]' + SLUG + '[\'"]').test(ts[i].getAttribute('onclick') || '')) return ts[i]; } } catch (e) {} return null; }
  function tabNav(){ var t = tabEl(); if (!t) return null;
    if (!t.classList.contains('xmTab')) { t.classList.remove('catTabPulse'); t.classList.add('tab-camp', 'xmTab'); t.removeAttribute('style'); t.innerHTML = TAB_AR + '<span>Navidad</span>'; }
    // el fondo va en línea y con !important: le gana a los colores que el catálogo le pone a cada pestaña
    var act = t.classList.contains('act'), fondo = act ? 'linear-gradient(180deg,#1fa468,#0f6b43)' : 'linear-gradient(180deg,#ee2b3a,#c4101f)';
    if (t.__xmf !== fondo) { t.__xmf = fondo; t.style.setProperty('background', fondo, 'important'); t.style.setProperty('color', '#fff', 'important');
      t.style.setProperty('border', '1.5px solid #1d1a3a', 'important'); t.style.setProperty('box-shadow', '1.5px 2px 0 #1d1a3a', 'important'); }
    return t; }
  // el resto de las pestañas, en colores navideños (en línea y con !important: le gana a los colores del catálogo)
  var TAB_COL = [['#d81e2c', '#ffffff', '#a50f1c'], ['#178a55', '#ffffff', '#0d5c3a'], ['#fffdf7', '#a50f1c', '#d81e2c']];
  function tabsColores(){ try { var ts = document.querySelectorAll('.tabs .tab'), n = 0;
    for (var i = 0; i < ts.length; i++) { var t = ts[i]; if (t.classList.contains('xmTab')) continue;
      var act = t.classList.contains('act'), c = act ? ['#f2b93b', '#1d1a3a', '#1d1a3a'] : TAB_COL[n % 3], k = c.join('|') + (act ? 'a' : ''); n++;
      if (t.__xmc === k && t.style.getPropertyValue('background')) continue; t.__xmc = k;
      t.style.setProperty('background', c[0], 'important'); t.style.setProperty('color', c[1], 'important');
      t.style.setProperty('border', '1.5px solid ' + c[2], 'important'); t.style.setProperty('border-radius', '999px', 'important');
      t.style.setProperty('box-shadow', act ? '1.5px 2px 0 #1d1a3a' : '0 2px 0 rgba(29,26,58,.16)', 'important'); t.style.setProperty('font-weight', '800', 'important'); } } catch (e) {} }
  function tabsSinColores(){ try { var ts = document.querySelectorAll('.tabs .tab'); for (var i = 0; i < ts.length; i++) { var t = ts[i]; if (!t.__xmc) continue; t.__xmc = '';
    ['background', 'color', 'border', 'border-radius', 'box-shadow', 'font-weight'].forEach(function(p){ t.style.removeProperty(p); }); } } catch (e) {} }
  // el carrito pasa a ser un arbolito, y al pie se le van sumando regalitos: uno por cada producto del pedido (hasta 5)
  function sv(f, st, w){ return 'style="fill:' + f + ' !important;stroke:' + (st || 'none') + ' !important;stroke-width:' + (w || 0) + 'px !important;stroke-linejoin:round"'; }
  var REG_C = [['#d81e2c', '#f2b93b'], ['#f2b93b', '#d81e2c'], ['#fbf6ea', '#178a55'], ['#178a55', '#f2b93b'], ['#c3162b', '#ffffff']], REG_P = [[9.5, 45.5, 9], [33.5, 45.5, 9], [0.8, 46.5, 8.4], [42.8, 46.5, 8.4], [21, 46.8, 10]];
  function carroSvg(n, cls){
    var h = '<svg xmlns="http://www.w3.org/2000/svg"' + (cls ? ' class="xm-carro"' : '') + ' viewBox="0 0 52 57" aria-hidden="true"><g transform="translate(6 0)">'
      + '<path d="M20 7 L30 21 H25 L34 33 H26 L36 43 H4 L14 33 H6 L15 21 H10 Z" ' + sv('#1fa468', '#1d1a3a', 2.6) + '/><rect x="17" y="43" width="6" height="5" rx="1" ' + sv('#8a5a33', '#1d1a3a', 1.6) + '/>'
      + '<path d="M20 0 L21.9 4.9 L27 5.3 L23.1 8.7 L24.4 13.8 L20 11 L15.6 13.8 L16.9 8.7 L13 5.3 L18.1 4.9 Z" ' + sv('#ffd866', '#1d1a3a', 1.4) + '/>'
      + '<circle cx="16" cy="27" r="2.3" ' + sv('#ff3b4b') + '/><circle cx="24" cy="35" r="2.3" ' + sv('#ffd866') + '/><circle cx="14" cy="38" r="2.3" ' + sv('#ffffff') + '/></g>';
    for (var i = 0; i < n && i < 5; i++) { var p = REG_P[i], c = REG_C[i], x = p[0], y = p[1], w = p[2], alto = 56 - y - 0.8, cx = x + w / 2;
      h += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + alto.toFixed(1) + '" rx="1.3" ' + sv(c[0], '#1d1a3a', 1.3) + '/><rect x="' + (cx - 1.1).toFixed(1) + '" y="' + y + '" width="2.2" height="' + alto.toFixed(1) + '" ' + sv(c[1]) + '/>'
        + '<path d="M' + cx + ' ' + y + ' c-3.6 -4.6 -5.4 -0.4 0 0 M' + cx + ' ' + y + ' c3.6 -4.6 5.4 -0.4 0 0" ' + sv(c[1], '#1d1a3a', 0.9) + '/>'; }
    return h + '</svg>'; }
  function cuantos(){ try { var c = window.cart || {}, n = 0; for (var k in c) { if (c[k] && !c[k].isBonificado && Number(c[k].qty) > 0) n++; } return Math.min(5, n); } catch (e) { return 0; } }
  var _nReg = -1;
  function carro(si){ try { var bm = $('bmBottom'), bs = bm ? bm.querySelectorAll('button,a') : [], i, b, v, bot = null;
    for (i = 0; i < bs.length; i++) { if (/carrito/i.test(bs[i].textContent || '') && bs[i].querySelector('svg')) bot = bs[i]; }
    if (!si) { if (bot) { v = bot.querySelector('svg'); if (v.classList.contains('xm-carro') && bot.__xmSvg) { v.outerHTML = bot.__xmSvg; bot.__xmSvg = ''; } }
      document.documentElement.style.removeProperty('--xm-carro'); _nReg = -1; return; }
    var n = cuantos(), cambio = n !== _nReg;
    if (bot) { v = bot.querySelector('svg'); if (!v.classList.contains('xm-carro')) { bot.__xmSvg = v.outerHTML; v.outerHTML = carroSvg(n, true); } else if (cambio) v.outerHTML = carroSvg(n, true); }
    if (!cambio) return;
    document.documentElement.style.setProperty('--xm-carro', 'url("data:image/svg+xml,' + encodeURIComponent(carroSvg(n, false)) + '")');
    if (_nReg >= 0 && n > _nReg) { var ds = [document.querySelector('.cart-btn'), $('nvBmCart'), bot];
      for (i = 0; i < ds.length; i++) { if (ds[i]) (function(e){ e.classList.remove('xm-pop'); void e.offsetWidth; e.classList.add('xm-pop'); setTimeout(function(){ e.classList.remove('xm-pop'); }, 800); })(ds[i]); } }
    _nReg = n; } catch (e) {} }
  function irNavidad(){ var t = tabNav(); if (t) { t.click(); try { window.scrollTo(0, 0); } catch (e) {} } }
  // quien tenía el catálogo abierto desde antes no tiene cargada la pestaña: se la trae sin recargar
  var _pestT = 0;
  function traerPestana(){ try {
    if (typeof apiGet !== 'function' || typeof pestanasCatalogo === 'undefined') return;
    if (pestanasCatalogo.some(function(t){ return t && t.slug === SLUG; })) return;
    var ah = Date.now(); if (ah - _pestT < 20000) return; _pestT = ah;
    apiGet('pestanas_catalogo', 'select=*&slug=eq.' + SLUG + '&activa=is.true').then(function(r){
      if (Array.isArray(r) && r[0] && !pestanasCatalogo.some(function(t){ return t.id === r[0].id; })) {
        pestanasCatalogo.push(r[0]); pestanasCatalogo.sort(function(a, b){ return (parseInt(a.orden, 10) || 0) - (parseInt(b.orden, 10) || 0); });
        try { if (typeof buildTabs === 'function') buildTabs(); } catch (e) {} } }).catch(function(){});
  } catch (e) {} }

  // ── cielo: nieve y el trineo ────────────────────────────────────────────────────────────────
  function cielo(){
    if ($('xmCielo')) return;
    var c = document.createElement('div'); c.id = 'xmCielo'; c.setAttribute('aria-hidden', 'true');
    var n = movil() ? 14 : 28, h = '', sem = 7;
    function az(){ sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }
    for (var i = 0; i < n; i++) { var copo = i % 4 === 0, s = copo ? 14 + az() * 10 : 4 + az() * 6;
      h += '<div class="xm-nv' + (copo ? '' : ' p') + '" style="--x:' + (az() * 100).toFixed(1) + 'vw;--s:' + s.toFixed(1) + 'px;--o:' + (0.55 + az() * 0.4).toFixed(2) + ';--t:' + (11 + az() * 12).toFixed(1) + 's;--d:-' + (az() * 20).toFixed(1) + 's;--dx:' + ((az() - 0.5) * 16).toFixed(1) + 'vw">' + (copo ? A.copo() : '') + '</div>'; }
    h += '<div id="xmVuelo">' + A.vuelo() + '</div><div id="xmVuelo2">' + A.vuelo() + '</div>';
    c.innerHTML = h; document.body.appendChild(c);
  }

  // ── cada día ofertas nuevas: cuándo cambian (00:00 de Argentina, UTC-3 sin horario de verano) y el calendario hasta Navidad ──
  var DIA = 864e5, AR = 3 * 36e5, ULTIMO = Date.UTC(ANIO, 11, 25);   // el 25 es el último día con ofertas (la campaña cierra el 26 a las 00:00)
  function hoyAR(){ return Math.floor((Date.now() - AR) / DIA) * DIA; }               // medianoche de hoy (en "días UTC" de Argentina)
  function finDelDia(){ return hoyAR() + DIA + AR; }
  var DSEM = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
  var REGALITO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11.5" rx="1.6" fill="#d81e2c" stroke="#1d1a3a" stroke-width="1.6"/><rect x="2.5" y="6.5" width="19" height="4" rx="1.2" fill="#ee2b3a" stroke="#1d1a3a" stroke-width="1.6"/><path d="M12 6.5v14" stroke="#ffd866" stroke-width="2.6"/><path d="M12 6.5c-1.6-3.6-5.6-3.2-4.6-.6.6 1.4 3 .9 4.6.6zm0 0c1.6-3.6 5.6-3.2 4.6-.6-.6 1.4-3 .9-4.6.6z" fill="#ffd866" stroke="#1d1a3a" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  var ARBOLITO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l3.6 5.2h-2l4 5.6h-2.3l4.2 5.7H4.5l4.2-5.7H6.4l4-5.6h-2z" fill="#2fd27f" stroke="#1d1a3a" stroke-width="1.5" stroke-linejoin="round"/><rect x="10.6" y="19" width="2.8" height="3" fill="#8a5a33"/><circle cx="12" cy="2.6" r="1.6" fill="#ffd866" stroke="#1d1a3a" stroke-width="1"/></svg>';
  function calendario(){ var h = hoyAR(), out = '', d, k = 0;
    for (d = h; d <= ULTIMO; d += DIA, k++) { var f = new Date(d), n = f.getUTCDate(), hoy = d === h, nav = d === ULTIMO;
      out += '<span class="xm-cal-d' + (hoy ? ' hoy' : '') + (nav ? ' nav' : '') + '"><i>' + (hoy ? 'HOY' : nav ? 'NAVIDAD' : DSEM[f.getUTCDay()]) + '</i><b>' + n + '</b>' + (hoy ? '' : (nav ? ARBOLITO : REGALITO)) + '</span>'; }
    return out; }
  function textoDia(){ return quedan() ? '<b>Cada día a la medianoche cambian las ofertas del árbol</b>: perfumes originales con precio especial que valen solo ese día. Entrá todos los días hasta Navidad para aprovecharlas.' : 'Hoy es el <b>último día</b> de ofertas: aprovechalas.'; }
  function calHTML(){ return '<div class="xm-cal"><div class="xm-cal-t"><b>Tu calendario de ofertas</b><span>' + (quedan() ? 'Ofertas nuevas para descubrir cada día · quedan ' + quedan() + (quedan() === 1 ? ' día más' : ' días más') : '¡Feliz Navidad!') + '</span></div><div class="xm-cal-r">' + calendario() + '</div></div>'; }
  function quedan(){ return Math.max(0, Math.round((ULTIMO - hoyAR()) / DIA)); }    // días de ofertas que quedan después de hoy

  // ── tarjetas de oferta (inicio) ─────────────────────────────────────────────────────────────
  function ofHTML(it){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora);
    return '<button type="button" class="xm-of" data-xmid="' + it.id + '">' + (d ? '<span class="xm-pct">&minus;' + d + '%</span>' : '')
      + '<span class="im"><img loading="lazy" decoding="async" src="' + esc(foto(p)) + '" alt=""></span>'
      + '<span class="bd">' + (n.marca ? '<span class="br">' + esc(n.marca) + '</span>' : '') + '<span class="nm">' + esc(n.nombre) + '</span>'
      + '<span class="px">' + (it.antes > it.ahora ? '<s>' + plata(it.antes) + '</s>' : '') + '<b>' + plata(it.ahora) + '</b></span></span></button>'; }

  // ── inicio navideño ─────────────────────────────────────────────────────────────────────────
  function portada(){
    var hf = $('hbFoto'), hw = $('hbWrap'); if (!hf || !hw) return;
    if (!$('xmPortada')) {
      var d = document.createElement('div'); d.id = 'xmPortada'; d.setAttribute('aria-hidden', 'true');
      var h = '', bk = [[8, 18, 150, '#ff5a67', 0], [22, 62, 110, '#ffd866', -1.4], [41, 12, 90, '#6fd4a0', -2.6], [63, 22, 130, '#ffd866', -.7], [80, 58, 160, '#ff5a67', -3.1], [92, 14, 100, '#6fc3ff', -1.9], [50, 70, 120, '#6fd4a0', -2.2]];
      for (var i = 0; i < bk.length; i++) h += '<i class="xm-bokeh" style="left:' + bk[i][0] + '%;top:' + bk[i][1] + '%;width:' + bk[i][2] + 'px;height:' + bk[i][2] + 'px;margin:-' + (bk[i][2] / 2) + 'px;--c:' + bk[i][3] + ';--d:' + bk[i][4] + 's"></i>';
      var es = [[14, 30, 12, 2.2, 0], [30, 14, 8, 3, -.8], [72, 12, 10, 2.6, -1.5], [88, 34, 14, 2, -.4], [58, 8, 7, 3.2, -2], [6, 58, 9, 2.8, -1.1], [95, 62, 8, 2.4, -1.8]];
      for (i = 0; i < es.length; i++) h += '<i class="xm-est" style="left:' + es[i][0] + '%;top:' + es[i][1] + '%;--s:' + es[i][2] + 'px;--t:' + es[i][3] + 's;--d:' + es[i][4] + 's">' + A.destello(i % 2 ? '#fff' : '#ffe08a') + '</i>';
      function rama(l){ return '<div class="xm-rama ' + l + '">' + A.rama()
        + '<div class="xm-rb" style="left:22%;top:38%;--h:26px">' + A.bolita('rojo', 0) + '</div><div class="xm-rb" style="left:48%;top:52%;--h:38px;animation-delay:-1.3s">' + A.bolita('oro', 3) + '</div><div class="xm-rb" style="left:72%;top:66%;--h:20px;animation-delay:-2.2s">' + A.bolita('blanco', 2) + '</div></div>'; }
      h += rama('i') + rama('d');
      h += '<svg class="xm-monte" viewBox="0 0 1440 118" preserveAspectRatio="none"><path d="M0 118 V62 Q180 8 420 46 Q620 78 800 40 Q1040 -8 1250 44 Q1360 70 1440 50 V118 Z" fill="#dcefe6" opacity=".55"/><path d="M0 118 V84 Q220 34 470 72 Q700 106 930 66 Q1180 24 1440 78 V118 Z" fill="var(--bg-body,#faf8f4)"/></svg>';
      d.innerHTML = h; hf.appendChild(d);
    }
    var m2 = hw.querySelector('.hb-marca .m2'); if (m2 && !$('xmGorroLogo')) { var g = document.createElement('span'); g.id = 'xmGorroLogo'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = A.gorro(); m2.appendChild(g); }
    var marca = hw.querySelector('.hb-marca');
    if (marca && !$('xmKicker')) { var k = document.createElement('div'); k.id = 'xmKicker'; k.innerHTML = '<span>Navidad en Belle <b data-xmcd-corto="1"></b></span>'; marca.parentNode.insertBefore(k, marca); }
    var kb = document.querySelector('#xmKicker b'); if (kb) { var c = cuenta(), t = (c.txt === 'Faltan' ? c.val + ' ' + c.pos : (HOY.length ? 'ofertas nuevas hoy' : 'ofertas todos los días')); if (kb.textContent !== t) kb.textContent = t; }
    // nieve sobre las tarjetas de categorías
    var rs = hw.querySelectorAll('.hb-rect:not([data-xmn])'); for (var q = 0; q < rs.length; q++) { rs[q].setAttribute('data-xmn', '1'); var sn = document.createElement('i'); sn.className = 'xm-rn'; sn.setAttribute('aria-hidden', 'true'); rs[q].appendChild(sn); }
    promo();
  }
  function promo(){
    var hw = $('hbWrap'), rects = $('hbRects'); if (!hw || !rects) return;
    // solo las ofertas cuyo producto ya llegó al catálogo (al arrancar la lista de la campaña llega antes que los productos:
    // el cartel salía sin productos y, como la firma no cambiaba, se quedaba así)
    var sel = seleccion().filter(function(x){ return !!prod(x.id); }).slice(0, 3), f = firma + '|' + sel.length + '|' + (movil() ? 'm' : 'p') + '|' + hoyAR();
    var pr = $('xmPromo');
    if (!sel.length) { if (pr && pr.parentNode) pr.parentNode.removeChild(pr); firmaPromo = ''; return; }
    // En el celular el cartel de envío gratis (#envioPromo, index.html) se pone justo arriba de las categorías cada 500 ms:
    // el de Navidad va arriba de ese cartel. Si los dos querían quedar pegados a las categorías se movían uno al otro sin parar
    // (la página saltaba y no dejaba bajar).
    var ep = $('envioPromo'), dest = (ep && ep.parentNode === rects.parentNode && ep.nextElementSibling === rects) ? ep : rects;
    if (pr && f === firmaPromo) { if (pr.nextElementSibling !== dest) dest.parentNode.insertBefore(pr, dest); return; }
    firmaPromo = f;
    if (!pr) { pr = document.createElement('section'); pr.id = 'xmPromo'; pr.setAttribute('aria-label', 'Ofertas de Navidad'); }
    var tiles = ''; for (var i = 0; i < sel.length; i++) tiles += ofHTML(sel[i]);
    pr.innerHTML = '<div class="xm-duende" style="--d:-2s">' + A.duende('verde') + '</div>'
      + '<div class="xm-casca" style="--d:-1s">' + A.cascanueces('verde') + '</div>'
      + '<div class="xm-pm"><div class="xm-pm-nieve"></div><div class="xm-casca xm-casca-m" style="--d:-1s">' + A.cascanueces('verde') + '</div>'
      + '<div class="xm-pm-tx"><span class="xm-pm-k">Todos los días, ofertas nuevas · hasta Navidad</span>'
      + '<h2>Ofertas de <em>Navidad</em></h2>'
      + '<p class="xm-pm-p">' + textoDia() + '</p>'
      + '<span class="xm-cdw"><span class="in" data-xmcd2="1"></span></span>'
      + '<button type="button" class="xm-btn" id="xmIrArbol">Ver el árbol de ofertas <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>'
      + '<div class="xm-pm-ofs">' + tiles + '</div>'
      + calHTML() + '</div>';
    dest.parentNode.insertBefore(pr, dest);
    var b = $('xmIrArbol'); if (b) b.onclick = irNavidad;
    tic();
  }

  // ── pestaña Navidad: el árbol ───────────────────────────────────────────────────────────────
  function escena(){
    var lc = $('listContainer'); if (!lc || !lc.parentNode) return;
    var sel = seleccion(), m = movil(), W = document.documentElement.clientWidth || window.innerWidth || 1200;
    var f = firma + '|' + W + '|' + (m ? 'm' : 'p');
    var es = $('xmEscena');
    if (es && f === firmaEscena) { if (es.style.display === 'none') es.style.display = ''; var cab0 = $('xmListaCab'); if (cab0) cab0.style.display = ''; tic(); return; }
    firmaEscena = f;
    if (!es) { es = document.createElement('section'); es.id = 'xmEscena'; es.setAttribute('aria-label', 'Árbol de ofertas de Navidad'); lc.parentNode.insertBefore(es, lc); }
    es.style.display = ''; es.className = 'xm-cam xm-rea'; escenaP(es, sel.slice(0, 9), m, W);
    listaCab(es, lc); tic();
  }
  function listaCab(es, lc){
    var cab = $('xmListaCab'); if (!cab) { cab = document.createElement('div'); cab.id = 'xmListaCab'; lc.parentNode.insertBefore(cab, lc); }
    cab.style.display = '';
    cab.innerHTML = '<h3>Todas las ofertas de Navidad</h3><p>Los mismos precios del árbol, en lista. Sumá lo que quieras a tu pedido.</p>';
    if (es.nextElementSibling !== cab) lc.parentNode.insertBefore(cab, lc);
  }

  var _pinta = 0;
  // ── el árbol: de cerca. El pino cortado y con zoom (ramas grandes, con adornos metidos en el follaje) y la base bien armada:
  //    tronco con corteza, falda de terciopelo y piso de madera en perspectiva, todo pintado en lienzos ────────────────────────
  var ORO_T = ['#8f6a1c', '#ffe9a6', '#a57a20'];
  function cBola(c, x, y, r, col, op){ op = op || {}; var tp = op.tapa || ORO_T; c.save();
    c.strokeStyle = op.hilo || 'rgba(240,213,140,.85)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y - r * 1.9); c.lineTo(x, y - r - 3); c.stroke();
    var gt = c.createLinearGradient(x - r * 0.26, 0, x + r * 0.26, 0); gt.addColorStop(0, tp[0]); gt.addColorStop(0.45, tp[1]); gt.addColorStop(1, tp[2]);
    c.fillStyle = gt; c.fillRect(x - r * 0.24, y - r - r * 0.2, r * 0.48, r * 0.3);
    c.shadowColor = 'rgba(0,0,0,.62)'; c.shadowBlur = r * 0.7; c.shadowOffsetY = r * 0.3;
    var ge = c.createRadialGradient(x - r * 0.34, y - r * 0.38, r * 0.04, x, y, r); ge.addColorStop(0, col[0]); ge.addColorStop(0.42, col[1]); ge.addColorStop(0.86, col[2]); ge.addColorStop(1, col[3]);
    c.fillStyle = ge; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.fillStyle = op.mate ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.88)'; c.beginPath(); c.ellipse(x - r * 0.36, y - r * 0.44, r * (op.mate ? 0.34 : 0.24), r * (op.mate ? 0.2 : 0.12), -0.6, 0, 6.2832); c.fill();
    c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.clip();
    if (op.banda) { var gb = c.createLinearGradient(0, y - r * 0.24, 0, y + r * 0.24); gb.addColorStop(0, 'rgba(255,255,255,0)'); gb.addColorStop(0.2, op.banda); gb.addColorStop(0.8, op.banda); gb.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gb; c.fillRect(x - r, y - r * 0.24, 2 * r, r * 0.48); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x - r, y + r * 0.18, 2 * r, 1.2); c.fillRect(x - r, y - r * 0.2, 2 * r, 1.2); } var gr = c.createRadialGradient(x + r * 0.3, y + r * 0.55, 0, x + r * 0.3, y + r * 0.55, r * 0.65); gr.addColorStop(0, 'rgba(255,225,170,.42)'); gr.addColorStop(1, 'rgba(255,225,170,0)');
    c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
  function cPina(c, x, y, h){ var w = h * 0.58, filas = 8, i, j; c.save();
    c.strokeStyle = '#3a2413'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y - h * 0.22); c.lineTo(x, y + 2); c.stroke();
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = h * 0.22; c.shadowOffsetY = h * 0.1; c.fillStyle = '#2e1b0d'; c.beginPath(); c.ellipse(x, y + h * 0.5, w * 0.46, h * 0.5, 0, 0, 6.2832); c.fill();
    c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    for (i = filas - 1; i >= 0; i--) { var t = (i + 0.5) / filas, yy = y + t * h, an = w * 0.5 * Math.pow(Math.sin(Math.PI * (0.1 + 0.86 * t)), 0.75), n = Math.max(1, Math.round(an * 2 / (h * 0.15)));
      for (j = 0; j < n; j++) { var u = n === 1 ? 0 : -1 + 2 * j / (n - 1), sx = x + u * an * 0.86 + (i % 2 ? h * 0.03 : -h * 0.03), sw = h * 0.105, sh = h * 0.1;
        var gg = c.createLinearGradient(0, yy - sh, 0, yy + sh * 1.3); gg.addColorStop(0, '#4a2e17'); gg.addColorStop(0.65, '#8a5f36'); gg.addColorStop(1, '#cfa26a');
        c.fillStyle = gg; c.beginPath(); c.moveTo(sx - sw, yy - sh * 0.5); c.quadraticCurveTo(sx, yy + sh * 1.7, sx + sw, yy - sh * 0.5); c.quadraticCurveTo(sx, yy - sh * 1.1, sx - sw, yy - sh * 0.5); c.fill();
        c.strokeStyle = 'rgba(255,250,240,.5)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(sx - sw * 0.55, yy + sh * 0.42); c.quadraticCurveTo(sx, yy + sh * 1.05, sx + sw * 0.55, yy + sh * 0.42); c.stroke(); } }
    c.restore(); }
  function cBayas(c, x, y, r){ var P = [[0, 0], [1.55, 0.5], [-1.35, 0.9], [0.35, 1.75], [-0.6, -1.25]], i; c.save();
    for (i = 0; i < 2; i++) { c.save(); c.translate(x, y - r * 1.6); c.rotate(i ? 0.75 : -0.85); var gl = c.createLinearGradient(0, -r * 2.6, 0, 0); gl.addColorStop(0, '#2fa36b'); gl.addColorStop(1, '#0b5a37');
      c.fillStyle = gl; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 1.5, -r * 1.5, 0, -r * 3.2); c.quadraticCurveTo(-r * 1.5, -r * 1.5, 0, 0); c.fill(); c.restore(); }
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = r * 0.8; c.shadowOffsetY = r * 0.3;
    for (i = 0; i < P.length; i++) { var bx = x + P[i][0] * r, by = y + P[i][1] * r, ge = c.createRadialGradient(bx - r * 0.3, by - r * 0.35, r * 0.05, bx, by, r); ge.addColorStop(0, '#ff9aa1'); ge.addColorStop(0.45, '#d6212f'); ge.addColorStop(1, '#6f0812');
      c.fillStyle = ge; c.beginPath(); c.arc(bx, by, r, 0, 6.2832); c.fill(); }
    c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.85)';
    for (i = 0; i < P.length; i++) { c.beginPath(); c.arc(x + P[i][0] * r - r * 0.32, y + P[i][1] * r - r * 0.36, r * 0.2, 0, 6.2832); c.fill(); }
    c.restore(); }
  function cMono(c, x, y, w, c1, c2, c3){ if (typeof Path2D === 'undefined') return; c.save(); c.translate(x - w / 2, y - w * 0.3); c.scale(w / 120, w / 120);
    var gg = c.createLinearGradient(0, 0, 0, 74); gg.addColorStop(0, c3); gg.addColorStop(0.5, c1); gg.addColorStop(1, c2);
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.fillStyle = c2; c.fill(new Path2D('M55 38 L32 82 L45 74 L52 86 L62 42 Z M65 38 L88 82 L75 74 L68 86 L58 42 Z'));
    c.fillStyle = gg; c.fill(new Path2D('M58 36 C40 6 8 0 5 22 C3 44 36 48 58 40 Z M62 36 C80 6 112 0 115 22 C117 44 84 48 62 40 Z')); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.globalAlpha = 0.6; c.fillStyle = c2; c.fill(new Path2D('M54 35 C42 19 22 15 18 25 C16 34 36 38 54 37 Z M66 35 C78 19 98 15 102 25 C104 34 84 38 66 37 Z')); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(new Path2D('M13 16 C22 7 36 9 46 18 M107 16 C98 7 84 9 74 18'));
    c.fillStyle = gg; c.fill(new Path2D('M56 26 H64 A7 7 0 0 1 71 33 V39 A7 7 0 0 1 64 46 H56 A7 7 0 0 1 49 39 V33 A7 7 0 0 1 56 26 Z')); c.restore(); }
  function cBaston(c, x, y, h){ if (typeof Path2D === 'undefined') return; c.save(); c.translate(x - h * 0.2, y); c.scale(h / 46, h / 46); var pa = new Path2D('M0 44 V10 a9 9 0 0 1 18 0 v5');
    c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 7; c.shadowOffsetY = 4; c.strokeStyle = '#fffdf7'; c.lineWidth = 8; c.stroke(pa); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.lineCap = 'butt'; c.setLineDash([5, 6]); c.strokeStyle = '#d6212f'; c.lineWidth = 8; c.stroke(pa); c.setLineDash([]);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.8; c.lineCap = 'round'; c.translate(-2, 0); c.stroke(pa); c.restore(); }
  function cPerlas(c, x0, y0, x1, y1, caida, r, cols){ cols = cols || ['rgba(2,10,6,.5)', '#e2a932', '#fff4cf']; var d = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = Math.max(4, Math.round(d / (r * 2.5))), pass, i;
    for (pass = 0; pass < 3; pass++) { c.fillStyle = cols[pass]; c.beginPath();
      for (i = 0; i <= n; i++) { var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + caida * 4 * t * (1 - t), rr = r * (pass === 2 ? 0.36 : 1), ox = pass === 2 ? -r * 0.3 : 0, oy = pass === 0 ? r * 0.8 : pass === 2 ? -r * 0.3 : 0;
        c.moveTo(x + ox + rr, y + oy); c.arc(x + ox, y + oy, rr, 0, 6.2832); }
      c.fill(); } }
  // ══ LAS 5 OPCIONES DEL ÁRBOL (Ger, 2026-12-06: "5 opciones buenas, de calidad y distintas") ══════════════════════════════
  // La composición es siempre la misma (pino cortado y de cerca, tronco, base llena de perfumes). Lo que cambia sale de un TEMA:
  // hojas (colores, forma de la aguja, nieve), adornos pintados, guirnaldas, luces, pared, piso, pie del árbol, regalos de adorno y
  // moños. Lo que va por CSS (bolitas, regalos con producto, cartel) cuelga de la clase xm-o1…xm-o5 de #xmEscena.
  function cHilo(c, x, y0, y1, col){ c.strokeStyle = col || 'rgba(240,213,140,.85)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); }
  function cEstrella(c, x, y, r, col, hc){ var i, P = [], a; c.save(); cHilo(c, x, y - r * 2.1, y - r * 0.9, hc);
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; var rr = i % 2 ? r * 0.44 : r; P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = r * 0.5; c.shadowOffsetY = r * 0.22; c.fillStyle = col[1]; c.beginPath(); for (i = 0; i < 10; i++) c[i ? 'lineTo' : 'moveTo'](P[i][0], P[i][1]); c.closePath(); c.fill();
    c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    for (i = 0; i < 10; i += 2) { var p = P[i], a1 = P[(i + 9) % 10], b1 = P[(i + 1) % 10];
      c.fillStyle = col[0]; c.beginPath(); c.moveTo(x, y); c.lineTo(a1[0], a1[1]); c.lineTo(p[0], p[1]); c.closePath(); c.fill();
      c.fillStyle = col[2]; c.beginPath(); c.moveTo(x, y); c.lineTo(p[0], p[1]); c.lineTo(b1[0], b1[1]); c.closePath(); c.fill(); }
    c.restore(); }
  function cCopo(c, x, y, r, col, hc){ var i, k, t; c.save(); cHilo(c, x, y - r * 2.1, y - r, hc); c.translate(x, y + r * 0.12); c.lineCap = 'round'; c.lineJoin = 'round';
    for (k = 0; k < 2; k++) { if (k) c.translate(0, -r * 0.12); c.strokeStyle = k ? col : 'rgba(0,0,0,.5)'; c.lineWidth = r * (k ? 0.13 : 0.17); c.beginPath();
      for (i = 0; i < 6; i++) { var a = i * Math.PI / 3 + Math.PI / 6, co = Math.cos(a), si = Math.sin(a); c.moveTo(0, 0); c.lineTo(co * r, si * r);
        for (t = 0.45; t < 0.9; t += 0.27) { var bx = co * r * t, by = si * r * t, l = r * 0.34 * (1.15 - t); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + 1) * l, by + Math.sin(a + 1) * l); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - 1) * l, by + Math.sin(a - 1) * l); } }
      c.stroke(); }
    c.fillStyle = col; c.beginPath(); c.arc(0, 0, r * 0.14, 0, 6.2832); c.fill(); c.restore(); }
  function cCorazon(c, x, y, r, col, hc){ c.save(); cHilo(c, x, y - r * 2, y - r * 0.4, hc); c.translate(x, y); c.scale(r / 10, r / 10);
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 5; c.shadowOffsetY = 2.5; var g = c.createLinearGradient(-8, -8, 8, 9); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-14, -1, -9, -11, 0, -4.5); c.bezierCurveTo(9, -11, 14, -1, 0, 9); c.closePath(); c.fill();
    c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6.5, -3.5); c.quadraticCurveTo(-6, -7, -3, -7); c.stroke(); c.restore(); }
  function cNaranja(c, x, y, r, hc){ var i; c.save(); cHilo(c, x, y - r * 2.1, y - r * 0.9, hc || '#c9a67a');
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = r * 0.45; c.shadowOffsetY = r * 0.2; c.fillStyle = '#b8560d'; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.fillStyle = '#f6d9a2'; c.beginPath(); c.arc(x, y, r * 0.88, 0, 6.2832); c.fill();
    var g = c.createRadialGradient(x, y, r * 0.1, x, y, r * 0.86); g.addColorStop(0, '#ffcf73'); g.addColorStop(0.75, '#f29a2a'); g.addColorStop(1, '#e07d14'); c.fillStyle = g;
    for (i = 0; i < 9; i++) { var a = i * 6.2832 / 9, a2 = a + 6.2832 / 9 - 0.14; c.beginPath(); c.moveTo(x + Math.cos(a + 0.35) * r * 0.14, y + Math.sin(a + 0.35) * r * 0.14); c.arc(x, y, r * 0.8, a + 0.07, a2); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(255,244,210,.6)'; c.lineWidth = 1.1; c.beginPath(); c.arc(x - r * 0.08, y - r * 0.1, r * 0.6, 3.5, 4.9); c.stroke();
    c.strokeStyle = '#8f3f08'; c.lineWidth = Math.max(1, r * 0.08); c.beginPath(); c.arc(x, y, r * 0.96, 0, 6.2832); c.stroke(); c.restore(); }
  function cGota(c, x, y, h, col, hc){ var w = h * 0.34; c.save(); cHilo(c, x, y - h * 0.55, y, hc); c.translate(x, y);
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = h * 0.14; c.shadowOffsetY = h * 0.06; var g = c.createLinearGradient(-w, 0, w, h); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[2]);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h * 0.3); c.lineTo(0, h); c.lineTo(-w, h * 0.3); c.closePath(); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-w, h * 0.3); c.lineTo(0, h * 0.37); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(0, h); c.lineTo(w, h * 0.3); c.lineTo(0, h * 0.37); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-w, h * 0.3); c.lineTo(0, h * 0.37); c.lineTo(w, h * 0.3); c.moveTo(0, h * 0.37); c.lineTo(0, h); c.stroke(); c.restore(); }
  // tela escocesa (para cintas): un cuadradito que se repite
  var _tartan = null;
  function tartan(c){ if (!_tartan) { var p = document.createElement('canvas'), q; p.width = p.height = 32; q = p.getContext('2d');
      q.fillStyle = '#b3121f'; q.fillRect(0, 0, 32, 32); q.fillStyle = 'rgba(8,60,32,.78)'; q.fillRect(0, 0, 12, 32); q.fillRect(0, 0, 32, 12); q.fillStyle = 'rgba(6,26,14,.85)'; q.fillRect(0, 0, 12, 12);
      q.fillStyle = 'rgba(255,225,130,.9)'; q.fillRect(21, 0, 1.6, 32); q.fillRect(0, 21, 32, 1.6); q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(5.5, 0, 1, 32); q.fillRect(0, 5.5, 32, 1); _tartan = p; }
    try { return c.createPattern(_tartan, 'repeat'); } catch (e) { return '#b3121f'; } }
  // cinta ancha que cruza el árbol colgando de lado a lado: sombra, tela (con brillo de raso o con dibujo) y los dos bordes
  function cCinta(c, x0, y0, x1, y1, caida, w, est){ var mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + caida * 2;
    function tr(dy){ c.beginPath(); c.moveTo(x0, y0 + dy); c.quadraticCurveTo(mx, my + dy, x1, y1 + dy); c.stroke(); }
    c.save(); c.lineCap = 'butt'; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = w; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = w * 0.45; tr(w * 0.3); c.shadowColor = 'transparent'; c.shadowBlur = 0;
    if (est.pat) { c.strokeStyle = est.pat; c.lineWidth = w; tr(0); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = w * 0.28; tr(-w * 0.2); c.strokeStyle = 'rgba(0,0,0,.24)'; c.lineWidth = w * 0.22; tr(w * 0.36); }
    else { c.strokeStyle = est.c[2]; c.lineWidth = w; tr(0); c.strokeStyle = est.c[1]; c.lineWidth = w * 0.74; tr(-w * 0.07); c.strokeStyle = est.c[0]; c.lineWidth = w * 0.18; tr(-w * 0.2); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; tr(-w * 0.31); }
    c.strokeStyle = est.b || 'rgba(0,0,0,.34)'; c.lineWidth = 1.3; tr(-w / 2 + 0.6); tr(w / 2 - 0.6); c.restore(); }
  // cintas de lado a lado, en zigzag hacia abajo (dir = para qué lado cae la primera)
  function cintas(c, W, H, m, est, dir){ var w = m ? 18 : 28, paso = m ? 300 : 250, baja = m ? 110 : 190, y, k = 0;
    for (y = m ? 250 : 150; y < H - 40; y += paso, k++) { var d = (k % 2 ? -1 : 1) * dir; cCinta(c, -30, y + (d > 0 ? 0 : baja), W + 30, y + (d > 0 ? baja : 0), m ? 16 : 34, w, est); } }
  // guirnaldas de cuentas, en ondas
  function cuentas(c, W, H, m, cols, r){ var yg = 0, k;
    for (var gyy = m ? 330 : 300; gyy < H - 60; gyy += (m ? 330 : 290), yg++) { var n3 = m ? 2 : 3, an3 = W / n3;
      for (k = 0; k < n3; k++) cPerlas(c, k * an3 - 10, gyy + (yg % 2 ? 20 : -14) + (k % 2 ? 26 : 0), (k + 1) * an3 + 10, gyy + (yg % 2 ? -14 : 20) + (k % 2 ? 0 : 26), m ? 44 : 70, r * (m ? 0.74 : 1), cols); } }
  var B_ROJO = ['#ffb3b8', '#e0222f', '#8e0b17', '#4c040b'], B_ORO = ['#fff5cf', '#f0bf4a', '#a8770f', '#5e3d03'], B_BURD = ['#f59aa3', '#a3152a', '#5d0716', '#35030b'], B_BLAN = ['#ffffff', '#f3f4f6', '#c6cbd4', '#9098a6'],
    B_PLAT = ['#ffffff', '#d9dee8', '#8e98a8', '#525b6b'], B_CHAM = ['#fffaf0', '#ecd9b4', '#bb9a62', '#7d6030'], B_ROSA = ['#fff0ea', '#eab9a4', '#b9785f', '#74432f'], B_PERL = ['#ffffff', '#f6f1ea', '#d2c9bd', '#9a9082'],
    B_AZUL = ['#9dbcff', '#2447ab', '#0d1f5c', '#050d2e'], B_HIEL = ['#ffffff', '#c4e4f7', '#62a3cc', '#2b5f8a'], B_RMAT = ['#f08a8f', '#c2202c', '#86101a', '#55080f'];
  var MAD3 = ['#ecd0a2', '#c79a60', '#8a5d30'], PLA3 = ['#ffffff', '#cfd6e2', '#7f8a9c'], ORO3 = ['#fff3c2', '#e8b53c', '#94670c'], BLA3 = ['#ffffff', '#eef1f4', '#c5ccd6'];
  var T_PLA = ['#6f7886', '#ffffff', '#8b95a5'], T_ROSA = ['#a86a52', '#ffe3d2', '#c78b70'], T_MAD = ['#6b4526', '#d9b384', '#7d5330'], H_PLA = 'rgba(225,232,242,.9)', H_YUTE = 'rgba(214,180,130,.9)', H_ROJO = 'rgba(214,60,70,.9)';
  var TEMAS = {
    1: { nom: 'Rojo y oro', fondo: '#120807',
      pal: [['#020d08', '#03130c', '#051a10', '#072315'], ['#061b11', '#092b1b', '#0c3622', '#104229'], ['#0b3020', '#104a30', '#15593b', '#1c6c48'], ['#124a34', '#1d704d', '#2b855e', '#4a9f78']],
      int: '#03120b', aguja: { kl: 0.92, kp: 0.82, kw: 1.2 }, nieve: 0,
      luz: ['#ffe2a0', '#fff3d6', '#ffd27a', '#ffe2a0', '#ffc24a', '#ffe2a0', '#ffd27a'], bok: ['#ffd27a', '#fff0c4', '#ff6b74', '#fff0c4', '#ffd27a', '#ffd27a'],
      ad: function(c, k, x, y, r){ if (k === 2 || k === 6) cMono(c, x, y, r * 3.7, '#c2101e', '#6d0610', '#ff7a84'); else if (k === 4) cEstrella(c, x, y + r, r * 1.3, ORO3);
        else cBola(c, x, y + r, r * 1.06, [B_ROJO, B_ORO, 0, B_BURD, 0, B_ORO, 0, B_ROJO][k], k === 5 ? { banda: 'rgba(255,255,255,.5)' } : null); },
      guir: function(c, W, H, m){ cintas(c, W, H, m, { c: ['#fff3c2', '#e8b53c', '#9a6c10'], b: 'rgba(110,70,6,.7)' }, 1); },
      mono: [['#f0c04a', '#a8770f', '#fff1bd'], ['#f0c04a', '#a8770f', '#fff1bd'], ['#d6212f', '#8a0c18', '#ff8a92'], ['#f0c04a', '#a8770f', '#fff1bd'], ['#d6212f', '#8a0c18', '#ff8a92']],
      rg: [['#b3121f', '#f0c04a', '#6d0610'], ['#0f6b43', '#f0c04a', '#06331f', { pat: 'rayas', pc: '#12804f' }], ['#e2a932', '#b3121f', '#8f5f08', { pat: 'lunares', pc: '#fff3c2' }], ['#7d0f1c', '#f0c04a', '#4c040b', { pat: 'rayas', pc: '#a3152a' }], ['#0b5a37', '#d6212f', '#06331f'], ['#f0c04a', '#0f6b43', '#8f5f08', { pat: 'copos', pc: '#fff6d2' }]],
      base: { pared: ['#0d0605', '#30130f'], brillo: '255,178,96', zoc: ['#5a2f1a', '#3d1f12', '#1c0d07'], piso: ['#1f0f07', '#4f2e17', '#80532a'], tO: '14,6,2', tC: '255,205,150', charco: '255,190,110', vin: '8,3,1', muro: 'paneles',
        pie: 'falda', falda: { g: ['#d2202e', '#a3121e', '#5d0710'], s: '#5a060e', pl: '40,2,6', br: '255,150,150', borde: 'cordon', bc: ['#8f6a1c', '#ffe9a6', '#c9962c'] } } }
  };
  function pintarPino(cv, W, H, m, g, luces){
    if (!cv || !cv.getContext) return; var id = ++_pinta, lite = document.documentElement.classList.contains('lite');
    var dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, m ? 2 : 1.5), CH = H + (g.bajo ? Math.max(150, Math.round(g.bajo - (H - g.yB))) : 150);
    cv.width = Math.round(W * dpr); cv.height = Math.round(CH * dpr); cv.style.width = W + 'px'; cv.style.height = CH + 'px';
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = 'round';
    var s = 20261224; function rnd(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    var ZM = g.zoom || 1, cx = g.cx, sc = (m ? 0.78 : 1) * ZM;
    function yInf(x){ var u0 = (x - cx) / (W / 2); return g.yB + (g.arco || 0) * u0 * u0; }
    var ENT = g.apex != null;
    function hw(y){ var yy = Math.min(y, g.yB); return ENT ? Math.max(3, (yy - g.apex) * g.sl) : g.hwT + g.sl * yy; }
    // ramita: se dibuja una vez por tono y después se estampa miles de veces
    var PAL = g.pal || [['#03110b', '#04160f', '#061e14', '#08281a'], ['#071f14', '#0a3120', '#0d3c27', '#11482f'], ['#0c3423', '#125236', '#176142', '#1f744f'], ['#13503a', '#207a55', '#2f8d65', '#52a580']];
    var AG = g.aguja || {}, KL = AG.kl || 1, KP = AG.kp || 1, KW = AG.kw || 1.15, RAM = AG.ram || 16, KR = AG.kr || 1, INT = g.int || '#04160f', SOM = g.som || '2,10,7', NV = g.nieve || 0, NS = g.nsom || '16,40,56';
    function ramita(pal){ var k = dpr * Math.min(ZM, 1.5), sp = document.createElement('canvas'); sp.width = Math.round(190 * k); sp.height = Math.round(110 * k); var q = sp.getContext('2d'); q.setTransform(k, 0, 0, k, 10 * k, 55 * k); q.lineCap = 'round';
      var seg = [[], [], []], ram = [], x, sd, n, d, a, l, nl, i2;
      function ag(x0, y0, an, ln){ var ci = Math.floor(rnd() * 3); seg[ci].push(x0, y0, x0 + Math.cos(an) * ln, y0 + Math.sin(an) * ln); }
      for (x = 14; x < 140; x += RAM) for (sd = -1; sd <= 1; sd += 2) { a = sd * (0.5 + rnd() * 0.22); l = ((160 - x) * 0.42 + 8) * KR; n = Math.floor(l / (2.4 * KP));
        for (i2 = 1; i2 <= n; i2++) { d = i2 * 2.4 * KP; nl = (4.5 + rnd() * 5) * (1 - 0.3 * i2 / n) * KL; ag(x + Math.cos(a) * d, Math.sin(a) * d, a + 0.6 + rnd() * 0.35, nl); ag(x + Math.cos(a) * d, Math.sin(a) * d, a - 0.6 - rnd() * 0.35, nl); }
        ram.push(x, 0, x + Math.cos(a) * l, Math.sin(a) * l); }
      for (x = 2; x < 160; x += 2.2 * KP) { nl = (7.5 + rnd() * 6) * (1 - 0.35 * x / 160) * KL; ag(x, 0, 0.55 + rnd() * 0.4, nl); ag(x, 0, -0.55 - rnd() * 0.4, nl); }
      q.strokeStyle = pal[0]; q.lineWidth = 1.3; q.beginPath(); q.moveTo(0, 0); q.lineTo(160, 0); for (i2 = 0; i2 < ram.length; i2 += 4) { q.moveTo(ram[i2], ram[i2 + 1]); q.lineTo(ram[i2 + 2], ram[i2 + 3]); } q.stroke();
      for (var ci = 0; ci < 3; ci++) { q.strokeStyle = pal[ci + 1]; q.lineWidth = KW; q.beginPath(); var sg = seg[ci]; for (i2 = 0; i2 < sg.length; i2 += 4) { q.moveTo(sg[i2], sg[i2 + 1]); q.lineTo(sg[i2 + 2], sg[i2 + 3]); } q.stroke(); }
      return sp; }
    var SP = [ramita(PAL[0]), ramita(PAL[1]), ramita(PAL[2]), ramita(PAL[3])];
    function sello(x, y, an, largo, niv){ var e = largo / 160, co = Math.cos(an) * e, si = Math.sin(an) * e, fl = rnd() < 0.5 ? -1 : 1;
      c.setTransform(dpr * co, dpr * si, -dpr * si * fl, dpr * co * fl, dpr * x, dpr * y); c.drawImage(SP[niv], -10, -55, 190, 110); }
    // sombra del interior, para que entre rama y rama no se vea el cielo
    var yTop = ENT ? g.apex + 26 : -30, ex = ENT ? 10 : (m ? 40 : 90);
    var y;
    c.save(); c.shadowColor = INT; c.shadowBlur = ENT ? 24 : 40; c.fillStyle = INT; c.beginPath();
    if (g.arco) { c.moveTo(-60, -40); c.lineTo(W + 60, -40); for (var xa = W + 60; xa >= -60; xa -= 40) c.lineTo(xa, yInf(xa) - 70); }
    else { c.moveTo(cx - hw(yTop) * 0.9, yTop);
      for (y = yTop; y <= g.yB + 30; y += 30) c.lineTo(cx + hw(y) * 0.96 + ex, y);
      c.lineTo(cx + hw(g.yB) * 0.9, g.yB + 120); c.lineTo(cx - hw(g.yB) * 0.9, g.yB + 120);
      for (y = g.yB + 30; y >= yTop; y -= 30) c.lineTo(cx - hw(y) * 0.96 - ex, y); }
    c.closePath(); c.fill(); c.restore();
    // ramas: de abajo hacia arriba, cada fila tapa el arranque de la de abajo. En el árbol entero se achican hacia la punta.
    var R = [], fy = (m ? 40 : 46) * (lite ? 1.3 : 1) * ZM, fx = (m ? 50 : 66) * (lite ? 1.3 : 1) * ZM, fila = 0, tope = ENT ? g.apex + 4 : -230 * sc, by = g.yB + (g.arco || 0);
    while (by > tope) { var ancho = hw(by), fl2 = [], e = ENT ? Math.max(0.24, Math.min(1, ancho / (185 * sc))) : 1, fxe = fx * Math.max(0.42, e), xs = [], bx;
      if (ENT && ancho < fxe * 1.2) xs = [-ancho * 0.7, 0, ancho * 0.7]; else for (bx = -ancho + (fila % 2 ? fxe * 0.5 : 0); bx <= ancho; bx += fxe) xs.push(bx);
      for (var xi = 0; xi < xs.length; xi++) { var x0 = cx + xs[xi] + (rnd() - 0.5) * fxe * 0.6, u = Math.max(-1, Math.min(1, (x0 - cx) / Math.max(ancho, 1)));
        if (x0 < -260 * ZM || x0 > W + 260 * ZM || (g.arco && by > yInf(x0) + 6)) { rnd(); rnd(); continue; }
        fl2.push({ x: x0, y: by + (rnd() - 0.5) * fy * 0.6 * e, a: u * 1.12 + (rnd() - 0.5) * 0.22, L: (150 + rnd() * 75) * sc * e * (1 + 0.42 * Math.abs(u)) * ((g.arco ? by > yInf(x0) - fy * 1.7 : fila < 2) ? 0.62 + rnd() * 0.5 : 1), u: u, e: e }); }   // las dos filas de abajo, desparejas
      fl2.sort(function(p, q2){ return Math.abs(q2.u) - Math.abs(p.u); });   // las del borde primero: las del frente quedan encima
      for (var k = 0; k < fl2.length; k++) R.push(fl2[k]);
      by -= fy * Math.max(0.4, e); fila++; }
    // de cerca: un fleco de ramas más claras a lo largo del borde de abajo, para que el follaje termine parejo y no en una sombra
    if (g.arco) { for (var xf = -120; xf < W + 120; xf += fx * 0.5) { var uf = Math.max(-1, Math.min(1, (xf - cx) / hw(g.yB)));
        R.push({ x: xf + (rnd() - 0.5) * fx * 0.5, y: yInf(xf) - 30 - rnd() * 70, a: uf * 1.12 + (rnd() - 0.5) * 0.3, L: (150 + rnd() * 75) * sc * (0.55 + rnd() * 0.5), u: uf, e: 1, cl: 0.14 }); } }
    function rama(b){ var dx = Math.sin(b.a), dy = Math.cos(b.a), x1 = b.x + dx * b.L, y1 = b.y + dy * b.L, qx = (b.x + x1) / 2 + dx * b.L * 0.1, qy = (b.y + y1) / 2 - b.L * 0.13;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.strokeStyle = 'rgba(' + SOM + ',.26)'; c.lineWidth = b.L * 0.5; c.beginPath(); c.moveTo(b.x, b.y + 18); c.quadraticCurveTo(qx, qy + 22, x1, y1 + 14); c.stroke();
      var n = Math.max(2, Math.round(b.L / (33 * sc * b.e)));
      for (var q = 0; q <= n; q++) { var t = q / n, it = 1 - t, px = it * it * b.x + 2 * it * t * qx + t * t * x1, py = it * it * b.y + 2 * it * t * qy + t * t * y1;
        var th = Math.atan2(2 * it * (qy - b.y) + 2 * t * (y1 - qy), 2 * it * (qx - b.x) + 2 * t * (x1 - qx));
        for (var sd = -1; sd <= 1; sd += 2) { var lum = 0.12 + (b.cl || 0) + 0.62 * t + rnd() * 0.2 - 0.1 * Math.abs(b.u) + (sd * b.u < 0 ? 0.05 : 0) + (b.u < 0 ? 0.04 : 0);
          sello(px, py, th + sd * (0.48 + rnd() * 0.3) * (1 - 0.4 * t), (150 - 50 * t) * sc * b.e * (0.85 + rnd() * 0.3), lum < 0.34 ? 0 : lum < 0.58 ? 1 : lum < 0.84 ? 2 : 3); } }
      sello(x1 - dx * 30 * sc * b.e, y1 - dy * 30 * sc * b.e, Math.atan2(y1 - qy, x1 - qx), 128 * sc * b.e, rnd() < 0.4 ? 3 : 2);
      // nieve apoyada sobre la rama: montoncitos blancos con su sombra, inclinados hacia afuera
      if (NV && !b.cl && b.L < 255 * sc && Math.abs(b.u) > 0.12 && rnd() < NV) { c.setTransform(dpr, 0, 0, dpr, 0, 0); var w0 = Math.max(4, Math.min(9 * sc, b.L * 0.024)) * (0.75 + rnd() * 0.5), d1 = 5 + rnd() * 12, d2 = 12 + rnd() * 26, ta = 0.22 + rnd() * 0.25, ps, q3;
        for (ps = 0; ps < 3; ps++) { var dy2 = ps === 0 ? 2.5 : ps === 1 ? -2 : -2 - w0 * 0.25; c.setLineDash([d1, d2]); c.lineDashOffset = ps === 2 ? d1 * 0.3 : 0;
          c.strokeStyle = ps === 0 ? 'rgba(' + NS + ',.24)' : ps === 1 ? 'rgba(246,251,255,.93)' : 'rgba(255,255,255,.96)'; c.lineWidth = ps === 0 ? w0 * 1.5 : ps === 1 ? w0 : w0 * 0.5; c.beginPath();
          for (q3 = 0; q3 <= 8; q3++) { var t3 = ta + (0.9 - ta) * q3 / 8, i4 = 1 - t3, xx3 = i4 * i4 * b.x + 2 * i4 * t3 * qx + t3 * t3 * x1, yy3 = i4 * i4 * b.y + 2 * i4 * t3 * qy + t3 * t3 * y1 + dy2; if (q3) c.lineTo(xx3, yy3); else c.moveTo(xx3, yy3); }
          c.stroke(); }
        c.setLineDash([]); c.lineDashOffset = 0; } }
    var i = 0, T0 = Date.now();
    function fin(){ c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (ENT) { sello(cx, g.apex + 34 * sc, -1.5708, 64 * sc, 3); c.setTransform(dpr, 0, 0, dpr, 0, 0); }   // la punta
      // guirnaldas de perlas doradas, colgando de lado a lado
      if (g.guir) for (var gi = 0; gi < g.guir.length; gi++) { var gy = g.guir[gi][0], inc = g.guir[gi][1], an = hw(gy) * 0.97, pasoP = m ? 8 : 9.5, np = Math.floor(an * 2 / pasoP), pass;
        for (pass = 0; pass < 3; pass++) { c.fillStyle = pass === 0 ? 'rgba(3,12,8,.45)' : pass === 1 ? '#e2a932' : '#fff4cf'; c.beginPath();
          for (var pi = 0; pi <= np; pi++) { var uu = -1 + 2 * pi / np, xp = cx + uu * an, yp = gy + inc * uu + (m ? 26 : 40) * (1 - uu * uu) * Math.min(1, an / 160);
            if (xp < -8 || xp > W + 8) continue; var rp = (m ? 2.6 : 3.3) * (pass === 2 ? 0.36 : 1), ox = pass === 2 ? -1 : 0, oy = pass === 0 ? 2.4 : pass === 2 ? -1 : 0;
            c.moveTo(xp + ox + rp, yp + oy); c.arc(xp + ox, yp + oy, rp, 0, 6.2832); }
          c.fill(); } }
      if (g.adornos) { try { g.adornos(c, rnd); } catch (e) {} c.setTransform(dpr, 0, 0, dpr, 0, 0); }
      // el resplandor de cada luz sobre las ramas
      c.globalCompositeOperation = 'screen';
      for (var l2 = 0; l2 < luces.length; l2++) { var lz = luces[l2], rr = (m ? 40 : 48) * (ZM > 1 ? 1.25 : 1), gr = c.createRadialGradient(lz[0], lz[1], 0, lz[0], lz[1], rr);
        gr.addColorStop(0, hexA(lz[2], 0.36)); gr.addColorStop(0.35, hexA(lz[2], 0.13)); gr.addColorStop(1, hexA(lz[2], 0));
        c.fillStyle = gr; c.fillRect(lz[0] - rr, lz[1] - rr, rr * 2, rr * 2); }
      c.globalCompositeOperation = 'source-over'; cv.setAttribute('data-listo', '1'); try { window.__xmPinoMs = Date.now() - T0; } catch (e) {} }
    function paso(){ if (id !== _pinta || !document.body.contains(cv)) return; var t0 = Date.now();
      while (i < R.length && Date.now() - t0 < 14) { try { rama(R[i]); } catch (e) {} i++; }
      if (!cv.getAttribute('data-listo')) cv.setAttribute('data-listo', '1');
      if (i < R.length) setTimeout(paso, 0); else { try { fin(); } catch (e) {} } }
    paso();
  }

  // ══ BAJAR POR EL ÁRBOL (2026-12-06, opción 2, pedida por Ger). Todo es árbol: follaje de lado a lado (no se ven los costados ni el
  //    fondo) y al bajar con el scroll se va bajando por el árbol. Un espumillón dorado baja en zigzag y en cada vuelta hay un perfume
  //    (la foto recortada, sin marco) con su etiqueta: marca, nombre, precio tachado, precio y descuento. Con luces por piso y adornos
  //    colgados; al final, el tronco (con cara) y los regalos al pie. Tocar un perfume abre la ficha de siempre. ══
  var XP_PC = [28, 67, 33, 71, 29, 67, 34, 72, 44], XP_M = [29, 71, 29, 71, 29, 71, 29, 71, 29], RO_B = [-7, 6, -4, 8, -6, 5, -8, 7, -3];
  // adornos pintados sobre el pino, por grupo: [tipo, corrimiento x, corrimiento y, tamaño] respecto del centro del grupo (medidas de PC)
  var GRUPOS = [
    [['br', 0, 0, 31], ['es', 96, 30, 21], ['pi', -92, 30, 56], ['bo', 34, 108, 23]],
    [['bo', 0, 0, 30], ['mo', -102, 34, 92], ['bu', 96, 24, 25], ['ba', -6, 104, 58]],
    [['bu', 0, 0, 31], ['na', 100, 34, 25], ['bw', -98, 44, 25], ['es', 14, 112, 19]],
    [['mo', 0, 10, 104], ['br', -106, 44, 26], ['bo', 104, 36, 26], ['pi', 10, 96, 50]],
    [['es', 0, 0, 26], ['br', -100, 44, 28], ['pi', 94, 22, 52], ['bw', 16, 110, 23]],
    [['bo', 0, 0, 31], ['na', 104, 44, 25], ['mo', -106, 30, 90], ['ba', 22, 100, 56]],
    [['br', 0, 0, 30], ['bu', -104, 40, 26], ['bw', 102, 30, 25], ['pi', -8, 100, 50]],
    [['bw', 0, 0, 30], ['es', 102, 40, 21], ['br', -104, 34, 27], ['na', 14, 112, 24]],
    [['bo', 0, 0, 29], ['mo', -100, 34, 88], ['bu', 98, 40, 26]]
  ];
  function cAdorno(c, t, x, y, s){
    if (t === 'br' || t === 'bo' || t === 'bu' || t === 'bw') { cHilo(c, x, y - s * 2.5, y - s * 0.95); cBola(c, x, y, s, t === 'br' ? B_ROJO : t === 'bo' ? B_ORO : t === 'bu' ? B_BURD : B_BLAN, t === 'bw' ? { banda: 'rgba(214,33,47,.75)' } : (t === 'bu' ? { banda: 'rgba(255,255,255,.45)' } : null)); }
    else if (t === 'es') cEstrella(c, x, y, s * 1.25, ORO3);
    else if (t === 'na') cNaranja(c, x, y, s);
    else if (t === 'pi') { cHilo(c, x, y - s * 0.9, y - s * 0.4); cPina(c, x, y, s); }
    else if (t === 'mo') cMono(c, x, y, s, '#c2101e', '#6d0610', '#ff7a84');
    else if (t === 'ba') cBaston(c, x, y - s * 0.5, s); }
  // adornos GRANDES colgados a los costados (dibujos, estilo de arte.js): cascanueces, galletas de jengibre y perfumitos.
  // Los perfumitos salen de fotos reales de frascos pasadas a dibujo (navidad/perfumitos/<id>.webp; [id, ancho para 280 de alto]).
  var PERF = [[2558, 124], [2663, 139], [2205, 126], [2388, 150], [2386, 148], [2219, 136], [2624, 317], [2425, 174], [2060, 110], [2070, 180], [2233, 174], [2014, 120]];
  var CG_A = ['cn', 'ga', 'ge', 'cn', 'cv', 'ge', 'ga', 'cv', 'ga'], CG_B = ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'], CG_C = ['ge', 'p', 'p', 'ga', 'p', 'p', 'ga', 'p', 'ge'];
  function cgMed(t, np, k){ var h, w, pf;
    if (t === 'cn' || t === 'cv') { h = 246 * k; w = h * 170 / 400; }
    else if (t === 'ga') { h = 128 * k; w = h * 100 / 112; }
    else if (t === 'ge') { h = 108 * k; w = h; }
    else { pf = PERF[np % PERF.length]; h = Math.min(152 * k, 128 * k * 280 / pf[1]); w = h * pf[1] / 280; }
    return [w, h]; }
  function cgHTML(t, np, x, y, w, h, hl, n){ var in_ = t === 'cn' ? A.cascanueces('rojo') : t === 'cv' ? A.cascanueces('verde') : t === 'ga' ? A.galleta() : t === 'ge' ? A.galletaE()
      : '<img src="navidad/perfumitos/' + PERF[np % PERF.length][0] + '.webp" alt="" loading="lazy" decoding="async">';
    return '<div class="xm-cg2 t-' + (t === 'p' ? 'pf' : t === 'ga' || t === 'ge' ? 'ga' : 'cn') + '" aria-hidden="true" style="left:' + x.toFixed(0) + 'px;top:' + (y - hl).toFixed(0) + 'px;--w:' + w.toFixed(0) + 'px;--hl:' + hl + 'px;--t:' + (5.4 + (n % 4) * 0.8).toFixed(1) + 's;--d:-' + ((n * 1.3) % 6).toFixed(1) + 's"><i class="hl"></i><i class="ar"></i><span class="cu">' + in_ + '</span></div>'; }
  // el espumillón, pintado: un núcleo y miles de hebras doradas (las claras arriba) con su sombra sobre las ramas
  function cEspumillon(c, pts, m, rnd){ var M = [], i, j, px = null, py = null, acum = 0, sep = m ? 2 : 2.4, R = m ? 13 : 19;
    for (i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], dy = (b[1] - a[1]) * 0.55, c1 = [a[0], a[1] + dy], c2 = [b[0], b[1] - dy];
      for (j = 0; j <= 260; j++) { var t = j / 260, u = 1 - t, x = u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], y = u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1];
        if (px === null) { px = x; py = y; continue; } var dx = x - px, dyy = y - py, dl = Math.sqrt(dx * dx + dyy * dyy); if (!dl) continue; acum += dl; px = x; py = y;
        if (acum >= sep) { acum = 0; M.push([x, y, Math.atan2(dx, -dyy)]); } } }
    if (!M.length) return; var k, q;
    function linea(ox, oy){ c.beginPath(); c.moveTo(M[0][0] + ox, M[0][1] + oy); for (k = 1; k < M.length; k++) c.lineTo(M[k][0] + ox, M[k][1] + oy); c.stroke(); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(2,10,6,.30)'; c.lineWidth = R * 1.9; linea(5, 10); c.strokeStyle = 'rgba(2,10,6,.26)'; c.lineWidth = R * 1.2; linea(3, 6);
    c.strokeStyle = '#6f4e0a'; c.lineWidth = R * 0.62; linea(0, 0);
    var PAL = [['#6a4a08', '#8d660f'], ['#b8860b', '#dba62a'], ['#f3c94f', '#ffe9a6'], ['#fff6cf', '#ffffff']], pass, col;
    for (pass = 0; pass < 4; pass++) for (col = 0; col < 2; col++) { c.strokeStyle = PAL[pass][col]; c.lineWidth = pass === 3 ? 0.9 : (1.15 + (pass === 0 ? 0.5 : 0)); c.beginPath();
      for (k = 0; k < M.length; k++) { var n = pass === 3 ? (rnd() < 0.3 ? 1 : 0) : 2;
        for (q = 0; q < n; q++) { var an = M[k][2] + (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 1.9, ln = R * (pass === 0 ? 0.75 + rnd() * 0.55 : pass === 3 ? 0.35 + rnd() * 0.6 : 0.45 + rnd() * 0.72), r0 = rnd() * R * 0.18;
          c.moveTo(M[k][0] + Math.cos(an) * r0, M[k][1] + Math.sin(an) * r0); c.lineTo(M[k][0] + Math.cos(an) * ln, M[k][1] + Math.sin(an) * ln - (pass > 1 ? 1.5 : 0)); } }
      c.stroke(); }
    // destellos
    c.fillStyle = '#fffdf2'; for (k = 40; k < M.length; k += 70 + Math.floor(rnd() * 50)) { var sx = M[k][0] + (rnd() - 0.5) * R, sy = M[k][1] + (rnd() - 0.5) * R, sr = (m ? 5 : 7) * (0.7 + rnd() * 0.7);
      c.beginPath(); c.moveTo(sx, sy - sr); c.lineTo(sx + sr * 0.22, sy - sr * 0.22); c.lineTo(sx + sr, sy); c.lineTo(sx + sr * 0.22, sy + sr * 0.22); c.lineTo(sx, sy + sr); c.lineTo(sx - sr * 0.22, sy + sr * 0.22); c.lineTo(sx - sr, sy); c.lineTo(sx - sr * 0.22, sy - sr * 0.22); c.closePath(); c.fill(); }
    c.restore(); }
  // datos del producto para las postales
  function generoTxt(p){ var g = String(p.genero || ''), f = g.indexOf('♀') >= 0, h = g.indexOf('♂') >= 0; return f && h ? 'Unisex' : f ? 'Femenino' : h ? 'Masculino' : (g ? 'Unisex' : ''); }
  function acordesDe(p, n){ var a = p.acordes, o = []; try { if (typeof a === 'string') a = JSON.parse(a); } catch (e) { a = null; } if (a && a.length) for (var i = 0; i < a.length && o.length < n; i++) { if (a[i] && a[i].nombre) o.push(a[i]); } return o; }
  function datosDe(p, n){ var o = [], i; for (i = 0; i < n.chips.length && i < 2; i++) o.push(n.chips[i]); var ml = parseFloat(p.ml); if (ml > 0 && !/ml/i.test(o.join(' '))) o.push(ml + ' ml'); var g = generoTxt(p); if (g) o.push(g); return o; }
  function notasDe(p){ var t = String(p.notas || ''), o = [], re = /notas?\s+de\s+(salida|coraz[oó]n|fondo)\s*:?/ig, m, ant = null, i0 = 0;
    while ((m = re.exec(t))) { if (ant) o.push([ant, t.slice(i0, m.index)]); ant = m[1]; i0 = re.lastIndex; } if (ant) o.push([ant, t.slice(i0)]);
    for (var i = 0; i < o.length; i++) { o[i][0] = o[i][0].charAt(0).toUpperCase() + o[i][0].slice(1).toLowerCase(); o[i][1] = o[i][1].replace(/^[\s,.;:-]+|[\s,.;:-]+$/g, ''); }
    return o; }
  var SELLO = '<svg viewBox="0 0 44 52" aria-hidden="true"><rect x="3" y="3" width="38" height="46" rx="2" fill="#b3121f"/><rect x="5.5" y="5.5" width="33" height="41" rx="1" fill="none" stroke="#f0c04a" stroke-width=".9"/><path d="M22 13 L30 24 H26 L33 34 H27 L35 43 H9 L17 34 H11 L18 24 H14 Z" fill="#0f6b43" stroke="#fff6d2" stroke-width="1.3" stroke-linejoin="round"/><path d="M22 6.4 l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z" fill="#f0c04a"/></svg>';
  var MATA = '<svg viewBox="0 0 96 44" aria-hidden="true"><circle cx="22" cy="22" r="18.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="22" cy="22" r="13" fill="none" stroke="currentColor" stroke-width="1"/><text x="22" y="20.4" text-anchor="middle" font-size="6" font-weight="700" fill="currentColor" font-family="Georgia,serif">NAVIDAD</text><text x="22" y="28.4" text-anchor="middle" font-size="6.4" font-weight="700" fill="currentColor" font-family="Georgia,serif">' + ANIO + '</text><path d="M44 10 q6 -5 12 0 t12 0 t12 0 t12 0 M44 18 q6 -5 12 0 t12 0 t12 0 t12 0 M44 26 q6 -5 12 0 t12 0 t12 0 t12 0 M44 34 q6 -5 12 0 t12 0 t12 0 t12 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  // cada perfume: la foto recortada + una postal navideña con marca, nombre, EDP / ml / género, precios y el botón para sumarlo.
  // Tocar la postal o la foto abre la postal grande (ficha) con todo; el botón "Agregar" lo suma derecho.
  function btHTML(it, i, x, y, der){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora), dt = datosDe(p, n), ac = acordesDe(p, 3), j, hd = '', ha = '';
    for (j = 0; j < dt.length; j++) hd += '<em>' + esc(dt[j]) + '</em>';
    for (j = 0; j < ac.length; j++) ha += (j ? ' · ' : '') + esc(ac[j].nombre);
    return '<div role="button" tabindex="0" class="xm-bt ' + (der ? 's-r' : 's-l') + '" data-xmid="' + it.id + '" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--ro:' + RO_B[i % 9] + 'deg" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora) + '. Ver más') + '">'
      + '<span class="bo"><img decoding="async" src="navidad/botellas/' + Number(it.id) + '.webp" data-f="' + esc(foto(p)) + '" alt="" onerror="this.onerror=null;this.parentNode.className+=\' foto\';this.src=this.getAttribute(\'data-f\')">'
      + (d ? '<span class="xm-pct">&minus;' + d + '%</span>' : '') + '</span>'
      + '<span class="tg"><span class="in"><span class="est">' + SELLO + '</span><span class="mat">' + MATA + '</span>'
      + '<i class="kk">' + (it.hoy ? 'Oferta de hoy' : 'Oferta de Navidad') + '</i>' + (n.marca ? '<i class="mk">' + esc(n.marca) + '</i>' : '') + '<span class="nm">' + esc(n.nombre) + '</span>'
      + (hd ? '<span class="dt">' + hd + '</span>' : '') + (ha ? '<span class="ac">' + ha + '</span>' : '')
      + '<span class="pr">' + (it.antes > it.ahora ? '<s>' + plata(it.antes) + '</s>' : '') + '<b>' + plata(it.ahora) + '</b></span>'
      + '<button type="button" class="ag" data-xmadd="' + it.id + '" aria-label="Agregar ' + esc(n.nombre) + ' a mi pedido"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>Agregar</span></button>'
      + '</span></span></div>'; }
  function troncoSVG(){
    return '<svg class="xm-trc" viewBox="0 0 200 300" aria-hidden="true"><defs><linearGradient id="xmTrG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b2413"/><stop offset=".22" stop-color="#7a5230"/><stop offset=".5" stop-color="#a87648"/><stop offset=".8" stop-color="#6f4728"/><stop offset="1" stop-color="#2f1c0e"/></linearGradient>'
      + '<linearGradient id="xmTrS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020a06" stop-opacity=".85"/><stop offset=".34" stop-color="#020a06" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="xmBuf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2303c"/><stop offset="1" stop-color="#a3121e"/></linearGradient></defs>'
      + '<path d="M30 -10 H170 V246 Q170 262 184 270 L198 280 Q202 290 190 290 H10 Q-2 290 2 280 L16 270 Q30 262 30 246 Z" fill="url(#xmTrG)"/>'
      + '<path d="M48 -10 Q44 70 50 150 Q54 210 46 262 M66 -10 Q70 60 64 120 M88 20 Q84 110 90 190 Q92 240 86 284 M112 -10 Q116 80 110 160 Q106 220 114 282 M134 10 Q130 90 136 170 M152 -10 Q156 100 150 200 Q148 240 156 270" fill="none" stroke="#2c1a0c" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>'
      + '<path d="M58 30 Q56 90 60 140 M124 40 Q126 100 122 150 M100 200 Q98 240 102 270" fill="none" stroke="#c99866" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>'
      + '<path d="M30 -10 H170 V246 Q170 262 184 270 L198 280 Q202 290 190 290 H10 Q-2 290 2 280 L16 270 Q30 262 30 246 Z" fill="url(#xmTrS)"/>'
      + '<g class="xm-trc-cara"><ellipse cx="76" cy="120" rx="8.5" ry="11" fill="#1c0f06"/><ellipse cx="124" cy="120" rx="8.5" ry="11" fill="#1c0f06"/><circle cx="79" cy="115.5" r="3.2" fill="#fff"/><circle cx="127" cy="115.5" r="3.2" fill="#fff"/>'
      + '<circle cx="58" cy="146" r="11" fill="#e98a78" opacity=".55"/><circle cx="142" cy="146" r="11" fill="#e98a78" opacity=".55"/><path d="M80 146 Q100 170 120 146 Q100 156 80 146 Z" fill="#fff8ee" stroke="#1c0f06" stroke-width="2.4" stroke-linejoin="round"/>'
      + '<path d="M64 100 Q76 92 88 100 M112 100 Q124 92 136 100" fill="none" stroke="#1c0f06" stroke-width="3" stroke-linecap="round"/></g>'
      + '<path d="M22 186 Q100 208 178 186 L180 216 Q100 240 20 216 Z" fill="url(#xmBuf)"/><path d="M22 186 Q100 208 178 186 L178.6 194 Q100 216 21.4 194 Z" fill="#fff" opacity=".18"/>'
      + '<path d="M50 194 l-2 28 M82 201 l-1 28 M114 201 l1 28 M146 194 l2 28" stroke="#fff6e6" stroke-width="6" stroke-linecap="round" opacity=".92"/>'
      + '<path d="M132 212 L150 266 L128 260 L118 274 L108 216 Z" fill="url(#xmBuf)"/><path d="M122 236 l18 -4 M124 252 l14 -3" stroke="#fff6e6" stroke-width="5" stroke-linecap="round" opacity=".92"/></svg>'; }
  var _ioP = null, _parOn = false;
  function parallax(){ if (_parOn) return; _parOn = true; var pend = false;
    function paso(){ pend = false; var es = $('xmEscena'); if (!es || es.className.indexOf('xm-cam') < 0 || es.style.display === 'none') return;
      if (document.documentElement.classList.contains('lite')) return;
      var r = es.getBoundingClientRect(), vh = window.innerHeight || 800; if (r.bottom < -200 || r.top > vh + 200) return;
      var c3 = es.querySelector('.xm-capa3'); if (c3) c3.style.transform = 'translate3d(0,' + (r.top * 0.07).toFixed(1) + 'px,0)'; }
    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
    window.addEventListener('scroll', function(){ if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(paso); } }, { passive: true }); }
  function escenaP(es, items, m, W){
    var n = items.length, k = m ? 0.62 : Math.max(0.78, Math.min(1, W / 1440)), XP = m ? XP_M : XP_PC, ancho = Math.min(W, 1320), i, j, T = TEMAS[1];
    var TOPE = m ? 540 : 530;   // hasta dónde llega el cartel colgado (ahí no van luces ni adornos)
    var top0 = m ? 560 : 590, paso = m ? 300 : 312, Hf = top0 + Math.max(1, n) * paso + (m ? 40 : 60), pie = m ? 330 : 410, H = Hf + pie;
    var BW = m ? 138 : Math.round(256 * k), BH = m ? 166 : Math.round(244 * k), TW = m ? Math.max(150, Math.min(196, Math.round(W - (W / 2 - 0.21 * ancho + BW / 2 + 8) - 8))) : Math.round(304 * Math.max(0.84, k));
    function cx(pp){ return W / 2 + (pp - 50) / 100 * ancho; }
    var P = [], h = '';
    for (i = 0; i < n; i++) P.push([cx(XP[i % 9]), top0 + i * paso + (m ? 96 : 126)]);
    function ocupado(x, y, mx, my){ var q; if (y < TOPE && Math.abs(x - W / 2) < Math.min(330, W * 0.48)) return true;
      for (q = 0; q < P.length; q++) { var der = m ? (q % 2 === 1) : XP[q % 9] > 50, x0 = der ? P[q][0] - BW / 2 - TW - 16 : P[q][0] - BW / 2, x1 = der ? P[q][0] + BW / 2 : P[q][0] + BW / 2 + TW + 16;
        if (x > x0 - mx && x < x1 + mx && Math.abs(y - P[q][1]) < BH / 2 + my) return true; } return false; }
    // adornos grandes colgados a los costados (solo donde hay lugar): uno del lado del perfume y otro en la otra punta
    var CG = [], np = 0, hC = '';
    function cgPon(t, x, y){ var md = cgMed(t, np, m ? 0.56 : k), w = md[0], hh = md[1], hl = m ? 18 : Math.round(26 + (CG.length % 3) * 12), mg = m ? 2 : 16, q, r = [x - w / 2 - 8, y - hl, x + w / 2 + 8, y + hh + 8];
      if (r[0] < 6 || r[2] > W - 6 || r[3] > Hf - (m ? 250 : 330)) return;
      if (r[1] < TOPE && r[2] > W / 2 - Math.min(330, W * 0.48) && r[0] < W / 2 + Math.min(330, W * 0.48)) return;
      for (q = 0; q < P.length; q++) { var der = m ? (q % 2 === 1) : XP[q % 9] > 50, x0 = der ? P[q][0] - BW / 2 - TW - 16 : P[q][0] - BW / 2, x1 = der ? P[q][0] + BW / 2 : P[q][0] + BW / 2 + TW + 16;
        if (r[2] > x0 - 26 && r[0] < x1 + 26 && r[3] > P[q][1] - BH / 2 - mg && r[1] < P[q][1] + BH / 2 + mg) return; }
      for (q = 0; q < CG.length; q++) { if (r[2] > CG[q][0] - 6 && r[0] < CG[q][2] + 6 && r[3] > CG[q][1] - 6 && r[1] < CG[q][3] + 6) return; }
      CG.push(r); hC += cgHTML(t, np, x, y, w, hh, hl, CG.length); if (t === 'p') np++; }
    if (!m && W >= 1000) { for (i = 0; i < n; i++) { var izq = XP[i % 9] < 50;
        cgPon(CG_A[i % 9], P[i][0] + (izq ? -1 : 1) * (BW / 2 + 104 * k), P[i][1] - 150 * k);
        cgPon(CG_B[i % 9], izq ? W - 92 : 92, P[i][1] - 16);
        cgPon(CG_C[i % 9], P[i][0] + (izq ? 1 : -1) * (BW / 2 + TW + 16 + 96 * k), P[i][1] + 34 * k); } }
    if (m) { var CG_M = ['p', 'ga', 'p', 'ge', 'p', 'ga', 'p', 'ge', 'p']; for (i = 0; i < n - 1; i++) cgPon(CG_M[i % 9], cx(i % 2 ? 80 : 20), P[i][1] + BH / 2 + 6 + 18); }
    function cgTapa(x, y, s){ for (var q = 0; q < CG.length; q++) { if (x + s > CG[q][0] && x - s < CG[q][2] && y + s > CG[q][1] && y - s * 2.4 < CG[q][3]) return true; } return false; }
    // el pie: penumbra, tronco y (encima de todo) los regalos
    h += '<div class="xm-pie" style="top:' + Math.round(Hf - 60) + 'px;height:' + (pie + 60) + 'px"></div>';
    var tw = m ? 124 : 176;
    h += '<div class="xm-trw" style="top:' + Math.round(Hf - 40) + 'px;width:' + tw + 'px;margin-left:' + (-tw / 2) + 'px">' + troncoSVG() + '</div>';
    // el pino: se pinta en un lienzo (agujas de verdad), de lado a lado
    h += '<canvas class="xm-pino2" aria-hidden="true"></canvas>';
    // luces: una guirnalda por tramo; cada una deja su resplandor pintado sobre las ramas
    var col = T.luz, nl = 0, Lg = m ? 196 : 290, sag = m ? 30 : 46, sepL = m ? 44 : 56, th = m ? 188 : 226, LZ = [], fila = 0;
    for (var yb = th - 30; yb < Hf - 90; yb += th, fila++) { var y0 = yb - (m ? 84 : 108), des = (fila % 2) * Lg / 2;
      for (var x = -des + sepL / 2; x < W + 10; x += sepL) { var tt = (((x + des) % Lg) + Lg) % Lg / Lg, y = y0 + sag * 4 * tt * (1 - tt); if (x < 4 || x > W - 4 || ocupado(x, y, 14, 12)) continue;
        var cl = col[nl % col.length]; LZ.push([x, y, cl]);
        h += '<i class="xm-luzar" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--c:' + cl + ';--d:-' + ((nl % 5) * 0.62).toFixed(2) + 's"></i>'; nl++; } }
    h += hC;
    // nieve fina que cae por delante
    var sem = 11; function az(){ sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }
    h += '<div class="xm-capa3">'; for (i = 0; i < (m ? 40 : 76); i++) { var r0 = 2 + az() * 4; h += '<i class="xm-np" style="left:' + (az() * 100).toFixed(1) + '%;top:' + (az() * 100).toFixed(1) + '%;width:' + r0.toFixed(1) + 'px;height:' + r0.toFixed(1) + 'px;opacity:' + (0.3 + az() * 0.45).toFixed(2) + '"></i>'; } h += '</div>';
    // los regalos al pie, con volumen, a los lados del tronco
    var RG = T.rg, GP = m ? [[-138, 6, 118, 0], [92, 14, 108, 1], [-64, 50, 86, 2], [150, 60, 76, 5], [-20, 66, 82, 3], [40, 86, 72, 4], [-156, 96, 68, 4], [108, 110, 62, 0], [-92, 116, 60, 1], [2, 128, 58, 5], [56, 140, 50, 2], [-46, 146, 48, 0]]
      : [[-338, -10, 226, 0], [172, 0, 206, 1], [-176, 34, 156, 2], [344, 36, 156, 3], [-484, 62, 132, 4], [484, 78, 122, 5], [-66, 78, 130, 3], [62, 90, 116, 4], [-262, 104, 122, 5], [266, 112, 116, 0], [-4, 136, 96, 1], [-150, 146, 92, 1], [150, 152, 88, 2], [-392, 148, 86, 3], [400, 158, 82, 1], [-80, 174, 70, 5], [84, 180, 66, 0]];
    h += '<div class="xm-regs" style="top:' + Math.round(Hf + (m ? 58 : 62)) + 'px">';
    for (i = 0; i < GP.length; i++) { var gq = GP[i], rr = RG[gq[3] % RG.length]; h += '<div class="xm-rg2" style="left:' + gq[0] + 'px;top:' + gq[1] + 'px;--w:' + gq[2] + 'px;z-index:' + (10 + Math.round(gq[1] + gq[2] * 0.9)) + '">' + A.regalito(rr[0], rr[1], rr[2], gq[0] > 0 ? -1 : 1, rr[3]) + '</div>'; }
    h += '</div>';
    // cartel colgado
    h += '<div class="xm-ptit"><div class="so" style="height:' + (m ? 78 : 92) + 'px"><i></i><i></i></div>'
      + '<div class="tj"><small>Todos los días, ofertas nuevas · hasta Navidad</small><h2>Ofertas de <em>Navidad</em></h2>'
      + '<p class="xp">' + textoDia() + '</p><span class="xm-cdw"><span class="in" data-xmcd2="1"></span></span>'
      + calHTML() + '<p class="ay">Bajá por el árbol siguiendo el espumillón y tocá un perfume para verlo.</p></div></div>';
    for (i = 0; i < n; i++) h += btHTML(items[i], i, P[i][0], P[i][1], m ? (i % 2 === 1) : XP[i % 9] > 50);
    // el piso: nieve donde se apoyan los regalos y se clava el tronco (tapa el pie del tronco, no los regalos)
    h += '<svg class="xm-piso" style="height:' + (m ? 206 : 244) + 'px" viewBox="0 0 1440 244" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="xmNv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4faf7"/><stop offset=".55" stop-color="#e3eeec"/><stop offset="1" stop-color="#eef3f0"/></linearGradient></defs>'
      + '<path d="M0 244 V58 Q180 20 420 40 Q600 54 720 22 Q860 -6 1040 34 Q1260 70 1440 30 V244 Z" fill="#cfe0e2"/><path d="M0 244 V72 Q200 34 430 54 Q610 68 720 38 Q850 10 1030 48 Q1250 84 1440 46 V244 Z" fill="url(#xmNv)"/>'
      + '<path d="M0 244 V196 Q260 164 560 188 Q800 208 1040 184 Q1260 164 1440 190 V244 Z" fill="var(--bg-body,#faf8f4)"/></svg>';
    es.style.height = Math.round(H) + 'px'; es.style.setProperty('--bw', BW + 'px'); es.style.setProperty('--bh', BH + 'px'); es.style.setProperty('--tw', TW + 'px'); es.innerHTML = h;
    // pintar el pino; cuando termina las ramas, encima van el espumillón y los adornos (así quedan con su sombra sobre el follaje)
    var camino = [[W / 2, m ? 262 : 300]].concat(P).concat([[cx(n % 2 ? (m ? 74 : 73) : (m ? 26 : 27)), Hf - (m ? 262 : 330)]]);
    var G = []; for (i = 0; i < n; i++) { var xp = XP[i % 9];
      if (m) G.push([GRUPOS[i % 9], cx(i % 2 ? 27 : 73), P[i][1] + paso * 0.5 - 30, 3]);
      else if (xp === 44) { G.push([GRUPOS[i % 9], cx(14), P[i][1] - 50, 9]); G.push([GRUPOS[(i + 5) % 9], cx(93), P[i][1] - 60, 2]); }
      else G.push([GRUPOS[i % 9], cx(100 - xp + (xp < 50 ? 13 : -13)), P[i][1] - 60, 9]); }
    if (!m && W >= 1100) { var SU = ['br', 'es', 'bo', 'pi', 'bu', 'na', 'bw', 'mo'], ns = 0; for (var yy = 360; yy < Hf - 260; yy += 214, ns++) { var xs = (ns % 2 ? 0.93 + az() * 0.04 : 0.03 + az() * 0.04) * W, ys = yy + az() * 50, tp = SU[ns % SU.length]; if (!ocupado(xs, ys, 50, 50)) G.push([[[tp, 0, 0, tp === 'mo' ? 84 : tp === 'pi' ? 50 : 25]], xs, ys, 1]); } }
    try { pintarPino(es.querySelector('canvas.xm-pino2'), W, Math.round(Hf - 40), m, { cx: W / 2, yB: Hf - (m ? 236 : 304), hwT: W * 0.75 + 220, sl: 0, zoom: m ? 1.12 : 1.25, pal: T.pal, int: T.int, aguja: T.aguja,
      adornos: function(c, rnd){ cEspumillon(c, camino, m, rnd); for (var a = 0; a < G.length; a++) { var g = G[a]; for (var b = 0; b < Math.min(g[3], g[0].length); b++) { var q = g[0][b], qs = (q[0] === 'mo' || q[0] === 'pi' || q[0] === 'ba' ? q[3] * 0.6 : q[3] * 1.15) * (m ? 0.66 : k); if (cgTapa(g[1] + q[1] * k, g[2] + q[2] * k, qs)) continue; try { cAdorno(c, q[0], g[1] + q[1] * k, g[2] + q[2] * k, q[3] * (m ? 0.66 : k)); } catch (e) {} } } } }, LZ); } catch (e) {}
    // cada perfume entra cuando llega a la pantalla
    try { if (_ioP) { _ioP.disconnect(); _ioP = null; }
      var xs2 = es.querySelectorAll('.xm-bt'), quieto = document.documentElement.classList.contains('lite') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (quieto || typeof IntersectionObserver === 'undefined') { for (i = 0; i < xs2.length; i++) xs2[i].classList.add('xm-in'); }
      else { _ioP = new IntersectionObserver(function(en){ for (var q2 = 0; q2 < en.length; q2++) { if (en[q2].isIntersecting) { en[q2].target.classList.add('xm-in'); _ioP.unobserve(en[q2].target); } } }, { threshold: 0.18 });
        for (i = 0; i < xs2.length; i++) _ioP.observe(xs2[i]); parallax(); }
    } catch (e) { try { var xs3 = es.querySelectorAll('.xm-bt'); for (i = 0; i < xs3.length; i++) xs3[i].classList.add('xm-in'); } catch (e2) {} }
  }
  function hexA(h, a){ var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  // tira arriba de las listas de las otras pestañas: lleva al árbol
  function tira(){ var lc = $('listContainer'), t = $('xmTira');
    var va = !enInicio() && !enTab(SLUG) && lc && lc.parentNode && lc.offsetParent !== null && seleccion().length > 0;
    if (!va) { if (t && t.parentNode) t.parentNode.removeChild(t); return; }
    if (!t) { t = document.createElement('button'); t.type = 'button'; t.id = 'xmTira';
      t.innerHTML = '<span class="xm-duende" style="--w:74px;--d:-1s">' + A.duende('rojo') + '</span><span class="tx"><b>Ofertas de Navidad</b><i data-xmcd="1"></i></span><span class="ir">Ver el árbol <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
      t.onclick = irNavidad; }
    if (t.nextElementSibling !== lc) { lc.parentNode.insertBefore(t, lc); tic(); } }
  function ocultarEscena(){ var es = $('xmEscena'); if (es && es.style.display !== 'none') es.style.display = 'none'; var cab = $('xmListaCab'); if (cab && cab.style.display !== 'none') cab.style.display = 'none'; }

  // ── ficha rápida ────────────────────────────────────────────────────────────────────────────
  function itemDe(id){ var s = seleccion(); for (var i = 0; i < s.length; i++) { if (s[i].id === Number(id)) return s[i]; } return null; }
  // desdeAtras = la cerró el botón atrás del celular (el catálogo ya la sacó de su pila de ventanas)
  function cerrarFicha(desdeAtras){ var f = $('xmFicha'); if (!f) return; if (f.parentNode) f.parentNode.removeChild(f);
    if (desdeAtras !== true) { try { if (typeof window._catModalBackDesregistrar === 'function') window._catModalBackDesregistrar('xmFicha'); } catch (e) {} } }
  function ficha(id){
    var it = itemDe(id), p = prod(id); if (!it || !p) return; cerrarFicha();
    var n = nombre(p), d = pct(it.antes, it.ahora), q = 1, max = Math.max(1, p.stock_actual || 1);
    var v = document.createElement('div'); v.id = 'xmFicha'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', n.nombre);
    var dt = datosDe(p, n), ac = acordesDe(p, 6), no = notasDe(p), chips = '', hac = '', hno = '', i;
    for (i = 0; i < dt.length; i++) chips += '<span>' + esc(dt[i]) + '</span>';
    for (i = 0; i < ac.length; i++) hac += '<span><i style="background:' + esc(/^#[0-9a-f]{3,8}$/i.test(ac[i].color || '') ? ac[i].color : '#c9963a') + '"></i>' + esc(ac[i].nombre) + '</span>';
    for (i = 0; i < no.length; i++) { if (no[i][1]) hno += '<div><dt>' + esc(no[i][0]) + '</dt><dd>' + esc(no[i][1]) + '</dd></div>'; }
    if (!hno && p.notas && !no.length) hno = '<div><dt>Notas</dt><dd>' + esc(String(p.notas).slice(0, 260)) + '</dd></div>';
    v.className = 'xm-postal';
    v.innerHTML = '<div class="xm-fi"><div class="po-in"><button type="button" class="xm-fi-x" aria-label="Cerrar">&times;</button>'
      + '<div class="xm-fi-im">' + (d ? '<span class="xm-pct">&minus;' + d + '%</span>' : '') + '<img src="navidad/botellas/' + Number(it.id) + '.webp" data-f="' + esc(foto(p)) + '" alt="" onerror="this.onerror=null;this.parentNode.className+=\' foto\';this.src=this.getAttribute(\'data-f\')"><em class="po-fz">Felices fiestas</em></div>'
      + '<div class="po-tx"><span class="est">' + SELLO + '</span><span class="mat">' + MATA + '</span>'
      + '<span class="xm-fi-k">' + (it.hoy ? 'Oferta de hoy' : 'Oferta de Navidad') + '</span>'
      + (n.marca ? '<div class="xm-fi-br">' + esc(n.marca) + '</div>' : '') + '<h3>' + esc(n.nombre) + '</h3>' + (chips ? '<div class="xm-fi-tg">' + chips + '</div>' : '')
      + (hac ? '<div class="po-ac"><b>Cómo huele</b><div>' + hac + '</div></div>' : '') + (hno ? '<dl class="po-no">' + hno + '</dl>' : '')
      + '<div class="xm-fi-px">' + (it.antes > it.ahora ? '<div class="a">Precio de lista<s>' + plata(it.antes) + '</s></div>' : '') + '<div class="n">Precio de Navidad<b>' + plata(it.ahora) + '</b></div>' + (d ? '<div class="ah">Ahorrás<b>' + plata(it.antes - it.ahora) + '</b></div>' : '') + '</div>'
      + '<div class="xm-fi-ac"><div class="xm-fi-q"><button type="button" data-q="-1" aria-label="Menos">&minus;</button><span id="xmFiQ">1</span><button type="button" data-q="1" aria-label="Más">+</button></div>'
      + '<button type="button" class="xm-btn" id="xmFiAdd">Agregar a mi pedido</button></div>'
      + '<div class="xm-fi-pie">100% original · Pagás al recibir · <a id="xmFiVer">Ver en la lista</a></div></div></div></div>';
    document.body.appendChild(v);
    // el botón atrás del celular la cierra (mismo sistema que las otras ventanas del catálogo, catalogo-1.js)
    try { if (typeof window._catModalBackRegistrar === 'function') window._catModalBackRegistrar('xmFicha', function(){ cerrarFicha(true); }); } catch (e) {}
    v.addEventListener('click', function(ev){ var t = ev.target;
      if (t === v || (t.className && String(t.className).indexOf('xm-fi-x') >= 0)) { cerrarFicha(); return; }
      var dq = t.getAttribute && t.getAttribute('data-q'); if (dq) { q = Math.min(max, Math.max(1, q + parseInt(dq, 10))); var s = $('xmFiQ'); if (s) s.textContent = q; } });
    $('xmFiAdd').onclick = function(){
      agregar(it.id, q); cerrarFicha(); };
    $('xmFiVer').onclick = function(){ cerrarFicha(); try { if (!enTab(SLUG)) irNavidad(); setTimeout(function(){ try { if (typeof scrollToProduct === 'function') scrollToProduct(it.id); } catch (e) {} }, enTab(SLUG) ? 60 : 700); } catch (e) {} };
  }
  function agregar(id, q){ try { if (typeof cstate === 'undefined' || typeof addCart !== 'function') return false; var st = cstate[id] || {}; st.qty = q || 1; cstate[id] = st; addCart(Number(id)); return true; } catch (e) { return false; } }
  document.addEventListener('click', function(ev){ if (!on) return; var t = ev.target;
    while (t && t !== document.body) {
      if (t.getAttribute && t.getAttribute('data-xmadd')) { ev.preventDefault(); ev.stopPropagation(); var b = t, idA = b.getAttribute('data-xmadd');
        if (agregar(idA, 1) && !(DEMO && DEMO_IDS[Number(idA)])) { b.classList.add('ok'); var sp = b.querySelector('span'), tx = sp ? sp.textContent : ''; if (sp) sp.textContent = 'Agregado'; setTimeout(function(){ try { b.classList.remove('ok'); if (sp) sp.textContent = tx; } catch (e) {} }, 1600); }
        return; }
      if (t.getAttribute && t.getAttribute('data-xmid')) { ev.preventDefault(); ficha(t.getAttribute('data-xmid')); return; } t = t.parentNode; } });
  document.addEventListener('keydown', function(ev){ if (!on || (ev.key !== 'Enter' && ev.key !== ' ')) return; var t = ev.target; if (t && t.getAttribute && t.getAttribute('role') === 'button' && t.getAttribute('data-xmid')) { ev.preventDefault(); ficha(t.getAttribute('data-xmid')); } });
  document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape') cerrarFicha(); });

  // ── tarjetas del catálogo que están en oferta de Navidad ────────────────────────────────────
  var ITEM = {};
  function decorar(card){ card.setAttribute('data-xm', '1'); if (card.querySelector('.xm-cd')) return;
    var d = document.createElement('span'); d.className = 'xm-cd'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<i class="xm-cd-nieve"></i><span class="xm-cd-acebo">' + A.acebo() + '</span><span class="xm-cd-mono">' + A.mono('#f2b93b') + '</span><b class="xm-cd-cinta">Oferta de Navidad</b>';
    card.appendChild(d);
    try { var mm = (card.id || '').match(/card_(\d+)/), it = mm && ITEM[Number(mm[1])], dp = it ? pct(it.antes, it.ahora) : 0, cr = card.querySelector('.cright');
      if (dp && cr && !cr.querySelector('.xm-cd-pct')) { var sl = document.createElement('b'); sl.className = 'xm-cd-pct'; sl.setAttribute('aria-hidden', 'true'); sl.innerHTML = '&minus;' + dp + '%'; cr.appendChild(sl); } } catch (e) {} }
  function sinDecorar(card){ card.removeAttribute('data-xm'); var d = card.querySelector('.xm-cd'); if (d) card.removeChild(d); var s2 = card.querySelector('.xm-cd-pct'); if (s2 && s2.parentNode) s2.parentNode.removeChild(s2); }
  function marcar(){ try { var lc = $('listContainer'); if (!lc) return; var mapa = {}, s = seleccion(), i; ITEM = {}; for (i = 0; i < s.length; i++) { mapa[s[i].id] = 1; ITEM[s[i].id] = s[i]; }
    var cs = lc.querySelectorAll('.card:not([data-xmv="' + firma.length + '"])');
    for (i = 0; i < cs.length; i++) { var mm = (cs[i].id || '').match(/card_(\d+)/); cs[i].setAttribute('data-xmv', firma.length); if (mm && mapa[Number(mm[1])]) decorar(cs[i]); else sinDecorar(cs[i]); } } catch (e) {} }

  // las tarjetas se redibujan seguido (filtros, ofertas que llegan): se decoran en el momento, sin esperar la pasada
  var _obs = null, _obsT = 0;
  function vigilar(si){ try { var lc = $('listContainer');
    if (!si || !lc || typeof MutationObserver === 'undefined') { if (_obs) { _obs.disconnect(); _obs = null; } return; }
    if (_obs && _obs.__lc === lc) return; if (_obs) _obs.disconnect();
    // 2026-12-08: se decora antes de que el navegador pinte (microtarea), así la tarjeta nunca se ve un instante sin el diseño navideño;
    // si se encadenan muchas seguidas (no debería), vuelve a la espera de antes para no trabar la página
    var _seg = 0, _segT = 0;
    _obs = new MutationObserver(function(){ if (_obsT) return; _obsT = 1;
      var corre = function(){ _obsT = 0; if (on) marcar(); };
      if (++_seg > 4) { _obsT = setTimeout(corre, 0); } else { Promise.resolve().then(corre); }
      if (!_segT) _segT = setTimeout(function(){ _seg = 0; _segT = 0; }, 0); });
    _obs.__lc = lc; _obs.observe(lc, { childList: true, subtree: true }); } catch (e) {} }

  // ── aviso de vista previa ───────────────────────────────────────────────────────────────────
  function avisoPrevia(){ if (!previa() || $('xmPrevia') || window.__xmPreviaCerrada) return; var c = camp(), viva = c && c.activa !== false && !DEMO;
    var d = document.createElement('div'); d.id = 'xmPrevia';
    d.innerHTML = '<b>Vista previa de Navidad</b> · ' + (DEMO ? 'productos y precios de EJEMPLO (tocá para cerrar).' : (viva ? 'la campaña ya está al aire.' : 'así la van a ver los clientes cuando la actives.'));
    d.onclick = function(){ window.__xmPreviaCerrada = 1; if (d.parentNode) d.parentNode.removeChild(d); }; document.body.appendChild(d); }

  // ── prender / apagar ────────────────────────────────────────────────────────────────────────
  var _rec = null;   // null = todavía no se guardó nada en esta visita (con '' no se borraba el recuerdo al apagarse)
  function recordar(si){ try { if (previa()) return; var v = si ? String(FIN > Date.now() ? FIN : NAVIDAD + 864e5) : '';
    if (v === _rec) return; _rec = v; if (si) localStorage.setItem('belle_xm_hasta', v); else localStorage.removeItem('belle_xm_hasta'); } catch (e) {} }
  function apagar(){ try {
    recordar(false); document.documentElement.classList.remove('xm-pre');
    document.documentElement.classList.remove('xm'); document.body.removeAttribute('data-xmtab'); document.body.removeAttribute('data-xmdemo');
    var ids = ['xmLuces', 'xmColgantes', 'xmCielo', 'xmPortada', 'xmGorroLogo', 'xmKicker', 'xmPromo', 'xmEscena', 'xmArbolSel', 'xmListaCab', 'xmFicha', 'xmPrevia', 'xmTira'];
    for (var i = 0; i < ids.length; i++) { var e = $(ids[i]); if (e && e.parentNode) e.parentNode.removeChild(e); }
    tabsSinColores(); carro(false); vigilar(false);
    var t = document.querySelector('.tabs .tab.xmTab'); if (t) { t.classList.remove('xmTab'); t.removeAttribute('style'); t.__xmf = ''; t.textContent = 'Navidad'; }
    var rn = document.querySelectorAll('.hb-rect[data-xmn]'); for (i = 0; i < rn.length; i++) { rn[i].removeAttribute('data-xmn'); var x = rn[i].querySelector('.xm-rn'); if (x) rn[i].removeChild(x); }
    var cs = document.querySelectorAll('#listContainer .card[data-xmv]'); for (i = 0; i < cs.length; i++) { cs[i].removeAttribute('data-xmv'); sinDecorar(cs[i]); }
    anchoLuces = 0; firmaEscena = ''; firmaPromo = ''; firma = '';
  } catch (e) {} }
  // terminó con el catálogo abierto: si el cliente estaba parado en la pestaña, vuelve al inicio
  function termino(){ try { if (enTab(SLUG) && typeof switchTab === 'function') { var ts = document.querySelectorAll('.tabs .tab'), ini = null;
    for (var i = 0; i < ts.length; i++) { if (/switchTab\(['"]inicio['"]/.test(ts[i].getAttribute('onclick') || '')) ini = ts[i]; }
    if (ini) ini.click(); try { window.scrollTo(0, 0); } catch (e2) {} } } catch (e) {} }
  // quien ya vio la campaña al aire (html.xm-pre, lo pone el cargador de index.html) ve la decoración que no depende de los productos
  // apenas carga la página, sin esperar a la base: luces, nieve, pestañas, carrito y portada. Si después la base dice que no está al
  // aire, se apaga todo (apagar). Las ofertas, el árbol y las tarjetas esperan a los datos como siempre.
  var pre = false;
  function previo(){ try { if (on || !document.documentElement.classList.contains('xm-pre')) return;
    pre = true; document.documentElement.classList.add('xm');
    luces(); cielo(); tabNav(); tabsColores(); carro(true); if (enInicio() && $('homePage')) portada(); vigilarInicio(); } catch (e) {} }
  // cuando llegan los productos el catálogo vuelve a dibujar el inicio y se lleva la portada: se repone en el momento (antes de que se
  // pinte la pantalla), así no parpadea
  var _obsH = null;
  function vigilarInicio(){ try { if (_obsH || typeof MutationObserver === 'undefined' || !document.body) return;   // mira toda la página: el catálogo a veces cambia el contenedor entero
    // 2026-12-08: si el catálogo rearma el inicio y se lleva el cartel o la línea "Navidad en Belle" de la portada, se reponen
    // enseguida (antes esperaban al repaso, hasta 0,7 s, y la portada cambiaba de alto delante del cliente). portada() solo agrega lo que falta.
    _obsH = new MutationObserver(function(){ try { if (!(on || pre) || !$('hbFoto') || !enInicio()) return;
      if (!$('xmPortada') || (!$('xmKicker') && document.querySelector('#hbWrap .hb-marca')) || (on && $('hbRects') && !$('xmPromo'))) portada(); } catch (e) {} });
    _obsH.observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  function asegurar(){
    try {
      if (!sync()) { if (on) { on = false; pre = false; apagar(); if (fue) termino(); }
        else if ((window.allProds || []).length && Array.isArray(window._ofertaCampaniasTodas)) { recordar(false); document.documentElement.classList.remove('xm-pre'); if (pre) { pre = false; apagar(); } }   // la base dice que no está al aire
        else previo();
        return; }
      if (!on) { on = true; fue = true; pre = false; document.documentElement.classList.add('xm'); }
      recordar(true);
      luces(); cielo(); avisoPrevia();
      var t = tabNav(); if (!t) traerPestana();
      // el link de un árbol puntual (…/navidad/2) abre derecho en la pestaña Navidad
      if (t && !window.__xmFuiArbol && previa() && /arbol/i.test(location.search + location.hash)) { window.__xmFuiArbol = 1; setTimeout(function(){ try { if (!enTab(SLUG)) irNavidad(); } catch (e) {} }, 60); }
      tabsColores(); carro(true);
      var enNav = enTab(SLUG);
      document.body.setAttribute('data-xmtab', enNav ? '1' : '0');
      if (DEMO) document.body.setAttribute('data-xmdemo', '1'); else document.body.removeAttribute('data-xmdemo');
      if (enInicio() && $('homePage')) portada(); vigilarInicio();
      if (enNav) escena(); else ocultarEscena();
      tira();
      marcar(); vigilar(true);
    } catch (e) { try { console.error('[navidad]', e); } catch (e2) {} }
  }
  // al cambiar de pestaña o al rearmar la barra se acomoda en el momento (sin esperar el repaso)
  try { if (typeof switchTab === 'function') { var _st = switchTab; switchTab = function(){ var r = _st.apply(this, arguments); try { if (on) asegurar(); } catch (e) {} return r; }; window.switchTab = switchTab; } } catch (e) {}
  try { if (typeof buildTabs === 'function') { var _bt = buildTabs; buildTabs = function(){ var r = _bt.apply(this, arguments); try { if (on || pre) { tabNav(); tabsColores(); } } catch (e) {} return r; }; window.buildTabs = buildTabs; } } catch (e) {}
  try { if (typeof updateCartCount === 'function') { var _uc = updateCartCount; updateCartCount = function(){ var r = _uc.apply(this, arguments); try { if (on) carro(true); } catch (e) {} return r; }; window.updateCartCount = updateCartCount; } } catch (e) {}
  // en la pestaña Navidad se muestra solo lo que hay
  try { if (typeof getTabProds === 'function') { var _gtp = getTabProds; getTabProds = function(){ var r = _gtp.apply(this, arguments);
    try { if (on && enTab(SLUG) && r && r.filter) { var out = r.filter(function(p){ return (p.stock_actual || 0) > 0; }), ya = {}, i, hp;
      for (i = 0; i < out.length; i++) ya[out[i].id] = 1;
      for (i = HOY.length - 1; i >= 0; i--) { hp = prod(HOY[i].id); if (hp && !ya[hp.id]) { out.unshift(hp); ya[hp.id] = 1; } }      // las de hoy van primero
      return out; } } catch (e) {} return r; }; window.getTabProds = getTabProds; } } catch (e) {}
  try { if (typeof _ordenArribaProd === 'function') { var _oa = _ordenArribaProd; _ordenArribaProd = function(p){
    try { if (on && p && MAPA[Number(p.id)]) return MAPA[Number(p.id)]; } catch (e) {} return _oa.apply(this, arguments); }; window._ordenArribaProd = _ordenArribaProd; } } catch (e) {}
  try { if (typeof addCart === 'function') { var _ac = addCart; addCart = function(id){
    try { if (on && DEMO && DEMO_IDS[Number(id)]) { if (typeof showToast === 'function') showToast('Vista previa: este precio es de ejemplo, todavía no se puede pedir'); return; } } catch (e) {}
    return _ac.apply(this, arguments); }; window.addCart = addCart; } } catch (e) {}
  var _rz = 0; window.addEventListener('resize', function(){ clearTimeout(_rz); _rz = setTimeout(function(){ if (on) asegurar(); }, 180); });
  // el repaso: seguido mientras carga la página (los datos llegan de a poco) y después cada 2 s; con la pestaña en segundo plano no
  // hace nada (en un celular lento cada repaso mide la pantalla y cuesta)
  var _t0 = Date.now();
  (function repaso(){ try { if (!document.hidden) asegurar(); } catch (e) {} setTimeout(repaso, Date.now() - _t0 < 20000 ? 700 : 2000); })();
  setInterval(function(){ if (!document.hidden) tic(); }, 1000); setTimeout(asegurar, 60); setTimeout(asegurar, 250);
  // 2026-12-09: apenas llegan productos u ofertas se acomoda todo (antes esperaba al repaso, hasta 0,7 s más de inicio a medio armar).
  // Es una cuenta barata: solo compara cuántos datos hay.
  (function () { var k0 = '', iv = setInterval(function(){ try {
    if (Date.now() - _t0 > 15000) { clearInterval(iv); return; }
    var k = (window.allProds || []).length + '|' + (Array.isArray(window._ofertaCampaniasTodas) ? window._ofertaCampaniasTodas.length : '-') + '|' + (Array.isArray(window._ofertas) ? window._ofertas.length : '-');
    if (k !== k0) { k0 = k; if (!document.hidden) asegurar(); } } catch (e) {} }, 100); })();
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) { try { asegurar(); } catch (e) {} } });
  window.XM = { ficha: ficha, apagar: apagar, estado: function(){ return { on: on, demo: DEMO, lista: LIST.length, hoy: HOY.length, ini: INI, fin: FIN }; } };
})();
