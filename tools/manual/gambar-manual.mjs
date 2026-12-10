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
  await jalankan(`__tandai([[document.querySelector(".bahasa"), "1"], [document.getElementById("btn-unduh"), "2", "kanan"], [${ELWISATA("Pantai Ciantir")}, "3"],
    [document.getElementById("btn-aman"), "4"], [[document.getElementById("btn-plus"), document.getElementById("btn-minus")], "5", "kanan"],
    [document.getElementById("btn-rute"), "6"], [document.getElementById("daftar-wisata"), "7"]])`);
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
async function mock(nama, isi, tanda, tinggi) {
  const f = path.join(fs.mkdtempSync(path.join(AKAR, "docs/manual/.tmp-")), "m.html");
  fs.writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${pathToFileURL(path.join(AKAR, "vendor/font/plus-jakarta-sans.css")).href}"><style>${CSS_MOCK}</style></head><body><div id="kanvas" style="position:relative">${isi}<span class="lbl">Ilustrasi</span></div></body></html>`);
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

// ---------------------------------------------------------------- jalankan
try {
  for (const [nama, fn] of Object.entries(adegan)) {
    if (PILIH.length && !PILIH.includes(nama)) continue;
    try { await fn(); } catch (e) { console.error(`  ✗ ${nama}: ${e.message}`); }
  }
} finally { await tutupTab().catch(() => {}); chrome.tutup(); srv.tutup(); }
