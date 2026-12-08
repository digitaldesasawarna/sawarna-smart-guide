# PRD — Sawarna Smart Guide: Peta Wisata Interaktif Desa Sawarna

| | |
|---|---|
| **Status** | Draf v0.4 (peta besar Sawarna jadi; 5 wisata, Karang Taraje di luar lingkup; foto asli wisata) |
| **Branch** | `eksperimen-1` — peta isometrik 2.5D (8 arah × 3 sudut kamera). Dokumen ini berbeda per branch; versi branch lain ada di branch itu. |
| **Pemilik** | Tim KKN Desa Sawarna |
| **Tanggal** | 29 November 2026 |
| **Target rilis** | **6 Desember 2026** |
| **Akhir KKN** | 20 Desember 2026 |
| **Repo / hosting** | `digitaldesasawarna/sawarna-smart-guide` · Cloudflare Pages (tile ke R2 bila peta bertambah, §8) · domain desa (menyusul) |

---

## 1. Ringkasan

Sawarna Smart Guide adalah **peta wisata digital interaktif Desa Sawarna** (Lebak, Banten). Saat dibuka, pengunjung melihat **peta besar Sawarna** bergaya ilustrasi "pulau di atas awan" dengan **ikon khas tiap tempat wisata**. Mengetuk ikon membuka info wisata (foto, deskripsi, tiket masuk, rute) dan, bila tersedia, **peta detail** wisata itu: ilustrasi isometrik yang setia pada kondisi asli, dengan marker fasilitas, UMKM, dan keselamatan. Fitur **Cara ke Sawarna** memandu calon pengunjung dari kota asal (Jakarta, Rangkasbitung, Bogor, Bandung, Pelabuhan Ratu, dan sekitarnya).

Wisata yang dicakup: **Pantai Ciantir, Tanjung Layar, Pantai Legon Pari, Pantai Goa Langir, dan Pantai Karang Bokor**. Peta detail pertama adalah **Pantai Ciantir**. Peta dibuka lewat QR di lokasi atau tautan, langsung di browser HP tanpa instal aplikasi, dan tetap bisa dipakai saat sinyal hilang.

## 2. Latar belakang & masalah

- Wisata Sawarna belum punya peta kawasan yang representatif; papan informasi fisik terbatas dan tidak menunjukkan posisi pengunjung.
- Pengunjung, terutama yang baru pertama datang dan wisatawan asing, sulit mengetahui letak wisata, fasilitas, area kuliner/UMKM, dan informasi keselamatan.
- **Calon pengunjung dari kota** sulit mendapat informasi transportasi yang jelas (jalur, angkutan umum, jadwal, ongkos) dan akses tiap wisata (bisa dilalui mobil atau tidak, parkir, tiket).
- Desa membutuhkan **media digital yang memperkuat citra wisata Sawarna**: modern, rapi, dan konsisten dengan identitas visual Sawarna.
- Sinyal seluler di beberapa lokasi lemah atau tidak ada, jadi solusi harus ringan dan bisa offline.

## 3. Tujuan

| # | Tujuan | Prioritas |
|---|---|---|
| T1 | **Citra digital desa**: peta yang indah, profesional, sesuai brand Sawarna, layak dibagikan & dipamerkan | Utama |
| T2 | Pengunjung bisa **orientasi & menemukan tempat** (wisata, fasilitas, UMKM, spot) | Tinggi |
| T3 | **Membantu merencanakan perjalanan** ke tiap wisata dari kota asal | Tinggi |
| T4 | **Menghubungkan pengunjung ke UMKM** lewat WhatsApp | Tinggi |
| T5 | Menyampaikan **informasi keselamatan** pantai | Tinggi |
| T6 | Data **bisa dirawat pokdarwis tanpa coding** setelah KKN selesai | Tinggi |

## 4. Pengguna

| Pengguna | Kebutuhan utama | Catatan |
|---|---|---|
| **Calon pengunjung** (merencanakan) | Wisata apa saja yang ada, cara ke sana, lama perjalanan, ongkos, tiket | Dari Jakarta, Banten, Bogor, Bekasi, Bandung, dsb.; membuka dari rumah |
| **Wisatawan domestik** (di lokasi) | Tahu "saya di mana", fasilitas terdekat, tempat makan, info aman berenang | HP Android kelas menengah |
| **Wisatawan asing** | Sama seperti di atas, dalam bahasa Inggris; spot surfing | Banyak peselancar |
| **Pokdarwis / pengelola desa** (perawat data) | Memperbarui UMKM, nomor WA, tiket, info rute | Tidak menulis kode |
| **Pelaku UMKM** (ditampilkan) | Usahanya mudah ditemukan & dihubungi | Nomor WA **hanya dengan izin** |

