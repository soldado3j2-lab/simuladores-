"""
Prueba de tools/assets_a_js.py: convierte los SVG de src/assets/ en src/js/00-assets.js.

Uso:
    python tests/test_assets.py
"""
import pathlib, subprocess, sys, tempfile, shutil

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SCRIPT = RAIZ / "tools" / "assets_a_js.py"
SVG_OK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="56" fill="#0A84FF" stroke="#1C1C1E" stroke-width="2"/></svg>'

def correr(src, out):
    return subprocess.run([sys.executable, str(SCRIPT), "--src", str(src), "--out", str(out)], capture_output=True, text=True)

def main():
    malos = 0
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        (tmp / "sub").mkdir()
        (tmp / "sub" / "demo_sprite.svg").write_text(SVG_OK, encoding="utf-8")
        out = tmp / "assets.js"
        r = correr(tmp, out)
        js = out.read_text(encoding="utf-8") if out.exists() else ""
        ok = r.returncode == 0 and "'demo_sprite'" in js and js.startswith('"use strict";') and "const ASSETS=" in js
        if ok and shutil.which("node"):
            ok = subprocess.run(["node", "--check", str(out)], capture_output=True).returncode == 0
        print(("✓" if ok else "✗"), "un SVG válido queda en ASSETS con su nombre", "" if ok else f"({r.stderr.strip() or js[:80]})")
        malos += 0 if ok else 1

        for nombre, malo in [("con <image>", '<svg><image href="x.png"/></svg>'),
                             ("con <script>", '<svg><script>alert(1)</script></svg>'),
                             ("con un enlace http", '<svg><use href="http://ejemplo.com/a.svg#x"/></svg>')]:
            (tmp / "malo.svg").write_text(malo, encoding="utf-8")
            r = correr(tmp, out)
            ok = r.returncode != 0 and "malo.svg" in (r.stderr + r.stdout)
            print(("✓" if ok else "✗"), f"un SVG {nombre} se rechaza con un mensaje claro", "" if ok else f"(código {r.returncode})")
            malos += 0 if ok else 1
            (tmp / "malo.svg").unlink()
    finally:
        shutil.rmtree(tmp)
    print(f"\nPruebas de imágenes que fallan: {malos}")
    sys.exit(1 if malos else 0)

if __name__ == "__main__":
    main()
