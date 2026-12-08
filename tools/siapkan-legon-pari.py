"""
Data peta detail Pantai Legon Pari -> js/data-legon-pari.js

    python tools/siapkan-legon-pari.py

Masukan:
  data/legon-pari.json      batas gambar & titik penting (gang masuk, parkir, jembatan Cisawarna, gapura, Karang
                            Beureum & Karang Taraje dari Google Maps)
  data/survei-earth-v2.kml  proyek Google Earth tim KKN ("Ciantir map project", 3 Des 2026)
  data/sawarna.json         garis pantai OSM;  data/nyata.json  jalan OSM (jalur gang → pantai & jalan pantai)

Aturan (pengguna, 4 Des 2026):
  - wilayah: gang masuk / parkir mobil sampai Karang Taraje; Karang Beureum & Karang Taraje = spot wisata
  - warung & penginapan: pin KECIL per tempat (bukan hanya kawasan); kawasan UMKM tetap diwarnai
  - toilet, musholla, keselamatan, parkir, akses, info, spot = pin biasa
  - "Penanda letak tanpa judul" & "Tanda Titik Kumpul" dihapus; "Tempat Minum2" dihapus (9 Des 2026); bendera merah dilewati
  - animasi pembuka ke pintu awal masuk (gang gerbang awal); ikon khas = perahu nelayan
"""
import heapq, json, math, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from golongan_survei import golongkan  # aturan bersama peta Ciantir & Tanjung Layar

GEO = json.loads((ROOT / "data" / "legon-pari.json").read_text(encoding="utf-8"))
SAW = json.loads((ROOT / "data" / "sawarna.json").read_text(encoding="utf-8"))
NY = json.loads((ROOT / "data" / "nyata.json").read_text(encoding="utf-8"))
KML = (ROOT / "data" / "survei-earth-v2.kml").read_text(encoding="utf-8")
OUT = ROOT / "js" / "data-legon-pari.js"
B = GEO["batasGambar"]
COS = math.cos(math.radians(-6.987))
M = 110574  # meter per derajat lintang
jarak = lambda a, b: math.hypot((a[0] - b[0]) * M, (a[1] - b[1]) * M * COS)
r6 = lambda p: [round(p[0], 6), round(p[1], 6)]

# ---------------------------------------------------------------- wilayah pulau (gang masuk → teluk → Karang Taraje)
PULAU = [[-6.9790, 106.3136], [-6.9790, 106.3194], [-6.9822, 106.3214], [-6.9846, 106.3258], [-6.9857, 106.3286],
         [-6.9903, 106.3291], [-6.9931, 106.3283], [-6.9935, 106.3196], [-6.9926, 106.3158], [-6.9892, 106.3148],
         [-6.9851, 106.3138], [-6.9815, 106.3129]]

def di_dalam(lat, lng, poly=PULAU):
    c = False
    for i in range(len(poly)):
        (ya, xa), (yb, xb) = poly[i], poly[i - 1]
        if (ya > lat) != (yb > lat) and lng < (xb - xa) * (lat - ya) / (yb - ya) + xa: c = not c
    return c

# ---------------------------------------------------------------- garis pantai OSM (barat daya → teluk → timur; laut di kanan)
def garis_pantai():
    m = 0.0008
    for g in SAW["pantai"]:
        idx = [i for i, p in enumerate(g) if B["selatan"] - m <= p[0] <= B["utara"] + m and B["barat"] - m <= p[1] <= B["timur"] + m]
        if idx: return [r6(p) for p in g[max(0, idx[0] - 1): idx[-1] + 2]]
    raise SystemExit("garis pantai OSM tidak ditemukan")
LAUT = garis_pantai()

def geser(line, lebar):
    """offset garis lat/lng sejauh lebar(p) meter ke kiri arah garis (= darat); lebar bisa fungsi"""
    out = []
    for i, q in enumerate(line):
        p, n = line[max(0, i - 1)], line[min(len(line) - 1, i + 1)]
        dx, dy = (n[1] - p[1]) * M * COS, (n[0] - p[0]) * M
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        w = lebar(q) if callable(lebar) else lebar
        out.append(r6([q[0] + ny * w / M, q[1] + nx * w / (M * COS)]))
    return out

# pasir: lebar ±35 m di lengkung pantai teluk utara, menipis ke karang di sisi barat & timur
def lebar_pasir(q):
    la, ln = q
    if la > -6.9893 and 106.3207 <= ln <= 106.3262:
        tepi = min(ln - 106.3207, 106.3262 - ln) * M * COS  # meter dari ujung lengkung
        return 8 + min(1, tepi / 80) * 27
    return 6
