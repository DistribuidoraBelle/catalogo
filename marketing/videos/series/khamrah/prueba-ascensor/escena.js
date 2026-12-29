// Efecto Khamrah · escena del ascensor (versión 2). Línea de tiempo y cámaras.
var TOMI = { pelo: 'tomi', pc: '#3b2618', piel: '#e7b48c', pielS: '#cf946c', top: '#e8b43a', topS: '#c48f22', pant: '#2d3550', pantS: '#222842', zap: '#fbfbf8', zapS: '#d9d3c4', ropa: 'buzo', barba: 1, ceja: '#3b2618', fase: 0 };
var VECI = { pelo: 'bob', pc: '#7a4423', piel: '#f0c39e', pielS: '#d9a07c', top: '#d9b98a', topS: '#b8955f', pant: '#5b3a2a', zap: '#6b3a1f', ropa: 'tapado', pollera: '#6e4a36', medias: '#c99a7c', bufanda: '#c8342c', cartera: '#8a3b22', aros: 1, ceja: '#5a3218', cejaW: 6, fase: 1.3 };
var SENOR = { pelo: 'pelado', pc: '#d8d4cc', piel: '#e9b48e', pielS: '#cf916b', top: '#7a5236', topS: '#5e3c25', pant: '#5e3c25', pantS: '#4a2e1c', zap: '#3a2414', ropa: 'saco', lentes: 1, bigote: 1, nariz: 1.35, ceja: '#d8d4cc', cejaW: 9, fase: 2.1 };
var CHICA = { pelo: 'chica', pc: '#262233', piel: '#d9a37b', pielS: '#bf8660', top: '#6f7b45', topS: '#566034', pant: '#4a6fa5', pantS: '#3b5a87', zap: '#f4f1e8', zapS: '#c9c3b2', ropa: 'campera', auris: 1, ceja: '#262233', cejaW: 6, fase: .7 };
var NENE = { pelo: 'nene', pc: '#7a4a28', piel: '#f2c7a2', pielS: '#dba580', top: '#2f3f75', topS: '#22305c', pant: '#6d6f78', zap: '#2b2b33', ropa: 'uniforme', mochila: '#d23a3a', nene: 1, cabezaEsc: 1.32, ceja: '#7a4a28', cejaW: 7, fase: 3.3 };

var T = { n1: .2, n2: 1.55, vec: 6.95, sen: 8.55, nen: 10.75, fin: 13.8, corte: 3.1, corte2: 5.85, snap: 6.55, arriba: 11.85 };
// posiciones en el ascensor (mundo)
var POS = { veci: [300, 1500, .8], senor: [770, 1500, .82], chica: [905, 1525, .8], nene: [370, 1648, .62], tomi: [545, 1625, .86] };

function parpado(t, sem) { var p = (t + sem) % (3.1 + hash(Math.floor((t + sem) / 3.1) + sem) * 1.6); return p < .13 ? Math.sin(p / .13 * Math.PI) : 0; }
function nariz(c, cab) { var p = POS[c]; var hy = c == 'nene' ? -656 : -640; return [p[0], p[1] + hy * p[2]]; }
// giro con anticipación y rebote
function giro(t, d) { var a = T.snap + d; if (t < a - .12) return 0; if (t < a) return lerp(0, -.14, esin((t - (a - .12)) / .12)); return lerp(-.14, 1, eback((t - a) / .2)); }

