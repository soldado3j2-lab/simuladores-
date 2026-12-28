"""Arma el zip de pedidos de arte de «Ñawpa»: una carpeta por dibujo con PROMPT.txt y sus referencias, más el juego.

    python tools/paquete_arte_nawpa.py CARPETA_DE_LOS_PNG_ORIGINALES SALIDA.zip [captura.png ...]

Las guías salen de los dibujos provisionales del propio juego (dist/nawpa.html), en la misma cuadrícula en que se pide el arte:
así, al volver, cada casilla ya se sabe qué es. Los pedidos se cambian aquí (PEDIDOS), y en ningún otro lado.
"""
import base64, pathlib, shutil, sys, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CHROMIUM = "/opt/pw-browsers/chromium"
MEDIDA = {"H": (1536, 1024), "V": (1024, 1536), "C": (1024, 1024)}
NOMBRE = {"H": "1536x1024 (horizontal)", "V": "1024x1536 (vertical)", "C": "1024x1024 (square)"}

ESTILO = """STYLE: match the attached "estilo" images EXACTLY: soft hand-painted watercolor, warm dark-brown ink outline (#3B2618, never black), gentle paper texture. Colonial Quito, Ecuador, 1600s. Game for kids aged 13: charming, never scary.
LIGHT: neutral daylight on everything. No cast shadows, no glow, no night colors (the game adds the lighting).
No text, no letters, no numbers, no frame."""
FONDO = """BACKGROUND: truly transparent PNG. If that is not possible, use one flat solid magenta (#FF00FF) everywhere behind the drawing. Never a drawn checkerboard, no white halo."""
HOJA = """LAYOUT: one single image, {med}, an invisible grid of {c} columns x {f} rows, one drawing per cell, in this order (left to right, top to bottom). Leave clear empty space between drawings: nothing touches or crosses into another cell. Do not draw grid lines."""
GUIA = """The attached "guia" image shows the order, the position and the rough shape of each drawing. It is only a layout sketch: do NOT copy its flat style, repaint everything in the watercolor style."""

def hoja(med, c, f, intro, lista, guia=GUIA):
    return "\n\n".join([intro, HOJA.format(med=NOMBRE[med], c=c, f=f), "\n".join(f"{i + 1}. {t}" for i, t in enumerate(lista)), guia, ESTILO, FONDO])

def pieza(med, texto):
    return "\n\n".join([f"One single image, {NOMBRE[med]}. {texto}",
        "The attached \"guia\" image is the exact blueprint. Keep the SAME outline, the same position in the frame, the same size and the same place for every door, window, column and cornice, because the pieces are stacked like building blocks. Exact front view, no perspective. Repaint it in the watercolor style with rich hand-painted detail: worn stone, small cracks, a little moss, soft color changes. The openings that are empty in the guide must stay empty (transparent).", ESTILO, FONDO])

def textura(texto):
    return "\n\n".join([f"One single image, {NOMBRE['C']}, completely filled (no transparency). Seamless texture for a 2D game: {texto} Seen exactly from the front, no perspective. The left edge must continue into the right edge and the top edge into the bottom edge, so it can be repeated without a visible seam. Even light, no dark corners, low contrast so the characters in front stand out.", ESTILO])

