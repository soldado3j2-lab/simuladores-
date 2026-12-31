# Fábricas 3D: chocolate, café, jugos, helados, juguetes, enlatados, leche, rosas, vidrio y carros (3.º BGU)

El alumno construye su fábrica, programa cada máquina con bloques y gana el que más dinero produce en un turno. Se entrega **`index.html`**: un solo
archivo, se abre con doble clic y no usa internet. El plan completo está en `PLAN.md`.

    npm install                 una sola vez (three.js y esbuild)
    node build.mjs              arma index.html y fabrica-profesor.html
    node prueba-logica.mjs      sin pantalla: soluciones, economía y velocidad del código maestro (1 segundo)
    node prueba.mjs [parte]     navegador, con ratón de verdad (3 minutos). CAPTURAS=carpeta guarda imágenes

| Archivo | Qué hace |
|---|---|
| `src/datos.js` | **Lo que se ajusta:** módulos, precios, valores, tiempos, mejoras y tamaños |
| `src/sim.js` | El código maestro: cintas, máquinas, ventas, informe y bloques → Arduino. No usa la pantalla |
| `src/lecciones.js`, `src/evaluar.js` | Las zonas con sus ejercicios, y si se cumplió la meta |
| `src/modelos.js`, `src/mundo.js` | Los modelos 3D (hechos con formas) y cómo se dibujan |
| `src/editor.js`, `src/juego.js` | Los bloques, y la pantalla con la tienda, los turnos y las lecciones |
| `src/paisaje.js` | Lo que rodea a cada fábrica (jardín, playa, calle, chimeneas) y los adornos de las paredes. Solo se ve, no cambia el juego |
| `src/tablero.js`, `src/banco.js` | El taller: qué sensores y motores tiene cada módulo y en qué pin de su Arduino van, la línea donde se prueba solo, y su panel |
| `src/fisica.js` | El nivel avanzado: cómo se mueve cada pieza mientras su motor está prendido, y qué lo avería |
| `src/sonido.js` | Los sonidos, hechos con código. Cada máquina suena según lo que hace |
| `src/paginas.js` | Inicio, mapa y lista de ejercicios: cómo se mueve el alumno y a dónde regresa cada «←» |
| `src/mapa.js` | El mapa de niveles: diez fábricas en un camino, con una parada por zona |
| `src/rosas.js`, `src/vidrio.js`, `src/autos.js` | Las tres fábricas nuevas: sus números, máquinas, reglas y acciones, cada una en su archivo. `src/nuevas.js` las junta |
| `src/leccionesNuevas.js`, `src/modelosNuevas.js`, `src/figuras.js` | Sus ejercicios (zonas 29 a 38), sus modelos 3D y los dibujos planos del panel y de la galería |
| `src/cable.js` | La placa Arduino por USB, con el mismo programa puente de la granja de drones |
| `prueba-kit.mjs` | Mueve el kit en las pruebas, como lo haría un alumno |
| `src/curso.js` | La competencia: hace el código de una fábrica y, con ese código, corre su turno |

**Privado, no está en GitHub:** `soluciones.json` y `fabrica-profesor.html` (todo abierto, $99999 y botón «Ver solución»). Sin `soluciones.json` no se
arma la versión del profesor y las pruebas saltan los ejercicios.

## Dos lugares distintos

- **Mapa:** no hay dinero. Se toca una parada (una zona) y «Entrar» abre la lista de ejercicios de esa fábrica; el marcador rojo indica dónde está el alumno. Las máquinas de cada zona ya están puestas y se programan parte por parte.
- **Mi fábrica:** aquí sí hay dinero. Empieza con la máquina que recibe (noria, silo, cisterna de leche…), cintas y un camión, y crece comprando. Al pasar una zona se pueden comprar sus máquinas.
- **Proyecto final de cada fábrica** (el campo `arma` de un ejercicio): el piso empieza vacío. El alumno lee un pedido con el proceso, ve la hoja con las máquinas en orden, las arrastra a donde quiera, las une con cintas y las programa. Al iniciar, el juego avisa si falta una máquina o si alguna no entrega a nadie.

