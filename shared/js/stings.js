// "Mutlu sarki gecisi" muzik parcaciklari (Atolye temasi).
// shared/audio/stings.json: [{ "file": "proje/karma.mp3", "slug": "karma", "dropAt": 3.0, "title": "...", "bpm": 122 }]
// slug'li parca o projeye ozeldir: stings.play({ slug }) once onu calar. stings.prefer(slug) ile onceden yukle.
// dropAt: parcanin basindan "patlama" anina kadar saniye. Kamera bu surede objeye yaklasir,
// proje tam bu anda acilir.
//
// const h = stings.play();      // ses kapaliysa null doner -> muziksiz gecis kullan
// await h.drop;                 // patlama ani
// h.level()                     // 0..1 anlik genlik (agiz senkronu icin)
// h.skipToDrop()                // ikinci tiklama: beklemeden patlamaya atla
// h.fadeOut(1.5)                // yumusak bitis
import { sfx } from './sound.js';

const BASE = new URL('../audio/', import.meta.url).href;

class Stings {
  constructor() {
    this.list = [];
    this.buffers = new Map();
    this.loaded = false;
    this._loading = null;
    this._last = -1;
    this.current = null;
    this._waiters = {};
  }

  /** Listeyi yukle, sesleri sirayla coz (ilk etkilesimden sonra cagir; tekrar cagrilirsa ayni sozu dondurur).
   *  Parcalar proje basina (s.slug) olabilir; prefer(slug) o projenin parcasini kuyrugun basina alir. */
  load() {
    if (this._loading) return this._loading;
    this._listP = (async () => {
      try {
        const r = await fetch(`${BASE}stings.json`, { cache: 'no-cache' });
        if (r.ok) this.list = (await r.json()).filter((s) => s && s.file && s.dropAt > 0);
      } catch { this.list = []; }
      this.loaded = true;
    })();
    this._loading = (async () => {
      await this._listP;
      if (!sfx.unlock()) return 0;
      this._queue = this.list.slice();
      if (this._want) this.prefer(this._want);
      await this._pump();
      return this.ready.length;
    })();
    return this._loading;
  }

  /** Kuyruktaki parcalari teker teker indirip coz (ayni anda tek istek: ilk yuku hafif tutar). */
  async _pump() {
    if (this._pumping) return this._pumping;
    this._pumping = (async () => {
      const ctx = sfx.unlock();
      while (ctx && this._queue && this._queue.length) {
        const s = this._queue.shift();
        if (this.buffers.has(s.file)) continue;
        try {
          const ab = await (await fetch(BASE + s.file)).arrayBuffer();
          this.buffers.set(s.file, await ctx.decodeAudioData(ab));
        } catch (e) { console.warn('sting yuklenemedi', s.file, e); }
        this._settle(s.file);
      }
      this._pumping = null;
      for (const f of Object.keys(this._waiters)) this._settle(f); // kuyruk bitti: kalan bekleyenler bos doner
    })();
    return this._pumping;
  }

  _settle(file) {
    const w = this._waiters[file]; if (!w) return;
    delete this._waiters[file];
    const buf = this.buffers.get(file) || null;
    w.forEach((r) => r(buf));
  }

  /** Projenin parcasini (gerekirse inmesini bekleyerek) ver; yoksa null. */
  async _bufferFor(slug) {
    await this._listP;
    const e = this.list.find((s) => s.slug === slug);
    if (!e) return null;
    if (this.buffers.has(e.file)) return { e, buf: this.buffers.get(e.file) };
    this.prefer(slug);
    const buf = await new Promise((r) => { (this._waiters[e.file] ||= []).push(r); this._pump(); });
    return buf ? { e, buf } : null;
  }

  /** Bu projenin parcasini once yukle (hover/odak aninda cagir). */
  prefer(slug) {
    this._want = slug;
    if (!this._queue) return;
    const i = this._queue.findIndex((s) => s.slug === slug);
    if (i > 0) this._queue.unshift(...this._queue.splice(i, 1));
  }

  /** Cozulmus (calmaya hazir) parcalar. Yukleme surerken liste dolu ama tamponlar eksik olabilir. */
  get ready() { return this.list.filter((s) => this.buffers.has(s.file)); }

  get available() { return this.ready.length > 0; }

