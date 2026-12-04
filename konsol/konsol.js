// Konsol temasi: giris modulu.
// Akis: kartus -> Piko'nun yuvasi -> TV acilir -> kamera ekrana yaklasir -> acilis ekrani -> openProject.
import { ALL, getItem, indexOf } from '../shared/js/data.js';
import { t, onLang, applyI18n, getLang } from '../shared/js/i18n.js';
import { el, sleep, tween, ease, lerp, reducedMotion, isTouch } from '../shared/js/util.js';
import { sfx } from '../shared/js/sound.js';
import { stings } from '../shared/js/stings.js';
import { Dialog } from '../shared/js/dialog.js';
import {
  openProject, openAbout, openContact, openFromRoute, onViewer, isViewerOpen, routeFromHash,
} from '../shared/js/viewer.js';
import { mountChrome } from '../shared/js/chrome.js';
import { LINES, pick } from '../shared/js/lines.js';
import {
  PIKO_SVG, STAND_SVG, WINDOW_SVG, FRAME_SVG, LAMP_SVG, RADIATOR_SVG, CLOCK_SVG, CABLE,
} from './art.js';
import { TV } from './tv.js';
import { SHORT, TXT, monoOf } from './text.js';

const SKIN = 'konsol';
const PIKO = LINES.piko;

/* ------------------------------------------------------------------ yerlesim
   [x, y, w, h] sahne birimi. wide: 1280x800, tall: 400x846 (dikey telefon),
   short: 1260x420 (yatay telefon / alcak pencere: tek uzun raf, altta kutular, Piko, TV). */
const POS = {
  wide: {
    win: [20, 34, 250, 310], frame: [516, 350, 130, 91], shelf: [292, 24, 616, 310],
    glow: [880, 60, 700, 700], rug: [360, 600, 800, 400], stand: [900, 470, 370, 220],
    tv: [910, 180, 300, 291], lamp: [1214, 360, 52, 111], piko: [664, 520, 204, 170],
    acad: [16, 520, 304, 172], tool: [336, 520, 208, 172],
    rad: [30, 414, 232, 83], clock: [1120, 54, 84, 84],
  },
  tall: {
    win: [12, 6, 130, 161], frame: null, shelf: [4, 262, 392, 440],
    glow: [-60, -120, 520, 520], rug: null, stand: null,
    tv: [168, 41, 228, 221], lamp: null, piko: [8, 141, 150, 125],
    acad: [2, 704, 234, 124], tool: [240, 704, 158, 124],
    rad: null, clock: null,
  },
  short: {
    win: null, frame: null, shelf: [4, 0, 1252, 172],
    glow: [800, -60, 560, 560], rug: [380, 384, 700, 260], stand: [850, 350, 300, 66],
    tv: [905, 164, 191, 186], lamp: [1104, 266, 40, 85], piko: [600, 246, 204, 170],
    acad: [24, 232, 304, 172], tool: [348, 232, 208, 172],
    rad: null, clock: [690, 178, 56, 56],
  },
};
const STAGE = { wide: [1280, 800], tall: [400, 846], short: [1260, 420] };
// Dikey ve alcak yerlesimde diyalog sahnenin ustunde kendi seridinde durur (TV'yi, Piko'yu ortmez).
// Serit, kartuslari 45 px'in altina indirecekse daralir (cok kucuk telefonlar).
const STRIP = { wide: 0, tall: 84, short: 66 };
const UMIN = { wide: 0, tall: 45 / 70, short: 45 / 88 };
// Ana raf 13 'work' kartusu tasir (01 Valenza ... 13 Ay Reklam): genis 7+6 iki kat, dikey 5+5+3 uc kat,
// alcak tek uzun kat. Raf genisligi sabit (wide 616, tall ic 372, short 1252): kolon x genislik + bosluk + kenar
// bu genislige sigar. Kayit sayisi degisirse bu satirlari yeniden hesapla.
const CARTS = {
  wide: { shelfCols: 7, shelfW: 80, gap: 8, pad: 4, boxW: 88, boxH: 104, boxGap: 8 },
  tall: { shelfCols: 5, shelfW: 70, gap: 5, pad: 0, boxW: 70, boxH: 96, boxGap: 4 },
  short: { shelfCols: 13, shelfW: 88, gap: 8, pad: 0, boxW: 88, boxH: 104, boxGap: 8 },
};

