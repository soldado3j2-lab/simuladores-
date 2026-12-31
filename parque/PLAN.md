# Parque de diversiones 3D · plan

Estado: **propuesta del 31-dic-2026, falta que el profesor la apruebe.** Todavía no hay nada construido. Aquí no van soluciones: el repositorio es público.

## 1. La idea

El alumno recibe un terreno vacío con una boletería y lo convierte en un parque. Compra juegos mecánicos, los pone donde quiere y **programa cada uno**.
Los visitantes llegan, hacen fila, se suben, y salen contentos o mareados según cómo quedó el programa. Gana quien más dinero hace en un turno.

**En qué se diferencia de la Fábrica:** allá se mueven productos por una cinta. Aquí se mueven **personas**, y casi todo depende del **tiempo**:
acelerar suave, frenar a tiempo, no hacer esperar y manejar varias cosas a la vez. No hay cintas ni cajas.

**El error se ve en la pantalla:** freno brusco, gente mareada · puerta abierta al arrancar, el juego se bloquea · vuelta muy lenta, la fila se va.
Nadie se lastima: el juego siempre se detiene solo antes de un accidente, y eso cuesta dinero.

## 2. Las cinco atracciones

Cinco atracciones con **5 ejercicios cada una como máximo**, sin repetidos. Cada atracción pide programar más que la anterior.

| # | Atracción | Qué se programa | Concepto principal | Sensores y salidas |
|---|---|---|---|---|
| 1 | **Carrusel** | Abrir la puerta, dejar subir, cerrar, girar, frenar y dejar bajar | Secuencia, repetir, y subir la velocidad poco a poco con una variable | Botón de marcha, luces, timbre |
| 2 | **Rueda moscovita** | Parar cada cabina justo en la plataforma y repartir el peso | Esperar hasta que un sensor avise, contar, si… si no | Sensor de cabina, sensor de peso, display |
| 3 | **Barco pirata** | Empujar en el momento justo para que suba más, sin pasarse del límite | Comparar lecturas, «y / o», bloques propios con números | Sensor de ángulo, motor en dos sentidos, freno |
| 4 | **Montaña rusa** | Subir el tren, soltarlo, frenarlo y mandar el segundo sin que se alcancen | Estados: cada tramo está libre u ocupado; avisos entre tramos | Sensor en cada tramo, cadena, frenos |
| 5 | **Show nocturno** | Luces, chorros de agua y música a la vez, siguiendo una coreografía | Varias cosas a la vez sin detener el programa (`millis`), listas | Luz ambiente, sonido, luces, bombas |

### Cómo sube la dificultad dentro de una atracción

Ejemplo con la rueda moscovita:

1. **Fácil.** Sube a una persona: girar, esperar al sensor y parar.
2. **Fácil.** El programa para tarde y la cabina queda torcida. Hay que corregirlo.
3. **Medio.** Llenar las ocho cabinas con un repetir y contar a los pasajeros.
4. **Difícil ★.** Llega gente cuando quiere: si no hay nadie en la fila, no se para.
5. **Extremo ★★.** Repartir el peso para que la rueda no se cargue de un lado.

Se pasa con los fáciles y el medio; los otros dos son opcionales.

## 3. «Mi parque»

- **El dinero es solo de aquí.** En los ejercicios todo está desbloqueado.
- **Dos llaves para crecer:** pasar una atracción la **abre**, y el dinero la **compra**.
- **Visitantes distintos:** los niños prefieren lo suave, los jóvenes lo fuerte y las familias no quieren fila. No hay un solo parque perfecto.
- **Turnos de 2 minutos**, del día a la noche. Cada atracción informa cuánta gente subió, cuánta se fue de la fila y cuánta salió mareada.
- **La competencia es por el mejor turno**, con un código de parque para comparar todo el curso, como en la Fábrica.
- **Mejoras que retan al programa:** un motor más rápido gana más, pero un programa que solo usa `esperar` empieza a frenar mal.

### Dos maneras, con precios distintos

| Atracción | Fácil y cara | Barata y programada |
|---|---|---|
| Carrusel | Automático: un bloque por vuelta, siempre igual | Motor, puerta y luces por separado: el alumno decide la velocidad |
| Rueda moscovita | Con operador: para sola en cada cabina, lenta | Con sensores: atiende solo las cabinas que hacen falta |
| Barco pirata | Tres programas ya hechos | Se empuja a mano con el sensor de ángulo: más alto, más boletos |
| Montaña rusa | Un solo tren | Dos o tres trenes, si el programa cuida los tramos |
| Show nocturno | Show grabado | Coreografía propia: mientras más sincronizada, más gente la ve |

## 4. Cómo se ve

- Maqueta 3D que se gira, como la Fábrica, con **identidad propia**: feria al atardecer que de noche se llena de focos.
- Ambiente del Ecuador: montañas al fondo, puestos de espumilla, helados de paila y algodón de azúcar, y banda de pueblo.
- Los visitantes son figuras simples con una carita que muestra cómo se sienten.
- Navegación y bloques iguales a los de Code Island (`comun/`). En la página no se escribe para qué curso es.

## 5. El kit de verdad

Opcional, con una sola placa y el mismo programa puente de la Fábrica: un botón real arranca el carrusel, la perilla cambia la velocidad, el sensor de luz
enciende el parque al taparlo, y LED y zumbador siguen el show. **Sin kit se puede ganar todo.**

## 6. Cómo se construye

- Carpeta `parque/`, un solo HTML sin internet y enlace corto. No cambia los otros juegos.
- Se aprovecha de la Fábrica: editor de bloques, código maestro, páginas, sonidos, competencia y conexión USB.
- Es nuevo: el movimiento de cada juego mecánico, los visitantes con sus filas y su ánimo, y los modelos 3D.
- Un solo código maestro liviano, sin simular la electrónica. Hay un límite de visitantes a la vista, y se mide la velocidad con el parque lleno desde la entrega 1.
- Pruebas automáticas: cada ejercicio se gana con su solución y no se gana sin el concepto. Las soluciones quedan privadas.

| Entrega | Qué trae |
|---|---|
| 1 | Terreno, visitantes, dinero y **el carrusel completo**, para ver si el estilo gusta antes de seguir |
| 2 | Rueda moscovita y barco pirata |
| 3 | Montaña rusa |
| 4 | Show nocturno, kit, competencia y proyecto final con diploma |

Después de cada entrega el profesor la juega y dice qué cambiar. No se pone en la portada hasta que él lo pida.

## 7. Por decidir

1. **El recorrido de la montaña rusa:** ¿ya viene hecho, o el alumno lo dibuja por partes? Propuesta: viene hecho en los ejercicios y se arma por partes en «Mi parque».
2. **El punto de partida:** ¿desde cero, o para alumnos que ya programaron con bloques? Propuesta: el carrusel empieza desde cero y se avanza rápido.
3. **El nombre.** Propuesta: «Parque 3D».
