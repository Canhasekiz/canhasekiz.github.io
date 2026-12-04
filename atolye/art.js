// Atolye sahnesinin SVG cizimleri (tamami ozgun, kodla uretilir).
// Dil: ince koyu yesil kontur + duz renkler, mimari eskiz hissi.

export const C = {
  G: '#113F31',
  terra: '#C34F2A',
  wall: '#F3EEE3',
  wallShade: '#E9E1D1',
  beam: '#9C7652',
  wood: '#D2A673',
  woodDark: '#B3824F',
  woodLight: '#E6C79B',
  floor: '#D9B596',
  floorLine: '#C99F7F',
  paper: '#FBFAF5',
  paper2: '#F4EFE3',
  sky: '#D5EBF1',
  sky2: '#E9F4F2',
  sea: '#2D7BA3',
  sea2: '#5AA6C6',
  sea3: '#1F6489',
  hill: '#A9B98F',
  hill2: '#C6D0AE',
  blue: '#2E6E8E',
  white: '#FFFFFF',
  shade: '#DCE1D8',
  top: '#EEF1EA',
  pink: '#C83E7C',
  pink2: '#E0679D',
  pink3: '#A22F63',
  leaf: '#4E7A3A',
  leaf2: '#6E9852',
  ochre: '#D9A441',
};
const G = C.G;

/** Basit tohumlu rastgele (deterministik cizim icin). */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

/** Oblik kutu: on yuz + ust + yan. d derinlik. */
export function box(x, y, w, h, d, { front = C.white, top = C.top, side = C.shade, sw = 1.6, cls = '' } = {}) {
  const dx = d; const dy = -d * 0.6;
  return `<g class="${cls}" stroke="${G}" stroke-width="${sw}" stroke-linejoin="round">
    <path d="M${x},${y} l${dx},${dy} h${w} l${-dx},${-dy} z" fill="${top}"/>
    <path d="M${x + w},${y} l${dx},${dy} v${h} l${-dx},${-dy} z" fill="${side}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${front}"/>
  </g>`;
}

// ---------------------------------------------------------------- pencere
/** 500x400 yerel koordinatta pencere + Ege manzarasi. */
export function windowView(id = 'w') {
  const r = rng(7);
  // tepedeki beyaz kubik evler
  let houses = '';
  const spots = [
    [150, 222], [168, 228], [186, 220], [204, 230], [222, 224], [262, 232], [280, 226], [300, 234],
    [318, 228], [336, 236], [372, 240], [392, 234], [412, 242], [430, 236], [452, 244], [238, 236], [354, 230],
  ];
  spots.forEach(([x, y]) => {
    const w = 11 + Math.round(r() * 9); const h = 8 + Math.round(r() * 8);
    houses += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#fff" stroke="${G}" stroke-width=".9"/>`;
    houses += `<rect x="${x + w}" y="${y - h + 1.5}" width="3.5" height="${h - 1.5}" fill="${C.shade}" stroke="${G}" stroke-width=".7"/>`;
    if (r() > 0.45) houses += `<rect x="${x + w * 0.35}" y="${y - h * 0.55}" width="2.6" height="${h * 0.55}" fill="${C.blue}"/>`;
  });
  // dalga cizgileri
  let waves = '';
  for (let i = 0; i < 22; i++) {
    const x = 20 + r() * 450; const y = 268 + r() * 110; const w = 10 + r() * 22;
    waves += `<path d="M${x.toFixed(1)},${y.toFixed(1)} q${(w / 2).toFixed(1)},-3 ${w.toFixed(1)},0" />`;
  }
  return `
  <defs><clipPath id="${id}-glass"><rect x="16" y="16" width="468" height="368"/></clipPath></defs>
  <rect x="0" y="0" width="500" height="400" fill="${C.blue}" stroke="${G}" stroke-width="2.5"/>
  <g clip-path="url(#${id}-glass)">
    <rect x="0" y="0" width="500" height="400" fill="${C.sky}"/>
    <rect x="0" y="150" width="500" height="80" fill="${C.sky2}"/>
    <circle cx="404" cy="78" r="26" fill="#FBE8B8"/>
    <g fill="#fff" opacity=".9" class="atl-cloud">
      <path d="M70,92 q6,-16 24,-12 q8,-14 26,-6 q16,-4 20,12 q10,2 6,10 h-84 q-4,-8 8,-4z"/>
      <path d="M272,58 q5,-11 18,-8 q7,-10 20,-3 q12,-2 14,9 q8,2 4,8 h-62 q-3,-6 6,-6z"/>
    </g>
    <path d="M0,214 C60,196 120,186 190,200 C240,208 270,196 330,204 C400,212 450,206 500,214 V260 H0Z" fill="${C.hill2}" stroke="${G}" stroke-width="1"/>
    <path d="M0,236 C80,222 150,214 230,226 C300,236 380,226 500,238 V262 H0Z" fill="${C.hill}" stroke="${G}" stroke-width="1"/>
    ${houses}
    <g class="atl-mill" transform="translate(84 168)">
      <path d="M-9,48 L-6,8 H6 L9,48 Z" fill="#fff" stroke="${G}" stroke-width="1.2"/>
      <path d="M-7,8 Q0,-2 7,8 Z" fill="${C.woodDark}" stroke="${G}" stroke-width="1"/>
      <rect x="-2" y="30" width="4" height="9" fill="${C.blue}"/>
      <g class="atl-mill__sails" stroke="${G}" stroke-width="1">
        <path d="M0,6 L0,-22" /><path d="M0,6 L26,6" /><path d="M0,6 L0,34" /><path d="M0,6 L-26,6" />
        <path d="M0,-6 L7,-20 L0,-22Z M12,6 L24,13 L26,6Z M0,18 L-7,32 L0,34Z M-12,6 L-24,-1 L-26,6Z" fill="#fff"/>
        <circle cx="0" cy="6" r="2.4" fill="${G}"/>
      </g>
    </g>
    <rect x="0" y="256" width="500" height="150" fill="${C.sea}"/>
    <rect x="0" y="256" width="500" height="10" fill="${C.sea2}"/>
    <path d="M0,330 H500 V400 H0Z" fill="${C.sea3}" opacity=".35"/>
    <g class="atl-waves" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".55">${waves}</g>
    <g class="atl-boat">
      <g transform="translate(300 300)"><g class="atl-boat__hull">
        <path d="M-30,0 H30 L22,10 H-22 Z" fill="#fff" stroke="${G}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-27,4 H27" stroke="${C.terra}" stroke-width="2"/>
        <path d="M0,0 V-62" stroke="${G}" stroke-width="1.6"/>
        <path d="M2,-60 L28,-4 H2 Z" fill="#fff" stroke="${G}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M-2,-52 L-22,-4 H-2 Z" fill="#F6EEDC" stroke="${G}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M0,-62 l8,3 l-8,3z" fill="${C.terra}"/>
      </g></g>
    </g>
    <g class="atl-gull" fill="none" stroke="${G}" stroke-width="1.4" stroke-linecap="round">
      <path d="M180,104 q5,-5 9,0 q4,-5 9,0"/><path d="M214,92 q4,-4 7,0 q3,-4 7,0"/>
    </g>
    <path d="M40,16 L120,16 L20,384 L16,384 L16,140Z" fill="#fff" opacity=".14"/>
    <path d="M150,16 L176,16 L76,384 L50,384Z" fill="#fff" opacity=".1"/>
  </g>
  <rect x="245" y="16" width="10" height="368" fill="${C.blue}" stroke="${G}" stroke-width="1.6"/>
  <rect x="16" y="146" width="468" height="9" fill="${C.blue}" stroke="${G}" stroke-width="1.6"/>
  <rect x="16" y="16" width="468" height="368" fill="none" stroke="${G}" stroke-width="2"/>`;
}

