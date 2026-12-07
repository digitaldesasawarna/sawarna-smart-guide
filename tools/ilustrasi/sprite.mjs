/*
 * Sprite 2.5D: objek "berdiri" menghadap penonton (dinding depan + samping terlihat).
 * Titik (0,0) = titik pijak di tanah (tengah bawah). Arah atas layar = -y.
 * Sprite selalu tegak di layar: generator memutar sprite sebesar sudut arah pandang.
 * Cahaya dari kiri atas layar → sisi kanan lebih gelap, bayangan jatuh ke kanan.
 * 1 unit ≈ 0,55 m (skala bangunan dilebihkan ±1,3× agar terbaca, seperti peta wisata).
 */
import { f1 } from "./simbol.mjs";

const bayangTanah = (rx, ry, dx = 0, op = 0.28) =>
  `<ellipse cx="${f1(dx)}" cy="1" rx="${f1(rx)}" ry="${f1(ry)}" fill="#152638" opacity="${op}" filter="url(#b4)"/>`;
const poly = (pts, fill, extra = "") => `<path d="M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}Z" fill="${fill}"${extra}/>`;

// ------------------------------------------------------------------ rumah
/*
 * w: lebar depan, dd: kedalaman samping, lantai: 1|2, atap: [terang, sedang, gelap], dinding, opsi.
 */
// rumah panggung kayu beratap rumbia (cottage)
export function pondok(id) {
  const w = 24, ox = 10, oy = -6, h = 12;
  let s = bayangTanah(18, 6, 6);
  for (const x of [-10, -3, 4, 10]) s += `<rect x="${x - 0.8}" y="-5" width="1.6" height="5" fill="#6F4B37"/>`;
  s += poly([[w / 2, -5], [w / 2 + ox, -5 + oy], [w / 2 + ox, -5 + oy - h], [w / 2, -5 - h]], "#A87B52");
  s += `<rect x="${-w / 2}" y="${-5 - h}" width="${w}" height="${h}" fill="#C89A68"/>`;
  for (let y = -5 - h + 2; y < -5; y += 2.4) s += `<path d="M${-w / 2} ${f1(y)}H${w / 2}" stroke="#8A5A36" stroke-opacity=".35" stroke-width=".6"/>`;
  s += `<rect x="-2.5" y="${-5 - 9}" width="5" height="9" fill="#6F4B37"/><rect x="-10" y="${-5 - 9}" width="5" height="4.5" fill="url(#gKaca)"/><rect x="5" y="${-5 - 9}" width="5" height="4.5" fill="url(#gKaca)"/>`;
  s += `<rect x="-6" y="-5" width="12" height="1.6" fill="#8A5A36"/>`;
  const top = -5 - h;
  s += poly([[-w / 2 - 4, top + 2], [-w / 2 - 4 + ox, top + 2 + oy], [ox / 2, top - 16 + oy / 2]], "#B48B45");
  s += poly([[w / 2 + 4, top + 2], [w / 2 + 4 + ox, top + 2 + oy], [ox / 2, top - 16 + oy / 2]], "#9C7638");
  s += poly([[-w / 2 - 4, top + 2], [w / 2 + 4, top + 2], [ox / 2, top - 16 + oy / 2]], "#D2AE68");
  s += poly([[-w / 2 - 4, top + 2], [w / 2 + 4, top + 2], [ox / 2, top - 16 + oy / 2]], "url(#pRumbia)");
  return `<g id="${id}">${s}</g>`;
}