Al programar crece el editor y la fábrica se achica; al iniciar pasa al revés. El botón «Ampliar» o «Ver la fábrica» lo cambia a mano.

**Pistas:** si el alumno abre una pista queda en `av.pistas[id] = { d, f, v, antes }`: qué ejercicio es (texto listo para mostrar), la fecha de la primera vez, cuántas visitas la abrió y si fue antes de ganar. La lista de ejercicios lo marca con «con pista».

| Fábrica | Zonas | Qué cambia |
|---|---|---|
| 1. Chocolate | Secuencia · Repetir | Máquinas fáciles: un bloque por acción |
| 2. Café ($1500, se paga con la caja de la 1) | Pick and place con coordenadas · Variables · Sensores | Empieza otra vez pequeña, con su propia caja. Cada proceso se hace de **dos maneras**, con precios distintos |
| 3. Jugos ($4000, se paga con la caja de la 2) | Si… si no · Dos límites · Seguidor de línea · Kit | La fruta llega mezclada: hay que separarla. Un robot lleva los pedidos al supermercado, que paga 30 % más |
| 4. Helados ($9000, se paga con la caja de la 3) | Brazo por ángulos · Bloques propios (funciones) · Cada fruta a su manera · Y, o · Helados de Salcedo · Señal entre máquinas y kit completo | El alumno escoge las frutas: cada una se prepara, se bate y se paga distinto. Lo que más paga es la tarima de 4 cajas |
| 5. Juguetes ($16000, se paga con la caja de la 4) | Dibujar el corte (movimientos relativos) · La hoja de pedidos (listas) · La temperatura justa (control con cuentas) · La fábrica inteligente | El alumno dibuja la figura con números. Los clientes piden colores en orden. Termina con el proyecto final y un diploma para imprimir |
| 6. Enlatados ($24000, se paga con la caja de la 5) | El almacén · El llenado · El tapado · La revisión · Toda la fábrica | Se programa **cada módulo solo** y luego se une a la fábrica, con sensores que avisan cuando la lata llega a la estación |
| 7. Leche ($36000, se paga con la caja de la 6) | La recepción · El pasteurizador · Descremar y enfundar · La planta entera | Una pasteurizadora con sus máquinas de verdad: se mide la acidez antes de aceptar la leche, se separa la crema, se calienta a 72 °C entre placas y una **válvula** regresa la que no llegó, y se envasa en fundas selladas. La leche va por tuberías |
| 8. Rosas ($52000, se paga con la caja de la 7) | La medida del tallo · La mesa de ramos · San Valentín | Se mide **contando pasos** con una variable, y se dibujan ramos con **radio y giro** (coordenadas polares): corona, doble círculo, estrella y espiral dorada |
| 9. Vidrio ($70000, se paga con la caja de la 8) | La sopladora · El arca de recocido · La cristalería | Cinco anchos hacen una **forma de revolución**, que se ve en 3D tal como la inventó el alumno. El vidrio se enfría mientras se trabaja, y se recuece por escalones y en grupos de 4 |
| 10. Carros eléctricos ($95000, se paga con la caja de la 9) | El robot soldador · El carrusel de partes · La pista de pruebas · La planta de carros | Un repetir dentro de otro (puntos en filas y columnas), **buscar** una parte que no se sabe dónde está, y frenar por **etapas** con un sensor ultrasónico |

