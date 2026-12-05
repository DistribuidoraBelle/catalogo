# Bharara Rome · Video 3 · Las romanas
P=[
 dict(k='pf',name='ROME POUR FEMME',word='DONNA',bot='b_pf.png',insp='55805.png',inspn='Valentino Donna Born in Roma',c1='#4A1530',c2='#FF5FA2',notes=['jazmin','rosa','vainilla'],pills=['JAZMÍN','ROSA','VAINILLA'],sticker=['GUSTA A','TODAS'],
  e='Si buscás elegancia, es este.',p='Rome Pour Femme:',n='jazmín, rosa y vainilla.',q='Floral, cremoso, femenino de verdad.',m='Gusta a todas.',i='Inspirado en Valentino Donna Born in Roma.',emo='Elegancia pura'),
 dict(k='xf',name='ROME EXTRADOSE',word='EXTRA',bot='b_xf.png',insp='101384.png',inspn='Valentino Donna Born in Roma Extradose',c1='#3A0A10',c2='#E5283C',notes=['ciruela','coco','tonka'],pills=['CIRUELA','COCO','TONKA'],sticker=['DURA TODO','EL DÍA'],
  e='Para que te recuerden.',p='Rome Extradose Pour Femme:',n='ciruela, coco y haba tonka.',q='El mismo encanto, al máximo.',m='Dura todo el día.',i='Inspirado en Valentino Donna Born in Roma Extradose.',emo='Para que te recuerden'),
 dict(k='vf',name='ROME IVORY',word='IVORY',bot='b_vf.png',insp='113442.png',inspn='Valentino Donna Born in Roma Ivory',c1='#CFC3A8',c2='#FFF8EA',notes=['mandarina','neroli','sandalo'],pills=['MANDARINA','AZAHAR','SÁNDALO'],sticker=['PURA','ELEGANCIA'],
  e='Luminosa y suave como la seda.',p='Rome Ivory Pour Femme:',n='mandarina, azahar y sándalo.',q='Delicado, pero imposible de ignorar.',m='Pura elegancia.',i='Inspirado en Valentino Donna Born in Roma Ivory.',emo='Suave como la seda'),
 dict(k='mf',name='ROME MELANCHOLIA',word='MELANCHOLIA',bot='b_mf.png',insp='120985.png',inspn='Valentino Donna Born in Roma Purple Melancholia',c1='#2A1240',c2='#C084FC',notes=['caramelo','violeta','ambargris'],pills=['CARAMELO','VIOLETA','ÁMBAR GRIS'],sticker=['LA','NOVEDAD'],
  e='Dulce como un recuerdo lindo.',p='Rome Melancholia Pour Femme:',n='caramelo, violeta y ámbar gris.',q='Envolvente, distinto, adictivo.',m='La novedad de la línea.',i='Inspirado en Valentino Donna Born in Roma Purple Melancholia.',emo='Dulce como un recuerdo'),
 dict(k='bo',name='ROME LA BOMBA',word='BOMBA',bot='b_bo.png',insp='105931.png',inspn='Carolina Herrera La Bomba',c1='#4A0E1E',c2='#FF6B81',notes=['limon','peonia','pachuli'],pills=['CÍTRICOS','PEONÍA','PACHULÍ'],sticker=['PARA SALIR','CON TODO'],ih=680,
  e='Explosiva, como su nombre.',p='Rome La Bomba:',n='notas cítricas, peonía y pachulí.',q='Frutal, floral, divertida.',m='Para salir con todo.',i='Inspirada en La Bomba, de Carolina Herrera.',emo='Explosiva'),
 dict(k='yy',name='ROME YUM YUM',word='YUM YUM',bot='b_yy.png',insp='99254.png',inspn='Kayali Yum Boujee Marshmallow',c1='#6B4A2E',c2='#F5D6A8',notes=['coco','vainilla','caramelo'],pills=['COCO','VAINILLA','CARAMELO'],sticker=['LA MÁS','GOLOSA'],ih=640,
  e='Para las más golosas.',p='Rome Yum Yum:',n='coco, vainilla y caramelo.',q='Dulce como un postre.',m='Imposible no olerte.',i='Inspirado en Yum Boujee Marshmallow, de Kayali.',emo='Para las más golosas'),
 dict(k='pa',name='ROME PARADOX',word='PARADOX',bot='b_pa.png',insp='75668.png',inspn='Prada Paradoxe',c1='#3D2426',c2='#F2B8B0',notes=['pera','neroli','ambar'],pills=['PERA','AZAHAR','ÁMBAR'],sticker=['IDEAL PARA','REGALAR'],ih=470,ixo=30,
  e='Delicada y poderosa a la vez.',p='Rome Paradox:',n='pera, azahar y ámbar.',q='Moderna, limpia, sofisticada.',m='Ideal para regalar.',i='Inspirada en Paradoxe, de Prada.',emo='Delicada y poderosa'),
]
INTRO=['Y Roma también es mujer.','Estas son las romanas de Bharara.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes de la serie, o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
RIBBON='PARTE 3 · LAS ROMANAS'
TTS_FIX=[('Rome ','Rom '),('Pour Femme','Pur Fam'),('distribuidorabelle.com','distribuidora Bel, punto com'),('Bharara','Barara')]
def segs():
    F=[('intro',INTRO[0]),('intro2',INTRO[1])]
    for x in P:
        for f in 'epnqmi': F.append((x['k']+'_'+f,x[f]))
    F+=[('out',OUT[0]),('fol',OUT[1]),('end',OUT[2])]
    return F
def tts():
    t=' '.join(s for _,s in segs())
    for a,b in TTS_FIX: t=t.replace(a,b)
    return t