DALAM = geser(LAUT, lebar_pasir)
# bagian "spit" generator (2 titik pertama) — di Legon Pari hanya potongan pantai barat daya
SPIT_LAUT, SPIT_DALAM = LAUT[:2], DALAM[:2]

# ---------------------------------------------------------------- jalan OSM: graf & jalur terpendek
graf = {}
for j in NY["jalan"]:
    g = [tuple(r6(p)) for p in j["garis"]]
    for a, b in zip(g, g[1:]):
        w = jarak(a, b)
        graf.setdefault(a, []).append((b, w)); graf.setdefault(b, []).append((a, w))
simpul = [n for n in graf if B["selatan"] - 0.002 <= n[0] <= B["utara"] + 0.002 and B["barat"] - 0.002 <= n[1] <= B["timur"] + 0.002]
terdekat = lambda p: min(simpul, key=lambda n: jarak(n, p))
def rute(a, b):
    a, b = terdekat(a), terdekat(b)
    dist, dari, q = {a: 0}, {}, [(0, a)]
    while q:
        d, u = heapq.heappop(q)
        if u == b: break
        if d > dist[u]: continue
        for v, w in graf[u]:
            if d + w < dist.get(v, 1e18): dist[v] = d + w; dari[v] = u; heapq.heappush(q, (d + w, v))
    jalan, u = [b], b
    while u != a: u = dari[u]; jalan.append(u)
    return [list(p) for p in reversed(jalan)], dist[b]
JALUR, panjang_jalur = rute(GEO["gangMasuk"], GEO["masukPantai"])
JALAN_PANTAI, panjang_pantai = rute(GEO["masukPantai"], GEO["karangTaraje"])

# ---------------------------------------------------------------- titik survei
NAMA_KHUSUS = {  # nama di KML → (kategori, nama, nama_en, ikon) khusus Legon Pari; None = tidak dipakai
    "PENANDA LETAK TANPA JUDUL": None, "TANDA TITIK KUMPUL": None, "LAPANGAN": None,
    "PARKIR MOBIL WISATA LEGON PARI": ("fasilitas", "Parkir Mobil Wisata Legon Pari", "Legon Pari car park", None),
    "JEMBATAN CISAWARNA": ("akses", "Jembatan Cisawarna", "Cisawarna Bridge", None),
    "GAPURA DESA SAWARNA LEGO PARI": ("akses", "Gapura Pantai Legon Pari", "Legon Pari Beach gate", None),
    "GANG WWELLCOM": ("akses", "Gang Masuk Legon Pari (gerbang awal)", "Legon Pari lane entrance (first gate)", None),
    "PAPAN PETA KAWASAN DESA SAWARNA": ("info", "Papan Peta Kawasan Desa Sawarna", "Sawarna Village area map board", None),
    "TANDA KARANG BEUREUM 250M": ("info", "Papan Arah Karang Beureum (250 m)", "Karang Beureum sign (250 m)", None),
    "PAPAN ASAL USUL KARANG TARAJE": ("info", "Papan Asal-usul Karang Taraje", "Karang Taraje history board", None),
    "JEMBATAN MINI": ("akses", "Jembatan Kecil", "Small footbridge", None),
    "SEWA TENDA DAN TOILET UMUM": ("sewa", "Sewa Tenda & Toilet Umum", "Tent rental & public toilet", None),
    "TEMPAT MINUM2": None,  # dihapus (pengguna, 9 Des 2026)
    "BENSIN": ("kuliner", "Bensin Eceran", "Fuel (retail)", None),
}
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def rapi(nama):
    n = " ".join(nama.replace("&amp;", "&").replace("&apos;", "'").replace("+", " & ").rstrip("?").split())
    n = n.title() if n.isupper() else n[:1].upper() + n[1:]
    return re.sub(r"\bHk\b", "HK", re.sub(r" (Dan|Dll)\b", lambda m: " " + m.group(1).lower(), n))

