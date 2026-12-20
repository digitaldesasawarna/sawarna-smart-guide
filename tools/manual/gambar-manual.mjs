#!/usr/bin/env node
/*
 * Gambar pendukung User Manual → docs/manual/gambar/
 *  - tangkapan layar peta (Chrome headless, ukuran HP 390×844 & laptop 1280×800) dengan penanda nomor ①②③
 *  - ilustrasi langkah Google Sheets & GitHub (tiruan sederhana, berlabel "Ilustrasi": halaman aslinya perlu login)
 * Pakai: node tools/manual/gambar-manual.mjs [nama-adegan …]   (tanpa argumen = semua). Perlu internet (tile peta & Sheet).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bukaChrome, serverStatis } from "./chrome.mjs";

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(AKAR, "docs/manual/gambar");
fs.mkdirSync(OUT, { recursive: true });
const PILIH = process.argv.slice(2);
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- penanda nomor (disuntikkan ke halaman)
// daftar: [[ekspresi-JS yang menghasilkan elemen/array elemen, nomor, "kiri"|"kanan"]]
const TANDAI = `window.__tandai = (daftar) => {
  document.getElementById("__tanda")?.remove();
  const lap = document.createElement("div"); lap.id = "__tanda";
  lap.style.cssText = "position:fixed;inset:0;z-index:99999;pointer-events:none;font-family:'Plus Jakarta Sans',sans-serif";
  // dialog modal ada di lapisan teratas: penanda dipasang di dalam dialog, posisinya dikoreksi bila dialog bertransformasi
  (document.querySelector("dialog[open]:modal") || document.body).append(lap);
  const o = lap.getBoundingClientRect();
  for (const [els, no, sisi] of daftar) {
    const arr = (Array.isArray(els) ? els : [els]).filter(Boolean).map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
    if (!arr.length) continue;
    const r = { left: Math.min(...arr.map((a) => a.left)) - o.left, top: Math.min(...arr.map((a) => a.top)) - o.top, right: Math.max(...arr.map((a) => a.right)) - o.left, bottom: Math.max(...arr.map((a) => a.bottom)) - o.top };
    const k = document.createElement("div");
    k.style.cssText = \`position:absolute;left:\${r.left - 3}px;top:\${r.top - 3}px;width:\${r.right - r.left + 6}px;height:\${r.bottom - r.top + 6}px;border:3px solid #E2573A;border-radius:10px;box-shadow:0 0 0 2px #fff\`;
    const b = document.createElement("div"); b.textContent = no;
    const x = sisi === "kanan" ? Math.min(r.right - 4, innerWidth - 30) : Math.max(r.left - 14, 2), y = Math.max(r.top - 14, 2);
    b.style.cssText = \`position:absolute;left:\${x}px;top:\${y}px;width:28px;height:28px;border-radius:50%;background:#E2573A;color:#fff;font:800 16px/28px 'Plus Jakarta Sans',sans-serif;text-align:center;box-shadow:0 0 0 3px #fff,0 2px 6px rgba(0,0,0,.35)\`;
    lap.append(k, b);
  }
};`;

const HP = { width: 390, height: 844, deviceScaleFactor: 2, mobile: true };
const LAPTOP = { width: 1280, height: 800, deviceScaleFactor: 1.5, mobile: false };

const chrome = await bukaChrome();
const srv = await serverStatis(AKAR);
const { page, jalankan, tutup: tutupTab } = await chrome.halaman();

async function buka(url, layar) {
  await page("Emulation.setDeviceMetricsOverride", layar);
  await page("Emulation.setTouchEmulationEnabled", layar.mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await page("Page.navigate", { url: srv.url + url });
  await jalankan(`new Promise((r) => { const t = () => document.readyState === "complete" ? r() : setTimeout(t, 100); t(); })`);
  await jalankan(TANDAI);
  await jalankan(`document.fonts.ready.then(() => 1)`);
}
const tunggu = (cond, ms = 10000) => jalankan(`new Promise((r) => { const t0 = Date.now(); const t = () => { try { if (${cond}) return r(true); } catch {} if (Date.now() - t0 > ${ms}) return r(false); setTimeout(t, 150); }; t(); })`);
const tutupUnduh = () => jalankan(`(() => { const d = document.getElementById("dialog-unduh"); if (d?.open) d.close(); return 1; })()`);
async function potret(nama, format = "jpeg") {
  await tidur(400);
  const { data } = await page("Page.captureScreenshot", { format, quality: format === "jpeg" ? 86 : undefined });
  fs.writeFileSync(path.join(OUT, nama), Buffer.from(data, "base64"));
  console.log("  docs/manual/gambar/" + nama);
}
const adegan = {};
const ELWISATA = (teks) => `[...document.querySelectorAll(".pin-wisata")].find((e) => (e.getAttribute("aria-label") || e.textContent).includes(${JSON.stringify(teks)}))`;

// ---------------------------------------------------------------- adegan tangkapan layar peta
adegan["um-02-ajakan-unduh"] = async () => {
  await buka("/?bahasa=id", HP);
  await tunggu(`document.getElementById("dialog-unduh").open`, 15000);
  await tidur(900);
  await jalankan(`__tandai([[document.getElementById("unduh-jpg"), "1"], [document.getElementById("unduh-kawasan"), "2"], [document.getElementById("unduh-nanti"), "3"]])`);
  await potret("um-02-ajakan-unduh.jpg");
};
adegan["um-01-peta-besar"] = async () => {
  await buka("/?bahasa=id", HP);
  await tunggu(`!document.getElementById("pembuka")`, 8000); await tutupUnduh(); await tidur(1500); await tutupUnduh();
  await jalankan(`__tandai([[document.querySelector(".bahasa"), "1"], [document.getElementById("btn-unduh"), "2"], [${ELWISATA("Pantai Ciantir")}, "3"],
    [document.getElementById("btn-aman"), "4"], [[document.getElementById("btn-plus"), document.getElementById("btn-minus")], "5", "kanan"],
    [document.getElementById("btn-rute"), "6"], [document.getElementById("daftar-wisata"), "7"], [document.getElementById("btn-tentang"), "8", "kanan"]])`);
  await potret("um-01-peta-besar.jpg");
};
adegan["um-09-laptop"] = async () => {
  await buka("/?bahasa=id", LAPTOP);
  await tunggu(`!document.getElementById("pembuka")`, 8000); await tutupUnduh(); await tidur(1500); await tutupUnduh();
  await potret("um-09-laptop.jpg");
};
async function bukaKartu(teks) {
  await buka("/?bahasa=id", HP);
  await tunggu(`!document.getElementById("pembuka")`, 8000); await tutupUnduh(); await tidur(1200); await tutupUnduh();
  await jalankan(`[...document.querySelectorAll(".dw-kartu")].find((b) => b.textContent.includes(${JSON.stringify(teks)})).click(), 1`);
  await tunggu(`document.querySelector(".ktw .ktw-gambar img")?.complete`, 8000); await tidur(2000);
}
adegan["um-03-kartu-wisata"] = async () => {
  await bukaKartu("Pantai Ciantir");
  await jalankan(`(() => { const k = document.querySelector(".lembar-tempat:not([hidden]) .ktw") || document.querySelector(".ktw");
    __tandai([[k.querySelector(".ktw-gambar"), "1"], [[k.querySelector(".kt-nama"), k.querySelector(".kt-desk")], "2", "kanan"], [[...k.querySelectorAll(".kw-info")].filter((e) => e.getBoundingClientRect().bottom < k.querySelector(".ktw-aksi").getBoundingClientRect().top), "3", "kanan"],
      [k.querySelector("[data-peta-detail]"), "4", "kanan"], [k.querySelector('a[href*="google.com/maps"]'), "5", "kanan"]]); return 1; })()`);
  await potret("um-03-kartu-wisata.jpg");
};
adegan["um-14-hasil-di-peta"] = async () => {
  await bukaKartu("Pantai Ciantir");
  await jalankan(`(() => { const k = document.querySelector(".lembar-tempat:not([hidden]) .ktw") || document.querySelector(".ktw");
    const tiket = [...k.querySelectorAll(".kw-info")].find((p) => p.textContent.includes("Tiket")); tiket.scrollIntoView({ block: "center" });
    setTimeout(() => __tandai([[tiket, "✓", "kanan"]]), 300); return 1; })()`);
  await tidur(700);
  await potret("um-14-hasil-di-peta.jpg");
};
adegan["um-04-peta-detail"] = async () => {
  await buka("/?peta=ciantir&bahasa=id", HP);
  await tunggu(`!document.getElementById("pembuka")`, 8000); await tidur(4500); await tutupUnduh();
  await jalankan(`(() => { const vis = (e) => e && e.offsetParent !== null; const pin = [...document.querySelectorAll(".leaflet-marker-icon.pin")].find((e) => { const r = e.getBoundingClientRect(); return r.top > 250 && r.bottom < innerHeight - 160 && r.left > 40 && r.right < innerWidth - 80; });
    __tandai([[document.getElementById("btn-kembali"), "1"], [document.getElementById("filter"), "2"], [pin, "3", "kanan"],
      [["btn-menu", "btn-kompas", "btn-lokasi"].map((i) => document.getElementById(i)).filter(vis), "4", "kanan"]]); return 1; })()`);
  await potret("um-04-peta-detail.jpg");
};
adegan["um-05-kartu-titik"] = async () => {
  await buka("/?peta=ciantir&bahasa=id", HP);
  await tunggu(`!document.getElementById("pembuka")`, 8000); await tidur(4500); await tutupUnduh();
  await jalankan(`(() => { const t = PETA.titik.find((x) => x.id === "tic"); const el = document.querySelector('.leaflet-marker-icon[title="' + (window.I18N.d ? window.I18N.d(t, "nama") : t.nama) + '"]');
    (el || document.querySelector(".leaflet-marker-icon.pin")).dispatchEvent(new MouseEvent("click", { bubbles: true })); return 1; })()`);
  await tunggu(`document.querySelector(".lembar-tempat:not([hidden]) .kt-foto img")?.complete || document.querySelector(".leaflet-popup .kt")`, 6000); await tidur(1200);
  await potret("um-05-kartu-titik.jpg");
};
adegan["um-06-cara-ke-sawarna"] = async () => {
  await buka("/?bahasa=id", HP);
  await tunggu(`!document.getElementById("pembuka")`, 8000); await tutupUnduh(); await tidur(1200); await tutupUnduh();
  await jalankan(`document.getElementById("btn-rute").click(), 1`);
  await tunggu(`document.getElementById("panel-rute").open`, 5000); await tidur(900);
  await jalankan(`(() => { const p = document.getElementById("panel-rute"); const g = [...p.querySelectorAll(".rt-pilih")];
    const pribadi = [...p.querySelectorAll("h3")].find((h) => /pribadi/i.test(h.textContent));
    __tandai([[g[0], "1"], [g[1], "2"], [pribadi && pribadi.closest("section"), "3"]]); return 1; })()`);
  await potret("um-06-cara-ke-sawarna.jpg");
};
adegan["um-07-darurat"] = async () => {
  await buka("/?bahasa=id", HP);
  await tunggu(`!document.getElementById("pembuka")`, 8000); await tutupUnduh(); await tidur(1200); await tutupUnduh();
  await jalankan(`document.getElementById("btn-aman").click(), 1`);
  await tunggu(`document.getElementById("panel-aman").open`, 5000); await tidur(900);
  await potret("um-07-darurat.jpg");
};

adegan["um-08-tentang"] = async () => {
  await buka("/?bahasa=id", HP);
  await tunggu(`!document.getElementById("pembuka")`, 8000); await tutupUnduh(); await tidur(1200); await tutupUnduh();
  await jalankan(`document.getElementById("btn-tentang").click(), 1`);
  await tunggu(`document.getElementById("panel-tentang").open`, 5000);
  await tunggu(`[...document.querySelectorAll("#panel-tentang img")].every((i) => i.complete)`, 8000);
  // sematan Google Maps tidak tergambar di Chrome headless: potret bagian Kontak & tim (isi yang khas panel ini)
  await jalankan(`(() => { const h = [...document.querySelectorAll("#panel-tentang h3")].find((e) => /Kontak/.test(e.textContent)); h?.scrollIntoView({ block: "start" }); return 1; })()`);
  await tidur(1200);
  await potret("um-08-tentang.jpg");
};
// JPG peta kawasan (contoh) diperkecil untuk manual
adegan["um-17-jpg-kawasan"] = async () => {
  await buka("/assets/unduh/peta-kawasan-sawarna-id.jpg", { width: 1600, height: 1067, deviceScaleFactor: 1, mobile: false });
  await jalankan(`(() => { const i = document.querySelector("img"); document.body.style.margin = 0; i.style.cssText = "width:1600px;height:1067px;display:block"; return 1; })()`);
  await tidur(800);
  await potret("um-17-jpg-kawasan.jpg");
};

// ---------------------------------------------------------------- ilustrasi Google Sheets & GitHub
const CSV = fs.readFileSync(path.join(AKAR, "docs/manual/templat-info-wisata.csv"), "utf8").trim().split(/\r?\n/).map((l) => {
  const out = []; let s = "", q = false;
  for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '"' && l[i + 1] === '"') { s += '"'; i++; } else if (c === '"') q = false; else s += c; } else if (c === '"') q = true; else if (c === ",") { out.push(s); s = ""; } else s += c; }
  out.push(s); return out;
});
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KOL = [0, 1, 4, 5, 16]; // id, nama, tiket, tiket EN, diperbarui
const LEBAR = [140, 190, 420, 410, 170];
const CSS_MOCK = `*{box-sizing:border-box;margin:0}#kanvas{padding-bottom:40px}body{font-family:Arial,'Plus Jakarta Sans',sans-serif;background:#fff;color:#202124;width:1400px}
.lbl{position:absolute;right:12px;bottom:10px;font:600 13px 'Plus Jakarta Sans';color:#fff;background:#5f6368;border-radius:6px;padding:3px 8px}
.gs-atas{display:flex;align-items:center;gap:12px;padding:10px 16px}.gs-ikon{width:28px;height:36px;background:#0F9D58;border-radius:3px;position:relative}
.gs-ikon:after{content:"";position:absolute;inset:10px 6px;border:2px solid #fff;border-radius:1px}.gs-nama{font-size:19px}
.gs-menu{display:flex;gap:16px;font-size:14px;color:#444;margin-top:2px}.gs-bagi{margin-left:auto;background:#C2E7FF;border-radius:20px;padding:9px 22px;font-weight:600;font-size:14px}
.gs-fx{display:flex;align-items:center;border-top:1px solid #e0e0e0;border-bottom:1px solid #e0e0e0;height:34px;font-size:14px}
.gs-fx b{width:80px;padding-left:12px;color:#555;font-weight:400;border-right:1px solid #e0e0e0;height:100%;display:flex;align-items:center}.gs-fx i{font-style:italic;color:#888;padding:0 10px}
table{border-collapse:collapse;font-size:13px;table-layout:fixed;width:1376px}td,th{border:1px solid #e2e3e3;height:30px;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
th{background:#f8f9fa;color:#555;font-weight:400}tr:nth-child(2) td{font-weight:700;background:#f1f3f4}td.no{background:#f8f9fa;color:#555;text-align:center;width:46px}
.kunci{background:#fdecea !important}.boleh{background:#e6f4ea}.aktif{outline:2px solid #1a73e8;outline-offset:-2px;background:#fff}
.gh{font-family:-apple-system,'Segoe UI',Arial,sans-serif;font-size:14px;color:#1f2328}.gh-atas{background:#f6f8fa;border-bottom:1px solid #d1d9e0;padding:14px 24px;display:flex;gap:10px;align-items:center}
.gh-crumb{font-size:18px}.gh-crumb b{color:#0969da;font-weight:600}.btn{border:1px solid #d1d9e0;border-radius:6px;padding:5px 14px;background:#f6f8fa;font-weight:600;display:inline-block}
.lbl{z-index:100000}.btn-hijau{background:#1f883d;color:#fff;border-color:#1a7f37}.kotak{border:1px solid #d1d9e0;border-radius:6px}`;
async function mock(nama, isi, tanda, tinggi, label = "Ilustrasi") {
  const f = path.join(fs.mkdtempSync(path.join(AKAR, "docs/manual/.tmp-")), "m.html");
  fs.writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${pathToFileURL(path.join(AKAR, "vendor/font/plus-jakarta-sans.css")).href}"><style>${CSS_MOCK}</style></head><body><div id="kanvas" style="position:relative">${isi}<span class="lbl">${label}</span></div></body></html>`);
  await page("Emulation.setDeviceMetricsOverride", { width: 1400, height: tinggi, deviceScaleFactor: 1.5, mobile: false });
  await page("Emulation.setTouchEmulationEnabled", { enabled: false });
  await page("Page.navigate", { url: pathToFileURL(f).href });
  await jalankan(`new Promise((r) => { const t = () => document.readyState === "complete" ? r() : setTimeout(t, 50); t(); })`);
  await jalankan(TANDAI); await jalankan(`document.fonts.ready.then(() => 1)`);
  if (tanda) await jalankan(`__tandai(${tanda})`);
  await potret(nama, "png");
  fs.rmSync(path.dirname(f), { recursive: true, force: true });
}
function sheet({ ubah = {}, aktif = null, fx = "", warnai = true, baris = 7 } = {}) {
  const huruf = "ABCDEFGHIJKLMNOPQ";
  const kepala = `<tr><th style="width:46px"></th>${KOL.map((c, i) => `<th style="width:${LEBAR[i]}px">${huruf[c]}</th>`).join("")}</tr>`;
  const isi = CSV.slice(0, baris).map((r, ri) => `<tr><td class="no">${ri + 1}</td>${KOL.map((c, i) => {
    const kunci = ri > 0 && c <= 1 && warnai, boleh = ri > 0 && c > 1 && warnai, idSel = `${ri}-${c}`;
    const v = ubah[idSel] ?? r[c];
    return `<td id="s${idSel}" class="${kunci ? "kunci" : ""} ${boleh ? "boleh" : ""} ${aktif === idSel ? "aktif" : ""}" style="width:${LEBAR[i]}px">${esc(v)}</td>`; }).join("")}</tr>`).join("");
  return `<div class="gs-atas"><div class="gs-ikon"></div><div><div class="gs-nama">Info Wisata Sawarna</div><div class="gs-menu"><span id="m-file">File</span><span>Edit</span><span>Lihat</span><span>Sisipkan</span><span>Format</span><span>Data</span><span>Alat</span></div></div><div class="gs-bagi">Bagikan</div></div>
    <div class="gs-fx"><b>${aktif ? huruf[+aktif.split("-")[1]] + (+aktif.split("-")[0] + 1) : "A1"}</b><i>fx</i>${esc(fx)}</div><table>${kepala}${isi}</table>
    <p style="font-size:13px;color:#555;padding:8px 16px">Kolom lain (Deskripsi, Parkir, Waktu, Akses, Keamanan, Sinyal) tidak ditampilkan di ilustrasi ini agar mudah dibaca; cara mengubahnya sama.</p>`;
}
adegan["um-10-sheet-kolom"] = () => mock("um-10-sheet-kolom.png", sheet(),
  `[[[...document.querySelectorAll(".kunci")], "1"], [[...document.querySelectorAll(".boleh")].filter((e) => !/^s\\d+-16$/.test(e.id)), "2"], [[...document.querySelectorAll("[id$='-16'].boleh")], "3"]]`, 410);
adegan["um-11-sheet-ubah"] = () => mock("um-11-sheet-ubah.png", sheet({
  ubah: { "1-4": "Rp15.000/orang, dibayar di loket Pintu Masuk 1 atau 2.", "1-5": "IDR 15,000/person, paid at the Entrance 1 or 2 ticket booth.", "1-16": "15-01-2027" },
  aktif: "1-4", fx: "Rp15.000/orang, dibayar di loket Pintu Masuk 1 atau 2.", warnai: false }),
  `[[document.getElementById("s1-4"), "1"], [document.querySelector(".gs-fx"), "2"], [document.getElementById("s1-5"), "3"], [document.getElementById("s1-16"), "4"]]`, 410);
adegan["um-12-sheet-sembunyikan"] = () => mock("um-12-sheet-sembunyikan.png", sheet({ ubah: { "3-4": "-", "3-5": "-", "6-4": "", "6-5": "" }, warnai: false }),
  `[[[document.getElementById("s3-4"), document.getElementById("s3-5")], "1"], [[document.getElementById("s6-4"), document.getElementById("s6-5")], "2"]]`, 410);
adegan["um-13-sheet-histori"] = () => mock("um-13-sheet-histori.png", `<div style="display:flex">
  <div style="width:1040px;overflow:hidden;position:relative">${sheet({ warnai: false, baris: 6 })}
   <div class="kotak" style="position:absolute;left:76px;top:62px;width:260px;background:#fff;box-shadow:0 4px 16px rgba(0,0,0,.2);font-size:14px;padding:6px 0">
    ${["Baru", "Buka", "Buat salinan", "Bagikan", "Download"].map((m) => `<div style="padding:7px 16px">${m}</div>`).join("")}<hr style="border:0;border-top:1px solid #e0e0e0;margin:4px 0">
    <div id="m-histori" style="padding:7px 16px;background:#e8f0fe;display:flex;position:relative">Histori versi <span style="margin-left:auto">›</span>
     <div class="kotak" style="position:absolute;left:262px;top:-6px;width:220px;background:#fff;box-shadow:0 4px 16px rgba(0,0,0,.2);padding:6px 0"><div style="padding:7px 16px">Beri nama versi saat ini</div><div id="m-lihat" style="padding:7px 16px;background:#e8f0fe">Lihat histori versi</div></div></div>
    <div style="padding:7px 16px">Pindahkan ke sampah</div></div></div>
  <div style="width:360px;border-left:1px solid #e0e0e0;padding:16px;font-size:14px;min-height:400px"><div style="font-size:18px;margin-bottom:12px">Histori versi</div>
   <div style="padding:10px;border-radius:6px">15 Jan 2027, 09.12<div style="color:#5f6368;font-size:12px">Versi saat ini · Pengelola A</div></div>
   <div id="v-lama" style="padding:10px;border-radius:6px;background:#e8f0fe">10 Des 2026, 14.05<div style="color:#5f6368;font-size:12px">Pengelola B</div></div>
   <div style="padding:10px">9 Des 2026, 16.40<div style="color:#5f6368;font-size:12px">Tim KKN</div></div>
   <div id="pulihkan" style="margin-top:18px;background:#1a73e8;color:#fff;border-radius:4px;padding:9px 14px;display:inline-block;font-weight:600">Pulihkan versi ini</div></div></div>`,
  `[[document.getElementById("m-file"), "1"], [document.getElementById("m-histori"), "2"], [document.getElementById("m-lihat"), "3", "kanan"], [document.getElementById("v-lama"), "4"], [document.getElementById("pulihkan"), "5", "kanan"]]`, 440);
adegan["um-15-github-unggah"] = () => mock("um-15-github-unggah.png", `<div class="gh">
  <div class="gh-atas"><span class="gh-crumb"><b>sawarna-smart-guide</b> / <b>assets</b> / <b>foto</b> / <b id="crumb">wisata</b> /</span>
   <span style="margin-left:auto;position:relative"><span class="btn" id="addfile">Add file ▾</span><span class="btn btn-hijau" style="margin-left:8px">Code ▾</span>
   <div class="kotak" style="position:absolute;right:70px;top:34px;width:200px;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.15);padding:4px 0;z-index:2"><div style="padding:8px 14px">+ Create new file</div><div id="upload" style="padding:8px 14px;background:#ddf4ff">⇪ Upload files</div></div></span></div>
  <div style="display:flex;gap:24px;padding:70px 24px 20px">
   <div class="kotak" style="width:380px">${["ciantir.webp", "goa-langir.webp", "kantor-desa.webp", "karang-beureum.webp", "karang-bokor.webp", "karang-taraje.webp", "legon-pari.webp"].map((f) => `<div style="padding:9px 14px;border-bottom:1px solid #eee">🖼 ${f}</div>`).join("")}</div>
   <div style="flex:1"><div id="seret" class="kotak" style="border:2px dashed #8c959f;padding:34px;text-align:center;color:#59636e">Drag files here to add them to your repository<br><b style="color:#0969da">or choose your files</b></div>
    <div class="kotak" style="margin-top:10px;padding:9px 14px">🖼 goa-lalay.webp <span style="color:#59636e">· 84 KB</span></div>
    <div id="commit" class="kotak" style="margin-top:16px;padding:14px"><b>Commit changes</b><div class="kotak" style="margin-top:8px;padding:7px 10px">Ganti foto Goa Lalay (foto: Budi, Pokdarwis)</div>
     <span id="tombol-commit" class="btn btn-hijau" style="margin-top:12px">Commit changes</span></div></div></div></div>`,
  `[[document.getElementById("crumb"), "1"], [[document.getElementById("addfile"), document.getElementById("upload")], "2", "kanan"], [document.getElementById("seret"), "3"], [[document.getElementById("commit")], "4"]]`, 470);
adegan["um-16-github-centang"] = () => mock("um-16-github-centang.png", `<div class="gh" style="padding:20px 24px">
  <div style="font-size:18px;margin-bottom:12px">Commits</div><div class="kotak">
   <div style="padding:12px 16px;border-bottom:1px solid #eee;display:flex;gap:10px"><span id="ok" style="color:#1a7f37;font-weight:700">✓</span><span>Ganti foto Goa Lalay (foto: Budi, Pokdarwis)</span><span style="margin-left:auto;color:#59636e">Periksa peta — berhasil</span></div>
   <div style="padding:12px 16px;display:flex;gap:10px"><span id="gagal" style="color:#d1242f;font-weight:700">✗</span><span>Ganti foto Pantai Muara</span><span style="margin-left:auto;color:#59636e">Periksa peta — gagal · <b style="color:#0969da">Details</b></span></div></div>
  <div id="detail" class="kotak" style="margin-top:16px;background:#0d1117;color:#e6edf3;font:13px/1.6 Consolas,monospace;padding:14px">3. Data wisata (js/rute.js)<br><span style="color:#ff7b72">  ✗ pantai-muara: foto assets/foto/wisata/pantai-muara.webp tidak ada</span><br><br>TIDAK AMAN: 1 masalah (lihat ✗ di atas).<br><span style="color:#8b949e"># contoh: nama berkas terunggah "Pantai Muara.jpg" — harus "pantai-muara.webp"</span></div></div>`,
  `[[document.getElementById("ok"), "✓", "kanan"], [document.getElementById("gagal"), "✗", "kanan"], [document.getElementById("detail"), "!"]]`, 360);

adegan["um-18-foto-drive"] = () => mock("um-18-foto-drive.png", `<div style="display:flex;gap:24px;padding:20px 24px;font-family:Arial,sans-serif;font-size:14px">
  <div class="kotak" style="width:560px;padding:0;overflow:visible;position:relative">
   <div style="display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #e0e0e0"><span style="width:22px;height:20px;background:linear-gradient(135deg,#1FA463 0 33%,#FFD04B 33% 66%,#4688F4 66%);clip-path:polygon(33% 0,67% 0,100% 60%,83% 100%,17% 100%,0 60%)"></span><b style="font-size:16px">Drive</b><span style="color:#5f6368">› Desa Sawarna ›</span><b id="folder">Foto Wisata Sawarna</b></div>
   <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:16px">
    ${[["goa-lalay.jpg", "#7a8f6a"], ["pantai-muara.jpg", "#d49a5a"], ["karang-bodas.jpg", "#6a8fb0"]].map(([n, c], i) => `<div ${i === 0 ? 'id="berkas"' : ""} class="kotak" style="padding:8px;${i === 0 ? "background:#e8f0fe" : ""}"><div style="height:86px;border-radius:4px;background:linear-gradient(160deg,${c},#2b3a4a)"></div><div style="margin-top:6px;font-size:13px">🖼 ${n}</div></div>`).join("")}</div>
   <div class="kotak" style="position:absolute;left:120px;top:110px;width:200px;background:#fff;box-shadow:0 4px 16px rgba(0,0,0,.2);padding:6px 0">
    <div style="padding:8px 14px">Buka dengan</div><div id="bagikan" style="padding:8px 14px;background:#e8f0fe;display:flex;position:relative">Bagikan <span style="margin-left:auto">›</span>
     <div class="kotak" style="position:absolute;left:202px;top:-6px;width:170px;background:#fff;box-shadow:0 4px 16px rgba(0,0,0,.2);padding:6px 0"><div style="padding:8px 14px">Bagikan</div><div id="salin" style="padding:8px 14px;background:#e8f0fe">🔗 Salin link</div></div></div>
    <div style="padding:8px 14px">Download</div><div style="padding:8px 14px">Ganti nama</div></div>
   <div id="akses" style="margin:120px 16px 16px;padding:10px 12px;border-radius:8px;background:#e6f4ea;font-size:13px">🌐 Akses folder: <b>Siapa saja yang memiliki link · Pelihat</b> (diatur sekali)</div></div>
  <div style="flex:1"><table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:13px">
   <tr><th style="width:40px"></th><th style="width:110px">A</th><th style="width:150px">B</th><th>R</th><th style="width:150px">S</th></tr>
   <tr><td class="no">1</td><td><b>id</b></td><td><b>Nama tempat</b></td><td><b>Foto (tautan Drive)</b></td><td><b>Foto oleh</b></td></tr>
   ${[["pantai-muara", "Pantai Muara", "", ""], ["surfing-spot", "Surfing Spot Sawarna", "", ""], ["karang-bodas", "Karang Bodas", "", ""], ["goa-lalay", "Goa Lalay", "https://drive.google.com/file/d/1aB…/view?usp=sharing", "Budi, Pokdarwis"]].map(([id, n, f, o], i) => `<tr><td class="no">${i + 14}</td><td>${id}</td><td>${n}</td><td ${f ? 'id="tautan" class="aktif"' : ""}>${f}</td><td ${o ? 'id="oleh"' : ""}>${o}</td></tr>`).join("")}
  </table><p style="font-size:13px;color:#555;padding:10px 4px">Sheet "Info Wisata Sawarna" · kolom paling kanan · baris tempat wisatanya</p></div></div>`,
  `[[document.getElementById("berkas"), "1"], [[document.getElementById("bagikan"), document.getElementById("salin")], "2", "kanan"], [document.getElementById("tautan"), "3"], [document.getElementById("oleh"), "4", "kanan"], [document.getElementById("akses"), "!"]]`, 450);

// ---------------------------------------------------------------- diagram & gambar Technical Manual
const CSS_DG = `<style>.dg{position:relative;font-family:'Plus Jakarta Sans',sans-serif;color:#1C2B3A}.dg .b{position:absolute;border-radius:14px;padding:12px 14px;border:2px solid #4677B4;background:#fff;font-size:14px;line-height:1.35;box-shadow:0 2px 6px rgba(20,40,70,.12)}
.dg .b h4{font-size:15px;margin-bottom:4px}.dg .b small{color:#4A5D72;font-size:12.5px;display:block}.dg .biru{background:#EAF2FB}.dg .hijau{border-color:#2E8B57;background:#EAF6EE}.dg .oranye{border-color:#DF9232;background:#FDF3E4}.dg .abu{border-color:#8A9AAD;background:#F4F6F8}
.dg svg{position:absolute;inset:0;overflow:visible}.dg .lbl-panah{position:absolute;font-size:12px;color:#4A5D72;background:#fff;padding:0 4px}.dg .judul{position:absolute;left:24px;top:14px;font-size:20px;font-weight:800}</style>`;
const kotak = (x, y, w, h, cls, judul, isi) => `<div class="b ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><h4>${judul}</h4><small>${isi}</small></div>`;
const panah = (d, warna = "#4677B4", putus = false) => `<path d="${d}" stroke="${warna}" stroke-width="2.5" fill="none" marker-end="url(#ujung)" ${putus ? 'stroke-dasharray="7 6"' : ""}/>`;
const SVGDEF = `<defs><marker id="ujung" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#4677B4"/></marker></defs>`;
adegan["tm-01-arsitektur"] = () => mock("tm-01-arsitektur.png", `${CSS_DG}<div class="dg" style="height:620px">
  <div class="judul">Arsitektur Peta Desa Wisata Sawarna</div>
  ${kotak(40, 70, 260, 86, "abu", "Pengunjung", "HP / laptop · browser · tanpa aplikasi")}
  ${kotak(420, 60, 380, 120, "biru", "sawarna-smart-guide.pages.dev", "Cloudflare Pages · situs statis tanpa build<br>index.html, js/, css/, vendor/, assets/foto, assets/unduh (JPG), versi.json")}
  ${kotak(920, 40, 420, 74, "biru", "sawarna-tiles.pages.dev", "tile peta besar, Ciantir, Tanjung Layar")}
  ${kotak(920, 128, 420, 62, "biru", "sawarna-tiles-2.pages.dev", "tile Legon Pari, Goa Langir")}
  ${kotak(920, 204, 420, 62, "biru", "sawarna-tiles-3.pages.dev", "tile Karang Bokor")}
  ${kotak(420, 250, 380, 92, "hijau", "Google Sheets \"Info Wisata Sawarna\"", "CSV publikasi · dibaca js/info-sheet.js setiap peta dibuka · gagal → data bawaan js/rute.js")}
  ${kotak(40, 400, 360, 150, "oranye", "GitHub · organisasi digitaldesasawarna", "sawarna-smart-guide (main = tayang)<br>sawarna-tiles, -2, -3<br>GitHub Actions: tools/periksa.mjs di setiap push")}
  ${kotak(470, 420, 330, 110, "oranye", "Laptop pengembang", "Node ≥ 22, Python 3 + Pillow, Chrome/Edge<br>tools/*.py, tools/*.mjs → data, ilustrasi, tile, JPG")}
  ${kotak(920, 420, 420, 110, "abu", "Sumber data (saat membuat ulang saja)", "OpenStreetMap (ODbL) · citra satelit Esri (tutupan lahan, tidak disimpan) · survei Google Earth tim KKN")}
  <svg>${SVGDEF}${panah("M300 113 L412 113")}${panah("M800 100 L912 78")}${panah("M800 120 L912 159")}${panah("M800 140 L912 235")}
   ${panah("M610 250 L610 188", "#2E8B57")}${panah("M150 400 L150 230 L412 160", "#DF9232")}${panah("M400 420 L880 380 L912 262", "#DF9232", true)}${panah("M470 475 L408 475", "#DF9232")}${panah("M920 475 L808 475", "#8A9AAD", true)}</svg>
  <span class="lbl-panah" style="left:318px;top:92px">membuka</span><span class="lbl-panah" style="left:832px;top:62px">memuat tile</span>
  <span class="lbl-panah" style="left:618px;top:208px">CSV</span><span class="lbl-panah" style="left:30px;top:300px">push main →<br>deploy otomatis</span>
  <span class="lbl-panah" style="left:600px;top:330px;display:none"></span><span class="lbl-panah" style="left:560px;top:372px">push repo tile → deploy</span>
  <span class="lbl-panah" style="left:416px;top:452px">git push</span><span class="lbl-panah" style="left:826px;top:452px">unduh data</span>
</div>`, null, 640, "Diagram");
adegan["tm-02-alur-rilis"] = () => mock("tm-02-alur-rilis.png", `${CSS_DG}<div class="dg" style="height:430px">
  <div class="judul">Alur rilis (setiap perubahan kode/data)</div>
  ${[["1. Ubah", "data js/*.js, kode, foto, teks", "biru"], ["2. Periksa", "node tools/versi-aset.mjs<br>node tools/periksa.mjs → AMAN", "biru"], ["3. Uji lokal", "server lokal + browser<br>HP 375 px · mendatar · laptop · ID & EN", "biru"], ["4. Commit & push main", "git commit · git push origin main<br>(= langsung tayang)", "oranye"], ["5. Cloudflare deploy", "otomatis ±1–3 menit<br>GitHub Actions ✓ / ✗", "hijau"], ["6. Verifikasi live", "versi.json live = lokal<br>buka situs, cek konsol", "hijau"]]
    .map(([j, isi, c], i) => kotak(24 + i * 228, 80, 200, 120, c, j, isi)).join("")}
  ${kotak(252, 260, 656, 120, "oranye", "Bila tile/ilustrasi berubah (sisipkan di antara langkah 2 dan 4)", "gen-ilustrasi / gen-sawarna → render-tiles → bash tools/salin-tile.sh → git push di repo tile yang berubah → tunggu deploy tile → naikkan versi tile (?v= / VERSI) → node tools/cek-tile.mjs harus AMAN")}
  ${kotak(940, 260, 420, 120, "abu", "Bila JPG unduhan perlu diperbarui", "node tools/gen-peta-gambar.mjs [nama…] → naikkan VERSI di js/unduh-peta.js → periksa gambar ID & EN")}
  <svg>${SVGDEF}${[0, 1, 2, 3, 4].map((i) => panah(`M${224 + i * 228} 140 L${248 + i * 228} 140`)).join("")}${panah("M580 260 L580 206", "#DF9232", true)}${panah("M1150 260 L1150 206", "#8A9AAD", true)}</svg>
</div>`, null, 450, "Diagram");
adegan["tm-03-alur-gambar"] = () => mock("tm-03-alur-gambar.png", `${CSS_DG}<div class="dg" style="height:470px">
  <div class="judul">Alur pembuatan gambar peta</div>
  ${kotak(24, 80, 250, 130, "abu", "Sumber", "OpenStreetMap · citra satelit (tutupan lahan) · KML survei Google Earth · koordinat Google Maps (titik saja)")}
  ${kotak(310, 80, 270, 130, "biru", "Penyiapan data (Python)", "siapkan-sawarna.py · siapkan-&lt;pantai&gt;.py · tutupan-lahan.py · titik-survei.py · pulau-sawarna.py")}
  ${kotak(616, 80, 260, 130, "biru", "Data", "data/*.json · js/data*.js · js/posisi-survei*.js · js/rute.js")}
  ${kotak(912, 40, 450, 100, "oranye", "Ilustrasi SVG (Node)", "gen-sawarna.mjs → peta besar · gen-ilustrasi.mjs --peta &lt;id&gt; → peta pantai (8 arah) → assets/ilustrasi/ (tidak di-commit)")}
  ${kotak(912, 170, 450, 100, "oranye", "Tile WebP (Chrome headless)", "render-tiles.mjs [sawarna | --peta &lt;id&gt; &lt;arah&gt;] → assets/tiles/ (tidak di-commit) → salin-tile.sh → repo sawarna-tiles(-2,-3)")}
  ${kotak(912, 300, 450, 100, "hijau", "JPG unduhan (Chrome headless)", "gen-peta-gambar.mjs [sawarna kawasan-sawarna ciantir …] → assets/unduh/peta-*-{id,en}.jpg (di-commit)")}
  ${kotak(310, 300, 566, 100, "abu", "Pustaka gambar", "tools/ilustrasi/ (simbol tanah, sprite bangunan, pohon, orang) · tools/peta-gambar/ (QR) · js/ikon-wisata.js (ikon tiap wisata)")}
  <svg>${SVGDEF}${panah("M274 145 L302 145")}${panah("M580 145 L608 145")}${panah("M876 130 L904 92")}${panah("M876 150 L904 220")}${panah("M876 170 L904 340")}${panah("M1137 140 L1137 162", "#DF9232")}${panah("M876 350 L904 350", "#8A9AAD", true)}</svg>
</div>`, null, 490, "Diagram");
adegan["tm-04-periksa"] = () => mock("tm-04-periksa.png", `<div style="padding:20px 24px"><div style="background:#0d1117;color:#e6edf3;font:15px/1.55 Consolas,'Courier New',monospace;padding:18px 22px;border-radius:10px;white-space:pre"><span style="color:#8b949e">$ node tools/periksa.mjs</span>
${esc(fs.readFileSync(process.env.PERIKSA_TXT || path.join(AKAR, "docs/manual/.periksa.txt"), "utf8")).replace(/✓/g, '<span style="color:#3fb950">✓</span>').replace(/(AMAN:[^\n]*)/, '<b style="color:#3fb950">$1</b>')}</div></div>`, null, 520, "Keluaran asli");
adegan["tm-05-sheet-publikasi"] = () => mock("tm-05-sheet-publikasi.png", `<div style="display:flex;gap:28px;padding:24px;font-family:Arial,sans-serif;font-size:14px">
  <div class="kotak" style="width:420px;padding:18px;box-shadow:0 4px 16px rgba(0,0,0,.15)">
   <div id="menu-bagi" style="padding:8px 10px;background:#e8f0fe;border-radius:4px">File → Bagikan → <b>Publikasikan ke web</b></div>
   <div style="font-size:20px;margin:18px 0 10px">Publikasikan ke web</div>
   <div style="display:flex;gap:10px"><span id="pilih-lembar" class="kotak" style="padding:8px 12px">Lembar1 ▾</span><span id="pilih-format" class="kotak" style="padding:8px 12px">Nilai yang dipisahkan koma (.csv) ▾</span></div>
   <div id="tombol-pub" style="margin-top:16px;background:#1a73e8;color:#fff;border-radius:4px;padding:9px 18px;display:inline-block;font-weight:600">Publikasikan</div>
   <div style="margin-top:14px;color:#5f6368">☑ Publikasikan ulang secara otomatis jika ada perubahan</div></div>
  <div style="flex:1"><div style="font-size:16px;margin-bottom:8px">Setelah dipublikasikan:</div>
   <div id="tautan" class="kotak" style="padding:10px 12px;font-family:Consolas,monospace;font-size:13px;word-break:break-all">https://docs.google.com/spreadsheets/d/e/2PACX-…/pub?output=csv</div>
   <div style="margin-top:18px;font-size:16px;margin-bottom:8px">Tempel di js/info-sheet.js:</div>
   <div id="kode" style="background:#0d1117;color:#e6edf3;font:13px/1.5 Consolas,monospace;padding:12px;border-radius:8px">const ALAMAT_CSV = "https://docs.google.com/…/pub?output=csv";</div></div></div>`,
  `[[document.getElementById("menu-bagi"), "1"], [document.getElementById("pilih-format"), "2"], [document.getElementById("tombol-pub"), "3"], [document.getElementById("tautan"), "4"], [document.getElementById("kode"), "5"]]`, 330);

// ---------------------------------------------------------------- diagram & gambar Panduan Pengembang
adegan["pg-01-mulai"] = () => mock("pg-01-mulai.png", `${CSS_DG}<div class="dg" style="height:330px">
  <div class="judul">Dari nol sampai siap mengembangkan</div>
  ${[["1. Akun", "akun GitHub + 2FA<br>undangan organisasi digitaldesasawarna", "abu"], ["2. Pasang", "Git · Node.js 22+<br>Python 3 + Pillow · Chrome/Edge", "biru"], ["3. Atur Git", "user.name · user.email<br>login GitHub (sekali)", "biru"], ["4. Clone", "smart_guide + repo tile<br>bersebelahan", "biru"], ["5. Jalankan", "python -m http.server 5173<br>periksa.mjs → AMAN", "hijau"], ["6. Kembangkan", "cabang → commit → PR<br>→ main = tayang", "oranye"]]
    .map(([j, isi, c], i) => kotak(24 + i * 228, 80, 200, 130, c, j, isi)).join("")}
  ${kotak(24, 240, 1340, 60, "abu", "Waktu yang dibutuhkan", "±1 jam untuk langkah 1–5 (tanpa repo tile) · repo tile (±19.000 file) hanya perlu bila mengubah gambar peta")}
  <svg>${SVGDEF}${[0, 1, 2, 3, 4].map((i) => panah(`M${224 + i * 228} 145 L${248 + i * 228} 145`)).join("")}</svg>
</div>`, null, 370, "Diagram");
adegan["pg-02-folder"] = () => mock("pg-02-folder.png", `${CSS_DG}<div class="dg" style="height:400px">
  <div class="judul">Susunan folder di laptop = susunan repo di GitHub</div>
  ${kotak(24, 70, 300, 300, "abu", "📁 sawarna/", "folder induk bebas namanya<br><br>Repo tile <b>harus</b> bersebelahan dengan smart_guide: dipakai tools/salin-tile.sh &amp; tools/cek-tile.mjs")}
  ${kotak(400, 60, 440, 110, "oranye", "📁 smart_guide/ → sawarna-smart-guide", "kode, data, teks, foto, JPG unduhan · <b>kerja sehari-hari di sini</b><br>push main → sawarna-smart-guide.pages.dev")}
  ${kotak(400, 184, 440, 62, "biru", "📁 sawarna-tiles/", "tile peta besar, Ciantir, Tanjung Layar")}
  ${kotak(400, 254, 440, 62, "biru", "📁 sawarna-tiles-2/", "tile Legon Pari, Goa Langir")}
  ${kotak(400, 324, 440, 62, "biru", "📁 sawarna-tiles-3/", "tile Karang Bokor")}
  ${kotak(920, 60, 440, 314, "hijau", "Yang diubah → repo yang dipakai", "Teks antarmuka (js/i18n.js) → smart_guide<br>Info wisata (js/rute.js) → smart_guide<br>Titik layanan (js/data*.js) → smart_guide<br>Tampilan (css/) → smart_guide<br>Fitur (js/app.js, js/sawarna.js) → smart_guide<br><br>Gambar peta / ilustrasi → smart_guide (generator) <b>+</b> repo tile yang sesuai tools/repo-tile.json")}
  <svg>${SVGDEF}${panah("M324 115 L392 115")}${panah("M324 214 L392 214")}${panah("M324 280 L392 280")}${panah("M324 346 L392 346")}</svg>
</div>`, null, 440, "Diagram");
adegan["pg-03-alur-git"] = () => mock("pg-03-alur-git.png", `${CSS_DG}<div class="dg" style="height:400px">
  <div class="judul">Alur kerja Git: cabang sementara → main (= tayang)</div>
  <svg>${SVGDEF}<line x1="40" y1="110" x2="1340" y2="110" stroke="#2E8B57" stroke-width="6" stroke-linecap="round"/>
   <path d="M200 110 C 260 110, 260 220, 320 220 L 900 220 C 960 220, 960 110, 1020 110" stroke="#DF9232" stroke-width="6" fill="none"/>
   ${[[200, 110, "#2E8B57"], [1020, 110, "#2E8B57"], [420, 220, "#DF9232"], [580, 220, "#DF9232"], [740, 220, "#DF9232"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${c}" stroke-width="5"/>`).join("")}
   ${panah("M1200 118 L1200 272", "#2E8B57")}</svg>
  <span class="lbl-panah" style="left:40px;top:70px;font-weight:800;color:#2E8B57;font-size:15px">main</span>
  <span class="lbl-panah" style="left:330px;top:240px;font-weight:800;color:#C8771F;font-size:15px">perbaiki-teks-darurat</span>
  <span class="lbl-panah" style="left:130px;top:132px">git pull · git switch -c</span>
  <span class="lbl-panah" style="left:390px;top:180px">commit 1</span><span class="lbl-panah" style="left:550px;top:180px">commit 2</span><span class="lbl-panah" style="left:690px;top:180px">git push -u origin</span>
  <span class="lbl-panah" style="left:980px;top:70px">merge (Pull Request)</span>
  ${kotak(40, 290, 520, 90, "biru", "Sebelum setiap commit", "node tools/versi-aset.mjs → node tools/periksa.mjs → AMAN · uji 375 px, 800 px, 1280 px, ID &amp; EN")}
  ${kotak(1050, 280, 310, 100, "hijau", "Tayang otomatis", "Cloudflare Pages ±1–3 menit · GitHub Actions ✓")}
  ${kotak(600, 290, 410, 90, "oranye", "Jangan", "git push --force ke main · bekerja di atas tag arsip/* · commit rahasia / token")}
</div>`, null, 440, "Diagram");
adegan["pg-04-terminal"] = () => mock("pg-04-terminal.png", `<div style="padding:20px 24px"><div style="background:#0d1117;color:#e6edf3;font:16px/2.1 Consolas,'Courier New',monospace;padding:18px 22px;border-radius:10px;white-space:pre"><span style="color:#8b949e">PS C:\\sawarna&gt; git --version; node --version; python --version</span>
<span id="t-git">git version 2.53.0.windows.2</span>
<span id="t-node" style="display:inline-block;padding-right:64px;">v24.18.0</span>
<span id="t-py">Python 3.12.8</span>
<span style="color:#8b949e">PS C:\\sawarna&gt; git clone https://github.com/digitaldesasawarna/sawarna-smart-guide.git smart_guide</span>
<span id="t-clone" style="display:inline-block;padding-right:64px;">Cloning into 'smart_guide'... done.</span>
<span style="color:#8b949e">PS C:\\sawarna&gt; cd smart_guide; node tools/periksa.mjs</span>
1. Sintaks JavaScript
  <span style="color:#3fb950">✓</span> 44 berkas bebas galat sintaks
  …
<b id="t-aman" style="display:inline-block;padding-right:64px;color:#3fb950"">AMAN: siap dirilis (jalankan juga tools/cek-tile.mjs bila tile berubah).</b>
<span style="color:#8b949e">PS C:\\sawarna\\smart_guide&gt; python -m http.server 5173</span>
<span id="t-server" style="display:inline-block;padding-right:64px;">Serving HTTP on :: port 5173 (http://[::]:5173/) ...</span></div></div>`,
  `[[document.getElementById("t-node"), "1", "kanan"], [document.getElementById("t-clone"), "2", "kanan"], [document.getElementById("t-aman"), "3", "kanan"], [document.getElementById("t-server"), "4", "kanan"]]`, 560);
adegan["pg-05-pull-request"] = () => mock("pg-05-pull-request.png", `<div class="gh">
  <div class="gh-atas"><span class="gh-crumb"><b>digitaldesasawarna</b> / <b>sawarna-smart-guide</b></span></div>
  <div id="pr-banner" class="kotak" style="margin:18px 24px 0;padding:12px 16px;background:#fff8c5;border-color:#d4a72c;display:flex;align-items:center"><span><b>perbaiki-teks-darurat</b> had recent pushes 1 minute ago</span><span id="pr-tombol" class="btn btn-hijau" style="margin-left:auto">Compare &amp; pull request</span></div>
  <div style="padding:18px 24px 0;font-size:22px">fix: nomor Balawista di panel Darurat sesuai konfirmasi pengelola <span style="color:#59636e">#42</span></div>
  <div style="padding:6px 24px"><span style="background:#1f883d;color:#fff;border-radius:2em;padding:4px 12px;font-weight:600">⇅ Open</span> <span style="color:#59636e">ingin menggabungkan 1 commit ke <code>main</code> dari <code>perbaiki-teks-darurat</code></span></div>
  <div style="display:flex;gap:20px;padding:14px 24px 20px">
   <div style="flex:1"><div id="pr-files" class="kotak" style="padding:12px 16px">Files changed <b>2</b> · <span style="color:#1a7f37">+3</span> <span style="color:#d1242f">−2</span> · js/data.js, index.html</div>
    <div id="pr-cek" class="kotak" style="margin-top:12px;padding:12px 16px;display:flex;gap:10px"><span style="color:#1a7f37;font-weight:700">✓</span><span>All checks have passed · <b>Periksa peta / periksa</b> — berhasil</span></div>
    <div class="kotak" style="margin-top:12px;padding:14px 16px"><div style="margin-bottom:10px"><b>Review</b>: 1 approval dari rekan tim</div><span id="pr-merge" class="btn btn-hijau">Merge pull request ▾</span><span style="color:#59636e;margin-left:10px">→ main → tayang ±1–3 menit</span></div></div>
   <div style="width:280px"><div id="pr-review" class="kotak" style="padding:12px 16px"><b>Reviewers</b><div style="margin-top:6px;color:#59636e">rekan-tim ✓</div></div></div></div></div>`,
  `[[document.getElementById("pr-tombol"), "1", "kanan"], [document.getElementById("pr-files"), "2"], [document.getElementById("pr-cek"), "3"], [document.getElementById("pr-review"), "4", "kanan"], [document.getElementById("pr-merge"), "5"]]`, 440);

// ---------------------------------------------------------------- jalankan
try {
  for (const [nama, fn] of Object.entries(adegan)) {
    if (PILIH.length && !PILIH.includes(nama)) continue;
    try { await fn(); } catch (e) { console.error(`  ✗ ${nama}: ${e.message}`); }
  }
} finally { await tutupTab().catch(() => {}); chrome.tutup(); srv.tutup(); }
