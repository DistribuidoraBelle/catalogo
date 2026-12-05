# JPG · Parte 1 · La familia Le Male
P=[
 dict(k='lm',name='LE MALE',word='MARINERO',bot='j430.png',bg='marin',notes=['lavanda','menta','vainilla'],pills=['LAVANDA','MENTA','VAINILLA'],dato=['1995','VESTIDO DE MARINERO'],hero='lavanda',heron='LAVANDA',ideal=['DÍA A DÍA','OFICINA'],occ=['dia','oficina'],emo='Un clásico que nunca pasa de moda',
  e='Si buscás un clásico que nunca pasa de moda, es este.',p='Le Male:',n='lavanda, menta y vainilla.',q='En 1995, Gaultier lo vistió de marinero: un torso con remera rayada, adentro de una lata.',i='Su nota estrella: la lavanda. Ideal para el día a día y la oficina.'),
 dict(k='lp',name='LE MALE LE PARFUM',word='CAPITÁN',bot='j61856.png',bg='capitan',notes=['cardamomo','iris','vainilla'],pills=['CARDAMOMO','IRIS','VAINILLA'],dato=['2020','EL CAPITÁN'],hero='iris',heron='IRIS',ideal=['CITAS','EVENTOS'],occ=['citas','eventos'],emo='Elegante de verdad',
  e='Elegante de verdad.',p='Le Male Le Parfum:',n='cardamomo, iris y vainilla.',q='Acá el marinero se recibió de capitán: uniforme oscuro y detalles dorados.',i='Su nota estrella: el iris. Ideal para citas y eventos.'),
 dict(k='el',name='LE MALE ELIXIR',word='ELIXIR',bot='j81642.png',bg='miel',notes=['miel','tabaco','lavanda'],pills=['MIEL','TABACO','LAVANDA'],dato=['2023','EL MÁS INTENSO'],hero='miel',heron='MIEL',ideal=['NOCHE','CITAS'],occ=['noche','citas'],emo='Para los que llegan y se nota',
  e='Para los que llegan y se nota.',p='Le Male Elixir:',n='miel, tabaco y lavanda.',q='El Le Male más intenso: una bomba para la noche.',i='Su nota estrella: la miel. Ideal para la noche y las citas.'),
 dict(k='ea',name='ELIXIR ABSOLU',word='ABSOLU',bot='j101529.png',bg='terciopelo',notes=['ciruela','tonka','vainilla'],pills=['CIRUELA','TONKA','VAINILLA'],dato=['2025','LUJO PURO'],hero='ciruela',heron='CIRUELA',ideal=['EVENTOS','INVIERNO'],occ=['eventos','invierno'],emo='Lujo puro',
  e='Lujo puro.',p='Le Male Elixir Absolu:',n='ciruela, haba tonka y vainilla.',q='El escalón más alto de la familia.',i='Su nota estrella: la ciruela. Ideal para eventos y noches de invierno.'),
 dict(k='lo',name='LE MALE LOVER',word='LOVER',bot='j89720.png',bg='tatuaje',notes=['pimienta','limon','ambargris'],pills=['PIMIENTA','LIMA','ÁMBAR GRIS'],dato=['TATUADO','EL MÁS JUGUETÓN'],hero='ambargris',heron='ÁMBAR GRIS',ideal=['SALIDAS','CITAS'],occ=['salidas','citas'],emo='Para enamorar',
  e='Para enamorar.',p='Le Male Lover:',n='pimienta, lima y ámbar gris.',q='Viene tatuado: es el más juguetón de la familia.',i='Su nota estrella: el ámbar gris. Ideal para salir y para una cita.'),
 dict(k='um',name='ULTRA MALE',word='ULTRA',bot='j30947.png',bg='neon',notes=['pera','lavanda','vainilla'],pills=['PERA','LAVANDA','VAINILLA'],dato=['2015','EL MÁS DULCE'],hero='pera',heron='PERA',ideal=['BOLICHE','NOCHE'],occ=['boliche','noche'],emo='¿Qué tenés puesto?',
  e='Te van a preguntar qué tenés puesto.',p='Ultra Male:',n='pera, lavanda y vainilla negra.',q='El más dulce y potente de los marineros.',i='Su nota estrella: la pera. Ideal para el boliche y la noche.'),
 dict(k='fd',name='FLEUR DU MÂLE',word='FLEUR',bot='j142131.png',bg='flores',notes=['neroli','bergamota','tonka'],pills=['AZAHAR','BERGAMOTA','TONKA'],dato=['2007','VOLVIÓ DEL ARCHIVO'],hero='neroli',heron='AZAHAR',ideal=['VERANO','DÍA A DÍA'],occ=['verano','dia'],emo='Fresco y distinto',
  e='Fresco y distinto.',p='Fleur du Mâle:',n='azahar, bergamota y haba tonka.',q='Un clásico que volvió del archivo de Gaultier.',i='Su nota estrella: el azahar. Ideal para el verano y el día a día.'),
]
INTRO=['Jean Paul Gaultier: el chico terrible de la moda francesa.','Hoy, la familia Le Male.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
TTS_FIX=[('Jean Paul Gaultier','Yan Pol Goltié'),('Gaultier','Goltié'),('Le Male','Le Mal'),('Fleur du Mâle','Flér du Mal'),('Absolu','Absolú'),('Le Parfum','Le Parfán'),('distribuidorabelle.com','distribuidora Bel, punto com')]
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
