/* ROTACIÓN DE STOCK · datos de los temas de tarjeta (lo arma docs/herramientas/rotacion-temas/gen.py: NO editar a mano).
   Lo usan el catálogo (rotacion/rotacion.js) y el panel (js/adm-rotacion.js): nombres, colores que se pueden cambiar,
   dibujos que dependen del color y las formas del frasco. RT_TEMAS.css(tema, ajustes) devuelve las reglas con lo que eligió Ger. */
(function(){
  var R = { orden: /*ORDEN*/[], t: /*TEMAS*/{}, formas: /*FORMAS*/[], _cuerpo: /*CUERPO*/"", _tapa: /*TAPA*/"" };
  function hex(v){ return (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)) ? v.toLowerCase() : ''; }
  function num(v){ v = parseFloat(v); if (!(v > 0)) return 0; return Math.round(Math.max(.6, Math.min(1.6, v)) * 100) / 100; }
  function url(tpl, pal){ return 'url("data:image/svg+xml,' + encodeURIComponent(String(tpl).replace(/\{(\w+)\}/g, function(m, k){ return pal[k] || m; })) + '")'; }
  R.hex = hex; R.num = num;
  R.paleta = function(t, aj){ var T = R.t[t], o = {}, c = (aj && aj.c) || {}; if (!T) return o; for (var i = 0; i < T.c.length; i++) o[T.c[i][0]] = hex(c[T.c[i][0]]) || T.c[i][2]; return o; };
  // deja solo lo que se entiende (colores #rrggbb, tamaños entre 0,6 y 1,6, formas conocidas, sí / no)
  R.limpiar = function(t, aj){ var T = R.t[t], o = {}, k, i; if (!T || !aj || typeof aj !== 'object') return o;
    var c = {}, hay = false; for (i = 0; i < T.c.length; i++) { k = T.c[i][0]; var h = hex(aj.c && aj.c[k]); if (h && h !== T.c[i][2]) { c[k] = h; hay = true; } } if (hay) o.c = c;
    var z = {}, zs = ['n', 'p', 's', 'c']; hay = false; for (i = 0; i < zs.length; i++) { var x = num(aj.z && aj.z[zs[i]]); if (x && x !== 1) { z[zs[i]] = x; hay = true; } } if (hay) o.z = z;
    var v = {}, vs = ['tira', 'sello', 'ahorro', 'cinta']; hay = false; for (i = 0; i < vs.length; i++) { if (aj.ver && aj.ver[vs[i]] === false) { v[vs[i]] = false; hay = true; } } if (hay) o.ver = v;
    if (t === 'frasco' && aj.formas && aj.formas.length) { var f = []; for (i = 0; i < aj.formas.length; i++) { for (k = 0; k < R.formas.length; k++) { if (R.formas[k].id === aj.formas[i] && f.indexOf(aj.formas[i]) < 0) f.push(aj.formas[i]); } } if (f.length) o.formas = f; }
    return o; };
  R.css = function(t, aj){ var T = R.t[t]; if (!T) return ''; aj = R.limpiar(t, aj); var pal = R.paleta(t, aj), v = [], k, cambio = !!aj.c;
    if (aj.c) for (k in aj.c) v.push('--' + k + ':' + aj.c[k]);
    if (cambio && T.s) for (k in T.s) v.push('--' + k + ':' + url(T.s[k], pal));
    if (cambio && t === 'frasco') { var f = R.frasco(R.formas[0].id, pal); v.push('--s1:' + f.s1); v.push('--s2:' + f.s2); }
    if (aj.z) for (k in aj.z) v.push('--z' + k + ':' + aj.z[k]);
    return v.length ? '#listContainer#listContainer .rt-' + t + ',#rtTira.rt-' + t + '{' + v.join(';') + '}' : ''; };
  R.no = function(t, aj){ aj = R.limpiar(t, aj); var o = []; if (aj.ver) for (var k in aj.ver) o.push(k); return o.join(' '); };
  R.forma = function(id){ for (var i = 0; i < R.formas.length; i++) { if (R.formas[i].id === id) return R.formas[i]; } return R.formas[0]; };
  R.frasco = function(id, pal){ var f = R.forma(id); return { s1: url(R._cuerpo.replace('{d}', f.d), pal), s2: url(R._tapa.replace('{t}', f.t), pal) }; };
  // dibujito de una forma (para elegirla en el panel)
  R.frascoSvg = function(id, pal){ var f = R.forma(id), rel = function(s){ return s.replace(/\{(\w+)\}/g, function(m, k){ return pal[k] || m; }); };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 110" width="54" height="60"><g transform="translate(18,0) scale(.64)">' + rel(f.t) + '</g><g transform="translate(10,29) scale(.8,.78)"><path d="' + f.d + '" fill="' + pal.c1 + '" stroke="' + pal.k + '" stroke-width="3" stroke-linejoin="round"/></g></svg>'; };
  R.formasDe = function(aj){ var a = R.limpiar('frasco', aj); return (a.formas && a.formas.length) ? a.formas : [R.formas[0].id]; };
  window.RT_TEMAS = R;
})();
