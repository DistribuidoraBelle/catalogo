# Temas de tarjeta de la rotación de stock

Acá se ARMAN los 25 temas. Lo que sale va a `rotacion/` y **no se edita a mano** (se pisa):

- `rotacion/rotacion.css` → lo común a todos los temas (chico).
- `rotacion/t/<tema>.css` → un archivo por tema; el catálogo baja solo el elegido.
- `rotacion/temas.js` → datos de los temas (nombre, colores editables, dibujos que cambian con el color, formas del frasco) y
  `RT_TEMAS.css(tema, ajustes)`, que arma las reglas con lo que Ger eligió en el panel. Lo usan el catálogo y el panel.

Para rehacerlos: `python3 docs/herramientas/rotacion-temas/gen.py`

| Archivo | Qué tiene |
|---|---|
| `base.css` | reglas comunes + los 5 temas hechos a mano (cupon, etiqueta, sticker, toldo, pase). `§` = `#listContainer#listContainer` |
| `temas_def.py` | los otros temas, cada uno una llamada a `tema(...)`: tarjeta, foto, nombre, color del logo, panel, caja del precio, rótulo, precio, "antes", "ahorrás", botón, cantidad, cinta, sello y un extra (`x=`) con sus formas propias |
| `gen.py` | el armador: `EXTRA` (nombre, colores editables, tira de arriba y reglas de celular de cada tema), `FORMAS` (frascos) y `ORDEN` |
| `temas.plantilla.js` | el molde de `rotacion/temas.js` |
| `conc.js` | saca una captura de CADA tema sobre una tarjeta real del catálogo (`MODO=cel` para celular, `DESDE=24` para los últimos) |
| `prev.js` | prueba la vista previa del panel (`index.html?rtprevia=1` + `RT.previa`) |

Cómo funciona lo editable:
- Cada color que se puede cambiar es una variable (`--c1`, `--c2`… `--k` = tinta). En las definiciones se escribe el color de
  siempre (`#e4472f`) y el armador lo cambia por `var(--c1)` según la lista `pal` del tema.
- Los dibujos (SVG) que usan colores del tema pasan a variables `--s1`, `--s2`… y `temas.js` los rehace cuando cambia un color.
- Tamaños: `--zn` nombre, `--zp` precio, `--zs` sello, `--zc` cinta (1 = normal). El armador los saca de cada `font:`.
- Celular: el armador deduce lo común (foto arriba, panel abajo, cinta centrada, nombre centrado); lo propio de un tema va en `m=`.

Cuidados:
- El nombre de un tema **no puede** ser `cinta`, `pct`, `aho`, `cd`, `o1` ni `o2`: `rt-<nombre>` chocaría con las piezas de la tarjeta.
- La caja del precio se busca como `.popt[style*="grid-column"]`, no como `.popt.lit`: el catálogo le saca `lit` cuando el
  cliente sube la cantidad (el armador hace el cambio solo).
- Capturas: con la tarjeta a la vista (una por pantalla). En captura de página entera las fotos de más abajo salen en blanco.
  No tocar el `src` de las fotos para forzar la carga: su `onerror` las esconde.
- Después de rehacer: subir la versión `V` en `#rtCarga` de `index.html`, la de los `<script>` en `belle.html` y `V` en
  `js/adm-rotacion.js`; y si cambió cómo se ve un tema, rehacer su miniatura en `rotacion/temas/<tema>.webp`.

Para sumar un tema: definirlo en `temas_def.py`, agregarlo a `EXTRA` y `ORDEN`, correr `gen.py`, sacar la miniatura.
