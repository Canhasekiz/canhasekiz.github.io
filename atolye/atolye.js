// Atolye temasi: Bodrum'da bir cizim atolyesi, maskot Kubo, sarkili gecis.
import { ALL, getItem, coverOf } from '../shared/js/data.js';
import { t, onLang } from '../shared/js/i18n.js';
import { sfx } from '../shared/js/sound.js';
import { stings } from '../shared/js/stings.js';
import { Dialog } from '../shared/js/dialog.js';
import {
  openProject, openAbout, openContact, openFromRoute, onViewer, isViewerOpen, routeFromHash,
} from '../shared/js/viewer.js';
import { mountChrome } from '../shared/js/chrome.js';
import { LINES, pick } from '../shared/js/lines.js';
import { el, reducedMotion, isTouch, sleep } from '../shared/js/util.js';
import { Stage } from './stage.js';
import { Kubo } from './kubo.js';
import { runSong, resetSong } from './transition.js';
import { pickMode } from './layout.js';
import { TXT } from './text.js';

const SKIN = 'atolye';
const K = LINES.kubo;
const backLabel = TXT.back;

sfx.setPack('paper');
sfx.ambient('sea');

// ---------------------------------------------------------------- kurulum
const scene = document.getElementById('scene');
scene.classList.add('atl');
const h1 = el('h1', { class: 'sr-only' });
const help = el('p', { class: 'sr-only', id: 'atl-help' });
scene.append(h1, help);

const stage = new Stage(scene);
let mode = pickMode();
stage.build(mode);
let kubo = new Kubo(stage.kuboBtn);

const chrome = mountChrome({ page: SKIN, skin: SKIN, onAbout: () => aboutOr('about'), onContact: () => aboutOr('contact') });
const dlg = new Dialog({ skin: SKIN, speaker: K.name, pitch: 640, voice: 'round', position: mode === 'port' ? 'top' : 'bottom' });
dlg.onTalk = (v) => kubo.talk(v);
dlg.onChar = (ch) => kubo.onChar(ch);

function labelPage() {
  h1.textContent = t(TXT.h1);
  help.textContent = t(TXT.objectsHelp);
  const sk = document.querySelector('.skip'); if (sk) sk.textContent = t(TXT.skipLink);
  stage.group.setAttribute('aria-describedby', 'atl-help');
  document.title = t(TXT.title);
}
labelPage();

// Atlama baglantisi: adres cubuguna "#scene" yazmasin. Yoksa proje kapaninca viewer'in
// history.back()'i "#scene"e doner ve tarayici odagi nesneden <main>'e ceker.
document.querySelector('.skip')?.addEventListener('click', (e) => {
  e.preventDefault();
  const b = stage.group.querySelector('.atl-obj[tabindex="0"]');
  (b || scene).focus();
});

// ---------------------------------------------------------------- konusma
let speechToken = 0;
/** {title} yer tutuculu satiri iki dilde doldur (dil degisince diyalog yeniden cizer). */
const fillBoth = (line, title) => ({
  tr: line.tr.replace('{title}', title.tr ?? title),
  en: line.en.replace('{title}', title.en ?? title),
});
/** Yeni satir: suren giris sirasini (speechToken) keser. */
const say = (line) => { ++speechToken; return dlg.say(line); };

let mutedSaid = false;
function sayMutedOnce() {
  if (mutedSaid || !sfx.muted) return;
  mutedSaid = true; say(K.muted);
}

async function intro() {
  const my = ++speechToken;
  await sleep(reducedMotion() ? 200 : 900);
  for (let i = 0; i < K.intro.length; i++) {
    if (my !== speechToken) return;
    await dlg.say(K.intro[i]);
    if (my !== speechToken) return;
    if (i < K.intro.length - 1) {
      await Promise.race([sleep(2700), new Promise((r) => dlg.root.addEventListener('click', r, { once: true }))]);
    }
  }
  if (sfx.muted) { await sleep(3200); if (my === speechToken) sayMutedOnce(); }
}

// ---------------------------------------------------------------- odak / secim
const order = ALL.map((p) => p.slug);
let selected = null;

function setRoving(btn) {
  if (!btn) return;
  stage.buttons.forEach((b) => b.setAttribute('tabindex', b === btn ? '0' : '-1'));
}

function hoverLine(slug) {
  const p = getItem(slug); const kind = stage.rectOf(slug).kind;
  const line = kind === 'roll' ? K.hover : kind === 'model' ? TXT.hoverModel : TXT.hoverTool;
  return fillBoth(line, p.title);
}

