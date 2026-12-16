import cv2,numpy as np,math,sys,json,subprocess
# windows: list of dict(folder, S, n0, n1, newidx(t)->int, nf)
def load(folder,k,cache={}):
  key=(folder,k)
  if key not in cache:
    if len(cache)>400:cache.clear()
    cache[key]=cv2.imread('%s/f%04d.jpg'%(folder,k)).astype(np.float32)
  return cache[key]
def comp(F,O,N):
  Ff=F.astype(np.float32)
  D=np.abs(Ff-O).max(axis=2)
  D=cv2.GaussianBlur(D,(0,0),2)
  w=np.clip(1-(D-7)/14,0,1)
  w=cv2.erode(w,np.ones((7,7),np.uint8))
  w=cv2.GaussianBlur(w,(0,0),2)[...,None]
  return np.clip(Ff+w*(N-O),0,255).astype(np.uint8),w
