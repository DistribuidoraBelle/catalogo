import json,sys,urllib.request
def tts(name,voice,text,stab=.35,sty=.6,speed=1.0,model='eleven_v4'):
    body=json.dumps({"text":text,"model_id":model,"voice_settings":{"stability":stab,"similarity_boost":.85,"style":sty,"speed":speed}}).encode()
    r=urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_128'%voice,body,{'xi-api-key':'x','Content-Type':'application/json'})
    open(name+'.mp3','wb').write(urllib.request.urlopen(r,timeout=120).read());print(name,'ok')
L=json.load(open(sys.argv[1]))
for x in L: tts(*x)
