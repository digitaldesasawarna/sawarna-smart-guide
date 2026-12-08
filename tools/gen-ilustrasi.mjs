#!/usr/bin/env node
/*
 * Generator ilustrasi peta detail → assets/ilustrasi/peta-{arah}.svg (Pantai Ciantir) atau
 * assets/ilustrasi/peta-{peta}-{arah}.svg (peta lain, mis. Tanjung Layar), 8 arah pandang
 *
 *   node tools/gen-ilustrasi.mjs                          (Pantai Ciantir; lalu: node tools/render-tiles.mjs)
 *   node tools/gen-ilustrasi.mjs --peta tanjung-layar     (data js/data-tanjung-layar.js; lalu render-tiles --peta …)
 *
 * Input : js/data.js (zona, jalur, batas) + data/geografi.json (pantai, sungai, sawah, hutan)
 * Output: SVG presisi Web Mercator dengan batas = geografi.batasGambar. SVG ini hanya bahan;
 *         yang dipakai situs adalah potongan WebP hasil tools/render-tiles.mjs.
 * Gaya  : ilustrasi peta taman wisata, warna dari brand/tokens.css, simbol di tools/ilustrasi/simbol.mjs.
 * Acak  : seed tetap → hasil selalu sama selama data tidak berubah.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import * as S from "./ilustrasi/simbol.mjs";
import * as SP from "./ilustrasi/sprite.mjs";
import * as ISO from "./ilustrasi/isometrik.mjs";
import * as PG from "./ilustrasi/pohon-gambar.mjs";

const { f1 } = S;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data.js"), "utf8"), ctx);
// --peta <id>: peta detail selain Ciantir (data js/data-<id>.js → window.PETA_<ID>), keluaran berawalan peta-<id>-
const ID_PETA = (() => { const i = process.argv.indexOf("--peta"); return i >= 0 ? process.argv[i + 1] : "ciantir"; })();
const VAR_PETA = "PETA_" + ID_PETA.toUpperCase().replace(/-/g, "_");
if (ID_PETA !== "ciantir") vm.runInNewContext(fs.readFileSync(path.join(ROOT, `js/data-${ID_PETA}.js`), "utf8"), ctx);
const PETA = ID_PETA === "ciantir" ? ctx.window.PETA : ctx.window[VAR_PETA];
const AWALAN = ID_PETA === "ciantir" ? "peta-" : `peta-${ID_PETA}-`;
const GEO = JSON.parse(fs.readFileSync(path.join(ROOT, "data/geografi.json"), "utf8"));
// geografi khusus peta (mis. garis pantai Tanjung Layar dari citra pengguna; batas gambar diperpanjang ke selatan)
if (PETA.geografi) {
  const { selatan, ...ganti } = PETA.geografi;
  Object.assign(GEO, ganti);
  if (selatan) GEO.batasGambar = { ...GEO.batasGambar, selatan };
}

// ================================================================ proyeksi
const B = GEO.batasGambar;
const U = 200000; // unit per derajat bujur (1 unit ≈ 0,55 m)
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const KY = (U * 180) / Math.PI;
const W = (B.timur - B.barat) * U;
const H = (merc(B.utara) - merc(B.selatan)) * KY;
const P = ([lat, lng]) => [(lng - B.barat) * U, (merc(B.utara) - merc(lat)) * KY];
const pts = (arr) => arr.map(P);

// ================================================================ util geometri
const R = S.makeRng(20261125);
const { rnd, rr, pick } = R;
const d = (p) => p.map(([x, y], i) => `${i ? "L" : "M"}${f1(x)} ${f1(y)}`).join("");
const dz = (p) => d(p) + "Z";
function smooth(p, closed = false) {
  if (p.length < 3) return d(p) + (closed ? "Z" : "");
  const n = p.length, g = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let s = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    s += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return s + (closed ? "Z" : "");
}
function inside([x, y], poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function distSeg([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
const distLine = (p, line) => { let m = Infinity; for (let i = 1; i < line.length; i++) m = Math.min(m, distSeg(p, line[i - 1], line[i])); return m; };
function offset(line, dist) {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] + (-dy / l) * dist, p[1] + (dx / l) * dist];
  });
}
// perhalus & rapatkan titik garis (agar offset/along mulus)
function densify(line, step = 30) {
  const out = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  return out;
}
function along(line, step, start = 0) {
  const out = []; let carry = start;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], L = Math.hypot(bx - ax, by - ay);
    const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    let t = carry;
    for (; t < L; t += step) out.push([ax + ((bx - ax) * t) / L, ay + ((by - ay) * t) / L, ang]);
    carry = t - L;
  }
  return out;
}
function poisson(poly, r, ok = () => true, tries = 30) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const cell = r / Math.SQRT2, gw = Math.ceil((x1 - x0) / cell) + 1, grid = new Map(), out = [];
  const n = Math.ceil(((x1 - x0) * (y1 - y0)) / (r * r)) * tries;
  for (let k = 0; k < n; k++) {
    const p = [rr(x0, x1), rr(y0, y1)];
    const gx = Math.floor((p[0] - x0) / cell), gy = Math.floor((p[1] - y0) / cell);
    let bad = false;
    for (let i = -2; i <= 2 && !bad; i++) for (let j = -2; j <= 2 && !bad; j++) {
      const q = grid.get((gy + j) * gw + gx + i);
      if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) < r) bad = true;
    }
    if (bad || !inside(p, poly) || !ok(p)) continue;
    grid.set(gy * gw + gx, p); out.push(p);
  }
  return out;
}
function noise(cell, s0) {
  const v = (i, j) => {
    let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(s0, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  return ([x, y]) => {
    const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    return (v(i, j) * (1 - sx) + v(i + 1, j) * sx) * (1 - sy) + (v(i, j + 1) * (1 - sx) + v(i + 1, j + 1) * sx) * sy;
  };
}
// potong garis menjadi bagian-bagian yang memenuhi syarat
function runs(line, ok) {
  const out = []; let cur = [];
  for (const p of line) { if (ok(p)) cur.push(p); else { if (cur.length > 2) out.push(cur); cur = []; } }
  if (cur.length > 2) out.push(cur);
  return out;
}
const use = (id, x, y, rot = 0, s = 1) =>
  `<use href="#${id}" transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f1(rot)})` : ""}${s !== 1 ? ` scale(${Math.round(s * 100) / 100})` : ""}"/>`;

// ================================================================ geometri
const rect = [[0, 0], [W, 0], [W, H], [0, H]];
const spitLaut = pts(GEO.pantaiSpitLaut), spitDalam = pts(GEO.pantaiSpitDalam);
const laut = pts(GEO.pantaiLaut), dalam = pts(GEO.pantaiDalam);
// sungai utama: alur Cisawarna dari OpenStreetMap (stream hulu + river di muara) agar tidak menimpa rumah;
// garis gambar tangan di data/geografi.json hanya cadangan bila data OSM tidak ada
const fileNyata = path.join(ROOT, PETA.nyata || "data/nyata.json"); // peta di luar batas Ciantir (Goa Langir) punya data OSM sendiri
const NY = fs.existsSync(fileNyata) ? JSON.parse(fs.readFileSync(fileNyata, "utf8")) : null;
const sungaiOSM = (() => {
  if (!NY) return null;
  const dekat = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.0005;
  const hilir = NY.air.filter((a) => a.kelas === "river");
  const hulu = NY.air.find((a) => a.kelas === "stream" && hilir.some((r) => dekat(r.garis[0], a.garis.at(-1))));
  if (!hulu) return null;
  const muara = hilir.find((r) => dekat(r.garis[0], hulu.garis.at(-1)));
  const m = 0.003, diBatas = ([la, ln]) => la < B.utara + m && la > B.selatan - m && ln > B.barat - m && ln < B.timur + m;
  return { hulu, garis: pts([...hulu.garis.filter(diBatas), ...muara.garis.slice(1)]) };
})();
const sungaiAsli = sungaiOSM ? sungaiOSM.garis : pts(GEO.sungai);
const sungai = densify([...sungaiAsli, (() => { const [a, b] = sungaiAsli.slice(-2); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + ((b[0] - a[0]) / l) * 70, b[1] + ((b[1] - a[1]) / l) * 70]; })()], 40), sawah = pts(GEO.sawah), sawahU = pts(GEO.sawahUtara);
const hutan = pts(GEO.hutan), lapangan = pts(GEO.lapangan);
const batas = pts(PETA.batas);
const zUmkm = pts(PETA.zona.find((z) => z.id === "zona-umkm").koordinat);
const zHome = pts(PETA.zona.find((z) => z.id === "zona-homestay")?.koordinat || []); // Legon Pari: penginapan cukup pin kecil, tanpa kawasan
const jalur = pts(PETA.jalur.koordinat);                     // Pintu Masuk Ciantir 1 → pantai (motor)
// bagian jalur yang digambar sebagai jalan (Goa Langir: hanya gerbang → bibir pantai; selebihnya pasir pantai, pengguna 8 Des 2026)
const jalurAspal = PETA.jalurAspal ? pts(PETA.jalurAspal) : jalur;
const jalurCabang = (PETA.jalurCabang || []).map((c) => (Array.isArray(c) ? { g: pts(c) } : { g: pts(c.garis), tanah: c.gaya === "tanah" })); // cabang jalur setapak (Karang Bokor: ke tangga jembatan, ke ujung tanjung)
// jembatan kayu panggung & gazebo jembatan (Karang Bokor, KML tim KKN 8 Des 2026)
const JEMBATAN_KAYU = (PETA.jembatanKayu || []).map((j) => ({ ...j, g: pts(j.garis) }));
const GAZEBO_JEMBATAN = (PETA.gazeboJembatan || []).map((z) => {
  const c = P(z.lokasi); let m = Infinity, sudut = 0;
  for (const j of JEMBATAN_KAYU) for (let i = 1; i < j.g.length; i++) { const dd = distSeg(c, j.g[i - 1], j.g[i]); if (dd < m) { m = dd; sudut = Math.atan2(j.g[i][1] - j.g[i - 1][1], j.g[i][0] - j.g[i - 1][0]); } }
  return { c, sudut, z: z.tinggi ?? 3 };
});
const jalur2 = PETA.jalur2 ? pts(PETA.jalur2.koordinat) : null; // Pintu Masuk Ciantir 2 → pantai (mobil & motor)

const garisPantai = densify([...spitLaut, ...laut], 30);   // barat → selatan; laut di kanan
const dalamD = densify(dalam, 25), spitDalamD = densify(spitDalam, 25);
const daratan = [[0, 0], [W, 0], [W, H], [laut.at(-1)[0], H], ...laut.slice().reverse(), ...spitLaut.slice().reverse(), [0, spitLaut[0][1]]];
const pasirSpit = [...spitDalam, ...spitLaut.slice().reverse(), [0, spitDalam[0][1]]];
const pasirSelatan = [...dalam, ...laut.slice().reverse()];
const LS = 34; // lebar sungai (±18 m, diukur dari citra)

// tutupan lahan hasil tools/tutupan-lahan.py: 0 tanah/rumput · 1 pepohonan · 2 sawah/ladang · 3 permukiman · 4 air
const fileTutupan = path.join(ROOT, PETA.tutupan || "data/tutupan.json"); // peta dengan batas gambar sendiri (Legon Pari) punya tutupan sendiri
const TP = (() => {
  if (!fs.existsSync(fileTutupan)) return null;
  const t = JSON.parse(fs.readFileSync(fileTutupan, "utf8"));
  const g = new Uint8Array(t.lebar * t.tinggi);
  t.baris.forEach((rl, j) => { let i = j * t.lebar; for (const seg of rl.split(".")) { const c = +seg[0], n = seg.length > 1 ? +seg.slice(1) : 1; g.fill(c === 4 ? 0 : c, i, i + n); i += n; } });
  // saring mayoritas 5×5 agar bercak kecil hilang (2 kali)
  let a = g;
  for (let ulang = 0; ulang < 2; ulang++) {
    const b = new Uint8Array(a.length), hit = new Uint16Array(4);
    for (let j = 0; j < t.tinggi; j++) for (let i = 0; i < t.lebar; i++) {
      hit.fill(0);
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const x = Math.min(t.lebar - 1, Math.max(0, i + di)), y = Math.min(t.tinggi - 1, Math.max(0, j + dj));
        hit[a[y * t.lebar + x]]++;
      }
      let m = a[j * t.lebar + i]; for (let c = 0; c < 4; c++) if (hit[c] > hit[m]) m = c;
      b[j * t.lebar + i] = m;
    }
    a = b;
  }
  const nada = new Uint8Array(t.lebar * t.tinggi);
  (t.nada || []).forEach((rl, j) => { let i = j * t.lebar; for (const seg of rl.split(".")) { const n = seg.length > 1 ? +seg.slice(1) : 1; nada.fill(+seg[0], i, i + n); i += n; } });
  // di kawasan inti (pantai, UMKM, homestay) tidak ada sawah: lahan terbuka di citra di sini adalah tanah/rumput
  for (let j = 0; j < t.tinggi; j++) for (let i = 0; i < t.lebar; i++) {
    const k = j * t.lebar + i;
    if (a[k] !== 2) continue;
    const p = [(i + 0.5) * t.sel, (j + 0.5) * t.sel];
    if (inside(p, batas) || inside(p, zUmkm) || inside(p, zHome)) a[k] = 0;
  }
  return { sel: t.sel, w: t.lebar, h: t.tinggi, g: a, nada };
})();
// nada sawah di sekitar titik (mayoritas 3×3 sel kelas sawah): 0 kering terang · 1 kering gelap · 2 tergenang · 3 hijau muda · 4 hijau
const nadaDi = ([x, y]) => {
  if (!TP) return -1;
  const i0 = Math.floor(x / TP.sel), j0 = Math.floor(y / TP.sel), hit = [0, 0, 0, 0, 0];
  for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) if (i >= 0 && j >= 0 && i < TP.w && j < TP.h && TP.g[j * TP.w + i] === 2) hit[TP.nada[j * TP.w + i]]++;
  const m = hit.indexOf(Math.max(...hit));
  return hit[m] ? m : -1;
};
const kelasDi = ([x, y]) => { if (!TP) return 0; const i = Math.floor(x / TP.sel), j = Math.floor(y / TP.sel); return i < 0 || j < 0 || i >= TP.w || j >= TP.h ? 0 : TP.g[j * TP.w + i]; };
// PNG kecil (RGBA) tanpa pustaka luar
function png(w, h, rgba) {
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const potong = (jenis, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(jenis), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const mentah = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) rgba.copy(mentah, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), potong("IHDR", ihdr), potong("IDAT", zlib.deflateSync(mentah, { level: 9 })), potong("IEND", Buffer.alloc(0))]).toString("base64");
}
// gambar kelas → data URI; warna[c] = [r,g,b,a]
const gambarKelas = (warna) => { const b = Buffer.alloc(TP.w * TP.h * 4); TP.g.forEach((c, i) => warna[c].forEach((v, k) => (b[i * 4 + k] = v))); return `data:image/png;base64,${png(TP.w, TP.h, b)}`; };

const diAir = (p) => !inside(p, daratan) || distLine(p, sungai) < LS / 2 + 12;
const diPasir = (p) => inside(p, pasirSpit) || inside(p, pasirSelatan);
// hutan & sawah mengikuti tutupan lahan dari citra; poligon geografi.json hanya cadangan
const diSawah = (p) => (TP ? kelasDi(p) === 2 : inside(p, sawah) || inside(p, sawahU) || inside(p, lapangan));
const diHutan = (p) => (TP ? kelasDi(p) === 1 : inside(p, hutan));
const diZona = (p) => inside(p, zHome) || inside(p, zUmkm);

// ================================================================ data nyata (OSM + warna atap dari citra)
const luasPoly = (q) => { let a = 0; for (let i = 0; i < q.length; i++) { const [x1, y1] = q[i], [x2, y2] = q[(i + 1) % q.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a) / 2; };
const pusatPoly = (q) => [q.reduce((t, v) => t + v[0], 0) / q.length, q.reduce((t, v) => t + v[1], 0) / q.length];
const OSM_PINTU = [630693845, 630693846]; // Indomaret (timur pintu), rumah kayu
// toko bergaris merah-putih-biru di barat Pintu 1 dihapus atas permintaan pengguna (1 Des 2026), beserta reklame & motornya
const OSM_DIHAPUS = new Set([630693844]);
const bangunanNyata = NY ? NY.bangunan.map((b) => { const q = pts(b.poly); // "hijau" di citra hampir selalu kanopi pohon yang menutupi atap → pakai warna atap umum
  return { osm: b.id, atap: b.atap === "hijau" ? pick(["terakota", "terakota", "genteng", "cokelat"]) : b.atap, luas: b.luas, poly: q, c: pusatPoly(q) }; })
  .filter((b) => b.c[0] > 0 && b.c[1] > 0 && b.c[0] < W && b.c[1] < H && !OSM_DIHAPUS.has(b.osm))
  // tidak ada rumah di atas sungai (Indomaret di simpang Pintu 1 berdiri ±1 m dari tepi air: tetap digambar)
  .filter((b) => OSM_PINTU.includes(b.osm) || !b.poly.some((q) => distLine(q, sungai) < LS / 2 + 3))
  // jalur dari Google Maps tidak boleh tertutup rumah: buang jejak yang menimpa garis tengah jalur
  // (kecuali bangunan khusus di simpang Pintu 1 — Indomaret, minimarket, rumah kayu — yang memang berdiri tepat di tepi jalur)
  .filter((b) => OSM_PINTU.includes(b.osm) || ![jalur, ...(jalur2 ? [jalur2] : [])].some((g) => b.poly.some((q) => distLine(q, g) < 4) || distLine(b.c, g) < 5)) : [];
const LEBAR_JALAN = { primary: 26, secondary: 24, tertiary: 22, unclassified: 16, residential: 14, service: 11, track: 9, footway: 7, path: 7, steps: 7 };
const jalanNyata = NY ? NY.jalan.filter((j) => LEBAR_JALAN[j.kelas]).map((j) => ({ kelas: j.kelas, lebar: LEBAR_JALAN[j.kelas], garis: densify(pts(j.garis), 20) })) : [];
const kaliNyata = NY ? NY.air.filter((a) => a.kelas !== "river" && a !== sungaiOSM?.hulu).map((a) => densify(pts(a.garis), 20)) : [];

// ================================================================ jalan desa
const jalanUtara = runs(densify(offset(sungai, 78), 20), (p) => !diAir(p) && !diPasir(p) && p[0] > 60);
const atasJalur = jalur[0];
const jalanKeUtara = [densify([[atasJalur[0], atasJalur[1]], [atasJalur[0] + 30, atasJalur[1] - 260], [atasJalur[0] - 20, atasJalur[1] - 620], [atasJalur[0] + 10, -10]], 20)];
const jalanBelakangPantai = runs(densify(offset(dalamD, -165), 20), (p) => !diAir(p) && !diHutan(p) && !diSawah(p) && p[1] > dalamD[0][1] + 40);
const jalanDesa = NY ? jalanNyata.map((j) => j.garis) : [...jalanUtara, ...jalanKeUtara, ...jalanBelakangPantai];
const dekatJalan = (p, m) => jalanDesa.some((j) => distLine(p, j) < m) || distLine(p, jalur) < m || (jalur2 && distLine(p, jalur2) < m);

// ================================================================ simbol (defs)
const defs = [S.defsUmum(), S.lainLain()];
// rumah, pohon, kelapa, semak = gambar dari pengguna (tools/ilustrasi/pohon-gambar.mjs); sprite vektor lamanya dihapus.
// Rumah dari jejak OSM digambar oleh PG.rumahGambar; id sprite rumah di bawah hanya untuk mode tanpa data OSM.
defs.push(PG.defsGambar(), PG.polaRumput());
const ids = { rumah: ["r0", "r1", "r2"], rumah2: ["h0"], seng: ["s0"], pondok: ["pondok"], kios: [], pohon: [], kelapa: [], semak: [], orang: [], mobil: [], payung: [] };
defs.push(PG.sprite("r0", "rumah-kecil", 26), PG.sprite("r1", "rumah-gudang", 28), PG.sprite("r2", "rumah-panjang", 24), PG.sprite("h0", "rumah-besar", 30), PG.sprite("s0", "rumah-gudang", 22));
defs.push(`<g id="papanKesehatan"><ellipse cx="1" cy=".6" rx="4" ry="1.2" fill="#152638" opacity=".25"/><rect x="-.6" y="-14" width="1.2" height="14" fill="#7D8792"/><rect x="-6" y="-24" width="12" height="11" rx="1.5" fill="#FFFFFF" stroke="#AEB8C1" stroke-width=".6"/><path d="M-1.3 -22h2.6v3.2h3.2v2.6h-3.2v3.2h-2.6v-3.2h-3.2v-2.6h3.2z" fill="#D9353B"/></g>`); // papan pos kesehatan
defs.push(SP.pondok("pondok"), PG.sprite("warung", "lapak1", 22), PG.sprite("gazebo", "gazebo", 26), SP.tiangReklame("reklame"), SP.spanduk("spanduk"), SP.papan("papan"));
defs.push(SP.papanArah("papanArah"), PG.sprite("ayunan", "ayunan", 16), PG.sprite("batulayar", "batu-layar", 110), SP.gigiHiu("gigihiu")); // pertigaan, ayunan, batu layar, gigi hiu
// mulut goa (ikon khas Goa Langir): gambar dari pengguna bila ada, selain itu gambar vektor sementara
// tebing karst besar (Goa Langir): tiga tebing raksasa di ujung barat pantai & dinding tebing di sisi jalan masuk
(PETA.tebing || []).forEach((t, i) => defs.push(SP.tebingKarst(`tbg${i}`, t.lebar, t.tinggi, i + 1, PETA.warnaTebing)));
if (PETA.karangBokor) defs.push(SP.karangBokor("karangbokor", PETA.karangBokor.lebar, PETA.karangBokor.tinggi));
if (PETA.dindingTebing) { defs.push(SP.gradTebing); for (let i = 0; i < 4; i++) defs.push(SP.tebingKarst(`dtb${i}`, 30 + i * 4, (34 + i * 6) * (PETA.tinggiDinding || 1), 10 + i, PETA.warnaTebing)); }
else if (PETA.tebing) defs.push(SP.gradTebing);
if ((PETA.landmark || []).some((k) => k.jenis === "goa-langir")) defs.push(PG.GAMBAR["goa-langir"] ? PG.sprite("goalangir", "goa-langir", 70) : SP.goaKarang("goalangir"));
S.TENDA.forEach((t, i) => { defs.push(SP.kios(`k${i}`, t, { lebar: i % 2 ? 24 : 28 })); ids.kios.push(`k${i}`); });
S.PAYUNG.forEach((t, i) => { defs.push(SP.payung(`u${i}`, t)); ids.payung.push(`u${i}`); });
// tumbuhan dicatat ukuran gambarnya (unit layar) agar yang tajuknya menutupi jalan/bangunan usaha bisa disingkirkan per arah pandang
const ukuranTumbuhan = {};
const tumbuhan = (id, nama, t) => { const gb = PG.GAMBAR[nama], w = (gb.w * t) / gb.h, turun = (gb.pangkal || 0) * t;
  ukuranTumbuhan[id] = { x0: -gb.dasar * w, x1: (1 - gb.dasar) * w, y0: turun - t, y1: turun }; return PG.sprite(id, nama, t); };
// bukit tebing berhutan (Goa Langir): potongan lereng per kelas tinggi (8 unit), 2 varian, polos & bermuka batu;
// dicatat di ukuranTumbuhan agar potongan yang menutupi jalan/warung pada suatu arah pandang disingkirkan
const TINGGI_BUKIT = [];
if (PETA.bukit) {
  if (!PETA.tebing && !PETA.dindingTebing) defs.push(SP.gradTebing);
  defs.push(SP.defsTebingGambar());
  for (let h = 16; h <= 160; h += 8) TINGGI_BUKIT.push(h);
  for (const h of TINGGI_BUKIT) for (const b of [0, 1, 2]) for (const v of [0, 1, 2]) for (const n of [0, 1, 2]) {
    const id = `bk${b}_${h}_${v}_${n}`; defs.push(SP.bukitHutan(id, 30, h, v, b, n));
    ukuranTumbuhan[id] = { x0: -15, x1: 15, y0: -h - 4, y1: 0 };
  }
}
[0, 1, 2].forEach((i) => [28, 34, 40].forEach((t, j) => { defs.push(tumbuhan(`p${i}_${j}`, PG.POHON[i], t)); ids.pohon.push(`p${i}_${j}`); }));
[40, 36, 44].forEach((t, i) => { defs.push(tumbuhan(`c${i}`, PG.KELAPA[i % 2], t)); ids.kelapa.push(`c${i}`); });
defs.push(SP.pisang("pisang", R), tumbuhan("cemara", "pinus", 42));
["sm0", "sm1", "sm2", "sm3", "sm4"].forEach((id) => ids.semak.push(id));
defs.push(tumbuhan("sm0", "semak-bulat", 13), tumbuhan("sm1", "semak-kotak", 14), tumbuhan("sm2", "semak-bulat", 11), tumbuhan("sm3", "cemara", 18), tumbuhan("sm4", "semak-kotak", 12));
// orang = aktor isometrik dari pengguna (berdiri, bersalaman, membawa papan klip, menunjuk, berjalan), juga versi cermin
PG.ORANG.forEach((nama, i) => [false, true].forEach((c, j) => { const id = `o${i * 2 + j}`; defs.push(PG.sprite(id, nama, 12, c)); ids.orang.push(id); }));
// mobil = gambar isometrik dari pengguna (biru, putih, merah), masing-masing juga versi cermin agar arahnya beragam
["mobil-biru", "mobil-putih", "mobil-merah"].forEach((nama, i) => [false, true].forEach((c, j) => { const id = `m${i * 2 + j}`; defs.push(PG.sprite(id, nama, 13, c)); ids.mobil.push(id); }));
defs.push(PG.sprite("bus", "bus", 20), PG.sprite("bus2", "bus", 20, true));
// kapal nelayan bergambar (Legon Pari): lima gambar, masing-masing juga versi cermin
const idsNelayan = [];
if (PETA.kapalNelayan) for (let i = 1; i <= 5; i++) [false, true].forEach((c, j) => { const id = `nel${i}${j ? "c" : ""}`; defs.push(PG.sprite(id, `nelayan${i}`, i === 1 ? 30 : 26, c)); idsNelayan.push(id); });
if (PETA.batuKarang) defs.push(SP.defsBatuKarang(), SP.mejaKayu("mejakayu"), `<pattern id="pKerikil" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#5E5A55"/><circle cx="4" cy="2.5" r=".6" fill="#ECE6DA"/><circle cx="2.5" cy="4.6" r=".7" fill="#77726B"/><circle cx="5.2" cy="5.2" r=".5" fill="#4A4744"/></pattern>`);
defs.push(SP.motor("motor"), SP.lampu("lampu2"), SP.umbul("umbul"), SP.batu("batu2"), PG.sprite("selancar", "peselancar", 17), PG.sprite("kapal", "kapal-biru", 34), PG.sprite("perahu2", "kapal-kayu", 26), SP.camar("camar"));
// perenang = gambar dari pengguna (5 gaya renang), panjang badan ±18 unit, juga versi cermin
const idsRenang = [];
PG.RENANG.forEach((nama, i) => [false, true].forEach((c, j) => { const id = `renang${i * 2 + j}`; defs.push(PG.sprite(id, nama, (18 * PG.GAMBAR[nama].h) / PG.GAMBAR[nama].w, c)); idsRenang.push(id); }));
const pohonAcak = () => (rnd() < 0.68 ? pick(ids.pohon) : rnd() < 0.7 ? pick(ids.kelapa) : "pisang");

// pola (pattern) alam
defs.push(`
  <linearGradient id="gLaut" x1="0" y1="1" x2=".8" y2="0"><stop offset="0" stop-color="#1F5F9B"/><stop offset=".5" stop-color="#3A82C2"/><stop offset="1" stop-color="#5FA3D6"/></linearGradient>
  <pattern id="pOmbak" width="120" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
    <path d="M6 23q14 -10 28 0t28 0" stroke="#fff" stroke-opacity=".22" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M66 8q10 -6 20 0" stroke="#fff" stroke-opacity=".14" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  </pattern>
  <pattern id="pKilau" width="260" height="200" patternUnits="userSpaceOnUse">
    ${Array.from({ length: 14 }, () => { const x = rr(0, 260), y = rr(0, 200); return `<path d="M${f1(x)} ${f1(y)}c${f1(rr(10, 25))} ${f1(rr(-8, 8))} ${f1(rr(25, 45))} ${f1(rr(-8, 8))} ${f1(rr(40, 70))} ${f1(rr(-4, 4))}" stroke="#fff" stroke-opacity=".08" stroke-width="${f1(rr(1.5, 3))}" fill="none" stroke-linecap="round"/>`; }).join("")}
  </pattern>
  <pattern id="pPasir" width="26" height="26" patternUnits="userSpaceOnUse">
    <circle cx="4" cy="6" r="1.2" fill="#C9AC78" opacity=".5"/><circle cx="17" cy="18" r="1" fill="#C9AC78" opacity=".4"/><circle cx="20" cy="5" r=".8" fill="#fff" opacity=".7"/><circle cx="9" cy="20" r=".7" fill="#fff" opacity=".6"/>
  </pattern>
  <pattern id="pRiak" width="60" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
    <path d="M0 8q15 -5 30 0t30 0" stroke="#D9BF8C" stroke-opacity=".35" stroke-width="1.2" fill="none"/>
  </pattern>
  <pattern id="pPaving" width="12" height="8" patternUnits="userSpaceOnUse">
    <rect width="12" height="8" fill="#F5BFA6"/><path d="M0 0H12M0 4H12M6 0V4M0 4V8M12 4V8" stroke="#E4A184" stroke-width=".7"/>
  </pattern>
  <pattern id="pPolosSawah" width="40" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><path d="M0 0H40M0 0V26" stroke="#FFFFFF" stroke-width="2" opacity=".8"/></pattern>
  <pattern id="pPolosHutan" width="34" height="30" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="7" fill="#BFD9A2"/><circle cx="26" cy="22" r="8" fill="#BFD9A2"/></pattern>
  <pattern id="pSwMuda" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".75" fill="#3F8A4A" opacity=".75"/></pattern>
  <pattern id="pSwTumbuh" width="4" height="3.4" patternUnits="userSpaceOnUse"><path d="M0 1.7H4" stroke="#5E9A3C" stroke-width="1.3" opacity=".55"/></pattern>
  <pattern id="pSwMatang" width="4" height="3.4" patternUnits="userSpaceOnUse"><path d="M0 1.7H4" stroke="#B5A43A" stroke-width="1.3" opacity=".55"/></pattern>
  <pattern id="pSwPanen" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M1 2l1 -1.4M3.5 3.2l.8 -1.2" stroke="#8C6E3E" stroke-width=".7" opacity=".7"/></pattern>
  <pattern id="pSwAir" width="30" height="20" patternUnits="userSpaceOnUse"><path d="M3 6h10M16 15h9" stroke="#fff" stroke-width="1.2" opacity=".55" stroke-linecap="round"/></pattern>
`);

// ================================================================ lapisan
const L = [];
const clip = (id, dd) => (L.push(`<clipPath id="${id}"><path d="${dd}"/></clipPath>`), `url(#${id})`);

// 1. laut
L.push(`<rect width="${f1(W)}" height="${f1(H)}" fill="url(#gLaut)"/>`);
L.push(`<path d="${smooth(garisPantai)}" stroke="#7CC0E6" stroke-width="520" fill="none" opacity=".55" filter="url(#b20)"/>`);
L.push(`<path d="${smooth(garisPantai)}" stroke="#9AD3EE" stroke-width="210" fill="none" opacity=".7" filter="url(#b20)"/>`);
L.push(`<path d="${smooth(offset(garisPantai, 40))}" stroke="#B9E3F2" stroke-width="70" fill="none" opacity=".7" filter="url(#b8)"/>`);
L.push(`<rect width="${f1(W)}" height="${f1(H)}" fill="url(#pKilau)"/><rect width="${f1(W)}" height="${f1(H)}" fill="url(#pOmbak)"/>`);
// garis ombak memecah
for (const [dd, sw, op, dash] of [[210, 3, 0.28, "70 60"], [150, 3.5, 0.38, "90 45"], [100, 4.5, 0.5, "120 30"], [62, 5.5, 0.7, "160 22"], [34, 6.5, 0.85, ""]])
  L.push(`<path d="${smooth(offset(garisPantai, dd))}" stroke="#fff" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity="${op}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`);
// buih renda
let renda = "";
for (const [x, y] of along(offset(garisPantai, 18), 7)) renda += `<circle cx="${f1(x + rr(-3, 3))}" cy="${f1(y + rr(-3, 3))}" r="${f1(rr(2, 5))}"/>`;
L.push(`<g fill="#fff" opacity=".8">${renda}</g>`);
// hamparan batu karang yang tampak saat surut (Tanjung Layar): batu datar cokelat-abu berlumut di air dangkal, genangan
// terang di sela-selanya; pengunjung bisa turun ke karang saat surut
for (const kar of PETA.karang || []) {
  const poly = pts(kar), Rk = S.makeRng(77);
  let batu = "", lumut = "", genang = "";
  const kepadatan = noise(60, 31); // karang berkelompok: bercak padat & celah air
  for (const [x, y] of poisson(poly, 13, (q) => kepadatan(q) > 0.42)) {
    const r = Rk.rr(3, 7.5), r2 = r * Rk.rr(0.55, 0.8), a = Rk.rr(0, 180);
    batu += `<ellipse cx="${f1(x + 1.5)}" cy="${f1(y + 1.2)}" rx="${f1(r)}" ry="${f1(r2)}" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="#5E5446" opacity=".45"/>`;
    batu += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r2)}" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="${Rk.pick(["#9A8B76", "#A99A83", "#8E806C", "#B3A58F"])}"/>`;
    if (Rk.rnd() < 0.45) lumut += `<ellipse cx="${f1(x - r * 0.2)}" cy="${f1(y - r2 * 0.2)}" rx="${f1(r * 0.55)}" ry="${f1(r2 * 0.5)}" fill="#7E9A57" opacity=".7"/>`;
    if (Rk.rnd() < 0.25) genang += `<ellipse cx="${f1(x + r)}" cy="${f1(y - r2)}" rx="${f1(r * 0.5)}" ry="${f1(r2 * 0.35)}" fill="#D6EEF7" opacity=".8"/>`;
  }
  L.push(`<g clip-path="url(#cKarang${f1(poly[0][0])})"><clipPath id="cKarang${f1(poly[0][0])}"><path d="${smooth(poly, true)}"/></clipPath>${batu}${lumut}${genang}</g>`);
}

// 2. daratan + variasi warna
const daratD = dz(daratan);
const cDarat = clip("cDarat", daratD);
L.push(`<path d="${daratD}" fill="url(#pRumputGambar)"/>`); // rumput bergambar
let bercak = "";
for (let i = 0; i < 260; i++) bercak += `<ellipse cx="${f1(rr(0, W))}" cy="${f1(rr(0, H))}" rx="${f1(rr(60, 220))}" ry="${f1(rr(40, 150))}" fill="${pick(["#CDE5A4", "#B2D488", "#D6E9B0", "#A9CF80"])}" opacity=".22"/>`; // variasi warna tipis di atas rumput
L.push(`<g clip-path="${cDarat}" filter="url(#b20)">${bercak}</g>`);

// 3. tutupan lahan (dasar): warna tanah per kelas dari citra, diperhalus saat diperbesar
if (TP) {
  L.push(`<image href="${gambarKelas([[191, 221, 150, 0], [84, 146, 84, 255], [211, 221, 152, 255], [218, 212, 182, 200]])}" x="0" y="0" width="${f1(W)}" height="${f1(H)}" preserveAspectRatio="none" clip-path="${cDarat}" filter="url(#b4)"/>`);
} else L.push(`<path d="${smooth(hutan, true)}" fill="#3F7F4C" filter="url(#b8)"/>`);

// 4. sawah
const terangkan = (c, k) => "#" + [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16); return Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))).toString(16).padStart(2, "0"); }).join("");
const nSw = noise(190, 5);
function sawahPetak(poly, ang, cw, ch) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const Rr = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + cw * 2;
  const a = (ang * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const ni = Math.ceil((2 * Rr) / cw), nj = Math.ceil((2 * Rr) / ch);
  const lengkung = noise(600, 31);
  // simpul kisi: melengkung halus (mengikuti kontur) + sedikit acak
  const V = [];
  for (let i = 0; i <= ni; i++) {
    V[i] = [];
    for (let j = 0; j <= nj; j++) {
      const x0 = -Rr + i * cw, y0 = -Rr + j * ch;
      const wx = cx + x0 * ca - y0 * sa, wy = cy + x0 * sa + y0 * ca;
      const warp = (lengkung([wx, wy]) - 0.5) * ch * (TP ? 0.6 : 2.2); // petak di citra hampir persegi
      V[i][j] = [x0 + rr(-cw * 0.1, cw * 0.1), y0 + warp + rr(-ch * 0.08, ch * 0.08)];
    }
  }
  let s = "", kanal = "";
  for (let i = 0; i < ni; i++) {
    for (let j = 0; j < nj; j++) {
      // kadang dua petak digabung agar ukurannya beragam
      const lebar = i < ni - 1 && rnd() < 0.3 ? 2 : 1;
      const q = [V[i][j], V[i + lebar][j], V[i + lebar][j + 1], V[i][j + 1]];
      const mx = q.reduce((t, v) => t + v[0], 0) / 4, my = q.reduce((t, v) => t + v[1], 0) / 4;
      const wx = cx + mx * ca - my * sa, wy = cy + mx * sa + my * ca;
      if (!inside([wx, wy], poly) && Math.min(...poly.map((pp) => Math.hypot(pp[0] - wx, pp[1] - wy))) > cw * 2) { if (lebar === 2) i; continue; }
      const inset = q.map(([x, y]) => [mx + (x - mx) * 0.9, my + (y - my) * 0.9]);
      const n = nSw([wx, wy]) + rr(-0.07, 0.07);
      // dominan hijau (padi tumbuh), sesekali baru tanam / menguning / panen
      // warna petak = nada sawah di citra pada titik itu; tanpa data citra: campuran musim acak
      const nd = nadaDi([wx, wy]);
      const [fill, pat] = nd >= 0 ? [["#D3C7A2", "pSwPanen"], ["#BBAB86", "pSwPanen"], ["#B0AA94", "pSwPanen"], ["#B3D07A", "pSwTumbuh"], ["#8CC559", "pSwTumbuh"]][nd].map((v, k) => (k === 0 ? terangkan(v, rr(-0.04, 0.04)) : v))
        : n < 0.3 ? ["#CDB884", "pSwPanen"] : n < 0.4 ? ["#BFAE86", "pSwPanen"] : n < 0.5 ? ["#9FD0BE", "pSwMuda"] : n < 0.72 ? ["#8CC559", "pSwTumbuh"] : n < 0.88 ? ["#A9D46A", "pSwTumbuh"] : ["#D3D069", "pSwMatang"];
      const rot = rr(-12, 12), dd = TP ? dz(inset) : smooth(inset, true);
      s += `<path d="${dd}" fill="${fill}"/><g transform="rotate(${f1(rot)} ${f1(mx)} ${f1(my)})"><path d="${dd}" fill="url(#${pat})" transform="rotate(${f1(-rot)} ${f1(mx)} ${f1(my)})"/></g>`;
      if (pat === "pSwMuda" && rnd() < 0.6) s += `<path d="${dd}" fill="url(#pSwAir)"/>`;
      s += `<path d="${dd}" fill="none" stroke="#EDE6CB" stroke-opacity=".75" stroke-width="1.3"/>`; // pematang terang tipis seperti di citra
      if (lebar === 2) i += 0; // simpul dipakai bersama; petak berikutnya tetap jalan
    }
    if (rnd() < 0.07) kanal += `<path d="${smooth(V[i].map(([x, y]) => [x - 2, y]))}" stroke="#7FB8D8" stroke-width="3.2" fill="none"/>`;
  }
  const id = "cs" + Math.floor(rnd() * 1e6);
  return `<clipPath id="${id}"><path d="${smooth(poly, true)}"/></clipPath><g clip-path="url(#${id})"><path d="${dz(poly)}" fill="url(#pRumputGambar)"/><g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${ang})">${s}${kanal}</g></g>`;
}
if (TP) { // petak sawah hanya di sel "sawah/ladang" hasil citra (masker)
  L.push(`<mask id="mSawah" maskUnits="userSpaceOnUse" x="0" y="0" width="${f1(W)}" height="${f1(H)}"><image href="${gambarKelas([[0, 0, 0, 255], [0, 0, 0, 255], [255, 255, 255, 255], [0, 0, 0, 255]])}" x="0" y="0" width="${f1(W)}" height="${f1(H)}" preserveAspectRatio="none"/></mask>`);
  L.push(`<g mask="url(#mSawah)" clip-path="${cDarat}">${sawahPetak(rect, -8, 64, 40)}</g>`);
} else {
  L.push(sawahPetak(sawah, -8, 70, 44));
  L.push(sawahPetak(sawahU, 6, 64, 40));
  L.push(sawahPetak(lapangan, -4, 52, 32));
}

// 5. dasar zona (dibatasi daratan, di bawah pasir). Kawasan UMKM tidak diberi warna khusus: tanahnya mengikuti citra.
L.push(`<g clip-path="${cDarat}">
  <path d="${smooth(zHome, true)}" fill="url(#pRumputGambar)"/>
</g>`);

// 6. pasir & pantai
for (const poly of [pasirSpit, pasirSelatan]) {
  L.push(`<path d="${dz(poly)}" fill="#F1DDB4"/>`);
  L.push(`<path d="${dz(poly)}" fill="url(#pRiak)"/><path d="${dz(poly)}" fill="url(#pPasir)"/>`);
}
const cPasir = clip("cPasir", dz(pasirSpit) + dz(pasirSelatan));
L.push(`<g clip-path="${cPasir}"><path d="${smooth(garisPantai)}" stroke="#D9BC86" stroke-width="46" fill="none" filter="url(#b8)"/>
  <path d="${smooth(offset(dalamD, -6))}" stroke="#E8D3A6" stroke-width="18" fill="none" filter="url(#b8)" opacity=".7"/></g>`);
L.push(`<path d="${smooth(offset(garisPantai, 6))}" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".95"/>`);
L.push(`<path d="${smooth(offset(garisPantai, 11))}" stroke="#E9F6FB" stroke-width="5" fill="none" opacity=".7" stroke-dasharray="30 12"/>`);

// 7. sungai
const muara = sungaiAsli.at(-1);
L.push(`<ellipse cx="${f1(muara[0] - 40)}" cy="${f1(muara[1] + 40)}" rx="150" ry="90" fill="#A9D9E8" opacity=".55" filter="url(#b20)"/>`);
L.push(`<g clip-path="${cDarat}">`);
L.push(`<path d="${smooth(sungai)}" stroke="#A08A5E" stroke-width="${LS + 22}" fill="none" stroke-linecap="round" opacity=".6" filter="url(#b4)"/>`);
L.push(`<path d="${smooth(sungai)}" stroke="#3F8088" stroke-width="${LS + 6}" fill="none" stroke-linecap="round"/>`);
L.push(`<path d="${smooth(sungai)}" stroke="#5A9C9C" stroke-width="${LS - 6}" fill="none" stroke-linecap="round"/>`);
L.push(`<path d="${smooth(sungai)}" stroke="#7DB5AE" stroke-width="${LS * 0.35}" fill="none" stroke-linecap="round" opacity=".6"/>`);
L.push(`<path d="${smooth(offset(sungai, -9))}" stroke="#fff" stroke-width="1.8" fill="none" opacity=".5" stroke-dasharray="30 34"/>`);
L.push(`<path d="${smooth(offset(sungai, 11))}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".4" stroke-dasharray="18 46"/>`);
L.push(`</g>`);
let gelagah = "";
for (const side of [1, -1]) for (const [x, y] of along(offset(sungai, side * (LS / 2 + 4)), 9)) if (rnd() < 0.7 && !diPasir([x, y]) && inside([x, y], daratan))
  gelagah += `<path d="M${f1(x)} ${f1(y)}l${f1(rr(-2, 2))} ${f1(rr(-5, -2))}M${f1(x + 2)} ${f1(y)}l${f1(rr(-1, 3))} ${f1(rr(-6, -3))}"/>`;
L.push(`<g stroke="#5E9A4A" stroke-width="1.2" stroke-linecap="round" opacity=".85">${gelagah}</g>`);

// lahan tanah/kerikil (Karang Bokor: pelataran parkir tanah bertambal kerikil, tanah gundul di ujung tanjung; foto pengguna)
for (const lh of PETA.lahanTanah || []) {
  const dd = smooth(pts(lh.poly), true);
  L.push(`<path d="${dd}" fill="${lh.warna || "#C4A27A"}" opacity="${lh.opacity ?? 1}"/>`);
  if (lh.kerikil) L.push(`<path d="${dd}" fill="url(#pKerikil)" opacity=".8"/>`);
}
// bayang undakan tebing darat di dataran rendah (Karang Bokor) + bibir rumput terang di dataran atas
for (const gb of (PETA.bayangTebing || []).map(pts)) {
  L.push(`<path d="${smooth(gb)}" stroke="#16301A" stroke-width="30" fill="none" stroke-linecap="round" opacity=".42" filter="url(#b4)"/>`);
  L.push(`<path d="${smooth(offset(gb, -9))}" stroke="#C7E48A" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/>`);
}
// 8. jalan desa & jalur utama
for (const k of kaliNyata) {
  L.push(`<path d="${smooth(k)}" stroke="#4E8EC2" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round" clip-path="${cDarat}"/>`);
  L.push(`<path d="${smooth(k)}" stroke="#7DB8E2" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" clip-path="${cDarat}"/>`);
}
const daftarJalan0 = NY ? [...jalanNyata].sort((a, b) => a.lebar - b.lebar) : jalanDesa.map((g) => ({ kelas: "residential", lebar: 14, garis: g }));
// Goa Langir (pengguna, 8 Des 2026): di pasir pantai tidak ada jalan — ruas jalan OSM yang berada di pasir dipotong
const pasirPoly = [...laut, ...[...dalam].reverse()];
const daftarJalan = !PETA.tanpaJalanDiPasir ? daftarJalan0 : daftarJalan0.flatMap((j) => {
  const ruas = []; let kini = [];
  for (const q of densify(j.garis, 4)) { if (inside(q, pasirPoly)) { if (kini.length > 1) ruas.push(kini); kini = []; } else kini.push(q); }
  if (kini.length > 1) ruas.push(kini);
  // jalan setapak/track OSM di kawasan pantai (barat ujung jalan beton) juga dibuang: di sana sudah pasir
  const ujung = jalurAspal[jalurAspal.length - 1], setapak = /^(track|path|footway)$/.test(j.kelas);
  return ruas.filter((g) => !(setapak && g.every((q) => q[0] < ujung[0] + 10))).map((g) => ({ ...j, garis: g }));
});
// Jalan digambar BERLAPIS untuk semua ruas sekaligus (bayangan → tepi putih → isi → marka), sehingga di simpang
// isi jalan menyatu tanpa garis tepi yang memotong. Jalur ke pantai dari koordinat Google Maps diberi warna sendiri
// dengan gaya yang sama dengan jalan lain (jalur 1 Pintu 1 khusus motor, jalur 2 Pintu 2 mobil & motor bermarka).
const ruasJalan = [
  ...daftarJalan.map((j) => ({ g: j.garis, lebar: j.lebar, isi: j.kelas === "track" || j.kelas === "path" || j.kelas === "footway" ? "#E8DCC0" : j.lebar >= 20 ? "#C3C8CE" : "#CDD1D5", marka: j.lebar >= 20 })),
  // jalur ke pantai bergaya sama dengan jalan lain (abu-abu, bertepi putih), sedikit lebih lebar agar terbaca
  ...(jalur2 ? [{ g: jalur2, lebar: 26, isi: "#C3C8CE", marka: true, jalur: true }] : []),
  { g: jalurAspal, lebar: 20, isi: "#CDD1D5", jalur: true },
  // jalan tanah (Karang Bokor: dari pertigaan ke parkiran & ujung tanjung, foto pengguna) = cokelat tanah bertepi gelap
  ...jalurCabang.map(({ g, tanah }) => ({ g, lebar: 16, isi: tanah ? "#C9A67A" : "#CDD1D5", tepi: tanah ? "#AE8B5E" : null, jalur: true })),
];
const jalanD = (r) => smooth(r.g);
L.push(`<g opacity=".16" filter="url(#b4)" transform="translate(3 4)">${ruasJalan.map((r) => `<path d="${jalanD(r)}" stroke="#152638" stroke-width="${r.lebar + 2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</g>`);
L.push(`<g>${ruasJalan.map((r) => `<path d="${jalanD(r)}" stroke="${r.tepi || "#FFFFFF"}" stroke-width="${r.lebar}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</g>`);
L.push(`<g>${ruasJalan.filter((r) => !r.jalur).map((r) => `<path d="${jalanD(r)}" stroke="${r.isi}" stroke-width="${r.lebar - 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</g>`);
// jalur ke pantai di atas jalan desa (warna sama, digambar terakhir agar simpangnya menyatu)
for (const r of ruasJalan.filter((x) => x.jalur)) {
  if (r.tepiDalam) L.push(`<path d="${jalanD(r)}" stroke="${r.tepiDalam}" stroke-width="${r.lebar - 4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  L.push(`<path d="${jalanD(r)}" stroke="${r.isi}" stroke-width="${r.lebar - (r.tepiDalam ? 7 : 5)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
}
L.push(`<g>${ruasJalan.filter((r) => r.marka).map((r) => `<path d="${jalanD(r)}" stroke="#FFFFFF" stroke-width="1.4" fill="none" stroke-dasharray="10 12" stroke-linecap="round" opacity=".9"/>`).join("")}</g>`);

// hamparan karang & genangan air laut di bawah jembatan kayu (foto pengguna: jembatan melintas di atas karang pasang-surut)
for (const j of JEMBATAN_KAYU.filter((x) => x.karang)) {
  const dd = smooth(j.g);
  L.push(`<path d="${dd}" stroke="#7D7466" stroke-width="36" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  L.push(`<path d="${dd}" stroke="#9A917F" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 4 9 3"/>`);
  L.push(`<path d="${dd}" stroke="#3F86A8" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="16 7 9 11" opacity=".85"/>`);
  L.push(`<path d="${dd}" stroke="#8ECBE0" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="7 16 4 23" opacity=".7"/>`);
}

// parkir mobil (survei: Parkir Mobil 1 & 2 di jalur Pintu 2, dekat lapangan): pelataran berpaving searah jalur 2
const sudutDekatJalur2 = (p) => { if (!jalur2) return 0; let m = Infinity, k = 1; for (let i = 1; i < jalur2.length; i++) { const dd = distSeg(p, jalur2[i - 1], jalur2[i]); if (dd < m) { m = dd; k = i; } } return Math.atan2(jalur2[k][1] - jalur2[k - 1][1], jalur2[k][0] - jalur2[k - 1][0]); };
const daftarParkir = ["parkir-wisata", "parkir-mobil-2", "parkir-mobil-wisata-legon-pari"].map((id) => PETA.titik.find((t) => t.id === id)).filter(Boolean).map((t) => { const p = P([t.lat, t.lng]); return { p, sudut: sudutDekatJalur2(p) }; });
const parkir = daftarParkir[0]?.p || null, sudutParkir = daftarParkir[0]?.sudut || 0;
for (const { p, sudut } of daftarParkir)
  L.push(`<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1((sudut * 180) / Math.PI)})">
    <rect x="-34" y="-20" width="68" height="40" rx="4" fill="#FFFFFF"/><rect x="-31" y="-17" width="62" height="34" rx="3" fill="#D9D1BC"/>
    ${[-24, -12, 0, 12, 24].map((x) => `<path d="M${x} -17V-4M${x} 4V17" stroke="#FFFFFF" stroke-width="1.2" opacity=".85"/>`).join("")}
  </g>`);
// 9. jembatan busur baja biru (foto survei) pada ruas jalur yang melintasi sungai
// warnaJembatan [terang, gelap]: Legon Pari = merah agar Jembatan Cisawarna (batas mobil) mudah dikenali
const WARNA_JEMBATAN = PETA.warnaJembatan || ["#2E78C7", "#1B4F8A"];
const jembatan = PETA.jembatan ? { a: P(PETA.jembatan[0]), b: P(PETA.jembatan[1]) } : (() => {
  for (let i = 1; i < jalur.length; i++) {
    const a = jalur[i - 1], b = jalur[i];
    for (let t = 0; t <= 1; t += 0.02) if (distLine([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], sungai) < 3) return { a, b };
  }
  return null;
})();
if (jembatan) {
  const { a, b } = jembatan, ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, pj = Math.hypot(b[0] - a[0], b[1] - a[1]);
  L.push(`<g transform="translate(${f1(a[0])} ${f1(a[1])}) rotate(${f1(ang)})">
    <rect x="-4" y="-11" width="${f1(pj + 8)}" height="22" transform="translate(4 7)" fill="#0E2A46" opacity=".3" filter="url(#b4)"/>
    <rect x="-4" y="-11" width="${f1(pj + 8)}" height="22" fill="#8F969D"/>
    <rect x="-4" y="-8" width="${f1(pj + 8)}" height="16" fill="#AEB4BA"/>
    <path d="M-4 0H${f1(pj + 4)}" stroke="#fff" stroke-width="1" stroke-dasharray="6 6" opacity=".8"/>
    <path d="M-4 -10.5H${f1(pj + 4)}M-4 10.5H${f1(pj + 4)}" stroke="${WARNA_JEMBATAN[0]}" stroke-width="1.6"/>
  </g>`);
}

// 9b. jembatan beton kecil di setiap jalan OSM lain yang melintasi sungai (ada di citra)
function silang(A, Bg) {
  const out = [];
  for (let i = 1; i < A.length; i++) for (let j = 1; j < Bg.length; j++) {
    const [p, q, r, t] = [A[i - 1], A[i], Bg[j - 1], Bg[j]];
    const dd = (q[0] - p[0]) * (t[1] - r[1]) - (q[1] - p[1]) * (t[0] - r[0]);
    if (!dd) continue;
    const u = ((r[0] - p[0]) * (t[1] - r[1]) - (r[1] - p[1]) * (t[0] - r[0])) / dd, v = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / dd;
    if (u >= 0 && u <= 1 && v >= 0 && v <= 1) out.push({ p: [p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])], ang: Math.atan2(q[1] - p[1], q[0] - p[0]) });
  }
  return out;
}
const jembatanKecil = [];
for (const j of jalanNyata) for (const x of silang(j.garis, sungai)) {
  if (jembatan && Math.hypot(x.p[0] - (jembatan.a[0] + jembatan.b[0]) / 2, x.p[1] - (jembatan.a[1] + jembatan.b[1]) / 2) < 60) continue;
  const pj = LS + 14, ca = Math.cos(x.ang), sa = Math.sin(x.ang);
  const a = [x.p[0] - (ca * pj) / 2, x.p[1] - (sa * pj) / 2], b = [x.p[0] + (ca * pj) / 2, x.p[1] + (sa * pj) / 2], lb = j.lebar + 4;
  jembatanKecil.push({ a, b, lebar: lb });
  L.push(`<g transform="translate(${f1(a[0])} ${f1(a[1])}) rotate(${f1((x.ang * 180) / Math.PI)})">
    <rect x="0" y="${-lb / 2 - 1}" width="${f1(pj)}" height="${lb + 2}" transform="translate(4 6)" fill="#0E2A46" opacity=".28" filter="url(#b4)"/>
    <rect x="0" y="${-lb / 2 - 1}" width="${f1(pj)}" height="${lb + 2}" fill="#9AA1A8"/><rect x="0" y="${-lb / 2 + 1.5}" width="${f1(pj)}" height="${lb - 3}" fill="#C4C9CE"/></g>`);
}

// ================================================================ objek berdiri (sprite 2.5D)
// Setiap objek disimpan sebagai {x, y, id, s}; saat menulis tiap arah pandang, objek diputar
// agar tegak di layar lalu diurutkan dari belakang ke depan.
const sprite = [], halaman = [];
const tambah = (p, id, s = 1) => sprite.push({ x: p[0], y: p[1], id, s });
const bebas = (p) => !diAir(p) && !diPasir(p) && !dekatJalan(p, 16);
const luarZona = (p) => !diZona(p) && !diSawah(p) && !diHutan(p);
const nDesa = noise(520, 77);
const rumahAcak = () => (rnd() < 0.72 ? pick(ids.rumah) : rnd() < 0.5 ? pick(ids.seng) : pick(ids.rumah2));
const terpakai = [];
const kosong = (p, r) => terpakai.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > r);
const halamanDi = (p, rx, ry, c = "#E3D9B5", op = 0.55) => halaman.push(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${op}"/>`);

const daftarGedung = [];
// bangunan di simpang pintu masuk (id OSM) → jenis khusus sesuai foto survei
// 630693845 = Indomaret Sawarna (Google Maps -6.97994, 106.31031): di TIMUR jalan masuk Pintu 1, sehingga pada tampilan bawaan
// (225°) Indomaret di kiri pintu masuk dan pintu masuk di kanan Indomaret.
const PINTU_KHUSUS = { 630693845: "minimarket1", 630693846: "rumahKayu" }; // atap terang di ujung utara jembatan
if (NY) {
  // setiap bangunan OSM digambar di jejak aslinya: tapak + objek 2.5D dengan warna atap dari citra
  const jejak = [];
  for (const bg of bangunanNyata) {
    const luasU = luasPoly(bg.poly);
    jejak.push(`<path d="${dz(bg.poly)}" fill="#CDBE9C" opacity=".55"/>`);
    terpakai.push(bg.c);
    // jenis bangunan → diekstrusi isometrik dari jejak aslinya (tools/ilustrasi/isometrik.mjs)
    let jenis;
    if (PINTU_KHUSUS[bg.osm]) jenis = PINTU_KHUSUS[bg.osm];
    else if (inside(bg.c, zUmkm)) jenis = bg.luas < 45 ? "kios" : bg.luas < 110 ? "warung" : "rumah";
    else if (inside(bg.c, zHome)) jenis = bg.luas > 70 ? "rumah2" : "rumah";
    else jenis = bg.atap === "seng" ? "seng" : bg.luas > 150 ? "rumah2" : "rumah";
    daftarGedung.push({ id: daftarGedung.length, osm: bg.osm, poly: bg.poly, c: bg.c, jenis, atap: bg.atap });
    void luasU;
  }
  // jalan rapi: bangunan tidak menimpa jalan mana pun. Bangunan biasa yang terlalu dekat digeser tegak lurus menjauhi
  // jalan (jalur ke pantai diberi ruang lebih lega, ±5 m); yang tepat menutupi jalan (perlu geser > 14 m) dihapus.
  // Bangunan khusus simpang Pintu 1 tetap di tempat.
  const ruangJalan = ruasJalan.map((r) => [r.g, r.lebar / 2 + (r.jalur ? 9 : 3)]);
  let digeser = 0, dihapus = 0;
  for (let gi = daftarGedung.length - 1; gi >= 0; gi--) {
    const g = daftarGedung[gi];
    if (PINTU_KHUSUS[g.osm]) continue;
    let total = 0;
    for (let ulang = 0; ulang < 4; ulang++) {
      let gerak = false;
      for (const [J, jarak] of ruangJalan) {
        const dmin = Math.min(...g.poly.map((q) => distLine(q, J)), distLine(g.c, J));
        if (dmin >= jarak - 0.5) continue;
        let m = Infinity, dekat = J[0];
        for (let i = 1; i < J.length; i++) { const [ax, ay] = J[i - 1], [bx, by] = J[i], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((g.c[0] - ax) * dx + (g.c[1] - ay) * dy) / l)), q = [ax + dx * t, ay + dy * t], dd = Math.hypot(q[0] - g.c[0], q[1] - g.c[1]);
          if (dd < m) { m = dd; dekat = q; } }
        const nx = (g.c[0] - dekat[0]) / (m || 1), ny = (g.c[1] - dekat[1]) / (m || 1), geser = jarak - dmin;
        g.poly = g.poly.map(([x, y]) => [x + nx * geser, y + ny * geser]); g.c = [g.c[0] + nx * geser, g.c[1] + ny * geser];
        total += geser; gerak = true;
      }
      if (!gerak) break;
    }
    if (total > 26) { daftarGedung.splice(gi, 1); dihapus++; } else if (total > 0) digeser++;
  }
  console.log(`jalan rapi: ${digeser} bangunan digeser, ${dihapus} bangunan di atas jalan dihapus`);

  // tapak bangunan digambar SETELAH digeser (tidak ada tapak lama yang tertinggal)
  void jejak;
  // rumah bergambar tidak diberi tapak: gambarnya berdiri tegak di semua arah pandang, tapak OSM yang miring
  // akan menyembul di sampingnya (tampak berantakan saat peta diputar). Bayangannya digambar PG.rumahGambar.
  halaman.push(...daftarGedung.filter((g) => !["rumah", "rumah2", "seng"].includes(g.jenis)).map((g) => `<path d="${dz(g.poly)}" fill="#CDBE9C" opacity=".55"/>`));
  // pekarangan: semak & pohon di sela rumah
  for (const p of poisson(rect, 26, (p) => bebas(p) && !diSawah(p) && !diHutan(p) && kosong(p, 16) && terpakai.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 60)))
    if (rnd() < 0.45) tambah(p, rnd() < 0.7 ? pohonAcak() : pick(ids.semak), rr(0.8, 1.15));
} else {
// rumah berderet di tepi jalan desa
for (const j of jalanDesa) {
  for (const [x, y, ang] of along(j, 44, rr(0, 20))) {
    for (const side of [1, -1]) {
      const a = (ang * Math.PI) / 180, nx = -Math.sin(a), ny = Math.cos(a), off = side * rr(30, 36);
      const p = [x + nx * off, y + ny * off];
      if (!bebas(p) || !luarZona(p) || !kosong(p, 36) || nDesa(p) < (inside(p, batas) ? 0.55 : 0.32)) continue;
      terpakai.push(p); halamanDi(p, 26, 22); tambah(p, rumahAcak());
      if (rnd() < 0.35) { const q = [p[0] + rr(-20, 20), p[1] + rr(10, 20)]; if (bebas(q)) tambah(q, pick(ids.semak)); }
    }
  }
}
// rumah berkelompok & kebun di luar jalan
for (const p of poisson(rect, 40, (p) => bebas(p) && luarZona(p) && distLine(p, garisPantai) > 40)) {
  const n = nDesa(p) + Math.max(0, 1 - distLine(p, sungai) / 500) * 0.25;
  if (n > (inside(p, batas) ? 0.93 : 0.78) && kosong(p, 38)) { terpakai.push(p); halamanDi(p, 24, 20); tambah(p, rumahAcak()); }
  else if (n > 0.4 && rnd() < 0.55 && kosong(p, 16)) tambah(p, pohonAcak(), rr(0.85, 1.2));
}

// zona homestay: rumah 2 lantai berbalkon, pondok kayu, taman bunga
for (const p of poisson(zHome, 56, (p) => bebas(p) && distLine(p, zHome.concat([zHome[0]])) > 22 && kosong(p, 44))) {
  terpakai.push(p); halamanDi(p, 32, 26, "#EAF6DF", 0.85);
  const r = rnd();
  tambah(p, r < 0.6 ? pick(ids.rumah2) : r < 0.82 ? "pondok" : pick(ids.rumah));
  for (let i = 0; i < 3; i++) {
    const q = [p[0] + rr(-34, 34), p[1] + rr(14, 30)];
    if (bebas(q) && inside(q, zHome)) tambah(q, pick(ids.semak), rr(0.8, 1.15));
  }
}
for (const p of poisson(zHome, 30, (p) => bebas(p) && kosong(p, 24)).filter(() => rnd() < 0.42)) tambah(p, rnd() < 0.55 ? pick(ids.pohon) : pick(ids.kelapa), rr(0.8, 1.1));

}
// jalur utama: lampu, umbul-umbul, pejalan kaki, gapura di pintu masuk
const jalurD = densify(jalurAspal, 10);
for (const [g, jarakLampu] of [[jalurD, 11], ...(jalur2 ? [[densify(jalur2, 10), 16]] : [])])
  for (const [x, y, ang] of along(g, 48, 24)) {
    const a = (ang * Math.PI) / 180, nx = -Math.sin(a), ny = Math.cos(a), sisi = Math.round(x + y) % 2 ? 1 : -1;
    tambah([x + nx * jarakLampu * sisi, y + ny * jarakLampu * sisi], "lampu2");
    if (rnd() < 0.4) tambah([x + rr(-4, 4), y + rr(-4, 4)], g === jalurD ? (rnd() < 0.6 ? "motor" : pick(ids.orang)) : rnd() < 0.5 ? pick(ids.mobil) : "motor");
  }
for (const { p: pk, sudut } of daftarParkir) for (const lx of [-24, -12, 0, 12, 24]) for (const ly of [-10, 10]) { // mobil di petak parkir
  if (rnd() < 0.35) continue;
  const c = Math.cos(sudut), sn = Math.sin(sudut);
  tambah([pk[0] + lx * c - ly * sn, pk[1] + lx * sn + ly * c], rnd() < 0.75 ? pick(ids.mobil) : "motor");
}
{
  // simpang Jl. Sawarna: reklame & motor di depan minimarket, spanduk kopi, papan info, mobil putih di depan rumah kayu
  const pintu = jalur[0], gd = (osm) => daftarGedung.find((g) => g.osm === osm);
  const ke = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
  const m1 = gd(630693845), rk = gd(630693846);
  if (m1) {
    const depan = ke(m1.c, pintu, 0.62);
    tambah(ke(m1.c, pintu, 0.85), "reklame");
    tambah([depan[0] - 6, depan[1] + 2], "spanduk");
    for (let i = 0; i < 3; i++) tambah([depan[0] - 10 + i * 6, depan[1] - 6], "motor");
  }
  if (rk) tambah(ke(rk.c, pintu, 0.55), "motor"); // Pintu 1 khusus motor: tidak ada mobil di jalan masuknya
  const [a, b] = jalurD;
  // papan info di awal jalur (Ciantir); peta bergapura sendiri (Goa Langir) tanpa papan ini (pengguna, 8 Des 2026)
  if (!(PETA.bangunanKhusus || []).some((u) => /^gapura(GL|KB)$/.test(u.jenis))) tambah([pintu[0] + (b[0] - a[0]) * 1.4 + 12, pintu[1] + (b[1] - a[1]) * 1.4], "papan");
  // Pintu Masuk Ciantir 2 (mobil & motor): papan informasi di tepi jalan
  const t2 = PETA.titik.find((t) => t.id === "pintu-masuk-2");
  if (t2) { const q = P([t2.lat, t2.lng]); tambah([q[0] + 12, q[1] + 4], "papan"); }
}

// zona UMKM: deret kios menghadap laut, warung, gazebo, rumah toko di belakang
const dalamUmkm = (p) => inside(p, zUmkm);
for (const [dist, gap, jenis] of NY ? [] : [[-34, 38, "kios"], [-82, 50, "campur"], [-124, 60, "gazebo"], [-205, 46, "rumah"]]) {
  for (const [x, y] of along(offset(dalamD, dist), gap, rr(0, gap))) {
    const p = [x + rr(-3, 3), y + rr(-3, 3)];
    if (!dalamUmkm(p) || diAir(p) || dekatJalan(p, 18) || !kosong(p, 28)) continue;
    terpakai.push(p);
    tambah(p, jenis === "kios" ? pick(ids.kios) : jenis === "campur" ? (rnd() < 0.5 ? "warung" : pick(ids.kios)) : jenis === "gazebo" ? "gazebo" : pick(ids.rumah));
    if (jenis !== "rumah" && rnd() < 0.6) tambah([p[0] + rr(-14, 14), p[1] + rr(10, 18)], pick(ids.orang));
  }
}
// pantai: payung, pengunjung, perenang, peselancar
for (const [dist, gap] of [[28, 30], [58, 40]]) {
  for (const [x, y] of along(offset(dalamD, dist), gap, rr(0, 10))) {
    const p = [x + rr(-5, 5), y + rr(-5, 5)];
    if (!inside(p, pasirSelatan) || distLine(p, garisPantai) < 22) continue;
    if (!inside(p, zUmkm) && rnd() < 0.7) continue;
    tambah(p, pick(ids.payung));
    if (rnd() < 0.7) tambah([p[0] + rr(-12, 12), p[1] + rr(4, 14)], pick(ids.orang));
  }
}
for (const [x, y] of along(offset(laut, 6), 34, 10)) if (rnd() < 0.45 && inside([x, y], pasirSelatan)) tambah([x, y], pick(ids.orang));
// dilarangBerenang (Goa Langir: ombak & arus kuat, papan dilarang berenang): tanpa perenang & peselancar
if (!PETA.dilarangBerenang) {
  for (const [x, y] of along(offset(laut, 26), 40, 20).slice(0, 26)) if (rnd() < 0.55) tambah([x + rr(-6, 6), y + rr(-6, 6)], pick(idsRenang));
  for (const [x, y] of along(offset(laut, 75), 90, 40).slice(1, 10)) if (rnd() < 0.7) tambah([x + rr(-14, 14), y + rr(-14, 14)], "selancar");
}

// kelapa & cemara laut di tepi pantai
for (const line of [offset(dalamD, -10), offset(spitDalamD, 10)])
  for (const [x, y] of along(line, 24, 5)) {
    const p = [x + rr(-9, 9), y + rr(-9, 9)];
    if (diAir(p) || rnd() < 0.2 || !kosong(p, 12)) continue;
    tambah(p, rnd() < 0.75 ? pick(ids.kelapa) : "cemara", rr(0.9, 1.25));
  }

// kendaraan di jalan desa
// mobil hanya di jalan raya Sawarna–Bayah (tertiary); jalan desa di kawasan (lewat Pintu 1) hanya dilalui motor
for (const j of NY ? jalanNyata.filter((x) => x.lebar >= 14) : [...jalanKeUtara, ...jalanUtara].map((g) => ({ garis: g, kelas: "residential" })))
  for (const [x, y] of along(j.garis, 150, rr(20, 80))) if (rnd() < 0.7) tambah([x, y], j.kelas === "tertiary" && rnd() < 0.6 ? (rnd() < 0.15 ? pick(["bus", "bus2"]) : pick(ids.mobil)) : "motor"); // sesekali bus di jalan raya

// sawah: pohon di pematang + gubuk
const lahanSawah = TP ? rect : sawah;
for (const p of poisson(lahanSawah, 140, (p) => !diAir(p) && diSawah(p) && kosong(p, 20))) tambah(p, rnd() < 0.5 ? pick(ids.kelapa) : pick(ids.pohon), rr(0.8, 1.05));
for (const p of poisson(lahanSawah, 320, (p) => !diAir(p) && diSawah(p) && kosong(p, 30))) tambah(p, "gazebo", 0.6);

// batu di tepi sungai
for (const side of [1, -1]) for (const [x, y] of along(offset(sungai, side * (LS / 2 + 6)), 70, 30)) if (rnd() < 0.4 && !diPasir([x, y]) && inside([x, y], daratan)) tambah([x, y], "batu2", rr(0.8, 1.3));

// taman di dalam kawasan (di luar zona): pepohonan & semak rimbun ala taman wisata
// (dengan tutupan citra: pohon hanya di sel kanopi; di tanah terbuka cukup semak jarang)
for (const p of poisson(batas, 20, (p) => bebas(p) && !diZona(p) && !diSawah(p) && (!TP || kelasDi(p) === 0) && kosong(p, 14) && distLine(p, batas.concat([batas[0]])) > 14))
  if (rnd() < (TP ? 0.14 : 0.62)) tambah(p, !TP && rnd() < 0.62 ? pohonAcak() : pick(ids.semak), rr(0.85, 1.2));

// hutan & kebun: pepohonan rapat di sel kanopi hasil citra (bukan di atas rumah, jalan, sungai, pantai)
if (TP) {
  const jauhSungai = (p) => distLine(p, sungai) > LS / 2 + 20; // tajuk pohon tidak menutupi air
  for (const p of poisson(rect, 17, (p) => diHutan(p) && !diAir(p) && jauhSungai(p) && !diPasir(p) && !dekatJalan(p, 10) && kosong(p, 12)))
    tambah(p, rnd() < 0.8 ? pick(ids.pohon) : pick(ids.kelapa), rr(1, 1.45));
  // pohon rimbun di sepanjang tepi sungai (seperti citra)
  for (const side of [1, -1]) for (const [x, y] of along(offset(sungai, side * (LS / 2 + 22)), 15, 4)) {
    const p = [x + rr(-3, 3), y + rr(-3, 3)];
    if (rnd() < 0.55 && inside(p, daratan) && !diPasir(p) && !dekatJalan(p, 10) && kosong(p, 12)) tambah(p, rnd() < 0.7 ? pick(ids.pohon) : pick(ids.kelapa), rr(0.95, 1.3));
  }
} else for (const p of poisson(hutan, 15, (p) => !diAir(p))) tambah(p, pick(ids.pohon), rr(1, 1.5));

L.push(`<g>${halaman.join("")}</g>`);

// laut: kapal, perahu, camar (banana boat dihapus atas permintaan pengguna, 1 Des 2026)
const spriteLaut = [];
for (const [x, y] of along(offset(garisPantai, 320), 420, 160)) if (x > 40 && y > 40 && x < W - 40 && y < H - 40) spriteLaut.push({ x, y, id: rnd() < 0.5 ? "kapal" : "perahu2", s: 1 });
for (let i = 0; i < 24; i++) { const [x, y] = pick(along(offset(garisPantai, rr(80, 500)), 60)); spriteLaut.push({ x: x + rr(-30, 30), y: y + rr(-30, 30), id: "camar", s: rr(0.8, 1.3) }); }
for (const [x, y] of along(offset(densify(spitLaut, 20), -24), 46, 30).slice(-9)) if (inside([x, y], pasirSpit) && rnd() < 0.7) sprite.push({ x, y, id: "perahu2", s: 1 });
for (const ujung of [laut.at(-2)]) for (let i = 0; i < 6; i++) {
  const p = [ujung[0] + rr(-40, 30), ujung[1] + rr(-20, 40)];
  if (inside(p, daratan) && !diPasir(p)) continue;
  L.push(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="12" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>`);
  sprite.push({ x: p[0], y: p[1], id: "batu2", s: rr(1, 1.6) });
}

// ================================================================ UMKM & penginapan hasil survei (PETA.titik bertanda survei)
const posisiSurvei = []; // { t: titik, g: bangunan yang mewakilinya } → posisi pin dipaskan ke bangunan (js/posisi-survei.js)
// Bangunan OSM di titik survei diberi jenis sesuai usahanya (warung/kios/penginapan). Bila di titik itu tidak ada
// jejak OSM, dibuat bangunan kecil baru searah jalan terdekat (pohon & objek yang tertimpa dibuang).
if (NY) {
  // 4 Des 2026: setiap titik nyata punya bangunan: usaha (warung/kios/penginapan) dan juga toilet & musholla
  const JENIS = { kuliner: "warung", sewa: "kios", penginapan: "penginapan", dasar: "toilet", ibadah: "musholla" };
  const UKURAN = { warung: [12, 9], kios: [10, 8], penginapan: [20, 15], toilet: [8, 6], musholla: [14, 11] }; // unit (1 unit ≈ 0,55 m)
  const PRIORITAS = { toilet: -2, musholla: -1, kios: 0, warung: 1, penginapan: 2 }; // satu bangunan memuat beberapa titik: jenis terkuat menang
  const pakai = (g, jenis) => {
    if (jenis === "warung" && luasPoly(g.poly) * 0.3 < 22) jenis = "kios"; // bangunan < ±22 m² digambar sebagai kios
    if (["masjid", "loket", "tic"].includes(g.jenis)) return; // bangunan khusus tetap
    if (!g.survei || PRIORITAS[jenis] > PRIORITAS[g.jenis]) g.jenis = jenis;
    g.survei = true;
  };
  let cocok = 0, baru = 0; const lewat = [], log = [];
  // satu titik = satu bangunan (pengguna, 8 Des 2026): bangunan yang sudah dipakai titik lain tidak dipakai lagi,
  // kecuali bangunan besar (1 titik per ±60 m²); titik berdempetan diberi bangunan sendiri di sebelahnya
  const terpakai = new Map(), muat = (b) => (terpakai.get(b) || 0) < Math.max(1, Math.floor((luasPoly(b.poly) * 0.3) / 60));
  const tandai = (b) => terpakai.set(b, (terpakai.get(b) || 0) + 1);
  // pohon & objek berdiri di dalam/sekitar bangunan dibuang agar bangunan usaha terlihat (tajuk pohon tidak menutupinya)
  const bersihkan = (poly, c) => { const luas = poly.map(([x, y]) => [c[0] + (x - c[0]) * 1.6, c[1] + (y - c[1]) * 1.6]);
    for (let i = sprite.length - 1; i >= 0; i--) { const q = [sprite[i].x, sprite[i].y]; if (inside(q, luas) || distLine(q, [...poly, poly[0]]) < 14) sprite.splice(i, 1); } };
  // toilet: hanya titik bernama toilet/WC (bukan mis. kamar bilas di kolam); masjid utama Ciantir punya gambar sendiri
  for (const t of PETA.titik.filter((x) => x.survei && JENIS[x.kategori] && !(x.kategori === "dasar" && !/toilet|wc/i.test(x.id)) && x.id !== "masjid")) {
    let c = P([t.lat, t.lng]); const jenis = JENIS[t.kategori];
    let g = daftarGedung.find((b) => inside(c, b.poly) && muat(b)), m = 10;
    if (!g) for (const b of daftarGedung) { const dd = Math.hypot(b.c[0] - c[0], b.c[1] - c[1]); if (dd < m && muat(b)) { m = dd; g = b; } }
    if (g) { pakai(g, jenis); tandai(g); bersihkan(g.poly, g.c); posisiSurvei.push({ t, g }); log.push(`${t.nama}: OSM ${g.osm} → ${g.jenis}`); cocok++; continue; }
    let sudut = 0, dMin = Infinity;
    for (const j of [...jalanNyata.map((x) => x.garis), jalur, ...(jalur2 ? [jalur2] : [])])
      for (let i = 1; i < j.length; i++) { const dd = distSeg(c, j[i - 1], j[i]); if (dd < dMin) { dMin = dd; sudut = Math.atan2(j[i][1] - j[i - 1][1], j[i][0] - j[i - 1][0]); } }
    const [pj, lb] = UKURAN[jenis], ca = Math.cos(sudut), sa = Math.sin(sudut);
    const kotak = (c) => [[-pj / 2, -lb / 2], [pj / 2, -lb / 2], [pj / 2, lb / 2], [-pj / 2, lb / 2]].map(([x, y]) => [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca]);
    // bangunan baru tidak boleh menimpa jalan mana pun (jalur ke pantai & jalan OSM), mis. Saung Akinini (pengguna, 4 Des 2026):
    // diperiksa titik sudut & tengah sisi bangunan terhadap setengah lebar tiap jalan
    const ruasCek = [[jalur, 11], ...(jalur2 ? [[jalur2, 14]] : []), ...jalanNyata.map((j) => [j.garis, j.lebar / 2 + 1])];
    const kenaJalur = (q) => { const tt = [...q, ...q.map((v, i) => [(v[0] + q[(i + 1) % q.length][0]) / 2, (v[1] + q[(i + 1) % q.length][1]) / 2])];
      return ruasCek.some(([j, m]) => tt.some((v) => distLine(v, j) < m)); };
    let poly = kotak(c);
    // titik survei di atas jalan: bangunan digeser tegak lurus jalan ke sisi titik itu (warung menghadap jalan)
    for (let geser = 4; kenaJalur(poly) && geser <= 28; geser += 4) {
      for (const sisi of [1, -1]) { const q = [c[0] - sa * geser * sisi, c[1] + ca * geser * sisi]; if (!kenaJalur(kotak(q))) { c = q; poly = kotak(q); break; } }
    }
    // masih di atas jalan (mis. di simpang): cari tempat kosong terdekat di pinggir jalan (lingkar 6–60 unit), tidak
    // menimpa jalan maupun bangunan lain (pengguna, 5 Des 2026: titik di jalan tetap diberi bangunan di pinggir jalan)
    const kenaGedung = (q) => daftarGedung.some((b) => q.some((v) => inside(v, b.poly)) || b.poly.some((v) => inside(v, q)));
    const kenaPenuh = (q) => daftarGedung.some((b) => !muat(b) && (q.some((v) => inside(v, b.poly)) || b.poly.some((v) => inside(v, q))));
    if (kenaJalur(poly) || kenaPenuh(poly)) {
      cari: for (let r = 6; r <= 60; r += 3) for (let i = 0; i < 24; i++) {
        const s2 = (i / 24) * Math.PI * 2, q = [c[0] + Math.cos(s2) * r, c[1] + Math.sin(s2) * r], kq = kotak(q);
        if (!kenaJalur(kq) && !kenaGedung(kq)) { c = q; poly = kq; break cari; }
      }
    }
    const tumpang = daftarGedung.find((b) => muat(b) && (poly.some((q) => inside(q, b.poly)) || b.poly.some((q) => inside(q, poly))));
    if (tumpang) { pakai(tumpang, jenis); tandai(tumpang); bersihkan(tumpang.poly, tumpang.c); posisiSurvei.push({ t, g: tumpang }); log.push(`${t.nama}: menempel OSM ${tumpang.osm} → ${tumpang.jenis}`); cocok++; continue; } // menempel bangunan lain: pakai bangunan itu
    if (kenaJalur(poly)) { lewat.push(t.nama); continue; } // jangan menutup jalur utama
    const gb = { id: daftarGedung.length + 20000, osm: t.id, poly, c, jenis, atap: "terakota", survei: true };
    daftarGedung.push(gb); tandai(gb); posisiSurvei.push({ t, g: gb });
    bersihkan(poly, c); log.push(`${t.nama}: baru ${jenis}`);
    baru++;
  }
  if (process.env.LOG_SURVEI) console.log(log.join(" · "));
  console.log(`titik survei UMKM/penginapan: ${cocok} memakai bangunan OSM, ${baru} bangunan baru`, lewat.length ? `· di atas jalur (tanpa bangunan): ${lewat.join(", ")}` : "");
}

// ================================================================ bangunan khusus di titik data (koordinat Google Maps)
// masjid (kubah & menara) dan Gedung TIC (aula besar): jejak persegi panjang searah jalan terdekat;
// rumah OSM & objek berdiri yang tertimpa jejak baru dibuang
// panggung bertribun di depan Gedung TIC: koordinat dari Google Maps (dikirim pengguna, 27 Nov 2026)
const PANGGUNG = [-6.985078, 106.308706];
// tulisan "PANTAI CIANTIR" (foto Street View) di titik Pantai Ciantir: koordinat dari Google Maps
const TULISAN = [-6.985272, 106.308475];
// loket tiket (gambar dari pengguna, 1 Des 2026): Pintu Masuk 2 di titik survei loketnya; Pintu 1 di lahan bekas toko
// bergaris di barat jalan masuk (OSM 630693844, dihapus), tepat di sisi jalur masuk
const bekasToko = NY?.bangunan.find((b) => b.id === 630693844);
const LOKET1 = bekasToko ? [bekasToko.poly.reduce((t, q) => t + q[0], 0) / bekasToko.poly.length, bekasToko.poly.reduce((t, q) => t + q[1], 0) / bekasToko.poly.length] : null;
for (const [idTitik, jenis, panjang, lebar, bebasPohon, ekstra] of [["masjid", "masjid", 28, 28, 64], ["tic", "aula", 46, 26, 28], [PANGGUNG, "panggung", 30, 18, 26], [TULISAN, "papanNama", 44, 20, 34],
  ["loket-tiket-pintu-masuk-2", "loket", 16, 16, 20], ...(LOKET1 ? [[LOKET1, "loket", 16, 16, 16]] : []),
  // papan huruf besar peta lain (mis. "tanjung layar" di depan batu layar, foto & koordinat pengguna 3 Des 2026)
  ...(PETA.tulisan || []).map((u) => [[u.lat, u.lng], "papanNama", u.panjang || 40, u.lebar || 16, 30, u]),
  // bangunan khas dari foto pengguna di titik survei (Goa Langir: pos tiket & gapura, 8 Des 2026)
  ...(PETA.bangunanKhusus || []).map((u) => [u.titik, u.jenis, u.panjang, u.lebar, u.bebasPohon ?? 16])]) {
  const t = typeof idTitik === "string" ? PETA.titik.find((x) => x.id === idTitik) : { lat: idTitik[0], lng: idTitik[1] };
  if (!t) continue;
  let c = P([t.lat, t.lng]);
  if (jenis === "masjid") { // geser menjauhi jalan sampai tepi gambar masjid bebas dari jalan
    const jarak = Math.max(panjang, lebar) * 1.15 + 6; // gambar masjid ±1,45× lebar jejak di layar
    for (let ulang = 0; ulang < 6; ulang++) {
      let gerak = false;
      for (const r of ruasJalan) {
        const dd = distLine(c, r.g), perlu = r.lebar / 2 + jarak;
        if (dd >= perlu) continue;
        let m = Infinity, dekat = r.g[0];
        for (let i = 1; i < r.g.length; i++) { const [ax, ay] = r.g[i - 1], [bx, by] = r.g[i], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
          const k = Math.max(0, Math.min(1, ((c[0] - ax) * dx + (c[1] - ay) * dy) / l)), q = [ax + dx * k, ay + dy * k], d2 = Math.hypot(q[0] - c[0], q[1] - c[1]);
          if (d2 < m) { m = d2; dekat = q; } }
        c = [c[0] + ((c[0] - dekat[0]) / (m || 1)) * (perlu - dd), c[1] + ((c[1] - dekat[1]) / (m || 1)) * (perlu - dd)]; gerak = true;
      }
      if (!gerak) break;
    }
  }
  let sudut = 0, dMin = Infinity;
  const khusus = /^(posTiket|gapuraGL|gapuraKB|gerbangKayu|musholaKB|toiletKB|warungKB)$/.test(jenis); // searah jalur masuk (bukan jalan raya di dekatnya)
  for (const g of khusus ? [jalur, ...jalurCabang.map((c) => c.g)] : [...jalanNyata.map((j) => j.garis), jalur, ...(jalur2 ? [jalur2] : [])])
    for (let i = 1; i < g.length; i++) { const dd = distSeg(c, g[i - 1], g[i]); if (dd < dMin) { dMin = dd; sudut = Math.atan2(g[i][1] - g[i - 1][1], g[i][0] - g[i - 1][0]); } }
  // papan huruf peta lain: sejajar garis pantai terdekat (huruf menghadap darat, batu/laut di belakangnya)
  if (ekstra) { let m = Infinity; for (let i = 1; i < garisPantai.length; i++) { const dd = distSeg(c, garisPantai[i - 1], garisPantai[i]); if (dd < m) { m = dd; sudut = Math.atan2(garisPantai[i][1] - garisPantai[i - 1][1], garisPantai[i][0] - garisPantai[i - 1][0]); } } }
  const ca = Math.cos(sudut), sa = Math.sin(sudut), hp = panjang / 2, hl = lebar / 2;
  const poly = [[-hp, -hl], [hp, -hl], [hp, hl], [-hp, hl]].map(([x, y]) => [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca]);
  const dalam = (q, m = 0) => { const dx = q[0] - c[0], dy = q[1] - c[1], u = dx * ca + dy * sa, v = -dx * sa + dy * ca; return Math.abs(u) <= hp + m && Math.abs(v) <= hl + m; };
  for (let i = daftarGedung.length - 1; i >= 0; i--) { const g = daftarGedung[i]; if (OSM_PINTU.includes(g.osm) || g.khusus) continue; if (dalam(g.c, 4) || g.poly.some((q) => dalam(q, 1))) daftarGedung.splice(i, 1); }
  for (let i = sprite.length - 1; i >= 0; i--) if (dalam([sprite[i].x, sprite[i].y], bebasPohon)) sprite.splice(i, 1); // halaman bebas pohon agar bangunan terlihat
  // panggung: dinding latar di tepi yang paling dekat ke Gedung TIC (panggung menghadap lapangan);
  // tulisan: dinding huruf di tepi yang paling dekat ke laut (huruf menghadap ke darat, seperti di foto)
  const tic = PETA.titik.find((x) => x.id === "tic");
  const pt = jenis === "papanNama" ? (() => { let m = Infinity, b = c; for (const q of garisPantai) { const dd = Math.hypot(q[0] - c[0], q[1] - c[1]); if (dd < m) { m = dd; b = q; } } return b; })() : tic ? P([tic.lat, tic.lng]) : c;
  const belakang = (ekstra ? [0, 2] : [0, 1, 2, 3]).reduce((m, i) => { const u = poly[i], v = poly[(i + 1) % 4], w = poly[m], z = poly[(m + 1) % 4];
    return Math.hypot((u[0] + v[0]) / 2 - pt[0], (u[1] + v[1]) / 2 - pt[1]) < Math.hypot((w[0] + z[0]) / 2 - pt[0], (w[1] + z[1]) / 2 - pt[1]) ? i : m; }, 0);
  if (jenis === "masjid") posisiSurvei.push({ t, g: { poly, c, masjid: true } }); // pin masjid ikut ke bangunannya
  daftarGedung.push({ id: daftarGedung.length + 10000, osm: typeof idTitik === "string" ? idTitik : jenis, poly, c, jenis, atap: "terakota", belakang, khusus: true,
    ...(ekstra ? { teks: ekstra.teks, subteks: ekstra.subteks, gaya: ekstra.gaya } : {}) });
  if (!/^(gapuraGL|gapuraKB|gerbangKayu|musholaKB|toiletKB|warungKB)$/.test(jenis) && !(ekstra && ekstra.gaya === "kb")) L.push(`<path d="${dz(poly.map(([x, y]) => [c[0] + (x - c[0]) * 1.25, c[1] + (y - c[1]) * 1.25]))}" fill="#E4DCC8"/>`); // halaman berpaving
}

// Poskespan (Pos Kesehatan Pantai, titik survei): bangunannya digambar sebagai pos kesehatan (dinding putih, palang merah),
// bukan lapak UMKM walau berada di kawasan UMKM
{
  const t = PETA.titik.find((x) => x.id === "poskespan");
  if (t) {
    const c = P([t.lat, t.lng]);
    let g = daftarGedung.find((b) => inside(c, b.poly));
    if (!g) { let m = 14; for (const b of daftarGedung) { const dd = Math.hypot(b.c[0] - c[0], b.c[1] - c[1]); if (dd < m) { m = dd; g = b; } } }
    if (g) { g.jenis = "klinik"; g.survei = false; }
    else daftarGedung.push({ id: daftarGedung.length + 30000, osm: "poskespan", poly: [[-8, -6], [8, -6], [8, 6], [-8, 6]].map(([x, y]) => [c[0] + x, c[1] + y]), c, jenis: "klinik", atap: "terakota" });
    // papan palang merah di depan pos kesehatan, di sisi jalan terdekat (terbaca dari semua arah pandang)
    const pg = g ? g.c : c;
    let m = Infinity, dekat = pg;
    for (const r of ruasJalan) for (let i = 1; i < r.g.length; i++) { const [ax, ay] = r.g[i - 1], [bx, by] = r.g[i], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((pg[0] - ax) * dx + (pg[1] - ay) * dy) / l)), q = [ax + dx * k, ay + dy * k], dd = Math.hypot(q[0] - pg[0], q[1] - pg[1]);
      if (dd < m) { m = dd; dekat = q; } }
    tambah([pg[0] + (dekat[0] - pg[0]) * 0.6, pg[1] + (dekat[1] - pg[1]) * 0.6], "papanKesehatan", 1.2);
  }
}

// bangunan simpang Pintu 1 (Indomaret, minimarket, rumah kayu) tidak tertutup tanaman
// (reklame, spanduk, motor, papan di depannya tetap)
const tanaman = (id) => /^(p\d+_\d+|c\d+|sm\d|pisang|cemara|batu2)$/.test(id);
for (const g of daftarGedung.filter((x) => OSM_PINTU.includes(x.osm))) {
  const luas = g.poly.map(([x, y]) => [g.c[0] + (x - g.c[0]) * 1.6, g.c[1] + (y - g.c[1]) * 1.6]);
  for (let i = sprite.length - 1; i >= 0; i--) { const q = [sprite[i].x, sprite[i].y]; if (tanaman(sprite[i].id) && (inside(q, luas) || distLine(q, [...g.poly, g.poly[0]]) < 26)) sprite.splice(i, 1); }
}

// jalan rapi: pohon, semak, batu, payung, gazebo yang jatuh di permukaan jalan dibuang
{
  const bolehDiJalan = (id) => /^(m\d|bus2?|motor|o\d|lampu2|reklame|spanduk|papan|papanKesehatan|umbul)$/.test(id);
  let n = 0;
  for (let i = sprite.length - 1; i >= 0; i--) {
    const o = sprite[i];
    if (bolehDiJalan(o.id)) continue;
    if (ruasJalan.some((r) => distLine([o.x, o.y], r.g) < r.lebar / 2 + 2) || JEMBATAN_KAYU.some((j) => distLine([o.x, o.y], j.g) < 8)
      || GAZEBO_JEMBATAN.some((z) => Math.hypot(o.x - z.c[0], o.y - z.c[1]) < 14)) { sprite.splice(i, 1); n++; }
  }
  console.log(`jalan rapi: ${n} objek di atas jalan dibuang`);
}

// ================================================================ posisi pin UMKM & penginapan = di atas bangunannya
// Titik survei yang sudah di dalam jejak bangunannya tetap; yang di luar (bangunan OSM terdekat, bangunan yang digeser dari
// jalur) dipindah ke titik terdekat di dalam jejak itu (sedikit masuk dari tepi), sehingga beberapa usaha dalam satu
// bangunan tetap terpisah. Hasil: js/posisi-survei.js (dimuat setelah js/data.js, mengganti lat/lng titiknya).
{
  const keLL = ([x, y]) => [+((2 * Math.atan(Math.exp(merc(B.utara) - y / KY)) - Math.PI / 2) * 180 / Math.PI).toFixed(7), +(x / U + B.barat).toFixed(7)];
  const terdekatDi = (p, poly) => { let best = poly[0], m = Infinity;
    for (let i = 0; i < poly.length; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l)), q = [ax + dx * k, ay + dy * k], dd = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (dd < m) { m = dd; best = q; } }
    return best; };
  const hasil = {};
  let pindah = 0;
  for (const { t, g } of posisiSurvei) {
    if (!g.masjid && !daftarGedung.includes(g)) continue; // bangunan tertimpa bangunan khusus (masjid, TIC, …): pin tetap di titik survei
    const c0 = P([t.lat, t.lng]), dalam = g.poly.map(([x, y]) => [g.c[0] + (x - g.c[0]) * 0.7, g.c[1] + (y - g.c[1]) * 0.7]);
    if (inside(c0, dalam)) continue;
    hasil[t.id] = keLL(terdekatDi(c0, dalam)); pindah++;
  }
  // pinDiJembatan (Legon Pari): pin jembatan survei dipindah ke tengah jembatan yang digambar (sungai OSM sedikit bergeser
  // dari titik survei), asalkan jaraknya wajar (< 120 unit ≈ 65 m)
  const tj = PETA.pinDiJembatan && jembatan && PETA.titik.find((t) => t.id === PETA.pinDiJembatan);
  if (tj) { const c = [(jembatan.a[0] + jembatan.b[0]) / 2, (jembatan.a[1] + jembatan.b[1]) / 2], c0 = P([tj.lat, tj.lng]), dd = Math.hypot(c[0] - c0[0], c[1] - c0[1]);
    if (dd < 120) { hasil[tj.id] = keLL(c); pindah++; console.log(`pin ${tj.nama} dipindah ${Math.round(dd * 0.55)} m ke tengah jembatan`); }
    else console.log(`! pin ${tj.nama} ${Math.round(dd * 0.55)} m dari jembatan yang digambar: tidak dipindah`); }
  fs.writeFileSync(path.join(ROOT, ID_PETA === "ciantir" ? "js/posisi-survei.js" : `js/posisi-survei-${ID_PETA}.js`), `/* Dibuat oleh tools/gen-ilustrasi.mjs — posisi pin UMKM & penginapan dipaskan ke bangunannya di ilustrasi.
 * Hanya titik yang titik surveinya jatuh di luar jejak bangunannya. Jangan disunting; ubah data/survei-earth.json lalu buat ulang. */
