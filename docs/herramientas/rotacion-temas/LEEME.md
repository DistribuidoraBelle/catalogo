# Temas de tarjeta de la rotación · banco de pruebas

Para mostrarle a Ger opciones de tarjeta **en imagen, antes de sumarlas al sitio**.

- `gen.py` arma el CSS de los temas en prueba (`conc.css`) y la lista (`conc.json`). Cada tema es una llamada a `tema(...)`:
  tarjeta, foto, nombre, color del logo, panel de precios, caja del precio, rótulo, precio, "antes", "ahorrás", botón, cantidad,
  cinta, sello y un extra (`x=`) con las formas propias. Las reglas salen con el mismo selector que usa `rotacion/rotacion.css`.
- `conc.js` (Playwright) abre el catálogo real servido desde el repo, prende la rotación solo en las respuestas (no toca la base),
  le pone un tema distinto a cada tarjeta y saca una captura por tema en `conc/`.

Uso: copiar los dos archivos a una carpeta de trabajo, `python3 gen.py && node conc.js` (necesita la carpeta `conc/`).

Cuidados:
- El nombre de un tema **no puede** ser `cinta`, `pct`, `aho`, `cd`, `o1` ni `o2`: `rt-<nombre>` chocaría con las piezas de la tarjeta.
- Las capturas se sacan con la tarjeta a la vista (una por pantalla). En captura de página entera las fotos de las tarjetas de
  más abajo salen en blanco.
- No tocar el `src` de las fotos para forzar la carga: su `onerror` las esconde.

Para pasar un tema aprobado al sitio: sus reglas a `rotacion/rotacion.css` (sumarle celular y modo oscuro), el nombre a `TEMAS` y
`FUENTES` de `rotacion/rotacion.js`, la miniatura a `rotacion/temas/` y la lista `TEMAS` de `js/adm-rotacion.js`.
