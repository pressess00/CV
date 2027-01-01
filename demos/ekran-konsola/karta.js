/* Części bez wyglądu: film -> AVI MJPEG, paczka ZIP, plik wirtualnej karty. */
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const RDZEN = b64(RDZEN_B64);
const napis = s => new TextEncoder().encode(s);

/* klatki: tablica Uint8Array z JPEG, pusta = poprzedni obraz zostaje; motyw: blok "ekrz" albo null */
function zrobAvi(klatki, fps, w, h, motyw) {
  const naj = Math.max(...klatki.map(k => k.length)), ile = klatki.length;
  const movi = 4 + klatki.reduce((s, k) => s + 8 + k.length + (k.length & 1), 0);
  const naglowki = 4 + 8 + 56 + 8 + 4 + 8 + 56 + 8 + 40;
  const mz = motyw ? 8 + motyw.length + (motyw.length & 1) : 0;
  const razem = 12 + 8 + naglowki + mz + 8 + movi + 8 + 16 * ile;
  const b = new Uint8Array(razem), d = new DataView(b.buffer);
  let o = 0;
  const t = s => { for (let i = 0; i < 4; i++) b[o++] = s.charCodeAt(i); };
  const i4 = (...v) => v.forEach(x => { d.setUint32(o, x, true); o += 4; });
  const i2 = (...v) => v.forEach(x => { d.setUint16(o, x, true); o += 2; });
  t("RIFF"); i4(razem - 8); t("AVI ");
  t("LIST"); i4(naglowki); t("hdrl");
  t("avih"); i4(56, Math.round(1e6 / fps), naj * fps, 0, 0x10, ile, 0, 1, naj, w, h, 0, 0, 0, 0);
  t("LIST"); i4(4 + 8 + 56 + 8 + 40); t("strl");
  t("strh"); i4(56); t("vids"); t("MJPG"); i4(0); i2(0, 0); i4(0, 1, fps, 0, ile, naj, 0xffffffff, 0); i2(0, 0, w, h);
  t("strf"); i4(40, 40, w, h); i2(1, 24); t("MJPG"); i4(w * h * 3, 0, 0, 0, 0);
  if (motyw) { t("ekrz"); i4(motyw.length); b.set(motyw, o); o += mz - 8; }
  t("LIST"); i4(movi); t("movi");
  const gdzie = [], p = o - 4;
  for (const k of klatki) { gdzie.push(o - p); t("00dc"); i4(k.length); b.set(k, o); o += k.length + (k.length & 1); }
  t("idx1"); i4(16 * ile);
  klatki.forEach((k, n) => { t("00dc"); i4(0x10, gdzie[n], k.length); });
  return b;
}

const CRC_T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1; return n; });
function crc32(b) { let c = -1; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ c >>> 8; return ~c >>> 0; }

/* ZIP bez kompresji; filmy i tak się nie kurczą */
function zrobZip(pliki, kiedy = new Date()) {
  const czas = kiedy.getHours() << 11 | kiedy.getMinutes() << 5 | kiedy.getSeconds() >> 1;
  const data = kiedy.getFullYear() - 1980 << 9 | kiedy.getMonth() + 1 << 5 | kiedy.getDate();
  const czesci = [], spis = [];
  let o = 0, sp = 0;
  for (const [nazwa, dane] of pliki) {
    const n = napis(nazwa), s = crc32(dane);
    const h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true);
    h.setUint16(10, czas, true); h.setUint16(12, data, true); h.setUint32(14, s, true);
    h.setUint32(18, dane.length, true); h.setUint32(22, dane.length, true); h.setUint16(26, n.length, true);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true);
    c.setUint16(12, czas, true); c.setUint16(14, data, true); c.setUint32(16, s, true);
    c.setUint32(20, dane.length, true); c.setUint32(24, dane.length, true); c.setUint16(28, n.length, true); c.setUint32(42, o, true);
    czesci.push(new Uint8Array(h.buffer), n, dane); spis.push(new Uint8Array(c.buffer), n);
    o += 30 + n.length + dane.length; sp += 46 + n.length;
  }
  const k = new DataView(new ArrayBuffer(22));
  k.setUint32(0, 0x06054b50, true); k.setUint16(8, pliki.length, true); k.setUint16(10, pliki.length, true);
  k.setUint32(12, sp, true); k.setUint32(16, o, true);
  const w = new Uint8Array(o + sp + 22);
  let q = 0;
  for (const x of [...czesci, ...spis, new Uint8Array(k.buffer)]) { w.set(x, q); q += x.length; }
  return w;
}

