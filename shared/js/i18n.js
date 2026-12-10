// Dil durumu (tr | en). Tercih localStorage'da saklanir; ilk ziyarette tarayici dili.
const KEY = 'ach.lang';
const subs = new Set();

function initial() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'tr' || q === 'en') return q;
    const saved = localStorage.getItem(KEY);
    if (saved === 'tr' || saved === 'en') return saved;
  } catch { /* gizli mod vb. */ }
  return (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

let current = initial();
document.documentElement.lang = current;

export const getLang = () => current;

/** Metin secici: string ise aynen, {tr,en} ise gecerli dil. */
export function t(v) {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  return v[current] ?? v.tr ?? v.en ?? '';
}

export function setLang(lang) {
  if (lang !== 'tr' && lang !== 'en') return;
  if (lang === current) return;
  current = lang;
  document.documentElement.lang = lang;
  try { localStorage.setItem(KEY, lang); } catch { /* yok say */ }
  applyI18n(document);
  subs.forEach((fn) => { try { fn(lang); } catch (e) { console.error(e); } });
}
export const toggleLang = () => setLang(current === 'tr' ? 'en' : 'tr');

/** Dil degisince cagrilir. Abonelikten cikmak icin donen fonksiyonu cagir. */
export function onLang(fn) { subs.add(fn); return () => subs.delete(fn); }

/** Ortak arayuz metinleri. Temalar kendi metinlerini kendi dosyalarinda tutar. */
export const UI = {
  skip: { tr: 'Atla', en: 'Skip' },
  close: { tr: 'Kapat', en: 'Close' },
  back: { tr: 'Geri dön', en: 'Back' },
  backToRoom: { tr: 'Odaya dön', en: 'Back to the room' },
  next: { tr: 'Sonraki', en: 'Next' },
  prev: { tr: 'Önceki', en: 'Previous' },
  nextProject: { tr: 'Sonraki proje', en: 'Next project' },
  prevProject: { tr: 'Önceki proje', en: 'Previous project' },
  soundOn: { tr: 'Sesi kapat', en: 'Mute sound' },
  soundOff: { tr: 'Sesi aç', en: 'Turn sound on' },
  lang: { tr: 'Dil', en: 'Language' },
  themes: { tr: 'Deneyim', en: 'Experience' },
  quickView: { tr: 'Hızlı bakış', en: 'Quick view' },
  about: { tr: 'Hakkımda', en: 'About' },
  contact: { tr: 'İletişim', en: 'Contact' },
  downloadPdf: { tr: 'PDF portfolyo', en: 'PDF portfolio' },
  email: { tr: 'E-posta', en: 'Email' },
  phone: { tr: 'Telefon', en: 'Phone' },
  copy: { tr: 'Kopyala', en: 'Copy' },
  copied: { tr: 'Kopyalandı', en: 'Copied' },
  gallery: { tr: 'Görseller', en: 'Images' },
  drawings: { tr: 'Çizimler', en: 'Drawings' },
  briefH: { tr: 'Problem, fikir, çözüm', en: 'Problem, idea, solution' },
  bProblem: { tr: 'Problem', en: 'Problem' },
  bIdea: { tr: 'Fikir', en: 'Idea' },
  bSolution: { tr: 'Çözüm', en: 'Solution' },
  aSheet: { tr: 'Pafta', en: 'Sheet' },
  ctaH: { tr: 'Projenizi konuşalım.', en: "Let's talk about your project." },
  ctaP: { tr: 'Kısa bir mesaj yeter; 24 saat içinde dönüş yaparım.', en: 'A short message is enough. I reply within 24 hours.' },
  secH: { tr: 'Kesit', en: 'Section' },
  secNote: { tr: 'Toprağın altında kalan kısım da tasarımın parçası.', en: 'The part below ground is part of the design too.' },
  ground: { tr: '± 0.00 ZEMİN', en: '± 0.00 GROUND' },
  above: { tr: 'ZEMİN ÜSTÜ', en: 'ABOVE GROUND' },
  below: { tr: 'ZEMİN ALTI', en: 'BELOW GROUND' },
  openImage: { tr: 'Görseli büyüt', en: 'Enlarge image' },
  imageOf: { tr: 'Görsel', en: 'Image' },
  project: { tr: 'Proje', en: 'Project' },
  experience: { tr: 'Mesleki deneyim', en: 'Experience' },
  education: { tr: 'Eğitim', en: 'Education' },
  language: { tr: 'Dil', en: 'Language' },
  certificate: { tr: 'Sertifika', en: 'Certificate' },
  software: { tr: 'Üretim araçları', en: 'Software' },
  howItWorks: { tr: 'Nasıl çalışıyor', en: 'How it works' },
  output: { tr: 'Çıktı', en: 'Output' },
  all: { tr: 'Tümü', en: 'All' },
  loading: { tr: 'Yükleniyor…', en: 'Loading…' },
  atolye: { tr: 'Atölye', en: 'Studio' },
  konsol: { tr: 'Konsol', en: 'Console' },
  maket: { tr: 'Maket', en: 'Model table' },
  home: { tr: 'Ana sayfa', en: 'Home' },
  scaleNote: { tr: 'Çizimler sayfaya göre ölçeklendirilmiştir.', en: 'Drawings are scaled to fit the page.' },
  explore: { tr: 'Çizimi keşfet', en: 'Explore the drawing' },
  notes: { tr: 'not', en: 'notes' },
  labels: { tr: 'Etiketler', en: 'Labels' },
  tour: { tr: 'Tur', en: 'Tour' },
  stopTour: { tr: 'Turu durdur', en: 'Stop tour' },
  zoomIn: { tr: 'Yakınlaştır', en: 'Zoom in' },
  zoomOut: { tr: 'Uzaklaştır', en: 'Zoom out' },
  fit: { tr: 'Sığdır', en: 'Fit' },
  dragHint: { tr: 'Sürükle: kaydır · Tekerlek ya da iki parmak: yakınlaştır · Numaraya tıkla: notu oku', en: 'Drag to pan · Scroll or pinch to zoom · Click a number to read the note' },
  aSubject: { tr: 'Proje', en: 'Project' },
  aDrawing: { tr: 'Çizim', en: 'Drawing' },
  aScale: { tr: 'Ölçek', en: 'Scale' },
  nts: { tr: 'Ölçeksiz', en: 'Not to scale' },
  note: { tr: 'Not', en: 'Note' },
};

/**
 * data-i18n="anahtar" -> textContent, data-i18n-attr="aria-label:anahtar;title:anahtar2" -> nitelik.
 * Anahtar UI icinde aranir; yoksa ek sozluk (dict) parametresine bakilir.
 */
export function applyI18n(root = document, dict = {}) {
  const look = (k) => UI[k] ?? dict[k];
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = look(el.dataset.i18n);
    if (v) el.textContent = t(v);
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      const v = look(key);
      if (attr && v) el.setAttribute(attr, t(v));
    });
  });
}
