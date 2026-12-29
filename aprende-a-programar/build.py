"""
Une la app en un solo archivo HTML para entregar.

    python build.py

Lee src/index.html, mete dentro el CSS de <link rel="stylesheet" href="...">
y el JS de cada <script src="..."></script>, y escribe
dist/aprende-a-programar.html: un solo archivo que funciona sin internet
con doble clic y que se puede subir a GitHub Pages.

Cuentas: config/servidor.txt tiene una línea «Colegio | URL de Apps Script»
por colegio. Con dos o más colegios sale además un archivo por colegio
(dist/aprende-a-programar-<colegio>.html), cada uno con su servidor.

Versión web: dist/web/ tiene los mismos archivos sin los dibujos adentro. El
navegador los pide a src/assets/ilustraciones/ cuando los usa y el juego se ve
en segundos. Es la que abren los enlaces de GitHub Pages; sin internet se usa
el archivo único de dist/.

Soluciones: los archivos de los estudiantes salen SIN las soluciones de las
misiones (ver sin_soluciones). Solo la versión profe las lleva.

Cada archivo de src/js/ empieza con "use strict"; para que funcione igual
al abrir src/index.html. En el archivo unido, esa línea va una sola vez.
"""
import base64, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent
SRC = RAIZ / "src"
SALIDA = RAIZ / "dist" / "aprende-a-programar.html"
# versión profe: todo abierto y con las soluciones cargadas (NO se sube a git: ver .gitignore)
SALIDA_PROFE = RAIZ / "dist" / "aprende-a-programar-profe.html"
WEB = RAIZ / "dist" / "web"
STRICT = '"use strict";\n'


def leer(rel):
    ruta = SRC / rel
    if not ruta.is_file():
        sys.exit(f"Falta el archivo {ruta}")
    return ruta.read_text(encoding="utf-8")


CAMPOS_SOL = ("sol", "cheat", "demo", "demoHold")   # datos de una misión que muestran cómo se gana
COMILLAS = "'\"`"


def saltar_texto(js, i):
    """i está en una comilla: devuelve la posición que sigue a la comilla de cierre."""
    c, i = js[i], i + 1
    while js[i] != c:
        i += 2 if js[i] == "\\" else 1
    return i + 1


def saltar_comentario(js, i):
    if js.startswith("//", i):
        fin = js.find("\n", i)
        return len(js) if fin < 0 else fin
    if js.startswith("/*", i):
        return js.index("*/", i) + 2
    return i


def fin_del_valor(js, i, cierres):
    """Posición donde termina la expresión que empieza en i (en un carácter de `cierres`, fuera de paréntesis)."""
    hondo = 0
    while i < len(js):
        j = saltar_comentario(js, i)
        if j != i:
            i = j
            continue
        c = js[i]
        if c in COMILLAS:
            i = saltar_texto(js, i)
            continue
        if not hondo and c in cierres:
            return i
        if c in "([{":
            hondo += 1
        elif c in ")]}":
            hondo -= 1
        i += 1
    sys.exit("sin_soluciones: una solución no termina")


def sin_soluciones(archivos):
    """Quita del JS del estudiante las soluciones y las grabaciones de teclas de las misiones.

    archivos: lista de (ruta, js). Tres pasos:
    1. borra lo que está entre /*SOL*/ y /*FIN-SOL*/;
    2. borra los campos CAMPOS_SOL de cada misión;
    3. borra las ayudas (const X=… al inicio de una línea) que solo servían para escribir soluciones."""
    campo = re.compile(r"(?<=[{,\s])(?:" + "|".join(CAMPOS_SOL) + r")\s*:(?!:)")
    quitado, salida = [], []
    for ruta, js in archivos:
        js = re.sub(r"/\*SOL\*/.*?/\*FIN-SOL\*/", lambda m: quitado.append(m.group(0)) or "", js, flags=re.S)
        out, desde = [], 0
        for m in campo.finditer(js):
            if m.start() < desde:
                continue
            fin = fin_del_valor(js, m.end(), ",}")
            quitado.append(js[m.start():fin])
            out.append(js[desde:m.start()])
            desde = fin + 1 if js[fin] == "," else fin
        js = "".join(out) + js[desde:]
        salida.append([ruta, js])
    ayuda = re.compile(r"^const ([\w$]+)\s*=", re.M)
    while True:
        todo, usado = "\n".join(js for _, js in salida), "\n".join(quitado)
        cuenta = {}
        for n in re.findall(r"[\w$]+", todo):
            cuenta[n] = cuenta.get(n, 0) + 1
        nombres = set(re.findall(r"[\w$]+", usado))
        borro = False
        for par in salida:
            for m in reversed(list(ayuda.finditer(par[1]))):
                if cuenta.get(m.group(1)) != 1 or m.group(1) not in nombres:
                    continue
                fin = fin_del_valor(par[1], m.end(), ",;")
                if par[1][fin] != ";":       # «const A=…, B=…;»: se queda (B puede hacer falta)
                    continue
                quitado.append(par[1][m.start():fin + 1])
                par[1] = par[1][:m.start()] + par[1][fin + 1:]
                borro = True
        if not borro:
            return [(r, js) for r, js in salida]


