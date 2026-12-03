/*
 * "Cara ke Sawarna" — panduan rute dari kota asal ke tiap tempat wisata.
 * Sumber: keterangan warga setempat (survei KKN, November 2026). Waktu & ongkos adalah PERKIRAAN;
 * periksa ulang sebelum rilis dan perbarui kolom `diperbarui`.
 * Teks dwibahasa: kolom biasa = Indonesia, akhiran _en = Inggris.
 * Deskripsi wisata: draf, perlu diperiksa tim/pokdarwis. Koordinat wisata: OpenStreetMap kecuali ditandai; `null` = belum ada → Google Maps mencari nama tempat.
 */
window.RUTE = {
  diperbarui: "2026-11-28",

  // ---------------------------------------------------------------- kota asal → Desa Sawarna
  asal: [
    {
      id: "jakarta", nama: "Jakarta", nama_en: "Jakarta",
      catatan: "Dari Bekasi, Tangerang, atau Serang, ikuti rute tol yang sama menuju Tol Serang–Rangkasbitung.",
      catatan_en: "From Bekasi, Tangerang or Serang, take the same toll route towards the Serang–Rangkasbitung toll road.",
      pribadi: {
        rute: "Tol Serang–Rangkasbitung, keluar di Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna. Jalan aspal mulus dan relatif stabil.",
        rute_en: "Serang–Rangkasbitung toll road, exit at Rangkasbitung → Gunung Kencana → Malingping → Bayah → Sawarna. Smooth, fairly stable asphalt.",
        waktu: "±5 jam · akhir pekan/libur panjang 6–7 jam", waktu_en: "About 5 hours · 6–7 hours on weekends/long holidays",
      },
      umum: [
        {
          judul: "KRL + DAMRI (paling nyaman)", judul_en: "Commuter train + DAMRI (most comfortable)",
          langkah: [
            ["KRL ke Stasiun Rangkasbitung.", "Commuter train (KRL) to Rangkasbitung Station."],
            ["Bus/Elf DAMRI KSPN dari luar Stasiun Rangkasbitung ke Bayah/Sawarna · berangkat 07.30 & 11.30 · ±3–4 jam · Rp60.000.", "DAMRI KSPN bus/minibus from outside Rangkasbitung Station to Bayah/Sawarna · departs 07:30 & 11:30 · about 3–4 hours · IDR 60,000."],
            ["Bila turun di Bayah: ojek atau angkot/Elf arah Cisolok ke Sawarna · 20–30 menit · ojek Rp20.000–30.000.", "If you get off in Bayah: motorbike taxi (ojek) or minibus towards Cisolok to Sawarna · 20–30 min · ojek IDR 20,000–30,000."],
          ],
        },
        {
          judul: "Bus dari Terminal Kalideres", judul_en: "Bus from Kalideres Terminal",
          langkah: [
            ["Bus PO Rudi (Rudi Jaya Kusumah) dari Terminal Kalideres ke Bayah · berangkat pagi–sore · 5–6 jam · Rp100.000–120.000.", "PO Rudi (Rudi Jaya Kusumah) bus from Kalideres Terminal to Bayah · departs morning–afternoon · 5–6 hours · IDR 100,000–120,000."],
            ["Dari Bayah: ojek atau angkot/Elf ke Sawarna · 20–30 menit · ojek Rp20.000–30.000.", "From Bayah: ojek or minibus to Sawarna · 20–30 min · ojek IDR 20,000–30,000."],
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
          judul: "DAMRI KSPN atau shuttle", judul_en: "DAMRI KSPN or shuttle",
          langkah: [
            ["Bus/Elf DAMRI KSPN dari luar Stasiun Rangkasbitung · berangkat 07.30 & 11.30 · ±3–4 jam · Rp60.000. Alternatif: shuttle BTM rute Rangkasbitung–Bayah (pesan lewat situs/aplikasi resmi BTM).", "DAMRI KSPN bus/minibus from outside Rangkasbitung Station · departs 07:30 & 11:30 · about 3–4 hours · IDR 60,000. Alternative: BTM shuttle on the Rangkasbitung–Bayah route (book via BTM's official site/app)."],
            ["Dari Bayah: ojek atau angkot/Elf ke Sawarna · 20–30 menit · ojek Rp20.000–30.000.", "From Bayah: ojek or minibus to Sawarna · 20–30 min · ojek IDR 20,000–30,000."],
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
          langkah: [
            ["Elf/L300 atau bus jurusan Bogor–Pelabuhan Ratu dari Terminal Baranangsiang.", "Minibus (Elf/L300) or bus to Pelabuhan Ratu from Baranangsiang Terminal."],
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
          langkah: [
            ["Elf Pelabuhan Ratu–Sawarna · 1–2 rit sehari sekitar 10.00–12.00 · ±1,5–2 jam · Rp25.000–35.000.", "Pelabuhan Ratu–Sawarna minibus · 1–2 trips a day around 10:00–12:00 · about 1.5–2 hours · IDR 25,000–35,000."],
            ["Bila tertinggal: Elf arah Bayah, turun di Simpang Ciawi/Cisolok, lanjut ojek. Elf umumnya berhenti beroperasi setelah pukul 15.00–16.00.", "If you miss it: minibus towards Bayah, get off at Simpang Ciawi/Cisolok, then ojek. Minibuses usually stop after 15:00–16:00."],
          ],
        },
      ],
    },
  ],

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
      parkir: "Mobil Rp25.000 (Parkir Mobil 1 & 2; Senin–Kamis juga di depan warung, lapang, atau homestay sesuai arahan). Motor tidak dikenai biaya parkir: biasanya parkir langsung di homestay atau di depan warung kawasan pantai.",
      parkir_en: "Cars IDR 25,000 (Car parks 1 & 2; Monday–Thursday also in front of stalls, on the field or at a homestay as directed). Motorbikes park free, usually right at the homestay or in front of the beach stalls.",
      parkirSingkat: "Mobil Rp25.000 · motor gratis", parkirSingkat_en: "Car IDR 25,000 · motorbike free", // untuk peta unduhan (JPG)
      tiket: "Rp10.000/orang, tiket terusan desa (berlaku juga untuk Tanjung Layar dan Legon Pari), dibayar di pos gerbang utama desa.",
      tiket_en: "IDR 10,000/person, village combined ticket (also valid for Tanjung Layar and Legon Pari), paid at the main village gate.",
      waktu: "", keamanan: "Relatif aman untuk anak dan lansia bila didampingi.", keamanan_en: "Fairly safe for children and older visitors when accompanied.",
      sinyal: "Sinyal cukup baik untuk beberapa operator besar.", sinyal_en: "Signal is fairly good for the major operators.",
    },
    {
      id: "tanjung-layar", nama: "Tanjung Layar", nama_en: "Tanjung Layar", lokasi: [-6.994269, 106.307067],
      peta: "tanjung-layar", // punya peta detail
      // akses, parkir & waktu tempuh dari tim KKN (2 Des 2026): satu pintu dengan Pantai Ciantir
      akses: "Satu pintu dengan Pantai Ciantir: di pertigaan dekat Pantai Ciantir lurus ke Ciantir, belok kiri ke Tanjung Layar (ada papan arah). Dari Parkir Mobil 1 & 2 atau dari Pintu Masuk 1 (Indomaret): ±24 menit jalan kaki, ±7 menit naik motor atau ojek (tarif ojek belum diketahui). Mobil bisa sampai Tempat Parkir Tanjung Layar dan parkir di depan warung saat sepi, kecuali Jumat–Minggu: mobil tidak boleh melewati jembatan gantung dan harus parkir di Parkir Mobil 1 & 2.",
      akses_en: "Same entrance as Ciantir Beach: at the junction near Ciantir Beach go straight for Ciantir, turn left for Tanjung Layar (there is a sign). From Car parks 1 & 2 or from Entrance 1 (Indomaret): about 24 minutes on foot, 7 minutes by motorbike or ojek (ojek fare not yet known). Cars can reach the Tanjung Layar parking and park in front of the stalls when it is quiet, except Friday–Sunday: cars may not cross the suspension bridge and must park at Car parks 1 & 2.",
      parkir: "Mobil Rp25.000 (sama dengan Ciantir). Motor tidak dikenai biaya parkir.", parkir_en: "Cars IDR 25,000 (same as Ciantir). Motorbikes park free.",
      parkirSingkat: "Mobil Rp25.000 · motor gratis", parkirSingkat_en: "Car IDR 25,000 · motorbike free",
      deskripsi: "Dua batu karang raksasa menjulang seperti layar kapal, ikon Sawarna. Paling indah dan aman didekati saat air laut surut.",
      deskripsi_en: "Two giant rocks rising like ship sails, Sawarna's icon. Best and safest to approach at low tide.",
      tiket: "Rp10.000/orang, sama dengan Pantai Ciantir (satu pintu), dibayar di loket Pintu Masuk 1 atau 2.", tiket_en: "IDR 10,000/person, same ticket as Ciantir Beach (one entrance), paid at the Entrance 1 or 2 ticket booth.",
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
      deskripsi: "Karang bertingkat seperti tangga (taraje) di ujung timur Teluk Legon Pari; ombak memecah di sela karang.",
      deskripsi_en: "Stepped rocks like a ladder (taraje) at the east end of Legon Pari bay, with waves breaking between them.",
      akses: "Dari Pantai Legon Pari ikuti jalan pantai ke ujung timur teluk.", akses_en: "From Legon Pari Beach follow the beach road to the east end of the bay.",
      parkir: "Sama dengan Pantai Legon Pari.", parkir_en: "Same as Legon Pari Beach.",
      tiket: "", waktu: "", keamanan: "Karang licin; jangan turun saat ombak besar.", keamanan_en: "Slippery rocks; stay off them in big waves.", sinyal: "",
    },
    {
      id: "goa-langir", nama: "Pantai Goa Langir", nama_en: "Goa Langir Beach", lokasi: [-6.975127, 106.29043],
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
      id: "karang-bokor", nama: "Pantai Karang Bokor", nama_en: "Karang Bokor Beach", lokasi: [-6.97797, 106.27875], // koordinat dari tim KKN
      deskripsi: "Pantai berkarang besar dengan deburan ombak, di tepi jalan raya Sawarna–Bayah.",
      deskripsi_en: "A beach of big rocks and crashing waves, right by the Sawarna–Bayah road.",
      akses: "Mobil dan motor bisa sampai parkir dekat lokasi di tepi jalan raya Sawarna–Bayah; lalu jalan kaki 3–5 menit.",
      akses_en: "Cars and motorbikes can reach the car park by the Sawarna–Bayah main road; then a 3–5 minute walk.",
      // tiket & parkir dari tim KKN (4 Des 2026): satu pintu dengan Jembatan Tanjung Beruk
      parkir: "Mobil Rp5.000 · motor Rp3.000.", parkir_en: "Car IDR 5,000 · motorbike IDR 3,000.",
      tiket: "Rp20.000/orang, satu tiket dengan Jembatan Tanjung Beruk (satu pintu masuk).", tiket_en: "IDR 20,000/person, one ticket with Tanjung Beruk Bridge (same entrance).",
      waktu: "", keamanan: "Relatif aman untuk anak dan lansia bila didampingi.", keamanan_en: "Fairly safe for children and older visitors when accompanied.",
      sinyal: "",
    },
    {
      // lokasi Tanjung Beruk dari Google Maps (4 Des 2026), ±650 m barat laut Karang Bokor; di luar cakupan utama,
      // dimasukkan karena satu pintu dengan Karang Bokor
      id: "tanjung-beruk", nama: "Jembatan Tanjung Beruk", nama_en: "Tanjung Beruk Bridge", lokasi: [-6.976225, 106.274278],
      geserIkon: [150, -30], // px (skala 1): saat peta jauh ikon digeser + garis penunjuk agar tidak menimpa Karang Bokor
      geserGambar: [0, 0], // peta unduhan JPG: cukup jarak, tidak perlu digeser
      deskripsi: "Jembatan di kawasan Tanjung Beruk, bersebelahan dengan Pantai Karang Bokor dan satu pintu masuk dengannya.",
      deskripsi_en: "A bridge in the Tanjung Beruk area, right next to Karang Bokor Beach and sharing its entrance.",
      akses: "Satu pintu dengan Pantai Karang Bokor: masuk dan parkir di Karang Bokor (tepi jalan raya Sawarna–Bayah), lalu jalan kaki ke jembatan.",
      akses_en: "Same entrance as Karang Bokor Beach: enter and park at Karang Bokor (by the Sawarna–Bayah road), then walk to the bridge.",
      parkir: "Mobil Rp5.000 · motor Rp3.000 (parkir Karang Bokor).", parkir_en: "Car IDR 5,000 · motorbike IDR 3,000 (Karang Bokor parking).",
      parkirSingkat: "Mobil Rp5.000 · motor Rp3.000", parkirSingkat_en: "Car IDR 5,000 · motorbike IDR 3,000",
      tiket: "Rp20.000/orang, satu tiket dengan Pantai Karang Bokor.", tiket_en: "IDR 20,000/person, one ticket with Karang Bokor Beach.",
      waktu: "", keamanan: "", sinyal: "",
    },
  ],
};
