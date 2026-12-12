# fit real bottle (RGBA) onto bottle in a frame via SIFT homography. usage: fitb.py frame.png bottle.png out_H.npy [x0 y0 x1 y1 roi]
import cv2,numpy as np,sys
fr=cv2.imread(sys.argv[1]);bt=cv2.imread(sys.argv[2],cv2.IMREAD_UNCHANGED)
x0,y0,x1,y1=map(int,sys.argv[4:8])
roi=fr[y0:y1,x0:x1]
s=cv2.SIFT_create(4000)
g1=cv2.cvtColor(bt[:,:,:3],cv2.COLOR_BGR2GRAY);m1=(bt[:,:,3]>128).astype(np.uint8)*255
k1,d1=s.detectAndCompute(g1,m1);k2,d2=s.detectAndCompute(cv2.cvtColor(roi,cv2.COLOR_BGR2GRAY),None)
mt=cv2.BFMatcher().knnMatch(d1,d2,k=2);good=[a for a,b in mt if a.distance<0.75*b.distance]
src=np.float32([k1[m.queryIdx].pt for m in good]);dst=np.float32([k2[m.trainIdx].pt for m in good])+[x0,y0]
H,inl=cv2.findHomography(src,dst,cv2.RANSAC,4.0)
print('matches',len(good),'inliers',int(inl.sum()))
np.save(sys.argv[3],H)
h,w=bt.shape[:2];c=cv2.perspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]).reshape(-1,1,2),H);print(c.reshape(-1,2).round())
