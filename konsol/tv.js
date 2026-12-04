// CRT ekran denetcisi: bekleme (attract), onizleme, acilis ekrani, acma/kapama efektleri.
import { getItem, coverOf, GROUPS } from '../shared/js/data.js';
import { t, getLang } from '../shared/js/i18n.js';
import { el, reducedMotion } from '../shared/js/util.js';
import { TV_SVG } from './art.js';
import { TXT, monoOf } from './text.js';

const PIX_W = 72; const PIX_H = 54;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const pixCache = new Map(); // slug -> Promise<ImageData|null>

/** Kapak gorselini kucuk, sinirli paletli piksel goruntusune cevir (bir kez). */
function pixelCover(slug) {
  if (pixCache.has(slug)) return pixCache.get(slug);
  const cov = coverOf(slug);
  const p = !cov ? Promise.resolve(null) : new Promise((res) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = PIX_W; c.height = PIX_H;
        const g = c.getContext('2d', { willReadFrequently: true });
        const r = Math.max(PIX_W / img.naturalWidth, PIX_H / img.naturalHeight);
        const w = img.naturalWidth * r; const h = img.naturalHeight * r;
        g.drawImage(img, (PIX_W - w) / 2, (PIX_H - h) / 2, w, h);
        const d = g.getImageData(0, 0, PIX_W, PIX_H);
        const a = d.data; const lv = 5; const step = 255 / (lv - 1);
        for (let y = 0; y < PIX_H; y++) {
          for (let x = 0; x < PIX_W; x++) {
            const i = (y * PIX_W + x) * 4; const th = (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * step;
            for (let k = 0; k < 3; k++) a[i + k] = Math.max(0, Math.min(255, Math.round((a[i + k] + th) / step) * step));
          }
        }
        res(d);
      } catch { res(null); }
    };
    img.onerror = () => res(null);
    img.src = cov.url800;
  });
  pixCache.set(slug, p);
  return p;
}

const CITY = `<svg viewBox="0 0 96 16" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#173628" d="M0 16V9h6V6h5v4h4V3h7v6h5V7h6v3h5V4h3V2h4v2h3v8h5V8h7v4h4V5h6v5h5V7h5v3h5V9h6v7z"/>
  <g fill="#F2C46A"><rect x="17" y="5" width="1" height="1"/><rect x="19" y="8" width="1" height="1"/><rect x="43" y="6" width="1" height="1"/>
  <rect x="45" y="10" width="1" height="1"/><rect x="62" y="7" width="1" height="1"/><rect x="74" y="9" width="1" height="1"/><rect x="8" y="10" width="1" height="1"/></g>
  <rect y="15" width="96" height="1" fill="#C34F2A"/></svg>`;

export class TV {
  constructor() {
    this.el = el('div', { class: 'tv at', 'aria-hidden': 'true' });
    this.el.innerHTML = `${TV_SVG}
      <div class="scr" data-mode="off">
        <div class="scr__inner">
          <div class="scr__layer scr--attract">
            <p class="scr__top"></p><p class="scr__big"></p><p class="scr__sub"></p><p class="scr__hint"></p>
            <div class="scr__city">${CITY}</div>
          </div>
          <div class="scr__layer scr--preview">
            <canvas class="scr__pix" width="${PIX_W}" height="${PIX_H}"></canvas>
            <div class="scr__mono"></div>
            <div class="scr__cap"><span></span><strong></strong><small></small></div>
          </div>
          <div class="scr__layer scr--title">
            <canvas class="scr__pix" width="${PIX_W}" height="${PIX_H}"></canvas>
            <div class="scr__tbar"></div>
            <p class="scr__tno"></p><h3 class="scr__tname"></h3><p class="scr__ttype"></p><p class="scr__press"></p>
          </div>
        </div>
        <div class="scr__fx"></div>
        <div class="scr__power"><div class="scr__line"></div></div>
      </div>`;
    // Tam ekran acilis ekrani: kamera yaklasirken TV camindan buyur (keskin metin, ucuz raster)
    this.full = el('div', { class: 'tvfull', 'aria-hidden': 'true', hidden: true });
    // Yalnizca transform/opacity animasyonu (clip-path her karede ana is parcaciginda boyar):
    // ekran TV camindan buyur, arka zemin ve vinyet ayri katmanlarda solarak gelir.
    this.full.innerHTML = `<div class="tvfull__bg"></div><div class="scr scr--full" data-mode="title"><div class="scr__inner">
          <div class="scr__layer scr--title">
            <canvas class="scr__pix" width="${PIX_W}" height="${PIX_H}"></canvas>
            <div class="scr__tbar"></div>
            <p class="scr__tno"></p><h3 class="scr__tname"></h3><p class="scr__ttype"></p><p class="scr__press"></p>
          </div>
        </div><div class="scr__fx"></div></div><div class="tvfull__vig"></div>`;
    this.fullBg = [this.full.querySelector('.tvfull__bg'), this.full.querySelector('.tvfull__vig')];
    this.fullScr = this.full.querySelector('.scr');
    this.scr = this.el.querySelector('.scr');
    this.inner = this.el.querySelector('.scr__inner');
    this.power = this.el.querySelector('.scr__power');
    this.line = this.el.querySelector('.scr__line');
    this.anims = new Set();
    this.mode = 'off';
    this.slug = null;
    this.touch = false;
  }

