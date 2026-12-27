"""Prueba la versión web (dist/web/): los dibujos existen y se cargan, y los enlaces cortos la abren con los dos colegios.

    python build.py && python tests/probar_web.py
"""
import functools, http.server, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright

REPO = pathlib.Path(__file__).resolve().parent.parent.parent


class Servidor(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Servidor, directory=str(REPO)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    raiz, malos, exe = f"http://127.0.0.1:{s.server_port}/", 0, os.environ.get("CHROME_PATH")
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        for ruta in ("atenas/", "intiyan/", "aprende-a-programar/dist/web/"):
            pag, fallas = b.new_page(), []
            pag.on("pageerror", lambda e: fallas.append(str(e)))
            pag.on("response", lambda r: fallas.append(r.url) if r.status >= 400 and "favicon" not in r.url else None)
            pag.goto(raiz + ruta)
            pag.wait_for_url("**/dist/web/**")
            pag.wait_for_function("window.ILUS_LISTOS && ILUS_LISTOS.length === Object.keys(ILUS).length && ILUS_LISTOS.every(i => i.complete)")
            d = pag.evaluate("({colegios: COLEGIOS.map(k => k.nombre), n: ILUS_LISTOS.length, rotos: ILUS_LISTOS.filter(i => !i.naturalWidth).length})")
            ok = not fallas and not d["rotos"] and d["n"] > 0 and len(d["colegios"]) == 2
            malos += not ok
            print(" ", "✓" if ok else "✗", ruta, d, "; ".join(fallas[:3]))
            pag.close()
        b.close()
    print("Pruebas de la versión web que fallan:", malos)
    sys.exit(1 if malos else 0)


if __name__ == "__main__":
    main()
