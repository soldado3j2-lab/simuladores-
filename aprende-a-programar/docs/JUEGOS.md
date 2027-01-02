# Detalle de los juegos

## 8.º · Code Island (`GAME='robo'` y `GAME='robo2'`)

Plataformas en vista lateral, gravedad y cámara que sigue al robot cuando el mapa es más ancho que 20 casillas. Hay cooperativo de 2 jugadores en la misma PC (misiones 7 y 8, una pestaña por jugador). Son **dos juegos** con tarjetas separadas en la portada:

### Juego 1 · Code Island (`GAMES.robo`, `LEVELS`) — solo teclado

Cada habilidad nueva del robot **se programa** con un evento de tecla. El mundo Pradera borra el código en cada misión (se repite el movimiento hasta que se graba); desde la Cueva, «Mi robot» se llena con los controles anteriores y el alumno le suma la habilidad nueva. Pradera, Cueva, Hielo y Fábrica tienen 6 niveles cada uno (Nivel 1 y 2 largos, **3 cooperativos de fácil a difícil** y jefe), más el Taller de NPC.

| Mundo | Misiones (bloque nuevo) | Mecánicas |
|---|---|---|
| Pradera | **p1** Nivel 1 largo con estaciones (tecla, mover → saltar → coger → pegar → decir e inicio) · **p2** Nivel 2 largo con todo · cooperativos **pc1** «Turnos» (fácil: turnos en botones) → **pc** «Torre de robots» (🆕 apilarse: un robot se sube a la cabeza del otro) → **pc3** «Dos botones a la vez» (🆕 la reja necesita los dos botones pisados) · jefe b1 Rey Slime | llave/puerta, caja/botón/reja, slimes, muro rompible, puerta parlante |
| Cueva | **ca** «Bajo tierra» (estaciones: repaso, ⏳ esperar y «al hacer clic en ▶», agacharse, linterna con 🔋 batería (`bateria:600` cuadros: prendida se gasta, apagada se recarga) y 💡 correr = mover 9) · **cb** «Las profundidades» (también con batería) · cooperativos **cc1** «Dos pisos» (fácil: cada piso abre las rejas del otro) → **cc** «Una sola linterna» (🆕 solo el jugador 1 tiene luz; el 2 lo sigue) → **cc3** «Control remoto» (🆕 el jugador 2 no tiene teclas: se mueve con los mensajes que manda el 1) · jefe b2 **Murciélago Gigante** | vagonetas, rocas que caen, techo bajo `n`, zonas oscuras y sin luz, roca que rueda por zona |
| Hielo | **ha** «Ruta helada» (solo **bucles**, sin «si» desde la Fase 1: repetir = impulso con D; doble salto sin condición: «↑ → saltar 13 → doble salto 13»; ♾️ por siempre; zona final de **tormenta** `congela`: ninguna tecla arranca algo nuevo y solo sigue el «por siempre» que ya corría, por ejemplo «G → por siempre: saltar 12, mover 5») · **hb** «Cumbre nevada» · cooperativos **hc1** «Pista resbalosa» (fácil: agua y caja en un botón sobre hielo) → **hc** «Botones con reloj» (🆕 la reja queda abierta unos segundos después de soltar el botón) → **hc3** «Pase largo» (🆕 bloque «lanzar»: la llave vuela por encima del muro) · jefe b3 Yeti | hielo, agua, carámbanos, huecos con techo, muros de 5 y 6 casillas |
| Fábrica volcán | **fa** «La línea de montaje» (estaciones: repaso del Hielo + primer **si/si no** con ¿tocando el suelo?, escudo, planear y el bucle del juego: «al hacer clic en ▶ → por siempre → si ¿tecla presionada?», con una zona final sin teclas) · **fb** «La prueba final» (todas las habilidades; estación bonus «¿llevo un objeto?») · cooperativos **fc1** «Cinta en contra» (🎮 mando de 3 botones: el → decide con «si ¿peligro delante?»; cintas en contra y láser fijo) → **fc** «Constructores» (🆕 «poner bloque» y sensor «¿hueco delante?»: un solo botón de acción que pone puente o coge la llave) → **fc3** «Robot ayudante» (el jugador 2 es automático y decide con varios «si»: muro, láser y cinta; 🆕 «¿muro delante?») · jefe b4 Mecha X (mando de 4 botones, sin pegar con el escudo y se repara si te apaga: escudo automático con «si») | bandas, lava, láseres por zona, lago de lava de 15 casillas |
| Desierto (mundo 6, `29-islas.js`, `dificultad:true`) | **da** «Paredes de arena» (estaciones: repaso de saltar, coger y pegar, Cueva y Hielo; 🆕 sensor «¿toco pared?» (primero solo se mira en el monitor); 🆕 trepar: «subir» solo sirve pegado a una pared trepable y ahí no tiene límite; desde la Fase 3 ↑ es de pulso y se trepa con «repetir hasta que no ¿toco pared?: subir 4») · **db** «La gran duna» (también ↑ de pulso y «repetir hasta que») · cooperativos **dc1** «Escaladores» (fácil: cada torre trepable tiene un botón que abre la reja) → **dc2** «Puente de cajas» (🆕 las cajas quedan como piedras en la arena movediza) → **dc3** «Trepador automático» (🆕 el jugador 2 cruza solo con «por siempre: si ¿toco pared? subir, si no mover») · jefe **b6** Escarabajo Gigante (bolas de arena y rueda: hay que trepar un pilar) · Desafío **dde** «El explorador solo» (sin teclas: el robot decide solo con el sensor) | `T` pared trepable (con agarraderas; pegado a ella el robot resbala despacio), `U` arena movediza (camina lento y se hunde; si se hunde entero se apaga; pegado a una pared puede salir trepando), en el Desierto los pinchos son cactus |

Bloques nuevos de movimiento y acción: `agachar`, `dsalto` (solo en el aire, una vez por salto y con una pulsación nueva de tecla), `planear` (caída lenta), `linterna` (enciende/apaga) y `escudo` (aguanta láser, rocas y disparos, no lava ni caídas; con escudo el robot camina a 1,5).

### Niveles largos y estructura por mundo (`25-largos.js`, diciembre 2026)

El profesor pidió que el juego 1 sea **tipo plataforma**: niveles largos que recorren el mundo, con la cámara siguiendo al robot. Cada mundo tendrá **4 niveles**: Nivel 1 (largo, enseña los bloques nuevos del mundo en **estaciones 🧩**), Nivel 2 (largo, todos los bloques abiertos), **Cooperativo** (puzzle de una pantalla para 2 jugadores) y **Jefe** (una pantalla). Los niveles largos son de 1 jugador.

- `long:true`: la cámara sigue al robot y las estrellas son bonus.
- `'$'` en el mapa = estación (`stations[k]`, de izquierda a derecha). Con `blocks` pausa el juego, muestra «¡Bloque nuevo!», la paleta crece (`level.blocks`, `newBlocks` y `explain` son getters) y el botón dice «▶ Seguir». Sin `blocks` es solo punto de control. Al perder o al volver a pulsar Jugar se empieza en la última estación tocada (se olvida al abrir el nivel desde el mapa). `store.est[id]` guarda cuántas abrió.
- `inicio`: bloques con los que empieza el Nivel 1; `newBlocks` debe listar también los de las estaciones (así los cuentan los niveles siguientes).
- `'Q'` = puerta parlante: se abre cuando un robot cerca usa «decir». Se dibuja con brillo morado y un globo «¡Háblame!»; la puerta `'D'` (llave) lleva candado dorado y un cartel con la llave (`puertasSenal` en `25-largos.js`), y la de código `'&'` es de metal con su cartel. Así las tres se distinguen a simple vista.
- Pruebas: `EST.auto=true` hace que las estaciones no pausen. Las grabaciones (`demo`) de los niveles largos se generan con un robot automático que juega con la solución.
- Estación «idea» 💡: `{titulo,texto,pista}` sin `blocks`; pausa para cambiar el programa sin bloque nuevo (por ejemplo, correr = «mover 9»). Al pulsar «▶ Seguir» arrancan los «al hacer clic en ▶» agregados en la pausa.
- `zonas: [{de, a, …}]` (columnas): `dark` (oscuro con cristales), `lamp` (oscuro sin cristales: linterna), `laser` (láseres siempre encendidos), `sinTeclas` (se apagan los «al presionar tecla»: hay que usar el bucle del juego), `congela` (tormenta: ninguna tecla arranca algo nuevo, pero lo que ya corre sigue), `roca: {speed, delay}` (roca gigante que rueda desde `de` y se rompe en `a`) y `aviso` (texto al entrar). Se aplican al robot 1 en cada cuadro (`zonaUpdate`).
- La **caja** suelta en el suelo sirve de escalón para los robots (los cooperativos la usan para llegar a una llave en lo alto).
- Ids: `ca cb cc`, `ha hb hc`, `fa fb fc` reemplazan a `c1 c2 c4 c5`, `h1 h2 m10 h4 h3` y `f1 f2 f4 f5`; `normalizar()` pasa el progreso viejo (cualquiera de las viejas → Nivel 1; la última o el jefe → los tres).
- **Hecho:** Pradera, Cueva, Hielo y Fábrica. El Taller de NPC conserva sus 7 lecciones cortas (cada una programa un enemigo), «Tu propio nivel» y el jefe `b5` «Robot de pruebas» (`boss:'bigbot'`: camina, dispara orbes altos y bajos que se saltan o se esquivan agachándose, salta hacia el robot y queda mareado: ahí se le pega con la embestida; 5 golpes).
- **Nivel 1 = repaso (`reset:true`):** al abrir el Nivel 1 de cualquier mundo, «Mi robot» queda vacío (salvo en Modo profe y en la versión profe). Las primeras estaciones repasan lo aprendido: mover y saltar, coger (en todos), agacharse y linterna (desde el Hielo), repetir, doble salto y si/si no (en la Fábrica). Después vienen las estaciones de lo nuevo del mundo. **El Nivel 2 también empieza vacío** (`reset:true`, pedido del profesor: que lo repitan varias veces para que se lo aprendan).
- **Después del Nivel 2 se queda todo (diciembre 2026):** el Nivel 1 y el Nivel 2 de cada isla empiezan vacíos, así lo nuevo de la isla se programa 2 veces. Desde el primer cooperativo o el primer Solo (y en el jefe), «Mi robot» guarda todo lo programado y no se borra nada (pedido del profesor; antes se borraban las teclas con lo nuevo de la isla en cada nivel).
- **Cajones y hoja grande (`38-cajones.js`, diciembre 2026):** las teclas del robot se acomodan solas en columnas con nombre (🏃 Movimiento, ⚡ Ataques, ✨ Especiales; la primera vez se reparten según sus bloques). El alumno arrastra cada tecla al cajón que quiera, les cambia el nombre (✏️), agrega cajones (➕) y quita los vacíos (🗑). Las teclas que ya venían guardadas de niveles anteriores llevan «📦 de antes». El **orden** se guarda nivel por nivel en `store.cajones["<nivel>#<jugador>"]` `{c:[{n,ids}],antes}`; el programa sigue siendo uno. **Hoja grande (se cambia sola, pedido del profesor):** clic en los bloques → la hoja ocupa casi todo y el juego queda pequeño a la derecha; clic en el juego o ▶ Jugar / ▶ Seguir → el juego vuelve grande y la misión se pliega. El botón «🔍 Hoja grande» sigue. Una tecla entera que se arrastra conserva su `id` (`startDrag` en `07-arrastrar.js`).
- **Una sola hoja:** en Code Island ya no se ven las pestañas «🤖 Mi robot» / «📍 Este nivel» (confundían). Todo va a «Mi robot»; lo que un alumno tenía en «Este nivel» pasa solo a la hoja al abrir la misión (`renderZone`).
- **Arte del encargo 3:** estaciones (bloque, idea, punto de control apagado/encendido), carteles antes de cada zona (roca, imán, láser, oscuro), compuertas y botones rojo/azul/verde, la roca que rueda, la puerta que habla e íconos de nivel en el mapa.
- Mapa: primero tarjetas grandes de mundo con su fondo SVG; al hacer clic, sus niveles (Nivel 1, Nivel 2, Cooperativo, Jefe). Lo usan todos los juegos.

