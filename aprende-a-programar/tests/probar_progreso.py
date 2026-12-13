"""
Pruebas de reglas del juego que no son «ganar una misión»:
progreso guardado de los alumnos, física de las habilidades nuevas, jefes y paleta del modo libre.

Uso:
    python tests/probar_progreso.py          # prueba src/index.html (los archivos separados)

Variables opcionales:
    CHROME_PATH=/ruta/a/chrome   usa ese navegador en vez del de Playwright
"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
HTML = RAIZ / "src" / "index.html"

# Cada prueba es JS que devuelve [ok, detalle]. Se corre en una página recién cargada.
PRUEBAS = {}

# Ayuda disponible en cada prueba: cargar(id, juego='robo', cual='sol') abre la misión con su solución
# y arranca el juego (sin dibujar). Devuelve la misión.
AYUDA = r"""
const cargar = (id, juego = 'robo', cual = 'sol') => {
  GAME = juego; const L = GL(); const i = L.findIndex(l => l.id === id); const lv = i < 0 ? GAMES[GAME].free : L[i];
  const R = robotOf(); R[0] = []; R[1] = []; store.code[lv.id] = [[], []];
  lv[cual].forEach((pl, pi) => pl.forEach((s, k) => {
    const st = {id: uid(), x: 20, y: 20 + k * 120, blocks: s.map(buildSpec)};
    ((usesRobot(lv) && lv.zone !== 'nivel') ? R[pi] : store.code[lv.id][pi]).push(st);
  }));
  openLevel(lv, i); closeModal(); startGame(); return lv;
};
"""

def prueba(nombre):
    def reg(js):
        PRUEBAS[nombre] = js
        return js
    return reg

# Punto 1 de «En qué fijarse»: un alumno con progreso viejo no pierde misiones.
prueba("progreso viejo: m10 abierta y completada en el juego 1")(r"""
() => {
  store.done = {c1:true, m9:true, c3:true, b2:true, h1:true, m10:true}; store.teacher = false;
  GAME = 'robo'; renderMap();
  const i = GL().findIndex(l => l.id === 'm10');
  const card = document.querySelectorAll('#levelGrid .lcard')[i];
  return [i >= 0 && !card.classList.contains('locked') && card.classList.contains('done'), card ? card.className : 'sin tarjeta'];
}
""")
prueba("una misión completada siempre está abierta, aunque la anterior no lo esté")(r"""
() => {
  store.done = {m10:true}; store.teacher = false;
  GAME = 'robo'; renderMap();
  const i = GL().findIndex(l => l.id === 'm10');
  const card = document.querySelectorAll('#levelGrid .lcard')[i];
  return [!card.classList.contains('locked'), card.className];
}
""")
prueba("progreso viejo: m9 y c3 completadas en el juego 2")(r"""
() => {
  store.done = {c1:true, m9:true, c3:true, b2:true, h1:true, m10:true}; store.teacher = false;
  if (!GAMES.robo2) return [false, 'no existe GAMES.robo2'];
  GAME = 'robo2'; renderMap();
  const cards = [...document.querySelectorAll('#levelGrid .lcard')];
  const ids = GL().map(l => l.id);
  const ok = ['m9','c3'].every(id => cards[ids.indexOf(id)] && cards[ids.indexOf(id)].classList.contains('done'));
  const mapa1 = GAMES.robo.levels.some(l => ['m9','c3','m11','f3'].includes(l.id));
  return [ok && !mapa1 && ids.join() === 'm9,c3,m11,f3', 'juego2=' + ids.join() + ' juego1 tiene automáticas=' + mapa1];
}
""")
prueba("juego 2: su propio «Mi robot» y tarjeta «Juego 2» después del juego 1")(r"""
() => {
  if (!GAMES.robo2) return [false, 'no existe GAMES.robo2'];
  GAME = 'robo2'; const r2 = robotOf(); GAME = 'robo'; const r1 = robotOf();
  renderCourses();
  const cards = [...document.querySelectorAll('#courses .course')].map(c => c.textContent);
  const i1 = cards.findIndex(t => t.includes('Robo Misiones') && !t.includes('Juego 2'));
  const i2 = cards.findIndex(t => t.includes('Juego 2'));
  return [r1 !== r2 && r2 === store.robot2 && i1 >= 0 && i2 === i1 + 1, `i1=${i1} i2=${i2}`];
}
""")
prueba("techo bajo: al soltar ↓ dentro del túnel sigue agachado y no atraviesa el techo")(r"""
() => {
  GAME = 'robo'; const i = GL().findIndex(l => l.id === 'c2'); if (i < 0) return [false, 'no existe c2'];
  openLevel(GL()[i], i); closeModal(); startGame();
  const p = players[0], c = grid[9].indexOf('n');
  p.x = c * T + 8; p.h = 20; p.y = 10 * T - 20 - 0.01; p.crouch = true; p.onGround = true;
  for (let f = 0; f < 30; f++) update();       // nadie presiona ↓: crouchReq es falso
  const techo = 9 * T + 16;
  const ok = p.crouch && p.h === 20 && p.y >= techo && p.onGround;
  playing = false;
  return [ok, `crouch=${p.crouch} h=${p.h} y=${p.y.toFixed(1)} techo=${techo}`];
}
""")
prueba("linterna: al presionar L se ve más lejos (píxel 100 px delante del robot más claro)")(r"""
() => {
  if (!GL().concat(LEVELS).some(l => l.id === 'c4')) return [false, 'no existe c4'];
  cargar('c4'); const p = players[0];
  const luz = () => { ctx = gctx; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); drawWorld();
    const d = gctx.getImageData(Math.round((p.x + p.w / 2 + 100 - camX) * DPR), Math.round((p.y + p.h / 2) * DPR), 1, 1).data;
    return d[0] + d[1] + d[2]; };
  const antes = luz();
  pressKey('KeyL'); update(); update(); releaseKey('KeyL'); update();
  const despues = luz(); playing = false;
  return [p.lamp === true && despues > antes + 40, `antes=${antes} después=${despues} lamp=${p.lamp}`];
}
""")
prueba("escudo: aguanta el láser encendido (f2)")(r"""
() => {
  if (!LEVELS.some(l => l.id === 'f2')) return [false, 'no existe f2'];
  cargar('f2'); const p = players[0]; p.inv = 0;
  const L = lasers[0]; p.x = L.x - 13; p.y = L.y1 - p.h - 0.01; p.onGround = true;
  pressKey('KeyE'); for (let f = 0; f < 10; f++) update(); releaseKey('KeyE');
  const ok = Math.abs(p.x - (L.x - 13)) < 20 && p.x !== p.sx; playing = false;
  return [ok, `x=${p.x.toFixed(1)} sx=${p.sx} láser=${L.x}`];
}
""")
prueba("escudo: NO protege de la lava (vuelve al inicio)")(r"""
() => {
  if (!LEVELS.some(l => l.id === 'f4')) return [false, 'no existe f4'];
  cargar('f4'); const p = players[0]; p.inv = 0;
  let c = 0; while (grid[10][c] !== 'L') c++;
  p.x = c * T + 6; p.y = 9 * T; pressKey('KeyE');
  for (let f = 0; f < 15 && p.x !== p.sx; f++) update();
  releaseKey('KeyE'); playing = false;
  return [p.x === p.sx, `x=${p.x} sx=${p.sx}`];
}
""")
prueba("modo libre: tiene las 5 habilidades y ningún bloque de otros juegos")(r"""
() => {
  const nuevas = ['agachar', 'linterna', 'dsalto', 'escudo', 'planear'];
  const faltan = nuevas.filter(b => !FREE.blocks.includes(b));
  const ajenos = FREE.blocks.filter(b => /^(h_|b_|fu_|ct_)/.test(b));
  return [!faltan.length && !ajenos.length && FREE.players === 2, `faltan=${faltan} ajenos=${ajenos.length}`];
}
""")

def main():
    exe = os.environ.get("CHROME_PATH")
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        page = browser.new_page(viewport={"width": 1400, "height": 860})
        errores = []
        page.on("pageerror", lambda e: errores.append(str(e)))
        print("Probando", HTML.relative_to(RAIZ))
        malos = 0
        for nombre, js in PRUEBAS.items():
            page.goto(HTML.as_uri())
            page.evaluate("localStorage.clear()")
            page.goto(HTML.as_uri())
            page.wait_for_timeout(200)
            try:
                ok, det = page.evaluate("() => {" + AYUDA + "return (" + js.strip() + ")(); }")
            except Exception as e:
                ok, det = False, str(e).splitlines()[0]
            print(f"  {'✓' if ok else '✗'} {nombre}" + ("" if ok else f"   ({det})"))
            malos += 0 if ok else 1
        browser.close()
        if errores:
            print("\nErrores de JavaScript:", *errores, sep="\n  ")
        print(f"\nPruebas de progreso que fallan: {malos}")
        sys.exit(1 if (malos or errores) else 0)

if __name__ == "__main__":
    main()
