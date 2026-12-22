// Konsol temasinin kendi arayuz metinleri (TR/EN).
// Kisa adlar ve ek Piko satirlari icin taslak OmniRoute'ta yazildi, elle duzeltildi.
import { t, getLang } from '../shared/js/i18n.js';
import { ALL } from '../shared/js/data.js';

const N_PROJ = ALL.filter((p) => p.group !== 'tool').length;
const N_TOOL = ALL.length - N_PROJ;

/** Kartus etiketindeki kisa adlar. Tam ad hover/odakta TV ekraninda gorunur. */
export const SHORT = {
  valenza: { tr: 'Valenza', en: 'Valenza' },
  cark: { tr: 'ÇARK Müzesi', en: 'ÇARK Museum' },
  uygulama: { tr: 'Uygulama Projesi', en: 'Drawing Set' },
  gokcebel: { tr: 'Gökçebel', en: 'Gökçebel' },
  yalikavak: { tr: 'Yalıkavak', en: 'Yalıkavak' },
  elysium: { tr: 'Elysium Spa', en: 'Elysium Spa' },
  puppetry: { tr: 'Puppetry', en: 'Puppetry' },
  restoran: { tr: 'Restoran', en: 'Restaurant' },
  cepmex: { tr: 'Cepmex', en: 'Cepmex' },
  moda: { tr: 'Moda Butik', en: 'Boutique' },
  karma: { tr: 'Karma Kullanım', en: 'Mixed-Use' },
  'plan-cozumu': { tr: 'Plan Çözümü', en: 'Plan Studies' },
  ramsey: { tr: 'Ramsey', en: 'Ramsey' },
  'kultur-muzesi': { tr: 'Kültür Müzesi', en: 'Museum' },
  'konut-rezidans': { tr: 'Konut', en: 'Housing' },
  lojistik: { tr: 'Lojistik', en: 'Logistics' },
  'is-plani': { tr: 'İş Planı', en: 'Work Plan' },
  'arsa-video': { tr: 'Arsa Videosu', en: 'Plot Video' },
};

/** Kartus harfi: veri harfi Turkce addan gelir; Ingilizcede kisa adin ilk harfi (Museum -> M).
    Isaretler (₺ ▶ ⌗) oldugu gibi kalir. */
export function monoOf(p) {
  if (getLang() !== 'en' || !/^[A-Z]$/.test(p.mono)) return p.mono;
  const c = t(SHORT[p.slug] || p.title).trim().charAt(0).toLocaleUpperCase('en');
  return /^[A-Z]$/.test(c) ? c : p.mono;
}

export const TXT = {
  title: { tr: 'Konsol · Ahmet Can Hasekiz', en: 'Console · Ahmet Can Hasekiz' },
  skip: { tr: 'Kartuşlara geç', en: 'Skip to the cartridges' },
  h1: { tr: 'Konsol: Ahmet Can Hasekiz’in projeleri', en: 'Console: projects by Ahmet Can Hasekiz' },
  sceneLabel: { tr: 'Oturma odası: kartuşlar, konsol ve televizyon', en: 'Living room: cartridges, console and TV' },
  shelf: { tr: 'Seçilmiş işler', en: 'Selected work' },
  academic: { tr: 'Akademik', en: 'Academic' },
  tools: { tr: 'Araçlar', en: 'Tools' },
  backLabel: { tr: 'Odaya dön', en: 'Back to the room' },
  pikoBtn: { tr: 'Piko ile konuş', en: 'Talk to Piko' },
  // TV ekrani
  tvTop: { tr: 'AHMET CAN HASEKİZ', en: 'AHMET CAN HASEKİZ' },
  tvBig: { tr: 'PORTFOLYO', en: 'PORTFOLIO' },
  // sayilar veriden: 16 proje · 2 arac
  tvSub: { tr: `${N_PROJ} proje · ${N_TOOL} araç`, en: `${N_PROJ} projects · ${N_TOOL} tools` },
  hint: { tr: 'Bir kartuş seç', en: 'Pick a cartridge' },
  hintTouch: { tr: 'Bir kartuşa dokun', en: 'Tap a cartridge' },
  press: { tr: 'BAŞLA', en: 'PRESS START' },
  tool: { tr: 'ARAÇ', en: 'TOOL' },
  channel: { tr: 'KANAL 3', en: 'CHANNEL 3' },
  // Dokunmatikte giris satiri 3 (klavye talimati yerine)
  introTouch: { tr: 'Bir kartuşa dokun, gerisi bende!', en: 'Tap a cartridge, I’ll do the rest!' },
  // Piko ek satirlari
  hoverAcademic: { tr: 'Bu kutuda okul yıllarının projeleri var.', en: 'This box holds his projects from university.' },
  hoverTools: { tr: 'Bu kutuda proje için geliştirdiği araçlar var.', en: 'This box holds the tools he built for projects.' },
  pikoPoke: [
    { tr: 'Gıdıklanıyorum! Bir kartuş versene.', en: 'That tickles! Hand me a cartridge instead.' },
    { tr: 'Yuvam boş. Bir kartuş takalım mı?', en: 'My slot is empty. Shall we plug one in?' },
    { tr: 'Kablom televizyona bağlı, ben hazırım.', en: 'My cable is plugged into the TV. I’m ready.' },
  ],
};
