# Granja de drones: guía para preparar las clases

Sale de los niveles publicados el 2 de enero de 2027. No trae soluciones.

## Antes de empezar

**Qué debe saber el alumno el primer día**

- **Computadora:** abrir una página, hacer clic y arrastrar. Escribir números en una casilla. La pantalla también se adapta al celular, pero falta probarla en uno real.
- **Matemática:** contar, sumar y multiplicar números pequeños. Más adelante: decimales como 0.5 (Taller 2), comparar números hasta 1023 (Unidad 4), dividir y saber qué es el resto (Taller 12).
- **Lectura:** leer dos o tres oraciones y seguir una instrucción.
- **Programación:** nada. Se empieza desde cero.
- **Electrónica:** nada para jugar. Para armar los circuitos de verdad sí hace falta lo de abajo.

> **OJO:** el juego muestra cómo va cada cable, pero no enseña a usar el protoboard ni por qué el LED lleva resistencia. Viene de afuera.
>
> **OJO:** «Mi placa» da el programa y los pasos, pero no enseña a instalar ni usar el Arduino IDE (escoger la placa y el puerto). Para el DHT11 pide instalar antes una librería. Viene de afuera.

**Cómo está armado**

- El mapa tiene 8 puestos, que son los 8 módulos, con 30 lecciones: 12 unidades (con el dron) y 18 talleres (con la placa). Se abren en orden.
- El orden del mapa mezcla unidades y talleres. Por ejemplo, después de la Unidad 3 va el Taller 1. Esta guía sigue ese orden.
- Cada lección tiene «Aprende» y 5 ejercicios. Se pasa con los 2 fáciles y el medio. El difícil y el extremo son opcionales y mezclan varios temas.
- Nada obliga a tener la placa: todo se puede pasar en el simulador. En los ejercicios, el botón «Mi placa» da el programa para probarlo con el kit.
- Cuando no hay piezas que conectar, «Mi placa» usa el LED que ya viene en el Arduino.
- Tiempo de clase por lección: **por medir**.

**Los «OJO» más importantes** (en lo obligatorio, algo se usa sin haberse presentado en «Aprende»)

| Dónde | Qué aparece de golpe |
|---|---|
| Unidad 3, «Aprende» | «recoger» |
| Unidad 4, «Aprende» | las palabras «monitor serie» |
| Taller 12, un fácil | «esperar variable» |
| Taller 15, un fácil y el medio | «encender dato», «apagar dato» y «brillo con dato» |
| Taller 16, el medio | «marcar la hora» y «si ya pasaron» |
| Unidad 12, desde «Aprende» | «dar comida» |
| Selva, el medio | «recargar» |

Ayuda para los que son bloques: una vez puesto en el programa, al tocarlo sale una frase que dice qué hace.

## Puesto 1: Órdenes

3 lecciones. Al pasarlas todas se abre el «Repaso del módulo 1»: 6 preguntas, opcional.

### Unidad 1. Secuencia

> **OJO:** El difícil usa «mover» (con dirección) y «recargar», y el extremo usa «recoger» y «dar comida». «Aprende» no los explica: solo sale una frase al tocar un bloque ya puesto. Son opcionales.

**Necesita saber**

- Nada de programación. Leer instrucciones cortas y arrastrar con el ratón o el dedo (viene de afuera).

**Aprende**

- **Secuencia:** los pasos se cumplen en orden, de arriba hacia abajo.
- Armar, mover y correr un programa con «Iniciar».
- Bloques: «avanzar», «sembrar», «regar». En el código: `dron.avanzar();`, `dron.sembrar(…);`, `dron.regar();` (el dron solo existe en el juego).

**Practica otra vez**

- Es la primera: no repite nada.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Falta un paso» y «Todo al revés»; medio «La primera siembra».
- Opcionales (2): difícil «Carga pequeña»; extremo «La vuelta completa».
- Placa de verdad: no hace falta. No usa piezas.

**Cómo saber que lo logró**

- Antes de correrlo, señala un bloque y dice qué va a hacer el dron y en qué casilla.
- Cuando algo sale mal, encuentra el bloque que falla en vez de borrar todo.

**Dónde se traban**

- Poner «regar» antes de «sembrar».
- Trabajar sobre el camino de piedra, donde no se siembra.

### Unidad 2. Repetir

> **OJO:** El difícil vuelve a usar «mover» y «recargar», y el extremo «recoger» y «dar comida»: quien se saltó los opcionales de la Unidad 1 los ve aquí por primera vez.

**Necesita saber**

- Secuencia (Unidad 1).
- Contar y multiplicar números pequeños (viene de afuera).

**Aprende**

- **Bucle con número:** repetir los mismos pasos sin volver a escribirlos.
- La diferencia entre lo que va dentro y lo que va fuera del bucle.
- Programar con un límite de bloques.
- Bloque: «repetir». En Arduino: `for`.

**Practica otra vez**

- Avanzar, sembrar y regar en orden.

**Actividades**

- «Aprende»: 3 pantallas, obligatorias.
- Obligatorios (3): fáciles «¿Cuántas veces?» y «Se quedó afuera»; medio «La fila larga».
- Opcionales (2): difícil «Ida y vuelta»; extremo «El patrón escondido».
- Placa de verdad: no hace falta. No usa piezas.

**Cómo saber que lo logró**

- Mira un programa y dice cuántas veces se hará un bloque de adentro y uno de afuera.
- Explica por qué conviene repetir en vez de copiar bloques.

**Dónde se traban**

- Dejar un bloque fuera del bucle cuando tenía que repetirse.
- Elegir mal el número de veces.

### Unidad 3. Un bucle dentro de otro

> **OJO:** «Recoger» sale desde la primera pantalla y nadie lo presenta: hasta aquí solo estaba en retos opcionales. Conviene decirlo: recoger guarda lo que ya está maduro.

**Necesita saber**

- Repetir con número (Unidad 2).
- Filas y columnas; multiplicar (viene de afuera).

**Aprende**

- **Bucle dentro de otro:** el de adentro recorre una fila y el de afuera repite las filas.
- Bloque: «siguiente fila». En Arduino: un `for` dentro de otro `for`.

**Practica otra vez**

- Secuencia y bucle.
- Trabajar con límite de bloques.

**Actividades**

- «Aprende»: 3 pantallas, obligatorias.
- Obligatorios (3): fáciles «Dos números» y «No cambia de fila»; medio «El campo completo».
- Opcionales (2): difícil «Tres filas, tres corrales»; extremo «La gran jornada».
- Placa de verdad: no hace falta. No usa piezas.

**Cómo saber que lo logró**

- Señala cuál bucle cuenta filas y cuál cuenta plantas.
- Calcula cuántas veces se hará algo en total antes de correrlo.

**Dónde se traban**

- Confundir los dos números.
- Cambiar de fila en el momento equivocado: el dron se choca con el borde.

## Puesto 2: El Arduino actúa

3 lecciones. Al pasarlas todas se abre el «Repaso del módulo 2»: 6 preguntas, opcional.

### Taller 1. Una vez y por siempre

**Necesita saber**

- Secuencia (Unidad 1).
- Qué es una placa Arduino y qué es un LED: se ve en el dibujo, pero conviene mostrarlos (viene de afuera).

**Aprende**