  get screen() { return this.scr; }

  setMode(m) { this.mode = m; this.scr.dataset.mode = m; this.el.classList.toggle('is-on', m !== 'off'); }

  /** Dil degisince ya da ilk kurulumda metinleri yaz. */
  render() {
    const q = (s) => this.el.querySelector(s);
    q('.scr__top').textContent = t(TXT.tvTop);
    q('.scr__big').textContent = t(TXT.tvBig);
    q('.scr__sub').textContent = t(TXT.tvSub);
    q('.scr__hint').textContent = t(this.touch ? TXT.hintTouch : TXT.hint);
    q('.tv__ch').textContent = t(TXT.channel);
    if (this.slug) { this._fillPreview(this.slug); this._fillTitle(this.slug); }
  }

  _meta(p) {
    const grp = p.group === 'tool' ? t(TXT.tool) : t(GROUPS[p.group]).toLocaleUpperCase(getLang());
    return { no: p.no, grp, year: p.year || '' };
  }

  async _paint(canvas, slug) {
    const g = canvas.getContext('2d');
    g.clearRect(0, 0, PIX_W, PIX_H);
    const d = await pixelCover(slug);
    if (d && this.slug === slug) g.putImageData(d, 0, 0);
  }

  _fillPreview(slug) {
    const p = getItem(slug); const m = this._meta(p);
    const L = this.el.querySelector('.scr--preview');
    L.style.setProperty('--acc', p.accent);
    L.querySelector('span').textContent = `${m.no} · ${m.grp}`;
    L.querySelector('strong').textContent = t(p.title);
    L.querySelector('.scr__cap').classList.toggle('is-long', t(p.title).length > 22);
    L.querySelector('small').textContent = [t(p.type), m.year].filter(Boolean).join(' · ');
    const hasCover = !!coverOf(slug);
    L.querySelector('.scr__mono').textContent = hasCover ? '' : monoOf(p);
    const cv = L.querySelector('canvas'); cv.hidden = !hasCover;
    if (hasCover) this._paint(cv, slug);
  }

  _fillTitle(slug) {
    [this.el, this.full].forEach((root) => this._fillTitleIn(root, slug));
  }

  _fillTitleIn(root, slug) {
    const p = getItem(slug); const m = this._meta(p);
    const L = root.querySelector('.scr--title');
    L.style.setProperty('--acc', p.accent);
    L.querySelector('.scr__tno').textContent = [`No.${m.no}`, m.year].filter(Boolean).join(' · ');
    const name = t(p.title);
    const len = name.length;
    L.style.setProperty('--tsize', len > 26 ? '9.4cqmin' : len > 15 ? '11.2cqmin' : '14cqmin');
    L.querySelector('.scr__tname').textContent = name.toLocaleUpperCase(getLang());
    L.querySelector('.scr__ttype').textContent = t(p.type);
    L.querySelector('.scr__press').textContent = t(TXT.press);
    const cv = L.querySelector('canvas'); cv.hidden = !coverOf(slug);
    if (!cv.hidden) this._paint(cv, slug);
  }

  /** Kartus uzerine gelince: kapak onizlemesi. null -> bekleme ekrani. */
  preview(slug) {
    if (this.mode === 'off' || this.mode === 'title') return;
    if (!slug) { this.slug = null; this.setMode('attract'); return; }
    this.slug = slug; this._fillPreview(slug); this.setMode('preview');
  }

