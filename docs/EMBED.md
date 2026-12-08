# Panduan Embed Peta Wisata Desa Sawarna

Panduan untuk memasang **seluruh Peta Wisata Desa Sawarna** (peta besar, 5 peta pantai, info wisata, dan unduhan peta offline) di website lain.

Alamat peta: **https://sawarna-smart-guide.pages.dev**

---

## Ini API atau bukan?

**Bukan API, tapi _embed_.**

| | API | Embed (yang dipakai di sini) |
|---|---|---|
| Bentuk | Alamat data/fungsi yang dipanggil lewat kode (mis. `fetch()` → JSON) | Halaman peta utuh yang ditempel di halaman lain lewat `<iframe>` |
| Yang didapat | Data mentah, tampilan dibuat sendiri | Peta jadi lengkap: tampilan, tombol, pop-up, unduhan |
| Perlu pemrograman | Ya | Tidak, cukup salin-tempel satu potong HTML |

Peta Sawarna tidak menyediakan API data. Yang bisa diatur dari luar hanya beberapa **parameter di alamat (URL)**, misalnya bahasa atau peta pantai yang langsung dibuka. Selain itu ada **tautan langsung ke file JPG** peta offline.

---

## 1. Cara cepat (salin-tempel)

Tempel kode ini di halaman website, di tempat peta ingin muncul:

```html
<iframe
  src="https://sawarna-smart-guide.pages.dev/"
  title="Peta Wisata Desa Sawarna"
  style="width:100%; height:80vh; min-height:560px; border:0; border-radius:16px;"
  allow="geolocation; fullscreen"
  loading="lazy"
  referrerpolicy="strict-origin-when-cross-origin">
</iframe>
<p style="font-size:14px">
  <a href="https://sawarna-smart-guide.pages.dev/" target="_blank" rel="noopener">Buka peta layar penuh</a>
</p>
```

- `allow="geolocation"`: agar tombol **"Lokasi saya"** di peta pantai bisa dipakai. Website pemasang harus memakai **HTTPS**.
- `min-height:560px`: di bawah tinggi ini tombol dan kartu peta jadi sempit.
- Tautan **"Buka peta layar penuh"** disarankan untuk pengunjung HP, karena peta di HP paling nyaman dipakai satu layar penuh.

**WordPress:** pakai blok **"HTML Khusus" / "Custom HTML"**, lalu tempel kode di atas.
**Blogger:** buka postingan → tampilan **HTML** → tempel kode di atas.
**Google Sites:** **Sisipkan → Sematkan → Kode sematan** → tempel kode di atas.

---

## 2. Parameter URL

Tambahkan parameter di belakang alamat `src` iframe (atau tautan biasa).

| Parameter | Nilai | Fungsi | Contoh |
|---|---|---|---|
| `bahasa` | `id` atau `en` | Bahasa tampilan. Tanpa parameter ini peta mengikuti bahasa browser pengunjung. | `?bahasa=en` |
| `peta` | lihat tabel di bawah | Langsung membuka peta pantai tertentu (bukan peta besar). | `?peta=karang-bokor` |
| `dari` | id titik pada peta pantai (daftar lengkap: [EMBED-TITIK.md](EMBED-TITIK.md)) | Peta pantai langsung berpusat & diperbesar di titik itu, dengan penanda "Anda di sini" (untuk QR di lokasi). Gunakan bersama `peta`. | `?peta=ciantir&dari=pintu-masuk` |

Beberapa parameter digabung dengan `&`, misalnya `?peta=goa-langir&bahasa=en`.

`bahasa` dari URL **didahulukan** di atas pilihan bahasa yang tersimpan dan bahasa browser, lalu diingat saat pengunjung berpindah peta di dalam iframe.

### Nilai `peta`

| `peta=` | Peta yang dibuka |
|---|---|
| *(tanpa parameter)* | **Peta besar Desa Sawarna**: 18 wisata, kartu info, rute "Cara ke Sawarna" |
| `ciantir` | Pantai Ciantir |
| `tanjung-layar` | Tanjung Layar |
| `legon-pari` | Pantai Legon Pari (juga Karang Beureum & Karang Taraje) |
| `goa-langir` | Pantai Goa Langir |
| `karang-bokor` | Pantai Karang Bokor (juga Jembatan Tanjung Beruk) |

