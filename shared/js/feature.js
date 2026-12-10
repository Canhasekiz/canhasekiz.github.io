// One cikan proje sahnesi: kaydirma ilerlemesini --e (patlatma) ve adimlara cevirir.
import { openProject } from './viewer.js';

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp = (x) => Math.min(1, Math.max(0, x));

export function mountFeature(root, { backLabel } = {}) {
  if (!root) return;
  const steps = [...root.querySelectorAll('.fx__step')];
  const open = () => openProject('kultur-muzesi', { skin: 'default', from: root.querySelector('.fx__cta'), backLabel });
  root.querySelector('.fx__cta').addEventListener('click', open);
  root.querySelector('.fx__model').addEventListener('click', open);

  // Katmanlar ayri ayri yuklenirken yarim yapi gorunmesin: hepsi gelince goster.
  const layers = [...root.querySelectorAll('.fx__l')];
  const ready = () => { if (layers.every((i) => i.complete)) root.classList.add('is-ready'); };
  layers.forEach((i) => { i.addEventListener('load', ready); i.addEventListener('error', ready); });
  ready();

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  const update = () => {
    raf = 0;
    if (still.matches) {
      root.style.removeProperty('--e');
      root.dataset.step = '3';
      root.classList.add('is-done');
      steps.forEach((s) => s.classList.add('is-on', 'is-cur'));
      return;
    }
    const r = root.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    const e = ease(clamp((p - 0.1) / 0.5));
    // adimlar katman gercekten ayrildiginda yansin (p .30 -> e ~.25, p .42 -> e ~.8, p .58 -> e ~1)
    const n = p < 0.30 ? 0 : p < 0.42 ? 1 : p < 0.58 ? 2 : 3;
    root.style.setProperty('--e', e.toFixed(4));
    root.style.setProperty('--p', p.toFixed(4));
    root.dataset.step = String(n);
    root.classList.toggle('is-done', p > 0.66);
    steps.forEach((s, i) => {
      s.classList.toggle('is-on', i < n);
      s.classList.toggle('is-cur', n > 0 && i === n - 1);
    });
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  still.addEventListener?.('change', req);
  update();
}
