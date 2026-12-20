#!/usr/bin/env node
/*
 * PDF manual bergaya "carousel" tegak (1080×1920 px per halaman, satu topik per halaman) bertema Sawarna:
 *   docs/manual/User-Manual-Peta-Sawarna.pdf · docs/manual/Technical-Manual-Peta-Sawarna.pdf
 *   docs/manual/Panduan-Pengembang-Peta-Sawarna.pdf
 * Isi ringkas dari docs/manual/USER-MANUAL.md & TECHNICAL-MANUAL.md (versi lengkap tetap di Markdown).
 * Gambar dari docs/manual/gambar/ (buat ulang dengan tools/manual/gambar-manual.mjs).
 * Pakai: node tools/manual/buat-pdf.mjs [user|teknis|pengembang] [--pratinjau]   (--pratinjau: juga PNG tiap halaman di docs/manual/.pratinjau/)
 * Huruf tangan: "Ink Free" (bawaan Windows); di sistem lain diganti huruf tulisan tangan yang tersedia.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bukaChrome } from "./chrome.mjs";
import { css, SVG, esc, tx, kartu, langkah, cek, tags, penting, tips, awas, kode, tabel, h2, gambar, hpLegenda } from "./gaya-pdf.mjs";

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const G = (f) => pathToFileURL(path.join(AKAR, "docs/manual/gambar", f)).href;
const A = (f) => pathToFileURL(path.join(AKAR, f)).href;
const arg = process.argv.slice(2), pratinjau = arg.includes("--pratinjau");
const pilih = arg.filter((a) => !a.startsWith("--"));

// ---------------------------------------------------------------- kerangka halaman
function buku(judulKaki, halaman) {
  const n = halaman.length;
  return halaman.map((h, i) => {
    if (h.sampul) return `<section class="hal laut sampul">${SVG.kontur}<div class="isi">${h.isi}</div></section>`;
    return `<section class="hal">${SVG.kontur}<div class="isi" style="zoom:${h.zoom || 1.2}">
      ${h.bab ? `<div class="kepala"><span class="bab">${SVG.kompas}${esc(h.bab)}</span><span class="kicker">${esc(h.kicker || "")}</span></div>` : ""}
      ${h.judul ? `<h1>${tx(h.judul)}${SVG.ombak()}</h1>` : ""}
      ${h.sub ? `<p class="sub">${tx(h.sub)}</p>` : ""}
      ${h.isi}</div>
      <div class="kaki">${SVG.ombak(54, "#4677B4")}<span>${esc(judulKaki)}</span><span class="nomor">${String(i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}</span></div></section>`;
  }).join("");
}
const daftarIsi = (baris) => kartu(`<div class="daftar-isi">${baris.map(([no, j, k, hl]) => `<div class="baris"><span class="bab-kecil">${no}</span><div><b>${esc(j)}</b><small>${esc(k)}</small></div><span class="hl">hal ${hl}</span></div>`).join("")}</div>`);
const logoBawah = `<div class="logo-bawah"><img src="${A("brand/logo/logo-pokdarwis-sawarna.png")}"><img src="${A("brand/logo/logo-bumdes-warna-jaya.png")}"><img src="${A("brand/logo/logo-ubhara.png")}"><img src="${A("brand/logo/logo-kkn-42.png")}"><div>KKN UBHARA 2026<br>Desa Sawarna · Kec. Bayah<br>Kab. Lebak, Banten</div></div>`;

// ================================================================ USER MANUAL
const USER = [
  { sampul: true, isi: `
    <img class="logo-atas" src="${A("brand/logo/sawarna-logo-web.png")}">
    <span class="pita-atas">Panduan <span class="tangan">pengelola desa</span></span>
    <div class="tangan-besar">jaga petanya bareng-bareng</div>
    <div class="kata-besar">PETA</div>
    <div class="baris-judul"><span class="blok-judul">Desa Wisata Sawarna</span><span class="blok-tangan">user manual</span></div>
    <p class="sub">Kenali fitur peta, perbarui info wisata lewat Google Sheets, dan rawat peta setelah KKN selesai.</p>
    <div class="pil-baris"><span class="pil"><span class="no">1</span>Kenali</span><span class="pil"><span class="no">2</span>Perbarui</span><span class="pil"><span class="no">3</span>Rawat</span></div>
    ${tags(["Tanpa coding", "Cukup HP / laptop", "Dua bahasa"])}
    ${logoBawah}` },
  { bab: "00", kicker: "isi panduan", judul: "Daftar Isi", sub: "Baca bab 01–02 sekali. Bab 04 dipakai setiap ada info yang berubah.", isi: daftarIsi([
    ["01", "Kenalan dulu", "Apa itu peta & tingkat pekerjaan", 3], ["02", "Tur fitur peta", "Yang dilihat pengunjung", 5], ["03", "Pekerjaan rutin", "Bagikan, cetak, cek mingguan", 11],
    ["04", "Perbarui info", "Google Sheets \"Info Wisata Sawarna\" & WhatsApp UMKM", 13], ["05", "Ganti foto", "Google Drive + Sheet, 3 langkah", 18], ["06", "Kalau ada masalah", "Gejala & tindakan", 20],
    ["07", "Akun & serah terima", "Supaya peta tidak mati", 21]]) },
  { bab: "01", kicker: "kenalan dulu", judul: "Peta di saku wisatawan", sub: "Dibuka lewat alamat atau QR — tanpa pasang aplikasi.", isi: `
    ${kartu(cek([["**Peta besar Desa Sawarna**", "16 tempat wisata + Kantor Desa & Galeri Pisang Sale Salequ"], ["**5 peta detail pantai**", "Ciantir, Tanjung Layar, Legon Pari, Goa Langir, Karang Bokor — warung, penginapan, toilet, parkir"], ["**Info tiket, parkir, jam buka, akses**", "dikelola pengelola lewat Google Sheets"], ["**Cara ke Sawarna**", "dari 10 kota asal, pribadi & angkutan umum"], ["**Darurat**", "info keselamatan & nomor penting"], ["**Peta offline (JPG)**", "disimpan di HP, bisa dicetak A3"]]), "isinya")}
    ${tags(["Bahasa Indonesia", "English"])}
    ${penting("Alamat peta: **sawarna-smart-guide.pages.dev**")}` },
  { bab: "01", kicker: "kenalan dulu", judul: "Siapa kerjakan apa", sub: "Kerjakan sesuai tingkat Anda. Yang teknis ada di Technical Manual.", isi: `
    ${kartu(langkah([["**A · Rutin** — bagikan QR, bantu pengunjung, cek mingguan", "Semua pengelola · Bab 02–03"], ["**B · Bulanan** — ubah tiket, jam, akses di Google Sheets; ganti foto", "Pengelola yang bisa memakai HP/laptop · Bab 04–05"], ["**C · Teknis** — tempat wisata baru, gambar peta, JPG", "Relawan teknis · Technical Manual"]]), "tiga tingkat")}
    ${kartu(`<table><tbody>${[["Peta besar", "Halaman awal seluruh desa"], ["Peta detail", "Peta satu pantai yang lebih rinci"], ["Kartu", "Kotak info saat ikon diketuk"], ["Google Sheets", "Tabel online tempat info wisata diubah"], ["GitHub", "Tempat penyimpanan berkas peta & foto"], ["Tayang / live", "Perubahan sudah terlihat pengunjung"], ["Cache", "Salinan lama di HP; muat ulang untuk melihat yang baru"]].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table>`, "!istilah")}` },
  { bab: "02", kicker: "tur fitur · 1", judul: "Peta besar", sub: "Halaman pertama yang dilihat pengunjung.", isi: hpLegenda(G("um-01-peta-besar.jpg"), [
    ["Bahasa ID / EN", "pilihan diingat di HP"], ["Unduh peta", "simpan peta offline (JPG)"], ["Ikon wisata", "ketuk untuk membuka kartu"], ["Darurat", "keselamatan & nomor penting"],
    ["Perbesar / perkecil", "atau cubit layar"], ["Cara ke Sawarna", "panduan perjalanan"], ["Pilih tempat wisata", "geser kartu; Terdekat = urut dari lokasi pengunjung; Sembunyikan agar lega"], ["Tentang (ⓘ)", "profil desa, kontak & tim"]]) },
  { bab: "02", kicker: "tur fitur · 2", judul: "Simpan sebelum ke pantai", sub: "Pengunjung baru langsung diajak menyimpan peta offline — sekali per HP.", isi: hpLegenda(G("um-02-ajakan-unduh.jpg"), [
    ["Peta ilustrasi 3D", "16 wisata bernomor, nomor darurat, QR"], ["Peta kawasan 2D + rute", "jalan & rute ke tiap wisata"], ["Nanti", "tetap bisa unduh lewat tombol unduh"]],
    `${tips("Sarankan pengunjung menyimpan peta **saat masih di penginapan** — sinyal di pantai sering hilang.")}${kartu(cek(["Bisa dibuka di galeri tanpa sinyal", "Tajam untuk dicetak A3", "Tersedia ID & EN"]), "peta offline")}`) },
  { bab: "02", kicker: "tur fitur · 3", judul: "Kartu wisata", sub: "Muncul saat ikon atau kartu di bawah diketuk.", isi: hpLegenda(G("um-03-kartu-wisata.jpg"), [
    ["Foto", "nama pemotret / sumber di pojok foto"], ["Nama & deskripsi", "penjelasan singkat"], ["Info", "tiket, parkir, waktu terbaik — ==diubah lewat Sheet=="], ["Lihat warung, toilet & parkir", "membuka peta detail pantai"], ["Petunjuk arah", "membuka Google Maps"]],
    tips("Tempat tanpa peta detail menampilkan tombol **Cara ke Sawarna** sebagai ganti tombol 4.")) },
  { bab: "02", kicker: "tur fitur · 4", judul: "Peta detail pantai", sub: "Warung, penginapan, toilet, parkir — sampai ke bangunannya.", isi: hpLegenda(G("um-04-peta-detail.jpg"), [
    ["← Sawarna", "kembali ke peta besar"], ["Saring tempat", "tampilkan satu jenis saja; Semua untuk kembali"], ["Titik layanan", "ketuk untuk kartu warung / fasilitas"], ["Lokasi saya & arah pandang", "posisi pengunjung (GPS) & putar sudut peta"]],
    `<div class="hp" style="width:300px;align-self:center"><img src="${G("um-05-kartu-titik.jpg")}"></div><div class="ket-gambar">Contoh kartu titik: Gedung TIC</div>`) },
  { bab: "02", kicker: "tur fitur · 5", judul: "Rute & keselamatan", sub: "Dua tombol yang paling sering dicari wisatawan.", isi: `
    <div class="dua" style="justify-content:center"><div class="hp" style="width:360px"><img src="${G("um-06-cara-ke-sawarna.jpg")}"></div><div class="hp" style="width:360px"><img src="${G("um-07-darurat.jpg")}"></div></div>
    ${kartu(cek([["**Cara ke Sawarna**", "pilih tujuan & kota asal → rute pribadi & angkutan umum, lengkap dengan tautan Sumber"], ["**Darurat**", "bendera pantai, arus balik, evakuasi tsunami, telepon 112 · 115 · 119 · 110 · 113 · **Balawista Ciantir +62 877-7279-4909**"]]))}
    ${awas("BELUM LENGKAP", "Nomor **Puskesmas terdekat** masih \"Nomor menyusul\". Serahkan nomor resminya ke relawan teknis.")}` },
  { bab: "02", kicker: "tur fitur · 6", judul: "Tentang", sub: "Tombol ⓘ di header (HP) atau Tentang di pojok kanan atas (laptop).", isi: hpLegenda(G("um-08-tentang.jpg"), [
    ["Profil Desa Sawarna", "foto & deskripsi singkat"], ["Peta wilayah", "Google Maps + tautan Buka di Google Maps"], ["Kontak", "Kantor Desa (Senin–Jumat) & Instagram KKN"], ["Tentang website ini", "tim KKN Kelompok 42 & Dosen Pembimbing"]],
    tips("Isi panel Tentang diubah oleh relawan teknis (Technical Manual 4.7).")) },
  { bab: "03", kicker: "pekerjaan rutin", judul: "Bagikan & pasang QR", sub: "Makin banyak yang tahu, makin terpakai petanya.", isi: `
    ${kartu(`${kode("sawarna-smart-guide.pages.dev\nsawarna-smart-guide.pages.dev/?peta=ciantir\n… ?peta=tanjung-layar | legon-pari | goa-langir | karang-bokor\n… tambah &bahasa=en untuk bahasa Inggris")}`, "tautan")}
    ${kartu(langkah([["Ambil QR di pojok kanan bawah JPG peta", "atau buat QR dari alamat peta"], ["Cetak minimal **5 × 5 cm**", "tahan air bila di luar ruangan"], ["Tempel di loket, pintu masuk, homestay, warung", "tambahkan ajakan: \"Pindai & simpan peta offline\""], ["Coba pindai sendiri sebelum ditinggal"]]), "pasang QR")}
    ${tips("Tautan yang dibagikan di WhatsApp otomatis tampil dengan gambar peta & judul.")}` },
  { bab: "03", kicker: "pekerjaan rutin", judul: "Cetak & cek mingguan", sub: "Lima menit tiap Senin pagi sudah cukup.", isi: `
    ${kartu(langkah(["Buka peta di laptop → tombol unduh → pilih peta", "JPG tersimpan di folder **Unduhan**", "Cetak **A3 atau lebih besar** untuk baliho / papan info", "Untuk **banner / baliho besar**, berikan ke percetakan berkas **PDF cetak** dari folder serah terima di Google Drive (10.000 px, cukup tajam untuk banner ±1,7 m)"]), "cetak peta")}
    ${kartu(cek(["Peta & ikon wisata muncul", "Kartu wisata terbuka, foto & tiket tampil", "Peta detail Ciantir menampilkan titik layanan", "Unduh JPG berhasil dibuka di galeri", "Harga tiket di peta sama dengan kenyataan"], "kosong"), "cek mingguan")}
    ${penting("Ada yang berbeda? Ubah lewat **Google Sheets** (bab 04). Selebihnya catat untuk relawan teknis.")}` },
  { bab: "04", kicker: "perbarui info · 1", judul: "Kenalan dengan Sheet", sub: "Satu baris = satu tempat. Peta membaca Sheet ini setiap dibuka.", isi: `
    ${gambar(G("um-10-sheet-kolom.png"), "1 kolom penanda — jangan diubah · 2 kolom yang boleh diubah · 3 tanggal diperbarui")}
    ${kartu(cek([["**Sel kosong** → teks bawaan"], ["**Tulis `-`** → info disembunyikan"], ["**Isi dua bahasa** → kolom Indonesia & (EN)"], ["**Singkat & jelas** → angka lengkap: `Rp10.000/orang`"]]), "aturan emas")}
    ${kartu(cek(["Jangan ubah kolom **id**, **Nama tempat**, atau judul kolom", "Jangan menambah / menghapus baris", "Jangan menulis nomor HP pribadi tanpa izin"], "awas"), "!jangan")}` },
  { bab: "04", kicker: "perbarui info · 2", judul: "Ubah harga tiket", sub: "Contoh: tiket Pantai Ciantir naik jadi Rp15.000.", isi: `
    ${gambar(G("um-11-sheet-ubah.png"))}
    ${kartu(langkah([["Klik dua kali sel **Tiket** baris ciantir", "di HP: ketuk sel lalu ketuk lagi"], ["Ketik isi baru → **Enter**", "tersimpan otomatis, tanpa tombol simpan"], ["Ubah juga **Tiket (EN)**", "IDR 15,000/person, …"], ["Isi **Diperbarui** dengan tanggal hari ini", "format tgl-bln-thn, mis. 15-01-2027"]]))}
    ${penting("Tunggu **±5 menit**, lalu cek di peta (hal 16).")}` },
  { bab: "04", kicker: "perbarui info · 3", judul: "Sembunyikan & kembalikan", sub: "Info sudah tidak berlaku? Tidak perlu dihapus permanen.", isi: `
    ${gambar(G("um-12-sheet-sembunyikan.png"), "1 tanda - menyembunyikan · 2 sel kosong kembali ke teks bawaan")}
    ${kartu(cek(["Info **angkutan umum** (ojek, DAMRI, bus)", "Tempat wisata **baru**, nama, atau letak titik", "Titik warung / penginapan **baru** di peta detail", "**Nomor darurat**", "**JPG** peta unduhan — dibuat ulang oleh teknis"], "awas"), "!belum bisa lewat sheet")}
    ${tips("Kumpulkan perubahan di atas dalam satu catatan, serahkan ke relawan teknis sebulan sekali.")}` },
  { bab: "04", kicker: "perbarui info · 4", judul: "Cek, lalu pulihkan bila salah", sub: "Semua perubahan Sheet tercatat — tidak ada yang hilang.", isi: `
    ${kartu(langkah(["Buka peta di **jendela penyamaran** HP", "Buka kartu tempat yang diubah → info baru tampil", "Cek juga versi **EN**"]), "cek hasil")}
    ${gambar(G("um-13-sheet-histori.png"))}
    ${kartu(langkah(["**File** → **Histori versi** → **Lihat histori versi**", "Pilih versi **sebelum** perubahan yang salah", "Klik **Pulihkan versi ini**"]), "!pulihkan")}` },
  { bab: "04", kicker: "perbarui info · 5", judul: "Nomor WhatsApp UMKM", sub: "Warung, toko, sewa & penginapan di Pantai Ciantir — tombol WhatsApp di kartunya.", isi: `
    ${awas("WAJIB IZIN", "Nomor tampil untuk umum. Isi **hanya dengan izin pemilik usaha**.")}
    ${kartu(langkah([["Cari baris UMKM-nya di Sheet", "ketik nama warung di pencarian; baris UMKM ada di bawah baris wisata"], ["Nama sama (mis. \"Warung\")?", "buka tautan kolom **Lokasi (Google Maps)** untuk melihat titiknya"], ["Isi kolom **WhatsApp**", "`0812 3456 7890` atau `+62 812-3456-7890` — peta mengubahnya sendiri"], ["Tunggu **±5 menit**", "buka kartu warung itu di peta detail → tombol **WhatsApp** muncul"]]), "tambah nomor")}
    ${tabel(["Ingin…", "Isi sel WhatsApp"], [["Menambah nomor", "ketik nomornya"], ["Mengganti nomor", "timpa dengan nomor baru"], ["Menghapus nomor", "tulis **`-`** atau kosongkan"], ["Tombol tidak muncul", "cek angkanya — nomor bukan HP Indonesia diabaikan"]])}
    ${tips("Tombol WhatsApp membuka obrolan dengan pesan pembuka \"Halo, saya lihat … dari Peta Desa Wisata Sawarna\".")}` },
  { bab: "05", kicker: "ganti foto · 1", judul: "Foto lewat Google Drive", sub: "Tanpa GitHub, tanpa potong & kecilkan foto. Cukup salin-tempel link.", isi: `
    ${gambar(G("um-18-foto-drive.png"), "1 unggah · 2 salin link · 3 tempel di Sheet · 4 nama pemotret · ! akses folder diatur sekali")}
    ${kartu(langkah([["**Unggah foto** ke folder Drive **Foto Wisata Sawarna**", "foto langsung dari kamera HP boleh"], ["Titik tiga (⋮) di foto → **Bagikan** → **Salin link**", "link **file foto**, bukan link folder"], ["Tempel di kolom **Foto (tautan Drive)** baris tempatnya", "isi juga **Foto oleh**, mis. Budi, Pokdarwis"]]))}
    ${penting("Tunggu **±5 menit** → foto tampil di kartu dengan nama pemotret di pojoknya.")}
    ${tips("Hanya ingin mencantumkan nama pemotret **foto bawaan**? Isi **Foto oleh** saja, biarkan kolom tautan Drive kosong.")}` },
  { bab: "05", kicker: "ganti foto · 2", judul: "Aturan foto", sub: "Peta yang memotong & mengecilkan. Anda cukup memilih foto yang bagus.", isi: `
    ${penting("Foto yang **sudah tampil** di peta **tidak perlu** diunggah ke Drive — sel kosong = foto bawaan tetap dipakai. Drive hanya untuk **mengganti** atau **menambah** foto.")}
    ${kartu(cek([["**Milik sendiri / tim**, atau **izin pemotret**"], ["Sebaiknya **mendatar**", "HP dimiringkan saat memotret"], ["Terang, tajam, menampilkan ciri tempat", "hindari wajah orang tanpa izin"]]), "syarat")}
    ${awas("HATI-HATI", "Foto dari Google / Instagram **tanpa izin** tidak boleh dipakai.")}
    ${tabel(["Ingin…", "Isi sel Foto (tautan Drive)"], [["Pakai foto yang sudah ada / kembali ke foto lama", "**biarkan / kosongkan** sel"], ["Hanya ikon, tanpa foto", "tulis **`-`**"], ["Ganti foto lain", "tempel **link baru**"], ["Foto tak muncul", "cek link file (bukan folder) & foto ada di folder bersama"]])}
    ${kartu(langkah([["Buat folder **Foto Wisata Sawarna** di Drive akun desa"], ["Bagikan → Akses umum: **Siapa saja yang memiliki link · Pelihat**"], ["Undang pengelola sebagai **Editor** folder"]]), "!sekali saja · pemegang akun")}` },
  { bab: "06", kicker: "kalau ada masalah", judul: "Gejala & tindakan", sub: "Kebanyakan masalah selesai dengan memuat ulang.", isi: tabel(["Gejala", "Coba dulu", "Hubungi teknis bila"], [
    ["Peta putih / kosong", "Sinyal bagus, coba HP lain", "Masih kosong 1 jam kemudian"], ["Hanya langit, pulau tak muncul", "Muat ulang halaman", "Terjadi di semua HP"],
    ["Info Sheet tak muncul", "Cek Sheet masih dipublikasikan; judul kolom utuh", "Lebih dari 15 menit"], ["Foto masih yang lama", "Buka di jendela penyamaran", "Masih lama setelah 1 hari"],
    ["JPG beda dengan peta", "Catat perubahannya", "Selalu — JPG dibuat ulang teknis"], ["Situs tak bisa dibuka", "—", "**Segera**"], ["Tanda ✗ merah di GitHub", "Klik ✗ → Details", "Pesannya tidak dipahami"]]) +
    kartu(`<table><tbody>${["Pemegang akun Google (Sheet)", "Pemegang GitHub & Cloudflare", "Relawan teknis", "Tim KKN UBHARA 2026"].map((r) => `<tr><td>${r}</td><td style="width:45%;border-bottom:2px dotted #B9CCDD">&nbsp;</td></tr>`).join("")}</tbody></table>`, "kontak bantuan") },
  { bab: "07", kicker: "akun & serah terima", judul: "Supaya peta tidak mati", sub: "Peta hidup dari empat jenis akun. Semuanya harus dipegang desa.", isi: `
    ${tabel(["Akun", "Gunanya"], [["Google", "Pemilik Sheet \"Info Wisata Sawarna\""], ["GitHub `digitaldesasawarna`", "Menyimpan semua berkas peta"], ["Cloudflare Pages (4 proyek)", "Menayangkan peta & gambar peta"], ["Email pemulihan", "Memulihkan akun bila lupa sandi"]])}
    ${kartu(cek(["Minimal **2 orang desa** per akun", "Aktifkan **verifikasi dua langkah**", "Kata sandi **tidak ditulis** di manual", "Pemegang baru ditambah **dulu**, baru yang lama dihapus"]), "aturan aman")}
    ${penting("Isi **lembar serah terima** (User Manual bab 9.3) dan simpan di kantor desa.")}` },
  { sampul: true, isi: `
    <div class="tangan-besar" style="margin-top:120px">selamat bertugas</div>
    <div class="kata-besar sedang">SIAP<br>JAGA</div>
    <div class="baris-judul"><span class="blok-judul">Sawarna</span></div>
    ${kartu(cek(["Sudah bisa membuka Sheet \"Info Wisata Sawarna\"", "Tahu cara ubah, sembunyikan & pulihkan info", "QR sudah terpasang di loket & homestay", "Kontak relawan teknis sudah dicatat"]), "cek terakhir")}
    <div class="dua" style="align-items:center;justify-content:center;gap:28px"><img src="${A("tools/peta-gambar/qr-website.png")}" style="width:210px;border-radius:18px;background:#fff;padding:12px"><div style="text-align:left;font-size:30px;font-weight:800">Pindai untuk membuka peta<br><span style="font-weight:600;color:#4A6683;font-size:26px">sawarna-smart-guide.pages.dev</span><br><span style="font-weight:600;color:#4A6683;font-size:22px">Panduan lengkap: docs/manual/USER-MANUAL.md</span></div></div>
    ${logoBawah}` },
];

// ================================================================ TECHNICAL MANUAL
const TEKNIS = [
  { sampul: true, isi: `
    <img class="logo-atas" src="${A("brand/logo/sawarna-logo-web.png")}">
    <span class="pita-atas">Panduan <span class="tangan">relawan teknis</span></span>
    <div class="tangan-besar">di balik layar peta</div>
    <div class="kata-besar sedang">TEKNIS</div>
    <div class="baris-judul"><span class="blok-judul">Peta Desa Wisata Sawarna</span><span class="blok-tangan">technical manual</span></div>
    <p class="sub">Arsitektur, resep perubahan data, ilustrasi & tile, JPG unduhan, rilis, dan serah terima.</p>
    <div class="pil-baris"><span class="pil"><span class="no">1</span>Pahami</span><span class="pil"><span class="no">2</span>Ubah</span><span class="pil"><span class="no">3</span>Rilis</span></div>
    ${tags(["Situs statis", "Tanpa build", "Cloudflare Pages"])}
    ${logoBawah}` },
  { bab: "00", kicker: "isi panduan", judul: "Daftar Isi", sub: "Setiap resep diakhiri cara memastikan berhasil.", isi: daftarIsi([
    ["01", "Sistem", "Arsitektur, cabang, cache & versi", 3], ["02", "Repo & persiapan", "Struktur folder, alat, menjalankan lokal", 5], ["03", "Ubah data & teks", "rute.js, i18n, foto, titik, darurat", 7],
    ["04", "Google Sheets", "Cara kerja, pengaman, membuat Sheet", 9], ["05", "Tempat wisata baru", "8 langkah", 11], ["06", "Ilustrasi, tile, JPG", "Generator & penerbitan", 12],
    ["07", "Rilis", "Daftar periksa & verifikasi", 15], ["08", "Aturan, masalah, akun", "Yang wajib dijaga", 16]]) },
  { bab: "01", kicker: "sistem", judul: "Arsitektur", sub: "Situs statis tanpa build, tile dari proyek terpisah, info dari Sheet.", isi: `
    ${gambar(G("tm-01-arsitektur.png"))}
    ${kartu(cek([["**Tanpa npm / bundler**", "index.html memuat js/*.js berurutan; data = objek JavaScript"], ["**Leaflet 1.9.4** + ilustrasi isometrik sebagai tile WebP", "disimpan di vendor/, tidak bergantung CDN"], ["**Tile di 3 proyek Pages**", "batas 20.000 file per proyek · js/tile-dasar.js"], ["**Push = tayang**", "Cloudflare memasang ±1–3 menit; GitHub Actions memeriksa"]]))}` },
  { bab: "01", kicker: "sistem", judul: "Cache & tanda versi", sub: "HP menyimpan berkas lama. Naikkan versinya setiap berkas berubah.", isi: `
    ${tabel(["Berubah", "Penanda", "Cara"], [["js/, css/", "`?v=` + versi.json", "`node tools/versi-aset.mjs`"], ["Tile peta besar", "`VERSI` js/sawarna.js", "sw10 → sw11"], ["Tile Ciantir", "`?v=` js/data.js", "iso30 → iso31"],
      ["Tile pantai lain", "`?v=` tools/siapkan-<pantai>.py", "lalu jalankan skripnya"], ["Foto wisata", "`VERSI_FOTO` js/sawarna.js", "6 → 7"], ["JPG unduhan", "`VERSI` js/unduh-peta.js", "33 → 34"]])}
    ${penting("js/perbarui-versi.js memuat ulang halaman bila versi.json di server berubah — jadi **versi-aset.mjs wajib sebelum setiap rilis**.")}
    ${kartu(cek([["`main` = satu-satunya cabang jangka panjang, langsung tayang"], ["Eksperimen lama di tag `arsip/*`", "mis. arsip/eksperimen-2-peta-2d"]]), "cabang")}` },
  { bab: "02", kicker: "repo", judul: "Peta folder", sub: "Tahu letak berkas = setengah pekerjaan selesai.", isi: `
    ${tabel(["Folder / berkas", "Isi"], [["`js/rute.js`", "16 wisata, tempat penting, rute 10 kota asal"], ["`js/data.js`", "Peta Ciantir, kategori, nomor darurat"], ["`js/data-<pantai>.js`", "**Generator** — jangan diedit tangan"], ["`js/i18n.js`", "Semua teks ID & EN"],
      ["`js/info-sheet.js`", "Pembaca Google Sheets"], ["`assets/foto`, `assets/unduh`", "Foto & JPG unduhan"], ["`assets/ilustrasi`, `assets/tiles`", "Hasil generator, tidak di-commit"], ["`tools/`", "Generator & pemeriksa"], ["`vendor/`", "Leaflet & fon"], ["`docs/`", "PRD, DESIGN, EMBED, manual"]])}
    ${tips("Berkas bertuliskan \"Dibuat oleh … Jangan disunting\" selalu tertimpa generator. Ubah skripnya.")}` },
  { bab: "02", kicker: "persiapan", judul: "Siapkan laptop", sub: "Sekali saja, lalu tinggal jalan.", isi: `
    ${kartu(cek([["**Git**"], ["**Node.js 22+**", "butuh WebSocket bawaan"], ["**Python 3** + Pillow", "`pip install pillow`"], ["**Chrome / Edge**", "render tile, JPG, manual (headless)"]]), "perangkat")}
    ${kode("git clone https://github.com/digitaldesasawarna/sawarna-smart-guide.git smart_guide\ngit clone …/sawarna-tiles.git      # bersebelahan\ngit clone …/sawarna-tiles-2.git\ngit clone …/sawarna-tiles-3.git\ncd smart_guide\npython -m http.server 5173        # buka localhost:5173")}
    ${tabel(["Parameter", "Fungsi"], [["`?peta=<id>`", "langsung ke peta detail"], ["`?bahasa=en`", "bahasa Inggris"], ["`?tilelokal`", "tile dari assets/tiles (lokal)"], ["`?infocsv=…`", "uji CSV Sheet (lokal)"]])}` },
  { bab: "03", kicker: "ubah data", judul: "Resep perubahan data", sub: "Kebanyakan perubahan hanya menyentuh satu berkas.", isi: `
    ${kartu(langkah([["**Info wisata / angkutan** → `js/rute.js`", "selalu isi pasangan `_en`; sumber internet di `sumber`; perbarui `diperbarui`"], ["**Teks antarmuka** → `js/i18n.js`", "kunci harus ada di id & en"], ["**Foto wisata** → pengelola: Drive + kolom Sheet · teknis: `assets/foto/wisata/<id>.webp`", "repo: hapus `foto: false`, isi `kredit` bila CC, naikkan VERSI_FOTO"], ["**Titik layanan**", "Ciantir: titik-survei.py / js/data.js · lainnya: siapkan-<pantai>.py → render ulang tile"], ["**Nomor darurat** → `keselamatan.nomor` di js/data.js", "hapus `contoh: true` setelah terverifikasi"]]))}
    ${awas("PRIVASI", "Nomor WhatsApp usaha **hanya dengan izin pemiliknya**. Tidak ada sandi atau token di repo.")}` },
  { bab: "03", kicker: "ubah data", judul: "Periksa sebelum commit", sub: "Dua perintah, setiap kali.", isi: `
    ${kode("node tools/versi-aset.mjs\nnode tools/periksa.mjs")}
    ${gambar(G("tm-04-periksa.png"), "keluaran asli · juga dijalankan GitHub Actions di setiap push")}
    ${kartu(cek(["Sintaks semua js/ & tools/", "Versi aset cocok", "Data wisata lengkap & koordinat sah", "Teks ID / EN berpasangan", "Semua aset yang dirujuk ada"]), "yang diperiksa")}` },
  { bab: "04", kicker: "google sheets", judul: "Info dari Sheet", sub: "js/info-sheet.js menimpa teks wisata dengan isi CSV publikasi.", isi: `
    ${kartu(`<p style="font-size:27px;line-height:1.45">Kolom yang ditimpa: <code>deskripsi</code> <code>tiket</code> <code>parkir</code> <code>waktu</code> <code>akses</code> <code>keamanan</code> <code>sinyal</code> (+ <code>_en</code>), plus <b>Foto (tautan Drive)</b> → <code>fotoSheet</code> (thumbnail Drive, cadangan foto repo → ikon) & <b>Foto oleh</b> (juga kredit foto bawaan bila tautan kosong; kartu terbuka ikut diperbarui), dan <b>WhatsApp</b> → <code>whatsapp</code> (juga untuk baris UMKM Ciantir; dinormalkan <code>nomorWa()</code> ke 628…, nomor tak sah diabaikan). CSV publikasi tertunda ±5 menit. Status di <code>window.INFO_SHEET</code>.</p>`, "cara kerja")}
    ${tabel(["Kondisi", "Perilaku"], [["Gagal / >6 detik / bukan CSV", "data bawaan rute.js"], ["Sel kosong", "teks bawaan"], ["Sel `-`", "disembunyikan"], ["id / kolom asing", "diabaikan"], ["Teks panjang", "dipotong 600 huruf"], ["Saat tampil", "di-escape (aman dari HTML)"], ["Tanpa sinyal", "hasil terakhir di localStorage"]])}
    ${penting("Isi Sheet **tidak** otomatis masuk ke rute.js & JPG. Selaraskan berkala (mis. tiap bulan).")}` },
  { bab: "04", kicker: "google sheets", judul: "Membuat Sheet baru", sub: "Bila Sheet hilang atau pindah akun.", isi: `
    ${gambar(G("tm-05-sheet-publikasi.png"))}
    ${kartu(langkah([["`node tools/templat-sheet.mjs`", "→ docs/manual/templat-info-wisata.csv"], ["Impor ke Google Sheets **akun desa**", "File → Impor → Unggah → Ganti spreadsheet"], ["Kunci kolom id & Nama tempat", "Data → Lindungi rentang"], ["File → Bagikan → **Publikasikan ke web** → CSV"], ["Tempel tautan ke `ALAMAT_CSV`", "js/info-sheet.js → versi-aset → rilis"]]))}` },
  { bab: "05", kicker: "tempat wisata baru", judul: "Tambah wisata", sub: "Delapan langkah dari data sampai JPG.", isi: `
    ${kartu(langkah([["Entri di `RUTE.tujuan`", "id, jenis, nama/_en, lokasi, deskripsi, tiket, akses, waktu"], ["Ikon di `js/ikon-wisata.js`"], ["Foto (atau `foto: false`)"], ["Poin JPG di `POIN_KW`", "generator berhenti bila belum diisi"], ["Rute kawasan", "`python tools/siapkan-rute-kawasan.py`"], ["Peta besar", "gen-sawarna → render-tiles sawarna → VERSI → terbitkan tile"], ["Baris baru di Google Sheets"], ["JPG", "gen-peta-gambar sawarna kawasan-sawarna → VERSI unduhan"]]))}
    ${awas("JANGAN", "Menyalin **geometri rute Google Maps**. Koordinat titik dari OSM atau satu pencarian tempat saja.")}` },
  { bab: "06", kicker: "ilustrasi & tile", judul: "Dari data ke gambar", sub: "Python menyiapkan data, Node menggambar, Chrome memotret.", isi: `
    ${gambar(G("tm-03-alur-gambar.png"))}
    ${kode("# peta besar\nnode tools/gen-sawarna.mjs\nnode tools/render-tiles.mjs sawarna\n# peta pantai\npython tools/siapkan-legon-pari.py\nnode tools/gen-ilustrasi.mjs --peta legon-pari\nnode tools/render-tiles.mjs --peta legon-pari 225")}
    ${tips("Uji dulu di `localhost:5173/?peta=<id>&tilelokal` sebelum tile diterbitkan.")}` },
  { bab: "06", kicker: "ilustrasi & tile", judul: "Terbitkan tile", sub: "Urutannya penting — salah urut, peta kosong.", isi: `
    ${kartu(langkah([["`bash tools/salin-tile.sh`", "salin ke repo tile sesuai tools/repo-tile.json & commit"], ["`git -C ../sawarna-tiles push`", "dan -2 / -3 yang berubah"], ["Tunggu deploy tile ±3–5 menit"], ["Naikkan **versi tile** peta itu"], ["`node tools/cek-tile.mjs` → **AMAN**"]]))}
    ${awas("WAJIB", "Jangan push `main` bila cek-tile menulis **TIDAK AMAN** — peta akan tampil kosong.")}
    ${kartu(cek([["Repo tile mendekati 20.000 file?", "buat sawarna-tiles-4 + proyek Pages, tambah di repo-tile.json & tile-dasar.js"]]), "!batas")}` },
  { bab: "06", kicker: "jpg unduhan", judul: "Peta offline", sub: "14 JPG (ID & EN) 6000 px, siap cetak A3.", isi: `
    ${gambar(G("um-17-jpg-kawasan.jpg"), "peta kawasan 2D + rute · label ditata otomatis agar tidak menutupi rute")}
    ${kode("# semua peta (14 JPG)\nnode tools/gen-peta-gambar.mjs\n# hanya peta tertentu\nnode tools/gen-peta-gambar.mjs sawarna kawasan-sawarna")}
    ${kartu(cek(["Naikkan `VERSI` di js/unduh-peta.js", "Periksa ID & EN — perbesar sudut gambar", "Tanggal \"Diperbarui\" terisi otomatis", "Kredit foto otomatis masuk baris kredit", "Logo pita judul: `LOGO_KKN` (Pokdarwis, BUMDes, UBHARA, KKN 42)"]))}
    ${kartu(kode("# PDF cetak (banner/baliho): JPG 10000 px → PDF\nSKALA=2.5 OUT_DIR=serah-terima/.jpg-cetak node tools/gen-peta-gambar.mjs\npython tools/jpg-ke-pdf.py serah-terima/.jpg-cetak serah-terima/peta-cetak"), "pdf percetakan")}` },
  { bab: "07", kicker: "rilis", judul: "Rilis ke situs", sub: "Push ke main = langsung tayang. Periksa dulu.", isi: `
    ${gambar(G("tm-02-alur-rilis.png"))}
    ${kartu(cek(["versi-aset.mjs sudah dijalankan", "periksa.mjs → AMAN", "Tile berubah? cek-tile.mjs → AMAN", "Uji 375 px · mendatar · 800 · 1280 · ID & EN", "Pesan commit: apa & mengapa"], "kosong"), "daftar periksa")}
    ${kode("git add -A && git commit -m \"feat: …\" && git push origin main\ncurl -s https://sawarna-smart-guide.pages.dev/versi.json   # = versi.json lokal")}` },
  { bab: "08", kicker: "aturan & masalah", judul: "Wajib dijaga", sub: "Aturan yang membuat peta tetap bisa dipercaya.", isi: `
    ${kartu(cek(["Setiap teks **dua bahasa**, mobile-first", "Info internet → **tautan sumber**; info warga → ditandai ±", "Atribusi **OpenStreetMap** tetap tampil", "Foto hanya milik sendiri / berizin / CC + **kredit**", "Tanpa harga sewa mobil; tiket WNA = tiket lokal", "Tanpa `--force` di main; batalkan dengan `git revert`"]), "aturan")}
    ${tabel(["Gejala", "Perbaikan"], [["Peta kosong", "cek-tile · push repo tile"], ["HP versi lama", "versi-aset · naikkan versi"], ["Galat setelah edit", "periksa.mjs / node --check"], ["Push workflow ditolak", "token butuh izin workflow"], ["WebSocket is not defined", "Node 22+"], ["Chrome tak ditemukan", "set variabel CHROME"]])}` },
  { bab: "08", kicker: "akun & lanjutan", judul: "Akun & rencana", sub: "Supaya penerus berikutnya tidak mulai dari nol.", isi: `
    ${tabel(["Layanan", "Nama"], [["GitHub", "digitaldesasawarna (≥2 Owner desa)"], ["Cloudflare Pages", "sawarna-smart-guide · sawarna-tiles(-2, -3)"], ["Google", "Sheet \"Info Wisata Sawarna\""], ["Domain desa", "Custom domain di Pages (bila ada)"]])}
    ${kartu(langkah(["Angkutan umum & nomor darurat ikut dikelola di Sheet", "GitHub Actions menyalin Sheet → rute.js & membuat ulang JPG", "periksa.mjs wajib lolos sebelum main", "Foto Pulo Manuk & ganti foto © media dengan foto berizin", "Halaman 404 khusus"]), "!rencana lanjutan")}` },
  { sampul: true, isi: `
    <div class="tangan-besar" style="margin-top:120px">terima kasih sudah merawat</div>
    <div class="kata-besar sedang">AYO<br>RAWAT</div>
    <div class="baris-judul"><span class="blok-judul">Peta Sawarna</span></div>
    ${kartu(cek(["Empat repo sudah di-clone bersebelahan", "periksa.mjs → AMAN di laptop sendiri", "Bisa menjalankan peta di localhost", "Akses push & akun Cloudflare sudah diterima"]), "cek terakhir")}
    ${kartu(`<p style="font-size:27px;line-height:1.5">Versi lengkap & selalu terbaru:<br><code>docs/manual/TECHNICAL-MANUAL.md</code><br><code>github.com/digitaldesasawarna/sawarna-smart-guide</code></p>`, "!rujukan")}
    ${logoBawah}` },
];

// ================================================================ PANDUAN PENGEMBANG
const legendaNo = (butir) => kartu(`<ul class="legenda">${butir.map(([j, k], i) => `<li><span class="no">${i + 1}</span><div><b>${tx(j)}</b><span>${tx(k)}</span></div></li>`).join("")}</ul>`);
const PENGEMBANG = [
  { sampul: true, isi: `
    <img class="logo-atas" src="${A("brand/logo/sawarna-logo-web.png")}">
    <span class="pita-atas">Panduan <span class="tangan">pengembang baru</span></span>
    <div class="tangan-besar">mulai dari nol</div>
    <div class="kata-besar sedang">KODE</div>
    <div class="baris-judul"><span class="blok-judul">Peta Desa Wisata Sawarna</span><span class="blok-tangan">developer guide</span></div>
    <p class="sub">Dari akun GitHub, memasang perangkat, clone repo, sampai perubahan pertama tayang di situs.</p>
    <div class="pil-baris"><span class="pil"><span class="no">1</span>Siapkan</span><span class="pil"><span class="no">2</span>Jalankan</span><span class="pil"><span class="no">3</span>Kembangkan</span></div>
    ${tags(["Situs statis", "Git langkah demi langkah", "±1 jam siap kerja"])}
    ${logoBawah}` },
  { bab: "00", kicker: "isi panduan", judul: "Daftar Isi", sub: "Ikuti berurutan sekali. Bab 04 dipakai setiap hari.", isi: daftarIsi([
    ["01", "Kenalan dulu", "Proyek dalam 2 menit, peta jalan, istilah", 3], ["02", "Siapkan diri", "Akun, perangkat, pengaturan Git", 6], ["03", "Ambil & jalankan", "Clone, server lokal, isi proyek", 9],
    ["04", "Kembangkan", "Cabang, periksa, commit, Pull Request, latihan", 12], ["05", "Kalau ada masalah", "Gejala & tindakan, aturan wajib", 16]]) },
  { bab: "01", kicker: "kenalan dulu", judul: "Proyek dalam 2 menit", sub: "Peta wisata dua bahasa, mobile-first, tanpa aplikasi.", isi: `
    ${kartu(cek([["**Situs statis tanpa build**", "HTML + CSS + JavaScript biasa · tanpa npm, bundler, atau server aplikasi"], ["**Leaflet 1.9.4** di `vendor/`", "ilustrasi isometrik 2.5D sebagai tile WebP"], ["**Alat bantu di `tools/`**", "Node.js untuk pemeriksa & generator · Python untuk data peta"], ["**4 repo GitHub**", "1 repo situs + 3 repo tile · organisasi digitaldesasawarna"], ["**Push ke `main` = tayang**", "Cloudflare Pages ±1–3 menit · GitHub Actions memeriksa"]]), "intinya")}
    ${penting("Situs: **sawarna-smart-guide.pages.dev** · Repo: **github.com/digitaldesasawarna/sawarna-smart-guide**")}` },
  { bab: "01", kicker: "kenalan dulu", judul: "Peta jalan", sub: "Enam langkah dari nol sampai siap mengembangkan.", isi: `
    ${gambar(G("pg-01-mulai.png"))}
    ${tabel(["Langkah", "Bab", "Waktu"], [["Akun & undangan", "02", "10 menit"], ["Pasang perangkat", "02", "15–20 menit"], ["Atur Git", "02", "5 menit"], ["Clone & jalankan", "03", "10 menit"], ["Baca PRD & DESIGN", "03", "±1 jam"], ["Perubahan pertama", "04", "15 menit"]])}
    ${tips("💡 = tips · ⚠️ = hati-hati · ✅ = cara memastikan berhasil. Perintah ditulis untuk PowerShell.")}` },
  { bab: "01", kicker: "kenalan dulu", judul: "Istilah Git", sub: "Sepuluh kata yang akan sering Anda temui.", isi: `
    ${tabel(["Istilah", "Artinya"], [["Repo", "Folder proyek + seluruh riwayatnya, di GitHub"], ["Clone", "Menyalin repo ke laptop"], ["Commit", "Satu \"simpan\" perubahan + pesan"], ["Cabang", "Jalur kerja terpisah; `main` = tayang"], ["Push / pull", "Kirim ke / ambil dari GitHub"], ["Pull Request", "Permintaan gabung ke main, ditinjau dulu"], ["Merge", "Menggabungkan cabang"], ["Tile", "Potongan gambar peta (WebP)"], ["Cache", "Salinan lama di HP pengunjung"], ["Terminal", "PowerShell / Git Bash / Terminal"]])}` },
  { bab: "02", kicker: "siapkan diri", judul: "Akun & akses", sub: "Undangan diperlukan untuk push; clone bisa tanpa undangan.", isi: `
    ${kartu(langkah([["Buat akun di **github.com/signup**", "aktifkan verifikasi dua langkah"], ["Kirim nama pengguna ke **Owner** organisasi", "digitaldesasawarna · tabel pemegang akun di README"], ["Owner mengundang", "Organization → People → Invite member"], ["Terima undangan", "email atau github.com/orgs/digitaldesasawarna"]]), "langkah")}
    ${tips("Sambil menunggu undangan, lanjut saja memasang perangkat dan clone repo — repo-nya publik.")}
    ${penting("**Akses Cloudflare tidak diperlukan** untuk mengembangkan. Situs dipasang otomatis dari GitHub.")}` },
  { bab: "02", kicker: "siapkan diri", judul: "Pasang perangkat", sub: "Sekali saja. Tutup & buka lagi terminal setelahnya.", isi: `
    ${kartu(cek([["**Git**", "Windows: sekaligus Git Bash"], ["**Node.js 22+**", "butuh WebSocket bawaan"], ["**Python 3** + Pillow", "server lokal & skrip data"], ["**Chrome / Edge**", "uji peta, render tile/JPG"], ["**VS Code**", "atau editor lain"]]), "perangkat")}
    ${kode("winget install --id Git.Git -e\nwinget install --id OpenJS.NodeJS.LTS -e\nwinget install --id Python.Python.3.12 -e\nwinget install --id Microsoft.VisualStudioCode -e\n# tutup & buka lagi PowerShell, lalu:\npython -m pip install pillow\ngit --version; node --version; python --version")}
    ${tips("macOS: `brew install git node python` · Linux: Node 22+ lewat nvm.")}` },
  { bab: "02", kicker: "siapkan diri", judul: "Atur Git", sub: "Nama & email muncul di setiap commit Anda.", isi: `
    ${kode("git config --global user.name \"Nama Anda\"\ngit config --global user.email \"email-anda@contoh.com\"\ngit config --global init.defaultBranch main")}
    ${kartu(langkah([["**Windows:** Git Credential Manager", "jendela login GitHub muncul saat push pertama — masuk sekali"], ["**Semua OS:** GitHub CLI", "`gh auth login` → GitHub.com → HTTPS → browser"]]), "masuk ke github")}
    ${awas("WORKFLOW", "Mengubah `.github/workflows/` butuh izin **workflow**: `gh auth refresh -s workflow`.")}` },
  { bab: "03", kicker: "ambil & jalankan", judul: "Clone repo", sub: "Repo tile harus bersebelahan dengan smart_guide.", isi: `
    ${gambar(G("pg-02-folder.png"))}
    ${kode("mkdir sawarna; cd sawarna\ngit clone https://github.com/digitaldesasawarna/sawarna-smart-guide.git smart_guide\n# hanya bila mengubah gambar peta (±19.000 file):\ngit clone https://github.com/digitaldesasawarna/sawarna-tiles.git\ngit clone …/sawarna-tiles-2.git\ngit clone …/sawarna-tiles-3.git")}
    ${kartu(cek([["`main` = satu-satunya cabang, sama dengan situs tayang"], ["Tag `arsip/*` = eksperimen lama", "jangan bekerja di atasnya"]]), "cabang & tag")}` },
  { bab: "03", kicker: "ambil & jalankan", judul: "Jalankan di laptop", sub: "Pemeriksa AMAN + peta terbuka = lingkungan siap.", isi: `
    ${gambar(G("pg-04-terminal.png"))}
    ${legendaNo([["Versi Node", "harus v22 atau lebih"], ["Clone selesai", "folder smart_guide terisi"], ["AMAN", "pemeriksa tidak menemukan masalah"], ["Server berjalan", "buka localhost:5173, biarkan terbuka"]])}
    ${tabel(["Alamat", "Fungsi"], [["`?peta=ciantir`", "langsung ke peta detail"], ["`?bahasa=en`", "bahasa Inggris"], ["`?tilelokal`", "tile hasil render lokal"]])}` },
  { bab: "03", kicker: "ambil & jalankan", judul: "Kenali isi proyek", sub: "Baca PRD & DESIGN dulu, lalu tahu letak berkas.", isi: `
    ${tabel(["Mau mengubah", "Buka"], [["Teks antarmuka ID & EN", "`js/i18n.js`"], ["Info 16 wisata & rute", "`js/rute.js` (+ Google Sheets)"], ["Titik & nomor darurat Ciantir", "`js/data.js`"], ["Tampilan", "`css/style.css`, `brand/tokens.css`"], ["Peta besar / detail", "`js/sawarna.js` / `js/app.js`"], ["Gambar peta", "skrip `tools/` → Technical Manual 7"]])}
    ${kartu(langkah(["README.md", "docs/PRD.md — apa & mengapa", "docs/DESIGN.md — bagaimana tampil", "Technical Manual Bab 1–2 & 10"]), "urutan membaca")}
    ${awas("JANGAN", "Menyunting tangan berkas *\"Dibuat oleh … Jangan disunting\"* — ubah skrip generatornya.")}` },
  { bab: "04", kicker: "kembangkan", judul: "Alur kerja harian", sub: "Kerjakan di cabang, uji, baru gabung ke main.", isi: `
    ${gambar(G("pg-03-alur-git.png"))}
    ${kode("git switch main; git pull\ngit switch -c perbaiki-teks-darurat\n# … ubah & uji di localhost:5173 (Ctrl+Shift+R) …\nnode tools/versi-aset.mjs\nnode tools/periksa.mjs          # harus AMAN\ngit add -A\ngit commit -m \"fix: nomor Balawista di panel Darurat\"\ngit push -u origin perbaiki-teks-darurat")}` },
  { bab: "04", kicker: "kembangkan", judul: "Periksa & commit", sub: "Dua perintah wajib, pesan commit yang jelas.", isi: `
    ${gambar(G("tm-04-periksa.png"), "keluaran asli · juga dijalankan GitHub Actions di setiap push")}
    ${tabel(["Awalan", "Untuk"], [["`feat:`", "fitur baru"], ["`fix:`", "perbaikan bug / data keliru"], ["`docs:`", "dokumen & manual"], ["`chore:`", "perawatan, versi aset"], ["`tools:`", "skrip di tools/"]])}
    ${awas("CEK", "Baca `git status` sebelum `git add -A` — tanpa berkas pribadi, data mentah, atau token.")}` },
  { bab: "04", kicker: "kembangkan", judul: "Pull Request", sub: "Ditinjau & diperiksa dulu, baru tayang.", isi: `
    ${gambar(G("pg-05-pull-request.png"))}
    ${legendaNo([["Compare & pull request", "muncul setelah push cabang"], ["Files changed", "pastikan tidak ada berkas nyasar"], ["Checks ✓", "✗? Details → perbaiki → push lagi"], ["Reviewers", "minta satu rekan meninjau"], ["Merge", "masuk main = tayang ±1–3 menit"]])}
    ${tips("Setelah merge: `git switch main` → `git pull`.")}` },
  { bab: "04", kicker: "kembangkan", judul: "Latihan pertama", sub: "Satu siklus penuh, aman, tanpa push.", isi: `
    ${kartu(langkah([["`git switch main` → `git pull`"], ["`git switch -c latihan-pertama`"], ["Ubah satu teks di bagian `id` di `js/i18n.js`"], ["Lihat di localhost:5173", "lalu `?bahasa=en` — teks Inggris tidak ikut berubah"], ["`versi-aset.mjs` → `periksa.mjs` → AMAN"], ["`git add -A` → `git commit -m \"chore: latihan\"`"], ["`git log --oneline -3`", "commit Anda paling atas"], ["`git switch main` → `git branch -D latihan-pertama`"]]))}
    ${penting("Lancar semua? **Anda siap mengerjakan tugas sungguhan.**")}` },
  { bab: "05", kicker: "kalau ada masalah", judul: "Gejala & tindakan", sub: "Masalah yang paling sering muncul di minggu pertama.", isi: `
    ${tabel(["Gejala", "Tindakan"], [["Push `rejected` / non-fast-forward", "`git pull --rebase` → push lagi"], ["`CONFLICT` saat merge/rebase", "pilih isi benar, hapus tanda `<<<`/`>>>`, `git add`, lanjutkan"], ["`403` / Permission denied", "undangan belum diterima / akun lain"], ["`detached HEAD`", "`git switch main`"], ["Perintah tidak dikenali", "tutup & buka lagi terminal"], ["WebSocket is not defined", "Node 22+"], ["No module named PIL", "`python -m pip install pillow`"], ["Perubahan tak terlihat", "Ctrl+Shift+R"], ["Actions ✗ merah", "Details → perbaiki baris ✗"]])}` },
  { bab: "05", kicker: "aturan", judul: "Wajib dijaga", sub: "Supaya peta tetap bisa dipercaya pengunjung.", isi: `
    ${kartu(cek(["Setiap teks **dua bahasa**, mobile-first", "Cek lingkup **PRD** sebelum menambah fitur", "Nomor usaha hanya **dengan izin pemilik**", "**Tanpa** sandi, token, kunci di repo", "Foto sendiri / berizin / CC + **kredit**; atribusi OpenStreetMap", "Sebelum main: versi-aset · periksa AMAN · cek-tile bila tile berubah"]), "aturan")}
    ${awas("JANGAN", "`git push --force` ke main. Batalkan rilis dengan `git revert <hash>`.")}` },
  { sampul: true, isi: `
    <div class="tangan-besar" style="margin-top:120px">selamat mengembangkan</div>
    <div class="kata-besar sedang">AYO<br>MULAI</div>
    <div class="baris-judul"><span class="blok-judul">Peta Sawarna</span></div>
    ${kartu(cek(["Undangan organisasi diterima, perangkat terpasang", "periksa.mjs → AMAN di laptop sendiri", "Peta terbuka di localhost:5173", "Latihan pertama selesai"]), "cek terakhir")}
    ${kartu(`<p style="font-size:27px;line-height:1.5">Versi lengkap & selalu terbaru:<br><code>docs/manual/PANDUAN-PENGEMBANG.md</code><br><code>docs/manual/TECHNICAL-MANUAL.md</code></p>`, "!rujukan")}
    ${logoBawah}` },
];

// ---------------------------------------------------------------- cetak
const BUKU = { user: ["User-Manual-Peta-Sawarna", "Peta Desa Wisata Sawarna · User Manual", USER], teknis: ["Technical-Manual-Peta-Sawarna", "Peta Desa Wisata Sawarna · Technical Manual", TEKNIS],
  pengembang: ["Panduan-Pengembang-Peta-Sawarna", "Peta Desa Wisata Sawarna · Panduan Pengembang", PENGEMBANG] };
const chrome = await bukaChrome();
const { page, jalankan, tutup } = await chrome.halaman();
const sementara = fs.mkdtempSync(path.join(AKAR, "docs/manual/.tmp-pdf-"));
try {
  for (const [kunci, [berkas, kaki, halaman]] of Object.entries(BUKU)) {
    if (pilih.length && !pilih.includes(kunci)) continue;
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${esc(kaki)}</title>
      <link rel="stylesheet" href="${A("vendor/font/plus-jakarta-sans.css")}"><style>${css(AKAR)}</style></head><body>${buku(kaki, halaman)}</body></html>`;
    const f = path.join(sementara, `${kunci}.html`);
    fs.writeFileSync(f, html);
    await page("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
    await page("Page.navigate", { url: pathToFileURL(f).href });
    await jalankan(`new Promise((r) => { const t = () => document.readyState === "complete" ? r() : setTimeout(t, 50); t(); })`);
    await jalankan(`Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]).then(() => 1)`);
    // skala otomatis: mulai 1,2× (atau h.zoom), diperkecil bertahap sampai isi muat di halamannya (min 0,9×)
    const skala = await jalankan(`[...document.querySelectorAll(".hal:not(.sampul) .isi")].map((e) => { let z = parseFloat(e.style.zoom) || 1;
      while (e.scrollHeight > e.clientHeight + 1 && z > 0.9) { z = Math.round((z - 0.02) * 100) / 100; e.style.zoom = z; } return z; }).join(" ")`);
    if (process.env.LOG_SKALA) console.log("  skala:", skala);
    // periksa isi yang meluap dari halamannya
    const luap = await jalankan(`[...document.querySelectorAll(".hal")].map((h, i) => { const isi = h.querySelector(".isi"); return isi.scrollHeight > isi.clientHeight + 2 ? (i + 1) + ":" + (isi.scrollHeight - isi.clientHeight) : null; }).filter(Boolean).join(" ")`);
    if (luap) console.warn(`  ⚠ ${kunci}: isi meluap di halaman ${luap} (px)`);
    const { data } = await page("Page.printToPDF", { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
    const keluar = path.join(AKAR, "docs/manual", `${berkas}.pdf`);
    fs.writeFileSync(keluar, Buffer.from(data, "base64"));
    console.log(`docs/manual/${berkas}.pdf  ${halaman.length} hal  ${(fs.statSync(keluar).size / 1024 / 1024).toFixed(1)} MB`);
    if (pratinjau) {
      const dir = path.join(AKAR, "docs/manual/.pratinjau"); fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; i < halaman.length; i++) {
        await jalankan(`document.querySelectorAll(".hal")[${i}].scrollIntoView(), 1`);
        const { data: png } = await page("Page.captureScreenshot", { format: "jpeg", quality: 75 });
        fs.writeFileSync(path.join(dir, `${kunci}-${String(i + 1).padStart(2, "0")}.jpg`), Buffer.from(png, "base64"));
      }
    }
  }
} finally { fs.rmSync(sementara, { recursive: true, force: true }); await tutup().catch(() => {}); chrome.tutup(); }
