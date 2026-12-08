"""
Data peta detail Pantai Karang Bokor -> js/data-karang-bokor.js

    python tools/siapkan-karang-bokor.py

Masukan:
  data/karang-bokor.json      batas gambar, pintu masuk, jalur (perkiraan lewat titik survei: OSM tanpa jalan setapak),
                              lebar pasir, koreksi tutupan lahan
  data/survei-earth-v2.kml    proyek Google Earth tim KKN: titik usaha, fasilitas & dekorasi
  data/sawarna.json           garis pantai OSM (tanjung + pulau karang kecil di ujung);  data/nyata-karang-bokor.json  jalan raya OSM

Aturan (pengguna, 8 Des 2026; sama dengan Goa Langir & Legon Pari):
  - wilayah: pintu masuk di jalan raya Sawarna–Bayah sampai ujung tanjung & pulau karang; animasi pembuka ke pintu masuk
  - warung, jasa foto & sewa = pin KECIL; toilet, musholla, keselamatan, parkir, akses, info, spot = pin biasa
  - tong sampah, papan sampah, "Sapta Pesona" dilewati; gazebo, saung, ayunan = gambar kecil di peta tanpa pin
  - Jembatan Tanjung Beruk termasuk kawasan Karang Bokor (satu tiket)
"""
import json, math, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from golongan_survei import golongkan  # aturan bersama peta Ciantir, Tanjung Layar, Legon Pari

GEO = json.loads((ROOT / "data" / "karang-bokor.json").read_text(encoding="utf-8"))
SAW = json.loads((ROOT / "data" / "sawarna.json").read_text(encoding="utf-8"))
KML = (ROOT / "data" / "survei-earth-v3.kml").read_text(encoding="utf-8")  # "Ciantir map project.kml" terbaru (8 Des 2026)
OUT = ROOT / "js" / "data-karang-bokor.js"
B = GEO["batasGambar"]
COS = math.cos(math.radians(-6.977))
M = 110574  # meter per derajat lintang
jarak = lambda a, b: math.hypot((a[0] - b[0]) * M, (a[1] - b[1]) * M * COS)
r6 = lambda p: [round(p[0], 6), round(p[1], 6)]

# ---------------------------------------------------------------- wilayah pulau (pintu masuk di jalan raya → tanjung → pulau karang)
PULAU = [[-6.9728, 106.2755], [-6.9728, 106.2840], [-6.9760, 106.2841], [-6.9790, 106.2830], [-6.9808, 106.2808],
         [-6.9809, 106.2785], [-6.9795, 106.2765], [-6.9780, 106.2755]]

def di_dalam(lat, lng, poly=PULAU):
    c = False
    for i in range(len(poly)):
        (ya, xa), (yb, xb) = poly[i], poly[i - 1]
        if (ya > lat) != (yb > lat) and lng < (xb - xa) * (lat - ya) / (yb - ya) + xa: c = not c
    return c

# ---------------------------------------------------------------- garis pantai OSM (barat → timur; laut di kanan)
PULAU_KARANG = []
def garis_pantai():
    """garis pantai OSM di batas gambar (barat → ujung tanjung → timur laut); cincin tertutup = pulau karang"""
    m = 0.0008
    potong = []
    for g in SAW["pantai"]:
        idx = [i for i, p in enumerate(g) if B["selatan"] - m <= p[0] <= B["utara"] + m and B["barat"] - m <= p[1] <= B["timur"] + m]
        if idx and g[0] == g[-1]: PULAU_KARANG.append([r6(p) for p in g]); continue  # pulau karang kecil di ujung tanjung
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

