/*
 * Info wisata dari Google Sheets (pengguna, 10 Des 2026): pengelola desa mengubah tiket, parkir, jam, akses, dll. di
 * Spreadsheet, tanpa menyentuh kode. Peta membaca Sheet yang dipublikasikan sebagai CSV dan MENIMPA kolom teks di
 * window.RUTE (js/rute.js tetap menjadi data bawaan/cadangan).
 *
 * Pengaman agar salah isi tidak merusak peta:
 * - Sheet gagal dimuat / lambat (>6 detik) / bukan CSV → data bawaan dipakai apa adanya.
 * - Sel kosong → teks bawaan tetap; sel berisi "-" → baris info itu disembunyikan.
 * - Baris dengan id tak dikenal & kolom tak dikenal diabaikan; teks dipotong 600 huruf; semua teks di-escape saat tampil.
 * - Hasil terakhir yang berhasil disimpan di perangkat (localStorage), dipakai langsung saat kunjungan berikutnya
 *   dan saat sinyal hilang.
 * - Nomor WhatsApp UMKM (pengguna, 17 Des 2026): baris UMKM (warung, toko, sewa, penginapan di peta detail Ciantir)
 *   memakai kolom "WhatsApp" saja. Nomor 08…/+62…/62… dijadikan 62…; nomor tak sah diabaikan; "-" = tanpa WhatsApp.
 *   Isi HANYA dengan izin pemilik usaha.
 * Templat Sheet: docs/manual/templat-info-wisata.csv (dibuat `node tools/templat-sheet.mjs`).
 */
