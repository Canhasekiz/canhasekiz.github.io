// Maket temasi: giris modulu.
// Erisilebilir buton listesi (her maket icin gercek <button>), diyalog (Mini), akislar.
// 3B sahne scene.js'te; WebGL yoksa ya da three yuklenemezse ayni liste kart olarak gorunur.
import { ALL, GROUPS, PROJECTS, TOOLS, getItem, coverOf } from '../shared/js/data.js';
import { t, onLang, applyI18n } from '../shared/js/i18n.js';
import { el, sleep, reducedMotion, isTouch, preload } from '../shared/js/util.js';
import { sfx } from '../shared/js/sound.js';
import { stings } from '../shared/js/stings.js';
import { Dialog } from '../shared/js/dialog.js';
import { openProject, openAbout, openContact, openFromRoute, onViewer, isViewerOpen, routeFromHash } from '../shared/js/viewer.js';
import { mountChrome } from '../shared/js/chrome.js';
import { LINES, pick } from '../shared/js/lines.js';
import { SHORT, SHORT_NARROW, TXT, MINI_EXTRA } from './text.js';

const SKIN = 'maket';
const M = LINES.mini;
// sayilar veriden: kayit eklenince metin kendiliginden guncellenir
const counted = (line) => Object.fromEntries(Object.entries(line)
  .map(([k, v]) => [k, v.replace('{p}', String(PROJECTS.length)).replace('{t}', String(TOOLS.length))]));
const DICT = {
  mkSkip: TXT.skip,
  mkTitle: TXT.title,
  mkIntro: counted(TXT.intro),
  mkScale: { tr: 'Ölçek 1/100', en: 'Scale 1:100' },
  mkCount: counted(TXT.count),
  mkDrag: TXT.dragHint,
  mkList: TXT.listLabel,
  mkNoGl: TXT.noGl,
};
const ZONE_NAMES = GROUPS;

const reduced = reducedMotion();
const qs = (s, r = document) => r.querySelector(s);
const main = qs('#scene');
const stage = qs('#mk-stage');
const canvas = qs('.mk-canvas');
const list = qs('#mk-list');
const card = qs('.mk-card');
const zonesEl = qs('.mk-zones');
const wash = qs('.mk-wash');
const washImg = qs('.mk-wash__img');

sfx.setPack('soft');
sfx.ambient('room');

// ------------------------------------------------------------------ ust menu + diyalog
const chrome = mountChrome({ page: SKIN, skin: SKIN, onAbout: () => aside('about'), onContact: () => aside('contact') });
const dlg = new Dialog({ skin: SKIN, speaker: M.name, pitch: 760, voice: 'soft', cps: 40, position: 'bottom' });
// Konusani sahneyle bagla: ad etiketinin yaninda kucuk Mini portresi (ozgun SVG: beyaz bas,
// kiremit baret, yesil atki) ve sahnede Mini'nin ustunde konusma isareti.
const MINI_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">'
  + '<path d="M9 40c1-7 5-10 11-10s10 3 11 10z" fill="#f7f6f1" stroke="#c9c3b4" stroke-width="1"/>'
  + '<rect x="12" y="27" width="16" height="4.5" rx="2.2" fill="#113f31"/>'
  + '<circle cx="20" cy="18.5" r="8.6" fill="#f7f6f1" stroke="#c9c3b4" stroke-width="1"/>'
  + '<path d="M11 16.2a9 9 0 0 1 18 0z" fill="#c34f2a"/><rect x="8.6" y="15.2" width="22.8" height="2.2" rx="1.1" fill="#c34f2a"/>'
  + '<rect x="19" y="7" width="2" height="9" rx="1" fill="#a84222"/>'
  + '<circle class="mk-ava__eye" cx="16.8" cy="20.6" r="1.25" fill="#1d2420"/><circle class="mk-ava__eye" cx="23.2" cy="20.6" r="1.25" fill="#1d2420"/>'
  + '</svg>';
const ava = el('span', { class: 'mk-ava', 'aria-hidden': 'true' });
ava.innerHTML = MINI_SVG;
qs('.dlg__box', dlg.root)?.prepend(ava);
const miniMark = el('span', { class: 'mk-mark', 'aria-hidden': 'true' }, el('i'));
// diyalog acilip kapaninca isareti guncellemek icin bir kare ciz (dongu bosta durmus olabilir)
new MutationObserver(() => S?.invalidate()).observe(dlg.root, { attributes: true, attributeFilter: ['class'] });

let hideTimer = 0; let talkSeq = 0; let lastTalkAt = 0;
let dlgTalking = false;     // Dialog yaziyor mu (onTalk ile izlenir; ozel alanlara dokunmadan)
let lastSaid = null;        // son soylenen satir ({tr,en})
function sayRaw(text) {
  talkSeq++; lastTalkAt = performance.now(); lastSaid = text;
  return dlg.say(text);
}
async function talk(line, vars, { hold = 6500 } = {}) {
  clearTimeout(hideTimer);
  const text = vars ? { tr: fillIn(line, vars, 'tr'), en: fillIn(line, vars, 'en') } : line;
  const my = talkSeq + 1;
  await sayRaw(text);
  if (hold && my === talkSeq) hideTimer = setTimeout(() => { if (my === talkSeq) dlg.hide(); }, hold);
}
function fillIn(line, vars, lang) {
  const s = line[lang] ?? line.tr;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ? (vars[k][lang] ?? vars[k].tr ?? vars[k]) : ''));
}

