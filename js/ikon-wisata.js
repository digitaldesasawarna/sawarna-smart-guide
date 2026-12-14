/*
 * Ikon ilustrasi khas tiap wisata untuk peta besar Sawarna (docs/DESIGN.md §4.14).
 * Gambar kecil berwarna bergaya peta (garis tepi tipis), viewBox 100×100, alas di bawah tengah.
 */
(function () {
  const G = 'stroke="#26313D" stroke-opacity=".45" stroke-width="1" stroke-linejoin="round"';
  const laut = (cy = 72, rx = 44, ry = 17) => `<ellipse cx="50" cy="${cy + 4}" rx="${rx}" ry="${ry}" fill="#152638" opacity=".18"/>
    <ellipse cx="50" cy="${cy}" rx="${rx}" ry="${ry}" fill="#4E98CB" ${G}/><ellipse cx="50" cy="${cy - 2}" rx="${rx - 6}" ry="${ry - 5}" fill="#6FB3E0"/>`;
  const ombak = (y) => `<path d="M14 ${y}q6-3 12 0t12 0M60 ${y + 4}q6-3 12 0t12 0M34 ${y + 9}q5-3 10 0t10 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>`;
  const kelapa = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0q-3-14 2-28" stroke="#8A5A36" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M2-28q-12-6-18 2q9-4 18-2zM2-28q12-6 18 3q-9-5-18-3zM2-28q-4-10-14-10q8 3 14 10zM2-28q6-10 15-8q-9 2-15 8z" fill="#3E8A4E" ${G}/></g>`;

  const IKON = {
    // pasir putih melengkung, ombak, papan selancar & kelapa
    ciantir: `${laut(70)}${ombak(64)}
      <path d="M6 72q44 30 88 0q-10 14-44 15q-34-1-44-15z" fill="#F7EACB" ${G}/><path d="M12 76q38 20 76 0" stroke="#fff" stroke-width="2" fill="none" opacity=".9"/>
      ${kelapa(22, 80, 1.05)}
      <g transform="translate(66 80) rotate(-10)"><ellipse cx="0" cy="-17" rx="5.5" ry="19" fill="#F2C14E" ${G}/><path d="M0-35V1" stroke="#E0674F" stroke-width="2"/></g>`,
    // dua batu karang kembar seperti layar kapal
    "tanjung-layar": `${laut(76, 44, 15)}${ombak(72)}
      <path d="M28 80l4-46q6-8 12-2l4 48z" fill="#8C7A68" ${G}/><path d="M32 34q6-8 12-2l-2 6q-5-4-10 0z" fill="#5E9A45"/><path d="M44 34l4 46h-6l-2-44z" fill="#6E5F51"/>
      <path d="M52 80l3-30q5-6 10-1l3 31z" fill="#9C8A76" ${G}/><path d="M55 50q5-6 10-1l-1 5q-4-3-8 0z" fill="#5E9A45"/><path d="M65 49l3 31h-5l-1-30z" fill="#7A6A5A"/>
      <path d="M22 81q8-5 14 0q6-6 12 0q6-5 12 0q6-6 14 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    // teluk tenang, perahu nelayan, matahari terbit
    "legon-pari": `<circle cx="70" cy="40" r="12" fill="#F6B04B"/><circle cx="70" cy="40" r="17" fill="#F6B04B" opacity=".25"/>
      <path d="M6 66q2-22 22-26q22-4 44 2q20 6 22 24z" fill="#6FAE4E" ${G}/><path d="M18 48q8 6 4 14M78 48q-6 8 0 16" stroke="#4E8B3A" stroke-width="2" fill="none"/>
      ${laut(72, 40, 15)}<path d="M14 74q36 18 72 0" stroke="#F7EACB" stroke-width="4" fill="none"/>
      <g transform="translate(48 70)"><path d="M-14 0h28l-5 6h-18z" fill="#E0674F" ${G}/><path d="M0 0v-20" stroke="#5C4538" stroke-width="1.4"/><path d="M1-19l10 16h-10z" fill="#fff" ${G}/></g>`,
    // mulut gua karang di tepi laut
    "goa-langir": `${laut(76, 44, 15)}${ombak(74)}
      <path d="M12 78q-2-30 20-40q18-8 36 0q22 10 20 40z" fill="#A08C74" ${G}/><path d="M20 50q14-12 30-12" stroke="#BFAE96" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M30 78q0-22 20-22q20 0 20 22z" fill="#2E2A26" ${G}/><path d="M36 78q0-14 14-14" stroke="#4A433C" stroke-width="2" fill="none"/>
      <path d="M26 36q10-10 22-8q10-6 20 4" stroke="#5E9A45" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M24 80q6-4 12 0q14-5 28 0q6-4 12 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    // bongkah karang besar seperti bokor, ombak memecah
    "karang-bokor": `${laut(76, 44, 15)}${ombak(76)}
      <path d="M18 78q-4-18 12-26q20-10 40 0q16 8 12 26z" fill="#8F7E6C" ${G}/><path d="M24 56q18-10 34-2" stroke="#ADA08C" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M30 52q10-8 22-6q8 0 14 6" stroke="#5E9A45" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M80 70q8-14 4-26q8 10 6 26zM84 60q6-6 10-4q-4 6-10 4z" fill="#fff" opacity=".95"/><circle cx="76" cy="50" r="2.4" fill="#fff"/><circle cx="88" cy="46" r="1.8" fill="#fff"/>`,
    // karang merah kecokelatan di tepi pantai (Karang Beureum = karang merah)
    "karang-beureum": `${laut(76, 44, 15)}${ombak(76)}
      <path d="M16 78q-2-16 10-22q8-4 14 2q6-10 16-6q14 6 12 26z" fill="#B0604A" ${G}/><path d="M24 60q8-4 14 2M46 52q8-2 12 4" stroke="#D0886E" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M62 78q0-12 10-14q10 0 10 14z" fill="#9A5240" ${G}/>
      <path d="M14 80q8-4 14 0q12-5 24 0q8-4 14 0q8-4 14 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    // karang bertingkat seperti tangga (taraje) diterjang ombak
    "karang-taraje": `${laut(76, 44, 15)}${ombak(78)}
      <path d="M20 78h60v-8H68v-8H56v-8H44v-8H34v32z" fill="#8F7E6C" ${G}/>
      <path d="M34 46h10M44 54h12M56 62h12M68 70h12" stroke="#B3A58F" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 44q4-6 10-4" stroke="#5E9A45" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M82 66q8-12 4-22q8 8 6 22zM78 56l3-6" fill="#fff" stroke="#fff" stroke-width="1.5" opacity=".95"/>
      <path d="M18 80q8-4 14 0q12-5 24 0q8-4 14 0q8-4 14 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    // ---------------------------------------------------------------- wisata tambahan (8 Des 2026)
    // pulau kecil berpohon di depan pantai pasir putih, burung kuntul
    "pulo-manuk": `${laut(74, 44, 16)}${ombak(72)}
      <path d="M8 76q40 22 84 0q-10 12-42 13q-32-1-42-13z" fill="#F7EACB" ${G}/>
      <path d="M44 66q-2-14 12-18q14-2 16 14q2 6-4 6h-20q-4 0-4-2z" fill="#7D8C5A" ${G}/><circle cx="52" cy="50" r="7" fill="#4E8A3A"/><circle cx="62" cy="48" r="6" fill="#5E9A45"/>
      <path d="M22 36q4-4 8 0q4-4 8 0M70 28q3-3 6 0q3-3 6 0" stroke="#33475B" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
    // tebing karang dengan jembatan kayu berpagar di kakinya
    "tanjung-beruk": `${laut(78, 44, 14)}${ombak(78)}
      <path d="M8 80V44q10-10 22-6q8-12 20-8v50z" fill="#8F7E6C" ${G}/><path d="M10 44q12-8 20-4q8-10 18-6" stroke="#5E9A45" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M48 66h44" stroke="#B59C77" stroke-width="5"/><path d="M50 66v12M62 66v12M74 66v12M86 66v12" stroke="#6E5233" stroke-width="2"/>
      <path d="M48 58h44M50 58v8M58 58v8M66 58v8M74 58v8M82 58v8M90 58v8" stroke="#8A6B47" stroke-width="1.6"/>`,
    // mulut gua di tebing kars, pantai berpasir di depannya
    "goa-sarah": `${laut(80, 44, 12)}${ombak(80)}
      <path d="M6 74q20 10 88 0v6q-44 8-88 0z" fill="#F7EACB" ${G}/>
      <path d="M10 74V40q14-16 40-14q26 2 40 16v32z" fill="#9C8C78" ${G}/><path d="M16 42q16-12 34-10" stroke="#BCAD97" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M36 74q0-20 16-20q16 0 16 20z" fill="#2E2A26" ${G}/>
      <path d="M14 34q14-14 32-10q16-6 36 8" stroke="#4E8A3A" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    // gua dengan pilar-pilar batu menyerupai candi
    "goa-seribu-candi": `<path d="M8 82V40q16-18 42-16q26 2 42 18v40z" fill="#A08C74" ${G}/>
      <path d="M22 82q0-34 28-34q28 0 28 34z" fill="#3A332D" ${G}/>
      <path d="M32 82V66l3-6 3 6v16zM45 82V60l5-8 5 8v22zM62 82V66l3-6 3 6v16z" fill="#C8B79E" ${G}/>
      <path d="M12 38q16-16 38-14q22 0 38 14" stroke="#4E8A3A" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    // bukit hijau dengan gardu pandang menghadap laut & pantai
    "bukit-cariang": `${laut(80, 44, 12)}<path d="M8 80q20-12 84 0" fill="#F7EACB"/>
      <path d="M6 80q8-40 40-48q30-6 48 48z" fill="#6FAE4E" ${G}/><path d="M18 64q12-18 30-22" stroke="#8CC46A" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M46 34v-12M40 22h12l-6-6z" stroke="#7A5634" stroke-width="2" fill="#E0674F" stroke-linejoin="round"/>
      ${kelapa(74, 66, 0.8)}`,
    // muara: sungai bertemu laut, matahari terbenam
    "pantai-muara": `<circle cx="50" cy="44" r="13" fill="#F6B04B"/><circle cx="50" cy="44" r="19" fill="#F6B04B" opacity=".25"/>
      ${laut(74, 44, 16)}${ombak(72)}<path d="M8 72q18-8 34 0l-8 12q-14-2-26-12z" fill="#F7EACB" ${G}/>
      <path d="M58 70q14-6 34 0l-6 12q-16 0-28-12z" fill="#F7EACB" ${G}/><path d="M40 64q10 8 20 0" stroke="#7DB8E2" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    // ombak besar menggulung & papan selancar
    "surfing-spot": `${laut(78, 44, 14)}
      <path d="M8 78q6-40 46-40q26 2 32 22q-14-12-28-4q-10 6-4 18q-24 6-46 4z" fill="#2E7DBA" ${G}/><path d="M54 38q26 2 32 22q-12-8-24-6" fill="#fff" opacity=".9"/>
      <path d="M14 76q8-30 40-34" stroke="#7DC2EA" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g transform="translate(70 70) rotate(-30)"><ellipse cx="0" cy="0" rx="4.5" ry="15" fill="#F2C14E" ${G}/><path d="M0-14V14" stroke="#E0674F" stroke-width="1.6"/></g>`,
    // karang putih di ujung selatan, matahari terbit
    "karang-bodas": `<circle cx="74" cy="40" r="11" fill="#F7C25B"/><circle cx="74" cy="40" r="16" fill="#F7C25B" opacity=".25"/>
      ${laut(76, 44, 15)}${ombak(78)}
      <path d="M14 78q-2-16 12-20q10-4 16 4q8-8 18-2q12 6 10 18z" fill="#E9E5DA" ${G}/><path d="M22 62q8-4 14 2M46 58q8-2 12 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M16 80q8-4 14 0q12-5 24 0q8-4 14 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    // bukit dengan jalur setapak berkelok & bangku pandang
    "bukit-senyum": `${laut(82, 40, 10)}
      <path d="M8 82q10-44 42-50q30-2 42 50z" fill="#5E9A45" ${G}/><path d="M30 82q10-14 20-18q8-6 2-18" stroke="#E8D7B2" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M40 52q10 8 20 0" stroke="#F2C14E" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M46 36h12M48 36v5M56 36v5" stroke="#7A5634" stroke-width="2" stroke-linecap="round"/>`,
    // perbukitan kars kapur di atas petak sawah
    "pasir-tangkil": `<path d="M6 84q44 10 88 0v-14H6z" fill="#9CC26A" ${G}/><path d="M10 76h80M10 81h80M30 70v14M60 70v14" stroke="#C3DC8E" stroke-width="1.4"/>
      <path d="M6 72q4-30 16-34q10-2 14 14q6-26 18-28q14 0 16 22q6-14 14-10q8 6 10 36z" fill="#B8B3A2" ${G}/>
      <path d="M16 44q6-6 10 0M42 30q8-8 16 0M74 48q4-4 8 0" stroke="#5E9A45" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    // mulut gua di kaki bukit kars, kelelawar
    // Kantor Desa Sawarna (foto pengguna): bangunan biru beratap genteng cokelat-merah, pagar & tiang biru bertopi merah,
    // papan nama merah, tiang bendera
    "kantor-desa": `<ellipse cx="50" cy="86" rx="44" ry="9" fill="#152638" opacity=".16"/><path d="M6 84q44 8 88 0v-6H6z" fill="#9CC26A" ${G}/>
      <path d="M16 46h68v32H16z" fill="#29A9D8" ${G}/><path d="M16 46h68v5H16z" fill="#1E86B3"/>
      <path d="M10 47l12-16h56l12 16z" fill="#A4573E" ${G}/><path d="M16 39h68" stroke="#7E3F2C" stroke-width="1.4" opacity=".6"/>
      <path d="M24 56h10v12H24zM66 56h10v12H66z" fill="#DDF2FA" ${G}/><path d="M43 58h14v20H43z" fill="#1B5E80" ${G}/>
      <path d="M74 18v28" stroke="#8A97A3" stroke-width="1.6"/><path d="M74 18h12v7H74z" fill="#E0463C"/><path d="M74 25h12v6H74z" fill="#fff" ${G}/>
      <path d="M8 70h6v16H8zM86 70h6v16h-6z" fill="#29A9D8" ${G}/><path d="M7 68l4-4 4 4zM85 68l4-4 4 4z" fill="#E0674F"/>
      <rect x="22" y="70" width="56" height="15" rx="1.5" fill="#C0392B" ${G}/><rect x="25" y="72.5" width="50" height="10" rx="1" fill="#5B4A3E"/>
      <path d="M31 77.5h38" stroke="#F6C343" stroke-width="2.4" stroke-dasharray="5 2"/>`,
    "goa-lalay": `<path d="M6 84q44 8 88 0v-10H6z" fill="#9CC26A" ${G}/>
      <path d="M8 78V48q14-24 42-24q28 0 42 24v30z" fill="#A8A190" ${G}/><path d="M30 78q0-24 20-24q20 0 20 24z" fill="#2B2825" ${G}/>
      <path d="M40 78q4-6 10-6q6 0 10 6" fill="#5FA8D8" opacity=".8"/>
      <path d="M12 46q18-22 38-20q20 0 38 20" stroke="#4E8A3A" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M40 40l4-3 2 2 2-2 4 3-4-1-2 2-2-2zM58 32l3-2 1.5 1.5L64 30l3 2-3-.6-1.5 1.5-1.5-1.5z" fill="#2B2825"/>`,
    // Galeri Pisang Sale Salequ (foto pengguna, 14 Des 2026): bangunan dinding seng perak beratap seng cokelat karat,
    // atap pelana menghadap depan, pintu kaca putih, papan nama, pagar bambu, pohon pisang & kelapa
    "galeri-pisang-sale": `<ellipse cx="50" cy="88" rx="44" ry="8" fill="#152638" opacity=".16"/><path d="M4 86q46 8 92 0v-8H4z" fill="#9CC26A" ${G}/>
      <path d="M78 60V16" stroke="#8A6B4A" stroke-width="2.6"/><path d="M78 16q-12-2-20 8M78 16q10-4 18 4M78 16q-4-10-14-12M78 16q6-10 16-8" stroke="#4E8A3A" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M12 58q-8-16 2-30q4 12 4 30zM16 58q4-18 16-24q-4 14-10 24z" fill="#6FAE4F" ${G}/>
      <path d="M44 48h46v30H44z" fill="#BFC6CB" ${G}/><path d="M50 50v28M56 50v28M62 50v28M84 50v28" stroke="#9AA4AB" stroke-width="1"/>
      <path d="M30 28h54l8 20H44z" fill="#A0614A" ${G}/><path d="M40 33h47M43 39h46M46 44h44" stroke="#7E4636" stroke-width="1" opacity=".7"/>
      <path d="M14 50h30v28H14z" fill="#D3D8DB" ${G}/><path d="M20 52v26M26 52v26M32 52v26M38 52v26" stroke="#AEB7BD" stroke-width="1"/>
      <path d="M10 51l19-23 19 23z" fill="#DADFE2" ${G}/><path d="M8 52l21-25 21 25" stroke="#5B6670" stroke-width="2.4" fill="none" stroke-linejoin="round"/>
      <rect x="22" y="38" width="14" height="8" rx="1" fill="#F4F6F7" ${G}/><path d="M24.5 41h9M24.5 43.5h7" stroke="#5B6670" stroke-width="1"/>
      <path d="M66 56h14v22H66z" fill="#F4F7F9" ${G}/><path d="M68.5 58.5h4v17h-4zM73.5 58.5h4v17h-4z" fill="#8FB2C6"/>
      <path d="M4 72h64M4 78h64" stroke="#A67C45" stroke-width="2"/>
      <path d="M6 68v16M11 68v16M16 68v16M21 68v16M26 68v16M31 68v16M36 68v16M41 68v16M46 68v16M51 68v16M56 68v16M61 68v16M66 68v16" stroke="#D2B27A" stroke-width="3.2"/>`,
  };
  window.ikonWisata = (id) => `<svg class="iw-svg" viewBox="0 0 100 100" aria-hidden="true">${IKON[id] || IKON.ciantir}</svg>`;
})();
