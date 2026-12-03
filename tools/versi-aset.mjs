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
if (cek) {
  if (salah.length) { console.log("Versi aset tidak cocok dengan isi file:\n  " + salah.join("\n  ") + "\nJalankan: node tools/versi-aset.mjs"); process.exit(1); }
  console.log("Versi aset cocok."); process.exit(0);
}
fs.writeFileSync(HTML, html);
console.log(salah.length ? `diperbarui ${salah.length}:\n  ${salah.join("\n  ")}` : "semua versi sudah cocok");
