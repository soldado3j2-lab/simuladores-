/* El taller: un módulo solo, con su placa Arduino. Aquí está qué sensores y motores tiene cada máquina, en qué pin van,
   y la línea pequeña donde se prueba. No simula electrónica: cada señal se lee del mismo código maestro. */
import { MODULOS, FRUTAS, PINTURAS, TARIMA, sensoresDe } from "./datos.js"; import { SAL_PROCESOS, LLEGA_PROCESOS } from "./procesos.js"; import { SAL_NUEVAS, LLEGA_NUEVAS, FUENTE, fuenteDe } from "./nuevas.js";
const es = (...l) => (m) => l.includes(m.act), va = (e) => (m) => m.act === "mover" && !!m.a0 && m.de0[e] !== m.a0[e], saca = ["empujador de salida", es("entregar")], mete = ["empujador de entrada", es("recibir")];
const BANDA = ["motor de la banda", (m) => m.motor], PINZA = ["pinza cerrada", (m) => !!m.mano || m.act === "pinza"];
/* Salidas: lo que el programa mueve. [nombre, está prendida] o [nombre, valor, unidad] si es analógica */
const SAL = {
  ...SAL_PROCESOS, ...SAL_NUEVAS,
  tolva: [["motor", es("soltar")]], tolvas: [["motor", es("soltar")]],
  horno: [mete, ["fuego", (m) => m.fuego], saca], hornoe: [mete, ["resistencia", (m) => m.fuego], saca],
  molino: [mete, ["motor de las piedras", es("girar")], saca], moldeadora: [mete, ["válvula de llenado", es("llenar")], ["expulsor de barras", es("sacar")]],
  dosificadora: [mete, ["motor de la boquilla", es("ir")], ["válvula", (m) => m.abierta], ["expulsor de barras", es("sacar")]],
  brazo: [["giro a la cinta", es("tomar")], ["giro a la caja", es("poner")], ["pinza cerrada", (m) => !!m.mano], ["tapadora", es("cerrar")], saca],
  brazoxy: [["motor del eje x", va("x")], ["motor del eje y", va("y")], ["pistón que baja", (m) => (m.abajo && m.act !== "subir") || m.act === "bajar"], PINZA, ["tapadora", es("cerrar")], saca],
  clasificadora: [mete, ["pistón adelante", (m) => m.act === "empujar" && !m.hacia], ["pistón izquierda", (m) => m.act === "empujar" && m.hacia === 3], ["pistón derecha", (m) => m.act === "empujar" && m.hacia === 1]],
  camara: [["luz de la cámara", es("foto")], ["pistón", es("empujar")]],
  tanque: [["válvula de entrada", (m) => m.abierta], ["válvula de botellas", es("botella")]],
  robot: [["cargador", es("subir")], ["descargador", es("bajar")], ["rueda izquierda", (m) => m.mi, " %"], ["rueda derecha", (m) => m.md, " %"]],
  paletizador: [["ejes y pinza", es("apilar")], ["salida de la tarima", es("cerrar", "entregar")]],
  brazoang: [["motor de la base", (m) => m.act === "girar" && m.a0.b !== m.a1.b], ["motor de la altura", (m) => m.act === "girar" && m.a0.a !== m.a1.a], ["pinza cerrada", (m) => !!m.mano], ["salida de la tarima", es("cerrar", "entregar")]],
  peladora: [["motor", es("preparar")], saca], meson: [["válvula de agua", es("lavar")], ["motor de la cuchilla", es("pelar")], ["pistón que corta", es("cortar")], ["sacapepas", es("pepas")], saca],
  capas: [mete, ["válvula de mezcla", es("capa")], ["frío", es("congelar")], saca], congelador: [["motor del frío", (m) => m.motor], ["molde de paletas", es("paleta")]],
  troqueladora: [["prensa", es("troquelar")], saca], cortadora: [mete, ["motores de los ejes", es("ir", "cortar")], ["punta que corta", es("cortar")], saca],
  pintadora: [mete, ...[1, 2, 3].map((k) => ["válvula de " + PINTURAS[k].nombre, (m) => m.act === "pintar" && m.color === k]), ["limpieza", es("limpiar")], saca],
  ventilador: [["motor del ventilador", es("secar")], saca], hornop: [mete, saca, ["resistencia", (m) => m.pot, " %"]],
  almacen: [["motor de las columnas", va("x")], ["motor de los pisos", va("y")], PINZA, ["pedido al proveedor", es("pedir")]],
  enlatadora: [["llenar y tapar", es("enlatar")], saca], rayos: [["rayos X", es("revisar")], saca],
  llenado: [BANDA, ["válvula de atún", (m) => m.abierta]], tapado: [BANDA, ["imán de tapas", (m) => m.act === "tomar" || m.cabeza.tapa], ["pistón del cabezal", (m) => (m.cabeza.abajo && m.act !== "subir") || m.act === "bajar"], ["motor que gira", es("sellar")]],
  cisterna: [["toma de muestra", es("muestra")], ["bomba", es("bombear")], ["válvula de devolver", es("devolver")]], tina: [mete, ["calor y agitador", es("tina")], saca], envasadora: [["envasar", es("envasar")], saca],
  descremadora: [mete, ["motor de la centrífuga", (m) => m.motor], saca], pasteurizador: [["bomba de leche", (m) => m.motor], ["válvula adelante", (m) => !!m.valv], ["válvula de vapor", (m) => m.pot, " %"]],
  enfundadora: [["mordazas calientes", es("sellar")], ["motor de la lámina", es("bajar")], ["válvula de leche", (m) => m.abierta], saca],
  revision: [BANDA, ["pistón de botar", es("botar")], ["pistón de apartar", es("apartar")]],
};
/* Entradas propias, además de las que se usan en los bloques. Son los finales de carrera: dicen dónde está cada parte */
const ENT = {
  brazo: [["caja llena", (m) => m.caja.length > 5]], brazoxy: [["pinza arriba", (m) => !m.abajo && m.act !== "bajar"], ["pinza abajo", (m) => m.abajo && m.act !== "subir"], ["sobre la cinta", (m) => !m.pos && m.act !== "mover"], ["caja llena", (m) => m.caja.length > 5]],
  dosificadora: [["boquilla en su molde", (m) => !!m.molde && m.act !== "ir"]], brazoang: [["altura segura", (m) => m.ang.a >= TARIMA.segura], ["tarima llena", (m) => m.tarima.length > 3]], paletizador: [["tarima llena", (m) => m.tarima.length > 3]],
  tapado: [["cabezal arriba", (m) => !m.cabeza.abajo && m.act !== "bajar"], ["cabezal abajo", (m) => m.cabeza.abajo && m.act !== "subir"]], almacen: [["brazo sobre la cinta", (m) => m.enCinta && m.act !== "mover"]], cortadora: [["punta en 0, 0", (m) => !m.punta.x && !m.punta.y && !m.act]],
  descremadora: [["centrífuga detenida", (m) => m.rev < 0.12]], enfundadora: [["lámina abajo", (m) => m.lam], ["fondo sellado", (m) => m.sello]],
  moldeadora: [["molde lleno", (m) => m.moldes > 3]], capas: [["molde lleno", (m) => m.capas.length > 3]],
};
/* Los pines de la placa: las salidas que no son solo sí o no van primero a los que tienen PWM (~); luego los sensores desde el 2,
   y las demás salidas en los que quedan. Los sensores que miden cuánto van en A0, A1… Alcanzan para todos los módulos */
