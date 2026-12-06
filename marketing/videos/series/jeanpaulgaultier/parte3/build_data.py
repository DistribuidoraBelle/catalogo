import json,guion,glob,os
sc=[];used=set()
for x in guion.P:
    files=[sorted(os.path.basename(f) for f in glob.glob(f'img/{n}_*.png')) for n in x['notes']]
    for n,f in zip(x['notes'],files): assert f,n
    seq=[];i=0
    while len(seq)<18:
        for fs in files: seq.append(fs[i%len(fs)])
        i+=1
    hs=sorted(glob.glob(f"img/{x['hero']}_*.png"),key=lambda f:-os.path.getsize(f));hero=next((h for h in hs if h not in used),hs[0]);used.add(hero)
    d={k:x[k] for k in ['k','name','word','bot','bg','notes','pills','dato','heron','ideal','emo']}
    d['nf']=seq[:18]; d['hero']=x.get('herof') or os.path.basename(hero); d['occ']=['occ_'+o+'.jpg' for o in x['occ']]
    sc.append(d)
open('data.js','w').write('window.SCN='+json.dumps(sc,ensure_ascii=False)+';')
print('ok',[d['hero'] for d in sc])