// ------------------------------------------------------------------ buton listesi
const btns = new Map();
const narrowMQ = matchMedia('(max-width: 699px)'); // telefon: bilgi karti diyalogun yerine gecer
narrowMQ.addEventListener('change', () => labelList());
/**
 * Kisa ad karari genislige degil yerlesime bagli: dikey (3 sutunlu) duzende ya da kart yedeginde
 * telefonda kisa adlar. Yatay duzende (5 sutun) ayni siradaki iki etiket birbirine biniyorsa
 * (or. 1024 genislik) de kisa adlara gecilir (wideShort; boyut degisince yeniden olculur).
 */
let wideShort = false;
const useShort = () => layoutKey === 'tall' || wideShort || (!S && narrowMQ.matches);
function buildList() {
  list.innerHTML = '';
  for (const g of Object.keys(GROUPS)) {
    const items = ALL.filter((p) => p.group === g);
    const sec = el('section', { class: 'mk-group', 'data-group': g },
      el('h2', { class: 'mk-gh' }, el('span', { class: 'mk-gh__t' }), el('span', { class: 'mk-gh__n' }, String(items.length))));
    const ul = el('ul', { class: 'mk-ul' });
    for (const p of items) {
      const b = el('button', {
        class: 'mk-obj', type: 'button', 'data-slug': p.slug, tabindex: '-1', style: `--acc:${p.accent}`,
      },
      el('span', { class: 'mk-tag', 'aria-hidden': 'true' }, el('i', { class: 'mk-tag__sw' }), el('b', {}, p.no), el('span', { class: 'mk-tag__n' })),
      el('span', { class: 'mk-fc', 'aria-hidden': 'true' },
        el('span', { class: 'mk-fc__no' }, p.no), el('strong', { class: 'mk-fc__t' }), el('span', { class: 'mk-fc__ty' }), el('span', { class: 'mk-fc__y' }, p.year || '')));
      btns.set(p.slug, b);
      ul.append(el('li', {}, b));
    }
    sec.append(ul);
    list.append(sec);
  }
  btns.get(ALL[0].slug).tabIndex = 0;
}
function labelList() {
  for (const p of ALL) {
    const b = btns.get(p.slug);
    b.setAttribute('aria-label', `${p.no} · ${t(p.title)}, ${t(p.type)}`);
    qs('.mk-tag__n', b).textContent = t((useShort() && SHORT_NARROW[p.slug]) || SHORT[p.slug] || p.title);
    qs('.mk-fc__t', b).textContent = t(p.title);
    qs('.mk-fc__ty', b).textContent = t(p.type);
  }
  list.querySelectorAll('.mk-group').forEach((s) => { qs('.mk-gh__t', s).textContent = t(GROUPS[s.dataset.group]); });
  zonesEl.querySelectorAll('[data-group]').forEach((z) => {
    const n = ALL.filter((p) => p.group === z.dataset.group).length;
    z.innerHTML = '';
    z.append(el('span', {}, t(ZONE_NAMES[z.dataset.group])), el('small', {}, String(n).padStart(2, '0')));
  });
  zoneSize = null; tagFit = null; S?.invalidate();
  if (cardSlug) renderCard(cardSlug, cardHint);
}

/**
 * Etiket genisligini kendi sirasindaki sutun araligina esitle (--tag-max, buton basina).
 * Dikey duzende bir etiket tek satira sigmiyorsa tum etiketler iki satira (no ustte, ad altta)
 * gecer: komsu etikete binmez.
 */
let tagFit = null; const tagMax = new Map();
function fitTags(pr) {
  tagMax.clear();
  const tall = layoutKey === 'tall';
  if (!tall && !wideShort && tagsCollide(pr)) { wideShort = true; labelList(); return; }
  if (tall) {
    for (const a of pr.models) {
      let pitch = Infinity;
      for (const b of pr.models) if (a !== b && Math.abs(a.tag.y - b.tag.y) < 8) pitch = Math.min(pitch, Math.abs(a.tag.x - b.tag.x));
      if (Number.isFinite(pitch)) tagMax.set(a.slug, Math.max(44, Math.floor(pitch - 6)));
    }
  }
  list.classList.remove('is-stack');
  let over = false;
  for (const [s, b] of btns) {
    b.style.setProperty('--tag-max', 'none');
    const m = tagMax.get(s);
    if (m && qs('.mk-tag', b).offsetWidth > m) over = true;
  }
  for (const [s, b] of btns) b.style.setProperty('--tag-max', tagMax.has(s) ? `${tagMax.get(s)}px` : 'none');
  list.classList.toggle('is-stack', over);
  last.clear(); // sync buton stilini yeniden yazsin (--tag-max dahil)
  tagFit = layoutKey;
}
/** Yatay duzende ayni siradaki komsu etiketler (aralarinda 6px pay) cakisiyor mu? */
function tagsCollide(pr) {
  const w = new Map([...btns].map(([s, b]) => [s, qs('.mk-tag', b).offsetWidth]));
  return pr.models.some((a) => pr.models.some((b) => a !== b && Math.abs(a.tag.y - b.tag.y) < 8
    && Math.abs(a.tag.x - b.tag.x) < (w.get(a.slug) + w.get(b.slug)) / 2 + 6));
}
function rove(slug) {
  for (const [s, b] of btns) b.tabIndex = s === slug ? 0 : -1;
}
/** Secili maketin etiketini vurgula (.is-sel). */
function markSel(slug) {
  for (const [s, b] of btns) b.classList.toggle('is-sel', s === slug);
}

