#!/usr/bin/env node
/*
 * Memotong assets/ilustrasi/peta-{arah}.svg menjadi tile WebP (256×256) → assets/tiles/{arah}/{z}/{x}/{y}.webp
 *
 *   node tools/render-tiles.mjs          (semua arah)
 *   node tools/render-tiles.mjs 225      (satu arah saja)
 *   node tools/render-tiles.mjs 225-t38 225-t68   (tampilan dengan sudut kamera lain)
 *
 *   node tools/render-tiles.mjs
 *
 * Memakai Google Chrome / Microsoft Edge mode headless (tanpa instalasi paket tambahan).
 * Atur lokasi browser lewat variabel CHROME bila tidak ditemukan otomatis.
 *
 * Zoom 16–18 dirender untuk seluruh gambar; zoom 19 hanya untuk kawasan inti (batas + margin)
 * agar ukuran total tetap kecil. Di luar kawasan inti, zoom 19 memakai tile 18 yang diperbesar.
 * Zoom 20 (tajam di layar HP & saat diperbesar) hanya untuk tile yang menyentuh pulau (js/tile-pulau.js).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "assets/ilustrasi");
// kunci tampilan: "225" (sudut kamera bawaan) atau "225-t38" (sudut lain), sama dengan nama peta-{kunci}.svg
// --peta <id>: peta detail selain Ciantir (assets/ilustrasi/peta-<id>-<arah>.svg → assets/tiles/<id>/<arah>/…)
const iPeta = process.argv.indexOf("--peta"), ID_PETA = iPeta >= 0 ? process.argv[iPeta + 1] : "ciantir";
const AWALAN = ID_PETA === "ciantir" ? "peta-" : `peta-${ID_PETA}-`, SUB_TILE = ID_PETA === "ciantir" ? "" : ID_PETA;
const argArah = process.argv.slice(2).filter((v, i, a) => v !== "--peta" && a[i - 1] !== "--peta");
const polaArah = new RegExp(`^${AWALAN}(\\d+(?:-t\\d+)?)\\.svg$`);
const ARAH = (argArah.length ? argArah : fs.readdirSync(DIR).map((f) => (f.match(polaArah) || [])[1]).filter(Boolean)).sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));
if (!ARAH.length) { console.error("Belum ada assets/ilustrasi/peta-*.svg. Jalankan dulu: node tools/gen-ilustrasi.mjs"); process.exit(1); }
const GEO = JSON.parse(fs.readFileSync(path.join(ROOT, "data/geografi.json"), "utf8"));
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data.js"), "utf8"), ctx);
const VAR = ID_PETA.toUpperCase().replace(/-/g, "_");
if (ID_PETA !== "ciantir") vm.runInNewContext(fs.readFileSync(path.join(ROOT, `js/data-${ID_PETA}.js`), "utf8"), ctx);
const PETA = ID_PETA === "ciantir" ? ctx.window.PETA : ctx.window["PETA_" + VAR];
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/iso.js"), "utf8"), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/tile-pulau.js"), "utf8"), ctx);
if (ID_PETA !== "ciantir") vm.runInNewContext(fs.readFileSync(path.join(ROOT, `js/iso-${ID_PETA}.js`), "utf8"), ctx);
const TP = ctx.window.TILE_PULAU, ISOJS = ID_PETA === "ciantir" ? ctx.window.ISO : ctx.window["ISO_" + VAR];
const KUALITAS = Number(process.env.QUALITY || 92); // 92: tepi garis & tulisan bersih (sebelumnya 80)

const B = GEO.batasGambar;
const lats = PETA.batas.map((p) => p[0]), lngs = PETA.batas.map((p) => p[1]), M = 0.0015;
const INTI = { utara: Math.max(...lats) + M, selatan: Math.min(...lats) - M, barat: Math.min(...lngs) - M, timur: Math.max(...lngs) + M };
const S0 = 0.932; // harus sama dengan tools/ilustrasi/isometrik.mjs

const lon2x = (lng, z) => ((lng + 180) / 360) * 256 * 2 ** z;
const lat2y = (lat, z) => ((1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2) * 256 * 2 ** z;

// ---------------------------------------------------------------- Chrome
const kandidat = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].filter(Boolean);
const CHROME = kandidat.find((p) => fs.existsSync(p));
if (!CHROME) { console.error("Chrome/Edge tidak ditemukan. Set variabel CHROME ke lokasi chrome.exe"); process.exit(1); }

const profil = fs.mkdtempSync(path.join(os.tmpdir(), "render-tiles-"));
const proc = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "about:blank"], { stdio: "ignore" });
const portFile = path.join(profil, "DevToolsActivePort");
for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await new Promise((r) => setTimeout(r, 100));
const [port, wsPath] = fs.readFileSync(portFile, "utf8").trim().split("\n");
const ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0;
const tunggu = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && tunggu.has(m.id)) { const [ok, no] = tunggu.get(m.id); tunggu.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); }
};
const cdp = (method, params = {}, sessionId) => new Promise((ok, no) => { const i = ++id; tunggu.set(i, [ok, no]); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });

const { targetId } = await cdp("Target.createTarget", { url: "about:blank" });
const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
const page = (m, p) => cdp(m, p, sessionId);
await page("Page.enable");

// ---------------------------------------------------------------- render
// SVG dimuat sekali; tiap level zoom dirender per bongkah 2048 px ke <canvas>,
// lalu bongkah dipotong menjadi tile 256 px dan di-encode WebP oleh Chrome.
let total = 0, bytes = 0;
for (const arah of ARAH) {
  const OUT = path.join(ROOT, "assets/tiles", SUB_TILE, String(arah));
  const svgTeks = fs.readFileSync(path.join(DIR, `${AWALAN}${arah}.svg`), "utf8");
  fs.rmSync(OUT, { recursive: true, force: true });
  const muat = await page("Runtime.evaluate", {
    expression: `new Promise(r => {
      document.getElementById("i")?.remove(); const i = document.createElement("img"); i.id = "i"; document.body.appendChild(i);
      i.onload = () => i.decode().then(() => r(i.naturalWidth)); i.onerror = () => r(-1);
      i.src = URL.createObjectURL(new Blob([${JSON.stringify(svgTeks)}], { type: "image/svg+xml" }));
    })`,
    awaitPromise: true,
  });
  if (muat.result.value <= 0) throw new Error("SVG gagal dimuat");

  const BONGKAH = 8; // 8×8 tile per bongkah
  // ruang piksel isometrik: piksel = unit × S0 × 2^(z−18) (sama dengan CRS di js/iso.js)
  const meta = JSON.parse(fs.readFileSync(path.join(DIR, `${AWALAN}${arah}.json`), "utf8"));
  const polyPulau = PETA.pulau && !meta.zooms ? TP.proyeksi(PETA.pulau, ISOJS, meta.m) : null;
  for (const z of meta.zooms || (polyPulau ? [16, 17, 18, 19, TP.ZOOM] : [16, 17, 18, 19])) { // peta besar: zoom sendiri (lihat peta-sawarna.json)
    const sk = S0 * 2 ** (z - 18);
    const X0 = 0, Y0 = 0, X1 = meta.w * sk, Y1 = meta.h * sk;
    const R = z === 19 ? meta.inti.map((v) => v * sk) : [0, 0, X1, Y1];
    const tx0 = Math.max(0, Math.floor(R[0] / 256)), tx1 = Math.floor((Math.min(R[2], X1) - 1e-6) / 256);
    const ty0 = Math.max(0, Math.floor(R[1] / 256)), ty1 = Math.floor((Math.min(R[3], Y1) - 1e-6) / 256);
    let n = 0;
    for (let bx = tx0; bx <= tx1; bx += BONGKAH) {
      for (let by = ty0; by <= ty1; by += BONGKAH) {
        const nx = Math.min(BONGKAH, tx1 - bx + 1), ny = Math.min(BONGKAH, ty1 - by + 1);
        // zoom 20: hanya tile yang menyentuh pulau (laut kosong di sudut gambar dilewati)
        const pilih = [];
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (z < TP.ZOOM || TP.tileAda(bx + i, by + j, sk, polyPulau)) pilih.push([i, j]);
        if (!pilih.length) continue;
        // resolusi ganda (512 px per tile, tetap tampil 256 px): zoom teratas peta detail (20) & peta besar → tajam di layar HP
        const RES = z === TP.ZOOM || (meta.zooms && z === Math.max(...meta.zooms)) ? 2 : 1;
        const arg = JSON.stringify({ X0, Y0, X1, Y1, bx, by, nx, ny, pilih, q: KUALITAS / 100, r: RES });
        const { result, exceptionDetails } = await page("Runtime.evaluate", {
          expression: `(async (a) => {
            const img = document.getElementById("i"), s = (a.X1 - a.X0) / img.naturalWidth, sy = (a.Y1 - a.Y0) / img.naturalHeight;
            const T = 256 * a.r; // ukuran piksel tile (512 untuk resolusi ganda)
            const c = document.createElement("canvas"); c.width = a.nx * T; c.height = a.ny * T;
            const g = c.getContext("2d", { willReadFrequently: true });
            g.setTransform(s * a.r, 0, 0, sy * a.r, (a.X0 - a.bx * 256) * a.r, (a.Y0 - a.by * 256) * a.r);
            g.drawImage(img, 0, 0);
            const t = document.createElement("canvas"); t.width = t.height = T; const tg = t.getContext("2d");
            const out = {};
            for (const [i, j] of a.pilih) {
              tg.putImageData(g.getImageData(i * T, j * T, T, T), 0, 0); // salin piksel persis (tanpa penghalusan tepi)
              out[(a.bx + i) + "/" + (a.by + j)] = t.toDataURL("image/webp", a.q).split(",")[1];
            }
            return out;
          })(${arg})`,
          awaitPromise: true, returnByValue: true,
        });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || "gagal render");
        for (const [key, b64] of Object.entries(result.value)) {
          const [x, y] = key.split("/");
          const file = path.join(OUT, String(z), x, `${y}.webp`);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          const buf = Buffer.from(b64, "base64");
          fs.writeFileSync(file, buf);
          n++; bytes += buf.length;
        }
      }
    }
    total += n;
    console.log(`arah ${arah}° z${z}: ${n} tile`);
  }

}
console.log(`selesai: ${total} tile, ${(bytes / 1024 / 1024).toFixed(1)} MB → assets/tiles/{arah}`);
await cdp("Browser.close").catch(() => {});
ws.close();
proc.kill();
setTimeout(() => { try { fs.rmSync(profil, { recursive: true, force: true }); } catch {} process.exit(0); }, 500);
