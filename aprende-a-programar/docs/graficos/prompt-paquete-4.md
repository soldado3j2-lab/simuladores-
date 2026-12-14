# Encargo 9 · Paquete 4: isla Cielo, terrenos y mecánicas del camino Solo

Todo junto, como pidió el profesor (diciembre 2026). Va en **5 partes**: pide **una parte por conversación**, en este orden. Lo que falte se sigue viendo con el dibujo hecho por código, así que el juego funciona aunque mandes solo algunas partes.

## Qué adjuntar SIEMPRE
1. `plataformas/pradera-centro.png` del paquete 2 (cómo es un piso).
2. `fondo-1-pradera.webp` del paquete visual 1 (el estilo de los fondos).
3. Una captura de un nivel Solo (te mando `solos.png`) y una de la pantalla temática (`tema.png`).

## Reglas para todas las partes (pégalas al inicio de cada prompt)

> I attach images from my kids' coding platformer «Robo Misiones»: a ground piece, a watercolor background and screenshots. Match this art style exactly: an illustrated adventure book. Hand-inked outline in dark brown #3B2618 (never black), soft watercolor/gouache colours, warm paper feel, cute and friendly, no violence.
> STRICT RULES for every file:
> - PNG with a fully transparent background (no paper texture, no white halo), except the backgrounds and island maps, which are full pictures.
> - One drawing per file, centred, exactly the size listed. Do not crop the drawing at the edges.
> - No text, no letters, no numbers inside the drawings.
> - File names exactly as listed.
> Also send one preview PNG with all the pieces of this part on the attached game screenshot, so I can check the size and the style.

## Parte A · La isla Cielo (mundo nuevo)

> PART A: a new world, «Cielo» (sky): floating islands above the clouds, a small windmill, hot-air balloons, rainbows, soft blue and cream colours, golden morning light. It is reached through a magic portal.
> - `isla_cielo.png` — 1280×720, full picture, top view like a treasure map of one floating island with a dotted path that winds through 8 stops (leave round empty clearings at the stops), a portal at the start and a castle in the clouds at the end.
> - `fondo_cielo.png` — 1280×720, full picture, side view for the platformer background: clouds, far floating islands, balloons. Calm and pale, so the game pieces stand out.
> - `plat_cielo_izq.png`, `plat_cielo_centro.png`, `plat_cielo_der.png` — 304×176 each, transparent: a cloud-and-grass floating ground (left end, middle piece that repeats side by side, right end), same size and layout as the attached pradera-centro.png.
> - `portal_cielo.png` — 160×200, transparent: a round magic portal with a stone frame and swirling light.

## Parte B · Terrenos: rampas y relleno que no se repite

> PART B: ground pieces for the 6 worlds that already exist: pradera (meadow), cueva (cave), hielo (ice), fabrica (volcano factory), taller (workshop), desierto (desert). Use the same materials as each world's current ground.
> For EACH world (replace <mundo> by the world name):
> - `plat_<mundo>_rampa_sube.png` — 160×160, transparent: a slope that goes UP from the bottom-left corner to the top-right corner. The surface (grass, snow, sand, metal…) follows the diagonal; the inside is the same earth/rock as the ground fill.
> - `plat_<mundo>_rampa_baja.png` — 160×160: the mirror, going DOWN from top-left to bottom-right.
> - `plat_<mundo>_relleno2.png` and `plat_<mundo>_relleno3.png` — 160×160 each: two more versions of the underground fill (different pebbles, roots, crystals, pipes…), so a big wall does not look like the same square repeated. They must tile seamlessly with each other on all 4 sides.
> - `plat_<mundo>_lado.png` — 160×160: the side of a tall ground column (outline only on the LEFT edge), for walls and towers.

## Parte C · Las mecánicas del camino Solo

> PART C: interactive pieces. They must be very readable (good contrast against the backgrounds). Transparent PNG, 160×160 each unless said otherwise:
> - `resorte.png` and `resorte_aplastado.png` — a garden spring pad (pradera): a coil with a wooden top, normal and squashed.
> - `cuerda.png` — 80×160: a piece of thick rope with knots (cueva). It must repeat seamlessly top to bottom.
> - `cuerda_gancho.png` — 80×80: the hook/anchor where the rope hangs from the ceiling.
> - `viento.png` — 160×160: a soft upward air current (hielo): pale blue swirls and tiny snowflakes going up, semi-transparent. Must repeat seamlessly top to bottom.
> - `ventilador.png` — 160×80: the icy vent on the floor where the wind comes from.
> - `ascensor.png` — 320×80: a metal elevator platform with yellow-black safety stripes and two cable hooks (fabrica).
> - `arena_suelta.png`, `arena_suelta_grieta.png` — 160×160: a sand block (desierto), normal and about to crumble (cracks, falling grains).

## Parte D · Fondos altos para los niveles verticales

> PART D: the Solo levels are VERTICAL (the camera goes up or down). For each world make a tall background, 720×2160, full picture, same style and colours as its current background, calm and pale:
> - `fondo_pradera_alto.png` — from the meadow at the bottom up through a giant oak tree to the sky.
> - `fondo_cueva_alto.png` — a deep well: light at the top, crystals and darkness at the bottom.
> - `fondo_hielo_alto.png` — an ice crevasse: blue walls, snow falling, light at the top.
> - `fondo_fabrica_alto.png` — a factory shaft: pipes and girders going down to glowing lava at the bottom.
> - `fondo_desierto_alto.png` — a crumbling sandstone tower going up to the hot sky.
> The top and bottom 200 px must be quiet (no important details), because I blend them.

## Parte E · Adornos de la pantalla de cada mundo

> PART E: small decorations for the app screens of each world (the page frame around the game). Transparent PNG:
> - `adorno_<mundo>.png` — 96×96 each, for pradera, cueva, hielo, fabrica, taller, desierto, cielo: a tiny emblem of the world (a daisy, a crystal, a snowflake, a gear, a wrench, a cactus, a cloud).
> - `esquina_<mundo>.png` — 200×200 each, same 7 worlds: a corner ornament for the bottom-left corner of the screen (vines, crystals, icicles, pipes, tools, desert plants, clouds), drawn as if growing from the corner.
> - `ico_solo.png` — 96×96: a small climbing robot with a rope (the icon of the Solo path), same style as the other icons.

## Cómo me lo entregas
Un zip por parte, con los archivos en la raíz y la imagen de muestra. Yo reviso que no traigan nada raro, los limpio, los convierto a WebP y te mando capturas de antes y después.

## Qué revisar tú antes de mandarlo
- En las muestras, **no se deben ver cortes** entre piezas que se repiten (relleno, cuerda, viento).
- Las rampas: la superficie va **exacto de esquina a esquina** (abajo-izquierda → arriba-derecha en «sube»).
- Nada de negro: los bordes van en café oscuro.
