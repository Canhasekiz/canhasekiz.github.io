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
import { BRIEFS } from './briefs.js';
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
      <figure class="pv__lb-fig">
        <div class="pv__lb-stage">
          <div class="pv__lb-canvas"><img alt=""><div class="pv__lb-pins"></div></div>
          <p class="pv__lb-hint" aria-hidden="true"></p>
        </div>
        <div class="pv__lb-tools" hidden>
          <button class="pv__btn pv__lb-tool" type="button" data-act="lb-labels" aria-pressed="true"></button>
          <button class="pv__btn pv__lb-tool pv__lb-tour" type="button" data-act="lb-tour" aria-pressed="false"></button>
          <span class="pv__lb-sep" aria-hidden="true"></span>
          <button class="pv__btn pv__icon pv__lb-tool" type="button" data-act="lb-out"><span aria-hidden="true">−</span></button>
          <button class="pv__btn pv__icon pv__lb-tool" type="button" data-act="lb-in"><span aria-hidden="true">+</span></button>
          <button class="pv__btn pv__icon pv__lb-tool" type="button" data-act="lb-fit"><span aria-hidden="true">⤢</span></button>
        </div>
        <div class="pv__lb-note" hidden aria-live="polite"></div>
        <dl class="pv__lb-antet" hidden></dl>
        <figcaption id="pv-lb-cap"></figcaption>
      </figure>
      <button class="pv__btn pv__icon pv__lb-next" type="button" data-act="lb-next"><span aria-hidden="true">›</span></button>
    </div>`;
  document.body.appendChild(root);
  sheet = root.querySelector('.pv__sheet');
  content = root.querySelector('.pv__content');
  lightbox = root.querySelector('.pv__lb');
  initExplorer();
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
  labelTools();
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

// Kunye: mono, koseli parantezli numara + // ayraclar (acilista harfler karisip yerine oturur).
function kicker(p) {
  const bits = [`[${p.no}]`, t(p.type), p.office || (p.place ? t(p.place) : null), p.year].filter(Boolean);
  return bits.join(' // ').toLocaleUpperCase(getLang() === 'tr' ? 'tr-TR' : 'en-GB');
}

function figure(g, i, slug, { lead = false } = {}) {
  const cap = g.cap ? t(g.cap) : '';
  const cls = `pv__fig pv__fig--${g.kind}${g.alpha ? ' pv__fig--alpha' : ''}${lead ? ' pv__fig--lead' : ''}${g.ground != null ? ' pv__fig--sec' : ''}`;
  // Kesit: ±0.00 cizgisi gorselin ustune cizilir, zemin alti gorunur olunca netlesir.
  const sec = g.ground != null ? `
        <span class="pv__ground" aria-hidden="true" style="--gy:${g.ground * 100}%">
          <span class="pv__ground-line"></span><span class="pv__ground-tag">${esc(t(UI.ground))}</span>
          <span class="pv__ground-up">${esc(t(UI.above))} ↑</span><span class="pv__ground-dn">${esc(t(UI.below))} ↓</span>
        </span>` : '';
  const sizes = lead ? '(min-width: 1100px) 1040px, 100vw' : '(min-width: 1100px) 520px, 100vw';
  // Notlu cizim: kosede "n not · Cizimi kesfet" rozeti; tiklayinca cizim gezgini acilir.
  const n = g.pins?.length || 0;
  const badge = n ? `<span class="pv__pinbadge" aria-hidden="true"><b>${n}</b> ${esc(t(UI.notes))} · ${esc(t(UI.explore))} ↗</span>` : '';
  const label = n ? t(UI.explore) : t(UI.openImage);
  return `
    <figure class="${cls}${n ? ' pv__fig--pins' : ''}">
      <button class="pv__zoom" type="button" data-act="zoom" data-i="${i}" aria-label="${esc(label)}${cap ? ': ' + esc(cap) : ''}${n ? ` (${n} ${esc(t(UI.notes))})` : ''}">
        <img src="${g.url800}" srcset="${g.srcset}" sizes="${sizes}" width="${g.w}" height="${g.h}" alt="${esc(cap || t(getItem(slug).title))}" loading="${lead ? 'eager' : 'lazy'}" decoding="async">${sec}${badge}${g.kind === 'plan' ? `<span class="pv__plate" aria-hidden="true"><span>${esc(t(getItem(slug).title))}</span><span>${esc(t(UI.aSheet))} ${String(sheetNo(slug, i)).padStart(2, '0')}</span><span>${esc(g.scale || t(UI.nts))}</span></span>` : ''}
      </button>
      ${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}
    </figure>`;
}

// Pafta no: projenin cizimleri arasindaki sira (01'den)
const sheetNo = (slug, i) => galleryOf(slug).slice(0, i + 1).filter((g) => g.kind === 'plan').length;

// Problem -> fikir -> cozum seridi (briefs.js'de kaydi olan projelerde).
function briefHTML(slug) {
  const b = BRIEFS[slug];
  if (!b) return '';
  const cell = (k, n, lab) => `<li class="pv__brief-i pv__sec"><span class="pv__brief-k"><b>0${n}</b> ${esc(t(lab))}</span><p>${esc(t(b[k]))}</p></li>`;
  return `<ol class="pv__brief" aria-label="${esc(t(UI.briefH))}">${cell('problem', 1, UI.bProblem)}${cell('idea', 2, UI.bIdea)}${cell('solution', 3, UI.bSolution)}</ol>`;
}

function projectHTML(slug) {
  const p = getItem(slug);
  const gal = galleryOf(slug);
  const facts = (p.facts || []).map((f) => `<div class="pv__fact"><dt>${esc(t(f.k))}</dt><dd>${esc(t(f.v))}</dd></div>`).join('');
  const sections = (p.sections || []).map((s) => `<section class="pv__sec"><h3>${esc(t(s.h))}</h3><p>${esc(t(s.p))}</p></section>`).join('');
  const rest = gal.slice(1);
  const secs = rest.filter((g) => g.ground != null);
  const plans = rest.filter((g) => g.kind === 'plan' && g.ground == null);
  const imgs = rest.filter((g) => g.kind !== 'plan' && g.ground == null);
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
  // Kisa film (kayitta film alani varsa): kendiliginden oynamaz, tiklanana kadar video inmez.
  const base = `${siteRoot}img/p/${slug}/`;
  const film = p.film ? `
    <section class="pv__film">
      <video controls playsinline preload="none" width="${p.film.w}" height="${p.film.h}" poster="${esc(base)}film-poster.webp" src="${esc(base)}film.mp4" aria-label="${esc(t(p.title))}: ${esc(t(p.film.title))}"></video>
      <div class="pv__sec"><h3>${esc(t(p.film.title))}</h3><p>${esc(t(p.film.text))}</p></div>
    </section>` : '';
  const { prev, next } = neighbours(slug);
  return `
    <article class="pv__page pv__page--${p.group}" data-slug="${slug}" style="--accent:${p.accent}">
      <p class="pv__kicker pv__kicker--mono" data-scramble>${esc(kicker(p))}</p>
      <h2 class="pv__title pv__title--fit" id="pv-title">${titleHTML(p.title)}</h2>
      <p class="pv__type">${esc(t(p.type))}${p.place && p.office ? ' · ' + esc(t(p.place)) : ''}</p>
      ${gal[0] ? figure(gal[0], 0, slug, { lead: true }).replace('class="pv__zoom"', `class="pv__zoom" data-sketch="${esc(siteRoot)}img/p/${slug}/sketch.svg"`) : ''}
      <div class="pv__intro">
        <p class="pv__summary">${esc(t(p.summary))}</p>
        ${facts ? `<dl class="pv__facts">${facts}</dl>` : ''}
      </div>
      ${briefHTML(slug)}
      ${p.highlight ? `<blockquote class="pv__hl"><p>${esc(t(p.highlight))}</p></blockquote>` : ''}
      ${sections ? `<div class="pv__secs">${sections}</div>` : ''}
      ${demo}
      ${film}
      ${steps}
      ${imgs.length ? `<div class="pv__grid">${imgs.map((g) => figure(g, idx(g), slug)).join('')}</div>` : ''}
      ${secs.length ? `<section class="pv__secblock"><h3 class="pv__subhead">${esc(t(UI.secH))}</h3><p class="pv__note">${esc(t(UI.secNote))}</p>${secs.map((g) => figure(g, idx(g), slug)).join('')}</section>` : ''}
      ${plans.length ? `<h3 class="pv__subhead">${esc(t(UI.drawings))}</h3><div class="pv__grid pv__grid--plans">${plans.map((g) => figure(g, idx(g), slug)).join('')}</div><p class="pv__note">${esc(t(UI.scaleNote))}</p>` : ''}
      <footer class="pv__foot">
        ${p.group !== 'tool' ? `<p class="pv__note">${esc(t(p.renderNote || PROFILE.renderNote))}</p>` : ''}
        ${ctaHTML()}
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
      <a class="pv__cbtn" href="${esc(t(PERSON.pdf))}" download><span>${esc(t(UI.downloadPdf))}</span><strong>PDF · 2026</strong></a>
      <button class="pv__cbtn" type="button" data-act="copy" data-copy="${PERSON.email}"><span>${esc(t(UI.copy))}</span><strong class="pv__copy-label">${esc(t(UI.email))}</strong></button>
    </div>`;
}

// Sicak kapanis: tek net cagri + somut donus suresi, baglantilar '>' onekli metin.
function ctaHTML() {
  const wa = `https://wa.me/${PERSON.phoneHref.replace(/\D/g, '')}`;
  return `
    <aside class="pv__cta" style="--cta-img:url('${siteRoot}img/p/elysium/02-1600.webp')">
      <h3 class="pv__cta-h">${esc(t(UI.ctaH))}</h3>
      <p class="pv__cta-p">${esc(t(UI.ctaP))}</p>
      <p class="pv__cta-links">
        <a href="mailto:${PERSON.email}">&gt; ${esc(t(UI.email))}</a>
        <a href="${wa}" target="_blank" rel="noopener">&gt; WhatsApp</a>
        <a href="tel:${PERSON.phoneHref}">&gt; ${esc(t(UI.phone))}</a>
        <a href="${esc(t(PERSON.pdf))}" download>&gt; PDF</a>
      </p>
    </aside>`;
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
  enhance(!keepScroll);
}

