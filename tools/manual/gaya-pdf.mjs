// Komponen & gaya halaman PDF manual bertema Sawarna (format tegak 1080×1920 px, satu topik per halaman).
// Dipakai tools/manual/buat-pdf.mjs. Warna dari brand/tokens.css: Biru Ombak #4677B4, Oranye Senja #DF9232, pasir, laut.
import path from "node:path";
import { pathToFileURL } from "node:url";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// teks sebaris: **tebal**, `kode`, ==sorot== (aman: di-escape dulu)
export const tx = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>").replace(/==(.+?)==/g, '<mark>$1</mark>');

export function css(akar) {
  const u = (p) => pathToFileURL(path.join(akar, p)).href;
  return `
@font-face { font-family: "Tangan"; src: local("Ink Free"), url("file:///C:/Windows/Fonts/Inkfree.ttf"); }
@page { size: 1080px 1920px; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: "Plus Jakarta Sans", sans-serif; color: #12324F; }
.hal { width: 1080px; height: 1920px; position: relative; overflow: hidden; page-break-after: always; break-after: page;
  background: radial-gradient(900px 700px at 105% -5%, rgba(126,196,232,.55), transparent 70%),
    radial-gradient(800px 800px at -10% 108%, rgba(244,184,112,.45), transparent 70%),
    radial-gradient(600px 500px at 110% 75%, rgba(126,196,232,.28), transparent 70%), #FBF6EC; }
.hal.laut { background: radial-gradient(900px 900px at 50% -10%, rgba(126,196,232,.75), transparent 70%),
    radial-gradient(900px 700px at 50% 112%, rgba(244,184,112,.6), transparent 70%), #F6F1E4; }
.kontur { position: absolute; inset: 0; opacity: .5; pointer-events: none; }
.isi { position: absolute; left: 64px; right: 64px; top: 80px; bottom: 140px; display: flex; flex-direction: column; gap: 26px; }
.kepala { display: flex; align-items: center; gap: 16px; }
.bab { display: inline-flex; align-items: center; gap: 10px; background: #4677B4; color: #fff; font-weight: 800; font-size: 26px;
  padding: 8px 18px 8px 14px; border-radius: 14px 30px 30px 14px; letter-spacing: .02em; }
.bab svg { width: 26px; height: 26px; }
.kicker { font-family: "Tangan", cursive; color: #D9791F; font-size: 38px; transform: rotate(-2deg); }
h1 { font-size: 88px; line-height: 1.02; font-weight: 800; letter-spacing: -0.025em; color: #12324F; }
h1 .ombak { display: block; width: 210px; height: 22px; margin-top: 14px; }
.sub { font-size: 33px; line-height: 1.38; color: #4A6683; font-weight: 600; }
h2 { font-size: 40px; font-weight: 800; color: #12324F; margin-top: 4px; }
.kartu { background: #fff; border-radius: 30px; padding: 30px 34px; box-shadow: 0 10px 30px rgba(18,50,79,.10), 0 1px 0 rgba(18,50,79,.05); border: 2px solid #E7EEF4; }
.kartu .label { font-family: "Tangan", cursive; font-size: 34px; color: #2A8C83; margin-bottom: 12px; }
.kartu .label.oranye { color: #D9791F; }
.langkah { list-style: none; display: flex; flex-direction: column; gap: 14px; }
.langkah li { display: flex; gap: 20px; align-items: flex-start; font-size: 29px; line-height: 1.35; }
.langkah li + li { border-top: 2px dashed #E7EEF4; padding-top: 14px; }
.no { flex: none; width: 50px; height: 50px; border-radius: 50%; background: #DF9232; color: #fff; font-weight: 800; font-size: 25px;
  display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 5px #FCE7CF; }
.langkah b, .cek b { color: #12324F; }
.langkah small, .cek small { display: block; font-size: 24px; color: #5B7590; font-weight: 500; margin-top: 4px; }
.cek { list-style: none; display: flex; flex-direction: column; gap: 14px; }
.cek li { display: flex; gap: 18px; align-items: flex-start; font-size: 29px; line-height: 1.35; font-weight: 600; }
.ikon-cek { flex: none; width: 42px; height: 42px; border-radius: 12px; background: #2E9E6B; display: flex; align-items: center; justify-content: center; margin-top: 1px; }
.ikon-cek.awas { background: #E2573A; border-radius: 50%; }
.ikon-cek.kosong { background: #fff; border: 3px solid #8FB3D6; }
.ikon-cek svg { width: 26px; height: 26px; }
.tag-baris { display: flex; flex-wrap: wrap; gap: 14px; }
.tag { display: inline-flex; align-items: center; gap: 10px; font-size: 27px; font-weight: 700; color: #12324F; background: #fff;
  border: 3px solid #4677B4; border-radius: 16px; padding: 8px 16px; box-shadow: 4px 4px 0 #4677B4; }
.tag .kotak { width: 26px; height: 26px; border-radius: 7px; background: #DF9232; display: inline-flex; align-items: center; justify-content: center; }
.tag .kotak svg { width: 17px; height: 17px; }
.penting { background: #12324F; color: #EAF3FA; border-radius: 30px; padding: 30px 36px; font-size: 29px; line-height: 1.42; font-weight: 600; display: flex; gap: 20px; }
.penting svg { flex: none; width: 44px; height: 44px; }
.penting b { color: #FFD08A; }
.tips { display: flex; gap: 18px; align-items: flex-start; font-size: 28px; line-height: 1.4; font-weight: 700; color: #2F5E9A; }
.tips .lencana { flex: none; font-family: "Tangan", cursive; font-weight: 400; font-size: 30px; color: #12324F; background: #FFD98A;
  border: 3px solid #12324F; border-radius: 12px; padding: 0 14px; transform: rotate(-4deg); }
.awas-kotak { background: #FFF1E8; border: 3px solid #F2B79A; border-radius: 26px; padding: 24px 30px; font-size: 27px; line-height: 1.42; }
.awas-kotak .pita { display: inline-block; background: #E2573A; color: #fff; font-weight: 800; font-size: 21px; letter-spacing: .05em; padding: 4px 12px; border-radius: 8px; margin-bottom: 10px; }
code { font-family: Consolas, "Courier New", monospace; font-size: .88em; background: #EAF2FA; color: #1F4F86; padding: 1px 8px; border-radius: 8px; }
mark { background: #FFE2A8; color: #12324F; padding: 0 6px; border-radius: 6px; }
.blok-kode { background: #0F2236; color: #DCEAF7; border-radius: 24px; padding: 24px 28px; font: 24px/1.55 Consolas, "Courier New", monospace; white-space: pre-wrap; word-break: break-word; }
.blok-kode .kom { color: #8BA7C2; }
table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 25px; line-height: 1.35; }
th { text-align: left; font-size: 22px; letter-spacing: .04em; text-transform: uppercase; color: #5B7590; padding: 0 14px 12px; }
td { padding: 14px; border-top: 2px solid #EEF3F7; vertical-align: top; }
td:first-child { font-weight: 700; color: #12324F; }
.gambar { border-radius: 26px; overflow: hidden; border: 2px solid #E7EEF4; box-shadow: 0 10px 30px rgba(18,50,79,.12); background: #fff; }
.gambar img { display: block; width: 100%; }
.ket-gambar { font-size: 22px; color: #6B8299; text-align: center; margin-top: -8px; }
.hp { flex: none; width: 400px; border-radius: 52px; padding: 14px; background: #12324F; box-shadow: 0 18px 40px rgba(18,50,79,.25); }
.hp img { display: block; width: 100%; border-radius: 40px; }
.dua { display: flex; gap: 34px; align-items: flex-start; }
.dua > .kanan { flex: 1; display: flex; flex-direction: column; gap: 18px; }
.legenda { list-style: none; display: flex; flex-direction: column; gap: 12px; }
.legenda li { display: flex; gap: 14px; font-size: 25px; line-height: 1.3; }
.legenda .no { width: 40px; height: 40px; font-size: 21px; background: #E2573A; box-shadow: 0 0 0 4px #fff, 0 2px 6px rgba(0,0,0,.2); }
.legenda b { display: block; color: #12324F; }
.legenda span { color: #4A6683; }
.daftar-isi { display: flex; flex-direction: column; }
.daftar-isi .baris { display: flex; align-items: center; gap: 22px; padding: 20px 0; border-top: 2px dashed #E7EEF4; }
.daftar-isi .baris:first-child { border-top: 0; }
.daftar-isi .bab-kecil { flex: none; width: 66px; height: 66px; border-radius: 18px; background: #4677B4; color: #fff; font-weight: 800; font-size: 26px; display: flex; align-items: center; justify-content: center; }
.daftar-isi b { font-size: 31px; display: block; }
.daftar-isi small { font-size: 23px; color: #5B7590; }
.daftar-isi .hl { margin-left: auto; font-weight: 800; color: #D9791F; font-size: 24px; white-space: nowrap; }
.kaki { position: absolute; left: 76px; right: 76px; bottom: 60px; display: flex; align-items: center; gap: 16px; font-size: 23px; color: #5B7590; font-weight: 600; }
.kaki svg { width: 54px; height: 16px; }
.kaki .nomor { margin-left: auto; font-weight: 800; color: #12324F; }
/* sampul */
.sampul .isi { align-items: center; text-align: center; top: 120px; gap: 34px; }
.logo-atas { height: 150px; }
.pita-atas { display: inline-flex; align-items: center; gap: 12px; background: #12324F; color: #fff; font-weight: 800; font-size: 30px; padding: 12px 28px; border-radius: 40px; }
.pita-atas .tangan { font-family: "Tangan", cursive; color: #FFD08A; font-weight: 400; font-size: 32px; }
.sampul .tangan-besar { font-family: "Tangan", cursive; font-size: 70px; color: #D9791F; transform: rotate(-3deg); margin-bottom: -26px; }
.kata-besar { font-size: 230px; font-weight: 800; line-height: .95; letter-spacing: -0.02em; color: #fff;
  -webkit-text-stroke: 10px #12324F; paint-order: stroke fill; text-shadow: 14px 14px 0 #DF9232, 14px 14px 0 #DF9232; }
.kata-besar.sedang { font-size: 175px; }
.baris-judul { display: flex; gap: 18px; align-items: center; justify-content: center; flex-wrap: wrap; }
.blok-judul { background: #4677B4; color: #fff; font-weight: 800; font-size: 54px; padding: 12px 30px; border-radius: 18px; box-shadow: 8px 8px 0 #12324F; }
.blok-tangan { font-family: "Tangan", cursive; font-size: 46px; color: #12324F; background: #FFD98A; border: 4px solid #12324F; padding: 6px 24px; border-radius: 18px; transform: rotate(-3deg); box-shadow: 6px 6px 0 #DF9232; }
.pil-baris { display: flex; gap: 18px; justify-content: center; }
.pil { display: inline-flex; align-items: center; gap: 12px; background: #fff; border-radius: 40px; padding: 12px 26px 12px 12px; font-size: 32px; font-weight: 800; box-shadow: 0 8px 20px rgba(18,50,79,.15); }
.pil .no { width: 48px; height: 48px; box-shadow: none; background: #4677B4; }
.sampul .sub { font-size: 36px; max-width: 860px; }
.sampul .kartu { zoom: 1.24; text-align: left; max-width: 760px; }
.logo-bawah { display: flex; gap: 26px; align-items: center; justify-content: center; margin-top: auto; }
.logo-bawah img { height: 120px; }
.logo-bawah div { text-align: left; font-size: 25px; font-weight: 700; color: #12324F; line-height: 1.35; }
`;
}

