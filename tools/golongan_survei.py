"""
Penggolongan titik survei Google Earth (dipakai bersama tools/titik-survei.py [Ciantir] dan
tools/siapkan-tanjung-layar.py [Tanjung Layar]), agar kedua peta memakai aturan yang sama.

golongkan(nama) -> None (dilewati) | ("dekorasi", jenis) | (kategori, nama, nama_en, ikon_khusus)
  nama None = pakai nama dari survei (warung, penginapan, dll.)
baca_kml(path) -> [(nama, lat, lng)] titik (Point) dari ekspor KML Google Earth
"""
import re

# nama khusus (huruf kecil, tanpa "?") -> (kategori, nama, nama_en, ikon)
KHUSUS = {
    "toilet": ("dasar", "Toilet", "Toilet", None), "toiltet": ("dasar", "Toilet", "Toilet", None),
    "toilet umum": ("dasar", "Toilet Umum", "Public toilet", None), "wc umum": ("dasar", "Toilet Umum", "Public toilet", None),
    "masjid nurul barokah": ("ibadah", "Masjid Nurul Barokah", "Nurul Barokah Mosque", None),
    "pos penjaga pantai": ("keselamatan", "Pos Penjaga Pantai", "Lifeguard post", None),
    "pos balawisata": ("keselamatan", "Pos Balawista Tanjung Layar", "Tanjung Layar lifeguard post", None),
    "poskespan": ("keselamatan", "Poskespan (Pos Kesehatan Pantai)", "Beach health post", "kesehatan"),
    "plang jalur evakuasi ke arah keluar parkiran": ("keselamatan", "Papan Jalur Evakuasi", "Evacuation route sign", None),
    "balai warga": ("info", "Balai Warga", "Community hall", None),
    "gerbang 2 pantai ciantir": ("akses", "Pintu Masuk Ciantir 2", "Ciantir Entrance 2", None),
    "loket tiket masuk gerbang 2 pantai ciantir": ("fasilitas", "Loket Tiket Pintu Masuk 2", "Entrance 2 ticket booth", None),
    "parkir mobil 1": ("fasilitas", "Parkir Mobil 1", "Car park 1", None),
    "parkir mobil 2": ("fasilitas", "Parkir Mobil 2", "Car park 2", None),
    "tempat parkir": ("fasilitas", "Tempat Parkir Tanjung Layar", "Tanjung Layar parking", None),
    # papan huruf besar "tanjung layar" di depan batu layar (foto pengguna, 3 Des 2026)
    "tanda tanjung layar": ("spot", "Tulisan “Tanjung Layar”", "“Tanjung Layar” sign", None),
    "papan nama informasi tanjung layar": ("info", "Papan Informasi Tanjung Layar", "Tanjung Layar information board", None),
    "tempat turun tanjung layar": ("akses", "Jalan Turun ke Batu Layar", "Path down to the sail rocks", None),
    "spot foto perahu": ("spot", "Spot Foto Perahu", "Boat photo spot", None),
    "spot foto pohon lampu": ("spot", "Spot Foto Pohon Lampu", "Light-tree photo spot", None),
    "papan nama panaroma peach": ("spot", "Papan Nama Panorama Beach", "Panorama Beach sign", None),
    "perahu perahu": ("spot", "Perahu Nelayan", "Fishing boats", None),
    "baling baling": ("spot", "Kincir Baling-baling", "Pinwheel photo spot", None),
    "tempat karang bung love": ("spot", "Karang Bung Love", "Bung Love rock", None),
    "camp area": ("spot", "Area Kemah", "Camping area", None),
}
# "spot foto gigi hiu": pin Gigi Hiu sudah ada di peta Tanjung Layar (koordinat dari pengguna) → titik KML dilewati
LEWATI = ("tong sampah", "tempat sampah", "bendera", "tempat organik", "masuk pantai", "bumdes", "untitled", "spot foto gigi hiu")

def golongkan(nama):
    n = " ".join(nama.lower().replace("&amp;", "&").rstrip("?").split())
    if n in KHUSUS: return KHUSUS[n]
    if any(n.startswith(x) for x in LEWATI): return None
    if "himbauan" in n or "himbaun" in n: return ("keselamatan", "Papan Imbauan Keselamatan", "Safety notice board", None)
    if "balawi" in n or "penjaga pantai" in n: return ("keselamatan", "Pos Penjaga Pantai", "Lifeguard post", None)
    if n.startswith(("musholla", "mushola", "masjid")): return ("ibadah", "Musholla", "Prayer room", None)
    if n.startswith(("wc", "toilet", "toiltet", "kamar mandi")):
        return ("dasar", "Toilet Umum" if "umum" in n else "Toilet", "Public toilet" if "umum" in n else "Toilet", None)
    if any(w in n for w in ("ayunan", "gazebo", "saung", "bale", "duduk", "nongkrong")):
        jenis = "ayunan" if "ayunan" in n and not any(w in n for w in ("gazebo", "bale", "saung")) else "gazebo" if any(w in n for w in ("gazebo", "saung", "bale")) else "duduk"
        return ("dekorasi", jenis, "ayunan" in n and jenis != "ayunan")
    if any(w in n for w in ("penginapan", "villa", "vila", "homestay", "home stay", "home", "resort", "pondok", "saung akinini", "batara", "rindu alam", "anugrah")):
        return ("penginapan", None, None, None)
    if any(w in n for w in ("tatto", "vermak")): return ("sewa", None, None, None)
    return ("kuliner", None, None, None)  # warung, toko, seblak, ikan bakar, bensin eceran, dll.

DAGANG = ("kuliner", "sewa", "penginapan")

def baca_kml(path):
    teks = open(path, encoding="utf-8").read()
    out = []
    for p in re.findall(r"<Placemark.*?</Placemark>", teks, re.S):
        if "<Point" not in p: continue
        nama = re.search(r"<name>(.*?)</name>", p, re.S).group(1).strip().replace("&amp;", "&")
        lng, lat = map(float, re.search(r"<coordinates>\s*(.*?)\s*</coordinates>", p, re.S).group(1).split(",")[:2])
        out.append((nama, round(lat, 6), round(lng, 6)))
    return out
