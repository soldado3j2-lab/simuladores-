"""
Genera el PDF «Robo Misiones · Fichas de clase» (las 8 lecciones de «📘 Aprende», una por isla).

Las fichas salen del mismo código de la app (LECCIONES y aprFicha en src/js/43-aprende.js):
explicación con ejemplos de la vida, los bloques de verdad, un dibujo para trabajar en papel,
los ejercicios (sin respuestas) y los niveles del juego donde se practica.
Cada ficha empieza en una hoja nueva (A4 vertical).

Uso:
    python tools/fichas.py            # deja el PDF en entregas/ (no se sube a git)

Variables opcionales: CHROME_PATH=/ruta/a/chrome
"""
import os, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "entregas" / "Robo-Misiones-fichas-de-clase.pdf"
PIE = ('<div style="width:100%;font-size:8px;color:#76583a;text-align:center;font-family:sans-serif">'
       'Robo Misiones · Fichas de clase · hoja <span class="pageNumber"></span> de <span class="totalPages"></span></div>')


def main():
    subprocess.run([sys.executable, str(RAIZ / "build.py")], check=True, stdout=subprocess.DEVNULL)
    exe = os.environ.get("CHROME_PATH")
    SALIDA.parent.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        pg = b.new_page()
        pg.goto((RAIZ / "dist" / "aprende-a-programar.html").as_uri()); pg.wait_for_timeout(1500)
        n = pg.evaluate("()=>aprFichasTodas()")
        pg.wait_for_timeout(800)
        pg.emulate_media(media="print")
        pg.pdf(path=str(SALIDA), format="A4", print_background=True,
               margin={"top": "10mm", "bottom": "14mm", "left": "10mm", "right": "10mm"},
               display_header_footer=True, header_template="<span></span>", footer_template=PIE)
        b.close()
    print("Listo:", SALIDA.relative_to(RAIZ), f"({n} fichas)")


if __name__ == "__main__":
    main()