// ------------------------------------------------------------------ bilgi karti
let cardSlug = null; let cardHint = null; let cardSize = null;
function renderCard(slug, hint) {
  const p = getItem(slug); cardSlug = slug; cardHint = hint; cardSize = null;
  card.style.setProperty('--acc', p.accent);
  card.innerHTML = '';
  card.append(
    el('span', { class: 'mk-card__k' }, el('i'), `${p.no} · ${t(GROUPS[p.group])}`),
    el('strong', { class: 'mk-card__t' }, t(p.title)),
    el('span', { class: 'mk-card__ty' }, [t(p.type), p.year].filter(Boolean).join(' · ')),
    hint ? el('span', { class: 'mk-card__h' }, t(hint)) : null,
  );
  card.hidden = false;
  S?.invalidate(); // dongu bosta durmus olabilir: karti yerlestirmek icin bir kare ciz
}
function hideCard() { cardSlug = null; card.hidden = true; }

// ------------------------------------------------------------------ durum
let S = null;               // 3B sahne (yoksa null: kart yedegi)
let busy = false;           // giris animasyonu suruyor
let skipNow = null;         // gecisi hizlandir
let selected = null;        // odak/dokunma secimi
let hovered = null;
let lastInteract = performance.now();
let introTalking = false;
let returnSlug = null;
let viewerUp = false;        // viewer acik (odak donusunde secim konusmasini bastir)
let suppressFocus = false;
let flowTok = 0;            // proje acma akisi belirteci (iptal icin)
let asideTok = 0;           // Hakkimda/Iletisim bekleyen acilis belirteci
let lastInput = 'mouse';    // son girdi turu: 'key' | 'mouse' | 'touch' | 'pen'
const touchMode = () => isTouch();
window.addEventListener('keydown', (e) => { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) lastInput = 'key'; }, true);
window.addEventListener('pointerdown', (e) => { lastInput = e.pointerType || 'mouse'; }, true);
/** Kart ipucu: son girdi turune gore. */
const hintFor = () => (lastInput === 'key' ? TXT.enterOpen : (touchMode() || lastInput === 'touch') ? TXT.tapAgain : TXT.clickOpen);

const backLabel = TXT.backLabel;

// ------------------------------------------------------------------ kapak renkleri (gecis rengi)
const washCache = new Map();
/** Gecis katmani: kapak gorselinin cok bulanik hali (renkleri), kapak yoksa vurgu rengi. */
function washFor(slug) {
  if (washCache.has(slug)) return washCache.get(slug);
  const p = getItem(slug);
  const cov = coverOf(slug);
  const v = {
    grad: `linear-gradient(160deg, ${p.accent} 0%, color-mix(in srgb, ${p.accent} 35%, #F9F9F4) 70%, #F9F9F4 100%)`,
    img: cov ? cov.url800 : null,
  };
  if (v.img) preload(v.img);
  washCache.set(slug, v);
  return v;
}
function paintWash(slug) {
  const v = washFor(slug);
  wash.style.background = v.grad;
  washImg.style.backgroundImage = v.img ? `url("${v.img}")` : 'none';
}
function setWash(o) { wash.style.opacity = String(o); wash.classList.toggle('is-on', o > 0); }

// ------------------------------------------------------------------ secim
let walkTimer = 0;
function select(slug, { source = 'focus', talkLine = true } = {}) {
  if (!slug) return;
  stings.prefer(slug); // bu projenin muzigini kuyrugun basina al
  if (source === 'touch') stings.load(); // dokunmatik: ikinci dokunusa kadar muzigi indir
  selected = slug; rove(slug); returnSlug = slug; markSel(slug);
  S?.setSelected(slug);
  const hint = source === 'touch' ? TXT.tapAgain : source === 'focus' ? TXT.enterOpen : TXT.clickOpen;
  renderCard(slug, hint);
  clearTimeout(walkTimer);
  walkTimer = setTimeout(() => {
    if (busy || isViewerOpen()) return;
    S?.miniTo(slug);
    if (talkLine && narrowMQ.matches) {
      // telefonda bilgi karti diyalogun yerine gecer (ayni bilgi + ipucu); Mini yalnizca yurur
      introTalking = false; clearTimeout(hideTimer); talkSeq++; dlg.hide(); S?.invalidate();
    } else if (talkLine) {
      introTalking = false;
      const line = source === 'touch' ? MINI_EXTRA.tapSelected : MINI_EXTRA.selectKeys;
      talk(line, { title: getItem(slug).title }, { hold: 5000 });
    }
  }, source === 'touch' ? 0 : 260);
}
function deselect() {
  selected = null; S?.setSelected(null); markSel(null);
  if (!hovered) hideCard();
}