  title(slug) { this.slug = slug; this._fillTitle(slug); }

  /** Acilis ekranini TV camindan tum ekrana buyut. */
  expand(dur = 760) {
    const r = this.scr.getBoundingClientRect();
    const W = window.innerWidth; const H = window.innerHeight;
    // genis ekranda TV oraninda, dikey telefonda dik bir "guvenli kutu"
    const A = W / H < 0.85 ? 0.74 : r.width / r.height;
    let sw = W; let sh = W / A;
    if (sh > H) { sh = H; sw = H * A; }
    const sx = (W - sw) / 2; const sy = (H - sh) / 2;
    Object.assign(this.fullScr.style, { left: `${sx}px`, top: `${sy}px`, width: `${sw}px`, height: `${sh}px` });
    this.full.hidden = false;
    // camin icine sigan en buyuk olcek: oranlar farkliysa (dikey telefon) ekran camin ortasindan buyur
    const s0 = Math.min(r.width / sw, r.height / sh);
    const tx = r.left + r.width / 2 - sx - s0 * sw / 2;
    const ty = r.top + r.height / 2 - sy - s0 * sh / 2;
    const o = { duration: dur, easing: 'cubic-bezier(.6, 0, .3, 1)', fill: 'forwards' };
    const a1 = this.fullScr.animate([
      { transform: `translate(${tx}px, ${ty}px) scale(${s0})`, opacity: 0 },
      { opacity: 1, offset: 0.28 },
      { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
    ], o);
    this.anims.add(a1);
    this.fullBg.forEach((n) => this._run(n, [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: dur, easing: 'ease-in' }));
    // TV icindeki ekran solmaz: buyuyen ekran onu zaten orter; solma animasyonu sahne katmani icinde
    // ayri katman acar ve kamera olcegi degistikce her karede yeniden rasterlenir.
    return a1.finished.then(() => { this.anims.delete(a1); }, () => { this.anims.delete(a1); });
  }

  collapse() {
    this.full.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    this.inner.getAnimations().forEach((a) => a.cancel());
    this.full.hidden = true;
  }

  _run(node, frames, opts) {
    const a = node.animate(frames, { fill: 'forwards', ...opts });
    this.anims.add(a);
    return a.finished.then(() => { this.anims.delete(a); }, () => { this.anims.delete(a); });
  }

  /** Tum efektleri bitir (atlama). */
  finish() { [...this.anims].forEach((a) => { try { a.finish(); } catch { /* yok */ } }); }

  _clear() {
    [...this.anims].forEach((a) => { try { a.cancel(); } catch { /* yok */ } });
    this.anims.clear();
    this.power.getAnimations().forEach((a) => a.cancel());
    this.line.getAnimations().forEach((a) => a.cancel());
    this.inner.getAnimations().forEach((a) => a.cancel());
  }

  /** Beyaz cizgi -> goruntu. mode: acilacak ekran. */
  async powerOn(mode, dur = 480) {
    this._clear();
    this.setMode(mode);
    if (reducedMotion() || dur <= 0) return;
    const o = { duration: dur, easing: 'linear' };
    await Promise.all([
      this._run(this.power, [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], o),
      this._run(this.line, [
        { opacity: 1, transform: 'scale(0, .015)' },
        { opacity: 1, transform: 'scale(1, .015)', offset: 0.34 },
        { opacity: 0.95, transform: 'scale(1, 1)', offset: 0.62 },
        { opacity: 0, transform: 'scale(1, 1)' },
      ], o),
    ]);
  }

  /** Goruntu -> cizgi -> nokta -> karanlik. */
  async powerOff(dur = 320) {
    this._clear();
    if (reducedMotion() || dur <= 0) { this.setMode('off'); return; }
    await this._run(this.inner, [
      { transform: 'scale(1, 1)', filter: 'brightness(1)' },
      { transform: 'scale(1, .012)', filter: 'brightness(3)', offset: 0.55 },
      { transform: 'scale(0, .012)', filter: 'brightness(3)' },
    ], { duration: dur, easing: 'ease-in' });
    this.setMode('off');
    this.inner.getAnimations().forEach((a) => a.cancel());
  }
}
