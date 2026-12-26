# Contexto — Marketing / Instagram de Distribuidora Belle

> Historia y aprendizajes del trabajo de contenido para @distribuidora.belle. Leer junto con `CLAUDE.md`.
> Objetivo general: embellecer el Instagram y producir contenido que venda, "de la mejor forma marketinera posible".

## Identidad visual de la WEB (referencia de marca)
- Paleta: crema `#faf8f4`, dorado/acento `#c4965a` (en dark `#e8b86d`), charcoal `#1a1a1a`, borde `#e8e3db`.
- Tipografías: **DM Sans** (sans) + **Cormorant Garamond** (serif itálica, para títulos y precios).
- Motivos: líneas finas doradas, luz cálida radial detrás del producto, mayúsculas chicas con letter-spacing.
- El favicon/amarillo de la empresa es mostaza-dorado.
- OJO: este estilo elegante/boutique es el de la WEB, pero **Ger NO lo quiere para los videos** (ver abajo).

## Etapa 1 — Portadas de Historias Destacadas ✅ ENTREGADO
32 portadas 1080×1080 ("Opción A"):
- Fondo vistoso = color dominante del perfume; recorte del producto; banda blanca con el **título grande**
  (Baloo 2) + ícono de color de la sección; anillo negro (preview en círculo de IG).
- 20 categorías (Perfumes, Ellas, Ellos, Unisex, Árabes, Importados, Novedades, Más vendidos, Combos,
  Regalos, Decants, Ofertas, Catálogo, Servicios, Cómo comprar, Envíos, Mayorista, Asesoría, Reseñas,
  Contacto) + 12 meses de "Clientes felices".
- Entregado: `board_SETA.png` (tablero de las 32 en círculo) + `Belle_destacadas_A.zip` (las 32) + 3
  tableros divididos (`board_1_categorias`, `board_2_secciones`, `board_3_meses`) en alta resolución.

