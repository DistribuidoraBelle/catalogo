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

  window.XM_ARTE = { vuelo: vuelo, reno: reno, duende: duende, cascanueces: cascanueces, bolita: bolita, destello: destello, copo: copo, acebo: acebo, gorro: gorro, baston: baston, mono: mono, estrella: estrella, rama: rama,
    col: { T: T, ROJO: ROJO, ROJO2: ROJO2, VERDE: VERDE, VERDE2: VERDE2, ORO: ORO, ORO2: ORO2, BLANCO: BLANCO } };
})();

/* ── Juguetes, frascos y regalitos del living (árbol 4): dibujo con volumen, sin contorno de tinta ── */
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
  A.tren = function(){ var r = id(), v = id(), o = id();
    function rueda(x, y, q){ return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="#22202c"/><circle cx="' + x + '" cy="' + y + '" r="' + (q * 0.62).toFixed(1) + '" fill="#d6212f"/><circle cx="' + x + '" cy="' + y + '" r="' + (q * 0.26).toFixed(1) + '" fill="#f6cf75"/>'; }
    return svg('0 -14 232 134', '<defs><linearGradient id="' + r + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef3b48"/><stop offset="1" stop-color="#b3111e"/></linearGradient><linearGradient id="' + v + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27a56b"/><stop offset="1" stop-color="#0c6039"/></linearGradient><linearGradient id="' + o + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0bd"/><stop offset=".5" stop-color="#f1c04c"/><stop offset="1" stop-color="#b9820f"/></linearGradient></defs>'
      + '<rect x="20" y="40" width="24" height="22" rx="2" fill="#d6212f"/><rect x="30" y="40" width="4" height="22" fill="#f6cf75"/><rect x="48" y="44" width="22" height="18" rx="2" fill="#f1c04c"/><rect x="57" y="44" width="4" height="18" fill="#178a55"/>'
      + '<rect x="8" y="58" width="80" height="34" rx="6" fill="url(#' + v + ')"/><rect x="8" y="70" width="80" height="6" fill="url(#' + o + ')"/>'
      + '<rect x="86" y="82" width="20" height="5" rx="2" fill="#22202c"/>'
      + '<rect x="186" y="22" width="14" height="24" fill="url(#' + o + ')"/><rect x="181" y="15" width="24" height="9" rx="3" fill="url(#' + o + ')"/>'
      + '<rect x="138" y="42" width="76" height="32" rx="16" fill="url(#' + r + ')"/><rect x="104" y="66" width="114" height="26" rx="6" fill="url(#' + r + ')"/>'
      + '<rect x="104" y="26" width="42" height="48" rx="5" fill="#a50f1c"/><rect x="113" y="35" width="24" height="19" rx="3" fill="#fff5d6"/><rect x="97" y="19" width="56" height="10" rx="4" fill="url(#' + o + ')"/>'
      + '<circle cx="166" cy="42" r="9" fill="url(#' + o + ')"/><rect x="150" y="56" width="62" height="5" rx="2.5" fill="url(#' + o + ')"/><circle cx="215" cy="56" r="6.5" fill="#fff3b0"/><path d="M216 92 L230 104 H204 Z" fill="url(#' + o + ')"/>'
      + rueda(28, 98, 13) + rueda(68, 98, 13) + rueda(124, 97, 15) + rueda(164, 100, 12) + rueda(196, 100, 12)
      + '<rect x="120" y="94" width="80" height="4.5" rx="2" fill="#f6cf75"/>'
      + '<g fill="#fff" opacity=".85"><circle cx="196" cy="6" r="7"/><circle cx="207" cy="-3" r="5.5"/><circle cx="188" cy="-4" r="4.5"/></g>'); };
  A.frasco = function(t){ var g = id(), u = 'url(#' + g + ')', c = id(), uc = 'url(#' + c + ')';
    var tapa = '<linearGradient id="' + c + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a6f12"/><stop offset=".35" stop-color="#fff0bd"/><stop offset=".6" stop-color="#f1c04c"/><stop offset="1" stop-color="#a57a1c"/></linearGradient>';
    if (t === 1) return svg('0 0 60 104', '<defs><radialGradient id="' + g + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe3ec"/><stop offset=".55" stop-color="#f59ab5"/><stop offset="1" stop-color="#c8527a"/></radialGradient>' + tapa + '</defs>'
      + '<ellipse cx="30" cy="100" rx="22" ry="3.5" fill="rgba(20,10,10,.25)"/><rect x="24" y="32" width="12" height="14" fill="#f3e7ea"/><circle cx="30" cy="22" r="12" fill="' + uc + '"/><rect x="21" y="30" width="18" height="6" rx="2" fill="' + uc + '"/>'
      + '<ellipse cx="30" cy="70" rx="25" ry="28" fill="' + u + '"/><ellipse cx="30" cy="72" rx="11" ry="12" fill="#fffdf7" opacity=".92"/><path d="M12 62 Q14 48 24 44" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3.5" stroke-linecap="round"/>');
    if (t === 2) return svg('0 0 60 104', '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#15151c"/><stop offset=".4" stop-color="#3a3a48"/><stop offset="1" stop-color="#0c0c11"/></linearGradient>' + tapa + '</defs>'
      + '<ellipse cx="30" cy="100" rx="19" ry="3.2" fill="rgba(20,10,10,.25)"/><rect x="20" y="6" width="20" height="26" rx="2" fill="' + u + '"/><rect x="20" y="6" width="20" height="4" fill="' + uc + '"/><rect x="24" y="30" width="12" height="6" fill="' + uc + '"/>'
      + '<rect x="13" y="34" width="34" height="64" rx="5" fill="' + u + '"/><rect x="13" y="58" width="34" height="14" fill="' + uc + '"/><rect x="17" y="40" width="4" height="52" rx="2" fill="#fff" opacity=".28"/>');
    return svg('0 0 60 104', '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".5" stop-color="#f0b94a"/><stop offset="1" stop-color="#c98416"/></linearGradient>' + tapa + '</defs>'
      + '<ellipse cx="30" cy="100" rx="23" ry="3.5" fill="rgba(20,10,10,.25)"/><rect x="19" y="6" width="22" height="24" rx="3" fill="' + uc + '"/><rect x="24" y="28" width="12" height="12" fill="#f1eee6"/>'
      + '<rect x="7" y="38" width="46" height="60" rx="8" fill="' + u + '"/><rect x="7" y="38" width="46" height="60" rx="8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>'
      + '<rect x="17" y="56" width="26" height="22" rx="2" fill="#fffdf7"/><rect x="21" y="62" width="18" height="2" fill="#c98416"/><rect x="23" y="68" width="14" height="2" fill="#c98416" opacity=".6"/><rect x="12" y="44" width="5" height="46" rx="2.5" fill="#fff" opacity=".5"/>'); };
  A.regalito = function(c1, c2, c3){ var g = id();
    return svg('0 0 100 100', '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>'
      + '<ellipse cx="50" cy="96" rx="44" ry="4" fill="rgba(20,10,10,.28)"/><rect x="9" y="40" width="82" height="55" rx="3" fill="' + c1 + '"/><rect x="9" y="40" width="82" height="55" rx="3" fill="url(#' + g + ')"/><rect x="44" y="40" width="12" height="55" fill="' + c2 + '"/>'
      + '<rect x="5" y="29" width="90" height="16" rx="3" fill="' + c1 + '"/><rect x="5" y="29" width="90" height="16" rx="3" fill="url(#' + g + ')"/><rect x="5" y="29" width="90" height="5" rx="2.5" fill="#fff" opacity=".2"/><rect x="43" y="29" width="14" height="16" fill="' + c2 + '"/>'
      + '<path d="M49 30 C36 6 10 4 12 20 C14 34 36 34 49 31 Z" fill="' + c2 + '"/><path d="M51 30 C64 6 90 4 88 20 C86 34 64 34 51 31 Z" fill="' + c2 + '"/><path d="M46 29 C38 17 24 15 23 22 C23 28 36 30 46 30 Z" fill="' + (c3 || '#000') + '" opacity=".28"/><path d="M54 29 C62 17 76 15 77 22 C77 28 64 30 54 30 Z" fill="' + (c3 || '#000') + '" opacity=".28"/><rect x="43" y="24" width="14" height="12" rx="4" fill="' + c2 + '"/>'); };
})();
