"""Prueba la versión profe (dist/aprende-a-programar-profe.html): soluciones cargadas,
grabación que se juega sola y la lista de todas las soluciones.

    python tests/probar_profe.py
"""
import os, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent
HTML = RAIZ / "dist" / "aprende-a-programar-profe.html"

def main():
    subprocess.run([sys.executable, str(RAIZ / "build.py")], check=True, capture_output=True)
    exe = os.environ.get("CHROME_PATH")
    malos = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1400, "height": 860}); errores = []
        pg.on("pageerror", lambda e: errores.append(str(e)))
        pg.goto(HTML.as_uri()); pg.wait_for_timeout(400)
        def prueba(nombre, ok, info=""):
            nonlocal malos
            print(("  ✓ " if ok else "  ✗ ") + nombre + ("" if ok else f"   ({info})")); malos += 0 if ok else 1
        r = pg.evaluate("""() => { GAME='robo'; const L=GL(), i=L.findIndex(l=>l.id==='ca'); abrirNivel(L[i],i);
            return {profe: PROFE && store.teacher && SKEY_ACTUAL==='robomisiones_profe', bloques: robotOf()[0].length,
                    botones: $('btnProfeSol').style.display!=='none' && $('btnProfeDemo').style.display!=='none'}; }""")
        prueba("al abrir una misión trae su solución cargada (y el Nivel 1 no se borra)", r["profe"] and r["bloques"] >= 5 and r["botones"], r)
        r = pg.evaluate("""() => { GAME='robo'; const L=GL(), i=L.findIndex(l=>l.id==='p1'); openLevel(L[i],i); demoIniciar();
            let f=0; while(!won && f<4000){ frame++; update(); f++; } const g=won; stopGame(); return {g, f}; }""")
        prueba("«Verla jugar» gana la misión p1 sola", r["g"], r)
        r = pg.evaluate("""() => { GAME='mina'; const L=GL(); openLevel(L[0],0); demoIniciar();
            let f=0; while(!won && f<4000){ frame++; mnUpdate(); f++; } const g=won; stopGame(); return {g, f}; }""")
        prueba("«Verla jugar» también funciona en Mina Bot", r["g"], r)
        r = pg.evaluate("""() => { profeSoluciones(); const t=$('profeSol').innerText; $('psCerrar').click();
            return {n: (t.match(/al presionar tecla/g)||[]).length, juegos: t.includes('Robo Misiones') && (SOLO_ROBO ? !t.includes('Mina Bot') : t.includes('Mina Bot'))}; }""")
        prueba("«Todas las soluciones» lista los juegos de la portada (hoy solo Robo Misiones)", r["n"] > 50 and r["juegos"], r)
        r = pg.evaluate("""() => { GAME='robo'; const L=GL(), i=L.findIndex(l=>l.id==='p1'); avIniciar([{lv:L[i],i}],'dificil',true);
            const b=$('btnInvencible'), visible=!!b&&b.offsetParent!==null; b.click();
            const P=players[0]; const v0=AV.lives; P.inv=0; killPlayer(P,'slime'); P.inv=0; killPlayer(P,'jefe');
            P.x+=200; P.y=WH+60; P.inv=0; killPlayer(P,'caida'); const vuelve=P.x===P.sx&&P.y===P.sy, v1=AV.lives;
            b.click(); P.inv=0; killPlayer(P,'slime'); const v2=AV.lives; avSalir(); return {visible, v0, v1, v2, vuelve}; }""")
        prueba("«🛡️ Invencible» se ve en la aventura: no pierde vidas y si cae vuelve a su punto", r["visible"] and r["v0"] == r["v1"] and r["v2"] == r["v0"] - 1 and r["vuelve"], r)
        r = pg.evaluate("""() => { GAME='robo'; const L=GL(), i=L.findIndex(l=>l.id==='p2'); avIniciar([{lv:L[i],i}],'facil',true);
            avPausa(true); $('btnProfeSol').click(); const sigue=playing&&!won, pausa=AV.pausa;
            stopGame(); $('btnAvPausa').click(); const vuelve=playing&&!AV.pausa; avSalir(); return {sigue, pausa, vuelve}; }""")
        prueba("«🔑 Solución» en la aventura no la deja trabada (y ▶ Seguir siempre retoma)", r["sigue"] and not r["pausa"] and r["vuelve"], r)
        r = pg.evaluate("localStorage.getItem('robomisiones_v1')")
        prueba("no toca el progreso de los alumnos (robomisiones_v1)", r is None, r)
        prueba("sin errores en la página", not errores, errores[:2])
        b.close()
    print(f"\nPruebas de la versión profe que fallan: {malos}")
    sys.exit(1 if malos else 0)

if __name__ == "__main__":
    main()
