/* Todo lo que se ajusta del juego: módulos, precios, tiempos y valores. Una sola tabla para la simulación, la tienda y el editor. */
import { ETAPAS_LECHE, MOD_LECHE, TIPOS } from "./leche.js"; import { MOD_PROCESOS, NIVEL_PROCESOS } from "./procesos.js"; export { TIPOS };
import { NUEVAS, MOD_NUEVAS, NIVEL_NUEVAS, PARES_NUEVOS, FIGURA } from "./nuevas.js";
export const TURNO = 120; // segundos de un turno de trabajo
export const INICIO = 200; // dinero al comenzar

/* Las fábricas. Cada una tiene su producto, sus precios, su decoración y sus zonas. La cadena por dentro es la misma */
export const FABRICAS = {
  1: { nombre: "Fábrica de chocolate", corto: "Chocolate", zonas: [1, 2], precio: 0, costo: 2, color: "menta", que: "La primera: máquinas fáciles, un bloque por cada acción." },
  2: { nombre: "Fábrica de café", corto: "Café", zonas: [3, 4, 5], precio: 1500, costo: 3, color: "frambuesa", que: "Se vende más caro. Hay dos maneras de hacer cada proceso, y las máquinas se programan paso a paso." },
  3: { nombre: "Fábrica de jugos", corto: "Jugos", zonas: [6, 7, 8, 9], precio: 4000, costo: 3, color: "dorado", que: "Los mangos llegan mezclados. Tus máquinas tienen que decidir, y un robot lleva los pedidos al supermercado." },
  4: { nombre: "Fábrica de helados", corto: "Helados", zonas: [10, 11, 14, 12, 15, 13], precio: 9000, costo: 4, color: "cielo", que: "Tú escoges las frutas: cada una se pela, se bate y se paga distinto. Creas tus propios bloques y las máquinas se avisan entre ellas." },
  5: { nombre: "Fábrica de juguetes", corto: "Juguetes", zonas: [16, 17, 18, 19], precio: 16000, costo: 6, color: "mora", que: "Figuras de madera de balsa. Tú dibujas el corte, lees la hoja de pedidos y controlas el horno con cuentas." },
  6: { nombre: "Fábrica de enlatados", corto: "Enlatados", zonas: [20, 21, 22, 23, 24], precio: 24000, costo: 5, color: "cielo", que: "Latas de atún. Programas cada módulo con sus sensores, y después los unes uno por uno hasta tener la fábrica entera." },
  7: { nombre: "Fábrica de leche", corto: "Leche", zonas: [25, 26, 27, 28], precio: 36000, costo: 8, color: "hacienda", que: "Una pasteurizadora de verdad: mides la leche que llega, le sacas la crema, la calientas a 72 °C y la pones en fundas." },
  8: { nombre: "Fábrica de rosas", corto: "Rosas", zonas: [29, 30, 31], precio: 52000, costo: 4, color: "rosal", que: "Rosas de exportación, de Cayambe para el mundo. Mides cada tallo contando pasos y armas ramos con figuras: círculos, estrellas y espirales." },
  9: { nombre: "Fábrica de vidrio", corto: "Vidrio", zonas: [32, 33, 34], precio: 70000, costo: 10, color: "brasa", que: "Vidrio soplado al rojo vivo. Tú inventas la forma de cada pieza, cuidas que no se enfríe y después la enfrías muy despacio para que no se raje." },
  10: { nombre: "Fábrica de carros", corto: "Carros", zonas: [35, 36, 37, 38], precio: 95000, costo: 40, color: "motor", que: "Carros eléctricos: un robot suelda con chispas, eliges el color, buscas cada parte en un carrusel y pruebas los frenos en la pista." },
};
export const fabDe = (zona) => +Object.keys(FABRICAS).find((k) => FABRICAS[k].zonas.includes(zona)) || 1;
/* La fruta no llega pareja: siempre en este mismo orden. luz = lo que marca el sensor de color (0 a 100) */
export const FRUTA = { orden: ["madura", "madura", "verde", "madura", "mala", "madura", "verde", "madura", "madura", "mala"], luz: { madura: 72, verde: 45, mala: 14 }, q: { madura: 1, verde: 0.6, mala: 0 }, varia: [0, 4, -3, 6, -5, 2, -1], nombre: { madura: "maduro", verde: "verde", mala: "dañado" }, lavar: 12 };
/* Helados: cada fruta se prepara y se bate a su manera, y la más trabajosa paga más. n = lo que marca el sensor «fruta»; v = cuántas veces vale lo que vale el coco.
   sucio, cascara y pepas llegan distintos cada vez, en este orden. fuerza = [mínima, máxima] para pelar sin desperdiciar */
