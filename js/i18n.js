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
      keselamatan: "Darurat: info keselamatan & nomor penting", darurat: "Darurat",
      kompas: "Arah pandang peta",
      lokasi: "Lokasi saya",
      jumlahTempat: "{n} tempat",
      perbesar: "Perbesar",
      perkecil: "Perkecil",
      tutup: "Tutup",
      menuHp: "Arah pandang & lainnya", tampilanAwal: "Tampilan awal",
      unduhSawarna: "Unduh peta Desa Sawarna (JPG)", unduhCiantir: "Unduh peta Pantai Ciantir (JPG)", unduhTanjungLayar: "Unduh peta Tanjung Layar (JPG)", unduhLegonPari: "Unduh peta Pantai Legon Pari (JPG)", unduhGoaLangir: "Unduh peta Pantai Goa Langir (JPG)", unduhKarangBokor: "Unduh peta Pantai Karang Bokor (JPG)",
      fotoOleh: "Foto:", unduhJudul: "Simpan peta untuk tanpa sinyal", unduhJpg: "Unduh JPG", nanti: "Nanti",
      unduhTeksSawarna: "Sinyal di tempat wisata sering hilang. Simpan peta ini (JPG, ±4 MB) di HP sekarang, selagi masih ada sinyal.",
      unduhTeksCiantir: "Sinyal di tempat wisata sering hilang. Simpan peta ini (JPG, ±4 MB) di HP sekarang, selagi masih ada sinyal.",
      unduhTeksPilih: "Sinyal di tempat wisata sering hilang. Simpan peta di HP sekarang, selagi masih ada sinyal (JPG, ±3–4 MB).",
      unduhIlustrasi: "Peta ilustrasi 3D (16 wisata)", unduhKawasan: "Peta kawasan 2D + rute", unduhPilih: "Pilih peta Desa Sawarna untuk diunduh",
      caraKeSawarna: "Cara ke Sawarna",
      judulBesar: "Desa Wisata Sawarna",
      judulTab: "Peta Desa Wisata Sawarna",
      lihatPetaDetail: "Lihat warung, toilet & parkir", caraKeSini: "Cara ke sini dari kota Anda",
      infoBayar: "Bayar tunai. Tarif sama untuk wisatawan lokal & mancanegara. ATM: Indomaret Sawarna (dekat Pintu Masuk Ciantir 1).",
      dwJudul: "Pilih tempat wisata", dwJudulDekat: "Terdekat dari Anda", dwGarisLurus: "Diurutkan dari yang terdekat. Jarak garis lurus, bukan jarak jalan.", dwTerdekat: "Terdekat", dwUrutBawaan: "Urutan awal", dwSembunyikan: "Sembunyikan", dwTampilkan: "Tampilkan tempat wisata",
      kembaliSawarna: "Kembali ke peta Sawarna",
      ruteTujuan: "Tujuan wisata",
      ruteAsal: "Berangkat dari",
      rutePribadi: "Mobil / motor pribadi",
      ruteUmum: "Angkutan umum", ruteTipsAsing: "Tips untuk wisatawan mancanegara",
      ruteOpsi: "Pilihan {n}",
      ruteSumberWeb: "Sumber",
      ruteLokal: "Di Sawarna: ke {x}",
      rtAkses: "Akses", rtParkir: "Parkir", rtTiket: "Tiket masuk", rtWaktu: "Waktu terbaik", rtKeamanan: "Keamanan", rtSinyal: "Sinyal HP",
      infoWifi: "Sinyal internet di tempat wisata sering lemah. Beberapa warung di sekitar menyediakan voucher WiFi; tanyakan ke penjaga warung.",
      infoWifiSingkat: "Beberapa warung di sekitar menyediakan voucher WiFi.",
      ruteGmaps: "Petunjuk arah dari lokasi Anda",
      ruteGmapsKet: "Membuka Google Maps",
      rutePeringatan: "Hal penting di perjalanan",
      ruteSumber: "Waktu & ongkos perkiraan dari keterangan warga, pengalaman pengunjung, dan sumber daring yang dicantumkan, diperbarui {x}. Periksa ulang sebelum berangkat.",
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
      keselamatan: "Emergency: safety info & numbers", darurat: "Emergency",
      kompas: "Map orientation",
      lokasi: "My location",
      jumlahTempat: "{n} places",
      perbesar: "Zoom in",
      perkecil: "Zoom out",
      tutup: "Close",
      menuHp: "View direction & more", tampilanAwal: "Reset view",
      unduhSawarna: "Download the Sawarna village map (JPG)", unduhCiantir: "Download the Ciantir Beach map (JPG)", unduhTanjungLayar: "Download the Tanjung Layar map (JPG)", unduhLegonPari: "Download the Legon Pari Beach map (JPG)", unduhGoaLangir: "Download the Goa Langir Beach map (JPG)", unduhKarangBokor: "Download the Karang Bokor Beach map (JPG)",
      fotoOleh: "Photo:", unduhJudul: "Save the map for offline use", unduhJpg: "Download JPG", nanti: "Later",
      unduhTeksSawarna: "Signal at the attractions often drops. Save this map (JPG, about 4 MB) to your phone now, while you still have signal.",
      unduhTeksCiantir: "Signal at the attractions often drops. Save this map (JPG, about 4 MB) to your phone now, while you still have signal.",
      unduhTeksPilih: "Signal at the attractions often drops. Save a map to your phone now, while you still have signal (JPG, about 3–4 MB).",
      unduhIlustrasi: "3D illustrated map (16 attractions)", unduhKawasan: "2D area map + routes", unduhPilih: "Choose a Sawarna village map to download",
      caraKeSawarna: "Getting to Sawarna",
      judulBesar: "Sawarna Tourist Village",
      judulTab: "Sawarna Tourist Village Map",
      lihatPetaDetail: "See food stalls, toilets & parking", caraKeSini: "How to get here from your city",
      infoBayar: "Pay in cash. Same prices for local and international visitors. ATM: Indomaret Sawarna (near Ciantir Entrance 1).",
      dwJudul: "Choose a place to visit", dwJudulDekat: "Nearest to you", dwGarisLurus: "Sorted nearest first. Straight-line distance, not road distance.", dwTerdekat: "Nearest", dwUrutBawaan: "Default order", dwSembunyikan: "Hide", dwTampilkan: "Show places to visit",
      kembaliSawarna: "Back to the Sawarna map",
      ruteTujuan: "Destination",
      ruteAsal: "Travelling from",
      rutePribadi: "Private car / motorbike",
      ruteUmum: "Public transport", ruteTipsAsing: "Tips for international visitors",
      ruteOpsi: "Option {n}",
      ruteSumberWeb: "Sources",
      ruteLokal: "In Sawarna: to {x}",
      rtAkses: "Access", rtParkir: "Parking", rtTiket: "Entrance ticket", rtWaktu: "Best time", rtKeamanan: "Safety", rtSinyal: "Phone signal",
      infoWifi: "Mobile internet at the attractions is often weak. Some nearby food stalls (warung) sell Wi-Fi vouchers; ask the stall keeper.",
      infoWifiSingkat: "Some nearby food stalls (warung) sell Wi-Fi vouchers.",
      ruteGmaps: "Directions from your location",
      ruteGmapsKet: "Opens Google Maps",
      rutePeringatan: "Good to know on the way",
      ruteSumber: "Times & fares are estimates from local residents, visitors' experience and the online sources listed, updated {x}. Check again before you travel.",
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
  // ?bahasa=id|en (mis. untuk iframe di situs lain, docs/EMBED.md) mengalahkan pilihan tersimpan & bahasa browser
  const bahasaUrl = new URLSearchParams(location.search).get("bahasa");
  if (bahasaUrl === "id" || bahasaUrl === "en") { bahasa = bahasaUrl; try { localStorage.setItem("sw-bahasa", bahasa); } catch {} } // tetap saat pindah peta

  const pendengar = [];
  // judul tab & label peta mengikuti bahasa (pengguna, 9 Des 2026: "Peta Desa Wisata Sawarna", bukan lagi "Peta Pantai Ciantir")
  const pasangJudul = () => { document.title = TEKS[bahasa].judulTab; const m = document.getElementById("map"); if (m) m.setAttribute("aria-label", TEKS[bahasa].judulTab); };
  window.I18N = {
    get bahasa() { return bahasa; },
    set(b) {
      if (b === bahasa || !TEKS[b]) return;
      bahasa = b;
      try { localStorage.setItem("sw-bahasa", b); } catch {}
      document.documentElement.lang = b;
      pasangJudul();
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
  pasangJudul();
  document.addEventListener("DOMContentLoaded", pasangJudul);
})();
