// Daftar cek isi peta untuk Pokdarwis/pengelola → docs/manual/DAFTAR-CEK-POKDARWIS.md (siap cetak).
// Dibuat dari data yang tampil di peta (js/rute.js, js/data.js), jadi selalu sesuai isi terbaru.
// Pakai: node tools/daftar-cek.mjs
import fs from "node:fs";
const window = {};
for (const f of ["js/data.js", "js/rute.js"]) new Function("window", fs.readFileSync(f, "utf8"))(window);
const R = window.RUTE, P = window.PETA;
const KOLOM = [["deskripsi", "Deskripsi"], ["tiket", "Tiket"], ["parkir", "Parkir"], ["waktu", "Waktu terbaik / jam buka"], ["akses", "Akses / jalan ke lokasi"], ["keamanan", "Keamanan"], ["sinyal", "Sinyal HP"]];
const RAGU = /±|belum diketahui|perkiraan|kira-kira|sekitar/i;
const sel = (s) => String(s).replace(/\|/g, "/").replace(/\n/g, " ");
const tglId = (iso) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
const out = [];
out.push(`# Daftar Cek Isi Peta untuk Pokdarwis

> Dibuat otomatis dari isi peta pada ${tglId(R.diperbarui)} (\`node tools/daftar-cek.mjs\`). Cetak, periksa bersama Pokdarwis/pengelola, lalu kembalikan ke tim.

**Cara memakai**
1. Baca setiap baris. Bila benar, centang **☐ Benar**. Bila salah atau kurang, tulis yang benar di kolom **Koreksi**.
2. Baris bertanda **⚠** berisi angka perkiraan atau info yang belum pasti — mohon dipastikan.
3. Baris bertanda **➕** masih kosong di peta — mohon diisi bila ada infonya (boleh dikosongkan bila memang tidak ada).
4. Kolom Deskripsi, Tiket, Parkir, Waktu, Akses, Keamanan, dan Sinyal bisa langsung diperbaiki pengelola di **Google Sheets "Info Wisata Sawarna"** (User Manual bab 4). Sisanya (nama, lokasi di peta, nomor darurat, info angkutan) diserahkan ke tim teknis.
5. Versi bahasa Inggris tidak perlu diperiksa Pokdarwis; tim menerjemahkan dari versi Indonesia yang sudah benar.

---

## A. Nomor darurat (PALING PENTING)

| Nama | Nomor di peta | ☐ Benar | Koreksi / nomor yang benar |
|---|---|---|---|
${P.keselamatan.nomor.map((n) => `| ${n.contoh || !n.nomor ? "➕ " : ""}${sel(n.nama)} | ${n.nomor || "**(belum ada — mohon diisi)**"} | ☐ | |`).join("\n")}

---

## B. Tempat wisata (${R.tujuan.length}) & titik penting
`);
for (const w of [...R.tujuan, ...(R.penting || [])]) {
  out.push(`### ${sel(w.nama)}\n\n| Bagian | Isi di peta | ☐ Benar | Koreksi |\n|---|---|---|---|`);
  out.push(`| Lokasi di peta | ${w.lokasi ? `${w.lokasi[0]}, ${w.lokasi[1]} — cek titiknya di peta (sudah tepat di lokasi?)` : "➕ belum ada titik"} | ☐ | |`);
  for (const [k, j] of KOLOM) {
    const v = w[k];
    if (!v) out.push(`| ➕ ${j} | **(kosong — mohon diisi bila ada)** | ☐ | |`);
    else out.push(`| ${RAGU.test(v) ? "⚠ " : ""}${j} | ${sel(v)} | ☐ | |`);
  }
  if (w.deskripsi) out.push(`| Foto di kartu | sudah ada — boleh dipakai? siapa pemilik/pemotretnya? | ☐ | |`);
  out.push("");
}
out.push(`---

## C. Cara ke Sawarna (angkutan dari kota asal)

Tarif & waktu tempuh berikut perkiraan. Mohon dicek terutama tarif ojek, elf, dan jadwal bus.

| Dari | Pilihan | Langkah (ringkas) | ☐ Benar | Koreksi |
|---|---|---|---|---|
${R.asal.flatMap((a) => [
    a.pribadi ? `| ${sel(a.nama)} | Kendaraan pribadi | ${sel(a.pribadi.rute)} (${sel(a.pribadi.waktu || "")}) | ☐ | |` : null,
    ...(a.umum || []).map((u) => `| ${sel(a.nama)} | ${sel(u.judul)} | ${u.langkah.map((l) => sel(Array.isArray(l) ? l[0] : l)).join(" → ")} | ☐ | |`),
  ].filter(Boolean)).join("\n")}

---

## D. Pertanyaan terbuka untuk Pokdarwis

1. Nomor telepon **Puskesmas terdekat** (bagian A); pastikan juga nomor Pos Balawista Ciantir benar.
2. Tarif **roda empat medium** (Rp50.000/malam): kendaraan apa saja yang termasuk (minibus, elf, …)?
3. **Tarif ojek** dari parkir/Pintu Masuk ke Tanjung Layar.
4. Tempat wisata yang **tiket/parkirnya masih kosong** (bagian B, tanda ➕): memang gratis, atau belum diketahui?
5. Foto wisata: siapa pemilik foto, dan apakah boleh dipakai di peta (izin tertulis/lisan)?
6. Titik warung, homestay, toilet, dan parkir di peta pantai: ada usaha yang sudah tutup, pindah, atau belum tercantum? Nomor WhatsApp usaha hanya dicantumkan **dengan izin pemiliknya**.
7. Siapa yang akan memegang **Google Sheets "Info Wisata Sawarna"** dan memperbarui isinya?

| Diperiksa oleh | Jabatan | Tanggal | Tanda tangan |
|---|---|---|---|
| | | | |
`);
fs.writeFileSync("docs/manual/DAFTAR-CEK-POKDARWIS.md", out.join("\n"));
console.log("docs/manual/DAFTAR-CEK-POKDARWIS.md");
