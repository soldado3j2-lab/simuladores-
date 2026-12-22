/* Unidades, ejercicios y reglas de la granja. No depende de la página ni del 3D.
   Mapas: filas de atrás hacia adelante. B base (ahí empieza el dron), . camino, T tierra que hay que sembrar y regar,
   M planta madura que hay que recoger, H planta que hay que medir, D planta que se riega solo si está seca,
   y los animales (una letra cada uno, ver ANIMALES) a los que hay que dar comida.
   Todo lo de la tienda: «desde» son las unidades pasadas para que se abra y «precio» lo que cuesta (0: ya viene).
   Para agregar algo: una línea aquí, su ícono en juego.js y su dibujo en granja.js. La suma de precios debe ser mucho
   mayor que lo que se puede ganar, para que cada alumno tenga que escoger (prueba.cjs lo comprueba). */
const CULTIVOS = { /* turnos que tarda en madurar y monedas que da */
  tomate: { nombre: "tomate", turnos: 8, valor: 6, desde: 0, precio: 0 }, zanahoria: { nombre: "zanahoria", turnos: 4, valor: 4, desde: 1, precio: 20 }, maiz: { nombre: "maíz", turnos: 12, valor: 10, desde: 1, precio: 35 },
  girasol: { nombre: "girasol", turnos: 10, valor: 9, desde: 2, precio: 30 }, frutilla: { nombre: "frutilla", turnos: 16, valor: 15, desde: 3, precio: 60 }, calabaza: { nombre: "calabaza", turnos: 26, valor: 24, desde: 4, precio: 80 },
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
};
const MASCOTAS = { perro: { nombre: "Perrito", desde: 0, precio: 0 }, gato: { nombre: "Gatito", desde: 1, precio: 25 }, llama: { nombre: "Llamita", desde: 3, precio: 45 } };
const ADORNOS = { espanta: { nombre: "Espantapájaros", desde: 0, precio: 15 }, banderines: { nombre: "Banderines", desde: 1, precio: 20 }, fuente: { nombre: "Fuente", desde: 2, precio: 35 }, faroles: { nombre: "Faroles", desde: 2, precio: 40 }, globo: { nombre: "Globo", desde: 3, precio: 50 }, tractor: { nombre: "Tractor", desde: 4, precio: 90 } };
const GRANEROS = { rojo: { nombre: "Rojo", color: ["#B8412B", "#8E2E20"], desde: 0, precio: 0 }, azul: { nombre: "Azul", color: ["#3A72A8", "#28527D"], desde: 0, precio: 15 }, amarillo: { nombre: "Amarillo", color: ["#E0A530", "#A87316"], desde: 1, precio: 15 }, morado: { nombre: "Morado", color: ["#7C4F9A", "#573670"], desde: 2, precio: 15 } };
const TIENDA = { dron: DRONES, cultivo: CULTIVOS, animal: ANIMALES, mascota: MASCOTAS, adorno: ADORNOS, granero: GRANEROS };
const DIA = 160;
/* «Mi granja» crece con cada unidad pasada. Las filas sin tierra son de corrales, que ocupan mucho más espacio */
const CAMPOS = [["BTTT"], ["BTTTT", ".TTTT", ".GP"], ["BTTTT", ".TTTT", ".TTTT", ".GPOC"], ["BTTTTTT", ".TTTTTT", ".TTTTTT", ".GPOC", ".VL"], ["BTTTTTT", ".TTTTTT", ".TTTTTT", ".TTTTTT", ".GPOC", ".VLKA"]];
const campo = (pasadas) => CAMPOS[Math.min(pasadas, CAMPOS.length - 1)];
const deCorral = (fila) => !fila.some((t) => t === "T" || t === "B");

/* Se pasa la unidad con los fáciles y el medio; difícil y extremo son opcionales y mezclan varios conceptos.
   Programas: "bloque", "bloque:opción" o [veces, ...bloques] para repetir. */
