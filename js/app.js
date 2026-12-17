/*
 * Sawarna Smart Guide — logika peta (docs/PRD.md F1–F6, F9; docs/DESIGN.md §3–4, §6).
 */
(function () {
  const PETA = window.PETA;
  const { config, kategori, batas, zona, label, ilustrasi, keselamatan } = PETA;
  const titik = PETA.titik.filter((x) => x.aktif !== false);
  const { t, d } = window.I18N;
  const esc = window.escHtml;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const kurangiGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ================================================================ peta dasar
  // CRS isometrik per arah pandang (parameter dari js/iso.js, dibuat tools/gen-ilustrasi.mjs)
  const ISO = window.ISO;
  const crsCache = {};
  function crsArah(a) {
    if (crsCache[a]) return crsCache[a];
    const { m: [A, B, C, D, E, F], w, h } = ISO.arah[a];
    const det = A * D - C * B;
    const projection = {
      project(ll) {
        const x = (ll.lng - ISO.barat) * ISO.U;
        const y = (ISO.mercN - Math.log(Math.tan(Math.PI / 4 + (ll.lat * Math.PI) / 360))) * ISO.KY;
        return L.point(A * x + C * y + E, B * x + D * y + F);
      },
      unproject(pt) {
        const X = pt.x - E, Y = pt.y - F;
        const x = (D * X - C * Y) / det, y = (-B * X + A * Y) / det;
        return L.latLng(((2 * Math.atan(Math.exp(ISO.mercN - y / ISO.KY)) - Math.PI / 2) * 180) / Math.PI, x / ISO.U + ISO.barat);
      },
      bounds: L.bounds([0, 0], [w, h]),
    };
    return (crsCache[a] = L.extend({}, L.CRS.Earth, {
      code: "SAWARNA-ISO-" + a, projection, infinite: true,
      transformation: new L.Transformation(1, 0, 1, 0),
      scale: (z) => ISO.S0 * Math.pow(2, z - 18),
      zoom: (sk) => 18 + Math.log(sk / ISO.S0) / Math.LN2,
    }));
  }
  // batas gambar (latlng) untuk arah tertentu: sudut gambar dikembalikan ke latlng
  const batasLatLng = (a, kotak) => {
    const crs = crsArah(a), { w, h } = ISO.arah[a], k = kotak || [0, 0, w, h];
    return L.latLngBounds([[k[0], k[1]], [k[2], k[1]], [k[2], k[3]], [k[0], k[3]]].map(([x, y]) => crs.projection.unproject(L.point(x, y))));
  };
  let arahAktif = config.arahAwal;
  // sudut kamera (tilt): pilihan dari js/iso.js, tiap pilihan punya set tile sendiri.
  // Bawaan = sudut saat ini ("sedang"); pilihan pengunjung diingat di perangkatnya saja.
  const MIRING = ISO.miring || [{ id: "sedang", akhiran: "" }];
  const MIRING_AWAL = ISO.miringAwal || "sedang";
  const KUNCI_MIRING = "sawarna-sudut-kamera";
  let miringAktif = (() => { try { const v = localStorage.getItem(KUNCI_MIRING); return MIRING.some((m) => m.id === v) ? v : MIRING_AWAL; } catch { return MIRING_AWAL; } })();
  // kunci tampilan = arah + akhiran sudut kamera, mis. "225" (bawaan) atau "225-t38"
  const kunci = (a = arahAktif, mr = miringAktif) => `${a}${(MIRING.find((m) => m.id === mr) || MIRING[0]).akhiran}`;
  // HP: satu tingkat lebih jauh agar semua marker kawasan (gambaran besar) muat di layar sempit
  const zoomAwalDasar = innerWidth < 768 ? config.zoomAwal - 1 : config.zoomAwal;
  // tampilan awal berpusat di tengah pulau (wilayah Ciantir); di HP seluruh pulau terlihat (zoom terjauh)
  const pusatAwal = PETA.pulau ? [PETA.pulau.reduce((t, q) => t + q[0], 0) / PETA.pulau.length, PETA.pulau.reduce((t, q) => t + q[1], 0) / PETA.pulau.length] : config.pusat;
  let zoomAwal = zoomAwalDasar;
  const norm = (v) => ((Math.round(v) % 360) + 360) % 360;
  const map = L.map("map", {
    center: pusatAwal,
    zoom: zoomAwal,
    crs: crsArah(kunci()),
    // zoom halus: berhenti tiap ¼ tingkat (roda mouse & cubit), tombol +/− tetap satu tingkat.
    // Tile ilustrasi ada di zoom bulat 16–19; di antaranya Leaflet memakai tile terdekat yang diskalakan.
    zoomSnap: 0.25,
    zoomDelta: 1,
    wheelPxPerZoomLevel: 110,
    wheelDebounceTime: 30,
    minZoom: config.zoomMin,
    maxZoom: config.zoomMaks,
    zoomControl: false,
    zoomAnimation: !kurangiGerak,
    fadeAnimation: !kurangiGerak,
    markerZoomAnimation: !kurangiGerak,
  });
  map.attributionControl.setPrefix(false);

  // Batas peta dihitung di ruang piksel gambar. maxBounds & getBoundsZoom Leaflet memakai kotak lintang/bujur
  // dan hanya dua sudutnya, sehingga salah pada proyeksi isometrik yang berputar (zoom & geser terkunci).
  // Tinggi layar HP berubah-ubah saat bilah alamat Chrome muncul/hilang; zoom minimum memakai tinggi terbesar
  // untuk lebar yang sama, agar peta tidak "melompat" (zoom dipaksa) setiap bilah alamat bergerak.
  let ukuranStabil = { x: 0, y: 0 };
  function aturZoomMin() {
    // gambar = pulau + awan di sekelilingnya: zoom terjauh = seluruh pulau muat di layar (di luar itu langit)
    const { w, h } = ISO.arah[kunci()], s0 = map.getSize();
    ukuranStabil = s0.x !== ukuranStabil.x ? { x: s0.x, y: s0.y } : { x: s0.x, y: Math.max(ukuranStabil.y, s0.y) };
    const s = ukuranStabil;
    let z = 18 + Math.log2((Math.min(s.x / w, s.y / h) * 1.05) / ISO.S0);
    z = Math.min(config.zoomMaks, Math.max(config.zoomMin, Math.ceil(z * 4) / 4));
    map.setMinZoom(z);
    if (map.getZoom() < z) map.setZoom(z);
  }
  // pusat peta dijaga agar layar tidak keluar dari gambar
  function jagaBatas() {
    if (map._popup && map.hasLayer(map._popup)) return; // biarkan peta bergeser agar kartu pop-up tidak terpotong
    const { w, h } = ISO.arah[kunci()], sk = map.options.crs.scale(map.getZoom()), s = map.getSize();
    const c = map.project(map.getCenter());
    const jepit = (v, uk, layar) => (uk <= layar ? uk / 2 : Math.min(uk - layar / 2, Math.max(layar / 2, v)));
    const x = jepit(c.x, w * sk, s.x), y = jepit(c.y, h * sk, s.y);
    if (menjagaBatas || (Math.abs(x - c.x) <= 1 && Math.abs(y - c.y) <= 1)) return;
    // panTo tanpa animasi memicu moveend seketika → jagaBatas terpanggil lagi; penjaga mencegah rekursi tanpa akhir
    menjagaBatas = true;
    try { map.panTo(map.unproject([x, y]), { animate: !kurangiGerak, duration: 0.3 }); } finally { menjagaBatas = false; }
  }
  let menjagaBatas = false;
  aturZoomMin();
  if (innerWidth < 768 && PETA.pulau) { zoomAwal = map.getMinZoom(); map.setView(pusatAwal, zoomAwal, { animate: false }); }
  map.on("resize", aturZoomMin);
  map.on("moveend", jagaBatas);
  // ukuran marker kawasan mengikuti zoom secara bertahap (CSS --skala-kw, transisi 250 ms selaras animasi zoom)
  function aturSkala() {
    const z = map.getZoom(), el = map.getContainer();
    // pin titik tetap kecil di semua zoom: saat diperbesar jaraknya melebar, bukan ukurannya, sehingga tidak bertumpuk
    el.style.setProperty("--skala-kw", Math.min(1.12, Math.max(0.86, 0.86 + (z - 16) * 0.14)).toFixed(3));
  }
  map.on("zoom", aturSkala);
  aturSkala();

  // Marker yang bisa difokus: Enter/Spasi membuka kartunya, diumumkan sebagai tombol (better-accessibility)
  const bisaKeyboard = (mk) => mk.on("add", () => {
    const el = mk.getElement();
    if (!el || el.dataset.kb) return;
    el.dataset.kb = "1";
    el.setAttribute("role", "button");
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); mk.fire("click", { latlng: mk.getLatLng() }); }
    });
  });

  // ---------- lapisan ilustrasi (8 arah pandang)
  const opsiTile = { arah: kunci(), noWrap: true, keepBuffer: 4, className: "ilustrasi", attribution: "Ilustrasi © KKN Sawarna · data © kontributor <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>" };
  // Tile hanya diminta di dalam gambar (dan kotak "inti" untuk zoom 19), dicek di ruang piksel:
  // opsi bounds Leaflet memakai kotak lintang/bujur yang salah pada proyeksi isometrik berputar.
  const TileIlustrasi = L.TileLayer.extend({
    _isValidTile(c) {
      const v = ISO.arah[this.options.arah], sk = ISO.S0 * Math.pow(2, c.z - 18), k = c.z >= 19 && v.inti ? v.inti : [0, 0, v.w, v.h];
      return c.x >= 0 && c.y >= 0 && (c.x + 1) * 256 > k[0] * sk && c.x * 256 < k[2] * sk && (c.y + 1) * 256 > k[1] * sk && c.y * 256 < k[3] * sk;
    },
  });
  // Tile zoom 20 hanya di sekitar pulau (js/tile-pulau.js); di luar itu lapisan zoom 19 di bawahnya yang tampil
  const TP = window.TILE_PULAU, polyPulau = {};
  const TilePulau = TileIlustrasi.extend({
    _isValidTile(c) {
      if (!TileIlustrasi.prototype._isValidTile.call(this, c)) return false;
      const k = this.options.arah;
      polyPulau[k] ||= TP.proyeksi(PETA.pulau, ISO, ISO.arah[k].m);
      return TP.tileAda(c.x, c.y, ISO.S0 * Math.pow(2, c.z - 18), polyPulau[k]);
    },
  });
  // Ketajaman: tiap lapisan aktif sejak zoom yang membuat tile-nya diperkecil, bukan diperbesar.
  // Catatan Leaflet: lapisan dibuang seluruhnya bila zoom peta < minZoom-nya (bukan zoom tile yang dibulatkan),
  // jadi minZoom lapisan 19 = 18,5 agar tampilan awal (18,75) memakai tile 19, bukan tile 18 diregangkan 1,7×.
  // Layar rapat (HP, devicePixelRatio ≥ 1,5) memakai tile 20 lebih awal. maxZoom dibulatkan ke atas: zoom 20,5 → tile 21.
  const layarRapat = (window.devicePixelRatio || 1) >= 1.5;
  const tileIlustrasi = [
    new TileIlustrasi(ilustrasi.tiles, { ...opsiTile, minNativeZoom: 16, maxNativeZoom: 18, maxZoom: Math.ceil(config.zoomMaks) }),
    new TileIlustrasi(ilustrasi.tiles, { ...opsiTile, minZoom: 18.5, minNativeZoom: 19, maxNativeZoom: 19, maxZoom: Math.ceil(config.zoomMaks) }),
    ...(TP && PETA.pulau ? [new TilePulau(ilustrasi.tiles, { ...opsiTile, minZoom: layarRapat ? 18.5 : 19.5, minNativeZoom: TP.ZOOM, maxNativeZoom: TP.ZOOM, maxZoom: Math.ceil(config.zoomMaks) })] : []),
  ];
  const aturBatasInti = () => {}; // batas tile kini dicek oleh TileIlustrasi._isValidTile

  // label nama tempat & zona
  const lapisLabel = L.layerGroup();
  function buatLabel() {
    lapisLabel.clearLayers();
    label.forEach((l) => lapisLabel.addLayer(L.marker(l.lokasi, {
      interactive: false, keyboard: false, zoomMin: l.zoomMin || 0,
      icon: L.divIcon({ className: `label-peta label-${l.tipe}`, iconSize: [0, 0],
        html: `<span>${esc(d(l, "teks"))}</span>` }),
    })));
    setTimeout(aturLabel);
  }
  function aturLabel() {
    const z = map.getZoom();
    lapisLabel.eachLayer((mk) => mk.getElement() && mk.getElement().classList.toggle("sembunyi", z < mk.options.zoomMin));
  }
  map.on("zoomend", aturLabel);

  L.layerGroup([...tileIlustrasi, lapisLabel]).addTo(map);

  // indikator memuat (garis ombak)
  const elMuat = $("muat");
  let memuat = 0;
  tileIlustrasi.forEach((tl) => {
    tl.on("loading", () => { memuat++; elMuat.hidden = false; });
    tl.on("load", () => { memuat = Math.max(0, memuat - 1); if (!memuat) elMuat.hidden = true; });
  });

  // ================================================================ kawasan (marker bertingkat per zoom)
  // Zoom jauh (< ZOOM_DETAIL): satu marker per kawasan mewakili isinya; titik di dalam kawasan disembunyikan.
  // Zoom dekat (>= ZOOM_DETAIL): marker kawasan hilang, titik detail di dalamnya muncul.
  const ZOOM_DETAIL = 18;
  const opsiPopup = { className: "popup-kartu", maxWidth: 300, minWidth: 240, autoPanPaddingTopLeft: [16, 130], autoPanPaddingBottomRight: [72, 84] };
  const dalamPoligon = ([la, ln], poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [ai, bi] = poly[i], [aj, bj] = poly[j];
      if (bi > ln !== bj > ln && la < ((aj - ai) * (ln - bi)) / (bj - bi) + ai) c = !c;
    }
    return c;
  };
  // titik keselamatan selalu tampil di semua zoom, tidak dirangkum ke kawasan
  const kawasanDari = (tt) => tt.kategori === "keselamatan" ? undefined : zona.find((z) => dalamPoligon([tt.lat, tt.lng], z.koordinat));
  const lapisKawasan = L.layerGroup().addTo(map);
  function buatKawasan() {
    lapisKawasan.clearLayers();
    zona.forEach((z) => {
      const isi = titik.filter((tt) => kawasanDari(tt) === z && aktif.has(tt.kategori)).length;
      const nama = d(z, "nama"), judul = isi ? `${nama}: ${t("jumlahTempat", { n: isi })}` : nama;
      // cukup ikon; nama kawasan tetap terbaca lewat judul (tooltip) & label aksesibel
      const mk = bisaKeyboard(L.marker(z.label, {
        title: judul, alt: nama, riseOnHover: true, zIndexOffset: 500,
        icon: L.divIcon({ className: "pin-kawasan", iconSize: [0, 0],
          html: `<div class="kw" style="--c:${z.warna};--ci:${z.warnaIkon || "#fff"}">${ikon(z.ikon || "toko")}</div>` }),
      }));
      mk.on("add", () => mk.getElement()?.setAttribute("aria-label", judul));
      if (isi && !z.tautan) mk.on("click", () => masukKawasan(z));
      else mk.bindPopup(() => buatPopupZona(z), opsiPopup);
      mk.addTo(lapisKawasan);
    });
  }
  function masukKawasan(z) {
    map.closePopup();
    map.flyTo(z.label, Math.max(ZOOM_DETAIL, map.getZoom()), { duration: kurangiGerak ? 0 : .6 });
    toast(t("menampilkan", { x: d(z, "nama") }));
  }
  // tingkat-dekat: pin kecil (warung, penginapan) baru berikon saat cukup dekat; sebelumnya titik berwarna kecil agar
  // deretan warung tidak tampak padat (permintaan pengguna, 4 Des 2026)
  const ZOOM_DEKAT = 19;
  const aturTingkat = () => {
    map.getContainer().classList.toggle("tingkat-detail", map.getZoom() >= ZOOM_DETAIL - 0.25);
    map.getContainer().classList.toggle("tingkat-dekat", map.getZoom() >= ZOOM_DEKAT - 0.25);
  };
  map.on("zoom", aturTingkat);
  aturTingkat();

  // ================================================================ pin titik
  // kecil: pin warung & penginapan per tempat (Legon Pari) — lebih kecil agar deretan warung tidak menutupi peta
  const ikonPin = (k, diKawasan, ikonKhusus, kecil) => L.divIcon({
    className: `${diKawasan ? "pin pin-dalam" : "pin"}${kecil ? " pin-kecil" : ""}`, iconSize: kecil ? [16, 16] : [22, 22], iconAnchor: kecil ? [8, 8] : [11, 11], popupAnchor: [0, kecil ? -10 : -13],
    html: `<div class="pin-bulat" style="--c:${k.warna}">${ikon(ikonKhusus || k.ikon)}</div>`, // ikonKhusus = tt.ikon (mis. pos kesehatan)
  });
  const grupKategori = {};
  Object.keys(kategori).forEach((id) => (grupKategori[id] = L.layerGroup().addTo(map)));
  const markerTitik = {};
  function buatPin() {
    Object.values(grupKategori).forEach((g) => g.clearLayers());
    titik.forEach((tt) => {
      const k = kategori[tt.kategori];
      if (!k) return console.warn("Kategori tidak dikenal:", tt.kategori);
      const mk = bisaKeyboard(L.marker([tt.lat, tt.lng], { icon: ikonPin(k, !!kawasanDari(tt), tt.ikon, tt.kecil), title: d(tt, "nama"), alt: d(tt, "nama"), riseOnHover: true }))
        .bindPopup(() => buatPopupTitik(tt, k), opsiPopup)
        .on("popupopen", () => mk.getElement()?.classList.add("dipilih"))
        .on("popupclose", () => mk.getElement()?.classList.remove("dipilih"))
        .addTo(grupKategori[tt.kategori]);
      markerTitik[tt.id] = mk;
    });
  }

  // Pin yang terlalu rapat di layar (mis. beberapa warung bersebelahan) digeser sedikit agar tidak saling menutupi;
  // garis tipis menunjuk ke titik aslinya. Dihitung ulang setiap peta selesai digeser/di-zoom atau filter berubah.
  function rapikanPin() {
    const terlihat = [];
    for (const [id, g] of Object.entries(grupKategori)) {
      if (!aktif.has(id) || !map.hasLayer(g)) continue;
      g.eachLayer((mk) => {
        const el = mk.getElement(); if (!el) return;
        el.style.removeProperty("--dx"); el.style.removeProperty("--dy"); el.classList.remove("pin-geser", "pin-sembunyi");
        if (el.classList.contains("pin-dalam") && !map.getContainer().classList.contains("tingkat-detail")) return;
        const p = map.latLngToContainerPoint(mk.getLatLng());
        const kecil = el.classList.contains("pin-kecil"), dekat = map.getContainer().classList.contains("tingkat-dekat");
        terlihat.push({ el, p, r: kecil ? (dekat ? 10 : 6) : 13, kecil, dekat, dipilih: el.classList.contains("dipilih") });
      });
    }
    terlihat.sort((a, b) => b.dipilih - a.dipilih || b.r - a.r || a.p.y - b.p.y); // pin terpilih & pin besar (fasilitas, keselamatan) lebih dulu
    const ditaruh = [];
    const bebas = (x, y, r) => ditaruh.every((q) => Math.hypot(q.x - x, q.y - y) >= q.r + r);
    for (const t of terlihat) {
      let x = t.p.x, y = t.p.y;
      if (!bebas(x, y, t.r)) {
        // pin kecil saat peta belum cukup dekat: yang bertabrakan disembunyikan saja (warung tetap terangkum di kawasan
        // UMKM) agar tidak tampak padat; saat dekat digeser ke tempat kosong terdekat (paling jauh 2 lingkar)
        let dapat = false;
        const maksCincin = t.kecil && !t.dekat ? 0 : t.kecil ? 2 : 3;
        for (let cincin = 1; cincin <= maksCincin && !dapat; cincin++) for (let i = 0; i < 12 && !dapat; i++) {
          const s = (i / 12) * Math.PI * 2 - Math.PI / 2, j = cincin * t.r * 1.9, cx = t.p.x + Math.cos(s) * j, cy = t.p.y + Math.sin(s) * j;
          if (bebas(cx, cy, t.r)) { x = cx; y = cy; dapat = true; }
        }
        if (!dapat && t.kecil) { t.el.classList.add("pin-sembunyi"); continue; }
      }
      if (x !== t.p.x || y !== t.p.y) {
        const dx = x - t.p.x, dy = y - t.p.y;
        t.el.classList.add("pin-geser");
        t.el.style.setProperty("--dx", `${dx.toFixed(1)}px`); t.el.style.setProperty("--dy", `${dy.toFixed(1)}px`);
        t.el.style.setProperty("--pj", `${Math.hypot(dx, dy).toFixed(1)}px`); t.el.style.setProperty("--sd", `${Math.atan2(dy, dx).toFixed(3)}rad`);
      }
      ditaruh.push({ x, y, r: t.r });
    }
  }
  map.on("zoomend moveend", rapikanPin);

  // ================================================================ filter
  const elFilter = $("filter");
  const semuaKat = Object.keys(kategori).filter((id) => titik.some((x) => x.kategori === id));
  const aktif = new Set(semuaKat);
  function buatChip() {
    elFilter.setAttribute("aria-label", t("filter"));
    elFilter.innerHTML = `<button type="button" class="chip" data-kat="*">${t("semua")}</button>` +
      semuaKat.map((id) => `<button type="button" class="chip" data-kat="${id}"><span class="titik" style="--c:${kategori[id].warna}"></span>${esc(d(kategori[id], "label"))}</button>`).join("");
    terapkanFilter();
  }
  function terapkanFilter() {
    Object.entries(grupKategori).forEach(([id, g]) => (aktif.has(id) ? map.addLayer(g) : map.removeLayer(g)));
    buatKawasan(); requestAnimationFrame(rapikanPin);
    elFilter.querySelectorAll(".chip").forEach((b) => {
      const id = b.dataset.kat;
      b.setAttribute("aria-pressed", String(id === "*" ? aktif.size === semuaKat.length : aktif.has(id) && aktif.size < semuaKat.length));
    });
  }
  const setFilter = (ids) => { aktif.clear(); ids.forEach((i) => aktif.add(i)); terapkanFilter(); };
  elFilter.addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    const id = b.dataset.kat;
    if (id === "*") return setFilter(semuaKat);
    if (aktif.size === semuaKat.length) setFilter([id]);
    else { aktif.has(id) ? aktif.delete(id) : aktif.add(id); if (!aktif.size) semuaKat.forEach((i) => aktif.add(i)); terapkanFilter(); }
  });

  // klik di dalam kartu (pop-up Leaflet menghentikan propagasi → fase capture; di HP kartu ada di lembar)
  document.addEventListener("click", (e) => {
    const fz = e.target.closest("[data-fokus-zona]");
    if (fz) {
      masukKawasan(zona.find((x) => x.id === fz.dataset.fokusZona));
    }
    if (e.target.closest("[data-wa-contoh]")) toast(t("waContoh"));
  }, true);

  // ================================================================ toast
  const elToast = $("toast");
  let tToast;
  function toast(pesan, lama = 2800) {
    elToast.textContent = pesan;
    elToast.classList.add("tampil");
    clearTimeout(tToast);
    tToast = setTimeout(() => elToast.classList.remove("tampil"), lama);
  }
  window.toast = toast; // dipakai juga js/sawarna.js

  // ================================================================ panel kecil (satu terbuka sekaligus)
  const PANEL = { "panel-arah": [$("btn-kompas"), $("btn-menu")] };
  const pemicuPanel = (id) => PANEL[id].find((b) => b.offsetParent) || PANEL[id][0]; // tombol yang sedang tampil
  function bukaPanel(id, buka) {
    Object.entries(PANEL).forEach(([pid, tombol]) => {
      const b = pid === id ? buka : false;
      $(pid).hidden = !b;
      tombol.forEach((btn) => btn.setAttribute("aria-expanded", String(b)));
    });
    if (buka) $(id).querySelector("button, input")?.focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const tp = e.target.closest("[data-tutup]");
    if (!tp) return;
    const id = tp.dataset.tutup;
    if ($(id)?.tagName === "DIALOG") $(id).close();
    else { bukaPanel(id, false); pemicuPanel(id).focus(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const terbuka = Object.keys(PANEL).find((pid) => !$(pid).hidden);
    if (terbuka) { bukaPanel(terbuka, false); pemicuPanel(terbuka).focus(); }
  });

  // ================================================================ arah pandang (8 arah, kunci 45°)
  const btnKompas = $("btn-kompas"), elRange = $("pa-range");
  btnKompas.innerHTML = ikonKompas();
  const arahKini = () => arahAktif;
  // ganti arah pandang = ganti sistem koordinat isometrik; pusat & zoom dipertahankan
  function terapkanCrs() {
    const pusat = map.getCenter(), z = map.getZoom();
    map.options.crs = crsArah(kunci());
    map.setView(pusat, z, { reset: true });
    aturZoomMin();
    jagaBatas();
  }
  function setArah(a) {
    a = (Math.round(norm(a) / 45) * 45) % 360;
    if (a === arahAktif) return perbaruiArah();
    arahAktif = a;
    gantiTampilan();
    perbaruiArah();
  }
  // tile & sistem koordinat mengikuti kunci tampilan (arah + sudut kamera)
  function gantiTampilan() {
    tileIlustrasi.forEach((tl) => (tl.options.arah = kunci()));
    aturBatasInti(kunci());
    terapkanCrs();
  }
  function setMiring(id) {
    if (id === miringAktif || !MIRING.some((m) => m.id === id)) return perbaruiMiring();
    miringAktif = id;
    try { localStorage.setItem(KUNCI_MIRING, id); } catch { /* penyimpanan tidak tersedia: pilihan berlaku sampai halaman ditutup */ }
    gantiTampilan();
    perbaruiMiring();
  }
  function buatMiring() {
    const nama = t("miringNama");
    $("pm-pilihan").innerHTML = MIRING.map((m) => `<button type="button" data-miring="${m.id}">${esc(nama[m.id] || m.id)}</button>`).join("");
    perbaruiMiring();
  }
  function perbaruiMiring() {
    $("pm-pilihan").querySelectorAll("[data-miring]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.miring === miringAktif)));
  }
  const selisih = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  void selisih;
  function buatPreset() {
    const nama = t("arahNama"), singkat = t("arahSingkat");
    $("pa-preset").innerHTML = nama.map((n, i) => `<button type="button" data-derajat="${i * 45}" aria-label="${n}, ${i * 45}°">${singkat[i]}</button>`).join("");
    perbaruiArah();
  }
  function perbaruiArah() {
    const b = arahKini(), i = Math.round(b / 45) % 8;
    elRange.value = b;
    $("pa-derajat").textContent = b + "°";
    $("pa-nama").textContent = t("menghadap", { x: t("arahNama")[i] });
    btnKompas.querySelector(".jarum").style.transform = `rotate(${-b}deg)`;
    btnKompas.setAttribute("aria-label", `${t("kompas")}: ${t("menghadap", { x: t("arahNama")[i] })}`);
    $("pa-preset").querySelectorAll("button").forEach((c) => c.setAttribute("aria-pressed", String(+c.dataset.derajat === b)));
  }
  elRange.addEventListener("change", () => setArah(+elRange.value));
  $("panel-arah").addEventListener("click", (e) => {
    const c = e.target.closest("[data-derajat]"), st = e.target.closest("[data-step]"), mr = e.target.closest("[data-miring]");
    if (mr) setMiring(mr.dataset.miring);
    if (c) setArah(+c.dataset.derajat);
    if (st) setArah(arahKini() + +st.dataset.step);
  });
  btnKompas.addEventListener("click", () => bukaPanel("panel-arah", $("panel-arah").hidden));
  $("btn-menu").addEventListener("click", () => bukaPanel("panel-arah", $("panel-arah").hidden));
  // tombol khusus HP di panel: kembali ke tampilan awal, Cara ke Sawarna (pengganti tombol yang dirampingkan)
  $("pa-awal").addEventListener("click", () => { bukaPanel("panel-arah", false); keAwal(); });
  $("pa-rute").addEventListener("click", () => { bukaPanel("panel-arah", false); bukaRute(null, $("btn-menu")); });
  btnKompas.addEventListener("dblclick", () => { bukaPanel("panel-arah", false); keAwal(); });
  function keAwal() {
    setMiring(MIRING_AWAL);
    setArah(config.arahAwal);
    map.flyTo(pusatAwal, zoomAwal, { duration: kurangiGerak ? 0 : .6 });
  }

  // ================================================================ zoom
  // tombol zoom bekerja pada peta yang sedang tampil (peta besar Sawarna atau peta detail)
  const petaAktif = () => (document.body.dataset.mode === "besar" && window.petaBesar ? window.petaBesar.map : map);
  $("btn-plus").addEventListener("click", () => petaAktif().zoomIn());
  $("btn-minus").addEventListener("click", () => petaAktif().zoomOut());

  // ================================================================ lokasi saya
  let posMarker, posAkurasi, lacak = false, pertama = true;
  const btnLokasi = $("btn-lokasi");
  const ikonSaya = (teks) => L.divIcon({ className: "saya", iconSize: [18, 18], iconAnchor: [9, 9],
    html: `<div class="saya-titik"></div>${teks ? `<div class="saya-label">${esc(teks)}</div>` : ""}` });
  btnLokasi.addEventListener("click", () => {
    if (lacak) {
      map.stopLocate(); lacak = false; btnLokasi.setAttribute("aria-pressed", "false");
      posMarker && map.removeLayer(posMarker); posAkurasi && map.removeLayer(posAkurasi);
      posMarker = posAkurasi = null; pertama = true;
      return;
    }
    lacak = true; btnLokasi.setAttribute("aria-pressed", "true");
    toast(t("lokasiCari"));
    map.locate({ watch: true, enableHighAccuracy: true });
  });
  map.on("locationfound", (e) => {
    if (!posMarker) {
      posAkurasi = L.circle(e.latlng, { radius: e.accuracy, color: "#3F6DA6", weight: 1, fillOpacity: .08, interactive: false }).addTo(map);
      posMarker = L.marker(e.latlng, { icon: ikonSaya(), zIndexOffset: 1000, keyboard: false }).addTo(map);
    } else { posMarker.setLatLng(e.latlng); posAkurasi.setLatLng(e.latlng).setRadius(e.accuracy); }
    if (pertama) {
      pertama = false;
      if (L.latLngBounds(batas).contains(e.latlng)) map.flyTo(e.latlng, 18, { duration: kurangiGerak ? 0 : .6 });
      else toast(t("lokasiLuar"));
    }
  });
  map.on("locationerror", () => { toast(t("lokasiGagal"), 4000); lacak = false; pertama = true; btnLokasi.setAttribute("aria-pressed", "false"); });

  // ================================================================ keselamatan (dialog)
  const dlgAman = $("panel-aman");
  const lapisEvak = L.layerGroup();
  const bendera = (w) => `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M7 25V4" stroke="#6B7A8F" stroke-width="1.6" stroke-linecap="round"/><path d="M8 5h13l-2.5 4.5L21 14H8z" fill="${w}"/></svg>`;
  function buatAman() {
    const k = keselamatan;
    $("aman-isi").innerHTML = `
      <section class="aman-bagian"><h3>${t("benderaJudul")}</h3>
        <ul class="bendera-daftar">${k.bendera.map((b) => `<li>${bendera(b.warna)}<p><b>${esc(d(b, "nama"))}</b><span>${esc(d(b, "arti"))}</span></p></li>`).join("")}</ul></section>
      <section class="aman-bagian"><h3>${t("arusJudul")}</h3><p class="aman-info">${esc(d(k, "arusBalik"))}</p></section>
      ${k.evakuasi ? `<section class="aman-bagian"><h3>${t("evakuasiJudul")}</h3><p>${esc(d(k.evakuasi, "teks"))}</p>
        ${k.evakuasi.jalur ? `<button type="button" class="tombol-teks" id="btn-evak">${ikon("lari")}<span>${t("tunjukkan")}</span></button>` : ""}</section>` : ""}
      <section class="aman-bagian"><h3>${t("nomorJudul")}</h3>
        <ul class="nomor-daftar">${k.nomor.map((n) => `<li><p class="nm"><b>${esc(d(n, "nama"))}</b><span>${n.nomor ? esc(n.nomor) : t("nomorMenyusul")}</span></p>${
          n.nomor ? `<a href="tel:${esc(n.nomor.replace(/[^\d+]/g, ""))}" aria-label="${esc(t("telepon", { x: d(n, "nama") }))}">${ikon("telepon")}</a>` : `<span class="kosong" aria-hidden="true">${ikon("telepon")}</span>`}</li>`).join("")}</ul></section>`;
    $("btn-evak")?.addEventListener("click", tunjukkanEvakuasi);
  }
  function gambarEvakuasi() {
    lapisEvak.clearLayers();
    const ev = keselamatan.evakuasi;
    L.polyline(ev.jalur, { color: "#fff", weight: 9, opacity: .9, lineCap: "round", lineJoin: "round", interactive: false }).addTo(lapisEvak);
    L.polyline(ev.jalur, { color: "#2E8B57", weight: 5, dashArray: "1 10", lineCap: "round", interactive: false }).addTo(lapisEvak);
    L.marker(ev.titikKumpul, { icon: ikonSaya(t("titikKumpul")), keyboard: false }).addTo(lapisEvak);
  }
  function tunjukkanEvakuasi() {
    dlgAman.close();
    const ev = keselamatan.evakuasi;
    gambarEvakuasi();
    lapisEvak.addTo(map);
    // flyToBounds memakai kotak lintang/bujur yang salah pada proyeksi isometrik → terbang ke tengah jalur
    map.flyTo(L.latLngBounds(ev.jalur).getCenter(), 18, { duration: kurangiGerak ? 0 : .8 });
    toast(t("evakuasiTampil"), 4000);
  }
  let pemicuAman = null;
  $("btn-aman").addEventListener("click", (e) => { pemicuAman = e.currentTarget; dlgAman.showModal(); });
  dlgAman.addEventListener("close", () => pemicuAman?.focus());
  dlgAman.addEventListener("click", (e) => { if (e.target === dlgAman) dlgAman.close(); }); // klik di luar lembar

  // ================================================================ riak saat ditekan
  document.addEventListener("pointerdown", (e) => {
    if (kurangiGerak) return;
    const el = e.target.closest(".fab, .chip");
    if (!el) return;
    el.classList.remove("riak"); void el.offsetWidth; el.classList.add("riak");
  });
  document.addEventListener("animationend", (e) => e.target.classList?.remove("riak"));

  // ================================================================ offline
  const elOff = $("tanda-offline");
  elOff.innerHTML = `${ikon("offline")}<span></span>`;
  function aturOnline(beriTahu) {
    elOff.hidden = navigator.onLine;
    elOff.querySelector("span").textContent = t("offline");
    if (beriTahu) toast(navigator.onLine ? t("onlinePesan") : t("offlinePesan"));
  }
  addEventListener("online", () => aturOnline(true));
  addEventListener("offline", () => aturOnline(true));

  // ================================================================ mode survei (?survei=1) — dihapus setelah survei
  const btnKoor = $("btn-koordinat");
  let modeKoor = false;
  if (params.get("survei") === "1") btnKoor.hidden = false;
  btnKoor.addEventListener("click", () => {
    modeKoor = !modeKoor;
    btnKoor.setAttribute("aria-pressed", String(modeKoor));
    map.getContainer().style.cursor = modeKoor ? "crosshair" : "";
    toast(modeKoor ? t("koordinatAktif") : t("koordinatMati"));
  });
  map.on("click", (e) => {
    if (!modeKoor) return;
    const teks = `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
    navigator.clipboard?.writeText(teks).catch(() => {});
    toast(`${t("koordinatDisalin")}: ${teks}`);
  });

  // ================================================================ cara ke Sawarna (rute dari kota asal ke tiap wisata)
  const RUTE = window.RUTE;
  const dlgRute = $("panel-rute");
  // bahasa Inggris → kemungkinan besar wisatawan mancanegara: asal bawaan = bandara (pengguna, 9 Des 2026)
  let ruteTujuan = RUTE?.tujuan[0].id, ruteAsal = (window.I18N.bahasa === "en" && RUTE?.asal.find((x) => x.mancanegara)?.id) || RUTE?.asal[0].id, pemicuRute = null;
  const duaBahasa = (pasangan) => (window.I18N.bahasa === "en" && pasangan[1]) || pasangan[0];
  function buatRute() {
    if (!RUTE) return;
    const tj = RUTE.tujuan.find((x) => x.id === ruteTujuan), as = RUTE.asal.find((x) => x.id === ruteAsal);
    const chip = (attr, id, label, aktif) => `<button type="button" class="chip" ${attr}="${id}" aria-pressed="${aktif}">${esc(label)}</button>`;
    // Google Maps: asal kosong = lokasi pengunjung saat ini; tujuan = koordinat (atau nama tempat bila belum ada)
    const ke = tj.lokasi ? `${tj.lokasi[0]},${tj.lokasi[1]}` : encodeURIComponent(`${tj.nama}, Sawarna, Bayah, Lebak, Banten`);
    const baris = (label, isi) => (isi ? `<div><dt>${label}</dt><dd>${esc(isi)}</dd></div>` : "");
    const tgl = new Intl.DateTimeFormat(window.I18N.bahasa === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(RUTE.diperbarui));
    $("rute-isi").innerHTML = `
      <section class="aman-bagian"><h3 id="rt-h-tujuan">${t("ruteTujuan")}</h3>
        <div class="rt-pilih" role="group" aria-labelledby="rt-h-tujuan">${RUTE.tujuan.map((x) => chip("data-rute-tujuan", x.id, d(x, "nama"), x.id === ruteTujuan)).join("")}</div></section>
      <section class="aman-bagian"><h3 id="rt-h-asal">${t("ruteAsal")}</h3>
        <div class="rt-pilih" role="group" aria-labelledby="rt-h-asal">${RUTE.asal.map((x) => chip("data-rute-asal", x.id, d(x, "nama"), x.id === ruteAsal)).join("")}</div>
        ${as.catatan ? `<p class="rt-catatan">${esc(d(as, "catatan"))}</p>` : ""}</section>
      <section class="aman-bagian"><h3>${ikon("arah")}${as.pribadi.judul ? esc(d(as.pribadi, "judul")) : t("rutePribadi")}</h3>
        <p>${esc(d(as.pribadi, "rute"))}</p><p class="rt-waktu">${ikon("jam")}<span>${esc(d(as.pribadi, "waktu"))}</span></p></section>
      <section class="aman-bagian"><h3>${ikon("bus")}${t("ruteUmum")}</h3>
        ${as.umum.map((o, i) => `<div class="rt-opsi"><h4>${as.umum.length > 1 ? `${t("ruteOpsi", { n: i + 1 })} · ` : ""}${esc(d(o, "judul"))}</h4>
          <ol>${o.langkah.map((l) => `<li>${esc(duaBahasa(l))}</li>`).join("")}</ol>
          ${o.sumber && o.sumber.length ? `<p class="rt-sumber-web">${t("ruteSumberWeb")}: ${o.sumber.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(" · ")}</p>` : ""}</div>`).join("")}</section>
      ${as.mancanegara && RUTE.mancanegara ? `<section class="aman-bagian rt-asing"><h3>${t("ruteTipsAsing")}</h3>
        <ul>${RUTE.mancanegara.tips.map((p) => `<li>${esc(duaBahasa(p))}</li>`).join("")}</ul>
        <div class="rt-tautan">${RUTE.mancanegara.tautan.map((l) => `<a class="tombol garis" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(d(l, "label"))}${ikon("luar")}</a>`).join("")}</div></section>` : ""}
      <section class="aman-bagian"><h3>${t("ruteLokal", { x: d(tj, "nama") })}</h3>
        <dl class="rt-dl">${baris(t("rtAkses"), d(tj, "akses"))}${baris(t("rtParkir"), d(tj, "parkir"))}${baris(t("rtTiket"), d(tj, "tiket"))}${baris(t("rtWaktu"), d(tj, "waktu"))}${baris(t("rtKeamanan"), d(tj, "keamanan"))}${baris(t("rtSinyal"), [d(tj, "sinyal"), t("infoWifiSingkat")].filter(Boolean).join(" "))}</dl>
        <a class="tombol utama rt-gmaps" href="https://www.google.com/maps/dir/?api=1&destination=${ke}" target="_blank" rel="noopener" aria-describedby="rt-gmaps-ket">${ikon("lokasi")}<span>${t("ruteGmaps")}</span>${ikon("luar")}</a>
        <p class="rt-ket" id="rt-gmaps-ket">${t("ruteGmapsKet")}</p></section>
      <section class="aman-bagian"><details class="rt-peringatan"><summary>${t("rutePeringatan")}</summary>
        <ul>${RUTE.peringatan.map((p) => `<li>${esc(duaBahasa(p))}</li>`).join("")}</ul></details></section>
      <p class="rt-sumber">${esc(t("ruteSumber", { x: tgl }))}</p>`;
  }
  $("rute-isi").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rute-tujuan], [data-rute-asal]");
    if (!b) return;
    const attr = b.hasAttribute("data-rute-tujuan") ? "data-rute-tujuan" : "data-rute-asal", id = b.getAttribute(attr);
    if (attr === "data-rute-tujuan") ruteTujuan = id; else ruteAsal = id;
    buatRute();
    $("rute-isi").querySelector(`[${attr}="${id}"]`)?.focus(); // fokus tetap di pilihan yang baru diketuk
  });
  function bukaRute(idTujuan, pemicu) {
    if (idTujuan && RUTE.tujuan.some((x) => x.id === idTujuan)) ruteTujuan = idTujuan;
    pemicuRute = pemicu || null;
    buatRute();
    dlgRute.showModal();
    dlgRute.querySelector(".lembar-isi").scrollTop = 0;
  }
  window.bukaRute = bukaRute;
  $("btn-rute").addEventListener("click", (e) => bukaRute(null, e.currentTarget));
  dlgRute.addEventListener("close", () => pemicuRute?.focus());
  dlgRute.addEventListener("click", (e) => { if (e.target === dlgRute) dlgRute.close(); }); // klik di luar lembar

  // ================================================================ bahasa
  const FAB = { "btn-aman": ["pelampung", "keselamatan"], "btn-lokasi": ["lokasi", "lokasi"],
    "btn-plus": ["plus", "perbesar"], "btn-minus": ["minus", "perkecil"], "btn-koordinat": ["koordinat", "koordinat"], "btn-menu": ["lapisan", "menuHp"] };
  Object.entries(FAB).forEach(([id, [ik]]) => ($(id).innerHTML = ikon(ik)));
  // tombol keselamatan bertulisan "Darurat" (ikon pelampung saja tidak dipahami semua pengunjung)
  $("btn-aman").insertAdjacentHTML("beforeend", '<span class="fab-teks" data-t="darurat">Darurat</span>');
  document.querySelectorAll("[data-tutup]").forEach((b) => (b.innerHTML = ikon("tutup")));
  document.querySelector('[data-step="-45"]').innerHTML = ikon("minus");
  document.querySelector('[data-step="45"]').innerHTML = ikon("plus");
  function terapkanBahasa() {
    document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
    Object.entries(FAB).forEach(([id, [, kunci]]) => $(id).setAttribute("aria-label", t(kunci)));
    document.querySelectorAll("[data-tutup]").forEach((b) => b.setAttribute("aria-label", t("tutup")));
    document.querySelector('[data-step="-45"]').setAttribute("aria-label", t("putarKiri"));
    document.querySelector('[data-step="45"]').setAttribute("aria-label", t("putarKanan"));
    elRange.setAttribute("aria-label", t("arahPandang"));
    $("muat").setAttribute("aria-label", t("memuat"));
    document.querySelector(".bahasa").setAttribute("aria-label", t("bahasa"));
    document.querySelectorAll("[data-bahasa]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bahasa === window.I18N.bahasa)));
    map.closePopup();
    buatChip(); buatPin(); buatLabel(); buatPreset(); buatMiring(); buatAman(); aturOnline(false);
    $("btn-rute").innerHTML = `${ikon("bus")}<span>${t("caraKeSawarna")}</span>`;
    $("pa-rute").innerHTML = `${ikon("bus")}<span>${t("caraKeSawarna")}</span>`;
    $("pa-awal").innerHTML = `${ikon("kompas")}<span>${t("tampilanAwal")}</span>`;
    if (dlgRute.open) buatRute();
    if (map.hasLayer(lapisEvak) && keselamatan.evakuasi?.jalur) gambarEvakuasi();
  }
  document.querySelector(".bahasa").addEventListener("click", (e) => {
    const b = e.target.closest("[data-bahasa]");
    if (b) window.I18N.set(b.dataset.bahasa);
  });
  window.I18N.onChange(terapkanBahasa);
  terapkanBahasa();

  // ================================================================ dibuka dari QR (?dari=gerbang)
  const dari = params.get("dari");
  const idQr = dari && (PETA.qr[dari] || dari);
  // cari di semua titik (juga yang tanpa pin, mis. warung tempat QR UMKM dipasang)
  const titikQr = idQr && PETA.titik.find((x) => x.id === idQr);
  if (titikQr) {
    map.setView([titikQr.lat, titikQr.lng], 18, { animate: false });
    L.marker([titikQr.lat, titikQr.lng], { icon: ikonSaya(`${t("andaDiSini")} · ${d(titikQr, "nama")}`), zIndexOffset: 900, keyboard: false, interactive: false }).addTo(map);
  }

  // ================================================================ layar pembuka (±1 detik, bisa dilewati)
  const elPembuka = $("pembuka");
  const mulai = performance.now();
  let pembukaSelesai = false;
  // Membuka peta Ciantir: mulai dari seluruh pulau lalu animasi zoom ke Pintu Masuk Ciantir 1 (gerbang utama).
  // Tautan QR (?dari=…) tidak dianimasikan: peta langsung berpusat di titik QR. "Kurangi gerakan": langsung tanpa animasi.
  let sudahSorot = false; // animasi ke Pintu Masuk 1 hanya sekali per kunjungan (bolak-balik peta tidak melompat lagi)
  function sorotPintuMasuk() {
    const tp = config.sorot ? { lat: config.sorot[0], lng: config.sorot[1] } : PETA.titik.find((x) => x.id === "pintu-masuk");
    if (!tp || params.has("dari") || sudahSorot) return;
    sudahSorot = true;
    const z = Math.min(config.zoomMaks, config.sorotZoom || 18.75);
    // pintu masuk di tepi pulau: pusatkan sedikit ke arah pantai agar pintu tampak di bagian bawah layar dan
    // jalan masuknya terlihat, bukan tebing di bawah pulau
    // config.sorotGeser: besar geseran ke arah pantai (bagian tinggi layar, bawaan 0,22); 0 = pintu tepat di tengah
    const geser = config.sorotGeser ?? 0.22;
    const titikPusat = () => { const p = map.project([tp.lat, tp.lng], z), pantai = map.project(pusatAwal, z), v = pantai.subtract(p);
      return map.unproject(p.add(v.multiplyBy(Math.min(1, (map.getSize().y * geser) / (v.distanceTo(L.point(0, 0)) || 1)))), z); };
    if (kurangiGerak) return map.setView(titikPusat(), z, { animate: false });
    map.setView(pusatAwal, map.getMinZoom(), { animate: false });
    setTimeout(() => map.flyTo(titikPusat(), z, { duration: 1.8, easeLinearity: 0.2 }), 350);
  }
  function tutupPembuka() {
    if (pembukaSelesai) return;
    pembukaSelesai = true;
    elPembuka.classList.add("selesai");
    if (params.has("peta") && document.body.dataset.mode === "detail") sorotPintuMasuk();
    // tautan QR/embed (?dari=…): posisi diterapkan ulang setelah peta tampil — saat app.js berjalan wadah peta detail
    // belum berukuran, sehingga zoom 18 tadi tertimpa zoom terjauh
    if (titikQr) map.setView([titikQr.lat, titikQr.lng], 18, { animate: false });
    setTimeout(() => elPembuka.remove(), 350);
  }
  elPembuka.addEventListener("pointerdown", tutupPembuka);
  addEventListener("keydown", tutupPembuka, { once: true });
  const minimal = kurangiGerak ? 500 : 1000;
  tileIlustrasi[0].once("load", () => setTimeout(tutupPembuka, Math.max(0, minimal - (performance.now() - mulai))));
  setTimeout(tutupPembuka, 2200); // batas atas bila tile lambat (sinyal lemah)

  // dipakai js/sawarna.js saat berpindah dari peta besar ke peta detail
  // sembunyi: dipanggil saat kembali ke peta besar (panel arah & kartu peta detail ditutup)
  window.petaDetail = { map, tampil() { map.invalidateSize(); aturZoomMin(); jagaBatas(); }, sorot: sorotPintuMasuk,
    sembunyi() { bukaPanel("panel-arah", false); map.closePopup(); } };
})();
