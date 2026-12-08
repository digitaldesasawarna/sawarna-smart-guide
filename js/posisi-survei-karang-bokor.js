/* Dibuat oleh tools/gen-ilustrasi.mjs — posisi pin UMKM & penginapan dipaskan ke bangunannya di ilustrasi.
 * Hanya titik yang titik surveinya jatuh di luar jejak bangunannya. Jangan disunting; ubah data/survei-earth.json lalu buat ulang. */
(function () {
  const POSISI = {};
  for (const t of window.PETA_KARANG_BOKOR.titik) if (POSISI[t.id]) { t.latSurvei = t.lat; t.lngSurvei = t.lng; [t.lat, t.lng] = POSISI[t.id]; }
})();