export const FRUTAS = {
  mora: { n: 1, nombre: "mora", costo: 3, v: 1.1, sucio: [75, 100, 50, 100, 75], cascara: [0], pepas: [0], vueltas: 3, color: "#7A2A5E", color2: "#A8407F", dif: "Fácil", como: ["Lavar hasta que esté limpia: a veces son 2 lavadas y a veces 4.", "No se pela ni se corta: se deshace."] },
  mango: { n: 2, nombre: "mango", costo: 4, v: 1.5, sucio: [25, 50, 25], cascara: [75, 100, 50, 100], pepas: [25], fuerza: [20, 40], vueltas: 4, color: "#FFA829", color2: "#FFC35C", dif: "Media", como: ["Lavar hasta que esté limpio.", "Pelar con fuerza de 20 a 40, hasta que no tenga cáscara.", "Cortar y sacar la pepa."] },
  pina: { n: 3, nombre: "piña", costo: 5, v: 2.1, sucio: [0], cascara: [100, 75, 100, 125], pepas: [50, 75, 50], fuerza: [60, 90], vueltas: 5, color: "#F7D54A", color2: "#FFE98A", dif: "Difícil", como: ["No hace falta lavarla.", "Pelar con fuerza de 60 a 90: su cáscara es dura.", "Cortar y sacar el centro, hasta que no quede nada."] },
  guana: { n: 4, nombre: "guanábana", costo: 6, v: 2.7, sucio: [25, 50], cascara: [50, 75, 100], pepas: [100, 75, 100, 50], fuerza: [5, 15], vueltas: 6, color: "#EDF3DC", color2: "#FFFFFF", dif: "Muy difícil", como: ["Lavar hasta que esté limpia.", "Pelar muy suave, con fuerza de 5 a 15: es blandita.", "Cortar y sacar las pepas. Tiene muchas."] },
  coco: { n: 5, nombre: "coco", costo: 4, v: 1, vueltas: 4, color: "#FFF8EA", color2: "#FFFDF5", dif: "Muy fácil", como: ["Llega rallado: pasa directo al mezclador."] },
};
export const frutaN = (n) => Object.values(FRUTAS).find((q) => q.n === n)?.nombre || "nada";
export const CONST = (k) => FRUTAS[k].nombre.normalize("NFD").replace(/[^a-z]/g, "").toUpperCase();
/* Llenadora por capas: cuántas capas salen de una mezcla, y cuánto más vale la paleta según sus sabores distintos */
export const CAPAS = { mezcla: 16, tope: 48, bono: [1, 1, 1.2, 1.45, 1.75, 1.75] };
/* Juguetes: la figura sale del dibujo que hace la cortadora en una tabla de 8 × 6. ini = dónde empieza; m = avances [dx, dy], uno por corte */
export const TABLA = { w: 8, h: 6 };
export const FIGURAS = {
  cubo: { nombre: "cubo", v: 1, dif: "Fácil", ini: [2, 1], m: [[4, 0], [0, 4], [-4, 0], [0, -4]] },
  casa: { nombre: "casa", v: 1.2, dif: "Media", ini: [2, 0], m: [[4, 0], [0, 3], [-2, 2], [-2, -2], [0, -3]] },
  piramide: { nombre: "pirámide", v: 1.9, dif: "Con «repetir»", ini: [0, 1], m: [...[1, 2, 3, 4].flatMap(() => [[0, 1], [1, 0]]), ...[1, 2, 3, 4].flatMap(() => [[1, 0], [0, -1]]), [-8, 0]] },
  barco: { nombre: "barco", v: 2.1, dif: "Difícil", ini: [2, 0], m: [[4, 0], [2, 2], [-1, 0], [-3, 4], [0, -4], [-4, 0], [2, -2]] },
  avion: { nombre: "avión", v: 2.7, dif: "Muy difícil", ini: [4, 6], m: [[1, -2], [3, -2], [0, -1], [-3, 1], [0, -1], [1, -1], [-4, 0], [1, 1], [0, 1], [-3, -1], [0, 1], [3, 2], [1, 2]] },
};
export const puntosDe = (k) => { let [x, y] = FIGURAS[k].ini; return FIGURAS[k].m.map(([a, b]) => { const p = [x, y]; x += a; y += b; return p; }); };
export const PINTURAS = { 1: { nombre: "rojo", c: "#D93A3A" }, 2: { nombre: "amarillo", c: "#F6BE2C" }, 3: { nombre: "azul", c: "#2F7FD0" } };
/* La hoja de pedidos: 12 lugares, y al llegar al último vuelve al primero. Cambia en cada turno; en la competencia es la misma para todos */
export const HOJAS = [[1, 2, 2, 3, 1, 3, 2, 1, 1, 3, 3, 2], [3, 1, 2, 2, 3, 1, 1, 2, 3, 3, 1, 2], [2, 2, 1, 3, 3, 1, 2, 3, 1, 1, 2, 3], [1, 3, 3, 2, 1, 2, 2, 3, 3, 1, 2, 1], [3, 2, 1, 1, 2, 3, 3, 1, 2, 2, 1, 3]];
/* Lo que paga la ventanilla: de 0,8 veces si ningún color es el pedido, a 1,6 veces si todos lo son */
export const PEDIDO = [0.8, 0.8];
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
  fruta: { nombre: "fruta entera", valor: 5 }, pulpa: { nombre: "fruta preparada", valor: 13 }, pasta: { nombre: "mezcla de helado", valor: 34 }, barra: { nombre: "paleta", valor: 20 }, caja: { nombre: "caja de paletas", valor: 150 }, tarima: { nombre: "tarima de helados", valor: 800 },
};
/* Enlatados: gramos que debe llevar la lata, cuánto cae por segundo (cambia de una lata a otra), y qué latas llegan golpeadas o con la tapa floja */
export const LATA = { peso: [150, 170], tope: 200, caudal: [200, 150, 230, 180, 120, 210], gota: 8, atun: 0.02, giro: [25, 20, 34, 25, 18], cierre: [95, 125], golpe: 7, fuga: 9, vacia: 2, falla: 4, devuelta: 30,
  surtido: [[1, 1, 1, 1, 1, 1], [1, 0, 1, 1, 1, 1], [1, 1, 1, 0, 0, 1], [1, 1, 0, 1, 1, 0]] };
