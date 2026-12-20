# Arquitectura

`src/index.html` tiene el HTML de 3 pantallas (`#home`, `#map`, `#level`) y un modal. Carga `src/css/app.css` y los archivos `src/js/NN-*.js` con `<script src>` **clásicos** (sin módulos ES, para que funcione con `file://`). Todos comparten las mismas variables globales, así que **el orden de los `<script>` importa**: un archivo puede usar en su código de nivel superior solo lo que ya definieron los anteriores. Dentro de las funciones se puede usar lo de cualquier archivo. Cada archivo empieza con `"use strict";`.

`python build.py` mete el CSS y todos los JS dentro de un solo `dist/aprende-a-programar.html`, que es lo que se entrega. Los `<script src>` tienen que ir juntos, justo antes de `</body>`, y ningún JS puede contener el texto `</script`. No usa librerías. También genera `dist/aprende-a-programar-profe.html`: el mismo archivo más `src/profe/profe.js` (versión profe con soluciones; está en `.gitignore`). El juego se dibuja en `<canvas id="game">` de 800×480 (escalado por `devicePixelRatio`), en una cuadrícula de `T = 40` px, es decir, 20×12 casillas.

## Archivos de `src/js/`, en orden

| Archivo · sección | Qué contiene |
|---|---|
| `00-servidor.js` · GENERADO | `const SERVIDOR` = URL de Apps Script y `const COLEGIO` = nombre del colegio, de `config/servidor.txt` (lo escribe `build.py`, una vez por colegio). Las pruebas lo reemplazan con `window.SERVIDOR_PRUEBA` y `window.COLEGIO_PRUEBA` |
| `00-assets.js` · GENERADO | `ASSETS = {nombre: '<svg…>'}`. Lo escribe `tools/assets_a_js.py` desde `src/assets/` (rechaza `<script`, `<image` y enlaces `http`). No se edita a mano |
| `01-configuracion.js` · CONFIGURACIÓN | `KEYS` (teclas), `CATS` (categorías y colores de bloques), `DEFS` (definición de cada bloque), `ORDER`, helpers `B()` y `S()` para escribir soluciones |
| `02-misiones.js` · MISIONES | `WORLDS`, `LEVELS` (juego 1, teclado), `LEVELS2` (juego 2, automático), `FREE` y `FREE2` |
| `03-almacenamiento.js` · ALMACENAMIENTO | `store` (en `localStorage`), `save()` y la migración a `v:3` |
| `04-estado.js` · ESTADO GENERAL | `level`, `levelIndex`, `curPlayer`, `zone` (`'robot'` o `'nivel'`), `GAME`, `robotOf()`, `curStacks()`, `hatOff()` |
| `05-pantallas.js` · PANTALLAS | `renderMap()`, `openLevel()`, `usesRobot()`, `seedRobot()`, `renderZone()`, `renderMission()`, `renderTabs()` |
| `06-bloques.js` · BLOQUES: RENDER | `partsInto()`, `blockEl()`, `stackEl()`, `newBlock()`, `buildSpec()`, `renderPalette()`, `renderWorkspace()`, `setGlow()` |
| `07-arrastrar.js` · ARRASTRAR Y SOLTAR | eventos de puntero, `locate()`, `findCandidate()`, `endDrag()`; zoom de los bloques (`edZoom`, `EDZ`: CSS zoom en paleta, `wsInner` y `dragLayer`; las posiciones se dividen por `EDZ`) |
| `08-modal.js` · MODAL Y TOAST | `modal()`, `toast()`, pista con solución |
| `09-sonido.js` · SONIDO | síntesis WebAudio sin archivos: `osc`, `ruido`, `SFX` (25 efectos: jump, djump, land, star, shield, dash, glide, laser, slime, boss_hit, boss_down, win, lose, start…), `sfx(nombre)`, `tone()` (compatibilidad). Música: `MUSICA` (pradera, cueva, hielo, fabrica, workshop; secuenciador de 16 pasos) que suena sola mientras `playing`; `MUS_JUEGO` elige la pista de los demás juegos. Botón 🎵/🔊/🔇 (`store.sound`, `store.music`) |
| `10-motor.js` · MOTOR DEL JUEGO | motor de Robo Misiones (física de plataformas, jefes) + **motor de programas común**: `cond`, `evalArg`, `evalRep`, `execBlock`, `runPrograms`, `finishLevel`, `startGame` y `stopGame` |
| `11-dibujo.js` · DIBUJO | dibujo de Robo Misiones. Registro de sprites: `spr(nombre,tinte)` crea y guarda la `Image` del SVG, `drawSpr()`, `robotPose()` + `POSE_ALT` (pose de reemplazo), `tileSprite()`. Si no hay SVG, dibuja con código |
| `12-huerto.js` · HUERTO BOT | `HLEVELS`, `HB`, `hbLoad`, `hbAct`, `hbCond`, `hbRep`, `hbUpdate`, `hbDraw` |
| `13-brawl.js` · BRAWL BOTS | `BLEVELS`, `BR`, `brLoad`, `brAct`, `brCond`, `brRep`, `brFoeAI`, `brUpdate`, `brDraw` |
| `14-futbol.js` · FÚTBOL BOTS | `FLEVELS`, `FB`, `fuLoad`, `fuAct`, `fuCond`, `fuRep`, `fuFoeAI`, `fuUpdate`, `fuDraw` |
| `15-ciudad.js` · CIUDAD TYCOON | sus bloques (`Object.assign(DEFS,…)` + `ORDER.push`), `CTDEVS`, `CLEVELS`, `CT`, `ctLoad`, `ctAct`, `ctCond`, `ctRep`, `ctUpdate`, `ctDraw` y el traductor a Arduino: `ctCode` (bloques → C++), `ctHighlight`, `ctCodeUI` (botón «🧾 Código Arduino» y panel `#codePanel`) |
| `19-robo-npc.js` · NPC DE ROBO MISIONES | bloques `n_*`, `fx_*` y `ev_golpe`; `SNDS`, `FXS`, `WORLDS.npc`, `NLEVELS` (se agregan a `LEVELS`), `npcs` (declarado en 10-motor), `mkNpc`, `npAct`, `npCond`, `npRep`, `updateNpcs`, `npGoalOk`, `drawNpc`. `runPrograms` corre a jugadores y NPC (`agents`) |
| `29-islas.js` · ISLAS NUEVAS (se carga justo después de `19-robo-npc.js` y antes de `25-largos.js`) | Mundo 6 Desierto: `WORLDS.desierto`, `UP_TREPA`/`CTRL_TREPA`/`J1T`/`J2T`, `tileIsla` (dibuja `T` pared trepable, `U` arena movediza y los pinchos como cactus), `arenaMovediza` (la llama el motor por cada casilla `U`), `hudIslas` (monitor «¿toco pared?» abajo a la izquierda cuando el nivel tiene el sensor), `JEFES_EXTRA` (jefes nuevos con su `update` y `draw`: `escarabajo`), `DMAP` y `DLEVELS` (se agregan al final de `LEVELS`). En `10-motor.js`: `tocaPared(p)` (sensor `spared`; cuenta 4 px bajo los pies para pasar al borde), `subirRobot` sin límite pegado a una pared y, con `level.trepar`, solo pegado a una pared; `T` está en `SOLID` |
| `30-solo.js` · CAMINO SOLO (después de `29-islas.js`) | Mecánicas de los niveles Solo: `SOLO`, `mecProg`, `enCuerda`, `enViento`, `pisa`, `soloSensor` (sensores `sresorte`, `scuerda`, `sviento`, `sascensor`, `ssuelta`), `soloAgarra` (deja saltar/subir en cuerda y viento), `soloFisica` (la llama el motor después de `moveY`), `soloTick` (arena suelta), `ascensorMando`/`ascensorMover` (plataformas verticales `Y`, topes `+`), `tileSolo`, `drawAscensor`, `SMAP` (mapas; `/*MAPAS*/…/*FIN*/` lo reescribe una herramienta: no pongas esas marcas en comentarios) y `SLEVELS` (se insertan antes del jefe de cada mundo) |
| `31-terreno.js` · TERRENO | Rampas `/` y `\` (`esRampa`, `superficieRampa`, `rampaY`, `rampaPaso`, `drawRampa`; las rampas nuevas son más altas que anchas: arriba sobresale el pasto y los últimos `RAMPA_PIE` px los dibuja la casilla de abajo con `rampaPie`) y `bordesBloque` (contorno y sombra de los pisos) |
| `32-poderes.js` · PODERES | `PW` (orbes, dianas, cargadores, gemas, pistas del código, estrella de poder), `pwCargar` (la llama `loadWorld`), `pwTick` (la llama `update`), `pwAct`/`pwCond`/`pwRep` (bloques `pw_*`; el motor los enruta por prefijo), `pwDanoJefe` (orbe contra jefe; hook opcional `JEFES_EXTRA[k].orbeGolpe`), `pwTile` (`J`, `u`, `&`), `pwDraw`/`pwDrawFrente`, `pwHUD` (panel arriba a la derecha) y `pwNube` (nube `S` del Cielo). `J`, `u` y `&` están en `SOLID`; `killPlayer` no mata con `p.poder>0`; los slimes con `e.frozen>0` no se mueven |
| `33-neon-cielo.js` · ISLAS 7 Y 8 (después de `32-poderes.js`, antes de `25-largos.js`) | `WORLDS.neon` y `WORLDS.cielo`, controles `CTRL_NEON`/`CTRL_CIELO`/`J1N`/`J2N`/`PORTAL_TG`, jefes `JEFES_EXTRA.arcade` y `.tormenta`, `NEON_MAP`/`CIELO_MAP` (entre `/*NMAPAS*/` y `/*CMAPAS*/` … `/*FIN*/`: los reescribe una herramienta), `NEON_LV`, `CIELO_LV` y los Solo (se insertan antes del jefe de su mundo). Campos de nivel nuevos: `energia`, `energiaIni` (número o uno por jugador), `codigo`, `gemasPuerta`, `portal` |
| `34-enemigos.js` · ENEMIGOS NUEVOS (después de `33-neon-cielo.js`) | `ENE_DE_MUNDO` (letra `G` → abeja, murciélago, pingüino, torreta, escorpión, dron o pájaro según `level.world`), `eneNuevo` (la llama `loadWorld`), `eneTick` (la llama el bucle de enemigos de `update` cuando `e.kind`; los congelados no llegan), `eneDraw` (la llama `drawEnemy`), `ENE_PUESTOS` (pone las `G` en los mapas al cargar). Van en `enemies`, así que «pegar», el orbe y `sslime` los tratan como al slime |
| `35-pantalla-nivel.js` · PANTALLA DEL NIVEL | `#level[data-juego]`, misión plegable (`pnPlegar`; envuelve `renderMission` y `startGame`; en pantallas táctiles lleva el juego a la vista al jugar) y el pie de foto `#stCap`. El estilo está al final de `app.css` («Pantalla del nivel de Robo Misiones» y «CUADERNO ABIERTO»: la espiral es el `::before` de `.main`, una columna más de la cuadrícula) |
| `36-avatar.js` · AVATAR DE CADA ALUMNO | `store.looks[usuario]` (gana el `_t` más nuevo en `mezclar`), `avValidar`, `MARCOS`, `INSIGNIAS`, `abrirAvatar` (reemplaza `abrirMiRobot`), `avatarHTML` (retrato), `avatarMapaSVG` (lo usa `owRobotSVG`), jugador 2 por pestaña (`jugador2`, `lookDe(i)`; `pjElegido` y `accesoriosPuestosIlus` lo usan). Reasigna `look`, `colorJugador`, `mezclar`, `pintarCuenta`, `menuCuenta`, `iniciarSesion` y `cerrarSesion`. Va después de `28-arte-ilus.js` |
| `20-aventura.js` · MODO AVENTURA | `AV` (`dif`, `solo`), `avStart` (elige dificultad y mundo), `avIniciar`, `avSolo` (una misión con vidas, botón `#btnAvSolo`), `avPlay`, `avStacks` (lo usa `stacksOf`), `avHurt` (desde `killPlayer`; heavy vuelve al inicio), `avWin` (desde `finishLevel`), `avHUD` |
| `24-arte.js` · ARTE DE ROBO MISIONES | `artW()` (arte del mundo: `theme.art` o meadow/cave/ice/factory), `artVar()` (fondo `''`/`_2`/`_3` según la posición de la misión en su mundo, o `level.bg`), `bgNombre`, adornos `decoLista`/`drawDecos` (sobre `#` con 2 celdas libres arriba, sin colisión), efectos con imagen `fxSpr`, `drawFxs` (y atajos `fxPolvo`, `fxChispa`, `fxHumo`, `fxOnda`, `fxBrillo`, `fxConfeti`, `fxFlotan`), NPC con imagen `npcPose`/`drawNpcSpr`, `drawOrbSpr` |
| `25-largos.js` · NIVELES LARGOS | `EST` (`list`, `q`, `run`, `cp`, `pausa`, `auto`), getters de `blocks`/`newBlocks`/`explain` para niveles con `stations`, `estCargar` (desde `loadWorld`), `estUpdate` (desde `update`), `estLlegar`, `estPausar`, `estSeguir` (botón Jugar en pausa), puerta parlante `qUpdate`/`qDraw`, `estDraw`, `estOverlay`, `estAbrir` (desde `openLevel`). Zonas por columnas: `ZONA`, `zonaUpdate` (oscuro, sin luz, láser fijo, sin teclas, roca que rueda) y `rocaFin` (desde el `chaser` de `10-motor.js`). `abrirNivel(lv,i)` reemplaza a `openLevel` en las tarjetas y en «Siguiente →»: si el nivel tiene `reset:true` vacía «Mi robot» (`robotVacio`), salvo con `PROFE` o Modo profe. Carteles de zona: `zonaCarteles`. La caja suelta es escalón para los robots (`moveY`). El mapa por mundos está en `05-pantallas.js` (`MAPA`, `mundoArte`, `etiquetaNivel`, `abrirMundo`) |
| `00-ilustraciones.js` (GENERADO) | `ILUS`: acuarelas WebP en data URI desde `src/assets/ilustraciones/` (`mapa_general`, `isla_<tema>`, `fondo_<tema>`, `ico_<nombre>`). `26-mapa-mundos.js` usa el mapa y las islas (`owIslasIlus`, `owIslaIlus`, nodos en % `OW_ILUS_NODOS` + cima, muelle y banco hasta 9; una isla con su propio camino usa `OW_ILUS_NODOS_ISLA`, como el Desierto; el mapa general tiene 8 islas, `OW_ILUS_ISLAS`, Neón también tiene su camino propio en `OW_ILUS_NODOS_ISLA` y `OW_ILUS_RAMAL`); `11-dibujo.js` `fondoIlus()` prepara el fondo una vez con velo crema y desenfoque (`FONDO_ILUS`). Si falta una imagen se usa el dibujo en código. El arte de islas futuras se deja en `src/assets/ilustraciones-pendientes/<isla>/` (no entra al HTML); `tools/ilustraciones.py <carpeta> --islas desierto` prepara un encargo de islas |
| `27-personaje.js` · MI ROBOT | `store.look` (color, accesorios por lugar, personaje), `COLORES_ROBOT`/`ACCESORIOS`/`PERSONAJES` con su regla de premio, `tintJugador` (lo usa `spr()` en `11-dibujo.js`), `accesoriosPuestos`, `mapRobotSVG`, pantalla `abrirMiRobot` |
| `28-arte-ilus.js` · ARTE ILUSTRADO | Paquete 2 del profesor (acuarela): `robotIlus` (robot 1 azul que cambia de tono con «Mi robot», robot 2 verde menta; 4 poses: quieto, caminar, saltar, victoria), `slimeIlus`, `bossIlus` (Rey Slime), `estrellaIlus`, `metaIlus`, `checkIlus` y `pisoIlus` (piezas izquierda/centro/derecha de 80 px por mundo + relleno; `PLAT.SUP` ajusta la altura; `rellenoCelda` elige el cuadrito del relleno: 80 px por casilla en los nuevos de 320×320, 40 en los viejos; `PLAT.CORTE` y `celdaOrilla` funden la pieza con el relleno de abajo, con caché). Paquete 3: `posesIlus` (15 poses por robot; si falta una, la del paquete 2), `sustIlus`/`nombreIlus` (`spr()` usa la acuarela en vez del SVG: peligros `pel_*`, efectos `fxi_*`, NPC `tal_*`, jefes `jefe_*` que miran a la izquierda (`_inv`), adornos `ado_*`, objetos `obj_*`; `_r` recorta y `_h` deja ver el relleno debajo de la cinta), `murcielagoIlus`, accesorios en acuarela `accesoriosIlus` con `ACC_POSE` (centro, tamaño y giro de la cabeza en cada pose: la cabeza y la cara giran con ella; el jugador 2 es el mismo robot pintado de verde menta), portada `portada_robo` (`99-app.js`) y `victoria` en la ventana de ganar (`10-motor.js`). Si falta una imagen se usa el SVG. `ARTE_ILUS.on=false` vuelve a los SVG |
| `26-mapa-mundos.js` · MAPA DE MUNDOS | `OW_JUEGOS` (juegos con mapa de islas), `OW_TEMAS`, `owIslas` (mar con islas), `owIsla` (niveles de una isla con camino), `owFichaIsla`/`owFichaNivel`, `owCaminar` (robot), teclado ←/→/Enter/Esc; envuelve `renderMap` (si el juego no está en `OW_JUEGOS` usa las tarjetas de `05-pantallas.js`). Usa `ASSETS.map_isla_*`/`map_robot` si existen |
| `23-dificultad.js` · DIFICULTAD | `DIFS` (vidas, `vel`, `orbe`, `off`, `jefe`, `x`, `arcade`), `dif()` (la usan slimes, roca, jefes y NPC en 10-motor y 19-robo-npc), `difBotones`, `difPanel` (selector en mundos con `dificultad:true`) |
| `21-editor-nivel.js` · NIVEL PROPIO | `ED_PIEZAS`, `edMapa` (getter de `map` de la misión `crea`), `edPoner`, `edPanel`, `edOverlay`, ficha: `abrirFicha`, `fichaHTML`, `fichaDescargar` |
| `18-mina.js` · MINA BOT (9.º, juego 1) | sus bloques `mi_*` (`Object.assign(DEFS,…)` + `ORDER.push`), `MATS`, `MDIRS`, `MWORLDS`, `MLEVELS`, `MFREE`, `MN`, `mnLoad`, `mnAct`, `mnCond`, `mnRep`, `mnHear` (guardián, gólem, vagoneta), `mnUpdate`, `mnDraw`. Grabaciones de teclas con `DM('>3 P v2 ~20')`. Se carga antes de `16-cuentas.js` |
| `16-cuentas.js` · CUENTAS | `sha256`, `hashPass`, `esc`; cuentas de la PC (`leerCuentas`), sesión (`iniciarSesion`, `restaurarSesion`, `cerrarSesion`), `llamar(accion,datos)` al servidor, `mezclar(local,otro)`, `sincronizar()`, `alGuardar`/`alGanar` (ganchos de `save` y `finishLevel`), `traerDelGrupo` (al abrir el mapa trae lo que el grupo jugó en otra PC), crear grupo, `agregarCompanero`/`quitarCompanero` (solo quien creó el grupo), `pedirNuevaPass` (después de una contraseña temporal), ranking (`verRanking`, `rankingHTML`) |
| `17-panel.js` · PANEL DEL PROFESOR | pantalla `#panel`: `abrirPanel`, cursos, tabla de grupos (integrantes con su usuario; renombrar grupo y alumno, contraseña de un alumno, quitar alumno, mover, borrar), ranking y `verPrograma` (bloques en solo lectura). Usa las acciones `profe.*` |
| `99-app.js` | `GAMES` (registro de juegos), `SOON`, `GAME_ORDER`, `renderCourses()`, portada y `loop()` con `requestAnimationFrame` |

