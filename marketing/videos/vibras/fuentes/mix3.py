import subprocess
mean={'boat':-33.5,'champ':-35.2,'chips':-31.7,'city':-19.4,'dive':-37.3,'final':-19.1,'fire':-34.1,'lighter':-54.6,'lounge':-45.8,'sea':-34.1,'stream':-44.1,'yacht':-35.7,
 'm_mafia':-15.1,'m_fiesta':-15.4,'m_tropical':-15.3,'forest2':-20.6,'tr2':-19.0,'g2':-14.0,'x3':-12.2}
S=0.96667; B=1.3+4*S
ev=[]  # name,start,target,dur,fadein,fadeout,offset
ev.append(('lounge',0.0,-24,1.7,0.1,0.3,0))
beds=[('g2',3.4,-13),('forest2',0,-14),('m_fiesta',1.8,-13),('m_tropical',0,-14)]
acc=[[(1,'lighter',-17),(2,'chips',-16),(3,'yacht',-18)],
     [(2,'stream',-17),(3,'fire',-15)],
     [(1,'city',-17),(3,'champ',-16)],
     [(0,'sea',-17),(1,'boat',-16),(3,'dive',-16)]]
for k in range(4):
    hl=1.6+k*B; sc=hl+1.3
    ev.append(('x3',hl-0.2,-7,2.4,0.0,0.7,0))
    n,off,tg=beds[k]; ev.append((n,sc-0.08,tg,4*S+0.1,0.04,0.12,off))
    for j,a,tg2 in acc[k]: ev.append((a,sc+j*S,tg2,(S+0.3) if a!='sea' else 4*S,0.02,0.2,0))
out=1.6+4*B
ev.append(('x3',out-0.2,-9,2.4,0,0.8,0))
ev.append(('final',out+0.1,-15,2.3,0.0,0.8,0))
inp=[];fl=[]
for i,(n,st,tg,dm,fi,fo,off) in enumerate(ev):
    inp+=['-i',f'sfx/{n}.mp3']; g=tg-mean[n]
    fl.append(f"[{i}:a]atrim={off}:{off+dm},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0,dm-fo)}:d={fo},adelay={int(st*1000)}|{int(st*1000)}[a{i}]")
fl.append(''.join(f'[a{i}]' for i in range(len(ev)))+f"amix=inputs={len(ev)}:normalize=0:dropout_transition=0,highpass=f=28,acompressor=threshold=-14dB:ratio=3:attack=5:release=120,alimiter=limit=0.93:level=disabled,apad=whole_dur=24.6[m]")
subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*inp,'-filter_complex',';'.join(fl),'-map','[m]','-t','24.53','-ar','48000','mix3.wav'],check=True)
