# Bharara Rome · Parte 1 (La familia Born in Roma) — 2026-12-04
- Motor: `index.html` (estilo F de Club de Nuit vestido de Roma: mármol + columnas + laureles, moneda dorada en la intro). Datos: `data.js` (escenas) + `timing.js` (CUES/WORDS de Scribe).
- Las notas (`img/<nota>_N.png`) se copian de `marketing/notas-recortes/` (no están duplicadas acá).
- Frascos: imágenes oficiales de bhararabeauty.com (Shopify, recortadas con rembg isnet). Inspiraciones: Fragrantica (fimgs.net).
- Voz: Dante seductor (eleven_v4, 0.42/0.85/0.45, speed 1.0) + atempo 1.05. En el TTS: "Rome"→"Rom", "Pour Homme"→"Pur Om", web→"distribuidora Bel, punto com".
- Música: ElevenLabs Music (`music.json`), −16.5 dB + sidechain bajo la voz (−17 LUFS).
- Render: `node rend4.js $PWD frames a-b` (4 en paralelo) → ffmpeg 30 fps + mix.
