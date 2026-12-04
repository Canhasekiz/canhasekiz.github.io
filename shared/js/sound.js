// Kodla sentezlenen ses efektleri (Web Audio API). Hicbir ses dosyasi gerekmez.
// Kullanim:  import { sfx } from '../shared/js/sound.js';
//            sfx.setPack('paper' | 'chip' | 'soft');  sfx.play('click');  sfx.ambient('sea');
// Tarayici kurali geregi ses ilk kullanici etkilesiminden sonra baslar (otomatik kilit acma).
const KEY = 'ach.sound';

class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.ambBus = null;
    this.pack = 'paper';
    this._noise = null;
    this._amb = null;
    this._subs = new Set();
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch { /* yok say */ }
    this.muted = saved === 'off';
    const unlock = () => this.unlock();
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  }

  /** AudioContext'i olustur/surdur. Kullanici etkilesimi icinde cagrilmali. */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC({ latencyHint: 'interactive' });
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 3;
      this.master.connect(comp).connect(this.ctx.destination);
      this.sfxBus = this._bus(0.8);
      this.musicBus = this._bus(0.9);
      this.ambBus = this._bus(0.5);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  _bus(v) { const g = this.ctx.createGain(); g.gain.value = v; g.connect(this.master); return g; }

  get ready() { return !!this.ctx && this.ctx.state === 'running'; }
  get enabled() { return !this.muted; }

  setMuted(m) {
    this.muted = !!m;
    try { localStorage.setItem(KEY, this.muted ? 'off' : 'on'); } catch { /* yok say */ }
    if (this.master) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, t, 0.05);
    }
    this._subs.forEach((fn) => fn(this.muted));
  }
  toggle() { this.setMuted(!this.muted); if (!this.muted) { this.unlock(); this.play('click'); } }
  onChange(fn) { this._subs.add(fn); return () => this._subs.delete(fn); }

  /** 'paper' (atolye), 'chip' (konsol), 'soft' (maket) */
  setPack(name) { this.pack = name; }

  // ---------- ilkel yapilar ----------
  _noiseBuf() {
    if (this._noise) return this._noise;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this._noise = buf;
    return buf;
  }

  _env(g, t, { a = 0.005, d = 0.15, peak = 0.3, hold = 0 }) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    if (hold) g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + d);
    return t + a + hold + d;
  }

  tone({ type = 'sine', f = 440, to = null, dur = 0.15, vol = 0.25, a = 0.005, at = 0, detune = 0, bus = null, lp = null }) {
    const ctx = this.ctx; const t = ctx.currentTime + at;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    let node = o;
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; node.connect(fl); node = fl; }
    node.connect(g).connect(bus || this.sfxBus);
    const end = this._env(g, t, { a, d: dur, peak: vol });
    o.start(t); o.stop(end + 0.05);
    return o;
  }

  noise({ dur = 0.2, vol = 0.2, type = 'bandpass', f = 1200, to = null, q = 1, a = 0.005, at = 0, bus = null }) {
    const ctx = this.ctx; const t = ctx.currentTime + at;
    const src = ctx.createBufferSource(); src.buffer = this._noiseBuf();
    src.playbackRate.value = 0.9 + Math.random() * 0.2;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (to) fl.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    const g = ctx.createGain();
    src.connect(fl).connect(g).connect(bus || this.sfxBus);
    const end = this._env(g, t, { a, d: dur, peak: vol });
    src.start(t, Math.random()); src.stop(end + 0.05);
    return src;
  }

  // ---------- adlandirilmis sesler ----------
  /**
   * sfx.play(ad, secenekler). Bilinen adlar:
   * hover click select back open close whoosh pop paper unroll stamp scribble chime
   * insert power boot menuMove tap fly arrive error sparkle jump blip
   */
  play(name, o = {}) {
    if (this.muted) return;
    if (!this.unlock() || this.ctx.state !== 'running') return;
    const p = o.pack || this.pack;
    const fn = this[`_${name}`];
    if (fn) { try { fn.call(this, p, o); } catch (e) { console.warn('sfx', name, e); } }
  }

  _hover(p) {
    if (p === 'chip') this.tone({ type: 'square', f: 1320, dur: 0.03, vol: 0.05 });
    else if (p === 'soft') this.tone({ type: 'sine', f: 880, dur: 0.06, vol: 0.05 });
    else this.noise({ dur: 0.05, vol: 0.06, type: 'highpass', f: 3500 });
  }
  _click(p) {
    if (p === 'chip') this.tone({ type: 'square', f: 880, to: 1760, dur: 0.05, vol: 0.08 });
    else if (p === 'soft') { this.tone({ type: 'triangle', f: 660, dur: 0.07, vol: 0.12 }); }
    else { this.noise({ dur: 0.03, vol: 0.18, type: 'bandpass', f: 2600, q: 3 }); this.tone({ type: 'triangle', f: 520, dur: 0.05, vol: 0.06 }); }
  }
  _select(p) {
    if (p === 'chip') { [523, 659, 784].forEach((f, i) => this.tone({ type: 'square', f, dur: 0.06, vol: 0.07, at: i * 0.05 })); }
    else if (p === 'soft') { [659, 988].forEach((f, i) => this.tone({ type: 'sine', f, dur: 0.35, vol: 0.12, at: i * 0.07 })); }
    else { this.tone({ type: 'triangle', f: 587, dur: 0.12, vol: 0.12 }); this.tone({ type: 'triangle', f: 880, dur: 0.18, vol: 0.1, at: 0.06 }); }
  }
  _back(p) {
    if (p === 'chip') { [784, 523].forEach((f, i) => this.tone({ type: 'square', f, dur: 0.06, vol: 0.06, at: i * 0.05 })); }
    else this.tone({ type: 'triangle', f: 660, to: 392, dur: 0.16, vol: 0.1 });
  }
  _open(p) {
    if (p === 'chip') { this._boot(p, { seed: 3 }); return; }
    this.noise({ dur: 0.45, vol: 0.14, type: 'bandpass', f: 400, to: 3200, q: 0.8, a: 0.08 });
    this.tone({ type: 'sine', f: 330, to: 660, dur: 0.4, vol: 0.07, a: 0.05 });
  }
  _close(p) {
    if (p === 'chip') { this._back(p); return; }
    this.noise({ dur: 0.35, vol: 0.12, type: 'bandpass', f: 2800, to: 380, q: 0.8, a: 0.04 });
  }
  _whoosh(p, o) { this.noise({ dur: o.dur || 0.5, vol: 0.15, type: 'bandpass', f: 300, to: 2400, q: 0.7, a: (o.dur || 0.5) * 0.4 }); }
  _pop(p) {
    if (p === 'chip') this.tone({ type: 'square', f: 440, to: 990, dur: 0.06, vol: 0.07 });
    else this.tone({ type: 'sine', f: 380, to: 900, dur: 0.09, vol: 0.14 });
  }
  _paper() {
    for (let i = 0; i < 3; i++) this.noise({ dur: 0.06 + Math.random() * 0.05, vol: 0.09, type: 'highpass', f: 2500 + Math.random() * 2000, at: i * 0.05 });
  }
  _unroll(p, o) {
    const d = o.dur || 0.7;
    this.noise({ dur: d, vol: 0.12, type: 'bandpass', f: 900, to: 4200, q: 0.6, a: d * 0.3 });
    for (let i = 0; i < 6; i++) this.noise({ dur: 0.04, vol: 0.05, type: 'highpass', f: 3000, at: (i / 6) * d });
  }
  _stamp() {
    this.tone({ type: 'sine', f: 140, to: 55, dur: 0.22, vol: 0.4 });
    this.noise({ dur: 0.08, vol: 0.2, type: 'lowpass', f: 900 });
  }
  _scribble(p, o) {
    const d = o.dur || 0.8; const n = Math.round(d * 14);
    for (let i = 0; i < n; i++) this.noise({ dur: 0.05, vol: 0.05 + Math.random() * 0.04, type: 'bandpass', f: 3000 + Math.random() * 3000, q: 2, at: (i / n) * d });
  }
  _chime(p) {
    const base = p === 'chip' ? null : [784, 1175, 1568];
    if (!base) { [659, 784, 1046, 1318].forEach((f, i) => this.tone({ type: 'square', f, dur: 0.08, vol: 0.06, at: i * 0.06 })); return; }
    base.forEach((f, i) => this.tone({ type: 'sine', f, dur: 0.9, vol: 0.08, at: i * 0.07 }));
  }
  _insert() {
    this.noise({ dur: 0.05, vol: 0.25, type: 'bandpass', f: 1800, q: 4 });
    this.tone({ type: 'square', f: 90, to: 60, dur: 0.12, vol: 0.18, at: 0.06, lp: 600 });
    this.noise({ dur: 0.04, vol: 0.2, type: 'bandpass', f: 2600, q: 6, at: 0.16 });
  }
  _power() {
    this.noise({ dur: 0.5, vol: 0.12, type: 'highpass', f: 1500 });
    this.tone({ type: 'sine', f: 9000, to: 15000, dur: 0.9, vol: 0.02, a: 0.1 });
    this.tone({ type: 'sawtooth', f: 50, dur: 0.4, vol: 0.06, lp: 200 });
  }
  /** Kisa acilis cingili. o.seed proje sirasina gore melodiyi degistirir. */
  _boot(p, o) {
    const seed = Number.isFinite(o.seed) ? o.seed + 1 : 1; // 0 gecerli sira; ilk iki proje ayni melodiyi almasin
    const scales = [[0, 4, 7, 12], [0, 5, 9, 12], [0, 3, 7, 10], [0, 4, 9, 14], [0, 7, 12, 16]];
    const sc = scales[seed % scales.length];
    const root = 392 * Math.pow(2, ((seed * 5) % 7) / 12);
    const type = p === 'chip' ? 'square' : 'triangle';
    sc.forEach((st, i) => this.tone({ type, f: root * Math.pow(2, st / 12), dur: 0.1, vol: 0.08, at: i * 0.09 }));
    this.tone({ type, f: root * 2, dur: 0.45, vol: 0.08, at: sc.length * 0.09 });
    this.tone({ type: 'triangle', f: root / 2, dur: 0.5, vol: 0.1, at: sc.length * 0.09 });
  }
  _menuMove(p) { this.tone({ type: p === 'chip' ? 'square' : 'triangle', f: 990, dur: 0.035, vol: 0.06 }); }
  _tap() {
    this.tone({ type: 'sine', f: 1200 + Math.random() * 300, to: 700, dur: 0.06, vol: 0.12 });
    this.noise({ dur: 0.02, vol: 0.08, type: 'bandpass', f: 2000, q: 4 });
  }
  _fly(p, o) {
    const d = o.dur || 1.2;
    this.noise({ dur: d, vol: 0.12, type: 'bandpass', f: 250, to: 1400, q: 0.6, a: d * 0.55 });
    this.tone({ type: 'sine', f: 180, to: 360, dur: d, vol: 0.04, a: d * 0.5 });
  }
  _arrive() { [523, 784, 1046].forEach((f, i) => this.tone({ type: 'sine', f, dur: 0.7, vol: 0.08, at: i * 0.08 })); }
  _error(p) { this.tone({ type: p === 'chip' ? 'square' : 'triangle', f: 220, to: 160, dur: 0.18, vol: 0.1 }); }
  _sparkle() { for (let i = 0; i < 6; i++) this.tone({ type: 'sine', f: 1500 + Math.random() * 1800, dur: 0.12, vol: 0.04, at: i * 0.04 }); }
  _jump(p) {
    if (p === 'chip') this.tone({ type: 'square', f: 300, to: 900, dur: 0.12, vol: 0.07 });
    else this.tone({ type: 'sine', f: 260, to: 620, dur: 0.16, vol: 0.14 });
  }
  /** Diyalog konusma sesi. o.pitch Hz, o.voice: 'round' | 'square' | 'soft' */
  _blip(p, o) {
    const f = (o.pitch || 520) * (0.92 + Math.random() * 0.16);
    const type = o.voice === 'square' || p === 'chip' ? 'square' : o.voice === 'soft' || p === 'soft' ? 'sine' : 'triangle';
    this.tone({ type, f, dur: 0.045, vol: type === 'square' ? 0.035 : 0.07, lp: 3000 });
  }

  // ---------- ortam sesi ----------
  /** sfx.ambient('sea' | 'rain' | 'room' | null). null ortami kapatir. */
  ambient(name) {
    if (!this.ctx) { this._pendingAmb = name; return; }
    if (this._amb) {
      const old = this._amb; this._amb = null;
      const t = this.ctx.currentTime;
      old.gain.gain.setTargetAtTime(0.0001, t, 0.4);
      setTimeout(() => { old.stop(); }, 2000);
    }
    if (!name) return;
    const ctx = this.ctx; const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(this.ambBus);
    const nodes = []; const timers = [];
    const src = ctx.createBufferSource(); src.buffer = this._noiseBuf(); src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
    src.connect(lp).connect(g); nodes.push(src);
    if (name === 'sea') {
      lp.frequency.value = 520;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
      const lg = ctx.createGain(); lg.gain.value = 300; lfo.connect(lg).connect(lp.frequency); lfo.start(); nodes.push(lfo);
      const gull = () => {
        if (!this._amb || this.muted) return;
        const t0 = 0; const base = 1700 + Math.random() * 500;
        for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) this.tone({ type: 'sine', f: base, to: base * 0.62, dur: 0.22, vol: 0.012, at: t0 + i * 0.28, bus: this.ambBus });
      };
      timers.push(setInterval(() => Math.random() < 0.35 && gull(), 9000));
    } else if (name === 'rain') {
      lp.type = 'highpass'; lp.frequency.value = 1600;
      timers.push(setInterval(() => {
        if (!this._amb || this.muted) return;
        this.noise({ dur: 0.03, vol: 0.01 + Math.random() * 0.02, type: 'bandpass', f: 2000 + Math.random() * 3000, q: 5, bus: this.ambBus });
      }, 120));
    } else {
      lp.frequency.value = 300;
    }
    src.start();
    g.gain.setTargetAtTime(name === 'rain' ? 0.05 : name === 'sea' ? 0.09 : 0.03, ctx.currentTime, 1.2);
    this._amb = { gain: g, stop: () => { nodes.forEach((n) => { try { n.stop(); } catch { /* bitti */ } }); timers.forEach(clearInterval); g.disconnect(); } };
  }
}

export const sfx = new Sfx();
// Kilit acilinca bekleyen ortam sesini baslat.
const kick = () => {
  if (sfx.ctx && sfx._pendingAmb !== undefined) {
    const a = sfx._pendingAmb; sfx._pendingAmb = undefined; if (a) sfx.ambient(a);
  }
};
['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, () => setTimeout(kick, 0), { passive: true }));
