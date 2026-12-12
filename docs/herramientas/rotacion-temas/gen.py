# Genera el CSS de los temas en prueba (solo para las capturas; no va al repo hasta que Ger apruebe).
import math, urllib.parse, json
K='#1d1a16'
def imp(d):
    out=[]
    for x in d.split(';'):
        x=x.strip()
        if not x: continue
        out.append(x if x.endswith('!important') else x+' !important')
    return ';'.join(out)
def svg(s): return "url(\"data:image/svg+xml,"+urllib.parse.quote(s.replace('"',"'"),safe="/:=,;'() ")+"\")"
def star(n,ri):
    p=[]
    for i in range(n*2):
        r=50 if i%2==0 else ri; a=math.pi*i/n - math.pi/2
        p.append('%.1f%% %.1f%%'%(50+r*math.cos(a),50+r*math.sin(a)))
    return 'polygon('+','.join(p)+')'
STAR=star(12,38); ROS=star(22,44); SOL=star(16,36)
OFF_L='background:transparent;color:rgba(29,26,22,.5);border:2px dashed rgba(29,26,22,.45);box-shadow:none'
OFF_D='background:transparent;color:rgba(255,255,255,.88);border:2px dashed rgba(255,255,255,.8);box-shadow:none'
def tema(n, card, cimg, cname, logo, cright, popt, pol, pov, antes, aho, on, q, cinta, pct, tc=K, qt=K, off=None, ahob='font-weight:800', cinfo='', dcbg='transparent', add=None, x=''):
    P='§ .rt-'+n; off=off or OFF_L; add=add or on
    r=[]
    r.append(f"{P}{{{imp(card)}}}")
    r.append(f"{P} .cimg{{{imp(cimg)}}}")
    if cinfo: r.append(f"{P} .cinfo{{{imp(cinfo)}}}")
    r.append(f"{P} .cinfo .cname{{{imp(cname+';margin:.3rem 0 .3rem;text-transform:none')}}}")
    r.append(f"{P} .cinfo .cbrand-mask{{background:{logo} !important}}")
    r.append(f"{P} .cinfo .cbrand,{P} .cinfo .cbrand-txt{{background:{logo};-webkit-background-clip:text;background-clip:text}}")
    r.append(f"{P} .cright{{{imp(cright)}}}")
    r.append(f"{P} .popt.lit{{{imp(popt)}}}")
    r.append(f"{P} .popt.lit .pol{{{imp(pol)}}}")
    r.append(f"{P} .popt.lit .pov{{{imp(pov)}}}")
    r.append(f"{P} .popt.lit .pov+div{{{imp(antes)}}}")
    r.append(f"{P} .rt-aho{{{aho}}}{P} .rt-aho b{{{ahob}}}")
    r.append(f"{P} .decan-sep{{background:{tc} !important;opacity:.3}}")
    r.append(f"{P} .dc-wrap{{background:{dcbg} !important;border:1.5px dashed {tc} !important}}")
    r.append(f"{P} .decan-lbl,{P} .decan-val,{P} .dc-num{{color:{tc} !important}}")
    r.append(f"{P} .dc-btn{{background:transparent !important;border:1px solid {tc} !important;color:{tc} !important;box-shadow:none !important}}")
    r.append(f"{P} .dc-add{{{imp(add)};font:800 .5rem/1 'DM Sans',sans-serif !important;box-shadow:none !important;border-width:1.5px !important;letter-spacing:0 !important;text-transform:none !important;transform:none !important}}")
    r.append(f"{P} .qctrl{{{imp(q)}}}{P} .qctrl .qb,{P} .qn{{color:{qt} !important}}")
    r.append(f"{P} .abtn{{{imp(off)}}}{P} .abtn:not(:disabled){{{imp(on)}}}")
    r.append(f"{P} .cright>div:last-child>button{{background:{dcbg} !important;color:{tc} !important;border:1.5px solid {tc} !important;box-shadow:none !important}}")
    r.append(f"{P} .nv-links>*{{background:#fff !important;color:{K} !important;border-color:{K} !important}}")
    r.append(f"{P} .rt-cinta{{{cinta}}}")
    r.append(f"{P} .rt-pct{{{pct}}}")
    if x: r.append(x.replace('&',P))
    return '\n'.join(r)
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
T={}
T['gondola']=tema('gondola', f"background:#fff;border:3px solid {K};border-radius:10px;box-shadow:5px 6px 0 {K}", f"background:#fff;border-right:3px solid {K};border-radius:7px 0 0 7px", NAME, K,
  f"background:#fff6b8;border-left:0;border-radius:0 7px 7px 0;color:{K}",
  f"background:#ffe500;border:3px solid {K};border-radius:6px;box-shadow:3px 4px 0 {K};padding:0 0 .45rem;overflow:hidden",
  f"align-self:stretch;background:#e3001b;color:#fff;font:400 .78rem/1 {AB};letter-spacing:.16em;text-transform:uppercase;padding:.42rem 0;margin:0 0 .3rem;border-bottom:3px solid {K}",
  f"font:400 3.3rem/.92 'Bebas Neue',{AB};color:{K};letter-spacing:.01em", "color:#6b5d00;font-size:.7rem;margin-top:.05rem",
  "margin-top:.3rem;background:#e3001b;color:#fff;border-radius:4px;padding:.32rem .6rem;font:700 .64rem/1 'DM Sans',sans-serif", ON('#e3001b','#fff'), f"background:#fff;border:2.5px solid {K};box-shadow:2px 3px 0 {K}",
  f"top:-16px;left:24px;background:#e3001b;color:#fff;border:2.5px solid {K};border-radius:4px;padding:.45rem .8rem;font:400 .72rem/1 {AB};letter-spacing:.1em;text-transform:uppercase;transform:rotate(-3deg);box-shadow:3px 3px 0 {K}",
  f"width:76px;height:76px;background:#e3001b;color:#fff;font:400 1.22rem/1 {AB};-webkit-clip-path:{STAR};clip-path:{STAR}", ahob='color:#ffe500;font-weight:800')
