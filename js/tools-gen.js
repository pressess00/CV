/* Narzędzie „Zdolność procesu”: zakładka Generator próbek (125 danych testowych pod zadane Cpk / Ppk). */
(function (root) {
  var doc = root.document, GEN = root.CPKGEN, CH = root.SPCCharts, TL = root.TOOLS;
  var T = {
    pl: {
      intro: "Podajesz docelowe Cpk, a dostajesz 125 danych testowych (25 podgrup po 5), które dają dokładnie ten wynik. Wczytujesz je do swojego programu i sprawdzasz, czy policzył to samo.",
      set: "Ustaw cel", cpk: "Docelowe Cpk", lsl: "Dolna granica (LSL)", usl: "Górna granica (USL)", mean: "Średnia procesu", center: "Środek",
      dec: "Miejsca po przecinku", ppk: "Docelowe Ppk (opcjonalnie)", ppkPh: "takie samo jak Cpk", seed: "Numer zestawu", reroll: "Losuj",
      hint: "Na starcie przykład: ⌀10 ±0,05. Puste pole LSL albo USL = tolerancja jednostronna. Niższe Ppk daje proces z dryfem, a ten sam numer zestawu zawsze daje te same dane.",
      result: "Wynik zestawu", toAn: "Przenieś do analizy", copyRows: "Kopiuj 25 × 5", copyCol: "Kopiuj kolumnę 125", csv: "Pobierz CSV", comma: "Przecinek", dot: "Kropka",
      data: "Dane", grp: "Gr.", check: "Porównaj z innym programem", theirs: "Wynik z innego programu (Cpk albo Ppk)", theirsPh: "np. 1,33",
      mHead: ["Sigma", "Cpk / Ppk", "Do celu", "Cp / Pp", "σ"],
      methods: {
        mr: ["MR̄ / 1,128", "klasycznie: Cp, Cpk (dane indywidualne)"],
        s: ["s (n−1)", "Pp, Ppk; wg AIAG-VDA także Cp, Cpk przy stabilnym procesie"],
        r: ["R̄ / d₂", "karta X̄-R z podgrup 25 × 5"],
        sb: ["s̄ / c₄", "karta X̄-s z podgrup 25 × 5"],
        sp: ["s połączone / c₄", "odchylenie połączone (pooled) z podgrup"]
      },
      target: "cel", within: "σ = MR̄/1,128", overall: "σ = s(n−1)", oneSided: "tolerancja jednostronna",
      hit: "✓ Trafione ±{v}", miss: "✕ Odchyłka do {v}", stab: "✓ Stabilność I-MR potwierdzona", unstab: "! Stabilność I-MR: {n} naruszeń",
      normOk: "✓ Normalność A-D, p = {p}", normBad: "! Normalność A-D, p = {p}", oos0: "✓ 0 z 125 poza tolerancją", oos: "! {n} z 125 poza tolerancją",
      facts: ["Średnia x̄", "Min / Max", "MR̄", "σ wewn.", "σ całk.", "R̄ (25 × 5)", "Oczekiwane ppm"],
      noteDrift: "Dryf jest zamierzony: Cpk i Ppk wyraźnie się różnią, a stabilność I-MR nie przejdzie.",
      noteSame: "Cpk jest takie samo dla każdej metody sigmy, więc wynik nie zależy od metody programu.",
      warnMiss: "Nie udało się trafić w cel dokładniej niż {v}. Dodaj miejsce po przecinku albo zmień numer zestawu.",
      warnStep: "σ to tylko {v} działki przyrządu, dane są schodkowe. Dodaj miejsce po przecinku, jeśli możesz.",
      vOk: "✓ Zgodne z: {list}. Różnica do {d}.", vBad: "✕ Żadna metoda nie daje takiego wyniku. Najbliżej: {m}, różnica {d}. Sprawdź kolejność pomiarów, granice i zakres danych.",
      vEmpty: "Wpisz wynik, a pokażę, której metodzie sigmy odpowiada.", vNaN: "To nie jest liczba.",
      copied: "Skopiowano {w}.", copyFail: "Przeglądarka nie dała dostępu do schowka – tekst jest zaznaczony, naciśnij Ctrl+C.",
      wRows: "25 wierszy po 5 wartości", wCol: "125 wartości w kolumnie",
      errors: { cpkPos: "Wpisz docelowe Cpk większe od zera.", cpkMax: "Cpk powyżej 12 nie ma sensu.", oneLimit: "Podaj co najmniej jedną granicę.", limits: "LSL musi być mniejsze od USL.",
        mean: "Podaj średnią procesu.", meanIn: "Średnia musi leżeć wewnątrz tolerancji.", ppk: "Ppk musi być dodatnie i nie większe niż Cpk.", seed: "Numer zestawu musi być liczbą dodatnią.",
        res: "Przy tej liczbie miejsc po przecinku σ to tylko {v} działki. Dodaj miejsce po przecinku albo obniż Cpk.", nan: "Pole „{f}” nie jest liczbą." },
      histT: "Histogram", runT: "Karta I – 125 pomiarów po kolei",
      notes: ["Metoda klasyczna liczy Cp i Cpk z MR̄/1,128, a Pp i Ppk z s(n−1).", "Metoda AIAG-VDA liczy Cp i Cpk z s(n−1), ale tylko po potwierdzeniu stabilności I-MR.", "Wpisz niższe Ppk, żeby sprawdzić, czy program nie myli obu sigm.", "To dane testowe, nie wyniki pomiarów. Wszystkie wskaźniki są liczone od nowa z liczb w tabeli."],
      lbl: { lsl: "LSL", usl: "USL", ucl: "GGK", lcl: "DGK" }
    },
    en: {
      intro: "Enter a target Cpk and get 125 test values (25 subgroups of 5) that produce exactly that result. Load them into your software and check that it calculates the same.",
      set: "Set the target", cpk: "Target Cpk", lsl: "Lower limit (LSL)", usl: "Upper limit (USL)", mean: "Process mean", center: "Centre",
      dec: "Decimal places", ppk: "Target Ppk (optional)", ppkPh: "same as Cpk", seed: "Set number", reroll: "Random",
      hint: "The example is ⌀10 ±0.05. An empty LSL or USL means a one-sided tolerance. A lower Ppk gives a drifting process, and the same set number always gives the same data.",
      result: "Set result", toAn: "Send to analysis", copyRows: "Copy 25 × 5", copyCol: "Copy 125 column", csv: "Download CSV", comma: "Comma", dot: "Dot",
      data: "Data", grp: "Grp", check: "Compare with another program", theirs: "Result from another program (Cpk or Ppk)", theirsPh: "e.g. 1.33",
      mHead: ["Sigma", "Cpk / Ppk", "To target", "Cp / Pp", "σ"],
      methods: {
        mr: ["MR̄ / 1.128", "classic: Cp, Cpk (individual values)"],
        s: ["s (n−1)", "Pp, Ppk; per AIAG-VDA also Cp, Cpk for a stable process"],
        r: ["R̄ / d₂", "X̄-R chart from 25 × 5 subgroups"],
        sb: ["s̄ / c₄", "X̄-s chart from 25 × 5 subgroups"],
        sp: ["pooled s / c₄", "pooled standard deviation of subgroups"]
      },
      target: "target", within: "σ = MR̄/1.128", overall: "σ = s(n−1)", oneSided: "one-sided tolerance",
      hit: "✓ On target ±{v}", miss: "✕ Off by up to {v}", stab: "✓ I-MR stability confirmed", unstab: "! I-MR stability: {n} violations",
      normOk: "✓ Normality A-D, p = {p}", normBad: "! Normality A-D, p = {p}", oos0: "✓ 0 of 125 out of tolerance", oos: "! {n} of 125 out of tolerance",
      facts: ["Mean x̄", "Min / Max", "MR̄", "σ within", "σ overall", "R̄ (25 × 5)", "Expected ppm"],
      noteDrift: "The drift is intentional: Cpk and Ppk clearly differ and I-MR stability will fail.",
      noteSame: "Cpk is the same for every sigma method, so the result doesn't depend on the program's method.",
      warnMiss: "Couldn't hit the target closer than {v}. Add a decimal place or change the set number.",
      warnStep: "σ is only {v} instrument steps, so the data are stepped. Add a decimal place if you can.",
      vOk: "✓ Matches: {list}. Difference up to {d}.", vBad: "✕ No method gives that result. Closest: {m}, difference {d}. Check the order of values, the limits and the data window.",
      vEmpty: "Enter a result and I'll show which sigma method it matches.", vNaN: "That's not a number.",
      copied: "Copied {w}.", copyFail: "The browser blocked the clipboard – the text is selected, press Ctrl+C.",
      wRows: "25 rows of 5 values", wCol: "125 values in a column",
      errors: { cpkPos: "Enter a target Cpk above zero.", cpkMax: "A Cpk above 12 makes no sense here.", oneLimit: "Enter at least one limit.", limits: "LSL must be smaller than USL.",
        mean: "Enter the process mean.", meanIn: "The mean must lie inside the tolerance.", ppk: "Ppk must be positive and not greater than Cpk.", seed: "The set number must be a positive number.",
        res: "With these decimal places σ is only {v} steps. Add a decimal place or lower the Cpk.", nan: "The “{f}” field is not a number." },
      histT: "Histogram", runT: "I chart – 125 values in order",
      notes: ["The classic method computes Cp and Cpk from MR̄/1.128, and Pp and Ppk from s(n−1).", "The AIAG-VDA method computes Cp and Cpk from s(n−1), but only after I-MR stability is confirmed.", "Enter a lower Ppk to check that a program doesn't mix up the two sigmas.", "These are test data, not measurements. All indices are recalculated from the numbers in the table."],
      lbl: { lsl: "LSL", usl: "USL", ucl: "UCL", lcl: "LCL" }
    }
  };
  var STORE = "hub-cpkgen-v1", IDS = ["cpk", "ppk", "lsl", "usl", "mean", "dec", "seed"];
  var S = { p: null, strs: null, rep: null, sep: "," };
  function lang() { return TL.lang(); }
  function L() { return T[lang()]; }
  function $(id) { return doc.getElementById("g-" + id); }
  function q(sel) { return doc.querySelector(sel); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function f(v, d) { return TL.fmt(v, d); }
  function signed(v, d) { var t = f(Math.abs(v), d); return Number(v.toFixed(d)) === 0 ? t : (v > 0 ? "+" : "−") + t; }
  function num(id) { var t = String($(id).value).trim().replace(",", ".").replace("−", "-"); if (t === "") return null; var v = Number(t); return isFinite(v) ? v : NaN; }

  function texts() {
    var t = L();
    doc.querySelectorAll("[data-g]").forEach(function (e) { var k = e.getAttribute("data-g"); if (typeof t[k] === "string") e.textContent = t[k]; });
    $("ppk").placeholder = t.ppkPh; $("theirs").placeholder = t.theirsPh;
    q("#g-methods thead").innerHTML = "<tr>" + t.mHead.map(function (h) { return '<th scope="col">' + h + "</th>"; }).join("") + "</tr>";
    q("#g-notes").innerHTML = t.notes.map(function (n) { return "<li>" + TL.esc(n) + "</li>"; }).join("");
  }
  function save() { try { var o = {}; IDS.forEach(function (k) { o[k] = $(k).value; }); o.sep = S.sep; localStorage.setItem(STORE, JSON.stringify(o)); } catch (e) { /* brak zapisu */ } }
  function restore() { try { var o = JSON.parse(localStorage.getItem(STORE) || "null"); if (!o) return; IDS.forEach(function (k) { if (o[k] != null) $(k).value = o[k]; }); if (o.sep === "." || o.sep === ",") S.sep = o.sep; } catch (e) { /* domyślne */ } }

  function read() {
    var t = L(), names = { cpk: t.cpk, ppk: t.ppk, lsl: t.lsl, usl: t.usl, mean: t.mean, seed: t.seed };
    var v = { cpk: num("cpk"), ppk: num("ppk"), lsl: num("lsl"), usl: num("usl"), mean: num("mean"), dec: Number($("dec").value), seed: num("seed") };
    for (var k in names) if (typeof v[k] === "number" && isNaN(v[k])) return { msg: fill(t.errors.nan, { f: names[k] }) };
    var c = GEN.check(v);
    if (c.error) return { msg: fill(t.errors[c.error], { v: f(c.arg || 0, 1) }) };
    return c;
  }
  function setStale(on) {
    ["g-result", "g-data", "g-check"].forEach(function (id) { doc.getElementById(id).classList.toggle("tl-stale", on); });
    ["toan", "rows", "col", "csv"].forEach(function (id) { $(id).disabled = on; });
  }
  function run() {
    var p = read(), err = $("err");
    markChips();
    if (p.msg) { err.textContent = p.msg; err.hidden = false; $("warn").hidden = true; setStale(true); return; }
    err.hidden = true; setStale(false);
    var g = GEN.generate(p);
    S.p = p; S.strs = g.strs; S.rep = GEN.analyze(g.strs, p);
    save(); render();
  }
  function markChips() { var v = num("cpk"); doc.querySelectorAll("#g-chips button").forEach(function (b) { b.classList.toggle("on", Number(b.dataset.v) === v); }); }
  function shown(s) { return S.sep === "," ? s.replace(".", ",") : s; }

  function render() {
    var t = L(), p = S.p, rep = S.rep, m = rep.methods, mr = m[0], ov = m[1], two = p.lsl != null && p.usl != null, ppkT = p.ppk == null ? p.cpk : p.ppk;
    $("rcpk").textContent = f(mr.cpk, 3); $("rcpkt").textContent = t.target + " " + f(p.cpk, 2) + ", " + t.within;
    $("rppk").textContent = f(ov.cpk, 3); $("rppkt").textContent = t.target + " " + f(ppkT, 2) + ", " + t.overall;
    $("rcp").textContent = two ? f(mr.cp, 3) : "–"; $("rcpt").textContent = two ? "Pp " + f(ov.cp, 3) : t.oneSided;
    var worst = Math.max.apply(null, m.map(function (r) { return Math.abs(r.err); })), pills = [];
    pills.push(worst <= 0.005 ? ["ok", fill(t.hit, { v: f(Math.max(worst, 0.001), 3) })] : ["bad", fill(t.miss, { v: f(worst, 3) })]);
    pills.push(rep.st.stable ? ["ok", t.stab] : [p.ppk != null && p.ppk < p.cpk ? "warn" : "bad", fill(t.unstab, { n: rep.st.total })]);
    if (rep.ad) pills.push(rep.ad.p > 0.05 ? ["ok", fill(t.normOk, { p: f(rep.ad.p, 2) })] : ["warn", fill(t.normBad, { p: f(rep.ad.p, 3) })]);
    var oos = rep.lo + rep.hi;
    pills.push(oos === 0 ? ["ok", t.oos0] : ["warn", fill(t.oos, { n: oos })]);
    $("pills").innerHTML = pills.map(function (x) { return '<span class="tl-pill tl-pill-' + x[0] + '">' + x[1] + "</span>"; }).join("");
    var warn = worst > 0.005 ? fill(t.warnMiss, { v: f(worst, 3) }) : p.sigU < 5 ? fill(t.warnStep, { v: f(p.sigU, 1) }) : "";
    $("warn").textContent = warn; $("warn").hidden = !warn;
    $("note").textContent = p.ppk != null && p.ppk < p.cpk ? t.noteDrift : t.noteSame;
    var d2 = Math.min(p.dec + 2, 6), st = rep.st, ppm = rep.ppm < 0.05 ? "0" : f(rep.ppm, rep.ppm < 10 ? 1 : 0);
    var vals = [f(rep.mean, d2), f(rep.min, p.dec) + " / " + f(rep.max, p.dec), f(st.mrbar, d2), f(st.mrbar / 1.128, d2), f(rep.s, d2), f(rep.rbar, d2), ppm];
    $("facts").innerHTML = t.facts.map(function (k, i) { return "<dt>" + k + "</dt><dd>" + vals[i] + "</dd>"; }).join("");
    renderTable(); renderMethods(); renderVerdict(); redraw();
  }
  function renderTable() {
    var rep = S.rep, p = S.p, h = "";
    for (var g = 0; g < 25; g++) {
      h += "<tr><td>" + (g + 1) + "</td>";
      for (var k = 0; k < 5; k++) {
        var i = g * 5 + k, v = rep.a[i], bad = (p.lsl != null && v < p.lsl) || (p.usl != null && v > p.usl);
        h += "<td" + (bad ? ' class="oos"' : "") + ">" + shown(S.strs[i]) + "</td>";
      }
      h += '<td class="calc">' + shown(rep.groups[g].m.toFixed(p.dec + 1)) + '</td><td class="calc">' + shown(rep.groups[g].R.toFixed(p.dec)) + "</td></tr>";
    }
    q("#g-table tbody").innerHTML = h;
    q("#g-table thead").innerHTML = "<tr><th>" + L().grp + "</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th class=\"calc\">X̄</th><th class=\"calc\">R</th></tr>";
  }
  function renderMethods() {
    var t = L(), rep = S.rep, p = S.p, mine = num("theirs"), d = Math.min(p.dec + 2, 6);
    q("#g-methods tbody").innerHTML = rep.methods.map(function (r) {
      var hit = mine != null && !isNaN(mine) && Math.abs(r.cpk - mine) <= 0.0051, nm = t.methods[r.key];
      return "<tr" + (hit ? ' class="hit"' : "") + "><td>" + nm[0] + "<span>" + nm[1] + '</span></td><td class="main">' + (hit ? "✓ " : "") + f(r.cpk, 3) + "</td><td>" + signed(r.err, 3) + "</td><td>" + (r.cp == null ? "–" : f(r.cp, 3)) + "</td><td>" + f(r.sigma, d) + "</td></tr>";
    }).join("");
  }
  function renderVerdict() {
    var t = L(), el = $("verdict"), raw = $("theirs").value.trim();
    if (!S.rep) return;
    if (!raw) { el.textContent = t.vEmpty; el.className = "tl-small muted"; return; }
    var v = num("theirs");
    if (v == null || isNaN(v)) { el.textContent = t.vNaN; el.className = "tl-pill tl-pill-bad"; return; }
    var rows = S.rep.methods.map(function (r) { return { r: r, d: Math.abs(r.cpk - v) }; }).sort(function (a, b) { return a.d - b.d; });
    var hits = rows.filter(function (x) { return x.d <= 0.0051; });
    if (hits.length) { el.textContent = fill(t.vOk, { list: hits.map(function (x) { return t.methods[x.r.key][0]; }).join(", "), d: f(Math.max.apply(null, hits.map(function (x) { return x.d; })), 3) }); el.className = "tl-pill tl-pill-ok"; }
    else { el.textContent = fill(t.vBad, { m: t.methods[rows[0].r.key][0], d: f(rows[0].d, 3) }); el.className = "tl-pill tl-pill-bad"; }
  }
  function redraw() {
    if (!S.rep || q("#pane-gen").hidden) return;
    var rep = S.rep, p = S.p, t = L();
    CH.hist(q("#g-hist"), rep.a, { lsl: p.lsl, usl: p.usl, mean: rep.mean, s: rep.s, dec: p.dec, lang: lang(), labels: t.lbl });
    CH.run(q("#g-run"), rep.a, { lsl: p.lsl, usl: p.usl, mean: rep.mean, iL: rep.st.iL, iU: rep.st.iU, dec: p.dec, lang: lang(), labels: t.lbl });
  }

  function copy(text, what) {
    var t = L(), msg = $("copymsg");
    function fallback() {
      var ta = $("copyarea"); ta.value = text; ta.hidden = false; ta.focus(); ta.select();
      var ok = false; try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
      if (ok) { ta.hidden = true; msg.textContent = fill(t.copied, { w: what }); } else msg.textContent = t.copyFail;
    }
    if (!navigator.clipboard) return fallback();
    navigator.clipboard.writeText(text).then(function () { $("copyarea").hidden = true; msg.textContent = fill(t.copied, { w: what }); }).catch(fallback);
  }
  function rowsText() { var o = []; for (var g = 0; g < 25; g++) o.push(S.strs.slice(g * 5, g * 5 + 5).map(shown).join("\t")); return o.join("\r\n"); }
  function colText() { return S.strs.map(shown).join("\r\n"); }
  function downloadCSV() {
    var p = S.p, out = "nr;podgrupa;wartosc\r\n";
    S.strs.forEach(function (v, i) { out += (i + 1) + ";" + (Math.floor(i / 5) + 1) + ";" + shown(v) + "\r\n"; });
    var a = doc.createElement("a"), url = URL.createObjectURL(new Blob(["﻿" + out], { type: "text/csv;charset=utf-8" }));
    a.href = url; a.download = "generator_cpk_" + String(p.cpk).replace(".", "_") + "_zestaw_" + p.seed + ".csv";
    doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }
  function setSep(c) {
    S.sep = c; $("sepc").setAttribute("aria-pressed", String(c === ",")); $("sepd").setAttribute("aria-pressed", String(c === "."));
    save(); if (S.rep) renderTable();
  }

  function init() {
    texts(); restore();
    var timer = 0; function later() { clearTimeout(timer); timer = setTimeout(run, 220); }
    IDS.forEach(function (k) { $(k).addEventListener("input", later); $(k).addEventListener("change", later); });
    q("#g-chips").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { $("cpk").value = lang() === "pl" ? b.dataset.v.replace(".", ",") : b.dataset.v; run(); } });
    $("center").addEventListener("click", function () {
      var l = num("lsl"), u = num("usl"), d = Number($("dec").value);
      if (l == null || u == null || isNaN(l) || isNaN(u)) return;
      $("mean").value = f((l + u) / 2, d); run();
    });
    $("reroll").addEventListener("click", function () { $("seed").value = String(1 + Math.floor(Math.random() * 999999)); run(); });
    $("rows").addEventListener("click", function () { copy(rowsText(), L().wRows); });
    $("col").addEventListener("click", function () { copy(colText(), L().wCol); });
    $("csv").addEventListener("click", downloadCSV);
    $("sepc").addEventListener("click", function () { setSep(","); });
    $("sepd").addEventListener("click", function () { setSep("."); });
    $("theirs").addEventListener("input", function () { if (S.rep) { renderMethods(); renderVerdict(); } });
    $("toan").addEventListener("click", function () { if (S.rep) root.CPKTool.load(S.strs.map(Number), S.p.lsl, S.p.usl); });
    root.addEventListener("hub:lang", function () { texts(); if (S.rep) render(); });
    var rt = null; root.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(redraw, 150); });
    setSep(S.sep);
    run();
  }
  root.CPKGenUI = { redraw: redraw, state: function () { return S; }, run: run };
  init();
})(window);
