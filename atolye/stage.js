// Sahne kurulumu: dunya katmani, arka plan SVG, nesne butonlari, kart, kamera.
import { ALL, GROUPS, getItem } from '../shared/js/data.js';
import { t } from '../shared/js/i18n.js';
import { el } from '../shared/js/util.js';
import { bgLandscape, bgPortrait, maquette, notebook, toolbox } from './art.js';
import { getLayout } from './layout.js';
import { SHORT, TXT } from './text.js';

export class Stage {
  constructor(scene) {
    this.scene = scene;
    this.world = el('div', { class: 'atl__world' });
    this.scene.append(this.world);
    this.buttons = new Map();
    this.fit = { s: 1, ox: 0, oy: 0, aw: 0, ah: 0 };
  }

  /** Yerlesimi (yeniden) kur. */
  build(mode) {
    this.mode = mode;
    this.L = getLayout(mode);
    const L = this.L;
    this.scene.dataset.mode = mode;
    this.world.textContent = '';
    this.world.style.width = `${L.W}px`;
    this.world.style.height = `${L.H}px`;

    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    bg.setAttribute('class', 'atl__bg');
    bg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
    bg.setAttribute('width', L.W); bg.setAttribute('height', L.H);
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = mode === 'port' ? bgPortrait(L) : bgLandscape(L);
    this.world.append(bg);

    // tabelalar
    this.signs = L.signs.map((s) => {
      const n = el('div', { class: `atl-sign atl-sign--${s.align}`, 'aria-hidden': 'true', style: { left: `${s.x}px`, top: `${s.y}px` } });
      n.style.setProperty('--rot', `${s.rot}deg`);
      n._def = s;
      this.world.append(n);
      return n;
    });

    // nesneler (gercek butonlar), portfolyo sirasinda
    this.group = el('div', { class: 'atl-objs', role: 'group' });
    this.world.append(this.group);
    this.buttons.clear();
    ALL.forEach((p, i) => {
      const r = L.items[p.slug];
      const hit = r.kind === 'roll' ? (L.rollHit || 0) : 0; // gorunmez dokunma payi (ust + alt)
      const b = el('button', {
        class: `atl-obj atl-obj--${r.kind}`, type: 'button', 'data-slug': p.slug, 'data-group': p.group,
        tabindex: i === 0 ? '0' : '-1',
        style: { left: `${r.x}px`, top: `${r.y - hit}px`, width: `${r.w}px`, height: `${r.h + hit * 2}px` },
      });
      if (hit) b.style.setProperty('--hit', `${hit}px`);
      b.style.setProperty('--accent', p.accent);
      b.style.setProperty('--i', i);
      b.style.setProperty('--pull', r.x + r.w / 2 > L.W / 2 ? '-8px' : '8px');
      if (r.kind === 'roll') {
        b.innerHTML = `<span class="roll__shadow" aria-hidden="true"></span><span class="roll__body" aria-hidden="true"><span class="roll__band"></span><span class="roll__cap"></span><span class="roll__no">${p.no}</span><span class="roll__name"></span></span>`;
      } else if (r.kind === 'model') {
        b.innerHTML = `<span class="obj__art" aria-hidden="true">${maquette(p.slug, p.accent)}</span><span class="obj__label" aria-hidden="true"><b>${p.no}</b> <span class="obj__name"></span></span>`;
      } else {
        b.innerHTML = `<span class="obj__art" aria-hidden="true">${r.art === 'notebook' ? notebook(p.accent) : toolbox(p.accent)}</span><span class="obj__label" aria-hidden="true"><b>${p.no}</b> <span class="obj__name"></span></span>`;
      }
      this.buttons.set(p.slug, b);
      this.group.append(b);
    });

    // Kubo
    const k = L.kubo;
    this.kuboBtn = el('button', { class: 'atl-kubo', type: 'button', style: { left: `${k.x}px`, top: `${k.y}px`, width: `${k.w}px`, height: `${k.h}px` } });
    if (L.kuboSong) {
      // sarki sirasinda Kubo'nun inecegi yer (dikey yerlesim): paftanin yaninda kadraja girer
      const ks = L.kuboSong;
      this.kuboBtn.dataset.song = '';
      this.kuboBtn.style.setProperty('--ks-x', `${ks.x - k.x}px`);
      this.kuboBtn.style.setProperty('--ks-y', `${ks.y - k.y}px`);
      this.kuboBtn.style.setProperty('--ks-s', (ks.w / k.w).toFixed(3));
    }
    this.world.append(this.kuboBtn);

    // bilgi karti
    this.card = el('div', { class: 'atl-card', 'aria-hidden': 'true', hidden: true },
      el('span', { class: 'atl-card__no' }), el('strong', { class: 'atl-card__title' }), el('span', { class: 'atl-card__type' }), el('em', { class: 'atl-card__hint' }));
    this.world.append(this.card);

    // gecis katmanlari
    this.flyer = el('div', { class: 'atl-flyer', hidden: true, 'aria-hidden': 'true' }, el('span', { class: 'roll__band' }), el('span', { class: 'roll__cap' }));
    this.pafta = el('div', { class: 'atl-pafta', hidden: true, 'aria-hidden': 'true', style: { left: `${L.sheet.x}px`, top: `${L.sheet.y}px`, width: `${L.sheet.w}px`, height: `${L.sheet.h}px` } });
    this.world.append(this.pafta, this.flyer);

    this.relabel();
    this.layout();
  }

