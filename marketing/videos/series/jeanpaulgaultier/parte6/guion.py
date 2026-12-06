# JPG · Parte 6 · Divine y La Favorite (notas: página oficial JPG + Fragrantica + tiendas, verificadas 2026-12-06)
P=[
 dict(k='dv',name='GAULTIER DIVINE',word='DIOSA',bot='j83889.png',bg='mar',notes=['sal','lirio','merengue'],pills=['SAL MARINA','LIRIO','MERENGUE'],dato=['2023','EL CORSET DORADO'],hero='lirio',heron='LIRIO',ideal=['VERANO','DÍA A DÍA'],occ=['verano','dia'],emo='Una diosa a la orilla del mar',
  e='Una diosa a la orilla del mar.',p='Gaultier Divine:',n='sal marina, lirio y merengue.',q='En 2023, Gaultier le puso al frasco su famoso corset dorado de conos.',i='Su nota estrella: el lirio. Ideal para el verano y el día a día.'),
 dict(k='dl',name='DIVINE LE PARFUM',word='DORADA',bot='j93887.png',bg='oro',notes=['lirio','frangipani','benjui'],pills=['LIRIO','FRANGIPANI','BENJUÍ'],dato=['2024','TODA DE ORO'],hero='frangipani',heron='FRANGIPANI',ideal=['EVENTOS','NOCHE'],occ=['eventos','noche'],emo='Brillante y sofisticada',
  e='Brillante y sofisticada.',p='Divine Le Parfum:',n='lirio, frangipani y benjuí.',q='En 2024 se vistió toda de oro, más intensa y más cálida.',i='Su nota estrella: el frangipani. Ideal para eventos y para la noche.'),
 dict(k='de',name='DIVINE ELIXIR',word='ELIXIR',bot='j106574.png',bg='ambar',notes=['sal','nardo','tonka'],pills=['SAL','NARDO','TONKA'],dato=['2025','LA MÁS SENSUAL'],hero='nardo',heron='NARDO',ideal=['CITAS','NOCHE'],occ=['citas','noche'],emo='Sensual al máximo',
  e='Sensual al máximo.',p='Divine Elixir:',n='notas saladas, nardo y haba tonka.',q='En 2025 llegó el elixir: el vidrio se oscurece y la flor se vuelve más cremosa.',i='Su nota estrella: el nardo. Ideal para citas y para la noche.'),
 dict(k='dc',name='DIVINE COUTURE',word='COUTURE',bot='j120379.png',bg='frutal',notes=['frambuesa','merengue','benjui'],pills=['FRAMBUESA','MERENGUE','BENJUÍ'],dato=['2026','ALTA COSTURA'],hero='frambuesa',heron='FRAMBUESA',ideal=['CITAS','DÍA A DÍA'],occ=['citas','dia'],emo='Dulce y frutal',
  e='Dulce y frutal.',p='Divine Couture:',n='frambuesa, merengue y benjuí.',q='En 2026 el corset se volvió de alta costura, en rosa y dorado.',i='Su nota estrella: la frambuesa. Ideal para citas y para el día a día.'),
 dict(k='fv',name='LA FAVORITE',word='FAVORITA',bot='j137522.png',bg='noche',notes=['damanoche','benjui','tonka'],pills=['DAMA DE NOCHE','BENJUÍ','TONKA'],dato=['2026','LA GRAN APUESTA'],hero='damanoche',heron='DAMA DE NOCHE',ideal=['EVENTOS','NOCHE'],occ=['eventos','noche'],emo='La reina de la noche',
  e='La reina de la noche.',p='La Favorite:',n='dama de noche, benjuí y haba tonka.',q='La gran apuesta de 2026: su primer gran perfume de mujer en diez años, con una diva de vestido negro sobre un pedestal.',i='Su nota estrella: la dama de noche. Ideal para eventos y para la noche.'),
]
INTRO=['Jean Paul Gaultier, parte seis. Las diosas de Gaultier:','Divine y La Favorite.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
TTS_FIX=[('Jean Paul Gaultier','Yan Pol Goltié'),('Gaultier Divine','Goltié Diváin'),('Gaultier','Goltié'),('Divine','Diváin'),('Le Parfum','Le Parfán'),('Couture','Cutúr'),('La Favorite','La Favorít'),('distribuidorabelle.com','distribuidora Bel, punto com')]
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
