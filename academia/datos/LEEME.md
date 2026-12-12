# Academia Belle · contenido (datos)

El motor (`academia/academia.js`) dibuja; acá va SOLO el contenido, en archivos de datos:

- `salas-1.js` (salas 1 a 6), `salas-2.js` (7 a 12), `salas-3.js` (13 a 18)
- `extras.js` (gimnasio de la nariz, glosario, mitos, preguntas de clientes, "adiviná la nota")

Comprobar un archivo: `node academia/datos/validar.js academia/datos/<archivo>.js` (tiene que terminar en `OK`).

## Reglas de escritura (para TODO el contenido)

- Español de Argentina, de vos ("probá", "fijate"), cálido y claro. Frases cortas. Sin relleno ni frases hechas.
  Lo lee alguien que revende perfumes y quiere aprender: cada pieza tiene que dejarle algo que pueda usar o contar.
- **Solo hechos bien establecidos.** Si no estás seguro de una fecha, un nombre o una cifra, decilo en general
  ("hacia fines del siglo XIX") o no lo pongas. Nada inventado. Nada de precios.
- No hablar mal de ninguna marca. No decir que un perfume "es igual a" o "es copia de" otro de marca.
- No afirmar nada sobre cómo trabaja Distribuidora Belle (envíos, pagos, cambios, garantías, stock, si es original).
- No prometer resultados exactos como garantía ("dura 12 horas"): usar "suele", "en general", "depende de la piel".
- Palabras prohibidas: "goloso", "golosa" (usar "dulce"). No usar "regalo" para hablar de ofertas o promociones.
- Sin emojis. Sin HTML. Texto plano; las comillas dentro del texto, simples o «». No usar los signos < >.
- Términos en otro idioma, con su explicación la primera vez (sillage = la estela que deja).

## Una sala

```js
(window.AC2_SALAS = window.AC2_SALAS || {}).ID_DE_LA_SALA = {
  intro: "2 o 3 frases que reciben al visitante y le dicen qué va a ver.",
  piezas: [                         // entre 9 y 12 piezas (vitrinas)
    { e: "3000 a. C.",              // etiqueta de la vitrina: época, tipo o categoría. Hasta 24 caracteres
      t: "Título de la pieza",      // hasta 50 caracteres
      x: "Texto: entre 45 y 85 palabras, con lo esencial y un ejemplo concreto.",
      notas: ["incienso", "mirra"], // opcional: hasta 5 notas o materias que nombra la pieza, en minúscula
      dato: "Opcional: un dato curioso, en una frase." }
  ],
  oler: { txt: "Una frase: qué buscar con la nariz en estos perfumes.",
          notas: ["oud", "rosa", "azafrán"] },   // 2 a 6 notas en minúscula: el motor busca perfumes del catálogo que las tengan
  ejercicio: { t: "Título del ejercicio", x: "Para qué sirve, en una frase.",
               pasos: ["Paso 1…", "Paso 2…", "Paso 3…"],   // 3 a 5 pasos, con cosas que hay en cualquier casa o con los perfumes propios
               tip: "Opcional: un consejo." },
  sabias: "Un dato para contarle a un cliente (1 o 2 frases).",
  quiz: [                           // exactamente 6 preguntas, todas se responden con lo que dice la sala
    { p: "Pregunta", o: ["opción", "opción", "opción", "opción"],   // 4 opciones cortas y creíbles
      ok: 2,                        // posición de la correcta (0 a 3). Repartir: que no caiga siempre en la misma
      x: "Por qué es esa (1 o 2 frases)." }
  ]
};
```

## extras.js

```js
window.AC2_GIM = [      // 30 ejercicios para entrenar la nariz, de fácil a difícil
  { t: "Título", nivel: "Fácil" | "Medio" | "Difícil", min: 5, mat: "Qué necesitás",
    pasos: ["…", "…", "…"], que: "Qué entrenás (1 frase)" } ];
window.AC2_GLOS = [     // entre 150 y 180 términos, de la A a la Z
  { t: "Acorde", d: "Definición clara en 1 o 2 frases." } ];
window.AC2_MITOS = [    // 24 afirmaciones para "¿verdadero o falso?" (mitad y mitad)
  { m: "Afirmación que se escucha seguido", v: false, x: "Explicación (1 o 2 frases)." } ];
window.AC2_PREG = [     // 24 preguntas que hace un cliente, con una respuesta lista para decir
  { p: "¿Por qué a mí no me dura?", r: "Respuesta de 2 a 4 frases." } ];
window.AC2_ADIV = [     // 36 pistas para "adiviná la nota"
  { pista: "Descripción de a qué huele y de dónde sale, sin nombrarla", ok: "Vainilla",
    o: ["Vainilla", "Canela", "Haba tonka", "Caramelo"] } ];   // 4 opciones; "ok" tiene que estar entre ellas, en cualquier posición
```
