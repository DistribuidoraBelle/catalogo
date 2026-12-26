import sys,math
from PIL import Image,ImageFilter
d,frdir,F0,N,bseq,tm=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5],sys.argv[6]
def cl(x): return max(0.,min(1.,x))
def e5(x): x=cl(x); return 1-(1-x)**5
LOS=Image.open('p2/tipo/S_los.png');WEB=Image.open('p2/tipo/WEB_%s.png'%tm.upper())
def glow(im):
    a=im.split()[3].filter(ImageFilter.GaussianBlur(18));g=Image.new('RGBA',im.size,(0,0,0,255));g.putalpha(a.point(lambda v:int(v*0.85)));return g
GL,GW=glow(LOS),glow(WEB)
for f in range(F0,N):
    lt=(f-F0)/30
    b=Image.open('%s/frF/f%04d.jpg'%(d,f)).convert('RGBA')
    b.alpha_composite(Image.open(bseq%(f-F0)),(0,360))
    for img,g,y,t0 in [(LOS,GL,250,0.5),(WEB,GW,1310,0.9)]:
        k=e5((lt-t0)/0.6)
        if k<=0: continue
        s=0.9+0.1*k;w,h=img.size;im=img.resize((int(w*s),int(h*s)),Image.LANCZOS);gg=g.resize(im.size)
        for L in (gg,im):
            L=L.copy();L.putalpha(L.split()[3].point(lambda v:int(v*k)));b.alpha_composite(L,(int(540-im.size[0]/2),int(y+(1-k)*30)))
    b.convert('RGB').save('%s/%s/f%04d.jpg'%(d,frdir,f),quality=92)
