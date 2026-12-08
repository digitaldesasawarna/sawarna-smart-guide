/*
 * Proyeksi isometrik (dimetrik 2:1, gaya Icograms / Rod Hunt) dan ekstrusi bangunan dari jejak asli.
 *
 * Koordinat peta (unit generator, y ke selatan) → layar isometrik untuk arah pandang `a`
 * (arah yang dihadapi = atas layar): putar sebesar −a, lalu tekan sumbu y menjadi 0,5.
 *   X = A·x + C·y + E,  Y = B·x + D·y + F
 * Matriks yang sama dipakai Leaflet (js/iso.js) sehingga marker & GPS tetap tepat.
 */
import { f1, ATAP, DINDING } from "./simbol.mjs";

export const ISO_K = 0.5;     // tekanan vertikal (2:1) = sin(sudut kamera 30°), tampilan bawaan
// pilihan sudut kamera (tilt): nilai = sin(sudut elevasi). Tiap pilihan punya set tile sendiri.
export const MIRING = [
  { id: "rendah", k: 0.38 },  // ±22°, lebih landai
  { id: "sedang", k: ISO_K }, // 30°, bawaan
  { id: "tinggi", k: 0.68 },  // ±43°, lebih dari atas
];
export const akhiranMiring = (k) => (k === ISO_K ? "" : `-t${Math.round(k * 100)}`);
export const kunciTampilan = (a, k = ISO_K) => `${a}${akhiranMiring(k)}`;
// tinggi benda tegak mengikuti cos(sudut kamera), relatif terhadap tampilan bawaan
export const faktorTinggi = (k) => Math.cos(Math.asin(k)) / Math.cos(Math.asin(ISO_K));
export const S0 = 0.932;      // piksel per unit pada zoom 18 (sama dengan versi sebelumnya)
const PAD = 90;

export function matriks(a, W, H, K = ISO_K) {
  const t = (-a * Math.PI) / 180, cs = Math.cos(t), sn = Math.sin(t), cx = W / 2, cy = H / 2;
  const mentah = (x, y) => [cs * (x - cx) - sn * (y - cy), K * (sn * (x - cx) + cs * (y - cy))];
  const sd = [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => mentah(x, y));
  const minX = Math.min(...sd.map((p) => p[0])) - PAD, maxX = Math.max(...sd.map((p) => p[0])) + PAD;
  const minY = Math.min(...sd.map((p) => p[1])) - PAD * 1.4, maxY = Math.max(...sd.map((p) => p[1])) + PAD;
  const m = [cs, K * sn, -sn, K * cs, -cs * cx + sn * cy - minX, -K * (sn * cx + cs * cy) - minY];
  return { m: m.map((v) => Math.round(v * 1e6) / 1e6), w: Math.round(maxX - minX), h: Math.round(maxY - minY) };
}
export const proyektor = ([A, B, C, D, E, F]) => (x, y) => [A * x + C * y + E, B * x + D * y + F];

