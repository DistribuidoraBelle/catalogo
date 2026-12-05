# JPG · Parte 1 · La familia Le Male (2026-12-05)
- Motor: `index.html` (lee `data.js` + `timing.js`). 7 fondos JPG (`BG`): marin (rayas + anclas en grilla), capitan (azul + botones
  dorados), miel (rayas miel + panal + gotas), terciopelo (ciruela + rombos dorados), tatuaje (corazones y estrellas old school),
  neon (rayas azul neón), flores (rayas verde agua + azahar). Paleta por fondo en `TH`.
- Intro: cuadros del video Kling de `../demo/` (carpeta `iv/`, no se sube) + logo real de JPG.
- Cada perfume: palabra gigante, notas, frase a mano, dato del diseñador (placa), y LA FICHA (frasco + nota estrella + 2 ocasiones
  en círculos, todo desde la derecha). Fotos de ocasión: Pixabay.
- Notas desde `marketing/notas-recortes/` (copiar a img/ con build_data.py si hace falta).
- Voz Dante (`make_voice.py`, TTS_FIX en guion.py: Le Male→"Le Mal", Gaultier→"Goltié"…), música `music.json` (french electro pop),
  render `SPD=1.1 OUT=frames node rend5.js $PWD a-b`, audio voz atempo 1.1 + música −26 dB + sidechain.
