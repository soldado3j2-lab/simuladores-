# Plan: «Ñawpa: Ecuadorian Legends» (9.º EGB) · tercera versión, 28 de diciembre de 2026

Juego de plataformas entre **Code Island** (8.º) y **Kipu y Sisa por el Ecuador** (10.º). Cada mundo es **una leyenda ecuatoriana**, y sus niveles cuentan esa historia. Reemplaza a Cocina Bot.

**La idea en una frase:** tú juegas siempre con el teclado, y programas a tus enemigos.

**El nombre (propuesto).** El *ñawpa rimay* es el nombre kichwa de los relatos antiguos: mitos y leyendas que cuentan los mayores. *Ñawpa* se refiere al tiempo antiguo. Se lee «ñaupa». Otras opciones: «Ñawpa Rimay» o «Ñawpa Legends». Conviene que un kichwahablante lo revise. En archivos y enlaces se escribe `nawpa`.

## 1. Lo que ya decidió el profesor

- Plataformas de lado, tipo Mario Bros., con la calidad de Code Island **como mínimo**.
- Todo es del Ecuador: personajes, enemigos, fondos y objetos.
- **Se juega con el teclado de principio a fin.** Lo automático son los enemigos, los personajes del escenario y los jefes, y eso es lo que se programa.
- Al vencer a un jefe, el alumno puede **programarlo para hacerlo más difícil**.
- El nombre mezcla inglés o español con kichwa u otro idioma del Ecuador.
- Cada leyenda tiene unos 5 o 6 niveles individuales y 2 o 3 cooperativos extras.
- Los personajes cambian según la leyenda.
- El fondo son **3 dibujos que se mueven a distinta velocidad**, y lo más cercano al jugador es **el piso donde pisa el personaje**.
- **No es el tema de Robo Misiones** ni tiene que ver con libros o cuadernos. Debe ser **al menos 3 veces mejor**.
- Lo más importante son **las mecánicas**. También hay enemigos **que no se pueden pisar**.
- Los niveles aprovechan **toda la pantalla**, con muchas mecánicas (cosas que suben, bajan, giran).
- La primera leyenda es **Cantuña**, y al final se pelea contra el diablo.

Todo lo demás es propuesta.

## 2. Cómo se juega y qué se programa

Cada nivel tiene tres momentos:

1. **Juega.** Los enemigos vienen con un programa muy simple, a la vista. El personaje ya sabe moverse: eso se aprendió en 8.º.
2. **Programa.** Hay un punto que no se pasa con los enemigos como vienen. Hay que cambiarles el programa.
3. **Vuelve a jugar**, contra lo que él mismo programó.

**Por qué hace falta programar:** en este juego los enemigos también son **herramientas**. Sirven de escalón, cargan cosas, pisan botones y empujan. Un diablillo que camina mal se cae; uno bien programado te lleva al otro lado, aunque si lo tocas de frente te hace daño.

### La revancha: tu propio jefe

Al vencer a un jefe se ganan dos cosas: **un poder** para el personaje y **el programa del jefe**, abierto para cambiarlo.

- **Arma su comportamiento** con bloques: volar a (x, y), lanzar, embestir, llamar ayudantes, esperar, y sensores de distancia y de vida.
- **Cada ataque avisa antes.** El aviso viene dentro del bloque y no se puede quitar. Así siempre es justo.
- **El jefe tiene energía.** Cada ataque gasta y se recupera con el tiempo. No se puede atacar sin parar: hay que pensar una estrategia.
- **Para compartirlo, primero tienes que vencerlo tú.** Es la regla de Super Mario Maker, y evita los jefes imposibles.
- **Otros grupos lo enfrentan** con un código, como en «Crear y retar» de Code Island. Se guarda cuántos cayeron y quién lo venció.

El motor ya tiene la base: en el Taller de NPC de Code Island los enemigos corren un programa de bloques mientras el alumno juega con el teclado.

### Las seis leyendas

