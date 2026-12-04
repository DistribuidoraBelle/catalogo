# Bharara Rome · Video 1 · La familia Born in Roma
P=[
 dict(k='ph',name='ROME POUR HOMME',word='ROMA',bot='b_ph.png',insp='55963.png',inspn='Valentino Uomo Born in Roma',c1='#3A3F45',c2='#9AA3AD',notes=['violeta','jengibre','vetiver'],pills=['VIOLETA','JENGIBRE','VETIVER'],sticker=['🔥 EL QUE MÁS','CUMPLIDOS DA'],
  e='Si buscás el clásico que nunca falla, es este.',p='Rome Pour Homme:',n='hoja de violeta, jengibre y vetiver.',q='Moderno, limpio, con ese toque mineral que engancha.',m='El que más cumplidos te va a dar.',i='Inspirado en Valentino Uomo Born in Roma.',emo='El clásico que nunca falla'),
 dict(k='ex',name='ROME EXTRADOSE',word='EXTRA',bot='b_ex.png',insp='101383.png',inspn='Valentino Uomo Born in Roma Extradose',c1='#120A0C',c2='#C2185B',notes=['pimienta','lavanda','cedro'],pills=['ESPECIAS','LAVANDA','MADERAS'],sticker=['💥 FIJACIÓN','BESTIAL'],
  e='Para los que quieren que se los sienta desde lejos.',p='Rome Extradose:',n='especias, lavanda y maderas.',q='El mismo ADN, pero al máximo.',m='Dura todo el día, y un poco más.',i='Inspirado en Valentino Uomo Born in Roma Extradose.',emo='Que te sientan desde lejos'),
 dict(k='in',name='ROME INTENSE',word='INTENSO',bot='b_in.png',insp='78740.png',inspn='Valentino Uomo Born in Roma Intense',c1='#141A33',c2='#E08A6E',notes=['vainilla','lavanda','vetiver'],pills=['VAINILLA','LAVANDA','VETIVER'],sticker=['🌙 ROMPECUELLOS','DE NOCHE'],
  e='Te van a preguntar qué tenés puesto.',p='Rome Intense:',n='vainilla, lavanda y vetiver.',q='Profundo, dulce, cremoso.',m='Para la noche, para la cita, para dejar huella.',i='Inspirado en Valentino Uomo Born in Roma Intense.',emo='¿Qué tenés puesto?'),
 dict(k='iv',name='ROME IVORY',word='IVORY',bot='b_iv.png',insp='113443.png',inspn='Valentino Uomo Born in Roma Ivory',c1='#CFC3A8',c2='#FFF8EA',notes=['limon','pimienta','ambar'],pills=['LIMÓN','PIMIENTA','ÁMBAR'],sticker=['✨ EL MÁS','VERSÁTIL'],
  e='Elegante sin esfuerzo.',p='Rome Ivory:',n='limón, pimienta negra y ámbar.',q='Fresco arriba, cremoso abajo.',m='Va con todo, de día y de noche.',i='Inspirado en Valentino Uomo Born in Roma Ivory.',emo='Elegante sin esfuerzo'),
 dict(k='me',name='ROME MELANCHOLIA',word='MELANCHOLIA',bot='b_me.png',insp='120986.png',inspn='Valentino Uomo Born in Roma Purple Melancholia',c1='#2A1240',c2='#B678E8',notes=['cardamomo','coco','ambar'],pills=['CARDAMOMO','COCO','ÁMBAR'],sticker=['💜 LA','NOVEDAD'],
  e='Nadie se resiste a este aroma.',p='Rome Melancholia:',n='cardamomo, coco y ámbar.',q='Dulce, tropical, distinto a todo.',m='El nuevo de la familia.',i='Inspirado en Valentino Uomo Born in Roma Purple Melancholia.',emo='Nadie se resiste'),
]
INTRO=['Bharara se fue a Roma… y volvió con una familia entera de perfumes.','Hoy: la de Valentino Born in Roma.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes de la serie, o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Se vienen los nuevos de Roma.','Los encontrás en distribuidorabelle.com']
TTS_FIX=[('Rome ','Rom '),('Pour Homme','Pur Om'),('Uomo','Uómo'),('distribuidorabelle.com','distribuidora Bel, punto com'),('ADN','A De Ene')]
def segs():
    F=[('intro',INTRO[0]),('intro2',INTRO[1])]
    for x in P:
        for f in 'epnqmi': F.append((x['k']+'_'+f,x[f]))
    F+=[('out',OUT[0]),('fol',OUT[1]),('next',OUT[2]),('end',OUT[3])]
    return F
def tts():
    t=' '.join(s for _,s in segs())
    for a,b in TTS_FIX: t=t.replace(a,b)
    return t
if __name__=='__main__': print(tts()); print(len(tts()))