let hoverT = 0; let lastSpoken = null;
let quietUntil = 0; // kapanis satiri (back) hover satiriyla ezilmesin
function react(slug, delay) {
  clearTimeout(hoverT);
  if (slug === lastSpoken) return;
  hoverT = setTimeout(() => {
    if (busy || isViewerOpen() || selected === slug || performance.now() < quietUntil) return;
    lastSpoken = slug; say(hoverLine(slug));
  }, delay);
}

function lookAtSlug(slug) {
  const r = stage.rectOf(slug); const k = stage.L.kubo;
  kubo.lookAt(r.x + r.w / 2 - (k.x + k.w / 2), r.y + r.h / 2 - (k.y + k.h * 0.45));
}

function select(slug) {
  clearSel();
  selected = slug;
  stings.load(); stings.prefer(slug); // dokunmatik: ikinci dokunusa kadar muzigi indir
  const b = stage.buttons.get(slug);
  b.classList.add('is-sel');
  stage.showCard(slug, { touch: true });
  lookAtSlug(slug);
  sfx.play('select');
  lastSpoken = slug;
  const p = getItem(slug);
  say(p.quip || hoverLine(slug));
}
function clearSel() {
  if (selected) stage.buttons.get(selected)?.classList.remove('is-sel');
  selected = null;
}

// ---------------------------------------------------------------- acma akisi
let busy = false;
let song = null;
let fadeTimer = 0;
let swallowUntil = 0;
let asideTok = 0; // bekleyen Hakkimda/Iletisim acilis belirteci

// Kapak gorselini gecisten once coz: paftadaki <image> ortaya cikarken rasterda kod cozme
// beklemesi olmasin. Son cozulen gorsel bellekte tutulur (cozulmus hali onbellekte kalsin).
let warmImg = null;
function warmCover(slug) {
  stings.prefer(slug); // bu projenin muzigini kuyrugun basina al
  const c = coverOf(slug);
  if (!c || warmImg?.dataset.slug === slug) return;
  const im = new Image();
  im.dataset.slug = slug; im.decoding = 'async'; im.src = c.url800;
  im.decode().catch(() => {});
  warmImg = im;
}

async function open(slug) {
  if (busy || isViewerOpen()) return;
  busy = true;
  asideTok++; // bekleyen Hakkimda/Iletisim acilisini iptal et
  const btn = stage.buttons.get(slug);
  const p = getItem(slug);
  clearTimeout(hoverT); stage.hideCard(); clearSel();
  setRoving(btn);
  stings.load();
  warmCover(slug);

  if (reducedMotion()) {
    scene.classList.add('is-dim');
    await sleep(140);
    openProject(slug, { skin: SKIN, from: btn, backLabel, instant: true });
    scene.classList.remove('is-dim');
    busy = false;
    if (pendingResize) relayout();
    return;
  }

  chrome.hide(true);
  try {
  lookAtSlug(slug);
  say(fillBoth(openLine(slug), p.title));
  const h = stings.play({ slug });
  kubo.jump();
  kubo.sing(h ? h.level : null);
  let hidDlg = false;
  const ctl = runSong({
    stage, kubo, slug, h,
    onPhase: (q) => { if (!hidDlg && q > 0.46) { hidDlg = true; dlg.hide(); } },
    onDrop: () => {
      song = null;
      kubo.stopSing();
      dlg.hide();
      openProject(slug, { skin: SKIN, from: btn, backLabel });
      clearTimeout(fadeTimer);
      if (h) fadeTimer = setTimeout(() => h.fadeOut(1.5), 3400);
    },
  });
  song = ctl;
  await ctl.done;
  } catch (err) {
    // Sarki/gecis hata verirse sahne kilitli kalmasin: projeyi muziksiz ac.
    console.warn('atolye: gecis hatasi', err);
    song = null; kubo.stopSing?.(); chrome.hide(false);
    if (!isViewerOpen()) openProject(slug, { skin: SKIN, from: btn, backLabel, instant: true });
  } finally {
    resetSong(stage);
    busy = false;
    if (pendingResize) relayout();
  }
}

/** Acilis satiri: "Rulo masada" yalniz rulolar icin, "Muzik!" yalniz ses aciksa. */
function openLine(slug) {
  const roll = stage.rectOf(slug).kind === 'roll';
  const list = K.opening.filter((_, i) => (i !== 2 || roll) && (i !== 0 || !sfx.muted));
  return pick(list.length ? list : K.opening);
}

