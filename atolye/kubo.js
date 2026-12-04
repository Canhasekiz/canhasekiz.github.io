// Kubo maskot denetleyicisi: goz kirpma, bakis, agiz (kapi), ziplama, sarki.
import { reducedMotion } from '../shared/js/util.js';
import { isViewerOpen } from '../shared/js/viewer.js';
import { kuboSVG } from './art.js';

export class Kubo {
  constructor(btn) {
    this.el = btn;
    btn.insertAdjacentHTML('beforeend', kuboSVG());
    this.mouth = 0;
    this._decay = 0;
    this._singRaf = 0;
    this._talkTimer = 0;
    this._blinkLoop();
  }

  setMouth(v) {
    const m = Math.max(0, Math.min(1, v));
    if (Math.abs(m - this.mouth) < 0.01) return;
    this.mouth = m;
    this.el.style.setProperty('--mouth', m.toFixed(3));
  }

  /** Diyalog harf ekledikce: agiz acilip kapanir. */
  onChar(ch) {
    if (this._singRaf) return;
    if (/[aeıioöuüAEIİOÖUÜ]/.test(ch)) this.setMouth(0.55 + Math.random() * 0.45);
    else if (/[\p{L}]/u.test(ch)) this.setMouth(0.2 + Math.random() * 0.25);
    else this.setMouth(0.05);
    clearTimeout(this._talkTimer);
    this._talkTimer = setTimeout(() => this.setMouth(0), 140);
  }

  talk(on) {
    this.el.classList.toggle('is-talking', !!on);
    if (!on && !this._singRaf) { clearTimeout(this._talkTimer); this.setMouth(0); }
  }

  /** Muzikle agiz senkronu. level(): 0..1 ya da null (muziksiz yapay salinim). */
  sing(level) {
    this.stopSing();
    this.el.classList.add('is-singing');
    const t0 = performance.now();
    const step = (now) => {
      const v = level ? level() : 0.45 + 0.45 * Math.sin((now - t0) / 85);
      this.setMouth(Math.pow(v, 0.8) * 1.1);
      this._singRaf = requestAnimationFrame(step);
    };
    this._singRaf = requestAnimationFrame(step);
  }

  stopSing() {
    if (this._singRaf) cancelAnimationFrame(this._singRaf);
    this._singRaf = 0;
    this.el.classList.remove('is-singing');
    this.setMouth(0);
  }

  jump() {
    if (reducedMotion()) return;
    this.el.classList.remove('is-jump');
    void this.el.offsetWidth;
    this.el.classList.add('is-jump');
    setTimeout(() => this.el.classList.remove('is-jump'), 620);
  }

  /** Bakis: dunya koordinatinda bir noktaya bak. */
  lookAt(dx, dy) {
    const k = Math.hypot(dx, dy) || 1;
    const m = Math.min(1, k / 300);
    this.el.style.setProperty('--lx', `${((dx / k) * 4.5 * m).toFixed(2)}px`);
    this.el.style.setProperty('--ly', `${((dy / k) * 4.5 * m).toFixed(2)}px`);
  }

  blink() {
    this.el.classList.add('is-blink');
    setTimeout(() => this.el.classList.remove('is-blink'), 150);
  }

  /** Yerlesim yeniden kurulunca eski ornegi durdur (kirpma zinciri birikmesin). */
  destroy() {
    this._dead = true;
    clearTimeout(this._blinkT); clearTimeout(this._talkTimer);
    this.stopSing();
  }

  _blinkLoop() {
    const next = () => {
      if (this._dead) return;
      this._blinkT = setTimeout(() => {
        if (this._dead) return;
        // hareket azaltma: kirpma yok (yanip sonme sayilir)
        if (!document.hidden && !isViewerOpen() && !reducedMotion()) {
          this.blink();
          if (Math.random() < 0.25) setTimeout(() => this.blink(), 260);
        }
        next();
      }, 2600 + Math.random() * 3600);
    };
    next();
  }
}
