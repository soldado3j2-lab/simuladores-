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

## 3. Cómo es cada isla por dentro (igual en las 8)

Se mantiene la estructura de hoy; cambia **qué pide** cada nivel.

| Nivel | Para qué sirve | Programa |
|---|---|---|
| **Nivel 1** (largo, estaciones 🧩) | Repasa las islas anteriores en estaciones cortas y **presenta el concepto nuevo** con un ejemplo guiado | Empieza vacío |
| **Nivel 2** (largo) | **Practica** el concepto sin ayuda, en un nivel más difícil | Empieza vacío |
| **Cooperativo 1, 2 y 3** (de fácil a difícil) | Usa el concepto **entre dos** (un robot depende del otro) | Lo básico guardado; lo nuevo se programa otra vez |
| **Solo 1 y 2** (verticales) | El mismo concepto con una mecánica vertical, para quien juega solo | Lo básico guardado; lo nuevo se programa otra vez |
| **Jefe** | **Examen** de la isla: no se gana sin el concepto | Lo básico guardado; lo nuevo se programa otra vez |
| **Desafío** 🪙 | Extra opcional, «desde cero» | Programa propio |

**Regla de oro (la prueba automática la revisa):** cada nivel **no se puede ganar sin el concepto de su
isla** (como hoy el `cheat`, pero con el concepto en vez de la habilidad). Por ejemplo: en el Hielo hay un
tramo de hielo donde sin `repetir` el robot no alcanza a pasar a tiempo; en la Fábrica hay un láser que
se enciende al azar y solo pasa quien programa «si hay peligro → escudo».

## 4. Detalle por isla

### Isla 1 · Pradera — eventos, secuencia y parámetros (se queda casi igual)
- **N1 «Aprende a moverte»:** estaciones de mover, saltar, coger, pegar y decir. ✅ ya existe.
- **N2 «El gran recorrido»:** saltos de distintas alturas: hay que cambiar el **número** de «saltar con fuerza». ✅
- **Coop 1-3:** turnos, torre de robots, dos botones. ✅
- **Solo 1-2:** resortes y la torre del roble. ✅
- **Jefe Rey Slime:** combinar teclas (moverse + pegar). ✅
- **Cambio:** ninguno grande. Solo revisar que cada estación explique «evento → acción» y que el número es un **parámetro**.

### Isla 2 · Cueva — tiempo, estados y mensajes
- **N1:** repaso + **agacharse** + **linterna como interruptor** (encender/apagar = un estado) + **esperar** (puerta que se cierra sola: «abre, espera 2 s, pasa»).
- **N2:** zonas oscuras donde hay que prender y apagar la linterna (la batería se acaba si queda prendida).
- **Coop:** «Dos pisos», «Una sola linterna» y «Control remoto» (**mensajes**: un robot envía, el otro recibe). ✅ ya existen; se mueve aquí la explicación de mensajes.
- **Nuevo:** el bloque «al hacer clic en ▶» se presenta aquí (algo que pasa al empezar, sin tecla).
- **Jefe Murciélago:** agacharse a tiempo y alumbrarlo (estado on/off). ✅

### Isla 3 · Hielo — bucles
- **N1:** repaso + **repetir N veces** (impulso en el hielo) + **por siempre** (el bucle del juego) + doble salto.
- **Se saca del Hielo:** si, si/no y los 4 sensores (pasan a la Fábrica). Hoy el Hielo enseña 8 bloques; quedaría con 3.
- **N2 «Cumbre nevada»:** tramos donde copiar 10 veces «mover» no alcanza: hay que usar `repetir`.
- **Coop:** «Pista resbalosa», «Botones con reloj», «Pase largo». ✅ se ajustan para que el bucle sea necesario.
- **Jefe Yeti:** esquivar con un bucle de movimiento.
- **Estrella de programador ⭐** (nuevo, ver punto 5): se gana si el programa usa `repetir` en vez de copiar bloques.

### Isla 4 · Fábrica — condicionales y sensores
- **N1:** repaso + **si** + **si/no** + sensores (¿toco suelo?, ¿llevo objeto?, ¿tecla presionada?, ¿peligro?) + escudo y planear.
- **Ejemplos del concepto:** «si hay peligro → escudo», «si no toco suelo → planear», «si llevo objeto → soltar en la cinta».
- **N2 «La prueba final»:** láseres al azar: solo pasa quien decide con `si`.
- **Coop:** «Cinta en contra», «Constructores», «Robot ayudante» (el ayudante decide solo con `si`).
- **Jefe Mecha X:** bombas que caen al azar: escudo automático con `si`.

