# sawarna-smart-guide

Peta interaktif kawasan wisata **Pantai Ciantir, Desa Sawarna** (Lebak, Banten).

## Menjalankan

Buka `index.html` langsung di browser, atau jalankan server lokal:

```
python -m http.server 5173
```

lalu buka http://localhost:5173

## Struktur

| File | Isi |
|---|---|
| `index.html` | Halaman peta |
| `css/style.css` | Tampilan (mobile-first) |
| `js/data.js` | **Semua data peta**: batas kawasan, zona, jalur, kategori, titik layanan |
| `js/popup.js` | Isi pop-up per kategori layanan |
| `js/app.js` | Logika peta (Leaflet): ilustrasi 2D, marker kawasan bertingkat, filter, lokasi saya, mode ambil koordinat |
| `data/geografi.json` | Bentuk pantai, sungai, sawah, hutan (untuk ilustrasi) |
| `tools/gen-ilustrasi.mjs` | Generator ilustrasi peta 2D → `assets/ilustrasi/peta-2d.svg` (`--iso`: versi isometrik lama) |
| `tools/render-tiles.mjs` | SVG → tile WebP `assets/tiles/{arah}/{z}/{x}/{y}.webp` |
| `tools/ilustrasi/` | Pustaka simbol tanah & sprite 2.5D |
| `js/rute.js` | Data "Cara ke Sawarna": rute kota asal → Desa Sawarna, dan info lokal tiap wisata (akses, parkir, tiket, waktu terbaik, sinyal). Perkiraan dari keterangan warga; perbarui `diperbarui` setiap kali diubah |
| `js/iso.js` | Parameter proyeksi peta (dibuat `gen-ilustrasi.mjs`) |
| `js/sawarna.js` | Peta besar Sawarna (halaman awal): ikon khas tiap wisata, pop-up wisata, pindah ke peta detail Ciantir dan tombol "← Sawarna" |
| `js/ikon-wisata.js` | Ikon ilustrasi khas tiap wisata (SVG) |
| `js/iso-sawarna.js` | Parameter proyeksi peta besar (dibuat `gen-sawarna.mjs`) |

## Fitur kerangka

- Batas kawasan (kuning), zona UMKM pantai (merah), zona homestay (hijau), jalur utama (biru)
- Marker berwarna per kategori + filter kategori
- Pop-up per kategori: homestay, kuliner, sewa & jasa, tiket & parkir, toilet & ibadah, keselamatan, spot wisata, akses
- Pop-up zona: ringkasan layanan di dalam zona + tombol tampilkan layanan zona
- Tombol **Lokasi saya** (GPS), **kembali ke awal**, dan **📍 ambil koordinat** (untuk survei)

## Peta ilustrasi

**Eksperimen-2: peta 2D tampak atas.** Peta dasar adalah ilustrasi datar bergaya peta wisata, dilihat dari atas dengan **utara di atas**: tanah (jalan, pantai, sungai, sawah, hutan) presisi sesuai koordinat asli, bangunan digambar sebagai atap dari jejak OSM (atap pelana dua warna, bayangan lembut ke tenggara), pohon sebagai tajuk bulat, kelapa sebagai pelepah bintang, payung pantai, perahu, dan peselancar sebagai simbol tampak atas (`tools/ilustrasi/datar.mjs`). Peta hanya memakai ilustrasi (tanpa pilihan satelit/peta jalan). Saat peta jauh, tiap kawasan (UMKM Pantai, Homestay) tampil sebagai satu marker berikon; setelah diperbesar, marker kawasan hilang dan titik detail di dalamnya muncul. Pin titik berukuran tetap 22 px; zoom masuk sampai 20,5.

Peta hanya menampilkan **wilayah Ciantir** (`pulau` di `js/data.js`) sebagai pulau di atas langit: bayangan lembut, tepi putih tipis, dan awan di sekelilingnya; di luar wilayah itu gambar transparan dan peta tidak bisa digeser ke sana. Hanya ada **satu tampilan** (`assets/tiles/2d/`, ±340 tile), sehingga tombol kompas hanya penunjuk utara (diketuk = kembali ke tampilan awal). Versi isometrik 2.5D (8 arah × 3 sudut kamera, ±6.200 tile) masih bisa dibuat dengan `node tools/gen-ilustrasi.mjs --iso` dan ada di branch `eksperimen-1`.

Ilustrasi disajikan sebagai **tile WebP** di `assets/tiles/2d/{z}/{x}/{y}.webp`. Cara membuat ulang setelah mengubah zona/jalur di `js/data.js` atau bentuk alam di `data/geografi.json`:

