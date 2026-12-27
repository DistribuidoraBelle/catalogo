# Rabanne · Parte 2 · El trofeo (familia Invictus) — 2026-12-26, 72,7 s
Orden (por año): Invictus 2013 · Intense 2016 · Legend 2019 · Victory 2021 · Platinum 2022 · Victory Elixir 2023 · Parfum 2024 ·
Aqua 2025 · Victory Absolu 2025 · Elixir 2026. IDs Fragrantica en `cfg.json` → `seg` (botellas: `fimgs.net/.../dark-375x500.<ID>.2x.avif`).
- **Notas** (confirmadas en tiendas, 2026-12-26): Invictus pomelo/marino/ámbar gris · Intense azahar/pimienta negra/ámbar ·
  Legend marino/geranio/ámbar rojo · Victory limón/incienso/vainilla · Platinum absenta/pomelo/pachulí · Victory Elixir
  lavanda/incienso/tonka · Parfum lavanda/pimienta rosa/sándalo · Aqua pomelo/marino/maderas ambaradas · Victory Absolu
  pimienta negra/ámbar/sándalo · Elixir sal mineral/ciprés/vainilla. En pantalla, absenta = anís estrellado y ciprés = rama de pino
  del banco de notas.
- **Fondos**: 10 podios generados (gpt-image-2.5, 190 créditos c/u; prompts sin marca), cada uno con el color de su frasco, y el
  de la placa final (salón de trofeos vacío). Base del frasco (`top`) medida a ojo sobre cada podio.
- **Intro**: la misma puerta de Kling de la Parte 1 (cuadros 0–199 del montaje en cámara lenta), con voz "Rabán, parte dos: el trofeo…".
- **Voz** Dante (`lineas.py`, mismos ajustes que la Parte 1), tiempos con Scribe (`stt.json`). Todo ×1,32 al final (como la Parte 1 v7+).
- **Música**: arreglo propio generado de "En la gruta del rey de la montaña" (Grieg, dominio público; la grabación es nuestra).
- Cierre: los 10 numerados en dos filas de 5 + la B de oro con la web (mismo cierre que la Parte 1, sobre el salón de trofeos).

## v2 (2026-12-26, pedidos de Ger)
- **Sin la bóveda** (era de la Parte 1): intro propia en el salón de trofeos (escena `I`): acercamiento lento, haces de luz, papelitos
  plateados y dorados cayendo, "RABANNE / El trofeo / PARTE 2 · INVICTUS" en Cinzel + Cormorant. Hecha por código, sin créditos.
- **Frascos bien apoyados**: base (`top`) medida sobre el BORDE DE ADELANTE de la tapa de cada podio (antes flotaban), sin el
  balanceo vertical y con sombra de contacto oscura proporcional al frasco. El Victory Absolu va en el escalón de arriba.
- **Notas más grandes** (~35 % más) y más hacia los costados.
- **Música con fuerza todo el video**: nuevo arreglo de Grieg pedido "a full desde el primer segundo" (`grieg2`); medido: −14 dB parejo
  de punta a punta (el anterior arrancaba en −38 dB).
- **Cierre nuevo**: B 3D cromada + web elegante (ver `../cierre-b3d/`). La Parte 1 tiene el mismo cierre en oro.

## v3 (2026-12-26) — Ger: "la intro parece un PowerPoint berreta, tiene que atrapar al instante"
- **Intro con gancho**: clip de Kling 2.5 (2.121 créditos) desde una foto generada del túnel de un estadio (190 créditos): la cámara
  corre por el túnel y sale a la cancha. 0–2,2 s el túnel va acelerado; al salir, destello + golpe. Encima (escena `I`, se renderiza
  transparente con `solo` y se pega sobre los cuadros del clip): "RABANNE" → "PARTE 2" que cae de golpe con temblor → "EL TROFEO"
  gigante dorado con explosión de papelitos → "LA FAMILIA INVICTUS" + los 10 frascos cayendo numerados + "10 PERFUMES" → "DE LOS
  GANADORES" → el Invictus 1 vuela a cámara y destello al primer podio. Temblor de pantalla también sobre el fondo (misma fórmula en el
  armado con Python). Golpes y "whoosh" generados con ElevenLabs (efectos de sonido). Sin subtítulos durante la intro.
