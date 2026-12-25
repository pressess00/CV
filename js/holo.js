/* Widok HOLO (beta): projekty stabilne na geodezyjnej sferze, pozostałe na orbitach w kolorze statusu.
   Włączany przełącznikiem w ustawieniach strony; zapis tylko w tej przeglądarce. */
(function (root) {
  var doc = root.document, C = root.HubCore, CFG = root.HUB_CONFIG;
  if (!doc || !C || !CFG || !root.PROJECTS) return;

  var UIKEY = "hub-ui-v1";
  var ORBITS = {
    active: { r: 1.4, tilt: 0.35, yaw: 0, sp: 1 },
    beta: { r: 1.65, tilt: -0.55, yaw: 0.9, sp: -0.7 },
    experimental: { r: 1.9, tilt: 1.05, yaw: -0.6, sp: 0.5 },
    tools: { r: 1.18, tilt: -0.12, yaw: 0.3, sp: -1.3 }
  };
  var TOOL_COLOR = "#a78bfa";
  var TOOLS = [
    { id: "tool-fit", href: "tools.html#fit", h: "fitCardH", p: "fitCardP" },
    { id: "tool-cpk", href: "tools.html#cpk", h: "cpkCardH", p: "cpkCardP" }
  ];
  var ORDER = ["stable", "active", "beta", "experimental"];
  var TXT = {
    pl: { aboutBtn: "O mnie", core: "Sfera główna", tools: "Narzędzia online", ring: "pierścień", tool: "Narzędzie online", openTool: "Otwórz", title: "Widok HOLO", hint: "Przeciągnij, żeby obrócić. Kółko myszy przybliża. Kliknij sferę – o mnie.", pick: "Wybierz projekt z listy albo kliknij punkt na sferze.", open: "Zobacz projekt", demo: "Demo", sphere: "sfera", orbit: "orbita", aria: "Sfera z projektami stabilnymi i orbity dla pozostałych" },
    en: { aboutBtn: "About me", core: "Core sphere", tools: "Online tools", ring: "ring", tool: "Online tool", openTool: "Open", title: "HOLO view", hint: "Drag to rotate. Mouse wheel zooms. Click the sphere – about me.", pick: "Pick a project from the list or click a point on the sphere.", open: "View project", demo: "Demo", sphere: "sphere", orbit: "orbit", aria: "Sphere with stable projects and orbits for the rest" }
  };

  function lang() { return doc.documentElement.lang === "en" ? "en" : "pl"; }
  function enabled() { try { return !!(JSON.parse(localStorage.getItem(UIKEY) || "{}") || {}).holo; } catch (e) { return false; } }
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
  function orbitPoint(o, a) {
    var p = [Math.cos(a) * o.r, 0, Math.sin(a) * o.r];
    p = [p[0], p[1] * Math.cos(o.tilt) - p[2] * Math.sin(o.tilt), p[1] * Math.sin(o.tilt) + p[2] * Math.cos(o.tilt)];
    var cy = Math.cos(o.yaw), sy = Math.sin(o.yaw);
    return [p[0] * cy + p[2] * sy, p[1], -p[0] * sy + p[2] * cy];
  }

  /* ---------- stan ---------- */
  var section, canvas, ctx, card, list, buttons = [], items = [], hits = [];
  var ABOUT = -2, geom = { cx: 0, cy: 0, R: 1 }, aboutBtn = null;
  var ry = 0.4, rx = -0.25, zoom = 1, sel = -1, drag = null, T = 0, goal = null, raf = 0, visible = false;
  var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildItems() {
    var ps = root.PROJECTS.filter(function (p) { return ORDER.indexOf(p.status) !== -1; });
    var stable = ps.filter(function (p) { return p.status === "stable"; });
    var verts = spreadVertices(stable.length);
    items = [];
    ORDER.forEach(function (st) {
      var grp = ps.filter(function (p) { return p.status === st; });
      grp.forEach(function (p, k) { items.push({ p: p, st: st, k: k, n: grp.length, v: st === "stable" ? verts[k] : null, c: rgb(CFG.STATUSES[st].color) }); });
    });
    TOOLS.forEach(function (tl, k) { items.push({ tool: tl, st: "tools", k: k, n: TOOLS.length, v: null, c: rgb(TOOL_COLOR) }); });
  }
  function nameOf(it) { return it.tool ? (CFG.UI[lang()][it.tool.h] || it.tool.id) : it.p.name; }
  function stColor(st) { return st === "tools" ? TOOL_COLOR : CFG.STATUSES[st].color; }
  function world(it) {
    if (it.st === "stable") return V[it.v];
    var o = ORBITS[it.st];
    return orbitPoint(o, T * o.sp * 0.25 + it.k / it.n * Math.PI * 2);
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
    var d = Math.atan2(Math.sin(Y - ry), Math.cos(Y - ry));
    goal = { Y: ry + d, X: X };
    if (reduce) { ry = goal.Y; rx = goal.X; goal = null; }
  }

  /* ---------- rysowanie ---------- */
  function draw() {
    if (!canvas) return;
    var w = canvas.clientWidth, h = canvas.clientHeight, dpr = root.devicePixelRatio || 1;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var R = Math.min(w, h) * 0.22 * zoom, cx = w / 2, cy = h / 2;
    function pj(v) { var q = rot(v), s = 4 / (4 - q[2]); return [cx + q[0] * R * s, cy + q[1] * R * s, q[2]]; }
    geom = { cx: cx, cy: cy, R: R };
    var core = sel === ABOUT, acc = core ? [255, 255, 255] : [34, 211, 238], dim = sel !== -1 ? 0.55 : 1;
    var Q = V.map(pj);
    if (core) {
      var g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.6);
      g.addColorStop(0, "rgba(255,255,255,0.10)"); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.6, 0, 7); ctx.fill();
    }
    ctx.lineWidth = core ? 1.2 : 1;
    EDGES.forEach(function (e) {
      var z = (Q[e[0]][2] + Q[e[1]][2]) / 2;
      ctx.strokeStyle = rgba(acc, core ? 0.22 + 0.6 * (z + 1) / 2 : (0.08 + 0.32 * (z + 1) / 2) * dim);
      ctx.beginPath(); ctx.moveTo(Q[e[0]][0], Q[e[0]][1]); ctx.lineTo(Q[e[1]][0], Q[e[1]][1]); ctx.stroke();
    });
    ctx.lineWidth = 1;
    Object.keys(ORBITS).forEach(function (st) {
      if (!items.some(function (it) { return it.st === st; })) return;
      var o = ORBITS[st], c = rgb(stColor(st)), on = sel >= 0 && items[sel].st === st;
      ctx.beginPath();
      for (var j = 0; j <= 96; j++) { var q = pj(orbitPoint(o, j / 96 * Math.PI * 2)); if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
      ctx.strokeStyle = rgba(c, on ? 0.7 : 0.3 * dim);
      ctx.setLineDash([3, 6]); ctx.stroke(); ctx.setLineDash([]);
    });
    var drawn = items.map(function (it, i) { return { i: i, q: pj(world(it)), c: it.c }; }).sort(function (a, b) { return a.q[2] - b.q[2]; });
    hits = [];
    drawn.forEach(function (d) {
      var f = Math.min(1, (d.q[2] + 1.9) / 3.8), on = d.i === sel, a = (0.3 + 0.7 * f) * dim;
      ctx.fillStyle = rgba(d.c, on ? 1 : a);
      ctx.beginPath(); ctx.arc(d.q[0], d.q[1], on ? 7 : 4.5 * (0.75 + 0.4 * f), 0, 7); ctx.fill();
      if (on) {
        ctx.strokeStyle = rgba(d.c, 1);
        ctx.beginPath(); ctx.arc(d.q[0], d.q[1], 13 + (reduce ? 0 : Math.sin(T * 3) * 2), 0, 7); ctx.stroke();
        var left = d.q[0] > w - 220, dx = left ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(d.q[0] + 10 * dx, d.q[1] - 10); ctx.lineTo(d.q[0] + 34 * dx, d.q[1] - 34); ctx.lineTo(d.q[0] + 44 * dx, d.q[1] - 34); ctx.stroke();
        ctx.font = "600 13px " + getComputedStyle(doc.body).fontFamily;
        ctx.textAlign = left ? "right" : "left";
        ctx.fillText(nameOf(items[d.i]), d.q[0] + 48 * dx, d.q[1] - 30);
        ctx.textAlign = "left";
      }
      hits.push({ i: d.i, q: d.q, f: f });
    });
  }
  function frame() {
    raf = 0;
    if (!section || section.hidden || !visible || doc.hidden) return;
    if (goal) {
      ry += (goal.Y - ry) * 0.08; rx += (goal.X - rx) * 0.08;
      if (Math.abs(goal.Y - ry) + Math.abs(goal.X - rx) < 0.002) goal = null;
    } else if (!drag && sel < 0) ry += 0.0022;
    if (!drag && sel < 0) T += 0.016;
    draw();
    raf = root.requestAnimationFrame(frame);
  }
  function kick() { if (reduce) { draw(); return; } if (!raf) raf = root.requestAnimationFrame(frame); }

  /* ---------- lista i karta ---------- */
  function renderList() {
    var L = lang(), tx = TXT[L];
    list.innerHTML = ""; buttons = [];
    ["stable", "tools", "active", "beta", "experimental"].forEach(function (st) {
      var grp = items.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { return x.it.st === st; });
      if (!grp.length) return;
      var col = el("div", "holo-group"), s = { color: stColor(st) };
      var label = st === "tools" ? tx.tools + " · " + tx.ring : C.tr(CFG.STATUSES[st].label, L) + " · " + (st === "stable" ? tx.sphere : tx.orbit + " " + ORDER.indexOf(st));
      var head = el("p", "holo-group-head", label);
      head.style.color = s.color;
      col.appendChild(head);
      grp.forEach(function (x) {
        var b = el("button", "holo-item");
        b.type = "button";
        b.setAttribute("aria-pressed", String(x.i === sel));
        b.setAttribute("data-id", x.it.tool ? x.it.tool.id : x.it.p.id);
        var dot = el("span", "holo-dot"); dot.style.background = s.color;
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
    var p = it.p, s = CFG.STATUSES[it.st];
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
  function select(i) {
    sel = i;
    buttons.forEach(function (b, j) { if (b) b.setAttribute("aria-pressed", String(j === i)); });
    if (aboutBtn) aboutBtn.setAttribute("aria-pressed", String(i === ABOUT));
    if (i >= 0) aim(items[i]);
    renderCard();
    kick();
  }

  /* ---------- budowa sekcji ---------- */
  function build() {
    var L = lang(), tx = TXT[L];
    section = el("section", "block holo"); section.id = "holo";
    var wrap = el("div", "wrap");
    var head = el("div", "block-head");
    var hd = el("div");
    hd.appendChild(el("p", "eyebrow", "HOLO · beta"));
    var h2 = el("h2", null, tx.title); hd.appendChild(h2);
    head.appendChild(hd);
    var hint = el("p", "holo-hint muted", tx.hint); head.appendChild(hint);
    wrap.appendChild(head);
    var stage = el("div", "holo-stage");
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
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.m += Math.abs(dx) + Math.abs(dy);
      ry += dx * 0.008; rx = Math.max(-1.3, Math.min(1.3, rx + dy * 0.008));
      drag.x = e.clientX; drag.y = e.clientY;
      if (reduce) draw();
    });
    function up(e) {
      canvas.classList.remove("grabbing");
      if (drag && drag.m < 6 && e.type === "pointerup") {
        var r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, best = null;
        hits.forEach(function (o) { var d = Math.hypot(o.q[0] - px, o.q[1] - py); if (d < 16 && (!best || o.f > best.f)) best = { i: o.i, f: o.f }; });
        var inCore = Math.hypot(px - geom.cx, py - geom.cy) < geom.R * 1.05;
        select(best ? best.i : (inCore ? (sel === ABOUT ? -1 : ABOUT) : -1));
      }
      drag = null; kick();
    }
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
  function makeDots() {
    var cols = dotColors(), n = Math.round(Math.min(90, Math.max(36, root.innerWidth * root.innerHeight / 22000)));
    dots = [];
    for (var i = 0; i < n; i++) {
      dots.push({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.8, a: 0.18 + Math.random() * 0.4,
        vx: (Math.random() - 0.5) * 0.00012, vy: (Math.random() - 0.5) * 0.00012, ph: Math.random() * 7, c: cols[i % cols.length] });
    }
  }
  function drawDots(step) {
    if (!dcv) return;
    var w = root.innerWidth, h = root.innerHeight, dpr = root.devicePixelRatio || 1;
    if (dcv.width !== Math.round(w * dpr) || dcv.height !== Math.round(h * dpr)) { dcv.width = Math.round(w * dpr); dcv.height = Math.round(h * dpr); }
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dctx.clearRect(0, 0, w, h);
    var now = (root.performance ? root.performance.now() : Date.now()) / 1000;
    dots.forEach(function (d) {
      if (step) {
        d.x += d.vx + Math.sin(now * 0.3 + d.ph) * 0.00004; d.y += d.vy + Math.cos(now * 0.25 + d.ph) * 0.00004;
        if (d.x < -0.02) d.x = 1.02; if (d.x > 1.02) d.x = -0.02; if (d.y < -0.02) d.y = 1.02; if (d.y > 1.02) d.y = -0.02;
      }
      var a = d.a * (reduce ? 1 : 0.7 + 0.3 * Math.sin(now * 0.8 + d.ph));
      dctx.fillStyle = rgba(d.c, a * 0.25);
      dctx.beginPath(); dctx.arc(d.x * w, d.y * h, d.r * 3, 0, 7); dctx.fill();
      dctx.fillStyle = rgba(d.c, a);
      dctx.beginPath(); dctx.arc(d.x * w, d.y * h, d.r, 0, 7); dctx.fill();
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

  var HIDE = ["featured", "projects", "tools", "lab", "about"];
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
    doc.documentElement.classList.toggle("holo-on", on);
    dotsOn(on);
    if (on) { doc.addEventListener("click", redirectAnchor); kick(); }
    else doc.removeEventListener("click", redirectAnchor);
  }

  root.HubHolo = { apply: apply, enabled: enabled, _items: function () { return items; } };
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", apply); else apply();
})(this);
