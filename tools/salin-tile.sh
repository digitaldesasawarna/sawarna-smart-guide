#!/usr/bin/env bash
# Menyalin tile peta (assets/tiles) ke repo tile terpisah (Cloudflare Pages kedua, docs/DESIGN.md §4.19) lalu commit.
#
#   bash tools/salin-tile.sh [folder-repo-tile]        (bawaan: ../../../sawarna-tiles dari akar repo utama)
#
# Susunan folder repo tile SAMA dengan assets/tiles, sehingga situs cukup mengganti awalan alamat tile
# (js/tile-dasar.js). Setelah skrip ini selesai, jalankan "git push" di folder repo tile.
set -euo pipefail
AKAR="$(cd "$(dirname "$0")/.." && pwd)"
TUJUAN="${1:-$(cd "$AKAR" && git rev-parse --path-format=absolute --git-common-dir | sed 's#/.git$##')/../sawarna-tiles}"
mkdir -p "$TUJUAN"
cd "$TUJUAN"
[ -d .git ] || git init -q -b main
# tile lama dibuang dulu agar tile yang sudah tidak dipakai (arah/zoom yang dihapus) ikut hilang
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name _headers ! -name index.html ! -name README.md -exec rm -rf {} +
cp -r "$AKAR/assets/tiles/." .
cat > _headers <<'EOF'
# tile tidak pernah berubah di alamat yang sama (versi diganti lewat ?v= di situs) → simpan lama di cache
/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: *
EOF
cat > index.html <<'EOF'
<!doctype html><meta charset="utf-8"><title>Tile peta Sawarna Smart Guide</title>
<p>Tile gambar peta untuk <a href="https://sawarna-smart-guide.pages.dev">sawarna-smart-guide.pages.dev</a>. Tidak untuk dibuka langsung.</p>
EOF
cat > README.md <<'EOF'
# sawarna-tiles

Tile gambar peta (WebP 256×256) untuk Sawarna Smart Guide, dipisah dari repo utama agar situs utama tetap di bawah
batas 20.000 file Cloudflare Pages. Jangan disunting manual: dibuat `tools/render-tiles.mjs` di repo
`sawarna-smart-guide`, lalu disalin dengan `bash tools/salin-tile.sh`.

Cloudflare Pages: framework **None**, build command **kosong**, build output directory **/**.
Ilustrasi © KKN Sawarna · data © kontributor OpenStreetMap.
EOF
git add -A
git commit -q -m "tile peta $(date +%Y-%m-%d)" || echo "tidak ada perubahan tile"
echo "file: $(git ls-files | wc -l) · folder: $TUJUAN"
