# Kipu y Sisa por el Ecuador · plan (23 de diciembre de 2026)

Juego 3D para aprender a programar con bloques, **siempre entre dos**. **Kipu** (rojo) y **Sisa** (azul), una pareja de los Andes, recorren el Ecuador de norte a sur, del páramo a Galápagos. Cada provincia enseña **un concepto**.

Parte de «Kipu sobre las nubes».

**Decidido por el profesor (23 de diciembre):** es para **10.º**; hay **dos mundos**, uno que se juega con teclado como Robo Misiones y otro automático; los dos estudiantes trabajan en **una misma PC**.

**Avance:** están hechos los **64 niveles**: 55 de la ruta y 9 desafíos, en las 11 provincias, cada una con su Aprende. Falta probarlos con estudiantes y en una PC del laboratorio. Faltan también «Crea tu provincia», las cuentas y las notas. La pantalla principal es el **mapa del Ecuador en 3D**: 24 provincias que flotan entre las nubes, con agua y playa junto a la costa, cada una con sus animales; Kipu y Sisa viajan por la ruta y los niveles se abren tocando la provincia.

---

## 1. Qué tenemos hoy

**Se queda:** el dibujo 3D, el editor de bloques, el monitor serie, la vista de código Arduino y el editor de niveles. Todo cabe en un solo archivo y funciona sin internet.

**Se cambia:**

| Problema | Cómo se nota | Solución |
|---|---|---|
| **Ningún nivel obliga a usar su concepto** | Un programa buscó soluciones: los 16 niveles se ganan **sin repetir, sin sensores y sin funciones**. «Ojos ultrasónicos» sale con 19 bloques sueltos | Las cinco reglas del punto 3 |
| El salto de dificultad es brusco | El mundo 4 junta luz, variables y funciones en 4 niveles | Un concepto por provincia |
| Es para uno | Un solo personaje y un solo programa | Dos personajes y dos programas a la vez |
| La altura casi no se usa | Solo hay escalones. Cada casilla tiene una sola altura, así que no se puede pasar **por debajo** de un puente | Casillas con varios pisos y objetos que se mueven |

---

## 2. Cómo se juega entre dos

- **Cada estudiante programa un personaje.** Hay dos pestañas: 🔴 Kipu y 🔵 Sisa. Al pulsar ▶, los dos programas corren **juntos**.
- **En el mundo automático, el tiempo va por turnos.** En cada turno, cada uno hace una acción. Así todo es exacto: el mismo programa da siempre el mismo resultado en cualquier PC.
- **Línea de tiempo.** Debajo del mundo se ven los dos programas turno a turno, uno sobre otro, como dos pistas de música. Ahí se ve quién llegó antes y quién tuvo que esperar.
- **Se gana solo si llegan los dos.** No hay camino para uno solo.
- **Los dos aprenden lo mismo.** Todos los personajes hacen lo mismo; lo que cambia es el puesto. En la misión siguiente se cambian los papeles.

### Los dos mundos

| | 🎮 Con mando | ⚙️ Automático |
|---|---|---|
| Provincias | Carchi, Esmeraldas, Pichincha, Chimborazo y Tungurahua | Sucumbíos, Pastaza, Morona Santiago, El Oro, Manabí y Galápagos |
| Cómo se juega | Cada uno programa sus teclas y maneja su personaje en tiempo real | Se pulsa ▶ y los personajes trabajan solos |
| Qué se programa | «al presionar D → mover derecha 5» | «al empezar → avanzar 3» |
| Qué exige | Programar bien la habilidad y coordinarse | Pensar todo antes y avisarse con mensajes |
| Teclas | Kipu: W A S D, espacio, E, Q. Sisa: flechas, Enter, P, L | Ninguna |

La enseñanza sigue una sola línea: primero programan lo que controlan y después programan personajes que deciden solos.

### Estrellas

| Estrella | Se gana con |
|---|---|
| ⭐ | Llegan los dos |
| ⭐ | Recogen todas las piezas |
| ⭐ | **Estrella de programador:** usan el concepto de la provincia sin pasarse de bloques |

