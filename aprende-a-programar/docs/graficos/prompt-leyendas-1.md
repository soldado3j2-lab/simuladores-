# Leyendas, encargo 1: el primer fondo de Cantuña y su personaje

Es un encargo de **prueba, de 5 dibujos**: con esto se arma el nivel de prueba y se ve si el fondo de 4 capas da vida al juego. Plan: `docs/PLAN-LEYENDAS.md`.

**Referencias:** adjunta `src/assets/ilustraciones/fondo_pradera.webp` (estilo de los fondos) y `pj_ninja_idle.webp` (estilo y proporciones del personaje).

**Tamaño:** las 4 capas, 2400×960 PNG. El personaje, 512×512 PNG. Si la herramienta no da esa medida exacta, manda la más grande que salga con esa forma.

## Prompt general (pegar primero)

```
Watercolor game art for a kids' coding platformer, "adventure storybook" style. Match the attached references EXACTLY in style: soft watercolor fills, warm dark-brown ink outline (#3B2618, never black), slight paper texture. Setting: colonial Quito, Ecuador, 1600s, in the Andes. No text, no letters, no numbers, no modern objects, no electric lights, no statue on the hills.

I need parallax background LAYERS for a side-scrolling game. Each layer is a separate 2400x960 image, seen straight from the side. The left and right edges must join perfectly when the image is repeated side by side. Everything except the sky has a fully TRANSPARENT background (no white halo). Nothing should look like a platform the player could stand on.
```

## Los 5 dibujos

| Archivo | Prompt |
|---|---|
| `ley_cantuna_plaza_1_cielo.png` | `Layer 1, SKY only: bright Andean morning sky, soft blue to cream near the bottom, a few big fluffy clouds. No land. Opaque, not transparent.` |
| `ley_cantuna_plaza_2_lejos.png` | `Layer 2, FAR: the Pichincha volcano and green Andean mountains with patches of fields, pale and hazy, low contrast. They fill only the lower 60% of the image. Transparent above.` |
| `ley_cantuna_plaza_3_medio.png` | `Layer 3, MIDDLE: colonial Quito houses with white walls, clay tile roofs, wooden balconies, a few church domes and bell towers. Medium contrast. They fill only the lower 50%. Transparent above.` |
| `ley_cantuna_plaza_4_cerca.png` | `Layer 4, NEAR: unfinished stone walls of a church under construction, thin wooden poles and ropes, piles of cut stone, clay pots and a few plants, with wide empty gaps between them. Richer color, slightly blurred. They fill only the lower 40%. Transparent above.` |
| `ley_pj_cantuna_idle.png` | `Character: Cantuña, a clever and friendly young Indigenous stonemason from the Andes, about 16 years old, short dark-red poncho over white cotton clothes, black hair in a braid, rope sandals, a small chisel at his belt. Dignified, not a caricature. Standing relaxed, facing right, full body, big-headed cartoon proportions like the reference, feet near the bottom edge. Transparent background, 512x512.` |

Si Cantuña queda bien, ese dibujo será la referencia de sus otras 19 poses.
