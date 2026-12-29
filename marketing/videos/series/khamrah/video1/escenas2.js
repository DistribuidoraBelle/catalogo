// Efecto Khamrah · VIDEO 1 · escenas C a K (calle, parada, oficina, Khamrah, al otro día, café, Qahwa, estante, cierre)
var TT = {
  C: 13.4, n3: 13.6,
  D: 20.0, ab1: 20.3, to1: 23.15, ab2: 25.0,
  E: 27.3, je1: 29.0, je2: 31.6,
  F: 33.2, n4: 33.4,
  G: 38.0, n5: 38.3,
  H: 40.8, ba1: 41.4, to2: 46.0, ba2: 46.7,
  I: 48.6, n6: 48.8,
  J: 53.2, n7: 53.5,
  K: 57.6, n8: 58.0,
  FIN: 61.5
};
var ABUELA = { pelo: 'rodete', pc: '#d9d6d0', piel: '#f0c7a6', pielS: '#d9a684', top: '#f3d9e0', topS: '#d9b3bf', pant: '#6a4b5e', zap: '#5a3a2a', ropa: '', pollera: '#6a4b5e', medias: '#d9b49a', flores: '#d8506e', perlas: 1, lentes: 1, ceja: '#bdb8b0', cejaW: 6, fase: 1.9 };
var JEFE = { pelo: 'pelado', pc: '#3b2a20', piel: '#e3ad86', pielS: '#c98f66', top: '#4a5568', topS: '#36404f', pant: '#36404f', zap: '#22222a', ropa: 'saco', bigote: 1, nariz: 1.15, ceja: '#3b2a20', cejaW: 10, fase: .4 };
var COMP1 = { pelo: 'corto', pc: '#2b1d14', piel: '#c98b62', pielS: '#ad7048', top: '#5f8fb8', topS: '#4a7398', pant: '#2d3550', zap: '#3a2414', ropa: 'campera', lentes: 1, ceja: '#2b1d14', fase: 2.7 };
var COMP2 = { pelo: 'bob', pc: '#c7782e', piel: '#f2c9a8', pielS: '#d9a886', top: '#9b6bb3', topS: '#7d5296', pant: '#3a3346', zap: '#2b2b33', ropa: 'tapado', aros: 1, ceja: '#a35f22', cejaW: 6, fase: 1.1 };
var COMP3 = { pelo: 'chica', pc: '#4a2a1a', piel: '#e8b896', pielS: '#cf9a76', top: '#e07a5f', topS: '#c45f45', pant: '#3d5a80', zap: '#f4f1e8', ropa: 'campera', ceja: '#4a2a1a', cejaW: 6, fase: 2.2 };
var BARISTA = { pelo: 'corto', pc: '#5a3a26', piel: '#d9a07a', pielS: '#bf845c', top: '#f1ece2', topS: '#d6cfc2', pant: '#2d3550', zap: '#2b2b33', ropa: 'campera', barbaLlena: 1, gorra: '#3a5a40', delantal: 1, ceja: '#2b1d14', cejaW: 9, fase: .9 };

function cam(cx, cy, s, c) { return G('translate(540 960) scale(' + f2(s * 1000) / 1000 + ') translate(' + f2(-cx) + ' ' + f2(-cy) + ')', c); }
function boca(n, t0, t) { return env(n, t0, t); }

// ---------- frascos de la familia ----------
var FRASCOS = {
  khamrah: { liq: '#d8752a', liq2: '#f6ad62', lab: '#f6cf72', txt: '#7a4a12', ar: 'خمرة', nom: 'KHAMRAH', tapa: '#e9eef0', tapa2: '#b7c6cc' },
  qahwa: { liq: '#5a2f17', liq2: '#8a5230', lab: '#d9a548', txt: '#3a1e0c', ar: 'خمرة قهوة', nom: 'QAHWA', tapa: '#e9eef0', tapa2: '#b7c6cc' },
  dukhan: { liq: '#1b1820', liq2: '#3a3442', lab: '#c9a04a', txt: '#1b1820', ar: 'دخان', nom: 'DUKHAN', tapa: '#2c2833', tapa2: '#4a4454' },
  mira: { liq: '#d9476b', liq2: '#f08aa3', lab: '#f6d7de', txt: '#8a1f3a', ar: 'ميرا', nom: 'MIRA', tapa: '#f3e6ea', tapa2: '#d8b9c3' },
  waha: { liq: '#8fd1c8', liq2: '#c8eee8', lab: '#f2f7f6', txt: '#2e6b64', ar: 'واحة', nom: 'WAHA', tapa: '#eef6f5', tapa2: '#c6dedb' }
};
function frasco(k) {
  var c = FRASCOS[k], q = '';
  q += R(-60, -86, 120, 86, 10, c.liq, 5.5);
  q += '<g opacity=".5" stroke="' + c.liq2 + '" stroke-width="5" fill="none" stroke-linecap="round"><path d="M -50 -12 L -12 -70 M -34 -6 L 6 -74 M 26 -8 L 50 -44 M 34 -70 L 50 -60"/></g>';
  q += Ln('M -58 -40 L -58 -80 Q -58 -84 -54 -84 L -40 -84', '#fff', 6, .5);
  q += R(-24, -66, 48, 46, 4, c.lab, 4) + Ln('M -18 -60 L 18 -60', '#fff', 2, .6);
  q += '<text x="0" y="-45" font-family="serif" font-size="' + (c.ar.length > 6 ? 10 : 15) + '" text-anchor="middle" fill="' + c.txt + '">' + c.ar + '</text><text x="0" y="-30" font-family="Arial" font-weight="700" font-size="7.5" letter-spacing=".5" text-anchor="middle" fill="' + c.txt + '">' + c.nom + '</text>';
  q += R(-58, -150, 116, 66, 10, c.tapa, 5.5);
  q += '<g opacity=".7" stroke="' + c.tapa2 + '" stroke-width="5" fill="none" stroke-linecap="round"><path d="M -46 -96 L -16 -140 M -26 -94 L 8 -142 M 6 -92 L 40 -140 M 30 -94 L 48 -122"/></g>';
  q += Ln('M -50 -110 L -50 -138', '#fff', 7, .9) + Ef(36, -136, 8, 4, '#fff', .8);
  return q;
}

