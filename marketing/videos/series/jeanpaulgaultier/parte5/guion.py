# JPG · Parte 5 · Classique y La Belle (notas: página oficial JPG + Fragrantica, verificadas 2026-12-06)
P=[
 dict(k='cl',name='CLASSIQUE',word='CORSET',bot='j427.png',bg='satin',notes=['neroli','jengibre','vainilla'],pills=['AZAHAR','JENGIBRE','VAINILLA'],dato=['1993','EL CORSET'],hero='neroli',heron='AZAHAR',ideal=['DÍA A DÍA','OFICINA'],occ=['dia','oficina'],emo='Un clásico que enamora',
  e='Un clásico que enamora.',p='Classique:',n='azahar, jengibre y vainilla.',q='En 1993, Gaultier vistió el frasco con un corset: así empezó su historia femenina.',i='Su nota estrella: el azahar. Ideal para el día a día y la oficina.'),
 dict(k='ce',name='CLASSIQUE EDP',word='ELEGANCIA',bot='j8304.png',bg='encaje',notes=['mandarina','orquidea','vainilla'],pills=['MANDARINA','ORQUÍDEA','VAINILLA'],dato=['EAU DE PARFUM','VESTIDO DE ENCAJE'],hero='orquidea',heron='ORQUÍDEA',ideal=['EVENTOS','NOCHE'],occ=['eventos','noche'],emo='Más envolvente',
  e='Más envolvente.',p='Classique Eau de Parfum:',n='mandarina, orquídea y vainilla bourbon.',q='La versión más intensa del corset, vestida de encaje.',i='Su nota estrella: la orquídea. Ideal para eventos y para la noche.'),
 dict(k='md',name='MA DAME',word='MA DAME',bot='j97600.png',bg='fucsia',notes=['naranja','rosa','almizcle'],pills=['NARANJA','ROSA','ALMIZCLE'],dato=['2024','VOLVIÓ DEL ARCHIVO'],hero='rosa',heron='ROSA',ideal=['DÍA A DÍA','SALIDAS'],occ=['dia','salidas'],emo='Fresca y rebelde',
  e='Fresca y rebelde.',p='Ma Dame:',n='naranja, rosa y almizcle.',q='Nació en 2008 y en 2024 volvió del archivo, vestida de fucsia.',i='Su nota estrella: la rosa. Ideal para el día a día y para salir.'),
 dict(k='lb',name='LA BELLE',word='EVA',bot='j55786.png',bg='eden',notes=['pera','bergamota','vainilla'],pills=['PERA','BERGAMOTA','VAINILLA'],dato=['2019','LA EVA DEL PARAÍSO'],hero='pera',heron='PERA',ideal=['DÍA A DÍA','CITAS'],occ=['dia','citas'],emo='La tentación del paraíso',
  e='La tentación del paraíso.',p='La Belle:',n='pera, bergamota y vainilla.',q='En 2019 llegó la pareja de Le Beau: la Eva del Jardín del Edén.',i='Su nota estrella: la pera. Ideal para el día a día y las citas.'),
 dict(k='lp',name='LA BELLE LE PARFUM',word='TENTACIÓN',bot='j65175.png',bg='nochero',notes=['pera','tonka','vainilla'],pills=['PERA','TONKA','VAINILLA'],dato=['2021','EVA DE NOCHE'],hero='tonka',heron='HABA TONKA',ideal=['CITAS','NOCHE'],occ=['citas','noche'],emo='Dulce y seductora',
  e='Dulce y seductora.',p='La Belle Le Parfum:',n='pera, haba tonka y vainilla.',q='La misma Eva, pero de noche: el vidrio se oscurece y se vuelve más intensa.',i='Su nota estrella: el haba tonka. Ideal para citas y para la noche.'),
 dict(k='pg',name='LA BELLE PARADISE GARDEN',word='PARAÍSO',bot='j88873.png',bg='agua',notes=['loto','iris','vainilla'],pills=['LOTO AZUL','IRIS','VAINILLA'],dato=['2024','LAS FLORES BORDADAS'],hero='loto',heron='LOTO AZUL',ideal=['VERANO','DÍA A DÍA'],occ=['verano','dia'],emo='Fresca como el agua',
  e='Fresca como el agua.',p='La Belle Paradise Garden:',n='loto azul, iris y vainilla.',q='El jardín se llenó de flores bordadas, igual que el de Le Beau.',i='Su nota estrella: el loto azul. Ideal para el verano y el día a día.'),
 dict(k='ro',name='LA BELLE ROSEA',word='ROSEA',bot='j122214.png',bg='rosea',notes=['marino','peonia','vainilla'],pills=['ACUÁTICO','PEONÍA','VAINILLA'],dato=['2026','LA NOVEDAD'],hero='peonia',heron='PEONÍA',ideal=['DÍA A DÍA','CITAS'],occ=['dia','citas'],emo='Femenina como una joya',
  e='Femenina como una joya.',p='La Belle Rosea:',n='notas acuáticas, peonía y vainilla.',q='La novedad de 2026: una Eva rosa, con un cinturón de rosas doradas.',i='Su nota estrella: la peonía. Ideal para el día a día y las citas.'),
]
INTRO=['Jean Paul Gaultier, parte cinco. Las mujeres de Gaultier:','de Classique a La Belle.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
TTS_FIX=[('Jean Paul Gaultier','Yan Pol Goltié'),('Gaultier','Goltié'),('Classique Eau de Parfum','Clasic O de Parfán'),('Classique','Clasic'),('Ma Dame','Ma Dam'),('La Belle','La Bel'),('Le Beau','Le Bó'),('Le Parfum','Le Parfán'),('Paradise Garden','Páradais Garden'),('Rosea','Rósea'),('distribuidorabelle.com','distribuidora Bel, punto com')]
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
