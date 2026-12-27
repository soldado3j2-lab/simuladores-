# Robo Misiones · juego 1 de 8.º: plan de trabajo

> **Para agentes:** sub-skill necesaria: superpowers:subagent-driven-development o superpowers:executing-plans, tarea por tarea. Los pasos usan casillas `- [ ]`.

**Meta:** convertir Robo Misiones en un juego solo de teclado, donde cada misión de Cueva, Hielo y Fábrica pide programar una habilidad nueva. Las 4 misiones automáticas pasan a un «juego 2» y se agrega un registro de imágenes SVG.

**Arquitectura:**
- Se amplía el motor de plataformas que ya existe (`10-motor.js` y `11-dibujo.js`) con 5 bloques de habilidad y un tile nuevo, el «techo bajo».
- Las misiones nuevas van en `02-misiones.js`, junto a las que ya existen.
- El juego 2 es otra entrada en `GAMES` que reutiliza el mismo motor.
- La prueba automática aprende a reproducir grabaciones de teclas (`demo`).

**Tecnología:** JS clásico en el navegador (sin módulos), Canvas 2D, Python + Playwright para las pruebas y `build.py` para unir todo.

**Diseño que implementa:** `docs/archivo/superpowers/specs/2026-12-13-robo-misiones-juego1-design.md`

## Restricciones globales
- Un solo HTML que funciona sin internet (`python build.py`). Scripts clásicos; cada archivo de `src/js/` empieza con `"use strict";`.
- Los IDs que ya existen no cambian. Los IDs nuevos son c2, c4, c5, h2, h4, f2, f4 y f5.
- `localStorage['robomisiones_v1']` siempre va dentro de `try/catch`. Los campos nuevos se inicializan si faltan.
- Textos en español de Ecuador, tuteando al alumno. Sin violencia.
- El juego 1 no tiene misiones con `noKeys`.
- Después de cada tarea, `python tests/probar_soluciones.py` y `python tests/probar_soluciones.py --src` terminan con «fallan: 0».

## En qué fijarse al revisar
1. **Alumno con progreso viejo** (tenía m9, c3, m11 y f3 completadas, y tal vez m10): las misiones que ya ganó se ven abiertas y completadas. No aparecen bloqueadas ni se pierden. → prueba en la tarea 2.
2. **Mantener presionada ↑ no hace el doble salto sola:** hace falta soltar y volver a presionar. → prueba en la tarea 6.
3. **Levantarse bajo un techo bajo:** el robot no atraviesa el techo ni queda trabado. Sigue agachado hasta tener espacio. → prueba en la tarea 3.
4. **El escudo no protege de la lava, los pinchos ni las caídas,** solo de los láseres, las rocas y los disparos. → prueba en la tarea 7.
5. **El jugador 2 en el modo libre** puede usar todas las habilidades nuevas, y sus imágenes salen en naranja. → pruebas en las tareas 7 y 10.

---

### Tarea 1: la prueba automática reproduce grabaciones de teclas

**Archivos:**
- Modificar: `src/js/10-motor.js`, para agregar `pressKey(code)`, `releaseKey(code)` y `keyPressT`, y hacer que los eventos `keydown` y `keyup` los usen.
- Modificar: `tests/probar_soluciones.py`

**Interfaces:**
- Produce:
  - `pressKey(code:string):void`: agrega la tecla a `keysDown` y, si no estaba presionada, guarda `keyPressT[code]=lt`.
  - `releaseKey(code:string):void`.
  - Campos de misión:
    - `demo:[['ArrowRight',40],['ArrowRight+ArrowUp',12],['',20],…]`: cada tramo mantiene presionadas esas teclas (unidas con `+`) durante N cuadros; `''` significa ninguna tecla.
    - `cheat:[[pila,…]]`: una solución sin la habilidad nueva. Con la misma `demo`, **no** debe ganar.
- Resultados nuevos de la prueba:
  - `GANA (demo)`.
  - `sin habilidad: no gana ✓`, que es lo esperado.
  - `ERROR: gana sin la habilidad`, que cuenta como fallo.

- [ ] **Paso 1:** agregar a la página de prueba (`JS` en `probar_soluciones.py`) una rama: si `lv.demo` existe, cargar `lv.sol`, `openLevel` y `startGame`, recorrer los tramos con `pressKey` y `releaseKey`, y llamar a `update()` en cada cuadro hasta que `won` sea verdadero. Si existe `lv.cheat`, repetir con `cheat` y esperar que no gane. Las misiones con `demo` dejan de salir como «manual».
- [ ] **Paso 2:** agregar una `demo` de prueba a **m1** (`[['ArrowRight',260]]`) y un `cheat` (`[[S(B('tecla',{key:'ArrowLeft'}),B('mover',{n:5}))]]`). Correr `python tests/probar_soluciones.py robo`. Debe salir `m1 GANA (demo) · sin habilidad: no gana ✓`.
- [ ] **Paso 3:** cambiar los eventos de teclado para que usen `pressKey` y `releaseKey`, y confirmar que la suite completa sigue en «fallan: 0».
- [ ] **Paso 4:** commit «Pruebas: grabaciones de teclas para misiones manuales».