### Camino Solo, niveles verticales y rampas (`30-solo.js`, `31-terreno.js`, diciembre 2026)

Pedido del profesor: en casa, un alumno solo no podía llegar al jefe porque los cooperativos son de 2. Ahora, **después del Nivel 2 el camino se bifurca**: «👥 Con compañero» (los 3 cooperativos) o «🧗 Solo» (3 niveles). **Cualquiera de los dos abre el jefe.** Los niveles Solo son **verticales** (se sube o se baja; la cámara sigue al robot en Y) y cada mundo trae una mecánica nueva:

| Mundo | Niveles | Mecánica (letra en el mapa) | Sensor |
|---|---|---|---|
| Pradera | `ps1` Resortes del jardín, `ps2` La torre del roble (sube) | resorte `=`: rebota solo | «¿piso un resorte?» |
| Cueva | `cs1` El pozo profundo (baja), `cs2` Cuerdas hacia la salida (sube) | cuerda `\|`: se resbala despacio, se salta desde ella | «¿toco una cuerda?» |
| Hielo | `hs1` Corrientes de aire (sube), `hs2` La grieta (baja) | viento `%`: empuja hacia arriba | «¿hay viento?» |
| Fábrica | `fs1` Ascensores (sube), `fs2` Bajada al volcán (baja) | ascensor `Y` **programable** (topes invisibles `+`; `mecProg` + `soloAscensor`: «subir»/«bajar» solo mueven el ascensor) | «¿estoy en un ascensor?»: el ↑ (o el ↓) decide entre mover el ascensor y saltar (o agacharse) |
| Desierto | `ds1` La torre que se desmorona, `ds2` El pozo de arena | arena suelta `S`: se cae 5 cuadros después de pisarla y vuelve | «¿piso arena suelta?» |

- **Solo 3 (diciembre 2026, fase 6 del plan):** un tercer Solo por isla (menos el Taller) que junta el concepto de la isla con dos mecánicas: `ps3` «El camino de las cajas» (caja → botón → reja → resortes → llave → puerta), `cs3` «La mina a oscuras» (cuerda sobre pinchos, trampilla con reloj, batería), `hs3` «Cueva de hielo» (oscuro; en la zona `congela` solo sigue el bucle que ya corría), `fs3` «Fábrica de colores» (caja `ñ` de color al azar, barrera roja `h` y azul `k` que solo deja pasar con la caja de su color; sensor «¿llevo caja roja?» `scajaroja`), `ds3` «Templo oscuro» (trepar con «repetir hasta que no ¿hay viento?»), `ns3` «El ascensor de los pisos» (`pisos:[filas]`: el ascensor va al piso que se le pide con «ascensor: ir al piso» `pw_piso`; W/S cambian la variable «piso») y `ks3` «La gran tormenta» (resorte, llave, slime, puerta, viento y nubes; solución con bloques propios). Las zonas aceptan `r0`/`r1` (banda de filas de los pies del robot) para cubrir solo una altura.
- `solo:true` en el nivel. `isUnlocked` (05-pantallas.js): el Solo 1 se abre con el Nivel 2; el jefe se abre con el último coop **o** el último Solo. `sigNivel(i)` decide el «Siguiente →» (después del último coop salta los Solo).
- En los mundos viejos la mecánica es **automática**. **Desde el Desierto todo se programa**: con `mecProg:true` el resorte no rebota (pero «saltar» sobre él llega a 22), en cuerda y viento «subir» no tiene límite, y el ascensor se mueve solo con «subir»/«bajar» de quien va encima. En el Desierto, `ds1` pide un reflejo «si ¿piso arena suelta? → saltar» y `ds2` lo combina con «y» + «¿tecla presionada?» (sin el reflejo no se gana: `cheat`).
- `level.monitor`: lista de sensores que se ven en el monitor de abajo (`hudIslas`, 29-islas.js).
- Mapa de la isla: los nodos Solo salen en un ramal punteado aparte (`owConRamal`/`owRamalSVG` en 26-mapa-mundos.js; `OW_ILUS_RAMAL` fija posiciones donde el automático choca).
- **Rampas** (`31-terreno.js`): `'/'` sube a la derecha y `'\'` baja. No son sólidas: `rampaY` pone al robot sobre la pendiente al final de `moveY` y `rampaPaso` lo deja subir escalones de hasta 16 px en `moveX`. `bordesBloque` dibuja contorno de tinta y sombra en los lados expuestos de los pisos; el relleno lleva un velo de papel y se oscurece con la profundidad.
- **Arte del encargo 9** (`docs/graficos/prompt-paquete-4.md`, ya conectado): rampas `plat_<mundo>_rampa_sube/baja` (las dibuja `drawRampa`), rellenos con dibujo `plat_<mundo>_relleno2/3` (2×2 casillas; `rellenoVariante` en 28-arte-ilus.js los pone en 2 de cada 7 bloques de 2×2 que son todo relleno), mecánicas `mec_*` (`tileSoloIlus` y `drawAscensor` en 30-solo.js; si no cargan, se dibujan con código), fondos altos `fondo_<mundo>_alto` para los niveles verticales (`fondoAlto` en 11-dibujo.js: se ajusta al ancho y sigue a la cámara) y adornos de pantalla `adorno_<mundo>` (al lado del título) y `esquina_<mundo>` (esquina de abajo a la izquierda, detrás de los paneles), puestos por `temaMundo`. `ico_solo` es el ícono de los nodos Solo del mapa. `plat_<mundo>_lado` llegó pero no se usa (`bordesBloque` ya dibuja el costado). Lo de la isla Cielo espera en `src/assets/ilustraciones-pendientes/cielo/`.
- **Pendiente:** el profesor juega a mano los 21 Solo (sobre todo los 7 Solo 3); versión programable de cada mecánica en los Desafíos de los mundos viejos.

### Poderes e islas Neón y Cielo (`32-poderes.js`, `33-neon-cielo.js`, diciembre 2026)

El profesor pidió poderes, cosas para recolectar y puertas con un código que se va encontrando. Todo se programa con bloques nuevos (prefijo `pw_`).

**Poderes y objetos (casillas del mapa):**

| Casilla | Qué es |
|---|---|
| `o` diana | Un orbe la activa y abre el grupo de puertas de energía `J` más cercano |
| `J` puerta de energía | Se abre con su diana |
| `z` cargador | Recarga la energía del robot que lo toca |
| `q` gema | Se recolecta; el monitor cuenta las gemas |
| `u` puerta de gemas | Se abre con `level.gemasPuerta` gemas (o con todas) |
| `?` pista | Da una cifra de `level.codigo` (en orden de columna) |
| `&` puerta con código | Se abre si un robot cercano **dice** el código completo |
| `@` estrella de poder | 7 s de inmunidad; los slimes que toca se apagan |
| `S` nube (Cielo) | Se esfuma 20 cuadros después de pisarla y vuelve al rato |

- **Orbe de energía** («lanzar orbe de energía ⚡»): rompe paredes `W`, congela slimes 5 s, activa dianas y le pega al jefe cuando se puede. Con `level.energia` cuesta 25 de energía; sin energía, el robot se **sobrecarga** (queda mareado 1,5 s). Un orbe a la vez por robot.
- **Portal propio** («poner portal aquí», «viajar al portal», sensor «¿hay portal?»): el portal **recuerda un lugar** como una variable (el monitor muestra su columna y fila). Va en el suelo, se usa una vez y entre poner y viajar hay medio segundo de espera. La solución tipo es una sola tecla: «si ¿hay portal? viajar, si no poner».
- Reporteros «mi energía ⚡», «gemas recogidas 💎», «código encontrado 🔢»; sensores «¿tengo poder?», «¿diana o slime delante?».
- El panel de arriba a la derecha muestra energía, gemas, las cajas del código y el portal.

**Mundo 7 · Ciudad Neón** (energía y orbes): `na` (Nivel 1 largo con estaciones: repaso, orbe, energía con «si mi energía > 24»), `nb` (Nivel 2 largo: gemas, código, slimes), cooperativos `nc1` (cargador y energía repartida), `nc2` (código de 3 cifras), `nc3` (un robot sin energía y una torreta ayudante), Solo `ns1`, `ns2` y `ns3` (torres con cargadores; puerta con código de 4 cifras), jefe `nj` **Arcade** (dispara orbes altos y bajos; cuando muestra la pantalla, un orbe en la diana lo marea y ahí se le pega; con poca vida suelta slimes) y Desafío `nde`. **Fase 4 (variables):** `na` enseña la variable propia «orbes» (Z de pulso `pulso:['KeyZ']`: si energía > 24 → orbe y cambiar orbes en 1) y termina en una puerta `&` con `cuenta:{valor:'orbes'}`: se abre cuando el robot **dice** cuántos orbes lanzó (`PW.lanzados`); `nb` agrega × + − y su puerta pide «gemas × 2» (`valor:'gemas2'`); `nde` pide un contador automático (el programa sin la variable no gana). El monitor muestra «📦 nombre = valor» por cada variable que usa el programa (`pwVarsUsadas`).

**Mundo 8 · Reino del Cielo** (portal propio y nubes): `ka` (Nivel 1 largo: pozos con llave abajo, portal y «¿hay portal?»), `kb` (Nivel 2 largo: nubes, gemas y código), `kc1` (portal para volver por el compañero), `kc2` (código de 3 cifras repartido), `kc3` (control remoto con mensajes: el robot 2 es automático), Solo `ks1` (torre de nubes sobre el vacío), `ks2` (pozo con estrellas en las repisas) y `ks3` (repaso final), jefe `kj` **Nube Tormenta** (deja caer granizo donde estás; cada tanto baja a dormir a la plataforma alta: se sube por las nubes, se deja el portal arriba y se viaja cuando duerme) y Desafío `kde` «Ida y vuelta» (sin teclas: portal en el inicio, ir por la llave y volver). **Fase 5 (funciones, sin obligar):** `ka` termina con la estación «bloque propio 🧩» (`f_def`/`f_call`: «definir usar portal»); `kb` empieza con «bloque con valor 🎚️» (`f_defp`/`f_callp`/`f_param`: «salto (valor)», ↑ usa «salto con 13»); `kde` se resuelve con «buscar la llave» y «volver a casa». Las soluciones usan funciones, pero el programa sin ellas también gana.