// ------------------------------------------------------------------ proje acma akisi
async function openSlug(slug) {
  if (busy || isViewerOpen()) { skipNow?.(); return; }
  const p = getItem(slug); if (!p) return;
  asideTok++; // bekleyen Hakkimda/Iletisim acilisini iptal et
  const my = ++flowTok;
  const live = () => my === flowTok;
  busy = true; lastInteract = performance.now();
  const btn = btns.get(slug);
  introTalking = false;
  S?.skipIntro();
  returnSlug = slug; selected = slug; rove(slug); markSel(slug);
  S?.setSelected(slug); S?.setHover(null); hovered = null; hideCard();
  sfx.play('select');
  talk(pick(M.opening), { title: p.title }, { hold: 0 });
  paintWash(slug);

  if (!S || reduced) {
    // hareket azaltma / 3B yok: kisa bir solma (yalnizca opaklik), aninda ac
    if (S) {
      wash.classList.add('is-fast'); setWash(1); await sleep(170);
      if (!live()) return;
    }
    dlg.hide();
    busy = false;
    openProject(slug, { skin: SKIN, from: btn, backLabel, instant: true });
    return;
  }

  chrome.hide(true);
  // Projenin kendi muzigi: kosu + ucus (~2,7 sn) muzigin patlama anina (3,0 sn) yetisir, proje o anda acilir.
  stings.load(); stings.prefer(slug);
  clearTimeout(fadeTimer);
  const h = stings.play({ slug });
  let skipped = false; let fl = null;
  skipNow = () => { skipped = true; h?.skipToDrop(); S.mini.finish(); };
  // 1) Mini maketin onune kosar (<= 0.75 sn)
  await Promise.race([S.miniTo(slug, { run: true }), sleep(900)]);
  if (!live()) return;
  // 2) kamera maketin onune/icine ucar (1.6 sn, easeInOutCubic); son anda kapak renklerine gecis
  wash.classList.remove('is-fast');
  main.classList.add('is-flying');
  if (!h) sfx.play('fly', { dur: 1.6 }); // muzik caliyorsa ruzgar sesi onu bulandirmasin
  fl = S.flight(slug, 'in', skipped ? 0.25 : 1.6);
  const washTimer = setTimeout(() => { if (live()) setWash(1); }, skipped ? 0 : 900);
  skipNow = () => { skipped = true; h?.skipToDrop(); fl.finish(); clearTimeout(washTimer); setWash(1); wash.classList.add('is-fast'); };
  await fl.promise;
  if (!live()) { clearTimeout(washTimer); return; }
  setWash(1);
  await Promise.all([sleep(skipped ? 60 : 220), h && !skipped ? h.drop : null]);
  if (!live()) return;
  skipNow = null;
  dlg.hide();
  if (!h) sfx.play('arrive');
  busy = false;
  openProject(slug, { skin: SKIN, from: btn, backLabel });
  if (h) fadeTimer = setTimeout(() => h.fadeOut(1.5), 3400);
}
let fadeTimer = 0;

/** Akisi yarida birak (viewer baska yoldan acildiysa): durumu temizle. */
function abortFlow() {
  if (!busy) return;
  flowTok++; busy = false; skipNow = null;
  clearTimeout(fadeTimer); stings.stop(0.4);
  main.classList.remove('is-flying');
}

async function aside(kind) {
  if (busy) return;
  const my = ++asideTok;
  const line = kind === 'about' ? M.about : M.contact;
  talk(line, null, { hold: 0 });
  S?.invalidate();
  await sleep(reduced ? 0 : 950);
  // bu arada bir maket acildiysa ya da viewer acildiysa vazgec
  if (my !== asideTok || busy || isViewerOpen()) return;
  dlg.hide();
  (kind === 'about' ? openAbout : openContact)({ skin: SKIN, backLabel });
}

// ------------------------------------------------------------------ viewer olaylari
onViewer('open', () => {
  asideTok++;
  if (busy) { abortFlow(); chrome.hide(false); }
  viewerUp = true; S?.pause(); talkSeq++; dlg.hide(); hideCard();
});
onViewer('change', ({ kind, slug }) => { if (kind === 'project' && slug) { returnSlug = slug; selected = slug; rove(slug); markSel(slug); } });
onViewer('close', ({ kind }) => {
  clearTimeout(fadeTimer);
  stings.stop(0.6);
  chrome.hide(false);
  main.classList.remove('is-flying');
  S?.resume();
  const slug = kind === 'project' ? returnSlug : null;
  if (slug) {
    selected = slug; markSel(slug);
    S?.setSelected(slug);
    const b = btns.get(slug);
    requestAnimationFrame(() => { suppressFocus = true; b.focus({ preventScroll: true }); suppressFocus = false; });
    if (S && !reduced && wash.classList.contains('is-on')) {
      wash.classList.remove('is-fast');
      S.holdClose(slug);
      S.mini.place(...Object.values(spotOf(slug)));
      S.flight(slug, 'out', 1.15).promise.then(() => S.invalidate());
      setTimeout(() => setWash(0), 120);
    } else {
      wash.classList.add('is-fast'); setWash(0);
      S?.clearFly(); S?.miniTo(slug, { instant: true });
    }
    renderCard(slug, hintFor());
  } else { setWash(0); S?.clearFly(); }
  setTimeout(() => talk(pick(M.back)), reduced ? 0 : 500);
  lastInteract = performance.now();
  viewerUp = false;
});
function spotOf(slug) {
  const L = S.layout; const p = L.pos[slug];
  const lane = L.lanes.reduce((b, z) => (z > p.z && (b == null || z < b) ? z : b), null) ?? p.z + 1.8;
  return { x: p.x + (L.spotDX ?? -0.95), z: lane };
}

