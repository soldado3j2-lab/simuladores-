# Aprende a programar — contexto para Claude Code

App educativa para aprender a programar con **bloques tipo Scratch**. Hay **un videojuego por curso** y cada juego tiene misiones progresivas. La hace el **Ing. Bryan Guañuna**, profesor de robótica de Atenas School (Ecuador), para estudiantes de 8.º EGB a 3.º BGU (de 11 a 17 años).

Todo el texto de la interfaz va en **español de Ecuador**, tuteando al alumno. Habla en español con el profesor.

## Reglas que no se rompen

1. **Funciona sin internet.** Las computadoras del laboratorio a veces no tienen conexión. No se usan CDN, fuentes externas, `fetch` a otros sitios ni módulos ES que fallen con `file://`. Lo que se entrega es **un solo archivo HTML** que se abre con doble clic y que también se publica en **GitHub Pages**.
   - **Única excepción: las cuentas de grupo** (`16-cuentas.js`, `17-panel.js`) usan internet **cuando hay**, solo con la URL de Apps Script de `config/servidor.txt` (una por colegio). Sin conexión o sin URL, todo el juego funciona igual (invitado, o un alumno que ya entró en esa PC). Nunca una falla de red puede trabar el juego.
2. **Una sola app con menú por curso.** Cada curso tiene su juego, y todos comparten el mismo editor de bloques y el mismo motor de programas.
3. **Patrón de cada curso: dos juegos.**
   - **Juego 1 = solo teclado.** Cada habilidad nueva del personaje se programa con un evento de tecla, y la misión exige esa habilidad (`cheat` en la prueba).
   - **Juego 2 = automático:** bots, «si», sensores.
   - **Mundo 1 del juego 1 = entrenamiento con teclado.** El código **se borra en cada misión** (`persist:false` en el mundo), para que los alumnos vuelvan a programar el movimiento hasta aprenderlo.
   - **Mundos siguientes:** el robot conserva su programa en la pestaña **«🤖 Mi robot»**, que se guarda entre misiones. La pestaña **«📍 Este nivel»** sirve para el código de una sola misión.
   - **Un concepto nuevo por misión**, con su pista, su solución de ejemplo (`sol`) y un modo libre o de batalla.
4. **Las misiones deben poder ganarse con su solución.** Después de cualquier cambio de juego o de motor, corre `python tests/probar_soluciones.py`.
5. **Nada de violencia gráfica.** Los robots usan orbes de energía, se "congelan" o se "apagan" y reaparecen.
6. **Pedagogía del profesor:** el monitor serie y los monitores de variables son clave. El alumno primero ve el número que da un sensor y después lo usa en sus bloques. En los juegos con electrónica, cada sensor debe manejar algo concreto, como un LDR para un poste de luz.
7. **Si hay dudas sobre lo que pide el profesor, pregúntale antes de empezar.**
8. `localStorage` siempre va dentro de `try/catch`. La clave del invitado es `robomisiones_v1`; no la cambies sin migrar los datos. El progreso de cada grupo usa `robomisiones_g_<grupo>`; las cuentas que entraron en la PC, `robomisiones_cuentas`. La sesión va en `sessionStorage` (se cierra con la pestaña).
9. **Datos de alumnos (menores):** cada alumno tiene **su usuario y su contraseña**, y pertenece a un **grupo** de su curso (máximo 6). Un alumno crea el grupo con el código del curso; él registra a sus compañeros (nombre e inicial del apellido, usuario y contraseña temporal, que cambian al entrar). Todo el grupo comparte el progreso. Nunca correo ni foto. Las contraseñas nunca se guardan (solo hash con sal). Todo texto que viene del servidor pasa por `esc()` o `textContent`.

## Estado actual (diciembre 2026)