// ---------------- sayfa efektleri ----------------
let fitRaf = 0, io = null;
// Dev baslik: her satir kenardan kenara sigdirilir.
function fitTitle() {
  const h = content?.querySelector('.pv__title--fit');
  if (!h) return;
  const W = h.clientWidth;
  const spans = [...h.querySelectorAll('.pv__t1, .pv__t2')];
  spans.forEach((sp) => { sp.style.fontSize = '100px'; });
  // tek boyut: en uzun satir kenardan kenara, digerleri ayni olcekte
  const widest = Math.max(1, ...spans.map((sp) => sp.scrollWidth));
  const fs = `${Math.max(32, Math.min(220, (W / widest) * 100 * 0.98))}px`;
  spans.forEach((sp) => { sp.style.fontSize = fs; });
}
const SCR = 'ABCDEFGHJKLMNOPRSTUVYZ0123456789#/[]';
function scramble(node) {
  const fin = node.textContent;
  const t0 = performance.now(), D = 700;
  const step = (now) => {
    if (!node.isConnected) return;
    const k = Math.min(1, (now - t0) / D);
    const n = Math.floor(fin.length * k);
    node.textContent = fin.slice(0, n) + [...fin.slice(n)].map((c) => (c === ' ' ? ' ' : SCR[(Math.random() * SCR.length) | 0])).join('');
    if (k < 1) requestAnimationFrame(step); else node.textContent = fin;
  };
  requestAnimationFrame(step);
}
// Lead gorsel: once eskiz cizilir (img/p/<slug>/sketch.svg, tools/build_sketch.py), sonra renk soldan saga gelir.
function sketchLead(play) {
  const z = content.querySelector('.pv__zoom[data-sketch]');
  if (!z || !play || reducedMotion()) return;
  z.classList.add('is-sk');
  fetch(z.dataset.sketch).then((r) => (r.ok ? r.text() : '')).then((txt) => {
    const svgEl = txt && new DOMParser().parseFromString(txt, 'image/svg+xml').documentElement;
    if (!svgEl || svgEl.namespaceURI !== 'http://www.w3.org/2000/svg' || !z.isConnected) { z.classList.remove('is-sk'); return; }
    const node = document.importNode(svgEl, true);
    node.classList.add('pv__sk');
    z.prepend(node);
    requestAnimationFrame(() => requestAnimationFrame(() => z.classList.add('is-drawn')));
    setTimeout(() => { if (z.isConnected) z.classList.add('is-done'); }, 2600);
  }).catch(() => z.classList.remove('is-sk'));
}
function enhance(play) {
  cancelAnimationFrame(fitRaf);
  fitRaf = requestAnimationFrame(fitTitle);
  document.fonts?.ready.then(() => { if (state) fitTitle(); });
  const k = content.querySelector('[data-scramble]');
  if (k && play && !reducedMotion()) scramble(k);
  sketchLead(play);
  io?.disconnect();
  const secs = content.querySelectorAll('.pv__fig--sec');
  if (!secs.length) return;
  if (reducedMotion() || !('IntersectionObserver' in window)) { secs.forEach((f) => f.classList.add('is-in')); return; }
  io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { root: sheet, threshold: 0.45 });
  secs.forEach((f) => io.observe(f));
}
addEventListener('resize', () => { if (state) { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitTitle); } });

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
  const drawing = g.kind === 'plan' || g.ground != null || !!g.pins;
  lightbox.dataset.kind = drawing ? 'plan' : g.kind;
  setupExplorer(g, drawing);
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
  stopTour();
  lightbox.hidden = true;
  sheet.inert = false;
  untrap?.(); untrap = state ? trapFocus(root) : null;
  const btn = content.querySelector(`[data-act="zoom"][data-i="${lbIndex}"]`);
  btn?.focus({ preventScroll: true });
}

