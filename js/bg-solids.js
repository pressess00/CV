/* Animowane tło: bryły 3D, szkice 2D z wymiarami i własne rysunki użytkownika.
   Ustawienia (localStorage "hub-bg-v1") zmienia panel z js/bg-settings.js przez window.HubBG. */
(function (root) {
  var doc = root.document;
  var KEY = "hub-bg-v1";
  var SHAPES = root.HubBGShapes || [];
  var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var cv = doc.createElement("canvas");
  cv.id = "bg-solids";
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;display:block";
  doc.body.insertBefore(cv, doc.body.firstChild);
  var ctx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1, items = [], last = 0, vt = 0, nextSpawn = 400, loopOn = false;
  var CYAN = "34,211,238";
  var MONO = '11px ui-monospace, "Cascadia Mono", Consolas, monospace';

  /* ---------- settings ---------- */
  function defaults() {
    return { on: !reduce, count: root.innerWidth < 760 ? 1 : 3, speed: 1, off: [], custom: [] };
  }
  function load() {
    var d = defaults(), s = null;
    try { s = JSON.parse(root.localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") return d;
    return {
      on: typeof s.on === "boolean" ? s.on : d.on,
      count: Math.max(1, Math.min(8, parseInt(s.count, 10) || d.count)),
      speed: Math.max(0.25, Math.min(3, Number(s.speed) || 1)),
      off: Array.isArray(s.off) ? s.off : [],
      custom: Array.isArray(s.custom) ? s.custom : []
    };
  }
  var settings = load();
  function save() {
    try { root.localStorage.setItem(KEY, JSON.stringify(settings)); return true; } catch (e) { return false; }
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  function instFor(c) {
    if (c.type === "3d") return Array.isArray(c.data) ? { mode: "edges", edges: c.data, label: c.label || "" } : { mode: "edges", edges: c.data.e, sil: c.data.s, label: c.label || "" };
    if (c.type === "extrude") return { mode: "extrude", loops: c.data.loops, h: c.data.h, label: c.label || "", verticals: 8 };
    if (c.data && c.data.v === 2) return { mode: "sketch", sk: c.data, label: c.label || "" };
    return { mode: "strokes", strokes: c.data, label: c.label || "" };
  }

  function pool() {
    var list = SHAPES.filter(function (s) { return settings.off.indexOf(s.id) === -1; });
    settings.custom.forEach(function (c) {
      if (c.on === false) return;
      list.push({ id: c.id, custom: true, make: function () { return instFor(c); } });
    });
    return list;
  }

  function resize() {
    DPR = Math.min(root.devicePixelRatio || 1, 2);
    W = root.innerWidth; H = root.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  /* ---------- spawning (no repeats on screen) ---------- */
  function spawn() {
    var active = items.map(function (it) { return it.id; });
    var avail = pool().filter(function (s) { return active.indexOf(s.id) === -1; });
    if (!avail.length) return;
    var many = settings.count > 3;
    var size = (W < 760 ? rnd(52, 78) : rnd(80, 135)) * (settings.count > 5 ? 0.7 : many ? 0.82 : 1);
    var tries = 0, x, y, ok;
    do {
      x = W >= 1000 && !many && Math.random() < 0.6 ? rnd(W * 0.52, W - size * 1.6) : rnd(size * 1.6, W - size * 1.6);
      y = rnd(size * 1.6 + 60, H - size * 1.6);
      ok = items.every(function (s) { return Math.hypot(s.x - x, s.y - y) > (s.size + size) * 1.8; });
    } while (!ok && ++tries < 40);
    if (!ok) return;
    var def = avail[Math.floor(Math.random() * avail.length)];
    var inst = def.make(rnd);
    items.push({
      id: def.id, inst: inst, x: x, y: y, size: size, t0: vt,
      rot: rnd(0, Math.PI * 2), spin: rnd(0.12, 0.25) * (Math.random() < 0.5 ? -1 : 1), tilt: rnd(0.55, 0.85),
      life: inst.mode === "flat" || inst.mode === "strokes" || inst.mode === "sketch" ? rnd(8000, 10500) : rnd(9000, 12000)
    });
  }

  /* ---------- drawing helpers ---------- */
  function stroke(a) { ctx.strokeStyle = "rgba(" + CYAN + "," + a + ")"; }
  function polyline(pts, n, closed) {
    if (n < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed) ctx.closePath();
    ctx.stroke();
  }
  function partial(pts, t) { polyline(pts, Math.min(pts.length, Math.max(2, Math.ceil(pts.length * t))), false); }
  function arcPts(cx, cy, r, a0, a1, n) {
    var p = [];
    for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function text(t, x, y, a, align) {
    ctx.fillStyle = "rgba(" + CYAN + "," + a + ")";
    ctx.font = MONO; ctx.textAlign = align || "left";
    ctx.fillText(String(t), x, y);
  }
  function arrow(x, y, ang, a) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.cos(ang - 0.35) * 7, y - Math.sin(ang - 0.35) * 7);
    ctx.lineTo(x - Math.cos(ang + 0.35) * 7, y - Math.sin(ang + 0.35) * 7);
    ctx.closePath();
    ctx.fillStyle = "rgba(" + CYAN + "," + a + ")";
    ctx.fill();
  }
  function dimLine(x1, y1, x2, y2, off, t, a) {
    var ang = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(ang) * off, ny = Math.cos(ang) * off;
    stroke(0.22 * a);
    ctx.beginPath();
    ctx.moveTo(x1, y1); ctx.lineTo(x1 + nx * 1.15, y1 + ny * 1.15);
    ctx.moveTo(x2, y2); ctx.lineTo(x2 + nx * 1.15, y2 + ny * 1.15);
    ctx.stroke();
    var ax = x1 + nx, ay = y1 + ny, bx = x2 + nx, by = y2 + ny;
    stroke(0.35 * a);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    arrow(bx, by, ang, 0.45 * a); arrow(ax, ay, ang + Math.PI, 0.45 * a);
    ctx.save();
    ctx.translate((ax + bx) / 2, (ay + by) / 2);
    var r = ang; if (r > Math.PI / 2 || r < -Math.PI / 2) r += Math.PI;
    ctx.rotate(r);
    text(t, 0, -5, 0.6 * a, "center");
    ctx.restore();
  }
  function leader(x, y, tx, ty, t, a) {
    stroke(0.35 * a);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.lineTo(tx + 56, ty); ctx.stroke();
    arrow(x, y, Math.atan2(y - ty, x - tx), 0.45 * a);
    text(t, tx + 3, ty - 5, 0.6 * a);
  }
  function centerLines(x, y, r, a) {
    stroke(0.2 * a);
    ctx.setLineDash([6, 3, 1, 3]);
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
    ctx.setLineDash([]);
  }

  /* ---------- 3D ---------- */
  function project(s, px, py, pz, rot) {
    var c = Math.cos(rot), sn = Math.sin(rot);
    var x = px * c - py * sn, y = px * sn + py * c;
    var ct = Math.cos(s.tilt), st = Math.sin(s.tilt);
    var y2 = y * ct - pz * st, z2 = y * st + pz * ct;
    var f = 1 / (1 + z2 * 0.08);
    return [s.x + x * s.size * f, s.y + y2 * s.size * f];
  }
  function label3d(s, t, la) {
    if (!t || la <= 0) return;
    var ax = s.x + s.size * 1.25, ay = s.y - s.size * 1.1;
    stroke(0.3 * la);
    ctx.beginPath(); ctx.moveTo(s.x + s.size * 0.6, s.y - s.size * 0.4); ctx.lineTo(ax, ay); ctx.lineTo(ax + 70, ay); ctx.stroke();
    text(t, ax + 4, ay - 5, 0.55 * la);
  }

  function drawExtrude(s, age, a, fade) {
    var inst = s.inst, sketch = ease(age / 1400), extrude = ease((age - 1400) / 1400);
    var rot = s.rot + (age / 1000) * s.spin, h = inst.h * extrude;
    inst.loops.forEach(function (loop) {
      var bottom = loop.map(function (p) { return project(s, p[0], p[1], 0, rot); });
      var top = loop.map(function (p) { return project(s, p[0], p[1], -h, rot); });
      stroke(0.38 * a);
      polyline(bottom.concat([bottom[0]]), Math.min(Math.max(2, Math.ceil(loop.length * sketch)) + 1, loop.length + 1), false);
      if (extrude > 0) {
        polyline(top, top.length, true);
        var step = inst.verticals === "all" ? 1 : Math.max(1, Math.floor(loop.length / inst.verticals));
        stroke(0.22 * a);
        ctx.beginPath();
        for (var i = 0; i < loop.length; i += step) { ctx.moveTo(bottom[i][0], bottom[i][1]); ctx.lineTo(top[i][0], top[i][1]); }
        ctx.stroke();
      }
    });
    if (sketch < 1) {
      var o = project(s, 0, 0, 0, rot);
      stroke(0.25 * a); ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(o[0] - s.size * 1.3, o[1]); ctx.lineTo(o[0] + s.size * 1.3, o[1]);
      ctx.moveTo(o[0], o[1] - s.size * 1.3); ctx.lineTo(o[0], o[1] + s.size * 1.3); ctx.stroke();
      ctx.setLineDash([]);
    }
    label3d(s, inst.label, ease((age - 2900) / 600) * fade);
  }

  function drawEdges(s, age, a, fade) {
    var e = s.inst.edges, n = e.length / 6, show = Math.ceil(n * ease(age / 2600));
    var rot = s.rot + (age / 1000) * s.spin;
    stroke(0.34 * a);
    ctx.beginPath();
    for (var i = 0; i < show; i++) {
      var k = i * 6, p = project(s, e[k], e[k + 1], e[k + 2], rot), q = project(s, e[k + 3], e[k + 4], e[k + 5], rot);
      ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
    }
    ctx.stroke();
    var sl = s.inst.sil;
    if (sl && sl.length) {
      var c = Math.cos(rot), sn = Math.sin(rot), ct = Math.cos(s.tilt), st = Math.sin(s.tilt);
      var m = sl.length / 12, showS = Math.ceil(m * ease(age / 2600));
      ctx.beginPath();
      for (var j = 0; j < showS; j++) {
        var o = j * 12;
        var z1 = (sl[o + 6] * sn + sl[o + 7] * c) * st + sl[o + 8] * ct;
        var z2 = (sl[o + 9] * sn + sl[o + 10] * c) * st + sl[o + 11] * ct;
        if (z1 * z2 > 0) continue;
        var P1 = project(s, sl[o], sl[o + 1], sl[o + 2], rot), P2 = project(s, sl[o + 3], sl[o + 4], sl[o + 5], rot);
        ctx.moveTo(P1[0], P1[1]); ctx.lineTo(P2[0], P2[1]);
      }
      ctx.stroke();
    }
    label3d(s, s.inst.label, ease((age - 2900) / 600) * fade);
  }

  function drawStrokes(s, age, a, fade) {
    var sk = ease(age / 2000), U = s.size * 1.2, list = s.inst.strokes;
    var total = list.reduce(function (t, l) { return t + l.length; }, 0), budget = Math.ceil(total * sk);
    stroke(0.42 * a);
    for (var i = 0; i < list.length && budget > 1; i++) {
      var pts = list[i].map(function (p) { return [s.x + p[0] * U, s.y + p[1] * U]; });
      polyline(pts, Math.min(pts.length, budget), false);
      budget -= pts.length;
    }
    var la = ease((age - 2200) / 600) * fade;
    if (s.inst.label && la > 0) leader(s.x + U * 0.6, s.y - U * 0.6, s.x + U * 1.05, s.y - U * 1.1, s.inst.label, la);
  }

  function drawSketch(s, age, a, fade) {
    var d = s.inst.sk, U = s.size * 1.2, sk = ease(age / 2000), da = ease((age - 2100) / 700) * fade;
    function P(p) { return [s.x + p[0] * U, s.y + p[1] * U]; }
    var total = d.paths.reduce(function (t, l) { return t + l.length; }, 0), budget = Math.ceil(total * sk);
    stroke(0.42 * a);
    for (var i = 0; i < d.paths.length && budget > 1; i++) {
      var pts = d.paths[i].map(P);
      polyline(pts, Math.min(pts.length, budget), false);
      budget -= pts.length;
    }
    if (da <= 0) return;
    (d.axes || []).forEach(function (x) {
      var A = P(x[0]), B = P(x[1]);
      stroke(0.3 * da); ctx.setLineDash([12, 4, 2, 4]);
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.setLineDash([]);
    });
    (d.dims || []).forEach(function (m) { var A = P(m.a), B = P(m.b); dimLine(A[0], A[1], B[0], B[1], m.o * U, m.s, da); });
    (d.rads || []).forEach(function (r) {
      var C = P(r.c), R = r.r * U, px = C[0] + Math.cos(r.a) * R, py = C[1] + Math.sin(r.a) * R;
      leader(px, py, C[0] + Math.cos(r.a) * (R + 22), C[1] + Math.sin(r.a) * (R + 22), r.s, da);
    });
    if (s.inst.label) { var lx = s.x + U * 1.05, ly = s.y - U * 1.15; text(s.inst.label, lx, ly, 0.6 * da); }
  }

  function drawFlat(s, age, a, fade) {
    var f = s.inst, U = s.size * 0.9, x = s.x, y = s.y;
    var sk = ease(age / 1600), da = ease((age - 1700) / 700) * fade;
    stroke(0.4 * a);
    var hw, hh, r, i;
    switch (f.kind) {
      case "rect":
        hw = f.w * U / 2; hh = f.h * U / 2;
        partial([[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh], [x - hw, y - hh]], sk);
        if (da > 0) { dimLine(x - hw, y + hh, x + hw, y + hh, 22, Math.round(f.w * 25), da); dimLine(x + hw, y + hh, x + hw, y - hh, 22, Math.round(f.h * 25), da); }
        break;
      case "plate":
        hw = f.w * U / 2; hh = f.h * U / 2; r = f.r * U;
        partial([[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh], [x - hw, y - hh]], sk);
        if (sk >= 1) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { polyline(arcPts(x + c[0] * (hw - r * 1.8), y + c[1] * (hh - r * 1.8), r, 0, Math.PI * 2, 24), 25, false); });
        if (da > 0) { dimLine(x - hw, y + hh, x + hw, y + hh, 22, Math.round(f.w * 25), da); leader(x + hw - r * 1.1, y - hh + r * 1.1, x + hw + 18, y - hh - 22, "4× ⌀" + Math.round(f.r * 20), da); }
        break;
      case "circle":
        r = f.r * U;
        polyline(arcPts(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sk, 48), 49, false);
        centerLines(x, y, r * 1.25, a);
        if (da > 0) leader(x + r * 0.707, y - r * 0.707, x + r * 1.4, y - r * 1.3, "⌀" + Math.round(f.r * 50), da);
        break;
      case "slot":
        r = f.h * U / 2; var l = f.w * U / 2 - r;
        partial([[x - l, y - r], [x + l, y - r]].concat(arcPts(x + l, y, r, -Math.PI / 2, Math.PI / 2, 16)).concat([[x - l, y + r]]).concat(arcPts(x - l, y, r, Math.PI / 2, Math.PI * 1.5, 16)), sk);
        if (da > 0) { dimLine(x - l - r, y + r, x + l + r, y + r, 22, Math.round(f.w * 25), da); leader(x + l + r * 0.707, y - r * 0.707, x + l + r * 1.6, y - r * 2.2, "R" + Math.round(f.h * 12.5), da); }
        break;
      case "chamfer":
        hw = f.w * U / 2; hh = f.h * U / 2; var c = f.c * U;
        partial([[x - hw + c, y - hh], [x + hw - c, y - hh], [x + hw, y - hh + c], [x + hw, y + hh - c], [x + hw - c, y + hh], [x - hw + c, y + hh], [x - hw, y + hh - c], [x - hw, y - hh + c], [x - hw + c, y - hh]], sk);
        if (da > 0) { dimLine(x - hw, y + hh, x + hw, y + hh, 22, Math.round(f.w * 25), da); leader(x + hw - c / 2, y - hh + c / 2, x + hw + 16, y - hh - 24, "4× " + Math.round(f.c * 25) + "×45°", da); }
        break;
      case "angle":
        var len = f.len * U, ox = x - len / 2, oy = y + len * 0.3, rad = f.a * Math.PI / 180;
        partial([[ox + len, oy], [ox, oy], [ox + Math.cos(-rad) * len, oy + Math.sin(-rad) * len]], sk);
        if (da > 0) {
          var ar = len * 0.55, pts = arcPts(ox, oy, ar, 0, -rad, 24);
          stroke(0.35 * da); polyline(pts, 25, false);
          arrow(pts[0][0], pts[0][1], Math.PI / 2, 0.45 * da); arrow(pts[24][0], pts[24][1], -rad - Math.PI / 2, 0.45 * da);
          text(f.a + "°", ox + Math.cos(-rad / 2) * (ar + 14), oy + Math.sin(-rad / 2) * (ar + 14) + 4, 0.6 * da);
        }
        break;
      case "keyway":
        r = f.r * U; var kw = r * 0.38, kd = r * 0.28, ang = Math.asin(kw / 2 / r);
        var start = -Math.PI / 2 + ang, end = start + Math.PI * 2 - ang * 2;
        var ky = y - Math.cos(ang) * r;
        partial(arcPts(x, y, r, start, end, 48).concat([[x - kw / 2, ky], [x - kw / 2, ky + kd], [x + kw / 2, ky + kd], [x + kw / 2, ky]]), sk);
        centerLines(x, y, r * 1.25, a);
        if (da > 0) { dimLine(x - kw / 2, ky, x + kw / 2, ky, -18, "b " + Math.round(kw / U * 25), da); leader(x - r * 0.707, y + r * 0.707, x - r * 1.5, y + r * 1.35, "⌀" + Math.round(f.r * 50) + " h7", da); }
        break;
      case "gdt":
        var cells = f.cells, cw = cells.map(function (t) { return Math.max(22, t.length * 7 + 12); });
        var tw = cw.reduce(function (p, q) { return p + q; }, 0), ch = 22, cx0 = x - tw / 2, cy0 = y - ch / 2, cx = cx0;
        partial([[cx0, cy0], [cx0 + tw, cy0], [cx0 + tw, cy0 + ch], [cx0, cy0 + ch], [cx0, cy0]], sk);
        if (sk >= 1) {
          ctx.beginPath();
          for (i = 0; i < cells.length - 1; i++) { cx += cw[i]; ctx.moveTo(cx, cy0); ctx.lineTo(cx, cy0 + ch); }
          ctx.stroke();
          cx = cx0;
          for (i = 0; i < cells.length; i++) { text(cells[i], cx + cw[i] / 2, cy0 + 15, 0.62 * a, "center"); cx += cw[i]; }
        }
        if (da > 0) { stroke(0.3 * da); ctx.beginPath(); ctx.moveTo(cx0, y); ctx.lineTo(cx0 - 26, y); ctx.lineTo(cx0 - 26, y + 34); ctx.stroke(); arrow(cx0 - 26, y + 34, Math.PI / 2, 0.45 * da); }
        break;
    }
  }

  function drawItem(s) {
    var age = vt - s.t0, L = s.life;
    if (age >= L) return false;
    var fade = 1 - ease((age - (L - 1500)) / 1500), a = Math.min(1, age / 300) * fade;
    if (a <= 0) return true;
    ctx.lineWidth = 1;
    var m = s.inst.mode;
    if (m === "extrude") drawExtrude(s, age, a, fade);
    else if (m === "edges") drawEdges(s, age, a, fade);
    else if (m === "strokes") drawStrokes(s, age, a, fade);
    else if (m === "sketch") drawSketch(s, age, a, fade);
    else drawFlat(s, age, a, fade);
    return true;
  }

  function frame(now) {
    if (!loopOn) return;
    if (doc.documentElement.classList.contains("holo-on")) { last = now; root.requestAnimationFrame(frame); return; }
    var dt = Math.min(100, now - last); last = now;
    vt += dt * settings.speed;
    ctx.clearRect(0, 0, W, H);
    if (vt > nextSpawn && items.length < settings.count) { spawn(); nextSpawn = vt + rnd(1500, 3200) / Math.max(1, settings.count / 3); }
    items = items.filter(drawItem);
    root.requestAnimationFrame(frame);
  }
  function start() {
    if (loopOn || !settings.on || doc.hidden) return;
    loopOn = true; cv.style.display = "block"; last = performance.now();
    root.requestAnimationFrame(frame);
  }
  function stop(clear) {
    loopOn = false;
    if (clear) { items = []; ctx.clearRect(0, 0, W, H); cv.style.display = "none"; }
  }

  resize();
  root.addEventListener("resize", resize);
  doc.addEventListener("visibilitychange", function () { if (doc.hidden) stop(false); else start(); });
  if (settings.on) start(); else cv.style.display = "none";

  /* draw one item into another canvas (preview window); view = {x, y, size, rot, tilt, age, boost} */
  function drawPreview(target, inst, v) {
    var keep = ctx;
    ctx = target;
    try {
      var s = { x: v.x, y: v.y, size: v.size, inst: inst, rot: v.rot, spin: 0, tilt: v.tilt };
      var age = v.age, a = v.boost || 2.2;
      ctx.lineWidth = 1.2;
      if (inst.mode === "extrude") drawExtrude(s, age, a, 1);
      else if (inst.mode === "edges") drawEdges(s, age, a, 1);
      else if (inst.mode === "strokes") drawStrokes(s, age, a, 1);
      else if (inst.mode === "sketch") drawSketch(s, age, a, 1);
      else drawFlat(s, age, a, 1);
    } finally { ctx = keep; }
  }

  root.HubBG = {
    instFor: instFor,
    drawPreview: drawPreview,
    shapes: SHAPES,
    get: function () { return JSON.parse(JSON.stringify(settings)); },
    set: function (patch) {
      for (var k in patch) settings[k] = patch[k];
      settings.count = Math.max(1, Math.min(8, settings.count | 0));
      var p = pool().map(function (x) { return x.id; });
      items = items.filter(function (it) { return p.indexOf(it.id) !== -1; });
      while (items.length > settings.count) items.shift();
      nextSpawn = vt + 200;
      var ok = save();
      if (settings.on) start(); else stop(true);
      return ok;
    },
    reset: function () { settings = defaults(); try { root.localStorage.removeItem(KEY); } catch (e) { /* ignore */ } items = []; if (settings.on) start(); else stop(true); },
    poolIds: function () { return pool().map(function (x) { return x.id; }); },
    activeIds: function () { return items.map(function (x) { return x.id; }); }
  };
})(window);
