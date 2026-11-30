/*
 * Teks antarmuka dwibahasa (Indonesia / English).
 * Bahasa awal mengikuti bahasa HP; pilihan pengguna disimpan di perangkat.
 */
(function () {
  const TEKS = {
    id: {
      judul: "Pantai Ciantir",
      bahasa: "Bahasa",
      semua: "Semua",
      filter: "Saring tempat",
      arah: "Petunjuk Arah",
      whatsapp: "WhatsApp",
      waContoh: "Nomor WhatsApp diisi setelah survei lapangan",
      buka: "Buka",
      dataContoh: "Data contoh",
      keselamatan: "Info keselamatan",
      kompas: "Arah pandang peta",
      kompasDatar: "Utara di atas. Kembali ke tampilan awal",
      lokasi: "Lokasi saya",
      jumlahTempat: "{n} tempat",
      perbesar: "Perbesar",
      perkecil: "Perkecil",
      tutup: "Tutup",
      caraKeSawarna: "Cara ke Sawarna",
      judulBesar: "Desa Wisata Sawarna",
      lihatPetaDetail: "Lihat peta detail",
      kembaliSawarna: "Kembali ke peta Sawarna",
      ruteTujuan: "Tujuan wisata",
      ruteAsal: "Berangkat dari",
      rutePribadi: "Mobil / motor pribadi",
      ruteUmum: "Angkutan umum",
      ruteOpsi: "Pilihan {n}",
      ruteLokal: "Di Sawarna: ke {x}",
      rtAkses: "Akses", rtParkir: "Parkir", rtTiket: "Tiket masuk", rtWaktu: "Waktu terbaik", rtKeamanan: "Keamanan", rtSinyal: "Sinyal HP",
      ruteGmaps: "Petunjuk arah dari lokasi Anda",
      ruteGmapsKet: "Membuka Google Maps",
      rutePeringatan: "Hal penting di perjalanan",
      ruteSumber: "Waktu & ongkos perkiraan dari keterangan warga, diperbarui {x}. Periksa ulang sebelum berangkat.",
      arahPandang: "Arah pandang",
      menghadap: "Menghadap {x}",
      arahNama: ["Utara", "Timur Laut", "Timur", "Tenggara", "Selatan", "Barat Daya", "Barat", "Barat Laut"],
      arahSingkat: ["U", "TL", "T", "TG", "S", "BD", "B", "BL"],
      putarKiri: "Putar 45° ke kiri",
      putarKanan: "Putar 45° ke kanan",
      tipsArah: "Pilih arah pandang dan sudut kamera untuk melihat kawasan dari sisi lain. Ketuk dua kali tombol kompas untuk kembali ke tampilan awal.",
      sudutKamera: "Sudut kamera",
      miringNama: { rendah: "Rendah", sedang: "Sedang", tinggi: "Tinggi" },
      lokasiCari: "Mencari lokasi Anda…",
      lokasiLuar: "Anda berada di luar kawasan Pantai Ciantir",
      lokasiGagal: "Lokasi tidak terbaca. Aktifkan GPS dan izinkan akses lokasi.",
      andaDiSini: "Anda di sini",
      zonaUmkm: "Tampilkan UMKM di zona ini",
      zonaHomestay: "Lihat homestay di VisitSawarna",
      menampilkan: "Menampilkan {x}",
      offline: "Offline",
      offlinePesan: "Sinyal surut? Peta tetap bisa dipakai.",
      onlinePesan: "Tersambung kembali",
      keselamatanJudul: "Keselamatan di pantai",
      benderaJudul: "Arti bendera pantai",
      arusJudul: "Arus balik",
      evakuasiJudul: "Evakuasi tsunami",
      tunjukkan: "Tunjukkan jalur di peta",
      evakuasiTampil: "Jalur evakuasi ditampilkan. Ikuti ke titik kumpul.",
      titikKumpul: "Titik kumpul",
      nomorJudul: "Nomor darurat",
      telepon: "Telepon {x}",
      nomorMenyusul: "Nomor menyusul",
      koordinat: "Ambil koordinat (survei)",
      koordinatAktif: "Ketuk peta untuk menyalin koordinat",
      koordinatMati: "Mode koordinat mati",
      koordinatDisalin: "Koordinat disalin",
      memuat: "Memuat peta",
    },
    en: {
      judul: "Ciantir Beach",
      bahasa: "Language",
      semua: "All",
      filter: "Filter places",
      arah: "Directions",
      whatsapp: "WhatsApp",
      waContoh: "WhatsApp number will be added after the field survey",
      buka: "Open",
      dataContoh: "Sample data",
      keselamatan: "Safety info",
      kompas: "Map orientation",
      kompasDatar: "North is up. Back to the start view",
      lokasi: "My location",
      jumlahTempat: "{n} places",
      perbesar: "Zoom in",
      perkecil: "Zoom out",
      tutup: "Close",
      caraKeSawarna: "Getting to Sawarna",
      judulBesar: "Sawarna Tourist Village",
      lihatPetaDetail: "Open detailed map",
      kembaliSawarna: "Back to the Sawarna map",
      ruteTujuan: "Destination",
      ruteAsal: "Travelling from",
      rutePribadi: "Private car / motorbike",
      ruteUmum: "Public transport",
      ruteOpsi: "Option {n}",
      ruteLokal: "In Sawarna: to {x}",
      rtAkses: "Access", rtParkir: "Parking", rtTiket: "Entrance ticket", rtWaktu: "Best time", rtKeamanan: "Safety", rtSinyal: "Phone signal",
      ruteGmaps: "Directions from your location",
      ruteGmapsKet: "Opens Google Maps",
      rutePeringatan: "Good to know on the way",
      ruteSumber: "Times & fares are estimates from local residents, updated {x}. Check again before you travel.",
      arahPandang: "View direction",
      menghadap: "Facing {x}",
      arahNama: ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"],
      arahSingkat: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
      putarKiri: "Rotate 45° left",
      putarKanan: "Rotate 45° right",
      tipsArah: "Pick a view direction and camera angle to see the area from another side. Double-tap the compass to reset the view.",
      sudutKamera: "Camera angle",
      miringNama: { rendah: "Low", sedang: "Medium", tinggi: "High" },
      lokasiCari: "Finding your location…",
      lokasiLuar: "You're outside the Ciantir Beach area",
      lokasiGagal: "Can't read your location. Turn on GPS and allow location access.",
      andaDiSini: "You are here",
      zonaUmkm: "Show shops in this area",
      zonaHomestay: "Browse homestays on VisitSawarna",
      menampilkan: "Showing {x}",
      offline: "Offline",
      offlinePesan: "Lost signal? The map still works.",
      onlinePesan: "Back online",
      keselamatanJudul: "Beach safety",
      benderaJudul: "Beach flags",
      arusJudul: "Rip currents",
      evakuasiJudul: "Tsunami evacuation",
      tunjukkan: "Show route on map",
      evakuasiTampil: "Evacuation route shown. Follow it to the assembly point.",
      titikKumpul: "Assembly point",
      nomorJudul: "Emergency numbers",
      telepon: "Call {x}",
      nomorMenyusul: "Number coming soon",
      koordinat: "Pick coordinates (survey)",
      koordinatAktif: "Tap the map to copy coordinates",
      koordinatMati: "Coordinate mode off",
      koordinatDisalin: "Coordinates copied",
      memuat: "Loading map",
    },
  };

  let bahasa = "id";
  try { bahasa = localStorage.getItem("sw-bahasa") || ""; } catch {}
  if (bahasa !== "id" && bahasa !== "en") bahasa = (navigator.language || "id").toLowerCase().startsWith("id") ? "id" : "en";

  const pendengar = [];
  window.I18N = {
    get bahasa() { return bahasa; },
    set(b) {
      if (b === bahasa || !TEKS[b]) return;
      bahasa = b;
      try { localStorage.setItem("sw-bahasa", b); } catch {}
      document.documentElement.lang = b;
      pendengar.forEach((f) => f(b));
    },
    onChange(f) { pendengar.push(f); },
    // teks antarmuka
    t(kunci, vars) {
      let s = TEKS[bahasa][kunci] ?? TEKS.id[kunci] ?? kunci;
      if (vars && typeof s === "string") for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
      return s;
    },
    // teks dari data: kolom biasa (ID) atau kolom _en
    d(obj, kolom) {
      if (!obj) return "";
      return (bahasa === "en" && obj[kolom + "_en"]) || obj[kolom] || "";
    },
  };
  document.documentElement.lang = bahasa;
})();
