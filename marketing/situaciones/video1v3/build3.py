import json
def W(f):
  d=json.load(open(f));return [(w['text'],w['start'],w['end']) for w in d['words'] if w['type']=='word']
TM=1.15;D0=6.2
M=W('dante_main.json')
def at(i):return D0+M[i][1]/TM
def find(word,after=0):
  for i,w in enumerate(M):
    x=w[0].lower().strip('.,:¿?¡!')
    if i>=after and x.startswith(word):return i
  raise Exception(word)
C={'g_end':151/30,'d0':D0}
fam=[find('caramelo'),find('vainilla'),find('ananá')]
C['fam']=[at(i)-0.1 for i in fam]
pw=['scandal','mandarin','night','stronger','9','khamrah','club','aventus','honor']
pi=[];last=0
for w in pw:
  i=find(w,last);pi.append(i);last=i
C['per']=[at(i)-0.12 for i in pi]
adj=[['dulces','frescas','adictivas'],['cálidas','envolventes','peligrosas'],['frescas','con','inolvidables']]
C['adj']=[[at(find(a,fam[k])) for a in adj[k]] for k in range(3)]
C['main_end']=D0+M[-1][2]/TM
C['cards']=C['main_end']+0.15
C['nose']=C['cards']+0.85
NT=1.05;N=W('dante_nose.json');C['nose_end']=C['nose']+N[-1][2]/NT
C['fin']=C['nose_end']-0.25
C['fin_end']=C['fin']+83/30
C['cta']=C['fin_end']
CT=W('dante_cta.json');C['cta_v']=C['cta']+0.15;C['end']=C['cta_v']+CT[-1][2]/NT+1.0
subs=[[w[0],w[1]+2.88,w[2]+2.88] for w in W('ella_hook.json')]
subs+=[[w[0],D0+w[1]/TM,D0+w[2]/TM] for w in M]
subs+=[[w[0],C['nose']+w[1]/NT,C['nose']+w[2]/NT] for w in N]
subs+=[[w[0],C['fin']+0.78+w[1],C['fin']+0.78+w[2]] for w in W('ella_final.json')]
subs+=[[w[0],C['cta_v']+w[1]/NT,C['cta_v']+w[2]/NT] for w in CT]
C['subs']=subs;C['tm']=TM;C['nt']=NT
json.dump(C,open('cues3.json','w'),ensure_ascii=False)
print({k:(round(v,2) if isinstance(v,float) else v) for k,v in C.items() if k not in('subs',)})
