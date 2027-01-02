# Taller de Robots 3D: qué necesita saber y qué aprende el alumno

Sacado del juego publicado al 2 de enero de 2027. Los nombres son los que salen en pantalla. **OJO** marca algo que el juego usa sin haberlo enseñado antes. Tiempo de clase de todas las partes: **por medir**.

El juego no marca nada como obligatorio. Aquí «obligatorio» quiere decir que sin eso no se abre lo siguiente o no se completa la nota.

## Antes de empezar

- **Computadora:** usar el ratón, arrastrar y soltar, escribir números, guardar y abrir un archivo (para compartir robots).
- **Matemática:** comparar con < y >, números negativos (marcha atrás), decimales con décimas (segundos), centímetros, grados de giro (90, 180).
- **Lectura:** leer una meta de dos o tres frases y una pista corta.
- **Programación:** haber armado programas con bloques en orden. **OJO:** la lección 1 dice «Ya programaste con bloques en Code Island». Si no lo hizo, hace falta una clase previa.
- **Electrónica:** para empezar, nada. **OJO:** la lección 8 dice «Ya prendiste un LED». Eso viene de afuera.

## Cómo está organizado

| Parte | Qué hay | ¿Se abre de una vez? |
|---|---|---|
| Aprende | 9 lecciones, cada una con Entiende, Pruébalo (simulador), 4 ejercicios, test de 5 preguntas y sus retos | Sí, todas |
| Retos | 15 retos en fila | No: cada uno abre el siguiente. «Primera carrera» se abre también al ganar «Sigue la línea» |
| Más robots | 16 niveles, 20 pruebas | Sí, todas |
| Robot libre | 9 prácticas, 5 laberintos, 6 problemas, laberintos al azar o dibujados y problemas del profesor | Sí, todo |
| Sumo, Laberinto, Seguir la línea, Torneo del curso | Competencias | Sí |

La nota de cada lección sale de 9 puntos: 4 ejercicios y 5 preguntas. En el test cuenta la primera respuesta. Los ejercicios se repiten las veces que haga falta.

---

# 1. Aprende

Cada ejercicio va de fácil a extremo. Para la clase sirven bien el fácil y el medio con todos; el difícil y el extremo son para quien avanza más rápido.

## Lección 1. Fuerza, tiempo y orden

- **Necesita saber:** poner bloques en orden (viene de afuera). Números negativos y décimas (viene de afuera).
- **Aprende:** PWM de 0 a 255, girar por diferencia entre ruedas, que una orden dura hasta la siguiente, repetir. Bloques: mover ruedas, esperar, repetir veces.
- **Practica otra vez:** el orden de las instrucciones.
- **Actividades:** 4 ejercicios (Frena a tiempo, Esquina a la derecha, Ida y vuelta, El cuadrado) y 5 preguntas, para la nota. Simulador, opcional. Reto: Gira y detente, obligatorio para abrir los demás.
- **Cómo saber que lo logró:** dice hacia qué lado dobla el robot con solo leer los dos números. Explica por qué el robot sigue andando si no lo detiene.
- **Dónde se traban:** el robot tarda en frenar y el tiempo de ida no sirve para la vuelta. En El cuadrado, un giro un poco pasado se suma en cada esquina.

## Lección 2. Ver y decidir

- **Necesita saber:** mover y esperar (lección 1).
- **Aprende:** cómo funciona el infrarrojo de abajo (negro: ALTA, blanco: BAJA), «si… si no», la diferencia entre «al empezar» y «por siempre», un «si» dentro de otro.
- **Practica otra vez:** girar por diferencia, marcha atrás en una rueda.
- **Actividades:** 4 ejercicios (Frena en lo negro, Sal de lo negro, Un solo ojo, Esquinas de 90 grados) y 5 preguntas, para la nota. Simulador, opcional. Retos: El robot ve y Sigue la línea.
- **Cómo saber que lo logró:** su robot frena en la franja aunque la franja cambie de lugar. Contesta: «si el izquierdo ve negro, ¿hacia dónde giras y por qué?».
- **Dónde se traban:** ponen la pregunta en «al empezar» y el robot mira una sola vez. Mientras espera, el robot no mira. En las esquinas cerradas no basta con frenar una rueda.