### Isla 5 · Taller de NPC — lógica y comparaciones
- Se mantienen las 7 lecciones de enemigos (✅), ordenadas así: avanzar → dar la vuelta (si toco muro) → **o** (muro **o** borde) → **no** → **<, >, =** con la distancia → **y** (cerca **y** mirando) → orbes.
- **Cambio:** cada lección dice en grande qué operador enseña; hoy el «o» aparece sin presentarlo, y el «no», el «<» y el «=» no se usan.
- **Jefe Robot de pruebas:** el alumno programa un enemigo que lo defienda.

### Isla 6 · Desierto — bucles con condición y algoritmos
- **N1:** repaso + **repetir hasta que** + ¿toco pared? + trepar.
- **Ejemplo:** «repetir hasta que no toque pared: subir 8».
- **N2 «La gran duna»:** paredes de alturas distintas: un número fijo no sirve, hay que usar «hasta que».
- **Coop 3 «Trepador automático»** y **Solo 2 «El pozo de arena»** (usa **y**). ✅
- **Jefe Escarabajo:** trepar y bajar según dónde está (algoritmo de varios pasos).
- **Cambio:** «repetir hasta que» se presenta aquí (hoy aparece recién en el Desafío del Cielo).

### Isla 7 · Neón — variables y operaciones
- **N1:** repaso + **crear tu variable** (por ejemplo «gemas») + fijar en 0 + cambiar en 1 al coger una + **ver su monitor** (pedagogía del profe: primero ver el número, después usarlo).
- **Orbe y energía:** la energía es una variable del juego; el alumno compara «si mi energía > 2 → orbe».
- **N2:** puertas que abren con **el número de gemas** que llevas (variable + `=`).
- **Coop 2 «La clave secreta»:** un robot ve el código y lo guarda en una variable; el otro lo usa. ✅ se ajusta.
- **Operaciones:** una puerta pide «gemas × 2» o «gemas + 3».
- **Jefe Máquina Arcade:** contar golpes en una variable y disparar cada 3 (operaciones).

### Isla 8 · Cielo — funciones (bloques propios)
- **N1:** repaso + **definir un bloque** («mi súper salto») + **usarlo** desde una tecla + **parámetro** («teletransporte(distancia)» con el portal).
- **N2 «Islas flotantes»:** la misma habilidad se usa en 3 teclas distintas: con una función se escribe una sola vez.
- **Coop:** cada robot define su función y el compañero la llama con un mensaje.
- **Jefe Nube Tormenta (examen final):** usa todo: bucles, condiciones, una variable y al menos una función.
- **Cierre:** el alumno rehace una habilidad (por ejemplo, el doble salto) como función propia con `subir`, `bajar` y `repetir`. Esa es la idea de «las mecánicas son funciones».

## 5. Herramientas para que el concepto sea necesario

1. **Paleta por isla:** solo aparecen los bloques aprendidos hasta esa isla (ya existe: `blocks` acumulados).
2. **Prueba del concepto:** en `probar_soluciones.py`, cada nivel tiene una solución «sin el concepto» que **no debe ganar** (como `cheat` hoy).
3. **Estrella de programador ⭐ (nueva):** además de las estrellas del nivel, una estrella si el programa usa el concepto de la isla (bucle en el Hielo, `si` en la Fábrica, variable en Neón, función en el Cielo). Cuenta para el avatar y el ranking.
4. **Ficha del profe por isla:** qué concepto se evaluó, cuántos grupos lo usaron, y el programa del jefe de cada grupo (en «👀 Ver programas»).
5. **Monitores:** en Neón, las variables se ven en pantalla mientras se juega (ya existe el monitor de variables).

## 6. Orden de trabajo propuesto

| Fase | Qué se hace | Tamaño |
|---|---|---|
| 1 | Mover condiciones y sensores del Hielo a la Fábrica; presentar «esperar» y «al empezar ▶» en la Cueva; ajustar estaciones y textos | Mediano |
| 2 | Taller: lecciones con «no», «<» y «=»; Desierto: «repetir hasta que» en N1 y N2 | Mediano |
| 3 | Neón: variables propias y operaciones (los bloques ya existen) | Grande |
| 4 | Cielo: funciones y parámetros (los bloques ya existen) | Grande |
| 5 | Estrella de programador ⭐ y prueba del concepto en cada nivel | Mediano |

Cada fase termina con las 6 pruebas en 0 fallos y con el profesor jugando los niveles cambiados.

## 7. Preguntas para el profesor antes de empezar
- ¿Aprueba la escalera de conceptos del punto 2 (sobre todo, sacar las condiciones del Hielo)?
- ¿Variables en Neón y funciones en el Cielo, o prefiere que las funciones lleguen antes?
- ¿La «estrella de programador» le sirve para evaluar?
