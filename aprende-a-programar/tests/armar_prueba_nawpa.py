"""Arma la copia de prueba de Ñawpa para el profesor: todo abierto y cada nivel con su solución ya puesta.

    python3 tests/armar_prueba_nawpa.py CARPETA/probar     (después de python3 build.py)

Escribe nawpa.html en esa carpeta. Usa otras claves de guardado y no entra a las cuentas. LLEVA LAS RESPUESTAS: no va en la portada.
"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from probar_nawpa import RAIZ, soluciones

JS = """
/* Copia de prueba: cada nivel se abre con su solución */
{ const abre=openLevel; openLevel=function(lv,i){ const s=SOLS[lv.id]; if(s) store.code[lv.id]=s.map(p=>p.map((st,k)=>({id:uid(),x:24,y:24+k*150,blocks:st.map(buildSpec)}))); abre(lv,i); }; }
{ const a=document.createElement('a'); a.href='./'; a.textContent='← Juegos'; a.className='nw-osc'; a.style.cssText='position:absolute;right:clamp(12px,5vw,72px);top:calc(clamp(20px,5.5vh,52px) + 52px);text-decoration:none;color:#f7efe0;z-index:3'; $('nwMapa').append(a); }
nwMapa();
"""


def cambia(t, a, b):
    assert t.count(a) == 1, (t.count(a), a)
    return t.replace(a, b)


h = (RAIZ / "dist" / "nawpa.html").read_text(encoding="utf-8")
assert "script.google.com/macros/s/" not in h, "ese archivo entra a las cuentas"
h = cambia(h, "||[];\nlet SERVIDOR=", "&&[]||[];\nlet SERVIDOR=")
h = cambia(h, "const SKEY='nawpa_borrador_v1';", "const SKEY='nawpa_soluciones_v1';").replace("robomisiones_", "nawpa_soluciones_")
h = cambia(h, "<title>Ñawpa: Ecuadorian Legends (borrador)</title>", "<title>Ñawpa con soluciones</title>").replace("<head>", '<head><meta name="robots" content="noindex">', 1)
sols = {n["id"]: n["sol"] for n in soluciones()}
i = h.rindex("</body>")
h = h[:i] + "<script>\nconst SOLS=" + json.dumps(sols, ensure_ascii=False) + ";" + JS + "</script>\n" + h[i:]
sal = pathlib.Path(sys.argv[1]) / "nawpa.html"
sal.write_text(h, encoding="utf-8")
print(sal, len(h) // 1024, "KB,", len(sols), "niveles con solución")