const fmt = (line, title) => ({
  tr: line.tr.replace(/\{title\}/g, title.tr ?? title),
  en: line.en.replace(/\{title\}/g, title.en ?? title),
});
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lumRgb = (c) => {
  const l = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
};
const cr = (a, b) => { const x = lumRgb(a); const y = lumRgb(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const INK_D = '#10201A'; const INK_L = '#FBF4E2';
/** Etiket murekkebi: kontrasti yuksek olan. Ikisi de 4.5:1'in altindaysa numaraya koyu yari saydam serit. */
function inkFor(accent) {
  const a = rgb(accent); const d = cr(a, rgb(INK_D)); const l = cr(a, rgb(INK_L));
  const ink = d >= l ? INK_D : INK_L;
  // serit: accent uzerine %38 koyu yesil -> krem numara
  const band = a.map((v, i) => Math.round(v * 0.62 + rgb('#10201A')[i] * 0.38));
  return { ink, band: Math.max(d, l) < 4.5 && cr(band, rgb(INK_L)) >= 4.5 };
}

/* ------------------------------------------------------------------ DOM */
const scene = document.getElementById('scene');
const stage = el('div', { class: 'stage' });
const at = (cls, html = '') => { const n = el('div', { class: `${cls} at`, 'aria-hidden': 'true' }); n.innerHTML = html; return n; };

const wall = el('div', { class: 'wall', 'aria-hidden': 'true' });
const wainscot = el('div', { class: 'wainscot', 'aria-hidden': 'true' });
const floor = el('div', { class: 'floor', 'aria-hidden': 'true' });
const glow = at('glow');
const rug = at('rug');
const win = at('win', `${WINDOW_SVG}<div class="rain"></div>`);
const frame = at('frame', FRAME_SVG);
const stand = at('stand', STAND_SVG);
const lamp = at('lamp', LAMP_SVG);
const rad = at('rad', RADIATOR_SVG);
const clock = at('clock', CLOCK_SVG);
function tick() {
  const d = new Date(); const m = d.getMinutes(); const h = (d.getHours() % 12) + m / 60;
  clock.querySelector('.clk-h').setAttribute('transform', `rotate(${h * 30} 50 50)`);
  clock.querySelector('.clk-m').setAttribute('transform', `rotate(${m * 6} 50 50)`);
}
tick(); setInterval(tick, 30000);
const cableSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
cableSvg.setAttribute('class', 'cable'); cableSvg.setAttribute('aria-hidden', 'true');
cableSvg.innerHTML = '<path/><path/>';
const tv = new TV();
tv.touch = isTouch();

const shelf = el('section', { class: 'shelf at', 'aria-labelledby': 'k-shelf-h' },
  el('h2', { class: 'shelf__plate', id: 'k-shelf-h' }),
  el('div', { class: 'shelf__grid' }));
const mkBox = (key, labelId) => el('section', { class: `box box--${key} at`, 'aria-labelledby': labelId },
  el('div', { class: 'box__back', 'aria-hidden': 'true' }),
  el('div', { class: 'box__carts' }),
  el('div', { class: 'box__front' }, el('h2', { class: 'box__label', id: labelId })));
const boxAcad = mkBox('academic', 'k-acad-h');
const boxTool = mkBox('tool', 'k-tool-h');

const piko = el('button', { class: 'piko at', type: 'button' });
piko.innerHTML = PIKO_SVG;

const shadeEl = el('div', { class: 'shade', 'aria-hidden': 'true' });
// sayfa basligi (gorsel olarak gizli): baslik gezinmesi h1 ile baslar
const h1 = el('h1', { class: 'sr-only', id: 'k-h1' });
const lights = el('div', { class: 'lights', 'aria-hidden': 'true' });

/** Kartus butonu */
function makeCart(p) {
  const { ink, band } = inkFor(p.accent);
  const b = el('button', {
    class: `cart${band ? ' cart--band' : ''}`, type: 'button', 'data-slug': p.slug, 'data-group': p.group, tabindex: '-1',
    style: `--acc:${p.accent};--acc-ink:${ink}`,
  });
  b.innerHTML = `<span class="cart__shell" aria-hidden="true"></span>
    <span class="cart__label" aria-hidden="true"><span class="cart__no">${p.no}</span><span class="cart__mono">${monoOf(p)}</span><span class="cart__name"><span class="cart__nt"></span></span></span>`;
  return b;
}
const carts = ALL.map(makeCart);
const cartBy = (slug) => carts.find((c) => c.dataset.slug === slug) || null;
carts.forEach((c) => {
  const g = c.dataset.group;
  (g === 'work' ? shelf.querySelector('.shelf__grid') : g === 'academic' ? boxAcad.querySelector('.box__carts') : boxTool.querySelector('.box__carts')).append(c);
});

document.body.append(tv.full);
stage.append(wall, wainscot, floor, glow, rug, win, rad, clock, frame, shelf, cableSvg, stand, tv.el, lamp, boxAcad, boxTool, piko);
scene.append(h1, stage, shadeEl, lights);

/* ------------------------------------------------------------------ metinler */
function label() {
  document.title = t(TXT.title);
  scene.setAttribute('aria-label', t(TXT.sceneLabel));
  h1.textContent = t(TXT.h1);
  shelf.querySelector('.shelf__plate').textContent = t(TXT.shelf);
  boxAcad.querySelector('.box__label').textContent = t(TXT.academic);
  boxTool.querySelector('.box__label').textContent = t(TXT.tools);
  piko.setAttribute('aria-label', t(TXT.pikoBtn));
  carts.forEach((c) => {
    const p = getItem(c.dataset.slug);
    c.querySelector('.cart__nt').textContent = t(SHORT[p.slug] || p.title);
    c.querySelector('.cart__mono').textContent = monoOf(p);
    c.setAttribute('aria-label', `${p.no} · ${t(p.title)}, ${t(p.type)}`);
  });
  const sk = document.querySelector('.skip');
  if (sk) sk.textContent = t(TXT.skip);
  tv.render();
  fitNames();
}

/** Uzun tek kelimeli kisa adlari kelime ortasindan bolmek yerine yaziyi kuculterek sigdir.
    Iki satirlik ad etiket yuksekligine sigmiyorsa (kucuk telefon) de yaziyi kucult: satir renkli banda tasmasin. */
function fitNames() {
  carts.forEach((c) => {
    const n = c.querySelector('.cart__name'); const s = n.firstElementChild;
    n.style.fontSize = '';
    const cs = getComputedStyle(n);
    const room = n.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    let fs = parseFloat(cs.fontSize);
    // kesirli genislik: scrollWidth tam sayiya yuvarlanir; iki satira sigan adi da 'tasiyor' sanip kucultuyordu
    // (kamera/isinma olcegi getBoundingClientRect'e yansir: olcekten arindir)
    const sw = () => s.getBoundingClientRect().width / ((n.getBoundingClientRect().width / n.offsetWidth) || 1);
    for (let k = 0; k < 4 && room > 0 && sw() > room + 0.5 && fs > 10; k++) {
      fs = Math.max(10, Math.floor(fs * (room / sw()) * 4) / 4 - (k ? 0.25 : 0));
      n.style.fontSize = `${fs}px`;
    }
    for (let k = 0; k < 8 && n.clientHeight > 0 && s.offsetHeight > n.clientHeight + 0.5 && fs > 10; k++) {
      fs = Math.max(10, fs - 0.5);
      n.style.fontSize = `${fs}px`;
    }
  });
}
/* ------------------------------------------------------------------ olcek */
let U = 1; let LAYOUT = '';
// Genis sahnede kutularin ve Piko'nun alt kenari (sahne birimi; POS.wide acad/tool/piko y + h)
const WIDE_FLOOR = 694;
/** Alttaki iki satirlik diyalogun kapladigi yukseklik (konsol.css .dlg derisiyle ayni olculer). */
function dlgReserve(W) {
  const size = Math.min(27, Math.max(22, 0.008 * W + 14)); // --dlg-size: clamp(22px, .8vw + 14px, 27px)
  const gap = W <= 600 ? 12 : 20;
  return gap + 36 + 6 + size * 1.2 * 2 + 14; // dikey dolgu + kenarlik + 2 satir + ad etiketi tasmasi
}
function layout() {
  const W = scene.clientWidth; const H = window.innerHeight;
  const ch = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chrome-h')) || 56;
  const avail = H - ch;
  let mode = W / avail < 0.85 ? 'tall' : 'wide';
  // alcak ekranda genis sahne kartuslari 44 px'in altina indirir: tek rafli yerlesime gec
  if (mode === 'wide' && avail < 560 && Math.min(W / 1280, avail / 800) * 88 < 52) mode = 'short';
  const [sw, sh] = STAGE[mode];
  const strip = Math.max(0, Math.min(STRIP[mode], avail - sh * UMIN[mode]));
  U = Math.min(W / sw, (avail - strip) / sh);
  let oy = ch + strip + Math.max(0, (avail - strip - sh * U) / 2);
  if (mode === 'wide') {
    // Genis yerlesimde diyalog altta durur: iki satirlik replik kutu levhalarini ve Piko'yu ortmesin.
    // Kutularin/Piko'nun alt kenari (WIDE_FLOOR) diyalogun ustunde kalacak sekilde olcek ve dikey konum.
    const free = H - dlgReserve(W) - ch;
    U = Math.min(U, 1.6, Math.max(free, 0) / WIDE_FLOOR);
    oy = ch + Math.max(0, Math.min((avail - sh * U) / 2, free - WIDE_FLOOR * U));
  }
  stage.style.setProperty('--u', `${U}px`);
  const ox = (W - sw * U) / 2;
  stage.style.left = `${ox}px`;
  stage.style.top = `${oy}px`;
  stage.style.setProperty('--ox', `${ox}px`); stage.style.setProperty('--oy', `${oy}px`);
  stage.style.setProperty('--vw', `${W}px`); stage.style.setProperty('--vh', `${H}px`);
  if (mode !== LAYOUT) {
    LAYOUT = mode;
    scene.dataset.layout = mode;
    document.documentElement.classList.toggle('k-tall', mode === 'tall');
    document.documentElement.classList.toggle('k-short', mode === 'short');
    const P = POS[mode];
    const place = (node, r) => {
      if (!r) { node.hidden = true; return; }
      node.hidden = false;
      ['--x', '--y', '--w', '--h'].forEach((k, i) => node.style.setProperty(k, r[i]));
    };
    place(win, P.win); place(frame, P.frame); place(shelf, P.shelf); place(glow, P.glow); place(rug, P.rug);
    place(stand, P.stand); place(tv.el, P.tv); place(lamp, P.lamp); place(piko, P.piko);
    place(boxAcad, P.acad); place(boxTool, P.tool); place(rad, P.rad); place(clock, P.clock);
    const C = CARTS[mode];
    shelf.style.setProperty('--cols', C.shelfCols);
    shelf.style.setProperty('--scw', C.shelfW);
    shelf.style.setProperty('--gap', C.gap);
    shelf.style.setProperty('--spad', C.pad);
    [boxAcad, boxTool].forEach((b) => { b.style.setProperty('--bcw', C.boxW); b.style.setProperty('--ch-box', C.boxH); b.style.setProperty('--bgap', C.boxGap); });
    cableSvg.setAttribute('viewBox', `0 0 ${sw} ${sh}`);
    cableSvg.querySelectorAll('path').forEach((p) => p.setAttribute('d', CABLE[mode]));
  }
  fitNames();
}

/* ------------------------------------------------------------------ diyalog */
const dlg = new Dialog({ skin: SKIN, speaker: PIKO.name, pitch: 640, voice: 'square', cps: 40, position: 'bottom' });
dlg.onTalk = (v) => piko.classList.toggle('is-talk', v);
let sayTok = 0; let hideT = 0; let lastSay = 0;
async function say(line, { hold = 4600, instant = false } = {}) {
  const tok = ++sayTok; clearTimeout(hideT); lastSay = performance.now();
  await dlg.say(line, { instant });
  if (tok !== sayTok) return false;
  if (hold !== Infinity) hideT = setTimeout(() => { if (tok === sayTok) dlg.hide(); }, hold);
  return true;
}
const hush = () => { sayTok++; clearTimeout(hideT); dlg.hide(); };

/* ------------------------------------------------------------------ Piko */
const pk = {
  on(v = true) { piko.classList.toggle('is-on', v); },
  jump() {
    if (reducedMotion()) return;
    piko.classList.remove('is-jump'); void piko.offsetWidth; piko.classList.add('is-jump');
    setTimeout(() => piko.classList.remove('is-jump'), 560);
  },
  load(accent) {
    const g = piko.querySelector('.pk-cart');
    g.querySelector('.pk-cart__label').setAttribute('fill', accent || '#C34F2A');
    g.setAttribute('opacity', accent ? '1' : '0');
  },
};
// goz kirpma: JS zamanlayici (surekli CSS animasyonu yerine; daha ucuz)
(function blink() {
  setTimeout(() => {
    if (!document.hidden && !isViewerOpen() && !reducedMotion()) {
      piko.classList.add('is-blink'); setTimeout(() => piko.classList.remove('is-blink'), 130);
    }
    blink();
  }, 3800 + Math.random() * 2600);
}());
let pokeI = 0;
piko.addEventListener('click', () => {
  if (run) return;
  markAct();
  sfx.play('jump'); pk.jump();
  say(TXT.pikoPoke[pokeI++ % TXT.pikoPoke.length]);
});

/* ------------------------------------------------------------------ odak ve klavye */
let current = carts[0];
function setRoving(btn) {
  if (!btn) return;
  carts.forEach((c) => c.setAttribute('tabindex', c === btn ? '0' : '-1'));
  current = btn;
}
setRoving(carts[0]);

function spatial(from, dir) {
  const a = from.getBoundingClientRect(); const ax = a.left + a.width / 2; const ay = a.top + a.height / 2;
  let best = null; let bestD = Infinity;
  carts.forEach((c) => {
    if (c === from) return;
    const r = c.getBoundingClientRect(); const dx = r.left + r.width / 2 - ax; const dy = r.top + r.height / 2 - ay;
    if (dir === 'down' && dy <= 8) return;
    if (dir === 'up' && dy >= -8) return;
    const d = Math.abs(dy) + Math.abs(dx) * 1.6;
    if (d < bestD) { bestD = d; best = c; }
  });
  return best;
}
let kbNav = false;
function move(btn) {
  if (!btn) return;
  kbNav = true; setRoving(btn); btn.focus(); sfx.play('menuMove');
}
scene.addEventListener('keydown', (e) => {
  const c = e.target.closest?.('.cart');
  if (!c || run) return;
  const i = carts.indexOf(c);
  const k = e.key;
  if (k === 'ArrowRight') { e.preventDefault(); move(carts[(i + 1) % carts.length]); }
  else if (k === 'ArrowLeft') { e.preventDefault(); move(carts[(i - 1 + carts.length) % carts.length]); }
  else if (k === 'ArrowDown') { e.preventDefault(); move(spatial(c, 'down') || carts[(i + 1) % carts.length]); }
  else if (k === 'ArrowUp') { e.preventDefault(); move(spatial(c, 'up') || carts[(i - 1 + carts.length) % carts.length]); }
  else if (k === 'Home') { e.preventDefault(); move(carts[0]); }
  else if (k === 'End') { e.preventDefault(); move(carts[carts.length - 1]); }
});
// Odak sahnedeyken (ya da hicbir yerde degilken) ok tusu ilk kartusa getirir
window.addEventListener('keydown', (e) => {
  if (isViewerOpen() || run) return;
  if (!/^Arrow/.test(e.key)) return;
  const a = document.activeElement;
  if (a && a !== document.body && a !== scene) return;
  e.preventDefault(); move(current);
});

/* ------------------------------------------------------------------ hover / odak -> TV + Piko */
let hoverT = 0; let leaveT = 0; let lastHoverLine = 0;
// Proje kapaninca Piko'nun donus satiri hover/odak satiriyla ezilmesin (Atolye ile ayni yaklasim)
let hoverBlockUntil = 0;
const hoverBlocked = () => performance.now() < hoverBlockUntil;
const saidBox = new Set();
function hoverLine(slug) {
  clearTimeout(hoverT);
  hoverT = setTimeout(() => {
    const now = performance.now();
    if (run || isViewerOpen() || hoverBlocked() || now - lastHoverLine < 2600 || now - lastSay < 1800) return;
    lastHoverLine = now;
    say(fmt(PIKO.hover, getItem(slug).title), { hold: 3200 });
  }, 650);
}
function onEnter(c) {
  if (run) return;
  clearTimeout(leaveT);
  markAct();
  stings.prefer(c.dataset.slug); // bu projenin muzigini kuyrugun basina al
  tv.preview(c.dataset.slug);
  const g = c.dataset.group;
  if ((g === 'academic' || g === 'tool') && !saidBox.has(g) && !isViewerOpen() && !hoverBlocked()) {
    saidBox.add(g); clearTimeout(hoverT);
    setTimeout(() => { if (!run && !hoverBlocked()) say(g === 'academic' ? TXT.hoverAcademic : TXT.hoverTools, { hold: 3400 }); }, 250);
  } else hoverLine(c.dataset.slug);
}
function onLeave() {
  clearTimeout(hoverT);
  leaveT = setTimeout(() => {
    if (run) return;
    const a = document.activeElement;
    tv.preview(a?.classList?.contains('cart') ? a.dataset.slug : null);
  }, 140);
}
carts.forEach((c) => {
  c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { sfx.play('hover'); onEnter(c); } });
  c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') onLeave(); });
  c.addEventListener('focus', () => { setRoving(c); if (kbNav || c.matches(':focus-visible')) onEnter(c); kbNav = false; });
  c.addEventListener('blur', onLeave);
  c.addEventListener('click', () => activate(c));
});

