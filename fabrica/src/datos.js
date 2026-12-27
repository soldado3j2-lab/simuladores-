/* Todo lo que se ajusta del juego: módulos, precios, tiempos y valores. Una sola tabla para la simulación, la tienda y el editor. */
export const TURNO = 120; // segundos de un turno de trabajo
export const INICIO = 200; // dinero al comenzar

/* Las fábricas. Cada una tiene su producto, sus precios, su decoración y sus zonas. La cadena por dentro es la misma */
export const FABRICAS = {
  1: { nombre: "Fábrica de chocolate", corto: "Chocolate", zonas: [1, 2], precio: 0, costo: 2, color: "menta", que: "La primera: máquinas fáciles, un bloque por cada acción." },
  2: { nombre: "Fábrica de café", corto: "Café", zonas: [3, 4, 5], precio: 1500, costo: 3, color: "frambuesa", que: "Se vende más caro. Hay dos maneras de hacer cada proceso, y las máquinas se programan paso a paso." },
  3: { nombre: "Fábrica de jugos", corto: "Jugos", zonas: [6, 7, 8, 9], precio: 4000, costo: 3, color: "dorado", que: "Los mangos llegan mezclados. Tus máquinas tienen que decidir, y un robot lleva los pedidos al supermercado." },
  4: { nombre: "Fábrica de helados", corto: "Helados", zonas: [10, 11, 12, 13], precio: 9000, costo: 4, color: "cielo", que: "Paletas de coco apiladas en tarimas. Creas tus propios bloques y las máquinas se avisan entre ellas." },
};
export const fabDe = (zona) => +Object.keys(FABRICAS).find((k) => FABRICAS[k].zonas.includes(zona)) || 1;
/* La fruta no llega pareja: siempre en este mismo orden. luz = lo que marca el sensor de color (0 a 100) */
export const FRUTA = { orden: ["madura", "madura", "verde", "madura", "mala", "madura", "verde", "madura", "madura", "mala"], luz: { madura: 72, verde: 45, mala: 14 }, q: { madura: 1, verde: 0.6, mala: 0 }, varia: [0, 4, -3, 6, -5, 2, -1], nombre: { madura: "maduro", verde: "verde", mala: "dañado" }, lavar: 12 };
export const BONO = 1.3; // lo que paga de más el supermercado, al que solo llega el robot


/* Lo que se vende. «valor» es con calidad perfecta */
export const ETAPAS = {
  grano: { nombre: "cacao crudo", valor: 2.5 },
  tostado: { nombre: "cacao tostado", valor: 8 },
  quemado: { nombre: "cacao quemado", valor: 0 },
  pasta: { nombre: "pasta de chocolate", valor: 14 },
  barra: { nombre: "barra de chocolate", valor: 7 },
  caja: { nombre: "caja de chocolates", valor: 55 },
};

