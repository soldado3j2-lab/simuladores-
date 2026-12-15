"""Rellenos y rampas (diciembre 2026, se corrió una vez; el profesor pidió que la tierra y las rampas combinen con
las piezas del piso). Uso: python tools/terreno_rellenos.py <carpeta con plat_*_centro.webp> <salida> <carpeta con los
relleno2/3 VIEJOS (cuadrados con fondo)>. Ojo: los relleno2/3 que quedan en src/assets ya son solo el adorno (con
transparencia); para volver a correrlo hacen falta los viejos (están en el historial de git, antes de este cambio).
Rellenos y rampas que salen del mismo dibujo que la pieza «centro» de cada mundo.
- relleno: 160x160 (= 2x2 casillas = 80 px de pantalla), sin costuras, hecho con «quilting» de la franja
  de tierra de la pieza centro (sin espejos: nada de caleidoscopio).
- rampa_sube/baja: 160 de ancho x (160+M) de alto: relleno en triángulo + la orilla de arriba de la pieza
  centro inclinada (corte vertical: el pasto sigue de pie).
- relleno2/3: el adorno del centro del dibujo viejo puesto sobre el relleno nuevo, con borde suave.
"""
import sys, numpy as np
from PIL import Image, ImageFilter
SRC, OUT, ORIG = sys.argv[1], sys.argv[2], sys.argv[3]
rng = np.random.default_rng(7)
K = 160 / 304 * 2  # escala de la pieza (304 px = 80 px de pantalla) a la del relleno (160 px = 80 px de pantalla) -> 1.0526
# franja de tierra de la pieza centro (px de la pieza) y superficie (= PLAT.SUP centro)
BANDA = {'pradera': (98, 156), 'cueva': (60, 150), 'hielo': (66, 160), 'desierto': (54, 172), 'cielo': (88, 156)}
SUP = {'pradera': 30, 'cueva': 14, 'hielo': 14, 'desierto': 8, 'cielo': 36}

def load(n):
    return Image.open(f'{SRC}/plat_{n}.webp').convert('RGBA')

