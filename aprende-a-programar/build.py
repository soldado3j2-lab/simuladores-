"""
Une la app en un solo archivo HTML para entregar.

    python build.py

Lee src/index.html, mete dentro el CSS de <link rel="stylesheet" href="...">
y el JS de cada <script src="..."></script>, y escribe
dist/aprende-a-programar.html: un solo archivo que funciona sin internet
con doble clic y que se puede subir a GitHub Pages.

Cada archivo de src/js/ empieza con "use strict"; para que funcione igual
al abrir src/index.html. En el archivo unido, esa línea va una sola vez.
"""
import pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent
SRC = RAIZ / "src"
SALIDA = RAIZ / "dist" / "aprende-a-programar.html"
# versión profe: todo abierto y con las soluciones cargadas (NO se sube a git: ver .gitignore)
SALIDA_PROFE = RAIZ / "dist" / "aprende-a-programar-profe.html"
STRICT = '"use strict";\n'


def leer(rel):
    ruta = SRC / rel
    if not ruta.is_file():
        sys.exit(f"Falta el archivo {ruta}")
    return ruta.read_text(encoding="utf-8")


def construir():
    html = leer("index.html")

    def css(m):
        return "<style>\n" + leer(m.group(1)) + "</style>"

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)

    def bloque_js(m):
        partes = []
        for ruta in re.findall(r'<script src="([^"]+)"></script>', m.group(0)):
            js = leer(ruta)
            if "</script" in js.lower():
                sys.exit(f"{ruta} contiene '</script': rompería el HTML unido")
            partes.append(js[len(STRICT):] if js.startswith(STRICT) else js)
        return "<script>\n" + STRICT + "".join(partes) + "</script>\n"

    html = re.sub(r'(?:<script src="[^"]+"></script>\n?)+(?=</body>)', bloque_js, html)
    if '<script src=' in html or '<link rel="stylesheet"' in html:
        sys.exit("Quedó un <script src> o <link> sin unir: ponlos todos juntos antes de </body>")
    return html


def escribir_servidor():
    """config/servidor.txt (URL del Apps Script) → src/js/00-servidor.js"""
    import json
    cfg = RAIZ / "config" / "servidor.txt"
    url = cfg.read_text(encoding="utf-8").strip() if cfg.is_file() else ""
    if url and not url.startswith("https://script.google.com/"):
        sys.exit("config/servidor.txt debe tener la URL de la aplicación web de Apps Script (https://script.google.com/...)")
    js = (STRICT + "/* GENERADO por build.py desde config/servidor.txt: no lo edites a mano */\n"
          "const SERVIDOR=(typeof window!=='undefined'&&window.SERVIDOR_PRUEBA)||" + json.dumps(url) + ";\n")
    (SRC / "js" / "00-servidor.js").write_text(js, encoding="utf-8")


def main():
    # primero las imágenes SVG de src/assets/ → src/js/00-assets.js
    import subprocess
    r = subprocess.run([sys.executable, str(RAIZ / "tools" / "assets_a_js.py")], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr or r.stdout)
    escribir_servidor()
    html = construir()
    SALIDA.parent.mkdir(exist_ok=True)
    SALIDA.write_text(html, encoding="utf-8")
    print(f"Listo: {SALIDA.relative_to(RAIZ)} ({len(html.encode('utf-8')) // 1024} KB)")
    profe = leer("profe/profe.js")
    if "</script" in profe.lower():
        sys.exit("profe/profe.js contiene '</script'")
    i = html.rindex("</body>")
    html_profe = html[:i] + "<script>\n" + profe + "</script>\n" + html[i:]
    SALIDA_PROFE.write_text(html_profe, encoding="utf-8")
    print(f"Listo: {SALIDA_PROFE.relative_to(RAIZ)} (versión profe, no se sube a git)")


if __name__ == "__main__":
    main()
