# DESIGN — Sawarna Smart Guide: Peta Wisata Interaktif Desa Sawarna

| | |
|---|---|
| **Status** | v0.8 (peta besar Sawarna jadi: 5 wisata, foto asli, pop-up utuh; Karang Taraje dihapus) |
| **Branch** | `eksperimen-1` — peta isometrik 2.5D (8 arah × 3 sudut kamera). Dokumen ini berbeda per branch; versi branch lain ada di branch itu. |
| **Tanggal** | 29 November 2026 |
| **Acuan** | [`docs/PRD.md`](PRD.md) v0.4 · brand kit [`brand/`](../brand/index.html) · token [`brand/tokens.css`](../brand/tokens.css) |

Dokumen ini menjelaskan **bagaimana** produk terlihat dan terasa. **Apa** yang dibuat dan **mengapa** ada di PRD.

---

## 1. Prinsip desain

1. **Peta adalah bintangnya.** Ilustrasi tampil penuh layar; antarmuka tipis, tenang, tidak berebut perhatian dengan peta.
2. **Bersih & nyaman dilihat, berjiwa pesisir.** *Clean design*: banyak ruang kosong, sedikit warna, hierarki teks jelas, tanpa kesan kartun pada antarmuka; diperkaya detail halus bertema pantai (§2.1).
3. **Nyata, bukan karangan.** Peta detail setia pada kondisi asli (OSM, citra satelit, foto & koordinat survei): yang terlihat di peta ada di lapangan, di tempat yang sama.
4. **Dua tingkat cerita.** Peta besar Sawarna = **gambaran & pilihan** (ringan, ikonik); peta detail wisata = **orientasi di lokasi** (detail, presisi).
5. **Sekali ketuk.** Info penting (wisata, rute, tiket, WhatsApp, keselamatan) tercapai dengan satu atau dua ketukan.
6. **Nyaman di pantai & tahan sinyal lemah.** Kontras tinggi, tombol ≥ 44 px, satu tangan; ringan dan bisa offline.

## 2. Fondasi visual

Antarmuka memakai **brand kit Sawarna** (`brand/tokens.css`, variabel `--sw-*`) secara **hemat**: dasar netral, satu warna aksen, warna kategori hanya sebagai penanda kecil.

| Unsur | Ketentuan |
|---|---|
| Permukaan | **Buih** `#F7FBFC` & putih; permukaan sekunder **Pasir Terang** `#FBF6EC`; panel mengambang 92–95% |
| Teks | Tinta `--sw-tinta` untuk judul/isi, abu `--sw-abu-500` untuk keterangan |
| Aksen (satu saja) | Biru Ombak `--sw-biru-600` untuk tombol utama, status aktif, tautan. Oranye Senja hanya di logo & penanda kecil |
| Warna kategori | Kecil saja: titik di chip, lingkaran pin, lingkaran marker kawasan |
| Garis & bayangan | Garis 1 px `--sw-abu-200`; bayangan lembut berlapis |
| Sudut | 12 px (kartu, panel), 16–20 px (lembar), 999 px (chip, tombol bulat, pin) |
| Jarak | Kelipatan 4/8 px; ruang dalam kartu 16 px |
| Huruf | Plus Jakarta Sans: 400 (isi), 600 (label, tombol), 700 (judul) |
| Ukuran huruf | Judul 17 px · isi 14 px · keterangan 12–13 px · chip/tombol 13–14 px |
| Ikon antarmuka | Ikon garis SVG, satu warna, sudut membulat; **tanpa emoji** |
| Tema | Terang saja; latar peta berupa **langit biru muda** |

### Warna kategori (pin peta detail)

| Kategori | Warna | Ikon |
|---|---|---|
| Kuliner & UMKM | `#C9822B` | toko |
| Penginapan | `#4E9F6A` | rumah |
| Sewa & Jasa | `#2A8FA5` | papan selancar |
| Tiket & Parkir | `#6E5AA8` | tiket |
| Toilet | `#6B7A8F` | toilet |
| Ibadah | `#7A7F22` | masjid (kubah) |
| Keselamatan | `#C94545` | pelampung |
| Spot Wisata | `#BF5A8C` | kamera |
| Informasi | `#2F8F74` | i (lingkaran) |
| Akses | `#3F6DA6` | gerbang |

Marker kawasan (warna dari pengguna, 1 Des 2026): UMKM Pantai `#F8C111` (toko, **ikon gelap `#3A2C00`** agar terbaca di kuning, kontras 8,2:1), Homestay `#21A58E` (rumah, ikon putih 3,07:1). Batas wilayah Homestay mengikuti area yang ditandai pengguna di peta.

### 2.1 Sentuhan tema pesisir & pantai

Detail kecil yang terasa, bukan terlihat ramai: pasir, buih, air dangkal, kaca laut, tali kapal, senja. Aturan: maksimal **satu** sentuhan pesisir per komponen; tekstur ≤ 6% hanya di permukaan besar; motif berupa garis tipis; tidak mengorbankan kontras, ukuran sentuh, atau kecepatan.

| Aspek | Elemen | Diterapkan di |
|---|---|---|
| Warna | Buih, Pasir Terang, Air Dangkal `--sw-biru-50`, Kaca Laut `#D6ECE8`, Senja (penanda kecil) | Panel, chip aktif, kotak info |
| Bentuk | Tepi atas lembar berbentuk **ombak halus**; sudut kerikil 12–16 px | Lembar keselamatan, lembar rute |
| Tekstur | Butiran pasir sangat halus | Lembar besar, layar pembuka |
| Gerak | Riak saat diketuk; panel naik lembut; lokasi saya berdenyut; marker membesar halus mengikuti zoom | Tombol, panel, marker |
| Peta | Label laut & sungai miring dengan jarak huruf lebar seperti **peta bahari**; langit & awan di sekitar pulau | Label, latar peta |
| Bahasa | Sapaan & pesan hangat bernuansa pantai, tetap singkat | Pembuka, toast |

**Yang dihindari:** ikon emoji, font huruf sambung, foto di belakang teks, animasi terus-menerus di atas peta.

## 3. Tata letak

### HP (utama)

```
┌──────────────────────────────┐
│ ┌──────────────────────────┐ │  ← kartu header putih: logo · nama peta · ID|EN
│ │ ◐ Pantai Ciantir    ID EN│ │     (peta besar: "Sawarna")
│ └──────────────────────────┘ │
│ (Semua)(• Kuliner)(• Sewa) → │  ← chip filter (hanya peta detail)
│                              │
│     ☁  pulau di atas awan ☁ ( ⛑ )│  ← keselamatan (ikon merah)
│                         ( ⊕ )│  ← kompas & sudut kamera
│                         ( ◎ )│  ← lokasi saya
│ [🚌 Cara ke Sawarna]         │  ← tombol berteks, kiri bawah
└──────────────────────────────┘
```

- Tombol mengambang kanan: **putih, ikon gelap, 44 px, jarak sama**; hanya keselamatan yang berikon merah. Zoom dengan cubit (tanpa +/− di HP).
- **"Cara ke Sawarna"**: kapsul putih berikon bus + teks biru, kiri bawah, selalu terlihat di kedua peta.
- Tidak ada tombol lapisan (peta hanya ilustrasi).
- Atribusi kecil abu di kanan bawah.

### Laptop / layar lebar
- Kartu header di kiri atas (±420 px), chip di bawahnya; tombol kanan bawah + zoom +/−.
- Lembar (keselamatan, Cara ke Sawarna) menjadi **kartu di kanan atas** (380–420 px).

## 4. Komponen

### 4.1 Layar pembuka
Logo Sawarna memudar masuk ±1 detik (bisa dilewati); peta dimuat di belakang. "Kurangi gerakan": logo diam ±0,5 detik.

### 4.2 Header
Kartu putih satu baris: simbol logo 24 px, **nama peta** (600), sakelar **ID | EN**. Nama peta: **"Desa Wisata Sawarna"** di peta besar, **"Pantai Ciantir"** di peta detail. Di peta detail, tombol kapsul **← Sawarna** di awal header kembali ke peta besar (§4.15).

### 4.3 Chip filter (peta detail)
Chip putih, garis tipis, **titik warna kategori**; aktif = Air Dangkal + garis & teks biru. Ketuk pertama → fokus satu kategori; berikutnya → tambah/kurangi.

### 4.4 Pin marker (peta detail)
- **Lingkaran 32 px** warna kategori, ikon garis putih 17 px, bingkai putih 2 px, bayangan halus.
- **Ukuran mengikuti zoom secara bertahap** (±0,8× saat jauh → ±1,1× saat dekat), transisi 250 ms selaras animasi zoom.
- Terpilih: membesar 1,28× + cincin riak. Pin selalu tegak di semua arah & sudut kamera.

### 4.5 Pop-up info tempat (peta detail)
Kartu putih di atas pin (maks 300 px): foto 16:9 → titik warna + kategori → nama (17 px, 700) → deskripsi & jam → tombol **Petunjuk Arah** (biru penuh) dan **WhatsApp** (bergaris, ikon hijau; hanya dengan izin). Tanpa harga produk.