- **Las dos partes de un programa de Arduino:** «una vez al iniciar» (`setup`) y «por siempre» (`loop`).
- Leer la cinta de tiempo, que muestra qué estuvo encendido en cada segundo.
- Bloques: «encender» (`digitalWrite(pin, HIGH)`) y «parpadear».

**Practica otra vez**

- Orden de los pasos.
- En el difícil y el extremo, repetir (Unidad 2) y un bucle dentro de otro (Unidad 3).

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Se turnan» y «El saludo»; medio «Revisar las luces».
- Opcionales (2): difícil «Cinco saludos»; extremo «Luces de fiesta».
- Placa de verdad: no hace falta para pasar. Para armarlo: LED rojo, verde y amarillo (cada uno con resistencia de 220 Ω).

**Cómo saber que lo logró**

- Dice qué pasa una sola vez y qué no para nunca en un programa que no hizo él.
- Explica qué pasa si se apaga y se prende la placa.

**Dónde se traban**

- Poner en «por siempre» algo que debía pasar una sola vez, o al revés.
- No ver que «encender» deja la luz prendida.

### Taller 2. Encender y esperar

**Necesita saber**

- «Una vez al iniciar» y «por siempre» (Taller 1).
- Segundos y decimales como 0.5 (viene de afuera).

**Aprende**

- **Esperar** para que se alcance a ver un cambio.
- «Parpadear» por dentro son cuatro pasos.
- En Arduino el tiempo va en milésimas: 1 segundo es 1000.
- Bloques: «apagar» (`digitalWrite(pin, LOW)`) y «esperar» (`delay`).

**Practica otra vez**

- Encender.
- Una vez y por siempre.
- En el difícil y el extremo, repetir (Unidad 2).

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «El faro» y «Una y una»; medio «El semáforo».
- Opcionales (2): difícil «Semáforo con aviso»; extremo «Pedir ayuda».
- Placa de verdad: no hace falta para pasar. Para armarlo: LED amarillo, rojo y verde (cada uno con resistencia de 220 Ω).

**Cómo saber que lo logró**

- Explica por qué un LED se ve siempre encendido aunque el programa lo apague.
- Pasa segundos a milésimas sin ayuda.

**Dónde se traban**

- Olvidar una de las dos esperas.
- Poner una espera entre dos cosas que debían pasar a la vez.

### Taller 3. Sonar

**Necesita saber**

- Una vez y por siempre (Taller 1).
- Esperar (Taller 2).
- Los nombres de las notas: do, re, mi… (viene de afuera; no hace falta leer partitura).

**Aprende**

- **Sonar:** cada nota es un número, su frecuencia; más alto es más agudo.
- El silencio también se programa.
- Bloque: «sonar nota» (`tone(12, 262, 500)`).

**Practica otra vez**

- Encender y apagar, en el medio y el extremo.
- Repetir (Unidad 2), en el difícil y el extremo.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «La sirena» y «Tres avisos»; medio «Alarma con luces».
- Opcionales (2): difícil «Martinillo»; extremo «Caja de música».
- Placa de verdad: no hace falta para pasar. Para armarlo: zumbador; LED rojo y verde (cada uno con resistencia de 220 Ω). En los opcionales, además: LED amarillo con resistencia de 220 Ω.

**Cómo saber que lo logró**

- Con dos números de frecuencia, dice cuál suena más agudo.
- Explica qué pasa con una luz encendida mientras suena una nota.

**Dónde se traban**

- Agregar «esperar» después de una nota, que ya trae su tiempo.
- No oír nada: el sonido del juego empieza apagado y se prende con «Sonido: no».

## Puesto 3: El Arduino siente

3 lecciones. Al pasarlas todas se abre el «Repaso del módulo 3»: 6 preguntas, opcional.

### Unidad 4. Leer un sensor

> **OJO:** El «monitor serie» se nombra en la primera pantalla sin decir qué es. Conviene explicarlo: es la lista donde la placa escribe los números.

**Necesita saber**

- Secuencia y repetir (Unidades 1 y 2).
- Comparar números hasta 1023 (viene de afuera).

**Aprende**

- **Sensor:** le cuenta al Arduino cómo está el mundo con un número de 0 a 1023.
- En el de humedad, más alto quiere decir más seco.
- Leer números en el monitor serie.
- Bloque: «medir humedad» (`Serial.println(analogRead(A0))`).

**Practica otra vez**

- Llegar primero y actuar después.
- Repetir.
- En el difícil y el extremo, filas (Unidad 3).

**Actividades**

- «Aprende»: 3 pantallas, obligatorias.
- Obligatorios (3): fáciles «Falta medir» y «Mide en mal lugar»; medio «¿Quién tiene sed?».
- Opcionales (2): difícil «La más mojada»; extremo «Agua para tres».
- Placa de verdad: no hace falta para pasar. Para armarlo: sensor de humedad.

**Cómo saber que lo logró**

- Con dos números del sensor, dice cuál planta tiene más sed y por qué.
- Une cada número del monitor con la planta que le toca.

**Dónde se traban**

- Medir antes de llegar a la tierra.
- Creer que el número más alto es la más mojada.

### Taller 4. Leer un botón

**Necesita saber**

- Una vez y por siempre (Taller 1).
- Encender, apagar y esperar (Taller 2).
- Sonar notas (Taller 3).

**Aprende**

- **Entrada digital:** el botón solo da 1 (suelto) o 0 (presionado).
- La placa solo se entera si lee en ese momento; por eso casi siempre va en «por siempre».
- Bloques: «leer botón» (`digitalRead`), «luz con botón» y «esperar botón» (un `while` que espera).

**Practica otra vez**

- Luces, notas y tiempos.
- En el difícil y el extremo, repetir (Unidad 2).

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Dos botones, dos luces» y «Timbre de tres notas»; medio «La luz de la escalera».
- Opcionales (2): difícil «Arranque seguro»; extremo «La caja fuerte».
- Placa de verdad: no hace falta para pasar. Para armarlo: botón 1; botón 2; zumbador; LED rojo, verde y amarillo (cada uno con resistencia de 220 Ω).

**Cómo saber que lo logró**

- Explica por qué presionado da 0 y no 1.
- Cuenta qué hace la placa mientras nadie toca el botón.

**Dónde se traban**

- Leer el botón una sola vez, al comienzo.
- Poner «esperar botón» después de lo que debía esperar.

### Taller 5. Regular con la perilla

**Necesita saber**

- Una vez y por siempre (Taller 1).
- Esperar (Taller 2).
- Un sensor da números de 0 a 1023 (Unidad 4).
- Dividir para 4 (viene de afuera).

**Aprende**

- **Valores que cambian poco a poco**, no solo sí o no.
- Brillo de 0 a 255, solo en los pines con la rayita ~.
- Usar un número leído como tiempo.
- Bloques: «leer perilla» (`analogRead`), «brillo» y «brillo con perilla» (`analogWrite`), «esperar perilla».

**Practica otra vez**

- Encender y apagar por turnos (Taller 2).
- En los opcionales, repetir, botón y notas.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Dos lámparas» y «Amanecer»; medio «A tu ritmo».
- Opcionales (2): difícil «Lámpara que saluda»; extremo «Lámpara inteligente».
- Placa de verdad: no hace falta para pasar. Para armarlo: perilla (potenciómetro); LED amarillo y verde (cada uno con resistencia de 220 Ω). En los opcionales, además: botón 1; zumbador.

