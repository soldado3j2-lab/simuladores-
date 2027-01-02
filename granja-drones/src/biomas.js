/* Los biomas: selva, sabana y pantano. Aquí el robot se mueve por posiciones (x, y) y los animales están sueltos.
   Cada bioma es una unidad más, con «Aprende» y cuatro dificultades, y tiene una reserva libre.
   «cosas»: [qué, x, y, detalle]. Un animal de FAUNA pide lo que diga el detalle («foto» si no dice nada). Lo demás:
   escondite (suena si hay alguien; el detalle es quién), torre (humo), bebedero (nivel y bomba), nido (la marea; con animal, si está a salvo se le toma la foto). */
const COLS = 8, FILAS = 6, RUIDO = 500, HUMO = 500;
const AGUA = { selva: ["6,0", "7,0", "7,1"], sabana: ["6,5", "7,5", "7,4"], pantano: [5, 6, 7].flatMap((x) => [0, 1, 2, 3, 4, 5].map((y) => `${x},${y}`)) };
/* x, y: su lugar en la reserva; turnos: cuánto tarda en volver a tener hambre; noche: solo está despierto de noche; desde: 0 al llegar, 1 con el bioma pasado */
const FAUNA = {
  mono: { bioma: "selva", nombre: "el mono", come: "fruta", cuida: "juego", x: 2, y: 1, turnos: 30, valor: 8, desde: 0, precio: 0, dato: "Usa la cola como una quinta mano para colgarse de las ramas." },
  guacamayo: { bioma: "selva", nombre: "el guacamayo", come: "fruta", cuida: "juego", x: 4, y: 4, turnos: 28, valor: 9, desde: 0, precio: 0, dato: "Suele vivir en pareja muchos años y come semillas muy duras." },
  capibara: { bioma: "selva", nombre: "el capibara", come: "pasto", cuida: "bano", x: 6, y: 1, turnos: 25, valor: 8, desde: 0, precio: 0, dato: "Es el roedor más grande del mundo y nada muy bien." },
  ranita: { bioma: "selva", nombre: "la rana de colores", come: "insectos", cuida: "humedad", x: 7, y: 0, turnos: 22, valor: 9, desde: 0, precio: 0, dato: "Sus colores fuertes avisan que no hay que tocarla." },
  mariposa: { bioma: "selva", nombre: "la mariposa morpho", come: "fruta", cuida: "humedad", x: 3, y: 2, turnos: 24, valor: 14, desde: 0, precio: 60, dato: "Sus alas brillan azules por la forma de sus escamas, no por pintura." },
  tucan: { bioma: "selva", nombre: "el tucán", come: "fruta", cuida: "juego", x: 1, y: 4, turnos: 30, valor: 15, desde: 0, precio: 75, dato: "Su pico es enorme pero muy liviano: por dentro está casi hueco." },
  perezoso: { bioma: "selva", nombre: "el perezoso", come: "hojas", cuida: "calor", x: 3, y: 5, turnos: 60, valor: 20, desde: 0, precio: 90, dato: "Se mueve tan lento que en su pelo crecen algas verdes." },
  tapir: { bioma: "selva", nombre: "el tapir", come: "hojas", cuida: "bano", x: 5, y: 2, turnos: 36, valor: 19, desde: 0, precio: 95, dato: "Al comer frutas reparte semillas: le dicen el jardinero de la selva." },
  armadillo: { bioma: "selva", nombre: "el armadillo", come: "insectos", cuida: "humedad", x: 2, y: 3, turnos: 30, valor: 24, noche: true, desde: 1, precio: 110, dato: "Su armadura está hecha de placas de hueso cubiertas de piel." },
  boa: { bioma: "selva", nombre: "la boa", come: "carne", cuida: "calor", x: 5, y: 5, turnos: 80, valor: 26, desde: 1, precio: 120, dato: "Después de comer puede pasar semanas sin volver a hacerlo." },
  arpia: { bioma: "selva", nombre: "el águila arpía", come: "carne", cuida: "juego", x: 7, y: 5, turnos: 50, valor: 34, desde: 1, precio: 160, dato: "Es una de las águilas más grandes y fuertes del mundo." },
  jaguar: { bioma: "selva", nombre: "el jaguar", come: "carne", cuida: "bano", x: 6, y: 4, turnos: 60, valor: 42, noche: true, desde: 1, precio: 190, dato: "Es el felino más grande de América y le gusta nadar." },
  cebra: { bioma: "sabana", nombre: "la cebra", come: "pasto", cuida: "bano", x: 3, y: 1, turnos: 28, valor: 8, desde: 0, precio: 0, dato: "No hay dos cebras con las mismas rayas." },
  suricata: { bioma: "sabana", nombre: "la suricata", come: "insectos", cuida: "calor", x: 4, y: 0, turnos: 20, valor: 7, desde: 0, precio: 0, dato: "Se turnan para vigilar paradas mientras las demás comen." },
  avestruz: { bioma: "sabana", nombre: "el avestruz", come: "pasto", cuida: "juego", x: 1, y: 3, turnos: 30, valor: 9, desde: 0, precio: 0, dato: "No vuela, pero es el ave que corre más rápido." },
  jirafa: { bioma: "sabana", nombre: "la jirafa", come: "hojas", cuida: "juego", x: 5, y: 4, turnos: 34, valor: 11, desde: 0, precio: 0, dato: "Su cuello tiene 7 huesos, igual que el tuyo." },
  gacela: { bioma: "sabana", nombre: "la gacela", come: "pasto", cuida: "juego", x: 5, y: 1, turnos: 24, valor: 13, desde: 0, precio: 60, dato: "Da saltos altos y seguidos cuando siente peligro." },
  flamenco: { bioma: "sabana", nombre: "el flamenco", come: "insectos", cuida: "humedad", x: 6, y: 5, turnos: 26, valor: 16, desde: 0, precio: 80, dato: "Es rosado por el color de las algas y camarones que come." },
  bufalo: { bioma: "sabana", nombre: "el búfalo", come: "pasto", cuida: "bano", x: 2, y: 4, turnos: 36, valor: 18, desde: 0, precio: 90, dato: "Vive en manadas de cientos que se cuidan entre todos." },
  rinoceronte: { bioma: "sabana", nombre: "el rinoceronte", come: "pasto", cuida: "bano", x: 3, y: 3, turnos: 44, valor: 24, desde: 0, precio: 115, dato: "Su cuerno es de queratina, como tus uñas." },
  guepardo: { bioma: "sabana", nombre: "el guepardo", come: "carne", cuida: "juego", x: 0, y: 5, turnos: 48, valor: 30, desde: 1, precio: 140, dato: "Es el animal terrestre más rápido, pero se cansa en menos de un minuto." },
  elefante: { bioma: "sabana", nombre: "el elefante", come: "pasto", cuida: "bano", x: 6, y: 2, turnos: 50, valor: 32, desde: 1, precio: 150, dato: "Con su trompa puede levantar un tronco o una sola hoja." },
  hipopotamo: { bioma: "sabana", nombre: "el hipopótamo", come: "pasto", cuida: "humedad", x: 7, y: 5, turnos: 50, valor: 34, noche: true, desde: 1, precio: 160, dato: "Pasa el día en el agua y sale de noche a comer pasto." },
  leon: { bioma: "sabana", nombre: "el león", come: "carne", cuida: "juego", x: 7, y: 1, turnos: 60, valor: 42, noche: true, desde: 1, precio: 190, dato: "Descansa hasta 20 horas al día. Su rugido se oye a varios kilómetros." },
  cangrejo: { bioma: "pantano", nombre: "el cangrejo", come: "hojas", cuida: "humedad", x: 3, y: 0, turnos: 22, valor: 7, desde: 0, precio: 0, dato: "Camina de lado porque así se doblan sus patas." },
  rana: { bioma: "pantano", nombre: "la rana", come: "insectos", cuida: "humedad", x: 2, y: 1, turnos: 20, valor: 7, desde: 0, precio: 0, dato: "De pequeña es un renacuajo que respira bajo el agua." },
  iguana: { bioma: "pantano", nombre: "la iguana", come: "hojas", cuida: "calor", x: 1, y: 3, turnos: 28, valor: 8, desde: 0, precio: 0, dato: "Toma sol para calentarse, porque su cuerpo no da calor propio." },
  pelicanoPardo: { bioma: "pantano", nombre: "el pelícano", come: "pescado", cuida: "juego", x: 5, y: 2, turnos: 28, valor: 10, desde: 0, precio: 0, dato: "Usa la bolsa de su pico como una red para pescar." },
  garza: { bioma: "pantano", nombre: "la garza", come: "pescado", cuida: "bano", x: 5, y: 0, turnos: 26, valor: 14, desde: 0, precio: 65, dato: "Se queda inmóvil mucho rato hasta que pasa un pez." },
  ibis: { bioma: "pantano", nombre: "el ibis rojo", come: "insectos", cuida: "humedad", x: 3, y: 4, turnos: 26, valor: 15, desde: 0, precio: 75, dato: "Busca comida en el lodo con su pico largo y curvo." },
  tortugaVerde: { bioma: "pantano", nombre: "la tortuga", come: "hojas", cuida: "calor", x: 4, y: 3, turnos: 44, valor: 18, desde: 0, precio: 90, dato: "Vuelve a poner sus huevos cerca de donde nació." },
  nutria: { bioma: "pantano", nombre: "la nutria", come: "pescado", cuida: "juego", x: 6, y: 1, turnos: 30, valor: 20, desde: 0, precio: 100, dato: "Su pelo es tan tupido que el agua casi no toca su piel." },
  mapache: { bioma: "pantano", nombre: "el mapache", come: "fruta", cuida: "juego", x: 1, y: 5, turnos: 34, valor: 26, noche: true, desde: 1, precio: 120, dato: "Con sus manos reconoce la comida sin necesidad de verla." },
  manati: { bioma: "pantano", nombre: "el manatí", come: "hojas", cuida: "calor", x: 6, y: 5, turnos: 50, valor: 30, desde: 1, precio: 145, dato: "Le dicen vaca marina: solo come plantas." },
  delfin: { bioma: "pantano", nombre: "el delfín", come: "pescado", cuida: "juego", x: 7, y: 4, turnos: 40, valor: 32, desde: 1, precio: 150, dato: "Encuentra las cosas con sonidos, como un sensor ultrasónico." },
  cocodrilo: { bioma: "pantano", nombre: "el cocodrilo", come: "carne", cuida: "calor", x: 7, y: 2, turnos: 70, valor: 42, noche: true, desde: 1, precio: 185, dato: "La madre lleva a sus crías en la boca, con mucho cuidado." },
};
/* Lo que come cada especie y lo que necesita además. El sensor (s) avisa cuándo; mal: lo que marca en la reserva si le hace falta; rango: números para los ejercicios */
const COMIDAS = { fruta: "fruta", hojas: "hojas", pasto: "pasto", pescado: "pescado", carne: "carne", insectos: "insectos" };
const CUIDADOS = {
  bano: { nombre: "bañar", necesita: "un baño", s: "temp", c: ">", v: 30, mal: 33, rango: [20, 39, 3] }, calor: { nombre: "dar calor", necesita: "calor", s: "temp", c: "<", v: 22, mal: 15, rango: [12, 32, 3] },
  humedad: { nombre: "humedecer", necesita: "humedad", s: "aire", c: "<", v: 60, mal: 42, rango: [30, 90, 4] }, juego: { nombre: "jugar", necesita: "jugar", s: "sonido", c: ">", v: 500, mal: 720, rango: [90, 960, 60] },
};
const NORMAL = { temp: 26, aire: 72, sonido: 120 }, SANO = 45, PAGA = 2; /* SANO: turnos que dura un cuidado; PAGA: monedas de cada visitante */
const ROBOTS = { /* mover: turnos por cada casilla de distancia, solo en la reserva */
  explorador: { bioma: "selva", nombre: "Explorador", texto: "Dron con cámara para la selva.", mover: 1, comida: 4, desde: 0, precio: 0 }, libelula: { bioma: "selva", nombre: "Libélula", texto: "Vuela al doble de velocidad.", mover: 0.5, comida: 6, desde: 1, precio: 260 },
  rodante: { bioma: "sabana", nombre: "Rodante", texto: "Seis ruedas para ir por la tierra.", mover: 1, comida: 5, tierra: true, desde: 0, precio: 0 }, correcaminos: { bioma: "sabana", nombre: "Correcaminos", texto: "Bajito, liviano y muy veloz.", mover: 0.5, comida: 6, tierra: true, desde: 1, precio: 260 },
  anfibio: { bioma: "pantano", nombre: "Anfibio", texto: "Anda por el lodo y flota en el agua.", mover: 1, comida: 5, tierra: true, desde: 0, precio: 0 }, brisa: { bioma: "pantano", nombre: "Brisa", texto: "Se desliza sobre un colchón de aire.", mover: 0.5, comida: 7, tierra: true, desde: 1, precio: 260 },
};
const DECORADOS = {
  cascada: { bioma: "selva", nombre: "Cascada", desde: 0, precio: 90 }, casaArbol: { bioma: "selva", nombre: "Casa del árbol", desde: 1, precio: 130 }, mirador: { bioma: "sabana", nombre: "Mirador", desde: 0, precio: 90 },
  jeep: { bioma: "sabana", nombre: "Jeep", desde: 1, precio: 130 }, muelle: { bioma: "pantano", nombre: "Muelle", desde: 0, precio: 90 }, canoa: { bioma: "pantano", nombre: "Canoa", desde: 1, precio: 110 },
};
Object.assign(TIENDA, { fauna: FAUNA, robot: ROBOTS, decorado: DECORADOS });

