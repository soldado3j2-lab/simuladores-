"""
Prueba automática de las misiones de «Aprende a programar».

Primero corre build.py y prueba el archivo que se entrega
(dist/aprende-a-programar.html). Con --src prueba src/index.html, que carga
los archivos de src/js/ por separado.

El archivo que se entrega NO trae las soluciones (build.py las quita): la prueba
revisa que no quede ninguna y las toma de src/ para jugar cada misión.

Para cada misión que se resuelve sin teclado, carga la solución de ejemplo
(level.sol) y simula el juego a máxima velocidad (sin dibujar) hasta que
la misión se gana o se acaba el tiempo. Las misiones que necesitan teclado
se marcan como «manual» y hay que probarlas jugando, salvo que traigan una
grabación de teclas (level.demo): entonces se reproduce la grabación. Si la
misión trae level.cheat (una solución sin la habilidad nueva), con la misma
grabación NO debe ganar.

Además, en Code Island se quita de la solución el concepto de la isla
(PROG_CONCEPTO: «si», bucles, variables…; los bloques con cuerpo se
reemplazan por su contenido) y se vuelve a jugar: si igual gana, el nivel no
obliga a usar el concepto. En las islas de NECESITA es un error; en las
demás solo se informa («aviso»).

Uso:
    pip install playwright && python -m playwright install chromium
    python tests/probar_soluciones.py            # todas
    python tests/probar_soluciones.py futbol     # solo un juego (robo, mina, huerto, brawl, futbol, ciudad, cocina, apr)
    python tests/probar_soluciones.py robo --sin-construir   # no corre build.py (para probar varios juegos a la vez)
    python tests/probar_soluciones.py --src      # prueba la versión dividida (src/index.html)

Variables opcionales:
    CHROME_PATH=/ruta/a/chrome   usa ese navegador en vez del de Playwright
"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
USAR_SRC = "--src" in sys.argv
SOLO = ARGS[0] if ARGS else None
if USAR_SRC:
    HTML = RAIZ / "src" / "index.html"
else:
    sys.path.insert(0, str(RAIZ))
    import build
    if "--sin-construir" not in sys.argv:
        build.main()
    HTML = build.SALIDA

# islas cuyos niveles ya están diseñados para OBLIGAR a usar su concepto
NECESITA = ["fabrica", "neon", "cielo", "cueva", "hielo", "desierto",
            "k_mapa", "k_grande", "k_despensa", "k_caja", "k_pico", "k_punto", "k_propio"]

# solución y grabaciones de cada misión, leídas de src/
SACA = r"""()=>{ const o = {}; for (const g in GAMES) { const G = GAMES[g]; [...G.levels, G.free].forEach((l, i) => { if (!l) return;
  const d = {}; for (const k of ['sol', 'cheat', 'demo', 'demoHold']) if (l[k]) d[k] = l[k]; o[g + '/' + i] = [l.id, d]; }); } return JSON.stringify(o); }"""
# misiones del archivo del estudiante que todavía traen algo de eso
QUEDAN = r"""()=>Object.values(GAMES).flatMap(G => [...G.levels, G.free]).filter(l => l && ['sol', 'cheat', 'demo', 'demoHold'].some(k => k in l)).map(l => l.id)"""
METE = r"""(txt)=>{ const o = JSON.parse(txt), mal = []; let n = 0; for (const g in GAMES) { const G = GAMES[g]; [...G.levels, G.free].forEach((l, i) => { if (!l) return;
  const x = o[g + '/' + i]; if (!x || x[0] !== l.id) { mal.push(g + '/' + l.id); return; } Object.assign(l, x[1]); n++; }); } return {n, mal}; }"""

JS = r"""
(args)=>{
  const [game, idx, maxFrames, necesita] = args;
  GAME = game;
  if (typeof EST !== 'undefined') EST.auto = true;   // las estaciones de los niveles largos no pausan
  const L = GAMES[GAME].levels;
  const lv = idx < 0 ? GAMES[GAME].free : L[idx];
  const upd = GAME === 'huerto' ? hbUpdate : GAME === 'brawl' ? brUpdate : GAME === 'futbol' ? fuUpdate : GAME === 'ciudad' ? ctUpdate : GAME === 'mina' ? mnUpdate : GAME === 'cocina' ? coUpdate : GAME === 'apr' ? apUpdate : update;
  // carga una solución (lista de pilas por jugador) y arranca la misión
  const cargar = (sol) => {
    const R = robotOf(); R[0] = []; R[1] = []; R[2] = [];
    store.code[lv.id] = [[], [], []];
    if (lv.vars) for (const v of lv.vars) if (!store.vars.includes(v)) store.vars.push(v);
    sol.forEach((pl, pi) => pl.forEach((s, k) => {
      const st = {id: uid(), x: 20, y: 20 + k * 120, blocks: s.map(buildSpec)};
      ((usesRobot(lv) && lv.zone !== 'nivel') ? R[pi] : store.code[lv.id][pi]).push(st);
    }));
    openLevel(lv, idx); closeModal(); startGame();
  };
  // estrella de programador ⭐ (40-estrella.js): ¿la solución usó el concepto de su isla?
  // en el Nivel 1, el Nivel 2 y el Desafío la solución de ejemplo DEBE ganarla (enseña el concepto); en los demás solo se informa
  const estrella = () => !(typeof progConcepto === 'function' && progConcepto(lv)) ? '' : progUsado(lv) ? ' · ⭐' : (lv.long || lv.desafio) ? ' · ERROR: la solución no gana la ⭐' : ' · sin ⭐';
  // reproduce una grabación de teclas: [['ArrowRight+ArrowUp', cuadros], ...]
  const jugarDemo = (sol, demo) => {
    cargar(sol);
    let cur = new Set();
    for (const [ks, n] of demo) {
      const want = new Set(ks ? ks.split('+') : []);
      for (const k of [...cur]) if (!want.has(k)) releaseKey(k);
      for (const k of want) pressKey(k);
      cur = want;
      for (let f = 0; f < n && !won; f++) { frame++; upd(); }
      if (won) break;
    }
    for (const k of cur) releaseKey(k);
    for (let f = 0; f < 120 && !won; f++) { frame++; upd(); }
    const w = won; playing = false; return w;
  };
  // la solución sin el concepto de la isla: los bloques con cuerpo se cambian por su contenido
  // (variante 1: el cuerpo del «si»; variante 2: el del «si no»), los demás se quitan
  const quitar = (spec, tipos, v) => {
    if (!Array.isArray(spec)) return [spec];
    const [t, a, body, cond, body2, ab] = spec;
    const lista = xs => xs ? xs.flatMap(x => quitar(x, tipos, v)) : xs;
    if (tipos.includes(t)) return (body || body2) ? lista((v === 2 && body2) ? body2 : (body || [])) : [];
    const c = cond ? quitar(cond, tipos, v)[0] || null : cond;
    let ab2 = ab; if (ab) { ab2 = {}; for (const k in ab) { const r = quitar(ab[k], tipos, v)[0]; if (r) ab2[k] = r; } }
    return [[t, a, lista(body), c, lista(body2), ab2]];
  };
  const sinConcepto = (v) => {
    const c = GAME === 'apr' ? (lv.free ? null : {tipos: lv.pide || []}) : typeof progConcepto === 'function' && progConcepto(lv);
    if (!c || !c.tipos || lv.boss) return null;
    const sol = lv.sol.map(pl => pl.map(s => s.flatMap(b => quitar(b, c.tipos, v))).filter(s => s.length));
    return JSON.stringify(sol) === JSON.stringify(lv.sol) ? null : sol;
  };
  const ganaSinConcepto = () => {
    for (const v of [1, 2]) {
      const sol = sinConcepto(v); if (!sol) continue;
      // con azar (p. ej. la caja roja o azul de fs3) un programa sin el concepto puede ganar por suerte:
      // solo cuenta como «gana» si gana las 6 veces seguidas
      let w = true;
      for (let vez = 0; vez < 6 && w; vez++) {
        if (lv.demo) w = jugarDemo(sol, lv.demo);
        else { cargar(sol); for (let f = 0; f < maxFrames && !won; f++) { frame++; upd(); } w = won; playing = false; }
      }
      if (w) return true;
    }
    return false;
  };
  const conceptoInfo = () => {
    if (!sinConcepto(1) && !sinConcepto(2)) return '';
    return ganaSinConcepto() ? ((necesita.includes(lv.world) || GAME === 'apr') && !lv.free ? ' · ERROR: gana sin el concepto' : ' · aviso: gana sin el concepto') : ' · sin concepto: no gana ✓';
  };
  if (lv.demo && (!lv.boss || GAME === 'cocina')) {
    let res = jugarDemo(lv.sol, lv.demo) ? 'GANA (demo)' : 'NO gana (demo)';
    res += estrella();
    const segundos = Math.round(lt / 60);
    if (lv.cheat) res += jugarDemo(lv.cheat, lv.demo) ? ' · ERROR: gana sin la habilidad' : ' · sin habilidad: no gana ✓';
    if (lv.demoHold) res += jugarDemo(lv.sol, lv.demoHold) ? ' · ERROR: mantener la tecla también gana' : ' · mantener no sirve ✓';
    res += conceptoInfo();
    return {id: lv.id, res, segundos};
  }
  const tops = lv.sol.flat().map(s => s[0] && s[0][0]);
  const usaTeclado = tops.includes('tecla') || JSON.stringify(lv.sol).includes('"stecla"');
  if (usaTeclado || (lv.boss && GAME !== 'cocina')) return {id: lv.id, res: lv.boss ? 'jefe (lo prueba probar_jefes.py)' : 'manual'};
  if (lv.free && (!lv.goal2 || GAME === 'cocina')) return {id: lv.id, res: 'modo libre sin meta'};
  cargar(lv.sol);
  for (let f = 0; f < maxFrames; f++) { frame++; upd(); if (won) break; }
  let ok = won && document.getElementById('modal').classList.contains('hidden') ? 'GANA' : (won ? 'termina (revisar: puede ser derrota)' : 'NO gana');
  if (won) ok += estrella();
  playing = false;
  const segundos = Math.round(lt / 60);
  if (won) ok += conceptoInfo();
  return {id: lv.id, res: ok, segundos};
}
"""

def main():
    exe = os.environ.get("CHROME_PATH")
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        page = browser.new_page(viewport={"width": 1400, "height": 860})
        errores = []
        page.on("pageerror", lambda e: errores.append(str(e)))
        print("Probando", HTML.relative_to(RAIZ))
        page.goto(HTML.as_uri())
        page.wait_for_timeout(500)
        malos = 0
        if not USAR_SRC:
            quedan = page.evaluate(QUEDAN)
            page.evaluate("()=>{ level = GAMES.robo.levels[0]; $('btnHint').onclick(); }")
            boton = page.evaluate("$('modalCard').innerText.includes('Ver soluci')")
            page.evaluate("closeModal()")
            otra = browser.new_page()
            otra.goto((RAIZ / "src" / "index.html").as_uri())
            otra.wait_for_timeout(500)
            r = page.evaluate(METE, otra.evaluate(SACA))
            otra.close()
            bien = not quedan and not boton and not r["mal"]
            malos += not bien
            print(f"  {'OK   ' if bien else 'FALLA'} el archivo del estudiante no trae soluciones ({r['n']} misiones)", *([quedan[:5], boton, r["mal"][:5]] if not bien else []))
        juegos = page.evaluate("[...GAME_ORDER, ...(GAMES.apr ? ['apr'] : [])]")   # apr: taller de Aprende (oculto en la portada)
        if SOLO and SOLO not in juegos and page.evaluate(f"!!GAMES['{SOLO}']"):
            juegos.append(SOLO)   # un juego pausado (no sale en la portada) se prueba si se pide por nombre
        for g in juegos:
            if SOLO and g != SOLO:
                continue
            n = page.evaluate(f"GAMES['{g}'].levels.length")
            print(f"\n== {g} ==")
            for i in list(range(n)) + [-1]:
                # hay azar (clima, IA rival): se dan hasta 3 intentos
                for intento in range(3):
                    r = page.evaluate(JS, [g, i, 60 * 300, NECESITA])
                    if (r["res"].startswith("GANA") or r["res"] in ("manual", "jefe (lo prueba probar_jefes.py)", "modo libre sin meta")) and "ERROR" not in r["res"]:
                        break
                if intento:
                    r["res"] += f"  [intento {intento+1}]"
                print(f"  {r['id']:8} {r['res']}" + (f"  ({r.get('segundos')} s de juego)" if 'segundos' in r else ""))
                if r["res"].startswith("NO") or r["res"].startswith("termina") or "ERROR" in r["res"]:
                    malos += 1
        browser.close()
        if errores:
            print("\nErrores de JavaScript:", *errores, sep="\n  ")
        print(f"\nMisiones automáticas que fallan: {malos}")
        sys.exit(1 if (malos or errores) else 0)

if __name__ == "__main__":
    main()
