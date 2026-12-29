import numpy as np,subprocess
SR=48000;D=61.5;N=int(D*SR)
def load(f):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
def put(buf,a,t,g):
    i=int(t*SR);a=a[:max(0,N-i)];buf[i:i+len(a)]+=a*g
V=[('n1',.2),('n2',1.55),('vec',6.95),('sen7',8.55),('nen7p',11.0),('n3',13.6),('ab1',20.3),('to1',23.15),('ab2',25.0),('je1',29.0),('je2',31.6),('n4',33.4),('n5',38.3),('ba1',41.4),('to2',46.0),('ba2',46.7),('n6',48.8),('n7',53.5),('n8',58.0)]
S=[('pssst',.34,.7),('humo',.55,.25),('reja',3.16,.5),('pasos',3.75,.4),('reja2',5.15,.5),('arranque',5.92,.45),('hum',5.9,.16),('humo',6.0,.22),('whoosh',6.5,.75),('diario',6.58,.35),('sniff',6.75,.6),('brillo',12.4,.4),('ding',13.0,.45),
   ('calle',13.4,.25),('perro',14.4,.45),('perro',16.2,.4),('paloma',17.4,.45),('perro',20.6,.3),('sniff',20.9,.45),('colectivo',26.0,.4),
   ('oficina',27.3,.22),('sniff',28.0,.45),('trago',30.9,.6),('brillo',33.25,.5),('humo',33.3,.35),('vacio',38.15,.6),('brillo',39.4,.35),('pssst',40.2,.7),
   ('cafe',40.8,.22),('espresso',40.8,.5),('sniff',41.3,.5),('delantal',46.3,.6),('sniff',47.4,.5),('brillo',48.65,.5),('humo',48.7,.35),('tension',53.3,.55),('trago',56.0,.6),('brillo',57.7,.5),('ding',58.0,.35)]
voz=np.zeros(N,np.float32);sx=np.zeros(N,np.float32)
for f,t in V:
    a=load('v/%s.wav'%f);a=a/(np.sqrt(np.mean(a[np.abs(a)>.02]**2))+1e-6)*0.16;put(voz,a,t,1)
for f,t,g in S:
    a=load('sfx/%s.mp3'%f);a=a/(np.abs(a).max()+1e-6)*0.5
    if f in('calle','oficina','cafe'): a=a*np.clip(np.minimum(np.arange(len(a))/SR/.4,(len(a)/SR-np.arange(len(a))/SR)/.6),0,1)
    put(sx,a,t,g)
mu=load('mus_t2.wav')[:N];mu=np.pad(mu,(0,N-len(mu)));mu=mu/(np.sqrt(np.mean(mu**2))+1e-6)*0.07
e=np.abs(voz);k=int(.15*SR);e=np.convolve(e,np.ones(k)/k,'same');act=np.clip(e/0.02,0,1)
gain=1-0.6*act;tt=np.arange(N)/SR
gain*=np.where((tt>5.3)&(tt<6.52),0.04,1)
gain*=np.where((tt>53.2)&(tt<57.5),0.35,1)
gain=np.convolve(gain,np.ones(2400)/2400,'same')
fade=np.clip((D-tt)/1.2,0,1)
out=voz+sx+mu*gain*fade
out=out/max(1,np.abs(out).max()/0.95)
out.astype(np.float32).tofile('mix1.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','mix1.f32','-af','loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000','-ac','2','mix1.wav'],check=True)
print('ok')
