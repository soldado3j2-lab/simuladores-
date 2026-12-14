# Encargo 6 · Personalizar el robot (diciembre 2026)

Pedido del profesor: que cada grupo personalice su robot (colores, accesorios y otros personajes) y que se gane cosas como premio.

- **Colores:** no necesitan dibujos. El código cambia los colores clave de los SVG: azul principal `#0A84FF` y su sombra `#0062CC` (es lo mismo que ya pinta de naranja al jugador 2).
- **Accesorios (parte A):** SVG de 64×64 del mismo tamaño que `robot_idle_1.svg`, con **solo el accesorio**, puesto donde va sobre el robot quieto. El juego lo mueve según la pose (cabeza, ojos, cuello o espalda).
- **Personajes nuevos (parte B):** cada uno con las **19 poses** del robot actual, con los mismos nombres y un prefijo, más su ícono del mapa y su retrato.

## Parte A · Accesorios (adjunta `robot_idle_1.svg` a la IA como referencia)

> I attach robot_idle_1.svg: the hero of a kids' coding platformer (side view, facing right, viewBox 0 0 64 64, dark outline #1C1C1E 2 px, flat colours, friendly).
> Create 14 accessory SVGs for this robot. RULES for every file:
> - viewBox 0 0 64 64, exactly the same canvas as robot_idle_1.svg.
> - Draw ONLY the accessory (do NOT draw the robot), placed exactly where it would sit on robot_idle_1 (same position and scale), so it can be layered on top of the robot.
> - Same style as the robot: 2 px outline #1C1C1E, flat colours, no gradients, no text, no embedded images, no <script>, no external links, under 20 KB.
> - Original designs, friendly, no weapons.
> Head-top accessories (sit on top of the head, the antenna may poke through):
> 1. acc_gorra.svg — baseball cap, red, visor facing right.
> 2. acc_casco_minero.svg — yellow miner helmet with a small lamp in front.
> 3. acc_gorro_lana.svg — knitted winter beanie, light blue with a pompom.
> 4. acc_corona.svg — small golden crown.
> 5. acc_birrete.svg — graduation cap (black, gold tassel).
> 6. acc_sombrero_copa.svg — small top hat with a green band.
> 7. acc_audifonos.svg — over-ear headphones around the head.
> 8. acc_moño.svg — big pink bow on the side of the head.
> Face accessories (on the eyes/visor):
> 9. acc_gafas_sol.svg — cool dark sunglasses.
> 10. acc_gafas_soldador.svg — round welding goggles (orange frame).
> Neck accessories:
> 11. acc_bufanda.svg — striped scarf, the loose end flying back (to the left).
> 12. acc_corbatin.svg — small bow tie.
> Back accessories (behind the body, on the left side because the robot faces right):
> 13. acc_capa.svg — short red cape.
> 14. acc_mochila_cohete.svg — small jetpack with two rockets (no flames).
> Also make one picture of the robot wearing all head accessories side by side (accesorios_muestra.png) so I can check the fit.

## Parte B · Personajes nuevos (uno por pedido; adjunta las 19 poses actuales como referencia)

> I attach the 19 pose SVGs of the current hero robot (robot_idle_1 … robot_walk_4). Create a NEW playable character with the SAME 19 poses, same viewBox 0 0 64 64, same size, same position of the feet, same pose meaning and timing, same outline style.
> Character: [DESCRIPCIÓN — por ejemplo: «a cat-like robot with pointy metal ears and a tail»].
> IMPORTANT colours: use #0A84FF as the main body colour and #0062CC as its shadow (the game recolours these two), plus greys #E5E5EA / #8E8E93, outline #1C1C1E and visor #64D2FF. Other accent colours are fine in small details.
> File names: replace "robot_" with "pj_[nombre]_": pj_[nombre]_idle_1.svg, pj_[nombre]_idle_2.svg, pj_[nombre]_walk_1.svg … pj_[nombre]_walk_4.svg, pj_[nombre]_run_1.svg, pj_[nombre]_run_2.svg, pj_[nombre]_jump.svg, pj_[nombre]_fall.svg, pj_[nombre]_doublejump.svg, pj_[nombre]_crouch.svg, pj_[nombre]_carry.svg, pj_[nombre]_punch.svg, pj_[nombre]_dash.svg, pj_[nombre]_shield.svg, pj_[nombre]_glide.svg, pj_[nombre]_hurt.svg, pj_[nombre]_happy.svg.
> Plus: pj_[nombre]_mapa.svg (viewBox 0 0 60 66, front view, like map_robot.svg) and pj_[nombre]_retrato.svg (viewBox 0 0 120 120, head and shoulders, front view, for the selection screen).
> Technical: valid SVG, no text, no embedded images, no <script>, no external links, under 30 KB per file. Original design, friendly, no weapons.

Ideas de personajes (el profe elige): `gato` (robot gato con orejas y cola), `astro` (robot astronauta con casco de burbuja), `dino` (robot dinosaurio con crestas), `rueda` (robot con una sola rueda en vez de piernas: las poses de caminar son la rueda girando), `pulpo` (robot con 4 patas mecánicas).
