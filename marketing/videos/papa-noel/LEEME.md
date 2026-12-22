# Papá Noel · "¡Vos! ¡Sí, vos!" (2026-12-20)
Video de Papá Noel que mandó Ger (no está en el repo: los videos no se suben) con voz nueva y cierre navideño.
- Voz: toma de "Abuelo Ramón" (`eleven_v4`) → timbre de "Jerry B. - Santa Claus" con `eleven_voice_changer_v2` → 4 semitonos
  abajo con `rubberband` (pitch 0.8, formantes corridos). "Belle" se dice **"Bel"**: se pegó solo esa palabra de otra toma
  (estirada al mismo largo) para no pagar otra sincronización de la boca (`sync-lipsync-v3`, flujo `OBHZLvCHITqoy2p0PBwn`).
- Cierre (3,3 s): `cierre-feliz-navidad.html` (usa los dibujos de `navidad/arte.js`: luces, bolitas, duende, cascanueces,
  bastones, acebo, nieve) + la B. del logo pintada como bastón de caramelo con nieve (`Bcane.png`, se arma desde
  `marketing/marca/logoB_yellow.png`: rayas rojas y blancas dentro de la B + contorno de tinta). Cuadros: `node render-cierre.js 100 cierre-feliz-navidad.html`.
- Ger rechazó un primer cierre con letras doradas sobre la foto borrosa ("parece hecho en Word"): **cierres con colores y dibujos temáticos, estilo del sitio.**

## v4 (2026-12-22) — la que vale
Ger sobre la v3: la voz "parece un demonio" (el voice changer + bajarle el tono corriendo los formantes) y el cierre en una
pantalla aparte "horrible". Quiere: **la voz del principio (abuelo simpático), apenas más grave** y **"¡Feliz Navidad!" + Belle
abajo SOBRE el mismo video de Papá Noel**, de mejor calidad.
- Voz: toma original de "Abuelo Ramón" con "Bel" pegado de otra toma de la MISMA voz; `rubberband=pitch=0.88:formant=preserved`
  (de 214 a 189 Hz). **Para bajar una voz sin que suene a monstruo: `formant=preserved` y no más de ~2 semitonos; nada de voice changer.**
- Imagen: video escalado a 1080×1920 (lanczos + enfoque suave); el último 1,27 s va en cámara lenta (`minterpolate`, ×2) para
  que el texto se lea. `texto-sobre-video.html` (fondo transparente, `render-texto.js 80`) se pega desde los 6,3 s: degradado
  oscuro abajo, "¡Feliz Navidad!" en letras de colores con contorno (SIN gorritos de nieve en las letras: la N parecía Ñ),
  estrellitas, y la B pintada de bastón de caramelo en su medallón + "DISTRIBUIDORA Belle".
