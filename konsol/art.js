// Konsol odasinin ozgun SVG cizimleri. Hepsi kodla uretilir; disaridan gorsel yok.
// Renkler: koyu yesil #113F31, kiremit #C34F2A, krem govde, sicak ahsap.
const INK = '#10201A';
const CREAM = '#F1E7CF';
const CREAM_D = '#DCCDAA';
const CREAM_L = '#FBF4E2';
const GREEN = '#113F31';
const TERRA = '#C34F2A';
const WOOD = '#7A5236';
const WOOD_D = '#573722';
const WOOD_L = '#9A6B47';

/* ---------------------------------------------------------------
   Piko: tiknaz ev konsolu. Ekrani yok, kolu yok.
   Ustte kartus yuvasi, ondeki iki kumanda girisi goz, guc LED'i burun,
   havalandirma izgarasi agiz, kisa ayaklar. viewBox 180x150.
   --------------------------------------------------------------- */
function port(x) {
  // kumanda girisi (goz): ustu duz, alti yuvarlak; buyuk parilti goze canlilik verir
  return `
    <g class="pk-port" transform="translate(${x} 0)">
      <path d="M-13 61 h26 a3.5 3.5 0 0 1 3.5 3.5 v4 a13 13 0 0 1 -13 12.5 h-7 a13 13 0 0 1 -13 -12.5 v-4 a3.5 3.5 0 0 1 3.5 -3.5z"
        fill="${GREEN}" stroke="${INK}" stroke-width="3"/>
      <g fill="${CREAM}" opacity=".32"><circle cx="-1" cy="75" r="1.4"/><circle cx="4" cy="75" r="1.4"/><circle cx="1.5" cy="70.5" r="1.4"/><circle cx="6.5" cy="70.5" r="1.4"/></g>
      <circle cx="-5" cy="68" r="4" fill="${CREAM_L}"/>
      <circle cx="1.6" cy="66" r="1.7" fill="${CREAM_L}" opacity=".85"/>
    </g>`;
}

export const PIKO_SVG = `
<svg class="pk" viewBox="0 0 180 150" aria-hidden="true" focusable="false">
  <ellipse class="pk-shadow" cx="90" cy="141" rx="72" ry="7" fill="#000" opacity=".3"/>
  <g class="pk-body">
    <rect x="30" y="118" width="24" height="18" rx="6" fill="${GREEN}" stroke="${INK}" stroke-width="3"/>
    <rect x="126" y="118" width="24" height="18" rx="6" fill="${GREEN}" stroke="${INK}" stroke-width="3"/>
    <g class="pk-cart" opacity="0">
      <rect class="pk-cart__body" x="62" y="4" width="56" height="34" rx="3" fill="#3A4540" stroke="${INK}" stroke-width="3"/>
      <rect class="pk-cart__label" x="68" y="10" width="44" height="22" rx="2" fill="${TERRA}"/>
    </g>
    <rect x="48" y="24" width="84" height="20" rx="6" fill="${CREAM_D}" stroke="${INK}" stroke-width="4"/>
    <rect class="pk-slot" x="58" y="29.5" width="64" height="7" rx="2" fill="${INK}"/>
    <rect x="16" y="38" width="148" height="92" rx="24" fill="${CREAM}" stroke="${INK}" stroke-width="4"/>
    <path d="M18 104 H162 V106 a22 22 0 0 1 -22 22 H40 a22 22 0 0 1 -22 -22z" fill="${GREEN}"/>
    <rect x="16" y="38" width="148" height="92" rx="24" fill="none" stroke="${INK}" stroke-width="4"/>
    <path d="M34 46 H146" stroke="${CREAM_L}" stroke-width="5" stroke-linecap="round"/>
    <path d="M160 60 V98" stroke="${CREAM_D}" stroke-width="5" stroke-linecap="round"/>
    <rect x="138" y="27" width="18" height="11" rx="3" fill="${TERRA}" stroke="${INK}" stroke-width="3"/>
    <g class="pk-eyes">${port(63)}${port(117)}</g>
    <ellipse cx="45" cy="88" rx="7.5" ry="3.8" fill="${TERRA}" opacity=".3"/>
    <ellipse cx="135" cy="88" rx="7.5" ry="3.8" fill="${TERRA}" opacity=".3"/>
    <circle class="pk-glow" cx="90" cy="82" r="11" fill="#FF8A57" opacity="0"/>
    <circle class="pk-led" cx="90" cy="82" r="4.6" fill="${TERRA}" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="88.6" cy="80.6" r="1.3" fill="#FFD2BC" opacity=".9"/>
    <g class="pk-mouth">
      <path class="pk-mouth__in" d="M76 91 h28 a2.5 2.5 0 0 1 2.5 2.5 q0 9 -16.5 9 q-16.5 0 -16.5 -9 a2.5 2.5 0 0 1 2.5 -2.5z" fill="${INK}"/>
      <g stroke="${CREAM}" stroke-width="2.6" stroke-linecap="round">
        <path d="M83 93 V98.5"/><path d="M90 93 V100"/><path d="M97 93 V98.5"/>
      </g>
    </g>
    <text x="30" y="121" fill="${CREAM}" opacity=".85" font-family="VT323, monospace" font-size="15" letter-spacing="1.5">piko</text>
    <g fill="${CREAM}" opacity=".55"><rect x="132" y="113" width="3" height="3"/><rect x="138" y="113" width="3" height="3"/><rect x="144" y="113" width="3" height="3"/></g>
  </g>
</svg>`;