const ETAPAS_LATA = {
  grano: { nombre: "lata vacía", valor: 7 }, tostado: { nombre: "lata vacía", valor: 7 }, quemado: { nombre: "lata dañada", valor: 0 },
  llena: { nombre: "lata sin tapa", valor: 34 }, barra: { nombre: "lata de atún", valor: 115 }, caja: { nombre: "caja de atún", valor: 900 }, tarima: { nombre: "tarima de atún", valor: 4900 },
};
const ETAPAS_JUGUETE = {
  grano: { nombre: "tablón de balsa", valor: 9 }, tostado: { nombre: "tablón de balsa", valor: 9 }, quemado: { nombre: "madera dañada", valor: 0 },
  pieza: { nombre: "figura sin pintar", valor: 20 }, mojada: { nombre: "figura con pintura fresca", valor: 25 }, barra: { nombre: "figura terminada", valor: 40 }, caja: { nombre: "caja de figuras", valor: 300 }, tarima: { nombre: "tarima de figuras", valor: 1600 },
};
export const etapas = (fab) => ({ 2: ETAPAS_CAFE, 3: ETAPAS_JUGO, 4: ETAPAS_HELADO, 5: ETAPAS_JUGUETE, 6: ETAPAS_LATA, 7: ETAPAS_LECHE })[fab] || NUEVAS[fab]?.ETAPAS || ETAPAS;
/* El nombre de una figura, un ramo, una forma o un modelo */
export const nombreFig = (fab, k) => (FIGURA[fab] || (fab === 7 ? TIPOS : FIGURAS))[k]?.nombre || k;
/* Los textos se escriben una vez, para el chocolate; aquí se adaptan a la fábrica. {tostado} se cambia por su precio */
/* Cómo recibe cada fábrica su materia prima. La máquina se programa igual en todas, pero el mecanismo es el de una planta de verdad */
const MECA = { m_tolva: { 1: "Una cadena de baldes sube el cacao y lo deja caer a la cinta.", 2: "Inclina el saco y el café cae por una criba a la cinta.", 3: "Levanta la gaveta de mangos y la voltea sobre los rodillos.", 4: "Una banda con listones saca la fruta de la tina y la sube a la cinta.", 5: "Guarda los tablones en pila y un empujador saca el de abajo.", 6: "Las latas llegan por pisos en una tarima y un empujador las pasa a la cinta." } };
const RECIBE = { 1: ["noria", "Noria"], 2: ["vaciadora", "Vaciadora"], 3: ["volcadora", "Volcadora"], 4: ["elevadora", "Elevadora"], 5: ["alimentadora", "Alimentadora"], 6: ["despaletizadora", "Despaletizadora"] };
const palabras = (l) => l.map(([a, b]) => [new RegExp(`(?<![\\wáéíóúñ])${a}(?![\\wáéíóúñ])`, "g"), b]);
const TOSTADOR = [["horno eléctrico", "tostador eléctrico"], ["Horno eléctrico", "Tostador eléctrico"], ["hornos", "tostadores"], ["horno", "tostador"], ["Horno", "Tostador"]];
const CAMBIOS = {
  1: palabras(TOSTADOR),
  2: palabras([...TOSTADOR, ["Las piedras dan", "Los discos dan"], ["las piedras", "los discos"], ["pasta de chocolate", "carga de café molido"], ["cacao", "café"], ["Cacao", "Café"], ["barras", "fundas"], ["Barras", "Fundas"], ["barra", "funda"], ["Barra", "Funda"], ["pasta", "carga"], ["chocolates", "cafés"], ["chocolate", "café"], ["moldes", "puestos"], ["molde", "puesto"], ["Moldeadora", "Llenadora"], ["moldeadora", "llenadora"], ["Moldear", "Llenar"]]),
  3: palabras([["pasta de chocolate", "jarra de jugo"], ["cacao tostado", "mango"], ["cacao", "mango"], ["Cacao", "Mango"], ["Muele", "Exprime"], ["Molino", "Despulpador"], ["molino", "despulpador"], ["sin moler", "sin exprimir"], ["Las piedras dan una vuelta", "El tornillo da una vuelta"], ["las piedras", "la malla"], ["barras", "botellas"], ["Barras", "Botellas"], ["barra", "botella"], ["Barra", "Botella"], ["pasta", "jarra"], ["chocolate", "jugo"], ["moldes", "puestos"], ["molde", "puesto"], ["Moldeadora", "Embotelladora"], ["moldeadora", "embotelladora"], ["Moldear", "Embotellar"], ["se enfríen", "se tapen"], ["enfriarse", "taparse"], ["deformes", "mal tapadas"], ["sacos", "cajones"], ["saco", "cajón"]]),
  4: palabras([["Suelta el cacao", "Suelta la fruta"], ["Suelta cacao y", "Suelta fruta y"], ["Cada saco cuesta", "El balde de coco cuesta"], ["pasta de chocolate", "mezcla de coco"], ["cacao tostado", "coco"], ["cacao", "coco"], ["Cacao", "Coco"], ["Muele", "Bate"], ["Molino", "Mezclador"], ["molino", "mezclador"], ["sin moler", "sin batir"], ["Las piedras dan", "Las aspas dan"], ["las piedras", "las aspas"], ["barras", "paletas"], ["Barras", "Paletas"], ["barra", "paleta"], ["Barra", "Paleta"], ["pastas", "mezclas"], ["pasta", "mezcla"], ["chocolate", "helado"], ["Moldeadora", "Paletera"], ["moldeadora", "paletera"], ["Moldear", "Congelar"], ["se enfríen", "se congelen"], ["enfriarse", "congelarse"], ["sacos", "baldes"], ["saco", "balde"]]),
  5: palabras([["Suelta el cacao", "Suelta la balsa"], ["cacao tostado", "tablón"], ["cacao", "balsa"], ["Cacao", "Balsa"], ["barras", "figuras"], ["Barras", "Figuras"], ["barra", "figura"], ["Barra", "Figura"], ["chocolates", "figuras"], ["chocolate", "juguete"], ["sacos", "tablones"], ["saco", "tablón"]]),
  6: palabras([["Suelta el cacao", "Suelta latas vacías"], ["Suelta cacao y", "Suelta latas y"], ["Suelta un saco de cacao", "Suelta una lata vacía"], ["Cada saco", "Cada lata"], ["un saco", "una lata"], ["cacao tostado", "lata"], ["cacao", "lata"], ["Cacao", "Lata"], ["barras", "latas"], ["Barras", "Latas"], ["barra", "lata"], ["Barra", "Lata"], ["chocolates", "latas"], ["chocolate", "atún"], ["sacos", "latas"], ["saco", "lata"]]),
  7: palabras([["Suelta el cacao", "Bombea la leche"], ["cacao", "leche"], ["Cacao", "Leche"], ["chocolates", "fundas"], ["barras", "fundas"], ["Barras", "Fundas"], ["barra", "funda"], ["Barra", "Funda"], ["cajas", "gavetas"], ["Cajas", "Gavetas"], ["caja", "gaveta"], ["Caja", "Gaveta"], ["sacos", "lotes"], ["saco", "lote"], ["La tolva suelta", "La recepción manda"], ["la tolva", "la recepción"], ["La tolva", "La recepción"]]),
  8: palabras([["Suelta el cacao", "Manda rosas"], ["cacao", "rosas"], ["Cacao", "Rosas"], ["chocolates", "ramos"], ["barras", "ramos"], ["Barras", "Ramos"], ["barra", "ramo"], ["Barra", "Ramo"], ["La barra", "El ramo"], ["cajas", "tabacos"], ["Cajas", "Tabacos"], ["sacos", "rosas"], ["saco", "rosa"], ["La tolva suelta", "El cable vía trae"], ["la tolva", "el cable vía"], ["La tolva", "El cable vía"]]),
  9: palabras([["Suelta el cacao", "Suelta gotas de vidrio"], ["cacao", "vidrio"], ["Cacao", "Vidrio"], ["chocolates", "piezas"], ["barras", "piezas"], ["Barras", "Piezas"], ["barra", "pieza"], ["Barra", "Pieza"], ["sacos", "gotas"], ["saco", "gota"], ["la tolva", "el horno de fundición"], ["La tolva", "El horno de fundición"]]),
  10: palabras([["cacao", "acero"], ["Cacao", "Acero"], ["barras", "carros"], ["barra", "carro"], ["sacos", "chasis"], ["saco", "chasis"], ["figuras", "carrocerías"], ["Figuras", "Carrocerías"], ["figura", "carrocería"], ["Figura", "Carrocería"], ["juguetes", "carros"], ["juguete", "carro"], ["la tolva", "la prensa"], ["La tolva", "La prensa"]]),
};
for (const [f, [a, b]] of Object.entries(RECIBE)) CAMBIOS[f].unshift(...palabras([["tolvas", a + "s"], ["Tolvas", b + "s"], ["tolva", a], ["Tolva", b]]));
export const texto = (t, fab) => { const e = etapas(fab); let q = String(t).replace(/\{(\w+)\}/g, (_, k) => (k === "costo" || e[k] ? "$" + (k === "costo" ? FABRICAS[fab].costo : e[k].valor.toLocaleString("es-EC")) : MECA[k]?.[fab] || `{${k}}`)); for (const [a, b] of CAMBIOS[fab] || []) q = q.replace(a, b); return q.replaceAll("choco·late", "chocolate"); }; // «choco·late»: el que es chocolate en cualquier fábrica

