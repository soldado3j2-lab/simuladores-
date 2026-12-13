# Diseño · Mina Bot, juego 1 de 9.º EGB (control con teclado)

Fecha: 13 de diciembre de 2026 · Estado: **para aprobar por el profesor**

## 1. Intención

9.º sigue el modelo de 8.º:
- **Juego 1 = solo teclado.** El robot no sabe hacer nada y el alumno programa cada habilidad con una tecla.
- **Juego 2 = automático.** Es **Huerto Bot**, que ya existe: el dron trabaja solo.

**Tema elegido por el profesor:** mina y construcción, inspirado en Minecraft. Según la búsqueda de diciembre de 2026, es el segundo juego más jugado a los 13 y 14 años en Latinoamérica, después de Roblox. Se copian las mecánicas que enganchan (picar, juntar materiales, fabricar, construir), nunca personajes, bloques ni marca.

**Ruta de 9.º:**
- **Parte 3 · Variables:** crear, fijar, cambiar y ver en el monitor.
- **Parte 4 · Operadores:** > < =, y, o, no, + − × y al azar.

La idea central es que **las variables no se regalan**. En cada misión, el mapa hace que el alumno necesite llevar la cuenta él mismo, y lo ve en el monitor.

## 2. Metas, lo que no se busca y lo que sería un fracaso

**Metas**
- Un mundo visto desde arriba, en cuadrícula, donde un robot minero **pica, junta, fabrica y construye**.
- **1 o 2 jugadores en la misma PC.** Casi todas las misiones son de 1 jugador; algunas son cooperativas.
- **Mundo 1:** el código se borra en cada misión. **Mundos 2 y 3:** los controles quedan en «Mi robot».
- **Cada misión pide algo nuevo, y el mapa obliga a usarlo.** Por ejemplo: un monitor de energía que no se ve, o una puerta que solo abre con el número exacto.
- **Cada misión trae su grabación de teclas (`demo`)** para la prueba automática, como en 8.º.
- **Gráficos:** ahora, dibujos hechos con código. Después, el encargo de SVG en inglés para el profesor.

**Lo que no se busca**
- Rehacer Huerto Bot: pasa tal cual a ser el juego 2 de 9.º.
- Mensajes o bloques propios, que son de 10.º.
- Mundo infinito o construcción libre en 3D.

**Sería un fracaso, aunque funcione:**
- Que una misión de variables se pueda pasar sin usar la variable.
- Que el alumno pierda progreso de Huerto Bot: sus IDs no cambian.
- Violencia: nada de armas ni monstruos que se matan. Los gólems se calman o se duermen, y los derrumbes se esquivan.

## 3. Caminos considerados

| Camino | A favor | En contra |
|---|---|---|
| **A. Motor nuevo, `18-mina.js`, que reutiliza la cuadrícula, el teclado y los monitores de Huerto Bot** ✅ recomendado | Se aprovecha lo que ya funciona y Huerto Bot no se toca | Hay que separar algunas funciones de Huerto para compartirlas |
| B. Agregar la mina como mundos nuevos dentro de Huerto Bot | Menos archivos | Se mezclan dos juegos, y Huerto dejaría de ser «el juego automático» |
| C. Reutilizar el motor de plataformas de 8.º | Ya tiene teclado y dos jugadores | Sería otro juego de plataformas, muy parecido a 8.º |

## 4. Cómo se juega

- Mapa en cuadrícula visto desde arriba. El robot mira hacia un lado (↑ ↓ ← →) y avanza **una casilla** por pulsación.
- **Casillas:** tierra, piedra, madera (árbol), hierro, gema, agua, lava, rieles, mesa de trabajo, cargador, puerta con número, cofre y salida.
- **Mochila:** el juego sabe lo que llevas. En el mundo 1 se ve en pantalla. **En los mundos 2 y 3 solo se ve en el monitor lo que el alumno cuenta con sus variables**, porque «la pantalla de la mochila se rompió».
- **Jugador 2:** otro robot de otro color, con su propio programa, igual que en 8.º.

**Bloques nuevos de la mina:** `mover 1` (en la dirección que se elija), `girar`, `picar` (rompe lo que tiene delante y lo guarda), `colocar` (pone una piedra delante, sirve de puente), `fabricar [objeto]`, `abrir con número ( )` y `cargar energía`. **Sensores:** `¿hay [material] delante?`, `¿hay lava delante?` y `¿estoy en el cargador?`.

**Bloques que ya existen y se reutilizan:** `tecla`, `inicio`, `decir`, `si`, `si/si no`, variables (`fijar`, `cambiar`, `valor`) y operadores.