| N.º | Leyenda | Lugar | Concepto principal | Qué se programa |
|---|---|---|---|---|
| 1 | **Cantuña** | Quito, San Francisco | **Patrullas y coordenadas (x, y)** | Burro de carga, grúa y diablillos |
| 2 | **El Padre Almeida** | Quito, San Diego | **Mensajes** | Guardianes que se avisan entre ellos, puertas y faroles |
| 3 | **El gallo de la Catedral** | Quito, los tejados | **Repetir dentro de repetir** | Bandadas y ataques con ritmo |
| 4 | **El Riviel** | Ríos de Esmeraldas | **Variables y operaciones** | Vida, energía y velocidad de los enemigos |
| 5 | **La Dama Tapada** | Guayaquil, Las Peñas | **Comparar, y/o/no, azar** | Enemigos que miran, persiguen y engañan |
| 6 | **Etsa e Iwia** | Amazonía, pueblo shuar | **Estados y bloques propios** | Un jefe completo, desde cero |

**Hacia 10.º:** quien programa enemigos que deciden solos llega preparado para Kipu y Sisa, donde los robots trabajan sin teclado.

**Cuidados con las historias**
- En el Padre Almeida y el gallo se quita el alcohol: uno se escapa a tocar la guitarra y el otro es un fanfarrón que se burla del gallo. No se trepa la imagen de Cristo; se sale por la ventana.
- Etsa e Iwia es mitología shuar viva. Los juegos Never Alone (pueblo iñupiat) y Mulaka (pueblo tarahumara) se hicieron con gente de esas comunidades; aquí conviene igual.
- Para después: Bella Aurora y la casa 1028, y la olla del Panecillo.

## 3. Leyenda 1: Cantuña

**La historia.** Cantuña debe terminar el atrio de San Francisco y no le alcanza el tiempo. Pacta con el diablo: su alma, a cambio de terminar antes del amanecer. Los diablillos construyen toda la noche. Cantuña esconde **una piedra**, la obra queda incompleta y se salva. Hay varias versiones; esta es la más contada.

**Por qué sirve para programar:** los diablillos **obedecen al pie de la letra**. Hacen lo que dice el programa, no lo que uno quiso decir.

### Niveles individuales (hechos en borrador)

Todos se juegan con teclado: flechas, espacio para saltar y **X para el martillo**. Cada nivel tiene un punto que no se pasa sin programar.

| Nivel | Qué pasa | Mecánicas | Qué programa |
|---|---|---|---|
| 1. **El encargo** | Día en la plaza | Toro que embiste (se lo hace chocar contra el muro), barriles, polea | El burro: va y viene sobre el lodo, y te lleva encima |
| 2. **La cantera** | Faldas del Pichincha | Martillo que rompe y empuja, piedras que ruedan, murciélagos, **carreta sobre rieles** | La grúa: a qué x, y lleva la piedra |
| 3. **El pacto** | Cae la noche | Plataformas que **se turnan con las antorchas**, cornudos que no se pisan | El peón: pisa dos botones, y tú pasas dos rejas |
| 4. **Mil diablillos** | **La iglesia se construye mientras subes** (nivel vertical, 5 pantallas) | Piedras que llegan volando y son tu camino, piso que crece por hiladas con piedras que caen, humo que sube entre las torres. Al final la cámara se aleja y se ve la iglesia entera, sin una piedra | El albañil: **repetir** «poner piedra aquí» y «moverme x + 2, y + 2» |
| 5. **Antes del gallo** | Amanece, por los tejados | **El humo te persigue**, tejas que caen, cuerdas | Las gárgolas: cuánto soplan y cuánto descansan |
| 6. **Jefe: La última piedra** | El cerro | Las tres partes del jefe | Tu diablillo, y después el diablo |

### Los enemigos y cómo se vencen

| Enemigo | ¿Se puede pisar? | Cómo se vence |
|---|---|---|
| Diablillo | Sí, y rebotas | Pisarlo o un martillazo |
| Cornudo (casco con púas) | **No** | Dos martillazos |
| Toro | **No** | Que choque contra un muro |
| Barriles y piedras que ruedan | **No** | Saltarlos o romperlos con el martillo |
| Murciélago | **No** | Esquivarlo o un martillazo |
| Humo del diablo | **No** | Correr |
| El diablo | **No** | Devolverle el fuego, y golpearlo cuando queda clavado |