// ---------------- cizim gezgini (isik kutusunda plan / kesit) ----------------
// Surukle-kaydir, tekerlek / iki parmakla yakinlastir, numarali notlar, etiket ac-kapa, otomatik tur, pafta anteti.
const ZMAX = 5, TOUR_MS = 3800;
const ex = { on: false, z: 1, tx: 0, ty: 0, g: null, active: -1, tour: null, labels: true, ptrs: new Map(), pinch: null, drag: null, moved: false };
let stage, canvas, pinsEl, noteEl, toolsEl, antetEl, hintEl;

function labelTools() {
  if (!lightbox) return;
  const q = (a) => lightbox.querySelector(`[data-act="${a}"]`);
  q('lb-labels').textContent = t(UI.labels);
  q('lb-tour').textContent = ex.tour ? `■ ${t(UI.stopTour)}` : `▶ ${t(UI.tour)}`;
  q('lb-out').setAttribute('aria-label', t(UI.zoomOut));
  q('lb-in').setAttribute('aria-label', t(UI.zoomIn));
  q('lb-fit').setAttribute('aria-label', t(UI.fit));
  hintEl.textContent = t(UI.dragHint);
  if (ex.on && ex.g) { renderAntet(); if (ex.active >= 0) showNote(ex.active); }
}