// ------------------------------------------------------------------ klavye
list.addEventListener('focusin', (e) => {
  const b = e.target.closest('.mk-obj'); if (!b) return;
  lastInteract = performance.now();
  if (suppressFocus || viewerUp) return;
  if (!S?.introDone?.() && S) { S.skipIntro(); }
  // fare/dokunma ile gelen odak secim yapmaz (tiklama mantigi karar verir)
  if (!b.matches(':focus-visible')) { rove(b.dataset.slug); return; }
  select(b.dataset.slug, { source: 'focus' });
});
list.addEventListener('focusout', (e) => {
  if (!list.contains(e.relatedTarget) && !busy) setTimeout(() => { if (!list.contains(document.activeElement) && !isViewerOpen()) deselect(); }, 0);
});
list.addEventListener('keydown', (e) => {
  const b = e.target.closest('.mk-obj'); if (!b) return;
  const order = ALL.map((p) => p.slug);
  const i = order.indexOf(b.dataset.slug);
  let j = null;
  const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
  if (dir) {
    const to = spatialNext(b, dir);
    j = to ? order.indexOf(to) : (dir[0] + dir[1] > 0 ? (i + 1) % order.length : (i - 1 + order.length) % order.length);
  } else if (e.key === 'Home') j = 0;
  else if (e.key === 'End') j = order.length - 1;
  if (j == null) return;
  e.preventDefault();
  sfx.play('menuMove');
  const nb = btns.get(order[j]); rove(order[j]); nb.focus({ preventScroll: true });
});
/**
 * Ekranda gorulen duzene gore ok yonundeki en yakin maket (3B'de butonlar maketlerin
 * ustune yerlesir; kart yedeginde izgara). Yoksa null (dogrusal siraya duser).
 */
function spatialNext(from, [dx, dy]) {
  const c = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  const a = c(from.getBoundingClientRect());
  let best = null; let bestScore = Infinity;
  for (const [s, b] of btns) {
    if (b === from) continue;
    const p = c(b.getBoundingClientRect());
    const vx = p.x - a.x; const vy = p.y - a.y;
    const along = vx * dx + vy * dy;
    if (along < 12) continue;
    const across = Math.abs(vx * dy - vy * dx);
    // yon konisi disindakiler sayilmaz (yatayda ~45 derece, dikeyde perspektif icin daha genis)
    if (across > along * (dx ? 1 : 2)) continue;
    // yatayda ayni sira, dikeyde ayni sutun tercih edilir
    const score = along + across * (dx ? 3 : 1.6);
    if (score < bestScore) { bestScore = score; best = s; }
  }
  return best;
}
window.addEventListener('keydown', (e) => {
  lastInteract = performance.now();
  if (e.defaultPrevented || isViewerOpen()) return;
  if (busy && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); skipNow?.(); return; }
  if (S && !S.introDone() && (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') && !e.target.closest?.('button,a')) {
    S.skipIntro(); introTalking = false; dlg.advance();
  }
});
qs('.skip').addEventListener('click', (e) => {
  e.preventDefault();
  const b = btns.get(selected || returnSlug || ALL[0].slug);
  b.focus();
});

// ------------------------------------------------------------------ fare / dokunma
let down = null; let suppressClick = false; let lastPointer = 'mouse'; let hoverTimer = 0; let lastHoverTalk = 0;
stage.addEventListener('pointerdown', (e) => {
  lastPointer = e.pointerType; lastInteract = performance.now();
  if (!S || busy) return;
  down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId, drag: false };
});
stage.addEventListener('pointermove', (e) => {
  if (!S) return;
  if (down && e.pointerId === down.id) {
    if (!down.drag && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) {
      down.drag = true; try { stage.setPointerCapture(e.pointerId); } catch { /* yok say */ }
      stage.classList.add('is-drag'); main.classList.add('has-dragged');
    }
    if (down.drag) { S.dragBy(e.clientX - down.lx, e.clientY - down.ly); down.lx = e.clientX; down.ly = e.clientY; return; }
  }
  if (e.pointerType !== 'mouse' || busy || touchMode()) return;
  const slug = S.pick(e.clientX, e.clientY);
  setHovered(slug);
});
stage.addEventListener('pointerleave', () => { if (!down?.drag) setHovered(null); });
const endDrag = (e) => {
  if (down?.drag) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 0); S.release(); }
  stage.classList.remove('is-drag');
  try { stage.releasePointerCapture(e.pointerId); } catch { /* yok say */ }
  down = null;
};
stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);

