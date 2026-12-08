# Recorta la foto de catálogo de un producto (fondo blanco) y la deja SIN fondo para la pestaña de Navidad
# (navidad/botellas/<id>.webp). Uso:  python3 -I navidad-recortar-fotos.py <foto.jpg> <salida.webp> [alto_max]
# Devuelve el tamaño y unos datos para revisar (ver al final de recortar). Para un lote, importar recortar() y mirar 'iou' y 'borde'.
#
# Por qué no alcanza con rembg solo: con frascos de vidrio transparente deja partes "fantasma" (medio transparentes) y a veces
# se come un borde. Acá se combinan dos cosas:
#   1) el fondo blanco de verdad = lo casi blanco que está CONECTADO con el borde de la foto (el blanco de adentro del producto no se toca);
#   2) rembg solo para decidir qué es sombra suelta (gris clarito lejos del producto) y sacarla.
#   3) (2026-12-08) rescate de cajas blancas o muy claras: el paso 1 se las comía porque su color es igual al fondo (Ger: "salen mal
#      cortadas"; 63 de 298 tenían la caja mordida). Se hace otra "inundación" del fondo que NO cruza bordes (la caja tiene su
#      contorno fino) y se devuelven las partes que esa ve como producto y la de arriba no, salvo sombras grises lisas, rayitas
#      finas y lo que queda abajo del producto (base o reflejo en el piso). Ver rescate().
# Después se come 1 px del borde (saca la aureola blanca) y se suaviza apenas. No inventa nada: los colores son los de la foto.
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
from rembg import remove, new_session
from skimage import filters

def _chicos(fg, frac):
    lab, n = ndi.label(fg)
    if not n: return fg
    tam = ndi.sum(fg, lab, range(1, n + 1)); return np.isin(lab, [i + 1 for i, t in enumerate(tam) if t > frac * fg.size])

def rescate(a, fg):
    # a = foto (int16, alto x ancho x 3); fg = máscara del producto. Devuelve fg + las partes claras que se había comido el fondo.
    mn = a.min(axis=2); sat = a.max(axis=2) - mn
    grad = filters.sobel(ndi.gaussian_filter(a.mean(axis=2) / 255.0, 0.7))
    blanco = (mn > 236) & (sat < 18)
    lab, n = ndi.label(blanco & (grad < 0.035)); b = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); b = b[b > 0]
    fondo = ndi.binary_dilation(np.isin(lab, b), iterations=1, mask=blanco)
    nv = ndi.binary_fill_holes(_chicos(ndi.binary_opening(~fondo, iterations=1), 0.01))
    ex = ndi.binary_opening(nv & ~fg, iterations=3)
    ys = np.where(fg.any(axis=1))[0]; abajo = ys.max() if len(ys) else fg.shape[0]
    cerca = ndi.binary_dilation(fg, iterations=3); keep = np.zeros_like(fg); lab, n = ndi.label(ex)
    for j in range(1, n + 1):
        c = lab == j
        if c.sum() < 0.002 * c.size or not (c & cerca).any(): continue
        sl = ndi.find_objects(c.astype(int))[0]
        if sl[0].start > 0.8 * c.shape[0]: continue                                  # franja de abajo: sombra o reflejo
        if np.mean(np.where(c)[0]) > abajo - 0.02 * c.shape[0]: continue            # debajo del producto: base o sombra
        if np.median(sat[c]) < 25 and (grad[c] > 0.03).mean() < 0.10: continue      # gris liso = sombra
        keep |= c
    return _chicos(ndi.binary_fill_holes(fg | keep), 0.002)

def recortar(src, dst, alto=600, calidad=90, ses=[None]):
    if ses[0] is None: ses[0] = new_session('isnet-general-use')
    im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.int16)
    mn = a.min(axis=2); mx = a.max(axis=2); gris = (mx - mn) < 16
    def fondo(umbral):
        lab, n = ndi.label((mn > umbral) & gris)
        borde = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); borde = borde[borde > 0]
        return np.isin(lab, borde)
    f_fuerte, f_suave = fondo(243), fondo(222)
    rm = np.asarray(remove(im, session=ses[0]))[:, :, 3]
    cerca = ndi.binary_dilation(rm > 60, iterations=max(6, im.width // 110))
    fg = (~f_fuerte & cerca) | (rm > 215)
    fg &= ~(f_suave & (rm < 40))                     # sombra clarita pegada al fondo
    fg = ndi.binary_opening(fg, iterations=2)
    lab, n = ndi.label(fg)
    if n:
        tam = ndi.sum(fg, lab, range(1, n + 1)); fg = np.isin(lab, [i + 1 for i, t in enumerate(tam) if t > 0.004 * fg.size])
    fg = ndi.binary_fill_holes(fg) & ~(f_fuerte & ~ndi.binary_fill_holes(rm > 215)) | (fg)
    fg = rescate(a, fg)
    fg = ndi.binary_erosion(fg, iterations=1 if im.width < 900 else 2)
    al = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9 if im.width < 900 else 1.4))
    out = im.convert('RGBA'); out.putalpha(al)
    bb = al.point(lambda v: 255 if v > 24 else 0).getbbox(); out = out.crop(bb)
    if out.height > alto: out = out.resize((round(out.width * alto / out.height), alto), Image.LANCZOS)
    out.save(dst, 'WEBP', quality=calidad, method=6)
    # datos para revisar el lote: cuánto ocupa el producto, si toca el borde de la foto (venía cortado) y cuánto coincide con rembg
    r2 = rm > 128; uni = (fg | r2).sum()
    return out.size, {'frac': round(float(fg.mean()), 3), 'borde': int(bb[0] <= 2) + int(bb[1] <= 2) + int(bb[2] >= im.width - 2) + int(bb[3] >= im.height - 2),
                      'iou': round(float((fg & r2).sum()) / float(uni), 3) if uni else 0.0, 'w': im.width, 'h': im.height}

if __name__ == '__main__':
    print(recortar(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 600))
