# Encargo 19: acciones (lanzar, bombas, disparar, saltar, trepar, cuerda)

Pedido del profesor (diciembre 2026): «solo caminan… cuando el Yeti lanza las bolitas de nieve no se ve la animación». Se revisó todo Robo Misiones: cada jefe, enemigo y personaje, acción por acción.

## Qué faltaba

| Quién | Acción en el juego | Antes se veía | Dibujo nuevo |
|---|---|---|---|
| Yeti | lanza 2 o 3 bolas de nieve | quieto | `jefe_yeti_lanza` (toma la bola) y `jefe_yeti_lanza2` (la suelta) |
| Escarabajo | lanza bolas de arena | ataque todo el rato | `jefe_escarabajo_lanza` (toma la bola; al soltar sigue `ataque`) |
| Mecha X | suelta bombas desde arriba | quieto | `jefe_mecha_bombas` |
| Robot de pruebas | dispara orbes | brazos arriba (festejo) | `jefe_robot_pruebas_dispara` |
| Robot de pruebas | gran salto | brazos arriba | `jefe_robot_pruebas_salto` |
| Máquina Arcade | dispara orbes | ataque | `jefe_arcade_dispara` |
| Murciélago (enemigo) | baja en picada | volando | `ene_murcielago_picada` |
| Los 10 personajes | lanzar orbe u objeto (Neón, Cielo, Hielo) | quieto | `pj_<id>_lanzar` |
| Los 10 personajes | trepar la pared (Desierto) | saltando | `pj_<id>_trepar` |
| Los 10 personajes | colgarse de la cuerda (Cueva) | saltando | `pj_<id>_cuerda` |

Personajes: `robot1`, `exploradora`, `astronauta`, `ninja`, `mago`, `pirata`, `chagra`, `futbolista`, `capitan`, `guerrero` (el jugador 2 usa el robot recoloreado).

Sin cambio de dibujo: el Murciélago Gigante al caer ahora usa su dibujo de mareado (ya existía). También se corrigió un error que hacía que algunos adornos de los niveles no se dibujaran (`24-arte.js`).

## Código

Ya está listo y usa cada dibujo solo cuando ya cargó (`listoIl`); si falta, se ve como antes. `accionJefe` y `bossPaso` (`28-arte-ilus.js`), `B.tiroLt` (cuadro del último tiro, en el motor), `robotPose`/`robotPoseBase` (`11-dibujo.js`) y `POSE_ACCION` (`28-arte-ilus.js`). Prueba: «acciones del encargo 19» en `probar_progreso.py`.

## Tamaños

Jefes 192×192, miran a la IZQUIERDA. Enemigos 120×100, miran a la DERECHA. Personajes 128×128, como sus otras poses. El zip `encargo19.zip` trae 33 imágenes `REFERENCIA_…`.

## Conectado (diciembre 2026)

Llegaron los 38 dibujos y se revisaron dentro del juego. Cada jefe carga todos sus dibujos al aparecer (`precargaJefe` en `28-arte-ilus.js`), así ninguna acción sale la primera vez con el dibujo de código.
