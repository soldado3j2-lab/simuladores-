"""
Genera el PDF «Code Island · Qué enseña cada nivel» (guía para el profesor).

Lee los niveles directamente del juego (src/index.html): qué bloques aparecen por
primera vez en cada nivel, las estaciones 🧩 y qué conceptos (eventos, bucles,
si / si no, sensores, lógica, variables, funciones…) usa la solución de ejemplo.
Así el PDF siempre coincide con los niveles de verdad: córrelo después de cambiar niveles.

Uso:
    python tools/guia_niveles.py            # deja el PDF en entregas/ (no se sube a git)

El PDF NO se publica en GitHub Pages: se lo entrega al profesor en privado.
Variables opcionales: CHROME_PATH=/ruta/a/chrome
"""
import os, re, html, pathlib
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "entregas" / "Code-Island-que-ensena-cada-nivel.pdf"

EXTRAER = r"""()=>{GAME='robo';
 const nom=t=>DEFS[t]?blockText(t).replace(/\s*\(\s*\)\s*/g,' … ').replace(/\s+/g,' ').trim():t;
 const cat=t=>DEFS[t]?CATS[DEFS[t].cat].name:'';
 const txt=h=>{const e=document.createElement('div');e.innerHTML=h||'';return e.textContent.trim();};
 const W=GAMES.robo.worlds;
 const lv=GAMES.robo.levels.filter(l=>!l.free).map(l=>{
   let tipos=[]; try{ tipos=[...tiposDe((l.sol||[]).flatMap(pl=>(pl||[]).map(s=>({blocks:s.map(buildSpec)}))))]; }catch(e){ tipos=['ERR '+e.message]; }
   return {id:l.id,world:l.world,label:etiquetaNivel(l),title:l.title,goal:txt(l.goal),nuevos:(l.newBlocks||[]).map(nom),
     estaciones:(l.stations||[]).map(s=>({t:txt(s.titulo||''),b:(s.blocks||[]).map(nom)})).filter(s=>s.t||s.b.length),
     tipos, sol:tipos.filter(t=>DEFS[t]).map(t=>({t,n:nom(t),c:cat(t)})), concepto:(PROG_CONCEPTO[l.world]||{}).que||'', chips:l.chips||[],
     quitar:(l.quitar||[]).map(nom), desde:!!l.propio};});
 const mundos=[...new Set(lv.map(l=>l.world))].map(w=>({id:w,name:(W[w]||{}).name||w,n:(W[w]||{}).n}));
 const defs={}; for(const t in DEFS) defs[t]={n:nom(t),c:cat(t),cat:DEFS[t].cat,bool:!!DEFS[t].bool,rep:!!DEFS[t].rep};
 return {mundos,lv,defs};}"""

PIE = '<div style="font-size:8px;width:100%;text-align:center;color:#6b5a48">Code Island · Qué enseña cada nivel · página <span class="pageNumber"></span> de <span class="totalPages"></span></div>'