(function () {
  const POSISI = ${JSON.stringify(hasil)};
  for (const t of window.${ID_PETA === "ciantir" ? "PETA" : VAR_PETA}.titik) if (POSISI[t.id]) { t.latSurvei = t.lat; t.lngSurvei = t.lng; [t.lat, t.lng] = POSISI[t.id]; }
})();
`);
  console.log(`pin UMKM/penginapan dipaskan ke bangunan: ${pindah} dipindah, ${posisiSurvei.length - pindah} sudah di dalam bangunan`);
}

// ================================================================ tulis: satu SVG per arah pandang
// ---------- luar kawasan: pemandangan hijau (sawah terasering, perbukitan, desa)
const diKawasan = (o) => inside([o.x, o.y], batas);
const luar = [];
const cLuar = `M0 0H${f1(W)}V${f1(H)}H0Z ${dz(batas)}`;
luar.push(`<clipPath id="cLuarDarat"><path d="${daratD}"/></clipPath><clipPath id="cLuar"><path d="${cLuar}" clip-rule="evenodd"/></clipPath>`);

// (sawah di luar kawasan sudah digambar dari tutupan lahan citra pada lapisan dasar)
if (!TP) {
  const nLahan = noise(520, 77);
  let masker = "";
  const sel = 34;
  for (let x = sel / 2; x < W; x += sel) for (let y = sel / 2; y < H; y += sel) {
    const p = [x, y];
    if (inside(p, batas) || !inside(p, daratan) || diPasir(p) || diHutan(p) || inside(p, sawah) || inside(p, sawahU)) continue;
    if (distLine(p, sungai) < 60 || dekatJalan(p, 34) || distLine(p, garisPantai) < 90) continue;
    if (nLahan(p) > 0.6 || terpakai.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 46)) continue;
    masker += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${sel * 0.78}"/>`;
  }
  luar.push(`<clipPath id="cSawahLuar">${masker}</clipPath>`);
  luar.push(`<g clip-path="url(#cLuar)"><g clip-path="url(#cSawahLuar)">${sawahPetak(rect, -6, 64, 40)}</g></g>`);
}