## Modelo de datos de los programas

```js
// Una pila de bloques en el área de trabajo
stack = { id, x, y, blocks: [block, ...] }
// Un bloque
block = {
  id, type,                 // type = clave de DEFS
  args: { k: valor },       // valores de los campos (números, texto, opciones)
  body?: [block], body2?: [block],   // bloques en C (repetir, si, si/si no…)
  cond?: block,             // condición hexagonal de si/si no/repetir hasta que
  argBlocks?: { k: block }  // reportero encajado en un campo (p. ej. decir (maduras))
}
```

`DEFS[type]` define el bloque: `cat` (categoría y color), `parts` (texto y campos `{k,type,def}`), `hat` (evento que inicia una pila), `c:1|2` (bloque en C), `cap` (no admite bloques debajo), `bool` (condición hexagonal) y `rep` (reportero redondo). Tipos de campo: `num`, `text`, `key`, `dir`, `crop`, `var`, `target`, `ftarget`, `msg`, `fname`, `fnamep`, `flag`, `cond`, `bool`.

## Motor de programas (común a todos los juegos)

- Cada **pila con evento** corre como un **hilo** (generador de JS). `runPrograms()` se llama una vez por cuadro de animación. Inicia hilos con `tecla` mientras la tecla esté presionada, con `inicio` una sola vez al empezar y con `msg_hat` al recibir un mensaje. Después avanza cada hilo hasta su siguiente `yield`.
- Igual que en Scratch, **`repetir`, `por siempre` y `repetir hasta que` ceden el control en cada vuelta**, y `esperar` cede durante N cuadros. Por eso «repetir 40: mover 5» avanza poco a poco.
- `players` es la lista de **agentes programables** del juego actual. `p.i` indica qué programa usa cada uno: 0 para el jugador 1 y 1 para el jugador 2. En Brawl y Fútbol, todos los robots del equipo usan el programa 0.
- `stacksOf(pi)` = pilas de «Mi robot» (si el mundo las conserva) + pilas de «Este nivel».
- **Bloques propios:** `f_def` y `f_call`, sin parámetro, y `f_defp`, `f_callp` y `f_param`, con un parámetro llamado «valor».
- **Variables:** `store.vars` guarda los nombres y `runVars` los valores durante la partida.
- El bloque que se está ejecutando brilla (`setGlow`).

