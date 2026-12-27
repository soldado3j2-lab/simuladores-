"""Une todo en un solo archivo, sin internet. Necesita node.

dist/kipu-ecuador.html        el de los estudiantes: sin las soluciones de los niveles
dist/kipu-ecuador-profe.html  con las soluciones; lo usan las pruebas y no se sube (ver .gitignore)"""
import re, pathlib, subprocess
R = pathlib.Path(__file__).resolve().parent; S = R / 'src'
NIVELES = ['js/01-niveles.js', 'js/05-niveles-auto.js', 'js/07-dificil-mando.js', 'js/08-dificil-auto.js']
def une(profe):
    datos = '' if profe else subprocess.run(['node', str(R / 'datos.js')], capture_output=True, text=True, encoding='utf8', check=True).stdout
    def js(m):
        if profe: return '<script>\n' + (S / m[1]).read_text('utf8') + '</script>\n'
        if m[1] in NIVELES: return '<script>\n"use strict";\n' + datos + '</script>\n' if m[1] == NIVELES[0] else ''
        return '<script>\n' + re.sub(r'/\*SOL\*/.*?/\*FIN-SOL\*/', '', (S / m[1]).read_text('utf8'), flags=re.S) + '</script>\n'
    h = (S / 'index.html').read_text('utf8')
    h = h.replace('<link rel="stylesheet" href="estilo.css">', '<style>\n' + (S / 'estilo.css').read_text('utf8') + '</style>')
    h = re.sub(r'<script src="(.+?)"></script>', js, h)
    assert not re.search(r'<script src=|<link ', h)
    if not profe: assert not re.search(r'"(sol|bot|guion)":|\b(sol|bot|guion):|LISTO\[|\.sol\b', h), 'quedó una solución en el archivo de los estudiantes'
    (R / 'dist').mkdir(exist_ok=True); f = R / 'dist' / ('kipu-ecuador-profe.html' if profe else 'kipu-ecuador.html'); f.write_text(h, 'utf8')
    # la letra y los bloques que comparten todos los juegos
    subprocess.run(['node', str(R.parent / 'comun' / 'aplicar.mjs'), str(f), 'kipu'], check=True, stdout=subprocess.DEVNULL); print(f.name, f.stat().st_size // 1024, 'KB')
une(True); une(False)