### El jefe: «El Diablo del Pacto»

El nivel se llama **«La última piedra»** y tiene tres partes. Si te vencen, sigues en la parte donde ibas.

1. **El cerro.** El diablo vuela y lanza fuego. Hay que devolvérselo con el martillo, tres veces.
2. **La furia.** Embiste y cae con un pisotón. Se esquiva, y cuando queda clavado se lo golpea, tres veces.
3. **La última piedra.** Un contador muestra cuántas piedras faltan. Mientras tú esquivas, **el diablillo que programaste** debe coger la última y esconderla en el nicho. Si llega a completarse la obra, pierdes. Canta el gallo, falta una piedra y el diablo se va.

Se gana **con astucia**, igual que en la leyenda.

**La revancha.** Se abre su programa y el alumno lo cambia con bloques: ir a x, y; lanzar fuego; embestir; pisotón; llamar diablillos; y sensores de distancia, vida y energía. Cada ataque avisa antes y gasta energía, así nunca es imposible. Después lo tiene que vencer.

### Cooperativos (extras)

| Nivel | Por qué hacen falta dos |
|---|---|
| C1. **La polea de dos** | Uno baja para que el otro suba, y luego se turnan |
| C2. **La cuerda** | Van atados: uno se sostiene y el otro se balancea |
| C3. **Las campanas** | Las dos tienen que sonar a la vez, desde los dos extremos de la pantalla |

Los dos juegan con teclado. En la revancha, además, uno puede programar al jefe y el otro enfrentarlo.

### Personajes

- **Cantuña:** joven indígena, constructor, con poncho corto y cincel.
- **Compañera del cooperativo:** aprendiz de la obra, inventada para el juego. Nombre por decidir.
- **Enemigos:** diablillos cargadores, diablillos con alas, murciélagos del campanario y gárgolas que escupen agua.
- **Se programan:** el burro, la grúa, las gárgolas y un diablillo pequeño y torpe.
- **Jefe:** el Diablo del Pacto, elegante, con capa y contrato en la mano. Gracioso, no de terror.

## 4. Mecánicas: qué hacen los mejores juegos y qué tomamos

### Lo que enseñan esos juegos

- **Una idea por nivel.** Nintendo la presenta sin peligro, la desarrolla, le da un giro y la cierra. Celeste además la mezcla después con las anteriores.
- **El escenario sorprende.** En Super Mario Bros. Wonder una flor cambia las reglas a mitad del nivel: estampidas, plantas que cantan, uno mismo convertido en Goomba.
- **Muchas ideas, usadas poco tiempo.** Una crítica resume It Takes Two así: treinta mecánicas, y suelta cada una antes de que aburra.
- **Los controles perdonan.** Maddy Thorson, de Celeste, explica varias trampas a favor del jugador: poder saltar un instante después de salir del borde, y recordar el salto si se apretó un poco antes de caer.
- **Los jefes avisan.** En Cuphead casi todos los ataques se anuncian, y los más difíciles, con más tiempo. Cada jefe cambia de forma en fases.
- **Cambiar solo números motiva menos.** Un estudio sobre modificar juegos en clase encontró más interés cuando los alumnos ponían ideas propias. Por eso el jefe se programa con bloques y no con botones de «más rápido» o «más vida».

### Habilidades de Cantuña (`52-habilidades.js`)

El profesor sintió el juego «muy básico» (2026-12-28). La causa: solo se caminaba, saltaba y golpeaba; cada mecánica salía una vez y sola; y programar iba aparte de jugar. Desde entonces:

- **Impulso (C):** atraviesa el peligro; uno por salto, se recarga al pisar o al rebotar.
- **Golpe hacia abajo (↓ + X en el aire):** rebota sobre todo, también sobre lo que no se puede pisar.
- **Racha:** cada 4 golpes seguidos devuelven un corazón.
- **Silbo (V):** arranca «cuando el jugador silba» del ayudante; con «ir a donde está el jugador» el alumno programa su propia habilidad y la usa mientras juega.
- **Retos nuevos:** cortina de fuego, emboscada por oleadas, muro de fuego del diablo y 3 medallas por nivel (soles, sin heridas, rápido).