/** Acik mavi kepenk (pencere yanlarinda). */
function shutter(x, y, w, h) {
  let slats = '';
  for (let yy = y + 14; yy < y + h - 8; yy += 11) slats += `<path d="M${x + 5},${yy} H${x + w - 5}"/>`;
  return `<g stroke="${G}" stroke-width="1.4"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.blue}"/>
    <g stroke="#fff" stroke-opacity=".45" stroke-width="1.2">${slats}</g></g>`;
}

// ---------------------------------------------------------------- raf susleri
function books(x, base, list) {
  // list: [w, h, renk, egim]
  let s = ''; let cx = x;
  list.forEach(([w, h, fill, tilt = 0]) => {
    s += `<rect x="${cx}" y="${base - h}" width="${w}" height="${h}" fill="${fill}" stroke="${G}" stroke-width="1.4" transform="rotate(${tilt} ${cx + w / 2} ${base})"/>`;
    s += `<path d="M${cx + 3},${base - h + 8} h${w - 6} M${cx + 3},${base - 9} h${w - 6}" stroke="${G}" stroke-opacity=".35" stroke-width="1"/>`;
    cx += w + 1.5;
  });
  return s;
}
function plant(x, base, s = 1) {
  return `<g transform="translate(${x} ${base}) scale(${s})" stroke="${G}" stroke-width="1.4" stroke-linejoin="round">
    <path d="M-14,0 L-17,-24 H17 L14,0Z" fill="${C.terra}"/>
    <path d="M-19,-24 H19 V-30 H-19Z" fill="#D8673F"/>
    <path d="M0,-30 C-6,-46 -22,-50 -28,-44 C-20,-40 -10,-38 0,-30Z" fill="${C.leaf2}"/>
    <path d="M0,-30 C4,-50 18,-58 26,-52 C18,-46 8,-40 0,-30Z" fill="${C.leaf}"/>
    <path d="M0,-30 C-2,-52 6,-66 12,-68 C10,-56 6,-42 0,-30Z" fill="${C.leaf2}"/>
  </g>`;
}
function jar(x, base) {
  return `<g stroke="${G}" stroke-width="1.4">
    <path d="M${x + 4},${base - 34} l-2,-30" stroke="${C.ochre}" stroke-width="4"/>
    <path d="M${x + 12},${base - 34} l3,-36" stroke="${C.terra}" stroke-width="4"/>
    <path d="M${x + 19},${base - 34} l5,-26" stroke="${C.blue}" stroke-width="4"/>
    <rect x="${x}" y="${base - 36}" width="26" height="36" rx="3" fill="#D9EBEE" fill-opacity=".85"/>
  </g>`;
}
function standingRolls(x, base) {
  return `<g stroke="${G}" stroke-width="1.4">
    <rect x="${x}" y="${base - 74}" width="14" height="74" rx="6" fill="${C.paper2}" transform="rotate(-7 ${x} ${base})"/>
    <rect x="${x + 14}" y="${base - 84}" width="14" height="84" rx="6" fill="#fff" transform="rotate(-2 ${x + 14} ${base})"/>
    <rect x="${x + 27}" y="${base - 66}" width="14" height="66" rx="6" fill="${C.paper2}" transform="rotate(6 ${x + 27} ${base})"/>
  </g>`;
}
function frameSketch(x, base, w = 60, h = 74) {
  return `<g stroke="${G}" stroke-width="1.4" transform="rotate(-4 ${x} ${base})">
    <rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${C.woodLight}"/>
    <rect x="${x + 7}" y="${base - h + 7}" width="${w - 14}" height="${h - 14}" fill="${C.paper}"/>
    <path d="M${x + 13},${base - 20} h${w - 26} M${x + 13},${base - 20} v-${h - 40} l${(w - 26) / 2},-14 l${(w - 26) / 2},14 v${h - 40}" fill="none" stroke-width="1.1"/>
  </g>`;
}
function teaGlass(x, base) {
  return `<g stroke="${G}" stroke-width="1.3">
    <ellipse cx="${x}" cy="${base}" rx="17" ry="4.5" fill="#fff"/>
    <path d="M${x - 8},${base - 2} C${x - 11},${base - 14} ${x - 4},${base - 18} ${x - 9},${base - 32} H${x + 9} C${x + 4},${base - 18} ${x + 11},${base - 14} ${x + 8},${base - 2} Z" fill="#B44E24" fill-opacity=".85"/>
    <path d="M${x - 9},${base - 32} H${x + 9}" stroke-width="1.6"/>
  </g>`;
}
function ball(x, base) {
  return `<g stroke="${G}" stroke-width="1.3"><circle cx="${x}" cy="${base - 13}" r="13" fill="#E8D7B5"/>
    <path d="M${x - 11},${base - 19} q11,8 22,0 M${x - 12},${base - 11} q12,8 24,0" fill="none" stroke-width="1"/></g>`;
}

