// Karsilama sayfasi.
import { t, UI, applyI18n, onLang } from './i18n.js';
import { mountChrome } from './chrome.js';
import { openAbout, openContact, openFromRoute, isViewerOpen } from './viewer.js';
import { sfx } from './sound.js';
import { el, lastTheme } from './util.js';
import { mountDraw } from './draw.js';
import { mountCover } from './cover.js';
import { mountFeature } from './feature.js';
import { PERSON } from './data.js';

const DICT = {
  skipMain: { tr: 'İçeriğe geç', en: 'Skip to content' },
  role: { tr: 'MİMAR', en: 'ARCHITECT' },
  portfolio: { tr: 'PORTFOLYO 2026', en: 'PORTFOLIO 2026' },
  pickH: { tr: 'Bir deneyim seç', en: 'Pick an experience' },
  pickP: {
    tr: 'Aynı projeler, üç farklı oda. Aşağı kaydır, kalem odaları senin için çizsin. Acelen varsa hızlı bakışa geç.',
    en: 'The same projects in three different rooms. Scroll down and the pencil draws them for you. In a hurry? Use the quick view.',
  },
  dAtolye: {
    tr: 'Bodrum manzaralı çizim atölyesi. Kübo rafları gösterir; pafta kendini çizer, proje bir şarkıyla açılır.',
    en: 'A drawing studio with a view of Bodrum. Kubo shows you the shelves; the sheet draws itself and the project opens with a song.',
  },
  dKonsol: {
    tr: 'Retro bir oda. Piko kartuşu takar, CRT televizyon açılış ekranıyla projeyi başlatır.',
    en: 'A retro room. Piko plugs in the cartridge and the CRT boots the project with a title screen.',
  },
  dMaket: {
    tr: '3D maket masası. Her proje bir maket; kamera içine uçar, 1/100 ölçekli Mini rehberlik eder.',
    en: 'A 3D model table. Every project is a maquette; the camera flies inside, guided by Mini, a 1:100 figure.',
  },
  enter: { tr: 'Gir →', en: 'Enter →' },
  foot: { tr: 'Mimarlık / İç mekân / Uygulama', en: 'Architecture / Interiors / Construction' },
  lastVisit: { tr: ' · son ziyaret', en: ' · last visited' },
  credit: { tr: 'Sesler ve müzik bu site için özgün üretildi.', en: 'All sounds and music were made for this site.' },
  fxKicker: { tr: 'ÖNE ÇIKAN PROJE · 14', en: 'FEATURED PROJECT · 14' },
  cap3: { tr: '03 · Kültür Müzesi', en: '03 · Museum of Culture' },
  cap6: { tr: '06 · Restoran', en: '06 · Restaurant' },
  fxH: { tr: 'Kültür Müzesi', en: 'Museum of Culture' },
  fxP: { tr: 'Eğrisel bir örtünün altında sergi, atölye ve konferans salonu. Kaydır, yapı katmanlarına ayrılsın.', en: 'Exhibitions, workshops and a conference hall under one curved roof. Scroll and the building comes apart, layer by layer.' },
  fx1h: { tr: 'Örtü', en: 'Roof' },
  fx1p: { tr: 'Tek parça eğrisel kabuk; bütün programı aynı çatı altında toplar.', en: 'A single curved shell that gathers the whole programme under one roof.' },
  fx2h: { tr: 'Dış çeper', en: 'Outer envelope' },
  fx2p: { tr: 'Örtünün altında yapıyı saran eğrisel duvar bandı.', en: 'A curved band of wall that wraps the building beneath the roof.' },
  fx3h: { tr: 'Zemin kat', en: 'Ground floor' },
  fx3p: { tr: 'Sergi, atölye, konferans salonu ve fuaye tek akan planda.', en: 'Exhibitions, workshops, the conference hall and the foyer in one flowing plan.' },
  fxCta: { tr: 'Projeyi incele →', en: 'View the project →' },
  fxAxo: { tr: 'PATLATILMIŞ AKSONOMETRİ', en: 'EXPLODED AXONOMETRIC' },
  ctaH: UI.ctaH, ctaP: UI.ctaP, email: UI.email, phone: UI.phone,
};

mountChrome({ page: 'home', skin: 'default' });
const apply = () => {
  applyI18n(document, DICT);
  document.title = document.documentElement.lang === 'en'
    ? 'Ahmet Can Hasekiz · Architect · Portfolio 2026'
    : 'Ahmet Can Hasekiz · Mimar · Portfolyo 2026';
  // PDF baglantilari dile gore (TR / EN surumu)
  document.querySelectorAll('a[data-pdf]').forEach((a) => { a.href = t(PERSON.pdf); });
};
apply();
onLang(apply);

const BACK = { tr: 'Geri dön', en: 'Back' };
document.querySelector('[data-act="about"]').addEventListener('click', () => openAbout({ skin: 'default', backLabel: BACK }));
document.querySelector('[data-act="contact"]').addEventListener('click', () => openContact({ skin: 'default', backLabel: BACK }));
document.querySelectorAll('.st__link').forEach((a) => {
  a.addEventListener('pointerenter', () => sfx.play('hover'));
  if (a.dataset.theme === lastTheme()) a.querySelector('.exp__no').append(el('span', { 'data-i18n': 'lastVisit' }, t(DICT.lastVisit)));
});
mountCover(document.querySelector('.cover'));
mountDraw(document.querySelector('.draw'));
mountFeature(document.querySelector('.fx'), { backLabel: BACK });
openFromRoute({ skin: 'default', backLabel: BACK });
// Ileri tusu / sayfa ici #/... baglantisi: viewer kapaliyken rotayi ac.
window.addEventListener('hashchange', () => { if (!isViewerOpen()) openFromRoute({ skin: 'default', backLabel: BACK }); });
