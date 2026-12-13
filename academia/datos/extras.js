// Academia Belle · secciones especiales (solo datos; lo dibuja academia/academia.js)
// Formato y reglas de escritura: academia/datos/LEEME.md
// Comprobar: node academia/datos/validar.js academia/datos/extras.js

/* ───────────── Gimnasio de la nariz: 30 ejercicios, de fácil a difícil ───────────── */
window.AC2_GIM = [
  /* Fácil */
  { t: "Aprender a oler", nivel: "Fácil", min: 5,
    mat: "Una especia cualquiera, por ejemplo canela, en una taza.",
    pasos: [
      "Acercá la taza a unos cinco centímetros de la nariz, sin meterla adentro.",
      "Hacé tres inhalaciones cortas y seguidas, como olfatea un perro, en vez de una sola larga.",
      "Alejá la taza, respirá aire normal unos segundos y recién después volvé a oler.",
      "Probá ahora una inhalación larga y profunda, y compará: fijate con cuál de las dos formas sentiste más detalles."
    ],
    que: "La técnica básica: oler corto y con pausas, para no saturar la nariz." },

  { t: "El especiero a ciegas", nivel: "Fácil", min: 10,
    mat: "Cinco especias (canela, clavo de olor, pimienta, nuez moscada, comino), cinco tazas iguales y alguien que te ayude.",
    pasos: [
      "Olé cada especia mirando el nombre y decilo en voz alta dos veces.",
      "Cerrá los ojos y pedí que te las alcancen de a una, en otro orden.",
      "Nombrá cada una antes de abrir los ojos y anotá cuántas acertaste.",
      "Repetilo al día siguiente: lo normal es mejorar bastante en el segundo intento."
    ],
    que: "Reconocer un olor y ponerle nombre sin la ayuda de la vista." },

  { t: "Limón contra naranja", nivel: "Fácil", min: 5,
    mat: "Un limón, una naranja y, si tenés, una mandarina o un pomelo.",
    pasos: [
      "Raspá apenas la cáscara de cada fruta con la uña: ahí está el aceite que huele.",
      "Olé primero el limón y después la naranja. Buscá cuál es más ácido y cuál más dulce.",
      "Sumá la mandarina o el pomelo y ordenalos del más dulce al más amargo.",
      "Con los ojos cerrados, pedí que te acerquen uno y adiviná cuál es."
    ],
    que: "Distinguir entre notas cítricas, las que abren la mayoría de los perfumes." },

  { t: "El café en tres momentos", nivel: "Fácil", min: 10,
    mat: "Café molido o en grano y lo necesario para prepararte una taza.",
    pasos: [
      "Olé el café seco, apenas abrís el paquete, y anotá dos palabras.",
      "Preparalo y olé la taza humeante: buscá qué apareció que antes no estaba.",
      "Dejá la taza diez minutos y olela tibia. Anotá qué se perdió.",
      "Compará las tres anotaciones: es la misma materia con tres caras distintas."
    ],
    que: "Notar cómo la temperatura y el tiempo cambian un mismo olor." },

  { t: "Cuatro saquitos de té", nivel: "Fácil", min: 10,
    mat: "Saquitos de té negro, té verde, manzanilla y menta, o los que tengas, y cuatro tazas.",
    pasos: [
      "Olé los cuatro saquitos secos y buscá en qué se parecen.",
      "Poné cada uno en una taza con agua caliente y esperá dos minutos.",
      "Olé de nuevo: fijate cuál cambió más entre seco y mojado.",
      "Elegí una palabra para cada uno: herbal, ahumado, dulce, fresco, floral."
    ],
    que: "Diferenciar olores suaves y parecidos, y empezar a usar palabras de perfumería." },

  { t: "Hierbas entre los dedos", nivel: "Fácil", min: 5,
    mat: "Hojas frescas de dos o tres hierbas: albahaca, menta, romero, laurel u orégano.",
    pasos: [
      "Olé una hoja entera, sin tocarla demasiado.",
      "Frotala entre los dedos y volvé a oler: al romperla liberaste el aceite que guarda la hoja.",
      "Hacé lo mismo con las otras hierbas y buscá cuál es más fresca y cuál más cálida.",
      "Olete los dedos cinco minutos después: lo que queda es la parte más persistente del aroma."
    ],
    que: "Conocer las notas aromáticas y notar qué parte de un olor dura más." },

  { t: "Lo dulce de la alacena", nivel: "Fácil", min: 10,
    mat: "Esencia de vainilla, miel, cacao amargo, azúcar y cuatro cucharitas.",
    pasos: [
      "Poné un poco de cada cosa en una cucharita y olelas de a una.",
      "El azúcar casi no huele: sirve para comprobar que 'dulce' es un sabor que la nariz asocia a ciertos olores.",
      "Buscá la diferencia entre el dulce cremoso de la vainilla, el denso de la miel y el amargo del cacao.",
      "Pensá en un perfume dulce que conozcas: ¿a cuál de los tres se parece más?"
    ],
    que: "Separar distintos tipos de dulzor, clave para describir perfumes gourmand (los que huelen a postre)." },

  { t: "Tres palabras para un perfume", nivel: "Fácil", min: 5,
    mat: "Un perfume tuyo, una tira de papel y algo para anotar.",
    pasos: [
      "Rociá el papel una vez y esperá diez segundos a que se vaya el alcohol.",
      "Olelo y escribí las tres primeras palabras que te vengan, sin pensar si están 'bien'.",
      "Revisalas: ¿son olores (limón), sensaciones (fresco) o imágenes (playa)? Cualquiera sirve.",
      "Repetilo otro día con el mismo perfume y compará si elegiste las mismas."
    ],
    que: "Soltar el vocabulario: pasar de 'me gusta' a palabras concretas." },

  { t: "Salida contra fondo", nivel: "Fácil", min: 10,
    mat: "Un perfume, dos tiras de papel y un lápiz.",
    pasos: [
      "A la mañana rociá una tira, anotale la hora y dejala en un lugar aireado.",
      "A la tarde, unas seis horas después, rociá la segunda tira con el mismo perfume.",
      "Olé primero la nueva y después la vieja: una muestra la salida y la otra el fondo.",
      "Anotá una palabra para cada una. Si parecen dos perfumes distintos, vas bien."
    ],
    que: "Comprobar que un perfume cambia con las horas y reconocer sus dos extremos." },

  { t: "Diario de olores", nivel: "Fácil", min: 5,
    mat: "Una libreta o las notas del celular.",
    pasos: [
      "Durante el día, frená cinco veces a oler algo a propósito: el pan, la calle mojada, un jabón.",
      "Anotá cada olor con una palabra y un puntaje del 1 al 5 según cuánto te gustó.",
      "A la noche releé la lista e intentá recordar cada olor sin tenerlo delante.",
      "Repetilo una semana: vas a empezar a notar olores que antes pasaban de largo."
    ],
    que: "Prestar atención al olfato todos los días y entrenar la memoria olfativa." },

  /* Medio */
  { t: "Una flor de cerca", nivel: "Medio", min: 10,
    mat: "Una flor con perfume (rosa, jazmín, lavanda) del jardín, la vereda o la florería.",
    pasos: [
      "Olé la flor entera a unos centímetros, con inhalaciones cortas.",
      "Olé por separado un pétalo, el tallo y una hoja: la parte verde huele muy distinto.",
      "Si podés, olela a la mañana y de nuevo al atardecer: muchas flores cambian de intensidad según la hora.",
      "Buscá un perfume tuyo que tenga esa flor entre sus notas y comparalo con la de verdad."
    ],
    que: "Distinguir lo floral de lo verde y comparar la flor real con su versión en perfume." },

  { t: "Mis perfumes a ciegas", nivel: "Medio", min: 10,
    mat: "Tres o cuatro perfumes tuyos, tiras de papel numeradas y alguien que te ayude.",
    pasos: [
      "Pedí que rocíen cada perfume en una tira y anoten aparte qué número es cuál.",
      "Esperá un minuto y olé las tiras de a una, con pausas.",
      "Decí qué perfume es cada una y qué te hizo reconocerlo.",
      "Repetilo a la media hora con las mismas tiras: ya sin la salida, suele ser más difícil."
    ],
    que: "Reconocer tus perfumes por el olor y no por el frasco." },

  { t: "Seguir un perfume cada hora", nivel: "Medio", min: 15,
    mat: "Un perfume, tu antebrazo y un lugar donde anotar.",
    pasos: [
      "Rociá una vez el antebrazo limpio, sin crema perfumada, y anotá la hora.",
      "Olé a los cinco minutos y escribí dos o tres palabras.",
      "Volvé a oler cada hora durante seis horas, anotando qué sentís y con qué fuerza.",
      "Al final marcá cuándo cambió más y cuándo dejaste de sentirlo: esa es la curva de ese perfume en tu piel."
    ],
    que: "Conocer la evolución completa de un perfume y cuánto te dura a vos." },

  { t: "Papel contra piel", nivel: "Medio", min: 10,
    mat: "Un perfume, una tira de papel y tu muñeca.",
    pasos: [
      "Rociá una vez el papel y una vez la muñeca, al mismo tiempo.",
      "Olé los dos enseguida y anotá si ya hay diferencia.",
      "Repetí a los quince y a los treinta minutos.",
      "Fijate dónde se puso más dulce, más cálido o más suave: la piel aporta calor y su propio olor; el papel, no."
    ],
    que: "Entender por qué un perfume hay que probarlo en la piel antes de decidir." },

  { t: "El umbral de la vainilla", nivel: "Medio", min: 10,
    mat: "Esencia de vainilla, cuatro vasos iguales con la misma cantidad de agua y alguien que te ayude.",
    pasos: [
      "Dejá un vaso con agua sola. A los otros poneles una, tres y diez gotas de esencia.",
      "Pedí que te los cambien de lugar y los marquen por debajo.",
      "Solo oliendo, ordenalos del que no tiene nada al más cargado.",
      "Si el de una gota no lo distinguís del agua, encontraste tu umbral. Probá de nuevo otro día."
    ],
    que: "Medir tu sensibilidad y aprender a comparar intensidades." },

  { t: "Tu primer acorde", nivel: "Medio", min: 10,
    mat: "Cáscara de naranja, canela en rama o molida, un clavo de olor y una taza.",
    pasos: [
      "Olé cada cosa por separado y anotá una palabra para cada una.",
      "Juntá la cáscara y la canela en la taza, tapala un minuto y olé.",
      "Agregá el clavo y volvé a oler: buscá el momento en que dejás de sentir tres cosas y aparece un olor nuevo.",
      "Sacá un ingrediente y fijate cuánto cambia el conjunto."
    ],
    que: "Entender qué es un acorde: varios olores que juntos forman uno distinto." },

  { t: "Familias a ciegas", nivel: "Medio", min: 15,
    mat: "Entre cuatro y seis perfumes, tuyos o de otra persona de la casa, tiras numeradas y un ayudante.",
    pasos: [
      "Antes de empezar, repasá cuatro familias: cítrica, floral, amaderada y oriental o dulce.",
      "Pedí que rocíen las tiras sin decirte qué perfume es cada una.",
      "Olé cada tira y anotá solo la familia. No intentes adivinar el nombre.",
      "Chequeá con las notas publicadas de cada perfume. Donde fallaste, volvé a oler buscando qué te confundió."
    ],
    que: "Clasificar un perfume por familia, lo primero que hace falta para recomendar." },

  { t: "Un recuerdo para cada olor", nivel: "Medio", min: 10,
    mat: "Tres olores de la casa que no uses todos los días: una especia, un jabón, una hierba.",
    pasos: [
      "Olé el primero con los ojos cerrados y esperá a que aparezca un recuerdo, un lugar o una persona.",
      "Anotá el olor junto a esa imagen, con el mayor detalle posible.",
      "Hacé lo mismo con los otros dos.",
      "A la semana, olelos a ciegas: la imagen suele volver antes que el nombre, y te lleva a él."
    ],
    que: "Usar los recuerdos y las emociones como gancho para fijar olores." },

  { t: "Lo verde", nivel: "Medio", min: 10,
    mat: "Una hoja de tomate o de albahaca, un puñado de pasto recién cortado y una rodaja de pepino.",
    pasos: [
      "Olé los tres y buscá qué tienen en común: esa sensación fresca, cruda, de savia.",
      "Ahora buscá las diferencias: cuál es más amargo, cuál más acuoso, cuál más terroso.",
      "Rompé la hoja y el pasto con los dedos y olé de nuevo.",
      "Buscá entre tus perfumes alguno con notas verdes y fijate si reconocés algo de esto."
    ],
    que: "Identificar las notas verdes y sus matices." },

  { t: "Maderas de entrecasa", nivel: "Medio", min: 10,
    mat: "Un lápiz y un sacapuntas, un corcho, una cuchara de madera y un fósforo.",
    pasos: [
      "Afilá el lápiz y olé la viruta: ese olor seco es la referencia clásica de la nota de cedro.",
      "Olé el corcho y la cuchara: son maderas más apagadas, una algo húmeda y la otra casi neutra.",
      "Prendé el fósforo, apagalo y olé el humo de lejos: es la faceta ahumada.",
      "Buscá en un perfume amaderado tuyo cuál de estos olores aparece."
    ],
    que: "Diferenciar madera seca, madera húmeda y humo." },

  /* Difícil */
  { t: "Layering de prueba", nivel: "Difícil", min: 15,
    mat: "Dos perfumes tuyos, mejor si uno es dulce y el otro fresco o amaderado, y tres tiras de papel.",
    pasos: [
      "Rociá cada perfume en una tira distinta y, en la tercera, uno encima del otro.",
      "Olé las dos tiras simples y después la combinada: ¿se suman, se pisan o aparece algo nuevo?",
      "Juntá las dos tiras simples en abanico y olelas a la vez: es otra forma de simular la mezcla.",
      "Si te gustó, probalo en la piel: primero el más pesado y arriba el más liviano. Anotá cómo queda a la hora."
    ],
    que: "Practicar el layering, es decir, superponer dos perfumes, y prever el resultado antes de usarlo." },

  { t: "Desarmar la salida", nivel: "Difícil", min: 10,
    mat: "Un perfume cuyas notas no recuerdes de memoria, una tira de papel y la lista de notas publicada.",
    pasos: [
      "Rociá el papel, esperá diez segundos y olé con atención durante el primer minuto.",
      "Anotá hasta tres notas concretas que creas reconocer: no 'cítrico', sino 'limón' o 'bergamota'.",
      "Recién ahora mirá las notas de salida publicadas y compará.",
      "Si no acertaste ninguna, olé de nuevo sabiendo cuáles son e intentá ubicarlas una por una."
    ],
    que: "Pasar de la impresión general a identificar notas puntuales." },

  { t: "La prueba del triángulo", nivel: "Difícil", min: 10,
    mat: "Dos perfumes parecidos entre sí, tres tiras de papel iguales y un ayudante.",
    pasos: [
      "Pedí que rocíen dos tiras con un perfume y una con el otro, y que las mezclen.",
      "Olé las tres con pausas y señalá cuál es la distinta.",
      "Repetí la prueba tres veces cambiando el orden: acertar una sola vez puede ser suerte.",
      "Cuando la encuentres siempre, explicá con palabras en qué se diferencia."
    ],
    que: "Afinar la nariz para detectar diferencias chicas, con un método clásico del análisis sensorial." },

  { t: "Parecidos pero no iguales", nivel: "Difícil", min: 15,
    mat: "Dos perfumes de la misma familia, por ejemplo dos avainillados o dos cítricos, y dos tiras de papel.",
    pasos: [
      "Rociá cada uno en una tira, olé las salidas y anotá una diferencia.",
      "Esperá veinte minutos y comparalos de nuevo: anotá otra diferencia, ahora en el corazón.",
      "A las dos horas olé las tiras otra vez y buscá la tercera, en el fondo.",
      "Con las tres diferencias, armá una frase para explicarle a alguien cuál elegir según lo que busque."
    ],
    que: "Comparar perfumes cercanos y explicar la diferencia con palabras simples." },

  { t: "Cazar una nota", nivel: "Difícil", min: 15,
    mat: "Esencia de vainilla o canela como referencia, cuatro o cinco perfumes distintos y tiras de papel.",
    pasos: [
      "Olé la referencia de cocina hasta tenerla bien presente.",
      "Rociá cada perfume en una tira y dejalas secar cinco minutos.",
      "Olé de a una preguntándote una sola cosa: ¿está o no está esa nota?",
      "Ordenalas de la que más la tiene a la que menos y verificá con las notas publicadas."
    ],
    que: "Aislar una sola nota dentro de una mezcla compleja." },

  { t: "Medir la estela", nivel: "Difícil", min: 10,
    mat: "Un perfume, una habitación cerrada y otra persona.",
    pasos: [
      "Rociate como lo hacés siempre y esperá diez minutos.",
      "Pedile a la otra persona que se acerque de a un paso y avise cuándo empieza a sentirlo: esa distancia es la proyección.",
      "Caminá por la habitación y salí. Que la otra persona entre un minuto después: si lo huele en el aire, esa es la estela, el sillage.",
      "Repetí a las tres horas y compará las distancias."
    ],
    que: "Diferenciar proyección, estela y duración con una medida real y no de memoria." },

  { t: "Fatiga a propósito", nivel: "Difícil", min: 10,
    mat: "Un perfume, una tira de papel y un reloj.",
    pasos: [
      "Olé la tira sin parar, respirando normal, y mirá el reloj: anotá cuánto tarda en sentirse mucho más débil.",
      "Dejá la tira y salí a tomar aire limpio dos minutos.",
      "Volvé a oler: el olor 'regresa', aunque en el papel nunca se había ido.",
      "Repetí la prueba, pero esta vez olé tu antebrazo sin perfume en la pausa, y fijate si recuperás antes."
    ],
    que: "Vivir la fatiga olfativa y aprender a manejarla cuando probás muchos perfumes seguidos." },

  { t: "Un perfume, dos pieles", nivel: "Difícil", min: 15,
    mat: "Un perfume y otra persona dispuesta a prestar el antebrazo.",
    pasos: [
      "Rocíen una vez cada uno en el antebrazo, al mismo tiempo y a la misma distancia.",
      "A los diez minutos, cada uno huele los dos brazos y anota las diferencias.",
      "Repitan a la hora y anoten si la diferencia creció o se achicó.",
      "Conversen qué notas resaltó cada piel. No hay una piel 'mejor': son resultados distintos."
    ],
    que: "Comprobar cómo la piel de cada persona modifica el mismo perfume." },

  { t: "La ficha completa", nivel: "Difícil", min: 20,
    mat: "Un perfume, tu piel, una tira de papel y una hoja para escribir.",
    pasos: [
      "Rociá piel y papel. En el primer minuto anotá la familia y dos notas de salida.",
      "A la media hora anotá el corazón: qué quedó cuando se fue lo más fresco.",
      "A las tres o cuatro horas anotá el fondo y cuánto se siente todavía.",
      "Completá la ficha: intensidad del 1 al 5, estación del año, momento del día y a quién se lo recomendarías.",
      "Compará tu ficha con la descripción oficial: las coincidencias te muestran cuánto avanzaste."
    ],
    que: "Integrar todo: familia, pirámide, intensidad y uso en una descripción propia." },

  { t: "Describir sin nombrar notas", nivel: "Difícil", min: 15,
    mat: "Tres perfumes, tiras de papel y alguien que haga de cliente.",
    pasos: [
      "Elegí en secreto uno de los tres y olelo bien.",
      "Describilo sin nombrar ninguna nota: usá un lugar, un momento del día, una tela, un color, una persona.",
      "Dale las tres tiras a la otra persona: tiene que adivinar cuál describiste.",
      "Si no acierta, preguntale qué palabra la confundió y probá otra descripción.",
      "Cambien de roles y repitan con otro perfume."
    ],
    que: "Describir un perfume de forma que cualquiera lo entienda, como cuando lo recomendás." }
];

