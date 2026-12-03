#!/usr/bin/env bash
# Menyalin tile peta (assets/tiles) ke repo tile terpisah (Cloudflare Pages kedua dst., docs/DESIGN.md §4.19) lalu commit.
#
#   bash tools/salin-tile.sh [folder-induk-repo-tile]   (bawaan: folder di samping repo utama, mis. ../sawarna-tiles)
#
# Pembagian folder per repo ada di tools/repo-tile.json (tiap proyek Pages maks. 20.000 file): sawarna-tiles berisi
# Ciantir, Tanjung Layar & peta besar; sawarna-tiles-2 berisi Legon Pari. Susunan folder SAMA dengan assets/tiles,
# sehingga situs cukup memakai awalan alamat di js/tile-dasar.js. Setelah selesai, jalankan "git push" di tiap repo tile.
set -euo pipefail
AKAR="$(cd "$(dirname "$0")/.." && pwd)"
INDUK="${1:-$(cd "$AKAR" && git rev-parse --path-format=absolute --git-common-dir | sed 's#/.git$##')/..}"
# daftar "nama-repo folder1 folder2 …" (folder "*" diganti semua folder yang tidak diambil repo lain)
DAFTAR="$(cd "$AKAR" && node -e '
const fs = require("fs"), cfg = JSON.parse(fs.readFileSync("tools/repo-tile.json", "utf8")).repo;
const semua = fs.readdirSync("assets/tiles", { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const diambil = cfg.filter((r) => r.folder !== "*").flatMap((r) => r.folder);
for (const r of cfg) console.log([r.nama, ...(r.folder === "*" ? semua.filter((f) => !diambil.includes(f)) : r.folder.filter((f) => semua.includes(f)))].join(" "));
')"
while read -r NAMA FOLDER; do
  TUJUAN="$INDUK/$NAMA"
  mkdir -p "$TUJUAN"
  (
    cd "$TUJUAN"
    [ -d .git ] || git init -q -b main
    # tile lama dibuang dulu agar tile yang sudah tidak dipakai (arah/zoom yang dihapus) ikut hilang
    find . -mindepth 1 -maxdepth 1 ! -name .git ! -name _headers ! -name index.html ! -name README.md -exec rm -rf {} +
    for f in $FOLDER; do cp -r "$AKAR/assets/tiles/$f" .; done
    cat > _headers <<'EOT'
# tile tidak pernah berubah di alamat yang sama (versi diganti lewat ?v= di situs) → simpan lama di cache
/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: *
EOT
    cat > index.html <<'EOT'
<!doctype html><meta charset="utf-8"><title>Tile peta Sawarna Smart Guide</title>
<p>Tile gambar peta untuk <a href="https://sawarna-smart-guide.pages.dev">sawarna-smart-guide.pages.dev</a>. Tidak untuk dibuka langsung.</p>
EOT
    cat > README.md <<EOT
# $NAMA

Tile gambar peta (WebP) untuk Sawarna Smart Guide, dipisah dari repo utama agar tiap proyek Cloudflare Pages tetap di
bawah batas 20.000 file. Isi: \`$FOLDER\`. Jangan disunting manual: dibuat \`tools/render-tiles.mjs\` di repo
\`sawarna-smart-guide\`, lalu disalin dengan \`bash tools/salin-tile.sh\` (pembagian di \`tools/repo-tile.json\`).

Cloudflare Pages: framework **None**, build command **kosong**, build output directory **/**.
Ilustrasi © KKN Sawarna · data © kontributor OpenStreetMap.
EOT
    git add -A
    git commit -q -m "tile peta $(date +%Y-%m-%d)" || echo "$NAMA: tidak ada perubahan tile"
    echo "$NAMA: $(git ls-files | wc -l) file · folder: $TUJUAN"
  )
done <<< "$DAFTAR"