/* ---------------------------------------------------------------
   CRT televizyon: ahsap kasa, kavisli cam, sagda hoparlor + dugmeler,
   ustte anten. viewBox 340x330. Ekran deligi x26 y72 w222 h170.
   --------------------------------------------------------------- */
export const TV_SCREEN = { x: 26, y: 72, w: 222, h: 170, vw: 340, vh: 330 };
export const TV_SVG = `
<svg class="tv__art" viewBox="0 0 340 330" aria-hidden="true" focusable="false">
  <g stroke="${INK}" stroke-width="3.5" stroke-linecap="round">
    <path d="M170 42 L118 4" /><path d="M170 42 L228 10"/>
  </g>
  <circle cx="118" cy="4" r="3.5" fill="${CREAM_D}" stroke="${INK}" stroke-width="2"/>
  <circle cx="228" cy="10" r="3.5" fill="${CREAM_D}" stroke="${INK}" stroke-width="2"/>
  <path d="M148 44 a22 12 0 0 1 44 0z" fill="#2B2622" stroke="${INK}" stroke-width="3"/>
  <rect x="2" y="42" width="336" height="274" rx="26" fill="${WOOD}" stroke="${INK}" stroke-width="4"/>
  <path d="M20 50 H320" stroke="${WOOD_L}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <g stroke="${WOOD_D}" stroke-width="2" fill="none" opacity=".55">
    <path d="M8 120 q8 40 0 80"/><path d="M332 110 q-8 50 0 100"/><path d="M14 230 q10 30 4 70"/>
  </g>
  <rect x="12" y="56" width="250" height="248" rx="20" fill="#2B2622" stroke="${INK}" stroke-width="3"/>
  <rect x="${TV_SCREEN.x}" y="${TV_SCREEN.y}" width="${TV_SCREEN.w}" height="${TV_SCREEN.h}" rx="22" fill="#0B1411"/>
  <rect x="${TV_SCREEN.x - 4}" y="${TV_SCREEN.y - 4}" width="${TV_SCREEN.w + 8}" height="${TV_SCREEN.h + 8}" rx="25" fill="none" stroke="#141110" stroke-width="5"/>
  <rect x="24" y="262" width="226" height="30" rx="6" fill="#231F1C"/>
  <rect x="34" y="274" width="34" height="6" rx="2" fill="${TERRA}"/>
  <text class="tv__ch" x="78" y="281" fill="${CREAM_D}" opacity=".7" font-family="VT323, monospace" font-size="14" letter-spacing="2">KANAL 3</text>
  <g fill="#1B1816">
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="276" y="${70 + i * 11}" width="46" height="5" rx="2.5"/>`).join('')}
  </g>
  <circle cx="299" cy="186" r="15" fill="#2B2622" stroke="${INK}" stroke-width="3"/>
  <path d="M299 186 L299 174" stroke="${CREAM_D}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="299" cy="230" r="11" fill="#2B2622" stroke="${INK}" stroke-width="3"/>
  <path d="M299 230 L307 224" stroke="${CREAM_D}" stroke-width="3" stroke-linecap="round"/>
  <circle class="tv__led" cx="299" cy="272" r="4" fill="#5B1E10" stroke="${INK}" stroke-width="2"/>
  <rect x="30" y="314" width="26" height="14" rx="3" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <rect x="284" y="314" width="26" height="14" rx="3" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
