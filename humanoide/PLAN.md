# Robots que repiten · plan

Estado: **el Humanoide le gustó al profesor (31-dic-2026). Pidió otros más sencillos: Rodo, Colibrí y Oruga están hechos, por revisar.** En la portada desde el 31-dic-2026, a pedido suyo.

## La idea

El profesor programó una vez un humanoide al que se le guardaba la posición y después repetía todas; también se podía hacer por computadora. El juego es eso: enseñar posiciones y repetirlas.

**En qué se diferencia de los otros juegos:** aquí se programa un cuerpo, no una máquina ni un vehículo. El error se ve: si el peso sale del pie, el robot se cae.

## Los robots sencillos

| Robot | Reto 1 | Reto 2 | Reto 3 |
|---|---|---|---|
| Rodo, rueda | las tres banderas: orden | la pelota a la caja: pinza y elevador | cada color a su caja: repetir y decidir |
| Colibrí, vuela | los tres aros: orden y altura | la entrega: gancho y obstáculo | las plantas con sed: decidir con un sensor |
| Oruga, se arrastra | el primer paso: qué punta se pega | hasta la hoja: repetir el paso | debajo del puente: dos pasos distintos |

## El Humanoide

| # | Reto | Qué se aprende |
|---|---|---|
| 1 | ¡Presente! | guardar posiciones, orden y esperar |
| 2 | El saludo | repetir, para no poner lo mismo muchas veces |
| 3 | En un solo pie | equilibrio y pensar el orden de los pasos |
| 4 | Lleva las cajas | una secuencia larga y esperar a un sensor |
| 5 | El que recibe | decidir con dos sensores, por siempre |

Después viene el modo libre: bailes, rutinas, caminar.

## Qué es real y qué está simplificado

- Los servos van de 0 a 180 grados y no pasan de 300 grados por segundo. El código Arduino usa la placa PCA9685, que maneja 16.
- El equilibrio mira si el peso cae dentro de los pies. No cuenta el impulso de un movimiento brusco.
- Las ruedas de Rodo van para todos lados, como las mecanum. En estos tres, el código usa `irA()` como función ya hecha.
- Los tobillos se acomodan solos y el robot no gira al caminar.

## Por decidir

1. **Que trabajen juntos** (idea del profesor para el futuro): por ejemplo, Colibrí baja el paquete, Rodo lo lleva y el Humanoide lo recibe, con avisos entre ellos.
2. Mover con la mano y por computadora están juntos. ¿Se quedan así?
3. Guardar en las cuentas y salir en el panel, como los demás juegos.
4. Un concurso de bailes o rutinas entre grupos.
5. Conectar un robot de verdad con servos.