### Cómo se conecta un juego con el motor

| Pieza | Dónde |
|---|---|
| Acciones del juego | `execBlock` → `default:` delega según el prefijo (`h_` → `hbAct`, `b_` → `brAct`, `fu_` → `fuAct`, `ct_` → `ctAct`) |
| Sensores booleanos | `cond()` → `case 'xx_…': return xxCond(p,c)` |
| Reporteros numéricos | `evalRep()` → `if(r.type.startsWith('xx_')) return xxRep(p,r)` |
| Cargar o reiniciar el nivel | `loadLevelWorld` → `xxLoad(lv)` |
| Bucle por cuadro | `loop(t)` con **paso fijo**: mide el tiempo real y llama `pasoJuego()` (`frame++` y `xxUpdate()`) 60 veces por segundo, hasta 4 por cuadro; después dibuja una vez `xxDraw()` según `GAME`. Así el juego va igual en una PC lenta, en el celular y en un monitor de 144 Hz. No vuelvas a poner un `update()` por cada `requestAnimationFrame` |
| Capa de pisos (Robo Misiones) | `37-capa-pisos.js`: los pisos fijos (`esFija`: `#`, rampas, hielo, pinchos, puertas, paredes…) se pintan una vez por trozo de 16×12 casillas y cada cuadro solo se copia el trozo; `drawTiles` dibuja el resto (agua, lava, cintas, rejas, nubes, mecánicas) con `dibujaCasilla`. El trozo se repinta solo si cambia una casilla (la clave sale de `grid`) o termina de cargar una imagen (`IMG_EPOCA`, `imgEpoca()` en `spr` e `imgIlus`). Si agregas un tipo de casilla **animado**, no lo pongas en `CAPA_FIJA_SET`. `CAPA.on=false` la apaga |
| «Mi robot» en Robo Misiones | Una sola hoja (`renderZone` oculta `#zoneSeg` y pasa `codeFor(level)` a `robotOf()`). `abrirNivel` (`25-largos.js`): `reset` (Nivel 1 y 2) vacía el robot; en los demás niveles se queda todo |
| Crear y retar: modos | `edModo` `'crear'`/`'programar'` en `21-editor-nivel.js`; `edAplicarModo` pone `#level.ed-crear` (CSS oculta `.ed-bar`, `.ed-body` y `#mission`, muestra `#edCrear`) y el botón `#btnEdCrear` en la barra de bloques. `edActivo` exige modo crear |
| Cajones y hoja grande | `38-cajones.js` envuelve `renderWorkspace` (después acomoda las pilas en columnas con `cajOrdenar`) y `endDrag` (guarda en `CAJ.soltado` la pila que se soltó, para ponerla en la columna y el lugar donde cayó). Solo en Robo Misiones y fuera de la aventura. `hojaGrande(v)` pone `#level.hoja-grande`; se cambia sola: clic en el editor (al soltar, después del arrastre) la agranda; clic en el juego o la misión, o ▶ Jugar / ▶ Seguir, la vuelve normal y pliega la misión (`hojaAuto`, `hojaPoner`) |
| Estrella de programador ⭐ | `40-estrella.js`: el motor anota en `PROG_USO` cada bloque que **corre** (`execStack`, `execBlock`, `cond`, `evalRep`; se vacía en `startGame`). Al ganar, `progRevisar(level)` revisa el concepto de la isla (`PROG_CONCEPTO`, por `level.world`), guarda `store.prog[id]` (se mezcla en `mezclar`) y pinta el aviso de victoria. `progFicha` (ficha del mapa), `owProgMarca` (estrellita en el nodo), +1 punto en `calcResumen` e insignia «Programador» (10). `probar_soluciones.py` exige la ⭐ en Nivel 1, Nivel 2 y Desafío |
| Deshacer y rehacer | `41-deshacer.js`: envuelve `save`, `renderWorkspace` y `openLevel`. Cada hoja (juego + zona + nivel + jugador) guarda fotos JSON de sus pilas y su cajón (`DESH.hist`, máximo 60, solo en memoria). Lo que se guarda mientras se dibuja la hoja (`DESH.quieto`) se anota en el `save()` de después; escribir en un campo cuenta como un solo paso y «9»→9 al salir no es otro paso (`deshNum`). Botones `#btnDeshacer`/`#btnRehacer`, Ctrl+Z, Ctrl+Y y Ctrl+Shift+Z con el juego parado. `openLevel` borra la historia (no se deshace el Nivel 1 vacío) |
| Movimiento vivo | `42-movimiento.js`: solo dibujo, no toca la simulación (las pruebas no cambian). `movEstado(o)` lleva por cuadro el aterrizaje, despegue, giro, cambio de estado y golpe de cada cuerpo. `movJugador` (en `robotIlus`): rebote al caminar y correr con polvo, respiración quieto, estirarse al saltar, aplastarse al caer, apretarse al girar, inclinarse y estela en la embestida, aparecer al reaparecer. `movJefe` (en `drawBoss`): avisos antes del ataque (el Rey Slime se agacha y tiembla antes de saltar, `prep` se echa atrás, `warn` tiembla, `charge`/`dive` con rayas de velocidad y polvo, retroceso al disparar), caída pesada con polvo y sacudida, destello y aplastado al recibir un golpe, flotar los que vuelan. `movEnemigo` (en `eneIlus` y `slimeIlus`): paso, aterrizaje, giro y se aplasta al apagarse. Se apaga con `MOV.on=false` |
| Caídas por nivel | `caidaAnota` (`10-motor.js`, en `killPlayer`) suma `store.caidas[id]` mientras el nivel no está en `store.done`; `normalizar` lo crea, `mezclar` deja la cuenta más alta y `caidasPanel` (`17-panel.js`) lo muestra en el modal 👀 del grupo |
| Cuentas: red y sesión | `llamar` (`16-cuentas.js`) espera hasta 45 s (el servidor atiende de a uno los pedidos que guardan; los que solo leen —`SOLO_LEEN`: `bajar`, `ranking`, `profe.cursos`, `profe.grupos`, `profe.ranking`— no esperan el candado, y `bajar` se repite con candado si leyó un progreso a medio guardar); si se agota marca `lento` y `msgRed` dice «servidor ocupado» en vez de «sin internet». Botón visible «🚪 Cerrar sesión» (`#salirChip`, en `.cuenta-barra`). Panel: «＋ Agregar alumno» → `profe.agregarAlumno` en `Codigo.gs` (temporal de 6 letras, máximo 6 por grupo, aunque el registro esté cerrado) |
| Programa guardado | `robotOf()` → `store.robotX` (`store.robot2` para el juego 2 de 8.º) |
| Registro | `GAMES[id] = {name, grade, tag, color, desc, levels, worlds, free}` y `GAME_ORDER` (`tag` = «Juego 1» / «Juego 2» cuando un curso tiene dos) |
| Ganar | el juego llama `finishLevel(título)`, que marca la misión como hecha, desbloquea la siguiente y muestra el modal |

