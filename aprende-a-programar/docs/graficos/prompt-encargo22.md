# Encargo 22: jefes que avisan y que sienten el golpe

Pedido del profesor (diciembre 2026): «se siente muy estático… sobre todo los jefes». El movimiento con código (`42-movimiento.js`) ya estira, aplasta y sacude a los jefes. Lo que el código **no puede** hacer es cambiar la cara y la postura. Por eso pedimos **2 dibujos nuevos por jefe**:

- **`prepara`**: la pose justo **antes** del ataque. Sirve para que el alumno «lea» al jefe y sepa qué viene.
- **`golpe`**: la cara de «¡auch!» justo **después** de recibir un golpe. Dura medio segundo. Es distinta de `mareado`, que ya existe.

| Jefe (isla) | `prepara` se ve cuando… | `golpe` |
|---|---|---|
| Rey Slime (Pradera) | se agacha antes de saltar | lo aplastan desde arriba |
| Murciélago Gigante (Cueva) | chilla con los ojos rojos antes de lanzarse en picada | se encoge con las alas cerradas |
| Yeti (Hielo) | baja la cabeza y raspa el suelo antes de embestir | se echa atrás, ojos apretados |
| Mecha X (Fábrica) | carga el láser antes del barrido | chispas, se ladea |
| Robot de pruebas (Taller) | dobla las rodillas antes de disparar o saltar | se sacude, ojos en X suaves |
| Escarabajo Gigante (Desierto) | se encoge para hacerse bola y rodar | se echa atrás, patas al aire |
| Máquina Arcade (Neón) | la pantalla muestra «!» antes de disparar | la pantalla se llena de estática |
| Nube Tormenta (Cielo) | se infla y junta chispas antes del rayo | se desinfla, ojos apretados |

Archivos (16): `jefe_<jefe>_prepara.png` y `jefe_<jefe>_golpe.png`, con `<jefe>` = `slime_rey`, `murcielago`, `yeti`, `mecha`, `robot_pruebas`, `escarabajo`, `arcade`, `tormenta`.

**Tamaño:** 192×192, como los demás dibujos de jefes. El Rey Slime es de 160×160. Cada jefe mira hacia el **mismo lado que en su dibujo `idle`** de referencia.

## Código

Ya está listo: `poseNuevaJefe` en `28-arte-ilus.js` (lo usan `bossPaso`, `bossIlus` y los `draw` del Escarabajo, el Arcade y la Nube). Cada dibujo se usa solo cuando ya cargó (`listoIl`); mientras no llegue, todo se ve como hoy. Orden: `golpe` (mientras `B.inv>12`) le gana a todo; después van las acciones del encargo 19 (lanzar, disparar…) y al final `prepara`.

**Prueba:** «jefes: prepara y golpe del encargo 22» en `probar_progreso.py`.

## Zip de referencia

El zip `encargo22.zip` trae `REFERENCIA_jefe_<jefe>_idle/ataque/mareado.png` (24 dibujos que ya están en el juego). Adjunta los 3 del jefe en cada conversación.

## Prompt general (pegar primero, una vez por conversación)

```
Watercolor game art for a kids' coding platformer ("adventure storybook" style). Match the attached REFERENCIA_*.png files EXACTLY: same character design, same colors, same proportions, soft watercolor fills, warm dark-brown ink outline (#3B2618, never black), slight paper texture. Transparent background PNG (no white halo), character centered with its feet on the same baseline as the reference, nothing cropped, no text, no letters. Kid-friendly: bosses are cute and grumpy, never scary. No violence, no injuries, no tears, no blood, no broken parts.

I need 2 NEW poses of the same boss, same canvas size as the reference and facing the same side as its _idle picture:
- <boss>_prepara.png = ANTICIPATION: the pose just BEFORE its attack. Exaggerated and easy to read at small size, so a 12-year-old player instantly knows "it is about to attack".
- <boss>_golpe.png = HIT REACTION: the instant right after being bonked. Comic "ouch" face, eyes squeezed shut (> <), body recoiling backwards, 2-3 small comic impact stars or puffs. It must look DIFFERENT from the _mareado (dizzy) picture: no swirl eyes, no circling stars, just a short flinch.
```

## Un prompt por jefe (pegar después del general)

**Rey Slime** (160×160, adjunta `REFERENCIA_jefe_slime_rey_idle`, `_salto`, `_mareado`):
```
Boss: King Slime. Files: jefe_slime_rey_prepara.png and jefe_slime_rey_golpe.png (160x160).
prepara: squashed very low and wide like a spring being pressed, determined frown, crown tilted forward, little shiver lines on both sides, about to jump high.
golpe: squished flat from the top for a moment, eyes > <, crown bouncing up off the head, a few droplets of slime-jelly popping out (cute, not gross).
```