</svg>`;

/* TV sehpasi (masaustu). viewBox 370x220 */
export const STAND_SVG = `
<svg viewBox="0 0 370 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <rect x="2" y="2" width="366" height="20" rx="4" fill="${WOOD_L}" stroke="${INK}" stroke-width="4"/>
  <rect x="14" y="22" width="342" height="178" fill="${WOOD}" stroke="${INK}" stroke-width="4"/>
  <rect x="28" y="36" width="150" height="150" fill="#3A2618" stroke="${INK}" stroke-width="3"/>
  <g stroke="${INK}" stroke-width="2">
    <rect x="36" y="74" width="16" height="112" fill="${GREEN}"/>
    <rect x="52" y="64" width="12" height="122" fill="${TERRA}"/>
    <rect x="64" y="80" width="18" height="106" fill="${CREAM_D}"/>
    <rect x="82" y="70" width="10" height="116" fill="#2E6E8E"/>
    <rect x="98" y="88" width="16" height="98" fill="#6F7D3E" transform="rotate(-12 106 186)"/>
  </g>
  <rect x="132" y="150" width="40" height="36" fill="${CREAM}" stroke="${INK}" stroke-width="2"/>
  <path d="M138 160 h28 M138 168 h20 M138 176 h24" stroke="${GREEN}" stroke-width="2"/>
  <rect x="192" y="36" width="150" height="150" fill="${WOOD_L}" stroke="${INK}" stroke-width="3"/>
  <rect x="204" y="48" width="126" height="126" fill="none" stroke="${WOOD_D}" stroke-width="3"/>
  <circle cx="214" cy="111" r="5" fill="${CREAM_D}" stroke="${INK}" stroke-width="2"/>
  <rect x="20" y="200" width="22" height="18" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <rect x="328" y="200" width="22" height="18" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
</svg>`;

/* Pencere: yagmurlu aksam, uzakta sehir isiklari. viewBox 250x310.
   Cam alani x42 y26 w166 h236 -> yagmur katmani bu alana oturur. */
export const WINDOW_GLASS = { x: 42, y: 26, w: 166, h: 236, vw: 250, vh: 310 };
function skyline() {
  // ozgun, sade siluet; isikli pencereler sabit (titreme yok)
  const b = [
    [42, 200, 26, 62], [66, 176, 22, 86], [86, 214, 30, 48], [114, 160, 18, 102], [130, 190, 28, 72],
    [156, 206, 20, 56], [174, 170, 34, 92],
  ];
  let s = '';
  b.forEach(([x, y, w, h], i) => {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${i % 2 ? '#111A24' : '#0D141C'}"/>`;
    for (let yy = y + 8; yy < 258; yy += 12) {
      for (let xx = x + 4; xx < x + w - 4; xx += 8) {
        if (((xx * 7 + yy * 13 + i * 5) % 11) < 3) s += `<rect x="${xx}" y="${yy}" width="4" height="5" fill="#F2C46A" opacity="${0.55 + ((xx + yy) % 4) * 0.1}"/>`;
      }
    }
  });
  s += `<path d="M114 160 l9 -14 l9 14z" fill="#111A24"/>`;
  return s;
}
export const WINDOW_SVG = `
<svg viewBox="0 0 250 310" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="kn-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#151E2A"/><stop offset=".7" stop-color="#2A394A"/><stop offset="1" stop-color="#3B4552"/>
    </linearGradient>
  </defs>
  <rect x="30" y="14" width="190" height="262" fill="#CDBF9F" stroke="${INK}" stroke-width="4"/>
  <rect x="42" y="26" width="166" height="236" fill="url(#kn-sky)"/>
  <circle cx="176" cy="58" r="13" fill="#E9E1C8" opacity=".55"/>
  ${skyline()}
  <g fill="#C9D6E4" opacity=".22">
    <circle cx="70" cy="70" r="2.2"/><circle cx="150" cy="120" r="1.8"/><circle cx="96" cy="150" r="2.4"/><circle cx="184" cy="210" r="2"/><circle cx="60" cy="226" r="1.6"/>
  </g>
  <rect x="122" y="26" width="7" height="236" fill="#CDBF9F" stroke="${INK}" stroke-width="2"/>
  <rect x="42" y="140" width="166" height="7" fill="#CDBF9F" stroke="${INK}" stroke-width="2"/>
  <rect x="42" y="26" width="166" height="236" fill="none" stroke="${INK}" stroke-width="3"/>
  <rect x="18" y="272" width="214" height="16" rx="3" fill="#E2D5B6" stroke="${INK}" stroke-width="4"/>
  <rect x="0" y="2" width="250" height="8" rx="4" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <path d="M4 10 H48 C44 80 52 180 40 300 H4z" fill="#8F3B22" stroke="${INK}" stroke-width="3.5"/>
  <path d="M18 14 C16 100 22 200 16 296 M32 14 C32 100 34 190 30 298" stroke="#6F2C18" stroke-width="2.5" fill="none"/>
  <path d="M246 10 H202 C206 80 198 180 210 300 H246z" fill="#8F3B22" stroke="${INK}" stroke-width="3.5"/>
  <path d="M232 14 C234 100 228 200 234 296 M218 14 C218 100 216 190 220 298" stroke="#6F2C18" stroke-width="2.5" fill="none"/>
</svg>`;