titik, dekorasi, dipakai, hitung = [], [], {}, {}
for p in re.findall(r"<Placemark.*?</Placemark>", KML, re.S):
    if "<Point" not in p: continue
    nama = re.search(r"<name>(.*?)</name>", p, re.S).group(1).strip()
    lng, lat = map(float, re.search(r"<coordinates>\s*(.*?)\s*</coordinates>", p, re.S).group(1).split(",")[:2])
    if not di_dalam(lat, lng) or lng < 106.3145: continue  # hanya wilayah Legon Pari (barat = peta Ciantir / Tanjung Layar)
    kunci = " ".join(nama.upper().split())
    if kunci in NAMA_KHUSUS:
        g = NAMA_KHUSUS[kunci]
        if g is None: continue
    else:
        g = golongkan(nama)
    if not g: continue
    if g[0] == "dekorasi":
        dekorasi.append({"jenis": g[1], "lat": round(lat, 6), "lng": round(lng, 6)}); continue
    kat, tampil, tampil_en, ikon = g
    tampil = tampil or rapi(nama); tampil_en = tampil_en or tampil
    dasar = slug(tampil); k = dipakai.get(dasar, 0) + 1; dipakai[dasar] = k
    tid = dasar if k == 1 else f"{dasar}-{k}"
    hitung[kat] = hitung.get(kat, 0) + 1
    t = {"id": tid, "kategori": kat, "nama": tampil, "nama_en": tampil_en, "lat": round(lat, 6), "lng": round(lng, 6), "survei": True, "aktif": True}
    if nama.endswith("?"): t["perluCek"] = True
    if ikon: t["ikon"] = ikon
    if kat in ("kuliner", "penginapan", "sewa"): t["kecil"] = True  # pin kecil per warung / penginapan (pengguna)
    titik.append(t)

DESKRIPSI = {
    "parkir-mobil-wisata-legon-pari": ("Lapangan parkir mobil Rp25.000, sebelum Jembatan Cisawarna (jembatan hanya untuk motor & pejalan kaki). Dari sini ke Pantai Legon Pari ±18 menit jalan kaki atau ±6 menit naik motor; jalurnya naik-turun dan cukup menguras tenaga.",
                                       "Car park on the field, IDR 25,000, before Cisawarna Bridge (the bridge is for motorbikes and walkers only). From here to Legon Pari Beach about 18 minutes on foot or 6 minutes by motorbike; the path goes up and down and is fairly tiring."),
    "jembatan-cisawarna": ("Jembatan di atas Sungai Cisawarna, hanya bisa dilewati motor dan pejalan kaki. Mobil parkir di lapangan sebelum jembatan.",
                           "Bridge over the Cisawarna River for motorbikes and walkers only. Cars park on the field before the bridge."),
    "gapura-pantai-legon-pari": ("Pintu masuk jalur ke Pantai Legon Pari. Tiket masuk Rp10.000/orang.",
                                 "Entrance to the path to Legon Pari Beach. Entrance ticket IDR 10,000/person."),
    "gang-masuk-legon-pari-gerbang-awal": ("Gerbang awal gang menuju Pantai Legon Pari. Dari sini ±22 menit jalan kaki atau ±8 menit naik motor; jalurnya naik-turun, tidak datar.",
                                           "First gate of the lane to Legon Pari Beach. From here about 22 minutes on foot or 8 minutes by motorbike; the path goes up and down, not flat."),
    "perahu-nelayan": ("Perahu-perahu nelayan bersandar di pasir Teluk Legon Pari, ikon pantai ini dan tempat foto favorit.",
                       "Fishing boats pulled up on the sand of Legon Pari bay, the beach's icon and a favourite photo spot."),
}
for t in titik:
    if t["id"] in DESKRIPSI: t["deskripsi"], t["deskripsi_en"] = DESKRIPSI[t["id"]]
# spot tambahan dari Google Maps (pengguna, 4 Des 2026)
titik += [
    {"id": "karang-beureum", "kategori": "spot", "nama": "Pantai Karang Beureum", "nama_en": "Karang Beureum Beach", "lat": GEO["karangBeureum"][0], "lng": GEO["karangBeureum"][1], "aktif": True,
     "deskripsi": "Pantai berkarang di sisi barat Teluk Legon Pari, ±250 m dari papan arah di jalur menuju Legon Pari.",
     "deskripsi_en": "A rocky beach on the west side of Legon Pari bay, about 250 m from the sign on the path to Legon Pari."},
    {"id": "karang-taraje", "kategori": "spot", "nama": "Pantai Karang Taraje", "nama_en": "Karang Taraje Beach", "lat": GEO["karangTaraje"][0], "lng": GEO["karangTaraje"][1], "aktif": True,
     "deskripsi": "Karang bertingkat seperti tangga (taraje) di ujung timur Teluk Legon Pari; ombak memecah di sela karang. Hati-hati licin dan jangan turun saat ombak besar.",
     "deskripsi_en": "Stepped rocks like a ladder (taraje) at the east end of Legon Pari bay, with waves breaking between them. Mind the slippery rocks and stay off them in big waves."},
]
hitung["spot"] = hitung.get("spot", 0) + 2