# pasir: pantai berkarang, pasir hanya sempit di teluk kecil barat tanjung (diukur dari citra)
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
# ---------------------------------------------------------------- jalur & jembatan dari titik bernomor tim KKN (8 Des 2026)
# Jalan dari jalan raya (titik 1) lewat gerbang sampai "36 batas jalanan", lalu jembatan kayu "1–4 jalan jembatan" ke gazebo
# jembatan. Di titik 31a belok ke titik 30 → "tangga jembatan": jembatan bercabang di "pertigaan jembatan" — kiri (1–4 kiri)
# ke gazebo, kanan (1–9 kanan, spot foto perahu, gazebo di 8 & 9), tangga kayu naik tebing 10–14, jembatan landai sampai 15,
# lalu 15–17 (dan 19–20) sudah tanah. Di "pertigaan" (antara titik 20 & 21) cabang kiri ke kawasan ujung tanjung Karang Bokor.
NOMOR = {}
for p in re.findall(r"<Placemark.*?</Placemark>", KML, re.S):
    if "<Point" not in p: continue
    n = " ".join(re.search(r"<name>(.*?)</name>", p, re.S).group(1).split())
    lng, lat = map(float, re.search(r"<coordinates>\s*(.*?)\s*</coordinates>", p, re.S).group(1).split(",")[:2])
    if not di_dalam(lat, lng): continue
    m = re.match(r"^(\d+a?)( batas jalanan)?$", n) or re.match(r"^(\d+) jalan jembatan( kiri| kanan| gazebo)?", n)
    if m: kunci = m.group(1) if n[len(m.group(1)):].strip() in ("", "batas jalanan") else f"j{m.group(1)}{(m.group(2) or '').strip()[:2]}"
    elif n in ("tangga jembatan", "pertigaan jembatan", "Gazebo Jembatan") or n.startswith("pertigaan,"): kunci = n.split(",")[0]
    elif n == "Gazebo" and abs(lat + 6.978233) < 2e-5 and abs(lng - 106.27909) < 2e-5: kunci = "gazebo kiri"
    elif n == "gazebo": kunci = "gazebo tangga"
    else: continue
    NOMOR[kunci] = r6([lat, lng])
NOMOR["j9ka"] = NOMOR.pop("j9ga")  # "9 jalan jembatan gazebo" = titik 9 jembatan kanan
N = lambda *ks: [NOMOR[k] for k in ks]
JALUR = N(*[str(i) for i in range(1, 21)], "pertigaan", *[str(i) for i in range(21, 30)], "31a", *[str(i) for i in range(31, 36)], "36")
CABANG = [N("31a", "30", "tangga jembatan"),  # ke tangga jembatan
          [NOMOR["pertigaan"]] + [r6(q) for q in GEO["cabang"][1][3:]],  # kiri: kawasan ujung tanjung (parkir, gazebo, area foto)
          N("j15ka", "j16ka", "j17ka", "j19ka", "j20ka")]  # ujung jembatan kanan: sudah jalan tanah
KANAN = ["pertigaan jembatan"] + [f"j{i}ka" for i in range(1, 16)]
JEMBATAN = [
    {"garis": N("36", "j1", "j2", "j3", "j4", "Gazebo Jembatan"), "tinggi": [0, 2.5, 3, 3, 3, 3], "karang": True},
    {"garis": N("tangga jembatan", "pertigaan jembatan"), "tinggi": [0, 3], "tangga": [0, 1]},
    {"garis": N("pertigaan jembatan", "j1ki", "j2ki", "j3ki", "j4ki", "gazebo kiri"), "tinggi": [3] * 6, "karang": True},
    {"garis": N(*KANAN[:11]), "tinggi": [3] * 11, "karang": True},
    # tangga kayu naik tebing 10 → 14, lalu jembatan landai turun ke tanah di 15
    {"garis": N(*KANAN[10:]), "tinggi": [3, 6.5, 10, 13, 15, 0], "tangga": [0, 4]},
    # gazebo di kanan titik 8 & gazebo dekat tangga (titik "gazebo") disambung papan pendek dari jembatan
    {"garis": [NOMOR["j8ka"], r6([NOMOR["j8ka"][0] + 6 / M, NOMOR["j8ka"][1] - 1 / (M * COS)])], "tinggi": [3, 3]},
    {"garis": N("j11ka", "gazebo tangga"), "tinggi": [6.5, 6.5]},
]
GAZEBO_J = [{"lokasi": NOMOR["Gazebo Jembatan"]}, {"lokasi": NOMOR["gazebo kiri"]}, {"lokasi": JEMBATAN[5]["garis"][1]},
            {"lokasi": NOMOR["j9ka"]}, {"lokasi": NOMOR["gazebo tangga"], "tinggi": 6.5}]
panjang_jalur = sum(jarak(a, b) for a, b in zip(JALUR, JALUR[1:]))
tengah_poly = lambda poly: r6([sum(q[0] for q in poly[:-1]) / (len(poly) - 1), sum(q[1] for q in poly[:-1]) / (len(poly) - 1)])

