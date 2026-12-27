import json,subprocess,sys,numpy as np
d,mus,out=sys.argv[1],sys.argv[2],sys.argv[3]
S=1.32;voc=json.load(open(d+'/voc.json'));END=json.load(open(d+'/cfg.json'))['end'];D=END/S;T=D-1.3
r=subprocess.run(['ffmpeg','-loglevel','error','-i',mus,'-t','5','-ac','1','-ar','8000','-f','s16le','-'],capture_output=True)
a=np.frombuffer(r.stdout,np.int16).astype(float)/32768;w=400;TR=0
for i in range(0,len(a)-w,w):
    if 20*np.log10(np.sqrt((a[i:i+w]**2).mean())+1e-9)>-22: TR=max(0,i/8000-0.05);break
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','30','-i',d+'/fr/f%04d.jpg','-vf','setpts=PTS/1.32,fps=30','-c:v','libx264','-crf','18','-pix_fmt','yuv420p',d+'/vid.mp4'])
ins=['-i',d+'/vid.mp4','-i',mus];f=[];labs=[]
for i,(k,o) in enumerate(voc):
    ins+=['-i','%s/voz/%s.wav'%(d,k)];dl=int(o/S*1000)
    f.append('[%d:a]atempo=%s,loudnorm=I=-15:TP=-1.5,adelay=%d|%d[v%d]'%(i+2,S,dl,dl,i));labs.append('[v%d]'%i)
f.append(''.join(labs)+'amix=inputs=%d:normalize=0,apad[v];[v]asplit[vv][sc]'%len(labs))
f.append('[1:a]atrim=start=%.2f,asetpts=PTS-STARTPTS,loudnorm=I=-19:TP=-2,volume=0.85,apad,afade=t=in:d=0.03,afade=t=out:st=%.2f:d=0.35[m]'%(TR,T-0.35))
f.append('[m][sc]sidechaincompress=threshold=0.06:ratio=2:attack=40:release=500[md]')
f.append('[vv][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95:level=disabled[a]')
cmd=['ffmpeg','-loglevel','error','-y']+ins+['-filter_complex',';'.join(f),'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-t','%.2f'%T,out]
print(subprocess.run(cmd,capture_output=True,text=True).stderr[-300:],'trim',TR)
c=json.load(open(d+'/cfg.json'))
ts=[2.5]+[round((s['pt'][2]+0.8)/1.32,2) for s in c['seg']]+[round((c['out0']+3.5)/1.32,2),round((c['outLos']+2.5)/1.32,2)]
import os
for i,t in enumerate(ts): subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(t),'-i',out,'-frames:v','1','-vf','scale=150:-1','%s/zz%02d.jpg'%(d,i)])
subprocess.run('montage %s/zz*.jpg -tile 9x2 -geometry +2+2 %s/hz.jpg'%(d,d),shell=True)
print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out],capture_output=True,text=True).stdout)
