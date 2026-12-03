"""
Data peta detail Tanjung Layar -> js/data-tanjung-layar.js

    python tools/siapkan-tanjung-layar.py

Masukan:
  data/tanjung-layar.json   geometri (batas wilayah & garis pantai dari tangkapan Google Maps pengguna, jalur OSM,
                            letak batu layar & pertigaan Ciantir–Tanjung Layar)
  data/survei-earth-v2.kml  proyek Google Earth tim KKN ("Ciantir map project", 1 Des 2026)

Aturan (sama dengan Pantai Ciantir, disetujui pengguna 2 Des 2026):
  - warung & penginapan TIDAK diberi pin (cukup marker kawasan); bangunannya tetap digambar
  - toilet, musholla, keselamatan (pos balawisata, papan imbauan), parkir, info, spot foto = pin
  - ayunan, gazebo, saung, bale, tempat duduk = digambar di ilustrasi saja (dekorasi)
  - nama "WARUNG?" = warung
"""
import json, math, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
GEO = json.loads((ROOT / "data" / "tanjung-layar.json").read_text(encoding="utf-8"))
KML = (ROOT / "data" / "survei-earth-v2.kml").read_text(encoding="utf-8")
OUT = ROOT / "js" / "data-tanjung-layar.js"
PULAU = GEO["pulau"]
COS = math.cos(math.radians(-6.99))

def di_dalam(lat, lng, poly=PULAU):
    c = False
    for i in range(len(poly)):
        (ya, xa), (yb, xb) = poly[i], poly[i - 1]
        if (ya > lat) != (yb > lat) and lng < (xb - xa) * (lat - ya) / (yb - ya) + xa: c = not c
    return c

def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def rapi(nama):
    n = " ".join(nama.replace("&amp;", "&").rstrip("?").split())
    return n.title() if n.isupper() else n

# nama (huruf kecil, tanpa "?") -> (kategori, nama, nama_en, ikon khusus)
def golongkan(nama):
    n = nama.lower().replace("&amp;", "&").rstrip("?").strip()
    if any(n.startswith(x) for x in ("tong sampah", "bendera", "tempat organik", "masuk pantai", "bumdes")): return None
    if "himbauan" in n or "himbaun" in n:
        return ("keselamatan", "Papan Imbauan Keselamatan", "Safety notice board", None)
    if "balawi" in n or "penjaga pantai" in n: return ("keselamatan", "Pos Balawista", "Lifeguard post", None)
    if "poskespan" in n: return ("keselamatan", "Poskespan (Pos Kesehatan Pantai)", "Beach health post", "kesehatan")
    if n.startswith("musholla") or n.startswith("mushola") or n.startswith("masjid"):
        return ("ibadah", "Masjid Nurul Barokah" if "barokah" in n else "Musholla", "Nurul Barokah Mosque" if "barokah" in n else "Prayer room", None)
    if n.startswith(("wc", "toilet", "toiltet", "kamar mandi")) or n in ("wc umum dan es buah",):
        return ("dasar", "Toilet Umum" if "umum" in n else "Toilet", "Public toilet" if "umum" in n else "Toilet", None)
    if "parkir" in n: return ("fasilitas", "Tempat Parkir Tanjung Layar", "Tanjung Layar parking", None)
    if "tanda tanjung layar" in n or "papan nama informasi" in n:
        return ("info", "Papan Informasi Tanjung Layar", "Tanjung Layar information board", None)
    if "balai warga" in n: return ("info", "Balai Warga", "Community hall", None)
    if "tempat turun" in n: return ("akses", "Jalan Turun ke Batu Layar", "Path down to the sail rocks", None)
    SPOT = {"spot foto perahu": ("Spot Foto Perahu", "Boat photo spot"), "spot foto pohon lampu": ("Spot Foto Pohon Lampu", "Light-tree photo spot"),
            "papan nama panaroma peach": ("Papan Nama Panorama Beach", "Panorama Beach sign"), "perahu perahu": ("Perahu Nelayan", "Fishing boats"),
            "baling baling": ("Kincir Baling-baling", "Pinwheel photo spot"), "tempat karang bung love": ("Karang Bung Love", "Bung Love rock"),
            "camp area": ("Area Kemah", "Camping area")}
    if n in SPOT: return ("spot",) + SPOT[n] + (None,)
    if any(w in n for w in ("ayunan", "gazebo", "saung", "bale", "duduk", "nongkrong")): return ("dekorasi",)
    if any(w in n for w in ("penginapan", "villa", "homestay", "home stay", "home")): return ("penginapan", None, None, None)
    if any(w in n for w in ("tatto", "vermak")): return ("sewa", None, None, None)
    return ("kuliner", None, None, None)  # warung, toko, seblak, ikan bakar, bensin, dll.

