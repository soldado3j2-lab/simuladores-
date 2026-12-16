# Encargo 20: piezas del editor «Crear y retar» a crayón

Pedido del profesor (diciembre 2026): las piezas del editor de niveles pasan al lado izquierdo (donde van los bloques) y conviene dibujarlas **a crayón, como dibujos de niño**, en vez de emojis.

## Qué se pide

31 íconos, uno por pieza, 128×128 PNG con fondo transparente. Nombres (`ed_<nombre>.png`):

| Pieza | Archivo | Pieza | Archivo |
|---|---|---|---|
| Bloque | `ed_bloque` | Llave | `ed_llave` |
| Borrar | `ed_borrar` (esponja/borrador) | Puerta | `ed_puerta` |
| Inicio | `ed_inicio` (robot azul) | Muro rompible | `ed_muro` |
| Inicio J2 | `ed_inicio2` (robot verde menta) | Botón | `ed_boton` |
| Bandera | `ed_bandera` | Reja del botón | `ed_reja` |
| Estrella | `ed_estrella` | Estrella de poder | `ed_poder` (arcoíris) |
| Slime | `ed_slime` | Rampa que sube | `ed_rampa_sube` |
| Enemigo del mundo | `ed_enemigo` (abeja) | Rampa que baja | `ed_rampa_baja` |
| Enemigo programable | `ed_npc` (robot morado) | Hielo | `ed_hielo` |
| Pinchos | `ed_pinchos` | Plataforma móvil | `ed_movil` (vagoneta) |
| Lava | `ed_lava` | Resorte | `ed_resorte` |
| Agua | `ed_agua` | Cuerda | `ed_cuerda` |
| Roca que cae | `ed_roca` | Viento | `ed_viento` |
| Caja | `ed_caja` | Ascensor | `ed_ascensor` |
| Arena suelta / nube | `ed_arena` | Pared para trepar | `ed_trepar` |
| Arena movediza | `ed_movediza` | | |

El zip `encargo20-editor-crayon.zip` trae `REFERENCIA_ed_<nombre>.png` de cada pieza tal como se ve en el juego (no hay referencia de «Borrar»).

## Conectado (diciembre 2026)

Llegaron los 31 dibujos (128×128, fondo transparente) y se revisaron: pasan a `src/assets/ilustraciones/ed_*.webp` (146 KB en total). Prueba: «crear y retar: piezas a la izquierda…» en `probar_progreso.py`.

## Código

Ya está listo: `edIcono` en `21-editor-nivel.js` usa `ILUS['ed_<nombre>']` si existe y, si no, el emoji. Para conectarlos: pasar los PNG a WebP en `src/assets/ilustraciones/` con el nombre `ed_<nombre>.webp` y correr `python build.py`.