// perbukitan: bayangan lembut berbentuk bukit di hutan & lahan timur
let bukit = "";
const pusatBukit = TP ? poisson(rect, 260, (p) => diHutan(p) && !inside(p, batas)) : poisson(hutan, 260, () => true);
for (const [x, y] of pusatBukit) {
  const rx = rr(170, 280), ry = rx * rr(0.55, 0.75);
  bukit += `<ellipse cx="${f1(x + rx * 0.18)}" cy="${f1(y + ry * 0.22)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#1E4F2E" opacity=".34"/>`;
  bukit += `<ellipse cx="${f1(x - rx * 0.12)}" cy="${f1(y - ry * 0.18)}" rx="${f1(rx * 0.72)}" ry="${f1(ry * 0.62)}" fill="#D6F2B5" opacity=".34"/>`;
}
luar.push(`<g clip-path="url(#cLuarDarat)"><g filter="url(#b20)">${bukit}</g></g>`);
// dekorasi dari data peta (titik survei ayunan/gazebo/bale, papan arah di pertigaan) & landmark (batu layar di laut):
// pohon & objek lain di sekitarnya dibuang agar dekorasi terlihat
{
  const ID_DEK = { ayunan: "ayunan", gazebo: "gazebo", duduk: "gazebo", "papan-arah": "papanArah" };
  for (const k of [...(PETA.dekorasi || []), ...PETA.titik.filter((t) => t.kategori === "dekorasi")]) {
    const p = P([k.lat, k.lng]), id = ID_DEK[k.jenis];
    if (!id) continue;
    for (let i = sprite.length - 1; i >= 0; i--) if (Math.hypot(sprite[i].x - p[0], sprite[i].y - p[1]) < (id === "gazebo" ? 16 : 10)) sprite.splice(i, 1);
    sprite.push({ x: p[0], y: p[1], id, s: k.jenis === "duduk" ? 0.7 : 1 });
  }
  // objek tambahan dari data (kendaraan di parkiran, meja piknik, pohon besar) & batu karang tersebar (Karang Bokor)
  for (const [lat, lng, id, sk = 1, r = 8] of [...(PETA.objekTambahan || []), ...(PETA.batuKarang || []).map(([la, ln, k, sk]) => [la, ln, `bk${k}`, sk, 7])]) {
    const p = P([lat, lng]);
    for (let i = sprite.length - 1; i >= 0; i--) if (Math.hypot(sprite[i].x - p[0], sprite[i].y - p[1]) < r && !/^(bk\d|mejakayu|m\d|motor)$/.test(sprite[i].id)) sprite.splice(i, 1);
    sprite.push({ x: p[0], y: p[1], id, s: sk });
  }
  for (const kar of PETA.karang || []) {
    const poly = pts(kar);
    for (const [x, y] of poisson(poly, 46, () => rnd() < 0.4)) spriteLaut.push({ x, y, id: "batu2", s: rr(0.7, 1.1) });
  }
  for (const k of PETA.landmark || []) {
    const p = P([k.lat, k.lng]);
    for (let i = spriteLaut.length - 1; i >= 0; i--) if (Math.hypot(spriteLaut[i].x - p[0], spriteLaut[i].y - p[1]) < 60) spriteLaut.splice(i, 1);
    if (k.jenis === "batu-layar") spriteLaut.push({ x: p[0], y: p[1], id: "batulayar", s: 1 });
    if (k.jenis === "gigi-hiu") spriteLaut.push({ x: p[0], y: p[1], id: "gigihiu", s: 1.7 });
    // mulut goa di kaki tebing (Goa Langir): pohon di depannya dibuang agar goa terlihat dari semua arah
    if (k.jenis === "goa-langir") {
      for (let i = sprite.length - 1; i >= 0; i--) if (Math.hypot(sprite[i].x - p[0], sprite[i].y - p[1]) < 60) sprite.splice(i, 1);
      sprite.push({ x: p[0], y: p[1], id: "goalangir", s: 1 });
    }
    // perahu nelayan bersandar di pasir (ikon khas Legon Pari): deretan perahu kayu di sepanjang garis pantai terdekat
    if (k.jenis === "perahu-nelayan") {
      const tepi = densify(offset(garisPantai, -10), 6);
      const i0 = tepi.reduce((m, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(tepi[m][0] - p[0], tepi[m][1] - p[1]) ? i : m), 0);
      for (let i = sprite.length - 1; i >= 0; i--) if (Math.hypot(sprite[i].x - p[0], sprite[i].y - p[1]) < 55) sprite.splice(i, 1);
      const darat = idsNelayan.filter((id) => !id.startsWith("nel1")); // kapal berbuih (nelayan1) hanya di laut
      [-10, -5, 0, 5, 10].forEach((d, n) => { const q = tepi[Math.max(0, Math.min(tepi.length - 1, i0 + d))]; sprite.push({ x: q[0], y: q[1] + (n % 2 ? 5 : 0), id: darat.length ? darat[(n * 3) % darat.length] : "perahu2", s: 1.35 }); });
    }
  }
}
// tebing (Goa Langir: tebing karst; Karang Bokor: tebing karang di tepi ujung tanjung) & bongkah karang bokor di laut
if (PETA.tebing || PETA.dindingTebing) {
      // tebing raksasa & dinding tebing: pohon tepat di depannya dibuang agar batunya terlihat
      const pinTitik = PETA.titik.map((t) => P([t.lat, t.lng]));
      (PETA.tebing || []).forEach((t, i) => {
        const q = P([t.lat, t.lng]);
        for (let j = sprite.length - 1; j >= 0; j--) if (Math.hypot(sprite[j].x - q[0], sprite[j].y - q[1]) < t.lebar * 0.6) sprite.splice(j, 1);
        sprite.push({ x: q[0], y: q[1], id: `tbg${i}`, s: 1 });
      });
      (PETA.dindingTebing || []).forEach((d, i) => {
        const q = P([d[0], d[1]]);
        if (pinTitik.some((u) => Math.hypot(u[0] - q[0], u[1] - q[1]) < 22)) return; // jangan menimpa bangunan / tempat bertitik
        for (let j = sprite.length - 1; j >= 0; j--) if (Math.hypot(sprite[j].x - q[0], sprite[j].y - q[1]) < 18) sprite.splice(j, 1);
        sprite.push({ x: q[0], y: q[1], id: `dtb${i % 4}`, s: 1 });
      });
    }
