// Ust menu: isim (ana sayfa), Hakkimda, Iletisim, Hizli bakis, Gorunum, TR|EN, ses, mobilde ☰.
//
// import { mountChrome } from '../shared/js/chrome.js';
// const chrome = mountChrome({ page: 'atolye', skin: 'atolye' });
//   page   : 'home' | 'list' | 'atolye' | 'konsol' | 'maket'  (aktif sayfa isareti)
//   skin   : Hakkimda/Iletisim acilirken kullanilacak proje sayfasi gorunumu
//   onAbout/onContact: istege bagli; verilirse varsayilan openAbout/openContact yerine cagrilir
//   bare   : true -> arka plansiz (sahnenin ustunde saydam)
// chrome.hide(true|false)   sinematik gecislerde menuyu gizle
// chrome.el                 <header> elemani
import { siteRoot } from './data.js';
import { t, UI, getLang, setLang, onLang } from './i18n.js';
import { sfx } from './sound.js';
import { el, rememberTheme } from './util.js';
import { openAbout, openContact } from './viewer.js';

export const THEMES = [
  { key: 'atolye', href: 'atolye/index.html', desc: { tr: 'Bodrum’da çizim atölyesi, Kübo ile', en: 'A drawing studio in Bodrum, with Kubo' } },
  { key: 'konsol', href: 'konsol/index.html', desc: { tr: 'Kartuşlar, CRT ve Piko', en: 'Cartridges, a CRT and Piko' } },
  { key: 'maket', href: 'maket/index.html', desc: { tr: '3D maket masası, Mini ile', en: 'A 3D model table, with Mini' } },
];
export const url = (p) => siteRoot + p;