## 5. Las misiones

### Mundo 1 · La entrada (el código se borra en cada misión)
| ID | Misión | Lo nuevo | El mapa obliga porque… |
|---|---|---|---|
| mi1 | Primeros pasos | 4 teclas → `mover` en cada dirección | la salida está al otro lado de un pasillo con curvas |
| mi2 | ¡A picar! | `picar` | rocas tapan el camino |
| mi3 | Puentes | `colocar` | hay un río subterráneo: hay que picar piedras y ponerlas como puente |
| mi4 | Dos mineros 👥 | cooperativo: cada jugador con sus teclas | una puerta se abre solo si el otro robot está parado en la palanca |
| mj1 | Jefe: el derrumbe | todo lo anterior, rápido | el techo se cae detrás de ti: pica y cruza antes de que te alcance |

### Mundo 2 · La mina profunda: variables (los controles quedan en «Mi robot»)
| ID | Misión | Lo nuevo | El mapa obliga porque… |
|---|---|---|---|
| mv1 | Cuenta tus gemas | crear la variable `gemas` y «si ¿hay gema delante? → cambiar gemas en 1» antes de `picar` | el guardián de la salida pregunta cuántas gemas llevas: hay que decir el número exacto con una tecla |
| mv2 | Energía | variable `energía`: fijar en 20 al empezar y restar 1 en cada paso | el indicador de batería está roto: si llega a 0 el robot se apaga; solo tu monitor te dice cuándo ir al cargador |
| mv3 | Puertas con clave | usar una variable como parámetro: teclas para subir y bajar la `clave`, y «abrir con número (clave)» | cada puerta tiene un número distinto y solo abre con el exacto |
| mv4 | Dos mochilas 👥 | cada jugador lleva su propia variable | la vagoneta solo sale cuando entre los dos juntan 10 piedras: cada uno cuenta las suyas y la dice |
| mj2 | Jefe: el Gólem de cristal | variables bajo presión | el gólem pide números («¿cuántas gemas?», «¿cuánta energía?») mientras caen piedras; si le respondes bien, se duerme |

### Mundo 3 · El taller: operadores
| ID | Misión | Lo nuevo | El mapa obliga porque… |
|---|---|---|---|
| mo1 | Recetas | `>` y `y`: «si madera > 2 y hierro > 1 → fabricar pico» | fabricar sin materiales rompe la mesa y pierdes todo; el pico de hierro es el único que rompe el hierro |
| mo2 | Pasos seguros | `no`: «si no ¿hay lava delante? → mover» | la cueva está oscura y la lava no se ve; solo el sensor la detecta |
| mo3 | La tienda | `+` y `×`: precio = cantidad × valor | el comerciante cobra el total exacto, que hay que calcular y decir |
| mo4 | Cofres de la suerte | `al azar` y `o` | cada cofre da de 1 a 6 gemas al azar; tú decides cuándo parar antes de que se cierre la mina |
| mo5 | Prueba final | todo junto, sin bloques nuevos | un nivel largo donde cada tramo pide una cosa distinta |
| mj3 | Jefe final: el volcán | operadores bajo presión | la lava sube cada pocos segundos: hay que construir hacia arriba con la cuenta justa de materiales |

**Total:** 13 misiones y 3 jefes: entrada 4+1, mina profunda 4+1 y taller 5+1. También hay un **modo libre**: mina grande con todos los bloques, para fabricar y construir lo que quieras, de 1 o 2 jugadores.

## 6. Juego 2 de 9.º: Huerto Bot

- Queda **como está**, con sus mismas misiones e IDs.
- En la portada, 9.º EGB tendrá dos tarjetas, «Mina Bot» (Juego 1) y «Huerto Bot» (Juego 2), igual que 8.º.

## 7. Lo que decidió el profesor
- Juego 1 de 9.º inspirado en **mina y construcción**, después de la búsqueda de lo más jugado a esa edad.
- **1 y 2 jugadores cooperativo**, como en 8.º.
- **Gráficos:** primero con código; después, el encargo de SVG en inglés.

## 8. Lo que propongo yo (el profesor puede cambiarlo)
- El nombre **«Mina Bot»**.
- Las 13 misiones y 3 jefes de arriba, con su orden.
- Las mecánicas que obligan a usar variables:
  - la mochila que no se ve en los mundos 2 y 3;
  - la batería sin indicador;
  - las puertas con número;
  - el guardián que pregunta.
- Que los jefes se calmen o se duerman, sin pelear.
- Huerto Bot pasa a ser el juego 2 sin cambios.
