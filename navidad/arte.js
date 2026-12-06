/* ═══════════════════════════════════════════════════════════════════════════
   NAVIDAD BELLE · arte (2026-12)
   Dibujos vectoriales de la temática navideña: se arman como texto SVG y los anima navidad.css.
   Cada función devuelve un <svg> listo para insertar. No toca la página por su cuenta.
   Estilo: color plano con contorno tinta (el mismo trazo oscuro de las tarjetas del catálogo).
   ═══════════════════════════════════════════════════════════════════════════ */
(function(){
  var T = '#1d1a3a';            // tinta del contorno
  var ROJO = '#d81e2c', ROJO2 = '#a50f1c', VERDE = '#178a55', VERDE2 = '#0d5c3a', ORO = '#f2b93b', ORO2 = '#c98a14';
  var PIEL = '#f6c9a4', PIEL2 = '#e9a983', BLANCO = '#fffdf7', MARRON = '#b0733f', MARRON2 = '#7e4c22';
  function S(vb, cls, cuerpo, extra){ return '<svg class="' + cls + '" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"' + (extra || '') + '>' + cuerpo + '</svg>'; }
  var ST = ' stroke="' + T + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  // ── Reno (mira a la derecha, al galope). x,y = dónde va; lider = nariz roja ─────────────────────
  function reno(x, y, lider, fase){
    var d = fase ? ' style="animation-delay:-' + fase + 's"' : '';
    function pata(hx, hy, cls){
      return '<g transform="translate(' + hx + ' ' + hy + ')"><g class="xm-pata ' + cls + '"' + d + '>'
        + '<path d="M-5 0 L-4 30 Q-4 36 0 36 Q4 36 4 30 L5 0 Z" fill="' + MARRON + '"' + ST + '/>'
        + '<path d="M-4.6 27 L-4 30 Q-4 36 0 36 Q4 36 4 30 L4.6 27 Z" fill="' + T + '"/></g></g>';
    }
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="xm-reno"' + d + '>'
      + pata(34, 72, 'atras b') + pata(92, 72, 'adelante b')
      // cola
      + '<path d="M22 56 Q10 50 12 62 Q16 68 26 64 Z" fill="' + BLANCO + '"' + ST + '/>'
      // cuerpo
      + '<path d="M22 62 Q20 42 46 42 L92 42 Q112 42 112 60 Q112 82 88 84 L44 84 Q24 84 22 62 Z" fill="' + MARRON + '"' + ST + '/>'
      + '<path d="M40 84 Q64 74 92 84 Z" fill="#d9a877"/>'
      + pata(42, 74, 'atras a') + pata(100, 74, 'adelante a')
      // cuello y cabeza
      + '<path d="M92 46 Q104 30 112 14 L132 22 Q124 44 112 66 Z" fill="' + MARRON + '"' + ST + '/>'
      + '<path d="M104 60 Q112 48 118 34 L112 66 Z" fill="#d9a877"/>'
      // astas
      + '<g fill="none" stroke="' + T + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M116 8 Q110 -8 118 -22 M114 -4 Q104 -8 100 -18 M117 -12 Q126 -14 130 -24"/><path d="M128 10 Q130 -4 140 -14 M130 0 Q138 2 146 -4"/></g>'
      + '<g fill="none" stroke="' + MARRON2 + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M116 8 Q110 -8 118 -22 M114 -4 Q104 -8 100 -18 M117 -12 Q126 -14 130 -24"/><path d="M128 10 Q130 -4 140 -14 M130 0 Q138 2 146 -4"/></g>'
      // oreja
      + '<path d="M110 12 Q98 4 100 16 Q104 22 112 20 Z" fill="' + MARRON + '"' + ST + '/>'
      // cabeza + hocico
      + '<path d="M108 20 Q108 4 126 6 L146 12 Q160 16 158 28 Q156 38 142 38 L124 38 Q108 36 108 20 Z" fill="' + MARRON + '"' + ST + '/>'
      + '<path d="M140 16 Q158 16 158 27 Q157 38 142 38 Q134 28 140 16 Z" fill="#e3b98c"/>'
      + '<circle cx="128" cy="19" r="3.2" fill="' + T + '"/><circle cx="129.2" cy="17.8" r="1.1" fill="#fff"/>'
      + (lider
          ? '<circle class="xm-nariz" cx="158" cy="24" r="7.5" fill="#ff2a3c"' + ST + '/><circle cx="155.6" cy="21.4" r="2.2" fill="#fff" opacity=".85"/>'
          : '<ellipse cx="157" cy="24" rx="5" ry="4.2" fill="' + T + '"/>')
      + '<path d="M146 32 Q150 35 154 32" fill="none" stroke="' + T + '" stroke-width="2.4" stroke-linecap="round"/>'
      // arnés con cascabel
      + '<path d="M96 44 Q106 62 100 82" fill="none" stroke="' + T + '" stroke-width="10" stroke-linecap="round"/>'
      + '<path d="M96 44 Q106 62 100 82" fill="none" stroke="' + ROJO + '" stroke-width="5.5" stroke-linecap="round"/>'
      + '<circle cx="104" cy="66" r="5.2" fill="' + ORO + '"' + ST + '/>'
      + '</g></g>';
  }

  // ── Trineo con Papá Noel (mira a la derecha) ───────────────────────────────────────────────────
  function trineoConPapa(x, y){
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="xm-trineo">'
      // bolsa de regalos
      + '<g class="xm-bolsa">'
      + '<rect x="30" y="2" width="26" height="26" rx="3" fill="' + VERDE + '"' + ST + '/><path d="M43 2 V28 M30 14 H56" stroke="' + ORO + '" stroke-width="4"/>'
      + '<rect x="6" y="14" width="24" height="24" rx="3" fill="' + ORO + '"' + ST + '/><path d="M18 14 V38 M6 25 H30" stroke="' + ROJO + '" stroke-width="4"/>'
      + '<path d="M-2 78 Q-14 40 14 30 Q34 20 58 30 Q78 40 70 78 Z" fill="#8a5a33"' + ST + '/>'
      + '<path d="M8 40 Q30 30 56 38" fill="none" stroke="#6b4222" stroke-width="3" stroke-linecap="round"/>'
      + '</g>'
      // cuerpo del trineo
      + '<path d="M-14 104 Q-26 50 6 58 L120 62 Q128 88 158 84 Q180 80 176 60 Q174 48 162 50 Q186 30 200 58 Q210 92 172 106 Q160 110 140 110 L0 110 Q-12 110 -14 104 Z" fill="' + ROJO + '"' + ST + '/>'
      + '<path d="M-10 96 Q30 104 140 100 Q176 98 190 76" fill="none" stroke="' + ROJO2 + '" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
      + '<path d="M-12 68 Q40 60 118 66" fill="none" stroke="' + ORO + '" stroke-width="5" stroke-linecap="round"/>'
      + '<path d="M36 84 l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1 Z" transform="translate(8 6) scale(.62)" fill="' + ORO + '" stroke="' + T + '" stroke-width="4" stroke-linejoin="round"/>'
      // patín
      + '<path d="M-30 132 H150 Q196 132 204 96" fill="none" stroke="' + T + '" stroke-width="11" stroke-linecap="round"/>'
      + '<path d="M-30 132 H150 Q196 132 204 96" fill="none" stroke="' + ORO + '" stroke-width="6" stroke-linecap="round"/>'
      + '<path d="M14 110 V130 M112 110 V130" stroke="' + T + '" stroke-width="9" stroke-linecap="round"/><path d="M14 110 V130 M112 110 V130" stroke="' + ORO + '" stroke-width="4" stroke-linecap="round"/>'
      // Papá Noel
      + '<g class="xm-papa">'
      + '<path d="M56 70 Q50 22 86 22 Q122 22 118 70 Z" fill="' + ROJO + '"' + ST + '/>'
      + '<path d="M82 24 H92 V70 H82 Z" fill="' + BLANCO + '"' + ST + '/>'
      + '<rect x="56" y="54" width="62" height="11" fill="' + T + '"/><rect x="80" y="51" width="16" height="17" rx="3" fill="' + ORO + '"' + ST + '/>'
      // brazo que lleva las riendas
      + '<g class="xm-brazo"><path d="M104 34 Q128 30 146 44" fill="none" stroke="' + T + '" stroke-width="19" stroke-linecap="round"/><path d="M104 34 Q128 30 146 44" fill="none" stroke="' + ROJO + '" stroke-width="13" stroke-linecap="round"/>'
      + '<circle cx="150" cy="46" r="9" fill="' + BLANCO + '"' + ST + '/><circle cx="158" cy="50" r="8" fill="' + T + '"/><circle cx="158" cy="50" r="5.4" fill="' + VERDE + '"/></g>'
      // cabeza
      + '<g class="xm-cabeza">'
      + '<path d="M66 6 Q60 34 86 44 Q112 34 108 6 Z" fill="' + BLANCO + '"' + ST + '/>'            // barba
      + '<path d="M70 -6 Q70 -24 88 -24 Q106 -24 106 -6 Q106 8 88 8 Q70 8 70 -6 Z" fill="' + PIEL + '"' + ST + '/>'
      + '<circle cx="80" cy="-2" r="4.4" fill="#f59a8b" opacity=".8"/><circle cx="99" cy="-2" r="4.4" fill="#f59a8b" opacity=".8"/>'
      + '<circle cx="82" cy="-9" r="2.4" fill="' + T + '"/><circle cx="96" cy="-9" r="2.4" fill="' + T + '"/>'
      + '<path d="M70 2 Q80 -4 88 3 Q96 -4 106 2 Q100 14 88 9 Q76 14 70 2 Z" fill="' + BLANCO + '"' + ST + '/>'    // bigote
      + '<circle cx="88.6" cy="-2" r="4" fill="#ef8f7c"' + ST + '/>'
      // gorro
      + '<g class="xm-gorro"><path d="M66 -18 Q70 -52 104 -46 Q76 -40 48 -58 Q42 -30 66 -18 Z" fill="' + ROJO + '"' + ST + '/>'
      + '<circle cx="46" cy="-58" r="9" fill="' + BLANCO + '"' + ST + '/></g>'
      + '<path d="M62 -16 Q88 -30 112 -16 Q114 -6 108 -6 Q88 -18 68 -6 Q60 -8 62 -16 Z" fill="' + BLANCO + '"' + ST + '/>'
      + '</g></g>'
      + '</g></g>';
  }

  // ── El conjunto que cruza el cielo: trineo + 3 renos + riendas + estela ─────────────────────────
  function vuelo(){
    var estela = '';
    var pts = [[-40, 150, 10], [-92, 132, 7], [-150, 158, 9], [-214, 140, 6], [-270, 164, 8], [-330, 146, 5]];
    for (var i = 0; i < pts.length; i++) {
      estela += '<g transform="translate(' + pts[i][0] + ' ' + pts[i][1] + ')"><path class="xm-chispa" style="animation-delay:-' + (i * 0.23).toFixed(2) + 's" d="M0 -' + pts[i][2] + ' L' + (pts[i][2] * 0.28) + ' -' + (pts[i][2] * 0.28) + ' L' + pts[i][2] + ' 0 L' + (pts[i][2] * 0.28) + ' ' + (pts[i][2] * 0.28) + ' L0 ' + pts[i][2] + ' L-' + (pts[i][2] * 0.28) + ' ' + (pts[i][2] * 0.28) + ' L-' + pts[i][2] + ' 0 L-' + (pts[i][2] * 0.28) + ' -' + (pts[i][2] * 0.28) + ' Z" fill="' + (i % 2 ? '#fff' : '#ffe08a') + '"/></g>';
    }
    return S('-360 -84 1150 300', 'xm-vuelo-svg',
      estela
      + '<path d="M150 74 Q250 60 352 96 M150 74 Q380 40 520 86 M150 74 Q460 26 688 78" fill="none" stroke="#e7c27a" stroke-width="2.6" stroke-linecap="round" opacity=".95"/>'
      + trineoConPapa(0, 28)
      + reno(250, 34, false, 0.18) + reno(418, 22, false, 0.36) + reno(586, 14, true, 0));
  }

  // ── Duende que se asoma (busto, de frente). color = 'verde' | 'rojo' ────────────────────────────
  function duende(color){
    var G = color === 'rojo' ? ROJO : VERDE, G2 = color === 'rojo' ? ROJO2 : VERDE2, B = color === 'rojo' ? VERDE : ROJO;
    return S('0 0 200 190', 'xm-duende-svg',
      '<g class="xm-du-cuerpo">'
      // orejas
      + '<path d="M52 108 Q18 92 14 112 Q28 130 56 124 Z" fill="' + PIEL + '"' + ST + '/><path d="M148 108 Q182 92 186 112 Q172 130 144 124 Z" fill="' + PIEL + '"' + ST + '/>'
      + '<path d="M48 112 Q30 104 26 112" fill="none" stroke="' + PIEL2 + '" stroke-width="3" stroke-linecap="round"/><path d="M152 112 Q170 104 174 112" fill="none" stroke="' + PIEL2 + '" stroke-width="3" stroke-linecap="round"/>'
      // hombros
      + '<path d="M40 190 Q40 150 100 150 Q160 150 160 190 Z" fill="' + G + '"' + ST + '/>'
      + '<path d="M58 158 L72 176 L86 158 L100 176 L114 158 L128 176 L142 158 Q122 146 100 146 Q78 146 58 158 Z" fill="' + B + '"' + ST + '/>'
      + '<circle cx="72" cy="178" r="4.6" fill="' + ORO + '"' + ST + '/><circle cx="100" cy="178" r="4.6" fill="' + ORO + '"' + ST + '/><circle cx="128" cy="178" r="4.6" fill="' + ORO + '"' + ST + '/>'
      // cara
      + '<g class="xm-du-cabeza">'
      + '<path d="M50 112 Q50 68 100 68 Q150 68 150 112 Q150 154 100 154 Q50 154 50 112 Z" fill="' + PIEL + '"' + ST + '/>'
      + '<circle cx="68" cy="124" r="9" fill="#f59a8b" opacity=".75"/><circle cx="132" cy="124" r="9" fill="#f59a8b" opacity=".75"/>'
      + '<g class="xm-du-ojos"><ellipse cx="80" cy="108" rx="5.2" ry="6.6" fill="' + T + '"/><ellipse cx="120" cy="108" rx="5.2" ry="6.6" fill="' + T + '"/><circle cx="82" cy="105.4" r="1.8" fill="#fff"/><circle cx="122" cy="105.4" r="1.8" fill="#fff"/></g>'
      + '<path d="M70 94 Q80 88 90 94 M110 94 Q120 88 130 94" fill="none" stroke="' + T + '" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="M95 118 Q100 124 105 118" fill="' + PIEL2 + '" stroke="' + T + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M78 130 Q100 150 122 130 Q100 138 78 130 Z" fill="#fff"' + ST + '/>'
      // gorro
      + '<g class="xm-du-gorro"><path d="M44 86 Q56 22 118 10 Q150 4 168 30 Q138 22 150 86 Z" fill="' + G + '"' + ST + '/>'
      + '<path d="M118 10 Q150 4 168 30 Q150 24 140 34 Q134 20 118 10 Z" fill="' + G2 + '" opacity=".55"/>'
      + '<circle class="xm-du-cascabel" cx="170" cy="36" r="9" fill="' + ORO + '"' + ST + '/><path d="M164 37 H176" stroke="' + T + '" stroke-width="2.4" stroke-linecap="round"/></g>'
      + '<path d="M38 80 Q100 60 162 80 Q168 96 158 98 Q100 78 42 98 Q32 96 38 80 Z" fill="' + B + '"' + ST + '/>'
      + '<path d="M56 78 l8 12 M80 72 l6 13 M106 70 l4 13 M130 73 l-2 13 M150 78 l-6 12" stroke="' + BLANCO + '" stroke-width="5" stroke-linecap="round"/>'
      + '</g>'
      // manos apoyadas en el borde
      + '<g class="xm-du-mano"><path d="M18 190 Q14 164 34 162 Q54 162 52 190 Z" fill="' + BLANCO + '"' + ST + '/><path d="M28 172 V184 M38 171 V184" stroke="' + T + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/></g>'
      + '<g class="xm-du-mano d"><path d="M148 190 Q146 162 166 162 Q186 164 182 190 Z" fill="' + BLANCO + '"' + ST + '/><path d="M162 171 V184 M172 172 V184" stroke="' + T + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/></g>'
      + '</g>');
  }

  // ── Cascanueces (de pie, de frente). color = 'rojo' | 'verde' ───────────────────────────────────
  function cascanueces(color){
    var C = color === 'verde' ? VERDE : ROJO, C2 = color === 'verde' ? VERDE2 : ROJO2, P = color === 'verde' ? ROJO : '#2456c8';
    return S('0 0 170 400', 'xm-casca-svg',
      '<g class="xm-ca">'
      // base
      + '<path d="M22 384 Q22 372 40 372 H130 Q148 372 148 384 V392 Q148 398 142 398 H28 Q22 398 22 392 Z" fill="' + ORO + '"' + ST + '/>'
      + '<path d="M30 386 H140" stroke="' + ORO2 + '" stroke-width="4" stroke-linecap="round"/>'
      // botas y pantalón
      + '<path d="M46 372 V330 H82 V372 Z M88 372 V330 H124 V372 Z" fill="' + T + '"' + ST + '/>'
      + '<path d="M52 336 H76 M94 336 H118" stroke="' + ORO + '" stroke-width="4" stroke-linecap="round"/>'
      + '<path d="M48 330 V262 H82 V330 Z M88 330 V262 H122 V330 Z" fill="' + P + '"' + ST + '/>'
      + '<path d="M56 268 V326 M114 268 V326" stroke="' + ORO + '" stroke-width="4" stroke-linecap="round"/>'
      // brazo izquierdo (sostiene el bastón de caramelo)
      + '<g class="xm-ca-baston"><path d="M22 300 V170 Q22 150 38 150 Q52 150 52 166" fill="none" stroke="' + T + '" stroke-width="13" stroke-linecap="round"/><path d="M22 300 V170 Q22 150 38 150 Q52 150 52 166" fill="none" stroke="' + BLANCO + '" stroke-width="7.5" stroke-linecap="round"/>'
      + '<path d="M22 300 V170 Q22 150 38 150 Q52 150 52 166" fill="none" stroke="' + ROJO + '" stroke-width="7.5" stroke-linecap="butt" stroke-dasharray="9 11"/></g>'
      + '<path d="M40 168 Q22 174 24 204 V246 Q24 256 34 256 Q44 256 44 246 V180 Z" fill="' + C + '"' + ST + '/>'
      + '<circle cx="33" cy="256" r="11" fill="' + BLANCO + '"' + ST + '/>'
      // chaqueta
      + '<path d="M44 266 V176 Q44 160 60 160 H110 Q126 160 126 176 V266 Z" fill="' + C + '"' + ST + '/>'
      + '<path d="M60 162 L85 214 L110 162" fill="none" stroke="' + ORO + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M85 214 V266" stroke="' + ORO + '" stroke-width="5"/>'
      + '<circle cx="72" cy="226" r="5" fill="' + ORO + '"' + ST + '/><circle cx="98" cy="226" r="5" fill="' + ORO + '"' + ST + '/><circle cx="72" cy="248" r="5" fill="' + ORO + '"' + ST + '/><circle cx="98" cy="248" r="5" fill="' + ORO + '"' + ST + '/>'
      + '<rect x="42" y="258" width="86" height="13" rx="4" fill="' + T + '"/><rect x="74" y="255" width="22" height="19" rx="4" fill="' + ORO + '"' + ST + '/>'
      // charreteras
      + '<path d="M34 176 Q34 158 56 160 L60 176 Z" fill="' + ORO + '"' + ST + '/><path d="M136 176 Q136 158 114 160 L110 176 Z" fill="' + ORO + '"' + ST + '/>'
      + '<path d="M38 178 v9 M45 178 v9 M52 178 v9 M118 178 v9 M125 178 v9 M132 178 v9" stroke="' + ORO2 + '" stroke-width="3.4" stroke-linecap="round"/>'
      // brazo derecho (saluda)
      + '<g class="xm-ca-brazo"><path d="M130 168 Q148 174 146 204 V246 Q146 256 136 256 Q126 256 126 246 V180 Z" fill="' + C + '"' + ST + '/>'
      + '<path d="M127 236 H145" stroke="' + ORO + '" stroke-width="5"/><circle cx="137" cy="256" r="11" fill="' + BLANCO + '"' + ST + '/></g>'
      // cabeza
      + '<g class="xm-ca-cabeza">'
      + '<path d="M50 150 Q40 190 62 186 L60 150 Z M120 150 Q130 190 108 186 L110 150 Z" fill="' + BLANCO + '"' + ST + '/>'     // pelo
      + '<rect x="52" y="92" width="66" height="70" rx="12" fill="' + PIEL + '"' + ST + '/>'
      + '<circle cx="62" cy="131" r="6.4" fill="#f59a8b" opacity=".8"/><circle cx="108" cy="131" r="6.4" fill="#f59a8b" opacity=".8"/>'
      + '<ellipse cx="72" cy="120" rx="5" ry="6.4" fill="' + T + '"/><ellipse cx="98" cy="120" rx="5" ry="6.4" fill="' + T + '"/><circle cx="73.6" cy="117.6" r="1.7" fill="#fff"/><circle cx="99.6" cy="117.6" r="1.7" fill="#fff"/>'
      + '<path d="M62 111 Q72 105 80 111 M90 111 Q98 105 108 111" fill="none" stroke="' + T + '" stroke-width="4.4" stroke-linecap="round"/>'
      // boca: dientes y mandíbula que baja
      + '<rect x="66" y="140" width="38" height="12" rx="2" fill="#fff"' + ST + '/><path d="M75.5 140 V152 M85 140 V152 M94.5 140 V152" stroke="' + T + '" stroke-width="2.2"/>'
      + '<g class="xm-ca-mandibula"><path d="M58 150 H112 V166 Q112 190 85 196 Q58 190 58 166 Z" fill="' + BLANCO + '"' + ST + '/><path d="M70 164 Q85 176 100 164" fill="none" stroke="#d9d3c6" stroke-width="3" stroke-linecap="round"/></g>'
      + '<path d="M54 138 Q66 126 85 136 Q104 126 116 138 Q110 150 85 142 Q60 150 54 138 Z" fill="' + BLANCO + '"' + ST + '/>'   // bigote
      + '<path d="M80 126 Q85 134 90 126 Z" fill="' + PIEL2 + '" stroke="' + T + '" stroke-width="2.6" stroke-linejoin="round"/>'
      // sombrero
      + '<path d="M50 96 V30 Q50 18 62 18 H108 Q120 18 120 30 V96 Z" fill="' + T + '"' + ST + '/>'
      + '<path d="M50 84 H120" stroke="' + ORO + '" stroke-width="7"/><path d="M50 30 H120" stroke="' + ORO + '" stroke-width="4"/>'
      + '<path d="M85 40 l6 12 l13 2 l-9.5 9 l2.4 13 l-11.9 -6.4 l-11.9 6.4 l2.4 -13 l-9.5 -9 l13 -2 Z" fill="' + ORO + '" stroke="' + ORO2 + '" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M44 96 H126 Q132 96 132 102 Q132 108 126 108 H44 Q38 108 38 102 Q38 96 44 96 Z" fill="' + T + '"' + ST + '/>'
      + '<g class="xm-ca-pluma"><path d="M85 20 Q70 2 80 -14 Q92 -22 100 -8 Q104 6 85 20 Z" fill="' + ROJO + '"' + ST + '/><path d="M85 18 Q84 2 90 -10" fill="none" stroke="' + ROJO2 + '" stroke-width="3" stroke-linecap="round"/></g>'
      + '</g>'
      + '</g>');
  }

  // ── Bolita de adorno. color: 'rojo' | 'verde' | 'oro' | 'blanco'; dibujo: 0..3 ──────────────────
  var BOL = { rojo: [ROJO, ROJO2, '#ff6b76'], verde: [VERDE, VERDE2, '#4fc48b'], oro: [ORO, ORO2, '#ffe39a'], blanco: ['#fbf6ea', '#d9cfba', '#ffffff'] };
  var _bn = 0;
  function bolita(color, dibujo){
    var c = BOL[color] || BOL.rojo, id = 'xmb' + (++_bn), deco = '';
    var dc = color === 'blanco' ? ROJO : (color === 'oro' ? ROJO2 : '#fff');
    if (dibujo === 1) deco = '<path d="M6 44 Q18 34 30 44 T54 44 T78 44 T102 44" fill="none" stroke="' + dc + '" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M4 64 H96" stroke="' + dc + '" stroke-width="3" opacity=".55"/>';
    else if (dibujo === 2) deco = '<g fill="' + dc + '" opacity=".9"><circle cx="26" cy="48" r="4.6"/><circle cx="50" cy="40" r="4.6"/><circle cx="74" cy="48" r="4.6"/><circle cx="38" cy="66" r="4.6"/><circle cx="62" cy="66" r="4.6"/></g>';
    else if (dibujo === 3) deco = '<path d="M50 34 l4.6 11 l12 1 l-9 7.8 l2.8 11.6 l-10.4 -6.2 l-10.4 6.2 l2.8 -11.6 l-9 -7.8 l12 -1 Z" fill="' + dc + '" opacity=".92"/>';
    else deco = '<path d="M8 40 L22 54 L36 40 L50 54 L64 40 L78 54 L92 40" fill="none" stroke="' + dc + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>';
    return S('0 0 100 122', 'xm-bolita-svg',
      '<defs><radialGradient id="' + id + '" cx="34%" cy="30%" r="78%"><stop offset="0" stop-color="' + c[2] + '"/><stop offset=".45" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient>'
      + '<clipPath id="' + id + 'c"><circle cx="50" cy="70" r="46"/></clipPath></defs>'
      + '<rect x="40" y="12" width="20" height="16" rx="4" fill="' + ORO + '"' + ST + '/><path d="M44 12 Q50 -2 56 12" fill="none" stroke="' + T + '" stroke-width="3"/>'
      + '<circle cx="50" cy="70" r="46" fill="url(#' + id + ')"' + ST + '/>'
      + '<g clip-path="url(#' + id + 'c)" transform="translate(0 18)">' + deco + '</g>'
      + '<ellipse cx="33" cy="50" rx="12" ry="7.5" fill="#fff" opacity=".5" transform="rotate(-32 33 50)"/>');
  }

  // ── Estrella de 4 puntas (destello) y copo ──────────────────────────────────────────────────────
  function destello(color){ return S('-12 -12 24 24', 'xm-destello-svg', '<path d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" fill="' + (color || '#fff') + '"/>'); }
  function copo(){ return S('-12 -12 24 24', 'xm-copo-svg', '<g fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"><path d="M0 -10 V10 M-8.7 -5 L8.7 5 M-8.7 5 L8.7 -5"/><path d="M-2.4 -7 L0 -4.6 L2.4 -7 M-2.4 7 L0 4.6 L2.4 7 M-7.3 -1.4 L-4 -2.3 L-4.9 -5.6 M7.3 1.4 L4 2.3 L4.9 5.6 M-4.9 5.6 L-4 2.3 L-7.3 1.4 M4.9 -5.6 L4 -2.3 L7.3 -1.4"/></g>'); }

  // ── Rama de muérdago / acebo (remate de esquinas) ───────────────────────────────────────────────
  function acebo(){
    function hoja(rot, x, y, tono){ return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><path d="M0 0 Q10 -14 22 -10 Q24 -18 34 -16 Q36 -8 46 -8 Q44 2 52 6 Q44 12 44 20 Q34 16 30 24 Q22 16 12 20 Q10 10 0 0 Z" fill="' + tono + '"' + ST + '/><path d="M4 2 Q24 2 46 6" fill="none" stroke="' + VERDE2 + '" stroke-width="2.4" stroke-linecap="round"/></g>'; }
    return S('0 0 120 90', 'xm-acebo-svg', hoja(-150, 60, 50, VERDE) + hoja(-28, 58, 44, '#1fa468') + hoja(74, 58, 48, VERDE)
      + '<circle cx="52" cy="46" r="10" fill="' + ROJO + '"' + ST + '/><circle cx="68" cy="42" r="10" fill="#f0303f"' + ST + '/><circle cx="62" cy="58" r="10" fill="' + ROJO + '"' + ST + '/>'
      + '<circle cx="49" cy="43" r="2.6" fill="#fff" opacity=".7"/><circle cx="65" cy="39" r="2.6" fill="#fff" opacity=".7"/><circle cx="59" cy="55" r="2.6" fill="#fff" opacity=".7"/>');
  }

  // ── Gorro de Papá Noel suelto (para apoyar sobre el logo o un botón) ───────────────────────────
  function gorro(){
    return S('0 0 120 100', 'xm-gorro-svg',
      '<path d="M18 74 Q22 14 76 12 Q104 12 110 44 Q92 28 80 44 Q92 58 96 76 Z" fill="' + ROJO + '"' + ST + '/>'
      + '<path d="M76 12 Q104 12 110 44 Q98 34 88 38 Q88 22 76 12 Z" fill="' + ROJO2 + '" opacity=".6"/>'
      + '<circle class="xm-pompon" cx="108" cy="50" r="11" fill="' + BLANCO + '"' + ST + '/>'
      + '<path d="M10 72 Q56 56 102 72 Q110 86 100 90 Q56 74 14 90 Q4 86 10 72 Z" fill="' + BLANCO + '"' + ST + '/>');
  }

  // ── Bastón de caramelo ──────────────────────────────────────────────────────────────────────────
  function baston(){
    var d = 'M30 116 V44 Q30 14 56 14 Q80 14 80 40';
    return S('0 0 100 130', 'xm-baston-svg',
      '<path d="' + d + '" fill="none" stroke="' + T + '" stroke-width="22" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + BLANCO + '" stroke-width="15" stroke-linecap="round"/>'
      + '<path d="' + d + '" fill="none" stroke="' + ROJO + '" stroke-width="15" stroke-dasharray="11 13" stroke-dashoffset="4"/>');
  }

  // ── Moño de regalo (va arriba de la tapa). c = color de la cinta ──────────────────────────────
  function mono(c){
    c = c || ORO;
    return S('0 0 140 70', 'xm-mono-svg',
      '<path d="M70 52 Q30 8 12 22 Q0 34 14 50 Q36 62 70 52 Z" fill="' + c + '"' + ST + '/><path d="M70 52 Q110 8 128 22 Q140 34 126 50 Q104 62 70 52 Z" fill="' + c + '"' + ST + '/>'
      + '<path d="M62 50 Q40 34 26 34" fill="none" stroke="' + T + '" stroke-width="2.6" stroke-linecap="round" opacity=".45"/><path d="M78 50 Q100 34 114 34" fill="none" stroke="' + T + '" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>'
      + '<rect x="58" y="40" width="24" height="24" rx="8" fill="' + c + '"' + ST + '/>');
  }
  // ── Estrella de 5 puntas (remates) ─────────────────────────────────────────────────────────────
  function estrella(){ return S('-52 -52 104 104', 'xm-estrella-svg', '<path d="M0 -46 L13.5 -14.4 L47.6 -11.2 L21.8 11.4 L29.4 44.8 L0 27.2 L-29.4 44.8 L-21.8 11.4 L-47.6 -11.2 L-13.5 -14.4 Z" fill="' + ORO + '"' + ST + '/><path d="M0 -30 L8 -10 L-6 -8 Z" fill="#fff" opacity=".55"/>'); }
  // ── Rama de pino con dos bolitas (esquinas del inicio) ─────────────────────────────────────────
  function rama(){
    var h = '', i, x, y, r;
    for (i = 0; i < 9; i++) { x = 20 + i * 30; y = 26 + Math.sin(i * 0.9) * 8 + i * 5;
      h += '<g transform="translate(' + x + ' ' + y + ') rotate(' + (18 + i * 3) + ')"><path d="M0 0 Q-10 26 -34 34 Q-12 30 0 44 Q12 30 34 34 Q10 26 0 0 Z" fill="' + (i % 2 ? '#1fa468' : VERDE) + '"' + ST + '/></g>'; }
    return S('0 0 320 150', 'xm-rama-svg', '<path d="M-10 14 Q150 30 310 86" fill="none" stroke="' + MARRON2 + '" stroke-width="9" stroke-linecap="round"/>' + h);
  }

  // ══ Adornos y regalos con VENTANA para un producto (árbol dibujado, 2026-12-06) ═══════════════════
  // Cada uno es distinto (pedido de Ger: "no todos bolitas"). Devuelven { svg, vb:[ancho,alto], vt:[x,y,ancho,alto] = la ventana
  // donde va la foto, f = forma de la ventana (c círculo, r rectángulo, a arco), w = ancho relativo, pl = placa del nombre (regalos) }.
  var CREMA = '#fffdf7', _nc = 0;
  function f1(n){ return Math.round(n * 10) / 10; }
  function aro(cx){ return '<circle cx="' + cx + '" cy="11" r="8" fill="none" stroke="' + T + '" stroke-width="7"/><circle cx="' + cx + '" cy="11" r="8" fill="none" stroke="' + ORO + '" stroke-width="2.6"/>'; }
  function lazo(cx, cy, s, c1, c2){
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')">'
      + '<path d="M-6 6 L-22 36 L-10 31 L-4 40 L2 8 Z" fill="' + c2 + '"' + ST + '/><path d="M6 6 L22 36 L10 31 L4 40 L-2 8 Z" fill="' + c2 + '"' + ST + '/>'
      + '<path d="M0 0 Q-26 -32 -48 -15 Q-56 7 -30 13 Q-12 13 0 0 Z" fill="' + c1 + '"' + ST + '/><path d="M0 0 Q26 -32 48 -15 Q56 7 30 13 Q12 13 0 0 Z" fill="' + c1 + '"' + ST + '/>'
      + '<path d="M-12 -4 Q-26 -17 -38 -8" fill="none" stroke="' + c2 + '" stroke-width="3.4" stroke-linecap="round"/><path d="M12 -4 Q26 -17 38 -8" fill="none" stroke="' + c2 + '" stroke-width="3.4" stroke-linecap="round"/>'
      + '<rect x="-11" y="-11" width="22" height="22" rx="8" fill="' + c1 + '"' + ST + '/><path d="M-4 -5 Q0 -8 4 -5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/></g>'; }
  function ondas(cx, cy, R, n, k, rot){ var d = '', i, a0, a1, am;
    for (i = 0; i < n; i++) { a0 = rot + 2 * Math.PI * i / n; a1 = rot + 2 * Math.PI * (i + 1) / n; am = (a0 + a1) / 2;
      if (!i) d = 'M' + f1(cx + R * Math.cos(a0)) + ' ' + f1(cy + R * Math.sin(a0));
      d += ' Q' + f1(cx + R * k * Math.cos(am)) + ' ' + f1(cy + R * k * Math.sin(am)) + ' ' + f1(cx + R * Math.cos(a1)) + ' ' + f1(cy + R * Math.sin(a1)); }
    return d + ' Z'; }
  function bayas(x, y){ return '<circle cx="' + (x - 6) + '" cy="' + (y + 4) + '" r="6.4" fill="' + ROJO + '" stroke="' + T + '" stroke-width="2.4"/><circle cx="' + (x + 6) + '" cy="' + (y + 4) + '" r="6.4" fill="' + ROJO + '" stroke="' + T + '" stroke-width="2.4"/><circle cx="' + x + '" cy="' + (y - 5) + '" r="6.4" fill="' + ROJO + '" stroke="' + T + '" stroke-width="2.4"/><circle cx="' + (x - 2) + '" cy="' + (y - 7) + '" r="1.8" fill="#fff" opacity=".8"/>'; }
  function adorno(tipo){ var i, a, r, d = '', e = '';
    if (tipo === 'estrella') { var P = [], Q = [];
      for (i = 0; i < 10; i++) { a = (-90 + 36 * i) * Math.PI / 180; r = i % 2 ? 60 : 104; P.push(f1(112 + r * Math.cos(a)) + ',' + f1(132 + r * Math.sin(a))); r = i % 2 ? 50 : 84; Q.push(f1(112 + r * Math.cos(a)) + ',' + f1(132 + r * Math.sin(a)));
        if (!(i % 2)) e += '<circle cx="' + f1(112 + 92 * Math.cos(a)) + '" cy="' + f1(132 + 92 * Math.sin(a)) + '" r="5" fill="' + CREMA + '" stroke="' + T + '" stroke-width="2.2"/>'; }
      return { vb: [224, 232], vt: [55, 77, 114, 114], f: 'c', w: 1.16, svg: S('0 0 224 232', 'xm-ad-svg', aro(112)
        + '<polygon points="' + P.join(' ') + '" fill="' + T + '" stroke="' + T + '" stroke-width="22" stroke-linejoin="round"/>'
        + '<polygon points="' + P.join(' ') + '" fill="' + ORO + '" stroke="' + ORO + '" stroke-width="16" stroke-linejoin="round"/>'
        + '<polygon points="' + Q.join(' ') + '" fill="#ffd45e" stroke="#ffd45e" stroke-width="10" stroke-linejoin="round"/>'
        + '<path d="M176 170 L182 214 L140 192 Z" fill="' + ORO2 + '" opacity=".45"/>'
        + e + '<circle cx="112" cy="134" r="57" fill="' + CREMA + '"' + ST + '/>'
        + '<path d="M98 44 L106 28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>') }; }
    if (tipo === 'corona') { var hj = '', B = [[-128, 88], [-38, 90], [152, 88], [28, 90]], O = [[-84, 86], [-168, 84], [0, 86], [118, 86], [62, 88]];
      for (i = 0; i < B.length; i++) { a = B[i][0] * Math.PI / 180; hj += bayas(f1(112 + B[i][1] * Math.cos(a)), f1(120 + B[i][1] * Math.sin(a))); }
      for (i = 0; i < O.length; i++) { a = O[i][0] * Math.PI / 180; hj += '<circle cx="' + f1(112 + O[i][1] * Math.cos(a)) + '" cy="' + f1(120 + O[i][1] * Math.sin(a)) + '" r="5.6" fill="' + ORO + '" stroke="' + T + '" stroke-width="2.2"/>'; }
      return { vb: [224, 254], vt: [54, 62, 116, 116], f: 'c', w: 1.16, svg: S('0 0 224 254', 'xm-ad-svg',
        '<path d="M104 26 L107 0 H117 L120 26 Z" fill="' + ROJO + '"' + ST + '/>'
        + '<path d="' + ondas(112, 120, 92, 14, 1.2, 0) + '" fill="' + VERDE2 + '"' + ST + '/>'
        + '<path d="' + ondas(112, 120, 81, 14, 1.2, Math.PI / 14) + '" fill="' + VERDE + '" stroke="' + T + '" stroke-width="2.4" stroke-linejoin="round"/>'
        + '<path d="' + ondas(112, 120, 70, 14, 1.18, 0) + '" fill="#27a86b"/>'
        + hj + '<circle cx="112" cy="120" r="58" fill="' + CREMA + '"' + ST + '/>' + lazo(112, 212, 0.94, ROJO, ROJO2)) }; }
    if (tipo === 'campana') {
      return { vb: [200, 232], vt: [45, 63, 110, 110], f: 'c', w: 1.06, svg: S('0 0 200 232', 'xm-ad-svg', aro(100)
        + '<circle cx="100" cy="212" r="16" fill="' + ORO2 + '"' + ST + '/>'
        + '<path d="M100 20 C52 20 40 64 36 118 C34 152 24 168 10 184 Q6 206 28 206 H172 Q194 206 190 184 C176 168 166 152 164 118 C160 64 148 20 100 20 Z" fill="' + ORO + '"' + ST + '/>'
        + '<path d="M130 28 C150 46 158 80 162 118 C164 152 174 168 188 184 Q190 194 186 200 C168 184 152 160 148 118 C144 72 142 46 130 28 Z" fill="' + ORO2 + '" opacity=".5"/>'
        + '<path d="M10 184 Q6 206 28 206 H172 Q194 206 190 184 Q100 200 10 184 Z" fill="' + ORO2 + '"' + ST + '/>'
        + '<circle cx="100" cy="118" r="55" fill="' + CREMA + '"' + ST + '/>'
        + '<path d="M50 76 Q54 48 76 34" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>'
        + '<ellipse cx="78" cy="32" rx="19" ry="9.5" transform="rotate(-20 78 32)" fill="' + VERDE + '"' + ST + '/><ellipse cx="122" cy="32" rx="19" ry="9.5" transform="rotate(20 122 32)" fill="' + VERDE + '"' + ST + '/>'
        + '<path d="M64 37 L92 27 M136 37 L108 27" stroke="' + VERDE2 + '" stroke-width="2.4" stroke-linecap="round"/>' + bayas(100, 34)) }; }
    if (tipo === 'casita') {
      return { vb: [200, 246], vt: [46, 124, 108, 96], f: 'a', w: 1, svg: S('0 0 200 246', 'xm-ad-svg', aro(100)
        + '<rect x="24" y="100" width="152" height="132" rx="10" fill="' + ROJO + '"' + ST + '/>'
        + '<path d="M150 108 H166 Q176 108 176 118 V222 Q176 232 166 232 H150 Z" fill="' + ROJO2 + '" opacity=".6"/>'
        + '<path d="M100 20 L194 104 H6 Z" fill="' + VERDE + '"' + ST + '/>'
        + '<path d="M70 62 q10 10 20 0 q10 10 20 0 q10 10 20 0 M48 84 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0" fill="none" stroke="' + VERDE2 + '" stroke-width="2.6" stroke-linecap="round"/>'
        + '<path d="M100 14 L134 46 Q124 56 114 47 Q104 59 94 47 Q82 57 66 46 Z" fill="' + CREMA + '"' + ST + '/>'
        + '<path d="M6 96 H194 Q200 108 187 108 Q176 121 165 108 Q154 121 143 108 Q132 121 121 108 Q110 121 99 108 Q88 121 77 108 Q66 121 55 108 Q44 121 33 108 Q22 121 13 108 Q0 108 6 96 Z" fill="' + CREMA + '"' + ST + '/>'
        + '<path d="M46 220 V178 A54 54 0 0 1 154 178 V220 Z" fill="' + CREMA + '"' + ST + '/>'
        + '<circle cx="35" cy="130" r="4.6" fill="' + ORO + '" stroke="' + T + '" stroke-width="2"/><circle cx="165" cy="130" r="4.6" fill="' + ORO + '" stroke="' + T + '" stroke-width="2"/>'
        + '<rect x="12" y="226" width="176" height="16" rx="8" fill="' + ORO + '"' + ST + '/>') }; }
    for (i = 0; i < 12; i++) { a = (15 + 30 * i) * Math.PI / 180; d += '<circle cx="' + f1(100 + 78 * Math.cos(a)) + '" cy="' + f1(122 + 78 * Math.sin(a)) + '" r="4.6" fill="' + ORO + '" stroke="' + T + '" stroke-width="2"/>'; }
    return { vb: [200, 216], vt: [35, 57, 130, 130], f: 'c', w: 1, svg: S('0 0 200 216', 'xm-ad-svg', aro(100)
      + '<rect x="82" y="17" width="36" height="20" rx="5" fill="' + ORO + '"' + ST + '/><path d="M91 22 V32 M100 22 V32 M109 22 V32" stroke="' + ORO2 + '" stroke-width="2.4" stroke-linecap="round"/>'
      + '<circle cx="100" cy="122" r="90" fill="' + ROJO + '"' + ST + '/>'
      + '<path d="M150 47 A90 90 0 0 1 150 197 A112 112 0 0 0 150 47 Z" fill="' + ROJO2 + '" opacity=".7"/>'
      + d + '<circle cx="100" cy="122" r="65" fill="' + CREMA + '"' + ST + '/>'
      + '<path d="M28 96 Q38 60 68 43" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>') };
  }
  function regalo(tipo){ var i, d = '', c = 'xmRc' + (++_nc), PL;
    if (tipo === 'sombrerera') { PL = [28, 234, 164, 62];
      for (i = 0; i < 6; i++) d += '<circle cx="' + (i % 2 ? 182 : 38) + '" cy="' + (124 + Math.floor(i / 2) * 48) + '" r="4.4" fill="' + ORO + '" stroke="' + T + '" stroke-width="2"/>';
      return { vb: [220, 320], vt: [52, 108, 116, 116], f: 'c', pl: PL, svg: S('0 0 220 320', 'xm-rg-svg',
        '<path d="M24 92 H196 V290 Q196 312 110 312 Q24 312 24 290 Z" fill="' + VERDE + '"' + ST + '/>'
        + '<path d="M24 268 V290 Q24 312 110 312 Q196 312 196 290 V268 Q196 292 110 292 Q24 292 24 268 Z" fill="' + VERDE2 + '" opacity=".6"/>' + d
        + '<rect x="10" y="50" width="200" height="52" rx="22" fill="#1f9a63"' + ST + '/><rect x="10" y="80" width="200" height="12" fill="' + ORO + '" stroke="' + T + '" stroke-width="2.4"/>'
        + '<path d="M26 62 H80" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".4"/>' + lazo(110, 46, 1, ROJO, ROJO2)
        + '<circle cx="110" cy="166" r="58" fill="' + CREMA + '"' + ST + '/>'
        + '<rect x="' + PL[0] + '" y="' + PL[1] + '" width="' + PL[2] + '" height="' + PL[3] + '" rx="13" fill="' + CREMA + '"' + ST + '/>') }; }
    if (tipo === 'cofre') { PL = [28, 236, 164, 62];
      return { vb: [220, 320], vt: [46, 120, 128, 106], f: 'r', pl: PL, svg: S('0 0 220 320', 'xm-rg-svg',
        '<defs><clipPath id="' + c + '"><path d="M16 102 Q16 44 110 44 Q204 44 204 102 Z"/></clipPath></defs>'
        + '<rect x="16" y="96" width="188" height="214" rx="10" fill="' + ORO + '"' + ST + '/>'
        + '<path d="M16 286 H204 V300 Q204 310 194 310 H26 Q16 310 16 300 Z" fill="' + ORO2 + '" opacity=".55"/>'
        + '<rect x="24" y="100" width="17" height="210" fill="' + ROJO + '" stroke="' + T + '" stroke-width="2.4"/><rect x="179" y="100" width="17" height="210" fill="' + ROJO + '" stroke="' + T + '" stroke-width="2.4"/>'
        + '<path d="M16 102 Q16 44 110 44 Q204 44 204 102 Z" fill="' + ORO + '"' + ST + '/>'
        + '<g clip-path="url(#' + c + ')"><rect x="24" y="40" width="17" height="66" fill="' + ROJO + '" stroke="' + T + '" stroke-width="2.4"/><rect x="179" y="40" width="17" height="66" fill="' + ROJO + '" stroke="' + T + '" stroke-width="2.4"/>'
        + '<path d="M52 86 Q58 60 96 52" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/></g>'
        + '<path d="M16 102 Q16 44 110 44 Q204 44 204 102 Z" fill="none"' + ST + '/>'
        + '<circle cx="32.5" cy="120" r="3.6" fill="' + ORO + '" stroke="' + T + '" stroke-width="1.8"/><circle cx="187.5" cy="120" r="3.6" fill="' + ORO + '" stroke="' + T + '" stroke-width="1.8"/><circle cx="32.5" cy="296" r="3.6" fill="' + ORO + '" stroke="' + T + '" stroke-width="1.8"/><circle cx="187.5" cy="296" r="3.6" fill="' + ORO + '" stroke="' + T + '" stroke-width="1.8"/>'
        + '<rect x="46" y="120" width="128" height="106" rx="13" fill="' + CREMA + '"' + ST + '/>'
        + '<rect x="94" y="84" width="32" height="30" rx="8" fill="' + ROJO + '"' + ST + '/><circle cx="110" cy="96" r="4.4" fill="' + T + '"/><path d="M110 98 V106" stroke="' + T + '" stroke-width="3.4" stroke-linecap="round"/>'
        + '<rect x="' + PL[0] + '" y="' + PL[1] + '" width="' + PL[2] + '" height="' + PL[3] + '" rx="13" fill="' + CREMA + '"' + ST + '/>') }; }
    if (tipo === 'bolsa') { PL = [34, 238, 152, 60];
      return { vb: [220, 320], vt: [46, 124, 128, 104], f: 'r', pl: PL, svg: S('0 0 220 320', 'xm-rg-svg',
        '<path d="M56 106 Q30 70 56 50 Q78 72 110 48 Q142 72 164 50 Q190 70 164 106 Z" fill="' + ROJO + '"' + ST + '/>'
        + '<path d="M84 64 Q88 84 82 100 M110 54 V98 M136 64 Q132 84 138 100" fill="none" stroke="' + ROJO2 + '" stroke-width="3" stroke-linecap="round"/>'
        + '<path d="M48 102 C10 150 4 268 28 298 Q110 318 192 298 C216 268 210 150 172 102 Z" fill="' + ROJO + '"' + ST + '/>'
        + '<path d="M172 102 C210 150 216 268 192 298 Q178 303 162 306 C192 262 188 160 152 102 Z" fill="' + ROJO2 + '" opacity=".6"/>'
        + '<path d="M196 110 Q206 126 198 142 M190 108 Q178 124 184 140" fill="none" stroke="' + T + '" stroke-width="7" stroke-linecap="round"/><path d="M196 110 Q206 126 198 142 M190 108 Q178 124 184 140" fill="none" stroke="' + ORO + '" stroke-width="2.8" stroke-linecap="round"/>'
        + '<rect x="44" y="92" width="132" height="19" rx="9.5" fill="' + ORO + '"' + ST + '/><path d="M62 95 l-6 13 M80 95 l-6 13 M98 95 l-6 13 M116 95 l-6 13 M134 95 l-6 13 M152 95 l-6 13 M168 95 l-5 13" stroke="' + ORO2 + '" stroke-width="2.4" stroke-linecap="round"/>'
        + '<circle cx="184" cy="102" r="10" fill="' + ORO + '"' + ST + '/>'
        + '<rect x="39" y="117" width="142" height="118" rx="19" fill="none" stroke="' + CREMA + '" stroke-width="2.4" stroke-dasharray="7 6" stroke-linecap="round" opacity=".85"/>'
        + '<rect x="46" y="124" width="128" height="104" rx="14" fill="' + CREMA + '"' + ST + '/>'
        + '<rect x="' + PL[0] + '" y="' + PL[1] + '" width="' + PL[2] + '" height="' + PL[3] + '" rx="13" fill="' + CREMA + '"' + ST + '/>') }; }
    PL = [28, 234, 164, 62];
    for (i = 0; i < 11; i++) d += '<path d="M' + (30 + i * 34) + ' 80 L' + (i * 34 - 110) + ' 316" stroke="' + ROJO + '" stroke-width="12"/>';
    return { vb: [220, 320], vt: [38, 108, 144, 114], f: 'r', pl: PL, svg: S('0 0 220 320', 'xm-rg-svg',
      '<defs><clipPath id="' + c + '"><rect x="18" y="86" width="184" height="224" rx="10"/></clipPath></defs>'
      + '<rect x="18" y="86" width="184" height="224" rx="10" fill="' + CREMA + '"/><g clip-path="url(#' + c + ')">' + d + '<rect x="18" y="290" width="184" height="20" fill="' + T + '" opacity=".12"/></g>'
      + '<rect x="18" y="86" width="184" height="224" rx="10" fill="none"' + ST + '/>'
      + '<rect x="6" y="50" width="208" height="46" rx="10" fill="' + ROJO + '"' + ST + '/><path d="M20 62 H74" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>'
      + '<rect x="93" y="50" width="34" height="46" fill="' + VERDE + '"' + ST + '/>' + lazo(110, 46, 1, VERDE, VERDE2)
      + '<rect x="38" y="108" width="144" height="114" rx="14" fill="' + CREMA + '"' + ST + '/>'
      + '<rect x="' + PL[0] + '" y="' + PL[1] + '" width="' + PL[2] + '" height="' + PL[3] + '" rx="13" fill="' + CREMA + '"' + ST + '/>') };
  }
  // cajita de adorno (sin producto), plana y con contorno: c1 papel, c2 cinta
  function cajita(c1, c2, alta){ var h = alta ? 78 : 56, y = 96 - h;
    return S('0 0 100 100', 'xm-cajita-svg', '<rect x="10" y="' + y + '" width="80" height="' + h + '" rx="6" fill="' + c1 + '"' + ST + '/><rect x="42" y="' + y + '" width="16" height="' + h + '" fill="' + c2 + '" stroke="' + T + '" stroke-width="2.4"/>'
      + '<rect x="5" y="' + (y - 12) + '" width="90" height="18" rx="6" fill="' + c1 + '"' + ST + '/><rect x="41" y="' + (y - 12) + '" width="18" height="18" fill="' + c2 + '" stroke="' + T + '" stroke-width="2.4"/>'
      + lazo(50, y - 14, 0.46, c2, c2)); }

  // ══ Cosas vistas DESDE ARRIBA para el "camino de regalos" (2026-12-06): regalos, galletas, piña, naranja, taza ═════════
  function regaloT(c1, c2, pat, ancho, c3){ var w = ancho || 120, h = 120, c = 'xmRt' + (++_nc), d = '', i, k = c3 || '#ffffff';
    if (pat === 'rayas') { for (i = -6; i < 16; i++) d += '<path d="M' + (i * 18) + ' -4 L' + (i * 18 - 70) + ' 124" stroke="' + k + '" stroke-width="7" opacity=".55"/>'; }
    else if (pat === 'lunares') { for (i = 0; i < 40; i++) d += '<circle cx="' + (12 + (i % 8) * 20 + (Math.floor(i / 8) % 2) * 10) + '" cy="' + (14 + Math.floor(i / 8) * 22) + '" r="3.6" fill="' + k + '" opacity=".7"/>'; }
    else if (pat === 'escoces') { for (i = 0; i < 9; i++) d += '<rect x="' + (8 + i * 26) + '" y="0" width="9" height="120" fill="' + k + '" opacity=".28"/><rect x="0" y="' + (8 + i * 26) + '" width="' + w + '" height="9" fill="' + k + '" opacity=".28"/><rect x="' + (20 + i * 26) + '" y="0" width="2.4" height="120" fill="' + T + '" opacity=".22"/><rect x="0" y="' + (20 + i * 26) + '" width="' + w + '" height="2.4" fill="' + T + '" opacity=".22"/>'; }
    else if (pat === 'copos') { for (i = 0; i < 12; i++) { var x = 18 + (i % 4) * 34 + (Math.floor(i / 4) % 2) * 14, y = 20 + Math.floor(i / 4) * 38; d += '<path d="M' + x + ' ' + (y - 6) + ' V' + (y + 6) + ' M' + (x - 5.2) + ' ' + (y - 3) + ' L' + (x + 5.2) + ' ' + (y + 3) + ' M' + (x - 5.2) + ' ' + (y + 3) + ' L' + (x + 5.2) + ' ' + (y - 3) + '" stroke="' + k + '" stroke-width="2" stroke-linecap="round" opacity=".75"/>'; } }
    return S('0 0 ' + w + ' ' + h, 'xm-rt-svg', '<defs><clipPath id="' + c + '"><rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="9"/></clipPath></defs>'
      + '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="9" fill="' + c1 + '"/><g clip-path="url(#' + c + ')">' + d
      + '<path d="M4 ' + (h - 22) + ' H' + (w - 4) + ' V' + (h - 4) + ' H4 Z" fill="' + T + '" opacity=".1"/></g>'
      + '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="9" fill="none"' + ST + '/>'
      + '<rect x="' + (w / 2 - 9) + '" y="4" width="18" height="' + (h - 8) + '" fill="' + c2 + '" stroke="' + T + '" stroke-width="2.4"/><rect x="4" y="51" width="' + (w - 8) + '" height="18" fill="' + c2 + '" stroke="' + T + '" stroke-width="2.4"/>'
      + '<path d="M14 16 H' + (w * 0.36) + '" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".45"/>' + lazo(w / 2, 58, 0.62, c2, c2)); }
  function galleta(){ var G = '#c07a3c', G2 = '#9a5c26';
    return S('0 0 100 112', 'xm-ga-svg', '<path d="M50 5 C63 5 70 15 68 27 C67 31 66 33 64 35 L84 33 C95 33 96 50 85 51 L66 52 L66 68 L80 91 C85 101 71 108 65 99 L50 79 L35 99 C29 108 15 101 20 91 L34 68 L34 52 L15 51 C4 50 5 33 16 33 L36 35 C34 33 33 31 32 27 C30 15 37 5 50 5 Z" fill="' + G + '"' + ST + '/>'
      + '<path d="M64 62 L78 88 C80 94 74 98 70 94 L58 76 Z" fill="' + G2 + '" opacity=".4"/>'
      + '<circle cx="43" cy="21" r="2.6" fill="' + T + '"/><circle cx="57" cy="21" r="2.6" fill="' + T + '"/><path d="M42 28 Q50 35 58 28" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
      + '<circle cx="50" cy="47" r="4" fill="' + ROJO + '" stroke="' + T + '" stroke-width="1.8"/><circle cx="50" cy="61" r="4" fill="' + VERDE + '" stroke="' + T + '" stroke-width="1.8"/>'
      + '<path d="M14 38 q4 5 0 10 M86 38 q-4 5 0 10 M24 88 q6 -1 9 4 M76 88 q-6 -1 -9 4" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>'); }
  function galletaE(){ var P = [], Q = [], i, a, r;
    for (i = 0; i < 10; i++) { a = (-90 + 36 * i) * Math.PI / 180; r = i % 2 ? 22 : 42; P.push(f1(50 + r * Math.cos(a)) + ',' + f1(52 + r * Math.sin(a))); r = i % 2 ? 15 : 30; Q.push(f1(50 + r * Math.cos(a)) + ',' + f1(52 + r * Math.sin(a))); }
    return S('0 0 100 100', 'xm-ga-svg', '<polygon points="' + P.join(' ') + '" fill="' + T + '" stroke="' + T + '" stroke-width="13" stroke-linejoin="round"/><polygon points="' + P.join(' ') + '" fill="#c07a3c" stroke="#c07a3c" stroke-width="7.5" stroke-linejoin="round"/>'
      + '<polygon points="' + Q.join(' ') + '" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-dasharray="1 0"/>'
      + '<circle cx="50" cy="52" r="3.4" fill="' + ROJO + '"/><circle cx="41" cy="44" r="2.2" fill="' + ORO + '"/><circle cx="60" cy="46" r="2.2" fill="' + VERDE + '"/><circle cx="46" cy="63" r="2.2" fill="' + VERDE + '"/><circle cx="58" cy="61" r="2.2" fill="' + ORO + '"/>'); }
  function pina(){ var d = '', i, j;
    for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) { var x = 14 + j * 14 + (i % 2) * 7, y = 22 + i * 13; if (x > 58) continue; d += '<path d="M' + (x - 8) + ' ' + y + ' Q' + x + ' ' + (y + 12) + ' ' + (x + 8) + ' ' + y + '" fill="none" stroke="' + MARRON2 + '" stroke-width="2.6" stroke-linecap="round"/>'; }
    return S('0 0 70 104', 'xm-pi-svg', '<defs><clipPath id="xmPi' + (++_nc) + '"><path d="M35 8 C58 14 64 44 60 66 C57 86 46 98 35 98 C24 98 13 86 10 66 C6 44 12 14 35 8 Z"/></clipPath></defs>'
      + '<path d="M35 8 C58 14 64 44 60 66 C57 86 46 98 35 98 C24 98 13 86 10 66 C6 44 12 14 35 8 Z" fill="' + MARRON + '"' + ST + '/><g clip-path="url(#xmPi' + _nc + ')">' + d + '<path d="M44 10 C62 22 64 60 54 92 L70 100 V0 Z" fill="' + MARRON2 + '" opacity=".35"/></g>'
      + '<path d="M30 9 Q35 0 40 9 Z" fill="' + MARRON2 + '"' + ST + '/><path d="M18 24 q3 -5 8 -3 M40 20 q5 -3 8 1" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>'); }
  function naranja(){ var d = '', i, a;
    for (i = 0; i < 8; i++) { a = i * Math.PI / 4; d += '<path d="M50 50 L' + f1(50 + 31 * Math.cos(a)) + ' ' + f1(50 + 31 * Math.sin(a)) + '" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>'; }
    return S('0 0 100 100', 'xm-na-svg', '<circle cx="50" cy="50" r="44" fill="#f08a1d"' + ST + '/><circle cx="50" cy="50" r="35" fill="#ffc15c"/>' + d + '<circle cx="50" cy="50" r="5" fill="#fff3d6"/><path d="M22 34 Q28 20 42 15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>'); }
  function taza(){
    return S('0 0 124 100', 'xm-tz-svg', '<path d="M86 34 H104 Q118 34 118 50 Q118 66 104 66 H86" fill="none" stroke="' + T + '" stroke-width="15" stroke-linecap="round"/><path d="M86 34 H104 Q118 34 118 50 Q118 66 104 66 H86" fill="none" stroke="' + ROJO + '" stroke-width="9" stroke-linecap="round"/>'
      + '<circle cx="50" cy="50" r="44" fill="' + ROJO + '"' + ST + '/><circle cx="50" cy="50" r="34" fill="#6b3d1e" stroke="' + T + '" stroke-width="2.4"/><path d="M26 44 Q34 30 50 26" fill="none" stroke="#8a5632" stroke-width="5" stroke-linecap="round"/>'
      + '<rect x="34" y="38" width="15" height="13" rx="4" transform="rotate(-14 41 44)" fill="' + CREMA + '" stroke="' + T + '" stroke-width="2"/><rect x="52" y="48" width="15" height="13" rx="4" transform="rotate(18 59 54)" fill="' + CREMA + '" stroke="' + T + '" stroke-width="2"/><rect x="40" y="58" width="13" height="12" rx="4" transform="rotate(8 46 64)" fill="#ffd9de" stroke="' + T + '" stroke-width="2"/>'
      + '<path d="M14 30 Q22 14 38 9" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".5"/>'); }

  window.XM_ARTE = { vuelo: vuelo, reno: reno, duende: duende, cascanueces: cascanueces, bolita: bolita, destello: destello, copo: copo, acebo: acebo, gorro: gorro, baston: baston, mono: mono, estrella: estrella, rama: rama, adorno: adorno, regalo: regalo, cajita: cajita, lazo: lazo, regaloT: regaloT, galleta: galleta, galletaE: galletaE, pina: pina, naranja: naranja, taza: taza,
    col: { T: T, ROJO: ROJO, ROJO2: ROJO2, VERDE: VERDE, VERDE2: VERDE2, ORO: ORO, ORO2: ORO2, BLANCO: BLANCO } };
})();

