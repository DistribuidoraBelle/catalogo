import subprocess
mean={'p_rey':-15.3,'p_oro':-13.4,'p_campo':-17.6,'p_bosque':-17.4,'s_rey':-26.7,'s_oro':-36.8,'s_mand':-45.6,'s_verde':-35.9,'x3':-12.2,'final':-19.1,'q_rey':-13.7,'q_oro':-11.8,'q_campo':-13.7}
starts=[0,7.516667,15.033334,22.550001]; L=7.8667; out=30.0; tot=32.4
mus=[('q_rey',0.0),('q_oro',2.5),('q_campo',0.0),('p_bosque',5.3)]; mdb=[-9.5,-9.5,-9.5,-12]
sfx=['s_rey','s_oro','s_mand','s_verde']; magic=[1.3,2.35,2.8,1.45]
ev=[]
for k in range(4):
    T=starts[k]; mg=T+magic[k]
    ev.append(('x3',mg-0.25,-8,2.4,0,0.7,0))
    ev.append((sfx[k],mg,-15,3.5,0.03,0.4,0))
    n,off=mus[k]; end=(starts[k+1]+0.3) if k<3 else out+0.3
    ev.append((n,mg,mdb[k],end-mg,0.03,0.3,off))
ev.append(('x3',out-0.25,-9,2.4,0,0.8,0)); ev.append(('final',out+0.1,-15,2.3,0,0.8,0))
inp=[];fl=[]
for i,(n,st,tg,dm,fi,fo,off) in enumerate(ev):
    inp+=['-i',f'sfx/{n}.mp3']; g=tg-mean[n]
    fl.append(f"[{i}:a]atrim={off}:{off+dm},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0,dm-fo)}:d={fo},adelay={int(st*1000)}|{int(st*1000)}[a{i}]")
fl.append(''.join(f'[a{i}]' for i in range(len(ev)))+f"amix=inputs={len(ev)}:normalize=0:dropout_transition=0,highpass=f=28,acompressor=threshold=-14dB:ratio=3:attack=5:release=120,alimiter=limit=0.93:level=disabled,apad=whole_dur={tot+0.2}[m]")
subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*inp,'-filter_complex',';'.join(fl),'-map','[m]','-t',str(tot),'-ar','48000','mix2.wav'],check=True)