function setHovered(slug) {
  if (hovered === slug) return;
  hovered = slug; S?.setHover(slug);
  stage.classList.toggle('is-pointing', !!slug);
  clearTimeout(hoverTimer);
  if (slug) {
    sfx.play('hover');
    renderCard(slug, TXT.clickOpen);
    hoverTimer = setTimeout(() => {
      if (busy || hovered !== slug || !S.introDone()) return;
      S.miniTo(slug);
      const now = performance.now();
      if (now - lastHoverTalk > 2600) { lastHoverTalk = now; introTalking = false; talk(M.hover, { title: getItem(slug).title }, { hold: 4500 }); }
    }, 420);
    washFor(slug);
  } else if (selected && !touchMode()) {
    renderCard(selected, hintFor());
  } else if (!selected) hideCard();
}

stage.addEventListener('click', (e) => {
  lastInteract = performance.now();
  if (suppressClick) return;
  if (busy) { skipNow?.(); return; }
  const b = e.target.closest('.mk-obj');
  // klavye / ekran okuyucu tiklamasi: dogrudan ac
  if (e.detail === 0) { if (b) openSlug(b.dataset.slug); return; }
  let slug = S ? S.pick(e.clientX, e.clientY) : null;
  if (!slug && b) slug = b.dataset.slug;
  if (S && !S.introDone()) { S.skipIntro(); introTalking = false; }
  if (!slug) {
    if (touchMode() || lastPointer === 'touch') { deselect(); hideCard(); }
    return;
  }
  if (!S) { openSlug(slug); return; }
  if ((touchMode() || lastPointer === 'touch') && selected !== slug) {
    sfx.play('tap');
    select(slug, { source: 'touch' });
    return;
  }
  openSlug(slug);
});

// ------------------------------------------------------------------ HTML katmanini sahneye esitle
const zoneEls = {};
let zoneSize = null; const zoneKey = {};
function buildZones() {
  zonesEl.innerHTML = '';
  stage.append(miniMark);
  for (const g of Object.keys(GROUPS)) { zoneEls[g] = el('div', { class: 'mk-zone', 'data-group': g }); zonesEl.append(zoneEls[g]); }
}
const last = new Map();
function sync() {
  if (!S) return;
  const pr = S.project();
  const W = stage.clientWidth; const H = stage.clientHeight;
  if (!tagFit && S.introDone() && !S.flying) fitTags(pr);
  for (const r of pr.models) {
    const b = btns.get(r.slug);
    const x = Math.round(r.x0 - 6); const y = Math.round(r.y0 - 6);
    const w = Math.round(r.x1 - r.x0 + 12); const h = Math.round(r.y1 - r.y0 + 12);
    const tx = Math.round(r.tag.x - x); const ty = Math.round(r.tag.y - y);
    const key = `${x},${y},${w},${h},${tx},${ty}`;
    if (last.get(r.slug) !== key) {
      last.set(r.slug, key);
      const tm = tagMax.get(r.slug);
      b.style.cssText = `--acc:${getItem(r.slug).accent};left:${x}px;top:${y}px;width:${w}px;height:${h}px;--tx:${tx}px;--ty:${ty}px;z-index:${Math.round((1 - r.depth) * 4000)};--tag-max:${tm ? `${tm}px` : 'none'}`;
    }
  }
  // bolge etiketleri: sagdaki etikete yer kalmazsa sikisir (is-tight), bir maketin
  // ustune duserse (or. masa cevrilince) soluklasir (is-dim)
  if (!zoneSize) {
    for (const z of Object.values(zoneEls)) z.classList.remove('is-tight');
    zoneSize = Object.fromEntries(Object.entries(zoneEls).map(([g, z]) => [g, { w: z.offsetWidth, h: z.offsetHeight }]));
    for (const k of Object.keys(zoneKey)) delete zoneKey[k];
  }
  for (const [g, p] of Object.entries(pr.zones)) {
    const z = zoneEls[g]; if (!z) continue;
    const x = Math.round(p.x); const y = Math.round(p.y);
    const { w: w0, h } = zoneSize[g];
    const room = Math.min(...Object.entries(pr.zones)
      .filter(([g2, q]) => g2 !== g && q.x > p.x && Math.abs(q.y - p.y) < h + 4).map(([, q]) => q.x - p.x - 12), Infinity);
    const tight = w0 > room;
    const w = tight ? w0 * 0.8 : w0;
    const box = { x0: x, x1: x + w, y0: y - h * 0.6, y1: y + h * 0.4 };
    const hit = w > room || pr.models.some((m) => box.x0 < m.x1 - 10 && box.x1 > m.x0 + 10 && box.y0 < m.y1 - 10 && box.y1 > m.y0 + 10);
    const key = `${x},${y},${hit},${tight}`;
    if (zoneKey[g] !== key) {
      zoneKey[g] = key;
      z.style.transform = `translate(${x}px, ${y}px)`;
      z.classList.toggle('is-dim', hit);
      z.classList.toggle('is-tight', tight);
    }
  }
  if (cardSlug && !card.hidden) placeCard(pr, W, H);
  // konusma isareti: diyalog acikken Mini'nin basinin ustunde
  const markOn = dlg.root.classList.contains('is-on') && !main.classList.contains('is-flying')
    && pr.mini.x > 0 && pr.mini.x < W && pr.mini.y > CH && pr.mini.y < H;
  miniMark.classList.toggle('is-on', markOn);
  if (markOn) miniMark.style.transform = `translate(${Math.round(pr.mini.x)}px, ${Math.round(pr.mini.y)}px)`;
}