Neón y Cielo heredan los controles del Desierto (↑ trepa si toca pared), así que tienen `trepar:true`. Las grabaciones se hicieron con el planificador de la sesión (robot que juega la solución); los jefes `nj` y `kj` se probaron con un bot (ganó 3 de 3) y hay que jugarlos a mano.

### Enemigos nuevos y pantalla del nivel (`34-enemigos.js`, `35-pantalla-nivel.js`, diciembre 2026)

**Enemigos (uno por mundo).** En el mapa van con la letra `G`; el tipo sale del mundo del nivel. Se apagan con «pegar» y se congelan con un orbe, como el slime, y el sensor «¿slime cerca?» también los ve.

| Mundo | Enemigo | Habilidad |
|---|---|---|
| Pradera | Abeja | Vuela en ondas de lado a lado, a la altura de la cabeza: no saltes debajo |
| Cueva | Murciélago | Cuelga del techo y baja en picada cuando pasas debajo |
| Hielo | Pingüino | Camina despacio; si te ve delante, se desliza muy rápido |
| Fábrica | Torreta | No se mueve; parpadea en rojo y lanza una chispa recta |
| Desierto | Escorpión | Escondido en la arena (no hace daño); sale si te acercas y te persigue un rato |
| Neón | Dron | Te sigue volando, pero no se aleja de su casa |
| Cielo | Pájaro | Patrulla en el aire y se lanza en picada si pasas debajo |

Están en el Nivel 1 (2 enemigos) y el Nivel 2 (3) de cada mundo (`ENE_PUESTOS`). Las grabaciones de esos 14 niveles se rehicieron con un robot que juega la grabación vieja y presiona «pegar» cuando un enemigo nuevo está delante. Se dibujan con código; el encargo de arte está en `docs/graficos/prompt-enemigos.md`. Arreglo: el slime en acuarela caminaba mirando hacia atrás (el dibujo mira a la derecha).

**Pantalla del nivel (solo Code Island): cuaderno abierto.** El profesor lo eligió en diciembre 2026 (no quería todo dentro de cajas redondeadas). La pantalla es un cuaderno de espiral abierto sobre un pupitre de madera: la página izquierda tiene los bloques en hoja de líneas con margen rojo; en el medio va la espiral; la página derecha es una hoja cuadriculada del color del mundo, con la misión escrita en la hoja (el título con resaltador) y el juego pegado como foto con cinta y su pie de foto a lápiz («✎ Mundo · Nivel»). Los botones son pestañas de colores que salen del borde de arriba del cuaderno y el título es una etiqueta pegada. Al pulsar ▶ Jugar la misión se pliega y queda solo la meta («📖 Ver misión» la abre). En tableta y celular las páginas van una encima de otra (primero el juego) con la espiral de lado entre ellas.

**Celular acostado (diciembre 2026, `50-celular.js`).** El nivel tiene dos vistas: 🎯 Misión (juego y texto) y 🧩 Bloques (editor entero). ▶ deja solo el juego. El pulgar izquierdo mueve: vale toda la esquina y se desliza de ← a → sin levantarlo («correr» va arriba de →). El derecho tiene «saltar» y «pegar» grandes y lo demás en arco, con dibujo y la tecla del programa en la esquina. Con dos jugadores, el 1 va a la izquierda y el 2 a la derecha. ⚙ detiene el juego para arrastrar los botones y cambiar su tamaño (se guarda en ese celular, `robomisiones_celular`); ■ sale. En la lista de bloques, deslizar hacia arriba o abajo la recorre y hacia el lado saca el bloque. ⛶ pone la pantalla completa (en iPhone el navegador no lo permite). Parado, invita a girar el celular. Prueba: `tests/probar_celular.py`.

**Celular (skills `mobile-responsiveness` y `test-playable-web-games`).** Probado con iPhone 13 (parado y acostado), Galaxy S9+ e iPad Mini: sin desborde hacia los lados, sin errores en la consola y los botones táctiles mueven al robot. En el celular parado las pestañas «Por puntos» y «Pista» quedan solo con su ícono. Con el celular acostado el juego ocupa el alto de la pantalla y los botones táctiles flotan encima (flechas a la izquierda, acciones a la derecha) solo mientras se juega. Al pulsar ▶ Jugar la página se mueve sola hasta el juego. Los botones miden al menos 40 px y se respeta la zona del notch (`viewport-fit=cover`). **Zoom de los bloques:** botones − / + en la barra del editor (de 50 % a 130 %, se guarda en la PC); en el celular empieza en 70 % y la paleta es más angosta, para que quede espacio para programar. **Arte del cuaderno (encargo 12, ✅ conectado):** pupitre de madera, papel con fibra, tapa de cartón teñida con el color del mundo, espiral dibujada (`cua_espiral_v/h`, armadas por `tools/cuaderno_arte.py`), etiqueta del título, pestañas de papel teñidas, cinta adhesiva sobre la foto del juego, lápiz, sacapuntas y clip sobre la mesa (solo en pantallas anchas) y 2 garabatos del mundo en los márgenes. `35-pantalla-nivel.js` pasa las imágenes al CSS como variables `--cua-*` y pone `html.cua-arte`; sin las imágenes queda el cuaderno hecho con CSS. Sin usar todavía: regla, borrador, esquineros de foto y resaltador. **Laptops (pedido del profesor):** en pantallas bajas (≤ 900 px de alto) se esconden los consejos de abajo, el pie de foto va encima del borde de la foto y la misión plegada ocupa una línea: el juego llega al ancho de la hoja. Las pestañas son de papel liso con borde de tinta (el dibujo de pestaña se veía borroso), la etiqueta del título está recortada para que el texto no se salga y el lápiz solo sale en pantallas de 1500 px o más.

**Barrido de arte (encargos 11, 13 a 16, ✅ conectados).** Enemigos en acuarela (`ene_<tipo>_<pose>`, la pose sale del estado: vuela, cuelga, desliza, aviso, escondido, picada; apagado al golpearlo). Mapas de las 7 islas con los dos caminos pintados: el principal (1, 2, cooperativos, jefe, desafío) y el ramal Solo por su sendero (ya no se dibuja la línea punteada). Nube Tormenta (`jefe_tormenta_*`, mareada mientras descansa) con rayos (`rayo_tormenta`). Objetos: `obj_gema`, `obj_estrella_poder`, `obj_diana(_ok)`, `obj_pista_cerrada/abierta` (la cifra se escribe encima), `obj_puerta_codigo_cerrada/abierta`, `obj_cubo_hielo` (enemigo congelado), `mec_nube(_rota)`, `obj_trampilla_<color>_abierta`, `fx_aura_poder`. Personajes nuevos: Capitán (36 misiones) y Guerrero andino (42). Si falta un dibujo, queda el de código.

**Terreno que combina con el dibujo (diciembre 2026).** Antes la tierra de relleno era un dibujo pálido en espejo («caleidoscopio») que no se parecía a la tierra de las piezas del piso, y las rampas eran triángulos rectos con una raya. Ahora, en Pradera, Cueva, Hielo, Desierto y Cielo (`tools/terreno_rellenos.py`):
- **Relleno** de 320×320 (4×4 casillas, se repite menos), armado a parches con la misma tierra de la pieza «centro», sin espejos ni velo de papel.
- **Rampas** con la orilla de la pieza inclinada (el pasto sigue de pie y tiene el mismo grosor que en el piso plano); el pie de la orilla sigue en la casilla de abajo (`rampaPie`), así una loma no parece una caja.
- **Orillas:** si debajo sigue el piso, la pieza se funde con el relleno y el relleno solo va donde la pieza tiene dibujo (`celdaOrilla`): la orilla curva de un borde ya no deja un cuadrado detrás.
- Los adornos del relleno (fósil, cristal, roca…) son solo el dibujo, con fondo transparente, puestos encima.
Fábrica, Taller y Neón siguen con su relleno de antes.

### Estrella de programador ⭐ (`40-estrella.js`, diciembre 2026)

Una estrella extra por nivel si el programa **usa** el concepto de su isla mientras se juega: Pradera, 3 teclas distintas; Cueva, esperar, al empezar ▶ o mensajes; Hielo, repetir o por siempre; Fábrica, si; Taller, y, o, no, <, >, =; Desierto, repetir hasta que; Neón, variable propia o + − ×; Cielo, bloque propio. No hace falta para ganar; si no la ganan, la ventana de victoria dice cómo. Sale en el mapa, suma 1 punto en el ranking y da la insignia «Programador» con 10.

### Pasos y aleteo (encargo 17, diciembre 2026)

Pedido del profesor: el slime parece caminar, pero otros se deslizan quietos. Los jefes que caminan (Yeti, Robot de pruebas, Escarabajo y Arcade), el pingüino, el escorpión, el murciélago y el pájaro tenían un solo dibujo al moverse. El encargo 17 (`docs/graficos/prompt-pasos.md`) pide un segundo dibujo de cada uno. El código ya los alterna solos cuando existen: `bossPaso` y `pasoJefeExtra` (jefes; solo si de verdad se movieron desde el cuadro anterior, `seMueve`), `alterna` (enemigos) y `proIlus` (bola de nieve, bola de arena y bomba). Si un dibujo no llegó, se usa el de siempre. Los 21 dibujos ya están conectados. Un dibujo nuevo solo se usa cuando ya terminó de cargar (`listoIl`); así el jefe nunca parpadea al dibujo de código en el primer cuadro. La prueba «pasos y aleteo del encargo 17» de `probar_progreso.py` lo revisa con y sin los dibujos.

### Estilo «a mano» de la interfaz (diciembre 2026)

Pedido del profesor: los «rectangulitos redondeados» se veían comunes. Eligió la mezcla B + A (`app.css`, sección «ESTILO A MANO»; los filtros SVG `#fMtinta` y `#fMacuarela` están al inicio de `src/index.html`):
- **Lo que se pulsa** (botones, tarjetas de juego, de mundo y de nivel, opciones del avatar, ventanas) es **papel recortado**: borde irregular con una máscara (`--m-corte1..3`, `--m-alto` para lo alto), una línea de tinta temblorosa (`::after`) y un poco chueco; al pasar el mouse se endereza.
- **Lo que solo informa** (marco del mapa, ficha del nivel, panel del profe) **no tiene borde**: es una mancha de papel con acuarela que se funde con el fondo (`::before`).
- La foto de la portada va como foto pegada. La pantalla del nivel (cuaderno y pestañas) no cambia.
- Como la máscara corta lo que sale del borde, ahí no se usan sombras ni `outline`: lo elegido se marca con papel verde y tinta verde.

### Pantalla temática por mundo (diciembre 2026)

Al entrar a una isla o a uno de sus niveles, `temaMundo()` (05-pantallas.js; la llaman `show` y `renderMap`) pone `body[data-mundo]` y `--fondo-mundo` (la acuarela `fondo_<mundo>` con velo de papel). En `app.css` cada mundo cambia `--lapiz`, `--verde`, la barra de arriba y los bordes de los paneles, y suma un adorno (🌼 💎 ❄️ ⚙️ 🔧 🌵). Las hojas del cuaderno siguen de papel. La portada y el mapa de islas quedan sin tema.