| Proceso | Fácil | Detallada |
|---|---|---|
| Soltar | Tolva $40: contar segundos | Tolva con sensor $130: mira la cinta, no derrama |
| Tostar | Horno $90 | Horno eléctrico $280: temperatura y tueste, más rápido |
| Llenar | Llenadora $420 | Dosificadora $240: mover boquilla, abrir y cerrar válvula |
| Empacar | Brazo empacador $700 | Brazo por coordenadas $380: 8 pasos por funda, caja de 3 × 2 |
| Clasificar | Cámara $620: un bloque | Clasificadora $180: sensor de color y dos «si» |
| Embotellar | Embotelladora $420 | Tanque $780: no para, pero se cuida el nivel |
| Entregar | Camión $30 | Robot $450, línea $2 por casilla y supermercado $200 |
| Congelar | Paletera $420: 4 moldes | Congelador $640: no para, pero se cuidan temperatura y escarcha |
| Preparar la fruta | Peladora automática $1400: un bloque para todas, pierde 10 % | Mesa de frutas $480: lavar, pelar con fuerza, cortar y sacar pepas |
| Hacer paletas | Paletera $420: un solo sabor | Llenadora por capas $980: helados de Salcedo, 4 capas |
| Cortar | Troqueladora $1500: se escoge la figura, pierde 10 % | Cortadora $520: se dibuja cada figura en una tabla de 8 × 6 |
| Secar la pintura | Ventilador $260: un bloque, lento | Horno de pintura $720: casi tres veces más rápido, si se corrige la potencia |
| Vender juguetes | Camión $30 | Ventanilla $650: de 0,8 a 1,6 veces, según cuántos colores son los de la hoja |
| Traer latas | Tolva: cada lata cuesta $5 | Brazo del almacén $460: estante de 3 × 2, cada lata cuesta $2 |
| Llenar y tapar latas | Enlatadora automática $2600: un bloque, pierde 10 % | Estación de llenado $540 y estación de tapado $620 |
| Revisar latas | Túnel de rayos X $1300: un bloque | Estación de revisión $420: peso, golpe y fuga |
| Hacer ramos | Boncheadora automática $2100: siempre una corona, pierde 10 % | Mesa de ramos $820: el alumno decide el radio y el giro de cada rosa |
| Dar forma al vidrio | Prensa $1500: solo vasos | Sopladora $940: cinco anchos y una llama |
| Recocer | Túnel $1700: un bloque | Arca $1100: la temperatura baja de 100 en 100, 4 piezas a la vez |
| Soldar | Celda automática $2600: un bloque | Robot soldador $1200: punto por punto |
| Ensamblar carros | Línea de montaje $3400: un bloque | Estación de ensamble $1500: se busca cada parte en el carrusel |
| Apilar | Paletizador $1500: un bloque | Brazo por ángulos $690: base y altura en grados, 2 lugares y 2 pisos |

**La fruta** llega siempre en el mismo orden (6 maduras, 2 verdes y 2 dañadas de cada 10). Una dañada en el exprimidor cuesta $12 de lavado; una verde deja
el jugo ácido. Todo está en `FRUTA`, en `datos.js`.

**Las frutas de los helados** (`FRUTAS`, en `datos.js`; en el juego, «Frutas y recetas»). Mientras más trabajo da una, más paga. Por turno, con una sola
línea hasta la tarima y los programas de `soluciones.json`:

| Fruta | Cómo se prepara | Vueltas | Costo | Vale | Ganancia por turno |
|---|---|---|---|---|---|
| Coco | Llega rallado | 4 | $4 | × 1 | $2292 |
| Mora | Solo lavar | 3 | $3 | × 1,1 | $2550 |
| Mango | Lavar, pelar suave (20 a 40), cortar, pepa | 4 | $4 | × 1,5 | $3484 |
| Piña | Pelar fuerte (60 a 90), cortar, centro | 5 | $5 | × 2,1 | $4895 |
| Guanábana | Lavar, pelar muy suave (5 a 15), cortar, muchas pepas | 6 | $6 | × 2,7 | $6306 |
| Helado de Salcedo | Las cuatro frutas, 4 capas congeladas una por una | | | promedio + 75 % | $7632 |

Lo sucio, la cáscara y las pepas cambian de una fruta a otra: contar pasadas falla y hay que mirar el sensor. El informe del turno dice cuánto dejó cada sabor.
**Mecanismos reales:** cada fábrica recibe, trata, muele y envasa con la máquina que usa una fábrica de verdad (noria, tostador de tambor, molino de rodillos, tina a vapor…). Los nombres por fábrica están en `CAMBIOS` de `datos.js` y las formas en `modelos.js`; en leche, en `leche.js` (reglas y acciones), `leccionesLeche.js` y `modelosLeche.js`.