def construir(soluciones=False):
    """Une todo en un HTML. Sin `soluciones` (estudiantes) salen las misiones sin su respuesta."""
    html = leer("index.html")

    def css(m):
        return "<style>\n" + leer(m.group(1)) + "</style>"

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)

    def bloque_js(m):
        archivos = []
        for ruta in re.findall(r'<script src="([^"]+)"></script>', m.group(0)):
            js = leer(ruta)
            if "</script" in js.lower():
                sys.exit(f"{ruta} contiene '</script': rompería el HTML unido")
            archivos.append((ruta, js[len(STRICT):] if js.startswith(STRICT) else js))
        partes = [js for _, js in (archivos if soluciones else sin_soluciones(archivos))]
        return "<script>\n" + STRICT + "".join(partes) + "</script>\n"

    html = re.sub(r'(?:<script src="[^"]+"></script>\n?)+(?=</body>)', bloque_js, html)
    if '<script src=' in html or '<link rel="stylesheet"' in html:
        sys.exit("Quedó un <script src> o <link> sin unir: ponlos todos juntos antes de </body>")
    return html


def leer_colegios():
    """config/servidor.txt → lista de (colegio, url).

    Una línea por colegio: «Nombre del colegio | https://script.google.com/...».
    También vale una sola URL sin nombre (un colegio). Las líneas con # son comentarios.
    Vacío = sin cuentas."""
    cfg = RAIZ / "config" / "servidor.txt"
    lista = []
    for linea in (cfg.read_text(encoding="utf-8").splitlines() if cfg.is_file() else []):
        linea = linea.strip()
        if not linea or linea.startswith("#"):
            continue
        nombre, _, url = linea.rpartition("|") if "|" in linea else ("", "", linea)
        nombre, url = nombre.strip(), url.strip()
        if not url.startswith("https://script.google.com/"):
            sys.exit(f"config/servidor.txt: «{linea}» debe terminar con la URL de Apps Script (https://script.google.com/...)")
        if len(lista) and not nombre:
            sys.exit("config/servidor.txt: con varios colegios, cada línea lleva «Nombre del colegio | URL»")
        lista.append((nombre, url))
    if len(lista) > 1 and any(not n for n, _ in lista):
        sys.exit("config/servidor.txt: con varios colegios, cada línea lleva «Nombre del colegio | URL»")
    return lista


def slug(nombre):
    import unicodedata
    s = unicodedata.normalize("NFD", nombre).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "colegio"


def escribir_servidor(colegios=()):
    """Los colegios (nombre, url) → src/js/00-servidor.js. Con varios, el juego reconoce el del alumno al entrar (16-cuentas.js)"""
    import json
    js = (STRICT + "/* GENERADO por build.py desde config/servidor.txt: no lo edites a mano */\n"
          "const COLEGIOS=(typeof window!=='undefined'&&window.COLEGIOS_PRUEBA)||" + json.dumps([{"nombre": n, "url": u} for n, u in colegios], ensure_ascii=False) + ";\n"
          "let SERVIDOR=COLEGIOS.length?COLEGIOS[0].url:'', COLEGIO=COLEGIOS.length===1?COLEGIOS[0].nombre:'';   // cambian al saber de qué colegio es el alumno\n")
    (SRC / "js" / "00-servidor.js").write_text(js, encoding="utf-8")


