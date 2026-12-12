// uso: node academia/datos/validar.js <archivo.js> [más archivos]
// Carga los datos como los carga el sitio (window.AC2_*) y revisa forma, tamaños y palabras prohibidas.
var fs = require('fs'), vm = require('vm'), path = require('path');
var errs = [], avisos = [];
var PROHIB = /\bgolos[oa]s?\b|<|>/i, EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
function pal(s){ return String(s || '').trim().split(/\s+/).filter(Boolean).length; }
function txt(donde, s, min, max, unidad){
  if (typeof s !== 'string' || !s.trim()) { errs.push(donde + ': falta el texto'); return; }
  if (PROHIB.test(s)) errs.push(donde + ': palabra o signo prohibido → ' + s.slice(0, 60));
  if (EMOJI.test(s)) errs.push(donde + ': tiene emoji');
  var n = unidad === 'car' ? s.length : pal(s);
  if (min != null && n < min) errs.push(donde + ': corto (' + n + ' ' + (unidad === 'car' ? 'caracteres' : 'palabras') + ', mínimo ' + min + ')');
  if (max != null && n > max) errs.push(donde + ': largo (' + n + ' ' + (unidad === 'car' ? 'caracteres' : 'palabras') + ', máximo ' + max + ')');
}
function lista(donde, a, min, max){ if (!Array.isArray(a)) { errs.push(donde + ': tiene que ser una lista'); return false; }
  if (a.length < min || a.length > max) errs.push(donde + ': tiene ' + a.length + ' (tiene que tener entre ' + min + ' y ' + max + ')'); return true; }