### «🎨 Mi robot»: personalizar el robot (diciembre 2026)

Botón **🎨 Mi robot** en el mapa de Code Island (`27-personaje.js`). El robot es **del grupo**: se guarda en `store.look` y viaja con el progreso.

- **Colores:** 8 libres (azul, rojo, verde, morado, rosado, turquesa, naranja, grafito) + 2 de premio: **plateado** (vencer a los jefes de los 4 mundos) y **dorado** (ganar los 4 Desafíos). Se pinta cambiando `#0A84FF`/`#0062CC` de los SVG del robot y los azules de `map_robot.svg`. Con el robot ilustrado (paquete 2, `28-arte-ilus.js`) se cambia el tono de las partes azules del dibujo. El jugador 2 es el robot verde menta; si el 1 elige verde o turquesa, el 2 va en naranja. (Sin el arte nuevo: el 2 va en naranja, o en azul si el 1 elige naranja.)
- **Accesorios** (uno por lugar: cabeza, cara, cuello, espalda): al inicio gorra, audífonos y gafas de sol; Pradera → moño; Cueva → casco minero; Hielo → gorro de lana y bufanda; Fábrica → gafas de soldador; vencer a un jefe → corona; 1, 2 y 3 Desafíos → mochila cohete, sombrero de copa y corbatín; los 4 mundos → capa; todo el juego → birrete. Se dibujan con `ASSETS.acc_<id>` (moño: `acc_moño` o `acc_mono`) encima de la pose; mientras no llegue el dibujo salen como «✏️ dibujo en camino». Con el paquete 3 hay 16 más, uno cada 2 misiones ganadas (2, 4, … 32): sombrero de paja, orejas de gato, lentes de estrella, cinta roja, boina de artista, pañuelo pirata, orejeras, banda ninja, parche pirata, sombrero de explorador, antena de rayo, visor de un ojo, sombrero pirata, aureola, pelo dorado y medalla de campeón (el profe puede cambiar el número en `gana`, `27-personaje.js`). En acuarela se dibujan `ILUS.acc_<id>` sobre las 15 poses; la espalda va detrás del robot.
- **Personajes:** por ahora solo Robo; dos lugares «Llega pronto» (2 y 4 Desafíos) para cuando lleguen los SVG `pj_<nombre>_<pose>`.
- En la **versión profe** todo sale desbloqueado (la casilla «Modo profesor» se quitó de la versión de los alumnos en la entrega final).

### Avatar de cada alumno (`36-avatar.js`, diciembre 2026)

Pedido del profesor: cada integrante del grupo tiene **su propio avatar**, que es también **el personaje con el que juega**. El progreso sigue siendo del grupo; el avatar es de cada alumno.

- **Dónde se guarda:** `store.looks[usuario] = {color, acc, pj, marco, insignia, _t}`. Viaja con el progreso del grupo (el servidor no cambió). Al juntar versiones (`mezclar`), por cada alumno gana la que tenga el `_t` más nuevo, así nadie pisa el avatar de otro. Lo que llega de otra PC pasa por `avValidar` (lo inválido o no ganado vuelve a robot · papel · aprendiz).
- **Qué se elige** (botón **🎨 Mi avatar** del mapa, o «Cambiar mi avatar» en el menú de la cuenta): personaje, color y accesorios del robot, **marco** del retrato y **insignia**. Se desbloquean con el **progreso del grupo**: marcos de madera (3 misiones), uno por isla terminada, oro (3 jefes) y arcoíris (todo); insignias Aprendiz, Trotamundos, Equipo (5 cooperativos), Escalador (4 Solo), Cazajefes (2 jefes), Cazamonedas (2 Desafíos), Programador (10 estrellas de programador ⭐), Mente brillante (40 misiones) y Leyenda.
- **Dónde se ve:** el chip de la cuenta (retrato pequeño), la lista del grupo (retrato e insignia de cada uno), el mapa de islas (el robot del mapa usa el avatar) y el juego (jugador 1).
- **Jugador 2:** en el menú de la cuenta, «¿Quién juega contigo en esta computadora?». El compañero elegido juega los cooperativos con su avatar; «Nadie» deja el robot menta. Se guarda solo en esa pestaña (`sessionStorage`, `robomisiones_j2`) y se borra al cerrar sesión.
- Al entrar, si el alumno aún no arma su avatar, sale un aviso y el botón brilla. El invitado (sin cuenta) sigue usando `store.look` como antes.
- Todavía no sale en el ranking ni en el panel del profe.

### Desafíos y monedas (diciembre 2026)

Pedido del profesor: cada mundo termina con un **Desafío** opcional y difícil que usa todo lo aprendido. Si un grupo lo gana, gana **una moneda** (el profe da monedas reales que se juntan para una impresión 3D).

- Campo `desafio:true` en la misión. Va **después del jefe** de su mundo. Es opcional: `isUnlocked` (`05-pantallas.js`) salta los desafíos, así que el mundo siguiente se abre al ganar el jefe.
- Etiqueta «🪙 Desafío», nodo dorado en el mapa de la isla y mensaje de moneda en la ventana de victoria (`finishLevel`).
- `calcResumen` (`16-cuentas.js`) sube `desafios:[ids]` y cada desafío vale 5 puntos. El servidor guarda en la columna `monedas` de **Grupos** las que el profe ya entregó (acción `profe.moneda`). En una hoja antigua la columna se agrega sola (`hojaDe`).
- Panel del profe → pestaña **🪙 Monedas**: por grupo, las ganadas y las por entregar; al tocar una moneda se marca entregada (y se puede deshacer).
- Panel del profe → columna **«💥 Caídas»** en la tabla de grupos (total, `calcResumen().caidas`; botón «por nivel») y, en **👀** de cada grupo, arriba de los programas, la tabla **«💥 Veces que se apagó el robot por nivel»** (diciembre 2026, pedido del profesor). Cada vez que el robot se apaga en un nivel que el grupo todavía no completó se suma 1 (`caidaAnota` en `10-motor.js`, `store.caidas`); al completarlo la cuenta se congela. No cuenta en el nivel libre, el editor ni la versión profe.
- **Teclas:** el bloque «al presionar tecla» y el sensor «¿tecla presionada?» traen todas las letras de la A a la Z y los números del 0 al 9 (`KEYS` en `01-configuracion.js`).
- **Volver a leer las indicaciones (diciembre 2026, pedido del profesor):** la ventana «🧩 ¡Bloque nuevo!» / «💡 ¡Idea nueva!» de cada estación se puede abrir otra vez: tocando la estación ya alcanzada en el juego (el juego espera en pausa), tocando el aviso de pausa, o con los botones «📖 Indicaciones» de «Ver misión» (`estLista`, `estVer` y `estModal` en `25-largos.js`).
- Los 4 desafíos de 8.º (una pantalla, 1 jugador, demos grabadas con el robot de prueba):
  - `dpr` **La torre del jardín** (Pradera): tres pisos; hay que subir la caja al segundo piso para el botón, coger la llave, romper el muro y abrir la puerta.
  - `dcu` **El lago escondido** (Cueva, oscuro con linterna): el lago solo se cruza **corriendo**; roca con ritmo, pinchos que solo se ven con linterna, túnel agachado y llave.
  - `dhi` **El glaciar** (Hielo): llave por el hielo, agua que se cruza con salto + impulso, pared que solo se sube con **doble salto**, carámbanos. Desde la Fase 2 la tecla ↑ es de **pulso** (`pulso:['ArrowUp']`: su programa corre una vez por pulsación aunque se mantenga), así que el salto se arma con un **bucle**: «↑ → repetir 20: subir 8»; sin el bucle no se gana (`cheat`).
  - `dfa` **El río de lava** (Fábrica, láser siempre encendido): caja en el botón para abrir la reja, lava tan ancha que solo se cruza **planeando** y láser que se pasa con **escudo**. Desde la Fase 2 tampoco hay «saltar»: un solo ↑ que **decide** con «si ¿tocando el suelo? → repetir 14: subir 8, si no → bajar 2» (en el suelo salta y en el aire planea); sin planeo no se gana (`cheat`).
- Se comprobó con el robot de prueba que sin correr no se cruza el lago y sin planear no se cruza la lava.
- **Desafíos «desde cero» (diciembre 2026, pedido del profesor):** la dificultad viene de programar. Cada Desafío tiene su **programa propio** (`propio:true`: «Mi robot» no se usa ni se toca, el robot empieza vacío y el código queda en «Este nivel») y le **quita** el bloque de la habilidad del mundo (`quitar`), que el alumno arma con dos bloques básicos que **solo existen en los Desafíos** (`extra:['subir','bajar']`):
  - **«subir (n) pasos»** mueve al robot recto hacia arriba; **«bajar (n) pasos»**, recto hacia abajo. Mientras se usan no hay gravedad; al dejar de usarlos, el robot cae solo. El número es la **potencia** (pasos por cuadro, de 0 a 20).
  - Tope para que no vuele: cada subida llega como mucho a 4 bloques (`SUBE.max`=160 px) y en el aire caben `level.vuelos` subidas (1 si no dice nada; 2 en el Hielo). Al tocar el suelo se recarga (`subirRobot` en `10-motor.js`).
  - Pradera y Cueva: sin «saltar» (salto = «al presionar ↑» + «subir 8»: sube mientras se mantiene ↑). Hielo: sin «saltar» ni «doble salto» (2 subidas en el aire: suelta ↑ y vuelve a presionarla). Fábrica: sin «planear» (planeo = «al presionar P» + «bajar 2»: cae despacio).
  - Comprobado con el robot de prueba: con la solución gana; sin el salto o planeo a mano no gana (`cheat`); con potencia 3 en la Pradera, con 1 sola subida en el Hielo o bajando 8 en la Fábrica tampoco gana.

### Mundo 5 · Taller de NPC (`19-robo-npc.js`, `NLEVELS` se agrega al final de `LEVELS`)

El alumno sigue manejando su robot con el teclado y además programa a los enemigos en la pestaña **«👾 Enemigos»** (`robotOf()[2]`, o `code[id][2]` en «Este nivel»). Cada `N` del mapa es un robot malvado que corre ese programa (como los clones de Scratch). Si un NPC se cae o pisa lava/pinchos se apaga y vuelve; si el robot le pega, se apaga 3 s (en `defeat` queda apagado).

| Misión | Concepto | Bloques nuevos | Meta del NPC (`npcGoal`) |
|---|---|---|---|
| n1 Un enemigo que camina | programar a otro personaje | `n_avanzar` | `walk:5` casillas |
| n2 Patrulla | si + sensor | `smuro`, `n_vuelta` | `turns:2` |
| n3 Cuidado con el borde | `o` | `n_borde`, `op_or` | `turns:2, noFall` |
| n4 El cobarde | **no** | `op_not` | `walk:3` + `noFall` + `orilla:90` (quieto en la orilla: «si no ¿borde delante? → avanzar») |
| n5 El perseguidor | **<** con la distancia | `n_mirar`, `n_dist`, `op_lt`, `op_gt` | `chase:60` cuadros («si distancia al robot < 7») |
| n6 El guardia | **y** | `op_and` | `chase:60` + `noFall` + `orilla:60` («si distancia < 7 y no ¿borde?») |
| n7 La torre de orbes (+ efectos bonus: `ev_golpe`, `fx_*`) | NPC que dispara | `n_orbe` | `orbs:3` |
| crea Tu propio nivel | diseñar y presentar | — | editor (`21-editor-nivel.js`) |

