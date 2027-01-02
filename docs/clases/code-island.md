# Code Island: qué necesita saber el alumno y qué aprende en cada isla

Documento para preparar clases. Sale de los niveles publicados el 2 de enero de 2027: los textos de cada misión, los bloques que se presentan en cada una y los candados del mapa. No trae soluciones.

**Cómo leerlo**

- **«Viene de afuera»**: el juego no lo enseña; el alumno tiene que traerlo.
- **OJO**: algo se usa sin haberse enseñado antes, o puede sorprenderte en clase.
- **«Dónde se traban»** sale de las pistas y los avisos de cada nivel, no de haber visto a alumnos jugando.
- **Tiempo de clase**: por medir en todas las islas.

**Cómo se avanza**

- El juego tiene 8 islas y 87 actividades. Las islas se abren en orden.
- En 7 islas el camino es: Nivel 1 → Nivel 2 → **una ruta** → Jefe. La ruta se elige: 3 niveles **Cooperativos** (dos robots) o 3 niveles **Solo** (un robot). Con una de las dos se abre el jefe.
- El Taller de NPC es distinto: 7 niveles seguidos, el jefe y «Tu propio nivel».
- Los **Desafíos** 🪙 y las **Revanchas** 👑👑 son opcionales y no cierran el paso a nadie.
- En el Nivel 1 de cada isla el robot empieza vacío. El alumno vuelve a programar todo, desde moverse, y después aprende lo nuevo.

## Antes de empezar

**Computadora**

- Arrastrar y soltar con el mouse (o con el dedo).
- Escribir un número o una palabra en una casilla.
- Ubicar las flechas, Espacio, Shift y las letras.
- Mantener presionadas dos teclas a la vez (avanzar y saltar).

**Matemática**

- Izquierda y derecha; números mayores y menores.
- Números negativos: el juego explica que el negativo va a la izquierda, pero ayuda haberlos visto.
- Decimales sencillos para los segundos (más o menos medio segundo, un segundo y medio).
- Sumar, restar y multiplicar: recién hace falta en la isla 7.

**Lectura**

- Leer instrucciones de tres o cuatro oraciones y seguirlas en orden.

**Programación**

- Nada. El primer nivel empieza desde cero.

---

## Isla 1 · Pradera

**Necesita saber**

- Solo lo de «Antes de empezar» (viene de afuera).

**Aprende**

- Evento: el programa empieza cuando pasa algo. Bloque «al presionar tecla»; como extra, «al hacer clic en ▶».
- Secuencia: los bloques enganchados se hacen de arriba hacia abajo.
- Parámetro: el número cambia el resultado. Bloques «mover ( ) pasos» y «saltar con fuerza ( )».
- Acciones del robot: «coger / soltar objeto», «pegar» y «decir ( )».
- Probar, mirar qué falló y corregir.

**Practica otra vez**

- Nada anterior. Desde el Nivel 2 se repiten los bloques del Nivel 1 sin agregar nuevos.

**Actividades: 11**

- Obligatorias, 6: Nivel 1, Nivel 2, una ruta de 3 niveles y el Jefe Rey Slime.
- Opcionales, 5: la otra ruta (3), el Desafío «La torre del jardín» y la Revancha del Rey Slime.
- La Revancha pide doble salto: se abre después del Nivel 1 de Hielo (isla 3).

**Cómo saber que lo logró**

- Explica qué hace su robot al presionar una tecla y qué pasa si cambia el número.
- Arma un control nuevo sin mirar la pista.

**Dónde se traban**

- «Saltar» solo funciona si el robot pisa el suelo.
- El mismo bloque coge y suelta: si lo presionan dos veces, se les cae la llave o la caja.
- El muro del final del Nivel 2 no se pasa con la fuerza de salto que venían usando.
- Cooperativos: hay que programar también al segundo robot, en la pestaña «Jugador 2» y con otras teclas.