// ---------------------------------------------------------------- SVG kecil
export const SVG = {
  ombak: (w = 210, warna = "#DF9232") => `<svg class="ombak" viewBox="0 0 210 22" width="${w}"><path d="M2 12c17 0 17-9 34-9s17 9 34 9 17-9 34-9 17 9 34 9 17-9 34-9 17 9 34 9" fill="none" stroke="${warna}" stroke-width="6" stroke-linecap="round"/></svg>`,
  cek: `<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  seru: `<svg viewBox="0 0 24 24"><path d="M12 5v9" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="12" cy="19" r="2" fill="#fff"/></svg>`,
  kompas: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="#FFD08A"/></svg>`,
  mercusuar: `<svg viewBox="0 0 24 24" fill="none" stroke="#FFD08A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 22l1.5-14h3L15 22z"/><path d="M8 8h8M10 4h4v4h-4z"/><path d="M3 5l4 1.5M21 5l-4 1.5"/><path d="M6 22h12"/></svg>`,
  kontur: `<svg class="kontur" viewBox="0 0 1080 1920" preserveAspectRatio="none">${Array.from({ length: 9 }, (_, i) => {
    const y = 160 + i * 210, a = 36 + (i % 3) * 12;
    return `<path d="M-20 ${y} C 200 ${y - a}, 380 ${y + a}, 560 ${y} S 900 ${y - a}, 1100 ${y + 10}" fill="none" stroke="#9CC3DE" stroke-width="2" stroke-dasharray="${i % 2 ? "0" : "10 10"}"/>`;
  }).join("")}</svg>`,
};

