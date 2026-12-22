# Plan de las lecciones «📘 Aprende» (diciembre 2026)

**Pedido del profesor:** más ejemplos, primero de la vida diaria y después del juego, y una ruta coherente con lo
que los alumnos van aprendiendo.

## Cómo es cada lección

1. **🔙 Lo que ya sabes:** une la lección con la anterior. Solo nombra conceptos que ya se vieron.
2. **Tarjetas de la idea.** Cada tarjeta tiene:
   - la idea en 1 o 2 frases;
   - **🏠 En la vida:** de 2 a 3 ejemplos cotidianos del contexto de los alumnos (colegio, tienda, bus, cocina, fútbol);
   - **🎮 En el juego:** de 1 a 2 ejemplos con una mecánica real de esa isla;
   - **🧩 Así se programa:** los bloques del ejemplo, cuando hace falta.
3. **➡️ Lo que viene:** anuncia la isla siguiente.
4. Después siguen las pestañas Pruébalo, Ejercicios con bloques, Test y Al juego.

## Ejercicios con bloques: 5 por lección, de fácil a extremo

| Nivel | Qué pide |
|---|---|
| 🟢 Fácil | el concepto solo, con un ejemplo directo |
| 🟡 Medio | el concepto en un caso nuevo |
| 🟠 Difícil | el concepto con un límite (máximo de bloques, tiempo justo) o con algo al azar |
| 🔴 Muy difícil | el concepto doble (un bucle dentro de otro, un si dentro de otro, y/o/no juntos) |
| 🔥 Extremo | todo lo de la isla junto, al azar o con el mínimo de bloques |

Los ejercicios con azar (rocas, puertas, gemas o la pared cambian cada vez) obligan a usar sensores en lugar de memorizar.

**Regla de coherencia:** los bloques y ejemplos de una lección solo usan conceptos de esa lección o de las anteriores.
Por ejemplo, la Fábrica no usa «no», porque «no» se aprende en el Taller.

## La ruta

| # | Isla | Concepto | Viene de | Ejemplos del juego |
|---|---|---|---|---|
| 1 | Pradera | Eventos, secuencia y parámetros | (inicio) | tecla → saltar; puerta parlante 💬; llave y puerta con candado 🔒; fuerza del salto |
| 2 | Cueva | Estados, esperar y mensajes | Eventos y secuencia | linterna y batería; puente de cristal; control remoto entre robots |
| 3 | Hielo | Bucles (repetir y por siempre) | Secuencia y esperar | hielo resbaloso; escalera de hielo; tormenta de nieve; pingüino |
| 4 | Fábrica | Sensores, si y si/no | Por siempre | láser al azar → escudo; ¿tocando el suelo?; mando de pocos botones |
| 5 | Taller | y, o, no y tabla de verdad | «si» con una pregunta | puerta de dos botones; guardia NPC; borde |
| 6 | Desierto | Repetir hasta que y algoritmos | Bucles + preguntas | paredes de distinto alto; trepar |
| 7 | Neón | Variables, operaciones y comparaciones | Preguntas de sí o no | gemas; energía; puertas con código 🔢; monitor |
| 8 | Cielo | Bloques propios con parámetros | Todo lo anterior | esquivar; portal; súper salto con valor; control pequeño |

El contenido está en `LECCIONES` (`src/js/43-aprende.js`), en los campos `antes`, `luego` y, en cada tarjeta, `vida` y `juego`.
La ficha impresa (`python tools/fichas.py`) muestra lo mismo.

## Aprende de 10.º (Brawl Bots)

Desde diciembre 2026 hay un segundo juego de lecciones: `LECCIONES_BR` en `src/js/46-aprende-brawl.js` (mismo formato; `juego:'brawl'`, `corto`, `icono` y `cab` en lugar de la isla). 5 lecciones (distancia, energía, mensajes, estados, bloques propios), 4 ejercicios con bloques cada una (`BAPR`, se juegan en la arena de Brawl). Se abre con «📘 Aprende» en el mapa de Brawl. Detalle en `docs/JUEGOS.md` (Brawl, punto 11).

## Aprende de 9.º (Cocina Bot)

Desde diciembre 2026: `LECCIONES_CO` en `src/js/48-aprende-cocina.js`, mismo formato. 7 lecciones (coordenadas, bucles anidados, variables, operaciones, mensajes y lógica, repetir hasta que, bloques propios con valor) con 4 ejercicios cada una (`KAPR`, se juegan en la cocina). Para agregar otro juego con lecciones: una línea en `APR_JUEGOS` (`43-aprende.js`) y otra en `BX_JUEGOS` (`46-aprende-brawl.js`). Detalle en `docs/JUEGOS.md` (Cocina Bot).

## Para después (si el profesor lo pide)

- Una pregunta del Test por lección que pase de un ejemplo de la vida a uno del juego.
- Una lección 0, «¿Qué es programar?», con la secuencia de un robot humano en el aula.
