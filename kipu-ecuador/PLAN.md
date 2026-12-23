# Kipu y Sisa por el Ecuador · plan (23 de diciembre de 2026)

Juego 3D para aprender a programar con bloques, **siempre entre dos**. Dos robots, **Kipu** (poncho rojo) y **Sisa** (poncho azul, nombre por confirmar), recorren el Ecuador de norte a sur, del páramo a Galápagos. Cada provincia enseña **un concepto**.

Parte de «Kipu sobre las nubes».

**Decidido por el profesor (23 de diciembre):** es para **10.º**; hay **dos mundos**, uno que se juega con teclado como Robo Misiones y otro automático; los dos estudiantes trabajan en **una misma PC**.

**Avance:** ya se puede jugar una primera versión con 7 niveles: 4 de Carchi con mando y 3 de Napo automáticos.

---

## 1. Qué tenemos hoy

**Se queda:** el dibujo 3D, el robot, el editor de bloques, el monitor serie, la vista de código Arduino y el editor de niveles. Todo cabe en un solo archivo y funciona sin internet.

**Se cambia:**

| Problema | Cómo se nota | Solución |
|---|---|---|
| **Ningún nivel obliga a usar su concepto** | Un programa buscó soluciones: los 16 niveles se ganan **sin repetir, sin sensores y sin funciones**. «Ojos ultrasónicos» sale con 19 bloques sueltos | Las cinco reglas del punto 3 |
| El salto de dificultad es brusco | El mundo 4 junta luz, variables y funciones en 4 niveles | Un concepto por provincia |
| Es para uno | Un solo robot y un solo programa | Dos robots y dos programas a la vez |
| La altura casi no se usa | Solo hay escalones. Cada casilla tiene una sola altura, así que no se puede pasar **por debajo** de un puente | Casillas con varios pisos y objetos que se mueven |

---

## 2. Cómo se juega entre dos

- **Cada estudiante programa un robot.** Hay dos pestañas: 🔴 Kipu y 🔵 Sisa. Al pulsar ▶, los dos programas corren **juntos**.
- **En el mundo automático, el tiempo va por turnos.** En cada turno, cada robot hace una acción. Así todo es exacto: el mismo programa da siempre el mismo resultado en cualquier PC.
- **Línea de tiempo.** Debajo del mundo se ven los dos programas turno a turno, uno sobre otro, como dos pistas de música. Ahí se ve quién llegó antes y quién tuvo que esperar.
- **Se gana solo si llegan los dos.** No hay camino para uno solo.
- **Los dos aprenden lo mismo.** Los robots son iguales; lo que cambia es el puesto. En la misión siguiente se cambian los papeles.

### Los dos mundos

| | 🎮 Con mando | ⚙️ Automático |
|---|---|---|
| Provincias | Carchi, Imbabura, Pichincha, Cotopaxi y Tungurahua | Napo, Chimborazo, Azuay, Guayas, Manabí y Galápagos |
| Cómo se juega | Cada uno programa sus teclas y maneja su robot en tiempo real | Se pulsa ▶ y los robots trabajan solos |
| Qué se programa | «al presionar D → mover derecha 5» | «al empezar → avanzar 3» |
| Qué exige | Programar bien la habilidad y coordinarse | Pensar todo antes y avisarse con mensajes |
| Teclas | Kipu: W A S D, espacio, E, Q. Sisa: flechas, Enter, P, L | Ninguna |

La enseñanza sigue una sola línea: primero programan lo que controlan y después programan robots que deciden solos.

### Estrellas

| Estrella | Se gana con |
|---|---|
| ⭐ | Llegan los dos |
| ⭐ | Recogen todas las piezas |
| ⭐ | **Estrella de programador:** usan el concepto de la provincia sin pasarse de bloques |

---

## 3. Cinco reglas para que el concepto sea necesario

1. **Tres versiones de cada nivel.** El mismo programa debe ganar en las tres. En Imbabura cambian los tiempos (una llama tarda más o menos en dejar el paso), y por eso hacen falta mensajes. Desde Cotopaxi cambia también el terreno, y por eso hacen falta sensores.
2. **Mochila con límite.** En repetir y en funciones solo caben cierto número de bloques. Copiar y pegar no alcanza.
3. **Límite de turnos** (mundo automático). Esperar «por si acaso» hace perder. Hay que avisarse con mensajes.
4. **Nadie sobra.** Ningún nivel se gana si uno de los robots se queda quieto.
5. **La computadora lo comprueba.** Una prueba automática revisa cada nivel: con la solución gana; sin el concepto, no; con un solo robot, tampoco.

---

## 4. Mecánicas que permite el 3D