/* ───────────── Glosario, de la A a la Z ───────────── */
window.AC2_GLOS = [
  { t: "Absoluto", d: "Extracto aromático muy concentrado que se obtiene lavando un concreto con alcohol. Es la forma habitual de usar flores delicadas como el jazmín o el nardo." },
  { t: "Aceite esencial", d: "Parte aromática de una planta, obtenida por destilación con vapor o, en los cítricos, exprimiendo la cáscara. No es graso como un aceite de cocina: se evapora." },
  { t: "Acorde", d: "Mezcla de varias notas que juntas se perciben como un olor nuevo y único, igual que un acorde musical. El ámbar y el cuero son acordes." },
  { t: "Acuático", d: "Familia de olores que recuerdan al agua, la brisa o el mar. Se arma con moléculas de laboratorio y se puso de moda en los años 90." },
  { t: "Aftershave", d: "Loción para después de afeitarse, con muy poca concentración de perfume. Refresca y deja un aroma leve que dura poco." },
  { t: "Agua de rosas", d: "Agua perfumada que queda al destilar pétalos de rosa. Se usa desde hace siglos en Medio Oriente para perfumar, cocinar y recibir a los invitados." },
  { t: "Ahumado", d: "Matiz que recuerda al humo, la leña o el cuero curtido. Lo dan materias como el abedul, el guayaco o ciertos inciensos." },
  { t: "Alambique", d: "Aparato para destilar: calienta la planta con agua o vapor y después enfría ese vapor para separar el aceite esencial." },
  { t: "Alcohol", d: "El solvente de casi todos los perfumes en spray. Diluye el concentrado, lo ayuda a difundirse y se evapora en segundos." },
  { t: "Aldehídos", d: "Familia de moléculas; las que usa la perfumería se fabrican en laboratorio. Las más famosas dan un efecto chispeante, jabonoso y limpio, típico de los grandes florales clásicos del siglo XX." },
  { t: "Almizcle", d: "Nota cálida y sensual, parecida al olor de la piel. Antes salía de una glándula del ciervo almizclero; hoy se usa en versiones sintéticas." },
  { t: "Almizcle blanco", d: "Grupo de almizcles sintéticos de olor limpio, suave y algodonoso, como ropa recién lavada. Está en el fondo de muchísimos perfumes actuales." },
  { t: "Amaderado", d: "Familia donde mandan las maderas y las notas que se les parecen: cedro, sándalo, vetiver, pachulí. Da perfumes secos, cálidos o cremosos según la madera." },
  { t: "Ámbar", d: "Acorde cálido, dulce y resinoso que se arma sobre todo con ládano, benjuí y vainilla. No viene de la piedra de ámbar ni es lo mismo que el ámbar gris." },
  { t: "Ámbar gris", d: "Sustancia que se forma en el intestino del cachalote y se cura flotando en el mar. Huele salino, dulce y animal; hoy casi siempre se reemplaza por moléculas." },
  { t: "Ambreta", d: "Semilla de una planta de la familia del hibisco. Da uno de los pocos almizcles de origen vegetal, suave y delicado." },
  { t: "Ambroxán", d: "Molécula que reproduce la parte más limpia del ámbar gris: mineral, cálida, a piel. Es protagonista de muchos perfumes modernos de gran estela." },
  { t: "Animálico", d: "Matiz que recuerda al cuerpo, al cuero o al pelaje. Lo aportan el almizcle, la civeta, el castóreo o el oud, hoy casi siempre recreados." },
  { t: "Anosmia", d: "Incapacidad de percibir olores, total o solo para ciertas moléculas. Es bastante común no sentir algunos almizcles, y eso no significa que el perfume no huela." },
  { t: "Apertura", d: "Los primeros minutos de un perfume recién aplicado. Es otra forma de llamar a la salida." },
  { t: "Aromático", d: "Familia basada en hierbas como lavanda, romero, salvia o menta. Da una frescura limpia, clásica de los perfumes masculinos." },
  { t: "Atomizador", d: "La válvula que convierte el líquido en una nube fina de gotitas. También se llama así al frasquito recargable para llevar en el bolso." },
  { t: "Attar", d: "Perfume tradicional en aceite, sin alcohol, típico de Medio Oriente y la India. Se aplica de a gotas y queda muy pegado a la piel." },
  { t: "Azafrán", d: "Especia que sale de los estigmas de una flor. En perfume huele a cuero, algo amargo y metálico; es compañero habitual de la rosa y el oud." },

  { t: "Bakhoor", d: "Astillas de madera o pastillas embebidas en aceites perfumados, que se queman sobre carbón. En el mundo árabe se usa para perfumar la casa, la ropa y el pelo." },
  { t: "Balsámico", d: "Matiz dulce, cálido y envolvente, propio de resinas y bálsamos como el benjuí o el bálsamo del Perú." },
  { t: "Base", d: "Mezcla ya armada de varias materias que el perfumista usa como si fuera un solo ingrediente. No hay que confundirla con las notas de fondo." },
  { t: "Batch code", d: "Código impreso o grabado en la caja y en el frasco que identifica la partida de fabricación. Sirve para saber cuándo se produjo ese frasco." },
  { t: "Benjuí", d: "Resina de un árbol del sudeste asiático. Huele dulce, avainillada y algo a caramelo; redondea y fija los fondos cálidos." },
  { t: "Bergamota", d: "Cítrico cultivado sobre todo en Calabria, Italia. Su cáscara da una nota fresca, entre limón y flor, presente en la salida de muchísimos perfumes." },
  { t: "Body mist", d: "Bruma corporal muy liviana, con poca concentración de perfume. Se usa en cantidad, refresca y dura poco." },
  { t: "Bouquet", d: "'Ramo', en francés. Se dice del conjunto de flores de un perfume cuando ninguna se destaca sobre las demás." },
  { t: "Brief", d: "El pedido que una marca le hace al perfumista: a quién va dirigido el perfume, qué tiene que transmitir y cuánto puede costar la fórmula." },

  { t: "Calone", d: "Molécula de laboratorio con olor a brisa marina y a melón. Fue la base de los perfumes acuáticos que marcaron los años 90." },
  { t: "Canela", d: "Corteza de un árbol tropical. Aporta una calidez dulce y picante, y aparece mucho en perfumes orientales y gourmand." },
  { t: "Cardamomo", d: "Semilla de una planta de la familia del jengibre. Es una especia fresca, alimonada y aromática, muy usada en salidas especiadas." },
  { t: "Casa de fragancias", d: "Empresa que crea y fabrica las fórmulas para las marcas. Buena parte de los perfumes que conocés fueron compuestos por perfumistas de estas casas." },
  { t: "Cashmeran", d: "Molécula de olor amaderado, almizclado y suave. En las listas de notas suele figurar como 'madera de cachemira'." },
  { t: "Castóreo", d: "Secreción del castor que antes se usaba para dar notas de cuero. Hoy se recrea con materias sintéticas." },
  { t: "Cedro", d: "Madera de olor seco y limpio, parecido al de un lápiz recién afilado. Es una de las notas de fondo más usadas." },
  { t: "Chipre", d: "Familia construida sobre el contraste entre la bergamota fresca y un fondo de musgo de roble y ládano, muchas veces con pachulí. Da perfumes elegantes y secos." },
  { t: "Cítrico", d: "Familia de frutos como limón, bergamota, naranja, mandarina y pomelo. Son notas frescas y alegres que se evaporan rápido." },
  { t: "Civeta", d: "Secreción de un mamífero de África y Asia, de olor animal muy fuerte. Muy diluida les daba calidez a los florales; hoy se usa su versión sintética." },
  { t: "Clavo de olor", d: "Capullo seco de un árbol tropical. Es una especia picante, cálida y algo medicinal, que suele acompañar al clavel y a la rosa." },
  { t: "Compra a ciegas", d: "Comprar un perfume sin haberlo olido, guiándose por las notas y las opiniones. Conviene hacerla comparando con perfumes que ya te gustan." },
  { t: "Concentración", d: "Cuánta materia aromática lleva un perfume respecto del alcohol. De menor a mayor: eau de cologne, eau de toilette, eau de parfum y extrait." },
  { t: "Concreto", d: "Pasta cerosa y perfumada que queda al extraer flores o plantas con un solvente. Lavándola con alcohol se obtiene el absoluto." },
  { t: "Cuero", d: "Acorde seco, ahumado y animal que recuerda a una campera o a una montura. No sale del cuero: se arma con abedul, resinas y moléculas." },
  { t: "Cumarina", d: "Molécula con olor a heno recién cortado y almendra, presente en el haba tonka. Fue una de las primeras que se fabricaron en laboratorio, en el siglo XIX." },

  { t: "Decant", d: "Porción de perfume que se trasvasa del frasco original a uno más chico. Sirve para probar un perfume varios días antes de decidirse por el frasco entero." },
  { t: "Dehn al oud", d: "Aceite puro de oud, destilado de la madera resinosa. Es una de las materias más valoradas de la perfumería árabe y se usa de a una gota." },
  { t: "Descontinuado", d: "Perfume que la marca dejó de fabricar. Lo que sigue en circulación son los frascos que ya estaban producidos." },
  { t: "Destilación", d: "Método que arrastra con vapor de agua las partes aromáticas de una planta y las separa al enfriarse. Así se obtiene la mayoría de los aceites esenciales." },
  { t: "Dilución", d: "Rebajar una materia o un concentrado con alcohol u otro solvente. Los perfumistas huelen casi todo diluido, porque puro satura la nariz." },
  { t: "Diseñador", d: "Se llama perfumes de diseñador a los de casas de moda y grandes marcas, pensados para el gran público y de distribución amplia." },
  { t: "Dry down", d: "'Secado', en inglés. Es la etapa final del perfume, cuando quedan solo las notas de fondo pegadas a la piel." },

  { t: "Eau de Cologne (EDC)", d: "Concentración liviana, en general de alrededor del 2 al 5 %. Fresca y breve, pensada para aplicar en cantidad. Debe su nombre a la ciudad alemana de Colonia." },
  { t: "Eau de Parfum (EDP)", d: "Concentración alta, que suele rondar entre el 15 y el 20 %. Tiende a durar más y a mostrar mejor el corazón y el fondo." },
  { t: "Eau de Toilette (EDT)", d: "Concentración media, por lo general entre el 5 y el 15 %. Suele ser más fresca y liviana que el eau de parfum del mismo perfume." },
  { t: "Eau fraîche", d: "'Agua fresca', en francés. Es la versión más liviana, con muy poca concentración, pensada para refrescar más que para durar." },
  { t: "Elemí", d: "Resina de un árbol de Filipinas con olor fresco, a limón y pimienta. Da brillo a las salidas y combina bien con el incienso." },
  { t: "Elixir", d: "Nombre comercial, sin definición oficial. Las marcas lo usan para versiones más intensas, densas o dulces de un perfume conocido." },
  { t: "Empolvado", d: "Sensación seca y suave que recuerda al talco o al maquillaje. La dan el iris, la violeta, el heliotropo y ciertos almizcles." },
  { t: "Enfleurage", d: "Método antiguo que usa grasa fría para absorber el olor de flores frágiles como el jazmín. Hoy casi no se practica, por lo lento y costoso." },
  { t: "Esencia", d: "En el habla común, cualquier extracto aromático. En rigor se refiere al aceite esencial, o al concentrado de perfume antes de diluirlo." },
  { t: "Especiado", d: "Carácter que dan las especias. Las hay cálidas, como la canela y el clavo, y frescas, como el cardamomo, el jengibre y la pimienta rosa." },
  { t: "Estoraque", d: "Resina balsámica de olor dulce, con un costado de cuero y humo. Se usa en acordes de ámbar y de cuero." },
  { t: "Evaporación", d: "El paso del perfume de líquido a vapor, que es lo que permite olerlo. Las moléculas livianas se evaporan primero y las pesadas, al final." },
  { t: "Expresión", d: "Extracción en frío, por presión, del aceite que está en la cáscara de los cítricos. Conserva el olor fresco de la fruta." },
  { t: "Extracción con CO2", d: "Método moderno que usa dióxido de carbono a presión como solvente, sin calor fuerte. Da extractos muy fieles al olor de la materia original." },
  { t: "Extracción con solventes", d: "Método para materias que no soportan el calor de la destilación. Un solvente disuelve lo aromático y deja primero un concreto y después un absoluto." },
  { t: "Extrait de parfum", d: "La concentración más alta, en general del 20 % para arriba. Se pega a la piel, proyecta de forma más íntima y suele durar mucho." },

  { t: "Faceta", d: "Cada uno de los aspectos de una misma materia. La rosa, por ejemplo, tiene facetas alimonadas, especiadas y de miel." },
  { t: "Familia olfativa", d: "Grupo de perfumes con un carácter común: cítricos, florales, amaderados, orientales, chipres, fougères. Sirve para orientarse y para recomendar." },
  { t: "Fatiga olfativa", d: "La nariz deja de registrar un olor al que está expuesta un rato largo. Por eso dejás de sentir tu perfume aunque los demás lo sigan oliendo." },
  { t: "Fijador", d: "Materia pesada que se evapora despacio y ayuda a que el resto del perfume dure más. Resinas, almizcles y maderas cumplen ese papel." },
  { t: "Flanker", d: "Versión nueva de un perfume exitoso, con el mismo nombre y un agregado (intense, sport, elixir). Comparte el estilo, pero no huele igual al original." },
  { t: "Flor de azahar", d: "La flor del naranjo. Su absoluto es dulce, cálido y meloso; destilada da el neroli, que es más fresco y verde." },
  { t: "Flor muda", d: "Flor que huele pero de la que no se puede extraer una esencia útil, como el lirio de los valles o la lila. Su olor se recrea con otras materias." },
  { t: "Floral", d: "La familia más grande: perfumes donde mandan las flores, una sola o en ramo. Va de lo fresco y liviano a lo cremoso e intenso." },
  { t: "Fórmula", d: "La receta del perfume: la lista exacta de materias y la proporción de cada una. Es secreta y puede reunir decenas de ingredientes." },
  { t: "Fougère", d: "'Helecho', en francés. Familia basada en lavanda, musgo de roble y cumarina, que da el olor clásico a barbería de muchos perfumes masculinos." },
  { t: "Fresco", d: "Sensación liviana y limpia que dan los cítricos, las hierbas, las notas verdes y las acuáticas. Es lo contrario de cálido o denso." },
  { t: "Frutal", d: "Carácter que dan frutas no cítricas como durazno, pera, manzana, frutos rojos o ananá. Casi siempre se recrean con moléculas, porque la fruta no da esencia." },

  { t: "Gálbano", d: "Resina de una planta de Irán con olor verde muy intenso, a arveja cruda y tallo cortado. Les da el golpe verde a muchos chipres clásicos." },
  { t: "Geranio", d: "Planta de cuyas hojas se destila un aceite que recuerda a la rosa, pero más verde y mentolado. Muy usado en perfumes masculinos." },
  { t: "Gourmand", d: "Familia de perfumes que huelen a algo comestible: vainilla, caramelo, chocolate, café, praliné. Se volvió muy popular desde los años 90." },
  { t: "Grasse", d: "Ciudad del sur de Francia considerada la cuna de la perfumería moderna. Es famosa por sus cultivos de rosa, jazmín y nardo." },
  { t: "Guayaco", d: "Madera sudamericana, de la región del Gran Chaco, con olor suave, ahumado y algo dulce. Aporta humo sin aspereza." },

  { t: "Haba tonka", d: "Semilla de un árbol sudamericano, rica en cumarina. Huele a almendra, vainilla y tabaco, y endulza los fondos sin empalagar." },
  { t: "Headspace", d: "Técnica que captura el aire que rodea a una flor o a un objeto y analiza de qué está hecho, para después recrear ese olor en el laboratorio." },
  { t: "Hedione", d: "Molécula con olor a jazmín muy aireado y luminoso. Sola casi no se nota, pero le da frescura y difusión a todo el perfume." },
  { t: "Heliotropo", d: "Flor de olor almendrado, avainillado y empolvado. En perfumería se recrea con moléculas y da un efecto suave, de talco." },
  { t: "Hespéride", d: "Nombre clásico de la familia cítrica. Agrupa las notas de limón, bergamota, naranja, mandarina y pomelo." },
  { t: "Hidrolato", d: "El agua perfumada que queda después de una destilación. El agua de rosas y el agua de azahar son los más conocidos." },

  { t: "IFRA", d: "Asociación internacional de la industria de las fragancias. Publica normas que limitan o prohíben materias por seguridad, y son una causa frecuente de reformulaciones." },
  { t: "Incienso", d: "Resina de un árbol de Arabia y el este de África, también llamada olíbano. Huele fresco, alimonado y mineral, y al quemarse da el humo de los templos." },
  { t: "Indol", d: "Molécula presente en flores blancas como el jazmín y el azahar. En dosis mínimas las vuelve carnales y realistas; en exceso huele animal." },
  { t: "Intense", d: "Agregado que las marcas les ponen a versiones más marcadas o concentradas de un perfume. No hay una regla: cada casa lo interpreta a su manera." },
  { t: "Iris", d: "Nota empolvada y elegante que no sale de la flor sino del rizoma, secado durante años. Es una de las materias más costosas de la perfumería." },
  { t: "Iso E Super", d: "Molécula amaderada, aterciopelada y muy difusiva. Da cuerpo y estela, y está en gran parte de los perfumes actuales." },

  { t: "Jazmín", d: "Flor blanca central en la perfumería. Es dulce, embriagadora y algo animal; las variedades más usadas son el grandiflorum y el sambac." },
  { t: "Jugo", d: "Manera informal de llamar al líquido del perfume, tomada del francés 'jus'." },

  { t: "Kyphi", d: "Mezcla aromática del antiguo Egipto, hecha con resinas y otros ingredientes, que se quemaba en los templos. Es uno de los perfumes más antiguos que se conocen." },

  { t: "Lactónico", d: "Matiz cremoso y lechoso, con algo de durazno o de coco. Lo aportan unas moléculas llamadas lactonas." },
  { t: "Ládano", d: "Resina pegajosa de la jara, un arbusto del Mediterráneo. Cálida, oscura y con aire a cuero, es la base del acorde ámbar." },
  { t: "Lavanda", d: "Planta aromática de flor violeta, limpia y herbal. Es la columna de la familia fougère y de muchas colonias clásicas." },
  { t: "Layering", d: "'Superponer capas', en inglés: usar dos perfumes juntos, uno sobre otro o en zonas distintas, para lograr un resultado propio." },
  { t: "Lineal", d: "Perfume que huele casi igual desde que lo aplicás hasta que se va, sin etapas marcadas." },
  { t: "Longevidad", d: "Cuánto tiempo se sigue percibiendo un perfume en la piel. Depende de la fórmula, la concentración, la piel y el clima." },
  { t: "Lote", d: "Partida de frascos fabricados juntos. Entre un lote y otro puede haber diferencias leves, sobre todo si cambió alguna materia natural." },

  { t: "Mabkhara", d: "Quemador tradicional árabe, con forma de copa, donde se pone el carbón y encima el bakhoor o las astillas de oud." },
  { t: "Maceración", d: "Tiempo de reposo del concentrado ya mezclado con alcohol, antes de filtrar y envasar. Sirve para que la mezcla se integre y se estabilice." },
  { t: "Materia prima", d: "Cada ingrediente aromático de una fórmula, sea natural (aceites, absolutos, resinas) o sintético (moléculas)." },
  { t: "Mirra", d: "Resina de un arbusto de Arabia y el este de África. Huele amarga, medicinal y cálida, y se usa desde la Antigüedad en ungüentos e inciensos." },
  { t: "Molécula", d: "La unidad más chica de una sustancia olorosa. En perfumería se les dice así a los ingredientes de laboratorio, como la vainillina o el ambroxán." },
  { t: "Mouillette", d: "Tira de papel absorbente para probar perfumes, también llamada secante o blotter. Muestra la fórmula sin la influencia de la piel." },
  { t: "Muestra", d: "Frasquito de pocos mililitros para probar un perfume antes de comprarlo." },
  { t: "Muguet", d: "Lirio de los valles, en francés. Flor de olor verde, fresco y jabonoso que no da esencia: siempre se recrea con moléculas." },
  { t: "Mukhallat", d: "'Mezcla', en árabe. Perfume, por lo general en aceite, que combina materias tradicionales como oud, rosa, almizcle, ámbar y azafrán." },
  { t: "Musgo de roble", d: "Liquen que crece sobre los robles. Huele a bosque húmedo y a tierra, y es la base de chipres y fougères; hoy su uso está limitado por normas." },

  { t: "Naranja amarga", d: "Árbol del que salen cuatro materias: el neroli y el absoluto de azahar (de las flores), el petitgrain (de hojas y ramitas) y el aceite de la cáscara." },
  { t: "Nardo", d: "Flor blanca también llamada tuberosa. Es cremosa, carnosa y muy potente, protagonista de los grandes florales blancos." },
  { t: "Nariz", d: "Apodo del perfumista, la persona que compone las fórmulas. Se forma durante años memorizando cientos de materias." },
  { t: "Neroli", d: "Aceite esencial que se obtiene destilando la flor del naranjo amargo. Es fresco, verde y luminoso, clásico de las colonias." },
  { t: "Nicho", d: "Perfumería de casas dedicadas solo al perfume, con propuestas más personales y una distribución más limitada que las de diseñador." },
  { t: "Nota", d: "Cada olor que se reconoce en un perfume. Puede corresponder a una materia real o ser una impresión que crea la fórmula." },
  { t: "Nota de corazón", d: "Lo que se huele cuando se va la salida y durante las horas siguientes. Define el carácter del perfume." },
  { t: "Nota de fantasía", d: "Olor que no sale de una materia concreta sino que se inventa o se recrea: el cuero, el ámbar, la 'brisa marina' o el 'algodón'." },
  { t: "Nota de fondo", d: "Lo último que queda en la piel: maderas, resinas, almizcles, vainilla. Son las notas más pesadas y las que dan la duración." },
  { t: "Nota de salida", d: "Lo primero que se huele al aplicar: cítricos, hierbas, frutas frescas. Son moléculas livianas que duran pocos minutos." },

  { t: "Opoponax", d: "Resina de la familia de la mirra, pero más dulce y cálida. Aporta un fondo balsámico a los perfumes orientales." },
  { t: "Órgano del perfumista", d: "Mueble con estantes en semicírculo donde el perfumista tiene a mano sus frascos de materias. El nombre viene de su parecido con el instrumento." },
  { t: "Oriental", d: "Familia cálida y envolvente, de resinas, especias, vainilla y maderas. Hoy muchas casas la llaman 'ambarada'." },
  { t: "Osmanthus", d: "Flor asiática pequeña con un olor muy particular, entre damasco y cuero suave." },
  { t: "Oud", d: "Resina oscura que el árbol de agar produce cuando lo ataca un hongo. Huele a madera densa, animal y ahumada, y es la nota emblema de la perfumería árabe." },
  { t: "Ozónico", d: "Matiz que recuerda al aire después de una tormenta o a la ropa tendida al viento. Se logra con moléculas de laboratorio." },

  { t: "Pachulí", d: "Hoja de un arbusto de Asia tropical que se seca antes de destilar. Huele terroso, húmedo y oscuro, con algo de cacao." },
  { t: "Parfum", d: "En la etiqueta suele indicar la concentración más alta, como el extrait, aunque cada marca lo usa a su manera. En el habla diaria, 'perfume' se usa para cualquier fragancia." },
  { t: "Perfume en aceite", d: "Perfume cuyo vehículo es un aceite en lugar de alcohol. No hace nube: queda cerca de la piel y suele durar bastante." },
  { t: "Perfume sólido", d: "Perfume en una base de cera o manteca, que se aplica con el dedo. Es discreto y práctico para llevar." },
  { t: "Perfumista", d: "Profesional que crea la fórmula de un perfume. Trabaja combinando materias en proporciones exactas hasta lograr el olor que busca." },
  { t: "Petitgrain", d: "Aceite esencial de las hojas y ramitas del naranjo amargo. Es verde, algo amargo y leñoso, con un fondo cítrico." },
  { t: "Pilar", d: "El perfume original de una línea, del que después salen los flankers." },
  { t: "Pimienta rosa", d: "No es una pimienta verdadera: son las bayas de árboles sudamericanos como el aguaribay. Da una salida chispeante, fresca y apenas frutal." },
  { t: "Pirámide olfativa", d: "Esquema que ordena las notas de un perfume en tres niveles según cuándo aparecen: salida, corazón y fondo." },
  { t: "Proyección", d: "La distancia a la que se percibe un perfume desde la piel de quien lo lleva. Suele ser mayor en la primera hora." },
  { t: "Puntos de pulso", d: "Zonas donde la sangre pasa cerca de la piel y hay más calor: muñecas, cuello, detrás de las orejas, pliegue del codo. Ahí el perfume se difunde mejor." },

  { t: "Química de la piel", d: "La forma en que la grasitud, la hidratación y la temperatura de cada piel modifican un perfume. Explica por qué huele distinto en dos personas." },

  { t: "Reformulación", d: "Cambio en la fórmula de un perfume que ya existe, por normas de seguridad, por costo o por disponibilidad de materias. Puede alterar el olor o la duración." },
  { t: "Resina", d: "Sustancia pegajosa que exudan algunos árboles y arbustos. Incienso, mirra, benjuí y ládano son resinas: dan calidez y fijan el perfume." },
  { t: "Roll-on", d: "Envase con una bolita que aplica el perfume directo sobre la piel. Es habitual en los perfumes en aceite." },
  { t: "Rosa", d: "La flor reina de la perfumería. Las más usadas son la damascena, de Bulgaria y Turquía, y la centifolia, de Grasse." },
  { t: "Rosa de Taif", d: "Rosa damascena cultivada en las montañas de Taif, en Arabia Saudita. Es muy apreciada en la perfumería árabe por su olor intenso." },

  { t: "Sahumar", d: "Perfumar con humo, quemando resinas, maderas o bakhoor. De esa práctica viene la palabra perfume: del latín 'per fumum', a través del humo." },
  { t: "Sándalo", d: "Madera de olor cremoso, lechoso y suave. El más célebre es el de la India; hoy también se cultiva en Australia." },
  { t: "Sillage", d: "'Estela', en francés. Es el rastro de perfume que queda en el aire cuando alguien pasa o se va de un lugar." },
  { t: "Sintético", d: "Ingrediente fabricado en laboratorio. Puede reproducir una molécula que existe en la naturaleza o ser un olor completamente nuevo." },
  { t: "Soliflor", d: "Perfume construido alrededor de una sola flor, que busca reproducirla lo más fielmente posible." },
  { t: "Splash", d: "Frasco sin atomizador: el perfume se vuelca en la mano o se aplica con el dedo. Era lo habitual en las colonias clásicas." },

  { t: "Tabaco", d: "Nota que sale de las hojas curadas, no del humo. Es dulce, con algo de miel, heno y fruta seca." },
  { t: "Tenacidad", d: "Capacidad de una materia de resistir sin evaporarse. Un cítrico tiene poca tenacidad; un pachulí, muchísima." },
  { t: "Terroso", d: "Matiz que recuerda a la tierra húmeda o a las raíces. Lo dan el pachulí, el vetiver y el iris." },
  { t: "Tester", d: "Frasco que las marcas destinan a que el público pruebe el perfume en los puntos de venta. Suele venir en caja simple o sin tapa." },
  { t: "Tintura", d: "Extracto que se obtiene dejando una materia en alcohol durante un tiempo. Así se trabajaban la vainilla o el ámbar gris." },

  { t: "Umbral olfativo", d: "La cantidad mínima de una sustancia que una persona llega a oler. Varía de una nariz a otra y de una molécula a otra." },
  { t: "Unisex", d: "Perfume pensado para cualquier persona, sin distinción de género. En la perfumería árabe tradicional es habitual que hombres y mujeres compartan los mismos aromas." },

  { t: "Vainilla", d: "Fruto de una orquídea trepadora, que se cura durante meses hasta volverse oscuro y fragante. Es la nota dulce más querida de la perfumería." },
  { t: "Vainillina", d: "La molécula principal del olor a vainilla. Se fabrica en laboratorio desde el siglo XIX y abrió el camino a los perfumes dulces." },
  { t: "Verde", d: "Matiz que recuerda a hojas, pasto cortado o tallos rotos. Lo dan el gálbano, la hoja de violeta y varias moléculas." },
  { t: "Vetiver", d: "Raíz de un pasto tropical, cultivado sobre todo en Haití e Indonesia. Huele a tierra seca, madera y humo." },
  { t: "Vintage", d: "Frasco de una producción antigua, anterior a una reformulación o de un perfume que ya no se fabrica." },
  { t: "Violeta", d: "Flor de olor dulce y empolvado que casi no da esencia: se recrea con unas moléculas llamadas iononas. Su hoja, en cambio, aporta una nota verde." },
  { t: "Volatilidad", d: "Facilidad con que una materia se evapora. Las más volátiles forman la salida; las menos volátiles, el fondo." },

  { t: "Ylang-ylang", d: "Flor amarilla de un árbol tropical, cultivado en islas como las Comoras y Madagascar. Es cremosa, dulce y exótica, con un toque de banana." },

  { t: "Zest", d: "La parte externa y de color de la cáscara de los cítricos, donde está el aceite esencial. En las descripciones nombra el olor a cáscara recién rallada." }
];

