# Revisión de calidad — Aprende a programar (diciembre 2026)

Revisión hecha con las skills `review-game`, `accessibility`, `game-ui-ux`, `frontend-design` y `find-animation-opportunities`, más pruebas reales en Chromium (PC 1366×768 y celular 390×844) y un análisis automático con axe-core.

## Resumen

| Área | Nota | Comentario |
|---|---|---|
| Arquitectura | 3/6 | Estado y configuración centralizados, pero todo son variables globales y el bucle elige el juego con una cadena de `?:` |
| Rendimiento | 2/5 | **No usa delta time**: el juego va más rápido en monitores de 120/144 Hz |
| Calidad de código | 3/4 | Archivos con una responsabilidad clara, `localStorage` protegido; falta proteger el bucle principal |
| Accesibilidad (axe) | Buena | 0 errores graves; solo faltan zonas (`<main>`) y un `<h1>` en la pantalla de misión |
| Errores en consola | 0 | Ni en PC ni en celular |
| «Monetización» | No aplica | Es un juego educativo sin internet; el equivalente (puntos, sesiones, ranking por equipo) ya existe |

## Prioridad alta (afecta el juego)

1. **Velocidad según el monitor.** `99-app.js` llama `update()` una vez por fotograma sin medir el tiempo. A 60 Hz va bien, pero en un monitor de 144 Hz todo (saltos, enemigos, temporizadores) va 2,4 veces más rápido, y las misiones cronometradas se vuelven imposibles. **Arreglo:** paso fijo con acumulador (`acc += dt; while (acc >= 1/60) { update(); acc -= 1/60 }`), con `dt` limitado a 0,1 s para que el juego no salte al volver de otra pestaña.
2. **Un error congela el juego para siempre.** Si `update()` o `draw()` lanzan una excepción, `requestAnimationFrame(loop)` nunca se vuelve a llamar. **Arreglo:** poner `requestAnimationFrame` al inicio de `loop`, o envolver el cuerpo en `try/catch` y mostrar un mensaje («Algo falló, pulsa Reiniciar»).
3. **Temblor de pantalla sin opción para desactivarlo.** No hay `prefers-reduced-motion` en ningún archivo. A algunos alumnos el temblor (`shakeAmt`) y los destellos les marean. **Arreglo:** respetar `prefers-reduced-motion` y poner un interruptor «Efectos suaves».

## Prioridad media (visual y uso)

4. **Celular: encabezado del mapa.** El botón «← Mundos» tapa la etiqueta «Mundo 1», y «🧪 Modo libre» queda fuera de la pantalla. Conviene pasar el botón debajo del título o hacerlo solo un icono en pantallas angostas.
5. **Celular: orden de la pantalla de misión.** El editor de bloques queda debajo de todo: hay que bajar mucho para programar. Conviene usar pestañas «Bloques / Juego» o un botón flotante para cambiar.
6. **Botones pequeños.** «Borrar todo» mide 28 px de alto y los de la barra superior 38 px. Lo recomendado para dedos y para la vista es 44 px.
7. **Tarjetas bloqueadas poco legibles.** `opacity:.5` + `grayscale` deja el texto verde con poco contraste. Mejor bajar solo la saturación del icono y mantener el título legible, para que el alumno sepa qué viene.
8. **«Borrar todo» sin confirmación ni deshacer.** Un clic sin querer borra el programa. Lo ideal: confirmar o mostrar «Deshacer» unos segundos.

## Oportunidades de animación (con moderación)

- Bloque que **encaja**: pequeño rebote (escala 1 → 1,04 → 1, 120 ms) y un sonido «clic». Es lo que más se usa y le da sensación de respuesta.
- **Bloque activo resaltado** mientras se ejecuta (si no existe ya en todos los juegos): enseña a seguir el programa.
- Al ganar: las estrellas conseguidas entran una a una (escala con rebote, 80 ms de separación).
- Desbloqueo de la siguiente misión: la tarjeta pasa de gris a color con un brillo al volver al mapa.
- **No animar:** paleta, menús y textos de la misión (se usan muchas veces y la animación cansaría).

## Accesibilidad (axe-core)

- Envolver el contenido de cada `<section class="screen">` en `<main>` (o darle `role="main"` a la sección activa).
- En la pantalla de misión, convertir el título (`#lvTitle`) en `<h1>`.
- Los bloques solo se arrastran con ratón o con el dedo. Para más adelante: permitir añadir un bloque con Enter desde la paleta.

## Lo que ya funciona bien

- Un solo HTML sin internet, sin errores en consola, con pruebas automáticas de cada misión.
- Diseño visual coherente: paleta oscura con acentos de color por mundo, buena tipografía, tarjetas con vista previa del juego.
- Misión clara: objetivo, explicación y «Bloque nuevo» destacados; mensaje «Pulsa Jugar» sobre el canvas.
- Etiqueta «NUEVO» en los bloques recién aprendidos: muy buena pedagogía.
- Escala con `devicePixelRatio` (el canvas se ve nítido).
- Datos de menores bien tratados (hash con sal, `esc()`, sin correo ni fotos).
