# JPG · Parte 4 · Scandal (ella)  (notas: página oficial JPG + Fragrantica + tiendas, verificadas 2026-12-06)
P=[
 dict(k='sc',name='SCANDAL',word='ATREVIDA',bot='j45651.png',bg='rosa',notes=['miel','gardenia','pachuli'],pills=['MIEL','GARDENIA','PACHULÍ'],dato=['2017','PIERNAS AL AIRE'],hero='miel',heron='MIEL',ideal=['NOCHE','CITAS'],occ=['noche','citas'],emo='Para dar que hablar',
  e='Si querés dar que hablar, es este.',p='Scandal:',n='miel, gardenia y pachulí.',q='En 2017, Gaultier le puso unas piernas al aire en la tapa: así nació el escándalo.',i='Su nota estrella: la miel. Ideal para la noche y las citas.'),
 dict(k='lp',name='SCANDAL LE PARFUM',word='PASIÓN',bot='j74914.png',bg='rojo',notes=['jazmin','caramelo','vainilla'],pills=['JAZMÍN','CARAMELO','VAINILLA'],dato=['2022','ROJO PASIÓN'],hero='caramelo',herof='caramelo_0.png',heron='CARAMELO SALADO',ideal=['CITAS','NOCHE'],occ=['citas','noche'],emo='Dulce y seductora',
  e='Dulce y seductora.',p='Scandal Le Parfum:',n='jazmín, caramelo salado y vainilla.',q='En 2022 se vistió de rojo: más intensa y más dulce.',i='Su nota estrella: el caramelo salado. Ideal para una cita o una salida de noche.'),
 dict(k='ab',name='SCANDAL ABSOLU',word='ABSOLU',bot='j91052.png',bg='oro',notes=['higo','nardo','sandalo'],pills=['HIGO NEGRO','NARDO','SÁNDALO'],dato=['2024','VESTIDA DE ORO'],hero='nardo',heron='NARDO',ideal=['EVENTOS','NOCHE'],occ=['eventos','noche'],emo='Intensa y elegante',
  e='Intensa y elegante.',p='Scandal Absolu:',n='higo negro, nardo y sándalo.',q='En 2024 llegó vestida de oro: una flor blanca intensa sobre maderas cremosas.',i='Su nota estrella: el nardo. Ideal para eventos y para la noche.'),
 dict(k='it',name='SCANDAL INTENSE',word='INTENSE',bot='j102883.png',bg='violeta',notes=['cardamomo','ylang','vainilla'],pills=['CARDAMOMO','YLANG-YLANG','VAINILLA'],dato=['2025','VESTIDO VIOLETA'],hero='ylang',heron='YLANG-YLANG',ideal=['NOCHE','CITAS'],occ=['noche','citas'],emo='Cálida y adictiva',
  e='Cálida y adictiva.',p='Scandal Intense:',n='cardamomo, ylang-ylang y vainilla.',q='En 2025 se puso un vestido violeta: especiada, floral y bien cálida.',i='Su nota estrella: el ylang-ylang. Ideal para la noche y las citas.'),
 dict(k='el',name='SCANDAL ELIXIR',word='ELIXIR',bot='j121454.png',bg='ambar',notes=['mora','iris','pachuli'],pills=['MORA','IRIS','PACHULÍ'],dato=['2026','LA NOVEDAD'],hero='mora',heron='MORA',ideal=['EVENTOS','NOCHE'],occ=['eventos','noche'],emo='La más misteriosa',
  e='La más misteriosa de la familia.',p='Scandal Elixir:',n='mora, iris y pachulí.',q='La novedad de 2026: el frasco pasa del ámbar al blanco, igual que el de él.',i='Su nota estrella: la mora. Ideal para eventos y para la noche.'),
]
INTRO=['Jean Paul Gaultier, parte cuatro. Ahora le toca a ella:','Scandal.']
OUT=['¿Con cuál te quedás? Comentalo.','Y si querés ver las otras partes o más series de perfumes, están todas en nuestro perfil: ¡seguinos!','Los encontrás en distribuidorabelle.com']
TTS_FIX=[('Jean Paul Gaultier','Yan Pol Goltié'),('Gaultier','Goltié'),('Scandal','Escándal'),('Le Parfum','Le Parfán'),('Absolu','Absolú'),('ylang-ylang','ílang ílang'),('distribuidorabelle.com','distribuidora Bel, punto com')]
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
