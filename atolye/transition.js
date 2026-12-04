// Sarkili gecis: rulo raftan cikar, masaya ucar, acilir; pafta kendini cizer;
// patlama aninda (h.drop) kagit beyaz bir parlamayla tam ekrana acilir ve proje acilir.
import { coverOf, getItem, PERSON } from '../shared/js/data.js';
import { t, getLang } from '../shared/js/i18n.js';
import { sfx } from '../shared/js/sound.js';
import { clamp, ease, esc, rng } from './util-local.js';

const VW = 440; const VH = 250;
const G = '#113F31';

/** Pafta icerigi (SVG). Cizilecek ogeler class="d" + data-a/b (zaman araligi 0..1). */
function paftaSVG(p) {
  const cover = coverOf(p.slug);
  const R = rng(p.slug.length * 31 + p.no.charCodeAt(0) * 7 + p.no.charCodeAt(1));
  const lang = getLang();
  // iki dilde ayni (Ingilizce) baslik Turkce kurala gore buyutulmesin: ELYSIUM, EXPERIMENTAL
  const loc = lang === 'tr' && p.title.tr !== p.title.en ? 'tr-TR' : 'en-US';
  const title = t(p.title).toLocaleUpperCase(loc);
  // basligi en fazla iki satira bol
  const words = title.split(' ');
  let lines = [title];
  if (title.length > 15 && words.length > 1) {
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '); const b = words.slice(i).join(' ');
      const m = Math.max(a.length, b.length);
      if (!best || m < best.m) best = { m, l: [a, b] };
    }
    lines = best.l;
  }
  const maxLen = Math.max(...lines.map((l) => l.length));
  const fs = Math.min(lines.length === 2 ? 24 : 30, 262 / (maxLen * 0.74));
  const ty = lines.length === 2 ? [168 + fs * 1.05, 168 + fs * 2.12] : [204];
  const D = (a, b) => `class="d" pathLength="1" data-a="${a}" data-b="${b}"`;
  const F = (a, b) => `class="f" data-a="${a}" data-b="${b}"`;

  // sag ust: aks sistemi + basit plan (tohumlu cesitleme)
  const ax = [306, 354, 402]; const ay = [48, 96, 144];
  let axes = '';
  ax.forEach((x, i) => {
    axes += `<path ${D(0.44 + i * 0.03, 0.6 + i * 0.03)} d="M${x},40 V156" stroke="${'#C34F2A'}" stroke-width=".7" stroke-dasharray="6 2 1 2" />`;
    axes += `<circle ${D(0.44 + i * 0.03, 0.56 + i * 0.03)} cx="${x}" cy="31" r="7" fill="none" stroke="${G}" stroke-width=".9"/>`;
    axes += `<text ${F(0.58, 0.66)} x="${x}" y="34" text-anchor="middle" font-size="8" font-family="IBM Plex Mono, monospace" fill="${G}">${'ABC'[i]}</text>`;
  });
  ay.forEach((y, i) => {
    axes += `<path ${D(0.47 + i * 0.03, 0.63 + i * 0.03)} d="M292,${y} H418" stroke="${'#C34F2A'}" stroke-width=".7" stroke-dasharray="6 2 1 2"/>`;
  });
  const split = 330 + Math.round(R() * 48);
  const door = R() > 0.5;
  const plan = `
    <path ${D(0.5, 0.7)} d="M306,48 H402 V144 H306 Z" fill="none" stroke="${G}" stroke-width="3"/>
    <path ${D(0.58, 0.74)} d="M${split},48 V${door ? 104 : 118}" fill="none" stroke="${G}" stroke-width="2.2"/>
    <path ${D(0.6, 0.76)} d="M306,${110 + Math.round(R() * 14)} H${split - 18}" fill="none" stroke="${G}" stroke-width="2.2"/>
    <path ${D(0.66, 0.8)} d="M${split},${door ? 104 : 118} a22,22 0 0 1 22,22" fill="none" stroke="${G}" stroke-width=".8" stroke-dasharray="2 2"/>
    <path ${D(0.68, 0.84)} d="M${split + 14},70 l26,0 M${split + 14},78 l18,0" fill="none" stroke="${G}" stroke-width=".7"/>`;

  // sol ust: kapak gorseli (ya da arac icin adim semasi)
  let frame = `<rect ${D(0.42, 0.6)} x="24" y="24" width="250" height="140" fill="none" stroke="${G}" stroke-width="1.2"/>`;
  if (cover) {
    frame += `<clipPath id="pf-clip"><rect class="wipe" data-a="0.62" data-b="0.9" x="24" y="24" width="0" height="140"/></clipPath>
      <image href="${esc(cover.url800)}" x="24" y="24" width="250" height="140" preserveAspectRatio="xMidYMid slice" clip-path="url(#pf-clip)"/>
      <path class="wipe-line" d="M24,24 V164" stroke="#C34F2A" stroke-width="1.4"/>`;
  } else {
    const n = (p.steps || []).length || 3;
    const gap = 16; const bw = (230 - (n - 1) * gap) / n;
    const fsz = Math.min(13, bw / 3.6).toFixed(1);
    for (let i = 0; i < n; i++) {
      const x = 34 + i * (bw + gap);
      frame += `<rect ${D(0.5 + i * 0.06, 0.66 + i * 0.06)} x="${x}" y="70" width="${bw}" height="44" rx="4" fill="none" stroke="${G}" stroke-width="1.4"/>`;
      frame += `<text ${F(0.7 + i * 0.04, 0.8 + i * 0.04)} x="${x + bw / 2}" y="97" text-anchor="middle" font-size="${fsz}" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${i === n - 1 ? '#C34F2A' : G}">0${i + 1}</text>`;
      if (i < n - 1) frame += `<path ${D(0.6 + i * 0.06, 0.72 + i * 0.06)} d="M${x + bw + 4},92 H${x + bw + gap - 4} m-6,-4 l6,4 l-6,4" fill="none" stroke="${G}" stroke-width="1.2"/>`;
    }
  }
  const titleEls = lines.map((l, i) => `<text class="tt" data-a="${0.5 + i * 0.06}" data-b="${0.8 + i * 0.05}" x="24" y="${ty[i].toFixed(1)}" font-size="${fs.toFixed(1)}" font-family="Montserrat, Arial Black, sans-serif" font-weight="900" letter-spacing=".5">${esc(l)}</text>`).join('');
  const lastY = ty[ty.length - 1];
  const sub = `${p.no} · ${t(p.type)}`;
  return `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="pf-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10,0 H0 V10" fill="none" stroke="#2E6E8E" stroke-opacity=".08" stroke-width=".6"/></pattern></defs>
    <rect x="0" y="0" width="${VW}" height="${VH}" fill="#FBFAF5"/>
    <rect x="0" y="0" width="${VW}" height="${VH}" fill="url(#pf-grid)"/>
    <rect ${D(0.38, 0.56)} x="8" y="8" width="424" height="234" fill="none" stroke="${G}" stroke-width="1.6"/>
    <rect ${D(0.42, 0.6)} x="13" y="13" width="414" height="224" fill="none" stroke="${G}" stroke-width=".6"/>
    ${frame}${axes}${plan}
    ${titleEls}
    <rect ${F(0.84, 0.94)} x="24" y="${(lastY + 8).toFixed(1)}" width="44" height="3.5" fill="#C34F2A"/>
    <text ${F(0.82, 0.94)} x="76" y="${(lastY + 12).toFixed(1)}" font-size="8" font-family="IBM Plex Mono, monospace" fill="#5C655F">${esc(sub.length > 52 ? sub.slice(0, 50) + '…' : sub)}</text>
    <rect ${D(0.52, 0.68)} x="292" y="172" width="128" height="62" fill="none" stroke="${G}" stroke-width="1.1"/>
    <rect ${F(0.7, 0.8)} x="292" y="172" width="5" height="62" fill="${p.accent}"/>
    <path ${D(0.58, 0.72)} d="M297,190 H420 M297,214 H420" fill="none" stroke="${G}" stroke-width=".6"/>
    <text ${F(0.7, 0.82)} x="304" y="184" font-size="7" font-family="IBM Plex Mono, monospace" fill="${G}" letter-spacing=".6">${esc(PERSON.name.toLocaleUpperCase('tr-TR'))}</text>
    <text ${F(0.74, 0.86)} x="304" y="209" font-size="17" font-weight="900" font-family="Montserrat, Arial Black, sans-serif" fill="${G}">${esc(p.no)}</text>
    <text ${F(0.78, 0.9)} x="304" y="228" font-size="7.5" font-family="IBM Plex Mono, monospace" fill="#5C655F">${esc(p.year || (lang === 'tr' ? 'PAFTA 1/1' : 'SHEET 1/1'))}</text>
  </svg>`;
}