**Cómo saber que lo logró**

- Explica por qué el código divide la perilla para 4.
- Dice la diferencia entre un botón y una perilla.

**Dónde se traban**

- Olvidar una espera: el LED se ve siempre encendido.
- No saber qué va una sola vez y qué se lee todo el tiempo.

## Puesto 4: Decidir

5 lecciones. Al pasarlas todas se abre el «Repaso del módulo 4»: 6 preguntas, opcional.

### Unidad 5. Si: decidir

> **OJO:** Desde aquí los números cambian en cada intento y el juego prueba el programa 25 veces más. Un programa que sale una vez puede no ganar: conviene avisarlo.

**Necesita saber**

- Leer el sensor de humedad (Unidad 4).
- Repetir (Unidad 2).
- Mayor y menor que (viene de afuera; aquí se repasan los signos > y <).

**Aprende**

- **Decidir:** el programa pregunta y hace algo solo si la respuesta es sí.
- Escoger un número límite.
- Bloque: «si» (`if`).

**Practica otra vez**

- Medir, repetir y regar.
- En los opcionales, filas, carga, cosecha y animales.

**Actividades**

- «Aprende»: 3 pantallas, obligatorias.
- Obligatorios (3): fáciles «El número límite» y «Comparación al revés»; medio «Riego automático».
- Opcionales (2): difícil «Ni una gota de más»; extremo «La ronda inteligente».
- Placa de verdad: no hace falta para pasar. Para armarlo: sensor de humedad.

**Cómo saber que lo logró**

- Con un número del sensor y una pregunta, dice si el dron regará.
- Lee la pregunta en voz alta con «más que» o «menos que».

**Dónde se traban**

- Poner un límite que no separa las secas de las húmedas.
- Usar el signo al revés.

### Taller 6. Comparar números

**Necesita saber**

- Si (Unidad 5).
- Por siempre (Taller 1).
- Perilla (Taller 5).

**Aprende**

- **Los seis signos:** >, <, ≥, ≤, = y ≠, y si el número justo entra o no.
- Usar dos preguntas que se reparten todos los números.
- El sensor de luz (LDR): menos luz, número más bajo.
- En Arduino: `>=`, `<=`, `==`, `!=`.

**Practica otra vez**

- Encender y apagar.
- En los opcionales, notas, brillo y repetir.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «La luz de la calle» y «El número secreto»; medio «Ni vacío ni lleno».
- Opcionales (2): difícil «Se derrama»; extremo «Más oscuro, más luz».
- Placa de verdad: no hace falta para pasar. Para armarlo: LDR y resistencia de 10 kΩ; perilla (potenciómetro); LED amarillo, verde y rojo (cada uno con resistencia de 220 Ω). En los opcionales, además: zumbador.

**Cómo saber que lo logró**

- Dice qué pasa justo en el número del límite.
- Explica por qué hace falta una pregunta para encender y otra para apagar.

**Dónde se traban**

- Encender una luz y no decir nunca cuándo se apaga.
- Cambiar el número cuando lo que falla es el signo.

### Unidad 6. Si… si no: dos caminos

**Necesita saber**

- Si (Unidad 5).
- Signos para comparar (Taller 6).
- Repetir (Unidad 2).
- Encender y apagar (Talleres 1 y 2).

**Aprende**

- **Dos caminos:** siempre se hace uno, nunca los dos.
- Bloques: «si… si no» (`if… else`) y «medir luz» (`analogRead(A1)`).

**Practica otra vez**

- Sensor de luz (Taller 6).
- En los opcionales, filas, humedad, carga y animales.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Falta un camino» y «Caminos cambiados»; medio «Luces del granero».
- Opcionales (2): difícil «Riega o recoge»; extremo «Turno de noche».
- Placa de verdad: no hace falta para pasar. Para armarlo: LDR y resistencia de 10 kΩ; LED y resistencia de 220 Ω. En los opcionales, además: sensor de humedad.

**Cómo saber que lo logró**

- Señala qué camino tomará el programa con un número dado.
- Explica en qué se diferencia de poner dos «si» sueltos.

**Dónde se traban**

- Dejar vacío el camino del «si no».
- Cruzar los dos caminos.

### Taller 7. Varios caminos

**Necesita saber**

- Si… si no (Unidad 6).
- Signos (Taller 6).
- Notas (Taller 3) y perilla (Taller 5).

**Aprende**

- **Más de dos caminos:** se pregunta de arriba abajo y gana el primero que dice sí.
- El orden de las preguntas importa.
- Bloques: «varios caminos» (`else if`) y «una sola luz», que enciende una y apaga las demás.

**Practica otra vez**

- Comparar números.
- En los opcionales, brillo y esperar.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Radar de la escuela» y «Tres alturas»; medio «El guardián del tanque».
- Opcionales (2): difícil «Cuatro brillos»; extremo «Sensor de reversa».
- Placa de verdad: no hace falta para pasar. Para armarlo: perilla (potenciómetro); zumbador; LED rojo, amarillo y verde (cada uno con resistencia de 220 Ω). En los opcionales, además: LDR y resistencia de 10 kΩ.

**Cómo saber que lo logró**

- Con un número dado, sigue las preguntas en orden y dice dónde se detiene.
- Explica por qué un camino puede no cumplirse nunca.

**Dónde se traban**

- Poner primero una pregunta tan amplia que las demás nunca se usan.

### Taller 8. Un si dentro de otro

**Necesita saber**

- Si… si no (Unidad 6).
- Botón (Taller 4), luz (Taller 6) y perilla (Taller 5).
- Una sola luz (Taller 7).

**Aprende**

- **Una pregunta dentro de otra:** la segunda solo importa si la primera dijo sí.
- Preguntar por un botón: «está presionado».
- No trae bloques nuevos: usa los mismos, uno dentro de otro.

**Practica otra vez**

- Dos sensores en un mismo programa.
- Notas, en un fácil; brillo y parpadear, en los opcionales.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Luz que ahorra» y «Timbre de día y de noche»; medio «La balanza».
- Opcionales (2): difícil «Cuatro finales»; extremo «Tres pruebas».
- Placa de verdad: no hace falta para pasar. Para armarlo: LDR y resistencia de 10 kΩ; botón 1; zumbador; perilla (potenciómetro); LED amarillo, rojo y verde (cada uno con resistencia de 220 Ω). En los opcionales, además: botón 2.

**Cómo saber que lo logró**

- Dice cuándo la placa ni siquiera hace la segunda pregunta.
- Nombra todos los finales posibles de su programa.

**Dónde se traban**

- Escoger mal qué pregunta va afuera.
- Dejar sin respuesta uno de los caminos: una luz se queda prendida.

## Puesto 5: Unir preguntas

4 lecciones. Al pasarlas todas se abre el «Repaso del módulo 5»: 6 preguntas, opcional.

### Taller 9. Y: las dos a la vez

**Necesita saber**

- Un si dentro de otro (Taller 8).
- Signos ≥ y ≤ (Taller 6).
- Una sola luz (Taller 7).

**Aprende**

- **«Y»:** la respuesta es sí solo si las dos preguntas dicen sí.
- Leer una tabla de 4 combinaciones.
- Pedir que un número esté entre otros dos.
- Bloque: «si… y / o» (`&&`).

**Practica otra vez**

