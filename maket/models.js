// Prosedurel, ozgun kutle maketleri. Her kayit icin beyaz karton / balsa bir maket.
// Geometriler malzemeye gore birlestirilir (az cizim cagrisi), beyaz parcalara ince kenar cizgisi eklenir.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLATE } from './layout.js';

// ---------------------------------------------------------------- malzemeler
export const MAT = {
  card: new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.92 }),
  card2: new THREE.MeshStandardMaterial({ color: 0xe4e0d5, roughness: 0.95 }),
  balsa: new THREE.MeshStandardMaterial({ color: 0xe2c99c, roughness: 0.85 }),
  cork: new THREE.MeshStandardMaterial({ color: 0xc9a77c, roughness: 1 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xb9d3d6, roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false }),
  vitrin: new THREE.MeshStandardMaterial({ color: 0x33403f, roughness: 0.12, metalness: 0.25 }),
  water: new THREE.MeshStandardMaterial({ color: 0x8fbcc2, roughness: 0.2, transparent: true, opacity: 0.8 }),
  tree: new THREE.MeshStandardMaterial({ color: 0xb4bf9c, roughness: 1 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2a302c, roughness: 0.55 }),
  green: new THREE.MeshStandardMaterial({ color: 0x1e5a47, roughness: 0.6 }),
  screen: new THREE.MeshStandardMaterial({ color: 0xcfdcc4, roughness: 0.4, emissive: 0x2a3a2a, emissiveIntensity: 0.15 }),
  metal: new THREE.MeshStandardMaterial({ color: 0xb9bcbc, roughness: 0.35, metalness: 0.6 }),
  terra: new THREE.MeshStandardMaterial({ color: 0xc34f2a, roughness: 0.6 }),
};
const EDGE = new THREE.LineBasicMaterial({ color: 0x8c877b, transparent: true, opacity: 0.38 });
const EDGED = new Set(['card', 'card2', 'balsa']);

const accentMats = new Map();
function accentMat(hex) {
  if (!accentMats.has(hex)) accentMats.set(hex, new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.6 }));
  return accentMats.get(hex);
}

// ---------------------------------------------------------------- toplayici
class Kit {
  constructor() { this.parts = {}; }
  add(key, geo) { (this.parts[key] ||= []).push(geo.index ? geo.toNonIndexed() : geo); return geo; }
  /** Kutu: w,h,d boyut; x,y,z TABAN merkezi (y = alt yuz). */
  box(w, h, d, x = 0, y = 0, z = 0, m = 'card', ry = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (ry) g.rotateY(ry);
    g.translate(x, y + h / 2, z);
    return this.add(m, g);
  }
  cyl(r, h, x = 0, y = 0, z = 0, m = 'card', seg = 20, r2 = r) {
    const g = new THREE.CylinderGeometry(r2, r, h, seg);
    g.translate(x, y + h / 2, z);
    return this.add(m, g);
  }
  /** XY duzleminde cizilen profili z boyunca derinlik kadar cek; profil tabani y=0. */
  prism(pts, depth, x = 0, y = 0, z = 0, m = 'card', ry = 0, holes = []) {
    const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
    holes.forEach((h) => s.holes.push(h));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 });
    g.translate(0, 0, -depth / 2);
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    return this.add(m, g);
  }
  tree(x, z, s = 1, y = 0) {
    this.cyl(0.018 * s, 0.16 * s, x, y, z, 'balsa', 6);
    const g = new THREE.IcosahedronGeometry(0.13 * s, 1);
    g.translate(x, y + 0.24 * s, z);
    this.add('tree', g);
  }
  /** Ince cam/acik bant (cephe). */
  glass(w, h, x, y, z, ry = 0, d = 0.02) { return this.box(w, h, d, x, y, z, 'glass', ry); }
  build(accent) {
    const g = new THREE.Group();
    for (const [key, list] of Object.entries(this.parts)) {
      const merged = mergeGeometries(list, false);
      list.forEach((x) => x.dispose());
      const mat = key === 'accent' ? accentMat(accent) : MAT[key];
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = key !== 'glass' && key !== 'water';
      mesh.receiveShadow = true;
      g.add(mesh);
      if (EDGED.has(key)) {
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(merged, 28), EDGE);
        e.raycast = () => {};
        g.add(e);
      }
    }
    return g;
  }
}

