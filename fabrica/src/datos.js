/* Todo lo que se ajusta del juego: módulos, precios, tiempos y valores. Una sola tabla para la simulación, la tienda y el editor. */
export const TURNO = 120; // segundos de un turno de trabajo
export const INICIO = 200; // dinero al comenzar
export const COSTO_CACAO = 2;

/* Lo que se vende. «valor» es con calidad perfecta */
export const ETAPAS = {
  grano: { nombre: "cacao crudo", valor: 2.5 },
  tostado: { nombre: "cacao tostado", valor: 8 },
  quemado: { nombre: "cacao quemado", valor: 0 },
  pasta: { nombre: "pasta de chocolate", valor: 14 },
  barra: { nombre: "barra de chocolate", valor: 7 },
  caja: { nombre: "caja de chocolates", valor: 55 },
};

/* zona: la que hay que pasar para poder comprarlo (0 = desde el comienzo). acciones: [bloque, texto, qué hace] */
export const MODULOS = {
  cinta: { nombre: "Cinta", precio: 3, zona: 0, que: "Lleva los productos en la dirección de la flecha." },
  tolva: {
    nombre: "Tolva", precio: 40, zona: 0, que: "Suelta el cacao. Cada saco cuesta $2.",
    acciones: [["soltar", "soltar cacao", "Suelta un saco de cacao en la cinta de adelante. Si la cinta está ocupada, se derrama."]],
  },
  camion: { nombre: "Camión", precio: 30, zona: 0, que: "Vende todo lo que le llega." },
  repartidor: { nombre: "Repartidor", precio: 25, zona: 1, que: "Reparte por turnos hacia adelante y hacia los lados. Sirve para usar dos máquinas a la vez." },
  horno: {
    nombre: "Horno", precio: 90, zona: 1, que: "Tuesta el cacao: pasa de valer $2,50 a $8.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue un saco y lo mete en el horno."],
      ["encender", "encender el fuego", "Desde aquí el cacao se empieza a tostar."],
      ["apagar", "apagar el fuego", "El cacao deja de tostarse."],
      ["entregar", "entregar", "Pone el cacao en la cinta de adelante. El fuego debe estar apagado."],
    ],
  },
  molino: {
    nombre: "Molino", precio: 220, zona: 2, que: "Muele el cacao tostado y hace pasta, que vale $14.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue cacao tostado y lo pone entre las piedras."],
      ["girar", "dar una vuelta", "Las piedras dan una vuelta. Con 4 vueltas la pasta queda perfecta."],
      ["entregar", "entregar", "Pone la pasta en la cinta de adelante."],
    ],
  },
  moldeadora: {
    nombre: "Moldeadora", precio: 420, zona: 2, que: "De una pasta saca hasta 4 barras de $7.",
    acciones: [
      ["recibir", "recibir pasta", "Espera a que llegue una pasta de chocolate."],
      ["llenar", "llenar un molde", "Llena uno de los 4 moldes. Si llenas de más, se derrama."],
      ["entregar", "sacar las barras", "Saca las barras a la cinta. Si no esperaste a que se enfríen, salen deformes."],
    ],
  },
  brazo: {
    nombre: "Brazo empacador", precio: 700, zona: 2, que: "Empaca 6 barras en una caja que vale $55.",
    acciones: [
      ["tomar", "tomar una barra", "Espera a que llegue una barra y la agarra."],
      ["poner", "poner en la caja", "Pone en la caja lo que tiene agarrado."],
      ["cerrar", "cerrar y entregar la caja", "Cierra la caja y la pone en la cinta de adelante. Llena lleva 6 barras."],
    ],
  },
  planta: { nombre: "Planta", precio: 15, zona: 0, adorno: true, que: "Una palmera para alegrar la fábrica." },
  lampara: { nombre: "Farol", precio: 25, zona: 0, adorno: true, que: "Da una luz cálida." },
  barriles: { nombre: "Barriles", precio: 20, zona: 0, adorno: true, que: "Barriles de cacao, como en las fábricas antiguas." },
};
/* Lo que vendrá: se ve en la tienda, cerrado */
export const PRONTO = [["Tablero de mando", 3], ["Clasificadora", 4], ["Horno con termómetro", 5], ["Secadora", 6], ["Robot seguidor", 7], ["Tanque", 8], ["Brazo por ángulos", 10]];

/* Mejoras por tipo de máquina: todas las de ese tipo trabajan más rápido */
export const NIVELES = [1, 1.25, 1.6];
export const PRECIO_NIVEL = { tolva: [80, 200], horno: [180, 450], molino: [350, 800], moldeadora: [600, 1400], brazo: [900, 2000] };
/* Tamaños del galpón, en casillas */
export const GALPON = [{ w: 10, h: 7, precio: 0 }, { w: 13, h: 9, precio: 500 }, { w: 16, h: 11, precio: 1800 }];
export const COLORES = { menta: { nombre: "Menta", c: "#3FA796", precio: 0 }, frambuesa: { nombre: "Frambuesa", c: "#C8425F", precio: 60 }, cielo: { nombre: "Cielo", c: "#3C82C4", precio: 60 }, mora: { nombre: "Mora", c: "#7A55A8", precio: 120 }, dorado: { nombre: "Dorado", c: "#D9992B", precio: 250 } };

/* Tiempos en segundos con la máquina de nivel 1 */
export const T = { mano: 0.2, soltar: 0.4, tueste: 2.5, tuesteMin: 1.2, tuesteMax: 3.6, vuelta: 0.5, llenar: 0.4, enfriar: 1.2, barra: 0.25, brazo: 0.35, caja: 0.5, cinta: 1.5 };
export const MOLIDO = [0, 0.4, 0.65, 0.85, 1, 1, 0.95, 0.85, 0.7]; // calidad según las vueltas
export const programables = Object.keys(MODULOS).filter((k) => MODULOS[k].acciones);