- Repite un programa del Taller 8, ahora con menos bloques.
- En los opcionales, notas, parpadear y repetir.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Con las dos manos» y «La misma luz, más corta»; medio «La temperatura del pan».
- Opcionales (2): difícil «Prensa con aviso»; extremo «Tres condiciones».
- Placa de verdad: no hace falta para pasar. Para armarlo: botón 1; botón 2; LDR y resistencia de 10 kΩ; perilla (potenciómetro); LED verde, amarillo y rojo (cada uno con resistencia de 220 Ω). En los opcionales, además: zumbador.

**Cómo saber que lo logró**

- Llena la tabla de las 4 combinaciones sin correr el programa.
- Da un ejemplo de su vida donde hagan falta las dos cosas.

**Dónde se traban**

- Pensar que con una de las dos basta.
- No ver que «entre» son dos preguntas al mismo sensor.

### Taller 10. O: con una basta

> **OJO:** El extremo pide que una luz se quede encendida al soltar el botón, es decir, «recordar». Eso se enseña después, en el Taller 13. Es opcional y la pista ayuda.

**Necesita saber**

- «Y» y la tabla de combinaciones (Taller 9).
- Notas (Taller 3) y una sola luz (Taller 7).

**Aprende**

- **«O»:** la respuesta es sí si se cumple una de las dos, o las dos.
- Avisar cuando un número está fuera de lo normal.
- El mismo bloque «si… y / o», ahora con «o» (`||`).

**Practica otra vez**

- Comparar, dos botones, luz y perilla.
- En los opcionales, un si dentro de otro, repetir y parpadear.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Parada solicitada» y «Alarma de la tienda»; medio «Fuera de lo normal».
- Opcionales (2): difícil «Dos puertas, una luz»; extremo «El bus se detiene».
- Placa de verdad: no hace falta para pasar. Para armarlo: botón 1; botón 2; LDR y resistencia de 10 kΩ; zumbador; perilla (potenciómetro); LED amarillo, rojo y verde (cada uno con resistencia de 220 Ω).

**Cómo saber que lo logró**

- Compara la tabla de «y» con la de «o».
- Ante una frase como «cualquiera de los dos», escoge la palabra correcta y explica por qué.

**Dónde se traban**

- Creer que «o» no vale cuando se cumplen las dos.
- Usar «y» con dos cosas que nunca pasan a la vez.

### Taller 11. No: al revés

**Necesita saber**

- «Y» (Taller 9) y «o» (Taller 10).
- Si… si no con un botón (Taller 8).

**Aprende**

- **«No»:** da la vuelta a la respuesta.
- Programar para cuando algo no pasa.
- Opción «no está» dentro de las preguntas (`!`).

**Practica otra vez**

- Botones, luces y notas.
- En los opcionales, comparar y un si dentro de otro.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «La refrigeradora» y «¡Cierra la puerta!»; medio «No molestar».
- Opcionales (2): difícil «Ponte el cinturón»; extremo «Guardián del museo».
- Placa de verdad: no hace falta para pasar. Para armarlo: botón 1; zumbador; botón 2; LED amarillo, rojo y verde (cada uno con resistencia de 220 Ω). En los opcionales, además: perilla (potenciómetro); LDR y resistencia de 10 kΩ.

**Cómo saber que lo logró**

- Dice cómo está la luz antes de que alguien toque nada.
- Convierte una frase con «no» en la pregunta del bloque.

**Dónde se traban**

- Olvidar que la puerta cerrada es la que presiona el botón.
- No pensar en cómo empieza todo.

### Unidad 7. Y, o, no

> **OJO:** El ventilador es simulado: no viene en el kit. En la placa se reemplaza con un LED.

**Necesita saber**

- «Y», «o» y «no» (Talleres 9, 10 y 11).
- Si… si no (Unidad 6).
- Grados y porcentaje de humedad (viene de afuera).

**Aprende**

- **Unir preguntas con un sensor que da dos números:** temperatura y humedad del aire.
- Bloque: «medir aire» (`dht.readTemperature()`, `dht.readHumidity()`).

**Practica otra vez**

- Y, o, no: aquí se repasan en la granja.
- Repetir y dos caminos.
- En los opcionales, filas, humedad del suelo y luz.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Con una basta» y «Las orquídeas aguantan»; medio «El invernadero».
- Opcionales (2): difícil «Aire y luz»; extremo «La granja inteligente».
- Placa de verdad: no hace falta para pasar. Para armarlo: Sensor DHT11; ventilador (simulado). En los opcionales, además: LDR y resistencia de 10 kΩ; LED y resistencia de 220 Ω; sensor de humedad.

**Cómo saber que lo logró**

- Con dos números del aire, dice si el ventilador se enciende.
- Escoge «y» u «o» a partir de una frase y lo explica.

**Dónde se traban**

- Confundir «con uno basta» y «los dos a la vez».
- No usar «no es» en la segunda pregunta.

## Puesto 6: Recordar

4 lecciones. Al pasarlas todas se abre el «Repaso del módulo 6»: 6 preguntas, opcional.

### Unidad 8. Repetir hasta que

> **OJO:** La bomba es simulada: no viene en el kit. El juego dice que puede ir un LED en su lugar.

**Necesita saber**

- Repetir con número (Unidad 2).
- Hacer una pregunta con un sensor (Unidad 5 y Taller 6).

**Aprende**

- **Repetir hasta que algo pase**, cuando no se sabe cuántas veces.
- Usarlo también para buscar.
- Bloques: «repetir hasta» (`while`), «medir nivel» (`analogRead(A2)`) y «bombear».

**Practica otra vez**

- Repetir con número.
- En los opcionales, filas, luz y animales.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «¿Hasta cuándo?» y «Nunca se detiene»; medio «Llenar el tanque».
- Opcionales (2): difícil «En busca de la sombra»; extremo «La ronda del agua».
- Placa de verdad: no hace falta para pasar. Para armarlo: sensor de nivel de agua; bomba (simulada). En los opcionales, además: LDR y resistencia de 10 kΩ; LED y resistencia de 220 Ω.

**Cómo saber que lo logró**

- Dice cuándo conviene «repetir» y cuándo «repetir hasta».
- Explica qué pasaría si adentro no cambia nada.

**Dónde se traban**

- Una pregunta que ya es sí al llegar: el bucle no trabaja.
- Dejar fuera del bucle lo que cambia el número: no termina nunca.
- Pasarse y derramar el agua.

### Unidad 9. Variables: guardar y contar

**Necesita saber**

- Si… si no (Unidad 6).
- Repetir (Unidad 2) y filas (Unidad 3).
- Repetir hasta (Unidad 8), en «Aprende» y en el difícil.

**Aprende**

- **Variable:** una cajita con nombre que guarda un número.
- Empezar de cero, sumar y mostrar.
- Usar lo guardado en una pregunta.
- Bloques: «poner en» (`cuenta = 0;`), «sumar» (`cuenta = cuenta + 1;`) y «mostrar», que escribe en el display de 7 segmentos.

**Practica otra vez**

- Regar o recoger según el sensor.
- En el extremo, carga, filas y luz.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Solo contó una» y «Empezar de cero»; medio «Canastas para el mercado».
- Opcionales (2): difícil «Pedido de tres»; extremo «La alarma de sequía».
- Placa de verdad: no hace falta para pasar. Para armarlo: sensor de humedad; display de 7 segmentos. En los opcionales, además: LED y resistencia de 220 Ω.