/* zona: la que hay que pasar para poder comprarlo (0 = desde el comienzo). acciones: [bloque, texto, qué hace] */
export const MODULOS = {
  cinta: { nombre: "Cinta", precio: 3, zona: 0, que: "Lleva los productos en la dirección de la flecha." },
  tolva: { no: [7],
    nombre: "Tolva", precio: 40, zona: 0, fuente: true, que: "{m_tolva} Cada saco cuesta {costo}.",
    acciones: [["soltar", "soltar cacao", "Suelta un saco de cacao en la cinta de adelante. Si la cinta está ocupada, se derrama."]],
  },
  tolvas: { no: [7],
    fab: 2, nombre: "Tolva con sensor", precio: 130, zona: 5, fuente: true, que: "{m_tolva} Tiene un sensor que ve si la cinta está ocupada.",
    acciones: [["soltar", "soltar cacao", "Suelta un saco de cacao en la cinta de adelante."]], sensores: { cinta: ["cinta ocupada", "", "1 = hay un saco, 0 = libre"] },
  },
  camion: { nombre: "Camión", precio: 30, zona: 0, que: "Vende todo lo que le llega." },
  repartidor: { nombre: "Repartidor", precio: 25, zona: 1, que: "Reparte por turnos hacia adelante y hacia los lados. Sirve para usar dos máquinas a la vez." },
  horno: { no: [3, 4, 5, 6, 7],
    nombre: "Horno", precio: 90, zona: 1, que: "Tuesta el cacao: pasa de valer {grano} a {tostado}.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue un saco y lo mete en el horno."],
      ["encender", "encender el fuego", "Desde aquí el cacao se empieza a tostar."],
      ["apagar", "apagar el fuego", "El cacao deja de tostarse."],
      ["entregar", "entregar", "Pone el cacao en la cinta de adelante. El fuego debe estar apagado."],
    ],
  },
  hornoe: { no: [3, 4, 5, 6, 7],
    fab: 2, nombre: "Horno eléctrico", precio: 280, zona: 5, que: "Tuesta el cacao entre 140 y 190 °C. Guarda el calor de un saco para el siguiente.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue un saco y lo mete."],
      ["encender", "encender la resistencia", "La temperatura empieza a subir, rápido."],
      ["apagar", "apagar la resistencia", "La temperatura baja despacio: el horno guarda el calor."],
      ["entregar", "entregar", "Saca el cacao a la cinta. No hace falta que esté frío."],
    ], sensores: { temperatura: ["temperatura", " °C", "Tuesta entre 140 y 190. Con más de 190 quema."], tueste: ["tueste", " %", "Con 100 está perfecto."] },
  },
  molino: { no: [5, 6, 7],
    nombre: "Molino", precio: 220, zona: 2, que: "Muele el cacao tostado y hace una pasta, que vale {pasta}.",
    acciones: [
      ["recibir", "recibir cacao", "Espera a que llegue cacao tostado y lo pone entre las piedras."],
      ["girar", "dar una vuelta", "Las piedras dan una vuelta. Con 4 vueltas la pasta queda perfecta."],
      ["entregar", "entregar", "Pone la pasta en la cinta de adelante."],
    ], desde: 4, sensores: { fruta: ["fruta", "", "Qué fruta tiene adentro"] },
  },
  moldeadora: { no: [5, 6, 7],
    nombre: "Moldeadora", precio: 420, zona: 2, que: "De una pasta saca hasta 4 barras de {barra}.",
    acciones: [
      ["recibir", "recibir pasta", "Espera a que llegue una pasta de chocolate."],
      ["llenar", "llenar un molde", "Llena uno de los 4 moldes. Si llenas de más, se derrama."],
      ["entregar", "sacar las barras", "Saca las barras a la cinta. Si no esperaste a que se enfríen, salen deformes."],
    ],
  },
  dosificadora: { no: [3, 4, 5, 6, 7],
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
    ], desde: 4, sensores: { hay: ["hay algo", "", "1 = hay una pieza esperando en la cinta"], tiene: ["pinza con algo", "", "1 = la pinza la agarró"] },
  },
  camara: { no: [4, 5, 6, 7],
    fab: 3, nombre: "Cámara clasificadora", precio: 620, zona: 5, que: "Reconoce cada mango y lo separa sola: los maduros adelante, los verdes a la izquierda y los dañados a la derecha.",
    acciones: [["separar", "separar una fruta", "Espera una fruta, la reconoce y la manda por su lado."]],
  },
  clasificadora: { no: [4, 5, 6, 7],
    fab: 3, nombre: "Clasificadora", precio: 180, zona: 6, que: "Mide el color de cada mango y lo manda por donde tú digas.",
    acciones: [
      ["recibir", "recibir fruta", "Espera a que llegue un mango y lo pone frente al sensor."],
      ["adelante", "mandar adelante", "Empuja la fruta hacia adelante."],
      ["izquierda", "mandar a la izquierda", "Empuja la fruta hacia la izquierda."],
      ["derecha", "mandar a la derecha", "Empuja la fruta hacia la derecha."],
    ], sensores: { color: ["color", "", "Cerca de 70: maduro. Cerca de 45: verde. Menos de 25: dañado."] },
  },
  tanque: { no: [4, 5, 6, 7],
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
    ], sensores: { izq: ["sensor izq", "", "1 = ve la línea negra"], der: ["sensor der", "", "1 = ve la línea negra"], estacion: ["estación", "", "0 = en camino, 1 = en su base, 2 = en el supermercado"], carga: ["carga", "", "Cuántos productos lleva"], cerca: ["algo adelante", "", "1 = hay algo en el camino"] },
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
    ], sensores: { hay: ["hay algo", "", "1 = hay una caja esperando en la cinta"], tiene: ["pinza con algo", "", "1 = la pinza la agarró"], pila: ["cajas debajo", "", "Cuántas hay ya en ese lado de la tarima: 0, 1 o 2"] },
  },
  peladora: { no: [5, 6, 7],
    fab: 4, nombre: "Peladora automática", precio: 1400, zona: 11, que: "Reconoce cualquier fruta y la deja lista: lavada, pelada y sin pepas. Tarda más y desperdicia un poco.",
    acciones: [["preparar", "preparar una fruta", "Espera una fruta entera, la prepara y la entrega."]],
  },
  meson: { no: [5, 6, 7],
    fab: 4, nombre: "Mesa de frutas", precio: 480, zona: 14, que: "Prepara la fruta paso a paso. Cada fruta se trata distinto: mira el recetario.",
    acciones: [
      ["recibir", "recibir fruta", "Espera a que llegue una fruta entera y la pone en la mesa."],
      ["lavar", "lavar", "Un chorro de agua. Quita 25 % de lo sucio."],
      ["pelar", "pelar con fuerza", "Pasa la cuchilla una vez y quita 25 % de la cáscara. Muy suave no corta; muy fuerte desperdicia fruta.", [["n", "", 30]]],
      ["cortar", "cortar en dos", "Abre la fruta para llegar a las pepas."],
      ["pepas", "sacar pepas", "Quita 25 % de las pepas, o del centro de la piña. La fruta debe estar cortada."],
      ["entregar", "entregar", "Pone la fruta preparada en la cinta de adelante."],
    ], sensores: { fruta: ["fruta", "", "Qué fruta está en la mesa"], sucio: ["sucio", " %", "Con 0 está limpia"], cascara: ["cáscara", " %", "Con 0 está pelada"], pepas: ["pepas", " %", "Con 0 ya no tiene"] },
  },
  capas: { no: [5, 6, 7],
    fab: 4, nombre: "Llenadora por capas", precio: 980, zona: 15, que: "Hace helados de Salcedo: 4 capas en cada paleta. Mientras más sabores distintos, más pagan. De cada mezcla salen 16 capas.",
    acciones: [
      ["recibir", "recibir mezcla", "Espera una mezcla y la guarda en el tanque de su sabor. Alcanza para 16 capas."],
      ["capa", "poner capa de", "Pone una capa de ese sabor en el molde. Entran 4.", [["fr", ""]]],
      ["congelar", "congelar la capa", "Endurece la última capa. Si no, se mezcla con la siguiente."],
      ["entregar", "sacar la paleta", "Saca la paleta a la cinta. Debe tener 4 capas congeladas."],
    ], sensores: { ...Object.fromEntries(Object.entries(FRUTAS).map(([k, q]) => ["s" + k, ["queda " + q.nombre, "", "Para cuántas capas alcanza"]])), hay: ["llegó mezcla", "", "1 = hay una mezcla esperando en la entrada"] },
  },
  congelador: { no: [5, 6, 7],
    fab: 4, nombre: "Congelador", precio: 640, zona: 12, que: "Hace paletas sin parar. De cada mezcla salen 4. Con el motor prendido enfría, pero también junta escarcha.",
    acciones: [
      ["prender", "prender el motor", "La temperatura baja y la escarcha crece."],
      ["apagar", "apagar el motor", "La escarcha se derrite y la temperatura sube despacio."],
      ["paleta", "hacer una paleta", "Congela una paleta y la saca. Con más de −8 °C sale aguada."],
    ], sensores: { temperatura: ["temperatura", " °C", "Las paletas salen bien entre −8 y −28."], escarcha: ["escarcha", " %", "Con 100 el motor se tapa de hielo."], mezcla: ["mezcla", "", "Para cuántas paletas alcanza"] },
  },
  troqueladora: { no: [6, 7],
    fab: 5, nombre: "Troqueladora", precio: 1500, zona: 13, que: "Corta de un golpe la figura que escojas. No hay que dibujarla, pero es más lenta y deja bordes ásperos.",
    acciones: [["troquelar", "troquelar", "Espera un tablón, corta la figura y la entrega.", [["fg", ""]]]],
  },
  cortadora: { no: [6, 7],
    fab: 5, nombre: "Cortadora", precio: 520, zona: 16, que: "Una punta dibuja el corte en una tabla de 8 × 6. Lo que dibujes es el juguete que sale: mira los planos.",
    acciones: [
      ["recibir", "recibir tablón", "Espera un tablón y lo pone en la mesa. La punta empieza en 0, 0."],
      ["ir", "ir a", "Lleva la punta a ese lugar sin cortar: x de 0 a 8, y de 0 a 6.", [["x", "x"], ["y", "y"]]],
      ["cortar", "cortar", "Corta en línea recta desde donde está la punta. Los números dicen cuánto avanza, no a dónde llega.", [["dx", "→"], ["dy", "↑"]]],
      ["entregar", "entregar", "Pone la figura en la cinta de adelante."],
    ],
  },
  pintadora: { no: [6, 7],
    fab: 5, nombre: "Pintadora", precio: 360, zona: 16, que: "Pinta cada figura del color que digas. Cambiar de color toma tiempo y cuesta $1 en limpiar.",
    acciones: [
      ["recibir", "recibir figura", "Espera una figura sin pintar."],
      ["pintar", "pintar de", "Pinta la figura. El color puede ser una variable: 1 = rojo, 2 = amarillo, 3 = azul.", [["k", ""]]],
      ["entregar", "entregar", "Pone la figura en la cinta. La pintura sale fresca: falta secarla."],
    ],
  },
  ventilador: { no: [6, 7],
    fab: 5, nombre: "Ventilador", precio: 260, zona: 16, que: "Seca la pintura con aire. Es fácil, pero lento.",
    acciones: [["secar", "secar una figura", "Espera una figura recién pintada, la seca y la entrega."]],
  },
  hornop: { no: [6, 7],
    fab: 5, nombre: "Horno de pintura", precio: 720, zona: 18, que: "Seca rápido entre 56 y 64 °C. Con menos demora, y con más la pintura hace burbujas. Por ratos entra aire frío o caliente: hay que corregir todo el tiempo.",
    acciones: [
      ["recibir", "recibir figura", "Espera una figura recién pintada y la mete."],
      ["potencia", "potencia en", "De 0 a 100. El horno se queda con esa potencia hasta que la cambies.", [["n", "", 40]]],
      ["entregar", "entregar", "Pone la figura en la cinta. Debe estar seca."],
    ], sensores: { temperatura: ["temperatura", " °C", "Lo mejor es entre 56 y 64"], seco: ["seco", " %", "Con 100 está lista"], tono: ["color", "", "1 rojo, 2 amarillo, 3 azul"] },
  },
  ventanilla: { no: [6, 7], fab: 5, nombre: "Ventanilla de pedidos", precio: 650, zona: 17, que: "Vende según la hoja de pedidos. Si los colores llegan en el orden de la hoja paga hasta 60 % más; si no, paga 20 % menos." },
  almacen: { no: [7],
    fab: 6, nombre: "Brazo del almacén", precio: 460, zona: 20, fuente: true, que: "Saca latas vacías de un estante de 3 columnas y 2 pisos, y las pone en la cinta. Al por mayor, cada lata cuesta $2.",
    acciones: [
      ["ir", "ir a", "Lleva la pinza a un lugar del estante: columna de 1 a 3, piso de 1 a 2.", [["x", "col."], ["y", "piso"]]],
      ["tomar", "tomar la lata", "Cierra la pinza. Si no hay lata en ese lugar, se cierra vacía y pierde tiempo."],
      ["banda", "ir a la cinta", "Lleva la pinza sobre la cinta de adelante."],
      ["soltar", "soltar", "Abre la pinza sobre la cinta. Si está ocupada, la lata se cae."],
      ["pedir", "pedir más latas", "Llena los lugares vacíos del estante. A veces el pedido llega incompleto."],
    ], sensores: { hay: ["hay lata", "", "1 = hay una lata frente a la pinza"], cinta: ["cinta ocupada", "", "1 = hay una lata, 0 = libre"], quedan: ["quedan", "", "Cuántas latas hay en el estante"] },
  },
  enlatadora: { no: [7],
    fab: 6, nombre: "Enlatadora automática", precio: 2600, zona: 19, que: "Llena y tapa sola. Es un solo bloque, pero es más lenta y pierde 10 % de calidad.",
    acciones: [["enlatar", "enlatar una lata", "Espera una lata vacía, la llena, la tapa y la entrega."]],
  },
  llenado: { no: [7],
    fab: 6, nombre: "Estación de llenado", precio: 540, zona: 21, que: "La lata viaja por la banda de la estación. Un sensor avisa cuando llega debajo de la válvula y una balanza la pesa. Lo justo es de 150 a 170 gramos.",
    acciones: [ ["avanza", "prender la banda", "La banda de la estación se mueve. Si hay una lata en la entrada, la mete."], ["para", "parar la banda", "La banda se detiene donde está."],
      ["abrir", "abrir la válvula", "Cae atún hasta que la cierres. Si no hay lata debajo, se riega."], ["cerrar", "cerrar la válvula", "Deja de caer. Todavía gotean unos 8 gramos."],
    ], sensores: { llego: ["lata en posición", "", "1 = hay una lata justo debajo"], peso: ["peso", " g", "Lo justo es de 150 a 170"] },
  },
  tapado: { no: [7],
    fab: 6, nombre: "Estación de tapado", precio: 620, zona: 22, que: "Un cabezal toma una tapa, baja y gira para sellarla. El cierre debe quedar entre 95 y 125 %.",
    acciones: [ ["avanza", "prender la banda", "La banda de la estación se mueve. Si hay una lata en la entrada, la mete."], ["para", "parar la banda", "La banda se detiene donde está."],
      ["tomar", "tomar una tapa", "El imán levanta una tapa. A veces no la agarra: mira el sensor."], ["bajar", "bajar el cabezal", "Baja y pone la tapa sobre la lata."], ["sellar", "dar un giro", "Aprieta la tapa. Unas necesitan más giros que otras."], ["subir", "subir el cabezal", "Hay que subirlo antes de mover la banda."],
    ], sensores: { llego: ["lata en posición", "", "1 = hay una lata justo debajo"], tapa: ["tiene tapa", "", "1 = el cabezal tiene una tapa"], cierre: ["cierre", " %", "Bien sellada: de 95 a 125"] },
  },
  rayos: { no: [7],
    fab: 6, nombre: "Túnel de rayos X", precio: 1300, zona: 19, que: "Revisa cada lata y bota sola las malas. Es un solo bloque, pero es más lento.",
    acciones: [["revisar", "revisar una lata", "Espera una lata, la revisa y la entrega solo si está buena."]],
  },
  revision: { no: [7],
    fab: 6, nombre: "Estación de revisión", precio: 420, zona: 23, que: "Mide cada lata y bota las malas antes de empacar. Una sola lata mala en la caja y el cliente paga menos de la mitad.",
    acciones: [ ["avanza", "prender la banda", "La banda de la estación se mueve. Si hay una lata en la entrada, la mete."], ["para", "parar la banda", "La banda se detiene donde está."], ["botar", "botar la lata", "La empuja al tacho de reciclaje."], ["apartar", "mandar a la derecha", "La saca por el lado derecho. Ahí debe haber una cinta o un camión."] ],
    sensores: { llego: ["lata en posición", "", "1 = hay una lata frente a los sensores"], peso: ["peso", " g", "Lo justo es de 150 a 170"], golpe: ["golpe", "", "1 = la lata está golpeada"], fuga: ["fuga", "", "1 = la tapa deja pasar aire"] },
  },
  ...MOD_LECHE, ...MOD_PROCESOS, ...MOD_NUEVAS,
  planta: { nombre: "Planta", precio: 15, zona: 0, adorno: true, que: "Una palmera para alegrar la fábrica." },
  lampara: { nombre: "Farol", precio: 25, zona: 0, adorno: true, que: "Da una luz cálida." },
  barriles: { nombre: "Barriles", precio: 20, zona: 0, adorno: true, que: "Barriles de cacao, como en las fábricas antiguas." },
};
/* Las máquinas de una fábrica no se venden en las nuevas, salvo las que ahí también se usan: empacar y repartir, y en la de carros, pintar y secar */
for (const [t, m] of Object.entries(MODULOS)) if (m.no?.includes(7) || m.fab === 7) m.no = [...(m.no || []), 8, 9, ...(["pintadora", "ventilador", "hornop", "ventanilla"].includes(t) ? [] : [10])]; else if (["brazo", "brazoxy", "paletizador", "brazoang", "robot", "linea", "muelle"].includes(t)) m.no = [...(m.no || []), 10];
/* Nivel avanzado de la fábrica de enlatados: cada motor es un pin que se prende y se apaga, y cada sensor dice dónde está una parte.
   pines: [nombre, qué hace] · sens: igual que en las máquinas */
