# Plan pedagógico de Robo Misiones (propuesta, diciembre 2026)

Robo Misiones es ahora **el único juego** de la app (los demás están pausados: `docs/JUEGOS-PAUSADOS.md`).
Es un juego **para aprender a programar**, así que cada isla enseña **un concepto de programación**, y las
mecánicas del juego (trepar, orbes, portal…) están al servicio de ese concepto, no al revés.

## 1. Cómo está hoy (diagnóstico)

| Isla | Lo que enseña hoy (bloques nuevos en las soluciones) | Problema |
|---|---|---|
| 1 Pradera | evento «al presionar tecla», mover, saltar, coger, pegar, decir | ✅ bien: eventos, secuencia y parámetros |
| 2 Cueva | agachar, linterna; mensajes solo en un cooperativo | Casi todo son habilidades nuevas, no un concepto |
| 3 Hielo | repetir, por siempre, si, si/no, 4 sensores, doble salto (**8 bloques de golpe**) | Demasiado: bucles y condiciones juntos |
| 4 Fábrica | escudo, planear, esperar, poner | Solo habilidades; ningún concepto nuevo |
| 5 Taller | programar enemigos, «o», distancia, efectos | Bien, pero el «o» aparece sin explicación |
| 6 Desierto | sensor ¿toco pared?, «y» | Lógica escondida en un Solo |
| 7 Neón | orbe, «mi energía», «>» | La variable ya viene hecha: el alumno no crea ninguna |
| 8 Cielo | portal, «repetir hasta que» | Sin concepto nuevo claro |

**Nunca se enseñan:** crear tu propia **variable** (`v_set`, `v_chg`, `v_get` ya existen en el motor),
**operaciones** (+, −, ×, azar), **«no»**, **«<» y «=»**, ni **funciones / bloques propios**
(`f_def`, `f_call`, `f_defp` ya existen). El motor ya tiene todo; falta ordenarlo.

## 2. La escalera de conceptos (una isla = un escalón)

| Isla | Concepto | Pregunta que responde el alumno | Bloques nuevos | Mecánica del juego que lo pide |
|---|---|---|---|---|
| 1 **Pradera** | **Eventos, secuencia y parámetros** | «¿Qué hace mi robot cuando aprieto una tecla?» | al presionar tecla, mover N, saltar con fuerza N, coger, pegar, decir | moverse, saltar a distintas alturas, cajas |
| 2 **Cueva** | **Tiempo y estados** (encender/apagar, esperar, «al empezar ▶») y **mensajes** | «¿Cómo hago que algo pase después o que quede encendido?» | esperar, al hacer clic en ▶, agacharse, linterna, enviar/recibir mensaje | oscuridad (linterna on/off), techos bajos, control remoto entre robots |
| 3 **Hielo** | **Bucles** (repetir N, por siempre) | «¿Cómo evito repetir los mismos bloques?» | repetir N veces, por siempre, doble salto | hielo que resbala (impulso = repetir mover), corrientes de aire, el bucle del juego |
| 4 **Fábrica** | **Condicionales** (si, si/no) y **sensores** | «¿Cómo decide mi robot solo?» | si, si/no, ¿toco suelo?, ¿llevo objeto?, ¿tecla presionada?, ¿peligro cerca?, escudo, planear | lava y láseres: «si hay peligro → escudo»; planear «si no toco suelo» |
| 5 **Taller** | **Lógica y comparaciones** (y, o, no, <, >, =) | «¿Y si hay dos condiciones a la vez?» | y, o, no, <, >, =, distancia, bloques de enemigos (NPC) | programar enemigos: «si está cerca **y** mira hacia mí → perseguir» |
| 6 **Desierto** | **Bucles con condición** (repetir hasta que) y **algoritmos** | «¿Cómo repito hasta lograr algo?» | repetir hasta que, ¿toco pared?, trepar (subir/bajar) | trepar: «repetir hasta que no toque pared: subir»; arena que se hunde |
| 7 **Neón** | **Variables y operaciones** | «¿Cómo recuerda y cuenta mi robot?» | crear variable, fijar, cambiar en, + − ×, azar, monitor de variable, orbe, energía | contar gemas, guardar el código de la puerta, gastar energía en orbes |
| 8 **Cielo** | **Funciones (bloques propios) con parámetros** | «¿Cómo creo mis propias habilidades?» | definir bloque, usar bloque, parámetro, portal | habilidades propias: «teletransporte(distancia)», «súper salto(veces)» |