## 5. Skenario penggunaan

1. **Merencanakan dari rumah**: buka tautan → peta besar Sawarna → ketuk ikon Tanjung Layar → baca deskripsi, tiket, waktu terbaik (saat air surut) → **Cara ke Sawarna**: pilih "Jakarta" → lihat rute tol, KRL + DAMRI, lama perjalanan & ongkos.
2. **Tiba di gerbang**: scan QR di Pintu Masuk Ciantir 1 → langsung ke peta detail Ciantir, arah 225° menghadap pantai, berpusat di lokasi QR.
3. **Mencari makan**: di peta detail, marker kawasan UMKM → zoom masuk → pin warung → info → **WhatsApp** atau **Petunjuk Arah**.
4. **Mencari penginapan**: marker kawasan Homestay → **"Lihat homestay di VisitSawarna"**.
5. **Sebelum berenang**: tombol keselamatan → arti bendera, arus balik, nomor darurat, jalur evakuasi.
6. **Pindah wisata**: dari peta detail kembali ke peta besar → pilih wisata lain → **Petunjuk arah dari lokasi Anda** (Google Maps).
7. **Sinyal hilang**: peta yang sudah dibuka tetap tampil; GPS tetap jalan.
8. **Pokdarwis memperbarui data**: ubah satu baris di Google Sheets → peta menampilkan data baru.

## 6. Ruang lingkup MVP (rilis 6 Desember 2026)

### F1 — Peta besar Sawarna *(sudah ada)*
- Halaman pertama: ilustrasi **ringan** pesisir Sawarna bergaya "pulau di atas awan" (garis pantai, hutan & sawah dari citra satelit, sungai, desa, jalan utama), tidak sedetail peta detail wisata.
- **Batas pulau**: pesisir dari sedikit di barat **Karang Bokor** sampai sedikit di timur **Legon Pari**; di luar itu tidak digambar.
- **Ikon ilustrasi khas** tiap wisata di lokasinya: Pantai Ciantir, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor. Ikon mengecil saat peta jauh agar tidak saling menutupi.
- Ketuk ikon → pop-up wisata (F2).

### F2 — Pop-up wisata *(sudah ada)*
- **Foto asli** wisata, **deskripsi utuh** (tidak dipotong), **harga tiket masuk**, waktu terbaik berkunjung.
- Isi kartu bisa digulir bila layar pendek; tombol selalu terlihat di bawah kartu.
- Tombol **Petunjuk arah dari lokasi Anda** → Google Maps (asal = lokasi pengunjung, tujuan = wisata).
- Tombol **Cara ke Sawarna** (F3) dengan wisata itu terpilih.
- Tombol **Lihat peta detail** bila wisata punya peta detail (MVP: Pantai Ciantir).

### F3 — Cara ke Sawarna *(versi 1 sudah ada)*
- Pilih **tujuan wisata** dan **kota asal** (Jakarta, Rangkasbitung, Bogor, Bandung, Pelabuhan Ratu; Bekasi/Tangerang/Serang mengikuti rute Jakarta).
- Kendaraan pribadi: jalur + lama perjalanan (rentang/± dan akhir pekan).
- Angkutan umum: pilihan langkah demi langkah (moda, titik naik, jadwal, lama, ongkos).
- Di Sawarna ke wisata terpilih: akses kendaraan, jalan kaki, parkir, tiket, waktu terbaik, keamanan, sinyal HP.
- Hal penting di perjalanan (jalur rawan, SPBU terakhir, bus besar tidak bisa masuk desa, ojek wisata).
- Semua angka ditandai **perkiraan dari keterangan warga** dengan tanggal pembaruan.

### F4 — Peta detail wisata: Pantai Ciantir *(sudah ada, disempurnakan)*
- Ilustrasi **isometrik** detail yang menjiplak kondisi asli (OSM + citra satelit), dibentuk sebagai **pulau di atas awan** sesuai batas wilayah Ciantir.
- **8 arah pandang** dan **3 sudut kamera** (Rendah, Sedang = bawaan, Tinggi); zoom halus.
- Hanya ilustrasi (tanpa pilihan satelit/peta jalan); peta dikunci sebatas pulau.
- Peta detail wisata lain menyusul setelah MVP (§11).