---

### Personajes

Los principales son niños ecuatorianos: **Kipu** (páramos de Carchi) y **Sisa** (Otavalo). En «🎨 Mis personajes» también están Rumi (saraguro), Nantu (shuar), Malena (Esmeraldas), Juancho (montuvio), Coral (guardaparques de Galápagos) y el Aya Uma. Los dos robots, K-1 y K-2, son extras. Todos hacen lo mismo; los textos usan el nombre elegido.

### Pantallas

El recorrido es el mismo de Code Island: **inicio → mapa → provincia → nivel**. ← y → mueven, Enter entra y Esc regresa. Los botones están en los mismos lugares.

**Aprende** tiene la lista de lecciones a la izquierda y cuatro pestañas: 📖 Entiende (una idea por pantalla, con dibujos «en la vida» y «en el juego»), 🕹️ Pruébalo, 📝 Test y 🎮 Al juego.

---

## 3. Cinco reglas para que el concepto sea necesario

1. **Tres versiones de cada nivel.** El mismo programa debe ganar en las tres. En Esmeraldas cambian los tiempos (una llama tarda más o menos en dejar el paso), y por eso hacen falta mensajes. Desde Chimborazo cambia también el terreno, y por eso hacen falta sensores.
2. **Mochila con límite.** En repetir y en funciones solo caben cierto número de bloques. Copiar y pegar no alcanza.
3. **Límite de turnos** (mundo automático). Esperar «por si acaso» hace perder. Hay que avisarse con mensajes.
4. **Nadie sobra.** Ningún nivel se gana si uno de los dos se queda quieto.
5. **La computadora lo comprueba.** Una prueba automática revisa cada nivel: con la solución gana; sin el concepto, no; con un solo personaje, tampoco.

---

## 4. Mecánicas que permite el 3D

| Mecánica | Cómo funciona | Por qué hacen falta dos |
|---|---|---|
| **Hombros** | Uno sirve de escalón | El otro sube a un muro que solo no alcanza |
| **Puente pisado** | El puente existe mientras alguien pisa la placa | Uno sostiene y el otro cruza; después se turnan |
| **Balsa** | Uno jala la cuerda desde la orilla | El otro viaja encima |
| **Piedra pesada** | Se mueve solo si empujan los dos en el mismo turno | Hay que coincidir |
| **Teleférico de manivela** | Cada vuelta sube la cabina un piso | Uno gira y el otro sube |
| **Cordada** | Van atados y no pueden separarse más de 3 casillas | Si uno corre, jala al otro |
| **Tarabita** | Cruza el cañón cuando se cumplen dos condiciones | Cada uno cuida una |
| **Canoa de dos remos** | Si reman los dos, avanza; si rema uno, gira | Cada uno lleva un lado |
| **Tren y agujas** | Uno conduce y el otro cambia los rieles | Sin cambio, el tren no sube el zigzag |
| **Balanza** | Una plataforma baja y la otra sube, según el peso | Hay que contar y repartir la carga |
| **Grúa** | Uno la mueve sobre el piso y el otro sube y baja el gancho | Cada uno maneja una parte de las tres coordenadas |
| **Ojos del personaje** | Botón para ver lo que ve cada uno | Uno ve lo que al otro le tapa la montaña |

Cada provincia trae una o dos mecánicas nuevas y vuelve a usar las anteriores.

---

## 5. La ruta: 11 provincias de las cuatro regiones, un concepto en cada una

Reorganizada dos veces por pedido del profesor: el 24 de diciembre, para usar más la Costa y la Amazonía, y el 27, para repartir los niveles por todo el mapa y que no queden pegados. El orden de los conceptos no cambió.

