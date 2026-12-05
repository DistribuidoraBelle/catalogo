# Bharara Rome · Video 2 · Los nuevos de Roma
P=[
 dict(k='ms',name='ROME MY SPIRIT',word='SPIRIT',bot='b_ms.png',insp='84094.png',inspn='Yves Saint Laurent MYSLF',c1='#14324A',c2='#7FC8F8',notes=['bergamota','jengibre','cedro'],pills=['BERGAMOTA','JENGIBRE','CEDRO'],sticker=['IDEAL PARA','LA OFICINA'],
  e='Si buscás frescura con personalidad, es este.',p='Rome My Spirit:',n='bergamota, jengibre y cedro.',q='Limpio, moderno, para todos los días.',m='Ideal para la oficina.',i='Inspirado en MYSLF, de Yves Saint Laurent.',emo='Frescura con personalidad'),
 dict(k='el',name='ROME ELIXIR',word='ELIXIR',bot='b_el.png',insp='78575.png',inspn='Paco Rabanne Invictus Victory Elixir',c1='#0B1A3A',c2='#3D7BFF',notes=['cardamomo','incienso','vainilla'],pills=['CARDAMOMO','INCIENSO','VAINILLA'],sticker=['GANADOR','DE NOCHE'],ih=690,
  e='Para ganar la noche.',p='Rome Elixir:',n='cardamomo, incienso y vainilla.',q='Intenso, dulce, especiado.',m='El que se queda en la ropa al otro día.',i='Inspirado en Invictus Victory Elixir, de Paco Rabanne.',emo='Para ganar la noche'),
 dict(k='im',name='ROME IMAGINE',word='IMAGINE',bot='b_im.png',insp='67370.png',inspn='Louis Vuitton Imagination',c1='#0E3B44',c2='#8EE3EF',notes=['naranja','te','ambargris'],pills=['NARANJA','TÉ NEGRO','ÁMBAR GRIS'],sticker=['HUELE','A CARO'],
  e='Olor a lujo, sin pagar el lujo.',p='Rome Imagine:',n='naranja, té negro y ámbar gris.',q='Fresco, distinguido, de esos que se notan caros.',m='Y es unisex.',i='Inspirado en Imagination, de Louis Vuitton.',emo='Olor a lujo'),
 dict(k='lu',name='ROME LUCKY',word='LUCKY',bot='b_lu.png',insp='48903.png',inspn='Paco Rabanne 1 Million Lucky',c1='#3A2A0A',c2='#F2C860',notes=['avellana','ciruela','miel'],pills=['AVELLANA','CIRUELA','MIEL'],sticker=['DULCE Y','ADICTIVO'],
  e='Te va a cambiar la suerte.',p='Rome Lucky:',n='avellana, ciruela y miel.',q='Dulce, cálido, adictivo.',m='Para salir y que te miren.',i='Inspirado en 1 Million Lucky, de Paco Rabanne.',emo='Te cambia la suerte'),
 dict(k='fa',name='ROME FANTASMAGORY',word='FANTASMA',bot='b_fa.png',insp='116625.png',inspn='Louis Vuitton Fantasmagory',c1='#3D3A08',c2='#F4E04D',notes=['anis','praline','vainilla'],pills=['ANÍS','ALMENDRA','VAINILLA'],sticker=['NO HUELE','A NADIE'],
  e='Misterioso desde el primer segundo.',p='Rome Fantasmagory:',n='anís, almendra y vainilla.',q='Goloso, especiado, unisex.',m='Para los que no quieren oler como todos.',i='Inspirado en Fantasmagory, de Louis Vuitton, con ese aire al Hypnotic Poison de Dior.',emo='Misterioso'),
]
INTRO=['Roma no se terminó en Valentino.','Estos son los nuevos de la colección Rome.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes de la serie, o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
RIBBON='PARTE 2 · LOS NUEVOS DE ROMA'
TTS_FIX=[('Rome ','Rom '),('Rome.','Rom.'),('MYSLF','Máiself'),('distribuidorabelle.com','distribuidora Bel, punto com')]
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
