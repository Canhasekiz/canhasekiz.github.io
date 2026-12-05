// Ana sayfa cizim akisi. Kaydirdikca kalem kalin bir cizgi cizer; cizgi her temanin
// cercevesini uc kenarindan dolasir. Dolasirken tema eskiz olarak cizilir
// (shared/img/sketch-<tema>.svg, tools/build_sketch.py), sonra renkli gorsel soldan saga gelir.
// Kaydirma geri alinirsa cizim de geri sarilir. Hareket azaltma tercihinde her sey cizili gelir.
import { reducedMotion } from './util.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const NS = 'http://www.w3.org/2000/svg';

// Koseleri yuvarlatilmis cokgen: noktalar arasi L, koselerde Q.
function rounded(pts, r) {
  let d = '';
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(c[0] - p[0], c[1] - p[1]), l2 = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const k = Math.min(r, l1 / 2, l2 / 2);
    const a = [c[0] + (p[0] - c[0]) * k / l1, c[1] + (p[1] - c[1]) * k / l1];
    const b = [c[0] + (n[0] - c[0]) * k / l2, c[1] + (n[1] - c[1]) * k / l2];
    d += ` L${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`;
  }
  const z = pts[pts.length - 1];
  return d + ` L${z[0]},${z[1]}`;
}
const curve = (a, b) => {
  const h = Math.max(60, (b[1] - a[1]) * .55);
  return ` C${a[0]},${a[1] + h} ${b[0]},${b[1] - h} ${b[0]},${b[1]}`;
};