| N.º | Provincia y lugar | Región | Concepto | Paisaje |
|---|---|---|---|---|
| 1 | **Carchi**, páramo de El Ángel | Sierra | **Eventos, secuencia y números** | Frailejones, lagunas y un volcán nevado |
| 2 | **Esmeraldas**, los manglares | Costa | **Esperar y mensajes** | Mangles con raíces en el agua, casas sobre palos, canoas |
| 3 | **Pichincha**, Quito y el teleférico | Sierra | **Repetir** | Cabinas que suben al Rucu |
| 4 | **Chimborazo**, el volcán más alto | Sierra | **Sensores, si y si no** | Nieve y volcán que echa humo |
| 5 | **Tungurahua**, Baños y las cascadas | Sierra | **y, o, no** | Volcán con lava y cascadas |
| 6 | **Sucumbíos**, río y selva | Amazonía | **Repetir hasta que** | Árboles gigantes que nacen debajo de las nubes |
| 7 | **Pastaza**, las copas de la selva | Amazonía | **Repetir dentro de repetir** | Se camina por pasarelas de tablas sobre las copas |
| 8 | **Morona Santiago**, la Cueva de los Tayos | Amazonía | **Variables y cuentas** | Piedra morada, cristales, tayos y el Sangay al fondo |
| 9 | **El Oro**, Puerto Bolívar | Costa | **Funciones** | Grúa, faro y mar con botes |
| 10 | **Manabí**, Montecristi y las ballenas | Costa | **Listas** | Playa, sombrillas y ballenas |
| 11 | **Galápagos** | Insular | **Proyecto final** | Islas de lava, cactus y tortugas |

### Las 24 provincias aparecen

- **11** son los mundos de la ruta: 4 de la Sierra, 3 de la Costa, 3 de la Amazonía y Galápagos.
- **9** tienen un desafío opcional: Napo, Imbabura, Santo Domingo, Los Ríos, Orellana, Zamora Chinchipe, Cañar, Azuay y Santa Elena.
- **4** se ven en el mapa sin niveles: Cotopaxi, Guayas, Bolívar y Loja. Quedan para **«Crea tu provincia»**.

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
| **1. Conocer** | El concepto solo, con ayuda | Lo nuevo, de cero |
| **2. Practicar** | Lo mismo sin ayuda y **con los papeles cambiados** | Lo nuevo, otra vez de cero |
| **3. Mezclar** | El concepto con una mecánica de una provincia anterior | Se guarda lo aprendido |
| **4. Pensar** | El concepto con dos mecánicas a la vez | Se guarda lo aprendido |
| **5. Gran reto** | El examen. En lugar de un jefe, vence al lugar: cruzar el estero, subir el volcán, bajar el río | Se guarda lo aprendido |
| **🪙 Desafío** | Opcional y difícil, en la provincia vecina | Casi todo de cero |

**Lo que ya saben viene listo.** Cada cosa nueva se programa de cero unas 2 o 3 veces y después aparece puesta, para no repetir por repetir (`src/js/06-listo.js`):

| Qué | Se programa de cero en | Después |
|---|---|---|
| Mover | Carchi 1 y 2 (en el 2, solo fondo y frente) | Siempre viene listo |
| Recoger | Carchi 2 y 3 | Siempre viene listo |
| Saltar | Carchi 2 y 4 | Siempre viene listo |
| Gradas con «repetir» | Pichincha 2 | Listas para Kipu en el 4 y para los dos en la cumbre del Chimborazo |
| «Si hay grieta… si no…» | Chimborazo 2, 3 y 5 | Viene listo desde Los Ríos; falta completar la pregunta |
| «grieta o lava» | Tungurahua 2 y 4 | Viene listo en el Pailón |
| Función «traer» | El Oro 2 y 5 | Lista en El Oro 3, Isabela y el proyecto final |
| Leer letreros en una lista | Manabí 1, 2, 3 y 5, por turnos entre los dos | Lista en Manabí 4 (Kipu) y en el proyecto final |

Mover, saltar y recoger vienen con la tecla y el número que cada uno eligió en el último nivel que ganó. Todo se puede cambiar. «Vaciar» borra lo nuevo y deja lo que ya saben. Con lo que viene listo no se completa ningún nivel, salvo el gran reto de Carchi, que es para jugar.