/* ───────────── ¿Verdadero o falso? · 24 afirmaciones (12 y 12) ───────────── */
window.AC2_MITOS = [
  { m: "Frotarse las muñecas después de perfumarse hace que dure más.", v: false,
    x: "El roce calienta la piel y puede hacer que las notas de salida se evaporen antes. Mejor rociar y dejar que seque solo." },
  { m: "La piel hidratada retiene mejor el perfume.", v: true,
    x: "En piel seca el perfume se evapora más rápido. Una crema sin olor antes de aplicarlo le da dónde agarrarse." },
  { m: "Oler granos de café limpia la nariz entre un perfume y otro.", v: false,
    x: "No está demostrado que ayude más que respirar aire limpio. Lo más práctico es oler tu propia piel sin perfume o salir a tomar aire un minuto." },
  { m: "Un perfume más caro siempre dura más.", v: false,
    x: "La duración depende de la fórmula y de la concentración, no del precio. Un cítrico caro puede irse rápido y un amaderado accesible, acompañarte muchas horas." },
  { m: "Con calor, el perfume se siente más.", v: true,
    x: "La temperatura alta acelera la evaporación: el perfume proyecta más y también se va antes. Por eso en verano conviene aplicar menos." },
  { m: "La luz y el calor estropean un perfume.", v: true,
    x: "Aceleran la oxidación: cambia el color, se pierden las notas frescas y puede aparecer un olor agrio. Guardalo en un lugar oscuro y fresco, mejor dentro de su caja." },
  { m: "Todos los perfumes árabes son fuertes y pesados.", v: false,
    x: "Hay árabes cítricos, florales, frescos y suaves, además de los intensos de oud y ámbar. La fama viene de los más potentes, que son los más comentados." },
  { m: "Las notas cítricas son las primeras en irse.", v: true,
    x: "Sus moléculas son livianas y muy volátiles. Por eso la frescura de la salida dura minutos y después aparecen el corazón y el fondo." },
  { m: "Un perfume huele igual en todas las personas.", v: false,
    x: "La grasitud, la hidratación y la temperatura de cada piel cambian cómo evoluciona. Por eso conviene probarlo en la propia piel antes de decidir." },
  { m: "Si dejé de sentir mi perfume, es porque ya se fue.", v: false,
    x: "Muchas veces es fatiga olfativa: la nariz se acostumbra y deja de avisarte. Antes de volver a rociarte, preguntale a alguien si lo sigue sintiendo." },
  { m: "La ropa suele retener el perfume más tiempo que la piel.", v: true,
    x: "La tela no tiene el calor de la piel y sus fibras retienen el perfume, así que se evapora más despacio. Cuidado con las prendas claras o delicadas: puede manchar." },
  { m: "La vainilla sale de una orquídea.", v: true,
    x: "Es el fruto, una vaina, de una orquídea trepadora. Recién después de un curado de meses toma su olor característico." },
  { m: "El ámbar gris viene del cachalote.", v: true,
    x: "Se forma en su intestino y pasa años flotando en el mar antes de servir para perfume. Hoy casi siempre se reemplaza por moléculas de laboratorio." },
  { m: "El baño es un buen lugar para guardar los perfumes.", v: false,
    x: "Es de los peores: la humedad y los cambios de temperatura de cada ducha lo deterioran. Mejor un placard o un cajón." },
  { m: "Para saber cómo es un perfume alcanza con oler el atomizador o la tapa.", v: false,
    x: "Ahí solo sentís alcohol y un resto de la salida. Hay que aplicarlo, esperar unos minutos y, si podés, seguirlo un par de horas." },
  { m: "La palabra perfume viene de 'a través del humo'.", v: true,
    x: "Viene del latín 'per fumum'. Los primeros perfumes fueron resinas y maderas que se quemaban como ofrenda." },
  { m: "Cuanto más oscuro es el líquido, más concentrado es el perfume.", v: false,
    x: "El color depende de las materias, como la vainilla, o de colorantes. Hay extraits casi transparentes y colonias de color intenso." },
  { m: "Un perfume puede cambiar de olor con los años sin que la marca lo anuncie.", v: true,
    x: "Se llama reformulación. Las marcas ajustan la fórmula por normas de seguridad, por costos o por falta de una materia, y no suelen avisarlo." },
  { m: "El olfato está muy conectado con la memoria y las emociones.", v: true,
    x: "Las señales del olfato llegan muy directo a las zonas del cerebro que manejan la emoción y el recuerdo. Por eso un olor te lleva a un momento en un segundo." },
  { m: "El ámbar de los perfumes se saca de la piedra de ámbar.", v: false,
    x: "Es un acorde: una mezcla de ládano, benjuí y vainilla que da un efecto cálido y dorado. La piedra, que es resina fósil, casi no huele." },
  { m: "Lo natural siempre es mejor y más seguro que lo sintético.", v: false,
    x: "Muchas materias naturales contienen sustancias que pueden dar alergia, y por eso están reguladas. Las moléculas de laboratorio permiten olores imposibles de extraer y evitan usar materias de origen animal." },
  { m: "El agua de colonia se llama así por una ciudad de Alemania.", v: true,
    x: "Nació en Colonia a comienzos del siglo XVIII, como un agua fresca de cítricos y hierbas. Con el tiempo el nombre pasó a designar una concentración." },
  { m: "Un eau de toilette es de menor calidad que un eau de parfum.", v: false,
    x: "Solo cambia la concentración, y a veces el equilibrio de la fórmula. Un buen EDT puede ser la mejor versión para el calor o para todos los días." },
  { m: "La nariz se puede entrenar.", v: true,
    x: "Oler con atención y ponerles nombre a los olores mejora la capacidad de reconocerlos. Los perfumistas lo logran con años de práctica diaria." }
];