## Esquema de un nivel

```js
{ world, id, title, chips:[…], newBlocks:[…], players:1|2,
  goal, explain, hint,            // HTML corto en español
  sol:[[S(B('tecla',{key:'ArrowRight'}),B('mover',{n:5})), …]],   // solución por jugador
  zone:'robot'|'nivel',           // pestaña que se abre por defecto
  noKeys:true,                    // apaga el teclado (misiones automáticas)
  disabled:['tecla'],             // apaga ciertos eventos en esta misión
  vars:['maduras'],               // variables que se crean solas
  map:[…20 cadenas…],             // juegos con mapa de casillas
  /* + campos propios de cada juego (goal2, mode, fmode, foeTier, time, weather, boss…) */ }
```

**Campos de los cooperativos de Robo Misiones (diciembre 2026, `10-motor.js`):** `apilar:true` (un robot se para en la cabeza del otro, en `moveY`), `ambos:'A'` (la reja A necesita todos sus botones pisados; `drawCoop` muestra «n / total»), `tiempo:{B:180}` (la reja queda abierta 180 cuadros después de pisar el botón; `COOP.gateT` y un reloj sobre la reja), `lampSolo:0` (solo ese jugador tiene linterna), `sinTeclasJ:[1]` (los eventos de tecla de ese jugador no funcionan, `hatOff(top,pi)`), `ayudante:1` (ese jugador no necesita llegar a la bandera) y `bloques:3` (bloques que el equipo puede poner; contador 🧱 en el HUD). Bloques nuevos: `lanzar` (n de 0 a 16; el objeto sale con `vx` y se frena en el suelo) y `poner` (casilla `P`, sólida: delante y abajo si hay hueco, si no a la altura de los pies). `COOP` se reinicia en `loadWorld`. **Fase 2 (Fábrica):** `mando:[teclas]` o `mando:[[J1],[J2]]` (teclado limitado: `mandoDe`/`fueraDeMando` en `04-estado.js`, que usan `hatOff` y el sensor `stecla`; la misión lo muestra con `mandoHtml`), `soloAscensor` («subir»/«bajar» solo mueven ascensores), `escudoSinPegar` (`hit` no hace nada con el escudo puesto) y `jefeCura` (`killPlayer` le devuelve 1 de energía al jefe). **Fase 3 (Neón y Cielo):** `cuenta.valor` puede ser `orbes`, `gemas2`, `cod2` o `codgem` (`PW_CUENTAS`); `teclaCorta` (control pequeño: `teclaLarga(st)` apaga eventos de más de un bloque o con un bloque con cuerpo; lo usan `runPrograms`, el editor y el aviso de `startGame`); reporteros `pw_numa`/`pw_numb` (la suma de la pantalla del jefe Arcade, `boss.numA`/`numB`). Sensor `shueco` («¿hueco delante?», misma casilla que «poner bloque»); `speligro` mira delante **y encima** del robot, y ve el barrido de Mecha X. Los mensajes (`msg_send`/`msg_hat`) ya pasan de un robot al otro; `MSGS_ROBO` da sus nombres. **Fase 4 (Cueva, Hielo y Desierto):** casilla `y` = puente de cristal (`solidAt` llama a `puenteLuz(c,r)`: sólido solo si un robot con `p.lamp` está a menos de `LUZ_PUENTE` px); la zona `congela` ahora es **por robot** (`zonaUpdate` pone `q.congela` a cada jugador y `runPrograms` usa `!p.congela` en vez de `level.sinTeclasNuevas`); `zonaCarteles` redondea `r0` (las zonas por altura pueden tener filas con decimales). **Fase 5 (programa automático):** zona `apagon:true` (`zonaUpdate` pone `q.apagon`; `runPrograms` corta los hilos cuyo evento es una tecla y deja los de «al hacer clic en ▶»); `ascAuto` (el bloque `pw_piso` no obedece si lo corre un evento de tecla, `curHatKey`); sensores `pw_ascensor`, `pw_nube` y `pw_descansa` (en `pwCond`); `ruido` (jefe Arcade: si un robot corrió «decir» — `p.dijoLt` — con la pantalla apagada, se repara 1 y dibuja «🔊 ¡Ruido! +1») y `trueno` (jefe Nube Tormenta: mientras descansa, `q.congela` a todos).