| Curso | Juego | Mundos y misiones | Conceptos |
|---|---|---|---|
| 8.º EGB | **Robo Misiones** (plataformas lateral, cooperativo de 2 en una PC) | Juego 1 (teclado, tipo plataforma): Pradera, Cueva, Hielo y Fábrica volcán con 6 niveles cada uno (Nivel 1 largo con estaciones de bloques nuevos, Nivel 2 largo, 3 cooperativos puzzle de fácil a difícil y jefe; el de la Cueva es el Murciélago Gigante), Taller de NPC (7 lecciones cortas + jefe «Robot de pruebas») y el mundo 6 **Desierto** (`29-islas.js`: la misma estructura, con la mecánica trepar y el sensor «¿toco pared?», arena movediza y el jefe Escarabajo Gigante) + 6 jefes + «Tu propio nivel» (editor y ficha de habilidades) + **modo aventura** con dificultad (fácil, difícil, heavy) y «Con vidas» por misión. Juego 2 «Piloto automático»: 4 misiones | juego 1: eventos, parámetros, una habilidad por misión (agacharse, linterna, correr, embestida, doble salto, escudo, planear), programar NPC (patrulla, borde, saltos, perseguir, orbes) y efectos/sonidos; juego 2: bucles, condiciones, sensores |
| 9.º EGB | **Mina Bot** (juego 1: mina en cuadrícula, teclado, 1 o 2 jugadores) + **Huerto Bot** (juego 2: granja con un dron) | Mina Bot: La entrada, La mina profunda y El taller · 13 misiones + 3 jefes + modo libre. Huerto Bot: La granja y El mercado · 8 misiones | Mina Bot: eventos, acciones sobre lo de delante, variables que cuentan, y/o/no, × y +. Huerto Bot: bucles anidados, variables y monitor, operadores, «repetir hasta que», coordenadas, azar |
| 10.º EGB | **Brawl Bots** (arena vista desde arriba, orbes de energía) | Entrenamiento, La arena y La liga · 8 misiones + Modo batalla | distancias, si/si no, energía, mensajes, bloques propios, súper |
| 1.º BGU | **Fútbol Bots** (cancha vista desde arriba, 2 contra 2) | Entrenamiento, Coordenadas y ángulos, La liga · 7 misiones + Partido | coordenadas, ángulos, máquina de estados, roles, funciones con parámetro |
| 2.º BGU | Robo Royale | pendiente | listas, búsqueda de caminos, estrategia |
| 3.º BGU | **Ciudad Tycoon** (ciudad vista desde arriba; el alumno programa la central) | Entrenamiento, Casa inteligente y La ciudad · 8 misiones + Ciudad completa | actuadores, LDR y monitor serie, umbral, histéresis, sensor magnético, escenas con funciones, **código Arduino junto a los bloques** |

Los extras para después (simuladores Pro): Ciudad de LEDs, Explorador, Fábrica 4.0, Rover Pro y Casa Inteligente. Ver `docs/PLAN.md`.

## Estructura

```
src/index.html                 ← HTML de la app; carga css/app.css y js/*.js (se abre con doble clic para desarrollar)
src/css/app.css                ← estilos
src/js/NN-*.js                 ← el código, en scripts clásicos que comparten variables globales (el orden importa)
build.py                       ← une todo en dist/aprende-a-programar.html
dist/aprende-a-programar.html  ← LO QUE SE ENTREGA: un solo archivo, sin internet (se sube a git)
tests/probar_soluciones.py     ← corre build.py y simula cada misión con su solución (y su grabación de teclas)
tests/probar_progreso.py       ← progreso guardado, juego 2, mecánicas nuevas y sprites
tests/test_assets.py           ← conversor de SVG
tests/probar_servidor.js       ← lógica del servidor de cuentas (Node, con hoja simulada)
tests/probar_cuentas.py        ← cuentas de grupo (crear, agregar compañeros), sincronización, ranking y panel (navegador, servidor simulado)
tests/probar_profe.py          ← versión profe (soluciones cargadas, «Verla jugar», todas las soluciones)
src/profe/profe.js             ← solo entra en dist/aprende-a-programar-profe.html (NO se sube a git ni a Pages)
servidor/Codigo.gs             ← servidor de cuentas: Apps Script que el profesor pega en su hoja (guía: servidor/LEEME.md)
config/servidor.txt            ← «Colegio | URL de Apps Script», una línea por colegio (vacío = sin cuentas). Con 2 o más, build.py hace dist/aprende-a-programar-<colegio>.html para cada uno
src/assets/8egb/*.svg          ← gráficos del profesor (tools/assets_a_js.py → src/js/00-assets.js)
docs/PLAN.md                   ← plan pedagógico, juegos por curso y pendientes
docs/ARQUITECTURA.md           ← cómo está hecho el código y cómo extenderlo
docs/JUEGOS.md                 ← detalle de cada juego: misiones, bloques y ajustes
.claude/skills/nuevo-juego/    ← skill con los pasos para agregar el juego de un curso
.claude/skills/{level-design,platformer,game-feel,game-ui-ux,frontend-design}/ ← skills externas (Apache 2.0, ver FUENTES.md): diseño de niveles y de la interfaz
.claude/skills/{ui-ux-pro-max,game-ui-design,web-design-guidelines}/ ← skills de diseño instaladas con npx skills (no van a git; cómo reinstalarlas en FUENTES.md)
src/assets/fuentes/            ← letra Baloo 2 (OFL); build.py la incrusta en src/css/letra.css
src/assets/ilustraciones/      ← acuarelas del profesor (mapas de islas, fondos 2D, íconos) en WebP; tools/ilustraciones.py las prepara desde el zip y build.py las incrusta en src/js/00-ilustraciones.js (ILUS); los paquetes 2 y 3 (personajes, jefes, peligros, accesorios y pisos) se dibujan en src/js/28-arte-ilus.js
```

