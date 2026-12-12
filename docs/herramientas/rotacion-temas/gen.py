#!/usr/bin/env python3
# Arma rotacion/rotacion.css y rotacion/temas.js (los 25 temas de tarjeta de la rotación de stock).
#   python3 docs/herramientas/rotacion-temas/gen.py        (desde cualquier lado)
# - base.css      = reglas comunes + los 5 temas hechos a mano (cupon, etiqueta, sticker, toldo, pase). § = #listContainer#listContainer
# - temas_def.py  = los temas armados con tema(...): tarjeta, foto, nombre, panel, precio, botón, cinta, sello y extras
# - EXTRA (acá)   = de cada tema: nombre, colores editables, tira de arriba y reglas de celular
# Los colores de cada tema salen como variables (--c1, --c2… --k) y los tamaños como --zn / --zp / --zs / --zc:
# el panel los cambia sin tocar este archivo (rotacion/temas.js arma las reglas con lo que guardó Ger).
import math, urllib.parse, json, re, os
AQUI=os.path.dirname(os.path.abspath(__file__)); RAIZ=os.path.normpath(os.path.join(AQUI,'..','..','..'))
K='#1d1a16'
SVGS=[]
def svg(s):
    SVGS.append(s.replace('"',"'")); return '@@SVG%d@@'%(len(SVGS)-1)
def cod(s): return "url(\"data:image/svg+xml,"+urllib.parse.quote(s,safe="/:=,;'() ")+"\")"
def imp(d):
    out=[]
    for x in d.split(';'):
        x=x.strip()
        if not x: continue
        out.append(x if x.endswith('!important') else x+' !important')
    return ';'.join(out)
def star(n,ri):
    p=[]
    for i in range(n*2):
        r=50 if i%2==0 else ri; a=math.pi*i/n - math.pi/2
        p.append('%.1f%% %.1f%%'%(50+r*math.cos(a),50+r*math.sin(a)))
    return 'polygon('+','.join(p)+')'
STAR=star(12,38); ROS=star(22,44); SOL=star(16,36)
OFF_L='background:transparent;color:rgba(29,26,22,.5);border:2px dashed rgba(29,26,22,.45);box-shadow:none'
OFF_D='background:transparent;color:rgba(255,255,255,.88);border:2px dashed rgba(255,255,255,.8);box-shadow:none'
AB='"Archivo Black","Unbounded",sans-serif'
def pill(bg,fg,bd=K): return f"top:-15px;left:26px;background:{bg};color:{fg};border:2px solid {bd};border-radius:999px;padding:.44rem .9rem;font:400 .68rem/1 {AB};letter-spacing:.09em;text-transform:uppercase;box-shadow:2px 3px 0 {bd}"
def circ(bg,fg,bd=K,f=AB,s='1.15rem'): return f"border-radius:50%;background:{bg};border:2px solid {bd};color:{fg};font:400 {s}/1 {f};box-shadow:2px 3px 0 {bd}"
CARD=f"background:#fff;border:2px solid {K};border-radius:20px;box-shadow:4px 5px 0 {K}"
CIMG=f"background:#fff;border-right:2px solid {K};border-radius:18px 0 0 18px"
NAME=f"font:400 1.34rem/1.12 {AB};letter-spacing:-.01em;color:{K}"
POL=lambda c: f"color:{c};font:800 .58rem/1 'DM Sans',sans-serif;letter-spacing:.22em;text-transform:uppercase;margin:0 0 .3rem"
Q=f"background:#fff;border:2px solid {K};box-shadow:2px 3px 0 rgba(29,26,22,.5)"
def ON(bg,fg,bd=K): return f"background:{bg};color:{fg};border:2px solid {bd};box-shadow:3px 4px 0 {bd}"
AHO=lambda bg,fg: f"margin-top:.4rem;background:{bg};color:{fg};border-radius:999px;padding:.36rem .8rem;font:700 .66rem/1 'DM Sans',sans-serif;letter-spacing:.03em"

def fs(decl):
    m=re.search(r'font:[^;]*?\s([\d.]+)rem\s*/', decl); return float(m.group(1)) if m else None
def quita(decl, prop):
    return re.sub(r'(?:^|;)\s*'+prop+r':[^;]*', '', decl).strip(';')
def val(decl, prop):
    m=re.search(r'(?:^|;)\s*'+prop+r':([^;]*)', decl); return m.group(1).strip() if m else None

PIEZAS={}
def tema(n, card, cimg, cname, logo, cright, popt, pol, pov, antes, aho, on, q, cinta, pct, tc=K, qt=K, off=None, ahob='font-weight:800', cinfo='', dcbg='transparent', add=None, x=''):
    PIEZAS[n]=dict(card=card,cimg=cimg,cname=cname,logo=logo,cright=cright,popt=popt,pol=pol,pov=pov,antes=antes,aho=aho,on=on,q=q,cinta=cinta,pct=pct,tc=tc,qt=qt,off=off or OFF_L,ahob=ahob,cinfo=cinfo,dcbg=dcbg,add=add or on,x=x)
    return n
T={}
exec(open(os.path.join(AQUI,'temas_def.py')).read())

