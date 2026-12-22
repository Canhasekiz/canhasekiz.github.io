// Maket temasina ozgu arayuz metinleri (TR/EN).
// Taslak OmniRoute (Nemotron) ile yazildi, elle duzeltildi.

/** Maket etiketleri icin kisa adlar. Tam ad hover/odakta gorunur. */
export const SHORT = {
  valenza: { tr: 'Valenza', en: 'Valenza' },
  cark: { tr: 'ÇARK Müzesi', en: 'ÇARK Museum' },
  uygulama: { tr: 'Uygulama Projesi', en: 'Drawing Set' },
  gokcebel: { tr: 'Gökçebel', en: 'Gökçebel' },
  yalikavak: { tr: 'Yalıkavak', en: 'Yalıkavak' },
  elysium: { tr: 'Elysium', en: 'Elysium' },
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

/** Dar ekranda (telefon) tek satira sigmasi icin daha kisa adlar. Burada olmayanlar SHORT'u kullanir. */
export const SHORT_NARROW = {
  moda: { tr: 'Butik', en: 'Boutique' },
  karma: { tr: 'Karma', en: 'Mixed-Use' },
  cark: { tr: 'ÇARK', en: 'ÇARK' },
  uygulama: { tr: 'Pafta', en: 'Drawings' },
  'plan-cozumu': { tr: 'Plan', en: 'Plans' },
  'kultur-muzesi': { tr: 'Müze', en: 'Museum' },
};

export const TXT = {
  tapAgain: { tr: 'Açmak için tekrar dokun', en: 'Tap again to open' },
  clickOpen: { tr: 'Tıkla, içine gir', en: 'Click to step inside' },
  enterOpen: { tr: 'Enter: içine gir', en: 'Enter: step inside' },
  listLabel: { tr: 'Maketler', en: 'Models' },
  backLabel: { tr: 'Maket masasına dön', en: 'Back to the model table' },
  dragHint: { tr: 'Sürükle: masayı çevir', en: 'Drag to turn the table' },
  noGl: {
    tr: 'Bu cihazda 3B masa açılamadı; maketler kart olarak listelendi.',
    en: 'The 3D table could not start on this device, so the models are listed as cards.',
  },
  skip: { tr: 'Maketlere geç', en: 'Skip to the models' },
  title: { tr: 'Maket masası', en: 'Model table' },
  pageTitle: { tr: 'Maket · Ahmet Can Hasekiz', en: 'Model table · Ahmet Can Hasekiz' },
  // {p} = proje sayisi, {t} = arac sayisi (data.js'ten; maket.js doldurur)
  count: { tr: '{p} proje, {t} araç', en: '{p} projects, {t} tools' },
  intro: {
    tr: 'Ahmet Can Hasekiz’in {p} projesi ve {t} aracı, ahşap bir masada beyaz maketler olarak duruyor.',
    en: '{p} projects and {t} tools by Ahmet Can Hasekiz, laid out as white models on a wooden table.',
  },
};

/** Mini icin ek replikler (LINES.mini'ye ek). */
export const MINI_EXTRA = {
  touchHint: {
    tr: 'Bir makete dokun, seçeyim. Bir kez daha dokunursan içine gireriz.',
    en: 'Tap a model and I’ll pick it. Tap again and we’ll step inside.',
  },
  selectKeys: { tr: '{title}. Enter’a bas, içine girelim.', en: '{title}. Press Enter and we’ll step inside.' },
  tapSelected: { tr: '{title}. Bir daha dokun, içine girelim.', en: '{title}. Tap again and we’ll go in.' },
  flatIntro: {
    tr: 'Merhaba, ben Mini. Bir karta tıkla ya da dokun, projenin içine girelim.',
    en: 'Hi, I’m Mini. Click or tap a card and we’ll step inside the project.',
  },
};
