// Templat Google Sheets "Info wisata" dari data bawaan js/rute.js (+ baris UMKM js/data.js untuk kolom WhatsApp)
// → docs/manual/templat-info-wisata.csv
// Impor ke Google Sheets (File → Impor → Unggah → Ganti spreadsheet). Judul kolom harus sama dengan js/info-sheet.js.
// Pakai: node tools/templat-sheet.mjs
import fs from "node:fs";
const window = {};
new Function("window", fs.readFileSync("js/rute.js", "utf8") + fs.readFileSync("js/data.js", "utf8"))(window);
const R = window.RUTE;
const KOLOM = [["deskripsi", "Deskripsi"], ["tiket", "Tiket"], ["parkir", "Parkir"], ["waktu", "Waktu terbaik / jam buka"], ["akses", "Akses"], ["keamanan", "Keamanan"], ["sinyal", "Sinyal"]];
const judul = ["id", "Nama tempat (jangan diubah)", ...KOLOM.flatMap(([, j]) => [j, `${j} (EN)`]), "Diperbarui (tgl-bln-thn)", "Foto (tautan Drive)", "Foto oleh", "WhatsApp", "Lokasi (Google Maps)"];
const [y, m, d] = R.diperbarui.split("-");
const baris = [...R.tujuan, ...(R.penting || [])].map((w) => [w.id, w.nama, ...KOLOM.flatMap(([k]) => [w[k] || "", w[k + "_en"] || ""]), `${d}-${m}-${y}`, "", "", w.whatsapp || "", ""]);
// UMKM di peta detail Ciantir (warung, toko, sewa, penginapan): hanya kolom WhatsApp yang dibaca peta (js/info-sheet.js);
// nama + jenis + tautan lokasi membantu pengelola mengenali warung yang namanya sama
const P = window.PETA, KAT_UMKM = ["kuliner", "sewa", "penginapan"];
const umkm = P.titik.filter((tt) => KAT_UMKM.includes(tt.kategori)).sort((a, b) => KAT_UMKM.indexOf(a.kategori) - KAT_UMKM.indexOf(b.kategori) || a.nama.localeCompare(b.nama, "id"));
for (const tt of umkm) baris.push([tt.id, `${tt.nama} (${P.kategori[tt.kategori].label}, Pantai Ciantir)`, ...KOLOM.flatMap(() => ["", ""]), "", "", "", tt.whatsapp || "", `https://maps.google.com/?q=${tt.lat},${tt.lng}`]);
const sel = (s) => (/[",\n\r]/.test(s) ? `"${String(s).replace(/"/g, '""')}"` : String(s));
fs.writeFileSync("docs/manual/templat-info-wisata.csv", [judul, ...baris].map((r) => r.map(sel).join(",")).join("\r\n") + "\r\n");
console.log(`docs/manual/templat-info-wisata.csv: ${baris.length} baris, ${judul.length} kolom`);
