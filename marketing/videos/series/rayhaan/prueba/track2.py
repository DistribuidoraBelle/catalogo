# robust: match AI still bottle region -> each frame (spatial prior), affine model
import cv2,numpy as np,json,sys,os,glob
sys.path.insert(0,'.');from paste import paste,paste2
from scipy.signal import savgol_filter
name,still,btf,Hsf,rulesf=sys.argv[1:6]

R=json.load(open(rulesf))
bt=cv2.imread(btf,cv2.IMREAD_UNCHANGED);bh,bw=bt.shape[:2]
frames=sorted(glob.glob(os.environ.get('INDIR','in_'+name)+'/f*.jpg'));os.makedirs('out_'+name,exist_ok=True)
sift=cv2.SIFT_create(8000);bf=cv2.BFMatcher()
corn=np.float32([[0,0],[bw,0],[bw,bh],[0,bh]]).reshape(-1,1,2)
st=cv2.imread(still);Hst=np.load(Hsf)
# still scaled to frame size (cover crop like ffmpeg)
f0=cv2.imread(frames[0]);sc=max(1080/st.shape[1],1920/st.shape[0]);stw=cv2.resize(st,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA)
ox=(stw.shape[1]-1080)//2;oy=(stw.shape[0]-1920)//2;stw=stw[oy:oy+1920,ox:ox+1080]
S=np.array([[sc,0,-ox],[0,sc,-oy],[0,0,1]]);Hb=S@Hst   # real bottle -> scaled still
def quad(H,g=1.0):
    c=cv2.perspectiveTransform(corn,H).reshape(-1,2);cen=c.mean(0);return ((c-cen)*g+cen)
def qmask(H,g):
    m=np.zeros((1920,1080),np.uint8);cv2.fillPoly(m,[quad(H,g).astype(np.int32)],255);return m
ks,ds=sift.detectAndCompute(cv2.cvtColor(stw,cv2.COLOR_BGR2GRAY),qmask(Hb,1.02))
print('still kps',len(ks))
def occmask(fr,H):
    hsv=cv2.cvtColor(fr,cv2.COLOR_BGR2HSV);h,s,v=[hsv[:,:,i].astype(int) for i in range(3)]
    tot=np.zeros(fr.shape[:2],np.float32)
    for r in R:
        reg=np.zeros(fr.shape[:2],np.uint8);x0,y0,x1,y1=r['box']
        poly=cv2.perspectiveTransform(np.float32([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]).reshape(-1,1,2),H).astype(np.int32);cv2.fillPoly(reg,[poly],1)
        hl,hh=r['h'];c=((h>=hl)&(h<=hh)) if hl<=hh else ((h>=hl)|(h<=hh))
        c&=(s>=r['s'][0])&(s<=r['s'][1])&(v>=r['v'][0])&(v<=r['v'][1])
        mm=(c&(reg>0)).astype(np.uint8);mm=cv2.morphologyEx(mm,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));mm=cv2.morphologyEx(mm,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
        tot=np.maximum(tot,mm.astype(np.float32))
    return cv2.GaussianBlur(tot,(0,0),1.2).clip(0,1)
A_prev=np.eye(3);Cs=[];good=[]
for i,f in enumerate(frames):
    fr=cv2.imread(f);H_prev=A_prev@Hb
    kf,df=sift.detectAndCompute(cv2.cvtColor(fr,cv2.COLOR_BGR2GRAY),qmask(H_prev,1.35))
    ok=False
    if df is not None and len(kf)>10:
        m=[a for a,b in bf.knnMatch(ds,df,k=2) if a.distance<0.8*b.distance]
        if len(m)>=10:
            s_=np.float32([ks[x.queryIdx].pt for x in m]);d_=np.float32([kf[x.trainIdx].pt for x in m])
            A,inl=cv2.estimateAffinePartial2D(s_,d_,method=cv2.RANSAC,ransacReprojThreshold=4.0,maxIters=5000)
            if A is not None and inl.sum()>=10 and abs(np.degrees(np.arctan2(A[1,0],A[0,0])-np.arctan2(A_prev[1,0],A_prev[0,0])))<6:
                A_prev=np.vstack([A,[0,0,1]]);ok=True
    if not ok:print('keep',i)
    Cs.append(quad(A_prev@Hb));good.append(ok)
Cs=np.array(Cs);good=np.array(good);good[0]=True
idx=np.arange(len(Cs));gi=idx[good]
for c in range(4):
  for d in range(2):Cs[:,c,d]=np.interp(idx,gi,Cs[good][:,c,d])
Sm=Cs.copy()
for i in range(len(Cs)):Sm[i]=np.median(Cs[max(0,i-2):i+3],axis=0)
W=int(os.environ.get('SG','15'));Sm=savgol_filter(Sm,W,2,axis=0)
gr=os.environ.get('GRADE');gr=np.array([float(x) for x in gr.split(',')]) if gr else None
if gr is not None:bt=bt.astype(np.float32);bt[:,:,:3]*=gr;bt=bt.clip(0,255).astype(np.uint8)
for i,f in enumerate(frames):
    fr=cv2.imread(f);H=cv2.getPerspectiveTransform(corn.reshape(-1,2),Sm[i].astype(np.float32))
    cv2.imwrite('out_%s/%s'%(name,os.path.basename(f)),(lambda o:paste2(fr,bt,H,o))(occmask(fr,H)),[cv2.IMWRITE_JPEG_QUALITY,93])
print('done')
