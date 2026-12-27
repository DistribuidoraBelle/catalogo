# Rabanne · Parte 6 · Fame (la familia de las estrellas) — 2026-12-27, 61,5 s
LÍNEA COMPLETA (Ger: "te estás dejando muchos afuera"; regla: la serie cubre TODA la línea, buscar flanker por flanker en
Fragrantica): Fame 2022 (74962) · Blooming Pink 2023 (79469, colección, mismo jugo) · Parfum 2023 (83498) · Intense 2024 (89716) ·
In Love 2025 (120952) · Winter Crush 2026 (141395, colección, mismo jugo) · Pink 2026 (148785) · Gummies Citrus Sweety (145955) ·
Marshmallow Baby (145954) · Peachy Girl (145956), los tres 2026.
- Escenas: pedido de Ger, SIN plataforma dorada: cada perfume en una situación de fama distinta (alfombra roja de estreno, gala de
  flores rosa, gala negra, festival en la Riviera, fiesta de San Valentín, estreno nevado, pasarela rosa, premios pop amarillos,
  camarín rosa, terraza al atardecer). El frasco va parado sobre el piso (top 1420, alto 640) con una sombra de contacto (`gsh`).
- Intro en una toma: Kling entre FAME de marquesina con las lamparitas apagadas y prendidas (base `base.html`, Anton).
- Notas grandes a los costados (filas 840/1100/1350). Cartel final con 10 frascos en 2 filas de 5.
- Música: arreglo propio de "Les Toreadors" (Carmen, Bizet, dominio público), con power desde el primer segundo.
- `rend.js` saltea cuadros existentes: borrar antes de re-renderizar. Revisado el video final perfume por perfume.
- v2 (Ger): la B del cierre en MARQUESINA de lamparitas como FAME (imagen prendida 918 + apagada 433; `cierre-b3d/finM.py`:
  aparece apagada, ~1 s real después se prende en barrido de izquierda a derecha con destello, recién ahí la web). Música: se
  recortan los primeros 1,3 s de la pista (arrancaba en silencio) para que el power suene desde el primer cuadro.
- v3 (Ger): en el cierre el AMBIENTE queda iluminado y solo la B arranca apagada y se prende (imagen apagada = la prendida con solo la B reemplazada por máscara, `finM.py … bmask.png`; el destello solo sobre la B). No oscurecer toda la escena.
