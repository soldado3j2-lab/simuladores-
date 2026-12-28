# Pendientes para la siguiente sesión

Lista corta de lo que falta (diciembre 2026). Lo más urgente va primero. Al terminar algo, táchalo aquí y en `CLAUDE.md`.

## A. Lo que tiene que hacer el profesor (probar a mano)

1. **Islas Neón y Cielo (nuevas):** jugar los 18 niveles, sobre todo los jefes `nj` (Arcade) y `kj` (Nube Tormenta), que solo se probaron con un bot. Revisar si la energía alcanza, si el código de las puertas se entiende y si el portal es fácil de usar.
2. **Pantalla «cuaderno abierto» (ya con su arte) y terreno nuevo:** revisar la pantalla del nivel en PC, tableta y celular (parado y acostado), y la tierra y las rampas nuevas (sobre todo la loma de `ps1`). La dificultad de los enemigos nuevos ya está bien («normal»).
3. **Los 10 niveles Solo** (Code Island, 8.º): `ps1 ps2 cs1 cs2 hs1 hs2 fs1 fs2 ds1 ds2`. Revisar si son muy difíciles y si el arte nuevo se ve bien.
4. **Pantalla temática:** ver si el fondo de cada mundo está bien así, o si lo quiere más fuerte o más suave.
5. **Desierto completo**, sobre todo el jefe Escarabajo (`b6`).
6. **Los 8 cooperativos con mecánicas** y el Murciélago Gigante (jefe de la Cueva).
7. **Mundo 5 · Taller de NPC** y las fichas de «Tu propio nivel» de los alumnos.
8. **Los 8 jefes nuevos y sus 8 revanchas 👑👑** de Code Island (`49-jefes.js`; solo se probaron con un bot): ver si cada uno se entiende sin ayuda y si la revancha es difícil pero justa, los **7 Solo 3** y los **4 Desafíos viejos** con su mecánica programable.
9. **Mina Bot (9.º):** los 3 jefes.
10. **Ciudad Tycoon (3.º BGU):** las misiones 1 y 2 (con teclado) y los textos.
11. **Avatar de cada alumno (nuevo):** que cada alumno arme el suyo, elegir el jugador 2 en el menú de la cuenta y ver si los premios (marcos e insignias) motivan.
12. **Modo aventura (nuevo):** probar que 5 estrellas den una vida, el panel «🎮 Tus teclas» al lado del juego, la pausa (botón o Esc) y si todavía hay lag en la PC (el juego se achica solo si va lento). Las ventanas ahora dejan sus botones fijos abajo: revisar en la laptop que todas se puedan cerrar. En la versión profe, el botón «🛡️ Invencible» para pasar rápido.
13. **Crear y retar (nuevo):** que dos grupos hagan un nivel cada uno, lo ganen, se pasen el código y jueguen el del otro. Ver si las piezas y los tamaños se entienden. Desde diciembre 2026 las piezas van a la izquierda y se pasa a programar con «🧩 Programar mi robot». El encargo 20 (31 piezas a crayón) ya está conectado.
13c. **Cajones:** ver con los alumnos si usan los cajones y la hoja grande; en la hoja normal, el tercer cajón queda a la derecha (hay que moverse o usar la hoja grande).
13b. **Mi robot en una sola hoja:** revisar con los alumnos si se entiende que lo nuevo de cada isla se borra al abrir cada nivel (desde el primer cooperativo o Solo).
14. **Cuentas de grupo:** probarlas con 2 o 3 grupos reales en Atenas School e INTIYAN. **Antes, pega el `Codigo.gs` de la entrega final** en las dos hojas y publica una Nueva versión (ver `servidor/LEEME.md`). Probar el botón «📥 Descargar notas (Excel)» y el menú «3. Hacer una copia de seguridad».
15. **Code Island en un celular de verdad, acostado** (un Android y un iPhone; solo se probó en un simulador): arrastrar bloques, escribir un número, caminar y saltar a la vez, jugar de a dos y la pantalla completa ⛶.
- **Movimiento vivo** (`42-movimiento.js`): juega los 8 jefes y un par de niveles con enemigos y di si algún efecto se ve exagerado o falta algo (sobre todo el aviso antes del salto del Rey Slime y la embestida del Yeti).
- **Aprende** (`43-aprende.js`, `44-aprende-taller.js`, fichas en `tools/fichas.py`): usar las 8 lecciones en clase, revisar los textos, el test y los 16 ejercicios con bloques, y mirar las notas en el panel. Pulir detalles que el profesor pida.

