// Oyun tarzi diyalog kutusu (daktilo efekti + konusma sesleri).
// const dlg = new Dialog({ skin: 'atolye', speaker: { tr: 'Kübo', en: 'Kubo' }, pitch: 560, voice: 'round' });
// await dlg.say({ tr: 'Merhaba!', en: 'Hello!' });     // yazma bitince cozulur
// await dlg.sayAndWait(...)                              // kullanici devam deyince cozulur
// dlg.onTalk = (talking) => {...}  // maskot agzi icin; dlg.onChar = (ch) => {...}
import { t, onLang, getLang } from './i18n.js';
import { sfx } from './sound.js';
import { reducedMotion } from './util.js';

export class Dialog {
  constructor({ mount = document.body, skin = 'default', speaker = '', pitch = 520, voice = 'round', cps = 38, position = 'bottom' } = {}) {
    this.skin = skin; this.speaker = speaker; this.pitch = pitch; this.voice = voice; this.cps = cps;
    this.onTalk = null; this.onChar = null;
    this._token = 0; this._full = null; this._waiter = null; this._lastText = null;
    const root = document.createElement('div');
    root.className = `dlg dlg--${position}`;
    root.dataset.skin = skin;
    root.hidden = true;
    root.innerHTML = `
      <div class="dlg__box">
        <div class="dlg__name" aria-hidden="true"></div>
        <p class="dlg__text"></p>
        <span class="dlg__sr" role="status" aria-live="polite"></span>
        <button class="dlg__next" type="button" aria-label="Devam" hidden>▼</button>
      </div>`;
    mount.appendChild(root);
    this.root = root;
    this.nameEl = root.querySelector('.dlg__name');
    this.textEl = root.querySelector('.dlg__text');
    this.srEl = root.querySelector('.dlg__sr');
    this.nextBtn = root.querySelector('.dlg__next');
    root.querySelector('.dlg__box').addEventListener('click', () => this.advance());
    this._key = (e) => {
      if (this.root.hidden) return;
      if ((e.key === 'Enter' || e.key === ' ') && (this._waiter || this._typing) && !e.target.closest?.('button,a,input,textarea,select')) {
        e.preventDefault(); this.advance();
      }
    };
    window.addEventListener('keydown', this._key);
    this._unlang = onLang(() => { if (this._lastText && !this._typing) this._render(this._lastText, true); });
    this._applySpeaker();
  }

  setSpeaker(s) { this.speaker = s; this._applySpeaker(); }
  _applySpeaker() { const n = t(this.speaker); this.nameEl.textContent = n; this.nameEl.hidden = !n; }

  show() { this.root.hidden = false; requestAnimationFrame(() => this.root.classList.add('is-on')); }
  hide() {
    this._token++; this._typing = false; this._full = null; this._setTalking(false);
    this.root.classList.remove('is-on');
    setTimeout(() => { if (!this.root.classList.contains('is-on')) this.root.hidden = true; }, 260);
  }

  /** Yaziyi tamamla ya da bekleyen satiri gec. */
  advance() {
    if (this._typing && this._full) { this._full(); return; }
    if (this._waiter) { const w = this._waiter; this._waiter = null; this.nextBtn.hidden = true; sfx.play('click'); w(); }
  }

  _setTalking(v) { if (this._talking !== v) { this._talking = v; this.onTalk?.(v); } }

  _render(text, instant) {
    const s = t(text);
    this.textEl.textContent = instant ? s : '';
    return s;
  }

  /** Metni daktilo efektiyle yaz. Yazma bitince cozulur. */
  say(text, { speaker, instant = false } = {}) {
    if (speaker !== undefined) this.setSpeaker(speaker);
    this._lastText = text;
    this.show();
    const token = ++this._token;
    const full = t(text);
    this.srEl.textContent = full;
    this.nextBtn.hidden = true;
    if (instant || reducedMotion()) {
      this.textEl.textContent = full; this._typing = false; this._setTalking(false);
      return Promise.resolve();
    }
    this.textEl.textContent = '';
    this._typing = true; this._setTalking(true);
    return new Promise((resolve) => {
      let i = 0; let last = performance.now(); let acc = 0;
      const finish = () => {
        if (token !== this._token) return resolve();
        this.textEl.textContent = full; this._typing = false; this._full = null; this._setTalking(false); resolve();
      };
      this._full = finish;
      const step = (now) => {
        if (token !== this._token) return resolve(); // eski satir: yeni satirin _typing bayragina dokunma
        if (!this._typing) return;
        acc += (now - last) / 1000 * this.cps; last = now;
        let added = 0;
        while (acc >= 1 && i < full.length) {
          const ch = full[i++]; acc -= 1; added++;
          this.onChar?.(ch);
          if (/[\p{L}\p{N}]/u.test(ch) && i % 2 === 0) sfx.play('blip', { pitch: this.pitch, voice: this.voice });
          if (/[.,!?;:…]/.test(ch)) acc -= this.cps * 0.12; // noktalamada kisa durak
        }
        if (added) this.textEl.textContent = full.slice(0, i);
        if (i >= full.length) finish(); else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /** Yaz, sonra kullanicinin devam etmesini bekle (tik / Enter / Bosluk). */
  async sayAndWait(text, opts) {
    await this.say(text, opts);
    this.nextBtn.hidden = false;
    this.nextBtn.setAttribute('aria-label', getLang() === 'tr' ? 'Devam' : 'Continue');
    return new Promise((r) => { this._waiter = r; });
  }

  /** Sirayla birden fazla satir (her biri icin devam bekler, sonuncusu beklemez). */
  async sequence(lines, opts) {
    for (let k = 0; k < lines.length; k++) {
      if (k < lines.length - 1) await this.sayAndWait(lines[k], opts); else await this.say(lines[k], opts);
    }
  }

  destroy() { window.removeEventListener('keydown', this._key); this._unlang?.(); this.root.remove(); }
}
