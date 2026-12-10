/*
 * Pengaman foto ringan (pengguna, 10 Des 2026): foto tidak bisa disimpan/disalin lewat menu klik kanan, tekan lama
 * di HP, atau diseret. Tidak mungkin dicegah 100% (screenshot, alat pengembang); ini hanya menyulitkan orang awam.
 * Hanya berlaku pada gambar (img) — teks tetap bisa diseleksi & disalin, peta tetap bisa digeser.
 */
(function () {
  const foto = (e) => e.target instanceof HTMLImageElement;
  document.addEventListener("contextmenu", (e) => { if (foto(e)) e.preventDefault(); }, true);
  document.addEventListener("dragstart", (e) => { if (foto(e)) e.preventDefault(); }, true);
})();
