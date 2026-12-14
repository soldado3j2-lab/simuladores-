> ✅ **Recibido y conectado** (diciembre 2026): 26 SVG en `src/assets/8egb/`.

# Encargo 3 · 8.º EGB (Robo Misiones): niveles largos, estaciones y mapa por mundos

**Pendiente (diciembre 2026).** Pega el prompt de abajo en tu herramienta creadora y envía
**un .zip**. Cuando llegue, lo descomprimo en `src/assets/8egb/`, lo conecto y regenero el `dist`.

Hasta que llegue, el juego ya funciona: estas piezas hoy se dibujan con código o con emojis.

Cómo se usa cada cosa en el juego:
- **Estaciones** (`station_block`, `station_idea`, `checkpoint_off/on`): los postes 🧩, 💡 y 📍
  de los niveles largos.
- **Puerta parlante** (`talk_door`): se abre cuando el robot «dice» algo cerca.
- **Roca gigante** (`boulder`): la que rueda detrás del robot en la Cueva.
- **Carteles de zona** (`sign_*`): avisan antes de un tramo oscuro, de láseres fijos,
  del campo magnético (sin teclas) o de la roca.
- **Rejas y botones de colores**: hoy la reja es una sola y se pinta encima; con estas se ven mejor
  en los puzzles cooperativos.
- **Íconos del mapa** (`icon_level`, `icon_coop`, `icon_boss`, `icon_own`): reemplazan los emojis
  de las tarjetas «Nivel 1 / 2», «Cooperativo», «Jefe» y «Tu nivel».
- **Jefe del Taller** (`boss_bigbot_*`): solo si decides que el Taller tenga jefe.

---

## Prompt para los gráficos (en inglés)

````text
Create a third batch of 2D game sprites as standalone SVG files for an existing side-view
platformer for 11–12 year old students (the hero is a small blue robot that students program
with Scratch-like blocks). All art must be original (do not imitate any existing game, brand or
character). Deliver EVERYTHING as ONE .zip file containing a folder "svg/" with exactly the file
names below (lowercase, no spaces). If you cannot make a zip, give each file in its own code
block preceded by a line with its exact file name.

=== GLOBAL RULES (same as the previous batches) ===
- One self-contained SVG per file. No <image>, no external links, no fonts, no <text>, no CSS
  classes or <style> blocks (inline attributes only), no scripts, no filters/blur.
  Gradients are fine.
- Transparent background.
- Style: flat cartoon vector, bright and cheerful, rounded shapes, simple 1–2 tone shading,
  dark outline #1C1C1E with stroke-width 2. Match the look of the existing tiles and robot.
- Objects stand on the BOTTOM edge of the viewBox, horizontally centered.
- Kid-friendly: no weapons, no blood, no scary faces.
- No letters or numbers anywhere (the game is in Spanish; text is drawn by code).
- Keep each file under ~8 KB.

=== CONTEXT ===
The levels are now long side-scrolling routes. Along the route there are "stations": posts
where the game pauses and teaches a new programming block, or simply saves progress.
Each world also has a one-screen puzzle level for two robots that uses colored buttons and
gates.

=== 1. STATIONS AND CHECKPOINTS — viewBox="0 0 40 80" ===
- station_block.svg  A friendly signpost/kiosk with a big jigsaw-puzzle-piece shape on top in
                     orange #FF9F0A (means "new programming block here").
- station_idea.svg   Same post, but with a glowing light bulb on top in yellow #FFD60A
                     (means "change your program here").
- checkpoint_off.svg A thin post with a folded gray banner/pennant (not reached yet).
- checkpoint_on.svg  Same post, banner open and green #30D158 with a small sparkle (reached).

=== 2. TALKING DOOR — viewBox="0 0 40 80" ===
- talk_door.svg      A tall purple door (#5E3AA8 / #8F6BE8) with a small speaker grille and a
                     cute mouth-like slot; a white speech bubble with three dots floats above
                     its top edge (inside the viewBox). It opens when the robot "says" something.

=== 3. ROLLING BOULDER — viewBox="0 0 120 120" ===
- boulder.svg        A big round gray-brown cave boulder, with cracks and a few small crystals,
                     drawn so it looks good when the game ROTATES it (keep it round, no shadow
                     baked in, centered in the viewBox).

=== 4. ZONE SIGNS — viewBox="0 0 40 80" (a post with a square sign, icon only) ===
- sign_dark.svg      Sign with a flashlight icon (a dark zone is coming: turn on your lamp).
- sign_laser.svg     Sign with a red laser beam and a shield icon (lasers that never turn off).
- sign_magnet.svg    Sign with a horseshoe magnet and a crossed-out key cap icon (keys don't
                     work here, use the game loop).
- sign_boulder.svg   Sign with a rolling boulder and speed lines (run!).

=== 5. COLORED GATES AND BUTTONS ===
Gates, viewBox="0 0 40 40" (vertical bars that tile vertically, so the top and bottom edges
must connect cleanly):
- gate_red.svg, gate_blue.svg, gate_green.svg   (bars in #FF453A, #0A84FF, #30D158)
Buttons, viewBox="0 0 40 40" (a floor button sitting on the bottom edge):
- button_red_up.svg, button_red_down.svg
- button_blue_up.svg, button_blue_down.svg
- button_green_up.svg, button_green_down.svg

=== 6. MAP ICONS — viewBox="0 0 64 64" (round badge, works on light and dark cards) ===
- icon_level.svg     A winding path with a small flag at the end (a long level).
- icon_coop.svg      Two small robots (one blue #0A84FF, one orange #FF9F0A) side by side.
- icon_boss.svg      A crown over a silly monster silhouette.
- icon_own.svg       A pencil and a ruler crossed over a small grid (make your own level).

=== 7. OPTIONAL: WORKSHOP BOSS — viewBox="0 0 160 160" ===
A big, goofy training robot made of mismatched parts (purple #7D3CFF accents, steel gray),
with a screen face. Same three states as the other bosses:
- boss_bigbot_idle.svg    standing, happy screen face
- boss_bigbot_attack.svg  arms up, screen shows an angry-but-silly face, a glowing energy
                          orb between its hands (no weapons)
- boss_bigbot_dizzy.svg   leaning, screen shows spirals, small stars around the head

Checklist before zipping: every file name above exists, each is valid standalone SVG, no
<text>, no <image>, no <style>.
````
