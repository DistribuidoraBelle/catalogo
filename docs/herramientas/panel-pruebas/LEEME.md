# Bancos de prueba del panel (belle.html / ventas.html / marcela.html)

Sirven para tocar los paneles sin romper nada: se comparan dos versiones del sitio (la publicada y la que estás cambiando).
Usan Playwright (ya instalado) y el analizador de TypeScript que viene con Node (`/opt/node22/lib/node_modules/typescript`).

| Archivo | Para qué |
|---|---|
| `chk.js <a.html> …` | Pasa `node --check` por TODOS los `<script>` en línea de cada archivo. |
| `pags.js <carpeta del sitio> <salida.json>` | Entra al panel admin con una base de mentira (`mock.js`), anota las consultas que hace al entrar (y por pantalla) y recorre las 42 pantallas guardando el texto de cada una. |
| `pagscmp.js <a.json> <b.json>` | Compara dos salidas de `pags.js`: pantallas distintas, cantidad de consultas y errores. |
| `huerf.js` | Lista las funciones que antes tenían usos y ahora solo quedó su definición (compara contra `head/<archivo>`, que hay que dejar con `git show HEAD:<archivo>`). |
| `quitar2.js <archivo.html> <función> …` | Borra funciones de primer nivel por nombre (sin tocar el resto). |
| `lib.js` | Lo común: ubicar los `<script>` en línea y sus funciones de primer nivel. |
| `viaje.js <carpeta del sitio>` | **Pedidos en viaje, panel admin**: arma un pedido de mentira (7 renglones: uno cancelado, uno sin producto, dos del mismo producto) y prueba fecha de llegada, rastrear con dos guías, la lupa del control, guardar el control, re-controlar, "Editar matches", el editor de Items y eliminar. Después de cada paso compara el "en viaje" de cada producto con lo que dicen los pedidos (misma cuenta que el chequeo diario): tiene que decir `OK`. Con `FALLA=1` un renglón no se guarda: el pedido NO tiene que quedar controlado. |
| `viaje-vend.js <carpeta del sitio>` | Lo mismo para el control del **panel del vendedor** (`ventas.html`); con `FALLA=1` además reintenta y tiene que quedar todo bien. |
| `cobros-vend.js <carpeta del sitio>` | **Cobros del panel del vendedor** con base de mentira (no toca nada real). Muestra el lote que el panel le mandaría al servidor en cada caso: cuenta corriente con plata a cuenta (A, B), corte de señal y reintento con el mismo identificador (C, D), pedido de Marcela (E), buscador de clientes (F), "Cobrar seleccionados" de Gestionar (G: regalo de $0, renglón barato, plan de cuotas), editar una orden unificada (H), entrega + cobro en ruta (I) y pago repartido entre pedidos cuando el pedido cambió (J). Tiene que terminar con `errores de página 0`. |
| `varios-vend.js <carpeta del sitio>` | Panel del vendedor: campanita de la PC (numerito, lista y que al abrir queden TODAS leídas), transferir el carrito con cliente y regalo, y Rutas cuando la lista de borradores no se puede leer (no tiene que escribir nada). |
| `marcela.js <carpeta del sitio>` | **Panel de Marcela**: transferir el carrito a David en una sola llamada (con y sin reserva, corte de señal y reintento con el mismo identificador y número, rechazo por stock, doble toque). No tiene que aparecer ningún `ajustar_stock` ni alta de pedido suelta. |

Receta para comparar contra lo publicado:

```bash
mkdir -p /tmp/head && git archive HEAD belle.html js rotacion belle-chat.js | tar -x -C /tmp/head
node pags.js /tmp/head /tmp/p-head.json & node pags.js "$PWD/../../.." /tmp/p-nuevo.json & wait
node pagscmp.js /tmp/p-head.json /tmp/p-nuevo.json     # tiene que dar 0 pantallas distintas (salvo "chatbot", que varía un espacio)
```

Notas: la base de mentira usa la hora del momento, así que las dos corridas van a la par. Hay que cortar
`**/js/vendor/supabase-*` (ya lo hace `pags.js`): si no, el panel vuelve a la pantalla de ingreso.
Los bancos de cobros (nuevo contra viejo, pedido por pedido) vivían en el scratchpad y no se guardaron.

## Auditoría completa del panel (`auditoria/`, 2026-12-19)

Lo que se usó para auditar `belle.html` entero. Sirve para repetirla después de un cambio grande.