Regla: ningún movimiento puede saltarse lo que se programa. `tests/probar_nawpa.py` lo revisa usando también el impulso y el golpe hacia abajo.

### El gallo de la Catedral, ya armado (`55-gallo-cosas.js` a `58-gallo-dibujo.js`)

Segundo mundo (2026-12-28). Se elige en el mapa. Se juega con don Ramón: tiene el impulso y el golpe hacia abajo, y además **su capa planea** (espacio otra vez en el aire). Se aprende a **repetir dentro de repetir**.

| Nivel | Lo divertido | Qué se programa |
|---|---|---|
| 1. El fanfarrón | Planear, viento que sube, vaca loca, gallo de pelea | La rueda moscovita: girar, esperar, por siempre |
| 2. Noche de castillos | Cohetes que te disparan, buscapiés, castillo que gira, emboscada | El ángulo del último cohete |
| 3. La banda del pueblo | Tarimas y bombos que se mueven con el pasacalle | El ritmo secreto: 2 veces 3 toques |
| 4. La torre del viento | Engranajes, campanas, ráfagas | La bandada llena la vidriera: 3 filas de 4 |
| 5. El gallo despierta | Jefe en 2 partes: picotazo, plumas, canto y aletazo | La campana: 3 toques y descansar |
| La revancha | Pelear contra tu propio gallo | El ritmo de sus ataques |

Falta: los dibujos propios (don Ramón, el gallo, los animales y la fiesta están hechos con código, provisionales) y los niveles cooperativos.

### Las que elegimos

La búsqueda confirmó los ejemplos marcados con •. Los demás salen de lo que se conoce del género, porque desde aquí no se pudieron abrir las guías nivel por nivel.
**Estado:** ✅ ya está en el motor · 🔧 se adapta · 🆕 nueva

| Mecánica | Quién la hace bien | Cómo la mejoramos aquí | Estado | Dónde |
|---|---|---|---|---|
| **Usar enemigos** | | | | |
| Agarrar a un enemigo para lanzarlo o saltar más | Klonoa • | El enemigo lo programó el alumno | 🆕 | Cantuña 4 |
| Rebotar golpeando hacia abajo | Hollow Knight •, Shovel Knight | También rebota en campanas y faroles | 🆕 | Cantuña 4 y 5 |
| Devolver un disparo o impulsarse con él | Ori • | Sirve contra el jefe | 🆕 | Cantuña, jefe |
| Montarse en un personaje | Yoshi, Donkey Kong | El burro va donde dice su programa | 🔧 | Cantuña 1 |
| **Suben y bajan** | | | | |
| Polea de dos lados | New Super Mario Bros. | El peso de las piedras cuenta | 🆕 | Cantuña 1, C1 |
| Plataformas que van y vienen, ascensor | Todos | Las mueve un personaje programado | ✅ | Todas |
| Agua que sube y te persigue | Ori • | La marea del río | 🆕 | Riviel |
| Ola gigante: buscar refugio a tiempo | Donkey Kong Country Returns • | La creciente del río | 🆕 | Riviel |
| **Se mueven y giran** | | | | |
| Cuerdas para balancearse | Donkey Kong | Cuerdas de obra y de campana | 🔧 | Cantuña 5, C2 |
| Rueda con plataformas | Donkey Kong | Castillo de fuegos artificiales | 🆕 | Gallo |
| Viento que empuja | Celeste • | Viento entre las torres | 🔧 | Gallo |
| **Aparecen, caen, se rompen** | | | | |
| Piso que se cae | Todos | Tejas de barro | ✅ | Cantuña 2 y 5 |
| Bloques que aparecen con ritmo | Mega Man | Los prenden las antorchas | 🔧 | Cantuña 3 |
| Escenario que se construye mientras subes | Pocos | **Es nuestra mecánica especial** | 🆕 | Cantuña 4 |
| **Llevan al jugador** | | | | |
| Carreta que salta rieles | Donkey Kong • | Carreta de cantera | 🆕 | Cantuña 2 |
| Barril cañón | Donkey Kong • | Cohete de fiesta de pueblo | 🆕 | Gallo |
| Canoa | Rayman | Con carga que pesa | 🆕 | Riviel |
| **Cambian el juego** | | | | |
| Algo te persigue | Ori •, Donkey Kong • | El amanecer | 🔧 | Cantuña 5 |
| Nivel al ritmo de la música | Rayman Legends •, Donkey Kong • | Pasacalle, bomba o marimba, compuestos para el juego | 🆕 | Gallo, Riviel |
| Solo se ven siluetas | Donkey Kong • | Con el sol de Etsa detrás | 🆕 | Etsa e Iwia |
| Esconderse de una luz o de una mirada | Rayman Legends | La mirada la programa el alumno | 🆕 | Almeida, Dama Tapada |
| Las reglas cambian de golpe | Mario Wonder • | El momento mágico de cada leyenda | 🆕 | Uno por leyenda |
| Controlar a otro personaje | Mario Wonder •, Inside • | Ser un diablillo por un rato | 🆕 | Cantuña 4 |
| **Para dos** | | | | |
| Ir atados y balancearse | Unravel Two • | Cuerda de obra | 🆕 | C2 |
| Subirse uno en otro, empujar juntos | Pico Park • | | ✅ | C1 |
| Dos personajes con habilidades distintas | Never Alone • | Uno trepa y el otro carga | 🆕 | Riviel |
| **Premios** | | | | |
| Ganar el poder del jefe | Mega Man • | Y también su programa | 🆕 | Todas |
| Vencer tu creación antes de compartirla | Super Mario Maker • | | 🔧 | Revancha |