export const PRO = { eje: 0.12, ejexy: 0.05, cabezal: 0.08, giro: 1.1, piston: 0.08, pinza: 0.08, tope: 0.4, gruesa: 1.6, fina: 60 };
const BANDAP = ["motor de la banda", "Mueve la banda de la estación mientras esté prendido."], EN_POS = ["lata en posición", "", "1 = hay una lata justo en el centro"];
Object.entries({
  almacen: { pines: { der: ["motor a la derecha", "Lleva la pinza hacia la columna 3."], izq: ["motor a la izquierda", "Lleva la pinza hacia la columna 1."], sube: ["motor que sube", "Lleva la pinza hacia el piso 2."], baja: ["motor que baja", "Lleva la pinza hacia la cinta, que es el piso 0."], pinza: ["pinza", "Prendida se cierra y agarra. Apagada se abre."], pedir: ["pedido al proveedor", "Prendido medio segundo llena el estante. Para otro pedido hay que apagarlo y prenderlo."] },
    sens: { col: ["columna", "", "De 1 a 3. Entre dos columnas marca con decimales"], piso: ["piso", "", "0 es la cinta, 1 y 2 son los pisos del estante"], hay: ["hay lata", "", "1 = hay una lata frente a la pinza"], tiene: ["pinza con lata", "", "1 = la pinza ya la agarró"], cinta: ["cinta ocupada", "", "1 = hay una lata, 0 = libre"], quedan: ["quedan", "", "Cuántas latas hay en el estante"] } },
  llenado: { pines: { banda: BANDAP, gruesa: ["válvula grande", "Llena muy rápido, pero al cerrarla gotean unos 8 gramos."], fina: ["válvula fina", "Llena despacio, 3 gramos cada vez. Sirve para llegar al peso exacto."] }, sens: { llego: EN_POS, peso: ["peso", " g", "Lo justo es de 150 a 170"] } },
  tapado: { pines: { banda: BANDAP, iman: ["imán de tapas", "Prendido arriba, levanta una tapa. A veces falla: apágalo y préndelo otra vez."], baja: ["motor que baja", "Baja el cabezal mientras esté prendido."], sube: ["motor que sube", "Sube el cabezal mientras esté prendido."], giro: ["motor que gira", "Aprieta la tapa mientras esté prendido, con el cabezal abajo."] },
    sens: { llego: EN_POS, tapa: ["tiene tapa", "", "1 = el cabezal tiene una tapa"], arriba: ["cabezal arriba", "", "1 = llegó arriba del todo"], abajo: ["cabezal abajo", "", "1 = llegó hasta la lata"], cierre: ["cierre", " %", "Bien sellada: de 95 a 125"] } },
  revision: { pines: { banda: BANDAP, botar: ["pistón de botar", "Prendido sale y empuja la lata al tacho. Apagado regresa."], apartar: ["pistón de apartar", "Prendido sale y manda la lata a la derecha. Apagado regresa."] },
    sens: { llego: EN_POS, peso: ["peso", " g", "Lo justo es de 150 a 170"], golpe: ["golpe", "", "1 = la lata está golpeada"], fuga: ["fuga", "", "1 = la tapa deja pasar aire"], afuera: ["pistón afuera", "", "1 = ya empujó"], adentro: ["pistones adentro", "", "1 = los dos regresaron"] } },
  brazoxy: { pines: { xmas: ["eje x avanza", "Lleva la pinza de la cinta (x 0) hacia x 3."], xmen: ["eje x regresa", "Lleva la pinza hacia la cinta."], ymas: ["eje y avanza", "Lleva la pinza hacia la fila 2."], ymen: ["eje y regresa", "Lleva la pinza hacia la fila 1."], piston: ["pistón que baja", "Prendido baja la pinza. Apagado, sube sola."], pinza: ["pinza", "Prendida se cierra y agarra. Apagada se abre."], tapadora: ["tapadora de cajas", "Prendida medio segundo cierra la caja y la entrega. Después hay que apagarla."] },
    sens: { posx: ["posición x", "", "0 es la cinta; de 1 a 3, la caja"], posy: ["posición y", "", "Fila 1 o fila 2 de la caja"], hay: ["lata en la cinta", "", "1 = hay una lata esperando"], tiene: ["pinza con lata", "", "1 = la pinza ya la agarró"], arriba: ["pinza arriba", "", "1 = ya se puede mover"], abajo: ["pinza abajo", "", "1 = llegó abajo"], caja: ["latas en la caja", "", "De 0 a 6"] } },
}).forEach(([t, q]) => { MODULOS[t].pro = q; });
/* Dos maneras de hacer lo mismo: se compran por separado y se pueden mezclar. [fácil o cara, la otra] */
export const PARES = [
  { que: "Soltar cacao", a: "tolva", b: "tolvas", va: "Barata. Tú calculas cuánto esperar, y si la línea se atrasa, derrama.", vb: "Más cara. Mira la cinta antes de soltar: si la programas bien, nunca derrama." },
  { que: "Tostar", a: "horno", b: "hornoe", va: "Barato y simple: cuentas los segundos. Tarda unos 3 s por saco.", vb: "Cuesta el triple, pero tuesta cerca de un 40 % más rápido porque guarda el calor. Hay que mirar dos sensores." },
  { que: "Moldear", a: "moldeadora", b: "dosificadora", va: "Más cara y fácil: un solo bloque llena un molde exacto.", vb: "Más barata, pero tú mueves la boquilla y abres y cierras la válvula. Si te pasas, derrama." },
  { que: "Empacar", a: "brazo", b: "brazoxy", va: "Cara y fácil: sabe sola dónde va cada barra.", vb: "Cuesta casi la mitad, pero tú programas cada movimiento con coordenadas." },
  { que: "Clasificar", a: "camara", b: "clasificadora", va: "Cara y fácil: un solo bloque separa las tres clases de fruta.", vb: "Cuesta menos de la tercera parte, pero tú pones los límites de color y decides por dónde sale cada fruta." },
  { que: "Embotellar", a: "moldeadora", b: "tanque", va: "Más barata: llena 4 botellas, espera y vuelve a empezar.", vb: "Más caro y casi el doble de rápido, porque llena sin parar. Hay que cuidar que no se derrame ni se vacíe." },
  { que: "Entregar", a: "camion", b: "robot", va: "Barato: basta una cinta hasta el camión.", vb: "El robot, la línea y el supermercado cuestan más de $650, pero ahí pagan 30 % más por todo." },
  { que: "Preparar la fruta", a: "peladora", b: "meson", va: "Cara y fácil: un bloque sirve para todas las frutas. Pierde 10 % de calidad y tarda más.", vb: "Cuesta la tercera parte y la fruta sale perfecta, pero tú programas cómo se trata cada una." },
  { que: "Paletas de un sabor o de varios", a: "moldeadora", b: "capas", va: "Más barata. Cada paleta es de un solo sabor.", vb: "Hace helados de Salcedo, de 4 capas. Con 4 sabores distintos cada paleta vale 75 % más, pero tú cuidas que ningún tanque se quede vacío." },
  { que: "Cortar", a: "troqueladora", b: "cortadora", va: "Cara y fácil: escoges la figura y listo. Es más lenta y pierde 10 % de calidad.", vb: "Cuesta la tercera parte y el corte sale perfecto, pero tú dibujas cada figura." },
  { que: "Secar la pintura", a: "ventilador", b: "hornop", va: "Barato: un solo bloque. Tarda casi el triple.", vb: "Seca muy rápido, pero tú cuidas la temperatura con una cuenta." },
  { que: "Vender", a: "camion", b: "ventanilla", va: "Barato: paga lo mismo por cualquier color.", vb: "Paga hasta 60 % más, pero las figuras deben llegar con los colores de la hoja y en ese orden." },
  { que: "Traer las latas", a: "tolva", b: "almacen", va: "Barata y fácil, pero compra las latas de una en una, a $5.", vb: "Más caro, pero compra al por mayor, a $2 la lata. Tú programas de qué lugar del estante saca cada una." },
  { que: "Llenar y tapar", a: "enlatadora", b: "llenado", va: "Muy cara y fácil: un solo bloque hace los dos pasos. Es más lenta y pierde 10 % de calidad.", vb: "Con la estación de tapado cuesta menos de la mitad, y salen perfectas. Tú programas la banda, la válvula, la tapa y el sellado." },
  { que: "Revisar", a: "rayos", b: "revision", va: "Caro y fácil: encuentra solo las latas malas, pero se demora.", vb: "Cuesta la tercera parte y es más rápida, pero tú decides qué lata es mala." },
  { que: "Pasteurizar", a: "tina", b: "pasteurizador", va: "Barata y fácil: 63 °C durante 30 minutos. Es lenta y pierde 10 % de calidad.", vb: "Más caro y tres veces más rápido: 72 °C durante 15 segundos. Tú controlas el vapor y la válvula de retorno." },
  { que: "Envasar", a: "envasadora", b: "enfundadora", va: "Cara y fácil: un solo bloque llena las 4 fundas. Es más lenta y pierde 10 % de calidad.", vb: "Cuesta menos de la mitad y es más rápida, pero tú programas el sello, la lámina y la válvula." },
  ...PARES_NUEVOS,
  { que: "Congelar", a: "moldeadora", b: "congelador", va: "Más barata: llena 4 moldes, espera y vuelve a empezar.", vb: "Hace paletas sin parar, pero hay que cuidar la temperatura y la escarcha a la vez." },
  { que: "Apilar", a: "paletizador", b: "brazoang", va: "Cara y fácil: un bloque apila cada caja en su lugar.", vb: "Cuesta menos de la mitad, pero tú decides los ángulos de cada movimiento." },
];
/* Los sensores de una máquina en esta fábrica: el mezclador solo reconoce la fruta en la de helados */
export const sensoresDe = (t, fab, pro) => (pro ? MODULOS[t].pro.sens : ((MODULOS[t].desde || 1) <= fab && MODULOS[t].sensores) || {});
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
export const PRECIO_NIVEL = { ...NIVEL_PROCESOS, ...NIVEL_NUEVAS, tolva: [80, 200], tolvas: [100, 240], horno: [180, 450], hornoe: [260, 600], molino: [350, 800], moldeadora: [600, 1400], dosificadora: [360, 850], brazo: [900, 2000], brazoxy: [500, 1200], camara: [700, 1500], clasificadora: [220, 520], tanque: [900, 2000], robot: [500, 1200], paletizador: [1600, 3400], brazoang: [800, 1800], congelador: [800, 1800], peladora: [1500, 3200], meson: [500, 1200], capas: [900, 2000], troqueladora: [1600, 3400], cortadora: [700, 1600], pintadora: [500, 1200], ventilador: [400, 1000], hornop: [900, 2000], almacen: [600, 1400], enlatadora: [2600, 5200], llenado: [700, 1600], tapado: [800, 1800], rayos: [1400, 3000], revision: [500, 1200], cisterna: [300, 700], tina: [500, 1200], descremadora: [800, 1800], pasteurizador: [1200, 2600], envasadora: [2000, 4200], enfundadora: [900, 2000] };
/* Tamaños del galpón, en casillas */
export const GALPON = [{ w: 10, h: 7, precio: 0 }, { w: 13, h: 9, precio: 500 }, { w: 16, h: 11, precio: 1800 }];
export const COLORES = { menta: { nombre: "Menta", c: "#3FA796", precio: 0 }, frambuesa: { nombre: "Frambuesa", c: "#C8425F", precio: 60 }, cielo: { nombre: "Cielo", c: "#3C82C4", precio: 60 }, mora: { nombre: "Mora", c: "#7A55A8", precio: 120 }, dorado: { nombre: "Dorado", c: "#D9992B", precio: 250 }, hacienda: { nombre: "Hacienda", c: "#4E8C6A", precio: 120 }, rosal: { nombre: "Rosal", c: "#C2477F", precio: 120 }, brasa: { nombre: "Brasa", c: "#C85A2B", precio: 120 }, motor: { nombre: "Motor", c: "#3E5C86", precio: 120 } };