- `ev_golpe` («al golpear a un enemigo») se activa al apagar un slime o un NPC; el efecto sale donde estaba el enemigo.
- **Tu propio nivel · «🛠️ Crear y retar»** (diciembre 2026, `21-editor-nivel.js`): se abre desde el Taller o con el botón **«🛠️ Crear y retar»** del mapa (en Code Island reemplaza al «🧪 Modo libre»). El alumno elige **mundo** (los 8, con su arte y su enemigo), **tamaño** (corto 20×12, largo 60×12, vertical 20×30) y **1 o 2 jugadores**; **mientras se crea, las piezas van a la izquierda (donde están los bloques) y a la derecha queda solo el juego**; con «🧩 Programar mi robot» se pasa a la hoja de bloques y con «🛠️ Crear nivel» se vuelve (`edModo`; las piezas solo se ponen en modo crear). Las 31 piezas van en 4 grupos (Básicas, Peligros, Objetos, Terreno y mecánicas: rampas, resorte, cuerda, viento, ascensor, arena suelta o nube, pared para trepar, arena movediza, plataforma móvil, botón y reja, estrella de poder…), con dibujos a crayón (`ILUS['ed_<nombre>']`, encargo 20, `docs/graficos/prompt-editor-crayon.md`; si falta uno, sale el emoji). En niveles grandes la vista se mueve con la rueda del ratón o ◀ ▶ ▲ ▼. Se guarda en `store.miNivel2` `{m,t,j,map}` (el `store.miNivel` viejo se sigue leyendo). Se edita en `lvMio` (hereda de `crea`; `usaRobot` y `sinMapa` para que use «Mi robot» y no cambie la isla del mapa). Al ganarlo: **ficha de habilidades** (`store.ficha`, se descarga como `.html` y, con cuenta, el profe la ve en «👀 Ver programas») y se habilita **«🔗 Compartir»**: un **código** `RM1-XXXXX-…` (base 32 sin I, L, O ni U; repeticiones comprimidas y suma de control; `retoCodigo`/`retoLeer`). Solo se comparte un nivel ganado tal como está (`store.miNivelOk`). **«🎯 Jugar un reto»**: el compañero pega el código (acepta minúsculas y espacios), se revisa entero (piezas, tamaño, un inicio y una bandera) y se juega en `lvReto` con su propio robot; no cuenta como misión ni cambia el progreso. Sin internet. **No cambies el orden de `RETO_PIEZAS`** (los códigos viejos dejarían de abrir): las piezas nuevas van al final (máximo 31).

### Modo aventura (`20-aventura.js`)

Botón **«🎮 Jugar aventura»** en el mapa de Code Island: juega seguidas las misiones ganadas del juego 1 (sin el nivel propio), sin editor. Las vidas **no se acaban, se cuentan** (ver abajo). Al empezar se elige la **dificultad** y **desde qué mundo**. Usa el programa de «Mi robot» (en la Pradera, el de cada misión). Puntaje: (500 por misión + 100 por estrella + hasta 300 por rapidez + hasta 200 por perder pocas vidas) × el multiplicador de la dificultad; el récord va en `store.avBest`. Si a la misión le falta una habilidad que su solución usa, avisa.

**¿Cuántas vidas les cuesta salir? (`52-vidas.js`, pedido del profesor):** en toda misión de Code Island sale arriba «💔 Vidas usadas: 3», junto a las estrellas, y al ganar «Les costó 3 vidas salir» (también en la ficha del mapa). Mientras la misión no está ganada junta todos los intentos y es la misma cifra de «Caídas» del panel (`store.caidas`); al repetirla cuenta desde 0 y compara con la primera vez. Nunca hay «sin vidas», tampoco en heavy.

**Estrellas y más:** en la aventura, cada **5 estrellas** recuperan **1 vida usada** (si no han usado ninguna, +200 puntos). El HUD muestra «⭐ n/5». La **estrella de poder** sale solo donde la pone el nivel (Neón y Cielo); el profesor pidió no agregarla en los demás mundos. Junto al juego hay un panel **«🎮 Tus teclas»** (`avTeclas`): cada tecla programada y lo que hace, sacado del programa del robot (en pantallas de menos de 900 px no se muestra). Si el juego quedó detenido (por ejemplo con «🔑 Solución» en la versión profe), «▶ Seguir» o Esc vuelven a empezar la misión. Si la PC no da abasto con el juego grande (menos de 45 cuadros por segundo 4 s seguidos), la aventura **achica el juego sola** de a 10 % hasta 70 % y lo recuerda (`robomisiones_avEscala`, CSS `--av-esc`); cuando vuelve a ir fluido (10 s a 56 cuadros o más) **crece otra vez** de a 10 %. En la versión profe, un medidor («🟢 60 fps») muestra cuántos cuadros por segundo pinta esa PC. Hay **pausa** (botón «⏸ Pausa» o Esc). Las estaciones 🧩 de los niveles largos no detienen la aventura: solo avisan «📍 ¡Punto de control!». En la versión profe hay un botón **«🛡️ Invencible»**: no gasta vidas y, si cae al vacío, vuelve a su punto.

Botón **«🏆 Por puntos»** en cada misión del juego 1: juega solo esa misión como en la aventura (con dificultad y puntaje). No guarda récord y al salir vuelve a la práctica.

### Arte de los escenarios (`24-arte.js`)

Cada mundo tiene 3 fondos (por ejemplo mañana, atardecer y noche); las misiones de un mundo van rotando entre ellos (`level.bg` fija uno). Sobre el suelo aparecen adornos del mundo, distintos en cada misión. El Taller de NPC usa su propio arte (`art:'workshop'`) y el enemigo programable y sus orbes tienen imagen. Hay efectos con imagen: polvo al saltar y caer, chispa al golpear, humo al apagar un enemigo, brillo de estrella, onda, confeti al ganar y salpicadura en el agua. El bloque «efecto» de los NPC suma «🎵 notas» y «⭕ onda». En la aventura, se ve la insignia de la dificultad.

### Sonido y música (`09-sonido.js`)

Efectos para cada acción (salto, doble salto, caída, escudo, embestida, planear, láser, slime, jefe golpeado y derrotado, inicio y fin de la aventura) y una música corta por mundo (en el Taller de NPC, música propia; en heavy va un poco más rápida). El bloque «tocar sonido» de los NPC ofrece 12 sonidos. El botón del sonido cambia entre 🎵 música y efectos, 🔊 solo efectos y 🔇 nada.

### Dificultad (`23-dificultad.js`)

| | Enemigos (slimes, NPC, roca) | Orbes de NPC | NPC apagado | Jefes | Puntos |
|---|---|---|---|---|---|
| 🟢 Fácil | 70 % | más lentos | 5 s | −1 vida | ×1 |
| Normal (práctica) | 100 % | normales | 3 s | igual | — |
| 🟠 Difícil | 100 % | normales | 3 s | igual | ×2 |
| 🔴 Heavy | 150 % | 160 % | 1,5 s | +2 vidas | ×3 |

En ninguna dificultad se acaban las vidas: solo se cuentan. Al **practicar** una misión, los mundos 1 a 5 (los de aprender) siempre van en normal. Los mundos nuevos que se agreguen con `dificultad:true` en `WORLDS` muestran un selector de dificultad en la misión (`store.difPractica`).

### Juego 2 · Piloto automático (`GAMES.robo2`, `LEVELS2`, `store.robot2`)

Aparece justo después del juego 1. El robot actúa solo con bucles, «si» y sensores: m9 (repetir, esperar), c3, m11 (por siempre, si, sensores) y f3 (sensor de peligro). Tiene su propio «Mi robot» y su paleta parte de todos los bloques de la Pradera. Las IDs m9, c3, m11 y f3 son las de antes, así que el progreso de los alumnos se conserva.

### Campos de misión propios de Code Island

| Campo | Qué hace |
|---|---|
| `dark` + `lamp:true` | oscuridad; la linterna ilumina delante del robot y deja ver los pinchos |
| `chaser:{speed,startDelay}` | una roca rueda detrás del robot; si lo alcanza, los dos vuelven al inicio |
| `laserAlways` | los láseres `Z` no se apagan nunca |
| `demo:[[cuadro,'tecla',+1/-1],…]` | grabación de teclas: la prueba la reproduce con la solución y debe ganar |
| `cheat` | solución sin la habilidad nueva: la prueba exige que **no** gane |
| `demoHold` | igual, pero manteniendo la tecla: debe fallar (la habilidad pide pulsar de nuevo) |

Leyenda del mapa: `#` bloque, `n` techo bajo (deja pasar agachado), `1`/`2` robots, `F` bandera, `*` estrella, `K` llave, `D` puerta, `O` caja, `a`/`b` botón, `A`/`B` reja, `E` slime, `W` muro rompible, `^` pinchos, `X` jefe.

Causas de muerte (`killPlayer(p,causa)`): caida, pinchos, lava/agua, laser, slime, roca, rodante, jefe, disparo. El escudo salva de `laser`, `roca` y `disparo`.

- Jefes: cada uno se vence de otra forma y tiene su revancha; ver **«Jefes y revanchas»** al final. Se prueban con `tests/probar_jefes.py`; el profesor los juega a mano para ajustar la dificultad.

### Gráficos SVG

Los SVG van en `src/assets/8egb/` con los nombres del encargo (`robot_idle.svg`, `slime_1.svg`, `tile_grass.svg`…). `python build.py` los convierte en `src/js/00-assets.js` (`tools/assets_a_js.py`). Lo que falte se sigue dibujando con código, así que se pueden entregar por partes. El jugador 2 usa el mismo SVG teñido de naranja.

## 9.º · Mina Bot (juego 1, `GAME='mina'`, objeto `MN`, archivo `src/js/18-mina.js`)

Mina vista desde arriba en cuadrícula (inspirada en los juegos de minería y construcción). El robot minero avanza 1 casilla por pulsación, mira hacia donde intentó moverse y actúa sobre la casilla de **delante** (cuadro punteado). Es un juego **con teclado** para 1 o 2 jugadores (J1 flechas, J2 WASD). `store.robotM` guarda «🤖 Mi robot».

