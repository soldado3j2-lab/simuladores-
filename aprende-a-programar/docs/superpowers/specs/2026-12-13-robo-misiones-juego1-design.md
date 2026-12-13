# Diseño · Robo Misiones, juego 1 de 8.º EGB (control total con teclado)

Fecha: 13 de diciembre de 2026 · Estado: **para aprobar por el profesor**

## 1. Intención y por qué

El profesor quiere que el **primer contacto de cada curso sea un videojuego de verdad**. 8.º es el modelo que después se aplicará a los demás cursos.

La idea central, en palabras del profesor: el personaje no sabe hacer nada. **Cada habilidad nueva que necesita para superar el nivel tiene que ser programada por el alumno**, y se sigue así hasta completar el juego. Al final, el alumno **armó el juego entero** con sus bloques.

- **Repetir hasta aprender:** en el primer mundo el alumno vuelve a programar el movimiento en cada misión, hasta que «se le graba». Después de pasar el mundo 1, los controles se quedan guardados en «Mi robot».
- **Control total del jugador:** en el juego 1 todo se juega con el teclado. No hay misiones automáticas.
- **La automatización va en el juego 2:** los bots que actúan solos, con «si… entonces» y sensores.

Hoy Robo Misiones es «un primer vistazo». La Pradera ya sigue la idea, pero:
- Cueva, Hielo y Fábrica casi no piden habilidades nuevas: el robot usa los mismos 5 controles y solo cambian los obstáculos.
- Tiene 4 misiones automáticas mezcladas en el juego.

## 2. Metas, lo que no se busca y lo que sería un fracaso

**Metas**
- Cada misión de Cueva, Hielo y Fábrica pide **programar una habilidad o una forma nueva de controlar al robot**, y el mapa obliga a usarla.
- Al terminar el juego, «Mi robot» tiene unos **10 a 12 programas de teclado** hechos por el alumno: su juego completo.
- **Cada jefe se vence con las habilidades de su mundo.**
- **Sistema de imágenes** listo para los SVG del profesor (`docs/graficos/prompt-svg-8egb.md`). Si falta una imagen, se usa el dibujo hecho con código.
- Las 4 misiones automáticas pasan a un **juego 2 de 8.º**. No se pierde nada.
- **Cada misión de teclado se prueba sola:** trae una grabación de teclas (`demo`) que la prueba automática reproduce con la solución de ejemplo. Así se cumple la regla «toda misión se puede ganar con su solución».

**Lo que no se busca**
- Diseñar a fondo el juego 2 de 8.º. Ahora solo se crea con las 4 misiones que ya existen; su diseño completo es otro proyecto.
- Variables, mensajes o bloques propios. No son de 8.º: la ruta de este curso cubre las partes 1 y 2, eventos y acciones, y bucles, condiciones y sensores.
- Rehacer a mano todos los dibujos hechos con código. Los gráficos nuevos vienen de los SVG del profesor.
- Tocar los juegos de los otros cursos.

**Sería un fracaso, aunque funcione:**
- Que una misión se pueda pasar sin usar la habilidad nueva.
- Que una habilidad sea solo «otro número» sin una razón visible en el mapa.
- Perder el progreso guardado de los alumnos: las misiones `done` y su «Mi robot».
- Que el juego deje de funcionar sin internet o con doble clic.

## 3. Restricciones

- Un solo HTML que funciona sin internet (`build.py`). Scripts clásicos, sin módulos ES.
- Los IDs de misión que ya existen no cambian: con ellos se guarda el progreso.
- La clave de `localStorage` sigue siendo `robomisiones_v1`. Si cambia la forma de los datos, se migra.
- Texto en español de Ecuador, tuteando al alumno. Sin violencia: los enemigos se marean o se aplastan.
- Ruta de 8.º: **parte 1** (eventos, acciones y parámetros) y **parte 2** (bucles, condiciones y sensores).

## 4. Caminos considerados

| Camino | Qué es | A favor | En contra |
|---|---|---|---|
| **A. Rehacer Robo Misiones por dentro** ✅ elegido por el profesor | Se conserva la Pradera, se rediseñan Cueva, Hielo y Fábrica alrededor de habilidades nuevas, las automáticas pasan al juego 2 y se agrega el sistema de imágenes | Aprovecha el motor que ya funciona y conserva el progreso | Hay que tocar el motor de plataformas con cuidado |
| B. Juego nuevo desde cero | Otro juego de plataformas y Robo Misiones queda como está | Libertad total | Mucho más trabajo y dos juegos parecidos en el mismo curso |
| C. Solo agregar mundos nuevos al final | No se toca lo que existe | Lo más rápido | Las misiones de Cueva, Hielo y Fábrica seguirían sin pedir habilidades nuevas |

