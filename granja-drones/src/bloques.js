/* Bloques de la granja. Se registran en Codigo (motor del Banco): de aquí salen la paleta, el C++ y la ejecución.
   «repetir» (rep) y «esperar» (wait) son los del Banco. */
const icono = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONO = {
  avanzar: icono("M4 12h15M13 6l6 6-6 6"), mover: icono("M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"), fila: icono("M20 5v7H5M10 7l-5 5 5 5"),
  sembrar: icono("M12 21v-9M12 12c0-4-3-6-8-6 0 5 3 7 8 6zM12 10c0-4 3-6 8-6 0 5-3 7-8 6z"), regar: icono("M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z"),
  recoger: icono("M4 10h16l-2 10H6zM8 10a4 4 0 0 1 8 0"), alimentar: icono("M4 12h16a8 8 0 0 1-16 0zM8 8V6M12 8V4M16 8V6"), recargar: icono("M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"),
  mascota: icono("M12 20c-4 0-6-2-5-4 1-3 3-4 5-4s4 1 5 4c1 2-1 4-5 4zM5 10v.01M9 6v.01M15 6v.01M19 10v.01"), rep: icono("M5 12a6 6 0 0 1 6-6h8M16 3l3 3-3 3M19 12a6 6 0 0 1-6 6H5M8 21l-3-3 3-3"), wait: icono("M12 4a8 8 0 1 0 .01 0M12 8v4l3 2"),
  si: icono("M12 3l8 9-8 9-8-9zM12 8v5M12 16v.01"), sino: icono("M12 3v5M12 8l-7 6v6M12 8l7 6v6M3 18l2 2 2-2M17 18l2 2 2-2"), siy: icono("M5 4l7 7 7-7M12 11v9M9 17l3 3 3-3"),
  encender: icono("M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0l-1 2H9zM12 1v.01"), apagar: icono("M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0l-1 2H9zM4 4l16 16"), luz: icono("M12 8a4 4 0 1 0 .01 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1"),
  temp: icono("M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v8"), aire: icono("M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"),
  ir: icono("M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 10v.01"), medir: icono("M12 4v10M8 4h8M9 14v6M15 14v6M9 14h6"), cosecha: icono("M4 10h16l-2 10H6zM8 10a4 4 0 0 1 8 0"), humedad: icono("M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z"), monedas: icono("M12 4a8 8 0 1 0 .01 0M12 8v8"),
};
const TRUCOS = { saltar: "salta", girar: "da una vuelta", seguir: "sigue al dron", volver: "vuelve a casa" };
const LADOS = { derecha: "a la derecha →", izquierda: "a la izquierda ←", atras: "hacia el fondo ↑", adelante: "hacia el frente ↓" };
/* opciones(): lo que se puede elegir en la lista del bloque, [valor, texto, cerrado] */
const cultivosAbiertos = () => Object.entries(CULTIVOS).map(([k, c]) => [k, c.nombre, !tiene(CULTIVOS, k)]);
for (const [tipo, clase, texto, opciones, codigo] of [
  ["avanzar", "mov", "avanzar"], ["mover", "mov", "mover", () => Object.entries(LADOS)], ["ir", "mov", "ir a", () => [["base", "la base"], ["animales", "los animales"]], "irA"], ["fila", "mov", "siguiente fila", null, "siguienteFila"],
  ["sembrar", "gra", "sembrar", cultivosAbiertos], ["regar", "gra", "regar"], ["recoger", "gra", "recoger"], ["alimentar", "gra", "dar comida"], ["recargar", "gra", "recargar"],
  ["mascota", "mas", "mi mascota", () => Object.entries(TRUCOS)],
]) Codigo.bloque({
  tipo, clase, paleta: texto, opciones, nuevo: () => (opciones ? { type: tipo, op: opciones()[0][0] } : { type: tipo }),
  html: (b, u) => `<div class="blk ${clase}" data-b="${b.id}">${ICONO[tipo]}<span>${texto}</span>${opciones ? `<select class="fld" data-f="op" aria-label="${texto}">${opciones().map(([v, t, cerrado]) => `<option value="${v}"${v === b.op ? " selected" : ""}${cerrado ? " disabled" : ""}>${t}${cerrado ? " (tienda)" : ""}</option>`).join("")}</select>` : ""}${u.x(b)}</div>`,
  analizar(b, info) { info.inc.add("// Dron.h es simulada: solo existe aquí"); info.inc.add("#include <Dron.h>"); info.glob.add(clase === "mas" ? "Mascota mascota;" : "Dron dron;"); },
  codigo: (b, g, n) => g.linea(clase === "mas" ? `mascota.${b.op}();` : `dron.${codigo || tipo}(${opciones ? b.op.toUpperCase() : ""});`, n, b.id),
  ejecutar: (b, x) => x.env.dron(tipo, b.op),
});
/* Sensores: código Arduino de verdad, que sirve igual en la placa. inicio: valor que trae un bloque nuevo; desde: unidades pasadas para usarlo en «Mi granja» */
const dht = (info) => { info.inc.add("#include <DHT.h>"); info.glob.add("DHT dht(2, DHT11);"); info.ini.add("dht.begin();"); };
const SENSORES = {
  humedad: { nombre: "humedad", expr: "analogRead(A0)", inicio: 500, desde: 5, pieza: "suelo" }, luz: { nombre: "luz", expr: "analogRead(A1)", inicio: 500, desde: 6, pieza: "ldr" },
  temp: { nombre: "temperatura", expr: "dht.readTemperature()", inicio: 20, desde: 7, analizar: dht, pieza: "dht" }, aire: { nombre: "humedad del aire", corto: "aire", expr: "dht.readHumidity()", inicio: 50, desde: 7, analizar: dht, pieza: "dht" },
};
const lista1 = (b, f, l, t) => `<select class="fld" data-f="${f}" aria-label="${t}">${l.map(([v, n]) => `<option value="${v}"${v === b[f] ? " selected" : ""}>${n}</option>`).join("")}</select>`;
for (const [tipo, texto, l] of [["medir", "medir humedad", ["humedad"]], ["medirLuz", "medir luz", ["luz"]], ["medirAire", "medir", ["temp", "aire"]]]) {
  ICONO[tipo] = tipo === "medir" ? ICONO.medir : ICONO[l[0]]; const sensor = (b) => SENSORES[b.op || l[0]], opciones = l[1] && (() => l.map((k) => [k, SENSORES[k].nombre]));
  Codigo.bloque({
    tipo, clase: "note", paleta: l[1] ? "medir aire" : texto, opciones, nuevo: () => ({ type: tipo, ...(opciones && { op: l[0] }) }),
    html: (b, u) => `<div class="blk note" data-b="${b.id}">${ICONO[tipo]}<span>${texto}</span>${opciones ? lista1(b, "op", opciones(), "Sensor") : ""}${u.x(b)}</div>`,
    analizar(b, info) { info.serie = true; if (sensor(b).analizar) sensor(b).analizar(info); }, codigo: (b, g, n) => g.linea(`Serial.println(${sensor(b).expr});`, n, b.id), ejecutar: (b, x) => x.env.dron("medir", b.op || l[0]),
  });
}
/* Aparatos: un LED en el pin 8 y un ventilador (simulado) en el 9 */
const APARATOS = { luz: { nombre: "la luz", pin: 8, desde: 6 }, ventilador: { nombre: "el ventilador", pin: 9, desde: 7 } };
const aparatos = () => Object.entries(APARATOS).filter(([k, a]) => (M.libre ? ganadas() >= a.desde : M.mapa.join("").includes(SEDE[k]))).map(([k, a]) => [k, a.nombre]);
for (const tipo of ["encender", "apagar"]) Codigo.bloque({
  tipo, clase: "gra", paleta: tipo, opciones: aparatos, nuevo: () => ({ type: tipo, op: aparatos()[0][0] }),
  html: (b, u) => `<div class="blk gra" data-b="${b.id}">${ICONO[tipo]}<span>${tipo}</span>${lista1(b, "op", aparatos(), "Aparato")}${u.x(b)}</div>`,
  analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); }, codigo: (b, g, n) => g.linea(`digitalWrite(${APARATOS[b.op].pin}, ${tipo === "encender" ? "HIGH" : "LOW"});`, n, b.id), ejecutar: (b, x) => x.env.dron(tipo, b.op),
});
/* Decisiones. «si» solo tiene un camino; «si no» tiene dos; «siy» une dos preguntas y permite «no es» */
const NO = [["es", "es"], ["no", "no es"]], UNE = [["y", "y"], ["o", "o"]], CMP = [[">", "&gt;"], ["<", "&lt;"]];
const sensoresDe = (m) => Object.keys(SENSORES).filter((k) => (m.libre ? ganadas() >= SENSORES[k].desde : { humedad: /[HDR]/, luz: /F/, temp: /W/, aire: /W/ }[k].test(m.mapa.join(""))));
for (const [tipo, paleta, dos, sino] of [["si", "si"], ["sino", "si… si no", false, true], ["siy", "si… y / o", true, true]]) {
  const ks = dos ? [1, 2] : [1], sensores = () => sensoresDe(M).filter((k) => dos || M.libre || !SENSORES[k].analizar).map((k) => [k, SENSORES[k].corto || SENSORES[k].nombre]);
  Codigo.bloque({
    tipo, clase: "ctrl", paleta, campos: () => Object.fromEntries([...(dos ? [["j", UNE]] : []), ...ks.flatMap((k) => [["s" + k, sensores()], ["no" + k, dos ? NO : NO.slice(0, 1)], ["c" + k, CMP]])]), numeros: ks.map((k) => "v" + k),
    nuevo: () => { const l = sensores(), n = { type: tipo, ...(dos && { j: "y" }), body: [], ...(sino && { other: [] }) }; for (const k of ks) { const s = (dos && l.find(([q]) => q === (k === 1 ? "temp" : "aire")) || l[0])[0]; Object.assign(n, { ["s" + k]: s, ["no" + k]: "es", ["c" + k]: ">", ["v" + k]: SENSORES[s].inicio }); } return n; },
    html: (b, u) => `<div class="cblk ctrl preg" data-b="${b.id}">${ks.map((k) => `<div class="chd${k > 1 ? " sm" : ""}">${k === 1 ? "<span>si</span>" : lista1(b, "j", UNE, "Unir las preguntas")}${lista1(b, "s" + k, sensores(), "Sensor")}${dos ? lista1(b, "no" + k, NO, "Es o no es") : ""}${lista1(b, "c" + k, CMP, "Comparación")}<input class="fld num" data-f="v${k}" type="number" min="0" max="1023" value="${b["v" + k]}" aria-label="Número">${k === 1 ? u.x(b) : ""}</div>`).join("")}${u.pila(b, "body")}${sino ? `<div class="chd sm"><span>si no</span></div>${u.pila(b, "other")}` : ""}<div class="cft"></div></div>`,
    analizar(b, info) { for (const k of ks) { const s = SENSORES[b["s" + k]]; if (s.analizar) s.analizar(info); } },
    codigo(b, g, n) {
      const t = ks.map((k) => { const q = `${SENSORES[b["s" + k]].expr} ${b["c" + k]} ${b["v" + k]}`; return b["no" + k] === "no" ? `!(${q})` : q; }).join(b.j === "o" ? " || " : " && ");
      g.linea(`if (${t}) {`, n, b.id); g.lista(b.body, n + 1); if (b.other && b.other.length) { g.linea("} else {", n); g.lista(b.other, n + 1); } g.linea("}", n);
    },
    async ejecutar(b, x) { await x.correr(await x.env.decidir(b, ks) ? b.body : b.other || []); await x.env.paso(); },
  });
}