### F5 — Zona & marker (peta detail)
- **Marker kawasan bertingkat**: saat jauh tampil satu ikon per kawasan (UMKM Pantai, Homestay); saat dekat, titik detail di dalamnya muncul. Titik keselamatan selalu tampil.
- Kategori pin: Kuliner & UMKM, Sewa & Jasa, Tiket & Parkir, Toilet, Ibadah, Keselamatan, Spot Wisata, Informasi, Akses. Filter kategori.
- Homestay tanpa marker per unit; marker kawasan menaut ke visitsawarna.com.
- Titik akses & fasilitas asli: Pintu Masuk Ciantir 1 (motor) + Loket Tiket, Pintu Masuk Ciantir 2 (mobil & motor), Parkir Wisata, Masjid, Gedung TIC.

### F6 — Info tempat (pop-up titik)
- Nama, kategori, foto, deskripsi singkat, jam buka (opsional).
- **Petunjuk Arah** (Google Maps); **WhatsApp** untuk UMKM yang sudah memberi izin.
- **Tidak menampilkan harga produk UMKM/homestay.** (Harga **tiket masuk & parkir** boleh, F2/F3.)

### F7 — Info keselamatan *(statis)*
- Pos balawista, titik kumpul & jalur evakuasi tsunami, arus balik, arti warna bendera, nomor darurat (dapat ditelepon).

| Layanan | Nomor | Status |
|---|---|---|
| Panggilan darurat terpadu | **112** | Nasional resmi |
| Basarnas | **115** | Nasional resmi |
| Ambulans | **119** | Nasional resmi |
| Polisi | **110** | Nasional resmi |
| Pemadam kebakaran | **113** | Nasional resmi |
| Pos Balawista Ciantir | *contoh* | Diganti nomor asli |
| Puskesmas terdekat | *contoh* | Diganti nomor asli |

### F8 — Lokasi saya
- Titik "Anda di sini" dari GPS; pemberitahuan bila di luar wilayah.

### F9 — Dwibahasa Indonesia / Inggris
- Otomatis mengikuti bahasa HP, tombol ganti ID/EN; mencakup antarmuka, data titik, info wisata, dan Cara ke Sawarna.

### F10 — Bisa dipakai offline (PWA) *(belum)*
- Halaman, data, dan tile yang sudah dilihat tersedia tanpa sinyal; bisa ditambahkan ke layar utama. Penting untuk Legon Pari dan Goa Langir yang sinyalnya lemah.

### F10b — Peta unduhan JPG *(sudah)*
- Karena fitur offline belum bisa diandalkan, pengunjung bisa mengunduh **gambar peta** (Peta Besar Sawarna & Peta Detail Pantai Ciantir, versi ID & EN) bergaya peta kawasan bernomor: daftar tempat per kawasan, keterangan ikon, nomor darurat, QR ke website, kompas, skala, tanggal pembaruan.
- Pop-up tawaran unduh muncul sekali per perangkat saat pertama membuka website; tombol unduh selalu ada di header. Peta wisata lain menyusul setelah datanya dikumpulkan.

### F10c — Peta detail Tanjung Layar *(sedang dikerjakan, target rilis 6 Des)*
- Konsep sama dengan Pantai Ciantir, wilayah bersambung (satu pintu; di pertigaan Ciantir lurus, Tanjung Layar belok kiri). Titik dari survei Google Earth tim KKN.
- Tiket & parkir sama dengan Ciantir (Rp10.000/orang; mobil Rp25.000, motor gratis). **Jumat–Minggu mobil tidak boleh melewati jembatan gantung** (parkir di Parkir Mobil 1 & 2); hari lain boleh parkir di depan warung/lapang/homestay sesuai arahan. Dari parkir mobil atau Pintu Masuk 1: ±24 menit jalan kaki, ±7 menit motor/ojek (tarif ojek belum diketahui).

