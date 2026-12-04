import subprocess
mean={'m_glam':-12.3,'m_romance':-21.8,'m_candy':-15.2,'m_verano':-14.0,'tacos':-45.7,'brindis':-37.6,'globos':-29.7,'pileta':-26.8,'olas':-37.2,'petalos':-39.2,'x3':-12.2,'final':-19.1}
S=0.96667; B=1.3+4*S
ev=[]
beds=[('m_glam',3.4,-13),('m_romance',3.1,-14),('m_candy',2.6,-13),('m_verano',3.8,-13)]
acc=[[(0,'brindis',-16),(1,'tacos',-18)],[(0,'petalos',-18),(3,'petalos',-18)],[(1,'globos',-16),(3,'globos',-17)],[(1,'pileta',-15),(3,'pileta',-17)]]
for k in range(4):
    hl=1.6+k*B; sc=hl+1.3
    ev.append(('x3',hl-0.2,-7,2.4,0.0,0.7,0))
    n,off,tg=beds[k]; ev.append((n,sc-0.08,tg,4*S+0.1,0.04,0.12,off))
    for j,a,t2 in acc[k]: ev.append((a,sc+j*S,t2,S+0.3,0.02,0.2,0))
out=1.6+4*B
ev.append(('x3',out-0.2,-9,2.4,0,0.8,0))
ev.append(('final',out+0.1,-15,2.3,0,0.8,0))
inp=[];fl=[]
for i,(n,st,tg,dm,fi,fo,off) in enumerate(ev):
    inp+=['-i',f'sfx/{n}.mp3']; g=tg-mean[n]
    fl.append(f"[{i}:a]atrim={off}:{off+dm},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0,dm-fo)}:d={fo},adelay={int(st*1000)}|{int(st*1000)}[a{i}]")
fl.append(''.join(f'[a{i}]' for i in range(len(ev)))+f"amix=inputs={len(ev)}:normalize=0:dropout_transition=0,highpass=f=28,acompressor=threshold=-14dB:ratio=3:attack=5:release=120,alimiter=limit=0.93:level=disabled,apad=whole_dur=24.6[m]")
subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*inp,'-filter_complex',';'.join(fl),'-map','[m]','-t','24.53','-ar','48000','mix.wav'],check=True)