# carpeta, medida, prompt, guía (código en JS), estilos
P, B = "pj", "medio"
PEDIDOS = [
 ("01_cantuna_poses", "H", hoja("H", 4, 3, "Sprite sheet of ONE character: the same boy of the attached \"estilo_cantuna\" image. Same face, long black braid, dark-red poncho, white clothes, sandals, same proportions in all 12 drawings. Side view facing RIGHT, feet at the same height in every cell.",
   ["standing, relaxed", "running, right leg forward and left leg back", "running, both legs passing under the body", "running, left leg forward and right leg back", "jumping up, one knee raised", "falling, arms open, poncho floating up", "hanging from a rope with both hands above the head (do not draw the rope)", "bouncing, both knees tucked, happy", "raising a small stone hammer behind his shoulder", "striking forward with the same hammer", "sitting dizzy on the floor, swirly eyes", "celebrating, one fist up"],
   'The attached "guia" image shows the 12 poses with simple stick figures. Follow the poses and their order, not the look.'), "cantuna", [P]),
 ("02_diablo_poses", "H", hoja("H", 4, 2, "Sprite sheet of ONE character: the elegant devil of an Ecuadorian colonial legend. Tall and thin, red skin, curved cream horns, pointed black goatee, dark wine-purple coat with gold buttons, long red cape with a gold collar, long tail with a pointed tip. Theatrical, proud and funny, not scary. Same design and same size in all 8 drawings. Facing RIGHT.",
   ["floating, cape open, showing a paper contract in his hand", "raising one hand, about to attack, evil smile", "throwing a fireball forward (draw the arm and hand, NOT the fire)", "charging forward, horns first, body leaning, cape flying back", "diving down feet first, cape up", "stuck: bent over with his horns nailed in the ground, legs up, dizzy", "hurt, surprised face, contract flying away", "furious, stamping his foot, holding a broken contract"]), "diablo", [P, B]),
 ("03_diablillos_y_murcielago", "H", hoja("H", 4, 2, "Sprite sheet of small enemies, side view facing RIGHT. The imps are round like a ball, with tiny feet, big white eyes and a pointed tail; mischievous and funny.",
   ["red imp with bare head and little cream horns, walking, left foot forward", "the same red imp, right foot forward", "the same red imp, squashed and dizzy", "darker imp with an iron helmet covered with long sharp spikes (it must clearly look impossible to step on), walking, left foot forward", "the same helmet imp, right foot forward", "the same helmet imp, dizzy, helmet tilted", "small purple bat with yellow eyes, wings up", "the same bat, wings down"]), "enemigos", [P, B]),
 ("04_toro_y_burro", "H", hoja("H", 3, 2, "Sprite sheet of two animals, side view facing RIGHT. The bull: big, dark brown, long cream horns, angry but funny. The donkey: friendly, grey-brown, long body, flat back covered by a red Andean blanket with yellow and teal stripes (a boy stands on it, so the back must be flat and free).",
   ["bull galloping, legs stretched", "bull galloping, legs gathered", "bull about to charge: head down, scraping the ground with a hoof", "bull sitting, dizzy, swirly eyes", "donkey walking, first step", "donkey walking, opposite step"]), "animales", [P, B]),
 ("05_ayudantes", "H", hoja("H", 3, 2, "Sprite sheet of the hero's helpers. They are small round friendly red imps, clearly different from the enemies: kind smile, yellow worker belt and small straw hat. Side view facing RIGHT.",
   ["helper with bat wings, wings up, empty hands", "the same helper, wings down", "the same helper flying and carrying a stone block over his head", "helper without wings, walking, left foot forward", "helper without wings, walking, right foot forward", "grey stone gargoyle head looking UP with its mouth open like a fountain, front view"]), "ayudantes", [P, B]),
 ("06_objetos", "H", hoja("H", 4, 3, "Set of 12 separate props for a 2D game, exact side or front view.",
   ["old wooden quarry cart with iron wheels, side view", "bronze church bell hanging, front view", "wooden barrel seen from its round end", "round rough boulder", "standing wooden torch WITHOUT flame", "colonial street lamp on a wooden post, unlit", "gold coin with a pre-Columbian Ecuadorian sun face, front view", "checkpoint: small pile of stones with a golden flag on a short pole", "goal: white stone arch with a small golden bell inside", "old wooden pulley wheel with a rope groove, front view", "cream cut stone block with a small red diamond carved in the center", "iron spiked gate, closed, front view"]), "objetos", [B]),
 ("07_bordes_y_plataformas", "H", hoja("H", 1, 4, "Four long horizontal platform pieces for a 2D game, each one as wide as the whole image, exact side view. In each strip the left edge must continue into the right edge without a visible seam. The top of each strip is perfectly flat and straight: the character walks on it.",
   ["stone ledge: worn cream flagstones on top with small tufts of grass, cut stones below", "edge of a colonial clay tile roof: one straight row of red-orange tiles", "wooden scaffold plank with rope tied around it", "row of large cut stone blocks, light cream"]), "bordes", [B]),
 ("08_textura_piedra", "C", textura("wall of large cut grey-beige andesite stone blocks from colonial Quito, in regular rows."), None, [B]),
 ("09_textura_cantera", "C", textura("raw brown volcanic rock of an open quarry, big soft shapes."), None, [B]),
 ("10_textura_pared", "C", textura("old whitewashed adobe wall, warm cream, with soft stains and a few small cracks."), None, [B]),
 ("11_iglesia_puerta", "H", pieza("H", "Lower part of a colonial church facade: white walls, stone portal with columns, big carved wooden door with golden studs."), [3, 21, 0, 12.6], [B]),
 ("12_iglesia_ventana", "C", pieza("C", "Middle part of the same colonial church facade: white walls, stone center with columns and one tall window with wooden bars, stone cornice on top."), [2.3, 21.7, 12.55, 29.4, [[2, 2.96, 12, 15], [21.04, 22, 12, 15]]], [B]),
 ("13_iglesia_fronton", "V", pieza("V", "Top center of the same colonial church facade: rounded stone gable with one round window. The small rectangle with one missing stone MUST stay as an empty hole: it is the key of the story."), [8.5, 15.5, 29.4, 41], [B]),
 ("14_iglesia_torre", "V", pieza("V", "Lower half of the bell tower of the same church: white walls, stone cornices, one window below and two open arches above, each one with a bronze bell."), [1.1, 8.5, 29.4, 44.78, [[7.96, 9, 29, 35.95]]], [B]),
 ("15_iglesia_punta", "V", pieza("V", "Upper half of the bell tower of the same church: white walls, two open arches and a white pointed roof with a small golden cross."), [1.1, 8.5, 44.78, 58], [B]),
 ("16_iglesia_convento", "C", pieza("C", "Side wing of the convent next to the church: white wall, five arches below, small windows above, red clay tile roof."), [-12, 3, 0, 14.2], [B]),
]