titik, dekorasi, dipakai, hitung = [], [], {}, {}
for p in re.findall(r"<Placemark.*?</Placemark>", KML, re.S):
    if "<Point" not in p: continue
    nama = re.search(r"<name>(.*?)</name>", p, re.S).group(1).strip()
    lng, lat = map(float, re.search(r"<coordinates>\s*(.*?)\s*</coordinates>", p, re.S).group(1).split(",")[:2])
    if not di_dalam(lat, lng): continue
    g = golongkan(nama)
    if not g: continue
    if g[0] == "dekorasi":
        n = nama.lower()
        jenis = "ayunan" if "ayunan" in n and not any(w in n for w in ("gazebo", "bale", "saung")) else "gazebo" if any(w in n for w in ("gazebo", "saung", "bale")) else "duduk"
        dekorasi.append({"jenis": jenis, "lat": round(lat, 6), "lng": round(lng, 6)})
        if "ayunan" in n and jenis != "ayunan": dekorasi.append({"jenis": "ayunan", "lat": round(lat - 0.00003, 6), "lng": round(lng + 0.00003, 6)})
        continue
    kat, tampil, tampil_en, ikon = g
    tampil = tampil or rapi(nama); tampil_en = tampil_en or tampil
    dasar = slug(tampil); k = dipakai.get(dasar, 0) + 1; dipakai[dasar] = k
    tid = dasar if k == 1 else f"{dasar}-{k}"
    hitung[kat] = hitung.get(kat, 0) + 1
    t = {"id": tid, "kategori": kat, "nama": tampil, "nama_en": tampil_en, "lat": round(lat, 6), "lng": round(lng, 6), "survei": True}
    if nama.endswith("?"): t["perluCek"] = True
    if ikon: t["ikon"] = ikon
    t["aktif"] = kat not in ("kuliner", "sewa", "penginapan")
    titik.append(t)

batu, pertigaan = GEO["batuLayar"], GEO["pertigaan"]
DESKRIPSI = {
    "tempat-parkir-tanjung-layar": ("Parkir mobil Rp25.000 (Senin–Kamis). Jumat–Minggu mobil tidak boleh melewati jembatan gantung: parkir di Parkir Mobil 1 & 2 lalu jalan kaki ±24 menit atau naik ojek ±7 menit. Saat sepi mobil boleh parkir di depan warung. Motor gratis.",
                                    "Car parking IDR 25,000 (Monday–Thursday). Friday–Sunday cars may not cross the suspension bridge: park at Car parks 1 & 2, then walk about 24 minutes or take an ojek (about 7 minutes). When it is quiet cars may park in front of the stalls. Motorbikes free."),
    "jalan-turun-ke-batu-layar": ("Jalan turun ke pantai karang menuju batu layar. Aman dilalui saat air surut (sore hari).", "Path down to the rocky shore and the sail rocks. Safe at low tide (late afternoon)."),
    "papan-informasi-tanjung-layar": ("Papan nama & informasi Tanjung Layar.", "Tanjung Layar name & information board."),
}
for t in titik:
    if t["id"] in DESKRIPSI: t["deskripsi"], t["deskripsi_en"] = DESKRIPSI[t["id"]]
# titik tambahan (bukan dari survei)
titik += [
    {"id": "batu-layar", "kategori": "spot", "nama": "Batu Layar (Tanjung Layar)", "nama_en": "Sail rocks (Tanjung Layar)", "lat": batu[0], "lng": batu[1], "aktif": True,
     "deskripsi": "Dua batu karang besar menyerupai layar kapal, ikon Sawarna. Paling aman didekati sore hari saat air laut surut; jangan mendekat saat pasang.",
     "deskripsi_en": "Two huge rocks shaped like a ship's sails, Sawarna's icon. Safest to approach in the late afternoon at low tide; stay away at high tide."},
    {"id": "pertigaan-ciantir-tanjung-layar", "kategori": "akses", "nama": "Pertigaan: Ciantir lurus, Tanjung Layar belok kiri", "nama_en": "Junction: Ciantir straight on, Tanjung Layar turn left",
     "lat": pertigaan[0], "lng": pertigaan[1], "aktif": True,
     "deskripsi": "Ada papan penunjuk arah. Dari sini ke Tanjung Layar ±1,2 km lewat jalan pantai; dari parkir mobil atau Pintu Masuk 1 total ±24 menit jalan kaki, ±7 menit motor/ojek.",
     "deskripsi_en": "There is a direction sign. About 1.2 km to Tanjung Layar along the beach road; from the car parks or Entrance 1, about 24 minutes on foot or 7 minutes by motorbike/ojek in total."},
]

