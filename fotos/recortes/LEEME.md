# Fotos de productos recortadas (sin fondo)

Archivo permanente para campañas, historias, videos y lo que haga falta. Armado el 2026-12-06 con los productos que
podían entrar en la promo de Navidad. **No depende de la campaña: no borrar cuando termine Navidad.**

| Carpeta | Qué hay | Cuántas | Tamaño |
|---|---|---|---|
| `producto/<id>.webp` | El producto entero (caja y frasco), sin fondo | 298 | hasta 1000 px de alto (lo que da la foto del catálogo) |
| `frasco/<id>.webp` | El frasco solo, sin la caja | 107 | hasta 1000 px de alto |
| `dibujo/<id>.webp` | El frasco pasado a dibujo (colores planos y contorno de tinta) | 12 | 560 px de alto |

- `<id>` es el número del producto en el sistema. `indice.json` tiene, por producto: `id`, `nombre` y la medida de cada versión.
- Fondo transparente (WebP con canal alfa). Se pueden poner sobre cualquier color.
- La versión liviana que usa la página de Navidad (480 px) está aparte, en `navidad/botellas/`.
- `sin_recorte` (en el índice): 12 productos cuya foto no se pudo recortar bien; para esos usar la foto del catálogo.
- El frasco solo se separó automáticamente, y únicamente donde la caja y el frasco no se tocan en la foto: mirarlo antes de usarlo
  (en alguno puede haber quedado otra pieza, por ejemplo una caja chica).

## Cómo sumar o rehacer una

1. Producto entero: `docs/herramientas/navidad-recortar-fotos.py` (función `recortar(origen, destino, alto, calidad)`).
   Anda bien salvo con cajas blancas o muy claras; ahí conviene la máscara de `rembg` endurecida (ver notas en `CLAUDE.md`).
2. Frasco solo y dibujo: `python3 docs/herramientas/frasco-a-dibujo.py recorte.webp salida.webp [alto]`.
3. Agregar el producto a `indice.json`.

## 2026-12-08 · cajas blancas rehechas
Ger avisó que varias fotos de la campaña de Navidad salían "mal cortadas". Causa: en las cajas blancas o muy claras el recorte
confundía la caja con el fondo blanco y se comía pedazos (ej. 2285 Fatima Velvet Love, 2091, 2148, 2455, 2556, 2600). Se agregó a
`docs/herramientas/navidad-recortar-fotos.py` un paso de rescate (inundación del fondo que no cruza el contorno de la caja) y se
rehicieron 63 de 298 recortes, revisados uno por uno (`producto/` y la versión liviana `navidad/botellas/`). La 2524 quedó como
estaba (la nueva traía pedacitos de la base).
Mismo día, segunda vuelta (Ger: "el Odyssey Candee sale roto en la botella"): 4 a mano. 2037 Candee (cuerpo blanco de la botella
completado con su contorno y el hueco de la manija transparente) y 2151 Shaheen Gold, 2224 Hawas Eclat y 2296 Anaïs Anaïs (cajas casi
blancas: se toma como producto todo lo que no es blanco puro, 2224 sin el reflejo de abajo y 2296 con la caja completada por su contorno).
Se miraron las 298 a ojo después de esto.
