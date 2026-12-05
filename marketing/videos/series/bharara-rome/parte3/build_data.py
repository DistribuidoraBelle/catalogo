import json,guion,glob,os,shutil
N='/home/user/catalogo/marketing/notas-recortes'
sc=[]
for x in guion.P:
    files=[]
    for n in x['notes']:
        fs=sorted(os.path.basename(f) for f in glob.glob(f'{N}/{n}_*.png'))
        assert fs, n
        for f in fs: shutil.copy(f'{N}/{f}','img/'+f)
        files.append(fs)
    seq=[];i=0
    while len(seq)<18:
        for fs in files: seq.append(fs[i%len(fs)])
        i+=1
    d={k:x[k] for k in ['k','name','word','bot','insp','inspn','c1','c2','notes','pills','sticker','emo']}
    for k in ['ih','ixo']:
        if k in x: d[k]=x[k]
    d['nf']=seq[:18]; d['ink']='#2B2418' if x['c1'] in ('#CFC3A8',) else '#FFFFFF'
    sc.append(d)
bots=[x['bot'] for x in guion.P]; n=len(bots)
order=sorted(range(n),key=lambda i:abs(i-(n-1)/2)); # center = first perfume
intro=[None]*n; mid=n//2; seqpos=[mid]+[p for k in range(1,n) for p in (mid-k,mid+k) if 0<=p<n]
for b,pos in zip(bots,seqpos): intro[pos]=b
open('data.js','w').write('window.SCN='+json.dumps(sc,ensure_ascii=False)+';window.PART='+json.dumps({'ribbon':guion.RIBBON,'intro':intro,'outro':bots},ensure_ascii=False)+';')
print('ok',intro)