## B. Lo que sigue en Code Island (8.º)

1. ~~**Desafíos de los mundos viejos con las mecánicas nuevas**~~ ✅ (diciembre 2026): `dpr` resorte (solo impulsa con «subir» encima: 2,5 veces más), `dcu` cuerda hasta la bandera, `dhi` viento en la pared altísima (con ↑ de un toque hace falta el bucle) y `dfa` ascensor hasta la bandera de abajo (el ↑ decide «si ¿estoy en un ascensor? → bajar»). Falta que el profesor los juegue a mano.
2. ~~Islas Neón y Cielo~~ ✅ (diciembre 2026, `33-neon-cielo.js`): 9 niveles cada una, con jefe, Solo y Desafío.
3. ~~Poderes y objetos especiales~~ ✅ (`32-poderes.js`): orbe de energía, energía y cargadores, gemas, puertas con código, estrella de poder y portal propio. Idea para después: llevar orbes, gemas y códigos a los Desafíos de los mundos viejos.
4. ~~Las carpetas vacías `src/assets/ilustraciones-pendientes/neon` y `cielo`~~ ✅ borradas (entrega final).
5. ~~Personajes nuevos~~ ✅ los 6 están en el juego (encargo 10). También entró el Futbolista. El Capitán y el Guerrero andino ya se redibujaron como personajes originales (encargo 16).
6. Arte de los 7 enemigos nuevos (`docs/graficos/prompt-enemigos.md`); hoy se dibujan con código.
7. Opcional: usar las piezas `plat_<mundo>_lado` del encargo 9 (hoy el borde se dibuja con código).
8. Terreno de Fábrica, Taller y Neón: siguen con su relleno viejo (ladrillo, madera y metal combinan mejor); Neón no tiene rampas. Si el profesor quiere, pedir rampas dibujadas para esos mundos.
9. ~~**Arte pendiente (barrido, `docs/graficos/prompt-barrido.md`)**~~ ✅ encargos 11 a 16 conectados (diciembre 2026): enemigos con 3 poses (`eneIlus` en `34-enemigos.js`), cuaderno, mapas de las 7 islas con **dos caminos pintados** (claros sacados de `guia_isla_*.png` → `OW_ILUS_NODOS_ISLA` y `OW_ILUS_RAMAL`), jefe Nube Tormenta y su rayo, fondos altos y adornos de Neón y Cielo, objetos que eran de código (gema, estrella de poder, diana, pistas, puerta con código, cubo de hielo, nube, trampillas abiertas, aura) y los personajes **Capitán** (36 misiones) y **Guerrero andino** (42). Conversión: `tools/arte_encargos.py`. Falta que el profesor los mire jugando. Sin usar del cuaderno: regla, borrador, esquineros y resaltador.
10. Avatar ✅ (`36-avatar.js`). Idea para después: mostrar los retratos en el ranking y en el panel del profe.
11. ✅ **Encargo de arte 17 conectado (`docs/graficos/prompt-pasos.md`, 21 dibujos):** pasos para los que hoy se deslizan (Yeti, Robot de pruebas, Escarabajo, Arcade, pingüino, escorpión), aleteo (Murciélago Gigante, murciélago y pájaro), salto y mareado del Rey Slime, el Escarabajo hecho bola, bola de nieve, bola de arena, bomba y humo. Conectados y revisados en capturas (los pasos no saltan de lugar). El encargo 18 corrigió el Robot de pruebas al caminar (ya no se ve delgado) y la bomba (gris).
11b. ✅ **Encargo de arte 19 conectado (`docs/graficos/prompt-acciones.md`, 38 dibujos):** acciones de jefes, enemigos y personajes (lanzar, bombas, disparar, salto, picada, trepar, cuerda). Revisados en el juego; cada jefe carga todos sus dibujos al aparecer (`precargaJefe`).
11c. **Encargo de arte 22 (`docs/graficos/prompt-encargo22.md`, 16 dibujos, ✅ conectado en diciembre 2026):** `prepara` y `golpe` de los 8 jefes, en `src/assets/ilustraciones/jefe_<k>_{prepara,golpe}.webp` (`poseNuevaJefe`). Falta que el profesor juegue los 8 jefes y mire las poses (sobre todo el Murciélago, que está en la cueva oscura).
12. Llevar el «cuaderno abierto» a la pantalla de los demás juegos (hoy solo Code Island).