const ICON = {
  on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

let mounted = null;

export function mountChrome({ page = 'home', skin = 'default', onAbout, onContact, bare = false, mount = document.body } = {}) {
  if (mounted) return mounted;
  if (THEMES.some((x) => x.key === page)) rememberTheme(page);

  // Cekmeceden acilirsa odagi once ☰'ye tasi: cekmece gizlenince odak body'ye dusmesin,
  // viewer kapaninca da ☰'ye donsun.
  const fromDrawer = () => { if (!drawer.hidden) btnBurger.focus({ preventScroll: true }); close(); };
  const about = () => { fromDrawer(); (onAbout || (() => openAbout({ skin })))(); };
  const contact = () => { fromDrawer(); (onContact || (() => openContact({ skin })))(); };

  const themeLinks = (cls) => THEMES.map((th) => el('li', {},
    el('a', { class: cls, href: url(th.href), 'aria-current': th.key === page ? 'page' : null, 'data-theme': th.key },
      el('strong', { 'data-i18n': th.key }, t(UI[th.key])), el('small', {}, t(th.desc)))));

  const btnAbout = el('button', { class: 'chr__link', type: 'button', on: { click: about } });
  const btnContact = el('button', { class: 'chr__link', type: 'button', on: { click: contact } });
  const lnkList = el('a', { class: 'chr__link', href: url('liste.html'), 'aria-current': page === 'list' ? 'page' : null });
  const btnThemes = el('button', { class: 'chr__link', type: 'button', 'aria-expanded': 'false', 'aria-haspopup': 'true', 'aria-controls': 'chr-pop' });
  const pop = el('ul', { class: 'chr__pop', id: 'chr-pop', hidden: true }, themeLinks(''));
  const menu = el('div', { class: 'chr__menu' }, btnThemes, pop);
  const nav = el('nav', { class: 'chr__nav' }, btnAbout, btnContact, lnkList, menu);

  const btnLang = el('button', { class: 'chr__lang', type: 'button', on: { click: () => { setLang(getLang() === 'tr' ? 'en' : 'tr'); sfx.play('click'); } } });
  const btnSound = el('button', { class: 'chr__sound', type: 'button', on: { click: () => sfx.toggle() } });
  const btnBurger = el('button', { class: 'chr__burger', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'chr-drawer' });
  const tools = el('div', { class: 'chr__tools' }, btnLang, btnSound, btnBurger);

  const brand = el('a', { class: 'chr__brand', href: url('index.html') },
    el('strong', { html: 'AHMET CAN <em>HASEKİZ</em>' }), el('span'));

  const header = el('header', { class: `chr${bare ? ' chr--bare' : ''}`, 'data-skin': skin }, brand, nav, tools);

  // mobil cekmece
  const dAbout = el('button', { class: 'chr__link', type: 'button', on: { click: about } });
  const dContact = el('button', { class: 'chr__link', type: 'button', on: { click: contact } });
  const dList = el('a', { class: 'chr__link', href: url('liste.html') });
  const dHome = el('a', { class: 'chr__link', href: url('index.html') });
  const dThemesH = el('h2');
  const drawer = el('div', { class: 'chr__drawer', id: 'chr-drawer', hidden: true, 'data-skin': skin },
    el('ul', {}, el('li', {}, dHome), el('li', {}, dAbout), el('li', {}, dContact), el('li', {}, dList)),
    dThemesH, el('ul', {}, themeLinks('chr__theme')));

  // "Icerige gec" baglantisi ilk Tab duragi kalsin: menuyu ondan sonra koy.
  const skip = mount.querySelector(':scope > a.skip');
  if (skip) skip.after(header); else mount.prepend(header);
  header.after(drawer);

  function label() {
    const L = getLang();
    brand.setAttribute('aria-label', `Ahmet Can Hasekiz · ${t(UI.home)}`);
    brand.querySelector('span').textContent = L === 'tr' ? 'Mimar' : 'Architect';
    btnAbout.textContent = dAbout.textContent = t(UI.about);
    btnContact.textContent = dContact.textContent = t(UI.contact);
    lnkList.textContent = dList.textContent = t(UI.quickView);
    dHome.textContent = t(UI.home);
    btnThemes.innerHTML = '';
    btnThemes.append(t(UI.themes), el('span', { class: 'chr__caret', 'aria-hidden': 'true' }, '▾'));
    dThemesH.textContent = t(UI.themes);
    header.querySelectorAll('[data-theme] small').forEach((s, i) => { s.textContent = t(THEMES[i % 3].desc); });
    drawer.querySelectorAll('[data-theme]').forEach((a) => {
      const th = THEMES.find((x) => x.key === a.dataset.theme);
      a.querySelector('strong').textContent = t(UI[th.key]); a.querySelector('small').textContent = t(th.desc);
    });
    nav.setAttribute('aria-label', L === 'tr' ? 'Site menüsü' : 'Site menu');
    btnLang.innerHTML = L === 'tr' ? '<b>TR</b>&nbsp;<i>EN</i>' : '<i>TR</i>&nbsp;<b>EN</b>';
    btnLang.setAttribute('aria-label', L === 'tr' ? 'Switch to English' : 'Türkçeye geç');
    btnLang.setAttribute('lang', L === 'tr' ? 'en' : 'tr');
    soundLabel();
    const open = !drawer.hidden;
    btnBurger.innerHTML = open ? ICON.x : ICON.menu;
    btnBurger.setAttribute('aria-label', open ? t(UI.close) : (L === 'tr' ? 'Menü' : 'Menu'));
  }
  function soundLabel() {
    const on = sfx.enabled;
    btnSound.innerHTML = on ? ICON.on : ICON.off;
    btnSound.setAttribute('aria-label', t(on ? UI.soundOn : UI.soundOff));
    btnSound.setAttribute('aria-pressed', on ? 'false' : 'true');
    btnSound.title = t(on ? UI.soundOn : UI.soundOff);
  }

  function setPop(open) {
    pop.hidden = !open; btnThemes.setAttribute('aria-expanded', String(open));
    if (open) pop.querySelector('a')?.focus();
  }
  function setDrawer(open) {
    drawer.hidden = !open; btnBurger.setAttribute('aria-expanded', String(open));
    label();
    if (open) drawer.querySelector('a,button')?.focus();
  }
  function close() { setPop(false); setDrawer(false); }

  btnThemes.addEventListener('click', () => { setPop(pop.hidden); sfx.play('click'); });
  btnBurger.addEventListener('click', () => { setDrawer(drawer.hidden); sfx.play('click'); });
  pop.addEventListener('keydown', (e) => {
    const items = [...pop.querySelectorAll('a')]; const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!pop.hidden) { setPop(false); btnThemes.focus(); }
    if (!drawer.hidden) { setDrawer(false); btnBurger.focus(); }
  });
  // Tab ile disari cikilinca acilir menu / cekmece kapanir (arkadaki sahneyi ortmesin).
  const leaving = (e, ...keep) => e.relatedTarget && !keep.some((n) => n.contains(e.relatedTarget));
  menu.addEventListener('focusout', (e) => { if (!pop.hidden && leaving(e, menu)) setPop(false); });
  const onDrawerOut = (e) => { if (!drawer.hidden && leaving(e, drawer, btnBurger)) setDrawer(false); };
  drawer.addEventListener('focusout', onDrawerOut);
  btnBurger.addEventListener('focusout', onDrawerOut);
  document.addEventListener('pointerdown', (e) => {
    if (!pop.hidden && !menu.contains(e.target)) setPop(false);
    if (!drawer.hidden && !drawer.contains(e.target) && !btnBurger.contains(e.target)) setDrawer(false);
  });
  matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) setDrawer(false); });

  sfx.onChange(soundLabel);
  onLang(label);
  label();

  mounted = {
    el: header,
    drawer,
    hide(v = true) { header.classList.toggle('is-hidden', !!v); if (v) close(); },
    close,
  };
  return mounted;
}

/** Kucuk bildirim. */
export function toast(msg, ms = 2200) {
  let n = document.querySelector('.toast');
  if (!n) { n = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(n); }
  n.textContent = t(msg);
  n.classList.add('is-on');
  clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove('is-on'), ms);
}