/* Tiempos en segundos con la máquina de nivel 1 */
export const T = { mano: 0.2, soltar: 0.4, tueste: 2.5, tuesteMin: 1.2, tuesteMax: 3.6, vuelta: 0.5, llenar: 0.4, enfriar: 1.2, barra: 0.25, brazo: 0.35, caja: 0.5, cinta: 1.5, eje: 0.06, pinza: 0.08, molde: 0.3, empuje: 0.25, foto: 0.5, botella: 0.4, giro: 0.6, subir: 0.2, bajar: 0.15, base: 0.3, altura: 0.12, apilar: 1.3, paleta: 0.4, preparar: 2.6, lavar: 0.2, pelar: 0.2, cortar: 0.3, pepas: 0.2, capa: 0.1, dura: 0.1, troquel: 1.6, corte: 0.05, viaje: 0.02, pintar: 0.45, limpiar: 0.6, secar: 2.6, brazoa: 0.13, pinzaa: 0.1, pedido: 0.6, enlatar: 2.4, tapa: 0.12, cabezal: 0.1, sello: 0.1, botar: 0.2, rayos: 1.4, estacion: 0.55 };
/* Brazo por ángulos: dónde está cada cosa, y cuántos grados se puede fallar */
export const TARIMA = { bases: [100, 160], pisos: [10, 30], cinta: 20, segura: 50, margen: 8 };
export const MOLIDO = [0, 0.4, 0.65, 0.85, 1, 1, 0.95, 0.85, 0.7]; // calidad según las vueltas
export const programables = Object.keys(MODULOS).filter((k) => MODULOS[k].acciones);