### 4.6 Marker kawasan bertingkat
- Saat peta jauh (zoom < ±17,75): satu **lingkaran ikon 48 px** berwarna kawasan dengan bingkai putih 3 px dan **ekor penunjuk** ke bawah; **tanpa teks** (nama di tooltip & label aksesibel).
- Saat dekat: marker kawasan **memudar hilang**, pin di dalam kawasan **memudar muncul** (200 ms). Pin keselamatan selalu tampil.
- UMKM: ketuk → zoom masuk ke kawasan. Homestay: ketuk → kartu dengan **"Lihat homestay di VisitSawarna"**.

### 4.7 Tombol & lembar keselamatan
Tombol putih ikon pelampung merah (teratas di tumpukan). Lembar: arti bendera, arus balik, evakuasi ("Tunjukkan jalur di peta"), nomor darurat dengan tombol telepon.

### 4.8 Kompas, arah pandang & sudut kamera
- Tombol kompas putih, jarum utara merah tipis.
- Panel: derajat & nama arah, slider 8 posisi, ±45°, 8 arah mata angin; **Sudut kamera: Rendah · Sedang · Tinggi** (bawaan Sedang). Pilihan sudut diingat di perangkat.
- Ketuk dua kali kompas = kembali ke 225° & sudut Sedang.

### 4.9 Lokasi saya · 4.10 Toast · 4.11 Offline · 4.12 Alat survei
Seperti sebelumnya: titik biru berdenyut; toast kapsul gelap 2–3 detik; teks "Offline" di header; tombol ambil koordinat hanya selama survei.

### 4.13 Lembar "Cara ke Sawarna"
- Dibuka dari tombol kiri bawah atau dari pop-up wisata (tujuan sudah terpilih).
- Isi berurutan, tiap bagian dipisah garis tipis & judul kecil berhuruf kapital:
  1. **Tujuan wisata**: chip pilihan (Ciantir, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor).
  2. **Berangkat dari**: chip kota (Jakarta, Rangkasbitung, Bogor, Bandung, Pelabuhan Ratu) + catatan kota sekitar.
  3. **Mobil / motor pribadi** (ikon arah): jalur & **lama perjalanan** (ikon jam, angka tabular).
  4. **Angkutan umum** (ikon bus): "Pilihan 1 · …", langkah bernomor.
  5. **Di Sawarna: ke {wisata}**: daftar istilah (Akses, Parkir, Tiket masuk, Waktu terbaik, Keamanan, Sinyal HP).
  6. Tombol utama penuh lebar **"Petunjuk arah dari lokasi Anda"** (ikon lokasi + ikon tautan luar), keterangan "Membuka Google Maps".
  7. **"Hal penting di perjalanan"** (bisa dibuka-tutup).
  8. Catatan kecil: "Waktu & ongkos perkiraan dari keterangan warga, diperbarui {tanggal}."
- Chip terpilih: Air Dangkal + garis biru 1,5 px. Fokus tetap pada chip yang baru diketuk.

### 4.14 Peta besar Sawarna & ikon khas wisata
- **Gaya peta**: ilustrasi **ringan** pesisir Sawarna sebagai pulau di atas awan (bahasa visual sama dengan peta detail: langit, awan, tebing tanah, air terjun di tepi laut), tetapi **sederhana**: garis pantai & ombak, bukit hijau bertekstur lembut, Sungai Cisawarna, sebaran desa sebagai kelompok atap kecil, jalan utama Sawarna–Bayah. Tanpa bangunan satu per satu. **Jalan utama Sawarna–Bayah dipertegas** (pengguna, 8 Des 2026): bayangan, tepi gelap tebal, badan aspal abu, garis tengah kuning putus-putus; pohon & rumah yang gambarnya menutupi jalan utama di layar disingkirkan (tile `?v=sw9`).
- **Wilayah**: pesisir dari sedikit di barat **Karang Bokor** sampai sedikit di timur **Legon Pari** (satu arah pandang, 225°); di luar itu langit & awan. Zoom terjauh menampilkan seluruh pulau.
- **Ikon ilustrasi khas** (bukan ikon garis): gambar kecil berwarna 92 px, berdiri tegak di lokasi wisata, dengan **kapsul nama** putih di bawahnya. Skala ikon mengikuti zoom (0,45× saat jauh → 1,15× saat dekat) agar tidak saling menutupi:

  | Wisata | Ciri khas yang digambar |
  |---|---|
  | Pantai Ciantir | Hamparan **pasir putih** melengkung, ombak & papan selancar |
  | Tanjung Layar | **Dua batu karang kembar** menjulang seperti layar kapal |
  | Legon Pari | Teluk tenang, perahu nelayan, matahari terbit |
  | Goa Langir | **Mulut gua karang** di tepi laut |
  | Karang Bokor | Bongkah karang besar dengan ombak memecah |

- Ikon membesar halus saat disorot (1,06×) dan saat terpilih (1,1×). Ikon bisa difokus dengan keyboard (Enter/Spasi membuka pop-up).
- **Pop-up wisata** (kartu seperti §4.5; diringkas pengguna 8 Des 2026: lebar 264 px, foto setinggi 124 px, judul 16 px, deskripsi & tombol 13 px, tombol 38 px berlabel satu baris; foto & teks menggulir di dalam kartu dengan scrollbar tipis, **tombol aksi di bawah kartu di luar area gulir** (tidak melayang di atas teks); tombol tutup × = dua garis CSS tepat di tengah lingkaran, berlaku untuk semua kartu pop-up):
  1. **Foto asli** 2:1 di atas (ikon ilustrasi tampil sebagai cadangan bila foto gagal dimuat).
  2. Nama (17 px, 700) → **deskripsi utuh** (tidak dipotong) → info kecil: **Tiket masuk** · **Waktu terbaik**.
  3. Tombol: utama penuh lebar **"Petunjuk arah dari lokasi Anda"**; di bawahnya dua tombol bergaris berdampingan **"Cara ke Sawarna"** dan (bila ada) **"Lihat peta detail"**.
  4. Tinggi kartu maks. layar − 172 px; bila isi lebih panjang, kartu **bisa digulir** dan **baris tombol tetap menempel di bawah** (latar putih + bayangan tipis di atasnya).
  5. Saat pop-up terbuka, peta boleh bergeser keluar batas agar kartu tidak terpotong header atau tombol mengambang.

### 4.14b Mudah dipahami pengunjung awam & wisatawan asing (4 Des 2026)
Hasil tinjauan dengan sudut pandang orang tua yang awam teknologi dan wisatawan asing di HP 375 px:
- **Deretan kartu foto wisata** menempel di bawah peta besar ("Pilih tempat wisata"): semua wisata (urutan `js/rute.js`) dengan foto & nama; ketuk = buka kartu wisata yang sama dengan ketuk ikon di peta (peta digeser bila ikon di luar layar, zoom tetap). Kartu berikutnya mengintip di tepi kanan sebagai tanda bisa digeser. Tombol "Cara ke Sawarna", tombol kanan, dan atribusi naik di atas deretan (`--tinggi-dw`, diukur JS). Laptop: deretan di kiri bawah; HP lanskap: kartu lebih kecil, nama satu baris. Deretan bisa **disembunyikan** (tombol "Sembunyikan" / "Tampilkan tempat wisata" di samping judul, `aria-expanded`); pilihan diingat per perangkat.
- **Tombol + / − juga di HP** (tidak semua pengunjung bisa mencubit layar), di peta besar dan peta detail.
- **Tombol keselamatan bertulisan "Darurat" / "Emergency"** (ikon pelampung saja tidak dipahami); nama aksesibel diawali teks yang terlihat.
- Tombol kartu wisata **"Lihat warung, toilet & parkir"** menggantikan istilah "Lihat peta detail"; "Cara ke sini dari kota Anda" menjadi tautan di isi kartu, sehingga kaki kartu cukup dua tombol satu kolom.
- **Tawaran unduh JPG** muncul sekali per perangkat begitu pengunjung baru masuk peta: ±1,2 detik setelah layar pembuka selesai, bila tidak ada kartu/dialog lain terbuka; teks mengajak menyimpan peta selagi masih ada sinyal (pengguna, 9 Des 2026).
- **Tombol pop-up wisata berpeta detail**: "Lihat warung, toilet & parkir" di atas sebagai tombol utama (biru), "Petunjuk arah dari lokasi Anda" di bawahnya sebagai tombol garis (pengguna, 9 Des 2026).

