# Leyendas, encargo 2: todo lo que se mueve en la leyenda de Cantuña

El juego ya funciona entero con dibujos provisionales. Estos los reemplazan. Pídelos **en este orden**: con A y B ya cambia mucho. Los 3 dibujos de fondo del encargo 1 quedaron muy bien y se usan; el cuarto (muros y faroles) ya no.

**Referencias:** adjunta `ley_pj_cantuna_idle.png` (para que sea el mismo personaje) y `ley_cantuna_plaza_3_medio.png` (para el estilo).

## Prompt general (pegar primero)

```
Watercolor game art for a kids' coding platformer, . Match the attached references EXACTLY: soft watercolor fills, warm dark-brown ink outline (#3B2618, never black), slight paper texture. Setting: colonial Quito, Ecuador, 1600s. No text, no letters. One subject per image, seen from the side, facing right, fully TRANSPARENT background, no white halo, no ground shadow.
```

## A. Cantuña: 10 poses (512×512 cada una)

`The same boy as the reference: same face, braid, dark-red poncho, white clothes, sandals, same size and same position in the frame.` Y además:

| Archivo | Pose |
|---|---|
| `ley_pj_cantuna_caminar.png` | `running, right leg forward, left leg back` |
| `ley_pj_cantuna_caminar2.png` | `running, legs passing under the body` |
| `ley_pj_cantuna_saltar.png` | `jumping up, one knee raised, poncho pushed down` |
| `ley_pj_cantuna_caer.png` | `falling, arms open, poncho floating up` |
| `ley_pj_cantuna_rebotar.png` | `bouncing high, both knees tucked, happy face` |
| `ley_pj_cantuna_agachado.png` | `crouching low` |
| `ley_pj_cantuna_cuerda.png` | `hanging from a rope with both hands` |
| `ley_pj_cantuna_golpe.png` | `swinging a small stone hammer forward` |
| `ley_pj_cantuna_mareado.png` | `dizzy, sitting on the floor, swirly eyes` |
| `ley_pj_cantuna_victoria.png` | `celebrating, one fist up` |

## B. El diablo, jefe final (1024×1024 cada una)

`Elegant tall devil from an Ecuadorian colonial legend: red skin, curved cream horns, pointed goatee, dark wine-colored coat with gold buttons, long red cape, pointed tail. Theatrical and funny, NOT scary.` Y además:

| Archivo | Pose |
|---|---|
| `ley_jefe_diablo_volar.png` | `floating, cape open, holding a rolled contract` |
| `ley_jefe_diablo_avisa.png` | `raising one glowing hand, about to attack` |
| `ley_jefe_diablo_lanza.png` | `throwing a fireball forward` |
| `ley_jefe_diablo_embiste.png` | `charging forward, horns first, body leaning` |
| `ley_jefe_diablo_cae.png` | `diving down feet first, cape up` |
| `ley_jefe_diablo_clavado.png` | `dizzy, horns stuck in the ground, legs in the air` |
| `ley_jefe_diablo_golpe.png` | `hurt, surprised face, contract flying away` |
| `ley_jefe_diablo_pierde.png` | `furious, turning into smoke, broken contract` |

## B2. La iglesia que se construye (nivel 4)

`Pieces of a colonial stone church facade in Quito, all at the same scale, exact front view, so they stack like building blocks.` Cada pieza transparente alrededor. Reemplazan a `nwFachada()` en `53-iglesia.js`.

| Archivo | Tamaño | Prompt |
|---|---|---|
| `ley_igl_base.png` | 1600×600 | `Wide stone base with stairs and a large carved door.` |
| `ley_igl_cuerpo.png` | 1600×600 | `Middle section with columns, niches and one round window.` |
| `ley_igl_torre.png` | 700×900 | `Bell tower section with an open arch.` |
| `ley_igl_cupula.png` | 700×600 | `White dome with a small stone lantern on top.` |
| `ley_igl_arco.png` | 700×500 | `Half-built stone arch held by wooden supports.` |
| `ley_igl_andamio.png` | 700×500 | `Wooden scaffold with ropes and planks.` |

## C. Enemigos y personajes que se programan (512×512)

