/*
 * Tile zoom 20 hanya ada di sekitar pulau Ciantir (laut kosong di sudut gambar tidak dirender, agar jumlah file
 * tetap di bawah batas Cloudflare Pages). Dipakai bersama oleh js/app.js (tile mana yang diminta) dan
 * tools/render-tiles.mjs (tile mana yang dirender), jadi keduanya selalu sepakat.
 */
(function (w) {
  const merc = (la) => Math.log(Math.tan(Math.PI / 4 + (la * Math.PI) / 360));
  const PAD = 48; // unit peta: tebing, bayangan, dan ombak di tepi pulau

  // poligon pulau (lat/lng) → unit layar isometrik satu arah pandang
  function proyeksi(pulau, iso, m) {
    const [A, B, C, D, E, F] = m;
    return pulau.map(([la, ln]) => {
      const x = (ln - iso.barat) * iso.U, y = (iso.mercN - merc(la)) * iso.KY;
      return [A * x + C * y + E, B * x + D * y + F];
    });
  }

  // apakah kotak r = [x0, y0, x1, y1] (unit) menyentuh poligon (diperlebar PAD)
  function kena(r, poly) {
    r = [r[0] - PAD, r[1] - PAD, r[2] + PAD, r[3] + PAD];
    if (poly.some(([x, y]) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])) return true;
    let dalam = false; const [px, py] = r;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) dalam = !dalam;
    }
    if (dalam) return true;
    const o = (p, q, s) => Math.sign((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]));
    const silang = (a, b, c, d) => o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
    const k = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      for (let s = 0; s < 4; s++) if (silang(a, b, k[s], k[(s + 1) % 4])) return true;
    }
    return false;
  }

  // tile (x, y) pada zoom z menyentuh pulau? sk = piksel per unit pada zoom itu
  function tileAda(x, y, sk, poly) {
    return kena([(x * 256) / sk, (y * 256) / sk, ((x + 1) * 256) / sk, ((y + 1) * 256) / sk], poly);
  }

  w.TILE_PULAU = { ZOOM: 20, proyeksi, kena, tileAda };
})(window);
