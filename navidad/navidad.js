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
    if (firma && refProds === prods && nProds === prods.length && Date.now() - ultimoRepaso < 8000) return true;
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
        window._ofertaCampaniaProductosOv[c.id] = ovd; window._ofertaCampaniaProductos[c.id] = idsd; }
    }
    var f = (c ? c.id : 'demo') + '|' + INI + '|' + FIN + '|' + lista.map(function(x){ return x.id + ':' + x.ahora; }).join(',') + '|' + hoy.map(function(x){ return x.id + ':' + x.ahora; }).join(',');
    if (DEMO) DEMO_FIJO = true;
    if (f !== firma) { firma = f; LIST = lista; HOY = hoy; MAPA = {}; var sl = seleccion(); for (i = 0; i < sl.length; i++) MAPA[sl[i].id] = i + 1;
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
    var n = Math.ceil(w / 52) + 1, h = ''; for (var i = 0; i < n; i++) h += '<i style="left:' + (26 + i * 52) + 'px"></i>'; l.innerHTML = h;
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
  var POS_PC = [[14, 372], [27, 250], [50, 404], [73, 250], [86, 372]], POS_M = [[27, 268], [73, 420], [27, 624], [73, 776], [50, 968]];
  function pbHTML(it, i, pos, m){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora);
    return '<button type="button" class="xm-pb c' + (i % 5) + '" data-xmid="' + it.id + '" style="left:' + pos[0] + '%;top:' + pos[1] + 'px;--t:' + (4.6 + (i % 3) * 0.5) + 's;--d:-' + (i * 0.9) + 's;--i:' + i + '" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora)) + '">'
      + '<span class="hilo"></span><span class="tapa"></span>' + (d ? '<span class="xm-pct">&minus;' + d + '%</span>' : '')
      + '<span class="esf"><span class="in"><img loading="lazy" decoding="async" src="' + esc(foto(p)) + '" alt=""></span></span>'
      + '<span class="eti">' + (n.marca ? '<span class="mk">' + esc(n.marca) + '</span>' : '') + '<span class="nm">' + esc(n.nombre) + '</span><span class="px">' + (it.antes > it.ahora ? '<s>' + plata(it.antes) + '</s>' : '') + '<b>' + plata(it.ahora) + '</b></span></span></button>'; }
  var MONO_C = ['#f2b93b', '#d81e2c', '#d81e2c', '#178a55', '#f2b93b'];   // color del moño de cada regalo
  function prHTML(it, i){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora);
    return '<button type="button" class="xm-pr g' + (i % 5) + '" data-xmid="' + it.id + '" style="--i:' + i + '" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora)) + '">'
      + '<span class="mono">' + A.mono(MONO_C[i % 5]) + '</span><span class="tapa"></span>'
      + '<span class="caja">' + (d ? '<span class="xm-pct">&minus;' + d + '%</span>' : '') + '<span class="vent"><img loading="lazy" decoding="async" src="' + esc(foto(p)) + '" alt=""></span>'
      + '<span class="inf">' + (n.marca ? '<span class="mk">' + esc(n.marca) + '</span>' : '') + '<span class="nm">' + esc(n.nombre) + '</span><span class="px">' + (it.antes > it.ahora ? '<s>' + plata(it.antes) + '</s>' : '') + '<b>' + plata(it.ahora) + '</b></span></span></span></button>'; }
  function escena(){
    var lc = $('listContainer'); if (!lc || !lc.parentNode) return;
    var sel = seleccion(), bolas = sel.slice(0, 5), regalos = sel.slice(5, 9), m = movil(), W = document.documentElement.clientWidth || window.innerWidth || 1200;
    var tipo = arbolTipo();
    var f = firma + '|' + W + '|' + (m ? 'm' : 'p') + '|a' + tipo;
    var es = $('xmEscena');
    if (es && f === firmaEscena) { if (es.style.display === 'none') es.style.display = ''; var cab0 = $('xmListaCab'); if (cab0) cab0.style.display = ''; var sl0 = $('xmArbolSel'); if (sl0) sl0.style.display = ''; return; }
    firmaEscena = f;
    if (!es) { es = document.createElement('section'); es.id = 'xmEscena'; es.setAttribute('aria-label', 'Árbol de ofertas de Navidad'); lc.parentNode.insertBefore(es, lc); }
    es.className = tipo === 2 ? 'xm-real' : tipo === 3 ? 'xm-real xm-oro' : tipo === 4 ? 'xm-cla' : ''; selector(es);
    if (tipo === 4) { _pinta++; escena4(es, bolas, regalos, m, W); listaCab(es, lc); tic(); return; }
    if (tipo === 2) { escena2(es, bolas, regalos, m, W); listaCab(es, lc); tic(); return; }
    if (tipo === 3) { escena3(es, bolas, regalos, m, W); listaCab(es, lc); tic(); return; }
    _pinta++;
    var pos = m ? POS_M : POS_PC, H = m ? 1250 : 760, i;
    if (bolas.length < 5) { var ult = pos[Math.max(0, bolas.length - 1)][1]; H = Math.max(m ? 560 : 640, ult + (m ? 290 : 330)); }
    var copa = copaSVG(W, H, m);
    var tw = m ? 96 : 150, th = m ? 150 : 190;
    var filas = m ? Math.ceil(regalos.length / 2) : (regalos.length ? 1 : 0), altoReg = m ? filas * 318 + 10 : (regalos.length ? 372 : 0);
    var total = H + (regalos.length ? altoReg + (m ? 110 : 96) : 150);
    var h = '<div class="xm-fondo-est">';
    var sem = 3; function az(){ sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }
    for (i = 0; i < 26; i++) h += '<i style="left:' + (az() * 100).toFixed(1) + '%;top:' + (az() * 100).toFixed(1) + '%;--t:' + (2 + az() * 3).toFixed(1) + 's;--d:-' + (az() * 4).toFixed(1) + 's"></i>';
    h += '</div>';
    h += '<div class="xm-tronco" style="top:' + (H - 34) + 'px;width:' + tw + 'px;height:' + (th + 40) + 'px"></div>';
    h += copa.svg;
    // luces del árbol: una guirnalda por piso, colgando entre las puntas
    var col = ['#ff3b4b', '#ffc83a', '#6fc3ff', '#ff8ad1', '#fff3c4'], nl = 0;
    for (var k = (m ? 1 : 0); k < copa.tiers.length; k++) { var t = copa.tiers[k], x0 = Math.max(-20, W / 2 - t.hw * 0.9), x1 = Math.min(W + 20, W / 2 + t.hw * 0.9), y0 = t.yb - (m ? 92 : 120), cmb = m ? 56 : 84, paso = m ? 46 : 58, cnt = Math.max(4, Math.round((x1 - x0) / paso));
      for (var j = 0; j <= cnt; j++) { var u = j / cnt, x = x0 + (x1 - x0) * u, y = y0 + cmb * 4 * u * (1 - u) - (m ? 14 : 24) * Math.pow(2 * u - 1, 2);
        if (x < -6 || x > W + 6) continue;
        h += '<i class="xm-luzar" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--c:' + col[nl % 5] + ';--d:-' + ((nl % 4) * 0.55).toFixed(2) + 's"></i>'; nl++; } }
    // adornos chicos en las puntas (lejos de las bolitas con producto)
    var ad = ['rojo', 'oro', 'blanco', 'rojo', 'oro'], na = 0;
    for (k = 0; k < copa.tiers.length; k++) { var pu = copa.tiers[k].puntas;
      for (j = 0; j < pu.length; j++) { var px = pu[j][0], py = pu[j][1]; if (px < 24 || px > W - 24 || (j + k) % 2) continue;
        var lejos = true; for (i = 0; i < bolas.length; i++) { var bx = pos[i][0] / 100 * W, by = pos[i][1]; if (Math.abs(px - bx) < (m ? 92 : 124) && py > by - 40 && py < by + (m ? 300 : 340)) lejos = false; }
        if (Math.abs(px - W / 2) < Math.min(300, W * 0.46) && py < (m ? 250 : 240)) lejos = false;       // debajo del cartel
        if (!lejos) continue;
        var tipo = na % 5 === 4 ? 'b' : (na % 7 === 3 ? 'e' : 'o');
        h += '<div class="xm-ador" style="left:' + px.toFixed(0) + 'px;top:' + (py - 6).toFixed(0) + 'px;--w:' + (tipo === 'o' ? (m ? 28 : 36) : (m ? 24 : 30)) + 'px;--t:' + (3.8 + (na % 4) * 0.5) + 's;--d:-' + (na * 0.7).toFixed(1) + 's">'
          + (tipo === 'b' ? A.baston() : tipo === 'e' ? A.estrella() : A.bolita(ad[na % 5], na % 4)) + '</div>'; na++; } }
    // cartel
    h += '<div id="xmCartel"><div class="xm-duende" style="left:50%;margin-left:-55px;bottom:calc(100% - 100px);--w:110px;--d:-3s">' + A.duende('rojo') + '</div>'
      + '<div class="xm-ct-sogas" style="height:' + (m ? 86 : 96) + 'px"><i></i><i></i></div>'
      + '<div class="xm-ct"><small>' + (HOY.length ? 'Ofertas de hoy' : 'Navidad en Belle') + '</small><h2>Ofertas de <em>Navidad</em></h2>'
      + '<p>Tocá una bolita o un regalo para verlo. <span data-xmcd="1"></span></p></div></div>';
    for (i = 0; i < bolas.length; i++) h += pbHTML(bolas[i], i, pos[i], m);
    h += '<svg class="xm-piso" style="height:' + (m ? 170 : 190) + 'px" viewBox="0 0 1440 190" preserveAspectRatio="none" aria-hidden="true"><path d="M0 190 V70 Q200 10 480 52 Q720 92 960 46 Q1220 0 1440 60 V190 Z" fill="#e4f1ea"/><path d="M0 190 V112 Q260 56 560 98 Q800 132 1040 90 Q1260 54 1440 104 V190 Z" fill="var(--bg-body,#faf8f4)"/></svg>';
    if (regalos.length) { h += '<div id="xmRegalos" style="top:' + (H + (m ? 62 : 34)) + 'px">'; for (i = 0; i < regalos.length; i++) h += prHTML(regalos[i], i); h += '</div>'; }
    if (!m && W >= 1180) { h += '<div class="xm-casca" style="left:' + Math.max(8, W * 0.035) + 'px;bottom:44px;--w:124px">' + A.cascanueces('rojo') + '</div><div class="xm-casca" style="right:' + Math.max(8, W * 0.035) + 'px;bottom:44px;--w:124px;--d:-1.7s">' + A.cascanueces('verde') + '</div>'; }
    else if (m && regalos.length % 2 === 1) { h += '<div class="xm-casca" style="left:5%;bottom:70px;--w:70px">' + A.cascanueces('rojo') + '</div><div class="xm-casca" style="right:5%;bottom:70px;--w:70px;--d:-1.7s">' + A.cascanueces('verde') + '</div>'; }
    else if (m) { h += '<div class="xm-casca" style="left:6%;top:' + (H - 96) + 'px;--w:58px">' + A.cascanueces('rojo') + '</div><div class="xm-casca" style="right:6%;top:' + (H - 96) + 'px;--w:58px;--d:-1.7s">' + A.cascanueces('verde') + '</div>'; }
    es.style.height = total + 'px'; es.innerHTML = h; animar(es);
    listaCab(es, lc);
    tic();
  }
  // bolitas y regalos entran cuando aparecen en pantalla (caen / saltan, de a uno)
  var _io = null;
  function animar(es){ try { if (_io) { _io.disconnect(); _io = null; }
    var lite = document.documentElement.classList.contains('lite'), quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lite || quieto || typeof IntersectionObserver === 'undefined') { es.classList.remove('xm-anim'); return; }
    es.classList.add('xm-anim');
    if (!es.__xmAe) { es.__xmAe = 1; es.addEventListener('animationend', function(ev){ var t = ev.target; if ((ev.animationName === 'xmCae' || ev.animationName === 'xmSalta') && t && t.classList && t.classList.contains('xm-in')) { t.classList.remove('xm-in'); t.classList.add('xm-ya'); } }); }
    _io = new IntersectionObserver(function(en){ for (var k = 0; k < en.length; k++) { if (en[k].isIntersecting) { en[k].target.classList.add('xm-in'); _io.unobserve(en[k].target); } } }, { threshold: 0.12 });
    var xs = es.querySelectorAll('.xm-pb,.xm-b3,.xm-pr,.xm-g3'); for (var i = 0; i < xs.length; i++) _io.observe(xs[i]);
  } catch (e) { try { es.classList.remove('xm-anim'); } catch (e2) {} } }
  function listaCab(es, lc){
    var cab = $('xmListaCab'); if (!cab) { cab = document.createElement('div'); cab.id = 'xmListaCab'; lc.parentNode.insertBefore(cab, lc); }
    cab.style.display = '';
    cab.innerHTML = '<h3>Todas las ofertas de Navidad</h3><p>Los mismos precios del árbol, en lista. Sumá lo que quieras a tu pedido.</p>';
    if (es.nextElementSibling !== cab) lc.parentNode.insertBefore(cab, lc);
  }

  // ── qué árbol se muestra: 1 = dibujo, 2 = realista ──────────────────────────────────────────
  // Sale de la campaña (plantilla_textos.arbol). En la vista previa se puede probar con el selector o con ?arbol=2.
  var ARB = 0;
  function arbolTipo(){
    if (ARB) return ARB;
    try { var q = /arbol[=\-_ ]*([1234])/i.exec(decodeURIComponent(location.search + location.hash)); if (q) return Number(q[1]); } catch (e) {}
    try { var c = camp(), pt = c && c.plantilla_textos; if (typeof pt === 'string') pt = JSON.parse(pt); if (pt && /^[234]$/.test(String(pt.arbol))) return Number(pt.arbol); } catch (e2) {}
    return 1;
  }
  function selector(es){
    var sl = $('xmArbolSel');
    if (!previa()) { if (sl && sl.parentNode) sl.parentNode.removeChild(sl); return; }
    if (!sl) { sl = document.createElement('div'); sl.id = 'xmArbolSel'; es.parentNode.insertBefore(sl, es);
      sl.onclick = function(ev){ var t = ev.target; while (t && t !== sl) { var v = t.getAttribute && t.getAttribute('data-arb'); if (v) { ARB = Number(v); firmaEscena = ''; escena(); return; } t = t.parentNode; } }; }
    sl.style.display = ''; var a = arbolTipo();
    sl.innerHTML = '<span>Vista previa · elegí el árbol</span><button type="button" data-arb="1"' + (a === 1 ? ' class="on"' : '') + '>1 · Dibujo</button><button type="button" data-arb="2"' + (a === 2 ? ' class="on"' : '') + '>2 · Realista</button><button type="button" data-arb="3"' + (a === 3 ? ' class="on"' : '') + '>3 · Dorado</button><button type="button" data-arb="4"' + (a === 4 ? ' class="on"' : '') + '>4 · Clásico</button>';
    if (sl.nextElementSibling !== es) es.parentNode.insertBefore(sl, es);
  }

  // ── árbol 2: realista. El pino se pinta rama por rama en un lienzo; luces, bolitas y regalos van encima ──
  var _pinta = 0;
  function escena2(es, bolas, regalos, m, W){
    var pos = m ? POS_M : POS_PC, H = m ? 1250 : 760, i, j;
    if (bolas.length < 5) { var ult = pos[Math.max(0, bolas.length - 1)][1]; H = Math.max(m ? 560 : 640, ult + (m ? 290 : 330)); }
    var tw = m ? 92 : 150, th = m ? 150 : 190;
    var filas = m ? Math.ceil(regalos.length / 2) : (regalos.length ? 1 : 0), altoReg = m ? filas * 318 + 10 : (regalos.length ? 372 : 0);
    var total = H + (regalos.length ? altoReg + (m ? 110 : 96) : 150);
    var cx = W / 2, yB = H - 150, hwT = W * (m ? 0.12 : 0.14), hwB = W * (m ? 0.92 : 0.5), sl = (hwB - hwT) / yB;
    function hw(y){ return hwT + sl * y; }
    var sem = 11; function az(){ sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }
    var h = '<div class="xm-fondo-est">';
    for (i = 0; i < 34; i++) h += '<i style="left:' + (az() * 100).toFixed(1) + '%;top:' + (az() * 62).toFixed(1) + '%;--t:' + (2 + az() * 3).toFixed(1) + 's;--d:-' + (az() * 4).toFixed(1) + 's"></i>';
    h += '</div><div class="xm-halo" style="height:' + (H + 120) + 'px"></div>';
    h += '<div class="xm-tronco" style="top:' + (H - 120) + 'px;width:' + tw + 'px;height:' + (th + 126) + 'px"></div>';
    h += '<canvas class="xm-lienzo" aria-hidden="true"></canvas>';
    // luces: tiras que cruzan el árbol en diagonal, como enroscadas
    var col = ['#ffe2a0', '#ffe2a0', '#ff5560', '#ffe2a0', '#ffc24a', '#ffe2a0', '#7ee0a8', '#ffe2a0', '#8fd0ff'], luces = [], nl = 0;
    var pasoY = m ? 118 : 128, pasoX = m ? 44 : 58, nt = 0;
    for (var y0 = m ? 150 : 70; y0 < H - 40; y0 += pasoY, nt++) { var dir = nt % 2 ? 1 : -1;
      for (var x = -W * 0.1; x < W * 1.1; x += pasoX) { var u = (x - cx) / (W / 2), y = y0 + dir * u * (m ? 30 : 44) + 26 * Math.cos(u * 3.1) + (az() - 0.5) * 16, xx = x + (az() - 0.5) * 14;
        if (xx < 6 || xx > W - 6 || y > H - 24 || Math.abs(xx - cx) > hw(Math.min(y, yB)) * 0.9 + (m ? 70 : 110)) continue;
        luces.push([xx, y, col[nl % col.length]]);
        h += '<i class="xm-luzar" style="left:' + xx.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--c:' + col[nl % col.length] + ';--d:-' + ((nl % 5) * 0.47).toFixed(2) + 's"></i>'; nl++; } }
    // bolitas de vidrio, lejos de las que llevan producto y del cartel
    var gx = m ? 104 : 150, gy = m ? 132 : 124, nb = 0;
    for (var yy = m ? 210 : 150; yy < H - 70; yy += gy) { for (var xg = gx * 0.4 + ((Math.round(yy / gy) % 2) ? gx * 0.5 : 0); xg < W; xg += gx) {
        var bx = xg + (az() - 0.5) * gx * 0.5, by = yy + (az() - 0.5) * gy * 0.5, ok = true;
        if (bx < 26 || bx > W - 26 || Math.abs(bx - cx) > hw(Math.min(by, yB)) * 0.9 + (m ? 40 : 70)) continue;
        for (i = 0; i < bolas.length; i++) { var px = pos[i][0] / 100 * W, py = pos[i][1]; if (Math.abs(bx - px) < (m ? 96 : 128) && by > py - 50 && by < py + (m ? 300 : 340)) ok = false; }
        if (Math.abs(bx - cx) < Math.min(310, W * 0.48) && by < (m ? 260 : 236)) ok = false;
        if (!ok) continue;
        h += '<i class="xm-bv k' + (nb % 4) + '" style="left:' + bx.toFixed(0) + 'px;top:' + by.toFixed(0) + 'px;--w:' + (m ? 24 + (nb % 3) * 5 : 30 + (nb % 3) * 7) + 'px;--t:' + (4.2 + (nb % 4) * 0.6) + 's;--d:-' + (nb * 0.8).toFixed(1) + 's"></i>'; nb++; } }
    // cartel
    h += '<div id="xmCartel"><div class="xm-ct"><small>' + (HOY.length ? 'Ofertas de hoy' : 'Navidad en Belle') + '</small><h2>Ofertas de <em>Navidad</em></h2>'
      + '<p>Tocá una bolita o un regalo para verlo. <span data-xmcd="1"></span></p></div></div>';
    for (i = 0; i < bolas.length; i++) h += pbHTML(bolas[i], i, pos[i], m);
    h += '<div class="xm-nieve2" style="height:' + (m ? 190 : 214) + 'px"></div>';
    if (regalos.length) { h += '<div id="xmRegalos" style="top:' + (H + (m ? 62 : 34)) + 'px">'; for (i = 0; i < regalos.length; i++) h += prHTML(regalos[i], i).replace(/#1d1a3a/g, 'rgba(40,8,10,.55)'); h += '</div>'; }
    if (!m && W >= 1180) { h += '<div class="xm-casca" style="left:' + Math.max(8, W * 0.035) + 'px;bottom:44px;--w:124px">' + A.cascanueces('rojo') + '</div><div class="xm-casca" style="right:' + Math.max(8, W * 0.035) + 'px;bottom:44px;--w:124px;--d:-1.7s">' + A.cascanueces('verde') + '</div>'; }
    es.style.height = total + 'px'; es.innerHTML = h; animar(es);
    pintarPino(es.querySelector('canvas'), W, H, m, { cx: cx, yB: yB, hwT: hwT, sl: sl }, luces);
  }
  // ── árbol 3: el árbol ENTERO, con estrella, sobre fondo oscuro con luces doradas. Bolitas de vidrio con el perfume adentro
  //    y regalos con volumen, moño de raso y etiqueta de precio colgando ───────────────────────────────────────────────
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
  function g3HTML(it, i){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora), mc = MONO3[i % 5];
    return '<button type="button" class="xm-g3 g' + (i % 5) + '" data-xmid="' + it.id + '" style="--i:' + i + '" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora)) + '">'
      + '<span class="mono">' + mono3(mc[0], mc[1], mc[2]) + '</span>'
      + '<span class="tag"><i></i>' + (it.antes > it.ahora ? '<s>' + plata(it.antes) + '</s>' : '') + '<b>' + plata(it.ahora) + '</b></span>'
      + '<span class="tapa"></span>'
      + '<span class="caja"><i class="cv"></i>' + (d ? '<span class="sello">&minus;' + d + '%</span>' : '') + '<span class="vent"><img loading="lazy" decoding="async" src="' + esc(foto(p)) + '" alt=""></span>'
      + '<span class="nm">' + (n.marca ? '<small>' + esc(n.marca) + '</small>' : '') + esc(n.nombre) + '</span></span><span class="sombra"></span></button>'; }
  function escena3(es, bolas, regalos, m, W){
    var i, cx = W / 2, sc = m ? 0.78 : 1, Y0 = m ? 190 : 34, apex = Y0 + (m ? 78 : 92);
    var TW = m ? W * 1.5 : Math.min(900, W * 0.64), PW = m ? 128 : Math.round(Math.max(118, Math.min(150, TW * 0.168))), hilo = m ? 34 : 44;
    var paso = m ? 258 : 252, TH = (m ? 56 : 62) + paso * Math.max(1, Math.ceil((bolas.length + 1) / 2)) + (m ? 70 : 60), base = apex + TH, yB = base - 170 * sc, sl = (TW / 2) / (yB - apex);
    function hw(y){ return Math.max(3, (Math.min(y, yB) - apex) * sl); }
    var H = base, tw = m ? 70 : 96, th = m ? 120 : 150;
    var filas = m ? Math.ceil(regalos.length / 2) : (regalos.length ? 1 : 0), altoReg = m ? filas * 348 + 10 : (regalos.length ? 392 : 0);
    var total = H + (regalos.length ? altoReg + (m ? 110 : 100) : 170);
    var sem = 29; function az(){ sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }
    // fondo: luces lejanas fuera de foco
    var bk = ['#f6c765', '#fff0c4', '#e2553f', '#f6c765', '#ffd98a', '#ffffff'], h = '<div class="xm-bok">';
    for (i = 0; i < (m ? 14 : 26); i++) { var bw = (m ? 46 : 70) + az() * (m ? 70 : 130); h += '<i style="left:' + (az() * 100).toFixed(1) + '%;top:' + (az() * 78).toFixed(1) + '%;width:' + bw.toFixed(0) + 'px;height:' + bw.toFixed(0) + 'px;background:' + bk[i % 6] + ';--o:' + (0.07 + az() * 0.12).toFixed(2) + ';--t:' + (7 + az() * 8).toFixed(1) + 's;--d:-' + (az() * 9).toFixed(1) + 's"></i>'; }
    h += '</div><div class="xm-halo" style="top:' + (apex - 60) + 'px;height:' + (TH + 160) + 'px"></div>';
    h += '<div class="xm-tronco" style="top:' + (H - 110) + 'px;width:' + tw + 'px;height:' + (th + 116) + 'px"></div>';
    h += '<canvas class="xm-lienzo" aria-hidden="true"></canvas>';
    // dónde van las bolitas con producto: 1, 2, 2… (la forma del árbol)
    var P = [], fila = 0, k = 0;
    while (k < bolas.length) { var yT = apex + (m ? 56 : 62) + fila * paso, yc = yT + hilo + PW / 2, cuantos = fila === 0 ? 1 : Math.min(2, bolas.length - k);
      if (cuantos === 1) P.push([cx, yT]); else { var dx = Math.min(hw(yc) * (fila === 1 ? 0.66 : 0.7), W / 2 - PW / 2 - 10); dx = Math.max(dx, PW / 2 + (m ? 10 : 22)); P.push([cx - dx, yT + (m ? 0 : 6)]); P.push([cx + dx, yT]); }
      k += cuantos; fila++; }
    function lejos(x, y, mx, my){ for (var q = 0; q < P.length; q++) { if (Math.abs(x - P[q][0]) < PW / 2 + mx && y > P[q][1] - 10 && y < P[q][1] + hilo + PW + my) return false; } return true; }
    // luces cálidas dentro del árbol
    var col = ['#ffe2a0', '#fff3d6', '#ffd27a', '#ffe2a0', '#ffc24a'], luces = [], nl = 0, st = m ? 46 : 54;
    for (var ly = apex + 46; ly < base - 20; ly += st) { var an = hw(ly) * 0.92 + 12; for (var lx = -an + ((Math.round(ly / st) % 2) ? st * 0.5 : 0); lx <= an; lx += st) {
        var x = cx + lx + (az() - 0.5) * st * 0.7, y = ly + (az() - 0.5) * st * 0.7; if (x < 6 || x > W - 6 || Math.abs(x - cx) > hw(y) * 0.95 + 14 || !lejos(x, y, 2, 46)) continue;
        luces.push([x, y, col[nl % 5]]); h += '<i class="xm-luzar" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--c:' + col[nl % 5] + ';--d:-' + ((nl % 7) * 0.43).toFixed(2) + 's"></i>'; nl++; } }
    // bolitas de vidrio chicas
    var gs = m ? 96 : 112, nb = 0;
    for (var oy = apex + 120; oy < base - 60; oy += gs) { var oa = hw(oy) * 0.86; for (var ox = -oa + ((Math.round(oy / gs) % 2) ? gs * 0.5 : 0); ox <= oa; ox += gs) {
        var bx = cx + ox + (az() - 0.5) * gs * 0.5, by = oy + (az() - 0.5) * gs * 0.4; if (bx < 22 || bx > W - 22 || Math.abs(bx - cx) > hw(by) * 0.9 || !lejos(bx, by, 26, 70)) continue;
        h += '<i class="xm-bv k' + (nb % 4) + '" style="left:' + bx.toFixed(0) + 'px;top:' + by.toFixed(0) + 'px;--w:' + (m ? 22 + (nb % 3) * 4 : 26 + (nb % 3) * 6) + 'px;--t:' + (4.2 + (nb % 4) * 0.6) + 's;--d:-' + (nb * 0.8).toFixed(1) + 's"></i>'; nb++; } }
    // estrella
    h += '<div class="xm-estrella" style="left:' + cx + 'px;top:' + (apex - (m ? 60 : 74)) + 'px;--w:' + (m ? 84 : 104) + 'px"><i></i><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="xmEs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset=".45" stop-color="#f7cf62"/><stop offset="1" stop-color="#b9820f"/></linearGradient></defs>'
      + '<path d="M50 4 L61.5 36 L95 37.5 L68.5 58.5 L78 91 L50 72 L22 91 L31.5 58.5 L5 37.5 L38.5 36 Z" fill="url(#xmEs)" stroke="#8a5f08" stroke-opacity=".6" stroke-width="1.5" stroke-linejoin="round"/><path d="M50 4 L50 72 L22 91 L31.5 58.5 L5 37.5 L38.5 36 Z" fill="#fff" opacity=".2"/></svg></div>';
    // título
    h += '<div class="xm-t3"><small>' + (HOY.length ? 'Ofertas de hoy' : 'Navidad en Belle') + '</small><h2>Ofertas de <em>Navidad</em></h2><p>Tocá una bolita o un regalo para verlo.</p></div>'
      + '<div class="xm-t3r"><span data-xmcd="1"></span></div>';
    for (i = 0; i < bolas.length; i++) h += b3HTML(bolas[i], i, P[i][0], P[i][1], PW, m);
    h += '<div class="xm-nieve2" style="height:' + (m ? 190 : 214) + 'px"></div>';
    if (regalos.length) { h += '<div id="xmRegalos" class="xm-r3" style="top:' + (H + (m ? 56 : 30)) + 'px">'; for (i = 0; i < regalos.length; i++) h += g3HTML(regalos[i], i); h += '</div>'; }
    es.style.height = total + 'px'; es.innerHTML = h; animar(es);
    var guir = [], gn = 0; for (var gy = apex + (m ? 150 : 170); gy < base - 90; gy += (m ? 150 : 138), gn++) guir.push([gy, (gn % 2 ? 1 : -1) * (m ? 16 : 24)]);
    pintarPino(es.querySelector('canvas'), W, H, m, { cx: cx, yB: yB, apex: apex, sl: sl, guir: guir }, luces);
  }
  // ── árbol 4 · clásico: living navideño (pared roja, zócalo blanco, piso de madera y alfombra con regalos, juguetes y perfumes)
  //    y un árbol ilustrado en vectores: ramas en capas, guirnaldas de perlas, luces que titilan y muchos adornos ──────────────
  function b4HTML(it, i, x, y, w, m){ var p = prod(it.id); if (!p) return ''; var n = nombre(p), d = pct(it.antes, it.ahora), mc = [['#f0c04a', '#a8770f', '#fff1bd'], ['#d6212f', '#8a0c18', '#ff8a92'], ['#f0c04a', '#a8770f', '#fff1bd'], ['#d6212f', '#8a0c18', '#ff8a92'], ['#1c9a61', '#0b5a37', '#7fe0b0']][i % 5];
    return '<button type="button" class="xm-b3 xm-b4 c' + (i % 5) + '" data-xmid="' + it.id + '" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--w:' + w + 'px;--t:' + (5 + (i % 3) * 0.6) + 's;--d:-' + (i * 1.1) + 's;--i:' + i + '" aria-label="' + esc((n.marca ? n.marca + ' ' : '') + n.nombre + ', ' + plata(it.ahora)) + '">'
      + '<span class="hilo"></span><span class="lazo">' + mono3(mc[0], mc[1], mc[2]) + '</span><span class="tapa"></span>'
      + '<span class="esf"><span class="in"><img loading="lazy" decoding="async" src="' + esc(foto(p)) + '" alt=""></span><span class="br"></span></span>'
      + (d ? '<span class="sello">&minus;' + d + '%</span>' : '')
      + '<span class="cinta"><b>' + plata(it.ahora) + '</b></span>'
      + '<span class="eti">' + (n.marca ? '<span class="mk">' + esc(n.marca) + '</span>' : '') + '<span class="nm">' + esc(n.nombre) + '</span>' + (it.antes > it.ahora ? '<span class="an">Antes <s>' + plata(it.antes) + '</s></span>' : '') + '</span></button>'; }
  function arbolSVG(W, alto, m, g, lejos){
    var cx = g.cx, apex = g.apex, base = g.base, hwB = g.hwB, TH = base - apex, n = m ? 13 : 12, k, j, s = 4242, out = '<path d="M' + cx + ' ' + (apex + 14) + ' L' + (cx + g.hwB * 0.86).toFixed(0) + ' ' + (base - 26) + ' L' + (cx - g.hwB * 0.86).toFixed(0) + ' ' + (base - 26) + ' Z" fill="#06301d"/>', defs = '';
    function rnd(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    function f(v){ return String(Math.round(v)); }
    var TON = [['#0a4129', '#16794a', '#3fae74'], ['#0c4a2e', '#1a8a54', '#5cc48c'], ['#083822', '#126a40', '#2f9d66']], puntas = [], tiers = [];
    for (k = n - 1; k >= 0; k--) {            // de abajo hacia arriba: cada piso tapa el arranque del de abajo
      var fr = (k + 1) / n, yT = apex + fr * TH, w = hwB * Math.pow(fr, 0.94), h = TH / n * (k === 0 ? 1.45 : 2.55), nb = Math.max(5, Math.round(w * 2 / (m ? 27 : 34))), d = ['', '', ''], som = '', vena = '';
      for (j = 0; j < 3; j++) defs += '<linearGradient id="xmR' + k + j + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + f(yT - h) + '" x2="0" y2="' + f(yT + 6) + '"><stop offset=".12" stop-color="' + TON[j][0] + '"/><stop offset=".62" stop-color="' + TON[j][1] + '"/><stop offset="1" stop-color="' + TON[j][2] + '"/></linearGradient>';
      var orden = []; for (j = 0; j < nb; j++) orden.push(j); orden.sort(function(a, b2){ return Math.abs(b2 - (nb - 1) / 2) - Math.abs(a - (nb - 1) / 2); });   // bordes primero, el frente encima
      for (var oi = 0; oi < nb; oi++) { j = orden[oi]; var u = nb === 1 ? 0 : -1 + 2 * j / (nb - 1); u += (rnd() - 0.5) * 0.5 / nb;
        var bx = cx + u * w * 0.26, by = yT - h * (0.9 + rnd() * 0.08), tx = cx + u * w * (0.93 + rnd() * 0.14), ty = yT - u * u * h * 0.3 + (rnd() - 0.5) * 16;
        var qx = (bx + tx) / 2 + u * w * 0.14, qy = (by + ty) / 2 - h * 0.1, wb = (m ? 19 : 26) * (0.85 + rnd() * 0.4) * (0.72 + 0.45 * fr), ns = 19, L = [], R2 = [], t;
        for (var q = 1; q <= ns; q++) { t = q / (ns + 1); var it2 = 1 - t, px = it2 * it2 * bx + 2 * it2 * t * qx + t * t * tx, py = it2 * it2 * by + 2 * it2 * t * qy + t * t * ty;
          var dxv = 2 * it2 * (qx - bx) + 2 * t * (tx - qx), dyv = 2 * it2 * (qy - by) + 2 * t * (ty - qy), ln = Math.sqrt(dxv * dxv + dyv * dyv) || 1, nx = -dyv / ln, ny = dxv / ln;
          var an = wb * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.6)), 0.8) * (q % 2 ? 1.18 : 0.7);
          L.push(f(px + nx * an) + ' ' + f(py + ny * an + (q % 2 ? 5 : 0))); R2.unshift(f(px - nx * an) + ' ' + f(py - ny * an + (q % 2 ? 5 : 0))); }
        var pd = 'M' + f(bx) + ' ' + f(by) + ' L' + L.join(' L') + ' L' + f(tx) + ' ' + f(ty) + ' L' + R2.join(' L') + ' Z ';
        d[Math.floor(rnd() * 3)] += pd; som += pd;
        vena += 'M' + f(bx) + ' ' + f(by) + ' Q' + f(qx) + ' ' + f(qy) + ' ' + f(tx) + ' ' + f(ty) + ' ';
        puntas.push([tx, ty, k, u]); }
      out += '<path d="' + som + '" transform="translate(0 ' + (m ? 9 : 12) + ')" fill="#04160e" opacity=".4"/>';
      for (j = 0; j < 3; j++) if (d[j]) out += '<path d="' + d[j] + '" fill="url(#xmR' + k + j + ')"/>';
      out += '<path d="' + vena + '" fill="none" stroke="#8fe0b3" stroke-opacity=".26" stroke-width="' + (m ? 1.4 : 1.8) + '" stroke-linecap="round"/>';
      tiers[k] = { yT: yT, w: w, h: h }; }
    // guirnaldas de perlas (línea punteada de puntas redondas = perlas) y cinta roja
    var gu = '';
    for (k = 2; k < n; k += 2) { var T = tiers[k], yy = T.yT - T.h * 0.3, ww = T.w * 0.9, inc = (k % 2 ? 1 : -1) * (m ? 12 : 20), dd = 'M' + f(cx - ww) + ' ' + f(yy - inc) + ' Q' + f(cx) + ' ' + f(yy + (m ? 30 : 44)) + ' ' + f(cx + ww) + ' ' + f(yy + inc);
      if ((k / 2) % 2) gu += '<path d="' + dd + '" fill="none" stroke="#8a0c18" stroke-width="' + (m ? 6 : 8) + '" stroke-linecap="round" opacity=".5" transform="translate(0 3)"/><path d="' + dd + '" fill="none" stroke="#d6212f" stroke-width="' + (m ? 5 : 7) + '" stroke-linecap="round"/><path d="' + dd + '" fill="none" stroke="#ff8a92" stroke-width="1.6" stroke-linecap="round" transform="translate(0 -1.6)"/>';
      else gu += '<path d="' + dd + '" fill="none" stroke="#03150d" stroke-opacity=".5" stroke-width="' + (m ? 6 : 7.5) + '" stroke-linecap="round" stroke-dasharray="0.1 ' + (m ? 9 : 11) + '" transform="translate(0 2.5)"/><path d="' + dd + '" fill="none" stroke="#e9b23a" stroke-width="' + (m ? 6 : 7.5) + '" stroke-linecap="round" stroke-dasharray="0.1 ' + (m ? 9 : 11) + '"/><path d="' + dd + '" fill="none" stroke="#fff6d2" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="0.1 ' + (m ? 9 : 11) + '" transform="translate(-1 -1.4)"/>'; }
    // luces: dos tiras que cruzan cada piso; titilan desfasadas
    var lu = '', nl = 0, LC = ['#fff3c4', '#ffd24a', '#ff5a66', '#fff3c4', '#7fe0b0', '#fff3c4', '#8fd0ff'];
    for (k = 0; k < n; k++) { var T2 = tiers[k], cnt = Math.max(2, Math.round(T2.w * 2 / (m ? 62 : 72)));
      for (j = 0; j <= cnt; j++) { var uu = -0.92 + 1.84 * j / cnt, lx = cx + uu * T2.w + (rnd() - 0.5) * 10, ly = T2.yT - T2.h * 0.62 + (k % 2 ? 1 : -1) * uu * 16 + 22 * (1 - uu * uu) + (rnd() - 0.5) * 10;
        if (lx < 4 || lx > W - 4 || ly < apex + 20 || !lejos(lx, ly, -6, 26)) continue; var c = LC[nl % 7];
        lu += '<g class="xm-l4" style="--d:-' + ((nl % 9) * 0.37).toFixed(2) + 's"><circle cx="' + f(lx) + '" cy="' + f(ly) + '" r="' + (m ? 10 : 13) + '" fill="' + c + '" opacity=".2"/><circle cx="' + f(lx) + '" cy="' + f(ly) + '" r="' + (m ? 3.6 : 4.4) + '" fill="' + c + '"/><circle cx="' + f(lx - 1) + '" cy="' + f(ly - 1) + '" r="' + (m ? 1.3 : 1.6) + '" fill="#fff"/></g>'; nl++; } }
    // adornos en las puntas: bolitas de vidrio, estrellas, moños y bastones
    var ad = '', na = 0, BC = [['#ff8f96', '#d2202e', '#7a0914'], ['#fff0b8', '#e9b23a', '#8f5f08'], ['#ffffff', '#e6e9f0', '#98a1b2'], ['#ff8f96', '#b3162b', '#5d0716'], ['#fff0b8', '#f0c04a', '#a8770f']];
    defs += BC.map(function(c2, ix){ return '<radialGradient id="xmO' + ix + '" cx=".33" cy=".28" r=".8"><stop offset="0" stop-color="' + c2[0] + '"/><stop offset=".5" stop-color="' + c2[1] + '"/><stop offset="1" stop-color="' + c2[2] + '"/></radialGradient>'; }).join('')
      + '<linearGradient id="xmOc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f6a1c"/><stop offset=".45" stop-color="#ffe9a6"/><stop offset="1" stop-color="#b9820f"/></linearGradient>';
    for (j = 0; j < puntas.length; j++) { var pt = puntas[j], x = pt[0], y = pt[1] + 4; if (pt[2] === 0 || x < 16 || x > W - 16 || (j * 7 + pt[2] * 3) % 4 || !lejos(x, y, 16, 60)) continue;
      var tipo = na % 6, r = (m ? 9 : 12) + (na % 3) * (m ? 1.5 : 2.5), g2 = '<g class="xm-a4" style="transform-origin:' + f(x) + 'px ' + f(y) + 'px;--t:' + (3.6 + (na % 4) * 0.5) + 's;--d:-' + (na * 0.6).toFixed(1) + 's">';
      if (tipo === 3) g2 += '<path transform="translate(' + f(x) + ' ' + f(y + 12) + ') scale(' + (m ? 0.5 : 0.62) + ')" d="M0 -22 L5.5 -7 L21 -6.5 L9 3.5 L13 18.5 L0 9.5 L-13 18.5 L-9 3.5 L-21 -6.5 L-5.5 -7 Z" fill="url(#xmO4)" stroke="#8f5f08" stroke-width="1.4" stroke-linejoin="round"/>';
      else if (tipo === 5) g2 += '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + (m ? 0.8 : 1) + ')"><path d="M0 2 V26 M0 2 a7 7 0 0 1 14 0 v3" fill="none" stroke="#fffdf7" stroke-width="6" stroke-linecap="round"/><path d="M0 2 V26 M0 2 a7 7 0 0 1 14 0 v3" fill="none" stroke="#d6212f" stroke-width="6" stroke-dasharray="4 5"/></g>';
      else g2 += '<rect x="' + f(x - r * 0.3) + '" y="' + f(y) + '" width="' + f(r * 0.6) + '" height="' + f(r * 0.5) + '" rx="1.5" fill="url(#xmOc)"/><circle cx="' + f(x) + '" cy="' + f(y + r * 1.35) + '" r="' + f(r) + '" fill="url(#xmO' + (na % 4) + ')"/><ellipse cx="' + f(x - r * 0.34) + '" cy="' + f(y + r * 0.95) + '" rx="' + f(r * 0.3) + '" ry="' + f(r * 0.18) + '" fill="#fff" opacity=".85" transform="rotate(-32 ' + f(x - r * 0.34) + ' ' + f(y + r * 0.95) + ')"/>';
      ad += g2 + '</g>'; na++; }
    return '<svg class="xm-arb4" width="' + W + '" height="' + alto + '" viewBox="0 0 ' + W + ' ' + alto + '" aria-hidden="true"><defs>' + defs + '</defs>' + out + gu + ad + lu + '</svg>';
  }
  function escena4(es, bolas, regalos, m, W){
    var i, cx = W / 2, Y0 = m ? 250 : 46, apex = Y0 + (m ? 78 : 94);
    var TW = m ? W * 1.34 : Math.min(960, W * 0.66), PW = m ? 124 : Math.round(Math.max(118, Math.min(150, TW * 0.16))), hilo = m ? 32 : 44;
    var paso = m ? 284 : 282, filasB = Math.max(1, Math.ceil((bolas.length + 1) / 2)), TH = (m ? 60 : 68) + paso * (filasB - 1) + (m ? 300 : 322), base = apex + TH, hwB = TW / 2;
    function hw(y){ return Math.max(3, (Math.min(y, base) - apex) / TH * hwB); }
    var filas = m ? Math.ceil(regalos.length / 2) : (regalos.length ? 1 : 0), altoReg = m ? filas * 322 + 6 : (regalos.length ? 392 : 0);
    var yReg = base + (m ? 86 : 64), piso = base + 34, total = yReg + altoReg + (m ? 150 : 138);
    var h = '<div class="xm-pared" style="height:' + piso + 'px"></div><div class="xm-zocalo" style="top:' + (piso - (m ? 120 : 168)) + 'px;height:' + (m ? 120 : 168) + 'px"></div><div class="xm-madera" style="top:' + piso + 'px"></div>';
    // guirnalda de pino con luces y moños en lo alto de la pared
    var ng = Math.max(2, Math.round(W / (m ? 195 : 260))), an = W / ng, gd = '', gl = '', gm = '', col = ['#ffd24a', '#ff5a66', '#fff3c4', '#7fe0b0'];
    for (i = 0; i < ng; i++) { var x0 = i * an, x1 = x0 + an; gd += (i ? ' ' : 'M' + x0.toFixed(0) + ' 6 ') + 'Q' + (x0 + an / 2).toFixed(0) + ' ' + (m ? 62 : 84) + ' ' + x1.toFixed(0) + ' 6';
      for (var q = 1; q < 6; q++) { var t = q / 6, lx = x0 + an * t, ly = 6 + (m ? 56 : 78) * 2 * t * (1 - t) + 9; gl += '<circle class="xm-l4" style="--d:-' + ((i * 5 + q) % 7 * 0.4).toFixed(1) + 's" cx="' + lx.toFixed(0) + '" cy="' + ly.toFixed(0) + '" r="' + (m ? 4 : 5) + '" fill="' + col[(i + q) % 4] + '"/>'; }
      if (i) gm += '<g transform="translate(' + (x0 - (m ? 24 : 32)) + ' ' + (m ? -8 : -10) + ') scale(' + (m ? 0.4 : 0.54) + ')">' + mono3('#d6212f', '#8a0c18', '#ff8a92').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>'; }
    h += '<svg class="xm-guir4" width="' + W + '" height="' + (m ? 80 : 104) + '" viewBox="0 0 ' + W + ' ' + (m ? 80 : 104) + '" aria-hidden="true"><path d="' + gd + '" fill="none" stroke="#062c1b" stroke-width="' + (m ? 26 : 34) + '" stroke-dasharray="3 4" opacity=".9"/><path d="' + gd + '" fill="none" stroke="#11703f" stroke-width="' + (m ? 20 : 26) + '" stroke-dasharray="4 3"/><path d="' + gd + '" fill="none" stroke="#2f9d66" stroke-width="' + (m ? 9 : 12) + '" stroke-dasharray="5 4" transform="translate(0 -3)"/>' + gl + gm + '</svg>';
    // alfombra
    var rxA = m ? W * 0.6 : Math.min(W * 0.47, 730), yA0 = piso + (m ? 26 : 20), yA1 = total - (m ? 26 : 22);
    h += '<div class="xm-alfombra" style="left:' + (cx - rxA).toFixed(0) + 'px;width:' + (rxA * 2).toFixed(0) + 'px;top:' + yA0 + 'px;height:' + (yA1 - yA0) + 'px"><i></i></div>';
    // maceta y tronco
    h += '<div class="xm-maceta" style="left:' + cx + 'px;top:' + (base - (m ? 34 : 44)) + 'px;--w:' + (m ? 110 : 150) + 'px"><i></i></div>';
    // dónde van las bolitas con producto: 1, 2, 2…
    var P = [], fila = 0, k = 0;
    while (k < bolas.length) { var yT = apex + (m ? 60 : 68) + fila * paso, yc = yT + hilo + PW / 2, cuantos = fila === 0 ? 1 : Math.min(2, bolas.length - k);
      if (cuantos === 1) P.push([cx, yT]); else { var dx = Math.min(hw(yc) * (fila === 1 ? 0.62 : 0.66), W / 2 - PW / 2 - 12); dx = Math.max(dx, PW / 2 + (m ? 10 : 24)); P.push([cx - dx, yT + (m ? 0 : 8)]); P.push([cx + dx, yT]); }
      k += cuantos; fila++; }
    function lejos(x, y, mx, my){ for (var q2 = 0; q2 < P.length; q2++) { if (Math.abs(x - P[q2][0]) < PW / 2 + mx && y > P[q2][1] - 8 && y < P[q2][1] + hilo + PW + my) return false; } return true; }
    h += arbolSVG(W, base + 40, m, { cx: cx, apex: apex, base: base, hwB: hwB }, lejos);
    h += '<div class="xm-estrella" style="left:' + cx + 'px;top:' + (apex - (m ? 58 : 72)) + 'px;--w:' + (m ? 82 : 102) + 'px"><i></i><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="xmEs4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset=".45" stop-color="#f7cf62"/><stop offset="1" stop-color="#c98a14"/></linearGradient></defs>'
      + '<path d="M50 4 L61.5 36 L95 37.5 L68.5 58.5 L78 91 L50 72 L22 91 L31.5 58.5 L5 37.5 L38.5 36 Z" fill="url(#xmEs4)" stroke="#8a5f08" stroke-opacity=".7" stroke-width="2" stroke-linejoin="round"/><path d="M50 4 L50 72 L22 91 L31.5 58.5 L5 37.5 L38.5 36 Z" fill="#fff" opacity=".22"/></svg></div>';
    // título: rojo, blanco y verde
    h += '<div class="xm-t4"><span class="k">' + (HOY.length ? 'Ofertas de hoy' : 'Navidad en Belle') + '</span><h2><span>Ofertas de</span><em>Navidad</em></h2><p>Tocá una bolita o un regalo para verlo.</p><span class="cd" data-xmcd="1"></span><span class="ac">' + A.acebo() + '</span></div>';
    for (i = 0; i < bolas.length; i++) h += b4HTML(bolas[i], i, P[i][0], P[i][1], PW, m);
    // sobre la alfombra: juguetes, frascos y otros regalitos (adorno) alrededor de los regalos con producto
    var yb = total - (m ? 40 : 34), D = [];
    if (m) { D = [['oso', 5, yb, 90], ['fr0', 30, yb + 4, 40], ['fr1', 42, yb + 10, 44], ['fr2', 55, yb + 2, 36], ['tren', 97, yb + 8, 122, 1], ['rg0', 3, yReg + altoReg * 0.5 + 30, 54], ['rg1', 97, yReg + altoReg * 0.5 + 30, 50, 1]]; }
    else { var L0 = cx - rxA, AN = rxA * 2; D = [['rg2', L0 + AN * 0.035, yReg + altoReg - 96, 104], ['oso', L0 + AN * 0.085, yReg + altoReg - 6, 150], ['rg0', L0 + AN * 0.19, yb + 2, 90], ['fr2', L0 + AN * 0.265, yb + 2, 52], ['fr0', L0 + AN * 0.33, yb + 10, 64], ['fr1', L0 + AN * 0.43, yb + 14, 66], ['fr2', L0 + AN * 0.505, yb + 6, 56], ['fr0', L0 + AN * 0.575, yb + 12, 54], ['tren', L0 + AN * 0.7, yb + 10, 226], ['rg1', L0 + AN * 0.93, yReg + altoReg - 30, 100], ['fr1', L0 + AN * 0.87, yb, 58], ['fr2', L0 + AN * 0.985, yb - 60, 48]]; }
    var RG = [['#1c9a61', '#f0c04a', '#0b5a37'], ['#f6efe0', '#d6212f', '#8a0c18'], ['#c91b29', '#fffdf7', '#8a0c18']];
    for (i = 0; i < D.length; i++) { var d = D[i], tp = d[0], art = tp === 'oso' ? A.oso() : tp === 'tren' ? A.tren() : tp.charAt(0) === 'f' ? A.frasco(Number(tp.charAt(2))) : A.regalito.apply(null, RG[Number(tp.charAt(2))]);
      h += '<div class="xm-j4 ' + tp.replace(/\d/, '') + '" style="' + (m ? (d[4] ? 'right:' + (100 - d[1]) + '%' : 'left:' + d[1] + '%') : 'left:' + d[1].toFixed(0) + 'px') + ';top:' + d[2].toFixed(0) + 'px;--w:' + d[3] + 'px;--i:' + i + '">' + art + '</div>'; }
    if (!m && W >= 1240) h += '<div class="xm-casca" style="left:' + Math.max(8, W * 0.022) + 'px;top:' + (piso - 150) + 'px;--w:118px">' + A.cascanueces('rojo') + '</div><div class="xm-casca" style="right:' + Math.max(8, W * 0.022) + 'px;top:' + (piso - 150) + 'px;--w:118px;--d:-1.7s">' + A.cascanueces('verde') + '</div>';
    if (regalos.length) { h += '<div id="xmRegalos" class="xm-r3" style="top:' + yReg + 'px">'; for (i = 0; i < regalos.length; i++) h += g3HTML(regalos[i], i); h += '</div>'; }
    es.style.height = total + 'px'; es.innerHTML = h; animar(es);
  }
  function pintarPino(cv, W, H, m, g, luces){
    if (!cv || !cv.getContext) return; var id = ++_pinta, lite = document.documentElement.classList.contains('lite');
    var dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, m ? 2 : 1.5), CH = H + 150;
    cv.width = Math.round(W * dpr); cv.height = Math.round(CH * dpr); cv.style.width = W + 'px'; cv.style.height = CH + 'px';
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = 'round';
    var s = 20261224; function rnd(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    var cx = g.cx, sc = m ? 0.78 : 1;
    var ENT = g.apex != null;
    function hw(y){ var yy = Math.min(y, g.yB); return ENT ? Math.max(3, (yy - g.apex) * g.sl) : g.hwT + g.sl * yy; }
    // ramita: se dibuja una vez por tono y después se estampa miles de veces
    var PAL = [['#03110b', '#04160f', '#061e14', '#08281a'], ['#071f14', '#0a3120', '#0d3c27', '#11482f'], ['#0c3423', '#125236', '#176142', '#1f744f'], ['#13503a', '#207a55', '#2f8d65', '#52a580']];
    function ramita(pal){ var k = dpr, sp = document.createElement('canvas'); sp.width = Math.round(190 * k); sp.height = Math.round(110 * k); var q = sp.getContext('2d'); q.setTransform(k, 0, 0, k, 10 * k, 55 * k); q.lineCap = 'round';
      var seg = [[], [], []], ram = [], x, sd, n, d, a, l, nl, i2;
      function ag(x0, y0, an, ln){ var ci = Math.floor(rnd() * 3); seg[ci].push(x0, y0, x0 + Math.cos(an) * ln, y0 + Math.sin(an) * ln); }
      for (x = 14; x < 140; x += 16) for (sd = -1; sd <= 1; sd += 2) { a = sd * (0.5 + rnd() * 0.22); l = (160 - x) * 0.42 + 8; n = Math.floor(l / 2.4);
        for (i2 = 1; i2 <= n; i2++) { d = i2 * 2.4; nl = (4.5 + rnd() * 5) * (1 - 0.3 * i2 / n); ag(x + Math.cos(a) * d, Math.sin(a) * d, a + 0.6 + rnd() * 0.35, nl); ag(x + Math.cos(a) * d, Math.sin(a) * d, a - 0.6 - rnd() * 0.35, nl); }
        ram.push(x, 0, x + Math.cos(a) * l, Math.sin(a) * l); }
      for (x = 2; x < 160; x += 2.2) { nl = (7.5 + rnd() * 6) * (1 - 0.35 * x / 160); ag(x, 0, 0.55 + rnd() * 0.4, nl); ag(x, 0, -0.55 - rnd() * 0.4, nl); }
      q.strokeStyle = pal[0]; q.lineWidth = 1.3; q.beginPath(); q.moveTo(0, 0); q.lineTo(160, 0); for (i2 = 0; i2 < ram.length; i2 += 4) { q.moveTo(ram[i2], ram[i2 + 1]); q.lineTo(ram[i2 + 2], ram[i2 + 3]); } q.stroke();
      for (var ci = 0; ci < 3; ci++) { q.strokeStyle = pal[ci + 1]; q.lineWidth = 1.15; q.beginPath(); var sg = seg[ci]; for (i2 = 0; i2 < sg.length; i2 += 4) { q.moveTo(sg[i2], sg[i2 + 1]); q.lineTo(sg[i2 + 2], sg[i2 + 3]); } q.stroke(); }
      return sp; }
    var SP = [ramita(PAL[0]), ramita(PAL[1]), ramita(PAL[2]), ramita(PAL[3])];
    function sello(x, y, an, largo, niv){ var e = largo / 160, co = Math.cos(an) * e, si = Math.sin(an) * e, fl = rnd() < 0.5 ? -1 : 1;
      c.setTransform(dpr * co, dpr * si, -dpr * si * fl, dpr * co * fl, dpr * x, dpr * y); c.drawImage(SP[niv], -10, -55, 190, 110); }
    // sombra del interior, para que entre rama y rama no se vea el cielo
    var yTop = ENT ? g.apex + 26 : -30, ex = ENT ? 10 : (m ? 40 : 90);
    c.save(); c.shadowColor = '#04160f'; c.shadowBlur = ENT ? 24 : 40; c.fillStyle = '#04160f'; c.beginPath(); c.moveTo(cx - hw(yTop) * 0.9, yTop);
    for (var y = yTop; y <= g.yB + 30; y += 30) c.lineTo(cx + hw(y) * 0.96 + ex, y);
    c.lineTo(cx + hw(g.yB) * 0.9, g.yB + 120); c.lineTo(cx - hw(g.yB) * 0.9, g.yB + 120);
    for (y = g.yB + 30; y >= yTop; y -= 30) c.lineTo(cx - hw(y) * 0.96 - ex, y);
    c.closePath(); c.fill(); c.restore();
    // ramas: de abajo hacia arriba, cada fila tapa el arranque de la de abajo. En el árbol entero se achican hacia la punta.
    var R = [], fy = (m ? 40 : 46) * (lite ? 1.3 : 1), fx = (m ? 50 : 66) * (lite ? 1.3 : 1), fila = 0, tope = ENT ? g.apex + 4 : -230 * sc, by = g.yB;
    while (by > tope) { var ancho = hw(by), fl2 = [], e = ENT ? Math.max(0.24, Math.min(1, ancho / (185 * sc))) : 1, fxe = fx * Math.max(0.42, e), xs = [], bx;
      if (ENT && ancho < fxe * 1.2) xs = [-ancho * 0.7, 0, ancho * 0.7]; else for (bx = -ancho + (fila % 2 ? fxe * 0.5 : 0); bx <= ancho; bx += fxe) xs.push(bx);
      for (var xi = 0; xi < xs.length; xi++) { var x0 = cx + xs[xi] + (rnd() - 0.5) * fxe * 0.6, u = Math.max(-1, Math.min(1, (x0 - cx) / Math.max(ancho, 1)));
        if (x0 < -260 || x0 > W + 260) { rnd(); rnd(); continue; }
        fl2.push({ x: x0, y: by + (rnd() - 0.5) * fy * 0.6 * e, a: u * 1.12 + (rnd() - 0.5) * 0.22, L: (150 + rnd() * 75) * sc * e * (1 + 0.42 * Math.abs(u)) * (fila < 2 ? 0.62 + rnd() * 0.5 : 1), u: u, e: e }); }   // las dos filas de abajo, desparejas
      fl2.sort(function(p, q2){ return Math.abs(q2.u) - Math.abs(p.u); });   // las del borde primero: las del frente quedan encima
      for (var k = 0; k < fl2.length; k++) R.push(fl2[k]);
      by -= fy * Math.max(0.4, e); fila++; }
    function rama(b){ var dx = Math.sin(b.a), dy = Math.cos(b.a), x1 = b.x + dx * b.L, y1 = b.y + dy * b.L, qx = (b.x + x1) / 2 + dx * b.L * 0.1, qy = (b.y + y1) / 2 - b.L * 0.13;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.strokeStyle = 'rgba(2,10,7,.26)'; c.lineWidth = b.L * 0.5; c.beginPath(); c.moveTo(b.x, b.y + 18); c.quadraticCurveTo(qx, qy + 22, x1, y1 + 14); c.stroke();
      var n = Math.max(2, Math.round(b.L / (33 * sc * b.e)));
      for (var q = 0; q <= n; q++) { var t = q / n, it = 1 - t, px = it * it * b.x + 2 * it * t * qx + t * t * x1, py = it * it * b.y + 2 * it * t * qy + t * t * y1;
        var th = Math.atan2(2 * it * (qy - b.y) + 2 * t * (y1 - qy), 2 * it * (qx - b.x) + 2 * t * (x1 - qx));
        for (var sd = -1; sd <= 1; sd += 2) { var lum = 0.12 + 0.62 * t + rnd() * 0.2 - 0.1 * Math.abs(b.u) + (sd * b.u < 0 ? 0.05 : 0) + (b.u < 0 ? 0.04 : 0);
          sello(px, py, th + sd * (0.48 + rnd() * 0.3) * (1 - 0.4 * t), (150 - 50 * t) * sc * b.e * (0.85 + rnd() * 0.3), lum < 0.34 ? 0 : lum < 0.58 ? 1 : lum < 0.84 ? 2 : 3); } }
      sello(x1 - dx * 30 * sc * b.e, y1 - dy * 30 * sc * b.e, Math.atan2(y1 - qy, x1 - qx), 128 * sc * b.e, rnd() < 0.4 ? 3 : 2); }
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
      // el resplandor de cada luz sobre las ramas
      c.globalCompositeOperation = 'screen';
      for (var l2 = 0; l2 < luces.length; l2++) { var lz = luces[l2], rr = (m ? 40 : 48), gr = c.createRadialGradient(lz[0], lz[1], 0, lz[0], lz[1], rr);
        gr.addColorStop(0, hexA(lz[2], 0.36)); gr.addColorStop(0.35, hexA(lz[2], 0.13)); gr.addColorStop(1, hexA(lz[2], 0));
        c.fillStyle = gr; c.fillRect(lz[0] - rr, lz[1] - rr, rr * 2, rr * 2); }
      c.globalCompositeOperation = 'source-over'; cv.setAttribute('data-listo', '1'); try { window.__xmPinoMs = Date.now() - T0; } catch (e) {} }
    function paso(){ if (id !== _pinta || !document.body.contains(cv)) return; var t0 = Date.now();
      while (i < R.length && Date.now() - t0 < 14) { try { rama(R[i]); } catch (e) {} i++; }
      if (!cv.getAttribute('data-listo')) cv.setAttribute('data-listo', '1');
      if (i < R.length) setTimeout(paso, 0); else { try { fin(); } catch (e) {} } }
    paso();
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
  function ocultarEscena(){ var es = $('xmEscena'); if (es && es.style.display !== 'none') es.style.display = 'none'; var cab = $('xmListaCab'); if (cab && cab.style.display !== 'none') cab.style.display = 'none'; var sl = $('xmArbolSel'); if (sl && sl.style.display !== 'none') sl.style.display = 'none'; }

  // ── ficha rápida ────────────────────────────────────────────────────────────────────────────
  function itemDe(id){ var s = seleccion(); for (var i = 0; i < s.length; i++) { if (s[i].id === Number(id)) return s[i]; } return null; }
  function cerrarFicha(){ var f = $('xmFicha'); if (f && f.parentNode) f.parentNode.removeChild(f); }
  function ficha(id){
    var it = itemDe(id), p = prod(id); if (!it || !p) return; cerrarFicha();
    var n = nombre(p), d = pct(it.antes, it.ahora), q = 1, max = Math.max(1, p.stock_actual || 1);
    var v = document.createElement('div'); v.id = 'xmFicha'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', n.nombre);
    var chips = ''; for (var i = 0; i < n.chips.length && i < 3; i++) chips += '<span>' + esc(n.chips[i]) + '</span>';
    v.innerHTML = '<div class="xm-fi"><button type="button" class="xm-fi-x" aria-label="Cerrar">&times;</button>'
      + '<div class="xm-fi-im">' + (d ? '<span class="xm-pct">&minus;' + d + '%</span>' : '') + '<img src="' + esc(foto(p)) + '" alt=""></div>'
      + '<span class="xm-fi-k">' + (it.hoy ? 'Oferta de hoy' : 'Oferta de Navidad') + '</span>'
      + (n.marca ? '<div class="xm-fi-br">' + esc(n.marca) + '</div>' : '') + '<h3>' + esc(n.nombre) + '</h3>' + (chips ? '<div class="xm-fi-tg">' + chips + '</div>' : '')
      + '<div class="xm-fi-px">' + (it.antes > it.ahora ? '<div class="a">Precio de lista<s>' + plata(it.antes) + '</s></div>' : '') + '<div class="n">Precio de Navidad<b>' + plata(it.ahora) + '</b></div></div>'
      + '<div class="xm-fi-ac"><div class="xm-fi-q"><button type="button" data-q="-1" aria-label="Menos">&minus;</button><span id="xmFiQ">1</span><button type="button" data-q="1" aria-label="Más">+</button></div>'
      + '<button type="button" class="xm-btn" id="xmFiAdd">Agregar a mi pedido</button></div>'
      + '<div class="xm-fi-pie">100% original · Pagás al recibir · <a id="xmFiVer">Ver en la lista</a></div></div>';
    document.body.appendChild(v);
    v.addEventListener('click', function(ev){ var t = ev.target;
      if (t === v || (t.className && String(t.className).indexOf('xm-fi-x') >= 0)) { cerrarFicha(); return; }
      var dq = t.getAttribute && t.getAttribute('data-q'); if (dq) { q = Math.min(max, Math.max(1, q + parseInt(dq, 10))); var s = $('xmFiQ'); if (s) s.textContent = q; } });
    $('xmFiAdd').onclick = function(){
      try { if (typeof cstate === 'undefined' || typeof addCart !== 'function') return; var st = cstate[it.id] || {}; st.qty = q; cstate[it.id] = st; addCart(it.id); } catch (e) {}
      cerrarFicha(); };
    $('xmFiVer').onclick = function(){ cerrarFicha(); try { if (!enTab(SLUG)) irNavidad(); setTimeout(function(){ try { if (typeof scrollToProduct === 'function') scrollToProduct(it.id); } catch (e) {} }, enTab(SLUG) ? 60 : 700); } catch (e) {} };
  }
  document.addEventListener('click', function(ev){ if (!on) return; var t = ev.target;
    while (t && t !== document.body) { if (t.getAttribute && t.getAttribute('data-xmid')) { ev.preventDefault(); ficha(t.getAttribute('data-xmid')); return; } t = t.parentNode; } });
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
    var ids = ['xmLuces', 'xmColgantes', 'xmCielo', 'xmPortada', 'xmGorroLogo', 'xmKicker', 'xmPromo', 'xmEscena', 'xmListaCab', 'xmFicha', 'xmPrevia', 'xmTira', 'xmArbolSel'];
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