# ---------------------------------------------------------------- kawasan
def pita(line, kiri, kanan):
    return geser(line, kiri) + geser(line, kanan)[::-1]
zU = pita(JALAN_PANTAI, 28, -26)       # warung berjajar di kiri-kanan jalan pantai
BATAS = pita(JALAN_PANTAI, 75, -50)    # kawasan inti: permukiman tepi pantai (detail rumah lebih rapat)
# hamparan karang di kaki Karang Taraje & Karang Beureum (tampak saat surut)
def potong_dekat(line, pusat, r): return [q for q in line if jarak(q, pusat) < r]
KARANG = [pita(potong_dekat(LAUT, GEO["karangTaraje"], 170), -6, -70), pita(potong_dekat(LAUT, GEO["karangBeureum"], 120), -5, -45)]
warung = [(t["lat"], t["lng"]) for t in titik if t["kategori"] == "kuliner"]
tengah = lambda pts: [round(sorted(p[0] for p in pts)[len(pts) // 2], 6), round(sorted(p[1] for p in pts)[len(pts) // 2], 6)]

# ---------------------------------------------------------------- tebing batu di kedua tanjung (pengguna, 8 Des 2026)
# sama dengan bukit tebing Goa Langir: potongan lereng berjajar dari kaki (garis pantai, digeser ke darat) ke darat,
# baris bawah bermuka lukisan tebing batu, pohon biasa di atasnya; kedua ujung tiap tebing melandai
TT = GEO["tebingTanjung"]
def resample(line, step):
    out, sisa = [line[0]], 0.0
    for a, b in zip(line, line[1:]):
        d = jarak(a, b); t = step - sisa
        while t <= d:
            out.append([a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d]); t += step
        sisa = d - (t - step)
    return out
BUKIT = []
for tj in TT["tanjung"]:
    pusat = GEO[tj["pusat"]]
    idx = [i for i, q in enumerate(LAUT) if jarak(q, pusat) <= tj["radius"]]
    if len(idx) < 2: continue
    kaki = resample(geser(LAUT[idx[0]: idx[-1] + 1], TT["geserDarat"]), TT["jarakKolom"])
    n = len(kaki)
    for i, q in enumerate(kaki):
        a, b = kaki[max(0, i - 2)], kaki[min(n - 1, i + 2)]
        dx, dy = (b[1] - a[1]) * M * COS, (b[0] - a[0]) * M
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        landai = min(1, 0.35 + 0.65 * min(i, n - 1 - i) / TT["ujungLandai"])
        for d in range(0, TT["dalam"] + 1, TT["jarakBaris"]):
            p = [q[0] + ny * d / M, q[1] + nx * d / (M * COS)]
            if not di_dalam(p[0], p[1]): continue
            u = min(1, d / TT["dalam"])
            h = (TT["tinggiKaki"] + (TT["tinggiPuncak"] - TT["tinggiKaki"]) * (1 - (1 - u) ** 2)) * landai
            k = d // TT["jarakBaris"]
            batu = (2 if k == TT["barisBatu"] - 1 else 1) if k < TT["barisBatu"] else 0
            BUKIT.append([round(p[0], 6), round(p[1], 6), round(h), batu, round(nx, 2), round(ny, 2), 0])

data = {
    "pulau": PULAU, "batas": BATAS,
    "zona": [
        {"id": "zona-umkm", "nama": "Kawasan UMKM Legon Pari", "nama_en": "Legon Pari food stalls", "warna": "#F8C111", "warnaIkon": "#3A2C00", "ikon": "toko",
         "label": tengah(warung), "deskripsi": "Deretan warung makan, ikan bakar, kopi, dan jajanan di sepanjang jalan pantai Teluk Legon Pari. Beberapa warung juga menyediakan toilet dan musholla.",
         "deskripsi_en": "Rows of food, grilled fish, coffee and snack stalls along the Legon Pari bay beach road. Some stalls also provide a toilet and a prayer room.", "koordinat": zU},
    ],
    "jalur": {"nama": "Jalur dari gang masuk ke Pantai Legon Pari", "nama_en": "Path from the lane entrance to Legon Pari Beach", "koordinat": JALUR},
    "jembatan": [GEO["parkirMobil"], GEO["gapura"]] and None,
    "dekorasi": dekorasi,
    "geografi": {"batasGambar": B, "pantaiLaut": LAUT[1:], "pantaiDalam": DALAM[1:], "pantaiSpitLaut": SPIT_LAUT, "pantaiSpitDalam": SPIT_DALAM,
                 "sawah": [], "sawahUtara": [], "hutan": [], "lapangan": []},
    "tutupan": "data/tutupan-legon-pari.json",
    "landmark": [{"jenis": "perahu-nelayan", "lat": GEO["perahu"][0], "lng": GEO["perahu"][1]}],
    "jalurTerlihat": True,  # pohon yang menutupi jalur gang → pantai disingkirkan per arah pandang (agar mudah dibaca)
    "warnaJembatan": ["#D8402F", "#8F2118"],
    "pinDiJembatan": "jembatan-cisawarna",  # pin jembatan ditaruh di atas jembatan merah yang digambar  # Jembatan Cisawarna merah (batas mobil, hanya motor & pejalan kaki)
    "kapalNelayan": True,  # kapal & perahu memakai gambar kapal nelayan dari pengguna (tools/ilustrasi/gambar/nelayan*.png)
    "lautPulau": 560,  # teluk ±500 m: laut di dalam pulau cukup lebar agar seluruh teluk ikut tergambar
    "karang": [k for k in KARANG if len(k) >= 6],
    "bukit": BUKIT,
    "tepiPulauLukisan": True,  # sisi pulau = lukisan tebing cat air (tools/ilustrasi/gambar/tebing-pulau.jpg)
    "titik": titik,
}
js = f"""/*
 * Peta detail Pantai Legon Pari. Dibuat oleh tools/siapkan-legon-pari.py — jangan disunting manual;
 * ubah data/legon-pari.json atau data/survei-earth-v2.kml lalu jalankan ulang skripnya.
 * Kategori, keselamatan, dan pengaturan umum memakai milik peta Ciantir (js/data.js).
 */
(function (C) {{
  const D = {json.dumps(data, ensure_ascii=False)};
  window.PETA_LEGON_PARI = Object.assign(D, {{
    id: "legon-pari",
    config: Object.assign({{}}, C.config, {{
      id: "legon-pari", judul: "Pantai Legon Pari", judul_en: "Legon Pari Beach",
      pusat: {json.dumps(tengah([(t['lat'], t['lng']) for t in titik]))},
      sorot: {json.dumps(GEO["gangMasuk"])}, sorotZoom: 18.25, // animasi pembuka: ke pintu awal masuk (gang gerbang awal)
      pesanWhatsApp: {{ id: "Halo, saya lihat {{nama}} dari Peta Pantai Legon Pari. ", en: "Hello, I found {{nama}} on the Legon Pari Beach map. " }},
    }}),
    // tile di proyek Pages kedua (repo digitaldesasawarna/sawarna-tiles-2): batas 20.000 file per proyek
    ilustrasi: {{ tiles: (window.TILE_DASAR_2 || "assets/tiles/") + "legon-pari/{{arah}}/{{z}}/{{x}}/{{y}}.webp?v=lp5" }}, // awalan: js/tile-dasar.js
    label: [
      {{ teks: "Teluk Legon Pari", teks_en: "Legon Pari Bay", lokasi: [-6.9893, 106.3236], tipe: "alam", zoomMin: 16.5 }},
      {{ teks: "Karang Taraje", teks_en: "Karang Taraje", lokasi: {json.dumps(GEO["karangTaraje"])}, tipe: "alam", zoomMin: 17.25 }},
      {{ teks: "Karang Beureum", teks_en: "Karang Beureum", lokasi: {json.dumps(GEO["karangBeureum"])}, tipe: "alam", zoomMin: 17.25 }},
    ],
    kategori: C.kategori,
    jalur2: null,
    keselamatan: Object.assign({{}}, C.keselamatan, {{ evakuasi: null }}),
    qr: {{}},
  }});
}})(window.PETA);
"""
OUT.write_text(js, encoding="utf-8", newline="")
print(f"Legon Pari: {len(titik)} titik {hitung} · dekorasi {len(dekorasi)} · jalur {len(JALUR)} titik ({panjang_jalur:.0f} m) · jalan pantai {panjang_pantai:.0f} m · pantai {len(LAUT)} titik")
