# Rabanne · prueba "La bóveda" con IA (2026-12-23) — 13,5 s
Pedido de Ger: combinar la opción A (oro + notas) y la B (bóveda): la bóveda con el logo de Rabanne adelante, hecha con IA e
integrada; se abre y aparecen los perfumes como lingotes.
- **Puerta:** ElevenLabs gpt-image-2.5-sunburst (flujo `bHsOSO7LAAIr8IB9pR6S`). La IA inventa el logo ("EVO") aunque le pases la
  referencia → se le pidió la placa LISA y el logo REAL (`marcas` id 53) se grabó por código (hundido, con borde de luz y sombra:
  script en python dentro del historial de la sesión; máscara del logo, oscurecer ×0,6 dentro, borde claro abajo-derecha y oscuro
  arriba-izquierda). Después **Kling 3 Pro, 5 s, imagen → video** (5.090 créditos): el volante gira y la puerta se abre; el logo se
  mantiene bien.
- **Adentro:** fondo IA SIN producto (pirámide de lingotes con la punta vacía, estantes de oro, notas volando) + frasco REAL de
  Fragrantica 3747 puesto encima con sombra y reflejo (`esc2.html`: acercamiento lento, brillo que recorre el frasco, chispas, placa
  "1 MILLION · 2008", pastillas de notas a tiempo de la voz, subtítulos). **Nombrar la marca o mandar el frasco con su texto a la IA
  = bloqueado por moderación (y cobra igual).**
- Voz Dante en dos tomas (0,3 s y 6,0 s), tiempos con Scribe; sonido de la puerta = el audio que trae Kling; música del intento anterior.
- Render: `node rend.js esc2.html 150 405 fr` (escena) y `node rend.js esc2.html 0 150 ov solo` (subtítulos sobre el video de la puerta);
  Kling 24 fps → 30 con `minterpolate`.

## Ajustes de Ger (2026-12-24) — versión aprobada para seguir
- Video 15 % más rápido (`setpts=PTS/1.15`, voces con `atempo=1.15`): 11,7 s.
- Voz adelante (`loudnorm I=-15` por toma); música desde el primer cuadro (fade-in 0,25 s), `loudnorm I=-20` × 0,85 y
  sidechain suave (threshold 0,06, ratio 2). Con volumen 0,16 + ratio 3 la música "no se distinguía".
- **Música elegida: la de celesta** (ElevenLabs music_v1, 14 s): "Sophisticated luxury fragrance advertisement, soft ambient pads,
  delicate celesta and piano arpeggios, light pizzicato strings, airy and glamorous, golden and elegant, slow 80 bpm, subtle soft
  pulse, no vocals". La electro-pop de antes: "horrible". Para la serie: música delicada, de perfumería.
