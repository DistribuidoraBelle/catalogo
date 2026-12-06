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
  var SLUG = 'navidad', NAVIDAD = new Date('2026-12-25T00:00:00-03:00').getTime();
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
    var partes = nm.split('|'), chips = []; for (var k = 1; k < partes.length; k++) { var c = partes[k].replace(/^\s+|\s+$/g, ''); if (c) chips.push(c); }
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
  function tic(){ if (!on) return; var c = cuenta(), xs = document.querySelectorAll('[data-xmcd]');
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
    var sel = seleccion().slice(0, 3), f = firma + '|' + sel.length + '|' + (movil() ? 'm' : 'p');
    var pr = $('xmPromo');
    if (!sel.length) { if (pr && pr.parentNode) pr.parentNode.removeChild(pr); firmaPromo = ''; return; }
    if (pr && f === firmaPromo) { if (pr.nextElementSibling !== rects) rects.parentNode.insertBefore(pr, rects); return; }
    firmaPromo = f;
    if (!pr) { pr = document.createElement('section'); pr.id = 'xmPromo'; pr.setAttribute('aria-label', 'Ofertas de Navidad'); }
    var tiles = ''; for (var i = 0; i < sel.length; i++) tiles += ofHTML(sel[i]);
    pr.innerHTML = '<div class="xm-duende" style="--d:-2s">' + A.duende('verde') + '</div>'
      + '<div class="xm-casca" style="--d:-1s">' + A.cascanueces('verde') + '</div>'
      + '<div class="xm-pm"><div class="xm-pm-nieve"></div><div class="xm-casca xm-casca-m" style="--d:-1s">' + A.cascanueces('verde') + '</div>'
      + '<div class="xm-pm-tx"><span class="xm-pm-k">' + (HOY.length ? 'Ofertas de hoy' : 'Todos los días, ofertas nuevas') + '</span>'
      + '<h2>Ofertas de <em>Navidad</em></h2>'
      + '<p class="xm-pm-p">Elegí tu regalo del árbol: perfumes originales con precio especial de Navidad.</p>'
      + '<span class="xm-pm-cd" data-xmcd="1"></span>'
      + '<button type="button" class="xm-btn" id="xmIrArbol">Ver el árbol de ofertas <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>'
      + '<div class="xm-pm-ofs">' + tiles + '</div></div>';
    rects.parentNode.insertBefore(pr, rects);
    var b = $('xmIrArbol'); if (b) b.onclick = irNavidad;
    tic();
  }

  // ── pestaña Navidad: el árbol ───────────────────────────────────────────────────────────────
  var POS_PC = [[14, 372], [27, 250], [50, 404], [73, 250], [86, 372]], POS_M = [[27, 268], [73, 420], [27, 624], [73, 776], [50, 968]];
  function escena(){
    var lc = $('listContainer'); if (!lc || !lc.parentNode) return;
    var sel = seleccion(), bolas = sel.slice(0, 5), regalos = sel.slice(5, 9), m = movil(), W = document.documentElement.clientWidth || window.innerWidth || 1200;
    var tp = arbolTipo(), f = firma + '|' + W + '|' + (m ? 'm' : 'p') + '|' + tp;
    var es = $('xmEscena');
    if (es && f === firmaEscena) { if (es.style.display === 'none') es.style.display = ''; var cab0 = $('xmListaCab'); if (cab0) cab0.style.display = ''; selector(es); return; }
    firmaEscena = f;
    if (!es) { es = document.createElement('section'); es.id = 'xmEscena'; es.setAttribute('aria-label', 'Árbol de ofertas de Navidad'); lc.parentNode.insertBefore(es, lc); }
    if (tp === 2) { es.className = 'xm-cam xm-rea'; escenaP(es, sel.slice(0, 9), m, W); }
    else { es.className = 'xm-dib'; escenaD(es, bolas, regalos, m, W); }
    listaCab(es, lc); selector(es); tic();
  }
  // bolitas y regalos entran cuando aparecen en pantalla (caen / saltan, de a uno)
  var _io = null;
  function animar(es){ try { if (_io) { _io.disconnect(); _io = null; }
    var lite = document.documentElement.classList.contains('lite'), quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lite || quieto || typeof IntersectionObserver === 'undefined') { es.classList.remove('xm-anim'); return; }
    es.classList.add('xm-anim');
    if (!es.__xmAe) { es.__xmAe = 1; es.addEventListener('animationend', function(ev){ var t = ev.target; if ((ev.animationName === 'xmCae' || ev.animationName === 'xmSalta') && t && t.classList && t.classList.contains('xm-in')) { t.classList.remove('xm-in'); t.classList.add('xm-ya'); } }); }
    _io = new IntersectionObserver(function(en){ for (var k = 0; k < en.length; k++) { if (en[k].isIntersecting) { en[k].target.classList.add('xm-in'); _io.unobserve(en[k].target); } } }, { threshold: 0.12 });
    var xs = es.querySelectorAll('.xm-ad,.xm-rg,.xm-b3,.xm-g3'); for (var i = 0; i < xs.length; i++) _io.observe(xs[i]);
  } catch (e) { try { es.classList.remove('xm-anim'); } catch (e2) {} } }
  function listaCab(es, lc){
    var cab = $('xmListaCab'); if (!cab) { cab = document.createElement('div'); cab.id = 'xmListaCab'; lc.parentNode.insertBefore(cab, lc); }
    cab.style.display = '';
    cab.innerHTML = '<h3>Todas las ofertas de Navidad</h3><p>Los mismos precios del árbol, en lista. Sumá lo que quieras a tu pedido.</p>';
    if (es.nextElementSibling !== cab) lc.parentNode.insertBefore(cab, lc);
  }

  var _pinta = 0;
  // ── bolitas de vidrio con el perfume adentro y regalos con volumen (moño de raso, etiqueta de precio colgando) ──
  var _nMono = 0;
  function mono3(c1, c2, c3){ var id = 'xmM' + (++_nMono);
    return '<svg viewBox="0 0 120 74" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c3 + '"/><stop offset=".5" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>'
      + '<path d="M55 38 L36 72 L47 65 L53 74 L62 42 Z" fill="' + c2 + '"/><path d="M65 38 L84 72 L73 65 L67 74 L58 42 Z" fill="' + c2 + '"/>'
      + '<path d="M58 36 C40 6 8 0 5 22 C3 44 36 48 58 40 Z" fill="url(#' + id + ')"/><path d="M62 36 C80 6 112 0 115 22 C117 44 84 48 62 40 Z" fill="url(#' + id + ')"/>'
      + '<path d="M54 35 C42 19 22 15 18 25 C16 34 36 38 54 37 Z" fill="' + c2 + '" opacity=".6"/><path d="M66 35 C78 19 98 15 102 25 C104 34 84 38 66 37 Z" fill="' + c2 + '" opacity=".6"/>'
      + '<path d="M13 16 C22 7 36 9 46 18" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><path d="M107 16 C98 7 84 9 74 18" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>'
      + '<rect x="49" y="26" width="22" height="20" rx="7" fill="url(#' + id + ')"/><rect x="49.5" y="26.5" width="21" height="19" rx="6.5" fill="none" stroke="' + c2 + '" stroke-opacity=".55"/><path d="M53 31 Q60 28 67 31" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/></svg>'; }
  var MONO3 = [['#f0c04a', '#a8770f', '#fff1bd'], ['#d6212f', '#8a0c18', '#ff8a92'], ['#d6212f', '#8a0c18', '#ff8a92'], ['#1c9a61', '#0b5a37', '#7fe0b0'], ['#f0c04a', '#a8770f', '#fff1bd']];
  function b3HTML(it, i, x, y, w, m){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora);
    return '<button type="button" class="xm-b3 c' + (i % 5) + '" data-xmid="' + it.id + '" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--w:' + w + 'px;--t:' + (5 + (i % 3) * 0.6) + 's;--d:-' + (i * 1.1) + 's;--i:' + i + '" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora)) + '">'
      + '<span class="hilo"></span><span class="tapa"><i></i></span>'
      + '<span class="esf"><span class="in"><img loading="lazy" decoding="async" src="' + esc(foto(p)) + '" alt=""></span><span class="nv"></span><span class="br"></span></span>'
      + (d ? '<span class="sello">&minus;' + d + '%</span>' : '')
      + '<span class="eti">' + (n.marca ? '<span class="mk">' + esc(n.marca) + '</span>' : '') + '<span class="nm">' + esc(n.nombre) + '</span><span class="px">' + (it.antes > it.ahora ? '<s>' + plata(it.antes) + '</s>' : '') + '<b>' + plata(it.ahora) + '</b></span></span></button>'; }
  function g3HTML(it, i){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora), mc = (TEMA.mono || MONO3)[i % 5];
    return '<button type="button" class="xm-g3 g' + (i % 5) + '" data-xmid="' + it.id + '" style="--i:' + i + '" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora)) + '">'
      + '<span class="mono">' + mono3(mc[0], mc[1], mc[2]) + '</span>'
      + '<span class="tag"><i></i>' + (it.antes > it.ahora ? '<s>' + plata(it.antes) + '</s>' : '') + '<b>' + plata(it.ahora) + '</b></span>'
      + '<span class="tapa"></span>'
      + '<span class="caja"><i class="cv"></i>' + (d ? '<span class="sello">&minus;' + d + '%</span>' : '') + '<span class="vent"><img loading="lazy" decoding="async" src="' + esc(foto(p)) + '" alt=""></span>'
      + '<span class="nm">' + (n.marca ? '<small>' + esc(n.marca) + '</small>' : '') + esc(n.nombre) + '</span></span><span class="sombra"></span></button>'; }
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
        pie: 'falda', falda: { g: ['#d2202e', '#a3121e', '#5d0710'], s: '#5a060e', pl: '40,2,6', br: '255,150,150', borde: 'cordon', bc: ['#8f6a1c', '#ffe9a6', '#c9962c'] } } },
    2: { nom: 'Nórdico nevado', fondo: '#a9b9c8',
      pal: [['#07161c', '#0b2129', '#0f2c35', '#133842'], ['#102d36', '#16424c', '#1c525d', '#23636d'], ['#184a54', '#256871', '#317b84', '#449096'], ['#35747e', '#4e9199', '#69a8ad', '#8fc3c4']],
      int: '#0a1f27', som: '4,18,24', aguja: { kl: 1, kp: 1, kw: 1.15 }, nieve: 0.7,
      luz: ['#fff6dc', '#ffffff', '#ffeec2', '#fff6dc', '#ffffff', '#ffe9b0', '#fff6dc'], bok: ['#ffffff', '#fff0c4', '#dff0ff', '#fff0c4', '#ffffff', '#dff0ff'],
      ad: function(c, k, x, y, r){ if (k === 0) cEstrella(c, x, y + r, r * 1.3, MAD3, H_ROJO); else if (k === 1 || k === 6) cCopo(c, x, y + r, r * 1.25, '#ffffff', H_PLA); else if (k === 3) cCorazon(c, x, y + r, r * 1.15, ['#f08a8f', '#c2202c', '#7d0c15'], H_ROJO);
        else if (k === 5) cEstrella(c, x, y + r, r * 1.2, BLA3, H_PLA); else cBola(c, x, y + r, r, [0, 0, B_BLAN, 0, B_PLAT, 0, 0, B_RMAT][k], { tapa: T_MAD, hilo: H_ROJO, mate: k !== 4 }); },
      guir: function(c, W, H, m){ cuentas(c, W, H, m, ['rgba(2,14,20,.5)', '#c79a60', '#f3dcb4'], 6.4); },
      mono: [['#d6212f', '#8a0c18', '#ff8a92'], ['#d6212f', '#8a0c18', '#ff8a92'], ['#fffdf7', '#bfb6a4', '#ffffff'], ['#1c7a52', '#0b4a2f', '#7fe0b0'], ['#d6212f', '#8a0c18', '#ff8a92']],
      rg: [['#c9a36b', '#d6212f', '#8a6a3e', { fino: 1 }], ['#f4efe6', '#d6212f', '#b9ad9a', { pat: 'copos', pc: '#d6212f' }], ['#c9a36b', '#fffdf7', '#8a6a3e', { pat: 'lunares', pc: '#fffdf7', fino: 1 }], ['#b5121f', '#fffdf7', '#6d0610', { pat: 'copos', pc: '#fffdf7' }], ['#c9a36b', '#1c7a52', '#8a6a3e', { pat: 'rayas', pc: '#b78f57', fino: 1 }], ['#e9e3d8', '#1c7a52', '#b0a898', { pat: 'rayas', pc: '#d6212f' }]],
      base: { pared: ['#93a4b6', '#dfe6ec'], brillo: '255,240,210', zoc: ['#fbf9f4', '#dcd7cb', '#a9a394'], piso: ['#8f6c44', '#c59e6c', '#e4c597'], tO: '80,52,24', tC: '255,246,222', charco: '255,236,190', vin: '30,48,66', vinA: 0.42, somb: '6,22,30', muro: 'tablas',
        tronco: ['#1b130d', '#4a3524', '#7c5c3f', '#5b412b', '#18100a'], pie: 'canasto' } },
    3: { nom: 'Blanco y champagne', fondo: '#c9c0b2',
      pal: [['#39453f', '#48554e', '#58665e', '#69776f'], ['#6c7a72', '#84918a', '#99a59e', '#adb8b1'], ['#a9b4ad', '#c2cbc5', '#d5dcd7', '#e4e9e5'], ['#dfe5e1', '#eef2ef', '#f8faf8', '#ffffff']],
      int: '#3a4641', som: '120,132,126', nsom: '90,104,110', aguja: { kl: 1.05, kp: 0.9, kw: 1.7 }, nieve: 0.4,
      luz: ['#fff1cf', '#ffffff', '#ffe4b0', '#fff1cf', '#ffd9c2', '#ffffff', '#ffe4b0'], bok: ['#ffe9c2', '#ffffff', '#ffd9c2', '#ffffff', '#ffe9c2', '#ffe9c2'],
      ad: function(c, k, x, y, r){ if (k === 2) cMono(c, x, y, r * 3.6, '#a3121e', '#5d0710', '#ff8a92'); else if (k === 4) cGota(c, x, y, r * 2.6, ['#ffffff', '#f3e3c2', '#c9a86c'], 'rgba(240,213,140,.9)'); else if (k === 6) cBayas(c, x, y, r * 0.44);
        else cBola(c, x, y + r, r * 1.05, [B_CHAM, B_ROSA, 0, B_PERL, 0, B_CHAM, 0, B_BURD][k], { tapa: k === 1 ? T_ROSA : ORO_T, banda: k === 5 ? 'rgba(255,255,255,.6)' : null }); },
      guir: function(c, W, H, m){ cuentas(c, W, H, m, ['rgba(40,50,46,.4)', '#efe6d6', '#ffffff'], 5.2); },
      mono: [['#c2101e', '#6d0610', '#ff8a92'], ['#e9cf9b', '#a8853f', '#fff6dc'], ['#c2101e', '#6d0610', '#ff8a92'], ['#e9cf9b', '#a8853f', '#fff6dc'], ['#c2101e', '#6d0610', '#ff8a92']],
      rg: [['#fbf8f2', '#c9a24a', '#cfc8bb'], ['#ead9c3', '#fffdf7', '#b39f84', { pat: 'lunares', pc: '#fffdf7' }], ['#f3e3c2', '#b3121f', '#b79f6c'], ['#fbf8f2', '#b3121f', '#cfc8bb', { pat: 'rayas', pc: '#efe3cf' }], ['#d9b98a', '#fffdf7', '#9c7c4c'], ['#a3121e', '#f3e3c2', '#5d0710', { pat: 'copos', pc: '#f3e3c2' }]],
      base: { pared: ['#a99c8a', '#ece3d3'], brillo: '255,238,205', zoc: ['#fdfbf6', '#e4dccd', '#b5ab99'], piso: ['#a8967a', '#d3c3a6', '#eee2cc'], tO: '100,82,54', tC: '255,251,238', charco: '255,238,200', vin: '60,50,36', vinA: 0.36, somb: '34,42,38', muro: 'moldura',
        tronco: ['#2a2018', '#5d4a38', '#8f775f', '#6a5644', '#241b14'], pie: 'piel' } },
    4: { nom: 'Noche azul y plata', fondo: '#050a1c',
      pal: [['#020a0c', '#031114', '#05181c', '#072126'], ['#06191d', '#0a282d', '#0d343a', '#114047'], ['#0a2a2f', '#0f3f44', '#144d52', '#1a5f64'], ['#143f45', '#1f5a60', '#2d7478', '#4d9796']],
      int: '#03100f', som: '1,8,10', aguja: { kl: 1, kp: 0.95, kw: 1.15 }, nieve: 0,
      luz: ['#eaf4ff', '#ffffff', '#bfe1ff', '#eaf4ff', '#ffe2a0', '#d6ecff', '#ffffff'], bok: ['#bfe1ff', '#ffffff', '#8fb2ff', '#ffffff', '#bfe1ff', '#ffe2a0'],
      ad: function(c, k, x, y, r){ if (k === 2 || k === 7) cEstrella(c, x, y + r, r * (k === 2 ? 1.4 : 1.1), PLA3, H_PLA); else if (k === 4) cGota(c, x, y, r * 2.8, ['#ffffff', '#bfe1f6', '#4a86b8'], H_PLA); else if (k === 5) cCopo(c, x, y + r, r * 1.25, '#eaf2ff', H_PLA);
        else cBola(c, x, y + r, r * 1.05, [B_AZUL, B_PLAT, 0, B_HIEL, 0, 0, B_AZUL, 0][k], { tapa: T_PLA, hilo: H_PLA, banda: k === 6 ? 'rgba(225,235,255,.7)' : null }); },
      guir: function(c, W, H, m){ cuentas(c, W, H, m, ['rgba(1,6,14,.55)', '#b7c0cf', '#ffffff'], 4.8); },
      mono: [['#e6ebf2', '#8e98a8', '#ffffff'], ['#3d63c9', '#12296e', '#9db8ff'], ['#e6ebf2', '#8e98a8', '#ffffff'], ['#3d63c9', '#12296e', '#9db8ff'], ['#e6ebf2', '#8e98a8', '#ffffff']],
      rg: [['#13286b', '#dfe5ee', '#081440'], ['#dfe5ee', '#1f3f9a', '#8e98a8'], ['#1f3f9a', '#ffffff', '#0d1f5c', { pat: 'copos', pc: '#dfe8ff' }], ['#0a1438', '#c9d2e0', '#040a20', { pat: 'lunares', pc: '#c9d2e0' }], ['#eef2f8', '#13286b', '#a8b2c2', { pat: 'rayas', pc: '#cfd8e8' }], ['#2a55b8', '#e6ebf2', '#12296e']],
      base: { pared: ['#040818', '#0e1c42'], brillo: '150,190,255', zoc: ['#273a68', '#16244a', '#0a1128'], piso: ['#0b1226', '#1f2e52', '#394d78'], tO: '3,6,18', tC: '190,215,255', charco: '160,200,255', vin: '2,4,14', somb: '2,8,14', muro: 'paneles', mc: '170,200,255',
        tronco: ['#070a12', '#1f2433', '#3d4458', '#2a3042', '#05070d'], pie: 'falda', falda: { g: ['#2f5cc4', '#13286b', '#081440'], s: '#060d2c', pl: '3,8,34', br: '150,180,255', borde: 'cordon', bc: ['#6f7886', '#ffffff', '#b7c0cf'], estrellas: '#e6eeff' } } },
    5: { nom: 'Rústico escocés', fondo: '#1a0f08',
      pal: [['#0a1306', '#101d0a', '#16270e', '#1d3212'], ['#1b3011', '#284618', '#33561e', '#3f6725'], ['#31531d', '#446d28', '#537f2f', '#66923b'], ['#4a7628', '#67943a', '#82ab4e', '#a3c26e']],
      int: '#0b1607', som: '6,12,3', aguja: { kl: 1.9, kp: 1.9, kw: 1.05, ram: 30, kr: 0.62 }, nieve: 0,
      luz: ['#ffd27a', '#ffe2a0', '#ffb84a', '#ffd27a', '#ffe9b8', '#ffc24a', '#ffd27a'], bok: ['#ffc24a', '#ffe2a0', '#ff9a4a', '#ffe2a0', '#ffc24a', '#ffc24a'],
      ad: function(c, k, x, y, r){ if (k === 0 || k === 6) cPina(c, x, y, r * 3); else if (k === 1 || k === 5) cNaranja(c, x, y + r, r * 1.2, H_YUTE); else if (k === 2) cBayas(c, x, y, r * 0.46);
        else if (k === 3) cMono(c, x, y, r * 3.5, '#c9a36b', '#7d5c36', '#f0dcb6'); else if (k === 4) cEstrella(c, x, y + r, r * 1.3, MAD3, H_YUTE); else cCorazon(c, x, y + r, r * 1.15, ['#f08a8f', '#b3121f', '#6d0610'], H_YUTE); },
      guir: function(c, W, H, m){ cintas(c, W, H, m, { pat: tartan(c), b: 'rgba(40,6,10,.7)' }, -1); },
      mono: [['#c2101e', '#6d0610', '#ff8a92'], ['#d2ae78', '#8a6a3e', '#f0dcb6'], ['#127a4c', '#06331f', '#7fe0b0'], ['#c2101e', '#6d0610', '#ff8a92'], ['#d2ae78', '#8a6a3e', '#f0dcb6']],
      rg: [['#c9a36b', '#b3121f', '#8a6a3e', { fino: 1 }], ['#b3121f', '#f0c04a', '#6d0610', { pat: 'tartan', pc: '#0b4a2c' }], ['#c9a36b', '#0f6b43', '#8a6a3e', { pat: 'rayas', pc: '#b78f57' }], ['#0f6b43', '#c9a36b', '#06331f', { pat: 'tartan', pc: '#b3121f' }], ['#b99262', '#b3121f', '#7d5c36', { pat: 'lunares', pc: '#fffdf7', fino: 1 }], ['#7d0f1c', '#c9a36b', '#4c040b', { pat: 'tartan', pc: '#0b3a22' }]],
      base: { pared: ['#160a06', '#3b1d13'], brillo: '255,170,90', zoc: ['#5c3a1f', '#3d2513', '#1c1008'], piso: ['#2a170b', '#6a4424', '#a87843'], pw: 1.4, nudos: 1, tO: '20,8,2', tC: '255,214,160', charco: '255,190,115', vin: '8,3,1', muro: 'ladrillo', pie: 'cajon' } }
  };
  var TEMA = TEMAS[1];
  // cuál se muestra: en la vista previa, el que se eligió en el selector o el del link (?arbol=N); al aire, el de la campaña
  // (plantilla_textos.arbol, de 1 a 5); sin nada, el 1.
  // ── ESTILOS (2026-12-06, Ger: "mantener la idea del árbol —parte de abajo—, tronco y regalos, pero cambiar el estilo"): la
  //    composición es la misma, pero el follaje, el tronco y el piso son una IMAGEN (fondos generados, en navidad/fondos/), no
  //    dibujo por código. Cada estilo: eN-a.webp = pared de ramas (va arriba, se repite) y eN-b.webp = parte de abajo del árbol +
  //    tronco + piso. f = dónde terminan las ramas en la imagen b (fracción del alto), g = línea del piso, t = pie del tronco,
  //    suelo = color con que sigue el piso debajo de la imagen. Los colores de bolitas, regalos y cartel salen del tema base (cls).
  function estilo(base, nom, img){ var o = {}, k; for (k in TEMAS[base]) o[k] = TEMAS[base][k]; o.nom = nom; o.img = img; o.cls = base; return o; }
  var ESTILOS = {
    1: estilo(1, 'Miniatura 3D', { n: 1, f: 0.35, g: 0.555, t: 0.575, suelo: '#d0cfd6', luz: ['#ffe2a0', '#fff3d6', '#ffd27a'] }),
    2: estilo(2, 'Jengibre y caramelo', { n: 2, f: 0.355, g: 0.55, t: 0.56, suelo: '#e2dad5', luz: ['#fff3d6', '#ff8f9a', '#ffe2a0', '#9be0b4'] }),
    3: estilo(3, 'Vidriera de lujo', { n: 3, f: 0.30, g: 0.507, t: 0.52, suelo: '#502a14', luz: ['#ffd98a', '#fff0c4', '#ffc65a'] }),
    4: estilo(1, 'Estudio a rayas', { n: 4, f: 0.31, g: 0.47, t: 0.53, suelo: '#3e4b3c', luz: ['#ffe2a0', '#f0c04a', '#fff3d6'] }),
    5: estilo(5, 'Papel recortado', { n: 5, f: 0.37, g: 0.58, t: 0.59, suelo: '#dfdedc', luz: ['#fff3d6', '#ffd27a', '#ff8f9a'] })
  };
  // tira de luces que cruza el follaje: tapa la unión entre una imagen y la otra
  function guirnalda(y, W, cols, m){ var sag = m ? 16 : 26, tr = Math.max(2, Math.round(W / (m ? 190 : 300))), n = Math.max(7, Math.round(W / (m ? 44 : 60))), x, d = '', h = '', i;
    function yy(x){ return 10 + sag * Math.abs(Math.sin(Math.PI * x * tr / W)); }
    for (x = -10; x <= W + 10; x += 8) d += (d ? ' L' : 'M') + x + ' ' + yy(x).toFixed(1);
    h = '<div class="xm-gui" style="top:' + Math.round(y - 14) + 'px"><svg width="' + W + '" height="' + (sag + 30) + '" aria-hidden="true"><path d="' + d + '" fill="none" stroke="rgba(14,22,16,.85)" stroke-width="2.2"/></svg>';
    for (i = 0; i < n; i++) { x = (i + 0.5) * W / n; h += '<i class="xm-gl" style="left:' + x.toFixed(0) + 'px;top:' + (yy(x) + 2).toFixed(0) + 'px;--c:' + cols[i % cols.length] + ';--d:-' + ((i % 7) * 0.37).toFixed(2) + 's"></i>'; }
    return h + '</div>'; }
  function arbolTipo(){ var n = 0; try {
      if (previa()) { n = Number(window.__xmArbol) || 0; if (!n) { var mm = /[?&#]arbol=(\d)/i.exec(location.search + location.hash); if (mm) n = Number(mm[1]); } }
      if (!n) { var c = camp(), pt = c && c.plantilla_textos; if (typeof pt === 'string') { try { pt = JSON.parse(pt); } catch (e1) { pt = null; } } if (pt && pt.arbol) n = Number(pt.arbol); }
    } catch (e) {} return n >= 1 && n <= 5 ? n : 1; }
  function selector(es){ var s = $('xmArbolSel'); if (!previa()) { if (s && s.parentNode) s.parentNode.removeChild(s); return; }
    var tp = arbolTipo(), i, h;
    if (!s) { s = document.createElement('div'); s.id = 'xmArbolSel'; es.parentNode.insertBefore(s, es);
      s.addEventListener('click', function(ev){ var b = ev.target && ev.target.closest ? ev.target.closest('button[data-arbol]') : null; if (!b) return; window.__xmArbol = Number(b.getAttribute('data-arbol')); firmaEscena = ''; try { escena(); } catch (e) {} }); }
    if (s.nextElementSibling !== es) es.parentNode.insertBefore(s, es);
    var OPC = [[1, 'Árbol'], [2, 'Bajar por el árbol']]; h = '<span>Vista previa · elegí la opción</span>'; for (i = 0; i < OPC.length; i++) h += '<button type="button" data-arbol="' + OPC[i][0] + '"' + ((tp === 2 ? 2 : 1) === OPC[i][0] ? ' class="on"' : '') + '><b>' + OPC[i][0] + '</b>' + OPC[i][1] + '</button>';
    if (s.__h !== h) { s.__h = h; s.innerHTML = h; } s.style.display = ''; }
  // ── paredes ──
  var MUROS = {
    paneles: function(c, W, yT, m, cx, rnd, B){ var an = m ? 74 : 118, x, lz = B.mc || '255,200,150'; for (x = cx % an - an; x < W + an; x += an) { c.fillStyle = 'rgba(0,0,0,.36)'; c.fillRect(x, 0, 2.5, yT); c.fillStyle = 'rgba(' + lz + ',.08)'; c.fillRect(x + 2.5, 0, 1.5, yT); }
      c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(0, yT - (m ? 62 : 88), W, 3); c.fillStyle = 'rgba(' + lz + ',.1)'; c.fillRect(0, yT - (m ? 59 : 85), W, 1.5); },
    tablas: function(c, W, yT, m, cx){ var an = m ? 36 : 50, x; for (x = cx % an - an; x < W + an; x += an) { c.fillStyle = 'rgba(60,84,108,.22)'; c.fillRect(x, 0, 1.6, yT); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 1.6, 0, 1.4, yT); }
      c.fillStyle = 'rgba(60,84,108,.2)'; c.fillRect(0, yT - 3, W, 3); },
    moldura: function(c, W, yT, m, cx){ var an = m ? 150 : 250, sep = m ? 16 : 24, x, k; for (x = cx - an / 2 - Math.ceil(W / an) * an; x < W; x += an) for (k = 0; k < 2; k++) { c.strokeStyle = k ? 'rgba(255,255,255,.6)' : 'rgba(90,74,52,.3)'; c.lineWidth = k ? 1.5 : 2.5; c.strokeRect(x + sep + k * 1.5, -30, an - 2 * sep, yT - sep + 30 + k * 1.5 - (m ? 8 : 12)); } },
    ladrillo: function(c, W, yT, m, cx, rnd){ var bh = m ? 15 : 20, bw = m ? 40 : 54, y, x, f = 0; c.fillStyle = '#2a1a14'; c.fillRect(0, 0, W, yT);
      for (y = yT - bh; y > -bh; y -= bh, f++) for (x = (f % 2 ? -bw / 2 : 0) - bw; x < W + bw; x += bw) { var t = rnd(); c.fillStyle = t < 0.33 ? '#7a3524' : t < 0.66 ? '#8c4029' : '#6b2c1e'; c.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3); c.fillStyle = 'rgba(255,200,160,.1)'; c.fillRect(x + 1.5, y + 1.5, bw - 3, 2); }
      var g = c.createLinearGradient(0, 0, 0, yT); g.addColorStop(0, 'rgba(10,4,2,.86)'); g.addColorStop(1, 'rgba(10,4,2,.34)'); c.fillStyle = g; c.fillRect(0, 0, W, yT); },
    liso: function(){}
  };
  // ── pies del árbol ──
  // falda de tela con pliegues; el borde es de piel (blanca) o un cordón trenzado (oro / plata)
  function pieFalda(c, cx, yF, rx, ry, m, rnd, F){ var i;
    c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 34; c.shadowOffsetY = 14; c.fillStyle = F.s; c.beginPath(); c.ellipse(cx, yF, rx, ry, 0, 0, 6.2832); c.fill(); c.restore();
    c.save(); c.beginPath(); c.ellipse(cx, yF, rx, ry, 0, 0, 6.2832); c.clip();
    c.translate(cx, yF); c.scale(1, ry / rx); var gv = c.createRadialGradient(-rx * 0.15, -rx * 0.3, rx * 0.05, 0, 0, rx); gv.addColorStop(0, F.g[0]); gv.addColorStop(0.55, F.g[1]); gv.addColorStop(1, F.g[2]); c.fillStyle = gv; c.fillRect(-rx, -rx, rx * 2, rx * 2);
    for (i = 0; i < 26; i++) { var an = i / 26 * 6.2832 + rnd() * 0.12, cv2 = (rnd() - 0.5) * 0.5;
      c.strokeStyle = 'rgba(' + F.pl + ',.42)'; c.lineWidth = 9 + rnd() * 12; c.beginPath(); c.moveTo(Math.cos(an) * rx * 0.1, Math.sin(an) * rx * 0.1); c.quadraticCurveTo(Math.cos(an + cv2) * rx * 0.55, Math.sin(an + cv2) * rx * 0.55, Math.cos(an) * rx, Math.sin(an) * rx); c.stroke();
      c.strokeStyle = 'rgba(' + F.br + ',.2)'; c.lineWidth = 3 + rnd() * 4; c.beginPath(); c.moveTo(Math.cos(an + 0.07) * rx * 0.14, Math.sin(an + 0.07) * rx * 0.14); c.quadraticCurveTo(Math.cos(an + cv2 + 0.07) * rx * 0.55, Math.sin(an + cv2 + 0.07) * rx * 0.55, Math.cos(an + 0.07) * rx, Math.sin(an + 0.07) * rx); c.stroke(); }
    if (F.estrellas) for (i = 0; i < 22; i++) { var a3 = rnd() * 6.2832, r3 = rx * (0.45 + rnd() * 0.42), ex = Math.cos(a3) * r3, ey = Math.sin(a3) * r3, es2 = (m ? 5 : 8) * (0.6 + rnd() * 0.7), q; c.fillStyle = F.estrellas; c.globalAlpha = 0.55 + rnd() * 0.4; c.beginPath();
        for (q = 0; q < 8; q++) { var a4 = q * Math.PI / 4, r4 = q % 2 ? es2 * 0.3 : es2; c[q ? 'lineTo' : 'moveTo'](ex + Math.cos(a4) * r4, ey + Math.sin(a4) * r4); } c.closePath(); c.fill(); c.globalAlpha = 1; }
    c.restore();
    if (F.borde === 'cordon') { var w = m ? 7 : 10; c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.strokeStyle = F.bc[0]; c.lineWidth = w; c.beginPath(); c.ellipse(cx, yF, rx - 3, ry - 2, 0, 0, 6.2832); c.stroke(); c.shadowColor = 'transparent';
      c.strokeStyle = F.bc[2]; c.lineWidth = w * 0.7; c.setLineDash([w * 0.9, w * 0.55]); c.beginPath(); c.ellipse(cx, yF, rx - 3, ry - 2, 0, 0, 6.2832); c.stroke();
      c.strokeStyle = F.bc[1]; c.lineWidth = w * 0.26; c.lineDashOffset = -w * 0.2; c.beginPath(); c.ellipse(cx, yF - 1, rx - 3, ry - 2, 0, 0, 6.2832); c.stroke(); c.setLineDash([]);
      c.strokeStyle = F.bc[2]; c.lineWidth = 1.5; c.globalAlpha = 0.7; c.beginPath(); c.ellipse(cx, yF, rx - 3 - w * 1.5, ry - 2 - w * 0.6, 0, 0, 6.2832); c.stroke(); c.restore(); }
    else { c.save(); c.shadowColor = 'rgba(40,10,6,.5)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.strokeStyle = '#f6f1e7'; c.lineWidth = m ? 11 : 17; c.beginPath(); c.ellipse(cx, yF, rx - 3, ry - 2, 0, 0, 6.2832); c.stroke(); c.restore();
      c.save(); c.shadowColor = 'rgba(255,255,255,.9)'; c.shadowBlur = 5;
      for (i = 0; i < (m ? 260 : 420); i++) { var a2 = rnd() * 6.2832, rr2 = (m ? 2.2 : 3) + rnd() * (m ? 3 : 4.5), px = cx + Math.cos(a2) * (rx - 3) + (rnd() - 0.5) * (m ? 10 : 16), py = yF + Math.sin(a2) * (ry - 2) + (rnd() - 0.5) * (m ? 9 : 14);
        c.fillStyle = rnd() < 0.6 ? 'rgba(255,253,247,.9)' : 'rgba(232,224,210,.85)'; c.beginPath(); c.arc(px, py, rr2, 0, 6.2832); c.fill(); }
      c.restore(); }
    return { yT: yF - ry * 0.18 }; }
  // alfombra de piel blanca: mechones suaves, más grises hacia adelante, y pelos sueltos en el borde
  function piePiel(c, cx, yF, rx, ry, m, rnd){ var i, n = m ? 520 : 900;
    c.save(); c.shadowColor = 'rgba(40,30,18,.6)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = '#e7dfd2'; c.beginPath(); c.ellipse(cx, yF, rx, ry, 0, 0, 6.2832); c.fill(); c.restore();
    c.save(); c.lineCap = 'round';
    for (i = 0; i < (m ? 150 : 260); i++) { var a = rnd() * 6.2832, l = (m ? 7 : 11) + rnd() * (m ? 8 : 13), x0 = cx + Math.cos(a) * rx * 0.97, y0 = yF + Math.sin(a) * ry * 0.97; c.strokeStyle = rnd() < 0.6 ? 'rgba(255,253,248,.9)' : 'rgba(222,212,198,.9)'; c.lineWidth = 1.4 + rnd() * 2.2;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + Math.cos(a) * l * 0.6, y0 + Math.sin(a) * l * 0.3 + 2, x0 + Math.cos(a + (rnd() - 0.5) * 0.7) * l, y0 + Math.sin(a) * l * 0.42 + 4); c.stroke(); }
    c.shadowColor = 'rgba(255,255,255,.85)'; c.shadowBlur = 6;
    for (i = 0; i < n; i++) { var a2 = rnd() * 6.2832, rr = Math.sqrt(rnd()), px = cx + Math.cos(a2) * rx * rr, py = yF + Math.sin(a2) * ry * rr, t = (py - (yF - ry)) / (2 * ry), r2 = (m ? 3 : 4.5) + rnd() * (m ? 5 : 8);
      c.fillStyle = rnd() < 0.24 + t * 0.2 ? 'rgba(214,204,188,.75)' : 'rgba(255,253,249,.92)'; c.beginPath(); c.ellipse(px, py, r2, r2 * 0.62, (rnd() - 0.5) * 1.2, 0, 6.2832); c.fill(); }
    c.restore(); return { yT: yF - ry * 0.12 }; }
  // canasto de mimbre (cubre el pie): tejido en filas que siguen la curva, borde trenzado, y el tronco sale de adentro
  function pieCanasto(c, cx, yF, m, rnd){ var hC = m ? 60 : 94, rT = m ? 80 : 124, rB = rT * 1.1, ryT = rT * 0.23, ryB = rB * 0.23, yT = yF - hC, yBo = yF + ryB * 0.3, s = m ? 7 : 9, w = m ? 12 : 16, y, x, j = 0;
    c.save(); c.fillStyle = 'rgba(0,0,0,.5)'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.beginPath(); c.ellipse(cx, yBo, rB * 1.04, ryB, 0, 0, 6.2832); c.fill(); c.restore();
    c.save(); c.beginPath(); c.moveTo(cx - rT, yT); c.lineTo(cx - rB, yBo); c.ellipse(cx, yBo, rB, ryB, 0, Math.PI, 0, true); c.lineTo(cx + rT, yT); c.ellipse(cx, yT, rT, ryT, 0, 0, Math.PI, false); c.closePath();
    c.fillStyle = '#6a4421'; c.fill(); c.clip();
    for (y = yT - 2; y < yBo + ryB + s; y += s, j++) { var tt = Math.max(0, Math.min(1, (y - yT) / (yBo - yT))), rr = rT + (rB - rT) * tt, ry2 = ryT + (ryB - ryT) * tt;
      for (x = -rr - w + (j % 2 ? w / 2 : 0); x < rr + w; x += w) { var u = Math.max(-1, Math.min(1, x / rr)), yy = y + ry2 * Math.sqrt(1 - u * u), cl = (Math.round(x / w) + j) % 2;
        c.fillStyle = cl ? '#d9ae6e' : '#b08040'; c.beginPath(); c.ellipse(cx + x, yy, w * 0.52, s * 0.44, 0, 0, 6.2832); c.fill();
        c.fillStyle = 'rgba(255,240,205,.35)'; c.beginPath(); c.ellipse(cx + x - 1, yy - s * 0.16, w * 0.34, s * 0.14, 0, 0, 6.2832); c.fill(); } }
    var gs = c.createLinearGradient(cx - rB, 0, cx + rB, 0); gs.addColorStop(0, 'rgba(30,14,4,.72)'); gs.addColorStop(0.3, 'rgba(30,14,4,0)'); gs.addColorStop(0.6, 'rgba(255,230,180,.08)'); gs.addColorStop(1, 'rgba(30,14,4,.66)'); c.fillStyle = gs; c.fillRect(cx - rB - 4, yT - ryT - 4, rB * 2 + 8, hC + ryT + ryB * 2 + 8);
    var gb = c.createLinearGradient(0, yBo - 10, 0, yBo + ryB); gb.addColorStop(0, 'rgba(20,8,2,0)'); gb.addColorStop(1, 'rgba(20,8,2,.55)'); c.fillStyle = gb; c.fillRect(cx - rB - 4, yBo - 10, rB * 2 + 8, ryB + 14); c.restore();
    function borde(a0, a1){ var k; c.save(); c.lineCap = 'butt'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.strokeStyle = '#7d5226'; c.lineWidth = m ? 9 : 13; c.beginPath(); c.ellipse(cx, yT, rT, ryT, 0, a0, a1); c.stroke(); c.shadowColor = 'transparent';
      for (k = 0; k < 2; k++) { c.strokeStyle = k ? '#f0cf98' : '#c79a5c'; c.lineWidth = (m ? 9 : 13) * (k ? 0.3 : 0.74); c.setLineDash([m ? 7 : 10, m ? 4 : 5]); c.lineDashOffset = k ? -2 : 0; c.beginPath(); c.ellipse(cx, yT - k, rT, ryT, 0, a0, a1); c.stroke(); } c.restore(); }
    borde(Math.PI, 6.2832); c.fillStyle = '#170d06'; c.beginPath(); c.ellipse(cx, yT, rT - (m ? 4 : 6), ryT - 2, 0, 0, 6.2832); c.fill();
    return { yT: yT + ryT * 0.55, recto: 1, frente: function(){ borde(0, Math.PI); } }; }
  // cajón de madera: tres tablas al frente, postes en las esquinas y clavos; el tronco sale de adentro
  function pieCajon(c, cx, yF, m, rnd){ var wC = m ? 178 : 276, hC = m ? 64 : 98, d = m ? 15 : 22, x0 = cx - wC / 2, yT = yF - hC + d, yBo = yF + d * 0.7, i, k, po = m ? 15 : 22, bh = (yBo - yT - 4) / 3;
    c.save(); c.fillStyle = 'rgba(0,0,0,.5)'; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 28; c.shadowOffsetY = 10; c.fillRect(x0 + 4, yBo - 12, wC - 8, 12); c.restore();
    c.fillStyle = '#150c06'; c.beginPath(); c.moveTo(x0, yT); c.lineTo(x0 + wC, yT); c.lineTo(x0 + wC - d * 0.8, yT - d); c.lineTo(x0 + d * 0.8, yT - d); c.closePath(); c.fill();
    c.strokeStyle = '#8a5f35'; c.lineWidth = m ? 4 : 6; c.beginPath(); c.moveTo(x0 + d * 0.8, yT - d); c.lineTo(x0 + wC - d * 0.8, yT - d); c.stroke();
    function frente(){ c.save();
      for (i = 0; i < 3; i++) { var y = yT + i * (bh + 2), g = c.createLinearGradient(0, y, 0, y + bh); g.addColorStop(0, '#c59663'); g.addColorStop(0.5, '#a97a48'); g.addColorStop(1, '#7d5630'); c.fillStyle = '#2a170b'; c.fillRect(x0, y - 2, wC, bh + 4); c.fillStyle = g; c.fillRect(x0, y, wC, bh);
        for (k = 0; k < (m ? 9 : 14); k++) { var gy = y + 2 + rnd() * (bh - 4), gx = x0 + rnd() * wC * 0.7, gl = wC * (0.15 + rnd() * 0.3); c.strokeStyle = rnd() < 0.5 ? 'rgba(60,34,12,.4)' : 'rgba(255,225,180,.22)'; c.lineWidth = 0.8 + rnd(); c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + gl / 2, gy + (rnd() - 0.5) * 4, gx + gl, gy + (rnd() - 0.5) * 2); c.stroke(); }
        if (rnd() < 0.8) { var nx = x0 + po * 1.8 + rnd() * (wC - po * 3.6), ny = y + bh * (0.35 + rnd() * 0.3); c.fillStyle = 'rgba(52,28,10,.75)'; c.beginPath(); c.ellipse(nx, ny, bh * 0.2, bh * 0.13, 0, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(52,28,10,.4)'; c.lineWidth = 1; c.beginPath(); c.ellipse(nx, ny, bh * 0.36, bh * 0.22, 0, 0, 6.2832); c.stroke(); } }
      for (i = 0; i < 2; i++) { var px = i ? x0 + wC - po : x0, gp2 = c.createLinearGradient(px, 0, px + po, 0); gp2.addColorStop(0, '#b98b58'); gp2.addColorStop(0.5, '#d6a973'); gp2.addColorStop(1, '#8c623a'); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - 1.5, yT - 2, po + 3, yBo - yT + 2); c.fillStyle = gp2; c.fillRect(px, yT - 3, po, yBo - yT + 3);
        for (k = 0; k < 3; k++) { var cy2 = yT + k * (bh + 2) + bh / 2; c.fillStyle = '#3a2413'; c.beginPath(); c.arc(px + po / 2, cy2, m ? 2 : 2.8, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(255,240,210,.6)'; c.beginPath(); c.arc(px + po / 2 - 0.6, cy2 - 0.7, m ? 0.7 : 1, 0, 6.2832); c.fill(); } }
      var gs = c.createLinearGradient(x0, 0, x0 + wC, 0); gs.addColorStop(0, 'rgba(20,8,2,.5)'); gs.addColorStop(0.25, 'rgba(20,8,2,0)'); gs.addColorStop(0.7, 'rgba(20,8,2,0)'); gs.addColorStop(1, 'rgba(20,8,2,.55)'); c.fillStyle = gs; c.fillRect(x0, yT - 3, wC, yBo - yT + 3);
      c.fillStyle = 'rgba(255,235,200,.5)'; c.fillRect(x0, yT - 3, wC, 1.5); c.restore(); }
    return { yT: yT - d * 0.45, recto: 1, frente: frente }; }
  function escena4(es, bolas, regalos, m, W, T){ T = T || TEMAS[1];
    var pos0 = m ? POS_M : POS_PC, sube = m ? 44 : 30, pos = pos0.map(function(q){ return [q[0], q[1] - sube]; }), H = m ? 1234 : 790, i, j, cx = W / 2, Z = m ? 1.22 : 1.5, PW = m ? 132 : 170;
    if (bolas.length < 5) { var ult = pos[Math.max(0, bolas.length - 1)][1]; H = Math.max(m ? 620 : 700, ult + (m ? 380 : 430)); }
    var filas = m ? Math.ceil(regalos.length / 2) : (regalos.length ? 1 : 0);
    var altoM = m ? 150 : 0;                                                  // en el celular el montón va entre el tronco y los regalos
    var IM = T.img || null, Wb = IM ? (m ? Math.round(660 * 16 / 9) : W) : 0, hB = Wb * 9 / 16, y0 = IM ? Math.round(H - IM.f * hB) : 0;      // con fondo de imagen, piso y tronco salen de ella
    var yPiso = IM ? Math.round(y0 + IM.g * hB) : H + (m ? 104 : 124), yBase = IM ? Math.round(y0 + IM.t * hB) : yPiso + (m ? 78 : 112), yReg = m ? yBase + altoM : yPiso - 110, altoReg = m ? filas * 322 + 6 : (regalos.length ? 372 : 0);
    var total = (m ? yReg + altoReg + 34 : yPiso + 548), arco = m ? 46 : 118, Lmax = 225 * (m ? 0.78 : 1) * Z, yB = H - Lmax * 0.86;
    function yInf(x){ var u = (x - cx) / (W / 2); return yB + arco * u * u; }
    var sem = 17; function az(){ sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }
    function libre(x, y, mx, my){ for (var q = 0; q < bolas.length; q++) { var px = pos[q][0] / 100 * W, py = pos[q][1]; if (Math.abs(x - px) < PW / 2 + mx && y > py - 30 && y < py + (m ? 300 : 350) + my) return false; }
      if (Math.abs(x - cx) < Math.min(330, W * 0.5) && y < (m ? 250 : 240)) return false; return y < yInf(x) + Lmax * 0.45; }
    var topB = H - (m ? 200 : 250), h = '<canvas class="xm-base5" aria-hidden="true" style="top:' + topB + 'px"></canvas>';
    if (IM) { var src = 'navidad/fondos/e' + IM.n, ys;
      h = '<div class="xm-fa" style="height:' + (y0 + 50) + 'px;background-image:url(' + src + '-a.webp);background-size:' + Wb + 'px ' + hB.toFixed(1) + 'px"></div>'
        + '<div class="xm-fb" style="top:' + y0 + 'px;height:' + Math.ceil(hB) + 'px;background-image:url(' + src + '-b.webp);background-size:' + Wb + 'px ' + hB.toFixed(1) + 'px"></div>';
      for (ys = y0 + 50; ys > 120; ys -= hB) h += guirnalda(ys - 22, W, IM.luz, m); }
    // ── bajo el árbol: toda la base LLENA de perfumes y cajas, pegados a los regalos con producto (Ger: "más pegados a los regalos",
    //    "toda la base llena", "sin una veta de separación"). Son los 48 perfumes más vendidos de Belle (32 árabes + 16
    //    internacionales; fotos reales recortadas, en navidad/frascos/), cajas de regalo y el osito. Los regalos con producto van
    //    en distintas posiciones (POSG: corrimiento, giro y tamaño de cada uno) y el montón se arma DESPUÉS de dibujarlos, midiendo
    //    dónde quedó cada uno (monton()): por columnas, de atrás hacia adelante, sin cortes; debajo de un regalo la columna
    //    arranca pegada a su base (sin taparle el nombre) y entre regalos sigue de largo. Para que no quede plano: las cajas se
    //    dibujan con sus tres caras, hay perfumes parados sobre cajas, cada cosa gira un poco según de qué lado del tronco está,
    //    lleva su sombra en el piso y una capa de luz y sombra con su misma silueta. Es adorno: no se toca ni se compra. ──
    var FR = [1.4, 0.86, 1.067, 1.233, 0.673, 1.143, 1.033, 1.227, 1.117, 0.887, 0.83, 1.21, 0.833, 1.267, 1.093, 1.043, 0.933, 0.94, 0.483, 0.977, 1.107, 1.013, 1.173, 0.75, 0.87, 0.783, 0.567, 1.353, 1.22, 0.907,
      1.067, 0.803, 1.067, 1.037, 0.907, 1.117, 0.937, 1.237, 1.18, 1.057, 1.443, 0.877, 1.037, 1.317, 1.14, 0.91, 0.963, 0.773], NF = FR.length;
    var RG = T.rg, pieAlto = (T.base.pie === 'canasto' || T.base.pie === 'cajon') ? (m ? 16 : 26) : 0;       // con canasto o cajón el montón arranca un poco más adelante, para que se vean
    var POSG = m ? [[0, 0, -3, 1], [0, 16, 2.5, 1], [4, 6, 2.5, 1], [-2, -8, -3, 1]] : [[12, -46, -3.5, 0.95], [0, 22, 2.5, 1.04], [0, -14, -2, 1], [-10, 30, 4, 1.06]];
    var ord = [0, 20, 6, 3, 31, 21, 9, 12, 34, 23, 1, 14, 37, 24, 5, 10, 40, 27, 7, 16, 43, 28, 2, 19, 45, 22, 13, 4, 47, 29, 8, 17, 30, 25, 11, 15, 32, 26, 18, 33, 35, 36, 38, 39, 41, 42, 44, 46];   // mezclados: árabes e internacionales intercalados
    function monton(){ var GB = [], rgEl = es.querySelector('#xmRegalos'), gs = rgEl ? rgEl.querySelectorAll('.xm-g3') : [], i, k, s2 = 53, uso = [], ng = 0, C = [], SL = [];
      function r2(){ s2 = (s2 * 9301 + 49297) % 233280; return s2 / 233280; }
      for (i = 0; i < gs.length; i++) { var el = gs[i], T = POSG[i % 4], tp = el.querySelector('.tapa'), wg = el.offsetWidth, hg = el.offsetHeight;
        el.style.setProperty('--tx', T[0] + 'px'); el.style.setProperty('--ty', T[1] + 'px'); el.style.setProperty('--ro', T[2] + 'deg'); el.style.setProperty('--es', T[3]); if (!wg) continue;
        var bx = rgEl.offsetLeft + el.offsetLeft + wg / 2 + T[0], by = rgEl.offsetTop + el.offsetTop + hg + T[1];
        GB.push({ x0: bx - wg * T[3] / 2, x1: bx + wg * T[3] / 2, yT: by - (hg - (tp ? tp.offsetTop : hg * 0.25)) * T[3], yB: by }); }
      var yMax = m ? yBase + 40 : yPiso + 210, xL = cx - (m ? W * 0.44 : 520), xR = cx + (m ? W * 0.44 : 520);
      if (GB.length) { yMax = -1e9; xL = 1e9; xR = -1e9; for (i = 0; i < GB.length; i++) { yMax = Math.max(yMax, GB[i].yB); xL = Math.min(xL, GB[i].x0 - (m ? 30 : 150)); xR = Math.max(xR, GB[i].x1 + (m ? 30 : 150)); } }
      xL = Math.max(m ? 30 : 66, xL); xR = Math.min(W - (m ? 30 : 66), xR);
      var yFr = yMax + (m ? 124 : 166), tot = yFr + (m ? 16 : 20), hs = Math.max(cx - xL, xR - cx, 60), yB0 = yBase - (m ? 4 : 14) + pieAlto, hA = m ? 50 : 66, hZ = m ? 84 : 132, sx = m ? 54 : 80, zB = m ? 3 : 2;
      function alto(y){ var t = Math.max(0, Math.min(1, (y - yB0) / (yFr - yB0))); return hA + (hZ - hA) * t; }
      function yAtr(x){ var t = Math.abs(x - cx) / hs; return Math.abs(x - cx) < (m ? 36 : 58) ? yBase + (m ? 12 : 16) + pieAlto : yB0 + (m ? 26 : 44) * t * t; }
      function yAde(x){ var t = (x - cx) / hs; return yFr - (m ? 12 : 54) * t * t; }
      function tramo(x, ya, yb, z, c, fijo){ var y = ya, n = 0; while (y <= yb + 1) { SL.push({ x: x + (n ? (r2() - 0.5) * sx * 0.5 : 0), y: y, h: n || !fijo ? alto(y) * (0.93 + r2() * 0.14) : fijo, z: z, c: c, r: n }); n++; y += alto(y) * (m ? 0.56 : 0.52) * (0.9 + r2() * 0.2); } }
      var nc = Math.max(2, Math.round((xR - xL) / sx)), col, x, gg, h1, wm = alto(yFr) * 0.3;
      for (col = 0; col <= nc; col++) { x = xL + (xR - xL) * col / nc + (col && col < nc ? (r2() - 0.5) * sx * 0.3 : 0); gg = [];
        for (i = 0; i < GB.length; i++) if (x > GB[i].x0 - wm && x < GB[i].x1 + wm) gg.push(GB[i]);
        gg.sort(function(p, q){ return p.yB - q.yB; });
        var ya = yAtr(x) + (col % 2 ? alto(yAtr(x)) * 0.26 : 0);
        if (!gg.length) { tramo(x, ya, yAde(x), 0, col); continue; }
        tramo(x, ya, gg[0].yT + 6, zB, col);                                                                   // detrás del regalo (se asoman por arriba)
        for (k = 0; k < gg.length - 1; k++) { h1 = alto(gg[k].yB + 60); tramo(x, gg[k].yB + 2 + h1, gg[k + 1].yT + 6, zB, col, h1); }   // entre un regalo y el de abajo
        h1 = alto(gg[gg.length - 1].yB + 90) * (0.94 + r2() * 0.1); tramo(x, gg[gg.length - 1].yB + (m ? 3 : -3) + h1, yAde(x), 6, col, h1); }   // adelante: pegado a la base del regalo
      for (i = 0; i < SL.length; i++) { var sl = SL[i]; if (sl.z) continue; sl.z = 6; for (k = 0; k < GB.length; k++) if (sl.y < GB[k].yB + 4 && sl.x > GB[k].x0 - 90 && sl.x < GB[k].x1 + 90) sl.z = zB; }
      SL.sort(function(p, q){ return q.y - p.y; });                                                             // de adelante hacia atrás: los más vendidos quedan adelante, enteros
      function tomar(){ for (var t = 0; t < NF; t++) if (!uso[ord[t]]) { uso[ord[t]] = 1; return ord[t]; } return -1; }
      function pon(t, x, y, a, z, clave){ var e = { t: t, x: x, y: y, h: a, z: z, k: clave == null ? y : clave }; if (t === 'f') { e.n = tomar(); if (e.n < 0) return null; e.g = r2() < 0.28 ? (r2() - 0.5) * 13 : (r2() - 0.5) * 4; } else if (t === 'r') { e.n = ng++ % 6; e.g = (r2() - 0.5) * 5; } C.push(e); return e; }
      var io = 0, mej = 1e9; for (i = 0; i < Math.min(SL.length, nc); i++) { var dd = Math.abs(SL[i].x - cx); if (dd < mej) { mej = dd; io = i; } }
      for (i = 0; i < SL.length; i++) { sl = SL[i]; var tipo = (sl.c * 7 + sl.r * 3 + 1) % 10;
        if (i === io) { pon('o', sl.x, sl.y, sl.h * 1.05, sl.z); continue; }
        if (tipo >= 3 && pon('f', sl.x, sl.y, sl.h, sl.z)) continue;
        pon('r', sl.x, sl.y - 3, sl.h * 0.94, sl.z); if (tipo === 0 && sl.y < yFr - 50) pon('f', sl.x + sl.h * 0.05, sl.y - 3 - sl.h * 0.56, sl.h * 0.72, sl.z, sl.y - 2.5); }     // un perfume parado arriba de una caja
      C.sort(function(p, q){ return p.k - q.k; });
      var o = '<div class="xm-ms" style="left:' + cx.toFixed(0) + 'px;top:' + ((yB0 + yFr) / 2 + 40).toFixed(0) + 'px;width:' + (hs * 2.3).toFixed(0) + 'px;height:' + ((yFr - yB0) * 1.15).toFixed(0) + 'px"></div>';
      for (i = 0; i < C.length; i++) { var e = C[i], d = Math.max(0, Math.min(1, (e.k - yB0) / (yFr - yB0))), z = e.z, luz = (0.74 + 0.26 * d).toFixed(2), uu = Math.max(-1, Math.min(1, (e.x - cx) / hs));
        if (e.t === 'f') { var af = FR[e.n], wf = e.h * af, rad = e.g * Math.PI / 180, ca = Math.abs(Math.cos(rad)), sa = Math.abs(Math.sin(rad)), hv = (e.h * ca + wf * sa) / 2, wv = wf * ca + e.h * sa, src = 'navidad/frascos/f' + (e.n < 9 ? '0' : '') + (e.n + 1) + '.webp';
          o += '<i class="xm-fs" style="left:' + e.x.toFixed(0) + 'px;top:' + e.y.toFixed(0) + 'px;--w:' + (wv * 1.16).toFixed(0) + 'px;z-index:' + z + '"></i>'
            + '<div class="xm-fr ' + (uu < 0 ? 'iz' : 'de') + '" style="left:' + e.x.toFixed(0) + 'px;top:' + (e.y - hv).toFixed(0) + 'px;--h:' + e.h.toFixed(0) + 'px;--a:' + af + ';--g:' + e.g.toFixed(1) + 'deg;--ry:' + (uu * 15).toFixed(1) + 'deg;--b:' + luz + ';--o:' + (0.56 - 0.3 * d).toFixed(2) + ';z-index:' + z + '">'
            + '<img src="' + src + '" alt="" loading="lazy" decoding="async"><i class="sh" style="-webkit-mask-image:url(' + src + ');mask-image:url(' + src + ')"></i></div>'; }
        else if (e.t === 'r') o += '<div class="xm-j4 rg" style="left:' + e.x.toFixed(0) + 'px;top:' + (e.y + e.h * 0.067).toFixed(0) + 'px;--w:' + e.h.toFixed(0) + 'px;--g:' + e.g.toFixed(1) + 'deg;--b:' + luz + ';z-index:' + z + '">' + A.regalito(RG[e.n][0], RG[e.n][1], RG[e.n][2], uu > 0 ? -1 : 1, RG[e.n][3]) + '</div>';
        else o += '<i class="xm-fs" style="left:' + e.x.toFixed(0) + 'px;top:' + e.y.toFixed(0) + 'px;--w:' + (e.h * 1.1).toFixed(0) + 'px;z-index:' + z + '"></i><div class="xm-j4 oso" style="left:' + e.x.toFixed(0) + 'px;top:' + e.y.toFixed(0) + 'px;--w:' + e.h.toFixed(0) + 'px;z-index:' + z + '">' + A.oso() + '</div>'; }
      return { h: o, total: tot }; }
    h += '<canvas class="xm-lienzo" aria-hidden="true"></canvas>';
    // luces cálidas: tiras que cruzan el follaje
    var col = T.luz, luces = [], nl = 0, pasoY = m ? 126 : 142, pasoX = m ? 50 : 66, nt = 0;
    for (var y0 = m ? 150 : 84; y0 < H + arco; y0 += pasoY, nt++) { var dir = nt % 2 ? 1 : -1;
      for (var x = -10; x < W + 10; x += pasoX) { var u = (x - cx) / (W / 2), y = y0 + dir * u * (m ? 34 : 52) + 30 * Math.cos(u * 3.1) + (az() - 0.5) * 20, xx = x + (az() - 0.5) * 18;
        if (xx < 8 || xx > W - 8 || y > yInf(xx) + Lmax * 0.5 || !libre(xx, y, -14, -40)) continue;
        luces.push([xx, y, col[nl % col.length]]);
        h += '<i class="xm-luzar" style="left:' + xx.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--c:' + col[nl % col.length] + ';--d:-' + ((nl % 6) * 0.45).toFixed(2) + 's"></i>'; nl++; } }
    // adornos pintados: bolas de vidrio, piñas, moños, bayas y bastones, repartidos en el follaje
    var AD = [], gx = m ? 128 : 198, gy = m ? 152 : 176, na = 0, fila = 0;
    for (var yy = m ? 210 : 130; yy < H + arco; yy += gy, fila++) { for (var xg = gx * 0.3 + (fila % 2 ? gx * 0.5 : 0); xg < W; xg += gx) {
        var bx = xg + (az() - 0.5) * gx * 0.5, by = yy + (az() - 0.5) * gy * 0.45; if (bx < 34 || bx > W - 34 || by > yInf(bx) + Lmax * 0.3 || !libre(bx, by, 38, 20)) continue; AD.push([na % 8, bx, by, na]); na++; } }
    function adornos(c){ var k, e, r;
      try { if (T.guir) T.guir(c, W, H, m); } catch (e1) {}
      for (k = 0; k < AD.length; k++) { e = AD[k]; r = (m ? 17 : 24) + (e[3] % 3) * (m ? 3 : 5); try { T.ad(c, e[0], e[1], e[2], r, m); } catch (e2) {} } }
    // profundidad: sombra en los bordes y luces fuera de foco adelante
    h += '<div class="xm-vin5" style="height:' + (H + 60) + 'px"></div><div class="xm-bok5">';
    var BK = [[4, 9, 150], [93, 6, 190], [86, 46, 120], [2, 52, 130], [50, 2, 110], [97, 78, 100]];
    for (i = 0; i < (m ? 4 : 6); i++) h += '<i style="left:' + BK[i][0] + '%;top:' + (BK[i][1] / 100 * H).toFixed(0) + 'px;width:' + (m ? BK[i][2] * 0.6 : BK[i][2]) + 'px;height:' + (m ? BK[i][2] * 0.6 : BK[i][2]) + 'px;background:' + T.bok[i] + ';--d:-' + (i * 1.3) + 's"></i>';
    h += '</div>';
    // cartel colgado
    h += '<div class="xm-t5"><i class="s1"></i><i class="s2"></i><div class="pl"><b class="nv"></b><small>' + (HOY.length ? 'Ofertas de hoy' : 'Navidad en Belle') + '</small><h2>Ofertas de <em>Navidad</em></h2><b class="dia">Ofertas diferentes todos los días</b><p>Tocá una bolita o un regalo para verlo. <span data-xmcd="1"></span></p></div></div>';
    for (i = 0; i < bolas.length; i++) h += b3HTML(bolas[i], i, pos[i][0] / 100 * W, pos[i][1], PW, m);
    if (regalos.length) { h += '<div id="xmRegalos" class="xm-r3 xm-r5" style="top:' + yReg + 'px">'; for (i = 0; i < regalos.length; i++) h += g3HTML(regalos[i], i); h += '</div>'; }
    es.style.background = IM ? IM.suelo : T.fondo; es.style.height = total + 'px'; es.innerHTML = h; var mt = monton(); total = Math.round(mt.total); es.style.height = total + 'px'; es.insertAdjacentHTML('beforeend', mt.h); animar(es);
    if (IM) return;
    pintarBase(es.querySelector('.xm-base5'), W, total - topB, m, { cx: cx, yPiso: yPiso - topB, yBase: yBase - topB, tw: m ? 84 : 132, rx: m ? Math.min(W * 0.43, 180) : 340, b: T.base });
    pintarPino(es.querySelector('.xm-lienzo'), W, H, m, { cx: cx, yB: yB, hwT: W * 0.82, sl: 0.06, zoom: Z, arco: arco, adornos: adornos, bajo: arco + Lmax * 1.25, pal: T.pal, int: T.int, som: T.som, nsom: T.nsom, aguja: T.aguja, nieve: T.nieve }, luces);
  }
  // la base: pared, zócalo, piso de tablas en perspectiva, pie del árbol y tronco. Colores y piezas salen del tema (o.b).
  function pintarBase(cv, W, alto, m, o){ if (!cv || !cv.getContext) return; var lite = document.documentElement.classList.contains('lite'), dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, m ? 2 : 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(alto * dpr); cv.style.width = W + 'px'; cv.style.height = alto + 'px';
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); var s = 9173, cx = o.cx, yP = o.yPiso, i, k, B = o.b || TEMAS[1].base, zh = m ? 22 : 30, VA = B.vinA == null ? 0.72 : B.vinA; function rnd(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    // pared del fondo y lo que tenga (paneles, molduras, ladrillo, ventanas), con el resplandor de las luces
    var gp = c.createLinearGradient(0, 0, 0, yP); gp.addColorStop(0, B.pared[0]); gp.addColorStop(1, B.pared[1]); c.fillStyle = gp; c.fillRect(0, 0, W, yP);
    if (B.muro && MUROS[B.muro]) { c.save(); try { MUROS[B.muro](c, W, yP - zh, m, cx, rnd, B); } catch (e) {} c.restore(); }
    var gl = c.createRadialGradient(cx, yP - 30, 10, cx, yP - 30, W * 0.55); gl.addColorStop(0, 'rgba(' + B.brillo + ',.4)'); gl.addColorStop(0.45, 'rgba(' + B.brillo + ',.12)'); gl.addColorStop(1, 'rgba(' + B.brillo + ',0)'); c.fillStyle = gl; c.fillRect(0, 0, W, yP);
    var gz = c.createLinearGradient(0, yP - zh, 0, yP); gz.addColorStop(0, B.zoc[0]); gz.addColorStop(0.2, B.zoc[1]); gz.addColorStop(1, B.zoc[2]); c.fillStyle = gz; c.fillRect(0, yP - zh, W, zh);
    c.fillStyle = 'rgba(255,255,255,.26)'; c.fillRect(0, yP - zh, W, 1.5);
    // piso de madera en perspectiva: las tablas se juntan en un punto de fuga detrás del árbol
    var yb = alto, vy = yP - (m ? 260 : 210), pw = (m ? 92 : 128) * (B.pw || 1), N = Math.ceil(W / pw) + 6;
    var gf = c.createLinearGradient(0, yP, 0, yb); gf.addColorStop(0, B.piso[0]); gf.addColorStop(0.3, B.piso[1]); gf.addColorStop(1, B.piso[2]); c.fillStyle = gf; c.fillRect(0, yP, W, yb - yP);
    function xh(xb){ return cx + (xb - cx) * (yP - vy) / (yb - vy); }
    for (k = -N; k < N; k++) { var xa = cx + k * pw, xb2 = xa + pw, tono = rnd();
      c.fillStyle = tono < 0.5 ? 'rgba(' + B.tO + ',' + (0.05 + tono * 0.24).toFixed(2) + ')' : 'rgba(' + B.tC + ',' + ((tono - 0.5) * 0.2).toFixed(2) + ')';
      c.beginPath(); c.moveTo(xh(xa), yP); c.lineTo(xh(xb2), yP); c.lineTo(xb2, yb); c.lineTo(xa, yb); c.closePath(); c.fill();
      for (i = 0; i < 4; i++) { var fv = rnd(), xv = xa + pw * (0.12 + fv * 0.76); c.strokeStyle = 'rgba(' + B.tO + ',' + (0.1 + rnd() * 0.14).toFixed(2) + ')'; c.lineWidth = 0.6 + rnd(); c.beginPath(); c.moveTo(xh(xv), yP); c.lineTo(xv + (rnd() - 0.5) * 8, yb); c.stroke(); }
      var nj = 1 + Math.floor(rnd() * 2); for (i = 0; i < nj; i++) { var tt = Math.pow(0.15 + rnd() * 0.85, 1.7), yj = yP + (yb - yP) * tt, f2 = (yj - vy) / (yb - vy); c.strokeStyle = 'rgba(' + B.tO + ',.6)'; c.lineWidth = 0.8 + tt * 1.4; c.beginPath(); c.moveTo(cx + (xa - cx) * f2, yj); c.lineTo(cx + (xb2 - cx) * f2, yj); c.stroke(); }
      if (B.nudos && rnd() < 0.7) { var tn = 0.25 + rnd() * 0.7, yn = yP + (yb - yP) * tn, fn = (yn - vy) / (yb - vy), xn = cx + (xa + pw * (0.3 + rnd() * 0.4) - cx) * fn, rn = (3 + rnd() * 5) * fn;
        c.fillStyle = 'rgba(' + B.tO + ',.55)'; c.beginPath(); c.ellipse(xn, yn, rn, rn * 0.42, 0, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(' + B.tO + ',.3)'; c.lineWidth = 1; c.beginPath(); c.ellipse(xn, yn, rn * 2, rn * 0.86, 0, 0, 6.2832); c.stroke(); }
      c.strokeStyle = 'rgba(' + B.tO + ',.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(xh(xa), yP); c.lineTo(xa, yb); c.stroke();
      c.strokeStyle = 'rgba(' + B.tC + ',.1)'; c.lineWidth = 1; c.beginPath(); c.moveTo(xh(xa) + 1.2, yP); c.lineTo(xa + 2.2, yb); c.stroke(); }
    // charco de luz y sombra del árbol sobre el piso
    c.save(); c.translate(cx, o.yBase + 10); c.scale(1, 0.3); var gc = c.createRadialGradient(0, 0, 10, 0, 0, W * 0.6); gc.addColorStop(0, 'rgba(' + B.charco + ',.5)'); gc.addColorStop(0.5, 'rgba(' + B.charco + ',.16)'); gc.addColorStop(1, 'rgba(' + B.charco + ',0)');
    c.globalCompositeOperation = 'screen'; c.fillStyle = gc; c.beginPath(); c.arc(0, 0, W * 0.6, 0, 6.2832); c.fill(); c.restore();
    var gs = c.createLinearGradient(0, 0, W, 0); gs.addColorStop(0, 'rgba(' + B.vin + ',' + VA + ')'); gs.addColorStop(0.22, 'rgba(' + B.vin + ',0)'); gs.addColorStop(0.78, 'rgba(' + B.vin + ',0)'); gs.addColorStop(1, 'rgba(' + B.vin + ',' + VA + ')'); c.fillStyle = gs; c.fillRect(0, 0, W, yb);
    var gd = c.createLinearGradient(0, yb - 70, 0, yb); gd.addColorStop(0, 'rgba(' + B.vin + ',0)'); gd.addColorStop(1, 'rgba(' + B.vin + ',' + (VA * 0.7).toFixed(2) + ')'); c.fillStyle = gd; c.fillRect(0, yb - 70, W, 70);
    // pie del árbol
    var rx = o.rx, ry = rx * 0.26, yF = o.yBase, pie = null;
    try { if (B.pie === 'canasto') pie = pieCanasto(c, cx, yF, m, rnd); else if (B.pie === 'cajon') pie = pieCajon(c, cx, yF, m, rnd); else if (B.pie === 'piel') pie = piePiel(c, cx, yF, rx * 1.1, ry * 1.25, m, rnd); else pie = pieFalda(c, cx, yF, rx, ry, m, rnd, B.falda || TEMAS[1].base.falda); } catch (e) {}
    pie = pie || { yT: yF - ry * 0.18 };
    // tronco: corteza con grietas, más ancho en la base, en sombra arriba (bajo las ramas)
    var tw = o.tw, y0 = 0, y1b = pie.yT, TR = B.tronco || ['#120904', '#3b2513', '#6b4628', '#4a2f1a', '#0e0703'], an = pie.recto ? 0.56 : 0.78, gt = c.createLinearGradient(cx - tw * 0.7, 0, cx + tw * 0.7, 0); gt.addColorStop(0, TR[0]); gt.addColorStop(0.22, TR[1]); gt.addColorStop(0.42, TR[2]); gt.addColorStop(0.62, TR[3]); gt.addColorStop(1, TR[4]);
    c.save(); c.beginPath(); c.moveTo(cx - tw * 0.46, y0); c.lineTo(cx + tw * 0.46, y0); c.quadraticCurveTo(cx + tw * 0.5, y1b * 0.75, cx + tw * an, y1b); c.quadraticCurveTo(cx, y1b + ry * 0.22, cx - tw * an, y1b); c.quadraticCurveTo(cx - tw * 0.5, y1b * 0.75, cx - tw * 0.46, y0); c.closePath();
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; c.fillStyle = gt; c.fill(); c.shadowColor = 'transparent'; c.clip();
    for (i = 0; i < (m ? 70 : 120); i++) { var bx = cx + (rnd() - 0.5) * tw * 1.5, by2 = rnd() * y1b, ln = 30 + rnd() * 110, w2 = 0.8 + rnd() * 2.6, luz = rnd() < 0.38;
      c.strokeStyle = luz ? 'rgba(214,170,120,' + (0.1 + rnd() * 0.16).toFixed(2) + ')' : 'rgba(10,5,2,' + (0.35 + rnd() * 0.4).toFixed(2) + ')'; c.lineWidth = luz ? w2 * 0.8 : w2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(bx, by2); c.bezierCurveTo(bx + (rnd() - 0.5) * 10, by2 + ln * 0.33, bx + (rnd() - 0.5) * 10, by2 + ln * 0.66, bx + (rnd() - 0.5) * 8, by2 + ln); c.stroke(); }
    var SB = B.somb || '3,10,6', go = c.createLinearGradient(0, 0, 0, y1b); go.addColorStop(0, 'rgba(' + SB + ',.96)'); go.addColorStop(0.5, 'rgba(' + SB + ',.35)'); go.addColorStop(1, 'rgba(' + SB + ',0)'); c.fillStyle = go; c.fillRect(cx - tw, 0, tw * 2, y1b + 10);
    c.restore();
    if (pie.frente) { try { pie.frente(); } catch (e) {} }
  }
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

  // ══ ÁRBOL DIBUJADO (2026-12-06). Ger, después de rechazar todo lo demás: "andá por el lado del primero de toda la serie".
  //    Es el árbol plano del primer modelo (pisos con contorno de tinta, luces, cascanueces), pero cada adorno y cada regalo es distinto
  //    (A.adorno / A.regalo), el nombre va grande en una etiqueta y el precio en una pastilla roja. ══
  var AD_T = ['bola', 'estrella', 'corona', 'campana', 'casita'], RG_T = ['caja', 'sombrerera', 'cofre', 'bolsa'];
  var POSD_PC = [[13, 356], [29, 264], [50, 398], [71, 264], [87, 356]], POSD_M = [[28, 262], [72, 404], [28, 606], [72, 748], [50, 1004]];
  function pc(a, b){ return (a / b * 100).toFixed(2) + '%'; }
  function ventana(M, p){ var v = M.vt, vb = M.vb;
    return '<span class="vt ' + M.f + '" style="left:' + pc(v[0] + 2, vb[0]) + ';top:' + pc(v[1] + 2, vb[1]) + ';width:' + pc(v[2] - 4, vb[0]) + ';height:' + pc(v[3] - 4, vb[1]) + '"><img loading="lazy" decoding="async" src="' + esc(foto(p)) + '" alt=""></span>'; }
  function precioD(it){ return '<span class="px">' + (it.antes > it.ahora ? '<s>' + plata(it.antes) + '</s>' : '') + '<b>' + plata(it.ahora) + '</b></span>'; }
  function adAncho(i, m, k){ return Math.round((m ? 148 : 200 * k) * A.adorno(AD_T[i % 5]).w); }
  function adHTML(it, i, pos, m, k){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora), t = AD_T[i % 5], M = A.adorno(t), w = adAncho(i, m, k), v = M.vt, vb = M.vb;
    return '<button type="button" class="xm-ad a-' + t + '" data-xmid="' + it.id + '" style="left:' + pos[0] + '%;top:' + pos[1] + 'px;--w:' + w + 'px;--t:' + (4.6 + (i % 3) * 0.5) + 's;--d:-' + (i * 0.9) + 's;--i:' + i + '" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora)) + '">'
      + '<span class="hilo"></span><span class="cu" style="padding-top:' + pc(vb[1], vb[0]) + '">' + M.svg + ventana(M, p)
      + (d ? '<span class="xm-pct" style="left:' + pc(v[0] + v[2] - 26, vb[0]) + ';top:' + pc(v[1] - 4, vb[1]) + '">&minus;' + d + '%</span>' : '') + '</span>'
      + '<span class="eti">' + (n.marca ? '<i class="mk">' + esc(n.marca) + '</i>' : '') + '<span class="nm">' + esc(n.nombre) + '</span>' + precioD(it) + '</span></button>'; }
  function rgHTML(it, i){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora), t = RG_T[i % 4], M = A.regalo(t), v = M.vt, pl = M.pl, vb = M.vb, du = '';
    if (i % 4 === 0) du = '<div class="xm-duende" style="right:5%;bottom:79%;--w:36%;--d:-1.5s">' + A.duende('verde') + '</div>';
    if (i % 4 === 3) du = '<div class="xm-duende" style="left:26%;bottom:76%;--w:36%;--d:-6s">' + A.duende('rojo') + '</div>';
    return '<div class="xm-rgw">' + du + '<button type="button" class="xm-rg r-' + t + '" data-xmid="' + it.id + '" style="--i:' + i + '" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora)) + '">'
      + '<span class="cu" style="padding-top:' + pc(vb[1], vb[0]) + '">' + M.svg + ventana(M, p)
      + (d ? '<span class="xm-pct" style="left:' + pc(v[0] - 12, vb[0]) + ';top:' + pc(v[1] - 12, vb[1]) + '">&minus;' + d + '%</span>' : '')
      + '<span class="inf" style="left:' + pc(pl[0] + 3, vb[0]) + ';top:' + pc(pl[1] + 3, vb[1]) + ';width:' + pc(pl[2] - 6, vb[0]) + ';height:' + pc(pl[3] - 6, vb[1]) + '">' + (n.marca ? '<i class="mk">' + esc(n.marca) + '</i>' : '') + '<span class="nm">' + esc(n.nombre) + '</span></span></span>'
      + precioD(it) + '</button></div>'; }
  function escenaD(es, bolas, regalos, m, W){
    var k = m ? 1 : Math.max(0.74, Math.min(1, W / 1440)), pos = m ? POSD_M : POSD_PC, H = m ? 1330 : 800, i, j;
    if (bolas.length < 5) { var ult = pos[Math.max(0, bolas.length - 1)][1]; H = Math.max(m ? 600 : 680, ult + (m ? 330 : 380)); }
    var copa = copaSVG(W, H, m), tw = m ? 96 : 150, th = m ? 150 : 190;
    var filas = m ? Math.ceil(regalos.length / 2) : (regalos.length ? 1 : 0), anchoR = m ? Math.min(184, (W - 18 * 2 - 13) / 2) : Math.min(214, (W - 32 - 3 * 28) / 4), altoR = anchoR * 320 / 220 + 22;
    var altoReg = m ? filas * (altoR + 18) + 6 : (regalos.length ? altoR + 14 : 0);
    var total = H + (regalos.length ? altoReg + (m ? 124 : 104) : 150);
    var h = '<div class="xm-fondo-est">', sem = 3; function az(){ sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }
    for (i = 0; i < 26; i++) h += '<i style="left:' + (az() * 100).toFixed(1) + '%;top:' + (az() * 100).toFixed(1) + '%;--t:' + (2 + az() * 3).toFixed(1) + 's;--d:-' + (az() * 4).toFixed(1) + 's"></i>';
    h += '</div>';
    h += '<div class="xm-tronco" style="top:' + (H - 34) + 'px;width:' + tw + 'px;height:' + (th + 40) + 'px"></div>';
    h += copa.svg;
    // luces del árbol: una guirnalda por piso
    var col = ['#ff3b4b', '#ffc83a', '#6fc3ff', '#ff8ad1', '#fff3c4'], nl = 0, q;
    for (q = (m ? 1 : 0); q < copa.tiers.length; q++) { var t = copa.tiers[q], x0 = Math.max(-20, W / 2 - t.hw * 0.9), x1 = Math.min(W + 20, W / 2 + t.hw * 0.9), y0 = t.yb - (m ? 92 : 120), cmb = m ? 56 : 84, paso = m ? 46 : 58, cnt = Math.max(4, Math.round((x1 - x0) / paso));
      for (j = 0; j <= cnt; j++) { var u = j / cnt, x = x0 + (x1 - x0) * u, y = y0 + cmb * 4 * u * (1 - u) - (m ? 14 : 24) * Math.pow(2 * u - 1, 2);
        if (x < -6 || x > W + 6) continue;
        h += '<i class="xm-luzar" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--c:' + col[nl % 5] + ';--d:-' + ((nl % 4) * 0.55).toFixed(2) + 's"></i>'; nl++; } }
    // adornos chicos en las puntas de las ramas, lejos de los adornos con producto y del cartel
    var ad = ['rojo', 'oro', 'blanco', 'rojo', 'oro'], na = 0;
    for (q = 0; q < copa.tiers.length; q++) { var pu = copa.tiers[q].puntas;
      for (j = 0; j < pu.length; j++) { var px = pu[j][0], py = pu[j][1]; if (px < 24 || px > W - 24 || (j + q) % 2) continue;
        var lejos = true; for (i = 0; i < bolas.length; i++) { var bx = pos[i][0] / 100 * W, by = pos[i][1], bw = adAncho(i, m, k); if (Math.abs(px - bx) < bw / 2 + (m ? 26 : 36) && py > by - 60 && py < by + bw * 1.15 + (m ? 96 : 110)) lejos = false; }
        if (Math.abs(px - W / 2) < Math.min(310, W * 0.47) && py < (m ? 262 : 250)) lejos = false;
        if (!lejos) continue;
        var tipo = na % 5 === 4 ? 'b' : (na % 7 === 3 ? 'e' : (na % 6 === 1 ? 'm' : 'o'));
        h += '<div class="xm-ador" style="left:' + px.toFixed(0) + 'px;top:' + (py - 6).toFixed(0) + 'px;--w:' + (tipo === 'o' ? (m ? 28 : 36) : (m ? 26 : 34)) + 'px;--t:' + (3.8 + (na % 4) * 0.5) + 's;--d:-' + (na * 0.7).toFixed(1) + 's">'
          + (tipo === 'b' ? A.baston() : tipo === 'e' ? A.estrella() : tipo === 'm' ? A.mono(na % 2 ? '#f2b93b' : '#d81e2c') : A.bolita(ad[na % 5], na % 4)) + '</div>'; na++; } }
    // cartel, con el duende asomado
    h += '<div id="xmCartel"><div class="xm-duende" style="left:50%;margin-left:-55px;bottom:calc(100% - 100px);--w:110px;--d:-3s">' + A.duende('rojo') + '</div>'
      + '<div class="xm-ct-sogas" style="height:' + (m ? 86 : 96) + 'px"><i></i><i></i></div>'
      + '<div class="xm-ct"><small>' + (HOY.length ? 'Ofertas de hoy' : 'Navidad en Belle') + '</small><h2>Ofertas de <em>Navidad</em></h2>'
      + '<b class="dia">Ofertas diferentes todos los días</b>'
      + '<p>Tocá un adorno o un regalo para verlo. <span data-xmcd="1"></span></p></div></div>';
    for (i = 0; i < bolas.length; i++) h += adHTML(bolas[i], i, pos[i], m, k);
    h += '<svg class="xm-piso" style="height:' + (m ? 170 : 190) + 'px" viewBox="0 0 1440 190" preserveAspectRatio="none" aria-hidden="true"><path d="M0 190 V70 Q200 10 480 52 Q720 92 960 46 Q1220 0 1440 60 V190 Z" fill="#e4f1ea"/><path d="M0 190 V112 Q260 56 560 98 Q800 132 1040 90 Q1260 54 1440 104 V190 Z" fill="var(--bg-body,#faf8f4)"/></svg>';
    // regalitos de adorno a los costados (solo en pantalla ancha)
    if (!m && W >= 1180 && regalos.length) { var lado = Math.max(0, (W - (anchoR * 4 + 28 * 3)) / 2), CJ = [['#178a55', '#f2b93b', 1, 80, -100, 60], ['#d81e2c', '#fffdf7', 0, 64, -42, 46], ['#f2b93b', '#d81e2c', 0, 46, -74, 26]];
      for (i = 0; i < CJ.length; i++) { h += '<div class="xm-cj" style="left:' + (lado + CJ[i][4]).toFixed(0) + 'px;bottom:' + CJ[i][5] + 'px;--w:' + CJ[i][3] + 'px">' + A.cajita(CJ[i][0], CJ[i][1], CJ[i][2]) + '</div>'
        + '<div class="xm-cj" style="right:' + (lado + CJ[i][4]).toFixed(0) + 'px;bottom:' + CJ[i][5] + 'px;--w:' + CJ[i][3] + 'px">' + A.cajita(CJ[(i + 1) % 3][0], CJ[(i + 1) % 3][1], CJ[i][2]) + '</div>'; } }
    if (regalos.length) { h += '<div id="xmRegalos" class="xm-rd" style="top:' + (H + (m ? 66 : 34)) + 'px">'; for (i = 0; i < regalos.length; i++) h += rgHTML(regalos[i], i); h += '</div>'; }
    if (!m && W >= 1180) { h += '<div class="xm-casca" style="left:' + Math.max(8, W * 0.03) + 'px;bottom:44px;--w:124px">' + A.cascanueces('rojo') + '</div><div class="xm-casca" style="right:' + Math.max(8, W * 0.03) + 'px;bottom:44px;--w:124px;--d:-1.7s">' + A.cascanueces('verde') + '</div>'; }
    es.style.height = Math.round(total) + 'px'; es.innerHTML = h; animar(es);
  }
  function copaSVG(W, H, m){
    var cx = W / 2, n = m ? 6 : 4, out = '', defs = '', k;
    var tonos = [['#0c4a33', '#16774f'], ['#0e5239', '#1a8659'], ['#0c4a33', '#178152'], ['#0f5a3e', '#1d9160'], ['#0c4a33', '#17804f'], ['#10603f', '#1f9a63']];
    function tier(k){
      var yb = m ? H * (0.2 + 0.16 * k) : H * (0.34 + 0.22 * k), hw = m ? W * (0.56 + 0.085 * k) : W * (0.3 + 0.105 * k), yt = yb - H * (m ? 0.4 : 0.62);
      var lob = Math.max(4, Math.round(hw * 2 / (m ? 112 : 150))), paso = hw * 2 / lob, drop = m ? 26 : 34, i;
      function base(x){ var u = (x - cx) / hw; return yb - (m ? 20 : 34) * u * u; }
      var d = 'M' + (cx - hw).toFixed(1) + ' ' + base(cx - hw).toFixed(1) + ' Q' + (cx - hw * 0.55).toFixed(1) + ' ' + (yb - (yb - yt) * 0.42).toFixed(1) + ' ' + (cx - hw * 0.1).toFixed(1) + ' ' + yt.toFixed(1)
        + ' L' + (cx + hw * 0.1).toFixed(1) + ' ' + yt.toFixed(1) + ' Q' + (cx + hw * 0.55).toFixed(1) + ' ' + (yb - (yb - yt) * 0.42).toFixed(1) + ' ' + (cx + hw).toFixed(1) + ' ' + base(cx + hw).toFixed(1);
      var brillo = '', puntas = [];
      for (i = 0; i < lob; i++) { var x1 = cx + hw - (i + 0.5) * paso, x2 = cx + hw - (i + 1) * paso;
        d += ' Q' + x1.toFixed(1) + ' ' + (base(x1) + drop).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + base(x2).toFixed(1);
        puntas.push([x1, base(x1) + drop * 0.5]);
        brillo += 'M' + (x1 + paso * 0.3).toFixed(1) + ' ' + (base(x1 + paso * 0.3) - 6).toFixed(1) + ' Q' + x1.toFixed(1) + ' ' + (base(x1) + drop - 16).toFixed(1) + ' ' + (x1 - paso * 0.3).toFixed(1) + ' ' + (base(x1 - paso * 0.3) - 6).toFixed(1) + ' '; }
      d += ' Z';
      return { d: d, brillo: brillo, puntas: puntas, yb: yb, hw: hw };
    }
    var ts = []; for (k = 0; k < n; k++) ts.push(tier(k));
    for (k = n - 1; k >= 0; k--) {
      defs += '<linearGradient id="xmT' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="' + tonos[k % 6][0] + '"/><stop offset="1" stop-color="' + tonos[k % 6][1] + '"/></linearGradient><clipPath id="xmTc' + k + '"><path d="' + ts[k].d + '"/></clipPath>';
      out += '<path d="' + ts[k].d + '" fill="url(#xmT' + k + ')" stroke="#1d1a3a" stroke-width="3" stroke-linejoin="round"/>';
      out += '<path d="' + ts[k].brillo + '" fill="none" stroke="#5fd9a0" stroke-width="3" stroke-linecap="round" opacity=".42"/>';
      if (k > 0) out += '<g clip-path="url(#xmTc' + k + ')"><path d="' + ts[k - 1].d + '" transform="translate(0 ' + (m ? 18 : 26) + ')" fill="#04170f" opacity=".42"/></g>';
    }
    return { svg: '<svg class="xm-copa" width="' + W + '" height="' + (H + 60) + '" viewBox="0 0 ' + W + ' ' + (H + 60) + '" aria-hidden="true"><defs>' + defs + '</defs>' + out + '</svg>', tiers: ts };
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
  var MATA = '<svg viewBox="0 0 96 44" aria-hidden="true"><circle cx="22" cy="22" r="18.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="22" cy="22" r="13" fill="none" stroke="currentColor" stroke-width="1"/><text x="22" y="20.4" text-anchor="middle" font-size="6" font-weight="700" fill="currentColor" font-family="Georgia,serif">NAVIDAD</text><text x="22" y="28.4" text-anchor="middle" font-size="6.4" font-weight="700" fill="currentColor" font-family="Georgia,serif">2026</text><path d="M44 10 q6 -5 12 0 t12 0 t12 0 t12 0 M44 18 q6 -5 12 0 t12 0 t12 0 t12 0 M44 26 q6 -5 12 0 t12 0 t12 0 t12 0 M44 34 q6 -5 12 0 t12 0 t12 0 t12 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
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
    var top0 = m ? 318 : 392, paso = m ? 300 : 312, Hf = top0 + Math.max(1, n) * paso + (m ? 40 : 60), pie = m ? 330 : 410, H = Hf + pie;
    var BW = m ? 138 : Math.round(256 * k), BH = m ? 166 : Math.round(244 * k), TW = m ? Math.max(150, Math.min(196, Math.round(W - (W / 2 - 0.21 * ancho + BW / 2 + 8) - 8))) : Math.round(304 * Math.max(0.84, k));
    function cx(pp){ return W / 2 + (pp - 50) / 100 * ancho; }
    var P = [], h = '';
    for (i = 0; i < n; i++) P.push([cx(XP[i % 9]), top0 + i * paso + (m ? 96 : 126)]);
    function ocupado(x, y, mx, my){ var q; if (y < (m ? 300 : 330) && Math.abs(x - W / 2) < Math.min(330, W * 0.48)) return true;
      for (q = 0; q < P.length; q++) { var der = m ? (q % 2 === 1) : XP[q % 9] > 50, x0 = der ? P[q][0] - BW / 2 - TW - 16 : P[q][0] - BW / 2, x1 = der ? P[q][0] + BW / 2 : P[q][0] + BW / 2 + TW + 16;
        if (x > x0 - mx && x < x1 + mx && Math.abs(y - P[q][1]) < BH / 2 + my) return true; } return false; }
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
      + '<div class="tj"><small>' + (HOY.length ? 'Ofertas de hoy' : 'Navidad en Belle') + '</small><h2>Ofertas de <em>Navidad</em></h2><b class="dia">Ofertas diferentes todos los días</b>'
      + '<p>Bajá por el árbol siguiendo el espumillón y tocá un perfume para verlo. <span data-xmcd="1"></span></p></div></div>';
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
      adornos: function(c, rnd){ cEspumillon(c, camino, m, rnd); for (var a = 0; a < G.length; a++) { var g = G[a]; for (var b = 0; b < Math.min(g[3], g[0].length); b++) { var q = g[0][b]; try { cAdorno(c, q[0], g[1] + q[1] * k, g[2] + q[2] * k, q[3] * (m ? 0.66 : k)); } catch (e) {} } } } }, LZ); } catch (e) {}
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
  function ocultarEscena(){ var es = $('xmEscena'); if (es && es.style.display !== 'none') es.style.display = 'none'; var sl = $('xmArbolSel'); if (sl) sl.style.display = 'none'; var cab = $('xmListaCab'); if (cab && cab.style.display !== 'none') cab.style.display = 'none'; }

  // ── ficha rápida ────────────────────────────────────────────────────────────────────────────
  function itemDe(id){ var s = seleccion(); for (var i = 0; i < s.length; i++) { if (s[i].id === Number(id)) return s[i]; } return null; }
  function cerrarFicha(){ var f = $('xmFicha'); if (f && f.parentNode) f.parentNode.removeChild(f); }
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
    _obs = new MutationObserver(function(){ if (_obsT) return; _obsT = setTimeout(function(){ _obsT = 0; if (on) marcar(); }, 0); });
    _obs.__lc = lc; _obs.observe(lc, { childList: true, subtree: true }); } catch (e) {} }

  // ── aviso de vista previa ───────────────────────────────────────────────────────────────────
  function avisoPrevia(){ if (!previa() || $('xmPrevia') || window.__xmPreviaCerrada) return; var c = camp(), viva = c && c.activa !== false && !DEMO;
    var d = document.createElement('div'); d.id = 'xmPrevia';
    d.innerHTML = '<b>Vista previa de Navidad</b> · ' + (DEMO ? 'productos y precios de EJEMPLO (tocá para cerrar).' : (viva ? 'la campaña ya está al aire.' : 'así la van a ver los clientes cuando la actives.'));
    d.onclick = function(){ window.__xmPreviaCerrada = 1; if (d.parentNode) d.parentNode.removeChild(d); }; document.body.appendChild(d); }

  // ── prender / apagar ────────────────────────────────────────────────────────────────────────
  var _rec = '';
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
  function asegurar(){
    try {
      if (!sync()) { if (on) { on = false; apagar(); if (fue) termino(); }
        else if ((window.allProds || []).length && Array.isArray(window._ofertaCampaniasTodas)) { recordar(false); document.documentElement.classList.remove('xm-pre'); }   // la base dice que no está al aire
        return; }
      if (!on) { on = true; fue = true; document.documentElement.classList.add('xm'); }
      recordar(true);
      luces(); cielo(); avisoPrevia();
      var t = tabNav(); if (!t) traerPestana();
      // el link de un árbol puntual (…/navidad/2) abre derecho en la pestaña Navidad
      if (t && !window.__xmFuiArbol && previa() && /arbol/i.test(location.search + location.hash)) { window.__xmFuiArbol = 1; setTimeout(function(){ try { if (!enTab(SLUG)) irNavidad(); } catch (e) {} }, 60); }
      tabsColores(); carro(true);
      var enNav = enTab(SLUG);
      document.body.setAttribute('data-xmtab', enNav ? '1' : '0');
      if (DEMO) document.body.setAttribute('data-xmdemo', '1'); else document.body.removeAttribute('data-xmdemo');
      if (enInicio() && $('homePage')) portada();
      if (enNav) escena(); else ocultarEscena();
      tira();
      marcar(); vigilar(true);
    } catch (e) { try { console.error('[navidad]', e); } catch (e2) {} }
  }
  // al cambiar de pestaña o al rearmar la barra se acomoda en el momento (sin esperar el repaso)
  try { if (typeof switchTab === 'function') { var _st = switchTab; switchTab = function(){ var r = _st.apply(this, arguments); try { if (on) asegurar(); } catch (e) {} return r; }; window.switchTab = switchTab; } } catch (e) {}
  try { if (typeof buildTabs === 'function') { var _bt = buildTabs; buildTabs = function(){ var r = _bt.apply(this, arguments); try { if (on) { tabNav(); tabsColores(); } } catch (e) {} return r; }; window.buildTabs = buildTabs; } } catch (e) {}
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
  setInterval(asegurar, 700); setInterval(tic, 1000); setTimeout(asegurar, 60);
  window.XM = { ficha: ficha, apagar: apagar, estado: function(){ return { on: on, demo: DEMO, lista: LIST.length, hoy: HOY.length, ini: INI, fin: FIN }; } };
})();
