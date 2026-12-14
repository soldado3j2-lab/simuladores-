# Encargo 7 · Pisos de la Pradera en estilo «libro de aventuras» (prueba)

Paso 2 del arte (diciembre 2026). Los fondos y el mapa ya son de acuarela; el piso sigue siendo un dibujo plano de computadora y es lo que más se ve en pantalla. Esta es una **prueba con un solo mundo**: si sale bien, se hacen igual la Cueva, el Hielo, la Fábrica y el Taller.

## Qué adjuntar a la IA
1. `src/assets/8egb/tile_meadow_top.svg` y `tile_meadow_fill.svg` (los pisos actuales: el tamaño y la idea).
2. `fondo-1-pradera.webp` del paquete visual 1 (el estilo que hay que imitar).
3. Una captura del juego en la Pradera (para que vea el piso junto al robot).

## Prompt (cópialo tal cual)

> I attach: the current ground tiles of my kids' coding platformer (tile_meadow_top.svg, tile_meadow_fill.svg), the new watercolor background of this world (fondo-1-pradera.webp) and a screenshot of the game.
> Redraw these 4 game pieces so they belong to the same "illustrated adventure book" as the background: hand-inked outline in dark brown #3B2618 (never black), slightly irregular hand-drawn lines, warm soft colours like gouache (no neon, no pure saturated green), 2 or 3 flat tones per colour with a soft darker shade, and a few tiny hand-drawn details (pebbles, grass blades, little flowers). They are gameplay pieces, so keep them CLEAR and readable: solid shapes, good contrast against the pale watercolor background.
> STRICT RULES for every file:
> - SVG only, viewBox exactly as listed, no gradients, no filters, no blur, no text, no embedded images, no <script>, no external links, under 15 KB each.
> - Tiles must repeat seamlessly: the left and right edges of each tile must match exactly so 20 tiles side by side look like one continuous ground; the fill tile must also match top-to-bottom and with the bottom of the top tile.
> - Do NOT draw an outline on the left/right/bottom edges of the tiles (that would show a grid). Only the grass edge on top has the ink outline.
> Pieces:
> 1. tile_meadow_top.svg — viewBox 0 0 40 40. Ground block with grass on top: grass band from y=0 to about y=12 with a wavy ink line under the grass, warm brown earth below with small pebbles.
> 2. tile_meadow_fill.svg — viewBox 0 0 40 40. Only earth (same brown as the bottom of the top tile), a few pebbles, no grass, no outline.
> 3. box.svg — viewBox 0 0 40 40. Wooden crate the robot can push and stand on: light wood planks, ink outline all around, a diagonal brace.
> 4. breakable_wall.svg — viewBox 0 0 40 40. Cracked stone block the robot can break: grey-beige stones with a visible crack, ink outline all around.
> Also make one PNG picture with 10 top tiles in a row, 2 rows of fill tiles below, the crate and the wall on top, over the watercolor background (muestra_pisos.png), so I can check the seams and the style.

## Cómo me lo entregas
Un zip con los 4 SVG y `muestra_pisos.png`. Yo reviso que no traigan nada peligroso, los pongo en `src/assets/8egb/` (reemplazan a los actuales), compruebo que las uniones no se noten y te mando capturas de antes y después.

## Qué revisar tú antes de mandarlo
- En `muestra_pisos.png` **no se deben ver cortes** entre un cuadro y otro.
- El piso se tiene que distinguir bien del fondo (si se confunde con la acuarela, pídele más contraste).
- Nada de negro: los bordes van en café oscuro.
