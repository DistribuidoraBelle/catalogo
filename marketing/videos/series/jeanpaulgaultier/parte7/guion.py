# JPG · Parte 7 · Les Ateliers Gaultier + Gaultier² (notas: página oficial JPG + Fragrantica, verificadas 2026-12-06)
P=[
 dict(k='at',name='AMBRE TATOUAGE',word='TATUAJE',bot='j133741.png',bg='ambar',notes=['higo','ambar','benjui'],pills=['HIGO CONFITADO','ÁMBAR','BENJUÍ'],dato=['LES ATELIERS','EL TATUAJE'],hero='higo',heron='HIGO CONFITADO',ideal=['NOCHE','INVIERNO'],occ=['noche','invierno'],emo='Cálido y envolvente',
  e='Cálido y envolvente.',p='Ambre Tatouage:',n='higo confitado, ámbar y benjuí.',q='Lleva el nombre de los tatuajes, un clásico de las pasarelas de Gaultier.',i='Su nota estrella: el higo confitado. Ideal para la noche y el invierno.'),
 dict(k='mt',name='MUSC TERRIBLE',word='TERRIBLE',bot='j133744.png',bg='negro',notes=['almizcle','pimientarosa','vainilla'],pills=['ALMIZCLE','PIMIENTA ROSA','VAINILLA'],dato=['DESFILE 2011','EL ALMIZCLE TOTAL'],hero='almizcle',heron='ALMIZCLE',ideal=['CITAS','NOCHE'],occ=['citas','noche'],emo='Adictivo de verdad',
  e='Adictivo de verdad.',p='Musc Terrible:',n='almizcle, pimienta rosa y vainilla.',q='Nació de una pieza icónica del desfile de 2011.',i='Su nota estrella: el almizcle. Ideal para citas y para la noche.'),
 dict(k='fo',name='FRENCH OUD',word='OUD',bot='j133745.png',bg='piton',notes=['naranja','neroli','oud'],pills=['NARANJA AMARGA','AZAHAR','OUD'],dato=['1999','EL LOOK PITÓN'],hero='oud',heron='OUD',ideal=['EVENTOS','NOCHE'],occ=['eventos','noche'],emo='Puro carácter',
  e='Puro carácter.',p='French Oud:',n='naranja amarga, azahar y oud.',q='Lo inspira el famoso look de pitón del invierno de 1999.',i='Su nota estrella: el oud. Ideal para eventos y para la noche.'),
 dict(k='rp',name='ROSE PALACE',word='PALACE',bot='j133746.png',bg='rosa',notes=['rosa','sesamo','vetiver'],pills=['ROSA','SÉSAMO NEGRO','VETIVER'],dato=['LES ATELIERS','LA ROSA DE PALACIO'],hero='rosa',heron='ROSA DAMASCENA',ideal=['EVENTOS','CITAS'],occ=['eventos','citas'],emo='Una rosa distinta a todas',
  e='Una rosa distinta a todas.',p='Rose Palace:',n='rosa damascena, sésamo negro y vetiver.',q='Una rosa de palacio, cremosa y amaderada, para él o para ella.',i='Su nota estrella: la rosa damascena. Ideal para eventos y citas.'),
 dict(k='cu',name='CUIR 1976',word='1976',bot='j133748.png',bg='cuero',notes=['neroli','castana','cuero'],pills=['AZAHAR','CASTAÑA','CUERO'],dato=['1976','LA CAMPERA DE CUERO'],hero='cuero',heron='CUERO',ideal=['NOCHE','SALIDAS'],occ=['noche','salidas'],emo='Rebelde como sus comienzos',
  e='Rebelde como sus comienzos.',p='Cuir 1976:',n='azahar, castaña confitada y cuero.',q='Un homenaje a 1976, el año en que Gaultier arrancó solo, con su campera de cuero.',i='Su nota estrella: el cuero. Ideal para la noche y para salir.'),
 dict(k='sp',name='SANTAL PANAME',word='PARÍS',bot='j133751.png',bg='verde',notes=['mora','violeta','sandalo'],pills=['MORA','HOJA DE VIOLETA','SÁNDALO'],dato=['DESFILE 2012','LA SILUETA DORADA'],hero='sandalo',heron='SÁNDALO',ideal=['DÍA A DÍA','OFICINA'],occ=['dia','oficina'],emo='Elegante todos los días',
  e='Elegante todos los días.',p='Santal Paname:',n='mora, hoja de violeta y sándalo.',q='Paname es como los parisinos le dicen a París: lo inspira una silueta dorada de 2012.',i='Su nota estrella: el sándalo. Ideal para el día a día y la oficina.'),
 dict(k='g2',name='GAULTIER²',word='COMPARTIR',bot='j76519.png',bg='naranja',notes=['almizcle','vainilla','ambar'],pills=['ALMIZCLE','VAINILLA','ÁMBAR'],dato=['2022','VOLVIÓ POR VOTACIÓN'],hero='vainilla',heron='VAINILLA',ideal=['CITAS','NOCHE'],occ=['citas','noche'],emo='Para compartir',
  e='Y un clásico para compartir.',p='Gaultier al cuadrado:',n='almizcle, vainilla y ámbar.',q='Nació en 2005 y en 2022 volvió porque lo eligieron los fans en una votación.',i='Su nota estrella: la vainilla. Ideal para citas y para la noche.'),
]
INTRO=['Jean Paul Gaultier, parte siete. Para cerrar, lo más exclusivo de la casa:','Les Ateliers Gaultier.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
TTS_FIX=[('Jean Paul Gaultier','Yan Pol Goltié'),('Les Ateliers Gaultier','Lesatelié Goltié'),('Gaultier al cuadrado','Goltié al cuadrado'),('Gaultier','Goltié'),('Ambre Tatouage','Ambr Tatuásh'),('Musc Terrible','Musc Terríbl'),('French Oud','French Ud'),('Rose Palace','Ros Palás'),('Cuir 1976','Cuír mil novecientos setenta y seis'),('Santal Paname','Santál Panám'),('Paname','Panám'),('distribuidorabelle.com','distribuidora Bel, punto com')]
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
