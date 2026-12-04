// Ortak proje sayfasi (tam ekran katman) + Hakkimda + Iletisim.
// Temalar kendi giris animasyonunu oynatir, sonra openProject() cagirir.
//
// await openProject('gokcebel', { skin: 'atolye', from: tiklananEleman });  // kapaninca cozulur
// openAbout({ skin }), openContact({ skin })
// onViewer('close', ({ slug, reason }) => ...)   // 'open' | 'close' | 'change'
// routeFromHash() -> { kind: 'project'|'about'|'contact', slug? } | null   (#/p/slug, #/hakkimda, #/iletisim)
import {
  ALL, PERSON, PROFILE, GROUPS, getItem, indexOf, neighbours, galleryOf, coverOf, siteRoot,
} from './data.js';
import { t, UI, onLang, getLang } from './i18n.js';
import { sfx } from './sound.js';
import { el, esc, trapFocus, reducedMotion } from './util.js';

const subs = { open: new Set(), close: new Set(), change: new Set() };
export function onViewer(ev, fn) { subs[ev]?.add(fn); return () => subs[ev]?.delete(fn); }
const emit = (ev, d) => subs[ev]?.forEach((fn) => { try { fn(d); } catch (e) { console.error(e); } });

let root, sheet, content, lightbox, untrap = null;
let state = null; // { kind, slug, skin, from, resolve, pushed }