### Tarea 2: el juego 2 de 8.º y no perder el progreso de los alumnos

**Archivos:**
- Modificar: `src/js/02-misiones.js`, para sacar m9, c3, m11 y f3 de `LEVELS` y moverlas a `LEVELS2`.
- Modificar: `03-almacenamiento.js` (`store.robot2`), `04-estado.js` (`robotOf`), `05-pantallas.js` (`isUnlocked`) y `99-app.js` (`GAMES.robo2` y `GAME_ORDER`).
- Modificar: la prueba, para que trate `GAME==='robo2'` con `update`.

**Interfaces:**
- Produce:
  - `GAMES.robo2={id:'robo2',name:'Robo Misiones 2 · Piloto automático',grade:'8.º EGB',tag:'Juego 2',levels:LEVELS2,worlds:WORLDS,free:FREE2}`. `FREE2` es la copia de `FREE` con `id:'libre2'`.
  - `robotOf()` devuelve `store.robot2` cuando `GAME==='robo2'`.
  - `isUnlocked(i)` también es verdadero cuando `store.done[GL()[i].id]`.
- Las tarjetas de la portada muestran `tag` cuando existe. Con el mismo curso, el orden es: juego 1 y después juego 2.

- [ ] **Paso 1 (prueba que falla):** en una prueba de Playwright, `tests/probar_progreso.py`, crear `store.done={c1:true,m9:true,c3:true,b2:true,h1:true,m10:true}`, abrir el mapa de `robo` y comprobar que la tarjeta de m10 **no** tiene la clase `locked` y sí tiene `done`. En `robo2`, comprobar que m9 y c3 aparecen como completadas.
- [ ] **Paso 2:** implementar. `LEVELS2` calcula su paleta igual que `LEVELS` (`blocks` acumulados), pero empieza con los bloques de la Pradera.
- [ ] **Paso 3:** correr `probar_progreso.py` y la suite completa. Deben pasar, y m9, c3, m11 y f3 tienen que salir **GANA** bajo `robo2`.
- [ ] **Paso 4:** commit.

### Tarea 3: agacharse, el techo bajo y la misión c2 «Túnel bajo»

**Archivos:** `01-configuracion.js` (DEFS), `10-motor.js`, `11-dibujo.js` y `02-misiones.js`

**Interfaces:**
- Produce:
  - El bloque `agachar:{cat:'mo',parts:['agacharse']}`, que activa `p.crouchReq=true` en ese cuadro. `runPrograms` lo vuelve a `false` en cada cuadro, igual que `p.dx`.
  - El tile `'n'` («techo bajo»): es sólido solo en el rectángulo `{x:c*T,y:r*T,w:T,h:16}`.
  - El robot agachado mide `h=20`, con los pies en el mismo lugar, y se mueve con `|dx|≤2.5`.
  - `p.crouch` se queda en `true` mientras no haya espacio para levantarse (`rectSolid` con la altura de 34).

- [ ] **Paso 1:** misión c2 con su `map`, `sol` (los controles de la Pradera + «al presionar ↓: agacharse»), una `demo` que cruza 4 casillas de techo bajo hasta la bandera, y un `cheat` igual a la `sol` sin la pila de agacharse. Insertarla después de c1. Correr la prueba: debe fallar porque el bloque no existe.
- [ ] **Paso 2:** implementar el bloque, la física y el tile. Dibujarlo con código: pose agachada y techo de roca con estalactitas.
- [ ] **Paso 3 (en qué fijarse, punto 3):** agregar a c2 un tramo de `demo` que suelta ↓ en medio del túnel. El robot no debe atravesar el techo y la demo debe seguir ganando.
- [ ] **Paso 4:** correr la prueba. Debe salir `c2 GANA (demo) · sin habilidad: no gana ✓`. Después, commit.

### Tarea 4: la linterna y la misión c4 «Sin luz»

**Interfaces:**
- Produce:
  - El bloque `linterna:{cat:'ac',parts:['encender / apagar linterna 🔦']}`: cambia `p.lamp`, con una espera de 20 cuadros (`p.cdL`) entre cambios.
  - En las misiones con `lamp:true`, `drawDark` usa un radio de 30 alrededor del robot si `!p.lamp`, y de 150 si la linterna está encendida.
  - Con `lamp:true`, un pincho que no está iluminado no se dibuja.