const PWM = [5, 6, 9, 10], NOMBRE = (t) => t.normalize("NFD").replace(/[^\w ]/g, "").toUpperCase().replace(/ +/g, "_");
export function senales(t, fab, pro) {
  if (pro) { /* nivel avanzado: los pines son justo los que el alumno prende, y los sensores los que puede preguntar */
    const { pines, sens } = MODULOS[t].pro, l = Object.entries(sens), siNo = ([, q]) => q[2].startsWith("1 ="); let p = 2, a = 0; const uno = (k, n, f, u, w) => ({ k, n, f, u, pin: w ? "A" + a : p, d: w ? "A" + a++ : "D" + p++, c: NOMBRE(n) });
    return { ent: l.filter(siNo).map(([k, q]) => uno(k, q[0], (m, s) => s.sensor(m, k) === 1)), entW: l.filter((q) => !siNo(q)).map(([k, q]) => uno(k, q[0], (m, s) => s.sensor(m, k), q[1], 1)), sal: Object.entries(pines).map(([k, q]) => uno(k, q[0], (m) => !!(m.pines && m.pines[k]))), salW: [] };
  }
  const S = Object.entries(sensoresDe(t, fab)), siNo = ([, q]) => q[2].startsWith("1 ="), propia = MODULOS[t].fuente, banda = ["llenado", "tapado", "revision"].includes(t);
  const ojo = "tiene" in Object.fromEntries(S), E = [...(propia || ojo ? [] : [[["descremadora", "pasteurizador", "tina", "envasadora", "enfundadora"].includes(t) ? "leche en la entrada" : "pieza en la entrada", (m) => m.ent.length > 0]]), ...(propia || banda || ["robot", "brazo", "brazoxy", "brazoang", "paletizador", "tanque", "congelador", "capas", "enfundadora"].includes(t) ? [] : [["pieza adentro", (m) => !!m.dentro]]), ...(t === "robot" ? [] : [["salida libre", (m, s) => { const f = s.frente(m); return !!f && !f.item; }]]), ...S.filter(siNo).filter(([k]) => !(k === "hay" && t === "capas") && k !== "cinta").map(([k, q]) => [q[0], (m, s) => s.sensor(m, k) === 1]), ...(ENT[t] || []).filter(([n]) => !(ojo && n === "sobre la cinta"))];
  const W = S.filter((q) => !siNo(q) && k0(t, q[0])).map(([k, q]) => [q[0], (m, s) => s.sensor(m, k), q[1]]), sal = SAL[t] || [], aS = sal.filter((q) => q.length > 2), libres = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].filter((p) => !PWM.slice(0, aS.length).includes(p));
  const pon = (l, d) => l.map(([n, f, u], i) => { const p = d(i); return { n, f, u, pin: p, d: typeof p === "number" ? "D" + p : p, c: NOMBRE(n) }; }), sig = () => libres.shift();
  return { ent: pon(E, sig), entW: pon(W, (i) => "A" + i), sal: pon(sal.filter((q) => q.length < 3), sig), salW: pon(aS, (i) => PWM[i]).map((q) => ({ ...q, d: "~" + q.pin })) };
}
const k0 = (t, k) => !(t === "capas" && FRUTAS[k.slice(1)]); // en la llenadora los tanques ya se ven en el monitor

