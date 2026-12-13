# Prompt de gráficos SVG · 8.º EGB (Robo Misiones, juego 1)

El profesor genera los gráficos en su propia herramienta con este prompt y envía el código SVG
(o PNG con fondo transparente). Cuando lleguen, se incrustan en la app para que siga funcionando
sin internet. Mientras tanto el juego usa los dibujos hechos con código.

Notas:
- Al jugador 2 se le cambia el color en el juego, reemplazando #0A84FF y #0062CC. Por eso el robot
  debe usar exactamente esos dos azules.
- Primero se aprueba el estilo con 3 piezas (robot_idle_1, robot_walk_1 y tile_meadow_top) y después
  se genera el resto.

````text
Create a complete set of 2D game sprites as standalone SVG code for a side-view platformer
for 11–12 year old students. The hero is a small friendly robot that the player teaches new
abilities, one by one. All art must be original (do not imitate any existing game, brand or
character).

=== GLOBAL RULES (apply to every file) ===
- One self-contained SVG per sprite. No <image>, no external links, no fonts, no <text>,
  no CSS classes or <style> blocks (use inline attributes), no scripts, no filters/blur.
  Gradients (linearGradient/radialGradient) are fine.
- Transparent background. No frame, no shadow under the feet (the game draws it).
- Style: flat cartoon vector, bright and cheerful, rounded shapes, simple 1–2 tone shading,
  dark outline #1C1C1E with stroke-width 2 (same width everywhere for consistency).
- Characters face RIGHT. Feet touch the BOTTOM edge of the viewBox and are horizontally centered,
  so frames line up when animated.
- Same proportions, colors and outline in every frame of a character.
- Kid-friendly: no weapons, no blood, no scary faces. Enemies look silly, not evil.
- Keep each file small (under ~8 KB): few paths, no hidden layers.
- Deliver each file in its own code block, preceded by a line with its exact file name.

=== 1. HERO ROBOT — viewBox="0 0 64 64" ===
Small round-headed robot with a screen face (two big friendly eyes), short antenna with a ball
tip, compact body, two arms, two short legs. A small lamp on the forehead.
COLOR RULE (important, so the game can recolor it for player 2): use EXACTLY #0A84FF for the
main body color and EXACTLY #0062CC for its shaded parts; do not use any other blue.
Face screen #1C1C1E, eyes #64D2FF, metal details #E5E5EA / #8E8E93.
Files:
- robot_idle_1.svg, robot_idle_2.svg   (standing; frame 2 = antenna slightly bounced)
- robot_walk_1.svg … robot_walk_4.svg  (walk cycle, 4 frames)
- robot_run_1.svg, robot_run_2.svg     (leaning forward, longer stride, small speed lines behind)
- robot_jump.svg                       (going up, knees bent, arms up)
- robot_fall.svg                       (going down, legs straight, arms out)
- robot_doublejump.svg                 (mid-air flip/spin pose with small sparkle puffs under feet)
- robot_crouch.svg                     (crouching; total height only ~60% of standing, feet still on bottom edge)
- robot_carry.svg                      (standing, both arms raised above head as if holding a box)
- robot_punch.svg                      (one arm extended forward with a big cartoon glove-fist, motion lines)
- robot_dash.svg                       (horizontal lunge forward, body stretched, motion streaks)
- robot_shield.svg                     (arms crossed in front, bracing)
- robot_glide.svg                      (holding a small propeller/umbrella above, legs dangling)
- robot_hurt.svg                       (knocked back, eyes as "x x" swirls, sparks — comic, not violent)
- robot_happy.svg                      (jumping with joy, both arms up — victory pose)
Extra overlay (same 64x64, centered on the robot):
- fx_shield_bubble.svg                 (semi-transparent cyan energy bubble, fill-opacity 0.35)

=== 2. ENEMIES ===
- slime_1.svg, slime_2.svg   viewBox="0 0 48 40"  (cute purple slime #AF52DE, 2-frame squish)
- slime_flat.svg             viewBox="0 0 48 40"  (squashed flat with dizzy stars — defeated)
Bosses, viewBox="0 0 160 160", each with 3 files: _idle, _attack, _dizzy (stunned/powered down):
- boss_slimeking_*  : giant purple slime with a small golden crown
- boss_mole_*       : giant mole with a miner helmet and lamp (attack = popping up from a hole)
- boss_yeti_*       : fluffy white yeti with blue face (attack = charging run)
- boss_mecha_*      : big friendly-looking orange mech robot; _dizzy shows its chest core open
  and glowing, with smoke puffs

=== 3. WORLD TILES — viewBox="0 0 40 40" (must tile seamlessly left-right) ===
For each world W in: meadow, cave, ice, factory
- tile_W_top.svg       (ground block with its top surface: grass / rocky / snow / metal plate)
- tile_W_fill.svg      (ground block below the surface; must tile seamlessly in all directions)
- tile_W_platform.svg  viewBox="0 0 40 16" (thin floating platform)
Shared hazards and terrain, viewBox="0 0 40 40":
- spikes.svg, ice_floor.svg (slippery shiny ice block), water_1.svg, water_2.svg,
  lava_1.svg, lava_2.svg (2-frame animated surfaces),
  conveyor_right_1.svg, conveyor_right_2.svg (arrows/rollers moving right; the game mirrors it for left),
  breakable_wall.svg (cracked bricks), low_ceiling.svg (cave rock block with stalactites hanging down),
  laser_emitter.svg (ceiling device pointing down; the beam is drawn by the game)

=== 4. OBJECTS ===
viewBox="0 0 40 40" unless noted:
- star.svg (golden collectible), key.svg, button_up.svg, button_down.svg,
  box.svg (wooden crate), crystal.svg (glowing cave crystal), rock.svg (falling rock),
  icicle.svg (hanging icicle), mole_hole.svg (dirt hole seen from the side)
- flag_1.svg, flag_2.svg   viewBox="0 0 40 80" (goal flag on a pole, 2-frame waving)
- door_closed.svg, door_open.svg   viewBox="0 0 40 80"
- gate.svg                 viewBox="0 0 40 80" (metal bars gate; keep it neutral gray — the game tints it)
- minecart.svg             viewBox="0 0 80 48"

=== 5. BACKGROUNDS — viewBox="0 0 800 480", must tile seamlessly left-right ===
For each world W in: meadow, cave, ice, factory, two layers:
- bg_W_far.svg   (full sky/backdrop: distant hills / cave walls with crystals / snowy
                  mountains and aurora / volcano with factory chimneys)
- bg_W_near.svg  (closer layer of scenery in the lower half, TRANSPARENT top half, for parallax)
Soft, slightly desaturated colors so the hero and tiles stand out in front.

=== 6. HOME SCREEN ===
- home_hero.svg viewBox="0 0 640 240": the blue robot and an orange copy of it (#FF9F0A instead
  of #0A84FF, #C77700 instead of #0062CC) running happily on a meadow toward a star, with a
  slime peeking from the right. No text.

Before drawing everything, first show me ONLY robot_idle_1.svg, robot_walk_1.svg and
tile_meadow_top.svg so I can approve the style; then produce the rest in the same style.
````