function initExplorer() {
  stage = lightbox.querySelector('.pv__lb-stage');
  canvas = lightbox.querySelector('.pv__lb-canvas');
  pinsEl = lightbox.querySelector('.pv__lb-pins');
  noteEl = lightbox.querySelector('.pv__lb-note');
  toolsEl = lightbox.querySelector('.pv__lb-tools');
  antetEl = lightbox.querySelector('.pv__lb-antet');
  hintEl = lightbox.querySelector('.pv__lb-hint');
  stage.addEventListener('pointerdown', onPtrDown);
  stage.addEventListener('pointermove', onPtrMove);
  stage.addEventListener('pointerup', onPtrUp);
  stage.addEventListener('pointercancel', onPtrUp);
  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('dblclick', (e) => {
    if (!ex.on || e.target.closest('.pv__pin')) return;
    stopTour();
    zoomAt(ex.z > 1.4 ? 1 : 2.2, e.clientX, e.clientY, true);
  });
  pinsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.pv__pin');
    if (!b || ex.moved) return;
    stopTour();
    const i = +b.dataset.n;
    if (ex.active === i) { hideNote(); return; }
    focusPin(i, ex.z < 1.6);
  });
}

function setupExplorer(g, drawing) {
  stopTour();
  ex.on = drawing; ex.g = g; ex.active = -1;
  lightbox.classList.toggle('pv__lb--ex', drawing);
  toolsEl.hidden = !drawing;
  antetEl.hidden = !drawing;
  hideNote();
  const pins = g.pins || [];
  pinsEl.innerHTML = pins.map((p, i) => `<button class="pv__pin" type="button" data-n="${i}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(t(UI.note))} ${i + 1}: ${esc(t(p))}"><span>${i + 1}</span></button>`).join('');
  lightbox.querySelector('[data-act="lb-tour"]').hidden = !pins.length;
  lightbox.querySelector('[data-act="lb-labels"]').hidden = !pins.length;
  pinsEl.hidden = !ex.labels;
  lightbox.querySelector('[data-act="lb-labels"]').setAttribute('aria-pressed', String(ex.labels));
  setXform(1, 0, 0, false);
  if (drawing) {
    renderAntet();
    hintEl.classList.remove('is-gone');
    clearTimeout(hintEl._t); hintEl._t = setTimeout(() => hintEl.classList.add('is-gone'), 4200);
  }
  labelTools();
}