/* Cómo empieza el programa de esa placa: un nombre para cada pin y su pinMode */
export function pinesDe(t, fab, pro) {
  const S = senales(t, fab, pro), I = [...S.ent, ...S.entW], O = [...S.sal, ...S.salW]; return [`// La placa Arduino de este módulo`, ...[...I, ...O].map((q) => `const int ${q.c} = ${q.pin};`), "", "void setup() {", ...I.map((q) => `  pinMode(${q.c}, INPUT);`), ...O.map((q) => `  pinMode(${q.c}, OUTPUT);`), "}", ...(pro && S.entW.length ? ["// medir(pin) es analogRead(pin) convertido a su unidad"] : []), ""];
}

/* La línea de prueba: quien le entrega, el módulo y su salida */
const LLEGA = { ...LLEGA_PROCESOS, ...LLEGA_NUEVAS, envasadora: "pasta", enfundadora: "pasta", molino: "tostado", moldeadora: "pasta", dosificadora: "pasta", brazo: "barra", brazoxy: "barra", tanque: "pasta", robot: "caja", paletizador: "caja", brazoang: "caja", capas: "pasta", congelador: "pasta", pintadora: "pieza", ventilador: "mojada", hornop: "mojada", rayos: "barra", tapado: "llena", revision: "barra" };
export function lineaDe(t, fab) {
  const da = t === "molino" ? (fab === 4 ? "pulpa" : fab > 2 ? undefined : "tostado") : LLEGA[t], l = [], pon = (t2, x, y, d = 0, m = {}) => l.push({ id: "b" + l.length, t: t2, x, y, d, ...m });
  if (MODULOS[t].fuente) { pon(t, 3, 3); pon("cinta", 4, 3); pon("cinta", 5, 3); pon("camion", 6, 3); return { mapa: l, cual: "b0" }; }
  pon(fuenteDe(fab), 2, 3, 0, { da, ...(fab === 7 ? { sanas: true } : {}) }); pon("cinta", 3, 3); pon(t, 4, 3);
  if (t === "robot") { pon("linea", 5, 3); pon("linea", 6, 3); pon("muelle", 7, 3); } else { pon("cinta", 5, 3); pon("camion", 6, 3); }
  if (["clasificadora", "camara", "revision"].includes(t)) { pon("cinta", 4, 4, 1); pon("camion", 4, 5, 1); } if (["clasificadora", "camara"].includes(t)) { pon("cinta", 4, 2, 3); pon("camion", 4, 1, 3); }
  return { mapa: l, cual: "b2" };
}
/* Quien entrega: una pieza cada vez que la cinta queda libre. En helados va cambiando de fruta */
/* La llenadora recibe solo los sabores que pide el programa del alumno */
const sabores = (t, prog) => (t === "capas" && [...new Set([...JSON.stringify(prog || []).matchAll(/"fr":"(\w+)"/g)].map((q) => q[1]))]) || [];
export const programaDe = (fab, t, prog) => FUENTE[fab] ? [{ a: "hasta", s: "cinta", op: "=", n: 0 }, ...(fab > 7 ? [1, 2, 3].flatMap((k) => [{ a: FUENTE[fab][1], k }, { a: "hasta", s: "cinta", op: "=", n: 0 }]) : [{ a: "bombear" }])] : (sabores(t, prog).length ? sabores(t, prog) : fab === 4 ? ["mora", "mango", "pina", "guana", ...(["meson", "peladora"].includes(t) ? [] : ["coco"])] : [null]).flatMap((fr) => [{ a: "soltar", ...(fr ? { fr } : {}) }, { a: "hasta", s: "cinta", op: "=", n: 0 }]);
