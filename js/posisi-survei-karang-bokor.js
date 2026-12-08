/* Dibuat oleh tools/gen-ilustrasi.mjs — posisi pin UMKM & penginapan dipaskan ke bangunannya di ilustrasi.
 * Hanya titik yang titik surveinya jatuh di luar jejak bangunannya. Jangan disunting; ubah data/survei-earth.json lalu buat ulang. */
(function () {
  const POSISI = {"warung-mamah-ayang":[-6.9786133,106.2801431],"toilet-umum":[-6.9777418,106.2791533],"warung":[-6.9778458,106.2792579],"fotografer-karang-bokor":[-6.9778391,106.2789771]};
  for (const t of window.PETA_KARANG_BOKOR.titik) if (POSISI[t.id]) { t.latSurvei = t.lat; t.lngSurvei = t.lng; [t.lat, t.lng] = POSISI[t.id]; }
})();
