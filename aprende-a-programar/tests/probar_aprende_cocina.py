"""Aprende de 9.º (48-aprende-cocina.js): las 7 lecciones abren, cada ejercicio con bloques gana con su
solución (los que tienen azar, 12 veces seguidas), los programas «casi bien» (sin el concepto) no ganan,
los simuladores responden, la nota cuenta y «← Misiones» vuelve al mapa de Cocina Bot.
Uso: python tests/probar_aprende_cocina.py  (prueba src/index.html)"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
HTML = Path(__file__).resolve().parent.parent / "src" / "index.html"
LANZA = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
fallos = []
def ok(c, m):
    print(('✓ ' if c else '✗ ') + m)
    if not c: fallos.append(m)

# juega un ejercicio con su solución o con otra (malo: código JS que devuelve [programa J1, programa J2])
JUEGA = """([id,malo])=>{ GAME='cocina'; const lv=KAPR.find(l=>l.id===id); store.code[lv.id]=[[],[],[]];
  for(const x of lv.vars||[]) if(!store.vars.includes(x)) store.vars.push(x);
  const sol=malo?eval(malo)(lv):lv.sol;
  sol.forEach((pl,pi)=>pl.forEach((s,k)=>store.code[lv.id][pi].push({id:uid(),x:20,y:20+k*120,blocks:s.map(buildSpec)})));
  openLevel(lv,-2); closeModal(); startGame(); let f=0; for(;f<60*200&&!won&&!CO.perdio;f++){frame++; coUpdate();}
  const r={g:won,s:Math.round(f/6)/10,mem:lv.memoria?[coMemoria(0),coMemoria(1),lv.memoria]:0,q:CO.eq[0].quejas,r:players.length}; CO.perdio=false; closeModal(); stopGame(); return r; }"""
# programas casi bien: a cada uno le falta el concepto de la lección
# (kx_h3: con 3 a 7 clientes, adivinar «3» acierta una de cada 5 veces)
MALOS = {
    'x por y': ('kx_a1', "lv=>[[S(B('inicio'),...kT(7,3),...kD(0,11))]]"),
    'esperar mirando la olla': ('kx_a4', "lv=>[[S(B('inicio'),kRep(2,...kT(2,0),...kD(5,7),kG(),...kD(8,7)),kRep(2,...kJugo([0,4],[2,7],[8,7])))]]"),
    'copiar los golpes': ('kx_b1', "lv=>[[S(B('inicio'),...kT(2,0),...kD(6,7),kU(),kU(),kU(),kU(),kU(),kG(),...kD(12,0))]]"),
    'un solo repetir': ('kx_b2', "lv=>[[S(B('inicio'),kRep(3,...kT(0,2),...kD(4,7),kU(),kU(),kU(),kU(),kG(),...kD(14,4)))]]"),
    'las 6 papas seguidas': ('kx_b3', "lv=>[[S(B('inicio'),kRep(6,...kT(0,5),...kD(7,7)),kG(),...kD(14,3))]]"),
    'golpe fuera del bucle': ('kx_b4', "lv=>[[S(B('inicio'),kRep(2,kRep(3,...kT(1,0),...kD(4,0),kU(),kG(),...kD(7,7)),kG(),...kD(14,3)))]]"),
    'anotar siempre 1': ('kx_v1', "lv=>[[S(B('inicio'),B('siempre',{},[B('sisino',{},[...kT(3,7),...kD(9,7),B('v_chg',{v:'platos',n:0})],B('co_hay'),[kI(12,0),kPon('co_anotar','n',B('op_add',{a:0,b:1}))])]))]]"),
    'sin actualizar al llenar': ('kx_v2', "lv=>[[S(B('inicio'),KX.fija('humitas',3),kRep(11,kSi(KX.op('op_lt',kVar('humitas'),1),B('co_comprar',{i:'humita'})),...kT(5,7),KX.baja('humitas'),...kD(9,7)))]]"),
    'una variable para dos bandejas': ('kx_v3', "lv=>[[S(B('inicio'),KX.fija('humitas',5),kRep(10,KX.llena('humitas','humita'),B('sisino',{},kT(3,7),kEs('humita'),kT(5,0)),KX.baja('humitas'),...kD(9,7)))]]"),
    'sin contar platos': ('kx_v4', "lv=>{const s=coCopia(lv.sol); const t=JSON.stringify(s).replace('\"v\":\"platos\",\"n\":1','\"v\":\"platos\",\"n\":0'); return JSON.parse(t);}"),
    'cobrar solo el precio': ('kx_o1', "lv=>[[S(B('inicio'),KX.siempre(KX.rep(B('co_cant'),...kT(4,7),...kD(9,7)),kI(12,0),kPon('co_cobrar','n',KX.op('op_mul',B('co_precio'),1))))]]"),
    'vuelto = paga − precio': ('kx_o2', "lv=>[[S(B('inicio'),KX.siempre(KX.rep(B('co_cant'),...kT(4,7),...kD(9,7)),kI(12,0),kPon('co_vuelto','n',KX.op('op_sub',B('co_pago'),B('co_precio')))))]]"),
    'precio × (cantidad + propina)': ('kx_o3', "lv=>[[S(B('inicio'),KX.siempre(KX.rep(B('co_cant'),...kJugo([0,5],[4,7],[9,7])),kI(12,0),kPon('co_cobrar','n',KX.op('op_mul',B('co_precio'),KX.op('op_add',B('co_cant'),B('co_propina'))))))]]"),
    'vuelto sin la propina': ('kx_o4', "lv=>[[S(B('inicio'),KX.siempre(KX.rep(B('co_cant'),...kJugo([0,5],[4,7],[9,7])),kI(12,0),kPon('co_vuelto','n',KX.op('op_sub',B('co_pago'),kMul()))))]]"),
    'sin avisar': ('kx_m1', "lv=>[[S(B('inicio'),...kJugo([0,5],[3,7],[7,4]))],lv.sol[1]]"),
    'sin responder «siguiente»': ('kx_m2', "lv=>[lv.sol[0],[S(B('msg_hat',{m:'listo'}),...kT(7,4),...kD(12,0))]]"),
    'queso a todos los bolones': ('kx_m3', "lv=>[lv.sol[0],[S(B('msg_hat',{m:'queso'}),kSi(kEs('bolon'),...kT(14,4),...kD(7,4)),...kT(7,4),...kD(11,0),KX.env('siguiente'))]]"),
    'un «si» por plato (no cabe)': ('kx_m4', "lv=>[lv.sol[0],[S(B('msg_hat',{m:'queso'}),...['bolon','locro','humita'].map(d=>kSi(KX.op('op_and',kEs(d),KX.no(B('co_alerg'))),...kT(14,4),...kD(7,4))),...kT(7,4),...kD(11,0),KX.env('siguiente'))]]"),
    'licuar 6 veces': ('kx_h1', "lv=>[[S(B('inicio'),kRep(2,...kT(0,4),...kD(5,7),kRep(6,kU()),kG(),...kD(12,0)))]]"),
    'esperar 5': ('kx_h2', "lv=>[[S(B('inicio'),kRep(3,...kT(2,0),...kD(6,7),kW(5),kG(),...kD(12,0)))]]"),
    'repetir 3 clientes': ('kx_h3', "lv=>[[S(B('inicio'),kRep(3,...kT(0,4),...kD(4,7),kHasta(KX.op('op_gt',B('co_espesor'),80),kU()),kG(),...kD(9,7),KX.sube('platos')),kI(14,3),kPon('co_anotar','n',kVar('platos')))]]"),
    'esperar 4 para todo': ('kx_h4', "lv=>[[S(B('inicio'),B('siempre',{},[B('sisino',{},[...kT(0,4),...kD(4,7),kRep(6,kU()),kG()],kEs('jugo'),[...kT(5,0),...kD(7,7),kW(4),kG()]),...kD(10,7)]))]]"),
    'copiar cada mesa': ('kx_f1', "lv=>[[S(B('inicio'),...[3,8,12].flatMap(x=>[...kT(7,0),...kD(x,7)]))]]"),
    'copiar cada pedido': ('kx_f2', "lv=>[[S(B('inicio'),...[2,4,1,3].flatMap(n=>[kRep(n,...kT(3,7),...kD(10,7)),kU()]))]]"),
    'llamar 6 veces': ('kx_f3', "lv=>[[KX.def('servir mesa',...kT(7,0),KX.irX(KX.val(),7),kS()),S(B('inicio'),...[2,4,6,8,10,12].map(n=>KX.con('servir mesa',n)))]]"),
    'copiar los jugos': ('kx_f4', "lv=>[[S(B('inicio'),...[2,6,10].flatMap(x=>kJugo([2,0],[4,0],[x,7]))),lv.sol[0][1]]]"),
}

with sync_playwright() as p:
    b = p.chromium.launch(**LANZA); pg = b.new_page(viewport={'width': 1366, 'height': 800}); err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(HTML.as_uri() + '?juego=cocina'); pg.wait_for_timeout(600)
    pg.click('#btnAprende'); pg.wait_for_timeout(200)
    lecs = pg.eval_on_selector_all('#aprLista [data-lec]', 'e=>e.map(x=>x.dataset.lec)')
    ok(lecs == ['kl_xy', 'kl_bucle', 'kl_var', 'kl_ope', 'kl_msg', 'kl_hasta', 'kl_fun'], f'el botón 📘 Aprende del mapa de Cocina abre las 7 lecciones de 9.º: {lecs}')
    for lec in lecs:
        pg.click(f'#aprLista [data-lec="{lec}"]')
        for k in range(5): pg.click(f'#aprPags [data-p="{k}"]'); pg.wait_for_timeout(40)
        niv = len(pg.query_selector_all('.apr-nivel'))
        pg.click('#aprPags [data-p="2"]'); n = len(pg.query_selector_all('.apr-tej'))
        ok(n == 4 and niv >= 3, f'{lec}: 5 pestañas, {n} ejercicios con bloques y {niv} niveles para practicar')
    rep = pg.evaluate("""()=>{ const ids=[...Object.values(GAMES).flatMap(g=>g.levels.map(l=>l.id)),...KAPR.map(l=>l.id),...BAPR.map(l=>l.id)]; return ids.filter((x,i)=>ids.indexOf(x)!==i); }""")
    ok(not rep, f'ningún id de nivel se repite entre juegos y ejercicios {rep}')
    faltan = pg.evaluate("""()=>{ const F=[]; const ver=(l,b)=>{ if(!Array.isArray(b)) return; const [t,,b1,c,b2,ab]=b; if(!l.blocks.includes(t)) F.push(l.id+':'+t); (b1||[]).forEach(x=>ver(l,x)); (b2||[]).forEach(x=>ver(l,x)); if(c) ver(l,c); for(const k in ab||{}) ver(l,ab[k]); };
      for(const l of KAPR) for(const pl of l.sol) for(const s of pl) s.forEach(x=>ver(l,x)); return F; }""")
    ok(not faltan, f'cada solución usa solo bloques que el alumno tiene en ese ejercicio {faltan}')
    for i in pg.evaluate("KAPR.map(l=>l.id)"):
        azar = pg.evaluate("i=>{const l=KAPR.find(x=>x.id===i); return !!(l.azar||l.licua||l.coc);}", i)
        R = [pg.evaluate(JUEGA, [i, None]) for _ in range(12 if azar else 1)]
        g = sum(r['g'] for r in R); mem = R[0]['mem']
        ok(g == len(R), f"{i} gana {g}/{len(R)} con su solución ({max(r['s'] for r in R)} s" + (f", memoria {max(mem[:2])}/{mem[2]}" if mem else '') + ')')
    for nom, (i, js) in MALOS.items():
        azar = i[3] in 'vomh'
        R = [pg.evaluate(JUEGA, [i, js]) for _ in range(10 if azar else 1)]; g = sum(r['g'] for r in R)
        ok(g <= (6 if i == 'kx_h3' else 1 if azar else 0), f'{i} «{nom}» no gana ({g}/{len(R)})')
    # «pide»: ganar sin el concepto avisa y no cuenta
    ok(not pg.evaluate(JUEGA, ['kx_v2', "lv=>[[S(B('inicio'),kRep(3,...kT(5,7),...kD(9,7)),kRep(2,B('co_comprar',{i:'humita'}),kRep(4,...kT(5,7),...kD(9,7))))]]"])['g'], 'kx_v2 sin variable: sirve todo, pero el ejercicio pide «cambiar»')

    # simuladores
    def sim(lec):
        pg.evaluate("l=>{abrirAprende(l); aprIrA('prueba');}", lec); pg.wait_for_timeout(60)
    res = lambda: pg.inner_text('.apr-sim .apr-res')
    sim('kl_xy')
    xy = pg.evaluate("()=>{ const c=[...document.querySelectorAll('.kx-plano i')], k=c.findIndex(x=>x.textContent&&x.textContent!=='🤖'); return [k%7, 6-Math.floor(k/7)]; }")
    pg.fill('#kxX', str(xy[1])); pg.fill('#kxY', str(xy[0])); pg.click('#kxGo'); pg.wait_for_timeout(2200); mal = res()
    pg.fill('#kxX', str(xy[0])); pg.fill('#kxY', str(xy[1])); pg.click('#kxGo'); pg.wait_for_timeout(2200)
    ok('Cambiaste la x por la y' in mal and res().startswith('✓'), f'simulador de coordenadas: {mal} → {res()}')
    sim('kl_bucle'); pg.click('#kxGo'); pg.wait_for_timeout(4600); ok('15 golpes' in res(), 'simulador de bucles: ' + res())
    sim('kl_var')
    for a in ['sirve', 'baja', 'sube'] * 3 + ['llena', 'fija', 'ver']: pg.click(f'[data-a="{a}"]')
    ok(res().startswith('✓'), 'simulador de variables: ' + res())
    pg.click('[data-a="sirve"]'); pg.click('[data-a="ver"]'); ok(res().startswith('✗'), 'si no actualiza la variable, lo dice')
    sim('kl_ope'); bien = 0
    for _ in range(8):
        k = pg.evaluate("()=>{const t=document.querySelector('#kxQ').textContent; return t.includes('vuelto')?3:t.includes('con propina')?1:0;}")
        for j in range(5):
            pg.click(f'.kx-col button >> nth={j}'); bien += res().startswith('✓') == (j == k)
        pg.click('#kxN')
    ok(bien == 40, f'simulador de operaciones: solo la cuenta correcta sirve ({bien}/40)')
    sim('kl_msg'); v = []
    for d in ['bolon', 'locro', 'encebollado']:
        for a in [False, True]: pg.select_option('#kxD', d); pg.set_checked('#kxA', a); v.append('le pone queso' in pg.inner_text('.kx-log'))
    ok(v == [True, False, True, False, False, False], f'simulador de lógica: {v}')
    pg.select_option('#kxO', 'o'); ok(True if pg.inner_text('.kx-fin') else False, 'cambiar «y» por «o» recalcula')
    sim('kl_hasta')
    for _ in range(3): pg.click('[data-m="has"]'); pg.wait_for_function("!document.querySelector('[data-m=has]').disabled", timeout=9000)
    ok(pg.inner_text('#kxH') == '3/3', 'simulador «hasta que»: siempre a tiempo ' + pg.inner_text('#kxH'))
    sim('kl_fun'); pg.click('[data-n="3"]'); m1 = res(); pg.click('#kxM'); pg.click('[data-n="3"]'); ok(m1.startswith('✗') and '3 × 2 = 6' in res(), 'simulador de bloques con valor: ' + res())

    # ganar desde la lección: cuenta para la nota y vuelve
    pg.evaluate("store.done={}; store.code={}; abrirAprende('kl_xy'); aprIrA('ejercicios')")
    pg.click('.apr-tej >> nth=0'); pg.wait_for_timeout(300); pg.evaluate("closeModal()")
    est = pg.evaluate("[GAME, level.id, $('lvBack').textContent, players.length]")
    ok(est == ['cocina', 'kx_a1', '← Lección', 1], f'el ejercicio abre en la cocina con un robot: {est}')
    pg.evaluate("""()=>{ const lv=level; lv.sol.forEach((pl,pi)=>pl.forEach((s,k)=>codeFor(lv)[pi].push({id:uid(),x:20,y:20+k*120,blocks:s.map(buildSpec)}))); openLevel(lv,-2); closeModal(); startGame(); for(let f=0;f<60*60&&!won;f++){frame++; coUpdate();} }""")
    pg.wait_for_timeout(1500)
    ok('Volver a la lección' in pg.inner_text('#modal'), 'al ganar sale «📘 Volver a la lección»')
    pg.click('#modal button:has-text("Siguiente ejercicio")'); pg.wait_for_timeout(200); ok(pg.evaluate("level.id") == 'kx_a2', '«Siguiente ejercicio →» abre el 2')
    pg.evaluate("closeModal()"); pg.click('#lvBack'); pg.wait_for_timeout(200)
    ok('bloques 1/4' in pg.inner_text('#aprNota'), 'el ejercicio ganado suma a la nota: ' + pg.inner_text('#aprNota').replace('\n', ' '))
    # test: responder bien todas las preguntas de las 7 lecciones da la mitad de la nota que corresponde
    notas = pg.evaluate("""()=>{ const D=aprDatos(); for(const l of LECCIONES_CO) l.ejercicios.forEach((e,i)=>{ D.t[l.id+':'+(i+1)]=1; D.ok[l.id+':'+(i+1)]=1; }); return LECCIONES_CO.map(l=>aprNota(l).nota); }""")
    ok(notas[0] == 6.7 and set(notas[1:]) == {5.6}, f'nota sobre 10 con 5 preguntas y 4 ejercicios: {notas}')
    apr = pg.evaluate("calcResumen().apr"); ok('kl_xy' in apr and 'kl_fun' in apr, f'las notas viajan con el progreso del grupo: {apr}')
    csv = pg.evaluate("r=>notasCSV([{nombre:'G',integrantes:[{nombre:'A',usuario:'a'}],resumen:{apr:r}}])", apr)
    ok('Aprende Cocina Bot Coordenadas' in csv and 'Aprende Brawl Bots' not in csv, 'el CSV del profe trae las columnas de Cocina Bot (y no las de Brawl Bots si nadie las usa)')
    pg.click('#aprBack'); pg.wait_for_timeout(200)
    ok(pg.evaluate("document.querySelector('.screen.active').id") == 'map' and pg.evaluate("GAME") == 'cocina', '«← Misiones» vuelve al mapa de Cocina Bot')
    # los otros Aprende siguen igual, y los niveles para 2 siguen con dos robots
    pg.evaluate("abrirAprende()"); pg.wait_for_timeout(100); ocho = len(pg.query_selector_all('#aprLista [data-lec]')); atras = pg.inner_text('#aprBack')
    pg.evaluate("abrirAprende('brawl')"); pg.wait_for_timeout(100)
    ok(ocho == 8 and atras == '← Inicio' and len(pg.query_selector_all('#aprLista [data-lec]')) == 5, 'los Aprende de 8.º (8 lecciones) y de 10.º (5) siguen igual')
    ok(pg.evaluate("()=>{GAME='cocina'; coLoad(KLEVELS.find(l=>l.id==='ck2a')); return players.length;}") == 2, 'las misiones de Cocina siguen con dos robots')
    ok(pg.evaluate("aprFichasTodas('cocina')") == 7, 'las 7 fichas de 9.º se arman para imprimir')
    ok(not err, 'sin errores en la página: ' + '; '.join(err[:3]))
    b.close()
print(f'\n{len(fallos)} fallos')
raise SystemExit(1 if fallos else 0)