function render(t) {
  CLIPN = 0;
  var q = defsGlobales(t) + '<defs><linearGradient id="banda" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c8" stop-opacity="0"/><stop offset=".45" stop-color="#fff1c8" stop-opacity=".2"/><stop offset=".6" stop-color="#fff1c8" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><radialGradient id="luzB" cx=".5" cy=".18" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
  var sub = '';
  var hand = 0;
  if (t < T.corte) {
    // ================= BAÑO =================
    var cz = lerp(1.0, 1.07, esin(t / T.corte));
    var arm = kf(t, [[0, 0], [.26, 1], [1.2, 1], [1.6, 2], [2.45, 2], [2.85, 3]]);
    var hd = arm <= 1 ? [lerp(-116, -70, arm), lerp(-262, -476, arm)] : arm <= 2 ? [lerp(-70, -84, arm - 1), lerp(-476, -420, arm - 1)] : [lerp(-84, -116, arm - 2), lerp(-420, -262, arm - 2)];
    var sm = kf(t, [[0, 0], [.5, 0], [.8, 1]]);
    var gu = kf(t, [[1.75, 0], [1.85, 1], [2.25, 1], [2.35, 0]]);
    var st = { t: t, x: 540, y: 2250, sc: 2.2, manoL: hd, manoR: [114 + Math.sin(t * 2) * 2, -262], fijaL: (arm > .02 && arm < 2.98) ? (arm <= 2 ? [lerp(8, 30, Math.min(arm, 1)) - (arm > 1 ? (arm - 1) * 6 : 0), lerp(132, 92, Math.min(arm, 1))] : [lerp(24, 8, arm - 2), lerp(92, 132, arm - 2)]) : null,
      blink: parpado(t, .4), guino: gu, parp: kf(t, [[1.05, 0], [1.25, .45], [2.5, .45], [2.8, 0]]), happy: t > .42 && t < 1.1 ? 1 : 0, ceja: sm * .8 + gu * .4, cejaT: sm * .5, bocaT: t > .45 ? 'sonrisa' : '',
      hr: kf(t, [[0, 0], [.4, 5], [1.1, 5], [1.6, 0], [1.75, -4], [2.4, -4], [2.7, 0]]), fx: kf(t, [[0, 0], [.4, 12], [1.1, 12], [1.6, 0]]), hy: kf(t, [[1.6, 0], [1.8, 8], [2.4, 8], [2.7, 0]]),
      peloRes: resorte(t, .38, -6, 24, 6), bob: Math.sin(t * 2.4) * 2.5, lean: Math.sin(t * 1.2) * .5 };
    var bx = 540 + hd[0] * 2.2, by = 2250 + hd[1] * 2.2;
    var rotF = arm <= 1 ? lerp(0, 16, arm) : arm <= 2 ? lerp(16, 0, arm - 1) : 0;
    var fr = G('translate(' + f2(bx + 6) + ' ' + f2(by - 8) + ') rotate(' + f2(rotF) + ') scale(1.2)', khamrah());
    var esc = banio(t);
    // humo del spray: sale del pico hacia el cuello y después sube como estela
    var tob = [bx + 30, by - 182], cuello = [540 - 30, 2250 - 590 * 2.2];
    var spr = '', atras = '';
    if (t > .34) {
      var ks = cl((t - .34) / .35, 0, 1);
      var nube = '<g filter="url(#bl6)">'; for (var i = 0; i < 18; i++) { var kk = cl((t - .34 - i * .012) / .9, 0, 1); var a = -.5 + hash(i) * .9, r = 20 + kk * (120 + hash(i + 9) * 120); nube += '<circle cx="' + f2(tob[0] + 40 + Math.cos(a) * r) + '" cy="' + f2(tob[1] + Math.sin(a) * r * .6 - kk * 40) + '" r="' + f2((8 + hash(i + 3) * 16) * (1 + kk)) + '" fill="#fff4d2" opacity="' + f2(.75 * (1 - kk)) + '"/>'; } nube += '</g>';
      spr += nube;
      spr += humo([[tob[0], tob[1]], [tob[0] + 70, tob[1] - 30], [cuello[0] + 120, cuello[1] - 10], [cuello[0] + 40, cuello[1] - 30]], ks, t, 'hs1', .7);
      atras += humoSube(540 + 230, cuello[1] + 60, t, cl((t - .6) / 1.2, 0, 1), 'hs2', 760, 2.2);
      atras += humoSube(540 - 250, cuello[1] + 80, t + 1.3, cl((t - .8) / 1.2, 0, 1), 'hs3', 680, 1.9);
      spr += chispas(cuello[0] + 60, cuello[1] - 200, t, 12, 200, 1, .9);
    }
    var tomi = persona(TOMI, st);
    q += G('translate(540 1000) scale(' + f2(cz * 1000) / 1000 + ') translate(-540 -1000)', esc + atras + '<g filter="url(#sh)">' + tomi + fr + '</g>' + spr + banioAdelante(t) + ono('¡PSSST!', 800, 560, cl((t - .36) / .8, 0, 1), 8, '#ffd45c'));
    q += marcoEspejo(t);
  } else {
    // ================= ASCENSOR =================
    var dentro = t >= T.corte2;
    var g = dentro ? { X0: -80, X1: 1160, Y0: 230, Y1: 1920, bx0: 260, bx1: 820, by0: 520, by1: 1430 } : CAB;
    var rej = dentro ? 1 : kf(t, [[T.corte, 1], [T.corte + .08, 1], [T.corte + .75, 0], [5.15, 0], [5.72, 1]]);
    var viaje = t > 6.0;
    // cámara (con un pulso de mano)
    var cs, cx, cy;
    if (!dentro) { cs = lerp(1, 1.05, esin((t - T.corte) / (T.corte2 - T.corte))); cx = 540; cy = 1000; }
    else {
      cs = kf(t, [[T.corte2, 1.3], [T.snap - .1, 1.34], [T.vec, 1.36], [T.vec + .35, 1.42], [T.arriba - .1, 1.42], [T.arriba + .5, 1.7], [T.fin, 1.78]]);
      cx = kf(t, [[T.corte2, 540], [T.vec, 540], [T.vec + .35, 440], [T.sen - .15, 440], [T.sen + .25, 640], [T.nen - .15, 640], [T.nen + .25, 450], [T.arriba - .1, 450], [T.arriba + .5, 545]]);
      cy = kf(t, [[T.corte2, 1180], [T.vec + .35, 1130], [T.nen - .15, 1130], [T.nen + .25, 1230], [T.arriba - .1, 1230], [T.arriba + .5, 1090]]);
    }
    cx += noise(t * .7) * 2.5; cy += noise(t * .6 + 3) * 2.5;
    var arr = dentro ? resorte(t, 5.98, 8, 30, 6) : 0; // sacudón al arrancar
    var shake = (t > T.snap && t < T.snap + .3) ? Math.sin(t * 80) * 6 * (1 - (t - T.snap) / .3) : 0;
    var esc = '';
    if (!dentro) esc += pasillo(t) + indicador(540, 300, -70);
    esc += '<clipPath id="cabC"><rect x="' + g.X0 + '" y="' + g.Y0 + '" width="' + (g.X1 - g.X0) + '" height="' + (g.Y1 - g.Y0) + '"/></clipPath><g clip-path="url(#cabC)">' + interior(t, g, dentro);
    // ---- personajes ----
    var tw = kf(t, [[3.75, 0], [4.95, 1]], function (k) { return k; });
    var tx = lerp(1250, POS.tomi[0], eout(tw)), walking = t > 3.75 && t < 5.0;
    var ph = t * 13;
    var tomS = { t: t, x: tx, y: POS.tomi[1], sc: POS.tomi[2], paso: walking ? ph : 0, bob: walking ? -Math.abs(Math.sin(ph)) * 16 : Math.sin(t * 2.4) * 2, blink: parpado(t, 1.1), lean: walking ? -4 + Math.sin(ph) * 1.5 : Math.sin(t * 1.1) * .4,
      px: kf(t, [[4.8, -8], [5.2, 0]]), manoL: walking ? [-114 + Math.sin(ph) * 16, -262 - Math.abs(Math.cos(ph)) * 10] : [-114, -262], manoR: walking ? [114 + Math.sin(ph) * 16, -262 - Math.abs(Math.sin(ph)) * 10] : [114, -262], bocaT: '' };
    if (t > T.snap) { var ab = kf(t, [[T.snap, 0], [T.snap + .12, 1], [T.snap + 1.4, .45]]); tomS.abiertos = ab; tomS.bocaT = 'tensa'; tomS.ceja = .3; var enc = kf(t, [[T.snap, 0], [T.snap + .25, 1]], eback); tomS.hy = 4 + 10 * enc; tomS.manoL = [lerp(-114, -34, enc), lerp(-262, -306, enc)]; tomS.manoR = [lerp(114, 34, enc), lerp(-262, -310, enc)]; }
    if (t > T.arriba) { var up = kf(t, [[T.arriba, 0], [T.arriba + .3, 1]]); tomS.py = -10 * up; tomS.px = 3 * up; tomS.hr = -4 * up; tomS.abiertos = 0; tomS.ceja = .6 * up; tomS.cejaT = -.8 * up + resorte(t, T.arriba + .6, .4, 30, 5); }
    var mk = function (c, d, dir, extra) {
      var p = POS[c], sn = giro(t, d), hs = resorte(t, T.snap + d + .08, -dir * 11, 26, 7);
      var s = { t: t, x: p[0], y: p[1], sc: p[2], blink: parpado(t, d * 9 + p[0] / 300), hr: lerp(-dir * 2, dir * 10, sn), hx: lerp(0, dir * 11, sn), fx: lerp(-dir * 5, dir * 18, sn), px: lerp(-dir * 3, dir * 9, sn), py: lerp(2, -2, sn), lean: lerp(0, dir * 5, sn) + Math.sin(t * 1.1 + d * 9) * .5, peloRes: hs, bob: Math.sin(t * 2.4 + d * 5) * 2 };
      var a0 = T.snap + d + .22;
      s.sniff = t > a0 && t < a0 + .9 ? Math.abs(Math.sin((t - a0) * 17)) * (1 - (t - a0) / .9) : 0;
      s.happy = t > a0 + .05 && t < a0 + .6 ? 1 : 0;
      for (var k in extra) s[k] = extra[k];
      s.ceja = (s.ceja || 0) + (s.boca || 0) * .5; s.hy = (s.hy || 0) + (s.boca || 0) * 5;
      return s;
    };
    var gv = kf(t, [[T.vec - .25, 0], [T.vec + .05, 1], [T.vec + 1.3, 1], [T.vec + 1.7, 0]]);
    var vecS = mk('veci', 0, 1, { boca: env('vec', T.vec, t), manoL: [-118, -262], manoR: [lerp(40, 8, gv), lerp(-380, -470, gv)], bendR: 1, ceja: t > T.vec ? .45 : 0, parp: t > T.snap + .9 ? .25 : 0 });
    var gn = kf(t, [[T.nen - .2, 0], [T.nen + .05, 1], [T.nen + 1.2, 1], [T.nen + 1.6, 0]], eback);
    var neS = mk('nene', .02, 1, { boca: env('nenk', T.nen, t), manoR: [lerp(98, 175, gn), lerp(-282, -560, gn)], dedoR: gn > .3 ? 1 : 0, ab: 0 });
    if (t > T.nen - .05 && t < T.nen + .55) neS.bob = -Math.sin((t - T.nen + .05) / .6 * Math.PI) * 44;
    var senS = mk('senor', .03, -1, { boca: env('sen6', T.sen, t) });
    var dio = kf(t, [[T.snap + .02, 0], [T.snap + .32, 1]], eback), dy0 = lerp(-560, -360, dio);
    var gs = kf(t, [[T.sen - .25, 0], [T.sen + .05, 1], [T.sen + 1.8, 1], [T.sen + 2.2, 0]], eback);
    senS.manoR = [150, dy0 + 90]; senS.manoL = [lerp(-150, -40, gs), lerp(dy0 + 90, -780, gs)]; senS.dedoL = gs > .4 ? 1 : 0; senS.bendL = -1;
    if (gs > 0) senS.ceja = .6 * gs; senS.parp = .3 * gs;
    senS.diario = G('translate(0 ' + f2(dy0 + 30 * gs) + ') rotate(' + f2(lerp(0, -8, dio) + 14 * gs) + ' 150 90)', R(-150, -10, 300, 200, 6, '#f4eedf', 5) + Pf('M -150 -10 L -150 190 L -128 190 L -128 -10 Z', '#000', .06) + Ln('M 0 -10 L 0 190', '#c9c1ad', 3) + TX('EL DIARIO', -132, 34, 34, INK, ' font-family="Georgia"') + Rf(-130, 54, 116, 80, 3, '#b9b2a2') + Ln('M 12 62 L 130 62 M 12 82 L 130 82 M 12 102 L 130 102 M 12 122 L 110 122 M -130 152 L 130 152 M -130 172 L 90 172', '#9d978a', 6));
    var chS = mk('chica', .05, -1, { manoL: [-34, -400], manoR: [26, -404] });
    chS.py = lerp(8, -2, giro(t, .05));
    chS.celu = G('translate(0 -420)', R(-28, -46, 56, 92, 10, '#2b2b39', 5) + R(-20, -36, 40, 64, 4, '#7fb7e8', 0) + Rf(-20, -36, 40, 20, 4, '#fff', .3));
    var gente = persona(SENOR, senS) + persona(VECI, vecS) + persona(CHICA, chS) + persona(TOMI, tomS) + persona(NENE, neS);
    esc += '<!--HUMOATRAS--><g transform="translate(0 ' + f2(arr) + ')"><g filter="url(#sh)">' + gente + '</g></g>';
    // sombra de la reja + franjas de luz de los pisos que pasan (solo adentro y con el ascensor andando)
    if (dentro) {
      if (viaje) { var ph2 = ((t - 6.0) / 1.9) % 1; var by2 = lerp(-700, 2300, ph2); esc += '<rect x="-100" y="' + f2(by2) + '" width="1300" height="520" fill="url(#banda)" opacity="' + f2(Math.sin(ph2 * Math.PI)) + '"/>'; }
    }
    esc += '</g>';
    // la reja (adelante, solo vista desde el pasillo)
    if (!dentro) esc += reja(g.X0, g.X1, g.Y0, g.Y1, rej) + marcoAscensor(g.X0, g.X1, g.Y0, g.Y1) + pisoPasillo(t);
    // ---- humo de Khamrah que sale de Tomi y va a cada nariz ----
    var hum = '', atrasH = '';
    if (dentro) {
      var t0 = 5.95, cue = [POS.tomi[0], POS.tomi[1] - 560 * POS.tomi[2]];
      var objs = [['veci', 0, -1], ['senor', 1.1, 1], ['nene', 2.3, -1], ['chica', 3.1, 1]];
      var fade = kf(t, [[T.nen + 1.2, 1], [T.arriba + .6, .55]]);
      atrasH += humoSube(cue[0] + 10, cue[1] + 60, t, cl((t - t0) / .45, 0, 1), 'hsu', 380, 2.0);
      for (var j = 0; j < objs.length; j++) {
        var o = objs[j], nz = nariz(o[0]); var dl = j * .05;
        var kk = cl((t - t0 - .15 - dl) / .55, 0, 1);
        var sx0 = POS.tomi[0] + o[2] * 92 * POS.tomi[2], sy0 = POS.tomi[1] - (o[0] == 'nene' ? 380 : 500) * POS.tomi[2]; var pts = arcoHumo(sx0, sy0, nz[0] - o[2] * 44, nz[1] + 18, t, o[1], o[0] == 'nene' ? 30 : 170);
        atrasH += humo(pts, eio(kk), t + j, 'hn' + j, 1.25, fade, 0, .8); hum += humo(pts, eio(kk), t + j, 'hf' + j, .9, fade, .7, 1, .6);
      }
      hum += chispas(545, 1000, t, 16, 260, 2, fade);
    }
    var on = '';
    if (dentro) on += ono('SNIFF', 250, 860, cl((t - T.snap - .2) / .9, 0, 1), -12, '#fff') + ono('SNIFF', 760, 860, cl((t - T.snap - .3) / .9, 0, 1), 10, '#fff');
    var gota = '';
    if (t > T.arriba + .25) { var gk = cl((t - T.arriba - .25) / 1.4, 0, 1); var gx = POS.tomi[0] + 64 * POS.tomi[2], gy = POS.tomi[1] - 740 * POS.tomi[2] + esin(gk) * 66; gota = G('translate(' + f2(gx) + ' ' + f2(gy) + ') scale(' + f2(.8 + .2 * eout(cl(gk * 3, 0, 1))) + ')', P('M 0 -26 Q 18 2 14 12 Q 8 26 0 26 Q -8 26 -14 12 Q -18 2 0 -26 Z', '#bfe6ff', 4.5) + Ln('M -4 6 Q -6 14 0 18', '#fff', 4)); }
    esc = esc.replace('<!--HUMOATRAS-->', atrasH);
    esc += hum + on + gota;
    q += G('translate(540 960) scale(' + f2(cs * 1000) / 1000 + ') translate(' + f2(-cx + shake) + ' ' + f2(-cy) + ')', esc);
  }
  var wp = (t - T.corte) / .16;
  if (wp > -1 && wp < 1) { var dxw = wp < 0 ? -Math.pow(1 + wp, 3) * 0 - Math.pow(-wp < 1 ? 1 + wp : 0, 3) * 700 : Math.pow(1 - wp, 3) * 700; var bw = 60 * (1 - Math.abs(wp)); q = q.replace(/^(<defs>[\s\S]*?<\/defs>)/, '$1<defs><filter id="whip" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="' + f2(bw) + ' 0"/></filter></defs><g filter="url(#whip)" transform="translate(' + f2(dxw) + ' 0)">') + '</g>'; }
  if (t > T.n1 - .05 && t < T.n2 - .1) sub = 'Este es <b>Tomi</b>.';
  if (t > T.n2 - .05 && t < T.n2 + 3.2) sub = 'Hasta hoy, nadie lo había mirado <b>dos veces</b>.';
  if (t > T.vec - .05 && t < T.vec + 1.45) sub = '—¿Eso es <b>canela</b>?';
  if (t > T.sen - .05 && t < T.sen + 2.1) sub = '—No… es <b>dátil</b>.';
  if (t > T.nen - .05 && t < T.nen + 1.3) sub = '—¡Huele a <b>postre</b>!';
  q += Rf(0, 0, 1080, 1920, 0, 'url(#vig)');
  q += '<rect width="1080" height="1920" filter="url(#gr)" opacity=".06" style="mix-blend-mode:overlay"/>';
  document.getElementById('st').innerHTML = q;
  var el = document.getElementById('sub');
  el.innerHTML = sub; el.style.opacity = sub ? 1 : 0;
}
window.render = render;
document.fonts.ready.then(function () { render(0); window.__ready = true; });