const NIVELES = { facil: { nombre: "Fácil", monedas: 10 }, media: { nombre: "Medio", monedas: 30 }, dificil: { nombre: "Difícil", monedas: 50, opcional: true }, extrema: { nombre: "Extremo", monedas: 80, opcional: true } };
const SIEMBRA = ["avanzar", "sembrar", "regar"];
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
}];
UNIDADES.forEach((u, i) => {
  u.aprende.forEach((p, k) => Object.assign(p, { id: `u${i + 1}-${k}`, unidad: i, pagina: k, titulo: "Aprende: " + u.concepto, meta: p.texto }));
  u.ejercicios.forEach((q) => { q.unidad = i; });
});
const EJERCICIOS = UNIDADES.flatMap((u) => u.ejercicios);
const LIBRE = {
  id: "libre", titulo: "Mi granja", libre: true, bloques: ["mover", "fila", "ir", "sembrar", "regar", "recoger", "alimentar", "recargar", "rep", "wait", "mascota"],
  meta: `Consigue la mejor cosecha que puedas en un día de ${DIA} turnos. Hay muchas formas de hacerlo.`, pregunta: "¿Cómo se ganan monedas?",
  explica: "Cada acción del dron gasta un turno. Siembra, riega, espera a que madure y <b>recoge</b>. Cuando <b>superas tu récord</b>, la diferencia se vuelve monedas para la tienda. Repetir el mismo programa no da más: hay que mejorarlo.",
  pista: "Lo que pongas en «por siempre» se repite todo el día. Si se acaban las semillas o el agua, vuelve a la base y usa «recargar». Si algo no se puede hacer, el dron te avisa y sigue con el próximo bloque.",
};
/* "bloque:opción" y [veces, ...] → bloques del motor, todavía sin id */
const armar = (l = []) => l.map((b) => (typeof b === "string" ? { type: b.split(":")[0], op: b.split(":")[1] } : { type: "rep", n: b[0], body: armar(b.slice(1)) }));

const abierto = (cosa, ganadas) => ganadas >= cosa.desde;
const deSuelo = (mapa) => mapa.map((f) => f.map((t) => ("MHD".includes(t) ? "T" : t))); /* M, H y D también son parcelas */
const azar = (a, b) => a + Math.floor(Math.random() * (b - a));
/* Humedades distintas en cada intento y ninguna parecida a otra. Con «fijas» son 3 secas y se conservan hasta equivocarse */
function humedades(m, n) {
  if (m.hs) return [...m.hs]; const l = [];
  while (l.length < n) { const h = m.fijas ? (l.length < 3 ? azar(740, 980) : azar(260, 660)) : azar(260, 960); if (l.every((q) => Math.abs(q - h) > (n > 8 ? 20 : 30))) l.push(h); }
  if (m.fijas) { for (let i = n - 1; i > 0; i--) { const k = azar(0, i + 1); [l[i], l[k]] = [l[k], l[i]]; } m.hs = [...l]; }
  return l;
}
/* t: 0 vacía o con hambre, 1 sembrada, 2 regada o alimentada. pide: lo que hay que hacer ahí para ganar; listo: ya se hizo */
function nuevoEstado(m, mapa, dron) {
  const letras = mapa.flat(), carga = m.libre ? dron : { mover: 1, semillas: m.carga ? m.carga[0] : letras.filter((t) => t === "T").length, agua: m.carga ? m.carga[1] : letras.filter((t) => t === "T").length }, hs = humedades(m, letras.filter((t) => t === "H" || t === "D").length);
  const celda = (t) => { if (t === "M") return { t: 2, q: "tomate", desde: -999, madura: true, pide: "recoger" }; if (t === "H") return { t: 1, q: "tomate", h: hs.shift(), pide: "medir" }; if (t === "D") { const h = hs.shift(); return { t: 1, q: "tomate", h, pide: h > 700 ? "regar" : "" }; } return { t: 0, pide: t === "T" ? "regar" : ANIMALES[t] ? "alimentar" : "" }; };
  const e = { celdas: mapa.map((f) => f.map(celda)), mapa: deSuelo(mapa), f: 0, c: Math.max(0, mapa[0].indexOf("B")), dron: carga, semillas: carga.semillas, agua: carga.agua, turno: 0, cosecha: 0, humedad: "–" };
  return e;
}
/* Cuánto le falta a una celda para estar lista: de 0 a 1 */
const madurez = (e, f, c) => { const q = e.celdas[f][c], d = ANIMALES[e.mapa[f][c]] || CULTIVOS[q.q]; return q.t === 2 ? Math.min(1, (e.turno - q.desde) / d.turnos) : 0; };
const DIRS = { derecha: [0, 1], izquierda: [0, -1], atras: [-1, 0], adelante: [1, 0] };

