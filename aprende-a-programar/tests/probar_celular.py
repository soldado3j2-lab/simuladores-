#!/usr/bin/env python3
"""Code Island en un celular acostado, con toques de verdad (CDP Input.dispatchTouchEvent).
Uso: python tests/probar_celular.py            (usa src/index.html)
Revisa: vista de nivel sin cortes, arrastrar un bloque, deslizar la lista, dos botones a la vez, ■, giro,
jefes con el juego entero en la pantalla, ventanas que caben, y que la computadora no cambie."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright
RAIZ = Path(__file__).resolve().parent.parent
URL = (RAIZ / 'src' / 'index.html').as_uri()
TAM = [(740, 360), (667, 375), (844, 390), (915, 412), (640, 320)]
# si falla la revisión de la cuenta, dice dónde estaba cada cosa y qué la tapaba
DIAG = r"""()=>['cuentaChip','aJuegos','salirChip'].map(i=>{ const r=caja('#'+i), e=document.elementFromPoint(r.cx,r.cy); return i+' '+[r.x,r.y,r.w,r.h].map(Math.round)+' toca '+(e&&(e.id||e.className||e.tagName)); }).join(' | ')+' | islas.y '+Math.round(caja('.rm-islas').y)"""
PON = r"""()=>{ GAME='robo'; LEVELS.forEach(l=>store.done[l.id]=true);
 window.pon=(id,jugar)=>{ GAME='robo'; const L=GL(), i=L.findIndex(l=>l.id===id), lv=L[i], R=robotOf(); R[0]=[];R[1]=[];R[2]=[]; store.code[lv.id]=[[],[],[]];
  const D=usesRobot(lv)?R:store.code[lv.id]; lv.sol.forEach((pl,pi)=>pl.forEach((s,k)=>D[pi].push({id:uid(),x:20,y:20+k*120,blocks:s.map(buildSpec)})));
  openLevel(lv,i); closeModal(); if(jugar) $('btnPlay').click(); };
 window.caja=e=>{ const r=(typeof e==='string'?document.querySelector(e):e).getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}; };
 window.dentro=e=>{ const r=caja(e); return r.w>0&&r.x>=-1&&r.y>=-1&&r.x+r.w<=innerWidth+1&&r.y+r.h<=innerHeight+1; };
 // los botones son redondos (o alargados): se comparan por su forma
 window.encima=(a,b)=>{ const dx=Math.max(0,Math.abs(a.cx-b.cx)-(a.w-a.h)/2-(b.w-b.h)/2); return Math.hypot(dx,a.cy-b.cy)<(a.h+b.h)/2-2; };
 // lo que de verdad recibe el toque en el centro del elemento
 window.tocable=e=>{ e=typeof e==='string'?document.querySelector(e):e; const r=caja(e), t=document.elementFromPoint(r.cx,r.cy); return !!t&&(t===e||e.contains(t)); }; }"""


def prueba(tam):
    w, h = tam
    fallas, n = [], [0]

    def ok(c, que):
        n[0] += 1
        if not c:
            fallas.append(f'{w}×{h}: {que}')

    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None)
        ctx = nav.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
        g = ctx.new_page()
        g.on('pageerror', lambda e: fallas.append(f'{w}×{h}: error de JavaScript: {e}'))
        g.goto(URL); g.wait_for_function("typeof startGame==='function'&&!!document.body.classList"); g.wait_for_timeout(900)
        cdp = ctx.new_cdp_session(g)

        def toque(tipo, pts): cdp.send('Input.dispatchTouchEvent', {'type': tipo, 'touchPoints': [{'x': x, 'y': y, 'id': i} for x, y, i in pts]})

        def desliza(x1, y1, x2, y2, pasos=12):
            toque('touchStart', [(x1, y1, 0)])
            for k in range(1, pasos + 1):
                toque('touchMove', [(x1 + (x2 - x1) * k / pasos, y1 + (y2 - y1) * k / pasos, 0)]); g.wait_for_timeout(16)
            toque('touchEnd', []); g.wait_for_timeout(250)

        ok(g.evaluate("document.body.classList.contains('cel')"), 'no se activa la vista de celular')
        g.evaluate(PON)
        ok(g.evaluate("dentro('#rmJugar')&&tocable('#rmJugar')"), 'bienvenida: «Jugar» no se ve entero')
        ok(g.evaluate("[...document.querySelectorAll('#home .rm-b')].every(e=>dentro(e)&&caja(e).y+caja(e).h<=caja('.rm-der').y+caja('.rm-der').h)"), 'bienvenida: algún botón queda cortado')
        g.evaluate("()=>{ $('cuentaChip').textContent='👥 Los Super Robots de 8.º B'; $('aJuegos').classList.remove('oculto'); $('salirChip').classList.remove('oculto'); $('cuentaChip').classList.remove('oculto'); $('btnPanel').classList.remove('oculto'); }")
        ok(g.evaluate("[$('cuentaChip'),$('aJuegos'),$('salirChip')].every(tocable)&&[$('cuentaChip'),$('aJuegos')].every(e=>dentro(e)&&caja(e).x+caja(e).w<=caja('.rm-der').x+4)&&caja('#cuentaChip').y+caja('#cuentaChip').h<=caja('.rm-islas').y"), 'bienvenida: la cuenta tapa otra cosa · '+g.evaluate(DIAG))
        g.evaluate("rmAlMapa(null)"); g.wait_for_timeout(200)
        ok(g.evaluate("dentro('#map .ow-mapa svg')&&dentro('#map .ow-ficha .big')"), 'mapa de islas: no cabe entero')
        g.evaluate("rmAlMapa('fabrica')"); g.wait_for_timeout(200)
        ok(g.evaluate("dentro('#map .ow-mapa svg')&&dentro('#map .ow-ficha .big')&&tocable('#map .ow-ficha .big')"), 'mapa de isla: no cabe entero')

        # --- nivel: arrastrar, deslizar y jugar tocando ---
        g.evaluate("()=>{ pon('b4',false); robotOf()[0]=[]; renderWorkspace(); }"); g.wait_for_timeout(200)
        ok(g.evaluate("dentro('#game')"), 'misión: el juego sale cortado')
        ok(g.evaluate("['#lvBack','#celMision','#celBloques','#btnHint','#btnPlay'].every(q=>dentro(q)&&tocable(q))"), 'misión: algún botón de arriba no se puede tocar')
        c = g.evaluate("caja('#celBloques')"); g.touchscreen.tap(c['cx'], c['cy']); g.wait_for_timeout(250)
        ok(g.evaluate("caja('#palette').h>150&&caja('#workspace').h>150&&caja('#workspace').w>200"), 'bloques: el editor queda muy chico')
        b = g.evaluate("caja(document.querySelector('#palette .blk'))"); s = g.evaluate("caja('#workspace')")
        desliza(b['x'] + 14, b['cy'], s['x'] + 60, s['y'] + 90)
        ok(g.evaluate("robotOf()[0].length") == 1, 'bloques: arrastrar con el dedo no pone el bloque')
        b = g.evaluate("caja(document.querySelectorAll('#palette .blk')[2])"); antes = g.evaluate("$('palette').scrollTop")
        desliza(b['x'] + 14, b['cy'], b['x'] + 16, max(60, b['cy'] - 120))
        ok(g.evaluate("$('palette').scrollTop") > antes + 20, 'bloques: la lista no se desliza con el dedo')
        ok(g.evaluate("robotOf()[0].length===1&&!drag&&!$('dragLayer').children.length") if g.evaluate("!!document.getElementById('dragLayer')") else g.evaluate("robotOf()[0].length===1&&!drag"), 'bloques: al deslizar se cayó un bloque')

        g.evaluate("pon('p2',false)")
        c = g.evaluate("caja('#btnPlay')"); g.touchscreen.tap(c['cx'], c['cy']); g.wait_for_timeout(500)
        ok(g.evaluate("playing&&$('level').classList.contains('cel-jugando')"), '▶ no pone el juego a pantalla completa')
        W, H = g.evaluate("[innerWidth,innerHeight]")
        ok(g.evaluate("dentro('#game')&&caja('#game').h>=Math.min(innerHeight,(innerWidth-104)*.6)-2"), 'jugando: el juego no usa toda la pantalla')
        d = g.evaluate("caja('.cel-btn[data-k=ArrowRight]')"); a = g.evaluate("caja('.cel-btn[data-k=ArrowUp]')")
        x0, y0 = g.evaluate("[players[0].x,players[0].y]")
        toque('touchStart', [(d['cx'], d['cy'], 0)]); g.wait_for_timeout(350)
        toque('touchStart', [(d['cx'], d['cy'], 0), (a['cx'], a['cy'], 1)]); g.wait_for_timeout(180)
        ok(g.evaluate("keysDown.has('ArrowRight')&&keysDown.has('ArrowUp')"), 'jugando: no se pueden apretar dos botones a la vez')
        ok(g.evaluate("players[0].x") > x0 + 20 and g.evaluate("players[0].y") < y0 - 5, 'jugando: caminar y saltar a la vez no funciona')
        toque('touchEnd', []); g.wait_for_timeout(120)
        ok(g.evaluate("keysDown.size===0"), 'jugando: una tecla queda pegada')
        # el pulgar izquierdo: vale toda la esquina y se desliza de → a ← sin levantar el dedo
        toque('touchStart', [(W * .34, H * .5, 0)]); g.wait_for_timeout(60)
        ok(g.evaluate("[...keysDown].join()") == 'ArrowRight', 'pulgar izquierdo: hay que atinarle al botón')
        iz = g.evaluate("caja('.cel-btn[data-k=ArrowLeft]')")
        for k in range(1, 9):
            toque('touchMove', [(W * .34 + (iz['cx'] - W * .34) * k / 8, H * .5 + (iz['cy'] - H * .5) * k / 8, 0)]); g.wait_for_timeout(16)
        ok(g.evaluate("[...keysDown].join()") == 'ArrowLeft', 'pulgar izquierdo: no se puede deslizar a ←')
        toque('touchMove', [(iz['cx'], iz['cy'] - 70, 0)]); g.wait_for_timeout(40)
        ok(g.evaluate("[...keysDown].join()") == 'ArrowLeft', 'pulgar izquierdo: si el dedo se corre, se suelta')
        toque('touchEnd', []); g.wait_for_timeout(60); ok(g.evaluate("keysDown.size===0"), 'pulgar izquierdo: tecla pegada')
        toque('touchStart', [(W * .6, H * .35, 0)]); g.wait_for_timeout(40); ok(g.evaluate("keysDown.size===0"), 'tocar el juego aprieta un botón'); toque('touchEnd', [])
        # ⚙ acomodar: el juego espera, el botón se mueve, se guarda y sigue sirviendo
        c = g.evaluate("caja('#celAjuste')"); g.touchscreen.tap(c['cx'], c['cy']); g.wait_for_timeout(80)
        t0 = g.evaluate("frame"); a = g.evaluate("caja('.cel-btn[data-k=ArrowUp]')"); g.wait_for_timeout(120)
        ok(g.evaluate("CEL.ajuste&&['#celMenos','#celMas','#celAntes','#celListo'].every(q=>dentro(q)&&tocable(q))"), '⚙: no se puede tocar algún botón de acomodar')
        desliza(a['cx'], a['cy'], a['cx'] - 90, a['cy'] - 110)
        n2 = g.evaluate("caja('.cel-btn[data-k=ArrowUp]')")
        ok(abs(n2['cx'] - a['cx'] + 90) < 6 and abs(n2['cy'] - a['cy'] + 110) < 6 and g.evaluate("keysDown.size===0"), '⚙: el botón no se queda donde lo dejan')
        g.evaluate("$('celMas').click()"); ok(g.evaluate("caja('.cel-btn[data-k=ArrowUp]').w") >= n2['w'], '⚙: + no agranda')
        g.evaluate("$('celListo').click()"); n2 = g.evaluate("caja('.cel-btn[data-k=ArrowUp]')")
        toque('touchStart', [(n2['cx'], n2['cy'], 0)]); g.wait_for_timeout(60)
        ok(g.evaluate("!CEL.ajuste&&keysDown.has('ArrowUp')&&!!localStorage.getItem('robomisiones_celular')"), '⚙: el botón movido no sirve o no se guarda'); toque('touchEnd', [])
        g.evaluate("()=>{ $('celAjuste').click(); $('celAntes').click(); $('celListo').click(); }"); g.wait_for_timeout(60)
        ok(abs(g.evaluate("caja('.cel-btn[data-k=ArrowUp]').cx") - a['cx']) < 3, '⚙: «Como venían» no los regresa')
        c = g.evaluate("caja('#celStop')"); g.touchscreen.tap(c['cx'], c['cy']); g.wait_for_timeout(250)
        ok(g.evaluate("!playing&&dentro('#btnPlay')"), '■ no detiene el juego')

        # --- todas las misiones: juego entero, botones dentro y sin taparse ---
        for tam_b in ([1, 1.3] if tam in (TAM[0], TAM[-1]) else [1]):
          g.evaluate("t=>{celGusto={t,p:{}}}", tam_b)
          ids = g.evaluate("LEVELS.filter(l=>!l.free&&!l.editor&&l.sol).map(l=>l.id)")
          for i in ids:
              g.evaluate("i=>pon(i,true)", i); g.wait_for_timeout(60)
              r = g.evaluate(r"""()=>{ celPad(); const B=[...document.querySelectorAll('.cel-btn')], R=B.map(caja), f=[];
                if(!dentro('#game')) f.push('juego cortado');
                if(!B.every(dentro)) f.push('botón fuera de la pantalla'); if(!B.every(tocable)) f.push('botón tapado');
                if(R.some(r=>r.w<44||r.h<44)) f.push('botón muy chico');
                for(let a=0;a<R.length;a++) for(let b=a+1;b<R.length;b++) if(encima(R[a],R[b])) f.push('botones encimados');
                const st=caja('#celStop'); if(R.some(r=>r.x<st.x+st.w&&st.x<r.x+r.w&&r.y<st.y+st.h)) f.push('tapa el ■');
                const hay=new Set(B.map(b=>b.dataset.k)); for(let p=0;p<(level.players||1);p++) for(const k of celTeclas(p)) if(!hay.has(k)) f.push('falta '+k);
                return [...new Set(f)]; }""")
              ok(not r, f'misión {i} (tamaño {tam_b}): ' + ', '.join(r))
              g.evaluate("()=>{ closeModal(); stopGame(); }")
          g.evaluate("()=>{celGusto={t:1,p:{}}}")

        # --- aventura, giro del celular y crear nivel ---
        g.evaluate("()=>{ rmAlMapa(null); $('btnAventura').click(); }"); g.wait_for_timeout(150)
        g.evaluate("[...document.querySelectorAll('#modal button,#modalCard button')].find(b=>/¡Empezar/.test(b.textContent)).click()"); g.wait_for_timeout(900)
        ok(g.evaluate("AV.on&&dentro('#celPausa')&&tocable('#celPausa')"), 'aventura: sin botón de pausa')
        g.evaluate("$('celPausa').click()"); ok(g.evaluate("AV.pausa&&dentro('#celStop')&&!document.querySelector('.cel-pad:not(.oculto)')"), 'aventura: en pausa no se puede salir')
        g.evaluate("$('celStop').click()"); ok(g.evaluate("!AV.on&&$('map').classList.contains('active')"), 'aventura: ■ no regresa al mapa')
        g.evaluate("$('btnFreeMap').click()"); g.wait_for_timeout(300)
        g.evaluate("()=>{ celVista('bloques'); document.querySelector('#edCrear [data-p=\"*\"]').click(); }"); g.wait_for_timeout(150)
        ok(g.evaluate("CEL.vista==='mision'&&dentro('#game')&&dentro('#celBorra')"), 'crear: al elegir la pieza no vuelve al nivel')
        n0 = g.evaluate("edDatos().map.join('').split('*').length"); c = g.evaluate("caja('#game')")
        g.touchscreen.tap(c['x'] + c['w'] * .3, c['y'] + c['h'] * .3); g.wait_for_timeout(200)
        ok(g.evaluate("edDatos().map.join('').split('*').length") == n0 + 1, 'crear: tocar el nivel no pone la pieza')
        g.evaluate("pon('p1',false)"); g.set_viewport_size({'width': h, 'height': w}); g.wait_for_timeout(300)
        ok(g.evaluate("!document.body.classList.contains('cel')&&dentro('.cel-gira .pill')&&tocable('.cel-gira .pill')"), 'parado: no sale el aviso de girar')
        g.evaluate("document.querySelector('.cel-gira .pill').click()"); ok(g.evaluate("getComputedStyle($('celGira')).display==='none'"), 'parado: «Seguir así» no quita el aviso')
        g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(300)
        ok(g.evaluate("document.body.classList.contains('cel')&&dentro('#game')"), 'al acostarlo otra vez no vuelve la vista')
        ctx.close()
        if tam == TAM[0]:   # computadora y tableta: nada nuevo a la vista
            for tactil, (a, b) in ((False, (1280, 720)), (True, (1024, 768))):
                ctx = nav.new_context(viewport={'width': a, 'height': b}, has_touch=tactil); g = ctx.new_page(); g.goto(URL); g.wait_for_timeout(900); g.evaluate(PON); g.evaluate("pon('p2',true)"); g.wait_for_timeout(200)
                ok(g.evaluate("!document.body.classList.contains('cel')&&![...document.querySelectorAll('.cel-seg,.cel-pad,.cel-salir,.cel-gira,.cel-crear,.cel-full')].some(e=>getComputedStyle(e).display!=='none')&&caja('.topbar').h>0"), f'{a}×{b}: la vista de celular aparece donde no debe')
                ctx.close()
        nav.close()
    return n[0], fallas


if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex:
        r = list(ex.map(prueba, TAM))
    malas = [f for _, fs in r for f in fs]
    for f in malas: print('✗', f)
    print(f'{sum(n for n, _ in r)} revisiones en {len(TAM)} tamaños de celular · {len(malas)} fallas')
    sys.exit(bool(malas))
