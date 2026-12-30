# CLAUDE.md — Distribuidora Belle

> Este archivo se carga automáticamente en cada sesión. Contiene las reglas, el sistema y las
> convenciones del proyecto. La historia detallada del trabajo de marketing/Instagram está en
> `docs/contexto-marketing.md`. **Leé ambos al empezar.**

## Quién es el usuario
- **Ger** (Gerzini). Dueño y **único admin** de **Distribuidora Belle**, distribuidora de perfumes (Argentina).
- Hablá **siempre en español argentino, informal y cercano** (vos, dale, che). Es cálido y directo; da
  feedback sin filtro ("esto está horrible", "lo hizo una señora de 70 años"). No te pongas a la
  defensiva: iterá rápido. **Odia lo genérico/amateur**; quiere cosas **pro, de calidad superior**.
- Email: `gerzini@hotmail.com` — **privado**, solo para identificarlo. Nunca compartirlo con servicios externos.
- **REGLA DE ORO (pedido de Ger, 2026-12-27): hacer EXACTAMENTE lo que pide, nada más.** Cambiar solo lo que
  nombró; no tocar ángulo, encuadre, forma, colores ni nada que no pidió, ni "mejorar" por iniciativa propia.
  Si una indicación es ambigua, preguntar ANTES de generar/cambiar, no adivinar. Cuando pasa una foto o imagen
  de referencia ("seguí la foto"), copiarla tal cual. (Origen: la cocina de su casa con IA; se gastaron muchas
  vueltas por cambiar cosas que no pidió y por ubicar mal la heladera.)

## Reglas de marketing / UX cara al cliente (IMPORTANTE)
- **NUNCA** mostrar al cliente señales negativas o internas: "nunca se vendió", "sin vender hace X días",
  y similares. Espanta al cliente. Son datos internos, no van en el catálogo ni en campañas.
- **NO** usar escasez por unidades ("últimas 3 u.", "quedan pocas"). Ger lo rechazó.
- Todo lo cara al cliente va **responsive de verdad**: modo PC (ancho, grilla multi-columna) y mobile,
  nunca un mobile estirado en PC.

## Reglas de trabajo — git / deploy (IMPORTANTE)
- Se **desarrolla en `main`**. El sitio público se publica desde `main` por **GitHub Pages →
  distribuidorabelle.com** (tarda **~10 min** por el CDN).