JS = r"""
(() => {
  nwExclama = () => {}; dizzyStars = () => {}; nwBrillo = () => {}; lt = 0; frame = 0;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); return [c, g]; };
  const ob = (w, h, e) => Object.assign({x: -w / 2, y: -h, w, h, dir: 1, facing: 1, vx: 0, k: 0, cx: 0, mareo: 0}, e);
  const di = (t, w, h, e, f = 0) => () => { frame = f; NWT[t].draw(ob(w, h, e)); };
  const palito = (torso, bi, bd, pi, pd, y = 0, m) => () => {   // muñeco: ángulos en grados desde abajo; cada pierna y brazo tiene dos partes
    const r = a => a * Math.PI / 180, L = (x, y, a, l) => [x + Math.sin(r(a)) * l, y + Math.cos(r(a)) * l]; ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.save(); ctx.translate(0, y);
    const cad = [0, -30], cue = L(...cad, 180 + torso, 26), cab = L(...cue, 180 + torso, 11); const tr = (c, p, a, l) => { ctx.strokeStyle = c; const q = L(...p, a[0], l), s = L(...q, a[1], l); ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.lineTo(...s); ctx.stroke(); return s; };
    tr('#b9b3ad', cue, bi, 12); tr('#b9b3ad', cad, pi, 15); ctx.strokeStyle = '#8a3b30'; ctx.beginPath(); ctx.moveTo(...cad); ctx.lineTo(...cue); ctx.stroke(); tr('#55504c', cad, pd, 15); const mano = tr('#55504c', cue, bd, 12);
    if (m != null) { ctx.strokeStyle = '#9a6b3a'; const p = L(...mano, m, 17); ctx.beginPath(); ctx.moveTo(...mano); ctx.lineTo(...p); ctx.stroke(); ctx.fillStyle = '#777'; ctx.fillRect(p[0] - 7, p[1] - 5, 14, 10); }
    ctx.fillStyle = '#c99'; ctx.beginPath(); ctx.arc(...cab, 10, 0, 7); ctx.fill(); ctx.restore(); };
  const H = {
    cantuna: [4, 3, 2.75, [palito(0, [8, 8], [-8, -4], [5, 0], [-5, 0]), palito(-12, [-50, 10], [50, 100], [-35, -80], [45, 10]), palito(-10, [-15, 20], [15, 60], [10, -60], [0, 0]), palito(-12, [50, 100], [-50, 10], [45, 10], [-35, -80]), palito(-4, [-40, -20], [150, 170], [-15, -50], [70, 0], -6), palito(4, [-110, -130], [110, 130], [-25, -10], [25, 10], -6), palito(0, [172, 176], [184, 180], [-12, -20], [10, -5], -2), palito(0, [-120, -150], [120, 150], [80, -20], [60, -40], -14), palito(8, [30, 60], [-150, -170], [-20, -10], [25, 5], 0, -140), palito(-16, [-40, 0], [80, 85], [-35, -30], [40, 5], 0, 90), palito(6, [-25, -10], [30, 20], [75, 80], [88, 84], 26), palito(0, [-30, -140], [165, 178], [-12, -4], [14, 4], -4)]],
    diablo: [4, 2, 2.75, [di('diablo', 60, 100, {}), di('diablo', 60, 100, {pose: 'avisa'}), () => { frame = 0; nwBrillo = () => {}; NWT.diablo.draw(ob(60, 100, {pose: 'fuego', avT: 34})); }, () => { ctx.translate(-26, -6); di('diablo', 60, 100, {pose: 'corre'})(); }, di('diablo', 60, 100, {}, 20), () => { ctx.translate(6, -112); ctx.rotate(Math.PI); ctx.scale(-1, 1); di('diablo', 60, 100, {clav: 9})(); }, () => { ctx.rotate(-.2); di('diablo', 60, 100, {clav: 9})(); }, di('diablo', 60, 100, {pose: 'avisa'}, 40)]],
    enemigos: [4, 2, 5.4, [di('diablillo', 32, 26, {}, 6), di('diablillo', 32, 26, {}, 19), di('diablillo', 32, 26, {mareo: 9}), di('cornudo', 32, 32, {}, 6), di('cornudo', 32, 32, {}, 19), di('cornudo', 32, 32, {mareo: 9}), di('murcielago', 34, 34, {}, 4), di('murcielago', 34, 34, {}, 12)]],
    animales: [3, 2, 3.7, [di('toro', 78, 48, {e: 'corre', k: 3}), di('toro', 78, 48, {e: 'corre', k: 8}), di('toro', 78, 48, {e: 'avisa', k: 12}), di('toro', 78, 48, {e: 'mareo'}), di('burro', 80, 40, {moving: true, walkT: 7}), di('burro', 80, 40, {moving: true, walkT: 21})]],
    ayudantes: [3, 2, 5, [di('ladron', 32, 26, {off: 0}, 13), di('ladron', 32, 26, {off: 0}, 4), di('albanil', 32, 26, {}, 13), di('peon', 32, 26, {}, 6), di('peon', 32, 26, {}, 19), () => NWT.gargola.atras(ob(46, 40, {sopla: 0}))]],
    objetos: [4, 3, 3.3, [() => { const q = nwDe; nwDe = undefined; }, di('campana', 58, 44, {son: 0}), di('rueda', 34, 34, {g: 0, barril: 1}), di('rueda', 34, 34, {g: 0}), () => { NWT.deco.atras(ob(40, 40, {k: 'antorcha'})); ctx.fillStyle = '#fff'; ctx.fillRect(-16, -96, 32, 39); }, () => { ctx.scale(.72, .72); NWT.deco.atras(ob(40, 40, {k: 'farol'})); }, () => { ctx.fillStyle = '#e5a93b'; circ(0, -22, 22); ctx.fill(); nwTrazo(); ctx.fillStyle = '#fff3c4'; circ(0, -22, 9); ctx.fill(); nwTrazo(1.6); }, () => { for (const [dx, dy, w] of [[-13, -9, 26], [-9, -17, 18]]) nwSillar(dx, dy, w, 9, '#b8aa95'); nwPalo(0, -56, -16); ctx.fillStyle = '#e5a93b'; ctx.beginPath(); ctx.moveTo(3, -56); ctx.lineTo(30, -48); ctx.lineTo(3, -39); ctx.fill(); nwTrazo(2); }, () => { ctx.scale(.62, .62); const f0 = flag, c = camX; flag = {c: 0, r: -1}; ctx.translate(-T / 2, 0); nwMeta(); flag = f0; }, () => nwRueda(0, -26, 26, 0), () => NWT.ultima.draw(ob(40, 34, {oculta: 1})), () => { for (const k of [-24, -8, 8, 24]) nwPalo(k, -64, 0); nwMadera(-32, -52, 64, 8); nwMadera(-32, -18, 64, 8); }]],
  };
  H.objetos[3][0] = () => { nwRueda(-17, -7, 8, 0); nwRueda(17, -7, 8, 0); ctx.fillStyle = '#a06a37'; ctx.beginPath(); ctx.moveTo(-31, -33); ctx.lineTo(31, -33); ctx.lineTo(24, -9); ctx.lineTo(-24, -9); ctx.closePath(); ctx.fill(); nwTrazo(); ctx.fillStyle = '#5b5562'; ctx.fillRect(-32, -35, 64, 5); };
  window.guiaHoja = (id, W0, H0) => { const [c, g] = lienzo(W0, H0), o = ctx; ctx = g;
    if (id === 'bordes') { const h = H0 / 4; for (let f = 0; f < 4; f++) { g.save(); g.translate(0, f * h + h * .32); const s = W0 / 320; g.scale(s, s);
        if (f === 0) { for (let k = 0; k < 8; k++) nwSillar(k * 40, 13, 40, 20, '#b8aa95'); ctx.fillStyle = '#dccfb9'; ctx.fillRect(0, 0, 320, 13); nwLin(0, 1, 320, 1); nwLin(0, 13, 320, 13); ctx.strokeStyle = '#6f9146'; ctx.lineWidth = 2; for (const k of [30, 120, 215, 280]) for (const d of [-5, 0, 5]) nwLin(k, 0, k + d, -9); }
        if (f === 1) { for (let k = 0; k < 20; k++) { ctx.fillStyle = k % 2 ? '#c4593a' : '#d06c47'; ctx.beginPath(); ctx.moveTo(k * 16, 0); ctx.lineTo(k * 16 + 16, 0); ctx.lineTo(k * 16 + 16, 20); ctx.arc(k * 16 + 8, 20, 8, 0, Math.PI); ctx.closePath(); ctx.fill(); nwTrazo(1.6); } }
        if (f === 2) { nwMadera(0, 0, 320, 16); for (const k of [40, 160, 280]) { ctx.fillStyle = '#d9b77e'; ctx.fillRect(k - 7, -2, 14, 20); nwTrazo(1); ctx.strokeRect(k - 7, -2, 14, 20); } }
        if (f === 3) for (let k = 0; k < 4; k++) nwSillar(k * 80, 0, 80, 28, '#d9c8a8'); g.restore(); } }
    else { const [C, F, s, L] = H[id], w = W0 / C, h = H0 / F; L.forEach((f, i) => { g.save(); g.beginPath(); g.rect((i % C) * w + 6, Math.floor(i / C) * h + 6, w - 12, h - 12); g.clip(); g.translate((i % C + .5) * w, (Math.floor(i / C) + .88) * h); g.scale(s, s); f(); g.restore(); }); }
    ctx = o; return c.toDataURL('image/png'); };
  window.guiaPieza = ([x0, x1, y0, y1, quita], W0, H0) => { const [c, g] = lienzo(W0, H0), cv = nwFachada(), F = NW_FA, w = (x1 - x0) * T, h = (y1 - y0) * T, s = Math.min(W0 * .94 / w, H0 * .94 / h); g.imageSmoothingQuality = 'high'; g.drawImage(cv, (x0 - F.x0) * T, (F.alto - y1) * T, w, h, (W0 - w * s) / 2, (H0 - h * s) / 2, w * s, h * s); g.fillStyle = '#fff'; for (const [a, b, e, f] of quita || []) g.fillRect((W0 - w * s) / 2 + (a - x0) * T * s, (H0 - h * s) / 2 + (y1 - f) * T * s, (b - a) * T * s, (f - e) * T * s); return c.toDataURL('image/png'); };
})()
"""

