// Efecto Khamrah · fondos: baño, pasillo del edificio, ascensor viejo con reja tijera.

function defsGlobales(t) {
  return '<defs>' +
    '<filter id="bl6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="bl14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>' +
    '<filter id="bl30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>' +
    '<filter id="humo" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="' + f2((0.016 + Math.sin(t * .55) * .004) * 1000) / 1000 + ' ' + f2((0.024 + Math.cos(t * .43) * .005) * 1000) / 1000 + '" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.6"/></filter>' +
    '<filter id="humo2" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="' + f2((0.011 + Math.sin(t * .3) * .002) * 1000) / 1000 + '" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="7"/></filter>' +
    '<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="12" dy="10" stdDeviation="10" flood-color="#2a1408" flood-opacity=".3"/></filter>' +
    '<filter id="gr" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="1" seed="' + Math.floor(t * 30) + '"/><feColorMatrix type="saturate" values="0"/></filter>' +
    '<filter id="papel" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="3" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0"/></filter>' +
    '<linearGradient id="ambar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4a24a" stop-opacity=".7"/><stop offset=".6" stop-color="#d8752a" stop-opacity="0"/><stop offset="1" stop-color="#9c4a12" stop-opacity=".6"/></linearGradient>' +
    '<radialGradient id="vig" cx=".5" cy=".46" r=".78"><stop offset=".58" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d0b1e" stop-opacity=".55"/></radialGradient>' +
    '<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2c4" stop-opacity=".9"/><stop offset=".4" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="vidrio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f3f4"/><stop offset=".5" stop-color="#c3dde0"/><stop offset="1" stop-color="#a9cdd2"/></linearGradient>' +
    '<linearGradient id="porc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6e8"/></linearGradient>' +
    '<linearGradient id="bronce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c66a"/><stop offset=".5" stop-color="#d8a043"/><stop offset="1" stop-color="#a8742a"/></linearGradient>' +
    '<linearGradient id="techoL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c4" stop-opacity=".55"/><stop offset=".55" stop-color="#fff2c4" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="aoPiso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
    '</defs>';
}

// vetas de madera dentro de un rectángulo
function vetas(x, y, w, h, col, seed, n) {
  var q = ''; n = n || 6;
  for (var i = 0; i < n; i++) {
    var xx = x + w * (i + .5) / n + (hash(seed + i) - .5) * w / n * .6;
    var a = (hash(seed + i * 3) - .5) * 14;
    q += Ln('M ' + f2(xx) + ' ' + f2(y + 8) + ' C ' + f2(xx + a) + ' ' + f2(y + h * .3) + ' ' + f2(xx - a) + ' ' + f2(y + h * .7) + ' ' + f2(xx + a * .5) + ' ' + f2(y + h - 8), col, 2.5, .5);
    if (hash(seed + i * 7) > .7) q += Ef(xx + a * .3, y + h * hash(seed + i * 11), 6, 12, col, .45);
  }
  return q;
}

