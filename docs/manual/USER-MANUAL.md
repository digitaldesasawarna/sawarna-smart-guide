# User Manual — Peta Desa Wisata Sawarna

> **Status: KERANGKA.** Isi tiap bab ditulis kemudian. Catatan miring (_…_) = apa yang akan diisi & sumbernya.
> **Pembaca:** pengelola peta di Desa Sawarna (Pokdarwis / perangkat desa). Tidak perlu latar belakang pemrograman.
> **Prinsip:** satu tugas = satu bab pendek, langkah bernomor, tangkapan layar di setiap langkah, contoh "sebelum → sesudah".
> **Bentuk akhir:** dokumen bergambar (PDF/Word) untuk dicetak & dilampirkan di laporan KKN, plus video pendek per tugas Tingkat B.

---

## Pendahuluan

### 0.1 Tentang peta ini
_Apa itu Peta Desa Wisata Sawarna, untuk siapa, alamatnya (sawarna-smart-guide.pages.dev), dibuat oleh KKN UBHARA 2026._

### 0.2 Cara memakai manual ini
_Tabel tingkat pekerjaan & siapa yang mengerjakan:_

| Tingkat | Contoh | Siapa | Bab |
|---|---|---|---|
| A. Harian | Bagikan QR, bantu pengunjung, cek situs hidup | Semua pengelola | 1–2 |
| B. Bulanan/ringan | Ubah harga tiket, jam buka, akses di Google Sheets; ganti foto | Pengelola (HP/laptop) | 3–6 |
| C. Teknis | Titik wisata baru, ilustrasi, tile, JPG unduhan | Relawan teknis | → Technical Manual |

### 0.3 Istilah yang dipakai
_Daftar singkat: peta besar, peta detail, pop-up/kartu, tile, JPG unduhan, QR, GitHub, Cloudflare, "live"/tayang, cache._

---

## Bagian I — Mengenal Peta (Tingkat A)

### 1. Tur fitur untuk pengunjung
_Tangkapan layar HP & laptop, satu sub-bab per fitur:_
- 1.1 Layar pembuka & pop-up ajakan unduh peta offline
- 1.2 Peta besar Desa Sawarna: ikon wisata, deretan kartu wisata, Kantor Desa
- 1.3 Kartu wisata: foto, tiket, parkir, waktu terbaik, tombol "Lihat warung, toilet & parkir", "Petunjuk arah"
- 1.4 Peta detail pantai (Ciantir, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor): filter, titik warung/toilet/parkir
- 1.5 Cara ke Sawarna: kendaraan pribadi & angkutan umum, beserta sumbernya
- 1.6 Tombol Darurat: info keselamatan & nomor penting
- 1.7 Ganti bahasa ID/EN
- 1.8 Unduh peta offline (JPG peta wisata 3D & peta kawasan 2D)

### 2. Pekerjaan rutin
- 2.1 Membagikan peta: tautan, QR di loket/homestay/warung, tautan langsung ke peta pantai (`?peta=…`) _(sumber: docs/EMBED.md)_
- 2.2 Mencetak peta untuk baliho/papan informasi (JPG ±6000×4000 px, cukup A3) _(sumber: assets/unduh/)_
- 2.3 Memasang peta di website desa/Pokdarwis (embed) _(ringkasan docs/EMBED.md)_
- 2.4 Cek mingguan: situs terbuka, foto muncul, unduhan jalan — daftar centang 5 butir
- 2.5 Menampung masukan pengunjung & warga (info salah, harga berubah) → catatan untuk Bab 3

---

## Bagian II — Memperbarui Informasi (Tingkat B)

> Info wisata diubah lewat **Google Sheets "Info Wisata Sawarna"** milik akun desa — tanpa GitHub, tanpa kode.
> Peta membaca Sheet itu setiap dibuka; salah isi tidak merusak peta (peta kembali ke data bawaan).

