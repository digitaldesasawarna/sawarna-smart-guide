/*
 * Awalan alamat tile peta (docs/DESIGN.md §4.19). Tile bisa dilayani dari situs ini sendiri ("assets/tiles/") atau
 * dari proyek Cloudflare Pages kedua khusus tile (repo sawarna-tiles, susunan folder sama dengan assets/tiles),
 * agar situs utama tetap di bawah batas 20.000 file. Ganti nilai di bawah setelah proyek tile aktif, mis.
 *   window.TILE_DASAR = "https://sawarna-tiles.pages.dev/";
 */
window.TILE_DASAR = "https://sawarna-tiles.pages.dev/"; // proyek Pages tile (repo digitaldesasawarna/sawarna-tiles)
// proyek tile kedua (repo digitaldesasawarna/sawarna-tiles-2): peta detail baru (Legon Pari, …) karena proyek pertama hampir 20.000 file
window.TILE_DASAR_2 = "https://sawarna-tiles-2.pages.dev/";
// proyek tile ketiga (repo digitaldesasawarna/sawarna-tiles-3): Karang Bokor, karena proyek kedua ±18.100 file (8 Des 2026)
window.TILE_DASAR_3 = "https://sawarna-tiles-3.pages.dev/";
// uji lokal sebelum tile di-push: http://localhost:…/?peta=<id>&tilelokal → tile dari assets/tiles/ (hasil render-tiles)
if (typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has("tilelokal")) window.TILE_DASAR = window.TILE_DASAR_2 = window.TILE_DASAR_3 = "assets/tiles/";