- **Ger autorizó commitear y pushear directo cuando pide un cambio** (su frase: *"cuando te pido un
  cambio comitealo de una"*). No le preguntes cada vez. Igual, confirmá antes de acciones externas
  irreversibles o que no pidió.
- Push con reintentos: `for i in 1 2 3 4 5; do git push -u origin main && break || sleep $((2**i)); done`.
- Si el push falla por conflicto (otra sesión pushea a main en paralelo): `git pull --rebase` y reintentar.
- Las **skills** (`.agents/skills/`) y docs NO afectan el sitio publicado; igual van a `main`.
- El deploy de Pages a veces se cuelga (~10 min): cancelar el run colgado y pushear un commit vacío para reintentar.
- Verificá JS de `belle.html` con `node --check` sobre el `<script>` inline antes de pushear.
- **Videos fuera del repo (2026-12-04):** GitHub Pages publica el repo ENTERO en cada push; con 3 GB de `.mp4` en
  `marketing/` la publicación tardaba 6–10 min (y un push de otra sesión cancela la que está en curso). Ger pidió sacarlos:
  se borraron los 148 `.mp4` de `marketing/` (quedan en el historial: `git checkout aab14a0 -- <ruta>` los recupera).
  Solo quedaron los de `marketing/videos/vibras/` (serie en producción). Falta decidir dónde guardar los videos nuevos;
  mientras tanto, no sumar más `.mp4` al repo sin avisarle.
  **2026-12-06, pedido de Ger: NADA de media de videos en el repo.** Se sacaron todos los `.mp4/.mp3/.wav/.png/.jpg/…` de
  `marketing/videos/` (≈1 GB, incluidos los de `vibras/` y las series): quedan solo los archivos de texto (guiones, motores html/js/py,
  json). `.gitignore` bloquea esas extensiones bajo `marketing/videos/`. Ger guarda los videos en su compu: se le mandan desde el scratchpad
  (efímero) y NO se commitean. Para volver a renderizar una serie hay que regenerar/bajar de nuevo las imágenes y audios (o pedírselos a Ger).
- **Textos para Instagram (pedido de Ger, 2026-12-26):** cada vez que le pases un texto para publicar (descripción del reel, historia,
  hashtags), mandáselo SIEMPRE dentro de un recuadro de código (bloque con ``` ) para que lo copie de un toque, con los hashtags adentro.
- **Palabras prohibidas en textos/voz:** "goloso/golosa" (Ger: "queda feo, es como decir trola"). Usar "dulce", "dulce y seductora", etc.

## Arquitectura
- SPA **estática multi-archivo, ES5**, servida por GitHub Pages. PostgREST contra Supabase.
- `belle.html` (~3.9MB) — **panel admin** (inventario, ventas, pedidos, rendiciones, notificaciones…). Edición directa.
- `index.html` + `js/catalogo-1..4.js` — **catálogo público / app del cliente**. La **campanita de
  notificaciones del cliente** vive en `js/catalogo-2.js`.
- `ventas.html` — **app del vendedor**.
- `app-android/` y `app-android-vendedor/` — wrappers Android, se compilan con GitHub Actions (`.github/workflows/apk-*.yml`).
- Backend: **Supabase**, proyecto id **`syylbuvjuekkanxynpps`** ("Distribuidora Belle"). Auth, Storage, RLS,
  Edge Functions (`send-push`, `avisar-equipo`, `respaldo-diario`, `admin-usuarios`).

## Supabase — datos útiles
- Tabla **`productos`**: `nombre`, `precio_min_ars` (venta x1 / lista), `precio_med_ars` (x3),
  `precio_may_ars` (x10 / mayorista), `combo_precio`, `precio_decan`, `precio_pestana`, `precio_ml`,
  `stock_actual`, `stock_orig`, `imagen_url`.
- Imágenes de producto: `https://syylbuvjuekkanxynpps.supabase.co/storage/v1/object/public/productos/productos_<id>_<hash>.jpg`
  (ese host está permitido en la red del entorno).
- **Notificaciones**: tabla `push_subscriptions` + edge function `send-push`. Al confirmar que un
  "pedido en viaje" llegó (control de pedido → estado `recibido`), se dispara "📦 ¡Llegó mercadería
  nueva!" **solo a clientes con cuenta** (`auth_user_id` no nulo). Por eso avisa a ~461 de ~700: los
  otros son contactos cargados sin cuenta y no tienen dónde recibir el push. **Es correcto, no un bug.**

## Entorno / herramientas
- **Playwright/Chromium** preinstalado. Para render HTML→PNG: escribir el HTML a un archivo y
  `page.goto('file://'+ruta)` — `setContent` con imágenes `file://` **falla** (Chromium bloquea
  subrecursos). Fuentes de Google con `<link>` + esperar `document.fonts.ready` + `networkidle`.
- **ffmpeg** e **imagemagick** (`convert`) disponibles. **NO hay `rsync`** (usar `cp -r` + `find`).
- El **scratchpad de la sesión es efímero** (`/tmp/claude-0/.../scratchpad`) — se borra entre sesiones.
  Lo que se quiera conservar va commiteado al repo.
- **Earshot (audio, 2026-12-05)**: herramienta de código abierto (MIT, github.com/Leonxlnx/earshot) que **genera efectos de sonido**
  (`earshot make "…"`) y **escucha audio** (`earshot describe archivo` → género, ánimo, instrumentos, voz, LUFS). Revisada: solo sale a
  internet para bajar sus modelos (HuggingFace) y, opcional, a Gemini con permiso. Skills en `.agents/skills/earshot` y `real-sound`.
  El contenedor se borra: reinstalar con `pip install "earshot @ git+https://github.com/Leonxlnx/earshot"` (+ `[mcp,measure]`),
  `pip install torch --index-url https://download.pytorch.org/whl/cpu` y `pip install transformers librosa` (los hosts ya están
  habilitados en el entorno). Ojo con el disco: torch + modelos ≈ 2 GB; borrar carpetas de cuadros antes.
- MCP conectados: Supabase, GitHub, **Higgsfield** (0 créditos en plan free), Adobe, Canva, Higgsfield GPU.

## Skills de motion / video / diseño IA instaladas (2026-11-14)
Se vetearon (sin hooks ocultos ni exfiltración) e instalaron en `.agents/skills/`:
- **Motion LOCAL (gratis, render con Remotion/GSAP/ffmpeg):** `remotion-motion-graphics`,
  `motion-video-director`, `motion-architect` (ES), `claude-video-studio`, `guizang-product-video`.
- **Generación IA (requieren API key/créditos):** `higgsfield-*` (9, se integran con el MCP de
  Higgsfield), `ca-*` (creative-architect, 8: dirección de arte, clonar-anuncio, producto, ugc, animar,
  avatar, proveedores), `nano-banana` + `cc-nano-banana` (Gemini).
- Ya existían y hay que **aprovecharlas**: `remotion`, `video-hyperframes`, `motion-framer`,
  `emilkowalski-motion`, `frame-*` (glitch-title, light-leak-cinema, liquid-bg-hero, logo-outro),
  `high-end-visual-design`, `imagegen`, `imagen`, `sora`, `fal-*`, `replicate`, `venice-*`.
- Para "calidad cine" real (footage foto-real) hace falta **generación con IA** → conseguir créditos de
  Higgsfield o una `GEMINI_API_KEY`. Sin eso, solo motion-graphics por código.

## Proyectos
- **Pedidos en viaje** (hecho): tablas que se cruzaban arregladas con clase `.tblw`; control de pedido
  cuenta "llegó todo" en el primer control.
- **Campanita del cliente** (hecho, 2026-11-11): antes se "borraban" las notis al abrir (filtraba solo
  no leídas y las marcaba leídas). Ahora muestra **todas** (`js/catalogo-2.js`, `_catRenderNotifList`).
- **Auditoría económica** (2026-11-21): Reportes y cierre de período corregidos.
  - **Cierre de período**: corre entero en el servidor, función `cerrar_periodo(p_nuevo, p_vendedores, p_dry, p_origen)`
    (una transacción: todo o nada; `p_dry=true` = vista previa). El panel solo la llama. El automático es
    `cerrar_periodo_auto()` (pg_cron), respeta `periodo_auto_close` / `periodo_pausado` / día / hora de `configuracion`.
    `historial_periodos` guarda los ids tocados (snapshots) para poder auditar o revertir un cierre.
    `configuracion.periodo_cierre_manual` = nombre de un período que el automático NO toca (Ger lo cierra a mano);
    cron `belle-cierre-periodo-auto` cada 5 min (actúa solo dentro de las 6 hs posteriores al día/hora configurados).
  - **Reportes**: usar siempre `_repProdsCosto()` (no el global `prods`, que puede no tener costos) y `_repGastos()`
    (devuelve solo gastos operativos; el `CAPITAL *` de socios y las `DEVOLUCION` van aparte, ver `_repAparte`).
    **Criterio de Ger:** el capital de socios es el sueldo fijo semanal del equipo → ES gasto y resta de la ganancia neta,
    pero se muestra en su propio renglón, separado de los gastos operativos. Las devoluciones restan de lo cobrado.
    Toda consulta de ventas que pase por `_repCaja` tiene que traer `id,nro_orden,combo_id` (si no, duplica los pagos de CC).
  - **Costo por venta**: `ventas.costo_unit` / `cotiz` / `costo_origen` los graba la base al insertar (trigger
    `trg_ventas_costo` → `_venta_costo_unit`, misma fórmula que `_repCostoFactory`). `venta` = exacto; `estimado` = ventas
    anteriores al 2026-11-21 (costo USD actual × dólar de la fecha, sacado de `rendiciones.cotiz_pagada`). Reportes usa el
    costo guardado si existe → las consultas de ventas que costean tienen que traer `costo_unit`.
  - **Historial de stock**: tabla `stock_historial`, la escribe la BASE (trigger `_trg_stock_historial` sobre
    `productos_priv`) en cada cambio de disponible / reserva / en_viaje / deposito_m, venga de donde venga. Guarda
    antes→después, `clase` (reserva, liberacion, entrega, salida, ingreso, ingreso_proveedor…), `origen` (función que
    lo hizo; `directo` = edición directa), `motivo` (lo manda la app en `ajustar_stock(…, p_motivo)`), `detalle` (se
    engancha solo con la fila descriptiva de `movimientos_stock`) y `usuario`. Es la fuente de verdad desde el
    2026-11-21; `movimientos_stock` (lo anota la app, con huecos) queda solo para lo anterior y como texto descriptivo.
  - **Reglas de plata/stock (2026-11-22)**: la ficha de producto NO manda campos de stock salvo los que el admin cambió,
    y como ajuste (+/−) por `patchStockFresco`. Un cobro PARCIAL (admin o vendedor) no genera ventas ni mueve stock: se
    anota como `cc_pagos` + aplicación; las ventas (`_pedSaldarItems`) se crean recién cuando el pedido queda saldado.
  - **Venta directa del vendedor (2026-11-24)**: `ventas.html › executeVenta` arma un lote (ventas + ajustes + movs) y lo
    manda en UNA llamada a `venta_directa_atomica(p_token, p_ventas, p_ajustes, p_movs)`: todo o nada, y con token de
    idempotencia (tabla `ventas_lotes`; el mismo carrito reintentado reusa token y nro de orden → no duplica).
    Ajuste `{pid, desde_reserva:N}` = sale primero de lo apartado y el resto del disponible (lo calcula el servidor).
    Para probar sin dejar rastro: correr la función como David dentro de un `DO $$ … raise exception` (rollback).
  - **Chequeo diario (2026-11-24)**: `belle_chequeo_diario(p_avisar)` por pg_cron (`belle-chequeo-diario`, 11:10 UTC = 08:10 AR).
    Revisa 14 cosas (cobrados vs ventas, sobrecobros, parciales sin registrar, pagos que no cierran, stock negativo, stock vs
    historial, reservas corregidas por el autoheal, ventas sin costo / con período viejo, posibles duplicados, crons caídos,
    período abierto de más, respaldo). Guarda el resultado en `chequeos_diarios` y avisa al admin SOLO si hay problemas.
  - **Seguridad (2026-11-24, aplicado)**: `reservar_stock_web` y `belle_vigilar_salud` ya no son ejecutables por anon/authenticated,
    `belle_salud` con RLS, y las funciones de trigger sin EXECUTE público (los triggers disparan igual). SQL en `docs/sql/`.
  - **Respaldo diario por tandas (2026-11-26)**: `respaldo-diario` se quedaba sin CPU (2 s por pedido) y la fila quedaba
    `en_curso`. Ahora cada llamada hace una tanda, anota el avance en `respaldos_log.progreso` / `turno` y la base la vuelve a
    llamar (`fn_respaldo_continuar`); si se corta, `fn_respaldo_vigia` (cron `belle-respaldo-vigia`, cada 5 min) la retoma.
    Para probar que un respaldo se LEE: llamar a la función con `{"verificar":"AAAA-MM-DD","tablas":[…]}`.
  - **Autoheal de reservas (2026-11-26)**: `belle_autoheal_reservas` ya NO corrige una diferencia la primera vez que la ve: la
    anota en `autoheal_vistos` y solo la corrige si en la pasada siguiente sigue idéntica. Motivo: el 24/11 corrió justo en el
    medio de un cobro CC FIFO (el pedido ya "cobrado", las reservas todavía sin soltar) y se soltaron reservas dos veces.
    (2026-12-05: los cobros principales ya van en una sola llamada, ver "Cobros en un solo paso".)
  - **Saldo del vendedor ("Tengo encima", 2026-12-03)**: saldo = ventas confirmadas + cobros CC sin venta (`v_cobros_cc_saldo.monto_neto`)
    − gastos aprobados − rendido + saldo arrastrado **− pagos de CC de períodos anteriores sobre pedidos saldados en este**
    (`v_cc_pagos_previos`, filtrar `periodo_pago=neq.<período actual>`; es el `v_pp` de `cerrar_periodo`). Sin esa resta la plata
    cobrada antes se cuenta dos veces hasta el próximo cierre. La fuente de verdad es `cerrar_periodo('x', array[vid], true)` (simulado).
    En el panel va en `_loadCobrosCCVend()` como `map.__previos`.
    **La cuenta vive en el SERVIDOR** (`docs/sql/2026-12-03-saldo-vendedor-unico.sql`): `saldo_vendedor(vid)` (app del vendedor: solo
    el suyo) y `saldos_vendedores()` (panel, solo admin) devuelven el desglose y el saldo; las 8 pantallas muestran ESE número
    (`_saldoServidor()` en `ventas.html`; `_saldoSrv(mapa,vid)` / `map.__saldos` en `belle.html`) y la cuenta local queda solo de
    respaldo si el servidor no contesta. **No agregar otra cuenta del saldo en una pantalla: si cambia una regla, se cambia en
    `_saldo_vendedor_calc` y en `cerrar_periodo`.** El chequeo diario (control 15, `saldo_no_cierra`) compara el saldo con la plata
    que entró de verdad y con el cierre simulado, y avisa si difieren. Un `envio_dinero` SUMA al saldo (la app lo restaba).
  - **Caja diaria (EN CURSO, etapa 1 hecha el 2026-12-03)**: una caja por día y por vendedor (David 1 y Facu 2; Marcela no, no cobra).
    Cada día abre con lo que cerró el anterior; lo cerrado es **inmutable** (triggers) y una corrección posterior entra como `ajuste`
    en el día siguiente. Todo NUEVO y aparte (`docs/sql/2026-12-03-caja-diaria.sql`): tablas `caja_vendedores` / `caja_dias` /
    `caja_movimientos`, `_caja_actual` (plata real según las tablas, misma base que el "control" del saldo), `_caja_pendientes`
    (= la caja abierta, en vivo), `_caja_cerrar`, `caja_cerrar_auto()` (cron `belle-caja-cierre`, min 7 de cada hora; corte 00:00 AR
    por hora del movimiento) y `caja_ver(vendedor, fecha)` (lo que leen los paneles). Panel: `js/caja-admin.js` (archivo aparte a
    propósito) + pestaña "Caja diaria"; solo lectura. **El cierre semanal sigue igual por debajo**; la caja muestra el cruce contra
    `_saldo_vendedor_calc` (tiene que dar $0 de diferencia: es el control de la etapa de prueba, `caja_dias.cruce_dif`).
    Reglas de Ger: transferencias = plata del vendedor (van a su cuenta) · tolerancia del conteo $1.000 · control sobre el TOTAL
    (efectivo + cuenta) · si no cuenta, se cierra solo dando por bueno el sistema y se le avisa a Ger · **saldo negativo es válido**
    (plata a favor de David, que a veces pone de la suya) · no romper nada: solo agregar, respaldo antes, probar en `DO … raise exception`.
    **Etapa 2 (2026-12-05, `docs/sql/2026-12-05-caja-diaria-etapa2-conteo.sql`):** el vendedor cuenta su plata desde "Mi caja" (bloque
    `MI CAJA` al final de `ventas.html`: pestaña en PC + botón 💼 en la app del celular; `cajaVendCargar` / `_appVerCaja`). Tabla nueva
    `caja_conteos` (inmutable, sin políticas: solo por funciones) y `caja_contar(efectivo, cuenta, nota, vendedor)`: compara el TOTAL contra
    el sistema (`esperado` = sistema, o $0 si el saldo es a favor del vendedor), tolerancia $1.000, con diferencia mayor exige nota y avisa
    a Ger. Se puede contar varias veces; vale el último del día. **El conteo es un control, NO pisa la cuenta:** el día siguiente sigue
    abriendo con lo que dice el sistema (`caja_dias.cierra`). `_caja_cerrar` le pega el último conteo al cerrar el día → estado `conteo_ok` /
    `con_diferencia` / `sin_conteo` (+ nota "después del conteo hubo movimientos por $X"); `caja_cerrar_auto` avisa a Ger si alguien con
    movimientos no contó; `caja_recordar_conteo` (cron `belle-caja-recordatorio`, 21:30 AR) le recuerda al vendedor. `caja_ver` devuelve
    `conteos` y `tolerancia`. Para probar un cierre sin guardar: copiar `_caja_cerrar` como `_caja_cerrar_prueba` con `v_hoy := 1 + …` dentro
    de un `DO … raise exception`.
    **Etapa 3 (2026-12-05):** vista de **mes** en el panel (Caja diaria → "📅 Ver el mes"; `cajaMes` / `cajaDia` / `cajaMesVend` en
    `js/caja-admin.js`, estado `ST.vista`). `caja_mes(vendedor, mes)` (solo lectura; admin cualquiera, vendedor la suya) devuelve los días
    cerrados del mes ±6 días. El calendario es de lunes a domingo y debajo de cada semana va la suma de sus cajas
    (abrió + entró − salió ± correcciones = cerró, con "✔ la suma cierra" o cuánto difiere) y cuántas se contaron / con diferencia /
    sin contar. Tocar un día abre su detalle. **"Mi caja" del vendedor también tiene la vista de mes (2026-12-07)**, en el mismo
    bloque `MI CAJA` de `ventas.html` (PC y app del celular): botón "📅 Ver el mes" → `cajaVendMes(mes)` (calendario de lunes a domingo, el mes en
    números, suma de cada semana, flechas de mes), tocar un día → `cajaVendDia(fecha)` (detalle de solo lectura: abrió / entró / salió / cerró, el
    conteo y los movimientos), `cajaVendHoy()` vuelve. Estado `S.vista` ('hoy' | 'mes' | 'dia'). Solo lee `caja_mes` / `caja_ver` con su
    `VENDEDOR_ID` (la base no deja ver otra caja). Los "Días anteriores" de la vista de hoy también abren su detalle.
  - **Período cerrado**: el trigger `belle_set_periodo_actual` (ventas, gastos, rendiciones) pasa al período abierto todo
    lo que una app desactualizada mande etiquetado con un período ya cerrado. Una venta `confirmada` = abierta = del período en curso.
- **Black Friday 2026** (campaña creada 2026-11-26; **se activa sola el 27/11 00:00 AR** por el cron `belle-bf2026-activar` →
  `bf2026_activar()`, que actúa una sola vez y se borra; termina sola el 29/11 00:00 por `fn_campanias_mantenimiento`): campaña `blackfriday`
  (`ofertas_campanias` id `91668d44-06be-472e-82a1-341ebeac5004`, pestaña id 13, oferta `precio_unico` del 27/11 00:00 al
  29/11 00:00 AR, **180 productos** con `precio_unico` en `ofertas_campania_productos`: se cargaron 210 y Ger sacó 30 desde el panel
  —Shirley May, Tubbees, Lattafa Kids, body lotion VS—; fuera desde antes: 2114, 2219, 2151). Los precios se pasaron del dólar 1650
  al de 1750 (×1750/1650, redondeo a 500; los de 1650 quedaron en la tabla `_bf2026_precios_1650`).
  El diseño rojo vive en `index.html` (`#bfEdCss` + `#bfEdJs`): es **inerte** si la campaña no está activa; lee productos,
  precios y fechas de la base. Se activa desde el panel (Ofertas → "Campaña activa"); si se activa antes de la hora, el inicio
  muestra la cuenta regresiva y la pestaña/precios arrancan solos. Vista previa: `index.html?vista=blackfriday`.
  `black-friday-prueba.html` es la maqueta vieja (datos inyectados a mano), no la toca nadie.
- **Navidad 2026 — AL AIRE desde el 2026-12-06 ~19:40 AR** (lanzada por pedido de Ger después de la verificación final; termina el
  **26/12 00:00 AR**, o sea el 25 entero con ofertas: lo cierra solo `fn_campanias_mantenimiento`). La rotación arma 9 ofertas por día a
  las 00:00 AR (`belle-navidad-tick`) y le avisa a Ger. `navidad_tick` no hace nada si la oferta de la campaña no está vigente (y cierra en
  `navidad_rotacion` lo que quedó abierto). Verificado al lanzar: inicio, pestaña, árbol con los 9, carrito al precio de Navidad (también
  desde la postal grande, con cantidad), total del pedido, tarjetas navideñas en Árabes, 9 anchos de pantalla + modo liviano, y que el panel
  del vendedor toma el mismo precio (`_overrideProductoCampania`). El precio de oferta guardado en el carrito dura 3 h desde que se agregó
  (`_ofertaSnapVigente`); después se recalcula con las ofertas del día, así que un producto que salió de la rotación vuelve a su precio.
  `crear_pedido_web` solo exige que el precio no baje del mayorista salvo oferta vigente: las 9 de cada día están por debajo del x10, así
  que dependen de esa oferta (la campaña). Para pausar de urgencia: `update ofertas_campanias set activa = false where slug = 'navidad'`.
  **Cartel del inicio "Ofertas de Navidad" (`#xmPromo`, 2026-12-06, a Ger le encanta; pidió explicar que cada día hay ofertas nuevas hasta
  Navidad y que entren todos los días):** texto "Cada día a la medianoche cambian las ofertas del árbol… valen solo ese día. Entrá todos
  los días hasta Navidad para aprovecharlas", cuenta regresiva hasta la medianoche AR (`[data-xmcd2]`, `cuentaDia` / `finDelDia`; el 25 dice
  "Último día") y **calendario de ofertas** (`.xm-cal`, `calendario()`): un casillero por día desde hoy hasta el 25 (hoy en dorado con un
  punto que late, los que vienen con un regalito, el 25 verde con el arbolito) y "quedan N días más". El cartel se rehace solo al cambiar
  el día (la firma incluye `hoyAR()`). En el celular la tira se desplaza adentro (`minmax(0,1fr)`: si no, ensanchaba el cartel).
  **Segunda vuelta (Ger):** lo mismo en el **cartel del árbol** (`.xm-ptit`: texto `textoDia()`, cuenta regresiva y calendario `calHTML()`;
  el árbol arranca más abajo: `top0` 590 PC / 560 celular y `TOPE` = zona sin luces ni adornos). La cuenta regresiva ya no es negra: **blanca
  con borde de bastón de caramelo** rojo / crema / verde y reloj (`.xm-cdw > .in`, la usan los dos carteles). Frase del calendario: **"Ofertas
  nuevas para descubrir cada día"** (Ger: "regalo nuevo" se podía entender como algo gratis; **no usar "regalo" para referirse a ofertas**).
  **Arranque sin "tildado" (2026-12-06, Ger: "cuando carga al inicio como que se tilda"):** (1) `catalogo-1.js › _homePoner` ahora conserva
  `#hbFoto` al redibujar el inicio (antes se borraba en cada redibujo —2 o 3 al cargar— y la volvía a crear con retraso el armador del
  index: la página quedaba sin portada unos 300 ms; vale para siempre, no solo Navidad). (2) El cargador `#xmCarga` pregunta enseguida
  `ofertas_campanias?slug=eq.navidad` (sin esperar los productos), mira cada 150 ms en vez de 1,5 s y trae `arte.js` y `navidad.js` a la
  vez (`async=false`). (3) `navidad.js › previo()`: con `html.xm-pre` (quien ya la vio al aire, o la consulta rápida) dibuja luces, nieve,
  pestañas, carrito y portada sin esperar a los datos; si la base dice que no está al aire, `apagar()`. `vigilarInicio()` repone la
  portada en el momento si el catálogo la saca. (4) `_rec = null`: antes `recordar(false)` no borraba `belle_xm_hasta`. Resultado
  medido: decoración a los 0,7 s (antes 3 s) para quien vuelve y 1,3 s (antes 4,4 s) la primera vez. Las tarjetas de categorías blancas
  del principio son del catálogo (arma la foto en un lienzo cuando llegan los productos).
- **Navidad · arreglo del 2026-12-07 (Ger: "en el celular el inicio abre y cierra los bloques, no deja bajar, te lleva arriba"):** en el
  celular el cartel de envío gratis (`#envioPromoJs` en `index.html`, cada 500 ms) y el de Navidad (`promo()` en `navidad.js`) querían
  quedar los dos justo arriba de `#hbRects` y se movían uno al otro sin parar. Ahora `#xmPromo` va arriba de `#envioPromo`. **Cualquier
  bloque nuevo del inicio que se acomode solo tiene que respetar a los otros que también se acomodan** (probar con un MutationObserver que
  no haya altas/bajas repetidas después de la carga: `scratchpad/nav/tilde.js`).
  **Mismo día:** el botón atrás del celular cierra la postal de Navidad (`#xmFicha` se anota en la pila de ventanas del catálogo,
  `_catModalBackRegistrar` / `_catModalBackDesregistrar` de `catalogo-1.js`; queda en la misma pestaña y a la misma altura) y el cartel del
  inicio no aparece vacío: `promo()` solo usa las ofertas cuyo producto ya llegó (`prod(id)`) y la cantidad entra en la firma, así se
  rehace cuando llegan los productos. **Toda ventana nueva del catálogo tiene que anotarse en esa pila** (Ger: mucha gente usa el atrás).
  **En el celular el cartel del inicio va SIN productos** (Ger, 2026-12-07): `#xmPromo .xm-pm-ofs{display:none}` en el bloque `max-width:820px`
  de `navidad.css`; en PC siguen las 3 tarjetas.
- **Navidad · RESPALDO para otros años (2026-12-06, pedido de Ger: "guardá esta campaña en el backup, así la usamos el año que viene"):**
  `docs/campanias/navidad-2026/` (`README.md` = qué es, dónde está cada cosa y cómo relanzarla paso a paso; `base.sql` = pestaña, campaña,
  oferta, reglas, llave y reloj, re-ejecutable, con `<<AÑO>>` para reemplazar) + versión exacta del código: commit **`62a8667`** (la etiqueta de git no se pudo subir: el servidor rechaza empujar etiquetas desde acá). El código calcula el año
  solo (`ANIO` en `navidad.js`: `NAVIDAD`, `ULTIMO` y el matasellos de la postal), así que el año que viene no hay que tocarlo. El 26/12 se
  completa `resultados.md` con lo que vendió (aviso programado). **Fotos de perfil navideñas de Instagram:** 20 opciones en
  `marketing/instagram/perfil-navidad/` (JPG + `veinte.html` y `variantes.py` para rehacerlas; usan la B exacta del logo, `B-logo.png`).
  Ger rechazó la primera tanda de 4 (gorro / corona / bolita / luces): pidió 20 "mejores".
- **Navidad 2026 — historia de cómo se armó** (2026-12-05 / 06): temática navideña de TODO el
  catálogo + pestaña con el árbol de ofertas. Vive aparte, en `navidad/` (`arte.js` = dibujos vectoriales: trineo con Papá Noel y 3 renos,
  duendes, cascanueces, bolitas, gorro, acebo, bastón, moño, estrella, rama; `navidad.js` = lógica; `navidad.css` = estilos). Prefijo
  **`xm-`** (el `nv-` ya es del diseño "nuevo"). `index.html` solo tiene el cargador `#xmCarga` al final: trae la carpeta si la campaña
  `navidad` está al aire o en la vista previa **`index.html?vista=navidad`**; con la campaña pausada no se pide ni se dibuja nada
  (verificado). Se apaga sola cuando la campaña termina o se pausa (limpia todo y, si el cliente estaba en la pestaña, vuelve al inicio).
  - Base: `ofertas_campanias` slug `navidad` (id `9a69bcaa-217c-4bc0-89ba-2d49ea7d9748`), pestaña id 14 (`navidad`, orden -1), oferta
    `precio_unico` sin fecha de inicio y con fin el **25/12 00:00 AR** (a confirmar con Ger).
  - De dónde salen los productos: `ofertas_campania_productos` (precio_unico + **orden**: 1 a 5 = bolitas del árbol, 6 a 9 = regalos al
    pie (son 4 desde el 2026-12-06); el resto va a la lista de abajo) y las **ofertas de cada día** = ofertas SUELTAS de un producto (sin campaña) con fechas y la
    etiqueta con la palabra "Navidad" (ej. "OFERTA DE NAVIDAD"): van primero en el árbol y en el inicio, con cuenta regresiva.
    El precio que se ve es el que cobra el carrito (lo aplica el motor de ofertas de siempre; probado: campaña y oferta del día).
  - Qué dibuja: luces de colores bajo la barra de pestañas (`#xmLuces`), bolitas colgando en los márgenes de PC (`#xmColgantes`), nieve y
    el trineo que cruza cada 30 s (`#xmCielo` / `#xmVuelo`), pestaña "Navidad" roja, portada verde con ramas, monte de nieve y gorro en
    el logo (`#xmPortada`, `#xmGorroLogo`, `#xmKicker`), bloque "Ofertas de Navidad" en el inicio (`#xmPromo`), nieve sobre las tarjetas
    de categorías, tira con duende en las otras pestañas (`#xmTira`), el árbol (`#xmEscena`: copa calculada según el ancho, guirnaldas,
    5 bolitas `.xm-pb` y 5 regalos `.xm-pr` con producto) y la ficha rápida (`#xmFicha`, suma al carrito con `addCart`).
    Respeta `html.lite` y `prefers-reduced-motion`. Anda en modo claro y oscuro, PC y celular.
  - En la vista previa, si la campaña no tiene productos muestra 10 **de ejemplo** (no se guardan ni se cobran así).
  - Para poner la pestaña como la quiere la web hay que ganarle a reglas con `!important` del diseño "nuevo": el fondo de la pestaña
    va en línea (`tabNav`) y la portada usa `html.xm.nv:not(.cyber) #hbFoto`.
  - **Segunda tanda (2026-12-06, pedida por Ger):** el trineo pasa cada 9 s (dos pasadas alternadas: `#xmVuelo` y `#xmVuelo2`, este más chico y
    al revés); todas las pestañas en rojo / verde / crema (`tabsColores`, estilos en línea con `!important`; la activa, dorada); el carrito es
    un arbolito (arriba: `.cart-btn::before` y `#nvBmCart::before`; menú de abajo: `carro()` cambia el dibujo y lo devuelve al apagar); los
    productos del árbol van **primero en todas las pestañas** (`MAPA` + envoltorio de `_ordenArribaProd`) y su tarjeta va toda navideña
    (`decorar` agrega `.xm-cd`: nieve, acebo, moño y cinta "Oferta de Navidad"; borde rojo y verde, panel de precios rojo; un
    `MutationObserver` —`vigilar`— la decora apenas se dibuja). En la vista previa los 10 de ejemplo se cargan en memoria como si fueran
    de la campaña (para ver orden y tarjetas) y `addCart` los rechaza con un aviso: no se pueden pedir.
  - **Dos árboles (Ger eligió dejar los dos como opción):** 1 = dibujo (el primero), 2 = **realista** (`escena2` + `pintarPino`: el pino se
    pinta en un `<canvas>` estampando miles de veces 4 ramitas en 4 tonos, de abajo hacia arriba; luces cálidas con resplandor sobre las
    ramas, bolitas de vidrio `.xm-bv`, cartel de vidrio, piso de nieve; estilos bajo `#xmEscena.xm-real`). Cuál se muestra: `arbolTipo()` →
    `plantilla_textos.arbol` de la campaña (`2` = realista; sin nada = 1). En la vista previa hay un selector arriba del árbol
    (`#xmArbolSel`) y también vale `?vista=navidad&arbol=2`. Link corto del árbol 2: **`distribuidorabelle.com/navidad/2/`** (`navidad/2/index.html`; abre derecho en la pestaña Navidad). **Los links a carpetas se pasan SIEMPRE con la barra final**: sin la barra GitHub Pages redirige y `sw.js` devolvía esa respuesta redirigida a una navegación → `ERR_FAILED` (le pasó a Ger con `/navidad/2` y con `/navidad?arbol=2`; `sw.js` ya contesta con la redirección, pero quien tenga el archivo viejo instalado falla la primera vez). **Falta que Ger elija**; cuando
    elija: `update ofertas_campanias set plantilla_textos = coalesce(plantilla_textos,'{}'::jsonb) || '{"arbol":2}'` (mirar antes el tipo de la columna).
  - **Tercera tanda (2026-12-06):** **árbol 3 · "Dorado"** (`escena3`, clase `xm-real xm-oro`): el árbol ENTERO con estrella (mismo motor
    `pintarPino`, modo `g.apex`: las ramas se achican hacia la punta; guirnaldas de perlas `g.guir`), fondo oscuro con luces fuera de foco
    (`.xm-bok`), título a la izquierda de la punta en PC y arriba en el celular, bolitas en 1-2-2. Trae **bolitas nuevas** (`.xm-b3`: vidrio
    esmerilado con el perfume adentro —`mix-blend-mode:multiply`—, tapa dorada con argolla, sello de descuento) y **regalos nuevos**
    (`.xm-g3`: tapa con volumen, cinta y moño de raso `mono3()`, ventana con marco dorado y etiqueta de precio colgando). Los árboles 1 y 2
    siguen con sus bolitas y regalos de antes. Links: `/navidad/2/` y `/navidad/3/`; selector con 3 botones; `plantilla_textos.arbol` = 2 o 3.
    **Tarjeta de producto en oferta rehecha:** marco de bastón de caramelo, nieve, panel de precios verde pino, precio en etiqueta crema
    ("Precio de Navidad" reemplaza por CSS el texto de `.pol`), botón Agregar rojo, sello dorado con el % (`.xm-cd-pct`, lo agrega `decorar`
    dentro de `.cright`). Los selectores repiten `#listContainer#listContainer` para ganarle al diseño "nuevo".
  - **Cuarta tanda (2026-12-06, pedida por Ger):** **los regalos son 4** (no 5): `orden` 1 a 5 = bolitas, **6 a 9 = regalos** (en celular
    quedan 2 y 2). Nombre y marca con protagonismo: nombre en **Playfair Display** 800 (se carga en `#xmCarga`), marca arriba en
    mayúsculas espaciadas (`.mk` en bolitas y regalos; en la tarjeta se muestra `.nv-ren-marca` y se oculta `.cbrand-txt`), **precio
    grande y el tachado chico** ("Antes $…"). Efectos: bolitas y regalos entran cuando aparecen en pantalla (`animar` con
    IntersectionObserver: clase `xm-in` = entrada `xmCae` / `xmSalta`, y al terminar pasa a `xm-ya` = movimiento de siempre), bolitas con
    halo y chispas y "campanazo" al pasar el mouse, regalos que pegan un saltito de a uno (`xmBrinco`) y se abren con luz y chispas.
    **Carrito:** el arbolito suma un regalito al pie por cada producto distinto del pedido, hasta 5 (`carroSvg(n)` + `cuantos()`; el
    dibujo de arriba va por la variable `--xm-carro`, el del menú de abajo se reemplaza; se actualiza al envolver `updateCartCount`).
  - **Quinta tanda (2026-12-06): árbol 4 · "De cerca"** (`escena4`, clase `xm-real xm-zoom`, link `/navidad/4/`). Hubo un árbol 4
    anterior ("Clásico": árbol ENTERO dibujado en SVG, living con pared roja y alfombra ovalada vista de arriba) que **Ger rechazó entero**
    ("el más feo de todos", "esta palmera", "esa alfombra en 2D horrible"): se borró. **Lo que pidió y hay que respetar: el árbol
    CORTADO y con zoom (como el original), no entero; con detalles, luces y adornos metidos en el follaje, y una base bien hecha
    (buen tronco, regalos, piso). Nada plano ni "2D".** También había rechazado el título y el fondo dorados del árbol 3.
    Cómo está hecho: el mismo motor `pintarPino` en modo de cerca (`g.zoom` agranda ramas y ramitas, `g.arco` arquea el borde de abajo
    para que se vea el tronco, `g.adornos(c)` pinta encima): bolas de vidrio, piñas, moños de raso, bayas, bastones y guirnaldas de
    perlas van **pintados en el lienzo** (`cBola` / `cPina` / `cMono` / `cBayas` / `cBaston` / `cPerlas`, con sombra sobre el follaje).
    La base es otro lienzo (`pintarBase`, `.xm-base5`): pared en penumbra, **piso de madera en perspectiva** (tablas que van a un punto
    de fuga), tronco con corteza, falda de terciopelo rojo con pliegues y borde de piel. Encima: regalitos de adorno al fondo, frascos de
    perfume y osito adelante (`.xm-j4`, de `A.regalito` / `A.frasco` / `A.oso` al final de `arte.js`), los 4 regalos con producto
    partidos 2 y 2 a los lados del tronco (`.xm-r5`), viñeta y luces fuera de foco (`.xm-vin5` / `.xm-bok5`) y el cartel de terciopelo
    rojo con nieve (`.xm-t5`). Bolitas `.xm-b3` con la etiqueta colgando de un hilo. Selector con 4 botones; `plantilla_textos.arbol` = 2, 3 o 4.
  - **Sexta tanda (2026-12-06): a Ger le gustó el árbol 4 ("De cerca")**; pidió la parte verde un poquito menos alta (H 790 en PC,
    1234 en celular; las bolitas suben con `sube`) y arreglar dónde termina el follaje (se veía oscuro y cortado recto): el lienzo ahora
    llega hasta donde llegan las ramas (`g.bajo`), la sombra del interior termina más arriba, hay un fleco de ramas claras en el borde
    (`cl`) y la viñeta se desvanece abajo. **Tarjeta con varios precios:** si la tarjeta en oferta muestra los tres precios por cantidad
    (pasa cuando la oferta no es de precio único, o con un cliente al que no le aplica), el precio grande se pisaba con el decant: el
    precio grande y el cartel "Precio de Navidad" van SOLO en la caja única de la oferta (`.popt.lit[style*="grid-column"]`). En la
    vista previa, si el catálogo vuelve a traer las ofertas y pisa los productos de ejemplo, se cargan de nuevo en el momento y se
    redibujan las tarjetas (`pisado` / `reiny` en `sync`).
  - **Séptima tanda (2026-12-06): QUEDA UN SOLO ÁRBOL.** Ger eligió el "De cerca" (`escena4`) y pidió descartar los otros: se borraron
    los árboles 1 (dibujo), 2 (realista) y 3 (dorado) con sus bolitas y regalos viejos (`.xm-pb` / `.xm-pr`), el selector de árbol
    (`#xmArbolSel`, `arbolTipo`, `plantilla_textos.arbol`: ya no se usa) y los links `/navidad/2/` y `/navidad/3/`. **Lo que dicen las
    tandas de arriba sobre esos árboles es historia.** Quedan `/navidad/` (abre el inicio) y `/navidad/4/` (abre derecho en la pestaña).
    `pintarPino` conserva el modo de árbol entero (`g.apex`) aunque hoy no lo usa nadie.
    **Movimiento (Ger: los saltitos de regalos y frascos eran "horribles, básicos y feos"): nada de saltos, rebotes ni estirones.**
    Todo lento y con freno suave (`cubic-bezier(.22,1,.36,1)`): bolitas y regalos aparecen al llegar a la pantalla (`xmBaja` /
    `xmAparece`); en reposo solo se mueve la luz (un brillo que recorre el papel, la tapa y el vidrio de a un regalo por vez
    —`xmLustre` / `xmLustreV`—, destellos chicos `xmDestello`, péndulo de ±1,8° en las bolitas, la etiqueta apenas); al pasar el mouse
    o tocar, la tapa se levanta despacio y sale luz de adentro. Los frascos del piso están quietos con un destello en la tapa; el osito
    apenas respira.
    **Luces de la barra de pestañas en el celular:** más chicas y más juntas (34 px), porque tapaban los botones de filtros.
  - **Octava tanda (2026-12-06).** Sobre el movimiento me equivoqué al leerlo: lo "horrible" NO eran los regalos sino **los frascos
    dibujados** ("emoticons de botellitas"). **Regalos y bolitas volvieron a moverse como antes** (entrada `xmCae` / `xmSalta`, saltito
    `xmBrinco`, campanazo, se abren con luz y chispas): Ger los quiere así, no tocarlos. **Bajo el árbol van perfumes REALES de
    Belle**, no dibujos: `navidad/frascos/f01…f30.webp` = los 20 árabes y 10 internacionales más vendidos (ventas de 150 días, hasta 3
    por marca en árabes y 1 por marca en internacionales), foto del producto con el fondo recortado (`rembg`, modelo `u2net`: mejor que
    `isnet` con las cajas blancas; después se sacan manchitas, se afina el borde y se achica a 300 px de alto; ~400 KB en total). Para
    rehacerlos: bajar `imagen_url`, recortar, y actualizar la lista `FR` (ancho/alto de cada uno) en `escena4`. Se reparten con
    **profundidad** (`C[]`: 0 = contra la pared, 1 = adelante → tamaño, altura, luz y qué tapa a qué; `.xm-fr`), entre ~17 regalitos de
    adorno (`A.regalito`, 6 combinaciones) y el osito (a Ger le gustó: se queda). "Un árbol inundado de regalos". Son adorno: no se
    tocan ni se compran. `A.frasco` (los dibujados) se borró.
  - **Novena tanda (2026-12-06): los perfumes y cajas van en UN SOLO MONTÓN** (Ger: "todos juntos, no desparramados, abajo del
    tronco, con los regalos, y que no queden tan 2D"). En `escena4`: `fila(y, ancho, patrón, alto, curva)` arma cada fila como un arco
    (letras del patrón: `f` perfume, `F` perfume acostado, `g` caja, `p` perfume parado sobre una caja, `o` osito), de adelante hacia
    atrás (los más vendidos quedan adelante), y `pila()` pone una caja chica sobre una grande. PC: el montón va al pie del tronco, entre
    los regalos 2 y 3, y se abre adelante (nunca más ancho que ±405 px). Celular: va ENTRE el tronco y los regalos (`altoM`), no al
    final. Para el volumen: `A.regalito(c1,c2,c3,lado)` dibuja la caja con frente, costado y tapa (`lado=-1` la espeja: cada caja
    muestra la cara que mira al medio), cada perfume gira un poco según su lado (`--ry`), lleva sombra en el piso (`.xm-fs`) y una capa
    de luz y sombra con su misma silueta (`.sh`, máscara de CSS con la misma foto: **no carga desde `file://`**, probar sirviendo el
    sitio con `ctx.route`, ver `nav/monton.js`).
  - **Décima tanda (2026-12-06): la base LLENA y pegada a los regalos.** Ger sobre la novena: los perfumes acostados "se ven raros"
    (**no acostar perfumes**), los quiere "más pegados a los regalos" de oferta, los regalos de oferta "no rectos: grandes pero en
    diferentes posiciones", "toda la base llena de perfumes" y **sin franja vacía** entre una tanda y otra. Ahora: los 4 regalos van
    cada uno con su corrimiento, giro y tamaño (`POSG` → variables `--tx/--ty/--ro/--es`, aplicadas con `translate/rotate/scale` para
    que se sumen al movimiento de siempre) y el montón se arma DESPUÉS de dibujarlos, midiéndolos (`monton()` dentro de `escena4`): por
    columnas, de atrás hacia adelante y sin cortes; debajo de un regalo la columna arranca pegada a su base sin taparle el nombre, y
    entre regalos sigue de largo. Lo de `fila()` / `pila()` / patrones de la novena tanda ya no existe. Son **48 perfumes** reales
    (`f01…f48.webp`: 32 árabes + 16 internacionales; si faltan, se completan con cajas, nunca se repite uno). El osito va adelante, en
    el medio. El cartel suma "Ofertas diferentes todos los días" (`.dia`).
  - **Undécima tanda (2026-12-06): CINCO opciones del árbol** (Ger: "sigue sin convencerme el árbol… lo que muestra está bien, lo que no
    me gusta es el diseño del árbol, de los adornos, de los regalos"; pidió 5 "buenas, de calidad y distintas"). Misma composición en
    todas (pino cortado y de cerca, tronco, base llena pegada a los regalos); cambia follaje, adornos, luces, bolitas y regalos con
    producto, regalitos del montón, pie, piso, pared y cartel: **1 Rojo y oro** (abeto tupido, cintas doradas, moños de terciopelo, falda
    roja) · **2 Nórdico nevado** (abeto azulado con nieve, estrellas de madera, papel madera, canasto de mimbre, tablas blancas) ·
    **3 Blanco y champagne** (árbol flocado, perlas, oro rosa, moños bordó, piel blanca) · **4 Noche azul y plata** (follaje oscuro, plata y
    hielo, luces frías, falda azul) · **5 Rústico escocés** (aguja larga, piñas, rodajas de naranja, cintas escocesas, cajón de madera,
    ladrillo). Los temas viven en `TEMAS` (los reciben `escena4`, `pintarPino` y `pintarBase`; clase `xm-o1…xm-o5` en `#xmEscena`);
    `A.regalito` acepta papeles con dibujo (rayas, lunares, escocés, copos). Cuál se ve: `arbolTipo()` → en la vista previa
    `?vista=navidad&arbol=N` o los links **`/navidad/1/` … `/navidad/5/`** (con el selector arriba del árbol); al aire,
    `plantilla_textos.arbol` de la campaña (1 a 5; sin nada = 1). **Falta que Ger elija.** Flojo, a saber: en PC el pie del árbol queda
    casi tapado por el montón en la 1, 3 y 4; la 4 tira a verde azulado, no a azul noche; no se miraron `html.lite` ni anchos intermedios.
  - **RECHAZADAS las cinco opciones (2026-12-06):** Ger: "estás haciendo lo mismo, solo cambiaste el color del árbol… me consumiste
    muchísimos tokens al vicio, quiero cosas 100 % distintas". **Lección: "opciones distintas" para Ger = otro CONCEPTO de escena, no
    otra paleta sobre el mismo esqueleto; y antes de programar varias, mostrarle el concepto en imagen (barato) y armar solo el que
    elija.** Mandó referencias: aldea navideña en miniatura (render 3D, casitas con luz), casa de jengibre sobre una isla de nieve,
    mesa vista de arriba con regalos y productos (flat lay), vidriera de perfumería de lujo (rojo damasco, madera, pedestales dorados) y
    podios verdes con regalos sobre pared rayada. Son renders / fotos: con dibujo por código no se llega. Camino nuevo: **fondo generado
    con IA + los 9 productos reales encima**. Con Canva (`generate-image`; el cupo alcanzó para 4 y se agotó) quedaron 4 fondos SIN
    productos, con los lugares vacíos: podios `MAHc9usDhCQ`, aldea con nieve adelante `MAHc9lwuIYQ`, casa de jengibre con 9 ventanas
    (3×3, tipo calendario) `MAHc9lsAEkw`, vidriera de lujo `MAHc9jOJjqQ` (2720×1536; la casa 2336×1760). **Desde este entorno no se
    pueden bajar** (los dominios de Canva están bloqueados; solo llega una miniatura de 200 px): Ger los abre con el link de Canva y,
    para usar uno, lo baja y lo manda por el chat (o habilita el dominio). Falta que elija.
  - **Aclaración de Ger y camino actual (2026-12-06): "las imágenes eran para que las integres a la idea original: quiero mantener la
    idea del árbol (parte de abajo), tronco y regalos, pero que cambies el ESTILO que venías usando".** O sea: misma composición, otro
    estilo de IMAGEN (no dibujo por código). Hecho: **5 estilos con fondo generado** (ElevenLabs, `creative_generate_image`, modelo
    `gpt-image-2.5-sunburst`, ~3 centavos de dólar cada imagen; flujo `Qbf6W0OM54LzXCJKCMmV`): **1 Miniatura 3D** (ramas tipo arcilla
    con nieve, casitas), **2 Jengibre y caramelo**, **3 Vidriera de lujo** (abeto real, moños de terciopelo, madera y damasco),
    **4 Estudio a rayas** (árbol de fieltro, pared rayada, piso verde), **5 Papel recortado**. Por estilo hay dos imágenes en
    `navidad/fondos/`: `eN-a.webp` = pared de ramas (va arriba y se repite) y `eN-b.webp` = parte de abajo del árbol + tronco + piso
    vacío. En `navidad.js`: `ESTILOS` (copia un tema base de `TEMAS` para los colores de bolitas / regalos / cartel y le suma `img`
    con `f` / `g` / `t` = dónde terminan las ramas, la línea del piso y el pie del tronco en la imagen b, y `suelo` = color con que
    sigue el piso), y `escena4` en modo imagen (`IM`): no pinta lienzos, pone `.xm-fa` + `.xm-fb`, una tira de luces (`guirnalda`) sobre
    cada unión, y saca `yPiso` / `yBase` de la imagen. Bolitas, regalos, montón de perfumes y movimiento siguen igual. Links
    `/navidad/1/` … `/navidad/5/`. **Las imágenes son la vista previa de 1024 px** (la descarga en tamaño completo fue denegada en este
    entorno): para el estilo que elija Ger hay que rehacerlas en 2K o más (y una vertical para el celular) y conseguir el archivo
    (que Ger lo baje del flujo de ElevenLabs y lo mande, o habilitar la descarga). Los 5 temas pintados por código (`TEMAS`) quedaron
    solo como base de colores. **Falta que Ger elija.**
  - **RECHAZADOS también los 5 estilos con fondo de foto (2026-12-06).** Ger: (1) "seguís con los mismos adornos de siempre… repetís
    las bolitas de los productos y los regalos abajo igual, hacé algo distinto"; (2) "poner una foto y los efectos por delante queda
    horrible, se re nota que es una foto de fondo, **nada está integrado con nada**"; (3) estilo: **"que no sea hiperrealista, más
    tirando a la animación y el dibujo elegante"**. **Lecciones: no reusar las bolitas `.xm-b3` ni los regalos `.xm-g3` como soporte de
    los productos; no pegar elementos de la página encima de una imagen de fondo; el soporte del producto tiene que ser PARTE del
    dibujo (misma luz, misma sombra) y el perfume ir ADENTRO.** Técnica que sí integra (probada en imagen, sin tocar la página): pedirle
    al generador la escena con los soportes ya dibujados y su interior de **magenta liso** (#FF00FF) —5 marcos ovalados dorados
    colgando de cintas y 4 cajas abiertas mirando al frente—; `prep.py` detecta los huecos por color (da la caja de cada uno), los
    rellena de crema con sombra interior y saca los reflejos magenta; el producto se pone adentro (recorte sin fondo, tinte cálido y
    sombra) y la etiqueta va colgando debajo. Pruebas: `scratchpad/integ/integrado-dibujo.png` (ilustración tipo gouache, la más "dibujo elegante"),
    `integrado-animado.png` (animación 3D) e `integrado-real.png` (foto real, solo para comparar); guiones `prep.py` y `arma.js` (efímeros). **Falta:** que Ger apruebe el camino, versión vertical para el
    celular (otra imagen con sus huecos), imágenes en alta (la descarga a tamaño completo está denegada acá: que Ger las baje del flujo
    de ElevenLabs o habilite la descarga), y recién ahí pasarlo a la página y sacar los estilos viejos.
  - **ESTILO DEFINIDO POR GER (2026-12-06): CARICATURA, como el resto del sitio.** Textual: "más caricaturesco, como el resto del
    diseño web que hiciste, fijate el duendecito de la pestaña Árabes que dice ofertas Navidad, **me encanta ese estilo**, y como los
    cascanueces". Y gritado: **"seguís mandando HIPERREALISMO, NO QUIERO ESO"** (le pareció realista hasta la ilustración pintada tipo
    gouache y el render de animación 3D). **Regla: nada de foto, render 3D ni pintura con volumen; dibujo PLANO con trazo grueso azul
    oscuro, formas simples, colores planos, personajes simpáticos (duendes, cascanueces), paleta crema / rojo / verde pino / dorado:
    el estilo de `navidad/arte.js`.** Con la técnica de los huecos magenta salieron 3 opciones en ese estilo (pruebas en imagen,
    `scratchpad/integ/car-*.png`, hechas con `prep2.py` + `arma2.js`: relleno crema liso y etiquetas con borde azul): **Duendes**
    (5 duendes en las ramas sosteniendo un aro dorado cada uno + 4 cajas abiertas + cascanueces de guardia), **Tren** (5 casitas de
    madera colgando + tren de juguete manejado por un duende con 4 vagones) y **Cascanueces** (5 coronas colgando + 4 cascanueces
    sosteniendo un cartel + duende espiando). Falta que Ger elija; después: versión para celular, alta resolución (el generador tiene
    ajuste de resolución, salieron en 1K) o redibujarlo en SVG para que se mueva como el duende, y pasarlo a la página.
  - **Sobre las 3 opciones en caricatura, Ger (2026-12-06): "no me gusta ninguna pero vamos por buen camino".** Pidió: **adornos
    distintos entre sí** ("no todos bolitas") y **regalos distintos entre sí**; **integrar mejor el producto** ("queda feo con un degradé
    que se transparenta el fondo blanco": foto del producto SIN fondo, recorte limpio, nada de aureola ni degradé); **que se vea bien el
    nombre**, con detalles lindos; colores **rojo, dorado y verde**; "pasame las imágenes y después diseñamos". Hecho (pruebas en
    imagen, `scratchpad/integ/var-a.png` y `var-b.png`): al generador se le piden DOS colores llave: **magenta** = donde va el producto,
    **cian** = cinta o etiqueta en blanco donde va el nombre (así el cartel del nombre es parte del dibujo). `prep3.py` los detecta, los
    rellena de crema liso con un borde parejo, pinta de dorado las puntas de las cintas y empareja cada producto con su etiqueta;
    `arma3.js` pone el recorte (con 1 px comido del borde para sacar la aureola; si el hueco es chico el producto lo desborda un poco) y
    escribe nombre y precio ajustados al ancho de la cinta. **A** = fondo crema: estrella, campana, bota, farol y casita + caja abierta,
    cascanueces con cartel, trineo y sombrerera, dos duendes asomados. **B** = fondo verde: mitón, medallón, casita de jengibre, bola
    y tambor + trencito con duende, caja, bolsa de Papá Noel y duende con cartel. Falta la devolución de Ger para pasar a diseñar.
  - **ÁRBOL DIBUJADO (2026-12-06), el camino actual.** Ger rechazó también las dos pruebas con adornos distintos hechas con imagen
    generada ("no me gusta ninguno") y dijo: **"te acordás el primero de toda la serie de Navidad, el primer modelo de todos, por ese
    lado andá"**. El primero es el árbol plano dibujado en SVG del commit `e3bc4b5` (pisos verdes con contorno de tinta, luces de
    colores, cartel rojo con el duende, cascanueces). Se rehízo sobre esa base, todo por código y en el estilo de `arte.js`:
    `escenaD` + `copaSVG` en `navidad.js` (clase `xm-dib` en `#xmEscena`; es la ÚNICA escena que se muestra: `escena()` ya no llama a
    `escena4` ni al selector). Lo nuevo respecto del primero: **cada adorno es distinto** (`A.adorno`: bola roja, estrella dorada,
    corona verde con moño, campana dorada, casita roja con techo nevado) y **cada regalo es distinto** (`A.regalo`: caja a rayas,
    sombrerera verde, cofre dorado, bolsa de Papá Noel); cada dibujo trae su ventana crema (`vt`) donde va la foto con
    `mix-blend-mode:multiply` (el fondo blanco de la foto desaparece, sin aureola y sin tener que recortar nada: sirve para la rotación
    diaria); **nombre grande** (Baloo 2 800) con la marca arriba en una etiqueta crema con puntas doradas, y el **precio en una
    pastilla roja** con el anterior tachado; "Ofertas diferentes todos los días" en el cartel; duendes que se asoman detrás de dos
    regalos; cajitas de adorno (`A.cajita`) junto a los cascanueces en PC. Movimiento como le gusta: los adornos caen y se hamacan
    (`xmCae` / `xmHamaca` / campanazo), los regalos saltan (`xmSalta` / `xmBrinco`). Clases `.xm-ad` (adorno) y `.xm-rg` (regalo,
    dentro de `.xm-rgw`). Todo lo anterior (`escena4`, `TEMAS`, `ESTILOS`, `pintarPino`, `navidad/fondos/`, `navidad/frascos/`, las
    bolitas `.xm-b3` y regalos `.xm-g3`) quedó en el archivo SIN USO: borrarlo cuando Ger apruebe este. Los links `/navidad/1/` …
    `/navidad/5/` abren todos el mismo árbol. Para volver a ver el primero: `git archive e3bc4b5 index.html navidad js`.
  - **OPCIÓN 2 · "CAMINO DE REGALOS" (2026-12-06, pedida por Ger después del árbol dibujado, sin decir nada del árbol).** Textual: "haceme una
    opción sin el árbol ni nada… un camino de regalos donde se van viendo cada perfume, poné la foto de la **botella sola**… visto
    **desde arriba**: regalos, galletas de jengibre, perfumes… tocás la botella y se abre el modal; **afuera solo la botella, el precio
    tachado y el real, el descuento, marca y nombre, nada más**… más que mesa sería el **piso abajo del árbol**… a medida que bajás con
    el scroll te vas moviendo". Mandó de referencia una portada china de tienda (fondo verde oscuro, regalos y cosméticos vistos de
    arriba, piñas, franja de nieve). Hecho: `escenaP` en `navidad.js` (clase `xm-cam`): piso verde con textura, ramas asomando arriba,
    tarjeta roja del título, una **guirnalda de luces que baja en zigzag** (curvas calculadas, `.xm-cable` + `.xm-luzar`) y en cada
    vuelta un perfume (`.xm-bt`: `.bo` = la foto recortada apoyada en el piso con sombra, sello dorado del descuento, y `.tg` = etiqueta
    crema con marca, nombre, tachado y precio); alrededor, grupos de cosas vistas de arriba (`GRUPOS` + `decoT`: `A.regaloT` con papeles
    liso / rayas / lunares / escocés / copos, `A.galleta`, `A.galletaE`, `A.pina`, `A.naranja`, `A.taza`, cascanueces acostado, gorro…)
    y un montón de regalos al final. Movimiento: cada perfume y cada grupo entra al llegar a la pantalla (IntersectionObserver, clase
    `xm-in`), y al bajar la capa de cositas sueltas (`.xm-capa2`) va un poco más rápido y la nieve (`.xm-capa3`) un poco más lento que
    el piso (`parallax()`). Se dibujó en el estilo plano del sitio (regla de Ger: nada hiperrealista) aunque la referencia era una foto:
    **falta saber si lo quiere así o fotográfico.** Cuál se ve: `arbolTipo()` = 2 → camino, cualquier otro → árbol dibujado; en la vista
    previa hay un selector de dos botones (`#xmArbolSel`) y los links **`/navidad/1/`** (árbol) y **`/navidad/2/`** (camino); al aire,
    `plantilla_textos.arbol` = 2.
    **Fotos de las botellas:** `navidad/botellas/<id del producto>.webp` (recorte sin fondo); si no existe el archivo, la escena muestra
    sola la foto del catálogo en una tarjeta crema (`.bo.foto`), así que funciona con cualquier producto de la rotación. **Las 9 que
    hay son de prueba y NO son la botella sola:** salen de la foto del catálogo recortada con `rembg` (caja y frasco juntos; solo en
    Momento y Asad Bourbon se pudo separar el frasco). La receta de Ger (Fragrantica: `fimgs.net/mdimg/perfume-thumbs/dark-375x500.<ID>.2x.avif`,
    ya viene sin fondo; pasar a PNG con Chromium, recortar al borde, centrar por el cuerpo; nunca generar el frasco con IA) **no se pudo
    usar en esa sesión: `fimgs.net` está bloqueado en el entorno "Default"**. El entorno **"catalogo"** de Ger sí lo tiene habilitado
    (y también `elevenlabsusercontent.com`, Canva, Unsplash, Pixabay…): para bajar botellas hay que abrir la sesión en ese entorno.
    Para la campaña real hace falta la botella de cada producto que pueda entrar en la rotación (buscar su número de Fragrantica uno por uno).
  - **OPCIÓN 2 pasó a ser "BAJAR POR EL ÁRBOL" (2026-12-06, misma tarde). Ger sobre el camino de regalos: "bien, vamos por buen camino".**
    Pidió: (1) "prepará las fotos de los productos que vas a poner en la promo, **que no salgan cortados ni feos**"; (2) "que el fondo
    verde sea **fondo de árbol, como pino**: en vez de verlo desde arriba es **bajar por un árbol, no se ven los costados**… es todo
    árbol, no se ve fondo"; (3) "que la línea sea un **espumillón** que va zigzagueando"; (4) "que tenga **adornos y luces**, y al final
    termine con un **tronco simpático** y los regalos como dejaste ahora, simple". Hecho, en la misma `escenaP` (clase `xm-cam`):
    `follaje()` = pisos de ramas de lado a lado con contorno de tinta (el mismo dibujo del árbol 1, pero tan de cerca que ocupa todo el
    ancho), una guirnalda de luces por piso, `espumillon()` = cinta dorada con flecos (polígono en zigzag calculado sobre la curva que
    pasa por los perfumes, con chispas) y `troncoSVG()` = tronco con cara, que pestañea, y bufanda roja. Los adornos (`GRUPOS`) ahora
    **cuelgan de un hilo y se hamacan** (bolitas, estrellas, galletas, piñas, naranjas, bastones, moños); los regalos vistos de arriba
    quedaron solo al pie, a los lados del tronco, sobre la nieve. El cartel cuelga de dos sogas con el duende asomado, como en el
    árbol 1. Se fueron el piso con textura, las ramas de arriba, la taza y el cascanueces acostado. Etiqueta, sello de descuento,
    entrada al llegar a la pantalla y el corrimiento de las capas al bajar siguen igual.
    **Fotos:** `docs/herramientas/navidad-recortar-fotos.py` recorta la foto del catálogo SIN partes fantasma ni bordes comidos: el
    fondo es lo casi blanco conectado con el borde de la foto, y `rembg` se usa solo para sacar la sombra suelta (con `rembg` solo, los
    frascos de vidrio quedaban medio transparentes). Las 9 de ejemplo se rehicieron así (producto entero: caja y frasco). **Para la
    promo real falta correrlo sobre los productos que entren en la rotación** (hace falta tener instalada la rotación para saber cuáles).
  - **OPCIÓN 2, versión "un poco más realista" (2026-12-06, noche).** Ger sobre la versión dibujada de "bajar por el árbol": **"el fondo
    de árbol y el espumillón y todo un poco más realista por favor"**. O sea: en ESTA opción sí quiere volumen (la regla de "nada
    hiperrealista" era por las escenas generadas con IA; el pino pintado por código le había gustado en el árbol "De cerca"). Hecho, en
    `escenaP` (clases `xm-cam xm-rea`): el fondo es un `<canvas class="xm-pino2">` que pinta `pintarPino` de lado a lado (`hwT` ancho,
    `sl: 0`, sin `arco` ni `apex`, paleta y agujas de `TEMAS[1]`; tarda ~3 s en PC y ~1 s en celular, va apareciendo de abajo hacia
    arriba); encima, en el mismo lienzo (gancho `g.adornos`), `cEspumillon` (núcleo + miles de hebras doradas en 4 pasadas, con sombra y
    destellos) y los adornos de `GRUPOS` con `cAdorno` (bolas de vidrio `cBola`, estrellas, piñas, moños de raso, naranjas, bastones:
    ya no se hamacan, están pintados con su sombra). Luces blancas cálidas con resplandor (`.xm-luzar` + el brillo que pinta
    `pintarPino`), cartel rojo con brillo y sogas doradas (sin el duende), etiquetas crema con filete dorado y el nombre en Playfair
    Display, sello de descuento dorado con volumen, tronco con corteza y sombra (sigue con la cara y la bufanda) y al pie regalos con
    cuerpo (`A.regalito`, `.xm-rg2`). Se borraron `follaje()`, `espumillon()` (los dibujados) y `decoT`. `escena4`, `pintarPino`,
    `TEMAS[1]`, `cBola`… **vuelven a estar en uso: no borrarlos**.
  - **GER ELIGIÓ LA OPCIÓN 2 REALISTA (2026-12-06, noche): "me gustó esta versión, vamos con esta".** Pidió tres cosas, hechas:
    (1) **más regalos en la base, que no se vea el pie del tronco** → 17 regalos en PC y 12 en celular (`GP` en `escenaP`), apilados por
    delante del tronco; se le ven la cara y la bufanda, no las raíces. (2) **las tarjetas de los productos como una postal navideña,
    más grandes, con más datos y para elegir desde ahí** ("que salga EDP, fem, y para agregar") → `btHTML`: `.xm-bt` ya no es un
    `<button>` sino un `div role="button"` (lleva un botón adentro); la postal (`.tg` > `.in`) tiene borde a rayas rojas y verdes,
    estampilla (`SELLO`) y matasellos (`MATA`), "Oferta de Navidad", marca, nombre, pastillas con concentración / ml / género
    (`datosDe`: lo que viene después de `|` en el nombre + `ml` + `generoTxt`, que lee el emoji de `genero`), los tres primeros acordes
    (`acordesDe`; en el celular no se muestran), precio tachado + precio, y el botón **Agregar** (`data-xmadd` → `agregar(id, 1)`,
    que usa `cstate` + `addCart`; en la vista previa con productos de ejemplo `addCart` avisa que no se puede pedir). (3) **al tocar,
    se abre la postal en grande con toda la información** → `ficha()` ahora arma `#xmFicha.xm-postal`: a la izquierda la foto recortada
    sobre verde con nieve y "Felices fiestas", a la derecha estampilla, marca, nombre, pastillas, "Cómo huele" (acordes con su color),
    notas de salida / corazón / fondo (`notasDe` las separa del texto de `notas`), precio de lista, precio de Navidad, cuánto ahorra,
    cantidad y "Agregar a mi pedido". Es la misma ficha para el árbol 1 y el bloque del inicio. Probado con Playwright: el botón
    Agregar no abre la postal, tocar la postal sí, y cierra con la cruz (`scratchpad/nav/postal.js`).
    **Pendiente: borrar la opción 1 y lo que no usa la 2 cuando Ger lo confirme, y poner `plantilla_textos.arbol = 2` en la campaña
    (hoy, sin ese dato, al aire saldría el árbol 1).**
  - **Ajuste y FOTOS DE LA PROMO (2026-12-06, noche).** Ger aclaró: "cuando decía que no se vea la base, era la base del tronco, no la
    base general" → los regalos van más arriba y **apoyados en un piso de nieve** (`.xm-piso`, por detrás de los regalos y por delante
    del pie del tronco). Y pidió "armá las fotos de los productos que van a estar en promo": se recortaron las de **todos los que hoy
    pueden entrar en la rotación** (303 según las reglas de `_navidad_candidatos`, consultado con un SELECT: N 109 · 3 117 · 2 41 ·
    1 36). Quedaron **291 recortes** en `navidad/botellas/<id>.webp` (480 px de alto, ~10 MB en total; más 7 de los ejemplos).
    Se revisaron TODAS a ojo en hojas de control: el método de `docs/herramientas/navidad-recortar-fotos.py` anda bien salvo con
    cajas blancas o muy claras (se las come el fondo); para esas 103 dudosas (`iou` < 0,93 o vistas mal) se hizo una segunda variante
    con la máscara de `rembg` endurecida (isnet + u2net, `rm > 90`, huecos rellenos) y se eligió una por una: 45 usan la segunda.
    **Sin recorte (la página les pone la foto del catálogo en la tarjeta crema, que queda prolija):** 2041, 2152, 2204, 2367, 2373,
    2380, 2403, 2421, 2474, 2482, 2546 (ninguno de los dos métodos las deja bien) y 2677 (su foto está en otro sitio, no se pudo bajar).
    Son el producto entero (caja y frasco). **Si entra a la rotación un producto nuevo o cambia una foto, hay que recortarlo**
    (o queda con la tarjeta crema). La lista de candidatos cambia con el stock y las categorías.
  - **QUEDA SOLO "BAJAR POR EL ÁRBOL" (2026-12-06, noche; Ger: "dejá ya como fijo bajar por el árbol, ese va a ser el definitivo").**
    `escena()` llama siempre a `escenaP`. Se borró del código todo lo demás: el árbol dibujado (`escenaD`, `copaSVG`, `.xm-ad` / `.xm-rg`),
    `escena4`, `pintarBase`, `ESTILOS`, los temas 2 a 5 de `TEMAS`, las bolitas `.xm-b3` y regalos `.xm-g3`, el selector (`#xmArbolSel`,
    `arbolTipo`; `plantilla_textos.arbol` ya no se usa) y las carpetas `navidad/fondos/` y `navidad/frascos/` (`navidad.js` pasó de 158 a
    ~100 KB). **Todo lo que dicen las tandas de arriba sobre esas cosas es historia.** Siguen en uso: `pintarPino`, `TEMAS[1]`, `cBola` y
    los demás `c…`, `A.regalito`. En `navidad.css` quedaron los estilos viejos (`.xm-dib`, `.xm-real`…) sin uso: se pueden limpiar
    después de la campaña. Los links `/navidad/1/` … `/navidad/5/` abren todos la misma pestaña.
    **Adornos grandes a los costados (pedido de Ger: en PC "queda muy libre"; cascanueces, galletas de jengibre y "perfumitos de fotos
    reales, hechos como dibujo para que no desentonen"):** `.xm-cg2` = dibujos colgados de un hilo dorado que se hamacan apenas
    (`xmCuelga`), puestos por `cgPon` dentro de `escenaP`: en PC hasta tres por parada (al lado del perfume, en la otra punta y pegado a la
    postal; se saltea el que choca con un producto, el cartel u otro colgante) y en el celular uno chico en cada hueco entre paradas. Tienen
    prioridad sobre los adornos chicos pintados (`cgTapa` saltea el que quedaría debajo). Tipos: `A.cascanueces`, `A.galleta`,
    `A.galletaE` y los **perfumitos**: `navidad/perfumitos/<id>.webp` (12, lista `PERF` con id y ancho), hechos con
    `docs/herramientas/frasco-a-dibujo.py` (separa el frasco de la caja cuando no se tocan y lo pasa a dibujo: colores planos, líneas de
    tinta y contorno grueso). De los 291 recortes, en 109 el frasco se separa solo.
    Probado como si la campaña tuviera las 9 ofertas del día 1 (`scratchpad/nav/real.js`: se agregan a la respuesta del catálogo, no se
    toca la base): se ven con su recorte, "Agregar" suma al carrito al precio de Navidad y la postal grande agrega con cantidad.
  - **Recortes rehechos (2026-12-08, Ger: "salen mal cortadas varias fotos de la campaña"):** en las cajas blancas o muy claras el
    recorte se comía pedazos de la caja (la confundía con el fondo). `navidad-recortar-fotos.py` suma `rescate()` (inundación del fondo
    que no cruza el contorno de la caja; descarta sombras grises lisas, rayitas y lo que queda abajo del producto) y se rehicieron 63 de
    298 en `navidad/botellas/` y `fotos/recortes/producto/`, revisados a ojo (la 2524 quedó como estaba). Segunda vuelta a mano: 2037 Candee (botella blanca), 2151, 2224 y 2296 (cajas casi blancas que ni el rescate ve: ahí sirve tomar como producto todo lo que no es blanco puro, `min < 249`, y completar la caja con su contorno). Después se revisaron las 298 a ojo. Para revisar: capturas del
    árbol al aire con Playwright (`scratchpad/nav/cortes.js`) y hojas viejo | nuevo sobre verde.
  - **ARCHIVO DE FOTOS RECORTADAS (2026-12-06; Ger: "todas estas fotos mejoradas guardalas para futuras campañas y trabajos"):**
    **`fotos/recortes/`** (permanente, NO es de Navidad: no borrarlo al terminar la campaña; ~27 MB). `producto/<id>.webp` = producto
    entero sin fondo, hasta 1000 px de alto (298) · `frasco/<id>.webp` = el frasco solo (107, donde caja y frasco no se tocan) ·
    `dibujo/<id>.webp` = frasco pasado a dibujo (12) · `indice.json` (id, nombre, medidas, `sin_recorte`) · `LEEME.md`.
    `navidad/botellas/` sigue siendo la versión liviana (480 px) que carga la página. **Para cualquier pieza nueva (historias, videos,
    campañas) buscar primero acá antes de recortar de nuevo.** Los nombres del índice se sacaron del catálogo abierto con Playwright
    (`allProds`): **pedirle productos a la API pública con `curl` devuelve el cartel anti-copia de Ger y deja registrado el acceso; no hacerlo.**
  - **Cómo se va a cargar la campaña (definido por Ger el 2026-12-06): rotación diaria automática.** 4 regalos = categoría N con 20 %
    de ganancia; 5 bolitas = 2 de categoría 3 (22 %), 2 de categoría 2 (24 %) y 1 de categoría 1 (25 %). Cambian todos los días sin
    repetir; **la prioridad SIEMPRE es el stock parado de cada categoría** (lo que hace rato no se vende y tiene más unidades), nunca lo
    que sale solo; si una oferta se agota entra otra de la misma categoría. `docs/sql/2026-12-06-navidad-rotacion.sql`: tablas
    `navidad_plan` (las reglas, una fila por lugar del árbol) y `navidad_rotacion` (registro de lo publicado), `_navidad_candidatos` /
    `_navidad_elegir` (qué entra), `navidad_simular(días)` (vista previa, no guarda), `navidad_rotar(dry, origen, forzar)` (cambio del
    día: reescribe `ofertas_campania_productos` de la campaña, que es lo que ya cobran catálogo, ventas y admin) y `navidad_tick()` (cada
    minuto: arma el día si falta y reemplaza lo agotado; avisa al admin). Precio = costo de Reportes × (1 + ganancia), para arriba a
    $500. Dos llaves: campaña `navidad` activa **y** `configuracion.navidad_rotacion = 'on'`.
    **Reglas que confirmó Ger (2026-12-06, segunda vuelta):** la ganancia es sobre el costo (`costo_ind + costo_log`, el de Reportes) ·
    **sin tope de unidades por cliente** ("si el revendedor se quiere llevar todo, con gusto") · **rebaja mínima del 20 % sobre la lista**:
    si la oferta queda a menos de 20 %, ese producto no se usa, **salvo categoría N** (entra con cualquier rebaja) · **los kits SÍ entran**;
    quedan afuera lo que no es perfume (body splash / mist, cremas, desodorantes sueltos) y las marcas **Tubbees y Swiss Arabian**
    (Shirley May). La llave `navidad_rotacion` queda en `'on'`: con activar la campaña arranca todo (el reloj arma el día en menos de un
    minuto). Falta que Ger diga **qué día se lanza** y elija el árbol.
    **ESTADO: APLICADO el 2026-12-06 (noche)**, con Ger mirando la confirmación de Supabase: `2026-12-06-navidad-rotacion.sql` (tablas,
    funciones y el reloj `belle-navidad-tick`, cada minuto) y `2026-12-06-categorias-reposicion.sql`. `navidad_simular(3)` dio 9 ofertas
    por día sin repetir, todas por debajo del mayorista. Con la campaña pausada `navidad_tick()` contesta "campaña pausada" y no hace nada.
    **Para lanzar: activar la campaña `navidad` (panel → Ofertas, o `update ofertas_campanias set activa = true where slug = 'navidad'`);
    en menos de un minuto el reloj arma las 9 ofertas del día y le avisa a Ger.** Ger la quiere lanzar cuando termine de revisar todo: avisa él.
  - **Categorías (S / 1 / 2 / 3 / N), criterio de Ger (2026-12-06):** **S es para siempre, no baja** ("el cliente ya compró para que llegue
    ahí") · **no se baja un producto que no se vendió porque no había** (el proveedor no lo tenía; ej. Her Confession, que recién entró):
    hay que mirar la reposición · N es marca manual (clavados). `docs/sql/2026-12-06-categorias-reposicion.sql` →
    `categorias_recalcular(p_dry, p_origen)`: cuenta las ventas DESDE LA ÚLTIMA REPOSICIÓN (último ingreso que encontró el producto en
    cero, en 90 días; sale de `movimientos_stock` tipo proveedor / entrada / ingreso_faltante y de `stock_historial`), ritmo = unidades
    por 30 días con stock; con menos de 30 días desde que volvió, o sin stock, no se juzga; sube directo (S ≥ 5/mes y 8 u., 1 ≥ 2,5,
    2 ≥ 1,2), **baja de a un escalón**, de 3 a N solo con 60 días con stock y cero ventas. Cada cambio queda en `categorias_historial`. **Seguro (2026-12-06, noche):** un producto que cambió hace menos de 30 días no se vuelve a tocar; sin eso, correr la función de nuevo le bajaba OTRO escalón a los que ya habían bajado (y uno que estaba justo en el límite iba y volvía). Los 86 cambios de hoy están en el historial con origen `navidad-2026-12-06`.
    **Aplicada el 2026-12-06** (con un UPDATE directo; la función se instaló después, el mismo día): 86 cambios (1→2: 23 · 2→3: 51 · 2→1: 3 ·
    3→2: 6 · 3→N: 3; S y N sin cambios). El antes y después de cada producto quedó en `docs/sql/2026-12-06-categorias-cambios.csv`. `recalcular_categorias()` (la vieja, con
    cortes 24 / 12 / 6 por mes) no la llamaba nadie; pasa a llamar a la nueva. **No reconstruir "días con stock" con los renglones `venta`
    de `movimientos_stock`: su stock_antes / stock_despues no es confiable** (un tercio no coincide con el stock real).
    Cambiar `cat` no mueve precios: `_productos_sync_precios` recalcula x10 / x3 / lista en cada update, y hoy los 695 ya coinciden.
  - **Precio de lista = promedio entre `precio_ml` (Mercado Libre) y el x3** (`_productos_sync_precios`, redondeo a $100). Por eso los
    Shirley May (ML $85.000, x3 $19.300) tenían lista $52.200. Ger pidió **ML $60.000 para todos los Shirley May** → lista $39.700
    (aplicado el 2026-12-06 a los 21).
  - Banco de pruebas (scratchpad, efímero): Playwright sobre `file://…/index.html?vista=navidad`, inyectando productos en
    `_ofertaCampaniaProductosOv` y ofertas del día en `_ofertas` (no toca la base).
- **Estadísticas de campaña** (panel → Ofertas → 📊, rehechas 2026-11-27): `_campStatsCargar` / `_campStatsHTML` en `belle.html`
  cuentan **todo lo pedido con productos de la campaña**: renglones de `pedidos_catalogo` (web y vendedores, cobrados o no, sin
  cancelados) + `ventas` que NO vienen de un pedido (venta directa). Antes miraban solo `ventas`, que se llena recién al cobrar,
  y con pedidos reservados/pendientes no mostraban casi nada. `pedidos_catalogo.items` puede venir como texto JSON o como
  arreglo (`_campStatsItems` contempla los dos). Black Friday: los internacionales van primero en la selección (`orden` 1–30).
- **Reclamos de proveedor** (2026-11-28): la pantalla "Reclamos pendientes" NO tiene tabla propia: lista los renglones de
  `pedidos_proveedor_items` con `estado_item` en (`pendiente_catalogo`, `nuevo`, `faltante`, `fallado`, `parcial`). Eliminar un
  pedido en viaje borra sus renglones → se van sus reclamos y lo pendiente "en viaje" (ahora `eliminarPedidoProveedor` avisa).
  Para recuperar algo borrado: edge function **`respaldo-leer`** (`{"fecha":"AAAA-MM-DD","tabla":…}`, solo las tablas de su
  lista), llamada desde la base con `net.http_post` y el secreto `belle_cron_secret` del Vault; las filas se copian a
  `_recupero_respaldo` y de ahí se reinsertan (`overriding system value`) + `ajustar_stock(p_en_viaje…)` por los `parcial`.
- **Pedidos en viaje · "Agregar al stock" atómico** (2026-12-04, `docs/sql/2026-12-04-pedido-agregar-al-stock.sql`): el panel ya NO suma
  producto por producto (se cortaba a mitad si la app pasaba a segundo plano: PED-162896 el 2/11, PED-867758 el 4/12). `_doAgregarAlStock`
  llama a `pedido_agregar_al_stock(p_pedido, p_usuario, p_forzar)`: una transacción, todo o nada, mismas reglas de estados / cantidades /
  reclamos / costo. Muestra un resumen (`_pedStockResumen`) y al cerrarlo pregunta por el aviso a clientes (`_pedStockOfrecerAviso`):
  "Avisar ahora" o "Después, junto con otros pedidos". Lo pendiente NO se guarda aparte: `_pedStockPendientes` lo recalcula (lo que entró por
  pedidos en 48 hs según `pedidos_stock_log`, menos lo que ya figura en una campaña `ingreso_stock`), así varios pedidos seguidos salen en
  UN solo aviso; mientras quede algo sin avisar hay un cartel arriba de Pedidos en viaje. Errores y agregados quedan en `pedidos_stock_log`; `pedidos_stock_vigia()` (cron cada 15 min) avisa si un
  pedido quedó controlado sin agregarse o a medias; el chequeo diario suma los controles 16 (`en_viaje_no_coincide`) y 17
  (`pedido_sin_agregar`). **Si cambia una regla de la recepción, se cambia en `_pedido_stock_aplicar`, no en el panel.**
- **Aviso "📦 ¡Llegó mercadería nueva!" mandado desde la base (2026-12-15).** "Agregar faltante" (Reclamos pendientes →
  `ajustar_stock` con motivo `Agregar faltante`) **NO ofrece el aviso a clientes**: solo lo ofrece la recepción de un pedido
  (`_pedStockPendientes` mira `pedidos_stock_log`). Ger cargó 5 faltantes y pidió el aviso; se mandó a mano igual que lo hace el panel
  (`_avisarIngresoStockMasivo`): fila en `notif_campanias` (tipo `ingreso_stock`, `mensaje` nulo, `productos` = `[{id,nombre,imagen}]`,
  segmento `todos_cuenta`, estado `enviada`) + una fila por cliente en `notificaciones_cliente` (`fn_segmento_clientes('todos_cuenta','{}')`)
  + `net.http_post` a `send-push` con `mensaje` = "Llegó: …" y los mismos encabezados que usa `fn_enviar_campanias_programadas`
  (clave pública + `x-belle-secret` de `configuracion_privada.push_secret`, sin mostrarla). La respuesta queda en `net._http_response`
  (`{"sent":45,…}`: push tienen ~45 aparatos; el aviso dentro de la app les llega a los 527 con cuenta). **Antes de mandar: sacar lo que
  ya salió en un aviso de las últimas 48 hs** (regla del panel) y preguntarle a Ger qué productos van. Para ver qué faltantes entraron:
  `stock_historial` con `motivo = 'Agregar faltante'`.
  **Arreglado el mismo día (Ger: "sí, agregalo"): los faltantes entran solos al cartel de "sin avisar".** `_pedStockPendientes` suma lo que
  entró por Reclamos en 48 hs (`stock_historial`, `motivo=like.Agregar*faltante` → "Agregar faltante" y "Agregar parcial faltante",
  `d_stock>0`); un faltante se da por avisado si el producto salió en un aviso **después de entrar o en las 48 hs anteriores** (por eso
  los avisos se piden 96 hs atrás; para lo de pedidos la regla sigue igual: avisado = salió en las últimas 48 hs). Si esa consulta
  falla, lo de pedidos sigue andando. `_pedStockCartelPend(pend, conToast)` pinta el cartel arriba de **Pedidos en viaje y de Reclamos**
  (`#pedStockPend` y `#pedStockPend_reclamos`); después de cargar un faltante (entero o parcial) se refresca y avisa abajo. No abre la
  ventana sola (se suelen cargar varios seguidos): el botón "Avisar" del cartel junta todo en UN aviso. En la ventana cada renglón
  dice "· faltante que llegó" o "· de un pedido anterior". Prueba: `scratchpad/aviso/t.js` (efímera; 7 casos + cartel + envío).
- **Pedidos en viaje · auditoría del 2026-12-17** (Ger: "Facu puso que llegan el 18 y el sistema pone el 17"). La fecha estaba
  bien guardada; el error era al mostrarla. **Regla: una fecha SIN hora (`fecha_estimada`, `fecha_pedido`: columnas `date`) nunca se
  pasa por `new Date()`** (la lee como medianoche de Londres = 21 hs del día anterior acá): se arma del texto. Ayudantes:
  `belle.html › _ppFecha(s)` / `_ppDias(s)` (días de calendario de Argentina: 0 = hoy, 1 = mañana), `ventas.html › _ppFechaV` /
  `_ppDiasV` / `_ppLlegaV`. La fecha del pedido en las listas sale de `created_at`. Arreglado además (los tres paneles):
  - **"En viaje" con UNA regla, la del chequeo diario (control 16):** en un pedido abierto, todo renglón con producto tiene sumado lo
    pedido, salvo `en_stock` / `cancelado` (0) y `parcial` (lo que falta); en un pedido recibido solo queda lo que falta de los
    parciales. `_ppEnViajeDe(estado, pedidas, recibidas, pedidoCerrado)` en `belle.html` (`_ppEnViajeDeV` en `ventas.html`). La usan
    guardar el control (admin y vendedor: si cambia a qué producto apunta el renglón, se saca del de antes y se suma al de ahora),
    "Editar matches" y eliminar pedido. Antes cada uno tenía su lista de estados y quedaban huecos: re-controlar un renglón "agregar
    después" o hacer "Editar matches" con un faltante sumaba dos veces; eliminar un pedido controlado sin agregar dejaba "en viaje"
    los faltantes; el control del vendedor no movía nada al cambiar el match. **Si aparece otro camino que cambie el producto de un
    renglón, usar esa función, no una lista de estados nueva.**
  - `_pvAjustarEnViaje` va por `ajustar_stock` (la base suma o resta con la fila trabada; queda en el historial con su motivo). Antes
    leía y volvía a escribir (dos renglones del mismo producto se pisaban) y fallaba en silencio.
  - **Guardar el control, en orden:** primero los renglones (cada uno con su ajuste de "en viaje" cuando quedó guardado) y recién al
    final el pedido pasa a `controlado`. Si un renglón no se guarda, el pedido NO queda controlado y se avisa para reintentar
    (reintentar no duplica: se relee de la base). Antes, sobre todo en el panel del vendedor, seguía de largo y ese renglón entraba
    después como "no llegó".
  - Los renglones **cancelados** (quitados desde "Items") ya no aparecen en el control, en "Ver items", en "Editar matches" ni en el
    editor de Items (`&estado_item=neq.cancelado`). Antes volvían a aparecer en el control como si hubieran llegado.
  - La lupa 🔍 del control no andaba (comillas mal puestas) y el buscador pide todas las palabras; "Rastrear" con varias guías deja
    elegir cuál (abría solo la primera); la fecha estimada se puede borrar; el asistente de producto nuevo espera a que el renglón quede
    vinculado antes de agregar al stock. Marcela: las guías se ven y se guardan como lista y "Seguir" abre Vía Cargo (abría Correo
    Argentino con el texto crudo).
  - **Renglón al que le llega TODO fallado (aplicado en la base el 2026-12-17, `docs/sql/2026-12-17-pedido-stock-todo-fallado.sql`):**
    antes `_pedido_stock_aplicar` lo salteaba (no bajaba de "en viaje", sin reclamo, no aparecía en Reclamos). Ahora pasa a
    `fallado`, baja de "en viaje" todo lo pedido, deja el reclamo "Producto fallado…" (alta) y va en `descontados` con
    `motivo: 'llegó todo fallado'` (el resumen del panel lo muestra aparte). No suma stock. En Reclamos → Fallados el botón
    "Descontar del stock" no aparece si no entró ninguna (las falladas nunca entran al stock: el servidor suma solo las buenas).
    La migración cambia SOLO ese tramo del texto actual de la función (con control de huella): **para tocar esa función, mismo método.**
  - **Sigue pendiente lo de fondo:** guardar el control son varias escrituras desde el navegador (3 copias: admin, vendedor,
    Marcela sin entrada); lo prolijo es una función del servidor como `pedido_agregar_al_stock`.
  - **Cargar un pedido desde una nota del proveedor (2026-12-17, Ger mandó la foto de una nota de Supreme: "armame el pedido"):**
    se crea directo como lo deja "Confirmar pedido" del Ayudante: fila en `pedidos_proveedor` (`PED-` + 6 dígitos, proveedor en
    mayúsculas como los otros, estado `pendiente`, la nota en `notas`) + un renglón por producto en `pedidos_proveedor_items`
    (`marca` = el proveedor, `codigo_proveedor` = código de la nota, con producto → `borrador_match`; sin producto en el catálogo →
    `pendiente` + `es_nuevo`) + `ajustar_stock(pid,0,0,0,0,+cantidad,'Pedido PED-… — en viaje (Ayudante)')` por cada macheado. Todo en
    un `DO` (si algo falla no queda nada), verificando que el total dé igual que la nota y que "en viaje" coincida con los pedidos.
    Los que no están en el catálogo se dan de alta al controlar el pedido (asistente de producto nuevo).
    **Productos nuevos de un pedido, "así nomás" (Ger, mismo día: "creámelos y dejalos ocultos, después les cargamos bien los
    datos"):** fila en `productos_priv` con `activo = true`, **`oculto = true`** (no sale en el catálogo; en Stock se ve con el
    botón de oculto), nombre `MARCA - Nombre` (con `| EDP` solo si se sabe la concentración), costo de la nota, `costo_log` 2,5,
    `cat` '3', márgenes PROVISORIOS copiados de productos de costo parecido (los precios x10 / x3 los calcula la base; la lista se
    deja en x3 × 1,16 porque sin precio de Mercado Libre la base no la calcula), sin foto ni notas. Después se engancha el renglón
    del pedido (`producto_id`, `es_nuevo = false`, `borrador_match`) y se suma su "en viaje". Avisarle a Ger qué quedó provisorio.
  - Diferencia que quedó a propósito: en el panel admin el primer control arranca con "llegó todo"; en el del vendedor arranca en 0
    (hay que cargar cada cantidad). Falta que Ger diga si lo quiere igual en los dos.
  - Bancos de prueba: `docs/herramientas/panel-pruebas/viaje.js` (admin) y `viaje-vend.js` (vendedor).
- **Pedidos en viaje · "📥 Ingreso parcial" (2026-12-22, pedido de Ger: por Navidad Vía Cargo llega de a pedazos).** Botón en las
  tarjetas de pedidos EN CAMINO del panel admin (`js/adm-ingreso-parcial.js`, `_ingParcialAbrir(id)`): se marca SOLO lo que llegó
  (cantidad por renglón, "Todo", buscador) → entra al stock y el resto **sigue en viaje, sin reclamos**. Todo lo hace la base en una
  llamada: `pedido_ingreso_parcial(p_pedido, p_items [{item_id, cantidad}], p_usuario, p_token)` (`docs/sql/2026-12-22-pedido-ingreso-parcial.sql`,
  APLICADA y probada en seco con el caso real). **Cómo queda: el renglón se PARTE** ("9pm Rebel x12", llegan 11 → renglón nuevo x11 en
  `en_stock` + el viejo queda x1 en camino; si llega todo el renglón, pasa entero a `en_stock`). Así no hizo falta columna nueva ni tocar
  otra regla: el chequeo diario (control 16), Editar matches, Eliminar pedido, el control y `_pedido_stock_aplicar` ya tratan `en_stock`
  como "ya entró / 0 en viaje" (el control final lo cuenta en `ya_procesados`, no suma dos veces). Por producto: stock +N y "en viaje" −N
  (`ajustar_stock`), costo promedio y `ultimo_ingreso_at` como la recepción normal, `movimientos_stock` y fila `agregado` en
  `pedidos_stock_log` (entra solo al aviso "Llegó mercadería nueva"; al cerrar el resultado se ofrece el aviso). Con token: reintentar no
  ingresa dos veces. Si no queda nada en camino, el pedido pasa a `recibido`. Solo para pedidos `pendiente`. Los controles de admin
  (`abrirControlPedido`) y vendedor (`abrirControlDavid`) ya no muestran los renglones `en_stock` (antes el admin además creía que había
  un borrador y no arrancaba en "llegó todo"). El panel del vendedor NO tiene el botón (solo el admin). **"Ver items" vuelve a juntar el renglón partido** (`verDetallePedido`: misma producto + nombre + precio con una parte
  `en_stock` y otra en camino → un renglón: Ped. total, Recib. lo que entró, Falt. lo que sigue en viaje, estado "📥 Entraron N · M en viaje"). Banco:
  `docs/herramientas/panel-pruebas/ingreso-parcial.js`.
  **Ingreso parcial GENERAL (mismo día, Ger: "lo mismo pero general, no pedido por pedido"):** botón verde "📥 Ingreso parcial (todos
  los pedidos)" arriba de Pedidos en viaje → `_ingGeneralAbrir()` (mismo archivo): TODOS los productos en viaje de los pedidos `pendiente`,
  juntos por producto, con las notas al lado (`PED-… ×N`), buscador (perfume, marca, nombre del proveedor o número de nota), "Ver solo lo
  marcado" y, al poner una cantidad, cómo se va a repartir ("completa PED-1 · 3 de 6 en PED-2"). La base lo hace en UNA transacción:
  `pedidos_ingreso_parcial_general(p_productos [{producto_id, cantidad}], p_usuario, p_token)` (`docs/sql/2026-12-22-ingreso-parcial-general.sql`,
  APLICADA y probada en seco) reparte **de la nota más vieja a la más nueva** (completa la primera, el resto a la siguiente) y llama a
  `pedido_ingreso_parcial` por cada pedido (token `<token>#<pedido>`): si uno falla no entra nada. Banco: `panel-pruebas/ingreso-general.js`.
  **ml y género (2026-12-22, Ger: "puede generar confusiones"):** en las dos ventanas cada producto lleva pastillas con los ml y el
  género del producto del sistema (♂️ Masculino / ♀️ Femenino / ⚥ Unisex; "sin género" en amarillo si no lo tiene), también en el
  resultado y en el cartel de confirmación. **Ayudante de compras:** delante de cada producto macheado va el emoji del género del
  producto del sistema (lista del proveedor, ventana de cambiar macheo, comparador, recomendaciones, búsqueda, plan de compra), para ver
  de un vistazo si se macheó el de hombre con el de mujer. Ayudantes en `belle.html` al lado de `_prodMl`: `_genKey(p)` / `_genTag(p)`
  (HTML) / `_genTxt(p)` (texto). **Y la categoría en color al lado** (mismo día, Ger): S violeta · 1 verde · 2 azul · 3 naranja · N rojo
  (`_CAT_COLS`, `_catKey` / `_catTag`; en el Ayudante se usa `_genCatTag(p)` = género + categoría).
  **Macheo por género (mismo día, Ger: "si la lista dice FEM, que machee con el femenino"):** antes las palabras FEM / MASC / UNI se
  tiraban y el género del producto (`genero`) no se miraba: si había el mismo nombre en femenino y masculino ganaba el de más stock /
  más vendido. Ahora `bcFindInProds` saca el género del renglón (`_bcGenItem`: `item.genero` —MEGAELECTRONICOS lo guarda del prefijo
  "PERFUME MAS / FEM / UNI" antes de limpiarlo— o las palabras fem, femme, woman, her, mujer, dama, masc, man, homme, him, hombre,
  caballero, unisex, uni) y entre los candidatos se queda con los del mismo género (si no hay, unisex; el opuesto, al final: `_bcGenRank`).
  En el macheo aproximado el del género opuesto pierde 0,08 y a igual parecido gana el del mismo género. Si en el catálogo SOLO está el
  del otro género, igual machea (se ve con el emoji). La caché del resultado lleva el género en la clave (`_bcFindKey`): "X" FEM y
  "X" MASC no comparten resultado. Verificado: con la base de prueba de siempre (`bceq.js`) ningún renglón cambió de producto.
  **"Cargar precios propios" ya no borra la lista ni el pedido (2026-12-23, le pasó a Ger con STAR):** `bcPropioCargar` con "Sumar"
  destildado REEMPLAZABA la lista entera del proveedor por los productos propios y `bcGuardarProveedor` tiraba los renglones del pedido
  que no estaban en la lista nueva (solo un aviso abajo). Ahora: si el proveedor ya tiene una lista de verdad, los propios se SUMAN
  (los que ya estaban como propios solo cambian de precio) y la lista y el pedido quedan como estaban; y todo reemplazo que vaya a sacar
  renglones del pedido pregunta antes (lista hasta 6 y sugiere tildar «Sumar»). `draftLoad` completa el `nombre_norm` que falte.
  Para rearmar un pedido perdido se crea un borrador NUEVO en `bellcito_drafts` y se lo deja activo (`__active__.extra`): un borrador
  nuevo evita que la copia vieja del aparato lo pise (`draftInit` = gana el más nuevo).
  **Las dos ventanas de ingreso parcial NO se cierran con un clic afuera** (Ger: "toqué afuera y se me borró todo"); solo con la × o
  Cancelar, y si hay cantidades cargadas preguntan antes. La general además guarda lo cargado en el aparato (`localStorage
  belle_ing_general_borrador`, 7 días): al abrir de nuevo lo recupera y lo avisa; se borra al ingresar o con "Poner todo en 0".
- **Tarjeta animada de Navidad para clientes (2026-12-24, pedido de Ger).** Página aparte **`tarjeta/navidad/`** (cielo de noche,
  trineo chiquito cruzando, "¡Feliz Navidad!", mensaje "Gracias por elegirnos este año…", firma "De parte de todo el equipo de Belle",
  Papá Noel y cascanueces CHICOS a los costados, B de Belle abajo; dibujos de `navidad/arte.js` + `papaGrande()` propio). **Ger: el
  texto es lo principal, los muñequitos al costado, todo en un solo bloque armónico, y tiene que leerse en chico.** Llega como
  notificación con `link_pagina = 'tarjeta'` y `link_url = 'tarjeta/navidad/'`: la campanita (`js/catalogo-2.js › _catTarjetaMini`)
  la muestra ANIMADA y achicada adentro de la notificación (iframe escalado; **la notificación es SOLO la tarjeta**: sin título, texto ni cartelito —Ger—; el título y el texto se usan solo en el aviso al celular), y al tocarla se abre en grande encima del catálogo
  (`_catTarjetaAbrir` / `_catTarjetaCerrar`, ventana `#catTjModal`, anotada en la pila del atrás). **NO abrir un link nuevo** (Ger:
  "horrible así"). El aviso al celular abre `index.html?tarjeta=navidad` (`catalogo-1.js` lo detecta y abre la ventana) y lleva de
  imagen `tarjeta/navidad/aviso.jpg` (apaisada, armada con `aviso.html` + captura). Dentro de un iframe la tarjeta saca su link
  "Ir al catálogo". Para otra tarjeta: `tarjeta/<nombre>/` (solo letras, números y guiones). **Personalizadas para el equipo** (Ger, 2026-12-24): `tarjeta/navidad/?para=facu` / `?para=david` (lista `PARA` en la página: nombre en dorado debajo de "¡Feliz Navidad!", "Vos sos el corazón de Belle", SIN firma —Ger: "sin parte de nadie"—). Llegan al panel de ventas como `notificaciones_staff` tipo `tarjeta`, `link = 'tarjeta:navidad:facu'`: `ventas.html › _vTjMini` (solo la tarjeta, en la campanita de PC y de la app) / `_vTjAbrir` (ventana `#_moTarjeta`, la cierra el atrás) y el aviso al celular abre `ventas.html?tarjeta=navidad&para=facu`. Banco: `docs/herramientas/panel-pruebas/tarjeta-vend.js`. **Historia de Instagram:** `?en=story` (pantalla completa con aire para la barra de Instagram; Ger rechazó la tarjeta dentro de un marco); se graba cuadro por cuadro congelando las animaciones (`document.getAnimations()`, `currentTime`) a 432×768 × 2,5 = 1080×1920.
- **Aviso de enero a clientes (2026-12-27, Ger: "mandar a todos").** Tarjeta `tarjeta/vacaciones/` (mismo calendario que `#anVac` del inicio: 1 al 12 de enero sin repartos, solo retiro en el local, envíos antes del 31/12; fuegos artificiales en un lienzo; el año del calendario sale solo) + `aviso.jpg` (de `aviso.html`). Mandada como la de Navidad: campaña 83 de `notif_campanias` (`link_pagina = tarjeta`, `link_url = tarjeta/vacaciones/`), 558 filas en `notificaciones_cliente` (`fn_segmento_clientes('todos_cuenta')`) y `send-push` con `url = ./index.html?tarjeta=vacaciones` (la clave pública se saca del texto de `fn_enviar_campanias_programadas`, el secreto por subconsulta). La imagen de los links compartidos es `og-belle-b.jpg` (B blanca sobre mostaza, 2026-12-27).
- **Cookies y política de privacidad (2026-12-28, AL AIRE en el catálogo desde el mismo día; Ger: "publicalo").** URLs para Meta / Google: **`distribuidorabelle.com/privacidad/`** (política), **`distribuidorabelle.com/eliminar-datos/`** (instrucciones para eliminar datos que pide Meta, `legal/eliminar-datos.md`: se pide por WhatsApp o Instagram con «Borrar mis datos», 5 días hábiles, sin datos del titular) y **`distribuidorabelle.com/condiciones/`** (términos y condiciones del servicio, `legal/condiciones.md`, mismo formato contrato; incluye el derecho de revocación de 10 días de la Ley 24.240, que es obligatorio, y NADA de cambios por producto dañado). Las páginas usan `LG.hoja(archivo, contenedor)` con `window._LG_SIN_CARTEL`. **El contrato cubre a propósito cookies de análisis, personalización y PUBLICIDAD propias y de terceros** (Ger: "el día de mañana no tengo que modificar nada y la gente ya aceptó"). En `index.html` Google arranca con `gtag('consent','default', …denied)` (analytics, ad_storage, ad_user_data, ad_personalization) salvo que `belle_cookies` diga `aceptar`; «He leído y acepto» manda `update … granted`. `prueba-cookies.html` sigue para ver el cartel siempre. `legal/legal.js` + `legal/legal.css` (prefijo `lg-`): cartel flotante abajo la primera vez con el texto que dictó Ger («Utilizamos cookies propias y de terceros…», «Leer Políticas de Privacidad y Cookies» como link que abre el contrato) y dos botones: **Rechazar** (gris) y **He leído y acepto** (dorado); sin casilla, elección en `localStorage belle_cookies` (con versión) y `gtag('consent','update',…)`; ventana con el texto (anotada en la pila del atrás; `abrirModal('politica' | 'condiciones')`) y en el pie, al lado de Defensa del Consumidor, «Políticas de privacidad» y «Términos y condiciones» juntos en su propio renglón, sin punto adelante (`.lg-pielinks`; cada uno abre su contrato en la ventana). **El texto publicado es `legal/politica.md`: formato CONTRATO** (cláusulas PRIMERA, SEGUNDA…, lenguaje formal, «el Usuario» / «Belle», de corrido, sin menú ni pestañas ni tablas). **Reglas de Ger: NUNCA poner datos del titular (nombre, CUIT, domicilio, correo) —"no me importa la excusa"—; el contacto es "los canales de atención"; nada de tono de charla ni descripción punto por punto.** `docs/legal/politica-privacidad-y-cookies.md` (del otro chat) queda como fuente de lo verificado. Para pasarlo al catálogo: cargar `legal/` desde `index.html` y que Google Analytics arranque con `analytics_storage: denied` hasta que acepten.
- **Tarjeta para compartir de PACKAGING / regalería (2026-12-17, pedido de Ger; aprobó la muestra en imagen).** `card.html?id=<producto>`
  con `tipo = 'regaleria'` ya no usa la tarjeta de perfume (salía "UNISEX", "10 o más / 3 o más / lista" y "Decant 5ml"): `cargarRegaleria(p)`
  trae los hermanos del grupo (`grupo_id`, activos, no ocultos, con stock) y `renderCardRegaleria(p, lista)` arma: fotos de TODOS los colores
  disponibles del mismo tamaño con su etiqueta (`.rg-cols` / `.rg-col`; un producto solo con varias `fotos` las muestra todas, sin etiqueta),
  nombre de la familia sin el color (`_rgcNombre`: lo que tienen en común los nombres del grupo), tamaño (`medidas`) y cantidad de colores,
  precios por unidad y por pack (`_rgcTiers` = mismos tramos que `_rgTiers` del catálogo, con "c/u" y "Ahorrás N%"), la descripción si hay, y
  el botón de abajo dice "Ver en el catálogo" (abre `index.html?ir=pestana&p=regaleria`). Sin género, notas, acordes ni decant. Estilos en
  `#cardRgCss` (clase `da rg`). En el catálogo: botón de compartir en cada producto de la pestaña de packaging (`.rg-share` en `_rgCardHTML`) y
  `compartirProducto` reconoce packaging (`_rgHermanos` / `_rgNombreFam` en `catalogo-4.js`; el mensaje de WhatsApp lleva tamaño, colores y
  precios por pack). **Pie de TODAS las tarjetas (perfumes también): la B del logo** (`img/belle-b.png`: cuadrado dorado LISO, sin esquinas redondeadas ni margen transparente —el redondeo y el borde los pone el CSS; con el ícono de la app quedaba un filete blanco—, clase `.flogo`) + "Distribuidora
  Belle": antes iba la palabra "Belle" con letras degradadas, que en la imagen descargada salía como un rectángulo dorado (la librería que
  arma la imagen no dibuja texto con degradé: **no usar `background-clip:text` dentro de `#shareCard`**). Probar: abrir `card.html?id=…` con
  Playwright sirviendo el sitio con `ctx.route` y llamar a `descargarImg()` (la descarga tiene que traer las fotos y la B).
- **Reportes PRO** (2026-12-05, `js/reportes-pro.js`, archivo aparte a propósito): motor de gráficos nuevo + pestaña **Resumen** (la que abre
  por defecto). El archivo **reemplaza** `_repChartXY` / `_repChartBarras` / `_repChartDona` / `_repKPI` de `belle.html` guardando la versión
  vieja: si una función nueva tira error se usa la vieja, y si el archivo no carga Reportes abre en Financiero como siempre. Los gráficos se
  dibujan al ancho real del contenedor (`RP.xy` deja un `<div class="rpc">` y lo monta después; se redibuja con `ResizeObserver`), con UN solo
  eje: lo que las pestañas mandan como `eje:"der"` (%, ticket) va en un panel chico debajo. Paleta de 6 colores validada (`--rp1..6`, oscuro y
  claro); los colores viejos (`#c9963a`, `#4caf82`…) se traducen solos (`SLOT`). `RP.partes` = barra segmentada (reemplaza a la dona),
  `RP.ranking`, `RP.kpi`, `RP.cascada`. **El Resumen no calcula plata por su cuenta**: usa `_repCaja`, `_repCostoFactory`, `_repGastos` y
  `_repAparte` (misma cuenta que Rentabilidad; si falla una consulta clave muestra "No se pudo armar" en vez de números incompletos).
  Rentabilidad ahora tiene tarjeta "Capital / sueldos del equipo" (antes bruta − gastos operativos no daba la neta a la vista).
  **Auditoría de Reportes (2026-12-05)**, arreglado: comparativa de un período cerrado contra el anterior ENTERO (`_repComparativa`); el tramo
  anterior incluye los pagos de CC del día de corte cargados antes de esa hora (`_repCaja › _fueraPorCorte`); Financiero resta devoluciones
  (daba distinto que Rentabilidad); lo vendido dentro de combos cuenta para rotación / qué comprar / muertos / bajo rendimiento
  (`_repVentasConCombos`: agrega una fila por componente, total $0 — NO usarla en pantallas de plata); "stock crítico / bajo mínimo" ya no
  compara contra `deposito_m` (**es el depósito de Marcela, no un mínimo; no existe campo de stock mínimo**); sobrestock sin los dormidos;
  días parado desde el último reingreso; orden único al paginar (`order=…,id.desc`). **Segunda tanda (pedida por Ger):** `cc_pagos.fecha`
  se graba con la fecha de Argentina (`hoyARG()` en `ventas.html`, `_hoyAR()` en `belle.html`; antes UTC → un cobro después de las 21 hs
  quedaba con fecha de mañana; `docs/sql/2026-12-05-cc-pagos-fecha-argentina.sql`); el canal de una venta sale del PEDIDO, no de
  `ventas.origen` que casi siempre dice `catalogo` (`_repCanalVenta`: transferida = `transferida_por_id`, web = nro `WEB-…`, el resto la cargó
  el vendedor); cada cuota de financiación lleva su parte del costo del pedido (`_repCargarFinanciados` → `window._repFinPed`) y no cuenta
  como unidad; Vendedores muestra "Gastos esperando aprobación" (antes "comisiones pendientes": traía cualquier gasto sin aprobar, hasta
  los rechazados); se sacaron las contraseñas en texto plano de `VENDEDORES_CFG` / `CREDS` (no se usaban: el login es por Supabase Auth).
  Banco de pruebas: Playwright sobre `file://…/belle.html` + una base de mentira que pisa `apiGet`/`apiGetAll` (hay que ocultar `#loginScreen`).
- **Panel de ventas · visual nueva y rendimiento** (2026-12-05, `ventas.html`): hojas `#temaV2v` (Belle Noir, misma paleta que
  `#temaV2` del admin: las variables se copiaron tal cual) y `#clarocssv` (modo claro "Belle Crema"; botón ☀️/🌙 `#temaBtnV` en la barra y
  `#temaBtnVApp` en el modo app; `_temaToggleV`, se recuerda en `localStorage belle_tema_v`, aparte del `belle_tema` del admin). En PC
  (≥1000px) la tira `.tabs` es un **menú lateral** con íconos (`.ti`) y secciones (`.tab-sec`); en pantallas chicas sigue siendo una tira.
  Son solo estilos sobre lo que había: las hojas van DESPUÉS de la original. Los colores claros puestos a mano en estilos en línea se
  oscurecen en modo claro con reglas generadas (`[style*="color:#…"]`); `#bcd4f0` quedó afuera a propósito (va sobre tarjetas azul oscuro).
  Se quitaron las entradas de **Cotizaciones** (ventas y admin) y **Calculadora** (ventas): páginas y código quedan, sin entrada.
  Rendimiento: el catálogo se dibuja **de a tandas** (`_CAT_TANDA` 60, `_catMas` / `_catMasBoton` con IntersectionObserver; `window._catR`
  conserva cuántas había si no cambió el filtro), la búsqueda espera 140 ms (`_catBuscar`) y guarda el nombre normalizado en
  `window._catHay`; jsPDF carga con `defer`; `checkDots` ya no consulta `cotizaciones`.
- **Panel de ventas · tanda del 2026-12-05 (app, fichas, rutas, sin señal)** — todo en `ventas.html`:
  - **App (modo celular)**: inicio con botonera chica tipo íconos (18 a la vista) + tarjeta **"Tu día"** (`_appTuDia`: pedidos por
    entregar, cobranzas, caja; `rpc/caja_resumen`) + botón **Caja diaria** con el cierre adentro (`_appVerCaja`).
  - **Gastos con foto del comprobante** (opcional): bloque `FOTO DEL COMPROBANTE EN GASTOS` (`_gfHTML` / `_gfElegir` comprime a 1600 px /
    `_gfSubir` / `_gfVer`), columna `gastos_vendedor.comprobante`, bucket privado `comprobantes` (`<vendedor>/<AAAA-MM>/gasto_…jpg`). Si la
    subida falla el gasto se guarda igual, sin foto. El admin la ve con 📎 (`_gfBtn` / `_gfVer` en `belle.html`).
  - **Ficha de cliente**: resumen arriba de la ficha (`_cli360(c, hostId)`, estilos `#c3Css`): contacto, total comprado, ticket, cada
    cuánto pide, lo que más lleva, últimos 6 meses, últimos pedidos. La edición de datos quedó igual.
  - **Rutas** (bloque `RUTAS · MEJORAS 2026-12-05`): sin punto final, la última parada se elige por cercanía (`_rtOrdenLocal`: vecino más
    próximo + 2-opt) y Google ordena el resto (antes quedaba última la que estuviera última en la lista: 36 de 43 rutas eran así); si Google
    no contesta o hay más de 25 paradas, `_rtRutaLocal` arma el orden por cercanía. El resumen (paradas / km / tiempo / hora de fin) se
    borraba al redibujar: ahora sale de `_rt.resumen` (`_rtCalcularEtas`, con minutos por parada: `localStorage belle_rt_minparada`, 5 por
    defecto). `_rtCargarDetalles` trae clientes y direcciones de todas las paradas en 3 consultas y pinta en cada parada **Ir / Avisar que
    voy (WhatsApp con franja horaria) / Llamar**, lo que falta cobrar (`_rtSaldoPed`) y la dirección guardada del cliente en un toque
    (`_rtUsarDirCliente`, o todas juntas). En reparto: paradas en el orden de la ruta, avance y plata por cobrar. Google Maps ya no se
    baja al abrir la app: `_mapsCargar()` lo carga al entrar a Rutas (o a los 12 s en reposo).
  - **Vender sin señal** (bloque `VENDER SIN SEÑAL`, script `#colaVentasJs`): si al registrar una **venta directa** falla la conexión
    (`_esFalloDeRed`: sin respuesta del servidor), la venta queda en `localStorage belle_ventas_cola_<vendedor>` con el mismo
    identificador de `venta_directa_atomica` y se manda sola (`_colaEnviar`: al volver la señal, al volver a la app, cada 40 s). No
    duplica. Un rechazo del servidor NO se descarta: queda marcado para revisar (`#colaAviso`, `_colaVer`). Un error del servidor en
    una venta normal sigue devolviendo el carrito. Solo cubre la venta directa; los cobros necesitan conexión. La página tiene que
    estar abierta (no hay service worker: sin señal la app no abre desde cero).
  - **Cobros en un solo paso (2026-12-05, aplicado y probado en seco)**: `docs/sql/2026-12-05-cobro-atomico.sql` → tabla `cobros_lotes` +
    `cobro_atomico(p_token, p_lote)`: pago + aplicaciones + ventas + stock + anotaciones + cuotas + estado del pedido + saldo + historial en
    UNA transacción, con identificador (el mismo cobro reintentado no duplica) y **guardas** (`{pedido_id, items_cobrados, cobrado, total}`: si el
    pedido cambió desde que el panel lo leyó —otro teléfono cobró, se editó, se canceló— no guarda nada y avisa `PEDIDO_CAMBIO`). Solo deja
    tocar campos de cobro/entrega del pedido (lista `c_ped`) y de cuotas (`c_cuo`). **Las reglas siguen en el panel**: arma el lote y lo manda.
    En `ventas.html`: `_txNuevo` / `_txEnviar` / `_txLog`, `_pedSaldarPlan` (lo que antes escribía `_pedSaldarItems`, ahora solo lee y deja en
    el lote), `_ccCuotasPlan` (cuotas + aviso de consolidación), `_ccCobroLote` (los dos cobros de cuenta corriente). Ya van en una llamada:
    `_pedSaldarItems` (lo usan todos los flujos), `_mgConfirmarCobro` (Gestionar → cobrar), `_cobrarProductosCC`, `_confirmarCobrarCC`,
    `_ecEjecutar` (entrega + cobro en ruta; `_ecFifoPlan` = reparto entre cuotas del cliente) y `_vcFIFOConfirmarPago` (pago de cuenta
    corriente repartido entre pedidos: el que falló el 24/11). Cuando un pedido se consolida por cuotas, la comisión de Marcela se crea
    después de guardar (`_txComision`). **El camino viejo (`*Antes` + `window._COBRO_ATOMICO`) se BORRÓ el 2026-12-13: ya no hay vuelta atrás por interruptor.**
    Si cambia una regla de cobro, se cambia en el único flujo que queda.
    **Agregados (`docs/sql/2026-12-05-cobro-atomico-extras.sql`, aplicado):** `cobro_atomico` llama a `_cobro_pre` (después de las guardas) y
    `_cobro_post` (al final) y el lote puede llevar además: `anular {pedido_id, nro_orden}` (SOLO admin: borra ventas del pedido, sus
    aplicaciones de pago —y el pago si queda sin aplicaciones— y deja las cuotas en pendiente), `guardas_fin [{cuota_id, monto}]` +
    `fin_cuotas` + `financiaciones` (financiación) y `encargos` (alta de encargo). En `ventas.html` ya van en una llamada el encargo con
    seña (`enGuardar`), el cobro de una cuota (`_finCobrarCuota`), el adelanto (`_finAdelantar`) y, al crear un plan, la entrega + el pago
    inicial (`_finGuardarLote`; el plan y sus cuotas se crean antes, aparte). Ayudantes: `_finEntregarPlan`, `_finAvancePlan`,
    `_finQuedanImpagas`, `_finCompletarPlan` (devuelve la función que avisa, para llamarla después de guardar).
    **Panel admin (`belle.html`, mismo día):** mismos ayudantes (`_txNuevo` / `_txEnviar` / `_pedSaldarPlan` / `_ccCuotasPlan` /
    `_txConsolidar` / `_txComision`) y ya van en una llamada `_pedSaldarItems`, `_adminGuardarCobro` (cobro desde el pedido) y
    `_admFIFOConfirmarPago` (pago de CC repartido). El reparto viejo del admin tenía un error: `vendedorAcreditado` quedaba fuera de
    alcance y, si el pago saldaba un pedido, se cortaba después de grabar el pago (no llegó a pasar: en `cc_pagos` no hay ningún pago
    cargado desde el admin). `_adminRevertirCobro` (anular un cobro) también va en una llamada (sección `anular` del lote).
    **Control de cada noche (`docs/sql/2026-12-05-cobros-chequeo-noche.sql`):** `cobros_chequeo(p_avisar)` por pg_cron
    (`belle-cobros-chequeo`, 02:45 UTC = 23:45 AR). Revisa los cobros del día: intentos rechazados (el panel anota en `actividad_log`
    todo lote que el servidor no aceptó: acción `cobro_lote`, `exito=false`, lo hace `_txEnviar` en los dos paneles), pedidos cobrados hoy
    donde cobrado / total / productos marcados / ventas no coinciden (los financiados no comparan ventas), lotes sin resultado, y además
    corre `belle_chequeo_diario(false)` y suma lo que encuentre. Guarda en `cobros_chequeos` (con resumen del día aunque esté todo bien) y
    avisa al admin SOLO si hay algo. Para ver cómo viene el día: `select public.cobros_chequeo(false)`.
    También van en una llamada: `_finEntregarAhora` (entregar la mercadería de un plan) y el cobro de `_vcContinuarPedido` ("cobrar al
    toque" un pedido armado desde Mis Clientes: si el cobro no entra, el pedido vuelve a `reservado` y avisa; antes una venta que fallaba
    pasaba en silencio).
    **Cancelar / reactivar / eliminar pedido y borrar pago, también en una llamada (2026-12-05, tercera tanda,
    `docs/sql/2026-12-05-cobro-atomico-deshacer.sql`, aplicado y probado en seco):** dos secciones más del lote, en `_cobro_pre` / `_cobro_post`:
    `deshacer {tipo:'cancelar'|'reactivar'|'eliminar', pedido_id, nro_orden, estado, borrar_cobros}` (cancelar = staff; reactivar y
    eliminar = SOLO admin; `estado` es el que leyó el panel: si cambió no guarda nada; cancelar pasa las cuotas pendientes a canceladas
    y con `borrar_cobros` borra ventas + aplicaciones + pago huérfano; reactivar exige que esté cancelado y revive las cuotas; eliminar
    borra además el historial y el pedido, al final) y `borrar_pago {pago_id, monto, aplicaciones, ventas_de:[{pedido_id, nro_orden}]}`
    (SOLO admin; el pago tiene que seguir igual). Stock, estado del pedido, cuotas reacomodadas, saldo y anotaciones van por las secciones
    de siempre. En los paneles: `ventas.html › _cancelarPedidoWebEjecutar`, `belle.html › _adminCancelarPedido` / `_adminReactivarPedido` /
    `_adminEliminarPedido` (comparten `_devolverStockPlan`) y `_admBorrarPago` (+ `_ccRedistribuirPlan`), `marcela.html › cancelarPedidoWeb`
    (`_cancelarPedidoLote`; ahora usa las reglas del panel de ventas —por producto, cajas, sin reserva— y deja anotación; antes ni esperaba
    los ajustes de stock). (Los caminos viejos `*Antes` se borraron el 2026-12-13.) **Cambio a propósito:** reactivar deja el pedido SIN nada cobrado
    (`cobrado_parcial:0`, `items_cobrados:'[]'`, fechas de cobro en nulo); antes quedaban marcados los productos del cobro anterior y al
    cobrarlo de nuevo se salteaban. El control de la noche suma `cancelado_con_restos` (pedido cancelado con ventas, pagos o cuotas vivas).
    **Alta de pedido en un solo paso (2026-12-05, `docs/sql/2026-12-05-pedido-crear-atomico.sql`, aplicado y probado en seco):** tabla
    `pedidos_lotes` + `pedido_crear_atomico(p_token, p_pedido, p_ajustes, p_movs, p_log)`: crea el pedido (solo los campos de su lista),
    aparta el stock y anota los movimientos en UNA transacción, con identificador. En `ventas.html`: `_pedidoCrearEnviar`,
    `_altaPlanCarrito` (qué apartar: perfumes, cajas, frascos de combos) y `_altaIdent` (mientras el carrito sea el mismo se reusa el
    identificador y el número de orden: si se corta la señal y se toca "Reservar" otra vez, no se duplica). Lo usan reservar desde el
    carrito (`_confirmarReservarPedContinuar`, antes 1 + 2 escrituras por producto) y el pedido desde Mis Clientes (`_vcContinuarPedido`).
    Editar un pedido ya era atómico (`pedido_editar_atomico`).
    **Las dos que quedaban en pasos sueltos, ya en una llamada (2026-12-07, `docs/sql/2026-12-07-transferir-y-borrar-venta-atomico.sql`,
    aplicado y probado en seco):** (1) **pasarle el carrito a otro vendedor** (`ventas.html › ejecutarTransfer`, helper
    `_transferItemsData`) usa `pedido_crear_atomico`, que ahora acepta los campos de transferencia (`transferida_por_id`, `transferida_at`,
    `con_reserva`, `reserva_ejecutada`, `origen`, `notas_transferencia`), `p_pedido._reemplaza {id, estado, nota}` (cancela en la misma
    transacción el pedido que se estaba editando; si ya no está reservado/pendiente → `PEDIDO_CAMBIO`, no guarda nada) y ajustes con
    `exacto:true` (si el disponible no alcanza, no guarda nada: `ajustar_stock` deja en 0 sin avisar). Las claves con `_` adelante no son
    columnas. El modo edición se limpia recién cuando salió bien. (2) **borrar una venta desde el admin** (`belle.html ›
    adminConfirmarDelVenta`) → `venta_eliminar_admin(p_venta_id, p_motivo, p_accion)` (SOLO admin; `stock` devuelve stock + baja el
    vendido de quien la hizo + anota el movimiento, `incidencia` crea el reclamo, `no` solo la marca; si ya estaba eliminada contesta
    `repetida` y no toca nada). (Los caminos viejos se borraron el 2026-12-13.) Editar una venta ya era una sola escritura. "Tomar" y "transferir" un pedido ya armado
    (`tomarPedido` / `_confirmarTransferirPedido`) son un solo cambio del pedido + su anotación: no mueven stock. La pantalla de Devoluciones de `marcela.html` **se quitó** (2026-12-05, pedido de
    Ger): nunca se usó y fallaba (mandaba `venta_original_id`, columna que no existe en `ventas`); pestaña, página y código fuera.
    **Auditoría de campos (2026-12-05):** se comparó todo lo que los paneles mandan en `apiPost` / `apiPatch` con objeto escrito a mano
    (50 tablas, 436 campos) contra las columnas reales de la base. Único error vivo: `adminConfirmarDelVenta` opción "mandar a
    incidencias" mandaba `motivo` (no existe en `reclamos`) y sin `titulo` / `descripcion` (obligatorios) → la incidencia nunca se creaba
    y la venta quedaba eliminada igual; arreglado (primero la incidencia, después la venta; en las otras dos opciones la venta también
    se marca eliminada recién cuando lo demás salió bien). También se quitó de `marcela.html` la transferencia vieja (`ejecutarTransfer` / `openTransferModal`
    y su ventana): no tenía entrada y mandaba `forma_cobro`, que no existe en `pedidos_catalogo`; las transferencias de Marcela van
    por el flujo "(deposito)". La comparación NO ve los envíos armados en una variable ni los `select=` de lectura.
    Banco de pruebas: nuevo contra viejo con el mismo pedido (21 casos, tienen que escribir lo mismo: `ventas`, stock, anotaciones,
    pago, aplicaciones, cuotas, estado final del pedido, saldo); en la base, `DO … raise exception` como David.
  - **App · "Tu día"**: la plata de "tenés que tener" va con el número EXACTO (pedido de Ger, no abreviar); la letra se achica según el largo.
- **Catálogo liviano para celulares lentos (2026-12-06, pedido de Ger: "optimizar el ingreso, sobre todo a móviles de baja calidad,
  lentos y viejos").** Medido con un celular simulado (procesador 6× más lento + 3G de 1,6 Mbps): bajaba **4,9 MB** al entrar (3,8 MB de
  imágenes: logos de marcas de 50–435 KB mostrados a 28 px y fotos de producto de 1200 px) y las tarjetas de categorías tardaban 23 s.
  Ahora **2,1 MB** y 13 s. Qué se hizo:
  - **Fotos chicas** `fotos/mini/<productos|marcas|combos>/<nombre>.webp` (productos 640 px q76 ~20 KB, combos 720 px, logos 120 px de alto
    ~11 KB; de 64 MB a 15 MB) + `fotos/mini/lista.js` (`window._MINI_L`, qué fotos tienen versión chica). `index.html` (arriba de todo):
    `_miniUrl(url)` y `_miniCambiar(lista, campo)`: al llegar productos (`loadProds`), combos (los 4 lugares donde se asigna
    `combosPublicos`) y logos (`_marcasCargarLogos`), cada uno pasa a la versión chica y **la original queda en `imagen_full`**
    (`logo_full` en marcas). La ficha grande (`renderFichaModal`), la foto limpia de la ficha (`_fichaFotoTransparente`) y la imagen para
    compartir usan `imagen_full`. Una foto que no está en la lista (recién subida) se ve con la original: nunca queda rota. El recorte del
    modo oscuro (`esProd` en `catalogo-1.js`) reconoce también las fotos chicas. **Para actualizar cuando se suban fotos nuevas:**
    `docs/herramientas/fotos-mini.py` (instrucciones adentro; las direcciones salen con SQL, no con curl a la API pública) y subir la versión de
    `lista.js` en `index.html`. Alternativa evaluada: Supabase achica al vuelo (`/storage/v1/render/image/public/…?width=`; probado, un logo
    de 435 KB baja a 5 KB) pero cobra ~USD 5 por mes pasadas las 100 fotos: no se activó, queda para que Ger decida.
  - **Modo liviano automático** (`html.lite`): además de memoria ≤ 3 GB / ≤ 2 núcleos / ahorro de datos, ahora con red 2G/3G, Android 8 o
    anterior, o una cuenta de prueba de procesador que pasa de 20 ms (en un celular normal tarda 2–7 ms; `window._litePrueba`).
  - `navidad.js`: el repaso corre cada 0,7 s solo los primeros 20 s y después cada 2 s, y nada con la pestaña en segundo plano.
  - `sw.js`: la página se pide con `cache:'no-cache'` (antes `'reload'`): sigue siempre fresca, pero si no cambió el servidor contesta 304 y
    no se baja entera de nuevo (~180 KB por visita).
  - Lo que sigue pesando (no tocado): el trabajo del navegador con los ~560 KB de estilos dentro de `index.html` y el armado de la página
    (en el celular lento, ~5 s de bloqueo en total), `catalogo-1.js` (229 KB comprimido) y ~290 KB de fuentes.
- **Inicio: los bloques aparecen TODOS JUNTOS (2026-12-08, Ger: "primero se carga uno, después aparece otro… tiene que aparecer todo
  junto").** Al cargar, el inicio se arma en pasos: tarjetas → envío gratis → (a los ~2,5 s el catálogo rearma el inicio entero y se
  lleva el envío gratis) → cartel de Navidad que empuja todo. `index.html` arriba de todo: `#hbJuntoCss` + `#hbJuntoJs` ponen
  `html.hb-arma` (deja a la vista solo la portada con el buscador; esconde con opacidad `#xmPromo`, `#envioPromo`, `#hbRects`, `.nv-cinta`,
  `#mcWrap`, `#hbWa`, `#hbSep`, `#homeDynamic(Wait)`) y lo saca cuando: hay productos, `_homeCache`, no está el spinner, con Navidad al aire
  ya están `#xmPromo` y `#xmKicker`, y nada se movió en ~300 ms; ahí entra todo con un fundido (`html.hb-junto`, .5 s). **Tope 5 s**: nunca
  queda escondido más. Medido: aparece a los ~2,8 s (normal) / ~4,7 s (celular 4× más lento) y después no se mueve nada. Además:
  `navidad.js › vigilarInicio` repone en el momento el cartel y "Navidad en Belle" si el rearmado se los lleva (llama a `portada()`, que
  solo agrega lo que falta), y el armador de la portada de `index.html` repone el logo "Belle" en el momento (antes esperaba 80 ms de
  quietud y con las animaciones de Navidad el logo faltaba un rato). Probar con `scratchpad/nav/orden.js` (línea ">>> SE MUESTRA TODO")
  y video (`carga4.js`). **Si se agrega un bloque nuevo al inicio, sumarlo a la lista de `#hbJuntoCss`.**
- **Pestañas sin "Sin resultados" al entrar (2026-12-09, Ger: "paso a árabes o internacionales, me sale sin resultados, después se carga
  y luego se carga campaña navidad").** Pasaba: (1) entrar antes de que lleguen los productos → lista vacía = "Sin resultados"; (2) llegan
  y se dibuja; (3) llega Navidad, reordena (`MAPA`, ofertas primero) y redibuja + decora. Ahora `renderList` (`js/catalogo-1.js`) muestra
  **tarjetas de muestra** (`_lvEsqueleto`, `.lv-esq`, gris con brillo) mientras no haya `allProds` o mientras `_listaEsperaNavidad()` (Navidad
  al aire —`html.xm-pre` / `html.xm` / campaña activa— y `navidad.js` todavía no armó su orden: avisa con `window._xmListo` / `_xmListoT` en
  `sync`; tope 5 s desde que abrió la página). `_lvEsperar()` redibuja cuando se cumple (salvo que Navidad recién haya avisado: ella misma
  pide el redibujo, así no se dibuja dos veces). `navidad.js › vigilar` decora las tarjetas en una microtarea (antes `setTimeout(0)`: se
  veían un instante sin el diseño); si se encadenan más de 4 seguidas vuelve al `setTimeout`. Probar: `scratchpad/nav/pest.js` (cel/pc,
  pestaña, `pre` = cliente que vuelve) → tiene que dar MUESTRA → una sola línea con las tarjetas ya decoradas.
- **Inicio más rápido (2026-12-09, Ger: "inicio sigue como lento, y salió un cartel de conexión lenta").** El cartel NO es del sitio (no
  existe ese texto en el código): lo pone el navegador del celular cuando la página tarda. Causas y arreglos: (1) `loadProds` pedía
  productos, ESPERABA, y recién ahí ofertas / campañas / pestañas / combos / secciones del inicio: ahora salen a la par (`_pre.ofe` /
  `_pre.home` al principio de `loadProds`; acordes y fichas siguen después porque pesan). (2) `fichas-belle.json` se pedía al abrir y le
  competía la señal a los productos: ahora se pide después de que llegan, y solo redibuja si la lista está a la vista. (3) `navidad.js`
  mira cada 100 ms (los primeros 15 s) si llegaron productos u ofertas y se arma en el momento (antes esperaba al repaso de 0,7 s).
  (4) `#hbJuntoJs` muestra el inicio con 200 ms de quietud (antes 300). Medido: inicio completo 2,9 → 2,2 s (normal) y 4,9 → 3,1–3,5 s
  (celular 4× más lento + 4G); pestaña Árabes con productos 2,6 → 1,8 s; después de mostrarse no se mueve nada. Banco: `scratchpad/aud/aud.js
  <carpeta> <cpu> <3g|4g|wifi> [pre]` (con `W=1` lista cada pedido). **Ojo:** `_chequearVersion` (catalogo-2) recarga sola la página si
  hubo una publicación nueva y el carrito está vacío: con muchas publicaciones seguidas la página "se recarga sola". **Arreglado el 2026-12-24 (Ger: "salís y volvés y te lleva al inicio, y arriba aparece ?v=…"):** antes de recargar se guarda pestaña, búsqueda y altura en `sessionStorage belle_volver` y al cargar `_volverDondeEstaba` (en `catalogo-2.js`) saca el `?v=` de la dirección y deja al cliente donde estaba (5 min de validez); tampoco recarga si hay una ventana del catálogo abierta (`_catModalStack`).
- **Búsqueda y aviso de "Agregado" (2026-12-26, Ger).** (1) Al cambiar lo que se busca (cualquier buscador que escriba en `#srch`:
  el de la página, el de la barra de arriba y el frasquito viajero), `applyFilters` lleva la vista al principio de los resultados
  (`_afIrAResultados` en `catalogo-1.js`: mide lo fijo de arriba bajando por el medio con `elementFromPoint`; si se escribe en el
  buscador de la página deja ese buscador a la vista). Antes quedaba a la altura donde estabas. Solo cuando cambia el texto: agregar al
  carrito llama a `applyFilters` y no mueve nada. (2) **"Agregado: $… x N" ya no es el cartel negro** (`#toast` tapaba la barra del pedido):
  si está `#miniCart`, `showToast` de mensajes que empiezan con "Agregado" / "🔥 Oferta aplicada" lo cambia por `_mcAviso` = cartelito
  crema con borde de tinta y la bolita dorada de la barra, que sale de ARRIBA de la barra con una flechita (`#mcAviso`, estilos `#mcAvisoCss`
  en `index.html`, modo oscuro con `html[data-theme=dark]`): "Agregado al pedido", nombre (sin la concentración) y "2 × $53.000"; dura
  2,6 s, la barra late (`mc-pulso`) y tocarlo abre el pedido. `addCart` deja el nombre en `window._mcUlt`. Sin barra, sigue el cartel de siempre.
  (3) **"Eliminado" con Deshacer, mismo cartelito chico** (`_catToastDeshacer(msg, onUndo, {nombre, titulo, icono, ms})`, `#catUndo`):
  arriba de la barra del pedido o del menú de abajo; con el cajón del pedido abierto, justo arriba de "Total estimado" (`.df`). Al
  deshacer avisa "Volvió al pedido". OJO: en `index.html` hay una regla del tema que pinta de negro a CUALQUIER `div` fijo abajo al centro
  con estilos en línea (`body > div[style*="bottom:1.5rem"][style*="left:50%"]`): los carteles nuevos van con clase / id y estilos en
  `<style>`, no en línea. (4) **Mientras se busca no se arma la tira de marcas de la pestaña** (`#mcWrapTab`, `_mcRender` en
  `index.html`): al borrar la búsqueda vuelve (el envoltorio de `applyFilters` la rehace cuando cambia el estado).
- **Panel admin · auditoría y tanda 1 (2026-12-10, pedido de Ger: "auditá todo belle.html").** Auditoría: 4 MB, 42 pantallas, ~2.300
  funciones; al entrar dispara ~61 consultas (ventas 9 veces, pedidos 7 —una trae los 2.068 pedidos con todo, ~1,6 MB—, productos 6 con
  columnas distintas), porque conviven el dashboard viejo y el "V2". Tanda 1 hecha (solo código, sin cambiar cómo funciona nada):
  `belle.html` 4,05 → 3,64 MB (comprimido 993 → 904 KB). (0) Base (`docs/sql/2026-12-10-tanda1-base.sql`, aplicado con Ger): el registro del reloj se guarda 7 días (cron `belle-limpiar-registro-reloj`, 05:23 AR; de 311.000 a 25.000 renglones), `oferta_campania_stats` sin permiso para anónimos ni clientes (no la usa ninguna pantalla) y `fn_campanias_mantenimiento` exige ser del equipo si la llama un usuario (el reloj sigue igual). (1) Las fichas de respaldo `FICHAS_MD` (250 KB) pasaron a `js/fichas-md.js`, que
  se baja solo 6 s después de abrir (`window._fichasMdCargar`); las usan el importador de fichas y `_fpFichaDe`. (2) Fuera **EmailJS**
  (la librería y `enviarBackupEmail`, que no llamaba nadie). (3) **Google Maps** ya no se baja al entrar: `window._mapsCargar(cb)` lo trae
  cuando una pantalla lo pide (dirección del cliente `_admDirAbrirModal`, zonas de envío `_cobAbrirMapaZona`, autocompletados `_cobInit*`).
  (4) El **generador de publicidad de Instagram** (`js/adm-ig.js`) y el **editor de campañas** (`js/adm-campanias.js`) se bajan la primera
  vez que se abren: en `belle.html` quedó un "stub" (`belleIGAbrir` / `campEditorAbrir` con `._diferido` y `._cargar(cb)`); si se agrega
  código que use `CE` desde afuera, esperar con `campEditorAbrir._cargar` (como `_campUsarPlantilla`). (5) Fuera el código de
  **Cotizaciones** (pantalla sin entrada desde el 2026-12-05) y 4 funciones sin uso. (6) La campanita del admin y las cuentas regresivas
  de Ofertas no corren con la pestaña oculta. Probado: las 42 pantallas abren igual que antes (`scratchpad/aud/adm2.js` contra la versión
  anterior). **Pendiente para la tanda 2:** una sola carga de datos al entrar + dashboard nuevo; el Ayudante de compras (417 KB, `bc*`)
  está repartido en 8 tramos del archivo y mezclado con otras pantallas: separarlo con cuidado.
- **Panel admin · tanda 2, paso 1: menos consultas al entrar (2026-12-10).** Ger pidió que la parte de ARRIBA del dashboard (Dinero,
  Stock de perfumes, Ventas, Ganancias x10 / x3 / Lista, rendiciones y gastos para aprobar) **se quede**: "mejoralo a lo sumo, pero dejalo".
  Hecho, sin cambiar ningún número (comparado tablero viejo contra nuevo con una base de prueba: `scratchpad/aud/mock.js` + `cmpdash.js`):
  (1) `api()` comparte las consultas GET idénticas que salen a la vez (`_apiGetCompartido`: mientras está en viaje y 800 ms después; cada
  uno recibe su copia; cualquier escritura borra todo) — el cuerpo viejo de `api` quedó en `_apiReal`. (2) El "pulso" (`_dashV2Load`) hace
  UNA sola cuenta de Reportes para los 62 días y los 6 períodos (`_repResumenRangos` con la clave `r62`; antes eran dos). (3) `loadPedidos`
  ya no corre al entrar (bajaba los 2.068 pedidos, ~1,6 MB; la pantalla Pedidos los pide al abrirla). (4) El tablero y el pulso usan la
  lista de productos que ya trae `loadProds` (`window._prodsPromesa` / `_prodsActivos(selectRespaldo)`) en vez de pedir ~700 productos cada uno.
- **Panel admin · "Para hacer hoy": SE SACÓ (2026-12-11).** El 2026-12-10 se había puesto arriba del dashboard un bloque de avisos
  (`js/dash-hoy.js`); a Ger no le gustó ("cuando tocás no muestra nada interesante, te lleva a la pestaña y listo"). Se borró el
  archivo y todas sus llamadas. La función de la base `dashboard_hoy()` quedó instalada, sin uso. **No volver a poner un bloque de
  alertas que solo lleve a otra pantalla.**
- **Panel admin · tanda 3 (2026-12-10): menú, pantallas juntas y buscador.** (1) Menú en 5 secciones: **Hoy** (Dashboard, Chats, Pedidos,
  Caja diaria) · **Ventas y plata** (Vendedores, Historial de ventas, Cobranzas, Clientes, Reportes, Períodos) · **Stock y compras** (Stock y
  precios, Ayudante de compras, Pedidos en viaje, Historial de stock, Reclamos, Depósito Marcela + las dos de Marcela) · **Tienda online**
  (Ofertas, Combos, Decans, Fichas, Pestañas, Carrusel, Catálogos PDF, Avisos y notificaciones, Página de contacto, Cobros y envíos) ·
  **Sistema** (Cuentas, Diagnóstico, Respaldos, Logs). Están todos los accesos de antes (verificado: mismos `navTo`). (2) `#navGruposJs` (al
  final de `belle.html`): **Historial de stock** = Auditoría + Movimientos y **Historial de ventas** = Historial + Registros históricos, una
  entrada del menú con pestañas arriba (`.nav-gr`); envuelve `navTo` (las pantallas y sus cargas son las de siempre). (3) El buscador
  (Ctrl K, `_gsBuscar`) también encuentra **pantallas** (`_gsPantallas`: nombre del menú + `PAGE_TITLES` + palabras de `_GS_ALIAS`, ej.
  "movimientos", "andreani", "navidad") → `_gsIrPantalla`. (4) "Para hacer hoy" suma clientes con deuda vencida (`_cbzSetBadge`) y productos
  que se venden sin stock (`_bcSetMenuBadge`, el conteo del Ayudante de compras). Cobranzas ya tenía la deuda por antigüedad (tramos).
- **Botón ATRÁS del panel admin (rehecho el 2026-12-30, Ger: "toco atrás y que vuelva atrás en la página y en la app").** Bloque `BOTÓN ATRÁS` de `belle.html` (antes de `#etapa2js`). El de octubre no anotaba la pantalla con la que arranca el panel: Dashboard → otra pantalla → atrás te sacaba de la web. Ahora "atrás" hace, en este orden: 1) cierra lo que esté abierto encima (ventana, confirmación = Cancelar, menú del celular), de a una; 2) toca el botón "← Volver…" si la pantalla tiene uno; 3) vuelve a la pestaña anterior de ADENTRO de la pantalla; 4) vuelve a la pantalla anterior; 5) sin nada: va al Dashboard, y en el Dashboard el celular pide "tocá atrás otra vez para salir" (la PC sale directo). Cómo: una entrada "centinela" en el historial + una pila de pasos (`{t:'pag'}` lo anota el envoltorio de `navTo` con la pantalla DE DONDE se vino; `{t:'tab'}` lo anota un escucha de clics para cualquier botón cuyo `onclick` llame a una función con `Tab` / `Subtab` en el nombre: guarda el `onclick` de la pestaña que estaba activa —clase `btn-a` / `act` / `…-act` o color `--acc` en línea— y al volver la vuelve a tocar). **Una pestaña nueva queda cubierta sola si su función se llama `…Tab…` y la activa lleva una de esas marcas.** Las ventanas se cierran tocando SU control de cierre (`controlDeCierre`: corre su propio aviso de "tenés cosas cargadas"); las reglas son estrictas a propósito porque una × adentro de una ventana muchas veces es "quitar este renglón" (`RE_CIERRA` / `RE_NO`: nada con período, gasto, caja, quitar, eliminar). Una ventana armada por código se detecta sola si es hija directa del `body`, tapa la pantalla y tiene un cierre reconocible. Para mirar el estado: `_atrasEstado()`. Banco: `docs/herramientas/panel-pruebas/atras.js` (celular y PC, tiene que dar `TODO OK`). Solo `belle.html`: `ventas.html` tiene el suyo.
- **Botón ATRÁS del panel de ventas (2026-12-30, Ger: "hacé lo mismo en ventas.html").** `ventas.html › #atrasJs`: el mismo motor que el del admin (ver el punto de arriba), con lo propio de ventas: la pantalla de arranque es el Catálogo (se ve por su clase, sin `display` en línea: era el mismo error); una ventana con pasos y un botón "← Volver" vuelve UN paso antes de cerrarse (`botonVolver`); y expone `window._atrasV = {topOverlay, cerrar, volver, tab}`, que usa el **modo app** (`_appBack`, bloque MODO APP VENDEDOR): ahí atrás hace ventana → "← Volver" de la pantalla (Mi caja: mes → día) → pestaña anterior de la herramienta → salir de la herramienta al inicio de la app → inicio (en la app instalada no la cierra, como siempre). Antes el modo app solo cerraba `.mo.open`, `_moGestionar` y `_moTarjeta`: cualquier otra ventana quedaba abierta y atrás te sacaba de la herramienta. Las pestañas anotadas valen solo mientras dure esa apertura de la herramienta (`ses`). `#appMobile` y `#appToolBar` están en `NO_OV` (no son ventanas). Banco: `docs/herramientas/panel-pruebas/atras-vend.js`. **Campanita repetida (mismo día):** en la barra de arriba había dos 🔔 porque el botón de prender / silenciar el sonido de pedidos web también era una campana; ahora es un parlante (`#sonidoBtnV`, 🔊 / 🔇 según el estado, `_notifSonidoIcono`). **Catálogo de ventas que se actualiza solo (mismo día, Ger: "arreglar Catálogo"):** `_SINC_CFG.paginaActual` de ventas tenía el mismo error que el del admin (no reconocía el Catálogo al entrar, porque se ve por su clase). Ahora mira también el estilo calculado —salvo en el modo app, que queda igual: ahí no hay pantalla "actual" debajo del inicio de la app y no tiene que aparecer ningún cartel— y, ante un cambio de otro panel, el Catálogo refresca SOLO el stock en el lugar (`enVivo.catalogo`: la consulta chica de `paginas.catalogo`, como mucho cada 30 s; no toca `cstate` ni el carrito) sin mostrar el cartel; `refrescar` no muestra el cartel si el `enVivo` devuelve `true`. Las demás pantallas de ventas siguen con el cartel "Hay datos nuevos · Actualizar". Banco: `panel-pruebas/cat-vivo.js`.
- **Dashboard que se actualiza solo (2026-12-29, Ger: "cuando entran ventas nuevas o autorizo gastos o rendiciones no se actualiza, tengo que recargar").** La sincronización en vivo (`#sincjs`, `_SINC_CFG`) ya recargaba la pantalla tras una escritura propia y avisaba los cambios de otros paneles, pero `paginaActual()` solo miraba el `display` en línea: al entrar al panel el Dashboard se ve por su clase `.page.act` y daba "ninguna" → no se actualizaba NUNCA hasta navegar o recargar. Ahora mira también el estilo calculado. Además, ante cambios de otros paneles el Dashboard (solo lectura) se recarga entero en el lugar con `_dashEnVivo` (como mucho una vez cada 30 s; sin el cartel), y una venta nueva por tiempo real (`rt-ventas`) dispara el chequeo enseguida (`_sincChequear(true)`). Las tablas `gastos_vendedor` / `rendiciones` / `cc_pagos` no están en el tiempo real: esas llegan por el chequeo de cada 15 s (`datos_version`). Banco: `docs/herramientas/panel-pruebas/dash-vivo.js`.
- **Luz del bot arriba del Dashboard (2026-12-30, pedido de Ger).** `js/bot-luz.js` (archivo aparte) pone `#botLuz` adentro del recuadro de
  **Dinero**, debajo de Semana / Hoy (Ger lo quiso ahí; si no encuentra el recuadro va arriba del Dashboard): **verde** = Belle anda bien · **amarillo** = necesita atención (mensajes de clientes reales sin responder hace más de
  10 min en las últimas 24 h —un "gracias" / "ok" / emoji suelto no cuenta—, o el chequeo de salud no corre hace 30 min) · **rojo** = el
  chequeo de salud dice que está caída. Lo decide la base: `belle_estado()` (solo admin, `docs/sql/2026-12-30-luz-del-bot.sql`); se
  refresca cada 60 s con la pestaña a la vista; si la consulta falla queda **gris** ("no se pudo leer"), nunca verde. Tocarla abre Chats.
  Mismo día: el sereno (`belle_vigilar_salud`) **ya no avisa "volvió a estar bien"**: avisa solo cuando está mal (y cada 6 h si sigue mal).
