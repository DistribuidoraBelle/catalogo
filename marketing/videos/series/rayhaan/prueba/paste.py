import cv2,numpy as np
def paste(fr,bt,H,occ=None,feather=1.2):
    h,w=fr.shape[:2]
    wb=cv2.warpPerspective(bt,H,(w,h),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_CONSTANT)
    a=wb[:,:,3].astype(np.float32)/255
    a=cv2.GaussianBlur(a,(0,0),feather)
    if occ is not None: a=a*(1-occ)
    out=fr.astype(np.float32)*(1-a[...,None])+wb[:,:,:3].astype(np.float32)*a[...,None]
    return out.clip(0,255).astype(np.uint8)
def occ_hue(fr,hlo,hhi,smin,vmin,box):
    hsv=cv2.cvtColor(fr,cv2.COLOR_BGR2HSV);x0,y0,x1,y1=box
    m=((hsv[:,:,0]>=hlo)&(hsv[:,:,0]<=hhi)&(hsv[:,:,1]>=smin)&(hsv[:,:,2]>=vmin)).astype(np.uint8)
    z=np.zeros_like(m);z[y0:y1,x0:x1]=m[y0:y1,x0:x1]
    z=cv2.morphologyEx(z,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));z=cv2.dilate(z,np.ones((3,3),np.uint8))
    return cv2.GaussianBlur(z.astype(np.float32),(0,0),1.5).clip(0,1)
def paste2(fr,bt,H,occ=None,k=0.45,shade=0.6,feather=1.2):
    h,w=fr.shape[:2]
    wb=cv2.warpPerspective(bt,H,(w,h),flags=cv2.INTER_LANCZOS4)
    a=wb[:,:,3].astype(np.float32)/255
    col=wb[:,:,:3].astype(np.float32);F=fr.astype(np.float32)
    sel=(a>0.7)
    if occ is not None: sel&=(occ<0.1)
    if sel.sum()>500:
        mr=col[sel].mean(0);sr=col[sel].std(0)+1;ma=F[sel].mean(0);sa=F[sel].std(0)+1
        col=(col-mr)/sr*(sr*(1-k)+sa*k)+mr*(1-k)+ma*k
        La=cv2.GaussianBlur(F.mean(2)*sel,(0,0),40);Lr=cv2.GaussianBlur(col.mean(2)*sel,(0,0),40);Nm=cv2.GaussianBlur(sel.astype(np.float32),(0,0),40)+1e-3
        S=((La/Nm+8)/(Lr/Nm+8)).clip(0.75,1.3)**shade
        col=col*S[...,None]
    a=cv2.GaussianBlur(a,(0,0),feather)
    if occ is not None:a=a*(1-occ)
    out=F*(1-a[...,None])+col.clip(0,255)*a[...,None]
    return out.clip(0,255).astype(np.uint8)
