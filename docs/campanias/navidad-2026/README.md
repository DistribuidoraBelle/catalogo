# Campaña de Navidad — respaldo para volver a usarla (hecha en diciembre de 2026)

Todo lo que hace falta para relanzar la campaña de Navidad otro año. El código ya calcula el año solo, así que **no hay que tocar
el código**: alcanza con preparar la base y activarla.

## Qué es
- **Todo el catálogo vestido de Navidad**: luces bajo las pestañas, bolitas colgando, nieve, trineo, pestañas rojas y verdes, carrito
  con forma de arbolito, portada verde con gorro en el logo y tarjetas de producto navideñas.
- **Cartel del inicio "Ofertas de Navidad"** con 3 ofertas, cuenta regresiva hasta la medianoche y calendario de ofertas hasta el 25.
- **Pestaña Navidad, "Bajar por el árbol"**: un pino de lado a lado con espumillón en zigzag; en cada vuelta un perfume en oferta con su
  postal (marca, nombre, EDP / ml / género, acordes, precio y botón Agregar). Tocando la postal se abre la postal grande con todo.
  Adornos colgados a los costados (cascanueces, galletas, perfumitos dibujados) y al pie el tronco con cara y los regalos.
- **Rotación diaria automática**: todos los días a las 00:00 (Argentina) cambian las 9 ofertas. 5 bolitas = 2 de categoría 3 (22 % de
  ganancia), 2 de categoría 2 (24 %) y 1 de categoría 1 (25 %); 4 regalos = categoría N (20 %). Prioridad: el stock más parado. Rebaja
  mínima del 20 % sobre la lista (menos la categoría N). Si una se agota, entra otra de la misma categoría. Sin repetir productos.

## Dónde está cada cosa
| Qué | Dónde |
|---|---|
| Dibujos, lógica y estilos | `navidad/arte.js`, `navidad/navidad.js`, `navidad/navidad.css` |
| Cargador (solo trae la carpeta si la campaña está al aire o en vista previa) | `index.html`, bloque `#xmCarga` (al final) |
| Fotos recortadas de los productos que pueden entrar | `navidad/botellas/<id>.webp` (archivo grande en `fotos/recortes/`) |
| Perfumitos dibujados de los costados | `navidad/perfumitos/` (se hacen con `docs/herramientas/frasco-a-dibujo.py`) |
| Rotación (tablas, funciones, reloj) | `docs/sql/2026-12-06-navidad-rotacion.sql` |
| Configuración de la base (campaña, pestaña, oferta, reglas, llave, reloj) | `base.sql` (esta carpeta) |
| Fotos de perfil de Instagram navideñas (20 opciones) | `marketing/instagram/perfil-navidad/` |
| La versión exacta del código de 2026 | **lo que quedó en `main` al terminar la campaña es la versión buena** (la carpeta `navidad/` siguió recibiendo arreglos después del lanzamiento: recortes rehechos, cartel del inicio, tarjeta al subir la cantidad, arranque más rápido; el último que la tocó fue `e6a8e27`). La del día del lanzamiento es `62a8667` (`git checkout 62a8667 -- navidad index.html js`), sirve solo como referencia. |
| Cómo se armó, decisiones y gustos de Ger | `CLAUDE.md`, secciones "Navidad 2026" |

## Cómo relanzarla (≈ 15 minutos)
1. **Base**: en `base.sql` reemplazar `<<AÑO>>` por el año nuevo y correrlo en Supabase. Si las funciones de la rotación no existen
   (`navidad_tick`, `navidad_rotar`…), correr antes `docs/sql/2026-12-06-navidad-rotacion.sql`.
2. **Registro del año anterior**: borrar o guardar aparte `navidad_rotacion` del año viejo (si no, la rotación evita los productos que
   ya salieron el año pasado). Está explicado al final de `base.sql`.
3. **Fotos**: los productos cambian de un año a otro. Ver qué productos pueden entrar (`select * from public.navidad_simular(20)` o la
   consulta de candidatos de `_navidad_candidatos`) y recortar los que falten con `docs/herramientas/navidad-recortar-fotos.py` →
   `navidad/botellas/<id>.webp`. Si un producto no tiene recorte, la página muestra la foto del catálogo en una tarjeta crema (queda bien).
4. **Probar sin publicar**: `distribuidorabelle.com/?vista=navidad` (o `/navidad/` con la barra final) muestra todo como si estuviera
   al aire, con productos de ejemplo si la campaña todavía no tiene ofertas.
5. **Lanzar**: panel → Ofertas → Navidad → activar (o `update ofertas_campanias set activa = true where slug = 'navidad'`). En menos de
   un minuto el reloj arma las 9 ofertas del día y le avisa a Ger.
6. **Termina sola** el 26/12 a las 00:00 (el 25 entero tiene ofertas): la apaga `fn_campanias_mantenimiento` y la página se des-decora sola.

## Para pausar de urgencia
`update ofertas_campanias set activa = false where slug = 'navidad';` (o desde el panel). La decoración se apaga sola en los navegadores abiertos.

## Resultados de 2026
Se completan cuando termine la campaña (ver `resultados.md`, se agrega el 26/12).

## Verificado el 2026-12-19

- En el repo: esta carpeta (`README.md` + `base.sql`), el código en `navidad/` y los 298 recortes de fotos (`navidad/botellas/` y `fotos/recortes/`).
- En la base: la campaña `navidad` (activa hasta el 26/12 00:00), su pestaña (id 14), las 9 reglas de `navidad_plan`, 125 renglones publicados en `navidad_rotacion`, la llave `navidad_rotacion = on`, el reloj `belle-navidad-tick` y las 5 funciones (`_navidad_candidatos`, `_navidad_elegir`, `navidad_simular`, `navidad_rotar`, `navidad_tick`). Las funciones de la base coinciden con `docs/sql/2026-12-06-navidad-rotacion.sql` (solo difieren comentarios).
- Respaldo diario de la base: salió bien del 14 al 18/12.
- Lo único que falta es `resultados.md`, que se completa el 26/12 cuando termine.
