"""Ñawpa: un jugador automático busca cómo pasar cada tramo con el teclado.

    python tests/probar_nawpa.py                 # todo, en paralelo
    python tests/probar_nawpa.py lc1 lc3         # solo esos niveles
    python tests/probar_nawpa.py pantalla      # solo la pantalla, con teclado y ratón

Cada nivel se parte en tramos (de un punto de control al siguiente, como cuando el alumno pulsa «Probar»).
- con el programa que resuelve (sol), cada tramo se pasa
- con el programa de fábrica, el tramo que se programa NO se pasa, aunque el jugador pruebe miles de caminos
El azar del juego usa una semilla, así una lista de teclas da siempre el mismo resultado: la búsqueda
prueba muchas continuaciones, se queda con las mejores y sigue.
"""
import concurrent.futures as cf, json, os, pathlib, sys
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ARCHIVO = pathlib.Path(os.environ.get("NAWPA") or RAIZ / "dist" / "nawpa.html").resolve()   # NAWPA=otro archivo, por ejemplo la copia con soluciones
CHROMIUM = "/opt/pw-browsers/chromium"

JS = r"""
(() => {
  store.sound = false; finishLevel = () => {}; setGlow = () => {}; save = () => {}; toast = () => {}; fxConfeti = () => {}; caidaAnota = () => {};
  const az0 = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const abre = id => { const i = LEVELS.findIndex(l => l.id === id); nwAbre(i); return LEVELS[i]; };
  const programa = spec => { store.code[level.id] = spec.map(p => p.map(st => ({id: uid(), x: 20, y: 20, blocks: st.map(buildSpec)}))); while (store.code[level.id].length < 4) store.code[level.id].push([]); };
  const poner = (k, on) => on ? pressKey(k) : releaseKey(k);
  const real = Math.random;
  // juega una lista de trozos [dirección, salto, martillo (2 = hacia abajo), cuadros, cuadros que mantiene el salto, cuadro del impulso] desde el punto i
  function juega(i, trozos, ruta, idx0, fin, cada) {
    Math.random = az0(4711); NAW.sigue = i < 0 ? null : {id: level.id, i}; NAW.caidas = 0; NAW.amanece = 0; NAW.modo = 'juego'; startGame(); keysDown.clear();
    let idx = idx0, caidas = 0, golpes = 0, v = 3; const E = {};
    const mira = () => { const p = nwYo(), x = nwCx(p) / T, y = GH - 1 - (p.y + p.h) / T;   // y con decimales: de pie en la calle = 1
      if (NAW.caidas > caidas) { caidas = NAW.caidas; idx = idx0; }
      if (NAW.vidas < v) golpes++; v = NAW.vidas;
      while (idx < ruta.length && Math.abs(x - .5 - ruta[idx][0]) < 1.3 && Math.abs(y - ruta[idx][1] - .35) < .85) idx++;
      E.x = x; E.y = y; };
    for (const t of trozos) { const [d, s, m, n, k, c] = t; releaseKey('KeyC'); poner('ArrowDown', m > 1);
      releaseKey('Space'); releaseKey('KeyX'); poner('ArrowRight', d > 0); poner('ArrowLeft', d < 0); if (s) pressKey('Space'); if (m === 1) pressKey('KeyX');
      for (let f = 0; f < n; f++) { if (f === k) releaseKey('Space'); if (m < 2 && f === 3) releaseKey('KeyX'); if (m > 1 && f % 8 === 2) pressKey('KeyX'); if (m > 1 && f % 8 === 6) releaseKey('KeyX'); if (f === c) pressKey('KeyC'); update(); if (f % 3 === 0) mira(); if (cada) cada(); if (won) break; }
      if (won) break; }
    mira(); Math.random = real;
    const q = ruta[Math.min(idx, ruta.length - 1)], dist = Math.hypot(E.x - .5 - q[0], (E.y - q[1]) * 1.3);
    return {idx, caidas, golpes, x: E.x, y: E.y, won, punto: nwYo().punto, llego: won || nwYo().punto >= fin, nota: idx + 1 - Math.min(1, dist / 14) - golpes * .12 - caidas * .6 + .3 * (NAW.cosas.filter(o => o.fijo && o.fuera).length)};
  }
  // busca un camino del punto i al punto fin. ms = tiempo máximo
  window.busca = (id, i, fin, prog, ms, semilla) => {
    const lv = abre(id); programa(prog); const R = az0(semilla), ruta = lv.ruta.length ? lv.ruta : [[10, 1]]; let idx0 = 0;
    if (i >= 0) { const [px, py] = lv.puntos[i]; let mejor = 1e9; ruta.forEach(([x, y], k) => { const d = Math.hypot(x - px, y - py); if (d < mejor) { mejor = d; idx0 = k; } }); }
    const t0 = performance.now(), ANCHO = 5, HIJOS = 7; let haz = [{t: [], r: juega(i, [], ruta, idx0, fin)}], n = 0, lejos = {nota: -1}, xm = 0, ym = 0;
    while (performance.now() - t0 < ms) {
      const hijos = [];
      for (const h of haz) for (let k = 0; k < HIJOS; k++) {
        const q = ruta[Math.min(h.r.idx, ruta.length - 1)], hacia = Math.sign(q[0] + .5 - h.r.x) || 1, z = R(), d = z < .66 ? hacia : z < .8 ? -hacia : 0, nn = 8 + Math.floor(R() * (d ? 34 : 50)), s = R() < .5;
        const t = [...h.t, [d, s ? 1 : 0, (z => z < .24 ? 1 : z < .4 ? 2 : 0)(R()), nn, s ? 3 + Math.floor(R() * nn) : 0, R() < .3 ? Math.floor(R() * nn) : -1]], r = juega(i, t, ruta, idx0, fin); n++;
        xm = Math.max(xm, r.x); ym = Math.max(ym, r.y); if (r.nota > lejos.nota) lejos = {...r, t};
        if (r.llego) return {ok: true, seg: Math.round(lt / 60), n, golpes: r.golpes, caidas: r.caidas, t};
        hijos.push({t, r});
      }
      hijos.sort((a, b) => b.r.nota - a.r.nota); const nuevo = [], vistos = new Set();
      for (const h of hijos) { const c = Math.round(h.r.x * 2) + ',' + Math.round(h.r.y * 2) + ',' + h.r.idx; if (vistos.has(c)) continue; vistos.add(c); nuevo.push(h); if (nuevo.length >= ANCHO) break; }
      // si se quedó atascado mucho rato, empieza de nuevo con otra suerte
      haz = nuevo; if (haz[0].t.length > 170) haz = [{t: [], r: juega(i, [], ruta, idx0, fin)}];
    }
    return {ok: false, n, idx: lejos.idx, prox: ruta[Math.min(lejos.idx, ruta.length - 1)], x: Math.round(lejos.x * 10) / 10, y: Math.round(lejos.y * 10) / 10, xm: Math.round(xm * 10) / 10, ym: Math.round(ym * 10) / 10};
  };
  // emboscada: va por el enemigo más cercano y lo golpea; si está arriba, salta y golpea en el aire
  window.arena = (id, i, prog, seg, semilla) => {
    abre(id); programa(prog); const R = Math.random = az0(semilla); NAW.sigue = {id, i}; NAW.caidas = 0; NAW.modo = 'juego'; startGame(); keysDown.clear(); const E = nwDe('emboscada')[0];
    for (let f = 0; f < seg * 60 && !E.ya; f++) {
      if (R() < .25) { update(); continue; }
      const p = nwYo(), x = nwCx(p), vivos = NAW.cosas.filter(o => o.fijo && !o.fuera).sort((a, b) => Math.abs(nwCx(a) - x) - Math.abs(nwCx(b) - x)), o = vivos[0]; let d = 0, s = !p.onGround && p.vy < 0, m = false;
      const f0 = NAW.fuegos.find(q => !q.mio && Math.hypot(q.x - x, q.y - nwCy(p)) < 90);
      if (E.ola < 0) d = nwX(E.cx + 5) > x ? 1 : -1;
      else if (f0) { const l = Math.sign(f0.x - x) || 1; if (p.facing !== l) d = l; else m = !p.marT; }
      else if (o) { const dx = nwCx(o) - x, l = Math.sign(dx) || 1, alto = p.y - o.y; if (Math.abs(dx) > 58) d = l; else if (p.facing !== l) d = l; else if (alto > 40 && p.onGround) s = true; else m = !p.marT && !keysDown.has('KeyX'); }
      poner('ArrowRight', d > 0); poner('ArrowLeft', d < 0); poner('Space', s); poner('KeyX', m); update();
    }
    Math.random = real; return {ok: E.ya && NAW.abre[E.id], seg: Math.round(lt / 60), caidas: NAW.caidas, ola: E.ola};
  };
  // pelea contra el cañón: devuelve granadas, salta la bala que rueda, cruza la metralla con el impulso y golpea cuando queda sin defensa
  window.peleaCanon = (id, prog, seg, semilla) => {
    abre(id); programa(prog); Math.random = az0(semilla); const R = az0(semilla * 13); NAW.sigue = null; NAW.caidas = 0; NAW.modo = 'juego'; startGame(); keysDown.clear(); const fases = {}; let sal = 0;
    for (let f = 0; f < seg * 60 && !won; f++) {
      if (R() < .25) { sal--; update(); continue; }
      const p = nwYo(), o = NAW.jefe, x = nwCx(p), y = nwCy(p), ox = nwCx(o), libre = !p.marT; let d = 0, s = false, m = false, c = false; fases[o.fase || 0] = f / 60 | 0;
      const cerca = k => NAW.fuegos.filter(q => !q.mio && q.k === k).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      const ra = NAW.fuegos.find(q => q.k === 'canon' && Math.abs(q.x - x) < 105 && (x - q.x) * q.vx > 0), me = NAW.fuegos.find(q => !q.mio && q.k === 'bala' && Math.abs(q.x - x) < 62 && Math.abs(q.y - y) < 50 && (x - q.x) * q.vx > 0), gr = cerca('granada');
      if (me) { c = true; d = -Math.sign(me.vx); }
      else if (ra) s = true;
      else if (gr && Math.hypot(gr.x - x, gr.y - y) < 150) { const l = Math.sign(gr.x - x) || 1; if (p.facing !== l && Math.abs(gr.x - x) > 14) d = l; else if (Math.hypot(gr.x - x, gr.y - y) < 96 && libre) m = true; }
      else if (o.clav > 0) { d = Math.abs(ox - x) > 74 ? Math.sign(ox - x) : 0; if (!d) { if (p.facing !== Math.sign(ox - x)) d = Math.sign(ox - x); else if (libre) m = true; } }
      else { const l = Math.max(4 * T, ox - 8 * T); if (Math.abs(x - l) > 24) d = Math.sign(l - x); }
      if (s) sal = 16; sal--; poner('ArrowRight', d > 0); poner('ArrowLeft', d < 0); poner('Space', sal > 0 && !(p.onGround && keysDown.has('Space') && sal < 12)); poner('KeyX', m); poner('KeyC', c); update();
    }
    Math.random = real; return {ok: won || NAW.jefe.adios > 0, seg: Math.round(lt / 60), caidas: NAW.caidas, vida: NAW.jefe.vida, fases, presion: Math.round(NAW.jefe.presion || 0)};
  };
  // pelea contra el gallo: devuelve plumas, cruza los aros con el impulso, se aparta del picotazo y golpea cuando queda clavado
  window.peleaGallo = (id, prog, seg, semilla) => {
    abre(id); programa(prog); Math.random = az0(semilla); const R = az0(semilla * 13); NAW.sigue = null; NAW.caidas = 0; NAW.modo = 'juego'; startGame(); keysDown.clear(); const fases = {}; let sal = 0;
    for (let f = 0; f < seg * 60 && !won; f++) {
      if (R() < .25) { sal--; update(); continue; }
      const p = nwYo(), o = NAW.jefe, x = nwCx(p), ox = nwCx(o), libre = !p.marT; let d = 0, s = false, m = false, c = false; fases[o.fase || 0] = f / 60 | 0;
      const fu = NAW.fuegos.filter(q => !q.mio).sort((a, b) => Math.hypot(a.x - x, a.y - p.y) - Math.hypot(b.x - x, b.y - p.y))[0], ar = nwDe('aro').find(a => { const q = Math.hypot(x - a.px, nwCy(p) - a.py) - a.r; return q > 0 && q < 46; });
      if (ar) { c = true; d = Math.sign(ar.px - x) || 1; }
      else if (fu && Math.hypot(fu.x - x, fu.y - nwCy(p)) < 130) { const l = Math.sign(fu.x - x) || 1; if (p.facing !== l) d = l; else if (Math.hypot(fu.x - x, fu.y - nwCy(p)) < 90 && libre) m = true; }
      else if (o.clav > 0) { d = Math.abs(ox - x) > 58 ? Math.sign(ox - x) : 0; if (!d) { if (p.facing !== Math.sign(ox - x)) d = Math.sign(ox - x); else if (libre) m = true; } }
      else if ((o.pose === 'pica' || o.pose === 'avisa' && o.y < nwPiso(4) - o.h) && Math.abs(ox - x) < 170) { d = Math.sign(x - ox) || 1; const borde = d < 0 ? x - 3 * T : 19 * T - x; if (borde < 60) { d = -d; c = true; } }   // lejos del pico, sin caerse
      else if (o.pose === 'canta' || (o.pose === 'avisa' && o.y > nwPiso(4) - o.h && Math.abs(ox - x) < 400)) { const m2 = ox > GW * T / 2 ? 6 * T : 16 * T; if (Math.abs(x - m2) > 20) d = Math.sign(m2 - x); }   // cuando canta, lejos: así los aros llegan de uno en uno
      else if (Math.abs(x - GW * T / 2) > 60) d = Math.sign(GW * T / 2 - x);
      if (s) sal = 16; sal--; poner('ArrowRight', d > 0); poner('ArrowLeft', d < 0); poner('Space', sal > 0); poner('KeyX', m); poner('KeyC', c); update();
    }
    Math.random = real; return {ok: won || NAW.jefe.adios > 0, seg: Math.round(lt / 60), caidas: NAW.caidas, vida: NAW.jefe.vida, fases};
  };
  // pelea contra el diablo con reglas simples: devuelve el fuego, salta las ondas y la embestida, golpea cuando queda clavado
  window.pelea = (id, prog, seg, semilla) => {
    abre(id); programa(prog); Math.random = az0(semilla); const R = az0(semilla * 13); NAW.sigue = null; NAW.caidas = 0; NAW.modo = 'juego'; startGame(); keysDown.clear(); const fases = {}; let sal = 0;
    for (let f = 0; f < seg * 60 && !won; f++) {
      if (R() < .25) { sal--; update(); continue; }   // reacciona tarde a veces, como una persona
      const p = nwYo(), o = NAW.jefe, x = nwCx(p), ox = nwCx(o), libre = !p.marT; let d = 0, s = false, m = false; if (o.historia) fases[o.fase] = f / 60 | 0;
      const fu = NAW.fuegos.filter(q => !q.mio && !q.muro && q.k === 'fuego').sort((a, b) => Math.hypot(a.x - x, a.y - p.y) - Math.hypot(b.x - x, b.y - p.y))[0];
      const on = NAW.fuegos.find(q => q.k === 'onda' && Math.abs(q.x - x) < 95 && (x - q.x) * q.vx > 0), co = nwDe('cornudo').find(e => !(e.mareo > 0) && Math.abs(nwCx(e) - x) < 75 && Math.abs(e.y - p.y) < 40);
      const mu = NAW.fuegos.find(q => q.muro && Math.abs(q.x - x) < 78 && (x - q.x) * q.vx > 0); releaseKey('KeyC');
      if (mu) { d = -Math.sign(mu.vx); poner('KeyC', true); }
      else if (on) s = true;
      else if (fu && Math.hypot(fu.x - x, fu.y - p.y) < 150) { const l = Math.sign(fu.x - x) || 1; if (p.facing !== l) d = l; else if (Math.hypot(fu.x - x, fu.y - nwCy(p)) < 92 && libre) m = true; }
      else if (o.clav > 0) { d = Math.abs(ox - x) > 52 ? Math.sign(ox - x) : 0; if (!d) { if (p.facing !== Math.sign(ox - x)) d = Math.sign(ox - x); else if (libre) m = true; } }
      else if (o.pose === 'corre') { if ((ox - x) * o.facing < 0 && Math.abs(ox - x) < 185) s = true; }
      else if (o.pose === 'avisa' && o.y < WH - 5 * T) d = x < GW * T / 2 ? 1 : -1;
      else if (co) { const l = Math.sign(nwCx(co) - x) || 1; if (p.facing !== l) d = l; else if (libre) m = true; }
      else if (Math.abs(x - GW * T / 2) > 60) d = Math.sign(GW * T / 2 - x);
      if (s) sal = 16; sal--; poner('ArrowRight', d > 0); poner('ArrowLeft', d < 0); poner('Space', sal > 0 && !(p.onGround && keysDown.has('Space') && sal < 12)); poner('KeyX', m); update();
    }
    Math.random = real; const r = {ok: won || NAW.jefe.adios > 0, seg: Math.round(lt / 60), caidas: NAW.caidas, vida: NAW.jefe.vida, fases, faltan: NAW.faltan}; return r;
  };
})()
"""