**Cómo saber que lo logró**

- Sigue en un papel cuánto vale la cuenta en cada vuelta.
- Explica por qué importa dónde se pone en 0.

**Dónde se traban**

- Sumar al final en vez de sumar cada vez.
- No volver a 0 al empezar una fila nueva.

### Taller 12. Calcular

> **OJO:** «Esperar variable» aparece por primera vez en un ejercicio fácil, que es obligatorio, y no sale en «Aprende».
>
> **OJO:** El resto (`%`) se explica en el texto de la lección, pero solo se practica en el extremo. Quien hace lo obligatorio nunca lo usa.
>
> **OJO:** El difícil tiene resultados menores que 0. Los números negativos vienen de afuera.

**Necesita saber**

- Variables (Unidad 9).
- Perilla y brillo (Taller 5).
- Multiplicar y dividir; qué es el resto de una división (viene de afuera).

**Aprende**

- **La placa hace cuentas** y guarda el resultado.
- Al dividir se pierden los decimales.
- Cuidar que el resultado quepa: el brillo llega a 255.
- Bloques: «calcular» (`+ - * / %`), «brillo con variable» y «esperar variable».

**Practica otra vez**

- Brillo, tiempos y sensor de luz.
- En los opcionales, si, contar, notas y parpadear.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Lámpara de noche» y «El faro lento»; medio «Una sube, otra baja».
- Opcionales (2): difícil «Solo lo que falta»; extremo «Cada tercera caja».
- Placa de verdad: no hace falta para pasar. Para armarlo: perilla (potenciómetro); LDR y resistencia de 10 kΩ; LED amarillo y verde (cada uno con resistencia de 220 Ω). En los opcionales, además: zumbador; LED rojo con resistencia de 220 Ω.

**Cómo saber que lo logró**

- Hace la cuenta en papel y acierta qué número queda en la cajita.
- Explica por qué la cuenta va en «por siempre».

**Dónde se traban**

- Usar la cajita antes de calcularla.
- Un resultado mayor que 255, que confunde al LED.

### Taller 13. Recordar un estado

**Necesita saber**

- Variables (Unidad 9).
- Botón (Taller 4).
- Si y el signo = (Unidad 5 y Taller 6).
- Varios caminos (Taller 7), en el medio.

**Aprende**

- **Recordar un estado:** una variable guarda en qué modo está la placa.
- Separar lo que cambia el modo de lo que lo usa.
- Esperar que suelten el botón para contar un solo toque.
- Bloques: «cambiar 0 ↔ 1» y «esperar que suelte».

**Practica otra vez**

- Contar y volver a cero.
- En los opcionales, calcular, «y» y notas.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Un botón, dos trabajos» y «Alarma encendida»; medio «Tres modos».
- Opcionales (2): difícil «¿Queda alguien?»; extremo «Primero uno, después el otro».
- Placa de verdad: no hace falta para pasar. Para armarlo: botón 1; botón 2; LED verde, rojo y amarillo (cada uno con resistencia de 220 Ω). En los opcionales, además: zumbador.

**Cómo saber que lo logró**

- Dice cuánto vale «modo» después de varios toques.
- Explica qué falla si no se espera a que suelten el botón.

**Dónde se traban**

- Un toque que cuenta muchas veces.
- Contar sin volver a 0 al llegar al último modo.

## Puesto 7: Organizar

4 lecciones. Al pasarlas todas se abre el «Repaso del módulo 7»: 6 preguntas, opcional.

### Taller 14. Mi propio bloque

**Necesita saber**

- Una vez y por siempre (Taller 1).
- Luces, tiempos y notas (Talleres 1, 2 y 3).
- Si con un botón (Unidad 5 y Taller 8).
- Repetir (Unidad 2), en el medio.

**Aprende**

- **Inventar un bloque:** se arma una vez, se le pone nombre y se usa varias veces.
- Si algo cambia, se arregla en un solo lugar.
- La parte «mi bloque» y el bloque con ese nombre. En Arduino: una función (`void saludar() { … }`).

**Practica otra vez**

- Luces, notas y esperas.
- En el difícil, varios caminos.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «El saludo» y «Dos botones, un timbre»; medio «SOS desde el faro».
- Opcionales (2): difícil «Dos niveles de alerta»; extremo «El coro vuelve».
- Placa de verdad: no hace falta para pasar. Para armarlo: zumbador; botón 1; botón 2; LED verde y amarillo (cada uno con resistencia de 220 Ω). En los opcionales, además: perilla (potenciómetro); LED rojo con resistencia de 220 Ω.

**Cómo saber que lo logró**

- Señala dónde se arma el bloque y dónde se usa.
- Encuentra en un programa qué parte merece ser un bloque propio.

**Dónde se traban**

- Armar el bloque y no usarlo en ninguna parte: no pasa nada.
- Arreglar cada uso en vez de arreglar «mi bloque».

### Unidad 10. Mi bloque con número

**Necesita saber**

- Mi propio bloque (Taller 14).
- Repetir (Unidad 2) y filas (Unidad 3).

**Aprende**

- **Función con número:** el mismo bloque sirve para trabajos de distinto tamaño.
- Bloques: «trabajar» con un número y «repetir número» (`void trabajar(int numero)`).

**Practica otra vez**

- Sembrar, regar y recoger por filas.
- En los opcionales, si, variables, repetir hasta y carga.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Llama a tu bloque» y «No le hace caso al número»; medio «Tres campos distintos».
- Opcionales (2): difícil «Un bloque para todo»; extremo «La granja en una palabra».
- Placa de verdad: no hace falta para pasar. Lo obligatorio no usa piezas. En los opcionales: sensor de humedad; sensor de nivel de agua; bomba (simulada); display de 7 segmentos.

**Cómo saber que lo logró**

- Dice qué cambia y qué no cambia cada vez que usa su bloque.
- Explica para qué sirve el número que recibe.

**Dónde se traban**

- Usar un número fijo adentro: el bloque no hace caso al que recibe.
- Olvidar que «trabajar» ya avanza una casilla.

### Taller 15. Listas

> **OJO:** «Aprende» solo muestra «sonar dato». «Encender dato» y «apagar dato» llegan en un fácil y «brillo con dato» en el medio: son obligatorios y no se presentaron antes. Funcionan igual, pero conviene mostrarlos.
>
> **OJO:** «Esperar dato» aparece solo en el extremo.

**Necesita saber**

- Variables (Unidad 9).
- Notas, luces y brillo (Talleres 1, 3 y 5).
- Esperar que suelte (Taller 13), en el medio.

**Aprende**

- **Lista:** guarda varios datos en orden y se cuenta desde 0.
- Recorrerla entera o moverse a mano con «pos».
- Bloques: «mi lista» (arreglo), «para cada dato» (`for`), «sonar dato», «encender dato», «apagar dato», «brillo con dato».

**Practica otra vez**

- Una vez y por siempre.
- Sumar y volver a cero.
- En los opcionales, repetir, calcular y dos caminos.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Estrellita» y «Luces en fila»; medio «Lámpara de cuatro brillos».
- Opcionales (2): difícil «Ida y vuelta»; extremo «Ritmo secreto».
- Placa de verdad: no hace falta para pasar. Para armarlo: zumbador; botón 1; LED rojo, amarillo y verde (cada uno con resistencia de 220 Ω).