### 4.14c Titik nyata, bangunan, pohon & penanda (4 Des 2026, permintaan pengguna)
- **Semua titik nyata dari KML terbaru** ("Ciantir map project.kml" = `data/survei-earth-v2.kml`) dipakai di ketiga peta detail (Ciantir lewat `tools/titik-survei.py`, termasuk warung & penginapan; penginapan Google Maps hanya pelengkap bila tidak ada titik KML ±10 m). Warung, penginapan & jasa = **pin kecil per tempat** di Ciantir, Tanjung Layar, Legon Pari.
- **Pin tidak padat**: di dalam kawasan, pin kecil baru tampil mulai zoom 18 sebagai **titik berwarna 10 px tanpa ikon**; titik yang bertabrakan disembunyikan (tetap terangkum di kawasan). Mulai **zoom 19** pin berikon; pin yang rapat **digeser** ke tempat kosong terdekat dengan **garis penunjuk** ke titik aslinya (`rapikanPin` di `js/app.js`).
- **Setiap titik punya bangunan**: warung/kios/penginapan dan juga toilet & musholla (bila belum ada bangunan OSM di titiknya). Bangunan baru **tidak boleh menimpa jalan mana pun**; bila menimpa digeser tegak lurus ke tepi jalan (maks. ±15 m), bila tetap menimpa (mis. di simpang) dicarikan tempat kosong terdekat di pinggir jalan yang tidak menimpa jalan maupun bangunan lain (5 Des 2026: setiap titik tetap punya bangunan).
- **Pembayaran** (tim KKN, 5 Des 2026): kartu wisata bertiket menampilkan catatan "Bayar tunai; tarif sama untuk wisatawan lokal & asing. ATM: Indomaret Sawarna"; peta Ciantir punya pin **ATM (Indomaret Sawarna)** di samping Pintu Masuk 1. Tiket Ciantir Rp10.000/orang di loket Pintu 1/2 (bukan tiket terusan desa); parkir mobil Rp25.000, motor gratis.
- **Foto tiap titik** (dokumen Google "Titik Tempat" tim KKN, satu dokumen per pantai, 7 Des 2026): foto dipasangkan ke pin lewat koordinat (≤12 m) & jenis yang sama (warung↔warung, toilet↔toilet; baris ayunan/gazebo/tong sampah/bendera dilewati), disimpan `assets/foto/titik/<peta>/<id>.webp` (maks. 960 px), didaftarkan `tools/foto-titik.py` → `js/foto-titik.js`, tampil di kartu titik.
- **Penginapan** digambar dengan gambar rumah dua lantai dari pengguna (`tools/ilustrasi/gambar/penginapan.png`), menggantikan bangunan beratap hijau.
- **Pohon tidak menutupi jalan & bangunan usaha**: per arah pandang, pohon/semak yang tajuknya menutupi jalan (semua jalan) atau bangunan UMKM/penginapan disingkirkan; pohon di belakangnya tetap. Tanjung Layar lebih lega (`ruangPohon: 16`, bawaan 9).
- **Peta unduhan (JPG)**: penanda lebih kecil (46 px, kawasan 60 px, toilet 38 px) dan **dicarikan tempat kosong** (hutan/laut) yang tidak menutupi bangunan, jalan, payung, perahu, lapak, batu layar, penanda lain, atau titik asal penanda lain (data hambatan dari `gen-ilustrasi.mjs`: `assets/ilustrasi/peta-…-225-hambatan.json`), dihubungkan garis penunjuk.

### 4.15 Perpindahan peta besar ↔ peta detail
- "Lihat peta detail" → peta detail wisata itu terbuka seketika, arah 225°, sudut terakhir yang dipilih; alamat menjadi `?peta=ciantir`.
- Tombol **Kembali** browser/HP berpindah antara peta besar dan peta detail.
- Tombol zoom (+/−) bekerja pada peta yang sedang tampil; filter, kompas, dan "Lokasi saya" hanya di peta detail.
- Di peta detail, tombol **← Sawarna** di header kembali ke peta besar, berpusat di ikon wisata tadi.
- Membuka peta Ciantir (tombol "Lihat peta detail" atau `?peta=ciantir`): mulai dari seluruh pulau lalu **animasi zoom ±1,8 detik ke Pintu Masuk Ciantir 1**, pintu di bagian bawah layar dan jalan masuknya terlihat. "Kurangi gerakan" = langsung tanpa animasi.
- Tautan QR (`?dari=…`) langsung membuka peta detail; tautan biasa membuka peta besar.

### 4.16 Peta unduhan (JPG) untuk tanpa sinyal
- **Jembatan Tanjung Beruk** termasuk kawasan Karang Bokor (satu tiket), jadi **tidak** tampil sebagai wisata tersendiri (dihapus 4 Des 2026 atas permintaan pengguna). Ikon wisata yang berdekatan tetap bisa digeser saat peta jauh (`geserIkon`) dengan garis penunjuk ke lokasi aslinya (Karang Beureum & Karang Taraje di samping Legon Pari). Kartu wisata peta besar menampilkan **foto** (`assets/foto/wisata/<id>.webp`, 960×480, rasio 2:1, dari pengguna 4 Des 2026; naikkan `VERSI_FOTO` di `js/sawarna.js` bila foto diganti), Tiket, **Parkir**, dan Waktu terbaik.
- **Dua gambar, masing-masing ID & EN** (`assets/unduh/peta-{ciantir|sawarna}-{id|en}.jpg`, 6000×4000 px (tata letak 4000×2667 dipotret 1,5×), ±3–4 MB, cukup untuk di-zoom di HP & cetak A3), dibuat `node tools/gen-peta-gambar.mjs` dari ilustrasi isometrik 225° yang sama dengan website.
- Gaya **peta kawasan bernomor** (acuan: peta Taman Impian Jaya Ancol): ilustrasi di atas, judul + logo Sawarna di kiri atas; di kanan pita judul: skala perkiraan, **logo Universitas Bhayangkara & logo KKN Kelompok 42** (`brand/logo/logo-ubhara.png`, `logo-kkn-42.png`) dan teks **"KKN UBHARA 2026" / "DESA SAWARNA"** (8 Des 2026); **mata angin mengambang** di pojok kiri atas bingkai peta (di atas langit/awan, tidak menutupi daratan; Goa Langir di kiri bawah karena kiri atasnya hutan): lingkar derajat bergaris tiap 5°, angka tiap 15° (tebal tiap 45°), huruf arah U/TL/T/TG/S/BD/B/BL (EN: N/NE/…), mawar angin berjarum utara merah, seluruh piringan diputar mengikuti arah utara di gambar; panel bawah = **Keterangan** · **daftar bernomor berwarna per kawasan** · **Nomor darurat** (112, 115 Basarnas, 119, 110) · **QR website** + tanggal pembaruan.
- Peta Ciantir: kelompok Pintu Masuk 1 · Pintu Masuk 2 & Parkir · Kawasan UMKM · Kawasan Homestay · Pantai · Fasilitas Umum · Keselamatan. Kawasan UMKM & Homestay digambar sebagai **isian warna marker kawasannya, transparansi 25%, tanpa garis pembatas**, ditandai **marker ikon kawasan** (toko/rumah, dengan lencana nomor) tanpa tulisan nama di peta (dipotong sebatas pulau); nama UMKM & penginapan satu per satu **tidak** dicantumkan. Toilet = ikon tanpa nomor (yang berdekatan digabung). Hanya titik terverifikasi (tanpa `contoh`); Pintu Masuk 1 memakai koordinat Google Maps dari pengguna.
- Peta besar: satu nomor per wisata (urut kiri → kanan di gambar), kotak berisi tiket & waktu terbaik singkat.
- Kotak Keterangan setiap peta detail (Ciantir, Tanjung Layar, dan peta wisata berikutnya) memuat catatan: **"Beberapa warung juga menyediakan toilet dan musholla untuk pengunjung"** (ikon toilet & masjid).
- Pin bernomor tidak saling menutupi: kepalanya didorong menjauh, ekornya tetap di titik dengan garis penghubung.
- **Website**: tombol unduh (ikon panah, 36 px, target sentuh ±44 px) selalu ada di header, mengunduh peta mode yang sedang tampil dalam bahasa aktif. **Pop-up "Unduh peta untuk dipakai tanpa sinyal"** (lembar bawah di HP, kartu tengah-bawah di laptop) muncul **sekali per perangkat** setelah pengunjung ±8 detik di salah satu peta pantai (lihat §4.14b), tombol **Unduh JPG** dan **Nanti** (`js/unduh-peta.js`).

### 4.17 HP: potret & lanskap (dirampingkan, 1 Des 2026)
Masukan uji di Samsung A12 (Chrome): lanskap tidak nyaman, tombol arah ikut ke peta besar, peta melompat, pop-up terpotong, tombol Kembali, zoom.
- **Batas tampilan**: HP = lebar < 768 px **atau** tinggi < 560 px (HP lanskap 812×375 tidak lagi dianggap laptop); laptop = lebar ≥ 768 & tinggi ≥ 560.
- **Header**: logo disembunyikan, tombol kembali hanya ikon (label aksesibel tetap), judul utuh ("Pantai Ciantir"), tombol unduh tetap di header.
- **Tombol mengambang**: hanya **Keselamatan**, **Lokasi saya**, dan **Lainnya** (ikon lapisan). Kompas & zoom +/− dihilangkan (cubit untuk zoom). **Lainnya** membuka lembar Arah pandang + Sudut kamera + **Tampilan awal** (+ **Cara ke Sawarna** di lanskap).
- **Chip filter** satu baris yang digeser; di **lanskap** header & chip berbagi satu baris.
- **Kartu tempat/wisata** = **lembar bawah** (potret, maks. 60% tinggi layar) atau **panel samping kanan** setinggi isinya (lanskap), bukan pop-up melayang; pin digeser agar tetap terlihat di luar lembar; ketuk peta menutup lembar. Foto yang belum ada tidak memakan tempat.
- **Lembar keselamatan, Cara ke Sawarna, panel arah**: dari bawah (potret), dari samping kanan (lanskap).
- **Tombol Kembali Android**: menutup lembar/panel/dialog yang terbuka lebih dulu, baru berpindah peta. Panel arah ditutup saat kembali ke peta besar.
- **Tidak melompat**: animasi ke Pintu Masuk 1 hanya sekali per kunjungan; zoom minimum tidak berubah saat bilah alamat Chrome muncul/hilang.
- **Pop-up unduh**: kartu kecil di bawah, **tidak modal** (peta tetap bisa dipakai). **Layar pembuka**: logo lebih kecil.
- Mencubit tombol/kartu tidak memperbesar halaman (cubit di peta tetap memperbesar peta).