**OJO**

- El Desafío no tiene «saltar» y usa el bloque nuevo «subir». Lo explica el texto del mismo Desafío.

---

## Isla 2 · Cueva

**Necesita saber**

- Eventos con teclas, mover, saltar, coger y pegar (isla 1). El Nivel 1 los repasa.
- Cambiar un número para cambiar el resultado (isla 1).

**Aprende**

- Tiempo: «esperar ( ) segundos» detiene el programa un rato y luego sigue.
- Estado: algo queda encendido o apagado. Bloque «encender / apagar linterna».
- Temporizador: encender, esperar y apagar con una sola tecla.
- Cuidar un recurso: la batería se gasta con la linterna prendida y se recarga apagada.
- «Agacharse», mientras se mantiene la tecla.
- Correr: no es un bloque nuevo, es «mover» con un número más grande.
- Solo en la ruta Cooperativa: mensajes, con «enviar mensaje ( )» y «al recibir ( )».

**Practica otra vez**

- Todos los controles de la Pradera y los programas de varios bloques en orden.

**Actividades: 11**

- Obligatorias, 6: Nivel 1, Nivel 2, una ruta de 3 niveles y el Jefe Murciélago Gigante.
- Opcionales, 5: la otra ruta (3), el Desafío «El lago escondido» y la Revancha del Murciélago.
- La Revancha pide escudo automático: se abre después del Jefe de la Fábrica (isla 4).

**Cómo saber que lo logró**

- Su linterna se apaga sola y puede decir qué bloque hace que eso pase.
- Responde: «Si la linterna ya está prendida y presionas la tecla, ¿qué pasa?».

**Dónde se traban**

- Tocan la linterna dos veces y se les apaga sobre el puente de cristal.
- Dejan la linterna prendida y se quedan sin batería.
- Sueltan la tecla de agacharse muy pronto dentro del túnel.
- Con la roca gigante, caminar no alcanza.

**OJO**

- El mapa dice «Bucles y tiempos», pero aquí no se enseñan bucles: empiezan en Hielo (isla 3).
- Los mensajes solo aparecen en «Control remoto», el tercer Cooperativo. Quien va por la ruta Solo no los ve, y vuelven a hacer falta en el tercer Cooperativo de la isla 8.
- En ese nivel los mensajes se explican solo en el texto: no hay una parada 🧩 para probarlos antes.

---

## Isla 3 · Hielo

**Necesita saber**

- Los controles básicos (isla 1). El Nivel 1 los repasa.
- Agacharse y linterna (isla 2). El Nivel 1 los repasa.
- Que un programa sigue con el bloque de abajo cuando termina el de arriba (islas 1 y 2).

**Aprende**

- Repetir un número de veces: «repetir ( ) veces». Lo usa para un impulso largo.
- Repetir sin fin: «por siempre».
- Diferencia entre un bucle que termina y uno que no.
- Un programa que ya está corriendo sigue aunque las teclas no respondan (la tormenta de nieve).
- «Doble salto con fuerza ( )», en el aire.
- Solo en la ruta Cooperativa: «lanzar objeto con fuerza ( )».

**Practica otra vez**

- Parámetros, agacharse, correr y linterna.

**Actividades: 11**

- Obligatorias, 6: Nivel 1, Nivel 2, una ruta de 3 niveles y el Jefe Yeti.
- Opcionales, 5: la otra ruta (3), el Desafío «El glaciar» y la Revancha del Yeti.
- La Revancha pide trepar: se abre después del Nivel 1 del Desierto (isla 6).

**Cómo saber que lo logró**

- Explica cuándo usar «repetir» y cuándo «por siempre».
- Cruza la tormenta sin tocar el teclado, porque arrancó su bucle antes de entrar.

**Dónde se traban**

- Entran a la tormenta sin haber arrancado el bucle: adentro ninguna tecla arranca nada.
- El hielo resbala: hay que soltar la tecla antes.
- El doble salto pide soltar y volver a presionar la tecla en el aire.

