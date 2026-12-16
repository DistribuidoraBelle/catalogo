# Rayhaan · todo siempre en movimiento (2026-12-16)

Pedido de Ger: "que en todo momento del video todos los dibujos se muevan, que no se queden quietos como foto"
(el lobo terminaba de aullar y quedaba congelado ~5 s; el león ~3 s al volver a acostarse).

**Regla para las próximas filas:** ningún tramo con el personaje quieto. Si el clip de Kling termina antes que su parte o
termina en una pose fija, se sigue moviendo con un ida y vuelta suave (coseno) dentro de un tramo del mismo clip donde
el personaje se mueve poco y natural (león: girar la cabeza sonriendo; tucán: aleteo).
**Lobo (corregido el mismo día, Ger: "se ve rara la cara, como que se tilda, y mueve la cabeza arriba y abajo tres veces, queda raro"):
nada de ida y vuelta repetido.** Aúlla una vez y después baja la cabeza UNA vez, despacio, hasta que cambia la caja (el tramo del
clip de 6,6 a 8,1 s al revés, estirado con `minterpolate`). Y todo el clip pasa por `minterpolate` a 30 cuadros: con `fps=30`
se repetía un cuadro de cada cuatro y la cara se "tildaba". **Regla: nunca repetir el mismo gesto en bucle; y siempre
`minterpolate` (no `fps=30`) al pasar un clip de 24 a 30 cuadros.** La intro y el cierre también se mueven todo el tiempo: la cámara se desliza despacio sobre la estantería, las letras
de los títulos y de RAYHAAN se mecen, la B. del final respira y el cartel de la web flota (ya está en `../prueba/index.html`).

Cómo se arregló sobre los videos ya aprobados, sin rehacer el audio (se había perdido con el cambio de máquina):
- `build.py <1|2>` lee el video final que tenía Ger y reemplaza solo esos tramos.
- Personajes: `patch.py › comp` = cuadro final + (fondo nuevo − fondo viejo) solo donde el final coincide con el fondo viejo
  (los carteles, notas y títulos quedan intactos). El fondo viejo se regenera igual que antes y coincide casi pixel a pixel.
- Intro (cuadros 0–116) y cierre (fila 1 desde el cuadro 1372, fila 2 desde el 1588) se vuelven a dibujar con el motor (`rend2.js`).
- Piezas: estantería = recorte centrado de la imagen del flujo de ElevenLabs (no estirada), letras RAYHAAN = la segunda
  variante del nodo de letras, B. = la variante de frente.
