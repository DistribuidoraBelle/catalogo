from PIL import Image,ImageEnhance,ImageFilter
import numpy as np,math
def cl(x): return max(0.,min(1.,x))
def e5(x): x=cl(x); return 1-(1-x)**5
T='../p2/tipo/'
INV=Image.open('PH.png');P2=Image.open('S3_p3.png');FAM=Image.open('S3_fam.png');GAN=Image.open('S3_fut.png')
B=["68226","71654","81927","89717","101370","120953"]
bots={b:Image.open('bot/b%s.png'%b).convert('RGBA') for b in B}
CUTS=[0,156,350,496,671,807,1065,1215];LET=[Image.open('L%d.png'%i) for i in range(7)]
ARM=Image.open('arm2.png').rotate(-90,expand=True);AS=0.55;ARM=ARM.resize((int(ARM.size[0]*AS),int(ARM.size[1]*AS)),Image.LANCZOS);GX,GY=149*AS,1195*AS
WS=0.85;WL=540-1215*WS/2;WY=1010
def arm_at(dst,hx,hy,op=1.0):
    a=ARM if op>=1 else ARM.copy()
    if op<1: a.putalpha(a.split()[3].point(lambda v:int(v*op)))
    dst.alpha_composite(a,(int(hx-GX),int(hy-GY)))
def letters(dst,t):
    for i in range(7):
        t0=1.05+i*0.13;k=cl((t-t0)/0.36)
        if k<=0: continue
        e=e5(k);L=LET[i];sc=WS*(1+0.05*cl((t-2.2)/4))
        w,h=L.size;Li=L.resize((int(w*sc),int(h*sc)),Image.LANCZOS)
        cx=WL+(CUTS[i]+CUTS[i+1])/2*WS;cy=WY-(1-e)*1000
        dst.alpha_composite(Li,(int(cx-Li.size[0]/2),int(cy-Li.size[1]/2)))
        r=cl((t-t0-0.36)/0.3)  # release & retract
        if r<1: arm_at(dst,cx,cy-Li.size[1]/2+10-e5(r)*1100)
def h(i): return (math.sin(i*127.1+311.7)*43758.5453)%1
def bgframe(t):
    fi=t/2.2*75 if t<2.2 else 75+(t-2.2)/(6.64-2.2)*46
    fi=min(120,fi);a=int(fi);w=fi-a
    im=Image.open('tf/t%04d.png'%(a+1)).convert('RGB')
    if w>0.01 and a<120: im=Image.blend(im,Image.open('tf/t%04d.png'%(a+2)).convert('RGB'),w)
    if t>2.2: im=ImageEnhance.Brightness(im).enhance(1-0.3*cl((t-2.3)/0.5))
    return im.convert('RGBA')
def put(dst,src,cx,cy,s=1.0,op=1.0,wipe=None,rot=0):
    w,hh=src.size;im=src.resize((max(1,int(w*s)),max(1,int(hh*s))),Image.LANCZOS)
    a=np.asarray(im.split()[3]).astype(float)*op
    if wipe is not None:
        xs=np.linspace(0,1,im.size[0])[None,:];a=a*np.clip((wipe*1.15-xs)/0.15,0,1)
    im.putalpha(Image.fromarray(a.astype('uint8')))
    dst.alpha_composite(im,(int(cx-im.size[0]/2),int(cy-im.size[1]/2)))
def glow(src,amt):
    a=src.split()[3].filter(ImageFilter.GaussianBlur(25));g=Image.new('RGBA',src.size,(150,190,255,255));g.putalpha(a.point(lambda v:int(v*amt)));return g
for n in range(199):
    t=n/30;im=bgframe(t)
    if 0.98<=t<2.2:
        k=cl((t-0.98)/0.2);s=1+1.5*(1-k)**3
        put(im,P2,540,330,s*(1+0.05*cl((t-1.2)/1)),cl((t-0.98)/0.06)*(1-cl((t-2.1)/0.1)))
    letters(im,t)
    if t>=2.2:
        lt=t-2.2;zz=0
        k=cl(lt/0.22);s=(1+0.6*(1-k)**3)*(1+0.05*cl(lt/4))
        # dark vignette behind word
        v=Image.new('RGBA',im.size,(0,0,0,0));
        pass
        if t>=3.4: put(im,FAM,540,690,1.0,1-zz,wipe=cl((t-3.4)/0.55))
        if t>=4.0: put(im,GAN,540,1665,1.0,1-zz,wipe=cl((t-4.0)/0.6))
        # other 9 bottles drop along the bottom
        for q in range(1,6):
            t0=4.9+(q-1)*0.07;kk=cl((t-t0)/0.18);ee=e5(kk)
            if kk<=0: continue
            x=150+(q-1)*195;y=1905;hb=190
            bi=bots[B[q]];sc=ee*(1-0.4*zz);bw=int(bi.size[0]*hb/bi.size[1]*sc);bh=int(hb*sc)
            if bw<2: continue
            bb=bi.resize((bw,bh),Image.LANCZOS);
            if zz>0: bb.putalpha(bb.split()[3].point(lambda v:int(v*(1-zz))))
            im.alpha_composite(bb,(int(x-bw/2),int(y-bh-(1-ee)*300)))
        # hero bottle rises in front of the word
        kb=e5(cl((t-2.45)/0.45));hb=520
        bi=bots[B[0]];bw=int(bi.size[0]*hb/bi.size[1]);bb=bi.resize((bw,hb),Image.LANCZOS)
        cy=1610-(1-kb)*1300
        sh=bb.split()[3].filter(ImageFilter.GaussianBlur(20));sd=Image.new('RGBA',bb.size,(0,0,0,255));sd.putalpha(sh.point(lambda v:int(v*.7*kb)))
        im.alpha_composite(sd,(int(540-bw/2)+10,int(cy-hb)+25));im.alpha_composite(bb,(int(540-bw/2),int(cy-hb)))
        r=cl((t-2.95)/0.35)
        if r<1: arm_at(im,540,cy-hb+30-e5(r)*1300)
    sh=0
    for p0,amp in [(0.98,16),(2.2,36)]:
        d=t-p0
        if 0<d<0.45: sh+=amp*math.exp(-d*9)
    if sh>0.5:
        dx,dy=int(math.sin(t*91)*sh),int(math.cos(t*77)*sh)
        im=im.resize((1160,2062)).crop((40-dx,71-dy,40-dx+1080,71-dy+1920))
    fl=0
    for p0,amp in [(2.2,0.95),(0.98,0.3)]:
        d=t-p0
        if 0<=d<0.3: fl=max(fl,amp*(1-d/0.3))
    L2=cl((t-5.85)/0.79)
    if L2>0:
        rgb=im.convert('RGB');bl=rgb.filter(ImageFilter.GaussianBlur(40))
        from PIL import ImageChops
        rgb=ImageChops.screen(rgb,ImageEnhance.Brightness(bl).enhance(0.6+2.0*L2**1.5))
        rgb=ImageEnhance.Brightness(rgb).enhance(1+1.2*L2**2)
        rgb=Image.blend(rgb,Image.new('RGB',rgb.size,(255,255,255)),L2**2.2)
        im=rgb.convert('RGBA')
    if fl>0: im=Image.blend(im.convert('RGB'),Image.new('RGB',im.size,(255,255,255)),fl).convert('RGBA')
    im.convert('RGB').save('fr/f%04d.jpg'%n,quality=92)
print('ok')
