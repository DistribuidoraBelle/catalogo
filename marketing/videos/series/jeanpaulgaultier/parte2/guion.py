# JPG · Parte 2 · Le Beau
P=[
 dict(k='lb',name='LE BEAU',word='EDÉN',bot='j55785.png',bg='eden',notes=['coco','bergamota','tonka'],pills=['COCO','BERGAMOTA','TONKA'],dato=['2019','EL ADÁN DEL EDÉN'],hero='coco',heron='COCO',ideal=['VERANO','DÍA A DÍA'],occ=['verano','dia'],emo='Olor a verano todo el año',
  e='Si buscás olor a verano todo el año, es este.',p='Le Beau:',n='coco, bergamota y haba tonka.',q='En 2019, Gaultier se inspiró en el Jardín del Edén: un Adán con una hoja de higuera dorada.',i='Su nota estrella: el coco. Ideal para el verano y el día a día.'),
 dict(k='bp',name='LE BEAU LE PARFUM',word='TENTACIÓN',bot='j72158.png',bg='nochetrop',notes=['anana','jengibre','coco'],pills=['ANANÁ','JENGIBRE','COCO'],dato=['2022','EL EDÉN DE NOCHE'],hero='coco',heron='COCO',ideal=['CITAS','NOCHE'],occ=['citas','noche'],emo='Más tentador que nunca',
  e='Más tentador que nunca.',p='Le Beau Le Parfum:',n='ananá, jengibre y coco.',q='El mismo Adán, pero de noche: el vidrio se oscurece y el perfume se pone más intenso.',i='Su nota estrella: el coco. Ideal para citas y para la noche.'),
 dict(k='pg',name='PARADISE GARDEN',word='PARAÍSO',bot='j88836.png',bg='jardin',notes=['coco','higo','sandalo'],pills=['AGUA DE COCO','HIGO','SÁNDALO'],dato=['2023','LA HOJA BORDADA'],hero='higo',heron='HIGO VERDE',ideal=['VERANO','GIMNASIO'],occ=['verano','gimnasio'],emo='Fresco a morir',
  e='Fresco a morir.',p='Paradise Garden:',n='agua de coco, higo verde y sándalo.',q='El jardín siguió creciendo: ahora la hoja viene bordada, como un parche de tela.',i='Su nota estrella: el higo verde. Ideal para el verano y el gimnasio.'),
 dict(k='nc',name='LE BEAU NARCISSE',word='NARCISO',bot='j122215.png',bg='narciso',notes=['bergamota','almizcle','tonka'],pills=['BERGAMOTA','ALMIZCLE','TONKA'],dato=['2026','LA NOVEDAD'],hero='tonka',heron='HABA TONKA',ideal=['DÍA A DÍA','CITAS'],occ=['dia','citas'],emo='Una caricia en la piel',
  e='Una caricia en la piel.',p='Le Beau Narcisse:',n='bergamota, almizcle y haba tonka.',q='La novedad de 2026: un Adán enamorado de sí mismo, como Narciso frente al agua.',i='Su nota estrella: el haba tonka. Ideal para el día a día y las citas.'),
]
INTRO=['Jean Paul Gaultier, parte dos. Si Le Male es el marinero…','Le Beau es el paraíso.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
TTS_FIX=[('Jean Paul Gaultier','Yan Pol Goltié'),('Gaultier','Goltié'),('Le Male','Le Mal'),('Le Beau','Le Bó'),('Narcisse','Narsís'),('Paradise Garden','Páradais Garden'),('Le Parfum','Le Parfán'),('distribuidorabelle.com','distribuidora Bel, punto com')]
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
