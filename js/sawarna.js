/*
 * Peta besar Sawarna (docs/DESIGN.md §4.14–4.15): halaman awal berisi pulau pesisir Sawarna dengan ikon khas
 * tiap wisata. Ketuk ikon → pop-up wisata (deskripsi, tiket, waktu terbaik, rute). "Lihat peta detail" membuka
 * peta detail (js/app.js); tombol "← Sawarna" kembali. Tautan dengan ?dari= / ?peta= langsung ke peta detail.
 */
(function () {
  const IS = window.ISO_SAWARNA, RUTE = window.RUTE;
  if (!IS || !RUTE) return;
  const { t, d } = window.I18N;
  const esc = window.escHtml;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const kurangiGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const VERSI_FOTO = "6"; // naikkan setiap foto wisata (assets/foto/wisata) diganti
  const VERSI = "sw10"; // naikkan setiap tile peta besar dirender ulang

  // ---------------------------------------------------------------- CRS isometrik peta besar (satu tampilan)
  const [A, B, C, D, E, F] = IS.m, det = A * D - C * B;
  const crs = L.extend({}, L.CRS.Earth, {
    code: "SAWARNA-BESAR", infinite: true,
    projection: {
      project(ll) {
        const x = (ll.lng - IS.barat) * IS.U, y = (IS.mercN - Math.log(Math.tan(Math.PI / 4 + (ll.lat * Math.PI) / 360))) * IS.KY;
        return L.point(A * x + C * y + E, B * x + D * y + F);
      },
      unproject(pt) {
        const X = pt.x - E, Y = pt.y - F, x = (D * X - C * Y) / det, y = (-B * X + A * Y) / det;
        return L.latLng(((2 * Math.atan(Math.exp(IS.mercN - y / IS.KY)) - Math.PI / 2) * 180) / Math.PI, x / IS.U + IS.barat);
      },
      bounds: L.bounds([0, 0], [IS.w, IS.h]),
    },
    transformation: new L.Transformation(1, 0, 1, 0),
    scale: (z) => IS.S0 * Math.pow(2, z - 18),
    zoom: (sk) => 18 + Math.log(sk / IS.S0) / Math.LN2,
  });

  const wisata = RUTE.tujuan.filter((w) => w.lokasi);
  const penting = (RUTE.penting || []).filter((w) => w.lokasi).map((w) => Object.assign(w, { penting: true })); // objek asli: ikut diperbarui js/info-sheet.js
  const pusat = [wisata.reduce((s, w) => s + w.lokasi[0], 0) / wisata.length, wisata.reduce((s, w) => s + w.lokasi[1], 0) / wisata.length];
  const map = L.map("peta-besar", {
    crs, center: pusat, zoom: 15, zoomSnap: 0.25, zoomDelta: 1, wheelPxPerZoomLevel: 110, minZoom: 13, maxZoom: 17.5,
    zoomControl: false, zoomAnimation: !kurangiGerak, fadeAnimation: !kurangiGerak, markerZoomAnimation: !kurangiGerak,
  });
  map.attributionControl.setPrefix(false);
  const TileBesar = L.TileLayer.extend({
    _isValidTile(c) { const sk = IS.S0 * Math.pow(2, c.z - 18); return c.x >= 0 && c.y >= 0 && c.x * 256 < IS.w * sk && c.y * 256 < IS.h * sk; },
  });
  new TileBesar(`${window.TILE_DASAR || "assets/tiles/"}sawarna/{z}/{x}/{y}.webp?v=${VERSI}`, { // awalan: js/tile-dasar.js
    minNativeZoom: Math.min(...IS.zooms), maxNativeZoom: Math.max(...IS.zooms), noWrap: true, keepBuffer: 3, className: "ilustrasi",
    attribution: "Ilustrasi © KKN Sawarna · data © kontributor <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>",
  }).addTo(map);

  // batas: zoom terjauh = seluruh pulau terlihat; pusat dijaga agar layar tidak keluar dari gambar
  let ukuranStabil = { x: 0, y: 0 }; // tinggi terbesar untuk lebar yang sama (bilah alamat HP tidak memicu lompatan zoom)
  function aturZoomMin() {
    const s0 = map.getSize();
    ukuranStabil = s0.x !== ukuranStabil.x ? { x: s0.x, y: s0.y } : { x: s0.x, y: Math.max(ukuranStabil.y, s0.y) };
    const s = ukuranStabil;
    const z = 18 + Math.log2((Math.min(s.x / IS.w, s.y / IS.h) * 0.7) / IS.S0); // boleh zoom out sampai seluruh gambar terlihat berbingkai langit (pengguna, 8 Des 2026)
    map.setMinZoom(Math.max(12, Math.ceil(z * 4) / 4));
  }
  function jagaBatas() {
    if (map._popup && map.hasLayer(map._popup)) return; // biarkan peta bergeser agar kartu pop-up tidak terpotong
    const sk = crs.scale(map.getZoom()), s = map.getSize(), c = map.project(map.getCenter());
    const jepit = (v, uk, layar) => (uk <= layar ? uk / 2 : Math.min(uk - layar / 2, Math.max(layar / 2, v)));
    const x = jepit(c.x, IS.w * sk, s.x), y = jepit(c.y, IS.h * sk, s.y);
    if (menjagaBatas || (Math.abs(x - c.x) <= 1 && Math.abs(y - c.y) <= 1)) return;
    // panTo tanpa animasi memicu moveend seketika → jagaBatas terpanggil lagi; penjaga mencegah rekursi tanpa akhir
    menjagaBatas = true;
    try { map.panTo(map.unproject([x, y]), { animate: !kurangiGerak, duration: 0.3 }); } finally { menjagaBatas = false; }
  }
  let menjagaBatas = false;
  map.on("moveend", jagaBatas);
  // ikon wisata mengecil saat jauh agar tidak saling menutupi, membesar bertahap saat didekati
  // --geser-iw: pengali geserIkon (wisata berdekatan): penuh saat peta jauh (zoom ≤15), hilang saat cukup dekat (≥16,75)
  // karena saat itu ikon sudah tidak bertumpuk dan bisa tampil tepat di lokasinya
  const aturSkalaIkon = () => {
    const z = map.getZoom(), s = Math.min(1.15, Math.max(0.45, 0.45 + (z - 13.5) * 0.26)), f = Math.min(1, Math.max(0, (16.75 - z) / 1.75));
    map.getContainer().style.setProperty("--skala-iw", s.toFixed(3));
    map.getContainer().style.setProperty("--geser-iw", (f * Math.max(s, 0.85)).toFixed(3));
  };
  map.on("zoom", aturSkalaIkon);

  // ---------------------------------------------------------------- ikon wisata + pop-up
  // bawah: ruang untuk deretan kartu wisata (#daftar-wisata)
  const opsiPopup = { className: "popup-kartu", maxWidth: 320, minWidth: 260, autoPanPaddingTopLeft: [16, 76], autoPanPaddingBottomRight: [72, 210] };
  const penanda = {}; // id wisata → marker
  const lapisIkon = L.layerGroup().addTo(map);
  // foto wisata: dari Google Sheets (tautan Drive, js/info-sheet.js → w.fotoSheet) bila ada, cadangan foto repo;
  // gagal dimuat → foto repo → ikon ilustrasi. w.fotoSheet === false ("-" di Sheet) = tanpa foto.
  const fotoRepo = (w) => (w.foto === false ? "" : w.foto || `assets/foto/wisata/${w.id}.webp?v=${VERSI_FOTO}`);
  const fotoDariSheet = (w) => typeof w.fotoSheet === "string";
  function imgFoto(w, atribut) {
    if (w.fotoSheet === false) return "";
    const utama = fotoDariSheet(w) ? w.fotoSheet : fotoRepo(w), cadangan = fotoDariSheet(w) ? fotoRepo(w) : "";
    if (!utama) return "";
    return `<img src="${esc(utama)}" ${cadangan ? `data-cadangan="${esc(cadangan)}"` : ""} ${atribut} referrerpolicy="no-referrer"
      onerror="var c=this.dataset.cadangan,k=this.parentNode.querySelector('.ktw-kredit');if(k)k.remove();if(c){this.removeAttribute('data-cadangan');this.src=c}else this.remove()">`;
  }
  function kartuWisata(w) {
    const ke = `${w.lokasi[0]},${w.lokasi[1]}`;
    const info = (label, isi) => (isi ? `<p class="kw-info"><b>${label}</b> ${esc(isi)}</p>` : "");
    return `<article class="kartu kt ktw" aria-label="${esc(d(w, "nama"))}">
      <figure class="ktw-gambar">${window.ikonWisata(w.id)}${imgFoto(w, `alt="${esc(d(w, "nama"))}" width="640" height="400" decoding="async"`)}${fotoDariSheet(w) || (w.fotoOleh && fotoRepo(w) && w.fotoSheet !== false)
        ? (w.fotoOleh ? `<figcaption class="ktw-kredit">${t("fotoOleh")} ${esc(w.fotoOleh)}</figcaption>` : "")
        : w.kredit && w.foto !== false ? `<figcaption class="ktw-kredit">${t("fotoOleh")} <a href="${esc(w.kredit.url)}" target="_blank" rel="noopener">${esc(w.kredit.nama)}</a> · ${esc(w.kredit.lisensi)}</figcaption>` : ""}</figure>
      <div class="kt-isi">
        <h2 class="kt-nama">${esc(d(w, "nama"))}</h2>
        ${d(w, "deskripsi") ? `<p class="kt-desk">${esc(d(w, "deskripsi"))}</p>` : ""}
        ${w.peta ? "" : info(t("rtAkses"), d(w, "akses"))}${info(t("rtTiket"), d(w, "tiket"))}${info(t("rtParkir"), d(w, "parkir"))}${info(t("rtWaktu"), d(w, "waktu"))}
        ${d(w, "tiket") ? `<p class="kw-catatan">${ikon("info")}<span>${esc(t("infoBayar"))}</span></p>` : ""}
        ${w.penting ? "" : `<p class="kw-catatan">${ikon("wifi")}<span>${esc(t("infoWifi"))}</span></p>`}
        ${w.peta ? `<button type="button" class="kw-tautan" data-rute-wisata="${esc(w.id)}">${ikon("bus")}<span>${t("caraKeSini")}</span></button>` : ""}
      </div>
      <div class="kt-aksi ktw-aksi">
        ${!w.penting && w.peta ? `<button type="button" class="tombol utama" data-peta-detail="${esc(w.peta)}">${ikon("kompas")}<span>${t("lihatPetaDetail")}</span></button>` : ""}
        <a class="tombol ${!w.penting && w.peta ? "garis" : "utama"}" href="https://www.google.com/maps/dir/?api=1&destination=${ke}" target="_blank" rel="noopener">${ikon("lokasi")}<span>${t("ruteGmaps")}</span></a>
        ${w.penting || w.peta ? "" : `<button type="button" class="tombol garis" data-rute-wisata="${esc(w.id)}">${ikon("bus")}<span>${t("caraKeSawarna")}</span></button>`}
        ${w.whatsapp ? `<a class="tombol garis wa" href="https://wa.me/${encodeURIComponent(w.whatsapp)}?text=${encodeURIComponent((window.PETA_CIANTIR || window.PETA).config.pesanWhatsApp[window.I18N.bahasa].replace("{nama}", d(w, "nama")))}" target="_blank" rel="noopener">${ikon("whatsapp")}<span>${t("whatsapp")}</span></a>` : ""}
      </div>
    </article>`;
  }
  // geserIkon [dx, dy]: ikon tampil bergeser dari lokasinya (wisata yang sangat berdekatan), dihubungkan garis penunjuk
  function htmlIkon(w, nama) {
    const [gx, gy] = w.geserIkon || [0, 0];
    const garis = gx || gy ? `<span class="iw-garis" style="width:calc(${Math.hypot(gx, gy).toFixed(1)}px * var(--geser-iw, 1));rotate:${(Math.atan2(gy, gx) * 180 / Math.PI).toFixed(1)}deg"></span><span class="iw-titik"></span>` : "";
    return `${garis}<div class="iw"${gx || gy ? ` style="--gx:${gx}px;--gy:${gy}px"` : ""}>${window.ikonWisata(w.id)}<span class="iw-nama">${esc(nama)}</span></div>`;
  }
  function buatIkon() {
    lapisIkon.clearLayers();
    // titik penting non-wisata (Kantor Desa, …): ikon & kartu yang sama, tanpa deretan kartu wisata/rute
    for (const w of [...wisata, ...penting]) {
      const nama = d(w, "nama");
      const mk = L.marker(w.lokasi, {
        title: nama, alt: nama, riseOnHover: true, keyboard: true,
        icon: L.divIcon({ className: w.penting ? "pin-wisata pin-penting" : "pin-wisata", iconSize: [0, 0], html: htmlIkon(w, nama) }),
      }).bindPopup(() => kartuWisata(w), opsiPopup);
      // dipasang sebelum addTo agar peristiwa "add" pertama ikut tertangkap (label aksesibel & keyboard)
      mk.on("add", () => {
        const el = mk.getElement();
        if (!el || el.dataset.kb) return;
        el.dataset.kb = "1"; el.setAttribute("role", "button"); el.setAttribute("aria-label", nama);
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); mk.openPopup(); } });
      });
      mk.on("popupopen", () => { mk.getElement()?.classList.add("dipilih"); tandaiKartu(w.id, true); })
        .on("popupclose", () => { mk.getElement()?.classList.remove("dipilih"); tandaiKartu(w.id, false); });
      penanda[w.id] = mk;
      mk.addTo(lapisIkon);
    }
  }
  // ---------------------------------------------------------------- deretan kartu foto wisata (bawah peta besar)
  // Pengunjung tidak perlu mencari ikon di peta: semua wisata ada di deretan ini (urutan js/rute.js, yang paling
  // ramai dulu); ketuk kartu = buka info wisata yang sama dengan ketuk ikon. Kartu berikutnya mengintip di tepi kanan
  // sebagai tanda deretan bisa digeser.
  // "Terdekat" (pengguna, 17 Des 2026): urutan diganti peringkat jarak garis lurus dari lokasi pengunjung, nomor
  // peringkat & jarak tampil di tiap kartu; ketuk lagi = kembali ke urutan bawaan.
  const dwIsi = $("dw-isi"), dwJudul = $("dw-judul"), btnDekat = $("dw-terdekat");
  let posSaya = null, mkSaya = null, mencari = false;
  function jarakM([la1, lo1], [la2, lo2]) {
    const r = Math.PI / 180, a = Math.sin(((la2 - la1) * r) / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.sqrt(a));
  }
  function teksJarak(m) {
    if (m < 1000) return `${Math.max(10, Math.round(m / 10) * 10)} m`;
    const km = m / 1000;
    return `${new Intl.NumberFormat(window.I18N.bahasa === "en" ? "en" : "id", { maximumFractionDigits: km < 10 ? 1 : 0 }).format(km)} km`;
  }
  function buatDaftar() {
    const daftar = posSaya ? wisata.map((w) => ({ w, m: jarakM(posSaya, w.lokasi) })).sort((a, b) => a.m - b.m) : wisata.map((w) => ({ w }));
    dwIsi.innerHTML = daftar.map(({ w, m }, i) => `<li><button type="button" class="dw-kartu" data-wisata="${esc(w.id)}"${m === undefined ? "" : ` aria-label="${esc(`${i + 1}. ${d(w, "nama")}, ${teksJarak(m)}`)}"`}>
      <span class="dw-foto">${window.ikonWisata(w.id)}${imgFoto(w, `alt="" width="240" height="120" loading="lazy" decoding="async"`)}${m === undefined ? "" : `<span class="dw-jarak" aria-hidden="true"><b>${i + 1}</b>${teksJarak(m)}</span>`}</span>
      <span class="dw-nama">${esc(d(w, "nama"))}</span></button></li>`).join("");
    dwJudul.dataset.t = posSaya ? "dwJudulDekat" : "dwJudul"; dwJudul.textContent = t(dwJudul.dataset.t);
    btnDekat.setAttribute("aria-pressed", String(!!posSaya));
    btnDekat.innerHTML = `${ikon("lokasi")}<span>${t(mencari ? "lokasiCari" : posSaya ? "dwUrutBawaan" : "dwTerdekat")}</span>`;
  }
  btnDekat.addEventListener("click", () => {
    if (mencari) return;
    if (posSaya) { posSaya = null; mkSaya && map.removeLayer(mkSaya); mkSaya = null; buatDaftar(); return; }
    if (!navigator.geolocation) { window.toast?.(t("lokasiGagal"), 4000); return; }
    mencari = true; btnDekat.setAttribute("aria-busy", "true"); buatDaftar();
    const selesai = () => { mencari = false; btnDekat.removeAttribute("aria-busy"); };
    navigator.geolocation.getCurrentPosition((p) => {
      selesai(); posSaya = [p.coords.latitude, p.coords.longitude];
      const ikonSaya = L.divIcon({ className: "saya", iconSize: [18, 18], iconAnchor: [9, 9], html: '<div class="saya-titik"></div>' });
      mkSaya = L.marker(posSaya, { icon: ikonSaya, zIndexOffset: 1000, keyboard: false, interactive: false }).addTo(map);
      buatDaftar(); dwIsi.scrollTo({ left: 0, behavior: kurangiGerak ? "auto" : "smooth" }); window.toast?.(t("dwGarisLurus"), 4000);
    }, () => { selesai(); buatDaftar(); window.toast?.(t("lokasiGagal"), 4000); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
  // tinggi deretan → --tinggi-dw: tombol "Cara ke Sawarna", tombol kanan & atribusi peta naik di atasnya
  const elDw = $("daftar-wisata");
  // ukuran layar (getBoundingClientRect/innerHeight) dibagi skala zoom halaman (CSS zoom 80% di laptop) agar jadi px CSS
  const skalaZoom = () => elDw.currentCSSZoom || parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
  const ukurDw = () => document.body.style.setProperty("--tinggi-dw", document.body.dataset.mode === "besar" ? `${Math.ceil((innerHeight - elDw.getBoundingClientRect().top) / skalaZoom())}px` : "0px");
  new ResizeObserver(ukurDw).observe(elDw); addEventListener("resize", ukurDw);
  new MutationObserver(ukurDw).observe(document.body, { attributes: true, attributeFilter: ["data-mode"] });
  // deretan bisa disembunyikan (peta lebih lega); pilihan diingat per perangkat
  const btnLipat = $("dw-lipat"), KUNCI_LIPAT = "sw-dw-tutup";
  let dwTutup = false;
  try { dwTutup = localStorage.getItem(KUNCI_LIPAT) === "1"; } catch {}
  function aturLipat() {
    elDw.classList.toggle("tertutup", dwTutup);
    btnLipat.setAttribute("aria-expanded", String(!dwTutup));
    btnLipat.innerHTML = `${ikon("lipat")}<span>${t(dwTutup ? "dwTampilkan" : "dwSembunyikan")}</span>`;
  }
  btnLipat.addEventListener("click", () => {
    dwTutup = !dwTutup; aturLipat();
    try { localStorage.setItem(KUNCI_LIPAT, dwTutup ? "1" : "0"); } catch {}
  });
  function tandaiKartu(id, on) { dwIsi.querySelector(`[data-wisata="${id}"]`)?.setAttribute("aria-current", on ? "true" : "false"); }
  dwIsi.addEventListener("click", (e) => {
    const b = e.target.closest("[data-wisata]"), mk = b && penanda[b.dataset.wisata];
    if (!mk) return;
    // pastikan ikon terlihat dulu (zoom tetap), lalu buka kartunya (HP: lembar bawah; laptop: pop-up)
    if (!map.getBounds().pad(-0.15).contains(mk.getLatLng())) map.panTo(mk.getLatLng(), { animate: false });
    mk.openPopup();
  });

  // kartu wisata bisa berada di lembar HP (di luar wadah peta) → dengarkan di dokumen
  document.addEventListener("click", (e) => {
    const r = e.target.closest("[data-rute-wisata]"), p = e.target.closest("[data-peta-detail]");
    if (r) { map.closePopup(); window.bukaRute?.(r.dataset.ruteWisata, $("btn-rute")); }
    if (p) { map.closePopup(); keDetail(p.dataset.petaDetail); }
  }, true);

  // ---------------------------------------------------------------- pindah peta besar ↔ peta detail
  const judul = document.querySelector(".header h1");
  function aturMode(mode, simpanRiwayat) {
    document.body.dataset.mode = mode;
    judul.dataset.t = mode === "besar" ? "judulBesar" : "judul";
    judul.textContent = judulMode(mode);
    $("btn-kembali").hidden = mode !== "detail";
    if (mode === "besar") { window.petaDetail?.sembunyi?.(); map.invalidateSize(); aturZoomMin(); } else { map.closePopup(); window.petaDetail?.tampil(); }
    if (simpanRiwayat) history.pushState({ mode }, "", mode === "detail" ? `?peta=${window.PETA_AKTIF_ID || "ciantir"}` : location.pathname);
  }
  // judul header peta detail: nama peta aktif (Pantai Ciantir / Tanjung Layar)
  const judulMode = (mode) => (mode === "besar" ? t("judulBesar") : d(window.PETA.config, "judul") || t("judul"));
  // satu halaman memuat satu peta detail (js/pilih-peta.js): peta detail lain dibuka dengan memuat ulang ?peta=<id>
  function keDetail(id) {
    if (id && id !== (window.PETA_AKTIF_ID || "ciantir")) {
      window.PINDAH_HALAMAN = true; // js/hp.js: jangan history.back() (membatalkan perpindahan halaman)
      location.href = `${location.pathname}?peta=${encodeURIComponent(id)}`; return;
    }
    aturMode("detail", true); window.petaDetail?.sorot?.(); // animasi zoom ke titik pembuka peta (Pintu Masuk 1 / batu layar)
  }
  function keBesar() {
    aturMode("besar", true);
    const ciantir = wisata.find((w) => w.peta === (window.PETA_AKTIF_ID || "ciantir")) || wisata.find((w) => w.peta);
    if (ciantir) map.setView(ciantir.lokasi, Math.max(map.getZoom(), 14.5), { animate: false });
  }
  $("btn-kembali").addEventListener("click", keBesar);
  addEventListener("popstate", (e) => aturMode(e.state?.mode || (new URLSearchParams(location.search).has("peta") ? "detail" : "besar"), false));

  // ---------------------------------------------------------------- bahasa & mulai
  function terapkanBahasa() {
    buatIkon(); buatDaftar(); aturLipat();
    judul.textContent = judulMode(document.body.dataset.mode);
    $("btn-kembali").innerHTML = `${ikon("kembali")}<span>Sawarna</span>`;
    $("btn-kembali").setAttribute("aria-label", t("kembaliSawarna"));
  }
  window.I18N.onChange(terapkanBahasa);
  // foto/teks baru dari Google Sheets (js/info-sheet.js): deretan kartu & kartu yang sedang terbuka ikut diperbarui
  // ("Foto oleh" tanpa tautan Drive = kredit untuk foto bawaan)
  addEventListener("info-sheet", () => { buatDaftar(); lapisIkon.eachLayer((mk) => { if (mk.isPopupOpen()) mk.getPopup().update(); }); });
  terapkanBahasa();
  window.petaBesar = { map, keDetail, keBesar };

  const langsungDetail = params.has("dari") || params.has("peta");
  aturMode(langsungDetail ? "detail" : "besar", false);
  history.replaceState({ mode: document.body.dataset.mode }, "", location.href);
  if (!langsungDetail) {
    aturZoomMin();
    // mulai di sekitar Ciantir–Tanjung Layar; HP sedikit lebih dekat (geser kiri-kanan menyusuri pantai)
    const awal = wisata.filter((w) => w.id === "ciantir" || w.id === "tanjung-layar");
    const tengah = awal.length ? [awal.reduce((s, w) => s + w.lokasi[0], 0) / awal.length, awal.reduce((s, w) => s + w.lokasi[1], 0) / awal.length] : pusat;
    map.setView(innerWidth < 768 ? tengah : pusat, Math.max(map.getMinZoom(), innerWidth < 768 ? 14.25 : 14), { animate: false });
  }
  map.on("resize", aturZoomMin);
  aturSkalaIkon();
})();
