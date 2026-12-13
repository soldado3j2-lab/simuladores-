"""
Convierte las imágenes SVG de src/assets/ en src/js/00-assets.js para que la app
siga siendo un solo HTML que funciona sin internet.

    python tools/assets_a_js.py                      # lee src/assets/**/*.svg
    python tools/assets_a_js.py --src CARPETA --out ARCHIVO.js

Cada SVG queda en ASSETS con el nombre del archivo sin la extensión
(src/assets/8egb/robot_idle_1.svg → ASSETS['robot_idle_1']). Los nombres que
espera el juego están en docs/graficos/prompt-svg-8egb.md.

Por seguridad y para que funcione sin conexión, se rechaza cualquier SVG con
<image>, <script> o enlaces http.
"""
import argparse, json, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PROHIBIDO = [("<image", "no puede traer imágenes incrustadas (<image>)"),
             ("<script", "no puede traer código (<script>)"),
             ('href="http', "no puede enlazar a internet (href=\"http…\")"),
             ("href='http", "no puede enlazar a internet (href='http…')")]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=str(RAIZ / "src" / "assets"))
    ap.add_argument("--out", default=str(RAIZ / "src" / "js" / "00-assets.js"))
    a = ap.parse_args()
    src = pathlib.Path(a.src)
    assets, errores = {}, []
    for f in sorted(src.rglob("*.svg")):
        txt = f.read_text(encoding="utf-8").strip()
        bajo = txt.lower()
        for marca, motivo in PROHIBIDO:
            if marca in bajo:
                errores.append(f"{f.relative_to(src)}: {motivo}")
        if "<svg" not in bajo:
            errores.append(f"{f.relative_to(src)}: no parece un SVG (falta <svg>)")
        nombre = f.stem
        if nombre in assets:
            errores.append(f"{f.relative_to(src)}: el nombre «{nombre}» está repetido en otra carpeta")
        txt = re.sub(r"<\?xml[^>]*\?>|<!--.*?-->", "", txt, flags=re.S)   # comentarios y cabecera fuera
        txt = re.sub(r">\s+<", "><", txt).strip()
        assets[nombre] = txt
    if errores:
        sys.exit("No se generó 00-assets.js. Corrige estos SVG:\n  " + "\n  ".join(errores))
    lineas = ",\n".join(f"  '{k}':{json.dumps(v, ensure_ascii=False)}" for k, v in assets.items())
    js = ('"use strict";\n/* Generado por tools/assets_a_js.py: no lo edites a mano. '
          'Pon los SVG en src/assets/ y vuelve a correr el script. */\n'
          "const ASSETS={" + ("\n" + lineas + "\n" if lineas else "") + "};\n")
    pathlib.Path(a.out).write_text(js, encoding="utf-8")
    print(f"{len(assets)} imágenes → {a.out}")

if __name__ == "__main__":
    main()