## Lección 3. Recordar y contar

- **Necesita saber:** «si» y «por siempre» (lección 2).
- **Aprende:** variables: poner, sumar, leer. Recordar algo que ya no se ve, contar una sola vez cada cosa, dar el valor inicial.
- **Practica otra vez:** leer el sensor de abajo, avanzar y retroceder.
- **Actividades:** 4 ejercicios (Velocidad con nombre, La segunda franja, Anchas y angostas, Tres de ida, dos de vuelta) y 5 preguntas, para la nota. Simulador, opcional. Reto: No la pierdas.
- **Cómo saber que lo logró:** muestra dónde puso la variable en su valor inicial y explica qué pasaría si la pone en «por siempre».
- **Dónde se traban:** suman en cada vuelta del programa y una franja cuenta muchas veces. «Anchas y angostas» pide dos variables a la vez.

## Lección 4. Ver paredes

- **Necesita saber:** infrarrojo y «si» dentro de «si» (lección 2).
- **Aprende:** el infrarrojo hacia afuera, el alcance, hacia dónde mira cada sensor, seguir una pared para salir de un laberinto.
- **Practica otra vez:** el orden de las preguntas, las curvas suaves.
- **Actividades:** 4 ejercicios (Frena a tiempo, Pegado a la pared, El pasillo, Dos laberintos, un programa) y 5 preguntas, para la nota. Simulador, opcional. Retos: Frena antes de chocar, Dobla en el pasillo, Sal del laberinto.
- **Cómo saber que lo logró:** el mismo programa sale de dos laberintos. Explica por qué no conviene memorizar los giros.
- **Dónde se traban:** aquí «ve pared» es BAJA, al revés de «ve negro». Si la curva es muy abierta, pierden la pared en la esquina.
- **OJO:** para abrir los retos de esta lección hay que ganar antes «El robot confundido», que es el reto de la lección 9.

## Lección 5. Medir y comparar

- **Necesita saber:** «si… si no» con varios casos (lección 2). Variables, solo para el ejercicio extremo (lección 3).
- **Aprende:** el ultrasónico (Trig y Echo), comparar con un límite, separar en zonas: lejos, cerca y muy cerca. Bloque: si distancia <.
- **Practica otra vez:** frenar a tiempo, retroceder.
- **Actividades:** 4 ejercicios (Antes de la pared, Rápido y suave, Mantén la distancia, Toca y regresa) y 5 preguntas, para la nota. Simulador, opcional. Retos: La pared invisible, Encuentra al rival.
- **Cómo saber que lo logró:** dice por qué el límite debe ser más grande que la distancia a la que quiere quedar. Ordena bien las zonas.
- **Dónde se traban:** preguntan primero por la zona grande y nunca llegan a la chica.
- **OJO:** «Encuentra al rival» está aquí, pero se abre después de «No te salgas», que es de la lección 7. Conviene dejarlo para entonces.

## Lección 6. Escoger el sensor

- **Necesita saber:** los tres sensores (lecciones 2, 4 y 5). Variables (lección 3).
- **Aprende:** elegir el sensor según la pregunta, en qué falla cada uno, usar una variable «modo» para saber en qué parte del reto va.
- **Practica otra vez:** seguir línea, seguir pared, medir distancia.
- **Actividades:** 4 ejercicios (El aviso está en el piso, Pared negra, Se dañó el de adelante, Primero paredes, luego línea) y 5 preguntas, para la nota. Simulador, opcional. Reto: Laberinto y línea.
- **Cómo saber que lo logró:** justifica cada sensor de su robot con una pregunta: «este me dice…».
- **Dónde se traban:** usan el infrarrojo con una pared negra, que no la ve. En el último ejercicio falta pasar de un modo al otro.

## Lección 7. Fuerza y prioridades

