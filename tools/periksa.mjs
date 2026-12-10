#!/usr/bin/env node
/*
 * Pemeriksa cepat sebelum rilis — tanpa tile lokal, sehingga juga dijalankan GitHub Actions di setiap push
 * (.github/workflows/periksa.yml). Melengkapi tools/cek-tile.mjs (yang butuh tile lokal).
 *   1. Semua js/*.js & tools/*.mjs bebas galat sintaks
 *   2. Tanda versi ?v= di index.html cocok dengan isi file (tools/versi-aset.mjs --cek)
 *   3. Data wisata js/rute.js lengkap: id unik, nama ID & EN, koordinat di sekitar Sawarna, foto ada,
 *      pasangan teks ID/EN, tanggal `diperbarui` sah, poin JPG peta kawasan (POIN_KW) ada untuk tiap wisata
 *   4. Teks antarmuka js/i18n.js: kunci ID & EN sama
 *   5. Semua berkas aset yang dirujuk index.html, CSS, dan JS ada
 *   node tools/periksa.mjs        (keluar dengan kode 1 bila ada masalah)
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
const masalah = [];
const catat = (m) => { masalah.push(m); console.log("  ✗ " + m); }, ok = (m) => console.log("  ✓ " + m);

console.log("1. Sintaks JavaScript");
const berkasJs = [...fs.readdirSync("js").map((f) => "js/" + f), ...fs.readdirSync("tools").filter((f) => f.endsWith(".mjs")).map((f) => "tools/" + f)];
let galat = 0;
for (const f of berkasJs) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch (e) { galat++; catat(`${f}: ${String(e.stderr).split("\n").filter(Boolean).slice(0, 4).join(" | ")}`); }
}
if (!galat) ok(`${berkasJs.length} berkas bebas galat sintaks`);

console.log("\n2. Tanda versi aset");
try { execFileSync(process.execPath, ["tools/versi-aset.mjs", "--cek"], { stdio: "pipe" }); ok("versi aset cocok"); }
catch (e) { catat("versi ?v= di index.html tidak cocok: jalankan `node tools/versi-aset.mjs` lalu commit"); }

console.log("\n3. Data wisata (js/rute.js)");
const window = {};
try { new Function("window", fs.readFileSync("js/rute.js", "utf8"))(window); } catch (e) { catat(`js/rute.js tidak bisa dibaca: ${e.message}`); }
const R = window.RUTE;
if (R) {
  const awal = masalah.length;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(R.diperbarui) || Number.isNaN(Date.parse(R.diperbarui))) catat(`diperbarui "${R.diperbarui}" bukan tanggal YYYY-MM-DD`);
  const semua = [...R.tujuan, ...(R.penting || [])], ids = new Set();
  const poin = fs.readFileSync("tools/gen-peta-gambar.mjs", "utf8");
  for (const w of semua) {
    if (ids.has(w.id)) catat(`id ganda: ${w.id}`); ids.add(w.id);
    if (!w.nama || !w.nama_en) catat(`${w.id}: nama atau nama_en kosong`);
    if (w.lokasi && !(w.lokasi[0] > -7.1 && w.lokasi[0] < -6.85 && w.lokasi[1] > 106.15 && w.lokasi[1] < 106.45)) catat(`${w.id}: koordinat ${w.lokasi} di luar kawasan Sawarna`);
    if (w.foto !== false && !w.foto && !fs.existsSync(`assets/foto/wisata/${w.id}.webp`)) catat(`${w.id}: foto assets/foto/wisata/${w.id}.webp tidak ada`);
    for (const k of ["deskripsi", "akses", "parkir", "tiket", "waktu", "keamanan", "sinyal"]) {
      if (w[k] && !w[k + "_en"]) catat(`${w.id}: "${k}" ada tetapi "${k}_en" (Inggris) kosong`);
    }
    if (R.tujuan.includes(w) && w.lokasi && !poin.includes(`"${w.id}": [[`)) catat(`${w.id}: belum ada POIN_KW di tools/gen-peta-gambar.mjs (daftar JPG peta kawasan)`);
  }
  if (masalah.length === awal) ok(`${semua.length} tempat lengkap & sah`);
}

console.log("\n4. Teks antarmuka ID/EN (js/i18n.js)");
const kunci = (blok) => new Set([...blok.matchAll(/(?:^|[\s,{])([A-Za-z][A-Za-z0-9]*):\s*["`(]/g)].map((m) => m[1]));
const teks = fs.readFileSync("js/i18n.js", "utf8"), iId = teks.indexOf("id: {"), iEn = teks.indexOf("en: {");
if (iId < 0 || iEn < 0) catat("blok id/en di js/i18n.js tidak ditemukan");
else {
  const kId = kunci(teks.slice(iId, iEn)), kEn = kunci(teks.slice(iEn));
  const kurangEn = [...kId].filter((k) => !kEn.has(k)), kurangId = [...kEn].filter((k) => !kId.has(k));
  if (kurangEn.length) catat(`kunci tanpa terjemahan Inggris: ${kurangEn.join(", ")}`);
  if (kurangId.length) catat(`kunci tanpa teks Indonesia: ${kurangId.join(", ")}`);
  if (!kurangEn.length && !kurangId.length) ok(`${kId.size} kunci teks lengkap dua bahasa`);
}

console.log("\n5. Berkas aset yang dirujuk");
const sumber = ["index.html", "css/style.css", "brand/tokens.css", ...fs.readdirSync("js").map((f) => "js/" + f)].map((f) => fs.readFileSync(f, "utf8")).join("\n");
const hilang = new Set([...sumber.matchAll(/(?:assets|brand)\/[A-Za-z0-9_\-/.]+\.(?:webp|png|jpg|svg|css|ico|json|webmanifest)/g)].map((m) => m[0]).filter((p) => !fs.existsSync(p)));
for (const p of hilang) catat(`berkas tidak ada: ${p}`);
if (!hilang.size) ok("semua berkas yang dirujuk ada");

console.log(masalah.length ? `\nTIDAK AMAN: ${masalah.length} masalah (lihat ✗ di atas).` : "\nAMAN: siap dirilis (jalankan juga tools/cek-tile.mjs bila tile berubah).");
process.exit(masalah.length ? 1 : 0);
