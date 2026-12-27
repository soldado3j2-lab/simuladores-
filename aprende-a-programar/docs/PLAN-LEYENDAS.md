# Plan: juego de leyendas del Ecuador (9.º EGB) · propuesta, 27 de diciembre de 2026

Juego de plataformas entre **Code Island** (8.º) y **Kipu y Sisa por el Ecuador** (10.º). Cada mundo es **una leyenda ecuatoriana**, y sus niveles cuentan esa historia. Reemplaza a Cocina Bot. Nombre por decidir; en este plan se llama «Leyendas».

## 1. Lo que ya decidió el profesor

- Plataformas de lado, tipo Mario Bros., con la calidad de Code Island **como mínimo**.
- Todo es del Ecuador: personajes, enemigos, fondos y objetos.
- Empieza con teclado y termina con el programa como parte central.
- Cada leyenda tiene unos 5 o 6 niveles individuales y 2 o 3 cooperativos extras.
- Los personajes cambian según la leyenda.
- El fondo son **4 dibujos que se mueven a distinta velocidad**.
- Los niveles aprovechan **toda la pantalla**, con muchas mecánicas (cosas que suben, bajan, giran).
- La primera leyenda es **Cantuña**, y al final se pelea contra el diablo.

Todo lo demás es propuesta.

## 2. Las leyendas y cómo se suelta el teclado

| N.º | Leyenda | Lugar | Concepto principal | Qué trabaja solo |
|---|---|---|---|---|
| 1 | **Cantuña** | Quito, San Francisco | Repaso y **coordenadas (x, y)** | Un diablillo ayudante |
| 2 | **El Padre Almeida** | Quito, San Diego | **Objetos con su programa y mensajes** | Puertas, escaleras y faroles |
| 3 | **El gallo de la Catedral** | Quito, los tejados | **Repetir dentro de repetir** | Plataformas y campanas |
| 4 | **El Riviel** | Ríos de Esmeraldas | **Variables y operaciones** | La canoa y la luz |
| 5 | **La Dama Tapada** | Guayaquil, Las Peñas | **Sensores y repetir hasta que** | El personaje, en la mitad de cada nivel |
| 6 | **Etsa e Iwia** | Amazonía, pueblo shuar | **Estados y bloques propios** | El personaje, todo el nivel |

- **Leyendas 1 y 2:** el alumno maneja, y programa ayudantes.
- **Leyendas 3 y 4:** maneja, pero sin su programa el escenario no se mueve.
- **Leyendas 5 y 6:** el personaje camina solo. El nivel cambia en cada intento (huecos, alturas, enemigos) y el mismo programa debe ganar siempre.

Lo que ya saben viene listo. Solo lo nuevo se programa de cero.

**Cuidados con las historias**
- En el Padre Almeida y el gallo se quita el alcohol: uno se escapa a tocar la guitarra y el otro es un fanfarrón que se burla del gallo. En el juego no se trepa la imagen de Cristo; se sale por la ventana.
- Etsa e Iwia es mitología shuar viva. Antes de dibujarla conviene consultarla con alguien del pueblo shuar.
- Otras de Quito para después: Bella Aurora y la casa 1028, y la olla del Panecillo.

## 3. Leyenda 1: Cantuña

**La historia.** Cantuña debe terminar el atrio de San Francisco y no le alcanza el tiempo. Pacta con el diablo: su alma, a cambio de terminar antes del amanecer. Los diablillos construyen toda la noche. Cantuña esconde **una piedra**, la obra queda incompleta y se salva. Hay varias versiones; esta es la más contada.

**Por qué sirve para programar:** los diablillos **obedecen al pie de la letra**. Hacen lo que dice el programa, no lo que uno quiso decir. Son los primeros ayudantes automáticos del juego.

### Niveles individuales

| Nivel | Qué pasa | Mecánica principal | Qué programa |
|---|---|---|---|
| 1. **El encargo** | Día en la plaza. Subir por los andamios con las primeras piedras | Andamios y **poleas** que suben de un lado y bajan del otro | Repaso de teclas; mira su x, y en pantalla |
| 2. **La cantera** | En las faldas del Pichincha, a buscar piedra | **Carreta sobre rieles**, rocas que ruedan, piso que se rompe | Una grúa: «ir a x, y» para soltar la piedra donde falta el puente |
| 3. **El pacto** | Cae la noche y aparece el diablo | Plataformas que **aparecen y desaparecen** con las antorchas | Su primer **diablillo**: lleva una piedra a (x, y) sin teclas |
| 4. **Mil diablillos** | La obra crece mientras uno sube. Nivel **vertical**, de 3 pantallas | **Bloques que se construyen solos**, grúas que giran, campana que se balancea | Un diablillo que arma una escalera: una x y una y por escalón |
| 5. **Antes del gallo** | Amanece. Carrera por los tejados con la luz del sol detrás | **Pantalla que avanza sola**, tejas que se caen, cuerdas para balancearse | Tramo final sin teclas: Cantuña lo cruza con su programa |
| 6. **Jefe: La última piedra** | Contra el diablo | Ver abajo | Todo junto |