- **Necesita saber:** infrarrojo de abajo (lección 2), distancia (lección 5).
- **Aprende:** qué se revisa primero, fuerza y agarre, dónde conviene empujar, mejorar cambiando una sola cosa.
- **Practica otra vez:** «si» dentro de «si», retroceder y girar.
- **Actividades:** 4 ejercicios (El borde manda, Encuéntralo pronto, Fuera del tablero, Corto y rápido) y 5 preguntas, para la nota. Simulador, opcional. Retos: Primera carrera, No te salgas, Empújalo afuera, Tu primer combate.
- **Cómo saber que lo logró:** explica qué pregunta puso primero y por qué. Después de perder, cambia una sola cosa.
- **Dónde se traban:** en el sumo el tablero es negro y el borde es blanco, al revés de la línea. Giran muy rápido y se pasan del rival.

## Lección 8. Energía y órdenes

- **Necesita saber:** qué es un circuito cerrado. **OJO:** el juego lo da por visto.
- **Aprende:** batería con + y −, GND común, para qué sirve el controlador de motores, cables de fuerza y cables de orden, invertir un motor.
- **Practica otra vez:** casi nada: aquí no se programa, solo se conecta.
- **Actividades:** 4 ejercicios (Falta un camino, Una rueda dormida, Marcha atrás, Tablero vacío) y 5 preguntas, para la nota. Simulador, opcional. No tiene retos.
- **Cómo saber que lo logró:** sigue con el dedo el camino de la corriente, de ida y de vuelta. Explica por qué el motor no va directo al Arduino.
- **Dónde se traban:** en «Marcha atrás» la revisión automática está apagada. «Tablero vacío» pide 12 cables: conviene ir por partes.
- **Para tu clase:** no depende de las lecciones 3 a 7. Se puede adelantar si quieres empezar por la electrónica.

## Lección 9. Encontrar la falla

- **Necesita saber:** seguir la línea (lección 2), cables y pines (lección 8).
- **Aprende:** mirar antes de cambiar, probar una sola causa a la vez, saber si la falla es de cable o de programa.
- **Practica otra vez:** leer un programa ajeno, sensores en vivo.
- **Actividades:** 4 ejercicios (Se va para el otro lado, Bien conectado, mal pensado, Una de cada una, El robot del curso anterior) y 5 preguntas, para la nota. Simulador, opcional. Reto: El robot confundido.
- **Cómo saber que lo logró:** antes de tocar nada, describe qué hace el robot y qué debería hacer.
- **Dónde se traban:** cambian varias cosas a la vez. El último ejercicio tiene cuatro fallas.

---

# 2. Retos

Son 15 y van en fila. En los retos el alumno usa **su propio robot**: lo arma dentro de un presupuesto de 100 puntos, enchufa los sensores y lo programa. Cinco tienen una guía de tres pasos: Gira y detente, El robot ve, Frena antes de chocar, La pared invisible, Encuentra al rival. Los demás van sin guía.

| Zona | Retos, en orden | Lección que los prepara |
|---|---|---|
| Abajo | Gira y detente · El robot ve · Sigue la línea · No la pierdas · El robot confundido | 1 · 2 · 2 · 3 · 9 |
| Arriba | Frena antes de chocar · Dobla en el pasillo · Sal del laberinto · La pared invisible · Laberinto y línea | 4 · 4 · 4 · 5 · 6 |
| Competir | Primera carrera · No te salgas · Encuentra al rival · Empújalo afuera · Tu primer combate | 7 · 7 · 5 · 7 · 7 |

- **Necesita saber:** la lección de la tabla.
- **Aprende:** escoger piezas con un presupuesto, poner sensores, enchufarlos en un pin y usar ese mismo pin en el programa.
- **Practica otra vez:** todo lo de Aprende, ya sin el robot de clase.
- **Actividades:** 15, obligatorias para llegar a la siguiente. «Primera carrera» se puede adelantar.
- **Cómo saber que lo logró:** el pin del programa es el mismo donde enchufó el sensor. Explica por qué puso cada sensor donde lo puso.
- **Dónde se traban:** el pin del programa no es el del cable. Se pasan del presupuesto. No usan lo que pide el reto: por ejemplo, «No la pierdas» no se gana sin variable.
- **OJO:** los sensores se enchufan desde el segundo reto, pero los pines y cables se explican en la lección 8. La guía de tres pasos ayuda la primera vez.
- **OJO:** «El robot confundido» es el quinto reto y su lección es la última. Opciones: dar antes la lección 9, o hacer ese reto entre todos.

