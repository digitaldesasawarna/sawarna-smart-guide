/*
 * Awalan alamat tile peta (docs/DESIGN.md §4.19). Tile bisa dilayani dari situs ini sendiri ("assets/tiles/") atau
 * dari proyek Cloudflare Pages kedua khusus tile (repo sawarna-tiles, susunan folder sama dengan assets/tiles),
 * agar situs utama tetap di bawah batas 20.000 file. Ganti nilai di bawah setelah proyek tile aktif, mis.
 *   window.TILE_DASAR = "https://sawarna-tiles.pages.dev/";
 */
window.TILE_DASAR = "https://sawarna-tiles.pages.dev/"; // proyek Pages tile (repo digitaldesasawarna/sawarna-tiles)
