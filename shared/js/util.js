// Kucuk yardimcilar.
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;

const rmq = matchMedia('(prefers-reduced-motion: reduce)');
/** Kullanici hareketi azaltmayi istiyor mu (isletim sistemi ayari). */
export const reducedMotion = () => rmq.matches;

export const isTouch = () => matchMedia('(hover: none)').matches;

/** el('div', {class:'x', on:{click:fn}}, ...cocuklar) */
export function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) n.style.setProperty(sk, sv); else n.style[sk] = sv; } }
    else if (k === 'on') for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn);
    else if (k === 'html') n.innerHTML = v;
    else if (k === 'text') n.textContent = v;
    else if (k in n && typeof v !== 'string') n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    n.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return n;
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Easing fonksiyonlari (0..1). */
export const ease = {
  linear: (k) => k,
  inQuad: (k) => k * k,
  outQuad: (k) => 1 - (1 - k) * (1 - k),
  inCubic: (k) => k * k * k,
  outCubic: (k) => 1 - Math.pow(1 - k, 3),
  inOutCubic: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  outBack: (k) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  inExpo: (k) => (k === 0 ? 0 : Math.pow(2, 10 * k - 10)),
};

/**
 * requestAnimationFrame tabanli tween. onUpdate(k) 0..1 ile cagrilir.
 * Donen nesne: { promise, cancel(), finish() }
 */
export function tween({ duration = 600, easing = ease.inOutCubic, onUpdate, from = 0, to = 1 }) {
  let raf = 0; let done = false; let resolve;
  const start = performance.now();
  const promise = new Promise((r) => { resolve = r; });
  const step = (now) => {
    if (done) return;
    const k = duration <= 0 ? 1 : clamp((now - start) / duration, 0, 1);
    onUpdate?.(lerp(from, to, easing(k)), k);
    if (k < 1) raf = requestAnimationFrame(step); else { done = true; resolve(true); }
  };
  raf = requestAnimationFrame(step);
  return {
    promise,
    cancel() { if (!done) { done = true; cancelAnimationFrame(raf); resolve(false); } },
    finish() { if (!done) { done = true; cancelAnimationFrame(raf); onUpdate?.(to, 1); resolve(true); } },
  };
}

/** Odak tuzagi: modal icinde Tab dongusu. Donen fonksiyon tuzagi kaldirir. */
export function trapFocus(container) {
  const sel = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...container.querySelectorAll(sel)]
      .filter((n) => n === document.activeElement || (n.getClientRects().length > 0 && !n.closest('[inert]')));
    if (!items.length) return;
    const first = items[0]; const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  container.addEventListener('keydown', onKey);
  return () => container.removeEventListener('keydown', onKey);
}

/** Bir gorseli onceden yukle. */
export const preload = (src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = () => res(i); i.src = src; });

/** Tema tercihi (son secilen deneyim). */
export const THEME_KEY = 'ach.theme';
export function rememberTheme(name) { try { localStorage.setItem(THEME_KEY, name); } catch { /* yok say */ } }
export function lastTheme() { try { return localStorage.getItem(THEME_KEY); } catch { return null; } }
