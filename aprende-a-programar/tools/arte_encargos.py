"""
Convierte los PNG de los encargos de arte (zips ya descomprimidos) a WebP en src/assets/ilustraciones/.

Uso:
    python -I tools/arte_encargos.py carpeta1 [carpeta2 ...]

- Se saltan preview_*.png y guia_*.png (las guías solo sirven para ubicar los claros del mapa).
- Imágenes sin transparencia (mapas, fondos) → WebP calidad 72.
- Con transparencia (personajes, enemigos, objetos) → WebP calidad 88, mismo tamaño.
"""
import sys, pathlib
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "src" / "assets" / "ilustraciones"


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    total = 0
    for d in sys.argv[1:]:
        for p in sorted(pathlib.Path(d).glob("*.png")):
            if p.name.startswith(("preview", "guia_")):
                continue
            im = Image.open(p)
            dst = DESTINO / (p.stem + ".webp")
            if im.mode in ("RGBA", "LA", "P") and im.convert("RGBA").getextrema()[3][0] < 255:
                im.convert("RGBA").save(dst, "WEBP", quality=88, method=6)
            else:
                im.convert("RGB").save(dst, "WEBP", quality=72, method=6)
            total += dst.stat().st_size
            print(p.stem, dst.stat().st_size // 1024, "KB")
    print("total", total // 1024, "KB")


if __name__ == "__main__":
    main()