## 5. El juego 1, mundo por mundo

Se usan bloques que ya existen: `tecla`, `mover`, `saltar`, `coger`, `pegar`, `decir`, `inicio`, `repetir`, `esperar`, `siempre`, `si`, `sisino`, `stecla`, `ssuelo` y `sobjeto`. Los **bloques de habilidad nuevos** son 5: `agacharse`, `linterna`, `doble salto`, `escudo` y `planear`.

### Mundo 1 · Pradera (el código se borra en cada misión): queda como está
m1 mover → m2 negativos y dos programas → m3 saltar → m4 coger → m5 decir → m6 pegar → m7 cooperativo → m8 todo junto + al iniciar → b1 jefe Rey Slime.

Solo se le agrega su grabación de teclas (`demo`) y se le aplican los gráficos nuevos.

### Mundo 2 · Cueva: el cuerpo del robot
Al entrar, «Mi robot» se llena con los controles de la Pradera, como hoy.

| ID | Misión | Habilidad o concepto nuevo | El mapa obliga a usarla porque… |
|---|---|---|---|
| c1 | Vagonetas *(ya existe)* | subir y bajar de vagonetas con tus controles | es la única forma de cruzar el abismo |
| c2 ✨ | Túnel bajo | **`agacharse`** (mientras la tecla está presionada, el robot mide 60 % y camina lento) | hay techos bajos («techo bajo», 24 px libres) donde el robot de pie no cabe |
| c4 ✨ | Sin luz | **`linterna`** (enciende o apaga; cada pulsación cambia el estado) | la cueva está a oscuras; sin linterna no se ven los pinchos ni el camino |
| c5 ✨ | ¡Corre! | **mismo bloque, otro número:** «al presionar Shift: mover 9» | una roca gigante rueda detrás; con mover 5 no te escapas |
| b2 | Jefe: Topo Gigante *(ya existe, se ajusta)* | usar agacharse y pegar | el topo lanza terrones a la altura de la cabeza: hay que agacharse y pegarle cuando asoma |

### Mundo 3 · Hielo: bucles y condiciones mientras tú juegas
| ID | Misión | Habilidad o concepto nuevo | El mapa obliga a usarla porque… |
|---|---|---|---|
| h1 | Pista de hielo *(ya existe)* | ajustar parámetros en suelo resbaloso | hay que frenar a tiempo antes del agua |
| h2 ✨ | Impulso | **`repetir` dentro de una tecla:** «al presionar D: repetir 6 · mover 20» (un impulso rápido) | hay huecos de 3 casillas con techo bajo: no se pueden saltar, y corriendo con mover 9 el robot cae antes de cruzar; solo pasa el impulso |
| m10 | El bucle del juego *(ya existe)* | **`por siempre` + `si ¿tecla presionada?`** | ya está diseñada para esto |
| h4 ✨ | Doble salto | **`doble salto`** (solo funciona en el aire, una vez por salto), con «si ¿tocando el suelo? saltar, si no, doble salto» | hay muros altos que no se alcanzan con un salto, aunque tenga fuerza 14 |
| h3 | Desafío helado *(ya existe)* | sensores `¿tocando el suelo?` y `¿llevo un objeto?` en tus controles | ya está diseñada para esto |
| b3 | Jefe: Yeti *(ya existe, se ajusta)* | usar el doble salto | el Yeti embiste: hay que saltarlo con doble salto para que choque con la pared y quede aturdido |

### Mundo 4 · Fábrica volcán: el robot completo
| ID | Misión | Habilidad o concepto nuevo | El mapa obliga a usarla porque… |
|---|---|---|---|
| f1 | Bandas y lava *(ya existe)* | combinar los controles sobre bandas transportadoras | ya está diseñada para esto |
| f2 ✨ | Escudo | **`escudo`** (mientras la tecla está presionada, los láseres no te apagan, pero no puedes moverte) | hay láseres sin pausa; hay que avanzar entre ráfagas con el escudo |
| f4 ✨ | Planear | **`planear`** (en el aire, cae despacio mientras la tecla está presionada) | hay lagos de lava demasiado largos para cualquier salto |
| f5 ✨ | Prueba final | todas las habilidades en un mismo nivel largo, sin bloques nuevos | cada tramo pide una habilidad distinta |
| b4 | Jefe final: Mecha X *(ya existe, se ajusta)* | usar el escudo y pegar | el Mecha dispara láseres: con el escudo los aguantas y le pegas cuando abre su núcleo |

**Total del juego 1:** 21 misiones y 4 jefes. Pradera 8+1, Cueva 4+1, Hielo 5+1 y Fábrica 4+1. El modo libre se queda igual (2 jugadores, con todos los bloques del juego 1).