// ------------------------------------------------------------------ kios / warung pantai
export function kios(id, [c1, c2], { lebar = 26 } = {}) {
  const w = lebar, ox = 8, oy = -5, h = 13;
  let s = bayangTanah(w * 0.7, 6, 6);
  s += poly([[w / 2, 0], [w / 2 + ox, oy], [w / 2 + ox, oy - h], [w / 2, -h]], "#C9A27A");
  s += `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#F3E1C2"/>`;
  // meja saji & barang
  s += `<rect x="${-w / 2 + 1}" y="-7" width="${w - 2}" height="7" fill="url(#gKayu)"/>`;
  for (let x = -w / 2 + 3; x < w / 2 - 2; x += 3.2) s += `<circle cx="${f1(x)}" cy="-8.4" r="1.3" fill="${["#E0674F", "#F2C14E", "#7DBE6A", "#4677B4", "#FFFFFF"][Math.abs(Math.round(x)) % 5]}"/>`;
  s += `<rect x="${-w / 2 + 2}" y="${-h + 1}" width="${w - 4}" height="3" fill="#9BC4E2" opacity=".7"/>`;
  // tenda bergaris miring ke depan
  const t = -h - 1, ta = t - 8;
  let gar = "";
  const n = 8;
  for (let i = 0; i < n; i++) {
    const xa = -w / 2 - 2 + ((w + 4) * i) / n, xb = -w / 2 - 2 + ((w + 4) * (i + 1)) / n;
    gar += poly([[xa + ox * 0.0, ta + oy * 0.6], [xb, ta + oy * 0.6], [xb - 0.8, t + 2], [xa - 0.8, t + 2]], i % 2 ? c2 : c1);
  }
  s += poly([[w / 2 + 2, ta + oy * 0.6], [w / 2 + 2 + ox, ta + oy * 1.6], [w / 2 + 2 + ox, t + 2 + oy], [w / 2 + 2, t + 2]], c1, ' opacity=".85"');
  s += gar;
  s += poly([[-w / 2 - 2.8, t + 2], [w / 2 + 1.2, t + 2], [w / 2 + 1.2, t + 4], [-w / 2 - 2.8, t + 4]], "#000", ' opacity=".12"');
  let val = "";
  for (let x = -w / 2 - 2.8; x < w / 2; x += 4) val += `<path d="M${f1(x)} ${f1(t + 2)}q2 3.6 4 0Z" fill="${Math.round((x + 40) / 4) % 2 ? c2 : c1}"/>`;
  s += val;
  // papan nama
  s += `<rect x="-6" y="${f1(ta + oy * 0.6 - 5)}" width="12" height="4.6" rx="1" fill="#FFFFFF" stroke="${c1}" stroke-width=".8"/>`;
  s += `<path d="M-4 ${f1(ta + oy * 0.6 - 2.7)}h8" stroke="${c1}" stroke-width="1.2"/>`;
  return `<g id="${id}">${s}</g>`;
}

// ------------------------------------------------------------------ pantai
export function payung(id, [a, b]) {
  let s = bayangTanah(12, 4, 7, 0.22);
  // kursi pantai
  s += poly([[-12, 2], [-3, 2], [-1, -2.5], [-9, -2.5]], "#FFFFFF", ' stroke="#9DB0C2" stroke-width=".5"');
  s += poly([[-9, -2.5], [-1, -2.5], [-2.5, -6], [-8, -6]], "#DCE6EE");
  s += `<path d="M0 0V-19" stroke="#7A5A3A" stroke-width="1.2"/>`;
  let seg = "";
  const n = 8, R = 13, top = -19;
  for (let i = 0; i < n; i++) {
    const x0 = -R + (2 * R * i) / n, x1 = -R + (2 * R * (i + 1)) / n;
    seg += `<path d="M0 ${top - 6}L${f1(x0)} ${top + 2}Q${f1((x0 + x1) / 2)} ${top + 3.6} ${f1(x1)} ${top + 2}Z" fill="${i % 2 ? b : a}"/>`;
  }
  s += seg + `<path d="M0 ${top - 6}L${-R} ${top + 2}L${R} ${top + 2}Z" fill="url(#gPayung)"/><circle cx="0" cy="${top - 6}" r="1" fill="#fff"/>`;
  return `<g id="${id}">${s}</g>`;
}
export function orang(id, baju, celana = "#2D3A4A", kulit = "#C98A5A", rambut = "#2B1D14") {
  return `<g id="${id}"><ellipse cx="1.5" cy=".6" rx="3" ry="1" fill="#152638" opacity=".3"/>
    <path d="M-1 0V-4.4M1 0V-4.4" stroke="${celana}" stroke-width="1.3" stroke-linecap="round"/>
    <rect x="-1.8" y="-8.6" width="3.6" height="4.6" rx="1.2" fill="${baju}"/>
    <path d="M-1.9 -7.6l-.8 3M1.9 -7.6l.8 3" stroke="${kulit}" stroke-width=".9" stroke-linecap="round"/>
    <circle cx="0" cy="-10.2" r="1.7" fill="${kulit}"/><path d="M-1.7 -10.6a1.7 1.7 0 0 1 3.4 0Z" fill="${rambut}"/></g>`;
}
export function perenang(id, warna) {
  return `<g id="${id}"><ellipse cx="0" cy="0" rx="4" ry="1.4" fill="none" stroke="#fff" stroke-width=".8" opacity=".9"/><circle cx="0" cy="-1" r="1.5" fill="#C98A5A"/><path d="M-1.5 -1.4a1.5 1.5 0 0 1 3 0Z" fill="${warna}"/></g>`;
}
export const bananaBoat = (id) => `<g id="${id}"><ellipse cx="0" cy="2" rx="16" ry="3" fill="#fff" opacity=".6"/>
  <path d="M-14 0Q-15 -4 -10 -4H10Q15 -4 14 0Q0 3 -14 0Z" fill="#F2C14E" stroke="#C99A1E" stroke-width=".6"/>
  ${[-8, -2, 4].map((x, i) => `<rect x="${x - 1.4}" y="-9" width="2.8" height="4.6" rx="1" fill="${["#E0674F", "#4677B4", "#D35B9A"][i]}"/><circle cx="${x}" cy="-10.4" r="1.4" fill="#C98A5A"/>`).join("")}
  <path d="M14 -1L30 -2" stroke="#fff" stroke-width=".6"/></g>`;
export const camar = (id) => `<g id="${id}"><path d="M-4 0q2 -2.5 4 0q2 -2.5 4 0" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/></g>`;

export function pisang(id, rng) {
  let s = bayangTanah(10, 3.5, 5, 0.22);
  s += `<path d="M-1.4 0L-1 -10H1L1.4 0Z" fill="#8FA45A"/>`;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i / 5 - 0.5) * Math.PI * 1.5, L = rng.rr(11, 15);
    const ex = Math.cos(a) * L, ey = -10 + Math.sin(a) * L * 0.8 + 3;
    s += `<path d="M0 -10Q${f1(ex * 0.5 - 3)} ${f1(-10 + (ey + 10) * 0.5 - 4)} ${f1(ex)} ${f1(ey)}Q${f1(ex * 0.5 + 3)} ${f1(-10 + (ey + 10) * 0.5 + 2)} 0 -10Z" fill="${i % 2 ? "#7CC04E" : "#99D35F"}"/><path d="M0 -10L${f1(ex)} ${f1(ey)}" stroke="#5E9E3A" stroke-width=".5"/>`;
  }
  return `<g id="${id}">${s}</g>`;
}