// ---------------------------------------------------------------- yardimci bicimler
function floorLines(k, w, d, x, z, y0, y1, step, m = 'balsa') {
  for (let y = y0 + step; y < y1 - 0.02; y += step) k.box(w + 0.016, 0.014, d + 0.016, x, y, z, m);
}
/** Kirma cati: w x d tabanli, y0'dan h yuksekligine; mahya x boyunca (z ortasinda). */
function hipRoof(k, w, d, h, x, y0, z, m = 'card2') {
  const a = w / 2; const b = d / 2; const r = Math.max(0.02, a - b);
  const A = [-a, 0, -b]; const B = [a, 0, -b]; const C = [a, 0, b]; const D = [-a, 0, b];
  const R1 = [-r, h, 0]; const R2 = [r, h, 0];
  const tris = [D, C, R2, D, R2, R1, B, A, R1, B, R1, R2, A, D, R1, C, B, R2, A, B, C, A, C, D];
  const pos = new Float32Array(tris.flatMap(([px, py, pz]) => [px + x, py + y0, pz + z]));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return k.add(m, g);
}
function archHole(cx, w, h) {
  const p = new THREE.Path();
  const r = w / 2;
  p.moveTo(cx - r, 0.02);
  p.lineTo(cx + r, 0.02);
  p.lineTo(cx + r, h - r);
  p.absarc(cx, h - r, r, 0, Math.PI, false);
  p.lineTo(cx - r, 0.02);
  return p;
}