T['comic']=tema('comic', f"background:#fff;border:4px solid {K};border-radius:4px;box-shadow:7px 7px 0 {K}",
  f"background:radial-gradient(ellipse at 50% 50%,#fff 0 52%,rgba(255,255,255,0) 100%),radial-gradient(#5fd3f7 24%,rgba(0,0,0,0) 26%) 0 0/10px 10px,#e6f8ff;border-right:4px solid {K};border-radius:0",
  f"font:400 2.1rem/1 'Bangers',{AB};letter-spacing:.04em;color:{K}", K,
  f"background:radial-gradient(#ffb800 22%,rgba(0,0,0,0) 24%) 0 0/9px 9px,#ffdd00;border-left:4px solid {K};border-radius:0;color:{K}",
  "background:transparent;border:0;box-shadow:none;padding:.1rem 0",
  f"background:#fff;color:{K};border:2.5px solid {K};font:400 .92rem/1 'Bangers',{AB};letter-spacing:.12em;text-transform:uppercase;padding:.3rem .7rem;margin:0 0 .3rem;transform:rotate(-2deg);box-shadow:2px 2px 0 {K}",
  f"font:400 3.3rem/1 'Bangers',{AB};color:#e3001b;letter-spacing:.03em;text-shadow:3px 3px 0 {K};-webkit-text-stroke:1.5px {K}", f"color:{K};font-size:.72rem;font-weight:700;margin-top:.1rem",
  f"margin-top:.35rem;background:#fff;color:{K};border:2.5px solid {K};border-radius:999px;padding:.3rem .7rem;font:700 .66rem/1 'DM Sans',sans-serif",
  f"background:#e3001b;color:#fff;border:3px solid {K};box-shadow:3px 3px 0 {K};font:400 1rem/1 'Bangers',{AB};letter-spacing:.14em", f"background:#fff;border:3px solid {K};box-shadow:2px 2px 0 {K};border-radius:6px",
  f"top:-18px;left:22px;background:#29c5f6;color:{K};border:3px solid {K};padding:.4rem .8rem;font:400 1rem/1 'Bangers',{AB};letter-spacing:.1em;text-transform:uppercase;transform:rotate(-4deg);box-shadow:3px 3px 0 {K}",
  f"width:80px;height:80px;background:#e3001b;color:#fff;font:400 1.6rem/1 'Bangers',{AB};letter-spacing:.03em;-webkit-clip-path:{STAR};clip-path:{STAR}", dcbg='rgba(255,255,255,.75)',
  off=f"background:rgba(255,255,255,.55);color:rgba(29,26,22,.6);border:2.5px dashed rgba(29,26,22,.5);box-shadow:none")
T['almanaque']=tema('almanaque', CARD, CIMG, NAME, '#e85d0c', f"background:#fff0e3;border-left:0;border-radius:0 18px 18px 0;color:{K};padding-top:1.15rem",
  f"position:relative;background:#fff;border:2.5px solid {K};border-radius:12px;box-shadow:3px 4px 0 {K};padding:0 0 .5rem;overflow:visible",
  f"align-self:stretch;background:#ff6a13;color:#fff;font:400 .74rem/1 {AB};letter-spacing:.16em;text-transform:uppercase;padding:.6rem 0 .45rem;margin:0 0 .35rem;border-bottom:2.5px solid {K};border-radius:9px 9px 0 0",
  f"font:400 2.6rem/1 {AB};color:{K};letter-spacing:-.02em", "color:#8b8378;font-size:.7rem",
  f"margin-top:.3rem;color:#d94f00;font:800 .7rem/1 'DM Sans',sans-serif;border-bottom:2px solid #ff6a13;padding-bottom:.18rem", ON('#ff6a13','#fff'), Q, pill('#ff6a13','#fff'), circ('#ff6a13','#fff'), ahob=f'color:{K}',
  x=f"& .popt.lit::before,& .popt.lit::after{{content:'';position:absolute;top:-11px;width:9px;height:21px;border-radius:5px;background:{K}}}& .popt.lit::before{{left:24%}}& .popt.lit::after{{right:24%}}")
T['mensaje']=tema('mensaje', f"background:#efe7dc;border:2px solid {K};border-radius:22px;box-shadow:4px 5px 0 {K}", "background:#fff;border:0;border-radius:16px;margin:12px 0 12px 12px;overflow:hidden",
  f"font:800 1.55rem/1.08 'Baloo 2',{AB};color:{K}", '#128c4a', f"background:transparent;border-left:0;color:{K}",
  "position:relative;background:#1fb95a;border:0;border-radius:18px 18px 4px 18px;box-shadow:0 3px 0 #128c4a;padding:.55rem .6rem 1.2rem", POL('#eafff1'),
  f"font:800 2.6rem/1 'Baloo 2',{AB};color:#fff", "color:rgba(255,255,255,.88);font-size:.7rem", AHO('#fff','#128c4a'),
  "background:#128c4a;color:#fff;border:0;box-shadow:0 3px 0 #0b6435", "background:#fff;border:0;box-shadow:0 3px 0 rgba(0,0,0,.18)",
  f"top:-15px;left:28px;background:#1fb95a;color:#fff;border:2px solid {K};border-radius:999px 999px 999px 4px;padding:.45rem .9rem .38rem;font:800 .76rem/1 'Baloo 2',sans-serif;letter-spacing:.07em;text-transform:uppercase;box-shadow:2px 3px 0 {K}",
  "border-radius:50%;background:#1fb95a;border:3px solid #fff;color:#fff;font:800 1.25rem/1 'Baloo 2',sans-serif;box-shadow:0 4px 8px -3px rgba(0,0,0,.45)", ahob=f'color:{K};font-weight:800', dcbg='rgba(255,255,255,.7)',
  off="background:rgba(255,255,255,.6);color:rgba(29,26,22,.5);border:1.5px dashed rgba(29,26,22,.4);box-shadow:none",
  x="& .popt.lit::after{content:'ahora  ✓✓';position:absolute;right:11px;bottom:5px;font:600 .56rem/1 'DM Sans',sans-serif;color:#d6ffe4;white-space:pre}")