// ---------- animales ----------
function perro(x, y, sc, t, ph, col, colS) {
  // perrito de frente, trotando, con la lengua afuera y la cola que se mueve
  var b = Math.abs(Math.sin(ph)) * -10, cola = Math.sin(t * 16) * 22, q = '';
  q += Ef(0, 6, 80, 16, '#120a10', .3, ' filter="url(#bl6)"');
  q += G('translate(0 ' + f2(b) + ')',
    G('translate(40 -110) rotate(' + f2(-30 + cola) + ')', P('M 0 0 Q 20 -40 10 -70 Q 4 -76 0 -66 Q 6 -40 -8 -4 Z', col, 5)) +
    P('M -58 -40 Q -64 -130 0 -132 Q 64 -130 58 -40 Q 50 -10 0 -10 Q -50 -10 -58 -40 Z', col, 6) + Pf('M 20 -128 Q 60 -120 58 -40 Q 54 -16 30 -12 Q 46 -70 20 -128 Z', colS, .8) +
    P('M -40 -30 L -42 ' + f2(-2 + Math.max(0, Math.sin(ph)) * -14) + ' L -18 ' + f2(-2 + Math.max(0, Math.sin(ph)) * -14) + ' L -16 -30 Z', col, 5) + P('M 16 -30 L 18 ' + f2(-2 + Math.max(0, -Math.sin(ph)) * -14) + ' L 42 ' + f2(-2 + Math.max(0, -Math.sin(ph)) * -14) + ' L 40 -30 Z', col, 5) +
    // cabeza
    G('translate(0 -150) rotate(' + f2(Math.sin(t * 3) * 4) + ')',
      G('rotate(' + f2(-14 + Math.sin(ph) * 8) + ' -50 -20)', P('M -50 -30 Q -100 -20 -92 40 Q -70 46 -56 10 Z', colS, 5)) +
      G('rotate(' + f2(14 - Math.sin(ph) * 8) + ' 50 -20)', P('M 50 -30 Q 100 -20 92 40 Q 70 46 56 10 Z', colS, 5)) +
      E(0, 0, 66, 58, col, 6) + E(0, 26, 34, 24, '#f6efe4', 5) + Ef(0, 12, 14, 10, INK) + Ef(-4, 9, 4, 3, '#fff', .7) +
      P('M -10 36 Q 0 44 10 36 L 8 ' + f2(62 + Math.sin(t * 9) * 4) + ' Q 0 ' + f2(70 + Math.sin(t * 9) * 4) + ' -8 ' + f2(62 + Math.sin(t * 9) * 4) + ' Z', '#f07a8a', 4.5) +
      E(-24, -14, 12, 14, '#fff', 4) + Ef(-22, -12, 7, 9, INK) + Ef(-20, -16, 2.5, 2.5, '#fff') + E(24, -14, 12, 14, '#fff', 4) + Ef(26, -12, 7, 9, INK) + Ef(28, -16, 2.5, 2.5, '#fff') +
      Ln('M -36 -36 Q -24 -42 -12 -36 M 12 -36 Q 24 -42 36 -36', INK, 5)));
  return G('translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(sc) + ')', q);
}
function paloma(x, y, sc, t) {
  var c = Math.max(0, Math.sin(t * 9)) * 10, q = '';
  q += Ef(0, 4, 50, 10, '#120a10', .3, ' filter="url(#bl6)"');
  q += Ln('M -12 0 L -14 -24 M 12 0 L 14 -24', '#e07a5f', 6);
  q += P('M -40 -30 Q -50 -90 0 -96 Q 50 -90 40 -30 Q 30 -18 0 -18 Q -30 -18 -40 -30 Z', '#9aa3b5', 6) + Pf('M -30 -60 Q 0 -40 30 -60 L 34 -34 Q 0 -20 -34 -34 Z', '#7d879c', .9) + Pf('M -20 -86 Q 0 -70 20 -86 L 24 -66 Q 0 -56 -24 -66 Z', '#6fa58b', .8);
  q += G('translate(0 ' + f2(-110 - c * .2) + ') translate(0 ' + f2(-c * .6) + ')', E(0, 0, 26, 26, '#8a94a8', 5) + E(-9, -4, 6, 7, '#fff', 3.5) + Ef(-8, -3, 3.5, 4, INK) + E(9, -4, 6, 7, '#fff', 3.5) + Ef(10, -3, 3.5, 4, INK) + P('M -6 8 L 6 8 L 0 20 Z', '#f2b93b', 4));
  return G('translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(sc) + ')', q);
}

