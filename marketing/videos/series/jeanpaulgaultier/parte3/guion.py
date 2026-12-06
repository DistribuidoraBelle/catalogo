# JPG · Parte 3 · Scandal Pour Homme  (notas: página oficial JPG + Fragrantica, verificadas 2026-12-05)
P=[
 dict(k='sh',name='SCANDAL POUR HOMME',word='CAMPEÓN',bot='j68074.png',bg='ring',notes=['caramelo','tonka','mandarina'],pills=['CARAMELO','TONKA','MANDARINA'],dato=['2021','EL REY DEL RING'],hero='caramelo',herof='caramelo_1.png',heron='CARAMELO',ideal=['CITAS','NOCHE'],occ=['citas','noche'],emo='Te van a preguntar qué tenés puesto',
  e='Si querés que te pregunten qué tenés puesto, es este.',p='Scandal Pour Homme:',n='caramelo, haba tonka y mandarina.',q='En 2021, Gaultier lo coronó rey del ring: corona dorada y cinturón de campeón.',i='Su nota estrella: el caramelo. Ideal para citas y salidas de noche.'),
 dict(k='sp',name='SCANDAL LE PARFUM',word='ELEGANCIA',bot='j74915.png',bg='negro',notes=['geranio','tonka','sandalo'],pills=['GERANIO','TONKA','SÁNDALO'],dato=['2022','DE NEGRO Y ORO'],hero='geranio',heron='GERANIO',ideal=['EVENTOS','OFICINA'],occ=['eventos','oficina'],emo='Más elegante, menos dulce',
  e='Más elegante y menos dulce.',p='Scandal Pour Homme Le Parfum:',n='geranio, haba tonka y sándalo.',q='Un año después, el campeón se vistió de negro: más intenso y más elegante.',i='Su nota estrella: el geranio. Ideal para un evento o la oficina.'),
 dict(k='sa',name='SCANDAL ABSOLU',word='ABSOLU',bot='j91053.png',bg='oro',notes=['ciruela','castana','sandalo'],pills=['CIRUELA','CASTAÑA','SÁNDALO'],dato=['2024','CAMPEÓN DE ORO'],hero='castana',heron='CASTAÑA',ideal=['NOCHE','INVIERNO'],occ=['noche','invierno'],emo='Cálido, dulce y atrevido',
  e='Cálido, dulce y atrevido.',p='Scandal Pour Homme Absolu:',n='ciruela mirabel, castaña y sándalo.',q='En 2024, el campeón se bañó en oro: frasco dorado y un aroma de maderas dulces.',i='Su nota estrella: la castaña. Ideal para la noche y el invierno.'),
 dict(k='si',name='SCANDAL INTENSE',word='INTENSE',bot='j102884.png',bg='azul',notes=['salvia','cuero','vetiver'],pills=['SALVIA','CUERO','VETIVER'],dato=['2025','AZUL NOCHE'],hero='cuero',heron='CUERO',ideal=['OFICINA','NOCHE'],occ=['oficina','noche'],emo='Serio, con presencia',
  e='Serio, con presencia.',p='Scandal Pour Homme Intense:',n='salvia, cuero y vetiver.',q='En 2025 llegó vestido de azul noche, con el vidrio rayado como un traje.',i='Su nota estrella: el cuero. Ideal para la oficina y la noche.'),
 dict(k='se',name='SCANDAL ELIXIR',word='ELIXIR',bot='j121453.png',bg='cereza',notes=['cereza','pachuli','tonka'],pills=['CEREZA NEGRA','PACHULÍ','TONKA'],dato=['2026','LA NOVEDAD'],hero='cereza',heron='CEREZA NEGRA',ideal=['CITAS','NOCHE'],occ=['citas','noche'],emo='El más seductor de todos',
  e='El más seductor de todos.',p='Scandal Pour Homme Elixir:',n='cereza negra, pachulí y haba tonka.',q='La novedad de 2026: el frasco pasa del ámbar al blanco, como un elixir.',i='Su nota estrella: la cereza negra. Ideal para citas y para la noche.'),
]
INTRO=['Jean Paul Gaultier, parte tres. Su familia más atrevida se llama, justamente…','Scandal.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
TTS_FIX=[('Jean Paul Gaultier','Yan Pol Goltié'),('Gaultier','Goltié'),('Scandal Pour Homme','Escándal Pur Om'),('Scandal.','Escándal.'),('Le Parfum','Le Parfán'),('Absolu','Absolú'),('distribuidorabelle.com','distribuidora Bel, punto com')]
def segs():
    F=[('intro',INTRO[0]),('intro2',INTRO[1])]
    for x in P:
        for f in 'epnqi': F.append((x['k']+'_'+f,x[f]))
    F+=[('out',OUT[0]),('fol',OUT[1]),('end',OUT[2])]
    return F
def tts():
    t=' '.join(s for _,s in segs())
    for a,b in TTS_FIX: t=t.replace(a,b)
    return t
