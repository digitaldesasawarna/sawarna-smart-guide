"""
Rute ke tiap wisata untuk peta kawasan 2D Desa Wisata Sawarna -> data/rute-kawasan.json

    python tools/siapkan-rute-kawasan.py

Masukan: data/jalan-kawasan.json (semua jalan OSM, ODbL) dan js/rute.js (titik wisata).
Rute terpendek (Dijkstra) dari Jalan Raya Sawarna–Bayah (highway=tertiary) ke titik jalan terdekat tiap wisata.
Sisa dari ujung jalan OSM ke titik wisata = ruas "perkiraan" (digambar putus-putus).

Pantai berpeta detail memakai jalur tim KKN di data petanya (digabung di tools/gen-peta-gambar.mjs), bukan rute ini.
Teks belokan di js/rute.js (kolom akses) dicatat dari petunjuk Google Maps (8 Des 2026); GARIS rute TIDAK disalin dari
Google Maps (ketentuan Google melarang membuat data peta dari kontennya), melainkan dari OSM. Bila jalan menurut Google
jauh lebih pendek daripada jalan OSM (jalan belum ada di OSM), wisata itu memakai garis perkiraan dari titik `dari`.
"""
import heapq, json, math, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
M, COS = 110574, math.cos(math.radians(-6.98))
jarak = lambda a, b: math.hypot((a[0] - b[0]) * M, (a[1] - b[1]) * M * COS)

# wisata yang jalannya belum ada di OSM: garis perkiraan dari titik di jalan (Google Maps: Jl. Goa Lalay ±850 m)
PERKIRAAN = {
    "goa-lalay": {"dari": [-6.972621, 106.321097]},  # Jl. Raya dekat Sawarna Loka Karya Wisata → Jl. Goa Lalay
    "pasir-tangkil": {"lewat": "goa-lalay"},  # patokan Goa Lalay di kaki bukit
}
TANPA_RUTE = {"pulo-manuk", "bukit-cariang", "surfing-spot"}  # di tepi jalan raya / di laut depan Pantai Ciantir

jalan = json.loads((ROOT / "data" / "jalan-kawasan.json").read_text(encoding="utf-8"))["jalan"]
graf, kelas = {}, {}
for j in jalan:
    g = [tuple(q) for q in j["garis"]]
    for a, b in zip(g, g[1:]):
        w = jarak(a, b)
        graf.setdefault(a, []).append((b, w)); graf.setdefault(b, []).append((a, w))
    for q in g: kelas.setdefault(q, set()).add(j["kelas"])
sumber = [n for n, k in kelas.items() if "tertiary" in k]
dist = {n: 0.0 for n in sumber}; prev = {}; pq = [(0.0, n) for n in sumber]; heapq.heapify(pq)
while pq:
    d, n = heapq.heappop(pq)
    if d > dist.get(n, 1e18): continue
    for m, w in graf[n]:
        if d + w < dist.get(m, 1e18): dist[m] = d + w; prev[m] = n; heapq.heappush(pq, (d + w, m))

kode = "const vm=require('vm'),fs=require('fs');const c={window:{}};vm.runInNewContext(fs.readFileSync('js/rute.js','utf8'),c);" \
       "console.log(JSON.stringify(c.window.RUTE.tujuan.map(w=>({id:w.id,lokasi:w.lokasi,peta:w.peta||null}))))"
wisata = json.loads(subprocess.run(["node", "-e", kode], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout)
lokasi = {w["id"]: w["lokasi"] for w in wisata}
hasil = {}
for w in wisata:
    i, t = w["id"], tuple(w["lokasi"])
    if w["peta"] == i or i in TANPA_RUTE: continue  # pantai berpeta detail sendiri: jalur tim (gen-peta-gambar)
    if i in ("tanjung-beruk", "goa-sarah"): continue  # lewat jalur tim Karang Bokor / Goa Langir (gen-peta-gambar)
    p = PERKIRAAN.get(i)
    if p and "dari" in p:
        hasil[i] = {"garis": [], "perkiraan": [p["dari"], list(t)]}; continue
    if p and "lewat" in p:
        hasil[i] = {"garis": [], "perkiraan": [lokasi[p["lewat"]], list(t)], "lewat": p["lewat"]}; continue
    n = min(dist, key=lambda q: jarak(q, t))
    garis = [n]
    while garis[-1] in prev: garis.append(prev[garis[-1]])
    garis.reverse()
    sisa = jarak(n, t)
    hasil[i] = {"garis": [list(q) for q in garis], "perkiraan": [list(n), list(t)] if sisa > 15 else []}
    print(f"{i:18} jalan OSM {dist[n]:6.0f} m · perkiraan {sisa:4.0f} m")
(ROOT / "data" / "rute-kawasan.json").write_text(json.dumps({"_catatan": "Dibuat tools/siapkan-rute-kawasan.py dari data OSM (ODbL).", "rute": hasil}, ensure_ascii=False), encoding="utf-8")
print(f"{len(hasil)} rute → data/rute-kawasan.json")
