#!/usr/bin/env node
/*
 * Banner cetak "Scan di sini" 50 × 70 cm (potret) untuk mengajak wisatawan membuka peta interaktif.
 * Semua vektor (QR digambar ulang sebagai kotak-kotak SVG dari tools/peta-gambar/qr-website.png), jadi tajam di ukuran berapa pun.
 *
 *   node tools/gen-banner-qr.mjs        → serah-terima/banner-qr/banner-scan-qr-50x70.pdf (vektor, untuk percetakan)
 *                                          serah-terima/banner-qr/banner-scan-qr-50x70.jpg (150 dpi, pratinjau / kirim WA)
 *   OUT_DIR=… untuk folder lain.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(ROOT, "serah-terima/banner-qr");
const url = (p) => pathToFileURL(path.join(ROOT, p)).href;
const SITUS = "sawarna-smart-guide.pages.dev";

// ---------------------------------------------------------------- QR → SVG (37 modul × 30 px, mulai di 120 px)
const modul = JSON.parse(execFileSync("python", ["-I", "-c", `
import sys, json
from PIL import Image
im = Image.open(sys.argv[1]).convert("L")
print(json.dumps([[1 if im.getpixel((120 + 30*x + 15, 120 + 30*y + 15)) < 128 else 0 for x in range(37)] for y in range(37)]))
`, path.join(ROOT, "tools/peta-gambar/qr-website.png")], { encoding: "utf8" }));
const N = modul.length;
let d = "";
modul.forEach((baris, y) => baris.forEach((v, x) => { if (v) d += `M${x} ${y}h1v1h-1z`; }));
const qrSvg = `<svg viewBox="-2 -2 ${N + 4} ${N + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/><path d="${d}" fill="#17283F"/></svg>`;

// ---------------------------------------------------------------- ikon garis (24×24, stroke currentColor)
const ik = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IKON = {
  peta: ik(`<path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4z"/><path d="M9 4v13M15 6.5v13"/>`),
  rute: ik(`<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>`),
  aman: ik(`<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.4 7.5 9.5 4.4-1.1 7.5-4.9 7.5-9.5V6L12 3z"/><path d="M12 8.5v6M9 11.5h6"/>`),
  unduh: ik(`<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>`),
  kamera: ik(`<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>`),
  wifi: ik(`<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.7 16a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19.3" r=".9" fill="currentColor"/>`),
};

const FITUR = [
  ["peta", "Peta interaktif 16 tempat wisata", "Interactive map of 16 attractions"],
  ["rute", "Rute & transportasi dari 10 kota", "Routes & transport from 10 cities"],
  ["aman", "Nomor darurat & keselamatan pantai", "Emergency numbers & beach safety"],
  ["unduh", "Unduh peta untuk dibuka tanpa sinyal", "Download maps to use offline"],
];

const CSS = `
@page { size: 500mm 700mm; margin: 0; }
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:500mm;height:700mm}
body{font-family:"Plus Jakarta Sans",sans-serif;color:#1B2A3D;background:#FBF6EC;-webkit-font-smoothing:antialiased;-webkit-print-color-adjust:exact;print-color-adjust:exact;position:relative;overflow:hidden}
.langit{position:absolute;inset:0 0 auto 0;height:272mm;background:linear-gradient(180deg,#22395A 0%,#375F95 38%,#5C8CC6 62%,#EDB063 92%,#F4CB92 100%)}
.langit svg{position:absolute;left:0;bottom:-3mm;width:100%;height:112mm}
.atas{position:relative;text-align:center;padding-top:24mm;color:#fff}
.atas .logo{height:44mm}
.ajak{margin-top:10mm;font-size:13mm;font-weight:600;letter-spacing:.02em;opacity:.95}
.judul{font-size:39mm;font-weight:800;line-height:1;letter-spacing:-.01em;margin-top:3mm;text-shadow:0 1.2mm 4mm rgba(23,40,63,.35)}
.judul-en{font-size:14mm;font-weight:700;letter-spacing:.32em;color:#FAE6CB;margin-top:5mm}
.kartu{position:absolute;left:50%;top:226mm;transform:translateX(-50%);width:252mm;background:#fff;border-radius:16mm;padding:16mm;box-shadow:0 3mm 10mm rgba(23,40,63,.18),0 0 0 .6mm rgba(23,40,63,.06)}
.bingkai{position:relative;padding:9mm}
.bingkai svg{display:block;width:100%;height:auto}
.sudut{position:absolute;width:24mm;height:24mm;border:3.2mm solid #DF9232}
.s1{top:0;left:0;border-right:0;border-bottom:0;border-top-left-radius:6mm}
.s2{top:0;right:0;border-left:0;border-bottom:0;border-top-right-radius:6mm}
.s3{bottom:0;left:0;border-right:0;border-top:0;border-bottom-left-radius:6mm}
.s4{bottom:0;right:0;border-left:0;border-top:0;border-bottom-right-radius:6mm}
.arah{display:flex;align-items:center;justify-content:center;gap:5mm;margin-top:8mm}
.arah .ik{width:15mm;height:15mm;color:#375F95;flex:none}
.arah p{font-size:9.2mm;font-weight:700;line-height:1.2;text-align:start}
.arah small{display:block;font-size:6.6mm;font-weight:500;color:#5B6B7F;margin-top:1mm}
.bawah{position:absolute;left:32mm;right:32mm;top:522mm}
.fitur{display:grid;grid-template-columns:1fr 1fr;gap:9mm 12mm}
.fitur li{list-style:none;display:flex;align-items:center;gap:5mm}
.fitur .ik{width:21mm;height:21mm;border-radius:50%;background:#375F95;color:#fff;padding:4.2mm;flex:none}
.fitur p{font-size:8.2mm;font-weight:700;line-height:1.22}
.fitur small{display:block;font-size:6.2mm;font-weight:500;color:#5B6B7F;margin-top:.6mm}
.situs{margin:11mm auto 0;width:max-content;background:#22395A;color:#fff;border-radius:99mm;padding:4.2mm 12mm;font-size:9mm;font-weight:700;letter-spacing:.01em}
.situs span{color:#F4CB92;font-weight:600}
.wifi{display:flex;align-items:center;justify-content:center;gap:3.5mm;margin-top:7mm;font-size:6.6mm;font-weight:600;color:#3E4C5E}
.wifi .ik{width:9mm;height:9mm;color:#B8721F}
.wifi em{font-style:normal;color:#5B6B7F;font-weight:500}
.kaki{position:absolute;left:0;right:0;bottom:0;height:52mm;background:#fff;border-top:.6mm solid #E3E8EF;display:flex;align-items:center;justify-content:space-between;padding:0 32mm}
.kaki .logos{display:flex;align-items:center;gap:8mm}
.kaki img{height:30mm;width:auto}
.kaki p{font-size:6mm;font-weight:600;color:#5B6B7F;text-align:end;line-height:1.35}
.kaki b{color:#22395A;font-weight:800}
`;

const ombak = `<svg viewBox="0 0 500 120" preserveAspectRatio="none" overflow="visible">
<circle cx="370" cy="78" r="30" fill="#F4CB92" opacity=".9"/>
<path d="M0 70 C60 55 110 85 170 72 S290 50 350 68 S450 88 500 66 V120 H0Z" fill="#86ABD9"/>
<path d="M0 86 C70 74 120 98 190 88 S320 70 390 86 S470 98 500 84 V120 H0Z" fill="#5C8CC6"/>
<path d="M0 100 C80 92 140 110 220 102 S360 90 430 102 S480 108 500 100 V125 H0Z" fill="#FBF6EC"/>
</svg>`;

const html = `<!doctype html><html lang="id"><head><meta charset="utf-8">
<link href="${url("vendor/font/plus-jakarta-sans.css")}" rel="stylesheet"><style>${CSS}</style></head><body>
<div class="langit">${ombak}</div>
<header class="atas">
  <img class="logo" src="${url("brand/logo/sawarna-logo-putih.png")}" alt="Desa Wisata Sawarna">
  <p class="ajak">Jelajahi Sawarna dengan peta digital</p>
  <h1 class="judul">SCAN DI SINI</h1>
  <p class="judul-en">SCAN HERE</p>
</header>
<div class="kartu">
  <div class="bingkai"><i class="sudut s1"></i><i class="sudut s2"></i><i class="sudut s3"></i><i class="sudut s4"></i>${qrSvg}</div>
  <div class="arah"><span class="ik">${IKON.kamera}</span><p>Arahkan kamera HP ke kode QR<small>Point your phone camera at the QR code</small></p></div>
</div>
<section class="bawah">
  <ul class="fitur">${FITUR.map(([i, id, en]) => `<li><span class="ik">${IKON[i]}</span><p>${id}<small>${en}</small></p></li>`).join("")}</ul>
  <p class="situs">${SITUS} <span>· gratis, tanpa aplikasi</span></p>
  <p class="wifi"><span class="ik">${IKON.wifi}</span>Sinyal lemah? Tanyakan voucher WiFi di warung. <em>Weak signal? Ask for a WiFi voucher at the food stalls.</em></p>
</section>
<footer class="kaki">
  <div class="logos">${["logo-pokdarwis-sawarna", "logo-bumdes-warna-jaya", "logo-ubhara", "logo-kkn-42"].map((f) => `<img src="${url(`brand/logo/${f}.png`)}" alt="">`).join("")}</div>
  <p><b>Sawarna Smart Guide</b><br>Desa Wisata Sawarna · Kec. Bayah, Kab. Lebak, Banten</p>
</footer>
</body></html>`;

// ---------------------------------------------------------------- Chrome headless (sama dengan tools/gen-peta-gambar.mjs)
const kandidat = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].filter(Boolean);
const CHROME = kandidat.find((p) => fs.existsSync(p));
if (!CHROME) { console.error("Chrome/Edge tidak ditemukan. Set variabel CHROME."); process.exit(1); }
const profil = fs.mkdtempSync(path.join(os.tmpdir(), "banner-qr-"));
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

// 500 mm = 1889,76 px CSS; ×1,5625 → 2953 × 4134 px = 150 dpi
const PXW = Math.round(500 / 25.4 * 96), PXH = Math.round(700 / 25.4 * 96);
await page("Emulation.setDeviceMetricsOverride", { width: PXW, height: PXH, deviceScaleFactor: 2953 / PXW, mobile: false });
fs.mkdirSync(OUT, { recursive: true });
const file = path.join(profil, "banner.html");
fs.writeFileSync(file, html);
await page("Page.navigate", { url: pathToFileURL(file).href });
const { result } = await page("Runtime.evaluate", {
  expression: `new Promise(async (r) => { await new Promise((s) => (document.readyState === "complete" ? s() : addEventListener("load", s)));
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await document.fonts.ready;
    const luber = [...document.querySelectorAll(".kartu,.bawah,.kaki")].map((e) => e.getBoundingClientRect()).map((b) => Math.round(b.top) + "-" + Math.round(b.bottom)).join(" ");
    setTimeout(() => r(([...document.images].filter((i) => !i.naturalWidth).map((i) => i.src).join(" ") || "ok") + " | " + luber), 800); })`,
  awaitPromise: true, returnByValue: true,
});
console.log("gambar & posisi (px):", result.value);
const nama = "banner-scan-qr-50x70";
const { data: jpg } = await page("Page.captureScreenshot", { format: "jpeg", quality: 92, clip: { x: 0, y: 0, width: PXW, height: PXH, scale: 1 } });
fs.writeFileSync(path.join(OUT, `${nama}.jpg`), Buffer.from(jpg, "base64"));
const { data: pdf } = await page("Page.printToPDF", { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
fs.writeFileSync(path.join(OUT, `${nama}.pdf`), Buffer.from(pdf, "base64"));
for (const e of ["pdf", "jpg"]) console.log(path.relative(ROOT, path.join(OUT, `${nama}.${e}`)), (fs.statSync(path.join(OUT, `${nama}.${e}`)).size / 1024 / 1024).toFixed(1), "MB");
await cdp("Browser.close").catch(() => {});
ws.close(); proc.kill();
setTimeout(() => { try { fs.rmSync(profil, { recursive: true, force: true }); } catch {} process.exit(0); }, 500);