function renderAntet() {
  const g = ex.g; const p = getItem(state.slug);
  const cells = [
    [t(UI.aSubject), t(p.title)],
    [t(UI.aDrawing), g.cap ? t(g.cap).split(' / ').pop().split('. ')[0] : '—'],
    [t(UI.aScale), g.scale || t(UI.nts)],
  ];
  if (g.pins?.length) cells.push([t(UI.notes), String(g.pins.length)]);
  antetEl.innerHTML = cells.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
}

function setXform(z, tx, ty, anim) {
  const r = canvas.getBoundingClientRect();
  const w = r.width / ex.z, h = r.height / ex.z;
  z = Math.min(ZMAX, Math.max(1, z));
  const mx = Math.max(0, (z - 1) * w / 2), my = Math.max(0, (z - 1) * h / 2);
  ex.z = z; ex.tx = Math.min(mx, Math.max(-mx, tx)); ex.ty = Math.min(my, Math.max(-my, ty));
  canvas.classList.toggle('is-anim', !!anim && !reducedMotion());
  canvas.style.setProperty('--z', ex.z);
  canvas.style.transform = `translate(${ex.tx}px, ${ex.ty}px) scale(${ex.z})`;
  stage.classList.toggle('is-zoomed', ex.z > 1.01);
}

// Ekrandaki (sx, sy) noktasi yerinde kalacak sekilde yakinlastir.
function zoomAt(z1, sx, sy, anim) {
  const r = canvas.getBoundingClientRect();
  const cx = r.left + r.width / 2 - ex.tx, cy = r.top + r.height / 2 - ex.ty;
  const ux = (sx - cx - ex.tx) / ex.z, uy = (sy - cy - ex.ty) / ex.z;
  z1 = Math.min(ZMAX, Math.max(1, z1));
  setXform(z1, sx - cx - z1 * ux, sy - cy - z1 * uy, anim);
}
function zoomBy(k) {
  const r = stage.getBoundingClientRect();
  zoomAt(ex.z * k, r.left + r.width / 2, r.top + r.height / 2, true);
}

