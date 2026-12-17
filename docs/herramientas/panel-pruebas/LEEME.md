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

Receta para comparar contra lo publicado:

```bash
mkdir -p /tmp/head && git archive HEAD belle.html js rotacion belle-chat.js | tar -x -C /tmp/head
node pags.js /tmp/head /tmp/p-head.json & node pags.js "$PWD/../../.." /tmp/p-nuevo.json & wait
node pagscmp.js /tmp/p-head.json /tmp/p-nuevo.json     # tiene que dar 0 pantallas distintas (salvo "chatbot", que varía un espacio)
```

Notas: la base de mentira usa la hora del momento, así que las dos corridas van a la par. Hay que cortar
`**/js/vendor/supabase-*` (ya lo hace `pags.js`): si no, el panel vuelve a la pantalla de ingreso.
Los bancos de cobros (nuevo contra viejo, pedido por pedido) vivían en el scratchpad y no se guardaron.
