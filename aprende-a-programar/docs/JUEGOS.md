# Detalle de los juegos

## 8.º · Robo Misiones (`GAME='robo'`)

Plataformas en vista lateral, gravedad y cámara que sigue al robot cuando el mapa es más ancho que 20 casillas. Hay cooperativo de 2 jugadores en la misma PC (misiones 7 y 8, una pestaña por jugador).

| Mundo | Misiones | Mecánicas | Conserva el código |
|---|---|---|---|
| Pradera | m1–m8 + jefe b1 (Rey Slime) | llave/puerta, caja/botón/reja, slimes, muro rompible | No (empieza vacío en cada misión) |
| Cueva | c1, m9, c3 + jefe b2 (Topo Gigante) | vagonetas (`M`), oscuridad con cristales (`!`), rocas que caen (`R`) o con ritmo (`r`) | Sí. Al entrar, «Mi robot» se llena con los controles de la última misión de la Pradera |
| Hielo | h1, m10, h3 + jefe b3 (Yeti) | hielo resbaloso (`I`), agua (`~`), carámbanos (`v`) | Sí |
| Fábrica volcán | f1, m11, f3 + jefe b4 (Mecha X) | bandas (`>` `<`), lava (`L`), láseres (`Z`) | Sí |

Leyenda del mapa: `#` bloque, `1`/`2` robots, `F` bandera, `*` estrella, `K` llave, `D` puerta, `O` caja, `a`/`b` botón, `A`/`B` reja, `E` slime, `W` muro rompible, `^` pinchos, `H` hoyo del topo, `X` jefe.

- Los jefes se vencen con los controles programados: el Rey Slime queda mareado al caer, el topo asoma de los hoyos, el Yeti queda aturdido al chocar con la pared y Mecha X abre su núcleo.
- **Solo se probaron simulando golpes; hay que jugarlos a mano para ajustar la dificultad.**

## 9.º · Huerto Bot (`GAME='huerto'`, objeto `HB`)

Granja vista desde arriba. El dron vuela de casilla en casilla.
- Acciones: `h_mover` y `h_ir` se animan y ceden el control; también plantar, regar, cosechar, recargar en el pozo (`w`) y vender en el mercado (`m`).
- Cultivos: zanahoria (5 🪙), tomate (8) y calabaza (12). Solo crecen si están regados.
- Monitores en la esquina inferior izquierda: monedas, agua, cosecha y las variables que usa el programa.
- Metas (`goal2.k`): `harvest`, `water`, `allwet`, `coins`, `say` (decir el número correcto).

Misiones:
1. hu1: manual.
2. hu2: repetir.
3. hu3: si ¿está seco?
4. hu4: bucles anidados.
5. hu5: variable «maduras» + decir.
6. hu6: agua limitada, con coordenadas y variables px y py.
7. hu7: repetir hasta que monedas > 59, mercado.
8. hu8: lluvia aleatoria con y, o, no.

## 10.º · Brawl Bots (`GAME='brawl'`, objeto `BR`)

Arena vista desde arriba (20×12).
- Orbes de energía: 25 de daño, unas 8 casillas de alcance; los muros los detienen.
- Curación en las casillas `H` y `h`. Súper con 3 golpes: lanza 8 orbes.
- Los robots del alumno reaparecen. Los rivales solo reaparecen en el modo batalla.
- Movimiento con búsqueda de caminos (BFS) cuando no hay línea de vista.
- IA rival (`foeTier`): `patrol`, `hunter`, `smart` y `profe`.

Misiones:
1. br1–br3: teclado (mover, lanzar, esquivar torretas).
2. br4: ir hacia gema.
3. br5: si distancia < 6, lanzar; si no, acercarse.
4. br6: retirarse con mi energía < 40.
5. br7: equipo de 3 con mensajes.
6. br8: bloques propios + súper.
7. Modo batalla: primero en llegar a 5 derribos, en 2 minutos.

**Ajustar:** el nivel «Profe» pierde contra la solución de ejemplo; hay que subirle la dificultad.

## 1.º BGU · Fútbol Bots (`GAME='futbol'`, objeto `FB`)

- Cancha de x 0–20 por y 0–12.
- Ángulos en grados: 0° = derecha (arco rival), 90° = arriba.
- Física del balón: fricción, rebote en las bandas, goles por la boca del arco. Al patear, el balón ignora al pateador 10 cuadros para no quedarse pegado.
- IA rival: `keeper` (`patrol` o `react`), `basic`, `basic2`, `good` (arquero + delantero que llega por detrás del balón) y `pro`.

Misiones:
1. fb1: gol a mano.
2. fb2: penales a mano contra un arquero que se mueve de lado a lado.
3. fb3: ir al balón y patear.
4. fb4: pasar por 4 conos con «ir a x y».
5. fb5: ángulo + 14° contra un arquero que sigue el balón.
6. fb6: máquina de estados con la variable «estado».
7. fb7: roles por «mi número» con bloques propios y parámetro, contra `basic2`.
8. Partido libre: 4 niveles; gana quien meta 3 goles en 3 minutos.

**Ajustar:** la misión 7 a veces se pierde por azar.