// bukit tebing berhutan (Goa Langir, pengguna 8 Des 2026): tiap potongan menyimpan tinggi, muka batu & arah darat;
// tinggi yang digambar dipilih per arah pandang (lihat penulisan). Pohon di tapak bukit dibuang (tajuknya sudah di bukit).
if (PETA.bukit) {
  const goa = (PETA.landmark || []).filter((k) => k.jenis === "goa-langir").map((k) => P([k.lat, k.lng]));
  const bukit = [];
  for (const [lat, lng, h, batu, nx, ny, nada] of PETA.bukit) {
    const q = P([lat, lng]);
    if (goa.some((g) => Math.hypot(g[0] - q[0], g[1] - q[1]) < 20)) continue; // mulut goa tetap terlihat
    bukit.push({ x: q[0], y: q[1], id: "bk0_16_0_0", s: 1, bukit: { h, batu, nx, ny: -ny, nada: nada || 0 } });
  }
  const sel = new Map(), kunciSel = (x, y) => `${Math.floor(x / 14)},${Math.floor(y / 14)}`;
  for (const b of bukit) { const k = kunciSel(b.x, b.y); (sel.get(k) || sel.set(k, []).get(k)).push(b); }
  for (let j = sprite.length - 1; j >= 0; j--) {
    const o = sprite[j], cx = Math.floor(o.x / 14), cy = Math.floor(o.y / 14);
    let kena = false;
    for (let dx = -1; dx <= 1 && !kena; dx++) for (let dy = -1; dy <= 1 && !kena; dy++)
      kena = (sel.get(`${cx + dx},${cy + dy}`) || []).some((b) => Math.hypot(b.x - o.x, b.y - o.y) < 12);
    if (kena) sprite.splice(j, 1);
  }
  sprite.push(...bukit);
}
if (PETA.karangBokor) {
  const q = P(PETA.karangBokor.lokasi);
  for (let j = spriteLaut.length - 1; j >= 0; j--) if (Math.hypot(spriteLaut[j].x - q[0], spriteLaut[j].y - q[1]) < PETA.karangBokor.lebar * 0.7) spriteLaut.splice(j, 1);
  spriteLaut.push({ x: q[0], y: q[1], id: "karangbokor", s: 1 });
}
// kapal/perahu laut yang jatuh di darat (garis laut jauh bisa memotong tanjung, mis. Karang Bokor) dibuang
for (let j = spriteLaut.length - 1; j >= 0; j--) if (/^(kapal|perahu2)$/.test(spriteLaut[j].id) && (PETA.tanpaKapal || inside([spriteLaut[j].x, spriteLaut[j].y], daratan))) spriteLaut.splice(j, 1);
// objek laut (kapal, batu, camar) yang menimpa jembatan kayu di kaki tebing dibuang
for (let j = spriteLaut.length - 1; j >= 0; j--) { const o = spriteLaut[j]; if (o.id !== "karangbokor" && (JEMBATAN_KAYU.some((jk) => distLine([o.x, o.y], jk.g) < (/^(kapal|perahu2|nel)/.test(o.id) ? 40 : 12)) || GAZEBO_JEMBATAN.some((z) => Math.hypot(o.x - z.c[0], o.y - z.c[1]) < 14))) spriteLaut.splice(j, 1); }
// Legon Pari: kapal & perahu di laut memakai gambar kapal nelayan dari pengguna
if (idsNelayan.length) for (const o of spriteLaut) if (o.id === "kapal" || o.id === "perahu2") o.id = pick(idsNelayan);
const spriteDalam = sprite; // semua objek berdiri ditampilkan (dalam & luar kawasan)

