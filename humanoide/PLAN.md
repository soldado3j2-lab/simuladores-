# Humanoide 3D · plan

Estado: **muestra jugable hecha el 31-dic-2026, por revisar con el profesor.** No está en la portada hasta que él lo pida.

## La idea

El profesor programó una vez un humanoide al que se le guardaba la posición y después repetía todas; también se podía hacer por computadora. El juego es eso: enseñar posiciones y repetirlas.

**En qué se diferencia de los otros juegos:** aquí se programa un cuerpo, no una máquina ni un vehículo. El error se ve: si el peso sale del pie, el robot se cae.

## Los cinco retos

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
- Los tobillos se acomodan solos y el robot no gira al caminar.

## Por decidir

1. Mover con la mano y por computadora están juntos. ¿Se quedan así?
2. Guardar en las cuentas y salir en el panel, como los demás juegos.
3. Un concurso de bailes o rutinas entre grupos.
4. Conectar un robot de verdad con servos.
