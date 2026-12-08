/*
 * Memilih peta detail yang aktif sebelum js/app.js berjalan (docs/DESIGN.md §4.18).
 * ?peta=tanjung-layar → data js/data-tanjung-layar.js & proyeksi js/iso-tanjung-layar.js; selain itu Pantai Ciantir.
 * Satu halaman memuat satu peta detail; pindah ke peta detail lain = memuat ulang dengan ?peta=<id> (js/sawarna.js).
 */
(function () {
  const PETA_LAIN = { "tanjung-layar": ["PETA_TANJUNG_LAYAR", "ISO_TANJUNG_LAYAR"], "legon-pari": ["PETA_LEGON_PARI", "ISO_LEGON_PARI"], "goa-langir": ["PETA_GOA_LANGIR", "ISO_GOA_LANGIR"], "karang-bokor": ["PETA_KARANG_BOKOR", "ISO_KARANG_BOKOR"] };
  const id = new URLSearchParams(location.search).get("peta");
  window.PETA_CIANTIR = window.PETA;
  window.PETA.id = window.PETA.id || "ciantir";
  const lain = PETA_LAIN[id];
  if (lain && window[lain[0]] && window[lain[1]]) {
    window.PETA = window[lain[0]];
    window.ISO = window[lain[1]];
  }
  window.PETA_AKTIF_ID = window.PETA.id;
})();