STARW=svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z' fill='#fff'/></svg>")
T['notificacion']=tema('notificacion', "background:#ece8ff;border:0;border-radius:28px;box-shadow:0 0 0 1.5px rgba(108,76,255,.28),0 18px 30px -20px rgba(80,60,200,.65)", "background:#fff;border:0;border-radius:20px;margin:12px 0 12px 12px;overflow:hidden",
  "font:700 1.3rem/1.12 'Unbounded','DM Sans',sans-serif;color:#1c1640;letter-spacing:-.02em", '#6c4cff', "background:transparent;border-left:0;color:#1c1640",
  "background:#fff;border:0;border-radius:20px;box-shadow:0 10px 20px -12px rgba(60,40,160,.65);padding:.65rem .75rem;align-items:stretch",
  "display:flex;align-items:center;gap:.45rem;color:#6b6790;font:700 .56rem/1 'DM Sans',sans-serif;letter-spacing:.14em;text-transform:uppercase;margin:0 0 .4rem",
  "font:800 2.45rem/1 'DM Sans',sans-serif;color:#1c1640;letter-spacing:-.03em;text-align:left", "color:#8d89ad;font-size:.72rem;text-align:left",
  "align-self:flex-start;margin-top:.4rem;background:#efeaff;color:#5a3df0;border-radius:8px;padding:.36rem .6rem;font:700 .66rem/1 'DM Sans',sans-serif",
  "background:#6c4cff;color:#fff;border:0;border-radius:14px;box-shadow:0 8px 14px -8px rgba(108,76,255,.95)", "background:#fff;border:0;box-shadow:0 6px 12px -8px rgba(60,40,160,.55)",
  "top:-14px;left:30px;background:#fff;color:#5a3df0;border-radius:999px;padding:.48rem .95rem;font:700 .64rem/1 'DM Sans',sans-serif;letter-spacing:.14em;text-transform:uppercase;box-shadow:0 6px 12px -6px rgba(60,40,160,.65)",
  "border-radius:50%;width:58px;height:58px;background:#ff3b30;border:3px solid #fff;color:#fff;font:800 1.02rem/1 'DM Sans',sans-serif;box-shadow:0 6px 10px -4px rgba(255,59,48,.75);transform:none", tc='#1c1640', qt='#1c1640', dcbg='rgba(255,255,255,.7)',
  off="background:rgba(255,255,255,.7);color:#9a97b5;border:0;border-radius:14px;box-shadow:none",
  x=f"& .popt.lit .pol::before{{content:'';flex:0 0 auto;width:19px;height:19px;border-radius:5px;background:#6c4cff {STARW} center/11px no-repeat}}& .popt.lit .pol::after{{content:'ahora';margin-left:auto;letter-spacing:0;text-transform:none;font-weight:500;color:#9a97b5}}& .rt-cinta svg{{color:#ff3b30}}")
T['frasco']=tema('frasco', CARD, CIMG, NAME, '#0d9488', f"background:#e3faf6;border-left:0;border-radius:0 18px 18px 0;color:{K};padding-top:2.5rem",
  f"position:relative;background:linear-gradient(90deg,rgba(255,255,255,0) 7%,rgba(255,255,255,.5) 7% 12%,rgba(255,255,255,0) 12%),#5fd9cc;border:2.5px solid {K};border-radius:16px 16px 22px 22px;box-shadow:3px 4px 0 {K};padding:.6rem .4rem .6rem;overflow:visible",
  POL(K), f"font:400 2.35rem/1 {AB};color:{K};letter-spacing:-.02em", "color:rgba(29,26,22,.62);font-size:.7rem", AHO('#fff',K)+f";border:2px solid {K}", ON('#0d9488','#fff'), Q, pill('#5fd9cc',K), circ('#5fd9cc',K),
  x=f"& .popt.lit::before{{content:'';position:absolute;left:50%;top:-13px;width:38px;height:11px;margin-left:-19px;background:#bfeee8;border:2.5px solid {K};border-bottom:0;box-sizing:border-box}}& .popt.lit::after{{content:'';position:absolute;left:50%;top:-35px;width:62px;height:23px;margin-left:-31px;background:#0d9488;border:2.5px solid {K};border-radius:6px 6px 3px 3px;box-shadow:2px 2px 0 {K};box-sizing:border-box}}")