  /** Bir parca cal. Ses kapali ya da baglam yoksa null. */
  play({ index = null, slug = null } = {}) {
    if (sfx.muted) return null;
    const ctx = sfx.unlock();
    if (!ctx) return null;
    this.stop(0.15);
    let h = null;
    const ready = this.ready;
    // Projenin kendi parcasi hazirsa onu cal; degilse hazir olan herhangi biri, o da yoksa sentez.
    const own = slug ? ready.find((s) => s.slug === slug) : null;
    // Parca listede ama henuz inmedi (ornegin telefonda ilk dokunus): saati simdi baslat,
    // parca inince intronun kalanindan cal; patlama ani yine tam tutar.
    if (!own && slug && this._listP && (!this.loaded || this.list.some((s) => s.slug === slug))) {
      h = this._pendingHandle(ctx, slug);
      this.current = h;
      return h;
    }
    if (own || ready.length) {
      let i = own ? ready.indexOf(own) : index != null ? Math.min(Math.max(0, index), ready.length - 1)
        : Math.floor(Math.random() * ready.length);
      if (!own && index == null && ready.length > 1 && ready[i].file === this._last) i = (i + 1) % ready.length;
      const s = ready[i];
      this._last = s.file;
      try {
        h = this._handleFromBuffer(ctx, this.buffers.get(s.file), s.dropAt, s);
      } catch (e) {
        console.warn('sting calinamadi', s.file, e);
        h = null;
      }
    }
    if (!h) h = this._synthHandle(ctx);
    this.current = h;
    return h;
  }

  stop(fade = 0.4) { if (this.current) { this.current.fadeOut(fade); this.current = null; } }

  _chain(ctx) {
    const gain = ctx.createGain(); gain.gain.value = 1;
    const analyser = ctx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = 0.5;
    gain.connect(analyser); analyser.connect(sfx.musicBus);
    const data = new Float32Array(analyser.fftSize);
    const level = () => {
      analyser.getFloatTimeDomainData(data);
      let s = 0; for (let i = 0; i < data.length; i++) s += data[i] * data[i];
      return Math.min(1, Math.sqrt(s / data.length) * 4);
    };
    return { gain, analyser, level };
  }

  _makeDrop(ctx, startAt, dropAt) {
    let resolve; const drop = new Promise((r) => { resolve = r; });
    let done = false;
    const fire = () => { if (!done) { done = true; resolve(); } };
    const tick = () => {
      if (done) return;
      if (ctx.currentTime >= startAt + dropAt - 0.012) fire(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    // Sekme arka plandayken rAF durur; zaman asimi yedegi.
    setTimeout(fire, (startAt + dropAt - ctx.currentTime) * 1000 + 30);
    return { drop, fire };
  }

  _handleFromBuffer(ctx, buffer, dropAt, meta) {
    const { gain, analyser, level } = this._chain(ctx);
    let src = ctx.createBufferSource(); src.buffer = buffer; src.connect(gain);
    const startAt = ctx.currentTime + 0.03;
    src.start(startAt);
    const d = this._makeDrop(ctx, startAt, dropAt);
    let stopped = false;
    const h = {
      meta, dropAt, duration: buffer.duration, startAt, analyser, level, drop: d.drop,
      /** Patlamaya kalan sure (sn) */
      remaining: () => Math.max(0, startAt + dropAt - ctx.currentTime),
      skipToDrop: () => {
        if (stopped || ctx.currentTime >= startAt + dropAt) { d.fire(); return; }
        try { src.stop(); } catch { /* yok say */ }
        src = ctx.createBufferSource(); src.buffer = buffer; src.connect(gain);
        src.start(ctx.currentTime + 0.01, dropAt);
        d.fire();
      },
      fadeOut: (sec = 1.2) => {
        if (stopped) return; stopped = true;
        const t = ctx.currentTime;
        gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t);
        gain.gain.linearRampToValueAtTime(0.0001, t + sec);
        setTimeout(() => { try { src.stop(); } catch { /* yok say */ } gain.disconnect(); }, sec * 1000 + 80);
      },
    };
    src.onended = () => { stopped = true; };
    return h;
  }

  _pendingHandle(ctx, slug) {
    const { gain, analyser, level } = this._chain(ctx);
    const startAt = ctx.currentTime + 0.03;
    const known = this.list.find((s) => s.slug === slug);
    const dropAt = known ? known.dropAt : 3.0; // tum proje parcalari 3,0 sn'de patlar
    const d = this._makeDrop(ctx, startAt, dropAt);
    let src = null; let stopped = false; let skipT = null; let buffer = null;
    const begin = (offset) => {
      if (stopped || !buffer || offset >= buffer.duration - 0.3) return;
      try { src?.stop(); } catch { /* yok say */ }
      src = ctx.createBufferSource(); src.buffer = buffer; src.connect(gain);
      const t = ctx.currentTime + 0.02;
      gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(1, t + 0.12); // gec giriste tik sesi olmasin
      src.start(t, Math.max(0, offset));
      src.onended = () => { stopped = true; };
    };
    const h = {
      meta: { slug, title: `${slug} (gec)` }, dropAt, duration: dropAt + 6.5, startAt, analyser, level, drop: d.drop,
      remaining: () => Math.max(0, startAt + dropAt - ctx.currentTime),
      skipToDrop: () => {
        if (skipT == null) skipT = ctx.currentTime;
        if (buffer && ctx.currentTime < startAt + dropAt) begin(dropAt);
        d.fire();
      },
      fadeOut: (sec = 1.2) => {
        if (stopped) return; stopped = true;
        const t = ctx.currentTime;
        gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t);
        gain.gain.linearRampToValueAtTime(0.0001, t + sec);
        setTimeout(() => { try { src?.stop(); } catch { /* yok say */ } gain.disconnect(); }, sec * 1000 + 80);
      },
    };
    this._bufferFor(slug).then((r) => {
      if (!r || stopped) return;
      buffer = r.buf;
      h.meta = r.e; h.duration = buffer.duration;
      const now = ctx.currentTime + 0.02;
      // atlandiysa patlamadan, atlanmadiysa gecen sure kadar ileriden basla
      begin(skipT != null ? dropAt + (now - skipT) : now - startAt);
    }).catch(() => {});
    return h;
  }