/* ------------------------------------------------------------------ kamera */
const camera = {
  anim: null,
  zoom(target, dur) {
    const st = stage.getBoundingClientRect(); const r = target.getBoundingClientRect();
    const W = window.innerWidth; const H = window.innerHeight;
    const s = 1.35;
    const lx = r.left - st.left + r.width / 2; const ly = r.top - st.top + r.height / 2;
    const sx = parseFloat(stage.style.left) || 0; const sy = parseFloat(stage.style.top) || 0;
    const tx = (W / 2 - sx - s * lx); const ty = (H / 2 - sy - s * ly);
    this.anim?.cancel();
    // Web Animations ile olcek animasyonunda Chrome katmani en buyuk olcekte (1,35x) bastan rasterler:
    // ilk acilista 400-700 ms donma. Sahne katmani will-change: transform ile hazir; transform'u kare kare
    // JS'ten vermek raster olcegini sabit tutar (yalnizca birlestirme, boyama yok).
    this.anim = tween({
      duration: dur, easing: ease.inOutCubic,
      onUpdate: (k) => { stage.style.transform = `translate(${tx * k}px, ${ty * k}px) scale(${1 + (s - 1) * k})`; },
    });
    return this.anim.promise;
  },
  reset() { this.anim?.cancel(); this.anim = null; stage.style.transform = ''; },
};