Lee `docs/ARQUITECTURA.md` antes de tocar el motor o el editor.

## Cómo probar

- **Después de cada cambio:** `python build.py` para regenerar `dist/aprende-a-programar.html` (las pruebas lo hacen solas).
- **A mano:** abre `src/index.html` o `dist/aprende-a-programar.html` en Chrome. En el mapa, el **Modo profesor** desbloquea todas las misiones.
- **Automático:** `pip install playwright && python -m playwright install chromium`, y luego `python tests/probar_soluciones.py [robo|huerto|brawl|futbol] [--src]`. Sin `--src` construye y prueba el `dist`; con `--src` prueba los archivos separados. El script simula los juegos sin dibujarlos y prueba cada misión hasta 3 veces porque la IA rival y el clima tienen azar. Las misiones con teclado se prueban con su grabación `demo` (y `cheat`: sin la habilidad nueva no debe ganar). Los jefes salen como «jefe (jugar a mano)».
- `python tests/probar_progreso.py`, `python tests/test_assets.py`, `node tests/probar_servidor.js`, `python tests/probar_cuentas.py` y `python tests/probar_profe.py` también deben quedar en 0 fallos. Las pruebas de cuentas no usan internet: cargan `servidor/Codigo.gs` en la página y reemplazan `fetch`.
- **Cuentas en la vida real:** no se pueden probar contra Google desde el contenedor de Claude (no tiene acceso a `script.google.com`). La instalación se hace con `servidor/LEEME.md`.
- **Gráficos:** pon los SVG en `src/assets/8egb/` con los nombres del encargo y corre `python build.py`.
- Para mirar el resultado, toma capturas con Playwright (`page.locator('#game').screenshot(...)`).

## Portada y versión profe

- **Portada (`99-app.js`, `renderCourses`/`pintarPortadas`):** no muestra el curso. Cada juego es una tarjeta con un dibujo de su escena (`PORTADA`), el nombre, una frase y la barra de progreso. Robo Royale sale como «Próximamente».
- **Versión profe:** `python build.py` también genera `dist/aprende-a-programar-profe.html` (está en `.gitignore`). Usa su propia clave (`robomisiones_profe`), tiene todo desbloqueado, carga la solución al abrir cada misión y trae los botones «🔑 Solución», «🎬 Verla jugar» y «📄 Todas las soluciones» (para imprimir). Nunca se publica: tiene todas las respuestas.

## Pendientes priorizados