// ====== BAÑO (la cámara es el espejo) ======
function banio(t) {
  var q = '<rect x="0" y="0" width="1080" height="1920" fill="#d6ece7"/>';
  // azulejos "subte" con bisel y brillo
  for (var y = 0, r = 0; y < 1500; y += 84, r++) for (var x = (r % 2) * -84; x < 1080; x += 168) {
    q += '<rect x="' + x + '" y="' + y + '" width="164" height="80" rx="10" fill="#cde7e0" stroke="#a9cfc5" stroke-width="4"/>' + Ln('M ' + (x + 12) + ' ' + (y + 12) + ' L ' + (x + 150) + ' ' + (y + 12), '#fff', 5, .55) + Ln('M ' + (x + 12) + ' ' + (y + 70) + ' L ' + (x + 150) + ' ' + (y + 70), '#9fc6bb', 4, .5);
  }
  // reflejo de luz sobre los azulejos
  q += Rf(0, 0, 1080, 1500, 0, 'url(#luzB)');
  // apliques de luz
  var apl = function (x) { return Ef(x, 250, 230, 230, 'url(#glow)', .8) + R(x - 40, 330, 80, 24, 8, 'url(#bronce)', 5) + R(x - 8, 262, 16, 72, 6, 'url(#bronce)', 4.5) + E(x, 230, 52, 56, '#fff8dc', 5) + Ef(x - 16, 212, 16, 20, '#fff', .9) + Ef(x + 12, 246, 22, 18, '#ffe39a', .6); };
  q += apl(170) + apl(910);
  // estante de vidrio con cosas
  q += Ef(220, 900, 200, 18, '#000', .12, ' filter="url(#bl6)"') + R(60, 860, 320, 20, 8, 'url(#vidrio)', 5) + R(80, 880, 14, 30, 4, '#c9c3b2', 4) + R(346, 880, 14, 30, 4, '#c9c3b2', 4);
  q += R(110, 770, 60, 90, 14, '#f2b93b', 5) + Rf(150, 778, 12, 74, 6, '#000', .12) + Ln('M 126 776 L 114 696 M 152 776 L 164 702', INK, 13) + Ln('M 126 776 L 114 696', '#79d3c3', 6) + Ln('M 152 776 L 164 702', '#f07a7a', 6);
  q += R(214, 736, 84, 124, 18, '#f07a7a', 5) + Rf(270, 744, 18, 110, 8, '#000', .12) + R(236, 712, 40, 30, 6, '#fff', 4.5) + Rf(226, 770, 40, 40, 6, '#fff', .5);
  q += R(318, 800, 40, 60, 10, '#79d3c3', 4.5) + R(328, 784, 20, 18, 4, '#fff', 4);
  // toallero y toalla con textura
  q += R(748, 760, 280, 16, 8, 'url(#bronce)', 5) + P('M 784 770 L 996 770 L 986 1090 Q 890 1112 794 1090 Z', '#f2b93b') + Pf('M 930 770 L 996 770 L 986 1090 Q 958 1098 930 1100 Z', '#c48f22', .8);
  for (var i = 0; i < 9; i++) q += Ln('M ' + (800 + i * 22) + ' 790 L ' + (802 + i * 22) + ' 1080', '#fff6dc', 2, .25);
  q += Ln('M 796 1030 Q 890 1050 984 1030 M 794 1050 Q 890 1070 982 1050', '#fff6dc', 7);
  // planta chiquita en la ventana
  q += R(760, 1160, 90, 80, 14, '#c8553d', 5) + P('M 805 1160 C 770 1100 760 1060 780 1040 C 800 1080 804 1120 805 1160 Z M 805 1160 C 840 1100 850 1060 830 1040 C 812 1080 806 1120 805 1160 Z', '#4fa36b', 5);
  q += '<g filter="url(#bl30)">'; for (var v = 0; v < 7; v++) { var vk = ((t * .12 + v / 7) % 1); q += Ef(80 + hash(v) * 920, 1500 - vk * 1300, 90 + vk * 80, 70 + vk * 60, '#fff', f2(.22 * Math.sin(vk * Math.PI))); } q += '</g>';
  // pared inferior (mesada)
  q += Rf(0, 1500, 1080, 420, 0, '#bfdcd5');
  return q;
}
function banioAdelante(t) {
  // pileta de loza + grifería (adelante de Tomi)
  var q = '';
  q += Ef(540, 1560, 520, 40, '#000', .2, ' filter="url(#bl14)"');
  q += P('M -20 1520 L 1100 1520 L 1100 1920 L -20 1920 Z', '#e9e1d2') + Pf('M -20 1520 L 1100 1520 L 1100 1548 L -20 1548 Z', '#fff', .6);
  for (var i = 0; i < 7; i++) q += Ln('M ' + (60 + i * 160) + ' 1560 Q ' + (100 + i * 160) + ' 1600 ' + (70 + i * 160) + ' 1680', '#d6ccba', 3, .7);
  q += P('M 250 1500 Q 250 1470 280 1470 L 800 1470 Q 830 1470 830 1500 L 810 1580 Q 800 1610 770 1610 L 310 1610 Q 280 1610 270 1580 Z', 'url(#porc)') + Pf('M 300 1490 L 780 1490 Q 790 1500 780 1510 L 300 1510 Q 290 1500 300 1490 Z', '#c9d4d7', .9);
  q += R(510, 1400, 60, 80, 12, 'url(#bronce)', 5) + P('M 520 1410 L 520 1360 Q 520 1330 550 1330 L 640 1330 Q 660 1330 660 1350 L 660 1372 L 630 1372 L 630 1362 L 560 1362 L 560 1410 Z', 'url(#bronce)') + Ln('M 532 1350 L 620 1346', '#fff', 5, .6);
  q += E(460, 1450, 22, 16, '#f6f2ea', 5) + E(620, 1450, 22, 16, '#f6f2ea', 5);
  return q;
}
function marcoEspejo(t) {
  // el borde del espejo + vapor en las esquinas
  var q = '';
  q += '<g filter="url(#bl30)" opacity=".55">' + Ef(0, 0, 260, 220, '#fff') + Ef(1080, 0, 240, 200, '#fff') + Ef(0, 1920, 300, 260, '#fff') + Ef(1080, 1920, 300, 260, '#fff') + '</g>';
  q += '<path d="M -20 -20 L 1100 -20 L 1100 1940 L -20 1940 Z M 26 26 L 26 1894 L 1054 1894 L 1054 26 Z" fill="#c98a3d" fill-rule="evenodd" stroke="' + INK + '" stroke-width="6"/>';
  q += '<path d="M 26 26 L 1054 26 L 1054 1894 L 26 1894 Z" fill="none" stroke="#f4cd7a" stroke-width="5"/>';
  q += Ln('M 120 60 L 60 160 M 170 60 L 70 230', '#fff', 10, .35);
  return q;
}

