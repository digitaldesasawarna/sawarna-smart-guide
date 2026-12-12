# sawarna-smart-guide

Peta interaktif wisata **Desa Sawarna** (Lebak, Banten): peta besar Sawarna (16 tempat wisata + Kantor Desa) + peta detail **Pantai Ciantir, Tanjung Layar, Legon Pari, Goa Langir, dan Karang Bokor**, info rute "Cara ke Sawarna", panel Darurat, dan peta offline (JPG).

**Lisensi:** kode MIT ([LICENSE](LICENSE)); ilustrasi, peta & teks CC BY 4.0; foto per pemotret — rincian di [LISENSI.md](LISENSI.md).

**Panduan pengelola:** [`docs/manual/USER-MANUAL.md`](docs/manual/USER-MANUAL.md) · **Panduan teknis:** [`docs/manual/TECHNICAL-MANUAL.md`](docs/manual/TECHNICAL-MANUAL.md)

Situs: https://sawarna-smart-guide.pages.dev · Tile gambar peta: https://sawarna-tiles.pages.dev, https://sawarna-tiles-2.pages.dev, dan https://sawarna-tiles-3.pages.dev (repo terpisah, lihat [Hosting & serah terima](#hosting--serah-terima)).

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
| `js/app.js` | Logika peta (Leaflet): ilustrasi isometrik, marker kawasan bertingkat, filter, lokasi saya, mode ambil koordinat |
| `data/geografi.json` | Bentuk pantai, sungai, sawah, hutan (untuk ilustrasi) |
| `tools/gen-ilustrasi.mjs` | Generator ilustrasi peta (8 arah) → `assets/ilustrasi/peta-{arah}.svg` |
| `tools/render-tiles.mjs` | SVG → tile WebP `assets/tiles/{arah}/{z}/{x}/{y}.webp` (salinan lokal; diterbitkan lewat repo tile) |
| `tools/ilustrasi/` | Pustaka simbol tanah & sprite 2.5D |
| `js/rute.js` | Data "Cara ke Sawarna": rute kota asal → Desa Sawarna, dan info lokal tiap wisata (akses, parkir, tiket, waktu terbaik, sinyal). Perkiraan dari keterangan warga; perbarui `diperbarui` setiap kali diubah |
| `js/info-sheet.js` | Info wisata dari **Google Sheets** pengelola desa (CSV publikasi, `ALAMAT_CSV`): menimpa teks tiket/parkir/jam/akses di `js/rute.js`; gagal/kosong → data bawaan. Templat: `node tools/templat-sheet.mjs` → `docs/manual/templat-info-wisata.csv` |
| `js/iso.js` | Parameter proyeksi isometrik per arah (dibuat `gen-ilustrasi.mjs`) |
| `js/tile-dasar.js` | **Alamat tile peta** (`TILE_DASAR`): proyek Pages tile terpisah |
| `js/data-tanjung-layar.js` | Data peta Tanjung Layar (dibuat `tools/siapkan-tanjung-layar.py`) |
| `js/pilih-peta.js` | Memilih peta detail aktif dari `?peta=` |
| `tools/salin-tile.sh` | Menyalin `assets/tiles` ke repo tile lalu commit |
| `tools/versi-aset.mjs` | Tanda versi `?v=` skrip & CSS di `index.html` dari isi file (HP tidak memakai salinan lama) |
| `tools/cek-tile.mjs` | **Pemeriksa wajib sebelum ke `main`**: semua tile yang dipakai situs ada di situs tile |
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

## Peta besar Sawarna

Halaman awal adalah pulau pesisir Desa Sawarna (satu arah pandang, 225°) dengan ikon khas tiap wisata dari `js/rute.js` (`tujuan` yang punya `lokasi`). Ketuk ikon untuk pop-up: deskripsi, tiket, waktu terbaik, petunjuk arah Google Maps, Cara ke Sawarna, dan "Lihat peta detail" untuk wisata yang punya `peta`. Tautan `?dari=` (QR) dan `?peta=ciantir` langsung membuka peta detail. Membuat ulang:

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

Naikkan juga tanda versi tile (`?v=` di `js/data.js`, `js/data-tanjung-layar.js`, `js/data-legon-pari.js`, `VERSI` di `js/sawarna.js`) agar HP
pengunjung tidak memakai tile lama dari cache (tile disimpan 1 tahun). **Jangan menggabungkan ke `main` bila
`cek-tile.mjs` menulis "TIDAK AMAN"**: peta akan tampil kosong.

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

## Brand kit

Panduan identitas visual ada di [`brand/index.html`](brand/index.html) (buka `/brand/` di situs).

| Path | Isi |
|---|---|
| `brand/tokens.css` | Warna, font, ukuran, sudut, bayangan (CSS variables `--sw-*`) |
| `brand/logo/` | Logo warna penuh, putih, biru, gelap + simbol (PNG transparan); `sawarna-logo-sumber.jpg` = file asli |
| `brand/ikon/` | Favicon, ikon aplikasi 192/512, maskable, apple-touch-icon |

Warna inti: **Biru Ombak `#4677B4`** dan **Oranye Senja `#DF9232`**. Font: **Plus Jakarta Sans** (+ Yellowtail untuk aksen).