1. ~~Dividir `src/index.html` y crear `build.py`~~ ✅ hecho (diciembre 2026).
2. ~~Ciudad Tycoon (3.º BGU)~~ ✅ hecho (diciembre 2026). Falta que el profesor juegue las misiones 1 y 2 (con teclado) y revise los textos.
3. **Robo Royale (2.º BGU)**: es el siguiente juego. Sigue la skill `nuevo-juego`.
4. ~~Cuentas, progreso en la nube y panel del profe~~ ✅ hecho (diciembre 2026, Google Sheets + Apps Script). Modelo actual (pedido del profesor): **grupos con un usuario por alumno**. Un alumno crea el grupo con el código del curso y registra a sus compañeros con contraseña temporal; todos comparten el progreso. **Un servidor (hoja) por colegio**: el profesor tiene dos colegios, cada uno con su archivo HTML y su URL. Atenas School e INTIYAN ya están instalados (enlaces cortos para los alumnos: `/atenas/` y `/intiyan/` en la raíz del repo, y la portada `index.html` tiene un botón por colegio) (`config/servidor.txt`): cada uno usa `dist/aprende-a-programar-atenas-school.html` y `dist/aprende-a-programar-intiyan.html`; el general queda sin cuentas. Falta probar con 2 o 3 grupos. El servidor no necesita instalar nada: las pestañas se crean solas y la primera contraseña que se escribe en el Panel del profe queda como la del profesor.
4a. **Desafíos y monedas (diciembre 2026):** cada mundo de 8.º termina con un Desafío opcional (`desafio:true`); desde diciembre 2026 los Desafíos son **«desde cero»**: programa propio (no tocan «Mi robot»), sin el bloque de la habilidad del mundo (saltar, doble salto o planear) y con los bloques básicos «subir» y «bajar» para armarla a mano (ver `docs/JUEGOS.md`). Siguiente pedido: buscar **mecánicas que se programen desde cero** para los mundos nuevos (las que ya existen se quedan). Ganar un Desafío da una moneda al grupo y el profe la marca como entregada en el panel (pestaña 🪙 Monedas). Ver `docs/JUEGOS.md`. Pendiente: desafíos en los demás juegos; los otros pedidos del profesor, en este orden: **personalizar el robot** (✅ pantalla «🎨 Mi robot» y colores en `27-personaje.js`; **personajes nuevos** (`PJ_LISTA` en `27-personaje.js`, diciembre 2026: 3 abiertos, Robo, Exploradora y Astronauta; se ganan Ninja, Aprendiz de mago, Pirata y Chagra con 6, 12, 18 y 24 misiones). Cada uno se pide **con las 15 poses completas, como el robot** (el profesor probó un muñeco armado por piezas y no le gustó cómo se movía: no volver a ese método); los accesorios giran con la cabeza (`ACC_POSE` en `28-arte-ilus.js`) y el jugador 2 es el mismo robot pintado de verde menta), ~~bloque de regalo~~ (descartado por el profesor: el Nivel 1 de cada mundo ya pide programar todo lo aprendido antes más lo nuevo), y **objetos especiales** en los niveles (estrella de inmunidad, etc.).
4b. **Torneo en línea** (el profesor lo pidió); puede reutilizar las cuentas: ranking del curso donde cada grupo sube su programa. Necesita internet y un backend sencillo; el resto de la app sigue funcionando sin conexión. Hay que diseñarlo con el profesor antes de construir.
5. **Ajustes de dificultad:** jugar a mano los 4 jefes de Robo Misiones (se probaron con un bot) y las misiones nuevas del juego 1. El rival «Profe» de Brawl Bots es demasiado fácil. La misión 7 de Fútbol a veces se pierde por azar.
6. **Mejoras del editor:** deshacer (Ctrl+Z), guardar y abrir el proyecto en `.json`, ejecución paso a paso, 3 estrellas por misión y tutorial animado en la misión 1. (El editor de niveles ya existe en 8.º: misión «Tu propio nivel».)
6c. **8.º · niveles largos (diciembre 2026):** el profesor pidió 4 niveles por mundo: Nivel 1 largo que enseña los bloques del mundo en estaciones 🧩, Nivel 2 largo, Cooperativo (puzzle de una pantalla para 2) y Jefe; después pidió **3 cooperativos por mundo**, de fácil a difícil, y cambiar el Topo por el **Murciélago Gigante** (linterna + agacharse). Pradera, Cueva, Hielo y Fábrica ya están así (`25-largos.js`, con zonas de oscuridad, linterna, láser fijo, sin teclas y roca; ver `docs/JUEGOS.md`). Falta que el profesor los juegue a mano (sobre todo los 8 cooperativos nuevos y el Murciélago). Para diseñar niveles usa la skill `level-design`; para la interfaz, `frontend-design` y `game-ui-ux` (toda la app usa el estilo **«cuaderno de aventura»** que eligió el profesor, afinado en diciembre 2026 con el **paquete visual 1 «libro de aventuras ilustrado»** (tinta `#3B2618`, acuarela; mapa general e islas ilustradas en `26-mapa-mundos.js`, fondos 2D con velo en `11-dibujo.js` `fondoIlus`, íconos `ico_*`); 8.º tiene **mapa de islas** en `26-mapa-mundos.js`; falta llevar el mapa de islas a los demás juegos). **Cooperativos con mecánicas (diciembre 2026):** el medio y el difícil de cada mundo usan una mecánica nueva que se programa (apilarse, dos botones, una linterna, control remoto con mensajes, botón con reloj, lanzar, poner bloques, robot ayudante; ver `docs/JUEGOS.md`); falta que el profesor los juegue a mano. **Islas nuevas (diciembre 2026):** ✅ Desierto (trepar desde cero con el sensor «¿toco pared?»; arte en acuarela del encargo «mundos-desierto-neon-mapa», con el mapa general de 8 islas). Faltan Neón (correr con energía; su arte ya está en `src/assets/ilustraciones-pendientes/neon/`) y Cielo (portal propio; falta su arte de isla, fondo y piezas). Falta que el profesor juegue a mano el Desierto, sobre todo el jefe `b6`. El Taller tiene lecciones cortas y un jefe (`b5`, «Robot de pruebas»). **El Nivel 1 de cada mundo (`reset:true`) borra «Mi robot»**: empieza con estaciones de repaso (mover, saltar y lo de los mundos anteriores) y después enseña lo nuevo; el Nivel 2 también empieza vacío (pedido del profesor: repetirlo para aprenderlo; `abrirNivel` en `25-largos.js`). Las grabaciones de los niveles largos se generan con un robot automático que juega la solución.
6b. **8.º (diciembre 2026):** modo aventura, mundo 5 «Taller de NPC» y nivel propio con ficha. Falta que el profesor juegue a mano el mundo 5 y revise las fichas de los alumnos; llevar NPC programables y aventura a los demás juegos 1. **Mundos nuevos de 8.º** (después de los 5 de aprender): ponles `dificultad:true` para que la práctica tenga selector; el profesor va a mandar diseños de escenarios para que no se parezcan.
7a. **Arte «libro de aventuras» (diciembre 2026), por pasos:** paso 1 ✅ los SVG del juego se recolorean al cargarse (`ESTILO_LIBRO` en `11-dibujo.js`: negro → tinta `#3B2618`, colores suavizados; peligros y premios conservan su color) y el HUD es de papel (`cajaPapel`). Paso 2 ✅ y paso 3 en parte ✅ (paquete 2 «plataformas y personajes», `28-arte-ilus.js`): pisos de los 5 mundos en acuarela (piezas izquierda/centro/derecha + relleno), robots 1 (azul, toma el color de «Mi robot») y 2 (verde menta), slime, Rey Slime, estrella, meta y punto de control. Paquete 3 ✅ (encargo 8, diciembre 2026): 15 poses por robot, los otros 4 jefes, NPC del Taller, peligros, efectos, adornos, 30 accesorios (16 nuevos: uno cada 2 misiones ganadas), portada de Robo Misiones y dibujo de victoria. Parte C ✅ (objetos: caja, pared rompible, puertas, llave, roca, corazones, carteles, estaciones, rejas, trampillas, botones y moneda en la ventana del Desafío). Siguen en SVG solo la trampilla abierta (el dibujo trae el centro blanco) y el Topo (ya no se usa).
7. **Gráficos:** 8.º ya usa los SVG del profesor (`src/assets/8egb/`, 225 en total; el encargo 5 trajo las 5 islas y el robot del mapa, trampillas de color, puerta alta y pilares que cuelgan entre pisos; antes, 212 entre los tres primeros encargos, diciembre 2026; el tercero trae estaciones, carteles, compuertas y botones de color, roca, puerta parlante, íconos de nivel y el jefe del Taller): 3 fondos por mundo, adornos, taller de NPC, robot enemigo, efectos y corazones. Ya están listos el arte de los mundos futuros `sky`, `desert` y `neon` (ponles `art:` en `WORLDS`). `door_open`, `gate` y `home_hero` todavía no se usan. Faltan los gráficos de los demás cursos.
8. **Modelo de dos juegos en los demás cursos** (10.º a 3.º BGU), como en 8.º. 9.º ya lo tiene (Mina Bot + Huerto Bot, diciembre 2026); falta que el profesor juegue a mano los 3 jefes de Mina Bot y le haga sus SVG.
