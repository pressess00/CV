/* Widok HOLO (beta): projekty stabilne na geodezyjnej sferze, pozostałe na orbitach w kolorze statusu.
   Włączany przełącznikiem w ustawieniach strony; zapis tylko w tej przeglądarce. */
(function (root) {
  var doc = root.document, C = root.HubCore, CFG = root.HUB_CONFIG;
  if (!doc || !C || !CFG || !root.PROJECTS) return;

  var UIKEY = "hub-ui-v1";
  /* bryły wokół kuli: narzędzia, w rozwoju, beta, eksperymenty – każda w kolorze statusu */
  var SHELLS = {
    tools: { r: 1.32, sp: 0.5, ax: [1, 1, 0] },
    active: { r: 1.58, sp: -0.35, ax: [0, 1, 1] },
    beta: { r: 1.84, sp: 0.25, ax: [1, 0, 1] },
    experimental: { r: 2.1, sp: -0.18, ax: [1, 1, 1] }
  };
  var TOOL_COLOR = "#a78bfa";

  /* ---------- DRUGA (LUSTRZANA) SFERA – wyłączona ----------
     Gdyby trzeba było przenieść część projektów na osobną kulę obok głównej,
     odkomentuj linię "var MIRROR = {...}" poniżej i usuń "var MIRROR = null;".
       ids   – id projektów z js/projects.js, które mają trafić na drugą sferę
               (znikają wtedy ze swoich brył; na liście dostają osobną grupę),
       label – podpis grupy na liście (PL/EN),
       color – kolor siatki i kropek drugiej sfery.
     Druga sfera stoi po prawej, jest mniejsza (75%), kręci się w przeciwną stronę
     i pojawia się dopiero po kliknięciu głównej kuli; całość sama dopasowuje się do ekranu.

     var MIRROR = { ids: ["hill-of-names", "rp2040-screen"], label: { pl: "Druga sfera", en: "Second sphere" }, color: "#f472b6" };
  */
  var MIRROR = null;

  /* ---------- KSIĘŻYCE ----------
     Mniejsza sfera projektu, która krąży wokół głównej jak księżyc; wokół niej po własnej orbicie
     krążą jego dodatki. Projekt-księżyc i jego dodatki znikają ze swoich zwykłych miejsc.
       id       – id projektu, który staje się księżycem (kliknięcie księżyca otwiera jego kartę),
       children – id projektów krążących wokół księżyca,
       orbit    – promień orbity wokół głównej kuli (w promieniach kuli), nachylenie, obrót płaszczyzny, prędkość. */
  var MOONS = [
    { id: "jigsmith", children: ["Jig-Obudowa"], orbit: { r: 2.6, tilt: 0.45, yaw: 0.5, sp: 0.16 }, size: 0.3, kidOrbit: 0.55 }
  ];
  var TOOLS = [
    { id: "tool-fit", href: "tools.html#fit", h: "fitCardH", p: "fitCardP" },
    { id: "tool-cpk", href: "tools.html#cpk", h: "cpkCardH", p: "cpkCardP" }
  ];
  var ORDER = ["stable", "active", "beta", "experimental"];
  var TXT = {
    pl: { wake: "Kliknij sferę", enter: "Wejdź", click: "kliknij", aboutBtn: "O mnie", core: "Sfera główna", tools: "Narzędzia online", ring: "pierścień", tool: "Narzędzie online", openTool: "Otwórz", title: "Widok HOLO", hint: "Przeciągnij, żeby obrócić. Kółko myszy przybliża. Kliknij sferę – o mnie.", pick: "Wybierz projekt z listy albo kliknij punkt na sferze.", open: "Zobacz projekt", demo: "Demo", sphere: "kula", moon: "sfera", shapes: { tools: "ośmiościan", active: "sześcian", beta: "dwunastościan", experimental: "dwudziestościan" }, aria: "Kula z projektami stabilnymi i zagnieżdżone bryły dla pozostałych" },
    en: { wake: "Click the sphere", enter: "Enter", click: "click", aboutBtn: "About me", core: "Core sphere", tools: "Online tools", ring: "ring", tool: "Online tool", openTool: "Open", title: "HOLO view", hint: "Drag to rotate. Mouse wheel zooms. Click the sphere – about me.", pick: "Pick a project from the list or click a point on the sphere.", open: "View project", demo: "Demo", sphere: "sphere", moon: "sphere", shapes: { tools: "octahedron", active: "cube", beta: "dodecahedron", experimental: "icosahedron" }, aria: "Sphere with stable projects and nested solids for the rest" }
  };

  function lang() { return doc.documentElement.lang === "en" ? "en" : "pl"; }
  /* HOLO jest domyślne; zwykły widok tylko po wyłączeniu w ustawieniach */
  function enabled() { try { return (JSON.parse(localStorage.getItem(UIKEY) || "{}") || {}).holo !== false; } catch (e) { return true; } }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }

  /* ---------- geometria: ikosfera (częstotliwość 2) ---------- */
  function n3(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  var t = (1 + Math.sqrt(5)) / 2;
  var V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(n3);
  var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  var mids = {};
  function mid(a, b) {
    var k = a < b ? a + "_" + b : b + "_" + a;
    if (mids[k] == null) { V.push(n3([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2, (V[a][2] + V[b][2]) / 2])); mids[k] = V.length - 1; }
    return mids[k];
  }
  var F2 = [];
  F.forEach(function (f) { var ab = mid(f[0], f[1]), bc = mid(f[1], f[2]), ca = mid(f[2], f[0]); F2.push([f[0], ab, ca], [f[1], bc, ab], [f[2], ca, bc], [ab, bc, ca]); });
  var edgeSet = {};
  F2.forEach(function (f) { [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]].forEach(function (e) { edgeSet[e[0] < e[1] ? e[0] + "_" + e[1] : e[1] + "_" + e[0]] = 1; }); });
  var EDGES = Object.keys(edgeSet).map(function (s) { return s.split("_").map(Number); });

  /* wierzchołki rozłożone możliwie równo (najdalszy punkt) */
  function spreadVertices(count) {
    var picked = [0];
    while (picked.length < Math.min(count, V.length)) {
      var best = -1, bestD = -1;
      for (var i = 0; i < V.length; i++) {
        if (picked.indexOf(i) !== -1) continue;
        var d = Infinity;
        picked.forEach(function (j) { d = Math.min(d, Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2])); });
        if (d > bestD) { bestD = d; best = i; }
      }
      picked.push(best);
    }
    return picked;
  }
  function edgesByDist(VV) {
    var d = Infinity, i, j, E = [];
    for (i = 0; i < VV.length; i++) for (j = i + 1; j < VV.length; j++) d = Math.min(d, dist3(VV[i], VV[j]));
    for (i = 0; i < VV.length; i++) for (j = i + 1; j < VV.length; j++) if (dist3(VV[i], VV[j]) < d * 1.05) E.push([i, j]);
    return E;
  }
  function dist3(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function spreadOn(VV, count) {
    var picked = [0];
    while (picked.length < Math.min(count, VV.length)) {
      var best = -1, bestD = -1;
      for (var i = 0; i < VV.length; i++) {
        if (picked.indexOf(i) !== -1) continue;
        var d = Infinity;
        picked.forEach(function (j) { d = Math.min(d, dist3(VV[i], VV[j])); });
        if (d > bestD) { bestD = d; best = i; }
      }
      picked.push(best);
    }
    return picked;
  }
  (function () {
    var ip = 1 / t, cube = [], dod = [];
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { [-1, 1].forEach(function (c) { cube.push(n3([a, b, c])); }); }); });
    cube.forEach(function (v) { dod.push(v); });
    [[0, ip, t], [0, ip, -t], [0, -ip, t], [0, -ip, -t], [ip, t, 0], [ip, -t, 0], [-ip, t, 0], [-ip, -t, 0], [t, 0, ip], [t, 0, -ip], [-t, 0, ip], [-t, 0, -ip]].forEach(function (v) { dod.push(n3(v)); });
    var shapes = { tools: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], active: cube, beta: dod, experimental: V.slice(0, 12) };
    Object.keys(SHELLS).forEach(function (k) { var sh = SHELLS[k]; sh.V = shapes[k]; sh.E = edgesByDist(sh.V); sh.ax = n3(sh.ax); });
  })();
  /* wierzchołki bryły do rozmieszczenia projektów; przy nadmiarze dochodzą środki krawędzi */
  function shellSlots(sh, count) {
    var VV = sh.V.slice();
    if (count > VV.length) sh.E.forEach(function (e) { VV.push(n3([(sh.V[e[0]][0] + sh.V[e[1]][0]) / 2, (sh.V[e[0]][1] + sh.V[e[1]][1]) / 2, (sh.V[e[0]][2] + sh.V[e[1]][2]) / 2])); });
    return spreadOn(VV, count).map(function (i) { return VV[i]; });
  }
  function axisRot(v, a, ang) {
    var c = Math.cos(ang), s = Math.sin(ang), d = v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
    var cr = [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]];
    return [0, 1, 2].map(function (i) { return v[i] * c + cr[i] * s + a[i] * d * (1 - c); });
  }
  function shellPoint(sh, v) { var q = axisRot(v, sh.ax, T * sh.sp); return [q[0] * sh.r, q[1] * sh.r, q[2] * sh.r]; }

  /* ---------- stan ---------- */
  var section, canvas, ctx, card, list, buttons = [], items = [], hits = [];
  var Tk = 0, focusK = 0, focusMoon = null;
  var ABOUT = -2, geom = { cx: 0, cy: 0, R: 1 }, aboutBtn = null, awake = false, wakeT = 0, fxT = 0, mouse = null;
  var ret = { x: 0, y: 0, s: 9, a: 0, c: [34, 211, 238], label: "", lock: null };
  var ry = 0.4, rx = -0.25, zoom = 1, sel = -1, drag = null, T = 0, goal = null, raf = 0, visible = false;
  var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildItems() {
    var mids = (MIRROR ? MIRROR.ids : []).slice();
    var moons = MOONS.filter(function (M) { return root.PROJECTS.some(function (p) { return p.id === M.id; }); });
    moons.forEach(function (M) { mids.push(M.id); M.children.forEach(function (c) { mids.push(c); }); });
    var ps = root.PROJECTS.filter(function (p) { return ORDER.indexOf(p.status) !== -1 && mids.indexOf(p.id) === -1; });
    var stable = ps.filter(function (p) { return p.status === "stable"; });
    var verts = spreadVertices(stable.length);
    items = [];
    ORDER.forEach(function (st) {
      var grp = ps.filter(function (p) { return p.status === st; });
      grp.forEach(function (p, k) { items.push({ p: p, st: st, k: k, n: grp.length, v: st === "stable" ? verts[k] : null, c: rgb(CFG.STATUSES[st].color) }); });
    });
    TOOLS.forEach(function (tl, k) { items.push({ tool: tl, st: "tools", k: k, n: TOOLS.length, v: null, c: rgb(TOOL_COLOR) }); });
    Object.keys(SHELLS).forEach(function (st) {
      var grp = items.filter(function (it) { return it.st === st; }), slots = shellSlots(SHELLS[st], grp.length);
      grp.forEach(function (it, k) { it.sv = slots[k]; });
    });
    if (MIRROR) {
      var mp = root.PROJECTS.filter(function (p) { return mids.indexOf(p.id) !== -1; }), mv = spreadVertices(mp.length);
      mp.forEach(function (p, k) { items.push({ p: p, st: "mirror", k: k, n: mp.length, mv: mv[k], c: rgb(MIRROR.color) }); });
    }
    moons.forEach(function (M, mi) {
      var mp = root.PROJECTS.filter(function (p) { return p.id === M.id; })[0];
      M.phase = mi * 2.1;
      M.color = (CFG.STATUSES[mp.status] || CFG.STATUSES.stable).color;
      items.push({ p: mp, st: "moon", moon: M, c: rgb(M.color) });
      var kids = root.PROJECTS.filter(function (p) { return M.children.indexOf(p.id) !== -1; });
      kids.forEach(function (p, k) { items.push({ p: p, st: "moonkid", moon: M, k: k, n: kids.length, c: rgb((CFG.STATUSES[p.status] || CFG.STATUSES.stable).color) }); });
    });
  }
  function orbitPt(o, a) {
    var p = [Math.cos(a) * o.r, 0, Math.sin(a) * o.r];
    p = [p[0], p[1] * Math.cos(o.tilt) - p[2] * Math.sin(o.tilt), p[1] * Math.sin(o.tilt) + p[2] * Math.cos(o.tilt)];
    var cy = Math.cos(o.yaw), sy = Math.sin(o.yaw);
    return [p[0] * cy + p[2] * sy, p[1], -p[0] * sy + p[2] * cy];
  }
  function moonCenter(M) { return orbitPt(M.orbit, T * M.orbit.sp + M.phase); }
  function kidPoint(it) {
    var M = it.moon, c = moonCenter(M), o = { r: M.kidOrbit, tilt: -0.6, yaw: 0.2 };
    var q = orbitPt(o, Tk * 0.9 + it.k / it.n * Math.PI * 2);
    return [c[0] + q[0], c[1] + q[1], c[2] + q[2]];
  }
  function nameOf(it) { return it.tool ? (CFG.UI[lang()][it.tool.h] || it.tool.id) : it.p.name; }
  function stColor(st) { return st === "tools" ? TOOL_COLOR : st === "mirror" ? MIRROR.color : (st === "moon" || st === "moonkid") ? (MOONS[0].color || CFG.STATUSES.stable.color) : CFG.STATUSES[st].color; }
  function world(it) {
    if (it.st === "stable") return V[it.v];
    if (it.st === "mirror") return V[it.mv];
    if (it.st === "moon") return moonCenter(it.moon);
    if (it.st === "moonkid") return kidPoint(it);
    return shellPoint(SHELLS[it.st], it.sv);
  }
  function rot(v) {
    var a = v[0], b = v[1], c = v[2], cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), c1;
    c1 = -a * sy + c * cy; a = a * cy + c * sy; c = c1;
    c1 = b * sx + c * cx; b = b * cx - c * sx; c = c1;
    return [a, b, c];
  }
  function aim(it) {
    var w = world(it), Y = Math.atan2(-w[0], w[2]);
    var c1 = -w[0] * Math.sin(Y) + w[2] * Math.cos(Y);
    var X = Math.max(-1.2, Math.min(1.2, Math.atan2(-w[1], c1)));
    if (it.st === "mirror") Y = -Y; /* druga sfera kręci się w przeciwną stronę */
    var d = Math.atan2(Math.sin(Y - ry), Math.cos(Y - ry));
    goal = { Y: ry + d, X: X };
    if (reduce) { ry = goal.Y; rx = goal.X; goal = null; }
  }

  /* ---------- rysowanie ---------- */
  function now() { return root.performance ? root.performance.now() : Date.now(); }
  function ease(v) { v = Math.min(1, Math.max(0, v)); return 1 - Math.pow(1 - v, 3); }
  function bracket(x0, y0, s, c, a) {
    var L = Math.max(5, s * 0.45);
    ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 1.5;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) {
      ctx.beginPath(); ctx.moveTo(x0 + k[0] * s, y0 + k[1] * s - k[1] * L); ctx.lineTo(x0 + k[0] * s, y0 + k[1] * s); ctx.lineTo(x0 + k[0] * s - k[0] * L, y0 + k[1] * s); ctx.stroke();
    });
  }
  function draw() {
    if (!canvas) return;
    var w = canvas.clientWidth, h = canvas.clientHeight, dpr = root.devicePixelRatio || 1;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var tn = now(), tx = TXT[lang()], font = getComputedStyle(doc.body).fontFamily;
    var rev = awake ? (reduce ? 1 : ease((tn - wakeT - 600) / 900)) : 0;
    var core = sel === ABOUT, fx = core ? (reduce ? 9 : (tn - fxT) / 1000) : 99;
    var scan = core ? Math.min(1, fx / 0.7) : 1, wave = core ? (fx - 0.35) / 1.1 : 9;
    var breathe = reduce ? 1 : core ? 1 + 0.025 * Math.sin(fx * 2.4) : (!awake ? 1 + 0.015 * Math.sin(tn / 700) : 1);
    /* dopasowanie do ekranu: w spoczynku kula wypełnia ekran, po aktywacji kamera się oddala, aż zmieszczą się wszystkie bryły */
    var availW = w > 860 ? Math.max(w * 0.5, w - 2 * (card ? card.offsetWidth + 24 : 0)) : w;
    var idleR = Math.min(w, h) * 0.36, awakeR = Math.min(availW * 0.96 / ((MOONS.length ? 6.6 : 4.7) + (MIRROR ? 1.7 : 0)), h * 0.96 / (MOONS.length ? 6.0 : 4.7));
    var fitK = awake ? (reduce ? 1 : ease((tn - wakeT) / 1300)) : 0;
    var R = (idleR + (awakeR - idleR) * fitK) * zoom * breathe, kOrb = 0.55 + 0.45 * rev;
    var cx = w / 2 - (MIRROR ? R * 0.8 * fitK : 0), cy = h / 2;
    var Rm = R * 0.75, mcx = cx + R * 3.1;
    function pjm(v) {
      var a = v[0], b = v[1], c = v[2], cy2 = Math.cos(-ry), sy2 = Math.sin(-ry), cx2 = Math.cos(rx), sx2 = Math.sin(rx), c1;
      c1 = -a * sy2 + c * cy2; a = a * cy2 + c * sy2; c = c1;
      c1 = b * sx2 + c * cx2; b = b * cx2 - c * sx2; c = c1;
      var s = 5 / (5 - c);
      return zt([mcx + a * Rm * s, cy + b * Rm * s, c]);
    }
    function pj0(v) { var q = rot(v), s = 5 / (5 - q[2]); return [cx + q[0] * R * s, cy + q[1] * R * s, q[2]]; }
    /* przybliżenie do mniejszej sfery: po jej wybraniu kamera najeżdża tak, że wypełnia ekran jak główna */
    var fMoon = sel >= 0 && items[sel] && items[sel].moon ? items[sel].moon : null;
    if (fMoon) focusMoon = fMoon;
    focusK += ((fMoon ? 1 : 0) - focusK) * (reduce ? 1 : 0.07);
    if (focusK < 0.001) { focusK = 0; focusMoon = null; }
    var eK = ease(focusK), Zc = null;
    if (eK > 0 && focusMoon) {
      var mcw = moonCenter(focusMoon), mq = pj0([mcw[0] * kOrb, mcw[1] * kOrb, mcw[2] * kOrb]);
      var mpx = focusMoon.size * kOrb * R * 5 / (5 - mq[2] * kOrb);
      var Zt = Math.min(w, h) * 0.22 / Math.max(1, mpx), tcx = w > 860 && card ? (w - card.offsetWidth - 24) / 2 : w / 2;
      Zc = { mx: mq[0], my: mq[1], Z: 1 + (Zt - 1) * eK, tx: mq[0] + (tcx - mq[0]) * eK, ty: mq[1] + (h / 2 - mq[1]) * eK };
    }
    function zt(p) { return Zc ? [Zc.tx + (p[0] - Zc.mx) * Zc.Z, Zc.ty + (p[1] - Zc.my) * Zc.Z, p[2]] : p; }
    function pj(v) { return zt(pj0(v)); }
    var ff = 1 - 0.88 * eK;
    function pjo(v) { return pj([v[0] * kOrb, v[1] * kOrb, v[2] * kOrb]); }
    geom = { cx: cx, cy: cy, R: R };
    var WH = [255, 255, 255], acc = [34, 211, 238], dim = sel !== -1 ? 0.55 : 1;
    var Q = V.map(pj), scanY = cy - R * 1.15 + scan * R * 2.3, waveR = R * (1 + wave * 1.6);
    var glowA = core ? 0.12 * ease(fx / 0.6) : (!awake ? 0.05 + 0.03 * Math.sin(tn / 700) : 0);
    if (glowA > 0) {
      var g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.7), gc = core ? "255,255,255" : "34,211,238";
      g.addColorStop(0, "rgba(" + gc + "," + glowA + ")"); g.addColorStop(1, "rgba(" + gc + ",0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.7, 0, 7); ctx.fill();
    }
    ctx.lineWidth = core ? 1.2 : 1;
    ctx.globalAlpha = ff;
    EDGES.forEach(function (e) {
      var z = (Q[e[0]][2] + Q[e[1]][2]) / 2, my = (Q[e[0]][1] + Q[e[1]][1]) / 2, base = 0.08 + 0.32 * (z + 1) / 2;
      var lit = core && my <= scanY;
      ctx.strokeStyle = lit ? rgba(WH, 0.22 + 0.6 * (z + 1) / 2) : rgba(acc, core ? base * 0.6 : (!awake ? base * 1.3 : base * dim));
      ctx.beginPath(); ctx.moveTo(Q[e[0]][0], Q[e[0]][1]); ctx.lineTo(Q[e[1]][0], Q[e[1]][1]); ctx.stroke();
    });
    if (core && scan < 1) {
      var half = Math.sqrt(Math.max(0, 1 - Math.pow((scanY - cy) / (R * 1.15), 2))) * R * 1.15;
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx - half, scanY); ctx.lineTo(cx + half, scanY); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(cx - half, scanY - 14, half * 2, 14);
    }
    if (core) Q.forEach(function (q) { if (q[1] <= scanY && q[2] > -0.2) { ctx.fillStyle = "rgba(255,255,255," + (0.35 + 0.5 * (q[2] + 1) / 2) + ")"; ctx.fillRect(q[0] - 1.2, q[1] - 1.2, 2.4, 2.4); } });
    ctx.lineWidth = 1;
    hits = [];
    if (rev > 0) {
      Object.keys(SHELLS).forEach(function (st) {
        if (!items.some(function (it) { return it.st === st; })) return;
        var sh = SHELLS[st], c = rgb(stColor(st)), on = sel >= 0 && items[sel].st === st;
        var near = core && wave > 0 && wave < 1 && Math.abs(waveR - R * sh.r * kOrb) < R * 0.25;
        var fade = sel >= 0 && !on ? 0.35 : 1;
        var SQ = sh.V.map(function (v) { return pjo(shellPoint(sh, v)); });
        ctx.lineWidth = on ? 1.3 : 1;
        sh.E.forEach(function (e) {
          var z = (SQ[e[0]][2] + SQ[e[1]][2]) / 2 / (sh.r * kOrb), base = 0.06 + 0.22 * (z + 1) / 2;
          ctx.strokeStyle = rgba(c, (near ? 0.75 : on ? base * 2.4 : base * fade) * rev);
          ctx.beginPath(); ctx.moveTo(SQ[e[0]][0], SQ[e[0]][1]); ctx.lineTo(SQ[e[1]][0], SQ[e[1]][1]); ctx.stroke();
        });
        ctx.fillStyle = rgba(c, (on ? 0.6 : 0.18 * fade) * rev);
        SQ.forEach(function (q) { ctx.fillRect(q[0] - 1, q[1] - 1, 2, 2); });
      });
      ctx.lineWidth = 1;
      if (core && wave > 0 && wave < 1) {
        ctx.strokeStyle = "rgba(255,255,255," + 0.55 * (1 - wave) + ")"; ctx.lineWidth = 2 * (1 - wave) + 0.5;
        ctx.beginPath(); ctx.arc(cx, cy, waveR, 0, 7); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255," + 0.2 * (1 - wave) + ")"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, waveR * 0.9, 0, 7); ctx.stroke();
      }
      if (MIRROR) {
        var MQ = V.map(pjm), mc = rgb(MIRROR.color), mon = sel >= 0 && items[sel].st === "mirror";
        ctx.lineWidth = 1;
        EDGES.forEach(function (e) {
          var z = (MQ[e[0]][2] + MQ[e[1]][2]) / 2;
          ctx.strokeStyle = rgba(mc, (0.06 + 0.26 * (z + 1) / 2) * (mon ? 2 : sel >= 0 ? 0.5 : 1) * rev);
          ctx.beginPath(); ctx.moveTo(MQ[e[0]][0], MQ[e[0]][1]); ctx.lineTo(MQ[e[1]][0], MQ[e[1]][1]); ctx.stroke();
        });
      }
      /* księżyce: orbita wokół kuli, mała siatkowa sfera i orbitka dodatków */
      items.forEach(function (it) {
        if (it.st !== "moon") return;
        ctx.globalAlpha = it.moon === focusMoon ? 1 : ff;
        var M = it.moon, mc = rgb(M.color), on = sel >= 0 && (items[sel].moon === M), fade = sel >= 0 && !on ? 0.4 : 1;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var j = 0; j <= 120; j++) { var oq = pjo(orbitPt(M.orbit, j / 120 * Math.PI * 2)); if (j) ctx.lineTo(oq[0], oq[1]); else ctx.moveTo(oq[0], oq[1]); }
        ctx.strokeStyle = rgba(mc, (on ? 0.45 : 0.18 * fade) * rev); ctx.setLineDash([2, 7]); ctx.stroke(); ctx.setLineDash([]);
        var c = moonCenter(M), spin = Tk * 1.4, cs = Math.cos(spin), sn = Math.sin(spin);
        var MQ = V.map(function (v) { var x0 = v[0] * cs + v[2] * sn, z0 = -v[0] * sn + v[2] * cs; return pjo([c[0] + x0 * M.size, c[1] + v[1] * M.size, c[2] + z0 * M.size]); });
        var near = core && wave > 0 && wave < 1 && Math.abs(waveR - R * M.orbit.r * kOrb) < R * 0.3;
        EDGES.forEach(function (e) {
          ctx.strokeStyle = near ? "rgba(255,255,255,0.8)" : rgba(mc, (on ? 0.75 : 0.42 * fade) * rev);
          ctx.beginPath(); ctx.moveTo(MQ[e[0]][0], MQ[e[0]][1]); ctx.lineTo(MQ[e[1]][0], MQ[e[1]][1]); ctx.stroke();
        });
        var kc = pjo(c);
        ctx.beginPath();
        for (var k2 = 0; k2 <= 60; k2++) { var kq = orbitPt({ r: M.kidOrbit, tilt: -0.6, yaw: 0.2 }, k2 / 60 * Math.PI * 2); var kp = pjo([c[0] + kq[0], c[1] + kq[1], c[2] + kq[2]]); if (k2) ctx.lineTo(kp[0], kp[1]); else ctx.moveTo(kp[0], kp[1]); }
        ctx.strokeStyle = rgba(mc, (on ? 0.5 : 0.22 * fade) * rev); ctx.setLineDash([2, 5]); ctx.stroke(); ctx.setLineDash([]);
        it.px = Math.abs(MQ[0][0] - kc[0]) + Math.abs(MQ[0][1] - kc[1]) > 0 ? Math.max.apply(null, MQ.map(function (q) { return Math.hypot(q[0] - kc[0], q[1] - kc[1]); })) : 10;
      });
      ctx.globalAlpha = ff;
      var drawn = items.map(function (it, i) { return { i: i, q: it.st === "mirror" ? pjm(world(it)) : it.st === "stable" ? pj(world(it)) : pjo(world(it)), c: it.c }; }).sort(function (a, b) { return a.q[2] - b.q[2]; });
      drawn.forEach(function (d) {
        ctx.globalAlpha = items[d.i].moon && items[d.i].moon === focusMoon ? 1 : ff;
        var f = Math.min(1, (d.q[2] + 1.9) / 3.8), on = d.i === sel, a = (0.3 + 0.7 * f) * dim * rev;
        if (items[d.i].st === "moon") {
          var mr = items[d.i].px || 12;
          if (on) {
            ctx.strokeStyle = rgba(d.c, 1); ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(d.q[0], d.q[1], mr + 6 + (reduce ? 0 : Math.sin(T * 3) * 2), 0, 7); ctx.stroke();
            var lft = d.q[0] > w - (card && w > 860 ? card.offsetWidth + 260 : 220), ddx = lft ? -1 : 1;
            ctx.font = "600 13px " + font; ctx.fillStyle = rgba(d.c, 1); ctx.textAlign = lft ? "right" : "left";
            ctx.fillText(nameOf(items[d.i]), d.q[0] + (mr + 12) * ddx, d.q[1] - mr - 4); ctx.textAlign = "left";
          }
          if (rev > 0.6) hits.push({ i: d.i, q: d.q, f: Math.max(f, 0.5), r: mr });
          return;
        }
        var flash = core && wave > 0 && wave < 1 && Math.abs(Math.hypot(d.q[0] - cx, d.q[1] - cy) - waveR) < 14;
        ctx.fillStyle = flash ? "rgba(255,255,255,1)" : rgba(d.c, on ? 1 : a);
        ctx.beginPath(); ctx.arc(d.q[0], d.q[1], on ? 7 : (flash ? 6 : 4.5) * (0.75 + 0.4 * f), 0, 7); ctx.fill();
        if (on) {
          ctx.strokeStyle = rgba(d.c, 1); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(d.q[0], d.q[1], 13 + (reduce ? 0 : Math.sin(T * 3) * 2), 0, 7); ctx.stroke();
          var left = d.q[0] > w - (card && w > 860 ? card.offsetWidth + 260 : 220), dx = left ? -1 : 1;
          ctx.beginPath(); ctx.moveTo(d.q[0] + 10 * dx, d.q[1] - 10); ctx.lineTo(d.q[0] + 34 * dx, d.q[1] - 34); ctx.lineTo(d.q[0] + 44 * dx, d.q[1] - 34); ctx.stroke();
          ctx.font = "600 13px " + font; ctx.fillStyle = rgba(d.c, 1);
          ctx.textAlign = left ? "right" : "left";
          ctx.fillText(nameOf(items[d.i]), d.q[0] + 48 * dx, d.q[1] - 30);
          ctx.textAlign = "left";
        }
        if (rev > 0.6) hits.push({ i: d.i, q: d.q, f: f });
      });
    }
    ctx.globalAlpha = 1;
    geom.zoomed = eK > 0.5;
    if (!awake) {
      ctx.font = "12px " + font; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(34,211,238," + (reduce ? 0.7 : 0.45 + 0.25 * Math.sin(tn / 700)) + ")";
      ctx.fillText(tx.wake, cx, Math.min(cy + R * 1.3, h - 14));
      ctx.textAlign = "left";
    }
    /* celownik: przyciąga się do najbliższego węzła albo obejmuje sferę */
    var tgt = null;
    if (mouse && !drag) {
      var best = null;
      hits.forEach(function (o) { var d = Math.hypot(o.q[0] - mouse.x, o.q[1] - mouse.y); if (d < Math.max(42, (o.r || 0) + 10) && o.f > 0.25 && (!best || d - (o.r || 0) < best.d)) best = { d: d - (o.r || 0), o: o }; });
      if (best) tgt = { x: best.o.q[0], y: best.o.q[1], s: Math.max(11, (best.o.r || 0) + 4), c: items[best.o.i].c, label: nameOf(items[best.o.i]), lock: best.o.i };
      else if (eK < 0.5 && Math.hypot(mouse.x - cx, mouse.y - cy) < R * 1.05) tgt = { x: cx, y: cy, s: Math.min(R * 1.12, Math.min(w, h) * 0.47), c: WH, label: awake ? tx.aboutBtn : tx.enter, lock: ABOUT };
      else tgt = { x: mouse.x, y: mouse.y, s: 9, c: acc, label: "", lock: null };
    }
    if (tgt) {
      var k = reduce ? 1 : 0.28;
      if (ret.a === 0) { ret.x = tgt.x; ret.y = tgt.y; ret.s = tgt.s; }
      ret.x += (tgt.x - ret.x) * k; ret.y += (tgt.y - ret.y) * k; ret.s += (tgt.s - ret.s) * k;
      ret.c = tgt.c; ret.label = tgt.label; ret.lock = tgt.lock; ret.a = Math.min(1, ret.a + 0.15);
    } else { ret.a = Math.max(0, ret.a - 0.15); ret.lock = null; }
    if (ret.a > 0) {
      bracket(ret.x, ret.y, ret.s, ret.c, ret.a);
      if (!ret.label) { ctx.fillStyle = rgba(ret.c, ret.a); ctx.fillRect(ret.x - 1, ret.y - 1, 2, 2); }
      else {
        var right = ret.x + ret.s + 150 < w, lx = right ? ret.x + ret.s + 8 : ret.x - ret.s - 8, ly = ret.y - ret.s + 4;
        ctx.textAlign = right ? "left" : "right";
        ctx.font = "500 12px " + font; ctx.fillStyle = rgba(ret.c, ret.a); ctx.fillText(ret.label, lx, ly);
        ctx.font = "11px " + font; ctx.fillStyle = rgba(ret.c, ret.a * 0.6); ctx.fillText(tx.click, lx, ly + 14);
        ctx.textAlign = "left";
      }
    }
  }
  function frame() {
    raf = 0;
    if (!section || section.hidden || !visible || doc.hidden) return;
    if (goal) {
      ry += (goal.Y - ry) * 0.08; rx += (goal.X - rx) * 0.08;
      if (Math.abs(goal.Y - ry) + Math.abs(goal.X - rx) < 0.002) goal = null;
    } else if (!drag && sel < 0) ry += 0.0022;
    if (!drag && sel < 0) T += 0.016;
    if (!drag) Tk += 0.016;
    draw();
    raf = root.requestAnimationFrame(frame);
  }
  function kick() { if (reduce) { draw(); return; } if (!raf) raf = root.requestAnimationFrame(frame); }

  /* ---------- lista i karta ---------- */
  function renderList() {
    var L = lang(), tx = TXT[L];
    list.innerHTML = ""; buttons = [];
    ["stable", "moon", "tools", "active", "beta", "experimental", "mirror"].forEach(function (st) {
      var grp = items.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { return x.it.st === st || (st === "moon" && x.it.st === "moonkid"); });
      if (!grp.length) return;
      var col = el("div", "holo-group"), s = { color: stColor(st) };
      var label = st === "moon" ? grp[0].it.p.name + " · " + tx.moon : st === "mirror" ? C.tr(MIRROR.label, L) : (st === "tools" ? tx.tools : C.tr(CFG.STATUSES[st].label, L)) + " · " + (st === "stable" ? tx.sphere : tx.shapes[st]);
      var head = el("p", "holo-group-head", label);
      head.style.color = s.color;
      col.appendChild(head);
      grp.forEach(function (x) {
        var b = el("button", "holo-item" + (x.it.st === "moonkid" ? " holo-sub" : ""));
        b.type = "button";
        b.setAttribute("aria-pressed", String(x.i === sel));
        b.setAttribute("data-id", x.it.tool ? x.it.tool.id : x.it.p.id);
        var dot = el("span", "holo-dot"); dot.style.background = x.it.st === "moonkid" ? rgba(x.it.c, 1) : s.color;
        b.appendChild(dot); b.appendChild(el("span", null, nameOf(x.it)));
        b.addEventListener("click", function () { select(sel === x.i ? -1 : x.i); if (sel >= 0 && root.innerWidth <= 860) canvas.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); });
        buttons[x.i] = b;
        col.appendChild(b);
      });
      list.appendChild(col);
    });
    var ab = el("div", "holo-about-row");
    aboutBtn = el("button", "holo-item holo-about");
    aboutBtn.type = "button"; aboutBtn.setAttribute("data-id", "about");
    aboutBtn.setAttribute("aria-pressed", String(sel === ABOUT));
    var adot = el("span", "holo-dot"); adot.style.background = "#ffffff";
    aboutBtn.appendChild(adot); aboutBtn.appendChild(el("span", null, tx.aboutBtn));
    aboutBtn.addEventListener("click", function () { select(sel === ABOUT ? -1 : ABOUT); if (sel === ABOUT && root.innerWidth <= 860) canvas.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); });
    ab.appendChild(aboutBtn);
    list.appendChild(ab);
  }
  function renderCard() {
    var L = lang(), tx = TXT[L];
    card.innerHTML = "";
    if (sel === ABOUT) {
      var U = CFG.UI[L];
      card.appendChild(el("h3", null, U.about || tx.aboutBtn));
      var wnEl = doc.querySelector('#top [data-i18n="name"]'), wn = wnEl ? wnEl.textContent.trim() : "";
      var ws = el("p", "holo-status", wn || tx.core); ws.style.color = "#ffffff"; card.appendChild(ws);
      if (U.aboutText) card.appendChild(el("p", "holo-desc", U.aboutText));
      if (U.aboutMotto) card.appendChild(el("blockquote", "holo-motto", U.aboutMotto));
      fitStage(); return;
    }
    if (sel < 0) { card.appendChild(el("p", "holo-pick", tx.pick)); fitStage(); return; }
    var it = items[sel];
    if (it.tool) {
      card.appendChild(el("h3", null, nameOf(it)));
      var ts = el("p", "holo-status", tx.tool); ts.style.color = TOOL_COLOR; card.appendChild(ts);
      var td = CFG.UI[L][it.tool.p]; if (td) card.appendChild(el("p", "holo-desc", td));
      var tl = el("p", "holo-links"), ta = el("a", null, tx.openTool + " →"); ta.href = it.tool.href; tl.appendChild(ta); card.appendChild(tl);
      fitStage(); return;
    }
    var p = it.p, s = CFG.STATUSES[it.p.status] || CFG.STATUSES[it.st];
    card.appendChild(el("h3", null, p.name));
    var st = el("p", "holo-status", C.tr(s.label, L)); st.style.color = s.color;
    card.appendChild(st);
    var desc = C.tr(p.description, L) || C.tr(p.short, L);
    if (desc) card.appendChild(el("p", "holo-desc", desc));
    var feats = p.sections && p.sections.features;
    if (feats && feats.length) {
      var ul = el("ul", "holo-feats");
      feats.slice(0, 6).forEach(function (f) { var tf = C.tr(f, L); if (tf) ul.appendChild(el("li", null, tf)); });
      if (ul.children.length) card.appendChild(ul);
    }
    var tech = (p.technologies || []).filter(function (x) { return x && String(x).trim(); });
    if (tech.length) card.appendChild(el("p", "holo-tech", tech.join(" · ")));
    var links = el("p", "holo-links");
    var a = el("a", null, tx.open + " →"); a.href = "project.html?id=" + encodeURIComponent(p.id);
    links.appendChild(a);
    if (p.links && p.links.demo) { var d = el("a", null, tx.demo + " →"); d.href = p.links.demo; links.appendChild(d); }
    card.appendChild(links);
    fitStage();
  }
  function fitStage() {
    if (!card || !canvas) return;
    var st = card.parentNode;
    st.style.minHeight = root.innerWidth > 860 ? Math.max(canvas.offsetHeight, card.offsetHeight) + "px" : "";
  }
  function wake() {
    if (awake) return;
    awake = true; wakeT = now();
    doc.documentElement.classList.remove("holo-idle");
    list.classList.add("unfold");
    root.setTimeout(function () { list.classList.remove("unfold"); }, 3000);
    select(ABOUT);
    fitStage();
  }
  function select(i) {
    sel = i;
    buttons.forEach(function (b, j) { if (b) b.setAttribute("aria-pressed", String(j === i)); });
    if (aboutBtn) aboutBtn.setAttribute("aria-pressed", String(i === ABOUT));
    if (i === ABOUT) fxT = now();
    if (i >= 0) aim(items[i]);
    renderCard();
    kick();
  }

  /* ---------- budowa sekcji ---------- */
  function build() {
    var L = lang(), tx = TXT[L];
    section = el("section", "block holo"); section.id = "holo";
    var wrap = el("div", "wrap");
    var h2 = el("h2", "sr-only", tx.title); wrap.appendChild(h2);
    var stage = el("div", "holo-stage");
    stage.appendChild(el("p", "holo-tag", "HOLO · beta"));
    var hint = el("p", "holo-hint", tx.hint); stage.appendChild(hint);
    canvas = el("canvas", "holo-canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", tx.aria);
    stage.appendChild(canvas);
    card = el("div", "holo-card"); card.setAttribute("aria-live", "polite");
    stage.appendChild(card);
    wrap.appendChild(stage);
    list = el("div", "holo-list");
    wrap.appendChild(list);
    section.appendChild(wrap);
    ctx = canvas.getContext("2d");

    canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, m: 0 }; goal = null; canvas.setPointerCapture(e.pointerId); canvas.classList.add("grabbing"); });
    canvas.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse") { var rr = canvas.getBoundingClientRect(); mouse = { x: e.clientX - rr.left, y: e.clientY - rr.top }; kick(); }
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.m += Math.abs(dx) + Math.abs(dy);
      ry += dx * 0.008; rx = Math.max(-1.3, Math.min(1.3, rx + dy * 0.008));
      drag.x = e.clientX; drag.y = e.clientY;
      if (reduce) { draw(); drawDots(false); }
    });
    function up(e) {
      canvas.classList.remove("grabbing");
      if (drag && drag.m < 6 && e.type === "pointerup") {
        var r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, best = null;
        hits.forEach(function (o) { var d = Math.hypot(o.q[0] - px, o.q[1] - py); if (d < Math.max(16, (o.r || 0) + 4) && (!best || o.f > best.f)) best = { i: o.i, f: o.f }; });
        var inCore = !geom.zoomed && Math.hypot(px - geom.cx, py - geom.cy) < geom.R * 1.05;
        var lock = e.pointerType === "mouse" && ret.a > 0.5 ? ret.lock : undefined;
        if (!awake) { if (inCore || lock === ABOUT) wake(); }
        else if (lock != null) select(sel === lock ? -1 : lock);
        else select(best ? (best.i === sel && items[best.i].st === "moon" ? -1 : best.i) : (inCore ? (sel === ABOUT ? -1 : ABOUT) : -1));
      }
      drag = null; kick();
    }
    canvas.addEventListener("pointerleave", function () { mouse = null; kick(); });
    canvas.tabIndex = 0;
    canvas.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (!awake) wake(); else select(sel === ABOUT ? -1 : ABOUT);
    });
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", function (e) { e.preventDefault(); zoom = Math.max(0.6, Math.min(2.2, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); if (reduce) draw(); }, { passive: false });

    if ("IntersectionObserver" in root) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) kick(); }).observe(canvas);
    } else visible = true;
    doc.addEventListener("visibilitychange", kick);
    root.addEventListener("resize", function () { fitStage(); if (reduce) draw(); });
    root.addEventListener("hub:lang", function () {
      if (!section) return;
      var t2 = TXT[lang()];
      h2.textContent = t2.title; hint.textContent = t2.hint; canvas.setAttribute("aria-label", t2.aria);
      renderList(); renderCard();
    });
  }


  /* ---------- tło HOLO: kolorowe kropki-pomysły dryfujące w tle ---------- */
  var dots = null, dcv = null, dctx = null, draf = 0;
  function dotColors() {
    var c = ORDER.map(function (st) { return CFG.STATUSES[st].color; });
    c.push(TOOL_COLOR, "#22d3ee");
    return c.map(rgb);
  }
  /* tło: jesteśmy w środku wielkiej sfery – na jej ścianach są gwiazdy i delikatna siatka;
     ściany obracają się razem z kulą w środku */
  var wallV = null, wallE = null;
  function buildWall() {
    var VV = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(n3);
    var FF = F.slice(), cache = {};
    function md(a, b) {
      var k = a < b ? a + "_" + b : b + "_" + a;
      if (cache[k] == null) { VV.push(n3([(VV[a][0] + VV[b][0]) / 2, (VV[a][1] + VV[b][1]) / 2, (VV[a][2] + VV[b][2]) / 2])); cache[k] = VV.length - 1; }
      return cache[k];
    }
    for (var lvl = 0; lvl < 2; lvl++) {
      var nf = []; cache = {};
      FF.forEach(function (f) { var ab = md(f[0], f[1]), bc = md(f[1], f[2]), ca = md(f[2], f[0]); nf.push([f[0], ab, ca], [f[1], bc, ab], [f[2], ca, bc], [ab, bc, ca]); });
      FF = nf;
    }
    var es = {};
    FF.forEach(function (f) { [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]].forEach(function (e) { es[e[0] < e[1] ? e[0] + "_" + e[1] : e[1] + "_" + e[0]] = 1; }); });
    wallV = VV; wallE = Object.keys(es).map(function (k) { return k.split("_").map(Number); });
  }
  function makeDots() {
    var cols = dotColors(), n = Math.round(Math.min(700, Math.max(320, root.innerWidth * root.innerHeight / 2600)));
    dots = [];
    for (var i = 0; i < n; i++) {
      var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, sq = Math.sqrt(1 - u * u), big = Math.random() < 0.12;
      dots.push({ p: [sq * Math.cos(th), u, sq * Math.sin(th)], r: big ? 1.4 + Math.random() * 1.2 : 0.5 + Math.random() * 0.8,
        a: big ? 0.55 + Math.random() * 0.35 : 0.25 + Math.random() * 0.4, ph: Math.random() * 7, c: cols[i % cols.length] });
    }
    if (!wallV) buildWall();
  }
  function drawDots(step) {
    if (!dcv) return;
    var w = root.innerWidth, h = root.innerHeight, dpr = root.devicePixelRatio || 1;
    if (dcv.width !== Math.round(w * dpr) || dcv.height !== Math.round(h * dpr)) { dcv.width = Math.round(w * dpr); dcv.height = Math.round(h * dpr); }
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dctx.clearRect(0, 0, w, h);
    var now = (root.performance ? root.performance.now() : Date.now()) / 1000;
    var f = Math.max(w, h) * 0.55, cx = w / 2, cy = h / 2;
    /* widok ze środka: patrzymy w stronę -z, punkt ściany rzutowany przez kierunek */
    function sky(v) { var q = rot(v), d = -q[2]; return d > 0.12 ? [cx + q[0] / d * f, cy + q[1] / d * f, d] : null; }
    var WQ = wallV.map(sky);
    dctx.lineWidth = 1;
    wallE.forEach(function (e) {
      var A = WQ[e[0]], B = WQ[e[1]];
      if (!A || !B) return;
      if ((A[0] < -50 && B[0] < -50) || (A[0] > w + 50 && B[0] > w + 50) || (A[1] < -50 && B[1] < -50) || (A[1] > h + 50 && B[1] > h + 50)) return;
      var depth = Math.min(A[2], B[2]);
      dctx.strokeStyle = "rgba(34,211,238," + (0.035 + 0.05 * depth) + ")";
      dctx.beginPath(); dctx.moveTo(A[0], A[1]); dctx.lineTo(B[0], B[1]); dctx.stroke();
    });
    dots.forEach(function (d) {
      var P = sky(d.p);
      if (!P || P[0] < -10 || P[0] > w + 10 || P[1] < -10 || P[1] > h + 10) return;
      var a = d.a * (reduce ? 1 : 0.7 + 0.3 * Math.sin(now * 0.8 + d.ph));
      if (d.r > 1.3) { dctx.fillStyle = rgba(d.c, a * 0.2); dctx.beginPath(); dctx.arc(P[0], P[1], d.r * 3, 0, 7); dctx.fill(); }
      dctx.fillStyle = rgba(d.c, a);
      dctx.beginPath(); dctx.arc(P[0], P[1], d.r, 0, 7); dctx.fill();
    });
  }
  function dotFrame() {
    draf = 0;
    if (!dcv || !doc.documentElement.classList.contains("holo-on") || doc.hidden) return;
    drawDots(true);
    draf = root.requestAnimationFrame(dotFrame);
  }
  function dotsOn(on) {
    if (on && !dcv) {
      dcv = doc.createElement("canvas"); dcv.id = "holo-dots"; dcv.setAttribute("aria-hidden", "true");
      dcv.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;display:block";
      doc.body.insertBefore(dcv, doc.body.firstChild);
      dctx = dcv.getContext("2d"); makeDots();
      root.addEventListener("resize", function () { if (dcv && !dcv.hidden) drawDots(false); });
      doc.addEventListener("visibilitychange", function () { if (!draf && on && !reduce) draf = root.requestAnimationFrame(dotFrame); });
    }
    if (!dcv) return;
    dcv.hidden = !on;
    if (on) { if (reduce) drawDots(false); else if (!draf) draf = root.requestAnimationFrame(dotFrame); }
  }

  var HIDE = ["top", "featured", "projects", "tools", "lab", "about"];
  function redirectAnchor(e) {
    var a = e.target.closest && e.target.closest('a[href="#projects"], a[href="#lab"], a[href="#featured"], a[href="#tools"], a[href="#about"]');
    if (!a || !section || section.hidden) return;
    e.preventDefault();
    if (a.getAttribute("href") === "#about") select(ABOUT);
    section.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }

  function apply() {
    var on = enabled(), anchor = doc.getElementById("featured");
    if (!anchor) return;
    if (on && !section) { buildItems(); build(); anchor.parentNode.insertBefore(section, anchor); renderList(); renderCard(); }
    if (section) section.hidden = !on;
    HIDE.forEach(function (id) { var s = doc.getElementById(id); if (s) s.hidden = on; });
    doc.documentElement.classList.remove("holo-pre");
    doc.documentElement.classList.toggle("holo-on", on);
    doc.documentElement.classList.toggle("holo-idle", on && !awake);
    dotsOn(on);
    if (on) { doc.addEventListener("click", redirectAnchor); kick(); }
    else doc.removeEventListener("click", redirectAnchor);
  }

  root.HubHolo = { apply: apply, enabled: enabled, _items: function () { return items; } };
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", apply); else apply();
})(this);