**Cómo saber que lo logró**

- Con una lista a la vista, dice qué dato está en un lugar.
- Explica cuál es el último lugar de una lista.

**Dónde se traban**

- Contar desde 1.
- Pasarse del último lugar.
- Recorrer la lista antes de guardarla.

### Taller 16. Tiempo sin parar

> **OJO:** El medio, que es obligatorio, necesita «marcar la hora» y «si ya pasaron». «Aprende» no los muestra. Es el salto más grande que encontré: conviene hacer un ejemplo antes.

**Necesita saber**

- Esperar y por siempre (Talleres 1 y 2).
- Luz con botón (Taller 4).
- Si (Unidad 5).

**Aprende**

- **Hacer varias cosas a la vez:** mirar el reloj en vez de quedarse esperando.
- Cada tarea lleva su propio reloj.
- Bloques: «cada cierto tiempo» (`millis()`), «cambiar LED», «marcar la hora» y «si ya pasaron».

**Practica otra vez**

- Parpadeos con distinto ritmo.
- En los opcionales, contar y recordar un estado.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Dos guiños» y «La boletería»; medio «Dos segundos más».
- Opcionales (2): difícil «Se acaba el turno»; extremo «El dueño de la feria».
- Placa de verdad: no hace falta para pasar. Para armarlo: botón 1; LED rojo, amarillo y verde (cada uno con resistencia de 220 Ω).

**Cómo saber que lo logró**

- Explica qué no puede hacer la placa mientras está en «esperar».
- Muestra que su botón responde al instante aunque otra luz parpadee.

**Dónde se traban**

- Usar «parpadear» o «esperar», que detienen todo.
- Meter el botón dentro del reloj: responde tarde.

## Puesto 8: Todo junto

4 lecciones. Al pasarlas todas se abre el «Repaso del módulo 8»: 6 preguntas, opcional.

### Unidad 11. Mensajes: trabajo en equipo

**Necesita saber**

- Repetir (Unidad 2).
- Secuencia: sembrar, regar y recoger (Unidades 1 y 3).
- Si… si no (Unidad 6), en el difícil.

**Aprende**

- **Mensajes:** dos programas que trabajan en equipo.
- Un color no significa nada por sí solo: se ponen de acuerdo.
- Bloques: «enviar» y «al recibir».

**Practica otra vez**

- Buscar patrones en el campo.
- En los opcionales, filas, sensor, carga y animales.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Falta avisar» y «Mensajes cruzados»; medio «Equipo de drones».
- Opcionales (2): difícil «El que mide y el que riega»; extremo «La jornada en equipo».
- Placa de verdad: no hace falta para pasar. Para armarlo: zumbador; un segundo Arduino. En los opcionales, además: sensor de humedad.

**Cómo saber que lo logró**

- Cuenta quién hace qué y con qué mensaje empieza cada trabajo.
- Cuenta los mensajes y dice si alcanzan para todas las plantas.

**Dónde se traban**

- Avisar una sola vez cuando hay varias parcelas.
- Enviar un color y esperar otro.
- Poner bloques del ayudante fuera de «al recibir».

### Taller 17. Mensajes entre dos Arduinos

> **OJO:** Para hacerlo de verdad se necesitan dos placas, dos cables USB y una pareja. Esta conexión todavía no se ha probado con placas reales.

**Necesita saber**

- Mensajes (Unidad 11).
- Si con botón (Unidad 5 y Taller 8).
- Una sola luz (Taller 7), notas (Taller 3) y sensor de luz (Taller 6).

**Aprende**

- **Dos Arduinos conectados:** TX habla, RX oye, y los dos comparten GND.
- El mensaje es una sola letra.
- Uno mide y avisa; el otro decide qué hacer.
- Los mismos bloques «enviar» y «al recibir», con letras (`Serial.write`, `Serial.read`).

**Practica otra vez**

- Dos botones y dos caminos.
- En los opcionales, varios caminos, contar y esperar que suelte.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Aviso desde la caseta» y «Cerrar y abrir el paso»; medio «Viene el tren».
- Opcionales (2): difícil «Tres velocidades»; extremo «El que recibe lleva la cuenta».
- Placa de verdad: no hace falta para pasar. Para armarlo: botón 1; un segundo Arduino; botón 2; LDR y resistencia de 10 kΩ; zumbador; LED rojo y verde (cada uno con resistencia de 220 Ω). En los opcionales, además: perilla (potenciómetro); LED amarillo con resistencia de 220 Ω.

**Cómo saber que lo logró**

- Dibuja los cables entre las dos placas y dice por qué se cruzan.
- Tiene escrito qué significa cada letra antes de programar.

**Dónde se traban**

- Letras que no coinciden.
- Una letra que nadie le enseñó al otro Arduino.
- Al subir el programa a la placa real, dejar conectados los pines 0 y 1.

### Unidad 12. Proyecto final: planear y probar

> **OJO:** «Dar comida» se vuelve obligatorio aquí, sin explicación: hasta ahora solo salía en retos opcionales.
>
> **OJO:** El sensor de lluvia y el servo del techo son simulados: no vienen en el kit. La lluvia se puede probar con la perilla; el techo solo existe en el juego.

**Necesita saber**

- Si y si… si no (Unidades 5 y 6).
- Filas (Unidad 3).

**Aprende**

- **Partir un trabajo grande en tareas** y probar una a la vez.
- Leer el mensaje de error, arreglar una cosa y volver a probar.
- Bloques: «medir lluvia», «cerrar techo» y «abrir techo» (`techo.write(…)`).

**Practica otra vez**

- Es el repaso de la granja: sensores, decisiones y bucles.
- En los opcionales, función con número, variables, repetir hasta y mensajes.

**Actividades**

- «Aprende»: 3 pantallas, obligatorias.
- Obligatorios (3): fáciles «La tarea que falta» y «Dos errores»; medio «La granja automática».
- Opcionales (2): difícil «Tres lotes, un plan»; extremo «La gran granja».
- Placa de verdad: no hace falta para pasar. Para armarlo: sensor de humedad; sensor de lluvia (simulado); servo del techo (simulado). En los opcionales, además: display de 7 segmentos; sensor de nivel de agua; bomba (simulada); zumbador; un segundo Arduino.

**Cómo saber que lo logró**

- Muestra su lista de tareas y dice cuál ya funciona.
- Cuando falla, dice en qué tarea está el problema.

**Dónde se traban**

- Escribir todo junto y probar al final.
- Equivocarse en el orden entre la última tarea y el cambio de fila.

### Taller 18. Proyecto final con tu kit

> **OJO:** La perilla hace de sensor de humedad. Conviene decirlo para que no busquen otra pieza.

**Necesita saber**

- Si y si… si no (Unidades 5 y 6).
- Perilla (Taller 5), sensor de luz (Taller 6), botón (Taller 4) y notas (Taller 3).
- Una sola luz (Taller 7).

**Aprende**

- **Varias tareas en un mismo «por siempre»**, sin que una estorbe a la otra.
- No trae bloques nuevos: reúne los de antes.

**Practica otra vez**