### El jefe: «El Diablo del Pacto»

El nivel se llama **«La última piedra»** y ocupa toda la pantalla, en tres partes:

1. **En el cerro.** El diablo vuela y lanza bolas de fuego. Hay que llevarlo debajo de la campana y soltarla: el golpe lo marea. Tres veces.
2. **La bajada.** Cae hacia la ciudad y el jugador lo persigue saltando entre bloques que caen.
3. **En el atrio.** Los diablillos ponen piedra tras piedra, y un contador muestra cuántas faltan. El alumno programa a **su** diablillo para que esconda la última en un lugar (x, y) que cambia en cada intento. Canta el gallo, falta una piedra y el diablo se va en una nube de humo.

Se gana **con astucia, no con golpes**, igual que en la leyenda. El cerro puede ser el Panecillo, dibujado **sin la Virgen**, que se construyó siglos después.

### Cooperativos (extras)

| Nivel | Por qué hacen falta dos |
|---|---|
| C1. **La polea de dos** | Uno baja para que el otro suba, y luego se turnan |
| C2. **La cuerda** | Van atados: uno se sostiene y el otro se balancea |
| C3. **Las campanas** | Las dos tienen que sonar a la vez; se avisan con mensajes |

### Personajes

- **Cantuña:** joven indígena, constructor, con poncho corto y cincel.
- **Compañera del cooperativo:** aprendiz de la obra, inventada para el juego. Nombre por decidir.
- **Enemigos:** diablillos cargadores, diablillos con alas, murciélagos del campanario y gárgolas que escupen agua.
- **Ayudante:** un diablillo pequeño y torpe que obedece al alumno.
- **Jefe:** el Diablo del Pacto, elegante, con capa y contrato en la mano. Gracioso, no de terror.

## 4. Mecánicas

**Cómo se arma cada nivel** (el método de Koichi Hayashida, de Nintendo): se **presenta** la mecánica sin peligro, se **desarrolla**, se le da un **giro** y se **cierra**. Celeste hace algo parecido: después de enseñar una mecánica, la mezcla con las anteriores. Por eso cada nivel tiene **una mecánica principal** y repite una o dos de antes.

La lista junta lo que ya hace el motor de Code Island con mecánicas conocidas del género. ✅ ya existe · 🔧 se adapta · 🆕 nueva

| Mecánica | Estado | Se puede programar | Dónde |
|---|---|---|---|
| **Suben y bajan** | | | |
| Ascensor | ✅ | «subir hasta y = …» | Cantuña 4 |
| Polea doble: un lado baja y el otro sube | 🆕 | Cuánto peso va en cada lado | Cantuña 1, C1 |
| Resorte (toldos del mercado) | ✅ | La fuerza | Gallo |
| Corriente de aire | ✅ | Cuándo sopla | Gallo |
| Agua que sube y baja (marea) | 🆕 | «repetir hasta que nivel = …» | Riviel |
| **Se mueven y giran** | | | |
| Plataforma que va y viene | 🔧 | De qué x a qué x | Almeida |
| Rueda con plataformas | 🆕 | La velocidad | Gallo |
| Grúa que carga cosas | 🆕 | «ir a x, y», agarrar y soltar | Cantuña 2 y 4 |
| Cuerda para balancearse | 🔧 (hoy solo se trepa) | Cuándo soltarse | Cantuña 5, C2 |
| Campana que se balancea | 🆕 | Cada cuánto suena | Cantuña 4 y jefe |
| **Aparecen, caen o se rompen** | | | |
| Piso que se cae al pisarlo | ✅ | | Cantuña 2 y 5 |
| Plataformas que prende una luz | 🔧 | El ritmo, con «esperar» | Cantuña 3 |
| Bloques que se construyen solos | 🆕 | Dónde y en qué orden | Cantuña 4 |
| **Llevan al jugador** | | | |
| Carreta sobre rieles | 🆕 | Frenar y cambiar de riel | Cantuña 2 |
| Canoa en el río | 🆕 | Remar y cuidar la carga | Riviel |
| Cañón de fuegos artificiales | 🆕 | El ángulo y la fuerza | Gallo |
| Pantalla que avanza sola | 🆕 | | Cantuña 5 |
| **Cambian las reglas** | | | |
| Oscuridad y linterna | ✅ | Batería | Riviel |
| Zona sin teclas | ✅ | Todo | Al final de cada leyenda |
| Esconderse de una mirada | 🆕 | «si me mira → quieto» | Dama Tapada |
| Sombras: solo se ven las siluetas | 🆕 | | Etsa e Iwia |
| Nivel que cambia en cada intento | 🔧 | Todo | Leyendas 5 y 6 |

