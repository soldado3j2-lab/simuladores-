"""Encargo 12 · arte del «cuaderno abierto» (diciembre 2026).

Uso: python -I tools/cuaderno_arte.py <carpeta descomprimida del zip con los cua_*.png>

Convierte los PNG a WebP en src/assets/ilustraciones/ y arma dos piezas que el CSS repite:
- cua_espiral_v.webp (anilla + dos agujeros, para repetir hacia abajo en el medio del cuaderno en PC)
- cua_espiral_h.webp (lo mismo girado, para la espiral de lado en tableta y celular)
"""
import sys, pathlib
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DEST = RAIZ / "src" / "assets" / "ilustraciones"
CALIDAD = {"cua_mesa": 70, "cua_papel": 72, "cua_tapa": 72}
TAMANO = {"cua_mesa": (512, 512)}
RECORTAR = {"cua_etiqueta"}   # el pupitre se ve de fondo: basta la mitad


def main():
    org = pathlib.Path(sys.argv[1])
    for p in sorted(org.glob("cua_*.png")):
        n = p.stem
        if n == "cua_preview":
            continue
        im = Image.open(p)
        im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
        if n in TAMANO:
            im = im.resize(TAMANO[n], Image.LANCZOS)
        if n in RECORTAR and im.mode == "RGBA":   # sin bordes transparentes: el CSS la estira al tamaño del título
            im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
        im.save(DEST / f"{n}.webp", quality=CALIDAD.get(n, 88), method=6)
    # espiral: una anilla de 120×48 sobre un lienzo de 124×64 con un agujero en cada punta
    an = Image.open(org / "cua_anilla.png").convert("RGBA")
    ag = Image.open(org / "cua_agujero.png").convert("RGBA").resize((16, 16), Image.LANCZOS)
    t = Image.new("RGBA", (124, 64), (0, 0, 0, 0))
    t.alpha_composite(ag, (6, 24)); t.alpha_composite(ag, (102, 24))
    t.alpha_composite(an, (2, 8))
    t.save(DEST / "cua_espiral_v.webp", quality=90, method=6)
    t.rotate(90, expand=True).save(DEST / "cua_espiral_h.webp", quality=90, method=6)
    print("listo:", len(list(DEST.glob("cua_*.webp"))), "archivos cua_*")


if __name__ == "__main__":
    main()