/** Yatay raf birimi (yatay sahne). boards: raf ust yuzeylerinin y degerleri. */
function shelfUnit(x, y, w, h, boards, decor) {
  let s = `<rect x="${x + 10}" y="${y}" width="${w - 20}" height="${h}" fill="${C.wallShade}"/>`;
  s += `<rect x="${x}" y="${y - 16}" width="${w}" height="16" fill="${C.woodDark}" stroke="${G}" stroke-width="1.8"/>`;
  boards.forEach((by) => {
    s += `<rect x="${x}" y="${by}" width="${w}" height="13" fill="${C.wood}" stroke="${G}" stroke-width="1.8"/>`;
    s += `<path d="M${x + 4},${by + 13} h${w - 8}" stroke="${G}" stroke-opacity=".25" stroke-width="3"/>`;
  });
  s += decor;
  s += `<rect x="${x}" y="${y - 16}" width="14" height="${h + 30}" fill="${C.wood}" stroke="${G}" stroke-width="1.8"/>`;
  s += `<rect x="${x + w - 14}" y="${y - 16}" width="14" height="${h + 30}" fill="${C.wood}" stroke="${G}" stroke-width="1.8"/>`;
  return s;
}

// ---------------------------------------------------------------- masa
function sketchLines(x, y, w, h) {
  // eskiz kagidi uzerinde hafif kurşun kalem cizgileri: Bodrum evleri perspektifi
  const bx = x + w * 0.18; const by = y + h * 0.78;
  return `<g fill="none" stroke="#6B7A72" stroke-width="1" stroke-opacity=".55" stroke-linecap="round">
    <path d="M${x + 20},${by} H${x + w - 20}"/>
    <path d="M${bx},${by} v-60 h60 v60 M${bx + 60},${by - 60} l22,-12 v60 l-22,12"/>
    <path d="M${bx},${by - 60} l22,-12 h60"/>
    <path d="M${bx + 24},${by} v-26 a8,8 0 0 1 16,0 v26"/>
    <path d="M${bx + 110},${by} v-90 h70 v90 M${bx + 180},${by - 90} l20,-11 v90 l-20,11 M${bx + 110},${by - 90} l20,-11 h70"/>
    <path d="M${bx + 124},${by - 66} h16 v18 h-16z M${bx + 152},${by - 66} h16 v18 h-16z"/>
    <path d="M${bx + 230},${by} v-50 h60 v50 M${bx + 230},${by - 50} l16,-9 h60 l-16,9 M${bx + 290},${by - 50} l16,-9 v50 l-16,9"/>
    <path d="M${x + 24},${y + 22} h70 M${x + 24},${y + 32} h44" stroke-opacity=".4"/>
    <circle cx="${x + w - 40}" cy="${y + 34}" r="12" stroke-opacity=".4"/>
    <path d="M${x + w - 40},${y + 22} v24 M${x + w - 52},${y + 34} h24" stroke-opacity=".4"/>
  </g>`;
}