LEEME = """ÑAWPA · PEDIDO DE DIBUJOS
=========================

Son {n} dibujos. Cada carpeta es UN dibujo y trae todo lo que necesita.

CÓMO SE HACE
1. Abre una carpeta, en orden.
2. En tu generador de imágenes, adjunta TODAS las imágenes de esa carpeta.
3. Pega el texto de PROMPT.txt y envíalo.
4. Guarda el resultado en la misma carpeta, con el nombre RESULTADO.png
5. Cuando tengas varias carpetas, comprímelas y mándamelas. No hace falta esperar a tenerlas todas.

No recortes ni cambies el tamaño: eso lo hago yo.

ORDEN
{lista}

Con 01, 02 y 03 el juego ya cambia mucho. De la 11 a la 16 es la iglesia: haz todas en la misma conversación, para que combinen.

SI ALGO SALE MAL
- Dibujos pegados entre sí: pide «more empty space between the drawings, same order».
- La iglesia cambió de forma: pide «keep exactly the outline and position of the guide».
- Un personaje cambia de cara entre poses: pide «same character in every cell, like the reference».
- Fondo de cuadritos dibujado: pide «flat solid magenta background #FF00FF».

QUÉ MÁS HAY AQUÍ
- nawpa.html: el juego de hoy. Se abre con doble clic.
- como_se_ve_hoy/: capturas del juego con los dibujos provisionales.
"""
TITULO = {"01": "Cantuña, 12 poses", "02": "El diablo, 8 poses", "03": "Diablillos, cornudo y murciélago", "04": "Toro y burro", "05": "Ayudantes y gárgola", "06": "Objetos", "07": "Bordes y plataformas (lo que se pisa)", "08": "Textura de piedra", "09": "Textura de la cantera", "10": "Textura de pared blanca", "11": "Iglesia: puerta", "12": "Iglesia: ventana", "13": "Iglesia: frontón con la piedra que falta", "14": "Iglesia: torre", "15": "Iglesia: punta de la torre", "16": "Iglesia: convento"}