| Archivo | Para qué |
|---|---|
| `ext.js [carpeta] > /dev/null` → `q.json` | Saca TODAS las llamadas a la base que hace el panel (tabla, columnas, filtros, orden, campos que escribe, funciones y sus parámetros). |
| `val.js q.json` | Las compara con el esquema real (`schema.json`): tiene que dar `PROBLEMAS 0`. Encuentra columnas y tablas que no existen. |
| `schema.json` / `tipos.json` | Tablas y columnas reales (83 tablas). **Se rehacen con SQL** (`information_schema.columns`) cuando cambia la base. |
| `cat.js` + `eslint.config.js` + `lrep.js` | Une todos los scripts del panel y les pasa ESLint (`no-undef`): variables y funciones que no existen. Hace falta `npm i eslint` en una carpeta temporal. |
| `hand.js` | Botones (`onclick`, `onchange`…) que llaman a funciones que no existen. |
| `mock2.js` | Base de mentira ESTRICTA: armada con el esquema real; una consulta a una columna que no existe falla igual que en la base. |
| `mono.js <carpeta> <salida.json> <pantallas \| i/n>` + `mrep.js` | Entra a cada pantalla y toca cada botón (una vez por tipo de acción, también dentro de las ventanas que se abren). Anota errores y consultas inválidas. |
| `casos.js <carpeta>` y `casos-2.js <carpeta>` | Casos puntuales de plata y stock (reclamos, ajuste rápido, editar venta, cobro con seña, pedido financiado, borrador del control, producto nuevo desde un pedido, pedido sin nada que llegó, cliente con pagos, ficha sin cargar, reactivar pedido, cambio de producto en Productos en viaje, cancelar sin reserva, editar combo de campaña, campanita con avisos viejos sin leer). Tienen que terminar en `TODO OK`. |
| `reptabs.js <carpeta> [pestañas]` | Abre cada pestaña de Reportes y muestra el principio de su texto, los errores y las consultas rechazadas. |

Orden recomendado después de tocar el panel: `chk.js` → `ext.js` + `val.js` → `pags.js` contra lo publicado → `casos.js` / `casos-2.js` → `viaje.js`.
Ojo: en este entorno los procesos de fondo solo avanzan mientras corre un comando en primer plano.

- `cancelar-vend.js <carpeta>`: cartel de cancelar pedido del panel de ventas (6 casos: no vuelve al stock, plata a favor, se devuelve, plan de cuotas, entregado, sin motivo). Muestra el lote que viaja a `cobro_atomico`.
- `ingreso-parcial.js <carpeta>`: "📥 Ingreso parcial" de Pedidos en viaje (ventana, envío, resultado, aviso, reintento, control posterior y "en viaje" contra los pedidos; PC y celular). `FOTOS=<carpeta>` guarda capturas.
- `ingreso-general.js <carpeta>`: "📥 Ingreso parcial (todos los pedidos)": lista por producto con sus notas, buscador, reparto de la nota más vieja a la más nueva, envío, resultado y "en viaje" contra los pedidos; PC y celular.
- `dash-vivo.js <carpeta>`: el Dashboard se actualiza solo (2026-12-29): reconoce el Dashboard sin haber navegado, recarga al aprobar algo y cuando otro panel carga una venta (sin cartel, como mucho cada 30 s). Contra la versión anterior da FALLA en las tres primeras.
- `atras.js <carpeta>`: botón ATRÁS del panel admin (2026-12-30), en celular y PC: pantallas (Dashboard → Stock → atrás), pestañas de adentro (Pedidos en viaje, Reportes), ventanas (producto, confirmación, ingreso parcial, dos encimadas), menú del celular y la salida (en el celular pide tocar dos veces; en la PC sale). También controla que ninguna de las 42 pantallas se tome por una ventana abierta. Tiene que terminar en `TODO OK`.
- `atras-vend.js <carpeta>`: botón ATRÁS del panel de ventas (2026-12-30) en las tres formas de usarlo: vista de PC, celular sin modo app y MODO APP (`?app=1`). Pantallas, pestañas de adentro, confirmación, carrito, ventana con pasos ("← Volver"), el cartel de activar notificaciones, la salida, y que arriba quede una sola campanita. Tiene que terminar en `TODO OK`.
- `cat-vivo.js <carpeta>`: el Catálogo del panel de ventas se actualiza solo (2026-12-30): lo reconoce al entrar, pide el stock cuando otro panel cambia algo (sin cartel, como mucho cada 30 s, sin tocar las cantidades elegidas), en otras pantallas sigue el cartel y en el modo app no cambia nada. Contra la versión anterior fallan las tres primeras.
