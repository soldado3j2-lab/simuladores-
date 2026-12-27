# Juegos pausados (diciembre 2026)

Pedido del profesor: «por el momento vamos a dejar Robo Misiones como el único… lo demás lo quitamos y
dejemos anotado por si acaso lo retomemos».

**Qué se hizo:** la portada muestra solo Robo Misiones (`SOLO_ROBO=true` en `src/js/99-app.js`). El código,
las misiones y las pruebas de los otros juegos **siguen en el repositorio y siguen probándose**
(`python tests/probar_soluciones.py` los corre todos), así que retomarlos es inmediato.

**Para volver a mostrarlos:** en `src/js/99-app.js` pon `SOLO_ROBO=false` (vuelven las tarjetas de todos
los juegos y la portada anterior) y ajusta la prueba «portada: solo Robo Misiones…» de `probar_progreso.py`
y la de «Todas las soluciones» de `probar_profe.py`.

| Juego | Curso | Estado al pausar | Archivo |
|---|---|---|---|
| Robo Misiones 2 · Piloto automático | 8.º EGB | 4 misiones (bucles, sensores) | `02-misiones.js` (`LEVELS2`) |
| Mina Bot | 9.º EGB | 13 misiones + 3 jefes; faltan SVG y que el profe juegue los jefes | `18-mina.js` |
| Huerto Bot | 9.º EGB | 8 misiones | `12-huerto.js` |
| Brawl Bots | 10.º EGB | 8 misiones + batalla; el rival «Profe» es muy fácil | `13-brawl.js` |
| Fútbol Bots | 1.º BGU | 7 misiones + partido; la misión 7 a veces se pierde por azar | `14-futbol.js` |
| Ciudad Tycoon | 3.º BGU | 8 misiones con código Arduino | `15-ciudad.js` |
| Robo Royale | 2.º BGU | nunca se empezó | — |

Las ideas para esos juegos siguen en `docs/PLAN.md`.

**Cocina Bot (9.º) se eliminó** en diciembre 2026 por pedido del profesor. Su código queda solo en el historial de git (hasta el commit `81a173d`). Lo reemplaza el juego de leyendas: `docs/PLAN-LEYENDAS.md`.