function quiz(donde, q){
  if (!lista(donde, q, 6, 6)) return; var pos = {};
  q.forEach(function(x, i){ var d = donde + '[' + i + ']'; txt(d + '.p', x.p, 4, 40); txt(d + '.x', x.x, 5, 55);
    if (lista(d + '.o', x.o, 4, 4)) { x.o.forEach(function(o, j){ txt(d + '.o[' + j + ']', o, 1, 14); });
      if (new Set(x.o.map(function(o){ return String(o).trim().toLowerCase(); })).size !== x.o.length) errs.push(d + ': opciones repetidas'); }
    if (!(x.ok === 0 || x.ok === 1 || x.ok === 2 || x.ok === 3)) errs.push(d + '.ok: tiene que ser 0, 1, 2 o 3'); else pos[x.ok] = (pos[x.ok] || 0) + 1; });
  Object.keys(pos).forEach(function(k){ if (pos[k] > 3) errs.push(donde + ': la correcta cae ' + pos[k] + ' veces en la posición ' + k + ' (repartir)'); });
}
function sala(id, s){
  var d = 'sala ' + id; txt(d + '.intro', s.intro, 18, 75);
  if (lista(d + '.piezas', s.piezas, 9, 12)) s.piezas.forEach(function(p, i){ var e = d + '.piezas[' + i + ']';
    txt(e + '.e', p.e, 2, 24, 'car'); txt(e + '.t', p.t, 3, 50, 'car'); txt(e + '.x', p.x, 45, 85);
    if (p.notas != null && lista(e + '.notas', p.notas, 1, 5)) p.notas.forEach(function(n){ txt(e + '.notas', n, 1, 4); });
    if (p.dato != null) txt(e + '.dato', p.dato, 5, 40); });
  if (!s.oler) errs.push(d + ': falta oler'); else { txt(d + '.oler.txt', s.oler.txt, 6, 40); if (lista(d + '.oler.notas', s.oler.notas, 2, 6)) s.oler.notas.forEach(function(n){ txt(d + '.oler.notas', n, 1, 4); if (n !== n.toLowerCase()) errs.push(d + '.oler.notas: en minúscula → ' + n); }); }
  if (!s.ejercicio) errs.push(d + ': falta ejercicio'); else { txt(d + '.ejercicio.t', s.ejercicio.t, 2, 12); txt(d + '.ejercicio.x', s.ejercicio.x, 5, 40);
    if (lista(d + '.ejercicio.pasos', s.ejercicio.pasos, 3, 5)) s.ejercicio.pasos.forEach(function(p, i){ txt(d + '.ejercicio.pasos[' + i + ']', p, 5, 45); });
    if (s.ejercicio.tip != null) txt(d + '.ejercicio.tip', s.ejercicio.tip, 4, 40); }
  txt(d + '.sabias', s.sabias, 10, 55); quiz(d + '.quiz', s.quiz);
}
var ESPERADAS = { 'salas-1.js': ['historia', 'arabe', 'casas', 'iconos', 'olfato', 'notas'], 'salas-2.js': ['familias', 'piramide', 'fabricacion', 'concentraciones', 'natural', 'originales'], 'salas-3.js': ['uso', 'combinaciones', 'momentos', 'regalar', 'recomendar', 'describir'] };
process.argv.slice(2).forEach(function(f){
  var w = {}, ctx = vm.createContext({ window: w });
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { errs.push(f + ': no se puede cargar → ' + e.message); return; }
  var base = path.basename(f), n = 0;
  if (w.AC2_SALAS) { var ids = Object.keys(w.AC2_SALAS); ids.forEach(function(id){ sala(id, w.AC2_SALAS[id]); n++; });
    (ESPERADAS[base] || []).forEach(function(id){ if (ids.indexOf(id) < 0) errs.push(base + ': falta la sala "' + id + '"'); });
    ids.forEach(function(id){ if (ESPERADAS[base] && ESPERADAS[base].indexOf(id) < 0) errs.push(base + ': sala que no va en este archivo → ' + id); });
    console.log(base + ': ' + n + ' salas · ' + ids.map(function(id){ return id + ' (' + (w.AC2_SALAS[id].piezas || []).length + ' piezas)'; }).join(', ')); }
  if (w.AC2_GIM) { if (lista('GIM', w.AC2_GIM, 30, 30)) { var niv = {}; w.AC2_GIM.forEach(function(g, i){ var d = 'GIM[' + i + ']'; txt(d + '.t', g.t, 2, 10); txt(d + '.mat', g.mat, 2, 30); txt(d + '.que', g.que, 4, 30);
      if (['Fácil', 'Medio', 'Difícil'].indexOf(g.nivel) < 0) errs.push(d + '.nivel: Fácil, Medio o Difícil'); else niv[g.nivel] = (niv[g.nivel] || 0) + 1;
      if (!(g.min > 0 && g.min <= 30)) errs.push(d + '.min: minutos (1 a 30)');
      if (lista(d + '.pasos', g.pasos, 3, 5)) g.pasos.forEach(function(p, j){ txt(d + '.pasos[' + j + ']', p, 5, 45); }); });
      console.log('gimnasio: ' + w.AC2_GIM.length + ' ejercicios ' + JSON.stringify(niv)); } }
  if (w.AC2_GLOS) { if (lista('GLOS', w.AC2_GLOS, 150, 180)) { var vistos = {}; w.AC2_GLOS.forEach(function(g, i){ var d = 'GLOS[' + i + '] ' + (g.t || ''); txt(d + '.t', g.t, 2, 34, 'car'); txt(d + '.d', g.d, 6, 50);
      var k = String(g.t || '').toLowerCase(); if (vistos[k]) errs.push(d + ': término repetido'); vistos[k] = 1; }); console.log('glosario: ' + w.AC2_GLOS.length + ' términos'); } }
  if (w.AC2_MITOS) { if (lista('MITOS', w.AC2_MITOS, 24, 24)) { var v = 0; w.AC2_MITOS.forEach(function(m, i){ var d = 'MITOS[' + i + ']'; txt(d + '.m', m.m, 4, 30); txt(d + '.x', m.x, 6, 55); if (typeof m.v !== 'boolean') errs.push(d + '.v: true o false'); if (m.v) v++; });
      if (v < 9 || v > 15) errs.push('MITOS: ' + v + ' verdaderos de 24 (repartir mitad y mitad)'); console.log('mitos: ' + w.AC2_MITOS.length + ' (' + v + ' verdaderos)'); } }
  if (w.AC2_PREG) { if (lista('PREG', w.AC2_PREG, 24, 24)) w.AC2_PREG.forEach(function(q, i){ txt('PREG[' + i + '].p', q.p, 3, 25); txt('PREG[' + i + '].r', q.r, 18, 85); }); console.log('preguntas de clientes: ' + w.AC2_PREG.length); }
  if (w.AC2_ADIV) { if (lista('ADIV', w.AC2_ADIV, 36, 36)) { var pos = {}; w.AC2_ADIV.forEach(function(a, i){ var d = 'ADIV[' + i + ']'; txt(d + '.pista', a.pista, 8, 45); txt(d + '.ok', a.ok, 1, 4);
      if (lista(d + '.o', a.o, 4, 4)) { var k = a.o.indexOf(a.ok); if (k < 0) errs.push(d + ': "ok" no está entre las opciones'); else pos[k] = (pos[k] || 0) + 1;
        if (String(a.pista).toLowerCase().indexOf(String(a.ok).toLowerCase()) >= 0) errs.push(d + ': la pista nombra la respuesta'); } });
      Object.keys(pos).forEach(function(k){ if (pos[k] > 14) errs.push('ADIV: la correcta cae ' + pos[k] + ' veces en la posición ' + k + ' (repartir)'); }); console.log('adiviná la nota: ' + w.AC2_ADIV.length); } }
});
if (errs.length) { console.log('\n' + errs.length + ' ERRORES:\n - ' + errs.join('\n - ')); process.exit(1); }
console.log('OK');
