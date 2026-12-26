# Cierre de la serie Rabanne: B 3D + web (2026-12-26)
Ger: "la B quedó horrible, como si fuera un Word; hacela según el tema, más seria y elegante, con mejor letra".
- `b.html` (three.js 0.170, servido por http: `python3 -m http.server 8766`) extruye la B del logo (`b.json` = contorno de
  `marketing/marca/logoB_white.png` con sus huecos) con biselado. Cara = degradé metálico (oro o cromo, `?tema=oro|plata`) + barniz;
  cantos de metal que reflejan el fondo del tema. Entra girando y la recorre un brillo. `node bshot.js <tema> <desde> <hasta> <carpeta>`
  saca los cuadros transparentes (1080×1080) que se pegan sobre la escena F en (0, 360).
- `finF.py <index.html> <oro|plata>` arma la escena F: fondo del tema oscurecido al centro, "LOS ENCONTRÁS EN" en Cinzel con un filete,
  la web en Cormorant Garamond con relleno metálico y "DISTRIBUIDORA DE PERFUMES" debajo. Sin píldora ni letra Montserrat.