| Mecánica | Cómo funciona | Por qué hacen falta dos |
|---|---|---|
| **Hombros** | Un robot sirve de escalón | El otro sube a un muro que solo no alcanza |
| **Puente pisado** | El puente existe mientras alguien pisa la placa | Uno sostiene y el otro cruza; después se turnan |
| **Balsa** | Uno jala la cuerda desde la orilla | El otro viaja encima |
| **Piedra pesada** | Se mueve solo si empujan los dos en el mismo turno | Hay que coincidir |
| **Teleférico de manivela** | Cada vuelta sube la cabina un piso | Uno gira y el otro sube |
| **Cordada** | Van atados y no pueden separarse más de 3 casillas | Si uno corre, jala al otro |
| **Tarabita** | Cruza el cañón cuando se cumplen dos condiciones | Cada robot cuida una |
| **Canoa de dos remos** | Si reman los dos, avanza; si rema uno, gira | Cada uno lleva un lado |
| **Tren y agujas** | Uno conduce y el otro cambia los rieles | Sin cambio, el tren no sube el zigzag |
| **Balanza** | Una plataforma baja y la otra sube, según el peso | Hay que contar y repartir la carga |
| **Grúa** | Uno la mueve sobre el piso y el otro sube y baja el gancho | Cada uno maneja una parte de las tres coordenadas |
| **Ojos del robot** | Botón para ver lo que ve cada robot | Uno ve lo que al otro le tapa la montaña |

Cada provincia trae una o dos mecánicas nuevas y vuelve a usar las anteriores.

---

## 5. La ruta: 11 provincias, un concepto en cada una

| N.º | Provincia y lugar | Concepto | Mecánica | Por qué el lugar pide el concepto |
|---|---|---|---|---|
| 1 | **Carchi**, páramo de El Ángel | **Secuencia y números** | Placas y hombros | Entre frailejones, cada paso cuenta: «avanzar 3» no es «avanzar 4» |
| 2 | **Imbabura**, lago San Pablo | **Esperar y mensajes** | Puente pisado y balsa | Uno espera en la orilla hasta que el otro avisa «¡listo!» |
| 3 | **Pichincha**, Quito y el teleférico | **Repetir** | Manivela y piedra pesada | Gradas y vueltas de manivela: lo mismo muchas veces |
| 4 | **Cotopaxi**, el volcán | **Sensores, si y si no** | Cordada, hielo y grietas | Las grietas cambian de lugar: hay que mirar antes de pisar |
| 5 | **Tungurahua**, Baños y las cascadas | **y, o, no** y comparaciones | Tarabita y compuertas | Sale solo si está cargada **y no** hay viento |
| 6 | **Napo**, río y selva | **Repetir hasta que** | Canoa y lianas | Nadie sabe cuánto mide el río: se rema **hasta** ver la orilla |
| 7 | **Chimborazo**, Nariz del Diablo | **Repetir dentro de repetir** | Tren y agujas | El zigzag repite tramos, y cada tramo repite pasos |
| 8 | **Azuay**, Cuenca y sus ríos | **Variables y operaciones** | Balanza y puertas que piden una cuenta | Contar la carga y mandarle el número al compañero |
| 9 | **Guayas**, puerto de Guayaquil | **Funciones con parámetros** | Grúa y contenedores | «llevar contenedor (x, z)» se escribe una vez y se usa diez |
| 10 | **Manabí**, Montecristi y Puerto López | **Listas** | Tejido y ruta de ballenas | Uno guarda el patrón del tejido en una lista y el otro lo repite |
| 11 | **Galápagos** | **Proyecto final** | Todas | Rescatar tortugas entre islas, con un plan propio de la pareja |

### Las 24 provincias aparecen

- **11** son los mundos de la ruta.
- **9** son los desafíos opcionales de los mundos 1 a 9, en una provincia vecina: Sucumbíos, Esmeraldas, Santo Domingo, Los Ríos, Pastaza, Orellana, Bolívar, Loja y Santa Elena.
- **4** quedan para **«Crea tu provincia»**: Cañar, El Oro, Morona Santiago y Zamora Chinchipe. Cada pareja diseña ahí su nivel y lo comparte con un código.

### Por qué en este orden

- **Los mensajes van segundos**, antes de repetir, porque sin avisarse no hay trabajo en equipo.
- **«Si» va antes de «y, o, no»**: primero una pregunta, después dos juntas.
- **«Repetir hasta que» va después de «si»**, porque necesita saber hacer preguntas.
- **Las funciones van después de las variables**, porque un parámetro es una variable que se le entrega a la función.

---

## 6. Cómo es cada provincia por dentro

Es la misma idea de Robo Misiones, pero todo en pareja. En el mundo con mando, los niveles usan placas, rejas y alturas; en el automático, además, cambian de versión. Primero va el **📘 Aprende**: el concepto con un ejemplo de la vida y un simulador pequeño.