// ---------- fondos nuevos ----------
function calle(t, ofs) {
  // vereda de barrio en perspectiva: frentes a la izquierda, calle y árboles a la derecha. ofs = avance de la cámara
  var q = '', vx = 600, vy = 700;
  q += '<linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f2"/><stop offset="1" stop-color="#d9f0fb"/></linearGradient>' + Rf(0, 0, 1080, 760, 0, 'url(#cielo)');
  for (var n = 0; n < 4; n++) { var nx = ((n * 320 + t * 12) % 1500) - 200; q += '<g opacity=".9">' + Ef(nx, 130 + n * 40, 90, 34, '#fff') + Ef(nx + 60, 120 + n * 40, 70, 40, '#fff') + Ef(nx - 50, 140 + n * 40, 60, 26, '#fff') + '</g>'; }
  // edificios del fondo
  q += P('M 380 700 L 380 470 L 470 470 L 470 420 L 560 420 L 560 520 L 660 520 L 660 460 L 760 460 L 760 700 Z', '#c9b8d9', 4) + Pf('M 380 650 L 760 650 L 760 700 L 380 700 Z', '#b3a2c7', .6);
  // suelo
  q += Rf(0, 690, 1080, 1300, 0, '#8d909a');
  // calle
  q += P('M -40 1920 L ' + vx + ' ' + vy + ' L 1120 1920 Z', '#8d909a', 5);
  q += Ln('M ' + vx + ' ' + vy + ' L 980 1920', '#f4f1e8', 8, .8);
  // vereda (de la izquierda hacia el punto de fuga)
  q += P('M -40 1920 L ' + vx + ' ' + vy + ' L 640 1920 Z', '#e6dcc6', 5);
  // baldosas (líneas que se acercan con el avance)
  for (var i = 0; i < 14; i++) { var k = ((i / 14) + ofs * .9) % 1, kk = Math.pow(k, 2.2); var y = lerp(vy, 1920, kk); var xa = lerp(vx, -40, kk), xb = lerp(vx, 640, kk); q += Ln('M ' + f2(xa) + ' ' + f2(y) + ' L ' + f2(xb) + ' ' + f2(y), '#cdbf9f', 2 + kk * 5); }
  q += Ln('M ' + vx + ' ' + vy + ' L 640 1920', '#b5a37f', 10) + Ln('M ' + vx + ' ' + vy + ' L 660 1920', '#8a7a5c', 6);
  // frentes de casas a la izquierda (se acercan)
  var cols = ['#e7a77a', '#f1d38a', '#9cc7b4', '#e88c8c', '#b9c9e8', '#f0b8c8'];
  var casas = [];
  for (var j = 0; j < 7; j++) { var kc = ((j / 7) + ofs * .9) % 1; casas.push([kc, j]); }
  casas.sort(function (a, b) { return a[0] - b[0]; });
  for (var c = 0; c < casas.length; c++) {
    var k0 = Math.pow(casas[c][0], 2.2), k1 = Math.pow(Math.min(1, casas[c][0] + 1 / 7), 2.2), id = casas[c][1];
    var x0 = lerp(vx - 20, -400, k0), x1 = lerp(vx - 20, -400, k1), yb0 = lerp(vy, 1920, k0) - 2, yb1 = lerp(vy, 1920, k1) - 2, h0 = lerp(30, 1500, k0), h1 = lerp(30, 1500, k1);
    var col = cols[id % cols.length];
    q += P('M ' + f2(x0) + ' ' + f2(yb0) + ' L ' + f2(x1) + ' ' + f2(yb1) + ' L ' + f2(x1) + ' ' + f2(yb1 - h1) + ' L ' + f2(x0) + ' ' + f2(yb0 - h0) + ' Z', col, 3 + k1 * 4);
    // puerta y ventanas
    var m = function (u, v) { return [lerp(x0, x1, u), lerp(yb0, yb1, u) - lerp(h0, h1, u) * v]; };
    var dA = m(.35, 0), dB = m(.6, 0), dC = m(.6, .42), dD = m(.35, .42);
    q += P('M ' + f2(dA[0]) + ' ' + f2(dA[1]) + ' L ' + f2(dB[0]) + ' ' + f2(dB[1]) + ' L ' + f2(dC[0]) + ' ' + f2(dC[1]) + ' L ' + f2(dD[0]) + ' ' + f2(dD[1]) + ' Z', '#7a4a28', 2 + k1 * 3);
    var wA = m(.15, .6), wB = m(.8, .6), wC = m(.8, .85), wD = m(.15, .85);
    q += P('M ' + f2(wA[0]) + ' ' + f2(wA[1]) + ' L ' + f2(wB[0]) + ' ' + f2(wB[1]) + ' L ' + f2(wC[0]) + ' ' + f2(wC[1]) + ' L ' + f2(wD[0]) + ' ' + f2(wD[1]) + ' Z', '#bfe3f0', 2 + k1 * 3);
  }
  // árboles en el cordón (derecha)
  var arb = [];
  for (var a = 0; a < 4; a++) arb.push(((a / 4) + ofs * .9 + .1) % 1);
  arb.sort();
  for (var b = 0; b < arb.length; b++) {
    var ka = Math.pow(arb[b], 2.2), ax = lerp(vx + 10, 760, ka), ay = lerp(vy, 1920, ka), s2 = lerp(.05, 2.2, ka);
    q += G('translate(' + f2(ax) + ' ' + f2(ay) + ') scale(' + f2(s2) + ')', R(-16, -260, 32, 260, 10, '#7a5230', 5) + E(0, -330, 120, 110, '#5fae6a', 6) + Ef(-40, -360, 50, 40, '#7cc785', .8) + Ef(40, -300, 60, 40, '#4d9459', .8));
  }
  return q;
}
function parada(t) {
  var q = '<linearGradient id="cielo2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8f4"/><stop offset="1" stop-color="#e2f4fb"/></linearGradient>' + Rf(0, 0, 1080, 1920, 0, 'url(#cielo2)');
  // calle de fondo y vereda
  q += Rf(0, 1180, 1080, 200, 0, '#6b6e7a') + Ln('M 0 1280 L 1080 1280', '#f4f1e8', 8) + Rf(0, 1380, 1080, 600, 0, '#e6dcc6') + Ln('M 0 1380 L 1080 1380', INK, 6);
  for (var i = 0; i < 1080; i += 135) q += Ln('M ' + i + ' 1380 L ' + (i - 60) + ' 1920', '#cdbf9f', 5);
  // casas de enfrente
  var cs = ['#f1d38a', '#9cc7b4', '#e88c8c', '#b9c9e8'];
  for (var c = 0; c < 4; c++) q += R(c * 280 - 20, 780 + (c % 2) * 40, 280, 420, 8, cs[c], 5) + R(c * 280 + 60, 880 + (c % 2) * 40, 110, 120, 6, '#bfe3f0', 4) + R(c * 280 + 190, 1060 + (c % 2) * 40, 60, 140, 6, '#7a4a28', 4);
  // árbol
  q += R(870, 700, 40, 700, 14, '#7a5230', 6) + E(890, 640, 220, 190, '#5fae6a', 6) + Ef(830, 590, 90, 70, '#7cc785', .8) + Ef(960, 700, 100, 60, '#4d9459', .8);
  // colectivo que pasa al final
  var bx = kf(t, [[TT.ab2 + 1.0, 1500], [TT.ab2 + 2.6, -1400]], function (k) { return k; });
  if (t > TT.ab2 + 1.0) q += G('translate(' + f2(bx) + ' 1300)', R(-10, -260, 1100, 250, 30, '#f2b93b', 6) + R(40, -230, 900, 100, 12, '#bfe3f0', 5) + R(-10, -60, 1100, 30, 6, '#d8452c', 0) + E(180, 0, 56, 56, '#2b2b33', 6) + E(880, 0, 56, 56, '#2b2b33', 6) + TX('60', 960, -150, 60, INK));
  // refugio de la parada
  q += R(60, 760, 22, 640, 6, '#5a6270', 5) + R(560, 760, 22, 640, 6, '#5a6270', 5) + R(40, 730, 560, 50, 12, '#4a6fa5', 6) + TX('PARADA', 220, 770, 36, '#fff');
  q += R(90, 800, 460, 430, 6, '#d8eef6', 4) + '<g opacity=".5">' + Ln('M 110 830 L 200 820 M 120 880 L 260 860', '#fff', 10) + '</g>';
  q += R(110, 1220, 420, 34, 10, '#7a5230', 5) + R(130, 1254, 18, 90, 4, '#5a6270', 4) + R(492, 1254, 18, 90, 4, '#5a6270', 4);
  // cartel de la parada
  q += R(640, 760, 16, 620, 6, '#5a6270', 5) + E(648, 730, 54, 54, '#fff', 6) + TX('🚌', 625, 750, 46, INK);
  return q;
}
function oficina(t) {
  var q = Rf(0, 0, 1080, 1920, 0, '#efe6d6');
  // ventanal con la ciudad
  q += R(80, 260, 920, 640, 14, '#bfe3f0', 6) + Rf(80, 700, 920, 200, 0, '#9fc5d6');
  for (var b = 0; b < 7; b++) q += R(110 + b * 130, 520 + (b % 3) * 60, 110, 380 - (b % 3) * 60, 4, ['#b9c9e8', '#c9b8d9', '#a9c4b8'][b % 3], 4) + Rf(130 + b * 130, 560 + (b % 3) * 60, 20, 20, 2, '#fff', .6) + Rf(170 + b * 130, 560 + (b % 3) * 60, 20, 20, 2, '#fff', .6);
  q += Ln('M 540 260 L 540 900 M 80 580 L 1000 580', '#f6f2ea', 14) + R(80, 260, 920, 640, 14, 'none', 6);
  // planta y dispenser
  q += R(860, 1020, 120, 140, 18, '#c8553d', 5) + P('M 920 1020 C 860 900 840 830 880 800 C 900 880 912 950 920 1020 Z M 920 1020 C 980 900 1000 830 960 800 C 944 880 928 950 920 1020 Z', '#4fa36b', 5);
  q += R(60, 980, 110, 300, 14, '#e9eef0', 5) + R(76, 900, 78, 100, 30, '#9fd6f2', 5);
  // piso
  q += Rf(0, 1300, 1080, 620, 0, '#c9b49a') + Ln('M 0 1300 L 1080 1300', INK, 6);
  return q;
}
function escritorio() {
  // escritorio de Tomi (por delante de él)
  var q = '';
  q += R(150, 1330, 780, 60, 10, '#a8693a', 6) + R(170, 1390, 740, 520, 0, '#8a5530', 6) + vetas(170, 1390, 740, 520, '#6a3d1f', 5, 8);
  q += R(560, 1130, 300, 190, 12, '#2b2b39', 6) + R(576, 1146, 268, 150, 6, '#7fb7e8', 0) + Rf(576, 1146, 268, 40, 4, '#fff', .25) + R(690, 1316, 40, 20, 4, '#2b2b39', 4);
  q += R(240, 1300, 160, 34, 6, '#f4f1e8', 4) + E(470, 1300, 34, 22, '#f4f1e8', 4) + Ef(470, 1296, 24, 12, '#6b3a1f');
  return q;
}
function heroe(t, t0, tipo) {
  // fondo cálido con luz, ingredientes que flotan, humo y el frasco grande
  var k = t - t0, q = '';
  var c1 = tipo == 'qahwa' ? '#3a1e0c' : '#5a2a10', c2 = tipo == 'qahwa' ? '#8a5230' : '#e0892f';
  q += '<radialGradient id="hb' + tipo + '" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c1 + '"/></radialGradient>' + Rf(0, 0, 1080, 1920, 0, 'url(#hb' + tipo + ')');
  // rayos de luz que giran
  var ray = ''; for (var i = 0; i < 14; i++) { var a = i / 14 * Math.PI * 2 + k * .15; ray += 'M 540 820 L ' + f2(540 + Math.cos(a) * 1400) + ' ' + f2(820 + Math.sin(a) * 1400) + ' L ' + f2(540 + Math.cos(a + .1) * 1400) + ' ' + f2(820 + Math.sin(a + .1) * 1400) + ' Z '; }
  q += Pf(ray, '#fff3c4', .08);
  q += humoSube(540, 1300, t, cl(k / .8, 0, 1), 'hhe1', 900, 3.2) + humoSube(300, 1500, t + 2, cl(k / 1.1, 0, 1), 'hhe2', 800, 2.4) + humoSube(800, 1500, t + 4, cl(k / 1.1, 0, 1), 'hhe3', 800, 2.4);
  // ingredientes orbitando
  var ing = tipo == 'qahwa' ? ['grano', 'grano', 'cardamomo', 'jengibre', 'grano', 'taza', 'cardamomo', 'grano'] : ['canela', 'datil', 'pralin', 'nuez', 'canela', 'datil', 'pralin', 'vainilla'];
  for (var j = 0; j < ing.length; j++) {
    var aj = j / ing.length * Math.PI * 2 + k * .55, rr = 400 + Math.sin(k * 1.3 + j) * 30, ap = eback(cl((k - .1 - j * .06) / .5, 0, 1));
    var ix = 540 + Math.cos(aj) * rr, iy = 760 + Math.sin(aj) * rr * .55;
    q += G('translate(' + f2(ix) + ' ' + f2(iy) + ') rotate(' + f2(k * 40 + j * 45) + ') scale(' + f2(ap * 1.35) + ')', ingrediente(ing[j]));
  }
  // frasco
  var fs = eback(cl((k - .05) / .55, 0, 1)) * 3.1, fl = Math.sin(k * 2) * 12;
  q += Ef(540, 1050, 230, 40, '#000', .35, ' filter="url(#bl14)"');
  q += G('translate(540 ' + f2(1010 + fl) + ') scale(' + f2(fs) + ') rotate(' + f2(Math.sin(k * 1.4) * 3) + ')', frasco(tipo));
  q += chispas(540, 800, t, 24, 420, 3, 1);
  // título
  var tk = eback(cl((k - .7) / .5, 0, 1));
  var nom = tipo == 'qahwa' ? 'KHAMRAH QAHWA' : 'KHAMRAH', anio = tipo == 'qahwa' ? '2023' : '2022';
  q += G('translate(540 1290) scale(' + f2(tk) + ')', TX(nom, 0, 0, tipo == 'qahwa' ? 104 : 140, '#ffd45c', ' text-anchor="middle" stroke="' + INK + '" stroke-width="16" paint-order="stroke" stroke-linejoin="round" letter-spacing="2"') + TX(anio, 0, 96, 70, '#fff', ' text-anchor="middle" stroke="' + INK + '" stroke-width="12" paint-order="stroke" stroke-linejoin="round" letter-spacing="10"'));
  return q;
}
function ingrediente(k) {
  if (k == 'canela') return P('M -60 -14 L 60 -14 Q 70 0 60 14 L -60 14 Q -70 0 -60 -14 Z', '#a0522d', 5) + Ln('M -56 -4 L 56 -4', '#c97a4a', 4) + E(-60, 0, 8, 14, '#7a3a1a', 4);
  if (k == 'datil') return E(0, 0, 44, 26, '#6b2f1a', 5) + Ef(-12, -8, 16, 6, '#fff', .3);
  if (k == 'pralin') return P('M -36 -24 L 30 -30 L 40 20 L -30 28 Z', '#d99b4a', 5) + Ef(-6, -6, 10, 6, '#fff', .35) + Ef(10, 8, 6, 4, '#a96a2a');
  if (k == 'nuez') return E(0, 0, 30, 30, '#8a5a3a', 5) + Ln('M -20 -6 Q 0 -16 20 -6 M -22 8 Q 0 -2 22 8', '#6a3a1a', 4);
  if (k == 'vainilla') return P('M -70 6 Q 0 -10 70 -4 Q 0 6 -70 12 Z', '#3a2416', 4.5) + P('M 60 -4 Q 80 -30 64 -40 Q 56 -20 60 -4 Z', '#6fa58b', 4);
  if (k == 'grano') return E(0, 0, 26, 34, '#4a2614', 5) + Ln('M 0 -28 Q -10 0 0 28', '#2a140a', 5) + Ef(-10, -12, 6, 8, '#fff', .3);
  if (k == 'cardamomo') return P('M 0 -36 Q 26 0 0 36 Q -26 0 0 -36 Z', '#9cc77a', 5) + Ln('M 0 -30 L 0 30', '#6fa04f', 3);
  if (k == 'jengibre') return P('M -40 10 Q -50 -20 -20 -16 Q -10 -40 14 -24 Q 40 -30 40 0 Q 50 20 20 22 Q 0 34 -20 22 Q -40 30 -40 10 Z', '#e8c07a', 5);
  if (k == 'taza') return R(-34, -26, 68, 52, 12, '#f4f1e8', 5) + Ef(0, -26, 30, 8, '#4a2614') + P('M 34 -12 Q 54 -10 50 8 Q 46 18 34 14', 'none', 5);
  return '';
}
function estanteNoche(t, t0) {
  var q = '<linearGradient id="noche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2342"/><stop offset="1" stop-color="#2d335c"/></linearGradient>' + Rf(0, 0, 1080, 1920, 0, 'url(#noche)');
  for (var y = 0, r = 0; y < 1920; y += 84, r++) for (var x = (r % 2) * -84; x < 1080; x += 168) q += '<rect x="' + x + '" y="' + y + '" width="164" height="80" rx="10" fill="#2a3060" stroke="#232850" stroke-width="4"/>';
  q += Ef(860, 260, 260, 220, '#9fb3ff', .18, ' filter="url(#bl30)"');
  // estante
  q += R(80, 1180, 920, 34, 10, '#8aa0c8', 6) + R(140, 1214, 20, 60, 4, '#6c7fa6', 4) + R(920, 1214, 20, 60, 4, '#6c7fa6', 4);
  var k = t - t0;
  var luz = kf(k, [[0, 0], [.6, 1]]);
  q += Pf('M 460 0 L 620 0 L 760 1200 L 320 1200 Z', '#fff1c8', .12 * luz);
  q += G('translate(280 1180) scale(2.2)', frasco('waha')) + G('translate(800 1180) scale(2.2)', frasco('mira'));
  // el oscuro en el medio, con humo violeta
  q += humoSube(540, 1100, t, luz, 'hdk', 700, 2.0).replace(/#f8cf6a|#f2b84a|#fff1c8|#fff8e2|#f8d77e/g, '#8a7aa8');
  q += G('translate(540 ' + f2(1180 + Math.sin(k * 3) * 4) + ') scale(2.6)', frasco('dukhan'));
  return q;
}

// ---------- cada escena ----------
function escC(t) {
  var k = t - TT.C, q = calle(t, k * .14);
  var ph = t * 11;
  // Tomi viene caminando hacia la cámara; mira para atrás de a ratos
  var u = cl(k / 6.4, 0, 1), sc = lerp(.62, 1.08, u), y = lerp(1320, 1880, Math.pow(u, 1.2)), x = lerp(450, 360, u);
  var mira = kf(k, [[2.3, 0], [2.6, 1], [3.3, 1], [3.6, 0], [4.9, 0], [5.2, 1], [5.8, 1], [6.1, 0]]);
  var tom = { t: t, x: x, y: y, sc: sc, paso: ph, bob: -Math.abs(Math.sin(ph)) * 14, lean: Math.sin(ph) * 1.5, blink: parpado(t, .5), manoL: [-114 + Math.sin(ph) * 18, -262 - Math.abs(Math.cos(ph)) * 12], manoR: [114 + Math.sin(ph) * 18, -262 - Math.abs(Math.sin(ph)) * 12], hr: mira * -14, fx: mira * -20, px: mira * -9, bocaT: mira > .5 ? 'o' : 'sonrisa', ceja: mira * .7 };
  // perros y paloma detrás de él (más lejos = más chicos)
  var atr = function (d, lag) { var uu = cl((k - lag * .5) / 6.4, 0, 1) * .92; return { sc: lerp(.62, 1.08, uu) * .78, y: lerp(1320, 1880, Math.pow(uu, 1.2)) - 70, x: lerp(450, 360, uu) + d }; };
  var g = '';
  if (k > .8) { var a = atr(200, 1.2); g += perro(a.x, a.y, a.sc, t, t * 12, '#d9a066', '#b87d45'); }
  if (k > 2.9) { var b2 = atr(-190, 2.6); g += perro(b2.x, b2.y, b2.sc * .85, t + 1, t * 13 + 1, '#f4f1e8', '#d6cfc2'); }
  if (k > 3.9) { var c2 = atr(330, 3.6); g += paloma(c2.x, c2.y, c2.sc * .9, t); }
  q += g + '<g filter="url(#sh)">' + persona(TOMI, tom) + '</g>';
  // humo dorado detrás de Tomi (la estela que siguen)
  q = q.replace('<g filter="url(#sh)">', humoSube(x, y - 600 * sc, t, cl(k / .6, 0, 1), 'hcc', 500 * sc + 200, 1.6 * sc + .6) + '<g filter="url(#sh)">');
  var sub = (t > TT.n3 - .05 && t < TT.n3 + 6.1) ? (t < TT.n3 + 3.0 ? 'Canela, nuez moscada, <b>dátiles</b> y <b>praliné</b>.' : 'Tomi no lo sabía… pero ya era <b>tarde</b>.') : '';
  return { q: cam(lerp(480, 420, cl(k / 6.4, 0, 1)), lerp(1180, 1380, cl(k / 6.4, 0, 1)), lerp(1.3, 1.12, cl(k / 6.4, 0, 1)), q), sub: sub };
}
function escD(t) {
  var k = t - TT.D, q = parada(t);
  var abE = kf(k, [[0, -300], [.5, 400]], eout); // la abuela entra desde la izquierda
  var agarra = kf(k, [[.35, 0], [.6, 1]], eback);
  var tom = { t: t, x: 640, y: 1700, sc: 1.0, blink: parpado(t, .2), bob: Math.sin(t * 2.4) * 2, manoR: [114, -262] };
  tom.manoL = [lerp(-114, -126, agarra), lerp(-262, -330, agarra)];
  // reacción de Tomi
  tom.abiertos = kf(k, [[.35, 0], [.5, 1], [1.6, .3], [2.6, 0]]); tom.px = -7; tom.boca = env('to1', TT.to1, t);
  if (t > TT.to1 - .2) { tom.bocaT = 'sonrisa'; tom.ceja = .6; tom.parp = .25; }
  if (t > TT.ab2) { tom.abiertos = kf(t, [[TT.ab2 + .3, 0], [TT.ab2 + .5, 1]]); tom.ceja = 1; tom.bocaT = 'o'; tom.parp = 0; }
  if (t > TT.ab2 + 1.4) { tom.bocaT = 'sonrisa'; tom.abiertos = .2; }
  var ab = { t: t, x: abE, y: 1700, sc: .86, blink: parpado(t, .9), bob: Math.sin(t * 2.6 + 1) * 2, boca: env('ab1', TT.ab1, t) + env('ab2', TT.ab2, t), happy: (k > .6 && k < 2.9) ? 1 : 0, hr: 8 * agarra, fx: 14 * agarra, px: 8, sniff: (k > .6 && k < 1.6) ? Math.abs(Math.sin(k * 16)) * .8 : 0, ceja: .4 };
  ab.manoR = [lerp(114, 200, agarra), lerp(-262, -390, agarra)]; ab.manoL = [lerp(-114, 150, agarra), lerp(-262, -330, agarra)]; ab.bendL = -1;
  if (t > TT.ab2 - .3) { ab.parp = .4; ab.ceja = .9; ab.cejaT = .4; }
  var perros = perro(870, 1730, .62, t, 0, '#d9a066', '#b87d45') + perro(250, 1760, .55, t + 1, 0, '#f4f1e8', '#d6cfc2');
  q += '<g filter="url(#sh)">' + persona(ABUELA, ab) + persona(TOMI, tom) + '</g>' + perros;
  q += humo(arcoHumo(640 - 80, 1700 - 520, abE + 60, 1700 - .86 * 640, t, 0, 90), cl(k / .7, 0, 1), t, 'hab', .7, .8, .5, 1, .6);
  var cz = kf(k, [[0, 1.08], [TT.ab2 - TT.D - .2, 1.1], [TT.ab2 - TT.D + .2, 1.45], [7.3, 1.5]]), cx = kf(k, [[0, 520], [TT.ab2 - TT.D - .2, 520], [TT.ab2 - TT.D + .2, 420]]), cy = kf(k, [[0, 1180], [TT.ab2 - TT.D + .2, 1120]]);
  var sub = '';
  if (t > TT.ab1 - .05 && t < TT.ab1 + 2.7) sub = '—Nene, pasame la receta de esa <b>torta</b>.';
  if (t > TT.to1 - .05 && t < TT.to1 + 1.5) sub = '—Es un <b>perfume</b>, señora.';
  if (t > TT.ab2 - .05 && t < TT.ab2 + 2.0) sub = '—…¿y el perfume me lo <b>pasás</b>?';
  return { q: cam(cx, cy, cz, q), sub: sub };
}
function escE(t) {
  var k = t - TT.E, q = oficina(t);
  var lleg = function (d) { return kf(k, [[d, 0], [d + .5, 1]], eout); };
  var c1 = lleg(.2), c2 = lleg(.6), c3 = lleg(1.0);
  var sn = function (d) { var a = d + .55; return (k > a && k < a + 1.2) ? Math.abs(Math.sin((k - a) * 15)) * .8 : 0; };
  var gente = '';
  gente += persona(COMP2, { t: t, x: lerp(-200, 250, c2), y: 1560, sc: .82, blink: parpado(t, 1), hr: 8, fx: 16, px: 9, sniff: sn(.6), happy: sn(.6) > .3 ? 1 : 0, lean: 6 * c2 });
  gente += persona(COMP3, { t: t, x: lerp(1300, 850, c3), y: 1560, sc: .82, blink: parpado(t, 2), hr: -8, fx: -16, px: -9, sniff: sn(1.0), happy: sn(1.0) > .3 ? 1 : 0, lean: -6 * c3 });
  // jefe en el medio, detrás
  var jE = kf(k, [[1.3, 0], [1.6, 1]], eout);
  if (k > 1.2) gente += persona(JEFE, { t: t, x: 560, y: lerp(1650, 1520, jE), sc: .95 * (.85 + .15 * jE), blink: parpado(t, .3), boca: env('je1', TT.je1, t) + env('je2', TT.je2, t), ceja: t > TT.je2 - .1 ? .5 : -.3, cejaT: t > TT.je2 - .1 ? 0 : .7, bocaT: t > TT.je2 + 1.0 ? 'sonrisa' : '', parp: t > TT.je1 - .3 && t < TT.je2 ? .4 : 0, manoL: [-110, -262], manoR: [110, -262] });
  gente += persona(COMP1, { t: t, x: lerp(-200, 120, c1), y: 1640, sc: .86, blink: parpado(t, 3), hr: 8, fx: 16, px: 9, sniff: sn(.2), happy: sn(.2) > .3 ? 1 : 0, lean: 7 * c1 });
  // Tomi sentado (detrás del escritorio)
  var trago = (t > TT.je1 + 1.7 && t < TT.je2) ? 1 : 0;
  var alivio = t > TT.je2 + .3;
  var tom = { t: t, x: 400, y: 1700, sc: 1.0, blink: parpado(t, .7), bocaT: alivio ? 'sonrisa' : (t > TT.je1 ? 'tensa' : 'sonrisa'), abiertos: (t > TT.je1 && t < TT.je2) ? .8 : 0, ceja: alivio ? .8 : (t > TT.je1 ? .5 : .2), cejaT: (t > TT.je1 && !alivio) ? -.6 : 0, hy: trago ? Math.sin((t - TT.je1 - 1.7) * 20) * 3 : 0, px: k > 1.4 ? 6 : 0, py: k > 1.4 ? -4 : 0, manoL: [-100, -380], manoR: [100, -380] };
  q += '<g filter="url(#sh)">' + gente + persona(TOMI, tom) + '</g>' + escritorio();
  q += humo(arcoHumo(400 - 60, 1700 - 520, 120 + 40, 1640 - .86 * 640, t, 0, 120), cl((k - .3) / .6, 0, 1), t, 'he1', .7, .85, .5, 1, .6) + humo(arcoHumo(400 + 60, 1700 - 520, 850 - 40, 1560 - .82 * 640, t, 1, 140), cl((k - 1.0) / .6, 0, 1), t, 'he2', .7, .85, .5, 1, .6);
  var cz = kf(k, [[0, 1.05], [TT.je1 - TT.E - .2, 1.08], [TT.je1 - TT.E + .2, 1.3], [5.9, 1.32]]), cx = kf(k, [[0, 540], [TT.je1 - TT.E + .2, 500]]), cy = kf(k, [[0, 1150], [TT.je1 - TT.E + .2, 1080]]);
  var sub = '';
  if (t > TT.je1 - .05 && t < TT.je1 + 1.8) sub = '—Tomás. ¿Qué te <b>pusiste</b>?';
  if (t > TT.je2 - .05 && t < TT.je2 + 1.5) sub = '—…Mañana me traés <b>uno</b>.';
  return { q: cam(cx, cy, cz, q), sub: sub };
}
function escF(t) {
  var sub = '';
  if (t > TT.n4 - .05 && t < TT.n4 + 4.5) sub = t < TT.n4 + 2.6 ? '<b>Khamrah</b>. En árabe quiere decir <b>embriaguez</b>.' : 'Ahora entendés por qué.';
  return { q: heroe(t, TT.F, 'khamrah'), sub: sub };
}
function escG(t) {
  // al otro día: el Khamrah no tira más; agarra el Qahwa y se perfuma
  var k = t - TT.G, q = banio(t);
  var vacio = k < 1.3;
  var arm = kf(k, [[0, 1], [1.3, 1], [1.55, 0], [1.9, 0], [2.2, 1]]);
  var hd = [lerp(-116, -70, arm), lerp(-262, -476, arm)];
  var st = { t: t, x: 540, y: 2250, sc: 2.2, manoL: hd, manoR: [114, -262], fijaL: arm > .02 ? [lerp(8, 30, arm), lerp(132, 92, arm)] : null, blink: parpado(t, .4), bob: Math.sin(t * 2.4) * 2 };
  if (vacio) { st.ceja = .4; st.cejaT = .7; st.bocaT = 'o'; st.px = -6; st.py = 4; st.hr = Math.sin(k * 14) * 2; }
  else if (k < 2.2) { st.px = 8; st.py = -2; st.ceja = .6; st.bocaT = 'sonrisa'; }
  else { st.happy = k < 2.7 ? 1 : 0; st.bocaT = 'sonrisa'; st.ceja = .8; }
  var bx = 540 + hd[0] * 2.2, by = 2250 + hd[1] * 2.2;
  var tipo = k < 1.7 ? 'khamrah' : 'qahwa';
  var sac = Math.sin(k * 18) * (vacio ? 6 : 0);
  var fr = G('translate(' + f2(bx + 6 + sac) + ' ' + f2(by - 8) + ') rotate(' + f2(lerp(0, 16, arm)) + ') scale(1.2)', frasco(tipo));
  // el Qahwa espera en el estante y brilla
  var est = k < 1.7 ? Ef(870, 700, 150, 150, 'url(#glow)', kf(k, [[.9, 0], [1.3, .9]])) + G('translate(870 760) scale(1.05)', frasco('qahwa')) + chispas(870, 640, t, 10, 110, 4, kf(k, [[.9, 0], [1.3, 1]])) : '';
  var spr = '';
  if (k > 2.25) { spr += humoSube(540 + 230, 2250 - 590 * 2.2 + 60, t, cl((k - 2.3) / 1, 0, 1), 'hg1', 700, 2.0); }
  var on = vacio ? ono('click… click', 820, 560, cl((k - .2) / 1.1, 0, 1), 6, '#fff', 64) : ono('¡PSSST!', 800, 560, cl((k - 2.25) / .8, 0, 1), 8, '#ffd45c');
  q = G('translate(540 1000) scale(1.04) translate(-540 -1000)', q + est + spr + '<g filter="url(#sh)">' + persona(TOMI, st) + fr + '</g>' + banioAdelante(t) + on) + marcoEspejo(t);
  var sub = (t > TT.n5 - .05 && t < TT.n5 + 2.1) ? 'Al otro día, Tomi probó el <b>hermano</b>.' : '';
  return { q: q, sub: sub };
}
function cafeFondo(t) {
  var q = Rf(0, 0, 1080, 1920, 0, '#3d2a22');
  q += Rf(0, 0, 1080, 1100, 0, '#5a3b2e');
  for (var x = 0; x < 1080; x += 60) q += Ln('M ' + x + ' 0 L ' + x + ' 1100', '#4a3026', 4);
  // pizarrón del menú
  q += R(140, 180, 800, 420, 16, '#2c3a33', 8) + TX('MENÚ', 440, 270, 64, '#f4f1e8') + Ln('M 190 320 L 890 320', '#f4f1e8', 3, .6);
  var it = ['Espresso', 'Cortado', 'Lágrima', 'Capuchino', 'Medialunas'];
  for (var i = 0; i < it.length; i++) q += TX(it[i], 200, 380 + i * 48, 36, '#f4f1e8') + TX('$', 840, 380 + i * 48, 36, '#f2b93b');
  // lámparas colgantes
  for (var l = 0; l < 3; l++) { var lx = 220 + l * 320; q += Ln('M ' + lx + ' 0 L ' + lx + ' 640', INK, 5) + P('M ' + (lx - 60) + ' 700 Q ' + lx + ' 600 ' + (lx + 60) + ' 700 Z', '#c98a3d') + Ef(lx, 720, 120, 90, 'url(#glow)', .7); }
  // estantes con tazas
  q += R(60, 760, 960, 22, 6, '#a8693a', 5);
  for (var c = 0; c < 9; c++) q += R(90 + c * 104, 700, 60, 60, 10, ['#f4f1e8', '#e07a5f', '#9cc7b4'][c % 3], 4);
  return q;
}
function mostrador() {
  return R(-20, 1320, 1120, 50, 8, '#c98a3d', 6) + R(-20, 1370, 1120, 600, 0, '#7a4a28', 6) + vetas(-20, 1370, 1120, 600, '#5a3218', 9, 10) +
    G('translate(140 1320)', R(0, -260, 280, 260, 18, '#c9ccd2', 6) + R(20, -230, 240, 70, 10, '#2b2b39', 4) + E(70, -195, 18, 18, '#f2b93b', 4) + E(140, -195, 18, 18, '#e07a5f', 4) + R(60, -120, 40, 70, 6, '#2b2b39', 4) + R(180, -120, 40, 70, 6, '#2b2b39', 4) + R(50, -40, 60, 30, 6, '#f4f1e8', 4));
}
function escH(t) {
  var k = t - TT.H, sub = '';
  var segunda = t > TT.ba2 + .6;
  var q = cafeFondo(t);
  if (!segunda) {
    var freno = t > TT.H + .4;
    var bar = { t: t, x: 300, y: 1560, sc: .95, blink: parpado(t, .4), boca: env('ba1', TT.ba1, t) + env('ba2', TT.ba2, t), sniff: (k > .45 && k < 1.4) ? Math.abs(Math.sin(k * 15)) * .8 : 0, hr: freno ? 8 : 0, fx: freno ? 16 : 0, px: 9, ceja: .4, parp: (t > TT.ba1 && t < TT.to2) ? .35 : 0, manoL: [-110, -300], manoR: [40, -380], bendR: 1 };
    // tira el delantal
    var tira = kf(t, [[TT.to2 + .25, 0], [TT.to2 + .55, 1]]);
    if (tira > 0) bar.manoR = [lerp(40, 220, tira), lerp(-380, -560, tira)];
    var tom = { t: t, x: 790, y: 1720, sc: 1.0, blink: parpado(t, 1.1), boca: env('to2', TT.to2, t), px: -7, bocaT: t > TT.to2 + .4 ? 'o' : 'sonrisa', ceja: .5, manoL: [-114, -262], manoR: [114, -262], delantal: t > TT.to2 + .75 };
    if (t > TT.ba2) { tom.bocaT = 'sonrisa'; tom.abiertos = .6; tom.ceja = 1; }
    q += '<g filter="url(#sh)">' + persona(BARISTA, bar) + '</g>' + mostrador() + '<g filter="url(#sh)">' + persona(TOMI, tom) + '</g>';
    // vapor de la máquina hasta que frena
    if (!freno) q += humoSube(250, 1100, t, 1, 'hva', 300, .8).replace(/#f8cf6a|#f2b84a|#fff1c8|#fff8e2|#f8d77e/g, '#ffffff');
    q += humo(arcoHumo(790 - 70, 1720 - 520, 300 + 40, 1560 - .95 * 640, t, 0, 120), cl((k - .1) / .6, 0, 1), t, 'hh1', .75, .9, .5, 1, .6);
    // delantal volando
    if (t > TT.to2 + .3 && t < TT.to2 + .8) { var u = cl((t - TT.to2 - .3) / .45, 0, 1); var ax = lerp(420, 790, u), ay = lerp(1150, 1300, u) - Math.sin(u * Math.PI) * 220; q += G('translate(' + f2(ax) + ' ' + f2(ay) + ') rotate(' + f2(u * 360) + ')', P('M -60 -80 L 60 -80 L 70 80 L -70 80 Z', '#5a3a26')); }
    q += ono('¡SHHHH!', 260, 900, cl((k - 0) / .5, 0, 1) * (k < .45 ? 1 : 0), -8, '#fff', 70);
    if (t > TT.ba1 - .05 && t < TT.ba1 + 4.5) sub = '—Café… cardamomo… jengibre… ¿Vos sos <b>barista</b>?';
    if (t > TT.to2 - .05 && t < TT.to2 + .6) sub = '—No.';
    if (t > TT.ba2 - .05 && t < TT.ba2 + .9) sub = '—Ahora <b>sí</b>.';
    var cz = kf(k, [[0, 1.06], [TT.to2 - TT.H - .2, 1.12], [TT.to2 - TT.H + .1, 1.3]]), cx = kf(k, [[0, 540], [TT.to2 - TT.H + .1, 640]]), cy = kf(k, [[0, 1060], [TT.to2 - TT.H + .1, 1100]]);
    return { q: cam(cx, cy, cz, q), sub: sub };
  }
  // Tomi detrás de la barra con delantal; la fila lo huele a él
  var kk = t - TT.ba2 - .6;
  var tom2 = { t: t, x: 540, y: 1500, sc: 1.05, blink: parpado(t, .2), bocaT: 'sonrisa', ceja: .8, parp: .3, delantal: true, manoL: [-150, -330], manoR: [150, -330], bendL: -1, bendR: 1 };
  var fila = '';
  var sty = [VECI, COMP1, SENOR, COMP3];
  for (var i = 0; i < 4; i++) { var dx = [-300, -100, 120, 330][i]; fila += persona(sty[i], { t: t, x: 540 + dx, y: 1900 + (i % 2) * 30, sc: .85, lean: (dx < 0 ? 6 : -6), hr: dx < 0 ? 8 : -8, fx: dx < 0 ? 16 : -16, px: dx < 0 ? 9 : -9, sniff: Math.abs(Math.sin(kk * 14 + i)) * .8, happy: 1, blink: 0 }); }
  q += '<g filter="url(#sh)">' + persona(TOMI, tom2) + '</g>' + mostrador() + '<g filter="url(#sh)">' + fila + '</g>';
  for (var j = 0; j < 4; j++) { var dxj = [-300, -100, 120, 330][j]; q += humo(arcoHumo(540 + (dxj < 0 ? -60 : 60), 1560 - 500, 540 + dxj - (dxj < 0 ? -40 : 40), 1800 + (j % 2) * 30 - .9 * 640, t, j, 80), cl(kk / .5, 0, 1), t, 'hf2' + j, .7, .85, .5, 1, .6); }
  return { q: cam(540, 1200, 1.05, q), sub: '' };
}
function escI(t) {
  var sub = '';
  if (t > TT.n6 - .05 && t < TT.n6 + 4.3) sub = '<b>Khamrah Qahwa</b>. El mismo Khamrah… con <b>café</b> recién tostado.';
  return { q: heroe(t, TT.I, 'qahwa'), sub: sub };
}
function escJ(t) {
  var k = t - TT.J, sub = '', q;
  if (k < 1.9) q = cam(540, 1000, 1.0 + k * .04, estanteNoche(t, TT.J));
  else {
    // Tomi de noche con el frasco oscuro: lo mira y traga saliva
    var kk = k - 1.9;
    q = estanteNoche(t, TT.J).replace(/<g transform="translate\(540 [\d.]+\) scale\(2.6\)">[\s\S]*$/, '');
    var hd = [-70, -476];
    var st = { t: t, x: 540, y: 2250, sc: 2.2, manoL: hd, fijaL: [30, 92], manoR: [114, -262], blink: parpado(t, .4), px: -8, py: -6, ceja: .5, cejaT: .5, abiertos: .6, bocaT: 'tensa', hy: (kk > .9 && kk < 1.4) ? Math.sin((kk - .9) * 20) * 4 : 0 };
    var bx = 540 + hd[0] * 2.2, by = 2250 + hd[1] * 2.2;
    q = cam(540, 1000, 1.03, q + '<g filter="url(#sh)">' + persona(TOMI, st) + G('translate(' + f2(bx + 6) + ' ' + f2(by - 8) + ') rotate(16) scale(1.2)', frasco('dukhan')) + '</g>' + Rf(0, 0, 1080, 1920, 0, '#1e2342', .35));
    var tk = eback(cl((kk - .9) / .4, 0, 1));
    q += G('translate(540 300) scale(' + f2(tk) + ')', TX('¿Vos cuál usarías?', 0, 0, 84, '#fff', ' text-anchor="middle" stroke="' + INK + '" stroke-width="14" paint-order="stroke" stroke-linejoin="round"') + TX('¿Khamrah o Qahwa?', 0, 100, 70, '#ffd45c', ' text-anchor="middle" stroke="' + INK + '" stroke-width="12" paint-order="stroke" stroke-linejoin="round"'));
  }
  if (t > TT.n7 - .05 && t < TT.n7 + 3.6) sub = t < TT.n7 + 1.6 ? 'Le quedaban <b>tres</b> más.' : 'Y uno… era <b>peligroso</b>.';
  return { q: q, sub: sub };
}
function escK(t) {
  var k = t - TT.K, q = Rf(0, 0, 1080, 1920, 0, '#f6efe0');
  for (var i = 0; i < 12; i++) q += Ef(hash(i) * 1080, hash(i + 4) * 1920, 140, 140, '#efe2c6', .6);
  q += humoSube(540, 1300, t, cl(k / .7, 0, 1), 'hk1', 900, 2.6);
  var s = eback(cl((k - .1) / .6, 0, 1));
  q += Ef(540, 1180, 260, 36, '#000', .2, ' filter="url(#bl14)"');
  q += G('translate(540 860) scale(' + f2(s) + ')', '<image href="belle-b.png" x="-260" y="-260" width="520" height="520"/>' + '<rect x="-260" y="-260" width="520" height="520" rx="70" fill="none" stroke="' + INK + '" stroke-width="10"/>');
  q += chispas(540, 860, t, 18, 380, 5, 1);
  var tk = eout(cl((k - .6) / .5, 0, 1));
  q += '<g opacity="' + f2(tk) + '">' + TX('distribuidorabelle.com', 540, 1330, 76, INK, ' text-anchor="middle"') + '</g>';
  var sub = (t > TT.n8 - .05 && t < TT.n8 + 2.7) ? 'Los encontrás en <b>distribuidorabelle.com</b>' : '';
  return { q: q, sub: sub };
}

// ---------- director ----------
var CORTES = [T.corte, TT.C, TT.D, TT.E, TT.F, TT.G, TT.H, TT.I, TT.J, TT.K];
function render(t) {
  CLIPN = 0;
  var r;
  if (t < TT.C) r = escA(t);
  else if (t < TT.D) r = escC(t);
  else if (t < TT.E) r = escD(t);
  else if (t < TT.F) r = escE(t);
  else if (t < TT.G) r = escF(t);
  else if (t < TT.H) r = escG(t);
  else if (t < TT.I) r = escH(t);
  else if (t < TT.J) r = escI(t);
  else if (t < TT.K) r = escJ(t);
  else r = escK(t);
  var q = defsGlobales(t) + r.q;
  // barrido en cada corte (salvo el primero, que ya lo hace la escena A)
  for (var i = 1; i < CORTES.length; i++) {
    var wp = (t - CORTES[i]) / .16;
    if (wp > -1 && wp < 1) { var dxw = wp < 0 ? -Math.pow(1 + wp, 3) * 700 : Math.pow(1 - wp, 3) * 700; var bw = 60 * (1 - Math.abs(wp)); q = defsGlobales(t) + '<defs><filter id="whip2" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="' + f2(bw) + ' 0"/></filter></defs><g filter="url(#whip2)" transform="translate(' + f2(dxw) + ' 0)">' + r.q + '</g>'; }
  }
  q += Rf(0, 0, 1080, 1920, 0, 'url(#vig)');
  q += '<rect width="1080" height="1920" filter="url(#gr)" opacity=".06" style="mix-blend-mode:overlay"/>';
  document.getElementById('st').innerHTML = q;
  var el = document.getElementById('sub');
  el.innerHTML = r.sub || ''; el.style.opacity = r.sub ? 1 : 0;
}
window.render = render;
document.fonts.ready.then(function () { render(0); window.__ready = true; });
