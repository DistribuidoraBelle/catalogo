# Cierre con marquesina: B apagada -> se prende en barrido. uso: finM.py <dir> <F0> <N> <off.png> <on.png>
import sys
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
import numpy as np
d,F0,N,OFF,ON=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
def cl(x): return max(0.,min(1.,x))
def e5(x): x=cl(x); return 1-(1-x)**5
LOS=Image.open('p2/tipo/S_los.png');WEB=Image.open('p2/tipo/WEB_ORO.png')
def glow(im):
    a=im.split()[3].filter(ImageFilter.GaussianBlur(18));g=Image.new('RGBA',im.size,(0,0,0,255));g.putalpha(a.point(lambda v:int(v*0.85)));return g
GL,GW=glow(LOS),glow(WEB)
off=Image.open(OFF).convert('RGB').resize((1080,1920));on=Image.open(ON).convert('RGB').resize((1080,1920))
A_off=np.asarray(off).astype(float);A_on=np.asarray(on).astype(float)
MK=(np.asarray(Image.open(sys.argv[6]).convert('L').resize((1080,1920))).astype(float)/255)[...,None] if len(sys.argv)>6 else np.ones((1920,1080,1))
X=np.tile(np.arange(1080)[None,:],(1920,1)).astype(float)
S0,S1=50,76   # barrido (cuadros a 30fps lentos): apagada ~1 s real y se prende
for f in range(F0,N):
    i=f-F0;lt=i/30
    if i<S0: A=A_off
    elif i>=S1: A=A_on
    else:
        p=(i-S0)/(S1-S0);edge=-150+p*(1080+300)
        m=np.clip((edge-X)/150,0,1)[...,None]
        A=A_off*(1-m)+A_on*m
        flick=1+0.12*np.sin(i*2.1)*(1-p)
        A=A*(1+(flick-1)*MK)
    pop=0.18*max(0,1-abs(i-S1)/6)  # destello al completar
    A=np.clip(A*(1+pop*MK),0,255)
    im=Image.fromarray(A.astype('uint8'))
    sc=1+0.04*(i/(N-F0));w=int(1080*sc);h=int(1920*sc);im=im.resize((w,h),Image.LANCZOS).crop(((w-1080)//2,(h-1920)//2,(w-1080)//2+1080,(h-1920)//2+1920))
    if i<10:
        prev=Image.open('%s/fr/f%04d.jpg'%(d,F0-1)).convert('RGB');im=Image.blend(prev,im,i/10)
    b=im.convert('RGBA')
    for img,g,y,t0 in [(LOS,GL,200,0.3),(WEB,GW,1330,2.9)]:
        k=e5((lt-t0)/0.6)
        if k<=0: continue
        s=0.9+0.1*k;ww,hh=img.size;ii=img.resize((int(ww*s),int(hh*s)),Image.LANCZOS);gg=g.resize(ii.size)
        for L in (gg,ii):
            L=L.copy();L.putalpha(L.split()[3].point(lambda v:int(v*k)));b.alpha_composite(L,(int(540-ii.size[0]/2),int(y+(1-k)*30)))
    b.convert('RGB').save('%s/fr/f%04d.jpg'%(d,f),quality=92)