El orden de las misiones (`LEVELS`) se ordena por mundo. Los IDs nuevos son c2, c4, c5, h2, h4, f2, f4 y f5. No se reutiliza ningún ID que ya exista.

## 6. Juego 2 de 8.º (solo se crea, sin rediseñar)

- Es un juego aparte: «Robo Misiones 2 · Piloto automático». Tiene las misiones **m9, c3, m11 y f3**, con sus mismos IDs, mapas y soluciones.
- En la portada aparece como **otra tarjeta de 8.º EGB**, con la etiqueta «Juego 2», al lado de Robo Misiones.
- Tiene su propio «Mi robot».
- Su paleta de bloques incluye los controles básicos y los bloques automáticos que ya usan esas misiones.

## 7. Gráficos

- **Registro de imágenes:** los SVG del profesor se guardan en `src/assets/8egb/*.svg`. Un script, `tools/assets_a_js.py`, los convierte en `src/js/00-assets.js` (`const ASSETS={nombre:'<svg…>'}`). Así siguen funcionando con `file://` y quedan dentro del HTML final.
- **Cómo se dibuja:** al empezar, cada SVG se convierte en imagen. Las funciones de dibujo piden `spr('robot_walk_1')` y, si no existe, usan el dibujo actual hecho con código.
- **Robot del jugador 2:** es una copia del SVG del robot cambiando `#0A84FF` por `#FF9F0A` y `#0062CC` por `#C77700`.
- **Poses por estado:** quieto, caminar, correr (cuando `|vx| > 6`), saltar, caer, doble salto, agachado, cargar, pegar, impulso, escudo, planear, golpeado y feliz.
- **Fondos:** dos capas con paralaje, una lejana y una cercana.
- Mientras no lleguen los SVG, las poses nuevas (agachado, escudo, planear y doble salto) se dibujan con código de forma sencilla.

## 8. Lo que el profesor decidió (tal como lo decidió)

- **Ruta A.**
- **Juego 1 solo con teclado**, con control total del jugador. La automatización va en el juego 2.
- **El código se borra** en cada misión del mundo 1. Después de ese mundo, se guarda.
- **Cada habilidad nueva se programa** para superar el reto, hasta completar el juego.
- **El número de misiones** lo decide el diseño, según lo que haga falta para aprender. El tiempo de clase lo mide el profesor.
- **Gráficos:** el profesor los genera en su herramienta con el prompt en inglés y envía código SVG.

## 9. Decisiones mías (el profesor puede corregirlas)

- **Las 5 habilidades nuevas** (agacharse, linterna, doble salto, escudo y planear), cómo se reparten por mundo y su orden.
- **«Correr» e «impulso» no son bloques nuevos.** Enseñan parámetros y `repetir` con bloques que ya existen.
- **Los jefes 2, 3 y 4 se ajustan** para pedir las habilidades de su mundo.
- **El juego 2** sale como tarjeta aparte en la portada, con su propio «Mi robot».
- **El progreso de los alumnos no se pierde:**
  - Las misiones nuevas se insertan en medio de los mundos. Por eso, un alumno que ya terminó, por ejemplo, c1 tendrá que hacer c2 para avanzar.
  - Las misiones que ya completó siguen marcadas como completadas.
  - Hoy una misión se abre solo si la anterior está completada (`isUnlocked`). Con las misiones nuevas en medio, una misión que el alumno ya ganó podría quedar bloqueada. Por eso se agrega una regla: **una misión ya completada siempre está abierta**.
- **Grabación de teclas en cada misión de teclado:** `demo` es una lista de `[cuadro, tecla, abajo/arriba]`.
- **«doble salto» no se dispara solo al mantener la tecla:** necesita una pulsación nueva después de saltar. Así el alumno tiene que pensar la condición y no gana manteniendo apretado.

## 10. Lo que queda para quien lo construya

- Los mapas exactos de las misiones nuevas, con fuerzas y distancias calibradas para que la habilidad sea necesaria. Hay que comprobar con la `demo` que sin la habilidad **no** se gana: por ejemplo, en h2, que «mover 9» no cruza el hueco. Ojo: `mover` suma a `p.dx`, que está limitado a ±20 por cuadro.
- Cómo se implementan agacharse (cambiar `h` y `y` sin atravesar el techo al levantarse), linterna (la máscara de oscuridad que ya existe), doble salto, escudo y planear dentro de `update()`.
- Las caras nuevas de los jefes 2, 3 y 4.
- Los textos de cada misión: `goal`, `explain` y `hint`.
- Actualizar `CLAUDE.md`: la regla 3 pasa a decir «juego 1 con teclado, juego 2 automático». También `docs/JUEGOS.md`, `docs/PLAN.md` y la prueba automática.