// ---------------------------------------------------------------- proje maketleri
// Her fonksiyon plaka ustu (y=0) ~2.1 x 2.1 alana sigar. Ön yuz +z.
const BUILD = {
  // Valenza: uzun dikdortgen kutle; zeminde surekli koyu cam vitrin bandi, ustte uc konut
  // kati, kat bantlari, iki on kosede balkon cikmalari, kirma cati; arkada bahce
  valenza(k) {
    const W = 1.9; const D = 0.78; const z = -0.2; const fz = z + D / 2; // on yuz
    const G = 0.38; const F = 0.26; // zemin ve konut kati yuksekligi
    k.box(2.0, 0.01, 0.34, 0, 0, fz + 0.17, 'card2');                       // kaldirim
    k.box(W, G, D, 0, 0, z, 'card');                                        // zemin kat
    k.box(W - 0.06, G - 0.09, 0.02, 0, 0.03, fz + 0.005, 'vitrin');          // vitrin bandi (on)
    k.box(0.02, G - 0.09, D - 0.12, W / 2 + 0.005, 0.03, z + 0.03, 'vitrin'); // kose vitrini (yan)
    for (let i = 0; i <= 7; i++) k.box(0.014, G - 0.09, 0.03, -W / 2 + 0.03 + i * ((W - 0.06) / 7), 0.03, fz + 0.015, 'card');
    k.box(W + 0.02, 0.035, 0.03, 0, G - 0.06, fz + 0.02, 'accent');         // tabela bandi
    k.box(W + 0.04, 0.03, D + 0.06, 0, G, z, 'card2');                      // zemin kat ust bandi
    const y0 = G + 0.03;
    k.box(W - 0.04, F * 3, D - 0.04, 0, y0, z, 'card');                     // konut katlari
    for (let f = 0; f < 3; f++) {
      const y = y0 + f * F;
      if (f) k.box(W - 0.02, 0.022, D - 0.02, 0, y - 0.011, z, 'card2');    // kat bandi
      for (let i = 0; i < 5; i++) k.glass(0.13, 0.14, -0.5 + i * 0.25, y + 0.06, fz - 0.015);
      for (const s of [-1, 1]) {                                            // kose balkonu (on kosede, yan yuzle hizali)
        const bx = s * (W / 2 - 0.19);
        k.box(0.38, 0.022, 0.17, bx, y, fz + 0.065, 'card2');
        k.box(0.38, 0.065, 0.014, bx, y + 0.022, fz + 0.143, 'card');
        k.box(0.014, 0.065, 0.17, s * (W / 2 - 0.007), y + 0.022, fz + 0.065, 'card');
        k.glass(0.16, 0.18, bx, y + 0.03, fz - 0.015);
      }
    }
    const yr = y0 + F * 3;
    k.box(W + 0.04, 0.025, D + 0.04, 0, yr, z, 'card2');                    // sacak
    hipRoof(k, W + 0.02, D + 0.02, 0.17, 0, yr + 0.025, z);
    k.box(1.6, 0.012, 0.36, 0, 0, z - D / 2 - 0.24, 'tree');                 // arka bahce
    k.tree(-0.6, -0.86, 0.9, 0.012); k.tree(0.15, -0.9, 0.75, 0.012); k.tree(0.75, -0.84, 0.85, 0.012);
  },
  // 02 Spor salonu: genis acikli salon + iki kotlu sosyal blok
  gokcebel(k) {
    k.box(1.95, 0.62, 1.15, 0, 0, -0.32);
    k.prism([[-0.975, 0], [0.975, 0], [0.975, 0.06], [0, 0.16], [-0.975, 0.06]], 1.15, 0, 0.62, -0.32, 'card2');
    k.glass(1.5, 0.05, 0, 0.7, -0.32, 0, 0.3);
    k.box(1.95, 0.38, 0.62, 0, 0, 0.58, 'card');
    k.box(1.97, 0.022, 0.64, 0, 0.19, 0.58, 'balsa');
    k.glass(1.6, 0.13, 0, 0.03, 0.9);
    k.glass(1.6, 0.11, 0, 0.23, 0.9);
    k.box(0.5, 0.025, 0.24, -0.55, 0.32, 1.0, 'balsa');
    k.tree(0.85, 0.98, 0.9); k.tree(-0.9, -0.98, 1.1);
  },
  // 03 Villa: egimli arazide teraslanan kutleler, havuz, pergola
  yalikavak(k) {
    k.box(2.1, 0.3, 0.7, 0, 0, -0.7, 'card2');
    k.box(2.1, 0.16, 0.7, 0, 0, 0, 'card2');
    k.box(2.1, 0.05, 0.7, 0, 0, 0.7, 'card2');
    k.box(1.15, 0.27, 0.6, -0.35, 0.16, -0.05);
    k.glass(0.95, 0.2, -0.35, 0.18, 0.26);
    k.box(1.05, 0.25, 0.72, 0.3, 0.43, -0.28);
    k.glass(0.85, 0.18, 0.3, 0.46, 0.09);
    k.box(0.85, 0.03, 0.32, 0.45, 0.16, 0.18, 'card2');
    k.box(0.8, 0.026, 0.27, 0.45, 0.165, 0.18, 'water');
    for (let i = 0; i < 7; i++) k.box(0.025, 0.02, 0.5, -0.85 + i * 0.09, 0.42, 0.05, 'balsa');
    k.box(0.04, 0.26, 0.04, -0.85, 0.16, 0.28, 'balsa');
    k.box(0.04, 0.26, 0.04, -0.31, 0.16, 0.28, 'balsa');
    k.tree(-0.8, -0.8, 1.1, 0.3); k.tree(0.85, 0.75, 0.8, 0.05); k.tree(-0.5, 0.8, 0.7, 0.05);
  },
  // 04 Spa: kesit maket, ic havuz, sezlonglar, kolon dizisi
  elysium(k) {
    k.box(2.0, 0.04, 1.8, 0, 0, 0, 'card2');
    k.box(2.0, 0.5, 0.12, 0, 0.04, -0.84);
    k.box(0.12, 0.5, 1.8, -0.94, 0.04, 0);
    k.box(0.08, 0.3, 0.7, 0.3, 0.04, -0.45);
    k.box(1.0, 0.05, 0.62, -0.25, 0.04, 0.1, 'card');
    k.box(0.9, 0.04, 0.52, -0.25, 0.055, 0.1, 'water');
    for (let i = 0; i < 4; i++) k.cyl(0.035, 0.46, -0.65 + i * 0.4, 0.04, 0.6, 'card', 14);
    for (let i = 0; i < 3; i++) k.box(0.13, 0.04, 0.32, 0.55 + (i % 2) * 0.2, 0.04, 0.05 + i * 0.26, 'balsa', 0.2);
    k.box(1.2, 0.03, 0.4, -0.35, 0.54, -0.62, 'balsa');
    k.tree(0.75, -0.6, 0.8, 0.04);
  },
  // 05 Kukla sanatlari merkezi: sahne kulesi, silindir, uzun fuaye, rampa
  puppetry(k) {
    k.box(0.6, 0.98, 0.62, 0.35, 0, -0.35, 'card');
    k.box(1.7, 0.32, 0.56, -0.12, 0, 0.38);
    k.glass(1.4, 0.22, -0.12, 0.03, 0.67);
    k.cyl(0.33, 0.56, -0.6, 0, -0.32, 'balsa', 28);
    k.cyl(0.35, 0.02, -0.6, 0.56, -0.32, 'card', 28);
    k.prism([[0, 0], [0.9, 0], [0.9, 0.32]], 0.26, -0.25, 0, 0.85, 'card2');
    k.box(0.62, 0.025, 0.64, 0.35, 0.98, -0.35, 'card2');
    k.tree(0.85, 0.75, 0.8);
  },
  // 06 Restoran: vitrinli kucuk kutle, sundurma, teras masalari
  restoran(k) {
    k.box(1.2, 0.38, 0.85, -0.25, 0, -0.35);
    k.glass(1.0, 0.27, -0.25, 0.03, 0.09);
    k.prism([[-0.05, 0], [0.32, 0], [0.32, 0.03], [-0.05, 0.08]], 1.3, -0.25, 0.32, 0.15, 'balsa', -Math.PI / 2);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const x = -0.65 + i * 0.4; const z = 0.5 + j * 0.32;
      k.cyl(0.012, 0.09, x, 0, z, 'card', 6);
      k.cyl(0.07, 0.012, x, 0.09, z, 'card', 16);
    }
    k.box(0.3, 0.12, 0.3, 0.75, 0, 0.6, 'card2');
    k.tree(0.75, 0.6, 1, 0.12); k.tree(0.7, -0.6, 1.2);
  },
  // 07 Cepmex: dukkan kutlesi, genis vitrin, tabela bandi (vurgu rengi)
  cepmex(k) {
    k.box(1.4, 0.52, 0.95, 0, 0, -0.2);
    k.box(1.2, 0.36, 0.12, 0, 0, 0.3, 'glass');
    k.box(1.42, 0.08, 0.04, 0, 0.4, 0.29, 'accent');
    k.box(0.5, 0.3, 0.6, 0.85, 0, -0.35, 'card2');
    k.box(1.5, 0.025, 0.25, 0, 0.36, 0.42, 'card');
    k.tree(-0.85, 0.7, 0.8); k.tree(0.85, 0.65, 0.7);
  },
  // 08 Moda butik: iki katli, kemerli cephe
  moda(k) {
    const W = 1.3; const H = 0.66;
    k.box(W - 0.06, H - 0.02, 0.72, 0, 0, -0.36, 'card2');
    const pts = [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]];
    k.prism(pts, 0.06, 0, 0, 0.07, 'card', 0, [archHole(-0.36, 0.26, 0.4), archHole(0, 0.26, 0.4), archHole(0.36, 0.26, 0.4)]);
    k.glass(1.0, 0.36, 0, 0.02, 0.02);
    k.box(1.0, 0.025, 0.18, 0, 0.44, 0.18, 'balsa');
    k.box(W + 0.04, 0.04, 0.8, 0, H, -0.28, 'card');
    k.tree(-0.85, 0.55, 0.8); k.tree(0.85, 0.55, 0.8);
  },
  // 09 Karma kullanim: ticari podyum + konut bloklari
  karma(k) {
    k.box(1.9, 0.3, 1.4, 0, 0, -0.1, 'card2');
    k.glass(1.7, 0.22, 0, 0.03, 0.61);
    k.box(0.72, 1.12, 0.56, -0.42, 0.3, -0.25);
    floorLines(k, 0.72, 0.56, -0.42, -0.25, 0.3, 1.42, 0.14);
    k.box(0.62, 0.7, 0.62, 0.5, 0.3, -0.3);
    floorLines(k, 0.62, 0.62, 0.5, -0.3, 0.3, 1.0, 0.14);
    k.tree(0.4, 0.42, 0.7, 0.3); k.tree(0.7, 0.42, 0.7, 0.3);
  },
  // CARK muzesi: catisi kaldirilmis bes salon, ortada firin kulesi, cubuk cephe, giris meydani (plan olculeri, 1 birim = 1 m)
  cark(k) {
    const S = 0.048; const H = 0.38; const X = (v) => (v - 18) * S; const Z = (v) => (v - 15) * S - 0.33;
    const wall = (x0, y0, x1, y1, h = H, m = 'card') => k.box(Math.max(0.022, (x1 - x0) * S), h, Math.max(0.022, (y1 - y0) * S), X((x0 + x1) / 2), 0.02, Z((y0 + y1) / 2), m);
    k.box(24 * S, 0.012, 14 * S, X(18), 0, Z(37), 'card2');                          // giris meydani
    k.box(36 * S, 0.02, 30 * S, X(18), 0, Z(15), 'card2');                           // doseme
    wall(0, 0, 36, 0); wall(0, 0, 0, 30); wall(36, 0, 36, 30);                       // dis duvarlar
    wall(0, 30, 15, 30); wall(21, 30, 36, 30); k.glass(6 * S, 0.17, X(18), 0.02, Z(30));
    wall(0, 10, 15, 10); wall(18, 10, 29.5, 10); wall(32.5, 10, 36, 10);             // ic duvarlar
    wall(18, 0, 18, 3.3); wall(18, 6.4, 18, 10); wall(26, 10, 26, 23.8); wall(26, 26.8, 26, 30);
    wall(10, 10, 10, 14.6); wall(10, 17.2, 10, 23.8); wall(10, 26.8, 10, 30); wall(10, 22, 26, 22);
    k.cyl(5.4 * S, 0.66, X(18), 0.02, Z(16), 'accent', 36);                          // firin kulesi
    k.cyl(5.5 * S, 0.02, X(18), 0.68, Z(16), 'card2', 36); k.cyl(1.4 * S, 0.004, X(18), 0.7, Z(16), 'dark', 24);
    k.box(3.8 * S, 0.012, 13.8 * S, X(31.5), 0.02, Z(21.5), 'dark');                 // su aynasi
    k.cyl(2.7 * S, 0.02, X(8.2), 0.02, Z(5), 'balsa', 24); k.cyl(0.9 * S, 0.2, X(8.2), 0.04, Z(5), 'balsa', 16, 1.3 * S);
    const step = 0.9; const wob = (v) => 0.012 * Math.sin(v * 0.57);                 // cubuk cephe (dalgali derinlik)
    for (let v = 0; v <= 36; v += step) {
      const door = v > 14.6 && v < 21.4;
      k.box(0.014, door ? H - 0.17 : H + 0.05, 0.03, X(v), door ? 0.21 : 0, Z(30) + 0.024 + wob(v), 'balsa');
      k.box(0.014, H + 0.05, 0.03, X(v), 0, Z(0) - 0.024 - wob(v), 'balsa');
      if (v <= 30) for (const e of [-1, 1]) k.box(0.03, H + 0.05, 0.014, e * (18 * S + 0.024 + wob(v)), 0, Z(v), 'balsa');
    }
    k.tree(-0.85, 0.72, 0.8); k.tree(0.86, 0.8, 0.7);
  },
  // Uygulama projesi: bodrum + 4 kat konut blogu, kirma cati, merdiven cekirdegi
  uygulama(k) {
    const W = 1.3; const D = 0.95;
    k.box(W + 0.1, 0.16, D + 0.1, 0, 0, -0.1, 'card2');
    for (let f = 0; f < 4; f++) {
      k.box(W, 0.2, D, 0, 0.16 + f * 0.2, -0.1, 'card');
      k.box(W + 0.06, 0.025, D + 0.06, 0, 0.16 + f * 0.2 + 0.19, -0.1, 'card2');
      for (const x of [-0.45, -0.15, 0.15, 0.45]) k.glass(0.12, 0.12, x, 0.2 + f * 0.2, 0.38);
    }
    k.box(0.3, 1.12, 0.3, 0, 0, -0.1, 'balsa');
    k.box(W * 0.7, 0.18, D * 0.6, 0, 0.98, -0.1, 'card2');
    k.tree(-0.9, 0.7, 0.8); k.tree(0.9, 0.6, 0.7);
  },
  // 10 Plan cozumu: kat dosemeleri ust uste, kolonlar, cekirdek (plan calismasi)
  'plan-cozumu'(k) {
    const W = 1.4; const D = 1.0;
    for (let f = 0; f < 5; f++) k.box(W, 0.035, D, 0, f * 0.2, -0.1, f === 4 ? 'card' : 'card');
    for (const [x, z] of [[-0.66, -0.56], [0.66, -0.56], [-0.66, 0.36], [0.66, 0.36], [0, 0.36], [0, -0.56]]) k.box(0.04, 0.8, 0.04, x, 0, z, 'card');
    k.box(0.28, 0.98, 0.3, 0.2, 0, -0.25, 'balsa');
    k.box(0.6, 0.12, 0.02, -0.35, 0.835, 0.0, 'card2');
    k.box(0.02, 0.12, 0.42, -0.1, 0.835, -0.25, 'card2');
    k.box(0.02, 0.12, 0.5, 0.45, 0.835, 0.1, 'card2');
    k.tree(-0.85, 0.75, 0.9); k.tree(0.85, 0.75, 0.8);
  },
  // 11 Ramsey: sokak cephesinde magaza, saçak, ayaklar
  ramsey(k) {
    k.box(0.5, 0.56, 0.9, -0.72, 0, -0.3, 'card2');
    k.box(0.85, 0.48, 0.9, 0.0, 0, -0.3);
    k.box(0.5, 0.64, 0.9, 0.72, 0, -0.3, 'card2');
    k.glass(0.7, 0.3, 0, 0.02, 0.16);
    k.box(0.9, 0.025, 0.24, 0, 0.34, 0.27, 'balsa');
    for (let i = 0; i < 4; i++) k.box(0.03, 0.48, 0.03, -0.39 + i * 0.26, 0, 0.16, 'card');
    k.tree(-0.6, 0.65, 0.8); k.tree(0.6, 0.65, 0.8);
  },
  // 14 Kultur muzesi: uzun yatay kutle, kaide, rampa, avlu
  'kultur-muzesi'(k) {
    k.box(1.5, 0.2, 1.0, -0.15, 0, -0.1, 'card2');
    k.box(2.08, 0.3, 0.55, 0.0, 0.2, -0.25);
    k.glass(1.3, 0.12, -0.15, 0.04, 0.41);
    k.box(0.05, 0.2, 0.05, 0.8, 0, -0.05, 'card');
    k.box(0.05, 0.2, 0.05, 0.8, 0, -0.45, 'card');
    k.prism([[0, 0], [0.8, 0], [0.8, 0.2]], 0.22, -0.55, 0, 0.62, 'card');
    k.box(0.5, 0.03, 0.4, 0.55, 0, 0.55, 'card2');
    k.tree(0.45, 0.5, 0.7, 0.03); k.tree(0.7, 0.62, 0.6, 0.03); k.tree(-0.95, -0.85, 1.0);
  },
  // 15 Konut ve rezidans: peyzajli zeminde uc ince kule
  'konut-rezidans'(k) {
    k.box(2.0, 0.06, 1.8, 0, 0, 0, 'card2');
    const T = [[-0.55, -0.4, 1.25], [0.15, -0.55, 0.95], [0.55, 0.3, 0.7]];
    for (const [x, z, h] of T) {
      k.box(0.42, h, 0.42, x, 0.06, z);
      floorLines(k, 0.42, 0.42, x, z, 0.06, 0.06 + h, 0.13);
    }
    k.tree(-0.15, 0.5, 0.8, 0.06); k.tree(-0.6, 0.55, 0.9, 0.06); k.tree(0.8, -0.6, 0.8, 0.06); k.tree(-0.85, 0.1, 0.7, 0.06);
  },
  // 16 Lojistik merkezi: rampali uzun kutleler, yukleme kapilari, kamyon
  lojistik(k) {
    k.box(2.0, 0.3, 0.5, 0, 0, -0.55);
    k.box(1.7, 0.26, 0.45, -0.15, 0, 0.25);
    for (let i = 0; i < 6; i++) k.box(0.15, 0.16, 0.012, -0.8 + i * 0.3, 0.02, -0.295, 'card2');
    for (let i = 0; i < 5; i++) k.box(0.14, 0.14, 0.012, -0.85 + i * 0.3, 0.02, 0.48, 'card2');
    k.prism([[0, 0], [0.5, 0], [0.5, 0.12]], 0.3, 0.95, 0, 0.3, 'card2', Math.PI);
    k.box(0.32, 0.12, 0.12, 0.2, 0, -0.06, 'card2');
    k.box(0.32, 0.13, 0.12, 0.4, 0.0, 0.75, 'accent');
    k.box(0.1, 0.1, 0.11, 0.2, 0.0, 0.75, 'card');
    k.tree(0.85, 0.75, 0.7);
  },
  // A1 Is plani ve maliyet: hesap makinesi + cetvelli kagit
  'is-plani'(k) {
    k.box(1.0, 0.01, 1.3, 0.25, 0, 0.05, 'card', -0.18);
    k.box(0.72, 0.08, 1.0, -0.2, 0, -0.05, 'green', 0.12);
    const c = Math.cos(0.12); const s = Math.sin(0.12);
    const at = (x, z) => [-0.2 + x * c + z * s, -0.05 - x * s + z * c];
    const [sx, sz] = at(0, -0.3);
    k.box(0.56, 0.012, 0.2, sx, 0.08, sz, 'screen', 0.12);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
      const [x, z] = at(-0.21 + q * 0.14, -0.06 + r * 0.12);
      k.box(0.1, 0.03, 0.085, x, 0.08, z, r === 3 && q === 3 ? 'terra' : 'card', 0.12);
    }
  },
  // A2 Arsa tanitim videosu: kucuk kamera
  'arsa-video'(k) {
    k.box(0.75, 0.42, 0.42, 0, 0, -0.1, 'dark');
    const lens = new THREE.CylinderGeometry(0.16, 0.18, 0.34, 28); lens.rotateX(Math.PI / 2); lens.translate(0, 0.22, 0.27);
    k.add('dark', lens);
    const ring = new THREE.CylinderGeometry(0.185, 0.185, 0.05, 28); ring.rotateX(Math.PI / 2); ring.translate(0, 0.22, 0.38);
    k.add('accent', ring);
    const glassL = new THREE.CylinderGeometry(0.12, 0.12, 0.01, 24); glassL.rotateX(Math.PI / 2); glassL.translate(0, 0.22, 0.445);
    k.add('glass', glassL);
    k.box(0.22, 0.12, 0.2, -0.18, 0.42, -0.15, 'dark');
    k.cyl(0.05, 0.05, 0.22, 0.42, -0.02, 'accent', 16);
    k.box(0.08, 0.03, 0.08, 0.25, 0.42, -0.22, 'card2');
  },
};