Contoh embed **satu pantai saja** dalam bahasa Inggris:

```html
<iframe src="https://sawarna-smart-guide.pages.dev/?peta=tanjung-layar&bahasa=en"
  title="Tanjung Layar map" style="width:100%; height:80vh; min-height:560px; border:0"
  allow="geolocation; fullscreen" loading="lazy"></iframe>
```

### QR poster yang sudah tercetak (kode lama)

Bila website pemasang sudah punya QR poster dengan kode sendiri (misalnya `/peta?dari=c`), **jangan ganti posternya**. Cukup terjemahkan kode lama ke parameter peta ini di sisi server website pemasang, lalu susun alamat `src` iframe-nya:

| Kode di poster | Alamat iframe |
|---|---|
| `c` (contoh: Pantai Ciantir) | `https://sawarna-smart-guide.pages.dev/?peta=ciantir&dari=pintu-masuk` |
| `tl` (contoh: Tanjung Layar) | `https://sawarna-smart-guide.pages.dev/?peta=tanjung-layar&dari=pertigaan-ciantir-tanjung-layar` |
| `kb` (contoh: Karang Bokor) | `https://sawarna-smart-guide.pages.dev/?peta=karang-bokor&dari=pintu-masuk-karang-bokor` |

Id titik masuk yang disarankan per pantai ada di bagian atas [EMBED-TITIK.md](EMBED-TITIK.md). Kode yang belum punya padanan cukup diarahkan ke peta pantainya (`?peta=...` tanpa `dari`).

---

## 3. Unduhan peta offline (JPG)

### Di dalam peta

Tombol unduh (ikon panah ke bawah di kiri atas peta) **tetap berfungsi di dalam iframe**:
- di **peta besar**, tombol membuka pilihan **"Peta ilustrasi 3D (18 wisata)"** atau **"Peta kawasan 2D + rute"**;
- di **peta pantai**, tombol langsung mengunduh peta pantai itu.

Bahasa file mengikuti bahasa tampilan.

### Tautan langsung (untuk tombol di website sendiri)

Semua file berukuran 6000×4000 px (±3–5 MB), siap untuk HP maupun cetak A3.