T['polaroid']=tema('polaroid', f"background:#cfe6ff;border:2px solid {K};border-radius:18px;box-shadow:4px 5px 0 {K}",
  f"background:#fff;border:2px solid {K};border-radius:3px;margin:16px 8px 16px 24px;padding:8px 8px 30px;box-sizing:border-box;transform:rotate(-3deg);box-shadow:3px 4px 0 rgba(29,26,22,.35);overflow:visible",
  f"font:800 1.55rem/1.08 'Baloo 2',{AB};color:{K}", '#1b4f9c', f"background:transparent;border-left:0;color:{K}",
  f"position:relative;background:#fff;border:2px solid {K};border-radius:4px;box-shadow:3px 4px 0 rgba(29,26,22,.35);padding:.75rem .5rem .55rem;transform:rotate(1.5deg);overflow:visible", POL('#1b4f9c'),
  "font:400 2.3rem/1 'Permanent Marker',cursive;color:#e63971", "color:#8a8a8a;font-size:.7rem",
  f"margin-top:.35rem;padding:0 .35em;font:700 .74rem/1.3 'DM Sans',sans-serif;color:{K};background:linear-gradient(rgba(0,0,0,0) 42%,#ffe76b 42% 92%,rgba(0,0,0,0) 92%)", ON('#e63971','#fff'), Q,
  f"top:-13px;left:34px;background:rgba(255,221,87,.94);color:{K};padding:.4rem 1.1rem .46rem;font:700 1.15rem/1 'Caveat',cursive;transform:rotate(-3deg);box-shadow:0 2px 3px rgba(0,0,0,.2)",
  "border-radius:50%;background:#e63971;border:3px solid #fff;color:#fff;font:800 1.2rem/1 'Baloo 2',sans-serif;box-shadow:0 5px 9px -4px rgba(0,0,0,.45);right:2px;bottom:22px", dcbg='rgba(255,255,255,.7)',
  x="& .cimg::before{content:'';position:absolute;top:-13px;left:50%;width:86px;height:24px;margin-left:-43px;background:rgba(255,221,87,.9);transform:rotate(5deg);box-shadow:0 1px 2px rgba(0,0,0,.18);z-index:5}& .popt.lit::before{content:'';position:absolute;top:-11px;left:50%;width:70px;height:20px;margin-left:-35px;background:rgba(255,120,170,.85);transform:rotate(-3deg)}& .rt-cinta i{display:none}")
T['bolsa']=tema('bolsa', CARD, CIMG, NAME, '#e8502f', f"background:#ffeee8;border-left:0;border-radius:0 18px 18px 0;color:{K};padding-top:2.7rem",
  f"position:relative;background:linear-gradient(rgba(0,0,0,.12) 0 12px,rgba(0,0,0,0) 12px),#ff6b4a;border:2.5px solid {K};border-radius:3px 3px 12px 12px;box-shadow:3px 4px 0 {K};padding:1.05rem .4rem .6rem;overflow:visible",
  POL('#fff'), f"font:400 2.4rem/1 {AB};color:#fff;letter-spacing:-.02em;text-shadow:0 3px 0 rgba(120,30,10,.35)", "color:rgba(255,255,255,.9);font-size:.7rem", AHO('#fff','#d8401f'), ON('#ff6b4a','#fff'), Q, pill('#ff6b4a','#fff'), circ('#ff6b4a','#fff'), ahob=f'color:{K};font-weight:800',
  x=f"& .popt.lit::before{{content:'';position:absolute;left:50%;top:-36px;width:80px;height:36px;margin-left:-40px;border:4px solid {K};border-bottom:0;border-radius:40px 40px 0 0;box-sizing:border-box}}& .popt.lit::after{{content:'';position:absolute;left:50%;top:5px;width:96px;height:0;margin-left:-48px;border-top:0}}")
T['caramelo']=tema('caramelo', "background:linear-gradient(#fff,#fff) padding-box,repeating-linear-gradient(115deg,#ff5fa2 0 14px,#fff 14px 28px) border-box;border:8px solid transparent;border-radius:30px;box-shadow:0 0 0 2px #ff5fa2,0 14px 22px -14px rgba(214,58,128,.65)",
  "background:#fff;border-right:0;border-radius:22px 0 0 22px", "font:400 1.65rem/1.08 'Lilita One',sans-serif;color:#3a1230", '#ff5fa2', "background:#ff5fa2;border-left:0;border-radius:0 22px 22px 0;color:#fff",
  "background:transparent;border:0;box-shadow:none;padding:.2rem 0", POL('#fff'), "font:400 2.8rem/1 'Lilita One',sans-serif;color:#fff;text-shadow:0 3px 0 #d63a80", "color:rgba(255,255,255,.9);font-size:.7rem", AHO('#fff','#d63a80'),
  "background:#fff;color:#d63a80;border:0;box-shadow:0 4px 0 #d63a80", "background:#fff;border:0;box-shadow:0 4px 0 #d63a80",
  "top:-22px;left:30px;background:#fff;color:#ff3f8f;border:2.5px solid #ff5fa2;border-radius:999px;padding:.26rem 1.1rem .46rem;font:400 1.08rem/1 'Pacifico',cursive;transform:rotate(-3deg);box-shadow:0 4px 0 #ff5fa2",
  "border-radius:50%;background:#fff;border:4px solid #ff5fa2;color:#ff3f8f;font:400 1.25rem/1 'Lilita One',sans-serif", tc='#fff', qt='#3a1230', off=OFF_D, ahob='color:#3a1230;font-weight:800',
  x="& .rt-o1,& .rt-o2{display:block;position:absolute;top:50%;width:46px;height:150px;margin-top:-75px;background:repeating-linear-gradient(0deg,#ff5fa2 0 12px,#fff 12px 24px)}& .rt-o1{left:-50px;-webkit-clip-path:polygon(100% 38%,0 0,0 100%,100% 62%);clip-path:polygon(100% 38%,0 0,0 100%,100% 62%)}& .rt-o2{right:-50px;-webkit-clip-path:polygon(0 38%,100% 0,100% 100%,0 62%);clip-path:polygon(0 38%,100% 0,100% 100%,0 62%)}& .rt-cinta i{display:none}")
