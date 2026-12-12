/* ROTACIÓN DE STOCK (2026-12) · "Ofertas del día / de la semana / del mes"
   Viste las tarjetas de los productos de la campaña "rotacion" (la arma sola la base: docs/sql/2026-12-12-rotacion-stock.sql).
   - Título, tema, ajustes y cuándo cambian salen de ofertas_campanias.plantilla_textos.rot = {titulo, tema, frecuencia, cambia, aj}.
   - El orden (primero en cada pestaña) y el precio NO se tocan acá: los pone el catálogo de siempre (orden 101+ y la oferta de la campaña).
   - Solo se baja si la campaña está prendida (lo decide #rtCarga en index.html). Si se apaga, saca todo.
   - Temas: rotacion/temas.js (datos) + rotacion/t/<tema>.css (se baja solo el del tema elegido). Los colores, tamaños y formas que
     Ger cambia en el panel llegan en "aj" y se aplican como variables (RT_TEMAS.css).
   - Vista previa del panel: index.html?rtprevia=1 → productos y precios DE EJEMPLO en memoria (no se pueden pedir) y RT.previa({...}). */
(function(){
  'use strict';
  if (window.RT) return;
  var SLUG = 'rotacion', M = window.RT_TEMAS || { t: {}, orden: [] };
  var V = ''; try { V = ((document.currentScript && document.currentScript.src) || '').split('?v=')[1] || ''; } catch (e) {}
  var PREV = false; try { PREV = /[?&]rtprevia=/.test(location.search); } catch (e) {}
  var on = false, firma = '', ver = 0, T = 'cupon', TIT = '', C = null, SET = {}, ORD = {}, AJ = {}, FR = null, PALF = null, _obs = null, _obsT = 0, _fu = {}, _frc = {};
  var P = null, _tabP = false, _cam = {};   // vista previa: lo que manda el panel

  function $(i){ return document.getElementById(i); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function qs(k){ try { var m = new RegExp('[?&]' + k + '=([^&#]*)', 'i').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } }
  function camp(){ try { var cs = window._ofertaCampanias || []; for (var i = 0; i < cs.length; i++) { if (cs[i] && cs[i].slug === SLUG && cs[i].activa !== false) return cs[i]; } } catch (e) {} return null; }
  function rot(c){ var t = c && c.plantilla_textos; if (typeof t === 'string') { try { t = JSON.parse(t); } catch (e) { t = null; } } return (t && t.rot) || {}; }
  function esTema(t){ return !!(M.t && M.t[t]); }
  function temaDe(c){ var q = qs('rtema').toLowerCase(), t = esTema(q) ? q : String(rot(c).tema || '').toLowerCase(); return esTema(t) ? t : 'cupon'; }
  function tituloDe(c){ return String(rot(c).titulo || c.nombre || 'Ofertas de la semana').slice(0, 40); }
  function singular(t){ return t.replace(/^Ofertas\b/i, 'Oferta'); }
  function idsDe(c){ return ((window._ofertaCampaniaProductos || {})[c.id] || []); }
  function prod(id){ try { var ps = window.allProds || []; for (var i = 0; i < ps.length; i++) { if (Number(ps[i].id) === Number(id)) return ps[i]; } } catch (e) {} return null; }
  function plata(n){ try { if (typeof fmt === 'function') return fmt(n); } catch (e) {} return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function hoyTxt(){ try { return new Date().toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Cordoba', weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } }

  // precio de la oferta tal como lo cobra el carrito; null si a este cliente no le corre (precio VIP, etc.)
  function info(id){ try { var p = prod(id); if (!p || typeof calcP !== 'function') return null; var r = calcP(p);
      if (!r || !r.oferta || r.oferta_descartada_por_cc || r.oferta.campania_id !== C.id || r.oferta_tipo !== 'precio_unico') return null;
      var ahora = Number(r.precio_unico) || 0, antes = Number(r.pi_orig || r.pe_orig || r.pm_orig) || 0;
      if (!(ahora > 0)) return null;
      return { ahora: ahora, antes: antes > ahora ? antes : 0, pct: antes > ahora ? Math.round((1 - ahora / antes) * 100) : 0 }; } catch (e) { return null; } }

  // ── lo que necesita cada tema: su hoja de estilos, sus letras y los ajustes del panel ─────────
  function fuentes(t){ try { var fs = (M.t[t] && M.t[t].f) || []; for (var i = 0; i < fs.length; i++) { if (_fu[fs[i]]) continue; _fu[fs[i]] = 1;
      var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=' + fs[i] + '&display=swap'; document.head.appendChild(f); } } catch (e) {} }
  function hoja(t){ try { var l = $('rtTemaCss'), h = 'rotacion/t/' + t + '.css' + (V ? '?v=' + V : ''); if (l && l.getAttribute('data-t') === t) return;
      if (!l) { l = document.createElement('link'); l.id = 'rtTemaCss'; l.rel = 'stylesheet'; document.head.appendChild(l); } l.setAttribute('data-t', t); l.href = h; } catch (e) {} }
  function ajustes(t, aj){ try { var s = $('rtAj'), css = M.css ? M.css(t, aj) : ''; if (!s) { s = document.createElement('style'); s.id = 'rtAj'; document.head.appendChild(s); }
      if (s.textContent !== css) s.textContent = css; var no = M.no ? M.no(t, aj) : '', h = document.documentElement;
      if (no) h.setAttribute('data-rtno', no); else h.removeAttribute('data-rtno');
      FR = null; PALF = null; _frc = {}; if (t === 'frasco' && M.formasDe) { FR = M.formasDe(aj); PALF = M.paleta(t, aj); } } catch (e) {} }
  function frasco(card, id){ if (!FR) return; var f = FR[(ORD[id] || 0) % FR.length], u = _frc[f] || (_frc[f] = M.frasco(f, PALF));
    if (card.getAttribute('data-rtf') === f + ver) return; card.setAttribute('data-rtf', f + ver); card.style.setProperty('--s1', u.s1); card.style.setProperty('--s2', u.s2); }

  // ── tarjetas ────────────────────────────────────────────────────────────────────────────────
  var ESTR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" fill="currentColor"/></svg>';
  function limpiar(card){ if (!card.getAttribute('data-rt')) return; card.removeAttribute('data-rt');
    card.className = card.className.replace(/(^|\s)rt(c|-[a-z0-9]+)(?=\s|$)/g, '').replace(/\s+/g, ' ');
    if (card.getAttribute('data-rtf')) { card.removeAttribute('data-rtf'); card.style.removeProperty('--s1'); card.style.removeProperty('--s2'); }
    var xs = card.querySelectorAll('.rt-cd,.rt-pct,.rt-aho'); for (var i = 0; i < xs.length; i++) { if (xs[i].parentNode) xs[i].parentNode.removeChild(xs[i]); } }
  function decorar(card, id){
    if (card.getAttribute('data-xm')) { limpiar(card); return; }                    // ya la vistió Navidad: no se pisa
    var it = info(id); if (!it) { limpiar(card); return; }
    if (!card.getAttribute('data-rt')) { card.setAttribute('data-rt', '1'); card.className += ' rtc rt-' + T; }
    if (!card.querySelector('.rt-cd')) { var d = document.createElement('span'); d.className = 'rt-cd'; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = '<i class="rt-o1" data-f="' + esc(hoyTxt()) + '"></i><i class="rt-o2" data-f="Distribuidora Belle"></i><b class="rt-cinta"><i>' + ESTR + '</i><span>' + esc(singular(TIT)) + '</span><i>' + ESTR + '</i></b>'; card.appendChild(d); }
    var ci = card.querySelector('.cimg');                                           // el sello del descuento va sobre la foto, abajo a la derecha (lugar libre en PC y celular)
    if (it.pct && ci && !ci.querySelector('.rt-pct')) { var s = document.createElement('b'); s.className = 'rt-pct'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<span><i>&minus;</i>' + it.pct + '<i>%</i></span>'; ci.appendChild(s); }
    var po = card.querySelector('.popt[style*="grid-column"]'), pl = po && po.querySelector('.pol');
    if (pl && pl.textContent !== 'Precio oferta') pl.textContent = 'Precio oferta';   // el título ya va en la cinta de la tarjeta
    if (it.antes && po && !po.querySelector('.rt-aho')) { var a = document.createElement('span'); a.className = 'rt-aho'; a.innerHTML = 'Ahorrás <b>' + esc(plata(it.antes - it.ahora)) + '</b>'; po.appendChild(a); }
    if (FR) frasco(card, id); }
  function marcar(){ try { var lc = $('listContainer'); if (!lc) return; var i, mm;
      var cs = lc.querySelectorAll('.card:not([data-rtv="' + ver + '"])');
      for (i = 0; i < cs.length; i++) { mm = (cs[i].id || '').match(/^card_(\d+)$/); cs[i].setAttribute('data-rtv', ver); if (mm && SET[mm[1]]) decorar(cs[i], mm[1]); else limpiar(cs[i]); }
      // el catálogo a veces rehace solo los precios de una tarjeta: se repone lo que falte (son a lo sumo las de la rotación)
      var ya = lc.querySelectorAll('.card[data-rt]'); for (i = 0; i < ya.length; i++) { mm = (ya[i].id || '').match(/^card_(\d+)$/); if (mm && (ya[i].getAttribute('data-xm') || !ya[i].querySelector('.popt .rt-aho,.rt-pct') || !ya[i].querySelector('.rt-cd'))) decorar(ya[i], mm[1]); }
    } catch (e) {} }
  function vigilar(si){ try { var lc = $('listContainer');
      if (!si || !lc || typeof MutationObserver === 'undefined') { if (_obs) { _obs.disconnect(); _obs = null; } return; }
      if (_obs && _obs.__lc === lc) return; if (_obs) _obs.disconnect();
      var seg = 0, segT = 0;   // se viste antes de que el navegador pinte; si se encadenan muchas seguidas, afloja
      _obs = new MutationObserver(function(){ if (_obsT) return; _obsT = 1;
        var corre = function(){ _obsT = 0; if (on) { marcar(); tira(); } };
        if (++seg > 4) { _obsT = setTimeout(corre, 0); } else { Promise.resolve().then(corre); }
        if (!segT) segT = setTimeout(function(){ seg = 0; segT = 0; }, 0); });
      _obs.__lc = lc; _obs.observe(lc, { childList: true, subtree: true }); } catch (e) {} }

  // ── tira arriba de la lista: título + cuándo cambian ────────────────────────────────────────
  function cada(){ var f = String(rot(C).frecuencia || ''); return f === 'diaria' ? 'Se renuevan todos los días' : f === 'mensual' ? 'Se renuevan todos los meses' : 'Se renuevan todas las semanas'; }
  function dos(n){ return (n < 10 ? '0' : '') + n; }
  function cuenta(){ var t = Date.parse(rot(C).cambia || ''); if (!t) return ''; var s = Math.floor((t - Date.now()) / 1000); if (s <= 0) return '';
    if (s >= 172800) return 'Cambian en <b>' + Math.ceil(s / 86400) + ' días</b>';
    return 'Cambian en <b>' + dos(Math.floor(s / 3600)) + ':' + dos(Math.floor(s / 60) % 60) + ':' + dos(s % 60) + '</b>'; }
  function tira(){ try { var lc = $('listContainer'), t = $('rtTira');
      var pri = lc && lc.querySelector('.card');   // solo si la lista EMPIEZA con las ofertas (con otra campaña adelante, alcanza con la cinta de cada tarjeta)
      var va = on && !(AJ.ver && AJ.ver.tira === false) && lc && lc.parentNode && lc.offsetParent !== null && !!pri && !!pri.getAttribute('data-rt');
      if (!va) { if (t && t.parentNode) t.parentNode.removeChild(t); return; }
      if (!t) { t = document.createElement('div'); t.id = 'rtTira'; }
      var f = ver + '|' + T; if (t.__f !== f) { t.__f = f; t.className = 'rt-' + T;
        t.innerHTML = '<span class="rt-t-ic">' + ESTR + '</span><span class="rt-t-tx"><b>' + esc(TIT) + '</b><i>' + cada() + '</i></span><span class="rt-t-cd" data-rtcd="1"></span>'; t.__h = null; }
      var ant = $('xmTira'), sig = (ant && ant.nextElementSibling === lc) ? ant : lc;      // si está la tira de Navidad, esta va arriba de esa (no se pelean el lugar)
      if (t.nextElementSibling !== sig) lc.parentNode.insertBefore(t, sig);
      tic(); } catch (e) {} }
  function tic(){ var t = $('rtTira'); if (!t || !on) return; var x = t.querySelector('[data-rtcd]'), h = cuenta(); if (x && t.__h !== h) { t.__h = h; x.innerHTML = h; x.style.display = h ? '' : 'none'; } }

  // ── vista previa del panel: productos y precios de ejemplo, solo en la memoria de esta página ─
  function demo(){ try { var ps = window.allProds || [], cs = window._ofertaCampanias; if (!ps.length || !cs || !window._ofertaCampaniaProductos) return;
      var c = null, i, redibujar = false;
      for (i = 0; i < cs.length; i++) { if (cs[i] && cs[i].slug === SLUG) c = cs[i]; }
      if (!c) { var todas = window._ofertaCampaniasTodas || []; for (i = 0; i < todas.length; i++) { if (todas[i] && todas[i].slug === SLUG) c = todas[i]; }
        if (!c) c = { id: 'rt-previa', slug: SLUG, nombre: 'Ofertas', pestana_id: null, mostrar_pestana: false }; cs.push(c); redibujar = true; }
      c.activa = true;
      // en la vista previa se ve solo la rotación: las otras campañas no ponen sus productos adelante
      var mp = window._ofertaCampaniaProductos, ov = window._ofertaCampaniaProductosOv || (window._ofertaCampaniaProductosOv = {}), k;
      for (k in mp) { if (k !== String(c.id) && mp[k] && mp[k].length) { delete mp[k]; delete ov[k]; redibujar = true; } }
      if (!(mp[c.id] && mp[c.id].length)) {
        var cand = ps.filter(function(x){ return x.activo !== false && !x.oculto && x.cat_catalogo === 'arabes' && (x.stock_actual || 0) > 0 && /^http/.test(x.imagen_url || x.imagen_full || '') && (parseFloat(x.precio_min_ars) || 0) > 20000 && !(parseFloat(x.precio_pestana) > 0) && x.tipo !== 'cosmetico' && !/\bKIT\b/i.test(x.nombre || ''); });
        cand.sort(function(a, b){ return (b.stock_actual || 0) - (a.stock_actual || 0) || a.id - b.id; });
        var ids = [], o = {}, des = [.72, .66, .75, .7, .6, .78, .68, .74];
        for (i = 0; i < cand.length && ids.length < 8; i += 4) { var l = parseFloat(cand[i].precio_min_ars) || 0; ids.push(cand[i].id); o[cand[i].id] = { precio_unico: Math.round(l * des[ids.length - 1] / 500) * 500, orden: 100 + ids.length }; }
        mp[c.id] = ids; ov[c.id] = o; redibujar = true; }
      var of = window._ofertas || (window._ofertas = []), hay = false; for (i = 0; i < of.length; i++) { if (of[i] && of[i].campania_id === c.id) hay = true; }
      if (!hay) { var real = null, tt = window._ofertasTodas || []; for (i = 0; i < tt.length; i++) { if (tt[i] && tt[i].campania_id === c.id) real = tt[i]; }
        of.push(real || { id: 'rt-previa-of', campania_id: c.id, producto_id: null, tipo: 'precio_unico', activa: true, etiqueta: 'OFERTA', fecha_desde: null, fecha_hasta: null }); redibujar = true; }
      var p = P || {}, r = { titulo: p.titulo || rot(c).titulo || 'Ofertas de la semana', tema: p.tema || rot(c).tema || 'cupon', frecuencia: p.frecuencia || rot(c).frecuencia || 'semanal',
            cambia: '', aj: p.aj || rot(c).aj || {} };
      r.cambia = p.cambia || _cam[r.frecuencia] || (_cam[r.frecuencia] = new Date(Date.now() + (r.frecuencia === 'diaria' ? 5.2 * 3600e3 : r.frecuencia === 'mensual' ? 19 * 86400e3 : 3.4 * 86400e3)).toISOString());
      var pt = c.plantilla_textos; if (typeof pt === 'string') { try { pt = JSON.parse(pt); } catch (e) { pt = {}; } } pt = pt || {}; pt.rot = r; c.plantilla_textos = pt;
      if (!window.__rtAdd && typeof window.addCart === 'function') { window.__rtAdd = window.addCart; window.addCart = function(){ try { if (typeof showToast === 'function') showToast('Vista previa: desde acá no se puede pedir'); } catch (e) {} }; }
      if (!_tabP) { var ts = document.querySelectorAll('[onclick]'); for (i = 0; i < ts.length; i++) { if (/switchTab\(['"]arabes/.test(ts[i].getAttribute('onclick') || '')) { _tabP = true; ts[i].click(); redibujar = false; break; } } }
      if (redibujar) setTimeout(function(){ try { if (typeof applyFilters === 'function') applyFilters(); } catch (e) {} }, 30);
    } catch (e) {} }

  // ── prender / apagar ────────────────────────────────────────────────────────────────────────
  function recordar(si){ if (PREV) return; try { if (si) localStorage.setItem('belle_rt_hasta', String(Date.now() + 3 * 86400000)); else localStorage.removeItem('belle_rt_hasta'); } catch (e) {} }
  function apagar(){ on = false; firma = ''; vigilar(false);
    var h = document.documentElement; h.className = h.className.replace(/(^|\s)rt(?=\s|$)/g, '').replace(/\s+/g, ' '); h.removeAttribute('data-rttema'); h.removeAttribute('data-rtno');
    var cs = document.querySelectorAll('#listContainer .card[data-rtv]'); for (var i = 0; i < cs.length; i++) { cs[i].removeAttribute('data-rtv'); limpiar(cs[i]); }
    var t = $('rtTira'); if (t && t.parentNode) t.parentNode.removeChild(t); var s = $('rtAj'); if (s) s.textContent = ''; recordar(false); }
  function sync(){ try { if (PREV) demo(); var c = camp(), ids = c ? idsDe(c) : [];
      if (!c || !ids.length) { if (on) apagar(); else if (c === null && window._ofertaCampanias) recordar(false); return; }
      var t = temaDe(c), tit = tituloDe(c), cli = '', aj = rot(c).aj || {}, ajs = ''; try { cli = (typeof _catCliente !== 'undefined' && _catCliente) ? String(_catCliente.id) : ''; ajs = JSON.stringify(aj); } catch (e) {}
      var f = [c.id, t, tit, ids.join(','), cli, rot(c).cambia || '', (window.allProds || []).length ? 1 : 0, ajs].join('|');
      if (!on) { on = true; var h = document.documentElement; if ((' ' + h.className + ' ').indexOf(' rt ') < 0) h.className += ' rt'; recordar(true); }
      if (f !== firma) { firma = f; ver++; C = c; T = t; TIT = tit; AJ = (M.limpiar ? M.limpiar(t, aj) : {}); SET = {}; ORD = {}; for (var i = 0; i < ids.length; i++) { SET[String(ids[i])] = 1; ORD[String(ids[i])] = i; }
        document.documentElement.setAttribute('data-rttema', t); hoja(t); fuentes(t); ajustes(t, aj);
        var cs = document.querySelectorAll('#listContainer .card[data-rt]'); for (var j = 0; j < cs.length; j++) limpiar(cs[j]); }
      C = c; vigilar(true); marcar(); tira(); } catch (e) {} }

  window.RT = { sync: sync, previa: function(cfg){ P = cfg || null; sync(); return on; }, estado: function(){ return { on: on, tema: T, titulo: TIT, ids: Object.keys(SET).length, ver: ver, previa: PREV }; } };
  // al principio se mira seguido (es leer listas que ya están en memoria) para vestir las tarjetas apenas llegan los datos
  var n = 0, t0 = setInterval(function(){ if (!document.hidden) sync(); if (++n > 150) { clearInterval(t0); setInterval(function(){ if (!document.hidden) sync(); }, 2500); } }, 100);
  setInterval(function(){ if (on && !document.hidden) tic(); }, 1000);
  sync();
})();