function ensure() {
  if (root) return;
  root = el('div', { class: 'pv', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pv-title', hidden: true });
  root.innerHTML = `
    <div class="pv__backdrop"></div>
    <div class="pv__sheet" tabindex="-1">
      <header class="pv__bar">
        <button class="pv__btn pv__close" type="button" data-act="close"><span aria-hidden="true">←</span> <span class="pv__close-label"></span></button>
        <div class="pv__count" aria-hidden="true"></div>
        <div class="pv__nav">
          <button class="pv__btn pv__icon" type="button" data-act="prev"><span aria-hidden="true">‹</span></button>
          <button class="pv__btn pv__icon" type="button" data-act="next"><span aria-hidden="true">›</span></button>
        </div>
      </header>
      <div class="pv__content"></div>
    </div>
    <div class="pv__lb" hidden role="dialog" aria-modal="true" aria-labelledby="pv-lb-cap">
      <button class="pv__btn pv__lb-close" type="button" data-act="lb-close"><span aria-hidden="true">✕</span></button>
      <button class="pv__btn pv__icon pv__lb-prev" type="button" data-act="lb-prev"><span aria-hidden="true">‹</span></button>
      <figure class="pv__lb-fig"><img alt=""><figcaption id="pv-lb-cap"></figcaption></figure>
      <button class="pv__btn pv__icon pv__lb-next" type="button" data-act="lb-next"><span aria-hidden="true">›</span></button>
    </div>`;
  document.body.appendChild(root);
  sheet = root.querySelector('.pv__sheet');
  content = root.querySelector('.pv__content');
  lightbox = root.querySelector('.pv__lb');
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);
  root.querySelector('.pv__backdrop').addEventListener('click', () => close('backdrop'));
  window.addEventListener('popstate', onPop);
  onLang(() => { if (state) { renderCurrent(true); labelChrome(); } });
}

function labelChrome() {
  const projectish = state?.kind === 'project';
  root.querySelector('.pv__close-label').textContent = t(state?.backLabel || UI.backToRoom);
  root.querySelector('[data-act="close"]').setAttribute('aria-label', t(state?.backLabel || UI.backToRoom));
  root.querySelector('[data-act="prev"]').setAttribute('aria-label', t(UI.prevProject));
  root.querySelector('[data-act="next"]').setAttribute('aria-label', t(UI.nextProject));
  root.querySelector('.pv__nav').hidden = !projectish;
  root.querySelector('[data-act="lb-close"]').setAttribute('aria-label', t(UI.close));
  root.querySelector('[data-act="lb-prev"]').setAttribute('aria-label', t(UI.prev));
  root.querySelector('[data-act="lb-next"]').setAttribute('aria-label', t(UI.next));
  const c = root.querySelector('.pv__count');
  c.textContent = projectish ? `${String(indexOf(state.slug) + 1).padStart(2, '0')} / ${ALL.length}` : '';
}

// ---------------- render ----------------
function titleHTML(title) {
  const words = t(title).split(' ');
  if (words.length < 2) return `<span class="pv__t1">${esc(words[0])}</span>`;
  const cut = words.length > 3 ? 2 : 1;
  return `<span class="pv__t1">${esc(words.slice(0, cut).join(' '))}</span> <span class="pv__t2">${esc(words.slice(cut).join(' '))}</span>`;
}

function kicker(p) {
  const bits = [p.no, p.office || (p.place ? t(p.place) : null), p.year].filter(Boolean);
  return bits.join(' / ');
}

function figure(g, i, slug, { lead = false } = {}) {
  const cap = g.cap ? t(g.cap) : '';
  const cls = `pv__fig pv__fig--${g.kind}${g.alpha ? ' pv__fig--alpha' : ''}${lead ? ' pv__fig--lead' : ''}`;
  const sizes = lead ? '(min-width: 1100px) 1040px, 100vw' : '(min-width: 1100px) 520px, 100vw';
  return `
    <figure class="${cls}">
      <button class="pv__zoom" type="button" data-act="zoom" data-i="${i}" aria-label="${esc(t(UI.openImage))}${cap ? ': ' + esc(cap) : ''}">
        <img src="${g.url800}" srcset="${g.srcset}" sizes="${sizes}" width="${g.w}" height="${g.h}" alt="${esc(cap || t(getItem(slug).title))}" loading="${lead ? 'eager' : 'lazy'}" decoding="async">
      </button>
      ${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}
    </figure>`;
}

function projectHTML(slug) {
  const p = getItem(slug);
  const gal = galleryOf(slug);
  const facts = (p.facts || []).map((f) => `<div class="pv__fact"><dt>${esc(t(f.k))}</dt><dd>${esc(t(f.v))}</dd></div>`).join('');
  const sections = (p.sections || []).map((s) => `<section class="pv__sec"><h3>${esc(t(s.h))}</h3><p>${esc(t(s.p))}</p></section>`).join('');
  const rest = gal.slice(1);
  const plans = rest.filter((g) => g.kind === 'plan');
  const imgs = rest.filter((g) => g.kind !== 'plan');
  const idx = (g) => gal.indexOf(g);
  const steps = p.steps ? `
    <section class="pv__steps" aria-label="${esc(t(UI.howItWorks))}">
      <h3>${esc(t(UI.howItWorks))}</h3>
      <ol>${p.steps.map((s, i) => `
        <li class="pv__step"><span class="pv__step-n">0${i + 1}</span><span class="pv__step-who">${esc(t(s.who))}</span>
          <strong>${esc(t(s.h))}</strong><p>${esc(t(s.p))}</p></li>`).join('')}
      </ol>
      <div class="pv__output"><span>${esc(t(UI.output))}</span><p>${esc(t(p.output))}</p></div>
      <p class="pv__note">${esc(t(p.note))}</p>
    </section>` : '';
  // Canli demo (kayitta demo alani varsa): yeni sekmede acilan erisilebilir baglanti-dugme.
  const demo = p.demo ? `
    <div class="pv__demo">
      <a class="pv__demo-btn" href="${esc(new URL(p.demo.href, siteRoot).href)}" target="_blank" rel="noopener"${p.demo.lang ? ` hreflang="${esc(p.demo.lang)}"` : ''}${p.demo.note ? ' aria-describedby="pv-demo-note"' : ''}>
        <span class="pv__demo-label">${esc(t(p.demo.label))}</span><span class="pv__demo-ico" aria-hidden="true">↗</span>
      </a>
      ${p.demo.note ? `<p class="pv__demo-note" id="pv-demo-note">${esc(t(p.demo.note))}</p>` : ''}
    </div>` : '';
  const { prev, next } = neighbours(slug);
  return `
    <article class="pv__page pv__page--${p.group}" data-slug="${slug}" style="--accent:${p.accent}">
      <p class="pv__kicker">${esc(kicker(p))}</p>
      <h2 class="pv__title" id="pv-title">${titleHTML(p.title)}</h2>
      <p class="pv__type">${esc(t(p.type))}${p.place && p.office ? ' · ' + esc(t(p.place)) : ''}</p>
      ${gal[0] ? figure(gal[0], 0, slug, { lead: true }) : ''}
      <div class="pv__intro">
        <p class="pv__summary">${esc(t(p.summary))}</p>
        ${facts ? `<dl class="pv__facts">${facts}</dl>` : ''}
      </div>
      ${p.highlight ? `<blockquote class="pv__hl"><p>${esc(t(p.highlight))}</p></blockquote>` : ''}
      ${sections ? `<div class="pv__secs">${sections}</div>` : ''}
      ${demo}
      ${steps}
      ${imgs.length ? `<div class="pv__grid">${imgs.map((g) => figure(g, idx(g), slug)).join('')}</div>` : ''}
      ${plans.length ? `<h3 class="pv__subhead">${esc(t(UI.drawings))}</h3><div class="pv__grid pv__grid--plans">${plans.map((g) => figure(g, idx(g), slug)).join('')}</div><p class="pv__note">${esc(t(UI.scaleNote))}</p>` : ''}
      <footer class="pv__foot">
        ${p.group !== 'tool' ? `<p class="pv__note">${esc(t(PROFILE.renderNote))}</p>` : ''}
        <nav class="pv__pn" aria-label="${esc(t(UI.project))}">
          <button class="pv__pncard" type="button" data-act="goto" data-slug="${prev.slug}"><span>‹ ${esc(t(UI.prevProject))}</span><strong>${esc(t(prev.title))}</strong></button>
          <button class="pv__pncard pv__pncard--next" type="button" data-act="goto" data-slug="${next.slug}"><span>${esc(t(UI.nextProject))} ›</span><strong>${esc(t(next.title))}</strong></button>
        </nav>
      </footer>
    </article>`;
}

function aboutHTML() {
  const exp = PROFILE.experience.map((e) => `<li><span class="pv__when">${esc(e.when)}</span><strong>${esc(t(e.where))}</strong><span>${esc(t(e.what))}</span></li>`).join('');
  return `
    <article class="pv__page pv__page--about">
      <p class="pv__kicker">${esc(t(UI.about))}</p>
      <h2 class="pv__title" id="pv-title"><span class="pv__t1">AHMET CAN</span> <span class="pv__t2">HASEKİZ</span></h2>
      <p class="pv__type">${esc(t(PERSON.title))} · ${esc(t(PERSON.disciplines))}</p>
      <p class="pv__summary pv__summary--lead">${esc(t(PROFILE.lead))}</p>
      <div class="pv__secs">${PROFILE.pillars.map((s) => `<section class="pv__sec"><h3>${esc(t(s.h))}</h3><p>${esc(t(s.p))}</p></section>`).join('')}</div>
      <h3 class="pv__subhead">${esc(t(UI.experience))}</h3>
      <ol class="pv__timeline">${exp}</ol>
      <dl class="pv__facts pv__facts--wide">
        <div class="pv__fact"><dt>${esc(t(UI.education))}</dt><dd>${esc(t(PROFILE.education))}</dd></div>
        <div class="pv__fact"><dt>${esc(t(UI.language))}</dt><dd>${esc(t(PROFILE.language))}</dd></div>
        <div class="pv__fact"><dt>${esc(t(UI.certificate))}</dt><dd>${esc(t(PROFILE.certificate))}</dd></div>
        <div class="pv__fact"><dt>${esc(t(UI.software))}</dt><dd>${PROFILE.tools.map(esc).join(' · ')}</dd></div>
      </dl>
      <blockquote class="pv__hl"><p><strong>${esc(t(PROFILE.next.h))}.</strong> ${esc(t(PROFILE.next.p))}</p></blockquote>
      ${contactBlock()}
    </article>`;
}

function contactBlock() {
  return `
    <div class="pv__contact">
      <a class="pv__cbtn" href="mailto:${PERSON.email}"><span>${esc(t(UI.email))}</span><strong>${PERSON.email}</strong></a>
      <a class="pv__cbtn" href="tel:${PERSON.phoneHref}"><span>${esc(t(UI.phone))}</span><strong>${PERSON.phone}</strong></a>
      <a class="pv__cbtn" href="${PERSON.pdf}" download><span>${esc(t(UI.downloadPdf))}</span><strong>PDF · 2026</strong></a>
      <button class="pv__cbtn" type="button" data-act="copy" data-copy="${PERSON.email}"><span>${esc(t(UI.copy))}</span><strong class="pv__copy-label">${esc(t(UI.email))}</strong></button>
    </div>`;
}

function contactHTML() {
  return `
    <article class="pv__page pv__page--contact">
      <p class="pv__kicker">${esc(t(UI.contact))}</p>
      <h2 class="pv__title" id="pv-title"><span class="pv__t1">${esc(t(PROFILE.next.h))}</span></h2>
      <p class="pv__summary pv__summary--lead">${esc(t(PROFILE.next.p))}</p>
      ${contactBlock()}
      <p class="pv__type">${esc(PERSON.name)} · ${esc(t(PERSON.title))} · ${esc(t(PERSON.base))} · ${PERSON.year}</p>
    </article>`;
}

function renderCurrent(keepScroll = false) {
  const y = sheet.scrollTop;
  if (state.kind === 'project') content.innerHTML = projectHTML(state.slug);
  else if (state.kind === 'about') content.innerHTML = aboutHTML();
  else content.innerHTML = contactHTML();
  root.dataset.kind = state.kind;
  if (keepScroll) sheet.scrollTop = y; else sheet.scrollTop = 0;
}

// ---------------- open / close ----------------
function hashFor(kind, slug) {
  return kind === 'project' ? `#/p/${slug}` : kind === 'about' ? '#/hakkimda' : '#/iletisim';
}

export function routeFromHash(hash = location.hash) {
  const m = hash.match(/^#\/p\/([\w-]+)/);
  if (m && getItem(m[1])) return { kind: 'project', slug: m[1] };
  if (/^#\/(hakkimda|about)/.test(hash)) return { kind: 'about' };
  if (/^#\/(iletisim|contact)/.test(hash)) return { kind: 'contact' };
  return null;
}

function show(kind, slug, opts = {}) {
  ensure();
  const prevState = state;
  if (prevState) { // zaten acik: icerigi degistir
    prevState.kind = kind; prevState.slug = slug;
    renderCurrent(); labelChrome();
    history.replaceState(history.state, '', hashFor(kind, slug));
    emit('change', { kind, slug });
    return prevState.promise;
  }
  let resolve; const promise = new Promise((r) => { resolve = r; });
  state = { kind, slug, skin: opts.skin || 'default', from: opts.from || document.activeElement, resolve, promise, backLabel: opts.backLabel };
  root.dataset.skin = state.skin;
  renderCurrent(); labelChrome();
  if (!opts.fromRoute) { history.pushState({ pv: true }, '', hashFor(kind, slug)); state.pushed = true; }
  else if (history.state?.pv) state.pushed = true; // ileri tusuyla gelindi: kapatinca geri git
  root.hidden = false;
  document.documentElement.classList.add('pv-open');
  const instant = opts.instant || reducedMotion();
  root.classList.toggle('pv--instant', !!instant);
  requestAnimationFrame(() => root.classList.add('is-on'));
  untrap = trapFocus(root);
  setTimeout(() => sheet.focus({ preventScroll: true }), instant ? 0 : 60);
  emit('open', { kind, slug });
  return promise;
}

export const openProject = (slug, opts = {}) => (getItem(slug) ? show('project', slug, opts) : Promise.resolve());
export const openAbout = (opts = {}) => show('about', null, opts);
export const openContact = (opts = {}) => show('contact', null, opts);
export const isViewerOpen = () => !!state;
export const currentSlug = () => state?.slug || null;

/** Adres cubugundaki rotayi ac (sayfa ilk yuklenince). Acildiysa true. */
export function openFromRoute(opts = {}) {
  const r = routeFromHash();
  if (!r) return false;
  if (r.kind === 'project') openProject(r.slug, { ...opts, fromRoute: true });
  else if (r.kind === 'about') openAbout({ ...opts, fromRoute: true });
  else openContact({ ...opts, fromRoute: true });
  return true;
}

export function closeViewer(reason = 'api') { close(reason); }

function close(reason = 'close') {
  if (!state) return;
  if (!lightbox.hidden) {
    closeLightbox();
    if (reason !== 'history') return; // geri tusu: isik kutusuyla birlikte sayfayi da kapat
  }
  const s = state; state = null;
  sfx.play('close');
  root.classList.remove('is-on');
  untrap?.(); untrap = null;
  const finish = () => {
    root.hidden = true;
    document.documentElement.classList.remove('pv-open');
    content.innerHTML = '';
  };
  if (root.classList.contains('pv--instant')) finish(); else setTimeout(finish, 320);
  if (reason !== 'history') {
    if (s.pushed && history.state?.pv) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
  }
  try { s.from?.focus?.({ preventScroll: true }); } catch { /* yok say */ }
  emit('close', { kind: s.kind, slug: s.slug, reason });
  // Acan eleman artik gorunmuyorsa (ör. mobil cekmecedeki baglanti) odak body'ye dusmesin.
  const a = document.activeElement;
  if (!a || a === document.body || root.contains(a)) {
    const fb = ['.chr__burger', '#scene', '#main', 'main'].map((q) => document.querySelector(q))
      .find((n) => n && n.getClientRects().length && !n.closest('[hidden],[inert]'));
    try { fb?.focus({ preventScroll: true }); } catch { /* yok say */ }
  }
  s.resolve({ reason });
}

function onPop() {
  if (!state) return;
  const r = routeFromHash();
  if (!r) close('history');
  else if (r.kind !== state.kind || r.slug !== state.slug) {
    state.kind = r.kind; state.slug = r.slug; renderCurrent(); labelChrome(); emit('change', r);
  }
}

// ---------------- lightbox ----------------
let lbIndex = 0;
function openLightbox(i) {
  const gal = galleryOf(state.slug);
  if (!gal.length) return;
  lbIndex = (i + gal.length) % gal.length;
  const g = gal[lbIndex];
  const img = lightbox.querySelector('img');
  img.src = g.url; img.alt = g.cap ? t(g.cap) : t(getItem(state.slug).title);
  img.width = g.w; img.height = g.h;
  lightbox.querySelector('figcaption').textContent = `${lbIndex + 1} / ${gal.length}${g.cap ? ' · ' + t(g.cap) : ''}`;
  lightbox.dataset.kind = g.kind;
  const multi = gal.length > 1;
  lightbox.querySelector('[data-act="lb-prev"]').hidden = !multi;
  lightbox.querySelector('[data-act="lb-next"]').hidden = !multi;
  if (lightbox.hidden) {
    lightbox.hidden = false; sfx.play('pop');
    // Odak tuzagi yalnizca isik kutusunda; arkadaki proje sayfasi erisilemez.
    sheet.inert = true;
    untrap?.(); untrap = trapFocus(lightbox);
    lightbox.querySelector('[data-act="lb-close"]').focus();
  }
}
function closeLightbox() {
  lightbox.hidden = true;
  sheet.inert = false;
  untrap?.(); untrap = state ? trapFocus(root) : null;
  const btn = content.querySelector(`[data-act="zoom"][data-i="${lbIndex}"]`);
  btn?.focus({ preventScroll: true });
}

// ---------------- olaylar ----------------
function go(slug) {
  if (!slug || !state) return;
  sfx.play('paper');
  state.slug = slug; state.kind = 'project';
  renderCurrent(); labelChrome();
  history.replaceState(history.state, '', hashFor('project', slug));
  emit('change', { kind: 'project', slug });
}

async function onClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b || !root.contains(b)) return;
  const act = b.dataset.act;
  if (act === 'close') close('button');
  else if (act === 'prev' || act === 'next') {
    const n = neighbours(state.slug); go(act === 'prev' ? n.prev.slug : n.next.slug);
  } else if (act === 'goto') go(b.dataset.slug);
  else if (act === 'zoom') openLightbox(+b.dataset.i);
  else if (act === 'lb-close') closeLightbox();
  else if (act === 'lb-prev') openLightbox(lbIndex - 1);
  else if (act === 'lb-next') openLightbox(lbIndex + 1);
  else if (act === 'copy') {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      const l = b.querySelector('.pv__copy-label'); const old = l.textContent;
      l.textContent = t(UI.copied); sfx.play('select'); setTimeout(() => { l.textContent = old; }, 1600);
    } catch { /* izin yok */ }
  }
}

function onKey(e) {
  if (!state) return;
  if (e.key === 'Escape') { e.preventDefault(); close('escape'); return; }
  if (!lightbox.hidden) {
    if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    return;
  }
  if (state.kind === 'project' && !e.target.closest('input,textarea')) {
    if (e.key === 'ArrowLeft' && e.altKey) go(neighbours(state.slug).prev.slug);
    if (e.key === 'ArrowRight' && e.altKey) go(neighbours(state.slug).next.slug);
  }
}

// Tum projeleri gruplu listeleme (liste gorunumu ve tema menuleri icin)
export function groupedItems() {
  return Object.keys(GROUPS).map((g) => ({ key: g, label: GROUPS[g], items: ALL.filter((p) => p.group === g) }));
}
export { coverOf };
export const langNow = getLang;