- **Cierre legible** (Ger: "las letras del final no se ven nada"): "LOS ENCONTRÁS EN" en pastilla oscura con borde y la web grande en
  Playfair Display 800 dentro de un recuadro oscuro con borde (`cierre-b3d/finF.py`). La B 3D no cambió. Igual en la Parte 1.

## Rechazos de Ger sobre los textos (2026-12-26) — NO repetir
- Ger: la intro nueva (túnel + golpes + frascos) le GUSTÓ. Pidió sacar el título "El trofeo": el protagonista es **INVICTUS**.
- Rechazó TODOS los estilos de texto probados: letras gruesas Montserrat/Cinzel con degradé dorado/plateado, 4 tipografías
  (deportiva, ancha, serifa de lujo, futurista), editorial blanco, cine con destello azul, y **texto 3D extruido de metal**
  ("parece hecho con el Word, muy berreta"). La B 3D del cierre SÍ le gusta (solo la B).
- Recuadros y pastillas detrás del texto: NO ("desentonan con la calidad del video").
- Lección: no seguir probando estilos a ciegas; pedirle una referencia (captura de un reel o publicidad) y copiar ESE nivel.
- Pendiente: voz nueva de la intro grabada ("Rabán, parte dos… ¡Ínvictus! La familia de los ganadores", `voz/intro_new` en el
  scratchpad, ya no existe); idea aprobada: INVICTUS como letras gigantes en la cancha (falta resolver CÓMO sin que se vea berreta).

## v4 (2026-12-26) — referencia de Ger: póster "CHAMPIONS" (cromo grueso + manuscrita blanca + copa adelante)
- INVICTUS: lo dibuja la IA (gpt-image-2.5 con edición, 675 créditos) tomando de base una palabra armada por código (para que
  la ortografía salga bien) y de estilo un recorte SOLO de la palabra de la referencia (la imagen entera la bloquea la moderación:
  tiene escudos y jugadores). Fondo transparente. "la familia" / "de los ganadores" / "parte 2" en Yellowtail blanca (`textos-manuscrita.html`).
  El Invictus sube ADELANTE de la palabra, como la copa del póster. Armado: `intro3.py` (Python, sobre los cuadros del clip de Kling).
- Voz de la intro regrabada: "Rabán, parte dos… ¡Ínvictus! La familia de los ganadores."
- Cierre: "los encontrás en" en la manuscrita + web en metal hecho por IA (cromo P2 / oro P1). **A Ger NO le gustó la letra de la
  web** (pendiente). La B 3D sigue igual. Parte 1 con música disco funk.
- v5: la web pasó a la **letra del logo de Belle (Cormorant Garamond 700)** en el mismo metal que la B (cromo / oro), hecha con la
  IA tomando de base el texto en esa letra y de material la B (675 créditos c/u). La versión deportiva gruesa de la web se descartó.
- v6: sin el zoom del frasco al final de la intro: el estadio se va a luz blanca y desde el blanco aparece el primer podio. Subtítulos de la intro vieja fuera.
- v7: sacado el reflejo de la botella dada vuelta (`#rf`) que en la base de cada podio se veía como una marca de agua (Ger lo marcó). No volver a usar ese reflejo.
- Final: se cortan los últimos 1,3 s (el fundido a negro se veía feo, pedido de Ger); el audio termina con un fundido de 0,35 s.
- Portada (2026-12-26): túnel del estadio + "Serie Rabanne · parte 2" manuscrita + INVICTUS cromo + el Invictus adelante (sin tapar la palabra) + "la familia de los ganadores" + B + web en letra del logo.
- COMPLETA (2026-12-27, 100 s): 15 frascos en orden de salida: Invictus 2013 · Silver Cup Collector 2014 (25528, en su caja) ·
  Aqua 2016 (34506, pomelo/pimienta rosa/marino) · Intense 2016 · Aqua 2018 (48760, pomelo/violeta/ámbar gris) · Legend 2019 ·
  Onyx Collector 2020 (58872, jugo original) · Victory 2021 · Platinum 2022 · Victory Elixir 2023 · Parfum 2024 · Aqua 2024
  (95981) · Aqua 2025 · Victory Absolu 2025 · Elixir 2026. 5 estadios nuevos (plata, amanecer en la pileta, olas, ónix, hielo).
  Cierre en 3 filas de 5. Música rehecha (Grieg, 135 s; la pista anterior se había perdido del scratchpad) sin silencio inicial.
- v2 completa: Silver Cup con la foto del frasco plateado que mandó Ger (sin la caja; recortado del fondo blanco).