// ------------------------------------------------------------------ jalan & fasilitas
export const lampu = (id) => `<g id="${id}"><ellipse cx="3" cy=".8" rx="3" ry="1" fill="#152638" opacity=".3"/><path d="M0 0V-20" stroke="#3A4A5C" stroke-width="1.1"/><path d="M0 -20q3 -1 4 1" stroke="#3A4A5C" stroke-width="1" fill="none"/><circle cx="4" cy="-18.6" r="1.6" fill="#FFE7A3" stroke="#3A4A5C" stroke-width=".5"/></g>`;
export const umbul = (id) => `<g id="${id}"><path d="M0 0V-30Q4 -32 6 -28" stroke="#8C8C8C" stroke-width=".9" fill="none"/><path d="M0.5 -29Q6 -27 4 -18Q2 -12 5 -6L0.5 -6Z" fill="#D64545"/><path d="M0.5 -18Q3 -16 2.5 -12Q2 -9 3 -6H0.5Z" fill="#FFFFFF"/></g>`;
export const mobil = (id, warna) => `<g id="${id}"><ellipse cx="2" cy="1" rx="10" ry="2.4" fill="#152638" opacity=".3" filter="url(#b2)"/>
  <path d="M-9 0V-4Q-9 -6 -7 -6L-4 -10H5L8 -6Q10 -6 10 -4V0Z" fill="${warna}"/><path d="M-3.4 -9.2H1V-6H-5.6Z M2 -9.2H4.6L6.8 -6H2Z" fill="#BFDCEF"/>
  <circle cx="-5" cy="0" r="1.8" fill="#1F2937"/><circle cx="6" cy="0" r="1.8" fill="#1F2937"/><path d="M-9 -3H10" stroke="#fff" stroke-opacity=".35" stroke-width=".6"/></g>`;
export const motor = (id) => `<g id="${id}"><ellipse cx="1" cy=".8" rx="5" ry="1.2" fill="#152638" opacity=".3"/><circle cx="-3.4" cy="-1.6" r="1.6" fill="none" stroke="#1F2937" stroke-width="1"/><circle cx="3.4" cy="-1.6" r="1.6" fill="none" stroke="#1F2937" stroke-width="1"/><path d="M-3 -2.6H2L3.6 -5" stroke="#D64545" stroke-width="1.6"/><rect x="-1.4" y="-9" width="2.8" height="4" rx="1" fill="#4677B4"/><circle cx="0" cy="-10.4" r="1.4" fill="#2D3A4A"/></g>`;
// pintu masuk Jl. Sawarna (foto survei): tiang reklame minimarket, spanduk kopi hijau, papan informasi
export const tiangReklame = (id) => `<g id="${id}"><ellipse cx="2" cy=".8" rx="5" ry="1.4" fill="#152638" opacity=".3"/>
  <path d="M0 0V-30" stroke="#E9EDF1" stroke-width="2"/><path d="M1 0V-30" stroke="#AEB7C0" stroke-width=".8"/>
  <rect x="-8" y="-46" width="16" height="17" rx="1" fill="#FFFFFF" stroke="#7D8894" stroke-width=".6"/>
  <rect x="-7" y="-45" width="14" height="5" fill="#D9353B"/><rect x="-7" y="-40" width="14" height="4" fill="#F4C21F"/><rect x="-7" y="-36" width="14" height="6" fill="#2059A8"/>
  <rect x="-5" y="-43.6" width="10" height="2.2" rx="1" fill="#fff" opacity=".85"/></g>`;
