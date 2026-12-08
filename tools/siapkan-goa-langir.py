"""
Data peta detail Pantai Goa Langir -> js/data-goa-langir.js

    python tools/siapkan-goa-langir.py

Masukan:
  data/goa-langir.json        batas gambar, titik penting (gerbang di jalan raya, plang, parkir, mulut goa), lebar pasir
  data/survei-earth-v3.kml    proyek Google Earth tim KKN ("Ciantir map project", 8 Des 2026): titik usaha & fasilitas, garis "Jalan GOA LANGIR"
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
KML = (ROOT / "data" / "survei-earth-v3.kml").read_text(encoding="utf-8")       # proyek terbaru: jalur, titik usaha & fasilitas, titik 1–30
KML_TITIK = KML
KML_LAMA = (ROOT / "data" / "survei-earth-v2.kml").read_text(encoding="utf-8")   # nama cadangan untuk titik tanpa nama, poligon lama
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
TEMPAT = {}  # garis & poligon; poligon Parkiran hanya ada di proyek lama (v2), sisanya dari proyek terbaru (v3)
for sumber in (KML, KML_LAMA):
    for p in re.findall(r"<Placemark.*?</Placemark>", sumber, re.S):
        n = re.search(r"<name>(.*?)</name>", p, re.S).group(1).strip()
        if "<LineString" in p or "<Polygon" in p: TEMPAT.setdefault(n, koordinat(p))
JALUR = [r6(q) for q in TEMPAT["Jalan GOA LANGIR"]]  # gerbang (jalan raya) → pantai → goa, digambar tim KKN
# ---------------------------------------------------------------- koreksi garis pantai OSM di ujung barat
# OSM menggambar teluk kecil di mulut goa ±30 m terlalu ke utara: titik 28–30 & "Jalan GOA LANGIR" (KML tim KKN,
# di pasir menurut Google Earth) jatuh di laut. Garis air dibuat minimal 9 m di selatan jalur (pengguna, 8 Des 2026).
def interp(tabel, x):
    if x <= tabel[0][0]: return tabel[0][1]
    for (a, va), (b, vb) in zip(tabel, tabel[1:]):
        if x <= b: return va + (vb - va) * (x - a) / (b - a)
    return tabel[-1][1]
_jb = sorted((q[1], q[0]) for q in JALUR if q[1] < 106.2915)
LAUT = [r6([min(q[0], interp(_jb, q[1]) - 9 / M), q[1]]) if 106.2899 <= q[1] <= 106.2913 else q for q in LAUT]

# ---------------------------------------------------------------- bukit tebing berhutan (pengguna, 8 Des 2026)
# Google Earth (tilt 90°): di belakang pantai berdiri bukit terjal berhutan lebat sepanjang jalan dari loket sampai ujung
# barat; di ujung barat tiga punggungan bukit turun sampai pasir, dipisah teluk pasir yang lebarnya berbeda (teluk goa
# di antara punggungan 1 & 2 lebih sempit daripada teluk tikar/warung nasi goreng di antara 2 & 3).
# Bukit = barisan potongan lereng (kaki → ke darat makin tinggi); baris depan bermuka batu (tebing).
BK = GEO["bukit"]
def resample(line, step):
    out, sisa = [line[0]], 0.0
    for a, b in zip(line, line[1:]):
        d = jarak(a, b); t = step - sisa
        while t <= d:
            out.append([a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d]); t += step
        sisa = d - (t - step)
    return out
def haluskan(line, k=2):
    return [[sum(q[0] for q in line[max(0, i - k): i + k + 1]) / len(line[max(0, i - k): i + k + 1]),
             sum(q[1] for q in line[max(0, i - k): i + k + 1]) / len(line[max(0, i - k): i + k + 1])] for i in range(len(line))]
# kaki bukit: ujung barat = tebing langsung di laut (garis air + 5 m), lalu titik tangan (punggungan & teluk, dibaca
# dari Google Earth + titik KML), lalu sepanjang jalan ke loket = jalur digeser ke kanan (dari arah gerbang)
kaki_barat = [q for q in geser(LAUT, 5) if q[1] < BK["kaki"][0][1] - 0.00005]
jalan = haluskan(resample([q for q in JALUR[::-1]], 6), 3)
jalan = [q for q in jalan if q[1] > BK["kaki"][-1][1] + 0.0001 and jarak(q, GEO["gerbang"]) > 35]
kaki_timur = geser(jalan, lambda q: interp(BK["kakiJarak"], q[1]))
KAKI = haluskan(resample(kaki_barat + [list(q) for q in BK["kaki"]] + kaki_timur, BK["jarakKolom"]), 1)
lat_kaki = sorted((q[1], q[0]) for q in KAKI if q[1] < 106.2930)
def tinggi(q, d):
    """tinggi lereng (unit gambar ±0,55 m) di jarak d meter dari kaki; punggungan lebih tinggi; sepanjang jalan lebih rendah"""
    jl = min(1, max(0, (q[1] - BK["jalan"]["dari"]) / 0.0008))
    hk = BK["tinggiKaki"] + (BK["jalan"]["tinggiKaki"] - BK["tinggiKaki"]) * jl
    hp = BK["tinggiPuncak"] + (BK["jalan"]["tinggiPuncak"] - BK["tinggiPuncak"]) * jl
    u = min(1, d / BK["dalam"])
    h = hk + (hp - hk) * (1 - (1 - u) ** 2)
    for pg in BK["punggung"]:
        dx = (q[1] - pg["lng"]) * M * COS
        h += pg["tambah"] * math.exp(-(dx / (pg["lebar"] / 2)) ** 2) * (0.6 + 0.4 * u)
    for lb in BK["lembah"]:
        dx = (q[1] - lb["lng"]) * M * COS
        h *= 1 - lb["kurang"] * math.exp(-(dx / (lb["lebar"] / 2)) ** 2) * (1 - 0.5 * u)
    if u > 0.8: h *= 1 - 0.4 * (u - 0.8) / 0.2  # punggung bukit melandai ke hutan di belakangnya (tanpa dinding tegak)
    return h
BUKIT = []
for i, q in enumerate(KAKI):
    a, b = KAKI[max(0, i - 2)], KAKI[min(len(KAKI) - 1, i + 2)]
    dx, dy = (b[1] - a[1]) * M * COS, (b[0] - a[0]) * M
    l = math.hypot(dx, dy) or 1
    nx, ny = -dy / l, dx / l  # kiri arah garis = darat (meter: timur, utara)
    for d in range(0, BK["dalam"] + 1, BK["jarakBaris"]):
        p = [q[0] + ny * d / M, q[1] + nx * d / (M * COS)]
        if not di_dalam(p[0], p[1]): continue
        h = tinggi(q, d) * min(1, 0.35 + 0.65 * (len(KAKI) - 1 - i) / BK["ujungLandai"])  # ujung dekat loket melandai
        # muka batu: baris dari kaki sampai barisBatu (1 = batu polos, 2 = baris batu teratas: tajuk pohon di bibirnya)
        k = d // BK["jarakBaris"]
        batu = (2 if k == BK["barisBatu"] - 1 else 1) if k < BK["barisBatu"] and any(a <= q[1] <= b for a, b in BK["batu"]) else 0
        # nada: 2 = punggungan (terang tersinar), 1 = lembah/teluk (gelap berbayang, seperti di Google Earth), 0 = lereng biasa
        bobot = lambda daftar: max([math.exp(-(((q[1] - x["lng"]) * M * COS) / (x["lebar"] / 2)) ** 2) for x in daftar] or [0])
        nada = 2 if bobot(BK["punggung"]) > 0.45 else 1 if bobot(BK["lembah"]) > 0.35 else 0
        BUKIT.append([round(p[0], 6), round(p[1], 6), round(h), batu, round(nx, 2), round(ny, 2), nada])

# pasir di ujung barat naik sampai kaki bukit (teluk goa & teluk tikar)
DALAM = geser(LAUT, lebar_pasir)
DALAM = [r6([max(q[0], interp(lat_kaki, q[1]) + 2 / M), q[1]]) if q[1] <= 106.2926 else q for q in DALAM]
SPIT_LAUT, SPIT_DALAM = LAUT[:2], DALAM[:2]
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
    # proyek KML terbaru (8 Des 2026)
    "CAMPING AREA": None,  # sudah ada pin dari poligon Camp Area
    "PANTAI GOA LANGIR": None,  # nama pantai = label peta
    "TEMPAT PENYEWAAN OUTDOOR, ATV, CROSS, LENSA": ("sewa", "Sewa Alat Outdoor, ATV, Motor Cross & Lensa", "Outdoor gear, ATV, dirt bike & lens rental", None),
    "TEMPAT PARKIR MOBIL": ("fasilitas", "Tempat Parkir Mobil", "Car park", None),
    "PENGINAPAMN SAGARA PUTRA 1 + PARKIR MOTOR/MOBIL": ("penginapan", "Penginapan Sagara Putra 1 & Parkir Motor/Mobil", "Sagara Putra 1 guesthouse & motorbike/car parking", None),
    "PINTU MASUK LOKET TIKET GOA LANGIR": ("fasilitas", "Loket Tiket Goa Langir", "Goa Langir ticket booth", None),
}
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def rapi(nama):
    n = " ".join(nama.replace("&amp;", "&").replace("&apos;", "'").replace("+", " & ").rstrip("?").split())
    n = n.title() if n.isupper() else n[:1].upper() + n[1:]
    return re.sub(r" (Dan|Dll)\b", lambda m: " " + m.group(1).lower(), n)

# titik tanpa nama di proyek terbaru: pakai nama titik di koordinat yang sama pada proyek lama (mis. Mie Ayam & Bakso Jabat)
NAMA_LAMA = {}
for p in re.findall(r"<Placemark.*?</Placemark>", KML_LAMA, re.S):
    if "<Point" not in p: continue
    n = re.search(r"<name>(.*?)</name>", p, re.S).group(1).strip()
    lng, lat = map(float, re.search(r"<coordinates>\s*(.*?)\s*</coordinates>", p, re.S).group(1).split(",")[:2])
    if not n.lower().startswith("untitled"): NAMA_LAMA[(round(lat, 6), round(lng, 6))] = n
titik, dekorasi, dipakai, hitung = [], [], {}, {}
for p in re.findall(r"<Placemark.*?</Placemark>", KML_TITIK, re.S):
    if "<Point" not in p: continue
    nama = re.search(r"<name>(.*?)</name>", p, re.S).group(1).strip()
    lng, lat = map(float, re.search(r"<coordinates>\s*(.*?)\s*</coordinates>", p, re.S).group(1).split(",")[:2])
    if not di_dalam(lat, lng): continue
    if nama.isdigit(): continue  # titik 1–30 = titik bantu bentuk bukit & jalur (bukan tempat)
    if nama.lower().startswith("untitled"): nama = NAMA_LAMA.get((round(lat, 6), round(lng, 6)), nama)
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
for nama_kml, t in [("Camp Area", {"id": "area-camping", "kategori": "spot", "nama": "Area Camping", "nama_en": "Camping area"})]:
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

# ujung jalan = titik jalur terdekat ke belokan di Toilet Umum (pengguna); dari situ ke goa pasir pantai
UJUNG_JALAN = min(range(len(JALUR)), key=lambda i: jarak(JALUR[i], GEO["ujungJalan"]))
data = {
    "pulau": PULAU, "batas": BATAS,
    "zona": [
        {"id": "zona-umkm", "nama": "Kawasan UMKM Goa Langir", "nama_en": "Goa Langir food stalls", "warna": "#F8C111", "warnaIkon": "#3A2C00", "ikon": "toko",
         "label": tengah(warung), "deskripsi": "Deretan warung makan, ikan bakar, mi ayam, kopi, dan penginapan di tepi pasir Pantai Goa Langir, dari area parkir sampai dekat goa.",
         "deskripsi_en": "Rows of food stalls, grilled fish, noodles, coffee and guesthouses along the sand of Goa Langir Beach, from the car park to near the cave.", "koordinat": zU},
    ],
    "jalur": {"nama": "Jalur dari gerbang ke Pantai Goa Langir", "nama_en": "Path from the gate to Goa Langir Beach", "koordinat": JALUR},
    # jalan hanya dari gerbang sampai belokan di Toilet Umum; ke barat (sampai goa) pasir pantai (pengguna, 8 Des 2026)
    "jalurAspal": JALUR[:UJUNG_JALAN + 1],
    "tanpaJalanDiPasir": True,  # ruas jalan OSM (track) yang melintas di pasir juga tidak digambar
    "dekorasi": dekorasi,
    "geografi": {"batasGambar": B, "pantaiLaut": LAUT[1:], "pantaiDalam": DALAM[1:], "pantaiSpitLaut": SPIT_LAUT, "pantaiSpitDalam": SPIT_DALAM,
                 "sawah": [], "sawahUtara": [], "hutan": [], "lapangan": []},
    "tutupan": "data/tutupan-goa-langir.json",
    "nyata": "data/nyata-goa-langir.json",
    "landmark": [{"jenis": "goa-langir", "lat": GEO["goa"][0], "lng": GEO["goa"][1]}],
    "jalurTerlihat": True,  # pohon yang menutupi jalur gerbang → pantai disingkirkan per arah pandang (agar mudah dibaca)
    "lautPulau": 230,
    "bukit": BUKIT,
    # bangunan khas dari foto pengguna (8 Des 2026) di titik KML-nya: panjang searah jalur masuk, lebar melintang (unit ±0,55 m)
    "bangunanKhusus": [{"titik": "loket-tiket-goa-langir", "jenis": "posTiket", "panjang": 22, "lebar": 16},
                       {"titik": "gerbang-goa-langir", "jenis": "gapuraGL", "panjang": 3, "lebar": 18, "bebasPohon": 6}],
    "dilarangBerenang": True,  # ombak & arus kuat (papan dilarang berenang): tanpa perenang & peselancar di gambar
    "karang": [k for k in KARANG if len(k) >= 6],
    "titik": titik,
}
js = f"""/*
 * Peta detail Pantai Goa Langir. Dibuat oleh tools/siapkan-goa-langir.py — jangan disunting manual;
 * ubah data/goa-langir.json atau data/survei-earth-v3.kml lalu jalankan ulang skripnya.
 * Kategori, keselamatan, dan pengaturan umum memakai milik peta Ciantir (js/data.js).
 */