export function mountDraw(root) {
  if (!root || !('getTotalLength' in SVGPathElement.prototype)) return;
  const svg = root.querySelector('.draw__line');
  const path = root.querySelector('.draw__path');
  const pen = root.querySelector('.draw__pen');
  const head = root.querySelector('.pick__head');
  const alt = root.querySelector('.pick__alt');
  const sts = [...root.querySelectorAll('.st')].map((li) => ({
    li, fig: li.querySelector('.st__fig'), groups: [], on: false, ready: false,
  }));
  const still = reducedMotion();
  document.documentElement.classList.add('js-draw');

  // eskizleri sayfaya gom (CSS degiskeni gruplara islesin diye satir ici)
  for (const s of sts) {
    fetch(`shared/img/sketch-${s.fig.dataset.sketch}.svg`).then((r) => (r.ok ? r.text() : '')).then((txt) => {
      if (!txt) { s.fig.style.setProperty('--c', 1); return; }
      const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
      const node = document.importNode(doc.documentElement, true);
      if (node.namespaceURI !== NS) return;
      s.fig.prepend(node);
      s.groups = [...node.querySelectorAll('.sk-g')];
      frame();
    }).catch(() => s.fig.style.setProperty('--c', 1));
  }

  let keys = [], total = 1, raf = 0;
  const docTop = (el) => el.getBoundingClientRect().top + scrollY;

  function layout() {
    const box = root.getBoundingClientRect();
    const W = box.width, ox = box.left, oy = box.top;
    svg.setAttribute('viewBox', `0 0 ${W} ${box.height}`);
    const narrow = W < 760;
    const o = narrow ? 8 : 18, a = 46, r = narrow ? 14 : 24;
    const rel = (el) => { const b = el.getBoundingClientRect(); return { x0: b.left - ox, y0: b.top - oy, x1: b.right - ox, y1: b.bottom - oy }; };
    const hb = rel(head);
    let d = `M${-40},${hb.y1 + 34}`;
    let cur = [-40, hb.y1 + 34];
    const marks = []; // her istasyon icin [giris d, dolasma sonu d]
    sts.forEach((s, i) => {
      const f = rel(s.fig);
      const left = narrow || i % 2 === 0;
      const X0 = f.x0 - o, X1 = f.x1 + o, Y0 = f.y0 - o, Y1 = f.y1 + o;
      const inX = left ? X0 : X1, outX = left ? X0 : X1;
      const entry = [inX, Y0 - a];
      if (i === 0) d += ` C${W * .35},${cur[1]} ${entry[0]},${entry[1] - 140} ${entry[0]},${entry[1]}`;
      else d += curve(cur, entry);
      const dEntry = d;
      const pts = left
        ? [entry, [X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1], [X0, Y1 + a]]
        : [entry, [X1, Y0], [X0, Y0], [X0, Y1], [X1, Y1], [X1, Y1 + a]];
      d += rounded(pts, r);
      marks.push([dEntry, d]);
      cur = [outX, Y1 + a];
    });
    const ab = rel(alt);
    const end = [W + 60, ab.y0 - 40];
    d += rounded([cur, [cur[0], end[1]], end], r * 1.6); // metnin altindan saga cik
    path.setAttribute('d', d);
    total = path.getTotalLength();
    // her isaretin uzunlugu: gecici yol ile olc
    const tmp = document.createElementNS(NS, 'path');
    svg.appendChild(tmp);
    const len = (dd) => { tmp.setAttribute('d', dd); return tmp.getTotalLength(); };
    const vh = innerHeight;
    keys = [{ s: docTop(head) + head.offsetHeight - vh * .85, l: 0 }];
    sts.forEach((s, i) => {
      const [dE, dW] = marks[i];
      const top = docTop(s.fig), bot = top + s.fig.offsetHeight;
      const sE = Math.max(keys[keys.length - 1].s + vh * .1, top - vh * .8);
      const sW = Math.max(sE + vh * .3, bot - vh * .7);
      s.lE = len(dE); s.lW = len(dW);
      keys.push({ s: sE, l: s.lE }, { s: sW, l: s.lW });
    });
    keys.push({ s: Math.max(keys[keys.length - 1].s + vh * .15, docTop(alt) - vh * .7), l: total });
    tmp.remove();
    // sayfa sonu yetmezse son anahtarlar en alt kaydirmaya sigsin (cizim bitebilsin)
    const maxS = document.documentElement.scrollHeight - vh - 2;
    for (let i = keys.length - 1, lim = maxS; i > 0; i--) { keys[i].s = Math.min(keys[i].s, lim); lim = keys[i].s - 24; }
    path.style.strokeDasharray = `${total} ${total + 10}`;
    frame();
  }

  function lengthAt(y) {
    if (still) return total;
    if (y <= keys[0].s) return 0;
    for (let i = 1; i < keys.length; i++) {
      const k0 = keys[i - 1], k1 = keys[i];
      if (y <= k1.s) return k0.l + (k1.l - k0.l) * (y - k0.s) / (k1.s - k0.s || 1);
    }
    return total;
  }

  function frame() {
    raf = 0;
    if (!keys.length) return;
    const L = lengthAt(scrollY);
    path.style.strokeDashoffset = `${total - L}`;
    if (!still) {
      const p = path.getPointAtLength(Math.max(0.01, L));
      const q = path.getPointAtLength(Math.max(0, L - 3));
      const ang = Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI;
      pen.setAttribute('transform', `translate(${p.x},${p.y}) rotate(${ang + 180 + 28})`);
      pen.style.opacity = L <= 0 || L >= total ? 0 : 1;
    }
    for (const s of sts) {
      const pr = clamp((L - s.lE) / (s.lW - s.lE || 1));
      const ps = clamp(pr / .8), G = s.groups.length || 10;
      s.groups.forEach((g, k) => g.style.setProperty('--g', clamp((ps - k / (G + 2)) * (G + 2) / 3).toFixed(3)));
      s.fig.style.setProperty('--c', clamp((pr - .78) / .22).toFixed(3));
      const on = pr > .2;
      if (on !== s.on) { s.on = on; s.li.classList.toggle('is-on', on); }
      const ready = pr >= 1;
      if (ready !== s.ready) { s.ready = ready; s.li.classList.toggle('is-ready', ready); }
    }
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('scroll', ask, { passive: true });
  let rt = 0;
  const relayout = () => { clearTimeout(rt); rt = setTimeout(layout, 80); };
  new ResizeObserver(relayout).observe(root);
  addEventListener('resize', relayout);
  document.fonts?.ready.then(layout);
  layout();
  // klavyeyle odaklanan kart gorunume kayar; kaydirma olayi cizimi zaten tamamlar.

}
