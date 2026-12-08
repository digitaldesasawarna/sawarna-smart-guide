"""
Data peta detail Pantai Goa Langir -> js/data-goa-langir.js

    python tools/siapkan-goa-langir.py

Masukan:
  data/goa-langir.json        batas gambar, titik penting (gerbang di jalan raya, plang, parkir, mulut goa), lebar pasir
  data/survei-earth-v2.kml    proyek Google Earth tim KKN: titik usaha & fasilitas, garis "Jalur Pantai Goa Langir"
                              (gerbang → pantai → goa), poligon Parkiran / Camp Area
  data/sawarna.json           garis pantai OSM;  data/nyata-goa-langir.json  bangunan & jalan OSM

Aturan (pengguna, 7 Des 2026):
  - wilayah: gerbang & area parkir sampai mulut goa; animasi pembuka ke area parkir (pintu masuk pantai)
  - seperti Legon Pari: warung & penginapan pin KECIL; toilet, musholla, keselamatan, parkir, akses, info, spot = pin biasa
  - bendera merah & tong sampah dilewati; gazebo, ayunan, tempat duduk = gambar kecil di peta tanpa pin
  - ikon khas = mulut goa karang (gambar dari pengguna: tools/ilustrasi/gambar/goa-langir.png)
"""
import json, math, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from golongan_survei import golongkan  # aturan bersama peta Ciantir, Tanjung Layar, Legon Pari

GEO = json.loads((ROOT / "data" / "goa-langir.json").read_text(encoding="utf-8"))
SAW = json.loads((ROOT / "data" / "sawarna.json").read_text(encoding="utf-8"))
KML = (ROOT / "data" / "survei-earth-v2.kml").read_text(encoding="utf-8")
OUT = ROOT / "js" / "data-goa-langir.js"
B = GEO["batasGambar"]
COS = math.cos(math.radians(-6.975))
M = 110574  # meter per derajat lintang
jarak = lambda a, b: math.hypot((a[0] - b[0]) * M, (a[1] - b[1]) * M * COS)
r6 = lambda p: [round(p[0], 6), round(p[1], 6)]

# ---------------------------------------------------------------- wilayah pulau (gerbang di jalan raya → pantai → goa)
PULAU = [[-6.9722, 106.2886], [-6.9722, 106.2960], [-6.9726, 106.2980], [-6.9734, 106.2988], [-6.9752, 106.2989],
         [-6.9793, 106.2988], [-6.9790, 106.2950], [-6.9780, 106.2915], [-6.9772, 106.2886]]

def di_dalam(lat, lng, poly=PULAU):
    c = False
    for i in range(len(poly)):
        (ya, xa), (yb, xb) = poly[i], poly[i - 1]
        if (ya > lat) != (yb > lat) and lng < (xb - xa) * (lat - ya) / (yb - ya) + xa: c = not c
    return c

# ---------------------------------------------------------------- garis pantai OSM (barat → timur; laut di kanan)
def garis_pantai():
    """garis pantai OSM terputus di mulut goa (dua way): potongan di batas gambar disambung barat → timur"""
    m = 0.0008
    potong = []
    for g in SAW["pantai"]:
        idx = [i for i, p in enumerate(g) if B["selatan"] - m <= p[0] <= B["utara"] + m and B["barat"] - m <= p[1] <= B["timur"] + m]
        if idx:
            seg = [r6(p) for p in g[max(0, idx[0] - 1): idx[-1] + 2]]
            potong.append(seg if seg[0][1] < seg[-1][1] else seg[::-1])
    if not potong: raise SystemExit("garis pantai OSM tidak ditemukan")
    out = []
    for seg in sorted(potong, key=lambda s: s[0][1]):
        out += seg[1:] if out and jarak(out[-1], seg[0]) < 1 else seg
    return out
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

# pasir: sempit di kaki tebing goa (barat), melebar ke timur sampai muara (diukur dari citra)
def lebar_pasir(q):
    t = GEO["lebarPasir"]; ln = q[1]
    if ln <= t[0][0]: return t[0][1]
    for (a, wa), (b, wb) in zip(t, t[1:]):
        if ln <= b: return wa + (wb - wa) * (ln - a) / (b - a)
    return t[-1][1]
DALAM = geser(LAUT, lebar_pasir)
SPIT_LAUT, SPIT_DALAM = LAUT[:2], DALAM[:2]

