# Papá Noel · "¡Vos! ¡Sí, vos!" (2026-12-20)
Video de Papá Noel que mandó Ger (no está en el repo: los videos no se suben) con voz nueva y cierre navideño.
- Voz: toma de "Abuelo Ramón" (`eleven_v4`) → timbre de "Jerry B. - Santa Claus" con `eleven_voice_changer_v2` → 4 semitonos
  abajo con `rubberband` (pitch 0.8, formantes corridos). "Belle" se dice **"Bel"**: se pegó solo esa palabra de otra toma
  (estirada al mismo largo) para no pagar otra sincronización de la boca (`sync-lipsync-v3`, flujo `OBHZLvCHITqoy2p0PBwn`).
- Cierre (3,3 s): `cierre-feliz-navidad.html` (usa los dibujos de `navidad/arte.js`: luces, bolitas, duende, cascanueces,
  bastones, acebo, nieve) + la B. del logo pintada como bastón de caramelo con nieve (`Bcane.png`, se arma desde
  `marketing/marca/logoB_yellow.png`: rayas rojas y blancas dentro de la B + contorno de tinta). Cuadros: `node render-cierre.js 100 cierre-feliz-navidad.html`.
- Ger rechazó un primer cierre con letras doradas sobre la foto borrosa ("parece hecho en Word"): **cierres con colores y dibujos temáticos, estilo del sitio.**