T['marquesina']=tema('marquesina', f"background:#6a22c9;border:3px solid {K};border-radius:18px;box-shadow:5px 6px 0 {K}", f"background:#fff;border:2px solid {K};border-radius:8px;margin:22px 0 22px 22px;height:184px;overflow:hidden",
  "font:400 1.5rem/1.1 'Alfa Slab One',serif;color:#fff6d6", '#ffe08a', "background:transparent;border-left:0;color:#fff6d6;padding-right:1.6rem",
  f"background:#fff6d6;border:2.5px solid {K};border-radius:10px;box-shadow:3px 4px 0 {K};padding:.5rem .4rem", POL('#6a22c9'), "font:400 2.45rem/1 'Alfa Slab One',serif;color:#6a22c9", "color:#7a6f8f;font-size:.7rem", AHO('#6a22c9','#ffe08a'),
  f"background:#ffd23f;color:{K};border:2.5px solid {K};box-shadow:3px 4px 0 {K}", f"background:#fff6d6;border:2px solid {K};box-shadow:none",
  f"top:-18px;left:50%;transform:translateX(-50%);background:#ffd23f;color:{K};border:2.5px solid {K};border-radius:8px;padding:.48rem 1.1rem;font:400 .8rem/1 'Alfa Slab One',serif;letter-spacing:.08em;text-transform:uppercase;box-shadow:3px 3px 0 {K}",
  circ('#ffd23f',K,K,"'Alfa Slab One',serif"), tc='#fff6d6', off="background:transparent;color:rgba(255,246,214,.85);border:2px dashed rgba(255,246,214,.7);box-shadow:none", ahob='color:#fff;font-weight:800',
  x="& .rt-o1{display:block;position:absolute;top:5px;left:5px;right:5px;bottom:5px;border:7px dotted #ffe08a;border-radius:13px}")
T['sol']=tema('sol', f"background:#fffaf0;border:2px solid {K};border-radius:20px;box-shadow:4px 5px 0 {K}", CIMG, f"font:400 1.6rem/1.08 'Lilita One',sans-serif;color:{K}", '#f26a00',
  f"background:repeating-conic-gradient(from 0deg at 30% 40%,#ffc21a 0 9deg,#ffa200 9deg 18deg);border-left:2px solid {K};border-radius:0 18px 18px 0;color:{K}",
  f"background:#fff;border:2.5px solid {K};border-radius:999px;box-shadow:3px 4px 0 {K};padding:.75rem .8rem .7rem", POL('#e65100'), "font:400 2.45rem/1 'Lilita One',sans-serif;color:#e65100", "color:#8b8378;font-size:.7rem",
  f"margin-top:.25rem;font:800 .68rem/1 'DM Sans',sans-serif;color:{K}", ON('#e65100','#fff'), f"background:#fff;border:2.5px solid {K};box-shadow:2px 3px 0 {K}", pill('#ff8a00',K),
  f"width:78px;height:78px;background:#ffc21a;color:{K};font:400 1.25rem/1 'Lilita One',sans-serif;-webkit-clip-path:{SOL};clip-path:{SOL}", dcbg='rgba(255,255,255,.82)', ahob='color:#e65100;font-weight:800',
  off=f"background:rgba(255,255,255,.6);color:rgba(29,26,22,.6);border:2px dashed rgba(29,26,22,.5);box-shadow:none")
