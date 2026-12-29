# Efecto Khamrah · prueba de la escena del ascensor (2026-12-29)

Escena de prueba (13,2 s) dibujada y animada 100 % por código, sin IA de imagen ni de video.
- `index.html` + `escena.js`: todo el dibujo (personajes, baño, ascensor, frasco de Khamrah) y la animación; `render(t)` dibuja el cuadro del segundo t.
- `env.js`: envolvente de cada voz (para mover las bocas).
- `rend.js index.html A B fr`: graba los cuadros A..B (OJO: saltea los que ya existen; borrarlos antes de regrabar).
- `tts.py voces.json`: voces de ElevenLabs (narrador Lucas, vecina Belle Femenina, señor Abuelo Ramón, nene = Lucía subida de tono +26 %; la toma del señor que vale es la que dice "No... es dátil" con estabilidad .3).
- `sfx.py`: efectos (spray, puertas, pasos, motor, whoosh, sniff, gota, ding). Música: /v1/music, pizzicato de comedia.
- `mezcla.py`: mezcla con numpy (voces niveladas, música que baja bajo las voces y se corta en el silencio antes del giro).
Los audios y cuadros NO van al repo: se regeneran.

## Versión 3 (2026-12-29)
- El código se partió en `lib.js` (personajes, humo, utilidades), `fondos.js` (baño, pasillo, ascensor con reja tijera) y `escena.js` (línea de tiempo y cámaras).
- Humo dorado como el frasquito viajero del catálogo (`humo()` / `humoSube()`: tres trazos con degradé + turbulencia + nubecitas).
- Gestos (mano al pecho, dedo arriba, el nene que señala), párpados, cejas y cabeza que acompañan la voz, barrido entre el baño y el pasillo.
- `prueba-3d/`: la prueba en Three.js que se descartó (los personajes quedaban como muñecos). Necesita `npm pack three@0.170.0` y un servidor local.

## Versión 4 (2026-12-29, Ger: "la estela recta y fea", "los brazos y el cuello raros")
- Humo: `humo()` ahora es una humareda de bocanadas blandas que fluyen y se arremolinan (filtro `humo2`). En el ascensor sale como columna detrás de Tomi, pasa POR DETRÁS de las cabezas (`arcoHumo`) y solo la punta fina llega por delante a cada nariz.
- Brazos: una sola curva tipo manguera (hombro → codo → mano), manga con puño, mano tipo mitón con pulgar, el hombro se funde con el torso.
- Cuello de verdad (entra al torso) + cuello de la ropa por delante (`cuelloRopa`: buzo, bufanda, camisa, campera, uniforme, tapado).
