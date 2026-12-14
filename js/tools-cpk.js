/* Narzędzie „Zdolność procesu”: zakładka Analiza (pomiary → Cp/Cpk/Pp/Ppk, normalność, stabilność, CSV, PDF). */
(function (root) {
  var doc = root.document, SPC = root.SPC, CH = root.SPCCharts, TL = root.TOOLS, MAX = 500;
  var META = ["studyId", "studyName", "revision", "customer", "project", "partNumber", "partName", "characteristic", "sccc", "charType", "nominal", "lsl", "usl", "cpTarget", "cpkTarget", "sampleTarget", "pThreshold"];

  var T = {
    pl: {
      h: "Zdolność procesu Cp / Cpk", lead: "Analiza pomiarów i generator danych testowych w jednym. Wszystko liczy się w przeglądarce.",
      tabAn: "Analiza pomiarów", tabGen: "Generator próbek",
      newS: "Nowe", imp: "Import CSV", exp: "Eksport CSV", pdf: "Raport PDF", sort: "Sortuj", shuffle: "Mieszaj", heat: "Mapa odchyleń", sample: "Przykład",
      study: "Dane badania (do raportu i CSV)", studyId: "ID badania", studyName: "Nazwa badania", revision: "Rewizja", customer: "Klient", project: "Projekt",
      partNumber: "Nr części", partName: "Nazwa części", characteristic: "Charakterystyka", sccc: "SC / CC", na: "brak",
      data: "Pomiary (do 500)", charType: "Rodzaj tolerancji", bilateral: "Dwustronna", upper: "Jednostronna górna", lower: "Jednostronna dolna",
      nominal: "Nominał", lsl: "Dolna granica (LSL)", usl: "Górna granica (USL)", cpTarget: "Cel Cp", cpkTarget: "Cel Cpk", sampleTarget: "Min. liczba pomiarów", pThreshold: "Próg p normalności",
      n: "Liczba pomiarów", mean: "Średnia", s: "Odch. std. s", sw: "σ wewn. (MR̄/d₂)", ctl: "x̄ ± 3s", range: "Min / Max",
      ppm: "Szac. poza tolerancją", nok: "Poza tolerancją (faktycznie)", ad: "Normalność A-D",
      needData: "Wklej co najmniej 2 pomiary.", limitsErr: "Górna granica musi być większa od dolnej.", needLimit: "Podaj granicę tolerancji dla wybranego rodzaju tolerancji.",
      tooMany: "Wklejono {n} wartości – liczę pierwsze 500.",
      okTarget: "Cpk {v} spełnia cel {t}.", badTarget: "Cpk {v} jest poniżej celu {t}.",
      lowN: "Tylko {n} pomiarów – cel to co najmniej {t}.",
      normOk: "Normalność (Anderson-Darling): p = {p} – rozkład można uznać za normalny.", normBad: "Normalność (Anderson-Darling): p = {p} – rozkład odbiega od normalnego, wskaźniki mogą być mylące.",
      stabOk: "Karta I-MR: proces stabilny.", stabBad: "Karta I-MR: {n} naruszeń reguł stabilności ({list}).",
      rules: ["punkt poza granicą", "2 z 3 poza 2σ", "4 z 5 poza 1σ", "9 po jednej stronie", "15 w ±1σ", "MR poza granicą"],
      verdict: { great: "bardzo dobra", ok: "zdolny", weak: "na granicy", bad: "niezdolny" },
      histT: "Histogram z krzywą normalną", runT: "Karta wartości indywidualnych (I)", heatT: "Pomiary – mapa odchyleń od średniej",
      heatLegend: "zielony < 1s, żółty 1–2s, czerwony ≥ 2s od średniej; obramowanie = poza tolerancją",
      note: "Cp/Cpk: σ wewnątrz z rozstępu ruchomego (MR̄/1,128) – zmienność krótkoterminowa. Pp/Ppk: s ze wszystkich pomiarów – zmienność całkowita. Szacowane ppm liczone osobno dla każdej granicy. Plik CSV jest zgodny z dodatkiem Cp/Cpk z Control Suite.",
      imported: "Wczytano badanie z pliku.", impErr: "Nie udało się odczytać pliku CSV.", newConfirm: "Wyczyścić pomiary i dane badania?",
      lbl: { lsl: "LSL", usl: "USL", ucl: "GGK", lcl: "DGK" }
    },
    en: {
      h: "Process capability Cp / Cpk", lead: "Measurement analysis and a test-data generator in one. Everything runs in your browser.",
      tabAn: "Analyse measurements", tabGen: "Sample generator",
      newS: "New", imp: "Import CSV", exp: "Export CSV", pdf: "PDF report", sort: "Sort", shuffle: "Shuffle", heat: "Deviation map", sample: "Example",
      study: "Study details (for report and CSV)", studyId: "Study ID", studyName: "Study name", revision: "Revision", customer: "Customer", project: "Project",
      partNumber: "Part number", partName: "Part name", characteristic: "Characteristic", sccc: "SC / CC", na: "none",
      data: "Measurements (up to 500)", charType: "Tolerance type", bilateral: "Bilateral", upper: "One-sided upper", lower: "One-sided lower",
      nominal: "Nominal", lsl: "Lower limit (LSL)", usl: "Upper limit (USL)", cpTarget: "Cp target", cpkTarget: "Cpk target", sampleTarget: "Min. sample size", pThreshold: "Normality p threshold",
      n: "Count", mean: "Mean", s: "Std. dev. s", sw: "σ within (MR̄/d₂)", ctl: "x̄ ± 3s", range: "Min / Max",
      ppm: "Est. out of tolerance", nok: "Out of tolerance (actual)", ad: "Normality A-D",
      needData: "Paste at least 2 measurements.", limitsErr: "The upper limit must be greater than the lower one.", needLimit: "Enter the limit required by the selected tolerance type.",
      tooMany: "{n} values pasted – using the first 500.",
      okTarget: "Cpk {v} meets the target {t}.", badTarget: "Cpk {v} is below the target {t}.",
      lowN: "Only {n} measurements – the target is at least {t}.",
      normOk: "Normality (Anderson-Darling): p = {p} – the data can be treated as normal.", normBad: "Normality (Anderson-Darling): p = {p} – the data deviate from normal, indices may mislead.",
      stabOk: "I-MR chart: process is stable.", stabBad: "I-MR chart: {n} stability rule violations ({list}).",
      rules: ["point beyond limit", "2 of 3 beyond 2σ", "4 of 5 beyond 1σ", "9 on one side", "15 within ±1σ", "MR beyond limit"],
      verdict: { great: "very good", ok: "capable", weak: "borderline", bad: "not capable" },
      histT: "Histogram with normal curve", runT: "Individuals chart (I)", heatT: "Measurements – deviation map",
      heatLegend: "green < 1s, yellow 1–2s, red ≥ 2s from the mean; outline = out of tolerance",
      note: "Cp/Cpk: σ within from the moving range (MR̄/1.128) – short-term variation. Pp/Ppk: s from all measurements – overall variation. Estimated ppm is computed separately for each limit. The CSV file is compatible with the Control Suite Cp/Cpk add-on.",
      imported: "Study loaded from file.", impErr: "Couldn't read the CSV file.", newConfirm: "Clear the measurements and study details?",
      lbl: { lsl: "LSL", usl: "USL", ucl: "UCL", lcl: "LCL" }
    }
  };
  function lang() { return TL.lang(); }
  function L() { return T[lang()]; }
  function $(s) { return doc.querySelector(s); }
  function fmt(v, d) { return TL.fmt(v, d); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function num(sel) { return TL.num($(sel)); }
  var heat = false, last = null;

  function texts() {
    var t = L();
    doc.querySelectorAll("[data-c]").forEach(function (e) { var k = e.getAttribute("data-c"); if (typeof t[k] === "string") e.textContent = t[k]; });
    var ct = $("#cpk-type"), v = ct.value;
    ct.innerHTML = '<option value="bilateral">' + t.bilateral + '</option><option value="upper">' + t.upper + '</option><option value="lower">' + t.lower + '</option>';
    ct.value = v || "bilateral";
    var sc = $("#cpk-m-sccc"), sv = sc.value;
    sc.innerHTML = '<option value="">' + t.na + '</option><option>SC</option><option>CC</option>'; sc.value = sv;
  }

  function values() {
    var v = SPC.parse($("#cpk-data").value);
    return { all: v.length, v: v.slice(0, MAX) };
  }
  function decimals(v) { var m = 0; v.forEach(function (x) { var s = String(x), i = s.indexOf("."); if (i >= 0) m = Math.max(m, s.length - i - 1); }); return Math.min(Math.max(m, 2), 5); }
  function verdict(x) {
    var t = L();
    if (x === null || x === undefined) return ["", ""];
    if (x >= 1.67) return ["great", t.verdict.great];
    if (x >= 1.33) return ["ok", t.verdict.ok];
    if (x >= 1) return ["weak", t.verdict.weak];
    return ["bad", t.verdict.bad];
  }
  function limits() {
    var type = $("#cpk-type").value, lsl = num("#cpk-lsl"), usl = num("#cpk-usl");
    if (type === "upper") lsl = null;
    if (type === "lower") usl = null;
    return { type: type, lsl: lsl, usl: usl };
  }
  function syncType() {
    var type = $("#cpk-type").value;
    $("#cpk-lsl").disabled = type === "upper"; $("#cpk-usl").disabled = type === "lower";
  }

  function calc() {
    var t = L(), d = values(), vals = d.v, lim = limits(), err = $("#cpk-err"), out = $("#cpk-out"), st = $("#cpk-status");
    $("#cpk-count").textContent = d.all + " / " + MAX;
    function fail(m) { err.textContent = m; err.hidden = false; out.hidden = true; st.innerHTML = ""; last = null; CH.hist($("#cpk-canvas"), null); CH.run($("#cpk-run"), null); renderHeat(); }
    if (vals.length < 2) return fail(t.needData);
    if ((lim.type === "bilateral" && (lim.lsl === null || lim.usl === null)) ||
        (lim.type === "upper" && lim.usl === null) || (lim.type === "lower" && lim.lsl === null)) return fail(t.needLimit);
    if (lim.lsl !== null && lim.usl !== null && lim.usl <= lim.lsl) return fail(t.limitsErr);
    var r = SPC.analyze(vals, lim.lsl, lim.usl), dec = decimals(vals);
    last = { r: r, v: vals, lim: lim, dec: dec };
    err.hidden = true;
    var cpkT = num("#cpk-tcpk"), nT = num("#cpk-tn"), pT = num("#cpk-tp"), main = r.cpk !== null ? r.cpk : r.ppk, pills = [];
    if (d.all > MAX) pills.push(["warn", fill(t.tooMany, { n: d.all })]);
    if (main !== null && cpkT !== null) pills.push(main >= cpkT ? ["ok", fill(t.okTarget, { v: fmt(main, 2), t: fmt(cpkT, 2) })] : ["bad", fill(t.badTarget, { v: fmt(main, 2), t: fmt(cpkT, 2) })]);
    if (nT !== null && r.n < nT) pills.push(["warn", fill(t.lowN, { n: r.n, t: nT })]);
    if (r.ad) pills.push(r.ad.p >= (pT === null ? 0.05 : pT) ? ["ok", fill(t.normOk, { p: fmt(r.ad.p, 3) })] : ["warn", fill(t.normBad, { p: fmt(r.ad.p, 3) })]);
    if (r.st.stable) pills.push(["ok", t.stabOk]);
    else pills.push(["warn", fill(t.stabBad, { n: r.st.total, list: r.st.counts.map(function (c, i) { return c ? t.rules[i] + ": " + c : null; }).filter(Boolean).join(", ") })]);
    st.innerHTML = pills.map(function (p) { return '<p class="tl-pill tl-pill-' + p[0] + '">' + TL.esc(p[1]) + '</p>'; }).join("");
    function card(id, label, v) {
      var vd = verdict(v);
      return '<div class="tl-card ' + (vd[0] ? "tl-" + vd[0] : "") + '" id="' + id + '"><span>' + label + '</span><b>' + fmt(v, 2) + '</b>' + (vd[1] ? '<em>' + vd[1] + '</em>' : '') + '</div>';
    }
    out.innerHTML = '<div class="tl-cards">' + card("cpk-cp", "Cp", r.cp) + card("cpk-cpk", "Cpk", r.cpk) + card("cpk-pp", "Pp", r.pp) + card("cpk-ppk", "Ppk", r.ppk) + '</div>' +
      '<dl class="tl-stats">' +
      '<dt>' + t.n + '</dt><dd id="cpk-n">' + r.n + '</dd>' +
      '<dt>' + t.mean + '</dt><dd>' + fmt(r.mean, dec + 1) + '</dd>' +
      '<dt>' + t.s + '</dt><dd>' + fmt(r.s, dec + 1) + '</dd>' +
      '<dt>' + t.sw + '</dt><dd>' + fmt(r.sw, dec + 1) + '</dd>' +
      '<dt>' + t.ctl + '</dt><dd>' + fmt(r.lcl, dec) + ' / ' + fmt(r.ucl, dec) + '</dd>' +
      '<dt>' + t.range + '</dt><dd>' + fmt(r.min, dec) + ' / ' + fmt(r.max, dec) + '</dd>' +
      '<dt>' + t.ppm + '</dt><dd>' + (r.ppm === null ? "—" : fmt(r.ppm, r.ppm < 10 ? 2 : 0) + " ppm") + '</dd>' +
      '<dt>' + t.nok + '</dt><dd id="cpk-nok">' + r.nok + '</dd>' +
      '<dt>' + t.ad + '</dt><dd>' + (r.ad ? "A² = " + fmt(r.ad.A2, 3) + ", p = " + fmt(r.ad.p, 3) : "—") + '</dd></dl>';
    out.hidden = false;
    draw();
    renderHeat();
  }
  function draw() {
    if (!last) return;
    var r = last.r, t = L();
    CH.hist($("#cpk-canvas"), last.v, { lsl: last.lim.lsl, usl: last.lim.usl, mean: r.mean, s: r.s, dec: last.dec, lang: lang(), labels: t.lbl });
    CH.run($("#cpk-run"), last.v, { lsl: last.lim.lsl, usl: last.lim.usl, mean: r.mean, iL: r.st.iL, iU: r.st.iU, dec: last.dec, lang: lang(), labels: t.lbl });
  }
  function renderHeat() {
    var box = $("#cpk-heat"), btn = $("#cpk-heatbtn");
    btn.setAttribute("aria-pressed", String(heat));
    box.hidden = !heat && !doc.body.classList.contains("print-cpk");
    if (box.hidden || !last) { box.querySelector(".tl-heatgrid").innerHTML = ""; return; }
    var r = last.r, dec = last.dec;
    box.querySelector(".tl-heatgrid").innerHTML = last.v.map(function (x, i) {
      var z = r.s > 0 ? Math.abs(x - r.mean) / r.s : 0, c = z >= 2 ? "hot" : z >= 1 ? "warm" : "cool";
      var out = (last.lim.lsl !== null && x < last.lim.lsl) || (last.lim.usl !== null && x > last.lim.usl);
      return '<span class="tl-h-' + c + (out ? " tl-h-out" : "") + '"><i>' + (i + 1) + '</i>' + fmt(x, dec) + '</span>';
    }).join("");
  }

  function setValues(arr) {
    $("#cpk-data").value = arr.map(function (x) { var s = String(x); return lang() === "pl" ? s.replace(".", ",") : s; }).join("\n");
    calc();
  }
  function sortData() { setValues(values().v.sort(function (a, b) { return a - b; })); }
  function shuffleData() { var a = values().v; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } setValues(a); }

  /* ---- CSV (zgodny z dodatkiem Control Suite) ---- */
  function field(id) { return $("#cpk-m-" + id); }
  function metaValue(id) {
    if (id === "charType") return $("#cpk-type").value;
    if (id === "lsl") return dot($("#cpk-lsl").value);
    if (id === "usl") return dot($("#cpk-usl").value);
    if (id === "nominal") return dot($("#cpk-nom").value);
    if (id === "cpTarget") return dot($("#cpk-tcp").value);
    if (id === "cpkTarget") return dot($("#cpk-tcpk").value);
    if (id === "sampleTarget") return $("#cpk-tn").value;
    if (id === "pThreshold") return dot($("#cpk-tp").value);
    return field(id) ? field(id).value : "";
  }
  function dot(s) { return String(s).trim().replace(",", "."); }
  function show(s) { s = String(s == null ? "" : s); return lang() === "pl" ? s.replace(".", ",") : s; }
  function setMeta(id, v) {
    var map = { charType: "#cpk-type", lsl: "#cpk-lsl", usl: "#cpk-usl", nominal: "#cpk-nom", cpTarget: "#cpk-tcp", cpkTarget: "#cpk-tcpk", sampleTarget: "#cpk-tn", pThreshold: "#cpk-tp" };
    if (map[id]) { var e = $(map[id]); e.value = id === "charType" ? (v || "bilateral") : show(v); return; }
    if (field(id)) field(id).value = v;
  }
  function q(v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
  function exportCSV() {
    var out = "Project Hub Cp/Cpk;CSV_VERSION;1\r\nSECTION;METADATA\r\n";
    META.forEach(function (id) { out += q(id) + ";" + q(metaValue(id)) + "\r\n"; });
    out += "SECTION;MEASUREMENTS\r\n";
    values().v.forEach(function (x, i) { out += (i + 1) + ";" + x + "\r\n"; });
    var name = (field("studyName").value || "CpCpk_badanie").replace(/[^a-z0-9_-]+/gi, "_") + ".csv";
    var a = doc.createElement("a"), url = URL.createObjectURL(new Blob(["﻿" + out], { type: "text/csv;charset=utf-8" }));
    a.href = url; a.download = name; doc.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
    return out;
  }
  function parseSemi(text) {
    return text.replace(/^﻿/, "").replace(/\\n/g, "\n").split(/\r?\n/).map(function (l) {
      var out = [], cur = "", inq = false;
      for (var i = 0; i < l.length; i++) {
        var ch = l[i];
        if (ch === '"' && l[i + 1] === '"' && inq) { cur += '"'; i++; }
        else if (ch === '"') inq = !inq;
        else if (ch === ";" && !inq) { out.push(cur); cur = ""; }
        else cur += ch;
      }
      out.push(cur); return out;
    });
  }
  function importText(text) {
    var rows = parseSemi(text), mode = "", meta = {}, vals = [];
    rows.forEach(function (r) {
      if (r[0] === "SECTION") { mode = r[1]; return; }
      if (mode === "METADATA" && r.length >= 2) meta[r[0]] = r[1];
      if (mode === "MEASUREMENTS" && r.length >= 2 && r[1] !== "") { var x = Number(String(r[1]).replace(",", ".")); if (isFinite(x)) vals[Number(r[0]) - 1] = x; }
    });
    vals = vals.filter(function (x) { return x !== undefined; });
    if (!vals.length && !Object.keys(meta).length) throw new Error("empty");
    META.forEach(function (id) { if (meta[id] !== undefined) setMeta(id, meta[id]); });
    syncType();
    setValues(vals);
  }
  function importFile(f) {
    var msg = $("#cpk-msg"), r = new FileReader();
    r.onload = function () {
      try { importText(String(r.result)); msg.textContent = L().imported; msg.className = "tl-pill tl-pill-ok"; }
      catch (e) { msg.textContent = L().impErr; msg.className = "tl-pill tl-pill-bad"; }
      msg.hidden = false;
    };
    r.readAsText(f, "UTF-8");
  }
  function newStudy() {
    if (values().all && !root.confirm(L().newConfirm)) return;
    META.forEach(function (id) { if (field(id)) field(id).value = ""; });
    $("#cpk-m-revision").value = "0";
    $("#cpk-type").value = "bilateral"; $("#cpk-lsl").value = ""; $("#cpk-usl").value = ""; $("#cpk-nom").value = "";
    $("#cpk-tcp").value = show("1.33"); $("#cpk-tcpk").value = show("1.33"); $("#cpk-tn").value = "30"; $("#cpk-tp").value = show("0.05");
    $("#cpk-data").value = ""; $("#cpk-msg").hidden = true; syncType(); calc();
  }
  function example() {
    var g = root.CPKGEN.generate({ cpk: 1.67, ppk: null, lsl: 19.97, usl: 20.03, mean: 20.004, dec: 3, seed: 7 });
    $("#cpk-type").value = "bilateral"; $("#cpk-nom").value = show("20.000"); $("#cpk-lsl").value = show("19.97"); $("#cpk-usl").value = show("20.03");
    syncType(); setValues(g.strs);
  }
  function report() {
    var det = $(".tl-study"), wasOpen = det.open;
    det.open = true; doc.body.classList.add("print-cpk"); renderHeat(); draw();
    var title = doc.title; doc.title = (field("studyName").value || "Cp_Cpk") + " — raport";
    root.print();
    setTimeout(function () { doc.title = title; det.open = wasOpen; doc.body.classList.remove("print-cpk"); renderHeat(); draw(); }, 300);
  }

  /* ---- zakładki ---- */
  function tab(which) {
    ["an", "gen"].forEach(function (k) {
      var on = k === which;
      $("#tab-" + k).setAttribute("aria-selected", String(on)); $("#tab-" + k).tabIndex = on ? 0 : -1;
      $("#pane-" + k).hidden = !on;
    });
    if (which === "an") draw(); else if (root.CPKGenUI) root.CPKGenUI.redraw();
  }

  function init() {
    texts(); syncType();
    var deb = null; function later() { clearTimeout(deb); deb = setTimeout(calc, 150); }
    ["#cpk-data", "#cpk-lsl", "#cpk-usl", "#cpk-tcpk", "#cpk-tn", "#cpk-tp"].forEach(function (s) { $(s).addEventListener("input", later); });
    $("#cpk-type").addEventListener("change", function () { syncType(); calc(); });
    $("#cpk-new").addEventListener("click", newStudy);
    $("#cpk-file").addEventListener("change", function (e) { var f = e.target.files[0]; e.target.value = ""; if (f) importFile(f); });
    $("#cpk-export").addEventListener("click", exportCSV);
    $("#cpk-pdf").addEventListener("click", report);
    $("#cpk-sort").addEventListener("click", sortData);
    $("#cpk-shuffle").addEventListener("click", shuffleData);
    $("#cpk-heatbtn").addEventListener("click", function () { heat = !heat; renderHeat(); });
    $("#cpk-sample").addEventListener("click", example);
    $("#tab-an").addEventListener("click", function () { tab("an"); });
    $("#tab-gen").addEventListener("click", function () { tab("gen"); });
    $(".tl-tabs").addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var to = $("#tab-an").getAttribute("aria-selected") === "true" ? "gen" : "an"; tab(to); $("#tab-" + to).focus(); }
    });
    root.addEventListener("hub:lang", function () { texts(); calc(); });
    var rt = null; root.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(draw, 150); });
    if (/#cpk-gen/.test(root.location.hash)) tab("gen");
    calc();
  }

  root.CPKTool = {
    load: function (vals, lsl, usl) {
      $("#cpk-type").value = lsl != null && usl != null ? "bilateral" : usl != null ? "upper" : "lower";
      $("#cpk-lsl").value = lsl == null ? "" : show(lsl); $("#cpk-usl").value = usl == null ? "" : show(usl);
      syncType(); setValues(vals); tab("an");
    },
    exportCSV: exportCSV, importText: importText, tab: tab, L: function () { return T[lang()]; }
  };
  init();
})(window);