def escribir_letra():
    """src/assets/fuentes/baloo2.woff2 → src/css/letra.css (la letra va dentro del HTML: funciona sin internet)"""
    woff = RAIZ / "src" / "assets" / "fuentes" / "baloo2.woff2"
    b64 = base64.b64encode(woff.read_bytes()).decode()
    css = ("/* GENERADO por build.py: letra Baloo 2 (SIL Open Font License 1.1, ver src/assets/fuentes/OFL-Baloo2.txt) */\n"
           "@font-face{font-family:'Baloo 2';font-style:normal;font-weight:400 800;font-display:swap;"
           f"src:url(data:font/woff2;base64,{b64}) format('woff2')}}\n")
    (SRC / "css" / "letra.css").write_text(css, encoding="utf-8")


def escribir_ilustraciones():
    """src/assets/ilustraciones/*.webp (tools/ilustraciones.py) → src/js/00-ilustraciones.js (ILUS: nombre → data URI)"""
    import json
    carpeta = RAIZ / "src" / "assets" / "ilustraciones"
    datos = {}
    for f in sorted(carpeta.glob("*.webp")) if carpeta.exists() else []:
        datos[f.stem] = "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode()
    js = ('"use strict";\n/* GENERADO por build.py desde src/assets/ilustraciones/ (no editar a mano).\n'
          '   Ilustraciones de acuarela: mapas de islas, fondos 2D e iconos. */\n'
          "const ILUS=" + json.dumps(datos, indent=0) + ";\n")
    (SRC / "js" / "00-ilustraciones.js").write_text(js, encoding="utf-8")


# El resto de los dibujos se baja de a poco cuando el juego ya se ve: así no parpadean al cambiar
# de isla y el juego sigue si se corta internet. Con el ahorro de datos encendido solo se baja lo que se usa.
def construir_nawpa():
    """Ñawpa (9.º EGB, en prueba): el mismo motor con src/js/nawpa/ y solo los dibujos que usa. Un HTML aparte: Code Island no lo lleva.

    Sin cuentas y con su propia clave de guardado, para no tocar el progreso de nadie."""
    import json
    html = construir()
    dentro = leer("js/00-ilustraciones.js")[len(STRICT):]
    uso = re.compile(r"^(cua_|obj_|fx_|victoria)")
    datos = {f.stem: f for f in sorted((RAIZ / "src" / "assets" / "ilustraciones").glob("*.webp")) if uso.match(f.stem)}
    datos.update({f.stem: f for f in sorted((RAIZ / "src" / "assets" / "nawpa").glob("*.webp"))})
    ilus = {n: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode() for n, f in datos.items()}
    html = html.replace(dentro, "const ILUS=" + json.dumps(ilus, indent=0) + ";\n")
    clave = "const SKEY='robomisiones_v1';"
    if html.count(clave) != 1:
        sys.exit("Ñawpa: no encontré la clave de guardado (03-almacenamiento.js)")
    html = html.replace(clave, "const SKEY='nawpa_borrador_v1';")
    ancho = "const T=40, COLS=20, ROWS=12, W=COLS*T, H=ROWS*T;"
    if html.count(ancho) != 1:
        sys.exit("Ñawpa: no encontré las medidas del escenario (01-configuracion.js)")
    html = html.replace(ancho, "const T=40, COLS=20, ROWS=12, H=ROWS*T; let W=COLS*T;")   # el ancho cambia con la ventana (63-ambiente.js)
    nitidez = "const DPR=Math.min(2,window.devicePixelRatio||1);"
    if html.count(nitidez) != 1:
        sys.exit("Ñawpa: no encontré la nitidez del escenario (10-motor.js)")
    html = html.replace(nitidez, "let DPR=Math.min(2,window.devicePixelRatio||1);")   # con tarjeta gráfica sube al tamaño real de la pantalla (nwNitidez en 63-ambiente.js)
    propios = [leer(f"js/nawpa/{f.name}")[len(STRICT):] for f in sorted((SRC / "js" / "nawpa").glob("*.js"))]
    marca = "</script>\n</body>"
    if html.count(marca) != 1:
        sys.exit("Ñawpa: no encontré el final del script")
    html = html.replace(marca, "".join(js for _, js in sin_soluciones([("", js) for js in propios])) + marca)
    pixi = (SRC / "vendor" / "pixi.min.js").read_text(encoding="utf-8")   # motor gráfico, licencia MIT (src/vendor/LICENCIA-PixiJS.txt)
    html = html.replace("</head>", "<script>/* PixiJS 8.24.0, MIT */\n" + pixi + "</script>\n</head>", 1)
    letras = "".join("@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (
        fam, peso, base64.b64encode((RAIZ / "src" / "assets" / "nawpa" / "fuentes" / arch).read_bytes()).decode())
        for fam, peso, arch in (("Rakkas", 400, "rakkas-400.woff2"), ("Alegreya Sans", 500, "alegreya-sans-500.woff2"), ("Alegreya Sans", 800, "alegreya-sans-800.woff2")))
    html = html.replace("</head>", "<style>\n" + letras + leer("css/nawpa.css") + "</style>\n</head>", 1)
    return re.sub(r"<title>.*?</title>", "<title>Ñawpa: Ecuadorian Legends (borrador)</title>", html, count=1)


