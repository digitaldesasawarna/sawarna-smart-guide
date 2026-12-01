/*
 * Penyesuaian HP (docs/DESIGN.md §4.17), dimuat sebelum js/app.js & js/sawarna.js:
 * 1. Kartu tempat/wisata di HP tampil sebagai LEMBAR BAWAH (potret) atau PANEL SAMPING (lanskap), bukan pop-up
 *    yang melayang di peta (sering terpotong header/tepi layar). Caranya: L.Layer#openPopup dialihkan ke lembar.
 * 2. Tombol Kembali Android menutup lembar/panel/dialog yang sedang terbuka lebih dulu (riwayat browser), baru
 *    kemudian berpindah peta (js/sawarna.js).
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const { t } = window.I18N;
  const mqHp = matchMedia("(max-width: 767px), (max-height: 559px)");
  const modeHp = () => mqHp.matches;
  window.modeHp = modeHp;

  // ---------------------------------------------------------------- lembar kartu (HP)
  const lembar = $("lembar-tempat"), isi = $("lembar-tempat-isi"), btnTutup = $("lembar-tempat-tutup");
  let sumber = null, pemicu = null;
  btnTutup.innerHTML = window.ikon("tutup");
  const aturLabel = () => btnTutup.setAttribute("aria-label", t("tutup"));
  aturLabel(); window.I18N.onChange(() => { aturLabel(); tutupLembar(); });

  function tandai(layer, on) {
    const el = layer?.getElement?.();
    if (!el) return;
    el.classList.toggle("dipilih", on);
    if (on) layer.fire("popupopen", { popup: layer._popup }); else layer.fire("popupclose", { popup: layer._popup });
  }
  function bukaLembar(layer) {
    const p = layer._popup;
    const html = typeof p._content === "function" ? p._content(layer) : p._content;
    if (sumber && sumber !== layer) tandai(sumber, false);
    layer._map?.closePopup?.(); // pop-up Leaflet (bila ada) ditutup, lembar menggantikannya
    sumber = layer;
    pemicu = document.activeElement;
    isi.innerHTML = typeof html === "string" ? html : "";
    if (typeof html !== "string" && html) isi.appendChild(html);
    isi.scrollTop = 0;
    const nama = isi.querySelector("[aria-label]")?.getAttribute("aria-label") || "";
    lembar.setAttribute("aria-label", nama);
    lembar.hidden = false;
    tandai(layer, true);
    requestAnimationFrame(() => {
      geserKeTerlihat(layer);
      btnTutup.focus({ preventScroll: true });
    });
  }
  function tutupLembar() {
    if (lembar.hidden) return;
    lembar.hidden = true;
    isi.innerHTML = "";
    if (sumber) tandai(sumber, false);
    sumber = null;
    if (pemicu && document.contains(pemicu)) pemicu.focus({ preventScroll: true });
    pemicu = null;
  }
  window.tutupLembarKartu = tutupLembar;
  btnTutup.addEventListener("click", tutupLembar);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !lembar.hidden) tutupLembar(); });
  // pin di bawah lembar digeser ke area peta yang terlihat (atas lembar di potret, kiri panel di lanskap)
  function geserKeTerlihat(layer) {
    const map = layer._map;
    if (!map || !layer.getLatLng) return;
    const p = map.latLngToContainerPoint(layer.getLatLng()), r = lembar.getBoundingClientRect(), s = map.getSize();
    const lanskap = r.left > 40; // panel samping
    const atasAman = 120;
    let dx = 0, dy = 0;
    if (lanskap) { const tepi = r.left - 24; if (p.x > tepi) dx = p.x - tepi / 2; }
    else { const bawah = r.top - 24; if (p.y > bawah || p.y < atasAman) dy = p.y - (atasAman + bawah) / 2; }
    if (dx || dy) map.panBy([dx, dy], { animate: !matchMedia("(prefers-reduced-motion: reduce)").matches, duration: 0.35 });
    void s;
  }

  // Semua kartu (pin, kawasan, wisata) memakai bindPopup; di HP pembukaannya dialihkan ke lembar
  const bukaAsli = L.Layer.prototype.openPopup;
  L.Layer.prototype.openPopup = function (latlng) {
    if (modeHp() && this._popup) { bukaLembar(this); return this; }
    return bukaAsli.call(this, latlng);
  };
  const tutupAsli = L.Map.prototype.closePopup;
  L.Map.prototype.closePopup = function (popup) { if (!popup) tutupLembar(); return tutupAsli.call(this, popup); };
  // ketuk peta (bukan pin) menutup lembar, seperti pop-up
  L.Map.addInitHook(function () { this.on("click", () => { if (modeHp()) tutupLembar(); }); });
  // HP ↔ laptop (mis. layar diputar di tablet): kartu yang terbuka ditutup agar tidak tampil di dua tempat
  mqHp.addEventListener?.("change", tutupLembar);

  // ---------------------------------------------------------------- tombol Kembali (riwayat) untuk lapisan terbuka
  // Lapisan yang diawasi: lembar kartu, panel arah, dan semua <dialog>. Saat lapisan terbuka, satu entri riwayat
  // ditambahkan; tombol Kembali menutup lapisan itu. Saat lapisan ditutup dengan tombol di layar, entri dibuang.
  let abaikanPop = 0;
  const terbuka = (el) => (el.tagName === "DIALOG" ? el.open : !el.hidden);
  const tutup = (el) => {
    if (el.tagName === "DIALOG") return el.close();
    if (el === lembar) return tutupLembar();
    el.querySelector("[data-tutup]")?.click();
  };
  const diawasi = () => [lembar, $("panel-arah"), ...document.querySelectorAll("dialog")].filter(Boolean);
  const sebelum = new Map();
  function periksa() {
    if (window.PINDAH_HALAMAN) return; // sedang pindah ke peta detail lain: riwayat tidak diutak-atik
    for (const el of diawasi()) {
      const kini = terbuka(el), lalu = sebelum.get(el) || false;
      if (kini === lalu) continue;
      sebelum.set(el, kini);
      if (kini) history.pushState({ ...(history.state || {}), lapis: el.id }, "", location.href);
      else if (history.state?.lapis === el.id) { abaikanPop++; history.back(); }
    }
  }
  const pengamat = new MutationObserver(periksa);
  const pasang = () => diawasi().forEach((el) => pengamat.observe(el, { attributes: true, attributeFilter: ["open", "hidden"] }));
  addEventListener("popstate", (e) => {
    if (abaikanPop) { abaikanPop--; return; }
    const lapis = e.state?.lapis;
    for (const el of diawasi()) if (terbuka(el) && el.id !== lapis) { sebelum.set(el, false); tutup(el); }
  });
  // dialog bisa dibuat setelah skrip ini (mis. dari modul lain): pasang setelah halaman siap
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", pasang); else setTimeout(pasang);
})();
