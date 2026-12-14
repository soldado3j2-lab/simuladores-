# Encargo 8 · Paquete 3 «libro de aventuras»: todo lo que falta de Robo Misiones

El paquete 2 (robots, slime, Rey Slime, estrella, meta, punto de control y pisos) ya está en el juego. Este encargo trae **todo lo que sigue con el dibujo viejo**. Va en **5 partes** porque la IA dibuja mejor pocas cosas a la vez. Pide una parte por conversación, en este orden. Cada parte se puede mandar sola, y lo que falte se sigue viendo con el dibujo de antes.

## Qué adjuntar SIEMPRE (las 4 imágenes)
1. `personajes/robot1-idle.png` del paquete 2 (el robot azul: tamaño y estilo).
2. `personajes/robot2-idle.png` (el robot verde menta).
3. `plataformas/pradera-centro.png` (cómo es el piso).
4. Una captura del juego con el paquete 2 (la que te mandé, `paquete2_juego.png`).

## Reglas para todas las partes (pégalas al inicio de cada prompt)

> I attach images from my kids' coding platformer «Robo Misiones». The robots, slime, platforms and screenshot show the art style you must match exactly: an illustrated adventure book. Hand-inked outline in dark brown #3B2618 (never black), soft watercolor/gouache colours, warm paper feel, cute and friendly, no violence (robots never break or bleed: they get dizzy, switch off or get «frozen»).
> STRICT RULES for every file:
> - PNG with a fully transparent background (no paper texture, no shadow on the ground, no white halo around the drawing).
> - One drawing per file, centred, with the size listed. Do not crop parts of the drawing at the edges.
> - Characters: same scale and same camera as the attached robot1-idle.png (the feet touch the same bottom line, about 16 px from the bottom).
> - No text, no letters, no numbers inside the drawings.
> - File names exactly as listed.
> Also send one preview PNG with all the pieces of this part side by side on the game screenshot, so I can check the size and the style.

## Parte A · Poses que le faltan al robot (las de las habilidades)

> PART A: new poses for BOTH robots (robot1 blue and robot2 mint green, exactly the same design as the attached ones). 256×256 each, facing right:
> - `robot1-caminar2.png` — second walking frame (the other leg forward), so walking alternates with robot1-caminar.png.
> - `robot1-caer.png` — falling: arms up, a little worried face.
> - `robot1-agachado.png` — crouching low, head almost touching the body, only about 60% of the normal height.
> - `robot1-escudo.png` — holding both arms forward, calm face (I draw the blue energy bubble myself).
> - `robot1-planear.png` — gliding down hanging from a small round parachute (same colours as the robot).
> - `robot1-doble-salto.png` — in the air doing a little spin, with 2 small air puffs under the feet.
> - `robot1-embestida.png` — running very fast, leaning forward, speed lines behind.
> - `robot1-empujar.png` — pushing forward with one arm stretched (a friendly push, not a punch).
> - `robot1-cargar.png` — holding both arms up over the head, as if carrying a box (without the box).
> - `robot1-linterna.png` — standing, with a small lamp on the antenna glowing warm yellow.
> - `robot1-mareado.png` — dizzy after being touched: swirly eyes, little stars around the head.
> Then the same 11 files for robot2 (`robot2-caminar2.png`, `robot2-caer.png`, …).

## Parte B · Los otros 4 jefes y el robot del Taller

> PART B: the bosses and the workshop robot. Same style; they are bigger characters but still cute, never scary.
> Each boss: 3 files of 512×512, facing LEFT: `<name>-idle.png` (waiting), `<name>-ataque.png` (doing its attack), `<name>-mareado.png` (dizzy: swirly eyes, little stars).
> 1. `murcielago` — Giant Bat of the cave: purple-grey, big ears, big round eyes, wings open. Attack = diving down with wings closed.
> 2. `yeti` — Ice world Yeti: white fluffy fur, light blue face and hands, round and friendly. Attack = charging forward with head down.
> 3. `mecha` — Mecha X of the volcano factory: big round robot with rust-red plates, a laser eye, wheels. Attack = the eye glowing red.
> 4. `robot-pruebas` — Test Robot of the workshop: wooden and brass robot with a target painted on the chest. Attack = jumping with arms up.
> 5. Also the workshop NPC (a small purple robot that kids program), 256×256 facing right, same scale as robot1: `npc-idle.png`, `npc-caminar.png`, `npc-caminar2.png`, `npc-saltar.png`, `npc-disparar.png` (shooting a small energy orb, arm forward), `npc-apagado.png` (switched off: eyes closed, «zzz» bubble without letters), and `orbe.png` 128×128 (a glowing purple energy ball).

## Parte C · Objetos del nivel (cajas, llaves, puertas, botones…)