---

# 3. Más robots

Aquí no se arma: cada robot ya viene con sus partes y todo es programar. En cada prueba el «sorteo» cambia los lugares o los colores, así que no sirve memorizar. **OJO:** todos los niveles están abiertos desde el primer día; el orden lo pones tú.

## Nivel 1: con órdenes listas

- **Necesita saber:** orden y repetir (lección 1), «si» (lección 2), variables para Separa la basura (lección 3), comparar distancia (lección 5).
- **Aprende:** usar mecanismos con un bloque ya hecho: pinza, elevador, rodillo y balde, bomba de agua, caja de cambios. Sensores de color, llama e inclinación.
- **Practica otra vez:** repetir, decidir con sensores, contar.
- **Actividades:** 5, opcionales: Primera entrega, Separa la basura, La bodega, Apaga el fuego, Sube la cuesta.
- **Cómo saber que lo logró:** su programa funciona con otro número de sorteo.
- **Dónde se traban:** cuentan centímetros en vez de usar el sensor. Cierran la pinza sin revisar si hay algo. El tanque alcanza justo.
- **OJO:** el sensor de color, el de llama y el de inclinación no tienen lección. Se explican en la ficha de cada parte.

## Niveles 2 a 6: programas todo

- **Necesita saber:** seguir una línea con «si» (lección 2), variables y contar (lección 3), comparar números (lección 5).
- **Aprende:** mover cada aparato por separado: servos con ángulo, zumbador, luz de color con fotorresistencia, motor paso a paso, bomba con relé y pantalla LCD. Crear bloques propios.
- **Practica otra vez:** contar marcas, esperar a que un mecanismo llegue.
- **Actividades:** 5, opcionales: La ronda (2), Reparto a domicilio (3), Clasifica por color (4), El huerto (5), Cajas cambiadas (6).
- **Cómo saber que lo logró:** tiene bloques propios con nombres claros. Explica por qué hay que esperar después de mover un servo.
- **Dónde se traban:** salir de una marca sin contarla dos veces. Avanzar con la sonda enterrada. Leer la caja con un cubo en la pinza.
- **OJO:** «Mis bloques» (funciones), «repetir hasta que…» y las preguntas dobles con «y» / «o» aparecen aquí por primera vez y **no están en Aprende**. Conviene una clase corta antes de La ronda.
- **OJO:** los servos piden grados, y la luz que rebota y la humedad son números sin unidad conocida. Hay que mirarlos en vivo.

## Niveles 7 a 12: robots de concurso

- **Necesita saber:** bloques propios y «repetir hasta que…» (nivel 2). Multiplicar, dividir y restar con negativos (viene de afuera).
- **Aprende:** corregir en proporción al error con «hacer una cuenta», cámara inteligente, dirección con servo, giroscopio, equilibrio.
- **Practica otra vez:** variables, distancia, esquivar y volver a la línea.
- **Actividades:** 6, opcionales: Batalla de globos (7), Fútbol de robots (8), Seguidor de velocidad (9), Auto sin conductor (10), Rescate (11), Balancín (12).
- **Cómo saber que lo logró:** explica qué pasa si agranda el número por el que multiplica. Compara dos versiones de su programa con el mismo sorteo.
- **Dónde se traban:** con la pelota en la boca giran muy rápido y se escapa. En el Balancín no se puede usar «esperar»: mientras espera, se cae.
- **OJO:** la corrección proporcional no tiene lección; solo está en las pistas. El Seguidor de velocidad es el mejor lugar para explicarla. El Balancín junta cuatro correcciones y es de lo más difícil del juego.