Son **55 niveles obligatorios y 9 desafíos**. Las pistas van por escalones: primero una pregunta, luego una idea y al final un ejemplo parecido. Nunca dan la respuesta.

---

### Las tres dificultades (hecho)

Cada uno de los 55 niveles obligatorios se juega en **Fácil**, **Difícil** y **Experto**. Las habilidades son las mismas; cambia cuánto hay que programar. Los 9 desafíos opcionales no tienen dificultades.

- **Fácil**: el nivel de siempre.
- **Difícil**: caminos más largos y con curvas, menos teclas, bloques contados y más turnos entre los dos.
- **Experto**: en el mundo con mando casi no se maneja, un toque de tecla corre toda la ruta. En el automático hay repetir dentro de repetir, funciones que usan funciones y mapas que cambian de tamaño.

Se elige en la ficha de la provincia o dentro del nivel. Todo está abierto. Cada dificultad guarda su programa y sus estrellas, y en el mapa un nivel cuenta como ganado en cualquiera. En Difícil y Experto solo vienen listas las teclas de mover, saltar y recoger, si el nivel las usa.

Los niveles están en `src/js/07-dificil-mando.js` y `src/js/08-dificil-auto.js`.

## 7. Las provincias, en detalle

### 1. Carchi · eventos, secuencia y números (hecha)

| Nivel | Qué pasa |
|---|---|
| 1. Dos personajes en el páramo | Cada uno programa sus cuatro teclas y llega a su base |
| 2. Escalones de la montaña | Con la fuerza de fábrica no se sube: hay que cambiar el número |
| 3. La reja del frailejón | Uno pisa la placa para que pase el otro, y luego se turnan |
| 4. Hombros | Uno se sube en la cabeza del otro para pasar el muro |
| 5. Gran reto: las lagunas de El Voladero | Uno va por arriba y el otro por abajo, y se abren el camino |
| Desafío (Sucumbíos): solo dos teclas | Hacen falta cuatro acciones y hay dos teclas: varias acciones van en una misma tecla |

Los desafíos son opcionales: se abren desde la provincia vecina en el mapa, y «Seguir jugando» no los pide.

### 2. Esmeraldas · esperar y mensajes (hecha)

Como los estudiantes están sentados juntos, podrían avisarse de palabra y no programar el mensaje. Por eso **las casetas y las poleas obedecen solo a mensajes del compañero** (niveles 3, 4 y 5), y en el 2 Sisa no tiene teclas.

| Nivel | Qué pasa |
|---|---|
| 1. Espérame | Kipu solo tiene la tecla E: abrir → **esperar** → cerrar. Mientras el puente está puesto, la reja de Sisa sigue cerrada |
| 2. ¡Listo! | Se cambian los papeles. Sisa solo puede empezar con **«al recibir»** |
| 3. La balsa | Avanza mientras alguien jala en la polea. Hay que devolverla para el segundo |
| 4. Ida y vuelta | Sin «esperar»: un mensaje para abrir y otro para cerrar, primero para uno y después para el otro |
| 5. Gran reto: cruzar el estero | Hombros para llegar a la polea, balsa para uno y puente para el otro |
| Desafío (Esmeraldas): control remoto | Kipu maneja a los dos: Sisa se mueve solo con mensajes |

### 3. Pichincha · repetir (hecha)

Para que «repetir» sea obligatorio hay una **mochila**: solo caben 1 o 2 bloques de cada clase (el número sale en el bloque). Las vueltas de manivela se cuentan **por programa**: tocar la tecla muchas veces no sirve. En los niveles 2 y 4 y en el desafío, además, cada tecla funciona **una sola vez** («poca pila»); Reiniciar la recarga.