**OJO**

- El mapa dice «El bucle del juego», pero ese tema (revisar las teclas dentro de un «por siempre») se enseña en la Fábrica (isla 4).

---

## Isla 4 · Fábrica volcán

**Necesita saber**

- «Por siempre» y «repetir» (isla 3). El Nivel 1 los repasa.
- Doble salto (isla 3), agacharse y linterna (isla 2).
- «Al hacer clic en ▶» (se presenta en la isla 1 y se vuelve a ver en la 2).

**Aprende**

- Decidir: «si… entonces» y «si… entonces / si no».
- Sensor: una pregunta que se responde sí o no. «¿tocando el suelo?», «¿tecla ( ) presionada?» y «¿llevo un objeto?».
- Una misma tecla que hace cosas distintas según la situación.
- El bucle del juego: «por siempre» con varios «si» adentro.
- Programa automático: el robot se protege solo. Lo pide el Jefe.
- «Escudo» y «planear».
- En la ruta Cooperativa: «¿peligro delante?», «¿hueco delante?», «¿muro delante?» y «poner bloque».
- En la ruta Solo: «¿estoy en un ascensor?», «¿llevo caja roja?», «subir ( )» y «bajar ( )».

**Practica otra vez**

- Bucles, temporizar el paso y todos los movimientos de las islas anteriores.

**Actividades: 11**

- Obligatorias, 6: Nivel 1, Nivel 2, una ruta de 3 niveles y el Jefe Mecha X.
- Opcionales, 5: la otra ruta (3), el Desafío «El río de lava» y la Revancha de Mecha X.
- La Revancha pide orbes de energía: se abre después del Nivel 1 de Ciudad Neón (isla 7).

**Cómo saber que lo logró**

- Lee su «si… si no» en voz alta y dice qué hará el robot en cada caso.
- Su escudo se prende solo en el Jefe, sin que presione una tecla.

**Dónde se traban**

- Después de la última parada 🧩 del Nivel 1, los programas «al presionar tecla» se apagan: solo sirve el bucle del juego.
- Con el escudo puesto avanzan muy lento y, en el Jefe, no pueden pegar.
- El escudo no protege de la lava ni de las caídas.
- El Nivel 1 carga mucho: repasa dos islas y además enseña el «si», el escudo, planear y el bucle del juego.

**OJO**

- **El más importante:** el Jefe es obligatorio y necesita el sensor «¿peligro delante?». Ese sensor solo se presenta en el primer Cooperativo. Quien va por la ruta Solo llega al Jefe sin conocerlo; ahí solo lo ve en el monitor y en la pista. Muéstralo antes.
- El Desafío usa «¿estoy en un ascensor?», que solo se enseña en la ruta Solo.
- El Jefe se llama «Jefe final», pero todavía faltan cuatro islas.

---

## Isla 5 · Taller de NPC

Aquí el alumno programa a los enemigos y al mismo tiempo maneja a su robot con el teclado. NPC es un personaje que mueve la computadora.

**Necesita saber**

- «Por siempre» (isla 3).
- «Si… entonces» y la idea de sensor (isla 4).
- «Esperar» (isla 2) y escudo (isla 4), para el Nivel 7.
- Tener listos los controles de su robot (islas 1 a 4).
- Comparar números: mayor y menor (viene de afuera).

**Aprende**

- Programar a otro personaje: «avanzar ( ) pasos hacia donde miro» y «dar la vuelta».
- Sensores «¿muro delante?» y «¿borde delante?».
- Juntar preguntas: «( ) o ( )», «( ) y ( )», y darle la vuelta a una con «no ( )».
- Comparar: «( ) < ( )» y «( ) > ( )», con «distancia al robot».
- Comportamientos: patrullar, ser cobarde, perseguir, vigilar y disparar.
- Efectos: «al golpear a un enemigo», «tocar sonido», «efecto» y «sacudir pantalla».
- Diseñar un nivel propio, ganarlo y compartirlo con un código.