function desk(poly, frontY, extra = '') {
  const [a, b, c, d] = poly; // [x,y] sol-arka, sag-arka, sag-on, sol-on
  let grain = '';
  for (let i = 1; i < 7; i++) {
    const k = i / 7; const yy = a[1] + (frontY - a[1]) * k;
    const xl = a[0] + (d[0] - a[0]) * k; const xr = b[0] + (c[0] - b[0]) * k;
    grain += `<path d="M${xl + 20},${yy} C${xl + (xr - xl) * 0.3},${yy - 4} ${xl + (xr - xl) * 0.6},${yy + 5} ${xr - 20},${yy}"/>`;
  }
  return `<g stroke="${G}" stroke-width="2" stroke-linejoin="round">
    <path d="M${d[0]},${frontY} H${c[0]} V${frontY + 40} H${d[0]} Z" fill="${C.woodDark}"/>
    <path d="M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]} L${d[0]},${d[1]} Z" fill="${C.wood}"/>
    <g fill="none" stroke="${C.woodDark}" stroke-width="1.2" stroke-opacity=".6">${grain}</g>
    ${extra}
  </g>`;
}

/** Yatay (masaustu) sahne arka plani. W=1400, H=900. */
export function bgLandscape(L) {
  const { W, H, sheet } = L;
  const unitL = shelfUnit(24, 86, 396, 514, [250, 420, 590],
    books(256, 250, [[16, 64, C.blue], [12, 58, C.ochre], [18, 70, '#E9E2D0'], [14, 54, C.terra, 8]])
    + plant(348, 250, 0.82) + jar(378, 250)
    + frameSketch(256, 420) + standingRolls(324, 420) + ball(390, 420)
    + teaGlass(264, 590) + books(288, 590, [[18, 50, '#E9E2D0'], [14, 56, C.blue], [16, 46, C.leaf2]]) + plant(378, 590, 0.68));
  const unitR = shelfUnit(980, 86, 396, 514, [250, 420, 590],
    standingRolls(998, 250) + books(1050, 250, [[16, 66, C.terra], [14, 58, '#E9E2D0'], [18, 62, C.G], [12, 50, C.ochre, -9]])
    + jar(1124, 250)
    + plant(1022, 420, 0.8) + books(1050, 420, [[14, 58, C.blue], [16, 66, '#E9E2D0'], [14, 54, C.terra]]) + frameSketch(1100, 420, 50, 64)
    + ball(1010, 590) + books(1030, 590, [[16, 54, C.ochre], [18, 60, '#E9E2D0'], [14, 48, C.G]]) + standingRolls(1094, 590));

  const sx = sheet.x; const sy = sheet.y; const sw = sheet.w; const sh = sheet.h;
  const deskExtra = `
    <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${C.paper}" stroke-width="1.6"/>
    ${sketchLines(sx, sy, sw, sh)}
    <path d="M${sx - 38},${sy + 50} L${sx - 38},${sy + 200} L${sx + 58},${sy + 200} Z" fill="#CFE6EC" fill-opacity=".55" stroke-width="1.6"/>
    <path d="M${sx - 26},${sy + 82} L${sx - 26},${sy + 188} L${sx + 30},${sy + 188} Z" fill="${C.wood}" fill-opacity=".9" stroke-width="1.2"/>
    <rect x="${sx - 60}" y="${sy - 22}" width="${sw + 120}" height="15" fill="#F3F0E6" fill-opacity=".92" stroke-width="1.6"/>
    <path d="M${sx - 50},${sy - 14.5} h${sw + 100}" stroke-width=".8" stroke-dasharray="2 6"/>
    <g transform="rotate(-18 ${sx + sw + 70} ${sy + 150})">
      <path d="M${sx + sw + 20},${sy + 140} h120 l-6,14 h-108 z" fill="#EFE7D2" stroke-width="1.4"/>
      <path d="M${sx + sw + 30},${sy + 140} v5 M${sx + sw + 42},${sy + 140} v4 M${sx + sw + 54},${sy + 140} v5 M${sx + sw + 66},${sy + 140} v4 M${sx + sw + 78},${sy + 140} v5 M${sx + sw + 90},${sy + 140} v4 M${sx + sw + 102},${sy + 140} v5 M${sx + sw + 114},${sy + 140} v4" stroke-width="1"/>
    </g>
    <g transform="rotate(12 ${sx + sw + 40} ${sy + 210})"><rect x="${sx + sw + 10}" y="${sy + 204}" width="70" height="7" fill="${C.ochre}" stroke-width="1.3"/><path d="M${sx + sw + 80},${sy + 204} l12,3.5 l-12,3.5z" fill="${C.woodLight}" stroke-width="1.2"/></g>
    <rect x="${sx + sw + 40}" y="${sy + 30}" width="22" height="12" rx="2" fill="#F2B9A6" stroke-width="1.3" transform="rotate(-12 ${sx + sw + 50} ${sy + 36})"/>
  `;
  return `
  <rect x="-3000" y="-3000" width="${W + 6000}" height="${3000 + 610}" fill="${C.wall}"/>
  <rect x="-3000" y="610" width="${W + 6000}" height="3000" fill="${C.floor}"/>
  <g stroke="${C.floorLine}" stroke-width="1.5">${Array.from({ length: 40 }, (_, i) => `<path d="M${-1000 + i * 90},610 l${(i - 20) * 22},400"/>`).join('')}<path d="M-3000,680 H${W + 3000}"/><path d="M-3000,780 H${W + 3000}"/></g>
  <rect x="-3000" y="598" width="${W + 6000}" height="14" fill="${C.wallShade}" stroke="${G}" stroke-width="1.5"/>
  <g stroke="${G}" stroke-width="1.8">
    <rect x="-3000" y="-40" width="${W + 6000}" height="62" fill="${C.beam}"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${-20 + i * 180}" y="-40" width="30" height="74" fill="${C.woodDark}"/>`).join('')}
  </g>
  ${shutter(414, 60, 34, 360)}${shutter(952, 60, 34, 360)}
  <g transform="translate(450 50)">${windowView('wl')}</g>
  <path d="M440,450 H960 L980,472 H420 Z" fill="#fff" stroke="${G}" stroke-width="2" stroke-linejoin="round"/>
  <rect x="420" y="472" width="560" height="16" fill="${C.shade}" stroke="${G}" stroke-width="2"/>
  <g class="atl-bougain">${bougainvillea(452, 52, 1)}</g>
  ${pinboard(500, 506)}
  ${unitL}${unitR}
  ${desk([[150, 612], [1250, 612], [1330, 900], [70, 900]], 900, deskExtra)}
  <path d="M560,614 L860,614 L1000,900 L640,900 Z" fill="#FFF2C6" opacity=".28"/>
  ${teaGlass(1290, 852)}
  `;
}

/** Dikey (telefon) sahne arka plani. W=400, H=800 + L.dy (6 satirdan uzun raf). */
export function bgPortrait(L) {
  const { W, H, sheet, rows, dy = 0, spare } = L;
  let boards = '';
  rows.forEach((ry) => {
    boards += `<rect x="6" y="${ry}" width="${W - 12}" height="9" fill="${C.wood}" stroke="${G}" stroke-width="1.6"/>`;
    boards += `<path d="M14,${ry + 9} v8 h10 M${W - 14},${ry + 9} v8 h-10" fill="none" stroke="${G}" stroke-width="1.4"/>`;
  });
  // son satirin bos sag yarisi: alcak kitaplar + cay bardagi (raf araligi 52; susler 40'tan alcak)
  if (spare) {
    boards += books(spare.x + 14, spare.base, [[14, 38, C.blue], [12, 34, '#E9E2D0'], [16, 40, C.terra], [12, 30, C.ochre, 10]]);
    boards += plant(spare.x + 124, spare.base, 0.56) + teaGlass(spare.x + 160, spare.base);
  }
  const sx = sheet.x; const sy = sheet.y; const sw = sheet.w; const sh = sheet.h;
  const deskExtra = `
    <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${C.paper}" stroke-width="1.4"/>
    <g transform="translate(${sx} ${sy}) scale(${sw / 440})">${sketchLines(0, 0, 440, 270)}</g>
    <rect x="${sx - 10}" y="${sy - 12}" width="${sw + 20}" height="8" fill="#F3F0E6" stroke-width="1.3"/>
  `;
  return `
  <rect x="-3000" y="-3000" width="${W + 6000}" height="${3000 + 664 + dy}" fill="${C.wall}"/>
  <rect x="-3000" y="${664 + dy}" width="${W + 6000}" height="3000" fill="${C.floor}"/>
  ${shutter(2, 12, 22, 260)}${shutter(W - 24, 12, 22, 260)}
  <g transform="translate(24 8) scale(${352 / 500})">${windowView('wp')}</g>
  <g class="atl-bougain">${bougainvillea(26, 10, 0.7)}</g>
  <path d="M14,286 H386 L396,300 H4 Z" fill="#fff" stroke="${G}" stroke-width="1.8" stroke-linejoin="round"/>
  <rect x="4" y="300" width="392" height="10" fill="${C.shade}" stroke="${G}" stroke-width="1.6"/>
  ${boards}
  ${desk([[18, 668 + dy], [382, 668 + dy], [398, H], [2, H]], H, deskExtra)}
  `;
}

/** Pencere altindaki pano: raptiyeli eskizler. */
function pinboard(x, y) {
  const pin = (px, py, col) => `<circle cx="${px}" cy="${py}" r="4.2" fill="${col}" stroke="${G}" stroke-width="1.3"/>`;
  const sheet = (sx, sy, w, h, rot, inner, col) => `<g transform="rotate(${rot} ${sx + w / 2} ${sy})">
    <rect x="${sx}" y="${sy}" width="${w}" height="${h}" fill="${C.paper}" stroke="${G}" stroke-width="1.4"/>
    <g fill="none" stroke="${G}" stroke-width="1" stroke-opacity=".7">${inner(sx, sy, w, h)}</g>${pin(sx + w / 2, sy + 7, col)}</g>`;
  const elev = (sx, sy, w, h) => `<path d="M${sx + 10},${sy + h - 12} H${sx + w - 10} M${sx + 16},${sy + h - 12} v-30 h26 v30 M${sx + 42},${sy + h - 42} l8,-6 v30 M${sx + 54},${sy + h - 12} v-22 h22 v22 M${sx + 24},${sy + h - 12} v-10 a4,4 0 0 1 8,0 v10"/>`;
  const plan = (sx, sy, w, h) => `<path d="M${sx + 12},${sy + 16} h${w - 24} v${h - 28} h-${w - 24} z M${sx + w / 2},${sy + 16} v${(h - 28) * 0.55} M${sx + 12},${sy + h / 2 + 6} h${w / 2 - 22}" /><path d="M${sx + w / 2},${sy + 16 + (h - 28) * 0.55} a10,10 0 0 0 10,10" stroke-dasharray="2 2"/>`;
  const sect = (sx, sy, w, h) => `<path d="M${sx + 10},${sy + h - 12} H${sx + w - 10} M${sx + 14},${sy + h - 12} V${sy + 22} L${sx + w / 2},${sy + 14} L${sx + w - 14},${sy + 22} V${sy + h - 12} M${sx + 14},${sy + h / 2 + 4} H${sx + w - 14}"/><circle cx="${sx + w - 24}" cy="${sy + 30}" r="5" stroke="${C.terra}"/>`;
  const swatch = (sx, sy, w, h) => `<rect x="${sx + 10}" y="${sy + 18}" width="${(w - 26) / 3}" height="${h - 34}" fill="${C.blue}" stroke="none" opacity=".85"/><rect x="${sx + 13 + (w - 26) / 3}" y="${sy + 18}" width="${(w - 26) / 3}" height="${h - 34}" fill="${C.terra}" stroke="none" opacity=".85"/><rect x="${sx + 16 + 2 * (w - 26) / 3}" y="${sy + 18}" width="${(w - 26) / 3}" height="${h - 34}" fill="#E8D7B5" stroke="none"/><path d="M${sx + 10},${sy + h - 9} h${w - 30}"/>`;
  return `<g>
    <path d="M${x - 10},${y + 10} C${x + 100},${y + 24} ${x + 300},${y + 24} ${x + 410},${y + 10}" fill="none" stroke="${C.woodDark}" stroke-width="1.6"/>
    ${sheet(x, y + 12, 86, 66, -3, elev, C.terra)}
    ${sheet(x + 104, y + 18, 78, 62, 2, plan, C.blue)}
    ${sheet(x + 200, y + 16, 82, 66, -1.5, sect, C.ochre)}
    ${sheet(x + 300, y + 12, 74, 58, 3, swatch, C.terra)}
  </g>`;
}

/** Pencere kosesinden sarkan begonvil. */
function bougainvillea(x, y, s) {
  const r = rng(11);
  let blooms = '';
  const pts = [[0, 0], [18, -4], [36, 2], [54, -2], [70, 6], [8, 16], [26, 20], [44, 18], [-4, 30], [10, 40], [-6, 56], [4, 72], [-8, 90], [2, 108], [-4, 126], [30, 36], [88, 4], [104, 10]];
  pts.forEach(([px, py], i) => {
    const col = [C.pink, C.pink2, C.pink3][i % 3];
    const rr = 7 + r() * 5;
    blooms += `<circle cx="${px}" cy="${py}" r="${rr.toFixed(1)}" fill="${col}"/>`;
    if (i % 2) blooms += `<path d="M${px + 4},${py + 6} q8,2 10,10 q-8,0 -10,-10z" fill="${C.leaf}"/>`;
  });
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${G}" stroke-width="1.2">
    <path d="M-10,-6 C20,10 60,-4 110,8 M-2,0 C-10,40 6,80 -6,132" fill="none" stroke="${C.woodDark}" stroke-width="2.4"/>
    ${blooms}</g>`;
}