## Niveles 13 a 16: robots inventados

- **Necesita saber:** bloques propios (nivel 2), servos (nivel 3), cuentas (nivel 7).
- **Aprende:** moverse sin llantas: caminar, colgarse, bucear y trepar. Coordinar varios servos o motores en orden. Llevar un motor a una posición.
- **Practica otra vez:** recordar un color, contar pasos, «repetir hasta que…».
- **Actividades:** 4, opcionales: Cada huevo a su nido (13), La torre de colores (14), Rescate en el arrecife (15), La cosecha (16).
- **Cómo saber que lo logró:** describe un paso completo del robot antes de programarlo.
- **Dónde se traban:** sueltan el huevo desde muy alto. El koala suelta manos y pies a la vez. El submarino no logra quedarse quieto.
- **OJO:** el submarino pide una cuenta con profundidad y velocidad de bajada juntas, que no se enseña en otra parte.

---

# 4. Robot libre

El alumno arma el robot con las partes que quiera (chasis, ruedas o patas, motores, mano y sensores) y después lo programa. Cada parte dice qué hace y qué tiene de malo.

## Practica por separado

- **Necesita saber:** lecciones 1 a 3 y 5. «Repetir hasta que…» y bloques propios (Más robots, nivel 2).
- **Aprende:** escoger partes según la tarea: peso, fuerza, velocidad y espacio para sensores. Sensores nuevos: ultrasónicos a los lados, cámara de formas, giroscopio y contador de vueltas.
- **Practica otra vez:** seguir línea, seguir pared, contar cruces, guardar un color.
- **Actividades:** 9, opcionales: Sigue la línea, Sal del laberinto, Carrera entre paredes, Obstáculos en el camino, Terreno difícil, Cajas pesadas, Ordena por color, Ordena por forma, A la repisa.
- **Cómo saber que lo logró:** dice qué parte quitaría y qué dejaría de funcionar.
- **Dónde se traban:** el robot pesa demasiado para sus motores. El programa usa un sensor que el robot no lleva; el juego lo avisa.
- **OJO:** se empieza con un chasis vacío y un programa vacío. Para la primera vez conviene Sigue la línea; en Terreno difícil casi todo es escoger partes.
- **OJO:** el giroscopio y el contador de vueltas solo se explican en su ficha.

## Laberintos

El robot empieza adentro. Cada casilla mide 30 cm.

- **Necesita saber:** seguir una pared (lección 4), medir distancia (lección 5), variables (lección 3).
- **Aprende:** una idea nueva en cada uno:
  - El caracol: girar cuando hay pared adelante.
  - Los callejones: seguir una pared y regresar de un callejón.
  - La bandera: comparar dos caminos cuando el tiempo es corto.
  - La isla: contar los giros cuando seguir la pared no alcanza.
  - La bandera escondida: contar casillas y cambiar de pared.
- **Practica otra vez:** bloques propios («girar», «avanzar una casilla»), comparar, contar.
- **Actividades:** 5 fijos, en ese orden, opcionales. Además, laberintos al azar (chico, mediano, grande; salir, bandera o islas) y los que dibujes.
- **Cómo saber que lo logró:** el mismo programa sale de otro laberinto al azar del mismo tipo. En La isla, explica por qué el robot daba vueltas.
- **Dónde se traban:** usan en La isla el programa de Los callejones y el robot no sale nunca. Se desvían poco a poco y rozan la pared.
- **OJO:** girar 90 grados exactos y avanzar una casilla pide giroscopio y contador de vueltas, que no tienen lección.
- **Para tu clase:** el código del laberinto al azar (como LAB-MS-17) o del que dibujas hace que a todos les salga el mismo. Al dibujar, la pantalla dice con qué idea se resuelve: no la proyectes.

## Problemas y «El problema de tu profesor»

