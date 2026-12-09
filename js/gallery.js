(function (root) {
  var doc = root.document;

  function openGallery(images, index, lang, opener) {
    var C = root.HubCore, R = root.HubRender, u = root.HUB_CONFIG.UI[lang];
    var i = index || 0;
    var box = R.el("div", { class: "lightbox", role: "dialog", "aria-modal": "true", "aria-label": u.sections.gallery });
    var img = R.el("img", { alt: "" });
    var cap = R.el("p", { class: "lb-cap", "aria-live": "polite" });
    var close = R.el("button", { class: "lb-btn lb-close", type: "button", "aria-label": u.close }, "✕");
    var prev = R.el("button", { class: "lb-btn lb-prev", type: "button", "aria-label": u.prev }, "←");
    var next = R.el("button", { class: "lb-btn lb-next", type: "button", "aria-label": u.next }, "→");
    var multi = images.length > 1;
    prev.hidden = next.hidden = !multi;

    function show() {
      var im = images[i];
      img.src = im.src;
      img.alt = C.tr(im.alt, lang) || C.tr(im.caption, lang);
      cap.textContent = C.tr(im.caption, lang) + (multi ? "  (" + (i + 1) + "/" + images.length + ")" : "");
    }
    function go(d) { i = (i + d + images.length) % images.length; show(); }
    function done() {
      doc.removeEventListener("keydown", onKey);
      box.remove();
      doc.body.style.overflow = "";
      if (opener && opener.focus) opener.focus();
    }
    function onKey(e) {
      if (e.key === "Escape") done();
      else if (e.key === "ArrowRight" && multi) go(1);
      else if (e.key === "ArrowLeft" && multi) go(-1);
    }
    close.addEventListener("click", done);
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    box.addEventListener("click", function (e) { if (e.target === box) done(); });
    doc.addEventListener("keydown", onKey);
    [img, cap, close, prev, next].forEach(function (n) { box.appendChild(n); });
    doc.body.appendChild(box);
    doc.body.style.overflow = "hidden";
    show();
    close.focus();
  }

  root.HubGallery = { openGallery: openGallery };
})(window);