// ---------------------------------------------------------------- nesneler
/** Akademik maket cizimleri (120x96). */
export function maquette(slug, accent) {
  let body = '';
  if (slug === 'kultur-muzesi') {
    body = box(10, 48, 86, 24, 14) + box(26, 34, 34, 14, 10)
      + `<g stroke="${G}" stroke-width="1.1">${[22, 34, 46, 58, 70, 82].map((x) => `<path d="M${x},52 v18"/>`).join('')}</g>`
      + `<rect x="64" y="56" width="16" height="16" fill="${C.shade}" stroke="${G}" stroke-width="1.2"/>`;
  } else if (slug === 'konut-rezidans') {
    body = box(12, 44, 22, 28, 9) + box(40, 22, 22, 50, 9) + box(70, 50, 30, 22, 9)
      + `<g fill="none" stroke="${G}" stroke-width="1">${[30, 38, 46, 54, 62].map((y) => `<path d="M44,${y} h14"/>`).join('')}<path d="M16,52 h14 M16,60 h14 M74,58 h22"/></g>`;
  } else {
    body = box(16, 52, 84, 20, 14)
      + `<path d="M16,72 L2,72 L16,60 Z" fill="${C.shade}" stroke="${G}" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<g fill="${C.shade}" stroke="${G}" stroke-width="1.1">${[26, 44, 62, 80].map((x) => `<rect x="${x}" y="60" width="12" height="12"/>`).join('')}</g>`
      + box(64, 40, 20, 12, 8);
  }
  return `<svg viewBox="0 0 120 96" aria-hidden="true" focusable="false">
    <ellipse cx="62" cy="88" rx="56" ry="6" fill="${G}" opacity=".12"/>
    ${box(2, 72, 104, 10, 12, { front: '#F7F4EC', top: '#FFFFFF', side: '#E2E4DC' })}
    <rect x="2" y="77" width="104" height="3.5" fill="${accent}"/>
    ${body}
  </svg>`;
}