# ── formas del frasco ────────────────────────────────────────────────────────────────────────
# cuerpo: se estira al tamaño de la caja del precio (0..100 en los dos ejes) · tapa: dibujo de 100 × 44, va arriba, sin estirar
FORMAS=[
 ('clasico','Clásico',"M10 1.5H90Q98.5 1.5 98.5 12V88Q98.5 98.5 90 98.5H10Q1.5 98.5 1.5 88V12Q1.5 1.5 10 1.5Z","<rect x='41' y='31' width='18' height='14' fill='{c3}' stroke='{k}' stroke-width='2.5'/><rect x='31' y='6' width='38' height='26' rx='4' fill='{c2}' stroke='{k}' stroke-width='2.5'/>"),
 ('redondo','Redondo',"M50 1.5C84 1.5 98.5 16 98.5 50S84 98.5 50 98.5 1.5 84 1.5 50 16 1.5 50 1.5Z","<rect x='43' y='30' width='14' height='15' fill='{c3}' stroke='{k}' stroke-width='2.5'/><circle cx='50' cy='18' r='14' fill='{c2}' stroke='{k}' stroke-width='2.5'/>"),
 ('hombros','Hombros',"M27 1.5H73L98.5 24V90Q98.5 98.5 90 98.5H10Q1.5 98.5 1.5 90V24Z","<rect x='38' y='3' width='24' height='42' rx='3' fill='{c2}' stroke='{k}' stroke-width='2.5'/><path d='M38 30H62' stroke='{k}' stroke-width='2.5'/>"),
 ('facetado','Facetado',"M15 1.5H85L98.5 17V83L85 98.5H15L1.5 83V17Z","<rect x='42' y='32' width='16' height='13' fill='{c3}' stroke='{k}' stroke-width='2.5'/><path d='M35 33L30 16L41 4H59L70 16L65 33Z' fill='{c2}' stroke='{k}' stroke-width='2.5' stroke-linejoin='round'/><path d='M41 4L47 16L43 33M59 4L53 16L57 33M30 16H70' fill='none' stroke='{k}' stroke-width='1.5' stroke-linejoin='round'/>"),
 ('anfora','Ánfora',"M35 1.5H65C88 22 98.5 44 98.5 64C98.5 86 84 98.5 62 98.5H38C16 98.5 1.5 86 1.5 64C1.5 44 12 22 35 1.5Z","<rect x='42' y='26' width='16' height='19' rx='2' fill='{c3}' stroke='{k}' stroke-width='2.5'/><circle cx='50' cy='15' r='11' fill='{c2}' stroke='{k}' stroke-width='2.5'/>"),
 ('arabe','Árabe',"M1.5 24Q1.5 13 14 13H30Q43 13 50 1.5Q57 13 70 13H86Q98.5 13 98.5 24V88Q98.5 98.5 88 98.5H12Q1.5 98.5 1.5 88Z","<path d='M50 2L53 11C66 16 67 30 59 36H41C33 30 34 16 47 11Z' fill='{c2}' stroke='{k}' stroke-width='2.5' stroke-linejoin='round'/><rect x='38' y='35' width='24' height='8' rx='2' fill='{c3}' stroke='{k}' stroke-width='2.5'/>"),
 ('barril','Barril',"M17 1.5H83C98.5 28 98.5 72 83 98.5H17C1.5 72 1.5 28 17 1.5Z","<rect x='42' y='32' width='16' height='13' fill='{c3}' stroke='{k}' stroke-width='2.5'/><rect x='26' y='16' width='48' height='18' rx='6' fill='{c2}' stroke='{k}' stroke-width='2.5'/><rect x='40' y='7' width='20' height='10' rx='3' fill='{c2}' stroke='{k}' stroke-width='2.5'/>"),
 ('atomizador','Atomizador',"M22 1.5H78Q98.5 1.5 98.5 22V78Q98.5 98.5 78 98.5H22Q1.5 98.5 1.5 78V22Q1.5 1.5 22 1.5Z","<rect x='42' y='30' width='16' height='15' fill='{c3}' stroke='{k}' stroke-width='2.5'/><rect x='37' y='12' width='26' height='20' rx='3' fill='{c2}' stroke='{k}' stroke-width='2.5'/><path d='M63 20H78' stroke='{k}' stroke-width='3' stroke-linecap='round'/><ellipse cx='87' cy='20' rx='10' ry='12' fill='{c2}' stroke='{k}' stroke-width='2.5'/>"),
 ('escalonado','Escalonado',"M30 1.5H70V11H85V22H98.5V90Q98.5 98.5 90 98.5H10Q1.5 98.5 1.5 90V22H15V11H30Z","<rect x='35' y='24' width='30' height='21' rx='2' fill='{c2}' stroke='{k}' stroke-width='2.5'/><rect x='41' y='8' width='18' height='17' rx='2' fill='{c2}' stroke='{k}' stroke-width='2.5'/>"),
 ('trapecio','Trapecio',"M25 1.5H75L98.5 91Q98.5 98.5 91 98.5H9Q1.5 98.5 1.5 91Z","<rect x='43' y='28' width='14' height='17' fill='{c3}' stroke='{k}' stroke-width='2.5'/><rect x='34' y='14' width='32' height='16' rx='3' fill='{c2}' stroke='{k}' stroke-width='2.5'/><circle cx='50' cy='8' r='6' fill='none' stroke='{k}' stroke-width='2.5'/>"),
]
CUERPO="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='{d}' fill='{c1}' stroke='{k}' stroke-width='2.5' stroke-linejoin='round' vector-effect='non-scaling-stroke'/><path d='M13 30V72' fill='none' stroke='#fff' stroke-opacity='.55' stroke-width='7' stroke-linecap='round' vector-effect='non-scaling-stroke'/></svg>"
TAPA="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 46'>{t}</svg>"
def relleno(t, pal): return re.sub(r'\{(\w+)\}', lambda m: pal.get(m.group(1), m.group(0)), t)
PALF={'c1':'#5fd9cc','c2':'#0d9488','c3':'#bfeee8','k':K}
T['frasco']=tema('frasco', CARD, CIMG, NAME, '#0d9488', f"background:#e3faf6;border-left:0;border-radius:0 18px 18px 0;color:{K};padding-top:3.3rem",
  "position:relative;z-index:0;background:transparent;border:0;box-shadow:none;padding:1.2rem .6rem .85rem;overflow:visible",
  POL(K), f"font:400 2.3rem/1 {AB};color:{K};letter-spacing:-.02em", "color:rgba(29,26,22,.62);font-size:.7rem", AHO('#fff',K)+f";border:2px solid {K}", ON('#0d9488','#fff'), Q, pill('#5fd9cc',K), circ('#5fd9cc',K),
  x=f"& .popt.lit::before{{content:'';position:absolute;top:0;left:0;right:0;bottom:0;z-index:-1;background:var(--s1) center/100% 100% no-repeat;filter:drop-shadow(3px 4px 0 {K})}}& .popt.lit::after{{content:'';position:absolute;left:50%;bottom:100%;width:104px;height:48px;margin:0 0 -3px -52px;background:var(--s2) center bottom/contain no-repeat;z-index:-1}}html.lite & .popt.lit::before{{filter:none}}")

