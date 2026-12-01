import json
T=1.15; D0=5.6
d=json.load(open('dante.json'));W=[(w['text'],w['start'],w['end']) for w in d['words'] if w['type']=='word']
def at(i):return D0+W[i][1]/T
def find(word,after=0,ex=False):
  for i,w in enumerate(W):
    x=w[0].lower().strip('.,:¿?¡!')
    if i>=after and (x==word if ex else x.startswith(word)):return i
  raise Exception(word)
i_el1=find('el',0,1);i_el2=find('el',i_el1+3,1);i_el3=find('el',i_el2+3,1);i_ella=find('ella',0,1);i_se2=find('se',i_ella+6,1);i_con=find('con',i_ella,1)
C={'d0':D0,'p1':at(i_el1)-0.15,'p2':at(i_el2)-0.15,'p3':at(i_el3)-0.15,'mesa':at(i_ella)-0.1,'remate':at(i_se2)-0.1,'cta':at(i_con)-0.1}
C['end']=D0+W[-1][2]/T+0.9
def wt(w,after=0):return at(find(w,after))
C['n']=[[wt('canela'),wt('caramelo'),wt('vainilla')],[wt('ananá'),wt('abedul'),wt('ahumado')],[wt('coñac'),wt('toffee'),wt('tonka')]]
C['card']=[wt('dulce')-0.1,wt('presencia')-0.1,wt('cálido')-0.1]
C['olias']=wt('olías')
subs=[[w[0],D0+w[1]/T,D0+w[2]/T] for w in W]
e=json.load(open('ella.json'));subs=[[w['text'],w['start']+2.2,w['end']+2.2] for w in e['words'] if w['type']=='word']+subs
C['subs']=subs
json.dump(C,open('cues.json','w'),ensure_ascii=False)
print({k:(round(v,2) if isinstance(v,float) else v) for k,v in C.items() if k!='subs'})
