import json,urllib.request
S=[("reja","old brass folding scissor elevator gate being pulled open, metallic rattling clatter, short",1.2),
("reja2","old brass folding scissor elevator gate sliding closed with a metallic clank at the end",1.2),
("arranque","old elevator cabin starting to move, soft mechanical clunk and motor start",1.5),
("diario","newspaper being lowered quickly, paper rustle",0.8),
("humo","soft magical airy shimmer whoosh, gentle sparkle, perfume scent floating",2.5)]
for n,p,d in S:
    b=json.dumps({"text":p,"duration_seconds":d,"prompt_influence":0.6}).encode()
    r=urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation',b,{'xi-api-key':'x','Content-Type':'application/json'})
    open(n+'.mp3','wb').write(urllib.request.urlopen(r,timeout=120).read());print(n,'ok',flush=True)
