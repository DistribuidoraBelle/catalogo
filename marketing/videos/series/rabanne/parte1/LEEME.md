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

## v2 (2026-12-24, pedido de Ger: "tarda en arrancar, es lento, Dante con más entusiasmo, música más alegre")
- Sin el cuadro quieto de la puerta: el video arranca con la puerta ya moviéndose (Kling desde 0,6 s, 4,4 s) y la voz a los 0,1 s.
  El "…la familia 1 Million" sigue sonando cuando ya se ve el primer perfume (la voz del 1 Million arranca recién cuando termina el intro).
- Huecos más cortos (0,2 s antes y 0,3 s después de cada perfume) y todo ×1,2 → 65 s.
- **Dante con más entusiasmo: stability 0,30 · style 0,70 · speed 1,06** (antes 0,42 / 0,45 / 1,0).
- **Música más alegre** (sigue delicada): "Bright, uplifting and playful luxury fragrance advertisement music, delicate sparkling celesta and
  piano melody, light bouncy pizzicato strings, soft shaker and finger snaps, joyful and glamorous, elegant and happy, golden mood,
  108 bpm, major key, no vocals". La de 80 bpm le pareció "caída / triste".

## v3 (2026-12-24, pedidos de Ger)
- **Notas EN MOVIMIENTO, no pintadas en el fondo** ("son una foto, quiero que pasen por delante como antes"): fondos nuevos `bg2/<id>.png`
  SIN notas flotando (solo detalles en el piso: corona, licor, rosa); las notas son recortes reales de `marketing/notas-recortes/` animados
  en `piezas()`: 9 salen del frasco y flotan atrás (explosión + deriva + giro) y 4 grandes y desenfocadas cruzan por delante de la cámara.
- **Al abrirse la bóveda se ven los 7 juntos**: escena `G` con `bg2/grupo.png` (7 pilas de lingotes en curva, puertas adentro) + los 7
  frascos reales parados encima (sombra + reflejo), con acercamiento lento y un destello que los recorre; recién después se nombran uno por uno.
- **Cierre aparte, la B estilo Rabanne**: lingote de oro grande (`bg2/lingote.png`, IA) con "LOS ENCONTRÁS EN / B. / BELLE /
  distribuidora belle.com / FINE GOLD · 999.9" GRABADO por código (máscara `lingote-mascara.html` → hundido + borde de luz y sombra), con
  brillo que lo recorre y destellos. Sin la B chiquita de abajo en esa placa.

## v4 (2026-12-24, pedidos de Ger)
- **Fuera la escena aparte con los frascos pegados** ("una foto 2D plana pegada, horrible"). Tampoco sirvió componer las fotos en la imagen de
  la bóveda ni pasarlas por IA para armonizar: siguen siendo planas. Kling O3 con las fotos de referencia lo BLOQUEA la moderación (las
  etiquetas dicen la marca) y puede cobrar igual (~4.070 créditos).
