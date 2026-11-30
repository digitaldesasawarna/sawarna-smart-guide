/*
 * Pemberitahuan "sedang dikembangkan" (branch main sebelum rilis 6 Desember 2026).
 * Kartu tampil di setiap kunjungan sampai ditutup (diingat selama tab terbuka); label "Versi uji coba"
 * selalu ada di keterangan peta (pojok kanan bawah) dan di layar pembuka. Hapus file ini saat rilis.
 */
(function () {
  const el = document.getElementById("info-dev");
  if (!el) return;
  const { t } = window.I18N;
  const KUNCI = "sawarna-info-dev";
  let ditutup = false;
  try { ditutup = sessionStorage.getItem(KUNCI) === "1"; } catch { /* penyimpanan tidak tersedia: kartu tetap tampil */ }
  if (!ditutup) el.hidden = false;
  document.getElementById("btn-info-dev").addEventListener("click", () => {
    el.hidden = true;
    try { sessionStorage.setItem(KUNCI, "1"); } catch { /* abaikan */ }
  });
  const label = () => [window.petaDetail && window.petaDetail.map, window.petaBesar && window.petaBesar.map]
    .forEach((m) => m && m.attributionControl.setPrefix(`<span class="atrib-dev">${t("devSingkat")}</span>`));
  label();
  window.I18N.onChange(label);
})();