def pagina(pw):
    nav = pw.chromium.launch(executable_path=CHROMIUM if pathlib.Path(CHROMIUM).exists() else None)
    pag = nav.new_page(viewport={"width": 1000, "height": 640})
    err = []
    pag.on("pageerror", lambda e: err.append(str(e)))
    pag.goto(ARCHIVO.as_uri())
    pag.wait_for_timeout(700)
    pag.add_script_tag(content=JS)
    return nav, pag, err


def tramo(tarea):
    """(nivel, desde, hasta, 'sol'|'fabrica'|'pelea…', programa, milisegundos; en las peleas, segundos de juego)"""
    lid, i, fin, cual, prog, ms = tarea
    with sync_playwright() as pw:
        nav, pag, err = pagina(pw)
        r = {"ok": False}
        if cual == "emboscada":
            r = [pag.evaluate("a => arena(...a)", [lid, i, prog, ms, k]) for k in (11, 77, 501)]
            nav.close()
            return tarea, {"ok": all(q["ok"] for q in r), "veces": r}, err
        if cual.startswith("pelea"):
            r = [pag.evaluate(("a => peleaCanon(...a)" if lid.startswith("p") else "a => peleaGallo(...a)" if lid.startswith("g") else "a => pelea(...a)"), [lid, prog, ms, k]) for k in (11, 77, 501)]
            r = {"ok": all(q["ok"] for q in r) if cual != "pelea sin programar" else any(q["ok"] for q in r), "veces": r}
            nav.close()
            return tarea, r, err
        for semilla in ((11, 77, 501) if cual == "sol" else (5, 31)):
            r = pag.evaluate("a => busca(...a)", [lid, i, fin, prog, ms, semilla])
            if r["ok"]:
                break
        nav.close()
    return tarea, r, err


