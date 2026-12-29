// Efecto Khamrah · escena de prueba: el ascensor. Todo dibujado por código.
var INK = '#1d1a3a', SW = 6;
var ENV = window.ENV || {};
var CFG = window.CFG || {};

// ---------- utilidades ----------
function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, k) { return a + (b - a) * k; }
function eio(k) { k = cl(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
function eout(k) { k = cl(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
function eback(k) { k = cl(k, 0, 1); var c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
// kf(t,[[t,v],[t,v]...], easing)
function kf(t, K, e) { e = e || eio; if (t <= K[0][0]) return K[0][1]; for (var i = 1; i < K.length; i++) { if (t <= K[i][0]) { var a = K[i - 1], b = K[i]; return lerp(a[1], b[1], e((t - a[0]) / (b[0] - a[0]))); } } return K[K.length - 1][1]; }
function win(t, a, b, f) { f = f || .12; return eio((t - a) / f) * (1 - eio((t - b + f) / f)); }
function env(name, t0, t) { var E = ENV[name]; if (!E) return 0; var i = (t - t0) * 30; if (i < 0 || i >= E.length - 1) return 0; var j = Math.floor(i), k = i - j; return lerp(E[j], E[j + 1], k); }
function noise(x) { return Math.sin(x * 1.7) * .5 + Math.sin(x * 3.1 + 1.3) * .3 + Math.sin(x * 5.3 + 2.1) * .2; }
function P(d, f, x) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (x || SW) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
function E(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (x == null ? SW : x) + '"/>'; }
function Ef(cx, cy, rx, ry, f, o) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (o != null ? ' opacity="' + o + '"' : '') + '/>'; }
function G(tr, s) { return '<g transform="' + tr + '">' + s + '</g>'; }
function R(x, y, w, h, rx, f, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw == null ? SW : sw) + '"/>'; }
function cap(len, w, f) { var r = w / 2; return '<path d="M ' + (-r) + ' 0 L ' + (-r) + ' ' + len + ' A ' + r + ' ' + r + ' 0 0 0 ' + r + ' ' + len + ' L ' + r + ' 0 A ' + r + ' ' + r + ' 0 0 0 ' + (-r) + ' 0 Z" fill="' + f + '" stroke="' + INK + '" stroke-width="' + SW + '"/>'; }
var D = 180 / Math.PI;

// IK de brazo: hombro en 0,0; devuelve ángulos (grados) del brazo y antebrazo
function ik(dx, dy, l1, l2, bend) {
  var d = Math.sqrt(dx * dx + dy * dy); d = cl(d, Math.abs(l1 - l2) + 1, l1 + l2 - .5);
  var phi = Math.atan2(-dx, dy);
  var al = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  var el = Math.acos(cl((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  return { a: (phi + bend * al) * D, b: -bend * (Math.PI - el) * D };
}

// ---------- personajes ----------
// o = estilo; s = estado del cuadro
function brazo(sx, sy, hand, l1, l2, w, col, skin, bend, extra, fija) {
  var r;
  if (fija) { var au = fija[0] / D, lu = fija[1]; var exx = sx - Math.sin(au) * lu, eyy = sy + Math.cos(au) * lu; var fdx = hand[0] - exx, fdy = hand[1] - eyy; l1 = lu; l2 = Math.max(30, Math.sqrt(fdx * fdx + fdy * fdy) - 14); r = { a: fija[0], b: Math.atan2(-fdx, fdy) * D - fija[0] }; }
  else r = ik(hand[0] - sx, hand[1] - sy, l1, l2, bend);
  return G('translate(' + sx + ' ' + sy + ') rotate(' + r.a + ')',
    cap(l1, w, col) + G('translate(0 ' + l1 + ') rotate(' + r.b + ')', cap(l2, w * .92, col) + (extra || '') + E(0, l2 + 14, w * .5, w * .55, skin)));
}

function cabeza(o, s) {
  var hc = -660, f = '';
  var fx = s.fx || 0, px = s.px || 0, py = s.py || 0;
  // pelo de atrás
  if (o.pelo == 'tomi') f += P('M -96 -690 C -110 -790 -40 -812 0 -800 C 50 -812 116 -790 98 -690 C 104 -650 96 -620 90 -610 L -90 -610 C -98 -630 -104 -655 -96 -690 Z', o.pc);
  if (o.pelo == 'bob') f += P('M -104 -680 C -110 -790 -30 -808 10 -800 C 80 -800 120 -760 108 -670 C 112 -620 110 -585 98 -570 C 70 -560 -70 -560 -100 -572 C -112 -600 -110 -640 -104 -680 Z', o.pc);
  if (o.pelo == 'chica') f += P('M 70 -720 C 140 -720 150 -640 128 -570 C 120 -540 100 -545 104 -580 C 112 -630 100 -680 70 -700 Z', o.pc) + P('M -98 -690 C -104 -790 -30 -806 4 -800 C 70 -804 108 -770 98 -690 C 100 -660 96 -640 92 -630 L -92 -630 C -98 -650 -100 -670 -98 -690 Z', o.pc);
  if (o.pelo == 'nene') f += P('M -100 -680 C -104 -790 -30 -806 4 -800 C 70 -804 110 -770 100 -680 C 100 -660 96 -650 92 -640 L -92 -640 C -98 -655 -102 -668 -100 -680 Z', o.pc);
  // orejas
  f += E(-86 + fx * .2, hc + 6, 15, 22, o.piel) + E(86 + fx * .2, hc + 6, 15, 22, o.piel);
  if (o.aros) f += E(-88 + fx * .2, hc + 36, 7, 7, '#f2b93b', 4) + E(88 + fx * .2, hc + 36, 7, 7, '#f2b93b', 4);
  // cara
  f += P('M -84 -690 C -88 -760 -40 -770 0 -770 C 40 -770 88 -760 84 -690 C 86 -620 66 -566 0 -560 C -66 -566 -86 -620 -84 -690 Z', o.piel);
  // sombra de la cara (lado derecho)
  f += '<path d="M 40 -760 C 80 -748 90 -700 84 -650 C 80 -600 60 -570 20 -562 C 60 -600 70 -680 40 -760 Z" fill="' + o.pielS + '" opacity=".55"/>';
  if (o.pelo == 'pelado') {
    f += '<path d="M -40 -752 Q -10 -770 22 -762" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"/>';
    f += P('M -88 -700 C -112 -700 -116 -650 -92 -630 C -86 -660 -84 -684 -88 -700 Z', o.pc) + P('M 88 -700 C 112 -700 116 -650 92 -630 C 86 -660 84 -684 88 -700 Z', o.pc);
  }
  if (o.barba) { var bd = ''; var pts = [[-58, -608], [-44, -592], [-28, -582], [-12, -578], [6, -578], [22, -582], [38, -590], [54, -604], [-50, -620], [50, -620], [-36, -600], [36, -600], [-18, -592], [18, -592], [0, -590]]; for (var i = 0; i < pts.length; i++) bd += '<circle cx="' + (pts[i][0] + fx * .5) + '" cy="' + pts[i][1] + '" r="2.6" fill="' + o.pielS + '"/>'; f += bd; }
  // rasgos (se corren al girar)
  var g = '';
  var bl0 = s.blink || 0, hp = s.happy || 0, ab = s.abiertos || 0;
  for (var k = -1; k <= 1; k += 2) {
    var ex = k * 33, ey = hc - 8, bl = k == 1 ? Math.max(bl0, s.guino || 0) : bl0;
    if (hp > .5) g += '<path d="M ' + (ex - 18) + ' ' + (ey + 4) + ' Q ' + ex + ' ' + (ey - 16) + ' ' + (ex + 18) + ' ' + (ey + 4) + '" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
    else {
      if (bl > .75) { g += '<path d="M ' + (ex - 19) + ' ' + ey + ' Q ' + ex + ' ' + (ey + 10) + ' ' + (ex + 19) + ' ' + ey + '" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/>'; } else {
      var sy = Math.max(.25, 1 - bl) * (1 + ab * .18);
      var ey2 = 22 * (1 + ab * .1);
      g += G('translate(' + ex + ' ' + ey + ') scale(1 ' + sy + ')', E(0, 0, 19 * (1 + ab * .08), ey2, '#fff', 4.5) + Ef(cl(px, -9, 9), cl(py, -10, 10), 10.5 * (1 - ab * .15), 13 * (1 - ab * .15), INK) + Ef(cl(px, -9, 9) + 4, cl(py, -10, 10) - 5, 3.6, 3.6, '#fff'));
    } }
    // cejas
    var by = ey - 40 - (s.ceja || 0) * 12 - ab * 8, bt = (s.cejaT || 0) * k;
    g += '<path d="M ' + (ex - 20) + ' ' + (by + 4 + bt) + ' Q ' + ex + ' ' + (by - 6) + ' ' + (ex + 20) + ' ' + (by + 4 - bt) + '" stroke="' + (o.ceja || INK) + '" stroke-width="' + (o.cejaW || 8) + '" fill="none" stroke-linecap="round"/>';
  }
  if (o.lentes) g += E(-33, hc - 8, 30, 30, 'none', 4) + E(33, hc - 8, 30, 30, 'none', 4) + '<path d="M -4 ' + (hc - 10) + ' L 4 ' + (hc - 10) + '" stroke="' + INK + '" stroke-width="4"/>';
  // cachetes
  g += Ef(-50, hc + 34, 16, 9, '#f07a7a', .32) + Ef(50, hc + 34, 16, 9, '#f07a7a', .32);
  // nariz
  var sn = 1 + (s.sniff || 0) * .28, nz = o.nariz || 1;
  g += G('translate(0 ' + (hc + 22) + ') scale(' + (nz * sn) + ' ' + (nz * (1 + (s.sniff || 0) * .1)) + ')', '<path d="M -6 -26 Q 0 -30 6 -26 Q 14 -6 14 4 Q 14 13 0 13 Q -14 13 -14 4 Q -14 -6 -6 -26 Z" fill="' + o.pielS + '" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' + Ef(-5, 7, 3 * sn, 2.2, INK, .55) + Ef(5, 7, 3 * sn, 2.2, INK, .55));
  // boca
  var m = s.boca || 0, my = hc + 66;
  if (m > .1) {
    var h = 6 + 26 * m, w = 16 + 8 * m;
    g += '<path d="M ' + (-w) + ' ' + my + ' Q 0 ' + (my - 6) + ' ' + w + ' ' + my + ' Q ' + (w * .8) + ' ' + (my + h) + ' 0 ' + (my + h) + ' Q ' + (-w * .8) + ' ' + (my + h) + ' ' + (-w) + ' ' + my + ' Z" fill="#6b1f2e" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' + Ef(0, my + h - 6, w * .5, 5, '#e8727e');
  } else if (s.bocaT == 'tensa') {
    g += '<path d="M -18 ' + my + ' q 6 -5 12 0 t 12 0 t 12 0" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
  } else if (s.bocaT == 'sonrisa') {
    g += '<path d="M -22 ' + (my - 4) + ' Q 0 ' + (my + 16) + ' 24 ' + (my - 8) + '" stroke="' + INK + '" stroke-width="5.5" fill="none" stroke-linecap="round"/>';
  } else if (s.bocaT == 'o') {
    g += E(0, my + 4, 8, 9, '#6b1f2e', 4.5);
  } else {
    g += '<path d="M -16 ' + my + ' Q 0 ' + (my + 7) + ' 16 ' + my + '" stroke="' + INK + '" stroke-width="5.5" fill="none" stroke-linecap="round"/>';
  }
  if (o.bigote) g += G('translate(0 ' + (hc + 44) + ')', P('M -4 -4 C -20 -14 -48 -8 -52 10 C -36 4 -18 6 -2 4 Z M 4 -4 C 20 -14 48 -8 52 10 C 36 4 18 6 2 4 Z', o.pc, 4.5));
  f += G('translate(' + fx + ' 0)', g);
  // flequillo / pelo de adelante
  var fq = fx * .35;
  if (o.pelo == 'tomi') f += G('translate(' + fq + ' 0)', P('M -88 -700 C -90 -770 -40 -792 0 -786 C 50 -792 96 -770 90 -700 C 76 -716 64 -730 56 -748 C 46 -722 24 -712 4 -716 C 14 -728 16 -742 12 -752 C 0 -730 -30 -718 -54 -722 C -46 -732 -42 -744 -42 -752 C -56 -728 -72 -712 -88 -700 Z', o.pc) + '<path d="M -20 -790 Q -6 -818 10 -808 M 24 -792 Q 44 -820 54 -800 M -50 -778 Q -62 -800 -40 -800" stroke="' + INK + '" stroke-width="5" fill="' + o.pc + '" stroke-linecap="round"/>');
  if (o.pelo == 'bob') f += G('translate(' + fq + ' 0)', P('M -92 -690 C -96 -770 -30 -790 20 -786 C 70 -784 100 -760 96 -700 C 70 -720 40 -744 22 -760 C 0 -730 -50 -706 -92 -690 Z', o.pc));
  if (o.pelo == 'chica') f += G('translate(' + fq + ' 0)', P('M -90 -690 C -92 -770 -30 -790 10 -788 C 60 -786 98 -760 92 -700 C 60 -712 30 -732 10 -756 C 0 -726 -50 -704 -90 -690 Z', o.pc));
  if (o.pelo == 'nene') f += G('translate(' + fq + ' 0)', P('M -92 -684 C -94 -770 -30 -790 6 -788 C 60 -790 100 -764 94 -684 C 70 -690 50 -700 40 -716 C 30 -700 6 -694 -14 -700 C -6 -710 -4 -722 -6 -730 C -26 -706 -60 -692 -92 -684 Z', o.pc) + '<path d="M 4 -788 Q 0 -826 26 -820" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/>');
  if (o.auris) { var ac = '#79d3c3', on = s.auris == null ? 1 : s.auris; if (on > .02) f += '<g opacity="' + on + '" transform="translate(0 ' + (-(1 - on) * 40) + ')">' + '<path d="M -96 -670 C -104 -820 104 -820 96 -670" stroke="' + INK + '" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M -96 -670 C -104 -820 104 -820 96 -670" stroke="' + ac + '" stroke-width="9" fill="none" stroke-linecap="round"/>' + R(-118, -706, 40, 72, 18, ac) + R(78, -706, 40, 72, 18, ac) + '</g>'; }
  // giro de la cabeza
  var ns = o.cabezaEsc || 1;
  return G('translate(' + (s.hx || 0) + ' ' + (s.hy || 0) + ') rotate(' + (s.hr || 0) + ' 0 -580) translate(0 -580) scale(' + ns + ') translate(0 580)', f);
}

function persona(o, s) {
  var x = '';
  var nene = o.nene;
  // sombra al piso
  x += Ef(0, 0, 120, 22, '#000', .22);
  var ly = nene ? -200 : -300;
  // piernas
  var leg = function (k) {
    var lx = k * 36, ph = s.paso || 0, lift = Math.max(0, Math.sin(ph + (k > 0 ? Math.PI : 0))) * 26;
    var q = '';
    if (o.pollera && !nene) q += R(lx - 22, -170, 44, 150, 18, o.medias || o.piel);
    else q += R(lx - 28, ly + 10, 56, -ly - 26 - lift, 22, o.pant);
    if (nene) q += R(lx - 20, -60, 40, 44, 12, '#fff', 4.5);
    q += G('translate(' + lx + ' ' + (-12 - lift) + ')', P('M -40 6 Q -44 -26 -10 -28 L 18 -28 Q 50 -24 52 4 Q 52 14 40 14 L -30 14 Q -42 14 -40 6 Z', o.zap) + (o.zapS ? '<path d="M -36 6 L 46 6" stroke="' + o.zapS + '" stroke-width="5"/>' : ''));
    return q;
  };
  x += leg(-1) + leg(1);
  if (o.pollera && !nene) x += P('M -86 -330 L 86 -330 L 104 -160 Q 0 -148 -104 -160 Z', o.pollera);
  if (nene) x += R(-80, -260, 160, 90, 22, o.pant);
  // torso
  var ty = nene ? -230 : -280;
  var torso = 'M -100 -500 Q -102 -538 -60 -540 L 60 -540 Q 102 -538 100 -500 L 96 ' + (ty - 10) + ' Q 94 ' + ty + ' 74 ' + ty + ' L -74 ' + ty + ' Q -94 ' + ty + ' -96 ' + (ty - 10) + ' Z';
  if (nene) torso = 'M -86 -470 Q -88 -500 -54 -502 L 54 -502 Q 88 -500 86 -470 L 84 -236 Q 82 -226 66 -226 L -66 -226 Q -82 -226 -84 -236 Z';
  // mochila del nene (atrás)
  if (o.mochila) x += R(-104, -486, 208, 240, 40, o.mochila);
  x += P(torso, o.top);
  x += '<path d="' + torso + '" fill="' + o.topS + '" opacity=".0"/>';
  x += '<path d="M 60 ' + (nene ? -500 : -538) + ' Q 102 ' + (nene ? -498 : -536) + ' 100 -500 L 96 ' + (ty - 10) + ' Q 94 ' + ty + ' 74 ' + ty + ' L 46 ' + ty + ' Q 70 -400 60 ' + (nene ? -500 : -538) + ' Z" fill="' + o.topS + '"/>';
  if (o.ropa == 'buzo') { x += '<path d="M -96 ' + (ty - 22) + ' L 96 ' + (ty - 22) + '" stroke="' + INK + '" stroke-width="4"/>'; for (var i = -84; i <= 84; i += 14) x += '<path d="M ' + i + ' ' + (ty - 20) + ' L ' + i + ' ' + (ty - 2) + '" stroke="' + o.topS + '" stroke-width="4"/>'; x += P('M -34 -540 Q 0 -512 34 -540', 'none', 5); }
  if (o.ropa == 'tapado') { x += P('M -34 -540 L 0 -470 L 34 -540', 'none', 5) + P('M 0 -470 L 0 ' + ty, 'none', 4) + R(-96, -380, 192, 26, 6, o.topS, 4.5) + E(-20, -430, 6, 6, INK, 0) + E(-20, -330, 6, 6, INK, 0); }
  if (o.ropa == 'saco') { x += P('M -40 -540 L -6 -400 L 6 -400 L 40 -540 Z', '#fff', 5) + P('M -10 -520 L 10 -520 L 14 -420 L 0 -404 L -14 -420 Z', '#9d2236', 4.5) + P('M -42 -540 L -6 -400 L -30 -330', 'none', 5) + P('M 42 -540 L 6 -400 L 30 -330', 'none', 5); }
  if (o.ropa == 'campera') { x += P('M -40 -540 Q 0 -500 40 -540 L 30 -500 L -30 -500 Z', '#f4f1e8', 4) + '<path d="M -26 -500 L 26 -500 M -28 -480 L 28 -480 M -30 -460 L 30 -460" stroke="#2d3a6e" stroke-width="7"/>' + P('M 0 -500 L 0 ' + ty, 'none', 4); }
  if (o.ropa == 'uniforme') { x += P('M -40 -502 L 0 -470 L 40 -502 L 20 -460 L 0 -476 L -20 -460 Z', '#fff', 4.5); x += '<path d="M -70 -500 L -60 -250 M 70 -500 L 60 -250" stroke="' + INK + '" stroke-width="20"/><path d="M -70 -500 L -60 -250 M 70 -500 L 60 -250" stroke="' + o.mochila + '" stroke-width="11"/>'; }
  if (o.bufanda) x += P('M -62 -548 Q 0 -500 62 -548 L 66 -520 Q 0 -474 -66 -520 Z', o.bufanda) + P('M 24 -512 L 34 -430 L 6 -432 Z', o.bufanda);
  // brazos
  var sy = nene ? -470 : -505, sx = nene ? 78 : 94;
  var l1 = nene ? 100 : 132, l2 = nene ? 92 : 122, w = nene ? 36 : 42;
  var hL = s.manoL || [-sx - 20, sy + l1 + l2 - 14], hR = s.manoR || [sx + 20, sy + l1 + l2 - 14];
  var atras = '', adelante = '';
  adelante += brazo(-sx, sy, hL, l1, l2, w, o.top, o.piel, s.bendL || 1, s.extraL || '', s.fijaL);
  adelante += brazo(sx, sy, hR, l1, l2, w, o.top, o.piel, s.bendR || -1, s.extraR || '');
  if (o.cartera) x += G('translate(' + (hL[0] - 4) + ' ' + (hL[1] + 6) + ')', P('M -10 -30 Q 0 -70 10 -30', 'none', 6) + R(-46, -30, 92, 96, 16, o.cartera) + P('M -28 -30 L -40 -90 M -14 -30 L -14 -100 M 4 -30 L 16 -96', 'none', 7) + '<path d="M -40 -90 L -46 -110 M -14 -100 L -16 -124 M 16 -96 L 22 -118" stroke="#3aa35a" stroke-width="12" stroke-linecap="round"/>');
  if (s.diario) x += s.diario;
  x += adelante;
  if (s.celu) x += s.celu;
  x += cabeza(o, s);
  var lean = s.lean || 0, bob = s.bob || 0, sc = s.sc || 1;
  return G('translate(' + s.x + ' ' + s.y + ') scale(' + sc + ') translate(0 ' + bob + ') rotate(' + lean + ')', x);
}

// ---------- estilos ----------
var TOMI = { pelo: 'tomi', pc: '#3b2618', piel: '#e7b48c', pielS: '#cf946c', top: '#e8b43a', topS: '#c48f22', pant: '#2d3550', zap: '#fbfbf8', zapS: '#d9d3c4', ropa: 'buzo', barba: 1, ceja: '#3b2618' };
var VECI = { pelo: 'bob', pc: '#7a4423', piel: '#f0c39e', pielS: '#d9a07c', top: '#d9b98a', topS: '#b8955f', pant: '#5b3a2a', zap: '#6b3a1f', ropa: 'tapado', pollera: '#6e4a36', medias: '#c99a7c', bufanda: '#c8342c', cartera: '#8a3b22', aros: 1, ceja: '#5a3218', cejaW: 6 };
var SENOR = { pelo: 'pelado', pc: '#d8d4cc', piel: '#e9b48e', pielS: '#cf916b', top: '#7a5236', topS: '#5e3c25', pant: '#5e3c25', zap: '#3a2414', ropa: 'saco', lentes: 1, bigote: 1, nariz: 1.35, ceja: '#d8d4cc', cejaW: 9 };
var CHICA = { pelo: 'chica', pc: '#262233', piel: '#d9a37b', pielS: '#bf8660', top: '#6f7b45', topS: '#566034', pant: '#4a6fa5', zap: '#f4f1e8', zapS: '#c9c3b2', ropa: 'campera', auris: 1, ceja: '#262233', cejaW: 6 };
var NENE = { pelo: 'nene', pc: '#7a4a28', piel: '#f2c7a2', pielS: '#dba580', top: '#2f3f75', topS: '#22305c', pant: '#6d6f78', zap: '#2b2b33', ropa: 'uniforme', mochila: '#d23a3a', nene: 1, cabezaEsc: 1.32, ceja: '#7a4a28', cejaW: 7 };

// ---------- frasco Khamrah (dibujado) ----------
function khamrah(s) {
  var q = '';
  // cuerpo ámbar (abajo) y tapa de vidrio (arriba): cubo con cortes diagonales
  q += R(-60, -86, 120, 86, 10, '#d8752a', 5.5);
  q += '<g opacity=".55" stroke="#f3a356" stroke-width="5" fill="none" stroke-linecap="round"><path d="M -50 -12 L -12 -70 M -34 -6 L 6 -74 M 26 -8 L 50 -44 M 34 -70 L 50 -60"/></g>';
  q += '<path d="M -58 -40 L -58 -80 Q -58 -84 -54 -84 L -40 -84" stroke="#fff" stroke-width="6" opacity=".5" fill="none" stroke-linecap="round"/>';
  q += R(-24, -66, 48, 46, 4, '#f6cf72', 4);
  q += '<text x="0" y="-46" font-family="serif" font-size="15" text-anchor="middle" fill="#7a4a12">خمرة</text><text x="0" y="-30" font-family="Arial" font-weight="700" font-size="7.5" letter-spacing=".5" text-anchor="middle" fill="#7a4a12">KHAMRAH</text>';
  q += R(-58, -150, 116, 66, 10, '#e9eef0', 5.5);
  q += '<g opacity=".7" stroke="#b7c6cc" stroke-width="5" fill="none" stroke-linecap="round"><path d="M -46 -96 L -16 -140 M -26 -94 L 8 -142 M 6 -92 L 40 -140 M 30 -94 L 48 -122"/></g>';
  q += '<path d="M -50 -110 L -50 -138" stroke="#fff" stroke-width="7" opacity=".9" stroke-linecap="round"/>';
  return q;
}

// ---------- fondos ----------
function pasillo(cerca) {
  var q = '';
  q += '<rect x="0" y="0" width="1080" height="1920" fill="#efe1c3"/>';
  // papel con rayas suaves
  for (var i = 0; i < 1080; i += 90) q += '<rect x="' + i + '" y="0" width="45" height="1920" fill="#e8d6b3" opacity=".6"/>';
  // zócalo verde
  q += '<rect x="-10" y="1330" width="1100" height="700" fill="#2f6f5c" stroke="' + INK + '" stroke-width="6"/>';
  q += '<rect x="-10" y="1310" width="1100" height="30" fill="#c98a3d" stroke="' + INK + '" stroke-width="6"/>';
  for (var j = 40; j < 1080; j += 200) q += R(j, 1400, 150, 380, 10, '#2a6453', 5);
  return q;
}
function banio() {
  var q = '<rect x="0" y="0" width="1080" height="1920" fill="#d9efe9"/>';
  for (var y = 0; y < 1920; y += 120) for (var x = (y / 120 % 2) * 60 - 60; x < 1080; x += 120) q += '<rect x="' + x + '" y="' + y + '" width="118" height="118" fill="#cfe9e2" stroke="#b6d8cf" stroke-width="4"/>';
  q += '<rect x="0" y="0" width="1080" height="1920" fill="url(#luzb)"/>';
  // estante con vaso y cepillos
  q += R(60, 860, 300, 26, 8, '#f6f2ea', 5) + R(110, 770, 60, 90, 12, '#f2b93b', 5) + '<path d="M 126 776 L 116 700 M 152 776 L 162 706" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M 126 776 L 116 700" stroke="#79d3c3" stroke-width="6" stroke-linecap="round"/><path d="M 152 776 L 162 706" stroke="#f07a7a" stroke-width="6" stroke-linecap="round"/>' + R(220, 740, 80, 120, 16, '#f07a7a', 5) + R(240, 716, 40, 30, 6, '#fff', 4.5);
  // toallero y toalla
  q += R(760, 760, 260, 16, 8, '#c9c3b2', 5) + P('M 790 770 L 990 770 L 980 1080 Q 890 1100 800 1080 Z', '#f2b93b') + '<path d="M 796 1020 Q 890 1040 984 1020 M 794 1040 Q 890 1060 982 1040" stroke="#fff6dc" stroke-width="7" fill="none"/>';
  return q;
}
function cabina(abre, aguja) {
  var q = '';
  var X0 = 70, X1 = 1010, Y0 = 330, Y1 = 1660;
  // marco de afuera (pared)
  q += pasillo();
  // indicador de piso
  q += G('translate(540 230)', P('M -130 0 A 130 130 0 0 1 130 0 Z', '#f6e3a8') + P('M -130 0 L 130 0', 'none') + G('rotate(' + aguja + ')', '<path d="M 0 0 L 0 -104" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M 0 0 L 0 -104" stroke="#c8342c" stroke-width="4" stroke-linecap="round"/>') + E(0, 0, 14, 14, '#c98a3d', 5) + '<text x="-86" y="-30" font-family="&#39;Baloo 2&#39;" font-weight="800" font-size="34" fill="' + INK + '">1</text><text x="-42" y="-82" font-family="&#39;Baloo 2&#39;" font-weight="800" font-size="34" fill="' + INK + '">2</text><text x="22" y="-82" font-family="&#39;Baloo 2&#39;" font-weight="800" font-size="34" fill="' + INK + '">3</text><text x="64" y="-30" font-family="&#39;Baloo 2&#39;" font-weight="800" font-size="34" fill="' + INK + '">4</text>');
  // interior
  var bx0 = 230, bx1 = 850, by0 = 470, by1 = 1420;
  q += '<clipPath id="cab"><rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '"/></clipPath><g clip-path="url(#cab)">';
  // techo
  q += P('M ' + X0 + ' ' + Y0 + ' L ' + X1 + ' ' + Y0 + ' L ' + bx1 + ' ' + by0 + ' L ' + bx0 + ' ' + by0 + ' Z', '#8a4f26');
  q += P('M 380 ' + (Y0 + 40) + ' L 700 ' + (Y0 + 40) + ' L 670 ' + (by0 - 20) + ' L 410 ' + (by0 - 20) + ' Z', '#fff6d6', 4);
  // paredes laterales
  q += P('M ' + X0 + ' ' + Y0 + ' L ' + bx0 + ' ' + by0 + ' L ' + bx0 + ' ' + by1 + ' L ' + X0 + ' ' + Y1 + ' Z', '#9c5a2b');
  q += P('M ' + X1 + ' ' + Y0 + ' L ' + bx1 + ' ' + by0 + ' L ' + bx1 + ' ' + by1 + ' L ' + X1 + ' ' + Y1 + ' Z', '#9c5a2b');
  // paneles laterales
  q += P('M 100 440 L 200 520 L 200 1360 L 100 1560 Z', '#a8653a', 4) + P('M 980 440 L 880 520 L 880 1360 L 980 1560 Z', '#a8653a', 4);
  // botonera
  q += P('M 900 820 L 950 800 L 950 1060 L 900 1060 Z', '#d8a648', 4.5);
  for (var b = 0; b < 4; b++) q += E(925, 850 + b * 52, 11, 13, b == 2 ? '#ffe07a' : '#f3eee0', 4);
  // pared del fondo
  q += P('M ' + bx0 + ' ' + by0 + ' L ' + bx1 + ' ' + by0 + ' L ' + bx1 + ' ' + by1 + ' L ' + bx0 + ' ' + by1 + ' Z', '#b56d38');
  var pw = (bx1 - bx0) / 3;
  for (var k = 0; k < 3; k++) q += R(bx0 + k * pw + 20, by0 + 30, pw - 40, by1 - by0 - 330, 12, '#c47c44', 4.5) + R(bx0 + k * pw + 20, by1 - 260, pw - 40, 220, 12, '#c47c44', 4.5);
  // espejo
  q += R(370, 540, 340, 380, 18, '#cfe3e6', 5) + '<path d="M 400 600 L 470 560 M 410 660 L 520 580" stroke="#fff" stroke-width="10" opacity=".8" stroke-linecap="round"/>';
  // pasamanos
  q += R(bx0 - 4, 1060, bx1 - bx0 + 8, 20, 10, '#e0a83a', 5);
  // piso
  q += P('M ' + bx0 + ' ' + by1 + ' L ' + bx1 + ' ' + by1 + ' L ' + X1 + ' ' + Y1 + ' L ' + X0 + ' ' + Y1 + ' Z', '#3a2f3f');
  for (var f = 1; f < 6; f++) { var fy = lerp(by1, Y1, f / 6); q += '<path d="M ' + lerp(bx0, X0, f / 6) + ' ' + fy + ' L ' + lerp(bx1, X1, f / 6) + ' ' + fy + '" stroke="#4a3d50" stroke-width="5"/>'; }
  q += '</g>';
  // luz del techo
  q += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" fill="url(#luz)"/>';
  return q;
}
function marco(abre) {
  var X0 = 70, X1 = 1010, Y0 = 330, Y1 = 1660, q = '';
  // puertas que se abren
  var half = (X1 - X0) / 2, off = half * abre;
  q += '<clipPath id="cab2"><rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '"/></clipPath><g clip-path="url(#cab2)">';
  if (abre < .999) {
    var pu = function (x, w) { return R(x, Y0 - 6, w, Y1 - Y0 + 12, 0, '#9fb2bd', 6) + '<path d="M ' + (x + w * .3) + ' ' + Y0 + ' L ' + (x + w * .3) + ' ' + Y1 + ' M ' + (x + w * .7) + ' ' + Y0 + ' L ' + (x + w * .7) + ' ' + Y1 + '" stroke="#8a9ea9" stroke-width="6"/>' + R(x + w * .1, Y0 + 520, w * .8, 30, 6, '#c3d2da', 4); };
    q += pu(X0 - off, half) + pu(X0 + half + off, half);
  }
  q += '</g>';
  // marco dorado
  q += '<path d="M ' + (X0 - 30) + ' ' + (Y1 + 10) + ' L ' + (X0 - 30) + ' ' + (Y0 - 30) + ' L ' + (X1 + 30) + ' ' + (Y0 - 30) + ' L ' + (X1 + 30) + ' ' + (Y1 + 10) + ' L ' + X1 + ' ' + (Y1 + 10) + ' L ' + X1 + ' ' + Y0 + ' L ' + X0 + ' ' + Y0 + ' L ' + X0 + ' ' + (Y1 + 10) + ' Z" fill="#d8a043" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>';
  q += '<path d="M ' + (X0 - 16) + ' ' + (Y1) + ' L ' + (X0 - 16) + ' ' + (Y0 - 16) + ' L ' + (X1 + 16) + ' ' + (Y0 - 16) + ' L ' + (X1 + 16) + ' ' + Y1 + '" stroke="#f4cd7a" stroke-width="6" fill="none"/>';
  // umbral
  q += R(X0 - 40, Y1, X1 - X0 + 80, 26, 6, '#b9853a', 6);
  return q;
}

// ---------- onomatopeyas ----------
function ono(txt, x, y, k, rot, col) {
  if (k <= 0) return '';
  var s = eback(cl(k * 1.6, 0, 1)) * (1 + (k > .7 ? 0 : 0)), o = k > .85 ? (1 - k) / .15 : 1;
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')" opacity="' + o + '"><text x="0" y="0" text-anchor="middle" font-family="&#39;Baloo 2&#39;" font-weight="800" font-size="92" fill="' + col + '" stroke="' + INK + '" stroke-width="14" paint-order="stroke" stroke-linejoin="round">' + txt + '</text></g>';
}
// hilo de aroma dorado
function aroma(x0, y0, x1, y1, k, fase) {
  if (k <= 0) return '';
  var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L, sg = x1 > x0 ? -1 : 1;
  var c1x = x0 + dx * .3 + nx * 90 * sg + Math.sin(fase) * 14, c1y = y0 + dy * .3 + ny * 90 * sg - 60;
  var c2x = x0 + dx * .7 - nx * 70 * sg, c2y = y0 + dy * .7 - ny * 70 * sg - 40 + Math.cos(fase) * 12;
  var ex = x1 - dx / L * 46, ey = y1 - dy / L * 46;
  var d = 'M ' + x0 + ' ' + y0 + ' C ' + c1x + ' ' + c1y + ' ' + c2x + ' ' + c2y + ' ' + ex + ' ' + ey;
  var LL = L * 1.5, off = LL * (1 - k);
  return '<path d="' + d + '" stroke="#ffcf4d" stroke-width="30" fill="none" stroke-linecap="round" opacity=".22" filter="url(#bl)" stroke-dasharray="' + LL + '" stroke-dashoffset="' + off + '"/>' +
    '<path d="' + d + '" stroke="#ffe39a" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85" stroke-dasharray="' + LL + '" stroke-dashoffset="' + off + '"/>' +
    '<path d="' + d + '" stroke="#fff6d8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9" stroke-dasharray="' + LL + '" stroke-dashoffset="' + off + '"/>';
}
function chispas(cx, cy, t, n, r, seed) {
  var q = '';
  for (var i = 0; i < n; i++) {
    var a = (i * 2.399 + seed), k = ((t * .7 + i * .137) % 1), rr = r * (.3 + k);
    var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr - k * 60, s = (1 - k) * 9;
    q += '<path d="M ' + x + ' ' + (y - s) + ' L ' + (x + s * .3) + ' ' + (y - s * .3) + ' L ' + (x + s) + ' ' + y + ' L ' + (x + s * .3) + ' ' + (y + s * .3) + ' L ' + x + ' ' + (y + s) + ' L ' + (x - s * .3) + ' ' + (y + s * .3) + ' L ' + (x - s) + ' ' + y + ' L ' + (x - s * .3) + ' ' + (y - s * .3) + ' Z" fill="#ffe08a" opacity="' + (1 - k) + '"/>';
  }
  return q;
}

// ---------- tiempos ----------
var T = CFG.T || { n1: .2, n2: 1.55, vec: 6.35, sen: 7.95, nen: 10.15, fin: 13.2, corte: 3.1, snap: 5.95 };

function parpado(t, sem) { var p = (t + sem) % 3.7; return p < .12 ? Math.sin(p / .12 * Math.PI) : 0; }

// ---------- cuadro ----------
function render(t) {
  var q = '<defs><radialGradient id="luz" cx=".5" cy=".12" r=".9"><stop offset="0" stop-color="#fff4c8" stop-opacity=".35"/><stop offset=".55" stop-color="#fff4c8" stop-opacity="0"/><stop offset="1" stop-color="#1d1a3a" stop-opacity=".35"/></radialGradient>' +
    '<radialGradient id="luzb" cx=".5" cy=".2" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="vig" cx=".5" cy=".46" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d0b1e" stop-opacity=".55"/></radialGradient>' +
    '<filter id="bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="10" dy="8" stdDeviation="9" flood-color="#2a1408" flood-opacity=".28"/></filter><filter id="gr" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="1" seed="' + Math.floor(t * 30) + '"/><feColorMatrix type="saturate" values="0"/></filter></defs>';
  var sub = '';
  if (t < T.corte) {
    // ===== PLANO 1: Tomi se perfuma (primer plano) =====
        var cz = lerp(1.0, 1.08, eio(t / T.corte));
    var scene = banio();
    var arm = kf(t, [[0, 0], [.26, 1], [1.2, 1], [1.6, 2], [2.45, 2], [2.85, 3]]);
    var hand = arm <= 1 ? [lerp(-116, -70, arm), lerp(-262, -476, arm)] : arm <= 2 ? [lerp(-70, -84, arm - 1), lerp(-476, -420, arm - 1)] : [lerp(-84, -116, arm - 2), lerp(-420, -262, arm - 2)];
    var sm = kf(t, [[0, 0], [.5, 0], [.8, 1]]);
    var gu = kf(t, [[1.75, 0], [1.85, 1], [2.25, 1], [2.35, 0]]);
    var st = { x: 540, y: 2250, sc: 2.2, manoL: hand, fijaL: (arm > .02 && arm < 2.98) ? (arm <= 2 ? [lerp(8, 30, Math.min(arm, 1)) - (arm > 1 ? (arm - 1) * 6 : 0), lerp(132, 92, Math.min(arm, 1))] : [lerp(24, 8, arm - 2), lerp(92, 132, arm - 2)]) : null, manoR: [114, -262], blink: parpado(t, .4), guino: gu, happy: t > .42 && t < 1.1 ? 1 : 0, ceja: sm * .8 + gu * .4, cejaT: sm * .5, bocaT: t > .45 ? 'sonrisa' : '', hr: kf(t, [[0, 0], [.4, 5], [1.1, 5], [1.6, 0], [1.75, -4], [2.4, -4], [2.7, 0]]), fx: kf(t, [[0, 0], [.4, 12], [1.1, 12], [1.6, 0]]), hy: kf(t, [[1.6, 0], [1.8, 8], [2.4, 8], [2.7, 0]]), px: 0, bob: Math.sin(t * 3) * 2 };
    var tomi = persona(TOMI, st);
    var bx = 540 + hand[0] * 2.2, by = 2250 + hand[1] * 2.2;
    var fr = G('translate(' + (bx + 6) + ' ' + (by - 8) + ') rotate(' + (arm <= 1 ? lerp(0, 16, arm) : arm <= 2 ? lerp(16, 0, arm - 1) : 0) + ') scale(1.2)', khamrah());
    var nube = '';
    if (t > .36) { var kk = cl((t - .36) / 1.0, 0, 1); for (var i = 0; i < 30; i++) { var a = -.75 + (i % 9) * .09 + noise(i) * .16, r = 30 + kk * (150 + (i * 37 % 110)); var px = bx + 60 + Math.cos(a) * r, py = by - 175 + Math.sin(a) * r * .7 - kk * 30; nube += '<circle cx="' + px + '" cy="' + py + '" r="' + (5 + (i % 4) * 4) * (1 - kk * .3) + '" fill="#fff6dc" opacity="' + (.8 * (1 - kk)) + '"/>'; } nube += chispas(bx + 160, by - 200, t, 12, 150, 1); }
    scene += '<g filter="url(#sh)">' + tomi + fr + '</g>' + nube + ono('¡PSSST!', 790, 520, cl((t - .36) / .8, 0, 1), 8, '#ffd45c');
    q += scene;
  } else {
    // ===== PLANO 2+: el ascensor =====
    var abre = kf(t, [[T.corte, 0], [T.corte + .15, 0], [T.corte + .75, 1]]);
    var ag = kf(t, [[T.corte, -64], [5.4, -64], [13, -22]]);
    // cámara
    var cs = kf(t, [[T.corte, 1], [4.9, 1], [5.4, 1.17], [T.vec, 1.2], [T.vec + .3, 1.26], [T.sen, 1.26], [T.nen, 1.26], [11.3, 1.26], [11.8, 1.55], [T.fin, 1.62]]);
    var cx = kf(t, [[T.corte, 540], [4.9, 540], [5.4, 540], [T.vec, 540], [T.vec + .3, 430], [T.sen - .1, 430], [T.sen + .25, 650], [T.nen - .1, 650], [T.nen + .25, 420], [11.3, 420], [11.8, 540]]);
    var cy = kf(t, [[T.corte, 960], [4.9, 960], [5.4, 1020], [T.vec + .3, 960], [T.nen - .1, 960], [T.nen + .25, 1120], [11.3, 1120], [11.8, 1010]]);
    var shake = (t > T.snap && t < T.snap + .35) ? Math.sin(t * 90) * 7 * (1 - (t - T.snap) / .35) : 0;
    var scene = cabina(abre, ag);
    // ¿cuándo giran?
    var sn = kf(t, [[T.snap - .02, 0], [T.snap + .16, 1]], eback);
    var sniffK = function (d) { var a = T.snap + .2 + d; return t > a && t < a + .9 ? Math.abs(Math.sin((t - a) * 18)) * (1 - (t - a) / .9) : 0; };
    var hap = function (d) { var a = T.snap + .25 + d; return t > a && t < a + .55 ? 1 : 0; };
    // Tomi entra de costado
    var tw = kf(t, [[T.corte, 0], [3.45, 0], [4.75, 1]], function (k) { return k; });
    var tx = lerp(1250, 545, eout(tw));
    var walking = t > 3.45 && t < 4.8;
    var tomS = { x: tx, y: 1625, sc: .86, paso: walking ? t * 14 : 0, bob: walking ? -Math.abs(Math.sin(t * 14)) * 14 : 0, blink: parpado(t, 1.1), px: kf(t, [[4.6, -7], [5.0, 0]]), lean: walking ? -3 : 0 };
    var up = kf(t, [[11.25, 0], [11.55, 1]]);
    // Tomi: al girar todos, mira derecho y se pone tieso; al final mira el techo
    if (t > T.snap) { tomS.ab = kf(t, [[T.snap, 0], [T.snap + .15, 1], [T.snap + 1.2, .4]]); tomS.abiertos = tomS.ab; tomS.bocaT = 'tensa'; tomS.px = 0; tomS.py = 0; }
    if (t > 11.25) { tomS.py = -10 * up; tomS.px = 3 * up; tomS.hr = -4 * up; tomS.abiertos = 0; tomS.bocaT = 'tensa'; tomS.ceja = .6 * up; tomS.cejaT = -.8 * up; }
    
    // vecinos
    var vecS = { x: 255, y: 1505, sc: .8, blink: parpado(t, 0), hr: lerp(-3, 9, sn), hx: lerp(0, 10, sn), fx: lerp(-6, 18, sn), px: lerp(-3, 9, sn), py: lerp(0, -2, sn), lean: lerp(0, 5, sn), sniff: sniffK(0), happy: hap(0), ceja: sn * .5, boca: env('vec', T.vec, t), manoL: [-118, -262], manoR: [40, -380], bendR: 1 };
    if (t > T.vec + 1.3) { vecS.ceja = .3; }
    var senS = { x: 812, y: 1505, sc: .82, blink: parpado(t, 2.3), hr: lerp(2, -10, sn), hx: lerp(0, -12, sn), fx: lerp(4, -18, sn), px: lerp(0, -9, sn), py: lerp(4, 0, sn), lean: lerp(0, -5, sn), sniff: sniffK(.08), happy: hap(.08), boca: env('sen6', T.sen, t), ceja: sn * .3 };
    var dio = kf(t, [[T.snap - .02, 0], [T.snap + .3, 1]]);
    var dx0 = -130, dy0 = lerp(-560, -360, dio);
    senS.manoL = [-150, dy0 + 90]; senS.manoR = [150, dy0 + 90];
    senS.diario = G('translate(0 ' + dy0 + ') rotate(' + lerp(0, -8, dio) + ')', R(-150, -10, 300, 200, 6, '#f4eedf', 5) + '<text x="-130" y="36" font-family="Georgia" font-weight="700" font-size="34" fill="' + INK + '">EL DIARIO</text>' + R(-130, 54, 120, 80, 3, '#b9b2a2', 0) + '<path d="M 4 62 L 130 62 M 4 82 L 130 82 M 4 102 L 130 102 M 4 122 L 110 122 M -130 152 L 130 152 M -130 172 L 90 172" stroke="#9d978a" stroke-width="6"/>');
    var chS = { x: 975, y: 1530, sc: .8, blink: parpado(t, 1.7), hr: lerp(6, -8, sn), hx: lerp(0, -10, sn), fx: lerp(0, -16, sn), px: lerp(0, -9, sn), py: lerp(8, 0, sn), lean: lerp(2, -4, sn), sniff: sniffK(.14), happy: hap(.14), manoL: [-34, -400], manoR: [26, -404] };
        chS.celu = G('translate(0 -420)', R(-28, -46, 56, 92, 10, '#2b2b39', 5) + R(-20, -36, 40, 64, 4, '#7fb7e8', 0));
    var neS = { x: 330, y: 1650, sc: .62, blink: parpado(t, .9), hr: lerp(-2, 12, sn), hx: lerp(0, 12, sn), fx: lerp(0, 18, sn), px: lerp(0, 9, sn), py: lerp(0, -4, sn), lean: lerp(0, 6, sn), sniff: sniffK(.04), happy: hap(.04), boca: env('nenk', T.nen, t) };
    // salto del nene al hablar
    if (t > T.nen - .05 && t < T.nen + .5) neS.bob = -Math.sin((t - T.nen + .05) / .55 * Math.PI) * 40;
    var gente = '';
    gente += persona(SENOR, senS) + persona(VECI, vecS) + persona(CHICA, chS);
    gente += persona(TOMI, tomS);
    gente += persona(NENE, neS);
    // aroma que sale de Tomi
    var ak = kf(t, [[5.1, 0], [T.snap + .15, 1], [T.snap + 2.2, 1], [T.snap + 2.8, 0]]);
    var fase = t * 2.2;
    var tn = [545, 1625 - .86 * 560];
    var aro = '';
    if (ak > 0) {
      var oa = ak < 1 ? 1 : 1;
      aro += aroma(tn[0] - 40, tn[1], 255 + 18, 1505 - .8 * 640, Math.min(1, ak * 1.2), fase) + aroma(tn[0] + 40, tn[1], 812 - 18, 1505 - .82 * 640, Math.min(1, ak * 1.15), fase + 1) + aroma(tn[0] - 20, tn[1] + 40, 330 + 16, 1650 - .62 * 700, Math.min(1, ak * 1.1), fase + 2) + aroma(tn[0] + 60, tn[1] - 30, 975 - 16, 1530 - .8 * 640, Math.min(1, ak * 1.05), fase + 3);
      aro += chispas(545, 1000, t, 14, 240, 2);
    }
    // onomatopeyas
    var on = '';
    on += ono('SNIFF', 230, 860, cl((t - T.snap - .2) / .9, 0, 1), -12, '#fff') + ono('SNIFF', 700, 880, cl((t - T.snap - .3) / .9, 0, 1), 10, '#fff');
    // gota de transpiración de Tomi
    var gota = '';
    if (t > 11.5) { var gk = cl((t - 11.5) / 1.3, 0, 1); var gx = tx + 62 * .86, gy = 1625 - .86 * 740 + gk * 70; gota = G('translate(' + gx + ' ' + gy + ') scale(' + (.8 + .2 * eout(cl(gk * 3, 0, 1))) + ')', P('M 0 -26 Q 18 2 14 12 Q 8 26 0 26 Q -8 26 -14 12 Q -18 2 0 -26 Z', '#bfe6ff', 4.5) + '<path d="M -4 6 Q -6 14 0 18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'); }
    scene += '<g filter="url(#sh)">' + gente + '</g>' + aro + on + gota;
    scene += marco(abre);
    q += G('translate(540 960) scale(' + cs + ') translate(' + (-cx + shake) + ' ' + (-cy) + ')', scene);
    // subtítulos
    if (t > T.vec - .05 && t < T.vec + 1.45) sub = '—¿Eso es <b>canela</b>?';
    if (t > T.sen - .05 && t < T.sen + 2.1) sub = '—No… es <b>dátil</b>.';
    if (t > T.nen - .05 && t < T.nen + 1.3) sub = '—¡Huele a <b>postre</b>!';
  }
  if (t > T.n1 - .05 && t < T.n2 - .1) sub = 'Este es <b>Tomi</b>.';
  if (t > T.n2 - .05 && t < T.n2 + 3.2) sub = 'Hasta hoy, nadie lo había mirado <b>dos veces</b>.';
  q += '<rect width="1080" height="1920" fill="url(#vig)"/>';
  q += '<rect width="1080" height="1920" filter="url(#gr)" opacity=".07" style="mix-blend-mode:overlay"/>';
  document.getElementById('st').innerHTML = q;
  var el = document.getElementById('sub');
  el.innerHTML = sub; el.style.opacity = sub ? 1 : 0;
}
window.render = render;
document.fonts.ready.then(function () { render(0); window.__ready = true; });