### F10d — Peta detail Pantai Legon Pari *(sedang dikerjakan, branch eksperimen-1-legonpari)*
- Konsep sama dengan Pantai Ciantir. Wilayah dari gang masuk/parkir mobil sampai Karang Taraje; **Karang Beureum & Karang Taraje** masuk ruang lingkup sebagai spot wisata (juga di peta besar). Titik dari survei Google Earth tim KKN.
- Warung & penginapan pin kecil per tempat. Animasi pembuka ke pintu awal masuk (gang gerbang awal); ikon khas perahu nelayan.
- Akses: mobil parkir di lapangan sebelum Jembatan Cisawarna (jembatan hanya motor & pejalan kaki). Dari gang gerbang awal ±22 menit jalan kaki / ±8 menit motor; dari parkir mobil ±18 / ±6 menit; jalur naik-turun. Tiket Rp10.000/orang, parkir mobil Rp25.000, motor gratis kecuali libur panjang. Tarif ojek belum diketahui.

### F10e — Peta detail Pantai Goa Langir *(sedang dikerjakan, 7 Des 2026)*
- Konsep sama dengan Legon Pari. Wilayah dari Gerbang Goa Langir di jalan raya Sawarna–Bayah dan area parkir sampai mulut goa; titik & jalur dari survei Google Earth tim KKN.
- Warung, penginapan & sewa pin kecil; gazebo, ayunan & tempat duduk hanya digambar. Animasi pembuka ke area parkir; ikon khas mulut goa karang (gambar dari pengguna menyusul).
- Dilarang berenang (ombak & arus kuat): gambar laut tanpa perenang & peselancar. Goa hanya dijelajahi saat surut.
- Tarif: parkir mobil Rp25.000, motor Rp5.000, mikrobus Rp50.000, bus Rp100.000; tiket Rp10.000/orang; camping Rp35.000.

### F10f — Peta detail Pantai Karang Bokor *(sedang dikerjakan, 8 Des 2026)*
- Konsep sama dengan Goa Langir. Wilayah dari pintu masuk di jalan raya Sawarna–Bayah sampai Karang Bokor, ujung tanjung, dan pulau karang; titik dari survei Google Earth tim KKN. Jalur setapak masih perkiraan (belum ada di OSM/KML) dan perlu dicek tim.
- Warung & fotografer pin kecil; gazebo, saung & ayunan hanya digambar. Animasi pembuka ke pintu masuk.
- Tiket Rp20.000/orang termasuk Jembatan Tanjung Beruk; parkir mobil Rp5.000, motor Rp3.000. Ada papan rawan tsunami.

### F11 — Data dari Google Sheets *(belum)*
- Pokdarwis mengelola titik (UMKM, fasilitas), tiket, dan info rute di Google Sheets; peta membaca data terbaru dan memakai salinan terakhir bila offline.

### F12 — Masuk lewat QR code
- QR di titik tertentu (Pintu 1, Pintu 2, area UMKM, pos balawista) membawa penanda `?dari=` → langsung ke peta detail, berpusat di lokasi QR, arah 225°.

### F13 — Pengukuran & umpan balik
- Analitik tanpa cookie (kunjungan & scan per QR), tautan kuesioner. Tanpa penghitungan klik WhatsApp.

## 7. Data

| Data | Sumber / pengelola | Format sekarang |
|---|---|---|
| Titik peta detail (UMKM, fasilitas, keselamatan, spot, akses) | Survei + pokdarwis | `js/data.js` → Google Sheets (F11) |
| Wisata (koordinat, deskripsi, tiket, waktu terbaik, akses) | Tim KKN + pokdarwis | `js/rute.js` (bagian `tujuan`) |
| Titik UMKM, penginapan, fasilitas peta detail (asli) | Survei tim KKN di Google Earth ("Ciantir map project") + penginapan di Google Maps | `data/survei-earth.json`, `data/penginapan-gmaps.json` → `python tools/titik-survei.py` → `js/data.js`; posisi pin di atas bangunan → `js/posisi-survei.js` (dibuat `gen-ilustrasi.mjs`) |
| Foto wisata | Tim KKN | `assets/foto/wisata/{id}.webp` (640×400) |
| Peta besar: garis pantai, sungai, jalan, bangunan, tutupan lahan, bentuk pulau | OSM + klasifikasi citra | `data/sawarna.json`, `data/tutupan-sawarna.json` |
| Rute dari kota asal | Keterangan warga (perkiraan) | `js/rute.js` (bagian `asal`, `peringatan`) |
| Batas pulau, jalur pintu masuk, jembatan, bangunan khusus | Koordinat dari pengguna + OSM | `js/data.js` (dikelola pengembang) |
| Bangunan, jalan, sungai | OpenStreetMap (ODbL) | `data/nyata.json` |
| Tutupan lahan (hutan, sawah, lahan) | Klasifikasi citra satelit (citra tidak disimpan) | `data/tutupan.json` |