| Archivo | Prompt |
|---|---|
| `ley_ene_diablillo_1.png`, `_2.png` | `A small round mischievous red imp, funny, not scary: bare head with little cream horns, pointed tail, big eyes. Walking, frame 1 / frame 2.` |
| `ley_ene_cornudo_1.png`, `_2.png` | `The same imp, darker red, wearing an iron helmet covered with sharp spikes on top. It must look dangerous to step on. Walking, frame 1 / frame 2.` |
| `ley_ene_toro_1.png`, `_2.png` | `A big dark-brown bull, long cream horns, angry but funny. Galloping, frame 1 / frame 2.` |
| `ley_ene_toro_avisa.png` | `The same bull, head down, scraping the ground with one hoof, steam from its nose.` |
| `ley_ene_toro_mareado.png` | `The same bull sitting, dizzy, swirly eyes.` |
| `ley_ene_murcielago_1.png`, `_2.png` | `A small purple-black bat. Wings up / wings down.` |
| `ley_npc_burro_1.png`, `_2.png` | `A sturdy friendly grey-brown donkey, long body, flat back covered by a red Andean blanket with yellow and teal stripes. Walking, frame 1 / frame 2 (opposite legs).` |
| `ley_npc_alado_1.png`, `_2.png` | `A friendly small red imp with bat wings and a yellow worker belt. Wings up / wings down.` |
| `ley_npc_peon_1.png`, `_2.png` | `The same friendly imp without wings, with a yellow worker belt. Walking, frame 1 / frame 2.` |
| `ley_npc_gargola.png` | `A grey stone gargoyle head looking UP with its mouth open, front view.` |

## D. El piso (lo más cercano al jugador)

| Archivo | Tamaño | Prompt |
|---|---|---|
| `ley_piso_piedra.png` | 640×640, opaco | `Seamless texture of large cut grey-beige andesite stone blocks, colonial Quito wall. Flat light. All four edges tile perfectly.` |
| `ley_piso_borde.png` | 1200×240 | `A long stone ledge seen exactly from the side: worn flagstones on top with small tufts of grass, cut stones below. Left and right edges tile perfectly.` |
| `ley_piso_cantera.png` | 640×640, opaco | `Seamless texture of raw brown volcanic rock from a quarry. Flat light. All four edges tile perfectly.` |
| `ley_piso_teja.png` | 1200×160 | `The edge of a colonial clay tile roof seen exactly from the side, one straight horizontal row of red-orange tiles. Left and right edges tile perfectly.` |
| `ley_piso_pared.png` | 640×640, opaco | `Seamless texture of an old whitewashed adobe wall, warm cream. Flat light. All four edges tile perfectly.` |
| `ley_tabla.png` | 960×120 | `A long wooden scaffold plank tied with rope at both ends, seen from the side.` |

## E. Objetos (512×512)

| Archivo | Prompt |
|---|---|
| `ley_obj_carreta.png` | `An old wooden quarry cart with iron wheels, side view.` |
| `ley_obj_campana.png` | `A bronze church bell hanging, front view.` |
| `ley_obj_barril.png` | `A wooden barrel lying on its side, seen from its round end.` |
| `ley_obj_piedra.png` | `A large cut stone block, front view.` |
| `ley_obj_ultima.png` | `A cream stone block with a small red diamond carved in the center, softly glowing.` |
| `ley_obj_polea.png` | `An old wooden pulley wheel with a rope groove, front view.` |
| `ley_obj_antorcha.png` | `A wooden standing torch with a lively flame.` |
| `ley_obj_sol.png` | `A round gold coin with a pre-Columbian Ecuadorian sun face, front view.` |
| `ley_obj_punto.png` | `A small pile of cut stones with a cream cloth flag on a short pole (checkpoint).` |

## F. Fondos (después, si quieres que cada nivel sea distinto)

Tres capas por lugar, igual que en el encargo 1: `_1_cielo` (opaca), `_2_lejos` y `_3_medio` (transparentes). Mismo tamaño, y que la izquierda y la derecha se unan sin que se note.

- `ley_cantuna_cantera_…`: `Andean stone quarry on the slopes of the Pichincha volcano, golden afternoon`
- `ley_cantuna_tejados_…`: `colonial Quito rooftops, domes and bell towers seen from above, pink dawn`
- `ley_cantuna_cerro_…`: `lonely hill above colonial Quito at night, purple sky, no statue`
