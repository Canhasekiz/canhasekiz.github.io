// cephe_motor.py ile aynı kural; ikisini birlikte değiştir. Ölçüler metre.
(function (g) {
  const L = { guney: 36, kuzey: 36, bati: 30, dogu: 30 }, H = 6, YUZ = 0.2;
  const ACIK = { guney: [[15, 21, 3.2, 1]], bati: [[6.5, 11.5, 3.4, 1], [16.5, 18.3, 2.4, 0]], dogu: [[16.5, 18.3, 2.4, 0]], kuzey: [[33, 34.8, 2.4, 0]] };
  const rad = a => a * Math.PI / 180, yuv = v => Math.floor(v * 10 + 0.5 + 1e-6) / 10;
  const iz = (p, a) => Math.abs(p.w * Math.cos(rad(a))) + Math.abs(p.d * Math.sin(rad(a)));
  function kural(p, c, t) {
    let k = 0;
    for (const [a, b, , etki] of ACIK[c]) if (etki) k = Math.max(k, 1 - Math.max(a - t, t - b, 0) / p.R);
    k *= k;
    return [p.a0 + (p.a1 - p.a0) * k, p.amin + (p.amax - p.amin) * k];
  }
  function uret(p) {
    const out = [], kap = {};
    for (const c in L) {
      let t = 0, top = 0;
      while (t <= L[c]) {
        const [aci, ara] = kural(p, c, t); let z0 = 0.05;
        for (const [a, b, h] of ACIK[c]) if (t > a - 0.15 && t < b + 0.15) z0 = h + 0.1;
        const q = YUZ + 0.12 + p.d / 2 + p.genlik * (1 + Math.sin(2 * Math.PI * t / p.periyot));
        const [x, y] = { guney: [t, -q], kuzey: [t, 30 + q], bati: [-q, t], dogu: [36 + q, t] }[c], en = iz(p, aci);
        top += en * (p.ust - z0);
        out.push({ x, y, z0, z1: p.ust, w: p.w, d: p.d, aci_derece: aci + (c === "bati" || c === "dogu" ? 90 : 0), cephe: c });
        t += Math.max(ara, en + 0.02);
      }
      kap[c] = yuv(100 * top / (L[c] * p.ust));
    }
    return { parametreler: p, cubuklar: out, ozet: { adet: out.length, toplam_metre: yuv(out.reduce((s, c) => s + c.z1 - c.z0, 0)), kaplama_orani_yuzde: kap } };
  }
  function dxf(s) {
    const o = ["0", "SECTION", "2", "ENTITIES"], f = v => v.toFixed(4);
    const ciz = (k, n) => n.forEach((a, i) => { const b = n[(i + 1) % 4]; o.push("0", "LINE", "8", k, "10", f(a[0]), "20", f(a[1]), "30", "0", "11", f(b[0]), "21", f(b[1]), "31", "0"); });
    const dik = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], sira = { guney: -20, dogu: -32, kuzey: -44, bati: -56 };
    ciz("PLAN_DUVAR", dik(-YUZ, -YUZ, 36 + YUZ, 30 + YUZ));
    for (const c in sira) { ciz("GORUNUS_DUVAR", dik(0, sira[c], L[c], sira[c] + H)); for (const [a, b, h] of ACIK[c]) ciz("GORUNUS_ACIKLIK", dik(a, sira[c], b, sira[c] + h)); }
    for (const c of s.cubuklar) {
      const r = rad(c.aci_derece), co = Math.cos(r), si = Math.sin(r), w = c.w / 2, d = c.d / 2;
      ciz("PLAN_CUBUK", [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [c.x + a * co - b * si, c.y + a * si + b * co]));
      const yat = c.cephe === "guney" || c.cephe === "kuzey", t = yat ? c.x : c.y, e = iz(s.parametreler, c.aci_derece - (yat ? 0 : 90)) / 2;
      ciz("GORUNUS_CUBUK", dik(t - e, sira[c.cephe] + c.z0, t + e, sira[c.cephe] + c.z1));
    }
    return o.concat(["0", "ENDSEC", "0", "EOF", ""]).join("\n");
  }
  g.Cephe = { uret, dxf, ACIK, L };
})(typeof window === "undefined" ? module.exports : window);