- [ ] **Paso 1:** misión c4 con `dark:true,lamp:true`. El mapa tiene pinchos y huecos que hay que saltar en momentos precisos. La `demo` y la `sol` usan «al presionar L: encender / apagar linterna».
  - Aquí la `cheat` no sirve: la oscuridad no cambia lo que pasa en el juego, solo lo que se ve, y la demo gana igual con o sin linterna.
  - Por eso se agrega `needsDraw:true` y un chequeo propio: después de presionar L, el píxel del canvas que está 100 px delante del robot es más claro que antes (comparar `getImageData`).
- [ ] **Paso 2:** implementar, correr la prueba (c4 GANA y el chequeo de luz pasa) y hacer commit.

### Tarea 5: correr y la misión c5 «¡Corre!»

**Interfaces:**
- Produce: el objeto `chaser` en `loadWorld`, que viene de `lv.chaser:{speed:6.2,startDelay:60}`. Es una roca gigante que avanza desde el borde izquierdo y apaga al robot si lo alcanza; la misión se reinicia con la roca de vuelta en su inicio.
- [ ] **Paso 1:** misión c5 con su mapa (largo, unas 40 casillas) y la `sol`: controles + «al presionar Shift izq.: mover 9». La `demo` mantiene Shift + →. El `cheat` es la misma solución con «Shift: mover 5».
- [ ] **Paso 2:** implementar `chaser` (con su dibujo hecho con código). Calibrar `speed` para que con `mover 9` se gane y con `mover 5` no. La prueba debe mostrar los dos resultados.
- [ ] **Paso 3:** commit.

### Tarea 6: impulso (h2) y doble salto (h4)

**Interfaces:**
- Produce el bloque `dsalto:{cat:'mo',parts:['doble salto con fuerza',{k:'n',type:'num',def:10}]}`. Funciona solo si se cumplen tres cosas:
  1. `!p.onGround`;
  2. `!p.djUsed`;
  3. hay alguna tecla en `keysDown` con `keyPressT[k] > p.jumpT`, donde `p.jumpT=lt` se guarda cuando `saltar` despega del suelo.
- `p.djUsed` vuelve a `false` cuando el robot toca el suelo.
- [ ] **Paso 1:** misión h2. La `sol` agrega «al presionar D: repetir 6 · mover 20». El mapa tiene huecos de 3 casillas con techo bajo (`n`). El `cheat` cambia D por «mover 9». La demo tiene que ganar y el cheat no.
- [ ] **Paso 2:** misión h4. La `sol` usa «al presionar ↑: si ¿tocando el suelo? saltar 12, si no, doble salto 11». El mapa tiene un muro de 4 casillas. La `demo` presiona ↑, suelta durante 6 cuadros y vuelve a presionar. El `cheat` no tiene el si/si no.
- [ ] **Paso 3 (en qué fijarse, punto 2):** agregar una `demo` alternativa, `demoHold`, que mantiene ↑ sin soltar. Con la `sol`, **no** debe ganar. La prueba lo comprueba y muestra `mantener no sirve ✓`.
- [ ] **Paso 4:** implementar, correr la prueba y hacer commit.

### Tarea 7: escudo (f2), planear (f4) y prueba final (f5)

**Interfaces:**
- Produce:
  - El bloque `escudo:{cat:'ac',parts:['escudo 🛡️']}`: en ese cuadro, `p.shield=true` y `p.dx=0`. `killPlayer(p,cause)` recibe ahora la causa: `'laser'|'roca'|'disparo'|'lava'|'pinchos'|'caida'|'agua'|'slime'|'jefe'`. Con el escudo se ignoran `'laser'`, `'roca'` y `'disparo'`.
  - El bloque `planear:{cat:'mo',parts:['planear 🪂']}`: si `!p.onGround && p.vy>1.5`, entonces `p.vy=1.5`.
- [ ] **Paso 1 (prueba que falla, en qué fijarse, punto 4):** en `tests/probar_progreso.py`, poner un jugador con `p.shield=true` sobre lava y comprobar que vuelve a su punto de inicio (`p.x===p.sx`).
- [ ] **Paso 2:** misión f2, con láseres sin pausa (una variante de `Z` con `lv.laserAlways:true`). Misión f4, con un lago de lava de 7 casillas. Misión f5, un nivel largo con techo bajo, hueco con impulso, muro con doble salto, láseres con escudo y lava planeando, sin bloques nuevos. Cada una con su `demo`; f2 y f4 con su `cheat`.
- [ ] **Paso 3 (en qué fijarse, punto 5):** en el modo libre, con 2 jugadores, `FREE.blocks` pasa a ser la unión de los `newBlocks` de `LEVELS`. Hoy es `ORDER.slice()` y por eso muestra 83 bloques, incluidos los de Huerto, Brawl y Fútbol, que aquí no hacen nada. Comprobar con `probar_progreso.py` que los 5 bloques nuevos están en `FREE.blocks` y que ninguno empieza con `h_`, `b_`, `fu_` o `ct_`.
- [ ] **Paso 4:** implementar, correr la prueba y hacer commit.

