/* Strona „Narzędzia”: kalkulator pasowań ISO 286 i analiza zdolności Cp/Cpk. */
(function (root) {
  var doc = root.document, ISO = root.ISO286, SPC = root.SPC, I18N = root.HubI18n;

  var T = {
    pl: {
      eyebrow: "Narzędzia", h1: "Narzędzia metrologa", lead: "Dwa małe kalkulatory, z których sam korzystam. Wszystko liczy się w przeglądarce.",
      fitH: "Kalkulator tolerancji i pasowań ISO 286", fitLead: "Wpisz oznaczenie, np. ⌀20 H7/g6, albo wybierz z list. Zakres 1–500 mm.",
      code: "Oznaczenie", nominal: "Wymiar nominalny [mm]", hole: "Otwór", shaft: "Wałek", none: "—", grade: "klasa IT",
      upper: "Odchyłka górna", lower: "Odchyłka dolna", maxS: "Wymiar max", minS: "Wymiar min", it: "Tolerancja (IT)",
      fit: "Pasowanie", clearance: "Luźne", transition: "Mieszane", interference: "Ciasne",
      clrMax: "Luz max", clrMin: "Luz min", intMax: "Wcisk max", intMin: "Wcisk min", zero: "linia zerowa",
      parseErr: "Nie rozpoznano oznaczenia. Przykład: ⌀20 H7/g6, 35 k6, 12 JS8.",
      fitNote: "Wartości z tablic ISO 286-2. Otwory D–S, wałki d–s; K, M, N w IT5–IT8, P, R, S w IT5–IT9.",
      cpkH: "Zdolność procesu Cp / Cpk", cpkLead: "Wklej pomiary (każdy w nowej linii, po przecinku lub spacji) i podaj granice tolerancji.",
      data: "Pomiary", lsl: "Dolna granica (LSL)", usl: "Górna granica (USL)", sample: "Przykładowe dane", clear: "Wyczyść",
      n: "Liczba pomiarów", mean: "Średnia", s: "Odch. std. s", sw: "σ wewn. (MR̄/d₂)", range: "Min / Max",
      ppm: "Szac. poza tolerancją", nok: "Poza tolerancją (faktycznie)", ppmUnit: "ppm",
      needData: "Wklej co najmniej 2 pomiary.", limitsErr: "Górna granica musi być większa od dolnej.", needLimit: "Podaj co najmniej jedną granicę tolerancji.",
      fewData: "Mało danych – do wiarygodnej oceny potrzeba co najmniej 25–50 pomiarów.",
      cpkNote: "Cp/Cpk: σ wewnątrz z rozstępu ruchomego (MR̄/1,128) – zmienność krótkoterminowa. Pp/Ppk: s ze wszystkich pomiarów – zmienność całkowita. Ocena: ≥ 1,67 bardzo dobra, ≥ 1,33 wymagana zwykle w motoryzacji, < 1,00 proces niezdolny.",
      hist: "Histogram z krzywą normalną", verdict: { great: "bardzo dobra", ok: "zdolny", weak: "na granicy", bad: "niezdolny" }
    },
    en: {
      eyebrow: "Tools", h1: "Metrology tools", lead: "Two small calculators I use myself. Everything runs in your browser.",
      fitH: "ISO 286 tolerance and fit calculator", fitLead: "Type a designation, e.g. ⌀20 H7/g6, or pick from the lists. Range 1–500 mm.",
      code: "Designation", nominal: "Nominal size [mm]", hole: "Hole", shaft: "Shaft", none: "—", grade: "IT grade",
      upper: "Upper deviation", lower: "Lower deviation", maxS: "Max size", minS: "Min size", it: "Tolerance (IT)",
      fit: "Fit", clearance: "Clearance", transition: "Transition", interference: "Interference",
      clrMax: "Max clearance", clrMin: "Min clearance", intMax: "Max interference", intMin: "Min interference", zero: "zero line",
      parseErr: "Designation not recognised. Example: ⌀20 H7/g6, 35 k6, 12 JS8.",
      fitNote: "Values from ISO 286-2 tables. Holes D–S, shafts d–s; K, M, N in IT5–IT8, P, R, S in IT5–IT9.",
      cpkH: "Process capability Cp / Cpk", cpkLead: "Paste measurements (one per line, or separated by commas or spaces) and enter the tolerance limits.",
      data: "Measurements", lsl: "Lower limit (LSL)", usl: "Upper limit (USL)", sample: "Sample data", clear: "Clear",
      n: "Count", mean: "Mean", s: "Std. dev. s", sw: "σ within (MR̄/d₂)", range: "Min / Max",
      ppm: "Est. out of tolerance", nok: "Out of tolerance (actual)", ppmUnit: "ppm",
      needData: "Paste at least 2 measurements.", limitsErr: "The upper limit must be greater than the lower one.", needLimit: "Enter at least one tolerance limit.",
      fewData: "Little data – a reliable assessment needs at least 25–50 measurements.",
      cpkNote: "Cp/Cpk: σ within from the moving range (MR̄/1.128) – short-term variation. Pp/Ppk: s from all measurements – overall variation. Rating: ≥ 1.67 very good, ≥ 1.33 typically required in automotive, < 1.00 not capable.",
      hist: "Histogram with normal curve", verdict: { great: "very good", ok: "capable", weak: "borderline", bad: "not capable" }
    }
  };
  function lang() { return I18N ? I18N.getLang() : "pl"; }
  function L() { return T[lang()]; }
  function $(s) { return doc.querySelector(s); }
  function fmt(v, dec) {
    if (v === null || v === undefined || !isFinite(v)) return "—";
    var s = Number(v).toFixed(dec);
    return lang() === "pl" ? s.replace(".", ",") : s;
  }
  function um(v) { var s = (v > 0 ? "+" : "") + fmt(v, v % 1 ? 1 : 0); return s + " µm"; }
  function num(el) { var v = String(el.value).trim().replace(",", "."); return v === "" ? null : Number(v); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------------- ISO 286 ---------------- */
  var fitState = { d: 20, hole: ["H", 7], shaft: ["g", 6] };

  function fillSelects() {
    var hl = $("#fit-hole-l"), hg = $("#fit-hole-g"), sl = $("#fit-shaft-l"), sg = $("#fit-shaft-g"), t = L();
    hl.innerHTML = '<option value="">' + t.none + '</option>' + ISO.HOLES.map(function (x) { return '<option>' + x + '</option>'; }).join("");
    sl.innerHTML = '<option value="">' + t.none + '</option>' + ISO.SHAFTS.map(function (x) { return '<option>' + x + '</option>'; }).join("");
    var g = ""; for (var i = 1; i <= 18; i++) g += '<option value="' + i + '">IT' + i + '</option>';
    hg.innerHTML = g; sg.innerHTML = g;
  }
  function syncControls() {
    $("#fit-d").value = String(fitState.d).replace(".", lang() === "pl" ? "," : ".");
    $("#fit-hole-l").value = fitState.hole ? fitState.hole[0] : "";
    $("#fit-hole-g").value = fitState.hole ? fitState.hole[1] : 7;
    $("#fit-shaft-l").value = fitState.shaft ? fitState.shaft[0] : "";
    $("#fit-shaft-g").value = fitState.shaft ? fitState.shaft[1] : 6;
  }
  function codeText() {
    var s = "⌀" + String(fitState.d).replace(".", ",") + " ";
    if (fitState.hole && fitState.shaft) return s + fitState.hole.join("") + "/" + fitState.shaft.join("");
    return s + (fitState.hole || fitState.shaft || []).join("");
  }
  function fromControls() {
    fitState.d = num($("#fit-d"));
    var hl = $("#fit-hole-l").value, sl = $("#fit-shaft-l").value;
    fitState.hole = hl ? [hl, +$("#fit-hole-g").value] : null;
    fitState.shaft = sl ? [sl, +$("#fit-shaft-g").value] : null;
    $("#fit-code").value = codeText();
    calcFit();
  }
  function fromCode() {
    var p = ISO.parse($("#fit-code").value);
    if (!p) { showFitError(L().parseErr); return; }
    fitState = p; syncControls(); calcFit();
  }
  function showFitError(msg) { $("#fit-err").textContent = msg; $("#fit-err").hidden = !msg; if (msg) { $("#fit-out").hidden = true; } }

  function zoneRows(z, d, label) {
    var t = L();
    return '<div class="tl-zone"><h3>' + esc(label) + '</h3><dl>' +
      '<dt>' + t.upper + '</dt><dd data-k="upper">' + um(z.upper) + '</dd>' +
      '<dt>' + t.lower + '</dt><dd data-k="lower">' + um(z.lower) + '</dd>' +
      '<dt>' + t.maxS + '</dt><dd>' + fmt(d + z.upper / 1000, 3) + ' mm</dd>' +
      '<dt>' + t.minS + '</dt><dd>' + fmt(d + z.lower / 1000, 3) + ' mm</dd>' +
      '<dt>' + t.it + '</dt><dd>' + fmt(z.it, z.it % 1 ? 1 : 0) + ' µm</dd></dl></div>';
  }

  function calcFit() {
    var t = L(), d = fitState.d, out = $("#fit-out");
    try {
      if (!fitState.hole && !fitState.shaft) throw new Error(t.parseErr);
      var H = fitState.hole ? ISO.hole(d, fitState.hole[0], fitState.hole[1]) : null;
      var S = fitState.shaft ? ISO.shaft(d, fitState.shaft[0], fitState.shaft[1]) : null;
      var html = '<div class="tl-zones">';
      if (H) html += zoneRows(H, d, t.hole + " " + fitState.hole.join(""));
      if (S) html += zoneRows(S, d, t.shaft + " " + fitState.shaft.join(""));
      html += "</div>";
      var F = null;
      if (H && S) {
        F = ISO.fit(d, fitState.hole[0], fitState.hole[1], fitState.shaft[0], fitState.shaft[1]);
        var rows = F.type === "clearance" ? [[t.clrMax, F.max], [t.clrMin, F.min]]
          : F.type === "interference" ? [[t.intMax, -F.min], [t.intMin, -F.max]]
          : [[t.clrMax, F.max], [t.intMax, -F.min]];
        html += '<div class="tl-fit tl-' + F.type + '" id="fit-type"><span>' + t.fit + '</span><b>' + t[F.type] + '</b>' +
          rows.map(function (r) { return '<span class="tl-kv">' + r[0] + ' <b>' + fmt(r[1], r[1] % 1 ? 1 : 0) + ' µm</b></span>'; }).join("") + '</div>';
      }
      out.innerHTML = html;
      out.hidden = false; showFitError("");
      drawFit(H, S);
    } catch (e) {
      showFitError(String(e.message).split(" / ")[lang() === "en" ? 1 : 0] || e.message);
      drawFit(null, null);
    }
  }

  function setupCanvas(c) {
    var dpr = Math.min(root.devicePixelRatio || 1, 2), w = c.clientWidth || 600, h = c.clientHeight || 220;
    c.width = w * dpr; c.height = h * dpr;
    var g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    return { g: g, w: w, h: h };
  }
  function drawFit(H, S) {
    var c = $("#fit-canvas"), cv = setupCanvas(c), g = cv.g, w = cv.w, h = cv.h, t = L();
    if (!H && !S) return;
    var vals = [0]; [H, S].forEach(function (z) { if (z) vals.push(z.upper, z.lower); });
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), pad = (mx - mn) * 0.25 || 10;
    mx += pad; mn -= pad;
    function Y(v) { return 18 + (mx - v) / (mx - mn) * (h - 36); }
    var y0 = Y(0);
    g.strokeStyle = "rgba(154,164,178,0.6)"; g.setLineDash([8, 4]); g.beginPath(); g.moveTo(30, y0); g.lineTo(w - 10, y0); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#9aa4b2"; g.font = "11px ui-monospace, Consolas, monospace"; g.textAlign = "left"; g.fillText(t.zero + " (0)", 34, y0 - 5);
    var bw = Math.min(140, w / 4), xs = H && S ? [w * 0.32, w * 0.62] : [w * 0.45];
    var k = 0;
    [[H, "rgba(34,211,238,", t.hole], [S, "rgba(251,146,60,", t.shaft]].forEach(function (z) {
      if (!z[0]) return;
      var x = xs[k++], top = Y(z[0].upper), bot = Y(z[0].lower);
      g.fillStyle = z[1] + "0.18)"; g.strokeStyle = z[1] + "0.9)"; g.lineWidth = 1.5;
      g.fillRect(x - bw / 2, top, bw, Math.max(2, bot - top)); g.strokeRect(x - bw / 2, top, bw, Math.max(2, bot - top));
      g.fillStyle = "#e6e9ee"; g.textAlign = "center"; g.font = "12px system-ui, sans-serif";
      var below = z[0].upper < 0;
      g.fillText(z[2], x, below ? bot + 20 : Math.max(14, top - 10));
      g.font = "11px ui-monospace, Consolas, monospace"; g.fillStyle = z[1] + "1)";
      g.textAlign = "left";
      g.fillText(um(z[0].upper), x + bw / 2 + 6, top + 4);
      g.fillText(um(z[0].lower), x + bw / 2 + 6, bot + 4);
    });
  }

  /* ---------------- page ---------------- */
  function texts() {
    var t = L();
    doc.querySelectorAll("[data-t]").forEach(function (e) { var k = e.getAttribute("data-t"); if (t[k]) e.textContent = t[k]; });
    $("#fit-code").setAttribute("aria-label", t.code);
    doc.title = t.h1 + " — Project Hub";
  }
  var timer = null;
  function deb(fn) { return function () { clearTimeout(timer); timer = setTimeout(fn, 120); }; }

  root.TOOLS = { lang: lang, fmt: fmt, num: num, esc: esc, setupCanvas: setupCanvas };

  function init() {
    if (I18N) { I18N.bindChrome(); I18N.applyText(); }
    fillSelects(); texts(); syncControls(); $("#fit-code").value = codeText(); calcFit();
    $("#fit-code").addEventListener("input", deb(fromCode));
    ["#fit-d", "#fit-hole-l", "#fit-hole-g", "#fit-shaft-l", "#fit-shaft-g"].forEach(function (s) { $(s).addEventListener(s === "#fit-d" ? "input" : "change", deb(fromControls)); });
    root.addEventListener("hub:lang", function () {
      if (I18N) I18N.applyText();
      var hv = $("#fit-hole-l").value, sv = $("#fit-shaft-l").value;
      fillSelects(); texts(); syncControls(); $("#fit-hole-l").value = hv; $("#fit-shaft-l").value = sv; $("#fit-code").value = codeText();
      calcFit();
    });
    root.addEventListener("resize", deb(calcFit));
    var y = $("#year"); if (y) y.textContent = String(new Date().getFullYear());
  }
  init();
})(window);