# kawasan: penyangga titik warung / penginapan (selatan peta Ciantir) digabung → poligon (raster sederhana)
def kawasan(pts, r_m, step_m=6):
    if not pts: return None
    la0 = min(p[0] for p in pts) - 0.001; ln0 = min(p[1] for p in pts) - 0.001
    sx, sy = 110574 * COS / step_m, 110574 / step_m
    W = int((max(p[1] for p in pts) + 0.001 - ln0) * sx) + 1; H = int((max(p[0] for p in pts) + 0.001 - la0) * sy) + 1
    g = [[0] * W for _ in range(H)]; rr = int(r_m / step_m)
    for la, ln in pts:
        cx, cy = int((ln - ln0) * sx), int((la - la0) * sy)
        for j in range(max(0, cy - rr), min(H, cy + rr + 1)):
            for i in range(max(0, cx - rr), min(W, cx + rr + 1)):
                if (i - cx) ** 2 + (j - cy) ** 2 <= rr * rr: g[j][i] = 1
    # kontur: batas sel terisi (urutkan sudut terhadap pusat → cukup untuk kawasan memanjang & cembung lokal)
    sel = [(j, i) for j in range(H) for i in range(W) if g[j][i] and (j in (0, H - 1) or i in (0, W - 1) or not (g[j-1][i] and g[j+1][i] and g[j][i-1] and g[j][i+1]))]
    return [[round(la0 + j / sy, 6), round(ln0 + i / sx, 6)] for j, i in sel]

def lambung(pts):  # convex hull (Andrew)
    pts = sorted(set(map(tuple, pts)))
    if len(pts) < 3: return [list(p) for p in pts]
    def cr(o, a, b): return (a[1] - o[1]) * (b[0] - o[0]) - (a[0] - o[0]) * (b[1] - o[1])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return [list(p) for p in lo[:-1] + up[:-1]]

SELATAN_CIANTIR = -6.9868  # selatan batas peta Ciantir: kawasan Tanjung Layar
warung = [(t["lat"], t["lng"]) for t in titik if t["kategori"] == "kuliner" and t["lat"] < SELATAN_CIANTIR]
inap = [(t["lat"], t["lng"]) for t in titik if t["kategori"] == "penginapan" and t["lat"] < SELATAN_CIANTIR]
def poligon_kawasan(pts, r):
    tepi = kawasan(pts, r)
    # kawasan memanjang di sepanjang jalan pantai: lambung tiap segmen 120 m agar tidak menutup daratan di belakangnya
    urut = sorted(pts, key=lambda p: p[0])
    bag, hasil = [], []
    for p in urut:
        if bag and (bag[0][0] - p[0]) * 110574 > 120: hasil.append(bag); bag = []
        bag.append(p)
    if bag: hasil.append(bag)
    pol = []
    for b in hasil:
        sekitar = [q for q in tepi if min(abs(q[0] - x[0]) for x in b) * 110574 < 60]
        pol.append(lambung(sekitar + [list(x) for x in b]))
    return pol
def gabung(pols):  # satu poligon: lambung semua bagian (kawasan memanjang ramping)
    semua = [q for p in pols for q in p]
    # sabuk: sisi kiri (barat) dari atas ke bawah, lalu sisi kanan dari bawah ke atas
    pita = []
    for p in pols:
        la = sorted(set(round(q[0], 4) for q in p))
        for l in la:
            baris = [q for q in p if round(q[0], 4) == l]
            pita.append((l, min(q[1] for q in baris), max(q[1] for q in baris)))
    pita.sort(reverse=True)
    return [[l, a] for l, a, b in pita] + [[l, b] for l, a, b in reversed(pita)]
# Kawasan = pita mengikuti jalan pantai (warung & penginapan berjajar memanjang di tepi jalan):
#   UMKM = ±25 m kiri-kanan jalan; penginapan = 25–60 m di sisi darat (kiri arah ke selatan = timur/darat)
def pita(line, kiri, kanan):
    L, R = [], []
    for i, q in enumerate(line):
        p = line[max(0, i - 1)]; n = line[min(len(line) - 1, i + 1)]
        dx = (n[1] - p[1]) * 110574 * COS; dy = (n[0] - p[0]) * 110574; l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l  # normal kiri (darat)
        geser = lambda m: [round(q[0] + ny * m / 110574, 6), round(q[1] + nx * m / (110574 * COS), 6)]
        L.append(geser(kiri)); R.append(geser(kanan))
    return L + R[::-1]