const cuantos = (que) => (l) => l.filter((q) => q.pide === que).length, enFila = (que, xs, y, pide) => xs.map((x) => [que, x, y, pide]);
const BIOMAS = [{
  bioma: "selva", lugar: "Selva", concepto: "Coordenadas", pregunta: "¿Qué es una coordenada?",
  explica: "Una <b>coordenada</b> dice dónde está algo con <b>dos números</b>. La <b>x</b> dice cuánto a la derecha y la <b>y</b> cuánto hacia el fondo. Como el asiento del cine: necesitas el número y la fila. El campamento está en <b>(0, 0)</b>. Primero siempre va la x.",
  aprende: [
    { cosas: [["mono", 3, 0]], bloques: ["xy", "foto"], prog: ["xy:3:0", "foto"], texto: "En la selva el dron no avanza casilla por casilla: le dices <b>a qué posición ir</b>. La x son los números de adelante. Toca <b>Iniciar</b>: va a x 3. Después cambia el 3 y mira adónde llega." },
    { cosas: [["tucan", 0, 3]], bloques: ["xy", "foto"], prog: ["xy:0:3", "foto"], texto: "La <b>y</b> son los números de la izquierda: cuánto va hacia el fondo. Toca <b>Iniciar</b> y mira el marcador <b>lugar</b>." },
    { cosas: [["perezoso", 2, 4]], bloques: ["xy", "foto"], prog: ["xy:4:2", "foto"], texto: "El perezoso está en x 2, y 4. Corre este programa: los números están <b>al revés</b> y ahí no hay nadie. Arréglalo." },
    { cosas: [["mono", 1, 5], ["tapir", 5, 1], ["boa", 5, 5]], bloques: ["xy", "foto"], prog: ["xy:5:1", "foto"], texto: "Lee el programa <b>sin correrlo</b> y busca la posición en el mapa. ¿A quién le toma la foto?", opciones: ["Al mono", "Al tapir", "A la boa"], buena: 1, porque: "x 5 es cinco a la derecha, y 1 es uno hacia el fondo. Ahí está el tapir. El mono está en (1, 5): parece igual, pero no lo es." },
    { cosas: [["mono", 2, 1], ["capibara", 5, 2]], bloques: ["xy", "dar"], prog: ["xy:2:1", "dar:fruta", "xy:5:2", "dar:fruta"], texto: "Cada animal come <b>algo distinto</b>: mira el dibujo que tiene encima. Este programa lleva fruta a los dos y uno no la quiere. Corre, lee el mensaje y cambia su comida." },
    { cosas: [["mono", 2, 1, "alimentar"], ["capibara", 4, 2, "alimentar"]], carga: 1, bloques: ["xy", "alimentar", "recargar"], prog: ["xy:2:1", "alimentar", "xy:0:0", "recargar", "xy:4:2", "alimentar"], texto: "<b>Dar comida</b> lleva a cada uno la suya, pero este dron solo carga <b>1 porción</b>. Por eso vuelve al campamento y usa <b>recargar</b>, que solo sirve ahí. Toca <b>Iniciar</b> y mira el marcador <b>comida</b>." },
    { cosas: [["guacamayo", 2, 2, "juego"], ["mono", 5, 3, "juego"]], sensores: ["sonido"], bloques: ["xy", "si", "cuidar"], prog: ["xy:2:2", ["si:sonido>500", "cuidar:juego"], "xy:5:3", ["si:sonido>500", "cuidar:juego"]], texto: "La comida no es todo. Cuando estos animales quieren jugar, <b>llaman</b>, y el sensor de sonido marca más de 500. Con <b>si</b> juegas solo con el que lo pide. Toca <b>Iniciar</b> dos veces: cambia." },
  ],
  ejercicios: [
    { id: "u13a", nivel: "facil", titulo: "Tres fotos", cosas: [["mono", 2, 1], ["guacamayo", 5, 3], ["capibara", 3, 5]], bloques: ["xy", "foto"], maximo: 6, meta: "Toma una foto a cada uno de los <b>3 animales</b>. Busca sus posiciones en los números del suelo.", pista: "Pon el dedo en el animal y baja hasta los números de adelante: esa es la x. Después ve a la izquierda: esa es la y.", logro: "Con dos números puedes señalar cualquier lugar." },
    { id: "u13b", nivel: "facil", titulo: "Números cruzados", cosas: [["guacamayo", 4, 1], ["armadillo", 3, 3], ["mariposa", 2, 5]], bloques: ["xy", "foto"], maximo: 6, inicial: ["xy:1:4", "foto", "xy:3:3", "foto", "xy:5:2", "foto"], meta: "Alguien escribió este programa y <b>cruzó números</b>. Encuentra los errores y consigue las 3 fotos.", pista: "Una de las tres posiciones está bien. ¿Por qué esa no se daña aunque la cruces?", logro: "(4, 1) y (1, 4) son lugares distintos." },
    { id: "m13", nivel: "media", titulo: "La ronda de comida", cosas: [["mono", 2, 2, "alimentar"], ["tapir", 5, 1, "alimentar"], ["perezoso", 3, 4, "alimentar"], ["boa", 6, 3, "alimentar"]], carga: 2, bloques: ["xy", "alimentar", "recargar"], maximo: 12, meta: "Da de comer a los <b>4 animales</b>. El dron solo carga <b>2 porciones</b>: cuando se acaben, vuelve al campamento y recarga.", pista: "¿Cuál es la posición del campamento? Está escrita donde empieza el dron.", logro: "Planeaste una ruta con posiciones, como un repartidor." },
    { id: "u13d", nivel: "dificil", mezcla: "coordenadas, necesidades, sensor de sonido, si y función", titulo: "¿Quién quiere jugar?", cosas: [["mono", 1, 2, "juego"], ["tucan", 3, 4, "juego"], ["guacamayo", 5, 1, "juego"], ["arpia", 6, 4, "juego"], ["mono", 4, 3, "juego"]], sensores: ["sonido"], bloques: ["xy", "cuidar", "si", "trabajar"], maximo: 13, meta: "Visita a los <b>5 animales</b>. Si el sensor de sonido marca <b>más de 500</b>, te está llamando para <b>jugar</b>. Si está en silencio, déjalo descansar. Caben 13 bloques.", pista: "En los cinco lugares preguntas lo mismo. ¿Qué bloque sirve para escribir algo una sola vez y usarlo cinco?", logro: "Le diste a cada uno lo que necesitaba, ni más ni menos." },
    { id: "u13e", nivel: "extrema", mezcla: "coordenadas, sonido, función, variable, display y carga", titulo: "El gran censo", cosas: [["escondite", 1, 3, "mono"], ["escondite", 2, 5, "tucan"], ["escondite", 4, 4, "guacamayo"], ["escondite", 6, 5, "arpia"], ["escondite", 5, 3, "jaguar"], ["escondite", 3, 1, "armadillo"], ["capibara", 6, 2, "alimentar"], ["tapir", 4, 1, "alimentar"], ["perezoso", 1, 1, "alimentar"]], carga: 2, espera: (l) => [cuantos("foto")(l)], sensores: ["sonido", "cuenta"], bloques: ["xy", "foto", "dar", "recargar", "si", "poner", "sumar", "mostrar", "trabajar"], maximo: 26, meta: "Visita los <b>6 escondites</b>, fotografía a los que suenan (<b>más de 500</b>) y muestra en el display <b>cuántos</b> encontraste. Da <b>su comida</b> a los <b>3 animales</b> que se ven, con solo 2 porciones. Caben 26 bloques.", pista: "Hazlo en dos partes. Primero el censo: mi bloque pregunta, fotografía y cuenta. Cuando funcione, agrega la ronda de comida.", logro: "Un censo completo de la selva. ¡Trabajo de científico!" },
  ],
}, {
  bioma: "sabana", lugar: "Sabana", concepto: "Coordenadas con variables", pregunta: "¿Para qué guardo x, y en variables?",
  explica: "Si la posición está guardada en las variables <b>x</b>, <b>y</b>, el programa puede <b>calcular</b> adónde ir. Con <b>sumar a x 1</b> dentro de un bucle, el robot va al siguiente lugar solo. Como el cartero: no lleva una lista de casas, suma 2 y ya sabe el número que sigue.",
  aprende: [
    { cosas: [["cebra", 2, 1]], vars: ["x", "y"], sensores: ["x", "y"], bloques: ["poner", "xyv", "foto"], prog: ["poner:x:2", "poner:y:1", "xyv", "foto"], texto: "Este robot tiene ruedas. <b>x</b>, <b>y</b> son dos cajitas con números, e <b>ir a (x, y)</b> va adonde ellas digan. Toca <b>Iniciar</b> y mira los marcadores x, y." },
    { cosas: enFila("cebra", [1, 2, 3, 4], 2), vars: ["x", "y"], sensores: ["x", "y"], bloques: ["poner", "sumar", "xyv", "foto", "rep"], prog: ["poner:x:1", "poner:y:2", [4, "xyv", "foto", "sumar:x:1"]], texto: "Las cebras están en fila. El bucle repite <b>lo mismo</b>, pero cada vuelta va a otro lugar, porque x creció. Toca <b>Iniciar</b> y mira cómo cambia x." },
    { cosas: enFila("jirafa", [1, 3, 5], 3), vars: ["x", "y"], sensores: ["x", "y"], bloques: ["poner", "sumar", "xyv", "foto", "rep"], prog: ["poner:x:1", "poner:y:3", [3, "xyv", "foto", "sumar:x:1"]], texto: "Las jirafas están <b>separadas</b> y este programa se equivoca en la segunda. Córrelo, lee el mensaje y cambia un solo número." },
    { cosas: [["avestruz", 3, 2], ["bufalo", 6, 2], ["elefante", 7, 2]], vars: ["x", "y"], sensores: ["x", "y"], bloques: ["poner", "sumar", "xyv", "foto", "rep"], prog: ["poner:x:1", "poner:y:2", [3, "sumar:x:2"], "xyv", "foto"], texto: "Aquí «ir a» está <b>fuera</b> del bucle. Haz la cuenta <b>sin correrlo</b>: ¿cuánto vale x al final y a quién le toma la foto?", opciones: ["Al avestruz, en x 3", "Al búfalo, en x 6", "Al elefante, en x 7"], buena: 2, porque: "x empieza en 1 y suma 2 tres veces: 1, 3, 5, 7. El 1 del comienzo también cuenta." },
    { cosas: [["elefante", 1, 2, "bano"], ["rinoceronte", 3, 2, "bano"], ["bufalo", 5, 2, "bano"]], vars: ["x", "y"], sensores: ["temp", "x", "y"], bloques: ["poner", "sumar", "xyv", "cuidar", "rep", "si"], prog: ["poner:x:1", "poner:y:2", [3, "xyv", ["si:temp>30", "cuidar:bano"], "sumar:x:2"]], texto: "En la sabana el calor cansa a los más grandes. El sensor de temperatura dice quién necesita un <b>baño</b>: más de 30 grados. El bucle los visita a todos y el <b>si</b> baña solo al que lo necesita." },
  ],
  ejercicios: [
    { id: "u14a", nivel: "facil", titulo: "La fila de gacelas", cosas: enFila("gacela", [1, 2, 3, 4, 5, 6], 2), vars: ["x", "y"], sensores: ["x", "y"], bloques: ["poner", "sumar", "xyv", "foto", "rep"], maximo: 7, meta: "Toma una foto a cada una de las <b>6 gacelas</b>. Caben 7 bloques, así que tendrás que repetir.", pista: "¿Dónde está la primera? Esos son los números para empezar. ¿Qué cambia entre una gacela y la siguiente?", logro: "Una sola instrucción te llevó a seis lugares." },
    { id: "u14b", nivel: "facil", titulo: "La x que no avanza", cosas: enFila("cebra", [2, 3, 4, 5], 1, "alimentar"), vars: ["x", "y"], sensores: ["x", "y"], bloques: ["poner", "sumar", "xyv", "alimentar", "rep"], maximo: 7, inicial: ["poner:y:1", [4, "poner:x:2", "xyv", "alimentar", "sumar:x:1"]], meta: "Este robot quiere dar de comer a las 4 cebras, pero siempre vuelve a la primera. Mueve <b>un bloque</b> para arreglarlo.", pista: "Sigue el valor de x en cada vuelta. ¿Quién la devuelve al comienzo?", logro: "El valor inicial se pone una sola vez, antes del bucle." },
    { id: "m14", nivel: "media", titulo: "Huellas en diagonal", cosas: [1, 2, 3, 4, 5].map((x) => ["avestruz", x, x - 1, "alimentar"]), vars: ["x", "y"], sensores: ["x", "y"], bloques: ["poner", "sumar", "xyv", "alimentar", "rep"], maximo: 8, meta: "Los <b>5 avestruces</b> caminan en diagonal. Dales de comer a todos. Caben 8 bloques.", pista: "Escribe en un papel la posición de cada avestruz. De uno al siguiente, ¿qué pasa con x? ¿Y con y?", logro: "Cambiar x, y a la vez dibuja una diagonal." },
    { id: "u14d", nivel: "dificil", mezcla: "variables, bucles anidados, sensor de humo y si", titulo: "Guardianes del humo", cosas: [1, 4].flatMap((y) => enFila("torre", [1, 3, 5], y)), vars: ["x", "y"], sensores: ["humo", "x", "y"], bloques: ["poner", "sumar", "xyv", "avisar", "rep", "si"], maximo: 10, meta: "Hay <b>6 torres</b> en 2 filas. Revisa todas y avisa solo donde el sensor marque <b>más de 500</b>. Una falsa alarma cansa a los guardaparques. Caben 10 bloques.", pista: "Primero haz que el robot pase por las 6 torres, sin preguntar nada. Fíjate en qué valor debe tener x al empezar cada fila.", logro: "Cuidaste la sabana sin una sola falsa alarma." },
    { id: "u14e", nivel: "extrema", mezcla: "variables, repetir hasta, bomba, display, bucle y animales", titulo: "Agua para la manada", cosas: [["bebedero", 1, 1], ["cebra", 2, 1, "alimentar"], ["bebedero", 3, 2], ["bufalo", 4, 2, "alimentar"], ["bebedero", 5, 3], ["elefante", 6, 3, "alimentar"]], espera: (l) => l.filter((q) => q.golpes).map((q) => q.golpes), vars: ["cuenta", "x", "y"], sensores: ["nivel", "cuenta", "x", "y"], bloques: ["poner", "sumar", "mostrar", "xyv", "bombear", "dar", "rep", "hasta"], maximo: 15, meta: "Llena los <b>3 bebederos</b> (<b>más de 600</b>), muestra en el display <b>cuántos chorros</b> usó cada uno y da <b>su comida</b> al animal que espera al lado. Caben 15 bloques.", pista: "Mira un solo bebedero con su animal: ¿cuánto hay que sumar para ir de uno al otro? ¿Y para llegar al siguiente bebedero? La cuenta empieza de nuevo en cada uno.", logro: "Agua, comida y datos en un solo programa. ¡Impresionante!" },
  ],
}, {
  bioma: "pantano", lugar: "Pantano", concepto: "Funciones con dos números", pregunta: "¿Qué gano con una función de dos números?",
  explica: "En la unidad 10 tu bloque recibía un número. Ahora recibe <b>dos</b>: <b>explorar x, y</b>. En <b>mi bloque</b> pones qué hacer en <b>cualquier</b> lugar, usando x, y. Al usarla dices cuál. Como pedir un taxi: el viaje es siempre igual, solo cambia la dirección.",
  aprende: [
    { cosas: [["tortugaVerde", 2, 1], ["garza", 5, 3]], bloques: ["explorar", "xyv", "foto"], fun: ["xyv", "foto"], prog: ["explorar:2:1", "explorar:5:3"], texto: "Este robot anda por el lodo y flota. Lo que hace <b>explorar</b> se arma una vez, en <b>mi bloque</b>. Cada vez que la usas, le das otra x, otra y. Toca <b>Iniciar</b> y mira cómo cambian." },
    { cosas: [["iguana", 3, 1], ["ibis", 1, 4], ["rana", 4, 4]], bloques: ["explorar", "xyv", "alimentar", "foto"], fun: ["xyv", "alimentar"], prog: ["explorar:3:1", "explorar:1:4", "explorar:4:4"], texto: "Mi bloque solo da comida. Agrégale <b>tomar foto</b>, <b>una sola vez</b>, y corre el programa: cambian las tres visitas.", reto: (e) => e.celdas.flat().every((q) => !q.animal || q.foto) },
    { cosas: [["mapache", 1, 4], ["cangrejo", 4, 1], ["tortugaVerde", 4, 4]], bloques: ["explorar", "xyv", "alimentar"], fun: ["xyv", "alimentar"], prog: ["explorar:4:1", "explorar:1:4"], texto: "Lee mi bloque y el programa <b>sin correrlos</b>. ¿Quién se queda sin comer?", opciones: ["El mapache", "El cangrejo", "La tortuga"], buena: 2, porque: "Se usó con (4, 1), donde está el cangrejo, y con (1, 4), donde está el mapache. Nadie fue a (4, 4)." },
    { cosas: [["iguana", 2, 3, "calor"], ["rana", 4, 1, "humedad"]], todos: true, sensores: ["temp", "aire"], bloques: ["explorar", "xyv", "si", "cuidar"], fun: ["xyv", ["si:temp<22", "cuidar:calor"], ["si:aire<60", "cuidar:humedad"]], prog: ["explorar:2:3", "explorar:4:1"], texto: "La iguana necesita <b>calor</b> y la rana, <b>humedad</b>. Mi bloque hace dos preguntas y cada animal recibe solo lo suyo. Un solo bloque cuida a especies diferentes." },
  ],
  ejercicios: [
    { id: "u15a", nivel: "facil", titulo: "Cuatro visitas", cosas: [["iguana", 2, 2], ["tortugaVerde", 4, 4], ["garza", 5, 1], ["nutria", 6, 3]], bloques: ["explorar", "xyv", "foto"], maximo: 6, fun: ["xyv", "foto"], inicial: ["explorar:2:2", "explorar:4:4"], meta: "<b>Explorar</b> ya está listo y visita a dos animales. Haz que visite a los <b>4</b>. Caben 6 bloques.", pista: "No hay que tocar mi bloque. ¿Qué bloque te falta usar, y con qué números?", logro: "Armaste un bloque y lo usaste cuatro veces." },
    { id: "u15b", nivel: "facil", titulo: "Mi bloque al revés", cosas: [["cangrejo", 3, 1], ["ibis", 1, 3], ["delfin", 6, 4]], bloques: ["explorar", "xyv", "foto"], maximo: 5, fun: ["foto", "xyv"], inicial: ["explorar:3:1", "explorar:1:3", "explorar:6:4"], meta: "Las posiciones están bien, pero ninguna foto sale. El error está en <b>mi bloque</b>: arréglalo una vez y funcionará en las 3 visitas.", pista: "¿Qué hace el robot primero: llegar o tomar la foto?", logro: "Un arreglo en tu bloque corrige todas las visitas." },
    { id: "m15", nivel: "media", titulo: "Reparto en el manglar", cosas: [["iguana", 2, 3, "alimentar"], ["mapache", 4, 1, "alimentar"], ["ibis", 1, 5, "alimentar"], ["manati", 6, 2, "alimentar"], ["pelicanoPardo", 5, 5, "alimentar"]], carga: 1, bloques: ["explorar", "xyv", "xy", "alimentar", "recargar"], maximo: 10, meta: "Da de comer a los <b>5 animales</b>. El robot solo lleva <b>1 porción</b>: después de cada visita tiene que volver al campamento. Arma <b>mi bloque</b>. Caben 10 bloques.", pista: "Haz el viaje completo de un solo animal: ir, dar comida, volver y recargar. ¿Qué parte cambia con cada animal?", logro: "Ida y vuelta completa en un solo bloque tuyo." },
    { id: "u15d", nivel: "dificil", mezcla: "función con dos números, sensor de nivel, si, variable y display", titulo: "Sube la marea", cosas: [[1, 2], [3, 1], [4, 3], [2, 4], [4, 5], [0, 3]].map(([x, y]) => ["nido", x, y]), espera: (l) => [cuantos("proteger")(l)], sensores: ["nivel", "cuenta"], bloques: ["explorar", "xyv", "proteger", "si", "poner", "sumar", "mostrar"], maximo: 13, meta: "Hay <b>6 nidos</b>. Protege solo los que tienen el agua a <b>más de 600</b> y muestra <b>cuántos</b> protegiste. A los demás no hay que molestarlos. Caben 13 bloques.", pista: "Mi bloque hace esto: ir, preguntar y, si hace falta, proteger y contar. ¿Dónde pones la cuenta en 0: dentro o fuera de mi bloque?", logro: "Todos los nidos están a salvo." },
    { id: "u15e", nivel: "extrema", mezcla: "función con dos números, si no, variable, display y carga", titulo: "La gran marea", cosas: [[1, 1], [3, 1], [4, 2], [2, 3], [0, 4], [1, 5], [3, 4], [4, 5]].map(([x, y]) => ["nido", x, y, "tortugaVerde"]).concat([["delfin", 7, 3, "alimentar"], ["manati", 6, 1, "alimentar"]]), carga: 1, espera: (l) => [cuantos("proteger")(l.slice(0, 4)), cuantos("proteger")(l.slice(4, 8))], sensores: ["nivel", "cuenta"], bloques: ["explorar", "xyv", "xy", "proteger", "foto", "dar", "recargar", "sino", "poner", "sumar", "mostrar"], maximo: 24, meta: "Son <b>8 nidos</b>. Con el agua a <b>más de 600</b>, protege el nido; si no, toma una foto a la tortuga. Muestra cuántos protegiste en los <b>4 de adelante</b> y después en los <b>4 de atrás</b>. Al final, da <b>su comida</b> al delfín y al manatí, con 1 sola porción por viaje. Caben 24 bloques.", pista: "Son tres trabajos: nidos de adelante, nidos de atrás y comida. El mismo bloque sirve para los dos primeros. Prueba uno antes de seguir con el otro.", logro: "Terminaste los tres biomas. ¡Eres guardián de la naturaleza!" },
  ],
}];
const VISTO_DE = { selva: ["xy"], sabana: ["xy", "xyv"], pantano: ["explorar", "xy", "xyv"] };
const TODAS = [...UNIDADES, ...BIOMAS, ...TALLER], N_TALLER = UNIDADES.length + BIOMAS.length;
/* El orden en que se aprende. Los talleres van después de las unidades 3 y 4, pero al final de TODAS: así el avance guardado, que usa el número de cada unidad, sigue valiendo */
const RUTA = [0, 1, 2, ...[0, 1, 2].map((i) => N_TALLER + i), 3, N_TALLER + 3, N_TALLER + 4, 4, N_TALLER + 5, 5, ...[6, 7, 8, 9, 10].map((i) => N_TALLER + i), 6, 7, 8, N_TALLER + 11, N_TALLER + 12, N_TALLER + 13, 9, N_TALLER + 14, N_TALLER + 15, 10, N_TALLER + 16, 11, N_TALLER + 17, ...TODAS.keys()].filter((i, k, l) => i < TODAS.length && l.indexOf(i) === k);
TALLER.forEach((u, i) => numerar(u, N_TALLER + i));
BIOMAS.forEach((u, i) => {
  numerar(u, UNIDADES.length + i);
  for (const q of [...u.aprende, ...u.ejercicios]) q.bioma = u.bioma;
  u.reserva = {
    id: "reserva-" + u.bioma, titulo: "Mi reserva", libre: true, bioma: u.bioma, vars: ["cuenta", "total", ...(u.bioma === "selva" ? [] : ["x", "y"])], sensores: ["luz", "temp", "aire", "sonido", "cuenta", "total", ...(u.bioma === "selva" ? [] : ["x", "y"])],
    bloques: [...VISTO_DE[u.bioma], "foto", "dar", "cuidar", "recargar", "rep", "hasta", "si", "sino", "siy", "wait", "poner", "sumar", "mostrar", ...(u.bioma === "pantano" ? [] : ["trabajar", "repn"])],
    meta: `Es tu zoológico sin jaulas. Durante ${DIA} turnos, da a cada animal lo que necesita: mientras mejor estén, más visitantes llegan.`, pregunta: "¿Qué necesita cada animal?",
    explica: "Los dibujos sobre cada animal dicen qué le falta, y los sensores también: <b>bañar</b> con temperatura &gt; 30, <b>dar calor</b> con temperatura &lt; 22, <b>humedecer</b> con humedad del aire &lt; 60 y <b>jugar</b> con sonido &gt; 500.",
    pista: "Haz una ruta corta que pase por todos. En «mi bloque» puedes preguntar por cada necesidad y usarlo con cualquier animal. La comida se recarga en (0, 0). Con «si luz < 400» sabes si ya es de noche.",
  };
});