### Tarea 8: jefes ajustados

**Archivos:** `10-motor.js` (`updateBoss`) y `02-misiones.js` (los `hint` y `explain` de b2, b3 y b4)

- [ ] **Paso 1:** **Topo:** sus terrones van rectos a la altura de la cabeza (`y = suelo − 30`). Le pegan a un robot de pie, pero no a uno agachado. Prueba en `probar_progreso.py`: un terrón contra un robot agachado no llama a `killPlayer`.
- [ ] **Paso 2:** **Yeti:** solo queda aturdido si choca con la pared **mientras el robot está en el aire, por encima de él** (saltado con doble salto). Si el robot huye por el suelo, el Yeti frena antes del muro. Prueba: con la simulación de la embestida y `p.y` por encima del Yeti, queda aturdido; con el robot en el suelo, no.
- [ ] **Paso 3:** **Mecha X:** el láser de barrido no tiene huecos (solo se aguanta con el escudo) y el núcleo se abre después del barrido. Prueba: un robot con escudo atravesado por el barrido no se apaga.
- [ ] **Paso 4:** los jefes se siguen jugando a mano («jefe (jugar a mano)»). Correr la suite y hacer commit.

### Tarea 9: registro de imágenes SVG

**Archivos:**
- Crear: `tools/assets_a_js.py`, `src/assets/8egb/.gitkeep` y `src/js/00-assets.js` (generado).
- Modificar: `src/index.html` (el script `00-assets.js` va antes de `01-configuracion.js`) y `11-dibujo.js`.

**Interfaces:**
- `python tools/assets_a_js.py` lee `src/assets/**/*.svg` y escribe `const ASSETS={'robot_idle_1':'<svg…>',…};`, con los nombres sin la extensión. Falla con un mensaje claro si un SVG tiene `<image`, `<script` o `href="http`.
- `spr(name:string, tint?:'p2'):HTMLImageElement|null`: crea la imagen una sola vez, a partir de un data URI. Con `'p2'` reemplaza `#0A84FF` por `#FF9F0A` y `#0062CC` por `#C77700`.
- `robotPose(p):string`: devuelve uno de `idle_1|idle_2|walk_1..4|run_1|run_2|jump|fall|doublejump|crouch|carry|punch|dash|shield|glide|hurt|happy`.
- [ ] **Paso 1 (prueba que falla):** `tests/test_assets.py` crea un SVG de prueba en una carpeta temporal, corre el script con `--src <tmp>` y verifica que el JS generado contiene `'demo_sprite'`. También comprueba que un SVG con `<image` hace fallar el script.
- [ ] **Paso 2:** implementar el script y `spr`. `drawRobot`, `drawEnemy`, los tiles, los fondos (2 capas de paralaje) y los objetos usan `spr(...)` cuando existe, y si no, el dibujo actual.
- [ ] **Paso 3:** con un SVG de prueba `robot_idle_1.svg` en `src/assets/8egb/`, tomar una captura de m1 y revisarla. Después quitar el SVG de prueba.
- [ ] **Paso 4:** commit.

### Tarea 10: demos de las misiones que ya existen, documentación y cierre

- [ ] **Paso 1:** agregar `demo` a m2 hasta m8, c1, h1, m10, h3 y f1. Al final, ninguna misión del juego 1 sale como «manual», salvo los jefes y el modo libre.
- [ ] **Paso 2 (en qué fijarse, punto 5):** con un SVG del robot de prueba, tomar una captura de m7 (cooperativo) y comprobar que el jugador 2 sale naranja. Después quitar el SVG de prueba.
- [ ] **Paso 3:** actualizar la documentación:
  - `CLAUDE.md`: la regla 3 pasa a decir «juego 1 = solo teclado, juego 2 = automático». También la tabla de estado.
  - `docs/JUEGOS.md`: misiones, bloques nuevos, el tile `n`, `chaser`, `demo` y `cheat`.
  - `docs/ARQUITECTURA.md`: `pressKey`, `ASSETS`, `spr` y el juego 2.
  - `docs/PLAN.md`.
- [ ] **Paso 4:** `python tests/probar_soluciones.py`, `--src` y `tests/probar_progreso.py` en verde. Tomar capturas de c2, h4, f2 y del mapa de los dos juegos. Commit y push.
