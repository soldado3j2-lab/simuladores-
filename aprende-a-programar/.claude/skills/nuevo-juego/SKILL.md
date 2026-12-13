---
name: nuevo-juego
description: Pasos para agregar el videojuego de un curso nuevo (por ejemplo Ciudad Tycoon o Robo Royale) a la app «Aprende a programar». Úsala cuando el profesor pida un juego nuevo o un curso nuevo.
---

# Agregar el juego de un curso

Antes de empezar, lee `CLAUDE.md`, `docs/ARQUITECTURA.md` y la fila del curso en `docs/PLAN.md`.

## 1. Pregunta antes de construir
Al profesor le gusta que le pregunten las dudas primero. Usa 2 a 4 preguntas con opciones y marca una «(Recomendado)». Temas típicos: cómo se ve el juego, cómo son los ataques o el reto, si hay modo batalla o partido, y cómo arrancan las misiones.

## 2. Diseña las misiones (6 a 8)
- **Mundo 1 «Entrenamiento»** con `persist:false`: 2 o 3 misiones con teclado; el código se borra en cada misión.
- **Mundos 2 y 3:** el robot actúa solo (`noKeys:true`, `zone:'robot'`). Cada misión agrega 1 a 3 bloques nuevos (`newBlocks`) de la parte de la ruta que le toca a ese curso.
- Cada misión necesita `goal`, `explain`, `hint` (en español, tuteando al alumno), `chips` y una `sol` que **gane de verdad**.
- Agrega un nivel libre (`free:true`, con `battle:true` si hay rival elegible).

## 3. Código (prefijo propio, por ejemplo `ct_` para Ciudad Tycoon)
1. En `DEFS`: bloques de acción (`cat:'mo'` o `'ac'`), sensores (`bool:true`), reporteros (`rep:true`) y tipos de campo nuevos (agrégalos a `optsFor()` y a la lista de selects de `partsInto()`).
2. Archivo nuevo `src/js/15-<juego>.js` (con `"use strict";` en la primera línea) y su `<script src>` en `src/index.html`, antes de `99-app.js`. Debe contener: `XWORLDS`, `XLEVELS` (y el cálculo de `blocks` acumulados), `XFREE`, el objeto de estado del juego y estas funciones:
   - `xLoad(lv)`: llena `players` con los agentes programables (`{i:0,…,bubble,bubbleT,w,h,held:null,msgs:new Set()}`) y fija `GW`, `lt=0` y `parts=[]`.
   - `*xAct(p,b)`: acciones. Usa `yield` si la acción toma tiempo; si se aplica en cada cuadro, no cedas.
   - `xCond(p,c)` y `xRep(p,r)`.
   - `xUpdate()`: `lt++`, llamar `runPrograms()`, actualizar el mundo, revisar la meta y llamar `xWin()` → `finishLevel(título)`.
   - `xDraw()`: si el estado todavía no se cargó, salir con `return` al inicio; HUD con la meta; superposición «▶ Pulsa Jugar» cuando `!playing&&!won`.
3. Conecta el motor:
   - `execBlock` (default por prefijo), `cond()`, `evalRep()`.
   - `loadLevelWorld` y `loop()`.
   - `robotOf()` + `store.robotX` (inicialización y validación).
   - `GAMES`, `GAME_ORDER` (y quita el juego de `SOON`).
   - Si tiene rivales, `renderMission`.
4. Agrega el juego a `UPD` en `tests/probar_soluciones.py` (la línea `const upd = …`).

## 4. Verifica
- `node --check src/js/15-<juego>.js` y `python build.py`.
- `python tests/probar_soluciones.py <juego> --src` (archivos separados) y sin `--src` (archivo que se entrega).
- `python tests/probar_soluciones.py <juego>`: todas las misiones automáticas deben decir **GANA**.
- Toma capturas del mapa, de una misión y del editor, y revísalas.
- Actualiza `docs/JUEGOS.md`, `docs/PLAN.md` (estado) y la tabla de `CLAUDE.md`.
- Dile al profesor qué misiones probaste de verdad y cuáles tiene que jugar a mano.
