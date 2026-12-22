/* Unidades, ejercicios y reglas de la granja. No depende de la página ni del 3D.
   Mapas: filas de atrás hacia adelante. B base (ahí empieza el dron), . camino, T tierra que hay que sembrar y regar,
   M planta madura que hay que recoger, H planta que hay que medir, D planta que se riega solo si está seca,
   R seca se riega y húmeda ya está madura y se recoge, F farol (LDR y luz), W vivero (DHT11 y ventilador), N tanque (sensor de nivel y bomba),
   y los animales (una letra cada uno, ver ANIMALES) a los que hay que dar comida.
   Todo lo de la tienda: «desde» son las unidades pasadas para que se abra y «precio» lo que cuesta (0: ya viene).
   Para agregar algo: una línea aquí, su ícono en juego.js y su dibujo en granja.js. La suma de precios debe ser mucho
   mayor que lo que se puede ganar, para que cada alumno tenga que escoger (prueba.cjs lo comprueba). */
const CULTIVOS = { /* turnos que tarda en madurar y monedas que da */
  tomate: { nombre: "tomate", turnos: 8, valor: 6, desde: 0, precio: 0 }, zanahoria: { nombre: "zanahoria", turnos: 4, valor: 4, desde: 1, precio: 20 }, maiz: { nombre: "maíz", turnos: 12, valor: 10, desde: 1, precio: 35 },
  girasol: { nombre: "girasol", turnos: 10, valor: 9, desde: 2, precio: 30 }, frutilla: { nombre: "frutilla", turnos: 16, valor: 15, desde: 3, precio: 60 }, calabaza: { nombre: "calabaza", turnos: 26, valor: 24, desde: 4, precio: 80 },
  sandia: { nombre: "sandía", turnos: 32, valor: 27, desde: 5, precio: 140 }, uva: { nombre: "uva", turnos: 20, valor: 17, desde: 6, precio: 170 }, pina: { nombre: "piña", turnos: 40, valor: 42, desde: 7, precio: 220 },
  cacao: { nombre: "cacao", turnos: 50, valor: 48, desde: 8, precio: 260 }, rosa: { nombre: "rosas", turnos: 14, valor: 14, desde: 9, precio: 240 },
};
const ANIMALES = {
  G: { nombre: "las gallinas", da: "huevos", turnos: 6, valor: 4, desde: 1, precio: 40 }, P: { nombre: "los patos", da: "plumas", turnos: 9, valor: 5, desde: 1, precio: 50 },
  O: { nombre: "las ovejas", da: "lana", turnos: 14, valor: 8, desde: 2, precio: 70 }, C: { nombre: "los cerdos", da: "trufas", turnos: 12, valor: 7, desde: 2, precio: 65 },
  V: { nombre: "las vacas", da: "leche", turnos: 20, valor: 11, desde: 3, precio: 95 }, L: { nombre: "las llamas", da: "lana fina", turnos: 23, valor: 12, desde: 3, precio: 105 },
  K: { nombre: "los caballos", da: "abono", turnos: 27, valor: 14, desde: 4, precio: 120 }, A: { nombre: "las abejas", da: "miel", turnos: 32, valor: 18, desde: 4, precio: 140 },
};
const DRONES = { /* mover: turnos que gasta por casilla. Solo cambia en «Mi granja»: en las misiones todos rinden igual */
  semillero: { nombre: "Semillero", texto: "Tu primer dron.", semillas: 8, agua: 8, mover: 1, desde: 0, precio: 0 },
  abejorro: { nombre: "Abejorro", texto: "Carga muchísimo, pero es lento.", semillas: 40, agua: 40, mover: 1.25, desde: 1, precio: 60 },
  nube: { nombre: "Nube", texto: "Con un solo «regar» moja toda la fila.", semillas: 24, agua: 8, mover: 1, ancho: true, desde: 2, precio: 110 },
  colibri: { nombre: "Colibrí", texto: "El doble de rápido, pero carga poco.", semillas: 6, agua: 6, mover: 0.5, desde: 3, precio: 140 },
  halcon: { nombre: "Halcón", texto: "El más veloz, y con buena carga.", semillas: 14, agua: 14, mover: 0.25, desde: 4, precio: 200 },
  condor: { nombre: "Cóndor", texto: "Grande y veloz: el rey de los Andes.", semillas: 40, agua: 40, mover: 0.25, desde: 7, precio: 380 },
  pelicano: { nombre: "Pelícano", texto: "Lleva muchísima agua en el pico.", semillas: 80, agua: 80, mover: 0.5, desde: 8, precio: 320 },
  fragata: { nombre: "Fragata", texto: "Veloz, y moja toda la fila de una vez.", semillas: 40, agua: 20, mover: 0.25, ancho: true, desde: 10, precio: 520 },
};
const MASCOTAS = { perro: { nombre: "Perrito", desde: 0, precio: 0 }, gato: { nombre: "Gatito", desde: 1, precio: 25 }, llama: { nombre: "Llamita", desde: 3, precio: 45 }, cuy: { nombre: "Cuy", desde: 6, precio: 60 }, tortuga: { nombre: "Tortuga", desde: 9, precio: 80 }, oso: { nombre: "Osito de anteojos", desde: 10, precio: 110 } };
const ADORNOS = { espanta: { nombre: "Espantapájaros", desde: 0, precio: 15 }, banderines: { nombre: "Banderines", desde: 1, precio: 20 }, fuente: { nombre: "Fuente", desde: 2, precio: 35 }, faroles: { nombre: "Faroles", desde: 2, precio: 40 }, globo: { nombre: "Globo", desde: 3, precio: 50 }, tractor: { nombre: "Tractor", desde: 4, precio: 90 }, carreta: { nombre: "Carreta", desde: 5, precio: 60 }, focos: { nombre: "Focos de fiesta", desde: 6, precio: 80 }, bote: { nombre: "Bote", desde: 8, precio: 70 }, puesto: { nombre: "Puesto de mercado", desde: 9, precio: 120 } };
const GRANEROS = { rojo: { nombre: "Rojo", color: ["#B8412B", "#8E2E20"], desde: 0, precio: 0 }, azul: { nombre: "Azul", color: ["#3A72A8", "#28527D"], desde: 0, precio: 15 }, amarillo: { nombre: "Amarillo", color: ["#E0A530", "#A87316"], desde: 1, precio: 15 }, morado: { nombre: "Morado", color: ["#7C4F9A", "#573670"], desde: 2, precio: 15 }, verde: { nombre: "Verde", color: ["#4C8A4A", "#33602F"], desde: 5, precio: 20 }, celeste: { nombre: "Celeste", color: ["#5FA9BF", "#3A7C92"], desde: 8, precio: 25 } };
const TIENDA = { dron: DRONES, cultivo: CULTIVOS, animal: ANIMALES, mascota: MASCOTAS, adorno: ADORNOS, granero: GRANEROS };
const DIA = 160;
/* «Mi granja» crece con cada unidad pasada. Las filas sin tierra son de corrales, que ocupan mucho más espacio */
const CAMPOS = [["BTTT"], ["BTTTT", ".TTTT", ".GP"], ["BTTTT", ".TTTT", ".TTTT", ".GPOC"], ["BTTTTTT", ".TTTTTT", ".TTTTTT", ".GPOC", ".VL"], ["BTTTTTT", ".TTTTTT", ".TTTTTT", ".TTTTTT", ".GPOC", ".VLKA"], ["BTTTTTTT", ".TTTTTTT", ".TTTTTTT", ".TTTTTTT", ".GPOC", ".VLKA"]];
const campo = (pasadas) => CAMPOS[Math.min(pasadas, CAMPOS.length - 1)];
const deCorral = (fila) => !fila.some((t) => "TBFWN".includes(t));

/* Se pasa la unidad con los fáciles y el medio; difícil y extremo son opcionales y mezclan varios conceptos.
   Programas: "bloque", "bloque:opción" o [veces, ...bloques] para repetir. */
