"""Aprende de 10.º (46-aprende-brawl.js): las 5 lecciones abren, cada ejercicio con bloques gana con su
solución (hasta 3 intentos: la IA rival tiene azar), «Gemas bajo fuego» sin el «si … si no» no gana,
ganar cuenta para la nota y «← Misiones» vuelve al mapa de Brawl Bots.
Uso: python tests/probar_aprende_brawl.py  (prueba src/index.html)"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
HTML = Path(__file__).resolve().parent.parent / "src" / "index.html"
LANZA = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
fallos = []
def ok(c, m):
    print(('✓ ' if c else '✗ ') + m)
    if not c: fallos.append(m)

# juega un ejercicio con su solución (quita: tipos de bloque que se sacan, dejando lo de «si no»)
JUEGA = """([id,quita])=>{GAME='brawl'; const lv=BAPR.find(l=>l.id===id); store.code[lv.id]=[[],[],[]];
  for(const x of lv.vars||[]) if(!store.vars.includes(x)) store.vars.push(x);
  const q=s=>{ if(!Array.isArray(s)) return [s]; const [t,a,b1,c,b2,ab]=s; const L=xs=>xs?xs.flatMap(q):xs;
    if(quita.includes(t)) return L(b2||b1||[]); return [[t,a,L(b1),c,L(b2),ab]]; };
  lv.sol.forEach((pl,pi)=>pl.forEach((s,k)=>store.code[lv.id][pi].push({id:uid(),x:20,y:20+k*120,blocks:s.flatMap(q).map(buildSpec)})));
  openLevel(lv,-2); closeModal(); startGame(); for(let f=0;f<60*180&&!won&&!BR.perdio;f++){frame++; brUpdate();}
  const r=won; closeModal(); stopGame(); return r;}"""

with sync_playwright() as p:
    b = p.chromium.launch(**LANZA); pg = b.new_page(viewport={'width': 1366, 'height': 800}); err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(HTML.as_uri() + '?juego=brawl'); pg.wait_for_timeout(600)
    pg.click('#btnAprende'); pg.wait_for_timeout(200)
    lecs = pg.eval_on_selector_all('#aprLista [data-lec]', 'e=>e.map(x=>x.dataset.lec)')
    ok(lecs == ['br_dist', 'br_ene', 'br_msg', 'br_est', 'br_fun'], f'el botón 📘 Aprende del mapa de Brawl abre las 5 lecciones de 10.º: {lecs}')
    for lec in lecs:
        pg.click(f'#aprLista [data-lec="{lec}"]')
        for k in range(5): pg.click(f'#aprPags [data-p="{k}"]'); pg.wait_for_timeout(40)
        pg.click('#aprPags [data-p="2"]'); n = len(pg.query_selector_all('.apr-tej'))
        ok(n == 4, f'{lec}: 5 pestañas y {n} ejercicios con bloques')
    ids = pg.evaluate("BAPR.map(l=>l.id)")
    for i in ids:
        g = any(pg.evaluate(JUEGA, [i, []]) for _ in range(3))
        ok(g, f'{i} gana con su solución')
    sin = sum(pg.evaluate(JUEGA, ['bx_e2', ['sisino']]) for _ in range(3))
    ok(sin <= 1, f'bx_e2 sin «si … si no» casi nunca gana ({sin}/3)')
    # ganar desde la lección: cuenta para la nota y vuelve
    pg.evaluate("store.done={}; abrirAprende('br_dist'); aprIrA('ejercicios')")
    pg.click('.apr-tej >> nth=0'); pg.wait_for_timeout(300); pg.evaluate("closeModal()")
    est = pg.evaluate("[GAME, level.id, $('lvBack').textContent]")
    ok(est == ['brawl', 'bx_d1', '← Lección'], f'el ejercicio abre en la arena: {est}')
    pg.evaluate("""()=>{ const lv=level; lv.sol.forEach((pl,pi)=>pl.forEach((s,k)=>store.code[lv.id][pi].push({id:uid(),x:20,y:20+k*120,blocks:s.map(buildSpec)}))); openLevel(lv,-2); closeModal(); startGame(); for(let f=0;f<60*60&&!won;f++){frame++; brUpdate();} }""")
    pg.wait_for_timeout(1500)
    ok('Volver a la lección' in pg.inner_text('#modal'), 'al ganar sale «📘 Volver a la lección»')
    pg.evaluate("closeModal(); bxVolver('ejercicios')"); pg.wait_for_timeout(200)
    ok('bloques 1/4' in pg.inner_text('#aprNota'), 'el ejercicio ganado suma a la nota: ' + pg.inner_text('#aprNota').replace('\n', ' '))
    sube = pg.evaluate("(()=>{ const r={}; for(const l of LECCIONES_BR){ const n=aprNota(l); if(n.empezada) r[l.id]=n.nota; } return r; })()")
    ok('br_dist' in sube, f'la nota viaja con el progreso del grupo: {sube}')
    pg.click('#aprBack'); pg.wait_for_timeout(200)
    ok(pg.evaluate("document.querySelector('.screen.active').id") == 'map' and pg.evaluate("GAME") == 'brawl', '«← Misiones» vuelve al mapa de Brawl Bots')
    # el Aprende de 8.º sigue igual
    pg.evaluate("abrirAprende()"); pg.wait_for_timeout(100)
    ok(len(pg.query_selector_all('#aprLista [data-lec]')) == 8 and pg.inner_text('#aprBack') == '← Inicio', 'el Aprende de Robo Misiones sigue con sus 8 lecciones')
    ok(pg.evaluate("aprFichasTodas('brawl')") == 5, 'las 5 fichas de 10.º se arman para imprimir')
    ok(not err, 'sin errores en la página: ' + '; '.join(err[:3]))
    b.close()
print(f'\n{len(fallos)} fallos')
raise SystemExit(1 if fallos else 0)
