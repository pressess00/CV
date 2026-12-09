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
      padTitle: "Narysuj szkic", padHint: "Rysuj myszą lub palcem. Każde pociągnięcie to osobna linia.",
      name: "Nazwa", label: "Wymiar / opis (opcjonalnie)", undo: "Cofnij", clear: "Wyczyść", save: "Zapisz", cancel: "Anuluj",
      tooBig: "Plik jest za duży (max 20 MB).", bad: "Nie udało się odczytać modelu.", full: "Za mało miejsca w przeglądarce. Usuń któryś rysunek.",
      emptyPad: "Najpierw coś narysuj.", max: "Maksymalnie 12 własnych rysunków.", slow: "wolno", fast: "szybko"
    },
    en: {
      btn: "Background", title: "Background settings", on: "Background animation", count: "Items at once", speed: "Speed",
      shapes: "Shapes", all: "All", none: "None", mine: "Your drawings", draw: "Draw 2D", load3d: "Load 3D (STL / OBJ)",
      empty: "None yet. Draw a sketch or load a model.", del: "Delete", reset: "Restore defaults", close: "Close",
      note: "Settings and drawings are saved in this browser only.",
      padTitle: "Draw a sketch", padHint: "Draw with mouse or finger. Each stroke is a separate line.",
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

  /* ---------- drawing pad ---------- */
  function openPad() {
    var t = L();
    if (padBox) padBox.remove();
    padBox = el("div", { class: "bgp-pad", role: "dialog", "aria-modal": "true", "aria-label": t.padTitle });
    padBox.innerHTML = '<div class="bgp-pad-in"><h3>' + esc(t.padTitle) + '</h3><p class="bgp-hint">' + esc(t.padHint) + '</p>' +
      '<canvas class="bg-pad" width="640" height="400"></canvas>' +
      '<div class="bgp-pad-row"><button type="button" data-a="undo">' + esc(t.undo) + '</button><button type="button" data-a="clear">' + esc(t.clear) + '</button></div>' +
      '<label class="bgp-field"><span>' + esc(t.name) + '</span><input type="text" id="bgp-pad-name" maxlength="40"></label>' +
      '<label class="bgp-field"><span>' + esc(t.label) + '</span><input type="text" id="bgp-pad-label" maxlength="24" placeholder="⌀20 H7"></label>' +
      '<p class="bgp-msg" role="status" hidden></p>' +
      '<div class="bgp-pad-row end"><button type="button" data-a="cancel">' + esc(t.cancel) + '</button><button type="button" class="bgp-primary" data-a="save">' + esc(t.save) + '</button></div></div>';
    doc.body.appendChild(padBox);
    var c = padBox.querySelector("canvas"), g = c.getContext("2d"), strokes = [], cur = null;
    var msg = padBox.querySelector(".bgp-msg");
    function redraw() {
      g.clearRect(0, 0, c.width, c.height);
      g.strokeStyle = "rgba(154,164,178,0.12)"; g.lineWidth = 1;
      for (var x = 0; x <= c.width; x += 20) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, c.height); g.stroke(); }
      for (var y = 0; y <= c.height; y += 20) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(c.width, y + 0.5); g.stroke(); }
      g.strokeStyle = "#22d3ee"; g.lineWidth = 2; g.lineJoin = g.lineCap = "round";
      strokes.forEach(function (s) { if (s.length < 2) return; g.beginPath(); g.moveTo(s[0][0], s[0][1]); s.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.stroke(); });
    }
    function pt(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; }
    c.addEventListener("pointerdown", function (e) { c.setPointerCapture(e.pointerId); cur = [pt(e)]; strokes.push(cur); redraw(); });
    c.addEventListener("pointermove", function (e) {
      if (!cur) return;
      var p = pt(e), l = cur[cur.length - 1];
      if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 3) { cur.push(p); redraw(); }
    });
    function end() { if (cur && cur.length < 2) strokes.pop(); cur = null; redraw(); }
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
    function close() { padBox.remove(); padBox = null; doc.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") close(); }
    doc.addEventListener("keydown", onKey);
    padBox.addEventListener("click", function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a");
      if (e.target === padBox) return close();
      if (a === "undo") { strokes.pop(); redraw(); }
      else if (a === "clear") { strokes = []; redraw(); }
      else if (a === "cancel") close();
      else if (a === "save") {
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
    redraw();
    padBox.querySelector("canvas").focus();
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