```
python tools/siapkan-data-nyata.py  # 0. bangunan, jalan, sungai dari OpenStreetMap + warna atap dari citra (data/nyata.json)
python tools/tutupan-lahan.py       #    hutan, sawah, lahan dari citra satelit (data/tutupan.json)
node tools/gen-ilustrasi.mjs        # 1. gambar SVG 2D (assets/ilustrasi/peta-2d.svg, tidak di-commit) + js/iso.js + js/posisi-survei.js
node tools/render-tiles.mjs 2d      # 2. potong jadi tile WebP memakai Chrome/Edge headless (naikkan ?v= tile di js/data.js)
```

Foto contoh untuk kartu info (potongan ilustrasi) dibuat dengan `python tools/foto-contoh.py` → `assets/foto/`; ganti dengan foto asli hasil survei.

Hutan, sawah, dan lahan terbuka mengikuti tutupan lahan hasil `python tools/tutupan-lahan.py` (klasifikasi warna & tekstur citra satelit Esri per sel ±4 m → `data/tutupan.json`; citranya sendiri tidak disimpan). Sungai Cisawarna, bangunan, jalan, dan anak sungai di ilustrasi mengikuti data OpenStreetMap; setiap jalan yang melintasi sungai diberi jembatan (© kontributor OpenStreetMap, ODbL); warna atap disimpulkan dari citra satelit sebagai acuan saja.

Simbol tanah ada di `tools/ilustrasi/simbol.mjs`, simbol tampak atas (atap, tajuk pohon, payung, perahu) di `tools/ilustrasi/datar.mjs`; objek berdiri isometrik lama di `tools/ilustrasi/sprite.mjs`. Label nama tempat diatur di `js/data.js` → `label`.

## Peta besar Sawarna

Halaman awal adalah pulau pesisir Desa Sawarna (2D tampak atas, utara di atas) dengan ikon khas tiap wisata dari `js/rute.js` (`tujuan` yang punya `lokasi`). Ketuk ikon untuk pop-up: deskripsi, tiket, waktu terbaik, petunjuk arah Google Maps, Cara ke Sawarna, dan "Lihat peta detail" untuk wisata yang punya `peta`. Tautan `?dari=` (QR) dan `?peta=ciantir` langsung membuka peta detail. Membuat ulang:

```
python tools/siapkan-sawarna.py          # 0. garis pantai, sungai, jalan, bangunan OSM (data/sawarna.json)
python tools/tutupan-lahan.py --sawarna  #    tutupan lahan kawasan Sawarna (data/tutupan-sawarna.json)
python tools/pulau-sawarna.py            #    bentuk pulau (pulau di data/sawarna.json)
node tools/gen-sawarna.mjs               # 1. SVG peta besar + js/iso-sawarna.js
node tools/render-tiles.mjs sawarna      # 2. tile WebP assets/tiles/sawarna/ (naikkan VERSI di js/sawarna.js)
```

## Menambah data

**Titik survei (Google Earth).** Tim menandai UMKM, penginapan, dan fasilitas di proyek Google Earth "Ciantir map project". Setelah proyek diperbarui: ekspor KML (File → Export as KML file), salin nama & koordinatnya ke `data/survei-earth.json`, lalu jalankan `python tools/titik-survei.py` (menulis ulang bagian `// <survei>` di `js/data.js`; penginapan tambahan dari Google Maps ada di `data/penginapan-gmaps.json`) dan buat ulang ilustrasi: bangunan usahanya ikut tergambar dan `js/posisi-survei.js` memaskan pin tepat di atas bangunannya.

Edit `js/data.js`. Gunakan tombol 📍 di peta untuk menyalin koordinat `[lat, lng]`.
Titik bertanda `contoh: true` masih **data contoh** dan perlu diganti dengan hasil survei.
Isi `kontak.wa` / `kontak.telp` hanya dengan izin pemilik usaha.

## Brand kit

Panduan identitas visual ada di [`brand/index.html`](brand/index.html) (buka `/brand/` di situs).

| Path | Isi |
|---|---|
| `brand/tokens.css` | Warna, font, ukuran, sudut, bayangan (CSS variables `--sw-*`) |
| `brand/logo/` | Logo warna penuh, putih, biru, gelap + simbol (PNG transparan); `sawarna-logo-sumber.jpg` = file asli |
| `brand/ikon/` | Favicon, ikon aplikasi 192/512, maskable, apple-touch-icon |

Warna inti: **Biru Ombak `#4677B4`** dan **Oranye Senja `#DF9232`**. Font: **Plus Jakarta Sans** (+ Yellowtail untuk aksen).
