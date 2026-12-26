/* Todo lo que se ajusta del juego: módulos, precios, tiempos y valores. Una sola tabla para la simulación, la tienda y el editor. */
export const TURNO = 120; // segundos de un turno de trabajo
export const INICIO = 200; // dinero al comenzar

/* Las fábricas. Cada una tiene su producto, sus precios, su decoración y sus zonas. La cadena por dentro es la misma */
export const FABRICAS = {
  1: { nombre: "Fábrica de chocolate", corto: "Chocolate", zonas: [1, 2], precio: 0, costo: 2, color: "menta", que: "La primera: máquinas fáciles, un bloque por cada acción." },
  2: { nombre: "Fábrica de café", corto: "Café", zonas: [3, 4, 5], precio: 1500, costo: 3, color: "frambuesa", que: "Se vende más caro. Hay dos maneras de hacer cada proceso, y las máquinas se programan paso a paso." },
};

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
export const etapas = (fab) => (fab === 2 ? ETAPAS_CAFE : ETAPAS);
/* Los textos se escriben una vez, para el chocolate; aquí se adaptan a la fábrica. {tostado} se cambia por su precio */
const CAFE = [["pasta de chocolate", "carga de café molido"], ["cacao", "café"], ["Cacao", "Café"], ["barras", "fundas"], ["Barras", "Fundas"], ["barra", "funda"], ["Barra", "Funda"], ["pasta", "carga"], ["chocolates", "cafés"], ["chocolate", "café"], ["moldes", "puestos"], ["molde", "puesto"], ["Moldeadora", "Llenadora"], ["moldeadora", "llenadora"], ["Moldear", "Llenar"]].map(([a, b]) => [new RegExp(`\\b${a}\\b`, "g"), b]);
export const texto = (t, fab) => { const e = etapas(fab); let q = String(t).replace(/\{(\w+)\}/g, (_, k) => "$" + (k === "costo" ? FABRICAS[fab].costo : e[k].valor.toLocaleString("es-EC"))); if (fab === 2) for (const [a, b] of CAFE) q = q.replace(a, b); return q; };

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
  horno: {
    nombre: "Horno", precio: 90, zona: 1, que: "Tuesta el cacao: pasa de valer {grano} a {tostado}.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue un saco y lo mete en el horno."],
      ["encender", "encender el fuego", "Desde aquí el cacao se empieza a tostar."],
      ["apagar", "apagar el fuego", "El cacao deja de tostarse."],
      ["entregar", "entregar", "Pone el cacao en la cinta de adelante. El fuego debe estar apagado."],
    ],
  },
  hornoe: {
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
  dosificadora: {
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
];
export const VARIABLES = ["x", "y", "n"];
/* Lo que vendrá: se ve en la tienda, cerrado */
export const PRONTO = ["Clasificadora", "Robot seguidor", "Tanque"];

/* Mejoras por tipo de máquina: todas las de ese tipo trabajan más rápido */
export const NIVELES = [1, 1.25, 1.6];
export const PRECIO_NIVEL = { tolva: [80, 200], tolvas: [100, 240], horno: [180, 450], hornoe: [260, 600], molino: [350, 800], moldeadora: [600, 1400], dosificadora: [360, 850], brazo: [900, 2000], brazoxy: [500, 1200] };
/* Tamaños del galpón, en casillas */
export const GALPON = [{ w: 10, h: 7, precio: 0 }, { w: 13, h: 9, precio: 500 }, { w: 16, h: 11, precio: 1800 }];
export const COLORES = { menta: { nombre: "Menta", c: "#3FA796", precio: 0 }, frambuesa: { nombre: "Frambuesa", c: "#C8425F", precio: 60 }, cielo: { nombre: "Cielo", c: "#3C82C4", precio: 60 }, mora: { nombre: "Mora", c: "#7A55A8", precio: 120 }, dorado: { nombre: "Dorado", c: "#D9992B", precio: 250 } };

/* Tiempos en segundos con la máquina de nivel 1 */
export const T = { mano: 0.2, soltar: 0.4, tueste: 2.5, tuesteMin: 1.2, tuesteMax: 3.6, vuelta: 0.5, llenar: 0.4, enfriar: 1.2, barra: 0.25, brazo: 0.35, caja: 0.5, cinta: 1.5, eje: 0.06, pinza: 0.08, molde: 0.3 };
export const MOLIDO = [0, 0.4, 0.65, 0.85, 1, 1, 0.95, 0.85, 0.7]; // calidad según las vueltas
export const programables = Object.keys(MODULOS).filter((k) => MODULOS[k].acciones);
