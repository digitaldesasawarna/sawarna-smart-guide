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
  "rumah-gudang": { w: 126, h: 140, dasar: 0.513 }, "rumah-panjang": { w: 176, h: 140, dasar: 0.378 },
  "rumah-besar": { w: 215, h: 140, dasar: 0.639 }, "rumah-kecil": { w: 166, h: 140, dasar: 0.391 },
  masjid: { w: 176, h: 180, dasar: 0.52 }, // masjid berkubah (gambar dari pengguna, 30 Nov 2026)
  lapak1: { w: 94, h: 110, dasar: 0.428 }, lapak2: { w: 94, h: 110, dasar: 0.437 }, // lapak UMKM bertenda merah-putih
  gazebo: { w: 146, h: 140, dasar: 0.454 },  // gazebo (saung) beratap genteng
  "kapal-kayu": { w: 179, h: 120, dasar: 0.507 }, "kapal-biru": { w: 162, h: 120, dasar: 0.727 }, // kapal nelayan
  peselancar: { w: 127, h: 90, dasar: 0.841 },
};

// <defs>: satu <image> per gambar
export function defsGambar() {
  return Object.entries(GAMBAR).map(([nama, { w, h }]) => {
    const b64 = fs.readFileSync(path.join(DIR, `${nama}.png`)).toString("base64");
    return `<image id="gb-${nama}" width="${w}" height="${h}" href="data:image/png;base64,${b64}"/>`;
  }).join("\n");
}

// sprite: bayangan lembut di tanah + gambar setinggi `tinggi` unit, pangkal di (0,0)
export function sprite(id, nama, tinggi) {
  const g = GAMBAR[nama], k = tinggi / g.h, w = g.w * k;
  const bayang = `<ellipse cx="${f1(w * 0.08)}" cy="-0.5" rx="${f1(w * 0.42)}" ry="${f1(Math.max(1.5, w * 0.15))}" fill="#152638" opacity=".2"/>`;
  return `<g id="${id}">${bayang}<use href="#gb-${nama}" transform="translate(${f1(-g.dasar * w)} ${f1(-tinggi)}) scale(${Math.round(k * 10000) / 10000})"/></g>`;
}

export const POHON = ["pohon1", "pohon2", "pohon3"];

export const KELAPA = ["kelapa1", "kelapa2"];
export const RUMAH = ["rumah-kecil", "rumah-gudang", "rumah-panjang", "rumah-besar"];

// Rumah bergambar di atas jejak bangunan (unit layar, proyektor P): gambar dipilih dari bentuk & luas jejak,
// lebarnya mengikuti lebar jejak di layar, sudut depan gambar di titik jejak terbawah; bayangan jejak di bawahnya.
// namaPaksa: pakai gambar tertentu (mis. "masjid"); lebar: pengali lebar jejak di layar
export function rumahGambar(g, P, kt = 1, namaPaksa = null, lebar = 1.08) {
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
  const bayang = `<path d="${pp.map(([x, y], i) => `${i ? "L" : "M"}${f1(x + 5)} ${f1(y + 2.5)}`).join("")}Z" fill="#152638" opacity=".2"/>`;
  return `${bayang}<use href="#gb-${nama}" transform="translate(${f1(bawah[0] - gb.dasar * w)} ${f1(bawah[1] + 1 - hh)}) scale(${Math.round(k * 10000) / 10000} ${Math.round(k * kt * 10000) / 10000})"/>`;
}

// Rumput bergambar (gambar ubin rumput isometrik dari pengguna, 1 Des 2026): belah ketupatnya diluruskan jadi persegi
// tampak atas lalu dicerminkan 2×2 agar berulang tanpa sambungan (gambar/rumput.jpg). Dipakai sebagai pola di unit
// peta; proyeksi isometrik mengembalikannya ke bentuk ubin seperti gambar aslinya.
export function polaRumput(id = "pRumputGambar", ukuran = 150) {
  const b64 = fs.readFileSync(path.join(DIR, "rumput.jpg")).toString("base64");
  return `<pattern id="${id}" width="${ukuran}" height="${ukuran}" patternUnits="userSpaceOnUse"><image href="data:image/jpeg;base64,${b64}" width="${ukuran}" height="${ukuran}"/></pattern>`;
}
