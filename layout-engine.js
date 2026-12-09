(function (root) {
  var C = root.HubCore, CFG = root.HUB_CONFIG, I = root.HubI18n, R = root.HubRender, G = root.HubGallery;
  var doc = root.document;
  var el = R.el, esc = R.esc;

  function items(list, lang) {
    return (list || []).map(function (x) { return C.tr(x, lang); }).filter(Boolean);
  }
  function listBlock(list, lang, cls) {
    var vals = items(list, lang);
    if (!vals.length) return null;
    var ul = el("ul", { class: cls || "list" });
    vals.forEach(function (v) { ul.appendChild(el("li", null, cls === "flow" ? "<span>" + esc(v) + "</span>" : esc(v))); });
    return ul;
  }
  function panel(title, text) {
    if (!text) return null;
    return el("div", { class: "panel" }, "<h3>" + esc(title) + "</h3><p>" + esc(text) + "</p>");
  }

  var SECTION_RENDERERS = {
    problem: function (p, lang) {
      var s = p.sections || {}, h = CFG.UI[lang].sections;
      var parts = [panel(h.problemH, C.tr(s.problem, lang)), panel(h.solutionH, C.tr(s.solution, lang)), panel(h.resultH, C.tr(s.result, lang))].filter(Boolean);
      if (!parts.length) return null;
      var box = el("div", { class: "psr" });
      parts.forEach(function (x) { box.appendChild(x); });
      return box;
    },
    model: function (p, lang) {
      var m = (p.sections || {}).model || {}, h = CFG.UI[lang].sections;
      var parts = [panel(h.inputH, C.tr(m.input, lang)), panel(h.processingH, C.tr(m.processing, lang)), panel(h.outputH, C.tr(m.output, lang))].filter(Boolean);
      if (!parts.length) return null;
      var box = el("div", { class: "pipe" });
      parts.forEach(function (x, i) {
        if (i) box.appendChild(el("span", { class: "arrow", "aria-hidden": "true" }, "→"));
        box.appendChild(x);
      });
      if (parts.length < 3) box.style.gridTemplateColumns = parts.length === 1 ? "1fr" : "1fr auto 1fr";
      return box;
    },
    process: function (p, lang) { return listBlock((p.sections || {}).process, lang, "flow"); },
    features: function (p, lang) { return listBlock((p.sections || {}).features, lang); },
    benefits: function (p, lang) { return listBlock((p.sections || {}).benefits, lang); },
    next: function (p, lang) { return listBlock((p.sections || {}).next, lang); },
    limitations: function (p, lang) {
      var t = C.tr((p.sections || {}).limitations, lang);
      return t ? el("div", { class: "panel" }, "<p>" + esc(t) + "</p>") : null;
    },
    architecture: function (p, lang) {
      var vals = items((p.sections || {}).architecture, lang);
      if (!vals.length) return null;
      var box = el("div", { class: "arch" });
      vals.forEach(function (v, i) { box.appendChild(el("div", { "data-n": (i < 9 ? "0" : "") + (i + 1) }, esc(v))); });
      return box;
    },
    gallery: function (p, lang) {
      var imgs = (p.images || []).filter(function (im) { return im && im.src; });
      if (!imgs.length) return null;
      var box = el("div");
      var main = el("button", { class: "gallery-main", type: "button" });
      main.appendChild(el("img", { src: imgs[0].src, alt: C.tr(imgs[0].alt, lang) || C.tr(imgs[0].caption, lang) || p.name, decoding: "async" }));
      main.addEventListener("click", function () { G.openGallery(imgs, 0, lang, main); });
      var fig = el("figure", { style: "margin:0" });
      fig.appendChild(main);
      var cap = C.tr(imgs[0].caption, lang);
      if (cap) fig.appendChild(el("figcaption", null, esc(cap)));
      box.appendChild(fig);
      if (imgs.length > 1) {
        var th = el("div", { class: "thumbs" });
        imgs.slice(1).forEach(function (im, k) {
          var b = el("button", { type: "button", "aria-label": C.tr(im.caption, lang) || p.name });
          b.appendChild(el("img", { src: im.src, alt: "", loading: "lazy" }));
          b.addEventListener("click", function () { G.openGallery(imgs, k + 1, lang, b); });
          th.appendChild(b);
        });
        box.appendChild(th);
      }
      return box;
    },
    roadmap: function (p, lang) {
      var u = CFG.UI[lang];
      var rows = (p.roadmap || []).filter(function (r) { return C.tr(r.label, lang); });
      if (!rows.length) return null;
      var ul = el("ul", { class: "roadmap" });
      rows.forEach(function (r) {
        var st = u.roadmap[r.state] ? r.state : "planned";
        var mark = st === "done" ? "✓" : st === "progress" ? "→" : "○";
        ul.appendChild(el("li", { class: st === "progress" ? "progress-st" : st }, '<span class="st">' + mark + " " + esc(u.roadmap[st]) + "</span><span>" + esc(C.tr(r.label, lang)) + "</span>"));
      });
      return ul;
    },
    changelog: function (p, lang) {
      var rows = (p.changelog || []).filter(function (c) { return c.version; });
      if (!rows.length) return null;
      var box = el("div", { class: "changelog" });
      rows.forEach(function (c) {
        var a = el("article");
        a.appendChild(el("h3", null, "v" + esc(c.version)));
        if (c.date) a.appendChild(el("time", { datetime: c.date }, esc(c.date)));
        var ul = listBlock(c.items, lang);
        if (ul) a.appendChild(ul);
        box.appendChild(a);
      });
      return box;
    }
  };

  function header(p, lang) {
    var u = CFG.UI[lang];
    var h = el("section", { class: "p-head" });
    var w = el("div", { class: "wrap" });
    w.appendChild(el("a", { class: "back", href: "index.html#projects" }, esc(u.back)));
    w.appendChild(el("h1", null, esc(p.name)));
    var meta = el("div", { class: "p-meta" });
    var sb = R.statusBadge(p.status, lang);
    if (sb) meta.appendChild(sb);
    if (p.sections && p.sections.local === true) meta.appendChild(el("span", { class: "badge-ai" }, esc(u.localAI)));
    if (!C.isEmpty(p.version)) meta.appendChild(el("span", { class: "kv" }, esc(u.version) + " " + esc(p.version)));
    if (!C.isEmpty(p.updatedAt)) meta.appendChild(el("span", { class: "kv" }, esc(u.updated) + " " + esc(p.updatedAt)));
    if (p.tags && p.tags.length) meta.appendChild(R.tagList(p.tags));
    w.appendChild(meta);
    var d = C.tr(p.description, lang) || C.tr(p.short, lang);
    if (d) w.appendChild(el("p", { class: "desc" }, esc(d)));
    if (p.technologies && p.technologies.length) {
      var t = el("div", { class: "tech", "aria-label": u.technologies });
      p.technologies.forEach(function (x) { t.appendChild(el("span", null, esc(x))); });
      w.appendChild(t);
    }
    var links = el("div", { class: "p-links" });
    ["demo", "github", "download", "docs"].forEach(function (k) {
      var href = p.links && p.links[k];
      if (!C.isEmpty(href)) links.appendChild(el("a", { class: "btn btn-link" + (k === "demo" ? "" : " ghost"), href: href, rel: "noopener" }, esc(u.links[k])));
    });
    if (links.children.length) w.appendChild(links);
    h.appendChild(w);
    return h;
  }

  function notFound(main, lang) {
    var u = CFG.UI[lang];
    main.innerHTML = "";
    var s = el("section", { class: "notfound" });
    s.innerHTML = '<div class="wrap"><p class="eyebrow">404</p><h1>' + esc(u.notFound) + '</h1><p class="muted">' + esc(u.notFoundHint) + '</p><p><a class="btn" href="index.html">' + esc(u.back) + "</a></p></div>";
    main.appendChild(s);
    doc.title = u.notFound + " — Project Hub";
  }

  function renderProject(main, id, lang) {
    I.applyText();
    var u = CFG.UI[lang];
    var p = id && (root.PROJECTS || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return notFound(main, lang);
    main.innerHTML = "";
    doc.title = p.name + " — Project Hub";
    main.appendChild(header(p, lang));
    var rendered = [];
    C.sectionsFor(p).forEach(function (k) {
      var fn = SECTION_RENDERERS[k];
      var body = fn && fn(p, lang);
      if (body) rendered.push({ key: k, body: body });
    });
    if (rendered.length > 1) {
      var nav = el("nav", { class: "subnav", "aria-label": p.name });
      var ul = el("ul", { class: "wrap" });
      rendered.forEach(function (r) { ul.appendChild(el("li", null, '<a href="#' + r.key + '">' + esc(u.sections[r.key]) + "</a>")); });
      nav.appendChild(ul);
      main.appendChild(nav);
    }
    rendered.forEach(function (r, i) {
      var s = el("section", { class: "p-section reveal", id: r.key });
      var w = el("div", { class: "wrap" });
      w.appendChild(el("p", { class: "eyebrow" }, (i < 9 ? "0" : "") + (i + 1)));
      w.appendChild(el("h2", null, esc(u.sections[r.key])));
      w.appendChild(r.body);
      s.appendChild(w);
      main.appendChild(s);
    });
    R.reveal(main);
  }

  function initProject() {
    I.bindChrome();
    var id = null;
    try { id = new URLSearchParams(root.location.search).get("id"); } catch (e) { id = null; }
    var main = doc.getElementById("main");
    root.addEventListener("hub:lang", function (e) { renderProject(main, id, e.detail); });
    renderProject(main, id, I.getLang());
    doc.getElementById("year").textContent = String(new Date().getFullYear());
  }

  root.HubLayout = { SECTION_RENDERERS: SECTION_RENDERERS, renderProject: renderProject, initProject: initProject };
})(window);
