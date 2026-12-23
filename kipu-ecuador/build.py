"""Une todo en dist/kipu-ecuador.html: un solo archivo, sin internet."""
import re, pathlib
R = pathlib.Path(__file__).parent; S = R / 'src'
h = (S / 'index.html').read_text('utf8')
h = h.replace('<link rel="stylesheet" href="estilo.css">', '<style>\n' + (S / 'estilo.css').read_text('utf8') + '</style>')
h = re.sub(r'<script src="(.+?)"></script>', lambda m: '<script>\n' + (S / m[1]).read_text('utf8') + '</script>\n', h)
assert 'src="' not in h
(R / 'dist').mkdir(exist_ok=True); (R / 'dist/kipu-ecuador.html').write_text(h, 'utf8'); print(len(h) // 1024, 'KB')
