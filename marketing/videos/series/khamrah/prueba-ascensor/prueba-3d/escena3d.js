// Efecto Khamrah · prueba 3D del ascensor (Three.js, todo por código)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
RectAreaLightUniformsLib.init();

const scene = new THREE.Scene();
scene.background = new THREE.Color('#1a1210');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

// ---------- texturas por código ----------
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function rnd(s) { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function madera(base, oscura, clara, seed) {
  return lienzo(512, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = rnd(seed + i) * w, a = 6 + rnd(seed + i * 3) * 30;
      g.strokeStyle = i % 3 ? oscura : clara; g.globalAlpha = .12 + rnd(i * 7 + seed) * .22; g.lineWidth = 1 + rnd(i + 99) * 3;
      g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y / 90 + i) * a * .3 + Math.sin(y / 23 + i * 2) * 2, y);
      g.stroke();
    }
    // nudos
    for (let k = 0; k < 5; k++) { const cx = rnd(seed + k * 31) * w, cy = rnd(seed + k * 17) * h; for (let r = 4; r < 40; r += 5) { g.globalAlpha = .18; g.strokeStyle = oscura; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, r * .6, r * 1.8, 0, 0, 7); g.stroke(); } }
    g.globalAlpha = 1;
  });
}
function goma() {
  const t = lienzo(512, 512, (g, w, h) => {
    g.fillStyle = '#2f2833'; g.fillRect(0, 0, w, h);
    for (let y = 16; y < h; y += 32) for (let x = 16 + (y / 32 % 2) * 16; x < w; x += 32) { const gr = g.createRadialGradient(x - 3, y - 3, 1, x, y, 10); gr.addColorStop(0, '#5d5266'); gr.addColorStop(1, '#2f2833'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); return t;
}
function plafon() { return lienzo(256, 256, (g, w, h) => { g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e4d3a0'; g.lineWidth = 6; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); } }); }
function texto(txt, w, h, bg, fg, size) { return lienzo(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '700 ' + size + 'px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2); }); }
function diario() { return lienzo(512, 360, (g, w, h) => { g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1a3a'; g.font = '900 54px Georgia'; g.fillText('EL DIARIO', 26, 66); g.fillRect(26, 80, 460, 4); g.fillStyle = '#b9b2a2'; g.fillRect(26, 104, 200, 140); g.fillStyle = '#8f897c'; for (let i = 0; i < 8; i++) g.fillRect(246, 108 + i * 18, 230 - (i % 3) * 30, 8); for (let i = 0; i < 5; i++) g.fillRect(26, 262 + i * 18, 450 - (i % 2) * 80, 8); }); }

// ---------- materiales ----------
const M = (c, r = .6, m = 0, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, extra));
const MAT = {
  madera: new THREE.MeshStandardMaterial({ map: madera('#b5703b', '#6e3d1a', '#d99a5e', 1), roughness: .45, metalness: 0 }),
  maderaP: new THREE.MeshStandardMaterial({ map: madera('#c47e46', '#7a4520', '#e3a66a', 7), roughness: .38, metalness: 0 }),
  maderaO: new THREE.MeshStandardMaterial({ map: madera('#8a4f27', '#4e2a12', '#b06a36', 3), roughness: .5 }),
  bronce: M('#d6a046', .28, 1),
  piso: new THREE.MeshStandardMaterial({ map: goma(), roughness: .85 }),
  espejo: M('#cfe1e4', .03, 1),
  techo: M('#6e3d1a', .7),
  luz: new THREE.MeshStandardMaterial({ map: plafon(), emissive: '#fff1c8', emissiveIntensity: 2.2, emissiveMap: plafon() }),
};

// ---------- el ascensor ----------
const CW = 2.1, CD = 1.7, CH = 2.5; // ancho, profundidad, alto
const cab = new THREE.Group(); scene.add(cab);
function caja(w, h, d, mat, x, y, z, sombra = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = sombra; cab.add(m); return m; }
function rcaja(w, h, d, r, mat, x, y, z) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = true; cab.add(m); return m; }
// piso, techo, paredes
caja(CW, .04, CD, MAT.piso, 0, -.02, -CD / 2, false);
caja(CW, .06, CD, MAT.techo, 0, CH + .03, -CD / 2, false);
caja(CW, CH, .05, MAT.madera, 0, CH / 2, -CD, false);
caja(.05, CH, CD, MAT.madera, -CW / 2, CH / 2, -CD / 2, false);
caja(.05, CH, CD, MAT.madera, CW / 2, CH / 2, -CD / 2, false);
// paneles en relieve
function paneles(eje) {
  const marco = MAT.maderaO;
  if (eje == 'fondo') {
    for (let i = 0; i < 3; i++) { const x = -CW / 2 + CW / 6 + i * CW / 3; rcaja(CW / 3 - .14, 1.35, .04, .015, MAT.maderaP, x, 1.65, -CD + .045); rcaja(CW / 3 - .14, .62, .04, .015, MAT.maderaP, x, .45, -CD + .045); }
    caja(CW, .06, .05, marco, 0, .9, -CD + .05);
  } else {
    const sx = eje == 'izq' ? -CW / 2 + .045 : CW / 2 - .045;
    for (let i = 0; i < 2; i++) { const z = -CD / 4 - i * CD / 2; rcaja(.04, 1.35, CD / 2 - .14, .015, MAT.maderaP, sx, 1.65, z); rcaja(.04, .62, CD / 2 - .14, .015, MAT.maderaP, sx, .45, z); }
  }
}
paneles('fondo'); paneles('izq'); paneles('der');
// espejo
const esp = new THREE.Mesh(new THREE.PlaneGeometry(.9, .95), MAT.espejo); esp.position.set(0, 1.72, -CD + .075); cab.add(esp);
rcaja(.98, 1.03, .03, .01, MAT.bronce, 0, 1.72, -CD + .06);
// pasamanos
function barra(x1, y1, z1, x2, y2, z2, r, mat) { const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 16), mat); m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(b); m.rotateX(Math.PI / 2); m.castShadow = true; cab.add(m); return m; }
barra(-CW / 2 + .1, .95, -CD + .09, CW / 2 - .1, .95, -CD + .09, .022, MAT.bronce);
barra(-CW / 2 + .09, .95, -.25, -CW / 2 + .09, .95, -CD + .1, .022, MAT.bronce);
barra(CW / 2 - .09, .95, -.25, CW / 2 - .09, .95, -CD + .1, .022, MAT.bronce);
// botonera con números
const bot = rcaja(.03, .55, .16, .01, MAT.bronce, CW / 2 - .045, 1.2, -.32);
const disp = new THREE.Mesh(new THREE.PlaneGeometry(.11, .08), new THREE.MeshStandardMaterial({ map: texto('3', 64, 48, '#1d1a3a', '#ff9d4d', 40), emissive: '#ff9d4d', emissiveIntensity: .5, emissiveMap: texto('3', 64, 48, '#000', '#ff9d4d', 40) }));
disp.position.set(CW / 2 - .065, 1.4, -.32); disp.rotation.y = -Math.PI / 2; cab.add(disp);
for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .02, 20), i == 1 ? new THREE.MeshStandardMaterial({ color: '#ffe07a', emissive: '#ffcf4d', emissiveIntensity: 1.4 }) : M('#f3eee0', .3)); b.rotation.z = Math.PI / 2; b.position.set(CW / 2 - .065, 1.28 - i * .08, -.32); cab.add(b); }
// chapa de capacidad
const chapa = new THREE.Mesh(new THREE.PlaneGeometry(.2, .1), new THREE.MeshStandardMaterial({ map: texto('4 PERS · 300 KG', 256, 128, '#e9d9a6', '#1d1a3a', 28), roughness: .4, metalness: .3 })); chapa.position.set(-.62, 1.05, -CD + .07); cab.add(chapa);
// plafón de luz
const pl = new THREE.Mesh(new THREE.BoxGeometry(.9, .03, .7), MAT.luz); pl.position.set(0, CH - .005, -CD / 2); cab.add(pl);
// zócalo y molduras
caja(CW, .08, .06, MAT.maderaO, 0, .04, -CD + .05); caja(.06, .08, CD, MAT.maderaO, -CW / 2 + .05, .04, -CD / 2); caja(.06, .08, CD, MAT.maderaO, CW / 2 - .05, .04, -CD / 2);
caja(CW, .1, .08, MAT.maderaO, 0, CH - .05, -CD + .06); caja(.08, .1, CD, MAT.maderaO, -CW / 2 + .06, CH - .05, -CD / 2); caja(.08, .1, CD, MAT.maderaO, CW / 2 - .06, CH - .05, -CD / 2);

// ---------- luces ----------
scene.add(new THREE.HemisphereLight('#ffe9c4', '#3a2618', .55));
const rect = new THREE.RectAreaLight('#fff1c8', 6, .9, .7); rect.position.set(0, CH - .03, -CD / 2); rect.lookAt(0, 0, -CD / 2); scene.add(rect);
const spot = new THREE.SpotLight('#ffe8b8', 26, 6, .95, .7, 1.4); spot.position.set(0, CH - .08, -CD / 2 + .1); spot.target.position.set(0, 0, -CD / 2 + .2); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.radius = 8; spot.shadow.bias = -.0004; scene.add(spot, spot.target);
const fill = new THREE.DirectionalLight('#cfe0ff', .6); fill.position.set(-1.5, 1.6, 3); fill.castShadow = true; fill.shadow.mapSize.set(1024, 1024); fill.shadow.camera.left = -2; fill.shadow.camera.right = 2; fill.shadow.camera.top = 3; fill.shadow.camera.bottom = -1; fill.shadow.radius = 6; scene.add(fill);

// ---------- personajes (caricatura 3D) ----------
const INK = '#1d1a3a';
function malla(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
function capsula(r, l, mat) { return malla(new THREE.CapsuleGeometry(r, l, 8, 20), mat); }
function esfera(r, mat, sx = 1, sy = 1, sz = 1) { const m = malla(new THREE.SphereGeometry(r, 40, 28), mat); m.scale.set(sx, sy, sz); return m; }
function piel(c) { return new THREE.MeshPhysicalMaterial({ color: c, roughness: .55, sheen: .4, sheenColor: new THREE.Color('#ffb6a0'), clearcoat: .05 }); }
function tela(c, r = .85) { return new THREE.MeshStandardMaterial({ color: c, roughness: r }); }
const OJO = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .15, clearcoat: 1 });
const PUP = new THREE.MeshPhysicalMaterial({ color: '#1b1626', roughness: .2, clearcoat: 1 });

function ojo(g, x, y, z, s, mira) {
  const o = new THREE.Group(); o.position.set(x, y, z);
  o.add(esfera(.042 * s, OJO, 1, 1.15, .7));
  const p = esfera(.022 * s, PUP, 1, 1.15, .6); p.position.set(mira[0] * .018 * s, mira[1] * .018 * s, .022 * s); o.add(p);
  const b = esfera(.007 * s, new THREE.MeshBasicMaterial({ color: '#fff' })); b.position.set(mira[0] * .018 * s + .008 * s, mira[1] * .018 * s + .012 * s, .036 * s); o.add(b);
  g.add(o); return o;
}
function persona(o) {
  const P = new THREE.Group();
  const sk = piel(o.piel), top = tela(o.top), pant = tela(o.pant), zap = tela(o.zap, .5), pelo = tela(o.pc, .7);
  const e = o.nene ? .72 : 1; // escala del cuerpo
  const B = new THREE.Group(); B.scale.setScalar(e); P.add(B);
  // piernas y zapatos
  for (const k of [-1, 1]) {
    const leg = o.pollera ? capsula(.055, .5, tela(o.medias)) : capsula(.075, .52, pant); leg.position.set(k * .095, .38, 0); B.add(leg);
    const z = malla(new RoundedBoxGeometry(.15, .085, .28, 4, .04), zap); z.position.set(k * .1, .045, .04); B.add(z);
  }
  if (o.pollera) { const fal = malla(new THREE.CylinderGeometry(.2, .27, .42, 32), tela(o.pollera)); fal.position.y = .62; B.add(fal); }
  // torso
  const perf = [[0, .7], [.17, .7], [.2, .74], [.205, .82], [.2, .95], [.22, 1.12], [.25, 1.22], [.235, 1.29], [.16, 1.33], [.0, 1.34]].map(p => new THREE.Vector2(p[0], p[1]));
  const tor = malla(new THREE.LatheGeometry(perf, 40), top); tor.scale.set(1.08, 1, .74); B.add(tor);
  if (o.cuello) { const c = malla(new THREE.TorusGeometry(.12, .035, 12, 28), tela(o.cuello)); c.rotation.x = Math.PI / 2; c.position.y = 1.31; B.add(c); }
  if (o.saco) { const cam = malla(new THREE.BoxGeometry(.12, .3, .02), tela('#fbf8f0')); cam.position.set(0, 1.12, .165); B.add(cam); const cor = malla(new THREE.BoxGeometry(.05, .26, .02), tela('#9d2236')); cor.position.set(0, 1.1, .178); B.add(cor); }
  if (o.mochila) { const m = malla(new RoundedBoxGeometry(.4, .46, .2, 4, .06), tela(o.mochila)); m.position.set(0, 1.0, -.2); B.add(m); }
  // brazos
  const brazos = [];
  for (const k of [-1, 1]) {
    const hombro = new THREE.Group(); hombro.position.set(k * .25, 1.24, 0); B.add(hombro);
    const a = capsula(.06, .34, top); a.position.y = -.2; hombro.add(a);
    const mano = esfera(.078, sk, 1, 1.15, .85); mano.position.y = -.42; hombro.add(mano);
    hombro.rotation.z = k * .12; brazos.push(hombro);
  }
  // cabeza
  const cab = new THREE.Group(); cab.position.y = (1.42) * e; P.add(cab);
  const hs = o.nene ? 1.18 : 1; cab.scale.setScalar(hs);
  const cuello = capsula(.06, .08, sk); cuello.position.y = -.06; cab.add(cuello);
  const cara = new THREE.Group(); cara.position.y = .2; cab.add(cara);
  cara.add(esfera(.2, sk, 1, 1.08, .96));
  for (const k of [-1, 1]) { const or = esfera(.045, sk, .6, 1, .8); or.position.set(k * .195, .0, -.01); cara.add(or); if (o.aros) { const a = esfera(.018, MAT.bronce); a.position.set(k * .2, -.06, 0); cara.add(a); } }
  const rasgos = new THREE.Group(); cara.add(rasgos);
  const ojos = [ojo(rasgos, -.075, .03, .16, 1, o.mira || [0, 0]), ojo(rasgos, .075, .03, .16, 1, o.mira || [0, 0])];
  const nz = esfera(.04 * (o.nariz || 1), sk, 1, .9, 1.1); nz.position.set(0, -.03, .2); rasgos.add(nz);
  const cej = tela(o.ceja || INK, .8);
  for (const k of [-1, 1]) { const c = capsula(.012, .06, cej); c.rotation.z = Math.PI / 2 + k * (o.cejaR || .12); c.position.set(k * .075, .12 + (o.cejaY || 0), .18); rasgos.add(c); }
  // boca
  const boca = o.boca || 'sonrisa';
  if (boca == 'abierta') { const b = esfera(.045, new THREE.MeshStandardMaterial({ color: '#6b1f2e', roughness: .6 }), 1.1, .75, .5); b.position.set(0, -.11, .18); rasgos.add(b); }
  else if (boca == 'tensa') { const t = capsula(.009, .07, tela(INK, .5)); t.rotation.z = Math.PI / 2 + .1; t.position.set(0, -.11, .19); rasgos.add(t); } else { const t = new THREE.Mesh(new THREE.TorusGeometry(.05, .009, 8, 24, Math.PI * .8), tela(INK, .5)); t.rotation.z = Math.PI * 1.1; t.position.set(0, -.095, .185); rasgos.add(t); }
  // cachetes
  for (const k of [-1, 1]) { const c = esfera(.035, new THREE.MeshStandardMaterial({ color: '#f07a7a', transparent: true, opacity: .35, roughness: 1 }), 1.3, .7, .3); c.position.set(k * .12, -.05, .16); c.castShadow = false; rasgos.add(c); }
  // pelo
  if (o.pelo == 'tomi') { const p = esfera(.212, pelo, 1.02, .78, 1.02); p.position.set(0, .085, -.015); cara.add(p); for (let i = 0; i < 9; i++) { const m = esfera(.07 + rnd(i) * .03, pelo); const a = -1.2 + i * .3; m.position.set(Math.sin(a) * .16, .2 + Math.cos(a) * .05 + rnd(i + 4) * .02, .02 + Math.cos(a) * .1); cara.add(m); } }
  if (o.pelo == 'bob') { const p = esfera(.225, pelo, 1.05, 1.0, 1.02); p.position.set(0, .035, -.03); cara.add(p); const f = esfera(.2, pelo, 1.0, .45, .9); f.position.set(.03, .16, .05); f.rotation.z = -.25; cara.add(f); }
  if (o.pelo == 'chica') { const p = esfera(.214, pelo, 1.02, .8, 1.02); p.position.set(0, .08, -.02); cara.add(p); const c = capsula(.07, .2, pelo); c.position.set(0, .02, -.24); c.rotation.x = .5; cara.add(c); }
  if (o.pelo == 'nene') { const p = esfera(.212, pelo, 1.02, .76, 1.02); p.position.set(0, .09, -.01); cara.add(p); const r = capsula(.015, .08, pelo); r.position.set(.02, .3, 0); r.rotation.z = -.6; cara.add(r); }
  if (o.pelo == 'pelado') { for (const k of [-1, 1]) { const p = esfera(.07, pelo, .8, 1.2, 1.3); p.position.set(k * .19, .05, -.03); cara.add(p); } }
  if (o.bigote) { for (const k of [-1, 1]) { const b = capsula(.025, .07, pelo); b.rotation.z = Math.PI / 2 + k * .4; b.position.set(k * .045, -.07, .195); rasgos.add(b); } }
  if (o.lentes) { for (const k of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(.058, .008, 10, 30), tela(INK, .3)); l.position.set(k * .075, .03, .2); rasgos.add(l); } }
  if (o.auris) { const arco = new THREE.Mesh(new THREE.TorusGeometry(.215, .018, 10, 40, Math.PI), tela('#79d3c3', .4)); arco.position.y = .04; cara.add(arco); for (const k of [-1, 1]) { const c = malla(new THREE.CylinderGeometry(.065, .065, .05, 24), tela('#79d3c3', .4)); c.rotation.z = Math.PI / 2; c.position.set(k * .215, .0, 0); cara.add(c); } }
  const tinta = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const lista = []; P.traverse(m => { if (m.isMesh && !m.material.transparent && m.geometry.type != 'PlaneGeometry') lista.push(m); });
  for (const m of lista) { const h = new THREE.Mesh(m.geometry, tinta); const g = m.geometry; g.computeBoundingSphere(); const rr = g.boundingSphere.radius * Math.max(m.scale.x, m.scale.y, m.scale.z); const k = 1 + Math.min(.12, .012 / Math.max(rr, .01)); h.scale.setScalar(k); h.castShadow = false; m.add(h); }
  P.userData = { cab, cara, rasgos, brazos, ojos };
  P.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return P;
}

// estilos (mismos colores que el dibujo)
const est = {
  tomi: { pelo: 'tomi', pc: '#3b2618', piel: '#e7b48c', top: '#e8b43a', pant: '#2d3550', zap: '#f4f4ef', cuello: '#e8b43a', boca: 'tensa', mira: [0, .2], cejaY: .03 },
  veci: { pelo: 'bob', pc: '#7a4423', piel: '#f0c39e', top: '#d9b98a', pant: '#5b3a2a', zap: '#6b3a1f', pollera: '#6e4a36', medias: '#c99a7c', cuello: '#c8342c', aros: 1, boca: 'abierta', mira: [1, .1] },
  senor: { pelo: 'pelado', pc: '#d8d4cc', piel: '#e9b48e', top: '#7a5236', pant: '#5e3c25', zap: '#3a2414', saco: 1, lentes: 1, bigote: 1, nariz: 1.4, mira: [-1, .1], ceja: '#d8d4cc' },
  chica: { pelo: 'chica', pc: '#262233', piel: '#d9a37b', top: '#6f7b45', pant: '#4a6fa5', zap: '#f4f1e8', auris: 1, mira: [-1, .1] },
  nene: { pelo: 'nene', pc: '#7a4a28', piel: '#f2c7a2', top: '#2f3f75', pant: '#6d6f78', zap: '#2b2b33', mochila: '#d23a3a', cuello: '#ffffff', nene: 1, mira: [1, .3] },
};
const gente = {
  veci: [-.6, -1.2, .3], senor: [.45, -1.26, -.25], chica: [.83, -.82, -.55], tomi: [0, -.72, 0], nene: [-.5, -.98, .45],
};
const G = {};
for (const k in gente) { const p = persona(est[k]); p.position.set(gente[k][0], 0, gente[k][1]); p.rotation.y = gente[k][2] * .35; scene.add(p); G[k] = p; }
// todos giran la cabeza hacia Tomi (el momento del "SNIFF")
const tomiCab = new THREE.Vector3(); G.tomi.userData.cab.getWorldPosition(tomiCab);
for (const k of ['veci', 'senor', 'chica', 'nene']) { const c = G[k].userData.cab; const w = new THREE.Vector3(); c.getWorldPosition(w); const dx = tomiCab.x - w.x, dz = tomiCab.z - w.z; c.rotation.y = Math.atan2(dx, dz) * .85 - G[k].rotation.y; c.rotation.z = -Math.sign(dx) * .08; }
// brazos de cada uno
G.tomi.userData.brazos.forEach((b, i) => b.rotation.z = (i ? 1 : -1) * .1);
G.senor.userData.brazos.forEach((b, i) => { b.rotation.x = -.9; b.rotation.z = (i ? 1 : -1) * .35; });
G.chica.userData.brazos.forEach((b, i) => { b.rotation.x = -1.1; b.rotation.z = (i ? 1 : -1) * -.4; });
// diario del señor (bajado) y celular de la chica
const dmat = new THREE.MeshStandardMaterial({ map: diario(), roughness: .9, side: THREE.DoubleSide });
const dia = new THREE.Mesh(new THREE.PlaneGeometry(.62, .44), dmat); dia.position.set(0, .82, .32); dia.rotation.x = -.5; dia.rotation.z = -.12; dia.castShadow = true; G.senor.add(dia);
const cel = malla(new RoundedBoxGeometry(.08, .15, .012, 3, .01), M('#2b2b39', .3, .2)); cel.position.set(0, .98, .32); cel.rotation.x = -.7; G.chica.add(cel);
// cartera de la vecina
const cart = malla(new RoundedBoxGeometry(.24, .2, .1, 4, .04), tela('#8a3b22', .5)); cart.position.set(-.3, .75, .05); G.veci.add(cart);

// ---------- el humo dorado de Khamrah ----------
const humoMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.NormalBlending, side: THREE.DoubleSide,
  uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `varying vec2 vUv; uniform float t;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.1; a*=.5; } return s; }
    void main(){ float u=vUv.x, v=vUv.y; float side=abs(sin(v*3.14159*2.));
      float w=fbm(vec2(u*7.-t*.8, v*3.+t*.3));
      float a=smoothstep(.0,.15,u)*smoothstep(1.,.75,u)*(.35+.65*w)*smoothstep(.15,.6,w)*(.5+.5*side);
      vec3 c=mix(vec3(1.,.72,.25),vec3(1.,.93,.65),w);
      gl_FragColor=vec4(c,a*.75); }`
});
function hilo(desde, hasta, curva) {
  const a = desde.clone(), b = hasta.clone();
  const m1 = a.clone().lerp(b, .33).add(new THREE.Vector3(0, .35 + curva * .1, .1)), m2 = a.clone().lerp(b, .7).add(new THREE.Vector3(curva * .08, .18, .05));
  const cur = new THREE.CatmullRomCurve3([a, m1, m2, b]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(cur, 80, .05, 12, false), humoMat); tube.renderOrder = 10; scene.add(tube);
  const t2 = new THREE.Mesh(new THREE.TubeGeometry(cur, 80, .1, 12, false), humoMat); t2.renderOrder = 10; scene.add(t2);
  // nubecitas
  const tx = lienzo(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,230,160,.9)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.NormalBlending, opacity: .22 })); const p = cur.getPoint(i / 14); s.position.copy(p); const sc = .1 + Math.sin(i / 14 * Math.PI) * .16; s.scale.set(sc, sc, 1); scene.add(s); }
}
const tomiPecho = new THREE.Vector3(); G.tomi.userData.cab.getWorldPosition(tomiPecho);
for (const [k, cv] of [['veci', -1], ['senor', 1], ['chica', 1.5], ['nene', -1.4]]) {
  const nz = new THREE.Vector3(); G[k].userData.rasgos.children.find(c => c.isMesh).getWorldPosition(nz);
  const desde = tomiPecho.clone().add(new THREE.Vector3(Math.sign(nz.x - tomiPecho.x) * .18, -.12, .05));
  hilo(desde, nz.add(new THREE.Vector3(0, -.01, .05)), cv);
}

// ---------- cámara ----------
const cam = new THREE.PerspectiveCamera(42, W / H, .05, 50);
cam.position.set(.05, 1.35, 2.9); cam.lookAt(0, 1.1, -.7);

window.render = function (t) { humoMat.uniforms.t.value = t; renderer.render(scene, cam); };
render(0);
window.__ready = true;
