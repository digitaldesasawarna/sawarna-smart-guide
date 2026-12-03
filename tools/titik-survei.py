"""
Titik survei Google Earth (data/survei-earth.json) + penginapan Google Maps (data/penginapan-gmaps.json)
-> js/data.js (bagian titik).

    python tools/titik-survei.py

Hanya titik di dalam wilayah Ciantir (PETA.pulau). Titik UMKM & penginapan selalu diambil; fasilitas dasar,
akses, dan keselamatan yang punya padanan asli menggantikan data contoh. Hasil ditulis di antara penanda
"// <survei>" dan "// </survei>" di js/data.js, jadi aman dijalankan ulang setelah proyek Earth diperbarui.
Nama bertanda "?" di Earth ditulis tanpa tanda tanya dan diberi `perluCek: true`.
"""
import json, re, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from golongan_survei import golongkan, baca_kml, DAGANG

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "js" / "data.js"
src = DATA.read_text(encoding="utf-8")

blok = re.search(r"pulau: \[(.*?)\n  \],", src, re.S).group(1)
pulau = [tuple(map(float, m)) for m in re.findall(r"\[(-?[\d.]+), (-?[\d.]+)\]", blok)]

def di_dalam(lat, lng, poly=pulau):
    hasil = False
    for i in range(len(poly)):
        (ya, xa), (yb, xb) = poly[i], poly[i - 1]
        if (ya > lat) != (yb > lat) and lng < (xb - xa) * (lat - ya) / (yb - ya) + xa:
            hasil = not hasil
    return hasil

# nama (huruf kecil, tepat) -> (kategori, nama tampil, nama_en) untuk titik non-UMKM yang dipakai
KHUSUS = {
    "toilet": ("dasar", "Toilet", "Toilet"), "toiltet": ("dasar", "Toilet", "Toilet"),
    "toilet umum": ("dasar", "Toilet Umum", "Public toilet"), "wc umum": ("dasar", "Toilet Umum", "Public toilet"),
    "masjid nurul barokah": ("ibadah", "Masjid Nurul Barokah", "Nurul Barokah Mosque"),
    "pos penjaga pantai": ("keselamatan", "Pos Penjaga Pantai", "Lifeguard post"),
    "poskespan": ("keselamatan", "Poskespan (Pos Kesehatan Pantai)", "Beach health post"),
    "plang jalur evakuasi ke arah keluar parkiran": ("keselamatan", "Papan Jalur Evakuasi", "Evacuation route sign"),
    "balai warga": ("info", "Balai Warga", "Community hall"),
    "gerbang 2 pantai ciantir": ("akses", "Pintu Masuk Ciantir 2", "Ciantir Entrance 2"),
    "loket tiket masuk gerbang 2 pantai ciantir": ("fasilitas", "Loket Tiket Pintu Masuk 2", "Entrance 2 ticket booth"),
    "parkir mobil 1": ("fasilitas", "Parkir Mobil 1", "Car park 1"),
    "parkir mobil 2": ("fasilitas", "Parkir Mobil 2", "Car park 2"),
}
# id tetap untuk titik yang dirujuk kode lain (QR, gambar ilustrasi)
ID_TETAP = {"Poskespan (Pos Kesehatan Pantai)": "poskespan", "Pintu Masuk Ciantir 2": "pintu-masuk-2", "Parkir Mobil 1": "parkir-wisata", "Masjid Nurul Barokah": "masjid",
            "Pos Penjaga Pantai": "pos-balawista"}
LEWATI = ("bendera", "tempat organik", "masuk pantai", "bumdes")  # BUMDes: cukup titik Gedung TIC  # bendera bisa berpindah; tong sampah & jalan masuk tidak perlu pin
JASA = ("tatto", "vermak")
# deskripsi tetap untuk titik tertentu (tarif dari tim KKN, 1 Des 2026)
PARKIR_MOBIL = ("Parkir mobil Rp25.000, sebelum jembatan gantung; ±8 menit jalan kaki ke Pantai Ciantir, ±24 menit ke Tanjung Layar. Jumat, Sabtu, dan Minggu mobil tidak boleh melewati jembatan gantung: parkir di Parkir Mobil 1 & 2. Hari lain mobil boleh masuk dan parkir di depan warung, lapang, atau homestay sesuai arahan pengelola atau warga. Motor tidak dikenai biaya parkir.",
                "Car parking IDR 25,000, before the suspension bridge; about 8 minutes on foot to Ciantir Beach, 24 minutes to Tanjung Layar. On Fridays, Saturdays and Sundays cars may not cross the suspension bridge: park at Car parks 1 & 2. On other days cars may enter and park in front of the stalls, on the field or at a homestay as directed by the managers or residents. Motorbikes park free.")
DESKRIPSI = {
    "parkir-wisata": PARKIR_MOBIL, "parkir-mobil-2": PARKIR_MOBIL,
    "loket-tiket-pintu-masuk-2": ("Tiket masuk Pantai Ciantir Rp10.000/orang.", "Ciantir Beach entrance ticket IDR 10,000/person."),
    "pintu-masuk-2": ("Satu-satunya jalan masuk mobil (motor juga bisa). Tiket masuk Rp10.000/orang (Ciantir & Tanjung Layar). Parkir mobil Rp25.000. Jumat, Sabtu, dan Minggu mobil tidak boleh melewati jembatan gantung: parkir di Parkir Mobil 1 & 2. Hari lain mobil boleh masuk dan parkir di depan warung, lapang, atau homestay sesuai arahan pengelola atau warga.",
                      "The only entrance for cars (motorbikes too). Entrance ticket IDR 10,000/person (Ciantir & Tanjung Layar). Car parking IDR 25,000. On Fridays, Saturdays and Sundays cars may not cross the suspension bridge: park at Car parks 1 & 2. On other days cars may enter and park in front of the stalls, on the field or at a homestay as directed by the managers or residents."),
}
TANPA_PIN = {"kuliner", "sewa", "penginapan"}

