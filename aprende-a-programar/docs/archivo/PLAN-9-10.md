# Plan de Robo Misiones para 9.º y 10.º (propuesta para aprobar, diciembre 2026)

> **Descartado (diciembre 2026):** el profesor dio por terminado Robo Misiones tal como está. Este plan queda solo como referencia.

**Idea del profesor:** el juego de hoy es el de **8.º**. 9.º y 10.º juegan **el mismo juego**, pero con más control:
**10.º programa absolutamente todo** (cómo cambia el disfraz al caminar, todos los NPC del nivel, si una estrella
o una plataforma sube o baja…) y **9.º queda en el medio**.

**Decisiones ya tomadas por el profesor:**
- **Mismas 8 islas, niveles nuevos** para cada curso (se reutiliza el arte que ya existe).
- **Repaso rápido al inicio:** el Nivel 1 de la Pradera de 9.º y de 10.º repasa lo básico de 8.º.
- **El curso sale del código del curso** del grupo. El invitado elige su curso en la portada.
- **Primero este plan**, y se construye después de que lo apruebes.

## 1. Quién controla qué en cada curso

| | 8.º «Programa a tu robot» (ya existe) | 9.º «Director de escena» | 10.º «Creador del juego» |
|---|---|---|---|
| **Robot** | Bloques ya hechos (mover, saltar, doble salto…) | Igual que 8.º | **Todo a mano:** se mueve con x e y, salta con una variable de velocidad, cae con la gravedad que él programa |
| **Disfraz del robot** | Automático | Automático | **Lo programa:** quieto, caminar 1 y 2, saltar, caer, agachado |
| **Objetos del nivel** (plataformas, estrellas, puertas, ascensores) | Fijos, ya hechos | **Cada objeto tiene su pestaña** y su programa | Todos, más los que él agrega |
| **NPC y enemigos** | Solo en el Taller | **Programa los NPC del nivel** | Todos, con sus disfraces y su vida |
| **Reglas del juego** (puntos, vidas, ganar, perder) | Automático | Algunas (contador, puerta que abre con 3 gemas) | **Todas:** marcador, vidas, «fin del juego», pasar de nivel |
| **Cierre** | Jefes y Desafíos | Programa el jefe | **Su propio juego** |

**Lo que no cambia:** el editor de bloques, las islas, el estilo de cuaderno, las cuentas de grupo, Aprende,
las estrellas de programador y la regla de oro: **ningún nivel se gana sin el concepto de su isla** (la prueba
automática quita el concepto y comprueba que así no gana).

## 2. Cómo es cada isla (los dos cursos)

Cada curso tiene **4 niveles por isla** + Desafío opcional 🪙:

| Nivel | Para qué |
|---|---|
| **Nivel 1** (estaciones 🧩) | Presenta el concepto con ejemplos guiados |
| **Nivel 2** | Lo practica sin ayuda |
| **Nivel 3** | Lo junta con lo de islas anteriores (el «examen previo») |
| **Jefe** | En 9.º programa una parte del jefe; en 10.º programa el jefe entero |

En total son **32 niveles por curso** (64 en los dos). En 9.º y 10.º **no hay** camino doble (cooperativo o Solo):
el grupo trabaja junto en una sola pantalla, porque los programas ya son largos.

## 3. Noveno: «Director de escena»

El robot es el mismo de 8.º. Lo nuevo: **cada objeto del nivel es un personaje con su propio programa**,
y aparecen las **coordenadas (x, y)**.

**Bloques nuevos de 9.º:**
- ir a x: _ y: _
- cambiar x en _ · cambiar y en _
- deslizar en _ s a x: _ y: _
- reporteros: x de mí, y de mí, x del robot, y del robot
- ¿toco al robot?
- mostrar · ocultar
- también se usan en los objetos: esperar, mensajes, repetir, si, variables y bloques propios

Mientras el alumno juega, el **monitor de coordenadas** muestra en pantalla la x y la y del ratón y de cada
objeto. Primero ve el número y después lo usa (regla 6 del profesor).