/* ---------- Reglas ---------- */
const cosasDe = (m) => (m.libre ? Object.entries(FAUNA).filter(([k, a]) => a.bioma === m.bioma && tiene(FAUNA, k)).map(([k, a]) => [k, a.x, a.y]) : m.cosas);
function estadoBioma(m, robot) {
  const cosas = cosasDe(m), nS = cosas.filter(([k, , , d]) => ["escondite", "torre", "nido"].includes(k) || CUIDADOS[d]).length, si = m.todos ? Array(nS).fill(true) : lados(nS), celdas = Array.from({ length: FILAS }, () => Array.from({ length: COLS }, () => ({ t: 0 }))), mapa = celdas.map((f) => f.map(() => ".")), l = [];
  mapa[0][0] = "B";
  for (const [que, x, y, d] of cosas) {
    const q = { t: 0, que }; mapa[y][x] = que; celdas[y][x] = q; l.push(q);
    if (FAUNA[que]) { q.animal = que; q.pide = m.libre || m.ejemplo ? "" : d || "foto"; const k = CUIDADOS[d]; if (k) { const mal = si.shift(), [a, b, cerca] = k.rango; q[k.s] = k.c === ">" ? junto(mal, k.v, a, b, cerca) : junto(!mal, k.v - 1, a, b, cerca); q.pide = mal && !m.ejemplo ? "cuidar" : ""; } if (m.libre) q.sano = (x + y) % 3 ? 0 : 40; }
    if (que === "escondite") { q.sonido = junto(si.shift(), RUIDO, 90, 960, 60); q.animal = d; q.pide = q.sonido > RUIDO ? "foto" : ""; }
    if (que === "torre") { q.humo = junto(si.shift(), HUMO, 40, 960, 60); q.pide = q.humo > HUMO ? "avisar" : ""; }
    if (que === "nido") { q.nivel = junto(si.shift(), LLENO, 120, 940, 60); q.animal = d; q.pide = q.nivel > LLENO ? "proteger" : d ? "foto" : ""; }
    if (que === "bebedero") { q.nivel = azar(220, 420); q.chorro = azar(55, 91); q.golpes = Math.floor((LLENO - q.nivel) / q.chorro) + 1; q.pide = "llenar"; }
  }
  const comida = m.libre ? robot.comida : m.carga || Math.max(cosas.length, 3), e = { bioma: m.bioma, celdas, mapa, f: 0, c: 0, x: 0, y: 0, dron: m.libre ? robot : { ...robot, mover: 1, comida }, comida, turno: 0, cosecha: 0, libre: m.libre, on: {}, cuenta: 0, total: 0, display: "–", mostrado: [], luz: "–", sonido: "–", humo: "–", nivel: "–", temp: "–", aire: "–", visitas: 0 };
  if (m.espera) e.espera = m.espera(l);
  return e;
}
const duerme = (e, a) => !!(e.libre && a.noche && clima(e.turno).luz >= OSCURO);
/* Qué le falta a un animal de la reserva. Dormido no pide nada */
const malB = (q, a) => { const k = CUIDADOS[a.cuida]; return q[k.s] !== undefined && (k.c === ">" ? q[k.s] > k.v : q[k.s] < k.v); };
const falta = (e, q) => { const a = FAUNA[q.animal], z = duerme(e, a); return { come: !z && !(q.t === 2 && e.turno - q.desde < a.turnos), cuida: !z && e.turno >= q.sano }; };
const contento = (e, q) => { const f = falta(e, q); return !f.come && !f.cuida && !duerme(e, FAUNA[q.animal]); };
/* Lo que marca un sensor donde está el robot */
function leerB(e, q, s) {
  const a = FAUNA[q.animal], k = a && CUIDADOS[a.cuida]; if (e.libre) return k && k.s === s && falta(e, q).cuida ? k.mal + (e.c + e.f) % 4 : NORMAL[s];
  return q[s] || NORMAL[s === "sonido" ? "" : s] || 40; /* lejos de todo, el sensor marca casi nada */
}
/* Cuando un animal queda contento del todo llegan visitantes, y cada uno paga su entrada */
function visitar(e, q, antes) { if (!e.libre || antes || !contento(e, q)) return; const v = 1 + Math.round(FAUNA[q.animal].valor / 8); e.visitas += v; e.cosecha += v * PAGA; }
const mayus = (t) => t[0].toUpperCase() + t.slice(1);
function enBioma(e, que, dato, n) {
  if (que === "xy" || que === "xyv") {
    const [x, y] = que === "xy" ? [dato, n] : [e.x, e.y]; if (x < 0 || y < 0 || x >= COLS || y >= FILAS) { e.turno++; return `La posición (${x}, ${y}) está fuera del mapa: x va de 0 a ${COLS - 1}, y va de 0 a ${FILAS - 1}.`; }
    e.turno += Math.max(1, Math.ceil(Math.hypot(x - e.c, y - e.f) * e.dron.mover)); e.c = x; e.f = y; return "";
  }
  if (que === "xyDe") { e.x = dato; e.y = n; return ""; } /* los dos números que recibe «explorar» */
  e.turno++; const q = e.celdas[e.f][e.c], a = FAUNA[q.animal], aqui = `Estás en (${e.c}, ${e.f}).`, listo = () => { q.listo = true; return ""; };
  if (que === "recargar") { if (e.c || e.f) return "La comida se recarga en el campamento, en (0, 0)."; e.comida = e.dron.comida; return ""; }
  if (que === "medir") { e.leido = leer(e, dato); return ""; }
  if (que === "avisar") return q.que !== "torre" ? `Aquí no hay ninguna torre. ${aqui}` : q.humo <= HUMO ? `Aquí el sensor marca ${q.humo}: no hay humo. Sería una falsa alarma.` : listo();
  if (que === "proteger") return q.que !== "nido" ? `Aquí no hay ningún nido. ${aqui}` : q.nivel <= LLENO && !q.listo ? `Aquí el agua marca ${q.nivel}: el nido está a salvo. No hay que molestarlo.` : listo();
  if (que === "bombear") {
    if (q.que !== "bebedero") return `Aquí no hay ningún bebedero. ${aqui}`; q.nivel += q.chorro; e.nivel = q.nivel; q.listo = q.nivel > LLENO;
    return q.nivel > REBOSA ? `El bebedero se derramó: llegó a ${q.nivel}. Hay que parar apenas pase de ${LLENO}.` : "";
  }
  if (q.que === "escondite" && !q.pide) return `Aquí el sensor marca ${q.sonido}: está en silencio, no hay nadie.`;
  if (!a) return `Aquí no hay ningún animal. ${aqui}`;
  if (duerme(e, a)) return `Shhh: ${a.nombre} está durmiendo. Se despierta de noche, en el turno 110.`;
  if (que === "foto") {
    if (q.pide === "proteger" && !q.listo) return `Aquí el agua marca ${q.nivel}: primero hay que proteger el nido.`; if (q.foto) return `Hoy ya le tomaste la foto a ${a.nombre}.`.replace("a el ", "al ");
    q.foto = true; if (e.libre) e.cosecha += a.valor; return q.pide === "foto" ? listo() : "";
  }
  const antes = e.libre && contento(e, q);
  if (que === "cuidar") {
    const k = CUIDADOS[a.cuida], v = leerB(e, q, k.s), t = `el sensor de ${{ temp: "temperatura", aire: "humedad del aire", sonido: "sonido" }[k.s]} marca ${v}`; if (dato !== a.cuida) return `${mayus(a.nombre)} no necesita eso. Lo suyo es: ${k.nombre}.`;
    if (k.c === ">" ? v <= k.v : v >= k.v) return `Aquí ${t}: ${a.nombre} está bien por ahora.`; if (e.libre) { q.sano = e.turno + SANO; e.cosecha += Math.round(a.valor / 3); visitar(e, q, antes); return ""; }
    q[k.s] = NORMAL[k.s]; q.cuidado = true; return q.pide === "cuidar" ? listo() : "";
  }
  if (que === "dar" && dato !== a.come) return `${mayus(a.nombre)} no come ${COMIDAS[dato]}. Su comida es: ${COMIDAS[a.come]}.`;
  if (que === "alimentar" || que === "dar") {
    if (q.t && (!e.libre || e.turno - q.desde < a.turnos)) return `Ya comió ${a.nombre}. ${e.libre ? "Todavía no tiene hambre." : aqui}`; if (!e.comida) return "No queda comida. Vuelve al campamento, en (0, 0), y recarga.";
    e.comida--; q.t = 2; q.desde = e.turno; if (e.libre) { e.cosecha += Math.round(a.valor / 3); visitar(e, q, antes); } return q.pide === "alimentar" ? listo() : "";
  }
  return "Eso no se puede hacer aquí.";
}
