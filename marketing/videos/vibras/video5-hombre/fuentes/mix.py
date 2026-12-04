import subprocess
mean={'m_rey':-18.1,'m_oro':-13.1,'m_campo':-18.9,'m_bosque':-17.2,'s_rey':-26.7,'s_oro':-36.8,'s_mand':-45.6,'s_verde':-35.9,'x3':-12.2,'final':-19.1}
S=0.96667; TR=4.0333; B=TR+4*S
mus=[('m_rey',0.1),('m_oro',4.3),('m_campo',0.0),('m_bosque',2.8)]
sfx=['s_rey','s_oro','s_mand','s_verde']; magic=[1.3,2.5,2.25,1.45]
ev=[]
for k in range(4):
    T=1.2+k*B; mg=T+magic[k]
    ev.append(('x3',mg-0.25,-8,2.4,0,0.7,0))
    ev.append((sfx[k],mg,-15,3.5,0.03,0.4,0))
    n,off=mus[k]; dur=(T+B)-mg
    ev.append((n,mg,-13,dur,0.08,0.15,off))
out=1.2+4*B
ev.append(('x3',out-0.2,-9,2.4,0,0.8,0)); ev.append(('final',out+0.1,-15,2.3,0,0.8,0))
inp=[];fl=[]
for i,(n,st,tg,dm,fi,fo,off) in enumerate(ev):
    inp+=['-i',f'sfx/{n}.mp3']; g=tg-mean[n]
    fl.append(f"[{i}:a]atrim={off}:{off+dm},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0,dm-fo)}:d={fo},adelay={int(st*1000)}|{int(st*1000)}[a{i}]")
tot=out+2.4
fl.append(''.join(f'[a{i}]' for i in range(len(ev)))+f"amix=inputs={len(ev)}:normalize=0:dropout_transition=0,highpass=f=28,acompressor=threshold=-14dB:ratio=3:attack=5:release=120,alimiter=limit=0.93:level=disabled,apad=whole_dur={tot+0.2}[m]")
subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*inp,'-filter_complex',';'.join(fl),'-map','[m]','-t',str(tot),'-ar','48000','mix.wav'],check=True)
print(tot)
