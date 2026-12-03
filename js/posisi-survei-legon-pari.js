/* Dibuat oleh tools/gen-ilustrasi.mjs — posisi pin UMKM & penginapan dipaskan ke bangunannya di ilustrasi.
 * Hanya titik yang titik surveinya jatuh di luar jejak bangunannya. Jangan disunting; ubah data/survei-earth.json lalu buat ulang. */
(function () {
  const POSISI = {"warung-jajanan":[-6.9799603,106.3152103],"warung-nasi-uduk":[-6.9801962,106.3153659],"warung-jajanan-2":[-6.9802739,106.315288],"warung-elaa-anyun":[-6.981395,106.3156967],"penginapan-hk-lotto":[-6.9880281,106.3212357],"warung-ikan-bakar-umi-erum-pantai-legon-pari":[-6.9879968,106.3216327],"warung-3-bersaudara":[-6.9878723,106.3216777],"warung-mamah-ecin":[-6.9872868,106.3247082],"warung-empan-sopandi":[-6.9890434,106.3262958],"warung-jajanan-4":[-6.9813704,106.3155891],"warung-bensin":[-6.9811867,106.3153111],"jembatan-cisawarna":[-6.9816055,106.316442]};
  for (const t of window.PETA_LEGON_PARI.titik) if (POSISI[t.id]) { t.latSurvei = t.lat; t.lngSurvei = t.lng; [t.lat, t.lng] = POSISI[t.id]; }
})();
