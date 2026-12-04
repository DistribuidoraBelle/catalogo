# genera frames de la mesa: intro (push lento) y resaltado de cada botella
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
src=Image.open('mesa.png').convert('RGB')  # 1536x2752
W,H=src.size; OW,OH=1080,1920; FPS=30
B={'cherry':(315,1548,260,600),'ameerat':(602,1548,290,600),'victoria':(931,1562,370,570),'watani':(1244,1556,260,610)}
def ease(t): return t*t*(3-2*t)
def frame(cx,cy,z,dark=None,amt=0):
    cw=W/z; ch=cw*OH/OW
    x0=min(max(cx-cw/2,0),W-cw); y0=min(max(cy-ch/2,0),H-ch)
    im=src
    if dark:
        bx,by,bw,bh=dark
        m=Image.new('L',(W,H),0); ImageDraw.Draw(m).ellipse([bx-bw*0.75,by-bh*0.62,bx+bw*0.75,by+bh*0.6],fill=255)
        m=m.filter(ImageFilter.GaussianBlur(60))
        dk=Image.eval(src,lambda v:int(v*(1-0.72*amt)))
        im=Image.composite(src,dk,m)
    return im.crop((int(x0),int(y0),int(x0+cw),int(y0+ch))).resize((OW,OH),Image.LANCZOS)
mode=sys.argv[1]; out=sys.argv[2]
import os; os.makedirs(out,exist_ok=True)
if mode=='intro':
    n=int(1.6*FPS)
    for i in range(n):
        t=ease(i/(n-1)); f=frame(W/2,1550,1.0+0.12*t); f.save(f'{out}/f{i:04d}.jpg',quality=92)
elif mode=='outro':
    n=int(2.4*FPS)
    for i in range(n):
        t=ease(i/(n-1)); f=frame(W/2,1550,1.12-0.12*t); f.save(f'{out}/f{i:04d}.jpg',quality=92)
else:
    bx,by,bw,bh=B[mode]; n=int(1.3*FPS)
    for i in range(n):
        t=ease(min(1,i/(n*0.75)))
        cx=W/2+(bx-W/2)*t; cy=1550+(by-1550)*t; z=1.12+(2.1-1.12)*t
        f=frame(cx,cy,z,dark=B[mode],amt=t); f.save(f'{out}/f{i:04d}.jpg',quality=92)
