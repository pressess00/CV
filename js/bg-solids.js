(function (root) {
  var doc = root.document;
  if (root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var cv = doc.createElement("canvas");
  cv.id = "bg-solids";
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;display:block";
  doc.body.insertBefore(cv, doc.body.firstChild);
  var ctx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1, solids = [], last = 0, nextSpawn = 0, running = true;
  var CYAN = "34,211,238";
  var MONO = '11px ui-monospace, "Cascadia Mono", Consolas, monospace';

  function resize() {
    DPR = Math.min(root.devicePixelRatio || 1, 2);
    W = root.innerWidth; H = root.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function maxSolids() { return W < 760 ? 1 : W < 1200 ? 2 : 3; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  function ring(r, n) {
    var p = [];
    for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
    return p;
  }
  var SHAPES = [
    function () { var w = rnd(0.7, 1.2), d = rnd(0.5, 0.9); return { loops: [[[-w, -d], [w, -d], [w, d], [-w, d]]], h: rnd(0.5, 1.1), label: Math.round(w * 40) + "×" + Math.round(d * 40) + "×{h}", verticals: "all" }; },
    function () { return { loops: [ring(0.8, 36)], h: rnd(0.8, 1.6), label: "⌀32 ±0,05", verticals: 9 }; },
    function () { return { loops: [ring(0.9, 36), ring(0.45, 28)], h: rnd(0.4, 0.9), label: "⌀36 / ⌀18 H7", verticals: 9 }; },
    function () { return { loops: [ring(0.85, 6)], h: rnd(0.6, 1.3), label: "SW 24", verticals: "all" }; },
    function () { return { loops: [[[-1, -0.6], [1, -0.6], [1, -0.15], [-0.35, -0.15], [-0.35, 0.8], [-1, 0.8]]], h: rnd(0.5, 0.9), label: "⏥ 0,02 A", verticals: "all" }; }
  ];

  function spawn(now) {
    var size = W < 760 ? rnd(34, 50) : rnd(46, 82);
    var tries = 0, x, y, ok;
    do {
      x = W >= 1000 ? rnd(W * 0.58, W - size * 1.8) : rnd(size * 1.6, W - size * 1.6);
      y = rnd(size * 1.6 + 60, H - size * 1.6);
      ok = solids.every(function (s) { return Math.hypot(s.x - x, s.y - y) > (s.size + size) * 2.2; });
    } while (!ok && ++tries < 25);
    if (!ok) return;
    if (Math.random() < 0.45) {
      var u = size * 0.9;
      solids.push({ x: x, y: y, size: size, flat: FLATS[Math.floor(Math.random() * FLATS.length)](u), t0: now, life: rnd(8000, 10500) });
      return;
    }
    var sh = SHAPES[Math.floor(Math.random() * SHAPES.length)]();
    sh.label = sh.label.replace("{h}", Math.round(sh.h * 40));
    solids.push({ x: x, y: y, size: size, shape: sh, t0: now, rot: rnd(0, Math.PI * 2), spin: rnd(0.12, 0.25) * (Math.random() < 0.5 ? -1 : 1), tilt: rnd(0.55, 0.85), life: rnd(9000, 12000) });
  }

  function project(s, px, py, pz, rot) {
    var c = Math.cos(rot), sn = Math.sin(rot);
    var x = px * c - py * sn, y = px * sn + py * c;
    var ct = Math.cos(s.tilt), st = Math.sin(s.tilt);
    var y2 = y * ct - pz * st;
    var z2 = y * st + pz * ct;
    var f = 1 / (1 + z2 * 0.08);
    return [s.x + x * s.size * f, s.y + y2 * s.size * f];
  }

  function polyline(pts, n, closed) {
    if (n < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed) ctx.closePath();
    ctx.stroke();
  }

  function drawSolid(s, now) {
    var age = now - s.t0, L = s.life;
    var sketch = ease(age / 1400), extrude = ease((age - 1400) / 1400);
    var fade = 1 - ease((age - (L - 1500)) / 1500);
    var alpha = Math.min(1, age / 300) * fade;
    if (age >= L) return false;
    if (alpha <= 0) return true;
    var rot = s.rot + (age / 1000) * s.spin;
    var h = s.shape.h * extrude;
    ctx.lineWidth = 1;
    s.shape.loops.forEach(function (loop) {
      var bottom = loop.map(function (p) { return project(s, p[0], p[1], 0, rot); });
      var top = loop.map(function (p) { return project(s, p[0], p[1], -h, rot); });
      var nDraw = Math.max(2, Math.ceil(loop.length * sketch));
      ctx.strokeStyle = "rgba(" + CYAN + "," + (0.38 * alpha) + ")";
      polyline(bottom.concat([bottom[0]]), Math.min(nDraw + 1, loop.length + 1), false);
      if (extrude > 0) {
        polyline(top, top.length, true);
        var step = s.shape.verticals === "all" ? 1 : Math.max(1, Math.floor(loop.length / s.shape.verticals));
        ctx.strokeStyle = "rgba(" + CYAN + "," + (0.22 * alpha) + ")";
        for (var i = 0; i < loop.length; i += step) {
          ctx.beginPath(); ctx.moveTo(bottom[i][0], bottom[i][1]); ctx.lineTo(top[i][0], top[i][1]); ctx.stroke();
        }
      }
    });
    if (sketch < 1) {
      var o = project(s, 0, 0, 0, rot);
      ctx.strokeStyle = "rgba(" + CYAN + "," + (0.25 * alpha) + ")";
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(o[0] - s.size * 1.3, o[1]); ctx.lineTo(o[0] + s.size * 1.3, o[1]);
      ctx.moveTo(o[0], o[1] - s.size * 1.3); ctx.lineTo(o[0], o[1] + s.size * 1.3); ctx.stroke();
      ctx.setLineDash([]);
    }
    var la = ease((age - 2900) / 600) * fade;
    if (la > 0) {
      var ax = s.x + s.size * 1.25, ay = s.y - s.size * 1.1;
      ctx.strokeStyle = "rgba(" + CYAN + "," + (0.3 * la) + ")";
      ctx.beginPath(); ctx.moveTo(s.x + s.size * 0.6, s.y - s.size * 0.4); ctx.lineTo(ax, ay); ctx.lineTo(ax + 70, ay); ctx.stroke();
      ctx.fillStyle = "rgba(" + CYAN + "," + (0.55 * la) + ")";
      ctx.font = MONO; ctx.textAlign = "left";
      ctx.fillText(s.shape.label, ax + 4, ay - 5);
    }
    return age < L;
  }


  // ---- 2D sketches with dimensions ----
  var FLATS = [
    function (u) { var w = rnd(1.4, 2.2) * u, h = rnd(0.8, 1.3) * u; return { kind: "rect", w: w, h: h, dims: [Math.round(w / u * 25), Math.round(h / u * 25)] }; },
    function (u) { var r = rnd(0.55, 0.85) * u; return { kind: "circle", r: r, dims: ["⌀" + Math.round(r / u * 50)] }; },
    function (u) { var w = rnd(1.8, 2.4) * u, h = rnd(0.5, 0.7) * u; return { kind: "slot", w: w, h: h, dims: [Math.round(w / u * 25), "R" + Math.round(h / u * 12.5)] }; },
    function (u) { var w = rnd(1.5, 2.0) * u, h = rnd(1.0, 1.4) * u, r = rnd(0.2, 0.3) * u; return { kind: "plate", w: w, h: h, r: r, dims: [Math.round(w / u * 25), "4× ⌀" + Math.round(r / u * 20)] }; }
  ];

  function arrow(x, y, ang, a) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.cos(ang - 0.35) * 7, y - Math.sin(ang - 0.35) * 7);
    ctx.lineTo(x - Math.cos(ang + 0.35) * 7, y - Math.sin(ang + 0.35) * 7);
    ctx.closePath();
    ctx.fillStyle = "rgba(" + CYAN + "," + a + ")";
    ctx.fill();
  }
  function dimLine(x1, y1, x2, y2, off, text, a) {
    var ang = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(ang) * off, ny = Math.cos(ang) * off;
    ctx.strokeStyle = "rgba(" + CYAN + "," + (0.22 * a) + ")";
    ctx.beginPath();
    ctx.moveTo(x1, y1); ctx.lineTo(x1 + nx * 1.15, y1 + ny * 1.15);
    ctx.moveTo(x2, y2); ctx.lineTo(x2 + nx * 1.15, y2 + ny * 1.15);
    ctx.stroke();
    var ax = x1 + nx, ay = y1 + ny, bx = x2 + nx, by = y2 + ny;
    ctx.strokeStyle = "rgba(" + CYAN + "," + (0.35 * a) + ")";
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    arrow(bx, by, ang, 0.45 * a); arrow(ax, ay, ang + Math.PI, 0.45 * a);
    ctx.save();
    ctx.translate((ax + bx) / 2, (ay + by) / 2);
    var r = ang; if (r > Math.PI / 2 || r < -Math.PI / 2) r += Math.PI;
    ctx.rotate(r);
    ctx.fillStyle = "rgba(" + CYAN + "," + (0.6 * a) + ")";
    ctx.font = MONO; ctx.textAlign = "center";
    ctx.fillText(String(text), 0, -5);
    ctx.restore();
  }
  function leader(x, y, tx, ty, text, a) {
    ctx.strokeStyle = "rgba(" + CYAN + "," + (0.35 * a) + ")";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.lineTo(tx + 52, ty); ctx.stroke();
    arrow(x, y, Math.atan2(y - ty, x - tx), 0.45 * a);
    ctx.fillStyle = "rgba(" + CYAN + "," + (0.6 * a) + ")";
    ctx.font = MONO; ctx.textAlign = "left";
    ctx.fillText(String(text), tx + 3, ty - 5);
  }
  function pathPartial(pts, t) {
    var n = Math.max(2, Math.ceil(pts.length * t));
    polyline(pts, Math.min(n, pts.length), false);
  }
  function arcPts(cx, cy, r, a0, a1, n) {
    var p = [];
    for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  function drawFlat(s, now) {
    var age = now - s.t0, L = s.life, f = s.flat;
    if (age >= L) return false;
    var sk = ease(age / 1600);
    var fade = 1 - ease((age - (L - 1500)) / 1500);
    var a = Math.min(1, age / 300) * fade;
    var da = ease((age - 1700) / 700) * fade;
    var x = s.x, y = s.y;
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(" + CYAN + "," + (0.4 * a) + ")";
    if (f.kind === "rect" || f.kind === "plate") {
      var hw = f.w / 2, hh = f.h / 2;
      pathPartial([[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh], [x - hw, y - hh]], sk);
      if (f.kind === "plate" && sk >= 1) {
        var ins = f.r * 1.8;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { polyline(arcPts(x + c[0] * (hw - ins), y + c[1] * (hh - ins), f.r, 0, Math.PI * 2, 24), 25, false); });
      }
      if (da > 0) {
        dimLine(x - hw, y + hh, x + hw, y + hh, 22, f.dims[0], da);
        if (f.kind === "rect") dimLine(x + hw, y + hh, x + hw, y - hh, 22, f.dims[1], da);
        else leader(x + hw - f.r * 1.8 + f.r * 0.7, y - hh + f.r * 1.8 - f.r * 0.7, x + hw + 18, y - hh - 22, f.dims[1], da);
      }
    } else if (f.kind === "circle") {
      polyline(arcPts(x, y, f.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sk, 48), 49, false);
      ctx.strokeStyle = "rgba(" + CYAN + "," + (0.2 * a) + ")";
      ctx.setLineDash([6, 3, 1, 3]);
      ctx.beginPath(); ctx.moveTo(x - f.r * 1.25, y); ctx.lineTo(x + f.r * 1.25, y); ctx.moveTo(x, y - f.r * 1.25); ctx.lineTo(x, y + f.r * 1.25); ctx.stroke();
      ctx.setLineDash([]);
      if (da > 0) leader(x + f.r * 0.707, y - f.r * 0.707, x + f.r * 1.4, y - f.r * 1.3, f.dims[0], da);
    } else if (f.kind === "slot") {
      var r = f.h / 2, l = f.w / 2 - r;
      var pts = [[x - l, y - r], [x + l, y - r]].concat(arcPts(x + l, y, r, -Math.PI / 2, Math.PI / 2, 16)).concat([[x - l, y + r]]).concat(arcPts(x - l, y, r, Math.PI / 2, Math.PI * 1.5, 16));
      pathPartial(pts, sk);
      if (da > 0) {
        dimLine(x - l - r, y + r, x + l + r, y + r, 22, f.dims[0], da);
        leader(x + l + r * 0.707, y - r * 0.707, x + l + r * 1.6, y - r * 2.2, f.dims[1], da);
      }
    }
    return true;
  }

  function frame(now) {
    if (!running) return;
    var dt = now - last; last = now;
    if (dt > 0) {
      ctx.clearRect(0, 0, W, H);
      if (now > nextSpawn && solids.length < maxSolids()) { spawn(now); nextSpawn = now + rnd(2200, 4200); }
      solids = solids.filter(function (s) { return s.flat ? drawFlat(s, now) : drawSolid(s, now); });
    }
    root.requestAnimationFrame(frame);
  }

  resize();
  root.addEventListener("resize", resize);
  doc.addEventListener("visibilitychange", function () {
    running = !doc.hidden;
    if (running) { last = performance.now(); root.requestAnimationFrame(frame); }
  });
  nextSpawn = 400;
  root.requestAnimationFrame(frame);
})(window);