| Isla | Concepto en 9.º | Qué programa | Niveles (propuesta) |
|---|---|---|---|
| 1 **Pradera** | Repaso rápido + **coordenadas y objetos con pestaña** | Una plataforma «ir a x y», una estrella que aparece | N1 «Repaso y coordenadas» (5 estaciones: mover, saltar, coger, decir, «ir a x y») · N2 «Puentes en su sitio» (coloca 3 plataformas con su x e y para cruzar) · N3 «La escalera de la pradera» · Jefe Rey Slime: programa por dónde salta |
| 2 **Cueva** | **Mensajes entre objetos** y **estados** (mostrar/ocultar) | El robot pisa un botón → envía «abrir» → la puerta lo recibe y se oculta | N1 «Botón y puerta» · N2 «Luces de la mina» (lámparas que se prenden con un mensaje) · N3 «Puente que aparece» (al recibir, mostrar; a los 3 s, ocultar) · Jefe Murciélago: programa cuándo se esconde |
| 3 **Hielo** | **Bucles en objetos** | Plataformas que van y vienen, una estrella que flota (repetir: cambiar y) | N1 «Plataforma péndulo» · N2 «Témpanos en movimiento» · N3 «Pingüinos en patrulla» (por siempre, con esperar) · Jefe Yeti: programa el ritmo de sus bolas |
| 4 **Fábrica** | **Condicionales y sensores en objetos** | «si ¿toco al robot? → empujar», un láser que se prende si x del robot > 400 | N1 «Láser con sensor» · N2 «Prensa inteligente» · N3 «Cinta que decide» · Jefe Torreta: decide cuándo dispara |
| 5 **Taller** | **Lógica y comparaciones con coordenadas** | NPC que persigue: «si distancia < 200 **y** x del robot > x de mí → caminar a la derecha» | N1 «Patrulla con borde» · N2 «El guardia que mira» · N3 «Dos NPC que se avisan» (mensajes) · Jefe Robot de pruebas: programa sus 3 ataques |
| 6 **Desierto** | **Repetir hasta que** en objetos | Ascensor que sube hasta y = 100; roca que cae hasta tocar el suelo | N1 «El ascensor» · N2 «Rocas que caen» · N3 «Puente que se arma solo» · Jefe Escarabajo: programa su carrera hasta la pared |
| 7 **Neón** | **Variables** (de un objeto y de todo el nivel) | Contador de gemas; la puerta se abre si gemas = 3; el NPC tiene «vida» | N1 «Contador de gemas» · N2 «Puerta con contador» · N3 «Enemigo con 3 vidas» · Jefe Arcade: lleva su propia vida en una variable |
| 8 **Cielo** | **Bloques propios con parámetros** en objetos | «flotar(altura)», «nube que se esfuma(segundos)» | N1 «Mi bloque flotar» · N2 «Nubes con parámetro» · N3 «Escena completa» (5 objetos programados) · Jefe Nube Tormenta: lo programa casi entero |

## 4. Décimo: «Creador del juego»

En 10.º el motor **deja de hacer cosas solo**: el robot **no camina, no salta y no cae** si el alumno no lo
programa. Es como hacer el juego desde cero, pero dentro del nivel ya dibujado.

**Bloques nuevos de 10.º (además de los de 9.º):**
- fijar x a _ · fijar y a _
- **Disfraces:** cambiar disfraz a [quieto · caminar 1 · caminar 2 · saltar · caer · agachado] · siguiente disfraz · mirar a la izquierda / derecha. Salen de las **15 poses que ya tiene cada personaje**.
- **Choques:** ¿toco suelo? · ¿toco pared? · ¿toco techo? · ¿toco [objeto]? · salir del suelo
- **Juego:** ganar el nivel · perder una vida · ir al nivel siguiente · mostrar mensaje grande
- **Clones** (crear clon, al empezar como clon, borrar este clon), para lluvias de estrellas y disparos. Este bloque es solo de la isla 7.

**El bloque «salir del suelo».** Empuja al robot hacia arriba si quedó metido en el piso. Así la gravedad
programada no frustra con robots que atraviesan el suelo.

| Isla | Concepto en 10.º | Qué programa | Niveles (propuesta) |
|---|---|---|---|
| 1 **Pradera** | Repaso rápido + **movimiento propio** (x, y) + **disfraz al caminar** | «tecla → → cambiar x en 5 + siguiente disfraz»; mirar a la izquierda o la derecha | N1 «Repaso y camina tú» (estaciones; aquí todavía hay gravedad automática) · N2 «Anima tu robot» (caminar 1 ↔ caminar 2) · N3 «Gira y camina» · Jefe Rey Slime: animación y movimiento del slime |
| 2 **Cueva** | **Estados y animación con tiempo**; mensajes de juego | Disfraz según el estado (quieto, caminando, agachado); «enviar fin del juego» → cartel | N1 «Quieto o caminando» · N2 «Agáchate» (disfraz y altura) · N3 «Pantalla de fin» (mensajes) · Jefe Murciélago: sus estados (vuela, baja, se esconde) |
| 3 **Hielo** | **El bucle del juego y la velocidad** | Variable «velocidad x»; en el hielo se multiplica por 0,9 en cada vuelta (resbala de verdad) | N1 «El bucle del juego» · N2 «Hielo resbaloso» (fricción) · N3 «Acelera y frena» · Jefe Yeti: sus bolas ruedan con velocidad |
| 4 **Fábrica** | **Gravedad, salto y choques** (aquí se apaga la gravedad automática) | «por siempre: cambiar velocidad y en 1; cambiar y en velocidad y; si ¿toco suelo? → velocidad y = 0»; saltar = velocidad y en −12 | N1 «Programa la gravedad» · N2 «Programa el salto» · N3 «Cinta y lava» (la cinta suma a x; la lava → perder vida) · Jefe Torreta |
| 5 **Taller** | **NPC completos** | Enemigos con disfraz, patrulla con x, persecución comparando x, quitar vida al tocar | N1 «Tu primer enemigo» · N2 «Enemigo que persigue» · N3 «Todos los NPC del nivel» · Jefe Robot de pruebas: programado entero, con sus ataques |
| 6 **Desierto** | **El escenario programado** (repetir hasta que) | Plataformas que suben y bajan, estrellas que flotan, arena que se hunde, trepar programado | N1 «Plataformas vivas» · N2 «Trepa tú» (sin el bloque trepar) · N3 «Arena que se hunde» · Jefe Escarabajo |
| 7 **Neón** | **Reglas del juego con variables** + clones | Marcador, vidas, energía, «fin del juego», lluvia de gemas con clones | N1 «Marcador y vidas» · N2 «Lluvia de gemas» (clones) · N3 «Fin del juego y volver a empezar» · Jefe Arcade: disparos con clones |
| 8 **Cielo** | **Bloques propios y proyecto final** | «saltar(fuerza)», «dañar(n)», «animar(disfraz)»; el grupo arma **su propio juego** | N1 «Ordena tu código en bloques» · N2 «Nivel sin un solo bloque hecho» · N3 «Tu propio juego» (con el editor de niveles: todo programable) · Jefe Nube Tormenta: programado entero |

