# Lisensi & Kredit — Peta Desa Wisata Sawarna

Proyek ini berisi beberapa jenis karya dengan lisensi berbeda. Ringkasnya:

| Bagian | Lisensi | Keterangan |
|---|---|---|
| **Kode program** (`index.html`, `css/`, `js/`, `tools/`) | [MIT](LICENSE) | Boleh dipakai, diubah, dan dibagikan, asal mencantumkan pemberitahuan hak cipta. |
| **Ilustrasi peta, tile, peta unduhan (JPG), dan teks info wisata** | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.id) | Cantumkan: "© Tim KKN UBHARA 2026 Desa Sawarna · data © kontributor OpenStreetMap". |
| **Data peta dasar** (garis pantai, jalan, sungai, bangunan) | [ODbL](https://opendatacommons.org/licenses/odbl/) © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright) | Atribusi OpenStreetMap wajib tetap tampil di peta & JPG. |
| **Foto wisata & foto titik** | Lisensi per foto — lihat [Kredit foto](#kredit-foto) | Foto milik pemotretnya; jangan diubah lisensinya tanpa izin pemilik. |
| **Logo** Desa Wisata Sawarna, lambang Kabupaten Lebak, Universitas Bhayangkara, KKN | Hak milik masing-masing | Tidak termasuk lisensi terbuka di atas; pakai hanya untuk proyek ini. |
| **Leaflet 1.9.4** (`vendor/leaflet-1.9.4/`) | [BSD 2-Clause](vendor/leaflet-1.9.4/LICENSE) | © Volodymyr Agafonkin & kontributor Leaflet. |
| **Plus Jakarta Sans** (`vendor/font/`) | [SIL Open Font License 1.1](vendor/font/OFL.txt) | © The Plus Jakarta Sans Project Authors. |

## Aturan memakai foto dari internet

1. **CC BY / CC BY-SA bukan label yang bisa kita tempelkan sendiri.** Lisensi itu diberikan oleh **pemilik foto**. Foto internet hanya boleh dipakai bila pemiliknya sudah memberi lisensi terbuka (mis. di Wikimedia Commons atau Flickr berlisensi CC) **atau** memberi izin langsung.
2. Foto berlisensi CC wajib diberi **kredit**: nama pemotret, lisensi, dan tautan sumber. Di peta, kredit tampil di pojok foto (kolom `kredit` di `js/rute.js`) dan di baris kredit JPG peta kawasan.
3. Foto **CC BY-SA** yang dipotong/diubah tetap berlisensi **CC BY-SA** (berbagi serupa), bukan CC BY.
4. Foto dari Google, Instagram, blog, atau situs berita **tanpa lisensi CC** tidak boleh dipakai tanpa izin pemiliknya.
5. Cara termudah dan paling aman: **memotret sendiri** (tim/Pokdarwis) lalu menyatakan lisensinya CC BY 4.0 di tabel di bawah.

## Kredit foto

Foto yang dipasang pengelola lewat Google Drive (kolom **Foto (tautan Drive)** di Sheet "Info Wisata Sawarna") memakai kolom **Foto oleh** sebagai kredit yang tampil di peta. Pastikan pemotret mengizinkan fotonya dipakai.

Foto wisata ada di `assets/foto/wisata/` (960×480 px). Lengkapi kolom yang masih kosong sebelum serah terima.

| Foto | Pemotret / sumber | Lisensi | Catatan |
|---|---|---|---|
| `surfing-spot.webp` | Pesona Sawarna — [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Surfing_Sawarna,_2017.jpg) (asal: [Flickr](https://www.flickr.com/photos/pesonasawarna/33760466441)) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | Dipotong ke 2:1; versi potongan juga CC BY-SA 2.0 |
| `karang-bokor.webp` | _(nama pemotret — dikirim tim KKN, 8 Des 2026)_ | _(isi: mis. CC BY 4.0 dengan izin pemotret)_ | |
| `karang-taraje.webp` | _(nama pemotret — dikirim tim KKN, 9 Des 2026)_ | _(isi)_ | |
| `kantor-desa.webp` | _(nama pemotret — dikirim tim KKN, 9 Des 2026)_ | _(isi)_ | |
| `tanjung-beruk.webp` | _(sumber belum tercatat)_ | _(isi)_ | Foto lama Karang Bokor |
| `ciantir.webp` | _(sumber belum tercatat)_ | _(isi)_ | Ditambahkan 4 Des 2026 |
| `tanjung-layar.webp` | _(sumber belum tercatat)_ | _(isi)_ | Ditambahkan 4 Des 2026 |
| `karang-beureum.webp` | _(sumber belum tercatat)_ | _(isi)_ | Ditambahkan 4 Des 2026 |
| `goa-langir.webp` | _(sumber belum tercatat)_ | _(isi)_ | Ditambahkan 4 Des 2026 |
| `legon-pari.webp` | _(sumber belum tercatat)_ | _(isi)_ | Ditambahkan 4 Des 2026 |
| Foto titik `assets/foto/titik/` | Survei lapangan tim KKN 2026 | _(isi, mis. CC BY 4.0)_ | Warung, homestay, fasilitas |

**Belum ada foto** (kartu memakai ikon ilustrasi; tidak ditemukan foto berlisensi terbuka di Wikimedia Commons/Openverse per 10 Des 2026): Pantai Pulo Manuk, Goa Sarah, Goa Seribu Candi, Puncak Bukit Cariang, Pantai Muara, Karang Bodas, Bukit Senyum, Bukit Pasir Tangkil, Goa Lalay. Cara menambah: potret sendiri → `assets/foto/wisata/<id>.webp` → hapus `foto: false` di `js/rute.js` → isi tabel ini (Technical Manual 4.3).
