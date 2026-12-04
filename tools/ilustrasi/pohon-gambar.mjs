/*
 * Pohon & semak bergambar (gambar dari pengguna, 30 Nov 2026) untuk ilustrasi isometrik.
 * Sumber: tools/ilustrasi/gambar/*.png — sudah dipotong dari lembar aslinya, latar putih & alas rumput
 * isometriknya dibuang, tinggi 120 px. Tiap gambar disematkan SEKALI di <defs> (base64), lalu dipakai ulang
 * dengan <use> berskala; titik (0,0) sprite = pangkal batang di tanah, sama seperti sprite vektor lama.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { f1 } from "./simbol.mjs";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "gambar");
// ukuran gambar (px) & posisi titik tanah (0–1 dari kiri, di baris terbawah): pangkal batang / sudut depan rumah
export const GAMBAR = {
  pohon1: { w: 85, h: 120, dasar: 0.481 }, pohon2: { w: 85, h: 120, dasar: 0.506 }, pohon3: { w: 117, h: 120, dasar: 0.393 },
  pinus: { w: 56, h: 120, dasar: 0.497 }, cemara: { w: 114, h: 120, dasar: 0.544 },
  "semak-bulat": { w: 158, h: 120, dasar: 0.486 }, "semak-kotak": { w: 122, h: 120, dasar: 0.49 },
  // kelapa cat air & rumah isometrik (gambar dari pengguna, 30 Nov 2026)
  kelapa1: { w: 95, h: 160, dasar: 0.513 }, kelapa2: { w: 116, h: 160, dasar: 0.318 },
  // memanjang: arah sisi panjang bangunan di gambar ("naik" = ke kanan atas, "turun" = ke kanan bawah), untuk dicerminkan
  "rumah-gudang": { w: 126, h: 140, dasar: 0.513, memanjang: "naik" }, "rumah-panjang": { w: 176, h: 140, dasar: 0.378, memanjang: "naik" },
  "rumah-besar": { w: 215, h: 140, dasar: 0.639, memanjang: "turun" }, "rumah-kecil": { w: 166, h: 140, dasar: 0.391, memanjang: "naik" },
  masjid: { w: 176, h: 180, dasar: 0.52 }, // masjid berkubah (gambar dari pengguna, 30 Nov 2026)
  lapak1: { w: 94, h: 110, dasar: 0.428 }, lapak2: { w: 94, h: 110, dasar: 0.437 }, // lapak UMKM bertenda merah-putih
  gazebo: { w: 146, h: 140, dasar: 0.454 },  // gazebo (saung) beratap genteng
  "kapal-kayu": { w: 179, h: 120, dasar: 0.507 }, "kapal-biru": { w: 162, h: 120, dasar: 0.727 }, // kapal nelayan
  peselancar: { w: 127, h: 90, dasar: 0.841 },
  // kendaraan isometrik (gambar dari pengguna, 1 Des 2026); pangkal: titik jalan di tengah badan mobil (0–1 dari bawah)
  "mobil-biru": { w: 158, h: 120, dasar: 0.5, pangkal: 0.22 }, "mobil-putih": { w: 193, h: 120, dasar: 0.5, pangkal: 0.22 },
  "mobil-merah": { w: 174, h: 120, dasar: 0.5, pangkal: 0.22 }, bus: { w: 146, h: 120, dasar: 0.5, pangkal: 0.18 },
  // aktor (orang) isometrik & bangunan loket tiket (gambar dari pengguna, 1 Des 2026)
  "orang-lipat": { w: 34, h: 120, dasar: 0.33 }, "orang-salaman": { w: 68, h: 120, dasar: 0.5 },
  "orang-papan": { w: 47, h: 120, dasar: 0.59 }, "orang-tunjuk": { w: 65, h: 120, dasar: 0.64 }, "orang-jalan": { w: 68, h: 120, dasar: 0.55 },
  loket: { w: 113, h: 120, dasar: 0.5 },
  // perenang (gambar dari pengguna, 1 Des 2026): mengapung di titiknya (pangkal 0,5), riak air putih sebagai pengganti bayangan
  renang1: { w: 224, h: 120, dasar: 0.5, pangkal: 0.5, riak: true }, renang2: { w: 436, h: 120, dasar: 0.5, pangkal: 0.5, riak: true },
  renang3: { w: 241, h: 120, dasar: 0.5, pangkal: 0.5, riak: true }, renang4: { w: 177, h: 120, dasar: 0.5, pangkal: 0.5, riak: true },
  renang5: { w: 547, h: 120, dasar: 0.5, pangkal: 0.5, riak: true },
  // peta Tanjung Layar (gambar dari pengguna, 2 Des 2026): batu layar (ikon khas) & ayunan kayu
  "batu-layar": { w: 105, h: 120, dasar: 0.5, pangkal: 0.12 }, ayunan: { w: 72, h: 120, dasar: 0.5 },
  // peta Legon Pari (gambar dari pengguna, 4 Des 2026): lima kapal nelayan (nelayan1 berbuih air → di laut)
  nelayan1: { w: 198, h: 120, dasar: 0.5, pangkal: 0.1 }, nelayan2: { w: 134, h: 120, dasar: 0.5, pangkal: 0.04 },
  nelayan3: { w: 140, h: 120, dasar: 0.5, pangkal: 0.05 }, nelayan4: { w: 163, h: 120, dasar: 0.5, pangkal: 0.06 },
  nelayan5: { w: 140, h: 120, dasar: 0.5, pangkal: 0.05 },
  // penginapan (gambar dari pengguna, 4 Des 2026): rumah dua lantai atap cokelat, menggantikan bangunan atap hijau
  penginapan: { w: 130, h: 140, dasar: 0.457, memanjang: "naik" },
};

// <defs>: satu <image> per gambar
export function defsGambar() {
  return Object.entries(GAMBAR).map(([nama, { w, h }]) => {
    const b64 = fs.readFileSync(path.join(DIR, `${nama}.png`)).toString("base64");
    return `<image id="gb-${nama}" width="${w}" height="${h}" href="data:image/png;base64,${b64}"/>`;
  }).join("\n");
}

// sprite: bayangan lembut di tanah + gambar setinggi `tinggi` unit, pangkal di (0,0); cermin: dibalik kiri-kanan
export function sprite(id, nama, tinggi, cermin = false) {
  const g = GAMBAR[nama], k = Math.round((tinggi / g.h) * 10000) / 10000, w = g.w * k, turun = (g.pangkal || 0) * tinggi;
  const bayang = g.riak
    ? `<ellipse cx="0" cy="0" rx="${f1(w * 0.56)}" ry="${f1(Math.max(1.6, w * 0.14))}" fill="#FFFFFF" opacity=".35"/><ellipse cx="0" cy="0" rx="${f1(w * 0.56)}" ry="${f1(Math.max(1.6, w * 0.14))}" fill="none" stroke="#FFFFFF" stroke-width=".6" opacity=".8"/>`
    : `<ellipse cx="${f1(cermin ? -w * 0.08 : w * 0.08)}" cy="${f1(turun * 0.5 - 0.5)}" rx="${f1(w * 0.42)}" ry="${f1(Math.max(1.5, w * 0.15))}" fill="#152638" opacity=".2"/>`;
  const tf = cermin ? `translate(${f1(g.dasar * w)} ${f1(turun - tinggi)}) scale(${-k} ${k})` : `translate(${f1(-g.dasar * w)} ${f1(turun - tinggi)}) scale(${k})`;
  return `<g id="${id}">${bayang}<use href="#gb-${nama}" transform="${tf}"/></g>`;
}

export const POHON = ["pohon1", "pohon2", "pohon3"];
export const RENANG = ["renang1", "renang2", "renang3", "renang4", "renang5"];
export const ORANG = ["orang-lipat", "orang-salaman", "orang-papan", "orang-tunjuk", "orang-jalan"];

export const KELAPA = ["kelapa1", "kelapa2"];
export const RUMAH = ["rumah-kecil", "rumah-gudang", "rumah-panjang", "rumah-besar"];

// Rumah bergambar di atas jejak bangunan (unit layar, proyektor P): gambar dipilih dari bentuk & luas jejak,
// lebarnya mengikuti lebar jejak di layar. Agar rapi di semua arah pandang: gambar berdiri di TENGAH jejak (bukan di
// sudut terbawahnya, yang bergeser saat peta diputar), dicerminkan bila sisi panjang jejak di layar berlawanan arah
// dengan sisi panjang gambar, dan bayangannya elips lembut (bukan jejak miring yang menyembul).
// namaPaksa: pakai gambar tertentu (mis. "masjid"); lebar: pengali lebar jejak di layar
export function rumahGambar(g, P, kt = 1, namaPaksa = null, lebar = 1.0) {
  const pp = g.poly.map(([x, y]) => P(x, y));
  const xs = pp.map((q) => q[0]), ys = pp.map((q) => q[1]);
  const bawah = pp[ys.indexOf(Math.max(...ys))];
  // luas (m²) & perbandingan sisi jejak (unit peta, 1 unit ≈ 0,55 m)
  let luas = 0; for (let i = 0; i < g.poly.length; i++) { const [a, b] = g.poly[i], [c, d] = g.poly[(i + 1) % g.poly.length]; luas += a * d - c * b; }
  luas = Math.abs(luas) / 2 * 0.3;
  const sisi = g.poly.map((q, i) => Math.hypot(g.poly[(i + 1) % g.poly.length][0] - q[0], g.poly[(i + 1) % g.poly.length][1] - q[1])).sort((u, v) => v - u);
  const panjang = sisi[0] / (sisi[Math.min(2, sisi.length - 1)] || 1);
  let h = 2166136261; for (const ch of String(g.id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const acak = (h >>> 0) / 4294967296;
  const nama = namaPaksa || (g.jenis === "rumah2" || luas > 130 ? "rumah-besar" : g.jenis === "seng" ? "rumah-gudang" : panjang > 1.9 ? "rumah-panjang" : acak < 0.62 ? "rumah-kecil" : "rumah-gudang");
  const gb = GAMBAR[nama], w = (Math.max(...xs) - Math.min(...xs)) * lebar, k = w / gb.w, hh = gb.h * k * kt;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, dasarY = bawah[1] + 1;
  // sisi terpanjang jejak di layar: naik (ke kanan atas) atau turun; hampir mendatar → biarkan
  let cermin = false;
  if (gb.memanjang) {
    let best = 0, arahNaik = null;
    for (let i = 0; i < pp.length; i++) {
      const [ax, ay] = pp[i], [bx, by] = pp[(i + 1) % pp.length], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
      if (l > best) { best = l; arahNaik = Math.abs(dy) < l * 0.15 ? null : (dx >= 0 ? dy < 0 : dy > 0); }
    }
    if (arahNaik !== null) cermin = arahNaik !== (gb.memanjang === "naik");
  }
  const sx = Math.round(k * 10000) / 10000, sy = Math.round(k * kt * 10000) / 10000;
  const bayang = `<ellipse cx="${f1(cx + w * 0.04)}" cy="${f1(dasarY - hh * 0.08)}" rx="${f1(w * 0.5)}" ry="${f1(Math.max(2, hh * 0.16))}" fill="#152638" opacity=".18"/>`;
  const tf = cermin ? `translate(${f1(cx + w / 2)} ${f1(dasarY - hh)}) scale(${-sx} ${sy})` : `translate(${f1(cx - w / 2)} ${f1(dasarY - hh)}) scale(${sx} ${sy})`;
  return `${bayang}<use href="#gb-${nama}" transform="${tf}"/>`;
}

// Rumput bergambar (gambar ubin rumput isometrik dari pengguna, 1 Des 2026): belah ketupatnya diluruskan jadi persegi
// tampak atas lalu dicerminkan 2×2 agar berulang tanpa sambungan (gambar/rumput.jpg). Dipakai sebagai pola di unit
// peta; proyeksi isometrik mengembalikannya ke bentuk ubin seperti gambar aslinya.
export function polaRumput(id = "pRumputGambar", ukuran = 150) {
  const b64 = fs.readFileSync(path.join(DIR, "rumput.jpg")).toString("base64");
  return `<pattern id="${id}" width="${ukuran}" height="${ukuran}" patternUnits="userSpaceOnUse"><image href="data:image/jpeg;base64,${b64}" width="${ukuran}" height="${ukuran}"/></pattern>`;
}