**Procesos de verdad:** cada fábrica tiene un paso que hacen las de verdad y que sube lo que vale el producto. El aumento viaja con él hasta el camión. Están en `procesos.js`, `leccionesProcesos.js` y `modelosProcesos.js`. Cada máquina tiene un solo ejercicio (`1p2`, `2p4`, `5p2`…), después del medio de su zona.

| Fábrica | Máquina | Qué se controla | Vale |
|---|---|---|---|
| Chocolate | Descascarilladora | Romper y soplar las veces justas | +20 % |
| Chocolate | Templadora | Bajar a 27 °C y subir a 31 °C | +25 % |
| Café | Plato enfriador | Enfriar a 40 °C o menos | +20 % |
| Jugos | Lavadora de rodillos | Cepillar hasta que esté limpia, ni más ni menos | +20 % |
| Helados | Bañadora de chocolate | Una capa de 2 a 3 mm, sin gotear | +30 % |
| Juguetes | Lijadora | Fuerte al comienzo y suave al final | +25 % |
| Enlatados | Autoclave | Calentar, mantener y enfriar 4 latas con presión | +30 % |

**Dos maneras en leche:** tina a vapor (fácil) o pasteurizador de placas; envasadora (fácil) o enfundadora. La descremadora decide el tipo: entera, semidescremada o descremada.

Las zonas 14 y 15 de `lecciones.js` van tercera y quinta en la fábrica: el orden lo da la lista, no el número.

**Las figuras de los juguetes** (`FIGURAS`, en `datos.js`; en el juego, «Planos de las figuras»). El juego compara el dibujo, no el programa: se puede cortar en
otro orden, al revés o en pedazos. Con 60 % de parecido sale una figura mala, y con menos se pierde la madera. Por turno, con una sola línea hasta la tarima, horno y ventanilla:

| Figura | Cortes | Vale | Cortadora | Troqueladora |
|---|---|---|---|---|
| Cubo | 4 | × 1 | $7046 | $4176 |
| Casa | 5 | × 1,2 | $8579 | $5094 |
| Pirámide | 17, con «repetir» | × 1,9 | $9208 | $8308 |
| Barco | 7 | × 2,1 | $10229 | $9226 |
| Avión | 13 | × 2,7 | $13379 | $11981 |

La hoja de pedidos (`HOJAS`) tiene 12 lugares y cambia en cada turno; en la competencia todos usan la misma. Al horno de pintura le entra aire frío o caliente cada
18 segundos: en 40 segundos salen 11 buenas de 22 con potencia fija, 17 de 26 prendiendo y apagando, y 27 de 27 con la cuenta.

**Los enlatados** (`LATA`, en `datos.js`). Una lata buena pesa de 150 a 170 g y su cierre está entre 95 y 125. Una mala que llega a la tienda no se paga y
cuesta $30; una caja con latas malas vale 40 %. Por turno, con una sola línea y los programas de `soluciones.json`:

| Línea | Ganancia por turno |
|---|---|
| Almacén, llenado y tapado | $5614 |
| + revisión | $6154 |
| + cajas de 6 | $7699 (sin revisión, $4459) |
| + tarimas | $9399 |
| Solo máquinas fáciles, hasta la tarima | $4051 |

**De módulo a fábrica:** en los ejercicios «Únelo», en la última zona desde la fábrica 5 y en los que dicen `trae`, cada máquina llega con el último
programa que el alumno ganó con ella (`vieneDe`, en `lecciones.js`). `trae: true` busca todos; `trae: ["4d", "4m"]`, solo las máquinas de esos ejercicios.
Así nadie arma dos veces lo mismo: cada nivel pide algo nuevo. `nolleva: true` marca los programas que solo sirven en ese ejercicio.

**Cómo sube la dificultad:** en las primeras fábricas la máquina obedece una lista de pasos. Desde la cuarta tiene que **darse cuenta**:

- Los brazos ya no esperan solos. Si la pinza se cierra y no hay nada, se avería: antes va el sensor «hay algo». Más adelante la pieza a veces se resbala, y «pinza con algo» lo dice.
- `o`, en una máquina del `mapa`, cambia sus condiciones solo en ese ejercicio: `ojo` (no agarrar a ciegas), `resbala` (cada cuántas veces falla la pinza), `puestas` (tarimas que llegan a medio llenar), `cansa` (la válvula pierde fuerza), `escapa` y `lento` (el tostador pierde calor, el grano tarda más), `cruce` (un montacargas en el camino del robot), `tonos` (temperatura por color), `pide` (tamaño de cada funda), `orden` (partes por modelo) y `da` (lo que llega, por turnos).
- En la fábrica propia nada de eso pasa: los brazos esperan solos y los programas guardados siguen sirviendo.

**Bloques que se abren con la fábrica 5:** «poner x en la hoja, lugar n» (en Arduino, `hoja[n - 1]`) y «poner x en» una cuenta (+, −, ×, ÷).

**Bloques que se abren con la fábrica 4:** «mi bloque» (una función con x, y), «y / o» en cualquier condición, y la **señal**: un número que ven todas las
máquinas y sirve para que una le pida a otra. Un bloque que se llama a sí mismo detiene la máquina y lo explica.

**El kit** (fábrica 3, zona 4): botón (4), perilla (A3), luz (A1) y LED verde (10). En la última zona se suman botón 2 (5), obstáculos (7), inclinación (6),
sonido (A5), DHT11 (2), humedad de suelo (A0), agua (A2), LED amarillo (9), LED rojo (8) y buzzer (12). Solo se ven los controles que el programa usa. Sin placa se usan los controles de la pantalla.
«Conectar mi placa» funciona en computadora con Chrome o Edge. Se probó con un puerto simulado; **falta probarlo con un Arduino real**. En la
competencia el kit vale siempre lo mismo (botones sueltos, perilla 512, luz 600, 22 °C…; está en `KIT`, en `datos.js`), para que todos compitan igual.

**Competencia (en «Fábricas»):** cada alumno copia su código y el profesor pega todos, uno por línea. El juego corre un turno de cada fábrica y ordena
por dinero. La columna «Invertido» deja ver si alguien puso más máquinas de las que pudo pagar: el código no puede comprobarlo.

**Rosas, vidrio y carros:** los ramos (`RAMOS`) y las formas (`FORMAS`) se reconocen por el dibujo, no por el programa; una forma inventada también se vende. En los carros, la pista solo vale si el carro pasó de 60 km/h y paró entre 20 y 60 cm del muro. Un tabaco lleva 6 ramos, o sea 72 rosas: con una sola medidora no se llena en un turno, y el informe lo dice.

**Para agregar una fábrica:** un archivo como `rosas.js` y su línea en `nuevas.js`; `FABRICAS`, sus precios y sus palabras en `datos.js`; productos en `modelos.js`; decoración en `ESTILOS` de `mundo.js` y `RINCON` de `paisaje.js`; colores de la pantalla en `estilo.css` (`body[data-fab]`).

## Moverse por el juego

Es el mismo orden de Code Island: **Inicio → Mapa → Fábrica (sus ejercicios) → Ejercicio**. Mi fábrica se abre desde Inicio o desde el mapa.

- Arriba a la izquierda hay **un solo botón «←»**, que dice a dónde regresa: «← Juegos», «← Inicio», «← Mapa», «← Ejercicios».
- Junto al botón dice dónde está: «Fábrica de café · Zona 2, Ejercicio 3 de 5».
- En Inicio, el mapa y la lista: Esc regresa, las flechas cambian de parada o de ejercicio y Enter entra.
- Cada lugar tiene su dirección (`#mapa`, `#fabrica-2`, `#ejercicio-3a`, `#mi-fabrica`): sirven «atrás» del navegador, recargar y pasar el enlace de un ejercicio. Si ese ejercicio sigue cerrado, se muestra su fábrica.

## Cómo se ve: feria industrial antigua

Rótulos de letra gruesa (Alfa Slab One), latón, focos y toldos a rayas; cada fábrica conserva su color. Los bloques, el lugar de los botones y la forma de regresar son los de todos los juegos.

