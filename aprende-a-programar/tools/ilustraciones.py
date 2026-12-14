"""
Prepara las ilustraciones de acuarela del profesor (paquete-visual-*.zip ya descomprimido)
y las deja livianas en src/assets/ilustraciones/ (las lee build.py → src/js/00-ilustraciones.js).

Uso:
    python tools/ilustraciones.py /ruta/al/paquete-descomprimido

- mapas/ y fondos-2d/ (1280×720) → WebP calidad 72
- iconos/icon-*.png (256×256, transparentes) → WebP de 96×96
Paquete 2 (carpetas plataformas/, personajes/, objetos/): robots, slime, objetos y piezas de piso → WebP
(se limpian pedacitos sueltos y cada imagen queda con la forma de su caja en el juego).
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


if __name__ == "__main__" and not (len(sys.argv) > 1 and (pathlib.Path(sys.argv[1]) / "plataformas").exists()):
    main()


# ---------- paquete 2: plataformas, personajes y objetos (PNG transparentes) ----------
MUNDOS_PLAT = {"pradera": "pradera", "cueva": "cueva", "hielo": "hielo", "volcan": "fabrica", "taller": "taller"}


def limpiar(im, es_plataforma):
    """quita pedacitos sueltos que quedaron al recortar la hoja (arriba en los robots, abajo en el taller)"""
    import numpy as np
    from scipy import ndimage
    a = np.array(im)
    a[a[:, :, 3] <= 20, 3] = 0                        # polvo casi invisible que agranda el recorte
    m = a[:, :, 3] > 0
    lab, n = ndimage.label(m)
    if n < 2:
        return Image.fromarray(a)
    sz = ndimage.sum(m, lab, range(1, n + 1))
    big = sz.max()
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if sz[i] >= big * (0.06 if es_plataforma else 0.04):
            continue
        top, bot = sl[0].start, sl[0].stop
        if (top <= 17 and bot - top <= 10) or (es_plataforma and top >= 150 and bot >= 182):
            a[lab == i + 1, 3] = 0
    return Image.fromarray(a)


def encajar(im, ancho, alto, abajo=True):
    """pone el contenido (sin márgenes) en un lienzo ancho×alto, centrado y apoyado abajo"""
    im = im.crop(im.getchannel("A").getbbox())
    s = min(ancho / im.width, alto / im.height)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    out = Image.new("RGBA", (ancho, alto), (0, 0, 0, 0))
    out.alpha_composite(im, ((ancho - im.width) // 2, alto - im.height if abajo else (alto - im.height) // 2))
    return out


def escala_robot(org, nombre):
    """el robot 2 viene dibujado a otra escala (y distinta en cada pose): cada pose se iguala en alto
    a la misma pose del robot 1"""
    quien, pose = nombre.split("-")
    if quien == "robot1":
        return 1
    alto = lambda q: (lambda b: b[3] - b[1])(limpiar(Image.open(org / "personajes" / f"{q}-{pose}.png").convert("RGBA"), False).getchannel("A").getbbox())
    return alto("robot1") / alto(quien)


def paquete2(org):
    hechos = []
    def guardar(im, n, q=82):
        im.save(DESTINO / (n + ".webp"), "WEBP", quality=q, method=6)
        hechos.append((n, (DESTINO / (n + ".webp")).stat().st_size // 1024))
    for p in sorted(org.glob("personajes/*.png")):
        if "strip" in p.stem:
            continue
        im = limpiar(Image.open(p).convert("RGBA"), False)
        s = p.stem
        if s.startswith("robot"):                     # mismo recorte para todas las poses: los pies no saltan
            im = im.crop((16, 16, 240, 240))
            k = escala_robot(org, s)     # el robot 2 viene dibujado más chico: se iguala al 1
            if abs(k - 1) > .02:                     # se escala el contenido y se apoya en el mismo piso
                c = im.crop(im.getchannel("A").getbbox())
                g = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
                im = Image.new("RGBA", (224, 224), (0, 0, 0, 0)); im.alpha_composite(g, ((224 - g.width) // 2, 224 - g.height))
            guardar(im.resize((128, 128), Image.LANCZOS), "pj_" + s.replace("-", "_"))
        elif s == "slime-rey-jefe":
            guardar(encajar(im, 160, 160), "jefe_slime_rey")
        else:                                          # slime: caja 48×40 del juego
            guardar(encajar(im, 120, 100), "ene_" + s.replace("-", "_"))
    obj = {"estrella": ("obj_estrella", 96, 96, False), "meta-bandera": ("obj_meta", 80, 160, True), "checkpoint-puzzle": ("obj_checkpoint", 80, 160, True)}
    for p in sorted(org.glob("objetos/*.png")):
        if p.stem in obj:
            n, w, h, abajo = obj[p.stem]
            guardar(encajar(limpiar(Image.open(p).convert("RGBA"), False), w, h, abajo), n)
    for p in sorted(org.glob("plataformas/*.png")):
        mundo, parte = p.stem.split("-")
        im = limpiar(Image.open(p).convert("RGBA"), True).crop((8, 8, 312, 184))
        guardar(im, f"plat_{MUNDOS_PLAT[mundo]}_{parte}")
        if parte == "centro":
            guardar(relleno(im), f"plat_{MUNDOS_PLAT[mundo]}_relleno")
    for n, kb in hechos:
        print(n, kb, "KB")


def relleno(im):
    """cuadro de relleno (lo de abajo del piso) sacado del centro de la pieza: la franja donde todo es opaco,
    en 2×2 con espejo para que se repita sin que se noten las uniones"""
    import numpy as np
    a = np.array(im)[:, :, 3]
    x0, x1 = im.width // 2 - 60, im.width // 2 + 60
    filas = [y for y in range(im.height) if (a[y, x0:x1] > 250).all()]
    # la franja opaca más larga (debajo del pasto o del borde de arriba)
    mejor, ini = (0, 0), None
    for k, y in enumerate(filas + [-9]):
        if ini is None:
            ini = y
        elif y != filas[k - 1] + 1:
            if filas[k - 1] - ini > mejor[1] - mejor[0]:
                mejor = (ini, filas[k - 1])
            ini = y
    alto = mejor[1] - mejor[0]
    lado = min(52, alto - 8)  # solo la parte de abajo (en la Pradera, la tierra sin pasto)
    y0 = mejor[1] - lado - 4  # lo más bajo: sin pasto ni borde de arriba
    cuadro = im.crop((im.width // 2 - lado // 2, y0, im.width // 2 - lado // 2 + lado, y0 + lado)).resize((40, 40), Image.LANCZOS)
    out = Image.new("RGBA", (80, 80))
    out.paste(cuadro, (0, 0)); out.paste(cuadro.transpose(Image.FLIP_LEFT_RIGHT), (40, 0))
    out.paste(cuadro.transpose(Image.FLIP_TOP_BOTTOM), (0, 40)); out.paste(cuadro.transpose(Image.ROTATE_180), (40, 40))
    return out


if __name__ == "__main__" and len(sys.argv) > 1 and (pathlib.Path(sys.argv[1]) / "plataformas").exists():
    paquete2(pathlib.Path(sys.argv[1]))
