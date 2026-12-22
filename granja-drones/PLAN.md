# Plan de Granja de drones

Estado: propuesta, falta que el profesor la apruebe. Aquí no van soluciones: el repositorio es público.

## 1. Cómo es cada unidad

Cada unidad enseña **un solo concepto** y siempre tiene los mismos tres pasos:

| Paso | Qué hace el alumno | Cómo termina |
|---|---|---|
| **1. Aprende** | Ve 3 o 4 pantallas cortas: un ejemplo de la vida diaria, el dron haciéndolo paso a paso con el bloque resaltado, y un programa que él cambia para ver qué pasa | Una pregunta: «¿qué hará el dron?» |
| **2. Ejercicios** | Resuelve 3, cada vez con menos ayuda: **completar** un programa, **corregir** uno que falla y un **reto** desde cero | Cada ejercicio da monedas. Con el reto ganado se abre la siguiente unidad |
| **3. Mi granja** | Usa el bloque nuevo en su propia granja. Hay un **encargo** opcional que necesita ese concepto | Sube de nivel, se abre una zona o cosas en la tienda, y gasta sus monedas |

Reglas: el bloque nuevo aparece por primera vez en «Aprende»; en «Mi granja» solo están los bloques ya aprendidos; con sensores,
primero se ve el número y después se usa.

## 2. Qué se enseña y en qué orden

Los bloques se acumulan: en cada unidad están los nuevos y los anteriores que hagan falta.

### Etapa A. Dar órdenes

| # | Concepto | Bloques nuevos | Ejercicios (completar · corregir · reto) | En la granja se abre |
|---|---|---|---|---|
| 1 | **Secuencia**: el orden importa | avanzar, sembrar, regar | falta un paso · está en desorden · *La primera siembra* | Huerto pequeño, zanahoria, maíz |
| 2 | **Repetir** | repetir N veces, recoger | poner el número · repite de menos · *La fila larga* | Corral de gallinas |
| 3 | **Un bucle dentro de otro** | siguiente fila, girar o mover | poner los dos números · un bloque quedó afuera · *El campo completo* | Huerto grande, ovejas |

### Etapa B. Sentir y decidir

| # | Concepto | Bloques nuevos | Sensor o pieza | Ejercicios | En la granja se abre |
|---|---|---|---|---|---|
| 4 | **Leer un sensor** y entender su número | medir, imprimir | Humedad del suelo (kit) | medir una · mide en mal lugar · *¿Quién tiene sed?* | Sensor en el huerto, vacas |
| 5 | **Si**: hacerlo solo cuando toca | si… entonces | Humedad (kit), bomba (simulada) | poner el número límite · la comparación está al revés · *Riego automático* | Riego automático, cerdos |
| 6 | **Si… si no**: dos caminos | si no, encender, apagar | Luz LDR y LED (kit) | llenar el «si no» · los caminos están cambiados · *Luces del granero* | Noche y día, luces |
| 7 | **Y, o, no** | y, o, no | Temperatura y humedad DHT11 (kit), ventilador (simulado) | escoger «y» u «o» · usa «o» donde va «y» · *El invernadero* | Invernadero |

### Etapa C. Programas más listos

| # | Concepto | Bloques nuevos | Sensor o pieza | Ejercicios | En la granja se abre |
|---|---|---|---|---|---|
| 8 | **Repetir hasta que** | repetir hasta que | Nivel de agua (kit), bomba (simulada) | poner la condición · nunca se detiene · *Llenar el tanque* | Laguna grande, patos |
| 9 | **Variables**: guardar y contar | poner variable, sumar a variable | Display de 7 segmentos (kit) | poner en cero · suma fuera del bucle · *Canastas para el mercado* | Mercado, caballos |
| 10 | **Funciones**: crear tu propio bloque | crear bloque, con un número | | llamar la función · falta usar el número · *Tres campos distintos* | Segundo campo, llamas |

### Etapa D. Todo junto

| # | Concepto | Bloques nuevos | Sensor o pieza | Ejercicios | En la granja se abre |
|---|---|---|---|---|---|
| 11 | **Mensajes**: dos drones se coordinan | enviar mensaje, al recibir | Botón y zumbador (kit) | enviar el mensaje · nadie lo escucha · *Equipo de drones* | Segundo dron en la granja |
| 12 | **Proyecto final** | ninguno | Varios, lluvia y servo (simulados) | planear · probar · *La granja automática* | Granja completa y diploma |

El circuito viene **ya armado** en las unidades 4 a 7. Desde la 8 lo arman ellos en el protoboard del Banco de Arduino.

## 3. La granja más grande

Hoy todo entra en una sola bandeja. La nueva mide el doble de ancho y el doble de fondo, con **zonas separadas por caminos**:

| Zona | Qué tiene | Se abre |
|---|---|---|
| Casa | Granero, base del dron, mascota | desde el inicio |
| Huerto | Parcelas con espacio entre ellas: 3, luego 12 y luego 24 | unidades 1, 3 y 10 |
| Granja de animales | Un corral amplio por tipo, con 3 o 4 animales que caminan | unidades 2 a 10 |
| Laguna y tanque | Patos, nivel de agua | unidad 8 |
| Invernadero | Cultivos delicados | unidad 7 |
| Mercado | Donde se vende la cosecha | unidad 9 |

- **Animales: 8 tipos.** Gallinas (huevos), ovejas (lana), vacas (leche), cerdos (encuentran trufas), patos (plumas), caballos (llevan la
  carga al mercado), llamas (lana fina) y abejas (miel, en la tienda desde la unidad 5). Se compra el corral y después más animales.
- **Vista:** la cámara sigue al dron y hay botones para ir a cada zona. Un bloque «ir a…» lleva al dron de una zona a otra.
- **Para que no se ponga lenta:** solo se dibujan las zonas abiertas y se mide en una computadora del laboratorio antes de seguir.

## 4. Qué pasa con lo que ya está hecho

Las 4 misiones actuales no se pierden: son los **retos** de las unidades 1 a 4. Se conservan la tienda, las monedas, los drones, las
mascotas y el avance guardado.

## 5. Orden de construcción

1. Granja grande con zonas, corrales amplios y animales que caminan.
2. «Aprende» y los ejercicios de completar y corregir de las unidades 1 a 4.
3. Etapa B: unidades 5, 6 y 7.
4. Etapa C: unidades 8, 9 y 10.
5. Etapa D: unidades 11 y 12.

Al final de cada parte: pruebas en 0 fallos, capturas y revisión del profesor.
