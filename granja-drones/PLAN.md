# Plan de Granja de drones

Estado: aprobado por el profesor. **Unidades 1 a 7 hechas**; siguen la 8, la 9 y la 10. Aquí no van soluciones: el repositorio es público.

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
| 8 | **Repetir hasta que** | repetir hasta que | Nivel de agua (kit), bomba (simulada) | poner la condición · nunca se detiene · *Llenar el tanque* | Pesca y riego desde la laguna |
| 9 | **Variables**: guardar y contar | poner variable, sumar a variable | Display de 7 segmentos (kit) | poner en cero · suma fuera del bucle · *Canastas para el mercado* | Mercado |
| 10 | **Funciones**: crear tu propio bloque | crear bloque, con un número | | llamar la función · falta usar el número · *Tres campos distintos* | Segundo campo |

### Etapa D. Todo junto

| # | Concepto | Bloques nuevos | Sensor o pieza | Ejercicios | En la granja se abre |
|---|---|---|---|---|---|
| 11 | **Mensajes**: dos drones se coordinan | enviar mensaje, al recibir | Botón y zumbador (kit) | enviar el mensaje · nadie lo escucha · *Equipo de drones* | Segundo dron en la granja |
| 12 | **Proyecto final** | ninguno | Varios, lluvia y servo (simulados) | planear · probar · *La granja automática* | Granja completa y diploma |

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
4. Etapa C: unidades 8, 9 y 10.
5. Etapa D: unidades 11 y 12.

Al final de cada parte: pruebas en 0 fallos, capturas y revisión del profesor.