/**
 * Bilgi kartini yerlestir: aday konumlar (ust, sag, sol, alt)
 * arasindan secili maketi ve etiketini ortmeyen, komsu maketlere en az binen konum secilir.
 * Kart boyutu icerik degisince bir kez olculur (her karede layout okunmaz).
 */
let dlgBoxH = 0;
function placeCard(pr, W, H) {
  const r = pr.models.find((m) => m.slug === cardSlug); if (!r) return;
  if (!cardSize) {
    // baslik ve surukleme ipucu da engel sayilir (kart onlarin ustune binmesin)
    const hud = [qs('.mk-title h1'), qs('.mk-kicker'), qs('.mk-hint')].filter(Boolean).map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 2).map((r) => ({ x0: r.left - 6, x1: r.right + 6, y0: r.top - 6, y1: r.bottom + 16 }));
    cardSize = { w: card.offsetWidth, h: card.offsetHeight, hud };
  }
  const { w: cw, h: ch } = cardSize;
  const narrow = W < 700;
  const top = CH + 8;
  const dlgOn = dlg.root.classList.contains('is-on');
  if (narrow) {
    // telefon: kart, diyalogun durdugu alt seritte (sahnenin alt payi; maketlerin ustune binmez).
    // Mini konusurken diyalog ayni bilgiyi tasir, kart gizlenir.
    card.classList.toggle('is-off', dlgOn);
    card.style.transform = `translate(${Math.round((W - cw) / 2)}px, ${Math.round(H - 16 - ch)}px)`;
    return;
  }
  card.classList.remove('is-off');
  // diyalog acikken altta onun ustunde kal
  const bottom = H - 10 - (dlgOn ? Math.max(dlgBoxH + 34, 0) : 0);
  const tagW = 130; const tagH = 26;
  const tagRect = (m) => ({ x0: m.tag.x - tagW / 2, x1: m.tag.x + tagW / 2, y0: m.tag.y + 4, y1: m.tag.y + 4 + tagH });
  const ov = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  const gap = 14;
  const midY = (r.y0 + r.y1) / 2;
  const cands = [
    { x: r.top.x - cw / 2, y: Math.min(r.y0, r.top.y) - ch - gap, pref: 0 },          // ust
    { x: r.x1 + gap, y: midY - ch / 2, pref: 40 },                                     // sag
    { x: r.x0 - cw - gap, y: midY - ch / 2, pref: 60 },                                // sol
    { x: r.tag.x - cw / 2, y: r.tag.y + tagH + 12, pref: 80 },                         // alt (etiketin altinda)
  ];
  let best = null;
  for (const c of cands) {
    const x = Math.max(8, Math.min(W - cw - 8, c.x)); const y = Math.max(top, Math.min(bottom - ch, c.y));
    const box = { x0: x, x1: x + cw, y0: y, y1: y + ch };
    // kaydirma (sinira itilme) ve secili maketi ortmek pahali; komsulara binmek daha az
    let cost = c.pref + (Math.abs(x - c.x) + Math.abs(y - c.y)) * 0.6;
    for (const hb of cardSize.hud) cost += ov(box, hb) * 0.12;
    for (const m of pr.models) {
      const self = m.slug === cardSlug;
      const mb = { x0: m.x0 + 6, x1: m.x1 - 6, y0: m.y0 + 6, y1: m.y1 - 6 };
      cost += (ov(box, mb) * (self ? 12 : 0.5) + ov(box, tagRect(m)) * (self ? 12 : 2)) / 100;
    }
    if (!best || cost < best.cost) best = { x, y, cost };
  }
  card.style.transform = `translate(${Math.round(best.x)}px, ${Math.round(best.y)}px)`;
}

// ------------------------------------------------------------------ boyut / yerlesim
let layoutKey = null; let pickLayout = null;
const CH = 56; // --chrome-h
function insets(W, H) {
  const narrow = W < 700;
  return narrow
    ? { top: CH + 14, bottom: 132, left: 10, right: 10 }
    : { top: CH + Math.min(84, H * 0.1), bottom: Math.min(140, H * 0.17), left: 28, right: 28 };
}
function onResize() {
  if (!S) return;
  const W = stage.clientWidth; const H = stage.clientHeight;
  const L = pickLayout(W, H);
  if (L.key !== layoutKey) {
    layoutKey = L.key; S.setLayout(L); labelList();
    if (returnSlug && !isViewerOpen()) S.miniTo(returnSlug, { instant: true });
  }
  if (wideShort) { wideShort = false; labelList(); } // uzun adlarla yeniden olc
  cardSize = null; zoneSize = null; tagFit = null;
  S.resize(W, H, insets(W, H));
  main.dataset.layout = L.key;
}

// ------------------------------------------------------------------ bos zaman replikleri
let idleCount = 0;
setInterval(() => {
  if (!S || busy || isViewerOpen() || document.hidden || introTalking || !S.introDone()) return;
  if (performance.now() - Math.max(lastInteract, lastTalkAt) < 17000 || idleCount >= 4) return;
  lastInteract = performance.now();
  const pool = touchMode() ? [M.idle[0], M.idle[1], M.idle[3]] : M.idle;
  talk(pool[idleCount % pool.length], null, { hold: 6000 });
  idleCount++;
  if (!reduced) {
    const others = ALL.filter((p) => p.slug !== selected);
    S.miniTo(others[Math.floor(Math.random() * others.length)].slug);
  }
}, 1000);

