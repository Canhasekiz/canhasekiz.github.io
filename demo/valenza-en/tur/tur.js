/* Etkileşimli daire turu. Her render bir düzlem olarak yatay eksende döndürülür; düşey çizgiler düşey kalır.
   Kütüphane yok, file:// üzerinden de çalışır. Veriler veri.js içindedir. */
(function () {
'use strict';
var V = window.TUR, GOMULU = window.parent !== window, $ = function (id) { return document.getElementById(id); };
var ACI = (V.aci || 80) * Math.PI / 180;   // renderların yaklaşık yatay görüş açısı
var DONUS = .6;                        // kaydırmanın ne kadarı dönüş, ne kadarı kayma
var PAY = 1.25, ENYAKIN = 2.4;           // sürüklerken izin verilen kendiliğinden yakınlaşma; en çok yakınlaşma
var ORAN = V.oran || 16 / 9;
var sahne = $('sahne'), kapiKat = $('kapilar');
var azHareket = matchMedia('(prefers-reduced-motion:reduce)');

var kareler = {}, sira = [];
V.odalar.forEach(function (o) {
  o.kareler.forEach(function (k, i) {
    kareler[k[0]] = { id: k[0], oda: o, no: i, x: k[1], y: k[2], yon: k[3], bas: k[4] || .5, hash: o.id + (i ? '-' + (i + 1) : '') };
    sira.push(k[0]);
  });
});
function hashKare(h) { if (kareler[h]) return h; for (var i = 0; i < sira.length; i++) if (kareler[sira[i]].hash === h) return sira[i]; return null; }

/* ---------- görüntü geometrisi ---------- */
var vw, vh, W, H, D;
function olc() {
  vw = sahne.clientWidth || 1; vh = sahne.clientHeight || 1;
  W = Math.max(vw, vh * ORAN) * 1.002; H = W / ORAN; D = W / 2 / Math.tan(ACI / 2);
}
/* Görüntü düzlemi (merkezli x, y) -> ekran. (u, v) ekran ortasına gelir, z yakınlaşma. */
function izdusum(u, v, z) {
  var cx = (u - .5) * W, cy = (v - .5) * H, t = DONUS * Math.atan(cx / D), c = Math.cos(t), s = Math.sin(t), f = D * z;
  var a = [f * c, 0, -f * D * s], b = [0, f, 0], w = [s, 0, D * c];
  var cw = w[0] * cx + w[2], tx = vw / 2 - (a[0] * cx + a[2]) / cw, ty = vh / 2 - f * cy / cw;
  return [a[0] + tx * w[0], a[2] + tx * w[2], ty * w[0], b[1], ty * w[2], w[0], w[2]];   // X=(m0x+m1)/w  Y=(m2x+m3y+m4)/w  w=m5x+m6
}
function ekran(m, u, v) { var x = (u - .5) * W, y = (v - .5) * H, w = m[5] * x + m[6]; return [(m[0] * x + m[1]) / w, (m[2] * x + m[3] * y + m[4]) / w]; }
function ters(m, X, Y) { var x = (X * m[6] - m[1]) / (m[0] - X * m[5]); return [x, (Y * (m[5] * x + m[6]) - m[2] * x - m[4]) / m[3]]; }
function dolu(u, v, z) {   // ekranın dört köşesi de görüntünün içinde mi
  var m = izdusum(u, v, z), e = -.4;   // kenarda saç teli kadar boşluk kalmasın
  for (var i = 0; i < 4; i++) {
    var p = ters(m, i & 1 ? vw : 0, i & 2 ? vh : 0);
    if (Math.abs(p[0]) > W / 2 + e || Math.abs(p[1]) > H / 2 + e) return false;
  }
  return true;
}
function ikiye(iyi, kotu, sina) { for (var i = 0; i < 18; i++) { var o = (iyi + kotu) / 2; if (sina(o)) iyi = o; else kotu = o; } return iyi; }
function sinirla(g) {
  g.z = Math.min(ENYAKIN, Math.max(1, g.z));
  g.u = Math.min(1, Math.max(0, g.u)); g.v = Math.min(1, Math.max(0, g.v));
  var zp = Math.max(g.z, PAY);
  if (!dolu(g.u, .5, zp)) g.u = ikiye(.5, g.u, function (q) { return dolu(q, .5, zp); });
  if (!dolu(g.u, g.v, zp)) g.v = ikiye(.5, g.v, function (q) { return dolu(g.u, q, zp); });
  g.ze = dolu(g.u, g.v, g.z) ? g.z : ikiye(zp, g.z, function (q) { return dolu(g.u, g.v, q); });
  return g;
}

function topla(g) {   // uzaklaşırken kenarda takılma: istenen yakınlık sağlanana kadar ortaya dön
  sinirla(g);
  if (g.ze <= g.z + .001) return;
  var du = g.u - .5, dv = g.v - .5, z = g.z;
  if (vw / W > .75) { var s = ikiye(0, 1, function (q) { return dolu(.5 + du * q, .5 + dv * q, z); }); g.u = .5 + du * s; g.v = .5 + dv * s; }
  else {              // dar ekranda yatay yer korunur, yalnız düşeyde ortalanır
    if (!dolu(g.u, .5, z)) z = ikiye(PAY, z, function (q) { return dolu(g.u, .5, q); }) + .0005;
    g.v = .5 + dv * ikiye(0, 1, function (q) { return dolu(g.u, .5 + dv * q, z); });
  }
  sinirla(g);
}

/* ---------- katmanlar ---------- */
var aktif = null, surum = 0;           // aktif: {kare, el, img, g:{u,v,z,ze}, olcek}
function ciz(k) {
  sinirla(k.g);
  var m = izdusum(k.g.u, k.g.v, k.g.ze), q = 1 / k.olcek, x0 = -W / 2, y0 = -H / 2;
  k.m = m;
  if (k.img) {
    k.img.style.width = W * k.olcek + 'px'; k.img.style.height = H * k.olcek + 'px';
    k.img.style.transform = 'matrix3d(' + [m[0] * q, m[2] * q, 0, m[5] * q, 0, m[3] * q, 0, 0, 0, 0, 1, 0,
      m[0] * x0 + m[1], m[2] * x0 + m[3] * y0 + m[4], 0, m[5] * x0 + m[6]].map(function (n) { return n.toFixed(9); }).join() + ')';
  }
  if (k === aktif) kapilariKoy(m);
}
var netTimer;
function netle() {   // hareket durunca görüntüyü o yakınlıkta yeniden boyutla: her tarayıcıda keskin kalır
  clearTimeout(netTimer);
  netTimer = setTimeout(function () { if (aktif && !surukleme && !atalet) { aktif.olcek = aktif.g.ze; ciz(aktif); } }, 160);
}
function yenile() { if (aktif) { ciz(aktif); netle(); } }

var hazir = {};                        // ad -> {im, soz, bitti}
function yukle(ad, oncelik) {
  if (hazir[ad]) { if (oncelik) hazir[ad].im.fetchPriority = oncelik; return hazir[ad].soz; }
  var h = hazir[ad] = { im: new Image(), bitti: false }, im = h.im;
  im.alt = ''; im.draggable = false; im.decoding = 'async'; im.fetchPriority = oncelik || 'low';
  h.soz = new Promise(function (ok, hata) {
    h.birak = function () { im.onload = im.onerror = null; im.src = ''; delete hazir[ad]; hata(new Error(ad)); };
    im.onload = function () { h.bitti = true; var son = function () { ok(im); }; if (im.decode) im.decode().then(son, son); else son(); };
    im.onerror = function () { delete hazir[ad]; hata(new Error(ad)); };
  });
  im.src = 'kare/' + ad + '.webp';
  return h.soz;
}
function digerleriniBirak(ad) {        // seçilen oda, arka plandaki indirmeleri beklemesin
  Object.keys(hazir).forEach(function (n) { if (n !== ad && !hazir[n].bitti) hazir[n].birak(); });
}
function azVeri() { return navigator.connection && navigator.connection.saveData; }
function buyut(k) {
  if (k.buyuk || !(W * (window.devicePixelRatio || 1) * k.g.ze > 1920) || (azVeri() && k.g.ze < 1.3)) return;
  k.buyuk = true;
  yukle(k.kare.id).then(function (im) {
    if (k !== aktif || k.img === im) return;
    var eski = k.img; k.img = im; ciz(k); k.el.appendChild(im);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (eski.parentNode === k.el) k.el.removeChild(eski); }); });
  }, function () { k.buyuk = false; });
}