def main(originales, salida, capturas):
    originales, salida = pathlib.Path(originales), pathlib.Path(salida)
    with tempfile.TemporaryDirectory() as tmp:
        base = pathlib.Path(tmp) / "nawpa_pedido_de_dibujos"
        base.mkdir()
        estilos = {"pj": ("estilo_cantuna.png", Image.open(originales / "ley_pj_cantuna_idle.png")), "medio": ("estilo_ciudad.png", Image.open(originales / "ley_cantuna_plaza_3_medio.png"))}
        for k, (n, im) in estilos.items():
            im = im.convert("RGBA")
            im = im.crop(im.getbbox())
            blanco = Image.new("RGBA", im.size, "white"); blanco.alpha_composite(im); im = blanco.convert("RGB")
            im.thumbnail((1536, 1536)); estilos[k] = (n, im)
        with sync_playwright() as pw:
            nav = pw.chromium.launch(executable_path=CHROMIUM if pathlib.Path(CHROMIUM).exists() else None)
            g = nav.new_page()
            g.goto((RAIZ / "dist" / "nawpa.html").as_uri() + "?gl=0"); g.wait_for_timeout(800)
            g.evaluate("requestAnimationFrame = () => 0"); g.evaluate("nwAbre(0)"); g.evaluate(JS)
            for nombre, med, prompt, guia, refs in PEDIDOS:
                c = base / nombre; c.mkdir()
                (c / "PROMPT.txt").write_text(prompt + "\n", encoding="utf-8-sig", newline="\r\n")
                for r in refs:
                    estilos[r][1].save(c / estilos[r][0])
                if guia:
                    url = g.evaluate("a => " + ("guiaHoja" if isinstance(guia, str) else "guiaPieza") + "(...a)", [guia, *MEDIDA[med]])
                    (c / "guia.png").write_bytes(base64.b64decode(url.split(",")[1]))
            nav.close()
        (base / "LEEME.txt").write_text(LEEME.format(n=len(PEDIDOS), lista="\n".join(f"  {p[0][:2]}  {TITULO[p[0][:2]]}" for p in PEDIDOS)), encoding="utf-8-sig", newline="\r\n")
        shutil.copy(RAIZ / "dist" / "nawpa.html", base)
        (base / "como_se_ve_hoy").mkdir()
        for f in capturas:
            shutil.copy(f, base / "como_se_ve_hoy")
        shutil.make_archive(str(salida.with_suffix("")), "zip", tmp, base.name)
    print(salida, salida.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