| Nivel | Para qué sirve | Programa |
|---|---|---|
| **1. Conocer** | El concepto solo, con ayuda | Empieza vacío |
| **2. Practicar** | Lo mismo sin ayuda y **con los papeles cambiados** | Empieza vacío |
| **3. Mezclar** | El concepto con una mecánica de una provincia anterior | Se guarda lo aprendido |
| **4. Pensar** | El concepto con dos mecánicas a la vez | Se guarda lo aprendido |
| **5. Gran reto** | El examen. En lugar de un jefe, vence al lugar: cruzar el lago, subir el volcán, bajar el río | Se guarda lo aprendido |
| **🪙 Desafío** | Opcional y difícil, en la provincia vecina | Desde cero |

Son **55 niveles obligatorios y 9 desafíos**. Las pistas van por escalones: primero una pregunta, luego una idea y al final un ejemplo parecido. Nunca dan la respuesta.

---

## 7. Las dos primeras provincias, en detalle

### 1. Carchi · secuencia y números

Aquí los caminos **ya vienen medidos** para que los dos lleguen a tiempo. Todavía no hace falta esperar.

| Nivel | Qué pasa |
|---|---|
| 1. Dos robots en el páramo | Cada uno llega a su base. Se aprende avanzar (número) y girar |
| 2. La reja del frailejón | Sisa pisa una placa y abre el camino de Kipu |
| 3. Hombros | Kipu se pone junto al muro. Sisa sube sobre él y alcanza la pieza |
| 4. Uno por uno | Kipu abre para Sisa y después Sisa abre para Kipu |
| 5. Gran reto: la laguna de El Voladero | Placas, hombros y escalones en un mismo recorrido |

### 2. Imbabura · esperar y mensajes

También es con mando: aquí un robot le manda mensajes al otro. El programa de ejemplo de abajo es el mismo ejercicio en automático, que ya está en Napo («¡Listo!»).

| Nivel | Qué pasa |
|---|---|
| 1. Espérame | El puente está solo mientras Sisa pisa la placa. Una tecla abre, **espera** y vuelve |
| 2. ¡Listo! | Una llama le cierra el paso a Sisa, y cada vez tarda distinto en irse. Sisa espera sola detrás de ella, pero Kipu no puede saber cuánto. Ella **envía** «listo» y Kipu avanza **al recibirlo** |
| 3. La balsa | Uno jala cuando el otro avisa que ya subió |
| 4. Ida y vuelta | Dos puentes y dos mensajes: «cruza» y «ya crucé» |
| 5. Gran reto: cruzar el lago | Balsa, puentes y hombros en un mismo recorrido |

Así se ven los programas en el mundo automático:

```
🔵 Sisa                         🔴 Kipu
al empezar                      al recibir «listo»
  avanzar 5                       avanzar 4
  girar derecha                   enviar «ya crucé»
  avanzar 2      (pisa la placa)
  enviar «listo»
al recibir «ya crucé»
  avanzar 3
```

---

## 8. Cómo se construye

- Va en **`kipu-ecuador/`**, aparte de los otros juegos, y se entrega como **un solo HTML sin internet**.
- **Se queda el motor 3D de Kipu.** No hace falta Three.js: el archivo de hoy pesa 70 KB y ya tiene sombras, luces y niebla.
- Los paisajes y personajes se arman con piezas 3D por código. **No necesita dibujar nada** para empezar.

| Fase | Qué se hace | Qué puede revisar usted |
|---|---|---|
| **1. Base para dos** (primera versión hecha) | Dos programas a la vez, turnos, mensajes, línea de tiempo y casillas con varios pisos | Un nivel de prueba con los dos robots |
| **2. Carchi e Imbabura** | 10 niveles, sus Aprende y sus desafíos | **Jugarlos con una pareja de estudiantes** antes de seguir |
| **3. Pichincha a Tungurahua** | Repetir, sensores y lógica; terrenos que cambian | 15 niveles más |
| **4. Napo a Azuay** | Repetir hasta que, repetir doble y variables | 15 niveles más |
| **5. Guayas a Galápagos** | Funciones, listas y final | 15 niveles más y «Crea tu provincia» |
| **6. Para la clase** | Cuentas, notas, versión profe con soluciones y fichas | El juego completo |

La fase 2 es la importante: si algo no funciona con los estudiantes, se corrige ahí y no en 55 niveles.

**Riesgos:**
- **PC lentas.** Falta probar en una del laboratorio. El juego ya baja la calidad solo, pero habrá más objetos.
- **Pantalla pequeña.** Dos programas y el mundo 3D no caben juntos a 1366 × 768. Por eso se usan pestañas.
- **Cultura.** Los lugares, trajes y nombres en kichwa los revisa usted antes de publicar.

---

## 9. Archivos y pruebas

`src/js/01-niveles.js` (niveles) · `02-logica.js` (reglas de los dos mundos) · `10-motor3d.js` · `20-modelos.js` · `30-mundo.js` (dibujo) · `40-app.js` (pantalla y bloques).

    python build.py                      → dist/kipu-ecuador.html
    node tests/probar_niveles.js         cada nivel gana con los dos robots y no gana sin uno o sin el concepto
    node tests/probar_pantalla.js DIR    juega en el navegador con clics y teclas; guarda capturas en DIR
