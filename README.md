<div align="center">

<img src="brand/logo/sawarna-logo-web.png" alt="Logo Desa Wisata Sawarna" height="110">

# Peta Desa Wisata Sawarna

**Peta wisata interaktif Desa Sawarna, Lebak, Banten.** Cukup pindai QR atau buka tautan, tanpa memasang aplikasi.<br>
*Interactive tourist map of Sawarna Village, Lebak, Banten — scan a QR or open the link, no app needed.*

[![Buka peta](https://img.shields.io/badge/Buka_peta-sawarna--smart--guide.pages.dev-4677B4?style=for-the-badge&logo=googlemaps&logoColor=white)](https://sawarna-smart-guide.pages.dev)

[![Periksa peta](https://github.com/digitaldesasawarna/sawarna-smart-guide/actions/workflows/periksa.yml/badge.svg)](https://github.com/digitaldesasawarna/sawarna-smart-guide/actions/workflows/periksa.yml)
![Situs statis](https://img.shields.io/badge/situs_statis-tanpa_build-DF9232)
![Leaflet 1.9.4](https://img.shields.io/badge/Leaflet-1.9.4-199900?logo=leaflet&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/hosting-Cloudflare_Pages-F38020?logo=cloudflarepages&logoColor=white)
![Bahasa](https://img.shields.io/badge/bahasa-ID_%7C_EN-12324F)
[![Kode MIT](https://img.shields.io/badge/kode-MIT-2E8B57)](LICENSE)
[![Konten CC BY 4.0](https://img.shields.io/badge/konten-CC_BY_4.0-2E8B57)](LISENSI.md)

[**Fitur**](#-fitur) · [**Mulai cepat**](#-mulai-cepat) · [**Panduan**](#-panduan--dokumentasi) · [**Cara kerja**](#-cara-kerja) · [**Kontribusi**](#-ikut-mengembangkan) · [**Serah terima**](#hosting--serah-terima)

<br>

<img src="assets/og-sawarna.jpg" alt="Pratinjau Peta Desa Wisata Sawarna" width="820">

</div>

---

## ✨ Fitur

<table>
<tr>
<td width="33%" align="center" valign="top">
<img src="docs/manual/gambar/um-01-peta-besar.jpg" alt="Peta besar Desa Sawarna" width="230"><br>
<b>🗺️ Peta besar Desa Sawarna</b><br>
<sub>16 tempat wisata bergambar ilustrasi 2.5D, Kantor Desa, dan Galeri Pisang Sale Salequ. Urutkan wisata <b>Terdekat</b> dari lokasi pengunjung.</sub>
</td>
<td width="33%" align="center" valign="top">
<img src="docs/manual/gambar/um-03-kartu-wisata.jpg" alt="Kartu info tempat wisata" width="230"><br>
<b>🏝️ Kartu info wisata</b><br>
<sub>Foto, tiket, parkir, waktu terbaik, akses, sinyal, dan petunjuk arah Google Maps. Diperbarui pengelola lewat Google Sheets.</sub>
</td>
<td width="33%" align="center" valign="top">
<img src="docs/manual/gambar/um-04-peta-detail.jpg" alt="Peta detail Pantai Ciantir" width="230"><br>
<b>🔎 5 peta detail pantai</b><br>
<sub>Ciantir, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor: warung, penginapan, toilet, parkir, 8 arah pandang.</sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<img src="docs/manual/gambar/um-06-cara-ke-sawarna.jpg" alt="Panel Cara ke Sawarna" width="230"><br>
<b>🚌 Cara ke Sawarna</b><br>
<sub>Rute dari 10 kota asal, kendaraan pribadi & angkutan umum, lengkap dengan sumber informasinya.</sub>
</td>
<td width="33%" align="center" valign="top">
<img src="docs/manual/gambar/um-07-darurat.jpg" alt="Panel Darurat" width="230"><br>
<b>🆘 Darurat</b><br>
<sub>Arti bendera pantai, arus balik, evakuasi tsunami, dan nomor darurat yang langsung bisa ditelepon.</sub>
</td>
<td width="33%" align="center" valign="top">
<img src="docs/manual/gambar/um-02-ajakan-unduh.jpg" alt="Ajakan menyimpan peta offline" width="230"><br>
<b>📥 Peta offline (JPG)</b><br>
<sub>Simpan peta di HP untuk dipakai tanpa sinyal; cukup tajam untuk dicetak A3. Tersedia ID & EN.</sub>
</td>
</tr>
</table>

<details>
<summary><b>💻 Tampilan di laptop</b></summary>
<br>
<img src="docs/manual/gambar/um-09-laptop.jpg" alt="Peta besar di layar laptop" width="820">
</details>

<details>
<summary><b>🖼️ Contoh peta offline (JPG unduhan)</b></summary>
<br>
<img src="docs/manual/gambar/um-17-jpg-kawasan.jpg" alt="Contoh JPG peta kawasan Desa Wisata Sawarna" width="820">
<br><sub>Semua JPG ada di <a href="assets/unduh/"><code>assets/unduh/</code></a>, dibuat ulang dengan <code>node tools/gen-peta-gambar.mjs</code>.</sub>
</details>

---

## 🚀 Mulai cepat

> Tidak perlu `npm install`. Cukup **Git**, **Node.js 22+**, dan **Python 3**.

```powershell
git clone https://github.com/digitaldesasawarna/sawarna-smart-guide.git smart_guide
```

```powershell
cd smart_guide; node tools/periksa.mjs
```

```powershell
python -m http.server 5173
```

Buka **http://localhost:5173**. Pemeriksa harus menulis **AMAN**.

| Alamat uji | Fungsi |
|---|---|
| `?peta=ciantir` | Langsung ke peta detail (`ciantir`, `tanjung-layar`, `legon-pari`, `goa-langir`, `karang-bokor`) |
| `?bahasa=en` | Bahasa Inggris |
| `?dari=<id-titik>` | Peta detail berpusat di satu titik ("Anda di sini"), untuk QR di lokasi |
| `?tilelokal` | Tile hasil render lokal di `assets/tiles/` (hanya localhost) |

Baru pertama kali? Ikuti **[Panduan Pengembang](docs/manual/PANDUAN-PENGEMBANG.md)** dari akun GitHub sampai perubahan pertama tayang.

---

## 📚 Panduan & dokumentasi

| | Dokumen | Untuk | Versi cetak |
|---|---|---|---|
| 🧭 | **[Panduan Pengembang](docs/manual/PANDUAN-PENGEMBANG.md)** | Pengembang baru: akun, perangkat, Git, menjalankan, alur kerja, Pull Request | [PDF](docs/manual/Panduan-Pengembang-Peta-Sawarna.pdf) |
| 🏡 | **[User Manual](docs/manual/USER-MANUAL.md)** | Pengelola desa / Pokdarwis: fitur peta, Google Sheets, ganti foto | [PDF](docs/manual/User-Manual-Peta-Sawarna.pdf) |
| 🛠️ | **[Technical Manual](docs/manual/TECHNICAL-MANUAL.md)** | Relawan teknis: arsitektur, resep data, ilustrasi & tile, rilis | [PDF](docs/manual/Technical-Manual-Peta-Sawarna.pdf) |
| 🎯 | [docs/PRD.md](docs/PRD.md) | Apa & mengapa: sasaran, pengguna, lingkup | — |
| 🎨 | [docs/DESIGN.md](docs/DESIGN.md) · [brand/](brand/index.html) | Tampilan, warna, huruf, aksesibilitas, brand kit | — |
| 🔗 | [docs/EMBED.md](docs/EMBED.md) · [docs/EMBED-TITIK.md](docs/EMBED-TITIK.md) | Memasang peta di situs lain, QR per titik | — |
| ✅ | [Daftar Cek Pokdarwis](docs/manual/DAFTAR-CEK-POKDARWIS.md) | Pemeriksaan isi peta bersama desa | — |
| ⚖️ | [LISENSI.md](LISENSI.md) | Lisensi kode, ilustrasi, data, dan foto | — |

---

## 🧩 Cara kerja

**Situs statis tanpa build**: `index.html` memuat `js/*.js` berurutan, semua data berupa objek JavaScript, dan peta Leaflet menampilkan ilustrasi isometrik sebagai **tile WebP** dari proyek Cloudflare Pages terpisah (batas gratis 20.000 file per proyek).

```mermaid
flowchart LR
    P["📱 Pengunjung<br/>HP / laptop"] -->|membuka| S["sawarna-smart-guide.pages.dev<br/>halaman, kode, data, foto, JPG"]
    S -->|memuat tile| T1["sawarna-tiles<br/>peta besar · Ciantir · Tg. Layar"]
    S -->|memuat tile| T2["sawarna-tiles-2<br/>Legon Pari · Goa Langir"]
    S -->|memuat tile| T3["sawarna-tiles-3<br/>Karang Bokor"]
    G["📊 Google Sheets<br/>Info Wisata Sawarna"] -->|CSV publikasi| S
    R["🐙 GitHub<br/>digitaldesasawarna"] -->|push main → deploy otomatis| S
    R -->|push repo tile → deploy| T1 & T2 & T3
    L["💻 Laptop pengembang<br/>tools/*.py · tools/*.mjs"] -->|git push| R
```

<details>
<summary><b>Diagram lengkap (gambar)</b></summary>
<br>
<img src="docs/manual/gambar/tm-01-arsitektur.png" alt="Diagram arsitektur Peta Desa Wisata Sawarna" width="820">
<br><br>
<img src="docs/manual/gambar/tm-03-alur-gambar.png" alt="Alur pembuatan gambar peta" width="820">
</details>

### Alur rilis

`main` adalah satu-satunya cabang jangka panjang dan **langsung tayang**.

```mermaid
flowchart LR
    A["✏️ Ubah<br/>di cabang sementara"] --> B["🔍 Periksa<br/>versi-aset.mjs<br/>periksa.mjs → AMAN"]
    B --> C["📱 Uji lokal<br/>375 · 800 · 1280 px<br/>ID & EN"]
    C --> D["🔀 Pull Request<br/>GitHub Actions ✓"]
    D --> E["🌐 Merge ke main<br/>= tayang ±1–3 menit"]
    B -.->|tile berubah| F["🧱 render → salin-tile.sh<br/>push repo tile<br/>cek-tile.mjs → AMAN"]
    F -.-> D
```

---

## 🤝 Ikut mengembangkan

<img src="docs/manual/gambar/pg-03-alur-git.png" alt="Alur kerja Git: cabang sementara digabung ke main" width="820">

1. Baca **[Panduan Pengembang](docs/manual/PANDUAN-PENGEMBANG.md)**, lalu [PRD](docs/PRD.md) & [DESIGN](docs/DESIGN.md).
2. `git switch -c nama-cabang` → ubah → uji di localhost.
3. `node tools/versi-aset.mjs` → `node tools/periksa.mjs` (**AMAN**).
4. Commit berbahasa Indonesia dengan awalan `feat:` / `fix:` / `docs:` / `chore:` / `tools:`.
5. Push cabang → **Pull Request** → ✓ → merge.

> [!IMPORTANT]
> **Aturan wajib:** setiap teks tampil dalam **dua bahasa** (ID & EN) dan *mobile-first*; nomor usaha hanya **dengan izin pemilik**; **tanpa** sandi/token di repo; foto hanya milik sendiri, berizin, atau CC dengan `kredit`; atribusi OpenStreetMap tetap tampil; **jangan** `git push --force` ke `main`.

---

## 🗂️ Struktur

<details>
<summary><b>Peta berkas</b></summary>

| File | Isi |
|---|---|
| `index.html` | Halaman peta (urutan `<script>` penting) |
| `css/style.css` | Tampilan (mobile-first) |
| `js/data.js` | **Semua data peta Ciantir**: batas kawasan, zona, jalur, kategori, titik layanan, nomor darurat |
| `js/popup.js` | Isi pop-up per kategori layanan |
| `js/app.js` | Logika peta (Leaflet): ilustrasi isometrik, marker kawasan bertingkat, filter, lokasi saya, mode ambil koordinat |
| `js/i18n.js` | Semua teks antarmuka ID & EN |
| `data/geografi.json` | Bentuk pantai, sungai, sawah, hutan (untuk ilustrasi) |
| `tools/gen-ilustrasi.mjs` | Generator ilustrasi peta (8 arah) → `assets/ilustrasi/peta-{arah}.svg` |
| `tools/render-tiles.mjs` | SVG → tile WebP `assets/tiles/{arah}/{z}/{x}/{y}.webp` (salinan lokal; diterbitkan lewat repo tile) |
| `tools/ilustrasi/` | Pustaka simbol tanah & sprite 2.5D |
| `js/rute.js` | Data "Cara ke Sawarna": rute kota asal → Desa Sawarna, dan info lokal tiap wisata (akses, parkir, tiket, waktu terbaik, sinyal). Perkiraan dari keterangan warga; perbarui `diperbarui` setiap kali diubah |
| `js/info-sheet.js` | Info wisata dari **Google Sheets** pengelola desa (CSV publikasi, `ALAMAT_CSV`): menimpa teks tiket/parkir/jam/akses di `js/rute.js`; gagal/kosong → data bawaan. Templat: `node tools/templat-sheet.mjs` → `docs/manual/templat-info-wisata.csv` |
| `js/iso.js` | Parameter proyeksi isometrik per arah (dibuat `gen-ilustrasi.mjs`) |
| `js/tile-dasar.js` | **Alamat tile peta** (`TILE_DASAR`, `_2`, `_3`): proyek Pages tile terpisah |
| `js/data-tanjung-layar.js` dst. | Data peta pantai lain (dibuat `tools/siapkan-<pantai>.py`) |
| `js/pilih-peta.js` | Memilih peta detail aktif dari `?peta=` |
| `tools/salin-tile.sh` | Menyalin `assets/tiles` ke repo tile lalu commit |
| `tools/versi-aset.mjs` | Tanda versi `?v=` skrip & CSS di `index.html` dari isi file (HP tidak memakai salinan lama) |
| `tools/periksa.mjs` | Pemeriksa cepat: sintaks, versi aset, data wisata, teks ID/EN, aset (juga di GitHub Actions) |
| `tools/cek-tile.mjs` | **Pemeriksa wajib sebelum ke `main`** bila tile berubah: semua tile yang dipakai situs ada di situs tile |
| `js/sawarna.js` | Peta besar Sawarna (halaman awal): ikon khas tiap wisata, pop-up wisata, pindah ke peta detail dan tombol "← Sawarna" |
| `js/ikon-wisata.js` | Ikon ilustrasi khas tiap wisata (SVG) |
| `js/iso-sawarna.js` | Parameter proyeksi peta besar (dibuat `gen-sawarna.mjs`) |
| `tools/manual/` | Pembuat gambar & PDF manual (`gambar-manual.mjs`, `buat-pdf.mjs`) |

</details>

<details>
<summary><b>Fitur kerangka peta detail</b></summary>

- Batas kawasan (kuning), zona UMKM pantai (merah), zona homestay (hijau), jalur utama (biru)
- Marker berwarna per kategori + filter kategori
- Pop-up per kategori: homestay, kuliner, sewa & jasa, tiket & parkir, toilet & ibadah, keselamatan, spot wisata, akses
- Pop-up zona: ringkasan layanan di dalam zona + tombol tampilkan layanan zona
- Tombol **Lokasi saya** (GPS), **kembali ke awal**, dan **📍 ambil koordinat** (untuk survei)

</details>

---

## 🎨 Peta ilustrasi

<details>
<summary><b>Peta detail (isometrik 8 arah)</b></summary>

Peta dasar bawaan adalah ilustrasi 2.5D bergaya peta taman wisata: tanah (jalan, zona, pantai, sungai, sawah) presisi sesuai koordinat asli, sedangkan bangunan, pohon, orang, dan kendaraan digambar "berdiri" menghadap penonton. Peta hanya memakai ilustrasi (tanpa pilihan satelit/peta jalan). Saat peta jauh, tiap kawasan (UMKM Pantai, Homestay) tampil sebagai satu marker berikon; setelah diperbesar ke zoom 18, marker kawasan hilang dan titik detail di dalamnya muncul.

Peta hanya menampilkan **wilayah Ciantir** (`pulau` di `js/data.js`) sebagai pulau yang melayang di atas awan: tebing tanah di bawah tepinya, awan di sekelilingnya, dan langit dari CSS; di luar wilayah itu gambar transparan dan peta tidak bisa digeser ke sana. Ilustrasi bergaya **isometrik** (dimetrik 2:1, ala Rod Hunt / Icograms): bangunan diekstrusi dari jejak OSM asli, dibuat untuk **8 arah pandang** (0°, 45°, … 315°). Tiap arah memakai CRS Leaflet khusus dengan matriks yang sama dengan generator, sehingga pin dan GPS tetap tepat. Arah dipilih lewat tombol kompas (slider, ±45°, 8 arah mata angin). Di panel yang sama pengunjung bisa memilih **sudut kamera** (tilt): Rendah (±22°), Sedang (30°, bawaan), atau Tinggi (±43°); tiap sudut punya set tile sendiri (`assets/tiles/{arah}-t38`, `{arah}`, `{arah}-t68`) dan pilihan diingat di perangkat pengunjung.

Ilustrasi disajikan sebagai **tile WebP** di `assets/tiles/{arah}/{z}/{x}/{y}.webp`; HP hanya mengunduh tile arah & tampilan yang sedang dilihat. Cara membuat ulang setelah mengubah zona/jalur di `js/data.js` atau bentuk alam di `data/geografi.json`:

```
python tools/siapkan-data-nyata.py  # 0. bangunan, jalan, sungai dari OpenStreetMap + warna atap dari citra (data/nyata.json)
python tools/tutupan-lahan.py       #    hutan, sawah, lahan dari citra satelit (data/tutupan.json)
node tools/gen-ilustrasi.mjs      # 1. gambar SVG per arah, sudut kamera bawaan (assets/ilustrasi/, tidak di-commit)
node tools/gen-ilustrasi.mjs --miring rendah   #    sudut kamera lain: rendah | tinggi (8 arah)
node tools/render-tiles.mjs       # 2. potong jadi tile WebP memakai Chrome/Edge headless, ±4 menit
node tools/render-tiles.mjs 225   #    (atau satu arah saja; sudut lain: 225-t38, 225-t68)
```

Foto contoh untuk kartu info (potongan ilustrasi) dibuat dengan `python tools/foto-contoh.py` → `assets/foto/`; ganti dengan foto asli hasil survei.

Hutan, sawah, dan lahan terbuka mengikuti tutupan lahan hasil `python tools/tutupan-lahan.py` (klasifikasi warna & tekstur citra satelit Esri per sel ±4 m → `data/tutupan.json`; citranya sendiri tidak disimpan). Sungai Cisawarna, bangunan, jalan, dan anak sungai di ilustrasi mengikuti data OpenStreetMap; setiap jalan yang melintasi sungai diberi jembatan (© kontributor OpenStreetMap, ODbL); warna atap disimpulkan dari citra satelit sebagai acuan saja.

Simbol tanah ada di `tools/ilustrasi/simbol.mjs`, objek berdiri (rumah, kios, pohon, orang, gapura, dll.) di `tools/ilustrasi/sprite.mjs`. Label nama tempat diatur di `js/data.js` → `label`.

</details>

<details>
<summary><b>Peta besar Sawarna</b></summary>

Halaman awal adalah pulau pesisir Desa Sawarna (satu arah pandang, 225°) dengan ikon khas tiap wisata dari `js/rute.js` (`tujuan` yang punya `lokasi`). Ketuk ikon untuk pop-up: deskripsi, tiket, waktu terbaik, petunjuk arah Google Maps, Cara ke Sawarna, dan "Lihat peta detail" untuk wisata yang punya `peta`. Tautan `?dari=` (QR) dan `?peta=ciantir` langsung membuka peta detail. Membuat ulang:

```
python tools/siapkan-sawarna.py          # 0. garis pantai, sungai, jalan, bangunan OSM (data/sawarna.json)
python tools/tutupan-lahan.py --sawarna  #    tutupan lahan kawasan Sawarna (data/tutupan-sawarna.json)
python tools/pulau-sawarna.py            #    bentuk pulau (pulau di data/sawarna.json)
node tools/gen-sawarna.mjs               # 1. SVG peta besar + js/iso-sawarna.js
node tools/render-tiles.mjs sawarna      # 2. tile WebP assets/tiles/sawarna/ (naikkan VERSI di js/sawarna.js)
```

</details>

<details>
<summary><b>Menambah data (titik survei)</b></summary>

**Titik survei (Google Earth).** Tim menandai UMKM, penginapan, dan fasilitas di proyek Google Earth "Ciantir map project". Setelah proyek diperbarui: ekspor KML (File → Export as KML file), salin nama & koordinatnya ke `data/survei-earth.json`, lalu jalankan `python tools/titik-survei.py` (menulis ulang bagian `// <survei>` di `js/data.js`; penginapan tambahan dari Google Maps ada di `data/penginapan-gmaps.json`) dan buat ulang ilustrasi: bangunan usahanya ikut tergambar dan `js/posisi-survei.js` memaskan pin tepat di atas bangunannya.

Edit `js/data.js`. Gunakan tombol 📍 di peta untuk menyalin koordinat `[lat, lng]`.
Titik bertanda `contoh: true` masih **data contoh** dan perlu diganti dengan hasil survei.
Isi `kontak.wa` / `kontak.telp` hanya dengan izin pemilik usaha.

</details>

---

## Hosting & serah terima

### Cara kerja (empat repo, empat proyek Cloudflare Pages)

| | Repo situs | Repo tile 1 | Repo tile 2 | Repo tile 3 |
|---|---|---|---|---|
| GitHub | `digitaldesasawarna/sawarna-smart-guide` | `digitaldesasawarna/sawarna-tiles` | `digitaldesasawarna/sawarna-tiles-2` | `digitaldesasawarna/sawarna-tiles-3` |
| Cloudflare Pages | `sawarna-smart-guide` → sawarna-smart-guide.pages.dev | `sawarna-tiles` → sawarna-tiles.pages.dev | `sawarna-tiles-2` → sawarna-tiles-2.pages.dev | `sawarna-tiles-3` → sawarna-tiles-3.pages.dev |
| Isi | Halaman, kode, data, ikon, JPG unduhan | Tile Ciantir, Tanjung Layar, peta besar | Tile Legon Pari, Goa Langir | Tile Karang Bokor |
| Build | Tanpa build (situs statis) | Tanpa build; preset **None**, output **/** | sama | sama |

Bukan redirect: halaman dari repo situs memuat gambar tile langsung dari situs tile (`js/tile-dasar.js`: `TILE_DASAR`,
`TILE_DASAR_2`, `TILE_DASAR_3`). Batas Cloudflare Pages gratis 20.000 file **per proyek**; pembagian folder per repo ada di
`tools/repo-tile.json`. Bila sebuah repo tile hampir penuh, buat repo tile baru (`sawarna-tiles-4`, dst.) dengan cara yang sama lalu tambahkan di
`tools/repo-tile.json` dan `js/tile-dasar.js`. Semua gratis, tanpa kartu kredit.

### Memperbarui peta (urutan wajib)

```
node tools/gen-ilustrasi.mjs [--peta tanjung-layar|legon-pari]   # 1. ilustrasi
node tools/render-tiles.mjs [--peta tanjung-layar|legon-pari]    # 2. tile → assets/tiles (tidak di-commit di repo situs)
bash tools/salin-tile.sh                              # 3. salin ke semua repo tile & commit (tools/repo-tile.json)
git -C ../sawarna-tiles push   # 4. terbitkan tile di repo yang berubah (juga -2, -3); tunggu Cloudflare ±3–5 menit
node tools/versi-aset.mjs                             # 5. tanda versi skrip/CSS dari isi file (cegah cache lama)
node tools/cek-tile.mjs                               # 6. WAJIB "AMAN" sebelum menggabungkan ke main
node tools/periksa.mjs                                # 7. sintaks, data wisata, teks ID/EN, aset (juga otomatis di GitHub Actions)
```

> [!WARNING]
> Naikkan juga tanda versi tile (`?v=` di `js/data.js`, `js/data-tanjung-layar.js`, `js/data-legon-pari.js`, `VERSI` di `js/sawarna.js`) agar HP pengunjung tidak memakai tile lama dari cache (tile disimpan 1 tahun). **Jangan menggabungkan ke `main` bila `cek-tile.mjs` menulis "TIDAK AMAN"**: peta akan tampil kosong.

### Serah terima ke desa / Pokdarwis (sebelum KKN berakhir 20 Des 2026)

Situs bergantung pada **empat repo GitHub, empat proyek Cloudflare Pages, dan (bila dipakai) satu Google Sheets info wisata**. Bila akun pemiliknya hilang, peta ikut mati.

1. **GitHub**: pastikan pengurus desa menjadi *Owner* organisasi `digitaldesasawarna` (Settings → People → peran Owner),
   minimal 2 orang. Anggota KKN boleh tetap anggota biasa atau dikeluarkan setelahnya.
2. **Cloudflare**: keempat proyek Pages (`sawarna-smart-guide`, `sawarna-tiles`, `sawarna-tiles-2`, `sawarna-tiles-3`) harus berada di akun Cloudflare milik
   desa, atau akun desa diundang sebagai *Super Administrator* (Manage Account → Members). Bila proyek dibuat di akun
   pribadi anggota KKN: buat ulang kedua proyek di akun desa dengan pengaturan di tabel atas (hubungkan repo yang sama),
   lalu hapus proyek lama. Alamat `*.pages.dev` bisa berubah: sesuaikan `js/tile-dasar.js` dan uji dengan `cek-tile.mjs`.
3. **Domain desa** (bila nanti ada): pasang di Cloudflare Pages → Custom domains untuk situs utama; bila tile juga
   memakai domain sendiri, perbarui `js/tile-dasar.js`.
4. **Kredensial**: tidak ada sandi, token, atau kunci yang disimpan di repo. Akses cukup lewat akun GitHub & Cloudflare
   desa (aktifkan verifikasi dua langkah).
5. **Data**: titik usaha, tiket, dan rute ada di `js/data.js`, `js/rute.js`, dan survei Google Earth
   (`data/survei-earth*.{json,kml}`). Nomor WhatsApp usaha hanya dengan izin pemiliknya.
6. Catat di sini nama & kontak pengurus yang memegang akun, serta tanggal serah terima:

| Akun | Dipegang oleh | Kontak | Tanggal |
|---|---|---|---|
| GitHub `digitaldesasawarna` (Owner) | | | |
| Cloudflare (proyek `sawarna-smart-guide`) | | | |
| Cloudflare (proyek `sawarna-tiles`) | | | |
| Cloudflare (proyek `sawarna-tiles-2`) | | | |
| Cloudflare (proyek `sawarna-tiles-3`) | | | |
| Google Sheets "Info Wisata Sawarna" (pemilik) | | | |

---

## 🎨 Brand kit

Panduan identitas visual ada di [`brand/index.html`](brand/index.html) (buka `/brand/` di situs).

| Path | Isi |
|---|---|
| `brand/tokens.css` | Warna, font, ukuran, sudut, bayangan (CSS variables `--sw-*`) |
| `brand/logo/` | Logo warna penuh, putih, biru, gelap + simbol (PNG transparan); `sawarna-logo-sumber.jpg` = file asli |
| `brand/ikon/` | Favicon, ikon aplikasi 192/512, maskable, apple-touch-icon |

Warna inti: ![#4677B4](https://img.shields.io/badge/Biru_Ombak-%234677B4-4677B4) ![#DF9232](https://img.shields.io/badge/Oranye_Senja-%23DF9232-DF9232) · Font: **Plus Jakarta Sans** (+ Yellowtail untuk aksen).

---

<div align="center">

**Lisensi:** kode MIT ([LICENSE](LICENSE)) · ilustrasi, peta & teks CC BY 4.0 · foto per pemotret ([LISENSI.md](LISENSI.md)) · data peta © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL)

<img src="brand/logo/logo-pokdarwis-sawarna.png" alt="Pokdarwis Desa Sawarna" height="56">&nbsp;&nbsp;
<img src="brand/logo/logo-bumdes-warna-jaya.png" alt="BUMDes Warna Jaya" height="56">&nbsp;&nbsp;
<img src="brand/logo/logo-ubhara.png" alt="Universitas Bhayangkara Jakarta Raya" height="56">&nbsp;&nbsp;
<img src="brand/logo/logo-kkn-42.png" alt="KKN Kelompok 42" height="56">

<sub>Dibuat oleh Tim KKN UBHARA 2026 · Desa Sawarna, Kec. Bayah, Kab. Lebak, Banten</sub>

</div>