| Mundo | Misión | Concepto | Bloques nuevos |
|---|---|---|---|
| 1 La entrada (`persist:false`, mochila visible) | mi1 Primeros pasos | eventos, 4 direcciones | `tecla`, `mi_mover` |
| | mi2 ¡A picar! | acción sobre lo de delante | `mi_picar` |
| | mi3 Puentes | usar lo que juntas | `mi_colocar` |
| | mi4 Dos mineros 👥 | cooperativo, palanca y reja | — |
| | mj1 Jefe: el derrumbe | las columnas se caen detrás | — |
| 2 La mina profunda (mochila con «pantalla rota») | mv1 Cuenta tus gemas | variable que cuenta + sensor | `v_chg`, `v_get`, `decir`, `si`, `mi_hay` |
| | mv2 Energía | fijar al inicio, restar en cada paso | `inicio`, `v_set`, `mi_cargar` |
| | mv3 Puertas con clave | variable dentro de un bloque | `mi_abrir` |
| | mv4 Dos mochilas 👥 | una variable por jugador (`piedras1`, `piedras2`) | — |
| | mj2 Jefe: el Gólem de cristal | 3 preguntas (3, 6 y 9+ gemas) mientras caen piedras | — |
| 3 El taller | mo1 Recetas | `>` e `y` (la mesa se rompe si fabricas sin materiales) | `mi_fabricar`, `op_gt`, `op_and` |
| | mo2 Pasos seguros | `no` + sensor en la oscuridad | `op_not` |
| | mo3 La tienda | `×` y `+` con reporteros que cambian cada partida | `mi_pagar`, `mi_cantidad`, `mi_precio`, `op_mul`, `op_add` |
| | mo4 Cristales de energía | `o` (picar solo piedra o hierro) | `op_or` |
| | mo5 Prueba final | todo junto | — |
| | mj3 Jefe final: el volcán | la lava avanza por columnas | — |
| Modo libre | 1 o 2 jugadores, cofres con premio al azar (`mi_cofre`, `mi_premio`) | | `op_rand`, `repetir`, `sisino`… |

- **Mapa:** `#` muro, `.` suelo, `a`/`b` inicio, `E` salida, `r` piedra, `t` madera, `i` hierro, `g` gema, `k` cristal (descarga), `R` obsidiana (pico de hierro), `w` agua, `l` lava, `c` cargador, `1`–`9` puerta con número, `X` reja, `P` palanca, `G` guardián, `O` gólem, `M` mesa, `S` comerciante, `V` vagoneta, `C` cofre.
- **Campos de misión:** `goal2` (`{k:'exit'}`, `{k:'load',n}`, `{k:'pay'}`), `hideInv`, `showInv`, `gemsRand:[min,max]`, `energy`, `fragile`, `dark`, `shop`, `golem:[…]`, `falling`, `collapse` y `flood` (cuadros por columna).
- **Apagarse:** lava, sin energía, descarga o piedra que cae → el robot parpadea y vuelve a su inicio con su mochila. Derrumbe o lava de un jefe → la misión empieza de nuevo.
- El guardián, el gólem y la vagoneta solo «escuchan» números dichos con `decir`.
- Sensor `mi_hay` con dos campos nuevos: `mat` (`MATS`) y `mdir` (`MDIRS`, «delante» o una dirección).
- Diferencia con el diseño: «al azar» no se puede exigir en una misión de teclado, así que mo4 enseña `o` con cristales y el azar queda en el modo libre (cofres).

## 9.º · Huerto Bot (juego 2, `GAME='huerto'`, objeto `HB`)

Granja vista desde arriba. El dron vuela de casilla en casilla.
- Acciones: `h_mover` y `h_ir` se animan y ceden el control; también plantar, regar, cosechar, recargar en el pozo (`w`) y vender en el mercado (`m`).
- Cultivos: zanahoria (5 🪙), tomate (8) y calabaza (12). Solo crecen si están regados.
- Monitores en la esquina inferior izquierda: monedas, agua, cosecha y las variables que usa el programa.
- Metas (`goal2.k`): `harvest`, `water`, `allwet`, `coins`, `say` (decir el número correcto).

Misiones:
1. hu1: manual.
2. hu2: repetir.
3. hu3: si ¿está seco?
4. hu4: bucles anidados.
5. hu5: variable «maduras» + decir.
6. hu6: agua limitada, con coordenadas y variables px y py.
7. hu7: repetir hasta que monedas > 59, mercado.
8. hu8: lluvia aleatoria con y, o, no.

## 9.º · Cocina Bot (para 2, `GAME='cocina'`, objeto `CO`, archivo `src/js/47-cocina.js`)

Cocina de 15 × 8 vista desde arriba, con plano cartesiano (x de 0 a 14, y de 0 abajo a 7 arriba). Dos robots cocineros, los dos programados. Se abre con `?juego=cocina` (fuera de la portada). Bloques `co_`, mapas con letras (leyenda al inicio del archivo), ids `ck<mundo><a|b|j>`.

| Mundo | Nivel 1 | Nivel 2 | Cliente exigente (contra reloj) |
|---|---|---|---|
| 1 Primer día (teclado) | `ck1a` mover, coger, soltar | `ck1b` tabla y olla | `ck1j` Abuela Rosita, 100 s |
| 2 El mapa de la cocina | `ck2a` «ir a x y» | `ck2b` una sola puerta: darse paso | `ck2j` La Inspectora, 25 s |
| 3 Pedidos grandes | `ck3a` 3 bolones × 6 golpes | `ck3b` 2 ollas × 3 papas | `ck3j` Don Goloso, 35 s |
| 4 La despensa | `ck4a` contar platos y anotarlos | `ck4b` dos bandejas tapadas y 5 compras | `ck4j` El Contador, 45 s |
| 5 La caja | `ck5a` precio × cantidad | `ck5b` vuelto | `ck5j` Señor Propina, 60 s |
| 6 Hora pico | `ck6a` «listo» | `ck6b` queso si (bolón o locro) y no alérgico | `ck6j` Doña Apuro, 60 s |
| 7 En su punto | `ck7a` espesor de 80 a 100 | `ck7b` olla de tiempo variable que quema | `ck7j` Chef Perfección, 60 s |
| 8 Restaurante propio | `ck8a` servir mesa (x) | `ck8b` pedido (cantidad) y campana | `ck8j` El gran servicio, 35 s |
| 9 Batalla de cocinas | `ckduelo`: 90 s, dos cocinas iguales, mismos pedidos | | |

**Reglas:** 3 quejas terminan la misión. «coger» y «soltar» esperan solos en los mundos automáticos, menos con `sinEspera` (hora pico). Si un robot no puede pasar durante 4 s, la misión se detiene y explica por qué. `memoria` limita los bloques de cada robot (obliga a repetir y a usar bloques propios).
**Campos del nivel:** `ped` (pedidos fijos) o `azar`, `cola` (pedidos que se aceptan a la vez), `golpes`, `olla`, `coc`/`quema`, `licua`, `stock`/`compras`, `cobro`, `conQueso`, `campana`, `oculta`, `tiempo`, `monitor`.
**Duelo:** igual que Brawl Bots (Jugador 2, robot de práctica o código de otro grupo; el rival se guarda en `store.dueloK`). Cada cocina usa x de 0 a 6, así el mismo programa sirve a los dos lados.

**📘 Aprende de 9.º** (`48-aprende-cocina.js`, diciembre 2026): el botón «📘 Aprende» del mapa de Cocina abre 7 lecciones (`LECCIONES_CO`, ids `kl_*`), una por concepto de los mundos 2 a 8: Coordenadas, Bucles anidados, Variables, Operaciones, Mensajes y lógica, Repetir hasta que y Bloques propios con valor. Cada una tiene Entiende (🏠 En la vida y 🎮 En el juego), un simulador, 4 ejercicios con bloques (🟢🟡🟠🔥), Test de 5 preguntas y Al juego.

- Los 28 ejercicios (`KAPR`, ids `kx_*`) se juegan en la cocina con su propio programa y no salen en el mapa. Son para **un solo robot** (`players:1`: el mapa solo lleva `a`), menos los de mensajes, que son para dos. `kxMapa` pone las estaciones por su x, y.
- Campos nuevos en `47-cocina.js`: `players:1`, `pide` (bloques que hay que usar; si se gana sin ellos, avisa y no cuenta), `verXY` (coordenadas debajo del robot) y propina también en `cobro:'vuelto'`.
- Abrir, ganar y volver a la lección usa las funciones de 10.º (`bxAbrir`, `bxFin`, `bxVolver`, con `BX_JUEGOS`). La lista de juegos con lecciones está en `APR_JUEGOS` (`43-aprende.js`); el panel y «Descargar notas» muestran las de 9.º cuando algún grupo ya tiene una.
- Prueba: `python tests/probar_aprende_cocina.py` (cada ejercicio gana con su solución, 12 veces seguidas si tiene azar; 26 programas sin el concepto no ganan). En «Hasta que no haya nadie» se puede acertar por suerte 1 de cada 5 veces.

## 10.º · Brawl Bots (`GAME='brawl'`, objeto `BR`)

Arena vista desde arriba (20×12).
- Orbes de energía: 25 de daño, unas 8 casillas de alcance; los muros los detienen.
- Curación en las casillas `H` y `h`. Súper con 3 golpes: lanza 8 orbes.
- Los robots del alumno reaparecen. Los rivales solo reaparecen en el modo batalla.
- Movimiento con búsqueda de caminos (BFS) cuando no hay línea de vista.
- IA rival (`foeTier`): `patrol`, `hunter`, `smart` y `profe`.

Misiones:
1. br1–br3: teclado (mover, lanzar, esquivar torretas).
2. br4: ir hacia gema.
3. br5: si distancia < 6, lanzar; si no, acercarse.
4. br6: retirarse con mi energía < 40.
5. br7: equipo de 3 con mensajes.
6. br8: bloques propios + súper.
7. Modo batalla: primero en llegar a 5 derribos, en 2 minutos.

8. **Juego en pareja** (mundo 4, diciembre 2026, plan `docs/PLAN-JUEGOS-2.md`). Dos jugadores, dos programas: pestañas Jugador 1 y Jugador 2 (`players:2`; el Jugador 1 usa la hoja 0 de «Mi robot» y el Jugador 2 la hoja 1).
   - bp1 «Dos cerebros»: arena partida por un muro (`PARTIDA`); cada jugador vence a 2 patrullas en su lado. Los robots buscan lo de su zona (`brRegiones`).
   - bp2 «Distrae y ataca»: el **Guardián** (`k`) tiene escudo por delante y mira al robot más cercano; un jugador distrae y avisa con un mensaje, el otro va a la **🔙 espalda del enemigo** (objetivo nuevo).
   - bp3 «El modo del robot»: máquina de estados con la variable «modo». **Cada robot de Brawl tiene sus propias variables** (`p.vars`, `varsDe` en `10-motor.js`) y se ven debajo de él.
   - bp4 «Duelo 1 contra 1» y bp5 «2 contra 2»: mejor de 3 rondas en arenas reflejadas (`ARENA`, `ARENA2`, `ARENA3`); sin reaparición; ronda de 45 s (si se acaba el tiempo, gana quien tiene más energía). Si el Jugador 2 no tiene programa, juega el **🤖 robot de práctica** (IA `hunter`).
9. El rival **Profe** ya no es fácil (diciembre 2026): apunta adonde va a estar el robot, tiene 110 de energía y dispara más rápido. Gana 5 de 5 a la solución de ejemplo del modo batalla y unas 4 de 5 a la de br8.

