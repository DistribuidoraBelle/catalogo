# Variantes de la B exacta del logo (misma silueta), para las 20 fotos de perfil
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as ndi
B=Image.open('B.png'); A=np.asarray(B)[...,3].astype(float)/255; P=90
A=np.pad(A,P); H,W=A.shape
def guarda(rgb, alpha, nombre):
    out=np.zeros((H,W,4),np.uint8); out[...,:3]=np.clip(rgb,0,255); out[...,3]=np.clip(alpha*255,0,255); Image.fromarray(out).save('v/'+nombre+'.png')
def lleno(c): return np.ones((H,W,3))*np.array(c,float)
yy,xx=np.mgrid[0:H,0:W]
m=A>0.5
def borde(alpha, px):  # contorno hacia afuera
    d=ndi.distance_transform_edt(alpha<0.5); return np.clip((px-d)/1.5+0.5,0,1)
# planos
for n,c in [('blanca',(255,255,255)),('roja',(200,20,31)),('verde',(15,107,67)),('crema',(255,248,232)),('oro',(242,193,78)),('tinta',(29,26,58))]: guarda(lleno(c),A,n)
# dorado metalizado: degradé vertical con bandas de brillo
t=yy/H; g=0.5+0.5*np.sin(t*9.5+1.3)*0.6+0.25*np.sin(t*23)
base=np.array([196,142,32.]); alto=np.array([255,236,170.]); rgb=base[None,None,:]*(1-g[...,None])+alto[None,None,:]*g[...,None]
guarda(rgb,A,'oro_metal')
# plata
gp=0.5+0.45*np.sin(t*8+0.4); rgb=np.array([150,158,172.])[None,None]*(1-gp[...,None])+np.array([250,252,255.])[None,None]*gp[...,None]; guarda(rgb,A,'plata')
# bastón de caramelo (rayas diagonales rojo / blanco, con línea fina verde)
k=((xx+yy)/70.)%2; rgb=np.where((k<1)[...,None], np.array([214,30,44.]), np.array([255,252,245.])); fin=(np.abs(((xx+yy)/70.)%2-1)<0.06); rgb[fin]=[15,107,67]
ink=borde(A,10); guarda(rgb*(A[...,None])+np.array([29,26,58.])*(1-A[...,None]), np.maximum(A,ink),'baston')
# galleta de jengibre con glaseado blanco adentro
gal=lleno((176,108,48)); ruido=ndi.gaussian_filter(np.random.RandomState(3).rand(H,W),3)*60-30; gal+=ruido[...,None]
dint=ndi.distance_transform_edt(m); glas=(np.abs(dint-30)<6); gal[glas]=[255,255,255]
puntos=np.random.RandomState(5).rand(H,W)>0.9993; puntos=ndi.binary_dilation(puntos,iterations=7)&(dint>48); gal[puntos]=[214,30,44]
guarda(gal*A[...,None]+np.array([29,26,58.])*(1-A[...,None]), np.maximum(A,borde(A,9)),'galleta')
# purpurina dorada
rs=np.random.RandomState(7); gl=rs.rand(H,W); rgb=np.array([226,170,50.])[None,None]*(0.75+0.5*gl[...,None]); brillo=rs.rand(H,W)>0.997; brillo=ndi.binary_dilation(brillo,iterations=2); rgb[brillo]=[255,250,225]
guarda(rgb,A,'purpurina')
# purpurina roja
rgb=np.array([190,20,35.])[None,None]*(0.7+0.6*gl[...,None]); rgb[brillo]=[255,215,215]; guarda(rgb,A,'purpurina_roja')
# con contorno de tinta (estilo de la web): blanca, roja, dorada, verde
for n,c in [('blanca_ink',(255,253,247)),('roja_ink',(216,30,44)),('oro_ink',(242,185,59)),('verde_ink',(23,138,85))]:
    ink=borde(A,13); rgb=lleno(c)*A[...,None]+np.array([29,26,58.])*(1-A[...,None]); guarda(rgb,np.maximum(A,ink),n)
# tejida (pulóver): punto en V rojo con dibujo verde
kn=(((xx//24)+(yy//28))%2); rgb=np.where((kn==0)[...,None],np.array([200,24,36.]),np.array([178,16,28.])); fila=((yy//28)%9==4); rgb[fila]=[255,248,232]
guarda(rgb*A[...,None]+np.array([29,26,58.])*(1-A[...,None]),np.maximum(A,borde(A,8)),'tejida')
# neón: solo el contorno (línea gruesa), para brillar con sombra
d_in=ndi.distance_transform_edt(m); d_out=ndi.distance_transform_edt(~m); linea=np.clip(1-np.abs(np.where(m,d_in,-d_out)-6)/9,0,1)
guarda(lleno((255,240,245)),linea,'neon')
# nieve sobre la letra: para cada columna, arriba de la superficie superior, una capa ondulada blanca con contorno
top=np.full(W,-1); 
for x in range(W):
    c=np.where(m[:,x])[0]
    if len(c): top[x]=c[0]
cap=np.zeros((H,W),bool); rs=np.random.RandomState(11); ond=ndi.gaussian_filter1d(rs.rand(W),18)
for x in range(1,W-1):
    if top[x]<0: continue
    # superficie casi horizontal: la de los vecinos parecida
    vec=[top[j] for j in range(max(0,x-12),min(W,x+13)) if top[j]>=0]
    if max(vec)-min(vec)>90: continue
    h=int(55+ond[x]*80); cap[max(0,top[x]-h):top[x]+22,x]=True
cap=ndi.binary_closing(cap,iterations=6); cap=ndi.binary_opening(cap,iterations=4)
capS=ndi.gaussian_filter(cap.astype(float),2.2)
guarda(lleno((255,255,255)),np.maximum(capS,0),'nieve_cap')
guarda(lleno((29,26,58)),np.clip(borde(capS,11)-capS,0,1),"nieve_cap_borde")
print(W,H)
