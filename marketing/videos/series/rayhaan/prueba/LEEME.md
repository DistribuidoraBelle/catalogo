# Rayhaan · serie en plastilina (prueba Wolf / Aquatica / Kiss, 2026-12-12)
Solo texto (los videos, imágenes y audios NO van al repo). Flujo:
1. Escena con IA (gemini-3-pro-image, ref = foto del frasco) con el personaje sosteniendo el frasco.
2. Animación Kling 3 Pro desde esa imagen (sin audio). Si hay que estirarla, `minterpolate` a 30 fps (solo con movimientos lentos;
   con caminatas rápidas mejor generar el clip largo, 13 s, a velocidad real).
3. `track2.py`: reemplaza el frasco de la IA por la FOTO REAL en cada cuadro (SIFT contra la imagen fija, afín parcial,
   interpolación de cuadros perdidos + suavizado Savitzky-Golay), deja delante patas / nieve / garras (`rules_*.json`, máscaras por color)
   y le iguala luz y color a la escena (`paste2`).
4. `index.html` (motor): estantería de cajitas → zoom a cada cajita, textos de plastilina, notas recortadas, placa de inspiración
   de plastilina con foto del original, logo B. de plastilina + web en cartelito; `rend.js` / `st.js` para cuadros y pruebas; `mix.py` audio
   (voz Dante, música, pops, sonidos de personajes: aullido, tucán, beso).
