# Serie Bharara Rome (3 partes) — motor común
- Cada parte: `guion.py` (textos + colores + notas + inspiración) → `python3 build_data.py` (data.js + copia notas del banco) →
  `python3 make_voice.py` (Dante eleven_v4 + atempo 1.05, Scribe, timing.js) → música `music.json` (POST /v1/music) →
  `SPD=1.1 OUT=frames node rend5.js $PWD a-b` (4 en paralelo) → mezcla (voz atempo 1.1, música desde el seg 1-2, −26 dB mean,
  sidechain 2.5, golpe x3 al inicio) → ffmpeg.
- `index.html` es el mismo motor para las 3 (lee `window.SCN` y `window.PART` de data.js; sirve para cualquier cantidad de frascos).
- Parte 2: fotos de Rome Elixir y My Spirit = las que mandó Ger (Google Shopping y oasisperfumesusa.com), recortadas sin la caja.
