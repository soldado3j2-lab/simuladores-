# Estilo dibujado a mano · cómo pedir los SVG (diciembre 2026)

Muestras de los 3 estilos: lienzo «Propuestas de estilo dibujado a lápiz» en claude.ai.

Propuestas para elegir el estilo: A «Lápiz de colores» (recomendado, combina con el «cuaderno de aventura»), B «Tinta y acuarela», C «Crayón grueso».

**Cómo se usa:** pega primero el **bloque de estilo** (el del estilo que elijas) y debajo **la lista de archivos**. Pide siempre con **los mismos nombres de archivo**: así, al ponerlos en `src/assets/8egb/` y correr `python build.py`, reemplazan a los actuales sin tocar el código.

Empieza por el **encargo 6 · prueba de estilo** (11 archivos de la Pradera). Si te gusta cómo se ve en el juego, se piden los demás mundos con el mismo bloque de estilo.

## Bloque de estilo A · Lápiz de colores (recomendado)

> Style for ALL images: hand-drawn coloured-pencil illustration for a kids' coding game (ages 11–17), like a drawing in an adventure notebook.
> - Outline: warm graphite brown (#4a3b2c), 2–3 px, slightly wobbly and uneven like a real pencil line, round caps.
> - Fill: coloured-pencil hatching — visible diagonal strokes (about 35°) over a pale base of the same colour, drawn as SVG paths, a bit denser in shadow areas. Leave tiny paper gaps near the edges.
> - Palette: paper #f6ead0, graphite #4a3b2c, orange #e8743b, blue #4f8fd6, green #6fae4a, yellow #f2c230, brown #b07a4f, red #d9534f, purple #8a6bbd.
> - Clean and readable at small size: simple shapes, strong silhouette, the main character must stand out from the background.
> - Technical: valid SVG, exact viewBox given for each file, transparent background (except backgrounds), no text, no embedded bitmaps, no `<script>`, no external links, no filters or blur (draw the texture with paths), under 60 KB per file.
> - Original designs only; do not copy any existing game's characters, art or levels. Friendly, no violence.

## Bloque de estilo B · Tinta y acuarela

> Style for ALL images: hand-drawn ink and watercolour illustration for a kids' coding game (ages 11–17), like a picture book.
> - Outline: black-brown ink (#1f1a17), 2.5–3 px, confident line with slight thickness variation.
> - Fill: soft watercolour washes (flat shapes with 2–3 slightly offset translucent layers, opacity 0.6–0.85), the colour bleeds a little past the outline in some places, lighter in the centre and darker on the edges.
> - Palette: paper #fbf6ea, ink #1f1a17, orange #e8743b, blue #4f8fd6, green #6fae4a, yellow #f2c230, brown #b07a4f, red #d9534f.
> - The main character must be more saturated than the background so it stands out.
> - Technical: (igual que en A).

## Bloque de estilo C · Crayón grueso

> Style for ALL images: bold wax-crayon illustration for a kids' coding game (ages 11–17), like a poster drawn with crayons.
> - Outline: thick dark-brown crayon line (#3a2a1a), 4–5 px, rough grainy edges.
> - Fill: solid crayon colours with visible grain (small irregular gaps drawn as paths), simple strong shapes.
> - Palette: (igual que en A).
> - Technical: (igual que en A).

## Encargo 6 · prueba de estilo (Pradera, 11 archivos)

Pega el bloque de estilo y luego esto:

> Create these 11 SVG files for a side-view 2D platformer. Tiles are 40×40 px and must tile seamlessly side by side.
> 1. `robot_idle_1.svg` — viewBox 0 0 64 64. The hero: a small friendly orange-and-blue robot seen from the side facing right, standing; square-ish blue head with an antenna, two big round eyes, orange body, short legs.
> 2. `robot_walk_1.svg` — viewBox 0 0 64 64. Same robot mid-step (one leg forward).
> 3. `robot_jump.svg` — viewBox 0 0 64 64. Same robot jumping, arms up, legs tucked.
> 4. `tile_meadow_top.svg` — viewBox 0 0 40 40. Ground tile: grass on top (about 10 px), brown earth below. Tiles left-right without seams.
> 5. `tile_meadow_fill.svg` — viewBox 0 0 40 40. Earth only (below the top tile), a few small pebbles. Tiles in all directions.
> 6. `tile_meadow_platform.svg` — viewBox 0 0 40 16. A floating wooden-plank platform piece (tiles left-right).
> 7. `star.svg` — viewBox 0 0 40 40. A yellow collectible star with a small shine.
> 8. `box.svg` — viewBox 0 0 40 40. A wooden crate the robot can carry.
> 9. `bg_meadow_far.svg` — viewBox 0 0 800 480. Far background: sky with soft clouds and distant rolling hills (low contrast, no characters).
> 10. `bg_meadow_near.svg` — viewBox 0 0 800 480. Near background layer: trees and bushes along the bottom half, transparent top so the far layer shows (parallax).
> 11. `deco_meadow_1.svg` — viewBox 0 0 40 40. A small flower bush decoration.

Cuando lleguen, mándamelos en un zip: los reviso (sin scripts ni enlaces externos), los pongo en el juego y te muestro capturas antes de pedir el resto.