- **Ahora la bóveda es 3D por código** (`boveda3d/`): `escena.html` (three.js 0.170) = la imagen de la bóveda con sus 7 lugares vacíos
  (`bg2/sala7.png`, IA) montada sobre una malla con su profundidad (Depth-Anything-V2-Small; se cortan los triángulos estirados y atrás va
  un plano lejano de relleno) + los 7 frascos como OBJETOS 3D: la silueta real de cada foto (`shapes.json`, contorno del recorte) extruida
  con biselado, la foto de Fragrantica de frente y cantos de metal (color tomado del borde de la foto) que reflejan la bóveda, sombra de
  contacto y luz de arriba. La cámara entra despacio (parallax real). `shot.js` saca los cuadros con Chromium + SwiftShader, servido por
  http (los módulos no cargan desde file://). Imágenes y profundidad NO van al repo (regla de media).
- **Una sola toma**: Kling de la puerta → en los últimos 0,7 s la cámara se mete en la abertura con un golpe de luz dorada que llena el
  cuadro → sigue el empuje dentro de la bóveda 3D con los 7 (sin corte a otra imagen).
- **Notas prolijas**: solo recortes limpios (`CLEAN` en `index.html`; fuera la manzana partida, pétalos con borde borroso, avellana cortada,
  azafrán con flor, etc.), tres alturas ESPEJADAS a cada lado del frasco (`SLOTS`), cada nota entra deslizándose cuando Dante la nombra y queda
  flotando; adelante solo dos piezas grandes desenfocadas en las esquinas. Más tiempo al final de cada perfume (+0,85 s).

## v5 (2026-12-24) — Ger rechazó la v4: "que se ahoga la luz y entra a la bóveda en otra toma"
- **Una sola toma de verdad**: los 7 frascos 3D van ADENTRO del clip de Kling, en los estantes de lingotes que se ven al abrirse la
  puerta (arriba del mueble el 1 Million; estante 1: Intense · Lucky · Elixir; estante 2: Royal · Million Gold · Gold Elixir), girados
  hacia el centro para que se vea el canto. Seguimiento del interior con SIFT + RANSAC cuadro a cuadro (solo la zona de los estantes),
  suavizado; máscara de la puerta = donde el cuadro no coincide con el interior del último cuadro (así la puerta los tapa al pasar).
  `capa.html`/`capa.js` dibujan la capa de frascos (three.js, sin fondo) y `componer.py` arma: sombra de contacto, color del ambiente,
  desenfoque parejo. El final del clip va en cámara lenta interpolada (minterpolate) + un acercamiento suave hacia los estantes.
  Sin golpe de luz ni otra escena. (La bóveda 3D aparte de la v4, `escena.html`/`shot.js`, quedó sin usar.)
- Fuera las dos notas grandes desenfocadas de adelante (pedido de Ger).

## v6 (2026-12-24) — FINAL de la intro: SIN frascos en la bóveda
- Ger: "está horrible todo, vamos sin eso… que se abra la bóveda y empiecen los perfumes". La intro es solo el clip de Kling de la puerta
  (0,3–3,8 s normal + el final en cámara lenta interpolada para llenar la voz) y después los perfumes. `boveda3d/` queda como intento
  descartado (bóveda 3D aparte y frascos 3D seguidos en la toma: los dos rechazados). **No volver a meter los frascos en la bóveda.**

## v7 (2026-12-24) — cierre con la B de oro (Ger: "el lingote es horrible; la B grande estilo Rabanne y la web abajo, el fondo igual")
- Fondo: el mismo de la placa del lingote con el lingote BORRADO (`bg2/fondoFin.png`, edición gpt-image-2.5 de `bg2/lingote.png`, 433 créditos)
  + una sombra suave al centro. La B: `bgold.png` = la B del logo (`marketing/marca/logoB_white.png`) pasada a oro pulido por código
  (relieve por mapa de altura, bandas de metal, brillo especular) con filete oscuro y sombra; un brillo la recorre (`#fsw` con máscara de la
  misma B), destellos, "LOS ENCONTRÁS EN" arriba y la web en una píldora negra con borde dorado y letras de oro. Escena `F` de `index.html`.

## Música (2026-12-26)
- Video 10 % más rápido (todo ×1,32) y pruebas de música: lujo moderno / disco funk / orquestal, y **arreglo propio del Bolero de Ravel**
  (obra de dominio público; la grabación generada es nuestra). Regla de Ger: música conocida solo si la OBRA es de dominio público y la
  GRABACIÓN es propia (nada de grabaciones de sellos ni temas de artistas de los 50 en adelante).

## v8 (2026-12-26)
- Música disco funk; notas ~35 % más grandes y más abiertas (mismos SLOTS que la Parte 2); cierre con "los encontrás en" en manuscrita + web en la letra del logo, en oro.
- Final: se cortan los últimos 1,3 s (el fundido a negro se veía feo, pedido de Ger); el audio termina con un fundido de 0,35 s.
