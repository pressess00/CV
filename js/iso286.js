/* Tolerancje i pasowania wg ISO 286-1/-2 (wymiary 1–500 mm; dla otworów i wałków o średnicy do 3 mm też).
   Wartości w µm z tablic normy. Obsługiwane: otwory D E F G H JS K M N P R S, wałki d e f g h js k m n p r s. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ISO286 = factory();
})(this, function () {
  var R = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];
  var IT = {
    1: [0.8, 1, 1, 1.2, 1.5, 1.5, 2, 2.5, 3.5, 4.5, 6, 7, 8],
    2: [1.2, 1.5, 1.5, 2, 2.5, 2.5, 3, 4, 5, 7, 8, 9, 10],
    3: [2, 2.5, 2.5, 3, 4, 4, 5, 6, 8, 10, 12, 13, 15],
    4: [3, 4, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20],
    5: [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27],
    6: [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40],
    7: [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63],
    8: [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97],
    9: [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155],
    10: [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250],
    11: [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400],
    12: [100, 120, 150, 180, 210, 250, 300, 350, 400, 460, 520, 570, 630],
    13: [140, 180, 220, 270, 330, 390, 460, 540, 630, 720, 810, 890, 970],
    14: [250, 300, 360, 430, 520, 620, 740, 870, 1000, 1150, 1300, 1400, 1550],
    15: [400, 480, 580, 700, 840, 1000, 1200, 1400, 1600, 1850, 2100, 2300, 2500],
    16: [600, 750, 900, 1100, 1300, 1600, 1900, 2200, 2500, 2900, 3200, 3600, 4000],
    17: [1000, 1200, 1500, 1800, 2100, 2500, 3000, 3500, 4000, 4600, 5200, 5700, 6300],
    18: [1400, 1800, 2200, 2700, 3300, 3900, 4600, 5400, 6300, 7200, 8100, 8900, 9700]
  };
  /* górne odchyłki es wałków a–h (µm) */
  var ES = {
    d: [-20, -30, -40, -50, -65, -80, -100, -120, -145, -170, -190, -210, -230],
    e: [-14, -20, -25, -32, -40, -50, -60, -72, -85, -100, -110, -125, -135],
    f: [-6, -10, -13, -16, -20, -25, -30, -36, -43, -50, -56, -62, -68],
    g: [-2, -4, -5, -6, -7, -9, -10, -12, -14, -15, -17, -18, -20],
    h: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  };
  /* dolne odchyłki ei wałków k–p (µm); k dotyczy IT4–IT7 */
  var EI = {
    k: [0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5],
    m: [2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23],
    n: [4, 8, 10, 12, 15, 17, 20, 23, 27, 31, 34, 37, 40],
    p: [6, 12, 15, 18, 22, 26, 32, 37, 43, 50, 56, 62, 68]
  };
  /* r i s – podzakresy */
  var RS = [3, 6, 10, 18, 30, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500];
  var EIRS = {
    r: [10, 15, 19, 23, 28, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132],
    s: [14, 19, 23, 28, 35, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252]
  };

  function idx(d, table) {
    if (!(d > 0) || d > 500) throw new Error("Wymiar poza zakresem (0–500 mm) / Size out of range (0–500 mm)");
    for (var i = 0; i < table.length; i++) if (d <= table[i]) return i;
    throw new Error("500");
  }
  function it(d, grade) {
    if (!IT[grade]) throw new Error("Klasa IT" + grade + " nieobsługiwana / IT" + grade + " not supported");
    return IT[grade][idx(d, R)];
  }
  function half(v) { return (v % 2 ? v - 1 : v) / 2; }
  function round(v) { var r = Math.round(v * 10) / 10; return r === 0 ? 0 : r; }

  function shaft(d, letter, grade) {
    var T = it(d, grade), i = idx(d, R), es, ei;
    if (letter === "js") { var h = half(T); return { upper: h, lower: -h, it: T }; }
    if (ES[letter]) { es = ES[letter][i]; ei = es - T; }
    else if (letter === "k") { ei = grade >= 4 && grade <= 7 ? EI.k[i] : 0; es = ei + T; }
    else if (EI[letter]) { ei = EI[letter][i]; es = ei + T; }
    else if (EIRS[letter]) { ei = EIRS[letter][idx(d, RS)]; es = ei + T; }
    else throw new Error("Nieobsługiwana litera wałka: " + letter + " / Unsupported shaft letter: " + letter);
    return { upper: round(es), lower: round(ei), it: T };
  }

  function delta(d, grade) { return grade >= 3 && grade <= 8 && d > 3 ? it(d, grade) - it(d, grade - 1) : 0; }

  function hole(d, letter, grade) {
    var T = it(d, grade), i = idx(d, R), ES_, EI_;
    var low = letter.toLowerCase();
    if (letter === "JS") { var h = half(T); return { upper: h, lower: -h, it: T }; }
    if (ES[low]) { EI_ = -ES[low][i]; ES_ = EI_ + T; }
    else if (letter === "K" || letter === "M" || letter === "N") {
      if (grade < 5 || grade > 8) throw new Error(letter + ": tylko IT5–IT8 / only IT5–IT8");
      if (letter === "K") ES_ = d <= 3 ? 0 : -EI.k[i] + delta(d, grade);
      else if (letter === "M") ES_ = d <= 3 ? -2 : -EI.m[i] + delta(d, grade);
      else ES_ = d <= 3 ? -4 : -EI.n[i] + delta(d, grade);
      EI_ = ES_ - T;
    } else if (letter === "P" || letter === "R" || letter === "S") {
      if (grade < 5 || grade > 9) throw new Error(letter + ": tylko IT5–IT9 / only IT5–IT9");
      var ei = letter === "P" ? EI.p[i] : EIRS[low][idx(d, RS)];
      ES_ = -ei + (grade <= 7 ? delta(d, grade) : 0);
      EI_ = ES_ - T;
    } else throw new Error("Nieobsługiwana litera otworu: " + letter + " / Unsupported hole letter: " + letter);
    return { upper: round(ES_), lower: round(EI_), it: T };
  }

  function fit(d, hl, hg, sl, sg) {
    var H = hole(d, hl, hg), S = shaft(d, sl, sg);
    var max = round(H.upper - S.lower), min = round(H.lower - S.upper);
    var type = min >= 0 ? "clearance" : max <= 0 ? "interference" : "transition";
    return { hole: H, shaft: S, max: max, min: min, type: type };
  }

  function parse(txt) {
    var s = String(txt).replace(/⌀|Ø|ø|fi|phi/gi, " ");
    var m = s.match(/(\d+(?:[.,]\d+)?)/);
    if (!m) return null;
    var d = parseFloat(m[1].replace(",", "."));
    var rest = s.slice(m.index + m[0].length), hole = null, shaft = null, re = /\b(JS|js|[A-Za-z])\s*(\d{1,2})\b/g, t;
    while ((t = re.exec(rest))) {
      var L = t[1], g = parseInt(t[2], 10);
      if (L === "JS" || (L.length === 1 && L === L.toUpperCase())) hole = hole || [L, g];
      else shaft = shaft || [L, g];
    }
    if (!hole && !shaft) return null;
    return { d: d, hole: hole, shaft: shaft };
  }

  return { it: it, hole: hole, shaft: shaft, fit: fit, parse: parse,
    HOLES: ["D", "E", "F", "G", "H", "JS", "K", "M", "N", "P", "R", "S"],
    SHAFTS: ["d", "e", "f", "g", "h", "js", "k", "m", "n", "p", "r", "s"] };
});
