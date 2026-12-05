# Bharara Rome · Parte 1 (La familia Born in Roma) — 2026-12-04
- Motor: `index.html` (estilo F de Club de Nuit vestido de Roma: mármol + columnas + laureles, moneda dorada en la intro). Datos: `data.js` (escenas) + `timing.js` (CUES/WORDS de Scribe).
- Las notas (`img/<nota>_N.png`) se copian de `marketing/notas-recortes/` (no están duplicadas acá).
- Frascos: imágenes oficiales de bhararabeauty.com (Shopify, recortadas con rembg isnet). Inspiraciones: Fragrantica (fimgs.net).
- Voz: Dante seductor (eleven_v4, 0.42/0.85/0.45, speed 1.0) + atempo 1.05. En el TTS: "Rome"→"Rom", "Pour Homme"→"Pur Om", web→"distribuidora Bel, punto com".
- Música: ElevenLabs Music (`music.json`), −16.5 dB + sidechain bajo la voz (−17 LUFS).
- Render: `node rend4.js $PWD frames a-b` (4 en paralelo) → ffmpeg 30 fps + mix.
- Cambios de Ger (2026-12-04): frascos ADELANTE de la moneda en la intro; "MAST / PERFUME" en dos renglones, más grande. En "Inspirado en"
  se esconden frase, notas, sticker y palabra: quedan las dos botellas grandes lado a lado (Bharara a la izq., inspiración a la der., mismo alto).
  Final = una escena más del estilo (palabra gigante BELLE, notas, moneda dorada con la B., web grande en píldora dorada).
  Video 10% más rápido: render con SPD=1.1 y audio con atempo=1.1. Usar `rend5.js` (reintenta si Chromium falla y retoma frames hechos).
- v3 (2026-12-04): el "tilde" de los seg 14 y 28 era el primer cuadro de cada tanda de render (imágenes sin cargar) → `rend5.js` precarga
  todas las escenas antes de capturar. Inspiración: botellas encimadas (Valentino atrás a la der., Bharara adelante). Etiquetas elegantes
  (fondo oscuro + doble marco dorado + Cinzel dorado) en vez del sticker cómic. Final nuevo: fondo oscuro con rayos y bokeh dorados,
  B. gigante dorada (`img/logoB_gold.png`), banda con la web cruzada encima y todas las notas del video explotando DETRÁS de la B.
  Música: arranca en el seg 2 del tema (sin la entrada), sin acelerar, −14 dB, sidechain suave (ratio 2.5) + golpe x3 al inicio.
- v4: etiquetas = placa en el tono de cada perfume (fondo c1, borde y línea c2, chico en mayúsculas + grande en blanco); Ger rechazó
  el sticker cómic y la placa "dorado berreta". Final: B dorada SIN el punto (`img/B_gold.png`), centrada, con corona de notas alrededor,
  sin rayos y sin banda cruzada; web abajo en blanco con subrayado dorado. Se cortó de la voz "Se vienen los nuevos de Roma"
  (88.45→90.25 s del audio original) y el final quedó 1.4 s después de la última palabra.
- v5: título de la intro = "LA SERIE" + logo real de Bharara en dorado (`img/bh_gold.png`, sale de la tabla `marcas`, id 8, upscale ×4).
  Medalla más grande (R 345) con laurel nuevo (`laurel2`: hojas con degradé dorado y nervadura). Final: 40 notas en dos anillos que giran
  suave en sentidos opuestos alrededor de la B, con vaivén.