## 5. Cómo se elige el curso

- **Con cuenta:** el curso del grupo decide el camino.
  - Propuesta: al crear un curso en el **Panel del profe**, eliges su nivel (8.º, 9.º o 10.º).
  - Esto agrega una columna «nivel» a la tabla Cursos. Hay que pegar el `Codigo.gs` nuevo **una vez** en cada colegio.
  - Los cursos que ya existen quedan como 8.º hasta que los cambies.
- **Invitado:** en la bienvenida sale «Soy de 8.º · 9.º · 10.º».
- **El progreso de cada curso va aparte:** un grupo de 9.º no ve las estrellas de 8.º. El panel muestra la columna del curso que toca.
- **Aprende:** después se agregan lecciones de 9.º y 10.º con el mismo formato (Entiende, Pruébalo, Ejercicios, Test). Pueden ir en una fase aparte.

## 6. Qué hay que cambiar en el motor

| Cambio | Para qué | ¿Existe algo? |
|---|---|---|
| **Actores:** cada objeto del nivel puede tener pestaña y programa | Base de 9.º y 10.º | ✅ Los NPC del Taller ya tienen programa propio (`19-robo-npc.js`); se generaliza a plataformas, estrellas, puertas y ascensores |
| **Coordenadas y monitor x/y** | Ver el número antes de usarlo | 🆕 |
| **Física por curso** (`fisica:false` en el nivel) | En 10.º el robot no se mueve solo | 🆕 Hay que separar el movimiento automático del robot |
| **Disfraces** con las 15 poses | Animación programada | ✅ Las poses ya existen; falta el bloque que las elige |
| **Choques como sensores** (suelo, pared, techo, objeto) | Gravedad y colisiones en 10.º | ✅ Parte: ya hay «¿toco suelo?» y «¿toco pared?» |
| **Clones** | Lluvias y disparos (10.º, Neón) | 🆕 |
| **Curso en la cuenta y selector del invitado** | Elegir el camino | 🆕 Columna en Cursos + `Codigo.gs` |
| **Editor de niveles con objetos programables** | Proyecto final de 10.º | ✅ «Tu propio nivel» ya existe (`21-editor-nivel.js`); se le agregan los programas |
| **Pruebas** | Cada nivel nuevo con solución que gana y que sin el concepto no gana | ✅ Se amplía `probar_soluciones.py` |

**Arte:** se reutilizan las islas, los fondos, los personajes y los jefes. Solo harían falta dibujos de algunos
objetos nuevos (ascensor, plataforma móvil, cartel de «fin del juego»). Te mando el encargo cuando lleguemos ahí.

## 7. Fases (en cada una te mando la versión para probar)

1. **Base + 9.º islas 1 y 2.** Curso por código, selector del invitado, actores con pestaña, coordenadas y monitor; Pradera y Cueva de 9.º.
2. **9.º islas 3 a 8.** Sus jefes y Desafíos.
3. **10.º base + islas 1 a 4.** Física apagada, disfraces, choques; Pradera, Cueva, Hielo y Fábrica de 10.º.
4. **10.º islas 5 a 8 + proyecto final.** Clones, reglas del juego y editor con objetos programables.
5. **Aprende de 9.º y 10.º** (16 lecciones nuevas) y la guía en PDF de cada curso.

## 8. Los juegos pausados

**Mina Bot** (9.º) y **Brawl Bots** (10.º) siguen pausados, con su código guardado (`docs/JUEGOS-PAUSADOS.md`).
De ellos se reutilizan ideas, como las variables que cuentan de Mina Bot y los bloques propios de Brawl Bots,
pero 9.º y 10.º pasan a jugar Robo Misiones.

## 9. Lo que necesito que me digas

1. ¿Te parecen bien **4 niveles por isla** (32 por curso)? ¿O prefieres menos, por ejemplo 3?
2. ¿Está bien que 9.º y 10.º **no tengan cooperativos**?
3. ¿Está bien elegir el **nivel del curso en el Panel del profe** (y pegar el `Codigo.gs` nuevo una vez)?
4. ¿Cambiarías algún concepto de alguna isla?