- Comparar, dos sensores, luces y sonido.
- En los opcionales, recordar un estado, contar y relojes.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Falta el timbre» y «Dos errores»; medio «Invernadero automático».
- Opcionales (2): difícil «Con interruptor»; extremo «Paciencia de jardinero».
- Placa de verdad: no hace falta para pasar. Para armarlo: botón 1; perilla (potenciómetro); zumbador; LDR y resistencia de 10 kΩ; LED verde y amarillo (cada uno con resistencia de 220 Ω). En los opcionales, además: LED rojo con resistencia de 220 Ω.

**Cómo saber que lo logró**

- Señala en su programa dónde empieza y termina cada tarea.
- Muestra el invernadero funcionando en su placa y explica qué hace cada pieza.

**Dónde se traban**

- Meter una tarea dentro de otra.
- Usar «una sola luz», que apaga la luz de la otra tarea.

## Expediciones

Son tres lugares aparte de los 8 puestos y no cuentan para terminar el curso. La Selva se abre al pasar la Unidad 10; la Sabana, al pasar la Selva; y el Pantano, al pasar la Sabana. Cada una tiene una reserva libre que se abre al terminar «Aprende».

### Selva. Coordenadas

> **OJO:** «Recargar» es obligatorio en el medio y ninguna lección lo enseña: solo salía en retos opcionales. Llena la carga, y solo en la base o el campamento.
>
> **OJO:** El sensor de sonido se presenta en una sola pantalla y después solo se usa en los opcionales.

**Necesita saber**

- Todo lo de la Unidad 10: es la que abre la Selva.
- Si (Unidad 5), en «Aprende» y en los opcionales.
- Plano con dos ejes (se enseña aquí; ayuda haberlo visto en matemática).

**Aprende**

- **Coordenadas:** x es cuánto a la derecha, y cuánto hacia el fondo; primero va la x.
- Dar a cada animal su comida y su cuidado.
- Bloques: «ir a x, y», «tomar foto», «dar» y «cuidar».

**Practica otra vez**

- Secuencia.
- En los opcionales, si, mi bloque, variables y display.

**Actividades**

- «Aprende»: 6 pantallas, obligatorias.
- Obligatorios (3): fáciles «Tres fotos» y «Números cruzados»; medio «La ronda de comida».
- Opcionales (2): difícil «¿Quién quiere jugar?»; extremo «El gran censo».
- Placa de verdad: no hace falta para pasar. Lo obligatorio no usa piezas. En los opcionales: sensor de sonido; display de 7 segmentos.

**Cómo saber que lo logró**

- Señala en el suelo una posición que le dictas.
- Dice la posición de un animal sin cruzar los números.

**Dónde se traban**

- Cruzar x con y.
- Quedarse sin comida por no volver al campamento.

### Sabana. Coordenadas con variables

> **OJO:** El difícil usa «avisar» y un sensor de humo que no salen en «Aprende». El sensor de humo es simulado. Es opcional.

**Necesita saber**

- Coordenadas (Selva).
- Variables (Unidad 9).
- Repetir (Unidad 2).

**Aprende**

- **Coordenadas con variables:** el programa calcula adónde ir.
- Encontrar la regla entre una posición y la siguiente.
- Bloque: «ir a (x, y)».

**Practica otra vez**

- Poner, sumar y repetir.
- En los opcionales, un bucle dentro de otro, si, repetir hasta y display.

**Actividades**

- «Aprende»: 5 pantallas, obligatorias.
- Obligatorios (3): fáciles «La fila de gacelas» y «La x que no avanza»; medio «Huellas en diagonal».
- Opcionales (2): difícil «Guardianes del humo»; extremo «Agua para la manada».
- Placa de verdad: no hace falta para pasar. Lo obligatorio no usa piezas. En los opcionales: sensor de humo (simulado); sensor de nivel de agua; bomba (simulada); display de 7 segmentos.

**Cómo saber que lo logró**

- Dice cuánto vale x después de varias vueltas.
- Explica cuánto cambian x y y de un animal al siguiente.

**Dónde se traban**

- Volver a poner x en su valor inicial dentro del bucle.
- Dejar «ir a» fuera del bucle.

### Pantano. Funciones con dos números

> **OJO:** El difícil usa «proteger nido», que no sale en «Aprende». Es opcional.

**Necesita saber**

- Función con número (Unidad 10).
- Coordenadas con variables (Sabana).

**Aprende**

- **Función con dos números:** el mismo trabajo en cualquier posición.
- Bloque: «explorar x, y» (`explorar(3, 2)`).

**Practica otra vez**

- Ir, dar comida, tomar foto y recargar.
- En los opcionales, si, variables y display.

**Actividades**

- «Aprende»: 4 pantallas, obligatorias.
- Obligatorios (3): fáciles «Cuatro visitas» y «Mi bloque al revés»; medio «Reparto en el manglar».
- Opcionales (2): difícil «Sube la marea»; extremo «La gran marea».
- Placa de verdad: no hace falta para pasar. Lo obligatorio no usa piezas. En los opcionales: sensor de nivel de agua; display de 7 segmentos.

**Cómo saber que lo logró**

- Dice qué parte del viaje cambia y qué parte es siempre igual.
- Arregla un error en «mi bloque» una sola vez y explica por qué alcanza.

**Dónde se traban**

- Poner las acciones antes de llegar.
- Cambiar cada visita en vez de cambiar «mi bloque».

## Lugares libres

No tienen ejercicios ni se califican. Sirven para practicar e inventar.

### Mi granja

> **OJO:** usa «mover», «ir a» y «recargar» desde el primer día, y ninguna lección obligatoria de las primeras unidades los enseña. La tarjeta los explica con una lista. «Entregar» se abre al pasar la Unidad 9 y se explica ahí mismo.

**Necesita saber**

- Secuencia (Unidad 1). El juego la deja abierta desde el comienzo, pero antes de esa unidad no se entiende bien.

**Aprende**

- Probar, medir el resultado y mejorar un programa. Un día dura 160 turnos.
- No trae conceptos de programación nuevos.

**Practica otra vez**

- Todo lo visto. Los bloques se van abriendo al pasar unidades: repetir con la 2, filas con la 3, «si» con la 5, «si… si no» y luces con la 6, «y / o» con la 7, «repetir hasta» con la 8, variables con la 9, mi bloque con la 10 y mensajes con la 11.

**Actividades**

- Libre y opcional. Se ganan monedas solo al superar el propio récord; repetir el mismo programa no da más.
- Placa de verdad: no hace falta.

**Cómo saber que lo logró**

- Explica qué cambió en su programa para subir el récord.
- Usa un bloque de la última unidad que pasó.

**Dónde se traban**

- Recoger antes de que la planta madure.
- Quedarse sin semillas o sin agua y no volver a la base.

### Mi kit

> **OJO:** está abierto desde el primer día, pero sus bloques son «si», «si… si no» y «si… y / o», que se enseñan desde la Unidad 5. Conviene dejarlo para después.
>
> **OJO:** los sensores de obstáculos y de inclinación solo aparecen aquí. Ninguna lección los enseña. Tampoco salen antes «si… (botón)» y «pitar».

**Necesita saber**

- Por siempre (Taller 1) y leer un botón (Taller 4).
- Si (Unidad 5) y si… si no (Unidad 6).
- Armar un circuito y subir un programa, si usa la placa (viene de afuera).

**Aprende**

- Hacer que un botón o un sensor de verdad mueva algo en la pantalla.
- Bloques: «si… (botón)» (`digitalRead`), «pitar» (`tone`), «ir a» una planta y «mi mascota».

**Practica otra vez**