function skipSong(e) {
  if (!song) return false;
  e.preventDefault(); e.stopPropagation();
  swallowUntil = performance.now() + 700;
  song.skip();
  return true;
}
document.addEventListener('pointerdown', (e) => { if (song) skipSong(e); }, true);
document.addEventListener('click', (e) => {
  if (song || performance.now() < swallowUntil) { e.preventDefault(); e.stopPropagation(); swallowUntil = 0; }
}, true);
document.addEventListener('keydown', (e) => {
  if (song && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) skipSong(e);
}, true);

// ilk etkilesimde muzigi yukle ki ilk projede hazir olsun
const warm = () => {
  stings.load();
  scene.classList.add('intro-done');
  window.removeEventListener('pointerdown', warm, true);
  window.removeEventListener('keydown', warm, true);
};
window.addEventListener('pointerdown', warm, true);
window.addEventListener('keydown', warm, true);

// ---------------------------------------------------------------- olaylar (delegasyon)
let lastPointer = 'mouse';
const W = stage.world;

W.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType || 'mouse'; });

W.addEventListener('click', (e) => {
  const b = e.target.closest('.atl-obj');
  if (b) {
    const slug = b.dataset.slug;
    const touchy = e.detail !== 0 && (lastPointer === 'touch' || lastPointer === 'pen' || isTouch());
    if (touchy && selected !== slug) { select(slug); return; }
    open(slug);
    return;
  }
  if (e.target.closest('.atl-kubo')) { poke(); return; }
  if (selected) { clearSel(); stage.hideCard(); }
});

scene.addEventListener('click', (e) => {
  if (!e.target.closest('.atl-obj') && selected) { clearSel(); stage.hideCard(); }
});

W.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch' || busy) return;
  const b = e.target.closest('.atl-obj');
  if (!b || b.contains(e.relatedTarget)) return;
  const slug = b.dataset.slug;
  sfx.play('hover');
  stage.showCard(slug);
  lookAtSlug(slug);
  react(slug, 380);
  warmCover(slug);
});
W.addEventListener('pointerout', (e) => {
  if (e.pointerType === 'touch') return;
  const b = e.target.closest('.atl-obj');
  if (!b || b.contains(e.relatedTarget)) return;
  clearTimeout(hoverT);
  if (document.activeElement !== b && selected !== b.dataset.slug) stage.hideCard();
});

W.addEventListener('focusin', (e) => {
  const b = e.target.closest('.atl-obj');
  if (!b || busy) return;
  setRoving(b);
  // klavye odaginda: kartta "Enter ile ac" ipucu; ad aria-label'da zaten okunuyor,
  // canli bolgede ikinci kez okunmasin diye hover satiri soylenmez
  const kbd = b.matches(':focus-visible');
  stage.showCard(b.dataset.slug, { touch: false, kbd });
  lookAtSlug(b.dataset.slug);
  if (kbd) clearTimeout(hoverT);
});
W.addEventListener('focusout', (e) => {
  const b = e.target.closest('.atl-obj');
  if (b && !W.contains(e.relatedTarget) && !selected) stage.hideCard();
});

W.addEventListener('keydown', (e) => {
  const b = e.target.closest('.atl-obj');
  if (!b) return;
  const i = order.indexOf(b.dataset.slug);
  let j = null;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % order.length;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + order.length) % order.length;
  else if (e.key === 'Home') j = 0;
  else if (e.key === 'End') j = order.length - 1;
  if (j == null) return;
  e.preventDefault();
  const nb = stage.buttons.get(order[j]);
  setRoving(nb); nb.focus();
  sfx.play('menuMove');
});

let pokeI = 0;
function poke() {
  if (busy) return;
  kubo.jump(); sfx.play('jump');
  say(TXT.poke[pokeI++ % TXT.poke.length]);
}

// gozler imleci izler
let lookRaf = 0; let lookEv = null;
scene.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  lookEv = e;
  if (lookRaf) return;
  lookRaf = requestAnimationFrame(() => {
    lookRaf = 0;
    if (busy || !lookEv) return;
    const r = scene.getBoundingClientRect(); const { s, ox, oy } = stage.fit;
    const wx = (lookEv.clientX - r.left - ox) / s; const wy = (lookEv.clientY - r.top - oy) / s;
    const k = stage.L.kubo;
    kubo.lookAt(wx - (k.x + k.w / 2), wy - (k.y + k.h * 0.45));
  });
});