def soluciones():
    """Las soluciones no van en el archivo que se entrega: se leen de src/ con el mismo motor."""
    with sync_playwright() as pw:
        nav, pag, _ = pagina(pw)
        js = (RAIZ / "src/js/nawpa/53-niveles.js").read_text(encoding="utf-8").replace('"use strict";', "", 1).split("LEVELS.length=0")[0] + (RAIZ / "src/js/nawpa/57-gallo-niveles.js").read_text(encoding="utf-8").replace('"use strict";', "", 1).replace("LEVELS.push(", "NWLEVELS.push(") + (RAIZ / "src/js/nawpa/59-3-pichincha-niveles.js").read_text(encoding="utf-8").replace('"use strict";', "", 1).replace("LEVELS.push(", "NWLEVELS.push(")
        d = pag.evaluate("js => (new Function(js + ';return NWLEVELS.map(l=>({id:l.id,puntos:l.puntos.length,sol:l.sol,fabrica:l.fabrica,jefe:!!l.jefeNw,cruza:l.cruza,arena:l.arena??-9}))'))()", js)
        nav.close()
    return d


def pantalla():
    """La pantalla con teclado y ratón de verdad: elegir nivel, leer, jugar, programar y probar."""
    mal = []
    with sync_playwright() as pw:
        nav = pw.chromium.launch(executable_path=CHROMIUM if pathlib.Path(CHROMIUM).exists() else None)
        g = nav.new_page(viewport={"width": 1366, "height": 768})
        g.on("pageerror", lambda e: mal.append(str(e)))
        g.on("console", lambda m: mal.append(m.text) if m.type == "error" else None)
        g.goto(ARCHIVO.as_uri())
        ve = lambda js, que: None if g.evaluate(js) else mal.append(que)
        g.click(".piedra >> nth=0"); g.wait_for_timeout(300)
        g.keyboard.press("Enter"); g.wait_for_timeout(400)
        ve("playing && NAW.modo==='juego'", "Enter empieza el nivel")
        x = g.evaluate("nwYo().x")
        g.keyboard.down("ArrowRight"); g.wait_for_timeout(350); g.keyboard.down("Space"); g.wait_for_timeout(220)
        ve("!nwYo().onGround", "espacio salta"); g.keyboard.up("Space"); g.keyboard.up("ArrowRight")
        ve(f"nwYo().x > {x} + 40", "→ camina")
        g.keyboard.press("KeyX", delay=80); ve("nwYo().marT > 0", "X da un martillazo")
        g.wait_for_timeout(500); g.keyboard.press("KeyC", delay=40); ve("nwYo().impT > 0 || nwYo().impF > 0", "C da el impulso")
        g.wait_for_timeout(700); g.keyboard.press("Space", delay=120); g.wait_for_timeout(60); g.keyboard.down("ArrowDown"); g.keyboard.press("KeyX", delay=60); ve("nwYo().abajo", "↓ y X en el aire golpea hacia abajo"); g.keyboard.up("ArrowDown")
        g.keyboard.press("KeyP"); g.wait_for_timeout(900)
        ve("NAW.modo==='programar' && document.querySelector('#nwProg').offsetWidth>300", "P abre el editor")
        ve("(()=>{const q=$('nwBtnProbar').getBoundingClientRect();return q.top>0&&q.bottom<=innerHeight&&q.right<=innerWidth})()", "el botón Probar se ve")
        q = g.evaluate("lt"); g.wait_for_timeout(200); ve(f"lt === {q}", "el juego se congela al programar")
        g.mouse.move(400, 250); g.wait_for_timeout(100); ve("NAW.raton && NAW.raton.c>0", "el ratón marca x, y")
        c = g.locator("#wsInner input").first; c.fill("20"); g.keyboard.press("Tab")
        n = g.evaluate("codeFor(level)[2][0].blocks.length")
        a = g.locator("#palette .blk", has_text="esperar").first.bounding_box(); b = g.locator("#wsInner .blk", has_text="caminar").first.bounding_box()
        g.mouse.move(a["x"] + 14, a["y"] + a["height"] / 2); g.mouse.down(); g.mouse.move(b["x"] + 20, b["y"] + b["height"] + 24, steps=8); g.mouse.up()
        ve(f"codeFor(level)[2][0].blocks.length === {n + 1} && String(codeFor(level)[2][0].blocks[1].args.n)==='20'", "se arrastra un bloque y se cambia un número")
        g.click("#nwBtnProbar"); g.wait_for_timeout(2500)
        ve("playing && NAW.modo==='juego' && Math.abs(nwColX(nwCx(npcs[0]))-20)<=1", "Probar corre el programa nuevo (el burro va a x 20)")
        g.evaluate("()=>{ codeFor(level)[2].push({id:uid(),x:20,y:300,blocks:[B('nw_silbo'),B('nw_conmigo',{x:0,y:0})].map(buildSpec)}); }"); q = g.evaluate("nwCx(npcs[0])")
        g.keyboard.press("KeyV", delay=60); g.wait_for_timeout(700); ve(f"nwCx(npcs[0]) < {q} - 30 && threads.some(t=>t.silbo)", "V silba y el burro viene")
        g.evaluate("codeFor(level)[2].pop()")
        g.click("#nwAtras"); g.wait_for_timeout(200); ve("!document.querySelector('#nwMapa').hidden && NAW.modo==='mapa'", "‹ vuelve a la obra")
        g.reload(); g.wait_for_timeout(500); g.click(".piedra >> nth=0"); g.keyboard.press("Enter"); g.wait_for_timeout(200)
        ve("String(codeFor(level)[2][0].blocks[1].args.n)==='20'", "el programa queda guardado")
        ms = g.evaluate("(()=>{drawWorld();const t=performance.now();for(let i=0;i<120;i++){drawWorld();if(i%10===9)gctx.getImageData(0,0,1,1);}return (performance.now()-t)/120})()")
        print(f"OK    dibujar un cuadro: {ms:.2f} ms" if ms < 6 else f"FALLO dibujar un cuadro: {ms:.2f} ms")
        nav.close()
        # con la tarjeta gráfica imitada por software: que PixiJS arranque, pinte los 7 niveles y haga el final de la iglesia
        nav = pw.chromium.launch(executable_path=CHROMIUM if pathlib.Path(CHROMIUM).exists() else None, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        g = nav.new_page(viewport={"width": 800, "height": 480})
        g.on("pageerror", lambda e: mal.append("luces: " + str(e)))
        g.on("console", lambda m: mal.append("luces: " + m.text) if "tarjeta gráfica" in m.text and "prueba" not in m.text else None)
        g.goto(ARCHIVO.as_uri() + "?gl=1")
        g.wait_for_function("NGL.ok", timeout=15000)
        for i in range(g.evaluate("LEVELS.length")):
            g.evaluate("i => { nwAbre(i); nwEmpieza(); }", i); g.wait_for_timeout(500)
            ve("NGL.ok", f"el nivel {i + 1} se pinta con PixiJS")
        g.evaluate("()=>{ nwAbre(3); NAW.sigue={id:'lc4',i:2}; nwEmpieza(); const p=nwYo(); p.x=nwX(11); p.y=nwPiso(55)-34; updateCam(true); }")
        try:
            g.wait_for_function("NAW.modo==='final' && NGL.zoom<.6", timeout=15000)
            g.wait_for_function("!$('modal').classList.contains('hidden') && store.done.lc4", timeout=20000)
        except Exception:
            mal.append("al ganar la iglesia, la cámara se aleja y sale la ventana")
        g.evaluate("glApaga('prueba')"); g.wait_for_timeout(200); ve("!NGL.ok && !$('nwGL')", "si la gráfica falla, sigue sin ella")
        nav.close()
    print("OK    pantalla" if not mal else "FALLO pantalla: " + " · ".join(mal), flush=True)
    return len(mal) + (ms >= 6)


if __name__ == "__main__":
    pide = [a for a in sys.argv[1:] if not a.startswith("--")]
    tareas = []
    for lv in soluciones():
        if pide and lv["id"] not in pide:
            continue
        if lv["id"] in ("lc6", "gc5", "pb5"):
            tareas += [(lv["id"], -1, 0, "pelea", lv["sol"], 200), (lv["id"], -1, 0, "pelea sin programar", lv["fabrica"], 200)]
            continue
        if lv["id"] == "lcr":
            ini, fuego, emb, pis, llama = ["inicio"], ["nw_fuego", {}], ["nw_embestir", {}], ["nw_pisoton", {}], ["nw_llamar", {}]
            for nombre, cuerpo in (("como viene", None), ("el ejemplo", 0), ("todo a la vez", [fuego, emb, pis, llama]), ("solo embiste", [emb]), ("no hace nada", [["esperar", {"n": 1}]])):
                prog = lv["fabrica"] if cuerpo is None else lv["sol"] if cuerpo == 0 else [[], [], [[ini, ["siempre", {}, cuerpo]]]]
                tareas.append(("lcr", -1, 0, "pelea: " + nombre, prog, 150))
            continue
        if lv["id"] == "gcr":
            ini, plu, pic, can, ale = ["inicio"], ["nw_pluma", {}], ["nw_picar", {}], ["nw_canto", {}], ["nw_aletazo", {}]
            for nombre, cuerpo in (("como viene", None), ("el ejemplo", 0), ("todo a la vez", [plu, pic, can, ale]), ("solo canta", [can]), ("no hace nada", [["esperar", {"n": 1}]])):
                tareas.append(("gcr", -1, 0, "pelea: " + nombre, lv["fabrica"] if cuerpo is None else lv["sol"] if cuerpo == 0 else [[], [], [[ini, ["siempre", {}, cuerpo]]]], 150))
            continue
        if lv["id"] == "pbr":
            ini, gra, ras, met, llu = ["inicio"], ["nw_granada", {}], ["nw_rasa", {}], ["nw_metralla", {}], ["nw_lluvia", {}]
            for nombre, cuerpo in (("como viene", None), ("el ejemplo", 0), ("todo a la vez", [gra, ras, met, llu]), ("solo lluvia", [llu]), ("no hace nada", [["esperar", {"n": 1}]])):
                tareas.append(("pbr", -1, 0, "pelea: " + nombre, lv["fabrica"] if cuerpo is None else lv["sol"] if cuerpo == 0 else [[], [], [[ini, ["siempre", {}, cuerpo]]]], 150))
            continue
        for i in range(-1, lv["puntos"]):
            if i == lv["arena"]:   # el tramo de la emboscada se prueba peleando
                tareas.append((lv["id"], i, i + 1, "emboscada", lv["sol"], 90))
                continue
            tareas.append((lv["id"], i, i + 1, "sol", lv["sol"], 22000))
        tareas.append((lv["id"], lv["cruza"] - 1, lv["cruza"], "fabrica", lv["fabrica"], 16000))
    mal = pantalla() if not pide or "pantalla" in pide else 0
    with cf.ThreadPoolExecutor(4) as ex:
        for (lid, i, fin, cual, *_), r, err in ex.map(tramo, tareas):
            bien = r["ok"] == (cual not in ("fabrica", "pelea sin programar")) and not err
            mal += not bien
            r.pop("t", None)
            print("OK   " if bien else "FALLO", lid, f"tramo {i + 1}→{fin + 1}", {"sol": "resuelto", "fabrica": "sin programar"}.get(cual, cual), json.dumps(r, ensure_ascii=False), err[:1] or "", flush=True)
    print(f"\n{mal} fallos")
    sys.exit(bool(mal))
