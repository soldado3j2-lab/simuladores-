# Encargo de gráficos 5 · Mapa de mundos de 8.º EGB (diciembre 2026)

Estilo nuevo de toda la app: **«cuaderno de aventura»** (papel crema, tinta café, lápices de colores suaves).
Mientras no lleguen, el juego dibuja las islas y el robot con código (`26-mapa-mundos.js`), así que **no es urgente**.

Prompt (en inglés, para pegar en la herramienta de imágenes):

> Create 6 SVG illustrations for the world map of a kids' coding game (ages 11–14), in a hand-drawn "adventure notebook" style: flat colours like coloured pencils, warm dark-brown outline (#3e2a17) of about 3 px, slightly wobbly lines, no gradients, no text, transparent background.
> Palette: paper #f6ead0, ink #3e2a17, sand #e9d3a1, sea #9cc9c4, green #2f7d6d, gold #e0a23b, red #d9534f.
> Islands are seen from slightly above (3/4 view), with a sandy shore all around and room in the centre for nothing else.
> 1. `map_isla_pradera.svg` — viewBox 0 0 220 170. A grassy meadow island with round trees and a small hill.
> 2. `map_isla_cueva.svg` — viewBox 0 0 220 170. A rocky island with a dark cave mouth in a brown mountain and a few crystals.
> 3. `map_isla_hielo.svg` — viewBox 0 0 220 170. A snowy island with icy peaks, pine trees with snow and a frozen pond.
> 4. `map_isla_fabrica.svg` — viewBox 0 0 220 170. A volcanic island with a small factory with chimneys, a gentle volcano with a puff of smoke and pipes.
> 5. `map_isla_taller.svg` — viewBox 0 0 220 170. A workshop island: a small robot garage with big gears, a crane and a toolbox.
> 6. `map_robot.svg` — viewBox 0 0 60 66. A small friendly blue robot seen from the front, standing, round head with antenna, two big eyes; it walks on the map between levels.
> Original designs only; do not copy any existing game's map or characters.

Cuando lleguen, ponlos en `src/assets/8egb/` con esos nombres y corre `python build.py`: el mapa los usa solos en lugar de los dibujos por código.