| Nivel | Qué pasa |
|---|---|
| 1. La manivela | Una pide 8 vueltas y la otra 12. Si el programa termina antes, la reja vuelve a cerrarse |
| 2. Las gradas de Quito | Dos bloques adentro de «repetir»: saltar y dar un paso. Cada uno abre la reja del otro |
| 3. El teleférico | Uno gira la rueda 10 veces y el otro viaja en la cabina; arriba se cambian los papeles |
| 4. ¿Adentro o afuera? | El mensaje va afuera de «repetir». Si va adentro, Sisa sale antes de que haya puente y se cae |
| 5. Gran reto: la cima del Rucu | Cabina, reja y otra vez cabina, con mensajes, y dos gradas altas al final |
| Desafío (Santo Domingo): el sendero del colibrí | Un solo toque para los dos. Hay que descubrir el patrón de cada sendero |

La «piedra pesada» del punto 5 no se usó: con la manivela y el teleférico alcanza. Queda para otra provincia.

### 4. Chimborazo · sensores, si y si no (hecha)

Cada nivel tiene **tres caminos seguidos** y el mismo programa debe pasar los tres. Las grietas están tapadas por la nieve: el estudiante no las ve, pero el sensor sí. Además hay una sola tecla, así que quien decide es el programa. Los personajes van **atados**: no pueden alejarse más de 3 casillas y, si uno cae, la cuerda lo devuelve a la última casilla firme.

| Nivel | Qué pasa |
|---|---|
| 1. Muros de hielo | «Si hay hielo → picar». Picar donde no hay hielo abre un hoyo, así que hay que preguntar |
| 2. La nieve engaña | «Si hay grieta → salto largo, si no → un paso» |
| 3. La cordada | La pregunta va dentro de «repetir». Kipu tiene grietas y Sisa, hielo |
| 4. El sendero cambia | El sendero dobla en otro lugar cada vez; el sensor decide hacia dónde. Empieza Sisa y le pone un puente a Kipu |
| 5. Gran reto: la cumbre | Un «si» dentro de otro, más tres gradas al final |
| Desafío (Los Ríos): la cosecha de cacao | Dos preguntas por paso: agua para avanzar y color para cosechar solo lo maduro |

El hielo que hace resbalar no se usó: el nivel ya tiene bastante con grietas, muros de hielo y cuerda.

### 5. Tungurahua · y, o, no (hecha)

| Nivel | Qué pasa |
|---|---|
| 1. Guaytambos de Ambato | Cosechar si está maduro **y no** tiene gusano, con un solo «si» |
| 2. La Mama Tungurahua | Saltar si hay grieta **o** lava, atados con la cuerda |
| 3. La tarabita | «Esperar hasta que» esté cargada **y** el viento sea menor que 30 |
| 4. El huerto del volcán | Una pregunta con «o» para caminar y otra con «y» para cosechar |
| 5. Gran reto: el Pailón del Diablo | Tarabita, viento, lava y grietas |
| Desafío (Pastaza): verde y sano | Al revés: **no** maduro **y no** con gusano; en el agua hay caimanes |

### 6 a 11. Mundo automático (hechas)

Casi todos los niveles cambian de versión y el mismo programa debe ganar en todas. En Pastaza y El Oro, además, cada personaje tiene un número máximo de bloques.

| Provincia | Niveles | Lo nuevo |
|---|---|---|
| **Sucumbíos** · repetir hasta que | Ahora van solos · ¡Listo! · Hasta la orilla · La curva del río · Reto: la selva sin mapa · Desafío (Zamora Chinchipe) | Los largos cambian: nadie los puede contar |
| **Pastaza** · repetir dentro de repetir | La pasarela entre las copas · Zigzag entre los árboles · Tramos sin medir · Un mirador a la vez · Reto: la copa del ceibo gigante · Desafío (Cañar) | «Poner pieza» y máximo de bloques |
| **Morona Santiago** · variables y cuentas | El número de la cueva · Un número por radio · Sumar los tayos · El pedido de guayusa · Reto: la balanza de la cueva · Desafío (Azuay) | Letreros, teclados con alarma y mensajes que llevan un número |
| **El Oro** · funciones | Las gradas del malecón · La grúa · Del camión al barco · Muelles · Reto: el puerto no para · Desafío (Santa Elena) | Funciones con «n», cargas y una plataforma donde uno deja y el otro toma |
| **Manabí** · listas | El tejido de Montecristi · Ruta de ballenas · Listas de cualquier largo · Ida y vuelta · Reto: el mapa del pescador | La lista guarda colores, distancias y hasta órdenes |
| **Galápagos** · proyecto final | San Cristóbal · Santa Cruz · Isabela · Fernandina · Final: todas a casa | Rescatar tortugas con todo lo aprendido |

