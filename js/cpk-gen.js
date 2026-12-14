/* Generator próbek Cpk (z dodatku Control Suite): 125 pomiarów (25 podgrup po 5) dobranych tak,
   żeby dawały zadane Cpk (i opcjonalnie niższe Ppk – proces z dryfem). Wskaźniki przeliczane od nowa z liczb. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./spc.js"));
  else root.CPKGEN = factory(root.SPC);
})(this, function (SPC) {
  var N = 125, K = 25, M = 5;
  var D2_MR = 1.128, D2 = 2.326, C4 = 0.94, C4_POOL = 0.9975;
  var I_F = 2.66, MR_UCL = 3.267, A2 = 0.577, D4 = 2.114;

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* Acklam: kwantyl rozkładu normalnego */
  function invNorm(p) {
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var pl = 0.02425, q, r;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p <= 1 - pl) { q = p - 0.5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  function shuffle(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  }
  function sideDist(mean, L, U) {
    if (L != null && U != null) return Math.min(mean - L, U - mean);
    return L != null ? mean - L : U - mean;
  }

  function buildSample(ctx, rnd) {
    var z = new Array(N), i;
    for (i = 0; i < N; i++) z[i] = invNorm((i + 0.2 + 0.6 * rnd()) / N);
    var m = 0; for (i = 0; i < N; i++) m += z[i]; m /= N;
    var ss = 0; for (i = 0; i < N; i++) ss += (z[i] - m) * (z[i] - m);
    var s = Math.sqrt(ss / (N - 1));
    var x = z.map(function (v) { return Math.round(ctx.mu + ctx.sigO * (v - m) / s); });
    var want = Math.round(ctx.mu * N), sum = x.reduce(function (p, v) { return p + v; }, 0), guard = 0;
    while (sum !== want && guard++ < 100000) {
      var k = Math.floor(rnd() * N), step = sum < want ? 1 : -1;
      x[k] += step; sum += step;
    }
    return { x: x, sum: sum };
  }
  /* s(n−1): pary przesunięć +1/−1 nie ruszają średniej */
  function polishSpread(x, sum, targetSS, rnd) {
    var mean = sum / N, ss = 0, i;
    for (i = 0; i < N; i++) ss += (x[i] - mean) * (x[i] - mean);
    for (var it = 0; it < 6000; it++) {
      var gap = targetSS - ss;
      if (Math.abs(gap) <= 1e-6 * targetSS && Math.abs(gap) <= 2) break;
      var a = Math.floor(rnd() * N), b = Math.floor(rnd() * N);
      if (a === b) continue;
      var d = 2 * (x[a] - x[b]) + 2;
      if (Math.abs(gap - d) < Math.abs(gap)) { x[a]++; x[b]--; ss += d; }
    }
    return ss;
  }
  function initialOrder(x, ctx, rnd) {
    if (!ctx.drift) { shuffle(x, rnd); return; }
    var ratio = ctx.sigO / ctx.sigW, share = Math.min(0.97, 1 - 1 / (ratio * ratio));
    var ph = rnd() * 2 * Math.PI, cyc = 1.5 + rnd(), lat = [], t;
    for (t = 0; t < N; t++) {
      var e = invNorm(Math.min(0.999, Math.max(0.001, rnd())));
      lat.push({ t: t, v: Math.sqrt(2 * share) * Math.sin(ph + 2 * Math.PI * cyc * t / N) + Math.sqrt(1 - share) * e });
    }
    lat.sort(function (p, q) { return p.v - q.v; });
    var sorted = x.slice().sort(function (p, q) { return p - q; }), out = new Array(N);
    lat.forEach(function (l, r) { out[l.t] = sorted[r]; });
    for (var i = 0; i < N; i++) x[i] = out[i];
  }

  function makeScorer(ctx, mean) {
    var a = new Float64Array(N), gm = new Float64Array(K), gr = new Float64Array(K);
    var T = ctx.cpk, sw = ctx.sigW, out = { cost: 0, worst: 0, viol: 0 };
    function score() {
      var mr = 0, i, g, k;
      for (i = 1; i < N; i++) mr += Math.abs(a[i] - a[i - 1]);
      var mrbar = mr / (N - 1), rs = 0, ssq = 0, sS = 0;
      for (g = 0; g < K; g++) {
        var o = g * M, mn = a[o], mx = a[o], sum = 0, sq = 0;
        for (k = 0; k < M; k++) { var v = a[o + k]; if (v < mn) mn = v; if (v > mx) mx = v; sum += v; sq += v * v; }
        var m = sum / M, vr = Math.max(0, (sq - M * m * m) / (M - 1));
        gm[g] = m; gr[g] = mx - mn; rs += mx - mn; ssq += vr; sS += Math.sqrt(vr);
      }
      var rbar = rs / K;
      var e1 = T * (sw / (mrbar / D2_MR) - 1), e2 = T * (sw / (rbar / D2) - 1);
      var e3 = T * (sw / ((sS / K) / C4) - 1), e4 = T * (sw / (Math.sqrt(ssq / K) / C4_POOL) - 1);
      var viol = 0;
      if (!ctx.drift) {
        var sigma = mrbar / D2_MR, uc = mean + I_F * mrbar, lc = mean - I_F * mrbar, mrU = MR_UCL * mrbar;
        var h1 = mean + sigma, l1 = mean - sigma, h2 = mean + 2 * sigma, l2 = mean - 2 * sigma, above = 0, below = 0, inside = 0;
        for (i = 0; i < N; i++) {
          var w = a[i];
          if (w < lc || w > uc) viol++;
          if (i > 0 && Math.abs(w - a[i - 1]) > mrU) viol++;
          if (w > mean) { above++; below = 0; } else if (w < mean) { below++; above = 0; } else { above = 0; below = 0; }
          if (above >= 9) viol++; if (below >= 9) viol++;
          if (w >= l1 && w <= h1) { inside++; if (inside >= 15) viol++; } else inside = 0;
          if (i >= 2) {
            var p = a[i - 1], q = a[i - 2];
            if ((w > h2) + (p > h2) + (q > h2) >= 2) viol++;
            if ((w < l2) + (p < l2) + (q < l2) >= 2) viol++;
          }
          if (i >= 4) {
            var hi = 0, lo = 0;
            for (k = 0; k < 5; k++) { var z = a[i - k]; if (z > h1) hi++; if (z < l1) lo++; }
            if (hi >= 4) viol++; if (lo >= 4) viol++;
          }
        }
        var xu = mean + A2 * rbar, xl = mean - A2 * rbar, ru = D4 * rbar;
        for (g = 0; g < K; g++) { if (gm[g] > xu || gm[g] < xl) viol++; if (gr[g] > ru) viol++; }
      }
      out.viol = viol;
      out.worst = Math.max(Math.abs(e1), Math.abs(e2), Math.abs(e3), Math.abs(e4));
      out.cost = 1e6 * (3 * e1 * e1 + e2 * e2 + e3 * e3 + e4 * e4) + 1e3 * viol;
      return out;
    }
    return { a: a, score: score };
  }

  function arrange(x, mean, ctx, rnd) {
    var sc = makeScorer(ctx, mean), a = sc.a, i;
    for (i = 0; i < N; i++) a[i] = x[i];
    var s = sc.score(), cost = s.cost, worst = s.worst, viol = s.viol;
    var best = Array.from(a), bestCost = cost, bestWorst = worst, bestViol = viol, sinceBest = 0, iters = 0, restarts = 0;
    var tol = Math.max(0.0006, 0.45 * ctx.cpk / (K * D2 * ctx.sigW)), good = Math.max(tol, 0.0015);
    var maxIter = ctx.drift ? 260000 : 200000, patience = ctx.drift ? 70000 : 30000;
    for (; iters < maxIter; iters++) {
      if (viol === 0 && worst < tol) break;
      if (sinceBest > patience) {
        if (bestViol === 0 && bestWorst < good) break;
        if (ctx.drift || restarts >= 3) break;
        restarts++; sinceBest = 0;
        var fresh = Array.from(a); shuffle(fresh, rnd);
        for (var k = 0; k < N; k++) a[k] = fresh[k];
        s = sc.score(); cost = s.cost; worst = s.worst; viol = s.viol;
      }
      i = Math.floor(rnd() * N);
      var j;
      if (rnd() < (ctx.drift ? 0.85 : 0.5)) {
        j = i + 1 + Math.floor(rnd() * 7); if (j >= N) j = i - 1 - Math.floor(rnd() * 7);
        if (j < 0) continue;
      } else j = Math.floor(rnd() * N);
      if (i === j || a[i] === a[j]) continue;
      var t = a[i]; a[i] = a[j]; a[j] = t;
      s = sc.score();
      if (s.cost <= cost) {
        var improved = s.cost < bestCost;
        cost = s.cost; worst = s.worst; viol = s.viol;
        if (improved) { bestCost = cost; bestWorst = worst; bestViol = viol; best = Array.from(a); sinceBest = 0; } else sinceBest++;
      } else { t = a[i]; a[i] = a[j]; a[j] = t; sinceBest++; }
    }
    return { order: best, iters: iters };
  }

  /* p = { cpk, ppk|null, lsl|null, usl|null, mean, dec, seed } */
  function generate(p) {
    var f = Math.pow(10, p.dec), u = 1 / f;
    var L = p.lsl == null ? null : p.lsl * f, U = p.usl == null ? null : p.usl * f, mu = p.mean * f;
    var ppk = p.ppk == null ? p.cpk : p.ppk, drift = ppk < p.cpk - 1e-9, rnd = rng(p.seed);
    var d0 = sideDist(mu, L, U);
    var ctx = { mu: mu, cpk: p.cpk, ppk: ppk, drift: drift, sigW: d0 / (3 * p.cpk), sigO: d0 / (3 * ppk) };
    var b = buildSample(ctx, rnd), mean = b.sum / N, dA = sideDist(mean, L, U);
    ctx.sigW = dA / (3 * p.cpk); ctx.sigO = dA / (3 * ppk);
    polishSpread(b.x, b.sum, (N - 1) * ctx.sigO * ctx.sigO, rnd);
    initialOrder(b.x, ctx, rnd);
    var shift = Math.round(mean);
    var res = arrange(b.x.map(function (v) { return v - shift; }), mean - shift, ctx, rnd);
    var strs = res.order.map(function (v) { return ((v + shift) / f).toFixed(p.dec); });
    return { strs: strs, iters: res.iters, sigW: ctx.sigW * u, sigO: ctx.sigO * u };
  }

  function indices(mean, sig, L, U) {
    var cpl = L != null ? (mean - L) / (3 * sig) : null, cpu = U != null ? (U - mean) / (3 * sig) : null;
    var cpk = cpl != null && cpu != null ? Math.min(cpl, cpu) : (cpl != null ? cpl : cpu);
    return { cp: L != null && U != null ? (U - L) / (6 * sig) : null, cpk: cpk };
  }

  /* przelicza wszystko od nowa z tekstu tabeli; metody sigmy: klucze do tłumaczeń */
  function analyze(strs, p) {
    var a = strs.map(Number), L = p.lsl, U = p.usl, n = a.length, i;
    var mean = a.reduce(function (q, v) { return q + v; }, 0) / n, ss = 0;
    for (i = 0; i < n; i++) ss += (a[i] - mean) * (a[i] - mean);
    var s = Math.sqrt(ss / (n - 1)), groups = [], rs = 0, sS = 0, ssq = 0;
    for (var g = 0; g < K; g++) {
      var v = a.slice(g * M, g * M + M), m = v.reduce(function (q, w) { return q + w; }, 0) / M, q2 = 0;
      v.forEach(function (w) { q2 += (w - m) * (w - m); });
      var vr = q2 / (M - 1), R = Math.max.apply(null, v) - Math.min.apply(null, v);
      groups.push({ m: m, R: R }); rs += R; sS += Math.sqrt(vr); ssq += vr;
    }
    var rbar = rs / K, sbar = sS / K, sp = Math.sqrt(ssq / K), st = SPC.stability(a);
    var ppk = p.ppk == null ? p.cpk : p.ppk;
    function row(key, sigma, target, kind) {
      var ix = indices(mean, sigma, L, U);
      return { key: key, sigma: sigma, cp: ix.cp, cpk: ix.cpk, target: target, err: ix.cpk - target, kind: kind };
    }
    var methods = [
      row("mr", st.mrbar / D2_MR, p.cpk, "Cpk"),
      row("s", s, ppk, "Ppk"),
      row("r", rbar / D2, p.cpk, "Cpk"),
      row("sb", sbar / C4, p.cpk, "Cpk"),
      row("sp", sp / C4_POOL, p.cpk, "Cpk")
    ];
    var lo = L != null ? a.filter(function (x) { return x < L; }).length : 0, hi = U != null ? a.filter(function (x) { return x > U; }).length : 0;
    var ppm = (L != null ? SPC.upperTail((mean - L) / s) : 0) * 1e6 + (U != null ? SPC.upperTail((U - mean) / s) : 0) * 1e6;
    var xU = mean + A2 * rbar, xL = mean - A2 * rbar, rU = D4 * rbar;
    var xrOut = groups.filter(function (gg) { return gg.m > xU || gg.m < xL || gg.R > rU; }).length;
    return { a: a, n: n, mean: mean, s: s, min: Math.min.apply(null, a), max: Math.max.apply(null, a), groups: groups, rbar: rbar, sbar: sbar, sp: sp,
      methods: methods, st: st, xrOut: xrOut, ad: SPC.andersonDarling(a, mean, s), lo: lo, hi: hi, ppm: ppm };
  }

  /* walidacja parametrów; zwraca { error: klucz, arg } albo parametry z sigU */
  function check(v) {
    if (v.cpk == null || isNaN(v.cpk) || v.cpk <= 0) return { error: "cpkPos" };
    if (v.cpk > 12) return { error: "cpkMax" };
    if (v.lsl == null && v.usl == null) return { error: "oneLimit" };
    if (v.lsl != null && v.usl != null && v.lsl >= v.usl) return { error: "limits" };
    if (v.mean == null || isNaN(v.mean)) return { error: "mean" };
    if ((v.lsl != null && v.mean <= v.lsl) || (v.usl != null && v.mean >= v.usl)) return { error: "meanIn" };
    if (v.ppk != null && (isNaN(v.ppk) || v.ppk <= 0 || v.ppk > v.cpk)) return { error: "ppk" };
    if (v.seed == null || isNaN(v.seed) || v.seed < 0) return { error: "seed" };
    var d = Math.min(v.lsl != null ? v.mean - v.lsl : Infinity, v.usl != null ? v.usl - v.mean : Infinity);
    var sigU = d / (3 * v.cpk) * Math.pow(10, v.dec);
    if (sigU < 1.5) return { error: "res", arg: sigU };
    var out = {}; for (var k in v) out[k] = v[k];
    out.seed = Math.floor(v.seed); out.sigU = sigU;
    return out;
  }

  return { N: N, K: K, M: M, generate: generate, analyze: analyze, check: check };
});