// ---------------------------------------------------------------- bantu warna
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const keHex = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const terang = (c, k) => keHex(hex(c).map((v) => v + (k > 0 ? (255 - v) * k : v * k)));
const hashAngka = (n) => { let h = 2166136261; for (const ch of String(n)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const d = (p) => p.map(([x, y], i) => `${i ? "L" : "M"}${f1(x)} ${f1(y)}`).join("") + "Z";
const GARIS = `stroke="#26313D" stroke-opacity=".42" stroke-width=".7" stroke-linejoin="round"`;
// cahaya dari kiri atas layar: bidang menghadap kiri lebih terang
const bayangBidang = (warna, nx, ny) => {
  const l = Math.hypot(nx, ny) || 1;
  return terang(warna, (-nx / l) * 0.12 - (ny / l < 0.3 ? 0.06 : 0) - 0.04);
};

/*
 * Bangunan isometrik dari jejak OSM.
 * g: { poly (unit peta), c, jenis: aula|klinik|penginapan|minimarket|rumahKayu|panggung|papanNama, atap, id }, P: proyektor
 * (rumah, masjid, warung/kios, gazebo kini bergambar: tools/ilustrasi/pohon-gambar.mjs)
 */
export function gedung(g, P, TENDA, kt = 1) {
  if (g.jenis === "panggung") return panggung(g, P, kt);
  if (g.jenis === "papanNama") return papanNama(g, P, kt);
  if (g.jenis === "posTiket") return posTiket(g, P, kt);
  if (g.jenis === "gapuraGL") return gapuraGL(g, P, kt);
  const r = hashAngka(g.id);
  const base = g.poly.map(([x, y]) => P(x, y));
  const n = base.length;
  const c = base.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  const toko = MINIMARKET[g.jenis];
  const h = (toko ? 14 : { rumah2: 19, penginapan: 19, seng: 9, rumahKayu: 10, aula: 18, klinik: 12 }[g.jenis] ?? 11) * kt;
  const dinding = g.jenis === "aula" ? "#F2ECDD" : g.jenis === "klinik" ? "#FBFBF8" : toko ? "#F6F4EF" : g.jenis === "rumahKayu" ? "#94704F" : g.jenis === "penginapan" ? "#F7F1E4" : DINDING[Math.floor(r * DINDING.length)];
  const tenda = TENDA[Math.floor(r * TENDA.length)];
  const atap = g.jenis === "aula" ? ["#3F8F84", "#33766D", "#285E57"] // Gedung TIC: atap pelana toska
    : g.jenis === "klinik" ? ["#E6EBEF", "#CDD5DC", "#AEB8C1"] // pos kesehatan: atap abu terang
    : toko ? ["#E3E6E9", "#CDD2D7", "#B4BBC2"]
    : g.jenis === "rumahKayu" ? ["#737B84", "#5E656D", "#4A5057"]
    : g.jenis === "penginapan" ? ["#5FA97A", "#4E8F66", "#3E7553"] // atap hijau: penginapan hasil survei
    : ATAP[g.jenis === "seng" ? "seng" : g.atap] || ATAP.terakota;
  let s = `<path d="${d(base.map(([x, y]) => [x + 5, y + 2.5]))}" fill="#152638" opacity=".2"/>`;

  // dinding yang menghadap penonton, dari belakang ke depan
  const dindingTampak = [];
  for (let k = 0; k < n; k++) {
    const p = base[k], q = base[(k + 1) % n];
    let nx = q[1] - p[1], ny = -(q[0] - p[0]);
    if (nx * ((p[0] + q[0]) / 2 - c[0]) + ny * ((p[1] + q[1]) / 2 - c[1]) < 0) { nx = -nx; ny = -ny; }
    if (ny <= 0.02 * Math.hypot(nx, ny)) continue;
    dindingTampak.push({ p, q, nx, ny, z: (p[1] + q[1]) / 2 });
  }
  dindingTampak.sort((u, v) => u.z - v.z);
  for (const w of dindingTampak) {
    const { p, q } = w, warna = bayangBidang(dinding, w.nx, w.ny);
    s += `<path d="${d([p, q, [q[0], q[1] - h], [p[0], p[1] - h]])}" fill="${warna}" ${GARIS}/>`;
    const pj = Math.hypot(q[0] - p[0], q[1] - p[1]);
    // potongan dinding setinggi y0..y1, sepanjang t0..t1
    const bidang = (t0, t1, y0, y1) => {
      const a0 = [p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0], a1 = [p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1];
      return d([[a0[0], a0[1] - y0], [a1[0], a1[1] - y0], [a1[0], a1[1] - y1], [a0[0], a0[1] - y1]]);
    };
    if (toko) { // minimarket: kaca lebar + papan nama bergaris warna di atasnya
      if (pj >= 7) s += `<path d="${bidang(0.08, 0.92, 0.8, h * 0.6)}" fill="#5F86A8" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/>`;
      const pita = toko.length, y0 = h * 0.66;
      toko.forEach((c, i) => { s += `<path d="${bidang(0, 1, y0 + ((h - y0) * i) / pita, y0 + ((h - y0) * (i + 1)) / pita)}" fill="${bayangBidang(c, w.nx, w.ny)}"/>`; });
      continue;
    }
    if (g.jenis === "rumahKayu") { // dinding papan kayu berjajar tegak (foto survei pintu masuk)
      let bilah = "";
      for (let t = 0.06; t < 1; t += Math.max(0.05, 2.4 / Math.max(pj, 1))) {
        const a = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        bilah += `M${f1(a[0])} ${f1(a[1] - 0.5)}V${f1(a[1] - h + 1)}`;
      }
      s += `<path d="${bilah}" stroke="#5E4330" stroke-width=".7" opacity=".7"/>`;
      if (pj >= 9) s += `<path d="${bidang(0.38, 0.62, 0, h * 0.75)}" fill="#3F4A55" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>`;
      continue;
    }
    if (g.jenis === "klinik" && pj >= 6) { // pos kesehatan: palang merah di tengah dinding + pintu
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ux = (q[0] - p[0]) / pj, uy = (q[1] - p[1]) / pj, k = Math.min(3.2, pj * 0.18), yc = h * 0.62;
      const titik = (a, b) => `${f1(m[0] + ux * a)} ${f1(m[1] + uy * a - yc - b)}`;
      s += `<path d="M${titik(-k * 0.35, k)}L${titik(k * 0.35, k)}L${titik(k * 0.35, k * 0.35)}L${titik(k, k * 0.35)}L${titik(k, -k * 0.35)}L${titik(k * 0.35, -k * 0.35)}L${titik(k * 0.35, -k)}L${titik(-k * 0.35, -k)}L${titik(-k * 0.35, -k * 0.35)}L${titik(-k, -k * 0.35)}L${titik(-k, k * 0.35)}L${titik(-k * 0.35, k * 0.35)}Z" fill="#D9353B"/>`;
      continue;
    }
    if (g.jenis === "aula" && pj >= 7) { // aula: jendela kaca tinggi + pintu lebar di sisi depan
      const jml = Math.max(2, Math.floor(pj / 8));
      for (let j = 0; j < jml; j++) {
        const t0 = (j + 0.22) / jml, t1 = (j + 0.78) / jml;
        const pintu = j === Math.floor(jml / 2) && w.nx * w.nx < w.ny * w.ny * 4;
        const a0 = [p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0], a1 = [p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1];
        const ya = pintu ? 0 : h * 0.2, yb = h * 0.78;
        s += `<path d="${d([[a0[0], a0[1] - ya], [a1[0], a1[1] - ya], [a1[0], a1[1] - yb], [a0[0], a0[1] - yb]])}" fill="${pintu ? "#5B7F95" : "#8DB6D3"}" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/>`;
      }
      continue;
    }
    // jendela & pintu (bangunan kecil cukup satu deret)
    if (pj < 7) continue;
    const lantai = g.jenis === "rumah2" || g.jenis === "penginapan" ? 2 : 1, jml = Math.max(1, Math.floor(pj / 9));
    for (let L = 0; L < lantai; L++) {
      const y0 = h * (L + 0.32) / lantai, y1 = h * (L + 0.72) / lantai;
      for (let j = 0; j < jml; j++) {
        const t0 = (j + 0.32) / jml, t1 = (j + 0.68) / jml;
        const a0 = [p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0], a1 = [p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1];
        const pintu = L === 0 && j === Math.floor(jml / 2) && w.nx * w.nx < w.ny * w.ny * 4;
        const ya = pintu ? 0 : y0;
        s += `<path d="${d([[a0[0], a0[1] - ya], [a1[0], a1[1] - ya], [a1[0], a1[1] - y1], [a0[0], a0[1] - y1]])}" fill="${pintu ? "#8A5A36" : "#7FA9CC"}" stroke="#fff" stroke-opacity=".6" stroke-width=".5"/>`;
      }
    }
  }

  // atap
  const top = base.map(([x, y]) => [x, y - h]);
  if (toko) { // atap datar beton dengan dinding tepi (parapet)
    s += `<path d="${d(top)}" fill="${atap[0]}" ${GARIS}/>`;
    s += `<path d="${d(top.map(([x, y]) => [c[0] + (x - c[0]) * 0.86, (y - (c[1] - h)) * 0.86 + c[1] - h]))}" fill="${atap[2]}" opacity=".45"/>`;
    return s;
  }
  if (n === 4) {
    const pm = g.poly, len = (i, j) => Math.hypot(pm[j][0] - pm[i][0], pm[j][1] - pm[i][1]);
    const panjang01 = len(0, 1) >= len(1, 2);
    const [i0, i1, i2, i3] = panjang01 ? [0, 1, 2, 3] : [1, 2, 3, 0]; // sisi panjang: i0–i1 & i2–i3
    const pendek = Math.min(len(0, 1), len(1, 2));
    const naik = (pendek * 0.42 + 3) * kt;
    const mid = (u, v) => [(top[u][0] + top[v][0]) / 2, (top[u][1] + top[v][1]) / 2 - naik];
    let R1 = mid(i1, i2), R2 = mid(i3, i0);
    if (g.jenis !== "rumah2" && g.jenis !== "aula") { // limas: bubungan dipendekkan
      const kt = 0.28; const a = R1, b = R2;
      R1 = [a[0] + (b[0] - a[0]) * kt, a[1] + (b[1] - a[1]) * kt];
      R2 = [b[0] + (a[0] - b[0]) * kt, b[1] + (a[1] - b[1]) * kt];
    }
    const bidang = [
      [top[i0], top[i1], R1, R2],      // sisi panjang 1
      [top[i2], top[i3], R2, R1],      // sisi panjang 2
      [top[i1], top[i2], R1],          // ujung 1
      [top[i3], top[i0], R2],          // ujung 2
    ].map((poly) => {
      const cz = poly.reduce((t, v) => t + v[1], 0) / poly.length;
      const e0 = poly[0], e1 = poly[1], mx = (e0[0] + e1[0]) / 2, my = (e0[1] + e1[1]) / 2;
      return { poly, z: my, nx: mx - c[0], ny: my - (c[1] - h) + 0.001, cz };
    }).sort((u, v) => u.z - v.z);
    for (const b of bidang) {
      const tl = Math.hypot(b.nx, b.ny) || 1;
      const k = (-b.nx / tl) * 0.14 + (b.ny / tl) * 0.06;
      s += `<path d="${d(b.poly)}" fill="${terang(atap[0], k - 0.02)}" ${GARIS}/>`;
    }
    s += `<path d="M${f1(R1[0])} ${f1(R1[1])}L${f1(R2[0])} ${f1(R2[1])}" stroke="#fff" stroke-opacity=".5" stroke-width=".9"/>`;
  } else {
    s += `<path d="${d(top)}" fill="${atap[1]}" ${GARIS}/>`;
    s += `<path d="${d(top.map(([x, y]) => [c[0] + (x - c[0]) * 0.8, (y - (c[1] - h)) * 0.8 + c[1] - h]))}" fill="${atap[0]}" opacity=".7"/>`;
  }
  return s;
}

/*
 * Panggung terbuka bertribun (foto Street View di depan Gedung TIC): lantai beton rendah berundak di sisi
 * depan, dinding latar miring berlapis keramik kuning di sisi g.belakang, dan tugu putih di ujung yang tinggi.
 */
function panggung(g, P, kt) {
  const base = g.poly.map(([x, y]) => P(x, y)), n = base.length;
  const c = base.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  const h = 3.5 * kt, BETON = "#D9D5CA", ATAS = "#E6E3DA";
  let s = `<path d="${d(base.map(([x, y]) => [x + 4, y + 2]))}" fill="#152638" opacity=".16"/>`;
  // dinding latar (keramik kuning) berdiri di tepi g.belakang, tinggi menurun dari ujung a ke ujung b
  const ia = g.belakang, ib = (g.belakang + 1) % n, A = base[ia], Bp = base[ib];
  const ha = h + 17 * kt, hb = h + 6 * kt;
  const latar = () => {
    let t = `<path d="${d([[A[0], A[1] - h], [Bp[0], Bp[1] - h], [Bp[0], Bp[1] - hb], [A[0], A[1] - ha]])}" fill="#E4BE74" ${GARIS}/>`;
    let kisi = "";
    for (let k = 1; k < 8; k++) { const u = k / 8, x = A[0] + (Bp[0] - A[0]) * u, y = A[1] + (Bp[1] - A[1]) * u; kisi += `M${f1(x)} ${f1(y - h)}V${f1(y - h - (ha - h) * (1 - u) - (hb - h) * u)}`; }
    for (let k = 1; k < 4; k++) { const v = k / 4; kisi += `M${f1(A[0])} ${f1(A[1] - h - (ha - h) * v)}L${f1(Bp[0])} ${f1(Bp[1] - h - (hb - h) * v)}`; }
    t += `<path d="${kisi}" stroke="#C99D52" stroke-width=".5" opacity=".8"/>`;
    // tugu putih di ujung yang tinggi
    t += `<rect x="${f1(A[0] - 3)}" y="${f1(A[1] - ha - 9 * kt)}" width="6" height="${f1(ha + 9 * kt)}" fill="#F1EEE6" ${GARIS}/>`;
    t += `<path d="M${f1(A[0] - 4)} ${f1(A[1] - ha - 9 * kt)}L${f1(A[0])} ${f1(A[1] - ha - 14 * kt)}L${f1(A[0] + 4)} ${f1(A[1] - ha - 9 * kt)}Z" fill="#4A4F57"/>`;
    return t;
  };
  const latarDiBelakang = (A[1] + Bp[1]) / 2 <= c[1];
  if (latarDiBelakang) s += latar();
  // sisi lantai beton yang menghadap penonton + undakan di sisi depan (berseberangan dengan latar)
  for (let k = 0; k < n; k++) {
    const p = base[k], q = base[(k + 1) % n];
    let nx = q[1] - p[1], ny = -(q[0] - p[0]);
    if (nx * ((p[0] + q[0]) / 2 - c[0]) + ny * ((p[1] + q[1]) / 2 - c[1]) < 0) { nx = -nx; ny = -ny; }
    if (ny <= 0.02 * Math.hypot(nx, ny)) continue;
    s += `<path d="${d([p, q, [q[0], q[1] - h], [p[0], p[1] - h]])}" fill="${bayangBidang(BETON, nx, ny)}" ${GARIS}/>`;
    if (k === (g.belakang + 2) % n) for (const y of [h * 0.33, h * 0.66]) s += `<path d="M${f1(p[0])} ${f1(p[1] - y)}L${f1(q[0])} ${f1(q[1] - y)}" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/>`;
  }
  const top = base.map(([x, y]) => [x, y - h]);
  s += `<path d="${d(top)}" fill="${ATAS}" ${GARIS}/>`;
  s += `<path d="M${f1(top[0][0] * 0.6 + top[2][0] * 0.4)} ${f1(top[0][1] * 0.6 + top[2][1] * 0.4)}l6 2l5 -1M${f1(top[1][0] * 0.5 + top[3][0] * 0.5)} ${f1(top[1][1] * 0.5 + top[3][1] * 0.5)}l-7 1" stroke="#B9B4A8" stroke-width=".5" fill="none"/>`; // retak tipis
  if (!latarDiBelakang) s += latar();
  return s;
}

/*
 * Tulisan "PANTAI CIANTIR" (foto Street View) atau g.teks (mis. "tanjung layar", papan g.subteks "LEBAK - BANTEN"): pelataran bertepi biru, dinding batu kali di tepi g.belakang
 * dengan papan "DESA SAWARNA", dan huruf merah besar berdiri di atas dinding. Huruf digambar di bidang dinding
 * (ikut perspektif isometrik) dan selalu terbaca dari kiri ke kanan.
 */
function papanNama(g, P, kt) {
  const base = g.poly.map(([x, y]) => P(x, y)), n = base.length;
  const c = base.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  const hp = 1.6 * kt, hd = 8 * kt, hh = 13 * kt; // tinggi pelataran, dinding, huruf
  let s = `<path d="${d(base.map(([x, y]) => [x + 4, y + 2]))}" fill="#152638" opacity=".14"/>`;
  // pelataran batu berbingkai biru
  s += `<path d="${d(base)}" fill="#3F6FB5"/>`;
  s += `<path d="${d(base.map(([x, y]) => [c[0] + (x - c[0]) * 0.94, c[1] + (y - c[1]) * 0.9 - hp]))}" fill="#A9A397"/>`;
  s += `<path d="${d(base.map(([x, y]) => [c[0] + (x - c[0]) * 0.94, c[1] + (y - c[1]) * 0.9 - hp]))}" fill="url(#pBatuKali)" opacity=".55"/>`;
  // dinding batu di tepi belakang
  let A = base[g.belakang], Bp = base[(g.belakang + 1) % n];
  if (Bp[0] < A[0]) [A, Bp] = [Bp, A]; // selalu kiri → kanan agar huruf terbaca
  const dinding = `<path d="${d([[A[0], A[1] - hp], [Bp[0], Bp[1] - hp], [Bp[0], Bp[1] - hp - hd], [A[0], A[1] - hp - hd]])}" fill="#8F897D" ${GARIS}/>
    <path d="${d([[A[0], A[1] - hp], [Bp[0], Bp[1] - hp], [Bp[0], Bp[1] - hp - hd], [A[0], A[1] - hp - hd]])}" fill="url(#pBatuKali)"/>
    <path d="M${f1(A[0])} ${f1(A[1] - hp - hd)}L${f1(Bp[0])} ${f1(Bp[1] - hp - hd)}" stroke="#3F6FB5" stroke-width="1.6"/>`;
  // bidang huruf: sumbu x mengikuti dinding di layar, sumbu y tegak
  const ux = (Bp[0] - A[0]), uy = (Bp[1] - A[1]), pj = Math.hypot(ux, uy) || 1;
  const sk = pj / 100; // teks digambar di ruang 100 unit sepanjang dinding
  const bidang = (x0, y0) => `matrix(${f1(ux / 100 * 100) / 100} ${f1(uy / 100 * 100) / 100} 0 1 ${f1(x0)} ${f1(y0)})`;
  void sk;
  const huruf = (dx, dy, warna) => `<text transform="${bidang(A[0] + dx, A[1] - hp - hd + dy)}" x="50" y="0" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="${f1(hh * 1.25)}" text-anchor="middle" textLength="96" lengthAdjust="spacingAndGlyphs" fill="${warna}">${g.teks || "PANTAI CIANTIR"}</text>`;
  const papan = `<g transform="${bidang(A[0], A[1] - hp - hd * 0.45)}"><rect x="38" y="-2.2" width="24" height="3.4" fill="#fff" stroke="#3F6FB5" stroke-width=".5"/><text x="50" y=".5" font-family="Arial, Helvetica, sans-serif" font-size="2.2" font-weight="700" text-anchor="middle" fill="#3F6FB5">${g.subteks || "DESA SAWARNA"}</text></g>`;
  s += dinding + papan + huruf(1.2, 0.8, "#A8323B") + huruf(0, 0, "#E5525C");
  return s;
}

/*
 * Bangun 3D sederhana di ruang lokal jejak (s sepanjang tepi 0→1, t sepanjang tepi 0→3, z tinggi unit):
 * balok-balok digambar dari yang terjauh ke terdekat, bidang samping hanya yang menghadap kamera, lalu atasnya.
 */
function ruang3D(g, P, kt) {
  const [p0, p1, , p3] = g.poly;
  const W = (s, t) => [p0[0] + (p1[0] - p0[0]) * s + (p3[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * s + (p3[1] - p0[1]) * t];
  const Q = (s, t, z) => { const [x, y] = P(...W(s, t)); return [x, y - z * kt]; };
  const dalam = (s, t) => P(...W(s, t))[1];
  // menghadap kamera bila arah normal (di peta) turun di layar
  const menghadap = (s, t, ds, dt) => dalam(s + ds * 0.01, t + dt * 0.01) - dalam(s, t) > 0;
  const balok = (s0, s1, t0, t1, z0, z1, warna, atas = null, garis = true) => {
    const G = garis ? GARIS : "";
    const sisi = [[[s0, t0], [s1, t0], 0, -1], [[s1, t0], [s1, t1], 1, 0], [[s1, t1], [s0, t1], 0, 1], [[s0, t1], [s0, t0], -1, 0]];
    let out = "";
    for (const [[as, at], [bs, bt], ds, dt] of sisi) {
      if (!menghadap((as + bs) / 2, (at + bt) / 2, ds, dt)) continue;
      const pts = [Q(as, at, z0), Q(bs, bt, z0), Q(bs, bt, z1), Q(as, at, z1)];
      const [m0, m1] = [Q((as + bs) / 2, (at + bt) / 2, z0), Q((as + bs) / 2 + ds * 0.05, (at + bt) / 2 + dt * 0.05, z0)];
      out += `<path d="${d(pts)}" fill="${bayangBidang(warna, m1[0] - m0[0], m1[1] - m0[1])}" ${G}/>`;
    }
    out += `<path d="${d([Q(s0, t0, z1), Q(s1, t0, z1), Q(s1, t1, z1), Q(s0, t1, z1)])}" fill="${atas || terang(warna, 0.12)}" ${G}/>`;
    return { svg: out, dalam: dalam((s0 + s1) / 2, (t0 + t1) / 2) };
  };
  const urut = (daftar) => daftar.sort((a, b) => a.dalam - b.dalam).map((o) => o.svg).join("");
  return { W, Q, dalam, menghadap, balok, urut };
}
// teks di bidang tegak antara titik layar A (kiri bawah) & B (kanan bawah), sumbu y tegak
const teksBidang = (A, B, y, teks, ukuran, warna, berat = 800, panjang = 88) => {
  if (B[0] < A[0]) [A, B] = [B, A];
  const ux = (B[0] - A[0]) / 100, uy = (B[1] - A[1]) / 100;
  return `<text transform="matrix(${f1(ux * 100) / 100} ${f1(uy * 100) / 100} 0 1 ${f1(A[0])} ${f1(A[1] + y)})" x="50" y="0" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="${berat}" font-size="${f1(ukuran)}" text-anchor="middle" textLength="${panjang}" lengthAdjust="spacingAndGlyphs" fill="${warna}">${teks}</text>`;
};
const BIRU_GL = "#2C9AD6", PUTIH_GL = "#F4F6F7";

// Pos Tiket Wisata Goa Langir (foto pengguna, 8 Des 2026): pendopo terbuka beratap pelana berlis biru, tiang putih
// bergaris biru, bilik loket putih di tengah, dinding rendah biru, tulisan merah "POS TIKET WISATA" di bawah atap
function posTiket(g, P, kt) {
  const R = ruang3D(g, P, kt), { Q, balok, menghadap } = R;
  let s = `<path d="${d([Q(-0.02, -0.04, 0), Q(1.02, -0.04, 0), Q(1.02, 1.04, 0), Q(-0.02, 1.04, 0)].map(([x, y]) => [x + 3, y + 2]))}" fill="#152638" opacity=".14"/>`;
  s += balok(0, 1, 0, 1, 0, 0.8, "#C9CDD0", "#ECEEEF").svg;
  const isi = [];
  for (const ss of [0.03, 0.5, 0.92]) for (const tt of [0.05, 0.89]) {
    isi.push(balok(ss, ss + 0.05, tt, tt + 0.06, 0.8, 9.5, PUTIH_GL, "#FFFFFF", false));
    for (const zb of [3, 6]) isi.push({ ...balok(ss - 0.004, ss + 0.054, tt - 0.004, tt + 0.064, zb, zb + 0.6, BIRU_GL, null, false), dalam: R.dalam(ss + 0.025, tt + 0.03) + 0.01 });
  }
  isi.push(balok(0.36, 0.7, 0.36, 0.82, 0.8, 7, "#F1F1EE", "#DDE3E8"));
  isi.push({ ...balok(0.36, 0.7, 0.36, 0.82, 6.2, 7, BIRU_GL), dalam: R.dalam(0.53, 0.59) + 0.02 });
  isi.push(balok(0.72, 0.96, 0.72, 0.94, 0.8, 2.6, BIRU_GL));
  s += R.urut(isi);
  // atap pelana: bubungan sepanjang s di t = .5, lis biru
  const eave = 9.5, puncak = 13, s0 = -0.08, s1 = 1.08, ta = -0.1, tb = 1.1;
  const gable = (ss) => [Q(ss, ta, eave), Q(ss, tb, eave), Q(ss, 0.5, puncak)];
  for (const [ss, ds] of [[s0, -1], [s1, 1]]) if (menghadap(ss, 0.5, ds, 0)) {
    s += `<path d="${d(gable(ss))}" fill="#F5F5F2" stroke="${BIRU_GL}" stroke-width="1.6" stroke-linejoin="round"/>`;
    const A = Q(ss, 0.22, eave + 0.6), B = Q(ss, 0.78, eave + 0.6);
    s += `<path d="${d([A, B, [B[0], B[1] - 1.6 * kt], [A[0], A[1] - 1.6 * kt]])}" fill="#FFFFFF"/>` + teksBidang(A, B, -0.3 * kt, "POS TIKET WISATA", 1.3 * kt, "#D63A3A", 800, 92);
  }
  const bidang = [[ta, -1], [tb, 1]].map(([tt, dt]) => ({ tt, dt, depan: menghadap(0.5, tt, 0, dt) }));
  bidang.sort((a, b) => a.depan - b.depan);
  for (const { tt } of bidang) {
    const pts = [Q(s0, tt, eave), Q(s1, tt, eave), Q(s1, 0.5, puncak), Q(s0, 0.5, puncak)];
    s += `<path d="${d(pts)}" fill="#E3E8EC" ${GARIS}/><path d="M${f1(pts[0][0])} ${f1(pts[0][1])}L${f1(pts[1][0])} ${f1(pts[1][1])}" stroke="${BIRU_GL}" stroke-width="1.8"/>`;
    s += `<path d="M${f1(pts[0][0])} ${f1(pts[0][1])}L${f1(pts[3][0])} ${f1(pts[3][1])}M${f1(pts[1][0])} ${f1(pts[1][1])}L${f1(pts[2][0])} ${f1(pts[2][1])}" stroke="${BIRU_GL}" stroke-width="1.4"/>`;
  }
  return s;
}

// Gapura "Selamat Datang Di Wisata Goa Langir" (foto pengguna, 8 Des 2026): sepasang tiang putih bergaris biru
// berkaki batu di tiap sisi jalan, balok papan putih bertulisan merah, tutup & lis biru
function gapuraGL(g, P, kt) {
  const R = ruang3D(g, P, kt), { Q, balok, menghadap } = R;
  const isi = [];
  for (const [t0, t1] of [[0, 0.09], [0.1, 0.19], [0.81, 0.9], [0.91, 1]]) {
    isi.push(balok(0.1, 0.9, t0, t1, 0, 1.6, "#A7ACAF", null, false));
    isi.push({ ...balok(0.15, 0.85, t0 + 0.005, t1 - 0.005, 1.6, 10, PUTIH_GL, "#FFFFFF", false), dalam: R.dalam(0.5, (t0 + t1) / 2) + 0.01 });
    for (const zb of [4, 7]) isi.push({ ...balok(0.14, 0.86, t0 + 0.002, t1 - 0.002, zb, zb + 0.35, BIRU_GL, null, false), dalam: R.dalam(0.5, (t0 + t1) / 2) + 0.02 });
  }
  let s = R.urut(isi);
  s += balok(-0.05, 1.05, -0.04, 1.04, 9.6, 10.2, BIRU_GL).svg;
  s += balok(0, 1, -0.02, 1.02, 10.2, 13.6, PUTIH_GL).svg;
  s += balok(-0.25, 1.25, -0.08, 1.08, 13.6, 14.5, BIRU_GL, "#5BB3E3").svg;
  // tulisan pada muka balok yang menghadap kamera
  for (const [ss, ds] of [[0, -1], [1, 1]]) if (menghadap(ss, 0.5, ds, 0)) {
    const A = Q(ss, 0.04, 10.2), B = Q(ss, 0.96, 10.2);
    s += teksBidang(A, B, -2.45 * kt, "Selamat Datang Di", 0.95 * kt, "#1F4E8C", 700, 40);
    s += teksBidang(A, B, -0.65 * kt, "WISATA GOA LANGIR", 1.7 * kt, "#D63A3A", 900, 90);
  }
  return s;
}

// pita papan nama minimarket (dari atas ke bawah), mengikuti warna toko di foto survei pintu masuk
export const MINIMARKET = {
  minimarket1: ["#D9353B", "#F4C21F", "#2059A8"],
  minimarket2: ["#D9353B", "#FFFFFF", "#2059A8"],
};

/*
 * Jembatan busur (bowstring) berangka baja biru dari ujung a ke ujung b (unit peta).
 * Lantai digambar di lapisan tanah; fungsi ini menghasilkan dua sisi rangka yang berdiri,
 * masing-masing [kedalaman Y, svg] agar ikut diurutkan dengan objek lain.
 */
export function jembatanBusur(a, b, P, { lebar = 20, tinggi = 22, ruas = 12, warna = ["#2E78C7", "#1B4F8A"] } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const [BIRU, GELAP] = warna; // tinggi 0 = pagar rendah jembatan beton biasa
  return [1, -1].map((sisi) => {
    const tanah = [], atas = [];
    for (let i = 0; i <= ruas; i++) {
      const t = i / ruas, g = P(a[0] + dx * t + nx * sisi * lebar / 2, a[1] + dy * t + ny * sisi * lebar / 2);
      const hh = 3 + tinggi * Math.sin(Math.PI * t);
      tanah.push([g[0], g[1] - 2.5]); atas.push([g[0], g[1] - hh]);
    }
    const garis = (pp) => pp.map(([x, y], i) => `${i ? "L" : "M"}${f1(x)} ${f1(y)}`).join("");
    let tegak = "";
    for (let i = 1; i < ruas; i++) tegak += `M${f1(tanah[i][0])} ${f1(tanah[i][1])}L${f1(atas[i][0])} ${f1(atas[i][1])}`;
    for (let i = 1; i < ruas - 1; i += 2) tegak += `M${f1(tanah[i][0])} ${f1(tanah[i][1])}L${f1(atas[i + 1][0])} ${f1(atas[i + 1][1])}`;
    const svg = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${tegak}" stroke="${GELAP}" stroke-width="1.5"/><path d="${tegak}" stroke="${BIRU}" stroke-width=".8"/>
      <path d="${garis(atas)}" stroke="${GELAP}" stroke-width="3.2"/><path d="${garis(atas)}" stroke="${BIRU}" stroke-width="2"/>
      <path d="${garis(tanah)}" stroke="${GELAP}" stroke-width="2.6"/><path d="${garis(tanah)}" stroke="${BIRU}" stroke-width="1.5"/>
      <path d="${garis(atas)}" stroke="#fff" stroke-opacity=".35" stroke-width=".6" transform="translate(0 -.8)"/></g>`;
    const y = tanah.reduce((t, v) => t + v[1], 0) / tanah.length;
    return [y, svg];
  });
}

export const defsIso = () => `<pattern id="pBatuKali" width="9" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h9M0 3h9M3 0v3M7 3v3" stroke="#6E6960" stroke-width=".6" opacity=".7"/><circle cx="5" cy="1.5" r="1" fill="#B9B3A7" opacity=".6"/></pattern><pattern id="pGarisTenda" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="2" height="4" fill="#fff" opacity=".75"/></pattern>`;
