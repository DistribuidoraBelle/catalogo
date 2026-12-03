from PIL import Image, ImageFilter, ImageDraw
import numpy as np
bg=Image.open('mesa2.png').convert('RGB').resize((1080,1920),Image.LANCZOS)
a=Image.open('b/amb.png').convert('RGBA'); A=np.array(a); w=A.shape[1]; A[:, int(w*0.80):,3]=0
a=Image.fromarray(A); a=a.crop(a.getbbox())
bots=[a,Image.open('b/mal.png'),Image.open('b/a9pm.png'),Image.open('b/b115127.png')]
xs=[160,398,640,890]; hs=[470,440,470,445]
basey=lambda x: 1062+(x/1080)*(1172-1062)
front=lambda x: 1152+(x/1080)*(1282-1152)
def grade(im):
    A=np.array(im.convert('RGBA')).astype(float); h,w=A.shape[:2]
    gx=np.linspace(1.05,0.55,w)[None,:]          # light from left
    gy=np.linspace(0.95,0.8,h)[:,None]
    m=gx*gy
    A[...,0]*=m*1.0; A[...,1]*=m*0.93; A[...,2]*=m*0.80
    return Image.fromarray(A.clip(0,255).astype('uint8'))
out=bg.copy()
clip=Image.new('L',out.size,0); ImageDraw.Draw(clip).polygon([(0,0),(1080,0),(1080,front(1080)),(0,front(0))],fill=255)
for im,x,H in zip(bots,xs,hs):
    im=im.convert('RGBA'); r=H/im.height; im=im.resize((int(im.width*r),H),Image.LANCZOS); im=grade(im)
    by=int(basey(x)); x0=x-im.width//2; y0=by-H
    ref=im.transpose(Image.FLIP_TOP_BOTTOM); R=np.array(ref).astype(float); R[...,3]*=np.linspace(0.32,0,ref.height)[:,None]
    ref=Image.fromarray(R.astype('uint8')).filter(ImageFilter.GaussianBlur(3))
    layer=Image.new('RGBA',out.size,(0,0,0,0)); layer.paste(ref,(x0,by),ref)
    la=np.array(layer); la[...,3]=(la[...,3].astype(float)*np.array(clip)/255).astype('uint8'); layer=Image.fromarray(la)
    out=Image.alpha_composite(out.convert('RGBA'),layer).convert('RGB')
    sh=Image.new('L',out.size,0); ImageDraw.Draw(sh).ellipse([x0-6,by-10,x0+im.width+18,by+12],fill=200); sh=sh.filter(ImageFilter.GaussianBlur(9))
    out=Image.composite(Image.new('RGB',out.size,(0,0,0)),out,sh.point(lambda v:int(v*0.75)))
    out.paste(im,(x0,y0),im)
out.save('mesa_comp.jpg',quality=93); out.resize((540,960)).save('mesa_comp_s.jpg')