/* ── El osito y los regalitos de adorno que van bajo el árbol: dibujo con volumen, sin contorno de tinta.
   (Los perfumitos colgados del árbol son fotos reales pasadas a dibujo: navidad/perfumitos/.) ── */
(function(){
  var A = window.XM_ARTE; if (!A) return; var n = 0;
  function id(){ return 'xmJ' + (++n); }
  function svg(vb, h){ return '<svg viewBox="' + vb + '" aria-hidden="true" focusable="false">' + h + '</svg>'; }
  A.oso = function(){ var g = id(), u = 'url(#' + g + ')';
    return svg('0 0 130 140', '<defs><radialGradient id="' + g + '" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#dfa86e"/><stop offset=".6" stop-color="#b87d44"/><stop offset="1" stop-color="#87572a"/></radialGradient></defs>'
      + '<ellipse cx="38" cy="118" rx="23" ry="17" fill="' + u + '"/><ellipse cx="92" cy="118" rx="23" ry="17" fill="' + u + '"/><ellipse cx="33" cy="120" rx="10" ry="8" fill="#f3d8ae"/><ellipse cx="97" cy="120" rx="10" ry="8" fill="#f3d8ae"/>'
      + '<ellipse cx="65" cy="92" rx="34" ry="36" fill="' + u + '"/><ellipse cx="65" cy="99" rx="20" ry="22" fill="#f3d8ae" opacity=".85"/>'
      + '<ellipse cx="29" cy="85" rx="12" ry="20" transform="rotate(24 29 85)" fill="' + u + '"/><ellipse cx="101" cy="85" rx="12" ry="20" transform="rotate(-24 101 85)" fill="' + u + '"/>'
      + '<circle cx="39" cy="27" r="13" fill="' + u + '"/><circle cx="91" cy="27" r="13" fill="' + u + '"/><circle cx="39" cy="28" r="6.5" fill="#f3d8ae"/><circle cx="91" cy="28" r="6.5" fill="#f3d8ae"/>'
      + '<circle cx="65" cy="47" r="31" fill="' + u + '"/><ellipse cx="65" cy="57" rx="15" ry="12" fill="#f8e6c8"/><ellipse cx="65" cy="51.5" rx="5.5" ry="4" fill="#3a2415"/>'
      + '<path d="M65 55 V61 M58 63 Q65 68 72 63" fill="none" stroke="#3a2415" stroke-width="2" stroke-linecap="round"/>'
      + '<circle cx="53" cy="43" r="3.6" fill="#2a1a10"/><circle cx="77" cy="43" r="3.6" fill="#2a1a10"/><circle cx="54.2" cy="41.8" r="1.2" fill="#fff"/><circle cx="78.2" cy="41.8" r="1.2" fill="#fff"/>'
      + '<path d="M65 76 L43 65 Q39 76 43 87 Z" fill="#d6212f"/><path d="M65 76 L87 65 Q91 76 87 87 Z" fill="#d6212f"/><circle cx="65" cy="76" r="6.5" fill="#a50f1c"/>'
      + '<path d="M38 26 Q60 -12 95 12 Q109 24 113 46 Q101 31 86 27 Q62 18 38 26 Z" fill="#d6212f"/><path d="M36 26 Q64 10 93 24" fill="none" stroke="#fffdf7" stroke-width="10" stroke-linecap="round"/><circle cx="113" cy="48" r="8" fill="#fffdf7"/>'); };
  // caja de regalo con volumen: frente, costado (más oscuro) y tapa vista de arriba (más clara), cinta que la cruza y moño.
  // lado = -1 la da vuelta (el costado queda a la izquierda): así cada caja muestra la cara que mira al medio del montón.
  // op: { pat: 'rayas' | 'lunares' | 'tartan' | 'copos' (dibujo del papel), pc: color del dibujo, fino: 1 (hilo fino en vez de cinta) }
  A.regalito = function(c1, c2, c3, lado, op){ op = op || {}; var g = id(), pt = op.pat ? id() : '', pc = op.pc || '#fff', fino = !!op.fino, S = 'M84 50 L108 35 L108 87 L84 102 Z', LS = 'M87 37 L113 21 L113 35 L87 51 Z', LT = 'M5 37 L87 37 L113 21 L31 21 Z',
      R1 = fino ? 'M44 37 L48 37 L74 21 L70 21 Z' : 'M39 37 L53 37 L79 21 L65 21 Z', R2 = fino ? 'M17 29.6 L99 29.6 L101 28.4 L19 28.4 Z' : 'M15.4 30.6 L97.4 30.6 L102.6 27.4 L20.6 27.4 Z',
      R3 = fino ? 'M99 29.6 L101 28.4 L101 42.4 L99 43.6 Z' : 'M97.4 30.6 L102.6 27.4 L102.6 41.4 L97.4 44.6 Z', R4 = fino ? 'M95 43.1 L97 41.9 L97 93.9 L95 95.1 Z' : 'M93.6 44 L98.4 41 L98.4 93 L93.6 96 Z', rx = fino ? 44 : 40, rw = fino ? 4 : 12, u = pt ? 'url(#' + pt + ')' : '';
    function f(d, c, o){ return '<path d="' + d + '" fill="' + c + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
    var pd = '';
    if (op.pat === 'rayas') pd = '<pattern id="' + pt + '" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4.5" height="9" fill="' + pc + '"/></pattern>';
    else if (op.pat === 'lunares') pd = '<pattern id="' + pt + '" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.9" fill="' + pc + '"/><circle cx="8.5" cy="8.5" r="1.9" fill="' + pc + '"/></pattern>';
    else if (op.pat === 'tartan') pd = '<pattern id="' + pt + '" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="7" height="18" fill="' + pc + '" opacity=".7"/><rect width="18" height="7" fill="' + pc + '" opacity=".7"/><rect x="12" width="1.2" height="18" fill="#ffe082" opacity=".85"/><rect y="12" width="18" height="1.2" fill="#ffe082" opacity=".85"/><rect x="3" width=".7" height="18" fill="#fff" opacity=".45"/><rect y="3" width="18" height=".7" fill="#fff" opacity=".45"/></pattern>';
    else if (op.pat === 'copos') pd = '<pattern id="' + pt + '" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M4 1.5V6.5M1.5 4H6.5M2.2 2.2L5.8 5.8M5.8 2.2L2.2 5.8" stroke="' + pc + '" stroke-width=".9" stroke-linecap="round" fill="none"/><circle cx="11" cy="11" r="1" fill="' + pc + '"/></pattern>';
    var mono = fino
      ? '<g transform="translate(59 29) scale(.74) translate(-50 -30)"><path d="M50 31 L34 52 M50 31 L66 52" fill="none" stroke="' + c2 + '" stroke-width="3" stroke-linecap="round"/><path d="M50 30 C36 6 12 6 14 21 C16 33 38 33 50 30 C62 6 88 6 86 21 C84 33 62 33 50 30 Z" fill="none" stroke="' + c2 + '" stroke-width="3.4" stroke-linejoin="round"/><path d="M50 30 C36 6 12 6 14 21" fill="none" stroke="#fff" stroke-width="1.1" opacity=".5"/><circle cx="50" cy="30" r="4" fill="' + c2 + '"/></g>'
      : '<g transform="translate(59 29) scale(.82) translate(-50 -30)"><ellipse cx="50" cy="33" rx="30" ry="5" fill="#000" opacity=".22"/><path d="M49 30 C36 6 10 4 12 20 C14 34 36 34 49 31 Z" fill="' + c2 + '"/><path d="M51 30 C64 6 90 4 88 20 C86 34 64 34 51 31 Z" fill="' + c2 + '"/>'
        + '<path d="M46 29 C38 17 24 15 23 22 C23 28 36 30 46 30 Z" fill="' + (c3 || '#000') + '" opacity=".3"/><path d="M54 29 C62 17 76 15 77 22 C77 28 64 30 54 30 Z" fill="' + (c3 || '#000') + '" opacity=".3"/>'
        + '<path d="M40 12 C30 9 19 12 16 19" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".4"/><path d="M60 12 C70 9 81 12 84 19" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".4"/><rect x="43" y="24" width="14" height="12" rx="4" fill="' + c2 + '"/><rect x="43" y="24" width="14" height="4" rx="2" fill="#fff" opacity=".25"/></g>';
    return svg('0 0 120 110', '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>' + pd + '</defs>'
      + (lado < 0 ? '<g transform="translate(120 0) scale(-1 1)">' : '<g>')
      + '<ellipse cx="60" cy="103" rx="56" ry="5.5" fill="rgba(8,3,1,.5)"/>'
      + '<rect x="8" y="50" width="76" height="52" fill="' + c1 + '"/>' + (u ? '<rect x="8" y="50" width="76" height="52" fill="' + u + '"/>' : '') + '<rect x="8" y="50" width="76" height="52" fill="url(#' + g + ')"/>' + f(S, c1) + (u ? f(S, u) : '') + f(S, '#000', '.38')
      + '<rect x="' + rx + '" y="50" width="' + rw + '" height="52" fill="' + c2 + '"/>' + (fino ? '' : '<rect x="40" y="50" width="3" height="52" fill="#fff" opacity=".22"/>') + f(R4, c2) + f(R4, '#000', '.38')
      + '<rect x="8" y="51" width="76" height="5" fill="#000" opacity=".26"/>' + f('M84 51 L108 36 L108 41 L84 56 Z', '#000', '.26')
      + '<rect x="5" y="37" width="82" height="14" rx="1.2" fill="' + c1 + '"/>' + (u ? '<rect x="5" y="37" width="82" height="14" rx="1.2" fill="' + u + '"/>' : '') + '<rect x="5" y="37" width="82" height="14" rx="1.2" fill="url(#' + g + ')"/><rect x="5" y="37" width="82" height="2" fill="#fff" opacity=".3"/>' + f(LS, c1) + (u ? f(LS, u) : '') + f(LS, '#000', '.34')
      + f(LT, c1) + (u ? f(LT, u) : '') + f(LT, '#fff', '.2') + '<rect x="' + (rx - 1) + '" y="37" width="' + (rw + 2) + '" height="14" fill="' + c2 + '"/>' + f(R3, c2) + f(R3, '#000', '.34') + f(R2, c2) + f(R2, '#fff', '.14') + f(R1, c2) + f(R1, '#fff', '.14')
      + mono + '</g>'); };
})();