// ---------------------------------------------------------------- viewer baglantisi
onViewer('open', () => { asideTok++; stage.hideCard(); clearSel(); });
onViewer('change', ({ slug }) => { if (slug) setRoving(stage.buttons.get(slug)); });
function backLine(slug) {
  const kind = stage.rectOf(slug)?.kind;
  if (kind === 'roll') return pick(K.back);
  return pick([K.back[0], K.back[2], kind === 'model' ? TXT.backModel : TXT.backTool]);
}
onViewer('close', ({ kind, slug }) => {
  clearTimeout(fadeTimer);
  stings.stop(0.6);
  chrome.hide(false);
  if (kind === 'project' && slug) {
    // once konusma durumunu ayarla, sonra odakla: focusin/hover satiri back satirini ezmesin
    lastSpoken = slug; quietUntil = performance.now() + 2600;
    const b = stage.buttons.get(slug);
    if (b) {
      setRoving(b); b.focus({ preventScroll: true });
      stage.showCard(slug, { kbd: b.matches(':focus-visible') }); lookAtSlug(slug);
    }
    clearTimeout(hoverT);
    setTimeout(() => { if (!isViewerOpen()) { say(backLine(slug)); kubo.jump(); } }, 380);
  }
});

// Hakkimda/Iletisim: Kubo satirini soyler, kisa bekleyip sayfayi acar. Bu arada bir rulo
// secilip sarki basladiysa ya da baska bir sayfa acildiysa belirtec (asideTok) eskir, vazgecilir.
async function aboutOr(kind) {
  if (busy || isViewerOpen()) return;
  const my = ++asideTok;
  say(kind === 'about' ? K.about : K.contact);
  kubo.jump();
  await sleep(reducedMotion() ? 0 : 900);
  if (my !== asideTok || busy || isViewerOpen()) return;
  if (kind === 'about') openAbout({ skin: SKIN, backLabel }); else openContact({ skin: SKIN, backLabel });
}

/** Rota acilisi: kapaninca odak sahnedeki nesneye donsun (body'de kalmasin). */
function openRoute() {
  const r = routeFromHash();
  if (!r) return false;
  const from = (r.kind === 'project' && stage.buttons.get(r.slug))
    || stage.group.querySelector('.atl-obj[tabindex="0"]') || stage.buttons.get(order[0]);
  if (from) setRoving(from);
  return openFromRoute({ skin: SKIN, backLabel, from });
}

addEventListener('hashchange', () => {
  if (!isViewerOpen() && !busy && routeFromHash()) openRoute();
});

// ---------------------------------------------------------------- dil, ses, boyut, bosta
onLang(() => {
  dlg.setSpeaker(K.name); // SHARED-BUG gecici cozum: Dialog dil degisince adi guncellemiyor
  stage.relabel(); labelPage();
  if (!stage.card.hidden) {
    const s = selected || document.activeElement?.closest?.('.atl-obj')?.dataset.slug;
    const fb = s && stage.buttons.get(s);
    if (s) stage.showCard(s, { touch: !!selected, kbd: !selected && !!fb?.matches(':focus-visible') }); else stage.hideCard();
  }
});

sfx.onChange((m) => { if (m) { stings.stop(0.2); setTimeout(sayMutedOnce, 300); } });

let resizeT = 0; let pendingResize = false;
function relayout() {
  pendingResize = false;
  const m = pickMode();
  if (m !== mode) {
    const focusedSlug = document.activeElement?.closest?.('.atl-obj')?.dataset.slug;
    mode = m;
    kubo.destroy();
    stage.build(mode);
    kubo = new Kubo(stage.kuboBtn);
    dlg.root.classList.toggle('dlg--top', mode === 'port');
    dlg.root.classList.toggle('dlg--bottom', mode !== 'port');
    labelPage();
    scene.classList.add('intro-done');
    if (focusedSlug) stage.buttons.get(focusedSlug)?.focus({ preventScroll: true });
  } else stage.layout();
}
addEventListener('resize', () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => {
    if (!busy) { relayout(); return; }
    // sarki suruyor: ayni yerlesimse olcegi hemen yenile (kamera kaldigi yerden devam eder),
    // yerlesim degisecekse sarki bitince kur
    if (pickMode() === mode) stage.layout(); else pendingResize = true;
  }, 120);
});

let lastAct = performance.now(); let idleN = 0;
['pointermove', 'pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => { lastAct = performance.now(); }, { passive: true }));
setInterval(() => {
  if (document.hidden || busy || isViewerOpen() || idleN >= 3) return;
  if (performance.now() - lastAct > 22000) {
    lastAct = performance.now();
    say(K.idle[idleN++ % K.idle.length]);
    kubo.jump();
  }
}, 4000);

// ---------------------------------------------------------------- baslangic
const deep = openRoute();
if (deep) scene.classList.add('intro-done');
else intro();
