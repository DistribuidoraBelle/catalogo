#!/usr/bin/env python3
# Dos pasos para sacar "perfumitos" dibujados de una foto real (2026-12-06, adornos del árbol de Navidad):
#   1) frasco_solo(recorte.webp)  -> el frasco sin la caja. Sirve cuando en el recorte del producto (hecho con
#      navidad-recortar-fotos.py) la caja y el frasco NO se tocan: se queda con la pieza menos rectangular.
#   2) dibujo(frasco.png, salida.webp, alto) -> la foto pasada a dibujo: colores planos, líneas de tinta azul oscuro
#      entre zonas de luz muy distinta, un brillo de historieta y contorno grueso (el estilo de navidad/arte.js).
# Uso:  python3 frasco-a-dibujo.py recorte.webp salida.webp [alto=280]
# Necesita: pillow, numpy, scipy.
import sys, numpy as np
from PIL import Image, ImageFilter, ImageEnhance
from scipy import ndimage as ndi
TINTA = (29, 26, 58)

def frasco_solo(src):
    im = Image.open(src).convert('RGBA'); a = np.asarray(im)[:, :, 3] > 40; lab, k = ndi.label(a)
    tam = ndi.sum(a, lab, range(1, k + 1)); mejor = None
    for j, t in enumerate(tam):
        if t < 0.06 * a.sum(): continue
        ys, xs = np.where(lab == j + 1); r = t / ((xs.max() - xs.min() + 1) * (ys.max() - ys.min() + 1))
        if mejor is None or r < mejor[0]: mejor = (r, j + 1, xs.min(), ys.min(), xs.max(), ys.max())
    arr = np.asarray(im).copy(); arr[:, :, 3] = np.where(lab == mejor[1], arr[:, :, 3], 0)
    return Image.fromarray(arr).crop((mejor[2], mejor[3], mejor[4] + 1, mejor[5] + 1))

def dibujo(im, dst, alto=280, colores=7, HT=560):
    im = im.convert('RGBA'); w = round(im.width * HT / im.height); im = im.resize((w, HT), Image.LANCZOS)
    a = np.asarray(im)[:, :, 3]; m = ndi.binary_fill_holes(a > 110); m = ndi.gaussian_filter(m.astype(float), 3) > 0.5
    rgb = im.convert('RGB'); arr = np.asarray(rgb).astype(float); arr[~m] = arr[m].mean(0); rgb = Image.fromarray(arr.astype(np.uint8))
    rgb = ImageEnhance.Contrast(ImageEnhance.Color(rgb).enhance(1.35)).enhance(1.08)
    for _ in range(3): rgb = rgb.filter(ImageFilter.MedianFilter(9))            # se van letras y brillitos
    q = rgb.filter(ImageFilter.GaussianBlur(2)).quantize(colors=colores, method=Image.MEDIANCUT, dither=Image.NONE)
    for _ in range(2): q = q.filter(ImageFilter.ModeFilter(11))                  # manchas limpias
    idx = np.asarray(q); pal = np.array(q.getpalette()[:colores * 3]).reshape(-1, 3).astype(float)
    src = np.asarray(ImageEnhance.Color(im.convert('RGB')).enhance(1.3)).astype(float)
    for k in range(len(pal)):
        s = (idx == k) & m
        if s.sum() > 30: pal[k] = np.median(src[s], axis=0)
    flat = pal[idx]; L = (pal @ np.array([.299, .587, .114]))[idx]; ed = np.zeros(idx.shape, bool)
    for dy, dx in ((0, 1), (1, 0)): ed |= np.abs(L - np.roll(L, (dy, dx), (0, 1))) > 46
    ed &= ndi.binary_erosion(m, iterations=6); lb, kk = ndi.label(ndi.binary_dilation(ed, iterations=2))
    if kk:
        tm = ndi.sum(ed, lb, range(1, kk + 1)); ed &= np.isin(lb, [j + 1 for j, t in enumerate(tm) if t > 90])   # fuera los puntitos sueltos
    ed = np.clip(ndi.gaussian_filter(ndi.binary_dilation(ed, iterations=1).astype(float), 1.1) * 1.5, 0, 1)[..., None]
    out = flat * (1 - ed) + np.array(TINTA) * ed
    ins = ndi.binary_erosion(m, iterations=14); fr = ndi.binary_opening(ins & ~np.roll(ins, 12, 1), iterations=3); ys = np.where(fr.any(1))[0]
    if len(ys):                                                                  # brillo: una franja clara pegada al borde izquierdo
        y0, y1 = ys.min(), ys.max(); cut = np.zeros_like(fr); cut[int(y0 + (y1 - y0) * .12):int(y0 + (y1 - y0) * .62)] = True
        fa = ndi.gaussian_filter((fr & cut).astype(float), 1.6)[..., None] * 0.55; out = out * (1 - fa) + 255 * fa
    mo = ndi.gaussian_filter(ndi.binary_dilation(m, iterations=9).astype(float), 1.4); mi = ndi.gaussian_filter(m.astype(float), 1.2)[..., None]
    res = np.zeros((HT, w, 4)); res[..., :3] = out * mi + np.array(TINTA) * (1 - mi); res[..., 3] = np.clip(mo * 255, 0, 255)
    o = Image.fromarray(res.astype(np.uint8), 'RGBA'); o = o.crop(o.getbbox())
    o = o.resize((round(o.width * alto / o.height), alto), Image.LANCZOS); o.save(dst, 'WEBP', quality=90, method=6); return o.size

if __name__ == '__main__':
    print(dibujo(frasco_solo(sys.argv[1]), sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 280))
