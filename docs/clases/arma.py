"""Une los documentos en un solo Word:   python3 docs/clases/arma.py salida.docx   (usa pandoc y python-docx)"""
import re, subprocess, sys
from pathlib import Path
from docx import Document
from docx.enum.text import WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
AQUI = Path(__file__).parent
ORDEN = ["LEEME", "code-island", "kipu", "granja-drones", "taller-robots", "equipos-robots", "fabricas", "robots-que-repiten", "nawpa", "parque"]
NOMBRE = {"code-island": "Code Island", "kipu": "Kipu por el Ecuador", "granja-drones": "Granja de drones", "taller-robots": "Taller de Robots 3D", "equipos-robots": "Equipos de Robots", "fabricas": "Fábricas 3D", "robots-que-repiten": "Robots que repiten", "nawpa": "Ñawpa (sin publicar)", "parque": "Parque 3D (sin publicar)"}
partes = []
for f in ORDEN:
    p = AQUI / f"{f}.md"
    if not p.exists(): continue
    lineas = p.read_text(encoding="utf-8").split("\n"); i = next(n for n, x in enumerate(lineas) if x.startswith("# ")); resto = "\n".join(lineas[i + 1:])
    resto = re.sub(r"^---\s*$", "", resto, flags=re.M)
    # los títulos de cada juego bajan un nivel si usaba «# » por dentro
    if re.search(r"^# ", resto, flags=re.M): resto = re.sub(r"^(#+) ", r"#\1 ", resto, flags=re.M)
    partes.append(f"# {NOMBRE.get(f, lineas[i][2:])}\n{resto}")
# índice con enlaces: el automático de Word sale vacío en el celular
ancla = lambda t: re.sub(r"[^\w\- ]", "", t.lower()).replace(" ", "-")
titulos = [x.split("\n", 1)[0][2:] for x in partes[1:]]
partes[0] = partes[0].replace("## Cómo usarla", "**Contenido** (toca un juego para ir a su parte)\n\n" + "\n".join(f"- [{t}](#{ancla(t)})" for t in titulos) + "\n\n## Cómo usarla", 1)
sal = Path(sys.argv[1])
subprocess.run(["pandoc", "-f", "gfm", "-o", str(sal), "-M", "lang=es-EC"], input="\n\n".join(partes), text=True, check=True)
d = Document(sal); s = d.sections[0]; s.page_width, s.page_height = Cm(21), Cm(29.7); s.left_margin = s.right_margin = Cm(2); s.top_margin = s.bottom_margin = Cm(1.8)
ESTILO = {x.name.lower(): x for x in d.styles}
def fuente(st, tam, color=None, negrita=None):
    st.font.name = "Calibri"; r = st.element.get_or_add_rPr().get_or_add_rFonts()
    for k in list(r.attrib): del r.attrib[k]
    for k in ("ascii", "hAnsi", "cs", "eastAsia"): r.set(qn("w:" + k), "Calibri")
    st.font.size = Pt(tam)
    if color: st.font.color.rgb = RGBColor.from_string(color)
    if negrita is not None: st.font.bold = negrita
for n, t in (("Normal", 11), ("Body Text", 11), ("First Paragraph", 11), ("Compact", 10.5)): fuente(ESTILO[n.lower()], t)
for n, t in ((1, 22), (2, 15), (3, 13), (4, 12)): fuente(ESTILO[f"heading {n}"], t, "1E5B4A", True)
ESTILO["heading 1"].paragraph_format.page_break_before = True
for n in (2, 3, 4): ESTILO[f"heading {n}"].paragraph_format.keep_with_next = True
primero = True
for p in d.paragraphs:
    if p.style.name.lower() == "heading 1" and primero: p.paragraph_format.page_break_before = False; primero = False
    for r in p.runs:
        if r.text.startswith("OJO") and r.bold: r.font.color.rgb = RGBColor(0xB3, 0x4A, 0x00)
for t in d.tables:
    pr = t._tbl.tblPr; b = OxmlElement("w:tblBorders")
    for k in ("top", "left", "bottom", "right", "insideH", "insideV"):
        e = OxmlElement("w:" + k); [e.set(qn("w:" + a), v) for a, v in (("val", "single"), ("sz", "4"), ("space", "0"), ("color", "B8AE98"))]; b.append(e)
    pr.append(b); w = pr.find(qn("w:tblW"))
    if w is None: w = OxmlElement("w:tblW"); pr.append(w)
    w.set(qn("w:type"), "pct"); w.set(qn("w:w"), "5000")
    chico = len(t.columns) > 5
    for i, fila in enumerate(t.rows):
        x = fila._tr.get_or_add_trPr(); x.append(OxmlElement("w:cantSplit"))
        for c in fila.cells:
            if i == 0: sh = OxmlElement("w:shd"); [sh.set(qn("w:" + a), v) for a, v in (("val", "clear"), ("color", "auto"), ("fill", "DDEBE4"))]; c._tc.get_or_add_tcPr().append(sh)
            for p in c.paragraphs:
                p.paragraph_format.space_before = p.paragraph_format.space_after = Pt(2)
                for r in p.runs: r.font.size = Pt(8.5 if chico else 9.5); r.font.bold = True if i == 0 else r.font.bold
d.core_properties.title = "Guía para preparar las clases"; d.save(sal); print("Listo:", sal, len(partes), "partes")