(function (C) {{
  const D = {json.dumps(data, ensure_ascii=False)};
  window.PETA_GOA_LANGIR = Object.assign(D, {{
    id: "goa-langir",
    config: Object.assign({{}}, C.config, {{
      id: "goa-langir", judul: "Pantai Goa Langir", judul_en: "Goa Langir Beach",
      pusat: {json.dumps(tengah([(t['lat'], t['lng']) for t in titik]))},
      arahAwal: 0, // menghadap utara: pantai di depan, bukit tebing di belakang (seperti Google Earth; pengguna, 8 Des 2026)
      sorot: {json.dumps(GEO["gerbang"])}, sorotZoom: 19, // animasi pembuka: ke gapura pintu masuk (pengguna, 8 Des 2026)
      pesanWhatsApp: {{ id: "Halo, saya lihat {{nama}} dari Peta Pantai Goa Langir. ", en: "Hello, I found {{nama}} on the Goa Langir Beach map. " }},
    }}),
    // tile di proyek Pages kedua (repo digitaldesasawarna/sawarna-tiles-2): batas 20.000 file per proyek
    ilustrasi: {{ tiles: (window.TILE_DASAR_2 || "assets/tiles/") + "goa-langir/{{arah}}/{{z}}/{{x}}/{{y}}.webp?v=gl7" }}, // awalan: js/tile-dasar.js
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