Kolom titik: `id`, `kategori`, `nama`/`nama_en`, `lat`, `lng`, `deskripsi`/`deskripsi_en`, `whatsapp` (**hanya dengan izin**), `jam`, `foto`, `aktif`.

**Tahap data:** (1) data contoh → (2) survei & keterangan warga → (3) data asli + izin pemilik usaha.

## 8. Kebutuhan non-fungsional

| Aspek | Target |
|---|---|
| Perangkat | Mobile-first; HP Android kelas menengah & iPhone; tetap baik di laptop |
| Kecepatan | Tampilan pertama < 3 detik di 4G; unduhan awal < 1,5 MB |
| Offline | Peta, data, tile yang sudah dilihat tersedia tanpa sinyal |
| Aksesibilitas | Kontras WCAG AA; target sentuh ≥ 44 px; keyboard & pembaca layar |
| Privasi | Tanpa akun & cookie pelacak; nomor WA hanya dengan izin |
| Brand | Brand kit Sawarna (`brand/`) |
| Biaya | Gratis dioperasikan setelah KKN (pokdarwis tidak menanggung tagihan rutin selain domain) |
| Hosting | Cloudflare Pages Free: **maks. 20.000 file**, 25 MiB per file, bandwidth tidak dibatasi. Tile peta kini di proyek Pages terpisah `sawarna-tiles.pages.dev` (repo `sawarna-tiles`, ±18.700 file: Ciantir 24 tampilan + Tanjung Layar 8 tampilan + peta besar); situs utama ±300 file, peta besar ±440 file → bila peta detail bertambah, tile dipindah ke **Cloudflare R2** (gratis 10 GB) atau digabung per tampilan |
| Repo | Tile tidak terus menambah riwayat git tanpa batas (riwayat saat ini ±380 MB) |

## 9. Ukuran keberhasilan

| Metrik | Cara ukur | Target awal |
|---|---|---|
| Kunjungan & scan QR | Analitik tanpa cookie, per titik QR | *setelah minggu pertama* |
| Pemakaian Cara ke Sawarna | Jumlah pembukaan panel (tanpa data pribadi) | *ditentukan* |
| Cakupan data | UMKM & fasilitas terdata | *setelah survei* |
| Kepuasan | Kuesioner singkat | *ditentukan* |

## 10. Jadwal

| Tanggal | Kegiatan |
|---|---|
| 26–28 Nov | Peta detail Ciantir (isometrik, pulau, 8 arah × 3 sudut), Cara ke Sawarna v1, PRD v0.3 & DESIGN v0.7 |
| 28–29 Nov | **Selesai:** peta besar Sawarna + ikon khas + pop-up wisata (foto asli), koordinat Karang Bokor, batas pulau sampai Karang Bokor |
| 30 Nov – 1 Des | Survei: koordinat UMKM, foto titik layanan, izin WA |
| 2–4 Des | Google Sheets, offline (PWA), keputusan hosting (R2), analitik, uji di beberapa HP |
| 5 Des | Uji coba lapangan, pasang QR, perbaikan akhir |
| **6 Des** | **Rilis** |
| 7–20 Des | Sosialisasi; umpan balik; serah terima akses (Sheets, Cloudflare, domain) ke pokdarwis |

## 11. Di luar cakupan (tidak dikerjakan dulu)

- **Karang Taraje** dan wisata lain di luar lima wisata yang dicakup.
- Peta detail isometrik untuk wisata selain Ciantir (fase berikutnya; peta besar sudah menampilkan semua wisata).
- Pemesanan & pembayaran online; akun/login, favorit, ulasan.
- Navigasi rute langkah demi langkah di dalam aplikasi (cukup Google Maps).
- Harga produk UMKM & homestay; marker homestay di luar hasil survei (homestay lain lewat visitsawarna.com).
- Status keselamatan harian; gamifikasi.
- Jadwal angkutan real-time.

## 12. Risiko & pertanyaan terbuka

