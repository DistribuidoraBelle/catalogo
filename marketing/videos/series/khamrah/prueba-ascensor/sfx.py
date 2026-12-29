import json,urllib.request,sys
S=[("pssst","single short perfume atomizer spray, crisp pssst mist sound, close up, no reverb",1.0),
("ding","classic old elevator bell ding, single clear chime",1.5),
("puerta","old elevator sliding metal doors opening, smooth rumble",1.6),
("pasos","three footsteps of sneakers on a hard floor, indoor",1.5),
("whoosh","cartoon quick whoosh swish of heads turning at the same time, comedic",0.8),
("sniff","comedic exaggerated sniffing, several quick nose sniffs",1.2),
("hum","quiet elevator cabin hum, mechanical motor drone, room tone",6.0),
("gota","cartoon sweat drop plink, tiny comedic",0.6)]
for n,p,d in S:
    b=json.dumps({"text":p,"duration_seconds":d,"prompt_influence":0.6}).encode()
    r=urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation',b,{'xi-api-key':'x','Content-Type':'application/json'})
    open(n+'.mp3','wb').write(urllib.request.urlopen(r,timeout=120).read());print(n,'ok',flush=True)