const NIVELES = { facil: { nombre: "Fácil", monedas: 10 }, media: { nombre: "Medio", monedas: 30 }, dificil: { nombre: "Difícil", monedas: 50, opcional: true }, extrema: { nombre: "Extremo", monedas: 80, opcional: true } };
const SIEMBRA = ["avanzar", "sembrar", "regar"];
/* Cuántas plantas de una fila hay que regar o recoger: lo que debe salir en el display */
const cuentaDe = (que) => (fila) => fila.filter((q) => q.pide === que).length, secasDe = cuentaDe("regar"), madurasDe = cuentaDe("recoger");
const UNIDADES = [{
  concepto: "Secuencia", pregunta: "¿Qué es una secuencia?",
  explica: "Una <b>secuencia</b> es una lista de pasos que se cumplen en orden, de arriba hacia abajo. Como al lavarte los dientes: primero la pasta, después el cepillado. Si cambias el orden, no funciona.",
  aprende: [
    { mapa: ["BTT"], bloques: SIEMBRA, prog: ["avanzar", "sembrar", "regar"], texto: "Un programa es una lista de pasos en orden, como una receta. Toca <b>Iniciar</b> y mira: el bloque que se ilumina es el que el dron está haciendo." },
    { mapa: ["BTT"], bloques: SIEMBRA, prog: ["avanzar", "sembrar", "regar"], texto: "Ahora hazlo crecer. Agrega al final los mismos 3 bloques para trabajar la segunda parcela, y toca <b>Iniciar</b>." },
    { mapa: ["BTT"], bloques: SIEMBRA, prog: ["avanzar", "avanzar", "sembrar", "regar"], texto: "Lee el programa <b>sin correrlo</b>. ¿Qué parcela va a sembrar el dron?", opciones: ["La primera", "La segunda", "Las dos"], buena: 1, porque: "Avanzó dos veces antes de sembrar, así que pasó de largo la primera." },
  ],
  ejercicios: [
    { id: "u1a", nivel: "facil", titulo: "Falta un paso", mapa: ["BTT"], bloques: SIEMBRA, inicial: ["avanzar", "sembrar", "avanzar", "sembrar", "regar"], meta: "Este programa está casi listo, pero una planta se queda sin agua. Agrega el bloque que falta, en su lugar.", pista: "Toca Iniciar y mira qué parcela queda seca. El bloque que falta va justo después de sembrar esa parcela.", logro: "Encontraste el paso que faltaba y su lugar." },
    { id: "u1b", nivel: "facil", titulo: "Todo al revés", mapa: ["BTT"], bloques: SIEMBRA, inicial: ["avanzar", "regar", "sembrar", "avanzar", "regar", "sembrar"], meta: "Alguien desordenó los pasos. Arrastra los bloques para ponerlos en el orden correcto.", pista: "¿Se puede regar algo que todavía no está sembrado? Mueve cada «regar» debajo de su «sembrar».", logro: "Los mismos bloques en otro orden hacen otra cosa." },
    { id: "m1", nivel: "media", titulo: "La primera siembra", mapa: ["BTT.T"], bloques: SIEMBRA, meta: "Siembra y riega las 3 parcelas de tierra.", pista: "En cada parcela el dron hace tres cosas: llega, siembra y riega. Fíjate bien en el camino de piedra: ahí no se siembra, hay que pasar de largo.", logro: "Tu dron siguió los pasos en orden: eso es una secuencia." },
    { id: "u1d", nivel: "dificil", mezcla: "secuencia, direcciones y carga", titulo: "Carga pequeña", mapa: ["TTBTT"], carga: [2, 2], bloques: ["mover", "sembrar", "regar", "recargar"], meta: "Siembra y riega las 4 parcelas. El dron solo carga 2 semillas y 2 de agua: tendrá que volver a la base a recargar.", pista: "Trabaja primero un lado completo. ¿Cuántas casillas hay que volver para llegar a la base? El bloque «mover» te deja elegir la dirección.", logro: "Planificaste la ruta y la carga antes de volar." },
    { id: "u1e", nivel: "extrema", mezcla: "secuencia, ruta, carga, cosecha y animales", titulo: "La vuelta completa", mapa: ["TBM", "T.G"], carga: [1, 1], maximo: 15, bloques: ["mover", "sembrar", "regar", "recargar", "recoger", "alimentar"], meta: "Siembra y riega las 2 parcelas, recoge los tomates maduros y da comida a las gallinas. Carga: 1 semilla y 1 de agua. Caben 15 bloques.", pista: "Dibuja la ruta en un papel antes de programar. Conviene un camino que no pase dos veces por el mismo lugar, salvo la base.", logro: "Una ruta sin vueltas de más: así piensa un ingeniero." },
  ],
}, {
  concepto: "Repetir", pregunta: "¿Qué es repetir?",
  explica: "Un <b>bucle</b> repite los mismos pasos varias veces sin volver a escribirlos. Como subir una grada: no piensas cada paso, dices «sube 10 gradas». El bloque <b>repetir</b> hace todo lo que pongas adentro.",
  aprende: [
    { mapa: ["BTTT"], bloques: [...SIEMBRA, "rep"], prog: [[3, "avanzar", "sembrar"]], texto: "En vez de escribir lo mismo 3 veces, se escribe una vez y se <b>repite</b>. Toca <b>Iniciar</b> y cuenta cuántas veces se ilumina «sembrar»." },
    { mapa: ["BTTTT"], bloques: [...SIEMBRA, "rep"], prog: [[2, "avanzar", "sembrar", "regar"]], texto: "Este bucle solo trabaja 2 parcelas. <b>Cambia el número</b> y mira qué pasa. Prueba también con uno más grande que el campo." },
    { mapa: ["BTTT"], bloques: [...SIEMBRA, "rep"], prog: [[3, "avanzar"], "sembrar"], texto: "Lee el programa <b>sin correrlo</b>. ¿Cuántas parcelas va a sembrar?", opciones: ["Ninguna", "Una", "Tres"], buena: 1, porque: "«Sembrar» está fuera del bucle: se hace una sola vez, al final." },
  ],
  ejercicios: [
    { id: "u2a", nivel: "facil", titulo: "¿Cuántas veces?", mapa: ["BTTTT"], bloques: [...SIEMBRA, "rep"], maximo: 4, inicial: [[2, "avanzar", "sembrar", "regar"]], meta: "El bucle está bien, pero el número no. Corrígelo para trabajar todas las parcelas.", pista: "Cuenta las parcelas de tierra.", logro: "Un solo número cambió todo el trabajo." },
    { id: "u2b", nivel: "facil", titulo: "Se quedó afuera", mapa: ["BTTTT"], bloques: [...SIEMBRA, "rep"], maximo: 4, inicial: [[4, "avanzar", "sembrar"], "regar"], meta: "Se siembran todas, pero solo una recibe agua. Arregla el programa moviendo un bloque.", pista: "Lo que está fuera del bucle se hace una sola vez. ¿Qué bloque debería repetirse también?", logro: "Adentro se repite; afuera se hace una vez." },
    { id: "m2", nivel: "media", titulo: "La fila larga", mapa: ["BTTTTT"], bloques: [...SIEMBRA, "rep"], maximo: 6, meta: "Siembra y riega las 5 parcelas. En la memoria del dron solo caben 6 bloques.", pista: "¿Qué hace el dron en cada parcela? Son siempre los mismos tres pasos. Arrástralos dentro de «repetir» y cuenta cuántas parcelas hay.", logro: "Con pocos bloques hiciste el trabajo de 15: eso es un bucle." },
    { id: "u2d", nivel: "dificil", mezcla: "repetir, direcciones y carga", titulo: "Ida y vuelta", mapa: ["TTTBTTT"], carga: [3, 3], maximo: 12, bloques: ["mover", "sembrar", "regar", "recargar", "rep"], meta: "Siembra y riega las 6 parcelas, a los dos lados de la base. El dron carga 3 y 3. Caben 12 bloques.", pista: "Hay tres trabajos que se repiten: ir sembrando a un lado, volver a la base e ir sembrando al otro lado. Cada uno es un bucle.", logro: "Usaste varios bucles en orden: secuencia y repetición juntas." },
    { id: "u2e", nivel: "extrema", mezcla: "repetir, patrones, cosecha y animales", titulo: "El patrón escondido", mapa: ["BMTMTMTG"], maximo: 8, bloques: [...SIEMBRA, "recoger", "alimentar", "rep"], meta: "Recoge lo maduro, siembra y riega lo vacío, y al final da comida a las gallinas. Solo caben 8 bloques.", pista: "Mira el campo de dos en dos casillas. ¿Qué parte se repite igual tres veces?", logro: "Encontraste el patrón: ese es el secreto de un buen bucle." },
  ],
}, {
  concepto: "Un bucle dentro de otro", pregunta: "¿Qué es un bucle dentro de otro?",
  explica: "Un bucle puede ir <b>dentro de otro</b>. Como un reloj: el minutero da toda la vuelta (60 minutos) por cada hora que avanza. Aquí, por cada fila, el dron recorre todas sus parcelas.",
  aprende: [
    { mapa: ["BMMM", ".MMM"], bloques: ["avanzar", "fila", "recoger", "rep"], prog: [[2, [3, "avanzar", "recoger"], "fila"]], texto: "El bucle de adentro recorre <b>una fila</b>. El de afuera lo repite <b>en cada fila</b>. Toca <b>Iniciar</b> y mira cuál se ilumina." },
    { mapa: ["BMMM", ".MMM", ".MMM"], bloques: ["avanzar", "fila", "recoger", "rep"], prog: [[1, [3, "avanzar", "recoger"], "fila"]], texto: "Aquí hay 3 filas, pero el programa solo hace una. ¿Cuál de los dos números hay que <b>cambiar</b>? Pruébalo." },
    { mapa: ["BTTT", ".TTT"], bloques: ["avanzar", "fila", "sembrar", "rep"], prog: [[2, [3, "avanzar", "sembrar"], "fila"]], texto: "Lee el programa <b>sin correrlo</b>. ¿Cuántas veces va a sembrar en total?", opciones: ["3", "5", "6"], buena: 2, porque: "Siembra 3 veces en cada vuelta y da 2 vueltas: 2 × 3 = 6." },
  ],
  ejercicios: [
    { id: "u3a", nivel: "facil", titulo: "Dos números", mapa: ["BMMMM", ".MMMM"], bloques: ["avanzar", "fila", "recoger", "rep"], maximo: 5, inicial: [[1, [1, "avanzar", "recoger"], "fila"]], meta: "Faltan los dos números. Ponlos para recoger todos los tomates.", pista: "El de afuera cuenta filas. El de adentro cuenta plantas en cada fila.", logro: "Afuera las filas, adentro las plantas." },
    { id: "u3b", nivel: "facil", titulo: "No cambia de fila", mapa: ["BMMM", ".MMM", ".MMM"], bloques: ["avanzar", "fila", "recoger", "rep"], maximo: 5, inicial: [[3, [3, "avanzar", "recoger"]], "fila"], meta: "El dron termina la primera fila y se choca con el borde. Mueve un solo bloque para arreglarlo.", pista: "¿Cuándo debe cambiar de fila: al terminar todo, o al terminar cada fila?", logro: "Cada bloque debe ir en el bucle que le toca." },
    { id: "m3", nivel: "media", titulo: "El campo completo", mapa: ["BTTTT", ".TTTT", ".TTTT"], bloques: ["avanzar", "fila", "sembrar", "regar", "rep"], maximo: 7, meta: "Siembra y riega las 3 filas. En la memoria del dron solo caben 7 bloques.", pista: "Primero arma el bucle que hace una fila de 4 parcelas. Después piensa: ¿cuántas filas hay? Mete ese bucle, junto con «siguiente fila», dentro de otro «repetir».", logro: "Pocos bloques, 12 parcelas: un bucle dentro de otro." },
    { id: "u3d", nivel: "dificil", mezcla: "bucles anidados, carga y animales", titulo: "Tres filas, tres corrales", mapa: ["BTTTG", "BTTTO", "BTTTV"], carga: [3, 3], maximo: 9, bloques: ["avanzar", "fila", "sembrar", "regar", "recargar", "alimentar", "rep"], meta: "En cada fila: siembra, riega y da comida al animal del final. Hay una base por fila y el dron carga 3 y 3. Caben 9 bloques.", pista: "Escribe con palabras todo lo que pasa en una fila, desde que sale de la base. Eso va dentro del bucle de afuera.", logro: "Combinaste bucles, carga y animales en un solo programa." },
    { id: "u3e", nivel: "extrema", mezcla: "bucles anidados, patrones, carga, cosecha y animales", titulo: "La gran jornada", mapa: ["BMTMTG", "BMTMTO", "BMTMTV"], carga: [2, 2], maximo: 11, bloques: ["avanzar", "fila", "sembrar", "regar", "recoger", "recargar", "alimentar", "rep"], meta: "Recoge lo maduro, siembra y riega lo vacío, y da comida a los animales en las 3 filas. Carga: 2 y 2. Caben 11 bloques.", pista: "Dentro de cada fila hay un patrón de dos casillas que se repite. Resuelve primero una sola fila y después repítela.", logro: "Una jornada entera en un programa pequeño. ¡Nivel experto!" },
  ],
}, {
  concepto: "Leer un sensor", pregunta: "¿Qué es un sensor?",
  explica: "Un <b>sensor</b> le cuenta al Arduino cómo está el mundo, con un número. Como el termómetro cuando tienes fiebre. El de humedad da un número entre 0 y 1023: aquí, <b>mientras más alto, más seca está la tierra</b>.",
  aprende: [
    { mapa: ["BHHH"], bloques: ["avanzar", "medir", "rep"], prog: ["avanzar", "medir"], texto: "El dron baja la sonda y el Arduino recibe un número. Toca <b>Iniciar</b> y búscalo en el <b>monitor serie</b>. Córrelo otra vez: el número cambia." },
    { mapa: ["BHHH"], bloques: ["avanzar", "medir", "rep"], prog: ["avanzar", "medir"], texto: "Agrega bloques para medir también las otras 2 plantas. Los números salen <b>en el mismo orden</b> en que mides." },
    { mapa: ["BHH"], hs: [310, 890], bloques: ["avanzar", "medir", "rep"], prog: [[2, "avanzar", "medir"]], texto: "La primera planta va a marcar <b>310</b> y la segunda <b>890</b>. ¿Cuál tiene más sed?", opciones: ["La primera", "La segunda", "Igual"], buena: 1, porque: "En este sensor, mientras más alto el número, más seca está la tierra." },
  ],
  ejercicios: [
    { id: "u4a", nivel: "facil", titulo: "Falta medir", mapa: ["BHH"], bloques: ["avanzar", "medir"], inicial: ["avanzar", "medir", "avanzar"], meta: "El dron visita 2 plantas, pero solo mide una. Completa el programa y escribe el número de la más seca.", pista: "El dron llega a la segunda planta y no hace nada. ¿Qué bloque falta?", logro: "Dos números bastan para comparar." },
    { id: "u4b", nivel: "facil", titulo: "Mide en mal lugar", mapa: ["BHHH"], bloques: ["avanzar", "medir", "rep"], maximo: 4, inicial: [[3, "medir", "avanzar"]], meta: "Este programa mide antes de llegar a la tierra. Arréglalo y escribe el número de la más seca.", pista: "Primero hay que llegar y después medir. Cambia el orden dentro del bucle.", logro: "Un sensor solo sirve si está en el lugar correcto." },
    { id: "m4", nivel: "media", titulo: "¿Quién tiene sed?", mapa: ["BHHHH"], bloques: ["avanzar", "medir", "rep"], meta: "Una de las 4 plantas tiene más sed que las otras. Mide la tierra de todas y encuentra el número de la más seca.", pista: "A simple vista todas se ven iguales: solo el número lo dice. El dron tiene que llegar a cada planta y medir. Compara los números y busca el más alto.", logro: "Leíste un sensor y entendiste su número. ¡Esa planta ya tiene agua!" },
    { id: "u4d", nivel: "dificil", mezcla: "sensor y bucles anidados", titulo: "La más mojada", humeda: true, mapa: ["BHHHH", ".HHHH", ".HHHH"], bloques: ["avanzar", "fila", "medir", "rep"], maximo: 5, meta: "Mide las 12 plantas con solo 5 bloques. Esta vez busca la más <b>húmeda</b>: se está ahogando.", pista: "Es el mismo recorrido de «El campo completo», pero midiendo. Y cuidado con la pregunta: ¿la más húmeda tiene el número más alto o el más bajo?", logro: "Recorriste 12 sensores y leíste los números al revés." },
    { id: "u4e", nivel: "extrema", mezcla: "sensor, bucles, ruta y poca agua", titulo: "Agua para tres", fijas: true, mapa: ["BDDDD", ".DDDD"], carga: [0, 3], bloques: ["mover", "fila", "medir", "regar", "rep"], meta: "Solo 3 de las 8 plantas están secas (más de 700) y el dron solo lleva agua para 3. Haz un programa para medir y, con esos números, otro para regar solo esas 3.", pista: "Son dos programas. Con el primero anota en un papel el número de cada planta: no cambian mientras no te equivoques. Con el segundo ve solo a las que pasan de 700.", logro: "Mediste, pensaste y actuaste. En la próxima unidad el dron decidirá solo." },
  ],
}, {
  concepto: "Si: decidir", pregunta: "¿Qué hace el bloque «si»?",
  explica: "Con <b>si</b> el programa hace una pregunta. Si la respuesta es sí, hace lo que está adentro; si es no, se lo salta. Como: <b>si</b> llueve, llevo paraguas. El signo <b>&gt;</b> quiere decir «más que» y <b>&lt;</b> quiere decir «menos que».",
  aprende: [
    { mapa: ["BDD"], hs: [310, 890], bloques: ["avanzar", "medir", "regar", "rep", "si"], prog: [[2, "avanzar", "medir", ["si:humedad>700", "regar"]]], texto: "Ahora el dron mide y <b>decide solo</b>: riega si el número pasa de 700. Toca <b>Iniciar</b> y mira la respuesta que sale abajo en cada planta." },
    { mapa: ["BDDD"], hs: [820, 450, 910], bloques: ["avanzar", "regar", "rep", "si"], prog: [[3, "avanzar", ["si:humedad>950", "regar"]]], texto: "Con el número 950 nadie recibe agua. Las plantas marcan 820, 450 y 910. <b>Cambia el 950</b> hasta que rieguen las dos secas, y solo ellas." },
    { mapa: ["BDDD"], hs: [750, 300, 810], bloques: ["avanzar", "regar", "rep", "si"], prog: [[3, "avanzar", ["si:humedad>700", "regar"]]], texto: "Las plantas marcan <b>750, 300 y 810</b>. Lee el programa <b>sin correrlo</b>. ¿Cuántas va a regar?", opciones: ["Una", "Dos", "Tres"], buena: 1, porque: "750 y 810 pasan de 700. Con 300 la respuesta es no, y se salta el riego." },
  ],
  ejercicios: [
    { id: "u5a", nivel: "facil", titulo: "El número límite", mapa: ["BDDDD"], bloques: ["avanzar", "regar", "rep", "si"], maximo: 4, inicial: [[4, "avanzar", ["si:humedad>100", "regar"]]], meta: "Una planta tiene sed cuando marca <b>más de 700</b>. Este programa riega también a las que no tienen sed. Corrige el número.", pista: "¿Qué plantas pasan de 100? Casi todas. El límite tiene que separar las secas de las húmedas.", logro: "El límite es lo que separa el sí del no." },
    { id: "u5b", nivel: "facil", titulo: "Comparación al revés", mapa: ["BDDDD"], bloques: ["avanzar", "regar", "rep", "si"], maximo: 4, inicial: [[4, "avanzar", ["si:humedad<700", "regar"]]], meta: "El número está bien, pero el dron quiere regar a las plantas equivocadas. Cambia una sola cosa. Tienen sed las que marcan más de 700.", pista: "Lee en voz alta: «si la humedad es menos que 700». ¿Esas son las secas?", logro: "Más que y menos que: un signo cambia toda la decisión." },
    { id: "m5", nivel: "media", titulo: "Riego automático", mapa: ["BDDDDDD"], bloques: ["avanzar", "medir", "regar", "rep", "si"], maximo: 5, meta: "Riega solo las plantas que marcan <b>más de 700</b>. Los números cambian en cada intento, así que el dron tiene que decidir. Caben 5 bloques.", pista: "En cada planta pasa lo mismo: llegar y preguntar. ¿Qué bloque va dentro del «si»? ¿Y qué va dentro de «repetir»?", logro: "Tu dron decide solo. Así funciona el riego automático de verdad." },
    { id: "u5d", nivel: "dificil", mezcla: "si, bucles anidados y carga", titulo: "Ni una gota de más", mapa: ["BDDD", "BDDD", "BDDD"], carga: [0, 3], maximo: 7, bloques: ["avanzar", "fila", "regar", "recargar", "rep", "si"], meta: "Riega solo las plantas secas (más de 700) de las 3 filas. El dron carga agua para 3 y hay una base al comienzo de cada fila. Caben 7 bloques.", pista: "En el peor caso, las 3 plantas de una fila están secas. ¿Cuándo conviene recargar? Arma primero una sola fila.", logro: "Juntaste decisión, bucles y carga." },
    { id: "u5e", nivel: "extrema", mezcla: "si, patrones, bucles anidados, carga, cosecha y animales", titulo: "La ronda inteligente", mapa: ["BDMDMG", "BDMDMO", "BDMDMV"], carga: [0, 2], maximo: 11, bloques: ["avanzar", "fila", "regar", "recoger", "recargar", "alimentar", "rep", "si"], meta: "En cada fila: riega las plantas con sed (más de 700), recoge las maduras y da comida al animal. Carga: agua para 2. Caben 11 bloques.", pista: "Mira la fila de dos en dos casillas. En una hay que preguntar; en la otra siempre se recoge.", logro: "Un programa que se adapta solo a cada día. ¡Nivel experto!" },
  ],
}, {
  concepto: "Si… si no: dos caminos", pregunta: "¿Para qué sirve el «si no»?",
  explica: "Con <b>si… si no</b> siempre se hace uno de los dos caminos, nunca los dos. Como: <b>si</b> es de noche, prendo la luz; <b>si no</b>, la apago. La luz se mide con un <b>LDR</b>: aquí, <b>mientras más bajo el número, más oscuro está</b>.",
  aprende: [
    { mapa: ["BFFF"], luces: [120, 880, 260], bloques: ["avanzar", "medirLuz", "rep"], prog: [[3, "avanzar", "medirLuz"]], texto: "Primero mira los números. El <b>LDR</b> mide la luz: bajo el toldo está oscuro y afuera hay claridad. Toca <b>Iniciar</b> y compáralos en el monitor serie." },
    { mapa: ["BFF"], luces: [180, 850], bloques: ["avanzar", "encender", "apagar", "rep", "sino"], prog: [[2, "avanzar", ["sino:luz<400", ["encender:luz"], ["apagar:luz"]]]], texto: "Hay <b>dos caminos</b>. Si hay menos de 400 de luz, enciende. Si no, apaga. Toca <b>Iniciar</b> y mira cuál se ilumina en cada farol." },
    { mapa: ["BFFF"], luces: [180, 850, 520], bloques: ["avanzar", "encender", "apagar", "rep", "sino"], prog: [[3, "avanzar", ["sino:luz<400", ["encender:luz"], ["apagar:luz"]]]], texto: "Los faroles marcan 180, 850 y 520. <b>Cambia el 400</b> para que también se encienda el de 520. Después intercambia los caminos y mira qué pasa." },
    { mapa: ["BFFF"], luces: [900, 120, 850], bloques: ["avanzar", "encender", "apagar", "rep", "sino"], prog: [[3, "avanzar", ["sino:luz<400", ["encender:luz"], ["apagar:luz"]]]], texto: "Los faroles marcan <b>900, 120 y 850</b>. Lee el programa <b>sin correrlo</b>. ¿Cuántas luces va a apagar?", opciones: ["Una", "Dos", "Tres"], buena: 1, porque: "900 y 850 no son menos que 400: van por el camino del «si no»." },
  ],
  ejercicios: [
    { id: "u6a", nivel: "facil", titulo: "Falta un camino", mapa: ["BFFFF"], bloques: ["avanzar", "encender", "apagar", "rep", "sino"], maximo: 5, inicial: [[4, "avanzar", ["sino:luz<400", ["encender:luz"], []]]], meta: "Donde está oscuro (<b>menos de 400</b>) la luz se enciende, pero donde hay claridad se quedó prendida gastando energía. Completa el «si no».", pista: "El camino de abajo está vacío. ¿Qué hay que hacer con la luz cuando ya hay claridad?", logro: "Cada caso tiene su camino." },
    { id: "u6b", nivel: "facil", titulo: "Caminos cambiados", mapa: ["BFFFF"], bloques: ["avanzar", "encender", "apagar", "rep", "sino"], maximo: 5, inicial: [[4, "avanzar", ["sino:luz<400", ["apagar:luz"], ["encender:luz"]]]], meta: "Este programa hace todo al contrario: apaga en lo oscuro y enciende en lo claro. Arréglalo. Está oscuro con <b>menos de 400</b>.", pista: "Hay dos formas de arreglarlo: mover los bloques de camino, o cambiar algo de la pregunta.", logro: "Encontraste el error. Y había más de una forma de arreglarlo." },
    { id: "m6", nivel: "media", titulo: "Luces del granero", mapa: ["BFFFFFF"], bloques: ["avanzar", "medirLuz", "encender", "apagar", "rep", "sino"], maximo: 6, meta: "Deja encendidas solo las luces de los lugares oscuros (<b>menos de 400</b>) y apagadas las demás. Todo cambia en cada intento. Caben 6 bloques.", pista: "En cada farol siempre se hace una de dos cosas. Arma el «si… si no» para un farol y después repítelo.", logro: "Así funcionan las luces de la calle: se prenden solas al anochecer." },
    { id: "u6d", nivel: "dificil", mezcla: "si no, sensor de humedad y bucles anidados", titulo: "Riega o recoge", mapa: ["BRRRR", ".RRRR", ".RRRR"], maximo: 7, bloques: ["avanzar", "fila", "regar", "recoger", "rep", "sino"], meta: "Las plantas que marcan <b>más de 700</b> tienen sed: riégalas. Las otras ya bebieron y están maduras: recógelas. Son 12 y caben 7 bloques.", pista: "En cada planta hay dos caminos posibles y nunca se hacen los dos. Es el mismo bloque de los faroles, con otro sensor.", logro: "La misma idea sirve con cualquier sensor." },
    { id: "u6e", nivel: "extrema", mezcla: "dos sensores, dos «si no», bucles anidados, carga y animales", titulo: "Turno de noche", mapa: ["BRFRFG", "BRFRFO", "BRFRFV"], carga: [0, 2], maximo: 14, bloques: ["avanzar", "fila", "regar", "recoger", "encender", "apagar", "recargar", "alimentar", "rep", "sino"], meta: "En las 3 filas: riega las secas (<b>más de 700</b>) y recoge las otras; enciende la luz donde esté oscuro (<b>menos de 400</b>) y apágala donde no; y da comida a los animales. Carga: agua para 2. Caben 14 bloques.", pista: "Son dos decisiones distintas, una para cada tipo de casilla. Haz funcionar una pareja planta y farol antes de repetir.", logro: "Dos sensores y dos decisiones en un solo programa. ¡Impresionante!" },
  ],
}, {
  concepto: "Y, o, no", pregunta: "¿Cuándo uso «y», «o» y «no»?",
  explica: "A veces una pregunta no alcanza. Con <b>y</b> se tienen que cumplir las dos cosas: si tengo pan <b>y</b> queso, hago un sánduche. Con <b>o</b> basta una: si hay bus <b>o</b> taxi, llego. Con <b>no es</b> la respuesta se da la vuelta. El <b>DHT11</b> da dos números: temperatura y humedad del aire.",
  aprende: [
    { mapa: ["BWW"], aires: [[34, 82], [22, 45]], bloques: ["avanzar", "medirAire", "rep"], prog: [[2, "avanzar", "medirAire:temp", "medirAire:aire"]], texto: "Primero mira los números. El <b>DHT11</b> mide dos cosas: temperatura en grados y humedad del aire de 0 a 100. Toca <b>Iniciar</b>: salen dos números por vivero." },
    { mapa: ["BWWW"], aires: [[34, 82], [35, 45], [22, 50]], bloques: ["avanzar", "encender", "apagar", "rep", "siy"], prog: [[3, "avanzar", ["siy:temp>30&aire>70", ["encender:ventilador"], ["apagar:ventilador"]]]], texto: "Con <b>y</b> tienen que cumplirse las dos. Toca <b>Iniciar</b> y cuenta cuántos ventiladores giran. Después cambia la <b>y</b> por <b>o</b> y corre otra vez." },
    { mapa: ["BWWW"], aires: [[34, 82], [35, 45], [22, 50]], bloques: ["avanzar", "encender", "apagar", "rep", "siy"], prog: [[3, "avanzar", ["siy:temp>30&!aire>70", ["encender:ventilador"], ["apagar:ventilador"]]]], texto: "<b>No es</b> da la vuelta a la respuesta: aquí enciende si hace calor y el aire <b>no es</b> muy húmedo. Toca <b>Iniciar</b> y mira cuál gira ahora." },
    { mapa: ["BWWW"], aires: [[33, 40], [25, 85], [36, 90]], bloques: ["avanzar", "encender", "apagar", "rep", "siy"], prog: [[3, "avanzar", ["siy:temp>30|aire>70", ["encender:ventilador"], ["apagar:ventilador"]]]], texto: "Los viveros marcan <b>33° y 40</b>, <b>25° y 85</b>, <b>36° y 90</b>. Lee el programa <b>sin correrlo</b>. ¿Cuántos ventiladores va a encender?", opciones: ["Uno", "Dos", "Tres"], buena: 2, porque: "Con «o» basta que se cumpla una, y en los tres se cumple por lo menos una." },
  ],
  ejercicios: [
    { id: "u7a", nivel: "facil", titulo: "Con una basta", mapa: ["BWWWW"], regla: (t, a) => t > 30 || a > 70, bloques: ["avanzar", "encender", "apagar", "rep", "siy"], maximo: 5, inicial: [[4, "avanzar", ["siy:temp>30&aire>70", ["encender:ventilador"], ["apagar:ventilador"]]]], meta: "Las frutillas se enferman con calor (<b>más de 30</b>) y también con aire húmedo (<b>más de 70</b>). Con uno solo de los dos ya hay que ventilar. Corrige la pregunta.", pista: "Un vivero caliente pero seco también necesita aire. ¿Se cumplen ahí las dos cosas, o solo una?", logro: "Una palabra de una sola letra cambió todo." },
    { id: "u7b", nivel: "facil", titulo: "Las orquídeas aguantan", mapa: ["BWWWW"], regla: (t, a) => t > 30 && a > 70, bloques: ["avanzar", "encender", "apagar", "rep", "siy"], maximo: 5, inicial: [[4, "avanzar", ["siy:temp>30|aire>70", ["encender:ventilador"], ["apagar:ventilador"]]]], meta: "Las orquídeas aguantan el calor y aguantan la humedad, pero no las dos cosas <b>a la vez</b> (más de 30 grados y más de 70 de humedad). El ventilador se enciende demasiado: arréglalo.", pista: "«A la vez» quiere decir que tienen que cumplirse las dos.", logro: "Ahora solo ventila cuando de verdad hace falta." },
    { id: "m7", nivel: "media", titulo: "El invernadero", mapa: ["BWWWWWW"], regla: (t, a) => t > 30 && !(a > 70), bloques: ["avanzar", "medirAire", "encender", "apagar", "rep", "siy"], maximo: 6, meta: "Este ventilador solo refresca con aire seco. Enciéndelo donde haga calor (<b>más de 30</b>) pero el aire <b>no</b> pase de <b>70</b>, y apágalo en los demás. Caben 6 bloques.", pista: "Son dos preguntas y las dos importan. La segunda dice que el aire «no» pasa de 70: busca «no es» en el bloque.", logro: "Uniste dos preguntas en una sola decisión." },
    { id: "u7d", nivel: "dificil", mezcla: "y / o, si no, dos sensores y bucles anidados", titulo: "Aire y luz", mapa: ["BWFWF", ".WFWF"], regla: (t, a) => t > 30 && a > 70, maximo: 11, bloques: ["avanzar", "fila", "encender", "apagar", "rep", "sino", "siy"], meta: "Ventilador encendido solo con calor (<b>más de 30</b>) y humedad (<b>más de 70</b>) a la vez. Luz encendida solo donde esté oscuro (<b>menos de 400</b>). Lo demás, apagado. Caben 11 bloques.", pista: "Cada casilla tiene su aparato: fíjate en la lista de «encender» y «apagar». Resuelve un vivero y un farol, y después repite.", logro: "Dos aparatos, tres medidas y un solo programa." },
    { id: "u7e", nivel: "extrema", mezcla: "todo: si, si no, y / o, tres sensores, bucle, carga y animales", titulo: "La granja inteligente", mapa: ["BDWRFG", "BDWRFO", "BDWRFV"], regla: (t, a) => t > 30 || a > 70, carga: [0, 2], maximo: 20, bloques: ["avanzar", "fila", "regar", "recoger", "encender", "apagar", "recargar", "alimentar", "rep", "si", "sino", "siy"], meta: "En cada fila, en orden: riega la planta solo si tiene sed (<b>más de 700</b>); ventila si hay calor (<b>más de 30</b>) o humedad (<b>más de 70</b>); riega la otra planta si está seca o recógela si no; luz solo si está oscuro (<b>menos de 400</b>); y comida al animal. Agua para 2. Caben 20 bloques.", pista: "No es difícil, es largo. Haz una casilla, pruébala, y recién entonces agrega la siguiente. Al final mételo todo en un «repetir».", logro: "Programaste una granja que se cuida sola. ¡Eres ingeniero de verdad!" },
  ],
}, {
  concepto: "Repetir hasta que", pregunta: "¿Cuándo uso «repetir hasta»?",
  explica: "<b>Repetir</b> sirve cuando sabes cuántas veces. <b>Repetir hasta</b> sirve cuando no lo sabes: sigue hasta que la respuesta sea sí. Como llenar un vaso: no cuentas las gotas, paras cuando está lleno. El <b>sensor de nivel</b> da un número: mientras más agua, más alto.",
  aprende: [
    { mapa: ["BN"], bloques: ["avanzar", "medirNivel", "bombear", "hasta"], prog: ["avanzar", "medirNivel", "bombear", "medirNivel", "bombear", "medirNivel"], texto: "Primero mira los números. Cada <b>bombear</b> echa un chorro de agua al tanque y el <b>sensor de nivel</b> sube. Toca <b>Iniciar</b>: ningún chorro es igual a otro." },
    { mapa: ["BN"], bloques: ["avanzar", "bombear", "hasta"], prog: ["avanzar", ["hasta:nivel>600", "bombear"]], texto: "¿Cuántos chorros hacen falta? No se sabe. Por eso se bombea <b>hasta que</b> el nivel pase de 600. Córrelo dos veces y cuenta los chorros. Después prueba con 300." },
    { mapa: ["BFFFFF"], luces: [850, 790, 900, 150, 820], bloques: ["avanzar", "encender", "hasta"], prog: [["hasta:luz<400", "avanzar"], "encender:luz"], texto: "También sirve para <b>buscar</b>. El dron avanza hasta que encuentra el lugar oscuro, y solo ahí enciende. Toca <b>Iniciar</b> y mira la pregunta en cada farol." },
    { mapa: ["BN"], niveles: [200], chorro: 100, bloques: ["avanzar", "bombear", "hasta"], prog: ["avanzar", ["hasta:nivel>450", "bombear"]], texto: "El tanque marca <b>200</b> y aquí cada chorro suma <b>100</b>. Lee el programa <b>sin correrlo</b>. ¿Cuántas veces va a bombear?", opciones: ["Dos", "Tres", "Cuatro"], buena: 1, porque: "300, 400, 500. Con 500 ya pasa de 450 y el bucle se detiene." },
  ],
  ejercicios: [
    { id: "u8a", nivel: "facil", titulo: "¿Hasta cuándo?", mapa: ["BN"], bloques: ["avanzar", "bombear", "hasta"], maximo: 4, inicial: ["avanzar", ["hasta:nivel>100", "bombear"]], meta: "El tanque está lleno cuando marca <b>más de 600</b>. Este programa se detiene antes de empezar. Corrige la pregunta. Si pasa de 750, se derrama.", pista: "Mira cuánto marca el tanque al llegar. ¿Ya es más que 100? Entonces el bucle cree que terminó.", logro: "La pregunta del bucle decide cuándo parar." },
    { id: "u8b", nivel: "facil", titulo: "Nunca se detiene", mapa: ["BNN"], bloques: ["avanzar", "bombear", "rep", "hasta"], maximo: 5, inicial: [[2, "avanzar", ["hasta:nivel>600"], "bombear"]], meta: "Este programa se queda dando vueltas sin hacer nada. Mueve <b>un bloque</b> para que llene los 2 tanques (<b>más de 600</b>).", pista: "¿Qué hay adentro de «repetir hasta»? Si adentro no cambia el agua, la respuesta será «no» para siempre.", logro: "Adentro del bucle algo tiene que cambiar. Si no, nunca termina." },
    { id: "m8", nivel: "media", titulo: "Llenar el tanque", mapa: ["BNNNN"], bloques: ["avanzar", "medirNivel", "bombear", "rep", "hasta"], maximo: 5, meta: "Llena los 4 tanques: <b>más de 600</b>, pero sin pasar de 750. Cada tanque empieza con agua distinta y los chorros no son iguales. Caben 5 bloques.", pista: "Haz funcionar un solo tanque: llegar y bombear hasta que esté lleno. Después mete todo eso en un «repetir».", logro: "Así trabaja la bomba de una cisterna de verdad." },
    { id: "u8d", nivel: "dificil", mezcla: "repetir hasta, repetir, sensor de luz y filas", titulo: "En busca de la sombra", unaOscura: true, mapa: ["BFFFFF", ".FFFFF", ".FFFFF"], maximo: 6, bloques: ["avanzar", "fila", "encender", "rep", "hasta"], meta: "En cada fila hay <b>un solo</b> farol a oscuras (<b>menos de 400</b>) y nunca está en el mismo lugar. Encuéntralo y enciéndelo en las 3 filas. Caben 6 bloques.", pista: "No sabes cuántas casillas avanzar, pero sí sabes cuándo parar. Resuelve una fila y después repítela.", logro: "Tu dron ya sabe buscar." },
    { id: "u8e", nivel: "extrema", mezcla: "dos «repetir hasta», dos sensores, bucles, bomba y animales", titulo: "La ronda del agua", unaOscura: true, mapa: ["BFFFFNG", "BFFFFNO", "BFFFFNV"], maximo: 12, bloques: ["avanzar", "fila", "encender", "bombear", "alimentar", "rep", "hasta"], meta: "En cada fila: busca el único farol a oscuras (<b>menos de 400</b>) y enciéndelo; llega al tanque, llénalo (<b>más de 600</b>) y da comida al animal. Caben 12 bloques.", pista: "Cuando enciendes el farol no sabes a qué distancia quedó el tanque. Donde no hay tanque el nivel marca 0: eso también sirve para buscar.", logro: "Buscar, llenar y cuidar, sin contar un solo paso." },
  ],
}, {
  concepto: "Variables: guardar y contar", pregunta: "¿Qué es una variable?",
  explica: "Una <b>variable</b> es una cajita con nombre que guarda un número. Con <b>poner</b> le das un valor y con <b>sumar</b> le agregas. Como el marcador de un partido: empieza en 0 y sube 1 con cada gol. El <b>display de 7 segmentos</b> te enseña lo que hay guardado.",
  aprende: [
    { mapa: ["BMMM"], bloques: ["avanzar", "recoger", "poner", "sumar", "mostrar", "rep"], prog: ["poner:cuenta:0", [3, "avanzar", "recoger", "sumar:cuenta:1"], "mostrar:cuenta"], texto: "La cajita se llama <b>cuenta</b>. Empieza en 0 y sube 1 cada vez que recoge. Toca <b>Iniciar</b> y mira cómo cambia arriba. Al final sale en el <b>display</b>." },
    { mapa: ["BMMM"], bloques: ["avanzar", "recoger", "poner", "sumar", "mostrar", "rep"], prog: ["poner:cuenta:0", [3, "avanzar", "recoger", "sumar:cuenta:2"], "mostrar:cuenta"], texto: "Ahora cada planta vale 2. <b>Cambia los números</b> de «poner» y de «sumar», y trata de adivinar qué saldrá en el display antes de tocar <b>Iniciar</b>." },
    { mapa: ["BMMMMM"], bloques: ["avanzar", "recoger", "poner", "sumar", "hasta"], prog: ["poner:cuenta:0", ["hasta:cuenta>2", "avanzar", "recoger", "sumar:cuenta:1"]], texto: "Una variable también sirve para <b>preguntar</b>. Aquí el dron recoge hasta que la cuenta pasa de 2, y deja las demás. Cámbialo para que recoja 4." },
    { mapa: ["BMMM"], bloques: ["avanzar", "recoger", "poner", "sumar", "mostrar", "rep"], prog: ["poner:cuenta:1", [3, "avanzar", "recoger", "sumar:cuenta:2"], "mostrar:cuenta"], texto: "Lee el programa <b>sin correrlo</b>. Fíjate en qué número empieza. ¿Qué va a salir en el display?", opciones: ["3", "6", "7"], buena: 2, porque: "Empieza en 1 y suma 2 tres veces: 1 + 2 + 2 + 2 = 7." },
  ],
  ejercicios: [
    { id: "u9a", nivel: "facil", titulo: "Solo contó una", mapa: ["BDDDDD"], espera: (fs) => fs.map(secasDe), bloques: ["avanzar", "regar", "poner", "sumar", "mostrar", "rep", "si"], maximo: 7, inicial: ["poner:cuenta:0", [5, "avanzar", ["si:humedad>700", "regar"]], "sumar:cuenta:1", "mostrar:cuenta"], meta: "El dron riega las plantas con sed (<b>más de 700</b>) y al final debe mostrar <b>cuántas regó</b>. Siempre muestra 1. Mueve un bloque.", pista: "¿Cuándo hay que sumar 1: al final de todo, o cada vez que riega?", logro: "Se suma en el mismo lugar donde pasa lo que quieres contar." },
    { id: "u9b", nivel: "facil", titulo: "Empezar de cero", mapa: ["BDDD", ".DDD", ".DDD"], espera: (fs) => fs.map(secasDe), bloques: ["avanzar", "fila", "regar", "poner", "sumar", "mostrar", "rep", "si"], maximo: 9, inicial: ["poner:cuenta:0", [3, [3, "avanzar", ["si:humedad>700", "regar", "sumar:cuenta:1"]], "mostrar:cuenta", "fila"]], meta: "Al terminar <b>cada fila</b> el display debe mostrar cuántas regó en esa fila. La primera sale bien, pero las otras no. Mueve un bloque.", pista: "En la segunda fila la cajita todavía guarda lo de la primera. ¿Dónde hay que volver a ponerla en 0?", logro: "Una cuenta nueva siempre empieza en cero." },
    { id: "m9", nivel: "media", titulo: "Canastas para el mercado", mapa: ["BRRRRRR"], espera: (fs) => fs.map(madurasDe), bloques: ["avanzar", "regar", "recoger", "poner", "sumar", "mostrar", "rep", "sino"], maximo: 8, meta: "Riega las plantas secas (<b>más de 700</b>) y recoge las otras, que ya están maduras. Al final muestra en el display <b>cuántas recogiste</b>. Caben 8 bloques.", pista: "Primero haz que riegue o recoja, como en la unidad 6. Cuando funcione, agrega la cuenta: ¿en cuál de los dos caminos se suma?", logro: "Tu programa ya recuerda cosas. Eso es una variable." },
    { id: "u9d", nivel: "dificil", mezcla: "variable, repetir hasta, si y sensor", titulo: "Pedido de tres", pedido: 3, mapa: ["BRRRRRRRR"], bloques: ["avanzar", "recoger", "poner", "sumar", "hasta", "si"], maximo: 6, meta: "El mercado pidió <b>exactamente 3</b> canastas. Recoge solo plantas maduras (<b>menos de 700</b>) y detente apenas tengas las 3. No hay que regar. Caben 6 bloques.", pista: "No sabes cuántas plantas vas a revisar, pero sí cuándo parar. ¿Qué número dice que ya está completo el pedido?", logro: "Contaste y paraste a tiempo: ni una de más." },
    { id: "u9e", nivel: "extrema", mezcla: "dos variables, dos decisiones, bucles anidados, carga y luz de aviso", titulo: "La alarma de sequía", alerta: true, vars: ["cuenta", "total"], mapa: ["BDDDF", "BDDDF", "BDDDF"], espera: (fs) => [fs.map(secasDe).reduce((a, b) => a + b)], carga: [0, 3], bloques: ["avanzar", "fila", "regar", "recargar", "encender", "apagar", "poner", "sumar", "mostrar", "rep", "si", "sino"], maximo: 16, meta: "Riega las secas (<b>más de 700</b>). Si en una fila hubo <b>más de 1</b> seca, su luz de aviso queda encendida; si no, apagada. Al final muestra el <b>total</b> de todas las filas. Agua para 3. Caben 16 bloques.", pista: "Son dos cajitas: una vuelve a cero en cada fila y la otra no. ¿Cuál es cuál?", logro: "Dos variables, cada una con su trabajo. ¡Impresionante!" },
  ],
}, {
  concepto: "Funciones: crea tu propio bloque", pregunta: "¿Qué es una función?",
  explica: "Una <b>función</b> es un bloque que inventas tú. Le enseñas <b>una vez</b> qué hacer y después lo usas con una sola palabra. Como decir «haz arroz»: no repites toda la receta. Si le das un <b>número</b>, el mismo bloque sirve para trabajos de distinto tamaño.",
  aprende: [
    { mapa: ["BT.T"], bloques: [...SIEMBRA, "trabajar"], prog: ["trabajar", "avanzar", "trabajar"], fun: ["avanzar", "sembrar", "regar"], texto: "Abajo, en <b>mi bloque</b>, está la receta de <b>trabajar</b>. Arriba se usa dos veces. Toca <b>Iniciar</b> y mira cómo salta de arriba hacia la receta y regresa." },
    { mapa: ["BT.T"], bloques: [...SIEMBRA, "trabajar"], prog: ["trabajar", "avanzar", "trabajar"], fun: ["avanzar", "sembrar"], texto: "A la receta le falta regar. Toca el letrero <b>mi bloque</b> y agrega «regar». Con <b>un solo cambio</b> se arreglan los dos lugares." },
    { mapa: ["BMM..", ".MMMM"], bloques: ["avanzar", "fila", "recoger", "trabajar", "repn"], prog: ["trabajar::2", "trabajar::3"], fun: [["repn", "avanzar", "recoger"], "fila"], texto: "Ahora la receta recibe un <b>número</b>, y lo usa en «repetir número veces». La segunda fila tiene 4 plantas: <b>cambia el número</b> con que la llamas." },
    { mapa: ["BMM..", ".MMM."], bloques: ["avanzar", "fila", "recoger", "trabajar", "repn"], prog: ["trabajar::2", "trabajar::3"], fun: [["repn", "avanzar", "recoger"], "fila"], texto: "Lee el programa <b>sin correrlo</b>. ¿Cuántas plantas va a recoger en total?", opciones: ["2", "3", "5"], buena: 2, porque: "La primera vez el número vale 2 y la segunda vale 3: 2 + 3 = 5." },
  ],
  ejercicios: [
    { id: "u10a", nivel: "facil", titulo: "Llama a tu bloque", mapa: ["BT.T..T"], bloques: [...SIEMBRA, "trabajar"], maximo: 9, inicial: ["trabajar"], fun: ["avanzar", "sembrar", "regar"], meta: "La receta de <b>trabajar</b> ya está hecha: llega, siembra y riega. Úsala en las 3 parcelas, sin cambiarla. Ojo con el camino de piedra. Caben 9 bloques.", pista: "La receta ya avanza una vez. Entre una parcela y otra, ¿cuántas casillas de piedra hay que pasar?", logro: "Una receta, tres lugares." },
    { id: "u10b", nivel: "facil", titulo: "No le hace caso al número", mapa: ["BMMM..", ".MMMMM", ".MM..."], bloques: ["avanzar", "fila", "recoger", "rep", "trabajar", "repn"], maximo: 7, inicial: ["trabajar::3", "trabajar::5", "trabajar::2"], fun: [[2, "avanzar", "recoger"], "fila"], meta: "Las llamadas están bien: 3, 5 y 2. Pero la receta siempre recoge 2. Arréglala para que use el <b>número</b> que recibe.", pista: "Hay dos bloques parecidos: «repetir 2 veces» y «repetir número veces». ¿Cuál cambia con cada llamada?", logro: "Ahora un mismo bloque hace trabajos distintos." },
    { id: "m10", nivel: "media", titulo: "Tres campos distintos", mapa: ["BTTTT.", ".TT...", ".TTTTT"], bloques: ["avanzar", "fila", "sembrar", "regar", "rep", "trabajar", "repn"], maximo: 8, meta: "Siembra y riega 3 campos de distinto tamaño: <b>4, 2 y 5</b> parcelas. Escribe tu propia receta y úsala 3 veces. Caben 8 bloques, contando los de la receta.", pista: "Lo que se repite en los tres campos va en la receta. Lo único que cambia es el tamaño: ese es el número.", logro: "Creaste tu propio bloque. Así trabajan los programadores de verdad." },
    { id: "u10d", nivel: "dificil", mezcla: "función con número, si, carga y animales", titulo: "Una receta para todo", mapa: ["BDDG...", "BDDDDV.", "BDDDO.."], carga: [0, 4], bloques: ["avanzar", "fila", "regar", "recargar", "alimentar", "rep", "si", "trabajar", "repn"], maximo: 11, meta: "En cada fila: recarga, riega solo las plantas con sed (<b>más de 700</b>) y da comida al animal del final. Las filas tienen <b>2, 4 y 3</b> plantas. Agua para 4. Caben 11 bloques.", pista: "Escribe en un papel todo lo que pasa en una fila. Esa es la receta completa, desde recargar hasta cambiar de fila.", logro: "Una fila bien pensada resolvió las tres." },
    { id: "u10e", nivel: "extrema", mezcla: "todo: función, variable, repetir hasta, si no, tres sensores, bomba, carga y animales", titulo: "La granja en una palabra", mapa: ["BNRRG..", "BNRRRRO", "BNRRRV."], espera: (fs) => fs.map(madurasDe), carga: [0, 4], bloques: ["avanzar", "fila", "bombear", "regar", "recoger", "recargar", "alimentar", "poner", "sumar", "mostrar", "hasta", "sino", "trabajar", "repn"], maximo: 18, meta: "En cada fila: recarga; llena el tanque (<b>más de 600</b>); riega las secas (<b>más de 700</b>) y recoge las otras; muestra <b>cuántas recogiste</b> en esa fila; y da comida al animal. Hay <b>2, 4 y 3</b> plantas. Caben 18 bloques.", pista: "Haz la receta para la primera fila y pruébala con una sola llamada. Cuando esa fila salga perfecta, agrega las otras dos.", logro: "Toda una granja en una palabra: «trabajar». ¡Nivel ingeniero!" },
  ],
}];
UNIDADES.forEach((u, i) => {
  u.aprende.forEach((p, k) => Object.assign(p, { id: `u${i + 1}-${k}`, unidad: i, pagina: k, ejemplo: true, titulo: "Aprende: " + u.concepto, meta: p.texto }));
  u.ejercicios.forEach((q) => { q.unidad = i; });
});
const EJERCICIOS = UNIDADES.flatMap((u) => u.ejercicios);
const LIBRE = {
  id: "libre", titulo: "Mi granja", libre: true, bloques: ["mover", "fila", "ir", "sembrar", "regar", "recoger", "alimentar", "recargar", "encender", "apagar", "entregar", "rep", "hasta", "si", "sino", "siy", "wait", "poner", "sumar", "mostrar", "trabajar", "repn", "mascota"],
  meta: `Consigue la mejor cosecha que puedas en un día de ${DIA} turnos. Hay muchas formas de hacerlo.`, pregunta: "¿Cómo se ganan monedas?",
  explica: "Cada acción del dron gasta un turno. Siembra, riega, espera a que madure y <b>recoge</b>. Cuando <b>superas tu récord</b>, la diferencia se vuelve monedas para la tienda. Repetir el mismo programa no da más: hay que mejorarlo.",
  pista: "Lo que pongas en «por siempre» se repite todo el día. Si se acaban las semillas o el agua, vuelve a la base y usa «recargar». Si algo no se puede hacer, el dron te avisa y sigue con el próximo bloque.",
};
/* Límites que usan los ejercicios. Un aparato se maneja en su casilla; en «Mi granja», desde cualquier parte */
const SEDE = { luz: "F", ventilador: "W" }, OSCURO = 400, SECO = 700, LLENO = 600, REBOSA = 750, VARIABLES = ["cuenta", "total"], CANASTA = 10, PREMIO = 20;
/* "bloque:opción", [veces, ...], ["wait", n], ["si:pregunta", ...], ["sino:pregunta", [sí], [no]] y ["siy:pregunta&pregunta", [sí], [no]]
   ["hasta:pregunta", ...], "poner:variable:número", "sumar:variable:número", "trabajar::número" y ["repn", ...] (repetir «número» veces)
   → bloques del motor, todavía sin id. Pregunta: humedad>700; con ! adelante es «no es»; & es «y», | es «o». */
