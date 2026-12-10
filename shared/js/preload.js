// Yukleme ekrani (klasik betik, <body> basinda #pl'den hemen sonra calisir).
// Ilk ziyarette koyu ekran + ince cubuk; sayfa yuklenince beyaz flas olmadan soner.
// Ayni oturumda sonraki sayfalarda yalnizca yukleme 350 ms'yi asarsa gorunur.
(function () {
  var pl = document.getElementById('pl');
  if (!pl) return;
  var bar = pl.querySelector('.pl__bar i');
  var num = pl.querySelector('.pl__num');
  var seen = false;
  try { seen = sessionStorage.getItem('pl') === '1'; sessionStorage.setItem('pl', '1'); } catch (e) { /* gizli mod */ }
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (seen) pl.classList.add('pl--quiet');
  var t0 = performance.now(), p = 0, done = false;
  function set(v) {
    p = Math.max(p, Math.min(100, v));
    if (bar) bar.style.transform = 'scaleX(' + (p / 100) + ')';
    if (num) num.textContent = String(Math.round(p)).padStart(2, '0') + '%';
  }
  function tick() {
    if (done) return;
    var imgs = document.images, n = imgs.length, ok = 0;
    for (var i = 0; i < n; i++) if (imgs[i].complete) ok++;
    var byImg = n ? (ok / n) * 70 : 40;
    var byTime = 90 * (1 - Math.exp(-(performance.now() - t0) / 1400));
    set(Math.min(95, Math.max(byImg, byTime)));
    if (seen && performance.now() - t0 > 350) pl.classList.remove('pl--quiet');
    requestAnimationFrame(tick);
  }
  function finish() {
    if (done) return;
    done = true; set(100);
    var wait = seen || still ? 0 : Math.max(0, 650 - (performance.now() - t0));
    setTimeout(function () {
      pl.classList.add('pl--out');
      document.documentElement.classList.remove('pl-on');
      setTimeout(function () { pl.remove(); }, 700);
    }, wait + 180);
  }
  document.documentElement.classList.add('pl-on');
  requestAnimationFrame(tick);
  if (document.readyState === 'complete') finish();
  else window.addEventListener('load', finish);
  setTimeout(finish, 6000); // ag yavassa sayfayi tutma
})();
