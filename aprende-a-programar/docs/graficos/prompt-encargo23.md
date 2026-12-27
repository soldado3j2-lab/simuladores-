# Encargo 23: Brawl Bots en acuarela (10.º, juego para 2)

Pedido del profesor (diciembre 2026, plan `docs/PLAN-JUEGOS-2.md`): arte nuevo para Brawl Bots, con el mismo estilo de **libro de aventuras en acuarela** que Robo Misiones. Hoy la arena está dibujada con figuras simples hechas con código (ver `REFERENCIA_arena_actual_*.png` en el zip).

**Importante: la arena se ve desde arriba.** Los robots se dibujan **vistos desde arriba y mirando a la derecha (→)**. El juego los gira con código hacia donde caminan o apuntan; por eso deben ser redondos y verse bien en cualquier ángulo. Los muros y los objetos **no giran**: esos se dibujan en vista desde arriba con un poquito de perspectiva (se ve la cara de arriba y un poco del frente), como en la referencia de la caja.

Son **38 dibujos** en 4 conversaciones. Cada una empieza pegando el **prompt general**.

## Zip de referencia

`encargo23.zip` trae:
- `REFERENCIA_estilo_robot`, `_caja`, `_gema`, `_orbe`, `_torreta`, `_icono` y `_portada`: dibujos que ya están en el juego, para copiar el estilo.
- `REFERENCIA_arena_actual_distrae` y `_duelo`: cómo se ve hoy la arena, para saber qué va en cada lugar.

Adjunta las referencias de estilo en cada conversación.

## Prompt general (pegar primero, una vez por conversación)

```
Watercolor game art for a kids' coding game (ages 14-15), "adventure storybook" style. Match the attached REFERENCIA_estilo_*.png files EXACTLY in style: soft watercolor fills, warm dark-brown ink outline (#3B2618, never black), slight paper texture, friendly and clean shapes. Transparent background PNG (no white halo, no shadow box), subject centered, nothing cropped, NO text, NO letters, NO numbers. Kid-friendly: robots are cute and sporty, never scary. No violence, no weapons, no injuries, no fire, no explosions: robots shoot soft glowing ENERGY ORBS and, when they lose, they just POWER OFF and reappear.

The game is a TOP-DOWN arena (seen from above). It will be drawn small (about 40 pixels per tile), so shapes must read clearly at small size: big simple shapes, strong outline, few tiny details.
```

## Conversación 1: los robots (15 dibujos, 128×128)

Vista **desde arriba**, cuerpo redondo, mirando **a la derecha**. Se ve la cabeza o tapa del robot, dos ojos que miran a la derecha y un pequeño «cañón de energía» redondeado al frente (a la derecha). La sombra la pone el juego: no la dibujes.

| Archivo | Qué es |
|---|---|
| `br_bot_azul.png` | Jugador 1 (equipo azul) |
| `br_bot_rojo.png` | Jugador 2 en el duelo (equipo rojo) |
| `br_bot_celeste.png` | Jugador 2 cuando juegan en equipo (celeste turquesa) |
| `br_bot_practica.png` | Robot de práctica: rojo apagado con franjas de cinta amarilla de «entrenamiento» y una llave inglesa pintada |
| `br_bot_rival.png` | Robot rival de la IA (patrulla y cazador): rojo oscuro con una antena |

Y de cada uno de esos 5, dos dibujos más (10 en total):
- `_golpe`: recibe un orbe: ojos `> <`, cuerpo un poco aplastado hacia atrás, 2 o 3 estrellitas de impacto.
- `_apagado`: se quedó sin energía: colores grises, ojos como dos rayitas, una espiral de humo suave arriba.

```
Robots for a top-down arena game, seen EXACTLY FROM ABOVE, round body, facing RIGHT (eyes and a small rounded energy cannon on the right side). 128x128, centered. The game rotates the image, so the robot must look good at any angle: keep it round and symmetric top-to-bottom. No shadow.
1) br_bot_azul.png: player 1 robot, bright blue (#0a84ff) with a darker blue rim, light-blue eyes.
2) br_bot_rojo.png: same design, red (#ff453a).
3) br_bot_celeste.png: same design, turquoise (#30b0c7).
4) br_bot_practica.png: same design, faded red with yellow-black "training" tape stripes and a little wrench painted on top.
5) br_bot_rival.png: AI rival robot, dark red with one small antenna, slightly different shape from the players (a bit more angular), still cute.
Then for EACH of the 5 robots, two more versions with the same design:
- <name>_golpe.png: hit by an energy orb: eyes > <, body squished backwards a little, 2-3 small comic impact stars.
- <name>_apagado.png: powered off: grey desaturated colors, eyes as two flat lines, a soft swirl of smoke on top.
```

## Conversación 2: el Guardián y los efectos (6 dibujos)

| Archivo | Tamaño | Qué es |
|---|---|---|
| `br_guardian.png` | 192×192 | jefe de la misión «Distrae y ataca»: robot morado grande, desde arriba, mirando a la derecha, con un **escudo dorado en media luna** al frente |
| `br_guardian_escudo.png` | 192×192 | igual, pero el escudo brilla porque paró un orbe |
| `br_guardian_apagado.png` | 192×192 | apagado (gris, ojos en rayita) |
| `br_orbe_azul.png` | 64×64 | orbe de energía del equipo azul |
| `br_orbe_rojo.png` | 64×64 | orbe del equipo rojo |
| `br_super.png` | 256×256 | el «súper»: un anillo de 8 orbes que salen en todas las direcciones (va centrado en el robot) |

