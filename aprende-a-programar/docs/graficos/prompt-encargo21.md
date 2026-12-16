# Encargo 21: cajas de color, barreras de color, cartel de piso y estrella de programador

Barrido de diciembre 2026, después de la fase 6 (los 7 Solo 3). Hoy casi todo el juego ya usa acuarela. Lo único que **se dibuja con código** y se ve fuera de estilo es lo nuevo de la fase 6. Además, la fase 7 necesita la estrella de programador ⭐.

| Archivo | Tamaño | Para qué |
|---|---|---|
| `obj_caja_roja` | 128×128 | caja roja de «Fábrica de colores» (`fs3`) |
| `obj_caja_azul` | 128×128 | caja azul (la misma caja, otro color) |
| `mec_barrera_roja_emisor` | 96×96 | emisor del techo de la barrera roja |
| `mec_barrera_roja_rayo` | 40×80 | tramo del rayo rojo; se repite hacia abajo |
| `mec_barrera_azul_emisor` | 96×96 | emisor de la barrera azul |
| `mec_barrera_azul_rayo` | 40×80 | tramo del rayo azul |
| `obj_cartel_piso` | 96×96 | cartel de piso del ascensor de Neón (`ns3`); el número se escribe encima con código |
| `ico_estrella_programador` | 128×128 | estrella ⭐ de programador ganada (fase 7) |
| `ico_estrella_programador_gris` | 128×128 | la misma, todavía no ganada |

El zip `encargo21.zip` trae:
- `REFERENCIA_*_HOY.png`: cómo se ve hoy, dibujado con código.
- Dos escenas: Fábrica de colores y El ascensor de los pisos.
- `ESTILO_*.png`: dibujos del juego que ya están bien, para copiar el estilo.

## Prompt (copiar y pegar)

```
Watercolor game art for a kids' coding platformer ("adventure storybook" style). Match the attached ESTILO_*.png files exactly: soft watercolor fills, warm dark-brown ink outline (#3B2618), slight paper texture, no black lines, no text unless stated. Transparent background PNG, object centered, nothing cropped.

Make these 9 PNG files (exact file names and sizes):

1. obj_caja_roja.png (128x128): the same wooden/metal crate as ESTILO_obj_caja.png, but painted RED (#d9483b), with a small white circle sticker on the front. Must read as "the red box" at 34 px.
2. obj_caja_azul.png (128x128): identical crate, painted BLUE (#3b7bd9), same white circle sticker.
3. mec_barrera_roja_emisor.png (96x96): a ceiling-mounted energy emitter (like ESTILO_pel_laser_emisor.png) with a RED glowing lens pointing DOWN. Mount at the top edge.
4. mec_barrera_roja_rayo.png (40x80): a vertical slice of a soft RED energy curtain (3 thin glowing strands with a light glow), seamless top-to-bottom so it can tile vertically. Semi-transparent glow.
5. mec_barrera_azul_emisor.png (96x96): same emitter, BLUE lens.
6. mec_barrera_azul_rayo.png (40x80): same tileable curtain, BLUE.
7. obj_cartel_piso.png (96x96): a small neon-city wall sign for an elevator floor, with a big EMPTY light area in the middle (a number will be printed on top later), a tiny elevator arrow icon in a corner. Neon pink/cyan accents like ESTILO_mec_ascensor.png.
8. ico_estrella_programador.png (128x128): a special golden star with a small code symbol "</>" engraved in its center and a few sparkles. Must look different from the normal level star (ESTILO_obj_estrella.png): add a blue ribbon or a thin blue outline glow.
9. ico_estrella_programador_gris.png (128x128): the exact same star, desaturated gray, no sparkles (not earned yet).

No violence, no weapons, no logos, no letters except "</>" on the star.
```

## Conectado (diciembre 2026)

Llegaron los 9 dibujos con el tamaño pedido y fondo transparente. Ya están en `src/assets/ilustraciones/*.webp`.
- `cajaColor` dibuja la caja y escribe R o A en el círculo blanco, para quien no distingue los colores.
- `barreraColor` repite el rayo cada 2 casillas y pone el emisor en la casilla de arriba.
- `cartelesPiso` (en `30-solo.js`) pone un cartel por piso a la derecha del hueco; el número del piso actual sale en rosado.
- La estrella de programador espera a la fase 7.

## Código (cuando se encargó)

Cuando lleguen:
- Las cajas van en `cajaColor` (`30-solo.js`).
- Las barreras van en `barreraColor`.
- El cartel va en `ns3`: se dibuja junto a cada piso de `level.pisos`.
- La estrella va en la fase 7.

Si falta un dibujo, se queda el de código.
