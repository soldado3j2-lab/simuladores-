"""Cocina Bot (47-cocina.js): programas «casi bien» que NO deben ganar, duelo con cada rival y código de duelo,
y que ningún id de nivel se repita entre juegos (el progreso se guarda por id).
Uso: python tests/probar_cocina.py  (prueba src/index.html)"""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
HTML = Path(__file__).resolve().parent.parent / "src" / "index.html"
LANZA = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
fallos = []
def ok(c, m):
    print(('✓ ' if c else '✗ ') + m)
    if not c: fallos.append(m)
AYUDA = """()=>{store.sound=false;
 window.cargar=(id,sol)=>{const L=KLEVELS,i=L.findIndex(l=>l.id===id),lv=L[i],R=robotOf(); R[0]=[];R[1]=[]; store.code[id]=[[],[],[]]; for(const v of lv.vars||[]) if(!store.vars.includes(v)) store.vars.push(v);
   (sol||lv.sol).forEach((pl,pi)=>pl.forEach((s,k)=>{const st={id:uid(),x:20,y:20+k*150,blocks:s.map(buildSpec)}; (usesRobot(lv)?R[pi]:store.code[id][pi]).push(st);})); openLevel(lv,i); closeModal();};
 window.gana=(id,cambia,n)=>{const sol=cambia?JSON.parse(JSON.stringify(KLEVELS.find(l=>l.id===id).sol),(k,v)=>cambia(v)):null; let g=0;
   for(let k=0;k<n;k++){cargar(id,sol); startGame(); for(let f=0;f<60*200&&!won&&!CO.perdio;f++){frame++;coUpdate();} if(won) g++; playing=false; won=false;} return g;};
 window.es=(v,t)=>Array.isArray(v)&&v[0]===t;}"""
CASI = [  # (qué hace mal, nivel, cambio en la solución)
    ("esperar un tiempo fijo en la olla", "ck7b", "v=>es(v,'hasta')&&v[3][0]==='co_listo'?['esperar',{n:5}]:v"),
    ("licuar siempre 6 veces", "ck7a", "v=>es(v,'hasta')?['repetir',{n:6},v[2],null,null,null]:v"),
    ("queso sin mirar al alérgico", "ck6b", "v=>es(v,'op_and')?v[5].a:v"),
    ("queso solo en el bolón", "ck6b", "v=>es(v,'op_or')?v[5].a:v"),
    ("llenar la bandeja cada vez", "ck4b", "v=>es(v,'op_lt')?['op_lt',{a:0,b:1}]:v"),
    ("sumar en vez de multiplicar", "ck5a", "v=>es(v,'op_mul')?['op_add',...v.slice(1)]:v"),
    ("cobrar sin la propina", "ck5j", "v=>es(v,'co_propina')?['op_add',{a:0,b:0}]:v"),
    ("no esperar en la puerta", "ck2b", "v=>es(v,'esperar')?['esperar',{n:0}]:v"),
    ("sacar el choclo antes de tiempo", "ck6a", "v=>es(v,'esperar')?['esperar',{n:1}]:v"),
]
with sync_playwright() as p:
    b = p.chromium.launch(**LANZA); pg = b.new_page(viewport={'width': 1400, 'height': 860}); err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(HTML.as_uri() + '?juego=cocina'); pg.wait_for_timeout(600); pg.evaluate(AYUDA)
    rep = pg.evaluate("()=>{const v={},d=[]; for(const g in GAMES) for(const l of [...GAMES[g].levels,GAMES[g].free]){if(l.id in v) d.push(l.id); v[l.id]=g;} return d;}")
    ok(not rep, f'ningún id de nivel se repite entre juegos {rep}')
    for i in pg.evaluate("KLEVELS.filter(l=>l.noKeys&&!l.duel).map(l=>l.id)"):
        g = pg.evaluate(f"gana('{i}',null,8)"); ok(g == 8, f'{i}: la solución gana {g} de 8')
    for que, i, fn in CASI:
        g = pg.evaluate(f"gana('{i}',{fn},12)"); ok(g <= 3, f'{i}: «{que}» gana {g} de 12')
    r = pg.evaluate("""()=>{cargar('ckduelo'); const cod=duExportar(0,'Olla feliz').codigo; const sim=()=>{startGame(); const n=players[1].name; for(let f=0;f<6000&&!won;f++){frame++;coUpdate();} const s=CO.eq.map(e=>e.serv), w=won; stopGame(); return {n,s,w};};
      const j2=sim(); robotOf()[1]=[]; const pra=sim(); duCargar(duLeer(cod)); const otro=sim(); let e=''; GAME='brawl'; try{duLeer(cod);}catch(x){e=x.message;} GAME='cocina'; return {j2,pra,otro,e,brawl:store.duelo||null};}""")
    ok(r['j2']['w'] and r['j2']['n'] == 'J2' and r['j2']['s'][0] == r['j2']['s'][1] > 10, f"duelo con el mismo programa: empate {r['j2']['s']}")
    ok(r['pra']['n'] == 'Robot de práctica' and r['pra']['s'][1] > 8, f"si el Jugador 2 no tiene programa juega el robot de práctica {r['pra']['s']}")
    ok(r['otro']['n'] == 'Olla feliz' and r['otro']['s'][1] > 10, f"código de duelo de otro grupo {r['otro']['s']}")
    ok('Brawl' in r['e'] and r['brawl'] is None, 'el código de Cocina no entra en Brawl Bots ni cambia su rival')
    ok(not err, f'sin errores de JavaScript {err}')
    b.close()
print(f'\nPruebas de Cocina Bot que fallan: {len(fallos)}'); sys.exit(1 if fallos else 0)