### 3. Persiapan sekali saja
- 3.1 Membuka Spreadsheet "Info Wisata Sawarna" (tautan & siapa yang diundang sebagai editor)
- 3.2 Mengenal isi Sheet: satu baris = satu tempat; kolom **id** & **Nama tempat** jangan diubah
- 3.3 Kolom yang bisa diubah: Deskripsi, Tiket, Parkir, Waktu terbaik / jam buka, Akses, Keamanan, Sinyal — masing-masing versi Indonesia & (EN)
- 3.4 **Aturan pengisian:** sel kosong = pakai teks bawaan · tulis `-` = sembunyikan info itu · selalu isi versi Indonesia **dan** Inggris · maks. ±600 huruf · jangan menaruh data pribadi (Sheet dapat dibaca umum)
- 3.5 Mengisi kolom "Diperbarui (tgl-bln-thn)", contoh `10-12-2026`

### 4. Mengubah info wisata
_Setiap sub-bab: langkah bernomor + tangkapan layar Sheet & peta + contoh sebelum → sesudah._
- 4.1 Harga tiket & parkir
- 4.2 Jam buka & waktu terbaik berkunjung
- 4.3 Keterangan akses & deskripsi wisata
- 4.4 Info keamanan & sinyal
- 4.5 Menyembunyikan info yang sudah tidak berlaku (`-`) dan mengembalikannya (kosongkan sel)
- 4.6 Yang **belum** bisa lewat Sheet → minta bantuan teknis: info angkutan umum (Cara ke Sawarna), titik wisata baru, nama tempat, foto, ikon; JPG peta unduhan tidak ikut berubah otomatis (Technical Manual bab 7)

### 5. Mengganti foto wisata
_(lewat GitHub, dibantu relawan teknis bila perlu)_
- 5.1 Syarat foto: rasio 2:1, lebar 960 px, format WebP/JPG, izin pemilik foto
- 5.2 Memotong & mengubah ukuran foto (aplikasi gratis / Squoosh)
- 5.3 Nama file harus sama dengan id wisata (daftar id)
- 5.4 Mengunggah lewat GitHub (Upload files → timpa file lama) & menaikkan nomor versi foto _(js/sawarna.js `VERSI_FOTO`)_

### 6. Memastikan perubahan sudah tayang
- 6.1 Perubahan di Sheet tampil saat peta dibuka ulang (±1–5 menit, waktu Google memperbarui tautan publikasi)
- 6.2 Cara mengecek di HP: buka peta di jendela penyamaran / muat ulang
- 6.3 Membatalkan perubahan yang salah: Sheet → File → Histori versi → pulihkan
- 6.4 Kalau perubahan tidak muncul sama sekali: cek kolom id tidak berubah, tautan publikasi masih aktif → Bab 7

---

## Bagian III — Kalau Ada Masalah

### 7. Gejala & tindakan
_Tabel gejala → kemungkinan penyebab → yang bisa dilakukan pengelola → kapan hubungi teknis:_
- Peta kosong / putih
- Perubahan di Sheet tidak muncul di peta (id berubah, publikasi dimatikan, sel di versi EN kosong)
- Foto tidak muncul / masih foto lama
- Gambar peta (ilustrasi) tidak muncul, hanya langit
- Situs tidak bisa dibuka sama sekali
- Info di JPG unduhan berbeda dengan di peta online

### 8. Kontak bantuan
_Tabel nama, peran, kontak relawan teknis / dosen pembimbing / tim KKN; diperbarui setiap serah terima._

---

## Bagian IV — Akun & Serah Terima

### 9. Akun yang menghidupkan peta
- 9.1 Daftar akun: Google (pemilik Spreadsheet Info Wisata), GitHub organisasi `digitaldesasawarna`, Cloudflare Pages (4 proyek: situs + 3 tile), email pemulihan
- 9.2 Siapa memegang apa (minimal 2 admin dari desa), verifikasi dua langkah
- 9.3 Kata sandi **tidak** ditulis di manual — disimpan terpisah oleh pemegang akun
- 9.4 Lembar serah terima (formulir: akun, pemegang, kontak, tanggal, tanda tangan) _(dari tabel serah terima README)_
- 9.5 Jika pemegang akun berganti

---

## Lampiran
- L1. Kartu ringkas 1 halaman: "5 hal yang paling sering dilakukan" (untuk ditempel di kantor desa)
- L2. Daftar id wisata & nama file fotonya
- L3. Daftar centang cek mingguan
- L4. Daftar video tutorial & tautannya
- L5. Riwayat perubahan manual