```
1) br_guardian.png (192x192): a big purple guardian robot seen EXACTLY FROM ABOVE, round heavy body, facing RIGHT, orange eyes, with a golden HALF-MOON SHIELD curved around its right (front) side. Calm and proud, not scary.
2) br_guardian_escudo.png: same, the shield glowing bright yellow-white with a little spark where an orb bounced off.
3) br_guardian_apagado.png: same, powered off: grey colors, flat-line eyes, shield dimmed.
4) br_orbe_azul.png (64x64): a soft glowing energy orb, light-blue, white core, small comet tail pointing LEFT (it travels to the right).
5) br_orbe_rojo.png (64x64): same, coral red.
6) br_super.png (256x256): a ring burst of 8 small golden energy orbs flying outward in 8 directions from the center, with soft light streaks. Empty center (the robot goes there).
```

## Conversación 3: la arena (12 dibujos, 64×64, salvo la torreta)

Las baldosas del piso **se repiten**: sus bordes deben empatar con la baldosa de al lado.

| Archivo | Qué es |
|---|---|
| `br_piso_1.png`, `br_piso_2.png` | piso de la arena: arena clara de patio, dos variantes que se alternan como tablero |
| `br_muro.png` | muro: bloque de madera o caja grande, vista desde arriba con un poco de frente |
| `br_arbusto.png` | arbusto redondo verde |
| `br_cura_azul.png`, `br_cura_roja.png` | casilla de curación con una cruz suave de color |
| `br_aparicion_azul.png`, `br_aparicion_roja.png` | círculo pintado en el piso donde aparece cada equipo |
| `br_gema.png` | gema morada (como la referencia) vista desde arriba |
| `br_muneco.png` | muñeco de práctica: diana roja y blanca de madera |
| `br_torreta.png` | 96×96: base de la torreta **sin el cañón** (el cañón va aparte y gira); `br_torreta_canon.png` 96×96: solo el cañón, apuntando a la derecha, con su eje en el centro |

```
Top-down arena tiles, 64x64 each unless stated, seen from above with a very slight front perspective, matching REFERENCIA_estilo_caja and _gema.
1) br_piso_1.png and br_piso_2.png: seamless TILEABLE ground tiles for a sandy schoolyard arena, warm beige (#f3dfb8 and #eed6a8), a few tiny pebbles, edges must tile with each other like a checkerboard. Fully opaque (no transparency).
2) br_muro.png: a solid wall block: a big wooden crate/block seen from above, its top face plus a little of its front face at the bottom, warm brown (#c48a57 top, #9b6b43 front).
3) br_arbusto.png: a round bushy green shrub from above.
4) br_cura_azul.png and br_cura_roja.png: a healing floor pad: rounded square with a soft blue (or red) glowing plus sign, semi-transparent watercolor, painted on the ground.
5) br_aparicion_azul.png and br_aparicion_roja.png: a dashed circle painted on the ground, blue (or red), with a small star in the middle.
6) br_gema.png: a purple gem seen from above, sparkling.
7) br_muneco.png: a training dummy seen from above: a round wooden target with red and white rings on a little stand.
8) br_torreta.png (96x96): a turret BASE only (dark grey metal, round, a red light in the middle), NO cannon.
9) br_torreta_canon.png (96x96): ONLY the turret cannon, pointing RIGHT, its pivot exactly at the center of the image, so it can rotate over the base.
```

## Conversación 4: portada e íconos (5 dibujos)

| Archivo | Tamaño | Qué es |
|---|---|---|
| `br_portada.png` | 1600×900 | portada de Brawl Bots: arena vista desde arriba en diagonal, un robot azul y uno rojo frente a frente lanzando orbes, un celeste al lado del azul, gemas y arbustos; espacio libre arriba para el título (que pone el juego) |
| `br_ico_pareja.png` | 128×128 | ícono «Juego en pareja»: dos robots (azul y celeste) chocando el puño |
| `br_ico_duelo.png` | 128×128 | ícono «Duelo»: robot azul y robot rojo frente a frente con un rayo entre los dos |
| `br_ico_practica.png` | 128×128 | ícono «Robot de práctica»: la cabeza del robot de práctica con la llave inglesa |
| `br_ico_codigo.png` | 128×128 | ícono «Código de duelo»: un sobre de papel con un robot dibujado y una flecha que sale |

```
1) br_portada.png (1600x900, opaque background): cover art for "Brawl Bots", a top-down robot arena in a sandy schoolyard, seen from a high three-quarter angle. A blue robot and a red robot face each other throwing soft glowing energy orbs, a turquoise robot next to the blue one, purple gems, round bushes, wooden crate walls. Joyful sports-match mood, like a friendly tournament. Leave the top quarter calmer (sky or light wall) for a title the game will write. Match REFERENCIA_estilo_portada.
2) Four round-ish icons, 128x128, transparent, matching REFERENCIA_estilo_icono:
- br_ico_pareja.png: two little robots (blue and turquoise) doing a fist bump, small sparkles.
- br_ico_duelo.png: a blue robot and a red robot face to face, a small yellow lightning bolt between them.
- br_ico_practica.png: the head of the training robot (faded red, yellow-black tape, a wrench).
- br_ico_codigo.png: a paper envelope with a robot doodle on it and a curved arrow coming out (sharing).
```

## Cuando lleguen

Pon los PNG en un zip (pueden llegar por partes, una conversación a la vez). Yo:
1. reviso que no traigan nada raro;
2. los limpio (bordes, transparencia y tamaño);
3. los paso a WebP en `src/assets/ilustraciones/`;
4. los conecto en `13-brawl.js` (cada dibujo se usa solo cuando ya cargó; mientras tanto se ve como hoy);
5. corro `python build.py` y las pruebas;
6. te mando capturas de cada misión con el arte nuevo.
