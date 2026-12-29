import json,urllib.request
S=[("perro","small happy dog panting and trotting on a sidewalk, little excited bark",2.0),
("paloma","pigeon cooing and fluttering wings",1.6),
("calle","quiet neighborhood street ambience, distant cars, birds, daytime",7.0),
("colectivo","city bus passing by on the street",3.0),
("oficina","office ambience, keyboards typing, quiet murmur",6.0),
("trago","cartoon nervous gulp swallow",0.8),
("cafe","busy coffee shop ambience, cups and chatter",8.0),
("espresso","espresso machine milk steaming wand hiss, then stops abruptly",2.5),
("delantal","fabric apron thrown through the air, quick cloth whoosh",0.8),
("brillo","magical sparkle shimmer chime, elegant",1.8),
("vacio","small empty perfume atomizer pumped, dry clicking with no spray",1.0),
("tension","short suspenseful cartoon musical sting, low and mysterious",2.0)]
for n,p,d in S:
    b=json.dumps({"text":p,"duration_seconds":d,"prompt_influence":0.6}).encode()
    r=urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation',b,{'xi-api-key':'x','Content-Type':'application/json'})
    open(n+'.mp3','wb').write(urllib.request.urlopen(r,timeout=120).read());print(n,'ok',flush=True)
b=json.dumps({"prompt":"Playful comedic orchestral underscore for a funny short film, pizzicato strings, bassoon, clarinet and light percussion, curious and cheeky, steady bouncy tempo 110 bpm, a few playful builds, instrumental, no vocals, starts immediately at full level from the first second","music_length_ms":66000,"model_id":"music_v1"}).encode()
r=urllib.request.Request('https://api.elevenlabs.io/v1/music',b,{'xi-api-key':'x','Content-Type':'application/json'})
open('mus2.mp3','wb').write(urllib.request.urlopen(r,timeout=400).read());print('mus2 ok')