> PART C: level objects. Same style. Gameplay pieces must be CLEAR: solid shapes, good contrast. Sizes: «1 tile» = 256×256, «2 tiles tall» = 256×512.
> - `caja.png` (1 tile) — wooden crate the robot can push and stand on. Fill the whole square.
> - `llave.png` (1 tile, small drawing in the centre) — golden key.
> - `roca.png` (1 tile) — round boulder that rolls.
> - `pared-rompible.png` (1 tile, fill the square) — cracked stone block.
> - `puerta-cerrada.png` (1 tile wide × 2 tiles tall) — wooden door with a keyhole. `puerta-abierta.png` — the same door open.
> - `puerta-parlante.png` (2 tiles tall) — a door with a friendly face that talks.
> - Coloured buttons on the floor, 1 tile, only in the bottom third of the square: `boton-rojo-arriba.png`, `boton-rojo-abajo.png` (pressed), and the same in `azul` and `verde`.
> - Coloured bars (gates) that open with the buttons, 1 tile, vertical bars that fill the square and repeat seamlessly top to bottom: `reja-roja.png`, `reja-azul.png`, `reja-verde.png`.
> - Trapdoors, 1 tile, flat plank in the top third: `trampilla-roja.png`, `trampilla-azul.png`, `trampilla-verde.png`, `trampilla-abierta.png`.
> - `estacion-bloque.png` (2 tiles tall) — a wooden post with a big puzzle-piece sign (where the robot learns a new block). `estacion-idea.png` — the same post with a light-bulb sign.
> - Warning signs (1 tile, wooden sign on a post, only a picture, no text): `cartel-roca.png` (rolling boulder), `cartel-oscuro.png` (moon), `cartel-laser.png` (red beam), `cartel-iman.png` (magnet).
> - `moneda.png` (1 tile, small in the centre) — the golden challenge coin with a robot face.
> - `corazon-lleno.png` and `corazon-vacio.png` (128×128) — lives.

## Parte D · Peligros y piezas que se mueven

> PART D: hazards and moving pieces. They must repeat seamlessly LEFT-RIGHT (20 pieces side by side look like one). 256×256 each unless listed.
> - `pinchos.png` — row of metal spikes in the bottom half (keep them red-orange-tipped so kids see the danger, but not scary).
> - `lava-1.png`, `lava-2.png` — lava surface filling the bottom 3/4, two animation frames (bubbles in different places). Keep the strong orange: it is a danger.
> - `agua-1.png`, `agua-2.png` — water, two frames.
> - `hielo-resbaloso.png` — slippery ice block filling the square, with shine lines.
> - `estalactita.png` — icicle hanging from the top.
> - `cinta-1.png`, `cinta-2.png` — conveyor belt (top half), two frames with the arrows moved.
> - `laser-emisor.png` — the box that shoots the laser (I draw the beam myself).
> - `techo-bajo.png` (256×128) — a low ceiling of rock/wood the robot must crouch under.
> - `pilar-arriba.png`, `pilar-medio.png` — a stone pillar hanging from a platform (the middle piece repeats top-bottom).
> - `cristal.png`, `vagoneta.png` — cave crystal and mine cart (decoration).

## Parte E · Accesorios de «🎨 Mi robot» y efectos

> PART E: accessories and effects.
> ACCESSORIES: draw each one ON TOP of the attached robot1-idle.png, at exactly the same position and size, then deliver the accessory ALONE (robot removed) on a 256×256 transparent canvas, so I can put it on the robot. Also send one preview with the robot wearing each accessory. Files: `acc-gorra.png` (cap), `acc-audifonos.png` (headphones), `acc-gafas-sol.png` (sunglasses), `acc-mono.png` (bow), `acc-casco-minero.png` (miner helmet with lamp), `acc-gorro-lana.png` (wool hat), `acc-bufanda.png` (scarf), `acc-gafas-soldador.png` (welding goggles), `acc-corona.png` (small crown), `acc-mochila-cohete.png` (rocket backpack), `acc-sombrero-copa.png` (top hat), `acc-corbatin.png` (bow tie), `acc-capa.png` (cape, behind the robot), `acc-birrete.png` (graduation cap).
> EFFECTS (128×128, soft, no text): `fx-polvo.png` (dust puff when landing), `fx-chispa.png` (small spark), `fx-brillo.png` (sparkle when taking a star), `fx-confeti.png` (confetti for victory), `fx-salpicadura.png` (water splash), `fx-escudo.png` (round blue energy bubble, transparent in the middle, 256×256), `fx-nota.png` (music note).

## Ideas que creo que pueden mejorar (opcionales, pídelas si te gustan)
- **Portada de Robo Misiones** en acuarela (1600×900): los dos robots en la Pradera con el slime. Hoy la tarjeta del juego usa un dibujo de computadora.
- **Pantalla de victoria:** un cartel de papel con cinta y los dos robots celebrando (1200×700, sin texto: yo pongo las letras).
- **Adornos de cada mundo** en acuarela (6 por mundo: flores, hongos, cristales, muñecos de nieve, tuberías, herramientas), 256×256. Hoy son los SVG viejos recoloreados.
- El **robot del mapa de islas** lo cambio yo usando el robot 1 del paquete 2 (no hay que pedirlo).

## Cómo me lo entregas
Un zip por parte con las carpetas `personajes/`, `jefes/`, `objetos/`, `peligros/`, `accesorios/` y `efectos/` (las que toquen) y la imagen de muestra. Yo reviso que no traigan nada raro, los limpio (bordes, tamaños), los convierto a WebP y te mando capturas de antes y después.

## Qué revisar tú antes de mandarlo
- En la muestra, los personajes nuevos **del mismo tamaño** que el robot del paquete 2.
- **Fondo transparente** de verdad (si se ve un cuadro blanco o de papel detrás, pídele que lo quite).
- Las piezas que se repiten (pinchos, lava, agua, cinta, rejas) **sin cortes** cuando van juntas.
- Nada de negro: los bordes van en café oscuro.
