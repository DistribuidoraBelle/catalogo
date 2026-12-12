import cv2,numpy as np,sys;sys.path.insert(0,'.')
from paste import paste
def Hq(src,dst):return cv2.getPerspectiveTransform(np.float32(src),np.float32(dst))
# WOLF
fr=cv2.imread('w2.png');bt=cv2.imread('../b/wolf_c.png',cv2.IMREAD_UNCHANGED)
H=Hq([(0,258),(623,258),(613,937),(5,937)],[(279,1572),(831,1454),(950,1962),(450,2040)]);np.save('H_w.npy',H)
hsv=cv2.cvtColor(fr,cv2.COLOR_BGR2HSV);S=hsv[:,:,1];V=hsv[:,:,2]
snow=((V>150)&(S<90)).astype(np.uint8)
reg=np.zeros_like(snow)
reg[1150:1300,380:620]=1      # snow blob on cap
reg[1380:1560,620:900]=1      # snow on shoulder + wolf nose
reg[1860:2200,150:1150]=1     # snow at base
wolfm=((V>70)&(S<60)).astype(np.uint8);wreg=np.zeros_like(wolfm);wreg[1420:1560,800:900]=1
m=(snow*reg)|(wolfm*wreg);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
occ=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)
o=paste(fr,bt,H,occ);cv2.imwrite('a_wolf.png',o);np.save('occ_w.npy',occ)
# KISS
fr=cv2.imread('k2.png');bt=cv2.imread('../b/kiss_c.png',cv2.IMREAD_UNCHANGED)
H=Hq([(0,240),(671,240),(668,936),(4,936)],[(737,1362),(1212,1481),(1097,2006),(600,1887)]);np.save('H_k.npy',H)
hsv=cv2.cvtColor(fr,cv2.COLOR_BGR2HSV);h=hsv[:,:,0];S=hsv[:,:,1];V=hsv[:,:,2]
pink=(((h>=150)|(h<=8))&(S>=30)&(S<=140)&(V>=170)).astype(np.uint8)
reg=np.zeros_like(pink);reg[1550:1950,550:780]=1;reg[1580:1950,1080:1320]=1
m=cv2.morphologyEx(pink*reg,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
occ=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)
o=paste(fr,bt,H,occ);cv2.imwrite('a_kiss.png',o);np.save('occ_k.npy',occ)