// ====== PASILLO + ASCENSOR VIEJO ======
var CAB = { X0: 120, X1: 960, Y0: 400, Y1: 1660, bx0: 260, bx1: 820, by0: 520, by1: 1430 };
function pasillo(t) {
  var q = '<rect x="0" y="0" width="1080" height="1920" fill="#f0e2c4"/>';
  // empapelado con dibujo suave
  for (var x = 0; x < 1080; x += 120) q += Rf(x, 0, 60, 1300, 0, '#e8d5b0', .7);
  for (var y = 60; y < 1300; y += 140) for (var x2 = 30; x2 < 1080; x2 += 120) q += Pf('M ' + (x2 + 30) + ' ' + (y - 14) + ' L ' + (x2 + 40) + ' ' + y + ' L ' + (x2 + 30) + ' ' + (y + 14) + ' L ' + (x2 + 20) + ' ' + y + ' Z', '#dcc49a', .7);
  // zócalo de madera
  q += Rf(-10, 1280, 1100, 640, 0, '#7a4a28') + Ln('M -10 1280 L 1090 1280', INK, 6) + R(-10, 1268, 1100, 26, 4, '#a8693a', 6);
  for (var j = -60; j < 1080; j += 190) q += R(j, 1330, 150, 300, 10, '#8a5530', 5) + vetas(j, 1330, 150, 300, '#6a3d1f', j, 4);
  // apliques de pared
  var apl = function (x) { return Ef(x, 640, 180, 180, 'url(#glow)', .65) + R(x - 12, 650, 24, 90, 8, 'url(#bronce)', 5) + P('M ' + (x - 46) + ' 650 Q ' + x + ' 560 ' + (x + 46) + ' 650 Z', '#fff2c4') + Ef(x, 640, 24, 10, '#fff', .9); };
  q += apl(50) + apl(1030);
  // botonera de llamada
  q += R(990, 860, 60, 130, 12, 'url(#bronce)', 5) + E(1020, 896, 14, 14, '#ffe07a', 4.5) + E(1020, 950, 14, 14, '#f3eee0', 4.5) + Pf('M 1013 900 L 1020 888 L 1027 900 Z', INK) + Pf('M 1013 946 L 1020 958 L 1027 946 Z', INK);
  // placa del piso
  q += R(-10, 860, 70, 100, 10, '#2a2a3a', 5) + TX('PB', 4, 925, 40, '#f4cd7a');
  return q;
}
function pisoPasillo(t) {
  // baldosas blanco y negro en perspectiva, delante del ascensor
  var q = '', y0 = 1660, y1 = 1940;
  q += Rf(-20, y0, 1120, y1 - y0, 0, '#ece6da');
  for (var r = 0; r < 4; r++) {
    var ya = lerp(y0, y1, Math.pow(r / 4, 1.2)), yb = lerp(y0, y1, Math.pow((r + 1) / 4, 1.2));
    for (var c = -8; c < 9; c++) {
      if ((r + c) % 2) continue;
      var w0 = lerp(120, 200, r / 4), w1 = lerp(120, 200, (r + 1) / 4);
      q += Pf('M ' + f2(540 + c * w0) + ' ' + f2(ya) + ' L ' + f2(540 + (c + 1) * w0) + ' ' + f2(ya) + ' L ' + f2(540 + (c + 1) * w1) + ' ' + f2(yb) + ' L ' + f2(540 + c * w1) + ' ' + f2(yb) + ' Z', '#2e2a36');
    }
  }
  q += Rf(-20, y0, 1120, 80, 0, 'url(#aoPiso)');
  return q;
}
function interior(t, g, enViaje) {
  var X0 = g.X0, X1 = g.X1, Y0 = g.Y0, Y1 = g.Y1, bx0 = g.bx0, bx1 = g.bx1, by0 = g.by0, by1 = g.by1, q = '';
  // techo con plafón
  q += P('M ' + X0 + ' ' + Y0 + ' L ' + X1 + ' ' + Y0 + ' L ' + bx1 + ' ' + by0 + ' L ' + bx0 + ' ' + by0 + ' Z', '#7e4722');
  q += P('M 400 ' + (Y0 + 26) + ' L 680 ' + (Y0 + 26) + ' L 650 ' + (by0 - 20) + ' L 430 ' + (by0 - 20) + ' Z', '#fff6d6', 4) + Ln('M 470 ' + (Y0 + 30) + ' L 460 ' + (by0 - 22) + ' M 540 ' + (Y0 + 30) + ' L 540 ' + (by0 - 22) + ' M 610 ' + (Y0 + 30) + ' L 620 ' + (by0 - 22), '#e9d9a6', 4);
  // paredes laterales con paneles y vetas
  q += P('M ' + X0 + ' ' + Y0 + ' L ' + bx0 + ' ' + by0 + ' L ' + bx0 + ' ' + by1 + ' L ' + X0 + ' ' + Y1 + ' Z', '#8d5027');
  q += P('M ' + X1 + ' ' + Y0 + ' L ' + bx1 + ' ' + by0 + ' L ' + bx1 + ' ' + by1 + ' L ' + X1 + ' ' + Y1 + ' Z', '#8d5027');
  var pl = function (a, b, s) { return P('M ' + a + ' ' + (Y0 + 120) + ' L ' + b + ' ' + (by0 + 60) + ' L ' + b + ' ' + (by1 - 60) + ' L ' + a + ' ' + (Y1 - 140) + ' Z', '#9c5b2e', 4); };
  q += pl(X0 + 30, bx0 - 30) + pl(X1 - 30, bx1 + 30);
  // botonera interior + display
  q += P('M 868 760 L 920 740 L 920 1080 L 868 1080 Z', 'url(#bronce)', 4.5) + R(874, 770, 40, 40, 6, '#1d1a3a', 4) + TX(enViaje ? '3' : 'PB', enViaje ? 886 : 878, 802, 26, '#ff9d4d');
  for (var b = 0; b < 4; b++) q += E(894, 846 + b * 54, 12, 14, (enViaje && b == 1) ? '#ffe07a' : '#f3eee0', 4) + TX(['4', '3', '2', '1'][b], 889, 852 + b * 54, 16, INK);
  // pared del fondo: paneles con vetas
  q += P('M ' + bx0 + ' ' + by0 + ' L ' + bx1 + ' ' + by0 + ' L ' + bx1 + ' ' + by1 + ' L ' + bx0 + ' ' + by1 + ' Z', '#b06a36');
  var pw = (bx1 - bx0) / 3;
  for (var k = 0; k < 3; k++) {
    var px0 = bx0 + k * pw + 18, pww = pw - 36;
    q += R(px0, by0 + 30, pww, by1 - by0 - 330, 12, '#c27a43', 4.5) + vetas(px0, by0 + 30, pww, by1 - by0 - 330, '#9a5a2a', k * 13, 3);
    q += R(px0, by1 - 260, pww, 220, 12, '#c27a43', 4.5) + vetas(px0, by1 - 260, pww, 220, '#9a5a2a', k * 17 + 5, 3);
  }
  // espejo con reflejo del plafón
  q += R(400, 590, 280, 340, 18, 'url(#vidrio)', 5);
  q += '<clipPath id="espC"><rect x="404" y="594" width="272" height="332" rx="16"/></clipPath><g clip-path="url(#espC)"><g filter="url(#bl14)" opacity=".55">' + Ef(470, 900, 50, 60, '#7a4423') + Ef(545, 880, 46, 56, '#3b2618') + Ef(545, 960, 70, 60, '#e8b43a') + Ef(625, 890, 44, 50, '#d8d4cc') + Ef(470, 980, 70, 60, '#d9b98a') + Ef(625, 975, 70, 60, '#7a5236') + Ef(540, 640, 120, 26, '#fff6d6') + '</g></g>';
  q += Rf(430, 600, 220, 30, 6, '#fff', .3) + Ln('M 420 660 L 480 610 M 430 720 L 540 620', '#fff', 10, .6);
  // chapa de capacidad
  q += R(300, 960, 90, 46, 6, '#e9d9a6', 4) + TX('4 PERS.', 308, 980, 16, INK) + TX('300 KG', 312, 998, 16, INK);
  // pasamanos
  q += R(bx0 - 4, 1070, bx1 - bx0 + 8, 20, 10, 'url(#bronce)', 5) + R(bx0 + 20, 1088, 16, 30, 4, 'url(#bronce)', 4) + R(bx1 - 36, 1088, 16, 30, 4, 'url(#bronce)', 4);
  // piso de goma con tachas
  q += P('M ' + bx0 + ' ' + by1 + ' L ' + bx1 + ' ' + by1 + ' L ' + X1 + ' ' + Y1 + ' L ' + X0 + ' ' + Y1 + ' Z', '#3a2f3f');
  for (var f = 1; f < 7; f++) { var fy = lerp(by1, Y1, Math.pow(f / 7, 1.15)); for (var c = 0; c < 12; c++) { var fx = lerp(lerp(bx0, X0, f / 7), lerp(bx1, X1, f / 7), (c + .5) / 12); q += Ef(fx, fy, 4 + f, 2 + f * .5, '#51445a'); } }
  // oclusión: rincones y unión piso-pared
  q += Pf('M ' + bx0 + ' ' + by1 + ' L ' + bx1 + ' ' + by1 + ' L ' + (bx1 + 20) + ' ' + (by1 + 40) + ' L ' + (bx0 - 20) + ' ' + (by1 + 40) + ' Z', '#000', .25);
  q += Ln('M ' + bx0 + ' ' + by0 + ' L ' + bx0 + ' ' + by1 + ' M ' + bx1 + ' ' + by0 + ' L ' + bx1 + ' ' + by1, '#2a1408', 18, .18);
  // luz del plafón
  q += Pf('M 400 ' + (by0 - 20) + ' L 680 ' + (by0 - 20) + ' L ' + (X1 + 40) + ' ' + Y1 + ' L ' + (X0 - 40) + ' ' + Y1 + ' Z', 'url(#techoL)', f2((.55 + noise(t * 9) * .03) * 100) / 100);
  for (var p = 0; p < 26; p++) { var px = 420 + hash(p) * 240 + Math.sin(t * .6 + p) * 30 + (hash(p + 5) - .5) * (by0) * .3, py = by0 + ((hash(p + 9) * 900 + t * (12 + hash(p) * 18)) % 900); var sp = (py - by0) / 900; px = 540 + (px - 540) * (1 + sp * 1.4); q += Ef(px, py, 2.2, 2.2, '#fff4cc', f2(.5 * Math.sin(sp * Math.PI))); }
  return q;
}
// reja tijera de bronce: k = 1 cerrada, 0 plegada a la izquierda
function reja(X0, X1, Y0, Y1, k) {
  var W = (X1 - X0) * lerp(.07, 1, k), n = 9, q = '';
  var xs = []; for (var i = 0; i <= n; i++) xs.push(X0 + W * i / n);
  var niveles = 4, h = (Y1 - Y0) / niveles;
  var tij = '';
  for (var lv = 0; lv < niveles; lv++) { var ya = Y0 + lv * h, yb = ya + h; for (var i2 = 0; i2 < n; i2++) tij += 'M ' + f2(xs[i2]) + ' ' + f2(ya) + ' L ' + f2(xs[i2 + 1]) + ' ' + f2(yb) + ' M ' + f2(xs[i2 + 1]) + ' ' + f2(ya) + ' L ' + f2(xs[i2]) + ' ' + f2(yb) + ' '; }
  q += Ln(tij, INK, 11) + Ln(tij, '#d8a043', 5);
  var vs = ''; for (var j = 0; j <= n; j++) vs += 'M ' + f2(xs[j]) + ' ' + Y0 + ' L ' + f2(xs[j]) + ' ' + Y1 + ' ';
  q += Ln(vs, INK, 15) + Ln(vs, '#e6b552', 8) + Ln(vs.replace(/M ([\d.]+)/g, function (m, a) { return 'M ' + f2(+a - 2); }), '#fff3c4', 2, .6);
  q += R(X0 - 6, Y0 - 16, W + 12, 22, 6, 'url(#bronce)', 5) + R(X0 - 6, Y1 - 6, W + 12, 22, 6, 'url(#bronce)', 5);
  // manija
  q += R(X0 + W - 22, (Y0 + Y1) / 2 - 50, 26, 100, 10, 'url(#bronce)', 5);
  return q;
}
function marcoAscensor(X0, X1, Y0, Y1) {
  var q = '';
  q += '<path d="M ' + (X0 - 34) + ' ' + (Y1 + 10) + ' L ' + (X0 - 34) + ' ' + (Y0 - 34) + ' L ' + (X1 + 34) + ' ' + (Y0 - 34) + ' L ' + (X1 + 34) + ' ' + (Y1 + 10) + ' L ' + X1 + ' ' + (Y1 + 10) + ' L ' + X1 + ' ' + Y0 + ' L ' + X0 + ' ' + Y0 + ' L ' + X0 + ' ' + (Y1 + 10) + ' Z" fill="url(#bronce)" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>';
  q += Ln('M ' + (X0 - 18) + ' ' + Y1 + ' L ' + (X0 - 18) + ' ' + (Y0 - 18) + ' L ' + (X1 + 18) + ' ' + (Y0 - 18) + ' L ' + (X1 + 18) + ' ' + Y1, '#fff1c0', 5, .7);
  q += R(X0 - 46, Y1, X1 - X0 + 92, 28, 6, '#b9853a', 6);
  return q;
}
function indicador(cx, cy, ang) {
  return G('translate(' + cx + ' ' + cy + ')', Ef(0, -40, 190, 120, 'url(#glow)', .4) + P('M -140 0 A 140 140 0 0 1 140 0 Z', '#f6e3a8') + R(-150, -4, 300, 22, 6, 'url(#bronce)', 5) +
    G('rotate(' + f2(ang) + ')', Ln('M 0 0 L 0 -110', INK, 10) + Ln('M 0 0 L 0 -110', '#c8342c', 4)) + E(0, 0, 15, 15, 'url(#bronce)', 5) +
    TX('PB', -118, -22, 30, INK) + TX('1', -70, -82, 32, INK) + TX('2', -10, -106, 32, INK) + TX('3', 48, -82, 32, INK) + TX('4', 94, -26, 32, INK));
}
