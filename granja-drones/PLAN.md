# Plan de Granja de drones

Estado: las 12 unidades y los 3 biomas están hechos. El profesor aprobó la **ruta nueva de 28 lecciones** (sección 7). Aquí no van soluciones: el repositorio es público.

## 1. Cómo es cada unidad

Cada unidad enseña **un solo concepto** y siempre tiene los mismos tres pasos:

| Paso | Qué hace el alumno | Cómo termina |
|---|---|---|
| **1. Aprende** | Ve 3 o 4 pantallas cortas: un ejemplo de la vida diaria, el dron haciéndolo paso a paso con el bloque resaltado, y un programa que él cambia para ver qué pasa | Una pregunta: «¿qué hará el dron?» |
| **2. Ejercicios** | **2 fáciles** (completar un programa y corregir uno que falla), **1 medio** (desde cero), **1 difícil** y **1 extremo** | Cada uno da monedas. Con los fáciles y el medio se pasa la unidad |
| **3. Mi granja** | Usa el bloque nuevo en su propia granja. Hay un **encargo** opcional que necesita ese concepto | Sube de nivel, se abre una zona o cosas en la tienda, y gasta sus monedas |

| Dificultad | ¿Obligatorio? | Qué pide | Monedas |
|---|---|---|---|
| Fácil | Sí | Solo el concepto nuevo, con ayuda | 10 |
| Medio | Sí | Solo el concepto nuevo, desde cero | 30 |
| Difícil ★ | No, opcional | Mezcla varios conceptos | 50 |
| Extremo ★★ | No, opcional | Mezcla más conceptos y con límites (bloques, carga) | 80 |

Reglas: el bloque nuevo aparece por primera vez en «Aprende»; en «Mi granja» solo están los bloques ya aprendidos; con sensores,
primero se ve el número y después se usa.

## 2. Qué se enseña y en qué orden

Los bloques se acumulan: en cada unidad están los nuevos y los anteriores que hagan falta.

### Etapa A. Dar órdenes

| # | Concepto | Bloques nuevos | Ejercicios (fácil · fácil · *medio*) | En la granja se abre |
|---|---|---|---|---|
| 1 | **Secuencia**: el orden importa | avanzar, sembrar, regar | falta un paso · está en desorden · *La primera siembra* | Más parcelas, zanahoria, maíz, gallinas y patos |
| 2 | **Repetir** | repetir N veces, recoger | poner el número · repite de menos · *La fila larga* | Tanque, ovejas y cerdos |
| 3 | **Un bucle dentro de otro** | siguiente fila, girar o mover | poner los dos números · un bloque quedó afuera · *El campo completo* | Molino, vacas y llamas |

### Etapa B. Sentir y decidir

| # | Concepto | Bloques nuevos | Sensor o pieza | Ejercicios | En la granja se abre |
|---|---|---|---|---|---|
| 4 | **Leer un sensor** y entender su número | medir, imprimir | Humedad del suelo (kit) | medir una · mide en mal lugar · *¿Quién tiene sed?* | Huerto de 24, invernadero, caballos y abejas |
| 5 | **Si**: hacerlo solo cuando toca | si… entonces | Humedad (kit), bomba (simulada) | poner el número límite · la comparación está al revés · *Riego automático* | Preguntar por la humedad, huerto de 28, sandía, carreta |
| 6 | **Si… si no**: dos caminos | si no, encender, apagar | Luz LDR y LED (kit) | llenar el «si no» · los caminos están cambiados · *Luces del granero* | Noche y día, luces, uva, cuy, focos |
| 7 | **Y, o, no** | y, o, no | Temperatura y humedad DHT11 (kit), ventilador (simulado) | escoger «y» u «o» · usa «o» donde va «y» · *El invernadero* | Clima y ventilador, piña, dron Cóndor |

### Etapa C. Programas más listos

| # | Concepto | Bloques nuevos | Sensor o pieza | Ejercicios | En la granja se abre |
|---|---|---|---|---|---|
| 8 | **Repetir hasta que** | repetir hasta que | Nivel de agua (kit), bomba (simulada) | poner la condición · nunca se detiene · *Llenar el tanque* | Nivel de agua del dron, cacao, dron Pelícano, bote |
| 9 | **Variables**: guardar y contar | poner variable, sumar a variable | Display de 7 segmentos (kit) | poner en cero · suma fuera del bucle · *Canastas para el mercado* | Mercado que compra canastas de 10, rosas, tortuga, puesto |
| 10 | **Funciones**: crear tu propio bloque | crear bloque, con un número | | llamar la función · falta usar el número · *Tres campos distintos* | «Mi bloque» en la granja, dron Fragata, osito de anteojos |

### Etapa D. Todo junto