/* [nazwa, dane] do wgrania na kartę; bisrv i filmy są opcjonalne */
function plikiKarty(bisrv, filmy) {
  const p = [["cores/ekran/core_87000000", RDZEN], ["ROMS/ekran;zegar.gba", new Uint8Array(0)], ["ROMS/ekran/zegar", new Uint8Array(0)],
    ["EKRAN/ustawienia.bin", new Uint8Array(1024)]];
  if (bisrv) p.unshift(["bios/bisrv.asd", bisrv]);
  for (const f of filmy) p.push(["EKRAN/" + f.nazwa + ".avi", f.avi]);
  return p;
}

const BEZ_OGONKOW = { ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" };
function nazwaFilmu(s, zajete) {
  let n = s.replace(/\.[^.]*$/, "").toLowerCase().replace(/[ąćęłńóśźż]/g, c => BEZ_OGONKOW[c]).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 24) || "film";
  for (let i = 2, p = n; zajete.includes(n); i++) n = p + "_" + i;
  return n;
}

/* Podgląd: ten sam program w WebAssembly, z kartą w pamięci */
async function uruchomPodglad(filmy) {
  let ex, mem, kat = 0;
  const otw = {}; let nr = 3, ust = new Uint8Array(1024);
  const u8 = () => new Uint8Array(mem.buffer);
  const tekst = a => { const m = u8(); let k = a; while (m[k]) k++; return new TextDecoder().decode(m.slice(a, k)); };
  const env = {
    plat_ms: () => performance.now() >>> 0,
    plat_otworz: s => {
      const n = tekst(s).split("/").pop();
      const f = n === "ustawienia.bin" ? ust : filmy.find(x => x.nazwa + ".avi" === n)?.avi;
      if (!f) return -1;
      otw[++nr] = { f, o: 0 }; return nr;
    },
    plat_czytaj: (h, a, n) => { const x = otw[h], c = x.f.subarray(x.o, x.o + n); u8().set(c, a); x.o += c.length; return c.length; },
    plat_pisz: (h, a, n) => { const x = otw[h]; x.f.set(u8().subarray(a, a + n), x.o); x.o += n; return n; },
    plat_skocz: (h, o) => { otw[h].o = o >>> 0; return 0; },
    plat_zamknij: h => { delete otw[h]; },
    plat_katalog: () => { kat = 0; return 1; },
    plat_nastepny: (d, a, m) => {
      if (kat >= filmy.length) return -1;
      const n = napis(filmy[kat++].nazwa + ".avi"); u8().set(n, a); u8()[a + n.length] = 0; return 1;
    }
  };
  ex = (await WebAssembly.instantiate(b64(WASM_B64), { env })).instance.exports;
  mem = ex.memory;
  u8().set(RDZEN.subarray(ZASOBY_OD, ZASOBY_OD + ZASOBY_ILE), ex.zasoby());
  const start = () => { ex.start(); const t = new Date(); ex.ustaw(t.getFullYear(), t.getMonth() + 1, t.getDate(), t.getHours(), t.getMinutes(), t.getSeconds()); };
  start();
  return {
    start,
    film: nr => ex.film(nr),
    motyw(m) { if (m) u8().set(m, ex.motyw_bufor()); ex.motyw(m ? m.length : 0); },
    dataSzer: duza => ex.data_szer(duza ? 1 : 0),
    krok(klawisze, piksele) {       /* piksele: Uint32Array 320x240 */
      const a = ex.krok(klawisze);
      if (!a) return false;
      const z = new Uint16Array(mem.buffer, a, 76800);
      for (let i = 0; i < 76800; i++) {
        const c = z[i], r = c >> 11, g = c >> 5 & 63, b = c & 31;
        piksele[i] = 0xff000000 | (b << 3 | b >> 2) << 16 | (g << 2 | g >> 4) << 8 | (r << 3 | r >> 2);
      }
      return true;
    }
  };
}

