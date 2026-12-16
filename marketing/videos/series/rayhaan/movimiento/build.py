import cv2,numpy as np,math,subprocess,sys
from patch import load,comp
row=sys.argv[1]
src='ref/f1.mp4' if row=='1' else 'ref/f2.mp4'
cap=cv2.VideoCapture(src);N=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
out='v%s_noaud.mp4'%row
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
def delta(F,folder,fo,fn):return comp(F,load(folder,fo),load(folder,fn))[0]
cnt={}
for n in range(N):
  ok,F=cap.read()
  if not ok:break
  t=n/30;R=F;tag='orig'
  if n<117: R=cv2.imread('as/intro/%05d.png'%n);tag='intro'
  elif row=='1':
    if 158<=n<540:
      # wolf: smooth 30 fps (no duplicated frames) up to the held howl, then ONE slow head-lowering until the box changes
      fo=min(358,int(math.floor((t-5.0)*30+1e-6)))+1
      if n<420: R=comp(F,load('kl/out_w',fo),load('kl/mw',min(359,fo)))[0]
      else: R=comp(F,load('kl/out_w',fo),load('kl/low',min(125,n-419)))[0]
      tag='wolf'
    elif 540<=n<546:
      a=1-((t-18.0)/0.9)/0.2
      if a>0: R=np.clip(F.astype(np.float32)+a*(load('kl/low',min(125,n-419))-load('kl/out_w',359)),0,255).astype(np.uint8)
      tag='wolfT'
    elif 940<=n<957:
      k=n-939;fn=min(372,372-(8-abs(k-8)))
      O=load('kl/out_a',372);Nf=load('kl/out_a',fn);Ff=F.astype(np.float32)
      D=cv2.GaussianBlur(np.abs(Ff-O).max(2),(0,0),2);ov=np.clip((D-8)/12,0,1)
      ov[640:1380,150:930]=0
      ov=cv2.GaussianBlur(cv2.dilate(ov,np.ones((7,7),np.uint8)),(0,0),2)[...,None]
      R=np.clip(Ff*ov+Nf*(1-ov),0,255).astype(np.uint8);tag='aqua'
    elif n>=1372: R=cv2.imread('as/out1/%05d.png'%n);tag='outro'
  else:
    if 683<=n<729:
      fo=int(math.floor((t-22.5)*30+1e-6))+1
      fn=int(round(325+20*math.cos(2*math.pi*(t-22.75)/1.55)))
      R=delta(F,'kl/out_li',fo,fn);tag='lion1'
    elif 1020<=n<1128:
      fo=min(448,int(math.floor((t-22.5)*30+1e-6))+1)
      fn=int(round(325+20*math.cos(2*math.pi*(t-34.0)/1.8)))
      R=delta(F,'kl/out_li',fo,fn);tag='lion2'
    elif n>=1588: R=cv2.imread('as/out2/%05d.png'%n);tag='outro'
  cnt[tag]=cnt.get(tag,0)+1
  p.stdin.write(np.ascontiguousarray(R).tobytes())
p.stdin.close();p.wait();print(row,N,cnt)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',out,'-i',src,'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart','rayhaan_fila%s_v%s.mp4'%(row,'5' if row=='1' else '3')],check=True)
