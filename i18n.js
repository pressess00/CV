(function (root) {
  var KEY = "hub-lang";
  var current = null;

  function read() {
    try { return root.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function write(v) {
    try { root.localStorage.setItem(KEY, v); } catch (e) { /* storage unavailable */ }
  }

  function getLang() {
    if (current) return current;
    var fromUrl = null;
    try { fromUrl = new URLSearchParams(root.location.search).get("lang"); } catch (e) { fromUrl = null; }
    var v = fromUrl || read();
    current = v === "en" ? "en" : "pl";
    return current;
  }

  function setLang(l) {
    current = l === "en" ? "en" : "pl";
    write(current);
    root.document.documentElement.lang = current;
    root.document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === current));
    });
    root.dispatchEvent(new CustomEvent("hub:lang", { detail: current }));
  }

  function ui() { return root.HUB_CONFIG.UI[getLang()]; }

  function bindChrome() {
    root.document.documentElement.lang = getLang();
    root.document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === getLang()));
      b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
    });
    var menu = root.document.getElementById("menu");
    var links = root.document.getElementById("nav-links");
    if (menu && links) {
      menu.addEventListener("click", function () {
        var open = menu.getAttribute("aria-expanded") !== "true";
        menu.setAttribute("aria-expanded", String(open));
        links.classList.toggle("open", open);
      });
      links.addEventListener("click", function (e) {
        if (e.target.tagName === "A") { menu.setAttribute("aria-expanded", "false"); links.classList.remove("open"); }
      });
    }
  }

  function applyText() {
    var u = ui();
    root.document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var path = el.getAttribute("data-i18n").split(".");
      var v = u;
      for (var i = 0; i < path.length && v != null; i++) v = v[path[i]];
      if (typeof v === "string") el.textContent = v;
    });
  }

  root.HubI18n = { getLang: getLang, setLang: setLang, ui: ui, bindChrome: bindChrome, applyText: applyText };
})(window);