const armar = (l = []) => l.map((b) => {
  if (typeof b === "string") { const [type, op, n] = b.split(":"); return { type, op, ...(n && { n: +n }) }; }
  if (b[0] === "repn") return { type: "repn", body: armar(b.slice(1)) };
  if (b[0] === "wait") return { type: "wait", s: b[1] };
  if (typeof b[0] === "number") return { type: "rep", n: b[0], body: armar(b.slice(1)) };
  const [type, texto] = b[0].split(":"), n = { type, j: texto.includes("|") ? "o" : "y" };
  texto.split(/[&|]/).forEach((q, i) => { const [, no, s, c, v] = q.match(/^(!?)(\w+)([<>])(\d+)$/), k = i + 1; Object.assign(n, { ["s" + k]: s, ["no" + k]: no ? "no" : "es", ["c" + k]: c, ["v" + k]: +v }); });
  return type === "si" || type === "hasta" ? { ...n, body: armar(b.slice(1)) } : { ...n, body: armar(b[1]), other: armar(b[2]) };
});

const abierto = (cosa, ganadas) => ganadas >= cosa.desde;
const deSuelo = (mapa) => mapa.map((f) => f.map((t) => ("MHDR".includes(t) ? "T" : t))); /* M, H, D y R también son parcelas */
const azar = (a, b) => a + Math.floor(Math.random() * (b - a));
/* Humedades distintas en cada intento y ninguna parecida a otra. Con «fijas» son 3 secas y se conservan hasta equivocarse */
const revolver = (l) => { for (let i = l.length - 1; i > 0; i--) { const k = azar(0, i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; };
/* n veces sí o no, revueltos y con al menos uno de cada uno; y un número a un lado del límite, a menudo pegado a él */
const lados = (n) => revolver(Array.from({ length: n }, (_, i) => (i < 2 ? !i : Math.random() < 0.5)));
const junto = (pasa, limite, min, max, cerca) => (pasa ? azar(limite + 1, Math.random() < 0.4 ? limite + cerca : max) : azar(Math.random() < 0.4 ? limite - cerca : min, limite));
function humedades(m, n) {
  if (m.hs) return [...m.hs]; if (!m.fijas && /[DR]/.test(m.mapa || "")) return (m.pedido ? revolver(Array.from({ length: n }, (_, i) => i >= m.pedido && Math.random() < 0.5)) : lados(n)).map((seca) => junto(seca, SECO, 260, 960, 50)); const l = [];
  while (l.length < n) { const h = m.fijas ? (l.length < 3 ? azar(740, 980) : azar(260, 660)) : azar(260, 960); if (l.every((q) => Math.abs(q - h) > (n > 8 ? 20 : 30))) l.push(h); }
  if (m.fijas) m.hs = [...revolver(l)];
  return l;
}
/* t: 0 vacía o con hambre, 1 sembrada, 2 regada o alimentada. pide: lo que hay que hacer ahí para ganar; listo: ya se hizo */
function nuevoEstado(m, mapa, dron) {
  const letras = mapa.flat(), carga = m.libre ? dron : { mover: 1, semillas: m.carga ? m.carga[0] : letras.filter((t) => t === "T").length, agua: m.carga ? m.carga[1] : letras.filter((t) => "TDR".includes(t)).length }, hs = humedades(m, letras.filter((t) => "HDR".includes(t)).length), nF = letras.filter((t) => t === "F").length, nW = letras.filter((t) => t === "W").length;
  const luces = [...(m.luces || (m.unaOscura ? mapa.flatMap((f) => { const n = f.filter((t) => t === "F").length, k = azar(0, n); return Array.from({ length: n }, (_, i) => i !== k); }) : lados(nF)).map((claro) => junto(claro, OSCURO - 1, 60, 980, 60)))], aires = [...(m.aires || revolver(Array.from({ length: nW }, (_, i) => (i < 4 ? i : azar(0, 4)))).map((k) => [junto(k & 1, 30, 18, 38, 3), junto(k & 2, 70, 35, 93, 4)]))];
  const celda = (t) => { if (t === "M") return { t: 2, q: "tomate", desde: -999, madura: true, pide: "recoger" }; if (t === "H") return { t: 1, q: "tomate", h: hs.shift(), pide: "medir" }; if (t === "D") { const h = hs.shift(); return { t: 1, q: "tomate", h, pide: h > SECO ? "regar" : "" }; }
    if (t === "R") { const h = hs.shift(); return h > SECO ? { t: 1, q: "tomate", h, pide: "regar" } : { t: 2, q: "tomate", h, desde: -999, madura: true, pide: "recoger" }; }
    if (t === "N") return { t: 0, nivel: m.niveles ? m.niveles[0] : azar(110, 420), chorro: m.chorro, pide: "llenar" };
    /* Cada aparato empieza al contrario de como debe quedar, así que hay que usar los dos caminos. En «Aprende» no hay regla: se experimenta */
    if (t === "F") { const luz = m.alerta ? 800 : luces.shift(), debe = m.ejemplo ? undefined : luz < OSCURO; return m.unaOscura ? { t: 0, luz, debe, on: false, pide: debe ? "luz" : "" } : { t: 0, luz, debe, on: debe === false, pide: "luz" }; }
    if (t === "W") { const [temp, aire] = aires.shift(), debe = m.regla && m.regla(temp, aire); return { t: 0, temp, aire, debe, on: debe === false, pide: "ventilador" }; }
    return { t: 0, pide: t === "T" ? "regar" : ANIMALES[t] ? "alimentar" : "" }; };
  const e = { celdas: mapa.map((f) => f.map(celda)), mapa: deSuelo(mapa), f: 0, c: Math.max(0, mapa[0].indexOf("B")), dron: carga, semillas: carga.semillas, agua: carga.agua, turno: 0, cosecha: 0, libre: m.libre, fijas: m.fijas, on: {}, humedad: "–", luz: "–", temp: "–", aire: "–", nivel: "–", cuenta: 0, total: 0, display: "–", canasta: 0, mostrado: [], pedido: m.pedido };
  if (m.espera) e.espera = m.espera(e.celdas);
  if (m.pedido) for (const q of e.celdas.flat()) q.pide = ""; /* solo importa cuántas recoge */
  if (m.alerta) for (const f of e.celdas) for (const q of f) if (q.luz) { q.secas = secasDe(f); q.debe = q.secas > 1; q.on = !q.debe; }
  return e;
}
/* Cuánto le falta a una celda para estar lista: de 0 a 1 */
const madurez = (e, f, c) => { const q = e.celdas[f][c], d = ANIMALES[e.mapa[f][c]] || CULTIVOS[q.q]; return q.t === 2 ? Math.min(1, (e.turno - q.desde) / d.turnos) : 0; };
/* El clima de «Mi granja»: tarde con calor, primero seca y después húmeda, y noche desde el turno 110 */
const clima = (t) => ({ luz: t < 110 ? 850 : 150, temp: t < 30 ? 24 : t < 100 ? 34 : t < 110 ? 24 : 17, aire: t < 30 ? 50 : t < 60 ? 40 : t < 100 ? 82 : 75 });
const conviene = (k, turno) => { const w = clima(turno); return k === "luz" ? w.luz < OSCURO : w.temp > 30 && w.aire > 70; };
/* Lee un sensor donde está el dron. Devuelve el número, o el porqué si ahí no se puede. En «Mi granja» una planta madura ya se bebió el agua */
function leer(e, s) {
  const t = e.mapa[e.f][e.c], q = e.celdas[e.f][e.c]; let v; if (VARIABLES.includes(s)) return e[s];
  if (s === "nivel") return (e.nivel = e.libre ? Math.round(e.agua / e.dron.agua * 1000) : q.nivel || 0); /* en «Mi granja», el tanque del dron */
  if (s === "humedad") { if (t !== "T" && !e.libre) return "El sensor tiene que tocar la tierra. Primero llega a una planta."; v = t !== "T" ? 1023 : e.libre ? (q.t === 2 && madurez(e, e.f, e.c) < 1 ? 320 : 880) : q.h || 880; }
  else v = e.libre ? clima(e.turno)[s] : q[s] === undefined ? { luz: 800, temp: 24, aire: 50 }[s] : q[s];
  return (e[s] = v);
}
const cumple = (b, k, v) => (b["c" + k] === ">" ? v > b["v" + k] : v < b["v" + k]) !== (b["no" + k] === "no");
const DIRS = { derecha: [0, 1], izquierda: [0, -1], atras: [-1, 0], adelante: [1, 0] };

/* Hace una acción del dron sobre el estado. Devuelve "" si salió bien, o el porqué si no se pudo. */
function hacer(e, que, dato, n) {
  const mover = (f, c) => { e.f = f; e.c = c; e.turno += e.dron.mover; return ""; };
  if (que === "avanzar" || que === "mover") {
    const [df, dc] = DIRS[que === "avanzar" ? "derecha" : dato], f = e.f + df, c = e.c + dc;
    if (e.mapa[f] && e.mapa[f][c]) return mover(f, c); if (e.libre) e.turno++; /* si no gastara, un bucle contra el borde sería infinito */
    return "El dron llegó al borde del campo. Por ahí no puede avanzar más.";
  }
  if (que === "ir") { const f = dato === "base" ? 0 : e.mapa.findIndex(deCorral); if (f < 0) return "Todavía no tienes corrales."; const n = Math.abs(f - e.f) + e.c; mover(f, 0); e.turno += Math.max(0, n - 1) * e.dron.mover; return ""; }
  if (que === "fila") return mover((e.f + 1) % e.mapa.length, 0); /* después de la última vuelve a la primera */
  /* Las variables y el display no gastan turnos */
  if (que === "poner") { e[dato] = n; return ""; }
  if (que === "sumar") { e[dato] += n; return ""; }
  if (que === "mostrar") {
    const v = e[dato], i = e.mostrado.length; if (v > 9) return `El display tiene un solo dígito y ${dato} vale ${v}. Solo muestra del 0 al 9.`; e.display = v; e.mostrado.push(v);
    return !e.espera || v === e.espera[i] ? "" : i < e.espera.length ? `El display mostró ${v}, pero la cuenta correcta era ${e.espera[i]}.` : "El display ya había mostrado lo que se pedía. Sobra un «mostrar».";
  }
  e.turno++;
  const t = e.mapa[e.f][e.c], q = e.celdas[e.f][e.c], animal = ANIMALES[t];
  if (que === "recargar") { if (t !== "B") return "Solo se puede recargar en la base."; e.semillas = e.dron.semillas; e.agua = e.dron.agua; return ""; }
  if (que === "bombear") {
    if (t !== "N") return "Aquí no hay ningún tanque. Llega primero a uno."; q.nivel += q.chorro || azar(50, 91); e.nivel = q.nivel; q.listo = q.nivel > LLENO;
    return q.nivel > REBOSA ? `El tanque se derramó: llegó a ${q.nivel}. Hay que parar apenas pase de ${LLENO}.` : "";
  }
  if (que === "entregar") { if (t !== "B") return "Las canastas se entregan en la base."; if (e.canasta < CANASTA) return `Llevas ${e.canasta} productos. El mercado compra canastas de ${CANASTA}.`; e.canasta -= CANASTA; e.cosecha += PREMIO; return ""; }
  if (que === "medir") { const v = leer(e, dato || "humedad"); if (typeof v === "string") return v; e.leido = v; q.leida = true; if (q.pide === "medir") q.listo = true; return ""; }
  if (que === "encender" || que === "apagar") {
    const on = que === "encender"; if (e.libre) { e.turno--; e.on[dato] = on; return ""; } /* un interruptor no gasta turnos */
    if (t !== SEDE[dato]) return dato === "luz" ? "Aquí no hay ninguna luz. Llega primero a un farol." : "Aquí no hay ventilador. Llega primero a un vivero.";
    if (q.debe !== undefined && on !== q.debe) return q.secas !== undefined ? `En esta fila hubo ${q.secas} ${q.secas === 1 ? "seca" : "secas"}: la luz de aviso debe quedar ${q.debe ? "encendida" : "apagada"}.` : dato === "luz" ? `Aquí el LDR marca ${q.luz}: ${q.debe ? "está oscuro, la luz debe quedar encendida" : "hay claridad, la luz debe quedar apagada"}.` : `Aquí hay ${q.temp} grados y ${q.aire} de humedad: el ventilador debe quedar ${q.debe ? "encendido" : "apagado"}.`;
    q.on = on; q.listo = true; return "";
  }
  if (que === "alimentar") { if (!animal) return "Aquí no hay ningún animal para darle comida."; if (q.t) return `Ya comieron ${animal.nombre}. Espera su producto.`; q.t = 2; q.listo = true; q.desde = e.turno; return ""; }
  if (que === "recoger") {
    if (!animal && t !== "T") return "Aquí no hay nada que recoger.";
    if (madurez(e, e.f, e.c) < 1) return animal ? (q.t ? "Todavía no está listo su producto. Espera un poco más." : "Primero dale comida.") : q.t === 2 ? "Todavía no está maduro. Espera un poco más." : q.t ? "Falta regar esta parcela." : "Esta parcela está vacía.";
    if (e.canasta === e.pedido) return `El mercado pidió solo ${e.pedido} canastas y ya estaban completas.`; e.canasta++;
    e.cosecha += (animal || CULTIVOS[q.q]).valor; for (const k in e.on) if (e.on[k]) e.cosecha += conviene(k, e.turno) ? 2 : -1; e.celdas[e.f][e.c] = { t: 0, pide: q.pide, listo: true }; return "";
  }
  if (t !== "T") return t === "B" ? "El dron está en su base. Primero tiene que llegar a la tierra." : animal ? "Aquí vive un animal. No se puede sembrar ni regar." : "Esto es un camino de piedra. Aquí no se puede sembrar ni regar: avanza una vez más.";
  if (que === "sembrar") { if (q.t) return "Esta parcela ya está sembrada. Ve a otra."; if (!e.semillas) return "No quedan semillas. Vuelve a la base y recarga."; e.semillas--; e.celdas[e.f][e.c] = { t: 1, q: dato, pide: q.pide }; return ""; }
  if (!q.t) return "Aquí todavía no hay semilla. Primero siembra y después riega.";
  if (q.t === 2) return "Esta parcela ya está regada. Ve a otra.";
  if (q.h && q.h <= SECO && !e.fijas) return `Esta planta marca ${q.h}: no tiene sed. Con más agua se ahoga.`;
  if (q.h && q.h <= SECO) return q.leida ? `Esta planta marcó ${q.h}: no tiene sed. Los números cambiaron, mide otra vez.` : "Esta planta no tenía sed. Los números cambiaron: mide todas otra vez antes de regar.";
  if (!e.agua) return "No queda agua. Vuelve a la base y recarga.";
  e.agua--;
  for (const v of e.dron.ancho ? e.celdas[e.f] : [q]) if (v.t === 1) { v.t = 2; v.desde = e.turno; v.listo = v.pide === "regar"; if (v.h) v.h = 320; }
  return "";
}
const pendientes = (e, que) => e.celdas.flat().filter((q) => q.pide && !q.listo && (!que || q.pide === que));
const gana = (e) => !pendientes(e).length && (!e.espera || e.mostrado.length === e.espera.length) && (!e.pedido || e.canasta === e.pedido);
const buscada = (m, e) => e.celdas.flat().filter((q) => q.h).reduce((a, q) => ((m.humeda ? q.h < a.h : q.h > a.h) ? q : a));
function loQueFalta(m, e) {
  if (m.fijas && !e.celdas.flat().some((q) => q.h && q.t === 2)) { const n = e.celdas.flat().filter((q) => q.leida).length; return n === 8 ? "Ya tienes los 8 números. Ahora haz el programa que riega solo las 3 plantas con más de 700." : `Mediste ${n} de 8 plantas. Faltan ${8 - n}.`; }
  const n = (q) => pendientes(e, q).length, vacias = pendientes(e, "regar").filter((q) => !q.t).length, l = [];
  const pon = (k, texto) => { if (k) l.push(`${texto} ${k}`); };
  pon(vacias, "sembrar"); pon(n("regar") - vacias, "regar"); pon(n("recoger"), "recoger"); pon(n("medir"), "medir"); pon(n("alimentar"), "dar comida en"); pon(n("luz"), "arreglar la luz en"); pon(n("ventilador"), "arreglar el ventilador en"); pon(n("llenar"), "llenar tanques:"); if (e.pedido) pon(e.pedido - e.canasta, "recoger canastas:"); if (!l.length) l.push("mostrar la cuenta en el display");
  return `El programa terminó. Falta ${l.join(", ")}.`;
}
