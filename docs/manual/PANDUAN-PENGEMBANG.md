# Panduan Pengembang — Peta Desa Wisata Sawarna

**Panduan untuk relawan / tim KKN berikutnya yang ingin melanjutkan pengembangan peta, dari nol sampai siap bekerja**

| | |
|---|---|
| Alamat peta | **https://sawarna-smart-guide.pages.dev** |
| Repo utama | `github.com/digitaldesasawarna/sawarna-smart-guide` (cabang `main` = tayang) |
| Dibuat oleh | Tim KKN UBHARA 2026 Desa Sawarna |
| Versi panduan | 1.0 — 20 Desember 2026 |
| Untuk siapa | Pengembang yang **baru pertama kali** menyentuh proyek ini. Cukup paham dasar komputer; Git dijelaskan langkah demi langkah. |
| Panduan lain | Pekerjaan pengelola desa: [User Manual](USER-MANUAL.md) · Resep teknis lanjutan: [Technical Manual](TECHNICAL-MANUAL.md) |

---

## Daftar isi

- [0. Sebelum mulai](#0-sebelum-mulai)
- [Bagian I — Menyiapkan diri](#bagian-i--menyiapkan-diri)
  - [1. Akun & akses](#1-akun--akses)
  - [2. Memasang perangkat](#2-memasang-perangkat)
  - [3. Pengaturan Git pertama kali](#3-pengaturan-git-pertama-kali)
- [Bagian II — Mengambil & menjalankan proyek](#bagian-ii--mengambil--menjalankan-proyek)
  - [4. Mengambil repo](#4-mengambil-repo)
  - [5. Menjalankan peta di laptop](#5-menjalankan-peta-di-laptop)
  - [6. Mengenal isi proyek](#6-mengenal-isi-proyek)
- [Bagian III — Mulai mengembangkan](#bagian-iii--mulai-mengembangkan)
  - [7. Alur kerja sehari-hari](#7-alur-kerja-sehari-hari)
  - [8. Pull Request di GitHub](#8-pull-request-di-github)
  - [9. Latihan: perubahan pertama](#9-latihan-perubahan-pertama)
- [Bagian IV — Kalau ada masalah](#bagian-iv--kalau-ada-masalah)
  - [10. Gejala & tindakan](#10-gejala--tindakan)
  - [11. Aturan yang wajib dijaga](#11-aturan-yang-wajib-dijaga)
- [Lampiran](#lampiran)

---

## 0. Sebelum mulai

### 0.1 Proyek ini dalam 2 menit

Peta wisata interaktif berbahasa Indonesia & Inggris, *mobile-first*, untuk Desa Wisata Sawarna (Lebak, Banten): peta besar 16 wisata, 5 peta detail pantai, info "Cara ke Sawarna", panel Darurat, dan peta offline (JPG).

- **Situs statis tanpa build.** HTML, CSS, dan JavaScript biasa. Tidak ada `npm install`, bundler, atau server aplikasi. Peta memakai Leaflet 1.9.4 yang disimpan di `vendor/`.
- **Alat bantu** di `tools/`: Node.js (`*.mjs`) untuk pemeriksa dan generator gambar, Python (`*.py`) untuk menyiapkan data peta.
- **Empat repo GitHub** di organisasi `digitaldesasawarna`: satu repo situs dan tiga repo tile (potongan gambar peta).
- **Hosting gratis di Cloudflare Pages.** Setiap push ke `main` **langsung tayang** dalam ±1–3 menit.
- **Pemeriksa otomatis:** GitHub Actions menjalankan `node tools/periksa.mjs` di setiap push.

### 0.2 Peta jalan panduan ini

![Langkah dari nol sampai siap mengembangkan](gambar/pg-01-mulai.png)

| Langkah | Bab | Perkiraan waktu |
|---|---|---|
| Akun GitHub & undangan organisasi | 1 | 10 menit (+ menunggu undangan) |
| Memasang Git, Node.js, Python, browser | 2 | 15–20 menit |
| Mengatur Git | 3 | 5 menit |
| Mengambil repo & menjalankan peta | 4–5 | 10 menit (repo tile: tambahan, bila perlu) |
| Membaca dokumen proyek | 6 | ±1 jam |
| Perubahan pertama | 7–9 | 15 menit |

> 💡 **Tanda dalam panduan:** 💡 = tips · ⚠️ = hati-hati · ✅ = cara memastikan berhasil. Angka bulat berwarna (①②③) di gambar sesuai dengan nomor di tabel penjelasannya. Perintah ditulis untuk **PowerShell** (Windows); di Git Bash, macOS, dan Linux perintahnya sama kecuali disebut lain.

### 0.3 Istilah

| Istilah | Artinya |
|---|---|
| **Repo (repository)** | Folder proyek beserta seluruh riwayat perubahannya, disimpan di GitHub. |
| **Clone** | Menyalin repo dari GitHub ke laptop. |
| **Commit** | Satu "simpan" perubahan beserta pesan penjelasnya. |
| **Cabang (branch)** | Jalur kerja terpisah. `main` = jalur utama yang tayang; cabang sementara untuk mencoba tanpa mengganggu situs. |
| **Push / pull** | Mengirim commit ke GitHub / mengambil commit terbaru dari GitHub. |
| **Pull Request (PR)** | Permintaan menggabungkan cabang ke `main`, tempat perubahan ditinjau dan diperiksa dulu. |
| **Merge** | Menggabungkan cabang ke cabang lain. |
| **Tile** | Potongan kecil gambar peta (WebP) yang dimuat sesuai bagian peta yang dilihat. |
| **Tayang / live** | Perubahan sudah bisa dilihat semua pengunjung. |
| **Cache** | Salinan berkas lama di HP pengunjung. Karena itu setiap rilis wajib menaikkan tanda versi. |
| **Terminal** | Jendela perintah teks: PowerShell / Git Bash (Windows), Terminal (macOS/Linux). |

---

# Bagian I — Menyiapkan diri

## 1. Akun & akses

### 1.1 Akun GitHub

1. Buat akun di **https://github.com/signup** bila belum punya.
2. Aktifkan **verifikasi dua langkah**: foto profil → *Settings → Password and authentication → Enable two-factor authentication*.

### 1.2 Undangan organisasi

1. Kirim nama pengguna GitHub Anda ke pengurus yang memegang peran *Owner* organisasi `digitaldesasawarna` (lihat tabel pemegang akun di [README](../../README.md#serah-terima-ke-desa--pokdarwis-sebelum-kkn-berakhir-20-des-2026) atau [User Manual Bab 9](USER-MANUAL.md)).
2. Owner membuka *Organization → People → Invite member*.
3. Terima undangan lewat email atau di **https://github.com/orgs/digitaldesasawarna**.

> 💡 Tanpa undangan pun Anda **tetap bisa clone dan menjalankan peta**, karena repo-nya publik. Undangan baru diperlukan saat ingin **push**. Jadi lanjutkan saja ke Bab 2 sambil menunggu.

> 💡 **Akses Cloudflare tidak diperlukan** untuk mengembangkan. Cloudflare memasang situs otomatis dari GitHub. Dasbor Cloudflare hanya dibuka untuk mengubah hosting atau domain.

✅ Halaman https://github.com/orgs/digitaldesasawarna/people menampilkan nama Anda.

---

## 2. Memasang perangkat

| Perangkat | Versi | Untuk apa |
|---|---|---|
| **Git** | terbaru | semua pekerjaan; di Windows sekaligus memasang **Git Bash** |
| **Node.js** | **22 atau lebih baru** (butuh `WebSocket` bawaan) | pemeriksa, tanda versi, generator ilustrasi & tile |
| **Python** | 3.10+ dengan **Pillow** | server lokal; skrip data peta & foto |
| **Google Chrome** atau **Microsoft Edge** | terbaru | menguji peta; render tile/JPG (headless) |
| **Editor kode** | mis. VS Code | menyunting berkas |

### 2.1 Windows

Buka **PowerShell** (tombol Start → ketik *PowerShell*), lalu jalankan satu per satu:

```powershell
winget install --id Git.Git -e
```

```powershell
winget install --id OpenJS.NodeJS.LTS -e
```

```powershell
winget install --id Python.Python.3.12 -e
```

```powershell
winget install --id Microsoft.VisualStudioCode -e
```

⚠️ **Tutup lalu buka lagi PowerShell** agar perintah yang baru terpasang dikenali. Setelah itu pasang Pillow:

```powershell
python -m pip install pillow
```

### 2.2 macOS / Linux

- macOS: `brew install git node python`, lalu `python3 -m pip install pillow`.
- Linux (Debian/Ubuntu): `sudo apt install git python3 python3-pip`, lalu Node.js 22+ lewat [nvm](https://github.com/nvm-sh/nvm) (versi bawaan distro sering terlalu lama).

### 2.3 Memastikan terpasang

```powershell
git --version; node --version; python --version
```

✅ Ketiganya menampilkan nomor versi, dan Node menampilkan **`v22`** atau lebih (gambar di Bab 5, tanda ①).

---

## 3. Pengaturan Git pertama kali

Sekali saja per laptop. Ganti nama dan email dengan milik Anda (email yang terdaftar di GitHub):

```powershell
git config --global user.name "Nama Anda"
```

```powershell
git config --global user.email "email-anda@contoh.com"
```

```powershell
git config --global init.defaultBranch main
```

### 3.1 Masuk ke GitHub dari terminal

| Cara | Langkah |
|---|---|
| **Windows (paling mudah)** | Git untuk Windows membawa *Git Credential Manager*. Saat pertama kali `git push`, jendela login GitHub muncul. Masuk sekali, selesai. |
| **Semua OS** | Pasang GitHub CLI (`winget install --id GitHub.cli -e` atau `brew install gh`), lalu jalankan `gh auth login` → pilih **GitHub.com → HTTPS → Login with a web browser**. |

⚠️ Bila nanti mengubah berkas di `.github/workflows/`, akses Git butuh izin **`workflow`**. Dengan GitHub CLI: `gh auth refresh -s workflow`.

✅ `git config --global user.name` menampilkan nama Anda.

---

# Bagian II — Mengambil & menjalankan proyek

## 4. Mengambil repo

### 4.1 Susunan folder

Repo tile **harus bersebelahan** dengan repo situs, karena `tools/salin-tile.sh` dan `tools/cek-tile.mjs` mencarinya di folder induk yang sama.

![Susunan folder di laptop sama dengan susunan repo di GitHub](gambar/pg-02-folder.png)

### 4.2 Clone

```powershell
mkdir sawarna; cd sawarna
```

```powershell
git clone https://github.com/digitaldesasawarna/sawarna-smart-guide.git smart_guide
```

Repo tile hanya perlu bila Anda akan **mengubah gambar peta**. Isinya ±19.000 file, jadi butuh waktu:

```powershell
git clone https://github.com/digitaldesasawarna/sawarna-tiles.git
```

```powershell
git clone https://github.com/digitaldesasawarna/sawarna-tiles-2.git
```

```powershell
git clone https://github.com/digitaldesasawarna/sawarna-tiles-3.git
```

### 4.3 Cabang & tag

| Nama | Artinya |
|---|---|
| `main` | Satu-satunya cabang jangka panjang. **Sama dengan situs tayang.** |
| `arsip/*` (tag) | Eksperimen lama, mis. `arsip/eksperimen-2-peta-2d` (versi peta 2D). Lihat dengan `git switch --detach arsip/eksperimen-2-peta-2d`, kembali dengan `git switch main`. |

⚠️ Jangan bekerja di atas tag `arsip/*`. Perubahan di sana tidak berada di cabang mana pun.

✅ Folder `sawarna/smart_guide/` berisi `index.html`, `js/`, `css/`, `tools/`, dan `docs/`.

---

## 5. Menjalankan peta di laptop

### 5.1 Jalankan

Dari folder `smart_guide`:

```powershell
cd smart_guide
```

```powershell
node tools/periksa.mjs
```

```powershell
python -m http.server 5173
```

Buka **http://localhost:5173** di Chrome/Edge. Hentikan server dengan `Ctrl+C`.

![Keluaran terminal saat menyiapkan dan menjalankan peta](gambar/pg-04-terminal.png)

| No. | Bagian | Artinya |
|---|---|---|
| ① | **Versi Node.js** | Harus `v22` atau lebih. Bila lebih rendah, perbarui Node.js. |
| ② | **Clone selesai** | Repo sudah tersalin ke folder `smart_guide`. |
| ③ | **AMAN** | Pemeriksa tidak menemukan masalah. Bila muncul ✗ merah, baca baris di atasnya. |
| ④ | **Server berjalan** | Peta bisa dibuka di http://localhost:5173. Biarkan jendela ini terbuka selama bekerja. |

> 💡 Membuka `index.html` langsung (klik dua kali) memang bisa, tetapi beberapa fitur (Google Sheets, berkas JSON) butuh server. Biasakan memakai server lokal.

### 5.2 Alamat uji yang berguna

| Alamat | Fungsi |
|---|---|
| `localhost:5173/?peta=ciantir` | Langsung ke peta detail (`ciantir`, `tanjung-layar`, `legon-pari`, `goa-langir`, `karang-bokor`) |
| `localhost:5173/?bahasa=en` | Bahasa Inggris (pilihan ini diingat browser; kembali dengan `?bahasa=id`) |
| `localhost:5173/?dari=<id-titik>` | Peta detail berpusat di satu titik ("Anda di sini"), dipakai QR di lokasi |
| `localhost:5173/?tilelokal` | Tile hasil render lokal di `assets/tiles/` (hanya di localhost) |

### 5.3 Uji tampilan HP

Tekan **F12** (DevTools) → **Ctrl+Shift+M** (mode perangkat), lalu coba lebar **375 px**, **HP mendatar 812×375**, **800 px**, dan **1280 px**, dalam bahasa ID dan EN.

<img src="gambar/um-01-peta-besar.jpg" alt="Peta besar Desa Sawarna di ukuran HP" width="300">

✅ Peta besar tampil seperti gambar di atas, dan tab *Console* di DevTools tidak menampilkan galat merah.

---

## 6. Mengenal isi proyek

### 6.1 Urutan membaca

| Urutan | Dokumen | Isinya |
|---|---|---|
| 1 | [README.md](../../README.md) | Peta berkas, cara kerja hosting, langkah memperbarui peta |
| 2 | [docs/PRD.md](../PRD.md) | **Apa & mengapa**: sasaran, pengguna, fitur yang termasuk dan yang sengaja *tidak* dibuat |
| 3 | [docs/DESIGN.md](../DESIGN.md) | **Bagaimana tampil**: warna, huruf, komponen, aksesibilitas |
| 4 | [Technical Manual](TECHNICAL-MANUAL.md) Bab 1–2 & 10 | Arsitektur, tanda versi cache, struktur repo, aturan wajib |
| 5 | [User Manual](USER-MANUAL.md) | Cara pengelola desa memakai & mengisi data |

### 6.2 Arsitektur

![Diagram arsitektur peta](gambar/tm-01-arsitektur.png)

### 6.3 Mau mengubah apa, buka berkas mana

| Mau mengubah… | Buka |
|---|---|
| Teks tombol/label antarmuka (ID & EN) | `js/i18n.js` |
| Info 16 wisata: deskripsi, tiket, parkir, rute dari kota asal | `js/rute.js` (teks tertentu juga bisa ditimpa Google Sheets pengelola lewat `js/info-sheet.js`) |
| Titik layanan, zona, nomor darurat peta Ciantir | `js/data.js` |
| Tampilan | `css/style.css`; token warna & huruf di `brand/tokens.css` |
| Logika peta besar / peta detail | `js/sawarna.js` / `js/app.js` |
| Halaman & urutan pemuatan skrip | `index.html` (urutan `<script>` penting) |
| Gambar peta (ilustrasi & tile) | skrip di `tools/` → [Technical Manual Bab 7](TECHNICAL-MANUAL.md#7-resep-ilustrasi--tile) |

⚠️ **Jangan menyunting tangan** berkas bertuliskan *"Dibuat oleh … Jangan disunting"*: `js/data-<pantai>.js`, `js/iso*.js`, `js/posisi-survei*.js`, `js/foto-titik.js`. Berkas itu ditulis ulang oleh skrip di `tools/`; ubah skripnya, lalu jalankan ulang.

---

# Bagian III — Mulai mengembangkan

## 7. Alur kerja sehari-hari

Karena **`main` = situs tayang**, kebiasaan yang aman adalah bekerja di cabang sementara, menguji, lalu menggabungkannya ke `main`.

![Alur kerja Git: cabang sementara digabung ke main](gambar/pg-03-alur-git.png)

### 7.1 Ambil perubahan terbaru

```powershell
git switch main
```

```powershell
git pull
```

### 7.2 Buat cabang kerja

Nama pendek, huruf kecil, pakai tanda hubung:

```powershell
git switch -c perbaiki-teks-darurat
```

### 7.3 Ubah & uji

1. Sunting berkas.
2. Muat ulang http://localhost:5173 dengan **Ctrl+Shift+R** (tanpa cache).
3. Uji lebar HP & laptop, bahasa ID & EN, dan pastikan *Console* bersih.

### 7.4 Dua perintah wajib sebelum commit

```powershell
node tools/versi-aset.mjs
```

```powershell
node tools/periksa.mjs
```

| Perintah | Gunanya |
|---|---|
| `versi-aset.mjs` | Memperbarui tanda versi `?v=` di `index.html` dan `versi.json` agar HP pengunjung tidak memakai salinan lama. **Wajib setiap kali `js/` atau `css/` berubah.** |
| `periksa.mjs` | Memeriksa sintaks, data wisata, pasangan teks ID/EN, dan berkas yang dirujuk. Harus **AMAN**. |

⚠️ Bila yang berubah foto, tile, atau JPG unduhan, naikkan juga penanda versinya secara manual. Tabelnya di [Technical Manual Bab 1.4](TECHNICAL-MANUAL.md#14-cache--tanda-versi).

![Keluaran asli tools/periksa.mjs](gambar/tm-04-periksa.png)

### 7.5 Commit

```powershell
git status
```

```powershell
git add -A
```

```powershell
git commit -m "fix: nomor Balawista di panel Darurat sesuai konfirmasi pengelola"
```

Pesan commit berbahasa Indonesia, menjelaskan **apa** dan **mengapa**, diawali salah satu awalan:

| Awalan | Untuk |
|---|---|
| `feat:` | fitur baru |
| `fix:` | perbaikan salah/bug/data keliru |
| `docs:` | dokumen & manual |
| `chore:` | perawatan (versi aset, merapikan berkas) |
| `tools:` | skrip di `tools/` |

⚠️ Baca `git status` sebelum `git add -A`. Jangan ikut memasukkan berkas pribadi, berkas mentah survei yang belum disetujui, atau kata sandi/token apa pun.

### 7.6 Kirim ke GitHub

```powershell
git push -u origin perbaiki-teks-darurat
```

Lanjutkan dengan Pull Request (Bab 8). Untuk perubahan kecil saat bekerja sendiri, boleh juga menggabungkan langsung:

```powershell
git switch main; git merge --no-ff perbaiki-teks-darurat; git push origin main
```

```powershell
git branch -d perbaiki-teks-darurat
```

### 7.7 Memastikan sudah tayang

1. Tunggu ±1–3 menit setelah perubahan masuk ke `main`.
2. Buka **https://sawarna-smart-guide.pages.dev** di jendela penyamaran (*incognito*). Periksa perubahan Anda dan *Console*.
3. Buka tab **Actions** di repo GitHub: run terbaru harus **✓ hijau**.

✅ Perubahan terlihat di situs tayang, dan GitHub Actions ✓.

> ⚠️ **Ternyata rusak?** Batalkan dengan commit pembalik, jangan `git push --force`:
> `git revert <hash-commit>` → `node tools/versi-aset.mjs` → commit → `git push origin main`. Rincian di [Technical Manual Bab 9](TECHNICAL-MANUAL.md#9-rilis-ke-situs-tayang).

---

## 8. Pull Request di GitHub

Pull Request membuat perubahan **ditinjau dan diperiksa sebelum tayang**. Disarankan setiap kali bekerja dalam tim.

![Ilustrasi halaman Pull Request di GitHub](gambar/pg-05-pull-request.png)

| No. | Bagian | Yang dilakukan |
|---|---|---|
| ① | **Compare & pull request** | Muncul di halaman repo setelah `git push` cabang. Klik, isi judul (sama gaya dengan pesan commit) dan penjelasan singkat, lalu *Create pull request*. |
| ② | **Files changed** | Periksa lagi baris yang berubah. Pastikan tidak ada berkas yang tidak sengaja ikut. |
| ③ | **Checks** | Pemeriksa *Periksa peta* harus ✓. Bila ✗, klik *Details*, perbaiki di laptop, commit, lalu push lagi ke cabang yang sama; PR ikut diperbarui. |
| ④ | **Reviewers** | Minta satu rekan tim meninjau. |
| ⑤ | **Merge pull request** | Setelah ✓ dan disetujui. Perubahan masuk ke `main` dan **langsung tayang**. Hapus cabangnya lewat tombol *Delete branch*. |

💡 Setelah merge, di laptop jalankan `git switch main` lalu `git pull` agar `main` Anda ikut terbaru.

---

## 9. Latihan: perubahan pertama

Latihan ini aman dan **tidak di-push**. Tujuannya merasakan satu siklus penuh sekali.

| Langkah | Perintah / tindakan |
|---|---|
| 1 | `git switch main` lalu `git pull` |
| 2 | `git switch -c latihan-pertama` |
| 3 | Buka `js/i18n.js`, cari satu teks tombol di bagian `id`, ubah sedikit (mis. tambahkan `!`) |
| 4 | Jalankan `python -m http.server 5173`, buka http://localhost:5173, pastikan teksnya berubah |
| 5 | Buka `?bahasa=en`: teks Inggris **tidak** berubah, karena tiap teks punya pasangan ID & EN yang disunting terpisah |
| 6 | `node tools/versi-aset.mjs` lalu `node tools/periksa.mjs` → **AMAN** |
| 7 | `git add -A` lalu `git commit -m "chore: latihan"` |
| 8 | `git log --oneline -3`: commit Anda ada di paling atas |
| 9 | Bersihkan: `git switch main` lalu `git branch -D latihan-pertama` |

✅ Semua langkah lancar: Anda siap mengerjakan tugas sungguhan.

---

# Bagian IV — Kalau ada masalah

## 10. Gejala & tindakan

### 10.1 Masalah Git

| Gejala | Artinya | Tindakan |
|---|---|---|
| `! [rejected] … (fetch first)` / `non-fast-forward` | Ada commit baru di GitHub yang belum Anda ambil | `git pull --rebase`, selesaikan konflik bila ada, lalu `git push` lagi |
| `CONFLICT (content): Merge conflict in …` | Anda dan orang lain mengubah baris yang sama | Buka berkasnya, pilih isi yang benar di antara `<<<<<<<` dan `>>>>>>>`, hapus tandanya, `git add <berkas>`, lalu `git rebase --continue` (atau `git commit` bila sedang merge) |
| `Permission denied` / `403` saat push | Belum diundang ke organisasi, atau masuk dengan akun lain | Pastikan undangan diterima (Bab 1.2); masuk ulang lewat Git Credential Manager atau `gh auth login` |
| Push ditolak saat mengubah `.github/workflows/` | Akses tanpa izin `workflow` | `gh auth refresh -s workflow` |
| `You are in 'detached HEAD' state` | Sedang melihat tag/commit lama, bukan cabang | `git switch main` (atau `git switch -c nama-cabang` untuk menyimpan perubahan di sana) |
| `LF will be replaced by CRLF` | Peringatan akhir baris di Windows | Aman diabaikan |
| Lupa sedang di cabang mana | — | `git status` (baris pertama menyebut cabangnya) |
| Ingin membuang semua perubahan yang belum di-commit | — | `git restore .` ⚠️ tidak bisa dibatalkan; baca `git status` dulu |

### 10.2 Masalah menjalankan peta

| Gejala | Tindakan |
|---|---|
| `'git'` / `'node'` / `'python'` tidak dikenali | Tutup dan buka lagi terminal setelah memasang; bila masih, pasang ulang (Bab 2) |
| `WebSocket is not defined` | Node.js terlalu lama: perbarui ke 22+ |
| `No module named PIL` | `python -m pip install pillow` |
| Peta tidak muncul / layar kosong di localhost | Pastikan membuka `http://localhost:5173`, bukan berkas langsung; periksa galat di *Console*; jalankan `node tools/periksa.mjs` |
| Perubahan tidak terlihat | Muat ulang dengan **Ctrl+Shift+R** |
| GitHub Actions ✗ merah | Buka run → *Details*; perbaiki baris bertanda ✗. `node tools/periksa.mjs` di laptop menampilkan hal yang sama |
| `Chrome/Edge tidak ditemukan` saat render | Atur variabel `CHROME` ke lokasi `chrome.exe` |

Masalah teknis lain (peta kosong setelah rilis, HP menampilkan versi lama, render tile gagal): [Technical Manual Bab 11](TECHNICAL-MANUAL.md#11-pemecahan-masalah-teknis).

---

## 11. Aturan yang wajib dijaga

1. **Dua bahasa:** setiap teks yang tampil punya versi Indonesia dan Inggris. Antarmuka *mobile-first*.
2. **Cek lingkup di PRD** sebelum menambah fitur. Beberapa hal sengaja tidak dibuat (pemesanan, akun pengguna, kisaran harga sewa).
3. **Privasi:** nomor WhatsApp/telepon usaha hanya dengan izin pemiliknya. **Tidak ada kata sandi, token, atau kunci di repo.**
4. **Foto & data:** hanya foto sendiri, berizin, atau berlisensi CC dari pemiliknya (beri `kredit`). Atribusi OpenStreetMap wajib tampil. Geometri rute Google Maps tidak boleh disalin. Lihat [LISENSI.md](../../LISENSI.md).
5. **Sebelum ke `main`:** `versi-aset.mjs` dijalankan, `periksa.mjs` AMAN, dan bila tile berubah, `cek-tile.mjs` AMAN.
6. **Jangan pernah `git push --force` ke `main`.** Batalkan dengan `git revert`.
7. **Berkas buatan generator** tidak disunting tangan (Bab 6.3).

---

# Lampiran

## L1. Daftar periksa "siap mengembangkan"

| | Periksa |
|---|---|
| ☐ | Akun GitHub dengan verifikasi dua langkah |
| ☐ | Undangan organisasi `digitaldesasawarna` sudah diterima |
| ☐ | `git --version`, `node --version` (≥ 22), `python --version` berhasil; Pillow terpasang |
| ☐ | `git config user.name` & `user.email` sudah diatur; login GitHub berhasil |
| ☐ | `smart_guide` sudah di-clone (repo tile bila perlu, bersebelahan) |
| ☐ | `node tools/periksa.mjs` → **AMAN** |
| ☐ | Peta terbuka di http://localhost:5173 tanpa galat di *Console* |
| ☐ | Sudah membaca PRD & DESIGN |
| ☐ | Latihan Bab 9 selesai |

## L2. Kartu ringkas perintah

> **ALUR KERJA HARIAN**
>
> 1. `git switch main` → `git pull`
> 2. `git switch -c nama-cabang`
> 3. Ubah → uji di http://localhost:5173 (375 px · 800 px · 1280 px · ID & EN)
> 4. `node tools/versi-aset.mjs` → `node tools/periksa.mjs` (**AMAN**)
> 5. `git add -A` → `git commit -m "fix: …"`
> 6. `git push -u origin nama-cabang` → Pull Request → ✓ → Merge = **tayang**

## L3. Langkah berikutnya

| Ingin… | Baca |
|---|---|
| Mengubah info wisata, teks, titik layanan | [Technical Manual Bab 4](TECHNICAL-MANUAL.md#4-resep-perubahan-data--teks) |
| Menghubungkan/merawat Google Sheets pengelola | [Technical Manual Bab 5](TECHNICAL-MANUAL.md#5-info-wisata-dari-google-sheets) |
| Menambah tempat wisata baru | [Technical Manual Bab 6](TECHNICAL-MANUAL.md#6-resep-menambah-titik-wisata-baru) |
| Membuat ulang ilustrasi & tile, atau peta pantai baru | [Technical Manual Bab 7](TECHNICAL-MANUAL.md#7-resep-ilustrasi--tile) |
| Memperbarui JPG peta unduhan | [Technical Manual Bab 8](TECHNICAL-MANUAL.md#8-resep-peta-unduhan-jpg) |
| Memasang peta di situs lain (embed) | [docs/EMBED.md](../EMBED.md), [docs/EMBED-TITIK.md](../EMBED-TITIK.md) |
| Ide pengembangan yang sudah direncanakan | [Technical Manual Bab 13](TECHNICAL-MANUAL.md#13-rencana-pengembangan-lanjutan) |

**Memakai Claude Code (opsional).** Repo membawa `CLAUDE.md` berisi aturan proyek untuk asisten AI (baca PRD & DESIGN dulu, teks ID/EN, mobile-first). Skill antarmuka yang disebut di sana disimpan di `.claude/skills/` yang **tidak ikut di-commit**; pasang sendiri dari [jakubkrehel/skills](https://github.com/jakubkrehel/skills) bila ingin memakainya.

## L4. Membuat ulang gambar & PDF panduan ini

```powershell
node tools/manual/gambar-manual.mjs pg-01-mulai pg-02-folder pg-03-alur-git pg-04-terminal pg-05-pull-request
```

```powershell
node tools/manual/buat-pdf.mjs pengembang
```

## L5. Riwayat perubahan panduan

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 20 Desember 2026 | Versi pertama (Tim KKN UBHARA 2026) |
