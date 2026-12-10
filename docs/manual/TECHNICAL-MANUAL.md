# Technical Manual — Peta Desa Wisata Sawarna

> **Status: KERANGKA.** Isi tiap bab ditulis kemudian. Catatan miring (_…_) = apa yang akan diisi & sumbernya.
> **Pembaca:** relawan teknis, tim KKN berikutnya, atau mahasiswa IT yang meneruskan pemeliharaan.
> **Prinsip:** resep per pekerjaan (urutan perintah yang sudah teruji), setiap resep diakhiri "cara memastikan berhasil".
> **Bentuk:** Markdown di repo (ikut berubah bersama kode). README.md dirangkum ke sini dan diselaraskan (beberapa bagiannya sudah usang: jumlah repo tile, tanggal KKN).

---

## 1. Gambaran sistem
- 1.1 Tujuan & lingkup produk _(ringkasan docs/PRD.md)_
- 1.2 Diagram arsitektur: repo situs (statis, tanpa build) + 3 repo tile → 4 proyek Cloudflare Pages; halaman memuat tile langsung dari situs tile _(README "Hosting", tools/repo-tile.json, js/tile-dasar.js)_
- 1.3 Cabang & alur rilis: cabang kerja `eksperimen-1-legonpari` → gabung ke `main` → tayang
- 1.4 Cache & versi: `versi.json`, tanda `?v=` skrip/CSS (`versi-aset.mjs`), versi tile (`VERSI` di js/sawarna.js, `?v=` di js/data*.js), versi foto (`VERSI_FOTO`), versi unduhan (`VERSI` di js/unduh-peta.js), js/perbarui-versi.js
- 1.5 Pustaka & layanan luar: Leaflet (cdnjs), Plus Jakarta Sans (Google Fonts), OpenStreetMap (ODbL), Google Maps (hanya tautan petunjuk arah), Google Sheets (info wisata)
- 1.6 Berkas pendukung situs: manifest.webmanifest (pasang sebagai aplikasi), meta og:* + assets/og-sawarna.jpg (pratinjau tautan, alamat lengkap — ganti bila domain berubah), _headers (header keamanan Cloudflare Pages)

## 2. Struktur repo
- 2.1 Peta folder: `index.html`, `css/`, `js/`, `data/`, `assets/{foto,ilustrasi,tiles,unduh}`, `tools/`, `brand/`, `docs/`
- 2.2 Berkas data inti & isinya _(tabel: js/data.js (Ciantir), js/data-*.js per pantai, js/rute.js (`tujuan`, `penting`, angkutan), js/i18n.js, js/ikon-wisata.js, js/foto-titik.js, js/posisi-survei*.js, js/iso*.js hasil generator)_
- 2.3 Berkas yang **dibuat generator** — jangan diedit tangan
- 2.4 Modul antarmuka: app.js, sawarna.js, popup.js, hp.js, unduh-peta.js, pilih-peta.js
- 2.5 Dokumen acuan: docs/PRD.md, docs/DESIGN.md, docs/EMBED*.md, CLAUDE.md, `.claude/skills/`

