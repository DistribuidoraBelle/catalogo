// Efecto Khamrah · motor de dibujo (personajes, humo, utilidades). Todo por código.
var INK = '#1d1a3a', SW = 6, D = 180 / Math.PI;
var ENV = window.ENV || {};
function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, k) { return a + (b - a) * k; }
function eio(k) { k = cl(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
function esin(k) { k = cl(k, 0, 1); return .5 - .5 * Math.cos(k * Math.PI); }
function eout(k) { k = cl(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
function eback(k) { k = cl(k, 0, 1); var c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
function kf(t, K, e) { e = e || eio; if (t <= K[0][0]) return K[0][1]; for (var i = 1; i < K.length; i++) { if (t <= K[i][0]) { var a = K[i - 1], b = K[i]; return lerp(a[1], b[1], e((t - a[0]) / (b[0] - a[0]))); } } return K[K.length - 1][1]; }
// resorte amortiguado a partir de un instante: devuelve 0 antes, oscilación que se apaga después
function resorte(t, t0, amp, frec, amort) { if (t < t0) return 0; var x = t - t0; return amp * Math.exp(-x * amort) * Math.sin(x * frec); }
function env(name, t0, t) { var E = ENV[name]; if (!E) return 0; var i = (t - t0) * 30; if (i < 0 || i >= E.length - 1) return 0; var j = Math.floor(i), k = i - j; return lerp(E[j], E[j + 1], k); }
function noise(x) { return Math.sin(x * 1.7) * .5 + Math.sin(x * 3.1 + 1.3) * .3 + Math.sin(x * 5.3 + 2.1) * .2; }
function hash(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
function f2(v) { return Math.round(v * 10) / 10; }
function P(d, f, x, extra) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (x == null ? SW : x) + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || '') + '/>'; }
function Pf(d, f, o) { return '<path d="' + d + '" fill="' + f + '"' + (o != null ? ' opacity="' + o + '"' : '') + '/>'; }
function Ln(d, c, w, o) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (o != null ? ' opacity="' + o + '"' : '') + '/>'; }
function E(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + f2(cx) + '" cy="' + f2(cy) + '" rx="' + f2(rx) + '" ry="' + f2(ry) + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (x == null ? SW : x) + '"/>'; }
function Ef(cx, cy, rx, ry, f, o, extra) { return '<ellipse cx="' + f2(cx) + '" cy="' + f2(cy) + '" rx="' + f2(rx) + '" ry="' + f2(ry) + '" fill="' + f + '"' + (o != null ? ' opacity="' + o + '"' : '') + (extra || '') + '/>'; }
function G(tr, s, extra) { return '<g transform="' + tr + '"' + (extra || '') + '>' + s + '</g>'; }
function R(x, y, w, h, rx, f, sw) { return '<rect x="' + f2(x) + '" y="' + f2(y) + '" width="' + f2(w) + '" height="' + f2(h) + '" rx="' + rx + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw == null ? SW : sw) + '"/>'; }
function Rf(x, y, w, h, rx, f, o) { return '<rect x="' + f2(x) + '" y="' + f2(y) + '" width="' + f2(w) + '" height="' + f2(h) + '" rx="' + rx + '" fill="' + f + '"' + (o != null ? ' opacity="' + o + '"' : '') + '/>'; }
function TX(txt, x, y, size, col, extra) { return '<text x="' + x + '" y="' + y + '" font-family="&#39;Baloo 2&#39;" font-weight="800" font-size="' + size + '" fill="' + col + '"' + (extra || '') + '>' + txt + '</text>'; }
// cápsula (brazo/pierna) con sombreado de un lado
function capP(len, w) { var r = w / 2; return 'M ' + (-r) + ' 0 L ' + (-r) + ' ' + len + ' A ' + r + ' ' + r + ' 0 0 0 ' + r + ' ' + len + ' L ' + r + ' 0 A ' + r + ' ' + r + ' 0 0 0 ' + (-r) + ' 0 Z'; }
function cap(len, w, f, fs, lado) {
  var r = w / 2, q = Pf(capP(len, w), f);
  if (fs) { var a = lado < 0 ? -r : r * .18, b = lado < 0 ? -r * .18 : r; q += '<path d="M ' + a + ' 0 L ' + a + ' ' + len + ' L ' + b + ' ' + len + ' L ' + b + ' 0 Z" fill="' + fs + '" clip-path="none" opacity=".9"/>'; }
  return '<g>' + q + '</g>' + P(capP(len, w), 'none');
}

function ik(dx, dy, l1, l2, bend) {
  var d = Math.sqrt(dx * dx + dy * dy); d = cl(d, Math.abs(l1 - l2) + 1, l1 + l2 - .5);
  var phi = Math.atan2(-dx, dy);
  var al = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  var el = Math.acos(cl((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  return { a: (phi + bend * al) * D, b: -bend * (Math.PI - el) * D };
}
var CLIPN = 0;
function brazo(sx, sy, hand, l1, l2, w, col, colS, skin, bend, extra, fija, lado, dedo, colTorso) {
  // brazo tipo "manguera" de dibujo animado: una sola curva suave hombro → codo → mano, con manga y puño
  var r;
  if (fija) { var au = fija[0] / D, lu = fija[1]; var exx = sx - Math.sin(au) * lu, eyy = sy + Math.cos(au) * lu; var fdx = hand[0] - exx, fdy = hand[1] - eyy; l1 = lu; l2 = Math.max(30, Math.sqrt(fdx * fdx + fdy * fdy) - 14); r = { a: fija[0], b: Math.atan2(-fdx, fdy) * D - fija[0] }; }
  else r = ik(hand[0] - sx, hand[1] - sy, l1, l2, bend);
  var a1 = r.a / D, a2 = (r.a + r.b) / D;
  var ex = sx - Math.sin(a1) * l1, ey = sy + Math.cos(a1) * l1;
  var hx = ex - Math.sin(a2) * l2, hy = ey + Math.cos(a2) * l2;
  // punto de control para que la curva pase cerca del codo (curva cuadrática)
  var cx = 2 * ex - (sx + hx) / 2, cy = 2 * ey - (sy + hy) / 2;
  var d = 'M ' + f2(sx) + ' ' + f2(sy) + ' Q ' + f2(cx) + ' ' + f2(cy) + ' ' + f2(hx) + ' ' + f2(hy);
  // donde termina la manga (85 % del recorrido)
  var u = .84, mx = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * hx, my = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * hy;
  var dmanga = 'M ' + f2(sx) + ' ' + f2(sy) + ' Q ' + f2(lerp(sx, cx, u)) + ' ' + f2(lerp(sy, cy, u)) + ' ' + f2(mx) + ' ' + f2(my);
  var ang = Math.atan2(hy - my, hx - mx) * D - 90; // dirección del antebrazo al final
  var q = '';
  q += Ln(d, INK, w + 11); // contorno
  q += Ln(dmanga, col, w); // manga
  q += Ln('M ' + f2(mx) + ' ' + f2(my) + ' L ' + f2(hx) + ' ' + f2(hy), skin, w * .62); // muñeca
  // sombra de la manga (un costado)
  var ox = Math.cos(a1) * lado * w * .22, oy = Math.sin(a1) * lado * w * .22;
  q += '<g transform="translate(' + f2(ox) + ' ' + f2(oy) + ')">' + Ln(dmanga, colS, w * .32, .85) + '</g>';
  q += Ln(dmanga, '#fff', w * .14, .12);
  // puño de la manga
  q += G('translate(' + f2(mx) + ' ' + f2(my) + ') rotate(' + f2(ang) + ')', R(-w * .56, -6, w * 1.12, 14, 6, colS, 4.5));
  // mano tipo mitón con pulgar
  var mano = Pf('M -' + f2(w * .5) + ' 0 Q -' + f2(w * .56) + ' ' + f2(w * .95) + ' 0 ' + f2(w * 1.05) + ' Q ' + f2(w * .56) + ' ' + f2(w * .95) + ' ' + f2(w * .5) + ' 0 Z', skin) +
    E(lado * w * .5, w * .32, w * .2, w * .3, skin, 4.5) +
    P('M -' + f2(w * .5) + ' 0 Q -' + f2(w * .56) + ' ' + f2(w * .95) + ' 0 ' + f2(w * 1.05) + ' Q ' + f2(w * .56) + ' ' + f2(w * .95) + ' ' + f2(w * .5) + ' 0', 'none', 5) +
    Ln('M -' + f2(w * .2) + ' ' + f2(w * .75) + ' L -' + f2(w * .2) + ' ' + f2(w * .92) + ' M ' + f2(w * .08) + ' ' + f2(w * .78) + ' L ' + f2(w * .08) + ' ' + f2(w * .96), INK, 3, .6) +
    (dedo ? G('translate(0 ' + f2(w * .9) + ')', Pf(capP(30 * dedo, 14), skin) + P(capP(30 * dedo, 14), 'none', 4.5)) : '');
  q += G('translate(' + f2(hx) + ' ' + f2(hy) + ') rotate(' + f2(ang) + ')', mano + (extra || ''));
  // el hombro se funde con el torso (sin costura)
  q += Ef(sx, sy, w * .58, w * .58, colTorso || col);
  return q;
}

// ---------- cabeza ----------
function cabeza(o, s) {
  var hc = -660, f = '';
  var fx = s.fx || 0, px = s.px || 0, py = s.py || 0, hs = s.peloRes || 0;
  // pelo de atrás
  if (o.pelo == 'tomi') f += P('M -96 -690 C -110 -790 -40 -814 0 -802 C 50 -814 116 -790 98 -690 C 104 -650 96 -620 90 -610 L -90 -610 C -98 -630 -104 -655 -96 -690 Z', o.pc);
  if (o.pelo == 'bob') f += P('M -106 -680 C -112 -792 -30 -810 10 -802 C 82 -802 122 -760 110 -670 C 116 -616 114 -580 100 -562 C 70 -550 -70 -550 -102 -564 C -116 -596 -112 -640 -106 -680 Z', o.pc);
  if (o.pelo == 'chica') f += P('M 72 -726 C 150 -724 158 -636 132 -560 C 122 -528 98 -534 104 -574 C 114 -628 102 -684 72 -704 Z', o.pc) + P('M -98 -690 C -104 -792 -30 -808 4 -802 C 70 -806 108 -772 98 -690 C 100 -660 96 -640 92 -630 L -92 -630 C -98 -650 -100 -670 -98 -690 Z', o.pc);
  if (o.pelo == 'nene') f += P('M -100 -680 C -104 -792 -30 -808 4 -802 C 70 -806 110 -772 100 -680 C 100 -660 96 -650 92 -640 L -92 -640 C -98 -655 -102 -668 -100 -680 Z', o.pc);
  if (o.pelo == 'rodete') f += P('M -96 -690 C -104 -790 -30 -806 4 -800 C 70 -804 106 -772 96 -690 C 100 -660 96 -640 92 -630 L -92 -630 C -98 -650 -100 -670 -96 -690 Z', o.pc) + P('M -40 -800 C -50 -860 50 -860 40 -800 C 30 -790 -30 -790 -40 -800 Z', o.pc) + Ln('M -24 -836 Q 0 -848 24 -836 M -30 -818 Q 0 -828 30 -818', '#fff', 4, .35);
  if (o.pelo == 'corto') f += P('M -92 -690 C -100 -786 -30 -804 4 -800 C 70 -804 104 -772 94 -690 C 96 -668 92 -654 88 -646 L -88 -646 C -94 -660 -96 -676 -92 -690 Z', o.pc);
  // cuello: entra al torso; arriba queda bajo la cara
  f += Pf('M -27 -600 L 27 -600 L 31 -522 L -31 -522 Z', o.piel) + Pf('M -27 -600 L 27 -600 L 29 -556 Q 0 -540 -29 -556 Z', o.pielS, .85) + Ln('M -27 -585 L -30 -528 M 27 -585 L 30 -528', INK, 4.5);
  // orejas
  f += E(-86 + fx * .2, hc + 6, 15, 22, o.piel, 5) + Ef(-86 + fx * .2, hc + 8, 6, 10, o.pielS, .9) + E(86 + fx * .2, hc + 6, 15, 22, o.piel, 5) + Ef(86 + fx * .2, hc + 8, 6, 10, o.pielS, .9);
  if (o.aros) f += E(-88 + fx * .2, hc + 36, 7, 7, '#f2b93b', 4) + E(88 + fx * .2, hc + 36, 7, 7, '#f2b93b', 4);
  // cara: relleno + sombra con recorte + contorno
  var cara = 'M -84 -690 C -88 -760 -40 -772 0 -772 C 40 -772 88 -760 84 -690 C 86 -620 66 -566 0 -560 C -66 -566 -86 -620 -84 -690 Z';
  var cid = 'cc' + (CLIPN++);
  f += '<clipPath id="' + cid + '"><path d="' + cara + '"/></clipPath>' + Pf(cara, o.piel);
  f += '<g clip-path="url(#' + cid + ')">' + Ef(70 + fx * .4, -660, 60, 120, o.pielS, .55) + Ef(fx * .6, -566, 70, 22, o.pielS, .45) + Ef(-40 + fx * .3, -740, 40, 18, '#fff', .18) + '</g>';
  if (o.pelo == 'pelado') {
    f += Ln('M -44 -754 Q -12 -774 20 -764', '#fff', 9, .65);
    f += P('M -88 -702 C -114 -702 -118 -650 -92 -628 C -86 -660 -84 -684 -88 -702 Z', o.pc) + P('M 88 -702 C 114 -702 118 -650 92 -628 C 86 -660 84 -684 88 -702 Z', o.pc);
  }
  f += P(cara, 'none');
  if (o.barbaLlena) f += P('M -82 -640 C -80 -580 -56 -538 0 -532 C 56 -538 80 -580 82 -640 C 72 -612 56 -592 36 -590 C 18 -584 -18 -584 -36 -590 C -56 -592 -72 -612 -82 -640 Z', o.pc);
  if (o.barba) { var pts = [[-58, -608], [-44, -592], [-28, -582], [-12, -578], [6, -578], [22, -582], [38, -590], [54, -604], [-50, -620], [50, -620], [-36, -600], [36, -600], [-18, -592], [18, -592], [0, -590], [-64, -624], [64, -624], [-8, -600], [10, -603]]; for (var i = 0; i < pts.length; i++) f += '<circle cx="' + f2(pts[i][0] + fx * .5) + '" cy="' + pts[i][1] + '" r="2.4" fill="' + o.pielS + '"/>'; }
  // rasgos
  var g = '';
  var bl0 = s.blink || 0, hp = s.happy || 0, ab = s.abiertos || 0;
  for (var k = -1; k <= 1; k += 2) {
    var ex = k * 33, ey = hc - 8, bl = k == 1 ? Math.max(bl0, s.guino || 0) : bl0;
    if (hp > .5) g += Ln('M ' + (ex - 18) + ' ' + (ey + 4) + ' Q ' + ex + ' ' + (ey - 16) + ' ' + (ex + 18) + ' ' + (ey + 4), INK, 6);
    else if (bl > .75) g += Ln('M ' + (ex - 19) + ' ' + ey + ' Q ' + ex + ' ' + (ey + 10) + ' ' + (ex + 19) + ' ' + ey, INK, 6);
    else {
      var sy = Math.max(.25, 1 - bl) * (1 + ab * .18);
      var ppx = cl(px, -9, 9), ppy = cl(py, -10, 10);
      g += G('translate(' + ex + ' ' + ey + ') scale(1 ' + f2(sy) + ')', E(0, 0, 19 * (1 + ab * .08), 22 * (1 + ab * .1), '#fff', 4.5) + Ef(0, -10, 17, 10, '#000', .06) + Ef(ppx, ppy, 10.5 * (1 - ab * .15), 13 * (1 - ab * .15), INK) + Ef(ppx + 4, ppy - 5, 3.8, 3.8, '#fff') + Ef(ppx - 3, ppy + 5, 1.8, 1.8, '#fff', .8) + (s.parp > .02 ? (function () { var ry = 22 * (1 + ab * .1), Ly = -ry + 2 * ry * s.parp * .8; var eid = 'pe' + (CLIPN++); return '<clipPath id="' + eid + '"><ellipse cx="0" cy="0" rx="21" ry="' + f2(ry + 2) + '"/></clipPath><g clip-path="url(#' + eid + ')">' + Pf('M -24 ' + f2(-ry - 4) + ' L 24 ' + f2(-ry - 4) + ' L 24 ' + f2(Ly) + ' Q 0 ' + f2(Ly + 7) + ' -24 ' + f2(Ly) + ' Z', o.piel) + '</g>' + Ln('M -19 ' + f2(Ly + 1) + ' Q 0 ' + f2(Ly + 8) + ' 19 ' + f2(Ly + 1), INK, 5) + E(0, 0, 19 * (1 + ab * .08), ry, 'none', 4.5); })() : ''));
    }
    var by = ey - 40 - (s.ceja || 0) * 12 - ab * 8, bt = (s.cejaT || 0) * k;
    g += Ln('M ' + (ex - 20) + ' ' + (by + 4 + bt) + ' Q ' + ex + ' ' + (by - 6) + ' ' + (ex + 20) + ' ' + (by + 4 - bt), o.ceja || INK, o.cejaW || 8);
  }
  if (o.lentes) g += E(-33, hc - 8, 30, 30, 'none', 4) + E(33, hc - 8, 30, 30, 'none', 4) + Ln('M -4 ' + (hc - 10) + ' L 4 ' + (hc - 10), INK, 4) + Ln('M -50 ' + (hc - 26) + ' L -40 ' + (hc - 32) + ' M 16 ' + (hc - 26) + ' L 26 ' + (hc - 32), '#fff', 4, .8);
  g += Ef(-50, hc + 34, 17, 9, '#f07a7a', .3) + Ef(50, hc + 34, 17, 9, '#f07a7a', .3);
  var sn = 1 + (s.sniff || 0) * .28, nz = o.nariz || 1;
  g += G('translate(0 ' + (hc + 22) + ') scale(' + f2(nz * sn) + ' ' + f2(nz * (1 + (s.sniff || 0) * .1)) + ')', '<path d="M -6 -26 Q 0 -30 6 -26 Q 14 -6 14 4 Q 14 13 0 13 Q -14 13 -14 4 Q -14 -6 -6 -26 Z" fill="' + o.pielS + '" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' + Ef(-5, 7, 3 * sn, 2.2, INK, .55) + Ef(5, 7, 3 * sn, 2.2, INK, .55) + Ef(-4, -8, 3, 6, '#fff', .35));
  var m = s.boca || 0, my = hc + 66;
  if (m > .1) {
    var h = 6 + 26 * m, w = 16 + 8 * m;
    g += '<path d="M ' + (-w) + ' ' + my + ' Q 0 ' + (my - 6) + ' ' + w + ' ' + my + ' Q ' + (w * .8) + ' ' + (my + h) + ' 0 ' + (my + h) + ' Q ' + (-w * .8) + ' ' + (my + h) + ' ' + (-w) + ' ' + my + ' Z" fill="#6b1f2e" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' + Ef(0, my + h - 6, w * .5, 5, '#e8727e') + Rf(-w * .6, my - 2, w * 1.2, 5, 2, '#fff', .9);
  } else if (s.bocaT == 'tensa') g += Ln('M -18 ' + my + ' q 6 -5 12 0 t 12 0 t 12 0', INK, 5);
  else if (s.bocaT == 'sonrisa') g += Ln('M -24 ' + (my - 4) + ' Q 0 ' + (my + 17) + ' 26 ' + (my - 8), INK, 5.5) + Ln('M 22 ' + (my - 12) + ' Q 30 ' + (my - 6) + ' 28 ' + (my), INK, 4);
  else g += Ln('M -16 ' + my + ' Q 0 ' + (my + 7) + ' 16 ' + my, INK, 5.5);
  if (o.bigote) g += G('translate(0 ' + (hc + 44 - m * 4) + ')', P('M -4 -4 C -20 -14 -48 -8 -52 10 C -36 4 -18 6 -2 4 Z M 4 -4 C 20 -14 48 -8 52 10 C 36 4 18 6 2 4 Z', o.pc, 4.5));
  f += G('translate(' + f2(fx) + ' 0)', g);
  // pelo de adelante (con resorte)
  var fq = fx * .35 + hs;
  var brillo = function (d) { return Ln(d, '#fff', 7, .22); };
  if (o.pelo == 'tomi') f += G('translate(' + f2(fq) + ' ' + f2(Math.abs(hs) * -.3) + ')', P('M -88 -700 C -90 -772 -40 -794 0 -788 C 50 -794 96 -772 90 -700 C 76 -716 64 -730 56 -748 C 46 -722 24 -712 4 -716 C 14 -728 16 -742 12 -752 C 0 -730 -30 -718 -54 -722 C -46 -732 -42 -744 -42 -752 C -56 -728 -72 -712 -88 -700 Z', o.pc) + brillo('M -50 -768 Q -10 -786 30 -774') + Ln('M -20 -790 Q -6 -820 10 -808 M 24 -792 Q 44 -822 54 -800 M -50 -778 Q -62 -802 -40 -800', INK, 5));
  if (o.pelo == 'bob') f += G('translate(' + f2(fq) + ' 0)', P('M -94 -690 C -98 -772 -30 -792 20 -788 C 72 -786 102 -762 98 -700 C 72 -720 42 -746 22 -762 C 0 -732 -50 -708 -94 -690 Z', o.pc) + brillo('M -60 -760 Q -20 -784 30 -778'));
  if (o.pelo == 'chica') f += G('translate(' + f2(fq) + ' 0)', P('M -90 -690 C -92 -772 -30 -792 10 -790 C 62 -788 98 -762 92 -700 C 60 -712 30 -734 10 -758 C 0 -728 -50 -706 -90 -690 Z', o.pc) + brillo('M -56 -766 Q -16 -788 30 -780'));
  if (o.pelo == 'nene') f += G('translate(' + f2(fq) + ' 0)', P('M -92 -684 C -94 -772 -30 -792 6 -790 C 60 -792 100 -766 94 -684 C 70 -690 50 -700 40 -716 C 30 -700 6 -694 -14 -700 C -6 -710 -4 -722 -6 -730 C -26 -706 -60 -692 -92 -684 Z', o.pc) + brillo('M -56 -764 Q -16 -786 30 -778') + Ln('M 4 -790 Q 0 -828 ' + f2(26 + hs) + ' -822', INK, 6));
  if (o.pelo == 'rodete') f += G('translate(' + f2(fq) + ' 0)', P('M -90 -694 C -94 -772 -30 -792 10 -790 C 62 -790 96 -764 92 -696 C 66 -720 30 -744 6 -756 C -20 -736 -56 -712 -90 -694 Z', o.pc) + brillo('M -56 -766 Q -16 -788 30 -780'));
  if (o.pelo == 'corto') f += G('translate(' + f2(fq) + ' 0)', P('M -86 -722 C -90 -780 -30 -798 6 -794 C 60 -796 94 -776 88 -722 C 68 -742 40 -754 10 -758 C -20 -754 -58 -740 -86 -722 Z', o.pc) + brillo('M -50 -770 Q -10 -790 30 -780'));
  if (o.gorra) f += P('M -96 -716 C -96 -820 96 -820 96 -716 Z', o.gorra) + P('M -100 -716 L 140 -716 Q 150 -700 130 -694 L -100 -700 Z', o.gorra) + Ln('M -60 -770 Q 0 -800 60 -770', '#fff', 5, .3);
  if (o.auris) { var ac = '#79d3c3'; f += Ln('M -96 -670 C -104 -822 104 -822 96 -670', INK, 20) + Ln('M -96 -670 C -104 -822 104 -822 96 -670', ac, 9) + R(-120, -708, 42, 74, 18, ac) + Rf(-112, -698, 10, 50, 5, '#fff', .35) + R(78, -708, 42, 74, 18, ac); }
  var ns = o.cabezaEsc || 1;
  return G('translate(' + f2(s.hx || 0) + ' ' + f2(s.hy || 0) + ') rotate(' + f2(s.hr || 0) + ' 0 -580) translate(0 -580) scale(' + ns + ') translate(0 580)', f);
}

// ---------- cuellos de la ropa (van por delante del cuello) ----------
function cuelloRopa(o, s) {
  var q = '';
  if (o.ropa == 'buzo') { q += P('M -46 -548 Q 0 -516 46 -548 L 44 -530 Q 0 -500 -44 -530 Z', o.top); for (var i = -36; i <= 36; i += 9) q += Ln('M ' + i + ' ' + f2(-540 + Math.abs(i) * -.25 + 14) + ' L ' + i + ' ' + f2(-528 + Math.abs(i) * -.2 + 12), o.topS, 3); }
  if (o.bufanda) q += P('M -64 -556 Q 0 -506 64 -556 L 68 -526 Q 0 -478 -68 -526 Z', o.bufanda) + Pf('M 30 -546 Q 60 -556 64 -540 L 66 -528 Q 40 -520 30 -530 Z', '#000', .15) + P('M 22 -516 L 36 -430 L 4 -434 Z', o.bufanda) + Ln('M 14 -500 L 22 -446', '#fff', 3, .3) + Ln('M -44 -534 Q 0 -508 44 -534', '#fff', 4, .25);
  if (o.ropa == 'saco') q += P('M -34 -546 L -2 -520 L -24 -500 L -44 -530 Z', '#fbf8f0', 4.5) + P('M 34 -546 L 2 -520 L 24 -500 L 44 -530 Z', '#fbf8f0', 4.5) + P('M -10 -526 L 10 -526 L 8 -508 L -8 -508 Z', '#9d2236', 4);
  if (o.ropa == 'campera') q += P('M -46 -552 L -6 -514 L -30 -500 L -56 -530 Z', o.topS, 4.5) + P('M 46 -552 L 6 -514 L 30 -500 L 56 -530 Z', o.topS, 4.5);
  if (o.ropa == 'uniforme') q += P('M -38 -514 L 0 -486 L -14 -464 L -46 -496 Z', '#fff', 4.5) + P('M 38 -514 L 0 -486 L 14 -464 L 46 -496 Z', '#fff', 4.5);
  if (o.perlas) { for (var pi = -5; pi <= 5; pi++) { var pa = pi / 5 * 1.1; q += E(Math.sin(pa) * 46, -534 + Math.cos(pa) * 18, 7, 7, '#fbf6ea', 3); } }
  if (o.ropa == 'tapado') q += P('M -40 -552 L -4 -500 L -26 -490 L -54 -530 Z', o.topS, 4.5) + P('M 40 -552 L 4 -500 L 26 -490 L 54 -530 Z', o.topS, 4.5);
  var hx = s.hx || 0, hy = Math.max(0, s.hy || 0) * .3;
  return G('translate(' + f2(hx * .3) + ' ' + f2(hy) + ')', q);
}

// ---------- persona ----------
function persona(o, s) {
  var x = '', nene = o.nene;
  var ly = nene ? -200 : -300;
  var leg = function (k) {
    var lx = k * 36, ph = s.paso || 0, sw = Math.sin(ph + (k > 0 ? Math.PI : 0)), lift = Math.max(0, sw) * 30, fw = sw * 10;
    var q = '';
    if (o.pollera && !nene) q += R(lx - 22, -170, 44, 150 - lift, 18, o.medias || o.piel, 5);
    else { var lh = -ly - 26 - lift; q += Rf(lx - 28 + fw, ly + 10, 56, lh, 22, o.pant) + Rf(lx + 6 + fw, ly + 10, 22, lh, 12, o.pantS || '#000', o.pantS ? 1 : .15) + R(lx - 28 + fw, ly + 10, 56, lh, 22, 'none'); }
    if (nene) q += R(lx - 20 + fw, -62, 40, 46 - lift, 12, '#f6f4ee', 4.5);
    q += G('translate(' + f2(lx + fw * 1.4) + ' ' + f2(-12 - lift) + ')', P('M -40 6 Q -44 -26 -10 -28 L 18 -28 Q 50 -24 52 4 Q 52 14 40 14 L -30 14 Q -42 14 -40 6 Z', o.zap) + (o.zapS ? Ln('M -36 6 L 46 6', o.zapS, 5) : '') + Ln('M -20 -18 Q 0 -24 20 -18', '#fff', 5, .4));
    return q;
  };
  x += leg(-1) + leg(1);
  if (o.pollera && !nene) x += P('M -86 -330 L 86 -330 L 106 -158 Q 0 -146 -106 -158 Z', o.pollera) + Pf('M 40 -330 L 86 -330 L 106 -158 Q 80 -154 56 -152 Z', '#000', .14);
  if (nene) x += R(-80, -262, 160, 92, 22, o.pant);
  var ty = nene ? -230 : -280;
  var torso = nene ? 'M -86 -470 Q -88 -500 -54 -502 L 54 -502 Q 88 -500 86 -470 L 84 -236 Q 82 -226 66 -226 L -66 -226 Q -82 -226 -84 -236 Z'
    : 'M -100 -500 Q -102 -538 -60 -540 L 60 -540 Q 102 -538 100 -500 L 96 ' + (ty - 10) + ' Q 94 ' + ty + ' 74 ' + ty + ' L -74 ' + ty + ' Q -94 ' + ty + ' -96 ' + (ty - 10) + ' Z';
  if (o.mochila) x += R(-106, -488, 212, 244, 42, o.mochila) + Rf(40, -480, 50, 220, 22, '#000', .15);
  // respiración: el torso apenas se hincha
  var br = 1 + Math.sin((s.t || 0) * 2.4 + (o.fase || 0)) * .012;
  var tid = 'tc' + (CLIPN++);
  var T = '<clipPath id="' + tid + '"><path d="' + torso + '"/></clipPath>' + Pf(torso, o.top) + '<g clip-path="url(#' + tid + ')">' + Ef(110, -400, 70, 220, o.topS) + Ef(0, -548, 120, 26, '#000', .12) + Ef(-60, -500, 30, 70, '#fff', .12) + '</g>';
  if (o.ropa == 'buzo') { T += '<g clip-path="url(#' + tid + ')">'; for (var i = -84; i <= 84; i += 14) T += Ln('M ' + i + ' ' + (ty - 22) + ' L ' + i + ' ' + (ty - 2), o.topS, 4); T += Ln('M -96 ' + (ty - 24) + ' L 96 ' + (ty - 24), INK, 4) + '</g>'; }
  if (o.ropa == 'tapado') T += P('M -34 -540 L 0 -470 L 34 -540', 'none', 5) + Ln('M 0 -470 L 0 ' + ty, INK, 4) + R(-96, -382, 192, 26, 6, o.topS, 4.5) + R(-12, -386, 24, 34, 4, '#c9a54b', 4) + E(-22, -430, 6, 6, INK, 0) + E(-22, -330, 6, 6, INK, 0) + E(22, -430, 6, 6, INK, 0) + E(22, -330, 6, 6, INK, 0);
  if (o.ropa == 'saco') T += P('M -40 -540 L -6 -400 L 6 -400 L 40 -540 Z', '#fbf8f0', 5) + P('M -10 -522 L 10 -522 L 14 -420 L 0 -404 L -14 -420 Z', '#9d2236', 4.5) + Ln('M -4 -500 L 4 -500 M -6 -470 L 6 -470 M -8 -440 L 8 -440', '#c2455a', 3) + P('M -42 -540 L -6 -400 L -30 -330', 'none', 5) + P('M 42 -540 L 6 -400 L 30 -330', 'none', 5) + E(-8, -360, 6, 6, INK, 0) + R(50, -470, 40, 8, 3, '#fbf8f0', 3);
  if (o.ropa == 'campera') T += P('M -40 -540 Q 0 -500 40 -540 L 30 -500 L -30 -500 Z', '#f4f1e8', 4) + Ln('M -26 -500 L 26 -500 M -28 -480 L 28 -480 M -30 -460 L 30 -460', '#2d3a6e', 7) + Ln('M 0 -500 L 0 ' + ty, INK, 4) + Ln('M -70 -420 L -40 -420 M 40 -420 L 70 -420', INK, 4);
  if (o.ropa == 'uniforme') T += P('M -40 -502 L 0 -470 L 40 -502 L 20 -460 L 0 -476 L -20 -460 Z', '#fff', 4.5) + Ln('M -70 -500 L -60 -250 M 70 -500 L 60 -250', INK, 20) + Ln('M -70 -500 L -60 -250 M 70 -500 L 60 -250', o.mochila, 11) + R(-24, -420, 48, 36, 6, '#e8c46a', 4);
  T += P(torso, 'none');
  x += G('translate(0 ' + ty + ') scale(1 ' + f2(br * 1000) / 1000 + ') translate(0 ' + (-ty) + ')', T);
  // brazos
  var sy = nene ? -468 : -500, sx = nene ? 72 : 86;
  var l1 = nene ? 96 : 122, l2 = nene ? 88 : 112, w = nene ? 38 : 46;
  var hL = s.manoL || [-sx - 20, sy + l1 + l2 - 14], hR = s.manoR || [sx + 20, sy + l1 + l2 - 14];
  if (o.cartera) x += G('translate(' + f2(hL[0] - 4) + ' ' + f2(hL[1] + 6) + ')', P('M -10 -30 Q 0 -70 10 -30', 'none', 6) + R(-46, -30, 92, 96, 16, o.cartera) + Rf(8, -26, 34, 88, 12, '#000', .15) + P('M -28 -30 L -40 -90 M -14 -30 L -14 -100 M 4 -30 L 16 -96', 'none', 7) + Ln('M -40 -90 L -46 -112 M -14 -100 L -16 -126 M 16 -96 L 22 -120', '#3aa35a', 12) + Ln('M -24 0 L 24 0', '#f2b93b', 5, .8));
  if (s.diario) x += s.diario;
  if (o.flores) { for (var fi = 0; fi < 14; fi++) { var fxp = -80 + hash(fi + 3) * 160, fyp = -520 + hash(fi + 7) * 230; x += G('translate(' + f2(fxp) + ' ' + f2(fyp) + ')', Ef(-6, 0, 6, 6, o.flores) + Ef(6, 0, 6, 6, o.flores) + Ef(0, -6, 6, 6, o.flores) + Ef(0, 6, 6, 6, o.flores) + Ef(0, 0, 4, 4, '#f6e27a')); } }
  if (o.delantal || s.delantal) x += P('M -70 -470 L 70 -470 L 84 -150 Q 0 -138 -84 -150 Z', o.delantalC || '#5a3a26') + R(-40, -400, 80, 50, 8, '#4a2e1c', 4) + Ln('M -70 -470 L -40 -540 M 70 -470 L 40 -540', INK, 6) + Ln('M -78 -330 L 78 -330', '#3a2416', 5);
  x += brazo(-sx, sy, hL, l1, l2, w, o.top, o.topS, o.piel, s.bendL || 1, s.extraL || '', s.fijaL, -1, s.dedoL, o.top);
  x += brazo(sx, sy, hR, l1, l2, w, o.top, o.topS, o.piel, s.bendR || -1, s.extraR || '', s.fijaR, 1, s.dedoR, o.top);
  if (s.celu) x += s.celu;
  x += cabeza(o, s);
  x += cuelloRopa(o, s);
  var lean = s.lean || 0, bob = s.bob || 0, sc = s.sc || 1;
  var sombra = Ef(0, 4, 128, 24, '#120a10', .32, ' filter="url(#bl6)"');
  return G('translate(' + f2(s.x) + ' ' + f2(s.y) + ') scale(' + sc + ')', sombra + G('translate(0 ' + f2(bob) + ') rotate(' + f2(lean) + ')', x));
}

// ---------- frasco de Khamrah ----------
function khamrah() {
  var q = '';
  q += R(-60, -86, 120, 86, 10, '#d8752a', 5.5);
  q += Pf('M -56 -82 L 56 -82 L 56 -4 L -56 -4 Z', 'url(#ambar)');
  q += '<g opacity=".5" stroke="#f6ad62" stroke-width="5" fill="none" stroke-linecap="round"><path d="M -50 -12 L -12 -70 M -34 -6 L 6 -74 M 26 -8 L 50 -44 M 34 -70 L 50 -60"/></g>';
  q += Ln('M -58 -40 L -58 -80 Q -58 -84 -54 -84 L -40 -84', '#fff', 6, .55);
  q += R(-24, -66, 48, 46, 4, '#f6cf72', 4) + Ln('M -18 -60 L 18 -60', '#fff', 2, .6);
  q += '<text x="0" y="-45" font-family="serif" font-size="15" text-anchor="middle" fill="#7a4a12">خمرة</text><text x="0" y="-30" font-family="Arial" font-weight="700" font-size="7.5" letter-spacing=".5" text-anchor="middle" fill="#7a4a12">KHAMRAH</text>';
  q += R(-58, -150, 116, 66, 10, '#e9eef0', 5.5);
  q += '<g opacity=".7" stroke="#b7c6cc" stroke-width="5" fill="none" stroke-linecap="round"><path d="M -46 -96 L -16 -140 M -26 -94 L 8 -142 M 6 -92 L 40 -140 M 30 -94 L 48 -122"/></g>';
  q += Ln('M -50 -110 L -50 -138', '#fff', 7, .95) + Ef(36, -136, 8, 4, '#fff', .8);
  return q;
}

// ---------- HUMO (como el frasquito viajero del catálogo) ----------
// recorrido = puntos [x,y]; k = cuánto avanzó (0..1); t = tiempo; id único
function curva(pts) {
  var d = 'M ' + f2(pts[0][0]) + ' ' + f2(pts[0][1]);
  for (var i = 1; i < pts.length; i++) { var p0 = pts[i - 1], p1 = pts[i]; var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; d += ' Q ' + f2(p0[0]) + ' ' + f2(p0[1]) + ' ' + f2(mx) + ' ' + f2(my); }
  var l = pts[pts.length - 1]; return d + ' L ' + f2(l[0]) + ' ' + f2(l[1]);
}
function largo(pts) { var L = 0; for (var i = 1; i < pts.length; i++) { var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1]; L += Math.sqrt(dx * dx + dy * dy); } return L; }
function punto(pts, k) { var L = largo(pts) * cl(k, 0, 1), a = 0; for (var i = 1; i < pts.length; i++) { var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], s = Math.sqrt(dx * dx + dy * dy); if (a + s >= L) { var u = (L - a) / s; return [pts[i - 1][0] + dx * u, pts[i - 1][1] + dy * u]; } a += s; } return pts[pts.length - 1]; }
function serpiente(x0, y0, x1, y1, t, fase, amp, n) {
  // camino ondulado de A a B que sube un poco y se mece
  n = n || 9; var pts = [];
  var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;
  for (var i = 0; i <= n; i++) {
    var u = i / n, arco = Math.sin(u * Math.PI) * -L * .22;
    var w = Math.sin(u * Math.PI * 2.2 + fase + t * 1.6) * amp * Math.sin(u * Math.PI);
    pts.push([x0 + dx * u + nx * w, y0 + dy * u + ny * w + arco]);
  }
  return pts;
}
function arcoHumo(x0, y0, x1, y1, t, fase, alto) {
  // sube desde el hombro por encima de las cabezas y baja hasta la nariz, meciéndose
  var top = Math.min(y0, y1) - (alto || 170), pts = [], n = 14;
  var c1 = [x0 + (x1 - x0) * .15, top - 20], c2 = [x0 + (x1 - x0) * .75, top + 10];
  for (var i = 0; i <= n; i++) {
    var u = i / n, a = 1 - u;
    var x = a * a * a * x0 + 3 * a * a * u * c1[0] + 3 * a * u * u * c2[0] + u * u * u * x1;
    var y = a * a * a * y0 + 3 * a * a * u * c1[1] + 3 * a * u * u * c2[1] + u * u * u * y1;
    var w = Math.sin(u * Math.PI) * (Math.sin(u * 6 + t * 1.3 + fase) * 26);
    pts.push([x + w, y + Math.cos(u * 5 + t + fase) * 10 * Math.sin(u * Math.PI)]);
  }
  return pts;
}
function humo(pts, k, t, id, ancho, op, u0, u1, rs) {
  u0 = u0 || 0; u1 = u1 == null ? 1 : u1; rs = rs || 1;
  // humareda: muchas bocanadas blandas que fluyen por el camino, se agrandan y se arremolinan
  if (k <= 0) return '';
  ancho = ancho || 1; op = op == null ? 1 : op;
  var N = 46, q = '<g filter="url(#humo2)" opacity="' + f2(op) + '">', q2 = '';
  var Lr = largo(pts);
  for (var i = 0; i < N; i++) {
    var base = i / N, u = ((base + t * .12) % 1) * cl(k, 0, 1);
    var ur = u / Math.max(k, .01); if (ur < u0 || ur > u1) continue;
    var p = punto(pts, u), p2 = punto(pts, Math.min(1, u + .02));
    var nx = -(p2[1] - p[1]), ny = p2[0] - p[0], nl = Math.sqrt(nx * nx + ny * ny) || 1; nx /= nl; ny /= nl;
    var spread = (10 + 34 * Math.sin(u * Math.PI)) * ancho, w = Math.sin(t * .9 + i * 2.3) * spread * (hash(i) - .2) + Math.sin(t * 2.1 + i) * 8;
    var x = p[0] + nx * w, y = p[1] + ny * w - u * 30 * ancho - Math.sin(t * .7 + i) * 6;
    var rad = (18 + 52 * Math.sin(Math.min(1, u * 1.05) * Math.PI)) * ancho * rs * (.7 + .6 * hash(i + 7));
    var fade = Math.sin(Math.min(1, u / Math.max(k, .05)) * Math.PI * .95 + .1) * (u < .04 ? u / .04 : 1);
    var col = hash(i + 3) > .6 ? '#fff1c8' : (hash(i + 5) > .5 ? '#f8cf6a' : '#f2b84a');
    q += '<circle cx="' + f2(x) + '" cy="' + f2(y) + '" r="' + f2(rad) + '" fill="' + col + '" opacity="' + f2(.34 * fade * (rs < 1 ? 1.4 : 1)) + '"/>';
    if (i % 3 == 0) q2 += '<circle cx="' + f2(x + nx * 6) + '" cy="' + f2(y - 4) + '" r="' + f2(rad * .38) + '" fill="#fff8e2" opacity="' + f2(.3 * fade) + '"/>';
  }
  // la cabeza de la humareda se enrosca al llegar
  if (k > .02 && u1 >= 1) { var pe = punto(pts, cl(k, 0, 1)); for (var j = 0; j < 7; j++) { var a = t * 1.6 + j * .9; q += '<circle cx="' + f2(pe[0] + Math.cos(a) * 28 * ancho) + '" cy="' + f2(pe[1] + Math.sin(a) * 18 * ancho - 10) + '" r="' + f2(22 * ancho) + '" fill="#f8d77e" opacity="' + f2(.14 * Math.min(1, k * 3)) + '"/>'; } }
  return q + q2 + '</g>';
}
// columna de humo que sube desde un punto (después del spray)
function humoSube(x, y, t, k, id, alto, ancho) {
  if (k <= 0) return '';
  var pts = [], n = 8; alto = alto || 300;
  for (var i = 0; i <= n; i++) { var u = i / n; pts.push([x + Math.sin(u * 3.2 + t * .9) * 70 * u + Math.sin(t * .5) * 30 * u, y - u * alto]); }
  return humo(pts, k, t, id, ancho || .8, .9);
}
// destellos
function chispas(cx, cy, t, n, r, seed, op) {
  var q = '';
  for (var i = 0; i < n; i++) {
    var a = (i * 2.399 + seed), k = ((t * .6 + i * .137) % 1), rr = r * (.3 + k);
    var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr - k * 50, s = Math.sin(k * Math.PI) * 9;
    q += '<path d="M ' + f2(x) + ' ' + f2(y - s) + ' L ' + f2(x + s * .25) + ' ' + f2(y - s * .25) + ' L ' + f2(x + s) + ' ' + f2(y) + ' L ' + f2(x + s * .25) + ' ' + f2(y + s * .25) + ' L ' + f2(x) + ' ' + f2(y + s) + ' L ' + f2(x - s * .25) + ' ' + f2(y + s * .25) + ' L ' + f2(x - s) + ' ' + f2(y) + ' L ' + f2(x - s * .25) + ' ' + f2(y - s * .25) + ' Z" fill="#fff3b0" opacity="' + f2((op || 1) * Math.sin(k * Math.PI)) + '"/>';
  }
  return q;
}
function ono(txt, x, y, k, rot, col, size) {
  if (k <= 0) return '';
  var s = eback(cl(k * 1.7, 0, 1)), o = k > .8 ? (1 - k) / .2 : 1;
  return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + rot + ') scale(' + f2(s * 100) / 100 + ')" opacity="' + f2(o) + '">' + TX(txt, 0, 0, size || 92, col, ' text-anchor="middle" stroke="' + INK + '" stroke-width="14" paint-order="stroke" stroke-linejoin="round"') + '</g>';
}
