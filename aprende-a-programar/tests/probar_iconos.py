#!/usr/bin/env python3
"""Íconos dibujados (51-iconos.js): todo emoji de la interfaz de Code Island tiene su dibujo, y solo se usan ahí.
Uso: CHROME_PATH=… python3 tests/probar_iconos.py"""
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import probar_celular as T
from playwright.sync_api import sync_playwright
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
mal = []; n = 0
def ok(c, t):
    global n; n += 1
    if not c: mal.append(t); print('✗', t)
s = (RAIZ / 'tools/iconos.py').read_text(encoding='utf8'); s = s[s.index('ICONOS={'):s.index('# el que combina')]
HAY = set(re.findall(r"'(.)':", s))
# los bloques, el panel y los otros juegos se quedan con sus emojis
FUERA = r'00-|01-|06-|1[2-8]-|45-|46-|47-|48-'
SIGNOS = set('⟨⟩◢◣▴▲▼■●◆⤴⤵✎')
ESPERA = set('🍳🏙👩')   # nombres de los otros juegos, que no salen en Code Island
for f in sorted((RAIZ / 'src/js').glob('*.js')):
    if re.match(FUERA, f.name): continue
    falta = {c for c in f.read_text(encoding='utf8') if '\u231a' <= c <= '\u2b55' and not '\u2500' <= c <= '\u25ff' or '\U0001F300' <= c <= '\U0001FAFF'} - HAY - SIGNOS - ESPERA
    ok(not falta, f'{f.name}: sin dibujo {" ".join(sorted(falta))}')
with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH')); g = nav.new_page(viewport={'width': 1280, 'height': 760}); er = []
    g.on('pageerror', lambda e: er.append(str(e))); g.goto(T.URL); g.wait_for_timeout(1200); g.evaluate(T.PON)
    usa = "q=>{const e=document.querySelector(q); return !!e&&getComputedStyle(e).fontFamily.includes('Iconos CI')}"
    ok(g.evaluate("document.fonts.check(\"20px 'Iconos CI'\",'⭐')"), 'la letra de íconos no carga')
    ok(g.evaluate(usa, 'body'), 'inicio: sin íconos')
    # el dibujo sale de verdad (en el canvas, distinto al emoji)
    px = "f=>{const c=document.createElement('canvas'); c.width=c.height=60; const x=c.getContext('2d'); document.body.classList.toggle('iconos',f); x.font='40px system-ui'; x.fillText('🔒',4,46); return c.toDataURL();}"
    ok(g.evaluate(px, True) != g.evaluate(px, False), 'dentro del juego no salen los dibujos')
    g.evaluate("()=>{LEVELS.forEach(l=>store.done[l.id]=true); rmAlMapa('pradera')}"); ok(g.evaluate(usa, '#map'), 'mapa: sin íconos')
    g.evaluate("()=>pon('p2')"); ok(g.evaluate(usa, '#btnHint'), 'nivel: sin íconos')
    ok(not g.evaluate(usa, '#level .blk'), 'los bloques cambiaron de letra')
    # nada se corre ni se corta: mismos botones, mismo alto
    med = "()=>[...document.querySelectorAll('#level button,#level .chip')].filter(e=>e.getClientRects().length).map(e=>[Math.round(e.getBoundingClientRect().height),e.scrollWidth>e.clientWidth+2])"
    a = g.evaluate(med); g.evaluate("()=>{ICONOS.on=false; iconosAplicar()}"); b = g.evaluate(med)
    ok(not g.evaluate(usa, 'body'), 'ICONOS.on=false no los apaga'); g.evaluate("()=>{ICONOS.on=true; iconosAplicar()}")
    ok(len(a) == len(b) and all(abs(x[0] - y[0]) <= 3 and (not x[1] or y[1]) for x, y in zip(a, b)), 'nivel: un botón cambió de tamaño o corta su texto')
    g.evaluate("()=>show('panel')"); ok(not g.evaluate(usa, 'body'), 'el panel tomó los íconos')
    for j in g.evaluate("Object.keys(GAMES).filter(k=>k!=='robo'&&k!=='apr')"):
        g.evaluate("j=>{GAME=j; show('map'); GAME='robo';}", j); ok(not g.evaluate(usa, 'body'), f'{j}: tomó los íconos de Code Island')
    g.evaluate("()=>rmAlMapa(null)"); ok(g.evaluate(usa, 'body'), 'al volver a Code Island no regresan los íconos')
    ok(not er, f'errores: {er[:2]}'); nav.close()
print(f'{n} revisiones de íconos · {len(mal)} fallas'); sys.exit(bool(mal))
