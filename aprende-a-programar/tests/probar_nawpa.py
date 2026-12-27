"""Ñawpa, nivel de prueba: un jugador automático lo recorre con el teclado.

    python tests/probar_nawpa.py [carpeta_para_capturas]

- con la solución gana; con los programas de fábrica, o con uno solo de los dos arreglado, no puede ganar
- controles: salto corto y largo, salto al salir del borde, salto recordado
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FOTOS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None

BOT = r"""
const sol = [[], [], [[['inicio'],['siempre',{},[['n_irx',{n:11}],['esperar',{n:1}],['n_irx',{n:22}],['esperar',{n:1}]]]]], [[['inicio'],['n_volar',{x:33,y:3}]]]];
const pon = spec => { store.code[level.id] = spec.map(p => p.map(st => ({id: uid(), x: 20, y: 20, blocks: st.map(buildSpec)}))); };
finishLevel = () => {};   // sin ventana de victoria
const tecla = (k, on) => on ? pressKey(k) : releaseKey(k);
// el jugador automático decide las teclas según dónde está (como lo haría una persona)
function piensa(E) {
  const p = players[0], x = (p.x + p.w / 2) / 40, pie = (p.y + p.h) / 40, b = npcs.find(n => n.nw === 'burro'), d = npcs.find(n => n.nw === 'diablillo'), P = NW.polea;
  let der = 0, izq = 0, salta = p.vy < 0 && !p.onGround;
  const va = m => { if (x < m - .12) der = 1; else if (x > m + .12) izq = 1; };
  const e = enemies.find(e => e.alive && !(e.frozen > 0) && Math.abs(e.y + e.h - p.y - p.h) < 30 && e.x > p.x && e.x - p.x < 95);
  if (pie > 9.5 && x < 24.2) {                                   // zanja: espera al burro y va encima
    const enB = p.onPlat && p.onPlat.nw === 'burro';
    if (enB) { const bx = (b.x + 40) / 40; if (b.facing > 0 && bx > 21.7) der = 1; else va(bx); if (bx > 21.7) der = 1; }
    else if (x < 9.4) der = 1;
    else if (x < 10.2 && p.onGround) { if (b.x < 11 * 40) der = 1; }
    else der = 1;
  } else if (pie > 9.5 && x < 36) {                              // muro: rebota en el diablillo si está a mano
    const dx = (d.x + 22) / 40, alto = (640 - d.y) / 40;
    if (dx < 35.8 && dx > 30 && alto < 3.2) { if (p.onGround) { va(dx - 1.6); if (Math.abs(x - dx + 1.6) < .3) salta = 1; } else if (p.rebT > 0 && lt - p.rebT < 70) der = 1; else va(dx); }
    else { der = 1; if (p.onGround && x > 34.5) salta = 1; }
  } else if (x < 45) { der = 1; if (x > 44.7 && p.onGround) { salta = 1; } }
  else {                                                         // polea
    if (p.onPlat === P.a) { if (P.d > .97 || E.ya) { E.ya = 1; der = 1; if (x > 49.6) salta = 1; } else va(48.6); }
    else if (p.onPlat === P.b) { der = 1; if (x > 53.4) salta = 1; }
    else if (!E.ya) { va(48.5); } else der = 1;
  }
  if (e && p.onGround) salta = 1;
  tecla('ArrowRight', der); tecla('ArrowLeft', izq);
  if (salta && p.onGround) releaseKey('Space');
  return salta;
}
function corre(spec, max, foto) {
  pon(spec); store.sound = false; startGame(); const E = {}, hitos = []; let salta = 0, xm = 0;
  for (let f = 0; f < max && !won; f++) {
    const s = piensa(E); if (s && !keysDown.has('Space')) pressKey('Space'); else if (!s) releaseKey('Space');
    frame++; update(); xm = Math.max(xm, players[0].x / 40);
    if (foto && xm > foto) break;
  }
  return {gano: won, x: Math.round(xm * 10) / 10, seg: Math.round(lt / 60), caidas: 0, estrellas: stars.filter(s => s.got).length};
}
"""

with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path="/opt/pw-browsers/chromium" if pathlib.Path("/opt/pw-browsers/chromium").exists() else None)
    pag = nav.new_page(viewport={"width": 1366, "height": 768})
    errores = []
    pag.on("pageerror", lambda e: errores.append(str(e)))
    pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    pag.goto((RAIZ / "dist" / "nawpa.html").as_uri())
    pag.wait_for_timeout(900)
    if FOTOS:
        pag.screenshot(path=str(FOTOS / "pantalla.png"))
    pag.add_script_tag(content=BOT)
    r = pag.evaluate(r"""() => {
      const F = level.fabrica, R = {};
      R.solucion = corre(sol, 5400);
      R.fabrica = corre(F, 3600);
      R.soloBurro = corre([[], [], sol[2], F[3]], 3600);
      R.soloDiablillo = corre([[], [], F[2], sol[3]], 3600);
      R.vacio = corre([[], [], [], []], 2400);
      // jugador atropellado: corre y salta a cada rato, con distintos ritmos y retrocesos (busca trampas)
      R.trampa = [];
      for (const [nom, prog] of [['fabrica', F], ['soloBurro', [[], [], sol[2], F[3]]], ['soloDiablillo', [[], [], F[2], sol[3]]], ['muro', [[], [], sol[2], F[3]]]]) {
        let xm = 0, gano = false;
        for (let s = 1; s <= 16; s++) {
          let z = s * 7919; const az = () => (z = (z * 16807) % 2147483647) / 2147483647;
          pon(prog); startGame(); keysDown.clear(); let hasta = 0, dir = 1, sal = 0; if (nom === 'muro') { const p = players[0]; p.x = p.sx = 26 * 40; p.punto = 0; }   // empieza ya frente al muro
           
          for (let f = 0; f < 2400 && !won; f++) {
            if (f >= hasta) { dir = az() < .78 ? 1 : az() < .5 ? -1 : 0; hasta = f + 10 + az() * 70; }
            if (sal-- <= 0) { releaseKey('Space'); if (players[0].onGround ? az() < .12 : az() < .03) { pressKey('Space'); sal = 4 + az() * 40; } } else if (players[0].rebT === lt - 1) pressKey('Space');
            tecla('ArrowRight', dir > 0); tecla('ArrowLeft', dir < 0); update(); xm = Math.max(xm, players[0].x / 40);
          }
          gano = gano || won;
        }
        R.trampa.push([nom, Math.round(xm * 10) / 10, gano]);
      }
      // controles
      const alto = f => { pon([[], [], [], []]); startGame(); keysDown.clear(); for (let i = 0; i < 20; i++) update(); const p = players[0], y0 = p.y; let m = y0; pressKey('Space'); for (let i = 0; i < 60; i++) { if (i === f) releaseKey('Space'); update(); m = Math.min(m, p.y); } releaseKey('Space'); return Math.round(y0 - m); };
      R.corto = alto(3); R.largo = alto(60);
      const borde = espera => { pon([[], [], [], []]); startGame(); keysDown.clear(); const p = players[0]; p.x = 8 * 40; p.y = 13 * 40 - p.h - .01; for (let i = 0; i < 5; i++) update(); pressKey('ArrowRight'); let g = 0; while (p.onGround && g++ < 90) update(); for (let i = 0; i < espera; i++) update(); pressKey('Space'); update(); update(); const ok = p.vy < -5; keysDown.clear(); return ok; };
      R.borde = [borde(3), borde(14)];
      const antes = n => { pon([[], [], [], []]); startGame(); keysDown.clear(); const p = players[0]; for (let i = 0; i < 10; i++) update(); p.y -= 60; p.vy = 0; p.onGround = false; p.coy = 0; let falta = 0; const y = p.y; while (!p.onGround) { update(); falta++; } const total = falta; p.y = y; p.vy = 0; p.onGround = false; p.coy = 0; for (let i = 0; i < total - n; i++) update(); pressKey('Space'); for (let i = 0; i < n + 3; i++) update(); const ok = p.vy < -5; keysDown.clear(); return ok; };
      R.recuerda = [antes(4), antes(12)];
      stopGame(); return R; }""")
    for k, v in r.items():
        print(k, v)
    mal = []
    def pide(ok, texto):
        print("OK   " if ok else "FALLO", texto)
        if not ok:
            mal.append(texto)
    pide(r["solucion"]["gano"], "con la solución se gana")
    for k in ("fabrica", "soloBurro", "soloDiablillo", "vacio"):
        pide(not r[k]["gano"], f"«{k}» no gana")
    limite = {"fabrica": 24, "soloBurro": 36, "soloDiablillo": 24, "muro": 36}
    for nom, x, gano in r["trampa"]:
        pide(not gano and x < limite[nom], f"corriendo y saltando a lo loco con «{nom}» no se pasa de x {limite[nom]} (llegó a {x})")
    pide(r["soloBurro"]["x"] > 30, "con el burro programado se cruza la zanja")
    pide(r["corto"] < 75 < 120 < r["largo"], "salto corto y salto largo")
    pide(r["borde"] == [True, False], "salta un instante después del borde, pero no mucho después")
    pide(r["recuerda"] == [True, False], "recuerda el salto apretado un poco antes de caer")
    if FOTOS:
        for i, x in enumerate((4, 16, 29, 33.5, 38, 49, 53, 60)):
            pag.evaluate("x => { window.upd0 = window.upd0 || update; update = upd0; corre(sol, 5400, x); update = () => {}; }", x)
            pag.wait_for_timeout(120)
            pag.locator("#game").screenshot(path=str(FOTOS / f"juego{i}.png"))
            pag.evaluate("update = upd0; stopGame()")
    pide(not errores, "sin errores en la consola " + "; ".join(errores[:3]))
    nav.close()
print(f"\n{len(mal)} fallos")
sys.exit(bool(mal))
