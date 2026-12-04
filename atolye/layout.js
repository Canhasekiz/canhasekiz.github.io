// Sahne yerlesimleri: yatay (masaustu/tablet) ve dikey (telefon).
// Tum olculer "dunya" birimidir; sahne ekrana sigdirilirken olceklenir.
import { ALL } from '../shared/js/data.js';

const work = ALL.filter((p) => p.group === 'work');
const academic = ALL.filter((p) => p.group === 'academic');
const tools = ALL.filter((p) => p.group === 'tool');

function landscape() {
  const W = 1400; const H = 900;
  const items = {};
  const boards = [250, 420, 590];
  const RW = 204; const RH = 52;
  // iki raf birimi: sol birim yarinin ustu (13 rulo: sol 7, sag 6). Her rafta 2 rulo;
  // fazlasi alt raftan baslayarak 3'lu yigina cikar (3'lu yiginda rulolar 2 birim ust uste biner).
  const half = Math.ceil(work.length / 2);
  const units = [work.slice(0, half), work.slice(half)];
  units.forEach((list, unit) => {
    const counts = boards.map(() => 0);
    list.forEach((_, i) => { if (i < boards.length * 2) counts[Math.floor(i / 2)]++; });
    for (let extra = list.length - boards.length * 2, k = boards.length - 1; extra > 0; extra--) {
      counts[k]++; if (counts[k] >= 3) k = Math.max(0, k - 1);
    }
    let n = 0;
    counts.forEach((c, bi) => {
      const pitch = c > 2 ? 50 : RH;
      for (let j = 0; j < c; j++, n++) {
        const p = list[n]; if (!p) return;
        items[p.slug] = { kind: 'roll', x: unit ? 1158 : 40, y: boards[bi] - RH - (c - 1 - j) * pitch, w: RW, h: RH };
      }
    });
  });
  // raf tabelasi alt yazisi: o birimdeki ilk ve son no (ornek "01 – 07")
  const range = (list) => { const s = list.length ? `${list[0].no} – ${list[list.length - 1].no}` : ''; return { tr: s, en: s }; };
  academic.forEach((p, i) => { items[p.slug] = { kind: 'model', x: 950 + i * 108, y: 596, w: 104, h: 108 }; });
  // araclar masada yan yana (alttaki diyalog kutusundan uzak)
  items[tools[0].slug] = { kind: 'tool', art: 'notebook', x: 152, y: 634, w: 134, h: 122 };
  items[tools[1].slug] = { kind: 'tool', art: 'toolbox', x: 302, y: 638, w: 134, h: 118 };
  return {
    mode: 'land', W, H, items,
    kubo: { x: 597, y: 227, w: 206, h: 245 },
    sheet: { x: 480, y: 640, w: 440, h: 250 },
    signs: [
      { key: 'work', sub: range(units[0]), x: 222, y: 98, rot: -2, align: 'center' },
      { key: 'work', sub: range(units[1]), x: 1178, y: 98, rot: 2, align: 'center' },
      { key: 'academic', x: 1112, y: 716, rot: 2, align: 'center' },
      { key: 'tool', x: 338, y: 600, rot: -2, align: 'center' }, // masa kenarinda: 06 rulosunun ucunu ortmez
    ],
    // kamera: son karede sigdirilacak alan (pafta + Kubo'nun yuzu)
    camFrame: { x: 452, y: 330, w: 496, h: 566 },
  };
}

function portrait() {
  const W = 400;
  const items = {};
  const RW = 182; const RH = 46; const PITCH = 52;
  const rows = [];
  work.forEach((p, i) => {
    const r = Math.floor(i / 2); const top = 350 + r * PITCH;
    if (i % 2 === 0) rows.push(top + RH);
    items[p.slug] = { kind: 'roll', x: i % 2 === 0 ? 12 : 206, y: top, w: RW, h: RH };
  });
  // 6 satirdan fazlasi icin raflar uzar; masa ve altindaki her sey asagi kayar
  const dy = Math.max(0, rows.length - 6) * PITCH;
  const H = 800 + dy;
  // tek sayida rulo: son satirin sag yarisi bos kalmasin, rafa kucuk susler (bkz. art.js bgPortrait)
  const spare = work.length % 2 ? { x: 206, base: rows[rows.length - 1] } : null;
  academic.forEach((p, i) => { items[p.slug] = { kind: 'model', x: 10 + i * 88, y: 236, w: 86, h: 88 }; });
  items[tools[0].slug] = { kind: 'tool', art: 'notebook', x: 8, y: 684 + dy, w: 94, h: 92 };
  items[tools[1].slug] = { kind: 'tool', art: 'toolbox', x: 104, y: 684 + dy, w: 94, h: 92 };
  return {
    mode: 'port', W, H, items, rows, dy, spare,
    // rulo dugmesi rafin tum satirini kaplar (gorsel rulo 46, satir araligi 52): dokunma hedefi buyur
    rollHit: (PITCH - RH) / 2,
    // alcak telefonda (375x667 gibi) pencerenin ust kismi ekran disinda kalabilir; boylece
    // olcek dokunma hedefini 44 px'in altina dusurmez (uzayan raf kadar fazla kirpilir)
    cropTop: 80 + dy,
    kubo: { x: 282, y: 186, w: 104, h: 124 },
    sheet: { x: 206, y: 682 + dy, w: 184, h: 105 },
    // sarkida Kubo paftanin ustune, alt rafin onune iner (bkz. atolye.css .is-song)
    kuboSong: { x: 300, y: 575 + dy, w: 78, h: 93 },
    signs: [
      { key: 'work', x: 14, y: 324, rot: -1.5, align: 'left' },
      { key: 'academic', x: 14, y: 206, rot: -3, align: 'left' },
    ],
    // kamera: pafta + yanina inen Kubo
    camFrame: { x: 196, y: 566 + dy, w: 204, h: 228 },
  };
}

let cache = {};
export function getLayout(mode) {
  if (!cache[mode]) cache[mode] = mode === 'port' ? portrait() : landscape();
  return cache[mode];
}

/** Ekran oranina gore yerlesim secimi: belirgin dikey ekran (telefon, dikey tablet) dikey rafa gecer. */
export function pickMode(w = innerWidth, h = innerHeight) {
  return (h > w * 1.15 && w < 1000) || w < 520 ? 'port' : 'land';
}