// ------------------------------------------------------------------ giris konusmasi
function waitOrClick(ms) {
  return new Promise((r) => {
    const box = dlg.root;
    const done = () => { clearTimeout(tm); box.removeEventListener('click', done); r(); };
    const tm = setTimeout(done, ms);
    box.addEventListener('click', done);
  });
}
async function introTalk() {
  introTalking = true;
  // kart yedeginde Mini sahnede yok: tek, kisa bir satir
  const lines = !S ? [MINI_EXTRA.flatIntro] : [M.intro[0], M.intro[1], touchMode() ? MINI_EXTRA.touchHint : M.intro[2]];
  for (let i = 0; i < lines.length; i++) {
    if (!introTalking) return;
    await sayRaw(lines[i]);
    if (!introTalking) return;
    if (i < lines.length - 1) await waitOrClick(Math.max(1800, t(lines[i]).length * 45));
  }
  introTalking = false;
  hideTimer = setTimeout(() => dlg.hide(), 7000);
  if (sfx.muted) {
    let said = false; try { said = sessionStorage.getItem('mk.muted') === '1'; } catch { /* yok say */ }
    if (!said) {
      await sleep(2400);
      if (!busy && !isViewerOpen() && !dlgTalking) { talk(M.muted, null, { hold: 6000 }); try { sessionStorage.setItem('mk.muted', '1'); } catch { /* yok say */ } }
    }
  }
}
dlg.onTalk = (v) => { dlgTalking = v; ava.classList.toggle('is-talk', v); miniMark.classList.toggle('is-talk', v); if (S) { S.mini.talking = v; S.invalidate(); } };

// ------------------------------------------------------------------ dil
function relabel() {
  applyI18n(document, DICT); labelList(); dlg.setSpeaker(M.name);
  document.title = t(TXT.pageTitle);
  // SHARED-BUG gecici cozum: Dialog, yazma surerken dil degisirse satiri eski dilde bitiriyor;
  // ekran okuyucu metnini (.dlg__sr) hic guncellemiyor. Gorunen satiri yeni dilde aninda yeniden yaz.
  if (lastSaid && (dlgTalking || dlg.root.classList.contains('is-on'))) dlg.say(lastSaid, { instant: true });
}
onLang(relabel);

// ------------------------------------------------------------------ WebGL yedegi
function hasGL() {
  if (/[?&]nogl\b/.test(location.search)) return false;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}
function flat() {
  document.body.classList.add('mk--flat');
  qs('.mk-nogl').hidden = false;
  canvas.remove();
}

// ------------------------------------------------------------------ baslat
async function boot() {
  buildList(); buildZones(); relabel();
  const route = routeFromHash();
  if (hasGL()) {
    try {
      await Promise.race([document.fonts.load('600 26px "IBM Plex Mono"'), sleep(1500)]);
      const [{ createScene }, lay] = await Promise.all([import('./scene.js'), import('./layout.js')]);
      pickLayout = lay.pickLayout;
      S = createScene({ canvas, reduced });
      S.onFrame = sync;
      if (/[?&]debug\b/.test(location.search)) { window.__mk = S; window.__dlg = dlg; }
      S.mini.onStep = () => {
        if (sfx.muted || !sfx.ready || reduced) return;
        sfx.tone({ type: 'sine', f: 1500 + Math.random() * 300, to: 900, dur: 0.03, vol: 0.012 });
      };
      onResize();
      new ResizeObserver(() => onResize()).observe(stage);
      const box = qs('.dlg__box', dlg.root);
      if (box) new ResizeObserver(() => { dlgBoxH = box.offsetHeight; cardSize = null; S?.invalidate(); }).observe(box);
    } catch (err) {
      console.info('maket: 3B sahne acilamadi, kart gorunumu', err?.message || err);
      S = null; flat();
    }
  } else flat();

  document.body.classList.add('is-ready');
  if (route) {
    S?.skipIntro();
    if (route.kind === 'project') { returnSlug = route.slug; rove(route.slug); S?.miniTo(route.slug, { instant: true }); }
    S?.invalidate();
    openFromRoute({ skin: SKIN, backLabel });
    return;
  }
  if (S) { S.intro(); S.miniEnter(); }
  await sleep(reduced || !S ? 200 : 650);
  introTalk();
}

// ilk etkilesimde proje muziklerini yukle ki ilk makette hazir olsun
const warmSongs = () => {
  stings.load();
  window.removeEventListener('pointerdown', warmSongs, true);
  window.removeEventListener('keydown', warmSongs, true);
};
window.addEventListener('pointerdown', warmSongs, true);
window.addEventListener('keydown', warmSongs, true);
sfx.onChange((m) => { if (m) stings.stop(0.2); });

window.addEventListener('hashchange', () => {
  if (isViewerOpen() || busy) return;
  const r = routeFromHash();
  if (!r) return;
  if (r.kind === 'project') returnSlug = r.slug;
  openFromRoute({ skin: SKIN, backLabel });
});

boot();