## 3. Menyiapkan lingkungan kerja
- 3.1 Perangkat lunak: Git, Node.js, Python 3 (+ paket yang dipakai tools/*.py), Chrome/Edge (render headless)
- 3.2 Clone 4 repo bersebelahan (`smart_guide`, `sawarna-tiles`, `sawarna-tiles-2`, `sawarna-tiles-3`)
- 3.3 Menjalankan lokal (`python -m http.server`), parameter `?tilelokal`, `?peta=…`
- 3.4 Akses push ke organisasi GitHub

## 4. Resep: perubahan data & teks
- 4.1 Ubah info wisata / angkutan di js/rute.js (+ `diperbarui`, aturan sumber)
- 4.2 Ubah teks antarmuka ID/EN di js/i18n.js
- 4.3 Ganti foto wisata / foto titik (+ `VERSI_FOTO`, tools/foto-titik.py)
- 4.4 Tambah/ubah titik layanan di peta detail (warung, toilet, parkir) & data survei Google Earth (`titik-survei.py`, `siapkan-<pantai>.py`)
- 4.5 Selalu: `node tools/versi-aset.mjs` sebelum commit

## 4A. Info wisata dari Google Sheets
- 4A.1 Cara kerja js/info-sheet.js: CSV publikasi Sheet → menimpa kolom teks `RUTE.tujuan`/`RUTE.penting` (deskripsi, tiket, parkir, waktu, akses, keamanan, sinyal + `_en`); js/rute.js = data bawaan/cadangan
- 4A.2 Pengaman: batas waktu 6 detik, CSV tanpa kolom `id` ditolak, id/kolom tak dikenal diabaikan, sel kosong = bawaan, `-` = sembunyikan, potong 600 huruf, cache localStorage `sw-info-sheet`, teks di-escape saat tampil
- 4A.3 Membuat Sheet dari templat: `node tools/templat-sheet.mjs` → docs/manual/templat-info-wisata.csv → impor ke Google Sheets akun desa → kunci kolom id & nama (Data → Lindungi rentang) → Publikasikan ke web (CSV) → isi `ALAMAT_CSV` di js/info-sheet.js → versi-aset → rilis
- 4A.4 Menguji lokal: `?infocsv=/jalur/berkas.csv` (hanya berlaku di localhost); `window.INFO_SHEET` menunjukkan status ("sheet" / "bawaan" + alasan)
- 4A.5 Menambah kolom baru ke Sheet (KOLOM di js/info-sheet.js & tools/templat-sheet.mjs harus sama)
- 4A.6 Menyelaraskan data bawaan dengan Sheet secara berkala (salin isi Sheet ke js/rute.js) & membuat ulang JPG unduhan; rencana otomatisasi di bab 12

## 5. Resep: menambah titik wisata baru
- 5.1 Entri `tujuan` di js/rute.js (id, nama/nama_en, lokasi, jenis, deskripsi, tiket, akses, waktu)
- 5.2 Ikon khas di js/ikon-wisata.js & foto di assets/foto/wisata/
- 5.3 Titik penting non-wisata (pola `penting`, contoh Kantor Desa)
- 5.4 Poin ringkas untuk JPG peta kawasan (`POIN_KW` di tools/gen-peta-gambar.mjs — generator berhenti bila belum diisi)
- 5.5 Render ulang peta besar & JPG (bab 6–7)

## 6. Resep: ilustrasi & tile
- 6.1 Peta besar: `siapkan-sawarna.py` → `gen-sawarna.mjs` → `render-tiles.mjs sawarna` → naikkan `VERSI`
- 6.2 Peta detail per pantai: `siapkan-<pantai>.py` → `gen-ilustrasi.mjs --peta <id>` → `render-tiles.mjs --peta <id> <arah>`
- 6.3 Menerbitkan tile: `bash tools/salin-tile.sh` → push repo tile yang berubah → tunggu Cloudflare
- 6.4 **Wajib** `node tools/cek-tile.mjs` = "AMAN" sebelum gabung ke `main`
- 6.5 Batas 20.000 file per proyek Pages & menambah repo tile baru (tools/repo-tile.json, js/tile-dasar.js)
- 6.6 Pustaka gambar: tools/ilustrasi/ (simbol & sprite), sumber data OSM & tutupan lahan

## 7. Resep: peta unduhan (JPG)
- 7.1 `node tools/gen-peta-gambar.mjs [sawarna kawasan-sawarna <pantai> …]` → assets/unduh/
- 7.2 Penataan label otomatis peta kawasan (kandidat + simulated annealing) & cara menyetel bila label bertumpuk
- 7.3 Naikkan `VERSI` di js/unduh-peta.js
- 7.4 Pemeriksaan visual ID & EN sebelum rilis

## 8. Rilis ke situs tayang
- 8.1 Daftar periksa sebelum rilis: `node tools/periksa.mjs` (juga otomatis di GitHub Actions, .github/workflows/periksa.yml), versi-aset, cek-tile, cek tampilan 375 px / HP mendatar / 800 px / 1280 px, ID & EN
- 8.2 Langkah: push cabang → gabung ke `main` (worktree sementara) → versi-aset → push `main`
- 8.3 Memastikan tayang: bandingkan `versi.json` live dengan lokal, cek berkas yang berubah
- 8.4 Membatalkan rilis (revert di `main`)

## 9. Aturan yang wajib dijaga
- 9.1 Dua bahasa (ID & EN) untuk setiap teks; mobile-first
- 9.2 Sumber informasi daring dicantumkan; info dari warga ditandai perkiraan
- 9.3 Data & lisensi: OSM (ODbL, atribusi wajib); **geometri rute Google Maps tidak boleh disalin**, hanya tautan & petunjuk teks
- 9.4 Privasi: nomor usaha hanya dengan izin; tidak ada kredensial di repo
- 9.5 Pesan commit berbahasa Indonesia, menjelaskan apa & mengapa
- 9.6 Aksesibilitas & desain: ikuti docs/DESIGN.md (kontras, fokus, target sentuh, reduced motion)

## 10. Pemecahan masalah teknis
_Tabel gejala → penyebab → perbaikan:_
- Peta kosong setelah rilis (tile belum terbit / cek-tile dilewati)
- HP masih menampilkan versi lama (versi `?v=` tidak dinaikkan)
- Galat sintaks setelah edit data (cara menemukan baris yang salah)
- Render tile gagal / Chrome headless tidak ditemukan
- Label JPG bertumpuk atau terpotong
- Cloudflare gagal deploy / batas file terlampaui
- Overpass/Nominatim tidak merespons saat menyiapkan data

## 11. Akun, hosting & serah terima
- 11.1 Daftar akun & proyek (GitHub org, 4 proyek Cloudflare Pages, domain bila ada)
- 11.2 Memindahkan proyek Pages ke akun desa & dampaknya pada alamat tile
- 11.3 Lembar serah terima _(diselaraskan dengan User Manual bab 9)_

## 12. Rencana pengembangan lanjutan
- 12.1 Perluasan Sheet: info angkutan umum (Cara ke Sawarna), foto lewat tautan; GitHub Actions menyalin Sheet ke js/rute.js setiap hari & membuat ulang JPG unduhan
- 12.2 Pemeriksa otomatis sudah ada (tools/periksa.mjs + GitHub Actions, hanya memberi peringatan); lanjutan: jadikan wajib lolos sebelum `main` (branch protection) & tambahkan cek tile jarak jauh
- 12.3 Peta pantai berikutnya & pola penambahannya

## Lampiran
- L1. Daftar lengkap perintah tools/ & fungsinya
- L2. Daftar kunci versi & kapan dinaikkan
- L3. Daftar id wisata, peta detail, dan repo tile masing-masing
- L4. Riwayat perubahan manual
