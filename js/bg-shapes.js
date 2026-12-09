/* Biblioteka kształtów tła. Każdy kształt: id, nazwa PL/EN, make(rnd) -> instancja.
   Tryby instancji:
   - extrude: kontury (loops) w [-1,1], wyciągane na wysokość h
   - edges:   gotowe krawędzie 3D [x1,y1,z1,x2,y2,z2,...] w [-1,1] (z w górę = ujemne)
   - flat:    szkic 2D z wymiarami (kind)
   - strokes: własny rysunek 2D (linie w [-1,1]) */
(function (root) {
  function ring(r, n, cx, cy) {
    var p = [];
    for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2; p.push([(cx || 0) + Math.cos(a) * r, (cy || 0) + Math.sin(a) * r]); }
    return p;
  }
  function gear(teeth, ro, ri) {
    var p = [], n = teeth * 4;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, r = (i % 4 === 1 || i % 4 === 2) ? ro : ri;
      p.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return p;
  }
  function circle3d(cx, r, n, axis) {
    var e = [], prev = null;
    for (var i = 0; i <= n; i++) {
      var a = (i / n) * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r;
      var pt = axis === "x" ? [cx, c, s] : [c, s, cx];
      if (prev) e.push(prev[0], prev[1], prev[2], pt[0], pt[1], pt[2]);
      prev = pt;
    }
    return e;
  }
  function shaft(steps) {
    var total = steps.reduce(function (a, s) { return a + s[1]; }, 0), x = -total / 2, e = [], prevR = null;
    steps.forEach(function (st) {
      var r = st[0], x2 = x + st[1];
      e = e.concat(circle3d(x, r, 28, "x"));
      if (prevR !== null && prevR !== r) e = e.concat(circle3d(x, prevR, 28, "x"));
      [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(function (a) {
        e.push(x, Math.cos(a) * r, Math.sin(a) * r, x2, Math.cos(a) * r, Math.sin(a) * r);
      });
      x = x2; prevR = r;
    });
    return e.concat(circle3d(x, prevR, 28, "x"));
  }
  function cone(r, h) {
    var e = circle3d(0, r, 32, "z");
    for (var i = 0; i < 8; i++) { var a = (i / 8) * Math.PI * 2; e.push(Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, -h); }
    return e;
  }

  var SHAPES = [
    { id: "box", name: { pl: "Prostopadłościan", en: "Box" }, make: function (rnd) { var w = rnd(0.7, 1.2), d = rnd(0.5, 0.9), h = rnd(0.5, 1.1); return { mode: "extrude", loops: [[[-w, -d], [w, -d], [w, d], [-w, d]]], h: h, label: Math.round(w * 40) + "×" + Math.round(d * 40) + "×" + Math.round(h * 40), verticals: "all" }; } },
    { id: "cylinder", name: { pl: "Walec", en: "Cylinder" }, make: function (rnd) { return { mode: "extrude", loops: [ring(0.8, 36)], h: rnd(0.8, 1.6), label: "⌀32 ±0,05", verticals: 9 }; } },
    { id: "tube", name: { pl: "Tuleja", en: "Bushing" }, make: function (rnd) { return { mode: "extrude", loops: [ring(0.9, 36), ring(0.45, 28)], h: rnd(0.4, 0.9), label: "⌀36 / ⌀18 H7", verticals: 9 }; } },
    { id: "hex", name: { pl: "Graniastosłup 6-kątny", en: "Hex prism" }, make: function (rnd) { return { mode: "extrude", loops: [ring(0.85, 6)], h: rnd(0.6, 1.3), label: "SW 24", verticals: "all" }; } },
    { id: "nut", name: { pl: "Nakrętka", en: "Nut" }, make: function (rnd) { return { mode: "extrude", loops: [ring(0.9, 6), ring(0.45, 24)], h: rnd(0.35, 0.5), label: "M12", verticals: 6 }; } },
    { id: "lbracket", name: { pl: "Kątownik", en: "L-bracket" }, make: function (rnd) { return { mode: "extrude", loops: [[[-1, -0.6], [1, -0.6], [1, -0.15], [-0.35, -0.15], [-0.35, 0.8], [-1, 0.8]]], h: rnd(0.5, 0.9), label: "⏥ 0,02 A", verticals: "all" }; } },
    { id: "tprofile", name: { pl: "Profil T", en: "T-profile" }, make: function (rnd) { return { mode: "extrude", loops: [[[-1, -0.8], [1, -0.8], [1, -0.45], [0.18, -0.45], [0.18, 0.8], [-0.18, 0.8], [-0.18, -0.45], [-1, -0.45]]], h: rnd(0.8, 1.3), label: "T 40×40×4", verticals: "all" }; } },
    { id: "uchannel", name: { pl: "Ceownik", en: "U-channel" }, make: function (rnd) { return { mode: "extrude", loops: [[[-0.9, -0.7], [0.9, -0.7], [0.9, 0.7], [0.6, 0.7], [0.6, -0.4], [-0.6, -0.4], [-0.6, 0.7], [-0.9, 0.7]]], h: rnd(0.9, 1.4), label: "C 50", verticals: "all" }; } },
    { id: "flange", name: { pl: "Kołnierz", en: "Flange" }, make: function (rnd) { var l = [ring(1, 48), ring(0.35, 28)]; for (var i = 0; i < 6; i++) { var a = (i / 6) * Math.PI * 2; l.push(ring(0.1, 12, Math.cos(a) * 0.7, Math.sin(a) * 0.7)); } return { mode: "extrude", loops: l, h: rnd(0.2, 0.35), label: "6× ⌀8 EQS", verticals: 12 }; } },
    { id: "gear", name: { pl: "Koło zębate", en: "Gear" }, make: function (rnd) { return { mode: "extrude", loops: [gear(14, 1, 0.84), ring(0.25, 20)], h: rnd(0.25, 0.45), label: "z=14  m=2", verticals: 4 }; } },
    { id: "shaft", name: { pl: "Wałek stopniowany", en: "Stepped shaft" }, make: function () { return { mode: "edges", edges: shaft([[0.32, 0.5], [0.48, 0.8], [0.38, 0.4], [0.26, 0.5]]), label: "⌀24 h6" }; } },
    { id: "cone", name: { pl: "Stożek", en: "Cone" }, make: function (rnd) { return { mode: "edges", edges: cone(0.8, rnd(1.1, 1.6)), label: "60°" }; } },
    { id: "rect", name: { pl: "Szkic: prostokąt", en: "Sketch: rectangle" }, make: function (rnd) { return { mode: "flat", kind: "rect", w: rnd(1.4, 2.2), h: rnd(0.8, 1.3) }; } },
    { id: "circle", name: { pl: "Szkic: okrąg", en: "Sketch: circle" }, make: function (rnd) { return { mode: "flat", kind: "circle", r: rnd(0.55, 0.85) }; } },
    { id: "slot", name: { pl: "Szkic: fasolka", en: "Sketch: slot" }, make: function (rnd) { return { mode: "flat", kind: "slot", w: rnd(1.8, 2.4), h: rnd(0.5, 0.7) }; } },
    { id: "plate", name: { pl: "Szkic: płytka z otworami", en: "Sketch: plate with holes" }, make: function (rnd) { return { mode: "flat", kind: "plate", w: rnd(1.5, 2.0), h: rnd(1.0, 1.4), r: rnd(0.2, 0.3) }; } },
    { id: "chamfer", name: { pl: "Szkic: fazy", en: "Sketch: chamfers" }, make: function (rnd) { return { mode: "flat", kind: "chamfer", w: rnd(1.5, 2.1), h: rnd(0.9, 1.2), c: rnd(0.18, 0.28) }; } },
    { id: "angle", name: { pl: "Szkic: kąt", en: "Sketch: angle" }, make: function (rnd) { return { mode: "flat", kind: "angle", a: [30, 45, 60][Math.floor(rnd(0, 3))], len: rnd(1.6, 2.1) }; } },
    { id: "keyway", name: { pl: "Szkic: wpust", en: "Sketch: keyway" }, make: function (rnd) { return { mode: "flat", kind: "keyway", r: rnd(0.7, 0.9) }; } },
    { id: "gdt", name: { pl: "Ramka tolerancji", en: "Tolerance frame" }, make: function (rnd) { var f = [["⌖", "⌀0,05 Ⓜ", "A", "B"], ["⏥", "0,02", "A"], ["⟂", "0,03", "B"], ["◎", "⌀0,01", "A-B"]]; return { mode: "flat", kind: "gdt", cells: f[Math.floor(rnd(0, f.length))] }; } }
  ];

  root.HubBGShapes = SHAPES;
})(window);
