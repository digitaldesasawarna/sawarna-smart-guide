/*
 * Muat ulang otomatis bila situs sudah diperbarui (pengguna, 8 Des 2026: HP masih menampilkan versi lama).
 * Tab HP yang dibiarkan terbuka sering dipulihkan dari memori tanpa memuat ulang halaman, sehingga skrip & data lama tetap
 * dipakai walau server sudah berisi versi baru. Saat halaman dibuka/kembali aktif, versi.json (tanpa cache) dibandingkan
 * dengan <meta name="versi-situs">; bila berbeda, halaman dimuat ulang sekali (dijaga sessionStorage agar tidak berulang
 * ketika CDN belum selesai menyebarkan versi baru). Versi ditulis tools/versi-aset.mjs.
 */
(function () {
  const kini = document.querySelector('meta[name="versi-situs"]')?.content;
  if (!kini || location.protocol === "file:") return;
  let sibuk = false, terakhir = 0;
  async function cek() {
    if (sibuk || Date.now() - terakhir < 20000) return;
    sibuk = true; terakhir = Date.now();
    try {
      const r = await fetch(`versi.json?t=${Date.now()}`, { cache: "no-store" });
      if (r.ok) {
        const { versi } = await r.json();
        let dicoba = null;
        try { dicoba = sessionStorage.getItem("sw-versi-dimuat"); } catch {}
        if (versi && versi !== kini && dicoba !== versi) {
          try { sessionStorage.setItem("sw-versi-dimuat", versi); } catch {}
          location.reload();
        }
      }
    } catch {}
    sibuk = false;
  }
  addEventListener("pageshow", cek);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") cek(); });
})();