/* GIF: oddaje kolejne pełne obrazy. klatka(rgba, ms) może być asynchroniczna i przerwać przez false. */
async function czytajGif(d, naglowek, klatka) {
  const blad = () => new Error("Ten GIF jest uszkodzony.");
  if (d.length < 13 || String.fromCharCode(...d.subarray(0, 3)) !== "GIF") throw blad();
  const u2 = o => d[o] | d[o + 1] << 8;
  const W = u2(6), H = u2(8);
  let o = 13, glob = null, gce = { ms: 100, przezr: -1, po: 0 };
  if (!W || !H || W * H > 4096 * 4096) throw blad();
  if (d[10] & 128) { glob = d.subarray(o, o + 3 * (2 << (d[10] & 7))); o += glob.length; }
  naglowek(W, H);
  const px = new Uint8ClampedArray(W * H * 4);
  const pref = new Uint16Array(4096), konc = new Uint8Array(4096), stos = new Uint8Array(4097);
  let bylo = 0;
  for (;;) {
    const b = o < d.length ? d[o++] : 0x3b;
    if (b === 0x3b) break;
    if (b === 0x21) {
      if (d[o] === 0xf9) { const p = d[o + 2], t = u2(o + 3) * 10; gce = { ms: t < 20 ? 100 : t, przezr: p & 1 ? d[o + 5] : -1, po: p >> 2 & 7 }; }
      o++;
      while (o < d.length && d[o]) o += d[o] + 1;
      o++; continue;
    }
    if (b !== 0x2c) { if (bylo) break; throw blad(); }
    const x0 = u2(o), y0 = u2(o + 2), w = u2(o + 4), h = u2(o + 6), fl = d[o + 8];
    o += 9;
    let pal = glob;
    if (fl & 128) { pal = d.subarray(o, o + 3 * (2 << (fl & 7))); o += pal.length; }
    const min = d[o++];
    if (!pal || min < 1 || min > 11 || o >= d.length) { if (bylo) break; throw blad(); }
    const stare = gce.po === 3 && (bylo || gce.przezr >= 0) ? px.slice() : null;   /* pierwszy nieprzezroczysty zostaje, jak w Pillow i ffmpeg */
    /* LZW */
    const czysc = 1 << min, ile = w * h;
    let rozm = min + 1, nast = czysc + 2, pop = -1, pierw = 0, bity = 0, nb = 0, n = 0, blok = d[o++];
    for (let i = 0; i < czysc; i++) konc[i] = i;
    let wx = 0, wy = 0, prze = 0;                       /* wiersz, przebieg przeplotu */
    const wstaw = c => {
      if (n++ >= ile) return;
      const X = x0 + wx, Y = y0 + wy;
      if (c !== gce.przezr && X < W && Y < H) { const q = (Y * W + X) * 4; px[q] = pal[c * 3]; px[q + 1] = pal[c * 3 + 1]; px[q + 2] = pal[c * 3 + 2]; px[q + 3] = 255; }
      if (++wx === w) {
        wx = 0;
        if (fl & 64) { wy += [8, 8, 4, 2][prze]; while (wy >= h && prze < 3) { prze++; wy = [0, 4, 2, 1][prze]; } }
        else wy++;
      }
    };
    dekod: for (;;) {
      while (nb < rozm) {
        while (!blok) break dekod;
        if (o >= d.length) break dekod;
        bity |= d[o++] << nb; nb += 8;
        if (!--blok) blok = d[o++] || 0;
      }
      let k = bity & (1 << rozm) - 1;
      bity >>>= rozm; nb -= rozm;
      if (k === czysc) { rozm = min + 1; nast = czysc + 2; pop = -1; continue; }
      if (k === czysc + 1) break;
      if (pop < 0) { if (k >= czysc) break; wstaw(k); pop = pierw = k; continue; }
      const we = k; let s = 0;
      if (k > nast) break;
      if (k === nast) { stos[s++] = pierw; k = pop; }
      while (k >= czysc + 2) { stos[s++] = konc[k]; k = pref[k]; }
      pierw = konc[k]; stos[s++] = pierw;
      while (s) wstaw(stos[--s]);
      if (nast < 4096) { pref[nast] = pop; konc[nast++] = pierw; if (nast === 1 << rozm && rozm < 12) rozm++; }
      pop = we;
    }
    while (blok && o < d.length) { o += blok; blok = d[o++]; }
    bylo++;
    if (await klatka(px, gce.ms) === false) return;
    if (gce.po === 2) for (let y = y0; y < Math.min(H, y0 + h); y++) px.fill(0, (y * W + x0) * 4, (y * W + Math.min(W, x0 + w)) * 4);
    else if (stare) px.set(stare);
    gce = { ms: 100, przezr: -1, po: 0 };
  }
  if (!bylo) throw blad();
}