# ── de cada tema: nombre, colores que se pueden cambiar, tira de arriba y celular ─────────────────────
KK=('k','Tinta (contornos y letra)',K)
def tira(bg,fg,bd,ic_bg,ic_fg,fam,cd_bg,cd_fg,extra=''):
    return f"#rtTira.rt-@@{{background:{bg};color:{fg};border:{bd};{extra}}}#rtTira.rt-@@ .rt-t-ic{{background:{ic_bg};color:{ic_fg}}}#rtTira.rt-@@ .rt-t-tx b{{font-family:{fam};font-weight:400}}#rtTira.rt-@@ .rt-t-cd{{background:{cd_bg};color:{cd_fg}}}"
TI=lambda acc,fg='#fff',fam=AB: tira('#fffaf0',K,f'2px solid {K}',acc,fg,fam,acc,fg,f'box-shadow:3px 4px 0 {K}')
EXTRA={
 'cupon':dict(n='Cupón',d='Cupón troquelado',f=['Archivo+Black'],pal=[('c1','Color del cupón','#e4472f'),('c2','Papel','#fff8ea'),KK],z=dict(n=1.32,p=2.55,c=.7,s=1.22,sw=70,mn=1.5,mp=2.3)),
 'etiqueta':dict(n='Etiqueta',d='Etiqueta colgante',f=['Archivo+Black'],pal=[('c1','Color de la etiqueta','#ffc93c'),('c2','Fondo de la tarjeta','#fffaf0'),KK],z=dict(n=1.32,p=2.5,c=.68,s=1.15,sw=62,mn=1.5,mp=2.3),
   svg=["<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='M9 1.2H98.8V98.8H9L1.2 80V20Z' fill='{c1}' stroke='{k}' stroke-width='2' stroke-linejoin='round' vector-effect='non-scaling-stroke'/></svg>",
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 92' fill='none' stroke='{k}' stroke-width='2' stroke-linecap='round'><path d='M62 88C40 74 50 34 6 4'/><path d='M62 88C34 80 30 44 2 22'/></svg>",
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='M16 1.2H84L98.8 11V98.8H1.2V11Z' fill='{c1}' stroke='{k}' stroke-width='2' stroke-linejoin='round' vector-effect='non-scaling-stroke'/></svg>"]),
 'sticker':dict(n='Calcomanía',d='Calcomanía con la punta despegada',f=['Baloo+2:wght@700;800'],pal=[('c1','Color principal','#ff4f8b'),('c2','Acento (botón, sello, ahorro)','#ffe14d'),('c3','Sombra','#c2185b'),('c4','Letra del precio','#2a1030')],z=dict(n=1.65,p=2.55,c=.8,s=1.3,sw=62,mn=1.9,mp=2.35)),
 'toldo':dict(n='Vidriera',d='Vidriera con toldo',f=['Archivo+Black'],pal=[('c1','Color del toldo','#0fa968'),('c2','Crema','#fffaf0'),('c3','Fondo del precio','#dff5ea'),('c4','Letra de color','#0b7d4d'),KK],z=dict(n=1.32,p=2.4,c=.74,s=1.15,sw=62,mn=1.5,mp=2.2)),
 'pase':dict(n='Pase',d='Pase de abordar',f=['Archivo+Black'],pal=[('c1','Color principal','#2f5bff'),('c2','Fondo del talón','#eef2ff'),KK],z=dict(n=1.3,p=2.45,c=.76,s=1.15,sw=62,mn=1.4,mp=2.2)),
 'gondola':dict(n='Cartel de súper',d='Precio gigante con franja',f=['Archivo+Black','Bebas+Neue'],pal=[('c1','Franja y botón','#e3001b'),('c2','Cartel del precio','#ffe500'),('c3','Fondo del panel','#fff6b8'),KK],t=tira('#ffe500',K,f'3px solid {K}','#e3001b','#fff',AB,'#e3001b','#fff',f'box-shadow:4px 5px 0 {K};border-radius:8px')),
 'comic':dict(n='Cómic',d='Historieta con puntitos',f=['Bangers'],pal=[('c1','Precio y botón','#e3001b'),('c2','Fondo del panel','#ffdd00'),('c3','Cinta','#29c5f6'),KK],t=tira('#ffdd00',K,f'4px solid {K}','#e3001b','#fff',"'Bangers',"+AB,'#fff',K,f'box-shadow:5px 5px 0 {K};border-radius:4px')+"#rtTira.rt-@@ .rt-t-tx b{letter-spacing:.05em;font-size:1.5rem}#rtTira.rt-@@ .rt-t-cd{border:2.5px solid #1d1a16;border-radius:6px}"),
 'almanaque':dict(n='Almanaque',d='Hoja de calendario',f=['Archivo+Black'],pal=[('c1','Color principal','#ff6a13'),('c2','Fondo del panel','#fff0e3'),KK],t=TI('#ff6a13')),
 'mensaje':dict(n='Mensaje de chat',d='El precio en una burbuja',f=['Baloo+2:wght@700;800'],pal=[('c1','Burbuja','#1fb95a'),('c2','Verde oscuro (botón, marca)','#128c4a'),('c3','Fondo de la tarjeta','#efe7dc'),KK],
   t=tira('#efe7dc',K,f'2px solid {K}','#1fb95a','#fff',"'Baloo 2',"+AB,'#1fb95a','#fff',f'box-shadow:3px 4px 0 {K}')+"#rtTira.rt-@@ .rt-t-tx b{font-weight:800}",
   m="& .cimg{margin:12px 12px 0;width:auto;min-width:0;align-self:stretch}"),
 'notificacion':dict(n='Notificación',d='Aviso de celular',f=[],pal=[('c1','Color (marca, botón y detalles)','#6c4cff'),('c2','Fondo','#ece8ff'),('c3','Sello','#ff3b30'),('c4','Letra','#1c1640')],
   t="#rtTira.rt-@@{background:#ece8ff;color:#1c1640;border:0;border-radius:22px;box-shadow:0 0 0 1.5px rgba(0,0,0,.08),0 14px 24px -18px rgba(0,0,0,.45)}#rtTira.rt-@@ .rt-t-ic{background:#6c4cff;color:#fff;border-radius:10px}#rtTira.rt-@@ .rt-t-tx b{font-family:'Unbounded','DM Sans',sans-serif;font-weight:700;font-size:1.08rem;letter-spacing:-.02em}#rtTira.rt-@@ .rt-t-cd{background:#fff;color:#6c4cff;border-radius:12px}",
   m="& .cimg{margin:12px 12px 0;width:auto;min-width:0;align-self:stretch}"),
 'frasco':dict(n='Frasco de perfume',d='El precio adentro de un frasco (se elige la forma)',f=['Archivo+Black'],pal=[('c1','Vidrio','#5fd9cc'),('c2','Tapa y botón','#0d9488'),('c3','Cuello','#bfeee8'),('c4','Fondo del panel','#e3faf6'),KK],t=TI('#0d9488')),
 'polaroid':dict(n='Foto instantánea',d='Foto pegada con cinta',f=['Baloo+2:wght@700;800','Permanent+Marker','Caveat:wght@700'],pal=[('c1','Fondo','#cfe6ff'),('c2','Precio, botón y sello','#e63971'),('c3','Rótulo y marca','#1b4f9c'),KK],
   t=tira('#cfe6ff',K,f'2px solid {K}','#e63971','#fff',"'Baloo 2',"+AB,'#fff',K,f'box-shadow:3px 4px 0 {K}')+"#rtTira.rt-@@ .rt-t-tx b{font-weight:800}#rtTira.rt-@@ .rt-t-cd{border:2px solid #1d1a16}",
   m="& .cimg{margin:22px 26px 4px;width:auto;min-width:0;align-self:stretch;transform:rotate(-2deg)}& .rt-pct{right:6px;bottom:36px}"),
 'bolsa':dict(n='Bolsa de compras',d='El precio en una bolsa',f=['Archivo+Black'],pal=[('c1','Bolsa','#ff6b4a'),('c2','Fondo del panel','#ffeee8'),KK],t=TI('#ff6b4a')),
 'caramelo':dict(n='Caramelo',d='Envoltorio a rayas',f=['Lilita+One','Pacifico'],pal=[('c1','Color principal','#ff5fa2'),('c2','Sombra','#d63a80'),('c3','Letra del nombre','#3a1230')],
   t="#rtTira.rt-@@{background:linear-gradient(#fff,#fff) padding-box,repeating-linear-gradient(115deg,#ff5fa2 0 12px,#fff 12px 24px) border-box;border:6px solid transparent;border-radius:24px;color:#3a1230}#rtTira.rt-@@ .rt-t-ic{background:#ff5fa2;color:#fff}#rtTira.rt-@@ .rt-t-tx b{font-family:'Pacifico',cursive;font-weight:400;color:#ff5fa2;font-size:1.35rem;line-height:1.25}#rtTira.rt-@@ .rt-t-cd{background:#ff5fa2;color:#fff}",
   m="& .rt-o1,& .rt-o2{display:none}"),
 'marquesina':dict(n='Marquesina',d='Cartel con bombitas',f=['Alfa+Slab+One'],pal=[('c1','Fondo','#6a22c9'),('c2','Acento (cinta, botón, sello)','#ffd23f'),('c3','Bombitas','#ffe08a'),('c4','Crema','#fff6d6'),KK],
   t=tira('#6a22c9','#fff6d6',f'3px solid {K}','#ffd23f',K,"'Alfa Slab One',serif",'#ffd23f',K,f'box-shadow:4px 5px 0 {K}'),
   m="& .cimg{margin:22px 22px 0;width:auto;min-width:0;align-self:stretch}& .cright{padding:.9rem 1.5rem 1.6rem}& .cinfo{padding-left:1.5rem;padding-right:1.5rem}"),
 'sol':dict(n='Sol',d='Rayos detrás del precio',f=['Lilita+One'],pal=[('c1','Rayos claros','#ffc21a'),('c2','Rayos oscuros','#ffa200'),('c3','Precio y botón','#e65100'),('c4','Fondo de la tarjeta','#fffaf0'),KK],
   t=tira('#ffc21a',K,f'2px solid {K}','#e65100','#fff',"'Lilita One',sans-serif",'#fff',K,f'box-shadow:3px 4px 0 {K}')+"#rtTira.rt-@@ .rt-t-cd{border:2px solid #1d1a16}"),
 'flash':dict(n='Rayo',d='Corte en diagonal con rayo',f=['Archivo+Black'],pal=[('c1','Color principal','#ff2d87'),('c2','Acento (rayo, cinta, botón)','#ffe600'),KK],
   t=tira('#ff2d87','#fff',f'2px solid {K}','#ffe600',K,AB,'#ffe600',K,f'box-shadow:3px 4px 0 {K}'),
   m="& .cright{padding:2.9rem .85rem .9rem}& .cright::before{left:0;right:0;top:-1px;bottom:auto;width:auto;height:34px;background:linear-gradient(to bottom right,#fff 49.6%,rgba(255,255,255,0) 50%)}& .cright::after{left:14px;top:-22px;width:38px;height:74px;margin-top:0}"),
 'banderines':dict(n='Banderines',d='Guirnalda y confeti',f=['Lilita+One'],pal=[('c1','Precio y botón','#ff3d6e'),('c2','Acento (cinta y sello)','#ffd23f'),('c3','Ahorro','#00b3a4'),KK],t=TI('#ff3d6e','#fff',"'Lilita One',sans-serif"),
   m="& .cimg{border-radius:0}& .cright{border-radius:0 0 18px 18px}"),
 'globos':dict(n='Globos',d='El precio colgado de tres globos',f=['Baloo+2:wght@700;800'],pal=[('c1','Azul (botón, cinta)','#1b8de0'),('c2','Rojo (precio, sello)','#ff4d4d'),('c3','Amarillo (ahorro)','#ffd23f'),('c4','Fondo del panel','#dff2ff'),KK],
   t=TI('#1b8de0','#fff',"'Baloo 2',"+AB)+"#rtTira.rt-@@ .rt-t-tx b{font-weight:800}"),
 'estampilla':dict(n='Estampilla',d='Borde dentado',f=['Archivo+Black'],pal=[('c1','Borde','#2f9bf0'),('c2','Precio y letra','#1b6fd1'),('c3','Papel','#fffaf0'),KK],mc='igual',
   t=tira('#fffaf0',K,'3px dashed #2f9bf0','#2f9bf0','#fff',AB,'#2f9bf0','#fff','border-radius:6px')+"#rtTira.rt-@@ .rt-t-tx b{color:#1b6fd1}",
   m="& .rt-o2{display:none}"),
 'premio':dict(n='Premio',d='Cinta y roseta',f=['Alfa+Slab+One'],pal=[('c1','Fondo del panel','#0c9d6c'),('c2','Dorado','#ffd23f'),('c3','Sombra','#06603f'),KK],
   t=tira('#0c9d6c','#fff',f'2px solid {K}','#ffd23f',K,"'Alfa Slab One',serif",'#ffd23f',K,f'box-shadow:3px 4px 0 {K}')),
 'memphis':dict(n='Geométrico',d='Formas de colores',f=['Archivo+Black'],pal=[('c1','Fondo del panel','#9fe8d8'),('c2','Rosa','#ff7eb6'),('c3','Amarillo','#ffd23f'),('c4','Sello','#00c2a8'),KK],
   t=tira('#9fe8d8',K,f'3px solid {K}',K,'#fff',AB,'#ffd23f',K,'border-radius:0;box-shadow:6px 6px 0 #ff7eb6')+"#rtTira.rt-@@ .rt-t-cd{border:2.5px solid #1d1a16;border-radius:0}"),
 'retro':dict(n='Retro',d='Franjas de los 70',f=['Righteous'],pal=[('c1','Naranja','#f26b21'),('c2','Mostaza','#f5b700'),('c3','Verde','#1a9c91'),('c4','Crema','#fff3dc'),('c5','Marrón','#5a2d0c')],
   t=tira('#fff3dc','#5a2d0c','2.5px solid #5a2d0c','#f26b21','#fff3dc',"'Righteous',sans-serif",'#1a9c91','#fff3dc','box-shadow:3px 4px 0 #5a2d0c'),
   m="& .cright{padding:2.3rem .85rem .9rem}& .cright::before{left:0;right:0;top:0;bottom:auto;width:auto;height:24px;background:linear-gradient(#f26b21 0 8px,#f5b700 8px 16px,#1a9c91 16px 24px)}"),
 'liquida':dict(n='Liquidación',d='Cinta a rayas',f=['Bebas+Neue'],pal=[('c1','Amarillo','#ffd400'),KK],
   t=tira('#ffd400',K,f'3px solid {K}',K,'#ffd400',"'Bebas Neue',"+AB,K,'#ffd400',f'box-shadow:4px 5px 0 {K};border-radius:8px')+"#rtTira.rt-@@ .rt-t-tx b{font-size:1.7rem;letter-spacing:.06em}",
   m="& .cimg{margin:12px 14px 0;width:auto;min-width:0;align-self:stretch}& .cinfo{padding-left:1rem;padding-right:1rem}& .cright{padding:.7rem 1rem 1rem}"),
 'cuaderno':dict(n='Cuaderno',d='Hoja rayada y marcador',f=['Caveat:wght@700','Permanent+Marker'],pal=[('c1','Birome (nombre, botón)','#16357a'),('c2','Marcador (precio)','#e3262d'),('c3','Resaltador','#fff35c'),KK],
   t="#rtTira.rt-@@{background:repeating-linear-gradient(#fffef8 0 21px,#c4deff 21px 22.5px);color:#1d1a16;border:2px solid #1d1a16;border-radius:6px 12px 12px 6px;box-shadow:3px 4px 0 #1d1a16}#rtTira.rt-@@ .rt-t-ic{background:#e3262d;color:#fff}#rtTira.rt-@@ .rt-t-tx b{font-family:'Caveat',cursive;font-weight:700;color:#16357a;font-size:1.8rem;line-height:.9}#rtTira.rt-@@ .rt-t-cd{background:#16357a;color:#fff;border-radius:8px}",
   m="&{background:repeating-linear-gradient(#fffef8 0 27px,#c4deff 27px 28.5px) !important}& .cimg{margin:24px 26px 6px 34px;width:auto;min-width:0;align-self:stretch;transform:rotate(-1.5deg)}& .cinfo{padding-left:1.6rem}& .cright{padding-left:1.6rem}"),
}
ORDEN=['cupon','etiqueta','sticker','toldo','pase','gondola','comic','almanaque','mensaje','notificacion','frasco','polaroid','bolsa','caramelo','marquesina','sol','flash','banderines','globos','estampilla','premio','memphis','retro','liquida','cuaderno']

def arma(n):
    p=PIEZAS[n]; e=EXTRA[n]; P='§ .rt-'+n; r=[]; M=[]
    cimg=p['cimg']; alto=re.search(r'(?<![-\w])height:(\d+)px', cimg)
    if alto: cimg=re.sub(r'(?<![-\w])height:\d+px;?', '', cimg).strip(';')
    cinta=p['cinta']; ct=val(cinta,'transform'); centrada='translateX(-50%)' in (ct or '')
    fc=fs(cinta) or .7
    cinta=re.sub(r'padding:([^;]+)', lambda m: 'padding:'+' '.join(('%.3gem'%(float(x[:-3])/fc)) if x.endswith('rem') else x for x in m.group(1).split()), cinta)
    r.append(f"{P}{{{imp(p['card'])}}}")
    r.append(f"{P} .cimg{{{imp(cimg)}}}")
    if alto: r.append(f"@media(min-width:681px){{{P} .cimg{{height:{alto.group(1)}px !important}}}}")
    if p['cinfo']: r.append(f"{P} .cinfo{{{imp(p['cinfo'])}}}")
    r.append(f"{P} .cinfo .cname{{{imp(p['cname']+';margin:.3rem 0 .3rem;text-transform:none')}}}")
    r.append(f"{P} .cinfo .cbrand-mask{{background:{p['logo']} !important}}")
    r.append(f"{P} .cinfo .cbrand,{P} .cinfo .cbrand-txt{{background:{p['logo']};-webkit-background-clip:text;background-clip:text}}")
    r.append(f"{P} .cright{{{imp(p['cright'])}}}")
    r.append(f"{P} .popt.lit{{{imp(p['popt'])}}}")
    r.append(f"{P} .popt.lit .pol{{{imp(p['pol'])}}}")
    r.append(f"{P} .popt.lit .pov{{{imp(p['pov'])}}}")
    r.append(f"{P} .popt.lit .pov+div{{{imp(p['antes'])}}}")
    r.append(f"{P} .rt-aho{{{p['aho']}}}{P} .rt-aho b{{{p['ahob']}}}")
    tc=p['tc']
    r.append(f"{P} .decan-sep{{background:{tc} !important;opacity:.3}}")
    r.append(f"{P} .dc-wrap{{background:{p['dcbg']} !important;border:1.5px dashed {tc} !important}}")
    r.append(f"{P} .decan-lbl,{P} .decan-val,{P} .dc-num{{color:{tc} !important}}")
    r.append(f"{P} .dc-btn{{background:transparent !important;border:1px solid {tc} !important;color:{tc} !important;box-shadow:none !important}}")
    r.append(f"{P} .dc-add{{{imp(p['add'])};font:800 .5rem/1 'DM Sans',sans-serif !important;box-shadow:none !important;border-width:1.5px !important;letter-spacing:0 !important;text-transform:none !important;transform:none !important}}")
    r.append(f"{P} .qctrl{{{imp(p['q'])}}}{P} .qctrl .qb,{P} .qn{{color:{p['qt']} !important}}")
    r.append(f"{P} .abtn{{{imp(p['off'])}}}{P} .abtn:not(:disabled){{{imp(p['on'])}}}")
    r.append(f"{P} .cright>div:last-child>button{{background:{p['dcbg']} !important;color:{tc} !important;border:1.5px solid {tc} !important;box-shadow:none !important}}")
    r.append(f"{P} .nv-links>*{{background:#fff !important;color:{K} !important;border-color:{K} !important}}")
    r.append(f"{P} .rt-cinta{{{cinta}}}")
    r.append(f"{P} .rt-pct{{{p['pct']}}}")
    if p['x']: r.append(p['x'].replace('&',P))
    # celular
    br=val(cimg,'border-right'); bl=val(p['cright'],'border-left'); rad=val(cimg,'border-radius') or ''
    mm=re.match(r'^(\d+px) 0 0 \1$', rad)
    if 'margin' not in cimg:
        M.append(f"{P} .cimg{{border-right:0 !important;border-bottom:{br or 0} !important;border-radius:{(mm.group(1)+' '+mm.group(1)+' 0 0') if mm else '0'} !important}}")
        rr=val(p['cright'],'border-radius') or ''; m2=re.match(r'^0 (\d+px) \1 0$', rr)
        M.append(f"{P} .cright{{border-left:0 !important;border-top:{bl if bl and bl!='0' else 0} !important;border-radius:{('0 0 '+m2.group(1)+' '+m2.group(1)) if m2 else '0'} !important}}")
    else:
        M.append(f"{P} .cright{{border-left:0 !important}}")
    if not centrada:
        if e.get('mc')=='igual': pass
        else: M.append(f"{P} .rt-cinta{{left:50% !important;transform:translateX(-50%) {ct if ct else ''}}}")
    else: M.append(f"{P} .rt-cinta{{transform:{ct}}}")
    if e.get('mc')=='igual': M.append(f"{P} .rt-cinta{{left:{val(cinta,'left') or '26px'} !important;transform:{ct or 'none'}}}")
    M.append(f"{P} .cinfo .cname{{text-align:center !important}}")
    if e.get('m'): M.append(re.sub(r'\{([^{}]*)\}', lambda m: '{'+imp(m.group(1))+'}', e['m']).replace('&',P))
    z=dict(n=fs(p['cname']) or 1.34, p=fs(p['pov']) or 2.5, c=fc, s=fs(p['pct']) or 1.15, sw=int((re.search(r'width:(\d+)px', p['pct']) or [0,62])[1]))
    z['mn']=round(z['n']*1.15,2); z['mp']=round(z['p']*.94,2)
    return '\n'.join(r), '\n'.join(M), z

def tamanos(n, z):
    P='§ .rt-'+n
    pc=(f"{P} .cinfo .cname{{font-size:calc({z['n']}rem*var(--zn,1)) !important}}{P} .popt.lit .pov{{font-size:calc({z['p']}rem*var(--zp,1)) !important}}"
        f"{P} .rt-cinta{{font-size:calc({z['c']}rem*var(--zc,1))}}{P} .rt-pct{{width:calc({z['sw']}px*var(--zs,1));height:calc({z['sw']}px*var(--zs,1));font-size:calc({z['s']}rem*var(--zs,1))}}")
    mo=(f"{P} .cinfo .cname{{font-size:calc({z['mn']}rem*var(--zn,1)) !important}}{P} .popt.lit .pov{{font-size:calc({z['mp']}rem*var(--zp,1)) !important}}"
        f"{P} .rt-pct{{width:calc({round(z['sw']*1.06)}px*var(--zs,1));height:calc({round(z['sw']*1.06)}px*var(--zs,1))}}")
    return pc, mo

base=open(os.path.join(AQUI,'base.css')).read()
i0=base.index('/* ══ CUPÓN'); comun=base[:i0]
bloques={}
marcas=[('cupon','/* ══ CUPÓN'),('etiqueta','/* ══ ETIQUETA'),('sticker','/* ══ STICKER'),('toldo','/* ══ TOLDO'),('pase','/* ══ PASE')]
for k,(n,mk) in enumerate(marcas):
    a=base.index(mk); b=base.index(marcas[k+1][1]) if k+1<len(marcas) else len(base)
    bloques[n]=base[a:b].rstrip()+'\n'

salida=[comun.rstrip()+"\nhtml[data-rtno~=\"sello\"] § .rt-pct{display:none !important}html[data-rtno~=\"ahorro\"] § .rt-aho{display:none !important}html[data-rtno~=\"cinta\"] § .rt-cinta{display:none !important}\n"]
META={}; POR={}
for n in ORDEN:
    e=EXTRA[n]; svgs={}
    if n in bloques:
        css=bloques[n]; z=e['z']
        if e.get('svg'):
            k=[0]
            def rep(m):
                k[0]+=1; return 'var(--s%d)'%k[0]
            css=re.sub(r'url\("data:image/svg\+xml,[^"]*"\)', rep, css)
            assert k[0]==len(e['svg']), (n,k[0])
            for j,t in enumerate(e['svg']): svgs['s%d'%(j+1)]=t
        pc,mo=tamanos(n,z); css+=pc+"\n@media(max-width:680px){"+mo+"}\n"
    else:
        cuerpo,movil,z=arma(n)
        pc,mo=tamanos(n,z)
        t=(e.get('t') or '').replace('@@',n)
        css=f"\n/* ══ {e['n'].upper()} ═══ */\n{cuerpo}\n{pc}\n@media(max-width:680px){{{movil}\n{mo}}}\n{t}\n"
    pal=e['pal']; pd={k:v for k,_,v in pal}
    # dibujos: los que usan colores del tema pasan a variables (así cambian con el color)
    def repsvg(m):
        raw=SVGS[int(m.group(1))]; t=raw; usa=False
        for k,_,v in pal:
            if re.search(re.escape(v)+r'(?![0-9a-fA-F])', t, re.I): t=re.sub(re.escape(v)+r'(?![0-9a-fA-F])', '{'+k+'}', t, flags=re.I); usa=True
        if not usa: return cod(raw)
        nom='s%d'%(len(svgs)+1); svgs[nom]=t; return 'var(--%s)'%nom
    css=re.sub(r'@@SVG(\d+)@@', repsvg, css)
    if n=='frasco':
        svgs={}   # los arma temas.js según la forma elegida
    for k,_,v in pal:
        css=re.sub(re.escape(v)+r'(?![0-9a-fA-F])', 'var(--%s)'%k, css, flags=re.I)
    dv=[f"--{k}:{v}" for k,_,v in pal]
    if n=='frasco':
        f0=FORMAS[0]; dv.append('--s1:'+cod(relleno(CUERPO.replace('{d}',f0[2]),pd))); dv.append('--s2:'+cod(relleno(TAPA.replace('{t}',f0[3]),pd)))
    for sk,t in svgs.items(): dv.append(f"--{sk}:"+cod(relleno(t,pd)))
    css=f"§ .rt-{n},#rtTira.rt-{n}{{{';'.join(dv)}}}\n"+css
    POR[n]=css.replace('§','#listContainer#listContainer').replace('.popt.lit','.popt[style*="grid-column"]')
    META[n]=dict(n=e['n'],d=e['d'],f=e['f'],c=[[k,l,v] for k,l,v in pal],s=svgs)
# la caja del precio de la oferta: el catálogo le saca la clase "lit" cuando el cliente sube la cantidad, así que se la busca
# por su estilo (ocupa toda la fila), no por esa clase
CAJA=lambda t: t.replace('.popt.lit','.popt[style*="grid-column"]')
css=CAJA('\n'.join(salida).replace('§','#listContainer#listContainer'))
os.makedirs(os.path.join(RAIZ,'rotacion'),exist_ok=True)
open(os.path.join(RAIZ,'rotacion','rotacion.css'),'w').write(css)
os.makedirs(os.path.join(RAIZ,'rotacion','t'),exist_ok=True)
for n in ORDEN: open(os.path.join(RAIZ,'rotacion','t',n+'.css'),'w').write('/* tema "%s" de la rotación de stock (lo arma docs/herramientas/rotacion-temas/gen.py: no editar a mano) */\n'%n+POR[n])
print('por tema:', ' '.join('%s %.1fk'%(n,len(POR[n])/1000) for n in ORDEN))
JS=open(os.path.join(AQUI,'temas.plantilla.js')).read()
JS=JS.replace('/*ORDEN*/[]',json.dumps(ORDEN)).replace('/*TEMAS*/{}',json.dumps(META,ensure_ascii=False,separators=(',',':'))).replace('/*FORMAS*/[]',json.dumps([dict(id=a,n=b,d=c,t=d) for a,b,c,d in FORMAS],ensure_ascii=False,separators=(',',':'))).replace('/*CUERPO*/""',json.dumps(CUERPO)).replace('/*TAPA*/""',json.dumps(TAPA))
open(os.path.join(RAIZ,'rotacion','temas.js'),'w').write(JS)
print('rotacion.css', len(css), '· temas.js', len(JS), '· temas', len(ORDEN))
