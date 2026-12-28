"""Hojas de poses que devuelve el profesor (RESULTADO.png) → un webp por hoja y sus recortes en src/js/nawpa/49-hojas.js.

    python tools/hojas_nawpa.py CARPETA      # con 01_cantuna_poses/RESULTADO.png, 02_..., las que haya

Cada dibujo se busca por manchas (no por la línea de la cuadrícula, que a veces cruzan) y se asigna a la casilla donde está su centro.
Medida: `alto` = píxeles de juego que mide la casilla `base`; se guarda al doble y medio para pantallas finas.
Si se importa solo una hoja, las demás se conservan.
"""
import json, pathlib, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SALIDA, JS = RAIZ / "src" / "assets" / "nawpa", RAIZ / "src" / "js" / "nawpa" / "49-hojas.js"
FINO = 2.5
HOJAS = {   # carpeta: (nombre, columnas, filas, casilla base, alto en el juego, poses)
    "01_cantuna_poses": ("cantuna", 4, 3, 0, 63, "quieto corre1 corre2 corre3 salta cae cuerda rebota alza golpea mareado gana".split()),
    "02_diablo_poses": ("diablo", 4, 2, 1, 128, "volar avisa lanza embiste cae clavado golpe pierde".split()),
    "03_diablillos_y_murcielago": ("enemigos", 4, 2, 0, 37, "diablillo1 diablillo2 diablillo_m cornudo1 cornudo2 cornudo_m murcielago1 murcielago2".split()),
}


def quita_magenta(im):
    a = np.asarray(im).astype(int)
    if a[..., 3].min() > 0:   # vino sin transparencia: el fondo es magenta liso
        d = np.abs(a[..., :3] - [255, 0, 255]).sum(-1)
        a[..., 3] = np.clip((d - 60) * 2, 0, 255)
    return Image.fromarray(a.astype("uint8"))


def hoja(png, nombre, cols, filas, base, alto, poses):
    im = quita_magenta(Image.open(png).convert("RGBA"))
    A = np.asarray(im)[..., 3]
    man, n = ndimage.label(ndimage.binary_dilation(A > 40, iterations=3))
    casa = {}
    for k, (sy, sx) in enumerate(ndimage.find_objects(man), 1):
        if (man[sy, sx] == k).sum() < 60:
            continue
        cy, cx = (sy.start + sy.stop) / 2, (sx.start + sx.stop) / 2
        casa.setdefault(min(filas - 1, int(cy * filas / im.height)) * cols + min(cols - 1, int(cx * cols / im.width)), []).append(k)
    if len(casa) != len(poses):
        sys.exit(f"{png}: encontré {len(casa)} dibujos y esperaba {len(poses)}")
    rec = []
    for i in range(len(poses)):
        m = np.isin(man, casa[i])
        solo = np.asarray(im).copy(); solo[..., 3] = np.where(m, A, 0)
        s = Image.fromarray(solo); caja = Image.fromarray(np.where(solo[..., 3] > 30, 255, 0).astype("uint8")).getbbox()
        rec.append((s.crop(caja), solo[caja[1]:caja[3], caja[0]:caja[2], 3]))
    e = alto * FINO / rec[base][0].height
    piezas, datos, x, y, fila, ancho = [], {}, 2, 2, 0, 1024
    for p, (s, a) in zip(poses, rec):
        w, h = max(1, round(s.width * e)), max(1, round(s.height * e)); cx = (a.sum(0) * np.arange(a.shape[1])).sum() / a.sum() * e
        if x + w + 2 > ancho:
            x, y, fila = 2, y + fila + 4, 0
        piezas.append((s.resize((w, h), Image.LANCZOS), x, y)); datos[p] = [x, y, w, h, round(cx, 1)]; x += w + 4; fila = max(fila, h)
    at = Image.new("RGBA", (max(q[1] + q[0].width for q in piezas) + 2, y + fila + 2))
    for s, a, b in piezas:
        at.paste(s, (a, b))
    f = SALIDA / f"hoja_{nombre}.webp"; at.save(f, quality=88, method=6)
    print(nombre, at.size, f.stat().st_size // 1024, "KB")
    return datos


def main(carpeta):
    viejo = json.loads(re.search(r"NW_HOJAS=(\{.*\});", JS.read_text(encoding="utf-8")).group(1)) if JS.exists() else {}
    for c, d in HOJAS.items():
        png = pathlib.Path(carpeta) / c / "RESULTADO.png"
        if png.exists():
            viejo[d[0]] = hoja(png, *d)
    JS.write_text('"use strict";\n/* GENERADO por tools/hojas_nawpa.py (no editar a mano). Recorte de cada pose: x, y, ancho, alto, centro del cuerpo. */\n'
                  f"const NW_FINO={FINO}, NW_HOJAS=" + json.dumps(viejo, separators=(",", ":")) + ";\n", encoding="utf-8")


main(sys.argv[1])
