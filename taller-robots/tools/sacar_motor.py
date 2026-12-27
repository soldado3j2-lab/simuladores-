"""
Saca de «solo-arduino.html» (el Banco del profesor) los módulos que usa el Taller y los deja en motor/ (se sube a git con permiso del profesor; el archivo completo no).

    python -I tools/sacar_motor.py <ruta de solo-arduino.html>

El intérprete de bloques del Banco usa async/await: el tiempo lo manda el reloj del navegador. En una carrera todos los
robots tienen que correr igual en cualquier PC, así que aquí se pasa a generadores (async → *, await → yield*) y el tiempo
lo manda la simulación. Los bloques, su código Arduino y sus valores quedan idénticos.
"""
import pathlib, re, sys

DEST = pathlib.Path(__file__).resolve().parent.parent / "motor"
QUIERO = {"const Banco = (": "motor.js", "const Codigo = (": "codigo.js", "B.gruposPanel": "componentes.js", "const Mundo3D = (": "mundo3d.js"}


def a_generadores(js, nombre):
    if re.search(r"async\s*(\(|[A-Za-z_$]+\s*=>|function)", js):
        sys.exit(f"{nombre}: hay una función async que no es un método; revisar a mano")
    js = re.sub(r"\basync\s+(?=[A-Za-z_$]+\s*\()", "*", js)
    return re.sub(r"\bawait\s+", "yield* ", js)


def con_mallas(js):
    """El Taller corta sus propias placas (src/js/45-corte.js): si un objeto ya trae su malla «m», Mundo3D la dibuja tal cual."""
    antes = "const formaDe = (o) => {"
    if js.count(antes) != 1:
        sys.exit("mundo3d.js: no encontré formaDe; revisar a mano")
    js = js.replace(antes, antes + " if (o.m) return o.m;")
    # Con más de 300 objetos Mundo3D apaga las sombras. Una carrera de cinco robots pasa un poco; si la PC es lenta, su medidor igual las apaga.
    tope = "def.objetos.length > 300"
    if js.count(tope) != 1:
        sys.exit("mundo3d.js: no encontré el tope de 300 objetos; revisar a mano")
    return js.replace(tope, "def.objetos.length > (def.tope || 300)")


def main():
    html = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
    DEST.mkdir(exist_ok=True)
    faltan = dict(QUIERO)
    for m in re.finditer(r"<script[^>]*>(.*?)</script>", html, re.S):
        js = m.group(1)
        for marca in list(faltan):
            if marca in js and len(js) < 120000:
                nombre = faltan.pop(marca)
                if nombre in ("codigo.js", "componentes.js"):
                    js = a_generadores(js, nombre)
                if nombre == "mundo3d.js":
                    js = con_mallas(js)
                (DEST / nombre).write_text(js.strip() + "\n", encoding="utf-8")
                print(nombre, len(js))
                break
    if faltan:
        sys.exit("No encontré: " + ", ".join(faltan.values()))
    letras = re.findall(r"@font-face\{[^}]*Atkinson[^}]*\}", html)
    (DEST / "letras.css").write_text("\n".join(letras) + "\n", encoding="utf-8")
    print("letras.css", len(letras), "letras")


main()