// ---------------------------------------------------------------- komponen
export const kartu = (isi, label, cls = "") => `<div class="kartu ${cls}">${label ? `<div class="label ${label.startsWith("!") ? "oranye" : ""}">${esc(label.replace(/^!/, ""))}</div>` : ""}${isi}</div>`;
export const langkah = (arr) => `<ol class="langkah">${arr.map((l, i) => { const [a, b] = Array.isArray(l) ? l : [l]; return `<li><span class="no">${i + 1}</span><div>${tx(a)}${b ? `<small>${tx(b)}</small>` : ""}</div></li>`; }).join("")}</ol>`;
export const cek = (arr, jenis = "") => `<ul class="cek">${arr.map((l) => { const [a, b] = Array.isArray(l) ? l : [l]; return `<li><span class="ikon-cek ${jenis}">${jenis === "awas" ? SVG.seru : jenis === "kosong" ? "" : SVG.cek}</span><div>${tx(a)}${b ? `<small>${tx(b)}</small>` : ""}</div></li>`; }).join("")}</ul>`;
export const tags = (arr) => `<div class="tag-baris">${arr.map((t) => `<span class="tag"><span class="kotak">${SVG.cek}</span>${tx(t)}</span>`).join("")}</div>`;
export const penting = (s, ikon = SVG.mercusuar) => `<div class="penting">${ikon}<div>${tx(s)}</div></div>`;
export const tips = (s) => `<div class="tips"><span class="lencana">tips</span><div>${tx(s)}</div></div>`;
export const awas = (pita, s) => `<div class="awas-kotak"><span class="pita">${esc(pita)}</span><div>${tx(s)}</div></div>`;
export const kode = (s) => `<div class="blok-kode">${esc(s).replace(/(#[^\n]*)/g, '<span class="kom">$1</span>')}</div>`;
export const tabel = (kepala, baris) => kartu(`<table><thead><tr>${kepala.map((k) => `<th>${esc(k)}</th>`).join("")}</tr></thead><tbody>${baris.map((r) => `<tr>${r.map((c) => `<td>${tx(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
export const h2 = (s) => `<h2>${tx(s)}</h2>`;
export function gambar(src, ket) { return `<div class="gambar"><img src="${src}"></div>${ket ? `<div class="ket-gambar">${tx(ket)}</div>` : ""}`; }
export function hpLegenda(src, butir, tambahan = "") {
  return `<div class="dua"><div class="hp"><img src="${src}"></div><div class="kanan"><ul class="legenda">${butir.map(([j, k], i) => `<li><span class="no">${i + 1}</span><div><b>${tx(j)}</b><span>${tx(k)}</span></div></li>`).join("")}</ul>${tambahan}</div></div>`;
}
