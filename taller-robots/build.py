"""Une el Taller en un solo archivo que funciona sin internet: python build.py → dist/taller-robots.html
Necesita motor/ (los módulos del Banco): python -I tools/sacar_motor.py <solo-arduino.html>"""
import base64, json, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent
SRC = RAIZ / "src"
STRICT = '"use strict";\n'


def leer(rel):
    f = (SRC / rel).resolve()
    if not f.is_file():
        sys.exit(f"Falta {f}. Si es de motor/, corre primero tools/sacar_motor.py")
    return f.read_text(encoding="utf-8")


def colegios():
    """Los servidores de cuentas son los de Robo Misiones: una línea «Colegio | URL» por colegio"""
    f = RAIZ.parent / "aprende-a-programar" / "config" / "servidor.txt"
    L = [x.split("|", 1) for x in f.read_text(encoding="utf-8").splitlines() if "|" in x and not x.lstrip().startswith("#")] if f.is_file() else []
    return [{"nombre": a.strip(), "url": b.strip()} for a, b in L]


def js(m):
    t = leer(m.group(1))
    if m.group(1) == "js/05-servidor.js":  # las pruebas ponen window.COLEGIOS_PRUEBA
        t = STRICT + 'const COLEGIOS = (typeof window !== "undefined" && window.COLEGIOS_PRUEBA) || ' + json.dumps(colegios(), ensure_ascii=False) + ";\n"
    if "</script" in t.lower():
        sys.exit(m.group(1) + " contiene </script")
    return "<script>\n" + t + "</script>"


def css(m):
    """Las texturas y la foto del inicio van dentro del archivo: tiene que abrir sin internet"""
    def dibujo(u):
        f = (SRC / u.group(1)).resolve()
        if not f.is_file():
            sys.exit(f"Falta {f}")
        return "url(data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode() + ")"
    hoja = re.sub(r"@font-face\{font-family:'Iconos CI'[^}]*\}\n?", "", leer(m.group(1)))  # los íconos de Code Island no se usan aquí
    return "<style>\n" + re.sub(r"url\(([^)\"':]+\.webp)\)", dibujo, hoja) + "</style>"


html = leer("index.html")
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
sal = RAIZ / "dist" / "taller-robots.html"
sal.parent.mkdir(exist_ok=True)
sal.write_text(html, encoding="utf-8")
print("Listo:", sal.relative_to(RAIZ), len(html.encode()) // 1024, "KB")
