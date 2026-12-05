import json,guion,subprocess,sys,align_stt
body={"text":guion.tts(),"model_id":"eleven_v4","voice_settings":{"stability":0.42,"similarity_boost":0.85,"style":0.45,"speed":1.0}}
json.dump(body,open('tts.json','w'))
r=subprocess.run(['curl','-s','-X','POST','-H','xi-api-key: dummy','-H','Content-Type: application/json','-d','@tts.json','-o','voz_raw.mp3','-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/DzZyY3xqjLUXGaT9wykC?output_format=mp3_44100_192'],capture_output=True,text=True);print('tts',r.stdout)
subprocess.run('ffmpeg -v error -y -i voz_raw.mp3 -af atempo=1.05 -ar 44100 voz.wav',shell=True,check=True)
r=subprocess.run('curl -s -X POST -H "xi-api-key: dummy" -F model_id=scribe_v1 -F timestamps_granularity=word -F language_code=spa -F file=@voz.wav -o stt.json -w "%{http_code}" https://api.elevenlabs.io/v1/speech-to-text',shell=True,capture_output=True,text=True);print('stt',r.stdout)
J=json.load(open('stt.json'));print(J['text'])
out=align_stt.align('stt.json',guion.segs())
cues={k:round(a,3) for k,txt,a,z,ws in out}
words=[[w,t] for k,txt,a,z,ws in out for w,t in ws]
W=[[w,t,(words[i+1][1] if i+1<len(words) else t+0.5)] for i,(w,t) in enumerate(words)]
lastend=[w for w in J['words'] if w.get('type')=='word'][-1]['end']
cues['dur']=round(lastend+1.4,3)
json.dump(cues,open('cues.json','w'))
open('timing.js','w').write('window.CUES='+json.dumps(cues)+';window.WORDS='+json.dumps(W,ensure_ascii=False)+';')
print({k:cues[k] for k in cues if k.endswith('_e') or k in('out','end','dur')})
