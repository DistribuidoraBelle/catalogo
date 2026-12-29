# Efecto Khamrah · VIDEO 1 — plan para retomar (2026-12-29)

**Pedido de Ger (2026-12-29): "me gustó, armá el video".** Si la sesión se corta, retomar desde acá SIN preguntar de nuevo:
armar el video 1 completo con el guion de `guiones.md` (versión 3 «Efecto Khamrah»), en el MISMO estilo y motor de la prueba
del ascensor v4 (`prueba-ascensor/`: `lib.js` personajes + humo, `fondos.js`, `escena.js` línea de tiempo; dibujo plano por código,
nada de IA de imagen/video). Al terminar: revisar cuadro por cuadro (hoja de cuadros + transcripción del audio), mandarlo, pedir
portada y texto si los quiere (texto de Instagram SIEMPRE en bloque de código).

## Cambios que pidió Ger sobre la prueba (aplicar en el video entero)
1. **Voces del señor y del nene: más naturales.** La del señor (Abuelo Ramón) y la del nene (Lucía subida +26 %) sonaban raras.
   Probar otras voces / diseñar voces naturales; el nene NO con tono subido tipo ardilla.
2. **Tomi en el ascensor NO se apena: está FELIZ de que lo huelan rico.** Nada de gota de transpiración ni mirar el techo
   incómodo: sonrisa orgullosa, pecho inflado, cejas arriba, se acomoda el pelo / guiña.
3. Todo lo de la v4 queda: humareda dorada (pasa detrás de las cabezas, la punta llega a la nariz), brazos tipo manguera,
   cuellos con cuello de ropa, reja tijera, gestos, barrido entre escenas.

## Escenas que faltan (orden del guion, ~60 s)
| # | Escena | Qué dibujar nuevo |
|---|---|---|
| 1 | Baño (espejo, pssst, guiño) | HECHA en la prueba |
| 2 | Ascensor (vecinos, canela / dátil / postre) | HECHA en la prueba (cambiar Tomi feliz) |
| 3 | La calle: un perro lo sigue, después dos perros y una paloma | vereda de barrio (árboles, baldosas, frentes), perros caricatura con cola que se mueve, paloma, Tomi caminando de costado |
| 4 | La abuela de la parada: "Nene, pasame la receta de esa torta" / "Es un perfume, señora" / "…¿y el perfume me lo pasás?" | parada de colectivo, abuela (cárdigan floreado, perlas, cartera), voz de abuela natural; Tomi habla (voz joven) |
| 5 | La oficina: compañeros lo rodean; jefe "Tomás. ¿Qué te pusiste?" … "Mañana me traés uno." | escritorios, compu, plantita, 3 compañeros, jefe con corbata |
| 6 | Khamrah héroe: frasco + canela y dátiles, cartel KHAMRAH · 2022, "Khamrah. En árabe quiere decir embriaguez. Ahora entendés por qué." | frasco grande dibujado (función `khamrah()`), notas flotando, humareda |
| 7 | Al otro día: Khamrah vacío, agarra Qahwa del estante, pssst | estante del baño con los frascos; dibujar frasco de Qahwa (marrón café) |
| 8 | Cafetería: barista frena la máquina, "Café… cardamomo… jengibre… ¿Vos sos barista?" "No." (le tira el delantal) "Ahora sí." — la fila lo huele a él | barra, máquina de espresso, pizarra, clientes en fila |
| 9 | Qahwa héroe: cartel KHAMRAH QAHWA · 2023, "El mismo Khamrah… con café recién tostado." | frasco Qahwa grande + granos de café |
| 10 | Estante a la noche: quedan tres, uno casi negro; "Le quedaban tres más. Y uno… era peligroso." + texto "¿Vos cuál usarías?" | estante con Dukhan (negro), Mira, Waha |
| 11 | Cierre: B de Belle + distribuidorabelle.com (voz) | usar la B de siempre (`cierre-b3d/` o `finC.py`) |

## Cómo se arma
- Motor: copiar `prueba-ascensor/` a `video1/` y sumar una función por escena en `escena.js` (cada una con su rango de tiempo) y sus fondos en `fondos.js`.
- Voces: `tts.py` (ElevenLabs por el proxy, `xi-api-key: x`; recortar silencios; verificar cada línea con scribe). Narrador: Lucas `re0TIEv8CfCZJ9nnGeLn`.
- Bocas: `env.js` (envolvente de cada voz). Efectos: `sfx.py` / `sfx2.py`. Música: `/v1/music` (pizzicato de comedia, a todo volumen desde el primer cuadro).
- Render: `rend.js index.html A B fr` en 4 tandas en paralelo (BORRAR cuadros antes de regrabar un tramo). Mezcla: `mezcla.py`.
- Los videos NO van al repo: se mandan desde el scratchpad.

## Voces nuevas (2026-12-29)
- Señor: 3 voces diseñadas y guardadas en ElevenLabs: 1 = `mezO8fhkBo7JtaH8p8AW`, 2 = `TFwDG5NFrvnM5Nh1U5AG`, 3 = `7BB70IfA1FcWz3PTaZWr` ("Khamrah viejo_0/1/2").
- Nene (ElevenLabs no deja diseñar voces de chicos): A = Julieta `YLtqUTaEXb7a9MAYuJu4` sin tocar, B = Julieta +8 % de tono, C = Libby `Wu9A8zlwvFHoEpuX7MGo` +8 %.
- Se le mandaron a Ger las 6 opciones (señor 1-2-3, nene A-B-C). Si no eligió: usar señor 1 y nene B.
