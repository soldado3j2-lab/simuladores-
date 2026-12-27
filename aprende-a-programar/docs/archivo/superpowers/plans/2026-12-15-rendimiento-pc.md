# Plan: el juego va «lagueado» en la compu (no en el celular)

Hecho con las skills `systematic-debugging`, `writing-plans` y `verification-before-completion` (obra/superpowers).

## Lo que se midió (fase 1: causa real)

| Medida | Resultado |
|---|---|
| Tiempo de JS por cuadro (actualizar + dibujar), nivel p1 | 0,7 ms: el código del juego no es lento |
| Quitar filtros, máscaras y sombras de la interfaz | sin cambio: no son la causa |
| Teclado (repetición de tecla) | no aplica: el motor lee teclas sostenidas |
| Trabajo del navegador para pintar la pantalla (modo sin tarjeta de video) | 9,2 ms por cuadro en 1920×1080 · 5,5 ms en 1366×768 · 1,9 ms en celular |
| Compu 8 veces más lenta | 53 cuadros/s y el juego da **53 pasos/s** en vez de 60 |

**Causa:** `loop()` en `99-app.js` hace **un paso del juego por cada cuadro** que pinta el navegador. Si la compu no llega a 60 cuadros por segundo (pantalla grande, PC del laboratorio sin aceleración por hardware), el juego entero va en cámara lenta y a tirones. En un monitor de 144 Hz pasa lo contrario: va 2,4 veces más rápido.

## Tareas

- [x] **T1. Paso fijo.** `loop()` mide el tiempo real y hace los pasos que tocan (60 por segundo, máximo 4 por cuadro para no trabarse) y después dibuja una vez. `frame` avanza con los pasos, así las animaciones también van a la misma velocidad en cualquier compu. Si no tocó ningún paso (monitor de 120 o 144 Hz), no vuelve a dibujar lo mismo.
  Prueba en `probar_progreso.py`: con cuadros de 30 Hz, 60 Hz y 144 Hz simulados, el juego da unos 60 pasos por segundo.
- [x] **T2. Verificar.** Las 6 pruebas en 0. Volver a medir con la compu 8 veces más lenta: 60 pasos/s.
- [x] **T3. Consejo para el laboratorio.** En Chrome: Configuración → Sistema → «Usar aceleración de gráficos cuando esté disponible» encendido.

## Resultado (verificado)

- La prueba nueva falla con el código viejo (a 30 Hz: 30 pasos/s; a 144 Hz: 144) y pasa con el nuevo (60 pasos/s en todos).
- Compu 8 veces más lenta en 1920×1080: la pantalla pinta 48 cuadros/s y el juego da 60,5 pasos/s (antes 53 de 53).
- Las 6 pruebas y los 6 juegos en 0 fallos.
