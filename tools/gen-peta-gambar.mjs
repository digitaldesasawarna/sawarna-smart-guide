#!/usr/bin/env node
/*
 * Peta unduhan (JPG) untuk dipakai tanpa sinyal, gaya "peta kawasan" bernomor (contoh: peta Taman Impian Jaya Ancol):
 * ilustrasi isometrik 225° + pin bernomor + judul + keterangan ikon + daftar tempat berwarna per kawasan +
 * nomor darurat + QR website + kompas + skala. Satu HTML disusun di sini lalu dipotret Chrome headless.
 *
 *   node tools/gen-peta-gambar.mjs     → assets/unduh/peta-ciantir-{id,en}.jpg, assets/unduh/peta-sawarna-{id,en}.jpg
 *
 * Butuh: assets/ilustrasi/peta-225.svg & peta-sawarna.svg (node tools/gen-ilustrasi.mjs / gen-sawarna.mjs).
 * Hanya titik terverifikasi (tanpa `contoh: true`) yang dicantumkan; nama UMKM & penginapan satu per satu tidak
 * dicantumkan (cukup kawasannya). Teks ID & EN ada di KATA di bawah.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(ROOT, "assets/unduh");
// kawasan UMKM & Homestay: isian warna marker kawasan yang transparan, tanpa garis pembatas
const ZONA_OPASITAS = Number(process.env.ZONA_OPASITAS || 0.25); // dipilih pengguna (1 Des 2026)
// warna teks di atas warna kelompok: gelap untuk warna terang (mis. kuning UMKM), putih selain itu
const teksDi = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.35 ? "#3A2C00" : "#fff"; };
const url = (p) => pathToFileURL(path.join(ROOT, p)).href;
const W = 4000, H = 2667, PETA_H = 1900; // kanvas & batas bawah area peta (sisanya panel keterangan)
// pita judul di atas peta (judul tidak lagi menutupi ilustrasi); area peta = di antara pita judul dan panel
const JUDUL_H = 230, PETA_T = PETA_H - JUDUL_H;
// tanggal pembuatan gambar (WIB), otomatis — dulu ditulis tetap dan tertinggal saat data berubah
const tglBuat = (loc) => new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date());
const DIPERBARUI = { id: `Diperbarui ${tglBuat("id-ID")}`, en: `Updated ${tglBuat("en-GB")}` };
const SITUS = "sawarna-smart-guide.pages.dev";

// ---------------------------------------------------------------- data situs
const ctx = { window: {} };
for (const f of ["js/data.js", "js/posisi-survei.js", "js/iso.js", "js/iso-sawarna.js", "js/rute.js", "js/ikon.js", "js/ikon-wisata.js",
  "js/data-tanjung-layar.js", "js/posisi-survei-tanjung-layar.js", "js/iso-tanjung-layar.js",
  ...["js/data-legon-pari.js", "js/posisi-survei-legon-pari.js", "js/iso-legon-pari.js", "js/data-goa-langir.js", "js/posisi-survei-goa-langir.js", "js/iso-goa-langir.js", "js/data-karang-bokor.js", "js/posisi-survei-karang-bokor.js", "js/iso-karang-bokor.js"].filter((f) => fs.existsSync(path.join(ROOT, f)))])
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx);
const { PETA, ISO, ISO_SAWARNA, RUTE, PETA_TANJUNG_LAYAR, ISO_TANJUNG_LAYAR, PETA_LEGON_PARI, ISO_LEGON_PARI, PETA_GOA_LANGIR, ISO_GOA_LANGIR, PETA_KARANG_BOKOR, ISO_KARANG_BOKOR } = ctx.window;
const ikon = ctx.window.ikon, ikonWisata = ctx.window.ikonWisata;

const KATA = {
  id: {
    judulCiantir: "PETA KAWASAN PANTAI CIANTIR", judulSawarna: "PETA WISATA DESA SAWARNA", judulTanjungLayar: "PETA KAWASAN TANJUNG LAYAR", judulLegonPari: "PETA KAWASAN PANTAI LEGON PARI", judulGoaLangir: "PETA KAWASAN PANTAI GOA LANGIR", judulKarangBokor: "PETA KAWASAN PANTAI KARANG BOKOR",
    sub: "Desa Wisata Sawarna · Kec. Bayah, Kab. Lebak, Banten",
    keterangan: "KETERANGAN", darurat: "NOMOR DARURAT", utara: "U",
    catatanWarung: "Beberapa warung juga menyediakan <b>toilet</b> dan <b>musholla</b> untuk pengunjung.", kTempat: "Tempat bernomor (lihat daftar)", kToilet: "Toilet & kamar bilas", kUmkm: "Kawasan UMKM", kHomestay: "Kawasan Homestay",
    kJalan: "Jalan & jalur ke pantai", kWisata: "Objek wisata (lihat daftar)", kSkala: "Skala perkiraan",
    nDarurat: [["112", "Panggilan darurat"], ["115", "Basarnas · SAR laut & penjaga pantai"], ["119", "Ambulans · layanan kesehatan"], ["110", "Polisi"]],
    qr: "Peta interaktif & info terbaru", tiket: "Tiket", parkir: "Parkir", waktu: "Waktu terbaik",
    kredit: "KKN Desa Sawarna 2026 · Ilustrasi berdasarkan data OpenStreetMap & survei lapangan",
  },
  en: {
    judulCiantir: "CIANTIR BEACH AREA MAP", judulSawarna: "SAWARNA VILLAGE TOURIST MAP", judulTanjungLayar: "TANJUNG LAYAR AREA MAP", judulLegonPari: "LEGON PARI BEACH AREA MAP", judulGoaLangir: "GOA LANGIR BEACH AREA MAP", judulKarangBokor: "KARANG BOKOR BEACH AREA MAP",
    sub: "Sawarna Tourist Village · Bayah, Lebak, Banten",
    keterangan: "LEGEND", darurat: "EMERGENCY NUMBERS", utara: "N",
    catatanWarung: "Some food stalls also provide a <b>toilet</b> and a <b>prayer room</b> for visitors.", kTempat: "Numbered place (see list)", kToilet: "Toilets & showers", kUmkm: "Market & food stall area", kHomestay: "Homestay area",
    kJalan: "Roads & paths to the beach", kWisata: "Attraction (see list)", kSkala: "Approximate scale",
    nDarurat: [["112", "Emergency"], ["115", "Basarnas · sea rescue & lifeguards"], ["119", "Ambulance · medical help"], ["110", "Police"]],
    qr: "Interactive map & latest info", tiket: "Ticket", parkir: "Parking", waktu: "Best time",
    kredit: "KKN Sawarna Village 2026 · Illustration based on OpenStreetMap data & field survey",
  },
};
const nm = (o, b) => (b === "en" && o.nama_en) || o.nama;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ---------------------------------------------------------------- proyeksi isometrik (sama dengan js/app.js & js/sawarna.js)
const merc = (la) => Math.log(Math.tan(Math.PI / 4 + (la * Math.PI) / 360));
function proyektor(iso, m) {
  const [A, B, C, D, E, F] = m;
  return ([la, ln]) => { const x = (ln - iso.barat) * iso.U, y = (iso.mercN - merc(la)) * iso.KY; return [A * x + C * y + E, B * x + D * y + F]; };
}

// ---------------------------------------------------------------- bagian HTML bersama
const CSS = `
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#1C2B3A;background:#F4F7FA;overflow:hidden;position:relative}
.peta{position:absolute;left:0;top:${JUDUL_H}px;width:${W}px;height:${PETA_T}px;overflow:hidden;background:linear-gradient(#CDE7F7,#EAF5FC)}
.peta>img{position:absolute;max-width:none}
.lapis{position:absolute;left:0;top:0;width:${W}px;height:${PETA_T}px}
.judul{position:absolute;left:0;top:0;width:${W}px;height:${JUDUL_H}px;display:flex;align-items:center;gap:40px;padding:0 70px;background:#fff;box-shadow:0 6px 24px rgba(20,40,70,.12);z-index:2}
.judul img{height:140px}
.judul h1{font-size:96px;font-weight:800;letter-spacing:-.01em;line-height:1.02;color:#244A7A}
.judul p{font-size:40px;font-weight:600;color:#4A5D72;margin-top:8px}
.judul .kanan{margin-left:auto;display:flex;align-items:center;gap:48px;width:auto;flex:none}
.judul .skala{white-space:nowrap}
.pin{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:4px solid #fff;color:#fff;font-weight:800;font-size:23px;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(15,30,50,.35)}
.pin-kw{position:absolute;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:5px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(15,30,50,.35)}
.pin-kw svg{width:32px;height:32px;stroke-width:2.2}
.pin-kw b{position:absolute;right:-10px;top:-10px;min-width:28px;height:28px;border-radius:50%;background:#fff;font-size:17px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,30,50,.3)}
.pin-ikon{position:absolute;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;border:3px solid #fff;background:#6B7A8F;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(15,30,50,.3)}
.pin-ikon svg{width:22px;height:22px;stroke-width:2.2}
.zona-label{position:absolute;transform:translate(-50%,-50%);font-size:30px;font-weight:800;letter-spacing:.06em;color:#fff;padding:8px 22px;border-radius:999px;border:4px solid #fff;box-shadow:0 6px 16px rgba(15,30,50,.3);white-space:nowrap}
.kompas{position:absolute;left:46px;top:46px;width:330px;height:330px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 8px 26px rgba(20,40,70,.22);z-index:1}
.logo-kkn{display:flex;align-items:center;gap:22px}
.logo-kkn img{height:150px}
.logo-kkn div{display:flex;flex-direction:column;line-height:1.05}
.logo-kkn b{font-size:52px;font-weight:800;color:#1F5A3A;letter-spacing:.01em;white-space:nowrap}
.logo-kkn span{font-size:38px;font-weight:700;color:#244A7A;letter-spacing:.08em;margin-top:8px;white-space:nowrap}
.skala{font-size:28px;font-weight:700;color:#33475B}
.skala .bar{height:18px;border:5px solid #1C2B3A;border-top:0;margin:10px 0 6px}
.skala .ang{display:flex;justify-content:space-between;font-size:28px}
.panel{position:absolute;left:0;top:${PETA_H}px;width:${W}px;height:${H - PETA_H}px;display:flex;gap:26px;padding:30px 40px 40px}
.kotak{background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 2px 10px rgba(20,40,70,.1);display:flex;flex-direction:column}
.kotak h2{font-size:34px;font-weight:800;letter-spacing:.03em;color:#fff;padding:16px 24px;line-height:1.15}
.kotak ol,.kotak ul{list-style:none;padding:16px 24px;font-size:29px;line-height:1.28;font-weight:600}
.kotak li{display:flex;gap:12px;margin-bottom:12px}
.kotak li b{flex:none;min-width:44px;height:44px;border-radius:50%;color:#fff;font-size:24px;display:flex;align-items:center;justify-content:center;margin-top:-4px}
.kotak li span small{display:block;font-weight:500;font-size:25px;color:#4A5D72;margin-top:4px}
.ket{width:560px;flex:none}
.ket-rapat li{margin-bottom:5px}
.catatan{margin:auto 18px 18px;padding:14px 16px;border-radius:14px;background:#EEF4FB;color:#244A7A;font-size:24px;font-weight:600;line-height:1.3;display:flex;gap:12px;align-items:flex-start}
.catatan .ikon2{flex:none;display:flex;gap:4px;margin-top:2px}
.catatan .ikon2 span{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}
.catatan .ikon2 svg{width:22px;height:22px;stroke-width:2.2}
.ket h2{background:#5B6B7D}
.ket li{align-items:center}
.ket i{flex:none;width:56px;height:44px;display:flex;align-items:center;justify-content:center}
.daftar{flex:1;display:flex;gap:20px}
.daftar .kotak{flex:1;min-width:0}
.kanan{width:900px;flex:none;display:flex;gap:22px}
.darurat{flex:1}
.darurat h2{background:#C94545}
.darurat li{flex-direction:column;gap:0;margin-bottom:14px}
.darurat li strong{font-size:50px;font-weight:800;color:#C94545;line-height:1}
.darurat li span{font-size:25px;font-weight:600;color:#33475B}
.qr{width:330px;flex:none;align-items:center;padding:24px 22px;text-align:center}
.qr img{width:280px;height:280px}
.qr p{font-size:24px;font-weight:700;margin-top:10px;line-height:1.25}
.qr .situs{font-size:18px;font-weight:700;color:#375F95;white-space:nowrap}
.qr .tgl{margin-top:auto;font-size:21px;font-weight:600;color:#6B7A8F}
.kw-label{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:12px;padding:7px 22px 7px 7px;border-radius:999px;background:#fff;border:5px solid var(--w);box-shadow:0 8px 20px rgba(15,30,50,.28);white-space:nowrap}
.kw-label .kw-foto{width:72px;height:72px;border-radius:50%;overflow:hidden;flex:none;background:#EAF5FC;display:flex;align-items:center;justify-content:center}
.kw-label .kw-foto img{width:100%;height:100%;object-fit:cover}
.kw-label .kw-no{flex:none;width:40px;height:40px;border-radius:50%;background:var(--w);color:#fff;font-weight:800;font-size:22px;display:flex;align-items:center;justify-content:center}
.kw-label b{font-size:28px;font-weight:800;color:#1C2B3A}
.kw-daftar{flex:1;min-width:0}
.kw-daftar ol{list-style:none;padding:16px 24px;columns:4;column-gap:30px;font-size:26px;line-height:1.22;font-weight:700}
.kw-daftar li{display:flex;gap:12px;margin-bottom:14px;break-inside:avoid}
.kw-daftar li b{flex:none;min-width:42px;height:42px;border-radius:50%;color:#fff;font-size:22px;display:flex;align-items:center;justify-content:center}
.kw-daftar li em{font-style:normal;font-size:17px;font-weight:700;color:#fff;background:#244A7A;border-radius:6px;padding:1px 8px;vertical-align:3px}
.kw-daftar li small{display:block;font-weight:500;font-size:21px;color:#4A5D72;margin-top:3px}
.kw-daftar li small.poin{position:relative;padding-left:18px;margin-top:2px}
.kw-daftar li small.poin::before{content:"";position:absolute;left:3px;top:.55em;width:7px;height:7px;border-radius:50%;background:#8A9AAD}
.kredit{position:absolute;left:44px;bottom:8px;font-size:19px;color:#7A8796}
`;
// mata angin mengambang di pojok kiri atas bingkai peta (di atas langit/laut, tidak menutupi daratan; pengguna 8 Des 2026):
// lingkar derajat bergaris tiap 5°, angka tiap 45°, huruf arah utama & antara; seluruh piringan diputar sesuai arah utara.
function kompas(sudut, b, bawah = false) {
  const HURUF = { id: ["U", "TL", "T", "TG", "S", "BD", "B", "BL"], en: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] }[b];
  const titik = (deg, r) => { const t = ((deg + sudut) * Math.PI) / 180; return [100 + r * Math.sin(t), 100 - r * Math.cos(t)]; };
  let s = `<circle cx="100" cy="100" r="95" fill="none" stroke="#244A7A" stroke-width="1.6"/><circle cx="100" cy="100" r="70" fill="none" stroke="#244A7A" stroke-opacity=".25" stroke-width="1"/>`;
  for (let d = 0; d < 360; d += 5) { const [x1, y1] = titik(d, 95), [x2, y2] = titik(d, d % 45 === 0 ? 86 : d % 15 === 0 ? 89 : 91.5);
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#244A7A" stroke-width="${d % 45 === 0 ? 2 : 1}"/>`; }
  for (let d = 0; d < 360; d += 15) { const [x, y] = titik(d, 78.5); s += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-size="${d % 45 ? 6.5 : 8.5}" font-weight="${d % 45 ? 600 : 800}" fill="${d % 45 ? "#7A8796" : "#33475B"}">${d}°</text>`; }
  // mawar angin: 4 jarum utama + 4 jarum antara, utara merah
  const jarum = (deg, pj, lb, warna) => { const [ux, uy] = titik(deg, pj), [kx, ky] = titik(deg + 90, lb), [lx, ly] = titik(deg - 90, lb);
    return `<path d="M${ux.toFixed(1)} ${uy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}L100 100Z" fill="${warna}"/><path d="M${ux.toFixed(1)} ${uy.toFixed(1)}L${lx.toFixed(1)} ${ly.toFixed(1)}L100 100Z" fill="${warna}" fill-opacity=".7"/>`; };
  for (const d of [45, 135, 225, 315]) s += jarum(d, 30, 5, "#8FA3B8");
  for (const d of [90, 180, 270]) s += jarum(d, 46, 8, "#244A7A");
  s += jarum(0, 46, 8, "#C94545") + `<circle cx="100" cy="100" r="5" fill="#fff" stroke="#244A7A" stroke-width="1.5"/>`;
  // huruf arah: di luar lingkar tidak muat → di dalam, di antara angka derajat dan mawar angin
  HURUF.forEach((h, i) => { const [x, y] = titik(i * 45, i % 2 ? 44 : 58);
    s += `<text x="${x.toFixed(1)}" y="${(y + (i % 2 ? 3 : 5)).toFixed(1)}" text-anchor="middle" font-size="${i % 2 ? 8.5 : 14}" font-weight="800" fill="${i === 0 ? "#C94545" : "#1C2B3A"}">${h}</text>`; });
  return `<div class="kompas"${bawah ? ` style="top:auto;bottom:46px"` : ""}><svg viewBox="0 0 200 200" width="330" height="330">${s}</svg></div>`;
}
// logo Universitas Bhayangkara & KKN Kelompok 42 + "KKN UBHARA 2026 / DESA SAWARNA" di pita judul (pengguna, 8 Des 2026)
const LOGO_KKN = ["brand/logo/logo-ubhara.png", "brand/logo/logo-kkn-42.png"].filter((f) => fs.existsSync(path.join(ROOT, f)));
const logoKkn = () => `<div class="logo-kkn">${LOGO_KKN.map((f) => `<img src="${url(f)}" alt="">`).join("")}<div><b>KKN UBHARA 2026</b><span>DESA SAWARNA</span></div></div>`;
function skala(pxPerM, meter, b) {
  const w = meter * pxPerM;
  return `<div class="skala">${KATA[b].kSkala}<div class="bar" style="width:${w.toFixed(0)}px"></div><div class="ang" style="width:${w.toFixed(0)}px"><span>0</span><span>${meter >= 1000 ? meter / 1000 + " km" : meter + " m"}</span></div></div>`;
}
function panelKanan(b) {
  return `<div class="kanan"><div class="kotak darurat"><h2>${KATA[b].darurat}</h2><ul>${KATA[b].nDarurat.map(([n, t]) => `<li><strong>${n}</strong><span>${esc(t)}</span></li>`).join("")}</ul></div>
  <div class="kotak qr"><img src="${url("tools/peta-gambar/qr-website.png")}" alt=""><p>${KATA[b].qr}</p><p class="situs">${SITUS}</p><p class="tgl">${DIPERBARUI[b]}</p></div></div>`;
}
const judul = (teks, b, kanan = "") => `<div class="judul"><img src="${url("brand/logo/sawarna-logo-web.png")}" alt=""><div><h1>${teks}</h1><p>${KATA[b].sub}</p></div><div class="kanan">${kanan}</div></div>`;

// Pin bernomor tidak boleh saling menutupi: kepala pin didorong menjauh (ekor tetap di titiknya, digambar garis)
function susunPin(pin, jarak = 66, sudahDitempatkan = false) {
  if (!sudahDitempatkan) for (const p of pin) { p.hx = p.x; p.hy = p.y; }
  for (let ulang = 0; ulang < 80; ulang++) {
    let gerak = false;
    for (let i = 0; i < pin.length; i++) for (let j = i + 1; j < pin.length; j++) {
      const a = pin[i], c = pin[j], dx = c.hx - a.hx, dy = c.hy - a.hy, d = Math.hypot(dx, dy) || 0.01;
      if (d >= jarak) continue;
      const k = (jarak - d) / 2 + 0.5, ux = dx / d, uy = dy / d;
      a.hx -= ux * k; a.hy -= uy * k; c.hx += ux * k; c.hy += uy * k; gerak = true;
    }
    if (!gerak) break;
  }
  const garis = pin.filter((p) => Math.hypot(p.hx - p.x, p.hy - p.y) > 8).map((p) => `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${p.hx.toFixed(1)}" y2="${p.hy.toFixed(1)}" stroke="#fff" stroke-width="6"/><line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${p.hx.toFixed(1)}" y2="${p.hy.toFixed(1)}" stroke="${p.warna}" stroke-width="3"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7" fill="${p.warna}" stroke="#fff" stroke-width="2.5"/>`).join("");
  return { garis, kepala: pin.map((p) => p.ikon
    ? `<div class="pin-kw" style="left:${p.hx.toFixed(1)}px;top:${p.hy.toFixed(1)}px;background:${p.warna};color:${p.warnaIkon || teksDi(p.warna)}">${ikon(p.ikon)}<b style="color:${p.warna === "#F8C111" ? "#3A2C00" : p.warna}">${p.no}</b></div>`
    : `<div class="pin" style="left:${p.hx.toFixed(1)}px;top:${p.hy.toFixed(1)}px;background:${p.warna};color:${teksDi(p.warna)}">${p.no}</div>`).join("") };
}

// Peta detail: kepala penanda dicarikan tempat terdekat yang tidak menutupi bangunan, jalan, penanda lain, atau tepi
// gambar (hambatan dari tools/gen-ilustrasi.mjs: assets/ilustrasi/peta-…-225-hambatan.json). Ekor tetap di titiknya,
// dihubungkan garis. Penanda kawasan (ikon besar) & penanda bernomor ditempatkan berurutan; ikon toilet ikut dihindari.
function tempatkanPin(pin, hambatan, px, s, lain = [], batas = { x0: 40, y0: 40, x1: W - 40, y1: PETA_T - 30 }) {
  const gedung = hambatan.gedung.map(([a, b2, c, d]) => { const [x0, y0] = px([a, b2]), [x1, y1] = px([c, d]); return [x0, y0, x1, y1]; });
  const jalan = []; // titik jalan [x, y, setengah lebar]
  for (const [lebar, ...xy] of hambatan.jalan) for (let i = 0; i < xy.length; i += 2) { const [x, y] = px([xy[i], xy[i + 1]]); jalan.push([x, y, (lebar * s) / 2]); }
  const SEL = 80, petak = new Map(), simpan = (k, v) => (petak.get(k) || petak.set(k, []).get(k)).push(v);
  jalan.forEach((j) => simpan(`j${Math.floor(j[0] / SEL)},${Math.floor(j[1] / SEL)}`, j));
  gedung.forEach((gd) => { for (let cx = Math.floor(gd[0] / SEL); cx <= Math.floor(gd[2] / SEL); cx++) for (let cy = Math.floor(gd[1] / SEL); cy <= Math.floor(gd[3] / SEL); cy++) simpan(`g${cx},${cy}`, gd); });
  const dekat = (awalan, x, y, r) => { const out = new Set(); for (let cx = Math.floor((x - r) / SEL); cx <= Math.floor((x + r) / SEL); cx++) for (let cy = Math.floor((y - r) / SEL); cy <= Math.floor((y + r) / SEL); cy++) for (const v of petak.get(`${awalan}${cx},${cy}`) || []) out.add(v); return out; };
  const ditaruh = lain.map(([x, y, r]) => ({ x, y, r }));
  const ekor = pin.map((p) => [p.x, p.y]); // titik asli semua penanda: kepala penanda lain tidak boleh menutupinya
  const biaya = (x, y, r, p) => {
    if (x - r < batas.x0 || x + r > batas.x1 || y - r < batas.y0 || y + r > batas.y1) return Infinity;
    let c = 0;
    for (const q of ditaruh) { const d = Math.hypot(q.x - x, q.y - y), min = q.r + r + 10; if (d < min) c += 1000 + (min - d) * 20; }
    for (const [ex, ey] of ekor) { if (ex === p.x && ey === p.y) continue; const d = Math.hypot(ex - x, ey - y); if (d < r + 12) c += 40 + (r + 12 - d); }
    for (const [x0, y0, x1, y1] of dekat("g", x, y, r)) { const ox = Math.min(x + r, x1) - Math.max(x - r, x0), oy = Math.min(y + r, y1) - Math.max(y - r, y0); if (ox > 0 && oy > 0) c += 6 + (ox * oy) / 40; }
    for (const [jx, jy, h] of dekat("j", x, y, r + 30)) { const d = Math.hypot(jx - x, jy - y); if (d < r + h) c += 3 + (r + h - d) * 0.4; }
    return c + Math.hypot(x - p.x, y - p.y) * 0.035; // lebih suka dekat titiknya, tapi boleh jauh ke hutan/laut yang kosong
  };
  for (const p of pin) {
    const r = (p.ikon ? 30 : p.toilet ? 19 : 23) + 4;
    let best = { c: biaya(p.x, p.y, r, p), x: p.x, y: p.y };
    for (const j of [45, 70, 95, 125, 160, 200, 245, 295, 350]) for (let i = 0; i < 24; i++) {
      const sd = (i / 24) * Math.PI * 2 - Math.PI / 2, x = p.x + Math.cos(sd) * j, y = p.y + Math.sin(sd) * j * 0.85;
      const c = biaya(x, y, r, p); if (c < best.c) best = { c, x, y };
    }
    p.hx = best.x; p.hy = best.y; ditaruh.push({ x: p.hx, y: p.hy, r });
  }
  return ditaruh;
}

// potongan gambar (unit SVG) → muat di area peta; px(unit) = posisi di kanvas
function bingkai(box, ruang = { x: 0, y: 0, w: W, h: PETA_T }) {
  const [x0, y0, x1, y1] = box, s = Math.min(ruang.w / (x1 - x0), ruang.h / (y1 - y0));
  const ox = ruang.x + (ruang.w - (x1 - x0) * s) / 2 - x0 * s, oy = ruang.y + (ruang.h - (y1 - y0) * s) / 2 - y0 * s;
  return { s, px: ([u, v]) => [ox + u * s, oy + v * s], ox, oy };
}

// ================================================================ Peta detail Pantai Ciantir
function petaCiantir(b) { return petaDetail(b, CIANTIR); }
function petaTanjungLayar(b) { return petaDetail(b, TANJUNG_LAYAR); }
function petaLegonPari(b) { return petaDetail(b, LEGON_PARI); }
function petaGoaLangir(b) { return petaDetail(b, GOA_LANGIR); }
function petaKarangBokor(b) { return petaDetail(b, KARANG_BOKOR); }
// konfigurasi tiap peta detail: data, proyeksi, gambar, judul, kelompok daftar bernomor
const CIANTIR = { PETA, ISO, svg: "assets/ilustrasi/peta-225.svg", judul: "judulCiantir", pusatKompas: [-6.983, 106.3088], kelompok: (zU, zH) => {
  const ciantir = RUTE.tujuan.find((w) => w.id === "ciantir");
  return [
    { nama: ["Pintu Masuk 1", "Entrance 1"], warna: "#2E5E9E", isi: [["pintu-masuk", ["Pintu Masuk Ciantir 1 & loket (khusus motor) · tiket Rp10.000/orang, parkir motor gratis · ke pantai ±4 mnt motor, ±10 mnt jalan kaki", "Ciantir Entrance 1 & ticket booth (motorbikes only) · ticket IDR 10,000/person, free motorbike parking · beach ±4 min by motorbike, ±10 min on foot"]],
      ["atm-indomaret", ["ATM di Indomaret (bayar tunai; tarif sama untuk wisatawan lokal & asing)", "ATM at Indomaret (pay in cash; same prices for local & foreign visitors)"]]] },
    { nama: ["Pintu Masuk 2 & Parkir", "Entrance 2 & Parking"], warna: "#6E5AA8", isi: [["pintu-masuk-2", ["Pintu Masuk Ciantir 2 (satu-satunya akses mobil)", "Ciantir Entrance 2 (only car entrance)"]], ["loket-tiket-pintu-masuk-2", ["Loket Tiket Pintu Masuk 2 · Rp10.000/orang", "Entrance 2 ticket booth · IDR 10,000/person"]], ["parkir-wisata", ["Parkir Mobil 1 · Rp25.000", "Car park 1 · IDR 25,000"]], ["parkir-mobil-2", ["Parkir Mobil 2 · Rp25.000 (keduanya ±8 mnt jalan ke pantai)", "Car park 2 · IDR 25,000 (both ±8 min walk to beach)"]]] },
    { nama: ["Kawasan UMKM", "Market Area"], warna: zU.warna, isi: [[{ ll: zU.label, zona: zU }, ["Kawasan UMKM Pantai: warung, kuliner laut, oleh-oleh", "Beach market: food stalls, seafood, souvenirs"]]] },
    { nama: ["Kawasan Homestay", "Homestay Area"], warna: zH.warna, isi: [[{ ll: zH.label, zona: zH }, ["Kawasan Homestay: penginapan di rumah warga", "Homestay area: village home stays"]]] },
    { nama: ["Pantai", "Beach"], warna: "#DF9232", isi: [[{ ll: ciantir.lokasi }, ["Tulisan \u201cPantai Ciantir\u201d", "\u201cPantai Ciantir\u201d sign"]], ["spot-sunset"]] },
    { nama: ["Fasilitas Umum", "Public Facilities"], warna: "#2A8FA5", isi: [["masjid"], ["tic"], ["balai-warga"]] },
    { nama: ["Keselamatan", "Safety"], warna: "#C94545", isi: [["pos-balawista"], ["poskespan"], ["papan-jalur-evakuasi"]] },
  ]; } };
const TANJUNG_LAYAR = PETA_TANJUNG_LAYAR && { PETA: PETA_TANJUNG_LAYAR, ISO: ISO_TANJUNG_LAYAR, svg: "assets/ilustrasi/peta-tanjung-layar-225.svg", judul: "judulTanjungLayar", pusatKompas: [-6.99, 106.3086],
  kelompok: (zU, zH) => [
    { nama: ["Akses & Parkir", "Access & Parking"], warna: "#2E5E9E", isi: [
      ["pertigaan-ciantir-tanjung-layar", ["Pertigaan: Ciantir lurus, Tanjung Layar belok kiri (papan arah)", "Junction: Ciantir straight, Tanjung Layar left (sign)"]],
      ["tempat-parkir-tanjung-layar", ["Parkir · mobil Rp25.000 (Jumat–Minggu mobil parkir di Parkir Mobil 1 & 2), motor gratis", "Parking · car IDR 25,000 (Fri–Sun cars use Car parks 1 & 2), motorbike free"]],
      ["jalan-turun-ke-batu-layar", ["Jalan turun ke batu layar", "Path down to the sail rocks"]]] },
    { nama: ["Kawasan UMKM", "Food Stalls"], warna: zU.warna, isi: [[{ ll: zU.label, zona: zU }, ["Warung makan, kopi & jajanan di jalan pantai", "Food, coffee & snack stalls on the beach road"]]] },
    { nama: ["Kawasan Penginapan", "Homestays"], warna: zH.warna, isi: [[{ ll: zH.label, zona: zH }, ["Penginapan & villa warga", "Village guesthouses & villas"]]] },
    { nama: ["Pantai & Spot", "Beach & Sights"], warna: "#DF9232", isi: [["batu-layar", ["Batu Layar · aman didekati saat surut", "Sail rocks · safe at low tide"]], ["tulisan-tanjung-layar"], ["gigi-hiu", ["Spot Foto Gigi Hiu · didekati saat surut", "Shark Tooth rocks · at low tide"]], ["spot-foto-perahu"], ["spot-foto-pohon-lampu"], ["papan-nama-panorama-beach"]] },
    { nama: ["Fasilitas Umum", "Public Facilities"], warna: "#2A8FA5", isi: [["papan-informasi-tanjung-layar"], ["musholla"]] },
    { nama: ["Keselamatan", "Safety"], warna: "#C94545", isi: [["pos-balawista-tanjung-layar"]] },
  ] };

const LEGON_PARI = PETA_LEGON_PARI && ISO_LEGON_PARI && { PETA: PETA_LEGON_PARI, ISO: ISO_LEGON_PARI, svg: "assets/ilustrasi/peta-legon-pari-225.svg", judul: "judulLegonPari", pusatKompas: [-6.9875, 106.322],
  kelompok: (zU) => [
    { nama: ["Akses & Parkir", "Access & Parking"], warna: "#2E5E9E", isi: [
      ["gang-masuk-legon-pari-gerbang-awal", ["Gang masuk (gerbang awal) · ±22 mnt jalan, ±8 mnt motor", "Lane entrance (first gate) · ±22 min walk, ±8 min motorbike"]],
      ["parkir-mobil-wisata-legon-pari", ["Parkir mobil Rp25.000 · ±18 mnt jalan, ±6 mnt motor", "Car park IDR 25,000 · ±18 min walk, ±6 min motorbike"]],
      ["jembatan-cisawarna", ["Jembatan Cisawarna · motor & pejalan kaki", "Cisawarna Bridge · motorbikes & walkers"]],
      ["gapura-pantai-legon-pari", ["Gapura · tiket Rp10.000/orang", "Gate · ticket IDR 10,000/person"]]] },
    { nama: ["Kawasan UMKM", "Food Stalls"], warna: zU.warna, isi: [[{ ll: zU.label, zona: zU }, ["Warung makan, ikan bakar, kopi & jajanan di jalan pantai", "Food, grilled fish, coffee & snack stalls on the beach road"]]] },
    { nama: ["Penginapan", "Places to Stay"], warna: "#4E9F6A", isi: [["penginapan-hk-lotto"], ["warung-dan-penginapan-3-saudara"], ["warung-dan-penginapan-razky"]] },
    { nama: ["Pantai & Spot", "Beach & Sights"], warna: "#DF9232", isi: [["perahu-nelayan", ["Perahu nelayan bersandar", "Beached fishing boats"]], ["karang-beureum"], ["karang-taraje"]] },
    { nama: ["Fasilitas Umum", "Public Facilities"], warna: "#2A8FA5", isi: [["papan-peta-kawasan-desa-sawarna"], ["papan-arah-karang-beureum-250-m"], ["papan-asal-usul-karang-taraje"], ["sewa-tenda-toilet-umum"]] },
    { nama: ["Keselamatan", "Safety"], warna: "#C94545", isi: [["pos-penjaga-pantai"]] },
  ] };

const GOA_LANGIR = PETA_GOA_LANGIR && ISO_GOA_LANGIR && { PETA: PETA_GOA_LANGIR, ISO: ISO_GOA_LANGIR, svg: "assets/ilustrasi/peta-goa-langir-0.svg", arah: "0", judul: "judulGoaLangir", pusatKompas: [-6.9752, 106.2935], kompasBawah: true, // pojok kiri atas = hutan; kiri bawah = awan
  kelompok: (zU) => [
    { nama: ["Akses & Parkir", "Access & Parking"], warna: "#2E5E9E", isi: [
      ["gerbang-goa-langir", ["Gerbang dari jalan raya · ±940 m ke goa", "Gate from the main road · about 940 m to the cave"]],
      ["area-parkir-wisata-goa-langir", ["Parkir: mobil Rp25.000, motor Rp5.000 · tiket Rp10.000/orang", "Parking: car IDR 25,000, motorbike IDR 5,000 · ticket IDR 10,000/person"]],
      ["parkiran"]] },
    { nama: ["Kawasan UMKM", "Food Stalls"], warna: zU.warna, isi: [[{ ll: zU.label, zona: zU }, ["Warung makan, ikan bakar, mi ayam & kopi di tepi pasir", "Food, grilled fish, noodle & coffee stalls on the sand"]]] },
    { nama: ["Penginapan", "Places to Stay"], warna: "#4E9F6A", isi: [["villa-kemekes-goa-langir"], ["penginapan-pesona-3-putri"], ["penginapan-sinar-goa-langir"], ["villa-mboy"], ["penginapan-sagara-putra-warung"]] },
    { nama: ["Pantai & Spot", "Beach & Sights"], warna: "#DF9232", isi: [["goa-langir", ["Goa Langir · masuk hanya saat surut", "Goa Langir cave · enter only at low tide"]], ["spot-foto-pantai-goa-langir"], ["area-camping", ["Area camping · Rp35.000", "Camping area · IDR 35,000"]]] },
    { nama: ["Fasilitas Umum", "Public Facilities"], warna: "#2A8FA5", isi: [["toilet-umum"], ["musholla"], ["sewa-tenda-atv"], ["sewa-tikar-tripod"]] },
    { nama: ["Keselamatan", "Safety"], warna: "#C94545", isi: [["pos-penjaga-pantai"], ["papan-dilarang-berenang", ["Dilarang berenang: ombak & arus kuat", "No swimming: strong waves & currents"]]] },
  ] };

const KARANG_BOKOR = PETA_KARANG_BOKOR && ISO_KARANG_BOKOR && { PETA: PETA_KARANG_BOKOR, ISO: ISO_KARANG_BOKOR, svg: "assets/ilustrasi/peta-karang-bokor-225.svg", judul: "judulKarangBokor", pusatKompas: [-6.9765, 106.2800],
  kelompok: (zU) => [
    { nama: ["Akses & Parkir", "Access & Parking"], warna: "#2E5E9E", isi: [
      ["pintu-masuk-karang-bokor", ["Pintu masuk dari jalan raya", "Entrance from the main road"]],
      ["pos-jaga-loket", ["Pos jaga & loket · tiket Rp20.000/orang (termasuk Jembatan Tanjung Beruk)", "Guard post & tickets · IDR 20,000/person (incl. Tanjung Beruk Bridge)"]],
      ["parkiran", ["Parkiran · mobil Rp5.000, motor Rp3.000", "Parking · car IDR 5,000, motorbike IDR 3,000"]], ["parkir-motor-mobil"], ["pintu-masuk-ujung-tanjung"]] },
    { nama: ["Ujung Tanjung", "Headland Tip"], warna: zU.warna, isi: [[{ ll: zU.label, zona: zU }, ["Warung, gazebo, ayunan & area foto", "Food stalls, gazebos, swings & photo areas"]], ["warung-mamah-ayang"], ["fotografer-karang-bokor"]] },
    { nama: ["Pantai & Spot", "Beach & Sights"], warna: "#DF9232", isi: [["karang-bokor", ["Karang Bokor · jangan turun saat ombak besar", "Karang Bokor rocks · stay off in big waves"]], ["tulisan-karang-bokor-area-foto"], ["area-berfoto"], ["spot-foto-perahu"]] },
    { nama: ["Fasilitas Umum", "Public Facilities"], warna: "#2A8FA5", isi: [["toilet-umum"], ["musholla"], ["tempat-cuci-tangan"], ["denah-peta-kawasan"]] },
    { nama: ["Keselamatan", "Safety"], warna: "#C94545", isi: [["pos-keamanan-sewa-tikar"], ["papan-peringatan-rawan-tsunami", ["Rawan tsunami: gempa kuat / laut surut → naik ke tempat tinggi", "Tsunami zone: strong quake / sea recedes → go to high ground"]]] },
  ] };

const dalamLL = (tt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [yi, xi] = poly[i], [yj, xj] = poly[j]; if ((yi > tt.lat) !== (yj > tt.lat) && tt.lng < ((xj - xi) * (tt.lat - yi)) / (yj - yi) + xi) c = !c; } return c; };
function petaDetail(b, K) {
  const { PETA, ISO } = K;
  const v = ISO.arah[K.arah || "225"], P = proyektor(ISO, v.m); // arah gambar = arah bawaan peta (Goa Langir 0°)
  const pulau = PETA.pulau.map(P);
  const box = [Math.min(...pulau.map((q) => q[0])) - 25, Math.min(...pulau.map((q) => q[1])) - 18, Math.max(...pulau.map((q) => q[0])) + 25, Math.max(...pulau.map((q) => q[1])) + 105];
  const bk = bingkai(box, { x: 0, y: 0, w: W, h: PETA_T });
  const ke = (ll) => bk.px(P(ll));
  const t = (id) => PETA.titik.find((x) => x.id === id && !x.contoh && x.aktif !== false) || (id === "pintu-masuk" ? PETA.titik.find((x) => x.id === id) : null);
  const zU = PETA.zona.find((z) => z.id === "zona-umkm"), zH = PETA.zona.find((z) => z.id === "zona-homestay");
  const KELOMPOK = K.kelompok(zU, zH); // kawasan & isinya (urutan = urutan nomor)
  const bi = b === "en" ? 1 : 0;
  let no = 0; const pin = [], kotak = [];
  for (const k of KELOMPOK) {
    const li = [];
    for (const [ref, teks] of k.isi) {
      const tt = typeof ref === "string" ? t(ref) : null;
      if (typeof ref === "string" && !tt) continue; // belum terverifikasi
      const ll = tt ? [tt.lat, tt.lng] : ref.ll;
      no++;
      const [x, y] = ke(ll);
      pin.push({ x, y, no, warna: k.warna, ...(ref?.zona ? { ikon: ref.zona.ikon, warnaIkon: ref.zona.warnaIkon } : {}) });
      li.push(`<li><b style="background:${k.warna};color:${teksDi(k.warna)}">${no}</b><span>${esc(teks ? teks[bi] : nm(tt, b))}</span></li>`);
    }
    if (li.length) kotak.push(`<div class="kotak"><h2 style="background:${k.warna};color:${teksDi(k.warna)}">${k.nama[bi].toUpperCase()}</h2><ol>${li.join("")}</ol></div>`);
  }
  // toilet: ikon (tanpa nomor), yang berdekatan digabung
  const toilet = [];
  for (const tt of PETA.titik.filter((x) => x.kategori === "dasar" && x.id.startsWith("toilet") && !x.contoh && x.aktif !== false && PETA.pulau.length && dalamLL(x, PETA.pulau))) {
    const [x, y] = ke([tt.lat, tt.lng]);
    if (!toilet.some((q) => Math.hypot(q[0] - x, q[1] - y) < 64)) toilet.push([x, y]);
  }
  // kepala penanda & ikon toilet tidak menutupi bangunan/jalan (bila data hambatan ada; jalankan gen-ilustrasi dulu)
  const fHambatan = path.join(ROOT, K.svg.replace(/\.svg$/, "-hambatan.json"));
  let toiletPin = toilet.map(([x, y]) => ({ x, y, toilet: true }));
  if (fs.existsSync(fHambatan)) {
    const hb = JSON.parse(fs.readFileSync(fHambatan, "utf8"));
    const ditaruh = tempatkanPin(pin, hb, bk.px, bk.s);
    // toilet: ikon kecil (r 23), menghindari penanda yang sudah ada
    tempatkanPin(toiletPin, hb, bk.px, bk.s, ditaruh.map((q) => [q.x, q.y, q.r]));
  } else { for (const p of [...pin, ...toiletPin]) { p.hx = p.x; p.hy = p.y; } console.warn("hambatan tidak ada:", fHambatan); }
  const { garis, kepala } = susunPin(pin, 50, true); // sudah ditempatkan tempatkanPin: hanya jaga jarak minimum
  const garisToilet = toiletPin.filter((p) => Math.hypot(p.hx - p.x, p.hy - p.y) > 8).map((p) => `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${p.hx.toFixed(1)}" y2="${p.hy.toFixed(1)}" stroke="#fff" stroke-width="6"/><line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${p.hx.toFixed(1)}" y2="${p.hy.toFixed(1)}" stroke="#6B7A8F" stroke-width="3"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#6B7A8F" stroke="#fff" stroke-width="2.5"/>`).join("");
  // kawasan UMKM & Homestay: garis putus-putus + label
  const pulauLayar = pulau.map((q) => bk.px(q)), dalamPulau = ([x, y]) => { let c = false; for (let i = 0, j = pulauLayar.length - 1; i < pulauLayar.length; j = i++) { const [xi, yi] = pulauLayar[i], [xj, yj] = pulauLayar[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const klip = `<clipPath id="cPulau"><polygon points="${pulauLayar.map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" ")}"/></clipPath>`;
  const zonaSvg = klip + `<g clip-path="url(#cPulau)">` + [zU, zH].filter(Boolean).map((z) => `<polygon points="${z.koordinat.map((q) => ke(q).map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="${z.warna}" fill-opacity="${ZONA_OPASITAS}"/>`).join("") + `</g>`;
  const labelZona = [[zU, b === "en" ? "MARKET AREA" : "KAWASAN UMKM"], [zH, b === "en" ? "HOMESTAY AREA" : "KAWASAN HOMESTAY"]].filter(([z]) => z)
    .map(([z, teks]) => {
      // titik tengah kawasan di pulau (sampel grid di dalam poligon kawasan & pulau), lalu dijauhkan dari kepala pin
      const zl = z.koordinat.map(ke), dalamZ = ([x, y]) => { let c = false; for (let i = 0, j = zl.length - 1; i < zl.length; j = i++) { const [xi, yi] = zl[i], [xj, yj] = zl[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
      const xs = zl.map((q) => q[0]), ys = zl.map((q) => q[1]); let sx = 0, sy = 0, n = 0;
      for (let gx = Math.min(...xs); gx < Math.max(...xs); gx += 12) for (let gy = Math.min(...ys); gy < Math.max(...ys); gy += 12) if (dalamZ([gx, gy]) && dalamPulau([gx, gy])) { sx += gx; sy += gy; n++; }
      let x = sx / n, y = sy / n;
      const halang = [...pin.map((p) => [p.hx, p.hy]), ...toiletPin.map((p) => [p.hx, p.hy])], lebarL = teks.length * 12 + 50;
      for (let ulang = 0; ulang < 30 && halang.some(([hx, hy]) => Math.abs(hx - x) < lebarL / 2 + 40 && Math.abs(hy - y) < 58); ulang++) y += 24;
      return `<div class="zona-label" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;background:${z.warna};color:${teksDi(z.warna)}">${teks}</div>`; }).join("");
  const toiletHtml = toiletPin.map((p) => `<div class="pin-ikon" style="left:${p.hx.toFixed(1)}px;top:${p.hy.toFixed(1)}px">${ikon("toilet")}</div>`).join("");
  // kompas & skala
  const c = K.pusatKompas, [ax, ay] = ke(c), [nx, ny] = ke([c[0] + 0.001, c[1]]), [ex, ey] = ke([c[0], c[1] + 0.001]);
  const sudut = (Math.atan2(nx - ax, -(ny - ay)) * 180) / Math.PI;
  const pxPerM = (Math.hypot(nx - ax, ny - ay) / 110.6 + Math.hypot(ex - ax, ey - ay) / (111.32 * Math.cos((c[0] * Math.PI) / 180))) / 2;
  const ket = `<div class="kotak ket"><h2>${KATA[b].keterangan}</h2><ul>
    <li><i><span class="pin" style="position:static;margin:0;width:50px;height:50px;font-size:24px;border-width:4px;background:#2E5E9E">1</span></i>${KATA[b].kTempat}</li>
    <li><i><span class="pin-ikon" style="position:static;margin:0;width:50px;height:50px;border-width:4px">${ikon("toilet")}</span></i>${KATA[b].kToilet}</li>
    <li><i><svg width="54" height="40"><rect x="3" y="3" width="48" height="34" rx="8" fill="${zU.warna}" fill-opacity="${ZONA_OPASITAS + 0.1}"/></svg></i>${KATA[b].kUmkm}</li>
    ${zH ? `<li><i><svg width="54" height="40"><rect x="3" y="3" width="48" height="34" rx="8" fill="${zH.warna}" fill-opacity="${ZONA_OPASITAS + 0.1}"/></svg></i>${KATA[b].kHomestay}</li>` : ""}
    <li><i><svg width="54" height="40"><path d="M2 28C18 28 30 12 52 12" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M2 28C18 28 30 12 52 12" fill="none" stroke="#C3C8CE" stroke-width="9" stroke-linecap="round"/></svg></i>${KATA[b].kJalan}</li>
  </ul>
  <p class="catatan"><span class="ikon2"><span style="background:#6B7A8F">${ikon("toilet")}</span><span style="background:#7A7F22">${ikon("masjid")}</span></span><span>${KATA[b].catatanWarung}</span></p></div>`; // berlaku untuk semua peta detail
  return { judul: KATA[b][K.judul], html: `
  <div class="peta"><img src="${url(K.svg)}" style="left:${bk.ox.toFixed(1)}px;top:${bk.oy.toFixed(1)}px;width:${(v.w * bk.s).toFixed(1)}px;height:${(v.h * bk.s).toFixed(1)}px">
    <svg class="lapis" viewBox="0 0 ${W} ${PETA_T}">${zonaSvg}${garisToilet}${garis}</svg>${toiletHtml}${kepala}${kompas(sudut, b, K.kompasBawah)}
    </div>${judul(KATA[b][K.judul], b, skala(pxPerM, 100, b) + logoKkn())}
  <div class="panel">${ket}<div class="daftar">${kotak.join("")}</div>${panelKanan(b)}</div>
  <p class="kredit">${KATA[b].kredit}</p>` };
}

// ================================================================ Peta besar Desa Sawarna
function petaSawarna(b) {
  const IS = ISO_SAWARNA, P = proyektor(IS, IS.m);
  const wisata = RUTE.tujuan.filter((w) => w.lokasi); // 18 wisata (pengguna, 8 Des 2026)
  const pp = wisata.map((w) => P(w.lokasi));
  const box = [Math.min(...pp.map((q) => q[0])) - 650, Math.min(...pp.map((q) => q[1])) - 900, Math.max(...pp.map((q) => q[0])) + 650, Math.max(...pp.map((q) => q[1])) + 650];
  const bk = bingkai(box, { x: 0, y: 0, w: W, h: PETA_T });
  const ke = (ll) => bk.px(P(ll));
  const WARNA = ["#2E5E9E", "#C9822B", "#2A8FA5", "#6E5AA8", "#4E9F6A", "#BF5A8C"];
  // urutan nomor: kiri → kanan di gambar (tampilan 225°: barat di kanan)
  const urut = wisata.map((w) => ({ w, ll: w.lokasi, x: ke(w.lokasi)[0] })).sort((a, c) => a.x - c.x);
  const bi = b === "en" ? "_en" : "";
  const singkat = (s) => { s = String(s || "").trim(); if (!s) return ""; const m = s.split(/(?<=[.;])\s|:\s/)[0]; return m.replace(/[.;]$/, ""); };
  const pin = [], kotak = [], ikonHtml = [];
  urut.forEach(({ w }, i) => {
    const warna = WARNA[i % WARNA.length], no = i + 1, [x0, y0] = ke(w.lokasi);
    // geserIkon (wisata berdekatan, mis. Karang Beureum di samping Legon Pari): ikon digeser + garis penunjuk ke lokasi asli
    const [gx, gy] = w.geserGambar || (w.geserIkon || [0, 0]).map((v) => v * 2.3), x = x0 + gx, y = y0 + gy;
    if (process.env.LOG_POSISI && b === "id") console.log(w.id, Math.round(x0), Math.round(y0), "→", Math.round(x), Math.round(y));
    if (gx || gy) ikonHtml.push(`<svg class="lapis" style="pointer-events:none" viewBox="0 0 ${W} ${PETA_T}"><path d="M${x0.toFixed(0)} ${y0.toFixed(0)}L${x.toFixed(0)} ${y.toFixed(0)}" stroke="${warna}" stroke-width="6" stroke-linecap="round"/><circle cx="${x0.toFixed(0)}" cy="${y0.toFixed(0)}" r="12" fill="${warna}" stroke="#fff" stroke-width="4"/></svg>`);
    ikonHtml.push(`<div style="position:absolute;left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:150px;height:150px;margin:-160px 0 0 -75px;border-radius:50%;background:#fff;border:7px solid ${warna};box-shadow:0 10px 24px rgba(15,30,50,.35);overflow:hidden">${ikonWisata(w.id).replace('class="iw-svg"', 'width="136" height="136"')}</div>
      <div class="pin" style="left:${(x + 62).toFixed(0)}px;top:${(y - 150).toFixed(0)}px;background:${warna}">${no}</div>
      <div class="zona-label" style="left:${x.toFixed(0)}px;top:${(y + 36).toFixed(0)}px;background:${warna};font-size:32px">${esc(nm(w, b))}</div>
      <svg class="lapis" style="pointer-events:none" viewBox="0 0 ${W} ${PETA_T}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="12" fill="${warna}" stroke="#fff" stroke-width="4"/></svg>`);
    // parkirSingkat: versi ringkas untuk gambar bila ada
    let info = singkat(w["tiket" + bi] || w.tiket) || singkat(w["waktu" + bi] || w.waktu) || singkat(w["akses" + bi] || w.akses);
    if (info.length > 78) info = info.slice(0, info.lastIndexOf(" ", 76)) + "…";
    kotak.push(`<li><b style="background:${warna}">${no}</b><span>${esc(nm(w, b))}${w.peta ? ` <em>${b === "en" ? "detail map" : "peta detail"}</em>` : ""}<small>${esc(info)}</small></span></li>`);
  });
  // titik penting non-wisata (Kantor Desa Sawarna): gedungnya sudah tergambar di ilustrasi; di sini label biru tua tanpa nomor
  for (const w of (RUTE.penting || []).filter((x) => x.lokasi)) {
    const [x, y] = ke(w.lokasi);
    ikonHtml.push(`<svg class="lapis" style="pointer-events:none" viewBox="0 0 ${W} ${PETA_T}"><rect x="${(x - 13).toFixed(0)}" y="${(y - 13).toFixed(0)}" width="26" height="26" rx="5" fill="${WARNA_PENTING}" stroke="#fff" stroke-width="4"/></svg>
      <div class="zona-label" style="left:${x.toFixed(0)}px;top:${(y + 40).toFixed(0)}px;background:${WARNA_PENTING};font-size:28px;display:flex;align-items:center;gap:8px">${IKON_KANTOR}${esc(nm(w, b))}</div>`);
  }
  const c = urut[Math.floor(urut.length / 2)].ll, [ax, ay] = ke(c), [nx, ny] = ke([c[0] + 0.01, c[1]]), [ex, ey] = ke([c[0], c[1] + 0.01]);
  const sudut = (Math.atan2(nx - ax, -(ny - ay)) * 180) / Math.PI;
  const pxPerM = (Math.hypot(nx - ax, ny - ay) / 1106 + Math.hypot(ex - ax, ey - ay) / (1113.2 * Math.cos((c[0] * Math.PI) / 180))) / 2;
  const meter = pxPerM * 1000 > 500 ? 500 : 1000;
  const ket = `<div class="kotak ket"><h2>${KATA[b].keterangan}</h2><ul>
    <li><i><span class="pin" style="position:static;margin:0;width:50px;height:50px;font-size:24px;border-width:4px;background:#2E5E9E">1</span></i>${KATA[b].kWisata}</li>
    <li><i><svg width="44" height="44"><rect x="8" y="8" width="28" height="28" rx="5" fill="${WARNA_PENTING}" stroke="#fff" stroke-width="4"/></svg></i>${b === "en" ? "Village office" : "Kantor desa"}</li>
    <li><i><svg width="54" height="40"><path d="M2 28C18 28 30 12 52 12" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M2 28C18 28 30 12 52 12" fill="none" stroke="#C3C8CE" stroke-width="9" stroke-linecap="round"/></svg></i>${KATA[b].kJalan}</li>
  </ul></div>`;
  return { html: `
  <div class="peta"><img src="${url("assets/ilustrasi/peta-sawarna.svg")}" style="left:${bk.ox.toFixed(1)}px;top:${bk.oy.toFixed(1)}px;width:${(IS.w * bk.s).toFixed(1)}px;height:${(IS.h * bk.s).toFixed(1)}px">
    ${ikonHtml.join("")}${kompas(sudut, b)}</div>${judul(KATA[b].judulSawarna, b, skala(pxPerM, meter, b) + logoKkn())}
  <div class="panel">${ket}<div class="kotak kw-daftar"><h2 style="background:#244A7A">${b === "en" ? "ATTRACTIONS" : "DAFTAR WISATA"}</h2><ol>${kotak.join("")}</ol></div>${panelKanan(b)}</div>
  <p class="kredit">${KATA[b].kredit}</p>` };
}


// ================================================================ Peta kawasan Desa Wisata Sawarna (2D, tampak atas, utara di atas)
// Konsep dari peta kawasan Pemerintah Desa Sawarna (2016), digambar ulang dengan gaya situs (pengguna, 8 Des 2026): daratan,
// laut, sungai & jalan dari OpenStreetMap (data/sawarna.json); 18 titik wisata dari js/rute.js (7 berpeta detail + 11 tambahan)
// berlabel foto/ikon & nomor; logo Universitas Bhayangkara & KKN di pita judul; daftar wisata bernomor + info singkat di panel bawah.
const GEO_SW = JSON.parse(fs.readFileSync(path.join(ROOT, "data/sawarna.json"), "utf8"));
// semua jalan OSM (termasuk track, setapak, footway) & rute ke tiap wisata (tools/siapkan-rute-kawasan.py)
const JALAN_KW = JSON.parse(fs.readFileSync(path.join(ROOT, "data/jalan-kawasan.json"), "utf8")).jalan;
const RUTE_KW = JSON.parse(fs.readFileSync(path.join(ROOT, "data/rute-kawasan.json"), "utf8")).rute;
const JENIS_KW = {
  pantai: { warna: "#2E7DBA", id: "Pantai & karang", en: "Beaches & rocks" },
  goa: { warna: "#9A6A3E", id: "Gua", en: "Caves" },
  bukit: { warna: "#3F8F5A", id: "Bukit & panorama", en: "Hills & viewpoints" },
  spot: { warna: "#D9603F", id: "Spot wisata", en: "Attractions" },
};
// poin ringkas daftar wisata di JPG peta kawasan (pengguna, 9 Des 2026: tanpa teks terpotong "…"); [id, en], maks. 2 poin
const POIN_KW = {
  "ciantir": [["Tiket Rp10.000/orang", "Mobil lewat Pintu Masuk 2"], ["Ticket IDR 10,000/person", "Cars use Entrance 2"]],
  "tanjung-layar": [["Tiket Rp10.000 (satu pintu Ciantir)", "Datang saat air surut"], ["Ticket IDR 10,000 (via Ciantir)", "Visit at low tide"]],
  "legon-pari": [["Tiket Rp10.000/orang", "Mobil parkir sebelum jembatan"], ["Ticket IDR 10,000/person", "Cars park before the bridge"]],
  "karang-beureum": [["Jalur Legon Pari, ±250 m"], ["Via Legon Pari path, ~250 m"]],
  "karang-taraje": [["Ujung timur teluk Legon Pari"], ["East end of Legon Pari bay"]],
  "goa-langir": [["Tiket Rp10.000 · camping Rp35.000", "Mulut goa aman saat surut"], ["Ticket IDR 10,000 · camping 35,000", "Cave mouth safe at low tide"]],
  "karang-bokor": [["Tiket Rp20.000 (+ Tanjung Beruk)", "Parkir di tepi jalan raya"], ["Ticket IDR 20,000 (+ Tanjung Beruk)", "Parking by the main road"]],
  "pulo-manuk": [["Motor Rp5.000 · mobil Rp20.000", "Ke pulau hanya saat surut"], ["Motorbike IDR 5,000 · car 20,000", "Island only at low tide"]],
  "tanjung-beruk": [["Termasuk tiket Karang Bokor", "Pagi atau sore saat cerah"], ["Included in Karang Bokor ticket", "Morning or late afternoon"]],
  "goa-sarah": [["Tiket ±Rp10.000 (Goa Langir)", "Saat surut & cerah"], ["Ticket ~IDR 10,000 (Goa Langir)", "At low tide, clear weather"]],
  "goa-seribu-candi": [["Tiket ±Rp10.000 (Goa Langir)", "Jalur masuk sulit"], ["Ticket ~IDR 10,000 (Goa Langir)", "Difficult access path"]],
  "bukit-cariang": [["Buka 09.00–16.00 WIB", "Di tepi jalan raya"], ["Open 09:00–16:00 WIB", "By the main road"]],
  "pantai-muara": [["Retribusi ±Rp5.000–10.000", "±3 menit jalan kaki"], ["Fee ~IDR 5,000–10,000", "~3 min walk"]],
  "surfing-spot": [["Termasuk tiket Ciantir", "Musim Mei–Oktober"], ["Included in Ciantir ticket", "Season May–October"]],
  "karang-bodas": [["±27 menit jalan kaki", "Matahari terbit, saat surut"], ["~27 min walk", "Sunrise, at low tide"]],
  "bukit-senyum": [["±17 menit jalan kaki, menanjak", "Sebaiknya dengan pemandu"], ["~17 min uphill walk", "Best with a local guide"]],
  "pasir-tangkil": [["Gua ±Rp5.000 · senter ±Rp5.000", "±30 menit jalan kaki"], ["Cave ~IDR 5,000 · torch ~5,000", "~30 min walk"]],
  "goa-lalay": [["Tiket ±Rp5.000 · buka 07.00–17.30", "Helm & senter ±Rp10.000"], ["Ticket ~IDR 5,000 · 07:00–17:30", "Helmet & torch ~IDR 10,000"]],
};
const WARNA_PENTING = "#244A7A";
// ikon gedung kecil (putih) untuk penanda kantor desa di label
const IKON_KANTOR = `<svg viewBox="0 0 24 24" width="24" height="24" fill="#fff"><path d="M12 3 2 8v2h20V8z"/><path d="M4 11h2.5v7H4zM10.75 11h2.5v7h-2.5zM17.5 11H20v7h-2.5zM2 19.5h20V22H2z"/></svg>`;
const namaLabel = (w, b) => (b === "en" ? w.namaPendek_en || w.namaPendek : w.namaPendek) || nm(w, b);
function petaKawasan(b) {
  const B = { barat: 106.2525, timur: 106.3415, utara: -6.9675, selatan: -7.0045 };
  const kx = W / (B.timur - B.barat), ky = PETA_T / (B.utara - B.selatan);
  const ke = ([la, ln]) => [(ln - B.barat) * kx, (B.utara - la) * ky];
  const d = (g) => g.map((q, i) => { const [x, y] = ke(q); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join("");
  // daratan: garis pantai barat→timur (dua garis OSM disambung) ditutup jauh ke utara
  const pantai = [...GEO_SW.pantai[0], ...GEO_SW.pantai[2].slice(1)].filter((q) => q[1] > B.barat - 0.01 && q[1] < B.timur + 0.01);
  const darat = `${d(pantai)}L${ke([-6.90, pantai.at(-1)[1]]).map((v) => v.toFixed(1)).join(" ")}L${ke([-6.90, pantai[0][1]]).map((v) => v.toFixed(1)).join(" ")}Z`;
  const pulauKecil = GEO_SW.pantai[1];
  const jalan = JALAN_KW.map((j) => ({ ...j, dd: d(j.garis) }));
  const air = GEO_SW.air.map((a) => `<path d="${d(a.garis)}" stroke="#7CB9E0" stroke-width="${a.kelas === "river" ? 9 : 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  let svg = `<defs><linearGradient id="kwLaut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE2F5"/><stop offset="1" stop-color="#8CC8EC"/></linearGradient>
    <pattern id="kwOmbak" width="220" height="90" patternUnits="userSpaceOnUse"><path d="M10 30q25-14 50 0t50 0M120 72q25-14 50 0t50 0" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/></pattern>
    <clipPath id="kwDarat"><path d="${darat}"/></clipPath>
    <filter id="kwBayang" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1B3A55" flood-opacity=".25"/></filter></defs>
    <rect width="${W}" height="${PETA_T}" fill="url(#kwLaut)"/><rect width="${W}" height="${PETA_T}" fill="url(#kwOmbak)"/>
    <path d="${darat}" fill="#F3E6C8" filter="url(#kwBayang)"/>
    <g clip-path="url(#kwDarat)"><path d="${d(pantai)}" stroke="#FBF3DF" stroke-width="34" fill="none" stroke-linejoin="round"/>
      <path d="${d(pantai)}" stroke="#E9D3A6" stroke-width="4" fill="none" transform="translate(0 -17)" opacity=".0"/>${air}</g>
    <path d="${d(pantai)}" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round" opacity=".9"/>
    <path d="${d(pulauKecil)}Z" fill="#B9AE98" stroke="#fff" stroke-width="3"/>`;
  // jalan: desa tipis putih bertepi krem, setapak/track cokelat putus-putus, jalan raya Sawarna–Bayah tebal bertepi gelap
  const kelasRaya = (j) => j.kelas === "tertiary", setapak = (j) => /^(track|path|footway|steps|bridleway)$/.test(j.kelas);
  const desa = (j) => !kelasRaya(j) && !setapak(j);
  svg += `<g clip-path="url(#kwDarat)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${jalan.filter(setapak).map((j) => `<path d="${j.dd}" stroke="#A8865A" stroke-width="4" stroke-dasharray="10 8"/>`).join("")}
    ${jalan.filter(desa).map((j) => `<path d="${j.dd}" stroke="#D9C49B" stroke-width="9"/>`).join("")}
    ${jalan.filter(desa).map((j) => `<path d="${j.dd}" stroke="#FFFDF7" stroke-width="5"/>`).join("")}
    ${jalan.filter(kelasRaya).map((j) => `<path d="${j.dd}" stroke="#5B4A36" stroke-width="20"/>`).join("")}
    ${jalan.filter(kelasRaya).map((j) => `<path d="${j.dd}" stroke="#FFFFFF" stroke-width="14"/>`).join("")}
    ${jalan.filter(kelasRaya).map((j) => `<path d="${j.dd}" stroke="#F2C14E" stroke-width="2.4" stroke-dasharray="18 16"/>`).join("")}</g>`;
  // rute ke tiap wisata: pantai berpeta detail = jalur tim KKN (KML/Google Earth & survei) dari data petanya; Tanjung Beruk lewat
  // jalur Karang Bokor & cabang ke tangga jembatan; Goa Sarah lewat jalur Goa Langir lalu menyusuri pantai; wisata lain = rute OSM.
  // Ruas yang belum ada jalannya di OSM = "perkiraan" (putus-putus).
  const jl = (P) => (P && P.jalur && P.jalur.koordinat) || [];
  const tim = [jl(PETA), PETA.jalur2?.koordinat || [], jl(PETA_TANJUNG_LAYAR), jl(PETA_LEGON_PARI), jl(PETA_GOA_LANGIR), jl(PETA_KARANG_BOKOR),
    ...((PETA_KARANG_BOKOR && PETA_KARANG_BOKOR.jalurCabang) || []).map((c) => (Array.isArray(c) ? c : c.garis))].filter((g) => g.length > 1);
  const garisRute = [...tim, ...Object.values(RUTE_KW).map((r) => r.garis).filter((g) => g.length > 1)];
  const goa = PETA_GOA_LANGIR && jl(PETA_GOA_LANGIR), sarah = RUTE.tujuan.find((w) => w.id === "goa-sarah");
  const putus = [...Object.values(RUTE_KW).map((r) => r.perkiraan).filter((g) => g.length > 1), ...(goa && sarah ? [[goa.at(-1), sarah.lokasi]] : [])];
  svg += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${garisRute.map((g) => `<path d="${d(g)}" stroke="#fff" stroke-width="17" opacity=".9"/>`).join("")}
    ${putus.map((g) => `<path d="${d(g)}" stroke="#fff" stroke-width="13" opacity=".8" stroke-dasharray="2 20"/>`).join("")}
    ${garisRute.map((g) => `<path d="${d(g)}" stroke="#E2573A" stroke-width="9"/>`).join("")}
    ${putus.map((g) => `<path d="${d(g)}" stroke="#E2573A" stroke-width="7" stroke-dasharray="14 12"/>`).join("")}</g>`;
  // nama tempat umum
  const teksPeta = (ll, teks, uk, warna, gaya = "") => { const [x, y] = ke(ll); return `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" text-anchor="middle" font-size="${uk}" font-weight="800" fill="${warna}" letter-spacing=".12em" ${gaya}>${teks}</text>`; };
  svg += teksPeta([-7.0005, 106.2820], b === "en" ? "INDIAN OCEAN" : "SAMUDRA HINDIA", 64, "#FFFFFF", `opacity=".85" font-style="italic"`);
  svg += teksPeta([-6.9715, 106.3135], b === "en" ? "SAWARNA VILLAGE" : "DESA SAWARNA", 46, "#8A7350", `opacity=".75"`);
  svg += teksPeta([-6.9712, 106.2725], b === "en" ? "Sawarna–Bayah road" : "Jalan Raya Sawarna–Bayah", 30, "#5B4A36", `opacity=".8" font-style="italic"`);

  // titik wisata: nomor barat → timur (utara di atas)
  const wisata = RUTE.tujuan.filter((w) => w.lokasi).map((w) => ({ w, j: JENIS_KW[w.jenis || "pantai"], p: ke(w.lokasi) })).sort((a, c) => a.p[0] - c.p[0]);
  // titik penting non-wisata (Kantor Desa Sawarna, pengguna 9 Des 2026): penanda persegi biru tua tanpa nomor, tidak masuk daftar wisata
  const pentingKw = (RUTE.penting || []).filter((w) => w.lokasi).map((w) => ({ w: { ...w, penting: true }, j: { warna: WARNA_PENTING }, p: ke(w.lokasi) }));
  // Label (foto, nomor, nama) TIDAK boleh menutupi rute & isi peta (pengguna, 9 Des 2026): ditempatkan otomatis, laut diutamakan.
  // Daratan dirasterkan (sel 10 px); tiap label dicari posisi bebas terdekat dari titiknya — seluruh kotaknya di laut,
  // tidak menimpa label lain, mata angin, maupun tulisan "Samudra Hindia". Di darat hanya titik kecil & garis penunjuk.
  const SEL = 10, kol = Math.ceil(W / SEL), bar = Math.ceil(PETA_T / SEL);
  const poliDarat = [...pantai.map(ke), ke([-6.90, pantai.at(-1)[1]]), ke([-6.90, pantai[0][1]])];
  const diDarat = ([x, y]) => { let c = false; for (let i = 0, k = poliDarat.length - 1; i < poliDarat.length; k = i++) { const [xi, yi] = poliDarat[i], [xk, yk] = poliDarat[k]; if ((yi > y) !== (yk > y) && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) c = !c; } return c; };
  let terisi = new Uint8Array(kol * bar);
  for (let r = 0; r < bar; r++) for (let c = 0; c < kol; c++) terisi[r * kol + c] = diDarat([c * SEL + SEL / 2, r * SEL + SEL / 2]) ? 1 : 0;
  const tandai = (x0, y0, x1, y1) => { for (let r = Math.max(0, Math.floor(y0 / SEL)); r < Math.min(bar, Math.ceil(y1 / SEL)); r++) for (let c = Math.max(0, Math.floor(x0 / SEL)); c < Math.min(kol, Math.ceil(x1 / SEL)); c++) terisi[r * kol + c] = 1; };
  const bebas = (x0, y0, x1, y1) => { if (x0 < 12 || y0 < 12 || x1 > W - 12 || y1 > PETA_T - 12) return false;
    for (let r = Math.floor(y0 / SEL); r < Math.ceil(y1 / SEL); r++) for (let c = Math.floor(x0 / SEL); c < Math.ceil(x1 / SEL); c++) if (terisi[r * kol + c]) return false; return true; };
  const terisiDarat = terisi.slice(); // daratan murni: label boleh di darat kosong, tetapi dikenai biaya (laut diutamakan)
  // Yang TIDAK boleh tertutup label: rute, jalan, setapak, sungai, garis pantai, titik wisata & tulisan peta.
  terisi = new Uint8Array(kol * bar);
  const coret = (g, rad) => { const P = g.map(ke); for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 5));
    for (let k = 0; k <= n; k++) { const qx = ax + (bx - ax) * k / n, qy = ay + (by - ay) * k / n; tandai(qx - rad, qy - rad, qx + rad, qy + rad); } } };
  for (const j of JALAN_KW.filter((j) => setapak(j))) coret(j.garis, 8);
  const setapakTerisi = terisi.slice(); terisi = new Uint8Array(kol * bar); // setapak tipis: boleh tertutup tetapi berbiaya
  for (const j of JALAN_KW.filter((j) => !setapak(j))) coret(j.garis, kelasRaya(j) ? 16 : 10);
  for (const a of GEO_SW.air) coret(a.garis, a.kelas === "river" ? 10 : 8);
  for (const g of [...garisRute, ...putus]) coret(g, 14);
  coret(pantai, 12);
  for (const { p: [x, y] } of [...wisata, ...pentingKw]) tandai(x - 26, y - 26, x + 26, y + 26);
  const garisTerisi = terisi.slice(); // untuk menghitung garis penunjuk yang memotong rute/jalan/titik lain
  for (const [ll, lebar] of [[[-6.9715, 106.3135], 520], [[-6.9712, 106.2725], 560]]) { const [tx, ty] = ke(ll); tandai(tx - lebar / 2, ty - 50, tx + lebar / 2, ty + 16); }
  tandai(30, PETA_T - 392, 392, PETA_T - 30); // mata angin
  { const [tx, ty] = ke([-7.0005, 106.2820]); tandai(tx - 380, ty - 60, tx + 380, ty + 20); } // tulisan "Samudra Hindia"
  const dasarTerisi = terisi.slice(), LH = 86, JARAK = 14;
  const silang = (a, b2, c, d2) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return o(a, b2, c) !== o(a, b2, d2) && o(c, d2, a) !== o(c, d2, b2); };
  const K19 = Array.from({ length: 19 }, (_, i) => (i + 1) / 20);
  const lewatKotak = (ax, ay, bx, by, x0, y0, x1, y1) => K19.some((k) => { const qx = ax + (bx - ax) * k, qy = ay + (by - ay) * k; return qx > x0 - 6 && qx < x1 + 6 && qy > y0 - 6 && qy < y1 + 6; });
  const selDarat = (x0, y0, x1, y1) => { let n = 0; for (let r = Math.floor(y0 / SEL); r < Math.ceil(y1 / SEL); r++) for (let c = Math.floor(x0 / SEL); c < Math.ceil(x1 / SEL); c++) n += terisiDarat[r * kol + c] + 6 * setapakTerisi[r * kol + c]; return n; };
  const potongGaris = (x, y, nx, ny, dd) => { let n = 0, k0 = Math.max(1, Math.ceil(dd / 8)); for (let k = 1; k < k0; k++) { const qx = x + (nx - x) * k / k0, qy = y + (ny - y) * k / k0; if (Math.hypot(qx - x, qy - y) > 40 && garisTerisi[Math.floor(qy / SEL) * kol + Math.floor(qx / SEL)]) n++; } return n; };
  const biayaPos = (x, y, nx, ny, dd, x0, y0, x1, y1) => dd + 0.3 * panjangDarat(x, y, nx, ny, dd) + 0.7 * selDarat(x0, y0, x1, y1) + 50 * potongGaris(x, y, nx, ny, dd);
  const panjangDarat = (x, y, nx, ny, dd) => { let s2 = 0; for (let k = 1; k <= 8; k++) { const qx = x + (nx - x) * (k - 0.5) / 8, qy = y + (ny - y) * (k - 0.5) / 8; if (terisiDarat[Math.floor(qy / SEL) * kol + Math.floor(qx / SEL)]) s2 += dd / 8; } return s2; };
  // pergeseran pusat label, terurut dari yang terdekat (pencarian berhenti bila tak mungkin lebih baik)
  const GES = []; for (let dy = -PETA_T; dy <= PETA_T; dy += 15) for (let dx = -W; dx <= W; dx += 15) GES.push([dx, dy, Math.hypot(dx, dy)]);
  GES.sort((u, v) => u[2] - v[2]);
  const titikLabel = [...wisata.map((o, i) => ({ ...o, no: i + 1 })), ...pentingKw.map((o, i) => ({ ...o, no: `k${i}` }))].map((o) => ({ ...o, lw: o.w.penting ? Math.round((10 + 40 + 10 + 29 + namaLabel(o.w, b).length * 16.8) * 1.06) : Math.round((72 + 10 + 40 + 10 + 29 + nm(o.w, b).length * 16.8) * 1.06) }));
  // Kandidat posisi tiap label (bebas dari rute/jalan/sungai/pantai/titik/tulisan), lalu kombinasi terbaik dicari dengan
  // simulated annealing: label tak boleh bertumpuk; garis penunjuk yang bersilangan atau menembus label lain dihukum.
  const KMAX = 150, KAND = titikLabel.map((t2) => {
    const [x, y] = t2.p, lw = t2.lw, setDiag = Math.hypot(lw / 2, LH / 2), daftar = [];
    for (const [dx, dy, jr] of GES) {
      if (daftar.length >= KMAX && jr - setDiag > daftar[daftar.length - 1].skor) break;
      const cx = x + dx, cy = y + dy, x0 = cx - lw / 2, y0 = cy - LH / 2, x1 = cx + lw / 2, y1 = cy + LH / 2;
      const nx = Math.max(x0, Math.min(x, x1)), ny = Math.max(y0, Math.min(y, y1)), dd = Math.hypot(nx - x, ny - y);
      if (dd < 45 || !bebas(x0 - JARAK, y0 - JARAK, x1 + JARAK, y1 + JARAK)) continue;
      const skor = biayaPos(x, y, nx, ny, dd, x0, y0, x1, y1);
      if (daftar.length >= KMAX && skor >= daftar[daftar.length - 1].skor) continue;
      if (daftar.some((k) => Math.abs(k.cx - cx) < 60 && Math.abs(k.cy - cy) < 45 && k.skor <= skor)) continue;
      daftar.push({ cx, cy, dd, skor, nx, ny, x0, y0, x1, y1 }); daftar.sort((u, v) => u.skor - v.skor); if (daftar.length > KMAX) daftar.pop();
    }
    return daftar.length ? daftar : [{ cx: x, cy: y - 120, dd: 120, skor: 1e5, nx: x, ny: y - 120 + LH / 2, x0: x - lw / 2, y0: y - 120 - LH / 2, x1: x + lw / 2, y1: y - 120 + LH / 2 }];
  });
  const N = titikLabel.length;
  const pasang = (i, a, k, c) => { // biaya antara label i (kandidat a) dan label k (kandidat c)
    const [xi, yi] = titikLabel[i].p, [xk, yk] = titikLabel[k].p;
    if (a.x0 - JARAK < c.x1 && c.x0 - JARAK < a.x1 && a.y0 - JARAK < c.y1 && c.y0 - JARAK < a.y1) return 1e6;
    let s2 = 0;
    if (silang([xi, yi], [a.nx, a.ny], [xk, yk], [c.nx, c.ny])) s2 += 700;
    if (lewatKotak(xi, yi, a.nx, a.ny, c.x0, c.y0, c.x1, c.y1)) s2 += 2500;
    if (lewatKotak(xk, yk, c.nx, c.ny, a.x0, a.y0, a.x1, a.y1)) s2 += 2500;
    return s2;
  };
  const pilih = new Array(N).fill(0);
  const biayaLabel = (i, ki) => { const a = KAND[i][ki]; let s2 = a.skor; for (let k = 0; k < N; k++) if (k !== i) s2 += pasang(i, a, k, KAND[k][pilih[k]]); return s2; };
  let benih = 7; const acak = () => ((benih = (benih * 16807) % 2147483647) / 2147483647);
  const LANGKAH = 300000;
  for (let t = 0; t < LANGKAH; t++) {
    const suhu = 400 * Math.pow(0.5 / 400, t / LANGKAH), i = Math.floor(acak() * N), baru = Math.floor(acak() * KAND[i].length);
    if (baru === pilih[i]) continue;
    const delta = biayaLabel(i, baru) - biayaLabel(i, pilih[i]);
    if (delta < 0 || acak() < Math.exp(-delta / suhu)) pilih[i] = baru;
  }
  // penyelesaian rakus: tiap label ke kandidat termurah sampai tidak ada perbaikan
  for (let ubah = true, n2 = 0; ubah && n2 < 20; n2++) { ubah = false;
    for (let i = 0; i < N; i++) { let terbaik = pilih[i], b0 = biayaLabel(i, pilih[i]); for (let k = 0; k < KAND[i].length; k++) { const c = biayaLabel(i, k); if (c < b0 - 1e-6) { b0 = c; terbaik = k; } } if (terbaik !== pilih[i]) { pilih[i] = terbaik; ubah = true; } } }
  const label = titikLabel.map((t2, i) => ({ no: t2.no, w: t2.w, j: t2.j, x: t2.p[0], y: t2.p[1], ...KAND[i][pilih[i]] }));
  if (process.env.LOG_POSISI) { let tot = 0; for (let i = 0; i < N; i++) { tot += KAND[i][pilih[i]].skor; for (let k = i + 1; k < N; k++) tot += pasang(i, KAND[i][pilih[i]], k, KAND[k][pilih[k]]); } console.log(`label peta kawasan: biaya ${Math.round(tot)}`); }
  label.sort((u, v) => u.no - v.no);
  svg += label.map(({ j, x, y, nx, ny }) => `<path d="M${x.toFixed(0)} ${y.toFixed(0)}L${nx.toFixed(0)} ${ny.toFixed(0)}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/><path d="M${x.toFixed(0)} ${y.toFixed(0)}L${nx.toFixed(0)} ${ny.toFixed(0)}" stroke="${j.warna}" stroke-width="4" stroke-linecap="round"/>`).join("")
    + label.map(({ w, j, x, y }) => w.penting ? `<rect x="${(x - 15).toFixed(0)}" y="${(y - 15).toFixed(0)}" width="30" height="30" rx="5" fill="${j.warna}" stroke="#fff" stroke-width="5"/>` : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="13" fill="${j.warna}" stroke="#fff" stroke-width="5"/>`).join("");
  const labelHtml = label.map(({ w, j, no, cx, cy }) => {
    if (w.penting) return `<div class="kw-label" style="left:${cx.toFixed(0)}px;top:${cy.toFixed(0)}px;--w:${j.warna};padding-left:10px"><span class="kw-no">${IKON_KANTOR}</span><b>${esc(namaLabel(w, b))}</b></div>`;
    const foto = w.foto === false ? "" : `assets/foto/wisata/${w.id}.webp`;
    const gambar = foto && fs.existsSync(path.join(ROOT, foto)) ? `<img src="${url(foto)}" alt="">` : ikonWisata(w.id).replace('class="iw-svg"', 'width="72" height="72"');
    return `<div class="kw-label" style="left:${cx.toFixed(0)}px;top:${cy.toFixed(0)}px;--w:${j.warna}"><span class="kw-foto">${gambar}</span><span class="kw-no">${w.penting ? IKON_KANTOR : no}</span><b>${esc(nm(w, b))}</b></div>`;
  });
  // kompas (utara tepat ke atas) di laut kiri bawah, skala
  const pxPerM = kx / (111320 * Math.cos((6.98 * Math.PI) / 180));
  const kompasKw = kompas(0, b).replace('class="kompas"', 'class="kompas" style="top:auto;bottom:46px;left:46px"');
  // panel: keterangan + daftar bernomor (nama, kategori, info singkat)
  const ket = `<div class="kotak ket ket-rapat"><h2>${KATA[b].keterangan}</h2><ul>
    ${Object.values(JENIS_KW).map((j) => `<li><i><svg width="44" height="44"><circle cx="22" cy="22" r="14" fill="${j.warna}" stroke="#fff" stroke-width="5"/></svg></i>${j[b]}</li>`).join("")}
    <li><i><svg width="44" height="44"><rect x="7" y="7" width="30" height="30" rx="5" fill="${WARNA_PENTING}" stroke="#fff" stroke-width="5"/></svg></i>${b === "en" ? "Village office" : "Kantor desa"}</li>
    <li><i><svg width="54" height="30"><path d="M2 15H52" stroke="#5B4A36" stroke-width="14"/><path d="M2 15H52" stroke="#fff" stroke-width="9"/><path d="M4 15H50" stroke="#F2C14E" stroke-width="2" stroke-dasharray="7 6"/></svg></i>${b === "en" ? "Sawarna–Bayah main road" : "Jalan Raya Sawarna–Bayah"}</li>
    <li><i><svg width="54" height="30"><path d="M2 15H52" stroke="#fff" stroke-width="15"/><path d="M2 15H52" stroke="#E2573A" stroke-width="9"/></svg></i>${b === "en" ? "Route to the attraction" : "Rute ke objek wisata"}</li>
    <li><i><svg width="54" height="30"><path d="M2 15H52" stroke="#E2573A" stroke-width="7" stroke-dasharray="12 9"/></svg></i>${b === "en" ? "Approximate route (not yet on OSM)" : "Rute perkiraan (belum ada di OSM)"}</li>
    <li><i><svg width="54" height="30"><path d="M2 15H52" stroke="#D9C49B" stroke-width="9"/><path d="M2 15H52" stroke="#FFFDF7" stroke-width="5"/></svg></i>${b === "en" ? "Village road" : "Jalan desa"}</li>
    <li><i><svg width="54" height="30"><path d="M2 15H52" stroke="#A8865A" stroke-width="4" stroke-dasharray="9 7"/></svg></i>${b === "en" ? "Track / footpath" : "Jalan tanah / setapak"}</li>
    <li><i><svg width="54" height="30"><path d="M2 20Q15 6 28 16T52 10" stroke="#7CB9E0" stroke-width="7" fill="none" stroke-linecap="round"/></svg></i>${b === "en" ? "River" : "Sungai"}</li>
  </ul></div>`;
  const daftar = `<div class="kotak kw-daftar"><h2 style="background:#244A7A">${b === "en" ? "ATTRACTIONS (WEST → EAST)" : "DAFTAR WISATA (BARAT → TIMUR)"}</h2><ol>${wisata.map(({ w, j }, i) => {
    const poin = POIN_KW[w.id]?.[b === "en" ? 1 : 0];
    if (!poin) throw new Error(`POIN_KW belum ada untuk ${w.id}`);
    return `<li><b style="background:${j.warna}">${i + 1}</b><span>${esc(nm(w, b))}${w.peta ? ` <em>${b === "en" ? "detail map" : "peta detail"}</em>` : ""}${poin.map((t) => `<small class="poin">${esc(t)}</small>`).join("")}</span></li>`; }).join("")}</ol></div>`;
  return { html: `
  <div class="peta"><svg class="lapis" viewBox="0 0 ${W} ${PETA_T}" style="width:${W}px;height:${PETA_T}px">${svg}</svg>${labelHtml.join("")}${kompasKw}</div>
  ${judul(b === "en" ? "SAWARNA TOURIST VILLAGE AREA MAP" : "PETA KAWASAN DESA WISATA SAWARNA", b, skala(pxPerM, 500, b) + logoKkn())}
  <div class="panel">${ket}${daftar}${panelKanan(b)}</div>
  <p class="kredit">${b === "en" ? "KKN UBHARA 2026 · Sawarna Village · map based on OpenStreetMap data & the 2016 Sawarna Village area map; some attraction positions are approximate" : "KKN UBHARA 2026 · Desa Sawarna · peta berdasarkan data OpenStreetMap & peta kawasan Desa Sawarna 2016; sebagian posisi wisata perkiraan"}${
    // foto dari sumber terbuka (CC) wajib mencantumkan pemotret & lisensi (js/rute.js `kredit`)
    wisata.filter(({ w }) => w.kredit && w.foto !== false).map(({ w }) => ` · ${b === "en" ? "Photo" : "Foto"} ${nm(w, b)}: ${w.kredit.nama} (${w.kredit.lisensi})`).join("")}</p>` };
}

// ---------------------------------------------------------------- Chrome headless (sama dengan tools/render-tiles.mjs)
const kandidat = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].filter(Boolean);
const CHROME = kandidat.find((p) => fs.existsSync(p));
if (!CHROME) { console.error("Chrome/Edge tidak ditemukan. Set variabel CHROME."); process.exit(1); }
const profil = fs.mkdtempSync(path.join(os.tmpdir(), "peta-gambar-"));
const proc = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "about:blank"], { stdio: "ignore" });
const portFile = path.join(profil, "DevToolsActivePort");
for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await new Promise((r) => setTimeout(r, 100));
const [port, wsPath] = fs.readFileSync(portFile, "utf8").trim().split("\n");
const ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const tunggu = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && tunggu.has(m.id)) { const [ok, no] = tunggu.get(m.id); tunggu.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } };
const cdp = (method, params = {}, sessionId) => new Promise((ok, no) => { const i = ++id; tunggu.set(i, [ok, no]); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { targetId } = await cdp("Target.createTarget", { url: "about:blank" });
const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
const page = (m, p) => cdp(m, p, sessionId);
await page("Page.enable");
// tata letak 4000×2667 dipotret 1,5× → JPG 6000×4000 px (tajam di-zoom di HP & cetak A3)
const SKALA_FOTO = Number(process.env.SKALA || 1.5);
await page("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: SKALA_FOTO, mobile: false });

fs.mkdirSync(OUT, { recursive: true });
const sementara = fs.mkdtempSync(path.join(os.tmpdir(), "peta-gambar-html-"));
// node tools/gen-peta-gambar.mjs [nama…]: hanya peta tertentu (ciantir, sawarna, tanjung-layar, legon-pari, goa-langir, karang-bokor); tanpa argumen = semua
const PILIH = process.argv.slice(2);
for (const [nama, buat] of [["ciantir", petaCiantir], ["sawarna", petaSawarna], ["kawasan-sawarna", petaKawasan], ...(TANJUNG_LAYAR ? [["tanjung-layar", petaTanjungLayar]] : []), ...(LEGON_PARI ? [["legon-pari", petaLegonPari]] : []), ...(GOA_LANGIR ? [["goa-langir", petaGoaLangir]] : []), ...(KARANG_BOKOR ? [["karang-bokor", petaKarangBokor]] : [])].filter(([n]) => !PILIH.length || PILIH.includes(n))) {
  for (const b of ["id", "en"]) {
    const { html } = buat(b);
    const file = path.join(sementara, `${nama}-${b}.html`);
    fs.writeFileSync(file, `<!doctype html><html lang="${b}"><head><meta charset="utf-8">
<link href="${url("vendor/font/plus-jakarta-sans.css")}" rel="stylesheet"><style>${CSS}</style></head><body>${html}</body></html>`);
    await page("Page.navigate", { url: pathToFileURL(file).href });
    const { result } = await page("Runtime.evaluate", {
      expression: `new Promise(async (r) => { await new Promise((s) => (document.readyState === "complete" ? s() : addEventListener("load", s)));
        await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await document.fonts.ready; setTimeout(() => r([...document.images].filter((i) => !i.naturalWidth).map((i) => i.src).join(" ")), 1500); })`,
      awaitPromise: true, returnByValue: true,
    });
    if (result.value) console.warn("gambar gagal dimuat:", result.value);
    const { data } = await page("Page.captureScreenshot", { format: "jpeg", quality: 94, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
    const keluar = path.join(OUT, `peta-${nama}-${b}.jpg`);
    fs.writeFileSync(keluar, Buffer.from(data, "base64"));
    console.log(`${path.relative(ROOT, keluar)}  ${(fs.statSync(keluar).size / 1024 / 1024).toFixed(1)} MB`);
  }
}
await cdp("Browser.close").catch(() => {});
ws.close(); proc.kill();
setTimeout(() => { for (const d of [profil, sementara]) try { fs.rmSync(d, { recursive: true, force: true }); } catch {} process.exit(0); }, 500);