`lv.blocks` (la paleta) se calcula solo: es la unión de los `newBlocks` de todas las misiones anteriores de ese juego. Los mundos (`worlds[id]`) llevan `persist:false` cuando el código se borra en cada misión.

`B(type, args, body, cond, body2, argBlocks)` arma un bloque para las soluciones. Ejemplo con un reportero dentro: `B('decir',{t:''},null,null,null,{t:B('v_get',{v:'maduras'})})`.

## Teclado

`keydown`/`keyup` llaman a `pressKey(code)` y `releaseKey(code)`, que las pruebas también usan. `keyPressT[code]` guarda el cuadro de la última pulsación: así el doble salto exige una pulsación nueva y no basta con mantener la tecla.

## Desbloqueo

`isUnlocked(i)`: modo profesor (`store.teacher`, que solo enciende la versión profe), primera misión, misión ya hecha o anterior hecha. En Robo Misiones hay una **bifurcación**: los niveles `solo:true` se abren con el Nivel 2 (saltando los cooperativos), y el jefe se abre con el último cooperativo o con el último Solo. `sigNivel(i)` da el nivel que sigue al ganar.

**Niveles verticales:** `GH` (filas del mapa), `WH=GH*T` y `camY` (10-motor.js) reemplazan a `ROWS`/`H` donde se habla del mundo (no de la pantalla). `updateCam` sigue en Y cuando `WH>H`; el dibujo traslada por `(-camX,-camY)` y solo pinta las filas visibles. Una misión ganada queda abierta aunque se inserten misiones nuevas antes.

