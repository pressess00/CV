/* Statystyka zdolności procesu: Cp/Cpk (σ wewnątrz z MR̄/d2, dane indywidualne) i Pp/Ppk (σ całkowite, s). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SPC = factory();
})(this, function () {
  var D2 = 1.128;

  function parse(txt) {
    var out = [], m, re = /-?\d+(?:[.,]\d+)?/g;
    while ((m = re.exec(String(txt)))) out.push(parseFloat(m[0].replace(",", ".")));
    return out;
  }
  function erf(x) {
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  function normCdf(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }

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
      var p = hasL && hasU ? (usl - lsl) / (6 * sig) : null;
      var ks = [];
      if (hasU) ks.push((usl - mean) / (3 * sig));
      if (hasL) ks.push((mean - lsl) / (3 * sig));
      return { p: p, pk: ks.length ? Math.min.apply(null, ks) : null };
    }
    var o = idx(s), w = idx(sw);
    var ppm = null;
    if (s > 0 && (hasL || hasU)) {
      var out = (hasL ? normCdf((lsl - mean) / s) : 0) + (hasU ? 1 - normCdf((usl - mean) / s) : 0);
      ppm = out * 1e6;
    }
    var below = hasL ? v.filter(function (x) { return x < lsl; }).length : 0, above = hasU ? v.filter(function (x) { return x > usl; }).length : 0;
    return {
      n: n, mean: mean, s: s, sw: sw, min: Math.min.apply(null, v), max: Math.max.apply(null, v),
      pp: o.p, ppk: o.pk, cp: w.p, cpk: w.pk, ppm: ppm, nok: below + above
    };
  }
  return { parse: parse, analyze: analyze, normCdf: normCdf };
});