/** Ilk kamera yaklasmasindaki donmayi (soguk GPU'da 250-700 ms: olcekli raster + golgelendirici derleme)
    giristeki karartma perdesinin altinda once yasa: sahne iki kare buyutulur, sonra katman olcek 1'de
    yeniden kurulur (raster olcegi buyuk kalmasin, yazi keskin). Perde opak oldugu icin gorunmez. */
function warmCamera() {
  stage.style.transform = 'scale(1.2)';
  const raf = (fn) => requestAnimationFrame(fn);
  raf(() => raf(() => raf(() => {
    stage.style.transform = '';
    stage.style.willChange = 'auto';
    raf(() => raf(() => { stage.style.willChange = ''; }));
  })));
}

/* ------------------------------------------------------------------ kartus ucusu */
const flyers = new Set();
function fly(btn) {
  const st = stage.getBoundingClientRect();
  const a = btn.getBoundingClientRect();
  const tgt = piko.querySelector('.pk-cart__body').getBoundingClientRect();
  const clone = btn.cloneNode(true);
  ['data-slug', 'aria-label', 'tabindex', 'id'].forEach((k) => clone.removeAttribute(k));
  clone.className = 'cart cart--fly';
  clone.setAttribute('aria-hidden', 'true'); clone.disabled = true;
  Object.assign(clone.style, {
    left: `${a.left - st.left}px`, top: `${a.top - st.top}px`, width: `${a.width}px`, height: `${a.height}px`,
  });
  stage.append(clone); flyers.add(clone);
  btn.classList.add('is-out');
  const x0 = 0; const y0 = 0;
  const x1 = (tgt.left + tgt.width / 2) - (a.left + a.width / 2);
  const y1 = (tgt.top + tgt.height * 0.35) - (a.top + a.height / 2);
  const s1 = tgt.width / a.width;
  const lift = Math.min(y0, y1) - 150 * U;
  const cx = x1 * 0.5; const cy = lift;
  sfx.play('fly', { dur: 0.6 });
  const tw = tween({
    duration: 620, easing: ease.linear,
    onUpdate: (_, k) => {
      const e = ease.inOutCubic(k);
      const x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * cx + e * e * x1;
      const y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * cy + e * e * y1;
      const rot = Math.sin(e * Math.PI) * (x1 > 0 ? 16 : -16);
      const sc = lerp(1, s1, ease.inQuad(k)) * (1 + Math.sin(e * Math.PI) * 0.12);
      clone.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${sc})`;
    },
  });
  return tw.promise.then(() => tween({
    duration: 150, easing: ease.inQuad,
    onUpdate: (_, k) => {
      clone.style.transform = `translate(${x1}px, ${y1 + k * tgt.height * 0.6}px) scale(${s1})`;
      clone.style.opacity = String(1 - k);
    },
  }).promise).then(() => { clone.remove(); flyers.delete(clone); });
}

/* ------------------------------------------------------------------ acma akisi */
let run = null;
let chrome = null;
let fadeTimer = 0;
let lastAct = performance.now();
const markAct = () => { lastAct = performance.now(); };

function activate(btn) {
  markAct();
  cancelMenu();
  introCtl.finish();
  if (run) { run.skip(); return; }
  if (isViewerOpen()) return;
  start(btn.dataset.slug, btn);
}

async function start(slug, btn) {
  const p = getItem(slug);
  let skipRes; const skipP = new Promise((r) => { skipRes = r; });
  const R = { slug, btn, h: null, skipped: false, done: false,
    skip() { if (!this.skipped) { this.skipped = true; this.h?.skipToDrop(); skipRes(); } } };
  run = R;
  const step = (pr) => Promise.race([pr, skipP]);
  setRoving(btn);
  clearTimeout(hoverT);
  sfx.play('select');
  // Projenin kendi muzigi: akis (~3 sn) muzigin patlama anina (3,0 sn) denk gelir, proje o anda acilir.
  stings.load(); stings.prefer(slug);
  clearTimeout(fadeTimer);
  if (!reducedMotion()) R.h = stings.play({ slug });
  tv.title(slug);
  say(fmt(pick(PIKO.opening), p.title), { hold: Infinity, instant: true });

  if (reducedMotion()) {
    scene.classList.add('is-fading');
    await step(sleep(180));
    return finish(R);
  }
  btn.classList.add('is-sel');
  await step(fly(btn));
  if (R.skipped) return finish(R);
  sfx.play('insert');
  pk.load(p.accent); pk.on(true);
  await step(sleep(140));
  if (R.skipped) return finish(R);
  pk.jump(); sfx.play('jump');
  await step(sleep(200));
  if (R.skipped) return finish(R);
  sfx.play('power');
  await step(tv.powerOff(180).then(() => tv.powerOn('title', 380)));
  if (R.skipped) return finish(R);
  if (!R.h) sfx.play('boot', { seed: indexOf(slug) }); // muzik caliyorsa cingil onunla cakismasin
  chrome?.hide(true); hush();
  await step(Promise.all([camera.zoom(tv.screen, 760), tv.expand(760)]));
  if (R.skipped) return finish(R);
  // acilis ekrani bir an okunur; muzik varsa patlamasi da beklenir (en gec 3,0 sn'de gelir)
  await step(Promise.all([sleep(600), R.h ? R.h.drop : null]));
  return finish(R);
}

let guardUntil = 0;
const guard = (e) => {
  if (performance.now() < guardUntil && e.target.closest?.('.pv')) { e.preventDefault(); e.stopPropagation(); }
};
['pointerdown', 'pointerup', 'click'].forEach((ev) => window.addEventListener(ev, guard, { capture: true }));

function finish(R) {
  if (R.done) return; R.done = true;
  guardUntil = performance.now() + 400;
  tv.finish();
  hush();
  run = null;
  openProject(R.slug, { skin: SKIN, from: R.btn, backLabel: TXT.backLabel });
  clearTimeout(fadeTimer);
  if (R.h) { const h = R.h; fadeTimer = setTimeout(() => h.fadeOut(1.5), 3400); }
  setTimeout(() => { if (isViewerOpen()) { resetScene(); chrome?.hide(false); } }, 420);
}

function resetScene() {
  camera.reset();
  tv.collapse();
  flyers.forEach((f) => f.remove()); flyers.clear();
  carts.forEach((c) => c.classList.remove('is-out', 'is-sel'));
  pk.load(null);
  tv.setMode('off');
  scene.classList.remove('is-fading');
  if (isViewerOpen()) scene.classList.add('is-paused');
}

// Animasyon sirasinda ikinci tik / Esc / Enter: atla
window.addEventListener('pointerdown', (e) => {
  if (run && !e.target.closest?.('.pv')) run.skip();
}, { capture: true });
window.addEventListener('keydown', (e) => {
  if (!run) return;
  if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run.skip(); }
}, { capture: true });

/* ------------------------------------------------------------------ viewer olaylari */
onViewer('open', () => { setTimeout(() => { if (isViewerOpen()) scene.classList.add('is-paused'); }, 450); });
onViewer('change', ({ slug }) => { if (slug) setRoving(cartBy(slug)); });
onViewer('close', ({ kind, slug }) => {
  clearTimeout(fadeTimer);
  stings.stop(0.6);
  clearTimeout(hoverT);
  hoverBlockUntil = performance.now() + 260 + 2600;
  resetScene();
  scene.classList.toggle('is-paused', document.hidden);
  chrome?.hide(false);
  tv.powerOn('attract', 420);
  pk.on(true);
  markAct();
  if (kind === 'project' && slug) {
    const b = cartBy(slug);
    setRoving(b);
    setTimeout(() => { if (!isViewerOpen()) b?.focus({ preventScroll: true }); }, 0);
  } else {
    // Hakkimda/Iletisim: viewer odagi kaynaga verir; kaynak gizliyse (mobil cekmece) yedege don
    const fix = () => {
      if (isViewerOpen()) return;
      const a = document.activeElement;
      if (!a || a === document.body || a.closest?.('.pv') || !visible(a)) fallbackFocus()?.focus({ preventScroll: true });
    };
    setTimeout(fix, 0); setTimeout(fix, 360);
  }
  setTimeout(() => {
    if (isViewerOpen() || run) return;
    clearTimeout(hoverT);
    hoverBlockUntil = Math.max(hoverBlockUntil, performance.now() + 2600);
    // satir yazilip bitince de 2 sn okunsun: bu sirada hover satiri onu ezmez
    say(pick(PIKO.back), { hold: 3800 }).then((ok) => {
      if (ok) hoverBlockUntil = Math.max(hoverBlockUntil, performance.now() + 2000);
    });
  }, 260);
});
function visible(n) { return !!n && n.isConnected && n !== document.body && n.getClientRects().length > 0; }
function fallbackFocus() {
  const burger = document.querySelector('.chr__burger');
  return visible(burger) ? burger : current;
}
document.addEventListener('visibilitychange', () => {
  scene.classList.toggle('is-paused', document.hidden || isViewerOpen());
});
window.addEventListener('popstate', () => {
  if (!isViewerOpen() && !run && routeFromHash()) openRoute();
});

/* ------------------------------------------------------------------ giris */
const introCtl = {
  anims: [], timers: [], done: false, cut: false,
  finish() {
    this.cut = true;
    if (this.done) return; this.done = true;
    this.timers.forEach(clearTimeout);
    this.anims.forEach((a) => { try { a.finish(); } catch { /* yok */ } });
    lights.style.opacity = '0';
    pk.on(true);
    if (tv.mode === 'off') tv.powerOn('attract', 0);
    tv.finish();
  },
};

async function introLines() {
  const lines = [...PIKO.intro];
  if (isTouch()) lines[2] = TXT.introTouch; // telefonda klavye talimati yerine dokunma
  const tok = sayTok + 1;
  for (let i = 0; i < lines.length; i++) {
    if (run || isViewerOpen() || introCtl.cut) return;
    const line = lines[i];
    const last = i === lines.length - 1;
    const ok = await say(line, { hold: last ? 5200 : Infinity });
    if (!ok || run || isViewerOpen() || sayTok > tok + i) return;
    if (!last) {
      await sleep(Math.max(1500, t(line).length * 38));
      if (sayTok !== tok + i || run || isViewerOpen()) return;
      if (introCtl.cut) { hush(); return; } // kullanici giristen atladi: satir okunduktan sonra sus
    }
  }
  if (sfx.muted) {
    await sleep(5600);
    if (!run && !isViewerOpen() && performance.now() - lastSay > 5000) say(PIKO.muted, { hold: 4200 });
  }
}

function intro() {
  if (reducedMotion()) {
    introCtl.done = true; pk.on(true); tv.powerOn('attract', 0);
    introLines();
    return;
  }
  lights.style.opacity = '1';
  warmCamera();
  const a = lights.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 120, easing: 'ease-out', fill: 'forwards' });
  introCtl.anims.push(a);
  a.finished.then(() => { lights.style.opacity = '0'; a.cancel(); }).catch(() => {});
  introCtl.timers.push(
    setTimeout(() => { pk.on(true); pk.jump(); }, 650),
    setTimeout(() => { tv.powerOn('attract', 480).then(() => { introCtl.done = true; }); }, 1050),
  );
  setTimeout(introLines, 1500);
  const skip = (e) => {
    if (e.type === 'keydown' && e.key === 'Tab') return;
    introCtl.finish();
    window.removeEventListener('pointerdown', skip, true);
    window.removeEventListener('keydown', skip, true);
  };
  window.addEventListener('pointerdown', skip, true);
  window.addEventListener('keydown', skip, true);
}

/* ------------------------------------------------------------------ bos bekleme */
let idleI = 0;
setInterval(() => {
  if (run || isViewerOpen() || document.hidden || !introCtl.done) return;
  const now = performance.now();
  if (now - lastAct > 17000 && now - lastSay > 12000) {
    markAct();
    say(PIKO.idle[idleI++ % PIKO.idle.length], { hold: 4200 });
  }
}, 1000);
let lastInput = performance.now();
setInterval(() => {
  scene.classList.toggle('is-idle', performance.now() - lastInput > 30000);
}, 2000);
const onInput = () => { markAct(); lastInput = performance.now(); scene.classList.remove('is-idle'); };
['pointermove', 'keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => window.addEventListener(ev, onInput, { passive: true }));

/* ------------------------------------------------------------------ menu + rota */
let menuBusy = false; let menuT = 0;
function cancelMenu() {
  if (!menuBusy) return;
  clearTimeout(menuT); menuBusy = false; hush();
}
function viaPiko(line, open) {
  if (menuBusy || run) return;
  menuBusy = true;
  introCtl.finish();
  say(line, { hold: 1400 });
  pk.jump();
  menuT = setTimeout(() => {
    menuBusy = false;
    if (run || isViewerOpen()) return; // bu arada kartus secildi ya da baska sayfa acildi
    hush();
    const a = document.activeElement;
    open({ skin: SKIN, backLabel: TXT.backLabel, from: visible(a) && !a.closest?.('.pv') ? a : fallbackFocus() });
  }, reducedMotion() ? 0 : 900);
}

function openRoute() {
  const r = routeFromHash();
  if (!r) return false;
  const from = r.kind === 'project' ? cartBy(r.slug) : current;
  if (from) setRoving(from);
  return openFromRoute({ skin: SKIN, backLabel: TXT.backLabel, from });
}

/* ------------------------------------------------------------------ baslat */
function boot() {
  sfx.setPack('chip');
  // Ortam sesi yok: 'rain' surekli tiz cizirti olarak duyuluyordu (kullanici sikayeti 05.12).
  // ilk etkilesimde proje muziklerini yukle ki ilk kartusta hazir olsun
  const warm = () => {
    stings.load();
    window.removeEventListener('pointerdown', warm, true);
    window.removeEventListener('keydown', warm, true);
  };
  window.addEventListener('pointerdown', warm, true);
  window.addEventListener('keydown', warm, true);
  sfx.onChange((m) => { if (m) stings.stop(0.2); });
  chrome = mountChrome({
    page: SKIN, skin: SKIN,
    onAbout: () => viaPiko(PIKO.about, openAbout),
    onContact: () => viaPiko(PIKO.contact, openContact),
  });
  const skipLink = document.querySelector('.skip');
  skipLink?.addEventListener('click', (e) => { e.preventDefault(); introCtl.finish(); current.focus(); });
  label();
  onLang(() => { label(); applyI18n(document); });
  layout();
  document.fonts?.ready.then(() => fitNames());
  // VT323 bazen fonts.ready'den sonra gelir: yedek (daha genis) yaziyla yapilan kucultme kalici olmasin
  document.fonts?.load('400 16px VT323').then(() => fitNames(), () => {});
  document.fonts?.addEventListener?.('loadingdone', () => fitNames());
  new ResizeObserver(() => { layout(); }).observe(scene);
  window.addEventListener('resize', layout);
  if (routeFromHash()) {
    introCtl.done = true;
    pk.on(true);
    tv.powerOn('attract', 0);
    openRoute();
  } else {
    intro();
  }
  document.documentElement.lang = getLang();
}
boot();