Así queda la ruta clásica de un curso de programación: **eventos → secuencia → bucles → condiciones →
lógica → bucles con condición → variables → funciones**. Ningún escalón trae más de un concepto grande.

**Las mecánicas como funciones.** Las habilidades del robot son, hasta la isla 7, bloques ya hechos
(«doble salto», «planear», «orbe»), como una caja negra. En el Cielo el alumno **abre la caja**: aprende
a crear sus propios bloques y rehace una habilidad con `subir`, `bajar` y `repetir` (como ya pasa en los
Desafíos). Los **cajones** (🏃 Movimiento, ⚡ Ataques, ✨ Especiales) son el puente: desde el Cielo, cada
cajón puede ser una función con nombre.

## 3. Distribución de los niveles de cada isla

**Hoy:** Nivel 1 → Nivel 2 → camino «👥 Con compañero» (3 cooperativos) **o** «🧗 Solo» (2 verticales) → Jefe → Desafío 🪙.
**Problemas:** el que juega solo practica 2 niveles y el que juega en pareja 3; los cooperativos y los Solo
no siguen un orden de dificultad del concepto (cada uno trae su propia mecánica suelta).

**Propuesta (aprobada, con el Solo 3):**

| Nivel | Para qué sirve | Programa |
|---|---|---|
| **Nivel 1** (largo, estaciones 🧩) | Repasa las islas anteriores y **presenta el concepto nuevo** con ejemplos guiados | Empieza vacío |
| **Nivel 2** (largo) | **Practica** el concepto sin ayuda | Empieza vacío |
| **Coop 1 / Solo 1** | El concepto **solo**, con la mecánica de la isla (fácil) | Lo básico guardado; lo nuevo otra vez |
| **Coop 2 / Solo 2** | El concepto **+ una habilidad de una isla anterior** (para que no sea monótono) | Igual |
| **Coop 3 / Solo 3** 🆕 | El concepto **+ dos mecánicas juntas** (el «examen previo» al jefe) | Igual |
| **Jefe** | **Examen** de la isla: no se gana sin el concepto | Igual |
| **Desafío** 🪙 | Opcional: **todo desde cero** (ver punto 6) | Programa propio |

- Se agrega **un Solo 3 por isla** (7 niveles nuevos: todas menos el Taller), así los dos caminos tienen 3 niveles.
- El **Taller** sigue con sus 7 lecciones cortas + jefe (no tiene camino doble: ahí se programa a los enemigos).
- **Regla de oro (la prueba automática la revisa):** ningún nivel se gana **sin el concepto de su isla**
  (como hoy el `cheat`, pero con el concepto).

## 4. Mecánicas por isla y cómo se usan