| Peta | Bahasa Indonesia | English |
|---|---|---|
| Peta ilustrasi 3D Desa Sawarna (18 wisata) | [peta-sawarna-id.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-sawarna-id.jpg) | [peta-sawarna-en.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-sawarna-en.jpg) |
| Peta kawasan 2D + rute (18 wisata) | [peta-kawasan-sawarna-id.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-kawasan-sawarna-id.jpg) | [peta-kawasan-sawarna-en.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-kawasan-sawarna-en.jpg) |
| Pantai Ciantir | [peta-ciantir-id.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-ciantir-id.jpg) | [peta-ciantir-en.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-ciantir-en.jpg) |
| Tanjung Layar | [peta-tanjung-layar-id.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-tanjung-layar-id.jpg) | [peta-tanjung-layar-en.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-tanjung-layar-en.jpg) |
| Pantai Legon Pari | [peta-legon-pari-id.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-legon-pari-id.jpg) | [peta-legon-pari-en.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-legon-pari-en.jpg) |
| Pantai Goa Langir | [peta-goa-langir-id.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-goa-langir-id.jpg) | [peta-goa-langir-en.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-goa-langir-en.jpg) |
| Pantai Karang Bokor | [peta-karang-bokor-id.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-karang-bokor-id.jpg) | [peta-karang-bokor-en.jpg](https://sawarna-smart-guide.pages.dev/assets/unduh/peta-karang-bokor-en.jpg) |

Contoh tombol unduh di website sendiri:

```html
<a href="https://sawarna-smart-guide.pages.dev/assets/unduh/peta-kawasan-sawarna-id.jpg"
   download="Peta-Kawasan-Desa-Wisata-Sawarna.jpg" target="_blank" rel="noopener">
  Unduh Peta Kawasan Desa Wisata Sawarna (JPG, ±3 MB)
</a>
```

Catatan:
- Nama file **tetap sama** walau isinya diperbarui, jadi tautan tidak perlu diganti. Bila pengunjung masih mendapat versi lama dari cache, tambahkan angka versi di belakang alamat, misalnya `...peta-sawarna-id.jpg?v=22`.
- Atribut `download` hanya dipatuhi browser untuk file dari alamat yang sama dengan website. Untuk alamat lain, sebagian browser **membuka gambar di tab baru**. Pengunjung lalu menyimpannya dengan tekan lama (HP) atau klik kanan → Simpan gambar (laptop).

---

## 4. Ukuran & tampilan

- Di layar lebar (iframe selebar 1024 px atau lebih) tampilan otomatis diperkecil seperti zoom 80% agar peta lebih lega; di bawah itu tampil 100%.
- Lebar 100% dan tinggi 80% layar (minimal 560 px) adalah ukuran yang paling nyaman. Iframe yang terlalu pendek (di bawah ±480 px) membuat kartu info sempit.
- Peta memperbarui dirinya sendiri: saat data/gambar diperbarui KKN, iframe ikut menampilkan versi terbaru tanpa perubahan apa pun di website pemasang.

---

## 5. Jika website memakai `sandbox` pada iframe

Sebagian pembuat website menambahkan atribut `sandbox` demi keamanan. Peta membutuhkan izin berikut. Tanpa salah satunya, peta, tautan, atau unduhan tidak berjalan.

```html
sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads"
```

| Izin | Untuk |
|---|---|
| `allow-scripts` | Peta interaktif (wajib) |
| `allow-same-origin` | Menyimpan pilihan bahasa & data tampilan |
| `allow-popups`, `allow-popups-to-escape-sandbox` | Tombol "Petunjuk arah" (Google Maps) & WhatsApp di tab baru |
| `allow-downloads` | Tombol unduh peta JPG |

---

## 6. Batasan

- **Perlu internet** untuk peta interaktif (gambar peta dimuat dari server). Untuk dipakai tanpa sinyal, gunakan **peta JPG offline**.
- **"Lokasi saya"** hanya berfungsi bila website pemasang memakai HTTPS dan iframe diberi `allow="geolocation"`. Browser akan meminta izin lokasi kepada pengunjung.
- Isi peta (harga tiket, jam buka, posisi sebagian wisata) adalah **data survei KKN** dan bisa berubah. Sebagian posisi wisata masih perkiraan.
- **Jangan** memuat file gambar peta (tile) atau data peta secara langsung dari server kami. Alamatnya bisa berubah sewaktu-waktu. Gunakan iframe atau tautan JPG di atas, karena keduanya stabil.

---

## 7. Hak & atribusi

- Peta dibuat oleh **KKN UBHARA 2026 (Kelompok 42), Desa Sawarna**. Mohon cantumkan sumber, misalnya: *"Peta: KKN UBHARA 2026 · Desa Wisata Sawarna"*.
- Sebagian data peta berasal dari **© kontributor OpenStreetMap** (lisensi ODbL). Atribusi ini sudah tampil di pojok peta; jangan ditutupi.
- Foto wisata milik tim KKN dan warga Desa Sawarna.

---

## 8. Contoh lengkap

```html
<section style="max-width:1200px; margin:auto">
  <h2>Peta Wisata Desa Sawarna</h2>
  <iframe
    src="https://sawarna-smart-guide.pages.dev/?bahasa=id"
    title="Peta Wisata Desa Sawarna"
    style="width:100%; height:80vh; min-height:560px; border:0; border-radius:16px; box-shadow:0 4px 20px rgba(0,0,0,.12)"
    allow="geolocation; fullscreen"
    loading="lazy"
    referrerpolicy="strict-origin-when-cross-origin">
  </iframe>
  <p>
    <a href="https://sawarna-smart-guide.pages.dev/" target="_blank" rel="noopener">Buka peta layar penuh</a> ·
    <a href="https://sawarna-smart-guide.pages.dev/assets/unduh/peta-sawarna-id.jpg" target="_blank" rel="noopener">Unduh peta ilustrasi (JPG)</a> ·
    <a href="https://sawarna-smart-guide.pages.dev/assets/unduh/peta-kawasan-sawarna-id.jpg" target="_blank" rel="noopener">Unduh peta kawasan + rute (JPG)</a>
  </p>
  <p style="font-size:13px; color:#666">Peta: KKN UBHARA 2026 · Desa Wisata Sawarna · data © kontributor OpenStreetMap</p>
</section>
```
