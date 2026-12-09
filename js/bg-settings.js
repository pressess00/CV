/* Panel ustawień tła: włącz/wyłącz, liczba elementów, tempo, wybór kształtów,
   własne rysunki 2D (rysowane myszą/palcem) i modele 3D (STL/OBJ). Zapis tylko w tej przeglądarce. */
(function (root) {
  var doc = root.document, BG = root.HubBG;
  if (!BG) return;

  var T = {
    pl: {
      btn: "Tło", title: "Ustawienia tła", on: "Animacja tła", count: "Elementów naraz", speed: "Tempo",
      shapes: "Kształty", all: "Wszystkie", none: "Żadne", mine: "Twoje rysunki", draw: "Narysuj 2D", load3d: "Wczytaj 3D (STL / OBJ)",
      empty: "Brak. Narysuj szkic albo wczytaj model.", del: "Usuń", reset: "Przywróć domyślne", close: "Zamknij",
      note: "Ustawienia i rysunki zapisują się tylko w tej przeglądarce.",
      padTitle: "Narysuj szkic", snap: "Przyciągaj do siatki (5 mm)", toolsLabel: "Narzędzia",
      tools: { line: "Linia", polyline: "Polilinia", rect: "Prostokąt", circle: "Okrąg", arc: "Łuk", free: "Odręcznie" },
      hints: { line: "Przeciągnij od początku do końca linii.", polyline: "Klikaj kolejne punkty. Zakończ dwuklikiem, Enterem albo kliknięciem w ostatni punkt.", rect: "Przeciągnij od jednego narożnika do przeciwległego.", circle: "Przeciągnij od środka na zewnątrz – długość to promień.", arc: "Kliknij początek, potem koniec, a trzecim kliknięciem wskaż wygięcie łuku.", free: "Rysuj myszą lub palcem. Każde pociągnięcie to osobna linia." },
      name: "Nazwa", label: "Wymiar / opis (opcjonalnie)", undo: "Cofnij", clear: "Wyczyść", save: "Zapisz", cancel: "Anuluj",
      tooBig: "Plik jest za duży (max 20 MB).", bad: "Nie udało się odczytać modelu.", full: "Za mało miejsca w przeglądarce. Usuń któryś rysunek.",
      emptyPad: "Najpierw coś narysuj.", max: "Maksymalnie 12 własnych rysunków.", slow: "wolno", fast: "szybko"
    },
    en: {
      btn: "Background", title: "Background settings", on: "Background animation", count: "Items at once", speed: "Speed",
      shapes: "Shapes", all: "All", none: "None", mine: "Your drawings", draw: "Draw 2D", load3d: "Load 3D (STL / OBJ)",
      empty: "None yet. Draw a sketch or load a model.", del: "Delete", reset: "Restore defaults", close: "Close",
      note: "Settings and drawings are saved in this browser only.",
      padTitle: "Draw a sketch", snap: "Snap to grid (5 mm)", toolsLabel: "Tools",
      tools: { line: "Line", polyline: "Polyline", rect: "Rectangle", circle: "Circle", arc: "Arc", free: "Freehand" },
      hints: { line: "Drag from the start to the end of the line.", polyline: "Click each point. Finish with a double-click, Enter or a click on the last point.", rect: "Drag from one corner to the opposite one.", circle: "Drag from the centre outwards – the length is the radius.", arc: "Click the start, then the end, then a third click sets the bulge.", free: "Draw with mouse or finger. Each stroke is a separate line." },
      name: "Name", label: "Dimension / note (optional)", undo: "Undo", clear: "Clear", save: "Save", cancel: "Cancel",
      tooBig: "File is too large (max 20 MB).", bad: "Couldn't read the model.", full: "Not enough browser storage. Delete a drawing.",
      emptyPad: "Draw something first.", max: "Up to 12 custom drawings.", slow: "slow", fast: "fast"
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
    var cos = Math.cos(25 * Math.PI / 180), keep = [];
    Object.keys(map).forEach(function (k) {
      var m = map[k];
      if (m.n.length !== 2) { keep.push(m.p); return; }
      var a = m.n[0], b = m.n[1];
      if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < cos) keep.push(m.p);
    });
    if (!keep.length) throw new Error("no edges");
    if (keep.length > 1500) {
      keep.sort(function (A, B) { return Math.hypot(B[3] - B[0], B[4] - B[1], B[5] - B[2]) - Math.hypot(A[3] - A[0], A[4] - A[1], A[5] - A[2]); });
      keep = keep.slice(0, 1500);
    }
    var s = 2 / span, out = [];
    keep.forEach(function (p) {
      out.push(+((p[0] - c[0]) * s).toFixed(3), +((p[1] - c[1]) * s).toFixed(3), +(-(p[2] - c[2]) * s).toFixed(3),
               +((p[3] - c[0]) * s).toFixed(3), +((p[4] - c[1]) * s).toFixed(3), +(-(p[5] - c[2]) * s).toFixed(3));
    });
    return out;
  }
  root.HubBGImport = { trianglesFromSTL: trianglesFromSTL, trianglesFromOBJ: trianglesFromOBJ, featureEdges: featureEdges };

  /* ---------- UI ---------- */
  var panel, padBox, btn, msgEl;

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

    var mine = el("div", { class: "bgp-section" + (dis ? " bgp-dim" : "") });
    mine.appendChild(el("div", { class: "bgp-head" }, '<h3>' + esc(t.mine) + '</h3>'));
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
      var li = el("li", null, '<label><input type="checkbox" data-cid="' + c.id + '"' + (c.on !== false ? " checked" : "") + '><span class="bgp-tag">' + (c.type === "3d" ? "3D" : "2D") + '</span><span>' + esc(c.name) + '</span></label><button type="button" data-del="' + c.id + '" aria-label="' + esc(t.del) + ' ' + esc(c.name) + '">✕</button>');
      list.appendChild(li);
    });
    list.addEventListener("change", function (e) {
      var id = e.target.getAttribute("data-cid"); if (!id) return;
      BG.set({ custom: BG.get().custom.map(function (c) { if (c.id === id) c.on = e.target.checked; return c; }) });
    });
    list.addEventListener("click", function (e) {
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
        addCustom({ id: uid(), type: "3d", name: f.name.replace(/\.(stl|obj)$/i, "").slice(0, 40), label: "", data: edges, on: true });
      } catch (err) { say(t.bad); }
    };
    r.onerror = function () { say(t.bad); };
    if (isObj) r.readAsText(f); else r.readAsArrayBuffer(f);
  }

  /* ---------- drawing pad (mini CAD) ---------- */
  var TOOLS = [
    { id: "line", icon: '<path d="M4 20L20 4"/>' },
    { id: "polyline", icon: '<path d="M3 19l5-9 6 5 7-11"/>' },
    { id: "rect", icon: '<rect x="4" y="6" width="16" height="12"/>' },
    { id: "circle", icon: '<circle cx="12" cy="12" r="8"/><path d="M12 12h8" stroke-dasharray="2 2"/>' },
    { id: "arc", icon: '<path d="M4 18a10 10 0 0 1 16 0"/>' },
    { id: "free", icon: '<path d="M3 17c3-6 5 2 8-4s5 4 10-6"/>' }
  ];
  var CELL = 20, MM = 5;

  function openPad() {
    var t = L();
    if (padBox) padBox.remove();
    padBox = el("div", { class: "bgp-pad", role: "dialog", "aria-modal": "true", "aria-label": t.padTitle });
    var tb = TOOLS.map(function (x, i) {
      return '<button type="button" class="bgp-tool" data-tool="' + x.id + '" aria-pressed="' + (i === 0) + '" title="' + esc(t.tools[x.id]) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + x.icon + '</svg><span>' + esc(t.tools[x.id]) + '</span></button>';
    }).join("");
    padBox.innerHTML = '<div class="bgp-pad-in"><h3>' + esc(t.padTitle) + '</h3><p class="bgp-hint" id="bgp-hint"></p>' +
      '<div class="bgp-tools" role="toolbar" aria-label="' + esc(t.toolsLabel) + '">' + tb + '</div>' +
      '<div class="bgp-canvas-wrap"><canvas class="bg-pad" width="640" height="400"></canvas><span class="bgp-readout" id="bgp-readout"></span></div>' +
      '<div class="bgp-pad-row"><button type="button" data-a="undo">' + esc(t.undo) + '</button><button type="button" data-a="clear">' + esc(t.clear) + '</button>' +
      '<label class="bgp-snap"><input type="checkbox" id="bgp-snap" checked> ' + esc(t.snap) + '</label></div>' +
      '<label class="bgp-field"><span>' + esc(t.name) + '</span><input type="text" id="bgp-pad-name" maxlength="40"></label>' +
      '<label class="bgp-field"><span>' + esc(t.label) + '</span><input type="text" id="bgp-pad-label" maxlength="24" placeholder="⌀20 H7"></label>' +
      '<p class="bgp-msg" role="status" hidden></p>' +
      '<div class="bgp-pad-row end"><button type="button" data-a="cancel">' + esc(t.cancel) + '</button><button type="button" class="bgp-primary" data-a="save">' + esc(t.save) + '</button></div></div>';
    doc.body.appendChild(padBox);

    var c = padBox.querySelector("canvas"), g = c.getContext("2d");
    var hint = padBox.querySelector("#bgp-hint"), readout = padBox.querySelector("#bgp-readout"), msg = padBox.querySelector(".bgp-msg");
    var snapBox = padBox.querySelector("#bgp-snap");
    var strokes = [], tool = "line", drag = null, poly = null, arc = null, hover = null;

    function mm(px) { return Math.round(px / CELL * MM * 10) / 10; }
    function setHint() { hint.textContent = t.hints[tool]; }
    function snap(p) { return snapBox.checked ? [Math.round(p[0] / CELL) * CELL, Math.round(p[1] / CELL) * CELL] : p; }
    function pt(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; }
    function circlePts(cx, cy, r) { var out = []; for (var i = 0; i <= 48; i++) { var a = i / 48 * Math.PI * 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; }
    function arcPts3(p1, p2, p3) {
      var ax = p1[0], ay = p1[1], bx = p2[0], by = p2[1], cx = p3[0], cy = p3[1];
      var d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
      if (Math.abs(d) < 1e-6) return [p1, p3];
      var ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
      var uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
      var r = Math.hypot(ax - ux, ay - uy), a1 = Math.atan2(ay - uy, ax - ux), a2 = Math.atan2(by - uy, bx - ux), a3 = Math.atan2(cy - uy, cx - ux);
      function norm(a) { while (a < 0) a += Math.PI * 2; return a; }
      var s13 = norm(a3 - a1), s12 = norm(a2 - a1), sweep = s12 < s13 ? s13 : s13 - Math.PI * 2;
      var out = [], n = Math.max(8, Math.ceil(Math.abs(sweep) / (Math.PI / 24)));
      for (var i = 0; i <= n; i++) { var a = a1 + sweep * i / n; out.push([ux + Math.cos(a) * r, uy + Math.sin(a) * r]); }
      return out;
    }
    function shapeFor(p0, p1) {
      if (tool === "line") return [p0, p1];
      if (tool === "rect") return [p0, [p1[0], p0[1]], p1, [p0[0], p1[1]], p0];
      if (tool === "circle") return circlePts(p0[0], p0[1], Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
      return null;
    }
    function measure(p0, p1) {
      if (!p0 || !p1) return "";
      if (tool === "rect") return mm(Math.abs(p1[0] - p0[0])) + " × " + mm(Math.abs(p1[1] - p0[1])) + " mm";
      if (tool === "circle") return "⌀" + mm(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 2) + " mm";
      return mm(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])) + " mm";
    }
    function line(pts, color, w, dash) {
      if (!pts || pts.length < 2) return;
      g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []);
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke(); g.setLineDash([]);
    }
    function redraw() {
      g.clearRect(0, 0, c.width, c.height);
      g.lineWidth = 1;
      for (var x = 0; x <= c.width; x += CELL) { g.strokeStyle = x % (CELL * 5) ? "rgba(154,164,178,0.10)" : "rgba(34,211,238,0.18)"; g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, c.height); g.stroke(); }
      for (var y = 0; y <= c.height; y += CELL) { g.strokeStyle = y % (CELL * 5) ? "rgba(154,164,178,0.10)" : "rgba(34,211,238,0.18)"; g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(c.width, y + 0.5); g.stroke(); }
      g.lineJoin = g.lineCap = "round";
      strokes.forEach(function (s) { line(s, "#22d3ee", 2); });
      var prev = "rgba(34,211,238,0.6)";
      if (drag && drag.pts) line(drag.pts, prev, 2, tool === "free" ? null : [6, 4]);
      if (poly) line(hover ? poly.concat([hover]) : poly, prev, 2, [6, 4]);
      if (arc) line(arc.length === 2 && hover ? arcPts3(arc[0], hover, arc[1]) : hover ? [arc[0], hover] : arc, prev, 2, [6, 4]);
      if (hover && tool !== "free") { g.fillStyle = "#22d3ee"; g.fillRect(hover[0] - 3, hover[1] - 3, 6, 6); }
    }
    function commit(pts) { if (pts && pts.length >= 2) strokes.push(pts.map(function (p) { return [p[0], p[1]]; })); }
    function finishPoly() { if (poly && poly.length >= 2) commit(poly); poly = null; readout.textContent = ""; redraw(); }

    padBox.querySelectorAll("[data-tool]").forEach(function (b) {
      b.addEventListener("click", function () {
        finishPoly(); arc = null; drag = null;
        tool = b.getAttribute("data-tool");
        padBox.querySelectorAll("[data-tool]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        setHint(); redraw();
      });
    });

    c.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      var p = tool === "free" ? pt(e) : snap(pt(e));
      if (tool === "polyline") {
        if (!poly) poly = [p];
        else { var l0 = poly[poly.length - 1]; if (Math.hypot(p[0] - l0[0], p[1] - l0[1]) < 4) finishPoly(); else poly.push(p); }
        redraw(); return;
      }
      if (tool === "arc") {
        if (!arc) arc = [p];
        else if (arc.length === 1) arc.push(p);
        else { commit(arcPts3(arc[0], p, arc[1])); arc = null; readout.textContent = ""; }
        redraw(); return;
      }
      c.setPointerCapture(e.pointerId);
      drag = { p0: p, pts: tool === "free" ? [p] : null };
    });
    c.addEventListener("pointermove", function (e) {
      var raw = pt(e), p = tool === "free" ? raw : snap(raw);
      hover = p;
      if (drag) {
        if (tool === "free") { var l = drag.pts[drag.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 3) drag.pts.push(p); }
        else { drag.pts = shapeFor(drag.p0, p); readout.textContent = measure(drag.p0, p); }
      } else if (poly) readout.textContent = measure(poly[poly.length - 1], p);
      else if (arc) readout.textContent = arc.length === 1 ? measure(arc[0], p) : "";
      redraw();
    });
    c.addEventListener("pointerleave", function () { hover = null; redraw(); });
    function up() {
      if (!drag) return;
      var pts = drag.pts;
      if (pts && pts.length >= 2) {
        var a = pts[0], b = pts[pts.length - 1];
        var big = tool === "free" ? pts.length > 2 : tool === "circle" ? Math.hypot(pts[0][0] - drag.p0[0], pts[0][1] - drag.p0[1]) > 3 : Math.hypot(b[0] - a[0], b[1] - a[1]) > 3 || (tool === "rect" && Math.hypot(pts[2][0] - a[0], pts[2][1] - a[1]) > 3);
        if (big) commit(pts);
      }
      drag = null; readout.textContent = ""; redraw();
    }
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("dblclick", finishPoly);

    function close() { padBox.remove(); padBox = null; doc.removeEventListener("keydown", onKey); }
    function onKey(e) {
      if (e.key === "Escape") { if (poly || arc) { poly = null; arc = null; readout.textContent = ""; redraw(); } else close(); }
      else if (e.key === "Enter" && poly) finishPoly();
    }
    doc.addEventListener("keydown", onKey);
    padBox.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-a]"); a = a && a.getAttribute("data-a");
      if (e.target === padBox) return close();
      if (a === "undo") { if (poly) poly = null; else if (arc) arc = null; else strokes.pop(); redraw(); }
      else if (a === "clear") { strokes = []; poly = null; arc = null; redraw(); }
      else if (a === "cancel") close();
      else if (a === "save") {
        finishPoly();
        if (!strokes.length) { msg.textContent = t.emptyPad; msg.hidden = false; return; }
        var mn = [Infinity, Infinity], mx = [-Infinity, -Infinity];
        strokes.forEach(function (s) { s.forEach(function (p) { mn[0] = Math.min(mn[0], p[0]); mn[1] = Math.min(mn[1], p[1]); mx[0] = Math.max(mx[0], p[0]); mx[1] = Math.max(mx[1], p[1]); }); });
        var span = Math.max(mx[0] - mn[0], mx[1] - mn[1]) || 1, cx = (mn[0] + mx[0]) / 2, cy = (mn[1] + mx[1]) / 2;
        var data = strokes.map(function (s) { return s.map(function (p) { return [+((p[0] - cx) / span * 2).toFixed(3), +((p[1] - cy) / span * 2).toFixed(3)]; }); });
        var nm = padBox.querySelector("#bgp-pad-name").value.trim() || (t.padTitle + " " + (BG.get().custom.length + 1));
        if (addCustom({ id: uid(), type: "2d", name: nm, label: padBox.querySelector("#bgp-pad-label").value.trim(), data: data, on: true })) close();
        else { msg.textContent = msgEl.textContent; msg.hidden = false; }
      }
    });
    root.__bgPad = { strokes: function () { return strokes; } };
    setHint(); redraw();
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
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg><span>' + esc(t.btn) + '</span>');
    var links = doc.getElementById("nav-links");
    if (links) { var li = el("li"); li.appendChild(btn); links.insertBefore(li, links.lastElementChild); }
    else { btn.classList.add("bgp-float"); doc.body.appendChild(btn); }
    panel = el("aside", { class: "bgp", id: "bg-panel", hidden: "" }, '<header><h2 class="bgp-title"></h2><button type="button" class="bgp-close">✕</button></header><div class="bgp-body"></div>');
    doc.body.appendChild(panel);
    btn.addEventListener("click", function () { if (panel.hidden) openPanel(); else closePanel(); });
    panel.querySelector(".bgp-close").addEventListener("click", closePanel);
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden && !padBox) closePanel(); });
    root.addEventListener("hub:lang", function () {
      var tt = L(); btn.querySelector("span").textContent = tt.btn; btn.title = tt.title;
      if (!panel.hidden) render();
    });
  }
  mount();
})(window);