### Los controles, primero

Antes de los niveles se ajusta cómo se siente saltar: los dos perdones de Celeste, el salto más alto si se mantiene la tecla y un pequeño empujón al rozar una esquina. Hoy el motor no los tiene. Se activan solo en este juego, para no cambiar los niveles ya probados de Code Island.

### Para no ocupar solo el piso

Hoy la pantalla mide 20 × 12 casillas y muchos niveles usan las de abajo. Aquí:
- cada pantalla tiene **tres alturas** con algo que hacer (abajo, medio y arriba);
- siempre hay **por lo menos dos cosas moviéndose**, y una es la mecánica principal;
- hay un camino fácil y otro más alto, con premios;
- la cámara también sube y baja: los niveles miden 2 pantallas de alto y el vertical, 3.

## 5. El fondo: 3 dibujos y el piso

| Capa | En Cantuña | Velocidad |
|---|---|---|
| 1. **Cielo** | Cielo y nubes | 5 % |
| 2. **Lejos** | El Pichincha y los cerros | 20 % |
| 3. **Medio** | Quito colonial: tejados y cúpulas | 45 % |
| **El piso** | Donde pisa el personaje: piedra, andamios, tejados | 100 % |

- No hay nada delante del piso. La cuarta capa (muros y faroles) se quitó porque se veía mal.
- Las capas 2 y 3 llevan fondo transparente, y las tres se repiten hacia los lados sin que se note la unión.
- Por código se cambia la luz (día, cantera, noche, amanecer, cerro) y se agregan luna, estrellas, brillo de antorchas y chispas.

## 6. Personajes y arte

Cada personaje lleva las 18 poses de Code Island: quieto, caminar 1 y 2, saltar, doble salto, caer, agachado, trepar, cuerda, empujar, cargar, lanzar, linterna, escudo, planear, embestida, mareado y victoria. Para que se vean mejor se agregan **2 pasos más al caminar**. Total: 20.