**Practica otra vez**

- «Por siempre» con «si» adentro, en casi todos los niveles.

**Actividades: 10**

- Obligatorias, 9: Niveles 1 al 7, Jefe Robot de pruebas y «Tu propio nivel».
- Opcional, 1: la Revancha del Robot de pruebas. Pide orbes y variables: se abre después del Nivel 1 de Ciudad Neón (isla 7).
- Esta isla no tiene rutas ni Desafío.

**Cómo saber que lo logró**

- Explica con sus palabras la diferencia entre «y» y «o» usando a su enemigo.
- Predice qué hará el enemigo en la orilla antes de darle ▶.

**Dónde se traban**

- El programa del enemigo va en la pestaña «👾 Enemigos», no en la de su robot.
- Con una sola condición, el guardia del Nivel 6 se cae de la torre.
- Desde el Nivel 3 hay que poner una pregunta adentro de otra.
- En el Nivel 7, sin «esperar» la torre dispara sin parar.

**OJO**

- «Tu propio nivel» parece un extra, pero es **obligatorio**: el Desierto no se abre hasta que el alumno gane el nivel que creó. Resérvale tiempo.

---

## Isla 6 · Desierto

**Necesita saber**

- «Por siempre» y «repetir» (isla 3).
- «Si… si no» y sensores (isla 4).
- «No ( )» (isla 5): hace falta desde el Nivel 1.
- Doble salto (isla 3).
- «( ) y ( )» (isla 5), para el segundo nivel Solo.

**Aprende**

- «Repetir hasta que ( )»: repetir hasta que algo pase, sin saber cuántas veces.
- Sensor «¿toco pared?», mirando primero el monitor en la pantalla.
- Trepar con «subir ( ) pasos»; también aparece «bajar ( ) pasos».
- Elegir entre repetir un número de veces, por siempre o hasta que.
- Solo en la ruta Solo: «¿piso arena suelta?» y «¿hay viento?».

**Practica otra vez**

- «Si… si no» en la tecla de saltar y programas automáticos con «al hacer clic en ▶».

**Actividades: 11**

- Obligatorias, 6: Nivel 1, Nivel 2, una ruta de 3 niveles y el Jefe Escarabajo Gigante.
- Opcionales, 5: la otra ruta (3), el Desafío «El explorador solo» y la Revancha del Escarabajo.
- La Revancha pide el portal: se abre después del Nivel 1 del Reino del Cielo (isla 8).

**Cómo saber que lo logró**

- Explica por qué su programa sirve para paredes de distinta altura.
- Dice cuándo termina su bucle.

**Dónde se traban**

- En esta isla la tecla ↑ corre su programa una vez por toque, aunque la mantengan.
- «Repetir hasta que» para cuando la pregunta es verdadera; no repite mientras es verdadera.
- El robot tiene que estar pegado a la pared para trepar.
- En el Jefe no hay tecla ↑: trepar tiene que ser automático.

**OJO**

- «Subir» ya pudo salir en la ruta Solo de la Fábrica para mover un ascensor. Aquí el mismo bloque trepa paredes. Conviene aclararlo.
- «¿hay viento?» no se presenta como bloque nuevo: solo lo nombra el texto del tercer nivel Solo.

---

## Isla 7 · Ciudad Neón

**Necesita saber**

- «Si… entonces» (isla 4) y comparar con «>» (isla 5). El Nivel 1 vuelve a mostrar «>».
- «Por siempre» y «al hacer clic en ▶» para programas automáticos (islas 3 y 4).
- «( ) y ( )» (isla 5), para el tercer Cooperativo, el primer Solo y el Desafío.
- «Decir ( )» (isla 1).
- Trepar con «subir» y «¿toco pared?» (isla 6). El Nivel 1 los repasa.
- Sumar, restar y multiplicar (viene de afuera).

