#!/usr/bin/env python3
# Fotos chicas del catálogo (2026-12-06): fotos/mini/<bucket>/<nombre>.webp + fotos/mini/lista.js (qué fotos tienen versión chica).
# El catálogo usa la chica en tarjetas, inicio, logos y combos (index.html › _miniUrl / _miniCambiar); la ficha grande y lo que se
# comparte usan la original (p.imagen_full). Una foto nueva que no está en la lista se ve con la original hasta que se corra esto otra vez.
#
# 1) Sacar las direcciones con SQL (Supabase) y guardarlas, una por línea, en un archivo (ej. lista.txt):
#      select imagen_url from productos where activo and imagen_url like '%/storage/v1/object/public/%'
#      union select logo from marcas where logo like '%/storage/v1/object/public/%'
#      union select imagen_url from combos where activo and imagen_url like '%/storage/v1/object/public/%';
#    (NO pedirlas a la API pública con curl: devuelve el cartel anti-copia y deja registrado el acceso.)
# 2) python3 docs/herramientas/fotos-mini.py lista.txt      (baja las que falten a /tmp/fotos-mini-orig y arma las chicas)
# Tamaños: productos 640 px (lado mayor, WebP q76), combos 720 px, logos 120 px de alto (WebP q88, con transparencia).
import os, sys, urllib.request
from PIL import Image, ImageOps
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'; D = R + 'fotos/mini/'; O = '/tmp/fotos-mini-orig/'
os.makedirs(O, exist_ok=True)
for b in ('productos', 'marcas', 'combos'): os.makedirs(D + b, exist_ok=True)
urls = [l.strip() for l in open(sys.argv[1]) if '/storage/v1/object/public/' in l]
for u in urls:
    n = u.split('/object/public/', 1)[1].replace('/', '__'); f = O + n
    if not os.path.exists(f):
        try: urllib.request.urlretrieve(u, f)
        except Exception as e: print('no se pudo bajar', u, e)
hechas = {'productos': set(), 'marcas': set(), 'combos': set()}
for f in sorted(os.listdir(O)):
    b, nom = f.split('__', 1)
    if b not in hechas: continue
    dst = D + b + '/' + os.path.splitext(nom)[0] + '.webp'
    try:
        if not os.path.exists(dst):
            im = ImageOps.exif_transpose(Image.open(O + f)); alfa = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
            im = im.convert('RGBA' if alfa else 'RGB')
            if b == 'marcas':
                bb = im.getbbox() if alfa else None
                if bb: im = im.crop(bb)
                if im.height > 120: im = im.resize((max(1, round(im.width * 120 / im.height)), 120), Image.LANCZOS)
                if im.width > 420: im = im.resize((420, max(1, round(im.height * 420 / im.width))), Image.LANCZOS)
                im.save(dst, 'WEBP', quality=88, method=6)
            else:
                L = 720 if b == 'combos' else 640
                if max(im.size) > L: im.thumbnail((L, L), Image.LANCZOS)
                im.save(dst, 'WEBP', quality=76, method=6)
        hechas[b].add(nom)
    except Exception as e: print('falló', f, e)
# la lista: las fotos de esta tanda (las que ya no están en la base se caen de la lista)
js = "/* Fotos chicas del catálogo (fotos/mini/<bucket>/<nombre>.webp). Las arma docs/herramientas/fotos-mini.py; la lista dice cuáles hay.\n   Una foto que no está en la lista (recién subida) se muestra con la original: nunca queda una foto rota. */\nwindow._MINI_L={" + ",".join('"%s":"%s"' % (b, "|".join(sorted(v))) for b, v in hechas.items()) + "};\n"
open(D + 'lista.js', 'w').write(js)
print({b: len(v) for b, v in hechas.items()}, '→ acordate de subir el número de versión de fotos/mini/lista.js en index.html')
