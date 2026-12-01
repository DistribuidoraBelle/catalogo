import json
SP=1.2
def W(f):
  d=json.load(open(f));return [(w['text'],w['start'],w['end']) for w in d['words'] if w['type']=='word']
TM=1.38;NT=1.26
C={'g_end':126/30}
D0=C['g_end']+0.5;C['d0']=D0
M=W('dante_main4_t.json')
def at(i):return D0+M[i][1]/TM
def find(word,after=0):
  for i,w in enumerate(M):
    x=w[0].lower().strip('.,:¿?¡!')
    if i>=after and x.startswith(word):return i
  raise Exception(word)
fam=[find('caramelo'),find('vainilla'),find('ananá')]
C['fam']=[at(i)-0.1 for i in fam]
pw=['scandal','mandarin','night','stronger','9','khamrah','club','aventus','honor'];pi=[];last=0
for w in pw:
  i=find(w,last);pi.append(i);last=i
C['per']=[at(i)-0.1 for i in pi]
notes=[['caramelo','mandarina','tonka'],['vainilla','canela','café'],['ananá','abedul','limón']]
C['nt']=[[at(find(a,fam[k])) for a in notes[k]] for k in range(3)]
adj=[['dulces','frescas','adictivas'],['cálidas','envolventes','peligrosas'],['frescas','con','inolvidables']]
C['adj']=[[at(find(a,fam[k])) for a in adj[k]] for k in range(3)]
C['main_end']=D0+M[-1][2]/TM
C['cards']=C['main_end']+0.1
C['nose']=C['cards']+0.6
N=W('dante_nose.json');C['nose_end']=C['nose']+N[-1][2]/NT
C['fin']=C['nose_end']-0.15
C['fin_n']=69;C['fin_end']=C['fin']+69/30
C['cta']=C['fin_end'];CT=W('dante_cta.json');C['cta_v']=C['cta']+0.1;C['end']=C['cta_v']+CT[-1][2]/NT+0.8
C['ella_fin_delay']=0.6/SP
subs=[[w[0],(w[1]+2.88)/SP,(w[2]+2.88)/SP] for w in W('ella_hook.json')]
subs+=[[w[0],D0+w[1]/TM,D0+w[2]/TM] for w in M]
subs+=[[w[0],C['nose']+w[1]/NT,C['nose']+w[2]/NT] for w in N]
subs+=[[w[0],C['fin']+(0.6+w[1])/SP,C['fin']+(0.6+w[2])/SP] for w in W('ella_final4.json')]
subs+=[[w[0],C['cta_v']+w[1]/NT,C['cta_v']+w[2]/NT] for w in CT]
C['subs']=subs;C['tm']=TM;C['ntm']=NT
json.dump(C,open('cues4.json','w'),ensure_ascii=False)
print({k:(round(v,2) if isinstance(v,float) else v) for k,v in C.items() if k not in('subs',)})