**Aprende**

- Variable: una caja con nombre que guarda un número. «Crear variable», «fijar ( ) a ( )» y «cambiar ( ) en ( )».
- Contar algo mientras pasa y usar ese número después.
- Variables que maneja el juego: «mi energía» y «gemas recogidas».
- Operaciones: «( ) + ( )», «( ) − ( )» y «( ) × ( )», con números que cambian.
- «Lanzar orbe de energía» cuidando la energía.
- En las rutas: «código encontrado» y «¿diana o slime delante?».
- Solo en la ruta Solo: «ascensor: ir al piso ( )» y «¿estoy en el ascensor?».

**Practica otra vez**

- «Si» con una comparación, en casi todos los niveles, y los programas automáticos.

**Actividades: 11**

- Obligatorias, 6: Nivel 1, Nivel 2, una ruta de 3 niveles y el Jefe Máquina Arcade.
- Opcionales, 5: la otra ruta (3), el Desafío «Robot centinela» y la Revancha de la Máquina Arcade.
- La Revancha pide portal y bloques propios: se abre después del Nivel 1 del Reino del Cielo (isla 8).

**Cómo saber que lo logró**

- Su robot dice el número correcto frente a la puerta sin que el alumno lo cuente de memoria.
- Responde: «Si lanzas un orbe más, ¿qué valor tendrá tu variable?».

**Dónde se traban**

- La respuesta de la puerta depende de lo que hizo cada uno: un número escrito a mano no sirve siempre.
- Si disparan sin energía, el robot queda mareado.
- Solo hay que contar los orbes que de verdad salieron.
- En el Jefe hay que calcular solo y callarse con la pantalla apagada.

**OJO**

- El Jefe es obligatorio y usa cuatro bloques por primera vez: «juego de la pantalla», «número A», «número B» y «( ) = ( )». Los tres primeros se explican en su texto, pero **la comparación «=» no se enseña en ningún nivel anterior** (antes solo salen «<» y «>»).
- «Fijar ( ) a ( )» se presenta en el Nivel 1, pero solo hace falta en el tercer nivel Solo. Quien va por la ruta Cooperativa casi no lo practica.

---

## Isla 8 · Reino del Cielo

**Necesita saber**

- «Si… si no» (isla 4).
- La idea de guardar algo para usarlo después (isla 7).
- «Lanzar orbe» con «mi energía» y «>» (isla 7). El Nivel 1 los repasa.
- «Código encontrado» (isla 7, en las dos rutas).
- Trepar (isla 6) y doble salto (isla 3). El Nivel 1 los repasa.
- «Por siempre» para programas automáticos (isla 3).
- «Repetir hasta que» (isla 6) y «¿llevo un objeto?» (isla 4), para el Desafío.

**Aprende**

- Recordar un lugar: «poner portal aquí», «viajar al portal» y «¿hay portal?».
- Bloque propio (función): «definir ( )» guarda varios bloques bajo un nombre.
- Usar ese bloque en otra parte sin volver a escribirlo.
- Bloque propio con valor: «definir ( ) con valor» y «valor».
- Ordenar un programa largo en partes con nombre («control pequeño»: cada evento lleva un solo bloque).
- En el Jefe, «¿la nube descansa?»; en el tercer nivel Solo, «¿piso una nube?».

**Practica otra vez**

- Casi todo lo anterior: decidir, repetir, sensores, energía y programas automáticos.

**Actividades: 11**

- Obligatorias, 6: Nivel 1, Nivel 2, una ruta de 3 niveles y el Jefe Nube Tormenta.
- Opcionales, 5: la otra ruta (3), el Desafío «Ida y vuelta» y la Revancha de la Nube Tormenta.
- La Revancha se abre al ganarle a la Nube Tormenta.

**Cómo saber que lo logró**

