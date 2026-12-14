# Encargo de gráficos 4 · 8.º EGB (diciembre 2026)

Mismo estilo que los encargos anteriores (SVG plano, contorno oscuro de 3 px, sin texto, fondo transparente, viewBox cuadrado 0 0 256 256).

Prompt (en inglés, para pegar en la herramienta de imágenes):

> Create 3 SVG sprites for a 2D kids' platformer (ages 11–14), flat vector style with a dark 3 px outline, matching the existing robot platformer set. Transparent background, square viewBox 0 0 256 256, no text.
> Character: a giant friendly-but-spooky cave **bat boss**, deep purple body, big pointed ears, small white fangs (cute, not scary), wide leathery wings.
> 1. `boss_bat_idle.svg` — hovering, wings half open, glowing yellow eyes.
> 2. `boss_bat_attack.svg` — diving forward horizontally, wings swept back, glowing red eyes, mouth open in a screech.
> 3. `boss_bat_dizzy.svg` — upside down on the ground, wings folded, swirly "x x" eyes, three small stars around the head.
> No blood, no violence; the boss only looks dizzy when defeated.

Mientras no lleguen, el juego dibuja el murciélago con código (`drawBat` en `11-dibujo.js`). Cuando lleguen, ponlos en `src/assets/8egb/` y corre `python build.py`.
