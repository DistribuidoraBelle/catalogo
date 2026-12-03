import subprocess
mean={'boat':-33.5,'champ':-35.2,'chips':-31.7,'city':-19.4,'club':-14.8,'dive':-37.3,'final':-19.1,'fire':-34.1,'forest':-36.0,'hit':-21.6,'lighter':-54.6,'lounge':-45.8,'mafia':-29.3,'sea':-34.1,'stream':-44.1,'yacht':-35.7}
S=0.96667; B=1.3+4*S
ev=[]  # (name,start,target_mean,dur_max,fadein,fadeout)
ev.append(('lounge',0.0,-30,1.75,0.2,0.4))
beds=['mafia','forest','club','sea']
acc=[[(1,'lighter'),(2,'chips'),(3,'yacht')],[(2,'stream'),(3,'fire')],[(1,'city'),(3,'champ')],[(1,'boat'),(3,'dive')]]
for k in range(4):
    hl=1.6+k*B; sc=hl+1.3
    ev.append(('hit',hl-0.05,-15,2.2,0.0,0.5))
    ev.append((beds[k],sc,-21 if beds[k]!='club' else -20,4*S+0.05,0.05,0.25))
    for j,n in acc[k]: ev.append((n,sc+j*S,-19,S+0.25,0.02,0.2))
out=1.6+4*B
ev.append(('lounge',out,-31,2.4,0.3,0.6))
ev.append(('final',out-0.05,-17,3.0,0.0,0.8))
inp=[];fl=[]
for i,(n,st,tg,dm,fi,fo) in enumerate(ev):
    inp+=['-i',f'sfx/{n}.mp3']; g=tg-mean[n]
    fl.append(f"[{i}:a]atrim=0:{dm},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0,dm-fo)}:d={fo},adelay={int(st*1000)}|{int(st*1000)}[a{i}]")
fl.append(''.join(f'[a{i}]' for i in range(len(ev)))+f"amix=inputs={len(ev)}:normalize=0:dropout_transition=0,highpass=f=30,alimiter=limit=0.89:level=disabled,apad=whole_dur=24.6[m]")
subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*inp,'-filter_complex',';'.join(fl),'-map','[m]','-t','24.53','-ar','48000','mix.wav'],check=True)
