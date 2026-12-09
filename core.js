(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./data.js"));
  else root.HubCore = factory(root.HUB_CONFIG);
})(this, function (CFG) {
  function isBlank(s) {
    return s === null || s === undefined || (typeof s === "string" && (s.trim() === "" || s.trim() === "TODO"));
  }

  function tr(field, lang) {
    if (isBlank(field)) return "";
    if (typeof field === "string") return field;
    if (typeof field === "object" && !Array.isArray(field)) {
      var other = lang === "pl" ? "en" : "pl";
      if (!isBlank(field[lang])) return String(field[lang]);
      if (!isBlank(field[other])) return String(field[other]);
      return "";
    }
    return String(field);
  }

  function isEmpty(v) {
    if (isBlank(v)) return true;
    if (Array.isArray(v)) return v.every(isEmpty);
    if (typeof v === "object") {
      var keys = Object.keys(v);
      return keys.length === 0 || keys.every(function (k) { return isEmpty(v[k]); });
    }
    return false;
  }

  function normalize(s) {
    return String(s || "").toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function both(f) {
    if (isBlank(f)) return "";
    if (typeof f === "string") return f;
    return [f.pl, f.en].filter(function (x) { return !isBlank(x); }).join(" ");
  }

  function haystack(p) {
    return normalize([p.name, both(p.short), both(p.description), (p.technologies || []).join(" "), (p.tags || []).join(" ")].join(" "));
  }

  function searchProjects(list, query) {
    var q = normalize(query).trim();
    if (!q) return list.slice();
    var words = q.split(/\s+/);
    return list.filter(function (p) {
      var h = haystack(p);
      return words.every(function (w) { return h.indexOf(w) !== -1; });
    });
  }

  function filterProjects(list, filter) {
    if (!filter || filter === "all") return list.slice();
    if (CFG.STATUSES[filter]) return list.filter(function (p) { return p.status === filter; });
    return list.filter(function (p) { return (p.tags || []).indexOf(filter) !== -1; });
  }

  function byOrder(a, b) { return (a.order || 999) - (b.order || 999); }
  function byDate(field) {
    return function (a, b) {
      var da = a[field] || "", db = b[field] || "";
      if (da && db && da !== db) return da < db ? 1 : -1;
      if (da && !db) return -1;
      if (!da && db) return 1;
      return byOrder(a, b);
    };
  }
  function statusFirst(st) {
    return function (a, b) {
      var x = a.status === st ? 0 : 1, y = b.status === st ? 0 : 1;
      return x - y || byOrder(a, b);
    };
  }

  function sortProjects(list, mode) {
    var out = list.slice();
    if (mode === "az") out.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), "pl"); });
    else if (mode === "updated") out.sort(byDate("updatedAt"));
    else if (mode === "stable") out.sort(statusFirst("stable"));
    else if (mode === "active") out.sort(statusFirst("active"));
    else out.sort(byDate("createdAt"));
    return out;
  }

  function computeStats(list) {
    var tech = {}, cat = {};
    list.forEach(function (p) {
      (p.technologies || []).forEach(function (t) { tech[t] = 1; });
      (p.tags || []).forEach(function (t) { cat[t] = 1; });
    });
    return {
      total: list.length,
      active: list.filter(function (p) { return p.status === "active"; }).length,
      stable: list.filter(function (p) { return p.status === "stable"; }).length,
      technologies: Object.keys(tech).length,
      categories: Object.keys(cat).length
    };
  }

  function sectionValue(p, key) {
    var s = p.sections || {};
    if (key === "gallery") return p.images;
    if (key === "roadmap") return p.roadmap;
    if (key === "changelog") return p.changelog;
    if (key === "problem") return [s.problem, s.solution, s.result];
    if (key === "model") return s.model;
    return s[key];
  }

  function sectionsFor(p) {
    var types = Array.isArray(p.type) ? p.type : [p.type];
    var order = CFG.TYPES[types[0]] || CFG.TYPES.software;
    var seq = order.concat(CFG.ALL_SECTIONS.filter(function (k) { return order.indexOf(k) === -1; }));
    return seq.filter(function (k) { return !isEmpty(sectionValue(p, k)); });
  }

  return { tr: tr, isEmpty: isEmpty, normalize: normalize, searchProjects: searchProjects, filterProjects: filterProjects, sortProjects: sortProjects, computeStats: computeStats, sectionsFor: sectionsFor };
});
