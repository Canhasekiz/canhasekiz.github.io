// Three.js maket masasi: masa, bolgeler, maketler, Mini, kamera (yorunge + ucus), secim (Raycaster).
// Render dongusu sekme gizliyken ya da durdurulunca (viewer acik) calismaz.
import * as THREE from 'three';
import { ALL } from '../shared/js/data.js';
import { buildModel, MAT } from './models.js';
import { Mini } from './mini.js';
import { PLATE, frontSpot, route } from './layout.js';

const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const smooth = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------------------------------------------------------------- dokular
function woodTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#dcc49e'; g.fillRect(0, 0, 1024, 512);
  // tahta seritleri
  const planks = 6;
  for (let p = 0; p < planks; p++) {
    const y0 = (p * 512) / planks;
    const tone = [0, 8, -6, 4, -3, 6][p];
    g.fillStyle = `rgba(${150 + tone},${105 + tone},${62 + tone},.16)`;
    g.fillRect(0, y0, 1024, 512 / planks);
    for (let i = 0; i < 70; i++) {
      const y = y0 + Math.random() * (512 / planks);
      g.strokeStyle = `rgba(120,78,40,${0.03 + Math.random() * 0.07})`;
      g.lineWidth = 0.6 + Math.random() * 1.6;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x / 140 + i) * 2.5 + (Math.random() - 0.5) * 1.2);
      g.stroke();
    }
    g.fillStyle = 'rgba(90,60,30,.22)'; g.fillRect(0, y0, 1024, 1.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function matTexture(w, d) {
  const px = 64; const c = document.createElement('canvas');
  c.width = Math.round(w * px); c.height = Math.round(d * px);
  const g = c.getContext('2d');
  g.fillStyle = '#2b5f4d'; g.fillRect(0, 0, c.width, c.height);
  const step = px / 4;
  for (let x = 0, i = 0; x <= c.width; x += step, i++) {
    g.fillStyle = i % 4 === 0 ? 'rgba(220,235,225,.38)' : 'rgba(220,235,225,.14)'; g.fillRect(x, 0, i % 4 === 0 ? 1.6 : 1, c.height);
  }
  for (let y = 0, i = 0; y <= c.height; y += step, i++) {
    g.fillStyle = i % 4 === 0 ? 'rgba(220,235,225,.38)' : 'rgba(220,235,225,.14)'; g.fillRect(0, y, c.width, i % 4 === 0 ? 1.6 : 1);
  }
  g.strokeStyle = 'rgba(220,235,225,.25)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(0, c.height); g.lineTo(c.width, 0); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function paperTexture(w, d) {
  const px = 64; const c = document.createElement('canvas');
  c.width = Math.round(w * px); c.height = Math.round(d * px);
  const g = c.getContext('2d');
  g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, c.width, c.height);
  for (let x = 0; x <= c.width; x += px / 4) { g.fillStyle = 'rgba(46,110,142,.10)'; g.fillRect(x, 0, 1, c.height); }
  for (let y = 0; y <= c.height; y += px / 4) { g.fillStyle = 'rgba(46,110,142,.10)'; g.fillRect(0, y, c.width, 1); }
  g.strokeStyle = 'rgba(17,63,49,.35)'; g.lineWidth = 2; g.strokeRect(10, 10, c.width - 20, c.height - 20);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function rulerTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 96;
  const g = c.getContext('2d'); g.fillStyle = '#c9cccb'; g.fillRect(0, 0, 1024, 96);
  g.fillStyle = '#3b403d';
  for (let i = 0; i <= 300; i++) {
    const x = 12 + i * 3.33; const h = i % 10 === 0 ? 30 : i % 5 === 0 ? 20 : 11;
    g.fillRect(x, 0, 1.2, h);
    if (i % 10 === 0 && i < 300) { g.font = '600 15px "IBM Plex Mono", monospace'; g.fillText(String(i / 10), x + 3, 48); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- sahne
export function createScene({ canvas, reduced = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // golge haritasi yalnizca bir sey degisince yeniden cizilir (bosta yalnizca Mini kirpar)
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  // yazilim (CPU) WebGL'de kaliteyi dusur: piksel orani 1, kucuk golge haritasi
  const gl = renderer.getContext();
  let gpuName = '';
  try {
    gpuName = String(gl.getParameter(gl.RENDERER) || '');
    if (/webkit/i.test(gpuName)) { const ext = gl.getExtension('WEBGL_debug_renderer_info'); if (ext) gpuName = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || ''); }
  } catch { /* yok say */ }
  const lowPower = /swiftshader|llvmpipe|software|basic render/i.test(gpuName);
  if (lowPower) { renderer.setPixelRatio(1); renderer.shadowMap.type = THREE.PCFShadowMap; }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);

  // isiklar: yumusak studyo
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb7a487, 1.25));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.1);
  sun.position.set(-9, 18, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048);
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  const sc = sun.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 2; sc.far = 60;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xe8eef5, 0.45); fill.position.set(12, 8, -6); scene.add(fill);

  // masa
  const wood = woodTexture();
  const woodTop = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62 });
  const woodSide = new THREE.MeshStandardMaterial({ color: 0xc9a97c, roughness: 0.7 });
  const table = new THREE.Group(); scene.add(table);
  const deco = new THREE.Group(); scene.add(deco);

  // maketler
  const models = new Map();
  ALL.forEach((item, i) => {
    const m = buildModel(item);
    m.item = item; m.index = i; m.liftY = 0; m.rise = reduced ? 1 : 0;
    m.group.traverse((o) => { o.userData.slug = item.slug; });
    scene.add(m.group);
    models.set(item.slug, m);
  });
  const pickables = [...models.values()].map((m) => m.group);

  // secim halkasi (plaka cevresinde ince kiremit cerceve). Yukseklik bolgeye gore:
  // kesim altligi (akademik) ust yuzu 0.03, kagit ped (araclar) 0.012, masa 0.
  const HALO_Y = { work: 0.006, academic: 0.036, tool: 0.02 };
  const haloShape = new THREE.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector2(a * 1.36, b * 1.36)));
  const hole = new THREE.Path([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector2(a * 1.29, b * 1.29)).reverse());
  haloShape.holes.push(hole);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xc34f2a, transparent: true, opacity: 0, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const halo = new THREE.Mesh(new THREE.ShapeGeometry(haloShape), haloMat);
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.006; halo.renderOrder = 2;
  scene.add(halo);

  // Mini
  const mini = new Mini();
  scene.add(mini.root);

  // ---------------------------------------------------------------- yerlesim
  let L = null;
  function buildTable() {
    table.clear(); deco.clear();
    const { w, d, cz = 0 } = L.table;
    wood.repeat.set(w / 14, d / 7);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.45, d), [woodSide, woodSide, woodTop, woodSide, woodSide, woodSide]);
    slab.position.set(0, -0.225, cz); slab.receiveShadow = true; table.add(slab);
    const legGeo = new THREE.BoxGeometry(0.7, 9, 0.7);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, woodSide); leg.position.set(sx * (w / 2 - 1), -4.95, cz + sz * (d / 2 - 1)); table.add(leg);
    }
    // kesim altligi (akademik bolge)
    const m = L.mat; const mw = m.x1 - m.x0; const md = m.z1 - m.z0;
    const matMesh = new THREE.Mesh(new THREE.BoxGeometry(mw, 0.03, md),
      [MAT.green, MAT.green, new THREE.MeshStandardMaterial({ map: matTexture(mw, md), roughness: 0.85 }), MAT.green, MAT.green, MAT.green]);
    matMesh.position.set((m.x0 + m.x1) / 2, 0.015, (m.z0 + m.z1) / 2); matMesh.receiveShadow = true; table.add(matMesh);
    // mantar pano (araclar bolgesi)
    const p = L.pad; const pw = p.x1 - p.x0; const pd = p.z1 - p.z0;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.012, pd), new THREE.MeshStandardMaterial({ map: paperTexture(pw, pd), roughness: 0.95 }));
    pad.position.set((p.x0 + p.x1) / 2, 0.006, (p.z0 + p.z1) / 2); pad.rotation.y = 0.03; pad.receiveShadow = true; table.add(pad);
    // dekor: celik cetvel, kalem, balsa cubuklar
    const dg = new THREE.Group();
    const ruler = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.02, 0.36),
      [MAT.metal, MAT.metal, new THREE.MeshStandardMaterial({ map: rulerTexture(), roughness: 0.4, metalness: 0.35 }), MAT.metal, MAT.metal, MAT.metal]);
    ruler.position.set(0, 0.01, 0); ruler.receiveShadow = true; dg.add(ruler);
    const pencil = new THREE.Group();
    const pb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 6), MAT.green); pb.rotation.z = Math.PI / 2; pencil.add(pb);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 6), MAT.balsa); tip.rotation.z = -Math.PI / 2; tip.position.x = 1.07; pencil.add(tip);
    const lead = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 6), MAT.dark); lead.rotation.z = -Math.PI / 2; lead.position.x = 1.21; pencil.add(lead);
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.1, 6), MAT.terra); end.rotation.z = Math.PI / 2; end.position.x = -0.98; pencil.add(end);
    pencil.position.set(0.2, 0.07, 0.62); pencil.rotation.y = 0.25; pencil.traverse((o) => { o.castShadow = true; });
    dg.add(pencil);
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(1.3 - i * 0.25, 0.04, 0.06), MAT.balsa);
      s.position.set(-0.5 + i * 0.15, 0.02, -0.6 - i * 0.12); s.rotation.y = 0.1 - i * 0.18; s.castShadow = true; dg.add(s);
    }
    dg.position.set(L.decor.x, 0, L.decor.z); dg.rotation.y = L.decor.rot;
    deco.add(dg);
  }

  function setLayout(layout) {
    L = layout;
    camera.fov = L.cam.fov;
    buildTable();
    for (const m of models.values()) {
      const p = L.pos[m.item.slug];
      m.group.position.set(p.x, 0, p.z);
    }
    fit();
    // Mini'yi duzen icinde gecerli bir yere koy
    mini.place(L.home.x, L.home.z, Math.PI);
    mini.root.scale.setScalar(L.miniScale ?? 1.15);
    invalidate();
  }

  // ---------------------------------------------------------------- kamera
  const view = { W: 1, H: 1, inset: { top: 0, bottom: 0, left: 0, right: 0 } };
  const base = { target: new THREE.Vector3(), dist: 30, offX: 0, offY: 0 };
  const user = { yaw: 0, pitch: 0, vyaw: 0, vpitch: 0 };
  let introK = 1; let introDur = 2.4; let introT = 0;
  let fly = null; // { from:{pos,look,off}, to:{pos,look}, k, dir }

  function dirFor(yaw, pitch) { return new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); }

  function fitPoints() {
    const pts = [];
    for (const m of models.values()) {
      const { x, z } = m.group.position; const h = m.height + 0.25; const r = PLATE / 2;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { pts.push(new THREE.Vector3(x + sx * r, 0, z + sz * r)); pts.push(new THREE.Vector3(x + sx * r, h, z + sz * r)); }
      pts.push(new THREE.Vector3(x, 0, z + r + 0.55)); // etiket payi
    }
    for (const zn of Object.values(L.zones)) pts.push(new THREE.Vector3(zn.x, 0.4, zn.z));
    return pts;
  }

  function fit() {
    if (!L) return;
    const { W, H, inset } = view;
    const aw = Math.max(50, W - inset.left - inset.right); const ah = Math.max(50, H - inset.top - inset.bottom);
    camera.aspect = W / H; camera.clearViewOffset();
    const pts = fitPoints();
    const c = new THREE.Vector3(); pts.forEach((p) => c.add(p)); c.divideScalar(pts.length); c.y = 0.3;
    const dir = dirFor(L.cam.yaw, L.cam.pitch);
    const v = new THREE.Vector3();
    const measure = (d) => {
      camera.position.copy(c).addScaledVector(dir, d); camera.lookAt(c); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
      for (const p of pts) { v.copy(p).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      return { x0, x1, y0, y1 };
    };
    let lo = 4; let hi = 400;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2; const b = measure(mid);
      const okW = ((b.x1 - b.x0) / 2) * W <= aw; const okH = ((b.y1 - b.y0) / 2) * H <= ah;
      if (okW && okH) hi = mid; else lo = mid;
    }
    const b = measure(hi);
    base.target.copy(c); base.dist = hi;
    const cx = (((b.x0 + b.x1) / 2 + 1) / 2) * W; const cy = ((1 - (b.y0 + b.y1) / 2) / 2) * H;
    base.offX = cx - (inset.left + aw / 2); base.offY = cy - (inset.top + ah / 2);
    applyCamera();
  }

  function orbitPose() {
    const yaw = L.cam.yaw + user.yaw; const pitch = L.cam.pitch + user.pitch;
    const pos = base.target.clone().addScaledVector(dirFor(yaw, pitch), base.dist);
    return { pos, look: base.target.clone(), offX: base.offX, offY: base.offY };
  }

  function applyCamera() {
    if (!L) return;
    let P = orbitPose();
    if (introK < 1) {
      const k = easeOut(introK);
      const yaw = L.cam.yaw + 0.55 * (1 - k); const pitch = L.cam.pitch + 0.22 * (1 - k);
      const d = base.dist * (1 + 0.32 * (1 - k));
      P.pos = base.target.clone().addScaledVector(dirFor(yaw, pitch), d);
    }
    if (fly) {
      const k = smooth(fly.k);
      P = {
        pos: fly.from.pos.clone().lerp(fly.to.pos, k),
        look: fly.from.look.clone().lerp(fly.to.look, k),
        offX: fly.from.offX * (1 - k), offY: fly.from.offY * (1 - k),
      };
    }
    camera.position.copy(P.pos); camera.lookAt(P.look);
    if (Math.abs(P.offX) > 0.01 || Math.abs(P.offY) > 0.01) camera.setViewOffset(view.W, view.H, P.offX, P.offY, view.W, view.H);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }

  function closePose(slug) {
    const m = models.get(slug);
    const { x, z } = m.group.position;
    const h = Math.max(0.35, m.height);
    const look = new THREE.Vector3(x, h * 0.42, z + 0.15);
    const yaw = L.cam.yaw + user.yaw;
    const d = new THREE.Vector3(Math.sin(yaw) * 0.35, 0, 1).normalize();
    const pos = look.clone().addScaledVector(d, 1.25 + h * 0.5); pos.y += 0.12 + h * 0.18;
    return { pos, look };
  }

  /** Kamera ucusu: 'in' maketin onune, 'out' yorungeye. Donus: {promise, finish} */
  function flight(slug, dir = 'in', dur = 1.6) {
    const cur = { pos: camera.position.clone(), look: null, offX: 0, offY: 0 };
    if (dir === 'in') {
      const o = orbitPose(); cur.look = o.look; cur.offX = o.offX; cur.offY = o.offY; cur.pos = o.pos;
      fly = { from: cur, to: closePose(slug), k: 0, dur, dir, t0: performance.now() };
    } else {
      const c = closePose(slug);
      fly = { from: { pos: c.pos, look: c.look, offX: 0, offY: 0 }, to: null, k: 0, dur, dir, t0: performance.now() };
    }
    let resolve; const promise = new Promise((r) => { resolve = r; });
    fly.resolve = resolve;
    invalidate();
    return { promise, finish: () => { if (fly) fly.k = 1; } };
  }
  /** Kamerayi maketin onunde tut (viewer acikken). */
  function holdClose(slug) { fly = { from: { ...closePose(slug), offX: 0, offY: 0 }, to: closePose(slug), k: 1, dur: 1, dir: 'hold' }; applyCamera(); }

  // ---------------------------------------------------------------- etkilesim durumu
  let hover = null; let selected = null;
  function setHover(s) { if (hover !== s) { hover = s; invalidate(); } }
  function setSelected(s) { if (selected !== s) { selected = s; invalidate(); } }

  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, true).find((h) => h.object.userData.slug && h.object.visible);
    return hit ? hit.object.userData.slug : null;
  }

  function dragBy(dx, dy) {
    user.yaw = clamp(user.yaw - dx * 0.0042, -0.32, 0.32);
    user.pitch = clamp(user.pitch + dy * 0.003, -0.16, 0.2);
    user.vyaw = -dx * 0.0042; user.vpitch = dy * 0.003;
    invalidate();
  }
  function release() { invalidate(); }

  // ---------------------------------------------------------------- ekran izdusumu (HTML katman icin)
  const tmp = new THREE.Vector3();
  function toScreen(x, y, z) {
    tmp.set(x, y, z).project(camera);
    return { x: (tmp.x + 1) / 2 * view.W, y: (1 - tmp.y) / 2 * view.H, z: tmp.z };
  }
  function project() {
    const out = [];
    for (const m of models.values()) {
      const { x, z } = m.group.position; const r = m.item.group === 'tool' ? 0.9 : PLATE / 2; const ly = m.lift.position.y;
      const h = m.height * m.rise + ly;
      let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity; let zz = 0;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const yy of [ly, h]) {
        const s = toScreen(x + sx * r * 0.92, yy, z + sz * r * 0.92);
        x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); zz += s.z;
      }
      const top = toScreen(x, h + 0.15, z);
      const tag = toScreen(x, 0, z + r + 0.05);
      out.push({ slug: m.item.slug, x0, x1, y0, y1, depth: zz / 8, top, tag });
    }
    const zones = {};
    for (const [g, zn] of Object.entries(L.zones)) zones[g] = toScreen(zn.x, 0, zn.z);
    const mp = mini.root.position;
    // Mini'nin basinin hemen ustu (konusma isareti icin); olcek duzene gore degisir
    return { models: out, zones, mini: toScreen(mp.x, 1.08 * mini.root.scale.y + 0.12 + mini.body.position.y, mp.z) };
  }

  // ---------------------------------------------------------------- Mini kisayollari
  function miniTo(slug, { run = false, instant = false } = {}) {
    if (!L) return Promise.resolve();
    const spot = frontSpot(L, slug);
    const p = models.get(slug).group.position;
    mini.lookAt = { x: p.x, z: p.z };
    if (instant || reduced) { mini.place(spot.x, spot.z); mini.face(p.x, p.z); invalidate(); return Promise.resolve(); }
    const from = { x: mini.root.position.x, z: mini.root.position.z };
    // Mini koridorda degilse once en yakin koridora in
    const lane = L.lanes.reduce((b, zz) => (Math.abs(zz - from.z) < Math.abs(b - from.z) ? zz : b), L.lanes[0]);
    const pts = [];
    if (Math.abs(lane - from.z) > 0.05) { pts.push({ x: from.x, z: lane }); from.z = lane; }
    pts.push(...route(L, from, spot));
    invalidate();
    let speed = run ? 7 : 3.2;
    const prom = mini.walk(pts, speed);
    if (run) { const len = mini.remaining(); if (len / speed > 0.75) mini.speed = len / 0.75; }
    return prom;
  }
  function miniEnter() {
    if (reduced) { mini.place(L.home.x, L.home.z, 0); return Promise.resolve(); }
    mini.place(L.enter.x, L.enter.z, 0);
    mini.lookAt = { x: L.home.x, z: L.home.z - 3 };
    return mini.walk([{ x: L.home.x, z: L.home.z }], 3.3);
  }

  // ---------------------------------------------------------------- giris
  function intro() {
    if (reduced) { introK = 1; return; }
    introK = 0; introT = 0; introStart = performance.now();
    for (const m of models.values()) m.rise = 0;
    invalidate();
  }
  function skipIntro() {
    introK = 1; for (const m of models.values()) m.rise = 1; mini.finish(); invalidate();
  }
  const introDone = () => introK >= 1;

  // ---------------------------------------------------------------- dongu
  let frames = 0; let introStart = 0;
  let running = false; let paused = false; let last = 0; let dirty = true; let onFrame = null;
  let idleTimer = 0; let activeAt = performance.now();
  const IDLE_FPS_MS = 80;       // bosta Mini'nin nefesi ~12 fps
  const IDLE_STOP_MS = 7000;    // son hareketten 7 sn sonra dongu tamamen durur
  function invalidate() {
    dirty = true; activeAt = performance.now();
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; running = false; }
    if (!running && !paused && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(tick); }
  }

  function tick(now) {
    idleTimer = 0;
    if (paused || document.hidden) { running = false; return; }
    const dt = Math.min(0.1, (now - last) / 1000); last = now; frames++;
    let busy = false;

    // giris: kamera + maketlerin yukselmesi
    if (introK < 1) {
      introT = (now - introStart) / 1000; introK = Math.min(1, introT / introDur); busy = true;
      const order = [...models.values()];
      order.forEach((m, i) => { m.rise = clamp((introT - 0.15 - i * 0.055) / 0.55, 0, 1); });
    }
    // ucus
    if (fly && fly.dir !== 'hold') {
      fly.k = Math.min(1, Math.max(fly.k, (now - fly.t0) / 1000 / fly.dur));
      if (fly.dir === 'out') { const o = orbitPose(); fly.to = { pos: o.pos, look: o.look }; fly.from.offX = 0; fly.from.offY = 0; }
      busy = true;
      if (fly.k >= 1) {
        const f = fly;
        if (f.dir === 'out') fly = null; else fly = { ...f, dir: 'hold' };
        f.resolve?.();
      }
    }
    // atalet (surukleme sonrasi)
    if (Math.abs(user.vyaw) > 1e-4 || Math.abs(user.vpitch) > 1e-4) {
      user.vyaw *= 0.86; user.vpitch *= 0.86;
      user.yaw = clamp(user.yaw + user.vyaw * 0.5, -0.32, 0.32); user.pitch = clamp(user.pitch + user.vpitch * 0.5, -0.16, 0.2);
      busy = true;
    }
    // maket yukselme (hover/secim)
    for (const m of models.values()) {
      const up = (m.item.slug === hover || m.item.slug === selected) ? (m.item.group === 'tool' ? 0.12 : 0.2) : 0;
      const ty = up;
      if (reduced) m.liftY = ty; else m.liftY += (ty - m.liftY) * Math.min(1, dt * 12);
      if (Math.abs(ty - m.liftY) > 0.001) busy = true;
      m.lift.position.y = m.liftY;
      const sy = easeOut(m.rise);
      m.lift.scale.set(1, Math.max(0.001, sy), 1);
    }
    // halo
    const hs = hover || selected;
    if (hs) {
      const hm = models.get(hs); const p = hm.group.position; const g = hm.item.group;
      halo.position.set(p.x, HALO_Y[g] ?? 0.006, p.z);
      halo.scale.setScalar(g === 'tool' ? 0.82 : 1);
    }
    const ho = hs && introK >= 1 ? 0.85 : 0;
    haloMat.opacity += (ho - haloMat.opacity) * (reduced ? 1 : Math.min(1, dt * 10));
    if (Math.abs(ho - haloMat.opacity) > 0.01) busy = true;

    // Mini
    const moving = mini.update(dt, reduced);
    if (moving || (!reduced && (mini.talking || Math.abs(mini.body.position.y) > 0.002))) busy = true;

    applyCamera();
    if (busy || dirty) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    onFrame?.(dt);
    dirty = false;

    // Hareket varken tam hizda; bosta (hareket azaltma yoksa) Mini'nin nefesi icin dusuk hizda,
    // bir sure sonra tamamen dur. Hareket azaltmada bos dongu yok.
    if (busy) { activeAt = now; requestAnimationFrame(tick); return; }
    if (!reduced && performance.now() - activeAt < IDLE_STOP_MS) {
      idleTimer = setTimeout(() => { idleTimer = 0; if (paused || document.hidden) { running = false; return; } requestAnimationFrame(tick); }, IDLE_FPS_MS);
      return;
    }
    running = false;
  }

  function resize(W, H, inset) {
    view.W = W; view.H = H; view.inset = inset;
    renderer.setSize(W, H, false);
    fit();
    invalidate();
  }
  function pause() { paused = true; if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; running = false; } }
  function resume() { paused = false; invalidate(); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) invalidate(); });

  return {
    renderer, camera, models, mini,
    setLayout, resize, pick, dragBy, release, project, setHover, setSelected,
    flight, holdClose, miniTo, miniEnter, intro, skipIntro, introDone,
    pause, resume, invalidate,
    set onFrame(fn) { onFrame = fn; },
    get layout() { return L; },
    get frames() { return frames; },
    get flying() { return !!fly && fly.dir !== 'hold'; },
    clearFly() { const f = fly; fly = null; f?.resolve?.(); invalidate(); },
  };
}