# ---------------------------------------------------------------- KML: titik, jalur, poligon
def koordinat(p):
    return [[float(y), float(x)] for x, y, *_ in (c.split(",") for c in re.search(r"<coordinates>(.*?)</coordinates>", p, re.S).group(1).split())]
TEMPAT = {}
for p in re.findall(r"<Placemark.*?</Placemark>", KML, re.S):
    n = re.search(r"<name>(.*?)</name>", p, re.S).group(1).strip()
    if "<LineString" in p or "<Polygon" in p: TEMPAT.setdefault(n, koordinat(p))
JALUR = [r6(q) for q in TEMPAT["Jalur Pantai Goa Langir"]]  # gerbang (jalan raya) → pantai → goa, digambar tim KKN
panjang_jalur = sum(jarak(a, b) for a, b in zip(JALUR, JALUR[1:]))
tengah_poly = lambda poly: r6([sum(q[0] for q in poly[:-1]) / (len(poly) - 1), sum(q[1] for q in poly[:-1]) / (len(poly) - 1)])

NAMA_KHUSUS = {  # nama di KML → (kategori, nama, nama_en, ikon) khusus Goa Langir; None = tidak dipakai
    "UNTITLED PLACEMARK": None, "TENDA TENDA": None, "TANDA BATAS AREA CAMPING GROUND": None,
    "HIMBAUAN BUANG TEMPAT SAMPAH": None,  # papan kebersihan: bukan informasi keselamatan
    "GAZEBO PENJAGA PANTAI": ("dekorasi", "gazebo"),  # pos penjaga pantai sudah ada sebagai titik sendiri
    "GOA": ("spot", "Goa Langir", "Goa Langir cave", None),
    "PANTAI GOA LANGIR SPOT FOTO": ("spot", "Spot Foto Pantai Goa Langir", "Goa Langir Beach photo spot", None),
    "AREA PARKIR WISATA GOALANGIR": ("fasilitas", "Area Parkir Wisata Goa Langir", "Goa Langir car park", None),
    "GERBANG GOA LANGIR": ("akses", "Gerbang Goa Langir", "Goa Langir gate", None),
    "HIMBAUAN DILARANG BERENANG": ("keselamatan", "Papan Dilarang Berenang", "No swimming sign", None),
    "SEWA TIKAR TRIPOT": ("sewa", "Sewa Tikar & Tripod", "Mat & tripod rental", None),
    "TENDA & ATV": ("sewa", "Sewa Tenda & ATV", "Tent & ATV rental", None),
    "PENGINAPAMN SAGARA PUTRA 1 + PARKIR MOTOR": ("penginapan", "Penginapan Sagara Putra 1 & Parkir Motor", "Sagara Putra 1 guesthouse & motorbike parking", None),
    "PENGREREUHAN GOA LANGIR": ("kuliner", "Pangreureuhan Goa Langir", "Pangreureuhan Goa Langir (rest stop)", None),
}
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def rapi(nama):
    n = " ".join(nama.replace("&amp;", "&").replace("&apos;", "'").replace("+", " & ").rstrip("?").split())
    n = n.title() if n.isupper() else n[:1].upper() + n[1:]
    return re.sub(r" (Dan|Dll)\b", lambda m: " " + m.group(1).lower(), n)

titik, dekorasi, dipakai, hitung = [], [], {}, {}
for p in re.findall(r"<Placemark.*?</Placemark>", KML, re.S):
    if "<Point" not in p: continue
    nama = re.search(r"<name>(.*?)</name>", p, re.S).group(1).strip()
    lng, lat = map(float, re.search(r"<coordinates>\s*(.*?)\s*</coordinates>", p, re.S).group(1).split(",")[:2])
    if not di_dalam(lat, lng): continue
    kunci = " ".join(nama.replace("&amp;", "&").upper().split())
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
    if ikon: t["ikon"] = ikon
    if kat in ("kuliner", "penginapan", "sewa"): t["kecil"] = True  # pin kecil per warung / penginapan (pengguna)
    titik.append(t)
# area dari poligon KML (tim KKN): parkir mobil di tengah pantai & area camping
for nama_kml, t in [("Parkiran", {"id": "parkiran", "kategori": "fasilitas", "nama": "Parkiran", "nama_en": "Parking"}),
                    ("Camp Area", {"id": "area-camping", "kategori": "spot", "nama": "Area Camping", "nama_en": "Camping area"})]:
    la, ln = tengah_poly(TEMPAT[nama_kml]); titik.append(dict(t, lat=la, lng=ln, survei=True, aktif=True))
    hitung[t["kategori"]] = hitung.get(t["kategori"], 0) + 1

