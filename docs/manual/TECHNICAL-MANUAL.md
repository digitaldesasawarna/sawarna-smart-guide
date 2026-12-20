# Technical Manual — Peta Desa Wisata Sawarna

**Panduan teknis untuk relawan / tim KKN berikutnya yang meneruskan pemeliharaan peta**

| | |
|---|---|
| Situs | https://sawarna-smart-guide.pages.dev |
| Repo utama | `github.com/digitaldesasawarna/sawarna-smart-guide` (cabang `main` = tayang) |
| Repo tile | `sawarna-tiles`, `sawarna-tiles-2`, `sawarna-tiles-3` (organisasi yang sama) |
| Versi manual | 1.2 — 17 Desember 2026 |
| Pembaca | Paham dasar Git, terminal, JavaScript/Python. Baru pertama kali? Mulai dari [Panduan Pengembang](PANDUAN-PENGEMBANG.md). Pekerjaan non-teknis ada di [User Manual](USER-MANUAL.md). |

> Setiap resep di manual ini diakhiri **✅ Cara memastikan berhasil**. Perintah ditulis untuk Git Bash/terminal, dijalankan dari folder repo utama kecuali disebut lain.

---

## Daftar isi

1. [Gambaran sistem](#1-gambaran-sistem)
2. [Struktur repo](#2-struktur-repo)
3. [Menyiapkan lingkungan kerja](#3-menyiapkan-lingkungan-kerja)
4. [Resep: perubahan data & teks](#4-resep-perubahan-data--teks)
5. [Info wisata dari Google Sheets](#5-info-wisata-dari-google-sheets)
6. [Resep: menambah titik wisata baru](#6-resep-menambah-titik-wisata-baru)
7. [Resep: ilustrasi & tile](#7-resep-ilustrasi--tile)
8. [Resep: peta unduhan (JPG)](#8-resep-peta-unduhan-jpg)
9. [Rilis ke situs tayang](#9-rilis-ke-situs-tayang)
10. [Aturan yang wajib dijaga](#10-aturan-yang-wajib-dijaga)
11. [Pemecahan masalah teknis](#11-pemecahan-masalah-teknis)
12. [Akun, hosting & serah terima](#12-akun-hosting--serah-terima)
13. [Rencana pengembangan lanjutan](#13-rencana-pengembangan-lanjutan)
14. [Lampiran](#lampiran)

---

## 1. Gambaran sistem

### 1.1 Tujuan & lingkup

Peta wisata interaktif berbahasa Indonesia & Inggris, *mobile-first*, untuk Desa Wisata Sawarna (Lebak, Banten): peta besar 16 wisata + 5 peta detail pantai (warung, penginapan, toilet, parkir), info rute "Cara ke Sawarna", panel Darurat, dan peta offline (JPG). Latar belakang, sasaran, dan batasan produk: [docs/PRD.md](../PRD.md). Aturan tampilan: [docs/DESIGN.md](../DESIGN.md).

### 1.2 Arsitektur

![Diagram arsitektur](gambar/tm-01-arsitektur.png)

- **Situs statis tanpa build.** Tidak ada npm, bundler, atau server aplikasi. `index.html` memuat skrip `js/*.js` berurutan; semua data adalah objek JavaScript (`window.PETA`, `window.RUTE`, …).
- **Leaflet 1.9.4** dengan CRS khusus menampilkan ilustrasi isometrik 2.5D sebagai **tile WebP**.
- **Tile disajikan dari proyek Cloudflare Pages terpisah** (batas gratis 20.000 file per proyek). Alamatnya di [js/tile-dasar.js](../../js/tile-dasar.js) (`TILE_DASAR`, `_2`, `_3`); pembagian folder per repo di [tools/repo-tile.json](../../tools/repo-tile.json).
- **Info wisata yang sering berubah** dibaca dari CSV Google Sheets yang dipublikasikan (Bab 5); `js/rute.js` menjadi cadangan.
- **Deploy otomatis:** setiap push ke `main` (repo situs) atau ke repo tile langsung dipasang Cloudflare Pages dalam ±1–3 menit.
- **Pemeriksa otomatis:** GitHub Actions menjalankan `tools/periksa.mjs` di setiap push (hanya peringatan; tidak memblokir deploy).

### 1.3 Cabang & alur rilis

- `main` adalah **satu-satunya cabang jangka panjang** dan **langsung tayang**. Untuk perubahan besar, buat cabang sementara lalu gabungkan ke `main` setelah diuji (Bab 9.2).
- Eksperimen lama disimpan sebagai tag `arsip/*` (mis. `arsip/eksperimen-2-peta-2d` = versi peta 2D). Lihat isinya dengan `git checkout arsip/eksperimen-2-peta-2d` (mode *detached*).

### 1.4 Cache & tanda versi

HP pengunjung menyimpan berkas lama. Setiap jenis berkas punya penanda versi yang **wajib** dinaikkan saat berubah:

| Yang berubah | Penanda versi | Cara menaikkan |
|---|---|---|
| `js/*.js`, `css/*.css` | `?v=<hash>` di `index.html` + `versi.json` + `<meta name="versi-situs">` | **Otomatis:** `node tools/versi-aset.mjs` |
| Tile peta besar | `VERSI` di `js/sawarna.js` (mis. `"sw10"`) | Ubah manual, mis. `sw10` → `sw11` |
| Tile peta Ciantir | `?v=` di `js/data.js` (mis. `iso30`) | Ubah manual |
| Tile Tanjung Layar / Legon Pari / Goa Langir / Karang Bokor | `?v=` di `tools/siapkan-<pantai>.py` (mis. `tl6`, `lp5`, `gl7`, `kb10`), ditulis ke `js/data-<pantai>.js` | Ubah di skrip `.py`, lalu jalankan skripnya |
| Foto wisata `assets/foto/wisata/` | `VERSI_FOTO` di `js/sawarna.js` (kini `"6"`) | Ubah manual, mis. `"6"` → `"7"` |
| JPG unduhan `assets/unduh/` | `VERSI` di `js/unduh-peta.js` (kini `"33"`) | Ubah manual, mis. `"33"` → `"34"` |

`js/perbarui-versi.js` membandingkan `versi.json` di server dengan versi halaman; bila berbeda, halaman dimuat ulang sekali. Karena itu **`versi-aset.mjs` harus dijalankan sebelum setiap rilis.**

### 1.5 Pustaka & layanan luar

| Komponen | Lokasi | Lisensi |
|---|---|---|
| Leaflet 1.9.4 | `vendor/leaflet-1.9.4/` (disimpan di repo) | BSD-2-Clause |
| Plus Jakarta Sans | `vendor/font/` (disimpan di repo) | SIL OFL 1.1 |
| Data peta | OpenStreetMap (diunduh saat membuat ulang) | ODbL — atribusi wajib tampil |
| Google Maps | hanya **tautan** petunjuk arah (`google.com/maps/dir/`) | — |
| Google Sheets | CSV info wisata | — |

### 1.6 Berkas pendukung situs

| Berkas | Fungsi |
|---|---|
| `manifest.webmanifest` | Peta bisa "dipasang" di layar utama HP |
| meta `og:*` + `assets/og-sawarna.jpg` | Pratinjau saat tautan dibagikan. **Alamat gambar ditulis lengkap — ganti bila domain berubah.** |
| `robots.txt`, `sitemap.xml`, `<link rel="canonical">` | Mesin pencari: izin perayapan, daftar halaman (dikirim lewat Google Search Console), dan alamat resmi. **Alamat ditulis lengkap — ganti bila domain berubah.** |
| `google83a4aae9918702c7.html` | Bukti kepemilikan situs di Google Search Console. **Jangan dihapus** — Google memeriksanya ulang. |
| `_headers` | Header keamanan Cloudflare Pages (nosniff, referrer-policy). Framing tidak diblokir karena peta boleh di-embed. |
| `.github/workflows/periksa.yml` | Pemeriksa otomatis GitHub Actions |
| `LICENSE`, `LISENSI.md` | Lisensi kode (MIT) & rincian lisensi aset |

---

## 2. Struktur repo

### 2.1 Peta folder

| Folder/berkas | Isi |
|---|---|
| `index.html` | Halaman tunggal; urutan `<script>` penting (data → info Sheet → i18n → antarmuka → peta besar) |
| `css/style.css`, `brand/tokens.css` | Tampilan; token warna/huruf `--sw-*` |
| `js/` | Data & logika (lihat 2.2) |
| `vendor/` | Leaflet & fon (jangan diubah) |
| `data/` | Data mentah hasil `tools/*.py` (OSM, tutupan lahan, survei KML, rute kawasan) |
| `assets/foto/wisata/` | Foto kartu wisata `<id>.webp` 960×480 |
| `assets/foto/titik/<peta>/` | Foto titik layanan peta detail |
| `assets/unduh/` | JPG peta offline (ID & EN) |
| `assets/ilustrasi/`, `assets/tiles/` | **Hasil generator, tidak di-commit** (`.gitignore`) |
| `tools/` | Generator & pemeriksa (Lampiran L1) |
| `tools/ilustrasi/` | Pustaka simbol tanah & sprite bangunan/pohon/orang |
| `tools/manual/` | Pembuat gambar manual |
| `brand/` | Brand kit (logo, ikon, panduan `brand/index.html`) |
| `docs/` | PRD, DESIGN, EMBED, manual |

### 2.2 Berkas data inti

| Berkas | Isi | Diedit |
|---|---|---|
| `js/rute.js` | `RUTE.tujuan` (16 wisata: nama, lokasi, deskripsi, tiket, parkir, waktu, akses, keamanan, sinyal, foto, kredit), `RUTE.penting` (Kantor Desa, Galeri Pisang Sale Salequ), `RUTE.asal` (rute dari kota asal + sumber), `diperbarui` | **Tangan** (teks juga bisa ditimpa Sheet) |
| `js/data.js` | Peta Ciantir: kategori, zona, label, info keselamatan & nomor darurat, titik (bagian `// <survei>` ditulis `titik-survei.py`) | Tangan + generator |
| `js/data-<pantai>.js` | Data peta pantai lain | **Generator** `siapkan-<pantai>.py` |
| `js/i18n.js` | Semua teks antarmuka ID/EN (`TEKS.id`, `TEKS.en`) | Tangan |
| `js/ikon-wisata.js` | Ikon SVG khas tiap wisata | Tangan |
| `js/info-sheet.js` | Pembaca Google Sheets (`ALAMAT_CSV`) | Tangan |
| `js/tile-dasar.js` | Alamat situs tile | Tangan |

### 2.3 Berkas buatan generator — jangan diedit tangan

Berkas berikut berisi komentar *"Dibuat oleh … Jangan disunting"* dan akan tertimpa saat generator dijalankan: `js/data-{tanjung-layar,legon-pari,goa-langir,karang-bokor}.js`, `js/iso*.js`, `js/posisi-survei*.js`, `js/foto-titik.js`. Ubah **skrip penghasilnya**, bukan berkasnya.

### 2.4 Modul antarmuka

| Berkas | Tugas |
|---|---|
| `js/app.js` | Peta detail: ilustrasi, pin & kartu titik, filter, Darurat, Cara ke Sawarna, layar pembuka |
| `js/sawarna.js` | Peta besar: ikon wisata, kartu wisata, deretan kartu, pindah ke peta detail |
| `js/popup.js` | Isi kartu titik layanan |
| `js/hp.js` | Kartu menjadi lembar bawah di HP |
| `js/unduh-peta.js` | Tombol & pop-up unduh JPG |
| `js/pilih-peta.js` | Memilih peta detail dari `?peta=` |
| `js/perbarui-versi.js` | Muat ulang otomatis bila versi baru tayang |
| `js/tentang.js` | Panel Tentang: profil desa, peta wilayah, kontak, tim KKN |
| `js/info-sheet.js` | Info & foto wisata dari Google Sheets (Bab 5) |
| `js/ikon-wisata.js` | Ikon ilustrasi tiap wisata & tempat penting |
| `js/lindungi-foto.js` | Pengaman foto ringan: menahan klik kanan & seret pada `<img>` (bersama CSS `-webkit-touch-callout:none` untuk tekan lama di HP). Tangkapan layar tetap bisa — bukan DRM |

---

## 3. Menyiapkan lingkungan kerja

### 3.1 Perangkat lunak

| Perangkat | Versi | Untuk |
|---|---|---|
| Git | terbaru | semua |
| **Node.js** | **22 atau lebih baru** (butuh `WebSocket` bawaan) | `tools/*.mjs` |
| Python | 3.10+ dengan **Pillow** (`pip install pillow`) | `tools/*.py` |
| Google Chrome atau Microsoft Edge | terbaru | render tile, JPG, gambar manual (headless). Bila tidak ditemukan otomatis: set variabel `CHROME` ke lokasi `chrome.exe` |
| Editor teks | mis. VS Code | — |

### 3.2 Mengambil keempat repo

Repo tile **harus bersebelahan** dengan repo utama (dipakai `salin-tile.sh` & `cek-tile.mjs`):

```bash
mkdir sawarna && cd sawarna
git clone https://github.com/digitaldesasawarna/sawarna-smart-guide.git smart_guide
git clone https://github.com/digitaldesasawarna/sawarna-tiles.git
git clone https://github.com/digitaldesasawarna/sawarna-tiles-2.git
git clone https://github.com/digitaldesasawarna/sawarna-tiles-3.git
cd smart_guide
```

### 3.3 Menjalankan lokal

```bash
python -m http.server 5173
```

Buka http://localhost:5173. Parameter berguna (`tilelokal` & `infocsv` hanya berlaku di localhost):

| Parameter | Fungsi |
|---|---|
| `?peta=<id>` | Langsung ke peta detail (`ciantir`, `tanjung-layar`, `legon-pari`, `goa-langir`, `karang-bokor`) |
| `?bahasa=en` | Bahasa Inggris |
| `?dari=<id-titik>` | Peta detail berpusat di titik itu ("Anda di sini"), untuk QR di lokasi ([docs/EMBED-TITIK.md](../EMBED-TITIK.md)) |
| `?tilelokal` | Memakai tile dari `assets/tiles/` (hasil render lokal, sebelum di-push) |
| `?infocsv=/jalur/berkas.csv` | Menguji pembaca Sheet dengan CSV lokal |

Uji tampilan HP dengan DevTools browser (Ctrl+Shift+M): **375 px**, **HP mendatar 812×375**, **800 px**, **1280 px**, bahasa ID & EN.

### 3.4 Akses push

Minta pemilik organisasi GitHub `digitaldesasawarna` mengundang akun Anda (Settings → People). Token/akses Git butuh izin **`workflow`** bila mengubah `.github/workflows/`.

✅ `node tools/periksa.mjs` menampilkan **AMAN**, dan peta terbuka di http://localhost:5173.

---

## 4. Resep: perubahan data & teks

### 4.1 Info wisata & angkutan di `js/rute.js`

1. Edit entri di `RUTE.tujuan` (wisata) atau `RUTE.asal` (rute dari kota). Setiap teks punya pasangan `_en`.
2. Info dari internet: cantumkan di `sumber: [{ label, url }]` pada opsi angkutan. Info dari warga tidak perlu sumber, tetapi tandai sebagai perkiraan (±).
3. Perbarui `diperbarui: "YYYY-MM-DD"`.
4. Bila teks wisata juga dikelola di Sheet, ingat: **isi Sheet menimpa `rute.js`** untuk kolom yang terisi (Bab 5).

### 4.2 Teks antarmuka ID/EN

Edit `js/i18n.js`. Setiap kunci harus ada di `TEKS.id` **dan** `TEKS.en` (dicek `periksa.mjs`). Ikuti gaya bahasa di [docs/DESIGN.md](../DESIGN.md).

### 4.3 Foto wisata

**Cara utama (pengelola):** foto di folder Google Drive "Foto Wisata Sawarna" (akses: *siapa saja yang memiliki link · Pelihat*), tautan file ditempel di kolom Sheet **Foto (tautan Drive)** + **Foto oleh** (User Manual Bab 5). `js/info-sheet.js` mengubah tautan berbagi Drive menjadi `https://drive.google.com/thumbnail?id=<id>&sz=w1000` (`w.fotoSheet`); `js/sawarna.js` memakainya di kartu & deretan, dengan cadangan foto repo lalu ikon bila gagal dimuat. Hanya tautan `drive.google.com` / `docs.google.com` / `lh3.googleusercontent.com` yang diterima; tautan folder ditolak. Nilai `-` = tanpa foto.

**Cara teknis (foto tetap di repo, juga dipakai JPG unduhan):**

1. Siapkan foto 960×480 (2:1) WebP ±80% → `assets/foto/wisata/<id>.webp`.
2. Wisata yang sebelumnya bertanda `foto: false` di `js/rute.js`: hapus `foto: false`.
3. Foto dari sumber luar: isi `kredit: { nama, lisensi, url }` di entri wisata (tampil di pojok foto & baris kredit JPG peta kawasan; `lisensi: "©"` untuk foto berhak cipta yang dipakai dengan izin), dan catat di [LISENSI.md](../../LISENSI.md). Kolom Sheet **Foto oleh** tanpa tautan Drive menimpa kredit ini untuk foto bawaan.
4. Naikkan `VERSI_FOTO` di `js/sawarna.js`.
5. Bila foto dipakai di JPG peta kawasan: buat ulang JPG (Bab 8).

### 4.4 Titik layanan peta detail (warung, toilet, parkir)

- **Ciantir:** titik hasil survei ditulis `python tools/titik-survei.py` dari `data/survei-earth*.{json,kml}` ke bagian `// <survei>` di `js/data.js`; titik lain diedit langsung di `js/data.js`.
- **Pantai lain:** ubah sumber survei/aturan di `tools/siapkan-<pantai>.py` (aturan penggolongan bersama di `tools/golongan_survei.py`), lalu jalankan skrip itu — `js/data-<pantai>.js` ditulis ulang.
- **Foto titik:** simpan di `assets/foto/titik/<peta>/<id-titik>.webp`, lalu `python tools/foto-titik.py`.
- Bangunan titik ikut tergambar di ilustrasi → **render ulang tile peta itu** (Bab 7).
- Nomor WhatsApp usaha **hanya dengan izin pemiliknya**.

### 4.5 Nomor darurat

`js/data.js` → `keselamatan.nomor`. Hapus `contoh: true` setelah nomor diisi dan diverifikasi.

### 4.6 Selalu sebelum commit

```bash
node tools/versi-aset.mjs
node tools/periksa.mjs
```

![Keluaran asli tools/periksa.mjs](gambar/tm-04-periksa.png)

✅ Kelima bagian bertanda ✓ dan baris terakhir **AMAN**.

### 4.7 Panel Tentang

`js/tentang.js`: teks profil desa, kontak, dan tim (`TEKS`, `TIM`, `KELOMPOK`, `INSTAGRAM`) dalam ID & EN. Foto sampul `assets/foto/tentang/sawarna.webp` (1200×675), foto tim `assets/foto/tim/NN-nama.webp` (400×500, latar putih); naikkan `VERSI_FOTO` di berkas itu bila foto diganti. Peta wilayah memakai sematan Google Maps (`/maps/embed?pb=…`, pusat & cakupan di variabel `sematan`) yang baru dimuat saat panel dibuka.


---

## 5. Info wisata dari Google Sheets

### 5.1 Cara kerja

`js/info-sheet.js` (dimuat setelah `js/rute.js`) mengambil CSV dari `ALAMAT_CSV`, lalu **menimpa** kolom teks `RUTE.tujuan` & `RUTE.penting`: `deskripsi`, `tiket`, `parkir`, `waktu`, `akses`, `keamanan`, `sinyal` (+ `_en`), serta foto: kolom **Foto (tautan Drive)** → `fotoDrive` → `fotoSheet` (alamat gambar Drive) dan **Foto oleh** → `fotoOleh` (keterangan di pojok foto). Setelah Sheet termuat, peristiwa `info-sheet` membuat `js/sawarna.js` menggambar ulang deretan kartu dan memperbarui kartu yang sedang terbuka. Keterangan foto: `fotoOleh` dipakai untuk foto Drive, dan juga untuk foto bawaan bila sel tautan Drive kosong; tanpa `fotoOleh`, foto bawaan memakai `kredit` dari `js/rute.js`. Google menyimpan CSV publikasi ±5 menit, jadi perubahan Sheet tidak langsung tampil. Kolom tanggal "Diperbarui" menaikkan `RUTE.diperbarui` bila lebih baru. Status terakhir ada di `window.INFO_SHEET` (`{status: "sheet" | "bawaan", …}`).

**WhatsApp UMKM:** kolom **WhatsApp** → `whatsapp`. Baris dengan id titik UMKM Ciantir (`kuliner`, `sewa`, `penginapan` di `PETA_CIANTIR.titik`) hanya membaca kolom ini; nomor dinormalkan `nomorWa()` (08…/+62… → `628…`, selain itu diabaikan), `-` = hapus. `js/popup.js` (`tombolWa`) dan kartu `RUTE` di `js/sawarna.js` menampilkan tombol `wa.me`. `tools/templat-sheet.mjs` menambahkan baris UMKM beserta kolom bantu **Lokasi (Google Maps)** (diabaikan peta).

**Urutan terdekat (deretan kartu):** tombol `#dw-terdekat` di `js/sawarna.js` memakai `navigator.geolocation.getCurrentPosition`, mengurutkan `wisata` dengan jarak haversine (garis lurus), menampilkan peringkat & jarak (`.dw-jarak`) dan titik pengunjung di peta besar.

### 5.2 Pengaman

| Kondisi | Perilaku |
|---|---|
| Gagal dimuat / >6 detik / bukan CSV / tanpa kolom `id` | Data bawaan `js/rute.js` |
| Sel kosong | Teks bawaan |
| Sel berisi `-` | Baris info disembunyikan; di kolom foto: tanpa foto (ikon) |
| Tautan foto bukan file Google Drive (situs lain, folder, `javascript:`) | Diabaikan → foto bawaan |
| Foto Drive gagal dimuat (akses dibatasi / terhapus) | Foto repo → ikon; keterangan "Foto oleh" ikut disembunyikan |
| `id` atau kolom tak dikenal | Diabaikan |
| Teks panjang | Dipotong 600 huruf; karakter kontrol dibuang |
| Saat tampil | Semua teks di-escape (aman dari HTML/script di sel) |
| Kunjungan berikutnya / tanpa sinyal | Hasil terakhir dari `localStorage` (`sw-info-sheet`) dipakai dulu |

### 5.3 Membuat / mengganti Sheet

![Publikasikan Google Sheets sebagai CSV](gambar/tm-05-sheet-publikasi.png)

1. `node tools/templat-sheet.mjs` → `docs/manual/templat-info-wisata.csv` (dari isi `rute.js` saat ini).
2. Dengan **akun Google desa**: Google Sheets → File → Impor → Unggah → pilih CSV → *Ganti spreadsheet*. Beri nama **"Info Wisata Sawarna"**.
3. Kunci kolom `id` & `Nama tempat`: Data → Lindungi sheet dan rentang.
4. ① File → Bagikan → **Publikasikan ke web**, ② pilih lembar dan format **CSV**, ③ **Publikasikan**.
5. ④ Salin tautan `…/pub?output=csv`, ⑤ tempel ke `ALAMAT_CSV` di `js/info-sheet.js`.
6. `node tools/versi-aset.mjs`, rilis (Bab 9).

✅ Di situs tayang, konsol browser: `window.INFO_SHEET` → `{status: "sheet", jumlah: 19}`.

### 5.4 Menguji lokal

```text
http://localhost:5173/?infocsv=/uji/contoh.csv
```

Uji tiga kasus: isi normal, CSV rusak (harus kembali ke bawaan), alamat 404 (harus kembali ke bawaan). Hapus berkas uji setelahnya.

### 5.5 Menambah kolom baru

Kolom harus sama di dua tempat: `KOLOM` di `js/info-sheet.js` dan `KOLOM` di `tools/templat-sheet.mjs`. Tambahkan juga kolomnya di Sheet asli (judul persis sama).

### 5.6 Menyelaraskan data bawaan

Isi Sheet tidak otomatis masuk ke `js/rute.js`, ke JPG unduhan, maupun ke daftar cek. Berkala (mis. tiap bulan): salin isi Sheet yang sudah final ke `js/rute.js`; **unduh foto Drive yang dipakai** dan simpan sebagai `assets/foto/wisata/<id>.webp` 960×480 (+ `kredit` atau catatan di LISENSI.md, naikkan `VERSI_FOTO`); buat ulang JPG (Bab 8) dan `node tools/daftar-cek.mjs`.

---

## 6. Resep: menambah titik wisata baru

1. **Data** — tambah entri di `RUTE.tujuan` (`js/rute.js`):
   ```js
   {
     id: "nama-tempat", jenis: "pantai" /* pantai | goa | bukit | spot */, foto: false,
     nama: "Pantai Contoh", nama_en: "Contoh Beach", lokasi: [-6.98xxx, 106.3xxx],
     deskripsi: "…", deskripsi_en: "…", tiket: "…", tiket_en: "…", akses: "…", akses_en: "…",
     waktu: "…", waktu_en: "…",
   },
   ```
   Koordinat dari OpenStreetMap atau satu kali pencarian tempat; **jangan menyalin geometri rute Google Maps**.
2. **Ikon** — tambah ikon SVG di `js/ikon-wisata.js` (pakai ikon sejenis sebagai dasar).
3. **Foto** — Bab 4.3 (atau biarkan `foto: false`).
4. **JPG peta kawasan** — tambah poin ringkas di `POIN_KW` (`tools/gen-peta-gambar.mjs`), maks. 2 poin ID & EN. Generator **berhenti dengan galat** bila belum diisi.
5. **Rute kawasan** (garis rute di JPG peta kawasan) — `python tools/siapkan-rute-kawasan.py` (jalan yang belum ada di OSM ditambahkan sebagai garis perkiraan di skrip itu).
6. **Peta besar** — `node tools/gen-sawarna.mjs`, `node tools/render-tiles.mjs sawarna`, naikkan `VERSI` di `js/sawarna.js`, terbitkan tile (Bab 7.3).
7. **Sheet** — tambahkan baris baru di Google Sheets dengan `id` yang sama.
8. **JPG** — `node tools/gen-peta-gambar.mjs sawarna kawasan-sawarna`, naikkan `VERSI` di `js/unduh-peta.js`.

**Titik penting non-wisata** (pola Kantor Desa & Galeri Pisang Sale Salequ): tambahkan di `RUTE.penting` (`jenis`, `namaPendek`, tanpa tiket), ikon di `js/ikon-wisata.js` dengan `id` yang sama, foto `assets/foto/wisata/<id>.webp`. Tampil dengan ikon sendiri dan label biru tua di kedua JPG peta desa (legenda "Kantor desa & tempat penting"), tetapi tidak masuk deretan kartu, daftar rute, maupun `POIN_KW`. Buat ulang templat Sheet (`node tools/templat-sheet.mjs`) dan tambahkan barisnya di Sheet.

✅ `periksa.mjs` AMAN; ikon muncul di peta besar; kartu terbuka; JPG memuat tempat baru.

---

## 7. Resep: ilustrasi & tile

![Alur pembuatan gambar peta](gambar/tm-03-alur-gambar.png)

### 7.1 Peta besar Desa Sawarna

```bash
python tools/siapkan-sawarna.py           # garis pantai, sungai, jalan, bangunan OSM → data/sawarna.json (perlu internet)
python tools/tutupan-lahan.py --sawarna   # tutupan lahan → data/tutupan-sawarna.json (perlu internet)
python tools/pulau-sawarna.py             # bentuk pulau
node tools/gen-sawarna.mjs                # SVG + js/iso-sawarna.js
node tools/render-tiles.mjs sawarna       # tile → assets/tiles/sawarna/
```

Langkah `siapkan`/`tutupan` hanya perlu bila data dasar berubah. Untuk perubahan gambar saja (mis. gedung Kantor Desa di `gen-sawarna.mjs`), cukup dua perintah terakhir.

### 7.2 Peta detail pantai

```bash
python tools/siapkan-<pantai>.py                  # mis. siapkan-legon-pari.py → js/data-legon-pari.js
node tools/gen-ilustrasi.mjs --peta <pantai>      # SVG 8 arah; Ciantir: tanpa --peta
node tools/render-tiles.mjs --peta <pantai> 225   # satu arah; ulangi untuk arah lain bila perlu
```

Render tile memakan waktu beberapa menit per arah; jalankan beberapa arah di terminal terpisah bila perlu. Arah bawaan peta adalah **225°** (menghadap laut).

### 7.3 Menerbitkan tile

```bash
bash tools/salin-tile.sh                  # salin assets/tiles ke repo tile sesuai tools/repo-tile.json & commit
git -C ../sawarna-tiles push              # dan/atau sawarna-tiles-2 / sawarna-tiles-3 yang berubah
```

Tunggu Cloudflare memasang tile (±3–5 menit), lalu **naikkan versi tile** peta itu (Bab 1.4) dan:

```bash
node tools/cek-tile.mjs                   # WAJIB "AMAN" sebelum push main
```

⚠️ **Jangan push `main` bila `cek-tile.mjs` menulis "TIDAK AMAN"** — peta akan tampil kosong.

### 7.4 Batas 20.000 file per proyek Pages

Bila sebuah repo tile mendekati batas: buat repo baru (`sawarna-tiles-4`) + proyek Cloudflare Pages (preset **None**, output **/**), tambahkan di `tools/repo-tile.json` dan `js/tile-dasar.js` (`TILE_DASAR_4`), lalu ulangi 7.3.

### 7.5 Uji sebelum terbit

`http://localhost:5173/?peta=<pantai>&tilelokal` menampilkan tile dari `assets/tiles/` sebelum di-push.

✅ `cek-tile.mjs` AMAN; peta tayang menampilkan gambar baru setelah dimuat ulang.

---

## 8. Resep: peta unduhan (JPG)

```bash
node tools/gen-peta-gambar.mjs                          # semua (14 JPG, beberapa menit)
node tools/gen-peta-gambar.mjs sawarna kawasan-sawarna  # hanya peta tertentu
```

Nama yang dikenali: `ciantir`, `sawarna`, `kawasan-sawarna`, `tanjung-layar`, `legon-pari`, `goa-langir`, `karang-bokor`. Hasil: `assets/unduh/peta-<nama>-{id,en}.jpg` (6000 px, ±3–5 MB). Tanggal "Diperbarui" di JPG diisi otomatis dengan tanggal pembuatan.

- **Label peta kawasan** ditata otomatis (kandidat posisi + *simulated annealing*) agar tidak menutupi rute, jalan, atau label lain. Bila label tampak bertumpuk setelah menambah tempat, pastikan `POIN_KW` dan `namaPendek` singkat, lalu buat ulang.
- **Kredit foto** dari `kredit` di `js/rute.js` otomatis masuk baris kredit JPG peta kawasan.
- **PDF untuk percetakan** (banner, baliho): `SKALA=2.5 OUT_DIR=serah-terima/.jpg-cetak node tools/gen-peta-gambar.mjs` (JPG 10000 px, tidak di-commit), lalu `python tools/jpg-ke-pdf.py serah-terima/.jpg-cetak serah-terima/peta-cetak` (JPG dibungkus PDF tanpa kompresi ulang, 150 dpi ≈ 169 × 113 cm; percetakan bisa menskalakan ke ukuran lain).
- **Logo pita judul**: daftar `LOGO_KKN` di `tools/gen-peta-gambar.mjs` (urutan kiri → kanan: Pokdarwis, BUMDes Warna Jaya, UBHARA, KKN 42; logo Kab. Lebak dihapus 17 Des 2026; berkas di `brand/logo/`, PNG berlatar transparan). Logo yang berkasnya tidak ada dilewati.
- Setelah membuat ulang: naikkan `VERSI` di `js/unduh-peta.js`, lalu periksa **ID & EN** secara visual (perbesar sudut-sudut gambar).

✅ JPG terbuka, teks terbaca, tidak ada label terpotong; tombol unduh di situs mengunduh versi baru.

---

## 9. Rilis ke situs tayang

![Alur rilis](gambar/tm-02-alur-rilis.png)

### 9.1 Daftar periksa

| | Periksa |
|---|---|
| ☐ | `node tools/versi-aset.mjs` sudah dijalankan |
| ☐ | `node tools/periksa.mjs` → AMAN |
| ☐ | Bila tile berubah: tile sudah di-push & `node tools/cek-tile.mjs` → AMAN |
| ☐ | Diuji lokal di 375 px, HP mendatar, 800 px, 1280 px; bahasa ID & EN; tanpa galat di konsol |
| ☐ | Versi foto/tile/unduhan dinaikkan bila berkasnya berubah (Bab 1.4) |
| ☐ | Pesan commit menjelaskan **apa & mengapa** (bahasa Indonesia) |

### 9.2 Langkah

```bash
git add -A
git commit -m "feat: …"
git push origin main
```

Untuk perubahan besar, kerjakan di cabang sementara lalu gabungkan:

```bash
git switch -c perbaikan-x      # … kerjakan, commit …
git switch main && git merge --no-ff perbaikan-x && node tools/versi-aset.mjs
git commit -am "chore: versi aset" ; git push origin main
git branch -d perbaikan-x
```

### 9.3 Memastikan tayang

```bash
curl -s "https://sawarna-smart-guide.pages.dev/versi.json?t=$RANDOM"   # harus sama dengan isi versi.json lokal
```

Lalu buka situs (jendela penyamaran), periksa konsol tanpa galat, dan buka halaman **Actions** di GitHub: run terbaru harus ✓.

### 9.4 Membatalkan rilis

```bash
git revert <hash-commit>   # membuat commit pembalik
node tools/versi-aset.mjs && git commit -am "chore: versi aset" ; git push origin main
```

Jangan memakai `git push --force` di `main`.

---

## 10. Aturan yang wajib dijaga

1. **Dua bahasa** untuk setiap teks yang tampil (ID & EN); antarmuka *mobile-first*.
2. **Sumber informasi:** info dari internet mencantumkan tautan sumber; info dari warga ditandai perkiraan (±).
3. **Data & lisensi:** atribusi OpenStreetMap wajib tampil di peta & JPG. **Geometri rute Google Maps tidak boleh disalin** — hanya tautan petunjuk arah dan petunjuk teks.
4. **Foto:** hanya foto sendiri, berizin, atau berlisensi CC dari pemiliknya; foto CC wajib diberi `kredit`. Lisensi tidak boleh "ditempel sendiri" pada foto orang lain ([LISENSI.md](../../LISENSI.md)).
5. **Privasi:** nomor WhatsApp/telepon usaha hanya dengan izin pemiliknya; tidak ada kata sandi, token, atau kunci di repo (`.env` diabaikan Git).
6. **Tampilan & aksesibilitas:** ikuti [docs/DESIGN.md](../DESIGN.md) (kontras, fokus keyboard, target sentuh, `prefers-reduced-motion`).
7. **Tidak ada kisaran harga sewa mobil**; tiket wisatawan mancanegara **sama** dengan wisatawan lokal (dikonfirmasi 10 Des 2026).
8. **Commit:** bahasa Indonesia, menjelaskan apa & mengapa. Berkas yang tidak perlu (cache, berkas sistem, hasil render) diatur `.gitignore`.

---

## 11. Pemecahan masalah teknis

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Peta kosong setelah rilis | Tile belum terbit / versi tile menunjuk tile yang belum ada | `node tools/cek-tile.mjs`; push repo tile; tunggu deploy |
| HP masih menampilkan versi lama | `versi-aset.mjs` belum dijalankan / versi foto/tile/unduhan tidak dinaikkan | Jalankan, naikkan versi (Bab 1.4), rilis ulang |
| Peta tidak terbuka setelah edit data | Galat sintaks di `js/*.js` | `node tools/periksa.mjs` menunjukkan berkas & baris; atau `node --check js/<berkas>.js` |
| GitHub Actions ✗ merah | `periksa.mjs` gagal | Buka run → *Details*; perbaiki sesuai baris ✗ |
| Push ditolak saat mengubah `.github/workflows` | Token tanpa izin `workflow` | Buat token dengan izin `workflow` |
| `Chrome/Edge tidak ditemukan` | Lokasi browser tidak standar | `export CHROME="/lokasi/chrome.exe"` |
| `WebSocket is not defined` | Node < 22 | Perbarui Node.js |
| Render tile lambat/berhenti | Gambar besar, memori kurang | Render per arah (`render-tiles.mjs --peta <id> 225`) |
| Label JPG bertumpuk/terpotong | Teks terlalu panjang / tempat baru | Persingkat `POIN_KW`, `namaPendek`, buat ulang JPG |
| Overpass/Nominatim gagal (406/502) | Layanan OSM sibuk | Coba lagi nanti; data lama di `data/` tetap bisa dipakai |
| Info Sheet tidak muncul | Tidak dipublikasikan / judul kolom berubah / tautan bukan `pub?output=csv` | Bab 5.3; cek `window.INFO_SHEET.alasan` di konsol |
| Cloudflare gagal deploy | Batas 20.000 file / pengaturan proyek | Dasbor Cloudflare → proyek → Deployments; Bab 7.4 |
| Alamat yang tidak ada menampilkan halaman peta | Perilaku bawaan Cloudflare Pages (tanpa `404.html`) | Normal; bukan galat |

---

## 12. Akun, hosting & serah terima

### 12.1 Daftar akun & proyek

| Layanan | Nama | Catatan |
|---|---|---|
| GitHub (organisasi) | `digitaldesasawarna` | Minimal 2 *Owner* dari desa; verifikasi dua langkah |
| Cloudflare Pages | `sawarna-smart-guide` | Terhubung ke repo situs, cabang produksi `main`, tanpa build, output `/` |
| Cloudflare Pages | `sawarna-tiles`, `sawarna-tiles-2`, `sawarna-tiles-3` | Terhubung ke repo tile masing-masing |
| Google | Sheet "Info Wisata Sawarna" | Milik akun desa; editor diundang per orang |
| Domain desa | (bila ada) | Pasang di Cloudflare Pages → Custom domains |

### 12.2 Memindahkan proyek Pages ke akun desa

Bila proyek dibuat di akun pribadi: buat ulang keempat proyek di akun Cloudflare desa (hubungkan repo yang sama, pengaturan di atas), lalu hapus proyek lama. Alamat `*.pages.dev` bisa berubah — sesuaikan `js/tile-dasar.js`, meta `og:*` di `index.html`, dan uji dengan `cek-tile.mjs`.

### 12.3 Lembar serah terima

Gunakan lembar di [User Manual Bab 9.3](USER-MANUAL.md#93-lembar-serah-terima) dan tabel di [README](../../README.md#hosting--serah-terima). Kata sandi tidak ditulis di dokumen mana pun.

---

## 13. Rencana pengembangan lanjutan

1. **Perluasan Sheet:** info angkutan umum (Cara ke Sawarna) dan nomor darurat lokal ikut dikelola di Sheet.
2. **Sinkronisasi otomatis:** GitHub Actions menyalin isi Sheet ke `js/rute.js` setiap hari dan membuat ulang JPG unduhan.
3. **Pemeriksa wajib:** jadikan `periksa.mjs` syarat sebelum `main` (*branch protection*); tambahkan pemeriksaan tile jarak jauh.
4. **Foto:** lengkapi foto Pantai Pulo Manuk, dan ganti foto © media (Indonesia Kaya, detikcom, Tripadvisor) dengan foto sendiri/berizin (LISENSI.md).
5. **Peta pantai berikutnya:** ikuti pola `siapkan-<pantai>.py` + `gen-ilustrasi.mjs --peta` + entri `peta` di `js/rute.js` + repo tile.
6. **Halaman 404** khusus (`404.html`) agar alamat salah tidak menampilkan peta.

---

## Lampiran

### L1. Daftar alat (`tools/`)

| Alat | Fungsi |
|---|---|
| `periksa.mjs` | Pemeriksa cepat: sintaks, versi aset, data wisata, teks ID/EN, aset (juga di GitHub Actions) |
| `versi-aset.mjs` [`--cek`] | Menulis/memeriksa tanda versi `?v=` & `versi.json` |
| `cek-tile.mjs` | Memeriksa tile lengkap, tersalin, terdorong, dan terunduh dari situs tile |
| `gen-sawarna.mjs` | SVG peta besar + `js/iso-sawarna.js` |
| `gen-ilustrasi.mjs` [`--peta <id>`] | SVG peta detail 8 arah + `js/iso*.js` |
| `render-tiles.mjs` | SVG → tile WebP (Chrome headless) |
| `salin-tile.sh` | Menyalin tile ke repo tile & commit |
| `gen-peta-gambar.mjs` [nama…] | JPG peta unduhan ID & EN |
| `siapkan-sawarna.py`, `pulau-sawarna.py` | Data dasar peta besar (OSM) |
| `siapkan-<pantai>.py` | Data peta detail pantai → `js/data-<pantai>.js` |
| `siapkan-data-nyata.py` | Bangunan/jalan/sungai OSM peta Ciantir + warna atap |
| `tutupan-lahan.py` [`--sawarna` / `--peta <id>`] | Hutan/sawah/lahan dari citra satelit |
| `siapkan-rute-kawasan.py` | Garis rute ke tiap wisata untuk JPG peta kawasan |
| `titik-survei.py`, `golongan_survei.py` | Titik survei Google Earth → data peta |
| `foto-titik.py` | Daftar foto titik → `js/foto-titik.js` |
| `templat-sheet.mjs` | Templat CSV Google Sheets dari `js/rute.js` |
| `daftar-cek.mjs` | Daftar cek isi untuk Pokdarwis |
| `daftar-titik-embed.mjs` | Daftar id titik untuk `?dari=` → `docs/EMBED-TITIK.md` |
| `manual/gambar-manual.mjs` | Gambar manual (tangkapan layar & diagram) |
| `foto-contoh.py` | (lama) foto contoh potongan ilustrasi — tidak dipakai lagi kecuali `spot-sunset` |

### L2. Kunci versi

Lihat tabel Bab 1.4.

### L3. Peta detail & repo tile

| Peta | id | Data | Repo tile | Versi tile |
|---|---|---|---|---|
| Peta besar | — | `js/rute.js`, `data/sawarna.json` | `sawarna-tiles` | `VERSI` di `js/sawarna.js` |
| Pantai Ciantir | `ciantir` | `js/data.js` | `sawarna-tiles` | `?v=` di `js/data.js` |
| Tanjung Layar | `tanjung-layar` | `js/data-tanjung-layar.js` | `sawarna-tiles` | `tools/siapkan-tanjung-layar.py` |
| Pantai Legon Pari | `legon-pari` | `js/data-legon-pari.js` | `sawarna-tiles-2` | `tools/siapkan-legon-pari.py` |
| Pantai Goa Langir | `goa-langir` | `js/data-goa-langir.js` | `sawarna-tiles-2` | `tools/siapkan-goa-langir.py` |
| Pantai Karang Bokor | `karang-bokor` | `js/data-karang-bokor.js` | `sawarna-tiles-3` | `tools/siapkan-karang-bokor.py` |

### L4. Membuat ulang gambar manual

```bash
node tools/manual/gambar-manual.mjs              # semua gambar docs/manual/gambar/
node tools/manual/gambar-manual.mjs um-01-peta-besar tm-02-alur-rilis   # sebagian
```

Untuk `tm-04-periksa`, simpan dulu keluaran pemeriksa: `node tools/periksa.mjs > docs/manual/.periksa.txt` (hapus setelahnya).

### L5. Riwayat perubahan manual

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 10 Desember 2026 | Versi pertama (Tim KKN UBHARA 2026) |
| 1.2 | 17 Desember 2026 | Urutan terdekat (`#dw-terdekat`); kolom Sheet WhatsApp UMKM (`nomorWa`, baris UMKM di templat); logo Kab. Lebak dihapus dari `LOGO_KKN`, Tentang & PDF; unduh `VERSI` 33 |
| 1.1 | 14 Desember 2026 | 16 wisata; `RUTE.penting` Galeri Pisang Sale Salequ; asal Depok, Serang, Sukabumi, Cianjur; `js/lindungi-foto.js`; `fotoOleh` untuk foto bawaan & pembaruan kartu terbuka; logo Pokdarwis & BUMDes (`LOGO_KKN`); urutan Bab 4 dirapikan; kunci versi terbaru |
