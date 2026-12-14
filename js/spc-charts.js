/* Wykresy SPC na canvas: histogram z krzywą normalną i karta wartości indywidualnych (I) z granicami. */
(function (root) {
  var C = { bar: "rgba(34,211,238,0.28)", barLine: "rgba(34,211,238,0.9)", curve: "#e6e9ee", spec: "#f87171", mean: "#34d399", ctrl: "#facc15", axis: "rgba(154,164,178,0.35)", text: "#9aa4b2", run: "rgba(230,233,238,0.85)" };
  var MONO = "11px ui-monospace, Consolas, monospace";

  function setup(c) {
    var dpr = Math.min(root.devicePixelRatio || 1, 2), w = c.clientWidth || 600, h = c.clientHeight || 260;
    c.width = w * dpr; c.height = h * dpr;
    var g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    return { g: g, w: w, h: h };
  }
  function f(v, dec, lang) { var s = Number(v).toFixed(dec); return lang === "en" ? s : s.replace(".", ","); }

  /* o: { lsl, usl, mean, s, dec, lang, labels: { lsl, usl, mean } } */
  function hist(c, v, o) {
    var cv = setup(c), g = cv.g, w = cv.w, h = cv.h;
    if (!v || v.length < 2) return;
    var min = Math.min.apply(null, v), max = Math.max.apply(null, v), s = o.s;
    var lo = Math.min(min, o.lsl == null ? min : o.lsl, s > 0 ? o.mean - 3.5 * s : min), hi = Math.max(max, o.usl == null ? max : o.usl, s > 0 ? o.mean + 3.5 * s : max);
    var span = hi - lo || 1; lo -= span * 0.05; hi += span * 0.05;
    var bins = Math.max(6, Math.min(25, Math.round(Math.sqrt(v.length)) + 2));
    var bw = (max - min) / bins || span / bins, counts = new Array(bins).fill(0);
    v.forEach(function (x) { counts[Math.min(bins - 1, Math.floor((x - min) / bw))]++; });
    var peak = s > 0 ? v.length * bw / (s * Math.sqrt(2 * Math.PI)) : 0;
    var top = Math.max(Math.max.apply(null, counts), peak) * 1.15;
    var L0 = 34, R0 = w - 12, T0 = 30, B0 = h - 24;
    function X(x) { return L0 + (x - lo) / (hi - lo) * (R0 - L0); }
    function Y(n) { return B0 - n / top * (B0 - T0); }
    g.strokeStyle = C.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(L0, B0); g.lineTo(R0, B0); g.stroke();
    g.fillStyle = C.text; g.font = MONO; g.textAlign = "right";
    var step = Math.max(1, Math.ceil(top / 4));
    for (var t = step; t < top; t += step) { g.fillText(String(t), L0 - 6, Y(t) + 4); g.strokeStyle = "rgba(154,164,178,0.1)"; g.beginPath(); g.moveTo(L0, Y(t)); g.lineTo(R0, Y(t)); g.stroke(); }
    g.fillStyle = C.bar; g.strokeStyle = C.barLine;
    counts.forEach(function (n, i) {
      if (!n) return;
      var x1 = X(min + i * bw), x2 = X(min + (i + 1) * bw);
      g.fillRect(x1 + 1, Y(n), Math.max(1, x2 - x1 - 2), B0 - Y(n)); g.strokeRect(x1 + 1, Y(n), Math.max(1, x2 - x1 - 2), B0 - Y(n));
    });
    if (s > 0) {
      g.strokeStyle = C.curve; g.lineWidth = 1.5; g.beginPath();
      for (var k = 0; k <= 120; k++) {
        var x = lo + (hi - lo) * k / 120, y = Math.exp(-0.5 * Math.pow((x - o.mean) / s, 2)) / (s * Math.sqrt(2 * Math.PI)) * v.length * bw;
        if (k) g.lineTo(X(x), Y(y)); else g.moveTo(X(x), Y(y));
      }
      g.stroke();
    }
    var marks = [];
    if (o.lsl != null) marks.push([o.lsl, C.spec, o.labels.lsl + " " + f(o.lsl, o.dec, o.lang), []]);
    marks.push([o.mean, C.mean, "x̄ " + f(o.mean, o.dec + 1, o.lang), [4, 3]]);
    if (o.usl != null) marks.push([o.usl, C.spec, o.labels.usl + " " + f(o.usl, o.dec, o.lang), []]);
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var lastEnd = -1e9, row = 0;
    g.font = MONO;
    marks.forEach(function (m) {
      var x = X(m[0]), tw = g.measureText(m[2]).width, left = Math.max(2, Math.min(w - tw - 2, x - tw / 2));
      row = left < lastEnd + 6 ? 1 - row : 0; lastEnd = left + tw;
      g.strokeStyle = m[1]; g.fillStyle = m[1]; g.lineWidth = 1.5; g.setLineDash(m[3]);
      g.beginPath(); g.moveTo(x, T0 - 4); g.lineTo(x, B0); g.stroke(); g.setLineDash([]);
      g.textAlign = "left"; g.fillText(m[2], left, row ? 11 : 23);
    });
  }

  /* o: { lsl, usl, mean, iL, iU, dec, lang, labels: { lsl, usl, ucl, lcl } } */
  function run(c, v, o) {
    var cv = setup(c), g = cv.g, w = cv.w, h = cv.h;
    if (!v || v.length < 2) return;
    var n = v.length;
    var lines = [[o.iU, C.ctrl, o.labels.ucl, [5, 4]], [o.iL, C.ctrl, o.labels.lcl, [5, 4]], [o.mean, C.mean, "x̄", []]];
    if (o.lsl != null) lines.push([o.lsl, C.spec, o.labels.lsl, []]);
    if (o.usl != null) lines.push([o.usl, C.spec, o.labels.usl, []]);
    var vals = v.concat(lines.map(function (l) { return l[0]; })), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), pad = (hi - lo) * 0.06 || 1;
    lo -= pad; hi += pad;
    var L0 = 8, R0 = w - (w < 420 ? 92 : 104), T0 = 10, B0 = h - 22;
    function X(i) { return L0 + i / (n - 1) * (R0 - L0); }
    function Y(x) { return B0 - (x - lo) / (hi - lo) * (B0 - T0); }
    lines.forEach(function (l) { g.strokeStyle = l[1]; g.lineWidth = 1; g.setLineDash(l[3]); g.beginPath(); g.moveTo(L0, Y(l[0])); g.lineTo(R0, Y(l[0])); g.stroke(); });
    g.setLineDash([]);
    g.strokeStyle = C.run; g.lineWidth = 1.2; g.beginPath();
    v.forEach(function (x, i) { if (i) g.lineTo(X(i), Y(x)); else g.moveTo(X(i), Y(x)); });
    g.stroke();
    v.forEach(function (x, i) {
      var out = (o.lsl != null && x < o.lsl) || (o.usl != null && x > o.usl), ctrl = x > o.iU || x < o.iL;
      g.fillStyle = out ? C.spec : ctrl ? C.ctrl : "rgba(34,211,238,0.9)";
      g.beginPath(); g.arc(X(i), Y(x), out || ctrl ? 3.5 : n > 150 ? 1.2 : 2, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = C.text; g.font = MONO; g.textAlign = "center";
    [0, Math.floor((n - 1) / 2), n - 1].forEach(function (i) { g.fillText(String(i + 1), X(i), h - 6); });
    var lab = lines.map(function (l) { return { y: Y(l[0]) + 4, t: l[2] + " " + f(l[0], o.dec + (l[2] === "x̄" ? 1 : 0), o.lang), c: l[1] }; }).sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 13) lab[i].y = lab[i - 1].y + 13;
    g.textAlign = "left";
    lab.forEach(function (l) { g.fillStyle = l.c; g.fillText(l.t, R0 + 6, l.y); });
  }

  root.SPCCharts = { hist: hist, run: run };
})(window);