BOLT=svg(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 62 120'><path d='M40 3L8 66h20l-9 51 36-68H34z' fill='#ffe600' stroke='{K}' stroke-width='3.5' stroke-linejoin='round'/></svg>")
T['flash']=tema('flash', f"background:#fff;border:2px solid {K};border-radius:18px;box-shadow:4px 5px 0 {K}", "background:#fff;border-right:0;border-radius:16px 0 0 16px", f"font:400 1.42rem/1.08 {AB};font-style:italic;color:{K}", '#ff2d87',
  "background:#ff2d87;border-left:0;border-radius:0 16px 16px 0;color:#fff;padding-left:4rem", "background:transparent;border:0;box-shadow:none;padding:.2rem 0", POL('#ffe600'),
  f"font:400 2.45rem/1 {AB};color:#fff;transform:skewX(-8deg);text-shadow:3px 3px 0 {K};letter-spacing:-.02em", "color:rgba(255,255,255,.92);font-size:.7rem",
  f"margin-top:.4rem;background:#ffe600;color:{K};border-radius:4px;padding:.36rem .7rem;font:800 .66rem/1 'DM Sans',sans-serif;transform:skewX(-8deg)", ON('#ffe600',K), f"background:#fff;border:2.5px solid {K};box-shadow:2px 3px 0 {K}",
  f"top:-15px;left:26px;background:#ffe600;color:{K};border:2.5px solid {K};padding:.45rem .9rem;font:400 .7rem/1 {AB};letter-spacing:.1em;text-transform:uppercase;transform:skewX(-10deg);box-shadow:3px 3px 0 {K}",
  circ('#ffe600',K), tc='#fff', off=OFF_D,
  x=f"& .cright::before{{content:'';position:absolute;left:-1px;top:0;bottom:0;width:52px;background:linear-gradient(to bottom right,#fff 49.6%,rgba(255,255,255,0) 50%)}}& .cright::after{{content:'';position:absolute;left:-8px;top:50%;width:62px;height:120px;margin-top:-60px;background:{BOLT} center/contain no-repeat;z-index:3}}")
BUNT=svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 170 34'><path d='M0 3H170' stroke='%s' stroke-width='2'/>%s</svg>" % (K, ''.join("<path d='M%d 3h30l-15 27z' fill='%s' stroke='%s' stroke-width='1.6' stroke-linejoin='round'/>"%(2+34*i,c,K) for i,c in enumerate(['#ff3d6e','#ffd23f','#00b3a4','#7c5cff','#ff8a00']))))
CONF=",".join("radial-gradient(circle %dpx at %d%% %d%%,%s 98%%,rgba(0,0,0,0))"%(r,x,y,c) for r,x,y,c in [(4,14,20,'#ffd23f'),(3,84,14,'#00b3a4'),(4,93,68,'#ff3d6e'),(3,7,80,'#7c5cff'),(3,50,94,'#ff8a00'),(3,62,7,'#ff3d6e'),(3,30,90,'#00b3a4'),(4,72,90,'#ffd23f')])
T['banderines']=tema('banderines', CARD+";padding-top:30px", f"background:#fff;border-right:2px solid {K};border-radius:0 0 0 18px", f"font:400 1.6rem/1.08 'Lilita One',sans-serif;color:{K}", '#ff3d6e',
  f"background:{CONF},#fff8fb;border-left:0;border-radius:0 0 18px 0;color:{K}", f"background:#fff;border:2.5px solid {K};border-radius:14px;box-shadow:3px 4px 0 {K};padding:.55rem .4rem", POL('#00897d'),
  "font:400 2.5rem/1 'Lilita One',sans-serif;color:#ff3d6e", "color:#8b8378;font-size:.7rem", AHO('#00b3a4','#fff'), ON('#ff3d6e','#fff'), Q,
  f"top:-16px;left:50%;transform:translateX(-50%) rotate(-2deg);background:#ffd23f;color:{K};border:2px solid {K};border-radius:999px;padding:.4rem 1rem;font:400 .86rem/1 'Lilita One',sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:2px 3px 0 {K}",
  circ('#ffd23f',K,K,"'Lilita One',sans-serif",'1.25rem'), dcbg='rgba(255,255,255,.8)',
  x=f"& .rt-o1{{display:block;position:absolute;top:4px;left:16px;right:16px;height:34px;background:{BUNT} 0 0/170px 34px repeat-x}}")
GLOB=svg(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 150 60'><g fill='none' stroke='{K}' stroke-width='1.6'><path d='M40 35Q52 48 75 60M75 31V60M110 35Q98 48 75 60'/></g><g stroke='{K}' stroke-width='2'><ellipse cx='40' cy='18' rx='14' ry='16' fill='#ff4d4d'/><ellipse cx='110' cy='18' rx='14' ry='16' fill='#1b8de0'/><ellipse cx='75' cy='15' rx='14' ry='16' fill='#ffd23f'/></g></svg>")
T['globos']=tema('globos', CARD, CIMG, f"font:800 1.55rem/1.08 'Baloo 2',{AB};color:{K}", '#1b8de0', f"background:#dff2ff;border-left:0;border-radius:0 18px 18px 0;color:{K};padding-top:3.7rem",
  f"position:relative;background:#fff;border:2.5px solid {K};border-radius:14px;box-shadow:3px 4px 0 {K};padding:.5rem .4rem;overflow:visible", POL('#1b8de0'), f"font:800 2.5rem/1 'Baloo 2',{AB};color:#ff4d4d", "color:#8b8378;font-size:.7rem",
  AHO('#ffd23f',K), ON('#1b8de0','#fff'), Q, pill('#1b8de0','#fff'), circ('#ff4d4d','#fff'), dcbg='rgba(255,255,255,.75)',
  x=f"& .popt.lit::before{{content:'';position:absolute;left:50%;top:-60px;width:150px;height:60px;margin-left:-75px;background:{GLOB} center/contain no-repeat}}")
WAVE=svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 44' fill='none' stroke='#1b3a6b' stroke-width='2'><path d='M0 6q10-8 20 0t20 0 20 0 20 0 20 0 20 0M0 17q10-8 20 0t20 0 20 0 20 0 20 0 20 0M0 28q10-8 20 0t20 0 20 0 20 0 20 0 20 0M0 39q10-8 20 0t20 0 20 0 20 0 20 0 20 0'/></svg>")
T['estampilla']=tema('estampilla', "background:#2f9bf0;border:0;border-radius:0;box-shadow:none;padding:17px;-webkit-mask:linear-gradient(#000,#000) center/calc(100% - 18px) calc(100% - 18px) no-repeat,radial-gradient(circle 6px,rgba(0,0,0,0) 97%,#000) -9px -9px/18px 18px;mask:linear-gradient(#000,#000) center/calc(100% - 18px) calc(100% - 18px) no-repeat,radial-gradient(circle 6px,rgba(0,0,0,0) 97%,#000) -9px -9px/18px 18px",
  "background:#fff;border-right:0;border-radius:0;height:auto;min-height:222px;align-self:stretch", NAME, '#1b6fd1', f"background:#fffaf0;border-left:2px dashed #2f9bf0;border-radius:0;color:{K}", "background:transparent;border:0;box-shadow:none;padding:.2rem 0", POL('#1b6fd1'),
  f"font:400 2.55rem/1 {AB};color:#1b6fd1;letter-spacing:-.02em", "color:#8b8378;font-size:.7rem", AHO('#2f9bf0','#fff'), ON('#2f9bf0','#fff'), Q,
  f"top:26px;left:26px;background:#fff;color:#1b6fd1;border:2px solid #1b6fd1;border-radius:999px;padding:.4rem .8rem;font:400 .62rem/1 {AB};letter-spacing:.09em;text-transform:uppercase;transform:rotate(-4deg)",
  f"border-radius:50%;background:rgba(255,255,255,.9);border:2.5px solid #1b3a6b;outline:1.5px solid #1b3a6b;outline-offset:3px;color:#1b3a6b;font:400 1.1rem/1 {AB};transform:rotate(-14deg);right:16px;bottom:16px", cinfo="background:#fffaf0",
  x=f"& .rt-o2{{display:block;position:absolute;right:30px;top:22px;width:120px;height:44px;background:{WAVE} center/contain no-repeat;opacity:.4}}")
T['premio']=tema('premio', CARD, CIMG, f"font:400 1.45rem/1.1 'Alfa Slab One',serif;color:{K}", '#0c9d6c', "background:#0c9d6c;border-left:0;border-radius:0 18px 18px 0;color:#fff",
  "background:transparent;border:0;box-shadow:none;padding:.2rem 0", POL('#d9ffe9'), "font:400 2.6rem/1 'Alfa Slab One',serif;color:#ffd23f;text-shadow:3px 3px 0 #06603f", "color:rgba(255,255,255,.9);font-size:.7rem", AHO('#fff','#0c9d6c'),
  f"background:#ffd23f;color:{K};border:2.5px solid {K};box-shadow:3px 4px 0 #06603f", Q,
  f"top:-17px;left:20px;background:#ffd23f;color:{K};padding:.52rem 1.7rem;font:400 .74rem/1 'Alfa Slab One',serif;letter-spacing:.08em;text-transform:uppercase;-webkit-clip-path:polygon(0 0,100% 0,calc(100% - 13px) 50%,100% 100%,0 100%,13px 50%);clip-path:polygon(0 0,100% 0,calc(100% - 13px) 50%,100% 100%,0 100%,13px 50%)",
  f"width:84px;height:84px;background:#ffd23f;color:{K};font:400 1.22rem/1 'Alfa Slab One',serif;-webkit-clip-path:{ROS};clip-path:{ROS};box-shadow:inset 0 0 0 7px #ffd23f,inset 0 0 0 9.5px {K}", tc='#fff', off=OFF_D, ahob=f'color:{K};font-weight:800',
  x=f"& .rt-cd{{filter:drop-shadow(2px 3px 0 {K})}}& .cimg .rt-pct{{filter:drop-shadow(2px 3px 0 {K})}}")
MEMP=svg(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 220'><path d='M14 26q8-12 16 0t16 0 16 0' fill='none' stroke='{K}' stroke-width='3.5' stroke-linecap='round'/><path d='M176 18l17 29h-34z' fill='#ffd23f' stroke='{K}' stroke-width='2.5' stroke-linejoin='round'/><circle cx='28' cy='188' r='12' fill='#ff7eb6' stroke='{K}' stroke-width='2.5'/><path d='M190 176v24M178 188h24' stroke='{K}' stroke-width='4' stroke-linecap='round'/><circle cx='112' cy='208' r='3.5' fill='{K}'/><circle cx='110' cy='12' r='3.5' fill='{K}'/></svg>")
T['memphis']=tema('memphis', f"background:#fff;border:3px solid {K};border-radius:0;box-shadow:8px 8px 0 #ff7eb6", f"background:#fff;border-right:3px solid {K};border-radius:0", NAME, K,
  f"background:{MEMP} 0 0/210px 210px,#9fe8d8;border-left:0;border-radius:0;color:{K}", f"background:#fff;border:3px solid {K};border-radius:0;box-shadow:6px 6px 0 #ffd23f;padding:.5rem .4rem", POL(K),
  f"font:400 2.5rem/1 {AB};color:{K};letter-spacing:-.02em", "color:#8b8378;font-size:.7rem", f"margin-top:.4rem;background:#ff7eb6;color:{K};border:2px solid {K};padding:.32rem .65rem;font:800 .66rem/1 'DM Sans',sans-serif;transform:rotate(-2deg)",
  f"background:#ffd23f;color:{K};border:3px solid {K};border-radius:0;box-shadow:4px 4px 0 {K}", f"background:#fff;border:3px solid {K};border-radius:0;box-shadow:none",
  f"top:-17px;left:24px;background:{K};color:#fff;padding:.52rem .95rem;font:400 .7rem/1 {AB};letter-spacing:.1em;text-transform:uppercase;transform:rotate(-3deg);box-shadow:4px 4px 0 #ff7eb6",
  f"border-radius:50%;background:#00c2a8;border:3px solid {K};color:{K};font:400 1.15rem/1 {AB};box-shadow:3px 3px 0 #ffd23f", dcbg='rgba(255,255,255,.85)',
  off=f"background:rgba(255,255,255,.7);color:rgba(29,26,22,.55);border:2.5px dashed rgba(29,26,22,.5);border-radius:0;box-shadow:none")
B='#5a2d0c'
T['retro']=tema('retro', f"background:#fff3dc;border:2.5px solid {B};border-radius:22px;box-shadow:4px 5px 0 {B}", "background:#fff;border-right:0;border-radius:19px 0 0 19px", f"font:400 1.6rem/1.08 'Righteous',sans-serif;color:{B}", '#f26b21',
  f"background:#fff3dc;border-left:0;border-radius:0 19px 19px 0;color:{B};padding-left:3.3rem", "background:transparent;border:0;box-shadow:none;padding:.2rem 0", POL(B),
  f"font:400 2.8rem/1 'Righteous',sans-serif;color:#f26b21;text-shadow:2px 2px 0 {B}", "color:#9a7b5a;font-size:.7rem", AHO('#1a9c91','#fff3dc'), ON('#f26b21','#fff3dc',B), f"background:#fffaf0;border:2px solid {B};box-shadow:2px 3px 0 {B}",
  f"top:-15px;left:26px;background:{B};color:#fff3dc;border-radius:999px;padding:.46rem 1rem;font:400 .8rem/1 'Righteous',sans-serif;letter-spacing:.08em;text-transform:uppercase;box-shadow:3px 3px 0 #f5b700",
  f"border-radius:50%;width:58px;height:58px;right:16px;bottom:16px;background:#f5b700;color:{B};font:400 1.1rem/1 'Righteous',sans-serif;box-shadow:0 0 0 3px #fff3dc,0 0 0 6px #f26b21,0 0 0 9px #1a9c91", tc=B, qt=B, ahob='color:#fff;font-weight:800',
  off=f"background:transparent;color:rgba(90,45,12,.6);border:2px dashed rgba(90,45,12,.5);box-shadow:none",
  x="& .cright::before{content:'';position:absolute;left:0;top:0;bottom:0;width:36px;background:linear-gradient(90deg,#f26b21 0 12px,#f5b700 12px 24px,#1a9c91 24px 36px)}")
T['liquida']=tema('liquida', f"background:#ffd400;border:3px solid {K};border-radius:8px;box-shadow:5px 6px 0 {K};padding:17px 0", f"background:#fff;border:3px solid {K};border-radius:4px;margin:12px 0 12px 14px;height:188px;overflow:hidden",
  f"font:400 2.1rem/1 'Bebas Neue',{AB};letter-spacing:.03em;color:{K}", K, f"background:transparent;border-left:0;color:{K}", f"background:#fff;border:3px solid {K};border-radius:4px;box-shadow:3px 4px 0 {K};padding:0 0 .42rem;overflow:hidden",
  f"align-self:stretch;background:{K};color:#ffd400;font:400 .98rem/1 'Bebas Neue',{AB};letter-spacing:.2em;text-transform:uppercase;padding:.42rem 0 .32rem;margin:0 0 .25rem", f"font:400 3.4rem/.9 'Bebas Neue',{AB};color:{K};letter-spacing:.01em", "color:#6b6b6b;font-size:.72rem",
  f"margin-top:.25rem;background:#ffd400;color:{K};border:2px solid {K};border-radius:3px;padding:.28rem .6rem;font:800 .64rem/1 'DM Sans',sans-serif", f"background:{K};color:#ffd400;border:3px solid {K};box-shadow:none", f"background:#fff;border:3px solid {K};box-shadow:none",
  f"top:-19px;left:22px;background:{K};color:#ffd400;border:2px solid #ffd400;padding:.44rem .95rem .34rem;font:400 1.05rem/1 'Bebas Neue',{AB};letter-spacing:.16em;text-transform:uppercase;transform:rotate(-3deg);box-shadow:3px 3px 0 rgba(0,0,0,.28)",
  f"border-radius:50%;background:{K};border:3px solid #ffd400;color:#ffd400;font:400 1.55rem/1 'Bebas Neue',{AB};letter-spacing:.02em", dcbg='rgba(255,255,255,.6)',
  x=f"& .rt-o1,& .rt-o2{{display:block;position:absolute;left:0;right:0;height:17px;background:repeating-linear-gradient(-45deg,{K} 0 13px,#ffd400 13px 26px)}}& .rt-o1{{top:0;border-bottom:3px solid {K};border-radius:4px 4px 0 0}}& .rt-o2{{bottom:0;border-top:3px solid {K};border-radius:0 0 4px 4px}}")
INK='#16357a'
T['cuaderno']=tema('cuaderno', f"background:linear-gradient(90deg,rgba(0,0,0,0) 0 262px,#ff9c9c 262px 263.5px,rgba(0,0,0,0) 263.5px),repeating-linear-gradient(#fffef8 0 27px,#c4deff 27px 28.5px);border:2px solid {K};border-radius:6px 14px 14px 6px;box-shadow:4px 5px 0 {K}",
  f"background:#fff;border:2px solid {K};border-radius:3px;margin:18px 6px 18px 34px;height:186px;transform:rotate(-2.5deg);box-shadow:2px 3px 0 rgba(29,26,22,.3);overflow:visible",
  f"font:700 2.4rem/.95 'Caveat',cursive;color:{INK}", INK, f"background:transparent;border-left:0;color:{K}",
  "background:transparent;border:3px solid #e3262d;border-radius:52% 48% 50% 50%/58% 46% 54% 42%;box-shadow:none;padding:.75rem .5rem .7rem;transform:rotate(-2deg)",
  f"font:700 1.08rem/1 'Caveat',cursive;color:{INK};letter-spacing:.03em;text-transform:none;margin:0 0 .1rem", "font:400 2.45rem/1 'Permanent Marker',cursive;color:#e3262d", "font:700 .98rem/1 'Caveat',cursive;color:#555",
  f"margin-top:.15rem;padding:0 .35em;font:700 1.12rem/1.2 'Caveat',cursive;color:{K};background:linear-gradient(rgba(0,0,0,0) 30%,#fff35c 30% 92%,rgba(0,0,0,0) 92%)",
  f"background:{INK};color:#fff;border:0;border-radius:8px;box-shadow:2px 3px 0 {K};font:700 1.2rem/1 'Caveat',cursive;text-transform:none;letter-spacing:.02em", f"background:#fff;border:2px solid {K};border-radius:8px;box-shadow:none",
  f"top:-13px;left:44px;background:rgba(255,221,87,.94);color:{K};padding:.32rem 1.1rem .42rem;font:700 1.28rem/1 'Caveat',cursive;transform:rotate(-3deg);box-shadow:0 2px 3px rgba(0,0,0,.2)",
  "border-radius:50%;background:#fff;border:3px solid #e3262d;color:#e3262d;font:400 1.12rem/1 'Permanent Marker',cursive;transform:rotate(-10deg);right:-4px;bottom:4px", dcbg='rgba(255,255,255,.75)',
  off=f"background:rgba(255,255,255,.6);color:{INK};border:2px dashed {INK};border-radius:8px;box-shadow:none;font:700 1.15rem/1 'Caveat',cursive;text-transform:none",
  x=f"& .rt-o1{{display:block;position:absolute;left:-11px;top:12px;bottom:12px;width:26px;background:radial-gradient(circle at 13px 14px,#fffef8 0 4px,{K} 4.5px 7px,rgba(0,0,0,0) 7.5px) 0 0/26px 28px repeat-y}}& .cimg::before{{content:'';position:absolute;top:-12px;left:50%;width:80px;height:22px;margin-left:-40px;background:rgba(120,200,255,.8);transform:rotate(5deg);z-index:5}}& .rt-cinta i{{display:none}}")
ORDEN=['gondola','comic','almanaque','mensaje','notificacion','frasco','polaroid','bolsa','caramelo','marquesina','sol','flash','banderines','globos','estampilla','premio','memphis','retro','liquida','cuaderno']
css='\n'.join(T[n] for n in ORDEN).replace('§','#listContainer#listContainer')
open('conc.css','w').write(css); json.dump(ORDEN,open('conc.json','w')); print(len(css), len(ORDEN))
