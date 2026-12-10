// Hizli bakis: gruplu proje izgarasi.
import { ALL, GROUPS, coverOf } from './data.js';
import { t, UI, applyI18n, onLang } from './i18n.js';
import { mountChrome } from './chrome.js';
import { openProject, openFromRoute, onViewer, isViewerOpen } from './viewer.js';
import { el } from './util.js';

const DICT = {
  skipMain: { tr: 'İçeriğe geç', en: 'Skip to content' },
  listP: { tr: 'Tüm projeler tek sayfada. Bir karta tıkla, proje sayfası açılır.', en: 'Every project on one page. Click a card to open the project.' },
};
const BACK = { tr: 'Listeye dön', en: 'Back to list' };
const filtersEl = document.querySelector('.list__filters');
const groupsEl = document.querySelector('.list__groups');
let filter = 'all';

mountChrome({ page: 'list', skin: 'default' });

function card(p) {
  const c = coverOf(p.slug);
  const img = c
    ? el('span', { class: 'card__img' },
      el('img', { src: c.url800, srcset: c.srcset, sizes: '(min-width: 1200px) 400px, (min-width: 640px) 45vw, 100vw', width: c.w, height: c.h, alt: '', loading: 'lazy', decoding: 'async' }),
      el('span', { class: 'card__no' }, p.no))
    // Araclar: img/tools/<slug>.svg kapak (arac ne uretiyor, onun kucuk bir resmi)
    : el('span', { class: 'card__img card__img--tool', 'aria-hidden': 'true' },
      el('img', { src: `img/tools/${p.slug}.svg`, width: 400, height: 300, alt: '', loading: 'lazy', decoding: 'async' }),
      el('span', { class: 'card__no' }, p.no));
  const meta = [t(p.type), p.year].filter(Boolean).join(' · ');
  return el('li', {}, el('button', {
    class: 'card', type: 'button', style: { '--c': p.accent }, 'data-slug': p.slug,
    on: { click: (e) => openProject(p.slug, { skin: 'default', from: e.currentTarget, backLabel: BACK }) },
  }, img, el('span', { class: 'card__t' }, t(p.title)), el('span', { class: 'card__m' }, meta)));
}

function render() {
  applyI18n(document, DICT);
  document.title = `${t(UI.quickView)} · Ahmet Can Hasekiz`;
  filtersEl.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Filter' : 'Filtre');
  filtersEl.replaceChildren(...[['all', UI.all], ...Object.entries(GROUPS)].map(([k, label]) => el('button', {
    class: 'chip', type: 'button', 'aria-pressed': String(filter === k),
    on: { click: () => { filter = k; render(); } },
  }, t(label))));
  groupsEl.replaceChildren(...Object.entries(GROUPS)
    .filter(([g]) => filter === 'all' || filter === g)
    .map(([g, label]) => {
      const items = ALL.filter((p) => p.group === g);
      return el('section', { class: 'list__group', 'aria-label': t(label) },
        el('h2', { class: 'list__gh' }, t(label), el('small', {}, String(items.length))),
        el('ul', { class: 'list__grid', role: 'list' }, items.map(card)));
    }));
}
render();
onLang(render);
onViewer('close', ({ slug }) => { if (slug) groupsEl.querySelector(`[data-slug="${slug}"]`)?.focus({ preventScroll: false }); });
openFromRoute({ skin: 'default', backLabel: BACK });
// Ileri tusu / sayfa ici #/p/... baglantisi: viewer kapaliyken rotayi ac.
window.addEventListener('hashchange', () => { if (!isViewerOpen()) openFromRoute({ skin: 'default', backLabel: BACK }); });
