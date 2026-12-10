/*
 * Panel "Tentang" (pengguna, 10 Des 2026): profil singkat Desa Sawarna → peta wilayah (Google Maps) → kontak Kantor Desa
 * & Instagram KKN → tentang website ini (tim KKN UBHARA Jaya 2026). Dibuka dari tombol ⓘ di header atau logo Sawarna.
 * Peta Google Maps baru dimuat saat panel dibuka (tidak membebani pengunjung yang tidak membukanya).
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const dlg = $("panel-tentang"), isi = $("tentang-isi");
  if (!dlg || !isi) return;
  const { t } = window.I18N;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const VERSI_FOTO = "1"; // naikkan bila foto tentang/tim diganti

  // nama kelompok di satu tempat agar mudah dikoreksi
  const KELOMPOK = { id: "Kelompok 42 KKN UBHARA Jaya 2026", en: "Group 42, KKN UBHARA Jaya 2026" };
  const INSTAGRAM = "kkn42sawarna";
  const TIM = [
    ["assets/foto/tim/01-rasim.webp", "Rasim, S.T., M.Kom.", "Dosen Pembimbing Lapangan", "Field Supervisor"],
    ["assets/foto/tim/02-raihan-ariq-muzakki.webp", "Raihan Ariq Muzakki", "Ketua", "Team Leader"],
    ["assets/foto/tim/03-adhwa-ardista-khoirunisa.webp", "Adhwa Ardista Khoirunisa", "Sekretaris", "Secretary"],
    ["assets/foto/tim/04-muhammad-khairu-anbia.webp", "Muhammad Khairu Anbia", "Sekretaris", "Secretary"],
    ["assets/foto/tim/05-ahmad-dimas-ramadhan.webp", "Ahmad Dimas Ramadhan", "Bendahara", "Treasurer"],
    ["assets/foto/tim/06-muhammad-hafiz-fassya.webp", "Muhammad Hafiz Fassya", "Publikasi, Dekorasi & Dokumentasi", "Publication, Decoration & Documentation"],
    ["assets/foto/tim/07-muhammad-rafi.webp", "Muhammad Rafi", "Publikasi, Dekorasi & Dokumentasi", "Publication, Decoration & Documentation"],
    ["assets/foto/tim/08-fikri-zaki-abdallah.webp", "Fikri Zaki Abdallah", "Acara", "Events"],
    ["assets/foto/tim/09-ahmad-syauqi.webp", "Ahmad Syauqi", "Humas", "Public Relations"],
    ["assets/foto/tim/10-fazri-abdurrahman.webp", "Fazri Abdurrahman", "Logistik", "Logistics"],
  ];
  const TEKS = {
    id: {
      judul: "Tentang", tempat: "Kec. Bayah · Kab. Lebak · Banten",
      profilJudul: "Desa Wisata Sawarna",
      profil: [
        "Desa Sawarna berada di Kecamatan Bayah, Kabupaten Lebak, Banten, di pesisir selatan Pulau Jawa yang menghadap Samudra Hindia.",
        "Desa wisata ini dikenal dengan pantai berpasir putih dan ombak yang digemari peselancar, batu karang Tanjung Layar, gua karst seperti Goa Langir dan Goa Lalay, serta bukit dengan panorama laut. Warga menyambut wisatawan dengan homestay, warung, dan kuliner laut khas pesisir.",
      ],
      angka: [["18", "tempat wisata"], ["5", "peta pantai"], ["2", "bahasa"]],
      petaJudul: "Peta wilayah", petaBuka: "Buka di Google Maps",
      kontakJudul: "Kontak",
      kantor: "Kantor Desa Sawarna", alamat: "Jl. Raya Sawarna–Bayah, Desa Sawarna, Kec. Bayah, Kab. Lebak, Banten",
      jam: "Buka Senin–Jumat", arahKantor: "Petunjuk arah ke Kantor Desa",
      ig: "Instagram KKN",
      webJudul: "Tentang website ini",
      web: "Peta interaktif ini dibuat oleh {k} bersama Pemerintah Desa Sawarna, untuk membantu wisatawan menjelajah Sawarna dan mempromosikan desa wisata.",
      dpl: "Dosen Pembimbing Lapangan", tim: "Tim",
      kredit: "Data peta © kontributor OpenStreetMap · Ilustrasi © Tim KKN UBHARA 2026",
      diperbarui: "Info diperbarui {x}",
    },
    en: {
      judul: "About", tempat: "Bayah District · Lebak Regency · Banten",
      profilJudul: "Sawarna Tourist Village",
      profil: [
        "Sawarna Village lies in Bayah District, Lebak Regency, Banten, on the south coast of Java facing the Indian Ocean.",
        "The tourist village is known for its white-sand beaches and surf-friendly waves, the Tanjung Layar sail rocks, karst caves such as Goa Langir and Goa Lalay, and hills with ocean views. Residents welcome visitors with homestays, food stalls and coastal seafood.",
      ],
      angka: [["18", "attractions"], ["5", "beach maps"], ["2", "languages"]],
      petaJudul: "Village area map", petaBuka: "Open in Google Maps",
      kontakJudul: "Contact",
      kantor: "Sawarna Village Office", alamat: "Jl. Raya Sawarna–Bayah, Sawarna Village, Bayah, Lebak, Banten",
      jam: "Open Monday–Friday", arahKantor: "Directions to the Village Office",
      ig: "KKN Instagram",
      webJudul: "About this website",
      web: "This interactive map was made by {k} together with the Sawarna Village Government, to help visitors explore Sawarna and promote the tourist village.",
      dpl: "Field Supervisor", tim: "Team",
      kredit: "Map data © OpenStreetMap contributors · Illustration © KKN UBHARA 2026 team",
      diperbarui: "Info updated {x}",
    },
  };
  const ikon = (n) => window.ikon(n);
  const ganti = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");

  function bangun() {
    const b = window.I18N.bahasa === "en" ? "en" : "id", T = TEKS[b];
    const kantor = (window.RUTE?.penting || []).find((w) => w.id === "kantor-desa");
    const tgl = window.RUTE?.diperbarui ? new Intl.DateTimeFormat(b === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(window.RUTE.diperbarui)) : "";
    // tautan buka: pencarian wilayah desa; sematan: pusat kawasan wisata Sawarna (ll) pada zoom 13 agar seluruh desa terlihat
    const peta = `https://www.google.com/maps?q=${encodeURIComponent("Sawarna, Kec. Bayah, Kabupaten Lebak, Banten")}&hl=${b}`;
    const sematan = `https://www.google.com/maps/embed?pb=!1m10!1m8!1m3!1d32000!2d106.3000!3d-6.9700!3m2!1i400!2i300!4f13.1!5e0!3m2!1s${b}!2sid`;
    $("tentang-judul").textContent = T.judul;
    const [dpl, ...anggota] = TIM;
    isi.innerHTML = `
      <figure class="tt-sampul"><img src="assets/foto/tentang/sawarna.webp?v=${VERSI_FOTO}" alt="${esc(T.profilJudul)}" width="1200" height="675" decoding="async">
        <figcaption><b>${esc(T.profilJudul)}</b><span>${esc(T.tempat)}</span></figcaption></figure>
      <div class="tt-atas"><section class="tt-bagian">${T.profil.map((p) => `<p>${esc(p)}</p>`).join("")}
        <ul class="tt-angka">${T.angka.map(([n, k]) => `<li><b>${n}</b><span>${esc(k)}</span></li>`).join("")}</ul></section>
      <section class="tt-bagian"><h3>${esc(T.petaJudul)}</h3>
        <div class="tt-peta"><iframe src="${esc(sematan)}" title="${esc(T.petaJudul)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
        <a class="tt-tautan" href="${esc(peta)}" target="_blank" rel="noopener">${ikon("luar")}<span>${esc(T.petaBuka)}</span></a></section></div>
      <section class="tt-bagian"><h3>${esc(T.kontakJudul)}</h3>
        <div class="tt-kontak-baris"><div><div class="tt-kontak">${ikon("info")}<div><b>${esc(T.kantor)}</b><span>${esc(T.alamat)}</span><span class="tt-jam">${esc(T.jam)}</span></div></div>
        ${kantor ? `<a class="tombol garis" href="https://www.google.com/maps/dir/?api=1&destination=${kantor.lokasi[0]},${kantor.lokasi[1]}" target="_blank" rel="noopener">${ikon("lokasi")}<span>${esc(T.arahKantor)}</span></a>` : ""}</div>
        <a class="tt-kontak tt-ig" href="https://www.instagram.com/${INSTAGRAM}/" target="_blank" rel="noopener"><span class="tt-ig-ikon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></span><div><b>@${INSTAGRAM}</b><span>${esc(T.ig)}</span></div></a></div></section>
      <section class="tt-bagian"><h3>${esc(T.webJudul)}</h3>
        <div class="tt-logo"><img src="brand/logo/logo-lebak.png" alt="Kabupaten Lebak" height="56"><img src="brand/logo/logo-ubhara.png" alt="Universitas Bhayangkara Jakarta Raya" height="56"><img src="brand/logo/logo-kkn-42.png" alt="KKN" height="56"><img src="brand/logo/sawarna-mark-web.png" alt="Desa Wisata Sawarna" height="44"></div>
        <p>${esc(ganti(T.web, { k: KELOMPOK[b] }))}</p>
        <div class="tt-dpl"><img src="${dpl[0]}?v=${VERSI_FOTO}" alt="" width="400" height="500" loading="lazy" decoding="async"><div><span class="tt-peran">${esc(T.dpl)}</span><b>${esc(dpl[1])}</b></div></div>
        <h4 class="tt-subjudul">${esc(T.tim)}</h4>
        <ul class="tt-tim">${anggota.map(([f, n, id, en]) => `<li><img src="${f}?v=${VERSI_FOTO}" alt="" width="400" height="500" loading="lazy" decoding="async"><b>${esc(n)}</b><span>${esc(b === "en" ? en : id)}</span></li>`).join("")}</ul></section>
      <p class="tt-kaki">${esc(T.kredit)}${tgl ? ` · ${esc(ganti(T.diperbarui, { x: tgl }))}` : ""}</p>`;
  }

  let pemicu = null;
  function buka(e) { pemicu = e?.currentTarget || null; bangun(); dlg.showModal(); isi.scrollTop = 0; dlg.querySelector(".lembar-isi").scrollTop = 0; }
  $("btn-tentang")?.addEventListener("click", buka);
  $("btn-tentang-logo")?.addEventListener("click", buka);
  $("btn-tentang-pojok")?.addEventListener("click", buka);
  dlg.addEventListener("close", () => pemicu?.focus());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  function label() {
    const T = TEKS[window.I18N.bahasa === "en" ? "en" : "id"];
    for (const id of ["btn-tentang", "btn-tentang-logo"]) $(id)?.setAttribute("aria-label", T.judul);
    if ($("btn-tentang")) $("btn-tentang").innerHTML = ikon("info");
    if ($("btn-tentang-pojok")) $("btn-tentang-pojok").innerHTML = `${ikon("info")}<span>${T.judul}</span>`;
    if (dlg.open) bangun();
  }
  window.I18N.onChange(label);
  label();
  window.bukaTentang = buka;
})();
