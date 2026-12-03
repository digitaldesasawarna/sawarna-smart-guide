#!/usr/bin/env node
/*
 * Pemeriksa tile sebelum menggabungkan ke main (docs/DESIGN.md §4.19).
 * Situs memuat gambar peta dari proyek Pages terpisah (js/tile-dasar.js). Peta kosong bila tile yang dipakai situs
 * belum ada di sana. Skrip ini memastikan:
 *   1. setiap tampilan peta di js/iso*.js (dan peta besar) punya folder tile di assets/tiles
 *   2. isi assets/tiles SAMA dengan repo tile lokal (tools/salin-tile.sh sudah dijalankan setelah render terakhir)
 *   3. repo tile tidak punya perubahan yang belum di-commit / di-push
 *   4. contoh tile tiap tampilan & zoom benar-benar terunduh dari alamat tile di js/tile-dasar.js (HTTP 200, WebP)
 *
 *   node tools/cek-tile.mjs [folder-repo-tile]        (keluar dengan kode 1 bila ada masalah)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TILE = path.join(AKAR, "assets/tiles");
const umum = execSync("git rev-parse --path-format=absolute --git-common-dir", { cwd: AKAR }).toString().trim().replace(/[\\/]\.git$/, "");
const INDUK = path.resolve(process.argv[2] || path.join(umum, ".."));
const masalah = [], catat = (m) => { masalah.push(m); console.log("  ✗ " + m); }, ok = (m) => console.log("  ✓ " + m);

// alamat tile yang dipakai situs & pembagian folder per repo tile (tools/repo-tile.json; langkah 2–4 diulang per repo)
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(AKAR, "js/tile-dasar.js"), "utf8"), ctx);
const CFG = JSON.parse(fs.readFileSync(path.join(AKAR, "tools/repo-tile.json"), "utf8")).repo;
const repoDari = (dir) => CFG.find((r) => r.folder !== "*" && r.folder.includes(dir.split("/")[0])) || CFG.find((r) => r.folder === "*");
for (const r of CFG) console.log(`${r.nama.padEnd(16)}: ${ctx.window[r.dasar]} ← ${path.join(INDUK, r.nama)}`);
console.log("");

// ---------------------------------------------------------------- 1. tampilan yang dipakai situs punya tile
console.log("1. Setiap tampilan peta punya tile");
const tampilan = []; // [awalan folder, keterangan]
const muat = (f) => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(AKAR, f), "utf8"), c); return c.window; };
const isoCiantir = muat("js/iso.js").ISO;
for (const k of Object.keys(isoCiantir.arah)) tampilan.push([k, `Ciantir ${k}`]);
for (const f of fs.readdirSync(path.join(AKAR, "js")).filter((f) => /^iso-(?!sawarna).+\.js$/.test(f))) {
  const id = f.slice(4, -3), w = muat(`js/${f}`), iso = Object.values(w)[0];
  for (const k of Object.keys(iso.arah)) tampilan.push([`${id}/${k}`, `${id} ${k}`]);
}
tampilan.push(["sawarna", "peta besar"]);
for (const [dir, ket] of tampilan) {
  const p = path.join(TILE, dir);
  if (!fs.existsSync(p) || !fs.readdirSync(p).length) catat(`tile ${ket} tidak ada di assets/tiles/${dir} (jalankan render-tiles)`);
}
if (!masalah.length) ok(`${tampilan.length} tampilan punya folder tile`);

for (const R of CFG) {
const REPO_TILE = path.join(INDUK, R.nama), DASAR = ctx.window[R.dasar] || "assets/tiles/";
// ---------------------------------------------------------------- 2. assets/tiles == repo tile
console.log(`\n2. Isi assets/tiles sama dengan repo tile (${R.nama})`);
const daftar = (akar) => {
  const out = new Map();
  const jalan = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== ".git") jalan(p); } else if (e.name.endsWith(".webp")) out.set(path.relative(akar, p).split(path.sep).join("/"), fs.statSync(p).size);
  } };
  if (fs.existsSync(akar)) jalan(akar);
  return out;
};
if (!fs.existsSync(path.join(REPO_TILE, ".git"))) catat(`repo tile lokal tidak ditemukan di ${REPO_TILE}`);
else {
  const a = new Map([...daftar(TILE)].filter(([k]) => repoDari(k) === R)), b = daftar(REPO_TILE);
  const kurang = [...a.keys()].filter((k) => !b.has(k)), lebih = [...b.keys()].filter((k) => !a.has(k));
  const beda = [...a.keys()].filter((k) => b.has(k) && a.get(k) !== b.get(k));
  if (kurang.length) catat(`${kurang.length} tile belum disalin ke repo tile, mis. ${kurang[0]} → jalankan: bash tools/salin-tile.sh`);
  if (beda.length) catat(`${beda.length} tile berbeda isi dengan repo tile, mis. ${beda[0]} → jalankan: bash tools/salin-tile.sh`);
  if (lebih.length) console.log(`  ! ${lebih.length} tile ada di repo tile tapi tidak di assets/tiles (sisa lama; aman, dibersihkan salin-tile.sh)`);
  if (!kurang.length && !beda.length) ok(`${a.size} tile sama persis`);
}

// ---------------------------------------------------------------- 3. repo tile sudah di-commit & di-push
console.log(`\n3. Repo tile sudah di-commit & di-push (${R.nama})`);
if (fs.existsSync(path.join(REPO_TILE, ".git"))) {
  const git = (c) => execSync(`git ${c}`, { cwd: REPO_TILE }).toString().trim();
  try {
    if (git("status --porcelain")) catat("repo tile punya perubahan yang belum di-commit (jalankan: bash tools/salin-tile.sh)");
    git("fetch -q origin");
    const lokal = git("rev-parse HEAD"), jauh = git("rev-parse origin/main");
    if (lokal !== jauh) catat(`repo tile belum di-push (lokal ${lokal.slice(0, 8)}, GitHub ${jauh.slice(0, 8)}) → jalankan "git push" di ${REPO_TILE}`);
    else ok(`repo tile di GitHub = lokal (${lokal.slice(0, 8)})`);
  } catch (e) { catat(`gagal memeriksa git repo tile: ${e.message.split("\n")[0]}`); }
}

// ---------------------------------------------------------------- 4. contoh tile terunduh dari situs tile
console.log("\n4. Contoh tile terunduh dari " + DASAR);
if (!/^https?:/.test(DASAR)) console.log("  ! alamat tile lokal (assets/tiles/): langkah ini dilewati");
else {
  const contoh = [];
  for (const [dir] of tampilan.filter(([d]) => repoDari(d) === R)) {
    const p = path.join(TILE, dir);
    if (!fs.existsSync(p)) continue;
    for (const z of fs.readdirSync(p)) { // satu tile per zoom per tampilan
      const xs = fs.readdirSync(path.join(p, z)); if (!xs.length) continue;
      const x = xs[Math.floor(xs.length / 2)], ys = fs.readdirSync(path.join(p, z, x)); if (!ys.length) continue;
      contoh.push(`${dir}/${z}/${x}/${ys[Math.floor(ys.length / 2)]}`);
    }
  }
  let gagal = 0;
  const cek = async (rel) => {
    for (let coba = 0; coba < 3; coba++) {
      try { const r = await fetch(DASAR + rel, { method: "HEAD" }); if (r.ok && /webp/.test(r.headers.get("content-type") || "")) return true; if (r.status === 404) break; } catch {}
      await new Promise((s) => setTimeout(s, 800));
    }
    return false;
  };
  for (let i = 0; i < contoh.length; i += 12) {
    const hasil = await Promise.all(contoh.slice(i, i + 12).map(async (rel) => [rel, await cek(rel)]));
    for (const [rel, baik] of hasil) if (!baik) { gagal++; if (gagal <= 5) catat(`tidak terunduh: ${DASAR}${rel}`); }
  }
  if (gagal > 5) catat(`… dan ${gagal - 5} tile lain (Cloudflare Pages masih menerbitkan? tunggu beberapa menit lalu ulangi)`);
  if (!gagal) ok(`${contoh.length} contoh tile terunduh`);
}
}

// ---------------------------------------------------------------- 5. versi skrip/CSS cocok dengan isinya
console.log("\n5. Versi skrip & CSS di index.html cocok dengan isi file (cache HP)");
try { execSync("node tools/versi-aset.mjs --cek", { cwd: AKAR, stdio: "pipe" }); ok("versi aset cocok"); }
catch { catat("versi skrip/CSS tidak cocok dengan isinya (proyeksi lama di cache → pin bergeser) → jalankan: node tools/versi-aset.mjs"); }

console.log(masalah.length ? `\nTIDAK AMAN digabung ke main: ${masalah.length} masalah.` : "\nAMAN: semua tile yang dipakai situs tersedia.");
process.exit(masalah.length ? 1 : 0);
