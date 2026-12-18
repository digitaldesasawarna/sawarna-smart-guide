# User Manual — Peta Desa Wisata Sawarna

**Panduan untuk pengelola peta di Desa Sawarna (Pokdarwis / perangkat desa)**

| | |
|---|---|
| Alamat peta | **https://sawarna-smart-guide.pages.dev** |
| Dibuat oleh | Tim KKN UBHARA 2026 Desa Sawarna |
| Versi manual | 1.2 — 17 Desember 2026 |
| Untuk siapa | Pengelola yang akan menjaga isi peta setelah KKN selesai. **Tidak perlu bisa pemrograman.** |
| Panduan lain | Pekerjaan teknis (menambah tempat wisata, mengubah gambar peta) ada di [Technical Manual](TECHNICAL-MANUAL.md) |

---

## Daftar isi

- [0. Sebelum mulai](#0-sebelum-mulai)
- [Bagian I — Mengenal peta](#bagian-i--mengenal-peta)
  - [1. Tur fitur peta](#1-tur-fitur-peta)
  - [2. Pekerjaan rutin](#2-pekerjaan-rutin)
- [Bagian II — Memperbarui informasi](#bagian-ii--memperbarui-informasi)
  - [3. Mengenal Google Sheets "Info Wisata Sawarna"](#3-mengenal-google-sheets-info-wisata-sawarna)
  - [4. Mengubah info wisata](#4-mengubah-info-wisata)
  - [5. Mengganti foto wisata](#5-mengganti-foto-wisata)
  - [6. Memastikan perubahan sudah tampil](#6-memastikan-perubahan-sudah-tampil)
- [Bagian III — Kalau ada masalah](#bagian-iii--kalau-ada-masalah)
  - [7. Gejala & tindakan](#7-gejala--tindakan)
  - [8. Kontak bantuan](#8-kontak-bantuan)
- [Bagian IV — Akun & serah terima](#bagian-iv--akun--serah-terima)
  - [9. Akun yang menghidupkan peta](#9-akun-yang-menghidupkan-peta)
- [Lampiran](#lampiran)

---

## 0. Sebelum mulai

### 0.1 Apa itu Peta Desa Wisata Sawarna?

Peta interaktif di internet yang membantu wisatawan menjelajahi Desa Sawarna. Pengunjung cukup membuka alamat peta atau memindai QR — **tanpa memasang aplikasi**. Isinya:

- **Peta besar Desa Sawarna** berisi 16 tempat wisata, Kantor Desa, dan Galeri Pisang Sale Salequ.
- **Peta detail 5 pantai** (Ciantir, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor) berisi warung, penginapan, toilet, parkir, dan fasilitas lain.
- Info **tiket, parkir, jam buka, akses, dan cara ke Sawarna** dari berbagai kota.
- Tombol **Darurat**: info keselamatan pantai dan nomor penting.
- **Peta offline** (gambar JPG) yang bisa disimpan di HP untuk dipakai saat tidak ada sinyal.
- Dua bahasa: **Indonesia & Inggris**.

### 0.2 Cara memakai manual ini

Pekerjaan pengelola dibagi tiga tingkat. Kerjakan hanya yang sesuai tingkat Anda.

| Tingkat | Contoh pekerjaan | Siapa | Bab |
|---|---|---|---|
| **A. Rutin** | Membagikan QR, membantu pengunjung, cek mingguan | Semua pengelola | 1–2 |
| **B. Bulanan / ringan** | Ubah harga tiket, jam buka, akses, dan foto lewat Google Sheets & Drive | Pengelola yang bisa memakai HP/laptop | 3–6 |
| **C. Teknis** | Tambah tempat wisata baru, ubah gambar peta, buat ulang JPG | Relawan teknis | [Technical Manual](TECHNICAL-MANUAL.md) |

> 💡 **Tanda dalam manual:** 💡 = tips · ⚠️ = hati-hati · ✅ = cara memastikan berhasil. Angka bulat berwarna (①②③) di gambar sesuai dengan nomor di penjelasannya.

### 0.3 Istilah

| Istilah | Artinya |
|---|---|
| **Peta besar** | Halaman awal: seluruh Desa Sawarna dengan ikon tiap tempat wisata. |
| **Peta detail** | Peta satu pantai yang lebih rinci (warung, toilet, parkir). |
| **Kartu** | Kotak info yang muncul saat sebuah ikon/titik diketuk. |
| **Google Sheets** | Tabel di internet milik Google (seperti Excel). Di sinilah info wisata diubah. |
| **Google Drive** | Penyimpanan berkas milik Google. Folder "Foto Wisata Sawarna" dipakai untuk mengganti foto. |
| **GitHub** | Tempat penyimpanan semua berkas peta. Dipakai relawan teknis. |
| **Cloudflare** | Layanan yang menayangkan peta di internet. Tidak perlu dibuka pengelola. |
| **Tayang / live** | Perubahan sudah bisa dilihat semua pengunjung. |
| **Cache** | Salinan peta yang tersimpan di HP pengunjung agar cepat dibuka. Kadang membuat perubahan baru terlihat setelah halaman dimuat ulang. |
| **JPG unduhan / peta offline** | Gambar peta yang bisa disimpan di HP dan dicetak. |

---

# Bagian I — Mengenal peta

## 1. Tur fitur peta

Kenali dulu semua yang dilihat pengunjung, supaya Anda bisa membantu mereka dan tahu bagian mana yang perlu diperbarui.

### 1.1 Saat peta pertama dibuka

Setelah logo pembuka memudar (±1 detik), pengunjung baru melihat **ajakan menyimpan peta offline**. Ajakan ini hanya muncul **sekali per HP**.

<img src="gambar/um-02-ajakan-unduh.jpg" alt="Ajakan menyimpan peta offline saat peta pertama dibuka" width="300">

| No. | Bagian | Fungsinya |
|---|---|---|
| ① | **Peta ilustrasi 3D (16 wisata)** | Menyimpan gambar peta bergambar seluruh desa ke HP. |
| ② | **Peta kawasan 2D + rute** | Menyimpan peta datar berisi jalan dan rute ke tiap wisata. |
| ③ | **Nanti** | Menutup ajakan. Peta tetap bisa diunduh kapan saja lewat tombol unduh di kanan atas. |

💡 Sarankan pengunjung menyimpan peta **saat masih di jalan raya / penginapan**, karena sinyal di pantai sering hilang.

### 1.2 Peta besar Desa Sawarna

<img src="gambar/um-01-peta-besar.jpg" alt="Peta besar Desa Sawarna di HP dengan penanda nomor" width="300">

| No. | Bagian | Fungsinya |
|---|---|---|
| ① | **Pilihan bahasa ID / EN** | Ketuk **EN** untuk bahasa Inggris, **ID** untuk Indonesia. Pilihan diingat di HP. |
| ② | **Tombol unduh** (panah ke bawah) | Menyimpan peta offline (JPG). |
| ③ | **Ikon tempat wisata** | Ketuk untuk membuka kartu info tempat itu. |
| ④ | **Darurat** | Info keselamatan pantai & nomor darurat. |
| ⑤ | **Perbesar / perkecil (+ / −)** | Mendekatkan atau menjauhkan peta. Bisa juga dengan mencubit layar. |
| ⑥ | **Cara ke Sawarna** | Panduan perjalanan dari kota asal. |
| ⑦ | **Deretan kartu "Pilih tempat wisata"** | Geser ke samping untuk melihat semua tempat; ketuk salah satu untuk membukanya. **Terdekat** mengurutkan wisata dari yang paling dekat dengan lokasi pengunjung (izinkan akses lokasi); tiap kartu diberi nomor peringkat & jarak garis lurus. **Urutan awal** mengembalikan urutan semula. **Sembunyikan** membuat peta lebih lega. |
| ⑧ | **Tentang (ⓘ)** | Profil Desa Sawarna, kontak, dan tim pembuat peta (Bagian 1.7). |

Selain 16 tempat wisata, peta besar juga menampilkan **tempat penting** dengan label biru tua: **Kantor Desa Sawarna** dan **Galeri Pisang Sale Salequ** (oleh-oleh pisang sale di Bangsal Pascapanen Kelompok Tani Sawarna Tani).

Di laptop, tampilannya sama tetapi lebih lebar:

<img src="gambar/um-09-laptop.jpg" alt="Peta besar di layar laptop" width="640">

### 1.3 Kartu tempat wisata

Muncul saat ikon atau kartu di deretan bawah diketuk.

<img src="gambar/um-03-kartu-wisata.jpg" alt="Kartu info Pantai Ciantir" width="300">

| No. | Bagian | Fungsinya |
|---|---|---|
| ① | **Foto** | Foto tempat wisata. Nama pemotret atau sumber foto tampil di pojok kanan bawah (dari kolom **Foto oleh** di Sheet, atau sumber internet beserta lisensinya). |
| ② | **Nama & deskripsi** | Penjelasan singkat tempat. |
| ③ | **Info** | Tiket masuk, parkir, waktu terbaik, dan catatan pembayaran. *Bagian ini yang bisa Anda ubah lewat Google Sheets (Bab 4).* Di bawahnya ada catatan tetap di setiap wisata: sinyal sering lemah dan beberapa warung menyediakan **voucher WiFi**. |
| ④ | **Lihat warung, toilet & parkir** | (Hanya pantai yang punya peta detail) membuka peta detail pantai itu. |
| ⑤ | **Petunjuk arah dari lokasi Anda** | Membuka Google Maps menuju tempat itu. |

Tempat tanpa peta detail menampilkan tombol **Cara ke Sawarna** sebagai ganti tombol ④.

### 1.4 Peta detail pantai

Ada 5 pantai dengan peta detail: **Ciantir, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor**.

<img src="gambar/um-04-peta-detail.jpg" alt="Peta detail Pantai Ciantir" width="300">

| No. | Bagian | Fungsinya |
|---|---|---|
| ① | **← Sawarna** | Kembali ke peta besar. |
| ② | **Saring tempat** | Ketuk kategori (Kuliner & UMKM, Penginapan, Toilet, Tiket & Parkir, dst.) untuk menampilkan jenis tempat itu saja. **Semua** menampilkan semuanya lagi. |
| ③ | **Titik layanan** | Ketuk untuk melihat kartu warung/penginapan/fasilitas. |
| ④ | **Lokasi saya & Arah pandang** | Tombol atas menampilkan posisi pengunjung di peta (bila GPS diizinkan). Tombol bawah memutar sudut pandang peta dan berisi pilihan lain. |

Kartu titik layanan:

<img src="gambar/um-05-kartu-titik.jpg" alt="Kartu titik layanan di peta detail" width="300">

### 1.5 Cara ke Sawarna

Panduan perjalanan dari **Jakarta, Bandara Soekarno-Hatta, Depok, Rangkasbitung, Serang, Bogor, Sukabumi, Cianjur, Bandung, dan Pelabuhan Ratu**, untuk kendaraan pribadi dan angkutan umum, lengkap dengan tautan **Sumber** untuk info dari internet.

<img src="gambar/um-06-cara-ke-sawarna.jpg" alt="Panel Cara ke Sawarna" width="300">

| No. | Bagian | Fungsinya |
|---|---|---|
| ① | **Tujuan wisata** | Pilih tempat yang ingin dituju. |
| ② | **Berangkat dari** | Pilih kota asal. |
| ③ | **Mobil / motor pribadi & Angkutan umum** | Rute, waktu tempuh, dan perkiraan ongkos. |

⚠️ Info angkutan (tarif ojek, DAMRI, jadwal bus) **belum bisa diubah lewat Google Sheets**. Catat perubahannya dan serahkan ke relawan teknis.

### 1.6 Darurat

<img src="gambar/um-07-darurat.jpg" alt="Panel Darurat berisi info keselamatan dan nomor penting" width="300">

Berisi arti bendera pantai, cara selamat dari arus balik, petunjuk evakuasi tsunami, dan **nomor darurat** yang bisa langsung ditelepon (112, 115 Basarnas, 119 ambulans, 110 polisi, 113 pemadam, Pos Balawista Ciantir).

Nomor lokal: **Pos Balawista Ciantir +62 877-7279-4909**. ⚠️ Nomor **Puskesmas terdekat** masih "Nomor menyusul" — segera serahkan nomor resminya ke relawan teknis (lihat Lampiran L2).

### 1.7 Tentang

Tombol **ⓘ** di ujung kanan header (HP) atau tombol **Tentang** di pojok kanan atas layar (laptop; juga dengan mengetuk logo Sawarna) membuka jendela **Tentang** yang tampil besar di tengah layar:

1. Foto & profil singkat Desa Sawarna, plus ringkasan isi peta.
2. **Peta wilayah** (Google Maps) dan tautan "Buka di Google Maps".
3. **Kontak**: Kantor Desa Sawarna (alamat, buka Senin–Jumat, petunjuk arah) dan Instagram KKN.
4. **Tentang website ini**: tim KKN pembuat peta beserta foto dan perannya.

<img src="gambar/um-08-tentang.jpg" alt="Jendela Tentang berisi profil Desa Sawarna" width="300">

Isi panel ini diubah oleh relawan teknis (Technical Manual 4.7).

### 1.8 Peta offline (JPG)

Tombol unduh (②, Bagian 1.2) menyimpan gambar peta resolusi tinggi (±3–5 MB) yang:

- bisa dibuka di galeri HP **tanpa sinyal**;
- cukup tajam untuk **dicetak A3** (baliho, papan informasi);
- tersedia dalam bahasa Indonesia & Inggris.

| Peta | Isi |
|---|---|
| Peta ilustrasi 3D Desa Sawarna | Gambar seluruh desa, 16 wisata bernomor, nomor darurat, QR |
| Peta kawasan 2D + rute | Peta datar, jalan, rute ke tiap wisata, info singkat tiap wisata |
| Peta tiap pantai (5) | Warung, penginapan, toilet, parkir di pantai itu |

Di pita judul setiap JPG tercantum logo **Pokdarwis Desa Sawarna, BUMDes Warna Jaya, Universitas Bhayangkara Jakarta Raya, dan KKN Kelompok 42**.

<img src="gambar/um-17-jpg-kawasan.jpg" alt="Contoh JPG peta kawasan Desa Wisata Sawarna" width="640">

---

## 2. Pekerjaan rutin

### 2.1 Membagikan peta

Bagikan alamat **https://sawarna-smart-guide.pages.dev** lewat WhatsApp, Instagram, atau brosur. Saat dibagikan di WhatsApp, tautan otomatis menampilkan gambar peta dan judul.

Tautan khusus yang langsung membuka peta pantai tertentu:

| Pantai | Tautan |
|---|---|
| Ciantir | `https://sawarna-smart-guide.pages.dev/?peta=ciantir` |
| Tanjung Layar | `https://sawarna-smart-guide.pages.dev/?peta=tanjung-layar` |
| Legon Pari | `https://sawarna-smart-guide.pages.dev/?peta=legon-pari` |
| Goa Langir | `https://sawarna-smart-guide.pages.dev/?peta=goa-langir` |
| Karang Bokor | `https://sawarna-smart-guide.pages.dev/?peta=karang-bokor` |

Tambahkan `&bahasa=en` di akhir tautan (atau `?bahasa=en` untuk peta besar) agar langsung terbuka dalam bahasa Inggris, misalnya `https://sawarna-smart-guide.pages.dev/?peta=ciantir&bahasa=en`.

Untuk QR di lokasi tertentu (misalnya di pintu masuk), tambahkan `&dari=<id titik>` agar peta langsung menunjuk "Anda di sini". Daftar id titik: [EMBED-TITIK.md](../EMBED-TITIK.md).

### 2.2 Memasang QR

1. Pakai gambar QR yang sudah ada di setiap JPG peta (pojok kanan bawah), atau buat QR dari alamat peta dengan pembuat QR gratis.
2. Cetak minimal **5 × 5 cm** dan tempel di tempat yang mudah dilihat: loket tiket, pintu masuk, homestay, warung, papan informasi.
3. Tambahkan tulisan ajakan, misalnya: *"Pindai untuk peta wisata Sawarna — simpan peta offline sebelum ke pantai."*

✅ Coba pindai QR yang sudah ditempel dengan HP sendiri sebelum ditinggal.

### 2.3 Mencetak peta untuk baliho / papan informasi

1. Buka peta di laptop → ketuk tombol unduh → pilih peta yang diinginkan.
2. Berkas JPG tersimpan di folder **Unduhan**.
3. Bawa ke percetakan. Ukuran yang disarankan: **A3 atau lebih besar**, kertas/vinyl tahan air untuk di luar ruangan.

💡 Untuk **banner / baliho besar** (lebih dari A2), berikan ke percetakan berkas **PDF cetak** di folder serah terima Google Drive (`peta-…-cetak.pdf`, 10.000 px, ±169 × 113 cm pada 150 dpi). Percetakan bisa menyesuaikan ukurannya; perbandingan sisi 3 : 2.

💡 Tanggal "Diperbarui …" di JPG menunjukkan kapan peta itu dibuat. Cetak ulang bila info penting (tiket, nomor darurat) berubah.

### 2.4 Memasang peta di website desa

Peta bisa ditempel di website desa/Pokdarwis. Berikan potongan kode berikut kepada pengelola website:

```html
<iframe
  src="https://sawarna-smart-guide.pages.dev/"
  title="Peta Wisata Desa Sawarna"
  style="width:100%; height:80vh; min-height:560px; border:0; border-radius:16px;"
  allow="geolocation; fullscreen"
  loading="lazy"
  referrerpolicy="strict-origin-when-cross-origin">
</iframe>
```

Di WordPress pakai blok **Custom HTML**; di Google Sites: **Sisipkan → Sematkan → Kode sematan**.

Panduan lengkap: [docs/EMBED.md](../EMBED.md).

### 2.5 Cek mingguan (±5 menit)

Lakukan setiap minggu, misalnya Senin pagi. Daftar centang yang bisa dicetak ada di Lampiran L3.

| | Langkah | Hasil yang benar ✅ |
|---|---|---|
| ☐ | Buka peta di HP | Peta & ikon wisata muncul dalam beberapa detik |
| ☐ | Ketuk 2–3 tempat wisata | Kartu terbuka, foto & info tiket tampil |
| ☐ | Ketuk **Lihat warung, toilet & parkir** di Pantai Ciantir | Peta detail muncul dengan titik-titik layanan |
| ☐ | Ketuk tombol unduh → salah satu peta | JPG terunduh dan bisa dibuka di galeri |
| ☐ | Bandingkan harga tiket di peta dengan kenyataan | Sama. Bila berbeda → Bab 4 |

### 2.6 Menampung masukan

Catat setiap masukan pengunjung atau warga (harga berubah, warung tutup, jalan rusak) di buku catatan atau grup WhatsApp pengelola. Kerjakan yang bisa lewat Google Sheets (Bab 4); sisanya kumpulkan untuk relawan teknis.

---

# Bagian II — Memperbarui informasi

> Info wisata diubah lewat **Google Sheets "Info Wisata Sawarna"** milik akun desa — **tanpa GitHub, tanpa kode**. Peta membaca Sheet ini setiap kali dibuka. Salah ketik tidak akan merusak peta: bila isi Sheet bermasalah, peta otomatis memakai data cadangan.

## 3. Mengenal Google Sheets "Info Wisata Sawarna"

### 3.1 Membuka Sheet

1. Buka **Google Drive** (drive.google.com) atau aplikasi **Google Sheets** di HP, masuk dengan **akun Google yang diundang** sebagai editor.
2. Buka berkas **"Info Wisata Sawarna"**.

💡 Belum punya akses? Minta pemegang akun desa membagikan Sheet ke email Anda sebagai **Editor** (tombol **Bagikan** di kanan atas Sheet).

### 3.2 Isi Sheet

<img src="gambar/um-10-sheet-kolom.png" alt="Isi Google Sheets Info Wisata Sawarna dan arti kolomnya" width="720">

- **Satu baris = satu tempat** (16 wisata + Kantor Desa + Galeri Pisang Sale), disusul **baris UMKM** (warung, toko, sewa, penginapan di Pantai Ciantir) yang hanya memakai kolom **WhatsApp** (4.3).
- ① Kolom **id** dan **Nama tempat** adalah penanda — **jangan diubah**. Peta mencocokkan baris dengan id ini.
- ② Kolom yang **boleh diubah** (masing-masing ada versi Indonesia dan **(EN)** bahasa Inggris):

| Kolom | Tampil di peta sebagai | Contoh isi |
|---|---|---|
| Deskripsi | Penjelasan di bawah nama tempat | Pantai berpasir putih yang luas… |
| Tiket | **Tiket masuk** | Rp10.000/orang, dibayar di loket Pintu Masuk 1 atau 2. |
| Parkir | **Parkir** | Mobil Rp25.000, motor Rp5.000. |
| Waktu terbaik / jam buka | **Waktu terbaik** | Setiap hari 07.00–17.30 WIB. |
| Akses | **Akses** (cara menuju lokasi) | Dari jalan raya ±3 menit jalan kaki. |
| Keamanan | **Keamanan** | Jangan berenang saat bendera merah. |
| Sinyal | **Sinyal HP** | Telkomsel kuat, operator lain lemah. |
| Diperbarui (tgl-bln-thn) | Tanggal "diperbarui" di panel Cara ke Sawarna | 10-12-2026 |
| Foto (tautan Drive) | Foto di kartu & deretan kartu (Bab 5) | https://drive.google.com/file/d/…/view |
| WhatsApp | Tombol **WhatsApp** di kartu UMKM (4.3) — **hanya dengan izin pemilik** | 0812 3456 7890 |
| Foto oleh | Nama pemotret di pojok foto (foto Drive maupun foto bawaan). Perubahan Sheet tampil di peta ±5 menit kemudian — Google menunda CSV yang dipublikasikan | Budi, Pokdarwis |

- ③ Kolom **Diperbarui** diisi tanggal perubahan dengan format **tgl-bln-thn**, contoh `10-12-2026`.

### 3.3 Aturan pengisian (wajib dibaca)

| Aturan | Penjelasan |
|---|---|
| **Sel kosong** | Peta memakai teks bawaan (yang dibuat tim KKN). |
| **Tulis `-` (tanda minus saja)** | Info itu **disembunyikan** dari peta. Pakai bila info sudah tidak berlaku. |
| **Isi dua bahasa** | Setiap mengubah kolom Indonesia, ubah juga kolom (EN). Bila tidak bisa berbahasa Inggris, gunakan Google Terjemahan lalu periksa angkanya. |
| **Singkat & jelas** | Maksimal ±600 huruf per sel. Tulis angka lengkap: `Rp10.000/orang`, `07.00–17.30 WIB`. |
| **Jangan data pribadi** | Isi Sheet dapat dibaca umum. Jangan menulis nomor HP pribadi tanpa izin pemiliknya. |
| **Jangan ubah judul kolom** | Baris paling atas (judul kolom) harus tetap sama persis. |
| **Jangan menambah/menghapus baris** | Tempat wisata baru hanya bisa ditambah oleh relawan teknis. |

---

## 4. Mengubah info wisata

Contoh: harga tiket Pantai Ciantir naik dari Rp10.000 menjadi Rp15.000.

### Langkah 1 — Cari baris tempatnya

Buka Sheet, cari baris **ciantir** (Pantai Ciantir). Di HP, ketuk ikon kaca pembesar lalu ketik nama tempat.

### Langkah 2 — Ubah isi sel

<img src="gambar/um-11-sheet-ubah.png" alt="Mengubah isi sel Tiket di Google Sheets" width="720">

1. ① Ketuk/klik **dua kali** sel di kolom **Tiket** pada baris ciantir.
2. ② Ubah isinya, misalnya menjadi `Rp15.000/orang, dibayar di loket Pintu Masuk 1 atau 2.` lalu tekan **Enter**.
3. ③ Ubah juga kolom **Tiket (EN)**: `IDR 15,000/person, paid at the Entrance 1 or 2 ticket booth.`
4. ④ Isi kolom **Diperbarui** dengan tanggal hari ini, misalnya `15-01-2027`.

Google Sheets **menyimpan otomatis** — tidak ada tombol simpan.

### Langkah 3 — Tunggu & periksa

Tunggu **±5 menit** (Google memperbarui tautan publikasi secara berkala), lalu periksa di peta (Bab 6). Isi kolom **Tiket** tampil di kartu wisata pada baris **Tiket masuk** (bertanda ✓ di gambar):

<img src="gambar/um-14-hasil-di-peta.jpg" alt="Baris Tiket masuk di kartu wisata menampilkan isi kolom Tiket dari Sheet" width="300">

### 4.1 Contoh perubahan lain

| Ingin… | Kolom yang diubah | Contoh isi baru |
|---|---|---|
| Mengubah tarif parkir | Parkir / Parkir (EN) | `Mobil Rp30.000, motor Rp5.000.` |
| Mengubah jam buka | Waktu terbaik / jam buka | `Setiap hari 08.00–17.00 WIB.` |
| Memberi peringatan jalan rusak | Akses | `Jalan desa sedang diperbaiki; motor lewat jalur samping SD.` |
| Mengganti deskripsi | Deskripsi | (kalimat baru, 1–2 kalimat) |

### 4.2 Menyembunyikan info yang tidak berlaku

<img src="gambar/um-12-sheet-sembunyikan.png" alt="Menulis tanda minus untuk menyembunyikan info dan mengosongkan sel untuk mengembalikan teks bawaan" width="720">

- ① Tulis **`-`** di sel → baris info itu **hilang** dari kartu wisata. Contoh di gambar: tiket Pantai Legon Pari disembunyikan (misalnya karena sudah digratiskan).
- ② **Kosongkan sel** (hapus isinya) → peta kembali memakai **teks bawaan** tim KKN. Contoh di gambar: tiket Pantai Goa Langir kembali ke teks bawaan.

### 4.3 Menambah atau mengubah nomor WhatsApp UMKM

1. Minta **izin pemilik usaha** dulu: nomornya akan tampil untuk umum.
2. Cari baris UMKM-nya (ketik nama warung di pencarian Sheet). Nama yang sama (mis. "Warung") dibedakan lewat kolom **Lokasi (Google Maps)** — buka tautannya untuk melihat titiknya.
3. Isi kolom **WhatsApp**, misalnya `0812 3456 7890` atau `+62 812-3456-7890` (peta mengubahnya sendiri menjadi 62…). Untuk **mengubah**, timpa isinya; untuk **menghapus**, tulis `-` atau kosongkan.
4. Tunggu ±5 menit, lalu buka kartu warung itu di peta detail: tombol **WhatsApp** muncul dan membuka obrolan dengan pesan pembuka.

💡 Nomor yang tidak sah (bukan nomor HP Indonesia) diabaikan, jadi tombol tidak muncul. Periksa lagi angkanya.

### 4.4 Yang belum bisa diubah lewat Sheet

Catat dan serahkan ke relawan teknis:

- Info **angkutan umum** di "Cara ke Sawarna" (tarif ojek, DAMRI, jadwal bus).
- **Menambah tempat wisata baru**, mengubah **nama tempat**, atau memindahkan **titiknya** di peta.
- Titik **warung, penginapan, toilet** di peta detail pantai.
- **Nomor darurat**.
- **JPG peta unduhan** — tidak ikut berubah otomatis; perlu dibuat ulang oleh relawan teknis setelah ada perubahan penting.

---

## 5. Mengganti foto wisata

Foto diganti lewat **Google Drive + Sheet yang sama** — tanpa GitHub, tanpa memotong atau mengecilkan foto, tanpa aturan nama berkas. Peta memotong & mengecilkan foto secara otomatis.

> 💡 **Foto yang sudah tampil di peta tidak perlu diunggah ke Drive.** Foto itu sudah tersimpan di dalam peta sebagai **foto bawaan** dan tetap dipakai selama kolom *Foto (tautan Drive)* di barisnya **kosong**. Drive hanya dipakai untuk:
>
> - **mengganti** foto lama dengan foto yang lebih bagus, atau
> - **menambah** foto untuk tempat yang belum punya foto (bertanda ➕ di Lampiran L1).
>
> Mengunggah ulang foto lama justru membuat salinan ganda dan membuat foto bergantung pada Drive.

| Isi kolom *Foto (tautan Drive)* | Yang tampil di peta |
|---|---|
| **Kosong** | Foto bawaan (yang sudah ada sekarang) — atau ikon bila tempat itu belum punya foto |
| **Link foto Drive** | Foto dari Drive |
| **`-`** | Tanpa foto, hanya ikon |

### 5.1 Persiapan sekali saja (pemegang akun desa)

1. Di Google Drive akun desa, buat folder **"Foto Wisata Sawarna"**.
2. Klik kanan folder → **Bagikan** → bagian *Akses umum* pilih **Siapa saja yang memiliki link** → peran **Pelihat** → **Selesai**.
3. Undang pengelola lain sebagai **Editor** folder (agar bisa mengunggah).

Semua foto di folder ini otomatis bisa ditampilkan peta. ⚠️ Foto di luar folder ini (atau folder yang aksesnya *Dibatasi*) tidak akan tampil — peta memakai foto lama.

### 5.2 Syarat foto

| Syarat | Keterangan |
|---|---|
| **Hak pakai** | Foto **milik sendiri/tim**, atau ada **izin pemotret**. ⚠️ **Jangan** mengambil foto dari Google/Instagram tanpa izin pemiliknya. |
| **Bentuk** | Sebaiknya **mendatar** (HP dimiringkan). Foto langsung dari kamera HP boleh — tidak perlu dipotong atau dikecilkan. |
| **Isi** | Terang, tidak buram, menampilkan ciri khas tempat. Hindari wajah orang yang jelas tanpa izin. |

### 5.3 Tiga langkah mengganti foto

<img src="gambar/um-18-foto-drive.png" alt="Mengunggah foto ke Google Drive, menyalin link, dan menempelkannya di Sheet" width="720">

1. ① **Unggah foto** ke folder **"Foto Wisata Sawarna"** (aplikasi Google Drive di HP: tombol **+** → **Upload**).
2. ② Ketuk titik tiga (⋮) di foto itu → **Bagikan** → **Salin link**.
3. ③ Buka Sheet "Info Wisata Sawarna", cari baris tempat wisatanya, **tempel link** di kolom **Foto (tautan Drive)**. ④ Isi kolom **Foto oleh** dengan nama pemotret (mis. `Budi, Pokdarwis`) — nama ini tampil di pojok foto.

Tunggu **±5 menit**, lalu periksa di peta (Bab 6). Contoh hasil: foto tampil di kartu dengan keterangan "Foto: Budi, Pokdarwis" di pojok kanan bawah.

### 5.4 Yang perlu diketahui

| Ingin… | Lakukan |
|---|---|
| Kembali ke foto lama | **Kosongkan** sel *Foto (tautan Drive)* |
| Tidak menampilkan foto sama sekali (hanya ikon) | Tulis **`-`** di sel *Foto (tautan Drive)* |
| Mengganti dengan foto lain | Ulangi 5.3 dengan foto baru; tempel link baru di sel yang sama |
| Foto tidak muncul | Pastikan yang disalin **link file foto** (bukan link folder) dan foto ada di folder "Foto Wisata Sawarna" |
| Memberi nama pemotret untuk **foto bawaan** | Isi **Foto oleh** saja, biarkan *Foto (tautan Drive)* kosong |

- Bila foto Drive gagal dimuat, peta otomatis memakai foto lama atau ikon — kartu tidak akan kosong.
- Foto dari Drive **belum otomatis masuk JPG peta offline**; relawan teknis menyalinnya saat membuat ulang JPG.
- **Jangan menghapus** foto dari Drive selama link-nya masih dipakai di Sheet.
- Foto di peta diberi **pengaman ringan**: tidak bisa disimpan lewat klik kanan, tekan lama, atau diseret. Tangkapan layar tetap bisa, jadi tetap pakai hanya foto yang berizin.

## 6. Memastikan perubahan sudah tampil

1. Tunggu **±5 menit** setelah mengubah Sheet (termasuk tautan foto).
2. Buka peta di HP menggunakan **jendela penyamaran/incognito** (Chrome: titik tiga → *Tab Samaran baru*), agar tidak memakai salinan lama.
3. Buka kartu tempat yang diubah. ✅ Info baru tampil.
4. Periksa juga versi bahasa Inggris (ketuk **EN**).

### 6.1 Membatalkan perubahan yang salah

<img src="gambar/um-13-sheet-histori.png" alt="Membuka histori versi Google Sheets untuk memulihkan versi lama" width="720">

1. ① Di Sheet, buka menu **File**.
2. ② Arahkan ke **Histori versi**, lalu ③ pilih **Lihat histori versi**. Panel histori terbuka di kanan.
3. ④ Pilih versi **sebelum** perubahan yang salah (tercatat tanggal, jam, dan nama pengubah).
4. ⑤ Klik **Pulihkan versi ini**.

💡 Histori versi paling mudah dibuka lewat **browser di laptop**. Di HP, buka Sheet lewat browser Chrome dengan mode **Situs desktop** (titik tiga → centang *Situs desktop*).

### 6.2 Perubahan tidak muncul sama sekali?

| Periksa | Perbaikan |
|---|---|
| Kolom **id** atau judul kolom ikut berubah | Kembalikan seperti semula (pakai Histori versi). |
| Baru diubah kurang dari 5 menit | Google menunda pembaruan Sheet yang dipublikasikan ±5 menit. Tunggu, lalu buka ulang peta di jendela penyamaran. |
| Sudah lebih dari 15 menit | Pastikan Sheet masih **dipublikasikan**: File → Bagikan → Publikasikan ke web → harus tertulis "Dipublikasikan". |
| Hanya versi EN yang belum berubah | Kolom (EN) belum diisi. |
| Masih tidak muncul | Hubungi relawan teknis (Bab 8). |

---

# Bagian III — Kalau ada masalah

## 7. Gejala & tindakan

| Gejala | Kemungkinan penyebab | Yang bisa Anda lakukan | Hubungi teknis bila… |
|---|---|---|---|
| Peta putih / kosong | Sinyal lemah; layanan sedang gangguan | Coba lagi dengan sinyal bagus; coba di HP lain | Masih kosong setelah 1 jam di beberapa HP |
| Hanya langit, gambar pulau tidak muncul | Gambar peta (tile) gagal dimuat | Muat ulang halaman | Terjadi di semua HP |
| Info dari Sheet tidak muncul | Sheet tidak dipublikasikan / judul kolom berubah | Lihat Bab 6.2 | Sudah diperiksa, tetap tidak muncul |
| Foto baru tidak muncul / masih foto lama | Link yang disalin link folder; foto di luar folder bersama; cache HP | Salin ulang link **file**; buka dengan jendela penyamaran | Masih foto lama setelah 1 hari |
| Info di JPG unduhan berbeda dengan peta | JPG belum dibuat ulang | Catat perubahannya | Selalu — JPG dibuat ulang oleh teknis |
| Situs tidak bisa dibuka sama sekali | Akun Cloudflare/GitHub bermasalah | — | **Segera** |
| Ada tanda ❌ merah di GitHub | Berkas yang diunggah salah | Klik ❌ → Details, baca pesannya | Tidak paham pesannya |

## 8. Kontak bantuan

Isi dan perbarui setiap ada pergantian orang.

| Peran | Nama | Kontak (WA/email) |
|---|---|---|
| Pemegang akun Google (Sheet) | | |
| Pemegang akun GitHub & Cloudflare | | |
| Relawan teknis | | |
| Perwakilan tim KKN UBHARA 2026 | | |
| Dosen pembimbing lapangan | | |

---

# Bagian IV — Akun & serah terima

## 9. Akun yang menghidupkan peta

### 9.1 Daftar akun

| Akun | Gunanya | Akibat bila akses hilang |
|---|---|---|
| **Google** (pemilik Sheet "Info Wisata Sawarna" & folder Drive "Foto Wisata Sawarna") | Mengubah info & foto wisata | Info & foto tidak bisa diperbarui (peta tetap jalan dengan data terakhir) |
| **GitHub** organisasi `digitaldesasawarna` | Menyimpan semua berkas peta | Peta tidak bisa diubah sama sekali |
| **Cloudflare Pages** (4 proyek: `sawarna-smart-guide`, `sawarna-tiles`, `sawarna-tiles-2`, `sawarna-tiles-3`) | Menayangkan peta & gambar peta | **Peta bisa mati** |
| **Email pemulihan** akun-akun di atas | Memulihkan akun bila lupa kata sandi | Akun tidak bisa dipulihkan |

### 9.2 Aturan pengamanan

1. Setiap akun dipegang **minimal 2 orang dari desa**, bukan akun pribadi mahasiswa.
2. Aktifkan **verifikasi dua langkah** di setiap akun.
3. **Kata sandi tidak ditulis di manual ini.** Simpan di tempat terpisah yang aman (buku khusus di kantor desa atau pengelola kata sandi).
4. Saat pemegang akun berganti: tambahkan pemegang baru **lebih dulu**, pastikan ia bisa masuk, baru hapus pemegang lama.

### 9.3 Lembar serah terima

| Akun | Diserahkan oleh | Diterima oleh | Kontak penerima | Tanggal | Tanda tangan |
|---|---|---|---|---|---|
| Google (Sheet Info Wisata) | | | | | |
| GitHub `digitaldesasawarna` (Owner) | | | | | |
| Cloudflare `sawarna-smart-guide` | | | | | |
| Cloudflare `sawarna-tiles` | | | | | |
| Cloudflare `sawarna-tiles-2` | | | | | |
| Cloudflare `sawarna-tiles-3` | | | | | |

---

# Lampiran

## L1. Daftar id tempat (baris di Sheet)

| id | Nama tempat | Punya foto? |
|---|---|---|
| `ciantir` | Pantai Ciantir | ✅ |
| `tanjung-layar` | Tanjung Layar | ✅ |
| `legon-pari` | Pantai Legon Pari | ✅ |
| `karang-beureum` | Pantai Karang Beureum | ✅ |
| `karang-taraje` | Pantai Karang Taraje | ✅ |
| `goa-langir` | Pantai Goa Langir | ✅ |
| `karang-bokor` | Pantai Karang Bokor | ✅ |
| `pulo-manuk` | Pantai Pulo Manuk | ➕ belum |
| `tanjung-beruk` | Jembatan Tanjung Beruk | ✅ |
| `goa-sarah` | Goa Sarah | ✅ (© Indonesia Kaya) |
| `goa-seribu-candi` | Goa Seribu Candi | ✅ (© Indonesia Kaya) |
| `bukit-cariang` | Puncak Bukit Cariang | ✅ (© detikcom) |
| `pantai-muara` | Pantai Muara | ✅ (sama dengan Ciantir) |
| `surfing-spot` | Surfing Spot Sawarna | ✅ (CC BY-SA 2.0) |
| `karang-bodas` | Karang Bodas | ✅ (© Tripadvisor) |
| `goa-lalay` | Goa Lalay | ✅ |
| `kantor-desa` | Kantor Desa Sawarna | ✅ |
| `galeri-pisang-sale` | Galeri Pisang Sale Salequ | ✅ |

## L2. Yang masih perlu dilengkapi pihak desa

1. Nomor **Puskesmas terdekat** (nomor Pos Balawista Ciantir sudah terpasang).
2. Pemeriksaan isi peta bersama Pokdarwis — gunakan [Daftar Cek Isi Peta](DAFTAR-CEK-POKDARWIS.md).
3. Foto untuk tempat bertanda ➕ di L1.
4. Sumber & izin foto lama di [LISENSI.md](../../LISENSI.md), termasuk **izin pemilik** foto Goa Sarah & Goa Seribu Candi (Indonesia Kaya), Puncak Bukit Cariang (detikcom), dan Karang Bodas (Tripadvisor) — atau ganti dengan foto sendiri lewat Drive (Bab 5).
5. Serah terima akun (Bab 9).

## L3. Daftar centang cek mingguan (cetak)

| Tanggal | Peta terbuka | Kartu & foto tampil | Peta detail tampil | Unduh JPG berhasil | Tiket sesuai | Diperiksa oleh |
|---|---|---|---|---|---|---|
| | ☐ | ☐ | ☐ | ☐ | ☐ | |
| | ☐ | ☐ | ☐ | ☐ | ☐ | |
| | ☐ | ☐ | ☐ | ☐ | ☐ | |
| | ☐ | ☐ | ☐ | ☐ | ☐ | |

## L4. Kartu ringkas (tempel di kantor desa)

> **PETA DESA WISATA SAWARNA — 5 HAL YANG PALING SERING DILAKUKAN**
>
> 1. **Harga/jam berubah?** → Buka Google Sheets "Info Wisata Sawarna" → ubah sel (Indonesia **dan** EN) → isi tanggal → tunggu 5 menit.
> 2. **Info sudah tidak berlaku?** → tulis `-` di selnya. **Salah ubah?** → File → Histori versi → Pulihkan.
> 3. **Cek perubahan** → buka peta di jendela penyamaran: sawarna-smart-guide.pages.dev
> 4. **Ganti foto** → unggah ke Drive "Foto Wisata Sawarna" → Bagikan → Salin link → tempel di kolom *Foto (tautan Drive)* + isi *Foto oleh*.
> 5. **Peta mati / tanda ❌ merah** → hubungi relawan teknis: ____________________

## L5. Riwayat perubahan manual

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 10 Desember 2026 | Versi pertama (Tim KKN UBHARA 2026) |
| 1.2 | 17 Desember 2026 | Tombol **Terdekat** di deretan kartu; nomor WhatsApp UMKM lewat Sheet (4.3); logo Kabupaten Lebak dihapus |
| 1.1 | 14 Desember 2026 | 16 wisata (Bukit Senyum & Bukit Pasir Tangkil dihapus); tempat penting Galeri Pisang Sale Salequ; rute dari Depok, Serang, Sukabumi & Cianjur; panel Tentang (1.7); logo Pokdarwis & BUMDes di JPG; *Foto oleh* untuk foto bawaan; pengaman foto; jeda ±5 menit Sheet |
