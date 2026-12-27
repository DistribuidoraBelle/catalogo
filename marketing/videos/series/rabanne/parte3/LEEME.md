# Rabanne · Parte 3 · Phantom (la familia del futuro) — 2026-12-26, 45,5 s
Orden: Phantom 2021 (Fragrantica 68226) · Legion 2022 (71654) · Parfum 2023 (81927) · Intense 2024 (89717) · Elixir 2025
(101370) · In Red 2025 (120953). Botellas: `fimgs.net/mdimg/perfume-thumbs/dark-375x500.<ID>.2x.avif`.
- Notas (Fragrantica / rabanne.com / Nordstrom; Intense y Parfum según la página oficial): Phantom limón/lavanda/vainilla ·
  Legion lavanda/manzana/pachulí · Parfum cardamomo/lavanda/vetiver · Intense azahar/lavanda/vainilla · Elixir marino/oud/vainilla ·
  In Red ciruela/azafrán/tabaco.
- Escenario: fábrica de robots (1 imagen base + 5 variantes por edición con referencia, 433 créditos c/u: camuflaje, negro total,
  azul eléctrico, agua y plata, rojo) + salón vacío para el cierre. Base de los frascos en y=980.
- Intro (mismo esquema aprobado en la Parte 2, `intro3.py`): clip de Kling por la fábrica (2.121), "parte 3" manuscrita, PHANTOM en
  cromo hecho por IA (675; base con la ortografía + estilo del INVICTUS), "la familia" / "del futuro" en manuscrita, el Phantom sube
  adelante tapando solo la parte de abajo de la palabra, caen los otros 5 y el estadio... la fábrica se va a luz blanca.
- Música: arreglo propio de "Marte, el que trae la guerra" (Holst, dominio público) en clave sci-fi, a full todo el video.
- Subtítulos: espacio entre palabras 30 (con 16 el contorno de las palabras sin resaltar se pisaba: "Elfrascoesun…").
- Cierre: igual que las otras partes (B cromada + manuscrita + web en letra del logo). Ya cortado el fundido final.

## v2 (2026-12-26, pedidos de Ger)
- Intro: brazos robóticos que bajan desde arriba traen cada letra de PHANTOM (la palabra de la IA cortada en 7 letras) y la arman
  letra por letra; otro brazo baja el frasco y lo suelta adelante. Brazo: imagen generada (190 créditos) recortada con rembg (`arm2.png`
  en el scratchpad; se rehace con el mismo pedido). Todo en `intro3.py`.
- Notas: cada nota la sostiene un brazo que cuelga desde arriba (inclinado 72°, en `piezas()`), sin flotar sola.
- El primer Phantom (Fragrantica 68226) venía con las partes de vidrio semitransparentes: se le pone debajo un relleno gris acero del
  mismo contorno (si se vuelve a bajar la botella, repetir).

## v3 (2026-12-26) — Ger: "las manitos que ponen el título, malísima calidad; todo en la misma toma"; notas "que salgan de los costados"
- Intro = UN clip de Kling (2.121) entre dos imágenes generadas sobre la fábrica (675 c/u, referencia: fábrica + PHANTOM cromo):
  inicio con P-H-A-N ya paradas y los brazos de la fábrica bajando T-O-M; final con PHANTOM gigante armado detrás de la plataforma.
  Estirado ×1,32 (se ve a velocidad real). El último cuadro es el fondo del primer perfume (sin destello entre la intro y el Phantom).
  Sin textos encima. Se descartaron los brazos pegados por código y las letras que bajaban.
- Notas: cada ingrediente viene YA agarrado por una pinza robótica en la misma imagen (generadas: 3 imágenes en columna con la pinza
  entrando desde la izquierda, 190 c/u, cortadas por filas → `nh/<nota>.png`, tamaños en `notas-pinzas.json`). Entran de costado,
  una fila por nota (y=540/850/1170), la de la derecha espejada. Descartado: pinzas colgando de arriba (tapaban las otras notas).

## v4 (2026-12-26)
- El "corte brusco" entre la intro y el primer perfume era UN cuadro en blanco: `rend.js` sacaba la captura antes de que cargara el
  fondo nuevo al empezar cada tanda. Ahora espera a que carguen todas las imágenes de cada cuadro (vale para todas las series).
- Intro 1,24 s más corta (de 6,64 a 5,4 antes de acelerar): se reduce a la mitad el silencio después de "la familia del futuro";
  el clip de Kling se reparte en 162 cuadros. Todos los tiempos corridos.
- Phantom Elixir (101370): las patas venían semitransparentes en la foto ("pie roto"); relleno de acero debajo, como el Phantom 2021.
- COMPLETA (2026-12-27, 49 s): se sumó Phantom Rock 2026 (148787, bergamota/lavanda/vainilla) en una fábrica-recital rosa;
  In Red pasa a "el más intenso" y Rock cierra la lista. Nota bergamota con la pinza robótica (generada desde la del limón).
  Cierre en 4 + 3 centrado.