/** A1: spiral defter (140x104). */
export function notebook(accent) {
  let grid = '';
  for (let i = 0; i < 7; i++) grid += `<path d="M30,${22 + i * 10} H120"/>`;
  for (let i = 0; i < 9; i++) grid += `<path d="M${34 + i * 10},18 V86"/>`;
  let rings = '';
  for (let i = 0; i < 7; i++) rings += `<path d="M22,${20 + i * 10} c-8,0 -8,6 0,6" />`;
  return `<svg viewBox="0 0 140 104" aria-hidden="true" focusable="false">
    <g transform="rotate(-5 70 52)" stroke="${G}" stroke-width="1.6" stroke-linejoin="round">
      <ellipse cx="72" cy="98" rx="58" ry="5" fill="${G}" opacity=".12" stroke="none"/>
      <rect x="22" y="10" width="106" height="84" rx="3" fill="${accent}"/>
      <rect x="24" y="12" width="100" height="78" rx="2" fill="${C.paper}"/>
      <g stroke="#9FB7C4" stroke-width=".8">${grid}</g>
      <g fill="none" stroke-width="2">${rings}</g>
      <text x="76" y="64" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-weight="700" font-size="34" fill="${C.terra}" stroke="none">₺</text>
      <path d="M40,74 h22 M40,80 h36" stroke="${C.G}" stroke-width="1.2" stroke-opacity=".6"/>
      <g transform="rotate(28 100 70)"><rect x="80" y="66" width="50" height="6" fill="${C.ochre}" stroke-width="1.2"/><path d="M130,66 l9,3 l-9,3z" fill="${C.woodLight}" stroke-width="1"/></g>
    </g>
  </svg>`;
}