### Aprendizajes técnicos de las portadas (reproducible)
- **Recorte de fondo (cutout) que funciona** para frascos translúcidos/ámbar (evita "pelos" blancos):
  flood-fill desde el borde (mantiene el frasco sólido en vez de agujerearlo) + quitar islas de alfa chicas:
  ```
  convert p<id>.jpg -bordercolor white -border 2 -fuzz 13% -fill magenta -draw "color 0,0 floodfill" \
    -fuzz 0 -transparent magenta -shave 2x2 -channel A -morphology Erode Octagon:1 +channel \
    \( +clone -channel A -separate +channel -threshold 40% -define connected-components:area-threshold=800 \
       -define connected-components:mean-color=true -connected-components 4 -threshold 40% \) \
    -alpha off -compose CopyOpacity -composite -trim +repage cut<id>.png
  ```
  Verificar siempre el recorte sobre fondo magenta (delata halos/agujeros). Si un frasco de **vidrio
  transparente** se rompe igual (reflejo pegado a la base), **usar otro producto opaco** (fue la decisión
  final de Ger). Productos opacos (CK One Shock, Asad Black, D&G The One negro, 212 VIP Black, Scandal,
  latas JPG, Phantom, Yara, Bade'e, Fakhar) recortan limpio.
- **Color de fondo** = color dominante del producto, extraído del histograma (imagemagick `-colors 8`),
  pasado a HSL y normalizado a vivo (S≈0.62–0.9, L≈0.58), excluyendo casi-blanco/negro/gris.
- Títulos de las portadas: grandes (hasta ~138px) y un poco arriba, para que se lean en el círculo chico de IG.
- Los generadores (`genA.js`, `boardA.js`, `board3.js`, `popById.json`) vivían en el scratchpad (efímero):
  si hay que retocar portadas, se regeneran con el método de arriba.

## Etapa 2 — Historias / Videos  ⚠️ EN ITERACIÓN (Ger rechazó varias tandas)
**Importantísimo: no repetir estos errores.** Orden cronológico de lo rechazado:

1. **Plantillas planas** (3 estilos estáticos "Pop/Comic", "Premium/Editorial", "Moderno/Clean" + 3
   animadas con un solo efecto de entrada). → *"re simplón", "poco profesional"*.
2. **Cine elegante / boutique** (3 videos: fondo oscuro dorado con rayos y polvo de oro; crema con
   guirnalda botánica dibujándose + pétalos; editorial charcoal con serif grande; todo con Cormorant
   itálica, líneas doradas, grano, letterbox). → **"mucho peores", "parece que los hizo una señora de
   70 años", "todo lo contrario a esto quiero".** El estilo elegante/serif/dorado = NO para videos.
3. **Hype / Urbano** (3 videos: oscuro, neón verde ácido / cyan-magenta cyberpunk con grilla synthwave /
   rosa eléctrico; tipografía gigante Bebas+Anton, glitch/RGB-split, sparks, speed lines, tickers,
   cortes al ritmo). Ger **eligió esta dirección** en una pregunta, pero **rechazó la ejecución**:
   *"no me gusta absolutamente nada, es un tema de tus capacidades"*.

### Conclusión de Ger y plan acordado
- Atribuyó la baja calidad a **mis capacidades/herramientas**, no solo al estilo.
- Pidió **instalar skills de diseño/video IA** (hecho: 24 skills vetadas e instaladas, ver CLAUDE.md) y
  **arrancar una sesión nueva** (las skills cargan al iniciar sesión).
- **Próximo paso al retomar:**
  1. Usar de verdad las skills de motion instaladas (remotion-motion-graphics, motion-video-director,
     guizang-product-video, video-hyperframes, frame-*) — tienen reglas anti-"video genérico de IA".
  2. Para calidad cine real (footage foto-real), evaluar **conseguir créditos de Higgsfield** (MCP
     conectado, 0 créditos) o una **`GEMINI_API_KEY`** para Nano Banana — ahí está el salto grande.
  3. Antes de producir, **mostrar referencia/estilo y confirmar con Ger** (ya rechazó 3 direcciones; no
     quemar otra tanda a ciegas). Pedirle una cuenta/video de referencia que le guste para clonar el look.
- Datos reales para las piezas (precios de muestra usados): CK One Shock $71.900, Asad Black $64.700,
  Yara Rosa $61.900, Odyssey Mandarin Elixir $88.000, Fakhar Men Black $60.800, Oud Mood Elixir $40.200,
  Yara Tous $52.700. Precio de venta = `precio_min_ars`.

### Etapa 2 — dirección que SÍ gustó (2026-11-14)
- Ger quiere **todo gratis, hecho por código** (nada de IA paga: ni Higgsfield ni Gemini).
- Le gustaron **los 3 estilos** de muestra (cuadros 1080×1920 con foto real del producto):
  **A · Póster pop** (color plano del perfume, League Gothic gigante cortada en los bordes, precio en tarjeta blanca),
  **B · Suizo/grilla** (fondo #F1EEE6 con grilla, Inter Tight 800, un punto rojo #E63022),
  **C · Collage/sticker** (fondo lila, papel rasgado, frasco como sticker con borde blanco, Permanent Marker, sello "-15%").
  *"Mucho mejor ahora, va mejorando rotundamente."*
- **Recortes: NUNCA puede quedar nada del fondo blanco** (huecos de manijas, línea del piso, halos).
  Usar `herramientas/recorte_limpio.py` (saca huecos encerrados, banda de piso, halo) y revisar SIEMPRE el
  `--check` (magenta + negro) antes de usar un recorte.
- **Segunda línea de contenido: videos INFORMATIVOS** del mundo del perfume (tipos de perfume, notas,
  concentraciones, familias olfativas, etc.), con estética propia. Después se suman a la **Academia Belle**
  (pestaña Academia de `index.html`, código en `js/catalogo-1.js` → `_acRender`, datos `_AC_CONC`).
  Referencia que pasó Ger (reel subido como archivo; Instagram está bloqueado en el entorno): explainer de
  86 s de otra tienda, "¿perfume de día o de noche?". Lo que lo hace bueno:
  - **Gancho con intriga**: "Si usás este perfume a la mañana…" + frasco con "?" + "al final te digo".
  - **Un solo mundo continuo** (sin cortes): cielo naranja/violeta en diagonal que pasa de día a noche, sol y
    luna que se mueven, **reloj** arriba que avanza (06:44 → 21:00) = la metáfora es el hilo del video.
  - **Capítulos** con barra de progreso ("Capítulo 1/4 · Las capas", El calor, La noche, El veredicto).
  - Ciencia visual simple: moléculas como bolitas que se evaporan de la "piel", fórmulas (limoneno,
    vainillina), termómetro, "10.000 veces más volátil", tarjetas de íconos (cítricos/verdes/acuáticos).
  - **Voz en off + subtítulos tipo karaoke** abajo; titular grande arriba con la palabra clave en amarillo.
  - **Cierre que vende**: revela 2 productos reales (9AM Dive de día / 9PM Black de noche) con sus notas y
    CTA "Escribinos NOCHE por mensaje directo".
  Ger quiere esa ESTRUCTURA con **otra estética** propia de Belle.

### Marca en los videos
- **Logo de Belle = "B."** (B serif + punto cuadrado redondeado). Archivos: `marketing/marca/logoB_{ink,white,yellow}.png`
  (transparentes, sacados del favicon). Debajo, "DISTRIBUIDORA BELLE" chico, DM Sans con mucho letter-spacing.
  **Usarlo con delicadeza**: chico, en el cierre; no gigante ni en todas las escenas.
- Bordes de recortes: en el estilo póster pop **cero borde blanco/claro** — `recorte_limpio.py` ya suaviza el
  contorno y "sangra" el color del interior al borde. La foto del Go Mango es chica (845 px): no agrandarla de más.

### Voz
- Ger grabó su voz y no le gustó → **voz con ElevenLabs** (conector MCP, plan free 10.000 caracteres/mes).
  Primera prueba: voz "Julieta - Argentine Warm & Friendly" (id YLtqUTaEXb7a9MAYuJu4), modelo eleven_v4.
  Los MP3 se bajan de `elevenlabsusercontent.com` (permitido en el entorno "catalogo").

### Reglas fijas de los videos (Ger, 2026-11-14)
- **Marca de agua**: logo "B." blanco + "DISTRIBUIDORA BELLE" chiquito, **abajo y centrado, en TODO el video**
  (anti-robo), tamaño delicado (~52 px de alto en 1080×1920, top 1786).
- **Palabra clave del CTA = "BELLE"** ("Escribinos BELLE por mensaje directo"), no otra.
- Videos guardados en `marketing/videos/<nombre>/` (fuente HTML + render.js + MP4).
- ElevenLabs gratis **bloqueó la cuenta** ("unusual activity… proxy or VPN") al generar desde el entorno cloud:
  Ger genera los bloques desde su navegador y me pasa los MP3. Bloque 1 (Dante) ya está.

### Bot de Instagram (pendiente, idea)
- El bot de WhatsApp es la edge function `belle-whatsapp` (repo aparte "belle-whatsapp", deploy por GitHub
  Actions; NO está en este repo). Está separado en canal (`whatsapp.ts`) y cerebro (`cerebro.ts`, `prompt.ts`,
  `catalogo.ts`, `precios.ts`, `pedido.ts`…). Para Instagram se agrega un canal `instagram.ts` + rama del webhook
  para `object: "instagram"` (DMs) y `comments` (responder comentarios y mandar el privado por "private reply"),
  reutilizando el mismo cerebro. Requiere: IG profesional vinculada a una Página de FB, la app de Meta con el
  producto Instagram y permisos `instagram_manage_messages` / `instagram_manage_comments` (+ App Review).

### ✅ APROBADO: Academia 01 · Concentraciones (2026-11-14) — "me encantó"
- Archivo: `marketing/videos/academia-01-concentraciones/` (index.html + frases.py/timing.js + MP3 de Dante + MP4).
- **Fórmula que funcionó (repetir en los próximos de la Academia):**
  1. **Gancho 0–15 s = tipografía cinética GIGANTE** a pantalla completa (Baloo 2 800, 300–620 px, auto-ajuste al
     ancho), **un corte de color por frase** (mostaza #F4B63A / negro / blanco / coral #FF5A4E), efectos variados
     (golpe con rebote, caída, letras que saltan, temblor, recuadro que se dibuja, letra hueca, tachado en vivo) y
     **emojis chicos** (84 px) que rebotan. Al final del gancho la capa sube y aparece la maqueta normal.
     (El primer gancho, con frasco "?" en tarjeta, NO enganchaba.)
  2. Cuerpo: fondo mostaza con puntitos, barra de capítulos 1/4…4/4, titular Baloo con palabra en recuadro blanco,
     tarjeta blanca con borde negro y sombra dura, **ilustraciones de producto reales (botellas SVG de vidrio con
     la cantidad marcada adentro)** — nada de gráficos simples —, subtítulos karaoke con palabra clave resaltada.
  3. Cierre: fondo negro, "Escribinos **BELLE**", marca de agua B. fija.
- **Voz: Dante** (ElevenLabs, id DzZyY3xqjLUXGaT9wykC, eleven_v4), generada por bloques (~400–550 caracteres) —
  el texto entero de una vez daba "busy". Tiempos de cada frase con `ffmpeg silencedetect` → `frases.py` → `timing.js`.

## Usos de historia pedidos (para cuando se defina el estilo)
Producto/Novedad · Oferta (precio tachado + %) · Combo (2 productos) · Llegó stock · Reseña de cliente.
Más adelante: campañas por fecha (Black Friday/Cyber, Navidad, Día de la Madre), reels, prueba social.


## Voces ElevenLabs (plan Starter desde 2026-11-15, uso comercial incluido)
- **Dante** (masculina) — voice_id `DzZyY3xqjLUXGaT9wykC`. Voz de la Academia 01–06 y del Especial 01.
- **Belle Femenina (AR)** (diseñada, rioplatense con voseo) — voice_id `7hwWxK75z20rN4syVI8W`. Elegida por Ger (opción B) para los próximos videos.
- **Belle Amigo (AR)** (diseñada 2026-11-26, masculina, rioplatense, cercana, tono de amigo, NO locutor) — voice_id `lblwNVaHPGL4uKNo501H`. Elegida por Ger para Black Friday (rechazó las voces de locutor de radio/TV: "hacela más amigable y no tan locutor"). **A Ger LE ENCANTÓ en el video 3 de Black Friday ("Descuentos de verdad") → guardarla para usar a futuro.** Ajustes que se usaron: eleven_v4, stability 0.6, similarity 0.85, style 0.15. Para el arranque "Black Friday" la toma aguda le sonó afeminada: usar stability alta / style bajo.
- Modelo `eleven_v4`, flow `W8ZOFVuCySGeyTjKmjMC`, 1 toma por bloque.

## Música — REGLA DE GER: NUNCA repetir música entre videos (cada video lleva una pista nueva y distinta)
- SIN percusión hecha con ruido blanco (hats/palmas/shaker suenan a "estática" en el celu): usar percusión tonal + lowpass 6 kHz a la pista. Mezcla final con limitador, NO loudnorm (hace "respirar" el fondo).
- VOZ: NO usar loudnorm dinámico (la voz de ElevenLabs viene a ~-28 LUFS y al subirla 13 dB de golpe suena "saturada, como que satura el micrófono"). Cadena: highpass 70 + treble -2 dB a 7 kHz + acompressor suave (thr -24, ratio 2.5) + ganancia lineal a -17 LUFS + alimiter 0.8.
- Toda nota con fundido de entrada/salida (si no, chasquidos: el especial 01 sonaba "roto" por eso). Verificar saltos de muestra antes de mezclar.
- Ducking suave (ratio ~2, release ~900 ms), nada de bombeo. Nivel: música a ~-29 dB de media (Ger la quiere bajita; -26 le pareció un pelín alto) (medir con volumedetect; cada pista tiene distinto volumen, no usar un % fijo).
- Usadas: Academia 05 = house 120 BPM (beat.py) · Academia 06 = nu-disco (power.py v2) · Especial 01 = sunny funk-pop 112 BPM (musica_especial01.py).

## Música aprobada (histórico)
- Videos con ritmo: **nu-disco** (`marketing/videos/academia-06-proyeccion-estela/musica_power.py`, variante 2), siempre bajita (volume 0.13 + sidechain para que la voz sea protagonista).
- Suaves para otros videos: `marketing/musica/favoritas-suaves/` (le encantaron, guardadas para más adelante).


## CIERRE DE LOS VIDEOS (regla nueva de Ger, 2026-11-17)
- De ahora en más los videos NO terminan con "escribinos BELLE por DM". Terminan mandando a la web:
  voz: "…lo encontrás en distribuidorabelle.com" + pantalla final "LOS ENCONTRÁS EN / logo B. / distribuidorabelle.com".
- Fotos de perfumes en videos: SOLO LA BOTELLA, sin caja, fondo transparente (Fragrantica thumbs `fimgs.net/mdimg/perfume-thumbs/dark-375x500.<id>.2x.avif` vienen con alfa). Nada de recortes con pedazos blancos.
- Voz de las series y publicidades: Dante.

## Series — ajustes Odyssey P1 v4 (2026-11-17)
- Intro de cada serie: **dorado, claro y llamativo** (fondo champagne/dorado con rayos y destellos, logo de la marca como "planeta" dorado con los frascos orbitando). Ger rechazó el fondo oscuro tipo espacio.
- En la transición "Parte X" los frascos **siguen orbitando igual** (nada de giro/flip 2D, a Ger no le gustó).
- Cada perfume lleva, además de la frase poética, una **línea marketinera** en voz + **sticker estallido** amarillo (ej. "🔥 ROMPECUELLOS / EL MÁS VENDIDO", "💖 GUSTA A TODAS", "🎁 IDEAL PARA REGALAR").
- Pronunciación: en el texto del TTS escribir **"distribuidora Bel, punto com"** (si no, Dante dice "beye").
- Audio: `alimiter` SIEMPRE con `level=disabled` (si no, aplica auto-ganancia y clipea a 0 dB).
- Tiempos de frase: transcribir la voz con ElevenLabs Scribe (timestamps por palabra) es más confiable que adivinar con silencedetect.

## Series de perfumes — regla de contenido (2026-11-17)
- Las series hablan de **TODOS los perfumes de la línea**, estén o no en catálogo y tengan o no stock (pedido de Ger). No filtrar por stock.
- Agrupar por estilo, ~7-8 por video (si son más, no hay drama).
- Inspiraciones: usar la ficha (`fichas_perfume`); si no hay dato confiable, preguntar a Ger antes de grabar. Si es "composición propia que va para el lado de X", mostrar las botellitas de referencia en fila con el cartel dorado.
- **Armaf Odyssey (33 perfumes, 4 partes):**
  1. Dulces (9): Mandarin Sky, MS Elixir, MS Vintage, Black Forest, Dubai Chocolat, Candee, Marshmallow, Toffee Coffee (Amore Caffè), Soda Pop (Tonka Cola).
  2. Intensos (8): Homme, Homme White, Spectra, Spectra Blue (Ultra Male), Artisto, Revolution, Aoud (Initio Oud for Greatness), Eau de Montagne.
  3. Frescos (7): Aqua, Tyrant, Limoni Fresh, Bahamas (Le Sel d'Issey), Mega Man (YSL Y EDP), Wild One (Sauvage), Nexus (Acqua di Giò Profumo).
  4. Frutales, florales y Spicy Collection (9): Li'chi Lush (Harrods Ruby Naga), Pink Pop (Kurky MFK), French Kiss (Vanilla Powder + toque Delina), Go Mango, Femme White (→ Gucci Bloom / Valentino Donna / Coco Mademoiselle), Femme Black (→ Good Girl / My Burberry Black), Bloody Hot (propia, trago Bloody Mary), Jalapeach-O (propia), Ring My Bell (propia → Santal 33).

## Club de Nuit — ESTILO F aprobado (2026-11-18) ❤️ "lo amé"
- Cada serie tiene estilo propio. Club de Nuit = **estilo F**: palabra gigante (Anton) DETRÁS del frasco + **explosión congelada de notas REALES recortadas** (una por una, distintos tamaños, sin fondo) + fondo de color por perfume + cámara que avanza lento. Código: `marketing/videos/series/clubdenuit-parte1/estilo_F/` (scene.js genérico + cfg.js por parte + guiones en scratchpad `guiones.py`).
- Rechazados antes: Odyssey-like, lux v1-v3, editorial (A), estudio claro (B), tráiler (C), cómic (D), neón (E), sumergido (G).
- **Notas reales:** banco de recortes en `marketing/notas-recortes/` (~59 notas, índice `indice.js`). Se generan con ElevenLabs (seedream-5-pro, 2 notas por imagen sobre fondo blanco, "spread apart") + rembg isnet + componentes conexas. NADA de fotos de pilas de frutas: siempre objetos individuales.
- **Intro:** logo Armaf como medallón dorado con brillo que sube desde abajo y pisa ~1/4 de los frascos. **SIN "¡Arrancamos!"** (ni voz ni efecto): del intro pasa directo al primer perfume.
- **Logo Belle + www.distribuidorabelle.com SIEMPRE en pantalla** (marca de agua abajo, todo el video).
- **Voz por perfume:** arranca con una **frase emocional dirigida a la gente** ("Si buscás elegancia, es este", "Nadie se resiste a este aroma", "Te van a preguntar qué tenés puesto"…) y después nombre, notas, frase y "inspirado en". La frase emocional también va escrita a mano (Caveat) arriba del frasco.
- **Cierre:** "¿Con cuál te quedás? Comentalo." + "Y si querés ver las otras partes de la serie, o más series de perfumes, están todas en nuestro perfil: ¡seguinos!" + placa web.
- Foto del Man Improved: armada desde la del Man (jugo ámbar más oscuro + tapa gunmetal) porque la original tenía bordes rotos. Ger nota al instante cualquier borde roto.
- **SINCRONÍA (lección 2026-11-18):** NO alinear con silencios (`align.py` + silencedetect): con voces sin pausas se corre hasta 2-3 s y Ger lo nota. Usar SIEMPRE la transcripción de ElevenLabs Scribe con tiempos por palabra (`_taller/align_stt.py`, `build_part.py n stt`; API `POST /v1/speech-to-text` model_id=scribe_v1, timestamps_granularity=word).
- ElevenLabs por API: la key de Ger está guardada en el entorno (header xi-api-key, la inyecta el proxy). TTS: `POST /v1/text-to-speech/DzZyY3xqjLUXGaT9wykC` con model_id eleven_v4. Sirve cuando el conector MCP se cae.

### Música de las series (2026-11-19)
- **Ahora la música se genera con la API de música de ElevenLabs** (`POST /v1/music`, `{prompt, music_length_ms}`). La calidad es muy superior a la sintetizada por código; Ger no quiere volver a la sintética ("deprimente").
- El flujo: se generan 5-6 previews de 30 s sobre el video con voz, Ger elige y después se genera el tema completo.
- **Hawas Parte 1:** quedó la **1 Tropical house**.
- **Nu-disco funk (opción 3):** a Ger le gustó para **otra parte de la serie Hawas**. Usarla en una próxima parte.
- Los prompts están en `marketing/videos/series/_taller/musica_hawas/prompts.txt`.

### Hashtags (2026-11-19)
- Ger confirmó que **en su cuenta Instagram le deja poner muchos hashtags** (no lo bloquea al límite de 5). Usar **~30 hashtags** por texto (marca + categoría + nicho + virales).

### Fondos animados (2026-11-21)
- Los escenarios se pueden **animar con IA**: ElevenLabs connector, video `veo-3.1-fast-generate-001`, 9:16 1080p 8 s, sin audio, ~4850 créditos c/u. Usar la **imagen del escenario como start_frame** (se sube por URL pública de raw.githubusercontent del repo) y prompt "locked-off static camera… pedestal perfectly still… only the background animates…". Así el pedestal queda en el mismo lugar y el `ped` medido sigue sirviendo.
- En el motor: escena `vid_<nombre>` → frames en `fotos/vid_<nombre>/f%04d.jpg` (ffmpeg), reproducidos en cámara lenta 0.5x con ida y vuelta (función `SH()` en scene.js; render espera la carga de cada frame).
- Ger pidió esto para la Parte 4 (fuego que se mueve, rayos que explotan, etc.) y para los Apex (Parte 8: circuito, F1 híbrido, Gran Turismo).


## Black Friday 2026 — audiovisual (2026-11-26)
- Piezas en `marketing/videos/blackfriday-2026/` (1080x1920, reel + historia). Estética = la del sitio: negro + rojo #e4000f, Archivo Black / Oswald, piso negro brillante con humo rojo (fondo Seedream + Veo animado).
- Imagen 1 y Video 1 ("esta noche 00 hs") entregados. Voz: Belle Amigo. Música: ElevenLabs Music electro (m1).
- Titular "HASTA 50% OFF": el 78% de la base es falso (Shirley May de Swiss Arabian con precio de lista mal cargado). Máximo real 57%.
- Pendientes: Video 2 (ofertas con precio tachado: Bottled Night, Light Blue PH, Le Beau Paradise Garden, Azzaro PH, Hawas Atlantis, Kit Asad) e Imagen 2 ("último día", sábado).


## Contenido para seguidores (2026-11-27)
- Ger eligió 2 formatos: **"Frená en tu signo"** (versión hombre y mujer, 12 signos, 3 perfumes por signo) y la serie **"El perfume para…"** (cita, gym, oficina, boliche, casamiento, verano, entrevista, día a día).
- Maquetas con motion graphics planos le parecieron "berretas": quiere **video IA real** que actúe lo que se relata (ej. cita: pareja que se abraza cuando la voz dice "que te quieran abrazar").
- Voz de "El perfume para…": **Dante con un toque seductor**.
- **Frená en tu signo (decisiones de Ger 2026-11-27):** le ENCANTÓ el fondo IA del signo (constelación dorada que se vuelve el animal de fuego, ej. carnero de Aries; Veo 3.1, prompt en `marketing/videos/seguidores-pruebas/`). Para abaratar: **1 clip por signo compartido** entre versión hombre y mujer; el signo queda dorado como está, y las **estrellitas del fondo celestes (hombre) o rosas (mujer)**. La voz Belle Amigo NO le quedó para este video: elegir entre las 8 opciones (mística mujer A-C, hombre cinematográfico D-F, Dante, Belle Femenina).
- **El perfume para… / cita:** la pareja tiene que ser de aspecto argentino promedio (piel clara), no afro: es el público de Ger. Se le pasaron 10 opciones de pareja para elegir.

## 🗂️ TINTERO — "El perfume para… tu primera cita" (guion APROBADO por Ger 2026-11-29, hacer después)
Tutorial de consejos (NO recomendar perfumes puntuales). Voz Dante seductor, pareja 1 (`marketing/videos/seguidores-pruebas/fuentes/pareja1_vertical.jpg`), música R&B suave nueva, ~35 s. Cada truco con ✓/✕ en pantalla.
- 0–3 s · él en el espejo con el perfume · "¿Tenés una cita? Cinco trucos de perfume… y el tercero casi nadie lo sabe." · 5 TRUCOS · tu primera cita
- 3–9 s · él se perfuma el cuello detrás de la oreja → corte: se saludan con beso en la mejilla, ella lo huele, cierra los ojos y sonríe enamorada del olor · "Uno: ponételo en el cuello, detrás de la oreja. Cuando te salude con un beso… te va a oler." · ✓ CUELLO, DETRÁS DE LA OREJA
- 9–14 s · él tira dos disparos y deja el frasco · "Dos: no te bañes en perfume. Dos o tres disparos alcanzan. Se descubre de cerca, no se anuncia desde la puerta." · ✓ 2–3 DISPAROS · ✕ 10 DISPAROS
- 14–19 s · ella en el tocador se perfuma las muñecas sin frotar · "Tres: no te frotes las muñecas. Rompés el perfume y dura la mitad." · ✕ NO FROTES
- 19–24 s · ella crema en el cuello y después perfume · "Cuatro: ponételo sobre la piel hidratada. Dura muchísimo más." · ✓ PIEL HIDRATADA = DURA EL DOBLE
- 24–29 s · cena con velas, ella se inclina hacia él · "Cinco: para la noche, algo cálido y dulce. Lo fresco dejalo para el día." · ✓ NOCHE: CÁLIDO Y DULCE
- 29–32 s · el abrazo (clip ya hecho: `seguidores-pruebas/fuentes/cita_p1.mp4`) · "Hacé todo esto… y te van a querer abrazar."
- 32–38 s · cierre estilo Hawas · "Encontrá tu perfume en distribuidora Bel punto com. Seguinos, que se viene: el perfume para el gym. ¿Y vos… cuál de estos trucos no sabías?"
Producción: 4 clips Veo 3.1 nuevos con la misma pareja (espejo, saludo/olfateo, tocador, cena).
Serie "El perfume para…": cita → gym → oficina → boliche → casamiento → verano → entrevista → día a día.

## Serie AFNAN "LA LIGA DEL 9" (estilo CÓMIC) — en curso 2026-11-29
Inspiraciones confirmadas por Ger:
- 9am (White): Maison Francis Kurkdjian Aqua Vitae Forte
- 9am Dive: mezcla entre Bleu de Chanel y Yves Saint Laurent (Y)
- 9am Pour Femme (Coral): My Way, Giorgio Armani (el común)
- 9pm (Black): Ultra Male, Jean Paul Gaultier (Ger no lo objetó)
- 9pm Elixir: Le Male Elixir Absolu (JPG)
- 9pm Rebel: híbrido entre Creed Absolu Aventus y Baccarat Rouge 540
- 9pm Night Out: composición propia que va para el lado de Azzaro The Most Wanted Elixir / JPG Ultra Male
- 9pm Pour Femme (Purple): Flamenco, Ramón Monegal
Partes: 1 = EL DÍA (9AM: 9am, 9am Dive, 9am Pour Femme) · 2 = LA NOCHE (9PM: 9pm, Elixir, Rebel, Night Out, Pour Femme).
Estilo: historieta pop-art (trazo grueso, tramas de puntos, onomatopeyas, globos, notas como stickers, "SU ALTER EGO…" = inspiración), cierre estilo Hawas.
**Decisiones de Ger en las pruebas (2026-11-30):**
- Voz: **Belle Amigo** (`lblwNVaHPGL4uKNo501H`), eleven_v4, stability 0.45, similarity 0.8, style 0.35, speed 1.1 + atempo 1.05.
  Dante NO (ni seductor ni "alegre"). Muy pausada = "habla sin ganas"; tiene que tener la energía del final todo el tiempo.
- Música de cómic de dibujito, pero **BAJA** (−29 dB mean + sidechain 2.5). Una nueva por video.
- Ritmo: Ger pidió TODO 15% más rápido (voz atempo 1.2075 total, animación SPD=1.15 en rend4.js). Ese es el ritmo base de la serie.
- El texto "AFNAN · LA LIGA DEL 9" NO va al final de cada escena (solo en la intro).
- Guion por perfume: nombre → frase → 4 notas (aparecen como stickers dibujados) → segunda frase → "¿Su alter ego?" + botella del alter ego → choque con "¡POW!".
- Capas: 9pm negra estilo Batman (borde festoneado), Dive azul con forro rojo (Superman), cada una del color de su botella.
**Fuentes (scratchpad, efímero):** `mk/liga/` — `scene.html` (escena por perfume, config `window.SC`), `io.html` (intro/cierre),
`data.py` (textos, notas, colores, alter egos), `run.sh` (render por escena), `mix.sh` (voces + música + concat). IDs Fragrantica:
9am 70706, Dive 78611, 9am PF 78541, 9pm 65414, Elixir 111894, Rebel 99238, Night Out 123313, 9pm PF 78544, Aqua Vitae Forte 31404,
BdC EDP 25967, Y EDP 50757, My Way 62036, Le Male Elixir Absolu 101529, Absolu Aventus 84112, BR540 33519, Most Wanted Parfum 73664, Flamenco 44233.

## Serie JEAN PAUL GAULTIER (estilo F de Club de Nuit, vestido de JPG) — en curso 2026-12-01
- Regla (recordatorio): las series van con la LÍNEA COMPLETA, haya o no stock / esté o no en catálogo.
- Voz: **Dante seductor** (`DzZyY3xqjLUXGaT9wykC`, eleven_v4, stability 0.42, similarity 0.85, style 0.45, speed 1.0, atempo 1.05).
- Look: intro con **lata metálica** (sello JPG) que se abre y sale "JEAN PAUL GAULTIER" dorado, sobre **rayas marineras**; cada perfume = estilo F
  (palabra gigante Anton detrás, notas reales del banco `marketing/notas-recortes/`, frase emocional en Caveat, subtítulos con notas resaltadas)
  con rayas tono sobre tono en el color del perfume. Logo B blanco arriba de la web, siempre en pantalla. Prueba: `marketing/videos/series/jeanpaulgaultier/prueba/`.
- Línea completa relevada (IDs Fragrantica): Le Male EDT 430, Le Parfum 61856, Elixir 81642, Elixir Absolu 101529, Lover 89720 · Ultra Male 30947 ·
  Le Beau 55785, Le Beau Le Parfum 72158, Paradise Garden 88836, Narcisse 122215 · Scandal PH 68074, PH Le Parfum 74915, PH Absolu 91053, PH Intense 102884,
  PH Elixir 121453 · Scandal 45651, Le Parfum 74914, Absolu 91052, Intense 102883, Elixir 121454 · Classique 427, Classique EDP 8304 · La Belle 55786,
  La Belle Le Parfum 65175/93892, La Belle Paradise Garden 88873, La Belle Rosea 122214 · Divine 83889, Divine Le Parfum 93887, Divine Elixir 106574,
  Divine Couture 120379 · La Favorite 137522 · Gaultier² 76519 · Ma Dame 97600 · Fleur du Mâle 142131 · Les Ateliers Gaultier (6: Ambre Tatouage 133741,
  Musc Terrible 133744, French Oud 133745, Rose Palace 133746, Cuir 1976 133748, Santal Paname 133751). "Le Beau Le Parfum Intense" = Le Beau Le Parfum.

## Reels "VIBRAS" (formato Portofino, 2026-12-03/04)
- Formato: escena con 4 botellas → se marca cada botella → escenas reales de su "vibra" → vuelve. SIN voz ni texto; solo música por vibra + sonidos de escena; la mesa/escena en SILENCIO y explosión de bajo (sfx `x3`) al marcar cada botella. Logo "B." + www.distribuidorabelle.com (Montserrat) chico todo el video.
- Escenas: stock Mixkit (gratis, comercial). Solo IDs viejos traen 1080 (`assets.mixkit.co/videos/ID/ID-1080.mp4` con referer); muchos nuevos solo 720 → evitar o avisar. Mixkit da 429 si se busca rápido: pausas de 20 s.
- **NO repetir escenas entre videos ni dentro del mismo video** (Ger lo marca).
- **BOTELLAS SIEMPRE FIELES AL ORIGINAL** (regla de Ger 2026-12-04): si la IA cambia el diseño/colores/texto de una botella "parece que vendés truchos". Revisar cada botella contra la foto real antes de mandar; usar la foto del catálogo/recorte original como referencia y corregir si difiere (pasó con Mayar Rose —más rosa— y Mandarin Sky —sin la correa/costura—).
- Música: ElevenLabs Music con energía "a full desde el primer segundo"; Ger rechaza lo tranqui/somnífero. Mafia = trap gangster oscuro.
- Videos: vibras/ (1 hombre), video2/ (hombre), video3-mujer/, video4-mujer/ (viajes), video5-hombre/ (terraza, transformación Kling que fusiona la escena con el mundo de cada botella).

### Vibras · escenas (regla de Ger, 2026-12-04)
- Las escenas de vibra van SIEMPRE con **videos reales** de stock. Nada de fotos animadas (Ken Burns) ni imágenes/videos de IA en las escenas: Ger lo rechazó ("quiero que muestre videos reales, no IA y no fotos"). La IA queda solo para la transformación de la botella (Kling).
- Fuentes: Mixkit (sin clave) y **Pixabay** (más variedad: palacios, oro, tesoros). Pixabay solo por API (`pixabay.com/api/videos/?key=…`); la web bloquea descargas automáticas. La clave es de Ger: no se guarda en el repo. Filtrar los resultados con tags "ai generated", "3d", "animation".

## Palabras prohibidas (2026-12-06)
- No usar "goloso/golosa" en textos ni en la voz (a Ger le suena mal). Usar "dulce", "dulce y seductora".

## Media fuera del repo (2026-12-06)
- Ni videos ni audios ni imágenes de los videos se suben al repo (Pages se pone lento). Se mandan a Ger y él los guarda.

## Fotos de ocasiones según el público (2026-12-06)
- En perfumes de MUJER las fotos de "ideal para" (día a día, oficina, eventos, noche, salidas) tienen que mostrar MUJERES; en los de hombre, hombres. Citas / verano pueden ser parejas. Ger lo marcó en la serie JPG partes 4 y 5 (salían hombres en oficina y día a día).

## IDEAS PENDIENTES (para más adelante, NO hacer todavía)
- **2026-12-12 · Video "Cómo empezar a vender perfumes"** (idea de Ger): informativo pero indirectamente publicidad para que compren en Belle.
  Recomendar arrancar con **los 10 perfumes más vendidos** (mencionarlos, sacar el top 10 real de las ventas), explicar cómo hacer
  (cómo arrancar, a quién venderle, cómo generar ingresos) y cerrar llevando a distribuidorabelle.com.
- **Rayhaan en plastilina (2026-12-12) · lección sobre los frascos:** pegar la FOTO real encima del video (seguimiento cuadro por cuadro)
  Ger lo vio "como un sticker", "raro", aun igualando luz y color: la foto plana no toma la perspectiva ni la luz de la escena.
  Lo que sí funcionó: la IA dibuja el frasco DENTRO de la escena usando la foto real como referencia (gemini-3-pro-image, edición con
  la foto de Fragrantica) y después Kling lo anima; se compara detalle por detalle con el original (medallón, letras, tapa) antes de usarlo.
  Para una pose final precisa (ej. el lobo aullando: cabeza arriba, trompa a la luna, boca en "O") se genera la imagen del final y se le
  pasa a Kling como `end_frame`. Movimientos rápidos (caminar): generar el clip largo a velocidad real, no estirarlo con interpolación.

## Rayhaan en plastilina · estado al 2026-12-16 (seguir cuando haya créditos de ElevenLabs, se renuevan el 20/12)
- Filas 1 (Wolf / Aquatica / Kiss, video v5) y 2 (Pharaoh / Lion / Valhalla, video v3, portada y texto 48) TERMINADAS. Los videos los tiene Ger.
- Todo lo generado (escenas, clips de Kling, hojas de notas, estantería, letras RAYHAAN, B.) está en el flujo de ElevenLabs
  `uP3r5VShUFKUqBbz7Fnd`. Las voces / música / efectos NO quedan guardados en ningún lado: guardarlos en el repo NO (son media),
  pero sí anotar el texto exacto de cada locución en el repo apenas se genere.
- **Fila 3 (pendiente):** cajitas de la estantería = selva, cueva de noche, calle italiana. Propuesta sin confirmar: Jungle Vibe,
  Obsidian, Imperia. Preguntarle a Ger antes de arrancar. Reglas: ver `marketing/videos/series/rayhaan/movimiento/LEEME.md`
  (personajes siempre en movimiento, nunca un gesto en bucle, `minterpolate` y no `fps=30`).
- **Papá Noel (pendiente para el 20/12, decidido por Ger el 2026-12-17):** video de Papá Noel hablando a cámara (12 s, 720×1280) que
  mandó Ger. Cambiarle voz y texto a: "¡Vos! Sí, ¡vos! Aprovechá las ofertas de Navidad en Belle. ¡Jo, jo, jo! ¡Feliz Navidad!".
  Voz nueva ≈ 44 créditos (voz grave y bonachona, NO la de Dante) + sincronización de labios (`sync-lipsync-v3`) ≈ 2.400–4.700.
  Ger eligió esperar a la renovación de créditos para hacerlo con la boca sincronizada (sin sincronizar queda trucho).
  **El archivo del video no queda guardado: pedírselo de nuevo a Ger si no está en la sesión.**
  **HECHO el 2026-12-20:** voz "Abuelo Ramon" (`sRJO39TFBL0JSuZYwaTn`, argentino, cálida y ronca), `eleven_v4`, texto con
  `[cheerful, warm, jolly]` y `[laughs heartily]`; boca con `sync-lipsync-v3` (`cut_off`: el video queda del largo de la voz, 7,8 s).
  Costó 6.254 créditos la sincronización + 219 las 3 tomas de voz (la estimación NO se cobró a la mitad esta vez). Flujo
  `OBHZLvCHITqoy2p0PBwn`. Para pasarle un video local a ElevenLabs: subirlo a Higgsfield (`media_upload`, host
  `upload.higgsfield.ai` habilitado) y usar la dirección de cloudfront con `creative_attach_reference_file`.
  **v2 (mismo día, Ger: "más de hombre grande, más de Papá Noel" + música suave):** para no pagar otra sincronización se le
  cambió el TIMBRE a la misma voz con `eleven_voice_changer_v2` (mismo ritmo → la boca sigue coincidiendo) usando "Jerry B. -
  Santa Claus" (`MDLAMJ0jxkpYkjXbmG4t`) y se bajó 2 semitonos con `rubberband` (pitch 0.9, formantes corridos): de 214 a 154 Hz.
  Música: `eleven_music_v2_5`, 10 s instrumental (celesta, cascabeles, cajita musical), 13 dB abajo y se corre cuando habla.
  **Truco para cambiar solo la voz de un video ya sincronizado: voice changer sobre la misma toma, no TTS nuevo.**
- **Rayhaan en plastilina: Ger la cortó el 2026-12-20 ("no funcionó, no pegó"). No hacer la fila 3.**

## Serie RABANNE (2026-12-22/23)
- Guion v1: `marketing/videos/series/rabanne/GUION.md` (7 partes, "la bóveda").
- **Prueba hecha 100 % por código (malla de discos dibujada, puerta de bóveda y lingotes en SVG): Ger "está horrible".** Lección: para
  marcas de diseñador NO dibujar fondos/objetos por código; se ve berreta. Camino nuevo: fondos con calidad de foto generados con IA
  (ElevenLabs gpt-image-2.5-sunburst, ~95–190 créditos c/u) **sin producto ni marca** + el frasco REAL (Fragrantica) encima.
  OJO: si el prompt nombra la marca/el perfume ("Paco Rabanne 1 Million") la moderación lo bloquea (y cobra igual): pedir "EMPTY spot".
- Se le mostraron 3 direcciones (A oro + notas flotando, B bóveda de banco con pedestal, C rojo pop con malla de metal). Falta que elija.
- Ger pidió COMBINAR A y B: bóveda con el logo real grabado (IA + logo puesto por código) que se abre (Kling) y adentro el perfume sobre lingotes. Música de perfumería (celesta), voz adelante, 15 % más rápido. Ver `marketing/videos/series/rabanne/prueba-boveda/LEEME.md`.


## Regla de entrega de textos (2026-12-26)
Todo texto para Instagram (descripción, historia, hashtags) se le pasa a Ger dentro de un recuadro de código (``` … ```) para copiar y pegar.