**Murciélago Gigante** (192×192, adjunta `REFERENCIA_jefe_murcielago_*`):
```
Boss: Giant Bat. Files: jefe_murcielago_prepara.png and jefe_murcielago_golpe.png (192x192).
prepara: hanging in the air with both wings pulled far back, mouth open in a screech, eyes glowing RED, little sound-wave arcs near the mouth, body leaning forward ready to dive sideways.
golpe: wings folded around its body like a cape, eyes > <, ears flattened, recoiling backwards.
```

**Yeti** (192×192, adjunta `REFERENCIA_jefe_yeti_*`):
```
Boss: Yeti. Files: jefe_yeti_prepara.png and jefe_yeti_golpe.png (192x192).
prepara: head lowered with the horns forward like a bull, one back foot scraping the snow (small snow puffs behind), fists clenched, leaning back, about to charge.
golpe: knocked back on its heels, arms up, eyes > <, fur puffed out, small snow puffs.
```

**Mecha X** (192×192, adjunta `REFERENCIA_jefe_mecha_*`):
```
Boss: Mecha X (big rusty-red robot with one big eye-lens and wheels). Files: jefe_mecha_prepara.png and jefe_mecha_golpe.png (192x192).
prepara: its big eye-lens glowing bright and charging (glowing ring around it), side vents open, arms pulled in, tiny energy sparks gathering at the lens.
golpe: tilted sideways, eye-lens shut like a camera shutter, a couple of small harmless cartoon sparks and one tiny puff of steam.
```

**Robot de pruebas** (192×192, adjunta `REFERENCIA_jefe_robot_pruebas_*`):
```
Boss: Test Robot (wooden-box training robot with a target on its chest). Files: jefe_robot_pruebas_prepara.png and jefe_robot_pruebas_golpe.png (192x192).
prepara: knees bent in a deep crouch, both arms pulled back, antenna light glowing, focused eyes, like a spring about to jump.
golpe: rocking back on one foot, arms flailing, eyes shown as two small soft "x x" lines, antenna bent, a puff from the target on its chest.
```

**Escarabajo Gigante** (192×192, adjunta `REFERENCIA_jefe_escarabajo_*`):
```
Boss: Giant Beetle. Files: jefe_escarabajo_prepara.png and jefe_escarabajo_golpe.png (192x192).
prepara: half curled into a ball, shell raised, head tucked in, legs pulled under the body, a small sand puff behind it, about to roll like a wheel.
golpe: tipped back onto its shell for an instant, legs in the air, eyes > <, little sand puffs.
```

**Máquina Arcade** (192×192, adjunta `REFERENCIA_jefe_arcade_*`):
```
Boss: Arcade Machine (cabinet robot with a screen face). Files: jefe_arcade_prepara.png and jefe_arcade_golpe.png (192x192).
prepara: screen shows a big yellow "!" (the only symbol allowed), angry pixel eyebrows, both arms pulled back, joystick tilted, little glow around the screen.
golpe: screen full of grey TV static with two > < pixel eyes, cabinet leaning back, buttons popping up a little.
```

**Nube Tormenta** (192×192, adjunta `REFERENCIA_jefe_tormenta_*`):
```
Boss: Storm Cloud (floating). Files: jefe_tormenta_prepara.png and jefe_tormenta_golpe.png (192x192).
prepara: puffed up bigger and darker, cheeks full like holding its breath, yellow sparks gathering inside the cloud, angry eyebrows, about to drop a lightning bolt.
golpe: deflated and squished to one side, eyes > <, a few small cloud puffs flying off, sparks gone.
```

## Cuando lleguen

Pon los PNG en un zip. Yo:
1. reviso que no traigan nada raro;
2. los limpio (bordes y tamaño);
3. los paso a WebP en `src/assets/ilustraciones/`;
4. corro `python build.py`;
5. te mando capturas de cada jefe preparándose y recibiendo el golpe.

## Conectado (diciembre 2026)

Llegaron los 16 dibujos (PNG con transparencia, 192×192 y el slime 160×160). Se pasaron a WebP en `src/assets/ilustraciones/` (unos 140 KB en total) y se probaron en el juego con cada jefe en reposo, «prepara» y «golpe». Detalles:
- El Arcade «prepara» no trae el «!» en la pantalla (no importa: el movimiento ya avisa).
- Las figuras nuevas salen un poco más pequeñas en su cuadro que las de reposo.
- Robot de pruebas: «prepara» sale al final de la caminata y al final de los disparos (antes del gran salto).