// ================================================================ tulis: peta isometrik per arah pandang
// node tools/gen-ilustrasi.mjs [arah] [--miring rendah|sedang|tinggi]   (bawaan: semua arah, sudut kamera "sedang")
const argumen = process.argv.slice(2);
const iMiring = argumen.indexOf("--miring");
const pilihMiring = iMiring >= 0 ? ISO.MIRING.find((m) => m.id === argumen[iMiring + 1]) : ISO.MIRING.find((m) => m.k === ISO.ISO_K);
if (!pilihMiring) { console.error("--miring harus salah satu dari:", ISO.MIRING.map((m) => m.id).join(", ")); process.exit(1); }
const argArah = argumen.filter((v, i) => /^\d+$/.test(v) && (iMiring < 0 || i !== iMiring + 1)); // jangan buang argumen pertama bila tanpa --miring (nilai --peta bukan angka)
const ARAH = argArah.length ? argArah.map(Number) : [0, 45, 90, 135, 180, 225, 270, 315];
const DIR = path.join(ROOT, "assets/ilustrasi");
fs.mkdirSync(DIR, { recursive: true });
const dasar = L.join("\n") + "\n" + luar.join("\n");

// ================================================================ pulau di atas awan
// Hanya wilayah Ciantir (PETA.pulau) yang digambar. Laut di dalam batas dibatasi ±50 m dari garis pantai,
// lalu pulau diberi tebing tanah menggantung dan dikelilingi awan; di luar pulau gambar transparan (langit dari CSS).
const karangPoly = (PETA.karang || []).map(pts); // hamparan karang: tanpa peselancar/perenang/kapal di atasnya
const LAUT_PULAU = PETA.lautPulau || 170; // unit (±95 m) laut yang ikut menjadi bagian pulau; Tanjung Layar lebih lebar (batu layar & gigi hiu di laut)
const garisLautPulau = offset(garisPantai, LAUT_PULAU);
const darat50 = [[0, 0], [W, 0], [W, H], [garisLautPulau.at(-1)[0], H], ...garisLautPulau.slice().reverse(), [0, garisLautPulau[0][1]]];
const titikTerdekat = (g, p) => { let best = g[0], m = Infinity;
  for (let i = 1; i < g.length; i++) { const [ax, ay] = g[i - 1], [bx, by] = g[i], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l)), q = [ax + dx * t, ay + dy * t], dd = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (dd < m) { m = dd; best = q; } }
  return best; };