NAMA_KHUSUS = {  # nama di KML → (kategori, nama, nama_en, ikon) khusus Karang Bokor; None = tidak dipakai
    "SAPTA PESONA": None, "HIMBAUAN SAMPAH": None,
    "PINTU MASUK KARANG BOKOR": ("akses", "Pintu Masuk Karang Bokor", "Karang Bokor entrance", None),
    "LOKET TIKET": ("fasilitas", "Loket Tiket Karang Bokor", "Karang Bokor ticket booth", None),
    "POS JAGA": ("fasilitas", "Pos Jaga & Loket", "Guard post & ticket booth", None),
    "PARKIRAN": ("fasilitas", "Parkiran", "Parking", None),
    "PARKIR MOTOR MOBIL": ("fasilitas", "Parkir Motor & Mobil", "Motorbike & car parking", None),
    "PINTU MASUK": ("akses", "Pintu Masuk Ujung Tanjung", "Entrance to the headland tip", None),
    "TANDA WELCOME JEMBATAN BERUK": ("info", "Papan Selamat Datang Jembatan Beruk", "Tanjung Beruk Bridge welcome sign", None),
    "POS KEAMANAN DAN SEWA TIKER": ("keselamatan", "Pos Keamanan & Sewa Tikar", "Security post & mat rental", None),
    "TULISAN KARANG BOKOR ( AREA FOTO )": ("spot", "Tulisan Karang Bokor (Area Foto)", "Karang Bokor sign (photo spot)", None),
    "AREA BERFOTO": ("spot", "Area Berfoto", "Photo area", None),
    "TEMPAT CUCI TANGAN": ("dasar", "Tempat Cuci Tangan", "Hand-washing station", None),
    "TEMPAT CUCI TANGAN/MUKA": ("dasar", "Tempat Cuci Tangan & Muka", "Hand & face washing station", None),
    "BIODIVERSITY IN THE FOREST AREA": ("info", "Papan Keanekaragaman Hayati Hutan", "Forest biodiversity board", None),
    "TANDA ATTENTION ( ATURAN WAKTU KITA DISINI )": ("info", "Papan Aturan Berkunjung", "Visitor rules board", None),
    "DENAH PETA": ("info", "Denah Peta Kawasan", "Area map board", None),
    "TANDA PERINGATAN TAWAN TSUNAMI": ("keselamatan", "Papan Peringatan Rawan Tsunami", "Tsunami hazard sign", None),
    "FOTO GRAPER KARANG BOKOR": ("sewa", "Fotografer Karang Bokor", "Karang Bokor photographer", None),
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
    if re.match(r"^\d+a?\b", nama) or re.match(r"(?i)^(tangga jembatan|pertigaan|gazebo jembatan|penanda letak tanpa judul|pintu masuk jemvatan)", nama): continue
    if nama.lower() == "gazebo" and any(jarak([lat, lng], z["lokasi"]) < 11 for z in GAZEBO_J): continue  # = gazebo jembatan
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
# Karang Bokor sendiri (bongkah karang besar di pantai barat tanjung, koordinat tim KKN)
titik.append({"id": "karang-bokor", "kategori": "spot", "nama": "Karang Bokor", "nama_en": "Karang Bokor rocks", "lat": GEO["karangBokor"][0], "lng": GEO["karangBokor"][1], "aktif": True})
hitung["spot"] = hitung.get("spot", 0) + 1
# spot foto di jembatan kanan titik 12 (di puncak tangga kayu, KML tim KKN 8 Des 2026)
titik.append({"id": "spot-foto-jembatan-kayu", "kategori": "spot", "nama": "Spot Foto Jembatan Kayu", "nama_en": "Boardwalk photo spot",
              "lat": NOMOR["j12ka"][0], "lng": NOMOR["j12ka"][1], "survei": True, "aktif": True})
hitung["spot"] += 1

DESKRIPSI = {
    "karang-bokor": ("Bongkah karang besar di pantai barat tanjung; ombak memecah di hamparan karang. Hati-hati licin dan jangan turun ke karang saat ombak besar.",
                     "Big rocks on the west shore of the headland where waves break over the reef. Mind the slippery rocks and stay off them in big waves."),
    "pintu-masuk-karang-bokor": ("Pintu masuk dari jalan raya Sawarna–Bayah. Dari sini jalan setapak menembus hutan ke pos jaga, parkiran, dan ujung tanjung.",
                                 "Entrance from the Sawarna–Bayah main road. From here a path goes through the forest to the guard post, parking and the headland tip."),
    "pos-jaga-loket": ("Pos jaga & loket tiket. Tiket Rp20.000/orang, sudah termasuk Jembatan Tanjung Beruk. Parkir mobil Rp5.000 · motor Rp3.000.",
                       "Guard post & ticket booth. Ticket IDR 20,000/person, including Tanjung Beruk Bridge. Parking: car IDR 5,000 · motorbike IDR 3,000."),
    "papan-peringatan-rawan-tsunami": ("Kawasan rawan tsunami. Bila terasa gempa kuat atau air laut surut tiba-tiba, segera naik ke tempat tinggi menjauhi pantai.",
                                       "Tsunami hazard zone. If you feel a strong earthquake or the sea suddenly recedes, move to high ground away from the shore at once."),
}
for t in titik:
    if t["id"] in DESKRIPSI: t["deskripsi"], t["deskripsi_en"] = DESKRIPSI[t["id"]]

# ---------------------------------------------------------------- kawasan
def pita(line, kiri, kanan):
    return geser(line, kiri) + geser(line, kanan)[::-1]
zU = pita(GEO["cabang"][1], 24, -24)       # ujung tanjung: warung, gazebo & area foto
BATAS = pita(GEO["jalur"][-3:] + GEO["cabang"][1][1:], 60, -60)  # kawasan inti (detail lebih rapat)
# hamparan karang di pantai barat tanjung (tampak saat surut) & pulau karang di ujung tanjung
def potong_dekat(line, pusat, r): return [q for q in line if jarak(q, pusat) < r]
KARANG = [pita(potong_dekat(LAUT, GEO["karangBokor"], 260), -4, -70)]  # pulau karang digambar sebagai batu bokor
warung = [(t["lat"], t["lng"]) for t in titik if t["kategori"] == "kuliner"]
tengah = lambda pts: [round(sorted(p[0] for p in pts)[len(pts) // 2], 6), round(sorted(p[1] for p in pts)[len(pts) // 2], 6)]

# ---------------------------------------------------------------- Karang Bokor & tebing karang (artikel wisata, 8 Des 2026)
# batu bokor = pulau karang di ujung tanjung; pin "Karang Bokor" dipindah ke sana (titik tim KKN di pantai barat = hamparan karang)
pk = PULAU_KARANG[0]
BOKOR = r6([sum(q[0] for q in pk[:-1]) / (len(pk) - 1), sum(q[1] for q in pk[:-1]) / (len(pk) - 1)])
for t in titik:
    if t["id"] == "karang-bokor":
        t.update(lat=BOKOR[0], lng=BOKOR[1], nama="Karang Bokor (batu bokor)", nama_en="Karang Bokor (bowl rock)",
                 deskripsi="Bongkah batu karang besar berbentuk bokor (wadah cekung bertepi lebar), terpisah dari daratan dan ditumbuhi tanaman pantai, di depan ujung tanjung. Dilihat dari bibir tebing di balik pagar; dilarang berenang, ombak besar & karang tajam.",
                 deskripsi_en="A big bowl-shaped rock (bokor) standing apart from the land with coastal plants on top, off the headland tip. Watch it from the cliff edge behind the railing; no swimming, big waves and sharp rocks.")
# tebing karang di tepi ujung tanjung: garis pantai dari sisi barat ujung tanjung memutar ke sisi timur, sedikit ke darat
T = GEO["tebingTepi"]
i0 = next(i for i, q in enumerate(LAUT) if q[1] >= T["dari"])
i1 = max(i for i, q in enumerate(LAUT) if q[0] <= T["sampaiLintang"])
rim = geser(LAUT[i0:i1 + 1], T["masuk"])
# di bibir tebing tidak ada pantai berpasir: tepi dalam pasir = garis pantai + 1 m di sepanjang tebing
for i in range(i0, i1 + 1): DALAM[i] = geser(LAUT, 1)[i]
SPIT_LAUT, SPIT_DALAM = LAUT[:2], DALAM[:2]
DINDING, sisa = [], 0.0
for a, b in zip(rim, rim[1:]):
    d = jarak(a, b); t_ = sisa
    while t_ < d:
        DINDING.append(r6([a[0] + (b[0] - a[0]) * t_ / d, a[1] + (b[1] - a[1]) * t_ / d])); t_ += 13
    sisa = t_ - d

data = {
    "pulau": PULAU, "batas": BATAS,
    "zona": [
        {"id": "zona-umkm", "nama": "Kawasan Ujung Tanjung Karang Bokor", "nama_en": "Karang Bokor headland tip", "warna": "#F8C111", "warnaIkon": "#3A2C00", "ikon": "toko",
         "label": tengah(warung), "deskripsi": "Ujung tanjung berhutan: warung, gazebo, ayunan, dan area foto menghadap laut lepas dan pulau karang.",
         "deskripsi_en": "The wooded headland tip: food stalls, gazebos, swings and photo areas facing the open sea and a small rock island.", "koordinat": zU},
    ],
    "jalur": {"nama": "Jalur dari pintu masuk ke Karang Bokor", "nama_en": "Path from the entrance to Karang Bokor", "koordinat": JALUR},
    "jalurCabang": CABANG,
    "jembatanKayu": JEMBATAN,
    "gazeboJembatan": GAZEBO_J,
    # gerbang "Wilujeng Sumping di Karang Bokor Sawarna" (foto pengguna, 8 Des 2026) di titik pintu masuk
    "bangunanKhusus": [{"titik": "pintu-masuk-karang-bokor", "jenis": "gapuraKB", "panjang": 4, "lebar": 24, "bebasPohon": 22}],
    "dekorasi": [k for k in dekorasi if not (k["jenis"] == "gazebo" and any(jarak([k["lat"], k["lng"]], z["lokasi"]) < 11 for z in GAZEBO_J))],
    "geografi": {"batasGambar": B, "pantaiLaut": LAUT[1:], "pantaiDalam": DALAM[1:], "pantaiSpitLaut": SPIT_LAUT, "pantaiSpitDalam": SPIT_DALAM,
                 "sawah": [], "sawahUtara": [], "hutan": [], "lapangan": []},
    "tutupan": "data/tutupan-karang-bokor.json",
    "nyata": "data/nyata-karang-bokor.json",
    "landmark": [],
    "jalurTerlihat": True,  # pohon yang menutupi jalur pintu masuk → ujung tanjung disingkirkan per arah pandang (agar mudah dibaca)
    "lautPulau": 230,
    "karangBokor": {"lokasi": BOKOR, "lebar": GEO["bokor"]["lebar"], "tinggi": GEO["bokor"]["tinggi"]},
    # tebing TURUN dari bibir dataran ujung tanjung ke laut (pengguna, 8 Des 2026: tempat wisata ada DI ATAS tebing):
    # muka tebing bertekstur lukisan tebing cat air, menggantung dari garis pantai ke bawah seperti sisi pulau
    "tebingTurun": [{"garis": LAUT[i0:i1 + 1], "tinggi": T.get("tinggiTurun", 48)}],
    "dilarangBerenang": True,  # pantai berkarang, ombak besar: tanpa perenang & peselancar di gambar
    "karang": [k for k in KARANG if len(k) >= 6],
    "titik": titik,
}
js = f"""/*
 * Peta detail Pantai Karang Bokor. Dibuat oleh tools/siapkan-karang-bokor.py — jangan disunting manual;
 * ubah data/karang-bokor.json atau data/survei-earth-v2.kml lalu jalankan ulang skripnya.
 * Kategori, keselamatan, dan pengaturan umum memakai milik peta Ciantir (js/data.js).
 */
(function (C) {{
  const D = {json.dumps(data, ensure_ascii=False)};
  window.PETA_KARANG_BOKOR = Object.assign(D, {{
    id: "karang-bokor",
    config: Object.assign({{}}, C.config, {{
      id: "karang-bokor", judul: "Pantai Karang Bokor", judul_en: "Karang Bokor Beach",
      pusat: {json.dumps(tengah([(t['lat'], t['lng']) for t in titik]))},
      sorot: {json.dumps(GEO["pintuMasuk"])}, sorotZoom: 18.5, // animasi pembuka: ke pintu masuk di jalan raya
      pesanWhatsApp: {{ id: "Halo, saya lihat {{nama}} dari Peta Pantai Karang Bokor. ", en: "Hello, I found {{nama}} on the Karang Bokor Beach map. " }},
    }}),
    // tile di proyek Pages tile ketiga (repo digitaldesasawarna/sawarna-tiles-3): batas 20.000 file per proyek
    ilustrasi: {{ tiles: (window.TILE_DASAR_3 || "assets/tiles/") + "karang-bokor/{{arah}}/{{z}}/{{x}}/{{y}}.webp?v=kb4" }}, // awalan: js/tile-dasar.js
    label: [
      {{ teks: "Karang Bokor", teks_en: "Karang Bokor", lokasi: [-6.98025, 106.27965], tipe: "alam", zoomMin: 16.75 }},
      {{ teks: "Tanjung Karang Bokor", teks_en: "Karang Bokor headland", lokasi: [-6.9768, 106.2812], tipe: "alam", zoomMin: 16.5 }},
      {{ teks: "Jalan Raya Sawarna–Bayah", teks_en: "Sawarna–Bayah road", lokasi: [-6.97355, 106.2810], tipe: "jalan", zoomMin: 17.25 }},
    ],
    kategori: C.kategori,
    jalur2: null,
    keselamatan: Object.assign({{}}, C.keselamatan, {{ evakuasi: null }}),
    qr: {{}},
  }});
}})(window.PETA);
"""
OUT.write_text(js, encoding="utf-8", newline="")
print(f"Karang Bokor: {len(titik)} titik {hitung} · dekorasi {len(dekorasi)} · jalur {len(JALUR)} titik ({panjang_jalur:.0f} m) · pantai {len(LAUT)} titik")