  relabel() {
    this.group.setAttribute('aria-label', t(TXT.objects));
    ALL.forEach((p) => {
      const b = this.buttons.get(p.slug);
      b.setAttribute('aria-label', `${p.no} · ${t(p.title)}, ${t(p.type)}`);
      const nm = b.querySelector('.roll__name, .obj__name');
      if (nm) {
        nm.textContent = t(SHORT[p.slug]);
        nm.classList.toggle('is-long', nm.textContent.length > 12); // "Karma Kullanım": biraz kucuk yazi
      }
    });
    this.signs.forEach((n) => {
      const s = n._def;
      n.innerHTML = '';
      n.append(el('span', {}, t(GROUPS[s.key])));
      if (s.sub) n.append(el('small', {}, t(s.sub))); // {tr,en}: rafin no araligi (layout.js)
    });
    this.kuboBtn.setAttribute('aria-label', t(TXT.kubo));
  }

  /** Ekrana sigdir. Sarki sirasinda sahne ust menunun altina da uzanir (top: 0);
   *  temel gorunum yerinde kalsin diye menu yuksekligi kadar asagi kaydirilir. */
  layout() {
    const song = this.scene.classList.contains('is-song');
    const lift = song ? (parseFloat(getComputedStyle(this.scene).getPropertyValue('--chrome-h')) || 0) : 0;
    const aw = this.scene.clientWidth; const ah = this.scene.clientHeight - lift;
    const L = this.L;
    let s = Math.min(aw / L.W, ah / L.H);
    if (this.mode === 'land') s = Math.min(s, 1.25);
    // alcak dikey ekran: dokunma hedefleri kuculmesin diye pencerenin ustunden en fazla
    // L.cropTop birim kirpilir (sahne alta hizalanir)
    const SMIN = 0.86;
    if (this.mode === 'port' && L.cropTop && s < SMIN) {
      s = Math.min(aw / L.W, Math.max(s, Math.min(SMIN, ah / (L.H - L.cropTop))));
    }
    const ox = (aw - L.W * s) / 2;
    const oy = this.mode === 'port'
      ? (L.H * s > ah ? ah - L.H * s : Math.max(0, (ah - L.H * s) * 0.35))
      : (ah - L.H * s) / 2;
    this.fit = { s, ox, oy: oy + lift, aw, ah: ah + lift };
    this.setCam(this.camK || 0);
  }

  /** Kamera: k=0 temel gorunum, k=1 pafta yakin plan. Dunya kenarlari ekrandan iceri kacmaz. */
  setCam(k) {
    this.camK = k;
    const { s, ox, oy, aw, ah } = this.fit;
    if (!k) { this.world.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`; return; }
    const L = this.L;
    const F = L.camFrame || { x: L.sheet.x - 8, y: L.sheet.y - 8, w: L.sheet.w + 16, h: L.sheet.h + 16 };
    const Z = Math.min((aw * 0.94) / (F.w * s), (ah * 0.9) / (F.h * s));
    const cx = F.x + F.w / 2; const cy = F.y + F.h / 2;
    const sk = s * (1 + (Z - 1) * k);
    const bx = ox + s * cx; const by = oy + s * cy;
    const px = bx + (aw / 2 - bx) * k; const py = by + (ah / 2 - by) * k;
    const lim = (v, span, room) => (span >= room ? Math.min(0, Math.max(room - span, v)) : Math.max(0, Math.min(room - span, v)));
    const tx = lim(px - sk * cx, L.W * sk, aw);
    const ty = lim(py - sk * cy, L.H * sk, ah);
    this.world.style.transform = `translate(${tx}px, ${ty}px) scale(${sk})`;
  }

  /** Dunya noktasini sahne (ekran) koordinatina cevir (temel gorunum). */
  toScreen(x, y) {
    const { s, ox, oy } = this.fit;
    const r = this.scene.getBoundingClientRect();
    return { x: r.left + ox + x * s, y: r.top + oy + y * s };
  }

  rectOf(slug) { return this.L.items[slug]; }

  /** Bilgi kartini nesnenin ustunde goster. */
  showCard(slug, { touch = false, kbd = false } = {}) {
    const p = getItem(slug); const r = this.L.items[slug];
    const c = this.card;
    c.querySelector('.atl-card__no').textContent = `${p.no} · ${t(GROUPS[p.group])}`;
    c.querySelector('.atl-card__title').textContent = t(p.title);
    c.querySelector('.atl-card__type').textContent = t(p.type);
    c.querySelector('.atl-card__hint').textContent = t(touch ? TXT.tapAgain : kbd ? TXT.enterOpen : TXT.clickOpen);
    c.style.setProperty('--accent', p.accent);
    c.hidden = false;
    const L = this.L;
    const maxW = this.mode === 'port' ? 280 : 340;
    c.style.maxWidth = `${maxW}px`;
    // once yerlestir, olcup sinirla
    c.style.left = '0px'; c.style.top = '0px';
    const cw = c.offsetWidth; const ch = c.offsetHeight;
    let x; let y;
    if (this.mode === 'land') {
      // sahnenin ortasina dogru yanda goster: komsu nesneleri ortmesin
      const right = r.x + r.w / 2 < L.W / 2;
      x = right ? r.x + r.w + 14 : r.x - cw - 14;
      y = r.y + r.h / 2 - ch / 2;
      // alttaki diyalog kutusunun arkasinda kalmasin
      y = Math.min(y, L.H - 150 - ch);
    } else {
      x = r.x + r.w / 2 - cw / 2;
      y = r.y - ch - 10;
      if (y < 8) y = r.y + r.h + 10;
    }
    x = Math.max(8, Math.min(L.W - cw - 8, x));
    y = Math.max(8, Math.min(L.H - ch - 8, y));
    c.style.left = `${x}px`; c.style.top = `${y}px`;
    c.classList.add('is-on');
  }

  hideCard() { this.card.classList.remove('is-on'); this.card.hidden = true; }
}