const ETAPAS_CAFE = {
  grano: { nombre: "café crudo", valor: 4 }, tostado: { nombre: "café tostado", valor: 12 }, quemado: { nombre: "café quemado", valor: 0 },
  pasta: { nombre: "café molido", valor: 21 }, barra: { nombre: "funda de café", valor: 10.5 }, caja: { nombre: "caja de fundas de café", valor: 82 },
};
const ETAPAS_JUGO = {
  grano: { nombre: "mango", valor: 5 }, tostado: { nombre: "mango", valor: 5 }, quemado: { nombre: "mango dañado", valor: 0 },
  pasta: { nombre: "jarra de jugo", valor: 26 }, barra: { nombre: "botella de jugo", valor: 15 }, caja: { nombre: "caja de jugos", valor: 112 },
};
const ETAPAS_HELADO = {
  grano: { nombre: "coco", valor: 7 }, tostado: { nombre: "coco", valor: 7 }, quemado: { nombre: "coco", valor: 0 },
  pasta: { nombre: "mezcla de coco", valor: 34 }, barra: { nombre: "paleta de coco", valor: 20 }, caja: { nombre: "caja de paletas", valor: 150 }, tarima: { nombre: "tarima de helados", valor: 800 },
};
export const etapas = (fab) => ({ 2: ETAPAS_CAFE, 3: ETAPAS_JUGO, 4: ETAPAS_HELADO })[fab] || ETAPAS;
/* Los textos se escriben una vez, para el chocolate; aquí se adaptan a la fábrica. {tostado} se cambia por su precio */
const palabras = (l) => l.map(([a, b]) => [new RegExp(`(?<![\\wáéíóúñ])${a}(?![\\wáéíóúñ])`, "g"), b]);
const CAMBIOS = {
  2: palabras([["pasta de chocolate", "carga de café molido"], ["cacao", "café"], ["Cacao", "Café"], ["barras", "fundas"], ["Barras", "Fundas"], ["barra", "funda"], ["Barra", "Funda"], ["pasta", "carga"], ["chocolates", "cafés"], ["chocolate", "café"], ["moldes", "puestos"], ["molde", "puesto"], ["Moldeadora", "Llenadora"], ["moldeadora", "llenadora"], ["Moldear", "Llenar"]]),
  3: palabras([["pasta de chocolate", "jarra de jugo"], ["cacao tostado", "mango"], ["cacao", "mango"], ["Cacao", "Mango"], ["Muele", "Exprime"], ["Molino", "Exprimidor"], ["molino", "exprimidor"], ["sin moler", "sin exprimir"], ["Las piedras dan", "Los rodillos dan"], ["las piedras", "los rodillos"], ["barras", "botellas"], ["Barras", "Botellas"], ["barra", "botella"], ["Barra", "Botella"], ["pasta", "jarra"], ["chocolate", "jugo"], ["moldes", "puestos"], ["molde", "puesto"], ["Moldeadora", "Embotelladora"], ["moldeadora", "embotelladora"], ["Moldear", "Embotellar"], ["se enfríen", "se tapen"], ["enfriarse", "taparse"], ["deformes", "mal tapadas"], ["sacos", "cajones"], ["saco", "cajón"]]),
  4: palabras([["pasta de chocolate", "mezcla de coco"], ["cacao tostado", "coco"], ["cacao", "coco"], ["Cacao", "Coco"], ["Muele", "Bate"], ["Molino", "Mezclador"], ["molino", "mezclador"], ["sin moler", "sin batir"], ["Las piedras dan", "Las aspas dan"], ["las piedras", "las aspas"], ["barras", "paletas"], ["Barras", "Paletas"], ["barra", "paleta"], ["Barra", "Paleta"], ["pastas", "mezclas"], ["pasta", "mezcla"], ["chocolate", "helado"], ["Moldeadora", "Paletera"], ["moldeadora", "paletera"], ["Moldear", "Congelar"], ["se enfríen", "se congelen"], ["enfriarse", "congelarse"], ["sacos", "baldes"], ["saco", "balde"]]),
};
export const texto = (t, fab) => { const e = etapas(fab); let q = String(t).replace(/\{(\w+)\}/g, (_, k) => (k === "costo" || e[k] ? "$" + (k === "costo" ? FABRICAS[fab].costo : e[k].valor.toLocaleString("es-EC")) : `{${k}}`)); for (const [a, b] of CAMBIOS[fab] || []) q = q.replace(a, b); return q; };