- **Dashboard simple (2026-12-11, pedido de Ger: "quiero un dashboard más simple").** Orden: tira de arriba (Dinero / Stock de
  perfumes / Ventas / Ganancias x10 · x3 · Lista) → Rendiciones y Gastos para aprobar → **Pedidos en viaje con las guías** (Ger: "eso me
  servía") → indicadores sueltos → Más vendidos · Marcas · Tramo de precio. **Borrado por pedido de Ger, no
  reponer:** la tira "Vendido hoy / Esta semana / Este mes / Pedidos web / CC vencida", "Ventas últimos 30 días" + Canal + Por
  vendedor, Salud del stock + Se agotan pronto + Campaña vigente + Clientes, Resumen vendedores + Período activo, "Esta semana vs
  anterior". `_dashV2Render` dibuja solo los tres recuadros que quedaron y `_dashV2Load` ya no pide lo que no se muestra.
- **Tramos de precio con UN solo nombre (2026-12-11, Ger: "si es lo mismo precio lista o precio x1, que se llame precio lista").**
  Son tres: **x10**, **x3** y **Lista**. En `ventas.segmento` conviven por historia `pm` / `x10` / `mayorista`, `pe` / `x3` /
  `mediano` y `pi` / `x1` / `minorista` / `Precio lista` / `Precio unico` (este último lo escribe el catálogo web cuando el tramo es
  lista). En `belle.html`: `_segCanon(seg, comboId)` → `x10` | `x3` | `lista` | `decan` | `combo` | `oferta` | `financiacion` |
  `bonificado` | `especial`, y `_segNombre(k)` para mostrarlo (`_SEG_NOMBRES`, `_SEG_ORDEN`). **Toda pantalla que agrupe o muestre el
  tramo pasa por ahí; nunca comparar el texto crudo.** Los paneles ahora escriben `pm` / `pe` / `pi` (ya no `x1` ni `x10`).
  **Aplicado en la base el 2026-12-11** (`docs/sql/2026-12-11-segmentos-unificados.sql`: función `_segmento_canon`, respaldo
  `_segmentos_antes_20261211` con las 1.529 ventas que cambiaron, y el trigger `trg_ventas_segmento` que normaliza todo lo que
  entre). En `ventas.segmento` quedan solo `pm` / `pe` / `pi` + decan, combo, especial, financiacion.
- **Caja diaria · gasto aprobado al otro día (2026-12-11).** Caso real: caja de David del 10/12 con diferencia de −$1.353.325 porque
  dos gastos (envío $253.000 + capital socios $1.100.000) se cargaron el 10 a la noche y Ger los aprobó el 11: la plata ya había
  salido, pero el sistema todavía no la descontaba (solo cuentan los gastos aprobados). Lo cerrado sigue inmutable; lo que se agregó:
  (1) **Mi caja** (`ventas.html`) descuenta de "tenés que tener" los gastos que esperan aprobación y lo dice; (2) el panel
  (`js/caja-admin.js`) muestra "Gastos esperando tu aprobación" en el día abierto y, en un día cerrado con diferencia, **la explica
  sola** ("Diferencia explicada": gastos de ese día aprobados después) o deja **marcarla como revisada** con una nota
  (`cajaRevAbrir` / `cajaRevGuardar`). Todo sale de la base: `caja_explicaciones(vendedor, desde, hasta)`, `caja_revisar(vendedor,
  fecha, nota)` (solo admin, tabla `caja_revisiones`), `_caja_gastos_pendientes` y el `caja_contar` nuevo (esperado = sistema −
  gastos pendientes). **Aplicado el 2026-12-11** (`docs/sql/2026-12-11-caja-gastos-pendientes-y-revision.sql`); verificado:
  `caja_explicaciones(1)` da el 10/12 como explicado (gastos aprobados después $1.353.000, resto −$325).
  La tarjeta **"Tu día"** de la app del vendedor (`_appTuDia`) muestra el mismo número que Mi caja: descuenta los gastos por aprobar
  y lo dice debajo ("− $3.400 por aprobar"); con saldo a favor o si la función no contesta, queda el número del sistema.
- **Cobro por productos con seña previa (2026-12-11, error encontrado y arreglado).** `ventas.html › _mgConfirmarCobro` (Gestionar →
  "Cobrar seleccionados"): si el pedido tenía plata a cuenta sin productos marcados, creaba ventas por el total pero **no anotaba el
  pago** de lo que faltaba y dejaba el cobrado por encima del total. Ahora, con plata a cuenta, exige cobrar todos los productos que
  quedan, avisa cuánto falta y lo cobra por `_ccCobroLote` (pago + aplicación + ventas en una llamada). Caso que lo destapó:
  **ORD-178452** (pedido 1830, cliente 298, total $325.900, $140.000 a cuenta desde el 2/12): el 11/12 quedó cobrado $465.900 y sin
  el pago de $185.900 → el saldo de David no coincide con su caja por ese monto. Arreglo de datos preparado, **sin aplicar**
  (`docs/sql/2026-12-11-ord-178452-pago-faltante.sql`). David confirmó que el 11/12 el cliente le dio **$325.900 en efectivo** (el
  pedido entero). Corrección armada y probada en seco (saldo $317.225 = control, coincide): se anota el pago de $325.900 del 11/12
  sobre ese pedido y los $140.000 del 2/12 pasan a cuenta del pedido reservado más viejo del cliente, **ORD-371559** (1890, $205.000,
  queda con cobro parcial). **Aplicada el 2026-12-11** (pago 161; `_saldo_vendedor_calc(1)` → saldo $317.225 = control, `coincide: true`). No volver a
  correr el archivo.
- **Ayudante de compras en archivo aparte y más rápido (2026-12-11).** Todo el Ayudante (~410 KB) vive en **`js/adm-compras.js`**
  (se carga con `defer`, antes de que el panel inicie sesión; `belle.html` bajó a 3,2 MB). Es el mismo código movido. Velocidad: el
  macheo de cada renglón contra el catálogo repetía las mismas cuentas miles de veces; ahora se recuerdan (`_bcNM`,
  `_bcMarcaConocida`, `_bcModProv` / `_bcModCat`, `_bcCatInfo` = ficha de macheo de cada producto, `_bcWordsCercanas` con
  `_bcLevHasta`). **Son memorias de cuentas puras: no cambian ningún resultado.** Medido con 3 listas (1.720 renglones) y 700
  productos: cargar una lista 1,7 s → 0,3 s; macheo completo 3,3 s → 0,4 s. **Cómo se prueba cualquier cambio del macheo:**
  `scratchpad/aud/bceq.js <carpeta> <salida.json>` vuelca el producto macheado de CADA renglón y el texto de cada vista; el archivo
  tiene que salir idéntico (`cmp`) al de la versión anterior (`git archive <commit> belle.html js | tar -x -C <carpeta>`). El banco usa
  `mockg.js` (catálogo y listas inventadas). Si se toca `_bcModelo`, `_bcNM` o la ficha del producto, ojo con las memorias.
- **Concentraciones (2026-12-11, pedido de Ger).** En el nombre del producto se sigue guardando la sigla después de la barra
  (`MARCA - Nombre | EDP`); **al cliente se le muestra el nombre completo** ("Eau de Parfum", "Eau de Toilette", "Eau de Cologne",
  "Eau de Parfum Intense"…). `js/catalogo-1.js`: `_concNombre(c)` (sigla → nombre; lo que no es sigla queda como está escrito) y
  `_concDe(nombre)` (la concentración CARGADA = primer tramo después de la barra que no sea el tamaño). `parseProductTags` usa lo
  cargado y recién si el nombre no trae barra busca la palabra en el nombre: antes buscaba siempre en todo el nombre y
  "YSL - Y Eau De Parfum | EDP" salía como "PARFUM". Pasan por `_concNombre`: tarjetas, destacados, las dos fichas, comparador,
  tarjeta para compartir, catálogo PDF, campañas (`catalogo-3 › _mPartes`) y la postal de Navidad. Los nombres crudos del carrito
  y del pedido no cambian. **Editor de producto (`belle.html`):** el desplegable se arma con `_fpConcArmar()` = las de siempre
  (`_FP_CONC_BASE`) + las que ya usa algún producto (una cargada a mano, ej. "Parfum Intense", queda en la lista para los
  próximos) + "➕ Agregar una nueva…" (el recuadro de texto). No hace falta tabla de configuración.
- **Logos de marcas (2026-12-11, Fichas → Marcas).** (1) **"Normalizar tamaños" no hacía nada**: quedó de cuando los logos se
  guardaban adentro de la fila; hoy son archivos (bucket `marcas`, `logo_tipo='url'`) y con una URL no podía leer la imagen.
  Rehecho: `_marcasNormalizar(src)` baja el logo (`fetch` con CORS), recorta el aire transparente, deja 4 % de margen, achica solo
  si pasa de 1000 px y lo vuelve a subir (`_marcasSubirBlob`); los que ya están bien no se tocan; avisa los que tienen fondo.
  Subir uno o varios logos también pasa por ahí (`_marcasArchivoAUrl`; "Subir varios" guardaba el PNG adentro de la fila).
  Probado con los 64 logos reales: 8 necesitaban arreglo (los de 1600 × 1600 con mucho aire: Bvlgari, Armani, YSL, Givenchy,
  Ralph Lauren, Orientica, Arabiyat Prestige, Elizabeth Arden). **Ger tiene que tocar el botón** para que se apliquen; después
  conviene rehacer sus fotos chicas (`docs/herramientas/fotos-mini.py`), mientras tanto el catálogo usa el archivo nuevo.
  (2) **Tamaño según la forma** (`js/nuevoJs.js › logoMedir`, lo que decide el alto del logo en las tarjetas): los horizontales
  (proporción 1,4 o más) quedan EXACTAMENTE como estaban; de ahí para abajo crecen cuanto más verticales (cuadrado 50 → 64 px,
  vertical hasta 78 px; en la tarjeta grande ×1,3). La grilla del panel usa la misma regla (`_marcasPrevTam`) para que se vea acá
  cómo queda. En la tira de marcas del pie los cuadrados y verticales también van más altos (`.belle-mlogo.bmf-<marca>`).
- **Dashboard · stock en tres grupos que suman (2026-12-11).** Ger: "con stock 516, críticos 347 y sin stock 187, si sumo no da".
  "Con stock" incluía a los críticos. Ahora: **Con 4 o más · Con 1 a 3 (críticos) · Sin stock** = productos activos (solo perfumes
  y todos). Se sacó también "⚡ Acciones rápidas" (pedido de Ger).
- **Incobrables + puntaje de clientes (2026-12-12, pedido de Ger). APLICADO en la base el 2026-12-11** (`docs/sql/2026-12-12-incobrables-y-scoring.sql`)
  y probado en seco con el pedido de Acevedo (queda cancelado + fila en `incobrables`, baja de lo apartado, cliente con puntaje 5 y
  suspendido, candado de pedidos, re-registro con el mismo teléfono suspendido, suspensión de la cuenta en Auth). Primer cálculo:
  51 clientes con 1 · 342 con 2 · 443 con 3 (433 son "Nuevo", sin compras) · 1 con 4. **Falta que Ger marque ORD-384352** desde Cobranzas.
  Para probar como admin en seco hay que poner `role = service_role` en los datos de sesión (la llave de dispositivos del admin está
  prendida: `is_admin()` da falso sin el dispositivo).
  Caso que lo originó: **ORD-384352** (pedido 1333, cliente 835 Cristhian Acevedo, $771.200, nunca pagó y tiene la mercadería).
  - **Pedido incobrable**: por debajo queda `cancelado` (así sale solo de Pedidos, Cobranzas, saldos y estadísticas) + una fila en
    la tabla **`incobrables`** (la lista). La mercadería NO vuelve al stock: `_devolverStockPlan(tx, p, {perdida:true})` da de baja
    lo apartado (`{reserva:-q}`; `{stock_actual:-q}` si el pedido nació sin apartar) y no toca lo ya vendido. El panel arma el lote
    de cancelar y lo manda a **`pedido_incobrable(p_token, p_lote, p_motivo, p_bloquear)`** (solo admin), que llama adentro a
    `cobro_atomico` y anota todo en la misma transacción. Lo que el cliente ya había pagado queda como está. Entradas: Cobranzas →
    cliente → "🚫 Incobrable" en el pedido; Pedidos → ⋯ → "🚫 Incobrable"; lista: Cobranzas → "🚫 Incobrables".
  - **Puntaje 1 a 5** (1 excelente … 5 incobrable), tabla **`clientes_score`** (solo la ve el equipo: **el cliente nunca ve su
    puntaje**, por eso no va en `clientes`). `clientes_score_recalcular([cliente])` por reloj `belle-clientes-score` (06:20 AR):
    5 = marcado incobrable · 4 = debe con más de 30 días de atraso · 3 = atrasado, paga tarde (más de 10 días en promedio),
    cancela mucho o nuevo sin compras · 2 = paga al día · 1 = paga al día + 3 compras o más + está en el 25 % que más compró en
    6 meses (mínimo $200.000). Deuda y atraso se cuentan como en Cobranzas (pedido sin fecha = 15 días). Panel admin:
    `js/adm-incobrables.js` (`_scoreChip`, `_scoreVer`, `_incobrablePedido`, `_incobrablesVer`, `_incobrableCliente`). Panel de
    ventas: `_scoreChipV` (tarjetas de pedidos, Gestionar / cobrar, ficha, buscador).
  - **Cliente incobrable** (`cliente_incobrable(cliente, sí/no, motivo)`, solo admin): puntaje 5, `bloqueado`, usuario de Auth
    suspendido (`_cliente_acceso`: `auth.users.banned_until` + cierra sesiones), candado `trg_pedido_incobrable` (nadie le puede
    cargar un pedido), `trg_cliente_incobrable` (si se registra de nuevo con el mismo mail o teléfono queda suspendido y avisa) y
    el catálogo cierra la sesión (`mi_acceso()` → `_catChequearAcceso`). El texto que ve el cliente es neutro ("cuenta suspendida").
- **Auditoría del panel admin · segunda vuelta (2026-12-12) y lo que se hizo el 2026-12-13 (Ger: "hacé todo eso").**
  Punto de partida: `belle.html` 3,16 MB, 43 consultas al entrar. Hecho el 13/12, todo sin cambiar un número:
  - **Fuera el camino viejo de los cobros.** Se borraron las 22 funciones `*Antes` (9 en `belle.html`, 12 en `ventas.html`, 1 en
    `marcela.html`), el interruptor `window._COBRO_ATOMICO` y las ramas viejas que quedaban en línea (`_vcContinuarPedido`,
    `_confirmarReservarPedContinuar`, `finGuardar` → `_finGuardarLote`, `_finEntregarAhora`). **Ya no hay vuelta atrás por
    interruptor: el flujo en un paso es el único.** Probado corriendo los 11 bancos de cobros contra la versión anterior y la
    nueva: escriben lo mismo (195 escrituras).
  - **Reportes en dos partes.** `js/adm-reportes.js` (262 KB) = las 15 pestañas (`_repCargar*`, `_repRenderTab`, `_repInit`…), las
    estadísticas de un producto (`_prodStats*`) y la liquidación (`_liq*`). **No se carga al entrar**: lo baja `window._repArchivo(cb)`
    la primera vez que se abre algo de eso, o solo a los 12 s con el panel en reposo. En `belle.html` quedaron "stubs" de las 7
    entradas (`_repInit`, `_repCambiarPeriodo`, `_repAplicarCustom`, `_repCambiarTab`, `_repRenderTab`, `_liqAbrir`,
    `_prodStatsAbrir`: llevan `._diferido`) y el **núcleo** (64 KB) que también usan el dashboard, Cobranzas, las estadísticas de
    campaña, `adm-incobrables.js` y `reportes-pro.js`: `_repCaja`, `_repCostoFactory`, `_repProdsCosto`, `_repGastos`, `_repAparte`,
    `_repResumenRango(s)`, `_repCalcRango`, los gráficos viejos (`_repChartXY` / `Barras` / `Dona`, `_repKPI`, `_repPanoKpi`),
    `_segCanon` / `_segNombre`, `_stkTipoDe`. **Regla: lo que se defina en `adm-reportes.js` no existe hasta que se baja; si otra
    pantalla lo necesita, o se pasa al núcleo o se llama dentro de `_repArchivo(function(){…})`. Y nada que `reportes-pro.js`
    reemplace puede vivir ahí (al bajarse pisaría el reemplazo).** Para subir la versión: `V` en el bloque de stubs.
  - **Arranque: 49 → 42 consultas** (con la base de prueba). Se borró `loadDashMetrics` (pedía ventas de 8 semanas, los 50 más
    vendidos y pedidos a proveedor para un gráfico y dos recuadros que ya no existen; además corría en cada vuelta al inicio); las
    ventas de hoy (llenaban casilleros ocultos, `dProp*`); `_mlCargar` usa `_repProdsCosto()`; los combos del pulso usan la misma
    consulta que Reportes; y las **fichas de perfume** (~700 con todo su texto, solo pintan el ícono de la tabla de Stock) se piden
    al abrir Stock (`window._fichaScorePend`). Quedan sin tocar, a propósito: `configuracion` ×3, `rendiciones` ×2, `gastos` ×3
    (consultas chicas con filtros distintos).
  - **Base compactada** (`vacuum full`): `cron.job_run_details` 67 MB → 5,7 MB y `net._http_response` 27 MB → 0,2 MB. Los 22 relojes
    siguieron corriendo. Si vuelven a crecer, repetir (el dueño es `supabase_admin`, pero `postgres` puede).
  - Tamaños hoy: `belle.html` 2,85 MB (728 KB comprimido), `ventas.html` 1,70 MB, `marcela.html` 0,32 MB.
  - **Cómo se probó (y cómo probar el próximo cambio del panel): `docs/herramientas/panel-pruebas/`** (leer su `LEEME.md`):
    `pags.js` entra con una base de mentira, anota las consultas y recorre las 42 pantallas; se corre contra lo publicado
    (`git archive HEAD … | tar -x`) y contra lo nuevo, y `pagscmp.js` tiene que dar 0 pantallas distintas. `huerf.js` lista
    funciones que quedaron sin uso; `chk.js` pasa `node --check` por todos los `<script>` en línea.
  - Sigue pendiente de la auditoría: nada de lo que se había listado. Ideas sueltas si Ger pide más: el `select=*` de productos al
    entrar, y que la tabla de Stock se arme recién al abrirla.
- **Academia · repaso del contenido (2026-12-13).** Cuatro lecturas completas (una por archivo de `academia/datos/`): no había
  errores graves ni preguntas mal marcadas. Se corrigieron afirmaciones demasiado absolutas ("el primero", "desde siempre"), dos
  contradicciones dentro de una sala, una pregunta con dos respuestas defendibles, una pista de "adiviná la nota" que servía para
  dos opciones y detalles de redacción. Lo de frotar las muñecas quedó como "puede hacer que…" en los tres lugares. **Sala
  "originales": la pieza del código de lote ya no dice que el código del frasco y el de la caja coinciden** (en perfumes árabes no
  siempre pasa y un cliente lo podía usar como prueba contra un producto). **De la sala "originales" se SACÓ todo lo que servía para "revisar" un frasco, por pedido de Ger**
  (2026-12-13: "varía mucho según perfume; capaz usan un sistema de validez para un perfume que tiene otro y piensan que es falso
  cuando no lo es, simplemente se verifica de otra forma"): la pieza de señales del envase, la del código de lote, su dato para el
  cliente, su pregunta de examen y el término "Batch code" del glosario. La sala queda con 9 piezas (categorías, inspirados,
  falsificación como definición, parecidos, reformulaciones, valor). **Regla: en ningún texto para clientes dar listas, códigos ni
  trucos para "detectar" si un perfume es original.** Versión `_AC2_V="26121303"`.
- **Seguridad "al máximo" (2026-12-12, pedido de Ger). BASE: APLICADA el 2026-12-11** (`docs/sql/2026-12-12-seguridad-endurecer.sql`),
  después de probarla en seco como anónimo, cliente, vendedor y admin (el cliente no puede cambiarse precio / crédito / bloqueo ni
  insertar un pedido directo; un pedido "trucho" queda pendiente, sin cobrar y con el envío sumado por la base; negativo y cuenta
  corriente sin habilitar, rechazados; el anónimo no crea fichas ni toca clientes ajenos y sigue pudiendo leer el catálogo y dejar
  "avisame cuando haya stock"; el vendedor no escribe datos de pago / llave / ofertas / saldos y sigue leyendo todo y trabajando con
  pedidos y clientes; el admin escribe todo). **Las tres funciones del servidor abiertas (`foto-b64`, `webp-prueba`, `revisar-fotos`) se APAGARON el 2026-12-11
  con el visto bueno de Ger** (contestan 410 y piden sesión; su código quedó en `docs/funciones-apagadas/`, con la clave quitada). Lo que se encontró:
  (1) un cliente —o un anónimo sin cuenta— podía dejar una ficha de cliente con precio mayorista / cuenta corriente / crédito;
  (2) `crear_pedido_web` insertaba CUALQUIER columna que mandara el navegador (se podía crear un pedido ya "cobrado") y aceptaba
  renglones negativos; el cliente además podía insertar directo en `pedidos_catalogo`; (3) un vendedor podía cambiar los datos de pago
  (`config_pago`), apagar la llave de dispositivos (`configuracion.admin_disp_enforcar`), tocar ofertas, lo que se ve en el sitio y sus
  propios saldos; (4) anónimos con permiso de escritura en casi todas las tablas (lo frenaban solo las políticas) y pudiendo colgarle
  direcciones a un cliente ajeno; (5) el panel casi no escapa el texto del cliente al dibujarlo (53 usos de `esc(` en 3 MB): la defensa
  va en la base (`_trg_texto_limpio`: sin `< > " ' \` y con tope de tamaño en todo lo que escribe alguien de afuera). No había ni una
  fila con HTML metido: nadie lo estaba usando. **Reglas nuevas (ya rigen):** del navegador `crear_pedido_web` solo acepta
  los 15 campos que manda el catálogo (si el catálogo suma uno, sumarlo a la lista de la función); las tablas de la lista de "solo
  admin" las leen todos los del equipo pero las escribe solo el admin (los paneles de ventas y de Marcela nunca las escribían);
  **toda tabla nueva nace sin permisos de escritura para anónimos** (si un anónimo tiene que insertar: `grant insert … to anon` + política).
  Ya subido (no depende de la base): el registro por mail no intenta crear la ficha sin sesión (fallaba siempre y mostraba "Error al
  crear la cuenta" aunque la cuenta se creaba; la ficha se arma en el primer ingreso con nombre / apellido / teléfono de la cuenta) y
  **las librerías externas viven en `js/vendor/` con versión fija** (supabase-js 2.119.2, jsPDF 2.5.1, xlsx 0.18.5, html2canvas 1.4.1,
  pdf.js 3.11.174; bajadas del registro de npm; antes supabase-js venía de un CDN en "la última 2.x": si alguien comprometía ese
  paquete, entraba a todas las sesiones). Queda en CDN solo tesseract (baja sus partes de otros servidores) y Google Maps.
  **Para actualizar una librería: `npm pack <paquete>@<versión>`, copiar el archivo a `js/vendor/` con la versión en el nombre y
  cambiar la ruta.** Funciones del servidor (revisadas las 13): `foto-b64` y `webp-prueba` están ABIERTAS (sin control, bajan
  cualquier dirección que se les pase) y `revisar-fotos` tiene la clave escrita en el código; las tres son restos de pruebas sin uso
  → dejarlas como las otras tres apagadas (responden 410). Pendiente también, del lado de Ger: verificación en dos pasos en GitHub,
  Supabase y el mail; restringir la clave de Google Maps por dominio; borrar los dispositivos de admin que ya no usa (hay 12).
  En el repo no hay claves privadas (solo la pública de Supabase y la de Maps, que son públicas por diseño).
- **Lo que Ger pidió sumar (2026-12-12) y cómo va:** (1) **Crédito según el puntaje — hecho en el panel de ventas**
  (`ventas.html › _scoreCreditoP`, envuelve `confirmarReservarPed` y `_vcContinuarPedido` al cargar la página): antes de dejar un
  pedido SIN COBRAR, puntaje 4 o 5 = no se puede (cartel y corta), 3 = aviso y decide el vendedor (al "Nuevo" solo se le recuerda
  cobrar al entregar), 1 y 2 = sigue de largo; cobrar al toque no pasa por ahí. Es un control del panel, no de la base (falta
  decidir con Ger qué es "más margen" para los 1: hoy no hay tope de crédito salvo `limite_credito` en clientes con cuenta
  corriente). (2) Cobranza automática por WhatsApp: **por ahora NO**. (3) **Clientes dormidos: YA EXISTÍA** en el panel de ventas
  (Mis clientes → "😴 Dormidos" y "🧊 Enfriados"; en la app, botón Dormidos; bloque `CLIENTES DORMIDOS`, funciones `_cd*`: mira el
  ritmo de cada cliente, WhatsApp con mensaje armado, marca de contactado, agenda y campaña). Se le cambió el mensaje al pedido de
  Ger: perfumes nuevos + link al catálogo + "estoy a disposición" (`_cdMensaje`). (4) **Incobrables en Reportes — HECHO** (Rentabilidad): debajo de "= Ganancia NETA" van
  "(−) Incobrables … a costo" y "= Resultado después de incobrables" (la neta de siempre NO cambia, así coincide con Resumen y
  Financiero) + un bloque con lo del período y el acumulado, dejado de cobrar, % sobre lo cobrado y la lista. Ganchos en
  `_repCargarRentabilidad` (consulta `incobrables`, `inc`), cuentas y dibujo en `js/adm-incobrables.js` (`_repIncobrables` /
  `_repIncobrablesHTML`; costo = `costoUnit` de `_repCostoFactory` sobre los productos del pedido, en proporción a lo no pagado).
  (5) **Pestaña "💵 Flujo proyectado" en Reportes — HECHA** (`js/reportes-flujo.js`, `_repCargarFlujo`): solo lo que va a ENTRAR
  (Ger: los pedidos en viaje ya están pagos). **No hace su cuenta de la deuda: llama a `_cbzCargar()` y usa `window._cbz.items`**
  (misma plata que Cobranzas; un pedido sin fecha se espera a los 15 días; si el cliente prometió fecha, manda la promesa).
  Atrasado + esta semana + 5 semanas + "más adelante", detalle al tocar cada semana, quién lo cobra, y un "estimado realista" según
  el puntaje (1 y 2 entero, 3 al 80 %, 4 al 30 %, 5 nada: es un supuesto, está aclarado en pantalla). El selector de período no
  aplica. **Banco de pruebas del admin:** ahora que supabase-js es local, los guiones con base de mentira tienen que cortar
  `**/js/vendor/supabase-*` (si no, la página vuelve a la pantalla de ingreso) — `scratchpad/aud/flujo.js` y `rent.js`.
  (6) **Rotación de stock — HECHA (2026-12-12), APAGADA hasta que Ger la prenda.** Ver el punto siguiente.
- **Rotación de stock · "Ofertas del día / de la semana / del mes" (2026-12-12).** Ofertas automáticas con lo que hace más que no
  se vende (Navidad generalizada). **Panel:** Ofertas → pestaña "♻️ Rotación de stock" (`js/adm-rotacion.js`, archivo aparte): prender /
  apagar, cada cuánto cambian (diaria / semanal con día / mensual), título (automático según la frecuencia, o a mano), tema de las
  tarjetas, cuántos y con qué ganancia por categoría, rebaja mínima, stock mínimo, marcas que no entran, "Ver qué saldría" (no
  publica), "Cambiar las ofertas ahora", lo publicado con unidades vendidas y la lista de lo más parado. **Base**
  (`docs/sql/2026-12-12-rotacion-stock.sql`, aplicado): `rotacion_config` / `rotacion_plan` / `rotacion_historial`, campaña
  `rotacion` (id `7c1f0c52-3b6e-4d57-9a41-5e8b2a6d9f10`, **sin pestaña propia**) con su oferta `precio_unico`;
  `rotacion_estado()` / `rotacion_guardar({…})` / `rotacion_simular(n)` / `rotacion_rotar(dry, origen, forzar)` /
  `rotacion_parados(n)` (solo admin) y `rotacion_tick()` (reloj `belle-rotacion-tick`, cada 5 min: arma el ciclo si falta y
  reemplaza lo agotado). `_rotacion_sync()` deja en la campaña `plantilla_textos.rot = {titulo, tema, frecuencia, cambia}` y en la
  oferta la etiqueta ("OFERTA DEL DÍA"…). No usa productos con oferta propia ni que estén en otra campaña activa. El panel no
  calcula precios: todo sale de la base. **Catálogo:** el orden (primero en cada pestaña, `orden` 101+; con Navidad al aire van
  después de las de Navidad) y el precio los pone el catálogo de siempre; `rotacion/rotacion.js` + `rotacion.css` (los trae
  `#rtCarga` de `index.html` solo si la campaña está prendida) visten las tarjetas: clase `rtc rt-<tema>`, cinta con el título,
  sello del descuento sobre la foto, "Precio oferta", "Antes $…" y "Ahorrás $…", y una tira arriba de la lista (`#rtTira`) con el
  título y la cuenta regresiva (solo si la lista empieza con las ofertas; va arriba de `#xmTira`, no se pelean el lugar). Solo se
  viste si al cliente le corre la oferta (un precio VIP que la descarta queda sin vestir) y nunca una tarjeta que ya vistió Navidad.
  **Temas: son 25 y Ger los aprobó TODOS (2026-12-12: "AMÉ TODAS… armá el sistema, y que a todas se les pueda editar colores,
  tamaños de las cosas, desde ahí").** 1 Cupón · 2 Etiqueta · 3 Calcomanía · 4 Vidriera · 5 Pase · 6 Cartel de súper · 7 Cómic ·
  8 Almanaque · 9 Mensaje de chat · 10 Notificación · 11 Frasco de perfume · 12 Foto instantánea · 13 Bolsa de compras ·
  14 Caramelo · 15 Marquesina · 16 Sol · 17 Rayo · 18 Banderines · 19 Globos · 20 Estampilla · 21 Premio · 22 Geométrico ·
  23 Retro · 24 Liquidación · 25 Cuaderno. Antes había rechazado "Dorado" (negro y oro), "Neón" (oscuro) y "Diario" (monocromo):
  **para tarjetas de oferta quiere color pleno, plano, con forma de objeto y contorno de tinta; nada oscuro, "de lujo" ni monocromo.**
  **Cómo están hechos:** se ARMAN con `docs/herramientas/rotacion-temas/gen.py` (leer su `LEEME.md`; **no editar a mano
  `rotacion/rotacion.css`, `rotacion/t/*.css` ni `rotacion/temas.js`**): `rotacion.css` = lo común (6 KB), `rotacion/t/<tema>.css` =
  un archivo por tema (~7 KB, el catálogo baja solo el elegido), `rotacion/temas.js` = datos (`window.RT_TEMAS`: nombres, colores
  editables de cada tema, dibujos que cambian con el color, las 10 formas del frasco) que usan el catálogo y el panel. Cada color
  editable es una variable (`--c1`… `--k`), los tamaños `--zn` nombre / `--zp` precio / `--zs` sello / `--zc` cinta.
  **Ajustes por tema (panel → Rotación de stock → "🎛 Ajustar «tema»"):** colores, tamaños (60 a 160 %), qué se muestra (tira,
  cinta, sello, "Ahorrás") y, en el Frasco, **una o varias formas** (clásico, redondo, hombros, facetado, ánfora, árabe, barril,
  atomizador, escalonado, trapecio; con varias, cada producto sale con una distinta). Cada tema recuerda los suyos. Se guardan en
  `rotacion_config.ajustes` (`{"<tema>": {"c":{…}, "z":{…}, "ver":{…}, "formas":[…]}}`; la base solo acepta colores, números y
  nombres simples) y `_rotacion_sync()` manda los del tema elegido en `plantilla_textos.rot.aj`. En el catálogo los aplica
  `RT_TEMAS.css()` (hoja `#rtAj`) y `html[data-rtno]`; `RT_TEMAS.limpiar()` descarta todo lo que no sea un color `#rrggbb`, un
  tamaño o una forma conocida. **Vista previa en vivo del panel:** un marco con `index.html?rtprevia=1` (el catálogo de verdad, sin
  Navidad, con 8 productos y precios DE EJEMPLO en memoria; no se puede pedir desde ahí) al que el panel le manda
  `RT.previa({tema, aj, titulo, frecuencia})` en cada cambio; botones 📱 / 🖥. Miniaturas del selector: `rotacion/temas/<tema>.webp`.
  **La caja del precio de la oferta se busca como `.popt[style*="grid-column"]`, no `.popt.lit`**: el catálogo le saca `lit` cuando el
  cliente sube la cantidad (el tema se perdía ahí; a Navidad le pasaba lo mismo: arreglado el 2026-12-12).
  Probar otro tema sin cambiarlo: `?rtema=sticker`. Falta que Ger diga cuándo prenderla (sugerido: 26/12, al terminar Navidad) y
  cada cuánto. Bancos de prueba: `docs/herramientas/rotacion-temas/conc.js` (los 25, PC y celular) y `prev.js` (vista previa);
  efímeros en el scratchpad: `rot/rot.js` (`TEST=1`: quietud, carrito, apagado) y `aud/rotadm.js` (panel con base de mentira).
  **Regla de trabajo que pidió Ger: primero la imagen, después construir.**
- **Unir pedidos de un mismo cliente · órdenes `UNI-xxxxxx` (2026-12-12, pedido de Ger; APLICADO en la base y probado en seco,
  también como David).** `docs/sql/2026-12-12-pedidos-unificar.sql`. El vendedor elige 2 o más pedidos ABIERTOS del mismo cliente y
  quedan en una sola orden. **Las reglas viven en el servidor**: `pedidos_unificables(cliente)` (lista con `puede` / `motivo`, la usa la
  pantalla) y `pedidos_unificar(token, ids, guardas, usuario, dry)` (una transacción, con identificador: reintentar no une dos veces;
  `guardas` = estado y total que vio el panel → `PEDIDO_CAMBIO` si cambió). Cómo queda: la orden unificada ocupa **la fila del pedido
  más viejo** (mismo id y fecha: la deuda conserva su antigüedad), número `UNI-…`, los productos uno debajo del otro con `de_orden`,
  totales sumados (**no se recalculan precios**), `pedidos_catalogo.unificado_de` = lista de los pedidos que reúne (la ven vendedor,
  admin y cliente; si se une una UNI con otro pedido, la lista queda plana). Las otras filas **se borran** (no se cancelan: cancelar le
  baja el puntaje al cliente) con copia completa en `pedidos_unificaciones`; el historial, agenda, cobranza y paradas de ruta pasan a la
  orden unificada. **La mercadería apartada no se toca** (mismos productos; verificado: lo apartado da igual antes y después). Un
  vendedor que une pedidos web sin asignar se los queda. **No se une** (`_pedido_unificable`, una sola regla): clientes distintos,
  cobrados / cancelados, con plata a cuenta, productos cobrados, cuotas, pagos aplicados, financiación o ventas, transferencias sin
  mercadería apartada, comisión especial, cuenta corriente mezclada con comunes, entregados con sin entregar, dos vendedores.
  **No tiene deshacer** (queda la copia para reconstruir a mano). Panel de ventas (`ventas.html`, bloque `#uniJs`): botón "🔗 Unir" en
  la tarjeta (PC) y cartel dentro de Gestionar (PC y app) cuando el cliente tiene 2 o más pedidos sin cobrar; `_uniAbrir(cliente, pedido)`
  abre la ventana, y al unir abre la orden nueva lista para cobrar. La orden muestra de qué pedidos viene (`_uniOrigenes`, `_uniChip`,
  `_uniMgBanner`) y se encuentra buscando cualquiera de los números viejos. Cliente: `js/catalogo-2.js › _catUniOrigenes` ("Reúne tus
  pedidos…" en la lista y el detalle). Admin: `belle.html › _pedUniOrigenes` (etiqueta "🔗 Une N", detalle y buscador); el admin no
  tiene el botón de unir (la función lo dejaría). Banco de pruebas: `scratchpad/uni/t.js` (efímero).
- **"Total con envío" viejo en pedidos editados (2026-12-12, ARREGLADO y aplicado; `docs/sql/2026-12-12-pedido-total-con-envio.sql`).**
  Los pedidos web nacen con `total_con_envio = total + costo_envio`; al editarlos (`pedido_editar_atomico` o un cambio directo) cambiaba
  `total` y `total_con_envio` quedaba viejo. Cobranzas, la ficha del cliente, el puntaje, el pase a incobrable y las cuotas de cuenta
  corriente leen `coalesce(total_con_envio, total)` → usaban el número viejo. Había 176 pedidos así (8 abiertos, 160 cobrados, 8
  cancelados); en los 176 la suma de los productos coincidía con `total`. Ahora: disparador `trg_pedido_total_con_envio` (si cambia
  `total` o `costo_envio` y nadie tocó `total_con_envio` en ese mismo cambio, se mueve la misma diferencia; **es por diferencia a
  propósito**: con recargo de cuenta corriente `cc_generar_cuotas_web` deja `total = total_con_envio` con el envío adentro) y los 176
  corregidos, con el valor viejo de cada uno en `_tce_antes_20261212`. Los pedidos que carga el vendedor siguen con `total_con_envio`
  vacío.
- **REGLA DE ENVÍOS (Ger, 2026-12-12; aplicado en la base y en las tres pantallas).** **Gratis en la ciudad de Córdoba (siempre) y
  a todo el país llevando 5 unidades o más. De 1 a 4 unidades fuera de Córdoba, el cliente paga lo que cobre Andreani**: el vendedor
  va al correo, le pasa ese monto al cliente (suele ser menos de $10.000) y lo paga ahí. **Esa plata NO se suma al saldo ni a la caja
  del vendedor, ni al total del pedido** (Ger: "no sirve sumarle ese dinero al vendedor si después lo paga en Andreani"). Lo que hay:
  - **Catálogo** (`js/catalogo-1.js › _catCobRefrescarEntregas`): la opción Andreani es GRATIS si la zona es de tarifa $0 o si el
    carrito tiene 5 unidades o más (`_envUnidadesCarrito`: perfumes, regalería y combos; no decants ni bonificados); si no, muestra
    "Según Andreani" + el mensaje de `config_pago.andreani_mensaje_default` ("El costo del envío lo cobra Andreani según tu zona. Tu
    vendedor te lo confirma antes de despachar", editable en Cobros y envíos → Configuración) + "Llevando 5 unidades o más, el envío
    es gratis (sumá N más)". El pedido entra con `costo_envio = 0` y `envio_a_confirmar = true`. **Las tarifas de `envios_zonas` ya no
    se le suman a nadie**: solo importa si la zona es de tarifa $0.
  - **Vendedor** (`ventas.html`, bloque `#envioPagaJs`): en Gestionar hay un **desplegable "🚚 Envío"** (Ger lo pidió así: cerrado,
    y al tocarlo se abre) en todos los pedidos no cancelados. Adentro: **"Envío gratis" (marcado por regla general)** y **"Lo paga
    el cliente"**; en esta última el vendedor puede anotar **cuánto cobró Andreani** (`pedidos_catalogo.envio_costo_real`, opcional,
    **solo un dato**: no entra en deuda, saldo, caja ni reportes). `envio_paga` ('cliente' | 'empresa') guarda lo que marcó; sin
    marcar vale gratis, salvo que el pedido web haya venido "según Andreani" (`envio_a_confirmar`) o tenga tarifa vieja. La
    tarjeta del pedido lleva etiqueta solo cuando lo paga el cliente (`_envChip`). Cada cambio queda en el historial del pedido.
    El admin lo ve en el detalle del pedido.
  - `costo_envio > 0` queda solo en pedidos viejos (20 cobrados, 5 cancelados); para esos sigue el disparador
    `trg_pedido_total_con_envio` (saca el envío de `total_con_envio` si lo asume la empresa) y el botón del admin `_adminEnvioPaga`.
  - **Historia, no repetir:** el mismo 12/12 se aplicó y a las horas se deshizo una venta automática `ENV-<pedido>` (segmento
    `envio`) que sumaba el envío al saldo del vendedor (`docs/sql/2026-12-12-envio-cobrado-venta.sql`, marcado como deshecho; lo
    deshace `2026-12-12-envio-segun-andreani.sql`). No anotó ninguna venta. En Reportes y en la caja quedó el código que reconoce
    ese tramo (`envio`, `esEnv`): está inerte.
- **Tarjeta de Navidad al subir la cantidad (2026-12-12, arreglado):** el catálogo le saca la clase `lit` a la caja del precio cuando el
  cliente sube la cantidad y la tarjeta perdía "Precio de Navidad", el precio grande y el recuadro crema. En `navidad.css` la caja se
  busca como `.popt[style*="grid-column"]` (igual que la rotación). Prueba: `scratchpad/nav/cant.js`.
- **Servicios nuevo · "Vendé perfumes con todo resuelto" (2026-12-12, Ger aprobó el concepto en imagen y pidió arrancar por acá).**
  Vive aparte: **`servicios/servicios.js`** (objeto `SV2`) + **`servicios/servicios.css`** (prefijo `sv2-`). Los trae
  `abrirServicios()` de `js/catalogo-1.js` la primera vez que se abre (`_sv2Cargar`, versión en `_SV2_V`); **si no cargan, queda la
  pantalla anterior** (`_svRender`, sigue en el archivo como respaldo junto con su CSS `.sv-*` de `index.html`). Se dibuja de nuevo
  en cada apertura (toma la sesión y los precios del momento) dentro del mismo `#serviciosOverlay` (misma apertura, cierre y botón
  atrás de siempre). Va siempre en claro, con colores propios. Secciones: portada (botón "Crear mi cuenta gratis" → Mi cuenta; con
  sesión dice "Ir al catálogo") · índice que acompaña y marca la sección · **5 pasos** · **calculadora de ganancia** · **beneficios en
  6 grupos** (precio, pago, entrega, para vender, para aprender, atención) · herramientas (catálogo con tu marca, tarjetas, quiz,
  comparador, buscador de parecidos) · **preguntas frecuentes** · cierre.
  **Regla: todo lo que dice tiene que ser cierto en el sistema.** Los textos fijos están arriba del archivo (`PASOS`, `GRUPOS`,
  `PREGUNTAS`): si cambia una condición comercial se cambia ahí. La calculadora **no inventa precios**: usa `calcP()` y la regla de
  `getBestSeg` (3 o más unidades EN TOTAL = precio x3, 10 o más = x10: **se suman aunque sean perfumes distintos**; cliente con precio
  mayorista = x10 desde 1). Elige hasta 8 perfumes con stock, sin oferta activa, con los tres precios distintos, hasta 2 por marca,
  y sin sesión deja afuera los internacionales (`_soloLista`). "Venta sugerida" = precio de lista. El catálogo con tu marca se
  habilita por cliente (`puede_crear_catalogos`): quien lo tiene va a "Mis catálogos" (`_catForzarTab`), el resto lo pide por WhatsApp.
  Los números de la portada (+700 perfumes, +65 marcas) se cuentan del catálogo cargado, redondeados para abajo.
  **Condiciones que confirmó Ger (2026-12-12) y hay que respetar en cualquier texto para clientes:** "pagás al recibir" vale SOLO
  para las entregas en mano; **los envíos por correo se pagan antes de despachar** · entrega en la ciudad de Córdoba **en el día o a
  más tardar al día siguiente**, o retiro por el local en el día · por Andreani, **entre 3 y 5 días hábiles** según el lugar ·
  sin mínimo de compra, efectivo o transferencia y cuotas a coordinar con el vendedor: bien así · el catálogo con tu marca **se lo
  tiene que pedir al vendedor** para que se lo habilite · **NO decir nada de cambios por producto dañado** (en la práctica se
  cambia, pero publicarlo invita a que rompan lo que no les gustó y pidan cambio; Ger lo pidió expreso: ni en preguntas frecuentes
  ni en ningún lado) · el ejemplo que abre la calculadora deja unos **$20.000 por unidad** (`META` en `servicios.js`: "ni tan poco
  ni irreal").
  Bancos de prueba (efímeros): `scratchpad/sa/sv.js <pc|cel> [oscuro]` (`ROTO=1` prueba el respaldo) y `sv2.js` (con sesión, mayorista
  y botón atrás). Maquetas del concepto: `docs/maquetas/servicios-academia/`.
- **Academia Belle nueva · "El museo y escuela del perfume" (2026-12-12, Ger aprobó el concepto en imagen: "me encantó todo";
  la fachada la rechazó una vez —"parece una IGLESIA"— y aprobó la segunda).** Vive aparte, en **`academia/`**:
  `academia.js` (motor, objeto `AC2`) + `academia.css` (prefijo `ac2-`, siempre en claro) + **`datos/`** (el contenido:
  `salas-1.js` salas 1–6, `salas-2.js` 7–12, `salas-3.js` 13–18, `extras.js` gimnasio / glosario / mitos / preguntas de clientes /
  "adiviná la nota"; el formato y las **reglas de escritura** están en `datos/LEEME.md` y se comprueban con
  `node academia/datos/validar.js academia/datos/*.js`, que tiene que terminar en `OK`). Lo trae `abrirAcademia()` de
  `js/catalogo-1.js` la primera vez (`_ac2Cargar`, versión `_AC2_V`); **si no carga, queda la Academia anterior** (`_acRender` y sus
  6 salas, que siguen en `catalogo-1.js`). Qué tiene: entrada con la fachada (SVG dentro de `academia.js`, `FACHADA`) · **pasaporte**
  con un sello por sala y nivel (Visitante → Aprendiz → Conocedor → Experto → Nariz de oro → Maestro perfumista) · plano con
  **5 alas y 18 salas** (lista `SALAS` del motor: id, ala, color, título, bajada) · cada sala = 9 a 12 piezas + **"Olelo en el
  catálogo"** (perfumes reales con stock cuyas `notas` tienen las de la sala, uno por marca, sin precios; tocar abre la ficha) +
  ejercicio con pasos para tildar + **examen** (5 preguntas al azar de 6, con 4 bien se sella) + dato para contarle a un cliente ·
  **Gimnasio de la nariz** (30 ejercicios) · **Sala de exámenes** (contrarreloj de 60 s, adiviná la nota, verdadero o falso y el
  **examen final**: 20 preguntas, se aprueba con 16, se abre con 12 salas selladas) · **Biblioteca** (glosario con buscador, mitos,
  preguntas de clientes) · **diploma** con el nombre del cliente (lienzo → descargar o compartir). Cuatro salas enganchan las
  experiencias interactivas de la Academia vieja (`extra` en `SALAS`: pirámide → "Cómo huele con las horas", notas → enciclopedia
  con fotos, familias, concentraciones): se abren adentro y "← Todas las salas" (`_acIr("hub")`) vuelve a la sala nueva.
  **Reglas:** sin sesión se ve la entrada y **la Sala 1 (abierta para todos)**; el resto pide cuenta (como la Academia vieja).
  **El avance se guarda en el aparato** (`localStorage belle_ac2_<id del cliente>`) **y, con cuenta, en la base** (pedido de Ger,
  2026-12-12): tabla `academia_avance` (una fila por cliente; nadie la toca directo) y las funciones `academia_avance_leer()` /
  `academia_avance_guardar(p_datos)`, donde cada cliente llega solo a lo suyo. Al abrir, el motor trae lo de la cuenta y lo junta con
  lo del aparato (`traer` / `unir` / `limpio` en `academia.js`: queda lo mejor de los dos y lo que viene de la base se revisa); cada
  cambio se sube (`subir`, con 0,9 s de espera). **La base nunca deja perder algo ganado** (sello, mejor nota, examen final, marcas),
  aunque entre un aparato con datos viejos. Lo que hizo sin cuenta (la Sala 1) pasa a su cuenta cuando inicia sesión
  (`belle_ac2_visita`). Si la base no contesta, sigue andando con lo del aparato. El equipo puede leer la tabla (`sellos`, `final_ok`)
  para ver quién avanzó. **Base APLICADA el 2026-12-12** (`docs/sql/2026-12-12-academia-avance.sql`), después de probarla en seco como cliente, otro
  cliente, vendedor y anónimo. Para ver quién avanzó: `select cliente_id, sellos, final_ok, updated_at from academia_avance`.
  Prueba con base simulada: `scratchpad/aca/m.js`. Cada vista se anota en la pila de ventanas del catálogo
  (`ac2v1`, `ac2v2`…): **el atrás del celular vuelve un paso** y recién en la entrada cierra la Academia. El contenido NO afirma nada
  de cómo trabaja Belle (envíos, pagos, cambios), no nombra pares "X se parece a Y" y evita las palabras prohibidas: **si se agrega
  o corrige contenido, respetar `datos/LEEME.md` y pasar el validador.** Los íconos son dibujos del motor (`IC`), no emojis.
  **Fachada: lo que la hacía iglesia y no hay que repetir** = cruz o "+" en el frontón, portón en arco, ventanas en arco, edificio
  angosto y alto. Maquetas: `docs/maquetas/servicios-academia/`. Bancos de prueba (efímeros): `scratchpad/aca/t.js <pc|cel> [anon]`
  (`SALA=<id>`: recorre una sala, rinde mal y bien, prueba el atrás y las tres salas especiales) y `v.js` (salas viejas enganchadas,
  abrir un perfume, `ROTO=1` = respaldo).
- **PENDIENTES que anotó Ger el 2026-12-12 (están en la lista de tareas):** (a) pestaña **Servicios**: **HECHA** (punto de arriba); (b) **Academia Belle**: **HECHA** (punto de arriba; pedido original: "que
  entres y parezca que estás entrando a un museo, a una academia": mucha información de perfumes, notas, combinaciones, olores,
  ejercicios y VARIOS quiz); (c) unificar órdenes de un mismo cliente: **HECHO** (ver el punto de arriba). Hecho ese mismo día:
  **estadísticas de campañas que cambian de productos solas** (Navidad, rotación): `_campStatsCargar` contaba solo con los
  productos de HOY (`ofertas_campania_productos`) sobre todo el período → para Navidad daba 1 pedido / $54.000 cuando eran 21
  pedidos / 23 unidades / $1.315.500. Ahora, si la campaña es `navidad` o `rotacion`, trae `navidad_rotacion` /
  `rotacion_historial` (producto, desde, hasta) y cada venta cuenta solo si el producto estaba en oferta en ese momento (`C.hist`,
  `enOferta`); el período arranca en la primera publicación. Verificado contra SQL, no con la sesión de Ger en el panel. Y
  los **incobrables / suspendidos ya no aparecen en Dormidos ni Enfriados** (`ventas.html › _cdCargar`, mapa `_noIr`); Ger ya marcó a
  Acevedo (cliente 835: puntaje 5, bloqueado, ORD-384352 cancelado y en `incobrables`).
- **Internacionales: sin sesión, solo precio de lista (2026-12-08, pedido de Ger; "en la pestaña de internacionales nomás, por ahora").**
  Vale para los productos con `cat_catalogo = 'internacionales'` (se ven así en su pestaña y en cualquier lugar donde aparezcan: búsqueda,
  destacados del inicio, trío, quiz, compartir). `js/catalogo-1.js`: `_soloLista(p)` (no hay `_catCliente` + internacional), `calcP` iguala
  x3 y x10 al de lista y marca `r.solo_lista` (así el **carrito también cobra lista**: si no, al sumar 3 o 10 unidades se veía el precio
  escondido; el servidor acepta, lista está por encima del mayorista), `renderCard` muestra los TRES recuadros (Ger, mismo día: "que aparezcan pero que adentro diga
  loguearse"): x10 y x3 sin precio, con "Iniciá sesión para ver" chiquito adentro (`_slPopt` / `_slTxt`, clase `.sl-bloq`, abre
  `toggleMiCuenta`), y el de lista con su precio (o la oferta con su tachado); lo mismo en el trío y en los destacados del inicio;
  `_slVista(r)` pone pm/pe en 0 para las pantallas que listan "x10 / x3"; `_slRefrescar()` redibuja listado o inicio al iniciar sesión
  (`_catFinalizarCargaCliente`, solo si se llegó a mostrar algo como invitado: `window._slVisto`) y al cerrarla (`SIGNED_OUT`). El panel del
  vendedor no cambia. **Ojo:** los números x3 / x10 siguen viajando en los datos públicos de productos (alguien técnico los ve en el
  navegador); esconderlos de verdad pide tocar lo que devuelve la base a quien no inició sesión. Para sumar otra pestaña: ampliar `_soloLista`.
- **Las 4 tarjetas del inicio sin demora (2026-12-08, Ger: "cuando se abre la web tarda en mostrarse el inicio, sobre todo los 4
  recuadros tardan en mostrar imágenes"):** la "vidriera" (`index.html`, script después de `#hbRects .hb-ph img.plate`) esperaba a que
  llegara el catálogo entero (`allProds`) y después pasaba cada foto por un lienzo (sacar el fondo + color dominante), justo mientras se
  arma el catálogo: en un celular 4× más lento las fotos salían a los 6 s. Ahora: (1) con el diseño nuevo (`html.nv`) NO se usa el lienzo
  (`sinLienzo()`: la foto va sobre recuadro blanco y el fondo de la tarjeta es fijo, el recorte no se veía); (2) apenas aparecen las
  tarjetas se muestra una foto de `INI` (fotos chicas de `fotos/mini` de productos que se venden bien, armada con SQL el 2026-12-08: si
  alguno se queda sin stock no pasa nada, la rotación sigue con los que hay); (3) si el catálogo rearma el inicio, `reponer()` deja la
  misma foto sin animación; (4) el MutationObserver ya no se reprograma con cada cambio (corre a lo sumo cada 80 ms). **Ojo (arreglado el mismo día):** con eso `arranque()` corría cada 80 ms y rehacía `pools()` (calcP de todo el catálogo) en cada pasada: ~700 calcP por segundo con la página quieta. Ahora `pools()` se rehace solo si cambia la cantidad de productos / combos (`VID.nP`) y `arranque()` sale enseguida si no hay nada que hacer. Medir siempre con un contador sobre `calcP` (`scratchpad/nav/urg.js`) después de tocar algo que corre con MutationObserver. Medido: 6,3 s → 1,5 s
  en celular lento, 3,5 s → 0,6 s en uno normal. Para renovar la lista `INI`: productos con stock ≥ 3 más vendidos en 60 días por
  `cat_catalogo` + regalería + combos, nombre del archivo sin extensión (tiene que existir en `fotos/mini`).
- **Fotos WebP → JPG (2026-12-07, pedido de Ger):** el bot de WhatsApp avisa cada lunes ("MANTENIMIENTO (no es un cliente): hay N fotos
  del catálogo en WebP…", tabla `wa_avisos`, tipo `fotos_webp`) porque WhatsApp no manda WebP y esos perfumes salen sin foto. Había 58,
  subidas entre el 18/11 y el 5/12 por alguna herramienta que NO es la subida del panel (esa guarda JPG); el `scripts/convertir-fotos.py`
  que nombra el aviso no está en este repo y `belle-webp-fix` está apagada. Se convirtieron: JPG q90 sobre blanco, subidas al bucket
  `productos` como `productos_<id>_<azar>.jpg`, `productos_priv.imagen_url` cambiado solo si seguía la WebP vieja; las WebP viejas quedan en
  el bucket. Antes y después: `docs/sql/2026-12-07-fotos-webp-a-jpg.csv`. También se rehicieron sus fotos chicas (`fotos/mini`).
  **Cómo se hizo (para repetirlo):** convertir acá, publicarlas un rato en el sitio (`fotos/temp-jpg/`), una función de un solo uso las copia
  al bucket con la clave del servidor (llamada desde la base con `net.http_post` + secreto `belle_cron_secret` del Vault, como `respaldo-leer`),
  verificar byte por byte, actualizar con SQL y borrar todo lo temporal. Desde esta sesión `distribuidorabelle.com` no se puede abrir (proxy).
- **Menú de abajo flotante del catálogo** (2026-12-04): `index.html › #bmFlotaCss` (+ un script chico que pone `title`/`aria-label`). Son
  SOLO estilos sobre la barra de siempre (`#bmBottom`, selectores con el id repetido para ganarle a los temas): píldora de vidrio "en el
  aire", solo íconos. Celular: vidrio cálido, activo con pastilla dorada suave. PC: vidrio blanco bien transparente, lo único dorado es
  el seleccionado (Ger rechazó la versión blanca+dorada, la de nombres al lado y la columna lateral). En PC el `.toast` escondido queda
  detrás de la barra: va oculto cuando no tiene `.show` (se veía como mancha marrón bajo el carrito). `prueba-menu.html` es la maqueta
  (carga el index real y le suma estilos; además prueba `viewport-fit=cover` para dibujar bajo la barra de gestos de Android, que NO
  se pasó al catálogo porque no se pudo probar en un teléfono con gestos).
- **Ayudante de compras · catálogo PDF de STAR** (2026-12-02): STAR manda además de la lista de texto un "Catálogo digital"
  en PDF (una página por marca, tarjetas con nombre, `CÓD.` y `US$ 19,40`). Lo lee `_bcParseStarCatalogo` (se prueba ANTES que
  los otros lectores en `bcCargarArchivo`; devuelve `null` si el PDF no es de ese formato) y lo carga `_bcStarCargar`. El PDF
  corta los nombres largos con "…" (~15%): esos ítems llevan `_truncado`, se intentan completar con nombres ya conocidos del
  proveedor (`_bcStarCompletarNombres`: lista cargada + pedidos anteriores; si hay dos tamaños decide el precio) y su macheo
  manual se recuerda por CÓDIGO (`_bcClavesDe`). Los nombres completos machean igual que la lista de texto (verificado 1635/1635).
- **Ayudante de compras · proveedor MEGAELECTRONICOS (Importadora Americas S.A., 2026-12-21, pedido de Ger).** Manda la lista como
  catálogo en PDF: tarjetas agrupadas por "MARCA: X (n)", con nombre (1 o 2 líneas, cortado con "..."), código y "Pr. A U$ 19,50"; un
  archivo puede traer varios catálogos pegados, cada uno con su portada. Lo lee `_bcParseAmericasCatalogo` (en `js/adm-compras.js`, se
  prueba después del de STAR y antes de los lectores genéricos; devuelve `null` si el PDF no es de ese formato) y lo carga el mismo
  circuito de STAR (`_bcStarCargar`: completa nombres cortados con lo ya conocido del proveedor y recuerda por CÓDIGO los macheos
  corregidos a mano). El nombre se limpia: sin "PERFUME MAS / FEM / UNI (ARABE)" y sin la referencia interna entre paréntesis
  "(480982)"; si lo único cortado fue esa referencia, el nombre cuenta como entero. `MEGAELECTRONICOS` está en el selector de proveedores.
  Probado con la lista real de perfumes masculinos (502 renglones, 99 con el nombre cortado de verdad, 150 machean solos contra los 756
  productos activos), con base de mentira. El macheo es el de siempre (p. ej. un "Elixir" cortado puede quedar con la versión común): se
  corrige a mano y queda guardado por código.
- **Ayudante de compras · AUDITORÍA COMPLETA (2026-12-23, Ger: "un trabajo serio").** Controles automáticos limpios; 5 lecturas
  completas del código (`js/adm-compras.js` + las partes de `belle.html`) y una prueba con la lista REAL de STAR contra el catálogo real
  (`scratchpad/audbc/real.js`, efímero; el catálogo se baja con SQL a un archivo, nunca con curl). **Reglas que salieron (respetarlas):**
  - **Macheo:** además de marca, modelo y ml, separan productos: la **concentración** (familias EDT / EDC / EDP / Parfum-Extrait;
    `_bcConcItem` del renglón, `_bcConcProd` = lo cargado después de la barra; "| Elixir" en el catálogo es versión, no concentración),
    la **versión** (`_BC_VERS`: elixir, intense, absolu, extreme, overdose; "parfum intense" no cuenta), el **tamaño** (±15 %, salvo kits)
    y el **género opuesto** (F contra M; unisex no choca). Todo en `_bcChoca`, que corre en el macheo estricto y en el aproximado
    (en el aproximado el catálogo no traía los ml: el 150 ml iba al de 100). Con la lista real: 79 macheos que iban a otro producto
    (Sauvage EDP → EDT, Le Male Elixir → EDT, 9PM 150 → 100, Eros Pour Femme → Eros) quedan sin equiparar. **Si el catálogo SOLO
    tiene el del otro género, ya NO machea** (antes sí): se equipara a mano y queda guardado.
  - **La memoria de `bcFindInProds` lleva la marca aparte y el código de los cortados** (`_bcFindKey`); el puntaje se lee con
    `_bcScoreDe(item)` (manual o lista propia = 100 %): no volver a leer `_bcFindScoreCache[bcNorm(nombre)]`.
  - **Toda pantalla que guarde o lea un macheo manual usa `_bcMK(renglón)`** (código en los cortados, nombre + género si la lista lo
    trae, nombre). Nunca `bcNorm(nombre)`. La Comparativa machea con el renglón real (`bcProveedores[r.baseKey][r.baseIdx]`).
  - **Producto de una línea del pedido = `_bcProdDeLinea(prov, línea)`** (lista propia → manual → automático): lo usan la confirmación,
    el Excel, Analizar, el ahorro y "ya pedido". Lo ya pedido por producto en todo el borrador: `_bcYaPedidoPorProd()`.
  - **Reposición, plan y acciones rápidas:** `stock_actual` YA es lo disponible (nunca restar `reserva`); lo vendido en combos cuenta
    por componente y un decant consume 5 ml del frasco (como Reportes); un agotado usa el mejor ritmo de 30/60/90 días; se descuenta
    lo que ya está en los pedidos del borrador ("🛒 N ya en el pedido"). `_bcCargarVentasRepo` encola los pedidos y, si falla, deja
    una memoria vacía por 2 minutos (sin bucles).
  - **Cargar en tanda** (plan, Reposición, sugerencias): `_bcCargarTanda` + `_bcItDeOp(op)` (valida que el índice siga siendo el mismo
    producto); no pisa una cantidad mayor ya cargada, no le cambia el precio a la lista y redibuja una vez. Un renglón con precio 0 no
    es opción de compra. "Dejar solo el más barato" deja la cantidad MAYOR que estaba pedida.
  - **Cambios de lista:** "Sumar", "Precios bajos" y los precios propios pasan el precio nuevo al pedido (`_bcPedidoSyncPrecios`);
    "Sumar" toma la oferta de la lista nueva; al reemplazar, el renglón toma el nombre nuevo y dos que caen en el mismo se suman; el
    .txt / texto / PDF / OCR arman los renglones con `_bcItemsDeParse` (código, marca, stock); de los dos lectores de texto gana el que
    lea más. Eliminar un proveedor avisa cuánto pedido se pierde. Las memorias de "más barato" se rehacen con `_bcListaVer` +
    `_bcDatosVer` (se suben al cambiar lista, macheo, precio o borrador).
  - **Lector de texto (`comprasParseAnyText`):** un renglón que termina en precio no es título de marca; OFERTAS / NOVEDADES… no son
    marca; "$25" y "$22.5" valen; la línea de oferta de un producto que ya estaba lo actualiza; se conserva "(6pcs)". Probado: la lista
    real de STAR sale idéntica (1.181 renglones).
  - **Borradores (`belle.html`):** se sube SOLO el borrador que cambió (`_sucio`, huella `_draftSig`), y antes se mira la base: si otro
    aparato lo guardó después (`_baseTs`), lo de este equipo queda como «… (copia de este equipo)» y se muestra la otra versión
    (`_draftConflicto`). Sin cambios no se toca la fecha. Al volver a la pestaña se trae lo del otro aparato (`_draftRefrescarSiCambio`).
    Cambiar / crear / borrar borrador guarda antes lo último. `_draftSnapshotNow` solo copia si la pantalla ES ese borrador
    (`window._draftCargado`). **No volver a subir todos los borradores en cada guardado.**
  - **Macheos manuales:** se suben solo las claves tocadas (`_bcMatchesPend`, también en el aparato), mezcladas clave por clave con la
    base (`_bcMatchesSubir`); nunca el objeto entero.
  - **Confirmar pedido en UN paso:** `_bcConfirmarPedidoFinal` llama a `rpc/pedido_proveedor_crear(p_token, p_pedido, p_items, p_usuario)`
    (`docs/sql/2026-12-23-pedido-proveedor-crear.sql`: cabecera + renglones + "en viaje" en una transacción, con identificador; mismo
    lote reintentado = no duplica; `NRO_EXISTE`). **APLICADA el 2026-12-23 con el OK de Ger** y probada en seco después de instalada
    (2 renglones, "en viaje" +2, reintento = `repetida`; anónimos sin permiso; tabla `pedidos_proveedor_lotes` con RLS y sin acceso
    directo). Si alguna vez faltara, el panel lo detecta (PGRST202) y usa el camino viejo (`_bcConfPedidoViejo`, sin reintento a ciegas
    del "en viaje"). Al producto oculto recién creado se le engancha el macheo con la clave de la confirmación.
  - "Editar matches" de un pedido (`cpGuardarMatchesExistente`) mueve lo que el renglón TIENE en viaje (`_ppEnViajeDe`), no lo pedido.
  - Banco: `scratchpad/audbc/caso.js` (confirmar nuevo / reintento con el mismo identificador / camino viejo, repetido, borradores sin
    cambios y con conflicto, macheos clave por clave) + `parse.js` (lector de texto) + `real.js`. `pags.js`: solo cambia el Ayudante.
  - **Mejoras del mismo día:** **↩ Deshacer** la última carga / borrado de lista (`_bcGuardarDeshacer` antes de `bcGuardarProveedor`,
    precios propios, eliminar y limpiar; `bcDeshacerCarga`; botón en la fila de proveedores, por borrador, 6 h) · **renglones no
    leídos** del texto (`comprasParseAnyText` deja `window._bcUltNoLeidos`; chip «⚠️ Ver no leídos» → `bcVerNoLeidos`) · estado del
    guardado en cada pestaña de borrador (● amarillo = sin subir, ☁ verde + hora = en la nube) y **⧉ Duplicar borrador**
    (`draftDuplicar`) · filtro **«🛒 Solo lo que pedí»** con unidades y subtotal en la Lista (`_bcListaPedF`) · **💡 Optimizar el
    pedido** (`_bcOptimizarCalc` / `bcOptimizarAbrir` / `bcOptimizarAplicar`: mismo producto ≥3 % más barato en otra lista cargada; mueve
    la cantidad y la saca del caro) · aviso rojo en la Lista si el producto equiparado no es el mismo frasco (`_bcChocaTag`) · el
    WhatsApp del pedido lleva el código · `bcToggleLista` guarda siempre el nombre del renglón de la lista. Banco: `caso2.js`.
- **Auditoría del día 2026-12-23 (pedido STAR + ingreso parcial + avisos), lo que salió:** todo cuadra (PED-839990 entró por el
  camino viejo porque la función se instaló 16 min después; "en viaje" = pedidos en los 106 productos; el ingreso parcial general sumó
  102 u y bajó 102 de viaje; aviso «Llegó mercadería» a los 551 con cuenta sin repetir lo de las 48 hs; chequeo diario limpio).
  **REGLA DE GER: todo producto nuevo que crea el Ayudante nace OCULTO y A COSTO (logística y ganancias en 0, Árabes por defecto) A
  PROPÓSITO: Ger le pone el precio y carga los datos después. No "arreglarlo", no copiarle márgenes y NUNCA dejarlo público.** (Se
  probó copiar márgenes de parecidos el 23/12 y Ger lo rechazó: se revirtió.) (2) **Los «avisame cuando ingrese» no mandan WhatsApp desde agosto:** el
  disparador `fn_aviso_reingreso_stock` deja la noti en la campanita y marca `avisos_stock.avisado = true` en el acto, y el barrido de
  WhatsApp (`belle-whatsapp/avisar-stock`, cada 10 min) solo mira `avisado = false` → nunca le queda nada (~160 avisos solo por campanita).
  **ARREGLADO como lo pidió Ger (aplicado el 2026-12-23, `docs/sql/2026-12-23-avisos-stock-whatsapp-vendedor.sql`): el WhatsApp lo manda
  el VENDEDOR A MANO, no el bot.** Cuando el producto vuelve a tener stock, `fn_aviso_reingreso_stock`: campanita al cliente con cuenta
  (UNA por persona y producto aunque lo haya pedido varias veces), `avisado = true` (también los del bot sin cuenta → el bot ya no manda
  nada solo) y `avisos_stock.wa_estado = 'pendiente'` si tiene número; al vendedor asignado del cliente (o a los de `caja_vendedores` si no
  tiene) le llega `notificaciones_staff` tipo `aviso_wa` (link `avisos`) + push. En `ventas.html › Avisos` arriba va **"📲 WhatsApp para
  enviar"** (`_awaPendientes` / `_awaCargar` / `_awaEnviar` / `_awaOmitir`): abre `wa.me` con el mensaje armado (nombre, producto, link
  `?producto=<id>`) y marca `wa_estado = 'enviado'` / `'omitido'` + `wa_at` / `wa_por` (con filtro `wa_estado=eq.pendiente`: no se
  marca dos veces). El punto del menú Avisos y la campanita de la app llevan ahí. Banco: `docs/herramientas/panel-pruebas/avisos-wa.js`. (3) Borradores con renglones YA pedidos (quedaron del guardado viejo que pisaba borradores): «Borrador 2» con los 24 de
  PED-501434 y «Borrador 4» con 3 de PED-839990.
- **Ayudante de compras · ordenar la lista de un proveedor (2026-12-21, pedido de Ger** al sumar las 3 listas de MEGAELECTRONICOS
  —masc, fem y uni— que salían una detrás de la otra). Selector "Orden" de `bcRenderListaCompleta`: como vino la lista · **Relevancia**
  (primero lo equiparado que se vende, de categoría alta y con poco stock; después marcas que trabajamos; al final lo desconocido) ·
  **Más vendidos (90 días)** (`_bcVentasAgg`, la misma carga del motor de reposición; muestra "🔥 N en 90 d" en la fila) · **A → Z** /
  **Z → A** · por marca · por género · más barato / más caro · mayor ahorro · sin stock primero · sin equiparar primero. Se recuerda
  en `localStorage belle_bc_lista_orden`. La clave de cada renglón se calcula una vez (no llamar `bcFindInProds` dentro del `sort`).
- **Auditoría completa de `belle.html` (2026-12-19, pedido de Ger: "pestaña por pestaña, sin errores ni fisuras").** Cómo se hizo
  (herramientas guardadas en `docs/herramientas/panel-pruebas/auditoria/`, leer el `LEEME.md` de la carpeta de arriba): todas las
  llamadas a la base contra el esquema real, ESLint de variables y funciones que no existen, botones que llaman a funciones que no
  existen, recorrido de las 42 pantallas tocando cada botón con una base de mentira estricta, y lectura del código tramo por tramo.
  **Reglas que salieron de ahí (respetarlas en cualquier cambio del panel):**
  - **La base devuelve como mucho 1.000 filas por consulta**, aunque se pida `limit=5000`. `apiGet` con `limit` mayor a 1000 pagina solo
    (`_apiGetTandas`); `apiGetAll` trae todo. Las dos ordenan sin empates (`_apiOrdenEstable`; las tablas sin `id` están en
    `_API_SIN_ID`: **si se suma una tabla sin columna `id`, agregarla ahí**).
  - **"Hoy" es `_hoyAR()`**, nunca `new Date().toISOString().slice(0,10)` (después de las 21 hs da mañana). Fechas de un campo de
    fecha: `_isoLocal(d)`. Todo filtro de `created_at` armado con una fecha lleva `-03:00`.
  - **Stock: nunca escribir un valor absoluto tomado de la memoria del panel.** Siempre la diferencia, por `patchStockFresco` /
    `ajustar_stock` (ajuste rápido 📦: `window._stkMostrado`; `adjField`; Reclamos: `_recLlego`).
  - **Las ventas de períodos cerrados tienen estado `archivada_periodo`**: toda pantalla que liste "ventas confirmadas" las incluye.
  - **Una consulta de plata que falla NO es una lista vacía**: Reportes (`_repResumenRango(s)`), Cobranzas (`_cbzCargar`) y el
    Diagnóstico avisan "no se pudo" en vez de mostrar de menos. No volver a poner `.catch(function(){return [];})` en esas.
  - **Un pedido financiado** (tiene fila en `financiaciones`) no se marca cobrado desde el admin y al cancelarlo se devuelve lo
    apartado, no lo "vendido" (`_devolverStockPlan` lee `financiaciones`).
  - Recepción de pedidos: **siempre por el servidor** (`_doAgregarAlStock`), también cuando no llegó nada. Producto nuevo desde un
    pedido: `procesarNuevoProducto` limpia el formulario con `openProdModal(null)` y `guardarNuevoProdFromModal` guarda los mismos
    campos que `saveProd`.
  - Categorías: el botón del panel llama a `categorias_recalcular` (vista previa y aplicar); no hay otra cuenta en el panel.
  - Cierre de período: se cierra SIEMPRE para los tres (se sacaron las casillas: el servidor cambiaba el período para todos y
    archivaba solo a los marcados).
  - No se elimina un cliente con pagos registrados; no se importan fichas encima de las ya cargadas; una ficha no se guarda si no
    terminó de cargar (`window._fichaCargadaProd`); editar un banner no lo publica.
  - **Productos en viaje (pestaña):** se sacaron "+ Stock" y "+ Todos al stock" (sumaban por fuera del control y del servidor;
    nunca se usaron). La mercadería entra SOLO por Controlar → Agregar al stock. "Cambiar" producto usa `_ppEnViajeDe` + `_pvAjustarEnViaje`.
  - Un pedido transferido **sin reserva** (`_pedSinReserva`) no devuelve stock al cancelarlo o eliminarlo (lo no vendido nunca se apartó).
  - Reactivar un pedido cancelado controla el stock antes (lectura fresca) y no reactiva si no alcanza.
  - Editor de campañas (`js/adm-campanias.js`): al guardar una campaña que ya existe NO se mandan `activa` / `mostrar_pestana` y se
    conserva `plantilla_textos.rot` / `.arbol` (lo escribe la base); si cambia el tipo general se reescriben todos los productos
    (`CE._tipoBD`); los renglones viejos de un combo se leen de la base antes de reemplazarlos.
  - "Visible" (`activo:true`) se manda **solo al crear**: banners (`destGuardarPanel`) y secciones del inicio (`_homeGuardarSeccion`).
  - Reportes: Márgenes separa gastos operativos / capital / devoluciones como Panorama y costea las cuotas de financiación
    (las consultas que costean traen `id,nro_orden,combo_id` y esperan `_repObtenerAplicaciones`). Subir `V` en los stubs al tocar
    `js/adm-reportes.js` o `js/adm-campanias.js`.
  - Ayudante de compras: confirmar un pedido borra la cabecera si no entró ningún renglón y corrige el total si entró una parte;
    las sugerencias cuentan solo ventas vigentes (y ahora todas: antes venían cortadas a 1.000).
  - **Campanita del equipo (admin `_admAbrirNotis`, vendedor `_appAbrirNotis`; arreglado el 2026-12-19, lo encontró Ger: "aparecen 4
    sin leer"):** se mostraban las últimas 50 y se marcaban leídas SOLO esas; una sin leer que quedaba más atrás no se veía nunca
    y el numerito no bajaba (el admin tenía 4 del 17/12 detrás de 111 más nuevas; David, 1.615 desde agosto). Ahora se traen
    además todas las sin leer (van arriba, "Sin leer de antes") y al abrir se marca por filtro todo lo anterior a ese momento.
    **Regla: un contador de "sin leer" y la acción que lo baja tienen que mirar el MISMO conjunto** (no "cuento todo, marco lo
    que muestro"). La auditoría no lo vio porque no da error ni toca plata: solo aparece con datos acumulados. Al auditar, probar
    también con MUCHOS datos viejos, no solo con una base chica.
  **Quedó sin arreglar, a propósito (necesita decisión de Ger o un cambio en el servidor):** saldo NEGATIVO de un vendedor no se
  arrastra al cerrar el período (`cerrar_periodo`: `if v_saldo > 0`), y Ger dijo que el negativo de David es válido · cancelar un
  pedido financiado no toca el plan de cuotas · `recAprobarYAplicar` y generar plan de cuotas de cuenta corriente son varias
  escrituras sueltas · Registros históricos puede contar dos veces venta + pedido cobrado · prender / apagar una campaña cambia la
  pestaña sin mirar si estaba oculta · en Reportes, cambiar de período mientras carga uno lento puede dejar en pantalla los números del anterior (no hay control de "sigue vigente" en los `_repCargar*`) · confirmar pedido del Ayudante y guardar el control siguen siendo varias escrituras desde el navegador · código sin entrada (`epr*`, `gw*`, `inc*`, `_cp*`, páginas `destacados`, `incidencias`,
  `estadisticas`, `cotiz-historial`). `ventas.html` y `marcela.html` se auditaron después (punto siguiente).
- **Auditoría de `ventas.html` y `marcela.html` (2026-12-20, pedido de Ger).** Mismo método que la del admin: controles
  automáticos (`chk.js`, `ext.js` + `val.js` = `PROBLEMAS 0` en los dos, ESLint, botones) + lectura completa por tramos +
  bancos con base de mentira (`docs/herramientas/panel-pruebas/cobros-vend.js`, `varios-vend.js`, `viaje-vend.js`). No se
  tocó la base. **Reglas que salieron (valen para los tres paneles):**
  - **Corte de señal:** `api()` de `ventas.html` tira `Error("Sin conexión (…)")` con `esRed=true`; `_esFalloDeRed(e)` ahora lo
    reconoce (antes solo daba "sí" con el teléfono totalmente sin red: con señal mala la venta sin señal no entraba a la cola).
    **Toda rama que decida "¿fue la conexión o lo rechazó el servidor?" pasa por `_esFalloDeRed`.**
  - **Reintento = mismo identificador.** `_txEnviar` (ventas y admin) arma una "firma" de lo que se quiso hacer (`_txFirma`:
    pedidos + monto + forma + cliente; NO depende del estado del pedido) y, si el envío anterior con esa firma se quedó sin
    respuesta (`window._txPend`, 15 min), reusa su identificador: el servidor contesta `repetida` y no aplica dos veces.
    **No pasarle a `_txEnviar` un identificador "fijo" por pantalla ni sacar la firma del estado leído.** Un rechazo del
    servidor limpia el pendiente (también `_altaPend` del alta de pedido).
  - **Plata a cuenta:** en cualquier cobro "por el pedido" (Gestionar, cuenta corriente por productos, cobro en ruta), si el
    pedido ya tiene plata a cuenta (cobrado − suma de los productos ya cobrados > 0), lo nuevo se anota como PAGO + aplicación
    por lo que falta, no como "el pedido entero otra vez" (ORD-178452). Los casos están en `cobros-vend.js` (A, B, I2).
  - **"Saldado" = no queda ningún renglón sin cobrar** (no "99 % de la plata"); los renglones de $0 (regalos) entran solos.
  - **Un pedido con plan de cuotas activo (`financiaciones`) no se cobra por ningún otro camino** (Gestionar, ruta, pago
    repartido): solo por el plan. Un pedido ya `cobrado` solo se entrega.
  - **`transferida_por_id = 3` (Marcela) no se pisa nunca** al cobrar o transferir: de ahí sale su comisión
    (`_txComision(tx, ped)` en toda rama que deja un pedido saldado).
  - **Una lectura que falla NO es "no hay nada"**: `api()` devuelve `null` en un GET fallido y `apiGetAll` devuelve lo que
    alcanzó a traer marcado con `._incompleta`. Usar `_leidoOk(x)` antes de mostrar plata / deuda ("No se pudo cargar" +
    reintentar) y SIEMPRE antes de escribir en base a una lista (Rutas sacaba del reparto todos los pedidos si no podía
    leer los borradores).
  - **Pago repartido entre pedidos** (`_vcFIFOConfirmarPago`): si un pedido cambió desde que se abrió la ventana, no se guarda
    nada (`PEDIDO_CAMBIO`) y hay que abrirla de nuevo.
  - **Cola de ventas sin señal:** una venta que YA entró no se marca con error si falla un paso posterior (`_entro`).
  - Editar un pedido no manda `notas` salvo que el vendedor haya escrito algo; el mismo producto en dos renglones (UNI-) se suma.
  - Stock: `_cpConfirmar` ("Costo de producto") va por `patchStockFresco`; la entrega de un plan (`_finEntregarPlan`) respeta
    `_pedSinReserva` y los productos ya cobrados.
  - Control de pedido del vendedor: lo que no se macheó a mano conserva el producto que ya tenía (no el adivinado por parecido);
    los `es_nuevo` del Ayudante arrancan "Nuevo".
  - **Campanita de la PC del vendedor** (`abrirVNotif` / `_vNotifBadge`): lee `notificaciones_staff` con la misma regla que la de
    la app (nunca cargaba nada).
  - Un vendedor no desbloquea a un cliente incobrable (`_cliEsIncobrableV`).
  - Devoluciones: lo ya `aplicado` no se reabre ni se cancela.
  - El inicio del período sale de `historial_periodos.fecha_cierre` (no del saldo arrastrado de David).
  - **Panel de Marcela (`marcela.html`):** solo entra el rol `deposito` y ve Catálogo, Comisiones, Depósito y Pedidos en viaje
    (el resto del archivo —cancelar / editar pedidos, control de pedidos, dinero, gastos, reclamos— no tiene entrada). **Transferir
    el carrito a David** (`marcTransferirCarrito`) va en UNA llamada a `pedido_crear_atomico` (antes apartaba producto por
    producto y después creaba el pedido): ajustes con `exacto:true` (si el disponible no alcanza no guarda nada; antes se podía
    apartar más de lo que había), las cajas apartan sus unidades, identificador que se reusa si se cortó la señal
    (`window._marcAltaPend`) y traba de doble toque. Probado contra la función real en un `DO … raise exception`. Banco:
    `docs/herramientas/panel-pruebas/marcela.js`. En ese archivo `api()` RECHAZA en un GET fallido (no devuelve null).
  **Sin arreglar, a propósito o por menor:** el selector de plan de cuotas al reservar un pedido de cuenta corriente NUNCA se
  abrió (corre cuando el cliente del carrito ya se limpió): quedó apagado hasta que Ger decida (con un solo plan genera las
  cuotas con recargo sin preguntar) · Rutas: un pedido que está en dos borradores se marca en el primero que lo contenga,
  confirmar ruta no espera el guardado, las pausas automáticas se pisan; los pedidos web sin tomar (`estado_envio =
  'pendiente'`) no aparecen en Rutas · financiación: crear plan tras un fallo puede crear otro, refinanciar cierra el viejo
  antes de crear el nuevo, avisos de cuota vencida duplicados entre vendedores · Historial: el desglose Propias / Web / Transf.
  sale de `ventas.origen` (casi siempre `catalogo`) · condonar mora son dos escrituras · agenda: horas en hora de Londres y
  el numerito cuenta cosas que no se pueden bajar · código sin entrada (cierre de caja viejo `_ccj*` salvo `_ccjCargar`,
  `_ccAplicarPagoACuotasPedido`, `_ecAplicarPagoACuentaFIFO`, `_ccVerificarYConsolidarPedidoCC`, calculadora / cotizaciones /
  encargos, `_vcConfirmarPedido`; en `marcela.html`: `addProdToEditPed` / `filtrarBepProds` y todo lo de las pestañas ocultas) ·
  **Comisiones de Marcela (su pantalla):** `_calcCom` no usa la regla real (`_mcCalc` de `ventas.html`): ignora la comisión
  especial / simple, cuenta regalería y bonificados como perfumes y "Aprobadas" suma toda la historia; lo que se le PAGA sale de
  `gastos_vendedor` y está bien, lo que ella VE puede no coincidir. Falta portar la regla o leer de `gastos_vendedor` · la
  campanita de Marcela no carga nada (hoy nadie le manda avisos) · el tope de cantidad de su carrito es disponible + apartado
  (el servidor ya frena al transferir con reserva).
- **Decisiones de Ger sobre la auditoría de ventas (2026-12-21), hechas:**
  - **Saldo negativo del vendedor se arrastra** al cerrar el período (`cerrar_periodo`: `if round(v_saldo) <> 0`, rendición
    `saldo_arrastrado` con monto negativo; el resumen del historial guarda el saldo real). `docs/sql/2026-12-21-saldo-negativo-arrastre.sql`,
    APLICADO y probado en seco. La vista previa del cierre (`loadCierrePreview`) lo dice: "a favor del vendedor: pasa en negativo".
  - **Cancelar pedido (panel de ventas) = cartel completo** (`_cancAbrir` → `_cancPintar`, `_cancResumen`, `_cancConfirmar`; lo abre
    `cancelarPedidoWeb`): muestra pedido, lo cobrado y lo que falta (lo no cobrado se anula), plan de cuotas y cuotas de cuenta
    corriente (se cierran), cada producto con "vuelve al stock" (destildado = se da de baja: sale de lo apartado / vendido sin sumar al
    disponible, movimiento `salida`; si el pedido figura entregado arranca todo destildado), y obliga a elegir **qué pasa con la plata
    cobrada** — "se la devuelvo" (se borran ventas y cobros: el saldo del vendedor baja) o "queda a favor del cliente" (se borran
    ventas y cobros y entra en el MISMO lote un pago sin pedido por ese monto + `saldos` al cliente: el saldo del vendedor no cambia;
    probado contra la base en seco) — y **el motivo** (botones + nota). Todo va en el lote de `_cancelarPedidoWebEjecutar(pedId, opc)`
    (`financiaciones` → `cancelada`). Si parte de lo cobrado es de un período cerrado, avisa que lo revise Ger. Banco:
    `docs/herramientas/panel-pruebas/cancelar-vend.js`. (El admin y Marcela siguen con su cancelación de siempre.)
  - **Rutas muestra TODOS los pedidos**: la consulta trae también los de envío `pendiente` (web sin tomar y propios sin preparar;
    los cobrados con envío pendiente solo de 30 días) y "Armar ruta" tiene la lista **"📦 Pedidos para sumar a la ruta"**
    (`_rtListaSumarHTML`, Tuyos / Sin tomar). **Sumar un pedido sin dueño a una ruta lo toma** (`_rbTomarParaRuta`: solo si sigue sin
    asignar, queda en el historial "Tomado por X al sumarlo a su ruta"); lo usan los tres caminos (`_rbAgregarSeleccionado`,
    `_rbAgregarPedidoABorrador`, `_rbCrearBorrador`).
  - **Reservar para un cliente con cuenta corriente pregunta SIEMPRE "¿Cómo va a pagar?"** (`_ccReservaPlanAbrir`, reemplaza al
    selector que nunca se abría): pago inmediato (`es_cc:false`) · cuenta corriente en un solo pago a su plazo (`cc_fecha_vencimiento`)
    · cada plan guardado del cliente · plan a medida (cuotas y recargo, el recargo arranca en 0) · lo decido después. Nunca arma
    cuotas ni pone recargo sin que lo elija el vendedor. `ccGenerarCuotasParaPedido` acepta un plan a medida (`{nro_cuotas, recargo_pct}`).
  - **Registrar pago** sigue sumando todos los pedidos abiertos del cliente y además muestra lo que debe de planes de cuotas (aparte:
    se cobra desde el plan) y la deuda total.
- **💲 Asistente de precios (2026-12-21, pedido de Ger)** — Stock y precios: columna 💲 antes de los precios (y el encabezado
  ahora tiene "Total" en Costo USD: antes le faltaba una columna y todo quedaba corrido). `js/adm-precios.js` (`_precioAsistente(id)`):
  1) cómo sale el precio de hoy (la misma fórmula de `calcP` y de `_productos_sync_precios`: costo redondeado × dólar + ganancias,
  lista = (Mercado Libre + x3) ÷ 2) · 2) cómo se vende (30 / 90 / 180 días, cuánto le dura el stock, última venta, por tramo) ·
  3) qué ganan los parecidos (misma categoría y costo ±35 %; mediana de ganancia sobre costo) · 4) sugerencia = mediana de los
  parecidos ajustada por rotación (parado −15 %, stock > 6 meses −10 %, se vende rápido +10 %, S +5 %, N −10 % salvo que se venda) con
  piso de 10 % del costo en el x10. "Usar estos valores" pide confirmación y cambia solo `gan_usd_may` / `gan_usd_med`.
- **Año Nuevo 2027 + vacaciones de logística (2026-12-21, EN PRUEBA; Ger aprobó la imagen y pidió fuegos "más reales").**
  Vive en `anionuevo/` (`anionuevo.js` + `anionuevo.css`, prefijo `an-`, pone `html.an`). Hoy SOLO lo carga
  **`prueba-anio-nuevo.html`** (baja el index real, le saca `#xmCarga` y la espera de Navidad de `#hbJuntoJs`, y suma la carpeta;
  `window._AN_PRUEBA`). Qué hace: (1) **tapa del Inicio**: cielo de noche (`#anCielo`, tapa las fotos del carrusel: `#hbFoto>img`)
  con **fuegos artificiales en un lienzo** (`#anFuegos`, entre las dos capas de sombra de `#hbFoto`): cohete con estela que explota en
  su punto más alto, chispas con gravedad, roce, estela, halo y titileo; tipos peonía, crisantemo, sauce dorado, corona de brocado,
  palmera, doble color y crepitante; salen a los COSTADOS (en el celular, chicos y en los bordes); se pausa con la pestaña oculta o
  fuera de pantalla; `html.lite` = menos chispas; movimiento reducido = cuadro fijo. Reemplaza el logo y "¿Qué perfume buscás?"
  (`.hb-marca` / `#hbTitle` ocultos) por "Belle te desea / 2027 / ¡Feliz Año Nuevo! / cuenta regresiva" (`#anTapa`, antes de
  `#hbInput`; a las 00:00 AR del 1/1 pasa a "¡Feliz 2027!"). El buscador y los botones quedan. (2) **Aviso de vacaciones**
  (`#anVac`, antes de `#envioPromo` o `#hbRects`, solo se inserta si falta: no pelea con los otros bloques; está en la lista de
  `hb-arma`): del 1 al 12 de enero sin repartos, solo retiro en el local, pedir antes del 31/12, desde el 13 normal, calendario de enero
  (lunes a domingo; hoy marcado). Fuera de la prueba se borra solo desde el 13/1. Fechas arriba del archivo (`ANIO`, `VAC_DESDE`,
  `VAC_HASTA`). **Segunda vuelta (2026-12-21, Ger: "me gustaron"):** "2027" más grande (196 px PC / 122 px celular) con oro y un brillo que
  lo recorre, las cifras entran de a una y el número se ilumina con el color de cada explosión (`window._anGlow`, clase `an-luz`); arriba
  "Belle te desea" con el "Belle" en la letra del logo (`fuenteLogo`) y pegado al 2027; **fuegos en el CARRITO** cada vez que el cliente
  suma un producto (`CF` / `window._anFestejo`: envuelve `updateCartCount` y festeja solo si la cantidad SUBE, no al cargar; lienzo
  `#anCarroFx` encima de todo; estallan en el carrito de arriba y en el del menú de abajo, el que se vea, que además pega un saltito
  `.an-pop`; colores saturados para que se vean sobre el blanco). En el celular los fuegos de la tapa son chicos y van en los bordes.
  **Efecto del 2027 rehecho (2026-12-21, Ger: el anterior "horrible", lo quiere "elegante"):** oro champagne pulido (degradé de metal con
  dos brillos), sombra fina + halo cálido FIJO, entrada con fundido lento de a una cifra, un reflejo crema muy suave cada 9 s y destellos
  chiquitos de cuatro puntas sobre el borde de las cifras (`destellos()`, `.an-gl`, cada 2,6 s). **Se sacó el brillo de colores que
  seguía a cada explosión (`_anGlow` quedó vacío) y la franja blanca dura: no volver a ponerlos.**
  "Belle te desea" pegado al 2027 (`.an-k` margin-bottom −36 px PC / −22 px celular). **AL AIRE AUTOMÁTICO (2026-12-21, Ger: "el 26 a las 00"):** `index.html › #anCarga` (antes de `#rtCarga`) trae la carpeta SOLO
  del **26/12 00:00 AR** (cuando termina la oferta de Navidad, `fecha_hasta` 2026-12-26 03:00 UTC) al **13/1 00:00 AR**; si la página quedó
  abierta, mira cada 30 s. `anionuevo.js` se apaga solo a las 00:00 del 13/1 (`FIN_TEMA`, `apagar()`: saca todo y devuelve
  `updateCartCount`). Vista previa: **`distribuidorabelle.com/?vista=anionuevo`** (ahí no carga Navidad ni la espera de Navidad de
  `#hbJuntoJs`). `#anVac` está en las listas de `#hbJuntoCss`. Probado con la fecha simulada (26/12 00:05 → Año Nuevo sin Navidad;
  13/1 → no carga nada). Para cambiar fechas: `DESDE` / `HASTA` en `#anCarga` y `FIN_TEMA` en `anionuevo.js`; al cambiar algo, subir `V`.
- **Serie «Efecto Khamrah» (2026-12-29): Ger pidió ARMAR EL VIDEO 1 completo.** Si la sesión se cortó, retomar SIN preguntar desde `marketing/videos/series/khamrah/PLAN-video1.md` (escenas que faltan, voces del señor y del nene más naturales, Tomi FELIZ en el ascensor, motor de dibujo plano por código en `prueba-ascensor/`).
- **Instagram / marketing** (EN CURSO): ver `docs/contexto-marketing.md`. Etapa 1 (32 destacadas)
  entregada; Etapa 2 (historias/videos) en iteración — **leé el doc para saber qué estilos rechazó Ger
  y por qué, así no repetís errores.**