## Almacenamiento (`localStorage['robomisiones_v1']`)

```js
{ v:3, done:{misionId:true}, code:{misionId:[[pilas J1],[pilas J2]]},
  robot, robot2, robotH, robotB, robotF, robotC: [[pilas J1],[pilas J2]],   // «Mi robot» por juego
  vars:[nombres], sound, teacher, rival, frival, ctRecord }       // ctRecord: récord de 🪙 en Ciudad completa
```

## Cuentas y servidor

```
App ──POST text/plain {accion,…}──► Apps Script (servidor/Codigo.gs) ──► hoja de cálculo del profesor
```

- **Servidor:** `crearAPI(env).atender(pedido)` es lógica pura. `env` trae `db` (tablas como listas de objetos), `hash`, `azar`, `ahora`, `lock`, `prop` y `fijarProp`. En Google, `envGoogle()` usa `SpreadsheetApp`, `LockService` y `PropertiesService`; en las pruebas, una base en memoria. Pestañas: Cursos, Grupos (id `G…`, nombre, curso, `creador`), Alumnos (una fila por alumno: usuario, nombre e inicial, grupo, contraseña con sal, `debeCambiar` si tiene clave temporal), Progreso (el `store` del **grupo** en trozos de 45 000 caracteres), Sesiones (una por alumno y PC; las vencidas se borran juntas con `borrarFilas` → `db.borrarVarias`, un `deleteRows` por tramo) y Registro (tope `MAX_REGISTRO` = 5000 filas: al pasarlo borra las 1000 más viejas). Menú de la hoja: «3. Hacer una copia de seguridad» (`copiaSeguridad`). El panel baja las notas del curso en CSV (`notasCSV`/`exportarNotas` en `17-panel.js`, sin fórmulas: un texto que empieza con `= + - @` lleva `'`). **Un servidor por colegio:** cada colegio tiene su hoja y su URL; los datos no se mezclan.
- **Acciones:** `registrar` (un alumno crea el grupo con el código del curso), `agregar` y `quitar` (solo el creador; máximo 6, con contraseña temporal), `entrar`, `cambiarPass`, `bajar`, `subir` (con `base`: si el servidor tiene algo más nuevo responde `codigo:'conflicto'` con su estado), `ranking` (grupos del curso por puntos) y `profe.*` (`cursos`, `crearCurso`, `activarCurso`, `grupos`, `grupo`, `renombrar`, `editarAlumno`, `resetPass`, `quitarAlumno`, `mover`, `borrarGrupo`, `ranking`). Los errores traen `codigo`: `datos`, `sesion`, `permiso`, `conflicto`, `error`; el cliente usa `red` si no hubo respuesta.
- **Stores:** `usarStore(clave)` cambia el progreso en uso. El invitado usa `robomisiones_v1`; cada grupo `robomisiones_g_<grupo>` (dos integrantes en la misma PC ven el mismo progreso). Las cuentas que ya entraron en la PC, con su verificador para entrar sin internet, van en `robomisiones_cuentas` por usuario. En una cuenta, `save()` pone `store._t` (hora del cambio) y llama `alGuardar()`, que marca la cuenta como pendiente.
- **Mezcla:** `mezclar(local, otro)` suma `done`, toma `code` por misión y el resto de la versión con `_t` más nuevo, y deja `teacher` local.
- **Sincronizar:** cada 20 s, al ganar, al volver la conexión y con `sendBeacon` al cerrar. Al abrir el mapa (como mucho cada 15 s) baja el progreso del grupo y lo mezcla, para ver lo que los compañeros ganaron en otra PC. Nunca bloquea el juego.

## Cuidado con

- Las pruebas: `tests/probar_soluciones.py` (misiones con su solución y su `demo`), `tests/probar_progreso.py` (progreso, juego 2, mecánicas nuevas, sprites) y `tests/test_assets.py` (conversor de SVG).

- **Un juego nuevo** va en su propio archivo (por ejemplo `15-ciudad.js`), con su `<script src>` antes de `99-app.js`.
- **No uses módulos ES** (`type="module"`): Chrome los bloquea al abrir el archivo con `file://`.
- Las IDs de misión no deben cambiar: con ellas se guarda el progreso de los alumnos.
- `drawBubble(p)` espera un objeto con `x, y, w, h, bubble, bubbleT, held`.
- Si agregas un tipo de campo con opciones, agrégalo también a `optsFor()` y a la lista de selects en `partsInto()`.
- Cada motor guarda su estado en su propio objeto (`HB`, `BR`, `FB`). Reutiliza `parts` (partículas), `players`, `won`, `playing` y `lt` (cuadros desde el inicio).
