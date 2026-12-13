# Encargo 2 · 8.º EGB (Robo Misiones): escenarios distintos, NPC, efectos y sonidos

**Recibido y conectado (diciembre 2026):** los 112 SVG están en `src/assets/8egb/` y los usa `24-arte.js`.

El profesor pega el prompt de abajo en su herramienta creadora y envía **un .zip** con todo.
Cuando llegue, lo descomprimo en `src/assets/8egb/` (SVG) y `src/assets/8egb/sonidos/` (audio),
lo conecto y regenero el `dist` (sigue funcionando sin internet: todo queda dentro del HTML).

Cómo se usa cada cosa en el juego:
- **Variantes de fondo** (`bg_<mundo>_far_2/_3`): cada misión de un mundo elige una variante
  distinta (mañana, atardecer, noche…), para que las misiones seguidas no se vean iguales.
- **Decoraciones** (`deco_<mundo>_1…6`): adornos sin colisión que se reparten sobre el suelo
  según la misión (flores, hongos, carteles, cristales, tuberías…).
- **Taller de NPC** (mundo 5) deja de usar el arte de la Pradera: `workshop`.
- **Mundos futuros** (`sky`, `desert`, `neon`): para los mundos nuevos con dificultad.
- **Efectos** (`fx_*`) y **corazones** del modo aventura reemplazan a los dibujos hechos con código
  y a los emojis.

---

## Prompt para los gráficos (en inglés)

````text
Create a second batch of 2D game sprites as standalone SVG files for an existing side-view
platformer for 11–12 year old students (the hero is a small blue robot that students program
with Scratch-like blocks). All art must be original (do not imitate any existing game, brand or
character). Deliver EVERYTHING as ONE .zip file containing a folder "svg/" with exactly the file
names below (lowercase, no spaces). If you cannot make a zip, give each file in its own code
block preceded by a line with its exact file name.

=== GLOBAL RULES (same as the first batch) ===
- One self-contained SVG per file. No <image>, no external links, no fonts, no <text>, no CSS
  classes or <style> blocks (inline attributes only), no scripts, no filters/blur.
  Gradients are fine.
- Transparent background unless it is a far background.
- Style: flat cartoon vector, bright and cheerful, rounded shapes, simple 1–2 tone shading,
  dark outline #1C1C1E with stroke-width 2.
- Characters face RIGHT; feet touch the BOTTOM edge of the viewBox, horizontally centered.
- Kid-friendly: no weapons, no blood, no scary faces. Enemies look silly or mischievous.
- Keep files small (backgrounds under ~25 KB, everything else under ~8 KB).
- Backgrounds and tiles must tile seamlessly left-right.