def kategori(nama):
    n = nama.lower().rstrip("?").strip()
    if n in KHUSUS: return KHUSUS[n]
    if any(n.startswith(x) for x in LEWATI): return None
    if any(k in n for k in ("penginapan", "homestay", "home stay", "villa", "vila", "resort", "pondok", "saung akinini", "batara", "rindu alam", "anugrah")): return ("penginapan", None, None)
    if any(x in n for x in JASA): return ("sewa", None, None)
    return ("kuliner", None, None)  # warung, toko, bakso, kedai, seafood, bensin eceran, dll.

def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

survei = json.loads((ROOT / "data" / "survei-earth.json").read_text(encoding="utf-8"))["titik"]
# penginapan tambahan dari Google Maps (data/penginapan-gmaps.json); nama yang sudah ada di survei dilewati
sudah = {" ".join(n.lower().split()) for n, _, _ in survei}
for nama, lat, lng in json.loads((ROOT / "data" / "penginapan-gmaps.json").read_text(encoding="utf-8"))["titik"]:
    if " ".join(nama.lower().split()) in sudah: continue
    survei.append(["Penginapan: " + nama if not any(k in nama.lower() for k in ("penginapan", "homestay", "home stay", "villa", "vila", "resort", "pondok", "saung")) else nama, lat, lng])
# Sumber (3 Des 2026): warung, jasa & penginapan tetap dari data/survei-earth.json (+ Google Maps); semua titik lain
# (fasilitas, keselamatan, akses, spot, dekorasi ayunan/gazebo) dari ekspor KML terbaru data/survei-earth-v2.kml
# dengan aturan yang sama dengan peta Tanjung Layar (tools/golongan_survei.py).
sumber = [(n, la, ln, kategori(n)) for n, la, ln in survei]
sumber = [r for r in sumber if r[3] and r[3][0] in DAGANG]
for n, la, ln in baca_kml(ROOT / "data" / "survei-earth-v2.kml"):
    gol = golongkan(n)
    if gol and gol[0] not in DAGANG: sumber.append((n, la, ln, gol))
dipakai, baris, hitung = {}, [], {}
for nama, lat, lng, k in sumber:
    n_asli = nama.lower().rstrip("?").strip()
    if not di_dalam(lat, lng): continue
    if k[0] == "dekorasi":  # ayunan/gazebo/bale: digambar di ilustrasi saja (tanpa pin)
        for jenis, la2, ln2 in [(k[1], lat, lng)] + ([("ayunan", round(lat - 0.00003, 6), round(lng + 0.00003, 6))] if k[2] else []):
            baris.append(f'    {{ id: "dekorasi-{len(baris)}", kategori: "dekorasi", jenis: "{jenis}", lat: {la2}, lng: {ln2}, survei: true, aktif: false }},')
        hitung["dekorasi"] = hitung.get("dekorasi", 0) + 1
        continue
    kat, tampil, tampil_en = k[:3]
    if len(k) > 3 and k[3] == "kesehatan": n_asli = "poskespan"
    perlu_cek = nama.endswith("?")
    tampil = tampil or " ".join(nama.rstrip("?").split()).removeprefix("Penginapan: ")
    tampil_en = tampil_en or tampil
    dasar = ID_TETAP.get(tampil) or slug(tampil)
    n = dipakai.get(dasar, 0) + 1
    dipakai[dasar] = n
    tid = dasar if n == 1 else f"{dasar}-{n}"
    hitung[kat] = hitung.get(kat, 0) + 1
    ekstra = ', perluCek: true' if perlu_cek else ''
    if tid in DESKRIPSI:
        ekstra += f', deskripsi: {json.dumps(DESKRIPSI[tid][0], ensure_ascii=False)}, deskripsi_en: {json.dumps(DESKRIPSI[tid][1], ensure_ascii=False)}'
    if tid == 'poskespan-pos-kesehatan-pantai' or n_asli == 'poskespan': ekstra += ', ikon: "kesehatan"'  # pos kesehatan, bukan UMKM
    # UMKM, jasa, dan penginapan tidak diberi pin sendiri (cukup marker kawasan UMKM/Homestay);
    # datanya tetap dipakai gen-ilustrasi.mjs untuk menggambar bangunan usahanya
    aktif = "false" if kat in TANPA_PIN else "true"
    baris.append(f'    {{ id: "{tid}", kategori: "{kat}", nama: {json.dumps(tampil, ensure_ascii=False)}, nama_en: {json.dumps(tampil_en, ensure_ascii=False)}, '
                 f'lat: {lat}, lng: {lng}, survei: true{ekstra}, aktif: {aktif} }},')

isi = "\n".join(["    // <survei> dibuat tools/titik-survei.py dari data/survei-earth.json (usaha) + data/survei-earth-v2.kml (fasilitas, 3 Des 2026)", *baris, "    // </survei>"])
pola = re.compile(r"    // <survei>.*?// </survei>", re.S)
if pola.search(src):
    src = pola.sub(lambda m: isi, src)
else:
    src = src.replace("  titik: [\n", "  titik: [\n" + isi + "\n", 1)
DATA.write_text(src, encoding="utf-8", newline="")
print("titik survei:", len(baris), hitung)
