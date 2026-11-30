import json
exec(open('data.py').read())
for k,d in SC.items():
  C=json.load(open('cues_%s.json'%k));d2={a:b for a,b in d.items() if a!='w'}
  open('sc_%s.html'%k,'w').write(open('scene.html').read().replace('<script>\nvar C=window.CUES','<script>window.CUES='+json.dumps(C)+';window.SC='+json.dumps(d2,ensure_ascii=False)+';</script><script>\nvar C=window.CUES',1))
