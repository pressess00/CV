/* Statystyka zdolności procesu.
   Cp/Cpk: σ wewnątrz z MR̄/d2 (dane indywidualne). Pp/Ppk: σ całkowite (s, n−1).
   Normalność: Anderson-Darling (A²* z poprawką dla małych prób). Stabilność: reguły karty I-MR. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SPC = factory();
})(this, function () {
  var D2 = 1.128, I_F = 2.66, MR_UCL = 3.267, EPS = 1e-12;
  var RULES = ["out", "2of3", "4of5", "run9", "15in1", "mr"];

  function parse(txt) {
    var out = [], m, re = /-?\d+(?:[.,]\d+)?(?:[eE][-+]?\d+)?/g;
    var s = String(txt).replace(/−/g, "-");
    while ((m = re.exec(s))) out.push(parseFloat(m[0].replace(",", ".")));
    return out;
  }
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function upperTail(z) { return 0.5 * erfc(z / Math.SQRT2); }
  function normCdf(z) { return 1 - upperTail(z); }

  function andersonDarling(a, mean, s) {
    var n = a.length;
    if (n < 3 || !(s > 0)) return null;
    var z = a.map(function (v) { return (v - mean) / s; }).sort(function (p, q) { return p - q; }), S = 0;
    for (var i = 0; i < n; i++) {
      var lo = Math.max(1e-15, normCdf(z[i])), hi = Math.max(1e-15, upperTail(z[n - 1 - i]));
      S += (2 * i + 1) * (Math.log(lo) + Math.log(hi));
    }
    var A = -n - S / n, As = A * (1 + 0.75 / n + 2.25 / (n * n)), p;
    if (As >= 0.6) p = Math.exp(1.2937 - 5.709 * As + 0.0186 * As * As);
    else if (As >= 0.34) p = Math.exp(0.9177 - 4.279 * As - 1.38 * As * As);
    else if (As >= 0.2) p = 1 - Math.exp(-8.318 + 42.796 * As - 59.938 * As * As);
    else p = 1 - Math.exp(-13.436 + 101.14 * As - 223.73 * As * As);
    return { A2: As, p: Math.max(0, Math.min(1, p)) };
  }

  /* reguły stabilności karty I-MR; counts w kolejności RULES */
  function stability(a) {
    var n = a.length, counts = [0, 0, 0, 0, 0, 0], i, j;
    var mean = a.reduce(function (p, v) { return p + v; }, 0) / n;
    var mr = []; for (i = 1; i < n; i++) mr.push(Math.abs(a[i] - a[i - 1]));
    var mrbar = mr.length ? mr.reduce(function (p, v) { return p + v; }, 0) / mr.length : 0, sigma = mrbar / D2;
    var iL = mean - I_F * mrbar, iU = mean + I_F * mrbar, mrU = MR_UCL * mrbar;
    for (i = 0; i < n; i++) if (a[i] < iL - EPS || a[i] > iU + EPS) counts[0]++;
    if (sigma > 0) {
      var hi2 = mean + 2 * sigma, lo2 = mean - 2 * sigma, hi1 = mean + sigma, lo1 = mean - sigma, hi, lo;
      for (i = 0; i <= n - 3; i++) {
        hi = 0; lo = 0;
        for (j = 0; j < 3; j++) { if (a[i + j] > hi2) hi++; if (a[i + j] < lo2) lo++; }
        if (hi >= 2) counts[1]++; if (lo >= 2) counts[1]++;
      }
      for (i = 0; i <= n - 5; i++) {
        hi = 0; lo = 0;
        for (j = 0; j < 5; j++) { if (a[i + j] > hi1) hi++; if (a[i + j] < lo1) lo++; }
        if (hi >= 4) counts[2]++; if (lo >= 4) counts[2]++;
      }
      for (i = 0; i <= n - 15; i++) {
        var all = true;
        for (j = 0; j < 15; j++) { var v = a[i + j]; if (!(v >= lo1 - EPS && v <= hi1 + EPS)) { all = false; break; } }
        if (all) counts[4]++;
      }
    }
    for (i = 0; i <= n - 9; i++) {
      var ab = true, be = true;
      for (j = 0; j < 9; j++) { var w = a[i + j]; if (!(w > mean + EPS)) ab = false; if (!(w < mean - EPS)) be = false; }
      if (ab) counts[3]++; if (be) counts[3]++;
    }
    mr.forEach(function (x) { if (x > mrU + EPS) counts[5]++; });
    var total = counts.reduce(function (p, v) { return p + v; }, 0);
    return { counts: counts, total: total, stable: total === 0, mean: mean, mrbar: mrbar, iL: iL, iU: iU, mrU: mrU };
  }

  function analyze(v, lsl, usl) {
    var n = v.length;
    if (n < 2) throw new Error("n<2");
    var hasL = typeof lsl === "number" && isFinite(lsl), hasU = typeof usl === "number" && isFinite(usl);
    if (hasL && hasU && usl <= lsl) throw new Error("usl<=lsl");
    var mean = v.reduce(function (a, b) { return a + b; }, 0) / n;
    var ss = v.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0);
    var s = Math.sqrt(ss / (n - 1));
    var mr = 0; for (var i = 1; i < n; i++) mr += Math.abs(v[i] - v[i - 1]);
    var sw = mr / (n - 1) / D2;
    function idx(sig) {
      if (!(sig > 0)) return { p: null, pk: null };
      var p = hasL && hasU ? (usl - lsl) / (6 * sig) : null, ks = [];
      if (hasU) ks.push((usl - mean) / (3 * sig));
      if (hasL) ks.push((mean - lsl) / (3 * sig));
      return { p: p, pk: ks.length ? Math.min.apply(null, ks) : null };
    }
    var o = idx(s), w = idx(sw), ppm = null;
    if (s > 0 && (hasL || hasU)) ppm = ((hasL ? normCdf((lsl - mean) / s) : 0) + (hasU ? upperTail((usl - mean) / s) : 0)) * 1e6;
    var below = hasL ? v.filter(function (x) { return x < lsl; }).length : 0, above = hasU ? v.filter(function (x) { return x > usl; }).length : 0;
    return {
      n: n, mean: mean, s: s, sw: sw, min: Math.min.apply(null, v), max: Math.max.apply(null, v),
      pp: o.p, ppk: o.pk, cp: w.p, cpk: w.pk, ppm: ppm, nok: below + above,
      ucl: mean + 3 * s, lcl: mean - 3 * s,
      ad: andersonDarling(v, mean, s), st: stability(v)
    };
  }
  return { parse: parse, analyze: analyze, normCdf: normCdf, upperTail: upperTail, andersonDarling: andersonDarling, stability: stability, RULES: RULES, D2: D2 };
});