  /**
   * Yedek: ses dosyasi yoksa sentezlenen "la-la-laa" + patlama.
   * Bicim (formant) filtreli testere dalga, "a" unlusune benzer.
   */
  _synthHandle(ctx) {
    const { gain, analyser, level } = this._chain(ctx);
    const startAt = ctx.currentTime + 0.03;
    const dropAt = 2.4;
    const voice = ctx.createGain(); voice.gain.value = 0.0001; voice.connect(gain);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 800; f1.Q.value = 6;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1200; f2.Q.value = 8;
    const osc = ctx.createOscillator(); osc.type = 'sawtooth';
    osc.connect(f1).connect(voice); osc.connect(f2).connect(voice);
    const notes = [[0, 392], [0.32, 440], [0.64, 494], [0.96, 523], [1.36, 587], [1.72, 659], [2.04, 784]];
    notes.forEach(([at, f]) => {
      const t = startAt + at;
      osc.frequency.setTargetAtTime(f, t, 0.02);
      voice.gain.setTargetAtTime(0.5, t, 0.015);
      voice.gain.setTargetAtTime(0.06, t + 0.2, 0.04);
    });
    voice.gain.setTargetAtTime(0.0001, startAt + dropAt, 0.05);
    osc.start(startAt); osc.stop(startAt + dropAt + 0.4);
    // patlama: major akor + davul
    const chord = [523, 659, 784, 1046];
    chord.forEach((f) => {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = 0.0001; o.connect(g).connect(gain);
      g.gain.setValueAtTime(0.0001, startAt + dropAt);
      g.gain.exponentialRampToValueAtTime(0.12, startAt + dropAt + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + dropAt + 2.2);
      o.start(startAt + dropAt); o.stop(startAt + dropAt + 2.3);
    });
    const kick = ctx.createOscillator(); kick.type = 'sine';
    const kg = ctx.createGain(); kick.connect(kg).connect(gain);
    kick.frequency.setValueAtTime(150, startAt + dropAt); kick.frequency.exponentialRampToValueAtTime(45, startAt + dropAt + 0.25);
    kg.gain.setValueAtTime(0.0001, startAt + dropAt); kg.gain.exponentialRampToValueAtTime(0.6, startAt + dropAt + 0.01);
    kg.gain.exponentialRampToValueAtTime(0.0001, startAt + dropAt + 0.3);
    kick.start(startAt + dropAt); kick.stop(startAt + dropAt + 0.35);
    const d = this._makeDrop(ctx, startAt, dropAt);
    let stopped = false;
    return {
      meta: { title: 'synth' }, dropAt, duration: dropAt + 2.3, startAt, analyser, level, drop: d.drop,
      remaining: () => Math.max(0, startAt + dropAt - ctx.currentTime),
      skipToDrop: () => { voice.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02); d.fire(); },
      fadeOut: (sec = 1) => {
        if (stopped) return; stopped = true;
        const t = ctx.currentTime; gain.gain.setTargetAtTime(0.0001, t, sec / 4);
        setTimeout(() => gain.disconnect(), sec * 1000 + 200);
      },
    };
  }
}

export const stings = new Stings();
