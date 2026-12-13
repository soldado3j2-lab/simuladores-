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

## 3.º BGU · Ciudad Tycoon (`GAME='ciudad'`, objeto `CT`, archivo `src/js/15-ciudad.js`)

Ciudad vista desde arriba. El alumno no maneja un personaje: programa la **central** (una placa tipo Arduino) que lee sensores y prende o apaga aparatos.

- **Día acelerado:** 24 h duran unos 60 s (`CT_MPF = 0.4` minutos por cuadro). Cada misión corre de `from` a `to` (en horas; 36 = 12:00 del día siguiente). Amanece a las 6:00 y anochece a las 18:00, como en Ecuador.
- **Sensores con valores reales:**
  - `ct_luz`: el LDR, de 0 a 1023 (≈900 de día, ≈60 de noche, ±12 de ruido).
  - `ct_temp`: la temperatura de la casa en °C, con ±0,4 de ruido. Sube con el sol y baja con el ventilador.
  - `ct_hora`: la hora, que en el código Arduino sale de un reloj RTC.
  - `ct_puerta`: el sensor magnético de la puerta.
  - `ct_cliente`: el sensor de movimiento (PIR) de la tienda.
- **Actuadores** (campo `dev`): postes de luz, luces de la casa, ventilador y sirena. La misión dice qué aparatos están instalados (`dev`).
- **Monitores:** en la esquina inferior izquierda se ven los sensores y las variables. El **monitor serie** (abajo a la derecha) muestra lo que escribe `ct_serial`.
- **Dinero:** cada hora la ciudad paga +2 🪙 por cada aparato bien manejado y cobra −1 🪙 por cada uno mal manejado. Cada venta da 5 🪙, cada intruso ahuyentado 10 🪙 y cada falsa alarma cuesta 5 🪙.
- **Del bloque al código:** el botón «🧾 Código Arduino» abre el sketch equivalente a los bloques. `ctCode()` lo arma así:
  - Lo que hay antes de «por siempre» va en `setup()`, y lo que hay dentro de «por siempre» va en `loop()`.
  - Las escenas (bloques propios) son funciones `void`.
  - Cada tecla se traduce como un botón.
  - El panel se abre solo en la misión 8 y en el modo libre.

| Mundo | Misiones | Conserva el código |
|---|---|---|
| Entrenamiento | ct1 postes con teclado (80 % bien, de 17:00 a 7:00) · ct2 cobrar con teclado (6 ventas) | No |
| Casa inteligente | ct3 monitor serie (leer el LDR de día y de noche) · ct4 postes con umbral (90 % de un día) · ct5 tienda con PIR (8 ventas) · ct6 ventilador con histéresis (casa cómoda el 95 % del tiempo, máximo 18 cambios) | Sí («Mi robot» va sumando programas) |
| La ciudad | ct7 alarma (3 intrusos de noche, sin falsas alarmas de día) · ct8 escenas con funciones (90 %) | Sí |

- **Modo libre «Ciudad completa»:** todos los aparatos durante un día entero. Se gana con 200 🪙 y guarda el récord en `store.ctRecord`. La solución de ejemplo saca unas 230 🪙.
- **Casa cómoda (ct6):** la casa no pasa de 28 °C y no baja de 22 °C con el ventilador prendido. Así, dejar el ventilador siempre encendido no gana.
- **Calibración, probada con simulaciones:**
  - En ct6, la solución con histéresis hace 12 a 14 cambios. Con un solo umbral de 26 °C el ventilador pasa de 18 cambios y pierde siempre.
  - En ct7, si la sirena suena con la puerta abierta sin mirar la hora, hay falsa alarma y se pierde.
  - En ct4, los postes siempre encendidos llegan solo al 50 %.
- **Eventos de la puerta:** la familia abre 4 veces de día (7:00 a 20:30) y los intrusos llegan 3 veces de noche (22:30 a 4:00). Se reparten en tramos iguales para que nunca se junten.
- **Jugar a mano:** ct1 y ct2 (teclado). Se probaron simulando teclas y se pueden ganar.
