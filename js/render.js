(function (root) {
  var C = root.HubCore, CFG = root.HUB_CONFIG, I = root.HubI18n;
  var doc = root.document;

  var ICONS = {
    ai: '<path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4z"/>',
    industrial: '<path d="M3 21V10l6 4V10l6 4V6l6 4v11z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
    software: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3M7 9l3 2-3 2M12 13h4"/>',
    hardware: '<rect x="6" y="6" width="12" height="12" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    measure: '<path d="M4 20L20 4"/><path d="M7 17l2 2M10 14l1.5 1.5M13 11l2 2M16 8l1.5 1.5"/><circle cx="5" cy="5" r="2"/>'
  };
  var SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

  function el(tag, attrs, html) {
    var e = doc.createElement(tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function iconFor(p) {
    var t = (p.type || [])[0];
    if ((p.tags || []).indexOf("Measurement") !== -1 && t !== "ai") return ICONS.measure;
    return ICONS[t] || ICONS.software;
  }
  function svg(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + "</svg>";
  }

  function statusBadge(status, lang) {
    var s = CFG.STATUSES[status];
    if (!s) return null;
    var b = el("span", { class: "status" }, "<i></i>" + esc(C.tr(s.label, lang)));
    b.style.color = s.color;
    b.style.borderColor = s.color + "55";
    b.style.background = s.color + "14";
    return b;
  }

  function tagList(list) {
    var box = el("div", { class: "tags" });
    (list || []).forEach(function (t) { box.appendChild(el("span", null, esc(t))); });
    return box;
  }

  function renderCard(p, lang, opts) {
    opts = opts || {};
    var u = CFG.UI[lang];
    var a = el("a", { class: "card reveal" + (opts.cls ? " " + opts.cls : ""), href: "project.html?id=" + encodeURIComponent(p.id), "data-id": p.id });
    var vis = el("div", { class: "card-visual" });
    if (p.images && p.images.length && p.images[0].src) {
      vis.appendChild(el("img", { src: p.images[0].src, alt: C.tr(p.images[0].alt, lang) || p.name, loading: "lazy", decoding: "async" }));
    } else vis.innerHTML = svg(iconFor(p));
    a.appendChild(vis);
    var body = el("div", { class: "card-body" });
    body.appendChild(el("h3", null, esc(p.name)));
    var short = C.tr(p.short, lang);
    if (short) body.appendChild(el("p", null, esc(short)));
    if (opts.large) {
      var d = C.tr(p.description, lang);
      if (d) body.appendChild(el("p", null, esc(d)));
    }
    var meta = el("div", { class: "card-meta" });
    var sb = statusBadge(p.status, lang);
    if (sb) meta.appendChild(sb);
    if (p.sections && p.sections.local === true) meta.appendChild(el("span", { class: "badge-ai" }, esc(u.localAI)));
    if (!C.isEmpty(p.version)) meta.appendChild(el("span", { class: "tags" }, "v" + esc(p.version)));
    body.appendChild(meta);
    var tags = (p.technologies && p.technologies.length ? p.technologies : p.tags).slice(0, opts.large ? 6 : 4);
    if (tags.length) body.appendChild(tagList(tags));
    if (typeof p.progress === "number") {
      var pr = el("div", { class: "progress", role: "progressbar", "aria-valuenow": p.progress, "aria-valuemin": 0, "aria-valuemax": 100 }, "<i></i>");
      pr.firstChild.dataset.w = p.progress + "%";
      body.appendChild(pr);
    }
    body.appendChild(el("span", { class: "card-cta" }, esc(u.open) + " →"));
    a.appendChild(body);
    return a;
  }

  function reveal(scope) {
    var items = (scope || doc).querySelectorAll(".reveal:not(.in)");
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(e) {
      e.classList.add("in");
      e.querySelectorAll(".progress i").forEach(function (b) { b.style.width = b.dataset.w; });
    }
    if (reduce || !("IntersectionObserver" in root)) { items.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (e) { io.observe(e); });
    setTimeout(function () { items.forEach(show); }, 1500);
  }

  var state = { query: "", filter: "all", sort: "newest" };

  function renderStats(list) {
    var s = C.computeStats(list);
    ["total", "active", "stable", "technologies", "categories"].forEach(function (k) {
      var n = doc.getElementById("stat-" + k);
      if (n) n.textContent = String(s[k]);
    });
  }

  function renderFeatured(lang) {
    var box = doc.getElementById("featured-grid");
    box.innerHTML = "";
    var list = root.PROJECTS.filter(function (p) { return p.featured; }).sort(function (a, b) { return a.order - b.order; });
    list.forEach(function (p, i) {
      var cls = i === 0 ? "large" : (i === 3 && list.length === 4 ? "wide" : "");
      box.appendChild(renderCard(p, lang, { large: i === 0, cls: cls }));
    });
    doc.getElementById("featured").hidden = list.length === 0;
  }

  function renderFilters(lang) {
    var box = doc.getElementById("filters");
    box.innerHTML = "";
    var u = CFG.UI[lang];
    CFG.FILTERS.forEach(function (f) {
      var b = el("button", { type: "button", "data-filter": f, "aria-pressed": String(state.filter === f) }, esc(u.filters[f] || f));
      b.addEventListener("click", function () {
        state.filter = f;
        box.querySelectorAll("[data-filter]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-filter") === f)); });
        renderGrid(lang);
      });
      box.appendChild(b);
    });
  }

  function renderSort(lang) {
    var sel = doc.getElementById("sort");
    var u = CFG.UI[lang];
    sel.innerHTML = "";
    ["newest", "updated", "stable", "active", "az"].forEach(function (k) {
      var o = el("option", { value: k }, esc(u.sort[k]));
      if (state.sort === k) o.selected = true;
      sel.appendChild(o);
    });
  }

  function renderGrid(lang) {
    var main = root.PROJECTS.filter(function (p) { return !p.lab; });
    var list = C.sortProjects(C.filterProjects(C.searchProjects(main, state.query, lang), state.filter), state.sort);
    var box = doc.getElementById("grid");
    box.innerHTML = "";
    list.forEach(function (p) { box.appendChild(renderCard(p, lang)); });
    doc.getElementById("empty").hidden = list.length !== 0;
    reveal(box);
  }

  function renderLab(lang) {
    var list = root.PROJECTS.filter(function (p) { return p.lab; }).sort(function (a, b) { return a.order - b.order; });
    var box = doc.getElementById("lab-grid");
    box.innerHTML = "";
    list.forEach(function (p) { box.appendChild(renderCard(p, lang)); });
    doc.getElementById("lab").hidden = list.length === 0;
    var n = doc.querySelector('a[href="#lab"]');
    if (n) n.parentNode.hidden = list.length === 0;
  }

  function renderTimeline(lang) {
    var dated = root.PROJECTS.filter(function (p) { return !C.isEmpty(p.createdAt); });
    var sec = doc.getElementById("timeline");
    var nav = doc.querySelector('a[href="#timeline"]');
    sec.hidden = dated.length === 0;
    if (nav) nav.parentNode.hidden = dated.length === 0;
    if (!dated.length) return;
    function iso(d) { var m = String(d).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); return m ? m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2) : String(d); }
    dated.sort(function (a, b) { return iso(a.createdAt) < iso(b.createdAt) ? -1 : 1; });
    var fold = doc.getElementById("timeline-fold");
    if (fold && !fold._wired) {
      fold._wired = true;
      var openFold = function () { if (root.location.hash === "#timeline") fold.open = true; };
      root.addEventListener("hashchange", openFold); openFold();
      if (nav) nav.addEventListener("click", function () { fold.open = true; });
    }
    var ul = doc.getElementById("timeline-list");
    ul.innerHTML = "";
    dated.forEach(function (p) {
      var li = el("li");
      li.innerHTML = '<span class="year">' + esc(iso(p.createdAt).slice(0, 4)) + '</span> — <a href="project.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.name) + "</a>";
      ul.appendChild(li);
    });
  }

  function renderHome(lang) {
    I.applyText();
    var u = CFG.UI[lang];
    doc.getElementById("search").placeholder = u.search;
    doc.getElementById("search").setAttribute("aria-label", u.searchLabel);
    doc.title = "Project Hub — " + u.name;
    renderStats(root.PROJECTS);
    renderFeatured(lang);
    renderFilters(lang);
    renderSort(lang);
    renderGrid(lang);
    renderLab(lang);
    renderTimeline(lang);
    doc.getElementById("year").textContent = String(new Date().getFullYear());
    reveal();
  }

  function initHome() {
    I.bindChrome();
    var s = doc.getElementById("search");
    s.parentNode.insertAdjacentHTML("afterbegin", SEARCH_ICON);
    s.addEventListener("input", function () { state.query = s.value; renderGrid(I.getLang()); });
    doc.getElementById("sort").addEventListener("change", function (e) { state.sort = e.target.value; renderGrid(I.getLang()); });
    root.addEventListener("hub:lang", function (e) { renderHome(e.detail); });
    renderHome(I.getLang());
  }

  root.HubRender = { el: el, esc: esc, svg: svg, iconFor: iconFor, statusBadge: statusBadge, tagList: tagList, renderCard: renderCard, reveal: reveal, initHome: initHome };
})(window);