/* Duvardaki cerceveli plan cizimi (mimar odasi). viewBox 200x140 */
export const FRAME_SVG = `
<svg viewBox="0 0 200 140" aria-hidden="true" focusable="false">
  <rect x="2" y="2" width="196" height="136" fill="${WOOD_D}" stroke="${INK}" stroke-width="4"/>
  <rect x="12" y="12" width="176" height="116" fill="${CREAM_L}"/>
  <g fill="none" stroke="${GREEN}" stroke-width="3" stroke-linecap="square">
    <path d="M30 28 H170 V112 H30z"/>
    <path d="M92 28 V70 M92 84 V112 M30 70 H70 M120 70 H170 M120 70 V112"/>
  </g>
  <g fill="none" stroke="${GREEN}" stroke-width="1.5">
    <path d="M70 70 A14 14 0 0 1 84 84" /><path d="M120 92 A14 14 0 0 0 106 106"/>
    <path d="M132 34 v30 M140 34 v30 M148 34 v30 M156 34 v30 M164 34 v30"/>
  </g>
  <path d="M38 120 H90" stroke="${TERRA}" stroke-width="3"/>
  <path d="M150 20 l14 -6 M146 24 l22 -10" stroke="${TERRA}" stroke-width="1.5" opacity=".8"/>
</svg>`;

/* Masa lambasi. viewBox 70x150 */
export const LAMP_SVG = `
<svg viewBox="0 0 70 150" aria-hidden="true" focusable="false">
  <path d="M14 8 H56 L68 58 H2z" fill="#F6D9A0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M8 46 H62" stroke="${TERRA}" stroke-width="4"/>
  <rect x="31" y="58" width="8" height="70" fill="${GREEN}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M12 146 a23 14 0 0 1 46 0z" fill="${GREEN}" stroke="${INK}" stroke-width="3.5"/>
</svg>`;

/* Pencere alti radyator. viewBox 240x86 */
export const RADIATOR_SVG = `
<svg viewBox="0 0 240 86" aria-hidden="true" focusable="false">
  <rect x="6" y="12" width="228" height="8" rx="3" fill="${CREAM_D}" stroke="${INK}" stroke-width="3"/>
  ${Array.from({ length: 11 }, (_, i) => `<rect x="${12 + i * 20}" y="14" width="16" height="64" rx="7" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
  <path d="M${17 + i * 20} 24 V68" stroke="${CREAM_L}" stroke-width="2.5" stroke-linecap="round"/>`).join('')}
  <rect x="6" y="66" width="228" height="8" rx="3" fill="${CREAM_D}" stroke="${INK}" stroke-width="3"/>
  <rect x="226" y="56" width="12" height="12" rx="3" fill="${TERRA}" stroke="${INK}" stroke-width="2.5"/>
  <rect x="18" y="74" width="8" height="10" fill="${INK}"/><rect x="214" y="74" width="8" height="10" fill="${INK}"/>
</svg>`;

/* Duvar saati: ibreler JS ile gercek saate ayarlanir. viewBox 100x100 */
export const CLOCK_SVG = `
<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <circle cx="50" cy="50" r="46" fill="${GREEN}" stroke="${INK}" stroke-width="4"/>
  <circle cx="50" cy="50" r="38" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="48.5" y="15" width="3" height="${i % 3 ? 4 : 8}" fill="${i % 3 ? GREEN : TERRA}" transform="rotate(${i * 30} 50 50)"/>`).join('')}
  <path class="clk-h" d="M50 50 V30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path class="clk-m" d="M50 50 V20" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="50" cy="50" r="4" fill="${TERRA}" stroke="${INK}" stroke-width="2"/>
</svg>`;

/** Kablo yolu (kuyruk gibi): Piko'nun arkasindan TV'ye. Sahne birimiyle. */
export const CABLE = {
  wide: 'M846 640 C 884 684, 906 702, 936 692 S 990 676, 1012 650',
  tall: 'M146 238 C 160 250, 168 250, 176 244 S 186 232, 190 226',
  short: 'M782 366 C 804 396, 826 404, 846 398 S 872 386, 884 374',
};