### 4.18 Peta detail kedua: Tanjung Layar (2 Des 2026, branch eksperimen-1-batulayar)
- **Satu pintu dengan Pantai Ciantir**: dari pertigaan dekat Pantai Ciantir lurus ke Ciantir, **belok kiri ke Tanjung Layar** (papan arah digambar di pertigaan, pin Akses). Wilayah peta bersambung dengan Ciantir: dari pertigaan ke selatan sampai batu layar (batas dari tangkapan Google Maps pengguna, dirujukkan ke jalan OSM).
- Gaya sama dengan Ciantir (pulau di atas awan, gambar rumah/warung/gazebo/aktor/mobil/rumput dari pengguna). Baru: **batu layar** (ikon khas, di laut) dan **ayunan kayu** (gambar dari pengguna) di titik survei ayunan; gazebo/saung/bale = gambar gazebo Ciantir.
- Data: 187 titik survei Google Earth (`data/survei-earth-v2.kml`) → `tools/siapkan-tanjung-layar.py` → `js/data-tanjung-layar.js`. Aturan pin sama dengan Ciantir: warung & penginapan tanpa pin (marker kawasan UMKM `#F8C111` & Penginapan `#21A58E`, pita mengikuti jalan pantai), toilet/musholla/keselamatan/parkir/spot/info = pin, ayunan/gazebo/bale/tempat duduk = ilustrasi saja; "WARUNG?" = warung.
- **Papan huruf merah "tanjung layar"** (foto pengguna, koordinat 6°59'39.31"S 106°18'25.70"E) digambar di depan batu layar, sejajar garis pantai, dengan papan "LEBAK - BANTEN"; pin Spot Wisata.
- Titik fasilitas **kedua peta** (toilet, musholla, keselamatan, parkir, akses, spot, ayunan/gazebo) diambil dari ekspor KML terbaru (`data/survei-earth-v2.kml`) dengan aturan bersama `tools/golongan_survei.py`; titik warung & penginapan Ciantir tetap dari survei sebelumnya. **Titik kumpul evakuasi & jalur evakuasi contoh dihapus** (3 Des 2026): lembar keselamatan cukup menyebut "ikuti papan jalur evakuasi".
- **Laut lebih lebar** (±180 m dari pantai, `lautPulau`): batu layar & karang berada di laut, tidak terpotong tepi pulau. **Hamparan batu karang** (tampak saat surut, pengunjung bisa turun) digambar berkelompok di air dangkal sepanjang ujung tanjung (10–115 m dari pantai), tanpa peselancar/perenang/kapal di atasnya. **Spot Foto Gigi Hiu** (6°59'45.02"S 106°18'31.62"E): ikon deretan karang runcing seperti gigi hiu + pin Spot Wisata.
- Animasi pembuka ke **pintu masuk awal** (pertigaan Ciantir–Tanjung Layar, awal jalur; 4 Des 2026, sebelumnya batu layar), geseran ke arah pantai dikecilkan (`sorotGeser: 0.12`) karena pertigaan di tepi pulau; 8 arah pandang, **satu sudut kamera** (sedang) agar jumlah file tetap kecil (rencana: tile dipindah ke Cloudflare R2).
- Website: `?peta=tanjung-layar` (satu halaman = satu peta detail; `js/pilih-peta.js` memilih data sebelum `js/app.js`). Kartu Tanjung Layar di peta besar punya tombol **Lihat peta detail**. Peta unduhan `assets/unduh/peta-tanjung-layar-{id,en}.jpg`.

### 4.18b Peta detail ketiga: Pantai Legon Pari (4 Des 2026, branch eksperimen-1-legonpari)
- **Wilayah**: dari gang masuk (gerbang awal) & lapangan parkir mobil di desa, menyeberang **Jembatan Cisawarna** (hanya motor & pejalan kaki), gapura, jalur naik-turun lewat hutan & ladang, sampai Teluk Legon Pari dan **Karang Taraje** di ujung timur. Batas gambar sendiri (`data/legon-pari.json`), di luar batas peta Ciantir, sehingga punya tutupan lahan sendiri (`data/tutupan-legon-pari.json`, `tools/tutupan-lahan.py --peta legon-pari`). Garis pantai & jalan dari OSM; jalur gang → pantai dihitung sebagai jalan terpendek di jaringan jalan OSM.
- **Pin**: titik survei KML tim KKN (3 Des 2026). Warung & penginapan diberi **pin kecil per tempat** (16 px, area sentuh 24 px; `kecil: true`), tetap muncul saat diperbesar seperti pin lain di kawasan; kawasan UMKM tetap diwarnai di sepanjang jalan pantai; **tanpa kawasan homestay** (3 penginapan cukup pin). "Penanda letak tanpa judul" & "Tanda Titik Kumpul" dihapus, "Tempat Minum2" = UMKM, bendera merah dilewati.
- **Spot**: Perahu Nelayan, **Pantai Karang Beureum** & **Pantai Karang Taraje** (koordinat Google Maps); keduanya juga masuk peta besar sebagai wisata (tombol Lihat peta detail → Legon Pari). Hamparan karang digambar di kaki kedua karang.
- **Ikon khas** = perahu nelayan kayu bersandar di pasir; **animasi pembuka ke pintu awal masuk (gang gerbang awal)**.
- **Jalur harus terbaca** (permintaan pengguna, 4 Des 2026): jalur gang → pantai aslinya di bawah rimbun pohon. Di peta ini pohon/semak yang tajuknya menutupi jalur disingkirkan **per arah pandang** (`jalurTerlihat`), sehingga jalur tampak utuh dari gang sampai pantai; pohon di belakang jalur tetap. **Jembatan Cisawarna berwarna merah** (`warnaJembatan`) agar batas mobil mudah dikenali.
- Akses (tim KKN): dari gang gerbang awal ±22 menit jalan kaki / ±8 menit motor; dari parkir mobil ±18 menit / ±6 menit; jalurnya naik-turun & menguras tenaga. Tiket Rp10.000/orang; parkir mobil Rp25.000; motor gratis kecuali libur panjang.
- Tile di proyek Pages ketiga **`sawarna-tiles-2`** (`window.TILE_DASAR_2`), lihat §4.19.
- Peta besar: ikon wisata yang berdekatan (`geserIkon`) digeser + garis penunjuk hanya saat peta jauh; pergeseran memudar dari zoom 15 ke 16,75 lalu ikon tampil tepat di lokasinya.

- **Tebing lukisan** (pengguna, 8 Des 2026; lukisan tebing cat air dari pengguna): **sisi pulau** (dinding di bawah tepi pulau) bertekstur lukisan tebing batu (`tepiPulauLukisan`, `tools/ilustrasi/gambar/tebing-pulau.jpg`, tekstur mengikuti panjang tiap sisi & dipotong ke bidangnya, kaki digelapkan) menggantikan tanah cokelat berlapis; **kedua tanjung pengapit teluk** (Karang Taraje di timur, Karang Beureum di barat) diberi tebing batu berhutan seperti Goa Langir (`tebingTanjung` di `data/legon-pari.json` → `bukit`): kaki = garis pantai dalam radius 120/95 m dari titik tanjung, tiga baris bawah bermuka lukisan tebing, pohon biasa di atasnya, kedua ujung melandai. Lereng hutan tanpa pohon tidak digambar; muka lereng diberi semak rimbun. Tile `?v=lp4`.

### 4.18c Peta detail keempat: Pantai Goa Langir (7 Des 2026)
- **Wilayah** (pilihan pengguna: parkir sampai goa): dari **Gerbang Goa Langir** di tikungan jalan raya Sawarna–Bayah, jalan turun ke permukiman di ujung timur pantai, lalu menyusuri pasir ke area parkir, deretan warung & penginapan, area camping, sampai **mulut goa** di kaki tebing (±940 m). Batas gambar sendiri (`data/goa-langir.json`) di luar batas peta Ciantir: bangunan & jalan OSM sendiri (`data/nyata-goa-langir.json`, `tools/siapkan-data-nyata.py --peta goa-langir`), tutupan lahan sendiri (`data/tutupan-goa-langir.json`) dengan **koreksi per wilayah** (`koreksiTutupan`: kanopi bukit hutan yang terbaca sawah dipaksa pepohonan). Garis pantai OSM terputus di mulut goa (dua way) dan disambung barat → timur; lebar pasir diukur dari citra (`lebarPasir`, sempit di kaki tebing, ±130 m di muara).
- **Jalur** = garis "Jalur Pantai Goa Langir" yang digambar tim KKN di KML (gerbang → pantai → goa); pohon penutup jalur disingkirkan per arah pandang (`jalurTerlihat`). Poligon KML "Parkiran" & "Camp Area" menjadi pin di titik tengahnya.
- **Pin** (aturan Legon Pari): warung, penginapan & sewa = pin kecil; toilet, musholla, keselamatan, parkir, akses, spot = pin biasa; bendera merah, tong sampah, batas camping, "tenda tenda" & papan buang sampah dilewati; gazebo, ayunan, tempat duduk & gazebo penjaga = gambar kecil tanpa pin. Pin Goa Langir di mulut goa (node OSM `cave_entrance`).
- **Ikon khas** = mulut goa karang di kaki tebing (`landmark` `goa-langir`): gambar dari pengguna `tools/ilustrasi/gambar/goa-langir.png` bila ada, selain itu gambar vektor sementara (`goaKarang` di `tools/ilustrasi/sprite.mjs`). Pohon di depan goa dibuang agar terlihat dari semua arah.
- **Bukit tebing berhutan** (pengguna, 8 Des 2026: Google Earth tilt 90° + titik 1–30 & "Jalan GOA LANGIR" di proyek KML terbaru `data/survei-earth-v3.kml`): di belakang pantai dan **di kanan jalan dari loket** berdiri bukit terjal **berhutan lebat** (bukan batu telanjang). Di ujung barat **tiga punggungan bukit** turun sampai pasir, yaitu punggungan 1 di titik 30/bendera merah, punggungan 2 di antara titik 28 & 27, dan punggungan 3 di antara titik 25 & 24. Punggungan dipisah dua teluk pasir yang lebarnya berbeda: teluk goa (sempit, mulut goa di belakangnya) dan teluk tikar/warung nasi goreng (lebih lebar). Bukit disusun dari potongan lereng berhutan `bukitHutan` (`tools/ilustrasi/sprite.mjs`) berjajar dari kaki ke darat (makin tinggi, melandai di belakang). Punggungan digambar lebih tinggi & terang, lembah di belakang teluk lebih rendah & gelap berbayang (seperti di Google Earth). Selayaknya tebing (pengguna, 8 Des 2026): **bagian bawah lereng = dinding batu** (lima baris dari kaki, `barisBatu`), bertekstur **lukisan tebing cat air dari pengguna** (`tools/ilustrasi/gambar/tebing-sumber.webp`, dipotong menjadi 15 potongan muka tebing `tools/ilustrasi/gambar/tebing/*.jpg`, disematkan sekali per SVG); lembah digelapkan, punggungan diterangkan, semak di bibir teras, **pohon baru di atasnya**: pohon di atas tebing & di lereng = **gambar pohon biasa** yang sama dengan hutan di sekitarnya (pengguna, 8 Des 2026), satu di puncak tiap potongan lereng dan satu di tengah lerengnya; yang menutupi jalan/warung diganti semak atau disingkirkan. Data: `bukit` di `data/goa-langir.json` (kaki, punggung, lembah, tinggi). Tinggi per arah pandang: utuh bila kamera di sisi laut (bukit di belakang pantai), dipendekkan bila kamera di sisi darat agar pantai, jalan & warung tetap terbaca; potongan yang masih menutupi jalan/warung disingkirkan. Garis pantai OSM di ujung barat (teluk kecil ±30 m terlalu ke utara) dikoreksi minimal 9 m di selatan jalur KML; pasir di teluk naik sampai kaki bukit. **Titik tempat dari proyek KML terbaru** (`data/survei-earth-v3.kml`, pengguna 8 Des 2026): semua titik usaha & fasilitas dipakai (56 pin; titik bernomor 1–30 hanya titik bantu bentuk bukit & jalur; titik tanpa nama memakai nama lama di koordinat yang sama; poligon Parkiran lama diganti titik "Tempat Parkir Mobil"). **Satu titik = satu bangunan**: bangunan yang sudah dipakai titik lain tidak dipakai lagi (kecuali bangunan besar, 1 titik per ±60 m²), titik berdempetan diberi bangunan sendiri di sebelahnya, pin dipaskan ke bangunannya. **Tanpa jalan di pasir** (pengguna, 8 Des 2026): jalan & lampunya hanya digambar dari gerbang sampai **belokan di Toilet Umum** (`ujungJalan`, 6°58'31.35"S 106°17'28.44"E; `jalurAspal`); dari situ ke goa pasir pantai; selebihnya jalur KML tetap dipakai sebagai data tetapi tidak digambar, dan ruas jalan OSM yang melintas di pasir dipotong (`tanpaJalanDiPasir`). **Arah bawaan 0° (menghadap utara)**, pengguna 8 Des 2026: peta interaktif dibuka menghadap utara (`arahAwal: 0`) dan JPG unduhan digambar dari tampilan 0° (`arah` di `tools/gen-peta-gambar.mjs`), sehingga pantai di depan dan bukit tebing di belakang seperti di Google Earth. **Pos tiket & gapura dari foto pengguna** (8 Des 2026), digambar 3D isometrik di titik KML-nya, searah jalur masuk (`bangunanKhusus`; `posTiket` & `gapuraGL` di `tools/ilustrasi/isometrik.mjs`): Pos Tiket Wisata = pendopo terbuka beratap pelana putih berlis biru, tiang putih bergaris biru, bilik loket putih, dinding rendah biru, tulisan merah "POS TIKET WISATA"; gapura = sepasang tiang putih bergaris biru berkaki batu di tiap sisi jalan, balok papan putih "Selamat Datang Di / WISATA GOA LANGIR" (merah) bertutup biru. Tile `?v=gl7`.
- **Dilarang berenang** (ombak & arus kuat; papan di lokasi): gambar laut **tanpa perenang & peselancar** (`dilarangBerenang`). Kapal nelayan tetap.
- Akses & tarif (tim KKN): parkir mobil Rp25.000 · motor Rp5.000 · mikrobus Rp50.000 · bus Rp100.000; tiket Rp10.000/orang; camping Rp35.000. Goa hanya dijelajahi saat surut. **Animasi pembuka ke gapura pintu masuk** (gerbang dari jalan raya, zoom 19; pengguna 8 Des 2026).
- Tile di proyek Pages ketiga **`sawarna-tiles-2`** bersama Legon Pari (`?v=gl1`).

### 4.18d Peta detail kelima: Pantai Karang Bokor (8 Des 2026)
- **Wilayah**: dari **Pintu Masuk Karang Bokor** di jalan raya Sawarna–Bayah, jalan setapak menembus hutan tanjung ke pos jaga & loket, parkiran, lalu bercabang ke **Karang Bokor** (bongkah karang di pantai barat tanjung) dan ke **ujung tanjung** (warung, gazebo, ayunan, area foto) yang menghadap **pulau karang** kecil. Batas gambar sendiri (`data/karang-bokor.json`), data OSM sendiri (`data/nyata-karang-bokor.json`: hanya jalan raya, tanpa bangunan & jalan setapak) dan tutupan lahan sendiri dengan koreksi hutan.
- **Jalur = perkiraan** lewat titik survei (pintu masuk → pos jaga → parkiran → Karang Bokor / ujung tanjung), karena OSM & KML belum punya garis jalan setapaknya. **Perlu dicek tim KKN**; bila tim menggambar jalurnya di Google Earth, ganti `jalur`/`cabang` di `data/karang-bokor.json`.
- **Pin** (aturan Goa Langir): warung & fotografer = pin kecil; toilet, tempat cuci tangan, musholla, pos jaga, parkir, pos keamanan, papan rawan tsunami, papan info, area foto = pin biasa; gazebo, saung & ayunan hanya digambar; tong sampah, papan sampah & "Sapta Pesona" dilewati. Pin **Karang Bokor** di koordinat tim KKN. Pulau karang (cincin garis pantai OSM) digambar sebagai hamparan karang.
- **Batu bokor & tebing karang** (artikel wisata, 8 Des 2026): Karang Bokor = bongkah batu karang besar berbentuk **bokor** (wadah cekung bertepi lebar) yang **terpisah dari daratan** dan ditumbuhi tanaman pantai ("Tanah Lot-nya Banten") = pulau karang di ujung tanjung (cincin garis pantai OSM), digambar `karangBokor` (`tools/ilustrasi/sprite.mjs`); pin "Karang Bokor (batu bokor)" dipindah ke sana. **Tebing karang** abu-cokelat melingkari bibir ujung tanjung (`dindingTebing`, `warnaTebing: "karang"`), tempat pagar pembatas & tempat duduk memandang laut. Jembatan gantung (di barat Karang Bokor, menghubungkan dua tebing karang; menurut komentar pengunjung 2022–2023 rusak/ditutup) **belum digambar** karena letaknya belum pasti. **Tebing turun** (pengguna, 8 Des 2026: tempat wisata ada DI ATAS tebing): dinding tebing tidak lagi berdiri di atas tanah, tetapi **menggantung dari bibir dataran ujung tanjung ke laut** (`tebingTurun`, muka bertekstur lukisan tebing cat air bersambung, hanya sisi yang menghadap kamera), sehingga gazebo, ayunan & area foto tampak di atas tebing; pasir di bibir tebing dihapus. Tile `?v=kb3`.
- **Jalur, jembatan kayu & gerbang dari KML terbaru** (pengguna, 8 Des 2026; `data/survei-earth-v3.kml` = "Ciantir map project.kml"): jalan dari jalan raya (titik **1**) sampai **"36 batas jalanan"** mengikuti titik bernomor tim KKN; di **pertigaan** (antara titik 20 & 21) cabang kiri ke kawasan ujung tanjung; dari titik **31a** cabang ke titik 30 → **tangga jembatan** (`jalurCabang`). **Jembatan kayu panggung** (`jembatanKayu`, `ISO.jembatanKayu`; foto pengguna: lantai papan kusam bertiang, pagar kayu dua sisi): "1–4 jalan jembatan" dari titik 36 ke gazebo jembatan; dari pertigaan jembatan **kiri** 1–4 ke gazebo, **kanan** 1–9 (spot foto perahu di kiri titik 3, gazebo di kanan titik 8 & di titik 9), **tangga kayu naik tebing** 10–14 (anak tangga rapat), **jembatan landai** turun ke tanah di 15; 15–17 (dan 19–20) jalan tanah. Di bawah jembatan tepi laut digambar **hamparan karang & genangan air pasang-surut**. **Gazebo jembatan** (`gazeboJembatan`, `ISO.gazeboJembatan`): lantai panggung persegi berpagar, satu tiang tengah, **atap limas seng kusam berlis karat**; titik "Gazebo" survei di dekatnya tidak digambar dobel. **Gerbang** di titik Pintu Masuk Karang Bokor (`bangunanKhusus` `gapuraKB`; foto pengguna): dua tiang **bronjong batu** berbingkai kayu, **rangka atap huruf A beratap ijuk**, balok melintang, spanduk biru "Wilujeng Sumping di Karang Bokor Sawarna". Pin baru: Loket Tiket Karang Bokor, Spot Foto Jembatan Kayu (titik 12). **Batu Karang Bokor** = gambar pengguna (bongkah batu kelabu bertajuk hutan pantai, `tools/ilustrasi/gambar/karang-bokor.png`) dipotong garis air, buih di kakinya. Tile `?v=kb4`.
- **Parkiran, gerbang kayu & dataran ujung tanjung** (foto pengguna, 8 Des 2026): **pelataran parkir tanah** bertambal kerikil antara pertigaan & gerbang kayu (`lahanTanah`), mobil & motor berjajar (`objekTambahan`); di tepi timurnya **musholla** (rumah panggung putih, jendela kisi kayu, papan hijau, atap seng; `musholaKB`) dan **toilet** (bangsal papan biru muda/hijau toska, atap datar seng bertanaman pot; `toiletKB`); **warung ikan bakar** berdinding papan kayu di atas alas beton, atap seng, spanduk oranye "Warung Ikan Bakar – Karang Bokor" (`warungKB`). **Gerbang kayu** "Wilujeng Sumping Karang Bokor" (`gerbangKayu`): dua tiang kayu, balok melintang, papan nama kayu berlekuk, atap A ijuk, pagar kayu kotak di kedua sayap. Jalan dari pertigaan ke parkiran & ujung tanjung = **jalan tanah** (`jalurCabang` `gaya: "tanah"`). Setelah gerbang: dataran berumput bertambal tanah (meja-bangku kayu dihapus atas permintaan pengguna), **batu karang tersebar** (±46, gambar batu cat air pengguna `tools/ilustrasi/gambar/batu-karang/`, menjauhi jalan, gazebo, meja & tulisan), **pagar kayu di bibir tebing** (`pagarTebing`, 2,5 m dari garis pantai bertebing, terputus di jembatan kayu), dan **tulisan merah "Karang Bokor"** huruf sambung di atas dinding bata beton abu (`tulisan` `gaya: "kb"`). Kapal laut yang jatuh di darat dibuang. Tile `?v=kb5`.
- **Dataran atas & dataran rendah** (pengguna & citra Google Earth, 8 Des 2026): kawasan Karang Bokor (parkiran → gerbang kayu → ujung tanjung) ada **di atas tebing**; di sampingnya — toilet umum, saung & warung dekat jembatan, jalan 29–36 & semua jembatan kayu — **dataran rendah tepi laut di bawah tebing**. Jalan **menurun mulai titik 24** (celah tebing di 24–29); jalan biasa dari titik 30 ke tangga jembatan, lalu tangga kayu pendek turun ke pertigaan jembatan; dari titik 36 tangga kayu turun ke jembatan. Laut Karang Bokor **tanpa kapal & perahu** (`tanpaKapal`). **Tebing darat** (`tebingTurun` tambahan, tinggi 30) menggantung dari bibir dataran atas ke dataran rendah, terlihat bila menghadap kamera; dari arah lain undakan ditandai **bayang di kaki tebing & bibir rumput terang** (`bayangTebing`). Bibir pantai di kawasan jembatan dimundurkan ke darat sampai semua jembatan & gazebo jembatan berada **di atas karang & air pasang-surut** (≥4,5 m dari bibir); tepi pantai dataran rendah hanya **undakan karang rendah** (tinggi 12), tebing tinggi (48) di dataran atas; pagar kayu hanya di bibir tebing tinggi & tebing darat. Kapal & batu laut yang menimpa jembatan dibuang; ayunan yang jatuh di laut tidak digambar. **Spot Foto Jembatan Kayu** (titik 12, foto pengguna): tangga kayu turun di celah **dua batu karang gelap menjulang** (`bkd1`, `bkd2`). Tile `?v=kb10`.
- Pantai berkarang & ombak besar: gambar laut **tanpa perenang & peselancar** (`dilarangBerenang`). Tile di proyek Pages keempat **`sawarna-tiles-3`** (`window.TILE_DASAR_3`, ±5.200 file) karena `sawarna-tiles-2` sudah ±18.100 file. Tiket Rp20.000/orang termasuk **Jembatan Tanjung Beruk**; parkir mobil Rp5.000, motor Rp3.000. **Animasi pembuka ke pintu masuk** di jalan raya.

### 4.18e Wisata tambahan & peta kawasan 2D (8 Des 2026)
- **11 wisata tambahan tanpa peta detail** di `js/rute.js` (`jenis`: pantai/goa/bukit/spot, `foto: false` = belum ada foto → ikon ilustrasi, `geserIkon` untuk yang berdempetan): Pantai Pulo Manuk, Jembatan Tanjung Beruk (satu pintu dengan Karang Bokor), Goa Sarah, Goa Seribu Candi, Puncak Bukit Cariang, Pantai Muara, Surfing Spot Sawarna, Karang Bodas, Bukit Senyum, Bukit Pasir Tangkil, Goa Lalay. Tampil di peta besar interaktif (ikon ilustrasi baru di `js/ikon-wisata.js`, kartu pop-up berisi deskripsi, tiket, parkir, waktu) dan di deretan kartu. Isi dari keterangan & tautan pengguna, ditambah Geopark Bayah Dome (Karang Bodas: ujung paling selatan, tempat matahari terbit terbaik) dan indonesiansurfguide/wannasurf (ombak karang kiri, Mei–Oktober). **Koordinat perkiraan** (dari peta kawasan Desa Sawarna 2016, dikalibrasi dengan titik yang diketahui & garis pantai OSM): Surfing Spot, Karang Bodas, Bukit Senyum, Pasir Tangkil, Goa Lalay (koordinat Goa Lalay dari pengguna −6,4678; 106,9634 berada di luar Sawarna). Harga perlu dicek ulang tim.
- **Titik penting non-wisata** (`RUTE.penting` di `js/rute.js`, pengguna 9 Des 2026): **Kantor Desa Sawarna** (lokasi Google Maps, foto pengguna) — ikon gedung biru beratap genteng & papan nama merah di peta besar (kartu pop-up foto + petunjuk arah, tanpa tombol rute & tidak masuk deretan kartu wisata), gedung isometrik serupa foto di ilustrasi peta besar (`#kantorDesa` di `tools/gen-sawarna.mjs`, digeser ±50 m menjauhi jalan utama), dan penanda persegi biru tua tanpa nomor + keterangan "Kantor desa" di kedua JPG unduhan.
- **Peta kawasan 2D unduhan** (`peta-kawasan-sawarna-{id,en}.jpg`, `petaKawasan` di `tools/gen-peta-gambar.mjs`): konsep peta kawasan Pemerintah Desa Sawarna 2016 digambar ulang dengan gaya situs — tampak atas utara di atas; daratan krem, laut biru bergaris ombak, pasir tepi pantai, sungai, jalan desa putih bertepi krem dan **Jalan Raya Sawarna–Bayah** tebal bertepi gelap bermarka kuning (OSM `data/sawarna.json`); 18 wisata bernomor barat → timur berwarna per jenis dengan label pil (foto/ikon, nomor, nama) dan garis penunjuk — **label tidak boleh menutupi rute, jalan, setapak, sungai, garis pantai, titik wisata lain, maupun tulisan peta** (pengguna, 9 Des 2026): posisinya dihitung otomatis (kandidat posisi bebas per label, laut diutamakan, darat kosong boleh dengan biaya; kombinasi dipilih dengan simulated annealing agar label tak bertumpuk dan garis penunjuk tidak bersilangan, tidak menembus label lain, dan sesedikit mungkin memotong rute); mata angin berderajat di laut kiri bawah; pita judul dengan logo Sawarna, skala, logo Universitas Bhayangkara & KKN Kelompok 42, "KKN UBHARA 2026 / DESA SAWARNA" (tanpa logo Wonderful Indonesia); panel bawah: keterangan jenis & jalan, **daftar wisata bernomor** (nama, tanda "peta detail", info singkat tiket/waktu/akses), nomor darurat, QR. Peta ilustrasi besar (`peta-sawarna-*.jpg`) juga memuat **18 wisata** (pengguna, 8 Des 2026): ikon lebih kecil (150 px), `geserGambar` untuk ikon berdempetan, panel bawah = daftar wisata bernomor 4 kolom (seperti peta kawasan).
- **Rute ke tiap wisata** (pengguna, 8 Des 2026): jaringan jalan peta kawasan = semua jalan OSM (`data/jalan-kawasan.json`, termasuk track/setapak/footway); rute merah tebal ke tiap wisata: pantai berpeta detail = jalur tim KKN di data petanya (Ciantir jalur 1 & 2, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor + cabang; Tanjung Beruk lewat cabang ke tangga jembatan), wisata lain = rute terpendek OSM dari Jalan Raya Sawarna–Bayah (`tools/siapkan-rute-kawasan.py` → `data/rute-kawasan.json`); ruas yang jalannya belum ada di OSM = **rute perkiraan putus-putus** (mis. Jl. Goa Lalay, Goa Sarah menyusuri pantai). Petunjuk belok & jarak dari **Google Maps dicatat sebagai teks** di kolom `akses` (tampil sebagai "Akses" di pop-up wisata tanpa peta detail); **garis rute tidak disalin dari Google Maps** (ketentuan Google melarang membuat data peta dari kontennya).
- **Pilihan unduhan**: di peta besar tombol unduh header membuka kartu pilihan **"Peta ilustrasi 3D (18 wisata)"** / **"Peta kawasan 2D + rute"** (kartu naik di atas deretan kartu wisata); di peta pantai tetap langsung mengunduh peta pantai itu.

### 4.18f Muat ulang otomatis bila situs diperbarui (8 Des 2026)
- Tab HP yang dibiarkan terbuka sering dipulihkan dari memori tanpa memuat ulang, sehingga versi lama tetap tampil. `tools/versi-aset.mjs` kini juga menulis **versi situs** (gabungan semua `?v=`) ke `<meta name="versi-situs">` dan `versi.json`; `js/perbarui-versi.js` membandingkannya (tanpa cache) setiap halaman dibuka/kembali aktif dan **memuat ulang sekali** bila berbeda (dijaga `sessionStorage` agar tidak berulang).

### 4.18g Tampilan laptop diperkecil 80% (8 Des 2026)
- Atas permintaan pengguna, layar lebar (≥1024 px) memakai `html { zoom: 0.8 }` — sama dengan zoom 80% di Chrome: antarmuka lebih kecil, peta lebih lega. HP tetap 100%. Leaflet membaca skala ini sendiri (klik pin, geser, pop-up tetap tepat); ukuran yang diukur JS dari layar (tinggi deretan kartu `--tinggi-dw`) dibagi `currentCSSZoom`.

### 4.18h Wisatawan mancanegara di "Cara ke Sawarna" (9 Des 2026)
- Asal baru **Bandara Soekarno–Hatta (CGK)** (`mancanegara: true` di `js/rute.js`): **sewa mobil + sopir** (rute tol, waktu tempuh; **tanpa kisaran harga** — di luar lingkup peta) dan dua pilihan angkutan umum (Kereta Bandara → KRL → DAMRI KSPN; taksi ke Terminal Kalideres → bus PO Rudi). Bahasa Inggris → asal bawaan bandara.
- Bila asal bandara dipilih, tampil kotak **"Tips untuk wisatawan mancanegara"**: uang tunai & ATM, tarif tiket mancanegara **belum dipastikan (tanya di loket)**, tanpa ojek online, SIM lokal & peta offline, SIM internasional untuk motor, bahasa & keselamatan; tombol **Cari pemandu lokal** → visitsawarna.com/pemandu dan **Cari homestay** → visitsawarna.com/homestay.
- Klaim lama "tarif sama untuk wisatawan lokal & asing" dihapus (catatan bayar di kartu wisata & pin ATM Indomaret).

### 4.19 Hosting tile terpisah (Cloudflare Pages kedua, 3 Des 2026)
- Batas Cloudflare Pages 20.000 file **per proyek**. Tile peta dipindah ke proyek Pages kedua (repo `digitaldesasawarna/sawarna-tiles`, tanpa build, gratis, tanpa kartu); situs utama hanya halaman, data, ikon, JPG (±300 file). Bukan redirect: peta memuat gambar tile langsung dari alamat proyek kedua.
- Susunan folder repo tile = `assets/tiles` (Ciantir di akar, `tanjung-layar/`, `sawarna/`), `_headers` cache 1 tahun. Situs memilih sumber lewat `js/tile-dasar.js` (`window.TILE_DASAR`).
- Alur: `node tools/render-tiles.mjs …` → `bash tools/salin-tile.sh` (salin & commit ke repo tile) → `git push` di repo tile. Peta baru yang membuat proyek tile penuh → proyek tile berikutnya.
- R2 tidak dipakai: tidak punya batas pengeluaran otomatis dan perlu kartu.
- **4 Des 2026**: proyek tile pertama ±18.800 file, jadi Legon Pari memakai proyek ketiga `sawarna-tiles-2` (`window.TILE_DASAR_2`). Pembagian folder per repo di `tools/repo-tile.json`; `salin-tile.sh` & `cek-tile.mjs` memproses semua repo.

## 5. Peta detail (ilustrasi isometrik)

| Aspek | Ketentuan |
|---|---|
| Gaya | **Isometrik** (dimetrik 2:1, ala Rod Hunt / Icograms): bangunan diekstrusi dari jejak OSM (dinding berbayang, jendela, atap pelana/limas, garis tepi tipis); pohon, orang, kendaraan, payung sebagai objek tegak |
| Pohon & semak | **Gambar dari pengguna** (30 Nov 2026; semua gambar disimpan 1,4–2,5× lebih besar dari ukuran tampil agar tajam di zoom 20): tiga pohon rindang berbatang meliuk, pinus (cemara), dan tiga semak (bulat, kotak, cemara rimbun), alas rumputnya dibuang dan diberi bayangan lembut (`tools/ilustrasi/gambar/`, `pohon-gambar.mjs`); dipakai juga di peta besar. **Kelapa** = dua pohon kelapa cat air dari pengguna; pisang tetap vektor |
| Rumah | **Gambar rumah dari pengguna** (rumah kecil beratap biru, rumah beratap cokelat tua, rumah panjang, rumah besar berteras) di atas jejak OSM: dipilih dari bentuk & luas jejak, lebar mengikuti jejak. **Rapi di semua arah pandang**: gambar berdiri di tengah jejak, dicerminkan mengikuti arah sisi panjang jejak di layar, bayangan elips lembut (tanpa tapak jejak miring yang menyembul). Indomaret, minimarket, rumah kayu, dan penginapan tetap diekstrusi. Gambar vektor lama (rumah, pohon, kelapa, semak, masjid) **dihapus dari kode**, bukan ditimpa |
| Wilayah | Hanya batas wilayah wisata (`pulau`), dibentuk sebagai **pulau di atas awan**: tebing tanah berlapis dengan akar & tepi rumput di sisi darat, **air terjun** di sisi laut/muara, awan di sekeliling & bawah, langit biru muda (CSS) di luar pulau |
| Rumput | **Tekstur rumput dari gambar pengguna** (ubin rumput isometrik diluruskan jadi tekstur tampak atas, berulang tanpa sambungan) untuk daratan, taman homestay, dan dasar sawah; peta besar memakai tekstur yang sama diperbesar |
| Laut | Pita laut ±95 m dari garis pantai, ombak & buih (tanpa banana boat); **peselancar, kapal nelayan biru, dan perahu kayu = gambar dari pengguna** |
| Tutupan lahan | Hutan, kebun, sawah, lahan terbuka mengikuti **klasifikasi citra satelit** (`data/tutupan.json`); sawah berpetak persegi dengan warna sesuai citra (kering, tergenang, hijau); **tidak ada sawah di kawasan inti** |
| Sungai | Alur Sungai Cisawarna dari OSM (±18 m), hijau toska, berpohon di tepi, **mengalir sampai muara/laut**; jembatan di setiap jalan yang melintas |
| Jalan | Jalan OSM abu-abu (aspal/beton), digambar **berlapis** (bayangan → tepi putih → isi → marka) agar simpang menyatu rapi. Jalur ke pantai bergaya **sama dengan jalan lain** (abu-abu bertepi putih), sedikit lebih lebar: jalur Pintu 1 (20 unit) **khusus motor**, jalur Pintu 2 (26 unit, bermarka) untuk mobil & motor. Rumah yang terlalu dekat jalur digeser menjauh (±5 m dari tepi jalur) |
| UMKM & gazebo | **Gambar dari pengguna**: semua warung & kios titik survei = **lapak bertenda merah-putih**; bangunan kecil lain di tepi pantai = **gazebo beratap genteng** (juga gazebo di sawah); Pin titik hanya untuk TIC (titik BUMDes dihapus) |
| Poskespan | Pos Kesehatan Pantai: bangunan **pos kesehatan** (dinding putih, atap abu terang, palang merah), bukan lapak UMKM; pin berikon kotak-palang |
| Orang | **Aktor isometrik dari pengguna** (1 Des 2026): berdiri melipat tangan, dua orang bersalaman, membawa papan klip, menunjuk, berjalan; masing-masing juga versi cermin, tinggi ±12 unit |
| Perenang | **Gambar perenang dari pengguna** (1 Des 2026, 5 gaya: gaya bebas, punggung, mengapung), masing-masing juga versi cermin, panjang badan ±18 unit, di air dangkal sepanjang pantai dengan riak air putih |
| Loket tiket | **Gambar toko beratap belang biru-putih dari pengguna** (alas rumputnya dibuang): di Pintu 1 (lahan bekas toko bergaris, sisi barat jalan masuk) dan di titik survei Loket Tiket Pintu Masuk 2 |
| Kendaraan | Mobil hanya di jalan raya Sawarna–Bayah, jalur Pintu 2, dan **dua parkir mobil** (Parkir Mobil 1 & 2 dekat lapangan, koordinat survei); jalan masuk Pintu 1 & jalan desa di kawasan hanya motor. **Mobil = gambar isometrik dari pengguna** (biru, putih, merah, masing-masing juga versi cermin) dan sesekali **bus** di jalan raya |
| Bangunan usaha hasil survei | Di setiap titik UMKM/penginapan survei (Google Earth tim KKN) bangunannya digambar sesuai usahanya: **warung** (atap jerami keemasan), **kios** (atap tenda bergaris), **penginapan** (2 lantai, **atap hijau**); bila tidak ada jejak OSM dibuat bangunan kecil baru searah jalan, digeser dari jalur utama; pohon di sekitarnya dibuang agar terlihat |
| Bangunan khusus | Pintu 1: **Indomaret** (papan merah-kuning-biru) di timur jalan masuk — pada tampilan bawaan 225° Indomaret di **kiri** pintu masuk dan pintu masuk di **kanannya** — lalu rumah kayu beratap abu di barat jalan masuk (toko bergaris merah-putih-biru di sana dihapus, 1 Des 2026), jembatan busur **biru**; masjid = **gambar masjid berkubah dari pengguna** (tanpa alas rumput), digeser menjauhi jalan agar gambarnya tidak menimpa jalan; pin masjid ikut ke bangunannya; Gedung TIC (aula beratap pelana toska, jendela kaca tinggi); panggung bertribun (dinding keramik kuning, tugu putih); tulisan **PANTAI CIANTIR** merah di atas dinding batu |
| Zona | Tidak diberi warna/paving khusus; tanah mengikuti citra |
| Arah & sudut | 8 arah (0°–315°) × 3 sudut kamera (Rendah ±22°, Sedang 30°, Tinggi ±43°); tinggi objek mengikuti sudut |
| Penyajian | Tile WebP transparan per tampilan (`assets/tiles/{arah}[-t38|-t68]/{z}/{x}/{y}.webp`), zoom 16–20 (zoom 20 hanya tile yang menyentuh pulau, `js/tile-pulau.js`), gambar dipangkas ke pulau; zoom halus per ¼ tingkat; peta dikunci sebatas pulau. **Ketajaman**: tile zoom 20 (dan zoom teratas peta besar) berresolusi ganda (512 px per tile, tampil 256 px) dengan WebP kualitas 92, sehingga tajam di layar HP saat diperbesar; tile tidak pernah diregangkan di tampilan awal: lapisan zoom 19 aktif sejak zoom 18,5, layar HP (devicePixelRatio ≥ 1,5) memakai tile 20 sejak zoom 18,5, layar biasa sejak 19,5 |
| Label | Hanya label di dalam wilayah (Pantai Ciantir, Sungai Cisawarna); teks bersih dengan halo |

Yang **tidak** dilakukan: menempatkan objek secara acak, membuat jalan/fasilitas yang tidak ada, menampilkan citra satelit mentah, atau menggambar area di luar wilayah.

## 6. Alur utama

```
Merencanakan:  peta besar → ketuk ikon wisata → pop-up (tiket, waktu terbaik)
               → [Cara ke Sawarna] → pilih kota → rute pribadi / angkutan umum
               → [Petunjuk arah dari lokasi Anda] → Google Maps

Di lokasi:     scan QR (?dari=gerbang) → peta detail, 225°, berpusat di QR
               → marker kawasan UMKM → zoom masuk → pin warung → [WhatsApp]

Keselamatan:   tombol pelampung → lembar → [Telepon 115] / [Tunjukkan jalur evakuasi]

Bahasa:        ID | EN → seluruh teks antarmuka & isi berganti seketika
```

## 7. Konten & aset

- **Gaya bahasa**: ramah, singkat, sopan, informasi praktis lebih dulu; Inggris ditulis natural.
- **Angka rute & tiket**: rentang atau "±", selalu dengan sumber "keterangan warga" dan tanggal diperbarui.
- **Foto wisata** (peta besar): foto asli dari tim, dipangkas 2:1 ke objek khasnya, **640×400 WebP ±20–45 KB**, di `assets/foto/wisata/{id}.webp`.
- **Foto titik** (peta detail): **foto asli hasil survei** (16:9, ≥ 800 px, WebP ±60 KB, tanpa wajah tanpa izin); sementara foto contoh berupa potongan ilustrasi.
- **Ikon**: ikon garis untuk antarmuka & pin (8 kategori + tombol: kompas, lokasi, keselamatan, telepon, WhatsApp, bus, jam, info, tautan luar); **ikon ilustrasi berwarna** khusus untuk wisata di peta besar.

## 8. Aksesibilitas

- Kontras teks ≥ 4,5:1; target sentuh ≥ 44 px.
- Semua tombol ikon & marker kawasan punya label aksesibel dalam bahasa aktif; marker bisa dipakai dengan keyboard (Enter/Spasi).
- Lembar memakai `<dialog>` modal: Esc & klik di luar menutup, fokus kembali ke pemicu.
- Menghormati "kurangi gerakan"; informasi tidak hanya dibedakan lewat warna.

## 9. Perubahan dari v0.7

| v0.7 | v0.8 |
|---|---|
| 5–6 wisata (Karang Taraje menunggu konfirmasi) | **5 wisata**; Karang Taraje di luar lingkup (dihapus dari peta & Cara ke Sawarna) |
| Karang Bokor tanpa koordinat | Karang Bokor di **-6.97797, 106.27875**; pulau peta besar berakhir di Karang Bokor |
| Pop-up: foto 16:9, deskripsi 2–3 kalimat | Pop-up: **foto asli 2:1**, **deskripsi utuh**, kartu bisa digulir dengan tombol menempel di bawah |
| Ikon terpilih bercincin riak, transisi memudar antar peta | Ikon terpilih membesar 1,1×; perpindahan peta seketika |
| Titik UMKM contoh; homestay tanpa pin | **114 titik asli**: survei Google Earth (54 UMKM, toilet, loket, parkir, pos penjaga) + **34 penginapan** (survei & Google Maps); kategori baru **Penginapan**; bangunan usaha digambar di titiknya dan **pin dipaskan ke bangunannya** (`js/posisi-survei.js`) |
| Pin tiap UMKM & penginapan | **Tanpa pin per usaha**: cukup marker kawasan UMKM Pantai & Homestay (tampil di semua zoom); data survei tetap dipakai untuk bangunan usaha di ilustrasi |

### Perubahan dari v0.6

| v0.6 | v0.7 |
|---|---|
| Hanya Pantai Ciantir | **Peta besar Sawarna** + ikon khas wisata; Ciantir sebagai peta detail |
| Ilustrasi 2.5D, rotasi bebas dua jari | **Isometrik**, 8 arah × **3 sudut kamera**, zoom halus |
| Peta persegi penuh + luar kawasan hijau | **Pulau di atas awan** sesuai batas wilayah; tebing tanah, air terjun, awan, langit |
| Pilihan Ilustrasi/Satelit/Peta jalan | Hanya ilustrasi |
| Zona berwarna + label kapsul | **Marker kawasan bertingkat** berikon (tanpa teks), memudar ke pin detail |
| Pin 28 px, titik saat jauh | Pin 32 px, ukuran bertahap mengikuti zoom |
| Tanpa harga sama sekali | **Harga tiket masuk & parkir** ditampilkan (produk UMKM tetap tanpa harga) |
| — | **Lembar Cara ke Sawarna** (rute pribadi & umum per kota, info lokal per wisata, Google Maps) |
| — | Kategori **Informasi** (Gedung TIC) |

## 10. Risiko desain

| # | Risiko | Penanganan |
|---|---|---|
| D1 | Jumlah tile besar (±13.500 file per peta detail sejak zoom 20) | Gambar dipangkas ke pulau; WebP; rencana R2 / gabung tile (PRD §8) |
| D2 | Citra satelit tidak terbaru | Lengkapi dengan koordinat & foto survei |
| D3 | Ikon khas wisata terlalu "kartun" dibanding antarmuka bersih | Ikon ilustrasi hanya di peta; antarmuka tetap ikon garis; palet natural |
| D4 | Info rute/ongkos cepat berubah | Ditandai perkiraan + tanggal; dirawat pokdarwis |
| D5 | Lisensi citra | Citra hanya acuan klasifikasi/jiplakan; yang tampil ilustrasi buatan sendiri; atribusi OSM |

## 11. Skill pendukung desain

Skill antarmuka dari [jakubkrehel/skills](https://github.com/jakubkrehel/skills) (MIT) di `.claude/skills/` dipakai sebagai alat bantu; bila berbeda, **DESIGN.md yang diikuti**.

| Bagian | Skill |
|---|---|
| §1, seluruh layar | `better-interface` |
| §2, §2.1 | `better-colors` |
| §2 huruf | `better-typography` |
| §3 | `better-layout` |
| §4 | `better-ui` |
| §2.1 gerak, §4.1, §4.15 | `better-motion` |
| §8 | `better-accessibility` |
| §7, ID/EN | `better-writing` |
| Pemeriksaan perubahan | `interface-review` |
