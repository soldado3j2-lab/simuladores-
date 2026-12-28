"""Dibujos de «Ñawpa» (PNG del profesor) → src/assets/nawpa/*.webp, a la medida en que se usan.

    python tools/arte_nawpa.py CARPETA_CON_LOS_PNG
"""
import pathlib, sys
from PIL import Image

SALIDA = pathlib.Path(__file__).resolve().parent.parent / "src" / "assets" / "nawpa"
SALIDA.mkdir(parents=True, exist_ok=True)
for f in sorted(pathlib.Path(sys.argv[1]).glob("ley_*.png")):
    if f.stem.endswith("_4_cerca"):           # ya no se usa: delante solo va el piso
        continue
    im = Image.open(f)
    im = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
    if "_pj_" in f.stem:                      # personaje: 256 px de alto (en pantalla mide 62)
        im = im.resize((256, 256), Image.LANCZOS)
    elif im.width > 1800:                     # capa de fondo: 1800×720
        im = im.resize((1800, round(im.height * 1800 / im.width)), Image.LANCZOS)
    im.save(SALIDA / (f.stem + ".webp"), quality=84, method=6)
    print(f.stem, im.size, (SALIDA / (f.stem + ".webp")).stat().st_size // 1024, "KB")
