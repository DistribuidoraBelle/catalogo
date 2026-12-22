# Rabanne · prueba "La bóveda" (2026-12-22)
18 s: intro (puerta de bóveda dorada que gira y se abre, salen lingotes, "1 MILLION · PARTE 1 · EL ORO") + escena de 1 Million
(palabra gigante ORO arriba, frasco, notas reales mandarina/pomelo/menta/cuero, lingotes, sticker, pastillas de notas, placa 2008).
Fondo = malla de discos de metal dorados (los vestidos de Rabanne de 1966). Todo por código, sin créditos de imagen.
- Voz Dante (TTS eleven_v4, atempo 1.05), tiempos por palabra con Scribe → `w.json`. Música ElevenLabs (electro-pop dorado).
- `img/` no se sube: frasco = Fragrantica 3747 (avif → png con Chromium y recorte), notas de `marketing/notas-recortes/`,
  B = `marketing/marca/logoB_white.png`.
- Render: `OUT=fr node rend.js $PWD 0-540` (30 fps) y mezcla con ffmpeg (música −10 dB con sidechain, alimiter level=disabled).