/* ---------- geçiş ---------- */
function yumusak(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function canlandir(sure, adim) {
  return new Promise(function (bitti) {
    var b = performance.now();
    (function kare(s) { var t = Math.min(1, Math.max(0, (s - b) / sure)); adim(t); if (t < 1) requestAnimationFrame(kare); else bitti(); })(b);
  });
}
var beklemeTimer, bekleyen = false;
function vazgec() {                    // görüntüsü henüz gelmemiş oda isteğini iptal et
  if (!bekleyen) return;
  surum++; bekleyen = false; clearTimeout(beklemeTimer); durum('');
  if (aktif) hashYaz(aktif.kare);
}
function git(id, kapi) {
  if (aktif && aktif.kare.id === id) { vazgec(); hashYaz(aktif.kare); return Promise.resolve(); }
  var no = ++surum, k = kareler[id];
  clearTimeout(beklemeTimer); durum(''); bekleyen = true; digerleriniBirak(id + '-k');
  beklemeTimer = setTimeout(function () { if (no === surum) durum(k.oda.ad + ' is loading'); }, 400);
  return yukle(id + '-k', 'high').then(function (im) {
    if (no !== surum) return;
    clearTimeout(beklemeTimer); durum(''); bekleyen = false;
    return gecis(k, hazir[id] && hazir[id].bitti ? hazir[id].im : im, kapi);
  }, function () {
    if (no !== surum) return;
    clearTimeout(beklemeTimer); bekleyen = false; oynat(false);
    if (!aktif) { durum('The image could not be loaded. Please check your connection.', id); return; }
    durum(k.oda.ad + ' image could not be loaded. Please check your connection and try again.'); hashYaz(aktif.kare); onden(aktif.kare); buyut(aktif);
    setTimeout(function () { if (no === surum) durum(''); }, 5000);
  });
}
var gecen = null;
function basU(k) { return vw / W > .75 ? .5 : k.bas; }   // dar ekranda odanın en iyi yeri ortada açılır
function gecis(k, im, kapi) {
  if (gecen) gecen.bitir();
  durdurAtalet();
  var eski = aktif, el = document.createElement('div'); el.className = 'kat'; el.appendChild(im);
  var yeni = { kare: k, el: el, img: im, olcek: 1, g: { u: basU(k), v: .5, z: 1 } };
  aktif = yeni; arayuz(k); hashYaz(k);
  sahne.insertBefore(el, kapiKat);
  if (!eski) { ciz(yeni); buyut(yeni); onden(k); if (oynuyor) sahneOyna(oynuyor); return; }
  ipucuGitti(); if (dar.matches && !oynuyor) planAc(false);
  var hareket = !azHareket.matches, bas = { u: eski.g.u, v: eski.g.v, z: eski.g.ze };
  var hedef = kapi ? { u: kapi[0], v: kapi[1], z: 2.1 } : { u: bas.u, v: bas.v, z: bas.z };
  var sure = !hareket ? 250 : kapi ? 850 : 520, gecBas = kapi && hareket ? .42 : 0, kapali = false;
  el.style.opacity = 0; kapiKat.classList.add('gizli');
  var bu = gecen = { bitir: function () {
    if (kapali) return; kapali = true; eski.el.remove(); el.style.opacity = ''; yeni.g.z = 1; ciz(yeni);
    if (gecen === bu) gecen = null;
    if (aktif === yeni) { kapiKat.classList.remove('gizli'); buyut(yeni); onden(k); }
  } };
  return canlandir(sure, function (t) {
    if (kapali) return;
    var e = yumusak(t), f = Math.max(0, (t - gecBas) / (1 - gecBas));
    if (hareket && kapi) { eski.g = { u: bas.u + (hedef.u - bas.u) * e, v: bas.v + (hedef.v - bas.v) * e, z: bas.z + (hedef.z - bas.z) * e }; ciz(eski); }
    yeni.g.z = hareket ? 1 + .1 * (1 - yumusak(f)) : 1; ciz(yeni);
    el.style.opacity = f;
  }).then(bu.bitir);
}
function onden(k) {   // gidilebilecek kareleri önden yükle
  var ad = k.oda.kareler.map(function (x) { return x[0]; }).concat((V.kapilar[k.id] || []).map(function (x) { return x[2]; }));
  if (azVeri()) return;
  setTimeout(function () { if (aktif && aktif.kare === k && !bekleyen) ad.forEach(function (a) { yukle(a + '-k').catch(function () {}); }); }, 300);
}

/* ---------- kapılar ---------- */
var kapiler = [];
function kapilariYap(k) {
  kapiKat.textContent = '';
  kapiler = (V.kapilar[k.id] || []).map(function (p) {
    var b = document.createElement('button'), ad = kareler[p[2]].oda.ad;
    b.type = 'button'; b.className = 'kapi';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg><b></b>';
    b.querySelector('b').textContent = ad; b.setAttribute('aria-label', ad + ', go there');
    b.addEventListener('click', function () { oynat(false); git(p[2], p); odakla(); });
    kapiKat.appendChild(b);
    return { el: b, u: p[0], v: p[1], w: 0 };
  });
  kapiler.forEach(function (p) { p.w = p.el.offsetWidth; });
}
var engel = { ust: 0, alt: [] };       // etiketler başlığın, planın ve küçük resimlerin altına girmez
function engelOlc() {
  engel.ust = document.querySelector('.ust').getBoundingClientRect().bottom;
  engel.alt = [$('plan-kutu'), $('acilar'), $('odalar')].map(function (e) { return e.getBoundingClientRect(); }).filter(function (d) { return d.width && d.top > vh * .3; });
}
function kapilariKoy(m) {
  var konan = [];
  kapiler.forEach(function (p) {
    var e = ekran(m, p.u, p.v), y = p.w / 2;
    var gor = e[0] > -8 && e[0] < vw + 8 && e[1] > 0 && e[1] < vh;
    // kenardaki kapının etiketi ekranın içinde kalır
    var x = Math.min(vw - y - 8, Math.max(y + 8, e[0])), Y = Math.max(e[1], engel.ust + 30);
    engel.alt.forEach(function (k) { if (x + y > k.left - 8 && x - y < k.right + 8) Y = Math.min(Y, k.top - 30); });
    for (var i = 0, say = 0; i < konan.length; i++) if (gor && Math.abs(konan[i][0] - x) < konan[i][2] + y + 4 && Math.abs(konan[i][1] - Y) < 46) {
      if (konan[i][1] - 46 >= engel.ust + 26) Y = konan[i][1] - 46;   // etiketler üst üste binmez: yukarı, yer yoksa yana
      else { var sg = konan[i][0] + konan[i][2] + y + 8; x = sg + y < vw - 8 ? sg : konan[i][0] - konan[i][2] - y - 8; }
      i = -1; if (++say > 20) break;
    }
    if (gor) konan.push([x, Y, y]);
    p.el.style.visibility = gor ? '' : 'hidden';
    p.el.style.transform = 'translate(' + (x - y).toFixed(1) + 'px,' + (Y - 22).toFixed(1) + 'px)';
  });
}

/* ---------- arayüz ---------- */
function durum(yazi, yeniden) {
  $('durum').firstElementChild.textContent = yazi; $('durum').hidden = !yazi;
  $('b-yeniden').hidden = !yeniden; $('b-yeniden').onclick = function () { git(yeniden); odakla(); };
}
window.addEventListener('online', function () { if (!$('b-yeniden').hidden) $('b-yeniden').click(); });
function odakla() { sahne.focus({ preventScroll: true }); }
/* Satış ofisi gibi bir sayfanın içinde (iframe) açılınca iki yönlü haberleşme */
function haber(tip, ek) { if (GOMULU) window.parent.postMessage(Object.assign({ tur: 1, tip: tip }, ek), '*'); }
if (GOMULU) {
  document.documentElement.classList.add('gomulu');
  window.addEventListener('message', function (e) {
    var m = e.data; if (e.source !== window.parent || !m || m.tur !== 1) return;
    if (m.tip === 'pay') { ['ust', 'alt', 'sol', 'sag'].forEach(function (n) { document.documentElement.style.setProperty('--pay-' + n, (+m[n] || 0) + 'px'); }); engelOlc(); yenile(); }
    else if (m.tip === 'dur') oynat(false);
    else if (m.tip === 'tus') document.dispatchEvent(new KeyboardEvent('keydown', { key: String(m.tus), bubbles: true, cancelable: true }));
    else if (m.tip === 'git') { var id = hashKare(String(m.yer)); if (id) { oynat(false); git(id); } else if (aktif) hashYaz(aktif.kare); }
  });
  ['pointerdown', 'keydown', 'wheel'].forEach(function (n) { window.addEventListener(n, function () { haber('dokundu'); }, { passive: true, capture: true }); });
}
function hashYaz(k) {
  haber('oda', { yer: k.hash });
  if (location.hash !== '#' + k.hash) history.replaceState(null, '', '#' + k.hash);
}
function arayuz(k) {
  document.querySelector('.ust').hidden = false;
  $('oda-adi').textContent = k.oda.ad; $('oda-alan').textContent = k.oda.alan || '';
  document.title = k.oda.ad + ' · ' + V.ad + ' · Interactive Apartment Tour';
  kapilariYap(k);
  odaDugme.forEach(function (d) {
    var s = d.oda === k.oda; d.el.setAttribute('aria-current', s); d.poly.classList.toggle('secili', s);
    if (s) { var u = $('odalar'), r = d.el.parentNode; u.scrollTo({ left: r.offsetLeft - (u.clientWidth - r.offsetWidth) / 2, behavior: azHareket.matches ? 'auto' : 'smooth' }); }
  });
  var a = $('acilar');
  if (a.dataset.oda !== k.oda.id) {
    a.dataset.oda = k.oda.id; a.textContent = ''; a.hidden = k.oda.kareler.length < 2;
    k.oda.kareler.forEach(function (x, i) {
      var b = document.createElement('button'), im = new Image();
      b.type = 'button'; b.dataset.kare = x[0]; b.setAttribute('aria-label', k.oda.ad + ', view ' + (i + 1));
      im.alt = ''; im.src = 'kare/' + x[0] + '-t.webp'; b.appendChild(im);
      b.addEventListener('click', function () { oynat(false); git(x[0]); });
      a.appendChild(b);
    });
  }
  [].forEach.call(a.children, function (b) { b.setAttribute('aria-pressed', b.dataset.kare === k.id); });
  noktalar.forEach(function (n) { n.el.classList.toggle('secili', n.id === k.id); });
  var r = 170, yarim = 36, uc = function (d) { var t = (k.yon + d) * Math.PI / 180; return (k.x + r * Math.sin(t)).toFixed(1) + ' ' + -(k.y + r * Math.cos(t)).toFixed(1); };
  koni.setAttribute('d', 'M' + k.x + ' ' + -k.y + 'L' + uc(-yarim) + 'A' + r + ' ' + r + ' 0 0 1 ' + uc(yarim) + 'Z');
  koni.setAttribute('clip-path', 'url(#kirp-' + k.oda.id + ')');
  engelOlc();
}

/* ---------- kat planı ---------- */
var odaDugme = [], noktalar = [], koni;
function svg(ad, oz, ust) { var e = document.createElementNS('http://www.w3.org/2000/svg', ad); for (var n in oz) e.setAttribute(n, oz[n]); (ust || $('plan')).appendChild(e); return e; }
function cokgen(p, sinif) { return svg('polygon', { points: p.map(function (n) { return n[0] + ',' + -n[1]; }).join(' '), 'class': sinif }); }
function kur() {
  var hepsi = [].concat.apply([], V.odalar.map(function (o) { return o.kose; }).concat(V.bos.map(function (b) { return b.kose; }), V.balkon));
  var xs = hepsi.map(function (n) { return n[0]; }), ys = hepsi.map(function (n) { return -n[1]; }), p = 14;
  var x0 = Math.min.apply(0, xs) - p, y0 = Math.min.apply(0, ys) - p;
  $('plan').setAttribute('viewBox', [x0, y0, Math.max.apply(0, xs) + p - x0, Math.max.apply(0, ys) + p - y0].join(' '));
  $('plan').setAttribute('aria-label', 'Floor plan. You can also move to a room from the room list below.');
  if (V.planResim) {   // çizim yerine döşeli plan görseli; oda alanları üstünde saydam durur
    var R = V.planResim; $('plan').classList.add('resimli');
    svg('image', { href: R[0], x: R[1], y: -R[2], width: R[3], height: R[4], preserveAspectRatio: 'none' });
    $('plan').setAttribute('viewBox', [R[1], -R[2], R[3], R[4]].join(' '));
  }
  V.balkon.forEach(function (b) { cokgen(b, 'balkon'); }); V.bos.forEach(function (b) { svg('title', {}, cokgen(b.kose, 'bos')).textContent = b.ad; });
  V.odalar.forEach(function (o) {
    var poly = cokgen(o.kose, 'oda'), li = document.createElement('li'), b = document.createElement('button');
    svg('title', {}, poly).textContent = o.ad;
    svg('polygon', { points: poly.getAttribute('points') }, svg('clipPath', { id: 'kirp-' + o.id }));
    b.addEventListener('click', function () { oynat(false); git(aktif && aktif.kare.oda === o ? aktif.kare.id : o.kareler[0][0]); });
    poly.addEventListener('click', function (e) {   // planda dokunulan yere en yakın görünüş
      var t = new DOMPoint(e.clientX, e.clientY).matrixTransform($('plan').getScreenCTM().inverse());
      var enYakin = o.kareler.slice().sort(function (a, c) { return Math.hypot(a[1] - t.x, -a[2] - t.y) - Math.hypot(c[1] - t.x, -c[2] - t.y); })[0];
      oynat(false); git(enYakin[0]);
    });
    b.type = 'button'; b.textContent = o.ad; li.appendChild(b); $('odalar').appendChild(li);
    odaDugme.push({ oda: o, el: b, poly: poly });
  });
  V.aciklik.forEach(function (a) { svg('line', { x1: a[0], y1: -a[1], x2: a[2], y2: -a[3], 'class': 'aciklik' }); });
  koni = svg('path', { 'class': 'koni' });
  sira.forEach(function (id) {
    var k = kareler[id], c = svg('circle', { cx: k.x, cy: -k.y, r: 26, 'class': 'nokta' });
    svg('title', {}, c).textContent = k.oda.ad + ', view ' + (k.no + 1);
    c.addEventListener('click', function () { oynat(false); git(id); });
    noktalar.push({ id: id, el: c });
  });
  $('not').textContent = V.not;
  var vb = $('plan').getAttribute('viewBox').split(' ');
  document.documentElement.style.setProperty('--plan-en', Math.round(Math.min(250, 290 * vb[2] / vb[3])) + 'px');
  document.documentElement.style.setProperty('--plan-oran', vb[2] / vb[3]);
}
var dar = matchMedia('(max-width:860px),(max-height:480px)');
function planAc(acik) { document.body.classList.toggle('plan-acik', acik); $('b-plan').setAttribute('aria-expanded', acik); engelOlc(); if (aktif) ciz(aktif); }
function darDegisti() { planAc(!dar.matches); }
if (dar.addEventListener) dar.addEventListener('change', darDegisti); else dar.addListener(darDegisti);

/* ---------- sürükleme, yakınlaşma ---------- */
var isaretler = {}, surukleme = null, atalet = 0, hiz = [0, 0];
function ipucuGitti() { $('ipucu').classList.add('gitti'); }
function kaydir(dx, dy) { var g = aktif.g; g.u -= dx / (W * g.ze); g.v -= dy / (H * g.ze); ciz(aktif); }
function yakinlas(z, X, Y) {   // (X, Y) altındaki nokta yerinde kalır
  if (!aktif || gecen) return;
  var g = aktif.g, uzak = z < g.ze, p = ters(aktif.m, X, Y), u = p[0] / W + .5, v = p[1] / H + .5;
  z = Math.min(ENYAKIN, Math.max(1, z));
  g.u = u - (X - vw / 2) / (W * z); g.v = v - (Y - vh / 2) / (H * z); g.z = z;
  for (var i = 0; i < 3; i++) { sinirla(g); var e = ekran(izdusum(g.u, g.v, g.ze), u, v); g.u += (e[0] - X) / (W * g.ze); g.v += (e[1] - Y) / (H * g.ze); }
  if (uzak) topla(g);
  yenile(); buyut(aktif); ipucuGitti();
}
function durdurAtalet() { if (atalet) cancelAnimationFrame(atalet); atalet = 0; }
sahne.addEventListener('pointerdown', function (e) {
  if (e.button || !aktif) return;
  oynat(false); durdurAtalet();
  isaretler[e.pointerId] = [e.clientX, e.clientY];
  var n = Object.keys(isaretler).length;
  surukleme = n === 1 ? { x: e.clientX, y: e.clientY, oldu: false, t: e.timeStamp } : { oldu: true, iki: true };
  hiz = [0, 0];
});
sahne.addEventListener('pointermove', function (e) {
  var p = isaretler[e.pointerId]; if (!p || !surukleme || !aktif) return;
  if (e.pointerType === 'mouse' && !e.buttons) return birak(e);
  if (gecen) {   // geçiş sürerken yalnız konumu izle; bitince görüntü sıçramasın
    isaretler[e.pointerId] = [e.clientX, e.clientY]; surukleme.x = e.clientX; surukleme.y = e.clientY; surukleme.t = e.timeStamp; hiz = [0, 0]; return;
  }
  var ids = Object.keys(isaretler), dx = e.clientX - p[0], dy = e.clientY - p[1];
  if (!surukleme.oldu) {
    if (Math.hypot(e.clientX - surukleme.x, e.clientY - surukleme.y) < 6) return;
    surukleme.oldu = true; sahne.classList.add('tutuldu'); ipucuGitti();
    try { sahne.setPointerCapture(e.pointerId); } catch (_) {}
  }
  if (ids.length > 1) {
    var o = isaretler[ids[0] === String(e.pointerId) ? ids[1] : ids[0]];
    var once = Math.hypot(p[0] - o[0], p[1] - o[1]), simdi = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
    isaretler[e.pointerId] = [e.clientX, e.clientY];
    kaydir(dx / 2, dy / 2);
    if (once > 10) yakinlas(aktif.g.ze * simdi / once, (e.clientX + o[0]) / 2, (e.clientY + o[1]) / 2);
    return;
  }
  isaretler[e.pointerId] = [e.clientX, e.clientY];
  var dt = Math.max(1, e.timeStamp - surukleme.t); surukleme.t = e.timeStamp;
  hiz = [.7 * hiz[0] + .3 * dx / dt, .7 * hiz[1] + .3 * dy / dt];
  kaydir(dx, dy);
});
function birak(e) {
  if (!isaretler[e.pointerId]) return;
  delete isaretler[e.pointerId];
  var kalan = Object.keys(isaretler).length, s = surukleme;
  if (kalan) { surukleme = { oldu: true, t: e.timeStamp }; hiz = [0, 0]; return; }
  surukleme = null; sahne.classList.remove('tutuldu');
  if (s && s.oldu && !s.iki && e.type === 'pointerup' && e.timeStamp - s.t < 60 && !azHareket.matches && Math.hypot(hiz[0], hiz[1]) > .05) {
    var son = performance.now();
    atalet = requestAnimationFrame(function f(t) {
      var dt = Math.min(40, Math.max(0, t - son)); son = t;
      if (!aktif || gecen) { atalet = 0; return; }
      kaydir(hiz[0] * dt, hiz[1] * dt);
      var c = Math.exp(-dt / 220); hiz = [hiz[0] * c, hiz[1] * c];
      if (Math.hypot(hiz[0], hiz[1]) > .02) atalet = requestAnimationFrame(f); else { atalet = 0; netle(); }
    });
  } else netle();
}
['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, birak); });
sahne.addEventListener('wheel', function (e) {
  e.preventDefault(); if (!aktif) return; oynat(false); durdurAtalet();
  var d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1);
  yakinlas(aktif.g.ze * Math.exp(-Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? .008 : .0018)), e.clientX, e.clientY);
}, { passive: false });
sahne.addEventListener('dblclick', function (e) { if (aktif && !e.target.closest('.kapi')) yakinlas(aktif.g.ze > 1.5 ? 1 : 2, e.clientX, e.clientY); });
['gesturestart', 'gesturechange'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }); });

