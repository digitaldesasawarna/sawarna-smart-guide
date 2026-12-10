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
| B. Bulanan/ringan | Ubah harga tiket, jam buka, kontak, ganti foto | Pengelola yang bisa memakai laptop | 3–5 |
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

### 3. Persiapan sekali saja
- 3.1 Masuk ke akun GitHub desa & membuka repo `digitaldesasawarna/sawarna-smart-guide`
- 3.2 Mengenal halaman GitHub: daftar file, tombol edit (ikon pensil), "Commit changes"
- 3.3 **Aturan emas mengedit data** (jangan hapus tanda kutip `"`, koma `,`, kurung `[ ] { }`; selalu isi versi Indonesia & Inggris)
- 3.4 Peta lokasi data: info apa ada di file mana _(tabel: tiket/akses/waktu wisata → js/rute.js `tujuan`; angkutan umum → js/rute.js; titik warung/toilet/parkir → js/data*.js; teks tombol → js/i18n.js)_

### 4. Mengubah info wisata
_Setiap sub-bab: langkah bernomor + tangkapan layar + contoh sebelum → sesudah + cara cek hasil._
- 4.1 Harga tiket & parkir
- 4.2 Jam buka & waktu terbaik berkunjung
- 4.3 Keterangan akses & deskripsi wisata
- 4.4 Nomor kontak (hanya dengan izin pemilik)
- 4.5 Info angkutan umum (ojek, DAMRI, bus) & mencantumkan sumber
- 4.6 Memperbarui tanggal "diperbarui"
- 4.7 Yang **tidak** ikut berubah otomatis: JPG peta unduhan → minta bantuan teknis (Technical Manual bab 7)

### 5. Mengganti foto wisata
- 5.1 Syarat foto: rasio 2:1, lebar 960 px, format WebP/JPG, izin pemilik foto
- 5.2 Memotong & mengubah ukuran foto (aplikasi gratis / Squoosh)
- 5.3 Nama file harus sama dengan id wisata (daftar id)
- 5.4 Mengunggah lewat GitHub (Upload files → timpa file lama)
- 5.5 Foto tidak langsung berganti di HP? → naikkan nomor versi foto (satu angka) _(js/sawarna.js `VERSI_FOTO`)_

### 6. Memastikan perubahan sudah tayang
- 6.1 Alur: simpan di GitHub → Cloudflare memasang otomatis (±1–3 menit) _(cabang mana yang tayang: lihat 6.3)_
- 6.2 Cara mengecek di HP (muat ulang, mode penyamaran)
- 6.3 Cabang `main` = yang tayang; kapan perlu bantuan teknis
- 6.4 Membatalkan perubahan yang salah (History → kembalikan versi sebelumnya)

---

## Bagian III — Kalau Ada Masalah

### 7. Gejala & tindakan
_Tabel gejala → kemungkinan penyebab → yang bisa dilakukan pengelola → kapan hubungi teknis:_
- Peta kosong / putih
- Setelah mengedit, peta tidak mau terbuka (salah ketik data)
- Foto tidak muncul / masih foto lama
- Gambar peta (ilustrasi) tidak muncul, hanya langit
- Situs tidak bisa dibuka sama sekali
- Info di JPG unduhan berbeda dengan di peta online

### 8. Kontak bantuan
_Tabel nama, peran, kontak relawan teknis / dosen pembimbing / tim KKN; diperbarui setiap serah terima._

---

## Bagian IV — Akun & Serah Terima

### 9. Akun yang menghidupkan peta
- 9.1 Daftar akun: GitHub organisasi `digitaldesasawarna`, Cloudflare Pages (4 proyek: situs + 3 tile), email pemulihan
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