| # | Concepto | Bloques nuevos | Sensor o pieza | Ejercicios | En la granja se abre |
|---|---|---|---|---|---|
| 11 | **Mensajes**: dos drones se coordinan | enviar mensaje, al recibir | Zumbador (kit) y otro Arduino | falta avisar · mensajes cruzados · *Equipo de drones* | Segundo dron en la granja |
| 12 | **Proyecto final** | cerrar y abrir techo | Varios, lluvia y servo (simulados) | la tarea que falta · dos errores · *La granja automática* | Granja completa y diploma |

El circuito viene **ya armado** en las unidades 4 a 7. Desde la 8 lo arman ellos en el protoboard del Banco de Arduino.

## 3. La granja grande (hecha)

La bandeja mide cerca del doble y cada zona tiene su espacio:

| Zona | Qué tiene |
|---|---|
| Casa | Granero, base del dron y mascota, junto al camino |
| Huerto | Parcelas separadas: empieza con 3 y llega a 24 en el nivel 5 |
| Animales | Un corral amplio por tipo, con 3 o más animales que caminan. Si aún no lo compra, se ve el terreno con un letrero |
| Alrededor | Laguna, tanque, molino e invernadero, que llegan al subir de nivel |

- **8 tipos de animales:** gallinas y patos (unidad 1), ovejas y cerdos (2), vacas y llamas (3), caballos y abejas (4).
- **Vista:** botones Todo, Huerto, Animales y Seguir al dron. El bloque «ir a» lleva al dron a la base o a los animales.
- **Para que no se ponga lenta:** solo se dibujan los cultivos que usa el programa. Falta medirla en una computadora del laboratorio.

## 4. Qué pasa con lo que ya está hecho

Las 4 misiones actuales no se pierden: son los ejercicios **medios** de las unidades 1 a 4. Se conservan la tienda, las monedas, los drones, las
mascotas y el avance guardado.

## 5. Orden de construcción

1. Granja grande, corrales amplios y animales que caminan. **Hecho.**
2. «Aprende» y las cuatro dificultades de las unidades 1 a 4. **Hecho.**
3. Etapa B: unidades 5, 6 y 7. **Hecho.**
4. Etapa C: unidades 8, 9 y 10. **Hecho.**
5. Etapa D: unidades 11 y 12. **Hecho.**
6. Expansión de biomas (parte 6). **Hecha.**

Al final de cada parte: pruebas en 0 fallos, capturas y revisión del profesor.

## 6. Expansión «Biomas» (aprobada y hecha: selva, sabana y pantano)

Idea del profesor: salir de la granja hacia otros biomas, con **muchos más animales, como un zoológico pero sin jaulas**, otros drones y robots,
**los mismos bloques** y más programas. Aquí el robot no avanza solo por casillas: se mueve **por posiciones**.

**El concepto nuevo: coordenadas.** Un bloque nuevo, `ir a x, y`. Primero se ven los números en una cuadrícula y después se usan.
Se conecta con las variables (unidad 9): `ir a x, y` con x guardada en una variable, que cambia dentro de un bucle.

| Bioma | Animales sueltos (12 por bioma) | Robot | Situaciones | Sensores |
|---|---|---|---|---|
| **Selva** (Amazonía) | Jaguar, mono, guacamayo, tucán, perezoso, tapir, capibara, boa, rana de colores, armadillo, mariposa morpho, águila arpía | Dron explorador | Fotografiar, dar de comer con carga limitada, encontrar por el sonido y contar | Sonido (kit) |
| **Sabana** | León, elefante, jirafa, cebra, rinoceronte, hipopótamo, avestruz, suricata, guepardo, búfalo, gacela, flamenco | Robot con ruedas | Recorrer filas y diagonales, avisar si hay humo, llenar bebederos | Humo (simulado), nivel de agua (kit) |
| **Pantano** (manglar) | Cocodrilo, garza, tortuga, nutria, cangrejo, pelícano, iguana, mapache, ibis, delfín, manatí, rana | Robot anfibio | Repartir comida, cuidar nidos cuando sube la marea | Nivel de agua (kit) |

- **Sin jaulas ni corrales:** cada animal pasea por su zona (árboles, agua, pasto). Los límites son naturales: ríos, rocas y plantas.
- **Los animales importan en el programa:** cada especie tiene posición, comida y horario. El alumno los busca, los cuenta, los alimenta y los cuida.
- **Álbum:** al encontrar una especie se abre su ficha con un dato corto. Con monedas se agregan más animales, y no alcanzan para todos.
- **Sin violencia:** nadie caza ni ataca, tampoco entre animales.
- **Orden de cada bioma:** Aprende, 2 fáciles, 1 medio, 1 difícil ★ y 1 extremo ★★, y después una reserva libre para personalizar.
- **Cómo se abre:** con la unidad 10 pasada, desde un mapa con la granja y los tres biomas. Las monedas son las mismas.
- **Conceptos:** selva, coordenadas; sabana, coordenadas con variables; pantano, función con dos números.

La sabana es africana, por decisión del profesor.

### Zoológico sin jaulas (aprobado y hecho en los tres biomas)

- **Cada especie necesita cosas distintas:** una de 6 comidas (fruta, hojas, pasto, pescado, carne, insectos) y uno de 4 cuidados.

