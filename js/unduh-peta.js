/*
 * Unduh peta (JPG) untuk dipakai tanpa sinyal (docs/DESIGN.md "Peta unduhan").
 * - Tombol unduh di header selalu ada: peta besar → peta Desa Sawarna, peta detail → peta Pantai Ciantir,
 *   mengikuti bahasa aktif (file dibuat tools/gen-peta-gambar.mjs → assets/unduh/peta-{ciantir|sawarna}-{id|en}.jpg).
 * - Pop-up tawaran unduh muncul SEKALI per perangkat, setelah pengunjung ±8 detik melihat salah satu peta pantai
 *   (bukan saat pertama membuka situs: pengunjung baru belum memilih tujuan dan tidak perlu dua pop-up beruntun).
 */
(function () {
  const { t } = window.I18N;
  const $ = (id) => document.getElementById(id);
  const btn = $("btn-unduh"), dlg = $("dialog-unduh"), unduhDlg = $("unduh-jpg"), unduhKw = $("unduh-kawasan");
  if (!btn || !dlg) return;
  const KUNCI = "sw-unduh-ditawarkan";
  const VERSI = "25"; // naikkan setiap gambar peta dibuat ulang

  function berkas() {
    const detail = document.body.dataset.mode === "detail", b = window.I18N.bahasa === "en" ? "en" : "id";
    const nama = detail ? (window.PETA_AKTIF_ID || "ciantir") : "sawarna";
    return {
      href: `assets/unduh/peta-${nama}-${b}.jpg?v=${VERSI}`,
      simpan: detail ? ({ "tanjung-layar": b === "en" ? "Tanjung-Layar-Map.jpg" : "Peta-Tanjung-Layar.jpg", "legon-pari": b === "en" ? "Legon-Pari-Beach-Map.jpg" : "Peta-Pantai-Legon-Pari.jpg", "goa-langir": b === "en" ? "Goa-Langir-Beach-Map.jpg" : "Peta-Pantai-Goa-Langir.jpg", "karang-bokor": b === "en" ? "Karang-Bokor-Beach-Map.jpg" : "Peta-Pantai-Karang-Bokor.jpg" }[nama]
          || (b === "en" ? "Ciantir-Beach-Map.jpg" : "Peta-Pantai-Ciantir.jpg"))
        : (b === "en" ? "Sawarna-Tourist-Map.jpg" : "Peta-Wisata-Sawarna.jpg"),
      label: t(detail ? ({ "tanjung-layar": "unduhTanjungLayar", "legon-pari": "unduhLegonPari", "goa-langir": "unduhGoaLangir", "karang-bokor": "unduhKarangBokor" }[nama] || "unduhCiantir") : "unduhSawarna"),
    };
  }
  // peta besar: dua pilihan unduhan — peta ilustrasi (7 pantai berpeta detail) & peta kawasan 2D (18 wisata, gaya peta
  // kawasan Desa Sawarna; pengguna 8 Des 2026). Tombol unduh di header membuka kartu pilihan, bukan langsung mengunduh.
  const besar = () => document.body.dataset.mode !== "detail";
  function perbarui() {
    const f = berkas(), b = window.I18N.bahasa === "en" ? "en" : "id";
    for (const a of [btn, unduhDlg]) { a.href = f.href; a.setAttribute("download", f.simpan); }
    btn.innerHTML = window.ikon("unduh");
    const label = besar() ? t("unduhPilih") : f.label;
    btn.setAttribute("aria-label", label); btn.title = label;
    unduhDlg.innerHTML = `${window.ikon("unduh")}<span>${t(besar() ? "unduhIlustrasi" : "unduhJpg")}</span>`;
    if (unduhKw) {
      unduhKw.hidden = !besar();
      unduhKw.href = `assets/unduh/peta-kawasan-sawarna-${b}.jpg?v=${VERSI}`;
      unduhKw.setAttribute("download", b === "en" ? "Sawarna-Area-Map.jpg" : "Peta-Kawasan-Desa-Wisata-Sawarna.jpg");
      unduhKw.innerHTML = `${window.ikon("unduh")}<span>${t("unduhKawasan")}</span>`;
    }
    $("unduh-nanti").hidden = besar() && dlg.dataset.pilih === "1";
    $("unduh-teks").textContent = t(besar() ? "unduhTeksPilih" : "unduhTeksCiantir"); // teks sama untuk semua peta detail
  }
  window.I18N.onChange(perbarui);
  new MutationObserver(perbarui).observe(document.body, { attributes: true, attributeFilter: ["data-mode"] });
  perbarui();

  // pop-up sekali per perangkat (localStorage bisa tidak tersedia: jendela privat → tetap tampil sekali per kunjungan)
  let sudah = false;
  try { sudah = localStorage.getItem(KUNCI) === "1"; } catch {}
  function tawarkan() {
    if (sudah || dlg.open || document.querySelector("dialog[open]")) return;
    sudah = true;
    try { localStorage.setItem(KUNCI, "1"); } catch {}
    perbarui();
    dlg.show(); // tidak modal: kartu kecil, peta tetap bisa dipakai (docs/DESIGN.md §4.16)
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && dlg.open) dlg.close(); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  $("unduh-nanti").addEventListener("click", () => dlg.close());
  unduhDlg.addEventListener("click", () => setTimeout(() => dlg.close(), 300));
  unduhKw?.addEventListener("click", () => setTimeout(() => dlg.close(), 300));
  // di peta besar tombol header membuka pilihan peta
  btn.addEventListener("click", (e) => {
    if (!besar()) return;
    e.preventDefault();
    if (dlg.open) { dlg.close(); return; }
    dlg.dataset.pilih = "1"; perbarui(); dlg.show();
    unduhDlg.focus({ preventScroll: true });
  });
  dlg.addEventListener("close", () => { delete dlg.dataset.pilih; $("unduh-nanti").hidden = false; });
  dlg.addEventListener("close", () => btn.focus({ preventScroll: true }));
  if (!sudah) {
    // tunggu pengunjung berada di peta pantai (mode detail) ±8 detik tanpa kartu/lembar/dialog lain yang terbuka
    // (kartu "Sedang dikembangkan" #info-dev hanya ada di branch main sebelum rilis)
    let lama = 0;
    const jeda = setInterval(() => {
      const lain = document.querySelector("dialog[open]") || !$("lembar-tempat")?.hidden || ($("info-dev") && !$("info-dev").hidden);
      lama = document.body.dataset.mode === "detail" && !lain ? lama + 500 : 0;
      if (lama >= 8000) { clearInterval(jeda); tawarkan(); }
      if (sudah) clearInterval(jeda);
    }, 500);
  }
})();