- **Necesita saber:** haber hecho por separado cada tramo del problema.
- **Aprende:** juntar varios programas en uno, decidir un solo robot para todo, saber cuándo termina una parte y empieza la otra.
- **Practica otra vez:** traer lo ya programado como «mis bloques».
- **Actividades:** 6 problemas, opcionales: Fuera de la mina, La farmacia, Centro de reciclaje, Entrega en el páramo, Correo urgente, La gran misión. Además, los que armes con hasta 3 tramos y un código.
- **Cómo saber que lo logró:** muestra qué bloque resuelve cada tramo.
- **Dónde se traban:** las partes que necesita un tramo estorban en otro. Al juntar programas se puede llegar al tope de bloques.
- **OJO:** estos seis problemas no tienen pista. La gran misión tiene tres tramos: va al final.

---

# 5. Competencias

## Sumo

- **Necesita saber:** lección 7 y el reto No te salgas.
- **Aprende:** estrategia contra rivales distintos: Tortuga, Avispa, Cangrejo y Toro.
- **Practica otra vez:** prioridades, distancia, piezas y presupuesto.
- **Actividades:** combates libres, opcionales.
- **Cómo saber que lo logró:** explica cómo perdió y qué cambió. No hay azar: si el resultado cambia, fue por su cambio.
- **Dónde se traban:** mejoran las piezas cuando el problema es el programa.

## Torneo del curso

- **Necesita saber:** tener un robot que complete una pista o que pelee. Compartir su archivo.
- **Aprende:** comparar programas con las mismas reglas.
- **Practica otra vez:** todo lo anterior.
- **Actividades:** opcional. Entran hasta 24 robots, con carreras, sumo o las dos cosas. Tú abres los archivos de todos en una sola computadora.
- **Cómo saber que lo logró:** su robot entra sin avisos y el grupo explica su estrategia.
- **Dónde se traban:** el robot no cumple una regla (presupuesto, sensores o programa) y no entra. Conviene revisarlo un día antes.

---

# Tabla final

| Parte | Necesita | Aprende | Actividades |
|---|---|---|---|
| Lección 1 | Bloques en orden (de afuera) | Velocidad, giro, tiempo, repetir | 4 ejercicios, 5 preguntas, 1 reto |
| Lección 2 | Lección 1 | Infrarrojo abajo, «si», por siempre | 4, 5 y 2 retos |
| Lección 3 | Lección 2 | Variables, contar | 4, 5 y 1 reto |
| Lección 4 | Lección 2 | Infrarrojo arriba, seguir pared | 4, 5 y 3 retos |
| Lección 5 | Lección 2 (y 3 para el extremo) | Ultrasónico, límites, zonas | 4, 5 y 2 retos |
| Lección 6 | Lecciones 2 a 5 | Escoger sensor, modo | 4, 5 y 1 reto |
| Lección 7 | Lecciones 2 y 5 | Prioridades, fuerza y agarre | 4, 5 y 4 retos |
| Lección 8 | Circuito simple (de afuera) | Energía, controlador, cables | 4 y 5 |
| Lección 9 | Lecciones 2 y 8 | Encontrar fallas | 4, 5 y 1 reto |
| Retos | La lección de cada uno | Armar, enchufar y programar su robot | 15 en fila |
| Más robots, nivel 1 | Lecciones 1 a 3 y 5 | Mecanismos con órdenes listas | 5 |
| Más robots, 2 a 6 | Lecciones 2, 3 y 5; funciones **OJO** | Servos, motores, LCD, bloques propios | 5 |
| Más robots, 7 a 12 | Nivel 2; multiplicar y dividir | Corrección proporcional **OJO**, cámara, giroscopio | 6 |
| Más robots, 13 a 16 | Niveles 2, 3 y 7 | Moverse sin llantas | 4 |
| Robot libre: prácticas | Lecciones 1 a 3 y 5; nivel 2 | Escoger partes | 9 |
| Robot libre: laberintos | Lecciones 3 a 5 | Contar giros y casillas | 5 fijos, al azar y dibujados |
| Robot libre: problemas | Cada tramo por separado | Juntar programas | 6 y los tuyos |
| Sumo | Lección 7 | Estrategia | Libre |
| Torneo del curso | Un robot que funcione | Comparar programas | Libre |