- El mapa es una foto de una maqueta 3D: se ve con volumen y no pesa al jugar. La maqueta está en `arte/escena.js`; si se cambia, `node arte/mapa.mjs` la vuelve a fotografiar en `src/arteMapa.js`.
- En el salón, la baranda y los adornos de pared se esconden si la computadora va lenta.

## El taller

Al elegir una máquina que se programa, «Probar en el taller» la muestra sola, con su placa Arduino, su protoboard y su controlador de motores. No cuenta tiempo ni dinero.

- **Pines:** cada sensor y cada motor tiene su pin, con una luz y la historia de los últimos segundos.
- **A mano:** un botón por cada orden, para ver qué hace antes de programarla.
- **Con mi programa:** corre el mismo programa del ejercicio o de la fábrica. «Un bloque» avanza de a uno.
- **Código:** empieza con los pines y el `setup()` de esa placa. Si el programa usa el kit no se muestran, para no confundir los pines de las dos placas.

Los pines son del juego: la placa real que se conecta es la del kit.

## El nivel avanzado (enlatados)

Las cinco máquinas de la fábrica de enlatados (almacén, llenado, tapado, revisión y brazo por coordenadas) se pueden programar **motor por motor**: se prende
un pin, se espera al sensor y se apaga. En el código salen `digitalWrite` y `digitalRead` con el nombre de cada pin.

- **Dónde está:** en los últimos ejercicios de cada zona de enlatados. Es opcional: no hace falta para pasar de zona ni para el diploma.
- **Averías nuevas:** un motor que sigue empujando contra el tope, los dos sentidos prendidos a la vez, una pinza que se mueve abajo o un pistón que choca con la lata.
- **En la fábrica propia:** al ganar el ejercicio medio, la máquina muestra «Normal / Avanzado». Guarda los dos programas por separado.
- **Por qué conviene:** varios motores pueden moverse a la vez. Con las soluciones del profesor, la misma línea gana cerca de un 33 % más.
- **Lo que se ajusta:** `PRO` en `datos.js` (tiempos de los motores y cuánto aguanta contra el tope). Pines y sensores, en `MODULOS[…].pro`.

`medir(pin)`, en el código, es `analogRead(pin)` convertido a gramos, columnas o %.

## Cómo funciona

- **Código maestro:** 20 turnos por segundo, sin electrónica y sin azar. Cada máquina corre el programa de su tipo como un generador: un `esperar` no
  detiene a las otras. Dos hornos usan el mismo programa. El mismo programa da siempre el mismo dinero.
- **Turno:** 120 segundos (×1, ×2 o ×4). El dinero del turno se suma al del alumno y el mejor queda como récord. Cada saco cuesta $2 (café y jugos, $3; helados, de $3 a $6 según la fruta; juguetes, $6; enlatados, $5 o $2).
- **Se pierde dinero** si la tolva derrama, si el cacao sale crudo o quemado, si la pasta sale gruesa, si las barras no se enfrían o si la caja va incompleta.
- **Avería:** un paso imposible (entregar con el fuego prendido, girar sin cacao) detiene la máquina y explica por qué.
- **Zonas:** tienen 5 ejercicios como máximo, del más fácil al más difícil, y ninguno repite al anterior: `prueba-logica.mjs` revisa que el mismo programa no se arme dos veces en una zona. El primero explica la idea y ya hay que cambiar algo; el último es un reto. Se pasan con todos menos los opcionales (★ y avanzados). Pasarlas abre módulos en la tienda; el programa ganado pasa a la fábrica si ahí no hay uno.
- **Velocidad:** todo lo repetido se dibuja con mallas instanciadas. Si va lento, la imagen baja sola de calidad (sombras, resolución y adornos pequeños).
  **Para medir una PC:** abre `index.html#velocidad`; llena el galpón con 176 módulos y a los 20 segundos dice los cuadros por segundo.

El avance se guarda solo en el navegador (`fabricaChocolate.v1`), sin nombres de alumnos. Necesita WebGL 2.