✅ ya existe en el motor · ♻️ viene de una isla anterior · 🆕 hay que hacerla.
La idea (como en los cursos de MakeCode y May's Journey): **cada mecánica obliga a usar el concepto**.

### Isla 1 · Pradera — eventos, secuencia y parámetros
| Mecánica | Cómo obliga al concepto |
|---|---|
| ✅ Saltos de alturas distintas | Cambiar el **número** (parámetro) de «saltar con fuerza» |
| ✅ Llave y puerta, caja sobre botón y reja | **Secuencia**: coger → llevar → soltar, en orden |
| ✅ Muro rompible, slimes | Evento «tecla → pegar» |
| ✅ Puerta parlante | Evento «tecla → decir la palabra» |
| ✅ Resorte (Solo) | Rebota solo: se aprende a calcular el salto |
| ✅ Apilarse, dos botones a la vez (Coop) | Coordinar eventos de dos robots |

| Nivel | Qué pide |
|---|---|
| N1 «Aprende a moverte» ✅ | Estaciones: mover, saltar, coger, pegar, decir |
| N2 «El gran recorrido» ✅ | Saltos con fuerzas distintas + llave + muro |
| Coop 1 «Turnos» ✅ · Coop 2 «Torre de robots» ✅ · Coop 3 «Dos botones» ✅ | Eventos de dos robots |
| Solo 1 «Resortes» ✅ · Solo 2 «La torre del roble» ✅ · **Solo 3 ✅ «El camino de las cajas»** | Secuencia larga: caja → botón → reja → llave → puerta, con resortes |
| Jefe Rey Slime ✅ | Moverse + pegar en el momento justo |

### Isla 2 · Cueva — tiempo, estados y mensajes
| Mecánica | Cómo obliga al concepto |
|---|---|
| ✅ Linterna en zonas oscuras | **Estado**: encender y apagar (♻️ se reutiliza en Neón y Cielo) |
| ✅ Batería de la linterna (fase 1) | Si queda prendida se acaba: hay que **apagarla** (estado) |
| 🆕 Puerta con temporizador | «abrir → **esperar** 2 → pasar»: el tiempo importa |
| ✅ Estalactitas y rocas que caen | **Esperar** a que caigan antes de pasar |
| ✅ Techo bajo | Agacharse (estado: mientras la tecla está apretada) |
| ✅ Control remoto (Coop 3) | **Mensajes**: un robot envía, el otro recibe |
| ✅ Cuerda (Solo) | Subir y saltar desde la cuerda |
| 🆕 «al hacer clic en ▶» | Algo que pasa al empezar (prender la linterna sola) |

| Nivel | Qué pide |
|---|---|
| N1 «Bajo tierra» ✅ (fase 1) | Repaso + agacharse + linterna on/off + **esperar** + «al empezar ▶» |
| N2 «Las profundidades» ✅ (cambia) | Oscuridad con batería + puertas con temporizador + rocas |
| Coop 1 «Dos pisos» ✅ · Coop 2 «Una sola linterna» ✅ · Coop 3 «Control remoto» ✅ | Estados y mensajes entre robots |
| Solo 1 «El pozo profundo» ✅ · Solo 2 «Cuerdas» ✅ (+ ♻️ resortes) · **Solo 3 ✅ «La mina a oscuras»** | Cuerdas + linterna con batería + temporizador |
| Jefe Murciélago ✅ | Agacharse a tiempo y alumbrarlo |

> **Fase 4 terminada (diciembre 2026), Cueva:** 🆕 **puente de cristal** (casilla `y`): solo es sólido mientras una linterna encendida lo alumbra (radio 150 px, `puenteLuz` en `10-motor.js`). Todos los niveles (N1, N2, los 3 coops, los 3 Solo y el Desafío) tienen puentes que piden la **linterna con temporizador** «L → linterna → esperar 3 → linterna»: se toca al empezar y otra vez antes del puente siguiente. Sin «esperar», la linterna queda prendida (la batería se gasta) y el segundo toque la **apaga** encima del puente. `cs1`, `cs2` y `cc1` pasaron a ser oscuros; en `cc1` el robot 2 tiene linterna con **E**; en `cc` la luz del robot 1 sostiene el puente del robot 2. Se puede hacer a mano (tocar L dos veces), pero el temporizador es lo cómodo.

### Isla 3 · Hielo — bucles
| Mecánica | Cómo obliga al concepto |
|---|---|
| ✅ Hielo resbaloso | Impulso: «**repetir** 10: mover 1» (con copias no alcanza el tiempo) |
| 🆕 Escalera de bloques de hielo | «repetir 5: saltar + mover»: el mismo patrón varias veces |
| 🆕 Pingüinos que patrullan en ciclo | Pasar al ritmo de un **bucle** (esperar dentro de repetir) |
| ✅ Corrientes de aire (Solo) | «repetir: subir» mientras hay viento |
| ✅ Doble salto | Habilidad de la isla |
| ✅ Bucle del juego (zona sin teclas) | «**por siempre**: mover» |
| ✅ Botones con reloj (Coop) | Repetir el ir y volver a tiempo |
| ♻️ Linterna (Cueva) | Cuevas de hielo oscuras en el N2 |

| Nivel | Qué pide |
|---|---|
| N1 «Ruta helada» ✅ (fase 1) | Repaso + **repetir** + **por siempre** + doble salto (**se quitan** si/si no y sensores: van a la Fábrica) |
| N2 «Cumbre nevada» (cambia) | Escaleras de hielo y patrones: sin `repetir` no da el tiempo |
| Coop 1 «Pista resbalosa» ✅ · Coop 2 «Botones con reloj» ✅ (+ ♻️ mensajes) · Coop 3 «Pase largo» ✅ | Bucles en pareja |
| Solo 1 «Corrientes de aire» ✅ · Solo 2 «La grieta» ✅ (+ ♻️ cuerdas) · **Solo 3 ✅ «Cueva de hielo»** (+ ♻️ linterna) | Bucles + mecánicas viejas |
| Jefe Yeti ✅ | Esquivar las bolas con un bucle de movimiento |

> **Fase 4 terminada (diciembre 2026), Hielo:** 🆕 **tormenta de nieve** (zona `congela`, ahora **por robot**: `q.congela` en `zonaUpdate`): dentro, las teclas no arrancan nada nuevo y solo sigue lo que ya corre. Los 3 coops tienen la tormenta al final (robot 1 «G → por siempre: mover 5», robot 2 lo mismo con F; se tocan antes de entrar) y los Solo 1 y 2 también (`hs1` cruza hacia la izquierda con «mover -5»). Esto **sí obliga** el bucle: en la tormenta no se puede tocar nada.

### Isla 4 · Fábrica — condicionales y sensores
| Mecánica | Cómo obliga al concepto |
|---|---|
| ✅ Láser y 🆕 láser que se prende al azar | «**si** ¿peligro? → escudo» (no se puede memorizar) |
| ✅ Cinta transportadora y 🆕 cinta que cambia de dirección | «si cinta a la izquierda → mover a la derecha, **si no** …» |
| ✅ Planear | «si no toco suelo → planear» |
| ✅ Ascensor (Solo) | «si estoy en un ascensor → esperar» |
| 🆕 Cajas de colores | «si la caja es roja → al botón rojo, si no → al azul» |
| ✅ Robot ayudante (Coop 3) | El ayudante **decide solo** con `si` |
| ♻️ Hielo (Hielo), cuerda (Cueva) | Pisos de hielo en la lava, cuerdas sobre lava |

| Nivel | Qué pide |
|---|---|
| N1 «La línea de montaje» ✅ (fase 1) | Repaso + **si** + **si/no** + sensores + escudo + planear |
| N2 «La prueba final» (cambia) | Láseres al azar y cintas que cambian: sin `si` no se pasa |
| Coop 1 «Cinta en contra» ✅ (fase 2) | 🎮 **Mando de 3 botones** (→ ← ↑): el **→ decide** «si ¿peligro delante? → escudo y mover, si no mover». Cintas en contra (con escudo siempre, la cinta gana) y láser fijo (sin escudo, te apaga) |
| Coop 2 «Constructores» ✅ (fase 2) | Mando de 4 botones: **un solo botón de acción** «si ¿hueco delante? → poner bloque, si no coger» (🆕 sensor «¿hueco delante?»): puente sobre la lava y llave para la puerta |
| Coop 3 «Robot ayudante» ✅ (fase 2) | El robot 2 es automático y usa **varios `si`**: «si ¿muro delante? → saltar», «si ¿peligro delante? → escudo» (🆕 sensor «¿muro delante?»); muro, láser fijo y cinta en contra |
| Solo 1 «Ascensores» ✅ (fase 2) | Ascensores **programables** (`mecProg`, `soloAscensor`): mando → ← ↑ y el **↑ decide** «si ¿estoy en un ascensor? → subir 6, si no saltar» |
| Solo 2 «Bajada al volcán» ✅ (fase 2) | Mando → ← ↓ y el **↓ decide** «si ¿estoy en un ascensor? → bajar 6, si no agacharse» (túnel bajo) |
| **Solo 3 ✅ «Fábrica de colores»** | Condiciones + cajas de colores |
| Jefe Mecha X ✅ (fase 2) | Mando → ← ↑ X, **con el escudo puesto no se puede pegar** y si te apaga **se repara**: hace falta un **escudo automático** «al hacer clic en ▶ → por siempre → si ¿peligro delante? → escudo» |
| Desafío «El río de lava» ✅ (fase 2) | Mando → ← ↑ espacio E: un muro antes del río obliga a que el mismo ↑ **salte en el suelo y planee en el aire** («si ¿tocando el suelo?») |

> **Fase 2 terminada (diciembre 2026):** los 10 niveles de la Fábrica (menos el jefe, que se prueba con un robot de prueba en `probar_progreso.py`) ganan con su solución y **no ganan sin `si`** (prueba «sin concepto» de `probar_soluciones.py`).

### Isla 5 · Taller de NPC — lógica y comparaciones
| Lección | Operador nuevo |
|---|---|
| n1 Un enemigo que camina ✅ | (bucle ♻️) |
| n2 Patrulla ✅ | si toco muro |
| n3 Cuidado con el borde ✅ | **o** (muro **o** borde) |
| ✅ n4 «El cobarde» (fase 3, cambia «El saltarín») | **no** («si no ¿borde delante? → avanzar»: se queda en la orilla) |
| n5 El perseguidor ✅ (fase 3) | **<, >** con la distancia |
| ✅ n6 «El guardia» (fase 3, cambia «Golpes con estilo»; los efectos pasan de bonus a n7) | **y** (cerca **y** sin borde). El **=** queda para Neón, con variables |
| n7 La torre de orbes ✅ | todo junto |
| Jefe Robot de pruebas ✅ | Programar un enemigo que defienda |

### Isla 6 · Desierto — repetir hasta que (algoritmos)
| Mecánica | Cómo obliga al concepto |
|---|---|
| ✅ Paredes para trepar de alturas distintas | «**repetir hasta que** no toque pared: subir» (un número fijo no sirve) |
| ✅ Arena movediza | «repetir hasta que toque suelo firme: saltar» |
| ✅ Arena suelta (Solo) | Reflejo «si piso arena suelta → saltar» dentro de un bucle |
| 🆕 Tormenta de arena | Empuja: «repetir hasta que llegue a la roca: mover» |
| ✅ Trepador automático (Coop 3) | Algoritmo completo de varios pasos |
| ♻️ Viento (Hielo), ascensor (Fábrica), linterna (Cueva) | En el N2 y los Solo |

| Nivel | Qué pide |
|---|---|
| N1 «Paredes de arena» ✅ (fase 3) | Repaso + **repetir hasta que** + ¿toco pared? + trepar |
| N2 «La gran duna» ✅ (fase 3) | Paredes de alturas distintas + arena movediza |
| Coop 1 «Escaladores» ✅ · Coop 2 «Puente de cajas» ✅ · Coop 3 «Trepador automático» ✅ | Algoritmos en pareja |
| Solo 1 «La torre que se desmorona» ✅ · Solo 2 «El pozo de arena» ✅ · **Solo 3 ✅ «Templo oscuro»** (+ ♻️ linterna, viento; fase 5: ⚡ **apagón** en la pared, se trepa con un programa de ▶) | Hasta que + mecánicas viejas + programa automático |
| Jefe Escarabajo ✅ (fase 5) | Mando de 3 botones **→ ← X (sin ↑)** y, si te apaga, **se repara**: hace falta un **trepar automático** «al hacer clic en ▶ → por siempre → si ¿toco pared? → repetir hasta que no ¿toco pared?: subir 4» para esquivar la rodada en un pilar |

> **Fase 4 terminada (diciembre 2026), Desierto:** en los coops y los Solo 1 y 2, ↑ (y W del robot 2) es **de un toque** (`pulso`): cada toque corre el programa una vez, así que para trepar toda la pared hace falta «si ¿toco pared? → repetir hasta que no ¿toco pared?: subir 4; si no → saltar». En `ds2` la última estrella está al fondo del pozo y se sale trepando; la bandera pasó a la izquierda. El Desafío `dde` es ahora un recorrido de **3 pisos** (derecha, trepar, izquierda, trepar, derecha): un «por siempre» con «si… si no» no sirve porque hay que cambiar de dirección.

### Isla 7 · Neón — variables y operaciones
| Mecánica | Cómo obliga al concepto |
|---|---|
| ✅ Gemas | **Variable propia** «gemas»: cambiar en 1 al coger una (y verla en el monitor) |
| ✅ Puerta con código | El código se lee en el nivel y se **guarda en una variable** |
| ✅ Puerta que pide una cuenta (fase 4) | El robot **dice** la respuesta: «¿orbes?» (N1, variable propia que cuenta) o «gemas × 2» (N2, **operaciones**). El cartel de la puerta dice qué pide |
| ✅ Energía, cargadores y orbe | Variable del juego: «si mi energía > 2 → orbe» |
| 🆕 Ascensor por pisos | «ir al piso = gemas» (variable como parámetro) |
| ✅ Torreta automática (Coop 3) | Cuenta sus disparos en una variable |
| ♻️ Linterna, escudo, trepar | En los Solo y el N2 |

| Nivel | Qué pide |
|---|---|
| N1 «Ciudad de neón» ✅ (fase 4) | Repaso + orbe + **variable propia «orbes»** (fijar, cambiar, monitor 📦) + «mi energía» + puerta «¿orbes?». Z corre una vez por pulsación |
| N2 «Avenida de los arcades» ✅ (fase 4) | Estación «Operaciones ✖️» + puerta «gemas × 2» |
| Coop 1 «Dos cañones» ✅ (fase 3) | La puerta final pide «¿orbes?»: el total de los **dos** robots. Las variables son del equipo: los dos cambian «orbes» en 1 al disparar |
| Coop 2 «La clave secreta» ✅ (fase 3) | La puerta pide **código × 2** (bloque ×) |
| Coop 3 «Torreta automática» ✅ (fase 3) | La torreta cuenta sus disparos en «orbes» y el robot 1 lo dice en la puerta «¿orbes?» |
| Solo 1 «Torre de neón» ✅ (fase 3) | El reflejo automático cuenta sus orbes; la puerta de arriba pide «¿orbes?» |
| Solo 2 «El código de la torre» ✅ (fase 3) | La puerta pide **código + gemas** (bloque +) |
| **Solo 3 ✅ «El ascensor de los pisos»** (fase 5) | Variable como parámetro. El ascensor **no tiene botones** (`ascAuto`): lo maneja «al hacer clic en ▶ → fijar piso a 1 → por siempre → si ¿estoy en el ascensor? → ir al piso (piso)»; W y S cambian la variable |
| Jefe Máquina Arcade ✅ (fase 3) | Su pantalla muestra **A + B con números al azar**: solo se marea si el robot **dice la suma** («decir (número A + número B)»). Como cambian cada vez, no se puede memorizar. **Fase 5:** el mando no tiene C (suma automática con «si número A > 0») y si el robot habla con la pantalla apagada, el **ruido 🔊 la repara** |

### Isla 8 · Cielo — funciones (bloques propios)
| Mecánica | Cómo obliga al concepto |
|---|---|
| ✅ Portal propio | Función «teletransporte(distancia)» con **parámetro** |
| ✅ Nubes que se esfuman | La misma maniobra muchas veces: se escribe **una vez** como función |
| 🆕 Habilidad propia | Rehacer el doble salto o el planeo como **bloque propio** con subir, bajar y repetir |
| ✅ Portero automático (Coop 3) | Cada robot define una función y el otro la llama con un mensaje |
| ♻️ Todas las anteriores | El Cielo es el repaso final: viento, cuerdas, linterna, escudo, variables |

| Nivel | Qué pide |
|---|---|
| N1 «Puertas del cielo» ✅ (fase 5) | Repaso + portal + estación «bloque propio 🧩»: el si/si no del portal pasa a «definir usar portal» y V solo dice «usar portal» |
| N2 «Islas flotantes» ✅ (fase 5) | Estación «bloque con valor 🎚️»: «definir salto con valor» (saltar / doble salto con fuerza (valor)); ↑ usa «salto con 13» |
| Coop 1 «Botón en el pozo» ✅ (fase 3) | **Control pequeño**: el portal va en «usar portal» y V solo lo llama |
| Coop 2 «Código entre nubes» ✅ (fase 3) | Control pequeño + la última cifra está en el fondo de un **pozo** (portal en bloque propio) |
| Coop 3 «El portero automático» ✅ (fase 3) | Control pequeño también en «al hacer clic en 🏁» y «al recibir»: el robot 2 usa «preparar» y «bajar al botón» |
| Solo 1 «Torre de nubes» ✅ · Solo 2 «El pozo del cielo» ✅ · **Solo 3 ✅ «La gran tormenta»** (todas las mecánicas) — fase 3; fase 5: ⚡ **apagón** sobre las nubes, se cruzan con «por siempre: si ¿piso una nube? → mover -4» desde ▶ | Control pequeño: «trepar o saltar», «usar portal», «lanzar si hay energía» como bloques propios |
| Jefe Nube Tormenta ✅ (examen final, fase 3 y 5) | Control pequeño: todas las habilidades como bloques propios. **Fase 5:** al descansar suelta un **trueno ⚡** que congela las teclas: hay que dejar el portal en la plataforma y un bloque propio «por siempre: si ¿la nube descansa? → viajar y pegar» que arranca con ▶ |

> **Fase 3 terminada (diciembre 2026):** Neón y Cielo están en `NECESITA`. Todos sus niveles (menos los jefes, que tienen pruebas propias en `probar_progreso.py`) ganan con su solución y **no ganan sin variables/operaciones (Neón) ni sin bloques propios (Cielo)**. **Control pequeño** (`teclaCorta`): en los coops, Solo y jefe del Cielo, cada «al presionar tecla», «al hacer clic en 🏁» o «al recibir» lleva un solo bloque, sin «si» ni «repetir» adentro; lo demás va en un bloque propio.

## 5. Herramientas para que el concepto sea necesario

1. **Paleta por isla:** solo aparecen los bloques aprendidos hasta esa isla (ya existe: `blocks` acumulados).
2. **Prueba del concepto:** en `probar_soluciones.py`, cada nivel tiene una solución «sin el concepto» que **no debe ganar** (como `cheat` hoy).
3. **Estrella de programador ⭐ (aprobada):** una estrella extra si el programa usa el concepto de la isla (bucle en el Hielo, `si` en la Fábrica, variable en Neón, función en el Cielo). Cuenta para el avatar y el ranking.
4. **Ficha del profe por isla:** qué concepto se evaluó y el programa del jefe de cada grupo (en «👀 Ver programas»).
5. **Monitores:** en Neón, las variables se ven en pantalla mientras se juega (ya existe el monitor de variables).

## 6. Desafíos 🪙 (nivel de la moneda): todo desde cero

Pedido del profesor: el Desafío **se programa todo desde cero**, menos las mecánicas que **no se pueden armar**
con bloques básicos. Se quitan los bloques de habilidad que sí se pueden construir con `subir`, `bajar`,
`mover`, `repetir`, `esperar` y `si` (bloques que solo existen en los Desafíos) y se dejan los que no.

| Se quita (se arma desde cero) | Cómo se arma | Se deja (no se puede armar) |
|---|---|---|
| saltar | repetir: subir · luego repetir: bajar | coger / soltar, lanzar, poner bloque |
| doble salto | «si no toco suelo → subir otra vez» (Fábrica en adelante) | pegar, decir |
| planear | «si no toco suelo → bajar 1 y esperar» | linterna, escudo, agacharse |
| correr | mover con número grande o repetir | orbe, portal, viajar |
| trepar (Desierto) | repetir hasta que no toque pared: subir | los sensores |

Además, **cada Desafío pide el concepto de su isla**: en el Hielo el salto se arma con `repetir`; en la
Fábrica el planeo con `si`; en el Desierto, «hasta que»; en Neón, un doble salto con la variable
«saltos que me quedan»; en el Cielo, todas las habilidades como **bloques propios** (cierre del juego).

## 7. Orden de trabajo

| Fase | Qué se hace | Tamaño |
|---|---|---|
| 1 ✅ | Hielo solo con bucles; condiciones y sensores pasan a la Fábrica; Cueva con esperar, «al empezar ▶» y batería; textos de estaciones | Mediano |
| 2 ✅ (Pradera a Fábrica) | Desafíos «todo desde cero» con la tabla del punto 6. Hielo: ↑ de pulso, el salto se arma con `repetir`; Fábrica: sin saltar ni planear, un ↑ con `si`. Los de Desierto, Neón y Cielo suben de concepto en las fases 3, 4 y 5 | Mediano |
| 3 ✅ | Taller con «no», «<», «y» («=» pasa a Neón); Desierto con «repetir hasta que» en N1 y N2 (↑ de pulso: un toque trepa toda la pared) | Mediano |
| 4 ✅ | Neón: variable propia «orbes» con monitor 📦, puerta que pide una cuenta (N1 «¿orbes?», N2 «gemas × 2»); Desafío `nde` con contador automático de orbes | Grande |
| 5 ✅ | Cielo: bloque propio en el N1 («usar portal»), bloque con valor en el N2 («salto (valor)»), Desafío `kde` ordenado en «buscar la llave» y «volver a casa». **Sin obligar** (decisión del profesor): se puede ganar sin funciones; la estrella ⭐ de la fase 7 premiará usarlas | Grande |
| 6 ✅ | Los 7 Solo 3 nuevos (`ps3`, `cs3`, `hs3`, `fs3`, `ds3`, `ns3`, `ks3`) con mecánicas 🆕: caja de color al azar y barreras roja/azul (sensor «¿llevo caja roja?»), zonas por altura (`r0`/`r1`) y ascensor de pisos («ascensor: ir al piso» con la variable «piso»). Falta que el profesor los juegue a mano | Grande |
| 4b ✅ (plan «necesitar el concepto», diciembre 2026) | Cueva (puente de cristal + linterna con temporizador), Hielo (tormenta por robot) y Desierto (↑ de un toque, `dde` de 3 pisos) entran a `NECESITA`: todos sus niveles menos los jefes **no ganan sin el concepto** | Grande |
| 5b ✅ (plan «necesitar el concepto», diciembre 2026) | **Programa automático** en el Solo 3 y el jefe desde el Desierto: `b6` (mando sin ↑ + se repara), `nj` (sin C + ruido 🔊), `kj` (trueno ⚡), y en `ds3` y `ks3` una zona de **apagón** (`apagon:true`: se cortan los programas que arrancó una tecla; solo sigue lo de ▶); `ns3` con ascensor sin botones. Los jefes tienen robots de prueba en `probar_progreso.py` | Grande |
| 7 ✅ | Estrella de programador ⭐ (`40-estrella.js`): se gana si el programa **usa de verdad** el concepto de la isla; sale en la victoria y en el mapa, suma 1 punto en el ranking y da la insignia «Programador» (10). Prueba del concepto: `probar_soluciones.py` dice ⭐ o «sin ⭐» por nivel y **exige** la ⭐ en el Nivel 1, el Nivel 2 y el Desafío (se ajustaron `ca`, `cb` y `dcu`: linterna que se apaga sola con «esperar»; y `dde`: «repetir hasta que»). En cooperativos, Solo y jefes solo se informa (decisión «sin obligar») | Mediano |

Cada fase termina con las 6 pruebas en 0 fallos y con el profesor jugando los niveles cambiados.

## 8. Decisiones del profesor
- ✅ Aprobó la escalera de conceptos (diciembre 2026).
- ✅ Funciones en el Cielo: al principio **sin obligar**; después el profesor aprobó la fase 3 («los niveles deben necesitar el concepto»): desde ahí los coops, Solo y jefe del Cielo usan el **control pequeño** (los N1 y N2 siguen enseñando con estaciones, sin obligar).
- ✅ Desafíos: todo desde cero, menos lo que no se puede armar.
- ✅ Se pueden usar habilidades de islas anteriores para que las mecánicas no sean monótonas.
- ✅ Confirmado: agregar el Solo 3 en cada isla (punto 3, fase 6).