/* zona: la que hay que pasar para poder comprarlo (0 = desde el comienzo). acciones: [bloque, texto, qué hace] */
export const MODULOS = {
  cinta: { nombre: "Cinta", precio: 3, zona: 0, que: "Lleva los productos en la dirección de la flecha." },
  tolva: {
    nombre: "Tolva", precio: 40, zona: 0, fuente: true, que: "Suelta el cacao. Cada saco cuesta {costo}.",
    acciones: [["soltar", "soltar cacao", "Suelta un saco de cacao en la cinta de adelante. Si la cinta está ocupada, se derrama."]],
  },
  tolvas: {
    fab: 2, nombre: "Tolva con sensor", precio: 130, zona: 5, fuente: true, que: "Suelta cacao y tiene un sensor que ve si la cinta está ocupada.",
    acciones: [["soltar", "soltar cacao", "Suelta un saco de cacao en la cinta de adelante."]], sensores: { cinta: ["cinta ocupada", "", "1 = hay un saco, 0 = libre"] },
  },
  camion: { nombre: "Camión", precio: 30, zona: 0, que: "Vende todo lo que le llega." },
  repartidor: { nombre: "Repartidor", precio: 25, zona: 1, que: "Reparte por turnos hacia adelante y hacia los lados. Sirve para usar dos máquinas a la vez." },
  horno: { no: [3, 4],
    nombre: "Horno", precio: 90, zona: 1, que: "Tuesta el cacao: pasa de valer {grano} a {tostado}.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue un saco y lo mete en el horno."],
      ["encender", "encender el fuego", "Desde aquí el cacao se empieza a tostar."],
      ["apagar", "apagar el fuego", "El cacao deja de tostarse."],
      ["entregar", "entregar", "Pone el cacao en la cinta de adelante. El fuego debe estar apagado."],
    ],
  },
  hornoe: { no: [3, 4],
    fab: 2, nombre: "Horno eléctrico", precio: 280, zona: 5, que: "Tuesta el cacao entre 140 y 190 °C. Guarda el calor de un saco para el siguiente.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue un saco y lo mete."],
      ["encender", "encender la resistencia", "La temperatura empieza a subir, rápido."],
      ["apagar", "apagar la resistencia", "La temperatura baja despacio: el horno guarda el calor."],
      ["entregar", "entregar", "Saca el cacao a la cinta. No hace falta que esté frío."],
    ], sensores: { temperatura: ["temperatura", " °C", "Tuesta entre 140 y 190. Con más de 190 quema."], tueste: ["tueste", " %", "Con 100 está perfecto."] },
  },
  molino: {
    nombre: "Molino", precio: 220, zona: 2, que: "Muele el cacao tostado y hace una pasta, que vale {pasta}.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue cacao tostado y lo pone entre las piedras."],
      ["girar", "dar una vuelta", "Las piedras dan una vuelta. Con 4 vueltas la pasta queda perfecta."],
      ["entregar", "entregar", "Pone la pasta en la cinta de adelante."],
    ],
  },
  moldeadora: {
    nombre: "Moldeadora", precio: 420, zona: 2, que: "De una pasta saca hasta 4 barras de {barra}.",
    acciones: [
      ["recibir", "recibir pasta", "Espera a que llegue una pasta de chocolate."],
      ["llenar", "llenar un molde", "Llena uno de los 4 moldes. Si llenas de más, se derrama."],
      ["entregar", "sacar las barras", "Saca las barras a la cinta. Si no esperaste a que se enfríen, salen deformes."],
    ],
  },
  dosificadora: { no: [3, 4],
    fab: 2, nombre: "Dosificadora", precio: 240, zona: 4, que: "Llena 4 moldes, uno por uno, con una válvula. Un molde se llena en 0,3 segundos.",
    acciones: [
      ["recibir", "recibir pasta", "Espera a que llegue una pasta de chocolate."],
      ["ir", "ir al molde", "Mueve la boquilla a un molde, del 1 al 4.", [["n", ""]]],
      ["abrir", "abrir la válvula", "El chocolate empieza a caer."],
      ["cerrar", "cerrar la válvula", "El chocolate deja de caer."],
      ["entregar", "sacar las barras", "Saca las barras. Antes deben enfriarse 1,2 segundos."],
    ],
  },
  brazo: {
    nombre: "Brazo empacador", precio: 700, zona: 2, que: "Empaca 6 barras en una caja que vale {caja}.",
    acciones: [
      ["tomar", "tomar una barra", "Espera a que llegue una barra y la agarra."],
      ["poner", "poner en la caja", "Pone en la caja lo que tiene agarrado."],
      ["cerrar", "cerrar y entregar la caja", "Cierra la caja y la pone en la cinta de adelante. Llena lleva 6 barras."],
    ],
  },
  brazoxy: {
    fab: 2, nombre: "Brazo por coordenadas", precio: 380, zona: 3, que: "Toma barras y las pone en la caja donde le digas: x de 1 a 3, y de 1 a 2.",
    acciones: [
      ["cinta", "ir a la cinta", "Lleva la pinza sobre la cinta, donde llegan las barras."],
      ["mover", "mover a", "Lleva la pinza a un lugar de la caja. La pinza debe estar arriba.", [["x", "x"], ["y", "y"]]],
      ["bajar", "bajar", "Baja la pinza."],
      ["subir", "subir", "Sube la pinza."],
      ["agarrar", "agarrar", "Cierra la pinza y agarra la barra. Espera si todavía no llega."],
      ["soltar", "soltar", "Abre la pinza. Si está arriba, la barra se cae y se rompe."],
      ["cerrar", "cerrar y entregar la caja", "Cierra la caja y la pone en la cinta. Llena lleva 6 barras."],
    ],
  },
  camara: { no: [4],
    fab: 3, nombre: "Cámara clasificadora", precio: 620, zona: 5, que: "Reconoce cada mango y lo separa sola: los maduros adelante, los verdes a la izquierda y los dañados a la derecha.",
    acciones: [["separar", "separar una fruta", "Espera una fruta, la reconoce y la manda por su lado."]],
  },
  clasificadora: { no: [4],
    fab: 3, nombre: "Clasificadora", precio: 180, zona: 6, que: "Mide el color de cada mango y lo manda por donde tú digas.",
    acciones: [
      ["recibir", "recibir fruta", "Espera a que llegue un mango y lo pone frente al sensor."],
      ["adelante", "mandar adelante", "Empuja la fruta hacia adelante."],
      ["izquierda", "mandar a la izquierda", "Empuja la fruta hacia la izquierda."],
      ["derecha", "mandar a la derecha", "Empuja la fruta hacia la derecha."],
    ], sensores: { color: ["color", "", "Cerca de 70: maduro. Cerca de 45: verde. Menos de 25: dañado."] },
  },
  tanque: { no: [4],
    fab: 3, nombre: "Tanque con sensor", precio: 780, zona: 7, que: "Guarda el jugo y llena botellas sin parar. Cada jarra sube el nivel 20 % y cada botella lo baja 5 %.",
    acciones: [
      ["abrir", "abrir la entrada", "Las jarras que llegan se vacían en el tanque. Sigue abierta hasta que la cierres."],
      ["cerrar", "cerrar la entrada", "Deja de entrar jugo."],
      ["botella", "llenar una botella", "Llena una botella y la saca. Si el nivel es menor que 5, sale a medias."],
    ], sensores: { nivel: ["nivel", " %", "Con más de 100 se derrama."] },
  },
  linea: { fab: 3, nombre: "Línea negra", precio: 2, zona: 7, piso: true, que: "El camino del robot. Va desde su base hasta el supermercado." },
  robot: {
    fab: 3, nombre: "Robot seguidor", precio: 450, zona: 8, que: "Sale de su base, sigue la línea negra y lleva hasta 6 productos al supermercado.",
    acciones: [
      ["cargar", "cargar uno", "En la base: espera un producto y lo sube. Lleva hasta 6."],
      ["motores", "motores", "Velocidad de cada rueda, de −100 a 100. Siguen girando hasta que los cambies.", [["i", "izq"], ["d", "der"]]],
      ["vuelta", "dar la vuelta", "Se detiene y gira media vuelta en su lugar."],
      ["descargar", "descargar todo", "En el supermercado: entrega lo que lleva."],
    ], sensores: { izq: ["sensor izq", "", "1 = ve la línea negra"], der: ["sensor der", "", "1 = ve la línea negra"], estacion: ["estación", "", "0 = en camino, 1 = en su base, 2 = en el supermercado"], carga: ["carga", "", "Cuántos productos lleva"] },
  },
  muelle: { fab: 3, nombre: "Supermercado", precio: 200, zona: 8, piso: true, que: "Paga 30 % más que el camión, pero solo recibe lo que trae el robot." },
  paletizador: {
    fab: 4, nombre: "Paletizador", precio: 1500, zona: 9, que: "Apila 4 cajas en una tarima, que vale {tarima}.",
    acciones: [
      ["apilar", "apilar una caja", "Espera una caja y la pone en el siguiente lugar de la tarima."],
      ["entregar", "entregar la tarima", "Pone la tarima en la cinta de adelante. Llena lleva 4 cajas."],
    ],
  },
  brazoang: {
    fab: 4, nombre: "Brazo por ángulos", precio: 690, zona: 10, que: "Apila 4 cajas en una tarima. La cinta está en base 0, altura 20. La tarima tiene dos lugares, en base 100 y base 160, y dos pisos, en altura 10 y altura 30.",
    acciones: [
      ["base", "girar la base a", "Gira todo el brazo, de 0 a 180 grados. La altura debe ser 50 o más para no chocar.", [["n", "", 0]]],
      ["altura", "altura a", "Sube o baja el brazo, de 0 a 90 grados.", [["n", "", 60]]],
      ["agarrar", "agarrar", "En la cinta: espera una caja y la agarra."],
      ["soltar", "soltar", "En la tarima: suelta la caja en ese lugar."],
      ["entregar", "entregar la tarima", "Pone la tarima en la cinta de adelante. El brazo debe estar arriba."],
    ],
  },
  congelador: {
    fab: 4, nombre: "Congelador", precio: 640, zona: 12, que: "Hace paletas sin parar. De cada mezcla salen 4. Con el motor prendido enfría, pero también junta escarcha.",
    acciones: [
      ["prender", "prender el motor", "La temperatura baja y la escarcha crece."],
      ["apagar", "apagar el motor", "La escarcha se derrite y la temperatura sube despacio."],
      ["paleta", "hacer una paleta", "Congela una paleta y la saca. Con más de −8 °C sale aguada."],
    ], sensores: { temperatura: ["temperatura", " °C", "Las paletas salen bien entre −8 y −28."], escarcha: ["escarcha", " %", "Con 100 el motor se tapa de hielo."], mezcla: ["mezcla", "", "Para cuántas paletas alcanza"] },
  },
  planta: { nombre: "Planta", precio: 15, zona: 0, adorno: true, que: "Una palmera para alegrar la fábrica." },
  lampara: { nombre: "Farol", precio: 25, zona: 0, adorno: true, que: "Da una luz cálida." },
  barriles: { nombre: "Barriles", precio: 20, zona: 0, adorno: true, que: "Barriles de cacao, como en las fábricas antiguas." },
};
/* Dos maneras de hacer lo mismo: se compran por separado y se pueden mezclar. [fácil o cara, la otra] */
export const PARES = [
  { que: "Soltar cacao", a: "tolva", b: "tolvas", va: "Barata. Tú calculas cuánto esperar, y si la línea se atrasa, derrama.", vb: "Más cara. Mira la cinta antes de soltar: si la programas bien, nunca derrama." },
  { que: "Tostar", a: "horno", b: "hornoe", va: "Barato y simple: cuentas los segundos. Tarda unos 3 s por saco.", vb: "Cuesta el triple, pero tuesta cerca de un 40 % más rápido porque guarda el calor. Hay que mirar dos sensores." },
  { que: "Moldear", a: "moldeadora", b: "dosificadora", va: "Más cara y fácil: un solo bloque llena un molde exacto.", vb: "Más barata, pero tú mueves la boquilla y abres y cierras la válvula. Si te pasas, derrama." },
  { que: "Empacar", a: "brazo", b: "brazoxy", va: "Cara y fácil: sabe sola dónde va cada barra.", vb: "Cuesta casi la mitad, pero tú programas cada movimiento con coordenadas." },
  { que: "Clasificar", a: "camara", b: "clasificadora", va: "Cara y fácil: un solo bloque separa las tres clases de fruta.", vb: "Cuesta menos de la tercera parte, pero tú pones los límites de color y decides por dónde sale cada fruta." },
  { que: "Embotellar", a: "moldeadora", b: "tanque", va: "Más barata: llena 4 botellas, espera y vuelve a empezar.", vb: "Más caro y casi el doble de rápido, porque llena sin parar. Hay que cuidar que no se derrame ni se vacíe." },
  { que: "Entregar", a: "camion", b: "robot", va: "Barato: basta una cinta hasta el camión.", vb: "El robot, la línea y el supermercado cuestan más de $650, pero ahí pagan 30 % más por todo." },
  { que: "Congelar", a: "moldeadora", b: "congelador", va: "Más barata: llena 4 moldes, espera y vuelve a empezar.", vb: "Hace paletas sin parar, pero hay que cuidar la temperatura y la escarcha a la vez." },
  { que: "Apilar", a: "paletizador", b: "brazoang", va: "Cara y fácil: un bloque apila cada caja en su lugar.", vb: "Cuesta menos de la mitad, pero tú decides los ángulos de cada movimiento." },
];
/* ¿Se usa esta máquina en esta fábrica? */
export const vale = (t, fab) => (MODULOS[t].fab || 1) <= fab && !MODULOS[t].no?.includes(fab);
/* El kit del alumno: los mismos pines que en la granja de drones. Se pueden leer desde cualquier máquina */
/* [nombre, unidad, código Arduino, máximo del control, valor sin tocar nada]. Con máximo 1 es un botón. Los tres primeros se abren antes */
export const KIT = {
  kboton: ["botón del kit", "", "digitalRead(4) == LOW", 1, 0], kperilla: ["perilla del kit", "", "analogRead(A3)", 1023, 512], kluz: ["luz del kit", "", "analogRead(A1)", 1023, 600],
  kboton2: ["botón 2 del kit", "", "digitalRead(5) == LOW", 1, 0], kcerca: ["obstáculo del kit", "", "digitalRead(7) == LOW", 1, 0], kinclina: ["inclinación del kit", "", "digitalRead(6) == HIGH", 1, 0], ksonido: ["sonido del kit", "", "analogRead(A5)", 1023, 100],
  ktemp: ["temperatura del kit", " °C", "dht.readTemperature()", 50, 22], kaire: ["aire del kit", " %", "dht.readHumidity()", 100, 60], khumedad: ["humedad del kit", "", "analogRead(A0)", 1023, 500], kagua: ["agua del kit", "", "analogRead(A2)", 1023, 300],
};
export const KIT1 = ["kboton", "kperilla", "kluz"], kitQuieto = () => Object.fromEntries(Object.entries(KIT).map(([k, q]) => [k, q[4]]));
export const LEDS = { v: ["verde", 10], a: ["amarillo", 9], r: ["rojo", 8] };
export const VARIABLES = ["x", "y", "n"];
/* Mejoras por tipo de máquina: todas las de ese tipo trabajan más rápido */
export const NIVELES = [1, 1.25, 1.6];
export const PRECIO_NIVEL = { tolva: [80, 200], tolvas: [100, 240], horno: [180, 450], hornoe: [260, 600], molino: [350, 800], moldeadora: [600, 1400], dosificadora: [360, 850], brazo: [900, 2000], brazoxy: [500, 1200], camara: [700, 1500], clasificadora: [220, 520], tanque: [900, 2000], robot: [500, 1200], paletizador: [1600, 3400], brazoang: [800, 1800], congelador: [800, 1800] };
/* Tamaños del galpón, en casillas */
export const GALPON = [{ w: 10, h: 7, precio: 0 }, { w: 13, h: 9, precio: 500 }, { w: 16, h: 11, precio: 1800 }];
export const COLORES = { menta: { nombre: "Menta", c: "#3FA796", precio: 0 }, frambuesa: { nombre: "Frambuesa", c: "#C8425F", precio: 60 }, cielo: { nombre: "Cielo", c: "#3C82C4", precio: 60 }, mora: { nombre: "Mora", c: "#7A55A8", precio: 120 }, dorado: { nombre: "Dorado", c: "#D9992B", precio: 250 } };

/* Tiempos en segundos con la máquina de nivel 1 */
export const T = { mano: 0.2, soltar: 0.4, tueste: 2.5, tuesteMin: 1.2, tuesteMax: 3.6, vuelta: 0.5, llenar: 0.4, enfriar: 1.2, barra: 0.25, brazo: 0.35, caja: 0.5, cinta: 1.5, eje: 0.06, pinza: 0.08, molde: 0.3, empuje: 0.25, foto: 0.5, botella: 0.4, giro: 0.6, subir: 0.2, bajar: 0.15, base: 0.3, altura: 0.12, apilar: 1.3, paleta: 0.4 };
/* Brazo por ángulos: dónde está cada cosa, y cuántos grados se puede fallar */
export const TARIMA = { bases: [100, 160], pisos: [10, 30], cinta: 20, segura: 50, margen: 8 };
export const MOLIDO = [0, 0.4, 0.65, 0.85, 1, 1, 0.95, 0.85, 0.7]; // calidad según las vueltas
export const programables = Object.keys(MODULOS).filter((k) => MODULOS[k].acciones);
