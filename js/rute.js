/*
 * "Cara ke Sawarna" — panduan rute dari kota asal ke tiap tempat wisata.
 * Sumber: keterangan warga setempat (survei KKN, November 2026) & pengalaman pengunjung (ojek Bayah, DAMRI/Terminal Mandala, 9 Des 2026);
 * info dari internet dicantumkan di kolom `sumber` tiap opsi angkutan umum (tampil sebagai tautan "Sumber"). Waktu & ongkos adalah PERKIRAAN;
 * periksa ulang sebelum rilis dan perbarui kolom `diperbarui`.
 * Teks dwibahasa: kolom biasa = Indonesia, akhiran _en = Inggris.
 * Deskripsi wisata: draf, perlu diperiksa tim/pokdarwis. Koordinat wisata: OpenStreetMap kecuali ditandai; `null` = belum ada → Google Maps mencari nama tempat.
 */
window.RUTE = {
  diperbarui: "2026-12-09",

  // ---------------------------------------------------------------- kota asal → Desa Sawarna
  asal: [
    {
      id: "jakarta", nama: "Jakarta", nama_en: "Jakarta",
      catatan: "Dari Bekasi atau Tangerang, ikuti rute tol yang sama menuju Tol Serang–Rangkasbitung.",
      catatan_en: "From Bekasi or Tangerang, take the same toll route towards the Serang–Rangkasbitung toll road.",
      pribadi: {
        rute: "Tol Serang–Rangkasbitung, keluar di Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna. Jalan aspal mulus dan relatif stabil.",
        rute_en: "Serang–Rangkasbitung toll road, exit at Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna. Smooth, fairly stable asphalt.",
        waktu: "±5 jam · akhir pekan/libur panjang 6–7 jam", waktu_en: "About 5 hours · 6–7 hours on weekends/long holidays",
      },
      umum: [
        {
          judul: "KRL + DAMRI (paling nyaman)", judul_en: "Commuter train + DAMRI (most comfortable)",
          sumber: [{ label: "detik — jadwal KRL lintas Rangkasbitung", url: "https://news.detik.com/berita/d-8256988/ada-tambahan-jadwal-krl-lintas-rangkasbitung-mulai-besok-cek-infonya" }, { label: "Kontan — DAMRI Rangkasbitung–Sawarna (2024)", url: "https://industri.kontan.co.id/news/damri-layani-rute-ujung-kulon-pantai-sawarna-dari-rangkasbitung-cek-tarifnya" }, { label: "Kontan — layanan DAMRI ke Sawarna (2025)", url: "https://industri.kontan.co.id/news/hari-buruh-damri-luncurkan-layanan-mudah-ke-pantai-sarwana-dengan-tarif-terjangkau" }],
          langkah: [
            ["KRL ke Stasiun Rangkasbitung.", "Commuter train (KRL) to Rangkasbitung Station."],
            ["Bus/Elf DAMRI rute Rangkasbitung–Malingping–Bayah–Sawarna, naik langsung di luar Stasiun Rangkasbitung (bus melintas) · berangkat 07.30 & 11.30 · ±3–4 jam · Rp60.000–70.000. Bila tertinggal: ke Terminal Mandala Rangkasbitung, lalu cari bus DAMRI arah Sawarna.", "DAMRI bus/minibus on the Rangkasbitung–Malingping–Bayah–Sawarna route, boarded right outside Rangkasbitung Station (the bus passes by) · departs 07:30 & 11:30 · about 3–4 hours · IDR 60,000–70,000. If you miss it: go to Mandala Terminal in Rangkasbitung and look for a DAMRI bus towards Sawarna."],
            ["Bila turun di Bayah, lanjut ke Sawarna: pesan ojek online lewat aplikasi · 20–30 menit · ±Rp15.000–25.000. Ojek pangkalan bisa mematok hingga Rp100.000, jadi sepakati harga sebelum naik. Alternatif: angkot/Elf arah Cisolok.", "If you get off in Bayah, continue to Sawarna: book a ride-hailing motorbike (ojek online) in an app · 20–30 min · about IDR 15,000–25,000. Street ojeks may charge up to IDR 100,000, so agree on the price before you ride. Alternative: minibus towards Cisolok."],
          ],
        },
        {
          judul: "Bus dari Terminal Kalideres", judul_en: "Bus from Kalideres Terminal",
          langkah: [
            ["Bus PO Rudi (Rudi Jaya Kusumah) dari Terminal Kalideres ke Bayah · berangkat pagi–sore · 5–6 jam · Rp100.000–120.000.", "PO Rudi (Rudi Jaya Kusumah) bus from Kalideres Terminal to Bayah · departs morning–afternoon · 5–6 hours · IDR 100,000–120,000."],
            ["Dari Bayah ke Sawarna: pesan ojek online lewat aplikasi · 20–30 menit · ±Rp15.000–25.000. Ojek pangkalan bisa mematok hingga Rp100.000, jadi sepakati harga sebelum naik. Alternatif: angkot/Elf arah Cisolok.", "From Bayah to Sawarna: book a ride-hailing motorbike (ojek online) in an app · 20–30 min · about IDR 15,000–25,000. Street ojeks may charge up to IDR 100,000, so agree on the price before you ride. Alternative: minibus towards Cisolok."],
          ],
        },
      ],
    },
    {
      // wisatawan mancanegara (pengguna, 9 Des 2026): titik awal bandara; sewa mobil tanpa kisaran harga (di luar lingkup peta)
      id: "bandara-cgk", nama: "Bandara Soekarno–Hatta", nama_en: "Soekarno–Hatta Airport (CGK)", mancanegara: true,
      catatan: "Untuk wisatawan mancanegara yang tiba di Bandara Soekarno–Hatta (CGK). Untuk Bayah–Sawarna, ojek online lewat aplikasi umumnya lebih murah daripada ojek pangkalan; sinyal di desa bisa lemah, jadi atur juga kendaraan untuk pulang sejak awal.",
      catatan_en: "For international visitors arriving at Soekarno–Hatta Airport (CGK). Between Bayah and Sawarna, ride-hailing motorbikes booked in an app are usually cheaper than street ojeks; the village signal can be weak, so arrange your return transport in advance too.",
      pribadi: {
        judul: "Sewa mobil + sopir", judul_en: "Car with driver",
        rute: "Paling mudah: sewa mobil beserta sopir dari bandara (pesan lewat agen perjalanan atau penginapan). Rute: Tol Jakarta–Merak arah Serang → Tol Serang–Panimbang, keluar di Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna.",
        rute_en: "Easiest option: hire a car with a driver from the airport (book through a travel agent or your accommodation). Route: Jakarta–Merak toll road towards Serang → Serang–Panimbang toll road, exit at Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna.",
        waktu: "±5–6 jam · akhir pekan/libur panjang bisa 7 jam", waktu_en: "About 5–6 hours · up to 7 hours on weekends/long holidays",
      },
      umum: [
        {
          judul: "Kereta bandara + KRL + DAMRI", judul_en: "Airport train + commuter train + DAMRI",
          sumber: [{ label: "Metro TV — jadwal & tarif Kereta Bandara 2026", url: "https://www.metrotvnews.com/read/kELCn965-jadwal-rute-dan-tarif-lengkap-kereta-bandara-2026" }, { label: "detik — jadwal KRL lintas Rangkasbitung", url: "https://news.detik.com/berita/d-8256988/ada-tambahan-jadwal-krl-lintas-rangkasbitung-mulai-besok-cek-infonya" }, { label: "Kontan — DAMRI Rangkasbitung–Sawarna (2024)", url: "https://industri.kontan.co.id/news/damri-layani-rute-ujung-kulon-pantai-sawarna-dari-rangkasbitung-cek-tarifnya" }, { label: "Kontan — layanan DAMRI ke Sawarna (2025)", url: "https://industri.kontan.co.id/news/hari-buruh-damri-luncurkan-layanan-mudah-ke-pantai-sarwana-dengan-tarif-terjangkau" }],
          langkah: [
            ["Berangkat pagi. Kereta Bandara dari Bandara Soekarno–Hatta ke Stasiun Duri.", "Leave early in the morning. Airport train from Soekarno–Hatta Airport to Duri Station."],
            ["KRL dari Duri ke Tanah Abang, lalu ganti KRL tujuan Rangkasbitung.", "Commuter train (KRL) from Duri to Tanah Abang, then change to the KRL bound for Rangkasbitung."],
            ["Bus/Elf DAMRI rute Rangkasbitung–Malingping–Bayah–Sawarna, naik langsung di luar Stasiun Rangkasbitung (bus melintas) · berangkat 07.30 & 11.30 · ±3–4 jam · Rp60.000–70.000. Bila tertinggal: ke Terminal Mandala Rangkasbitung, lalu cari bus DAMRI arah Sawarna.", "DAMRI bus/minibus on the Rangkasbitung–Malingping–Bayah–Sawarna route, boarded right outside Rangkasbitung Station (the bus passes by) · departs 07:30 & 11:30 · about 3–4 hours · IDR 60,000–70,000. If you miss it: go to Mandala Terminal in Rangkasbitung and look for a DAMRI bus towards Sawarna."],
            ["Bila turun di Bayah, lanjut ke Sawarna: pesan ojek online lewat aplikasi · 20–30 menit · ±Rp15.000–25.000. Ojek pangkalan bisa mematok hingga Rp100.000, jadi sepakati harga sebelum naik. Alternatif: angkot/Elf arah Cisolok.", "If you get off in Bayah, continue to Sawarna: book a ride-hailing motorbike (ojek online) in an app · 20–30 min · about IDR 15,000–25,000. Street ojeks may charge up to IDR 100,000, so agree on the price before you ride. Alternative: minibus towards Cisolok."],
          ],
        },
        {
          judul: "Taksi ke Terminal Kalideres + bus ke Bayah", judul_en: "Taxi to Kalideres Terminal + bus to Bayah",
          langkah: [
            ["Taksi dari bandara ke Terminal Kalideres (Jakarta Barat).", "Taxi from the airport to Kalideres Terminal (West Jakarta)."],
            ["Bus PO Rudi (Rudi Jaya Kusumah) dari Terminal Kalideres ke Bayah · berangkat pagi–sore · 5–6 jam · Rp100.000–120.000.", "PO Rudi (Rudi Jaya Kusumah) bus from Kalideres Terminal to Bayah · departs morning–afternoon · 5–6 hours · IDR 100,000–120,000."],
            ["Dari Bayah ke Sawarna: pesan ojek online lewat aplikasi · 20–30 menit · ±Rp15.000–25.000. Ojek pangkalan bisa mematok hingga Rp100.000, jadi sepakati harga sebelum naik. Alternatif: angkot/Elf arah Cisolok.", "From Bayah to Sawarna: book a ride-hailing motorbike (ojek online) in an app · 20–30 min · about IDR 15,000–25,000. Street ojeks may charge up to IDR 100,000, so agree on the price before you ride. Alternative: minibus towards Cisolok."],
          ],
        },
      ],
    },
    {
      // ditambahkan 14 Des 2026 (pengguna); waktu & ongkos perkiraan, periksa ulang
      id: "depok", nama: "Depok", nama_en: "Depok",
      pribadi: {
        rute: "Lewat tol: Tol Depok–Antasari/JORR → Tol Jakarta–Merak arah Serang → Tol Serang–Panimbang, keluar di Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna. Alternatif lewat Bogor: Ciawi → Cibadak → Pelabuhan Ratu → Cisolok → Sawarna.",
        rute_en: "Via toll roads: Depok–Antasari toll/JORR → Jakarta–Merak toll road towards Serang → Serang–Panimbang toll road, exit at Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna. Alternative via Bogor: Ciawi → Cibadak → Pelabuhan Ratu → Cisolok → Sawarna.",
        waktu: "±5–6 jam · akhir pekan/libur panjang 6–7 jam", waktu_en: "About 5–6 hours · 6–7 hours on weekends/long holidays",
      },
      umum: [
        {
          judul: "KRL + DAMRI", judul_en: "Commuter train + DAMRI",
          sumber: [{ label: "detik — jadwal KRL lintas Rangkasbitung", url: "https://news.detik.com/berita/d-8256988/ada-tambahan-jadwal-krl-lintas-rangkasbitung-mulai-besok-cek-infonya" }, { label: "Kontan — DAMRI Rangkasbitung–Sawarna (2024)", url: "https://industri.kontan.co.id/news/damri-layani-rute-ujung-kulon-pantai-sawarna-dari-rangkasbitung-cek-tarifnya" }],
          langkah: [
            ["KRL dari Stasiun Depok/Depok Baru ke Manggarai, ganti KRL ke Tanah Abang, lalu ganti lagi KRL tujuan Rangkasbitung.", "Commuter train (KRL) from Depok/Depok Baru Station to Manggarai, change to Tanah Abang, then change again to the KRL bound for Rangkasbitung."],
            ["Bus/Elf DAMRI rute Rangkasbitung–Malingping–Bayah–Sawarna, naik langsung di luar Stasiun Rangkasbitung (bus melintas) · berangkat 07.30 & 11.30 · ±3–4 jam · Rp60.000–70.000. Bila tertinggal: ke Terminal Mandala Rangkasbitung, lalu cari bus DAMRI arah Sawarna.", "DAMRI bus/minibus on the Rangkasbitung–Malingping–Bayah–Sawarna route, boarded right outside Rangkasbitung Station (the bus passes by) · departs 07:30 & 11:30 · about 3–4 hours · IDR 60,000–70,000. If you miss it: go to Mandala Terminal in Rangkasbitung and look for a DAMRI bus towards Sawarna."],
            ["Bila turun di Bayah, lanjut ke Sawarna: pesan ojek online lewat aplikasi · 20–30 menit · ±Rp15.000–25.000. Ojek pangkalan bisa mematok hingga Rp100.000, jadi sepakati harga sebelum naik. Alternatif: angkot/Elf arah Cisolok.", "If you get off in Bayah, continue to Sawarna: book a ride-hailing motorbike (ojek online) in an app · 20–30 min · about IDR 15,000–25,000. Street ojeks may charge up to IDR 100,000, so agree on the price before you ride. Alternative: minibus towards Cisolok."],
          ],
        },
      ],
    },
    {
      id: "rangkasbitung", nama: "Rangkasbitung", nama_en: "Rangkasbitung",
      pribadi: {
        rute: "Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna.",
        rute_en: "Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna.",
        waktu: "±3–4 jam", waktu_en: "About 3–4 hours",
      },
      umum: [
        {
          judul: "DAMRI atau shuttle", judul_en: "DAMRI or shuttle",
          sumber: [{ label: "Kontan — DAMRI Rangkasbitung–Sawarna (2024)", url: "https://industri.kontan.co.id/news/damri-layani-rute-ujung-kulon-pantai-sawarna-dari-rangkasbitung-cek-tarifnya" }, { label: "Kontan — layanan DAMRI ke Sawarna (2025)", url: "https://industri.kontan.co.id/news/hari-buruh-damri-luncurkan-layanan-mudah-ke-pantai-sarwana-dengan-tarif-terjangkau" }, { label: "Easybook — PT Banten Tour Mandiri (BTM)", url: "https://www.easybook.com/bus/operator/pt-banten-tour-mandiri" }],
          langkah: [
            ["Bus/Elf DAMRI rute Rangkasbitung–Malingping–Bayah–Sawarna, naik langsung di luar Stasiun Rangkasbitung (bus melintas) · berangkat 07.30 & 11.30 · ±3–4 jam · Rp60.000–70.000. Bila tertinggal: ke Terminal Mandala Rangkasbitung, lalu cari bus DAMRI arah Sawarna. Alternatif: shuttle BTM (Banten Tour Mandiri) yang singgah di Rangkasbitung, Malingping, dan Bayah (pesan lewat situs/aplikasi resmi BTM).", "DAMRI bus/minibus on the Rangkasbitung–Malingping–Bayah–Sawarna route, boarded right outside Rangkasbitung Station (the bus passes by) · departs 07:30 & 11:30 · about 3–4 hours · IDR 60,000–70,000. If you miss it: go to Mandala Terminal in Rangkasbitung and look for a DAMRI bus towards Sawarna. Alternative: BTM (Banten Tour Mandiri) shuttle stopping at Rangkasbitung, Malingping and Bayah (book via BTM's official site/app)."],
            ["Dari Bayah ke Sawarna: pesan ojek online lewat aplikasi · 20–30 menit · ±Rp15.000–25.000. Ojek pangkalan bisa mematok hingga Rp100.000, jadi sepakati harga sebelum naik. Alternatif: angkot/Elf arah Cisolok.", "From Bayah to Sawarna: book a ride-hailing motorbike (ojek online) in an app · 20–30 min · about IDR 15,000–25,000. Street ojeks may charge up to IDR 100,000, so agree on the price before you ride. Alternative: minibus towards Cisolok."],
          ],
        },
      ],
    },
    {
      // ditambahkan 14 Des 2026 (pengguna); waktu & ongkos perkiraan, periksa ulang
      id: "serang", nama: "Serang", nama_en: "Serang",
      pribadi: {
        rute: "Tol Serang–Panimbang, keluar di Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna. Alternatif tanpa tol: Pandeglang → Saketi → Malingping → Bayah → Sawarna.",
        rute_en: "Serang–Panimbang toll road, exit at Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna. Toll-free alternative: Pandeglang → Saketi → Malingping → Bayah → Sawarna.",
        waktu: "±4–5 jam", waktu_en: "About 4–5 hours",
      },
      umum: [
        {
          judul: "KA Lokal Merak + DAMRI", judul_en: "Merak local train + DAMRI",
          sumber: [{ label: "Kontan — DAMRI Rangkasbitung–Sawarna (2024)", url: "https://industri.kontan.co.id/news/damri-layani-rute-ujung-kulon-pantai-sawarna-dari-rangkasbitung-cek-tarifnya" }],
          langkah: [
            ["KA Lokal Merak dari Stasiun Serang ke Stasiun Rangkasbitung · ±1 jam. Alternatif: bus/Elf dari Terminal Pakupatan ke Terminal Mandala Rangkasbitung.", "Merak local train (KA Lokal Merak) from Serang Station to Rangkasbitung Station · about 1 hour. Alternative: bus/minibus from Pakupatan Terminal to Mandala Terminal in Rangkasbitung."],
            ["Bus/Elf DAMRI rute Rangkasbitung–Malingping–Bayah–Sawarna, naik langsung di luar Stasiun Rangkasbitung (bus melintas) · berangkat 07.30 & 11.30 · ±3–4 jam · Rp60.000–70.000. Bila tertinggal: ke Terminal Mandala Rangkasbitung, lalu cari bus DAMRI arah Sawarna.", "DAMRI bus/minibus on the Rangkasbitung–Malingping–Bayah–Sawarna route, boarded right outside Rangkasbitung Station (the bus passes by) · departs 07:30 & 11:30 · about 3–4 hours · IDR 60,000–70,000. If you miss it: go to Mandala Terminal in Rangkasbitung and look for a DAMRI bus towards Sawarna."],
            ["Bila turun di Bayah, lanjut ke Sawarna: pesan ojek online lewat aplikasi · 20–30 menit · ±Rp15.000–25.000. Ojek pangkalan bisa mematok hingga Rp100.000, jadi sepakati harga sebelum naik. Alternatif: angkot/Elf arah Cisolok.", "If you get off in Bayah, continue to Sawarna: book a ride-hailing motorbike (ojek online) in an app · 20–30 min · about IDR 15,000–25,000. Street ojeks may charge up to IDR 100,000, so agree on the price before you ride. Alternative: minibus towards Cisolok."],
          ],
        },
      ],
    },
    {
      id: "bogor", nama: "Bogor", nama_en: "Bogor",
      pribadi: {
        rute: "Ciawi → Cikidang/Cibadak → Pelabuhan Ratu → Cisolok → Sawarna. Rawan macet di Cibadak; jalur berkelok tajam.",
        rute_en: "Ciawi → Cikidang/Cibadak → Pelabuhan Ratu → Cisolok → Sawarna. Often congested around Cibadak; sharp bends.",
        waktu: "±4 jam · akhir pekan 5–6 jam", waktu_en: "About 4 hours · 5–6 hours on weekends",
      },
      umum: [
        {
          judul: "Lewat Pelabuhan Ratu", judul_en: "Via Pelabuhan Ratu",
          sumber: [{ label: "Hipwee — panduan ke Sawarna (Elf Pelabuhan Ratu)", url: "https://www.hipwee.com/travel/panduan-liburan-murah-ke-sawarna-kepingan-nirwana-di-selatan-banten-cukup-300-ribuan-aja/" }, { label: "Wikivoyage — Sawarna", url: "https://en.wikivoyage.org/wiki/Sawarna" }],
          langkah: [
            ["Elf/L300 atau bus jurusan Bogor–Pelabuhan Ratu dari Terminal Baranangsiang.", "Minibus (Elf/L300) or bus to Pelabuhan Ratu from Baranangsiang Terminal."],
            ["Elf Pelabuhan Ratu–Sawarna · 1–2 rit sehari sekitar 10.00–12.00 · ±1,5–2 jam · Rp25.000–35.000.", "Pelabuhan Ratu–Sawarna minibus · 1–2 trips a day around 10:00–12:00 · about 1.5–2 hours · IDR 25,000–35,000."],
            ["Bila tertinggal: Elf arah Bayah, turun di Simpang Ciawi/Cisolok, lanjut ojek ke Sawarna. Elf umumnya berhenti beroperasi setelah pukul 15.00–16.00.", "If you miss it: minibus towards Bayah, get off at Simpang Ciawi/Cisolok, then ojek to Sawarna. Minibuses usually stop after 15:00–16:00."],
          ],
        },
      ],
    },
    {
      // ditambahkan 14 Des 2026 (pengguna); waktu & ongkos perkiraan, periksa ulang
      id: "sukabumi", nama: "Sukabumi", nama_en: "Sukabumi",
      pribadi: {
        rute: "Sukabumi → Cibadak → Pelabuhan Ratu → Cisolok → Sawarna. Rawan macet di Cibadak; jalur Cisolok–Sawarna berkelok dan menanjak.",
        rute_en: "Sukabumi → Cibadak → Pelabuhan Ratu → Cisolok → Sawarna. Often congested around Cibadak; the Cisolok–Sawarna road is winding and steep.",
        waktu: "±4 jam · akhir pekan 5 jam", waktu_en: "About 4 hours · 5 hours on weekends",
      },
      umum: [
        {
          judul: "Bus + Elf lewat Pelabuhan Ratu", judul_en: "Bus + minibus via Pelabuhan Ratu",
          sumber: [{ label: "Hipwee — panduan ke Sawarna (Elf Pelabuhan Ratu)", url: "https://www.hipwee.com/travel/panduan-liburan-murah-ke-sawarna-kepingan-nirwana-di-selatan-banten-cukup-300-ribuan-aja/" }, { label: "Wikivoyage — Sawarna", url: "https://en.wikivoyage.org/wiki/Sawarna" }],
          langkah: [
            ["Bus/Elf dari Terminal Sukabumi ke Pelabuhan Ratu · ±2–3 jam.", "Bus/minibus from Sukabumi Terminal to Pelabuhan Ratu · about 2–3 hours."],
            ["Elf Pelabuhan Ratu–Sawarna · 1–2 rit sehari sekitar 10.00–12.00 · ±1,5–2 jam · Rp25.000–35.000.", "Pelabuhan Ratu–Sawarna minibus · 1–2 trips a day around 10:00–12:00 · about 1.5–2 hours · IDR 25,000–35,000."],
            ["Bila tertinggal: Elf arah Bayah, turun di Simpang Ciawi/Cisolok, lanjut ojek ke Sawarna. Elf umumnya berhenti beroperasi setelah pukul 15.00–16.00.", "If you miss it: minibus towards Bayah, get off at Simpang Ciawi/Cisolok, then ojek to Sawarna. Minibuses usually stop after 15:00–16:00."],
          ],
        },
      ],
    },
    {
      // ditambahkan 14 Des 2026 (pengguna); waktu & ongkos perkiraan, periksa ulang
      id: "cianjur", nama: "Cianjur", nama_en: "Cianjur",
      pribadi: {
        rute: "Cianjur → Sukabumi → Cibadak → Pelabuhan Ratu → Cisolok → Sawarna.",
        rute_en: "Cianjur → Sukabumi → Cibadak → Pelabuhan Ratu → Cisolok → Sawarna.",
        waktu: "±5–6 jam · libur panjang bisa 7–8 jam (macet di Sukabumi)", waktu_en: "About 5–6 hours · up to 7–8 hours on long holidays (Sukabumi traffic)",
      },
      umum: [
        {
          judul: "Bus + Elf lewat Sukabumi", judul_en: "Bus + minibus via Sukabumi",
          sumber: [{ label: "Hipwee — panduan ke Sawarna (Elf Pelabuhan Ratu)", url: "https://www.hipwee.com/travel/panduan-liburan-murah-ke-sawarna-kepingan-nirwana-di-selatan-banten-cukup-300-ribuan-aja/" }, { label: "Wikivoyage — Sawarna", url: "https://en.wikivoyage.org/wiki/Sawarna" }],
          langkah: [
            ["Bus/Elf dari Cianjur ke Sukabumi · ±1,5–2 jam.", "Bus/minibus from Cianjur to Sukabumi · about 1.5–2 hours."],
            ["Bus/Elf dari Terminal Sukabumi ke Pelabuhan Ratu · ±2–3 jam.", "Bus/minibus from Sukabumi Terminal to Pelabuhan Ratu · about 2–3 hours."],
            ["Elf Pelabuhan Ratu–Sawarna · 1–2 rit sehari sekitar 10.00–12.00 · ±1,5–2 jam · Rp25.000–35.000.", "Pelabuhan Ratu–Sawarna minibus · 1–2 trips a day around 10:00–12:00 · about 1.5–2 hours · IDR 25,000–35,000."],
            ["Bila tertinggal: Elf arah Bayah, turun di Simpang Ciawi/Cisolok, lanjut ojek ke Sawarna. Elf umumnya berhenti beroperasi setelah pukul 15.00–16.00.", "If you miss it: minibus towards Bayah, get off at Simpang Ciawi/Cisolok, then ojek to Sawarna. Minibuses usually stop after 15:00–16:00."],
          ],
        },
      ],
    },
    {
      id: "bandung", nama: "Bandung", nama_en: "Bandung",
      pribadi: {
        rute: "Cianjur → Sukabumi → Cibadak → Pelabuhan Ratu → Cisolok → Sawarna.",
        rute_en: "Cianjur → Sukabumi → Cibadak → Pelabuhan Ratu → Cisolok → Sawarna.",
        waktu: "±6–7 jam · libur panjang bisa 8–9 jam (macet di Sukabumi)", waktu_en: "About 6–7 hours · up to 8–9 hours on long holidays (Sukabumi traffic)",
      },
      umum: [
        {
          judul: "Bus + Elf lewat Sukabumi", judul_en: "Bus + minibus via Sukabumi",
          sumber: [{ label: "Hipwee — panduan ke Sawarna (Elf Pelabuhan Ratu)", url: "https://www.hipwee.com/travel/panduan-liburan-murah-ke-sawarna-kepingan-nirwana-di-selatan-banten-cukup-300-ribuan-aja/" }, { label: "Wikivoyage — Sawarna", url: "https://en.wikivoyage.org/wiki/Sawarna" }],
          langkah: [
            ["Bus Bandung–Sukabumi (mis. MGI).", "Bus from Bandung to Sukabumi (e.g. MGI)."],
            ["Bus Sukabumi–Pelabuhan Ratu.", "Bus from Sukabumi to Pelabuhan Ratu."],
            ["Elf Pelabuhan Ratu–Sawarna · 1–2 rit sehari sekitar 10.00–12.00 · ±1,5–2 jam · Rp25.000–35.000 (bila tertinggal: Elf arah Bayah, turun di Simpang Ciawi/Cisolok, lanjut ojek).", "Pelabuhan Ratu–Sawarna minibus · 1–2 trips a day around 10:00–12:00 · about 1.5–2 hours · IDR 25,000–35,000 (if you miss it: minibus towards Bayah, get off at Simpang Ciawi/Cisolok, then ojek)."],
          ],
        },
      ],
    },
    {
      id: "pelabuhan-ratu", nama: "Pelabuhan Ratu", nama_en: "Pelabuhan Ratu",
      pribadi: {
        rute: "Pelabuhan Ratu → Cisolok → Sawarna. Isi bensin penuh di SPBU COCO Cisolok.",
        rute_en: "Pelabuhan Ratu → Cisolok → Sawarna. Fill up at the COCO Cisolok petrol station.",
        waktu: "±1,5–2 jam", waktu_en: "About 1.5–2 hours",
      },
      umum: [
        {
          judul: "Elf dari Terminal Pelabuhan Ratu", judul_en: "Minibus from Pelabuhan Ratu Terminal",
          sumber: [{ label: "Hipwee — panduan ke Sawarna (Elf Pelabuhan Ratu)", url: "https://www.hipwee.com/travel/panduan-liburan-murah-ke-sawarna-kepingan-nirwana-di-selatan-banten-cukup-300-ribuan-aja/" }, { label: "Wikivoyage — Sawarna", url: "https://en.wikivoyage.org/wiki/Sawarna" }],
          langkah: [
            ["Elf Pelabuhan Ratu–Sawarna · 1–2 rit sehari sekitar 10.00–12.00 · ±1,5–2 jam · Rp25.000–35.000.", "Pelabuhan Ratu–Sawarna minibus · 1–2 trips a day around 10:00–12:00 · about 1.5–2 hours · IDR 25,000–35,000."],
            ["Bila tertinggal: Elf arah Bayah, turun di Simpang Ciawi/Cisolok, lanjut ojek. Elf umumnya berhenti beroperasi setelah pukul 15.00–16.00.", "If you miss it: minibus towards Bayah, get off at Simpang Ciawi/Cisolok, then ojek. Minibuses usually stop after 15:00–16:00."],
          ],
        },
      ],
    },
  ],

  // ---------------------------------------------------------------- tips wisatawan mancanegara (pengguna, 9 Des 2026)
  // tampil di panel "Cara ke Sawarna" bila berangkat dari Bandara Soekarno–Hatta; pemandu & homestay = visitsawarna.com
  mancanegara: {
    tips: [
      ["Bawa uang tunai Rupiah: tiket, parkir, warung, dan ojek umumnya dibayar tunai. ATM terdekat ada di Indomaret Sawarna (dekat Pintu Masuk Ciantir 1); sebaiknya tukar uang sebelum berangkat.",
       "Bring Indonesian rupiah in cash: tickets, parking, food stalls and ojeks are usually paid in cash. The nearest ATM is at Indomaret Sawarna (near Ciantir Entrance 1); change money before you travel."],
      ["Tiket masuk semua wisata sama untuk wisatawan mancanegara dan lokal (mis. Pantai Ciantir & Tanjung Layar Rp10.000/orang).",
       "Entrance tickets at all attractions are the same for international and local visitors (e.g. Ciantir Beach & Tanjung Layar IDR 10,000/person)."],
      ["Dari/ke Bayah, pesan ojek online lewat aplikasi (±Rp15.000–25.000); ojek pangkalan bisa mematok hingga Rp100.000, jadi sepakati harga sebelum naik. Di desa juga ada ojek wisata lokal.",
       "To or from Bayah, book a ride-hailing motorbike in an app (about IDR 15,000–25,000); street ojeks may charge up to IDR 100,000, so agree on the price first. Local tourist ojeks also operate in the village."],
      ["Sinyal di pantai sering hilang: beli kartu SIM lokal di bandara dan unduh peta offline (tombol unduh di kanan atas peta) sebelum berangkat. Di desa, beberapa warung menjual voucher WiFi.",
       "Phone signal at the beaches often drops: buy a local SIM card at the airport and download the offline map (download button at the top right of the map) before you leave. In the village, some food stalls (warung) sell Wi-Fi vouchers."],
      ["Menyewa motor memerlukan SIM internasional (IDP). Jalan menuju Sawarna berkelok dan menanjak.",
       "Renting a motorbike requires an International Driving Permit (IDP). The roads to Sawarna are winding and steep."],
      ["Hanya sedikit warga yang berbahasa Inggris; pemandu lokal bisa membantu. Pantai selatan berombak besar: patuhi bendera merah dan larangan berenang. Nomor darurat: 112.",
       "Few residents speak English; a local guide can help. The south coast has big waves: obey red flags and no-swimming signs. Emergency number: 112."],
    ],
    tautan: [
      { label: "Cari pemandu lokal", label_en: "Find a local guide", url: "https://visitsawarna.com/pemandu" },
      { label: "Cari homestay", label_en: "Find a homestay", url: "https://visitsawarna.com/homestay" },
    ],
  },

  // ---------------------------------------------------------------- hal penting di perjalanan
  peringatan: [
    ["Jalur Cikidang (rute Sukabumi) dan turunan menjelang Cisolok sangat curam. Di perbukitan Gunung Kencana dan Cikidang kabut tebal sering turun sore/malam, penerangan minim, dan rawan longsor saat hujan deras.",
     "The Cikidang road (Sukabumi route) and the descent towards Cisolok are very steep. In the Gunung Kencana and Cikidang hills thick fog often falls in the late afternoon/evening, street lighting is poor, and landslides can happen in heavy rain."],
    ["SPBU terakhir: SPBU COCO Cisolok (lewat Pelabuhan Ratu) atau SPBU di Kota Bayah (lewat Malingping). Di Sawarna hanya ada bensin eceran.",
     "Last petrol stations: COCO Cisolok (via Pelabuhan Ratu) or in Bayah town (via Malingping). Sawarna only has small roadside fuel sellers."],
    ["Mobil pribadi, SUV, dan minibus (Hiace/Elf) bisa sampai parkir utama desa. Bus pariwisata besar tidak bisa masuk desa (jembatan sempit) dan parkir di lapangan/terminal luar di seberang pintu masuk kawasan.",
     "Cars, SUVs and minibuses (Hiace/Elf) can reach the main village car park. Large tour buses cannot enter the village (narrow bridge) and park at the field/terminal outside, across from the area entrance."],
    ["Ojek wisata mangkal di depan lapangan sepak bola desa atau dekat jembatan masuk utama · sekali jalan Rp15.000–25.000 · borongan keliling 4 pantai utama Rp100.000–150.000 per motor seharian.",
     "Tourist ojeks wait in front of the village football field or near the main entrance bridge · one way IDR 15,000–25,000 · full-day tour of the 4 main beaches IDR 100,000–150,000 per motorbike."],
  ],

  // ---------------------------------------------------------------- titik penting non-wisata (pengguna, 9 Des 2026)
  // tampil di peta besar & peta unduhan dengan ikon sendiri, tetapi tidak masuk daftar wisata/rute. Lokasi: Google Maps
  // ("Kantor DESA SAWARNA"), ±12 m dari Jalan Raya Sawarna–Bayah; foto dari pengguna.
  penting: [
    {
      id: "kantor-desa", jenis: "kantor", nama: "Kantor Desa Sawarna", nama_en: "Sawarna Village Office", lokasi: [-6.979288, 106.314807],
      namaPendek: "Kantor Desa", namaPendek_en: "Village Office",
      deskripsi: "Kantor Pemerintahan Desa Sawarna (Kecamatan Bayah, Kabupaten Lebak): layanan administrasi warga dan informasi desa.",
      deskripsi_en: "The Sawarna village government office (Bayah District, Lebak Regency): residents' administrative services and village information.",
      akses: "Di tepi Jalan Raya Sawarna–Bayah: bangunan biru berpagar biru dengan papan nama merah \"Kantor Desa Sawarna\".",
      akses_en: "On the Sawarna–Bayah main road: a blue building with a blue fence and a red \"Kantor Desa Sawarna\" sign.",
    },
    {
      // pengguna, 14 Des 2026: titik & foto dari tim KKN; bangunan = Bangsal Pascapanen Kelompok Tani Sawarna Tani
      id: "galeri-pisang-sale", jenis: "umkm", nama: "Galeri Pisang Sale Salequ", nama_en: "Salequ Banana Sale Gallery", lokasi: [-6.976547, 106.3027037],
      namaPendek: "Galeri Pisang Sale", namaPendek_en: "Banana Sale Gallery",
      deskripsi: "Galeri oleh-oleh pisang sale (pisang kering khas) merek Salequ, produk olahan petani Desa Sawarna, di Bangsal Pascapanen Kelompok Tani Sawarna Tani.",
      deskripsi_en: "A gallery selling Salequ-brand pisang sale (traditional dried banana), made by Sawarna village farmers, at the Sawarna Tani farmers' group post-harvest hall.",
      akses: "Bangunan berdinding seng perak beratap seng cokelat, berpagar bambu, dengan papan nama \"Bangsal Pascapanen Kelompok Tani Sawarna Tani\".",
      akses_en: "A silver metal-sheet building with a brown metal roof and a bamboo fence, signed \"Bangsal Pascapanen Kelompok Tani Sawarna Tani\".",
    },
  ],

  // ---------------------------------------------------------------- dari Desa Sawarna ke tiap wisata
  tujuan: [
    {
      id: "ciantir", nama: "Pantai Ciantir", nama_en: "Ciantir Beach", lokasi: [-6.985272, 106.308475],
      deskripsi: "Pantai berpasir putih yang luas dengan ombak favorit peselancar, sekaligus pusat kuliner dan homestay Sawarna.",
      deskripsi_en: "A wide white-sand beach with waves loved by surfers, and the hub of Sawarna's food stalls and homestays.",
      peta: "ciantir", // punya peta detail
      // akses dari tim KKN (1 Des 2026)
      akses: "Mobil hanya lewat Pintu Masuk 2: parkir di Parkir Mobil 1 & 2 sebelum jembatan gantung (±8 menit jalan kaki ke pantai). Jumat, Sabtu, dan Minggu mobil tidak boleh melewati jembatan gantung: parkir di Parkir Mobil 1 & 2. Hari lain mobil boleh masuk dan parkir di depan warung, lapang, atau homestay sesuai arahan pengelola atau warga. Motor bisa lewat Pintu Masuk 1 di samping Indomaret (loket tiket 1, jembatan gantung khusus motor): ±4 menit naik motor atau ±10 menit jalan kaki ke pantai; atau lewat Pintu Masuk 2.",
      akses_en: "Cars can only enter via Entrance 2: park at Car parks 1 & 2 before the suspension bridge (about 8 minutes on foot to the beach). On Fridays, Saturdays and Sundays cars may not cross the suspension bridge: park at Car parks 1 & 2. On other days cars may enter and park in front of the stalls, on the field or at a homestay as directed by the managers or residents. Motorbikes can use Entrance 1 next to Indomaret (ticket booth 1, a motorbike-only suspension bridge): about 4 minutes by motorbike or 10 minutes on foot to the beach; or Entrance 2.",
      // tarif dari tim KKN (1 Des 2026)
      parkir: "Dibayar di pintu masuk, per kendaraan: motor Rp5.000; mobil Rp25.000/malam; roda empat medium Rp50.000/malam; bus Rp100.000/malam. Mobil parkir di Parkir Mobil 1 & 2 (Senin–Kamis juga di depan warung, lapang, atau homestay sesuai arahan); motor biasanya parkir di homestay atau di depan warung kawasan pantai.",
      parkir_en: "Paid at the entrance, per vehicle: motorbike IDR 5,000; car IDR 25,000/night; medium four-wheeler IDR 50,000/night; bus IDR 100,000/night. Cars park at Car parks 1 & 2 (Monday–Thursday also in front of stalls, on the field or at a homestay as directed); motorbikes usually park at the homestay or in front of the beach stalls.",
      parkirSingkat: "Motor Rp5.000 · mobil Rp25.000/malam", parkirSingkat_en: "Motorbike IDR 5,000 · car IDR 25,000/night", // untuk peta unduhan (JPG)
      // tim KKN (5 Des 2026): tiket Rp10.000/orang; motor tidak dikenai biaya, hanya mobil parkir Rp25.000
      tiket: "Rp10.000/orang, dibayar di loket Pintu Masuk 1 atau 2. Sama untuk wisatawan lokal & mancanegara. Camping ground Rp35.000/tenda.",
      tiket_en: "IDR 10,000/person, paid at the Entrance 1 or 2 ticket booth. Same for local and international visitors. Camping ground IDR 35,000/tent.",
      waktu: "", keamanan: "Relatif aman untuk anak dan lansia bila didampingi.", keamanan_en: "Fairly safe for children and older visitors when accompanied.",
      sinyal: "Sinyal cukup baik untuk beberapa operator besar.", sinyal_en: "Signal is fairly good for the major operators.",
    },
    {
      id: "tanjung-layar", nama: "Tanjung Layar", nama_en: "Tanjung Layar", lokasi: [-6.994269, 106.307067],
      peta: "tanjung-layar", // punya peta detail
      // akses, parkir & waktu tempuh dari tim KKN (2 Des 2026): satu pintu dengan Pantai Ciantir
      akses: "Satu pintu dengan Pantai Ciantir: di pertigaan dekat Pantai Ciantir lurus ke Ciantir, belok kiri ke Tanjung Layar (ada papan arah). Dari Parkir Mobil 1 & 2 atau dari Pintu Masuk 1 (Indomaret): ±24 menit jalan kaki, ±7 menit naik motor atau ojek (tarif ojek belum diketahui). Mobil bisa sampai Tempat Parkir Tanjung Layar dan parkir di depan warung saat sepi, kecuali Jumat–Minggu: mobil tidak boleh melewati jembatan gantung dan harus parkir di Parkir Mobil 1 & 2.",
      akses_en: "Same entrance as Ciantir Beach: at the junction near Ciantir Beach go straight for Ciantir, turn left for Tanjung Layar (there is a sign). From Car parks 1 & 2 or from Entrance 1 (Indomaret): about 24 minutes on foot, 7 minutes by motorbike or ojek (ojek fare not yet known). Cars can reach the Tanjung Layar parking and park in front of the stalls when it is quiet, except Friday–Sunday: cars may not cross the suspension bridge and must park at Car parks 1 & 2.",
      parkir: "Sama dengan Ciantir, dibayar di pintu masuk, per kendaraan: motor Rp5.000; mobil Rp25.000/malam; roda empat medium Rp50.000/malam; bus Rp100.000/malam.", parkir_en: "Same as Ciantir, paid at the entrance, per vehicle: motorbike IDR 5,000; car IDR 25,000/night; medium four-wheeler IDR 50,000/night; bus IDR 100,000/night.",
      parkirSingkat: "Motor Rp5.000 · mobil Rp25.000/malam", parkirSingkat_en: "Motorbike IDR 5,000 · car IDR 25,000/night",
      deskripsi: "Dua batu karang raksasa menjulang seperti layar kapal, ikon Sawarna. Paling indah dan aman didekati saat air laut surut.",
      deskripsi_en: "Two giant rocks rising like ship sails, Sawarna's icon. Best and safest to approach at low tide.",
      tiket: "Rp10.000/orang, sama dengan Pantai Ciantir (satu pintu), dibayar di loket Pintu Masuk 1 atau 2. Sama untuk wisatawan lokal & mancanegara. Camping ground Rp35.000/tenda.", tiket_en: "IDR 10,000/person, same ticket as Ciantir Beach (one entrance), paid at the Entrance 1 or 2 ticket booth. Same for local and international visitors. Camping ground IDR 35,000/tent.",
      waktu: "Saat air laut surut (jamnya berubah tiap hari, tanyakan warga atau penjaga pantai): bisa berjalan mendekati batu karang 'layar' dengan aman. Jangan datang saat air pasang karena jalurnya terendam ombak besar.",
      waktu_en: "At low tide (the time changes daily; ask residents or the lifeguards), when you can safely walk up to the 'sail' rocks. Avoid high tide: the path is flooded by big waves.",
      keamanan: "", sinyal: "Sinyal cukup baik untuk beberapa operator besar.", sinyal_en: "Signal is fairly good for the major operators.",
    },
    {
      id: "legon-pari", nama: "Pantai Legon Pari", nama_en: "Legon Pari Beach", lokasi: [-6.987852, 106.323781],
      peta: "legon-pari", // punya peta detail
      deskripsi: "Teluk yang lebih tenang di timur Sawarna, tempat perahu nelayan bersandar; pemandangan teluk dan karangnya memikat.",
      deskripsi_en: "A calmer bay east of Sawarna where fishing boats moor, with lovely views of the bay and its reefs.",
      // akses, waktu tempuh, tiket & parkir dari tim KKN (4 Des 2026)
      akses: "Masuk lewat gang gerbang awal Legon Pari. Mobil parkir di lapangan sebelum Jembatan Cisawarna (jembatan hanya untuk motor & pejalan kaki). Dari gang gerbang awal ±22 menit jalan kaki atau ±8 menit motor; dari parkir mobil ±18 menit jalan kaki atau ±6 menit motor. Jalurnya naik-turun, cukup menguras tenaga.",
      akses_en: "Enter through the first-gate lane to Legon Pari. Cars park on the field before Cisawarna Bridge (the bridge is for motorbikes and walkers only). From the first gate about 22 minutes on foot or 8 by motorbike; from the car park about 18 minutes on foot or 6 by motorbike. The path goes up and down and is fairly tiring.",
      parkir: "Mobil Rp25.000 (lapangan sebelum Jembatan Cisawarna). Motor biasanya tidak dikenai biaya parkir; saat libur panjang (Lebaran dan libur lainnya) motor dikenai biaya parkir.",
      parkir_en: "Cars IDR 25,000 (field before Cisawarna Bridge). Motorbikes usually park free; during long holidays (Eid and other holidays) motorbikes pay a parking fee.",
      parkirSingkat: "Mobil Rp25.000 · motor gratis (bayar saat libur panjang)", parkirSingkat_en: "Car IDR 25,000 · motorbike free (fee on long holidays)",
      tiket: "Rp10.000/orang.", tiket_en: "IDR 10,000/person.",
      waktu: "", keamanan: "Jalur licin saat hujan dan banyak semen berlumut; kurang disarankan untuk lansia.", keamanan_en: "Slippery when it rains, with mossy concrete; not recommended for older visitors.",
      sinyal: "Sinyal sangat lemah, sering tidak ada. Simpan peta/rute sebelum berangkat.", sinyal_en: "Very weak or no signal. Save maps/routes before you go.",
    },
    {
      // Google Maps (4 Des 2026); di wilayah peta detail Legon Pari, ditambahkan ke ruang lingkup atas permintaan pengguna
      id: "karang-beureum", nama: "Pantai Karang Beureum", nama_en: "Karang Beureum Beach", lokasi: [-6.991796, 106.319439],
      peta: "legon-pari", geserIkon: [-60, -110],
      geserGambar: [-138, -363], // peta unduhan JPG: lebih tinggi agar ada ruang untuk ikon Karang Taraje
      deskripsi: "Pantai berkarang di sisi barat Teluk Legon Pari, ±250 m dari papan arah di jalur menuju Legon Pari.",
      deskripsi_en: "A rocky beach on the west side of Legon Pari bay, about 250 m from the sign on the path to Legon Pari.",
      akses: "Lewat jalur yang sama dengan Pantai Legon Pari; belok di papan arah Karang Beureum (±250 m).",
      akses_en: "Same path as Legon Pari Beach; turn at the Karang Beureum sign (about 250 m).",
      parkir: "Sama dengan Pantai Legon Pari.", parkir_en: "Same as Legon Pari Beach.",
      tiket: "", waktu: "", keamanan: "Karang licin; hati-hati saat ombak besar.", keamanan_en: "Slippery rocks; take care in big waves.", sinyal: "",
    },
    {
      id: "karang-taraje", nama: "Pantai Karang Taraje", nama_en: "Karang Taraje Beach", lokasi: [-6.990784, 106.326248],
      peta: "legon-pari", geserIkon: [-90, 60],
      geserGambar: [20, -265], // peta unduhan JPG: ke atas (laut), bila ke kiri label terpotong tepi gambar
      deskripsi: "Karang bertingkat seperti tangga (taraje) di ujung timur Teluk Legon Pari; ombak memecah di sela karang.",
      deskripsi_en: "Stepped rocks like a ladder (taraje) at the east end of Legon Pari bay, with waves breaking between them.",
      akses: "Dari Pantai Legon Pari ikuti jalan pantai ke ujung timur teluk.", akses_en: "From Legon Pari Beach follow the beach road to the east end of the bay.",
      parkir: "Sama dengan Pantai Legon Pari.", parkir_en: "Same as Legon Pari Beach.",
      tiket: "", waktu: "", keamanan: "Karang licin; jangan turun saat ombak besar.", keamanan_en: "Slippery rocks; stay off them in big waves.", sinyal: "",
    },
    {
      id: "goa-langir", nama: "Pantai Goa Langir", nama_en: "Goa Langir Beach", lokasi: [-6.975127, 106.29043],
      peta: "goa-langir", // punya peta detail
      deskripsi: "Pantai dengan goa karang di tebing tepi laut yang bisa dijelajahi saat air surut.",
      deskripsi_en: "A beach with a sea cave in the cliffs that you can explore at low tide.",
      akses: "Mobil dan motor bisa sampai parkir dekat lokasi di tepi jalan raya Sawarna–Bayah; lalu jalan kaki 3–5 menit.",
      akses_en: "Cars and motorbikes can reach the car park by the Sawarna–Bayah main road; then a 3–5 minute walk.",
      // tiket & parkir dari tim KKN (4 Des 2026)
      parkir: "Mobil Rp25.000 · motor Rp5.000 · mikrobus Rp50.000 · bus Rp100.000.", parkir_en: "Car IDR 25,000 · motorbike IDR 5,000 · minibus IDR 50,000 · bus IDR 100,000.",
      tiket: "Rp10.000/orang, dibayar di pos masuk Goa Langir. Camping Rp35.000.", tiket_en: "IDR 10,000/person, paid at the Goa Langir entrance. Camping IDR 35,000.",
      waktu: "Bibir pantai dan mulut goa hanya aman dijelajahi saat air surut; saat pasang tinggi ombak bisa sampai ke dinding tebing.",
      waktu_en: "The shore and cave mouth are only safe to explore at low tide; at high tide waves can reach the cliff wall.",
      keamanan: "Relatif aman untuk anak dan lansia bila didampingi.", keamanan_en: "Fairly safe for children and older visitors when accompanied.",
      sinyal: "Sinyal lemah di dalam area goa.", sinyal_en: "Weak signal inside the cave area.",
    },
    {
      id: "karang-bokor", nama: "Pantai Karang Bokor", nama_en: "Karang Bokor Beach", lokasi: [-6.979955, 106.279764], // batu Karang Bokor di ujung tanjung (pengguna, 8 Des 2026; sebelumnya titik tim KKN -6.97797, 106.27875)
      peta: "karang-bokor", geserGambar: [0, -70], // punya peta detail; geserGambar: label JPG ilustrasi tidak tertimpa garis Tanjung Beruk
      deskripsi: "Pantai berkarang besar dengan deburan ombak, di tepi jalan raya Sawarna–Bayah.",
      deskripsi_en: "A beach of big rocks and crashing waves, right by the Sawarna–Bayah road.",
      akses: "Mobil dan motor bisa sampai parkir dekat lokasi di tepi jalan raya Sawarna–Bayah; lalu jalan kaki 3–5 menit.",
      akses_en: "Cars and motorbikes can reach the car park by the Sawarna–Bayah main road; then a 3–5 minute walk.",
      // tiket & parkir dari tim KKN (4 Des 2026); Jembatan Tanjung Beruk termasuk kawasan Karang Bokor (bukan wisata tersendiri)
      parkir: "Mobil Rp5.000 · motor Rp3.000.", parkir_en: "Car IDR 5,000 · motorbike IDR 3,000.",
      tiket: "Rp20.000/orang, sudah termasuk Jembatan Tanjung Beruk di kawasan Karang Bokor.", tiket_en: "IDR 20,000/person, including Tanjung Beruk Bridge in the Karang Bokor area.",
      waktu: "", keamanan: "Relatif aman untuk anak dan lansia bila didampingi.", keamanan_en: "Fairly safe for children and older visitors when accompanied.",
      sinyal: "",
    },
    // ---------------------------------------------------------------- wisata tambahan tanpa peta detail (pengguna, 8 Des 2026)
    // Sumber: keterangan & tautan dari pengguna (sawarna.net, pelesirandibanten, Google Maps, atourin, jadesta), Geopark Bayah Dome,
    // indonesiansurfguide/wannasurf. Koordinat: dari pengguna; Pantai Muara, Surfing Spot, Karang Bodas, Bukit Senyum, Pasir Tangkil &
    // Goa Lalay = PERKIRAAN dari peta kawasan Pemerintah Desa Sawarna (2016), dicocokkan ke garis pantai OSM. Harga = perkiraan, cek ulang.
    {
      id: "pulo-manuk", foto: false, jenis: "pantai", nama: "Pantai Pulo Manuk", nama_en: "Pulo Manuk Beach", lokasi: [-6.9695317, 106.2650837],
      deskripsi: "Pantai berpasir putih halus dengan bibir pantai panjang, di sebelah barat Desa Sawarna. Pulau kecil ±200 m di depannya menjadi tempat singgah burung kuntul dan camar, dan hanya bisa didatangi saat air laut surut.",
      deskripsi_en: "A long beach of fine white sand west of Sawarna village. The small island about 200 m offshore is a resting spot for egrets and gulls and can only be reached at low tide.",
      akses: "±15–20 menit naik motor atau mobil dari Desa Sawarna ke arah barat (Bayah); dilewati sebelum masuk Sawarna bila datang dari Rangkasbitung.",
      akses_en: "About 15–20 minutes by motorbike or car west of Sawarna (towards Bayah); you pass it before Sawarna when coming from Rangkasbitung.",
      tiket: "Masuk dihitung per kendaraan: motor Rp5.000, mobil Rp20.000 (kendaraan dijaga petugas parkir).", tiket_en: "Entry is charged per vehicle: motorbike IDR 5,000, car IDR 20,000 (vehicles watched by parking attendants).",
      parkir: "", waktu: "Matahari terbit & terbenam; ke pulau hanya saat surut.", waktu_en: "Sunrise & sunset; the island only at low tide.",
      keamanan: "Monyet & lutung di sekitar pantai bisa mendekati pengunjung yang membawa makanan; simpan barang bawaan.", keamanan_en: "Monkeys and langurs around the beach may approach visitors carrying food; keep belongings stowed.",
      sinyal: "",
    },
    {
      id: "tanjung-beruk", geserGambar: [198, -192], geserIkon: [45, -75], jenis: "spot", nama: "Jembatan Tanjung Beruk", nama_en: "Tanjung Beruk Bridge", lokasi: [-6.977394, 106.279592], // pintu masuk, satu pintu dengan Karang Bokor
      deskripsi: "Spot tebing karang di sebelah kanan Karang Bokor, menghadap langsung ke Samudra Hindia. Jalur jembatan kayu dan spot pandang di tepi tebing menawarkan panorama laut lepas dan deretan pantai Sawarna; satu jalur eksplorasi dengan Karang Bokor.",
      deskripsi_en: "A rocky cliff spot to the right of Karang Bokor, facing the Indian Ocean. Its wooden boardwalk and cliff-edge viewpoints look out over the open sea and Sawarna's beaches; explored together with Karang Bokor.",
      akses: "Satu pintu masuk dengan Karang Bokor dari jalan raya Sawarna–Bayah; dari pintu masuk jembatan, jalan menurun ke jembatan kayu di kaki tebing.",
      akses_en: "Same entrance as Karang Bokor from the Sawarna–Bayah road; from the bridge entrance the path goes down to the boardwalk at the foot of the cliff.",
      tiket: "Termasuk tiket Karang Bokor Rp20.000/orang.", tiket_en: "Included in the Karang Bokor ticket, IDR 20,000/person.",
      parkir: "Mobil Rp5.000 · motor Rp3.000 (parkir Karang Bokor).", parkir_en: "Car IDR 5,000 · motorbike IDR 3,000 (Karang Bokor parking).",
      waktu: "Pagi atau sore saat cerah.", waktu_en: "Morning or late afternoon on clear days.",
      keamanan: "Ombak besar dan karang licin; hati-hati di bibir tebing dan saat turun ke pantai.", keamanan_en: "Big waves and slippery rocks; take care at the cliff edge and when going down to the shore.",
      sinyal: "",
    },
    {
      id: "goa-sarah", kredit: { nama: "Indonesia Kaya", lisensi: "©", url: "https://indonesiakaya.com/wp-content/uploads/2020/10/8__IMG_0084_2_Konon_nama_Sarah_merupakan_sosok_gadis_yang_dahulu_menjadi_rebutan_para_Jawara_Banten-1.jpg" }, geserGambar: [-230, -389], geserIkon: [-5, -100], jenis: "goa", nama: "Goa Sarah", nama_en: "Sarah Cave", lokasi: [-6.9752733, 106.2887855],
      deskripsi: "Gua dan pantai tersembunyi satu kawasan dengan Pantai Goa Langir, di balik hutan dan tebing kars yang lebih sepi dari pantai utama. Mulut gua menghadap pantai berombak yang dibatasi dinding tebing tinggi; bagian dari terumbu karang purba yang terangkat (Geopark Bayah Dome).",
      deskripsi_en: "A hidden cave and beach in the Goa Langir area, behind forest and karst cliffs and quieter than the main beaches. The cave mouth faces a surf beach walled by tall cliffs; part of an uplifted ancient reef (Bayah Dome Geopark).",
      akses: "Masuk lewat gerbang Pantai Goa Langir; dari parkir jalan kaki menyusuri bibir pantai atau jalan setapak di balik tebing.",
      akses_en: "Enter through the Goa Langir Beach gate; from the car park walk along the shore or the footpath behind the cliffs.",
      tiket: "±Rp10.000/orang (tiket kawasan Goa Langir).", tiket_en: "About IDR 10,000/person (Goa Langir area ticket).",
      parkir: "Parkir Goa Langir: mobil Rp25.000, motor Rp5.000.", parkir_en: "Goa Langir parking: car IDR 25,000, motorbike IDR 5,000.",
      waktu: "Saat air surut dan cuaca cerah.", waktu_en: "At low tide in clear weather.",
      keamanan: "Bawa senter dan sebaiknya didampingi pemandu bila masuk gua (gelap & licin); ombak besar, hati-hati saat pasang.", keamanan_en: "Bring a torch and preferably a local guide inside the cave (dark & slippery); big waves, take care at high tide.",
      sinyal: "",
    },
    {
      id: "goa-seribu-candi", kredit: { nama: "Indonesia Kaya", lisensi: "©", url: "https://indonesiakaya.com/wp-content/uploads/2020/10/4__IMG_9952_Jangan_lupa_membawa_perlengkapan_seperti_senter_dan_alat_penerang_lainnya_saat_berada_di_gua_ini-1.jpg" }, geserIkon: [-75, -75], jenis: "goa", nama: "Goa Seribu Candi", nama_en: "Seribu Candi Cave", lokasi: [-6.9749685, 106.2916671],
      deskripsi: "Gua kars dengan banyak bentukan menyerupai candi yang terbentuk alami oleh pelapukan air. Pintu masuknya di bukit ±10 m di atas permukaan laut, disambut tebing hijau yang sejuk; dicapai setelah menyusuri pantai pasir putih yang panjang.",
      deskripsi_en: "A karst cave full of temple-like formations carved naturally by water. Its entrance sits on a hill about 10 m above sea level beside a cool green cliff, reached after a long walk along a white-sand beach.",
      akses: "Dekat Tepi Pantai Goa Langir (Google Maps: \"Goa Seribu Candi Sawarna\", 27GR+2M7). Dari Jl. Raya Sawarna–Bayah lewat jalan tanah di sisi Bukit Cariang atau lewat kawasan Pantai Goa Langir, menyusuri pantai lalu naik ke mulut gua; jalur masuk sulit.",
      akses_en: "Near the Goa Langir shore (Google Maps: \"Goa Seribu Candi Sawarna\", 27GR+2M7). From Jl. Raya Sawarna–Bayah take the dirt track beside Bukit Cariang or go through the Goa Langir Beach area, along the shore and up to the cave mouth; the way in is rough.",
      tiket: "±Rp10.000/orang (kawasan Goa Langir).", tiket_en: "About IDR 10,000/person (Goa Langir area).",
      parkir: "", waktu: "Pagi–siang saat cerah.", waktu_en: "Morning to midday on clear days.",
      keamanan: "Gua gelap: bawa senter dan gunakan pemandu. Jangan berenang di pantainya, ombak besar berbahaya.", keamanan_en: "The cave is dark: bring a torch and use a guide. Don't swim at the beach; the big waves are dangerous.",
      sinyal: "",
    },
    {
      id: "bukit-cariang", kredit: { nama: "detikcom", lisensi: "©", url: "https://akcdn.detik.net.id/community/media/visual/2021/02/03/dev-sawarna-desa-sejuta-pesona-untuk-liburan-akhir-tahun-anda.jpeg" }, geserIkon: [-10, 75], jenis: "bukit", nama: "Puncak Bukit Cariang", nama_en: "Bukit Cariang Peak", lokasi: [-6.9750099, 106.2954665],
      deskripsi: "Bukit dengan pemandangan garis pantai dan hamparan pasir putih Sawarna dari ketinggian. Suasana santai dengan jajanan lokal dan kelapa segar; tersedia toilet dan ramah anak.",
      deskripsi_en: "A hill overlooking Sawarna's coastline and white sand from above. Relaxed, with local snacks and fresh coconuts; toilets available and child-friendly.",
      akses: "Di sisi jalan raya Sawarna–Bayah antara Goa Langir dan Pantai Muara (27FW+X5W). Belum ada akses & parkir khusus kursi roda.",
      akses_en: "By the Sawarna–Bayah road between Goa Langir and Muara Beach (27FW+X5W). No wheelchair access or accessible parking yet.",
      tiket: "", parkir: "", waktu: "Setiap hari 09.00–16.00 WIB. Kontak: +62 878-0674-5080.", waktu_en: "Daily 09:00–16:00 WIB. Contact: +62 878-0674-5080.",
      keamanan: "", sinyal: "",
    },
    {
      id: "pantai-muara", jenis: "pantai", nama: "Pantai Muara", nama_en: "Muara Beach", lokasi: [-6.98021, 106.3019826],
      deskripsi: "Pertemuan sungai dan laut dengan hamparan pasir dan suasana pedesaan pesisir yang asri, salah satu spot terbaik menikmati matahari terbenam. Di sekitarnya ada Muara Sinta (Kampung Gempol II Barat) dengan gazebo, pendopo, penginapan, dan parkir yang bisa dimasuki mobil.",
      deskripsi_en: "Where the river meets the sea, with open sand and a peaceful coastal-village feel; one of the best sunset spots. Nearby Muara Sinta (Kampung Gempol II Barat) has gazebos, a pavilion, lodging and car-accessible parking.",
      akses: "±250 m dari Jl. Raya Sawarna–Bayah, ±3 menit jalan kaki: ke barat daya ±180 m lalu belok kiri ±75 m. Sebagian akses pantai Sawarna lewat jembatan gantung atau jalan desa sempit; area Muara Sinta bisa dimasuki mobil.",
      akses_en: "About 250 m from Jl. Raya Sawarna–Bayah, 3 minutes on foot: south-west about 180 m then left 75 m. Some Sawarna beaches are reached over suspension bridges or narrow lanes; the Muara Sinta area is car-accessible.",
      tiket: "Retribusi kawasan ±Rp5.000–10.000/orang.", tiket_en: "Area fee about IDR 5,000–10,000/person.",
      parkir: "Motor ±Rp5.000 · mobil ±Rp25.000.", parkir_en: "Motorbike about IDR 5,000 · car about IDR 25,000.",
      waktu: "Sore menjelang matahari terbenam saat cerah.", waktu_en: "Late afternoon before sunset on clear days.",
      keamanan: "Waspadai ombak pantai selatan.", keamanan_en: "Watch out for the south-coast waves.",
      sinyal: "",
    },
    {
      id: "surfing-spot", kredit: { nama: "Pesona Sawarna", lisensi: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Surfing_Sawarna,_2017.jpg" }, geserGambar: [78, -236], geserIkon: [10, -85], jenis: "spot", nama: "Surfing Spot Sawarna", nama_en: "Sawarna Surf Spot", lokasi: [-6.9895, 106.3080], // perkiraan: karang Ciantir, antara Pasir Putih & Tanjung Layar
      deskripsi: "Ombak karang (reef break) kiri yang panjang di depan Pantai Ciantir, konsisten ±150 hari setahun dengan tinggi sepinggang hingga 3× tinggi badan. Favorit peselancar menengah hingga mahir; sewa papan & pelatih ada di kawasan Ciantir.",
      deskripsi_en: "A long left-hand reef break off Ciantir Beach, consistent about 150 days a year, from waist-high to triple overhead. A favourite of intermediate to advanced surfers; board rental and coaches in the Ciantir area.",
      akses: "Lewat Pantai Ciantir (Pintu Masuk 1 atau 2).", akses_en: "Via Ciantir Beach (Entrance 1 or 2).",
      tiket: "Termasuk tiket Pantai Ciantir Rp10.000/orang.", tiket_en: "Included in the Ciantir Beach ticket, IDR 10,000/person.",
      parkir: "", waktu: "Musim kemarau Mei–Oktober (swell S/SW/W, angin timur laut).", waktu_en: "Dry season May–October (S/SW/W swell, north-east wind).",
      keamanan: "Tidak untuk pemula; dasar karang tajam terutama saat surut. Jangan berselancar sendirian.", keamanan_en: "Not for beginners; sharp reef bottom, especially at low tide. Don't surf alone.",
      sinyal: "",
    },
    {
      id: "karang-bodas", kredit: { nama: "Tripadvisor", lisensi: "©", url: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/09/f8/a8/3f/pantai-sawarna.jpg" }, geserIkon: [-30, -100], jenis: "pantai", nama: "Karang Bodas", nama_en: "Karang Bodas", lokasi: [-6.99568, 106.31005], // perkiraan: ujung paling selatan, timur Tanjung Layar
      deskripsi: "Hamparan karang putih (bodas = putih) di ujung paling selatan Desa Sawarna, sebelah timur Tanjung Layar. Tempat terbaik menikmati matahari terbit karena tidak terhalang bukit; populer untuk fotografi.",
      deskripsi_en: "A stretch of white rock (bodas = white) at the southernmost tip of Sawarna, east of Tanjung Layar. The best sunrise spot as no hills block the view; popular with photographers.",
      akses: "Dari Jl. Raya Sawarna–Bayah (dekat Warung Makan Khas Sunda Ibu Reja) lewat Cisuji 2 lalu Cileles ±2,0 km (±27 menit jalan kaki) sampai ujung selatan; atau menyusuri pantai ke timur dari Tanjung Layar.",
      akses_en: "From Jl. Raya Sawarna–Bayah (near Ibu Reja's Sundanese eatery) take Cisuji 2 then Cileles, about 2.0 km (27 minutes on foot) to the southern tip; or walk east along the shore from Tanjung Layar.",
      tiket: "", parkir: "", waktu: "Matahari terbit; saat air surut.", waktu_en: "Sunrise; at low tide.",
      keamanan: "Karang licin dan ombak kuat; jangan berdiri di tepi karang saat ombak besar.", keamanan_en: "Slippery rock and strong waves; stay off the rock edge in big swell.",
      sinyal: "",
    },
    {
      id: "goa-lalay", geserGambar: [-170, 110], geserIkon: [35, 95], jenis: "goa", nama: "Goa Lalay", nama_en: "Lalay Cave", lokasi: [-6.98027, 106.32866], // perkiraan: kaki Bukit Pasir Tangkil
      deskripsi: "Gua kars di kaki Bukit Pasir Tangkil, Kampung Cipanas; lalay (Sunda) = kelelawar. Stalaktit, stalagmit, dan sungai bawah tanah setinggi mata kaki–betis; panjang lebih dari 1 km, pengunjung umum disarankan sampai 200–400 m.",
      deskripsi_en: "A karst cave at the foot of Pasir Tangkil Hill, Kampung Cipanas; lalay is Sundanese for bat. Stalactites, stalagmites and an ankle-to-calf-deep underground stream; over 1 km long, visitors usually go 200–400 m in.",
      akses: "Dari Jl. Raya Sawarna–Bayah (dekat Sawarna Loka Karya Wisata) masuk Jl. Goa Lalay ±850 m, ±12 menit jalan kaki: ±140 m ke Jl. Goa Lalay, belok kiri ±400 m, tetap kiri ±90 m, lalu belok kiri ±240 m. Terakhir lewat pematang sawah & tepi sungai, turun tangga batu (±45°) ke mulut gua. Ada parkir sederhana, pusat informasi, musholla & warung.",
      akses_en: "From Jl. Raya Sawarna–Bayah (near Sawarna Loka Karya Wisata) take Jl. Goa Lalay, about 850 m or 12 minutes on foot: about 140 m to Jl. Goa Lalay, turn left 400 m, keep left 90 m, then turn left 240 m. Finally along paddy dikes and the river, down rocky steps (about 45°) to the cave mouth. Simple parking, info point, prayer room & food stalls.",
      tiket: "±Rp5.000/orang · helm & senter ±Rp10.000 · pemandu ±Rp20.000 (≤400 m) atau ±Rp100.000 (±2 km, maks. 10 orang).", tiket_en: "About IDR 5,000/person · helmet & torch about IDR 10,000 · guide about IDR 20,000 (up to 400 m) or IDR 100,000 (about 2 km, max 10 people).",
      parkir: "", waktu: "Setiap hari 07.00–17.30 WIB.", waktu_en: "Daily 07:00–17:30 WIB.",
      keamanan: "Wajib helm & senter (gelap total); sandal gunung/sepatu anti-selip karena berair dan licin.", keamanan_en: "Helmet & torch required (pitch dark); grippy sandals or shoes as it is wet and slippery.",
      sinyal: "",
    },
  ],
};
