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
import json, sys, pathlib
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


if __name__ == "__main__" and not (len(sys.argv) > 1 and ((pathlib.Path(sys.argv[1]) / "plataformas").exists() or list(pathlib.Path(sys.argv[1]).glob("paquete-*")) or (pathlib.Path(sys.argv[1]) / "caja.png").exists() or list(pathlib.Path(sys.argv[1]).glob("hoja-*.png")))):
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


# ---------- paquete 3: poses, jefes, NPC, peligros, accesorios, efectos, adornos, portada y victoria ----------
POSES_P3 = {"caminar2": "caminar2", "caer": "caer", "agachado": "agachado", "escudo": "escudo", "planear": "planear",
            "doble-salto": "doble_salto", "embestida": "embestida", "empujar": "empujar", "cargar": "cargar",
            "linterna": "linterna", "mareado": "mareado"}
PELIGROS = {"pinchos": "fill", "lava-1": "fill", "lava-2": "fill", "agua-1": "fill", "agua-2": "fill", "hielo-resbaloso": "fill",
            "cinta-1": "fill", "cinta-2": "fill", "laser-emisor": "fill", "pilar-arriba": "fill", "pilar-medio": "fill",
            "estalactita": "fill", "techo-bajo": "fill", "cristal": "fill", "vagoneta": "fill"}


def anclas(carpetas):
    """dónde queda la cabeza en cada pose, comparada con el robot quieto (para poner los accesorios):
    la cabeza es la primera fila con un tramo opaco seguido y ancho (la antena y los brazos son angostos);
    su centro es el promedio de ese tramo en las 20 filas siguientes"""
    import numpy as np
    def cabeza(f):
        a = np.array(Image.open(f).convert("RGBA").crop((16, 16, 240, 240)))[:, :, 3] > 100
        for y in range(a.shape[0]):
            fila = np.concatenate(([0], a[y].astype(np.int8), [0])); d = np.diff(fila)
            ini, fin = np.where(d == 1)[0], np.where(d == -1)[0]
            largo = fin - ini
            if len(largo) and largo.max() >= 60:
                k = largo.argmax(); cx = []
                for yy in range(y, min(y + 20, a.shape[0])):
                    fila = np.concatenate(([0], a[yy].astype(np.int8), [0])); d = np.diff(fila)
                    i0, f0 = np.where(d == 1)[0], np.where(d == -1)[0]
                    c = [(a1 + b1) / 2 for a1, b1 in zip(i0, f0) if a1 <= (ini[k] + fin[k]) / 2 <= b1 or b1 - a1 >= 60]
                    if c: cx.append(c[0])
                return np.mean(cx), y
        return 112, 0
    x0, y0 = cabeza(carpetas["idle"])
    r = {}
    for pose, f in carpetas.items():
        x, y = cabeza(f)
        r[pose] = [round((x - x0) / 224, 3), round((y - y0) / 224, 3)]   # en fracción del dibujo
    return r


