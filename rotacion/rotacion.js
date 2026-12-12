/* ROTACIÓN DE STOCK (2026-12) · "Ofertas del día / de la semana / del mes"
   Viste las tarjetas de los productos de la campaña "rotacion" (la arma sola la base: ver docs/sql/2026-12-12-rotacion-stock.sql).
   - El título, el tema y cuándo cambian salen de ofertas_campanias.plantilla_textos.rot = {titulo, tema, frecuencia, cambia}.
   - El orden (primero en cada pestaña) y el precio NO se tocan acá: los pone el catálogo de siempre (orden 101+ y la oferta de la campaña).
   - Este archivo solo se baja si la campaña está prendida (lo decide #rtCarga en index.html). Si se apaga, saca todo.
   Temas: cupon · etiqueta · sticker · toldo · pase (rotacion.css). Para probar otro sin cambiarlo en la base: ?rtema=sticker */
(function(){
  'use strict';
  if (window.RT) return;
  var SLUG = 'rotacion', TEMAS = { cupon: 1, etiqueta: 1, sticker: 1, toldo: 1, pase: 1 };
  var FUENTES = { cupon: 'Archivo+Black', etiqueta: 'Archivo+Black', sticker: 'Baloo+2:wght@700;800', toldo: 'Archivo+Black', pase: 'Archivo+Black' };
  var on = false, firma = '', ver = 0, T = 'cupon', TIT = '', C = null, SET = {}, _obs = null, _obsT = 0, _fu = {};

  function $(i){ return document.getElementById(i); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function qs(k){ try { var m = new RegExp('[?&]' + k + '=([^&#]*)', 'i').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } }
  function camp(){ try { var cs = window._ofertaCampanias || []; for (var i = 0; i < cs.length; i++) { if (cs[i] && cs[i].slug === SLUG && cs[i].activa !== false) return cs[i]; } } catch (e) {} return null; }
  function rot(c){ var t = c && c.plantilla_textos; if (typeof t === 'string') { try { t = JSON.parse(t); } catch (e) { t = null; } } return (t && t.rot) || {}; }
  function temaDe(c){ var q = qs('rtema').toLowerCase(), t = TEMAS[q] ? q : String(rot(c).tema || '').toLowerCase(); return TEMAS[t] ? t : 'cupon'; }
  function tituloDe(c){ return String(rot(c).titulo || c.nombre || 'Ofertas de la semana').slice(0, 40); }
  function singular(t){ return t.replace(/^Ofertas\b/i, 'Oferta'); }
  function idsDe(c){ return ((window._ofertaCampaniaProductos || {})[c.id] || []); }
  function prod(id){ try { var ps = window.allProds || []; for (var i = 0; i < ps.length; i++) { if (Number(ps[i].id) === Number(id)) return ps[i]; } } catch (e) {} return null; }
  function plata(n){ try { if (typeof fmt === 'function') return fmt(n); } catch (e) {} return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  // precio de la oferta tal como lo cobra el carrito; null si a este cliente no le corre (precio VIP, etc.)
  function info(id){ try { var p = prod(id); if (!p || typeof calcP !== 'function') return null; var r = calcP(p);
      if (!r || !r.oferta || r.oferta_descartada_por_cc || r.oferta.campania_id !== C.id || r.oferta_tipo !== 'precio_unico') return null;
      var ahora = Number(r.precio_unico) || 0, antes = Number(r.pi_orig || r.pe_orig || r.pm_orig) || 0;
      if (!(ahora > 0)) return null;
      return { ahora: ahora, antes: antes > ahora ? antes : 0, pct: antes > ahora ? Math.round((1 - ahora / antes) * 100) : 0 }; } catch (e) { return null; } }

  function fuente(t){ try { if (_fu[t] || !FUENTES[t]) return; _fu[t] = 1; var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=' + FUENTES[t] + '&display=swap'; document.head.appendChild(f); } catch (e) {} }

  function hoyTxt(){ try { return new Date().toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Cordoba', weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
  // ── tarjetas ────────────────────────────────────────────────────────────────────────────────
  var ESTR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" fill="currentColor"/></svg>';
  function limpiar(card){ if (!card.getAttribute('data-rt')) return; card.removeAttribute('data-rt');
    card.className = card.className.replace(/(^|\s)rt(c|-[a-z0-9]+)(?=\s|$)/g, '').replace(/\s+/g, ' ');
    var xs = card.querySelectorAll('.rt-cd,.rt-pct,.rt-aho'); for (var i = 0; i < xs.length; i++) { if (xs[i].parentNode) xs[i].parentNode.removeChild(xs[i]); } }
  function decorar(card, id){
    if (card.getAttribute('data-xm')) { limpiar(card); return; }                    // ya la vistió Navidad: no se pisa
    var it = info(id); if (!it) { limpiar(card); return; }
    if (!card.getAttribute('data-rt')) { card.setAttribute('data-rt', '1'); card.className += ' rtc rt-' + T; }
    if (!card.querySelector('.rt-cd')) { var d = document.createElement('span'); d.className = 'rt-cd'; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = '<i class="rt-o1" data-f="' + esc(hoyTxt()) + '"></i><i class="rt-o2" data-f="Distribuidora Belle"></i><b class="rt-cinta"><i>' + ESTR + '</i><span>' + esc(singular(TIT)) + '</span><i>' + ESTR + '</i></b>'; card.appendChild(d); }
    var ci = card.querySelector('.cimg');                                           // el sello del descuento va sobre la foto, abajo a la derecha (lugar libre en PC y celular)
    if (it.pct && ci && !ci.querySelector('.rt-pct')) { var s = document.createElement('b'); s.className = 'rt-pct'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<span><i>&minus;</i>' + it.pct + '<i>%</i></span>'; ci.appendChild(s); }
    var po = card.querySelector('.popt.lit'), pl = po && po.querySelector('.pol');
    if (pl && pl.textContent !== 'Precio oferta') pl.textContent = 'Precio oferta';   // el título ya va en la cinta de la tarjeta
    if (it.antes && po && !po.querySelector('.rt-aho')) { var a = document.createElement('span'); a.className = 'rt-aho'; a.innerHTML = 'Ahorrás <b>' + esc(plata(it.antes - it.ahora)) + '</b>'; po.appendChild(a); } }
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
      var va = on && lc && lc.parentNode && lc.offsetParent !== null && !!pri && !!pri.getAttribute('data-rt');
      if (!va) { if (t && t.parentNode) t.parentNode.removeChild(t); return; }
      if (!t) { t = document.createElement('div'); t.id = 'rtTira'; }
      var f = ver + '|' + T; if (t.__f !== f) { t.__f = f; t.className = 'rt-' + T;
        t.innerHTML = '<span class="rt-t-ic">' + ESTR + '</span><span class="rt-t-tx"><b>' + esc(TIT) + '</b><i>' + cada() + '</i></span><span class="rt-t-cd" data-rtcd="1"></span>'; t.__h = null; }
      var ant = $('xmTira'), sig = (ant && ant.nextElementSibling === lc) ? ant : lc;      // si está la tira de Navidad, esta va arriba de esa (no se pelean el lugar)
      if (t.nextElementSibling !== sig) lc.parentNode.insertBefore(t, sig);
      tic(); } catch (e) {} }
  function tic(){ var t = $('rtTira'); if (!t || !on) return; var x = t.querySelector('[data-rtcd]'), h = cuenta(); if (x && t.__h !== h) { t.__h = h; x.innerHTML = h; x.style.display = h ? '' : 'none'; } }

  // ── prender / apagar ────────────────────────────────────────────────────────────────────────
  function recordar(si){ try { if (si) localStorage.setItem('belle_rt_hasta', String(Date.now() + 3 * 86400000)); else localStorage.removeItem('belle_rt_hasta'); } catch (e) {} }
  function apagar(){ on = false; firma = ''; vigilar(false);
    var h = document.documentElement; h.className = h.className.replace(/(^|\s)rt(?=\s|$)/g, '').replace(/\s+/g, ' '); h.removeAttribute('data-rttema');
    var cs = document.querySelectorAll('#listContainer .card[data-rtv]'); for (var i = 0; i < cs.length; i++) { cs[i].removeAttribute('data-rtv'); limpiar(cs[i]); }
    var t = $('rtTira'); if (t && t.parentNode) t.parentNode.removeChild(t); recordar(false); }
  function sync(){ try { var c = camp(), ids = c ? idsDe(c) : [];
      if (!c || !ids.length) { if (on) apagar(); else if (c === null && window._ofertaCampanias) recordar(false); return; }
      var t = temaDe(c), tit = tituloDe(c), cli = ''; try { cli = (typeof _catCliente !== 'undefined' && _catCliente) ? String(_catCliente.id) : ''; } catch (e) {}
      var f = [c.id, t, tit, ids.join(','), cli, rot(c).cambia || '', (window.allProds || []).length ? 1 : 0].join('|');
      if (!on) { on = true; var h = document.documentElement; if ((' ' + h.className + ' ').indexOf(' rt ') < 0) h.className += ' rt'; recordar(true); }
      if (f !== firma) { firma = f; ver++; C = c; T = t; TIT = tit; SET = {}; for (var i = 0; i < ids.length; i++) SET[String(ids[i])] = 1;
        document.documentElement.setAttribute('data-rttema', t); fuente(t);
        var cs = document.querySelectorAll('#listContainer .card[data-rt]'); for (var j = 0; j < cs.length; j++) limpiar(cs[j]); }
      C = c; vigilar(true); marcar(); tira(); } catch (e) {} }

  window.RT = { sync: sync, estado: function(){ return { on: on, tema: T, titulo: TIT, ids: Object.keys(SET).length, ver: ver }; } };
  // al principio se mira seguido (es leer listas que ya están en memoria) para vestir las tarjetas apenas llegan los datos
  var n = 0, t0 = setInterval(function(){ if (!document.hidden) sync(); if (++n > 150) { clearInterval(t0); setInterval(function(){ if (!document.hidden) sync(); }, 2500); } }, 100);
  setInterval(function(){ if (on && !document.hidden) tic(); }, 1000);
  sync();
})();
