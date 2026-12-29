import numpy as np,subprocess,sys
SR=48000;D=13.8;N=int(D*SR)
def load(f):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
def put(buf,a,t,g):
    i=int(t*SR);a=a[:max(0,N-i)];buf[i:i+len(a)]+=a*g
V=[('v/n1.wav',.2),('v/n2.wav',1.55),('v/vec.wav',6.95),('v/sen6.wav',8.55),('v/nenk.wav',10.75)]
S=[('sfx/pssst.mp3',.34,.7),('sfx/humo.mp3',.55,.25),('sfx/reja.mp3',3.16,.5),('sfx/pasos.mp3',3.75,.4),('sfx/reja2.mp3',5.15,.5),('sfx/arranque.mp3',5.92,.45),('sfx/hum.mp3',5.9,.16),('sfx/humo.mp3',6.0,.22),('sfx/whoosh.mp3',6.5,.75),('sfx/diario.mp3',6.58,.35),('sfx/sniff.mp3',6.75,.6),('sfx/gota.mp3',12.1,.6),('sfx/ding.mp3',13.0,.45)]
voz=np.zeros(N,np.float32);sx=np.zeros(N,np.float32)
for f,t in V:
    a=load(f);a=a/ (np.sqrt(np.mean(a[np.abs(a)>.02]**2))+1e-6)*0.16;put(voz,a,t,1)
for f,t,g in S:
    a=load(f);a=a/(np.abs(a).max()+1e-6)*0.5;put(sx,a,t,g)
mu=load('mus_t.wav')[:N];mu=np.pad(mu,(0,N-len(mu)));mu=mu/(np.sqrt(np.mean(mu**2))+1e-6)*0.07
# ducking
e=np.abs(voz);k=int(.15*SR);ker=np.ones(k)/k;e=np.convolve(e,ker,'same');act=np.clip(e/0.02,0,1)
gain=1-0.6*act
tt=np.arange(N)/SR
gain*=np.where((tt>5.3)&(tt<6.52),0.04,1)
gain=np.convolve(gain,np.ones(2400)/2400,'same')
fade=np.clip((D-tt)/0.9,0,1)
out=voz+sx+mu*gain*fade
out=out/max(1,np.abs(out).max()/0.95)
out.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','mix.f32','-af','loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000','-ac','2','mix.wav'],check=True)
print('ok')
