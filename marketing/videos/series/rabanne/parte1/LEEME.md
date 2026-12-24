# Rabanne · Parte 1 · El oro (familia 1 Million) — 2026-12-24, 67,5 s
Orden: intro bóveda (Kling, con el logo real grabado) → 1 Million · Intense · Lucky · Elixir · Royal · Million Gold · Gold Elixir →
cierre "¿Con cuál te quedás? Comentá el número" con los 7 frascos numerados + "Los encontrás en distribuidorabelle.com".
- **Fondos:** uno por perfume, ElevenLabs gpt-image-2.5-sunburst (190 créditos c/u), bóveda con pirámide de lingotes con la punta VACÍA y
  las notas volando; SIN marca ni producto en el pedido (si no, moderación). Lucky: lingotes de plata. Royal: cortinas rojas y corona.
  Coordenadas de la punta de cada pirámide (`top`, `cx`) en `cfg.json` → `seg`.
- **Frascos:** Fragrantica (3747, 17472, 48903, 71708, 79159, 95641, 102755) avif → png con Chromium y recorte; al Intense se le
  cortó el reflejo de abajo (alto 890).
- **Voz:** Dante, una toma por bloque (`lineas.py`), tiempos con Scribe (`stt.json`). **Música:** celesta (la elegida), 70 s.
- **Armado:** `index.html` (render(t) a 30 fps, sin acelerar) → `node rend.js index.html 222 2328 fr` + `… 0 222 ov solo` (subtítulos sobre
  la puerta: 2,4 s de cuadro quieto + 5 s de Kling). Se acelera todo ×1,15 al final (`setpts`, voces con `atempo`), voces `loudnorm -15`,
  música `loudnorm -20` × 0,85 con sidechain suave.