function focusPin(i, zoom) {
  const p = ex.g?.pins?.[i];
  if (!p) return;
  const r = canvas.getBoundingClientRect();
  const w = r.width / ex.z, h = r.height / ex.z;
  const z = zoom ? Math.min(ZMAX, Math.max(2.2, ex.z)) : ex.z;
  const ux = (p.x / 100 - 0.5) * w, uy = (p.y / 100 - 0.5) * h;
  setXform(z, -z * ux, -z * uy, true);
  showNote(i);
}
function showNote(i) {
  const p = ex.g.pins[i];
  ex.active = i;
  pinsEl.querySelectorAll('.pv__pin').forEach((b) => b.classList.toggle('is-on', +b.dataset.n === i));
  noteEl.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><span>${esc(t(p))}</span>`;
  noteEl.hidden = false;
}
function hideNote() {
  ex.active = -1;
  noteEl.hidden = true;
  pinsEl.querySelectorAll('.pv__pin.is-on').forEach((b) => b.classList.remove('is-on'));
}

function startTour() {
  const n = ex.g?.pins?.length;
  if (!n) return;
  if (!ex.labels) toggleLabels(true);
  let i = 0;
  const step = () => {
    if (!ex.tour) return;
    if (i >= n) { stopTour(); hideNote(); setXform(1, 0, 0, true); return; }
    focusPin(i++, true);
    ex.tour = setTimeout(step, TOUR_MS);
  };
  ex.tour = setTimeout(step, 0);
  sfx.play('select');
  labelTools();
  lightbox.querySelector('[data-act="lb-tour"]').setAttribute('aria-pressed', 'true');
}
function stopTour() {
  if (!ex.tour) return;
  clearTimeout(ex.tour); ex.tour = null;
  if (lightbox) { labelTools(); lightbox.querySelector('[data-act="lb-tour"]').setAttribute('aria-pressed', 'false'); }
}
function toggleLabels(on = !ex.labels) {
  ex.labels = on;
  pinsEl.hidden = !on;
  if (!on) hideNote();
  lightbox.querySelector('[data-act="lb-labels"]').setAttribute('aria-pressed', String(on));
}

function onPtrDown(e) {
  if (!ex.on || e.button > 0) return;
  stopTour();
  ex.moved = false;
  if (e.target.closest('.pv__pin')) return;
  ex.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try { stage.setPointerCapture(e.pointerId); } catch { /* yok say */ }
  if (ex.ptrs.size === 1) ex.drag = { x: e.clientX, y: e.clientY, tx: ex.tx, ty: ex.ty };
  if (ex.ptrs.size === 2) {
    const [a, b] = [...ex.ptrs.values()];
    ex.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: ex.z };
    ex.drag = null;
  }
}
function onPtrMove(e) {
  if (!ex.ptrs.has(e.pointerId)) return;
  ex.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ex.pinch && ex.ptrs.size === 2) {
    const [a, b] = [...ex.ptrs.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    zoomAt(ex.pinch.z * (d / Math.max(1, ex.pinch.d)), (a.x + b.x) / 2, (a.y + b.y) / 2, false);
    ex.moved = true;
  } else if (ex.drag) {
    const dx = e.clientX - ex.drag.x, dy = e.clientY - ex.drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) ex.moved = true;
    if (ex.z > 1) setXform(ex.z, ex.drag.tx + dx, ex.drag.ty + dy, false);
  }
}
function onPtrUp(e) {
  ex.ptrs.delete(e.pointerId);
  if (ex.ptrs.size < 2) ex.pinch = null;
  if (!ex.ptrs.size) ex.drag = null;
}
function onWheel(e) {
  if (!ex.on) return;
  e.preventDefault();
  stopTour();
  zoomAt(ex.z * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY, false);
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
  else if (act === 'lb-labels') { stopTour(); toggleLabels(); }
  else if (act === 'lb-tour') { if (ex.tour) stopTour(); else startTour(); }
  else if (act === 'lb-in') { stopTour(); zoomBy(1.5); }
  else if (act === 'lb-out') { stopTour(); zoomBy(1 / 1.5); }
  else if (act === 'lb-fit') { stopTour(); setXform(1, 0, 0, true); }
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
    if (ex.on && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === '+' || e.key === '=') { stopTour(); zoomBy(1.5); }
      else if (e.key === '-' || e.key === '_') { stopTour(); zoomBy(1 / 1.5); }
      else if (e.key === '0') { stopTour(); setXform(1, 0, 0, true); }
    }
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
