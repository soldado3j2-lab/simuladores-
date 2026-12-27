/* Bloques de la granja. Se registran en Codigo (motor del Banco): de aquí salen la paleta, el C++ y la ejecución.
   «repetir» (rep) y «esperar» (wait) son los del Banco. */
const icono = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONO = {
  avanzar: icono("M4 12h15M13 6l6 6-6 6"), mover: icono("M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"), fila: icono("M20 5v7H5M10 7l-5 5 5 5"),
  sembrar: icono("M12 21v-9M12 12c0-4-3-6-8-6 0 5 3 7 8 6zM12 10c0-4 3-6 8-6 0 5-3 7-8 6z"), regar: icono("M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z"),
  dar: icono("M4 13h16a8 8 0 0 1-16 0zM12 13V6M12 6c-3 0-4-1-4-3 3 0 4 1 4 3zM12 8c3 0 4-1 4-3-3 0-4 1-4 3z"), cuidar: icono("M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1.5 4.5 4.5 0 0 1 9 1.5c0 3-2 6-9 11z"), visitas: icono("M8 11a3 3 0 1 0-.01 0M2 20c0-4 2-6 6-6s6 2 6 6M16 11a2.5 2.5 0 1 0-.01 0M17 14c3 0 5 2 5 5"),
  recoger: icono("M4 10h16l-2 10H6zM8 10a4 4 0 0 1 8 0"), alimentar: icono("M4 12h16a8 8 0 0 1-16 0zM8 8V6M12 8V4M16 8V6"), recargar: icono("M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"),
  mascota: icono("M12 20c-4 0-6-2-5-4 1-3 3-4 5-4s4 1 5 4c1 2-1 4-5 4zM5 10v.01M9 6v.01M15 6v.01M19 10v.01"), rep: icono("M5 12a6 6 0 0 1 6-6h8M16 3l3 3-3 3M19 12a6 6 0 0 1-6 6H5M8 21l-3-3 3-3"), wait: icono("M12 4a8 8 0 1 0 .01 0M12 8v4l3 2"),
  si: icono("M12 3l8 9-8 9-8-9zM12 8v5M12 16v.01"), sino: icono("M12 3v5M12 8l-7 6v6M12 8l7 6v6M3 18l2 2 2-2M17 18l2 2 2-2"), siy: icono("M5 4l7 7 7-7M12 11v9M9 17l3 3 3-3"),
  encender: icono("M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0l-1 2H9zM12 1v.01"), apagar: icono("M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0l-1 2H9zM4 4l16 16"), luz: icono("M12 8a4 4 0 1 0 .01 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1"),
  temp: icono("M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v8"), aire: icono("M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"),
  hasta: icono("M5 12a6 6 0 0 1 6-6h6M14 3l3 3-3 3M19 12a6 6 0 0 1-6 6M5 15v6M5 15h6l-2 2 2 2H5"), bombear: icono("M9 3h6M12 3v4M5 7h14M7 7v3M12 11s4 4 4 6.5a4 4 0 0 1-8 0c0-2.5 4-6.5 4-6.5z"), nivel: icono("M5 4v16h14V4M5 12c2-2 4 2 7 0s5 2 7 0M15 7h4"),
  poner: icono("M4 9h16v11H4zM12 2v9M9 8l3 3 3-3"), sumar: icono("M4 4h16v16H4zM12 8v8M8 12h8"), mostrar: icono("M7 3h10v18H7zM10 7h4v5h-4zM10 12v5h4v-5"), cuenta: icono("M4 7h16v13H4zM8 7V4h8v3"), total: icono("M4 7h16v13H4zM8 7V4h8v3"), display: icono("M7 3h10v18H7zM10 7h4v5h-4zM10 12v5h4v-5"),
  entregar: icono("M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19v.01M17 19v.01"), canasta: icono("M4 10h16l-2 10H6zM8 10a4 4 0 0 1 8 0"), trabajar: icono("M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"), repn: icono("M5 12a6 6 0 0 1 6-6h8M16 3l3 3-3 3M19 12a6 6 0 0 1-6 6H5M8 21l-3-3 3-3"),
  enviar: icono("M4 12h9M4 8h6M4 16h6M14 5l6 7-6 7"), recibir: icono("M4 7h16v11H4zM4 7l8 6 8-6"), cerrar: icono("M3 11l9-6 9 6M6 11v9h12v-9M9 15h6"), abrir: icono("M3 9l6-5M21 9l-6-5M6 11v9h12v-9M12 3v7M9 7l3 3 3-3"), lluvia: icono("M7 13a4 4 0 0 1 0-8 5 5 0 0 1 9 1 3.5 3.5 0 0 1 1 7zM8 16v3M12 16v4M16 16v3"),
  xy: icono("M4 3v17h17M4 14h9v6M13 14v.01M13 11l0 6M10 14h6"), xyv: icono("M4 3v17h17M9 6l5 6M14 6l-5 6M16 12l2 3 3-3M18 15l-2 3"), explorar: icono("M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"), foto: icono("M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.5 3.5 0 1 0 .01 0"), avisar: icono("M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"), proteger: icono("M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6"),
  sonido: icono("M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"), humo: icono("M6 21c-3-4 3-6 0-10M12 21c-3-5 4-8 0-15M18 21c-3-4 3-6 0-10"), x: icono("M3 18h18M17 14l4 4-4 4M6 4l6 7M12 4l-6 7"), y: icono("M6 21V3M2 7l4-4 4 4M13 11l3 4M20 11l-5 9"), lugar: icono("M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 10v.01"), comida: icono("M4 12h16a8 8 0 0 1-16 0zM8 8V6M12 8V4M16 8V6"), puntos: icono("M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"),
  ir: icono("M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 10v.01"), medir: icono("M12 4v10M8 4h8M9 14v6M15 14v6M9 14h6"), cosecha: icono("M4 10h16l-2 10H6zM8 10a4 4 0 0 1 8 0"), humedad: icono("M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z"), monedas: icono("M12 4a8 8 0 1 0 .01 0M12 8v8"),
};
const TRUCOS = { saltar: "salta", girar: "da una vuelta", seguir: "sigue al dron", volver: "vuelve a casa" };
const LADOS = { derecha: "a la derecha →", izquierda: "a la izquierda ←", atras: "hacia el fondo ↑", adelante: "hacia el frente ↓" };
/* Posiciones de los biomas: «xy» con números, «xyv» con las variables x, y. «explorar» es la receta con dos números */
const nave = () => (M.bioma && M.bioma !== "selva" ? ["robot", "Robot"] : ["dron", "Dron"]);
const usaNave = (info, nombre) => { const [n, C] = nave(); info.inc.add(`// ${C}.h es simulada: solo existe aquí`); info.inc.add(`#include <${C}.h>`); info.glob.add(nombre || `${C} ${n};`); };
const eje = (b, k) => `<b class="dato">${k}</b><input class="fld num" data-f="${k}" type="number" min="0" max="9" value="${b[k]}" aria-label="${k}">`;
Codigo.bloque({
  tipo: "xy", clase: "mov", paleta: "ir a x, y", numeros: ["x", "y"], nuevo: () => ({ type: "xy", x: 0, y: 0 }), html: (b, u) => `<div class="blk mov" data-b="${b.id}">${ICONO.xy}<span>ir a</span>${eje(b, "x")}${eje(b, "y")}${u.x(b)}</div>`,
  analizar: (b, info) => usaNave(info), codigo: (b, g, n) => g.linea(`${nave()[0]}.irA(${b.x}, ${b.y});`, n, b.id), ejecutar: (b, x) => x.env.dron("xy", b.x, b.y),
});
Codigo.bloque({
  tipo: "xyv", clase: "mov", paleta: "ir a (x, y)", nuevo: () => ({ type: "xyv" }), html: (b, u) => `<div class="blk mov" data-b="${b.id}">${ICONO.xyv}<span>ir a (x, y)</span>${u.x(b)}</div>`,
  analizar: (b, info) => usaNave(info), codigo: (b, g, n) => g.linea(`${nave()[0]}.irA(x, y);`, n, b.id),
  ejecutar(b, x) { if (bloquesDe(M).includes("explorar") && !x.hondo && !(M.vars || []).includes("x")) throw new Error("x, y solo existen dentro de «mi bloque». Mueve ahí «ir a (x, y)»."); return x.env.dron("xyv"); },
});
/* Corre la receta y no deja que se llame a sí misma sin fin */
async function receta(x, nombre) {
  if (!prog.fun.length) throw new Error(`«${nombre}» todavía no sabe qué hacer. Pon bloques debajo de «mi bloque».`); x.hondo = (x.hondo || 0) + 1; if (x.hondo > 20) throw new Error(`«${nombre}» se usa a sí mismo y nunca termina. Saca «${nombre}» de «mi bloque».`);
  await x.correr(prog.fun); x.hondo--;
}
const analizarLista = (l, info) => l.forEach((q) => { const d = Codigo.bloques[q.type]; if (d.analizar) d.analizar(q, info); analizarLista(ramas(q).flat(), info); });
const analizarReceta = (b, info) => { if (info.receta) return; info.receta = true; analizarLista(prog.fun, info); };
Codigo.bloque({
  tipo: "explorar", clase: "fun", paleta: "explorar x, y", numeros: ["x", "y"], nuevo: () => ({ type: "explorar", x: 0, y: 0 }), html: (b, u) => `<div class="blk fun" data-b="${b.id}">${ICONO.trabajar}<span>explorar</span>${eje(b, "x")}${eje(b, "y")}${u.x(b)}</div>`,
  analizar: analizarReceta, codigo: (b, g, n) => g.linea(`explorar(${b.x}, ${b.y});`, n, b.id),
  /* Los dos números son de la receta: al terminar, x, y vuelven a valer lo de antes */
  async ejecutar(b, x) { const antes = [x.env.leer("x"), x.env.leer("y")]; await x.env.dron("xyDe", b.x, b.y); await receta(x, "explorar"); await x.env.dron("xyDe", ...antes); await x.env.paso(); },
});
/* opciones(): lo que se puede elegir en la lista del bloque, [valor, texto, cerrado] */
const cultivosAbiertos = () => Object.entries(CULTIVOS).map(([k, c]) => [k, c.nombre, !tiene(CULTIVOS, k)]);
for (const [tipo, clase, texto, opciones, codigo] of [
  ["avanzar", "mov", "avanzar"], ["mover", "mov", "mover", () => Object.entries(LADOS)], ["ir", "mov", "ir a", () => [["base", "la base"], ...(M.kit ? Array.from({ length: PLANTAS_KIT }, (_, i) => ["planta" + (i + 1), "la planta " + (i + 1)]) : [["animales", "los animales"]])], "irA"], ["fila", "mov", "siguiente fila", null, "siguienteFila"],
  ["sembrar", "gra", "sembrar", cultivosAbiertos], ["regar", "gra", "regar"], ["recoger", "gra", "recoger"], ["alimentar", "gra", "dar comida"], ["recargar", "gra", "recargar"], ["entregar", "gra", "entregar"],
  ["foto", "gra", "tomar foto"], ["dar", "gra", "dar", () => Object.entries(COMIDAS), "alimentar"], ["cuidar", "gra", "cuidar", () => Object.entries(CUIDADOS).map(([k, c]) => [k, c.nombre])], ["avisar", "gra", "avisar"], ["proteger", "gra", "proteger nido"],
  ["mascota", "mas", "mi mascota", () => Object.entries(TRUCOS)],
]) Codigo.bloque({
  tipo, clase, paleta: texto, opciones, nuevo: () => (opciones ? { type: tipo, op: opciones()[0][0] } : { type: tipo }),
  html: (b, u) => `<div class="blk ${clase}" data-b="${b.id}">${ICONO[tipo]}<span>${texto}</span>${opciones ? `<select class="fld" data-f="op" aria-label="${texto}">${opciones().map(([v, t, cerrado]) => `<option value="${v}"${v === b.op ? " selected" : ""}${cerrado ? " disabled" : ""}>${t}${cerrado ? " (tienda)" : ""}</option>`).join("")}</select>` : ""}${u.x(b)}</div>`,
  analizar(b, info) { usaNave(info, clase === "mas" && "Mascota mascota;"); },
  codigo: (b, g, n) => g.linea(clase === "mas" ? `mascota.${b.op}();` : `${nave()[0]}.${codigo || tipo}(${opciones ? b.op.toUpperCase() : ""});`, n, b.id),
  ejecutar: (b, x) => x.env.dron(tipo, b.op),
});
/* Sensores: código Arduino de verdad, que sirve igual en la placa. inicio: valor que trae un bloque nuevo; desde: unidades pasadas para usarlo en «Mi granja» */
const dht = (info) => { info.inc.add("#include <DHT.h>"); info.glob.add("DHT dht(2, DHT11);"); info.ini.add("dht.begin();"); };
const SENSORES = {
  humedad: { nombre: "humedad", expr: "analogRead(A0)", inicio: 500, desde: 5, pieza: "suelo" }, luz: { nombre: "luz", expr: "analogRead(A1)", inicio: 500, desde: 6, pieza: "ldr" },
  temp: { nombre: "temperatura", expr: "dht.readTemperature()", inicio: 20, desde: 7, analizar: dht, pieza: "dht" }, aire: { nombre: "humedad del aire", corto: "aire", expr: "dht.readHumidity()", inicio: 50, desde: 7, analizar: dht, pieza: "dht" },
  lluvia: { nombre: "lluvia", expr: "analogRead(A3)", inicio: 300, desde: 99, pieza: "lluvia" }, /* solo en ejercicios */
  sonido: { nombre: "sonido", expr: "analogRead(A5)", inicio: 300, desde: 99, pieza: "sonido" }, humo: { nombre: "humo", expr: "analogRead(A3)", inicio: 300, desde: 99, pieza: "humo" },
  nivel: { nombre: "nivel", expr: "analogRead(A2)", inicio: 500, desde: 8, pieza: "nivel" }, ...Object.fromEntries(VARIABLES.map((v) => [v, { nombre: v, expr: v, inicio: 3, desde: 9, analizar: (info) => info.glob.add(`int ${v} = 0;`) }])),
};
const lista1 = (b, f, l, t) => `<select class="fld" data-f="${f}" aria-label="${t}">${l.map(([v, n]) => `<option value="${v}"${v === b[f] ? " selected" : ""}>${n}</option>`).join("")}</select>`;
for (const [tipo, texto, l] of [["medir", "medir humedad", ["humedad"]], ["medirLuz", "medir luz", ["luz"]], ["medirNivel", "medir nivel", ["nivel"]], ["medirLluvia", "medir lluvia", ["lluvia"]], ["medirAire", "medir", ["temp", "aire"]]]) {
  ICONO[tipo] = tipo === "medir" ? ICONO.medir : ICONO[l[0]]; const sensor = (b) => SENSORES[b.op || l[0]], opciones = l[1] && (() => l.map((k) => [k, SENSORES[k].nombre]));
  Codigo.bloque({
    tipo, clase: "note", paleta: l[1] ? "medir aire" : texto, opciones, nuevo: () => ({ type: tipo, ...(opciones && { op: l[0] }) }),
    html: (b, u) => `<div class="blk note" data-b="${b.id}">${ICONO[tipo]}<span>${texto}</span>${opciones ? lista1(b, "op", opciones(), "Sensor") : ""}${u.x(b)}</div>`,
    analizar(b, info) { info.serie = true; if (sensor(b).analizar) sensor(b).analizar(info); }, codigo: (b, g, n) => g.linea(`Serial.println(${sensor(b).expr});`, n, b.id), ejecutar: (b, x) => x.env.dron("medir", b.op || l[0]),
  });
}
/* Aparatos: un LED en el pin 8 y un ventilador (simulado) en el 9 */
const APARATOS = { luz: { nombre: "la luz", pin: 8, desde: 6 }, ventilador: { nombre: "el ventilador", pin: 9, desde: 7 } };
const aparatos = () => Object.entries(APARATOS).filter(([k, a]) => !M.bioma && (M.taller ? M.leds.includes(k) : M.kit ? k in LEDS : M.libre ? ganadas() >= a.desde : M.mapa.join("").includes(SEDE[k]))).map(([k, a]) => [k, a.nombre]);
for (const tipo of ["encender", "apagar"]) Codigo.bloque({
  tipo, clase: "gra", paleta: tipo, opciones: aparatos, nuevo: () => ({ type: tipo, op: aparatos()[0][0] }),
  html: (b, u) => `<div class="blk gra" data-b="${b.id}">${ICONO[tipo]}<span>${tipo}</span>${lista1(b, "op", aparatos(), "Aparato")}${u.x(b)}</div>`,
  analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); }, codigo: (b, g, n) => g.linea(`digitalWrite(${APARATOS[b.op].pin}, ${tipo === "encender" ? "HIGH" : "LOW"});`, n, b.id), ejecutar: (b, x) => x.env.dron(tipo, b.op),
});
/* Decisiones. «si» solo tiene un camino; «si no» tiene dos; «siy» une dos preguntas y permite «no es» */
const NO = [["es", "es"], ["no", "no es"]], ESTA = [["es", "está"], ["no", "no está"]], UNE = [["y", "y"], ["o", "o"]], CMP = [[">", "&gt;"], ["<", "&lt;"]], CMP6 = [...CMP, [">=", "≥"], ["<=", "≤"], ["=", "="], ["!=", "≠"]];
/* En los talleres hay más signos, y un botón se pregunta sin número: «está presionado». «no» y las dos uniones salen cuando toca aprenderlas */
const signos = () => (M.taller ? CMP6 : CMP), uniones = () => UNE.filter(([v]) => !M.une || M.une.includes(v)), niega = (dos) => (M.taller ? !!M.noes : dos);
const htmlPregunta = (b, k, sensores, dos) => {
  const digital = SENSORES[b["s" + k]].digital, no = niega(dos);
  return `${lista1(b, "s" + k, sensores, "Sensor")}${no ? lista1(b, "no" + k, digital ? ESTA : NO, "Es o no es") : digital ? "<span>está</span>" : ""}${digital ? "<span>presionado</span>" : `${lista1(b, "c" + k, signos(), "Comparación")}<input class="fld num" data-f="v${k}" type="number" min="0" max="1023" value="${b["v" + k]}" aria-label="Número">`}`;
};
const codigoPregunta = (b, k) => { const s = SENSORES[b["s" + k]], q = s.digital ? s.expr : `${s.expr} ${b["c" + k] === "=" ? "==" : b["c" + k]} ${b["v" + k]}`; return b["no" + k] === "no" ? `!(${q})` : q; };
const camposPregunta = (k, sensores, dos) => [["s" + k, sensores], ["no" + k, niega(dos) ? NO : NO.slice(0, 1)], ["c" + k, signos()]];
const sensoresDe = (m) => m.sensores || (m.bioma ? [] : Object.keys(SENSORES).filter((k) => (m.libre ? ganadas() >= SENSORES[k].desde && !"xy".includes(k) : VARIABLES.includes(k) ? m.bloques.includes("sumar") && (m.vars || ["cuenta"]).includes(k) : !(k === "luz" && m.alerta) && { humedad: /[HDR]/, luz: /F/, temp: /W/, aire: /W/, nivel: /N/, lluvia: /S/ }[k]?.test(m.mapa.join("")))));
for (const [tipo, paleta, dos, sino, bucle] of [["hasta", "repetir hasta", false, false, true], ["si", "si"], ["sino", "si… si no", false, true], ["siy", "si… y / o", true, true]]) {
  const ks = dos ? [1, 2] : [1], sensores = () => sensoresDe(M).filter((k) => dos || M.libre || M.bioma || SENSORES[k].pieza !== "dht").map((k) => [k, SENSORES[k].corto || SENSORES[k].nombre]);
  Codigo.bloque({
    tipo, clase: "ctrl", paleta, campos: () => Object.fromEntries([...(dos ? [["j", uniones()]] : []), ...ks.flatMap((k) => camposPregunta(k, sensores(), dos))]), numeros: ks.map((k) => "v" + k),
    nuevo: () => { const l = sensores(), n = { type: tipo, ...(dos && { j: uniones()[0][0] }), body: [], ...(sino && { other: [] }) }; for (const k of ks) { const s = (dos && l.find(([q]) => q === (k === 1 ? "temp" : "aire")) || l[k - 1] || l[0])[0]; Object.assign(n, { ["s" + k]: s, ["no" + k]: "es", ["c" + k]: ">", ["v" + k]: SENSORES[s].inicio }); } return n; },
    html: (b, u) => `<div class="cblk ctrl preg" data-b="${b.id}">${ks.map((k) => `<div class="chd${k > 1 ? " sm" : ""}">${k === 1 ? `<span>${bucle ? paleta : "si"}</span>` : lista1(b, "j", uniones(), "Unir las preguntas")}${htmlPregunta(b, k, sensores(), dos)}${k === 1 ? u.x(b) : ""}</div>`).join("")}${u.pila(b, "body")}${sino ? `<div class="chd sm"><span>si no</span></div>${u.pila(b, "other")}` : ""}<div class="cft"></div></div>`,
    analizar(b, info) { for (const k of ks) { const s = SENSORES[b["s" + k]]; if (s.analizar) s.analizar(info); } },
    codigo(b, g, n) {
      const t = ks.map((k) => codigoPregunta(b, k)).join(b.j === "o" ? " || " : " && ");
      g.linea(bucle ? `while (!(${t})) {` : `if (${t}) {`, n, b.id); g.lista(b.body, n + 1); if (b.other && b.other.length) { g.linea("} else {", n); g.lista(b.other, n + 1); } g.linea("}", n);
    },
    async ejecutar(b, x) {
      if (bucle) { for (let i = 1; !(await x.env.decidir(b, ks)); i++) { const t = x.env.turno(); await x.correr(b.body); await x.env.paso(); if (M.libre ? x.env.turno() === t : i > 25) throw new Error("El «repetir hasta» da vueltas sin parar: la respuesta siempre es «no». ¿Lo de adentro cambia ese número?"); } return; }
      await x.correr(await x.env.decidir(b, ks) ? b.body : b.other || []); await x.env.paso();
    },
  });
}
/* La bomba (simulada) da un chorro corto en el pin 10 */
Codigo.bloque({
  tipo: "bombear", clase: "gra", paleta: "bombear", nuevo: () => ({ type: "bombear" }), html: (b, u) => `<div class="blk gra" data-b="${b.id}">${ICONO.bombear}<span>bombear</span>${u.x(b)}</div>`,
  analizar(b, info) { info.escritos.add(10); info.func.add("// Un chorro de agua\nvoid bombear() {\n  digitalWrite(10, HIGH);\n  delay(500);\n  digitalWrite(10, LOW);\n}"); }, codigo: (b, g, n) => g.linea("bombear();", n, b.id), ejecutar: (b, x) => x.env.dron("bombear"),
});
/* Variables: siempre las mismas cajitas, para no pelear con nombres mal escritos */
const variables = () => sensoresDe(M).filter(guardada).map((k) => [k, k]);
const DISPLAY = `// Display de 7 segmentos de cátodo común: a, b, c, d, e, f, g
const int SEGMENTOS[] = {3, 4, 5, 6, 7, 11, 12};
const byte DIGITOS[] = {B0111111, B0000110, B1011011, B1001111, B1100110, B1101101, B1111101, B0000111, B1111111, B1101111};
void mostrar(int numero) {
  for (int s = 0; s < 7; s++) digitalWrite(SEGMENTOS[s], bitRead(DIGITOS[numero % 10], s));
}`;
for (const [tipo, texto, une, n0] of [["poner", "poner", "en", 0], ["sumar", "sumar a", "", 1], ["mostrar", "mostrar"]]) Codigo.bloque({
  tipo, clase: "var", paleta: { poner: "poner en", sumar: "sumar", mostrar: "mostrar" }[tipo], opciones: variables, nuevo: () => ({ type: tipo, op: variables()[0][0], ...(n0 !== undefined && { n: n0 }) }),
  html: (b, u) => `<div class="blk var" data-b="${b.id}">${ICONO[tipo]}<span>${texto}</span>${lista1(b, "op", variables(), "Variable")}${n0 === undefined ? "" : `${une ? `<span>${une}</span>` : ""}<input class="fld num" data-f="n" type="number" min="0" max="99" value="${b.n}" aria-label="Número">`}${u.x(b)}</div>`,
  analizar(b, info) { SENSORES[b.op].analizar(info); if (tipo === "mostrar") { info.func.add(DISPLAY); info.ini.add("for (int s = 0; s < 7; s++) pinMode(SEGMENTOS[s], OUTPUT);"); } },
  codigo: (b, g, n) => g.linea({ poner: `${b.op} = ${b.n};`, sumar: `${b.op} = ${b.op} + ${b.n};`, mostrar: `mostrar(${b.op});` }[tipo], n, b.id), ejecutar: (b, x) => x.env.dron(tipo, b.op, b.n),
});
/* El bloque del alumno: su receta vive en prog.fun y se escribe como función (ver «codigoDe» en juego.js). El número llega solo cuando ya existe «repetir número veces» */
/* En los talleres cada ejercicio le pone nombre a la receta */
const miNombre = () => M.mio || "trabajar";
const conNumero = () => bloquesDe(M).includes("repn");
Codigo.bloque({
  tipo: "trabajar", clase: "fun", get paleta() { return miNombre(); }, nuevo: () => ({ type: "trabajar", n: 3 }),
  html: (b, u) => `<div class="blk fun" data-b="${b.id}">${ICONO.trabajar}<span>${miNombre()}</span>${conNumero() ? `<input class="fld num" data-f="n" type="number" min="0" max="99" value="${b.n}" aria-label="Número">` : ""}${u.x(b)}</div>`,
  analizar: analizarReceta,
  codigo: (b, g, n) => g.linea(`${miNombre()}(${conNumero() ? b.n : ""});`, n, b.id),
  async ejecutar(b, x) {
    const antes = x.numero; x.numero = b.n; await receta(x, miNombre()); x.numero = antes; await x.env.paso();
  },
});
/* No se ve ni hace nada: avisa al generador qué usa la receta, aunque nadie la llame todavía */
Codigo.bloque({ tipo: "usaReceta", analizar: analizarReceta, codigo() {} });
Codigo.bloque({
  tipo: "repn", clase: "fun", paleta: "repetir número", nuevo: () => ({ type: "repn", body: [] }),
  html: (b, u) => `<div class="cblk fun" data-b="${b.id}"><div class="chd"><span>repetir</span><b class="dato">número</b><span>veces</span>${u.x(b)}</div>${u.pila(b, "body")}<div class="cft"></div></div>`,
  codigo(b, g, n) { const c = g.contador(); g.linea(`for (int ${c} = 0; ${c} < numero; ${c}++) {`, n, b.id); g.lista(b.body, n + 1); g.linea("}", n); g.soltar(c); },
  async ejecutar(b, x) { if (x.numero === undefined) throw new Error("«número» solo existe dentro de «mi bloque». Mueve ahí ese «repetir»."); for (let i = 0; i < x.numero; i++) { await x.correr(b.body); await x.env.paso(); } },
});
/* El techo del secadero: un servo en el pin A4 (simulado) */
for (const [tipo, grados] of [["cerrar", 90], ["abrir", 0]]) Codigo.bloque({
  tipo, clase: "gra", paleta: `${tipo} techo`, nuevo: () => ({ type: tipo }), html: (b, u) => `<div class="blk gra" data-b="${b.id}">${ICONO[tipo]}<span>${tipo} techo</span>${u.x(b)}</div>`,
  analizar(b, info) { info.inc.add("#include <Servo.h>"); info.glob.add("Servo techo;"); info.ini.add("techo.attach(A4);"); }, codigo: (b, g, n) => g.linea(`techo.write(${grados}); // ${tipo}`, n, b.id), ejecutar: (b, x) => x.env.dron(tipo),
});
/* Mensajes: dos Arduinos conectados por el puerto serie. El que envía espera la respuesta del otro */
const colores = () => (M.taller ? ["A", "B", "C"] : MENSAJES).map((m) => [m, m]), yColor = (b) => (M.taller ? "" : ` // ${b.op}`);
Codigo.bloque({
  tipo: "enviar", clase: "msj", paleta: "enviar", opciones: colores, nuevo: () => ({ type: "enviar", op: colores()[0][0] }), html: (b, u) => `<div class="blk msj" data-b="${b.id}">${ICONO.enviar}<span>enviar</span>${lista1(b, "op", colores(), "Mensaje")}${u.x(b)}</div>`,
  analizar(b, info) { info.serie = true; info.func.add(`// ${M.taller ? "Avisa" : "Pita, avisa"} al otro Arduino y espera a que termine\nvoid enviar(char mensaje) {\n${M.taller ? "" : "  tone(13, 880, 100);\n"}  Serial.write(mensaje);\n  while (Serial.read() != 'K') {}\n}`); },
  codigo: (b, g, n) => g.linea(`enviar('${b.op[0].toUpperCase()}');${yColor(b)}`, n, b.id), ejecutar: (b, x) => x.env.enviar(b.op, x),
});
Codigo.bloque({
  tipo: "recibir", clase: "msj", paleta: "al recibir", opciones: colores, nuevo: () => ({ type: "recibir", op: colores()[0][0], body: [] }),
  html: (b, u) => `<div class="cblk msj" data-b="${b.id}"><div class="chd"><span>al recibir</span>${lista1(b, "op", colores(), "Mensaje")}${u.x(b)}</div>${u.pila(b, "body")}<div class="cft"></div></div>`,
  analizar(b, info) { info.serie = true; }, codigo(b, g, n) { g.linea(`if (mensaje == '${b.op[0].toUpperCase()}') {${yColor(b)}`, n, b.id); g.lista(b.body, n + 1); g.linea("Serial.write('K'); // listo", n + 1); g.linea("}", n); },
  ejecutar() { throw new Error("«al recibir» va en el programa del " + (M.taller ? "Arduino 2" : "dron ayudante") + ". Muévelo ahí."); },
});