def paquete3(raiz, p2=None, solo_anclas=False):
    hechos = []
    def guardar(im, n, q=80):
        im.save(DESTINO / (n + ".webp"), "WEBP", quality=q, method=6)
        hechos.append((n, (DESTINO / (n + ".webp")).stat().st_size // 1024))
    for p in ([] if solo_anclas else sorted(raiz.glob("paquete-1*/robot*.png"))):              # poses de los robots (mismo recorte del paquete 2)
        quien, pose = p.stem.split("-", 1)
        im = limpiar(Image.open(p).convert("RGBA"), False).crop((16, 16, 240, 240))
        guardar(im.resize((128, 128), Image.LANCZOS), f"pj_{quien}_{POSES_P3[pose]}")
    for p in sorted(raiz.glob("paquete-2*/*.png")):                   # jefes (miran a la izquierda), NPC y orbe
        s = p.stem; im = limpiar(Image.open(p).convert("RGBA"), False)
        if s.startswith("preview"):
            continue
        if s == "orbe":
            guardar(encajar(im, 64, 64, False), "tal_orbe")
        elif s.startswith("npc-"):
            guardar(im.crop((16, 16, 240, 240)).resize((128, 128), Image.LANCZOS), "tal_npc_" + s[4:])
        else:
            jefe, estado = s.rsplit("-", 1)
            guardar(encajar(im, 192, 192), f"jefe_{jefe.replace('-', '_')}_{estado}")
    for p in sorted(raiz.glob("paquete-4*/*.png")):                   # peligros: el cuadro entero (son piezas del mapa)
        if p.stem in PELIGROS:
            im = Image.open(p).convert("RGBA")
            guardar(im.resize((96, 48) if im.height < im.width else (96, 96), Image.LANCZOS), "pel_" + p.stem.replace("-", "_"))
    for p in sorted(raiz.glob("paquete-[57]*/*.png")):                # accesorios (lienzo entero: van encima del robot) y efectos
        im = limpiar(Image.open(p).convert("RGBA"), False)
        if p.stem.startswith("acc-"):
            guardar(im.resize((128, 128), Image.LANCZOS), "acc_" + p.stem[4:].replace("-", "_"), 85)
        elif p.stem.startswith("fx-"):
            guardar(encajar(im, 96 if p.stem == "fx-escudo" else 64, 96 if p.stem == "fx-escudo" else 64, False), "fxi_" + p.stem[3:], 85)
    for p in sorted(raiz.glob("paquete-6*/*.png")):
        im = Image.open(p).convert("RGBA")
        if p.stem.startswith("adorno-"):
            _, mundo, k = p.stem.split("-")
            guardar(encajar(limpiar(im, False), 96, 96), f"ado_{mundo}_{k}")
        elif p.stem == "portada":
            guardar(im.convert("RGB").resize((960, 540), Image.LANCZOS), "portada_robo", 74)
        elif p.stem == "victoria":
            guardar(encajar(im, 720, 420, False), "victoria", 80)
    for n, kb in hechos:
        print(n, kb, "KB")
    print("total", sum(k for _, k in hechos), "KB")
    # anclas de la cabeza (se copian en ACC_ANCLA de 28-arte-ilus.js)
    if p2:
        for quien in ("robot1", "robot2"):
            c = {"idle": p2 / f"{quien}-idle.png"}
            for pose in ("caminar", "saltar", "victoria"):
                c[pose] = p2 / f"{quien}-{pose}.png"
            for p in sorted(raiz.glob(f"paquete-1*/{quien}-*.png")):
                c[POSES_P3[p.stem.split("-", 1)[1]]] = p
            c["idle"] = p2 / "robot1-idle.png" if quien == "robot1" else c["idle"]
            print(quien, json.dumps(anclas(c), separators=(",", ":")))


if __name__ == "__main__" and len(sys.argv) > 1 and list(pathlib.Path(sys.argv[1]).glob("paquete-*")):
    paquete3(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None)

if __name__ == "__main__" and len(sys.argv) > 1 and (pathlib.Path(sys.argv[1]) / "plataformas").exists():
    paquete2(pathlib.Path(sys.argv[1]))


# ---------- paquete 3, parte C: objetos (cajas, llaves, botones, puertas, rejas, carteles…) ----------
def sin_bordes(im):
    """quita las tiras sueltas pegadas al borde izquierdo o derecho (restos del recorte de la hoja)"""
    import numpy as np
    from scipy import ndimage
    a = np.array(im)
    a[a[:, :, 3] <= 20, 3] = 0
    m = a[:, :, 3] > 0
    lab, n = ndimage.label(m)
    if n < 2:
        return Image.fromarray(a)
    sz = ndimage.sum(m, lab, range(1, n + 1))
    objs = ndimage.find_objects(lab)
    g = objs[int(sz.argmax())]
    for i, sl in enumerate(objs):
        fuera = sl[1].stop < g[1].start - 4 or sl[1].start > g[1].stop + 4 or sl[0].stop < g[0].start - 4 or sl[0].start > g[0].stop + 4
        borde = sl[1].start <= 12 or sl[1].stop >= a.shape[1] - 12
        if fuera and (sz[i] < sz.max() * 0.15 or (borde and sz[i] < sz.max() * 0.6)):   # pedazo separado: chico, o pegado al borde (resto de la hoja)
            a[lab == i + 1, 3] = 0
    return Image.fromarray(a)


def objetos(raiz):
    hechos = []
    for p in sorted(raiz.glob("*.png")):
        if p.stem in ("preview-objetos", "trampilla-abierta"):   # la trampilla abierta trae el centro blanco: se queda el SVG
            continue
        im = sin_bordes(Image.open(p).convert("RGBA"))
        im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        n = "obj_" + p.stem.replace("-", "_")
        im.save(DESTINO / (n + ".webp"), "WEBP", quality=80, method=6)
        hechos.append((n, (DESTINO / (n + ".webp")).stat().st_size // 1024))
    for n, kb in hechos:
        print(n, kb, "KB")
    print("total", sum(k for _, k in hechos), "KB")


if __name__ == "__main__" and len(sys.argv) > 1 and (pathlib.Path(sys.argv[1]) / "caja.png").exists():
    objetos(pathlib.Path(sys.argv[1]))


# ---------- personajes por piezas (hoja de Gemini: 3 cabezas arriba; cuerpo, brazo y pierna abajo) ----------
PIEZAS_HOJA = [["cabeza", "feliz", "mareado"], ["cuerpo", "brazo", "pierna"]]


def quitar_verde(im):
    """fondo verde puro → transparente (si la hoja ya trae transparencia, se usa esa)"""
    import numpy as np
    a = np.array(im.convert("RGBA")).astype(np.int32)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    if (al < 250).mean() > 0.2:
        return Image.fromarray(a.astype(np.uint8))
    verde = g - np.maximum(r, b)                      # cuánto «más verde» que el resto
    alfa = np.clip(255 - (verde - 40) * 255 // 60, 0, 255)  # >100 de diferencia = fondo; <40 = personaje
    a[..., 3] = np.minimum(al, alfa)
    borde = (verde > 0) & (alfa < 255)                 # quita el reflejo verde en los bordes
    a[..., 1] = np.where(borde, np.maximum(r, b), g)
    return Image.fromarray(a.astype(np.uint8))


def pieza_centrada(im, cual):
    """recorta la pieza y la centra en su punto de unión: cabeza = barbilla; brazo y pierna = hombro o cadera"""
    import numpy as np
    from scipy import ndimage
    a = np.array(im)
    m = a[..., 3] > 40
    lab, n = ndimage.label(m)
    if n == 0:
        raise SystemExit(f"pieza vacía: {cual}")
    sz = ndimage.sum(m, lab, range(1, n + 1))
    for i in range(n):                                 # quita motas sueltas (menos del 1 % de la pieza)
        if sz[i] < sz.max() * 0.01:
            a[lab == i + 1, 3] = 0
    im = Image.fromarray(a); im = im.crop(im.getchannel("A").getbbox())
    m = np.array(im)[..., 3] > 40
    h = m.shape[0]
    if cual in ("cabeza", "feliz", "mareado"):
        filas = m[int(h * 0.9):]
    elif cual in ("brazo", "pierna"):
        filas = m[: max(1, int(h * 0.12))]
    else:
        filas = m
    cx = np.nonzero(filas)[1].mean()
    medio = max(cx, im.width - cx)
    out = Image.new("RGBA", (int(2 * medio) + 2, im.height), (0, 0, 0, 0))
    out.alpha_composite(im, (int(medio - cx) + 1, 0))
    return out


def personajes(raiz):
    """hoja-<personaje>.png → pz_<personaje>_<pieza>.webp (a la mitad del tamaño de la hoja de 1024 de alto)"""
    hechos = []
    for p in sorted(raiz.glob("hoja-*.png")):
        pj = p.stem[5:].replace("-", "_")
        im = Image.open(p)
        im = im.resize((round(im.width * 1024 / im.height), 1024), Image.LANCZOS)
        im = quitar_verde(im)
        W = im.width
        for fila, nombres in enumerate(PIEZAS_HOJA):
            for col, pz in enumerate(nombres):
                celda = im.crop((col * W // 3, fila * 512, (col + 1) * W // 3, (fila + 1) * 512))
                pieza = pieza_centrada(celda, pz)
                pieza = pieza.resize((max(1, pieza.width // 2), max(1, pieza.height // 2)), Image.LANCZOS)
                n = f"pz_{pj}_{pz}"
                pieza.save(DESTINO / (n + ".webp"), "WEBP", quality=85, method=6)
                hechos.append((n, (DESTINO / (n + ".webp")).stat().st_size // 1024))
    for n, kb in hechos:
        print(n, kb, "KB")
    print("total", sum(k for _, k in hechos), "KB")


if __name__ == "__main__" and len(sys.argv) > 1 and list(pathlib.Path(sys.argv[1]).glob("hoja-*.png")):
    personajes(pathlib.Path(sys.argv[1]))
