// Masa yerlesimi: masaustu (yatay) ve dikey telefon icin ayri duzen.
// Birim: 1 = 10 cm (1/100 olcekte 10 m). Masa ust yuzeyi y = 0.
// Her duzen: maket konumlari, masa boyutu, bolge (grup) alanlari,
// Mini'nin yurudugu koridorlar (lanes: z, gaps: x) ve kamera acisi.
import { ALL } from '../shared/js/data.js';

export const PLATE = 2.4; // taban plakasi kenari

const work = ALL.filter((p) => p.group === 'work').map((p) => p.slug);
const acad = ALL.filter((p) => p.group === 'academic').map((p) => p.slug);
const tool = ALL.filter((p) => p.group === 'tool').map((p) => p.slug);

function wide() {
  // Isler 5 sutunluk izgarada satir satir (01 sol arkada). Son sira eksik kalirsa bos
  // yuvalara dekor (cetvel, kalem, balsa cubuklar) konur: blok dikdortgen gorunur.
  const cols = [-11.15, -7.65, -4.15, -0.65, 2.85];
  const rows = [-3.6, 0, 3.6];
  const pos = {};
  work.forEach((s, i) => { pos[s] = { x: cols[i % cols.length], z: rows[Math.floor(i / cols.length)] }; });
  acad.forEach((s, i) => { pos[s] = { x: 7.05, z: rows[i] }; });
  tool.forEach((s, i) => { pos[s] = { x: 11.95, z: rows[i] }; });
  // dekor: son is sirasinin bos yuvalarinin ortasi (bos yuva yoksa araclarin onu)
  const used = work.length % cols.length;
  const decor = used
    ? { x: (cols[used] + cols[cols.length - 1]) / 2, z: rows[Math.floor((work.length - 1) / cols.length)] - 0.1, rot: -0.32 }
    : { x: 11.95, z: 3.9, rot: -0.5 };
  return {
    key: 'wide',
    pos,
    table: { w: 30.5, d: 18 },
    mat: { x0: 5.0, x1: 9.1, z0: -5.6, z1: 5.6 },
    pad: { x0: 10.5, x1: 13.4, z0: -5.3, z1: 1.6 },
    zones: {
      work: { x: -12.3, z: -8.6 }, // 01 (Valenza) yuksek: secili (kalkik) haliyle bile etikete binmesin
      academic: { x: 5.1, z: -5.95 },
      tool: { x: 10.7, z: -6.05 }, // akademik etiketiyle arasinda 1024 genislikte de yer kalsin
    },
    decor,
    lanes: rows.map((z) => z + 1.8),
    gaps: [-13.15, -9.4, -5.9, -2.4, 1.1, 4.75, 9.8],
    spotDX: -0.95,
    miniScale: 1.5,
    home: { x: 4.75, z: 5.4 },
    enter: { x: -9.4, z: 5.4 },
    cam: { yaw: -0.09, pitch: 0.64, fov: 30 },
  };
}

function tall() {
  // Dikey ekranda cerceve yukseklikle sinirli: sutunlari acmak olcegi kucultmez, etiket
  // genisligi (sutun araligi) buyur. Satir araligi etiket payi kadar genis: etiket (maket
  // tabaninin onunde) bir sonraki satirin maketlerinin ustune binmesin.
  // Isler 3 sutunda; son sira eksikse ortalanir (13 is: son sirada tek maket ortada).
  const cols = [-4.8, 0, 4.8];
  const rows = [-13.7, -9.0, -4.4, 0.1, 4.6]; // arkada perspektif sikistirir: arka aralik biraz daha genis
  const nRows = Math.ceil(work.length / 3);
  const dz = rows[nRows - 1] - 4.6; // son is sirasi 4.6'da degilse alt bolgeler kayar
  const pos = {};
  work.forEach((s, i) => {
    const r = Math.floor(i / 3);
    const inRow = Math.min(3, work.length - r * 3);
    const c = inRow === 3 ? i % 3 : (i % 3) + (3 - inRow) / 2;
    pos[s] = { x: -4.8 + c * 4.8, z: rows[r] };
  });
  acad.forEach((s, i) => { pos[s] = { x: cols[i], z: 10.1 + dz }; });
  tool.forEach((s, i) => { pos[s] = { x: cols[i], z: 14.8 + dz }; });
  return {
    key: 'tall',
    pos,
    table: { w: 15.6, d: 35.5 + dz, cz: 0.75 + dz / 2 },
    mat: { x0: -6.5, x1: 6.5, z0: 7.5 + dz, z1: 11.9 + dz },
    pad: { x0: -6.4, x1: 1.6, z0: 12.7 + dz, z1: 16.3 + dz },
    zones: {
      work: { x: -5.95, z: -16.4 }, // 01 (Valenza) yuksek: etiket bir tik geride
      academic: { x: -6.15, z: 7.95 + dz },
      tool: { x: -6.0, z: 13.15 + dz },
    },
    decor: { x: 4.9, z: 14.8 + dz, rot: -1.1 },
    lanes: [...rows.slice(0, nRows).map((z) => z + 2.4), 12.25 + dz, 16.6 + dz],
    gaps: [-7.0, -2.4, 2.4, 7.0],
    // Mini maketin onunde degil, sol bosluktaki koridor kavsaginda durur (etiketin ustune binmez)
    spotDX: -2.4,
    miniScale: 2.0,
    home: { x: 2.4, z: 2.5 },
    enter: { x: 7.4, z: 2.5 },
    cam: { yaw: 0, pitch: 0.98, fov: 34 },
  };
}

/** Ekran oranina gore duzen sec. */
export function pickLayout(w, h) {
  return w / h < 0.95 ? tall() : wide();
}

/** Maketin onunde Mini'nin duracagi nokta (koridor uzerinde, biraz solda). */
export function frontSpot(L, slug) {
  const p = L.pos[slug];
  const lane = L.lanes.reduce((best, z) => (z > p.z && (best == null || z < best) ? z : best), null) ?? p.z + 1.8;
  return { x: p.x + (L.spotDX ?? -0.95), z: lane };
}

/** Iki koridor noktasi arasinda Mini'nin rotasi (maketlerin icinden gecmez). */
export function route(L, from, to) {
  if (Math.abs(from.z - to.z) < 0.05) return [to];
  const mid = (from.x + to.x) / 2;
  const gx = L.gaps.reduce((b, g) => (Math.abs(g - mid) < Math.abs(b - mid) ? g : b), L.gaps[0]);
  return [{ x: gx, z: from.z }, { x: gx, z: to.z }, to];
}
