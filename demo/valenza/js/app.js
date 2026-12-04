/* VALENZA satış ofisi: uygulama mantığı (bağımlılık yok, çevrimdışı çalışır). */
(() => {
  "use strict";
  const D = window.VALENZA;
  const AY = window.VALENZA_AYAR || {};
  const DUR0 = window.VALENZA_DURUM || { daireler: {} };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const params = new URLSearchParams(location.search);
  const KIOSK = params.has("kiosk");
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;
  const size = () => (Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2) > 1900 ? "L" : "M");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Yerel saat, saat dilimi eki olmadan (durumlar.js elle de bu biçimde düzenlenir; Date.parse yerel saat sayar)
  const localISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);

  /* ------------------------------------------------------------ durumlar */
  const ST = { musait: "Müsait", rezerve: "Rezerve", satildi: "Satıldı" };
  const LS = "valenza.durum.v1";
  function loadStatus() {
    let st = { ...DUR0.daireler };
    const t0 = Date.parse(DUR0.guncelleme || 0) || 0;
    try {
      const l = JSON.parse(localStorage.getItem(LS) || "null");
      if (l && Date.parse(l.guncelleme) > t0) st = { ...st, ...l.daireler };
    } catch (e) { /* bozuk kayıt: dosyadakiyle devam */ }
    return st;
  }
  let durum = loadStatus();
  const statusOf = (id) => (ST[durum[id]] ? durum[id] : "musait");
  function setStatus(id, s) {
    durum[id] = s;
    try { localStorage.setItem(LS, JSON.stringify({ guncelleme: new Date().toISOString(), daireler: durum })); } catch (e) {}
    refreshStatusViews();
  }

  /* ------------------------------------------------------------ veri */
  const VIEWS = D.gorunumler;
  const FLOORS = D.katlar;
  const UNITS = [];
  for (const k of [1, 2, 3]) for (let n = 1; n <= 6; n++) UNITS.push({ id: `${k}-${n}`, kat: k, no: n, ...D.plan.daireler[n] });
  const unitById = (id) => UNITS.find((u) => u.id === id);
  const floorUnits = (k) => UNITS.filter((u) => u.kat === k);
  const freeCount = (k) => floorUnits(k).filter((u) => statusOf(u.id) === "musait").length;
  const roomsLine = (u) => {
    const bed = u.mekan.filter(([a]) => /yatak|^Oda$/i.test(a)).length + (u.mekan.some(([a]) => a === "Oturma odası") ? 1 : 0);
    return `${bed}+1`;
  };

  const S = { mode: "intro", view: 0, light: "gunduz", floor: 1, unit: null, hoverFloor: null, is3d: false, onlyFree: false, room: 0, filter: "hepsi", sort: ["kat", 1] };

  /* ------------------------------------------------------------ yardımcılar */
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600);
  }
  const imgPath = (v, light, sz) => `img/dis/${v.id}-${light}-${sz}.webp`;
  function preload(src) { const i = new Image(); i.decoding = "async"; i.src = src; return i; }
  const anim = (el, kf, o) => (REDUCED ? el.animate(kf, { ...o, duration: 1 }) : el.animate(kf, o));

  /* ------------------------------------------------------------ sahne (bina) */
  const stage = $("#stage");
  const backdrop = $(".backdrop", stage);
  const shade = document.createElement("div"); shade.className = "stage-shade";
  function mkLayer() {
    const el = document.createElement("div");
    el.className = "layer";
    el.innerHTML = '<div class="frame"><img class="day" alt="" draggable="false"><img class="night" alt="" draggable="false"><svg class="bands" preserveAspectRatio="none"></svg><div class="tags"></div></div>';
    stage.append(el);
    return el;
  }
  const layers = [mkLayer(), mkLayer()];
  stage.append(shade);
  let front = 0;

  function frameRect(v) {
    const W = stage.clientWidth, H = stage.clientHeight, ar = v.w / v.h;
    const portrait = W / H < 0.85;
    body.classList.toggle("portrait", portrait);
    let w, h, x, y;
    if (portrait) {
      w = W * 1.5; h = w / ar;
      if (h > H * 0.52) { h = H * 0.52; w = h * ar; }
      x = clamp(W / 2 - v.fx * w, W - w, 0);
      y = H * 0.47 - h / 2;
    } else {
      if (W / H > ar) { w = W; h = W / ar; } else { h = H; w = H * ar; }
      x = clamp(W / 2 - v.fx * w, W - w, 0);
      y = clamp(H / 2 - v.fy * h, H - h, 0);
    }
    return { x, y, w, h, W, H };
  }
  function layout(layer, v) {
    const r = frameRect(v), fr = layer.firstElementChild;
    fr.style.width = r.w + "px"; fr.style.height = r.h + "px";
    fr.style.transform = `translate(${r.x}px, ${r.y}px)`;
    placeTags(layer, v, r);
  }

  function bandPolys(v) {
    const E = v.kenarlar;
    if (!E) return [];
    return [3, 2, 1, 0].map((f, k) => ({
      f,
      pts: [...E.map(([x, ys]) => [x, ys[k]]), ...E.slice().reverse().map(([x, ys]) => [x, ys[k + 1]])],
      tagR: [E[E.length - 1][0], (E[E.length - 1][1][k] + E[E.length - 1][1][k + 1]) / 2],
      tagL: [E[0][0], (E[0][1][k] + E[0][1][k + 1]) / 2],
    }));
  }
  function cellsHTML(k) {
    return '<span class="cells">' + floorUnits(k).map((u) => `<i class="cell ${statusOf(u.id)}"></i>`).join("") + "</span>";
  }
  function tagHTML(f) {
    const fl = FLOORS.find((x) => x.no === f);
    if (f === 0) return `<b>${fl.ad}</b><span>Ticari vitrinler</span>`;
    return `<b>${fl.ad}</b>${cellsHTML(f)}<span>${freeCount(f)} müsait</span><span class="open">Planı aç</span>`;
  }
  function fillLayer(layer, v) {
    const day = $("img.day", layer), night = $("img.night", layer);
    day.src = imgPath(v, "gunduz", size());
    night.classList.remove("ready");
    night.removeAttribute("src");
    if (v.gece && S.light === "gece") loadNight(layer, v);
    layer.dataset.v = v.id;
    const svg = $("svg.bands", layer), tags = $(".tags", layer);
    svg.setAttribute("viewBox", `0 0 ${v.w} ${v.h}`);
    const polys = bandPolys(v);
    svg.innerHTML = polys.map((p) => `<polygon class="band" data-f="${p.f}" points="${p.pts.map((q) => q.join(",")).join(" ")}"><title>${FLOORS.find((x) => x.no === p.f).ad}</title></polygon>`).join("");
    tags.innerHTML = polys.map((p) => `<div class="tag" data-f="${p.f}">${tagHTML(p.f)}</div>`).join("");
    layer._polys = polys;
  }
  function loadNight(layer, v) {
    const night = $("img.night", layer);
    if (night.getAttribute("src")) return;
    night.onload = () => night.classList.add("ready");
    night.src = imgPath(v, "gece", size());
  }
  function placeTags(layer, v, r) {
    // Ekran koordinatıyla yerleştir: önce bandın sağına, sığmazsa soluna, o da olmazsa bandın üstüne.
    // Masaüstünde sağdaki kat şeridi (268 px + kenar) etiketin girmemesi gereken alandır.
    const lim0 = 10, lim1 = innerWidth >= 900 ? r.W - 300 : r.W - 10;
    const sx = (q) => r.x + (q[0] / v.w) * r.w, sy = (q) => r.y + (q[1] / v.h) * r.h;
    for (const p of layer._polys || []) {
      const t = $(`.tag[data-f="${p.f}"]`, layer);
      const tw = t.offsetWidth || 240;
      const xr = sx(p.tagR), xl = sx(p.tagL);
      let left, y;
      if (xr + 14 + tw <= lim1) { left = xr + 14; y = sy(p.tagR); }
      else if (xl - 14 - tw >= lim0) { left = xl - 14 - tw; y = sy(p.tagL); }
      else {
        const a = Math.max(xl, lim0), b = Math.min(xr, lim1);
        left = clamp((a + b) / 2 - tw / 2, lim0, lim1 - tw);
        y = (sy(p.tagL) + sy(p.tagR)) / 2;
      }
      t.style.left = left - r.x + "px";
      t.style.top = y - r.y + "px";
    }
  }
  function currentLayer() { return layers[front]; }

  let switching = null;
  async function showView(i, dir = 1, instant = false) {
    i = (i + VIEWS.length) % VIEWS.length;
    const v = VIEWS[i];
    S.view = i;
    const inc = layers[1 - front], out = layers[front];
    fillLayer(inc, v);
    layout(inc, v);
    const day = $("img.day", inc);
    try { await day.decode(); } catch (e) {}
    if (S.view !== i) return;
    inc.style.zIndex = 2; out.style.zIndex = 1;
    inc.style.visibility = "visible";
    if (switching) switching.forEach((a) => a.finish());
    if (instant) {
      inc.style.opacity = 1; out.style.opacity = 0; switching = null;
    } else {
      const d = REDUCED ? 1 : 900;
      switching = [
        anim(inc, [{ opacity: 0, transform: `translateX(${dir * 2.5}%) scale(1.035)` }, { opacity: 1, transform: "none" }], { duration: d, easing: "cubic-bezier(.2,.7,.1,1)", fill: "forwards" }),
        anim(out, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-dir * 2}%) scale(1.02)` }], { duration: d, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }),
      ];
    }
    front = 1 - front;
    backdrop.style.backgroundImage = `url(img/dis/${v.id}-${S.light}-T.webp)`;
    $("#viewName").textContent = v.ad;
    $$("#viewDots button").forEach((b, k) => b.setAttribute("aria-current", k === i ? "true" : "false"));
    highlightFloor(S.hoverFloor);
    [i - 1, i + 1].forEach((k) => {
      const n = VIEWS[(k + VIEWS.length) % VIEWS.length];
      preload(imgPath(n, "gunduz", size()));
      if (S.light === "gece" && n.gece) preload(imgPath(n, "gece", size()));
    });
  }

  function highlightFloor(f) {
    S.hoverFloor = f;
    const L = currentLayer();
    $$(".band", L).forEach((b) => b.classList.toggle("on", +b.dataset.f === f));
    $$(".tag", L).forEach((t) => t.classList.toggle("on", +t.dataset.f === f));
    $$(".floor-row").forEach((r) => r.classList.toggle("on", +r.dataset.f === f));
  }

  function setLight(l) {
    S.light = l;
    body.classList.toggle("light-gece", l === "gece");
    body.classList.toggle("light-gunduz", l === "gunduz");
    $$(".daynight button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.light === l ? "true" : "false"));
    const v = VIEWS[S.view];
    if (l === "gece") layers.forEach((L) => { const vv = VIEWS.find((x) => x.id === L.dataset.v); if (vv && vv.gece) loadNight(L, vv); });
    backdrop.style.backgroundImage = `url(img/dis/${v.id}-${l}-T.webp)`;
  }

  /* sürükleyerek dönme */
  (function drag() {
    let x0 = null, moved = 0, base = 0, pid = null;
    const STEP = () => (innerWidth < 760 ? 70 : 110);
    stage.addEventListener("pointerdown", (e) => {
      if (S.mode !== "bina" || e.button > 0) return;
      x0 = e.clientX; base = e.clientX; moved = 0; pid = e.pointerId;
      stage.classList.add("dragging");
    });
    addEventListener("pointermove", (e) => {
      if (x0 === null || e.pointerId !== pid) return;
      const dx = e.clientX - base;
      moved = Math.max(moved, Math.abs(e.clientX - x0));
      const fr = currentLayer().firstElementChild;
      fr.style.translate = `${clamp(dx * 0.25, -40, 40)}px 0`;
      if (Math.abs(dx) > STEP()) {
        const dir = dx < 0 ? 1 : -1;
        base = e.clientX;
        fr.style.translate = "";
        hideHint();
        stopAuto();
        showView(S.view + dir, dir);
      }
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null; stage.classList.remove("dragging");
      const fr = currentLayer().firstElementChild;
      if (fr.style.translate) { fr.animate([{ translate: fr.style.translate }, { translate: "0px 0" }], { duration: 300, easing: "ease-out" }); fr.style.translate = ""; }
    };
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
    stage.addEventListener("click", (e) => {
      if (S.mode !== "bina" || moved > 8) return;
      const b = e.target.closest(".band");
      const tag = e.target.closest(".tag");
      if (tag) return goPlan(+tag.dataset.f);
      if (!b) return highlightFloor(null);
      const f = +b.dataset.f;
      const touch = matchMedia("(hover: none)").matches;
      if (touch && S.hoverFloor !== f) return highlightFloor(f);
      goPlan(f);
    });
    stage.addEventListener("pointerover", (e) => {
      const b = e.target.closest(".band");
      if (b && matchMedia("(hover: hover)").matches && x0 === null) highlightFloor(+b.dataset.f);
    });
    stage.addEventListener("pointerout", (e) => {
      if (e.target.closest(".band") && !e.relatedTarget?.closest?.(".band, .tag") && matchMedia("(hover: hover)").matches) highlightFloor(null);
    });
  })();
  function hideHint() { $("#dragHint").classList.add("gone"); try { localStorage.setItem("valenza.hint", "1"); } catch (e) {} }

  /* otomatik tur */
  let autoT = null;
  function startAuto() {
    stopAuto(); go("bina");
    $("#miTour").textContent = "Otomatik turu durdur";
    let n = 0;
    autoT = setInterval(() => {
      n++;
      if (n % 5 === 0) setLight(S.light === "gunduz" ? "gece" : "gunduz");
      else showView(S.view + 1, 1);
    }, 6500);
  }
  function stopAuto() { if (autoT) { clearInterval(autoT); autoT = null; $("#miTour").textContent = "Otomatik turu başlat"; } }

  /* ------------------------------------------------------------ kat şeridi */
  function buildStrip() {
    $("#stripFloors").innerHTML = FLOORS.map((f) => {
      if (f.tip === "ticari") return `<li><button class="floor-row" data-f="0"><span class="fname">${f.ad}</span><span class="fsub">Ticari vitrinler</span></button></li>`;
      const n = freeCount(f.no);
      return `<li><button class="floor-row" data-f="${f.no}"><span class="fname">${f.ad}</span>${cellsHTML(f.no)}<span class="fsub">6 daire, ${n} müsait</span></button></li>`;
    }).join("");
    $$(".floor-row").forEach((b) => {
      const f = +b.dataset.f;
      b.addEventListener("mouseenter", () => highlightFloor(f));
      b.addEventListener("mouseleave", () => highlightFloor(null));
      b.addEventListener("focus", () => highlightFloor(f));
      b.addEventListener("click", () => {
        if (f === 0) { const k = VIEWS.findIndex((v) => v.id === "v06-vitrin"); if (k >= 0 && k !== S.view) showView(k, 1); highlightFloor(0); toast("Zemin katta ticari vitrinler yer alıyor."); return; }
        goPlan(f);
      });
    });
  }

  /* ------------------------------------------------------------ kat planı */
  const P = D.plan;
  const svgNS = "http://www.w3.org/2000/svg";
  let vb = [0, 0, P.w, P.h], vbAnim = null;
  function buildPlan() {
    const svg = $("#planSvg");
    svg.setAttribute("viewBox", vb.join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    const polys = UNITS.filter((u) => u.kat === 1).map((u) => u.no);
    svg.innerHTML =
      `<image class="plan-img" href="img/plan/normal-kat-${size()}.webp" x="0" y="0" width="${P.w}" height="${P.h}" preserveAspectRatio="none"/>` +
      polys.map((n) => `<polygon class="unit" data-n="${n}" points="${P.daireler[n].poly.map((p) => p.join(",")).join(" ")}"/>`).join("") +
      polys.map((n) => { const [x, y] = P.daireler[n].etiket; return `<g class="ulabel" data-n="${n}" transform="translate(${x} ${y})"><circle r="88"/><circle class="ring" r="88"/><text>${n}</text></g>`; }).join("");
    const slab = $("#plateSlab");
    slab.innerHTML = Array.from({ length: 7 }, (_, k) => `<i style="transform: translateZ(${-(k + 1) * 5}px); filter: brightness(${0.95 - k * 0.07})"></i>`).join("");
    const mask = `url("${P.siluet || "img/plan/silhouette.png"}")`;
    $$("#plateSlab i").forEach((i) => { i.style.webkitMaskImage = mask; i.style.maskImage = mask; });
    $$("polygon.unit", svg).forEach((p) => {
      const n = +p.dataset.n;
      p.addEventListener("mouseenter", (e) => { p.classList.add("hover"); showTip(e, n); });
      p.addEventListener("mousemove", (e) => moveTip(e));
      p.addEventListener("mouseleave", () => { p.classList.remove("hover"); $("#planTip").hidden = true; });
      p.addEventListener("click", () => openUnit(`${S.floor}-${n}`));
    });
    $("#floorChips").innerHTML = [1, 2, 3].map((k) => `<button data-k="${k}" aria-pressed="false">${k}. kat</button>`).join("");
    $$("#floorChips button").forEach((b) => b.addEventListener("click", () => setFloor(+b.dataset.k)));
    layoutSlab();
  }
  function layoutSlab() {
    // Taban levhası: planın SVG içindeki gerçek konumuna oturtulur (3B görünümde kalınlık verir)
    // clientWidth/Height: 3B dönüşümden etkilenmeyen yerleşim boyutu (getBoundingClientRect eğik kutuyu verir)
    const svg = $("#planSvg"), W = svg.clientWidth, H = svg.clientHeight;
    if (!W) return;
    const s = Math.min(W / vb[2], H / vb[3]);
    const w = P.w * s, h = P.h * s;
    const ox = (W - vb[2] * s) / 2 - vb[0] * s, oy = (H - vb[3] * s) / 2 - vb[1] * s;
    $$("#plateSlab i").forEach((i) => {
      Object.assign(i.style, { left: ox + "px", top: oy + "px", width: w + "px", height: h + "px" });
    });
    // Daire numaraları ekranda en az ~13 px yarıçapta kalsın (telefonda plan küçülünce okunmuyordu)
    const k = Math.max(1, 13 / (88 * s));
    $$("#planSvg .ulabel").forEach((g) => { const [x, y] = P.daireler[g.dataset.n].etiket; g.setAttribute("transform", `translate(${x} ${y}) scale(${k})`); });
  }
  function setFloor(k) {
    S.floor = k;
    $$("#floorChips button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.k === k ? "true" : "false"));
    refreshPlan();
    if (S.unit) { const n = unitById(S.unit).no; openUnit(`${k}-${n}`, true); }
  }
  function refreshPlan() {
    $$("#planSvg polygon.unit").forEach((p) => {
      const id = `${S.floor}-${p.dataset.n}`, st = statusOf(id);
      p.setAttribute("class", `unit ${st}` + (S.unit === id ? " sel" : "") + (S.onlyFree && st !== "musait" ? " faded" : ""));
    });
    $$("#planSvg .ulabel").forEach((g) => {
      const st = statusOf(`${S.floor}-${g.dataset.n}`);
      $(".ring", g).setAttribute("stroke", st === "musait" ? "#7FA88A" : st === "rezerve" ? "#D2A24C" : "#B8554B");
    });
    const all = floorUnits(S.floor);
    $("#planLegend").innerHTML = ["musait", "rezerve", "satildi"].map((s) =>
      `<div><span class="sw" style="background:var(--${s === "musait" ? "ok" : s === "rezerve" ? "hold" : "sold"})"></span>${ST[s]}<span class="n">${all.filter((u) => statusOf(u.id) === s).length}</span></div>`).join("");
  }
  function showTip(e, n) {
    const id = `${S.floor}-${n}`, u = unitById(id), st = statusOf(id), t = $("#planTip");
    t.innerHTML = `<b>Daire ${n}</b>, ${S.floor}. kat <span class="st ${st}">${ST[st]}</span><br>${u.brut} m² brüt, ${u.net} m² net`;
    t.hidden = false; moveTip(e);
  }
  function moveTip(e) { const t = $("#planTip"); t.style.left = e.clientX + "px"; t.style.top = e.clientY + "px"; }
  function zoomTo(target, ms = 750) {
    const from = vb.slice(), t0 = performance.now();
    cancelAnimationFrame(vbAnim);
    const step = (now) => {
      const k = REDUCED ? 1 : Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      vb = from.map((a, i) => a + (target[i] - a) * e);
      $("#planSvg").setAttribute("viewBox", vb.join(" "));
      layoutSlab();
      if (k < 1) vbAnim = requestAnimationFrame(step);
    };
    vbAnim = requestAnimationFrame(step);
  }
  function unitBox(n) {
    // Daireyi, sahnenin çekmece tarafından kapatılmayan kısmına sığdır ve ortala
    // (masaüstünde çekmece sağda, telefonda altta).
    const [x0, y0, x1, y1] = P.daireler[n].kutu, m = 200;
    const st = $("#planStage").getBoundingClientRect();
    let a0 = 0, a1 = st.width, b0 = 0, b1 = st.height;
    const dr = $("#drawer");
    if (!dr.hidden) {
      const d = dr.getBoundingClientRect();
      if (innerWidth >= 900) a1 = Math.min(a1, d.left - 16 - st.left);
      else b1 = Math.min(b1, d.top - 10 - st.top);
    }
    a1 = Math.max(a1, a0 + 80); b1 = Math.max(b1, b0 + 80);
    const k = Math.min((a1 - a0) / (x1 - x0 + 2 * m), (b1 - b0) / (y1 - y0 + 2 * m), 0.9);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return [cx - (a0 + a1) / 2 / k, cy - (b0 + b1) / 2 / k, st.width / k, st.height / k];
  }
  const fullBox = () => [0, 0, P.w, P.h];

  /* ------------------------------------------------------------ daire ayrıntısı */
  function openUnit(id, keepMode) {
    const u = unitById(id);
    if (!u) return;
    if (S.mode !== "plan" && !keepMode) go("plan", { silent: true });
    if (S.floor !== u.kat) { S.floor = u.kat; $$("#floorChips button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.k === u.kat ? "true" : "false")); }
    S.unit = id;
    refreshPlan();
    renderDrawer(u);
    $("#drawer").hidden = false;
    body.classList.add("unit-open");
    $("#planHint").style.opacity = 0;
    requestAnimationFrame(() => zoomTo(unitBox(u.no)));
    setHash(`daire/${id}`);
  }
  function renderDrawer(u) {
    const st = statusOf(u.id);
    const hasTour = u.no === 1 || u.no === 6;
    $("#drawerBody").innerHTML = `
      <h2 class="d-title">Daire ${u.no}</h2>
      <p class="d-floor">${u.kat}. kat, ${roomsLine(u)}</p>
      <span class="badge ${st}">${ST[st]}</span>
      <div class="figs">
        <div class="fig"><b>${u.brut}<small>m²</small></b><span>Brüt alan</span></div>
        <div class="fig"><b>${u.net}<small>m²</small></b><span>Net alan</span></div>
        <div class="fig"><b>${u.bbrut}<small>m²</small></b><span>Balkon</span></div>
      </div>
      <p class="d-facing"><span>Cephe:</span> ${esc(u.cephe)}</p>
      ${ADMIN ? `<div class="adminpick" role="group" aria-label="Durum">${Object.keys(ST).map((s) => `<button class="${s}" data-st="${s}" aria-pressed="${s === st}">${ST[s]}</button>`).join("")}</div>` : ""}
      <div class="d-actions">
        <button class="btn btn-primary" data-act="tour">${hasTour ? "İç mekânı gezin" : "Örnek daireyi gezin"}</button>
        <button class="btn btn-ghost" data-act="bina">Binada katı gösterin</button>
        ${hasContact() ? '<button class="btn btn-ghost" data-act="contact">Bu daire için bilgi alın</button>' : ""}
      </div>
      <p class="d-note">${hasTour ? "İç mekân görselleri 1. kat, daire 1 için hazırlanmıştır; daire 6 bunun simetriğidir." : "İç mekân görselleri 1. kat, daire 1 için hazırlanmıştır; bu dairenin yerleşimi farklıdır."}</p>
      <table class="rooms"><caption>Mekânlar (net m²)</caption><tbody>
        ${u.mekan.map(([a, m]) => `<tr><td>${esc(a)}</td><td class="num">${m}</td></tr>`).join("")}
      </tbody></table>`;
    $$("#drawerBody [data-act]").forEach((b) => b.addEventListener("click", () => {
      const a = b.dataset.act;
      if (a === "tour") go("ic");
      if (a === "bina") { go("bina"); setTimeout(() => highlightFloor(u.kat), 400); }
      if (a === "contact") openContact(`${u.kat}. kat, daire ${u.no}`);
    }));
    $$("#drawerBody [data-st]").forEach((b) => b.addEventListener("click", () => setStatus(u.id, b.dataset.st)));
  }
  function closeUnit() {
    if (!S.unit) return;
    S.unit = null;
    $("#drawer").hidden = true;
    body.classList.remove("unit-open");
    $("#planHint").style.opacity = 1;
    refreshPlan();
    zoomTo(fullBox());
    if (S.mode === "plan") setHash(`plan/${S.floor}`);
  }

  /* ------------------------------------------------------------ liste */
  function buildList() {
    const counts = { hepsi: UNITS.length, musait: 0, rezerve: 0, satildi: 0 };
    UNITS.forEach((u) => counts[statusOf(u.id)]++);
    $("#listFilters").innerHTML = [["hepsi", "Tümü"], ["musait", "Müsait"], ["rezerve", "Rezerve"], ["satildi", "Satıldı"]]
      .map(([k, a]) => `<button data-k="${k}" aria-pressed="${S.filter === k}">${a} (${counts[k]})</button>`).join("");
    $$("#listFilters button").forEach((b) => b.addEventListener("click", () => { S.filter = b.dataset.k; buildList(); }));
    const [key, dir] = S.sort;
    const val = (u) => key === "kat" ? u.kat * 10 + u.no : key === "durum" ? ["musait", "rezerve", "satildi"].indexOf(statusOf(u.id)) : u[key];
    const rows = UNITS.filter((u) => S.filter === "hepsi" || statusOf(u.id) === S.filter)
      .sort((a, b) => { const x = val(a), y = val(b); return (typeof x === "string" ? x.localeCompare(y, "tr") : x - y) * dir; });
    $("#unitRows").innerHTML = rows.map((u) => { const st = statusOf(u.id); return `<tr data-id="${u.id}" tabindex="0">
      <td class="uname"><b>Daire ${u.no}</b><span>${u.kat}. kat</span></td>
      <td class="num">${u.brut} m²</td><td class="num">${u.net} m²</td><td class="num">${u.bbrut} m²</td>
      <td>${esc(u.cephe)}</td><td><span class="st ${st}">${ST[st]}</span></td></tr>`; }).join("") ||
      `<tr><td colspan="6">Bu durumda daire yok. Filtreyi değiştirin.</td></tr>`;
    $$("#unitRows tr[data-id]").forEach((tr) => {
      tr.addEventListener("click", () => openUnit(tr.dataset.id));
      tr.addEventListener("keydown", (e) => { if (e.key === "Enter") openUnit(tr.dataset.id); });
    });
    $$(".units th").forEach((th) => th.setAttribute("aria-sort", th.dataset.sort === key ? (dir > 0 ? "ascending" : "descending") : "none"));
  }
  $$(".units th").forEach((th) => th.addEventListener("click", () => {
    const k = th.dataset.sort; S.sort = [k, S.sort[0] === k ? -S.sort[1] : 1]; buildList();
  }));

  /* ------------------------------------------------------------ iç mekân */
  const R = D.icMekan.odalar;
  const tv = $("#tourView");
  let tImg = null, pan = { x: 0, y: 0, s: 1, w: 0, h: 0, vx: 0, vy: 0 }, panRAF = null, drift = 0, lastInput = 0;
  function buildTour() {
    $("#tourUnit").textContent = D.icMekan.baslik;
    $("#tourMini").innerHTML = `<div class="mini-plan"><img src="img/plan/daire1-mini.webp" alt="1. kat, daire 1 planı">${R.map((r, k) => `<button class="hs" data-k="${k}" style="left:${r.x * 100}%;top:${r.y * 100}%" aria-label="${esc(r.ad)}"></button>`).join("")}</div>`;
    $$("#tourMini .hs").forEach((b) => b.addEventListener("click", () => showRoom(+b.dataset.k)));
    $("#tourStrip").innerHTML = R.map((r, k) => `<button class="thumb" role="option" data-k="${k}" aria-selected="false"><img src="img/ic/${r.id}-T.webp" alt="" loading="lazy"><span>${esc(r.ad)}</span></button>`).join("");
    $$("#tourStrip .thumb").forEach((b) => b.addEventListener("click", () => showRoom(+b.dataset.k)));
  }
  function fitPan(img) {
    const W = tv.clientWidth, H = tv.clientHeight, iw = img.naturalWidth || 2400, ih = img.naturalHeight || 1800;
    const s = Math.max(W / iw, H / ih) * 1.16;
    return { s, w: iw * s, h: ih * s, W, H };
  }
  function applyPan() {
    if (!tImg) return;
    const f = fitPan(tImg);
    pan.x = clamp(pan.x, f.W - f.w, 0); pan.y = clamp(pan.y, f.H - f.h, 0);
    tImg.style.width = f.w + "px"; tImg.style.height = f.h + "px";
    tImg.style.transform = `translate(${pan.x}px, ${pan.y}px)`;
  }
  async function showRoom(k) {
    k = (k + R.length) % R.length; S.room = k;
    const r = R[k];
    const img = new Image(); img.alt = r.ad; img.draggable = false; img.decoding = "async";
    img.src = `img/ic/${r.id}-${size()}.webp`;
    try { await img.decode(); } catch (e) {}
    if (S.room !== k) return;
    img.style.opacity = 0;
    tv.append(img);
    const f = fitPan(img);
    pan.x = (f.W - f.w) / 2; pan.y = (f.H - f.h) / 2;
    const old = tImg; tImg = img; applyPan();
    requestAnimationFrame(() => { img.style.opacity = 1; });
    if (old) setTimeout(() => old.remove(), 800);
    $("#tourRoom").textContent = r.ad;
    $$("#tourMini .hs").forEach((b) => b.classList.toggle("on", +b.dataset.k === k));
    $$("#tourStrip .thumb").forEach((b) => b.setAttribute("aria-selected", +b.dataset.k === k ? "true" : "false"));
    const th = $(`#tourStrip .thumb[data-k="${k}"]`); th && th.scrollIntoView({ block: "nearest", inline: "center", behavior: REDUCED ? "auto" : "smooth" });
    preload(`img/ic/${R[(k + 1) % R.length].id}-${size()}.webp`);
    if (S.mode === "ic") setHash(`ic/${r.id}`);
    drift = 0;
  }
  (function tourDrag() {
    let p0 = null;
    tv.addEventListener("pointerdown", (e) => { p0 = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, t: performance.now() }; tv.setPointerCapture(e.pointerId); pan.vx = pan.vy = 0; lastInput = performance.now(); });
    tv.addEventListener("pointermove", (e) => {
      if (!p0) return;
      const nx = p0.px + (e.clientX - p0.x), ny = p0.py + (e.clientY - p0.y);
      pan.vx = nx - pan.x; pan.vy = ny - pan.y; pan.x = nx; pan.y = ny; applyPan(); lastInput = performance.now();
    });
    const up = () => { p0 = null; };
    tv.addEventListener("pointerup", up); tv.addEventListener("pointercancel", up);
    const loop = () => {
      if (S.mode === "ic" && tImg) {
        if (!p0 && (Math.abs(pan.vx) > 0.1 || Math.abs(pan.vy) > 0.1)) { pan.x += pan.vx; pan.y += pan.vy; pan.vx *= 0.92; pan.vy *= 0.92; applyPan(); }
        else if (!p0 && !REDUCED && performance.now() - lastInput > 2500) {
          drift += 0.0016; const f = fitPan(tImg);
          pan.x = (f.W - f.w) / 2 + Math.sin(drift) * (f.w - f.W) * 0.45; applyPan();
        }
      }
      panRAF = requestAnimationFrame(loop);
    };
    panRAF = requestAnimationFrame(loop);
  })();
  $("#tourPrev").addEventListener("click", () => showRoom(S.room - 1));
  $("#tourNext").addEventListener("click", () => showRoom(S.room + 1));

  /* ------------------------------------------------------------ film ve açılış */
  const portraitNow = () => innerWidth / innerHeight < 0.85;
  function introVideo() {
    const v = $("#introVideo");
    if (REDUCED) { v.pause(); return; } /* demo: azaltılmış harekette döngü oynamaz, yalnız poster görünür */
    const src = portraitNow() ? "video/dongu-dikey.mp4" : "video/dongu-720.mp4"; /* demo: 1080 varyantı boyut için çıkarıldı */
    if (!v.src.endsWith(src)) v.src = src;
    v.play().catch(() => {});
  }
  function film(on) {
    const v = $("#film");
    if (on) {
      const src = portraitNow() ? "video/film-dikey.mp4" : "video/film-1080.mp4";
      if (!v.src.endsWith(src)) v.src = src;
      v.currentTime = 0; v.play().catch(() => {});
    } else v.pause();
  }

  /* ------------------------------------------------------------ iletişim */
  const hasContact = () => !!(AY.whatsapp || AY.telefon || AY.eposta || AY.adres);
  function openContact(about) {
    $("#contactFor").textContent = about ? `Konu: ${about}` : "Valenza hakkında";
    const msg = encodeURIComponent(`Merhaba, Valenza${about ? ` (${about})` : ""} hakkında bilgi almak istiyorum.`);
    const items = [];
    if (AY.whatsapp) items.push(`<a href="https://wa.me/${esc(AY.whatsapp)}?text=${msg}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-chat"/></svg>WhatsApp<span>Mesaj yazın</span></a>`);
    if (AY.telefon) items.push(`<a href="tel:${esc(AY.telefon.replace(/\s/g, ""))}"><svg class="ic"><use href="#i-phone"/></svg>Telefon<span>${esc(AY.telefon)}</span></a>`);
    if (AY.eposta) items.push(`<a href="mailto:${esc(AY.eposta)}?subject=${encodeURIComponent("Valenza")}&body=${msg}"><svg class="ic"><use href="#i-mail"/></svg>E-posta<span>${esc(AY.eposta)}</span></a>`);
    if (AY.adres) items.push(`<a href="https://maps.google.com/?q=${encodeURIComponent(AY.adres)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-pin"/></svg>Satış ofisi<span>${esc(AY.adres)}</span></a>`);
    $("#contactList").innerHTML = items.join("");
    $("#contactSheet").hidden = false;
  }

  /* ------------------------------------------------------------ yönlendirme */
  function setHash(h) { if (location.hash.slice(1) !== h) history.replaceState(null, "", "#" + h); }
  function go(mode, opt = {}) {
    if (mode !== "bina") stopAuto();
    const prev = S.mode;
    S.mode = mode;
    body.className = body.className.replace(/\bmode-\S+/g, "").trim() + " mode-" + mode;
    $$(".tabs button").forEach((b) => b.setAttribute("aria-current", b.dataset.go === mode || (mode === "plan" && b.dataset.go === "plan") ? "page" : "false"));
    if (mode !== "plan") { $("#drawer").hidden = true; $("#planTip").hidden = true; body.classList.remove("unit-open"); }
    if (mode === "intro") { introVideo(); setHash(""); } else $("#introVideo").pause();
    if (mode === "film") film(true); else if (prev === "film") film(false);
    if (mode === "bina") { setHash("bina"); if (!stage.dataset.ready) { stage.dataset.ready = 1; showView(S.view, 1, true); } }
    if (mode === "plan") {
      requestAnimationFrame(layoutSlab);
      if (!opt.silent) { closeUnit(); setHash(`plan/${S.floor}`); }
    }
    if (mode === "liste") { buildList(); setHash("liste"); }
    if (mode === "ic") { if (!tImg) showRoom(S.room); else setHash(`ic/${R[S.room].id}`); }
    if (mode === "film") setHash("film");
    $("#ctaContact").hidden = !hasContact();
  }
  function goPlan(f) {
    if (f === 0) return;
    S.floor = f;
    go("plan", { silent: true });
    $$("#floorChips button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.k === f ? "true" : "false"));
    closeUnitSilently();
    refreshPlan();
    setHash(`plan/${f}`);
  }
  function closeUnitSilently() { S.unit = null; $("#drawer").hidden = true; body.classList.remove("unit-open"); $("#planHint").style.opacity = 1; vb = fullBox(); $("#planSvg").setAttribute("viewBox", vb.join(" ")); layoutSlab(); }
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    const [a, b] = h.split("/");
    if (a === "bina") go("bina");
    else if (a === "plan") goPlan(clamp(+b || 1, 1, 3));
    else if (a === "daire" && unitById(b)) { go("plan", { silent: true }); openUnit(b); }
    else if (a === "liste") go("liste");
    else if (a === "ic") { const k = R.findIndex((r) => r.id === b); if (k >= 0) S.room = k; go("ic"); if (k >= 0 && tImg) showRoom(k); }
    else if (a === "film") go("film");
    else go("intro");
  }

  function refreshStatusViews() {
    buildStrip();
    layers.forEach((L) => $$(".tag", L).forEach((t) => (t.innerHTML = tagHTML(+t.dataset.f))));
    refreshPlan();
    if (S.unit) renderDrawer(unitById(S.unit));
    if (S.mode === "liste") buildList();
  }

  /* ------------------------------------------------------------ yönetici */
  let ADMIN = params.has("yonetici");
  function setAdmin(on) {
    ADMIN = on; $("#adminBar").hidden = !on;
    $("#miAdmin").textContent = on ? "Yönetici modunu kapat" : "Yönetici modu";
    if (S.unit) renderDrawer(unitById(S.unit));
    if (on) toast("Yönetici modu açıldı");
  }
  $("#adminExit").addEventListener("click", () => setAdmin(false));
  $("#adminSave").addEventListener("click", () => {
    const ordered = {};
    UNITS.forEach((u) => (ordered[u.id] = statusOf(u.id)));
    const txt = "/* Daire durumları. Değerler: musait, rezerve, satildi.\n   Anahtar: \"kat-daire\" (ör. \"2-3\" = 2. kat, daire 3). Tarih değişince cihazlardaki eski kayıtların yerine geçer. */\n" +
      `window.VALENZA_DURUM = {\n  guncelleme: "${localISO()}",\n  daireler: ${JSON.stringify(ordered, null, 4).replace(/\n}/, "\n  }")}\n};\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], { type: "text/javascript" }));
    a.download = "durumlar.js"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("durumlar.js indirildi. Uygulama klasöründeki js/durumlar.js ile değiştirin.");
  });

  /* ------------------------------------------------------------ menü, yükleme, paylaşım */
  let installEvt = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; $("#miInstall").hidden = false; });
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const standalone = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone;
  void standalone; /* demo: iOS "Ana ekrana ekle" önerisi gösterilmez */
  const menu = $("#moreMenu"), more = $("#btnMore");
  const toggleMenu = (on) => { menu.hidden = !on; more.setAttribute("aria-expanded", on ? "true" : "false"); };
  more.addEventListener("click", (e) => { e.stopPropagation(); toggleMenu(menu.hidden); });
  addEventListener("click", (e) => { if (!menu.hidden && !e.target.closest("#moreMenu")) toggleMenu(false); });
  $("#miInstall").addEventListener("click", async () => {
    toggleMenu(false);
    if (installEvt) { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; $("#miInstall").hidden = true; }
    else if (isIOS) $("#iosSheet").hidden = false;
  });
  $("#miShare").addEventListener("click", async () => {
    toggleMenu(false);
    const url = location.href.startsWith("file:") ? null : location.href;
    if (!url) return toast("Paylaşım için uygulamanın internette yayında olması gerekir.");
    if (navigator.share) navigator.share({ title: "Valenza", text: "Valenza sanal satış ofisi (portfolyo demosu)", url }).catch(() => {});
    else { navigator.clipboard?.writeText(url); toast("Bağlantı kopyalandı"); }
  });
  $("#miTour").addEventListener("click", () => { toggleMenu(false); autoT ? stopAuto() : startAuto(); });
  $("#miAdmin").addEventListener("click", () => { toggleMenu(false); setAdmin(!ADMIN); });
  $("#btnFull").addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {});
  });

  /* ------------------------------------------------------------ olaylar */
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
  $$("[data-light]").forEach((b) => b.addEventListener("click", () => { stopAuto(); setLight(b.dataset.light); }));
  $$("[data-close]").forEach((b) => b.addEventListener("click", () => ($("#" + b.dataset.close).hidden = true)));
  $("#prevView").addEventListener("click", () => { stopAuto(); hideHint(); showView(S.view - 1, -1); });
  $("#nextView").addEventListener("click", () => { stopAuto(); hideHint(); showView(S.view + 1, 1); });
  $("#drawerClose").addEventListener("click", closeUnit);
  $("#ctaContact").addEventListener("click", () => openContact(S.unit ? `${unitById(S.unit).kat}. kat, daire ${unitById(S.unit).no}` : ""));
  $("#onlyFree").addEventListener("change", (e) => { S.onlyFree = e.target.checked; refreshPlan(); });
  $("#btn3d").addEventListener("click", () => {
    S.is3d = !S.is3d;
    $("#plate").classList.toggle("is-3d", S.is3d);
    $("#planStage").classList.toggle("is-3d", S.is3d);
    $("#btn3d").setAttribute("aria-pressed", S.is3d ? "true" : "false");
    layoutSlab();
  });
  $("#planStage").addEventListener("click", (e) => { if (!e.target.closest("polygon.unit") && S.unit) closeUnit(); });
  addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "Y" || e.key === "y")) return setAdmin(!ADMIN);
    if (e.target.closest("input, textarea")) return;
    if (e.key === "Escape") {
      if (!$("#contactSheet").hidden) return ($("#contactSheet").hidden = true);
      if (!$("#iosSheet").hidden) return ($("#iosSheet").hidden = true);
      if (S.unit) return closeUnit();
      if (S.mode !== "intro" && S.mode !== "bina") return go("bina");
    }
    if (S.mode === "bina") {
      if (e.key === "ArrowRight") { hideHint(); showView(S.view + 1, 1); }
      if (e.key === "ArrowLeft") { hideHint(); showView(S.view - 1, -1); }
      if (["1", "2", "3"].includes(e.key)) goPlan(+e.key);
    }
    if (S.mode === "ic") { if (e.key === "ArrowRight") showRoom(S.room + 1); if (e.key === "ArrowLeft") showRoom(S.room - 1); }
    if (e.key === "n" || e.key === "N") setLight(S.light === "gunduz" ? "gece" : "gunduz");
  });
  addEventListener("hashchange", route);
  let rT;
  addEventListener("resize", () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      const v = VIEWS[S.view]; layout(currentLayer(), v);
      const o = layers[1 - front]; const ov = VIEWS.find((x) => x.id === o.dataset.v); if (ov) layout(o, ov);
      applyPan(); layoutSlab();
      if (S.unit) zoomTo(unitBox(unitById(S.unit).no), 1);
      if (S.mode === "intro") introVideo();
    }, 120);
  });

  /* kiosk: kimse dokunmazsa açılışa dön */
  if (KIOSK && AY.kioskBekleme > 0) {
    let idle;
    const reset = () => { clearTimeout(idle); idle = setTimeout(() => { if (S.mode !== "intro" && !autoT) { setLight("gunduz"); go("intro"); } }, AY.kioskBekleme * 1000); };
    ["pointerdown", "keydown", "wheel"].forEach((ev) => addEventListener(ev, reset, { passive: true }));
    reset();
    $("#miAdmin").hidden = !ADMIN;
  }

  /* ------------------------------------------------------------ başlat */
  $("#introLede").textContent = "Konut katlarında 18 daire, zemin katta ticari vitrinler ve kapalı otopark. Binayı gezin, katınızı ve dairenizi seçin.";
  $("#viewDots").innerHTML = VIEWS.map((v, k) => `<button aria-label="${esc(v.ad)}" aria-current="${k === 0}"></button>`).join("");
  $$("#viewDots button").forEach((b, k) => b.addEventListener("click", () => { stopAuto(); hideHint(); showView(k, k > S.view ? 1 : -1); }));
  try { if (localStorage.getItem("valenza.hint")) $("#dragHint").classList.add("gone"); } catch (e) {}
  buildStrip(); buildPlan(); setFloor(1); buildTour();
  $("#ctaContact").hidden = !hasContact();
  setAdmin(ADMIN);
  if (ADMIN) toast("Yönetici modu açık");
  route();
  if (S.mode !== "bina") { stage.dataset.ready = 1; showView(0, 1, true); }
  /* Portfolyo demosu: servis çalışanı kayıtlı değil (ziyaretçinin önbelleğini doldurmasın), uygulama kurulumu kapalı. */

  /* ------------------------------------------------------------ portfolyo demosu şeridi */
  const demoBar = $("#demoBar");
  const demoOff = () => { body.classList.remove("demo-on"); demoBar.hidden = true; };
  try { if (params.get("serit") === "0" || sessionStorage.getItem("valenza.demoBar") === "0") demoOff(); } catch (e) {}
  $("#demoClose").addEventListener("click", () => { demoOff(); try { sessionStorage.setItem("valenza.demoBar", "0"); } catch (e) {} });
})();
