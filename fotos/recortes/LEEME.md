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