PRECARGA = """
window.addEventListener('load',()=>{
  if(navigator.connection&&navigator.connection.saveData) return;
  const cola=Object.keys(ILUS), primero=n=>/^(pj_robot|acc_)/.test(n)?0:/^(isla|fondo)_/.test(n)?1:2;
  cola.sort((a,b)=>primero(a)-primero(b));
  const listos=window.ILUS_LISTOS=[];
  const sigue=()=>{ const n=cola.shift(); if(!n) return; const im=new Image(); im.fetchPriority='low'; im.onload=im.onerror=sigue; im.src=ILUS[n]; listos.push(im); };
  setTimeout(()=>{ for(let i=0;i<4;i++) sigue(); },1500);
});
"""


def version_web(html):
    """El mismo HTML con la dirección de cada dibujo en lugar del dibujo."""
    import json
    dentro = leer("js/00-ilustraciones.js")[len(STRICT):]
    if html.count(dentro) != 1:
        sys.exit("No encontré las ilustraciones dentro del HTML para hacer la versión web")
    rutas = {f.stem: f"../../src/assets/ilustraciones/{f.name}" for f in sorted((RAIZ / "src" / "assets" / "ilustraciones").glob("*.webp"))}
    return html.replace(dentro, "const ILUS=" + json.dumps(rutas, indent=0) + ";\n" + PRECARGA)


def con_profe(html):
    profe = leer("profe/profe.js")
    if "</script" in profe.lower():
        sys.exit("profe/profe.js contiene '</script'")
    i = html.rindex("</body>")
    return html[:i] + "<script>\n" + profe + "</script>\n" + html[i:]


def escribir(ruta, html, nota=""):
    ruta.parent.mkdir(exist_ok=True)
    ruta.write_text(html, encoding="utf-8")
    print(f"Listo: {ruta.relative_to(RAIZ)} ({len(html.encode('utf-8')) // 1024} KB){nota}")


def main():
    # primero las imágenes SVG de src/assets/ → src/js/00-assets.js
    import subprocess
    r = subprocess.run([sys.executable, str(RAIZ / "tools" / "assets_a_js.py")], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr or r.stdout)
    escribir_letra()
    escribir_ilustraciones()
    colegios = leer_colegios()
    # un servidor por colegio: cada colegio tiene su propio archivo (con su URL) y su versión profe
    if len(colegios) > 1:
        for nombre, url in colegios:
            escribir_servidor([(nombre, url)])
            html = construir()
            escribir(SALIDA.with_name(f"aprende-a-programar-{slug(nombre)}.html"), html, f" · {nombre}")
            escribir(SALIDA.with_name(f"aprende-a-programar-profe-{slug(nombre)}.html"), con_profe(construir(True)), " (versión profe, no se sube a git)")
        principal = []                # el archivo general queda sin cuentas: cada colegio usa el suyo
    else:
        principal = colegios
    # la versión web es una sola para todos los colegios
    escribir_servidor(colegios)
    escribir(WEB / "index.html", version_web(construir()), " (web, todos los colegios)")
    escribir_servidor(principal)
    html = construir()
    escribir_servidor([])
    escribir(RAIZ / "dist" / "nawpa.html", construir_nawpa(), " (Ñawpa, borrador de la leyenda 1)")
    escribir_servidor(principal)
    escribir(SALIDA, html, " (sin cuentas: cada colegio usa su archivo)" if len(colegios) > 1 else "")
    escribir(SALIDA_PROFE, con_profe(construir(True)), " (versión profe, no se sube a git)")


if __name__ == "__main__":
    main()
