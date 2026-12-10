/* Edytor szkicu 2D (mini CAD) dla tła: łapanie punktów, oś symetrii + lustro, wymiary,
   automatyczne ⌀/R, wielokąt, oraz „Zrób bryłę” (wyciągnięcie z grubością ścianki).
   Siatka: 20 px = 5 mm (1 mm = 4 px). */
(function (root) {
  var doc = root.document;
  var CELL = 20, PX_MM = 4, SNAP_R = 12;

  var T = {
    pl: {
      title: "Narysuj szkic", toolsLabel: "Narzędzia",
      tools: { line: "Linia", poly: "Polilinia", rect: "Prostokąt", circle: "Okrąg", arc: "Łuk", polygon: "Wielokąt", free: "Odręcznie", axis: "Oś symetrii", dim: "Wymiar" },
      hints: {
        line: "Przeciągnij od początku do końca linii.",
        poly: "Klikaj kolejne punkty. Kliknięcie w pierwszy punkt zamyka obrys, Enter lub dwuklik kończy.",
        rect: "Przeciągnij od narożnika do przeciwległego narożnika.",
        circle: "Przeciągnij od środka na zewnątrz – długość to promień.",
        arc: "Kliknij początek, koniec, a trzecim kliknięciem wskaż wygięcie łuku.",
        polygon: "Przeciągnij od środka do wierzchołka. Liczbę boków ustaw obok.",
        free: "Rysuj myszą lub palcem.",
        axis: "Przeciągnij, żeby wstawić oś symetrii. Włącz „Lustro”, a kolejne kształty odbiją się względem osi.",
        dim: "Kliknij pierwszy punkt, drugi punkt, a trzecim kliknięciem odsuń linię wymiarową."
      },
      sides: "Boki", osnap: "Łap punkty", grid: "Siatka 5 mm", mirror: "Lustro", autodim: "Auto ⌀ / R",
      undo: "Cofnij", clear: "Wyczyść", name: "Nazwa", label: "Opis (opcjonalnie)",
      save2d: "Zapisz szkic 2D", solidTitle: "Zrób bryłę", height: "Wysokość [mm]", wall: "Ścianka [mm] (0 = pełna)",
      make3d: "Zapisz jako bryłę 3D", cancel: "Anuluj",
      emptyPad: "Najpierw coś narysuj.", noClosed: "Do bryły potrzebny jest zamknięty obrys: prostokąt, okrąg, wielokąt albo zamknięta polilinia.",
      wallBig: "Ścianka jest za gruba dla tego obrysu.", noAxis: "Najpierw wstaw oś symetrii.",
      snapNames: { end: "koniec", mid: "środek odcinka", cen: "środek", quad: "kwadrant", grid: "" }
    },
    en: {
      title: "Draw a sketch", toolsLabel: "Tools",
      tools: { line: "Line", poly: "Polyline", rect: "Rectangle", circle: "Circle", arc: "Arc", polygon: "Polygon", free: "Freehand", axis: "Symmetry axis", dim: "Dimension" },
      hints: {
        line: "Drag from the start to the end of the line.",
        poly: "Click each point. Clicking the first point closes the outline; Enter or double-click finishes.",
        rect: "Drag from one corner to the opposite corner.",
        circle: "Drag from the centre outwards – the length is the radius.",
        arc: "Click the start, the end, then a third click sets the bulge.",
        polygon: "Drag from the centre to a vertex. Set the number of sides next to it.",
        free: "Draw with mouse or finger.",
        axis: "Drag to place a symmetry axis. Turn on “Mirror” and new shapes are reflected across it.",
        dim: "Click the first point, the second point, then a third click offsets the dimension line."
      },
      sides: "Sides", osnap: "Snap to points", grid: "Grid 5 mm", mirror: "Mirror", autodim: "Auto ⌀ / R",
      undo: "Undo", clear: "Clear", name: "Name", label: "Note (optional)",
      save2d: "Save 2D sketch", solidTitle: "Make a solid", height: "Height [mm]", wall: "Wall [mm] (0 = solid)",
      make3d: "Save as 3D solid", cancel: "Cancel",
      emptyPad: "Draw something first.", noClosed: "A solid needs a closed outline: rectangle, circle, polygon or a closed polyline.",
      wallBig: "The wall is too thick for this outline.", noAxis: "Place a symmetry axis first.",
      snapNames: { end: "endpoint", mid: "midpoint", cen: "centre", quad: "quadrant", grid: "" }
    }
  };
  var ICONS = {
    line: '<path d="M4 20L20 4"/>', poly: '<path d="M3 19l5-9 6 5 7-11"/>', rect: '<rect x="4" y="6" width="16" height="12"/>',
    circle: '<circle cx="12" cy="12" r="8"/>', arc: '<path d="M4 18a10 10 0 0 1 16 0"/>', polygon: '<path d="M12 3l8 6-3 10H7L4 9z"/>',
    free: '<path d="M3 17c3-6 5 2 8-4s5 4 10-6"/>', axis: '<path d="M12 2v3M12 8v2M12 13v3M12 19v3" /><path d="M5 8l4 4-4 4M19 8l-4 4 4 4"/>',
    dim: '<path d="M4 7v10M20 7v10M4 12h16"/><path d="M7 10l-3 2 3 2M17 10l3 2-3 2"/>'
  };
  var ORDER = ["line", "poly", "rect", "circle", "arc", "polygon", "free", "axis", "dim"];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mm(px) { var v = Math.round(px / PX_MM * 10) / 10; return String(v).replace(".", ","); }
  function dist(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
  function circlePts(c, r) { var o = []; for (var i = 0; i <= 48; i++) { var a = i / 48 * Math.PI * 2; o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } return o; }
  function polygonPts(c, v, n) {
    var r = dist(c, v), a0 = Math.atan2(v[1] - c[1], v[0] - c[0]), o = [];
    for (var i = 0; i <= n; i++) { var a = a0 + i / n * Math.PI * 2; o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return o;
  }
  function arc3(p1, p2, p3) {
    var ax = p1[0], ay = p1[1], bx = p2[0], by = p2[1], cx = p3[0], cy = p3[1];
    var d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    if (Math.abs(d) < 1e-6) return null;
    var ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
    var uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
    var r = Math.hypot(ax - ux, ay - uy), a1 = Math.atan2(ay - uy, ax - ux), a2 = Math.atan2(by - uy, bx - ux), a3 = Math.atan2(cy - uy, cx - ux);
    function norm(a) { while (a < 0) a += Math.PI * 2; return a; }
    var s13 = norm(a3 - a1), s12 = norm(a2 - a1), sweep = s12 < s13 ? s13 : s13 - Math.PI * 2;
    var pts = [], n = Math.max(8, Math.ceil(Math.abs(sweep) / (Math.PI / 24)));
    for (var i = 0; i <= n; i++) { var a = a1 + sweep * i / n; pts.push([ux + Math.cos(a) * r, uy + Math.sin(a) * r]); }
    return { pts: pts, c: [ux, uy], r: r, mid: a1 + sweep / 2 };
  }
  function mirrorPt(p, ax) {
    var a = ax.a, b = ax.b, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    if (!L) return p.slice();
    var t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L, fx = a[0] + t * dx, fy = a[1] + t * dy;
    return [2 * fx - p[0], 2 * fy - p[1]];
  }
  function area(loop) { var s = 0; for (var i = 0; i < loop.length; i++) { var p = loop[i], q = loop[(i + 1) % loop.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  /* inward offset of a closed polygon (miter); returns null if it collapses */
  function offsetLoop(loop, d) {
    var pts = loop.slice();
    if (dist(pts[0], pts[pts.length - 1]) < 0.5) pts.pop();
    var n = pts.length, A = area(pts), sgn = A > 0 ? 1 : -1, out = [];
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      var e1 = [p1[0] - p0[0], p1[1] - p0[1]], e2 = [p2[0] - p1[0], p2[1] - p1[1]];
      var l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1;
      var n1 = [-e1[1] / l1 * sgn, e1[0] / l1 * sgn], n2 = [-e2[1] / l2 * sgn, e2[0] / l2 * sgn];
      var m = [n1[0] + n2[0], n1[1] + n2[1]], ml = Math.hypot(m[0], m[1]);
      if (ml < 1e-6) { m = n1; ml = 1; }
      m = [m[0] / ml, m[1] / ml];
      var k = d / Math.max(0.2, m[0] * n1[0] + m[1] * n1[1]);
      out.push([p1[0] + m[0] * k, p1[1] + m[1] * k]);
    }
    var A2 = area(out);
    if (A2 * A <= 0 || Math.abs(A2) < Math.abs(A) * 0.02) return null;
    out.push(out[0]);
    return out;
  }

  function open(opts) {
    var t = T[opts.lang === "en" ? "en" : "pl"];
    var box = doc.createElement("div");
    box.className = "bgp-pad"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", t.title);
    var tb = ORDER.map(function (id, i) {
      return '<button type="button" class="bgp-tool" data-tool="' + id + '" aria-pressed="' + (i === 0) + '" title="' + esc(t.tools[id]) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + ICONS[id] + '</svg><span>' + esc(t.tools[id]) + '</span></button>';
    }).join("");
    box.innerHTML = '<div class="bgp-pad-in"><h3>' + esc(t.title) + '</h3><p class="bgp-hint" id="bgp-hint"></p>' +
      '<div class="bgp-tools" role="toolbar" aria-label="' + esc(t.toolsLabel) + '">' + tb + '</div>' +
      '<div class="bgp-opts">' +
        '<label><input type="checkbox" id="bgp-osnap" checked> ' + esc(t.osnap) + '</label>' +
        '<label><input type="checkbox" id="bgp-snap" checked> ' + esc(t.grid) + '</label>' +
        '<label><input type="checkbox" id="bgp-mirror"> ' + esc(t.mirror) + '</label>' +
        '<label><input type="checkbox" id="bgp-autodim" checked> ' + esc(t.autodim) + '</label>' +
        '<label class="bgp-sides">' + esc(t.sides) + ' <input type="number" id="bgp-sides" min="3" max="24" value="6"></label>' +
      '</div>' +
      '<div class="bgp-canvas-wrap"><canvas class="bg-pad" width="640" height="400"></canvas><span class="bgp-readout" id="bgp-readout"></span></div>' +
      '<div class="bgp-pad-row"><button type="button" data-a="undo">' + esc(t.undo) + '</button><button type="button" data-a="clear">' + esc(t.clear) + '</button></div>' +
      '<label class="bgp-field"><span>' + esc(t.name) + '</span><input type="text" id="bgp-pad-name" maxlength="40"></label>' +
      '<label class="bgp-field"><span>' + esc(t.label) + '</span><input type="text" id="bgp-pad-label" maxlength="24" placeholder="⌀20 H7"></label>' +
      '<fieldset class="bgp-solid"><legend>' + esc(t.solidTitle) + '</legend>' +
        '<label class="bgp-field"><span>' + esc(t.height) + '</span><input type="number" id="bgp-h" min="1" max="500" step="1" value="20"></label>' +
        '<label class="bgp-field"><span>' + esc(t.wall) + '</span><input type="number" id="bgp-wall" min="0" max="200" step="0.5" value="0"></label>' +
      '</fieldset>' +
      '<p class="bgp-msg" role="status" hidden></p>' +
      '<div class="bgp-pad-row end"><button type="button" data-a="cancel">' + esc(t.cancel) + '</button>' +
        '<button type="button" class="bgp-primary" data-a="save3d">' + esc(t.make3d) + '</button>' +
        '<button type="button" class="bgp-primary" data-a="save">' + esc(t.save2d) + '</button></div></div>';
    doc.body.appendChild(box);

    var c = box.querySelector("canvas"), g = c.getContext("2d");
    var $ = function (s) { return box.querySelector(s); };
    var hint = $("#bgp-hint"), readout = $("#bgp-readout"), msg = $(".bgp-msg");
    var ents = [], group = 0, tool = "line", drag = null, clicks = null, hover = null, hoverKind = "";

    function say(s) { msg.textContent = s; msg.hidden = !s; }
    function setHint() { hint.textContent = t.hints[tool]; $(".bgp-sides").hidden = tool !== "polygon"; }
    function raw(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; }
    function lastAxis() { for (var i = ents.length - 1; i >= 0; i--) if (ents[i].t === "axis") return ents[i]; return null; }

    function snapPoints() {
      var list = [];
      ents.forEach(function (e) {
        if (e.t === "axis") { list.push([e.a, "end"], [e.b, "end"]); return; }
        if (e.t !== "path") return;
        var p = e.pts;
        if (e.k === "circle") { list.push([e.c, "cen"]); [0, 1, 2, 3].forEach(function (q) { var a = q * Math.PI / 2; list.push([[e.c[0] + Math.cos(a) * e.r, e.c[1] + Math.sin(a) * e.r], "quad"]); }); return; }
        if (e.k === "arc") { list.push([p[0], "end"], [p[p.length - 1], "end"], [e.c, "cen"], [p[Math.floor(p.length / 2)], "mid"]); return; }
        if (e.k === "free") { list.push([p[0], "end"], [p[p.length - 1], "end"]); return; }
        if (e.k === "polygon") list.push([e.c, "cen"]);
        for (var i = 0; i < p.length; i++) {
          list.push([p[i], "end"]);
          if (i < p.length - 1) list.push([[(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2], "mid"]);
        }
      });
      return list;
    }
    function pick(e) {
      var p = raw(e);
      if (tool === "free") { hoverKind = ""; return p; }
      if ($("#bgp-osnap").checked) {
        var best = null, bd = SNAP_R, prio = { end: 0, cen: 1, quad: 2, mid: 3 };
        snapPoints().forEach(function (s) {
          var d = dist(p, s[0]);
          if (d < bd - 0.01 || (best && Math.abs(d - bd) < 0.01 && prio[s[1]] < prio[best[1]])) { bd = d; best = s; }
        });
        if (best) { hoverKind = best[1]; return best[0].slice(); }
      }
      hoverKind = $("#bgp-snap").checked ? "grid" : "";
      return $("#bgp-snap").checked ? [Math.round(p[0] / CELL) * CELL, Math.round(p[1] / CELL) * CELL] : p;
    }

    function rect(a, b) { return [a, [b[0], a[1]], b, [a[0], b[1]], a]; }
    function preview(p) {
      if (drag) {
        var a = drag.a;
        if (tool === "line" || tool === "axis") return { pts: [a, p] };
        if (tool === "rect") return { pts: rect(a, p) };
        if (tool === "circle") return { pts: circlePts(a, dist(a, p)) };
        if (tool === "polygon") return { pts: polygonPts(a, p, sides()) };
        if (tool === "free") return { pts: drag.pts };
      }
      if (clicks) {
        if (tool === "poly") return { pts: clicks.concat([p]) };
        if (tool === "arc") { if (clicks.length === 1) return { pts: [clicks[0], p] }; var r = arc3(clicks[0], p, clicks[1]); return { pts: r ? r.pts : [clicks[0], clicks[1]] }; }
        if (tool === "dim") { if (clicks.length === 1) return { pts: [clicks[0], p] }; return { dim: { a: clicks[0], b: clicks[1], off: dimOff(clicks[0], clicks[1], p) } }; }
      }
      return null;
    }
    function sides() { return Math.max(3, Math.min(24, parseInt($("#bgp-sides").value, 10) || 6)); }
    function dimOff(a, b, p) {
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      return ((p[0] - a[0]) * -dy + (p[1] - a[1]) * dx) / L;
    }
    function measure(p) {
      if (drag) {
        var a = drag.a;
        if (tool === "rect") return mm(Math.abs(p[0] - a[0])) + " × " + mm(Math.abs(p[1] - a[1])) + " mm";
        if (tool === "circle") return "⌀" + mm(dist(a, p) * 2) + " mm";
        if (tool === "polygon") { var R = dist(a, p), n = sides(); return n + "× " + mm(2 * R * Math.sin(Math.PI / n)) + " mm"; }
        if (tool === "free") return "";
        return mm(dist(a, p)) + " mm";
      }
      if (clicks && clicks.length) return mm(dist(clicks[clicks.length - 1], p)) + " mm";
      return "";
    }

    function add(list) {
      group++;
      var ax = $("#bgp-mirror").checked ? lastAxis() : null, extra = [];
      list.forEach(function (e) {
        e.g = group; ents.push(e);
        if (ax && e.t === "path") {
          var m = { t: "path", k: e.k, closed: e.closed, pts: e.pts.map(function (q) { return mirrorPt(q, ax); }), g: group };
          if (e.c) { m.c = mirrorPt(e.c, ax); m.r = e.r; }
          extra.push(m);
        } else if (ax && e.t === "rad") extra.push({ t: "rad", k: e.k, c: mirrorPt(e.c, ax), r: e.r, ang: Math.PI - e.ang, g: group });
      });
      extra.forEach(function (e) { ents.push(e); });
      say("");
    }
    function finishPoly(close) {
      if (clicks && clicks.length >= 2) {
        var pts = clicks.slice();
        if (close) pts.push(pts[0]);
        add([{ t: "path", k: "poly", closed: !!close, pts: pts }]);
      }
      clicks = null; readout.textContent = ""; redraw();
    }

    /* ---- render ---- */
    function arrow(x, y, ang) {
      g.beginPath(); g.moveTo(x, y);
      g.lineTo(x - Math.cos(ang - 0.35) * 8, y - Math.sin(ang - 0.35) * 8);
      g.lineTo(x - Math.cos(ang + 0.35) * 8, y - Math.sin(ang + 0.35) * 8);
      g.closePath(); g.fill();
    }
    function drawDim(a, b, off, color) {
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ang = Math.atan2(dy, dx);
      var A = [a[0] + nx * off, a[1] + ny * off], B = [b[0] + nx * off, b[1] + ny * off], s = off >= 0 ? 1 : -1;
      g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 1;
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(A[0] + nx * 6 * s, A[1] + ny * 6 * s); g.moveTo(b[0], b[1]); g.lineTo(B[0] + nx * 6 * s, B[1] + ny * 6 * s);
      g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
      arrow(B[0], B[1], ang); arrow(A[0], A[1], ang + Math.PI);
      g.save(); g.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
      var r = ang; if (r > Math.PI / 2 || r < -Math.PI / 2) r += Math.PI;
      g.rotate(r); g.font = "13px ui-monospace, Consolas, monospace"; g.textAlign = "center"; g.fillText(mm(L), 0, -6); g.restore();
    }
    function drawRad(e, color) {
      var p = [e.c[0] + Math.cos(e.ang) * e.r, e.c[1] + Math.sin(e.ang) * e.r];
      var q = [e.c[0] + Math.cos(e.ang) * (e.r + 26), e.c[1] + Math.sin(e.ang) * (e.r + 26)];
      var right = Math.cos(e.ang) >= 0, txt = (e.k === "dia" ? "⌀" + mm(e.r * 2) : "R" + mm(e.r));
      g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 1;
      g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(q[0] + (right ? 44 : -44), q[1]); g.stroke();
      arrow(p[0], p[1], e.ang + Math.PI);
      g.font = "13px ui-monospace, Consolas, monospace"; g.textAlign = right ? "left" : "right";
      g.fillText(txt, q[0] + (right ? 3 : -3), q[1] - 5);
    }
    function poly(pts, color, w, dash) {
      if (!pts || pts.length < 2) return;
      g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []);
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke();
      g.setLineDash([]);
    }
    function redraw() {
      g.clearRect(0, 0, c.width, c.height);
      g.lineWidth = 1;
      for (var x = 0; x <= c.width; x += CELL) { g.strokeStyle = x % (CELL * 5) ? "rgba(154,164,178,0.10)" : "rgba(34,211,238,0.18)"; g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, c.height); g.stroke(); }
      for (var y = 0; y <= c.height; y += CELL) { g.strokeStyle = y % (CELL * 5) ? "rgba(154,164,178,0.10)" : "rgba(34,211,238,0.18)"; g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(c.width, y + 0.5); g.stroke(); }
      g.lineJoin = g.lineCap = "round";
      ents.forEach(function (e) {
        if (e.t === "path") poly(e.pts, "#22d3ee", 2);
        else if (e.t === "axis") poly([e.a, e.b], "rgba(251,146,60,0.85)", 1.5, [14, 4, 2, 4]);
        else if (e.t === "dim") drawDim(e.a, e.b, e.off, "rgba(230,233,238,0.85)");
        else if (e.t === "rad") drawRad(e, "rgba(230,233,238,0.85)");
      });
      var pv = hover && preview(hover), pc = "rgba(34,211,238,0.6)";
      if (pv && pv.pts) poly(pv.pts, tool === "axis" ? "rgba(251,146,60,0.7)" : pc, tool === "dim" ? 1 : 2, tool === "free" ? null : [6, 4]);
      if (pv && pv.dim) drawDim(pv.dim.a, pv.dim.b, pv.dim.off, "rgba(230,233,238,0.6)");
      if ($("#bgp-mirror").checked && lastAxis() && pv && pv.pts && tool !== "axis" && tool !== "dim") {
        var ax = lastAxis(); poly(pv.pts.map(function (q) { return mirrorPt(q, ax); }), "rgba(34,211,238,0.3)", 2, [6, 4]);
      }
      if (hover && tool !== "free") {
        g.strokeStyle = g.fillStyle = hoverKind && hoverKind !== "grid" ? "#facc15" : "#22d3ee";
        var hx = hover[0], hy = hover[1];
        g.lineWidth = 1.5; g.beginPath();
        if (hoverKind === "mid") { g.moveTo(hx, hy - 6); g.lineTo(hx + 6, hy + 5); g.lineTo(hx - 6, hy + 5); g.closePath(); }
        else if (hoverKind === "cen" || hoverKind === "quad") g.arc(hx, hy, 5, 0, Math.PI * 2);
        else if (hoverKind === "end") g.rect(hx - 5, hy - 5, 10, 10);
        else g.rect(hx - 3, hy - 3, 6, 6);
        g.stroke();
      }
    }

    /* ---- input ---- */
    box.querySelectorAll("[data-tool]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (tool === "poly") finishPoly(false);
        clicks = null; drag = null;
        tool = b.getAttribute("data-tool");
        box.querySelectorAll("[data-tool]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        if (tool === "axis") $("#bgp-osnap").checked = $("#bgp-osnap").checked;
        setHint(); redraw();
      });
    });
    $("#bgp-mirror").addEventListener("change", function (e) { if (e.target.checked && !lastAxis()) say(t.noAxis); else say(""); redraw(); });

    var CLICK_TOOLS = { poly: 1, arc: 1, dim: 1 };
    c.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      var p = pick(e);
      if (CLICK_TOOLS[tool]) {
        if (!clicks) { clicks = [p]; redraw(); return; }
        if (tool === "poly") {
          if (clicks.length >= 3 && dist(p, clicks[0]) < 4) return finishPoly(true);
          if (dist(p, clicks[clicks.length - 1]) < 4) return finishPoly(false);
          clicks.push(p); redraw(); return;
        }
        if (clicks.length === 1) { if (dist(p, clicks[0]) > 3) clicks.push(p); redraw(); return; }
        if (tool === "arc") {
          var r = arc3(clicks[0], p, clicks[1]);
          if (r) {
            var list = [{ t: "path", k: "arc", closed: false, pts: r.pts, c: r.c, r: r.r }];
            if ($("#bgp-autodim").checked) list.push({ t: "rad", k: "rad", c: r.c, r: r.r, ang: r.mid });
            add(list);
          }
        } else if (tool === "dim") add([{ t: "dim", a: clicks[0], b: clicks[1], off: dimOff(clicks[0], clicks[1], p) }]);
        clicks = null; readout.textContent = ""; redraw(); return;
      }
      c.setPointerCapture(e.pointerId);
      drag = { a: p, pts: [p] };
    });
    c.addEventListener("pointermove", function (e) {
      hover = pick(e);
      if (drag && tool === "free") { var l = drag.pts[drag.pts.length - 1]; if (dist(hover, l) >= 3) drag.pts.push(hover); }
      readout.textContent = (hoverKind && hoverKind !== "grid" ? "● " + t.snapNames[hoverKind] + "   " : "") + measure(hover);
      redraw();
    });
    c.addEventListener("pointerleave", function () { hover = null; redraw(); });
    function up(e) {
      if (!drag) return;
      var p = e && e.clientX !== undefined ? pick(e) : hover || drag.a, a = drag.a, list = null;
      if (tool === "free") { if (drag.pts.length > 2) list = [{ t: "path", k: "free", closed: false, pts: drag.pts }]; }
      else if (dist(a, p) > 3) {
        if (tool === "line") list = [{ t: "path", k: "line", closed: false, pts: [a, p] }];
        else if (tool === "axis") { ents.push({ t: "axis", a: a, b: p, g: ++group }); }
        else if (tool === "rect") { if (Math.abs(p[0] - a[0]) > 3 && Math.abs(p[1] - a[1]) > 3) list = [{ t: "path", k: "rect", closed: true, pts: rect(a, p) }]; }
        else if (tool === "circle") {
          var r = dist(a, p);
          list = [{ t: "path", k: "circle", closed: true, pts: circlePts(a, r), c: a, r: r }];
          if ($("#bgp-autodim").checked) list.push({ t: "rad", k: "dia", c: a, r: r, ang: -Math.PI / 4 });
        } else if (tool === "polygon") list = [{ t: "path", k: "polygon", closed: true, pts: polygonPts(a, p, sides()), c: a }];
      }
      if (list) add(list);
      drag = null; readout.textContent = ""; redraw();
    }
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", function () { drag = null; redraw(); });
    c.addEventListener("dblclick", function () { if (tool === "poly") finishPoly(false); });

    function close() { box.remove(); doc.removeEventListener("keydown", onKey); if (opts.onClose) opts.onClose(); }
    function onKey(e) {
      if (e.key === "Escape") { if (clicks || drag) { clicks = null; drag = null; readout.textContent = ""; redraw(); } else close(); }
      else if (e.key === "Enter" && clicks && tool === "poly") finishPoly(false);
    }
    doc.addEventListener("keydown", onKey);

    /* ---- save ---- */
    function bounds(pointsList) {
      var mn = [Infinity, Infinity], mx = [-Infinity, -Infinity];
      pointsList.forEach(function (p) { mn[0] = Math.min(mn[0], p[0]); mn[1] = Math.min(mn[1], p[1]); mx[0] = Math.max(mx[0], p[0]); mx[1] = Math.max(mx[1], p[1]); });
      var span = Math.max(mx[0] - mn[0], mx[1] - mn[1]) || 1;
      return { cx: (mn[0] + mx[0]) / 2, cy: (mn[1] + mx[1]) / 2, span: span };
    }
    function nf(B) { return function (p) { return [+((p[0] - B.cx) / B.span * 2).toFixed(3), +((p[1] - B.cy) / B.span * 2).toFixed(3)]; }; }
    function name() { return $("#bgp-pad-name").value.trim() || (t.title + " " + (opts.count() + 1)); }

    function save2d() {
      var paths = ents.filter(function (e) { return e.t === "path"; });
      if (!paths.length) return say(t.emptyPad);
      var all = [];
      ents.forEach(function (e) { if (e.t === "path") all = all.concat(e.pts); else if (e.t === "axis" || e.t === "dim") all.push(e.a, e.b); });
      var B = bounds(all), N = nf(B), k = 2 / B.span;
      var data = {
        v: 2,
        paths: paths.map(function (e) { return e.pts.map(N); }),
        axes: ents.filter(function (e) { return e.t === "axis"; }).map(function (e) { return [N(e.a), N(e.b)]; }),
        dims: ents.filter(function (e) { return e.t === "dim"; }).map(function (e) { return { a: N(e.a), b: N(e.b), o: +(e.off * k).toFixed(3), s: mm(dist(e.a, e.b)) }; }),
        rads: ents.filter(function (e) { return e.t === "rad"; }).map(function (e) { return { c: N(e.c), r: +(e.r * k).toFixed(3), a: +e.ang.toFixed(3), s: (e.k === "dia" ? "⌀" + mm(e.r * 2) : "R" + mm(e.r)) }; })
      };
      if (opts.onSave({ type: "2d", name: name(), label: $("#bgp-pad-label").value.trim(), data: data })) close();
      else say(opts.errorText());
    }
    function save3d() {
      var closed = ents.filter(function (e) { return e.t === "path" && e.closed; });
      if (!closed.length) return say(t.noClosed);
      var h = Math.max(1, Number($("#bgp-h").value) || 20), wall = Math.max(0, Number(String($("#bgp-wall").value).replace(",", ".")) || 0);
      var loops = closed.map(function (e) { return e.pts; });
      if (wall > 0) {
        var inner = [];
        for (var i = 0; i < loops.length; i++) {
          var o = offsetLoop(loops[i], wall * PX_MM);
          if (!o) return say(t.wallBig);
          inner.push(o);
        }
        loops = loops.concat(inner);
      }
      var all = []; loops.forEach(function (l) { all = all.concat(l); });
      var B = bounds(all), N = nf(B);
      var data = { loops: loops.map(function (l) { var q = l.map(N); if (q.length > 2 && dist(q[0], q[q.length - 1]) < 1e-3) q.pop(); return q; }), h: +((h * PX_MM) / B.span * 2).toFixed(3) };
      var lbl = $("#bgp-pad-label").value.trim() || ("H " + String(h).replace(".", ",") + (wall ? " / s " + String(wall).replace(".", ",") : ""));
      if (opts.onSave({ type: "extrude", name: name(), label: lbl, data: data })) close();
      else say(opts.errorText());
    }

    box.addEventListener("click", function (e) {
      if (e.target === box) return close();
      var a = e.target.closest && e.target.closest("[data-a]"); a = a && a.getAttribute("data-a");
      if (a === "undo") {
        if (clicks) clicks = null;
        else if (ents.length) { var gid = ents[ents.length - 1].g; ents = ents.filter(function (x) { return x.g !== gid; }); }
        redraw();
      } else if (a === "clear") { ents = []; clicks = null; redraw(); }
      else if (a === "cancel") close();
      else if (a === "save") { if (tool === "poly" && clicks) finishPoly(false); save2d(); }
      else if (a === "save3d") { if (tool === "poly" && clicks) finishPoly(false); save3d(); }
    });

    root.__bgPad = { ents: function () { return ents; } };
    setHint(); redraw();
    return box;
  }

  root.HubBGPad = { open: open, offsetLoop: offsetLoop, arc3: arc3, mirrorPt: mirrorPt };
})(window);
