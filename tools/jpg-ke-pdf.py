"""JPG peta → PDF satu halaman untuk percetakan (banner, baliho, poster).

JPG dimasukkan apa adanya (tanpa kompresi ulang), ukuran halaman dari resolusi cetak (--dpi, bawaan 150:
cukup tajam untuk banner/baliho yang dilihat dari jarak ≥1 m). Percetakan bisa memperbesar/memperkecil PDF
ke ukuran bahan berapa pun; rasio 3:2 tetap.

Pakai:
  SKALA=2.5 OUT_DIR=serah-terima/jpg-cetak node tools/gen-peta-gambar.mjs   # JPG 10000 px (opsional, lebih tajam)
  python tools/jpg-ke-pdf.py serah-terima/jpg-cetak serah-terima/peta-cetak-pdf [--dpi 150]
"""
import sys, pathlib
from PIL import Image

def jpg_ke_pdf(jpg: pathlib.Path, pdf: pathlib.Path, dpi: float) -> None:
    data = jpg.read_bytes()
    with Image.open(jpg) as im:
        w, h = im.size
        warna = {"L": "/DeviceGray", "CMYK": "/DeviceCMYK"}.get(im.mode, "/DeviceRGB")
    pw, ph = w * 72 / dpi, h * 72 / dpi  # poin PDF
    isi = f"q {pw:.2f} 0 0 {ph:.2f} 0 0 cm /Im0 Do Q".encode()
    obj = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {pw:.2f} {ph:.2f}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>".encode(),
        f"<< /Type /XObject /Subtype /Image /Width {w} /Height {h} /ColorSpace {warna} /BitsPerComponent 8 /Filter /DCTDecode /Length {len(data)} >>\nstream\n".encode() + data + b"\nendstream",
        f"<< /Length {len(isi)} >>\nstream\n".encode() + isi + b"\nendstream",
    ]
    out = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    letak = []
    for i, o in enumerate(obj, 1):
        letak.append(len(out))
        out += f"{i} 0 obj\n".encode() + o + b"\nendobj\n"
    xref = len(out)
    out += f"xref\n0 {len(obj) + 1}\n0000000000 65535 f \n".encode() + b"".join(f"{p:010d} 00000 n \n".encode() for p in letak)
    out += f"trailer\n<< /Size {len(obj) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    pdf.write_bytes(out)
    cm = lambda pt: pt / 72 * 2.54
    print(f"{pdf}  {len(out) / 1048576:.1f} MB  {w}×{h} px  {cm(pw):.0f}×{cm(ph):.0f} cm @ {dpi:g} dpi")

if __name__ == "__main__":
    arg = [a for a in sys.argv[1:] if not a.startswith("--")]
    dpi = float(sys.argv[sys.argv.index("--dpi") + 1]) if "--dpi" in sys.argv else 150
    if "--dpi" in sys.argv: arg.remove(sys.argv[sys.argv.index("--dpi") + 1])
    src, dst = pathlib.Path(arg[0]), pathlib.Path(arg[1])
    dst.mkdir(parents=True, exist_ok=True)
    for jpg in sorted(src.glob("*.jpg")):
        jpg_ke_pdf(jpg, dst / (jpg.stem + "-cetak.pdf"), dpi)