La canoa, las lianas y las agujas del tren no se usaron: los niveles ya tenían suficiente con lo de arriba.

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
| **1. Base para dos** (primera versión hecha) | Dos programas a la vez, turnos, mensajes, línea de tiempo y casillas con varios pisos | Un nivel de prueba con los dos personajes |
| **2. Carchi y Esmeraldas** | 10 niveles, sus Aprende y sus desafíos | **Jugarlos con una pareja de estudiantes** antes de seguir |
| **3. Pichincha a Tungurahua** | Repetir, sensores y lógica; terrenos que cambian | 15 niveles más |
| **4. Sucumbíos a Morona Santiago** | Repetir hasta que, repetir doble y variables | 15 niveles más |
| **5. El Oro a Galápagos** | Funciones, listas y final | 15 niveles más y «Crea tu provincia» |
| **6. Para la clase** | Cuentas, notas, versión profe con soluciones y fichas | El juego completo |

La fase 2 es la importante: si algo no funciona con los estudiantes, se corrige ahí y no en 55 niveles.

**Riesgos:**
- **PC lentas.** Falta probar en una del laboratorio. El juego ya baja la calidad solo, pero habrá más objetos.
- **Pantalla pequeña.** Dos programas y el mundo 3D no caben juntos a 1366 × 768. Por eso se usan pestañas.
- **Cultura.** Los lugares, trajes y nombres en kichwa los revisa usted antes de publicar.

---

## 9. Archivos y pruebas

`src/js/01-niveles.js` (niveles con mando y los 3 primeros de Sucumbíos) · `05-niveles-auto.js` (de Sucumbíos a Galápagos) · `02-logica.js` (reglas de los dos mundos) · `03-mapa.js` (forma y datos de las provincias) · `10-motor3d.js` · `15-nubes.js` (nubes) · `20-modelos.js` · `25-animales.js` · `28-paisajes.js` (paisaje de cada región) · `22-personajes.js` (los diez personajes) · `35-mapa.js` (mapa en 3D) · `30-mundo.js` (dibujo) · `40-app.js` (bloques y nivel) · `45-navega.js` (inicio, mapa, provincia y elegir personajes) · `50-aprende.js` (los 11 Aprende).

    python build.py                      → dist/kipu-ecuador.html
    node tests/probar_niveles.js         cada nivel gana con los dos personajes y no gana sin uno o sin el concepto
    node tests/probar_dificil.js          lo mismo para las 110 versiones de difícil y experto, y que todo se pueda armar
    node tests/probar_pantalla.js DIR    juega en el navegador con clics y teclas; guarda capturas en DIR

**Detalle del mapa:** 2119 casillas, dos cordilleras con valle, 16 volcanes, 8 ríos, 8 carreteras con buses, 43 ciudades y unos 30 sitios conocidos. Todo se ubica por longitud y latitud en `03-mapa.js`, así que agregar algo es añadir una línea. Los ríos y carreteras están trazados a mano y son aproximados.

**Cielo:** todo flota sobre un mar de nubes. El agua es solo una franja junto a la playa y alrededor de Galápagos, y se pierde entre las nubes. Las provincias están un poco separadas para que se distingan.

**Forma del mapa:** sale de Natural Earth (dominio público), pasada a casillas de 0,1°. En esa fuente Napo y Tungurahua vienen con el nombre cambiado; está corregido y la prueba revisa que las 23 capitales continentales caigan en su provincia (o a una casilla). Galápagos está más cerca y a otra escala, como en los mapas escolares.