| Cuidado | El sensor avisa | Ejemplos |
|---|---|---|
| Bañar | temperatura > 30 | Elefante, capibara, garza |
| Dar calor | temperatura < 22 | Iguana, boa, suricata |
| Humedecer | humedad del aire < 60 | Ranas, armadillo, ibis |
| Jugar | sonido > 500 | Mono, delfín, león |

- **Bloques nuevos:** `dar` (con lista de comidas) y `cuidar` (con lista de cuidados). Si no es lo suyo, el animal no lo acepta y el juego dice por qué. Ninguno se enferma.
- **Dónde se enseña:** una página más de «Aprende» en cada bioma (dos en la selva). Los fáciles y medios siguen simples; las necesidades entran en el difícil ★ de la selva, en los tres extremos ★★ y en la reserva.
- **Visitantes:** cuando un animal tiene todo, llegan visitantes y cada uno paga 2 monedas. Durante el día se ve más gente en los senderos.
- **Se ve:** entrada con boletería, senderos, bancas, puentes, un rincón distinto según el cuidado, letrero con nombre, dibujo de lo que falta y barra de bienestar.

## 7. Ruta nueva: 28 lecciones (aprobada el 22 de diciembre de 2026)

Objetivo: que aprendan a programar **Arduino con bloques** y que lo vean funcionar con su kit: armar el circuito, cargar el programa y mirar cómo reacciona.
El dron vive en el juego; los sensores, LED, botones y zumbadores son los reales.

| Módulo | Lecciones |
|---|---|
| 1. Órdenes | 1 Secuencia · 2 Repetir · 3 Un repetir dentro de otro |
| 2. El Arduino actúa | 4 Una vez y por siempre (`setup`, `loop`) · 5 Encender y esperar · 6 Sonar |
| 3. El Arduino siente | 7 Leer un sensor · 8 Leer un botón · 9 Regular con el potenciómetro |
| 4. Decidir | 10 Si · 11 Comparar · 12 Si… si no · 13 Varios caminos · 14 Si dentro de si |
| 5. Unir preguntas | 15 Y · 16 O · 17 No · 18 Los tres juntos |
| 6. Recordar | 19 Repetir hasta · 20 Contar · 21 Calcular · 22 Recordar un estado |
| 7. Organizar | 23 Mi bloque · 24 Mi bloque con número · 25 Listas · 26 Tiempo sin parar (`millis`) |
| 8. Todo junto | 27 Mensajes entre Arduinos · 28 Proyecto final con el kit |

Cada lección: Míralo, Predice, Cámbialo, Arréglalo, Hazlo, Repaso, Retos ★ y ★★ (opcionales) y «En tu placa». El avance y las monedas se conservan.
Los biomas se abrirán al terminar la lección 24.

Orden de construcción:

1. **Herramientas: hecho.** Deshacer, «Paso a paso», sonidos, explicación al tocar un bloque, `setup()` y `loop()` a la vista, y «Mi placa».
2. **«Mi kit» y placa conectada: hecho, falta probarlo con un Arduino real.** La placa mueve el dron de la pantalla.
3. **Módulo 2: hecho.** Son los talleres 1, 2 y 3 (lecciones 4, 5 y 6), entre las unidades 3 y 4, con la placa grande y una cinta de tiempo. Los números de lección cambiarán al final, cuando estén las 28.
4. **Módulo 3: hecho.** La lección 7 es la unidad 4; las lecciones 8 (botón) y 9 (perilla) son los talleres 4 y 5, que van después de ella. El 26 de diciembre los cinco talleres pasaron al protoboard y al Arduino del Banco, con una maqueta 3D al lado que reacciona.
5. **Módulos 4 y 5: hechos.** Módulo 4: la unidad 5 (si), el taller 6 (comparar, con `>=`, `<=`, `==` y `!=`), la unidad 6 (si… si no), el taller 7 (varios caminos, `else if`) y el taller 8 (un si dentro de otro). Módulo 5: talleres 9 (y), 10 (o) y 11 (no), con una tabla de combinaciones que se llena sola, y la unidad 7 con los tres juntos. Se agregó el LDR a la mesa: el sol se mueve con la mano.
6. **Módulos 6 y 7: hechos.** Módulo 6: unidades 8 (repetir hasta) y 9 (contar), y talleres 12 (calcular) y 13 (recordar un estado). Módulo 7: taller 14 (mi bloque), unidad 10 (mi bloque con número), y talleres 15 (listas) y 16 (tiempo sin parar, `millis`). Lo que guarda el programa (variables y lista) se ve debajo de la cinta.
7. **Módulo 8 y repasos: hechos.** Módulo 8: la unidad 11 y el taller 17 (mensajes entre dos Arduinos), la unidad 12 y el taller 18 (proyecto con el kit). Después del taller 18 se abre «Mi mesa», para inventar un proyecto propio. Cada módulo termina con un repaso de 6 preguntas, que no es obligatorio.
8. Música.
