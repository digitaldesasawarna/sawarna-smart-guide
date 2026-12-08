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
CABANG = [N("31a", "30", "tangga jembatan"),  # jalan biasa ke tangga jembatan (jembatan di atas tanah dipotong, pengguna 8 Des 2026)
          {"garis": [NOMOR["pertigaan"]] + [r6(q) for q in GEO["cabang"][1][3:]], "gaya": "tanah"},  # kiri: parkiran tanah & ujung tanjung
          {"garis": N("j15ka", "j16ka", "j17ka", "j19ka", "j20ka"), "gaya": "tanah"}]  # ujung jembatan kanan: sudah jalan tanah
KANAN = ["pertigaan jembatan"] + [f"j{i}ka" for i in range(1, 16)]
JEMBATAN = [
    {"garis": N("36", "j1", "j2", "j3", "j4", "Gazebo Jembatan"), "tinggi": [0, 3, 3, 3, 3, 3], "tangga": [0, 1], "karang": True},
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

# ---------------------------------------------------------------- jembatan DI BAWAH tebing (pengguna, 8 Des 2026)
# Jembatan kayu berada di kaki tebing Karang Bokor, di atas karang & air pasang-surut; dari pintu masuk jembatan jalan
# menurun (tangga kayu). Garis pantai OSM menempatkan jembatan 0–26 m di darat, jadi bibir dataran (= garis pantai di
# peta) dimundurkan ke darat sampai semua jembatan, gazebo jembatan & tangga bawah berada di laut (≥4 m dari bibir);
# tebing menggantung dari bibir baru itu ke laut, jembatan di kakinya.
def padatkan(g, langkah=3.0):
    out = [g[0]]
    for a, b in zip(g, g[1:]):
        n = max(1, int(jarak(a, b) // langkah))
        out += [r6([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) for k in range(1, n + 1)]
    return out
def sisi_pantai(q, garis):
    best = (1e9, 0)
    for a, b in zip(garis, garis[1:]):
        ax, ay, bx, by = a[1] * M * COS, a[0] * M, b[1] * M * COS, b[0] * M; px, py = q[1] * M * COS, q[0] * M
        dx, dy = bx - ax, by - ay; l = dx * dx + dy * dy or 1; k = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / l))
        dd = math.hypot(px - ax - dx * k, py - ay - dy * k)
        if dd < best[0]: best = (dd, dx * (py - ay) - dy * (px - ax))
    return best[0] if best[1] > 0 else -best[0]  # + = di darat
BAWAH = [q for i in (0, 2, 3, 5, 6) for q in padatkan(JEMBATAN[i]["garis"], 2)] + [NOMOR["tangga jembatan"], NOMOR["pertigaan jembatan"]]
GZ = [z["lokasi"] for z in GAZEBO_J]
BAWAH = [q for q in BAWAH if q != NOMOR["36"]] + GZ
ZONA = (106.2772, 106.2800, -6.9790)  # bujur barat, timur, lintang selatan kawasan jembatan
di_zona = lambda q: ZONA[0] < q[1] < ZONA[1] and q[0] > ZONA[2]
ZONA_MUNDUR = set()
for ulang in range(4):  # diulang sampai semua jembatan berada di laut
    L0 = []
    for a_, b_ in zip(LAUT, LAUT[1:]): L0 += padatkan([a_, b_])[:-1] if di_zona(a_) else [a_]
    L0.append(LAUT[-1])
    mundur = [max([0] + [sisi_pantai(b_, L0) + (7 if b_ in GZ else 4.5) for b_ in BAWAH if jarak(v, b_) < 24]) if di_zona(v) else 0 for v in L0]
    if max(mundur) < 0.3: LAUT[:] = L0; break
    for _ in range(2):  # haluskan: rentang maksimum lalu rata-rata
        mundur = [max(mundur[max(0, i - 2): i + 3]) for i in range(len(mundur))]
        mundur = [sum(mundur[max(0, i - 1): i + 2]) / len(mundur[max(0, i - 1): i + 2]) for i in range(len(mundur))]
    idx = {id(q): i for i, q in enumerate(L0)}
    LAUT[:] = geser(L0, lambda q: mundur[idx[id(q)]])
ZONA_MUNDUR = [i for i, q in enumerate(LAUT) if di_zona(q) and any(jarak(q, b_) < 30 for b_ in BAWAH)]
DALAM[:] = geser(LAUT, lebar_pasir)
print(f"bibir tebing di belakang jembatan: {len(ZONA_MUNDUR)} titik pantai; jembatan di laut: {sum(1 for b in BAWAH if sisi_pantai(b, LAUT) < 0)}/{len(BAWAH)}")
tengah_poly = lambda poly: r6([sum(q[0] for q in poly[:-1]) / (len(poly) - 1), sum(q[1] for q in poly[:-1]) / (len(poly) - 1)])

NAMA_KHUSUS = {  # nama di KML → (kategori, nama, nama_en, ikon) khusus Karang Bokor; None = tidak dipakai
    "SAPTA PESONA": None, "HIMBAUAN SAMPAH": None,
    "PINTU MASUK KARANG BOKOR": ("akses", "Pintu Masuk Karang Bokor", "Karang Bokor entrance", None),
    "LOKET TIKET": ("fasilitas", "Loket Tiket Karang Bokor", "Karang Bokor ticket booth", None),
    "POS JAGA": None,  # diganti titik "loket tiket" (pengguna, 8 Des 2026): satu pin Loket Tiket Karang Bokor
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
    "loket-tiket-karang-bokor": ("Loket tiket. Tiket Rp20.000/orang, sudah termasuk Jembatan Tanjung Beruk. Parkir mobil Rp5.000 · motor Rp3.000.",
                       "Guard post & ticket booth. Ticket IDR 20,000/person, including Tanjung Beruk Bridge. Parking: car IDR 5,000 · motorbike IDR 3,000."),
    "fotografer-karang-bokor": ("Jasa foto Pantai Karang Bokor (papan di bawah pohon besar): 1 foto Rp5.000. Info: 0877-3426-8923.",
                                "Karang Bokor Beach photo service (sign under the big tree): IDR 5,000 per photo. Info: 0877-3426-8923."),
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
i0 = min(i0, min(ZONA_MUNDUR) - 25)  # tebing juga di belakang jembatan kayu (pengguna: jembatan di bawah tebing)
# di kawasan jembatan tebing sedikit lebih pendek agar jembatan di kakinya tetap terlihat
TEBING_TURUN, mulai = [], i0
zona = set(range(min(ZONA_MUNDUR) - 2, max(ZONA_MUNDUR) + 3))
for i in range(i0 + 1, i1 + 2):
    if i == i1 + 1 or ((i in zona) != (mulai in zona)):
        TEBING_TURUN.append({"garis": LAUT[mulai:i + 1] if i <= i1 else LAUT[mulai:i1 + 1], "tinggi": 12 if mulai in zona else T.get("tinggiTurun", 48)}); mulai = i
# Dataran rendah di bawah tebing (pengguna & citra Google Earth, 8 Des 2026): kawasan Karang Bokor (parkiran → ujung
# tanjung) ada DI ATAS tebing; di sampingnya — toilet umum, saung & warung dekat jembatan, jalan 29–36 & semua jembatan
# kayu — dataran rendah tepi laut di bawah tebing. Jalan menurun mulai titik 24 (celah tebing di 24–29). Tebing darat
# menggantung dari bibir dataran atas ke dataran rendah (sisi rendah di kanan arah garis); tepi pantai dataran rendah
# hanya undakan karang rendah (tinggi 12).
TEBING_DALAM = [
    [[-6.97770, 106.27772], [-6.97768, 106.27800], [-6.97765, 106.27830], [-6.97767, 106.27860], [-6.97769, 106.27890],
     [-6.97769, 106.27915], [-6.97771, 106.27932], [-6.97773, 106.27945]],
    [[-6.97786, 106.27982], [-6.97800, 106.27978], [-6.97815, 106.27973], [-6.97830, 106.27968], [-6.97845, 106.27965],
     [-6.97858, 106.27962], [-6.97870, 106.27960]],
]
TEBING_TURUN += [{"garis": g, "tinggi": 30} for g in TEBING_DALAM]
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

# ---------------------------------------------------------------- parkiran, gerbang kayu & dataran ujung tanjung (foto pengguna, 8 Des 2026)
# Pelataran parkir tanah bertambal kerikil di antara pertigaan & gerbang kayu; di tepi timurnya musholla (rumah panggung putih)
# & toilet (bangsal papan biru-hijau); warung ikan bakar berdinding papan di sisi gerbang; motor berjajar di depan warung.
# Setelah gerbang kayu: dataran berumput bertambal tanah, meja-bangku kayu, batu karang tersebar, pagar kayu di bibir tebing,
# tulisan merah "Karang Bokor" di atas dinding bata beton.
def lingkar(c, rx, ry, n=14, putar=0.0):
    return [r6([c[0] + ry * math.sin(2 * math.pi * k / n + putar) / M, c[1] + rx * math.cos(2 * math.pi * k / n + putar) / (M * COS)]) for k in range(n)]
LL = lambda q: q[:2]
PARKIR = [[-6.97830, 106.27994], [-6.97828, 106.28024], [-6.97852, 106.28027], [-6.97857, 106.28016], [-6.97857, 106.27992]]
cari = lambda nama: next(t for t in titik if t["nama"] == nama)
MUSHOLA, TOILET, WARUNG, GERBANG = (LL([cari(n)["lat"], cari(n)["lng"]]) for n in ("Musholla", "Toilet", "Warung Mamah Ayang", "Pintu Masuk Ujung Tanjung"))
TULISAN = LL([cari("Tulisan Karang Bokor (Area Foto)")["lat"], cari("Tulisan Karang Bokor (Area Foto)")["lng"]])
MEJA = []  # meja-bangku kayu tidak digambar (pengguna, 8 Des 2026: terlalu banyak, tidak perlu)
KENDARAAN = [[-6.97836, 106.27999, "m2"], [-6.97839, 106.28013, "m1"], [-6.97834, 106.28006, "m4"]] +             [[-6.978535 - 0.000004 * (i % 2), 106.28009 + 0.000035 * i, "motor"] for i in range(5)] + [[-6.97851, 106.27995, "motor"], [-6.97853, 106.27999, "motor"]]
LAHAN = [{"poly": PARKIR, "warna": "#C6A47B"}, {"poly": lingkar([-6.97843, 106.28007], 9, 5, putar=0.3), "warna": "#8E8A84", "kerikil": True},
         {"poly": lingkar([-6.97893, 106.28003], 11, 16), "warna": "#BE9D74", "opacity": 0.7},
         {"poly": lingkar([-6.97930, 106.28012], 8, 12), "warna": "#BE9D74", "opacity": 0.55},
         {"poly": lingkar(TULISAN, 7, 5), "warna": "#BE9D74", "opacity": 0.6}]
# pagar kayu sepanjang bibir tebing (2,5 m ke darat dari garis pantai bertebing)
PAGAR = [geser(e["garis"], 2.5) for e in TEBING_TURUN if e["tinggi"] >= 40] + [geser(TEBING_DALAM[1], 2.5)]
# batu karang tersebar di dataran ujung tanjung (setelah gerbang), menjauhi jalan, gazebo, meja, tulisan & bibir tebing
def sisi_darat(q):
    best = (1e9, 0)
    for a, b in zip(LAUT, LAUT[1:]):
        ax, ay, bx, by = a[1] * M * COS, a[0] * M, b[1] * M * COS, b[0] * M; px, py = q[1] * M * COS, q[0] * M
        dx, dy = bx - ax, by - ay; l = dx * dx + dy * dy or 1; k = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / l))
        dd = math.hypot(px - ax - dx * k, py - ay - dy * k)
        if dd < best[0]: best = (dd, dx * (py - ay) - dy * (px - ax))
    return best[0] if best[1] > 0 else -best[0]
def jarak_garis(q, g): return min(min(jarak(q, a), jarak(q, b), *( [abs(((b[1]-a[1])*M*COS)*((q[0]-a[0])*M) - ((b[0]-a[0])*M)*((q[1]-a[1])*M*COS)) / (jarak(a, b) or 1)] if 0 <= (((q[1]-a[1])*(b[1]-a[1])*COS*COS + (q[0]-a[0])*(b[0]-a[0]))) <= ((b[1]-a[1])**2*COS*COS + (b[0]-a[0])**2) else [] )) for a, b in zip(g, g[1:]))
import random
acak = random.Random(42)
hindari = [[k["lat"], k["lng"]] for k in dekorasi] + [[t["lat"], t["lng"]] for t in titik] + MEJA + [MUSHOLA, TOILET, WARUNG, GERBANG]
BATU = []
for _ in range(4000):
    q = [-6.97872 - acak.random() * 0.0011, 106.27945 + acak.random() * 0.0013]
    dl = sisi_darat(q)
    if not (4 < dl < 40) or jarak_garis(q, CABANG[1]["garis"]) < 7 or jarak(q, TULISAN) < 8: continue
    if any(jarak(q, h) < 5 for h in hindari) or any(jarak(q, b[:2]) < 6.5 for b in BATU): continue
    BATU.append([round(q[0], 6), round(q[1], 6), acak.choice([0, 1, 2, 3, 5, 0, 2, 5, 1, 3]) if acak.random() > 0.04 else 4, round(0.7 + acak.random() * 0.6, 2)])
    if len(BATU) >= 46: break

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
    "bangunanKhusus": [{"titik": "pintu-masuk-karang-bokor", "jenis": "gapuraKB", "panjang": 4, "lebar": 24, "bebasPohon": 22},
                       {"titik": GERBANG, "jenis": "gerbangKayu", "panjang": 3, "lebar": 15, "bebasPohon": 14},
                       {"titik": MUSHOLA, "jenis": "musholaKB", "panjang": 12, "lebar": 10, "bebasPohon": 12},
                       {"titik": TOILET, "jenis": "toiletKB", "panjang": 15, "lebar": 9, "bebasPohon": 12},
                       {"titik": WARUNG, "jenis": "warungKB", "panjang": 19, "lebar": 12, "bebasPohon": 12}],
    "lahanTanah": LAHAN,
    "pagarTebing": PAGAR,
    "bayangTebing": [geser(g, -5) for g in TEBING_DALAM],  # bayang undakan di dataran rendah, terlihat dari semua arah
    "batuKarang": BATU,
    # Spot Foto Jembatan Kayu (titik 12; foto pengguna): tangga kayu turun di celah dua batu karang gelap menjulang
    "objekTambahan": [[q[0], q[1], q[2], 1, 6] for q in KENDARAAN] + [[q[0], q[1], "mejakayu", 1, 7] for q in MEJA]
                     + [[-6.97763, 106.27780, "bkd2", 3.9, 8], [-6.97752, 106.27785, "bkd1", 3.4, 8]],
    "tulisan": [{"lat": TULISAN[0], "lng": TULISAN[1], "teks": "Karang Bokor", "panjang": 24, "lebar": 6, "gaya": "kb"}],
    # dekorasi yang kini jatuh di laut/kaki tebing (ayunan di dekat tangga jembatan) tidak digambar
    "dekorasi": [k for k in dekorasi if not (k["jenis"] == "gazebo" and any(jarak([k["lat"], k["lng"]], z["lokasi"]) < 11 for z in GAZEBO_J)) and sisi_pantai([k["lat"], k["lng"]], LAUT) > 0.5],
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
    "tebingTurun": TEBING_TURUN,
    "dilarangBerenang": True,
    "tanpaKapal": True,  # laut Karang Bokor tanpa kapal & perahu (pengguna, 8 Des 2026)  # pantai berkarang, ombak besar: tanpa perenang & peselancar di gambar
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
    ilustrasi: {{ tiles: (window.TILE_DASAR_3 || "assets/tiles/") + "karang-bokor/{{arah}}/{{z}}/{{x}}/{{y}}.webp?v=kb10" }}, // awalan: js/tile-dasar.js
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