const pulau = PETA.pulau ? densify([...pts(PETA.pulau), pts(PETA.pulau)[0]], 10).slice(0, -1).map((p) => (inside(p, darat50) ? p : titikTerdekat(garisLautPulau, p))) : null;
const diPulau = (p) => !pulau || inside(p, pulau);
// laut pulau: peselancar di ombak, kapal & perahu nelayan (di dalam pita laut pulau)
if (pulau) {
  for (const [x, y] of along(offset(garisPantai, 70), 55, 20)) {
    const p = [x + rr(-12, 12), y + rr(-30, 40)];
    if (rnd() < 0.6 && diPulau(p) && !inside(p, daratan) && !PETA.dilarangBerenang) spriteLaut.push({ x: p[0], y: p[1], id: "selancar", s: rr(0.9, 1.15) });
  }
  for (const [x, y] of along(offset(garisPantai, LAUT_PULAU - 35), 170, 60)) {
    const p = [x + rr(-20, 20), y + rr(-12, 12)];
    if (diPulau(p) && !inside(p, daratan) && !PETA.tanpaKapal) spriteLaut.push({ x: p[0], y: p[1], id: rnd() < 0.45 ? "kapal" : "perahu2", s: rr(0.95, 1.15) });
  }
}
const KEDALAMAN_TEBING = 170; // unit layar pada sudut kamera bawaan
const MARGIN = { kiri: 280, kanan: 280, atas: 240, bawah: 280 }; // ruang untuk awan di sekeliling pulau