def armar_html(d):
    D=d['defs']; e=html.escape
    D['v_get']['n']='(tu variable)'; D['f_param']['n']='(parámetro del bloque)'
    # conceptos de programación (en orden de la escalera)
    CON=[
     ('ev','Eventos','«al presionar tecla», «al hacer clic en ▶»','#E0A100',lambda t:t in('tecla','inicio','ev_golpe')),
     ('ti','Tiempo (esperar)','«esperar … segundos»','#C77D0A',lambda t:t=='esperar'),
     ('ms','Mensajes','enviar / al recibir mensaje','#B5651D',lambda t:t in('msg_send','msg_hat')),
     ('bu','Bucles (repetir, por siempre)','repetir N veces · por siempre','#D9822B',lambda t:t in('repetir','siempre')),
     ('si','Condicional «si» (if)','si ⟨condición⟩ entonces','#2E86C1',lambda t:t=='si'),
     ('ss','«si… si no» (if / else)','si ⟨condición⟩ entonces / si no','#1B4F9C',lambda t:t=='sisino'),
     ('se','Sensores (preguntas)','¿toco el suelo?, ¿toco pared?, ¿llevo objeto?…','#3AA0A8',lambda t:D.get(t,{}).get('cat')=='se' and D[t]['bool']),
     ('lo','Lógica (y, o, no)','… y … · … o … · no …','#2E9E5B',lambda t:t in('op_and','op_or','op_not')),
     ('co','Comparaciones (<, >, =)','… < … · … > … · … = …','#5B8C2A',lambda t:t in('op_lt','op_gt','op_eq')),
     ('ha','Repetir hasta que (while)','repetir hasta que ⟨condición⟩','#A0522D',lambda t:t=='hasta'),
     ('va','Variables','mi energía, gemas, código, tus propias variables','#E2721C',lambda t:t in('v_set','v_chg','v_get','pw_energia','pw_gemas','pw_codigo') ),
     ('vp','Crear tu propia variable','fijar / cambiar tu variable','#C0392B',lambda t:t in('v_set','v_chg')),
     ('op','Operaciones (+ − × azar)','… + … · … − … · … × …','#8E44AD',lambda t:t in('op_add','op_sub','op_mul','op_rand')),
     ('fn','Funciones (bloques propios)','definir bloque · usar bloque','#D63384',lambda t:t in('f_def','f_call','f_defp','f_callp')),
     ('fp','Funciones con parámetro','bloque propio con «valor»','#9B1D5E',lambda t:t in('f_defp','f_callp','f_param')),
    ]
    def conceptos(tipos): return [c for c in CON if any(c[4](t) for t in tipos)]
    def tag(c,small=False): return f'<span class="tag{" s" if small else ""}" style="background:{c[3]}">{e(c[1])}</span>'
    ESC={'pradera':('Eventos, secuencia y parámetros','¿Qué hace mi robot cuando aprieto una tecla?'),
     'cueva':('Tiempo, estados y mensajes','¿Cómo hago que algo pase después o que quede encendido?'),
     'hielo':('Bucles: repetir y por siempre','¿Cómo evito repetir los mismos bloques?'),
     'fabrica':('Condicionales «si» y «si… si no» con sensores','¿Cómo decide mi robot solo?'),
     'npc':('Lógica y comparaciones: y, o, no, <, >','¿Y si hay dos condiciones a la vez?'),
     'desierto':('Repetir hasta que (bucle con condición)','¿Cómo repito hasta lograr algo?'),
     'neon':('Variables y operaciones','¿Cómo recuerda y cuenta mi robot?'),
     'cielo':('Funciones: bloques propios con parámetro','¿Cómo creo mis propias habilidades?')}
    TIPO={'Nivel 1':'Presenta lo nuevo con estaciones 🧩 guiadas (empieza vacío)','Nivel 2':'Practica sin ayuda (empieza vacío)'}
    def nomb(t): return D[t]['n'] if t in D else t
    def chip(t,nuevo=False): 
        c=D.get(t,{}).get('cat','')
        return f'<span class="blk c-{c}{" nuevo" if nuevo else ""}">{e(nomb(t))}</span>'
    # primera aparición
    visto=set(); primera={}
    orden=sorted(d['lv'],key=lambda l:'👑👑' in l['label'])   # las revanchas se juegan al final: no cuentan como «primera vez»
    for l in orden:
        l['nuevo']=[t for t in l['tipos'] if t in D and t not in visto]
        for t in l['tipos']:
            if t not in visto: visto.add(t)
        for c in conceptos(l['tipos']):
            primera.setdefault(c[0],l)
    mund={m['id']:m['name'] for m in d['mundos']}
    out=[]
    out.append('''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><style>
    @page{size:A4 landscape;margin:12mm 12mm 14mm}
    body{font-family:"Baloo 2","Segoe UI",Arial,sans-serif;color:#3B2618;font-size:10.5pt;line-height:1.35}
    h1{font-size:30pt;margin:0 0 4mm}h2{font-size:17pt;margin:0 0 2mm;border-bottom:2px solid #3B2618;padding-bottom:1mm}
    h3{font-size:12.5pt;margin:4mm 0 2mm}
    .pag{page-break-before:always}
    .portada{height:170mm;display:flex;flex-direction:column;justify-content:center;padding:0 20mm;background:#FBF4E4;border:3px solid #3B2618;border-radius:6mm}
    .portada p{font-size:14pt;max-width:220mm}
    table{border-collapse:collapse;width:100%;page-break-inside:auto}tr{page-break-inside:avoid}
    th,td{border:1px solid #CDBB98;padding:1.6mm 2mm;vertical-align:top;text-align:left}
    th{background:#EADBB8;font-size:9.5pt}
    td.niv{white-space:nowrap;font-weight:700;width:24mm}
    .tag{display:inline-block;color:#fff;border-radius:3mm;padding:.2mm 2.2mm;margin:.4mm .6mm .4mm 0;font-size:8.6pt;font-weight:700}
    .tag.s{font-size:8pt}
    .blk{display:inline-block;border-radius:2mm;padding:.1mm 1.8mm;margin:.3mm .5mm .3mm 0;font-size:8.6pt;color:#fff;background:#888}
    .blk.nuevo{outline:2px solid #FF2D55;outline-offset:0}
    .c-ev{background:#E0A100}.c-co{background:#E68A00}.c-se{background:#3D98C9}.c-op{background:#3FA34D}.c-va{background:#E2721C}.c-mo{background:#4C78D6}.c-ac{background:#0E9E7A}.c-lo{background:#8059C9}.c-fn{background:#D63384}
    .isla{background:#FBF4E4;border-left:3mm solid #3B2618;padding:2mm 4mm;margin:0 0 3mm}
    .isla b{font-size:12pt}.peq{font-size:9pt;color:#6b5a48}.est{font-size:9pt;margin-top:1mm}
    .est li{margin:.3mm 0}
    ul{margin:1mm 0 0 5mm;padding:0}
    .ley span{margin-right:3mm}
    </style></head><body>''')
    # portada
    out.append('''<div class="portada"><h1>🤖 Code Island<br>Qué enseña cada nivel</h1>
    <p>Guía para el profesor: los conceptos de programación (eventos, bucles, «si», «si… si no», lógica, variables, funciones…) y los bloques que aparecen en cada isla y en cada nivel.</p>
    <p class="peq">Generado desde el juego el 27 de diciembre de 2026 · 8 islas · 79 niveles y 8 revanchas. Los bloques de cada nivel salen de su <b>solución de ejemplo</b>: es lo que el nivel pide usar.</p></div>''')
    # resumen escalera
    out.append('<div class="pag"><h2>1. La escalera: una isla = un concepto</h2><table><tr><th>Isla</th><th>Concepto principal</th><th>Pregunta que responde el alumno</th><th>Estrella de programador ⭐ (se gana si…)</th></tr>')
    EST={'pradera':'programa y usa al menos 3 teclas distintas','cueva':'usa «esperar», «al hacer clic en ▶» o un mensaje','hielo':'usa «repetir» o «por siempre»','fabrica':'usa «si» o «si… si no»','npc':'usa «y», «o», «no», «<», «>» o «=»','desierto':'usa «repetir hasta que»','neon':'usa su propia variable o una operación (+ − ×)','cielo':'usa un bloque propio (función)'}
    for m in d['mundos']:
        a,b=ESC[m['id']]; out.append(f'<tr><td class="niv">{m["n"]}. {e(m["name"])}</td><td><b>{e(a)}</b></td><td>{e(b)}</td><td>{e(EST[m["id"]])}</td></tr>')
    out.append('</table><p class="peq">Ruta de un curso clásico de programación: eventos → secuencia → bucles → condiciones → lógica → bucles con condición → variables → funciones. Cada isla también repasa lo de las islas anteriores (el Nivel 1 empieza con estaciones de repaso).</p>')
    out.append('<p class="peq">Cada isla tiene: <b>Nivel 1</b> (presenta lo nuevo con estaciones 🧩) · <b>Nivel 2</b> (práctica) · camino <b>👥 Con compañero</b> (3 cooperativos) o <b>🧗 Solo</b> (3 niveles verticales) · <b>👑 Jefe</b> · <b>🪙 Desafío</b> «desde cero» (opcional, da una moneda). El Taller de NPC es distinto: 7 lecciones cortas donde el alumno programa a los enemigos.</p></div>')
    # donde aparece cada concepto
    out.append('<div class="pag"><h2>2. ¿Dónde aparece cada concepto?</h2><p class="peq">«Primera vez» = el primer nivel cuya solución lo usa. «También en» = los otros niveles que lo piden.</p><table><tr><th style="width:52mm">Concepto</th><th style="width:58mm">Bloques</th><th style="width:55mm">Primera vez</th><th>También en</th></tr>')
    for c in CON:
        usa=[l for l in orden if c in conceptos(l['tipos'])]
        if not usa: out.append(f'<tr><td>{tag(c)}</td><td>{e(c[2])}</td><td colspan=2><i>no aparece</i></td></tr>'); continue
        p=usa[0]; resto=usa[1:]
        def corto(l): return l['label'].replace('👥 Cooperativo','Coop').replace('🧗 ','').replace('👑👑 ','').replace('👑 ','').replace('🪙 ','').replace('🛠️ ','')
        partes=[]
        for mm in d['mundos']:
            dela=[l for l in resto if l['world']==mm['id']]
            if not dela: continue
            todos=[l for l in d['lv'] if l['world']==mm['id'] and l is not p]
            partes.append(f'<b>{e(mm["name"])}</b>: '+('todos los niveles' if len(dela)==len(todos) else e(', '.join(corto(l) for l in dela))))
        tam='<br>'.join(partes)
        out.append(f'<tr><td>{tag(c)}</td><td class="peq">{e(c[2])}</td><td><b>{e(mund[p["world"]])} · {e(p["label"])}</b><br><span class="peq">«{e(p["title"])}»</span></td><td class="peq">{tam or "—"}</td></tr>')
    out.append('</table></div>')
    # por isla
    n=3
    for m in d['mundos']:
        a,b=ESC[m['id']]
        out.append(f'<div class="pag"><h2>{n}. Isla {m["n"]}: {e(m["name"])}</h2><div class="isla"><b>Concepto: {e(a)}</b><br><span class="peq">{e(b)} · ⭐ Estrella de programador: {e(EST[m["id"]])}.</span></div>')
        out.append('<table><tr><th>Nivel</th><th style="width:50mm">Título y objetivo</th><th style="width:78mm">Bloques que aparecen por primera vez <span class="peq">(con borde rojo)</span> y lo nuevo del nivel</th><th>Conceptos que usa la solución</th></tr>')
        for l in [x for x in d['lv'] if x['world']==m['id']]:
            nuevos=''.join(chip(t,True) for t in l['nuevo'])
            if not nuevos: nuevos='<span class="peq">— (repasa y combina lo que ya conoce)</span>'
            est=''
            if l['estaciones']:
                est='<div class="est"><b>Estaciones 🧩:</b><ul>'+''.join(f'<li>{e(s["t"])} {"".join(f"<span class=blk style=background:#9a8a75>{e(x)}</span>" for x in s["b"])}</li>' for s in l['estaciones'])+'</ul></div>'
            extra=''
            if l['label'].startswith('🪙'): extra='<div class="peq">Desafío «desde cero»: programa propio, sin el bloque de la habilidad de la isla'+(f' (sin: {e(", ".join(l["quitar"]))})' if l['quitar'] else '')+'.</div>'
            cs=''.join(tag(c,True) for c in conceptos(l['tipos']))
            goal=re.sub(r'\s+',' ',l['goal'])
            out.append(f'<tr><td class="niv">{e(l["label"])}</td><td><b>{e(l["title"])}</b><br><span class="peq">{e(goal)}</span></td><td>{nuevos}{est}{extra}</td><td>{cs}</td></tr>')
        out.append('</table></div>'); n+=1
    # glosario
    out.append(f'<div class="pag"><h2>{n}. Todos los bloques y la isla donde aparecen</h2><table><tr><th style="width:40mm">Categoría</th><th>Bloques (isla donde aparecen por primera vez)</th></tr>')
    porcat={}
    first={}
    for l in d['lv']:
        for t in l['nuevo']: first[t]=l
    for t,l in first.items(): porcat.setdefault(D[t]['c'],[]).append((t,l))
    for cat,items in porcat.items():
        out.append(f'<tr><td><b>{e(cat)}</b></td><td>'+' '.join(f'{chip(t)}<span class="peq">{e(mund[l["world"]])}</span> ' for t,l in items)+'</td></tr>')
    out.append('</table></div></body></html>')
    return '\n'.join(out)



def main():
    exe = os.environ.get("CHROME_PATH")
    SALIDA.parent.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        pg = b.new_page()
        pg.goto((RAIZ / "src" / "index.html").as_uri()); pg.wait_for_timeout(1500)
        d = pg.evaluate(EXTRAER)
        guia = RAIZ / "entregas" / "guia-niveles.html"
        guia.write_text(armar_html(d), encoding="utf-8")
        pg.goto(guia.as_uri()); pg.wait_for_timeout(500)
        pg.pdf(path=str(SALIDA), format="A4", landscape=True, print_background=True,
               margin={"top": "12mm", "bottom": "14mm", "left": "12mm", "right": "12mm"},
               display_header_footer=True, header_template="<span></span>", footer_template=PIE)
        b.close()
    print("Listo:", SALIDA.relative_to(RAIZ), f"({len(d['lv'])} niveles)")


if __name__ == "__main__":
    main()