=== GOAL OF THIS BATCH ===
Right now every level inside a world looks identical, and different worlds feel too similar.
Make each world visually unmistakable (its own palette, silhouette shapes and props), and give
every world several looks so consecutive levels feel different.
Existing worlds and their mood:
- meadow  = sunny green hills, flowers, trees (greens, sky blue, warm yellow)
- cave    = brown/amber rock, glowing crystals, mine rails, lanterns (dark browns, teal glow)
- ice     = snow, frozen lake, pines, aurora (white, cyan, lilac)
- factory = volcano factory with lava, pipes, chimneys, conveyor belts (charcoal, orange, red)
- workshop (NEW, world 5) = a cheerful robot workshop where students program little enemy
  robots: workbenches, gears, screens with simple code-block shapes (no letters), cables,
  toolboxes, checkered test floor (purple #7D3CFF accents, steel grays, warm lights)

=== 1. BACKGROUND VARIANTS — viewBox="0 0 800 480" ===
For each world W in: meadow, cave, ice, factory, workshop:
- bg_W_far.svg     (default look; for workshop this is new)
- bg_W_far_2.svg   (a different time/mood, e.g. sunset, storm, deeper area)
- bg_W_far_3.svg   (another one, e.g. night with stars/glow, or a different area of the world)
- bg_W_near.svg, bg_W_near_2.svg, bg_W_near_3.svg
                   (closer scenery in the lower half, TRANSPARENT top half, for parallax;
                    each near layer must match its far layer's lighting)
Variant ideas: meadow → morning / sunset / starry night with fireflies;
cave → amber mine / crystal grotto (teal) / underground river;
ice → bright day / blizzard / night aurora; factory → day smoke / eruption red sky / night
neon control area; workshop → day lab / testing arena with spotlights / night shift with screens.
Soft, slightly desaturated colors so the hero and tiles stand out.

=== 2. TILES for the new world — viewBox="0 0 40 40" ===
- tile_workshop_top.svg, tile_workshop_fill.svg
- tile_workshop_platform.svg viewBox="0 0 40 16"

=== 3. DECORATIONS (no collision) — viewBox="0 0 40 40", object sits on the BOTTOM edge ===
For each world W in: meadow, cave, ice, factory, workshop, six small props:
- deco_W_1.svg … deco_W_6.svg
Examples: meadow: flower bunch, mushroom, bush, wooden sign with an arrow, rock with grass,
butterfly on a flower; cave: crystal cluster, lantern on a post, mine cart wheel,
stalagmite, glowing mushroom, wooden barrel; ice: small pine, snowman with robot face,
ice crystal, snow pile, igloo-style mini dome, frozen bush; factory: pipe valve, warning cone,
small barrel, steam vent, gear pile, cooled lava rock; workshop: toolbox, gear stack,
small screen on a stand, cable spool, spare robot head, traffic cone.

=== 4. PROGRAMMABLE ENEMY ROBOT (NPC) — viewBox="0 0 48 48" ===
A small mischievous purple robot (#7D3CFF body, #5A2BC4 shade), clearly different from the
hero (rounder, one big eye, antenna with a little ball). Silly, not evil.
- npc_idle.svg, npc_walk_1.svg, npc_walk_2.svg, npc_jump.svg
- npc_shoot.svg   (arm forward, a small spark at the hand — it throws an energy orb)
- npc_off.svg     (powered down: sitting, eye closed as a line, little "zzz"-style spiral
                   drawn with shapes, NOT text)
- orb_npc_1.svg, orb_npc_2.svg  viewBox="0 0 20 20" (purple energy orb, 2-frame pulse)

=== 5. VISUAL EFFECTS — transparent, will be scaled and faded by the game ===
- fx_dust.svg       viewBox="0 0 48 24" (dust puff when jumping/landing)
- fx_spark.svg      viewBox="0 0 48 48" (comic impact star when the robot taps something;
                    friendly, yellow/white, no violence)
- fx_puff.svg       viewBox="0 0 48 48" (smoke puff when an enemy powers down)
- fx_ring.svg       viewBox="0 0 64 64" (shockwave ring for screen shake / boom)
- fx_sparkle.svg    viewBox="0 0 32 32" (4-point twinkle for picking up stars)
- fx_confetti.svg   viewBox="0 0 64 64" (confetti burst for winning)
- fx_splash.svg     viewBox="0 0 48 32" (water splash)
- fx_heart.svg      viewBox="0 0 24 24" (small floating heart)
- fx_note.svg       viewBox="0 0 24 24" (small floating music note shape)

=== 6. ADVENTURE MODE HUD — viewBox="0 0 24 24" ===
- heart_full.svg, heart_empty.svg   (lives)
- diff_easy.svg, diff_hard.svg, diff_heavy.svg  (difficulty badges: green leaf/shield,
  orange flame, red double lightning bolt)

=== 7. FUTURE WORLDS (same rules as sections 1–3) ===
For each W in: sky (floating islands and clouds), desert (sand dunes and ancient ruins),
neon (night city with neon lights):
- bg_W_far.svg, bg_W_near.svg, tile_W_top.svg, tile_W_fill.svg, tile_W_platform.svg,
  deco_W_1.svg … deco_W_4.svg

Before drawing everything, first show me ONLY bg_workshop_far.svg, npc_walk_1.svg and
bg_meadow_far_2.svg so I can approve the style; then produce the rest and the zip.
````

---

## Sonidos

**Hecho (diciembre 2026):** los sonidos y la música se generan con síntesis en `09-sonido.js` (no hace falta mandar archivos). Si algún día se quieren sonidos grabados, estos son los nombres y fuentes; se pueden reemplazar uno por uno.

**Formato:** `.ogg` o `.mp3`, mono, cortos (menos de 1 s los efectos), sin silencio al inicio,
menos de ~30 KB cada uno. Música opcional: bucle corto (20–40 s) por mundo, menos de ~400 KB.
Mándalos en el mismo zip, en una carpeta `sonidos/`, con estos nombres:

| Archivo | Cuándo suena |
|---|---|
| `jump` | el robot salta |
| `djump` | doble salto |
| `land` | cae al suelo (muy suave) |
| `star` | coge una estrella |
| `pick` / `drop` | coge / suelta una caja |
| `hit` | el robot da un golpe (pegar) |
| `pop` | un enemigo se apaga o lanza un orbe |
| `hurt` | el robot pierde una vida |
| `door` | se abre una puerta o un botón |
| `boom` | explosión de efecto (bloque del alumno) |
| `coin` | moneda (bloque del alumno) |
| `power` | poder (bloque del alumno) |
| `shield` | activa el escudo |
| `dash` | embestida / correr |
| `glide` | planear (soplido suave) |
| `laser` | láser de la fábrica |
| `slime` | aplasta un slime |
| `boss_hit` / `boss_down` | golpe al jefe / jefe derrotado |
| `snap` | un bloque encaja en el editor (clic muy corto) |
| `click` | botones de la interfaz |
| `win` | gana la misión (jingle de 1–2 s) |
| `lose` | se acaban las vidas (jingle triste, corto) |
| `start` | empieza la aventura |
| `music_meadow`, `music_cave`, `music_ice`, `music_factory`, `music_workshop` | (opcional) música de cada mundo |

**De dónde sacarlos (gratis, se pueden usar en clase y en la app sin pagar):**
- **Kenney.nl** → Assets → Audio: packs «Interface Sounds», «Impact Sounds», «Digital Audio»,
  «Music Jingles» y «Retro Sounds». Licencia CC0 (no hay que dar crédito). Es lo más recomendado.
- **sfxr.me** (jsfxr): generador de sonidos retro en el navegador; botones «Jump», «Pickup/Coin»,
  «Hit/Hurt», «Powerup», «Explosion». Exportas el `.wav`. Buen estilo para el robot.
- **OpenGameArt.org**: filtra por licencia **CC0**.
- **Freesound.org**: filtra por licencia **Creative Commons 0** (necesita cuenta gratis).
- **Pixabay → Sound Effects y Music**: gratis, sin crédito obligatorio.
- Si bajas `.wav`, no hay problema: yo los convierto a `.ogg` pequeño antes de meterlos.

Evita sonidos de armas, gritos o golpes realistas: que suenen a juguete o a robot.