/* ───────────── Lo que pregunta un cliente · 24 preguntas con respuesta lista ───────────── */
window.AC2_PREG = [
  { p: "¿Por qué a mí no me dura?",
    r: "Puede ser la piel: si es seca, el perfume se evapora más rápido. Probá con una crema sin olor antes, y aplicalo también en la ropa. Otra posibilidad es que tu nariz se haya acostumbrado y los demás lo sigan sintiendo. Y hay perfumes, como los cítricos, que por su naturaleza duran menos." },
  { p: "¿Cuál es la diferencia entre EDT y EDP?",
    r: "Es la concentración: el eau de parfum lleva más materia aromática que el eau de toilette. En general el EDP dura más y se siente más denso, y el EDT es más fresco y liviano. No es mejor uno que otro: depende de cuándo lo vayas a usar." },
  { p: "¿Los perfumes árabes son fuertes?",
    r: "Muchos sí, porque usan notas intensas como oud, ámbar, especias y almizcles, y suelen venir en concentraciones altas. Pero también hay árabes frescos, cítricos y florales suaves. Contame qué intensidad buscás y vemos cuál va con vos." },
  { p: "¿Cómo sé si me va a gustar sin olerlo?",
    r: "Seguro del todo no se puede saber, pero podés acercarte mucho. Fijate en la familia y en las notas, y comparalas con las de perfumes que ya te gustan. Si los que usás son dulces y avainillados, uno con esas notas tiene buenas chances. Y si podés, empezá por un tamaño chico." },
  { p: "¿Se vence un perfume?",
    r: "No tiene una fecha exacta como un alimento. Bien guardado, lejos de la luz y el calor, puede durar años. Te das cuenta de que se pasó si cambió mucho de color o si al rociarlo huele agrio o avinagrado." },
  { p: "¿Cuántas veces me lo pongo?",
    r: "A la mayoría le alcanza con dos a cuatro rociadas, entre cuello, pecho y muñecas. Si es muy intenso, con una o dos sobra; si es una colonia liviana, podés poner más. Mejor quedarse corto y sumar que saturar a los que tenés cerca." },
  { p: "¿Por qué huele distinto que en la tienda?",
    r: "En el local lo olés en papel, en un ambiente lleno de otros aromas y solo en los primeros minutos. En tu piel se suma tu propio olor, y con las horas aparecen el corazón y el fondo. Por eso conviene probarlo en la piel y esperar antes de decidir." },
  { p: "¿Qué es un decant?",
    r: "Es una porción de perfume pasada del frasco original a un frasquito más chico. Sirve para probarlo varios días, en tu piel y en tu rutina, antes de comprar el frasco entero. También es práctico para llevar en la cartera." },
  { p: "¿Qué perfume uso para el verano?",
    r: "Con calor todo se siente más, así que convienen perfumes frescos: cítricos, acuáticos, verdes, florales livianos o con té. Los muy dulces o pesados pueden empalagar. Si igual querés usar uno intenso, aplicá menos y dejalo para la noche." },
  { p: "¿Puedo mezclar dos perfumes?",
    r: "Sí, se llama layering. Funciona mejor cuando uno es simple, por ejemplo una vainilla o un almizcle, y el otro aporta el carácter. Probalo primero en papel o en una zona chica. En la piel, poné primero el más pesado y arriba el más liviano." },
  { p: "¿Dónde me lo pongo?",
    r: "En zonas tibias, donde la piel ayuda a difundirlo: cuello, detrás de las orejas, muñecas, pecho, pliegue del codo. Rociá a unos quince o veinte centímetros y dejalo secar sin frotar. Un toque en la ropa ayuda a que se sienta por más tiempo." },
  { p: "¿Cómo lo guardo para que no se arruine?",
    r: "En un lugar fresco, seco y oscuro: un placard o un cajón, y mejor dentro de su caja. Evitá el baño, la ventana y el auto. Y dejalo siempre bien tapado, para que no le entre aire." },
  { p: "¿Por qué yo no lo siento y los demás sí?",
    r: "Es fatiga olfativa: la nariz deja de registrar los olores que tiene encima todo el tiempo, para estar atenta a los nuevos. No quiere decir que el perfume se haya ido. Antes de ponerte más, preguntale a alguien de confianza si lo sigue sintiendo." },
  { p: "¿Qué son las notas de salida, corazón y fondo?",
    r: "Son las tres etapas del perfume. La salida es lo que olés al rociar y dura minutos. El corazón aparece después y es el carácter del perfume. El fondo es lo que queda en la piel al final del día." },
  { p: "¿Qué es el oud?",
    r: "Es una resina que produce un árbol de Asia cuando lo ataca un hongo. Huele a madera oscura y ahumada, con algo de cuero, y es la nota más emblemática de la perfumería árabe. Como el natural es muy escaso y costoso, la mayoría de los perfumes usa recreaciones." },
  { p: "¿Cuál me conviene para ir a trabajar?",
    r: "Para el trabajo conviene algo que acompañe sin invadir: limpio, fresco o suavemente amaderado, y aplicado con moderación. Pensá que compartís el espacio muchas horas. Los intensos y muy dulces lucen más de noche o al aire libre." },
  { p: "¿Y para salir de noche?",
    r: "De noche, y con temperaturas más bajas, lucen los perfumes cálidos e intensos: ambarados, especiados, dulces, amaderados o con oud. Tienen más cuerpo y dejan estela. Igual, lo importante es que te sientas a gusto llevándolo." },
  { p: "¿Por qué a mi amiga le queda distinto que a mí?",
    r: "Porque cada piel es distinta. La grasitud, la hidratación y la temperatura cambian cómo se desarrolla el perfume, y además cada nariz lo percibe a su manera. Por eso, lo que a otra persona le queda bárbaro hay que probarlo en uno antes de decidir." },
  { p: "¿Este es de hombre o de mujer?",
    r: "Es más una costumbre del mercado que una regla. Las notas no tienen género: hay rosas en perfumes masculinos y maderas en femeninos. Si te gusta cómo te queda, es para vos. En la perfumería árabe, de hecho, muchos aromas se comparten." },
  { p: "¿Qué le regalo a alguien si no sé qué le gusta?",
    r: "Lo más seguro es ir por algo fácil de querer: fresco, limpio o suavemente dulce, sin extremos. Ayuda saber qué perfume usa hoy esa persona o cómo es su estilo. Evitá lo muy intenso o muy particular, salvo que sepas que le gusta." },
  { p: "¿Me lo puedo poner en la ropa?",
    r: "Sí, y suele durar más que en la piel. Rociá desde lejos y probá antes en una parte que no se vea, porque algunos perfumes manchan telas claras o delicadas como la seda. Tené en cuenta que en la ropa el perfume cambia menos con las horas." },
  { p: "¿Qué diferencia hay entre proyección y duración?",
    r: "La duración es cuántas horas sigue en tu piel. La proyección es a qué distancia lo sienten los demás. No siempre van juntas: hay perfumes que duran todo el día pegados a la piel y otros que llenan el ambiente un rato y después se calman." },
  { p: "Hay perfumes que me dan dolor de cabeza. ¿Qué hago?",
    r: "Suele pasar con perfumes muy intensos o con demasiada cantidad. Probá con familias más livianas, menos rociadas y aplicándolo lejos de la cara, por ejemplo en el pecho o en la ropa. Si te pasa con casi todos, lo mejor es consultarlo con un médico." },
  { p: "¿Por qué mi perfume de siempre ahora huele distinto?",
    r: "Puede haber varias razones. Las marcas a veces reformulan, es decir, ajustan la fórmula. También puede ser que tu frasco anterior ya hubiera cambiado con el tiempo, o que tu nariz y tu piel no sean las mismas de hace unos años." }
];

