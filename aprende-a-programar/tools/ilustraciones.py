"""
Prepara las ilustraciones de acuarela del profesor (paquete-visual-*.zip ya descomprimido)
y las deja livianas en src/assets/ilustraciones/ (las lee build.py → src/js/00-ilustraciones.js).

Uso:
    python tools/ilustraciones.py /ruta/al/paquete-descomprimido

- mapas/ y fondos-2d/ (1280×720) → WebP calidad 72
- iconos/icon-*.png (256×256, transparentes) → WebP de 96×96
"""
import sys, pathlib
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "src" / "assets" / "ilustraciones"
TEMAS = {"1-pradera": "pradera", "2-cueva": "cueva", "3-hielo": "hielo", "4-fabrica-volcan": "fabrica", "5-taller-npc": "taller"}


def nombre(p):
    s = p.stem
    if s == "mapa-general-5-islas":
        return "mapa_general"
    for k, v in TEMAS.items():
        if s == "isla-" + k:
            return "isla_" + v
        if s == "fondo-" + k:
            return "fondo_" + v
    if s.startswith("icon-"):
        return "ico_" + s[5:]
    return None


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    org = pathlib.Path(sys.argv[1])
    DESTINO.mkdir(parents=True, exist_ok=True)
    for p in sorted(list(org.glob("mapas/*")) + list(org.glob("fondos-2d/*")) + list(org.glob("iconos/icon-*.png"))):
        n = nombre(p)
        if not n:
            continue
        im = Image.open(p)
        if n.startswith("ico_"):
            im = im.convert("RGBA").resize((96, 96), Image.LANCZOS)
            im.save(DESTINO / (n + ".webp"), "WEBP", quality=85, method=6)
        else:
            im.convert("RGB").save(DESTINO / (n + ".webp"), "WEBP", quality=72, method=6)
        print(n, (DESTINO / (n + ".webp")).stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