| Arte de Cantuña | Dibujos |
|---|---|
| Fondos: plaza (lista), cantera, tejados y cerro (3 capas cada uno) | 12 |
| Cantuña y su compañera (20 poses cada uno) | 40 |
| Burro, diablillo cargador, diablillo con alas, murciélago y gárgola (4 poses cada uno) | 20 |
| El Diablo del Pacto | 10 |
| Pisos y rellenos (piedra, madera, tejas) | 15 |
| Objetos: polea, grúa, campana, carreta, rieles, antorcha, piedra, contrato… | 20 |
| **Total aproximado** | **unos 115** |

Las demás leyendas necesitan una cantidad parecida, por eso se hacen **de una en una**. El primer encargo es pequeño: `graficos/prompt-leyendas-1.md`.

## 7. Cómo se construye

- Usa el **mismo motor y los mismos bloques** de Code Island, y las mismas cuentas y panel. Así los alumnos no se pierden y todo se corrige una sola vez.
- Sale como **su propio archivo HTML**, para que Code Island no pese más. En la portada tendrá su tarjeta y el enlace `/nawpa`.
- Cada nivel se prueba solo: con los enemigos bien programados se gana, y como vienen de fábrica, no.

| Fase | Qué se entrega |
|---|---|
| 1 ✅ | Nivel de prueba: controles, fondo y burro programable |
| 2 ✅ | **La leyenda completa en borrador:** 6 niveles, el diablo y su revancha, con dibujos provisionales |
| 3 | El arte definitivo y los ajustes que pida el profesor |
| 4 | Los 3 cooperativos, compartir jefes con código y el Aprende |
| 5 | Se prueba con un curso y se corrige |
| 6 en adelante | Las otras cinco leyendas, una por fase |

### Estado (28 de diciembre de 2026)

`dist/nawpa.html` se juega entero. No está publicado, no lleva cuentas y guarda aparte (`nawpa_borrador_v1`).

- **Código:** `src/js/nawpa/`: `50-nucleo` (controles, martillo, vidas, bloques propios), `51-cosas` (mecánicas y enemigos), `52-diablo`, `53-iglesia` (nivel 4), `53-niveles`, `54-dibujo`, `60-pantallas`, `61-luces` (PixiJS). Estilos en `src/css/nawpa.css`. Letras libres (licencia OFL) en `src/assets/nawpa/fuentes/`.
- **Prueba:** `tests/probar_nawpa.py`. Un jugador automático busca cómo pasar cada tramo con el teclado: con el programa correcto pasa, y con el de fábrica no. También pelea contra el diablo, contra varias revanchas, y revisa la pantalla.
- **Provisional:** casi todos los dibujos se hacen con código. Cantuña tiene una sola pose. El mismo Quito sirve de fondo en los 6 niveles, con otra luz.
- **Motor gráfico (aprobado por el profesor, «vamos a probar»):** PixiJS 8.24.0, licencia MIT, en `src/vendor/`. Dibuja fondos, piso, fachada, luces, neblina y polvo. Los personajes se siguen pintando con `54-dibujo.js` y se suben como textura. Sin tarjeta gráfica, o si va lento, vuelve solo al dibujo anterior. Para comparar: `nawpa.html?gl=0` y `?gl=1`.
- **Falta probar** en computadoras reales del laboratorio, y armar el instalador de Windows y la app de Android.
- **Arte que falta:** `graficos/prompt-leyendas-2.md`.
- **Cuidado al hacer mapas:** no usar signos que ya significan algo en el motor (`%` es viento, y el personaje flotaba).

### Historia 1: la batalla de Pichincha (28 de diciembre de 2026)

Grupo aparte de las leyendas (`ley:2`), porque **esto sí pasó**. Se juega con Abdón Calderón. Enseña **mensajes** (enviar y «al recibir»). Archivos `59-1` a `59-4-pichincha-*.js`.