export const spanduk = (id) => `<g id="${id}"><ellipse cx="1" cy=".6" rx="3" ry="1" fill="#152638" opacity=".3"/>
  <path d="M0 0V-28" stroke="#6F7A86" stroke-width=".9"/><path d="M0.4 -27.5Q5 -26 4.6 -18Q4 -10 5.4 -4L0.4 -3Z" fill="#2E9E56"/>
  <path d="M1.6 -23V-8" stroke="#fff" stroke-width=".9" stroke-dasharray="1.4 1"/></g>`;
export const papan = (id) => `<g id="${id}"><ellipse cx="1" cy=".8" rx="8" ry="1.6" fill="#152638" opacity=".28"/>
  <path d="M-6 0V-12M6 0V-12" stroke="#5C6773" stroke-width="1.2"/>
  <rect x="-9" y="-21" width="18" height="10" fill="#F7F8F9" stroke="#5C6773" stroke-width=".8"/>
  <path d="M-6.5 -18H6.5M-6.5 -15.6H4M-6.5 -13.4H5.2" stroke="#3F6DA6" stroke-width=".9"/></g>`;
// karang "Gigi Hiu" (spot foto Tanjung Layar, 3 Des 2026): deretan batu karang runcing seperti gigi hiu, berdiri di air
// dangkal dengan buih di kakinya. Tiap gigi: sisi terang (kiri) + sisi bayang (kanan) + lumut hijau di pangkal.
export function gigiHiu(id) {
  const gigi = [[-13, 15, 5.5], [-6, 24, 6.5], [2, 30, 7], [10, 21, 6], [17, 13, 5]]; // [x, tinggi, lebar setengah]
  let s = `<ellipse cx="2" cy="1.5" rx="24" ry="5.5" fill="#152638" opacity=".18"/>`;
  s += `<ellipse cx="2" cy=".5" rx="23" ry="5" fill="#fff" opacity=".75"/><ellipse cx="2" cy=".5" rx="19" ry="3.6" fill="#8C7E6B"/>`;
  for (const [x, t, w] of gigi) {
    const puncak = `${x + w * 0.15} ${-t}`;
    s += `<path d="M${x - w} 0L${puncak}L${x + w * 0.15} 0Z" fill="#B9AC98"/>`;          // sisi terang
    s += `<path d="M${x + w * 0.15} 0L${puncak}L${x + w} 0Z" fill="#7D6F5C"/>`;          // sisi bayang
    s += `<path d="M${x - w * 0.55} ${-t * 0.45}L${x + w * 0.05} ${-t * 0.78}M${x + w * 0.4} ${-t * 0.3}L${x + w * 0.2} ${-t * 0.62}" stroke="#5F5444" stroke-width=".6" opacity=".7"/>`;
    s += `<path d="M${x - w} 0Q${x} ${-t * 0.12} ${x + w} 0Z" fill="#7E9A57" opacity=".85"/>`; // lumut di pangkal
  }
  s += `<path d="M-22 1.5Q-12 4 2 3.5T26 1.5" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9"/>`;
  return `<g id="${id}">${s}</g>`;
}
// mulut goa karang (Goa Langir) — gambar sementara sampai gambar dari pengguna (tools/ilustrasi/gambar/goa-langir.png):
// bongkah tebing karang bertingkat dengan mulut goa gelap melengkung menghadap laut, lumut di puncak & pangkal
export function goaKarang(id) {
  let s = `<ellipse cx="4" cy="2" rx="46" ry="9" fill="#152638" opacity=".2"/>`;
  s += `<ellipse cx="4" cy="1" rx="44" ry="8" fill="#fff" opacity=".7"/><ellipse cx="4" cy="1" rx="38" ry="6" fill="#8C7E6B"/>`;
  // tebing: sisi terang (kiri) & bayang (kanan)
  s += `<path d="M-40 2L-38 -22L-30 -38L-16 -50L-2 -56L12 -52L26 -44L36 -30L42 -12L44 2Z" fill="#A89A84"/>`;
  s += `<path d="M6 2L8 -30L12 -52L26 -44L36 -30L42 -12L44 2Z" fill="#7D6F5C"/>`;
  s += `<path d="M-34 -18L-22 -24M-26 -36L-12 -40M18 -40L30 -30M24 -18L36 -14M-8 -46L4 -48" stroke="#5F5444" stroke-width=".9" opacity=".7" fill="none"/>`;
  // mulut goa
  s += `<path d="M-20 2L-19 -12Q-16 -30 -2 -32Q12 -30 15 -12L16 2Z" fill="#3B3328"/>`;
  s += `<path d="M-14 2L-13 -10Q-10 -24 -2 -25Q7 -24 9 -10L10 2Z" fill="#1E1A15"/>`;
  s += `<path d="M-19 -12Q-16 -30 -2 -32" stroke="#C9BCA6" stroke-width="1.2" fill="none" opacity=".8"/>`;
  // lumut & semak di puncak, pasir basah di pangkal
  s += `<path d="M-30 -38Q-20 -54 -2 -57Q16 -56 28 -44Q14 -48 0 -50Q-16 -48 -30 -38Z" fill="#5E8C3E"/>`;
  s += `<path d="M-40 2Q-30 -4 -20 2M16 2Q30 -5 44 2" fill="#7E9A57" opacity=".85"/>`;
  s += `<path d="M-42 3.5Q-20 7 4 6T48 3.5" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/>`;
  return `<g id="${id}">${s}</g>`;
}
// papan penunjuk arah di pertigaan (Ciantir lurus, Tanjung Layar belok kiri): tiang kayu + dua papan panah
export const papanArah = (id) => `<g id="${id}"><ellipse cx="1" cy=".8" rx="6" ry="1.5" fill="#152638" opacity=".28"/>
  <path d="M0 0V-24" stroke="#7A5634" stroke-width="1.6"/>
  <path d="M-1 -23H10L13 -20.5L10 -18H-1Z" fill="#2E7D5B" stroke="#F7F8F9" stroke-width=".7"/>
  <path d="M1 -16.5H-10L-13 -14L-10 -11.5H1Z" fill="#3F6DA6" stroke="#F7F8F9" stroke-width=".7"/>
  <path d="M1.5 -20.5H8.5M-1.5 -14H-8.5" stroke="#F7F8F9" stroke-width=".8"/></g>`;