10. **Código de duelo** (`45-duelo.js`, diciembre 2026): en bp4 y bp5 se elige el rival del Jugador 1 (🟥 Jugador 2, 🤖 robot de práctica o 📥 otro grupo).
    - «📤 Compartir mi programa» arma un texto `DUELO-…` (programa de la pestaña abierta, en base64 con una suma de control) y permite copiarlo o descargarlo como `.txt`. Va con un apodo del robot, nunca el nombre real.
    - «📥 Cargar programa de otro grupo» acepta el texto o el archivo. Rechaza códigos cortados o cambiados, bloques que no son de Brawl Bots y programas de más de 500 bloques. El programa queda en la hoja 2 de «Mi robot» (`robotB[2]`, sin pestaña): no borra al Jugador 2 y no se puede ver, solo enfrentar.
    - Funciona sin internet: el código se pasa por USB, por el chat del curso o copiándolo. Prueba: `python tests/probar_duelo.py`.
11. **📘 Aprende de 10.º** (`46-aprende-brawl.js`, diciembre 2026): el botón «📘 Aprende» del mapa de Brawl abre 5 lecciones (`LECCIONES_BR`): 1 Distancia (sensores con números y comparar), 2 Energía (si … si no), 3 Mensajes (entre dos robots, roles), 4 Estados (variable «modo») y 5 Bloques propios. Cada una tiene Entiende (🏠 En la vida y 🎮 En el juego), un simulador «Pruébalo», 4 ejercicios con bloques (🟢 Fácil, 🟡 Medio, 🟠 Difícil, 🔥 Extremo), Test de 5 preguntas y Al juego (niveles br4 a bp5).
    - Los ejercicios (`BAPR`, ids `bx_*`) se juegan en la arena de Brawl con su propio programa (`propio:true`); no salen en el mapa. Mecánicas nuevas en `13-brawl.js`: `sinReaparecer` (si tu robot se apaga, pierdes), `hpIni`, `foeHp`, `torretaCd`, metas `hp` y `modo`, `monitor` (muestra el número del sensor abajo de la arena) y `sinInicioJ` (el Jugador 2 solo arranca con un mensaje; en `hatOff`, `04-estado.js`). Los de bloques propios usan el «control pequeño» (`teclaCorta`).
    - La nota (test al primer intento + ejercicios ganados) viaja con el progreso del grupo como las de 8.º (`store.apr`, claves `br_*`); el panel del profe y «Descargar notas» muestran las de 10.º solo cuando algún grupo ya tiene una.
    - Prueba: `python tests/probar_aprende_brawl.py` (cada ejercicio gana con su solución; «Gemas bajo fuego» sin «si … si no» no gana).

**Probar sin mostrarlo a los alumnos:** Brawl Bots sigue fuera de la portada; se abre con `?juego=brawl` al final de la dirección (por ejemplo `aprende-a-programar.html?juego=brawl`). `python tests/probar_soluciones.py brawl` prueba un juego pausado si se pide por nombre.

## 1.º BGU · Fútbol Bots (`GAME='futbol'`, objeto `FB`)

- Cancha de x 0–20 por y 0–12.
- Ángulos en grados: 0° = derecha (arco rival), 90° = arriba.
- Física del balón: fricción, rebote en las bandas, goles por la boca del arco. Al patear, el balón ignora al pateador 10 cuadros para no quedarse pegado.
- IA rival: `keeper` (`patrol` o `react`), `basic`, `basic2`, `good` (arquero + delantero que llega por detrás del balón) y `pro`.

Misiones:
1. fb1: gol a mano.
2. fb2: penales a mano contra un arquero que se mueve de lado a lado.
3. fb3: ir al balón y patear.
4. fb4: pasar por 4 conos con «ir a x y».
5. fb5: ángulo + 14° contra un arquero que sigue el balón.
6. fb6: máquina de estados con la variable «estado».
7. fb7: roles por «mi número» con bloques propios y parámetro, contra `basic2`.
8. Partido libre: 4 niveles; gana quien meta 3 goles en 3 minutos.

**Ajustar:** la misión 7 a veces se pierde por azar.

## 3.º BGU · Ciudad Tycoon (`GAME='ciudad'`, objeto `CT`, archivo `src/js/15-ciudad.js`)

Ciudad vista desde arriba. El alumno no maneja un personaje: programa la **central** (una placa tipo Arduino) que lee sensores y prende o apaga aparatos.

- **Día acelerado:** 24 h duran unos 60 s (`CT_MPF = 0.4` minutos por cuadro). Cada misión corre de `from` a `to` (en horas; 36 = 12:00 del día siguiente). Amanece a las 6:00 y anochece a las 18:00, como en Ecuador.
- **Sensores con valores reales:**
  - `ct_luz`: el LDR, de 0 a 1023 (≈900 de día, ≈60 de noche, ±12 de ruido).
  - `ct_temp`: la temperatura de la casa en °C, con ±0,4 de ruido. Sube con el sol y baja con el ventilador.
  - `ct_hora`: la hora, que en el código Arduino sale de un reloj RTC.
  - `ct_puerta`: el sensor magnético de la puerta.
  - `ct_cliente`: el sensor de movimiento (PIR) de la tienda.
- **Actuadores** (campo `dev`): postes de luz, luces de la casa, ventilador y sirena. La misión dice qué aparatos están instalados (`dev`).
- **Monitores:** en la esquina inferior izquierda se ven los sensores y las variables. El **monitor serie** (abajo a la derecha) muestra lo que escribe `ct_serial`.
- **Dinero:** cada hora la ciudad paga +2 🪙 por cada aparato bien manejado y cobra −1 🪙 por cada uno mal manejado. Cada venta da 5 🪙, cada intruso ahuyentado 10 🪙 y cada falsa alarma cuesta 5 🪙.
- **Del bloque al código:** el botón «🧾 Código Arduino» abre el sketch equivalente a los bloques. `ctCode()` lo arma así:
  - Lo que hay antes de «por siempre» va en `setup()`, y lo que hay dentro de «por siempre» va en `loop()`.
  - Las escenas (bloques propios) son funciones `void`.
  - Cada tecla se traduce como un botón.
  - El panel se abre solo en la misión 8 y en el modo libre.

| Mundo | Misiones | Conserva el código |
|---|---|---|
| Entrenamiento | ct1 postes con teclado (80 % bien, de 17:00 a 7:00) · ct2 cobrar con teclado (6 ventas) | No |
| Casa inteligente | ct3 monitor serie (leer el LDR de día y de noche) · ct4 postes con umbral (90 % de un día) · ct5 tienda con PIR (8 ventas) · ct6 ventilador con histéresis (casa cómoda el 95 % del tiempo, máximo 18 cambios) | Sí («Mi robot» va sumando programas) |
| La ciudad | ct7 alarma (3 intrusos de noche, sin falsas alarmas de día) · ct8 escenas con funciones (90 %) | Sí |

- **Modo libre «Ciudad completa»:** todos los aparatos durante un día entero. Se gana con 200 🪙 y guarda el récord en `store.ctRecord`. La solución de ejemplo saca unas 230 🪙.
- **Casa cómoda (ct6):** la casa no pasa de 28 °C y no baja de 22 °C con el ventilador prendido. Así, dejar el ventilador siempre encendido no gana.
- **Calibración, probada con simulaciones:**
  - En ct6, la solución con histéresis hace 12 a 14 cambios. Con un solo umbral de 26 °C el ventilador pasa de 18 cambios y pierde siempre.
  - En ct7, si la sirena suena con la puerta abierta sin mirar la hora, hay falsa alarma y se pierde.
  - En ct4, los postes siempre encendidos llegan solo al 50 %.
- **Eventos de la puerta:** la familia abre 4 veces de día (7:00 a 20:30) y los intrusos llegan 3 veces de noche (22:30 a 4:00). Se reparten en tramos iguales para que nunca se junten.
- **Jugar a mano:** ct1 y ct2 (teclado). Se probaron simulando teclas y se pueden ganar.

### Pantalla de juego, portada y mapas (diciembre 2026)

Estilo **«cuaderno de aventura»** (lo eligió el profesor; `app.css`, bloque «ESTILO CUADERNO DE AVENTURA» al final, vale para todos los juegos): papel crema, tinta café, letra **Baloo 2** incrustada (`src/css/letra.css`, la genera `build.py` desde `src/assets/fuentes/baloo2.woff2`, sin internet). El editor de bloques es una hoja de cuaderno con cuadrícula y margen rojo; la paleta es papel más oscuro; la misión es una nota pegada con cinta; los botones tienen borde inferior y se hunden al pulsar. Al ganar sale un **sello «¡LOGRADO!»** con lo que aprendiste en fichas y cuántas misiones del mundo llevas (`SELLO_GANA` y `finishLevel` en `10-motor.js`).

**Mapa de mundos de 8.º (`26-mapa-mundos.js`, solo para `robo`; los demás juegos siguen con tarjetas):** primero un mar con las 5 islas unidas por un camino punteado (bloqueadas en gris, con su progreso y una bandera al completarlas); al entrar a una isla, sus niveles son círculos sobre un camino (número, 👥 cooperativo, 👑 jefe, 🛠 editor) y el robot camina entre ellos. Se maneja con flechas, Enter (jugar/entrar) y Esc (volver a las islas), o con clic (un clic elige, otro abre). A la derecha, una ficha con el título, la misión, los bloques nuevos con su color y «▶ Jugar». Si llegan los SVG `map_isla_<pradera|cueva|hielo|fabrica|taller>` y `map_robot` (encargo en `docs/graficos/prompt-svg-8egb-v5.md`), se usan en lugar de los dibujos por código. Para llevarlo a otro juego, agrega su nombre a `OW_JUEGOS`.

### Mecánicas cooperativas (diciembre 2026)

El profesor pidió subir el nivel de los cooperativos con mecánicas que se programan. El cooperativo fácil de cada mundo (`pc1`, `cc1`, `hc1`) se queda igual (`fc1` se rehízo en la fase 2 con el mando de 3 botones); el medio y el difícil usan una mecánica nueva cada uno (se activan con un campo en la misión, ver `docs/ARQUITECTURA.md`):

| Mundo | Medio | Difícil |
|---|---|---|
| Pradera | apilarse (`apilar:true`) | dos botones a la vez (`ambos:'A'`) |
| Cueva | una sola linterna (`lampSolo:0`) | control remoto con mensajes (`sinTeclasJ:[1]`) |
| Hielo | botón con reloj (`tiempo:{B:180}`) | lanzar la llave (bloque `lanzar`) |
| Fábrica | poner bloques (`bloques:3`, bloque `poner`) con un botón de acción que decide (`mando`, «¿hueco delante?») | robot ayudante automático que decide con varios «si» (`ayudante:1`, `sinTeclasJ:[1]`) |

| Desierto | cajas como piedras en la arena movediza | trepador automático con el sensor (`ayudante:1`, `sinTeclasJ:[1]`) |

Pendiente para las islas nuevas: correr con energía (Neón) y portal propio (Cielo).

### Cómo se diseñan los cooperativos