# Goa Langir: pin di mulut goa (node OSM cave_entrance), bukan titik survei yang sedikit di darat
for t in titik:
    if t["id"] == "goa-langir": t["lat"], t["lng"] = GEO["goa"]

DESKRIPSI = {
    "goa-langir": ("Goa karang di kaki tebing tepi laut, ikon pantai ini. Bisa dijelajahi saat air surut; saat pasang tinggi ombak bisa sampai ke dinding tebing, jadi jangan masuk.",
                   "A rock cave at the foot of the seaside cliff, the beach's icon. You can explore it at low tide; at high tide waves can reach the cliff wall, so stay out."),
    "gerbang-goa-langir": ("Gerbang masuk dari jalan raya Sawarna–Bayah. Dari sini jalan turun ke pantai lalu menyusuri pasir ke parkir, warung, dan goa (±940 m ke goa).",
                           "Entrance gate from the Sawarna–Bayah main road. From here the road goes down to the beach and along the sand to the parking, food stalls and the cave (about 940 m to the cave)."),
    "area-parkir-wisata-goa-langir": ("Area parkir wisata. Mobil Rp25.000 · motor Rp5.000 · mikrobus Rp50.000 · bus Rp100.000. Tiket masuk Rp10.000/orang.",
                                      "Visitor car park. Car IDR 25,000 · motorbike IDR 5,000 · minibus IDR 50,000 · bus IDR 100,000. Entrance ticket IDR 10,000/person."),
    "area-camping": ("Area berkemah di pasir dekat tebing. Camping Rp35.000; tenda bisa disewa di dekatnya.",
                     "Camping area on the sand near the cliff. Camping IDR 35,000; tents can be rented nearby."),
    "papan-dilarang-berenang": ("Ombak dan arus di pantai ini kuat: dilarang berenang. Bermain di pasir dan tepi air saja, dan ikuti arahan penjaga pantai.",
                                "Waves and currents here are strong: no swimming. Stay on the sand and the water's edge, and follow the lifeguards."),
}
for t in titik:
    if t["id"] in DESKRIPSI: t["deskripsi"], t["deskripsi_en"] = DESKRIPSI[t["id"]]

# ---------------------------------------------------------------- kawasan
def pita(line, kiri, kanan):
    return geser(line, kiri) + geser(line, kanan)[::-1]
