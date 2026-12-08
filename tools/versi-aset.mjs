#!/usr/bin/env node
/*
 * Menulis ulang tanda versi (?v=) skrip & CSS di index.html dari ISI filenya (8 huruf awal hash).
 * Mencegah HP pengunjung memakai salinan lama dari cache bila file berubah tetapi tanda versinya lupa dinaikkan
 * (mis. js/iso-*.js berubah setelah peta dirender ulang → pin bergeser dari gambar).
 *
 *   node tools/versi-aset.mjs           (jalankan setiap selesai mengubah js/ atau css/; dicek juga oleh cek-tile.mjs)
 *   node tools/versi-aset.mjs --cek     (hanya memeriksa; keluar dengan kode 1 bila ada versi yang tidak cocok)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HTML = path.join(AKAR, "index.html");
const cek = process.argv.includes("--cek");
let html = fs.readFileSync(HTML, "utf8");
const salah = [];
html = html.replace(/((?:src|href)=")((?:js|css)\/[^"?]+\.(?:js|css))\?v=([^"]*)(")/g, (m, a, file, v, z) => {
  const p = path.join(AKAR, file);
  if (!fs.existsSync(p)) return m;
  // akhir baris disamakan (CRLF di checkout Windows = LF di GitHub/Cloudflare) agar hash sama di semua salinan
  const h = crypto.createHash("sha1").update(fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 8);
  if (h !== v) salah.push(`${file}: ?v=${v} → ${h}`);
  return `${a}${file}?v=${h}${z}`;
});
// versi situs = gabungan semua tanda versi; ditulis ke <meta name="versi-situs"> & versi.json (js/perbarui-versi.js memuat
// ulang tab HP yang masih memakai salinan lama)
const semuaV = [...html.matchAll(/(?:src|href)="(?:js|css)\/[^"?]+\?v=([^"]*)"/g)].map((m) => m[1]).join(",");
const versiSitus = crypto.createHash("sha1").update(semuaV).digest("hex").slice(0, 10);
const metaLama = html.match(/<meta name="versi-situs" content="([^"]*)">/);
if (!metaLama) html = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">
  <meta name="versi-situs" content="${versiSitus}">`);
else if (metaLama[1] !== versiSitus) { salah.push(`versi-situs: ${metaLama[1]} → ${versiSitus}`); html = html.replace(metaLama[0], `<meta name="versi-situs" content="${versiSitus}">`); }
const FILE_VERSI = path.join(AKAR, "versi.json"), isiVersi = JSON.stringify({ versi: versiSitus }) + "\n";
if (!fs.existsSync(FILE_VERSI) || fs.readFileSync(FILE_VERSI, "utf8").replace(/\r\n/g, "\n") !== isiVersi) { salah.push(`versi.json → ${versiSitus}`); if (!cek) fs.writeFileSync(FILE_VERSI, isiVersi); }
if (cek) {
  if (salah.length) { console.log("Versi aset tidak cocok dengan isi file:\n  " + salah.join("\n  ") + "\nJalankan: node tools/versi-aset.mjs"); process.exit(1); }
  console.log("Versi aset cocok."); process.exit(0);
}
fs.writeFileSync(HTML, html);
console.log(salah.length ? `diperbarui ${salah.length}:\n  ${salah.join("\n  ")}` : "semua versi sudah cocok");
