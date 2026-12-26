(function (root) {
  var doc = root.document;
  if (!root.matchMedia || !root.matchMedia("(pointer: fine)").matches) return;

  var c = doc.createElement("div");
  c.id = "cad-cursor";
  c.className = "off-page";
  c.setAttribute("aria-hidden", "true");
  c.innerHTML = '<i class="cad-h"></i><i class="cad-v"></i><b class="cad-box"></b><span class="cad-xy"></span>';
  doc.body.appendChild(c);
  doc.documentElement.classList.add("cad-on");

  var h = c.querySelector(".cad-h"), v = c.querySelector(".cad-v"), box = c.querySelector(".cad-box"), xy = c.querySelector(".cad-xy");
  var x = -100, y = -100, queued = false;

  function draw() {
    queued = false;
    h.style.transform = "translateY(" + y + "px)";
    v.style.transform = "translateX(" + x + "px)";
    box.style.transform = "translate(" + x + "px," + y + "px)";
    xy.style.transform = "translate(" + (x + 14) + "px," + (y + 12) + "px)";
    xy.textContent = "X " + Math.round(x) + "  Y " + Math.round(y + root.scrollY);
  }

  function update(t) {
    var card = t && t.closest && t.closest(".card, .bgp, .bgp-pad-in");
    var text = t && t.closest && t.closest("input, select, textarea, canvas.bg-pad, canvas.bgp-view-canvas, canvas.holo-canvas");
    c.classList.toggle("on-card", !!card);
    c.classList.toggle("off", !!text);
  }

  doc.addEventListener("mousemove", function (e) {
    x = e.clientX; y = e.clientY;
    c.classList.remove("off-page");
    update(e.target);
    if (!queued) { queued = true; root.requestAnimationFrame(draw); }
  }, { passive: true });
  doc.addEventListener("mouseover", function (e) { update(e.target); });
  doc.documentElement.addEventListener("mouseleave", function () { c.classList.add("off-page"); });
  root.addEventListener("scroll", function () { if (!queued) { queued = true; root.requestAnimationFrame(draw); } }, { passive: true });
})(window);