export function gapura(id, teks = "PANTAI CIANTIR") {
  let s = bayangTanah(34, 6, 10);
  const tiang = (x) => `<rect x="${x - 4}" y="-26" width="8" height="26" fill="#B85C3A"/><rect x="${x + 4}" y="-28" width="3" height="28" fill="#8E4429"/>
    ${[-4, -10, -16, -22].map((y) => `<path d="M${x - 4} ${y}h8" stroke="#E7B39A" stroke-width=".6"/>`).join("")}
    <path d="M${x - 6} -26L${x} -34L${x + 7} -26Z" fill="#7A3A22"/><rect x="${x - 5}" y="-27" width="11" height="2" fill="#E2C9A0"/>`;
  s += tiang(-22) + tiang(22);
  s += `<rect x="-26" y="-36" width="52" height="9" fill="#E9D3A9" stroke="#8E4429" stroke-width="1"/>`;
  s += `<text x="0" y="-29.6" font-family="Arial, Helvetica, sans-serif" font-size="5.4" font-weight="700" text-anchor="middle" fill="#7A3A22">${teks}</text>`;
  s += `<path d="M-32 -36L0 -50L32 -36Z" fill="#C9623C"/><path d="M-32 -36L0 -50L32 -36Z" fill="url(#pGenteng)"/><path d="M0 -50L32 -36L36 -39L4 -52Z" fill="#A94D2F"/>`;
  s += `<path d="M-6 -51h12" stroke="#7A3A22" stroke-width="2"/>`;
  return `<g id="${id}">${s}</g>`;
}
export const batu = (id) => `<g id="${id}"><ellipse cx="2" cy="1" rx="8" ry="2" fill="#152638" opacity=".25" filter="url(#b2)"/><path d="M-7 0Q-8 -5 -3 -7Q2 -9 6 -5Q8 -2 7 0Z" fill="#8E8A82"/><path d="M-3 -7Q2 -9 6 -5Q3 -5 0 -4Q-2 -5 -3 -7Z" fill="#B3AEA4"/></g>`;