// matriks semua tampilan (8 arah × tiap sudut kamera) → js/iso.js; kunci "225" (bawaan) atau "225-t38".
// Gambar dipangkas ke pulau (+ awan di sekeliling) agar tile sedikit.
const semuaArah = {};
for (const { k } of ISO.MIRING) for (const a of [0, 45, 90, 135, 180, 225, 270, 315]) {
  const kunci = ISO.kunciTampilan(a, k);
  const t = ISO.matriks(a, W, H, k);
  if (pulau) {
    const Pa = ISO.proyektor(t.m), pp = pulau.map(([x, y]) => Pa(x, y)), dt = KEDALAMAN_TEBING * ISO.faktorTinggi(k);
    const x0 = Math.min(...pp.map((q) => q[0])) - MARGIN.kiri, x1 = Math.max(...pp.map((q) => q[0])) + MARGIN.kanan;
    const y0 = Math.min(...pp.map((q) => q[1])) - MARGIN.atas, y1 = Math.max(...pp.map((q) => q[1])) + dt + MARGIN.bawah;
    t.m[4] = Math.round((t.m[4] - x0) * 1e6) / 1e6; t.m[5] = Math.round((t.m[5] - y0) * 1e6) / 1e6;
    t.w = Math.round(x1 - x0); t.h = Math.round(y1 - y0);
    t.inti = [0, 0, t.w, t.h]; // pulau kecil: zoom 19 untuk seluruh gambar
  } else {
    const Pa = ISO.proyektor(t.m), bi = batas.map(([x, y]) => Pa(x, y));
    t.inti = [Math.min(...bi.map((p) => p[0])) - 120, Math.min(...bi.map((p) => p[1])) - 140, Math.max(...bi.map((p) => p[0])) + 120, Math.max(...bi.map((p) => p[1])) + 80].map(Math.round);
  }
  semuaArah[kunci] = t;
}
const kt = ISO.faktorTinggi(pilihMiring.k);
const RUMAH_GAMBAR = new Set(["rumah", "rumah2", "seng"]);
// bangunan bergambar (gambar dari pengguna): masjid, lapak UMKM (semua warung & kios titik survei), gazebo pinggir pantai
// (bangunan kecil di kawasan UMKM yang bukan titik survei), rumah biasa; sisanya diekstrusi
const gambarGedung = (g, P) => {
  if (g.jenis === "masjid") return PG.rumahGambar(g, P, kt, "masjid", 1.45);
  if (g.jenis === "loket") return PG.rumahGambar(g, P, kt, "loket", 1.3); // loket tiket = gambar toko beratap belang dari pengguna
  if (g.jenis === "warung" || (g.survei && g.jenis === "kios")) return PG.rumahGambar(g, P, kt, g.id % 2 ? "lapak1" : "lapak2", 1.2);
  if (g.jenis === "kios") return PG.rumahGambar(g, P, kt, "gazebo", 1.25);
  if (g.jenis === "toilet") return PG.rumahGambar(g, P, kt, "rumah-kecil", 0.95); // toilet umum = bangunan kecil
  if (g.jenis === "musholla") return PG.rumahGambar(g, P, kt, "masjid", 1.15); // musholla = gambar masjid lebih kecil
  if (g.jenis === "penginapan") return PG.rumahGambar(g, P, kt, "penginapan", 1.1); // penginapan = gambar rumah dua lantai dari pengguna
  if (RUMAH_GAMBAR.has(g.jenis)) return PG.rumahGambar(g, P, kt);
  return ISO.gedung(g, P, S.TENDA, kt);
};

// awan: tiga bentuk gumpalan, dipakai ulang dengan <use>
const defsAwan = [
  [[-42, 2, 22], [-14, -12, 30], [20, -6, 25], [46, 4, 17]],
  [[-30, 0, 26], [4, -16, 32], [36, -2, 22]],
  [[-48, 4, 16], [-22, -8, 24], [8, -14, 28], [38, -4, 22], [60, 6, 14]],
].map((bola, i) => `<g id="awan${i}"><ellipse cx="4" cy="16" rx="${f1(Math.max(...bola.map((b) => Math.abs(b[0]) + b[2])) * 0.95)}" ry="9" fill="#BFD6E6" opacity=".55"/>
  ${bola.map(([x, y, r]) => `<circle cx="${x}" cy="${y + 5}" r="${r}" fill="#DCEAF3"/>`).join("")}
  ${bola.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF"/>`).join("")}
  <rect x="${Math.min(...bola.map((b) => b[0] - b[2] * 0.7))}" y="2" width="${f1(Math.max(...bola.map((b) => b[0] + b[2] * 0.7)) - Math.min(...bola.map((b) => b[0] - b[2] * 0.7)))}" height="14" rx="7" fill="#FFFFFF"/></g>`).join("") +
  `<linearGradient id="gAirTerjun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E98CB"/><stop offset=".12" stop-color="#6FB3E0"/>
   <stop offset=".55" stop-color="#A9D8F2" stop-opacity=".95"/><stop offset=".85" stop-color="#E4F4FC" stop-opacity=".75"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
   <linearGradient id="gTebing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA84E"/><stop offset=".07" stop-color="#5E9444"/><stop offset=".08" stop-color="#A4744B"/>
   <stop offset=".45" stop-color="#8A5E3D"/><stop offset=".7" stop-color="#755645"/><stop offset="1" stop-color="#5C4538"/></linearGradient>`;

// tebing tanah di bawah tepi pulau + awan di belakang/depan, untuk satu tampilan (proyektor P).
// Tebing digambar SEBELUM permukaan pulau: bagian tebing yang jatuh di atas permukaan (lekuk garis tepi) tertutup.
const cacheLapis = new Map();
// sisi pulau berlukis (Legon Pari, pengguna 8 Des 2026): potongan lukisan tebing cat air, tinggi 170 unit
const LUKIS_PULAU = PETA.tepiPulauLukisan || PETA.tebingTurun ? (() => {
  const f = path.join(ROOT, "tools/ilustrasi/gambar/tebing-pulau.jpg"), b = fs.readFileSync(f);
  const w = b.readUInt16BE(b.indexOf(Buffer.from([0xff, 0xc0])) + 7); // lebar JPEG dari penanda SOF0
  return { w, defs: `<image id="tpl" width="${w}" height="170" href="data:image/jpeg;base64,${b.toString("base64")}"/><linearGradient id="gKakiPulau" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#2A221C" stop-opacity="0"/><stop offset="1" stop-color="#2A221C" stop-opacity=".55"/></linearGradient>` };
})() : null;
function lapisPulau(P) {
  if (cacheLapis.has(P)) return cacheLapis.get(P);
  const pp = pulau.map(([x, y]) => P(x, y)), n = pp.length;
  const cp = [pp.reduce((t, q) => t + q[0], 0) / n, pp.reduce((t, q) => t + q[1], 0) / n];
  const D = KEDALAMAN_TEBING * kt, acak = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  // titik bawah tebing: turun tegak lurus (aman untuk garis tepi cekung), sedikit menyempit, dan bergerigi halus
  const gerigi = (i) => { const u = i / 6, k = Math.floor(u), t = u - k, h = t * t * (3 - 2 * t); return 0.8 + 0.35 * (acak(k, 1) * (1 - h) + acak(k + 1, 1) * h); };
  // sisi air: permukaan di tepi ini laut atau muara sungai → air terjun yang jatuh ke awan, bukan tebing tanah
  const air = pulau.map((q, i) => { const r = pulau[(i + 1) % n], m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2];
    return !inside(m, daratan) || distLine(m, sungai) < LS / 2 + 4; });
  const titikAir = (i) => air[i] || air[(i - 1 + n) % n];
  const bawah = pp.map(([x, y], i) => [x - (x - cp[0]) * 0.06, y + D * (titikAir(i) ? 1.25 : gerigi(i))]);
  const muka = [];
  for (let i = 0; i < n; i++) {
    const a = pp[i], b = pp[(i + 1) % n];
    let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    if (nx * ((a[0] + b[0]) / 2 - cp[0]) + ny * ((a[1] + b[1]) / 2 - cp[1]) < 0) { nx = -nx; ny = -ny; }
    if (ny < -0.5 * Math.hypot(nx, ny)) continue; // sisi yang hampir tegak di layar ikut digambar agar tak ada celah
    muka.push({ i, z: (a[1] + b[1]) / 2, a, b, ba: bawah[i], bb: bawah[(i + 1) % n], terang: -nx / (Math.hypot(nx, ny) || 1) });
  }
  muka.sort((u, v) => u.z - v.z);
  const dd = (q) => q.map(([x, y], k) => `${k ? "L" : "M"}${f1(x)} ${f1(y)}`).join("") + "Z";
  // latar tanah gelap: semua sisi (juga yang membelakangi) agar tidak ada celah langit di lekuk garis tepi
  // (digambar di lapisan belakang, sebelum permukaan pulau, sehingga hanya terlihat di celah)
  let latarTanah = "";
  for (let i = 0; i < n; i++) { const w = air[i] ? "#6FB3E0" : "#5E4535";
    latarTanah += `<path d="${dd([pp[i], pp[(i + 1) % n], bawah[(i + 1) % n], bawah[i]])}" fill="${air[i] ? "url(#gAirTerjun)" : w}" stroke="${w}" stroke-width="${air[i] ? 0 : 1.5}"/>`; }
  latarTanah += `<path d="${dd(bawah.filter((_, i) => !titikAir(i)))}" fill="#5E4535"/>`;
  let tebing = "", lapisan = "", akar = "", aliran = "", kabut = "", buih = "", idLukis = 0;
  for (const f of muka) {
    if (air[f.i]) { // air terjun: tirai air bergradasi + garis aliran + buih di bibir + kabut di bawah
      tebing += `<path d="${dd([f.a, f.b, f.bb, f.ba])}" fill="url(#gAirTerjun)"/>`;
      const pj = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]), jml = Math.max(1, Math.round(pj / 7));
      for (let k = 0; k < jml; k++) {
        const t = (k + 0.5) / jml, x = f.a[0] + (f.b[0] - f.a[0]) * t, y = f.a[1] + (f.b[1] - f.a[1]) * t, yb = f.ba[1] + (f.bb[1] - f.ba[1]) * t;
        const panjang = (yb - y) * (0.45 + 0.5 * acak(f.i * 7 + k, 12));
        aliran += `M${f1(x)} ${f1(y + 2)}V${f1(y + panjang)}`;
      }
      buih += `M${f1(f.a[0])} ${f1(f.a[1])}L${f1(f.b[0])} ${f1(f.b[1])}`;
      const xm = (f.ba[0] + f.bb[0]) / 2, ym = (f.ba[1] + f.bb[1]) / 2;
      kabut += `<circle cx="${f1(xm + (acak(f.i, 13) - 0.5) * 10)}" cy="${f1(ym - 6)}" r="${f1(14 + 12 * acak(f.i, 14))}"/>`;
      continue;
    }
    if (LUKIS_PULAU && PETA.tepiPulauLukisan) { // sisi pulau = lukisan tebing cat air (pengguna, 8 Des 2026): tekstur mengikuti panjang sisi, dipotong ke bidangnya
      const L = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]) || 1, ux = (f.b[0] - f.a[0]) / L, uy = (f.b[1] - f.a[1]) / L;
      const vx = (f.ba[0] - f.a[0]) / 170, vy = (f.ba[1] - f.a[1]) / 170, geser = (f.i * 137) % LUKIS_PULAU.w, id = `cpl${idLukis++}`;
      let isiF = "";
      for (let k = -geser; k < L; k += LUKIS_PULAU.w)
        isiF += `<use href="#tpl" transform="matrix(${f1(ux * 100) / 100} ${f1(uy * 100) / 100} ${f1(vx * 1000) / 1000} ${f1(vy * 1000) / 1000} ${f1(f.a[0] + ux * k)} ${f1(f.a[1] + uy * k)})"/>`;
      tebing += `<clipPath id="${id}"><path d="${dd([f.a, f.b, f.bb, f.ba])}"/></clipPath><g clip-path="url(#${id})">${isiF}<path d="${dd([f.a, f.b, f.bb, f.ba])}" fill="url(#gKakiPulau)"/></g>`;
      if (f.terang < 0) tebing += `<path d="${dd([f.a, f.b, f.bb, f.ba])}" fill="#1E1A16" opacity="${f1(-f.terang * 0.25)}"/>`;
      continue;
    }
    tebing += `<path d="${dd([f.a, f.b, f.bb, f.ba])}" fill="url(#gTebing)" stroke="url(#gTebing)" stroke-width="1.2"/>`;
    if (f.terang > 0.2) tebing += `<path d="${dd([f.a, f.b, f.bb, f.ba])}" fill="#FFFFFF" opacity="${f1(f.terang * 0.12)}"/>`;
    for (const t of [0.3, 0.55, 0.8]) {
      const p1 = [f.a[0] + (f.ba[0] - f.a[0]) * t, f.a[1] + (f.ba[1] - f.a[1]) * t], p2 = [f.b[0] + (f.bb[0] - f.b[0]) * t, f.b[1] + (f.bb[1] - f.b[1]) * t];
      lapisan += `M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}`;
    }
    if (acak(f.i, 3) < 0.12) { const x = f.a[0], y = f.a[1] + 6; akar += `M${f1(x)} ${f1(y)}q${f1(-3 + 6 * acak(f.i, 4))} 10 ${f1(-2 + 4 * acak(f.i, 5))} ${f1(14 + 14 * acak(f.i, 6))}`; }
  }
  // bayang & awan di belakang pulau
  const xs = pp.map((q) => q[0]), lebar = Math.max(...xs) - Math.min(...xs), yBawah = Math.max(...bawah.map((q) => q[1]));
  let belakang = `<ellipse cx="${f1(cp[0])}" cy="${f1(yBawah - D * 0.3)}" rx="${f1(lebar * 0.55)}" ry="${f1(D * 0.55)}" fill="#FFFFFF" opacity=".55" filter="url(#b20)"/>`;
  for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 26))) {
    const [x, y] = pp[i], vx = x - cp[0], vy = y - cp[1], l = Math.hypot(vx, vy) || 1, jauh = 50 + 90 * acak(i, 7);
    const s = 0.9 + 0.8 * acak(i, 8);
    belakang += `<use href="#awan${i % 3}" transform="translate(${f1(x + (vx / l) * jauh)} ${f1(y + (vy / l) * jauh * 0.6 + 20)}) scale(${f1(s)})"/>`;
  }
  // awan di depan: hanya di bawah tebing agar tidak menutupi permukaan pulau
  let depan = "";
  const yAtasDepan = (x) => Math.max(...pp.filter((q) => Math.abs(q[0] - x) < 30).map((q) => q[1]), -Infinity);
  for (let i = 0; i < muka.length; i += 4) {
    const f = muka[i], s = 0.9 + 0.9 * acak(f.i, 9), x = (f.ba[0] + f.bb[0]) / 2 + (acak(f.i, 10) - 0.5) * 40, y = (f.ba[1] + f.bb[1]) / 2 + 10 + 40 * acak(f.i, 11);
    if (y - 45 * s < yAtasDepan(x) + 25) continue;
    depan += `<use href="#awan${f.i % 3}" transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})"/>`;
  }
  const tepi = `<g>${tebing}<path d="${lapisan}" stroke="#4E3A2C" stroke-opacity=".35" stroke-width="1.6" fill="none"/><path d="${akar}" stroke="#4E3A2C" stroke-opacity=".6" stroke-width="1" fill="none"/>
    ${muka.filter((f) => !air[f.i]).map((f) => `<path d="M${f1(f.a[0])} ${f1(f.a[1])}L${f1(f.b[0])} ${f1(f.b[1])}" stroke="#5E9A45" stroke-width="4" stroke-linecap="round"/>`).join("")}
    <path d="${aliran}" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round" fill="none" stroke-dasharray="14 6 4 6"/>
    <path d="${buih}" stroke="#F2FAFE" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <g fill="#FFFFFF" opacity=".85" filter="url(#b4)">${kabut}</g></g>`;
  const hasil = { belakang: `<g>${belakang}${latarTanah}</g>`, tepi, depan: `<g>${depan}</g>` };
  cacheLapis.set(P, hasil);
  return hasil;
}

