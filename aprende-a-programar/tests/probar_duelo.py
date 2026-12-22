"""Código de duelo de Brawl Bots (45-duelo.js): exportar, leer, rechazar códigos malos y jugar contra el
programa de otro grupo. Uso: python tests/probar_duelo.py  (prueba src/index.html)"""
import os, sys, base64, json
from pathlib import Path
from playwright.sync_api import sync_playwright
HTML = Path(__file__).resolve().parent.parent / "src" / "index.html"
LANZA = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
fallos=[]
def ok(c,m):
    print(('✓ ' if c else '✗ ')+m)
    if not c: fallos.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(**LANZA); pg=b.new_page(viewport={'width':1400,'height':860}); err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(HTML.as_uri()+'?juego=brawl'); pg.wait_for_timeout(600)
    # grupo A: programa de estados en el Jugador 1, exporta
    cod=pg.evaluate("""()=>{GAME='brawl'; const L=GAMES.brawl.levels, i=L.findIndex(l=>l.id==='bp4'); const R=robotOf(); R[0]=BSOL_ESTADOS.map((s,k)=>({id:uid(),x:20,y:20,blocks:s.map(buildSpec)})); R[1]=[]; R[2]=[];
      if(!store.vars.includes('modo')) store.vars.push('modo'); store.duelo={rival:'j2'}; openLevel(L[i],i); closeModal(); return duExportar(0,'Rayo <b>azul</b>!!').codigo;}""")
    ok(cod.startswith('DUELO-'), f'código creado ({len(cod)} letras)')
    r=pg.evaluate("c=>{const r=duLeer(c); return {n:r.n, k:r.pilas.length}}", cod)
    ok(r['n']=='Rayo bazulb', f"nombre limpio: {r['n']}")
    # códigos malos
    for malo,que in [(cod[:-3]+'000','suma'),('hola','formato'),(cod.replace('DUELO-','DUELO-A'),'cambiado')]:
        e=pg.evaluate("c=>{try{duLeer(c);return '';}catch(e){return e.message}}", malo); ok(bool(e), f'rechaza código {que}: {e}')
    # bloque que no es de brawl
    payload=base64.b64encode(json.dumps({'j':'brawl','v':1,'n':'x','s':[[['saltar',{}]]]}).encode()).decode()
    e=pg.evaluate("p=>{const c='DUELO-'+p+'-'+duSuma(p); try{duLeer(c);return '';}catch(e){return e.message}}", payload); ok('bloque' in e, 'rechaza bloque de otro juego: '+e)
    # grupo B carga el código en otra PC (memoria limpia del rival) y juega el duelo
    res=pg.evaluate("""c=>{const R=robotOf(); R[2]=[]; const j2antes=JSON.stringify(R[1]); duCargar(duLeer(c)); const L=GAMES.brawl.levels, i=L.findIndex(l=>l.id==='bp4');
      R[0]=BSOL_DUELO.map(s=>({id:uid(),x:20,y:20,blocks:s.map(buildSpec)}));
      openLevel(L[i],i); closeModal(); startGame(); const nombres=players.map(p=>p.name+':'+p.i);
      let vioModo=false; for(let f=0;f<60*300&&!won;f++){frame++; brUpdate(); if(players.some(p=>p.otro&&p.vars.modo)) vioModo=true;}
      return {rival:duRival(), nombres, vioModo, won, ronda:BR.ronda, j2igual:JSON.stringify(R[1])===j2antes, panel:!!document.querySelector('[data-dux=sale]')}}""", cod)
    print(res)
    ok(res['rival']=='otro' and any('Rayo' in n and n.endswith(':2') for n in res['nombres']), 'el rival usa el programa del otro grupo (hoja 2)')
    ok(res['vioModo'], 'el programa cargado corre (su variable modo cambia)')
    ok(res['won'], 'el duelo termina')
    ok(res['j2igual'], 'el programa del Jugador 2 no se borró')
    ok(res['panel'], 'la misión muestra los botones del código')
    pg.wait_for_timeout(900); pg.evaluate("closeModal(); stopGame(); renderMission()"); pg.wait_for_timeout(200)
    pg.click('[data-dux=sale]'); pg.wait_for_timeout(200); pg.fill('#duNom','Trueno'); ok('DUELO-' in pg.input_value('#duCod'), 'la ventana «Compartir» muestra el código')
    pg.evaluate("closeModal()"); pg.click('[data-du=practica]'); pg.wait_for_timeout(100)
    n=pg.evaluate("players.filter(p=>p.practica).length"); ok(n==1,'con «robot de práctica» juega la IA')
    print('errores JS:',err); ok(not err,'sin errores de JavaScript')
    print(f'\nPruebas del código de duelo que fallan: {len(fallos)}')
    sys.exit(1 if fallos else 0)