(function () {
  // Alamat CSV Sheet yang dipublikasikan: File → Bagikan → Publikasikan ke web → (lembar) → Nilai yang dipisahkan koma (.csv)
  // Kosong = fitur mati, peta hanya memakai js/rute.js.
  const ALAMAT_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRS3gH1s30aG2sH9bMxmU0nntwdtTfkRopkAHKIRzRzxszWiByR8tT5dtcaMVP2MMIiA6OTVyJqoY8R/pub?output=csv";

  const RUTE = window.RUTE;
  if (!RUTE) return;
  const KUNCI = "sw-info-sheet", MAKS = 600, BATAS_WAKTU = 6000;
  // judul kolom di Sheet (huruf kecil, tanpa spasi berlebih) → kunci data di RUTE
  const KOLOM = {
    "deskripsi": "deskripsi", "deskripsi (en)": "deskripsi_en",
    "tiket": "tiket", "tiket (en)": "tiket_en",
    "parkir": "parkir", "parkir (en)": "parkir_en",
    "waktu terbaik / jam buka": "waktu", "waktu terbaik / jam buka (en)": "waktu_en",
    "akses": "akses", "akses (en)": "akses_en",
    "keamanan": "keamanan", "keamanan (en)": "keamanan_en",
    "sinyal": "sinyal", "sinyal (en)": "sinyal_en",
    // foto lewat Google Drive (pengguna, 10 Des 2026): tautan berbagi file Drive + nama pemotret
    "foto (tautan drive)": "fotoDrive", "foto oleh": "fotoOleh",
    "whatsapp": "whatsapp",
  };
  // 08xx / +62 8xx / 62 8xx (spasi, titik, strip boleh) → "628xx"; selain nomor HP Indonesia → null
  function nomorWa(s) {
    let n = String(s || "").replace(/[\s.()-]/g, "").replace(/^\+/, "");
    if (n.startsWith("0")) n = "62" + n.slice(1);
    return /^628\d{7,12}$/.test(n) ? n : null;
  }
  // tautan berbagi Google Drive → gambar ukuran kartu dari Drive; tautan selain Drive ditolak (null)
  function fotoDrive(s) {
    if (!s) return null;
    const m = String(s).match(/^https:\/\/(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([A-Za-z0-9_-]{20,})/)
      || String(s).match(/^https:\/\/lh3\.googleusercontent\.com\/d\/([A-Za-z0-9_-]{20,})/);
    return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000` : null;
  }
  const semua = [...RUTE.tujuan, ...(RUTE.penting || [])];
  const perId = new Map(semua.map((w) => [w.id, w]));
  const bawaan = new Map(semua.map((w) => [w.id, Object.fromEntries(Object.values(KOLOM).map((k) => [k, w[k]]))]));
  // UMKM di peta detail Ciantir (js/data.js; js/pilih-peta.js menyimpannya di PETA_CIANTIR): hanya kolom WhatsApp
  const KATEGORI_UMKM = ["kuliner", "sewa", "penginapan"];
  const umkm = new Map(((window.PETA_CIANTIR || window.PETA)?.titik || [])
    .filter((tt) => KATEGORI_UMKM.includes(tt.kategori) && !perId.has(tt.id)).map((tt) => [tt.id, tt]));
  const waBawaan = new Map([...umkm].map(([id, tt]) => [id, tt.whatsapp]));
  const tglBawaan = RUTE.diperbarui;

  // CSV (RFC 4180): tanda kutip, "" di dalam kutip, baris baru di dalam sel
  function uraiCsv(teks) {
    const baris = [];
    let sel = "", row = [], kutip = false;
    for (let i = 0; i < teks.length; i++) {
      const c = teks[i];
      if (kutip) {
        if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; }
        else if (c === '"') kutip = false;
        else sel += c;
      } else if (c === '"') kutip = true;
      else if (c === ",") { row.push(sel); sel = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && teks[i + 1] === "\n") i++;
        row.push(sel); baris.push(row); row = []; sel = "";
      } else sel += c;
    }
    if (sel || row.length) { row.push(sel); baris.push(row); }
    return baris;
  }
  const bersih = (s) => String(s || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim().slice(0, MAKS);
  // tanggal: 9-12-2026, 09/12/2026 (hari dulu, gaya Indonesia) atau 2026-12-09 → "2026-12-09"
  function tanggal(s) {
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    let [y, bl, h] = m ? [m[1], m[2], m[3]] : [];
    if (!m && (m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) [h, bl, y] = [m[1], m[2], m[3]];
    if (!m) return null;
    const iso = `${y}-${String(bl).padStart(2, "0")}-${String(h).padStart(2, "0")}`, t = new Date(iso);
    return Number.isNaN(t.getTime()) || t.getMonth() + 1 !== +bl ? null : iso;
  }

  // CSV → { id: { kunci: teks } , _tgl }; null bila bukan Sheet info wisata
  function baca(teks) {
    const baris = uraiCsv(teks.replace(/^﻿/, ""));
    if (baris.length < 2) return null;
    const judul = baris[0].map((j) => bersih(j).toLowerCase());
    const iId = judul.indexOf("id");
    if (iId < 0) return null;
    const iTgl = judul.findIndex((j) => j.startsWith("diperbarui"));
    const hasil = {};
    let tgl = null;
    for (const r of baris.slice(1)) {
      const id = bersih(r[iId]);
      if (!perId.has(id) && !umkm.has(id)) continue;
      const isi = {};
      judul.forEach((j, i) => {
        const k = KOLOM[j]; let v = bersih(r[i]);
        if (k === "whatsapp" && v && v !== "-") v = nomorWa(v) || ""; // nomor tak sah: diabaikan (bawaan tetap)
        if (k && v && (perId.has(id) || k === "whatsapp")) isi[k] = v;
      });
      hasil[id] = isi;
      const t = iTgl >= 0 ? tanggal(bersih(r[iTgl])) : null;
      if (t && (!tgl || t > tgl)) tgl = t;
    }
    if (!Object.keys(hasil).length) return null;
    if (tgl) hasil._tgl = tgl;
    return hasil;
  }

  // terapkan di atas data bawaan (selalu mulai dari bawaan agar sel yang dikosongkan kembali ke teks asli)
  function terapkan(data) {
    for (const [id, w] of perId) {
      const asli = bawaan.get(id), isi = data[id] || {};
      for (const k of Object.values(KOLOM)) {
        if (!(k in isi)) { if (asli[k] === undefined) delete w[k]; else w[k] = asli[k]; }
        else if (isi[k] === "-") delete w[k];
        else w[k] = isi[k];
      }
      // fotoSheet: alamat gambar dari Drive (dipakai js/sawarna.js); "-" = tanpa foto (ikon); kosong/tidak sah = foto bawaan
      if (isi.fotoDrive === "-") w.fotoSheet = false;
      else { const f = fotoDrive(w.fotoDrive); if (f) w.fotoSheet = f; else delete w.fotoSheet; }
    }
    for (const [id, tt] of umkm) {
      const v = data[id]?.whatsapp, asli = waBawaan.get(id);
      if (v && v !== "-") tt.whatsapp = v;
      else if (v === "-" || !asli) delete tt.whatsapp;
      else tt.whatsapp = asli;
    }
    RUTE.diperbarui = data._tgl && data._tgl > tglBawaan ? data._tgl : tglBawaan;
  }

  // alamat uji hanya di komputer pengembang (?infocsv=…), agar tautan dari luar tidak bisa memasang info palsu
  const lokal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const alamat = (lokal && new URLSearchParams(location.search).get("infocsv")) || ALAMAT_CSV;
  if (!alamat) return;

  try { const simpan = JSON.parse(localStorage.getItem(KUNCI) || "null"); if (simpan?.alamat === alamat && simpan.data) terapkan(simpan.data); } catch {}

  const henti = new AbortController();
  const jeda = setTimeout(() => henti.abort(), BATAS_WAKTU);
  fetch(alamat, { signal: henti.signal, cache: "no-store" })
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((teks) => {
      const data = baca(teks);
      if (!data) throw new Error("isi bukan Sheet info wisata (kolom id tidak ada)");
      terapkan(data);
      try { localStorage.setItem(KUNCI, JSON.stringify({ alamat, waktu: Date.now(), data })); } catch {}
      window.INFO_SHEET = { status: "sheet", jumlah: Object.keys(data).filter((k) => k !== "_tgl").length };
      dispatchEvent(new Event("info-sheet")); // js/sawarna.js memperbarui deretan kartu (foto baru)
    })
    .catch((e) => { window.INFO_SHEET = { status: "bawaan", alasan: String(e.message || e) }; console.warn("Info wisata dari Sheet tidak dimuat, memakai data bawaan:", e); })
    .finally(() => clearTimeout(jeda));
})();
