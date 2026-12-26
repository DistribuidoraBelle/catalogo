from PIL import Image,ImageFilter,ImageEnhance,ImageOps
import numpy as np,math,json,sys
def cl(x): return max(0.,min(1.,x))
def e5(x): x=cl(x); return 1-(1-x)**5
def h(i): return (math.sin(i*127.1+311.7)*43758.5453)%1
pl0=Image.open('bg/letras.png').convert('RGBA')
L=Image.open('tipo/L_inv.png');bb=L.getbbox();k=0.97
L=L.resize((int(1080*k),int(600*k)),Image.LANCZOS);LX=int(540-(bb[0]+bb[2])/2*k);LY=int(1095-bb[3]*k);BASE=1095
P2=Image.open('tipo/L_p2.png');FAM=Image.open('tipo/L_fam.png')
# smoke texture
rng=np.random.default_rng(3);n=rng.random((30,120))
smk=np.asarray(Image.fromarray((n*255).astype('uint8')).resize((2160,440),Image.BICUBIC).filter(ImageFilter.GaussianBlur(20))).astype(float)/255
yy=np.linspace(0,1,440)[:,None];band=np.exp(-((yy-0.5)/0.2)**2)
def smoke(t,amt):
    off=int(t*60)%1080;s=smk[:,off:off+1080];al=np.clip((s-0.3)*2.4,0,1)*band*amt
    a=np.zeros((440,1080,4),'uint8');a[...,:3]=(236,243,255);a[...,3]=(np.clip(al,0,1)*255).astype('uint8');return Image.fromarray(a)
B=["18471","42891","54323","65177","72557","78575","90433","106576","103462","126365"]
bots={b:Image.open('bot/b%s.png'%b).convert('RGBA') for b in B}
def tunnel(t):
    fi=t/2.2*67;a=int(fi);w=fi-a
    im=Image.open('tf/t%04d.png'%(a+1)).convert('RGB')
    if w>0.01: im=Image.blend(im,Image.open('tf/t%04d.png'%(a+2)).convert('RGB'),w)
    return im.convert('RGBA')
def slam(t0,t):
    kk=cl((t-t0)/0.22);return 1+2.0*(1-kk)**3, cl((t-t0)/0.06)
def paste_scaled(dst,src,cx,cy,s,op=1.0):
    w,hh=src.size;im=src.resize((max(1,int(w*s)),max(1,int(hh*s))),Image.LANCZOS)
    if op<1: a=im.split()[3].point(lambda v:int(v*op));im.putalpha(a)
    dst.alpha_composite(im,(int(cx-im.size[0]/2),int(cy-im.size[1]/2)))
N=199
for n in range(N):
    t=n/30
    if t<2.2:
        im=tunnel(t)
        if t>=0.98:
            s,o=slam(0.98,t);s*=1+0.06*cl((t-1.2)/1.0)
            paste_scaled(im,P2,540,900,s,o*(1-cl((t-2.1)/0.1)))
    else:
        lt=t-2.2
        im=pl0.copy()
        # letters rise from the ground
        kk=cl(lt/0.25);sc=1+0.22*(1-kk)**3
        Ls=L.resize((int(L.size[0]*sc),int(L.size[1]*sc)),Image.LANCZOS)
        bx=LX+(bb[0]+bb[2])/2*k;by=LY+bb[3]*k
        px=int(bx-(bb[0]+bb[2])/2*k*sc);py=int(by-bb[3]*k*sc)
        lay=Image.new('RGBA',im.size,(0,0,0,0));lay.alpha_composite(Ls,(px,py))
        shd=lay.split()[3].point(lambda v:140 if v>20 else 0).filter(ImageFilter.GaussianBlur(12))
        sh=Image.new('RGBA',im.size,(0,0,0,255));sh.putalpha(shd);im.alpha_composite(sh,(8,12));im.alpha_composite(lay)
        im.alpha_composite(smoke(t,0.75+0.6*math.exp(-lt*2.5)),(0,BASE-220))
        # tagline
        if t>=3.44:
            kf=e5((t-3.44)/0.3);paste_scaled(im,FAM,540,1195,0.95+0.25*(1-kf),kf)
        # bottles on the wet floor
        for q in range(10):
            t0=3.95+q*0.065;kk=cl((t-t0)/0.18);ee=e5(kk)
            if kk<=0: continue
            row=q//5;col=q%5;x=130+col*205;y=(1590 if row==0 else 1860);hb=250 if row==0 else 270
            zz=e5(cl((t-6.1)/0.54))
            sc=(0.45+0.55*ee)
            tx,ty=x,y-(1-ee)*500
            if q==0: tx=x+(540-x)*zz;ty=y+(1500-y)*zz;sc*=1+2.4*zz
            else: sc*=1-0.3*zz
            op=1 if q==0 else 1-zz
            b=bots[B[q]];bw=int(b.size[0]*hb/b.size[1]*sc);bh=int(hb*sc)
            if bw<2: continue
            bi=b.resize((bw,bh),Image.LANCZOS)
            # reflection
            rf=ImageOps.flip(bi);ga=np.linspace(0.35,0,bh)[:,None]*np.asarray(rf.split()[3])/255*op
            rf.putalpha(Image.fromarray((ga*255).astype('uint8')));im.alpha_composite(rf,(int(tx-bw/2),int(ty)))
            if op<1: bi.putalpha(bi.split()[3].point(lambda v:int(v*op)))
            im.alpha_composite(bi,(int(tx-bw/2),int(ty-bh)))
        # slow push in
        zs=1+0.12*cl(lt/4.4)
        if zs>1.001:
            W2,H2=int(1080*zs),int(1920*zs);im=im.resize((W2,H2),Image.LANCZOS).crop(((W2-1080)//2,(H2-1920)//2,(W2-1080)//2+1080,(H2-1920)//2+1920))
    # shake
    sh=0
    for p0,amp in [(0.98,18),(2.2,36),(4.0,8)]:
        d=t-p0
        if 0<d<0.45: sh+=amp*math.exp(-d*9)
    if sh>0.5:
        dx,dy=int(math.sin(t*91)*sh),int(math.cos(t*77)*sh)
        im=im.resize((1160,2062)).crop((40-dx,71-dy,40-dx+1080,71-dy+1920))
    # confetti overlay from previous HTML overlay (only confetti/flash parts) -> simple flashes here
    fl=0
    for p0,amp in [(2.2,0.95),(0.98,0.35)]:
        d=t-p0
        if 0<=d<0.3: fl=max(fl,amp*(1-d/0.3))
    fl=max(fl,cl((t-(6.64-0.12))/0.12))
    if fl>0: im=Image.blend(im.convert('RGB'),Image.new('RGB',im.size,(255,255,255)),fl).convert('RGBA')
    im.convert('RGB').save('fr/f%04d.jpg'%n,quality=92)
print('ok')