/** A2: alet kutusu (140x104). */
export function toolbox(accent) {
  return `<svg viewBox="0 0 140 104" aria-hidden="true" focusable="false">
    <g stroke="${G}" stroke-width="1.8" stroke-linejoin="round">
      <ellipse cx="70" cy="98" rx="60" ry="5" fill="${G}" opacity=".12" stroke="none"/>
      <path d="M50,34 V22 a6,6 0 0 1 6,-6 h28 a6,6 0 0 1 6,6 V34" fill="none" stroke-width="4"/>
      <path d="M14,34 H126 L120,92 H20 Z" fill="${accent}"/>
      <path d="M10,34 H130 V48 H10 Z" fill="#D9653F"/>
      <rect x="30" y="44" width="10" height="10" rx="2" fill="#E8D7B5"/>
      <rect x="100" y="44" width="10" height="10" rx="2" fill="#E8D7B5"/>
      <circle cx="70" cy="70" r="14" fill="${C.paper}"/>
      <path d="M65,62 L78,70 L65,78 Z" fill="${G}" stroke="none"/>
      <path d="M22,84 H118" stroke-opacity=".4"/>
    </g>
  </svg>`;
}

/** Kubo: beyaz kup Bodrum evi (180x210). */
export function kuboSVG() {
  return `<svg class="kubo__svg" viewBox="0 0 180 214" aria-hidden="true" focusable="false">
  <ellipse class="kubo__shadow" cx="92" cy="205" rx="72" ry="7" fill="${G}" opacity=".16"/>
  <g class="kubo__notes"><g transform="translate(150 40)"><g class="kubo__note n1" fill="${G}" stroke="${G}"><path d="M0,0 V-20 L12,-24 V-4" fill="none" stroke-width="2.4"/><ellipse cx="-4" cy="0" rx="5" ry="3.6" stroke="none"/><ellipse cx="8" cy="-4" rx="5" ry="3.6" stroke="none"/></g></g><g transform="translate(26 34)"><g class="kubo__note n2" fill="${C.terra}" stroke="${C.terra}"><path d="M0,0 V-20 L12,-24 V-4" fill="none" stroke-width="2.4"/><ellipse cx="-4" cy="0" rx="5" ry="3.6" stroke="none"/><ellipse cx="8" cy="-4" rx="5" ry="3.6" stroke="none"/></g></g><g transform="translate(160 78)"><g class="kubo__note n3" fill="${C.blue}" stroke="${C.blue}"><path d="M0,0 V-20 L12,-24 V-4" fill="none" stroke-width="2.4"/><ellipse cx="-4" cy="0" rx="5" ry="3.6" stroke="none"/><ellipse cx="8" cy="-4" rx="5" ry="3.6" stroke="none"/></g></g></g>
  <g class="kubo__body" stroke="${G}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <g class="kubo__feet" fill="${G}" stroke="none">
      <rect x="38" y="190" width="26" height="12" rx="6"/><rect x="112" y="190" width="26" height="12" rx="6"/>
    </g>
    <path d="M150,64 l18,-12 v128 l-18,12 z" fill="${C.shade}"/>
    <path d="M20,64 l18,-12 h130 l-18,12 z" fill="${C.top}"/>
    <g class="kubo__chimney">
      <path d="M116,56 v-28 h20 v28" fill="#fff"/>
      <path d="M136,28 l8,-5 v26 l-8,5" fill="${C.shade}"/>
      <path d="M112,28 h28 l7,-5 h-28 z" fill="#fff"/>
      <path d="M121,46 v-6 a3,3 0 0 1 6,0 v6 z" fill="${G}" stroke-width="1.5"/>
    </g>
    <rect x="20" y="64" width="130" height="128" rx="3" fill="#fff"/>
    <path d="M22,76 H148" stroke-width="1.6" stroke-opacity=".5"/>
    <g class="kubo__eye kubo__eye--l">
      <rect x="31" y="92" width="8" height="40" fill="${C.blue}" stroke-width="2"/>
      <rect x="42" y="92" width="32" height="40" rx="2" fill="#1E3B40"/>
      <g class="kubo__pupil"><rect x="49" y="100" width="9" height="11" rx="2" fill="#fff"/><rect x="61" y="114" width="5" height="6" rx="1.5" fill="#fff" stroke="none" opacity=".7"/></g>
      <rect class="kubo__lid" x="42" y="92" width="32" height="40" rx="2" fill="${C.blue}"/>
      <path d="M38,134 h40" stroke-width="3"/>
    </g>
    <g class="kubo__eye kubo__eye--r">
      <rect x="131" y="92" width="8" height="40" fill="${C.blue}" stroke-width="2"/>
      <rect x="96" y="92" width="32" height="40" rx="2" fill="#1E3B40"/>
      <g class="kubo__pupil"><rect x="103" y="100" width="9" height="11" rx="2" fill="#fff"/><rect x="115" y="114" width="5" height="6" rx="1.5" fill="#fff" stroke="none" opacity=".7"/></g>
      <rect class="kubo__lid" x="96" y="92" width="32" height="40" rx="2" fill="${C.blue}"/>
      <path d="M92,134 h40" stroke-width="3"/>
    </g>
    <ellipse cx="46" cy="148" rx="8" ry="4" fill="${C.terra}" opacity=".3" stroke="none"/>
    <ellipse cx="124" cy="148" rx="8" ry="4" fill="${C.terra}" opacity=".3" stroke="none"/>
    <g class="kubo__mouth">
      <path d="M70,190 v-22 a15,15 0 0 1 30,0 v22 z" fill="#1B2E2A"/>
      <ellipse cx="85" cy="186" rx="8" ry="4" fill="${C.terra}" stroke="none"/>
      <path class="kubo__door" d="M70,190 v-22 a15,15 0 0 1 30,0 v22 z" fill="${C.blue}" stroke-width="2.5"/>
      <path d="M66,190 v-22 a19,19 0 0 1 38,0 v22" fill="none" stroke-width="2"/>
    </g>
    <path d="M60,192 h50 v6 h-50z" fill="${C.shade}" stroke-width="2"/>
    <g class="kubo__plant" stroke-width="1.6">
      <path d="M118,192 l-3,-14 h18 l-3,14z" fill="${C.terra}"/>
      <path d="M124,178 c-4,-10 -12,-12 -14,-8 c4,2 8,4 14,8z M124,178 c2,-12 10,-16 13,-12 c-4,2 -8,6 -13,12z" fill="${C.leaf2}"/>
    </g>
    <g class="kubo__bougain" stroke-width="1.4">
      <path d="M22,60 C40,58 56,66 70,62 M22,64 C16,90 26,116 18,140" fill="none" stroke="${C.woodDark}" stroke-width="2.2"/>
      <circle cx="26" cy="58" r="9" fill="${C.pink}"/><circle cx="42" cy="56" r="8" fill="${C.pink2}"/><circle cx="57" cy="61" r="7" fill="${C.pink3}"/>
      <circle cx="70" cy="58" r="6" fill="${C.pink}"/><circle cx="18" cy="72" r="8" fill="${C.pink2}"/><circle cx="22" cy="88" r="7" fill="${C.pink}"/>
      <circle cx="16" cy="104" r="6.5" fill="${C.pink3}"/><circle cx="21" cy="120" r="6" fill="${C.pink2}"/><circle cx="16" cy="136" r="5" fill="${C.pink}"/>
      <path d="M34,64 q8,2 10,10 q-8,0 -10,-10z M12,80 q-8,2 -9,10 q8,-1 9,-10z M24,110 q8,2 9,10 q-8,0 -9,-10z M50,66 q6,4 6,10 q-6,-3 -6,-10z" fill="${C.leaf}"/>
    </g>
  </g>
</svg>`;
}
