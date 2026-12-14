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

---

## Versión 2 · «Cuaderno de bocetos» más estilizado (pedido del profesor: menos infantil, para chicos de colegio)

Se pide en dos pasos: primero una **hoja de estilo** (para elegir el look) y después los archivos del juego, usando esa hoja como referencia. El texto está en el mensaje del chat del 14-12-2026 y se repite aquí.

### Paso 1 · Hoja de estilo

> I'm designing the art for a coding game for school students aged 12–17. The game UI already looks like an "adventure sketchbook": cream paper, dark-brown ink, rounded bold font. I want the game art to be STYLISH and cool, not babyish — like the sketchbook of a talented teenage illustrator.
>
> Art direction "Sketchbook Marker":
> - Confident hand-inked outlines with real weight variation (thick on the outer silhouette, thin inside), dark brown-black ink #2b2118, slightly imperfect but never messy.
> - Flat marker colours, limited palette, with the colour fill slightly offset from the outline (1–2 px, like risograph misregistration).
> - Shading: ONE darker tone per colour, applied as clean diagonal hatching or a hard-edged shadow shape. No gradients, no glow, no 3D render look.
> - Shapes: chunky, geometric and a bit exaggerated (big feet, small details grouped), strong readable silhouettes.
> - Doodle accents in empty space: tiny stars, arrows, sparkles, motion lines, like margin doodles in a notebook.
> - Palette (6 colours + paper + ink): paper #f3e7cd, ink #2b2118, tomato #e4572e, teal #2f8a74, mustard #f2b33d, sky #6aa9d8, plum #7b5ea7, sand #d8b48a.
> - Mood: adventurous, smart, a bit techy. Friendly, no violence.
> - Original designs only; do not imitate any existing game, brand or character.
>
> Make ONE style sheet image (1600×1000) showing: the hero robot from the side (idle, run, jump) — a sleek robot with a rounded visor face showing two eye lights, a short antenna, a backpack-like battery and chunky boots; a ground tile with grass; a floating platform; a collectible star; a wooden crate; a button and a gate; a small background strip of hills and trees; and the 8 palette swatches. Give me 3 versions with different line weights (light / medium / bold) so I can choose.

### Paso 2 · Archivos del juego (cuando elijas la versión)

> Using version [LIGHT / MEDIUM / BOLD] of the style sheet as the exact reference, create these SVG files for a side-view 2D platformer. Tiles are 40×40 px and must tile seamlessly.
> Technical: valid SVG with exactly the viewBox given, transparent background (except backgrounds), no text, no embedded bitmaps, no <script>, no external links or fonts, no filters or blur (draw hatching and doodles as paths), under 60 KB per file.
> (lista de 11 archivos: la misma del encargo 6 de arriba, con el robot descrito como en el paso 1)