## C. Otros juegos (en pausa indefinida: el profesor quiere terminar bien Code Island primero)

- **Versión para celular:** ✅ en Code Island (diciembre 2026) con las skills `mobile-responsiveness` y `test-playable-web-games` (instaladas, ver `.claude/skills/FUENTES.md`): cuaderno apilado, celular acostado con el juego a pantalla y botones flotantes. Falta llevar lo mismo a las pantallas de los demás juegos y al mapa.

1. **Robo Royale (2.º BGU):** es el siguiente juego. Usar la skill `nuevo-juego` y preguntar primero al profesor.
2. **Modelo de dos juegos** en 10.º, 1.º BGU y 3.º BGU, como en 8.º y 9.º.
3. **Mapa de islas** en los demás juegos (hoy solo lo tiene 8.º).
4. **Desafíos y monedas** en los demás juegos.
5. **Gráficos** de los demás cursos (Mina Bot incluido).
6. **Ajustes:** el rival «Profe» de Brawl Bots es muy fácil; la misión 7 de Fútbol a veces se pierde por azar.

## E. Revisión de la entrega final (diciembre 2026)

Hecho: se quitó la casilla «Modo profesor» de la versión de los alumnos; el aviso de hoja vacía ya no se sale del primer cajón; servidor sin fila para las consultas, Registro con tope, sesiones vencidas en un solo borrado, copia de seguridad desde el menú y notas en CSV desde el panel.
Se midió y se dejó como está (no vale el riesgo): los juegos en pausa pesan ~170 KB (2 % del archivo) y las pruebas los usan; las imágenes ya están bien comprimidas (recomprimir baja solo ~5 %); el progreso de un grupo con todo hecho pesa ~130 KB y solo se sube cuando cambia; los ~88 SVG viejos sin usar pesan ~150 KB y sirven de respaldo.

## D. Ideas que el profesor pidió (hay que diseñarlas con él antes)

1. **Torneo en línea:** ranking del curso donde cada grupo sube su programa (reutiliza las cuentas).
2. **Mejoras del editor:** ~~deshacer (Ctrl+Z)~~ ✅ (`41-deshacer.js`: botones ↶ Deshacer y ↷, Ctrl+Z y Ctrl+Y; falta que el profesor lo pruebe con los alumnos), guardar y abrir el proyecto en `.json`, ejecución paso a paso, 3 estrellas por misión y un tutorial animado en la misión 1.

## Recordatorio para empezar

- Leer `CLAUDE.md`, `docs/ARQUITECTURA.md` y `docs/JUEGOS.md`.
- Después de cada cambio: `python tests/probar_soluciones.py` y las demás pruebas, todas en 0 fallos.
- El arte se pide con prompts en inglés y nombres de archivo en español (ejemplo: `docs/graficos/prompt-paquete-4.md`).