- Sus bloques propios tienen nombres que dicen lo que hacen.
- Cambia el valor de su bloque y predice el resultado.

**Dónde se traban**

- Definir el bloque propio no basta: también hay que usarlo en la tecla.
- El portal se usa una vez: al viajar desaparece y hay que poner otro.
- El portal se pone antes de bajar al pozo; desde abajo ya no se puede salir saltando.
- Las nubes se esfuman al pisarlas.
- En el Jefe hay un momento en que las teclas no arrancan nada: hace falta un programa que ya esté corriendo.

**OJO**

- El tercer Cooperativo, «El portero automático», usa mensajes. Solo los conoce quien hizo la ruta Cooperativa de la Cueva (isla 2).
- La Revancha vuelve a pedir «¿peligro delante?», que solo se presenta en la ruta Cooperativa de la Fábrica (isla 4).

---

## Los OJO que conviene ver antes de clase

| Dónde | Qué pasa | ¿Obligatorio? |
|---|---|---|
| Jefe de Fábrica volcán (isla 4) | Necesita «¿peligro delante?»; la ruta Solo no lo enseña | Sí |
| Jefe de Ciudad Neón (isla 7) | Usa «=» por primera vez, sin explicarlo antes | Sí |
| Taller de NPC (isla 5) | «Tu propio nivel» hay que ganarlo para abrir el Desierto | Sí |
| Cooperativo 3 de Reino del Cielo (isla 8) | Usa mensajes, que solo se ven en el Cooperativo 3 de la Cueva | Solo en esa ruta |
| Desafío de Fábrica volcán (isla 4) | Usa «¿estoy en un ascensor?», que solo se ve en la ruta Solo | No |
| Solo 3 de Desierto (isla 6) | Usa «¿hay viento?», que solo nombra el texto | Solo en esa ruta |
| Mapa, islas 2 y 3 | La descripción habla de bucles antes de que se enseñen, o de un tema de la isla 4 | — |

**Apoyo dentro del juego:** el botón «📘 Aprende» tiene una lección por isla, con el mismo tema, un simulador, un test y ejercicios. Sirve para preparar cada isla antes de entrar.

## Tabla final

| Isla | Necesita | Aprende | Actividades |
|---|---|---|---|
| 1 · Pradera | Usar mouse y teclado, leer instrucciones (viene de afuera) | Eventos, secuencia, parámetros | 11: 6 obligatorias, 5 opcionales |
| 2 · Cueva | Eventos y parámetros (isla 1) | Esperar, encendido/apagado, temporizador; mensajes en la ruta Cooperativa | 11: 6 obligatorias, 5 opcionales |
| 3 · Hielo | Controles (isla 1), agacharse y linterna (isla 2) | Repetir con número, por siempre | 11: 6 obligatorias, 5 opcionales |
| 4 · Fábrica volcán | Por siempre y repetir (isla 3) | Si, si no, sensores, bucle del juego | 11: 6 obligatorias, 5 opcionales |
| 5 · Taller de NPC | Por siempre (isla 3), si y sensores (isla 4) | Programar a otros; y, o, no, <, >; diseñar un nivel | 10: 9 obligatorias, 1 opcional |
| 6 · Desierto | Si no y sensores (isla 4), «no» (isla 5) | Repetir hasta que, trepar con sensor | 11: 6 obligatorias, 5 opcionales |
| 7 · Ciudad Neón | Si (isla 4), comparar (isla 5), trepar (isla 6), sumar, restar y multiplicar (viene de afuera) | Variables y operaciones | 11: 6 obligatorias, 5 opcionales |
| 8 · Reino del Cielo | Si no (isla 4), trepar (isla 6), orbes, energía y código (isla 7) | Portal propio, bloques propios, bloques con valor | 11: 6 obligatorias, 5 opcionales |
| **Total** | | | **87: 51 obligatorias, 36 opcionales** |
