import subprocess,sys
KISS=float(sys.argv[1]) if len(sys.argv)>1 else 40.0
V={'intro':0.3,'wolf':5.3,'aqua':19.1,'kiss':33.0,'outro':45.7}
segs=[(5.3,[2.12,2.82,3.40,4.22,4.78,5.0,6.24,6.92,7.90,8.9]),(19.1,[1.70,3.44,4.16,5.20,6.88,7.62,8.3,9.52]),(33.0,[2.18,2.88,3.60,4.40,5.02,6.12,6.88,7.88,8.58,9.66])]
pops=[0.4,1.0,45.7,46.2,47.1]+[a+b for a,L in segs for b in L]
sfx=[('sfx_howl.mp3',5.0+8.1,0.5),('sfx_squawk.mp3',18.9+0.5,0.45),('sfx_kiss.mp3',KISS,0.6)]+[('sfx_whoosh.mp3',t,0.35) for t in (4.2,18.0,31.9,45.4)]
inp=[];fil=[];lab=[]
def add(f):
  inp.extend(['-i',f]);return len(inp)//2-1
for k,t in V.items():
  i=add('vz/%s.wav'%k);fil.append('[%d:a]adelay=%d|%d[v%d]'%(i,t*1000,t*1000,i));lab.append('[v%d]'%i)
fil.append(''.join(lab)+'amix=inputs=%d:normalize=0,loudnorm=I=-17:TP=-2:LRA=11,apad[vo]'%len(lab))
im=add('mus.mp3')
fil.append('[%d:a]atrim=0:50.6,afade=t=out:st=48.8:d=1.8,loudnorm=I=-16,volume=-12dB,equalizer=f=2500:t=q:w=1.3:g=-2.5[m0]'%im)
fil.append('[vo]asplit[v1][vs];[m0][vs]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300[m]')
pl=[]
for t in pops:
  i=add('pop.mp3');fil.append('[%d:a]adelay=%d|%d,volume=0.3[p%d]'%(i,t*1000,t*1000,i));pl.append('[p%d]'%i)
for f,t,v in sfx:
  i=add(f);fil.append('[%d:a]loudnorm=I=-18,adelay=%d|%d,volume=%.2f[p%d]'%(i,t*1000,t*1000,v,i));pl.append('[p%d]'%i)
fil.append(''.join(pl)+'amix=inputs=%d:normalize=0[pp]'%len(pl))
fil.append('[v1][m][pp]amix=inputs=3:normalize=0,atrim=0:50.6,alimiter=limit=0.89:level=disabled[a]')
subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fil),'-map','[a]','-ar','44100','mix.wav'],check=True)
