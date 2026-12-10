// Kapak paralaksi: proje kartlari fare ve kaydirmayla farkli derinlikte kayar (data-depth).
import { reducedMotion } from './util.js';

export function mountCover(cover) {
  if (!cover || reducedMotion()) return;
  const cards = [...cover.querySelectorAll('.cover__card')].map((c) => ({ c, d: parseFloat(c.dataset.depth) || 0.5 }));
  if (!cards.length) return;
  let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const frame = () => {
    raf = 0;
    tx += (mx - tx) * 0.12; ty += (my - ty) * 0.12;
    const sy = Math.min(scrollY, innerHeight * 1.2);
    for (const { c, d } of cards) {
      c.style.setProperty('--px', `${(tx * 22 * d).toFixed(1)}px`);
      c.style.setProperty('--py', `${(ty * 16 * d - sy * 0.22 * d).toFixed(1)}px`);
    }
    if (Math.abs(mx - tx) > 0.002 || Math.abs(my - ty) > 0.002) raf = requestAnimationFrame(frame);
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  if (fine) {
    addEventListener('pointermove', (e) => {
      mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; ask();
    }, { passive: true });
  }
  addEventListener('scroll', ask, { passive: true });
  ask();
}
