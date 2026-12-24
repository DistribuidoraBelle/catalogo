import cv2,numpy as np,json,sys
T=json.load(open('track_s.json'));ZZ=json.load(open('zoom.json'));IT=json.load(open('d3/items.json'))
ref=cv2.imread('ds/d0236.png').astype(np.float32)
haze=np.array([150,205,240],np.float32)  # BGR warm haze
def comp(k,out):
    fr=cv2.imread('ds/d%04d.png'%k).astype(np.float32)
    L=cv2.imread('d3/cp/c%04d.png'%k,cv2.IMREAD_UNCHANGED)
    if L is None: cv2.imwrite(out,fr);return
    L=L.astype(np.float32);rgb=L[...,:3];a=L[...,3:]/255
    M=np.array(T[str(k)],np.float32)
    # matte: interior pixels = frame matches warped reference
    wr=cv2.warpAffine(ref,M,(1080,1920),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    d=np.abs(cv2.GaussianBlur(fr,(0,0),3)-cv2.GaussianBlur(wr,(0,0),3)).mean(2)
    m=(d<22).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    m=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.5)[...,None]/255
    Zk=np.array(ZZ[str(k)],np.float32);zw=lambda x:cv2.warpAffine(x,Zk,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    fr=zw(fr);m=zw(m[...,0])[...,None]
    # grade bottle to the hazy interior
    rgb=rgb*1.0+haze*0.08
    g=rgb.mean(2,keepdims=True);rgb=np.clip(g+(rgb-g)*1.25+6,0,255)
    bl=0.8+0.9*(float(Zk[0,0])-1);soft=cv2.GaussianBlur(rgb,(0,0),bl);asoft=cv2.GaussianBlur(a,(0,0),bl)[...,None]
    # contact shadows
    sh=np.zeros((1920,1080),np.float32)
    for id,x,y,h,yaw in IT[str(k)]:
        cv2.ellipse(sh,(int(x),int(y)),(int(h*0.24),int(h*0.045)),0,0,360,1,-1)
    sh=cv2.GaussianBlur(sh,(0,0),4)[...,None]*0.45*m
    base=fr*(1-sh)
    al=asoft*m
    o=base*(1-al)+soft*al
    cv2.imwrite(out,np.clip(o,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,93])
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2])
    for k in range(a,b): comp(k,'cm/m%04d.jpg'%k)