/* Cyfry narysowane wybraną czcionką i zapisane jako maski (układ bloku: src/motyw.c) */
const k565 = s => { const n = parseInt(s.slice(1), 16); return (n >> 19) << 11 | (n >> 10 & 63) << 5 | n >> 3 & 31; };
function zrobMotyw(m) {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
  const ob = { brak: 0, cienki: 2, gruby: 5, blask: 14 }[m.obrys], znaki = "0123456789:";
  let wys = m.rozmiar, px, krok, krok2, gora, szer, maski;
  for (;;) {
    g.font = m.waga + " 200px " + m.font;
    const t = g.measureText("0"), a = t.actualBoundingBoxAscent + t.actualBoundingBoxDescent;
    px = 200 * wys / a; g.font = m.waga + " " + px + "px " + m.font;
    gora = g.measureText("0").actualBoundingBoxAscent;
    krok = Math.ceil(Math.max(...[..."0123456789"].map(x => g.measureText(x).width)));
    krok2 = Math.ceil(g.measureText(":").width);
    szer = m.pion ? 2 * krok : 4 * krok + krok2;
    if (szer <= 316 && (!m.pion || 2 * wys + m.odstep <= 236) || wys <= 20) break;
    wys--;
  }
  const font = g.font, W = krok + 2 * ob + 8, H = Math.ceil(wys) + 2 * ob + 8, p = ob + 4;
  c.width = Math.min(255, W); c.height = Math.min(255, H);
  let razem = 156;
  maski = [...znaki].map(z => {
    const warstwy = [0, 1].map(wypeln => {
      g.clearRect(0, 0, c.width, c.height);
      g.font = font; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = g.strokeStyle = "#fff"; g.lineJoin = "round"; g.shadowBlur = 0;
      const x = p + (z === ":" ? krok2 : krok) / 2, y = p + gora;
      if (!wypeln && ob) {
        if (m.obrys === "blask") { g.shadowColor = "#fff"; g.shadowBlur = 12; g.fillText(z, x, y); g.fillText(z, x, y); }
        else { g.lineWidth = 2 * ob; g.strokeText(z, x, y); }
      }
      if (wypeln) g.fillText(z, x, y);
      return g.getImageData(0, 0, c.width, c.height).data;
    });
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const q = (y * c.width + x) * 4 + 3;
      if (warstwy[0][q] > 7 || warstwy[1][q] > 7) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    }
    if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(2 * w * h);
    warstwy.forEach((a, n) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[n * w * h + y * w + x] = a[((y + y0) * c.width + x + x0) * 4 + 3]; });
    const o = razem; razem += d.length;
    return { w, h, ox: x0 - p, oy: y0 - p, krok: z === ":" ? krok2 : krok, o, d };
  });
  const b = new Uint8Array(razem), d = new DataView(b.buffer);
  b[0] = 1; b[1] = m.pion ? 1 : 0; b[2] = (m.data ? 1 : 0) | (m.miga ? 2 : 0); b[3] = m.dataDuza ? 1 : 0;
  [m.x, m.y, m.dx, m.dy].forEach((v, i) => d.setInt16(4 + 2 * i, Math.round(v), true));
  [k565(m.kolor), k565(m.kolorObrysu), k565(m.kolorDaty)].forEach((v, i) => d.setUint16(12 + 2 * i, v, true));
  d.setInt16(18, m.odstep, true); d.setUint16(20, Math.round(wys), true);
  maski.forEach((k, i) => {
    const o = 24 + 12 * i;
    b[o] = k.w; b[o + 1] = k.h; d.setInt8(o + 2, k.ox); d.setInt8(o + 3, k.oy); b[o + 4] = k.krok; d.setUint32(o + 8, k.o, true); b.set(k.d, k.o);
  });
  return { blok: b, szer, wys: m.pion ? 2 * Math.round(wys) + m.odstep : Math.round(wys), cyfra: wys };
}