def quilt(src, size=160, P=40, O=12):
    """síntesis por parches con corte de mínimo error; después se vuelve sin costuras con un desfase."""
    H, W, _ = src.shape
    big = size + P
    out = np.zeros((big + P, big + P, 3))
    step = P - O
    n = (big + P) // step + 1
    for i in range(n):
        for j in range(n):
            y, x = i * step, j * step
            if y >= out.shape[0] or x >= out.shape[1]: continue
            h = min(P, out.shape[0] - y); w = min(P, out.shape[1] - x)
            best = None
            for _ in range(60):
                sy = rng.integers(0, H - P + 1); sx = rng.integers(0, W - P + 1)
                pt = src[sy:sy + h, sx:sx + w]
                e = 0
                if j > 0: e += ((pt[:, :O] - out[y:y + h, x:x + O]) ** 2).sum()
                if i > 0: e += ((pt[:O, :] - out[y:y + O, x:x + w]) ** 2).sum()
                if best is None or e < best[0]: best = (e, pt)
            pt = best[1].copy()
            mask = np.ones((h, w), bool)
            if j > 0:  # corte vertical
                err = ((pt[:, :O] - out[y:y + h, x:x + O]) ** 2).sum(2)
                cut = mincut(err)
                for r in range(h): mask[r, :cut[r]] = False
            if i > 0:
                err = ((pt[:O, :] - out[y:y + O, x:x + w]) ** 2).sum(2).T
                cut = mincut(err)
                for c in range(w): mask[:cut[c], c] &= False
            reg = out[y:y + h, x:x + w]
            reg[mask] = pt[mask]
    t = out[:size, :size]
    # sin costuras: mezcla con su copia desplazada media vuelta, peso 0 en los bordes
    s = np.roll(np.roll(t, size // 2, 0), size // 2, 1)
    u = np.linspace(-1, 1, size)
    wv = np.clip((1 - np.abs(u)) * 3.2, 0, 1)
    w2 = np.minimum.outer(wv, wv)[..., None]
    return t * w2 + s * (1 - w2)

def mincut(err):
    h, w = err.shape
    E = err.copy()
    for r in range(1, h):
        for c in range(w):
            E[r, c] += E[r - 1, max(0, c - 1):min(w, c + 2)].min()
    cut = np.zeros(h, int)
    cut[-1] = E[-1].argmin()
    for r in range(h - 2, -1, -1):
        c = cut[r + 1]; lo = max(0, c - 1)
        cut[r] = lo + E[r, lo:min(w, c + 2)].argmin()
    return cut

for m in BANDA:
    C = load(f'{m}_centro')
    Cs = C.resize((round(304 * K), round(176 * K)), Image.LANCZOS)
    a = np.asarray(Cs).astype(float)
    y0, y1 = [round(v * K) for v in BANDA[m]]
    band = a[y0:y1, :, :3]
    tile = quilt(band, size=320)  # 4×4 casillas: se repite menos
    rel = Image.fromarray(np.clip(tile, 0, 255).astype('uint8'), 'RGB')
    rel.save(f'{OUT}/plat_{m}_relleno.webp', quality=90)
    # rampas: M px de margen arriba para el pasto que sobresale de la línea
    S = round(SUP[m] * K)
    M = S + 4
    top = a[:round(BANDA[m][0] * K) + 8]  # orilla de la pieza (pasto + primeros px de tierra)
    th = top.shape[0]
    for sube in (True, False):
        W = 160; Hh = 160 + M + 80  # 80 px de abajo: la orilla que sigue en la casilla de abajo (pie de la rampa)
        im = np.zeros((Hh, W, 4))
        # relleno bajo la diagonal
        yy, xx = np.mgrid[0:Hh, 0:W]
        surf = (160 - xx) if sube else xx  # y de la superficie (sin margen) en cada columna
        fill = ((yy - M) >= surf) & ((yy - M) < 160)
        tt = tile[:Hh, :160]
        im[fill, :3] = tt[fill]; im[fill, 3] = 255
        # orilla inclinada: cada columna toma la columna de la pieza y la corre hacia arriba
        for x in range(W):
            sx = (x * 2) % top.shape[1]
            col = top[:, sx]
            dy = surf[0, x] + M - S  # la superficie de la pieza (S) cae en la superficie de la rampa
            for k in range(th):
                Y = dy + k
                if 0 <= Y < Hh:
                    al = col[k, 3] / 255
                    if al <= 0: continue
                    im[Y, x, :3] = col[k, :3] * al + im[Y, x, :3] * (1 - al) if im[Y, x, 3] else col[k, :3]
                    im[Y, x, 3] = max(im[Y, x, 3], col[k, 3])
        Image.fromarray(np.clip(im, 0, 255).astype('uint8'), 'RGBA').save(
            f'{OUT}/plat_{m}_rampa_{"sube" if sube else "baja"}.webp', quality=92)
    # rellenos con adorno
    for k in (2, 3):
        try: v = Image.open(f'{ORIG}/plat_{m}_relleno{k}.webp').convert('RGBA')
        except FileNotFoundError: continue
        base = Image.new('RGBA', (160, 160), (0, 0, 0, 0))   # solo el adorno: el relleno va debajo
        yy, xx = np.mgrid[0:160, 0:160]
        d = np.hypot(xx - 80, yy - 80)
        msk = Image.fromarray((np.clip((52 - d) / 14, 0, 1) * 255).astype('uint8'), 'L')
        va = np.asarray(v).copy(); va[..., 3] = np.minimum(va[..., 3], np.asarray(msk)); base = Image.fromarray(va, 'RGBA')
        base.save(f'{OUT}/plat_{m}_relleno{k}.webp', quality=90)
    print(m, 'ok')