**Regla para no ocupar solo el piso.** Hoy la pantalla mide 20 × 12 casillas y muchos niveles usan las de abajo. Aquí:
- cada pantalla tiene **tres alturas** con algo que hacer (abajo, medio y arriba);
- siempre hay **por lo menos dos cosas moviéndose**, y una es la mecánica principal;
- hay un camino fácil y otro más alto, con premios;
- la cámara también sube y baja: los niveles miden 2 pantallas de alto y el vertical, 3.

## 5. El fondo: 4 dibujos

Hoy Code Island mueve **un solo** dibujo, al 15 % de la cámara. Aquí van cuatro, uno delante de otro:

| Capa | En Cantuña | Velocidad |
|---|---|---|
| 1. **Cielo** | Cielo, nubes o luna | 5 % |
| 2. **Lejos** | El Pichincha y los cerros | 20 % |
| 3. **Medio** | Quito colonial: tejados y cúpulas | 45 % |
| 4. **Cerca** | Muros, andamios, faroles | 70 % |

- Las capas 2, 3 y 4 llevan **fondo transparente**, y las cuatro se repiten hacia los lados **sin que se note la unión**.
- Lo lejano va claro y borroso; lo cercano, con más color. Nada del fondo debe parecer una plataforma.
- Vida extra por código: nubes que avanzan solas, humo, chispas y ventanas que se prenden.
- Hay que medirlo en una PC del laboratorio. Si va lento, se apaga la capa 4.

## 6. Personajes y arte

Cada personaje lleva las 18 poses de Code Island: quieto, caminar 1 y 2, saltar, doble salto, caer, agachado, trepar, cuerda, empujar, cargar, lanzar, linterna, escudo, planear, embestida, mareado y victoria. Para que se vean mejor se agregan **2 pasos más al caminar**. Total: 20.

| Arte de Cantuña | Dibujos |
|---|---|
| Fondos: plaza de día, cantera, obra de noche y cerro (4 capas cada uno) | 16 |
| Cantuña y su compañera (20 poses cada uno) | 40 |
| Diablillo ayudante, cargador, con alas; murciélago y gárgola (4 poses cada uno) | 20 |
| El Diablo del Pacto | 10 |
| Pisos y rellenos (piedra, madera, tejas) | 15 |
| Objetos: polea, grúa, campana, carreta, rieles, antorcha, piedra, contrato… | 20 |
| **Total aproximado** | **unos 120** |

Las demás leyendas necesitan una cantidad parecida, por eso se hacen **de una en una**. El primer encargo es pequeño: `graficos/prompt-leyendas-1.md`.

## 7. Cómo se construye

- Usa el **mismo motor y los mismos bloques** de Code Island, y las mismas cuentas y panel. Así los alumnos no se pierden y todo se corrige una sola vez.
- Sale como **su propio archivo HTML**, para que Code Island no pese más. En la portada tendrá su tarjeta y el enlace `/noveno`.
- Cada nivel se prueba solo: con la solución gana y sin el concepto no gana.

| Fase | Qué se entrega |
|---|---|
| 1 | **Nivel de prueba** de Cantuña con las 4 capas, la polea, la grúa y el diablillo ayudante, con dibujos provisionales. Aquí se decide si se siente bien |
| 2 | Los 6 niveles de Cantuña y el jefe, con el arte definitivo |
| 3 | Los 3 cooperativos y el Aprende de coordenadas |
| 4 | Se prueba con un curso y se corrige |
| 5 en adelante | Las otras cinco leyendas, una por fase |

## 8. Falta decidir

1. El nombre del juego. Ideas: «Leyendas», «Code Leyendas» o «Tierra de Leyendas».
2. Si las seis leyendas y su orden están bien.
3. El nombre de la compañera de Cantuña.

## Fuentes

- Cantuña: [Cultura Genial](https://www.culturagenial.com/es/leyenda-de-cantuna/), [El Comercio](https://www.elcomercio.com/actualidad/quito/leyenda-de-cantuna-se-cuenta/), [revista Pucara](https://publicaciones.ucuenca.edu.ec/ojs/index.php/pucara/article/view/4012/4055)
- Otras leyendas: [Primicias, el gallo de la Catedral](https://www.primicias.ec/nota_comercial/hablemos-de/asi-se-vive/cultura/el-gallo-de-la-catedral), [Elyex, el Padre Almeida](https://elyex.com/leyenda-del-padre-almeida-resumen-corto/), [Primicias, la Dama Tapada](https://primicias.ec/noticias/entretenimiento/leyendas-terror-miedo-ecuador-dama-tapada), [Wikipedia, el Riviel](https://wikipedia.com/wiki/Riviel), [USC, Etsa e Iwia](https://folklore.usc.edu/etsa/)
- Diseño de niveles: [Nintendo Life, los cuatro pasos](https://www.nintendolife.com/news/2015/03/video_nintendos_four_step_stage_design_is_why_you_love_super_mario_games_so_much), [diseño de niveles 2D](https://medium.com/swlh/how-to-design-breathtaking-2d-platformer-levels-e8a261cdac93)
- Fondos por capas: [Godot, 2D Parallax](https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html)