| # | Hal | Catatan |
|---|---|---|
| R1 | Waktu terbatas | Prioritas: F1–F3, F5–F7, F9; F10–F13 versi sederhana |
| R2 | Batas 20.000 file Cloudflare Pages | Keputusan hosting tile (R2 / gabung / kurangi tampilan) sebelum peta detail ke-2 |
| R3 | Riwayat git membengkak karena tile | Pindahkan tile keluar repo bersama keputusan R2 |
| R4 | Data rute & ongkos berubah | Ditandai perkiraan + tanggal; dirawat pokdarwis |
| R5 | Izin nomor WhatsApp | Formulir izin saat survei |
| P1 | Nama domain desa (.desa.id atau lainnya) | Sementara `*.pages.dev` |
| P2 | Nomor Pos Balawista & Puskesmas | Sementara contoh |
| P4 | Konfirmasi koordinat wisata selain Karang Bokor | Sementara dari OSM |
| P5 | Jembatan desa: mobil bisa lewat Pintu 2 atau tidak? | Keterangan warga & pengguna berbeda |
| P7 | Judul program KKN | Usulan: "Pengembangan Digitalisasi Informasi Wisata Sawarna melalui Peta Interaktif 2D Berbasis QR Code"; pertimbangkan "Berbasis Web dan QR Code" karena peta diakses lewat web dan QR hanya pintu masuk |

## 13. Keputusan yang sudah diambil

- Cakupan: **Desa Sawarna** — peta besar dengan 5 wisata (Ciantir, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor); peta detail pertama Ciantir. Karang Taraje & Karang Beureum ditambahkan ke ruang lingkup (4 Des 2026) sebagai bagian peta detail Legon Pari.
- Koordinat Karang Bokor: **-6.97797, 106.27875** (dari tim). Pulau peta besar berakhir di Karang Bokor (barat) dan Legon Pari (timur).
- Pop-up wisata memakai **foto asli** dan menampilkan **deskripsi utuh**.
- Peta besar: **ilustrasi ringan** bergaya pulau di atas awan + **ikon ilustrasi khas** tiap wisata.
- Peta detail: isometrik (ala Rod Hunt / Icograms), setia pada OSM & citra satelit; **pulau di atas awan** sesuai batas wilayah dari pengguna (+ alur sungai sampai muara); tepi laut berupa **air terjun**; laut ±95 m dengan peselancar & kapal.
- 8 arah pandang; **3 sudut kamera** (bawaan = Sedang, 30°); arah bawaan 225° menghadap pantai.
- Hanya ilustrasi; pilihan Satelit/Peta jalan **dihapus**.
- **Harga tiket masuk & parkir ditampilkan**; harga produk UMKM/homestay tetap tidak.
- **Cara ke Sawarna per wisata** (data antarkota ditulis sekali, ditampilkan per wisata); angka berupa rentang/±, sumber keterangan warga.
- Petunjuk arah memakai **Google Maps dari lokasi pengunjung**.
- Pintu Masuk Ciantir 1 (motor) satu titik dengan Loket Tiket; Pintu Masuk Ciantir 2 (mobil & motor); Parkir Wisata; jalur dari kedua pintu sesuai koordinat pengguna.
- Bangunan khusus digambar sesuai foto/koordinat: masjid, Gedung TIC (aula), panggung bertribun, tulisan PANTAI CIANTIR, minimarket & jembatan biru di Pintu 1.
- Tanpa gamifikasi; tanpa direktori UMKM penuh; UMKM via WhatsApp (dengan izin); homestay → visitsawarna.com; tanpa hitung klik WA.
- **Titik UMKM & penginapan asli** dari survei Google Earth tim KKN (30 Nov 2026): 54 UMKM dan 5 penginapan, ditambah 29 penginapan dari Google Maps (`data/penginapan-gmaps.json`) → 34 penginapan (kategori baru **Penginapan**), plus toilet, loket, parkir, pos penjaga pantai; bangunan usahanya digambar di titik itu pada ilustrasi dan pin dipaskan tepat di atas bangunannya. Bendera pantai tidak dijadikan pin (bisa berpindah).
- Data dirawat pokdarwis (Google Sheets); akun Sheets & Cloudflare diserahkan ke pokdarwis.
- Nomor darurat: nasional resmi (112, 115, 119, 110, 113); nomor lokal contoh sampai survei.
- Biaya operasional setelah KKN: gratis (Cloudflare) kecuali domain.
