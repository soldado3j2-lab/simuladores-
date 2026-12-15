# Encargo 17 · Pasos, aleteo y detalles que faltan (diciembre 2026)

**Qué pasa hoy:** el robot, los personajes, el slime, la abeja y el dron tienen dos dibujos y se mueven bien. Los demás tienen **un solo dibujo** mientras caminan o vuelan, así que se deslizan quietos.

| Quién | Hoy | Qué falta |
|---|---|---|
| Yeti (jefe Hielo) | quieto, ataque, mareado | 2 pasos + embestida (corre con la cabeza baja) |
| Robot de pruebas (jefe Taller) | quieto, ataque, mareado | 2 pasos |
| Escarabajo Gigante (jefe Desierto) | quieto, ataque, mareado; **hecho bola se dibuja con código** | 2 pasos + bola |
| Máquina Arcade (jefe Neón) | quieto, ataque, mareado | 2 pasos |
| Murciélago Gigante (jefe Cueva) | quieto, ataque, mareado | 1 aleteo (alas en otra posición) |
| Rey Slime (jefe Pradera) | **un solo dibujo** para todo | salto y mareado |
| Pingüino, escorpión | 1 dibujo caminando | 1 paso más (`camina2`) |
| Murciélago y pájaro (enemigos) | 1 dibujo volando | 1 aleteo más (`vuela2`) |
| Bola de nieve, bola de arena, bomba | **dibujadas con código** | 3 objetos |
| Humo (al romper cosas) | SVG viejo | 1 efecto en acuarela |

El código ya está listo (`bossPaso`, `pasoJefeExtra`, `alterna` y `proIlus` en `28-arte-ilus.js`). Cuando las imágenes lleguen con estos nombres exactos, se usan solas. Mientras no lleguen, todo se ve como hoy. El Mecha y la Nube Tormenta flotan, así que no necesitan pasos.

**Cómo pedirlos para que salgan parejos.** Cada bloque va en **una conversación aparte**. Adjunta la imagen actual de ese personaje, de la carpeta `adjuntos_encargo17.zip`. Pide primero un paso. Después, en la misma conversación, pide el otro con la frase *«same image, change only the legs»*. Así el cuerpo, los colores y el tamaño no cambian entre los dos pasos.

**Para conectarlos:** guarda los PNG en una carpeta y corre `python -I tools/arte_encargos.py <carpeta>`. Luego `python build.py`.

---

## 17A · Jefes que caminan (una conversación por jefe)

Adjunta: `jefe_<nombre>_idle.png` y `jefe_<nombre>_ataque.png`.

> I attach the boss «NAME» of my kids' coding platformer «Robo Misiones» (192×192 PNG, transparent background, facing the same way as the attached idle, watercolor adventure-book style, hand-inked outline #3B2618, never black). Make its WALK CYCLE so it stops sliding on the floor: two frames with exactly the same character, colours, size, position on the canvas and feet line as the attached idle image; only the legs (and a little arm swing / body bob of 2–3 px) change.
> - `jefe_NAME_caminar.png`: left foot forward, right foot back.
> - `jefe_NAME_caminar2.png`: right foot forward, left foot back.
> 192×192 each, transparent background with no white halo, no shadow on the floor (the game draws it), no text. No violence. File names exactly as written.

Reemplaza `NAME` y agrega la línea de cada jefe:

- **Yeti** (`jefe_yeti_…`). Agrega: *«Also `jefe_yeti_embiste.png`: the yeti charging forward, running fast with its head down and horns in front, dust behind its feet, same canvas.»*
- **Robot de pruebas** (`jefe_robot_pruebas_…`). Agrega: *«It is a big friendly test robot; legs move like a robot (stiff steps).»*
- **Escarabajo Gigante** (`jefe_escarabajo_…`). Agrega: *«It has six short legs: alternate them in two groups like a real beetle. Also `jefe_escarabajo_bola.png` 128×128: the same beetle rolled up into a round ball (shell outside, a hint of the head pattern), seen from the side, centred, so the game can spin it.»*
- **Máquina Arcade** (`jefe_arcade_…`). Agrega: *«It is an arcade cabinet that walks on two short robot legs (or hops): show the legs alternating; the screen keeps its face.»*

## 17B · Jefe Murciélago y Rey Slime (una conversación)

Adjunta: `jefe_murcielago_idle.png`, `jefe_murcielago_ataque.png` y `jefe_slime_rey.png`.

> I attach two bosses of my kids' coding platformer (watercolor adventure-book style, ink outline #3B2618, transparent background, no text). Keep each one exactly the same character, size and canvas; only the pose changes.
> 1) Giant Bat (192×192, looking LEFT): `jefe_murcielago_aleteo.png` — the same bat with its wings in the OTHER position of the flap (if the idle has wings up, draw them down and folded a bit), so the game can alternate both while it flies.
> 2) King Slime (160×160): `jefe_slime_rey_salto.png` — stretched tall in mid-jump, crown slightly lifted, happy-angry face; `jefe_slime_rey_mareado.png` — squashed flat after landing, dizzy swirl eyes, crown tilted. No violence.

## 17C · Enemigos: un paso o aleteo más (una conversación)

Adjunta: `ene_pinguino_camina.png`, `ene_escorpion_camina.png`, `ene_murcielago_vuela.png` y `ene_pajaro_vuela.png`.

> I attach four small enemies of my kids' coding platformer (120×100 PNG, transparent background, side view looking RIGHT, watercolor adventure-book style, ink outline #3B2618). Each one has only one frame while moving, so it slides. Draw the SECOND frame of each one: exactly the same character, colours, size and position on the canvas; only legs or wings change.
> - `ene_pinguino_camina2.png`: the other foot forward (waddle, body tilted to the other side).
> - `ene_escorpion_camina2.png`: the other group of legs forward, tail in the same place.
> - `ene_murcielago_vuela2.png`: wings in the other position of the flap.
> - `ene_pajaro_vuela2.png`: wings in the other position of the flap.
> No text, no white halo, file names exactly as written.

## 17D · Proyectiles y humo (una conversación)

Adjunta: `obj_roca.png`, `obj_gema.png` y `fxi_polvo.png`.

> I attach objects from my kids' coding platformer (watercolor adventure-book style, ink outline #3B2618, transparent background, centred, no text). Match the style. These are things the bosses throw; the game spins them, so draw them round and centred.
> - `pro_nieve.png` 64×64: a snowball (white with light-blue shading).
> - `pro_arena.png` 64×64: a ball of packed desert sand, a few grains falling.
> - `pro_bomba.png` 64×64: a cartoon round bomb (dark grey, not black) with a short lit fuse and a tiny spark — friendly, not scary.
> - `fxi_humo.png` 64×64: a soft puff of grey-white smoke (cloud shape), same look as the attached dust puff `fxi_polvo.png`.
