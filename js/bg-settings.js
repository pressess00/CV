/* Panel ustawień tła: włącz/wyłącz, liczba elementów, tempo, wybór kształtów,
   własne rysunki 2D (rysowane myszą/palcem) i modele 3D (STL/OBJ). Zapis tylko w tej przeglądarce. */
(function (root) {
  var doc = root.document, BG = root.HubBG;
  if (!BG) return;

  var T = {
    pl: {
      btn: "Ustawienia", title: "Ustawienia strony", page: "Strona", stats: "Pokaż statystyki projektów", holo: "Widok HOLO (beta)", bgH: "Tło", on: "Animacja tła", count: "Elementów naraz", speed: "Tempo",
      shapes: "Kształty", all: "Wszystkie", none: "Żadne", mine: "Twoje rysunki", draw: "Narysuj 2D", load3d: "Wczytaj 3D (STL / OBJ)",
      empty: "Brak. Narysuj szkic albo wczytaj model.", del: "Usuń", reset: "Przywróć domyślne", close: "Zamknij",
      note: "Ustawienia i rysunki zapisują się tylko w tej przeglądarce.",
      padTitle: "Narysuj szkic", snap: "Przyciągaj do siatki (5 mm)", toolsLabel: "Narzędzia",
      tools: { line: "Linia", polyline: "Polilinia", rect: "Prostokąt", circle: "Okrąg", arc: "Łuk", free: "Odręcznie" },
      hints: { line: "Przeciągnij od początku do końca linii.", polyline: "Klikaj kolejne punkty. Zakończ dwuklikiem, Enterem albo kliknięciem w ostatni punkt.", rect: "Przeciągnij od jednego narożnika do przeciwległego.", circle: "Przeciągnij od środka na zewnątrz – długość to promień.", arc: "Kliknij początek, potem koniec, a trzecim kliknięciem wskaż wygięcie łuku.", free: "Rysuj myszą lub palcem. Każde pociągnięcie to osobna linia." },
      name: "Nazwa", label: "Wymiar / opis (opcjonalnie)", undo: "Cofnij", clear: "Wyczyść", save: "Zapisz", cancel: "Anuluj",
      tooBig: "Plik jest za duży (max 20 MB).", bad: "Nie udało się odczytać modelu.", full: "Za mało miejsca w przeglądarce. Usuń któryś rysunek.",
      emptyPad: "Najpierw coś narysuj.", max: "Maksymalnie 12 własnych rysunków.", preview: "Podgląd", show: "Pokazuj w tle:", autorot: "Obracaj", resetView: "Widok domyślny", previewHint: "Przeciągnij, żeby obrócić. Kółko myszy lub dwa palce – przybliżenie.", edges: "krawędzi", slow: "wolno", fast: "szybko"
    },
    en: {
      btn: "Settings", title: "Site settings", page: "Page", stats: "Show project statistics", holo: "HOLO view (beta)", bgH: "Background", on: "Background animation", count: "Items at once", speed: "Speed",
      shapes: "Shapes", all: "All", none: "None", mine: "Your drawings", draw: "Draw 2D", load3d: "Load 3D (STL / OBJ)",
      empty: "None yet. Draw a sketch or load a model.", del: "Delete", reset: "Restore defaults", close: "Close",
      note: "Settings and drawings are saved in this browser only.",
      padTitle: "Draw a sketch", snap: "Snap to grid (5 mm)", toolsLabel: "Tools",
      tools: { line: "Line", polyline: "Polyline", rect: "Rectangle", circle: "Circle", arc: "Arc", free: "Freehand" },
      hints: { line: "Drag from the start to the end of the line.", polyline: "Click each point. Finish with a double-click, Enter or a click on the last point.", rect: "Drag from one corner to the opposite one.", circle: "Drag from the centre outwards – the length is the radius.", arc: "Click the start, then the end, then a third click sets the bulge.", free: "Draw with mouse or finger. Each stroke is a separate line." },
      name: "Name", label: "Dimension / note (optional)", undo: "Undo", clear: "Clear", save: "Save", cancel: "Cancel",
      tooBig: "File is too large (max 20 MB).", bad: "Couldn't read the model.", full: "Not enough browser storage. Delete a drawing.",
      emptyPad: "Draw something first.", max: "Up to 12 custom drawings.", preview: "Preview", show: "Show in background:", autorot: "Rotate", resetView: "Default view", previewHint: "Drag to rotate. Mouse wheel or two fingers to zoom.", edges: "edges", slow: "slow", fast: "fast"
    }
  };
  function L() { return T[doc.documentElement.lang === "en" ? "en" : "pl"]; }
  function el(tag, attrs, html) {
    var e = doc.createElement(tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid() { return "u" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  function name(o) { return o[doc.documentElement.lang === "en" ? "en" : "pl"]; }

  /* ---------- 3D import: STL (binary/ASCII) and OBJ -> feature edges ---------- */
  function trianglesFromSTL(buf) {
    var dv = new DataView(buf), tris = [];
    if (buf.byteLength >= 84) {
      var n = dv.getUint32(80, true);
      if (84 + n * 50 === buf.byteLength) {
        for (var i = 0; i < n; i++) {
          var o = 84 + i * 50 + 12, t = [];
          for (var v = 0; v < 9; v++) t.push(dv.getFloat32(o + v * 4, true));
          tris.push(t);
        }
        return tris;
      }
    }
    var txt = new TextDecoder().decode(buf), re = /vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/g, m, cur = [];
    while ((m = re.exec(txt))) { cur.push(+m[1], +m[2], +m[3]); if (cur.length === 9) { tris.push(cur); cur = []; } }
    return tris;
  }
  function trianglesFromOBJ(txt) {
    var vs = [], tris = [];
    txt.split(/\r?\n/).forEach(function (line) {
      var p = line.trim().split(/\s+/);
      if (p[0] === "v") vs.push([+p[1], +p[2], +p[3]]);
      else if (p[0] === "f") {
        var idx = p.slice(1).map(function (q) { var k = parseInt(q.split("/")[0], 10); return k < 0 ? vs.length + k : k - 1; });
        for (var i = 1; i < idx.length - 1; i++) {
          var a = vs[idx[0]], b = vs[idx[i]], c = vs[idx[i + 1]];
          if (a && b && c) tris.push(a.concat(b, c));
        }
      }
    });
    return tris;
  }
  function featureEdges(tris) {
    if (!tris.length) throw new Error("empty");
    var min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    tris.forEach(function (t) { for (var i = 0; i < 9; i++) { var a = i % 3; if (t[i] < min[a]) min[a] = t[i]; if (t[i] > max[a]) max[a] = t[i]; } });
    var span = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 1;
    var c = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], q = span * 1e-5;
    var map = {};
    function key(x, y, z) { return Math.round(x / q) + "," + Math.round(y / q) + "," + Math.round(z / q); }
    tris.forEach(function (t) {
      var ux = t[3] - t[0], uy = t[4] - t[1], uz = t[5] - t[2], vx = t[6] - t[0], vy = t[7] - t[1], vz = t[8] - t[2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz);
      if (!nl) return;
      var n = [nx / nl, ny / nl, nz / nl];
      for (var e = 0; e < 3; e++) {
        var i1 = e * 3, i2 = ((e + 1) % 3) * 3;
        var k1 = key(t[i1], t[i1 + 1], t[i1 + 2]), k2 = key(t[i2], t[i2 + 1], t[i2 + 2]);
        var k = k1 < k2 ? k1 + "|" + k2 : k2 + "|" + k1;
        if (!map[k]) map[k] = { p: [t[i1], t[i1 + 1], t[i1 + 2], t[i2], t[i2 + 1], t[i2 + 2]], n: [] };
        map[k].n.push(n);
      }
    });
    var cos = Math.cos(25 * Math.PI / 180), flat = Math.cos(1 * Math.PI / 180), keep = [], smooth = [];
    Object.keys(map).forEach(function (k) {
      var m = map[k];
      if (m.n.length !== 2) { keep.push(m.p); return; }
      var a = m.n[0], b = m.n[1], d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      if (d < cos) keep.push(m.p);
      else if (d < flat) smooth.push(m.p.concat(a, b));
    });
    if (!keep.length && !smooth.length) throw new Error("no edges");
    function len(A) { return Math.hypot(A[3] - A[0], A[4] - A[1], A[5] - A[2]); }
    if (keep.length > 1500) { keep.sort(function (A, B) { return len(B) - len(A); }); keep = keep.slice(0, 1500); }
    if (smooth.length > 4000) { var step = smooth.length / 4000, sm = []; for (var i = 0; i < 4000; i++) sm.push(smooth[Math.floor(i * step)]); smooth = sm; }
    var s = 2 / span, e = [], sl = [];
    function P(arr, p) {
      arr.push(+((p[0] - c[0]) * s).toFixed(3), +((p[1] - c[1]) * s).toFixed(3), +(-(p[2] - c[2]) * s).toFixed(3),
               +((p[3] - c[0]) * s).toFixed(3), +((p[4] - c[1]) * s).toFixed(3), +(-(p[5] - c[2]) * s).toFixed(3));
    }
    keep.forEach(function (p) { P(e, p); });
    smooth.forEach(function (p) {
      P(sl, p);
      sl.push(+p[6].toFixed(2), +p[7].toFixed(2), +(-p[8]).toFixed(2), +p[9].toFixed(2), +p[10].toFixed(2), +(-p[11]).toFixed(2));
    });
    return { v: 2, e: e, s: sl };
  }
  root.HubBGImport = { trianglesFromSTL: trianglesFromSTL, trianglesFromOBJ: trianglesFromOBJ, featureEdges: featureEdges };

  /* ---------- page options (statystyki) ---------- */
  var UIKEY = "hub-ui-v1";
  function uiGet() { try { return JSON.parse(localStorage.getItem(UIKEY) || "{}") || {}; } catch (e) { return {}; } }
  function uiSet(o) { try { localStorage.setItem(UIKEY, JSON.stringify(o)); } catch (e) { /* brak zapisu */ } }
  function applyStats() { var st = doc.getElementById("stats"); if (st) st.hidden = !uiGet().stats; }

  /* ---------- UI ---------- */
  var panel, padBox, btn, msgEl, mineOpen = false;

  function addCustom(item) {
    var s = BG.get();
    if (s.custom.length >= 12) { say(L().max); return false; }
    s.custom.push(item);
    if (!BG.set({ custom: s.custom })) {
      s.custom.pop(); BG.set({ custom: s.custom }); say(L().full); return false;
    }
    render();
    return true;
  }
  function say(t) { if (msgEl) { msgEl.textContent = t; msgEl.hidden = !t; } }

  function render() {
    if (!panel) return;
    var t = L(), s = BG.get();
    panel.querySelector(".bgp-title").textContent = t.title;
    panel.querySelector(".bgp-close").setAttribute("aria-label", t.close);
    var body = panel.querySelector(".bgp-body");
    body.innerHTML = "";

    var pageSec = el("div", { class: "bgp-section bgp-page" }, '<div class="bgp-head"><h3>' + esc(t.page) + '</h3></div>');
    var stl = el("label", { class: "bgp-row bgp-switch" }, '<span>' + esc(t.stats) + '</span><input type="checkbox" id="bgp-stats"' + (uiGet().stats ? " checked" : "") + '><i aria-hidden="true"></i>');
    stl.querySelector("input").addEventListener("change", function (e) { var o = uiGet(); o.stats = e.target.checked; uiSet(o); applyStats(); });
    pageSec.appendChild(stl);
    if (root.HubHolo && doc.getElementById("featured")) {
      var hol = el("label", { class: "bgp-row bgp-switch" }, '<span>' + esc(t.holo) + '</span><input type="checkbox" id="bgp-holo"' + (uiGet().holo !== false ? " checked" : "") + '><i aria-hidden="true"></i>');
      hol.querySelector("input").addEventListener("change", function (e) { var o = uiGet(); o.holo = e.target.checked; uiSet(o); root.HubHolo.apply(); });
      pageSec.appendChild(hol);
    }
    body.appendChild(pageSec);
    body.appendChild(el("div", { class: "bgp-head bgp-head-top" }, '<h3>' + esc(t.bgH) + '</h3>'));

    var on = el("label", { class: "bgp-row bgp-switch" }, '<span>' + esc(t.on) + '</span><input type="checkbox" id="bgp-on"' + (s.on ? " checked" : "") + '><i aria-hidden="true"></i>');
    on.querySelector("input").addEventListener("change", function (e) { BG.set({ on: e.target.checked }); render(); });
    body.appendChild(on);

    var cnt = el("label", { class: "bgp-row bgp-range" }, '<span>' + esc(t.count) + ' <b id="bgp-count-val">' + s.count + '</b></span><input type="range" id="bgp-count" min="1" max="8" step="1" value="' + s.count + '">');
    cnt.querySelector("input").addEventListener("input", function (e) { cnt.querySelector("b").textContent = e.target.value; BG.set({ count: +e.target.value }); });
    body.appendChild(cnt);

    var spd = el("label", { class: "bgp-row bgp-range" }, '<span>' + esc(t.speed) + ' <b>' + s.speed.toFixed(1) + '×</b></span><input type="range" id="bgp-speed" min="0.25" max="3" step="0.25" value="' + s.speed + '"><small><em>' + esc(t.slow) + '</em><em>' + esc(t.fast) + '</em></small>');
    spd.querySelector("input").addEventListener("input", function (e) { spd.querySelector("b").textContent = (+e.target.value).toFixed(1) + "×"; BG.set({ speed: +e.target.value }); });
    body.appendChild(spd);

    var dis = !s.on;
    [cnt, spd].forEach(function (n) { n.classList.toggle("bgp-dim", dis); });

    var sh = el("div", { class: "bgp-section" + (dis ? " bgp-dim" : "") });
    sh.appendChild(el("div", { class: "bgp-head" }, '<h3>' + esc(t.shapes) + ' <small>' + (BG.shapes.length - s.off.length) + '/' + BG.shapes.length + '</small></h3><span><button type="button" data-all="1">' + esc(t.all) + '</button><button type="button" data-all="0">' + esc(t.none) + '</button></span>'));
    var grid = el("div", { class: "bgp-shapes" });
    BG.shapes.forEach(function (x) {
      var c = el("label", { class: "bgp-chip" }, '<input type="checkbox" data-shape="' + x.id + '"' + (s.off.indexOf(x.id) === -1 ? " checked" : "") + '><span>' + esc(name(x.name)) + '</span>');
      grid.appendChild(c);
    });
    grid.addEventListener("change", function (e) {
      var id = e.target.getAttribute("data-shape"); if (!id) return;
      var off = BG.get().off.filter(function (z) { return z !== id; });
      if (!e.target.checked) off.push(id);
      BG.set({ off: off }); render();
    });
    sh.querySelectorAll("[data-all]").forEach(function (b) {
      b.addEventListener("click", function () { BG.set({ off: b.getAttribute("data-all") === "1" ? [] : BG.shapes.map(function (x) { return x.id; }) }); render(); });
    });
    sh.appendChild(grid);
    body.appendChild(sh);

    var mine = el("details", { class: "bgp-section bgp-mine" + (dis ? " bgp-dim" : ""), id: "bgp-mine" });
    if (mineOpen) mine.setAttribute("open", "");
    mine.addEventListener("toggle", function () { mineOpen = mine.open; });
    mine.appendChild(el("summary", { class: "bgp-head" }, '<h3>' + esc(t.mine) + '</h3>'));
    var actions = el("div", { class: "bgp-actions" });
    var drawBtn = el("button", { type: "button", class: "bgp-btn", id: "bgp-draw" }, "✎ " + esc(t.draw));
    drawBtn.addEventListener("click", openPad);
    var fileLbl = el("label", { class: "bgp-btn" }, "⬚ " + esc(t.load3d) + '<input type="file" id="bgp-file" accept=".stl,.obj" hidden>');
    fileLbl.querySelector("input").addEventListener("change", onFile);
    actions.appendChild(drawBtn); actions.appendChild(fileLbl);
    mine.appendChild(actions);
    msgEl = el("p", { class: "bgp-msg", role: "status" }); msgEl.hidden = true;
    mine.appendChild(msgEl);
    var list = el("ul", { class: "bgp-list", id: "bgp-list" });
    if (!s.custom.length) list.appendChild(el("li", { class: "bgp-empty" }, esc(t.empty)));
    s.custom.forEach(function (c) {
      var is3d = c.type === "3d" || c.type === "extrude";
      var li = el("li", null, '<label><input type="checkbox" data-cid="' + c.id + '"' + (c.on !== false ? " checked" : "") + ' aria-label="' + esc(t.show) + ' ' + esc(c.name) + '"><span class="bgp-tag">' + (is3d ? "3D" : "2D") + '</span></label>' +
        '<button type="button" class="bgp-name" data-view="' + c.id + '" title="' + esc(t.preview) + '">' + esc(c.name) + '</button>' +
        '<button type="button" class="bgp-eye" data-view="' + c.id + '" aria-label="' + esc(t.preview) + ' ' + esc(c.name) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button>' +
        '<button type="button" data-del="' + c.id + '" aria-label="' + esc(t.del) + ' ' + esc(c.name) + '">✕</button>');
      list.appendChild(li);
    });
    list.addEventListener("change", function (e) {
      var id = e.target.getAttribute("data-cid"); if (!id) return;
      BG.set({ custom: BG.get().custom.map(function (c) { if (c.id === id) c.on = e.target.checked; return c; }) });
    });
    list.addEventListener("click", function (e) {
      var v = e.target.closest && e.target.closest("[data-view]");
      if (v) { openPreview(v.getAttribute("data-view")); return; }
      var id = e.target.getAttribute("data-del"); if (!id) return;
      BG.set({ custom: BG.get().custom.filter(function (c) { return c.id !== id; }) }); render();
    });
    mine.appendChild(list);
    body.appendChild(mine);

    var foot = el("div", { class: "bgp-foot" }, '<p>' + esc(t.note) + '</p>');
    var rs = el("button", { type: "button", class: "bgp-link" }, esc(t.reset));
    rs.addEventListener("click", function () { BG.reset(); render(); });
    foot.appendChild(rs);
    body.appendChild(foot);
  }

  function onFile(e) {
    var f = e.target.files && e.target.files[0], t = L();
    e.target.value = "";
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) { say(t.tooBig); return; }
    var isObj = /\.obj$/i.test(f.name), r = new FileReader();
    r.onload = function () {
      try {
        var tris = isObj ? trianglesFromOBJ(r.result) : trianglesFromSTL(r.result);
        var edges = featureEdges(tris);
        say("");
        var nid = uid();
        if (addCustom({ id: nid, type: "3d", name: f.name.replace(/\.(stl|obj)$/i, "").slice(0, 40), label: "", data: edges, on: true })) openPreview(nid);
      } catch (err) { say(t.bad); }
    };
    r.onerror = function () { say(t.bad); };
    if (isObj) r.readAsText(f); else r.readAsArrayBuffer(f);
  }

  /* ---------- drawing pad: js/bg-pad.js ---------- */
  function openPad() {
    if (!root.HubBGPad || padBox) return;
    padBox = root.HubBGPad.open({
      lang: doc.documentElement.lang,
      count: function () { return BG.get().custom.length; },
      onSave: function (item) { item.id = uid(); item.on = true; return addCustom(item); },
      errorText: function () { return msgEl ? msgEl.textContent : ""; },
      onClose: function () { padBox = null; }
    });
  }

  /* ---------- model preview ---------- */
  var viewBox = null;
  function openPreview(id) {
    var item = BG.get().custom.filter(function (c) { return c.id === id; })[0];
    if (!item || !BG.drawPreview) return;
    var t = L(), inst = BG.instFor(item), is3d = inst.mode === "edges" || inst.mode === "extrude";
    if (viewBox) viewBox.close();
    var box = el("div", { class: "bgp-pad bgp-view", role: "dialog", "aria-modal": "true", "aria-label": t.preview + ": " + item.name });
    var info = item.type === "3d" ? (Array.isArray(item.data) ? item.data.length / 6 : item.data.e.length / 6) + " " + t.edges : "";
    box.innerHTML = '<div class="bgp-pad-in"><div class="bgp-view-head"><h3>' + esc(item.name) + (info ? ' <small>' + esc(info) + '</small>' : '') + '</h3><button type="button" class="bgp-close" data-v="close" aria-label="' + esc(t.close) + '">✕</button></div>' +
      '<p class="bgp-hint">' + esc(is3d ? t.previewHint : "") + '</p>' +
      '<canvas class="bgp-view-canvas" width="640" height="420"></canvas>' +
      '<div class="bgp-pad-row">' + (is3d ? '<label class="bgp-snap" style="margin-left:0"><input type="checkbox" id="bgp-autorot" checked> ' + esc(t.autorot) + '</label><button type="button" data-v="reset">' + esc(t.resetView) + '</button>' : '') + '</div></div>';
    doc.body.appendChild(box);
    var cvs = box.querySelector("canvas"), g = cvs.getContext("2d"), DPR = Math.min(root.devicePixelRatio || 1, 2);
    var W = 640, H = 420;
    cvs.width = W * DPR; cvs.height = H * DPR;
    var view = { rot: 0.6, tilt: 0.7, zoom: 1 }, t0 = performance.now(), last = t0, running = true, dragP = null, pinch = null;
    var pointers = {};
    function frame(now) {
      if (!running) return;
      var dt = now - last; last = now;
      var auto = box.querySelector("#bgp-autorot");
      if (is3d && auto && auto.checked && !dragP) view.rot += dt / 1000 * 0.35;
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.clearRect(0, 0, W, H);
      g.strokeStyle = "rgba(154,164,178,0.08)"; g.lineWidth = 1;
      for (var x = 0; x <= W; x += 20) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
      for (var y = 0; y <= H; y += 20) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
      var size = Math.min(W, H) * (is3d ? 0.4 : 0.3) * view.zoom;
      BG.drawPreview(g, inst, { x: is3d ? W * 0.45 : W / 2, y: H / 2 + (is3d ? 10 : 0), size: size, rot: view.rot, tilt: view.tilt, age: Math.min(now - t0, 4000), boost: 2.3 });
      root.requestAnimationFrame(frame);
    }
    function close() { running = false; box.remove(); doc.removeEventListener("keydown", onKey); viewBox = null; }
    function onKey(e) { if (e.key === "Escape") close(); }
    doc.addEventListener("keydown", onKey);
    box.addEventListener("click", function (e) {
      if (e.target === box) return close();
      var a = e.target.closest && e.target.closest("[data-v]"); a = a && a.getAttribute("data-v");
      if (a === "close") close();
      else if (a === "reset") { view.rot = 0.6; view.tilt = 0.7; view.zoom = 1; }
    });
    if (is3d) {
      cvs.addEventListener("pointerdown", function (e) { cvs.setPointerCapture(e.pointerId); pointers[e.pointerId] = [e.clientX, e.clientY]; dragP = [e.clientX, e.clientY]; });
      cvs.addEventListener("pointermove", function (e) {
        if (!pointers[e.pointerId]) return;
        pointers[e.pointerId] = [e.clientX, e.clientY];
        var ids = Object.keys(pointers);
        if (ids.length === 2) {
          var p1 = pointers[ids[0]], p2 = pointers[ids[1]], d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
          if (pinch) view.zoom = Math.max(0.4, Math.min(3, view.zoom * d / pinch));
          pinch = d; return;
        }
        if (!dragP) return;
        view.rot += (e.clientX - dragP[0]) * 0.01;
        view.tilt = Math.max(-1.5, Math.min(1.5, view.tilt + (e.clientY - dragP[1]) * 0.01));
        dragP = [e.clientX, e.clientY];
      });
      function up(e) { delete pointers[e.pointerId]; pinch = null; if (!Object.keys(pointers).length) dragP = null; }
      cvs.addEventListener("pointerup", up); cvs.addEventListener("pointercancel", up);
      cvs.addEventListener("wheel", function (e) { e.preventDefault(); view.zoom = Math.max(0.4, Math.min(3, view.zoom * (e.deltaY < 0 ? 1.1 : 0.9))); }, { passive: false });
    }
    root.requestAnimationFrame(frame);
    viewBox = { close: close, view: view };
    root.__bgView = viewBox;
    box.querySelector("[data-v=close]").focus();
  }

  /* ---------- open / close ---------- */
  function openPanel() {
    panel.hidden = false; btn.setAttribute("aria-expanded", "true"); render();
    panel.querySelector(".bgp-close").focus();
  }
  function closePanel() { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); }

  function mount() {
    var t = L();
    btn = el("button", { type: "button", class: "bgp-open", id: "bg-settings-btn", "aria-expanded": "false", "aria-controls": "bg-panel", title: t.title },
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg><span class="bgp-open-l">' + esc(t.btn) + '</span>');
    btn.setAttribute("aria-label", t.title);
    var links = doc.getElementById("nav-links");
    if (links) { var li = el("li"); li.appendChild(btn); links.insertBefore(li, links.lastElementChild); }
    else { btn.classList.add("bgp-float"); doc.body.appendChild(btn); }
    panel = el("aside", { class: "bgp", id: "bg-panel", hidden: "" }, '<header><h2 class="bgp-title"></h2><button type="button" class="bgp-close">✕</button></header><div class="bgp-body"></div>');
    doc.body.appendChild(panel);
    btn.addEventListener("click", function () { if (panel.hidden) openPanel(); else closePanel(); });
    panel.querySelector(".bgp-close").addEventListener("click", closePanel);
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden && !padBox && !viewBox) closePanel(); });
    root.addEventListener("hub:lang", function () {
      var tt = L(); btn.querySelector("span").textContent = tt.btn; btn.title = tt.title; btn.setAttribute("aria-label", tt.title);
      if (!panel.hidden) render();
    });
  }
  mount();
  applyStats();
  function openCad() { if (/^#cad$/.test(root.location.hash)) { mineOpen = true; if (panel.hidden) openPanel(); else render(); var m = doc.getElementById("bgp-mine"); if (m) m.scrollIntoView({ block: "start" }); } }
  root.addEventListener("hashchange", openCad);
  openCad();
})(window);
