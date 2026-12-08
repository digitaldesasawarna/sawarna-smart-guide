#!/usr/bin/env node
/*
 * Daftar id titik untuk parameter ?dari= (QR & embed) per peta pantai → docs/EMBED-TITIK.md
 *
 *   node tools/daftar-titik-embed.mjs      (jalankan ulang setiap data titik peta berubah)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
for (const f of ["js/data.js", "js/data-tanjung-layar.js", "js/data-legon-pari.js", "js/data-goa-langir.js", "js/data-karang-bokor.js"])
  vm.runInNewContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx);
const W = ctx.window;
const PETA = [
  ["ciantir", "Pantai Ciantir", W.PETA],
  ["tanjung-layar", "Tanjung Layar", W.PETA_TANJUNG_LAYAR],
  ["legon-pari", "Pantai Legon Pari (juga Karang Beureum & Karang Taraje)", W.PETA_LEGON_PARI],
  ["goa-langir", "Pantai Goa Langir", W.PETA_GOA_LANGIR],
  ["karang-bokor", "Pantai Karang Bokor (juga Jembatan Tanjung Beruk)", W.PETA_KARANG_BOKOR],
];
const URL = "https://sawarna-smart-guide.pages.dev/";
const nama = (k) => (W.PETA.kategori || {})[k]?.label || k;
let md = `# Daftar Titik untuk Parameter \`?dari=\`

Dibuat otomatis oleh \`tools/daftar-titik-embed.mjs\` dari data peta (${new Date().toISOString().slice(0, 10)}). Jangan disunting manual.

\`?dari=<id>\` membuka peta pantai langsung berpusat & diperbesar di titik itu, dengan penanda **"Anda di sini"**. Selalu pakai
bersama \`?peta=<id-peta>\` dari tabel ini (titik hanya dicari di peta pantai yang dibuka). Panduan lengkap: [EMBED.md](EMBED.md).

Contoh: \`${URL}?peta=karang-bokor&dari=pintu-masuk-karang-bokor\`

## Titik masuk yang disarankan untuk QR poster

| Peta (\`peta=\`) | Titik (\`dari=\`) | Nama |
|---|---|---|
`;
const masuk = [];
for (const [id, , P] of PETA) for (const t of P.titik.filter((x) => x.kategori === "akses" && x.aktif !== false)) masuk.push(`| \`${id}\` | \`${t.id}\` | ${t.nama} |`);
md += masuk.join("\n") + "\n";
md += `
Alias khusus Pantai Ciantir (QR yang sudah terpasang di lokasi): ${Object.entries(W.PETA.qr || {}).map(([k, v]) => `\`${k}\` → \`${v}\``).join(", ")}.

`;
for (const [id, judul, P] of PETA) {
  const t = P.titik.filter((x) => x.aktif !== false).sort((a, b) => (a.kategori + a.nama).localeCompare(b.kategori + b.nama, "id"));
  md += `## ${judul} — \`peta=${id}\` (${t.length} titik)\n\n| \`dari=\` | Nama | Kategori |\n|---|---|---|\n`;
  md += t.map((x) => `| \`${x.id}\` | ${x.nama} | ${nama(x.kategori)} |`).join("\n") + "\n\n";
}
fs.writeFileSync(path.join(AKAR, "docs", "EMBED-TITIK.md"), md);
console.log(`docs/EMBED-TITIK.md: ${PETA.map(([id, , P]) => `${id} ${P.titik.length}`).join(" · ")}`);