JALUR_PANTAI = [q for q in JALUR if q[1] <= 106.2942]  # bagian jalur di pantai: deretan warung, penginapan & camping
zU = pita(JALUR_PANTAI, 30, -24)
BATAS = pita(JALUR_PANTAI, 70, -55)    # kawasan inti (detail rumah lebih rapat)
# hamparan karang di kaki tebing goa (tampak saat surut)
def potong_dekat(line, pusat, r): return [q for q in line if jarak(q, pusat) < r]
KARANG = [pita(potong_dekat(LAUT, GEO["goa"], 120), -4, -38)]
warung = [(t["lat"], t["lng"]) for t in titik if t["kategori"] == "kuliner"]
tengah = lambda pts: [round(sorted(p[0] for p in pts)[len(pts) // 2], 6), round(sorted(p[1] for p in pts)[len(pts) // 2], 6)]

# ---------------------------------------------------------------- tebing karst (pengguna, 8 Des 2026)
# dinding tebing di sisi kanan jalan dari loket ke pantai: jalur dibalik (goa → gerbang) sehingga kiri = sisi tebing
# (utara di pantai, barat laut di turunan dari gerbang); titik tiap ±14 m, berhenti ±35 m sebelum gerbang (loket)
def jarak_dinding(q):
    for batas, w in GEO["dindingJarak"]:
        if q[1] <= batas: return w
    return GEO["dindingJarak"][-1][1]
balik = JALUR[::-1]
balik = [q for q in balik if q[1] >= GEO["tebing"][-1]["lng"] + 0.0004 and jarak(q, GEO["gerbang"]) > 35]
garis_dinding = geser(balik, jarak_dinding)
DINDING, sisa = [], 0.0
for a, b in zip(garis_dinding, garis_dinding[1:]):
    d = jarak(a, b); t = sisa
    while t < d:
        DINDING.append(r6([a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d])); t += 14
    sisa = t - d

data = {
    "pulau": PULAU, "batas": BATAS,
    "zona": [
        {"id": "zona-umkm", "nama": "Kawasan UMKM Goa Langir", "nama_en": "Goa Langir food stalls", "warna": "#F8C111", "warnaIkon": "#3A2C00", "ikon": "toko",
         "label": tengah(warung), "deskripsi": "Deretan warung makan, ikan bakar, mi ayam, kopi, dan penginapan di tepi pasir Pantai Goa Langir, dari area parkir sampai dekat goa.",
         "deskripsi_en": "Rows of food stalls, grilled fish, noodles, coffee and guesthouses along the sand of Goa Langir Beach, from the car park to near the cave.", "koordinat": zU},
    ],
    "jalur": {"nama": "Jalur dari gerbang ke Pantai Goa Langir", "nama_en": "Path from the gate to Goa Langir Beach", "koordinat": JALUR},
    "dekorasi": dekorasi,
    "geografi": {"batasGambar": B, "pantaiLaut": LAUT[1:], "pantaiDalam": DALAM[1:], "pantaiSpitLaut": SPIT_LAUT, "pantaiSpitDalam": SPIT_DALAM,
                 "sawah": [], "sawahUtara": [], "hutan": [], "lapangan": []},
    "tutupan": "data/tutupan-goa-langir.json",
    "nyata": "data/nyata-goa-langir.json",
    "landmark": [{"jenis": "goa-langir", "lat": GEO["goa"][0], "lng": GEO["goa"][1]}],
    "jalurTerlihat": True,  # pohon yang menutupi jalur gerbang → pantai disingkirkan per arah pandang (agar mudah dibaca)
    "lautPulau": 230,
    "tebing": GEO["tebing"],
    "dindingTebing": DINDING,
    "dilarangBerenang": True,  # ombak & arus kuat (papan dilarang berenang): tanpa perenang & peselancar di gambar
    "karang": [k for k in KARANG if len(k) >= 6],
    "titik": titik,
}
js = f"""/*
 * Peta detail Pantai Goa Langir. Dibuat oleh tools/siapkan-goa-langir.py — jangan disunting manual;
 * ubah data/goa-langir.json atau data/survei-earth-v2.kml lalu jalankan ulang skripnya.
 * Kategori, keselamatan, dan pengaturan umum memakai milik peta Ciantir (js/data.js).
 */
(function (C) {{
  const D = {json.dumps(data, ensure_ascii=False)};
  window.PETA_GOA_LANGIR = Object.assign(D, {{
    id: "goa-langir",
    config: Object.assign({{}}, C.config, {{
      id: "goa-langir", judul: "Pantai Goa Langir", judul_en: "Goa Langir Beach",
      pusat: {json.dumps(tengah([(t['lat'], t['lng']) for t in titik]))},
      sorot: {json.dumps(GEO["parkir"])}, sorotZoom: 18.5, // animasi pembuka: ke area parkir (pintu masuk pantai)
      pesanWhatsApp: {{ id: "Halo, saya lihat {{nama}} dari Peta Pantai Goa Langir. ", en: "Hello, I found {{nama}} on the Goa Langir Beach map. " }},
    }}),
    // tile di proyek Pages kedua (repo digitaldesasawarna/sawarna-tiles-2): batas 20.000 file per proyek
    ilustrasi: {{ tiles: (window.TILE_DASAR_2 || "assets/tiles/") + "goa-langir/{{arah}}/{{z}}/{{x}}/{{y}}.webp?v=gl2" }}, // awalan: js/tile-dasar.js
    label: [
      {{ teks: "Goa Langir", teks_en: "Goa Langir cave", lokasi: [-6.97562, 106.29046], tipe: "alam", zoomMin: 17 }},
      {{ teks: "Pantai Goa Langir", teks_en: "Goa Langir Beach", lokasi: [-6.9764, 106.2935], tipe: "alam", zoomMin: 16.5 }},
      {{ teks: "Jalan Raya Sawarna–Bayah", teks_en: "Sawarna–Bayah road", lokasi: [-6.9731, 106.2930], tipe: "jalan", zoomMin: 17.25 }},
    ],
    kategori: C.kategori,
    jalur2: null,
    keselamatan: Object.assign({{}}, C.keselamatan, {{ evakuasi: null }}),
    qr: {{}},
  }});
}})(window.PETA);
"""
OUT.write_text(js, encoding="utf-8", newline="")
print(f"Goa Langir: {len(titik)} titik {hitung} · dekorasi {len(dekorasi)} · jalur {len(JALUR)} titik ({panjang_jalur:.0f} m) · pantai {len(LAUT)} titik")