// tinggi bukit per arah pandang: bila darat (lereng) berada di BELAKANG pantai (kamera di sisi laut, seperti Google Earth)
// bukit digambar setinggi aslinya; bila lereng berada di DEPAN pantai (kamera di sisi darat) bukit dipendekkan agar
// pantai, jalan & warung tetap terbaca; muka batu hanya bila menghadap kamera.
const pilihBukit = (o, X, Y, P) => {
  const [X2, Y2] = P(o.x + o.bukit.nx * 10, o.y + o.bukit.ny * 10);
  const sy = (Y2 - Y) / (Math.hypot(X2 - X, Y2 - Y) || 1); // < 0: darat menjauh dari kamera
  const t = Math.min(1, Math.max(0, (0.3 - sy) / 0.6)), batas = 30;
  const h = o.bukit.h <= batas ? o.bukit.h : batas + (o.bukit.h - batas) * t;
  const hb = TINGGI_BUKIT.reduce((m, v) => (Math.abs(v - h) < Math.abs(m - h) ? v : m), TINGGI_BUKIT[0]);
  const v = Math.abs(Math.round(o.x * 7 + o.y * 3)) % 3;
  return `bk${t > 0.4 ? o.bukit.batu : 0}_${hb}_${v}_${o.bukit.nada}`;
};
for (const a of ARAH) {
  const kunci = ISO.kunciTampilan(a, pilihMiring.k);
  const { m, w, h } = semuaArah[kunci];
  const P = ISO.proyektor(m);
  const isi = [];
  // Jalan & bangunan usaha harus terbaca (permintaan pengguna, 4 Des 2026): pohon/semak yang tajuknya menutupi jalan
  // (jalur ke pantai & semua jalan OSM) atau bangunan UMKM/penginapan hasil survei pada arah pandang ini disingkirkan;
  // pohon di belakang jalan/bangunan tetap, sehingga hutan tetap rimbun tetapi jalan & warung tidak tertutup.
  // Titik yang dilindungi diproyeksikan ke layar lalu dikelompokkan per sel 24 px agar pemeriksaan cepat.
  const SEL = 24, selTerlihat = new Map();
  const lindungi = (q) => { if (!diPulau(q)) return; const [x, y] = P(q[0], q[1]), k = `${Math.floor(x / SEL)},${Math.floor(y / SEL)}`;
    (selTerlihat.get(k) || selTerlihat.set(k, []).get(k)).push([x, y]); };
  for (const gr of [jalur, ...(jalur2 ? [jalur2] : []), ...jalurCabang.map((c) => c.g), ...JEMBATAN_KAYU.map((j) => j.g), ...jalanNyata.map((j) => j.garis), ...(NY ? [] : jalanDesa)]) for (const q of densify(gr, 4)) lindungi(q);
  for (const z of GAZEBO_JEMBATAN) for (const [u, v] of [[0, 0], [-6, -6], [6, -6], [6, 6], [-6, 6]]) lindungi([z.c[0] + u, z.c[1] + v]);
  for (const gd of daftarGedung) if (gd.survei || gd.khusus) { lindungi(gd.c); for (const q of densify([...gd.poly, gd.poly[0]], 4)) lindungi(q); }
  const menutupiJalur = (o, X, Y, sk) => {
    const u = ukuranTumbuhan[o.id]; if (!u) return false;
    // ruangPohon (unit layar, bawaan 9): Tanjung Layar lebih lega (permintaan pengguna, 4 Des 2026)
    const m = PETA.ruangPohon ?? 9, xa = X + sk * u.x0 * 0.95 - m, xb = X + sk * u.x1 * 0.95 + m, ya = Y + sk * kt * u.y0 - m, yb = Y + 3;
    for (let cx = Math.floor(xa / SEL); cx <= Math.floor(xb / SEL); cx++) for (let cy = Math.floor(ya / SEL); cy <= Math.floor(yb / SEL); cy++)
      for (const [x, y] of selTerlihat.get(`${cx},${cy}`) || []) if (x > xa && x < xb && y > ya && y < yb) return true;
    return false;
  };
  let disingkirkan = 0;
  const objekPenting = []; // kotak layar objek yang tidak boleh ditutup penanda JPG (payung, perahu, kios, batu layar, …)
  const PENTING = /^(u\d+|k\d+|perahu2|kapal|nel\d|batulayar|gigihiu|goalangir|tbg\d|dtb\d|karangbokor|gazebo|ayunan|selancar|bus2?|m\d)$/;
  // objek berdiri (pohon, orang, payung, kendaraan, perahu…) tetap tegak di layar; hanya yang di pulau
  for (let o of [...spriteLaut, ...sprite]) {
    if (!diPulau([o.x, o.y])) continue;
    if (karangPoly.length && /^(selancar|kapal|perahu2|renang\d+|banana)$/.test(o.id) && karangPoly.some((kp) => inside([o.x, o.y], kp))) continue;
    const [X, Y] = P(o.x, o.y);
    const sk = o.s * 0.85, r2 = (v) => Math.round(v * 100) / 100;
    if (o.bukit) o = { ...o, id: pilihBukit(o, X, Y, P) };
    if (menutupiJalur(o, X, Y, sk)) { disingkirkan++; continue; }
    if (PENTING.test(o.id)) { const b2 = o.id === "batulayar" ? [40, 110] : o.id === "goalangir" ? [46, 60] : /^tbg/.test(o.id) ? [50, 120] : o.id === "karangbokor" ? [60, 70] : /^dtb/.test(o.id) ? [20, 50] : o.id === "gigihiu" ? [30, 50] : [12, 22];
      objekPenting.push([Math.round(X - b2[0] * sk), Math.round(Y - b2[1] * sk * kt), Math.round(X + b2[0] * sk), Math.round(Y + 2)]); }
    isi.push([Y, `<use href="#${o.id}" transform="translate(${f1(X)} ${f1(Y)}) scale(${r2(sk)}${kt === 1 ? "" : ` ${r2(sk * kt)}`})"/>`]);
    // pohon di atas bukit tebing = gambar pohon biasa (pengguna, 8 Des 2026), berdiri di puncak potongan lereng;
    // potongan dinding batu polos (baris bawah) tanpa pohon. Pohon yang menutupi jalan/warung tetap disingkirkan.
    if (o.bukit) {
      const [, b, hb] = o.id.match(/^bk(\d)_(\d+)_/), acak = Math.abs(Math.sin(o.x * 12.9898 + o.y * 78.233) * 43758.5453) % 1;
      if (b !== "1") {
        const idp = acak < 0.8 ? ids.pohon[Math.floor(acak * 1000) % ids.pohon.length] : ids.kelapa[Math.floor(acak * 1000) % ids.kelapa.length];
        const idxPotong = isi.length - 1; let adaPohon = false;
        const pasang = (id2, x2, y2, urut) => {
          for (const idc of [id2, ids.semak[Math.floor(acak * 100) % ids.semak.length]]) // terlalu menutupi jalan → semak
            if (!menutupiJalur({ id: idc }, x2, y2, sk)) { isi.push([Y + urut, `<use href="#${idc}" transform="translate(${f1(x2)} ${f1(y2)}) scale(${r2(sk)}${kt === 1 ? "" : ` ${r2(sk * kt)}`})"/>`]); adaPohon = true; return; }
        };
        const h0 = Number(hb) - (b === "2" ? 7 : 3);
        // pohon kedua di tengah lereng (hutan rapat di muka lereng), lalu pohon di puncak potongan
        if (b === "0" && h0 > 28) pasang(ids.pohon[Math.floor(acak * 7919) % ids.pohon.length], X - (acak - 0.5) * 10 * sk, Y - h0 * 0.5 * sk * kt, 0.005);
        pasang(idp, X + (acak - 0.5) * 8 * sk, Y - h0 * sk * kt, 0.01);
        if (b === "0" && !adaPohon) isi.splice(idxPotong, 1); // lereng hutan tanpa pohon (pohonnya menutupi jalan/warung) = bidang hijau polos → tidak digambar
      }
    }
  }
  // tebing turun (Karang Bokor): dari bibir dataran (garis pantai) menggantung ke laut, hanya sisi yang menghadap kamera;
  // diurutkan bersama objek lain menurut bibir atasnya sehingga gazebo/pohon di dataran tetap di atas tebing
  for (const tt of PETA.tebingTurun || []) {
    const g = densify(pts(tt.garis), 6), Dh = tt.tinggi * kt;
    let jalan = 0; // panjang layar kumulatif: tekstur bersambung antar-potongan (tanpa garis-garis tegak)
    for (let i = 1; i < g.length; i++) {
      const a = g[i - 1], b = g[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; // garis pantai berarah dengan laut di kanan → normal ke laut
      const A = P(a[0], a[1]), Bq = P(b[0], b[1]), N = P(mx + nx * 10, my + ny * 10), M0 = P(mx, my);
      const sy = (N[1] - M0[1]) / (Math.hypot(N[0] - M0[0], N[1] - M0[1]) || 1);
      if (sy <= -0.05) continue; // muka membelakangi kamera (tertutup dataran)
      const quad = [A, Bq, [Bq[0], Bq[1] + Dh], [A[0], A[1] + Dh]];
      const d = quad.map(([x, y], k) => `${k ? "L" : "M"}${f1(x)} ${f1(y)}`).join("") + "Z";
      const L2 = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]) || 1, ux = (Bq[0] - A[0]) / L2, uy = (Bq[1] - A[1]) / L2, geser = jalan % LUKIS_PULAU.w, id = `ctt${i}_${Math.round(A[0])}_${Math.round(A[1])}`;
      jalan += L2;
      let isiF = "";
      for (let k = -geser; k < L2; k += LUKIS_PULAU.w) isiF += `<use href="#tpl" transform="matrix(${f1(ux * 100) / 100} ${f1(uy * 100) / 100} 0 ${f1((Dh / 170) * 1000) / 1000} ${f1(A[0] + ux * k)} ${f1(A[1] + uy * k)})"/>`;
      const gelap = Math.max(0, 0.35 - sy * 0.35);
      isi.push([Math.max(A[1], Bq[1]) + 0.5, `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${isiF}<path d="${d}" fill="url(#gKakiPulau)"/><path d="${d}" fill="#1E1A16" opacity="${f1(gelap)}"/></g><path d="M${f1(A[0])} ${f1(A[1])}L${f1(Bq[0])} ${f1(Bq[1])}" stroke="#5E9A45" stroke-width="2.4" stroke-linecap="round"/>`]);
    }
  }
  // bangunan diekstrusi dari jejak asli
  // rumah biasa (1–2 lantai, beratap seng) = gambar rumah dari pengguna; bangunan khusus & usaha tetap diekstrusi
  for (const g of daftarGedung) if (diPulau(g.c)) isi.push([P(g.c[0], g.c[1])[1] + 2, gambarGedung(g, P)]);
  // rangka jembatan busur biru di atas lantai jembatan
  if (jembatan && diPulau(jembatan.a)) isi.push(...ISO.jembatanBusur(jembatan.a, jembatan.b, P, { tinggi: 22 * kt, warna: WARNA_JEMBATAN }));
  // pagar jembatan kecil (abu-abu, rendah)
  for (const jk of jembatanKecil) if (diPulau([(jk.a[0] + jk.b[0]) / 2, (jk.a[1] + jk.b[1]) / 2])) isi.push(...ISO.jembatanBusur(jk.a, jk.b, P, { lebar: jk.lebar, tinggi: 0, ruas: 8, warna: ["#E9EDF0", "#7D8792"] }));
  // pagar kayu di bibir tebing (tidak di ruas yang bertemu jembatan kayu)
  for (const gp of (PETA.pagarTebing || []).map(pts)) {
    let ruas = [];
    const tulis = () => { if (ruas.length > 1) isi.push(...ISO.pagarKayu(ruas, P, kt)); ruas = []; };
    for (const q of densify(gp, 6)) { if (!diPulau(q) || JEMBATAN_KAYU.some((j) => distLine(q, j.g) < 10)) tulis(); else ruas.push(q); }
    tulis();
  }
  // jembatan kayu panggung & gazebo di atasnya
  for (const j of JEMBATAN_KAYU) if (diPulau(j.g[0])) isi.push(...ISO.jembatanKayu(j.g, j.tinggi, P, kt, { tangga: j.tangga }));
  for (const z of GAZEBO_JEMBATAN) if (diPulau(z.c)) isi.push(ISO.gazeboJembatan(z.c, z.sudut, P, kt, { z: z.z }));
  console.log(`  ${a}°: ${disingkirkan} pohon/semak penutup jalan & bangunan usaha disingkirkan`);
  isi.sort((u, v) => u[0] - v[0]);
  const inti = semuaArah[kunci].inti;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<!-- Dibuat oleh tools/gen-ilustrasi.mjs (isometrik), jangan edit manual. Arah pandang ${a}°, sudut kamera ${pilihMiring.id}. -->
<defs>${defs.join("\n")}${ISO.defsIso()}${defsAwan}${LUKIS_PULAU ? LUKIS_PULAU.defs : ""}${pulau ? `<clipPath id="cPulau"><path d="${smooth(pulau, true)}"/></clipPath>` : ""}</defs>
${pulau ? lapisPulau(P).belakang : `<rect width="${w}" height="${h}" fill="#3F86C4"/>`}
${pulau ? lapisPulau(P).tepi : ""}
<g transform="matrix(${m.join(" ")})"${pulau ? ` clip-path="url(#cPulau)"` : ""}>${dasar}</g>
<g>${isi.map((i) => i[1]).join("")}</g>
${pulau ? lapisPulau(P).depan : ""}
</svg>`;
  fs.writeFileSync(path.join(DIR, `${AWALAN}${kunci}.svg`), svg);
  fs.writeFileSync(path.join(DIR, `${AWALAN}${kunci}.json`), JSON.stringify({ arah: a, miring: pilihMiring.id, m, w, h, inti, peta: ID_PETA }));
  // hambatan (unit layar gambar ini) untuk peta unduhan JPG (tools/gen-peta-gambar.mjs): penanda bernomor dijauhkan dari
  // jalan & bangunan agar keduanya tetap terlihat. jalan = [lebar, titik…]; gedung = kotak [x0, y0, x1, y1] termasuk atapnya.
  if (kunci === "225" || kunci === String(PETA.config?.arahAwal ?? 225)) { // tampilan peta unduhan JPG
    const r = (v) => Math.round(v);
    const jalan = [jalur, ...(jalur2 ? [jalur2] : []), ...jalanNyata.map((j) => j.garis)].map((gr, i) => {
      const lebar = i === 0 || (jalur2 && i === 1) ? 20 : jalanNyata[i - (jalur2 ? 2 : 1)]?.lebar || 14;
      const pts = densify(gr, 8).filter(diPulau).map((q) => P(q[0], q[1]));
      return pts.length ? [lebar * 0.75, ...pts.flatMap(([x, y]) => [r(x), r(y)])] : null;
    }).filter(Boolean);
    const gedung = daftarGedung.filter((gd) => diPulau(gd.c)).map((gd) => {
      const pp = gd.poly.map(([x, y]) => P(x, y)), xs = pp.map((q) => q[0]), ys = pp.map((q) => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys);
      return [r(x0), r(Math.min(...ys) - (x1 - x0) * 0.6 * kt), r(x1), r(y1)];
    });
    fs.writeFileSync(path.join(DIR, `${AWALAN}${kunci}-hambatan.json`), JSON.stringify({ jalan, gedung: [...gedung, ...objekPenting] }));
  }
  console.log(`assets/ilustrasi/${AWALAN}${kunci}.svg  ${w}×${h}  ${(svg.length / 1024).toFixed(0)} KB`);
}

// parameter proyeksi untuk aplikasi (Leaflet CRS khusus) — selalu lengkap 8 arah
// Peta selain Ciantir: js/iso-<id>.js (window.ISO_<ID>); pilihan sudut kamera hanya yang SVG-nya sudah dibuat
const miringAda = ISO.MIRING.filter(({ k }) => ID_PETA === "ciantir" || fs.existsSync(path.join(DIR, `${AWALAN}${ISO.kunciTampilan(225, k)}.svg`)));
fs.writeFileSync(path.join(ROOT, ID_PETA === "ciantir" ? "js/iso.js" : `js/iso-${ID_PETA}.js`), `/* Dibuat oleh tools/gen-ilustrasi.mjs — parameter proyeksi isometrik per arah pandang. */
window.${ID_PETA === "ciantir" ? "ISO" : "ISO_" + ID_PETA.toUpperCase().replace(/-/g, "_")} = ${JSON.stringify({ U, KY, barat: B.barat, mercN: merc(B.utara), S0: ISO.S0,
  miring: miringAda.map(({ id, k }) => ({ id, akhiran: ISO.akhiranMiring(k) })), miringAwal: ISO.MIRING.find((m) => m.k === ISO.ISO_K).id,
  arah: Object.fromEntries(Object.entries(semuaArah).filter(([kunci]) => miringAda.some(({ k }) => kunci.endsWith(ISO.akhiranMiring(k) || "") && (ISO.akhiranMiring(k) ? true : !/-t\d+$/.test(kunci))))) })};
`);
console.log(`${sprite.length + spriteLaut.length} objek berdiri, ${daftarGedung.length} bangunan isometrik`);