// ---------------------------------------------------------------- plaka (taban) dokusu
function plateTexture(item, base) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  // ince kagit lifi
  for (let i = 0; i < 380; i++) {
    g.fillStyle = `rgba(90,80,60,${Math.random() * 0.035})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1);
  }
  g.fillStyle = item.accent; g.fillRect(0, 247, 256, 9);
  // kazinmis numara: on kenarda, vurgu seridinin hemen ustunde; maket kutleleri
  // on kenara yaklastigi icin kucuk ve kenara yakin
  g.fillStyle = '#4c554f';
  g.font = '600 21px "IBM Plex Mono", Consolas, monospace';
  g.textBaseline = 'alphabetic';
  g.fillText(item.no, 10, 241);
  // kuzey oku
  g.save(); g.translate(236, 22); g.strokeStyle = '#4c554f'; g.lineWidth = 1.5;
  g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(0, -12); g.lineTo(4, 3); g.lineTo(0, 0); g.lineTo(-4, 3); g.closePath(); g.fillStyle = '#4c554f'; g.fill();
  g.restore();
  // olcek
  g.font = '500 13px "IBM Plex Mono", Consolas, monospace'; g.fillStyle = 'rgba(76,85,79,.75)';
  g.fillText('1/100', 202, 240);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

/**
 * Bir kayit icin maket grubu: { group, body, plate, height }.
 * group: masaya yerlestirilen kok; body: yukselme animasyonu icin ic grup.
 */
export function buildModel(item) {
  const tool = item.group === 'tool';
  const size = tool ? 1.8 : PLATE;
  const ph = tool ? 0.012 : 0.08;
  const base = item.group === 'academic' ? '#f6f5f0' : tool ? '#fbfaf6' : '#ebe6da';
  const top = new THREE.MeshStandardMaterial({ map: plateTexture(item, base), roughness: 0.95 });
  const side = new THREE.MeshStandardMaterial({ color: base, roughness: 0.95 });
  const front = accentMat(item.accent);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(size, ph, size), [side, side, top, side, front, side]);
  plate.position.y = ph / 2; plate.castShadow = true; plate.receiveShadow = true;

  const k = new Kit();
  (BUILD[item.slug] || BUILD.gokcebel)(k);
  const body = k.build(item.accent);
  body.position.y = ph;
  if (tool) body.scale.setScalar(1.15);

  const group = new THREE.Group();
  const lift = new THREE.Group();
  lift.add(plate, body);
  group.add(lift);
  group.userData.slug = item.slug;
  const box = new THREE.Box3().setFromObject(group);
  return { group, lift, body, plate, height: box.max.y, box };
}
