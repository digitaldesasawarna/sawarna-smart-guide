/*
 * Simbol peta 2D tampak atas (eksperimen-2): pengganti objek berdiri & bangunan isometrik.
 * Semua ukuran dalam unit peta (1 unit ≈ 0,55 m), utara di atas, cahaya dari barat laut (bayangan ke tenggara).
 */
import { f1, ATAP, DAUN, TENDA, PAYUNG } from "./simbol.mjs";

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const keHex = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const terang = (c, k) => keHex(hex(c).map((v) => v + (k > 0 ? (255 - v) * k : v * k)));
const hashAngka = (n) => { let h = 2166136261; for (const ch of String(n)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const d = (p) => p.map(([x, y], i) => `${i ? "L" : "M"}${f1(x)} ${f1(y)}`).join("") + "Z";
const BAYANG = "#1D3B2A"; // bayangan di atas rumput/tanah: hijau tua transparan, bukan hitam
const SB = [3.2, 3.6];    // geser bayangan (unit) ke tenggara

// ---------------------------------------------------------------- simbol <defs> tampak atas
function tajuk(id, [c1, c2, c3], r) {
  // tajuk pohon bulat bergelombang: bayangan, badan, sorot di barat laut
  const n = 9, gel = (rr) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = rr * (0.9 + 0.1 * Math.cos(i * 2.3)); return [Math.cos(a) * k, Math.sin(a) * k]; });
  const halus = (q) => q.map(([x, y], i) => { const [px, py] = q[(i + q.length - 1) % q.length]; const mx = (px + x) / 2, my = (py + y) / 2; return `${i ? "" : `M${f1(mx)} ${f1(my)}`}Q${f1(px)} ${f1(py)} ${f1(mx)} ${f1(my)}`; }).join("") + "Z";
  const badan = gel(r);
  return `<g id="${id}"><circle cx="${f1(SB[0] * 1.3)}" cy="${f1(SB[1] * 1.3)}" r="${f1(r)}" fill="${BAYANG}" opacity=".28"/>
    <path d="${halus(badan)}" fill="${c2}" stroke="${c1}" stroke-width="1"/>
    <circle cx="${f1(r * 0.18)}" cy="${f1(r * 0.22)}" r="${f1(r * 0.62)}" fill="${c1}" opacity=".35"/>
    <circle cx="${f1(-r * 0.28)}" cy="${f1(-r * 0.3)}" r="${f1(r * 0.42)}" fill="${c3}" opacity=".85"/></g>`;
}
function kelapa(id, [c1, c2, c3], r) {
  // pohon kelapa dari atas: 7 pelepah bintang + bonggol di tengah
  let s = `<g id="${id}"><circle cx="${SB[0] * 2}" cy="${SB[1] * 2}" r="${f1(r * 0.75)}" fill="${BAYANG}" opacity=".22"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3, x = Math.cos(a) * r, y = Math.sin(a) * r, nx = -Math.sin(a) * r * 0.28, ny = Math.cos(a) * r * 0.28;
    s += `<path d="M0 0Q${f1(x * 0.5 + nx)} ${f1(y * 0.5 + ny)} ${f1(x)} ${f1(y)}Q${f1(x * 0.5 - nx)} ${f1(y * 0.5 - ny)} 0 0Z" fill="${i % 2 ? c2 : c1}"/>`;
    s += `<path d="M0 0L${f1(x * 0.92)} ${f1(y * 0.92)}" stroke="${c3}" stroke-width=".7" opacity=".8"/>`;
  }
  return s + `<circle r="${f1(r * 0.16)}" fill="#8A5A36"/></g>`;
}
const semak = (id, [c1, c2, c3], bunga) => `<g id="${id}"><circle cx="2" cy="2.4" r="5.5" fill="${BAYANG}" opacity=".22"/>
  <circle cx="-2" cy="0" r="4" fill="${c2}" stroke="${c1}" stroke-width=".7"/><circle cx="2.4" cy="1" r="3.6" fill="${c2}" stroke="${c1}" stroke-width=".7"/><circle cx="-.8" cy="-1.4" r="2" fill="${c3}" opacity=".8"/>
  ${bunga ? `<circle cx="-2.5" cy=".8" r=".9" fill="${bunga}"/><circle cx="2.2" cy="-.4" r=".9" fill="${bunga}"/><circle cx=".8" cy="2.6" r=".9" fill="${bunga}"/>` : ""}</g>`;
function payung(id, [a, b]) {
  let s = `<g id="${id}"><circle cx="${SB[0]}" cy="${SB[1]}" r="9" fill="#5A4A2E" opacity=".22"/>`;
  for (let i = 0; i < 8; i++) { const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
    s += `<path d="M0 0L${f1(Math.cos(a0) * 8.5)} ${f1(Math.sin(a0) * 8.5)}A8.5 8.5 0 0 1 ${f1(Math.cos(a1) * 8.5)} ${f1(Math.sin(a1) * 8.5)}Z" fill="${i % 2 ? b : a}"/>`; }
  return s + `<circle r="8.5" fill="none" stroke="${terang(a, -0.25)}" stroke-width=".6"/><circle r="1.1" fill="${terang(a, -0.3)}"/></g>`;
}
const orang = (id, baju) => `<g id="${id}"><circle cx="1" cy="1.2" r="2.4" fill="#5A4A2E" opacity=".2"/><ellipse rx="2.4" ry="1.7" fill="${baju}" stroke="#2D3A4A" stroke-width=".4"/><circle r="1.1" fill="#5B3A29"/></g>`;
const batu = (id) => `<g id="${id}"><path d="M-6 1Q-6 -4 -1 -5Q5 -5 6 0Q5 4 0 4.5Q-5 4 -6 1Z" fill="#9C978D" stroke="#6E6960" stroke-width=".8"/><path d="M-3 -2Q0 -4 3 -2" stroke="#C7C2B7" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
const perahu = (id, lambung, isi) => `<g id="${id}"><path d="M-17 0Q-10 -5.5 10 -5Q18 -3 20 0Q18 3 10 5Q-10 5.5 -17 0Z" fill="${lambung}" stroke="${terang(lambung, -0.35)}" stroke-width="1"/>
  <path d="M-12 0Q-6 -3 8 -3Q13 -2 14 0Q13 2 8 3Q-6 3 -12 0Z" fill="${isi}"/><path d="M-22 -1Q-26 0 -22 1" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/></g>`;
const kapal = (id) => `<g id="${id}"><path d="M-24 0Q-16 -8 14 -7.5Q25 -4 28 0Q25 4 14 7.5Q-16 8 -24 0Z" fill="#F4F1E8" stroke="#4E5A66" stroke-width="1"/>
  <rect x="-6" y="-4.5" width="14" height="9" rx="1.5" fill="#4677B4"/><rect x="-14" y="-3" width="6" height="6" rx="1" fill="#E0674F"/><path d="M-30 -1Q-34 0 -30 1M-32 -3Q-38 0 -32 3" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/></g>`;
const peselancar = (id) => `<g id="${id}"><ellipse rx="7" ry="2" fill="#F2C14E" stroke="#B48B45" stroke-width=".5" transform="rotate(-20)"/><circle r="1.6" fill="#5B3A29"/><path d="M-11 4q4 -2 8 0" stroke="#fff" stroke-width="1.4" fill="none"/></g>`;
const banana = (id) => `<g id="${id}"><path d="M-14 0Q-8 -4 10 -3Q16 0 10 3Q-8 4 -14 0Z" fill="#F2C14E" stroke="#B48B45" stroke-width=".8"/><circle cx="-6" cy="0" r="1.2" fill="#E0674F"/><circle cx="0" cy="0" r="1.2" fill="#4677B4"/><circle cx="6" cy="0" r="1.2" fill="#4E9F6A"/><path d="M-22 0h-6" stroke="#fff" stroke-width="1.4" opacity=".7"/></g>`;
const camar = (id) => `<g id="${id}"><path d="M-4 0q2 -2.5 4 0q2 -2.5 4 0" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`;
const gazebo = (id, s = 1) => { const r = 7 * s; return `<g id="${id}"><rect x="${f1(-r + SB[0])}" y="${f1(-r + SB[1])}" width="${f1(2 * r)}" height="${f1(2 * r)}" fill="${BAYANG}" opacity=".22"/>
  <path d="M${-r} ${-r}H${r}V${r}H${-r}Z" fill="#B98A57" stroke="#7E5A36" stroke-width=".8"/><path d="M${-r} ${-r}L${r} ${r}M${r} ${-r}L${-r} ${r}" stroke="#8C6440" stroke-width=".8"/><path d="M${-r} ${-r}L0 0L${r} ${-r}Z" fill="#CFA06A"/></g>`; };

// rumah desa kecil (peta besar): atap pelana dari atas
const rumahKecil = (id, [a1, a2, a3]) => `<g id="${id}"><rect x="-13" y="-8" width="30" height="20" fill="#152638" opacity=".2"/>
  <rect x="-15" y="-10" width="30" height="20" fill="${a1}" stroke="${a3}" stroke-width="1"/><rect x="-15" y="0" width="30" height="10" fill="${a2}"/><path d="M-15 0H15" stroke="${terang(a1, 0.35)}" stroke-width="1.4"/></g>`;

const PILIHAN_DAUN = DAUN.map((c, i) => [9, 12, 15].map((r, j) => ({ id: `d_p${i}_${j}`, c, r }))).flat();
const KELAPA = [["#3E8A4E", "#58A563", "#9BD77F"], ["#4A9450", "#62AE62", "#A9DC86"], ["#3A7F48", "#4F985C", "#8CCB78"]];

export function defsDatar() {
  const s = [];
  for (const { id, c, r } of PILIHAN_DAUN) s.push(tajuk(id, c, r));
  KELAPA.forEach((c, i) => s.push(kelapa(`d_c${i}`, c, 14)));
  s.push(kelapa("d_pisang", ["#6FA84E", "#8CC063", "#C2E39A"], 8), tajuk("d_cemara", ["#1F5A3A", "#2D6E48", "#4F8C62"], 8));
  [["d_sm0", "#E35D8C"], ["d_sm1", "#F2C14E"], ["d_sm2", null], ["d_sm3", "#FFFFFF"], ["d_sm4", "#D64545"]].forEach(([id, b]) => s.push(semak(id, ["#3B7F45", "#4F9A55", "#86C672"], b)));
  PAYUNG.forEach((t, i) => s.push(payung(`d_u${i}`, t)));
  ["#E0674F", "#4677B4", "#F2C14E", "#4E9F6A", "#D35B9A", "#FFFFFF", "#2A9DB5", "#7A5FB8"].forEach((c, i) => s.push(orang(`d_o${i}`, c)));
  s.push(batu("d_batu2"), perahu("d_perahu2", "#E0674F", "#F4E6C8"), kapal("d_kapal"), peselancar("d_selancar"), banana("d_banana"), camar("d_camar"), gazebo("d_gazebo"), gazebo("d_pondok", 1.25));
  ["terakota", "genteng", "merah", "seng", "cokelat"].forEach((a, i) => s.push(rumahKecil(`d_r${i}`, ATAP[a] || ATAP.terakota)));
  s.push(`<pattern id="pGarisTendaD" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="2.5" height="5" fill="#fff" opacity=".7"/></pattern>`);
  return s.join("\n");
}

// id objek berdiri (sprite isometrik) → simbol tampak atas; null = tidak digambar di peta 2D
// (tiang lampu, umbul-umbul, reklame, kendaraan di jalan, perenang: terlalu kecil/tak terbaca dari atas)
export function idDatar(id) {
  if (/^p\d+_\d+$/.test(id)) return `d_${id}`;
  if (/^p\d+$/.test(id)) return `d_${id}_1`; // pohon peta besar (satu ukuran)
  if (/^r\d$/.test(id)) return `d_${id}`;    // rumah desa peta besar
  if (id === "perahu") return "d_perahu2";
  if (/^c\d+$/.test(id)) return `d_${id}`;
  if (/^sm\d$/.test(id)) return `d_${id}`;
  if (/^u\d+$/.test(id)) return `d_${id}`;
  if (/^o\d+$/.test(id)) return `d_${id}`;
  if (["pisang", "cemara", "batu2", "perahu2", "kapal", "selancar", "banana", "camar", "gazebo", "pondok"].includes(id)) return `d_${id}`;
  return null;
}

// ---------------------------------------------------------------- bangunan tampak atas
const WARNA_ATAP = {
  masjid: ["#F4F1E8", "#E3DDCC", "#C9C1AA"], aula: ["#3F8F84", "#33766D", "#285E57"], rumahKayu: ["#737B84", "#5E656D", "#4A5057"],
  warung: ["#D9B470", "#B48B45", "#9C7638"], penginapan: ["#5FA97A", "#4E8F66", "#3E7553"],
  minimarket1: ["#E3E6E9", "#CDD2D7", "#B4BBC2"], minimarket2: ["#E3E6E9", "#CDD2D7", "#B4BBC2"],
};
export function gedungDatar(g, P) {
  const base = g.poly.map(([x, y]) => P(x, y)), n = base.length;
  const c = base.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  const r = hashAngka(g.id);
  let atap = WARNA_ATAP[g.jenis] || ATAP[g.jenis === "seng" ? "seng" : g.atap] || ATAP.terakota;
  if (g.jenis === "kios") { const t = TENDA[Math.floor(r * TENDA.length)]; atap = [t[0], terang(t[0], -0.12), terang(t[0], -0.25)]; }
  let s = `<path d="${d(base.map(([x, y]) => [x + SB[0], y + SB[1]]))}" fill="#152638" opacity=".2"/>`;
  if (g.jenis === "panggung") return s + `<path d="${d(base)}" fill="#E8D9A8" stroke="#B9A574" stroke-width="1"/><path d="${d(base.map(([x, y]) => [c[0] + (x - c[0]) * 0.55, c[1] + (y - c[1]) * 0.55]))}" fill="#C9B27A"/>`;
  if (g.jenis === "papanNama") {
    // tulisan PANTAI CIANTIR di atas dinding batu: dari atas terlihat dinding memanjang dengan huruf merah
    let sisi = 0, pmax = 0; for (let i = 0; i < n; i++) { const a = base[i], b = base[(i + 1) % n], pj = Math.hypot(b[0] - a[0], b[1] - a[1]); if (pj > pmax) { pmax = pj; sisi = i; } }
    const a = base[sisi], b = base[(sisi + 1) % n], sudut = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, sd = Math.abs(sudut) > 90 ? sudut + 180 : sudut;
    // huruf merah digambar abstrak (deretan balok); nama tempatnya ditulis oleh label peta di aplikasi
    const ux = (b[0] - a[0]) / pmax, uy = (b[1] - a[1]) / pmax, jml = 13, lb = pmax * 0.8;
    let huruf = "";
    for (let i = 0; i < jml; i++) { if (i === 6) continue; const t = -lb / 2 + (i + 0.5) * (lb / jml), x = c[0] + ux * t, y = c[1] + uy * t;
      huruf += `<rect x="${f1(x - 1.6)}" y="${f1(y - 2.4)}" width="3.2" height="4.8" rx=".6" fill="#D23A2E" transform="rotate(${f1(sd)} ${f1(x)} ${f1(y)})"/>`; }
    return s + `<path d="${d(base)}" fill="#B7AFA0" stroke="#857D70" stroke-width="1"/>${huruf}`
  }
  s += `<path d="${d(base)}" fill="${atap[0]}" stroke="${atap[2]}" stroke-width="1" stroke-linejoin="round"/>`;
  if (n === 4 && g.jenis !== "masjid") {
    // atap pelana: bubungan di tengah sisi panjang, sisi barat/utara lebih terang dari sisi timur/selatan
    const [p0, p1, p2, p3] = base, l01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), l12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    const [ra, rb] = l01 >= l12 ? [mid(p0, p3), mid(p1, p2)] : [mid(p0, p1), mid(p3, p2)];
    const [sisiA, sisiB] = l01 >= l12 ? [[p0, p1, rb, ra], [ra, rb, p2, p3]] : [[p0, ra, rb, p3], [ra, p1, p2, rb]];
    const cA = sisiA.reduce((t, q) => t + q[0] + q[1], 0), cB = sisiB.reduce((t, q) => t + q[0] + q[1], 0);
    s += `<path d="${d(cA > cB ? sisiA : sisiB)}" fill="${atap[1]}"/>`;
    if (g.jenis === "kios") s += `<path d="${d(base)}" fill="url(#pGarisTendaD)" opacity=".55"/>`;
    s += `<path d="M${f1(ra[0])} ${f1(ra[1])}L${f1(rb[0])} ${f1(rb[1])}" stroke="${terang(atap[0], 0.35)}" stroke-width="1.3" stroke-linecap="round"/>`;
  } else if (g.jenis === "masjid") {
    const rr = Math.min(...base.map(([x, y]) => Math.hypot(x - c[0], y - c[1]))) * 0.55;
    s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(rr)}" fill="#3E9A6A" stroke="#2C7550" stroke-width="1"/><circle cx="${f1(c[0] - rr * 0.3)}" cy="${f1(c[1] - rr * 0.3)}" r="${f1(rr * 0.35)}" fill="#7CC79A"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1.6" fill="#E9C75A"/>`;
    const sudut = base.reduce((m, q) => (q[0] + q[1] < m[0] + m[1] ? q : m), base[0]);
    s += `<circle cx="${f1(sudut[0] + 4)}" cy="${f1(sudut[1] + 4)}" r="3.2" fill="#F4F1E8" stroke="#3E9A6A" stroke-width="1.4"/>`;
  } else {
    // atap limas/datar poligon bebas: tepi dalam lebih terang
    s += `<path d="${d(base.map(([x, y]) => [c[0] + (x - c[0]) * 0.62, c[1] + (y - c[1]) * 0.62]))}" fill="${atap[1]}" opacity=".55"/>`;
  }
  return s;
}

// jembatan tampak atas: lantai abu-abu dengan pagar berwarna di kedua sisi
export function jembatanDatar(a, b, P, { lebar = 20, warna = ["#2E78C7", "#1B4F8A"] } = {}) {
  const A = P(a[0], a[1]), B = P(b[0], b[1]), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * lebar / 2, ny = (dx / l) * lebar / 2;
  const poly = [[A[0] + nx, A[1] + ny], [B[0] + nx, B[1] + ny], [B[0] - nx, B[1] - ny], [A[0] - nx, A[1] - ny]];
  return `<path d="${d(poly.map(([x, y]) => [x + SB[0], y + SB[1]]))}" fill="#152638" opacity=".25"/><path d="${d(poly)}" fill="#C9CED3"/>
    <path d="M${f1(poly[0][0])} ${f1(poly[0][1])}L${f1(poly[1][0])} ${f1(poly[1][1])}M${f1(poly[3][0])} ${f1(poly[3][1])}L${f1(poly[2][0])} ${f1(poly[2][1])}" stroke="${warna[0]}" stroke-width="2.4" stroke-linecap="round"/>`;
}