/* ───────────── Adiviná la nota · 36 pistas ───────────── */
window.AC2_ADIV = [
  /* cítricas */
  { pista: "Cítrico cultivado en Calabria, Italia. Huele entre limón y naranja amarga, con un toque floral, y es el que perfuma el té Earl Grey.",
    ok: "Bergamota", o: ["Limón", "Bergamota", "Pomelo", "Mandarina"] },
  { pista: "Cítrico grande, amargo y jugoso. Más seco que la naranja, da una frescura chispeante y enérgica, de desayuno.",
    ok: "Pomelo", o: ["Pomelo", "Naranja", "Lima", "Bergamota"] },
  { pista: "El cítrico más dulce y tierno. Huele a la cáscara que pelás con la mano y que te deja los dedos perfumados.",
    ok: "Mandarina", o: ["Naranja", "Limón", "Mandarina", "Pomelo"] },
  { pista: "Se obtiene destilando la flor del naranjo amargo. Es fresco, verde y luminoso, entre cítrico y floral, con aire a colonia clásica.",
    ok: "Neroli", o: ["Petitgrain", "Jazmín", "Bergamota", "Neroli"] },

  /* flores */
  { pista: "Una de las flores más usadas de la perfumería. Fresca, algo alimonada y con fondo de miel; la variedad damascena se cultiva en Bulgaria y Turquía.",
    ok: "Rosa", o: ["Peonía", "Geranio", "Rosa", "Jazmín"] },
  { pista: "Flor blanca y pequeña que se cosecha al amanecer. Dulce y embriagadora, con un fondo cálido, casi animal.",
    ok: "Jazmín", o: ["Jazmín", "Nardo", "Gardenia", "Ylang-ylang"] },
  { pista: "Flor blanca, carnosa y cremosa, de las más potentes que existen. También se la conoce como tuberosa.",
    ok: "Nardo", o: ["Gardenia", "Jazmín", "Magnolia", "Nardo"] },
  { pista: "Espigas azuladas de los campos del sur de Francia. Limpia, herbal y algo alcanforada, es la base de la familia fougère.",
    ok: "Lavanda", o: ["Romero", "Lavanda", "Salvia", "Violeta"] },
  { pista: "No se usa la flor sino el rizoma, secado durante años. Empolvado y elegante, con algo de zanahoria y de lápiz labial.",
    ok: "Iris", o: ["Violeta", "Heliotropo", "Mimosa", "Iris"] },
  { pista: "Flor amarilla de islas tropicales como las Comoras. Cremosa, dulce y exótica, con un toque de banana.",
    ok: "Ylang-ylang", o: ["Frangipani", "Tiaré", "Ylang-ylang", "Magnolia"] },

  /* frutas */
  { pista: "Fruta de carozo de piel aterciopelada, la clásica de la lata en almíbar. En un perfume da un efecto jugoso, cremoso y suave.",
    ok: "Durazno", o: ["Damasco", "Durazno", "Mango", "Ciruela"] },
  { pista: "Fruto de una palmera. Lechoso y cremoso, huele a bronceador, a playa y a postre tropical.",
    ok: "Coco", o: ["Coco", "Vainilla", "Almendra", "Ananá"] },
  { pista: "Huele a la fruta, pero también a la hoja y a la savia del árbol: verde, lechoso y dulce, de siesta de verano.",
    ok: "Higo", o: ["Pera", "Melón", "Higo", "Coco"] },

  /* especias */
  { pista: "Corteza de un árbol que se enrolla al secarse. Cálida, dulce y un poco picante, huele a arroz con leche.",
    ok: "Canela", o: ["Clavo de olor", "Nuez moscada", "Cardamomo", "Canela"] },
  { pista: "Semillas guardadas en una cápsula verde. Especia fresca, alimonada, casi fría, que perfuma el café en los países árabes.",
    ok: "Cardamomo", o: ["Cardamomo", "Jengibre", "Comino", "Anís"] },
  { pista: "Los hilos rojos de una flor, la especia más cara del mundo. En perfume huele a cuero, amargo y algo metálico.",
    ok: "Azafrán", o: ["Cúrcuma", "Azafrán", "Pimentón", "Canela"] },
  { pista: "No es lo que su nombre dice, sino una baya de árboles sudamericanos. Chispeante, fresca y apenas frutal, abre muchos perfumes modernos.",
    ok: "Pimienta rosa", o: ["Pimienta negra", "Enebro", "Jengibre", "Pimienta rosa"] },
  { pista: "Capullo seco de una flor. Picante, cálido y algo medicinal; recuerda al consultorio del dentista y se pincha en naranjas para perfumar.",
    ok: "Clavo de olor", o: ["Nuez moscada", "Canela", "Clavo de olor", "Pimienta negra"] },

  /* maderas */
  { pista: "Madera cremosa, lechosa y suave, sin aspereza. La más célebre viene de la India y se usa desde hace siglos en templos.",
    ok: "Sándalo", o: ["Cedro", "Sándalo", "Vetiver", "Guayaco"] },
  { pista: "Madera seca y limpia. Huele a lápiz recién afilado y a ropero antiguo.",
    ok: "Cedro", o: ["Cedro", "Pino", "Sándalo", "Ciprés"] },
  { pista: "Raíz de un pasto tropical que se cultiva en Haití. Terroso, seco y ahumado a la vez, es un clásico de la perfumería masculina.",
    ok: "Vetiver", o: ["Pachulí", "Musgo de roble", "Vetiver", "Cedro"] },
  { pista: "Hoja de un arbusto asiático que se seca antes de destilar. Terrosa, húmeda y oscura, con algo de cacao; símbolo de los años 60 y 70.",
    ok: "Pachulí", o: ["Vetiver", "Musgo de roble", "Tabaco", "Pachulí"] },
  { pista: "Resina oscura que un árbol asiático produce para defenderse de un hongo. Densa, animal y ahumada: el tesoro de la perfumería árabe.",
    ok: "Oud", o: ["Oud", "Sándalo", "Incienso", "Guayaco"] },

  /* resinas */
  { pista: "Lágrimas de resina de un árbol de Arabia y el este de África. Al quemarse da un humo fresco, alimonado y mineral, con olor a templo.",
    ok: "Incienso", o: ["Mirra", "Benjuí", "Incienso", "Elemí"] },
  { pista: "Resina rojiza, amarga y medicinal, con calidez balsámica. En la Antigüedad se usaba en ungüentos y para embalsamar.",
    ok: "Mirra", o: ["Incienso", "Mirra", "Opoponax", "Ládano"] },
  { pista: "Resina de un árbol del sudeste asiático. Dulce y avainillada, con algo de caramelo, redondea los fondos cálidos.",
    ok: "Benjuí", o: ["Benjuí", "Mirra", "Ládano", "Elemí"] },
  { pista: "Resina pegajosa de la jara, un arbusto del Mediterráneo. Oscura y cálida, con aire a cuero, es el corazón de los acordes ambarados.",
    ok: "Ládano", o: ["Benjuí", "Estoraque", "Mirra", "Ládano"] },

  /* dulces */
  { pista: "Fruto de una orquídea trepadora que se cura durante meses. Dulce, cálida y cremosa: puro olor a repostería.",
    ok: "Vainilla", o: ["Haba tonka", "Vainilla", "Caramelo", "Benjuí"] },
  { pista: "Semilla negra y arrugada de un árbol sudamericano, rica en cumarina. Huele entre almendra, heno y tabaco dulce.",
    ok: "Haba tonka", o: ["Vainilla", "Almendra", "Haba tonka", "Cacao"] },
  { pista: "Azúcar llevada al fuego hasta dorarse. Tostado y dulce, con un punto amargo: estrella de los perfumes que huelen a postre.",
    ok: "Caramelo", o: ["Caramelo", "Miel", "Praliné", "Vainilla"] },
  { pista: "La hacen las abejas. Dulce y densa, con algo de cera, de flores y un toque animal.",
    ok: "Miel", o: ["Caramelo", "Dátil", "Jarabe de arce", "Miel"] },

  /* almizcles, animales y acordes árabes */
  { pista: "Grupo de moléculas de laboratorio que queda en el fondo del perfume. Huele a ropa limpia y a piel recién bañada; es suave, algodonoso, y alarga la vida del perfume.",
    ok: "Almizcle blanco", o: ["Aldehídos", "Iris", "Almizcle blanco", "Ámbar gris"] },
  { pista: "Se forma dentro del cachalote y madura años flotando en el mar. Salino, dulce y animal, hoy casi siempre se recrea.",
    ok: "Ámbar gris", o: ["Castóreo", "Ámbar gris", "Civeta", "Almizcle"] },
  { pista: "No es una materia sino un acorde: ládano, benjuí y vainilla juntos dan esta nota dorada, cálida y dulce de los perfumes orientales.",
    ok: "Ámbar", o: ["Incienso", "Miel", "Ámbar gris", "Ámbar"] },
  { pista: "No se destila de ninguna piel: se arma con abedul ahumado, resinas y moléculas. Recuerda a una campera nueva o a una montura.",
    ok: "Cuero", o: ["Cuero", "Tabaco", "Incienso", "Oud"] },
  { pista: "Sale de hojas curadas, no del humo. Dulce, con algo de miel, heno y fruta seca, les da calidez a los perfumes de otoño e invierno.",
    ok: "Tabaco", o: ["Cuero", "Haba tonka", "Tabaco", "Café"] }
];
