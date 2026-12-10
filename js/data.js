/*
 * Data peta Pantai Ciantir.
 * Koordinat [lat, lng] (WGS84). Teks dwibahasa: kolom biasa = Indonesia, akhiran _en = Inggris.
 * Titik layanan memakai kolom yang sama dengan Google Sheets pokdarwis (docs/PRD.md §7):
 *   id, kategori, nama, nama_en, lat, lng, deskripsi, deskripsi_en, whatsapp, jam, foto, aktif
 * Titik bertanda survei: true berasal dari survei tim (Google Earth); contoh: true masih DATA CONTOH.
 * whatsapp: isi HANYA dengan izin pemilik, format 62xxxxxxxxxx.
 */
window.PETA = {
  config: {
    pusat: [-6.9850, 106.3087], // tengah antara dua kawasan (UMKM & Homestay)
    zoomAwal: 17,
    zoomMin: 15, // pulau utuh muat di layar HP
    zoomMaks: 20.5, // di atas 19 tile zoom 19 diperbesar (±2,8×) agar pin yang rapat bisa dipisahkan
    arahAwal: 225, // menghadap pantai (Barat Daya) — PRD F9
    visitSawarna: "https://visitsawarna.com",
    pesanWhatsApp: {
      id: "Halo, saya lihat {nama} dari Peta Desa Wisata Sawarna. ",
      en: "Hello, I found {nama} on the Sawarna Tourist Village map. ",
    },
  },

  // Peta ilustrasi: tile WebP hasil tools/gen-ilustrasi.mjs + tools/render-tiles.mjs.
  // Batas HARUS sama dengan data/geografi.json → batasGambar. Zoom 19 hanya ada di kawasan inti.
  ilustrasi: {
    tiles: (window.TILE_DASAR || "assets/tiles/") + "{arah}/{z}/{x}/{y}.webp?v=iso30", // awalan: js/tile-dasar.js // naikkan ?v= setiap tile dirender ulang (hindari cache lama) // satu set per arah pandang (0, 45, … 315)
    batas: [[-6.9960, 106.2960], [-6.9735, 106.3180]],
    marginInti: 0.0015,
  },

  // Label nama tempat di atas ilustrasi. tipe: laut | sungai | alam
  label: [
    { teks: "Pantai Ciantir", teks_en: "Ciantir Beach", lokasi: [-6.985272, 106.308475], tipe: "alam", zoomMin: 18, putar: 58 },
    { teks: "Sungai Cisawarna", teks_en: "Cisawarna River", lokasi: [-6.98064, 106.30797], tipe: "sungai", zoomMin: 17, putar: -2 },
  ],

  // Kategori titik: warna (diredam, DESIGN §2) + ikon garis (js/ikon.js)
  kategori: {
    kuliner:     { label: "Kuliner & UMKM",   label_en: "Food & shops",      ikon: "toko",     warna: "#C9822B" },
    penginapan:  { label: "Penginapan",       label_en: "Places to stay",    ikon: "rumah",    warna: "#4E9F6A" },
    sewa:        { label: "Sewa & Jasa",      label_en: "Rentals",           ikon: "selancar", warna: "#2A8FA5" },
    fasilitas:   { label: "Tiket & Parkir",   label_en: "Tickets & parking", ikon: "tiket",    warna: "#6E5AA8" },
    dasar:       { label: "Toilet",           label_en: "Toilets",           ikon: "toilet",   warna: "#6B7A8F" },
    ibadah:      { label: "Ibadah",           label_en: "Prayer",            ikon: "masjid",   warna: "#7A7F22" },
    keselamatan: { label: "Keselamatan",      label_en: "Safety",            ikon: "pelampung", warna: "#C94545" },
    spot:        { label: "Spot Wisata",      label_en: "Sights",            ikon: "kamera",   warna: "#BF5A8C" },
    info:        { label: "Informasi",        label_en: "Information",       ikon: "info",     warna: "#2F8F74" },
    akses:       { label: "Akses",            label_en: "Access",            ikon: "gerbang",  warna: "#3F6DA6" },
  },

  // Wilayah Ciantir yang ditampilkan sebagai "pulau di atas awan" (ditaksir dari gambar batas yang dikirim pengguna,
  // dicocokkan dengan koordinat Pintu 1, Pintu 2, dan Parkir), diperluas mengikuti alur Sungai Cisawarna sampai
  // muaranya agar sungai mengalir ke laut. Di luar poligon ini peta dikosongkan.
  pulau: [
    [-6.978493, 106.306979], [-6.978513, 106.307379], [-6.978533, 106.307399], [-6.978553, 106.307619],
    [-6.978692, 106.308099], [-6.978711, 106.308739], [-6.97891, 106.309079], [-6.979188, 106.309479],
    [-6.979366, 106.309879], [-6.979525, 106.310079], [-6.979664, 106.310379], [-6.980101, 106.310919],
    [-6.9802, 106.310979], [-6.980478, 106.310999], [-6.980498, 106.310979], [-6.980974, 106.310979],
    [-6.980994, 106.310959], [-6.981352, 106.310939], [-6.981689, 106.310859], [-6.982285, 106.310779],
    [-6.983238, 106.310519], [-6.983476, 106.310519], [-6.983893, 106.310339], [-6.984091, 106.310159],
    [-6.984409, 106.309939], [-6.984766, 106.309979], [-6.985421, 106.310159], [-6.985937, 106.310259],
    [-6.986195, 106.310279], [-6.986215, 106.310299], [-6.986295, 106.310279], [-6.986434, 106.310119],
    [-6.986454, 106.309919], [-6.986612, 106.309539], [-6.986672, 106.309279], [-6.986712, 106.308199],
    [-6.986632, 106.308039], [-6.986592, 106.307859], [-6.986434, 106.307419], [-6.986315, 106.307239],
    [-6.986156, 106.306719], [-6.985798, 106.306039], [-6.985441, 106.305539], [-6.985084, 106.305179],
    [-6.984468, 106.304699], [-6.983893, 106.304419], [-6.983416, 106.304259], [-6.982999, 106.304179],
    [-6.982741, 106.304059], [-6.982344, 106.303659], [-6.982225, 106.303439], [-6.982046, 106.303259],
    [-6.981808, 106.303119], [-6.98159, 106.303059], [-6.981332, 106.303059], [-6.981113, 106.303119],
    [-6.980836, 106.303279], [-6.980677, 106.303459], [-6.980577, 106.303659], [-6.980518, 106.303879],
    [-6.980538, 106.304239], [-6.980657, 106.304519], [-6.980716, 106.304579], [-6.980796, 106.304739],
    [-6.980796, 106.304819], [-6.980855, 106.304919], [-6.980855, 106.305419], [-6.980796, 106.305499],
    [-6.980796, 106.305539], [-6.980736, 106.305619], [-6.980657, 106.305819], [-6.980399, 106.306079],
    [-6.979962, 106.306279], [-6.979863, 106.306299], [-6.979228, 106.306299], [-6.979208, 106.306319],
    [-6.97889, 106.306319], [-6.97885, 106.306339], [-6.978692, 106.306479], [-6.978632, 106.306579],
  ],

  // Batas kawasan inti
  batas: [
    [-6.97896, 106.30762], [-6.97961, 106.31097], [-6.98966, 106.31070],
    [-6.99026, 106.30616], [-6.98270, 106.30231], [-6.98111, 106.30795],
  ],

  // Kawasan: tampil sebagai satu marker saat peta jauh; titik di dalam poligonnya muncul saat zoom dekat
  zona: [
    {
      id: "zona-umkm",
      nama: "Kawasan UMKM Pantai", nama_en: "Beach market",
      warna: "#F8C111", warnaIkon: "#3A2C00", ikon: "toko", // kuning terang: ikon gelap agar terbaca (kontras 8,2:1)
      label: [-6.985575, 106.3086], // titik marker kawasan dari Google Maps (dikirim pengguna, 27 Nov 2026)
      deskripsi: "Deretan warung, kuliner laut, sewa papan selancar, dan fasilitas bilas di sepanjang Pantai Ciantir.",
      deskripsi_en: "Food stalls, seafood, surfboard rentals and showers along Ciantir Beach.",
      koordinat: [
        [-6.98224, 106.30494], [-6.98197, 106.30577], [-6.98304, 106.30693],
        [-6.98395, 106.30775], [-6.98441, 106.30858], [-6.98458, 106.30905],
        [-6.98559, 106.30960], [-6.98666, 106.30953], [-6.98827, 106.31008],
        [-6.98961, 106.31063], [-6.98974, 106.30981], [-6.98800, 106.30899],
        [-6.98666, 106.30816], [-6.98545, 106.30734], [-6.98411, 106.30638],
        [-6.98297, 106.30542],
      ],
    },
    {
      id: "zona-homestay",
      nama: "Kawasan Homestay", nama_en: "Homestay area",
      warna: "#21A58E", ikon: "rumah",
      label: [-6.98235, 106.3088],
      tautan: "visitSawarna", // penginapan hasil survei punya pin sendiri; homestay lain lewat visitsawarna.com
      deskripsi: "Rumah warga yang menyediakan penginapan, 5–10 menit jalan kaki ke pantai.",
      deskripsi_en: "Village homes offering stays, a 5–10 minute walk from the beach.",
      // batas mengikuti area yang ditandai pengguna di peta (1 Des 2026)
      koordinat: [
        [-6.984269, 106.309980], [-6.980610, 106.310883], [-6.980595, 106.310697], [-6.980458, 106.310538],
        [-6.980479, 106.310347], [-6.980431, 106.310278], [-6.980489, 106.310102], [-6.980726, 106.309768],
        [-6.981264, 106.309120], [-6.981876, 106.308504], [-6.982007, 106.308403], [-6.982545, 106.308222],
        [-6.982687, 106.308259], [-6.982988, 106.308562], [-6.983947, 106.309019], [-6.984121, 106.309194],
        [-6.984290, 106.309683],
      ],
    },
  ],

  // Jalur ke Pantai Ciantir, koordinat dari Google Maps (dikirim pengguna, 27 Nov 2026).
  // jalur  : dari Pintu Masuk Ciantir 1 (khusus motor) lewat jembatan biru.
  // jalur2 : dari Pintu Masuk Ciantir 2 (mobil & motor), lalu belok kanan menyatu dengan jalur 1 di dekat pantai.
  jalur: {
    nama: "Jalur dari Pintu Masuk Ciantir 1", nama_en: "Route from Ciantir Entrance 1",
    koordinat: [
      [-6.979919, 106.310192], [-6.980014, 106.310217], [-6.980147, 106.310253], [-6.980308, 106.310283],
      [-6.980647, 106.310325], [-6.980781, 106.310267], [-6.980928, 106.310247], [-6.981058, 106.310256],
      [-6.981089, 106.310203], [-6.981128, 106.310014], [-6.981244, 106.309961], [-6.981333, 106.309767],
      [-6.981417, 106.309767], [-6.981492, 106.309786], [-6.981575, 106.309747], [-6.981675, 106.309778],
      [-6.981822, 106.309831], [-6.981956, 106.309858], [-6.982067, 106.309892], [-6.982158, 106.30985],
      [-6.982242, 106.309789], [-6.982317, 106.309786], [-6.982467, 106.309783], [-6.982494, 106.309594],
      [-6.982731, 106.309589], [-6.983281, 106.309575], [-6.983367, 106.309572], [-6.983728, 106.309547],
      [-6.983939, 106.309364], [-6.984333, 106.309331], [-6.984522, 106.309231], [-6.985236, 106.308811],
    ],
  },
  jalur2: {
    nama: "Jalur dari Pintu Masuk Ciantir 2", nama_en: "Route from Ciantir Entrance 2",
    koordinat: [
      [-6.978961, 106.306647], [-6.979311, 106.306611], [-6.980589, 106.306683], [-6.9809, 106.306725],
      [-6.981189, 106.306778], [-6.981489, 106.306844], [-6.981933, 106.306994], [-6.982156, 106.307203],
      [-6.982492, 106.307528], [-6.982711, 106.307656], [-6.983006, 106.307919], [-6.983303, 106.308194],
      [-6.98375, 106.308628], [-6.983986, 106.308783], [-6.984242, 106.308964], [-6.984486, 106.309228],
      [-6.984522, 106.309231], [-6.985236, 106.308811],
    ],
  },
  // Jembatan biru (rangka busur) menurut OpenStreetMap; dilalui jalur 1
  jembatan: [[-6.980036, 106.310231], [-6.980329, 106.310302]],

  // Info keselamatan statis (PRD F4). Nomor lokal bertanda contoh: true = belum ada (tampil "Nomor menyusul").
  keselamatan: {
    bendera: [
      { warna: "#2E8B57", nama: "Hijau", nama_en: "Green", arti: "Laut relatif tenang. Tetap berenang di area yang diawasi.", arti_en: "Calm water. Still swim only where lifeguards watch." },
      { warna: "#E0B21B", nama: "Kuning", nama_en: "Yellow", arti: "Hati-hati, ombak atau arus sedang. Jangan berenang terlalu jauh.", arti_en: "Take care, moderate waves or currents. Stay close to shore." },
      { warna: "#C94545", nama: "Merah", nama_en: "Red", arti: "Berbahaya. Dilarang berenang.", arti_en: "Dangerous. No swimming." },
    ],
    arusBalik: "Arus balik (rip current) sering muncul di sela ombak. Jika terseret, jangan melawan arus: berenanglah sejajar pantai, lalu kembali ke darat.",
    arusBalik_en: "Rip currents often form between breaking waves. If caught, don't fight it: swim parallel to the shore, then back to land.",
    // titik kumpul & jalur evakuasi contoh dihapus (2 Des 2026): ikuti papan jalur evakuasi hasil survei
    evakuasi: {
      teks: "Saat peringatan tsunami atau gempa kuat, segera menjauh dari pantai menuju dataran tinggi dengan mengikuti papan jalur evakuasi.",
      teks_en: "After a tsunami warning or strong earthquake, leave the beach at once for higher ground, following the evacuation route signs.",
    },
    nomor: [
      { nama: "Panggilan darurat", nama_en: "Emergency", nomor: "112" },
      { nama: "Basarnas (SAR laut)", nama_en: "Search & rescue (Basarnas)", nomor: "115" },
      { nama: "Ambulans", nama_en: "Ambulance", nomor: "119" },
      { nama: "Polisi", nama_en: "Police", nomor: "110" },
      { nama: "Pemadam kebakaran", nama_en: "Fire brigade", nomor: "113" },
      { nama: "Pos Balawista Ciantir", nama_en: "Ciantir lifeguard post", nomor: "+62 877-7279-4909" }, // dari pengguna, 10 Des 2026
      { nama: "Puskesmas terdekat", nama_en: "Nearest clinic", nomor: "", contoh: true },
    ],
  },

  // Titik layanan. Bagian <survei> = koordinat asli dari proyek Google Earth tim KKN; sisanya masih data contoh.
  titik: [
    // <survei> dibuat tools/titik-survei.py dari data/survei-earth.json (usaha) + data/survei-earth-v2.kml (fasilitas, 3 Des 2026)
    { id: "warung", kategori: "kuliner", nama: "Warung", nama_en: "Warung", lat: -6.983786, lng: 106.309563, survei: true, kecil: true, aktif: true },
    { id: "toko-baju", kategori: "kuliner", nama: "Toko Baju", nama_en: "Toko Baju", lat: -6.983839, lng: 106.309516, survei: true, kecil: true, aktif: true },
    { id: "warung-bu-yuli", kategori: "kuliner", nama: "Warung Bu Yuli", nama_en: "Warung Bu Yuli", lat: -6.983825, lng: 106.309413, survei: true, kecil: true, aktif: true },
    { id: "toko-nur-alam", kategori: "kuliner", nama: "Toko Nur Alam", nama_en: "Toko Nur Alam", lat: -6.984393, lng: 106.309253, survei: true, kecil: true, aktif: true },
    { id: "toko-baju-2", kategori: "kuliner", nama: "Toko Baju", nama_en: "Toko Baju", lat: -6.984242, lng: 106.309421, survei: true, kecil: true, aktif: true },
    { id: "toko-jual-asin-jambal", kategori: "kuliner", nama: "Toko Jual Asin Jambal", nama_en: "Toko Jual Asin Jambal", lat: -6.984304, lng: 106.309294, survei: true, kecil: true, aktif: true },
    { id: "bensin-eceran", kategori: "kuliner", nama: "Bensin Eceran", nama_en: "Bensin Eceran", lat: -6.984473, lng: 106.309371, survei: true, kecil: true, aktif: true },
    { id: "warung-makan-sangkuriang-ma-ue", kategori: "kuliner", nama: "Warung Makan Sangkuriang Ma UE", nama_en: "Warung Makan Sangkuriang Ma UE", lat: -6.984608, lng: 106.30931, survei: true, kecil: true, aktif: true },
    { id: "warung-bakso", kategori: "kuliner", nama: "Warung Bakso", nama_en: "Warung Bakso", lat: -6.984523, lng: 106.309221, survei: true, kecil: true, aktif: true },
    { id: "tempat-pembuatan-tatto", kategori: "sewa", nama: "Tempat Pembuatan Tatto", nama_en: "Tempat Pembuatan Tatto", lat: -6.984977, lng: 106.309171, survei: true, kecil: true, aktif: true },
    { id: "warung-bakaran-seafood", kategori: "kuliner", nama: "Warung Bakaran Seafood", nama_en: "Warung Bakaran Seafood", lat: -6.985292, lng: 106.308861, survei: true, kecil: true, aktif: true },
    { id: "warung-mainan", kategori: "kuliner", nama: "Warung Mainan", nama_en: "Warung Mainan", lat: -6.984816, lng: 106.309217, survei: true, kecil: true, aktif: true },
    { id: "poskespan", kategori: "keselamatan", nama: "Poskespan (Pos Kesehatan Pantai)", nama_en: "Beach health post", lat: -6.984792, lng: 106.308671, survei: true, ikon: "kesehatan", aktif: true },
    { id: "masjid", kategori: "ibadah", nama: "Masjid Nurul Barokah", nama_en: "Nurul Barokah Mosque", lat: -6.984607, lng: 106.308768, survei: true, aktif: true },
    { id: "balai-warga", kategori: "info", nama: "Balai Warga", nama_en: "Community hall", lat: -6.98505, lng: 106.308753, survei: true, aktif: true },
    { id: "warung-2", kategori: "kuliner", nama: "Warung", nama_en: "Warung", lat: -6.985244, lng: 106.308913, survei: true, perluCek: true, kecil: true, aktif: true },
    { id: "toilet-umum", kategori: "dasar", nama: "Toilet Umum", nama_en: "Public toilet", lat: -6.985216, lng: 106.30894, survei: true, aktif: true },
    { id: "bakso-azqila-az-travel", kategori: "kuliner", nama: "Bakso Azqila & Az Travel", nama_en: "Bakso Azqila & Az Travel", lat: -6.985192, lng: 106.308965, survei: true, kecil: true, aktif: true },
    { id: "baso-barokah", kategori: "kuliner", nama: "Baso Barokah", nama_en: "Baso Barokah", lat: -6.985149, lng: 106.309009, survei: true, kecil: true, aktif: true },
    { id: "warung-golosir-ibu-tati-dan-eceran", kategori: "kuliner", nama: "Warung Golosir Ibu Tati dan Eceran", nama_en: "Warung Golosir Ibu Tati dan Eceran", lat: -6.985099, lng: 106.309051, survei: true, kecil: true, aktif: true },
    { id: "warung-kang-yanto-hokky", kategori: "kuliner", nama: "Warung Kang Yanto Hokky", nama_en: "Warung Kang Yanto Hokky", lat: -6.985543, lng: 106.308624, survei: true, kecil: true, aktif: true },
    { id: "toilet", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.985433, lng: 106.308624, survei: true, aktif: true },
    { id: "toko-baju-3", kategori: "kuliner", nama: "Toko Baju", nama_en: "Toko Baju", lat: -6.985469, lng: 106.308603, survei: true, kecil: true, aktif: true },
    { id: "warung-pak-ade", kategori: "kuliner", nama: "Warung Pak Ade", nama_en: "Warung Pak Ade", lat: -6.9855, lng: 106.308563, survei: true, kecil: true, aktif: true },
    { id: "bim-bim-warung", kategori: "kuliner", nama: "Bim Bim Warung", nama_en: "Bim Bim Warung", lat: -6.985579, lng: 106.308674, survei: true, kecil: true, aktif: true },
    { id: "warung-pati-bungsu", kategori: "kuliner", nama: "Warung Pati Bungsu", nama_en: "Warung Pati Bungsu", lat: -6.985647, lng: 106.308741, survei: true, kecil: true, aktif: true },
    { id: "warung-perindu", kategori: "kuliner", nama: "Warung Perindu", nama_en: "Warung Perindu", lat: -6.9857, lng: 106.308781, survei: true, kecil: true, aktif: true },
    { id: "warung-ibu-een", kategori: "kuliner", nama: "Warung Ibu Een", nama_en: "Warung Ibu Een", lat: -6.985788, lng: 106.308857, survei: true, kecil: true, aktif: true },
    { id: "warung-kakak-rika", kategori: "kuliner", nama: "Warung Kakak Rika", nama_en: "Warung Kakak Rika", lat: -6.985869, lng: 106.308953, survei: true, kecil: true, aktif: true },
    { id: "warung-noni-uju", kategori: "kuliner", nama: "Warung Noni Uju", nama_en: "Warung Noni Uju", lat: -6.985985, lng: 106.309036, survei: true, kecil: true, aktif: true },
    { id: "mie-ayam-baso-teh-yeyen", kategori: "kuliner", nama: "Mie Ayam Baso Teh Yeyen", nama_en: "Mie Ayam Baso Teh Yeyen", lat: -6.986065, lng: 106.309045, survei: true, kecil: true, aktif: true },
    { id: "pos-balawista", kategori: "keselamatan", nama: "Pos Penjaga Pantai", nama_en: "Lifeguard post", lat: -6.985794, lng: 106.308637, survei: true, aktif: true },
    { id: "samudra-seafood", kategori: "kuliner", nama: "Samudra Seafood", nama_en: "Samudra Seafood", lat: -6.985442, lng: 106.308514, survei: true, kecil: true, aktif: true },
    { id: "toilet-2", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.985422, lng: 106.308548, survei: true, aktif: true },
    { id: "warung-sawung-raya", kategori: "kuliner", nama: "Warung Sawung Raya", nama_en: "Warung Sawung Raya", lat: -6.985411, lng: 106.308479, survei: true, kecil: true, aktif: true },
    { id: "kedai-ciantir", kategori: "kuliner", nama: "Kedai Ciantir", nama_en: "Kedai Ciantir", lat: -6.985262, lng: 106.308354, survei: true, kecil: true, aktif: true },
    { id: "warung-mama-amel", kategori: "kuliner", nama: "Warung Mama Amel", nama_en: "Warung Mama Amel", lat: -6.985221, lng: 106.308308, survei: true, kecil: true, aktif: true },
    { id: "warung-pasir-putih", kategori: "kuliner", nama: "Warung Pasir Putih", nama_en: "Warung Pasir Putih", lat: -6.985125, lng: 106.308218, survei: true, kecil: true, aktif: true },
    { id: "toilet-3", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.985189, lng: 106.308343, survei: true, aktif: true },
    { id: "toilet-4", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.985076, lng: 106.308271, survei: true, aktif: true },
    { id: "warung-ibu-ria", kategori: "kuliner", nama: "Warung Ibu Ria", nama_en: "Warung Ibu Ria", lat: -6.985082, lng: 106.308176, survei: true, kecil: true, aktif: true },
    { id: "warung-dan-lesehan-si-madu", kategori: "kuliner", nama: "Warung dan Lesehan Si Madu", nama_en: "Warung dan Lesehan Si Madu", lat: -6.98502, lng: 106.308136, survei: true, kecil: true, aktif: true },
    { id: "toilet-5", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.985028, lng: 106.308182, survei: true, aktif: true },
    { id: "warung-dan-penginapan-si-madu-ovik", kategori: "penginapan", nama: "Warung dan Penginapan Si Madu Ovik", nama_en: "Warung dan Penginapan Si Madu Ovik", lat: -6.984982, lng: 106.308072, survei: true, kecil: true, aktif: true },
    { id: "toilet-6", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.984947, lng: 106.308076, survei: true, aktif: true },
    { id: "warung-satria", kategori: "kuliner", nama: "Warung Satria", nama_en: "Warung Satria", lat: -6.984922, lng: 106.308029, survei: true, kecil: true, aktif: true },
    { id: "toilet-umum-2", kategori: "dasar", nama: "Toilet Umum", nama_en: "Public toilet", lat: -6.98476, lng: 106.307953, survei: true, aktif: true },
    { id: "penginapan-lesehan-ibu-lilis", kategori: "penginapan", nama: "Penginapan Lesehan Ibu Lilis", nama_en: "Penginapan Lesehan Ibu Lilis", lat: -6.984794, lng: 106.307904, survei: true, kecil: true, aktif: true },
    { id: "warung-mama-sani", kategori: "kuliner", nama: "Warung Mama Sani", nama_en: "Warung Mama Sani", lat: -6.984753, lng: 106.307871, survei: true, kecil: true, aktif: true },
    { id: "toilet-7", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.984737, lng: 106.307854, survei: true, aktif: true },
    { id: "warung-mama-ainun", kategori: "kuliner", nama: "Warung Mama Ainun", nama_en: "Warung Mama Ainun", lat: -6.984707, lng: 106.307832, survei: true, kecil: true, aktif: true },
    { id: "warung-mama-afin", kategori: "kuliner", nama: "Warung Mama Afin", nama_en: "Warung Mama Afin", lat: -6.984646, lng: 106.307775, survei: true, kecil: true, aktif: true },
    { id: "toilet-8", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.984609, lng: 106.30783, survei: true, aktif: true },
    { id: "warung-mama-salim", kategori: "kuliner", nama: "Warung Mama Salim", nama_en: "Warung Mama Salim", lat: -6.984575, lng: 106.307722, survei: true, kecil: true, aktif: true },
    { id: "warung-mama-nara", kategori: "kuliner", nama: "Warung Mama Nara", nama_en: "Warung Mama Nara", lat: -6.984535, lng: 106.307682, survei: true, kecil: true, aktif: true },
    { id: "toilet-9", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.984505, lng: 106.307722, survei: true, aktif: true },
    { id: "warung-mama-yayah", kategori: "kuliner", nama: "Warung Mama Yayah", nama_en: "Warung Mama Yayah", lat: -6.984498, lng: 106.307648, survei: true, kecil: true, aktif: true },
    { id: "warung-mama-salira", kategori: "kuliner", nama: "Warung Mama Salira", nama_en: "Warung Mama Salira", lat: -6.984618, lng: 106.307746, survei: true, kecil: true, aktif: true },
    { id: "warung-pasput-mama-maura", kategori: "kuliner", nama: "Warung Pasput Mama Maura", nama_en: "Warung Pasput Mama Maura", lat: -6.984464, lng: 106.307616, survei: true, kecil: true, aktif: true },
    { id: "warung-teh-susan", kategori: "kuliner", nama: "Warung Teh Susan", nama_en: "Warung Teh Susan", lat: -6.984426, lng: 106.307579, survei: true, kecil: true, aktif: true },
    { id: "warung-mama-lovi", kategori: "kuliner", nama: "Warung Mama Lovi", nama_en: "Warung Mama Lovi", lat: -6.984382, lng: 106.307543, survei: true, kecil: true, aktif: true },
    { id: "pecel-lele-dan-ayam-bu-leni", kategori: "kuliner", nama: "Pecel Lele dan Ayam Bu Leni", nama_en: "Pecel Lele dan Ayam Bu Leni", lat: -6.984356, lng: 106.307516, survei: true, kecil: true, aktif: true },
    { id: "toilet-10", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.984302, lng: 106.307571, survei: true, aktif: true },
    { id: "seblak-ruhai", kategori: "kuliner", nama: "Seblak Ruhai", nama_en: "Seblak Ruhai", lat: -6.98432, lng: 106.307483, survei: true, kecil: true, aktif: true },
    { id: "warung-mama-dhearafka", kategori: "kuliner", nama: "Warung Mama DheaRafka", nama_en: "Warung Mama DheaRafka", lat: -6.984289, lng: 106.307455, survei: true, kecil: true, aktif: true },
    { id: "warung-kopi", kategori: "kuliner", nama: "Warung Kopi", nama_en: "Warung Kopi", lat: -6.984213, lng: 106.307397, survei: true, perluCek: true, kecil: true, aktif: true },
    { id: "warung-oren-mama-dini", kategori: "kuliner", nama: "Warung Oren Mama Dini", nama_en: "Warung Oren Mama Dini", lat: -6.984079, lng: 106.307265, survei: true, kecil: true, aktif: true },
    { id: "warung-teh-eron", kategori: "kuliner", nama: "Warung Teh Eron", nama_en: "Warung Teh Eron", lat: -6.98399, lng: 106.307148, survei: true, kecil: true, aktif: true },
    { id: "warung-ibu-yuana", kategori: "kuliner", nama: "Warung Ibu Yuana", nama_en: "Warung Ibu Yuana", lat: -6.983962, lng: 106.307117, survei: true, kecil: true, aktif: true },
    { id: "toilet-11", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.984589, lng: 106.307779, survei: true, aktif: true },
    { id: "toilet-12", kategori: "dasar", nama: "Toilet", nama_en: "Toilet", lat: -6.984489, lng: 106.307683, survei: true, aktif: true },
    { id: "parkir-mobil-2", kategori: "fasilitas", nama: "Parkir Mobil 2", nama_en: "Car park 2", lat: -6.980528, lng: 106.306566, survei: true, deskripsi: "Parkir mobil Rp25.000/malam (roda empat medium Rp50.000, bus Rp100.000), sebelum jembatan gantung; ±8 menit jalan kaki ke Pantai Ciantir, ±24 menit ke Tanjung Layar. Jumat, Sabtu, dan Minggu mobil tidak boleh melewati jembatan gantung: parkir di Parkir Mobil 1 & 2. Hari lain mobil boleh masuk dan parkir di depan warung, lapang, atau homestay sesuai arahan pengelola atau warga. Parkir motor Rp5.000.", deskripsi_en: "Car parking IDR 25,000/night (medium four-wheeler IDR 50,000, bus IDR 100,000), before the suspension bridge; about 8 minutes on foot to Ciantir Beach, 24 minutes to Tanjung Layar. On Fridays, Saturdays and Sundays cars may not cross the suspension bridge: park at Car parks 1 & 2. On other days cars may enter and park in front of the stalls, on the field or at a homestay as directed by the managers or residents. Motorbike parking IDR 5,000.", aktif: true },
    { id: "parkir-wisata", kategori: "fasilitas", nama: "Parkir Mobil 1", nama_en: "Car park 1", lat: -6.980367, lng: 106.306832, survei: true, deskripsi: "Parkir mobil Rp25.000/malam (roda empat medium Rp50.000, bus Rp100.000), sebelum jembatan gantung; ±8 menit jalan kaki ke Pantai Ciantir, ±24 menit ke Tanjung Layar. Jumat, Sabtu, dan Minggu mobil tidak boleh melewati jembatan gantung: parkir di Parkir Mobil 1 & 2. Hari lain mobil boleh masuk dan parkir di depan warung, lapang, atau homestay sesuai arahan pengelola atau warga. Parkir motor Rp5.000.", deskripsi_en: "Car parking IDR 25,000/night (medium four-wheeler IDR 50,000, bus IDR 100,000), before the suspension bridge; about 8 minutes on foot to Ciantir Beach, 24 minutes to Tanjung Layar. On Fridays, Saturdays and Sundays cars may not cross the suspension bridge: park at Car parks 1 & 2. On other days cars may enter and park in front of the stalls, on the field or at a homestay as directed by the managers or residents. Motorbike parking IDR 5,000.", aktif: true },
    { id: "pintu-masuk-2", kategori: "akses", nama: "Pintu Masuk Ciantir 2", nama_en: "Ciantir Entrance 2", lat: -6.978961, lng: 106.306656, survei: true, deskripsi: "Satu-satunya jalan masuk mobil (motor juga bisa). Tiket masuk Rp10.000/orang (Ciantir & Tanjung Layar; sama untuk wisatawan lokal & mancanegara), camping ground Rp35.000/tenda. Parkir per kendaraan: motor Rp5.000; mobil Rp25.000/malam; roda empat medium Rp50.000/malam; bus Rp100.000/malam. Jumat, Sabtu, dan Minggu mobil tidak boleh melewati jembatan gantung: parkir di Parkir Mobil 1 & 2. Hari lain mobil boleh masuk dan parkir di depan warung, lapang, atau homestay sesuai arahan pengelola atau warga.", deskripsi_en: "The only entrance for cars (motorbikes too). Entrance ticket IDR 10,000/person (Ciantir & Tanjung Layar; same for local and international visitors), camping ground IDR 35,000/tent. Parking per vehicle: motorbike IDR 5,000; car IDR 25,000/night; medium four-wheeler IDR 50,000/night; bus IDR 100,000/night. On Fridays, Saturdays and Sundays cars may not cross the suspension bridge: park at Car parks 1 & 2. On other days cars may enter and park in front of the stalls, on the field or at a homestay as directed by the managers or residents.", aktif: true },
    { id: "warkop-kencana", kategori: "kuliner", nama: "Warkop Kencana", nama_en: "Warkop Kencana", lat: -6.978953, lng: 106.306588, survei: true, kecil: true, aktif: true },
    { id: "loket-tiket-pintu-masuk-2", kategori: "fasilitas", nama: "Loket Tiket Pintu Masuk 2", nama_en: "Entrance 2 ticket booth", lat: -6.980631, lng: 106.306671, survei: true, deskripsi: "Tiket masuk Pantai Ciantir & Tanjung Layar Rp10.000/orang (lokal & mancanegara sama); camping ground Rp35.000/tenda. Parkir per kendaraan: motor Rp5.000; mobil Rp25.000/malam; roda empat medium Rp50.000/malam; bus Rp100.000/malam.", deskripsi_en: "Ciantir Beach & Tanjung Layar entrance ticket IDR 10,000/person (same for local and international visitors); camping ground IDR 35,000/tent. Parking per vehicle: motorbike IDR 5,000; car IDR 25,000/night; medium four-wheeler IDR 50,000/night; bus IDR 100,000/night.", aktif: true },
    { id: "papan-jalur-evakuasi", kategori: "keselamatan", nama: "Papan Jalur Evakuasi", nama_en: "Evacuation route sign", lat: -6.981699, lng: 106.306988, survei: true, aktif: true },
    { id: "warung-sawarna-indah", kategori: "kuliner", nama: "Warung Sawarna Indah", nama_en: "Warung Sawarna Indah", lat: -6.980516, lng: 106.306843, survei: true, kecil: true, aktif: true },
    { id: "jasa-vermak", kategori: "sewa", nama: "Jasa Vermak", nama_en: "Jasa Vermak", lat: -6.981919, lng: 106.307098, survei: true, kecil: true, aktif: true },
    { id: "homestay-sawarna-hokky-2", kategori: "penginapan", nama: "Homestay Sawarna Hokky 2", nama_en: "Homestay Sawarna Hokky 2", lat: -6.984169, lng: 106.30912, survei: true, kecil: true, aktif: true },
    { id: "warung-3", kategori: "kuliner", nama: "Warung", nama_en: "Warung", lat: -6.984035, lng: 106.308895, survei: true, kecil: true, aktif: true },
    { id: "villa-satria", kategori: "penginapan", nama: "Villa Satria", nama_en: "Villa Satria", lat: -6.983883, lng: 106.308895, survei: true, kecil: true, aktif: true },
    { id: "penginapan-tegar", kategori: "penginapan", nama: "Penginapan Tegar", nama_en: "Penginapan Tegar", lat: -6.98389, lng: 106.308653, survei: true, kecil: true, aktif: true },
    { id: "warung-4", kategori: "kuliner", nama: "Warung", nama_en: "Warung", lat: -6.983815, lng: 106.30868, survei: true, kecil: true, aktif: true },
    { id: "toko-baju-maharani", kategori: "kuliner", nama: "Toko Baju Maharani", nama_en: "Toko Baju Maharani", lat: -6.984225, lng: 106.309403, survei: true, kecil: true, aktif: true },
    { id: "toko", kategori: "kuliner", nama: "Toko", nama_en: "Toko", lat: -6.98456, lng: 106.309382, survei: true, perluCek: true, kecil: true, aktif: true },
    { id: "warung-makan-anjani", kategori: "kuliner", nama: "Warung Makan Anjani", nama_en: "Warung Makan Anjani", lat: -6.984697, lng: 106.309459, survei: true, kecil: true, aktif: true },
    { id: "toko-baju-4", kategori: "kuliner", nama: "Toko Baju", nama_en: "Toko Baju", lat: -6.984802, lng: 106.309544, survei: true, kecil: true, aktif: true },
    { id: "warung-srikandi-dan-penginapan", kategori: "penginapan", nama: "Warung Srikandi dan Penginapan", nama_en: "Warung Srikandi dan Penginapan", lat: -6.984839, lng: 106.309491, survei: true, kecil: true, aktif: true },
    { id: "warung-5", kategori: "kuliner", nama: "Warung", nama_en: "Warung", lat: -6.985031, lng: 106.309551, survei: true, kecil: true, aktif: true },
    { id: "warung-dan-bensin", kategori: "kuliner", nama: "Warung dan Bensin", nama_en: "Warung dan Bensin", lat: -6.985067, lng: 106.309569, survei: true, kecil: true, aktif: true },
    { id: "warung-nasi-uduk-ibu-yenih", kategori: "kuliner", nama: "Warung Nasi Uduk Ibu Yenih", nama_en: "Warung Nasi Uduk Ibu Yenih", lat: -6.985173, lng: 106.309589, survei: true, kecil: true, aktif: true },
    { id: "kayla-home", kategori: "penginapan", nama: "Kayla Home", nama_en: "Kayla Home", lat: -6.985272, lng: 106.309602, survei: true, kecil: true, aktif: true },
    { id: "villa-azmia", kategori: "penginapan", nama: "Villa Azmia", nama_en: "Villa Azmia", lat: -6.985372, lng: 106.309628, survei: true, kecil: true, aktif: true },
    { id: "warung-6", kategori: "kuliner", nama: "Warung", nama_en: "Warung", lat: -6.985519, lng: 106.309643, survei: true, perluCek: true, kecil: true, aktif: true },
    { id: "warung-mamah-gibran", kategori: "kuliner", nama: "Warung Mamah Gibran", nama_en: "Warung Mamah Gibran", lat: -6.986196, lng: 106.309903, survei: true, kecil: true, aktif: true },
    { id: "warung-pak-iyus", kategori: "kuliner", nama: "Warung Pak Iyus", nama_en: "Warung Pak Iyus", lat: -6.986659, lng: 106.309318, survei: true, kecil: true, aktif: true },
    { id: "dekorasi-97", kategori: "dekorasi", jenis: "ayunan", lat: -6.986681, lng: 106.308903, survei: true, aktif: false },
    { id: "papan-imbauan-keselamatan", kategori: "keselamatan", nama: "Papan Imbauan Keselamatan", nama_en: "Safety notice board", lat: -6.986681, lng: 106.308907, survei: true, aktif: true },
    { id: "dekorasi-99", kategori: "dekorasi", jenis: "gazebo", lat: -6.986623, lng: 106.308923, survei: true, aktif: false },
    { id: "karang-bung-love", kategori: "spot", nama: "Karang Bung Love", nama_en: "Bung Love rock", lat: -6.986611, lng: 106.308904, survei: true, aktif: true },
    { id: "warung-makan", kategori: "kuliner", nama: "Warung Makan", nama_en: "Warung Makan", lat: -6.98662, lng: 106.308954, survei: true, kecil: true, aktif: true },
    { id: "warung-asep-cheffe", kategori: "kuliner", nama: "Warung Asep Cheffe", nama_en: "Warung Asep Cheffe", lat: -6.98654, lng: 106.309033, survei: true, kecil: true, aktif: true },
    { id: "warung-pasir-putih-2", kategori: "kuliner", nama: "Warung Pasir Putih", nama_en: "Warung Pasir Putih", lat: -6.986451, lng: 106.308968, survei: true, kecil: true, aktif: true },
    { id: "dekorasi-104", kategori: "dekorasi", jenis: "gazebo", lat: -6.986445, lng: 106.308942, survei: true, aktif: false },
    { id: "warung-kopi-2", kategori: "kuliner", nama: "Warung Kopi", nama_en: "Warung Kopi", lat: -6.9863, lng: 106.30894, survei: true, kecil: true, aktif: true },
    { id: "dekorasi-106", kategori: "dekorasi", jenis: "gazebo", lat: -6.986315, lng: 106.308905, survei: true, aktif: false },
    { id: "warung-7", kategori: "kuliner", nama: "Warung", nama_en: "Warung", lat: -6.986246, lng: 106.308861, survei: true, kecil: true, aktif: true },
    { id: "papan-imbauan-keselamatan-2", kategori: "keselamatan", nama: "Papan Imbauan Keselamatan", nama_en: "Safety notice board", lat: -6.984505, lng: 106.309375, survei: true, aktif: true },
    { id: "homestay-sawarna-d-senctaury", kategori: "penginapan", nama: "Homestay Sawarna D'Senctaury", nama_en: "Homestay Sawarna D'Senctaury", lat: -6.9814556, lng: 106.3098928, survei: true, kecil: true, aktif: true },
    { id: "d-rimba-homestay", kategori: "penginapan", nama: "D'rimba Homestay", nama_en: "D'rimba Homestay", lat: -6.9814007, lng: 106.3099997, survei: true, kecil: true, aktif: true },
    { id: "penginapan-2-putri-sawarna", kategori: "penginapan", nama: "Penginapan 2 Putri Sawarna", nama_en: "Penginapan 2 Putri Sawarna", lat: -6.981198, lng: 106.309761, survei: true, kecil: true, aktif: true },
    { id: "opik-homestay-sawarna", kategori: "penginapan", nama: "Opik Homestay Sawarna", nama_en: "Opik Homestay Sawarna", lat: -6.981613, lng: 106.310088, survei: true, kecil: true, aktif: true },
    { id: "andrew-homestay-sawarna", kategori: "penginapan", nama: "Andrew Homestay Sawarna", nama_en: "Andrew Homestay Sawarna", lat: -6.9800238, lng: 106.3100962, survei: true, kecil: true, aktif: true },
    { id: "penginapan-cantika", kategori: "penginapan", nama: "Penginapan Cantika", nama_en: "Penginapan Cantika", lat: -6.9827299, lng: 106.3082991, survei: true, kecil: true, aktif: true },
    { id: "homestay-penginapan-sawarna-indah", kategori: "penginapan", nama: "Homestay & Penginapan Sawarna Indah", nama_en: "Homestay & Penginapan Sawarna Indah", lat: -6.982405, lng: 106.3071452, survei: true, kecil: true, aktif: true },
    { id: "andra-homestay", kategori: "penginapan", nama: "Andra Homestay", nama_en: "Andra Homestay", lat: -6.9806652, lng: 106.3104795, survei: true, kecil: true, aktif: true },
    { id: "sawarna-batu-dua-homestay", kategori: "penginapan", nama: "Sawarna Batu Dua Homestay", nama_en: "Sawarna Batu Dua Homestay", lat: -6.9815672, lng: 106.3092695, survei: true, kecil: true, aktif: true },
    { id: "saung-akinini-sawarna", kategori: "penginapan", nama: "Saung Akinini Sawarna", nama_en: "Saung Akinini Sawarna", lat: -6.978982, lng: 106.3071593, survei: true, kecil: true, aktif: true },
    { id: "penginapan-villa-berkah-izzul", kategori: "penginapan", nama: "Penginapan Villa Berkah Izzul", nama_en: "Penginapan Villa Berkah Izzul", lat: -6.9787909, lng: 106.3067202, survei: true, kecil: true, aktif: true },
    { id: "bintang-sawarna-1-by-arba", kategori: "penginapan", nama: "Bintang Sawarna 1 By ARBA", nama_en: "Bintang Sawarna 1 By ARBA", lat: -6.9818766, lng: 106.3060747, survei: true, kecil: true, aktif: true },
    { id: "restu-home-stay", kategori: "penginapan", nama: "Restu Home Stay", nama_en: "Restu Home Stay", lat: -6.982604, lng: 106.3096386, survei: true, kecil: true, aktif: true },
    { id: "sawarna-penginapan-mega-aura", kategori: "penginapan", nama: "Sawarna Penginapan Mega Aura", nama_en: "Sawarna Penginapan Mega Aura", lat: -6.9822062, lng: 106.3097911, survei: true, kecil: true, aktif: true },
    { id: "villa-buk-elsa", kategori: "penginapan", nama: "Villa Buk Elsa", nama_en: "Villa Buk Elsa", lat: -6.9812832, lng: 106.3087538, survei: true, kecil: true, aktif: true },
    { id: "anugrah", kategori: "penginapan", nama: "Anugrah", nama_en: "Anugrah", lat: -6.981668, lng: 106.308151, survei: true, kecil: true, aktif: true },
    { id: "villa-mulan-sawarna", kategori: "penginapan", nama: "Villa Mulan Sawarna", nama_en: "Villa Mulan Sawarna", lat: -6.9825717, lng: 106.3090468, survei: true, kecil: true, aktif: true },
    { id: "aliya-homestay", kategori: "penginapan", nama: "Aliya Homestay", nama_en: "Aliya Homestay", lat: -6.9831215, lng: 106.3100838, survei: true, kecil: true, aktif: true },
    { id: "penginapan-amira", kategori: "penginapan", nama: "Penginapan Amira", nama_en: "Penginapan Amira", lat: -6.983456, lng: 106.3097906, survei: true, kecil: true, aktif: true },
    { id: "rindu-alam-sawarna", kategori: "penginapan", nama: "Rindu Alam Sawarna", nama_en: "Rindu Alam Sawarna", lat: -6.9817538, lng: 106.3100925, survei: true, kecil: true, aktif: true },
    { id: "penginapan-virgi-sawarna", kategori: "penginapan", nama: "Penginapan Virgi Sawarna", nama_en: "Penginapan Virgi Sawarna", lat: -6.9820347, lng: 106.3101789, survei: true, kecil: true, aktif: true },
    { id: "homestay-aldista", kategori: "penginapan", nama: "Homestay Aldista", nama_en: "Homestay Aldista", lat: -6.9821821, lng: 106.3099433, survei: true, kecil: true, aktif: true },
    { id: "vila-sawarna-the-view", kategori: "penginapan", nama: "Vila Sawarna The View", nama_en: "Vila Sawarna The View", lat: -6.9825071, lng: 106.3101049, survei: true, kecil: true, aktif: true },
    { id: "homestay-widi-sawarna", kategori: "penginapan", nama: "Homestay Widi Sawarna", nama_en: "Homestay Widi Sawarna", lat: -6.983244, lng: 106.3096436, survei: true, kecil: true, aktif: true },
    { id: "warung-dan-penginapan-asoy-geboy", kategori: "penginapan", nama: "Warung dan Penginapan Asoy Geboy", nama_en: "Warung dan Penginapan Asoy Geboy", lat: -6.9825528, lng: 106.3059362, survei: true, kecil: true, aktif: true },
    { id: "pantai-sawarna-penginapan-asoy-geboy", kategori: "penginapan", nama: "Pantai Sawarna Penginapan Asoy Geboy", nama_en: "Pantai Sawarna Penginapan Asoy Geboy", lat: -6.9809273, lng: 106.3067286, survei: true, kecil: true, aktif: true },
    { id: "andrew-batara", kategori: "penginapan", nama: "Andrew Batara", nama_en: "Andrew Batara", lat: -6.9824636, lng: 106.3095707, survei: true, kecil: true, aktif: true },
    { id: "batara-2-sawarna", kategori: "penginapan", nama: "Batara 2 Sawarna", nama_en: "Batara 2 Sawarna", lat: -6.9834364, lng: 106.3093895, survei: true, kecil: true, aktif: true },
    { id: "pondok-bella", kategori: "penginapan", nama: "Pondok Bella", nama_en: "Pondok Bella", lat: -6.9826772, lng: 106.3095348, survei: true, kecil: true, aktif: true },
    // </survei>
    // Koordinat pintu masuk dari Google Maps (dikirim pengguna, 27 Nov 2026). Loket tiket berada di titik Pintu 1.
    { id: "pintu-masuk", kategori: "akses", nama: "Pintu Masuk Ciantir 1 & Loket Tiket", nama_en: "Ciantir Entrance 1 & ticket booth", lat: -6.979842, lng: 106.310189, jam: "24 jam",
      deskripsi: "Di samping Indomaret, khusus motor (jembatan gantung). Tiket masuk Rp10.000/orang dibayar di loket di sini. Ke pantai ±4 menit naik motor atau ±10 menit jalan kaki. Parkir motor Rp5.000/kendaraan; camping ground Rp35.000/tenda.", deskripsi_en: "Next to Indomaret, motorbikes only (suspension bridge). Pay the IDR 10,000/person entrance ticket at the booth here (same for local and international visitors). About 4 minutes by motorbike or 10 minutes on foot to the beach. Motorbike parking IDR 5,000/vehicle; camping ground IDR 35,000/tent.", contoh: true, aktif: true },
    // ATM di Indomaret Sawarna (tim KKN, 5 Des 2026; koordinat Indomaret dari Google Maps): satu-satunya ATM dekat pantai
    { id: "atm-indomaret", kategori: "fasilitas", ikon: "atm", nama: "ATM (Indomaret Sawarna)", nama_en: "ATM (Indomaret Sawarna)", lat: -6.97994, lng: 106.31031,
      deskripsi: "ATM di dalam Indomaret, di samping Pintu Masuk Ciantir 1. Tiket, parkir, warung, dan penginapan umumnya dibayar tunai.",
      deskripsi_en: "ATM inside Indomaret, next to Ciantir Entrance 1. Tickets, parking, stalls and guesthouses are usually paid in cash.", aktif: true },
    // Koordinat TIC dari Google Maps (dikirim pengguna, 27 Nov 2026)
    { id: "tic", kategori: "info", nama: "Gedung TIC (Tourists International Center)", nama_en: "TIC building (Tourists International Center)", lat: -6.984636, lng: 106.309047,
      deskripsi: "Pusat informasi wisata: tanya rute, keselamatan, dan layanan di Pantai Ciantir.", deskripsi_en: "Visitor information centre: ask about routes, safety and services at Ciantir Beach.", aktif: true },
    { id: "spot-sunset", kategori: "spot", nama: "Spot Matahari Terbenam", nama_en: "Sunset spot", lat: -6.9844878, lng: 106.3068282, jam: "17.15–18.00", // titik "Pantai Sawarna" di Google Maps
      deskripsi: "Pasir landai menghadap barat, tempat terbaik melihat senja.", deskripsi_en: "Wide west-facing sand, the best place to watch the sunset.", aktif: true },
  ],

  // Kode titik QR (?dari=...) → id titik tempat QR dipasang
  qr: { gerbang: "pintu-masuk", loket: "pintu-masuk", gerbang2: "pintu-masuk-2", umkm: "samudra-seafood", balawista: "pos-balawista" },
};