| Nivel | Se juega | Se programa |
|---|---|---|
| pb1 La subida de noche | Salto de pared en pared, lluvia, rocas | El corneta envía «subir» a la canasta |
| pb2 Centinelas en la niebla | Sigilo: paja alta, golpe por la espalda | Nicolasa distrae; el zapador espera el mensaje correcto y abre con pausa |
| pb3 Amanece en la ladera | Devolver balas, granadas con marca, barril | Dos filas que se turnan para disparar y recargar |
| pb4 ¡Llega el Albión! | Correr de techo en techo | El vigía avisa a la mula solo si los cañones callaron |
| pb4a La quebrada | Repasa cuerda, paredes, tejas, murciélagos | Relevo: la canasta 1 avisa a la 2 |
| pb4b Un grito para dos | Repasa paja, barril, techos, tablas que se turnan | Un mensaje lo reciben la mula y el zapador |
| pb4c Ladera abajo | Repasa carreta, toro, retén, fuego | Cadena: Nicolasa → canasta → zapador |
| pb5 El último cañón | Jefe en 2 partes | Cadena de tres filas |
| pbr El simulacro | Vencer su propio cañón | El ataque del cañón |

- **Verificado en fuentes:** la subida la noche del 23 al 24 de mayo de 1822, casi 3.000 patriotas, la capitulación del 25 de mayo, las cuatro heridas de Calderón y su muerte en Quito el 7 de junio (no en el campo, abrazado a la bandera: eso es mito), y las mujeres que pelearon vestidas de soldado.
- **Por confirmar:** que el Albión llegó con la munición, y que Nicolasa Jurado se llamara así (hay fuentes que dicen Rosa Robalino).
- **Inventado para el juego:** mecánicas, diálogos, la distracción de Nicolasa y los uniformes simplificados.
- **Sin sangre:** el vencido suelta el fusil y se va corriendo.
- **Fuentes:** [Wikipedia](https://en.wikipedia.org/wiki/Battle_of_Pichincha), [Primicias, la batalla](https://primicias.ec/noticias/sociedad/batalla-pichincha-24mayo-panecillo-templo-patria), [Primicias, Calderón](https://primicias.ec/noticias/firmas/abdon-calderon-heroe-mito-realidad), [El Universo, Calderón](https://www.eluniverso.com/noticias/politica/las-dos-muertes-de-abdon-calderon-nota), [El Diario, mujeres](https://www.eldiario.ec/ecuador/mujeres-independencia-batalla-pichincha-ecuador-22052025/)
- **Ojo con la prueba:** no correr más de dos partes a la vez; el jugador automático tiene límite de tiempo y con la máquina cargada da fallos falsos.

### Identidad visual (en todos los niveles)

El profesor aprobó la muestra el 2 de enero de 2027. Archivos: `62-materiales.js`, `63-ambiente.js`, `64-mapa.js`.

| Leyenda | Material | Hora | Piezas del mapa |
|---|---|---|---|
| Cantuña | piedra tallada y madera de obra | día (la noche llega con la leyenda) | piedras |
| El gallo | cal, hierro forjado, papel picado y focos | atardecer con fiesta | tejas |
| Pichincha | tierra, paja y lona | madrugada con neblina | banderines de lona |

- Cada `luz` de nivel (noche, tormenta, humo, mediodía…) tiene su fondo: `NW_HORA` y `NW_CIELO2` en `63-ambiente.js`. Solo se guarda en memoria el del nivel abierto.
- La cantera lleva la piedra ocre, y «Antes del gallo», tejados con ventanas encendidas.
- Las texturas se pintan una vez con código y se guardan. La luz viene de arriba a la derecha, como en los fondos del profesor.
- El escenario mide de 800 a 1040 de ancho según la ventana (`W` cambia; en `build.py` pasa de `const` a `let`). Una arena más angosta queda al centro.
- Con tarjeta gráfica se dibuja al tamaño real de la pantalla; sin ella, o si va lento, a tamaño normal (`nwNitidez`).
- Los fondos del Gallo (atardecer) y de Pichincha (pajonal) son provisionales: parten de los de Cantuña o se pintan con código, hasta tener los del profesor.

## 8. Qué hace falta del profesor

1. Jugar el borrador y decir qué nivel aburre, cuál es muy difícil y cómo se siente el salto.
2. Los dibujos de `graficos/prompt-leyendas-2.md`.
3. Confirmar el nombre.
4. Saber qué computadora tiene el laboratorio, o abrir ahí el borrador, para ver si va fluido.
5. El nombre de la compañera de Cantuña (para los cooperativos).

## Fuentes

- Cantuña: [Cultura Genial](https://www.culturagenial.com/es/leyenda-de-cantuna/), [El Comercio](https://www.elcomercio.com/actualidad/quito/leyenda-de-cantuna-se-cuenta/), [revista Pucara](https://publicaciones.ucuenca.edu.ec/ojs/index.php/pucara/article/view/4012/4055)
- Otras leyendas: [Primicias, el gallo de la Catedral](https://www.primicias.ec/nota_comercial/hablemos-de/asi-se-vive/cultura/el-gallo-de-la-catedral), [Elyex, el Padre Almeida](https://elyex.com/leyenda-del-padre-almeida-resumen-corto/), [Primicias, la Dama Tapada](https://primicias.ec/noticias/entretenimiento/leyendas-terror-miedo-ecuador-dama-tapada), [Wikipedia, el Riviel](https://wikipedia.com/wiki/Riviel), [USC, Etsa e Iwia](https://folklore.usc.edu/etsa/)
- Nombre: [UASB, los ñawpa rimay de Cotacachi](https://repositorio.uasb.edu.ec/handle/10644/6637), [colección Aya Uma](https://www.secretariapueblosynacionalidades.gob.ec/wp-content/uploads/2023/12/EDITABLE-AYA-UMA-REVISION-FINAL.pdf)
- Diseño de niveles: [Nintendo Life, los cuatro pasos](https://www.nintendolife.com/news/2015/03/video_nintendos_four_step_stage_design_is_why_you_love_super_mario_games_so_much), [diseño de niveles 2D](https://medium.com/swlh/how-to-design-breathtaking-2d-platformer-levels-e8a261cdac93)
- Fondos por capas: [Godot, 2D Parallax](https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html)
- Mecánicas: [efectos de Mario Wonder](https://www.digitaltrends.com/gaming/super-mario-bros-wonder-top-10-wonder-effects/), [Donkey Kong Country Returns](https://videochums.com/top10/donkey-kong-country-returns-levels), [Tropical Freeze](https://www.pockettactics.com/donkey-kong-country-tropical-freeze-review), [Celeste](https://thecolorandshapeofplay.substack.com/p/how-celeste-builds-complexity-into), [controles de Celeste](https://threadreaderapp.com/thread/1238338574220546049.html), [Klonoa](https://birthbydrip.neocities.org/reviews/klonoa_dtp/), [Ori](https://oriandtheblindforest.fandom.com/wiki/Bash_(Blind_Forest)), [Hollow Knight](https://allgameguides.com/games/hollow-knight/guides/tips/), [música en Rayman Legends](https://tvtropes.org/pmwiki/pmwiki.php/YMMV/RaymanLegends), [Inside](https://en.wikipedia.org/wiki/Inside_(video_game)), [Mega Man](https://en.wikipedia.org/wiki/Mega_Man_(1987_video_game))
- Jefes: [Cuphead, un caso de estudio](https://exagworkshop.institutedigitalgames.com/archive/wood2019battles.pdf), [diseño de jefes en Cuphead](https://epiloguegaming.com/cupheads-boss-design/), [Super Mario Maker 2, vencer antes de publicar](https://gamefaqs.gamespot.com/switch/258608-super-mario-maker-2/answers/514996-why-cant-you-use-checkpoints-in-quotclear-checkquot)
- Para dos: [plataformas cooperativos](https://www.twoaveragegamers.com/co-op-games-couples-mixed-platformer-skill/), [Never Alone](https://www.thesixthaxis.com/2014/11/18/never-alone-kisima-ingitchuna-review/), [Mulaka y la comunidad tarahumara](https://variety.com/2018/gaming/features/mulaka-mexico-lienzo-developer-1202749723/)
- Aprender modificando juegos: [Game Modding for Learning](https://files.eric.ed.gov/fulltext/EJ1361225.pdf), [Learning through Game Modding](https://ics.uci.edu/~wscacchi/GameLab/Recommended%20Readings/Learning-Game-Modding-2006.pdf)
