import subprocess
mean={'m_japon':-16.2,'m_paris':-23.8,'m_grecia':-17.2,'m_marrakech':-13.7,'campana':-18.4,'taza':-38.3,'bici':-30.2,'margr':-42.4,'souk':-39.6,'brillo':-36.4,'x3':-12.2,'final':-19.1}
S=0.96667; B=1.3+4*S
ev=[]
beds=[('m_japon',0,-13),('m_paris',5.4,-13),('m_grecia',3.6,-13),('m_marrakech',3.8,-13)]
acc=[[(1,'campana',-17)],[(1,'bici',-17),(2,'taza',-17)],[(0,'margr',-18),(1,'margr',-19)],[(2,'souk',-17),(1,'brillo',-18)]]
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