document.addEventListener('keydown', function (e) {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'y') { haber('yonetici'); return; }
  if (e.key === 'Escape') {
    if (oynuyor) oynat(false); else if (dar.matches && document.body.classList.contains('plan-acik')) planAc(false); else haber('geri');
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || !aktif || gecen) return;
  var a = 70, y = { ArrowLeft: [a, 0], ArrowRight: [-a, 0], ArrowUp: [0, a], ArrowDown: [0, -a] }[e.key];
  if (y) kaydir(y[0], y[1]);
  else if (e.key === '+' || e.key === '=') yakinlas(aktif.g.ze * 1.25, vw / 2, vh / 2);
  else if (e.key === '-') yakinlas(aktif.g.ze / 1.25, vw / 2, vh / 2);
  else return;
  e.preventDefault(); oynat(false); durdurAtalet(); netle(); ipucuGitti();
});

/* ---------- kendiliğinden tur ---------- */
var oynuyor = 0;
function oynat(ac) {
  if (!!oynuyor === !!ac) return;
  oynuyor = ac ? (oynat.no = (oynat.no || 0) + 1) : 0;
  if (!ac) vazgec();
  $('b-oynat').classList.toggle('oynuyor', !!ac); $('b-oynat').lastElementChild.textContent = ac ? 'Stop' : 'Play tour';
  if (ac) { ipucuGitti(); if (dar.matches) planAc(false); sahneOyna(oynuyor); } else netle();
}
function sahneOyna(no) {
  if (no !== oynuyor || !aktif) return;
  var k = aktif, bas = { u: k.g.u, v: k.g.v, z: k.g.ze }, yon = k.kare.no % 2 ? -1 : 1, sure = 5200, enU = vw / W < .75 ? .5 : .07;
  // dar ekranda görüntünün tamamını tara, geniş ekranda hafifçe kay
  canlandir(sure, function (t) {
    if (no !== oynuyor || aktif !== k || gecen) return;
    var e = yumusak(t), s = Math.min(1, t * 5);
    if (azHareket.matches) return;
    var hu = .5 + yon * enU * (enU === .5 ? 1 : e), hz = enU === .5 ? 1 : 1 + .16 * e;
    k.g.u = enU === .5 ? bas.u + (.5 + yon * .5 * Math.sin(t * 2 * Math.PI) - bas.u) * s : bas.u + (hu - bas.u) * e;
    k.g.v = bas.v + (.5 - bas.v) * e; k.g.z = bas.z + (hz - bas.z) * e; ciz(k);
  }).then(function () {
    if (no !== oynuyor) return;
    var i = sira.indexOf(aktif.kare.id), son = sira[(i + 1) % sira.length];
    return Promise.resolve(git(son)).then(function () { sahneOyna(no); });
  });
}

/* ---------- başlat ---------- */
$('b-plan').addEventListener('click', function () { planAc(!document.body.classList.contains('plan-acik')); if (dar.matches) ipucuGitti(); });
$('b-oynat').addEventListener('click', function () { oynat(!oynuyor); });
var kok = document.documentElement, tamAc = kok.requestFullscreen || kok.webkitRequestFullscreen;
if (!tamAc || GOMULU) $('b-tam').hidden = true;   // gömülüyken tam ekran düğmesi ana sayfadadır
$('b-tam').addEventListener('click', function () {
  if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else { var s = tamAc.call(kok); if (s && s.catch) s.catch(function () {}); }
});
document.addEventListener('fullscreenchange', function () { $('b-tam').lastElementChild.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
window.addEventListener('resize', function () { olc(); engelOlc(); if (aktif) { yenile(); buyut(aktif); } });
window.addEventListener('hashchange', function () { var k = hashKare(location.hash.slice(1)); if (k) { oynat(false); git(k); } });

olc(); kur(); planAc(!dar.matches);
git(hashKare(location.hash.slice(1)) || hashKare(V.baslangic) || sira[0]);
setTimeout(ipucuGitti, 9000);
haber('hazir');
})();