- Por siempre, decisiones y sensores.

**Actividades**

- Libre y opcional. Sin placa se usan los controles de la pantalla.
- Con placa: un Arduino con su cable y las piezas que el alumno escoja entre botones, perilla, LDR, humedad del suelo, nivel de agua, DHT11, sonido, obstáculos e inclinación; LED y zumbador para las respuestas. Hace falta Chrome o Edge en una computadora. Esta conexión todavía no se ha probado con una placa real.

**Cómo saber que lo logró**

- Muestra un control inventado por él y dice qué sensor lo activa.
- Explica por qué puso las preguntas en «por siempre».

**Dónde se traban**

- Poner las preguntas en «una vez al iniciar»: el programa termina y ya no mira los sensores.
- No cerrar el monitor serie antes de conectar la placa.

### Mi mesa

**Necesita saber**

- Se abre al terminar «Aprende» del Taller 18, así que ya pasó por casi todo.
- Para que salga bien: si… si no (Unidad 6), variables (Unidad 9) y varias tareas a la vez (Taller 18).

**Aprende**

- Inventar un proyecto propio: qué problema resuelve, qué mide y qué hace.
- Escoger piezas que quepan en el protoboard (30 columnas).
- No trae bloques nuevos: son los de los talleres.

**Practica otra vez**

- Todo lo de los talleres, menos las listas y los mensajes.

**Actividades**

- Libre y opcional. El juego propone ideas: una alarma para la mochila, un semáforo para la puerta, una lámpara automática, un piano de dos teclas o un juego de reflejos.
- Placa de verdad: no es obligatoria, pero la idea es armarlo con el kit. Piezas: LED rojo, amarillo y verde, zumbador, dos botones, perilla y LDR.

**Cómo saber que lo logró**

- Tiene el plan en papel antes de programar.
- Su proyecto hace al menos una tarea completa y puede explicarla.

**Dónde se traban**

- Escoger más piezas de las que caben en el protoboard: el juego avisa.
- Querer quitar una pieza que el programa todavía usa: primero hay que quitar sus bloques.
- Como no se califica, el juego no dice si el proyecto cumple lo que planeó.

## Tabla final

«U» es unidad y «T» es taller. En todas: «Aprende», 3 obligatorios y 2 opcionales.

| Unidad | Necesita | Aprende | Actividades |
|---|---|---|---|
| Unidad 1. Secuencia | Nada de programación | Secuencia | 4 pantallas + 3 + 2 |
| Unidad 2. Repetir | Secuencia (U1) | Repetir con número | 3 pantallas + 3 + 2 |
| Unidad 3. Un bucle dentro de otro | Repetir (U2) | Un bucle dentro de otro | 3 pantallas + 3 + 2 |
| Taller 1. Una vez y por siempre | Secuencia (U1) | setup y loop | 4 pantallas + 3 + 2 |
| Taller 2. Encender y esperar | setup y loop (T1); decimales | Esperar: delay | 4 pantallas + 3 + 2 |
| Taller 3. Sonar | setup y loop (T1); esperar (T2) | Sonar: tone | 4 pantallas + 3 + 2 |
| Unidad 4. Leer un sensor | Repetir (U2); comparar hasta 1023 | Leer un sensor: analogRead | 3 pantallas + 3 + 2 |
| Taller 4. Leer un botón | setup y loop (T1); esperar (T2); notas (T3) | Leer un botón: digitalRead | 4 pantallas + 3 + 2 |
| Taller 5. Regular con la perilla | Sensor 0–1023 (U4); esperar (T2); dividir | Perilla y brillo: analogWrite | 4 pantallas + 3 + 2 |
| Unidad 5. Si: decidir | Sensor (U4); repetir (U2) | Si: if | 3 pantallas + 3 + 2 |
| Taller 6. Comparar números | Si (U5); perilla (T5) | Los seis signos; LDR | 4 pantallas + 3 + 2 |
| Unidad 6. Si… si no: dos caminos | Si (U5); signos (T6) | Si… si no: else | 4 pantallas + 3 + 2 |
| Taller 7. Varios caminos | Si… si no (U6); signos (T6) | Varios caminos: else if | 4 pantallas + 3 + 2 |
| Taller 8. Un si dentro de otro | Si… si no (U6); botón (T4) | Un si dentro de otro | 4 pantallas + 3 + 2 |
| Taller 9. Y: las dos a la vez | Un si dentro de otro (T8); signos (T6) | Y: && | 4 pantallas + 3 + 2 |
| Taller 10. O: con una basta | Y (T9) | O: \|\| | 4 pantallas + 3 + 2 |
| Taller 11. No: al revés | Y (T9); o (T10) | No: ! | 4 pantallas + 3 + 2 |
| Unidad 7. Y, o, no | Y, o, no (T9–T11); si… si no (U6) | Unir preguntas con el DHT11 | 4 pantallas + 3 + 2 |
| Unidad 8. Repetir hasta que | Repetir (U2); preguntas (U5, T6) | Repetir hasta: while | 4 pantallas + 3 + 2 |
| Unidad 9. Variables: guardar y contar | Si… si no (U6); filas (U3) | Variables | 4 pantallas + 3 + 2 |
| Taller 12. Calcular | Variables (U9); brillo (T5); dividir | Calcular | 4 pantallas + 3 + 2 |
| Taller 13. Recordar un estado | Variables (U9); botón (T4) | Recordar un estado | 4 pantallas + 3 + 2 |
| Taller 14. Mi propio bloque | setup y loop (T1); notas (T3); botón (T4) | Mi propio bloque: función | 4 pantallas + 3 + 2 |
| Unidad 10. Mi bloque con número | Mi bloque (T14); filas (U3) | Función con número | 4 pantallas + 3 + 2 |
| Taller 15. Listas | Variables (U9); notas (T3); brillo (T5) | Listas | 4 pantallas + 3 + 2 |
| Taller 16. Tiempo sin parar | Esperar (T2); botón (T4); si (U5) | Tiempo sin parar: millis | 4 pantallas + 3 + 2 |
| Unidad 11. Mensajes: trabajo en equipo | Repetir (U2) | Mensajes entre dos programas | 4 pantallas + 3 + 2 |
| Taller 17. Mensajes entre dos Arduinos | Mensajes (U11); si (U5); una sola luz (T7) | Dos Arduinos: Serial | 4 pantallas + 3 + 2 |
| Unidad 12. Proyecto final: planear y probar | Si… si no (U6); filas (U3) | Planear y probar por partes | 3 pantallas + 3 + 2 |
| Taller 18. Proyecto final con tu kit | Si… si no (U6); sensores (T4–T6) | Proyecto con varias tareas | 4 pantallas + 3 + 2 |
| Selva. Coordenadas | Hasta la Unidad 10 | Coordenadas | 6 pantallas + 3 + 2 |
| Sabana. Coordenadas con variables | Coordenadas (Selva); variables (U9) | Coordenadas con variables | 5 pantallas + 3 + 2 |
| Pantano. Funciones con dos números | Función con número (U10); Sabana | Función con dos números | 4 pantallas + 3 + 2 |
| Mi granja | Unidad 1 | Probar y mejorar un programa | Libre |
| Mi kit | Si (U5) y armar circuitos | Mover el dron con sensores | Libre |
| Mi mesa | «Aprende» del Taller 18 | Inventar un proyecto | Libre |