Con la skill `level-design`: cada mundo tiene 3 cooperativos que suben de dificultad (fácil: una sola idea; medio: el que ya existía; difícil: varias mecánicas del mundo juntas). Medidas del robot: salto de fuerza 11 = 2,5 casillas de alto, 12 = 3, 13 = 3,5; caminando alcanza unas 5 casillas. Una repisa que «necesita la caja» se pone justo fuera del alcance del salto desde el suelo. Ningún enemigo puede llegar a un robot antes de que el alumno lea la misión (el slime de `pc3` empieza caminando hacia el otro lado: `enemyDir:1`). Las grabaciones se hacen con un robot que sigue un plan de pasos (ir, coger, saltar, esperar a que el láser se apague…).

**Con pisos (diciembre 2026, pedido del profesor: «que no sea todo en el suelo»).** Los 12 cooperativos usan 2 o 3 alturas: suelo, piso del medio y repisa alta, con túneles por debajo, trampillas (una reja de color puesta en el piso se abre como hueco), escalones y huecos para bajar. Reglas para que no haya atajos: cada escalón sube 2 casillas (sirve con fuerza 11 a 13); un escalón no puede quedar justo debajo de otro piso (el robot se golpea la cabeza); toda reja o puerta llega a un techo o mide 4 casillas (con fuerza 13 se salta 3,4); nadie debe poder saltar desde un piso alto por encima de una reja del suelo. La bandera solo cuenta si los robots están cerca de ella (hasta 3 casillas arriba; `winLevel` en `10-motor.js`): estar en un piso encima no gana. Una puerta de 3 o más casillas usa `door_tall`; una reja acostada en un piso (sin reja arriba ni abajo y con piso al lado) se dibuja como trampilla (`trapdoor_<color>`, `trapdoor_open`); una columna de `#` de una casilla de ancho que cuelga del techo se dibuja como pilar (`pillar_top`, `pillar_mid`; función `pilar` en `11-dibujo.js`). Las grabaciones las hace un robot automático con un plan de pasos (ir, brincar a una columna, coger, esperar a que caiga la roca o se apague el láser) y se prueban también con otra fuerza de salto.


### Mando con pocos botones (Fábrica, fase 2 del plan, diciembre 2026)

Para que un nivel **obligue** a usar «si», se limita el teclado: `mando:[teclas]` (o una lista por jugador, `mando:[[…],[…]]`). Las «al presionar tecla» de otras teclas se apagan (con aviso al pasar el mouse) y «¿tecla … presionada?» dice que no. La misión muestra el mando con teclas dibujadas (`mandoHtml` en `05-pantallas.js`). Así una tecla tiene que **decidir**: el → que se protege solo si hay peligro (`fc1`), el botón de acción que pone bloque o coge (`fc`), el ↑ que mueve el ascensor o salta (`fs1`), el ↓ que baja el ascensor o agacha (`fs2`).

Otros campos nuevos: `soloAscensor` («subir»/«bajar» solo mueven ascensores), `escudoSinPegar` (con el escudo puesto «pegar» no hace nada) y `jefeCura` (si el jefe te apaga, recupera 1 de energía). Sensores nuevos: «¿hueco delante?» (`shueco`, el mismo lugar donde «poner bloque» haría puente) y, en el juego 1, «¿muro delante?» (`smuro`). «¿peligro delante?» ahora también cuenta el láser que está **encima** del robot y el barrido de Mecha X.

**Prueba «sin concepto»** (`tests/probar_soluciones.py`): a cada solución de Code Island se le quitan los bloques del concepto de su isla (los que tienen cuerpo se cambian por su contenido; en un «si… si no», una vez por cada rama) y se vuelve a jugar. En las islas de la lista `NECESITA` (hoy, la Fábrica) ganar así es un **error**; en las demás sale como «aviso» hasta que se rediseñen (fases 3 y 4).

### Neón y Cielo necesitan su concepto (fase 3 del plan, diciembre 2026)

- **Puertas que piden una cuenta** (`cuenta:{valor,etiqueta}` en el nivel; valores en `PW_CUENTAS` de `32-poderes.js`): `orbes` (orbes lanzados; las variables son del equipo, así que en un coop se suma lo de los dos), `gemas2`, `cod2` (código × 2) y `codgem` (código + gemas). Con `codigo` y `cuenta` a la vez, las tablillas ? dan las cifras y la puerta pide la cuenta.
- **Desafíos viejos con mecánica programable (diciembre 2026, `mecProg`):** `dpr` tiene un **resorte** que no rebota solo: «subir» parado encima sube 2,5 veces más (`subirRobot` en `10-motor.js`) y es la única forma de llegar al último piso. `dcu` termina en una cornisa alta con una **cuerda** («subir» sin límite colgado de ella). `dhi` tiene una pared de 10 bloques con **viento** a la derecha que no eleva solo; con ↑ de un toque, cada toque sube lo que dice el bucle. `dfa` termina con un **ascensor** que baja a la bandera: el mando no tiene ↓, así que el mismo ↑ decide «si ¿estoy en un ascensor? → repetir 14: bajar 6, si no → salto/planeo» (`UP_ASC`).
- **Fase 5 · programa automático (diciembre 2026):** desde el Desierto, el Solo 3 y el jefe piden un programa que arranca con «al hacer clic en ▶» + «por siempre» + «si». `b6` Escarabajo: mando → ← X (sin ↑) y se repara si te apaga: trepar automático. `nj` Arcade: sin la tecla C; la suma se dice sola con «si número A > 0», y hablar con la pantalla apagada hace **ruido 🔊** y la repara. `kj` Nube Tormenta: su **trueno ⚡** congela las teclas mientras descansa; el robot viaja al portal y pega solo («¿la nube descansa?»). `ds3` y `ks3`: zona de **apagón** ⚡ (se cortan los programas de tecla): trepar automático y «por siempre: si ¿piso una nube? → mover -4». `ns3`: ascensor sin botones manejado por «si ¿estoy en el ascensor? → ir al piso (piso)».
- **Jefe Máquina Arcade** (desde los jefes nuevos cambia entre suma, resta y multiplicación)**:** en su pantalla salen dos números al azar «A + B». Se marea solo si un robot **dice la suma**; el orbe ya no lo marea (solo le pega cuando está mareado). Reporteros nuevos «número A de la pantalla» (`pw_numa`) y «número B» (`pw_numb`), solo en ese nivel (`extra`).
- **Puente de cristal** (casilla `y`, Cueva, fase 4): solo es sólido mientras un robot con la linterna encendida está a menos de 150 px (`puenteLuz` en `10-motor.js`; `puenteDraw` en `11-dibujo.js`: losa celeste con luz, contorno punteado sin luz). Está en `ca`, `cb`, `cc1`, `cc`, `cs1`, `cs2`, `cs3` y `dcu`; sus soluciones usan la linterna con temporizador (`CTRL_RUN_T`: L → linterna → esperar 3 → linterna; en `cc1` el robot 2 la tiene en E).
- **Tormenta de nieve** (zona `congela`, Hielo, fase 4): congela **por robot** (`q.congela`, en `zonaUpdate`): dentro de la zona las teclas de ese robot no arrancan nada nuevo. Está al final de `hc1`, `hc`, `hc3` y en `hs1`, `hs2`; se cruza con `CRUZAR(tecla)` = «al presionar tecla → por siempre: mover 5» (en `02-misiones.js`).
- **↑ de un toque** (`pulso:['ArrowUp','KeyW']`, Desierto, fase 4): en `dc1`–`dc3`, `ds1` y `ds2` cada toque corre el programa una vez; se trepa con `UP_H` («si ¿toco pared? → repetir hasta que no ¿toco pared?: subir 4; si no → saltar») y `CTRL_HASTA`.
- **Control pequeño** (`teclaCorta:true`, Cielo): un evento («al presionar tecla», «al hacer clic en 🏁», «al recibir»…) con más de un bloque, o con un bloque que tiene otros adentro (si, repetir, por siempre), queda apagado (`teclaLarga` en `04-estado.js`; aviso en el editor y al jugar). Los «definir» no tienen límite. `CORTO(programa)` en `33-neon-cielo.js` convierte un programa normal en uno con bloques propios (lo usan las soluciones).
- La prueba «sin concepto» ahora vuelve a jugar 6 veces cuando la solución sin el concepto gana: si hay azar (la caja roja o azul de `fs3`), ganar por suerte no cuenta.

**Guía «Qué enseña cada nivel»** (PDF para el profesor): `python tools/guia_niveles.py` la arma leyendo los niveles del juego y la deja en `entregas/` (no se sube a git ni a Pages).

### Jefes y revanchas (diciembre 2026, `49-jefes.js`)

Pedido del profesor: casi todos los jefes hacían lo mismo (chocar y quedar mareados). Ahora cada uno se vence de otra forma, llama a las criaturas de su isla (primero se ve un remolino) y después de vencerlo aparece su **revancha 👑👑**.

| Isla | Jefe | Cómo se vence | Criaturas | Revancha | Qué pide la revancha |
|---|---|---|---|---|---|
| Pradera | `b1` Rey Slime | cada golpe lo parte: apaga sus slimes antes de que se los coma | slimes, abejas | `b1r` sube a un trono alto | doble salto (Hielo, `ha`) |
| Cueva | `b2` Murciélago Gigante | alúmbralo un rato con la linterna (gasta batería) y cae | murciélagos | `b2r` chilla: una onda cruza la cueva | escudo automático (jefe de la Fábrica, `b4`) |
| Hielo | `b3` Yeti | rompe su armadura: devuélvele las bolas de nieve o pega 3 veces seguidas | pingüinos | `b3r` pelea sobre dos riscos | trepar (Desierto, `da`) |
| Fábrica | `b4` Mecha X | rojo = cúbrete (escudo automático), azul = pégale | torretas | `b4r` núcleo blindado | orbes (Neón, `na`) |
| Taller | `b5` Robot de pruebas | un **ayudante 🤝** que programa el alumno toca las dos antenas y apaga el campo | copias pequeñas | `b5r` pregunta cuántos orbes lanzaste | orbes y una variable (Neón, `na`) |
| Desierto | `b6` Escarabajo Gigante | hazlo chocar con un pilar y cáele encima | escorpiones | `b6r` sin pilares para trepar | portal (Cielo, `ka`) |
| Neón | `nj` Máquina Arcade | tres juegos: suma, resta y multiplicación | drones que roban energía | `njr` te manda al sótano | portal y bloques propios (Cielo, `ka`) |
| Cielo | `kj` Nube Tormenta | tres nubes, una real: su rayo tiene que caer en el pararrayos | pájaros | `kjr` truenos en toda la sala, nube con hielo | todo; se abre al ganarle a `kj` |

- **Es opcional:** no abre ni cierra nada y no cuenta en «10 de 10», en «Isla completa» ni en el birrete. Da **una moneda**, **5 puntos** y la **corona dorada** (`corona_oro`) para «Mi robot».
- **Candado:** si falta algo, la ficha del mapa lo dice («Vuelve cuando tengas el doble salto…», `revFalta`).
- **El jefe se repara:** en la revancha recupera 1 de energía cuando apaga al robot (como mucho una vez cada 10 segundos; con los truenos o los pinchos, siempre). En los jefes normales solo pasa en Mecha X y en el Escarabajo, como antes.
- **Pruebas:** `python tests/probar_jefes.py [ids] [--veces N]` juega las 16 peleas con un robot de prueba: con la solución tiene que ganar y, sin la habilidad nueva, no.
