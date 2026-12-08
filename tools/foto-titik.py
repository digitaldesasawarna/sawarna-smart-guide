"""
Foto tiap titik peta detail → js/foto-titik.js

    python tools/foto-titik.py

Foto disimpan di assets/foto/titik/<peta>/<id-titik>.webp (peta: ciantir, tanjung-layar, legon-pari, goa-langir, karang-bokor), diambil dari
dokumen Google "Titik Tempat" tim KKN (5–7 Des 2026; satu dokumen per pantai, foto dipasangkan ke titik peta lewat
koordinat & kemiripan nama). Skrip ini hanya mendaftar foto yang ada lalu menulis js/foto-titik.js, yang dimuat setelah
data peta dan mengisi `foto` tiap titik (js/popup.js menampilkannya di kartu titik). Jalankan ulang setelah menambah
atau mengganti foto, lalu node tools/versi-aset.mjs.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIR = ROOT / "assets" / "foto" / "titik"
VAR = {"ciantir": "PETA", "tanjung-layar": "PETA_TANJUNG_LAYAR", "legon-pari": "PETA_LEGON_PARI", "goa-langir": "PETA_GOA_LANGIR", "karang-bokor": "PETA_KARANG_BOKOR"}

foto = {}
for peta in VAR:
    d = DIR / peta
    if d.is_dir():
        foto[peta] = {f.stem: f"assets/foto/titik/{peta}/{f.name}" for f in sorted(d.glob("*.webp"))}

isi = f"""/* Dibuat oleh tools/foto-titik.py — foto tiap titik (assets/foto/titik/<peta>/<id>.webp). Jangan disunting. */
(function () {{
  const FOTO = {json.dumps(foto, ensure_ascii=False)};
  const VAR = {json.dumps(VAR)};
  for (const [peta, nama] of Object.entries(VAR)) {{
    const P = window[nama], f = FOTO[peta];
    if (!P || !f) continue;
    for (const t of P.titik) if (f[t.id] && !t.foto) t.foto = f[t.id];
  }}
}})();
"""
(ROOT / "js" / "foto-titik.js").write_text(isi, encoding="utf-8", newline="")
print("foto titik:", {k: len(v) for k, v in foto.items()})