/* Hace una acción del dron sobre el estado. Devuelve "" si salió bien, o el porqué si no se pudo. */
function hacer(e, que, dato) {
  const mover = (f, c) => { e.f = f; e.c = c; e.turno += e.dron.mover; return ""; };
  if (que === "avanzar" || que === "mover") {
    const [df, dc] = DIRS[que === "avanzar" ? "derecha" : dato], f = e.f + df, c = e.c + dc;
    return e.mapa[f] && e.mapa[f][c] ? mover(f, c) : "El dron llegó al borde del campo. Por ahí no puede avanzar más.";
  }
  if (que === "ir") { const f = dato === "base" ? 0 : e.mapa.findIndex(deCorral); if (f < 0) return "Todavía no tienes corrales."; const n = Math.abs(f - e.f) + e.c; mover(f, 0); e.turno += Math.max(0, n - 1) * e.dron.mover; return ""; }
  if (que === "fila") return mover((e.f + 1) % e.mapa.length, 0); /* después de la última vuelve a la primera */
  e.turno++;
  const t = e.mapa[e.f][e.c], q = e.celdas[e.f][e.c], animal = ANIMALES[t];
  if (que === "recargar") { if (t !== "B") return "Solo se puede recargar en la base."; e.semillas = e.dron.semillas; e.agua = e.dron.agua; return ""; }
  if (que === "medir") { if (t !== "T") return "El sensor tiene que tocar la tierra. Primero llega a una planta."; q.leida = true; if (q.pide === "medir") q.listo = true; e.humedad = q.h; return ""; }
  if (que === "alimentar") { if (!animal) return "Aquí no hay ningún animal para darle comida."; if (q.t) return `Ya comieron ${animal.nombre}. Espera su producto.`; q.t = 2; q.listo = true; q.desde = e.turno; return ""; }
  if (que === "recoger") {
    if (!animal && t !== "T") return "Aquí no hay nada que recoger.";
    if (madurez(e, e.f, e.c) < 1) return animal ? (q.t ? "Todavía no está listo su producto. Espera un poco más." : "Primero dale comida.") : q.t === 2 ? "Todavía no está maduro. Espera un poco más." : q.t ? "Falta regar esta parcela." : "Esta parcela está vacía.";
    e.cosecha += (animal || CULTIVOS[q.q]).valor; e.celdas[e.f][e.c] = { t: 0, pide: q.pide, listo: true }; return "";
  }
  if (t !== "T") return t === "B" ? "El dron está en su base. Primero tiene que llegar a la tierra." : animal ? "Aquí vive un animal. No se puede sembrar ni regar." : "Esto es un camino de piedra. Aquí no se puede sembrar ni regar: avanza una vez más.";
  if (que === "sembrar") { if (q.t) return "Esta parcela ya está sembrada. Ve a otra."; if (!e.semillas) return "No quedan semillas. Vuelve a la base y recarga."; e.semillas--; e.celdas[e.f][e.c] = { t: 1, q: dato, pide: q.pide }; return ""; }
  if (!q.t) return "Aquí todavía no hay semilla. Primero siembra y después riega.";
  if (q.t === 2) return "Esta parcela ya está regada. Ve a otra.";
  if (q.h && q.h <= 700) return q.leida ? `Esta planta marcó ${q.h}: no tiene sed. Los números cambiaron, mide otra vez.` : "Esta planta no tenía sed. Los números cambiaron: mide todas otra vez antes de regar.";
  if (!e.agua) return "No queda agua. Vuelve a la base y recarga.";
  e.agua--;
  for (const v of e.dron.ancho ? e.celdas[e.f] : [q]) if (v.t === 1) { v.t = 2; v.desde = e.turno; v.listo = v.pide === "regar"; }
  return "";
}
const pendientes = (e, que) => e.celdas.flat().filter((q) => q.pide && !q.listo && (!que || q.pide === que));
const gana = (e) => !pendientes(e).length;
const buscada = (m, e) => e.celdas.flat().filter((q) => q.h).reduce((a, q) => ((m.humeda ? q.h < a.h : q.h > a.h) ? q : a));
function loQueFalta(m, e) {
  if (m.fijas && !e.celdas.flat().some((q) => q.h && q.t === 2)) { const n = e.celdas.flat().filter((q) => q.leida).length; return n === 8 ? "Ya tienes los 8 números. Ahora haz el programa que riega solo las 3 plantas con más de 700." : `Mediste ${n} de 8 plantas. Faltan ${8 - n}.`; }
  const n = (q) => pendientes(e, q).length, vacias = pendientes(e, "regar").filter((q) => !q.t).length, l = [];
  const pon = (k, texto) => { if (k) l.push(`${texto} ${k}`); };
  pon(vacias, "sembrar"); pon(n("regar") - vacias, "regar"); pon(n("recoger"), "recoger"); pon(n("medir"), "medir"); pon(n("alimentar"), "dar comida en");
  return `El programa terminó. Falta ${l.join(", ")}.`;
}