let flashEl = null;
function flash(rect) {
  if (!flashEl) {
    flashEl = document.createElement('div');
    flashEl.className = 'atl-flash';
    flashEl.setAttribute('aria-hidden', 'true');
    document.body.append(flashEl);
  }
  const f = flashEl;
  const W = innerWidth; const H = innerHeight;
  f.style.transition = 'none';
  f.style.opacity = '1';
  f.style.clipPath = `inset(${rect.top.toFixed(1)}px ${(W - rect.right).toFixed(1)}px ${(H - rect.bottom).toFixed(1)}px ${rect.left.toFixed(1)}px)`;
  f.hidden = false;
  void f.offsetWidth;
  f.style.transition = 'clip-path 300ms cubic-bezier(.2,.8,.2,1), opacity 460ms ease 340ms';
  f.style.clipPath = 'inset(0px 0px 0px 0px)';
  f.style.opacity = '0';
  clearTimeout(f._t);
  f._t = setTimeout(() => { f.hidden = true; }, 900);
}

/**
 * Gecisi baslat. h: stings.play() sonucu ya da null (muziksiz 1,2 sn).
 * onDrop(): patlama aninda cagrilir (openProject burada). Donen: { skip(), done }
 */
export function runSong({ stage, kubo, slug, h, onDrop, onPhase }) {
  const p = getItem(slug);
  const L = stage.L; const S = L.sheet;
  const r0 = stage.rectOf(slug);
  const btn = stage.buttons.get(slug);
  const isRoll = r0.kind === 'roll';
  const port = stage.mode === 'port';
  const T = h ? Math.max(600, h.remaining() * 1000) : 1200;

  // pafta
  stage.pafta.innerHTML = paftaSVG(p);
  stage.pafta.style.clipPath = 'inset(0 0 100% 0)';
  stage.pafta.hidden = false;
  const draws = [...stage.pafta.querySelectorAll('.d')].map((n) => ({ n, a: +n.dataset.a, b: +n.dataset.b }));
  const fills = [...stage.pafta.querySelectorAll('.f')].map((n) => ({ n, a: +n.dataset.a, b: +n.dataset.b }));
  const texts = [...stage.pafta.querySelectorAll('.tt')].map((n) => ({ n, a: +n.dataset.a, b: +n.dataset.b }));
  const wipe = stage.pafta.querySelector('.wipe');
  const wipeLine = stage.pafta.querySelector('.wipe-line');
  draws.forEach((d) => { d.n.style.strokeDasharray = '1 1'; d.n.style.strokeDashoffset = '1'; });
  fills.forEach((d) => { d.n.style.opacity = '0'; });
  texts.forEach((d) => { d.n.style.fill = 'transparent'; d.n.style.stroke = G; d.n.style.strokeWidth = '.8'; d.n.style.strokeDasharray = '90'; d.n.style.strokeDashoffset = '90'; });

  // ucan rulo
  const fl = stage.flyer;
  fl.style.setProperty('--accent', p.accent);
  fl.style.opacity = '1';
  fl.hidden = false;
  const startW = isRoll ? r0.w : (port ? 70 : 120);
  const startH = isRoll ? r0.h : (port ? 22 : 30);
  const c0 = { x: r0.x + r0.w / 2, y: r0.y + (isRoll ? r0.h / 2 : r0.h * 0.4) };
  const rollD = port ? 16 : 30;
  const endW = S.w + (port ? 10 : 22);
  const arc = port ? 70 : 150;
  if (isRoll) btn.classList.add('is-taken');
  stage.scene.classList.add('is-song');
  stage.layout(); // sahne artik ust menunun altina da uzaniyor; temel gorunum ayni kalir

  const seg = (q, a, b) => clamp((q - a) / (b - a), 0, 1);
  let start = performance.now();
  let raf = 0; let finished = false;
  let unrollPlayed = false;

  const render = (q) => {
    // kamera
    stage.setCam(ease.inOutSine(q));
    // rulo
    const kl = ease.outCubic(seg(q, 0, 0.12));
    const kf = ease.inOutCubic(seg(q, 0.1, 0.36));
    const ku = ease.inOutSine(seg(q, 0.36, 0.62));
    let cx; let cy; let w; let hgt; let rot = 0; let op = 1;
    const lx = c0.x + (isRoll ? (r0.x > L.W / 2 ? -14 : 14) : 0) * kl;
    const ly = c0.y - (isRoll ? 12 : 30) * kl;
    if (kf <= 0) { cx = lx; cy = ly; w = startW; hgt = startH; op = isRoll ? 1 : kl; } else {
      const tx = S.x + S.w / 2; const ty = S.y - rollD * 0.2;
      cx = lx + (tx - lx) * kf;
      cy = ly + (ty - ly) * kf - Math.sin(Math.PI * kf) * arc;
      w = startW + (endW - startW) * kf;
      hgt = startH + (rollD - startH) * kf;
      rot = Math.sin(Math.PI * kf) * (cx > S.x + S.w / 2 ? 7 : -7);
    }
    let reveal = 0;
    if (ku > 0) {
      cy = S.y - rollD * 0.2 + (S.h + rollD * 0.1) * ku;
      hgt = rollD * (1 - 0.35 * ku);
      reveal = clamp((cy - S.y) / S.h, 0, 1);
      if (!unrollPlayed) { unrollPlayed = true; if (!h) sfx.play('unroll', { dur: 0.5 }); else sfx.play('paper'); }
    }
    if (q > 0.6) op = 1 - seg(q, 0.6, 0.7);
    fl.style.left = `${(cx - w / 2).toFixed(1)}px`;
    fl.style.top = `${(cy - hgt / 2).toFixed(1)}px`;
    fl.style.width = `${w.toFixed(1)}px`;
    fl.style.height = `${hgt.toFixed(1)}px`;
    fl.style.transform = `rotate(${rot.toFixed(2)}deg)`;
    fl.style.opacity = op.toFixed(3);
    stage.pafta.style.clipPath = `inset(0 0 ${((1 - reveal) * 100).toFixed(2)}% 0)`;
    // cizim
    draws.forEach((d) => { d.n.style.strokeDashoffset = (1 - ease.inOutSine(seg(q, d.a, d.b))).toFixed(3); });
    fills.forEach((d) => { d.n.style.opacity = seg(q, d.a, d.b).toFixed(3); });
    texts.forEach((d) => {
      const k = seg(q, d.a, d.b);
      d.n.style.strokeDashoffset = (90 * (1 - k)).toFixed(1);
      const fk = seg(q, d.b - 0.06, d.b + 0.1);
      d.n.style.fill = fk > 0 ? `rgba(17,63,49,${fk.toFixed(3)})` : 'transparent';
    });
    if (wipe) {
      const k = ease.inOutCubic(seg(q, +wipe.dataset.a, +wipe.dataset.b));
      wipe.setAttribute('width', (250 * k).toFixed(1));
      wipeLine.setAttribute('transform', `translate(${(250 * k).toFixed(1)} 0)`);
      wipeLine.style.opacity = k > 0 && k < 1 ? '1' : '0';
    }
    onPhase?.(q);
  };

  const tick = (now) => {
    if (finished) return;
    const q = clamp((now - start) / T, 0, 1);
    render(q);
    if (q < 1) raf = requestAnimationFrame(tick);
  };
  render(0);
  raf = requestAnimationFrame(tick);

  // patlama sozu
  let fireMuted;
  const drop = h ? h.drop : new Promise((r) => { fireMuted = r; setTimeout(r, T); });

  const done = drop.then(() => {
    finished = true; cancelAnimationFrame(raf);
    render(1);
    const rect = stage.pafta.getBoundingClientRect();
    flash(rect);
    onDrop();
    return new Promise((res) => setTimeout(res, 420));
  });

  return {
    done,
    skip() {
      if (finished) return;
      start = performance.now() - T;
      if (h) h.skipToDrop(); else fireMuted?.();
    },
  };
}

/** Sahneyi temel haline getir (proje acildiktan sonra, viewer altinda). */
export function resetSong(stage) {
  stage.flyer.hidden = true;
  stage.pafta.hidden = true;
  stage.pafta.innerHTML = '';
  stage.buttons.forEach((b) => b.classList.remove('is-taken'));
  stage.scene.classList.remove('is-song');
  stage.camK = 0;
  stage.layout();
}