def potong(line, lat_utara, lat_selatan):
    return [q for q in line if lat_selatan <= q[0] <= lat_utara]
jalan = GEO["jalur"]
selatan_warung = min(p[0] for p in warung) - 0.0001
zU = pita(potong(jalan, SELATAN_CIANTIR, selatan_warung), 25, -25)
zH = pita(potong(jalan, SELATAN_CIANTIR, min(p[0] for p in inap) - 0.0001), 60, 25)
tengah = lambda pts: [round(sorted(p[0] for p in pts)[len(pts) // 2], 6), round(sorted(p[1] for p in pts)[len(pts) // 2], 6)]

data = {
    "pulau": PULAU, "batas": PULAU,
    "zona": [
        {"id": "zona-umkm", "nama": "Kawasan UMKM Tanjung Layar", "nama_en": "Tanjung Layar food stalls", "warna": "#F8C111", "warnaIkon": "#3A2C00", "ikon": "toko",
         "label": tengah(warung), "deskripsi": "Deretan warung makan, kopi, dan jajanan di sepanjang jalan pantai menuju Tanjung Layar.",
         "deskripsi_en": "Rows of food, coffee and snack stalls along the beach road to Tanjung Layar.", "koordinat": zU},
        {"id": "zona-homestay", "nama": "Kawasan Penginapan Tanjung Layar", "nama_en": "Tanjung Layar homestays", "warna": "#21A58E", "ikon": "rumah",
         "label": tengah(inap), "tautan": "visitSawarna", "deskripsi": "Penginapan dan villa warga di sepanjang pantai menuju Tanjung Layar.",
         "deskripsi_en": "Village guesthouses and villas along the coast to Tanjung Layar.", "koordinat": zH},
    ],
    "jalur": {"nama": "Jalur dari pertigaan Ciantir ke Tanjung Layar", "nama_en": "Route from the Ciantir junction to Tanjung Layar", "koordinat": GEO["jalur"]},
    "dekorasi": dekorasi + [{"jenis": "papan-arah", "lat": round(pertigaan[0] + 0.00004, 6), "lng": round(pertigaan[1] - 0.00006, 6)}],
    "geografi": {"pantaiLaut": GEO["pantaiLaut"], "pantaiDalam": GEO["pantaiDalam"], "selatan": -6.9985},
    "landmark": [{"jenis": "batu-layar", "lat": batu[0], "lng": batu[1]}],
    "titik": titik,
}
js = f"""/*
 * Peta detail Tanjung Layar. Dibuat oleh tools/siapkan-tanjung-layar.py — jangan disunting manual;
 * ubah data/tanjung-layar.json atau data/survei-earth-v2.kml lalu jalankan ulang skripnya.
 * Kategori, keselamatan, dan pengaturan umum memakai milik peta Ciantir (js/data.js).
 */
(function (C) {{
  const D = {json.dumps(data, ensure_ascii=False)};
  window.PETA_TANJUNG_LAYAR = Object.assign(D, {{
    id: "tanjung-layar",
    config: Object.assign({{}}, C.config, {{
      id: "tanjung-layar", judul: "Tanjung Layar", judul_en: "Tanjung Layar",
      pusat: {json.dumps(tengah([(t['lat'], t['lng']) for t in titik if t['lat'] < SELATAN_CIANTIR]))},
      sorot: {json.dumps(batu)}, sorotZoom: 18.25, // animasi pembuka: ke batu layar
      pesanWhatsApp: {{ id: "Halo, saya lihat {{nama}} dari Peta Tanjung Layar. ", en: "Hello, I found {{nama}} on the Tanjung Layar map. " }},
    }}),
    ilustrasi: {{ tiles: (window.TILE_DASAR || "assets/tiles/") + "tanjung-layar/{{arah}}/{{z}}/{{x}}/{{y}}.webp?v=tl1" }}, // awalan: js/tile-dasar.js
    label: [
      {{ teks: "Tanjung Layar", teks_en: "Tanjung Layar", lokasi: {json.dumps(batu)}, tipe: "alam", zoomMin: 17 }},
    ],
    kategori: C.kategori,
    jalur2: null, jembatan: null,
    keselamatan: Object.assign({{}}, C.keselamatan, {{ evakuasi: null }}),
    qr: {{}},
  }});
}})(window.PETA);
"""
OUT.write_text(js, encoding="utf-8", newline="")
print("Tanjung Layar:", len(titik), "titik", hitung, "· dekorasi", len(dekorasi), "· kawasan UMKM", len(zU), "· penginapan", len(zH))
