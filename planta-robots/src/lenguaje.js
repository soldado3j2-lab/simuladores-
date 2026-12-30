/* El lenguaje de los robots. En la pantalla es Arduino; por dentro no se simula ninguna placa: cada programa es un generador
   que avanza un poquito y cede el turno, y así muchos robots corren a la vez sin pesar.
   Un robot se describe con D = { nombre, ent, sal, ord, av }: ent {k:{pin,tipo,n,op}} lo que mide, sal {k:{pin,n}} lo que prende, ord órdenes ya hechas, av avisos de la red. */
export const TIPOS = { /* cómo se llama cada sensor, cómo se dice lo que marca y cómo se lee en Arduino */
  ir: { n: "Infrarrojo", v: ["no detecta nada", "detecta algo"], c: ["LOW", "HIGH"] }, fc: { n: "Fin de carrera", v: ["está suelto", "está presionado"], c: ["LOW", "HIGH"] }, con: { n: "Contacto", v: ["está suelto", "está presionado"], c: ["LOW", "HIGH"] }, pos: { n: "En posición", v: ["está apagada", "está encendida"], c: ["LOW", "HIGH"] }, cab: { n: "Entrada", v: ["está apagada", "está encendida"], c: ["LOW", "HIGH"] },
  col: { n: "Sensor de color", f: "leerColor" }, cam: { n: "Cámara", f: "leerCamara" }, us: { n: "Ultrasónico", u: "cm", f: "leerDistancia", max: 110 }, cau: { n: "Caudalímetro", u: "ml", f: "leerCaudal", max: 900 }, tem: { n: "Termómetro", u: "°C", f: "leerTemperatura", max: 160 }, niv: { n: "Sensor de nivel", u: "%", f: "leerNivel", max: 100 }, hum: { n: "Sensor de humedad", u: "%", f: "leerHumedad", max: 100 }, incl: { n: "Inclinómetro", u: "°", f: "leerInclinacion", max: 20 }, par: { n: "Sensor de fuerza", u: "N·m", f: "leerFuerza", max: 140 }, luz: { n: "Sensor de luz", u: "%", f: "leerLuz", max: 100 }, son: { n: "Sonda de agua", u: "cm", f: "leerSonda", max: 80 }, pre: { n: "Sensor de presión", u: "bar", f: "leerPresion", max: 45 }, senal: { n: "Receptor de señal", u: "%", f: "leerSenal", max: 100 }, sonar: { n: "Sonar", f: "leerSonar" }, gas: { n: "Sensor de gas", u: "ppm", f: "leerGas", max: 700 }, kg: { n: "Celda de carga", u: "kg", f: "leerPeso", max: 200 },
};
const DIG = (t) => !!TIPOS[t].c, NUM = (t) => !!TIPOS[t].u;
export const esNum = (D, s) => s === "cuenta" || (D.ent[s] && NUM(D.ent[s].tipo));
/* Lo que puede marcar un sensor de sí o no, o uno que reconoce colores */
export const valores = (e) => (DIG(e.tipo) ? [[1, TIPOS[e.tipo].v[1]], [0, TIPOS[e.tipo].v[0]]] : Object.entries(e.op).map(([v, t]) => [v, "ve " + t]));
const primero = (D) => Object.keys(D.ent)[0], condDe = (D, s) => (s === "cuenta" ? { s, n: 3 } : esNum(D, s) ? { s, op: ">", n: 50 } : { s, v: valores(D.ent[s])[0][0] });
export const bloquesDe = (D) => ["pon", "apaga", ...Object.keys(D.ord).map((o) => "ord:" + o), "avisa", "oye", "hasta", "espera", "si", "rep", "suma", "cero"].filter((t) => (/^(pon|apaga)$/.test(t) ? Object.keys(D.sal).length : /^(avisa|oye)$/.test(t) ? Object.keys(D.av || {}).length : t !== "hasta" || primero(D)));
export function nuevo(t, D) {
  if (t.startsWith("ord:")) { const o = t.slice(4), p = D.ord[o].p; return { t: "ord", o, ...(p ? { v: Object.keys(p)[0] } : {}) }; }
  return { pon: () => ({ t, p: Object.keys(D.sal)[0], v: 1 }), apaga: () => ({ t: "pon", p: Object.keys(D.sal)[0], v: 0 }), avisa: () => ({ t, a: Object.keys(D.av)[0] }), oye: () => ({ t, a: Object.keys(D.av)[0] }), hasta: () => ({ t, ...condDe(D, primero(D)) }), espera: () => ({ t, n: 1 }), si: () => ({ t, ...condDe(D, primero(D) || "cuenta"), c: [], d: [] }), rep: () => ({ t, n: 3, c: [] }), suma: () => ({ t, n: 1 }), cero: () => ({ t, n: 0 }) }[t]();
}
export const otraCond = (D, b, s) => { for (const k of ["v", "op", "n"]) delete b[k]; Object.assign(b, condDe(D, s)); };
const num = (x, a, b, d) => { const n = Number(x); return Number.isFinite(n) ? Math.min(b, Math.max(a, Math.round(n * 100) / 100)) : d; }, tiene = (o, k) => !!o && typeof k === "string" && Object.hasOwn(o, k);
/* Lo que llega guardado puede venir dañado: solo pasa lo que existe en ese robot */
export function limpiarProg(p, D) {
  let total = 0; const cond = (b) => { const s = b.s === "cuenta" ? "cuenta" : tiene(D.ent, b.s) ? b.s : primero(D) || "cuenta"; if (s === "cuenta") return { s, n: num(b.n, 0, 999, 3) }; if (esNum(D, s)) return { s, op: ["<", ">"].includes(b.op) ? b.op : ">", n: num(b.n, -99, 999, 50) }; const V = valores(D.ent[s]).map((q) => q[0]); return { s, v: V.find((v) => String(v) === String(b.v)) ?? V[0] }; };
  const lista = (l, h) => (Array.isArray(l) && h < 8 ? l : []).flatMap((b) => {
    if (!b || typeof b !== "object" || ++total > 300) return [];
    if (b.t === "pon") return tiene(D.sal, b.p) ? [{ t: "pon", p: b.p, v: b.v ? 1 : 0 }] : []; if (b.t === "giro") return D.servo ? [{ t: "giro", n: Math.round(num(b.n, 0, 180, 0)) }] : [];
    if (b.t === "ord") { if (!tiene(D.ord, b.o)) return []; const q = D.ord[b.o].p; return [{ t: "ord", o: b.o, ...(q ? { v: tiene(q, String(b.v)) ? String(b.v) : Object.keys(q)[0] } : {}) }]; } if (b.t === "avisa" || b.t === "oye") return tiene(D.av, b.a) ? [{ t: b.t, a: b.a }] : [];
    if (b.t === "hasta") return [{ t: "hasta", ...cond(b) }]; if (b.t === "espera") return [{ t: "espera", n: num(b.n, 0, 60, 1) }]; if (b.t === "suma" || b.t === "cero") return [{ t: b.t, n: Math.round(num(b.n, -99, 999, 0)) }];
    if (b.t === "si") return [{ t: "si", ...cond(b), c: lista(b.c, h + 1), d: lista(b.d, h + 1) }]; if (b.t === "rep") return [{ t: "rep", n: Math.round(num(b.n, 0, 99, 3)), c: lista(b.c, h + 1) }]; return [];
  });
  p = p && typeof p === "object" ? p : {}; return { ini: lista(p.ini, 0), sig: lista(p.sig, 0) };
}
export const cuantos = (l) => l.reduce((n, b) => n + 1 + cuantos(b.c || []) + cuantos(b.d || []), 0);
const coma = (n) => String(n).replace(".", ","), quien = (D, b) => (b.s === "cuenta" ? `el contador llegue a ${b.n}` : esNum(D, b.s) ? `${D.ent[b.s].n} marque ${b.op === ">" ? "más" : "menos"} de ${coma(b.n)} ${TIPOS[D.ent[b.s].tipo].u}` : `${D.ent[b.s].n}: ${valores(D.ent[b.s]).find((q) => String(q[0]) === String(b.v))[1]}`);
export const dice = (D, b) => (b.t === "hasta" ? `esperar hasta que ${quien(D, b)}` : b.t === "oye" ? `esperar el aviso «${D.av[b.a]}»` : b.t === "espera" ? `esperar ${coma(b.n)} s` : b.t === "pon" ? `${b.v ? "encender" : "apagar"} ${D.sal[b.p].n}` : b.t === "giro" ? `girar brazo a ${b.n}°` : b.t === "ord" ? `${D.ord[b.o].n}${D.ord[b.o].p ? " " + D.ord[b.o].p[b.v] : ""}` : b.t === "avisa" ? `avisar «${D.av[b.a]}»` : "");
export const cumple = (D, E, b, lee) => { if (b.s === "cuenta") return E.cuenta >= b.n; const v = lee(b.s); return esNum(D, b.s) ? (b.op === ">" ? v > b.n : v < b.n) : String(v) === String(b.v); };
/* «Por siempre» cede el turno en cada vuelta. m es el mundo: pone, ordena, avisa y oye */
export function* correr(D, E, p, m, DT) {
  function* lista(l) {
    for (const b of l) {
      E.b = b;
      if (b.t === "pon") m.pone(b.p, b.v); else if (b.t === "giro") m.gira(b.n); else if (b.t === "ord") yield* m.ordena(b.o, b.v === "cuenta" ? E.cuenta : b.v);
      else if (b.t === "avisa") m.avisa(b.a); else if (b.t === "oye") while (!m.oye(b.a)) yield; else if (b.t === "hasta") while (!cumple(D, E, b, m.lee)) yield; else if (b.t === "espera") { E.timer = b.n; while (E.timer > 1e-9) { yield; E.timer -= DT; } E.timer = 0; }
      else if (b.t === "suma") E.cuenta += b.n; else if (b.t === "cero") E.cuenta = b.n; else if (b.t === "si") yield* lista(cumple(D, E, b, m.lee) ? b.c : b.d); else if (b.t === "rep") for (let i = 0; i < b.n; i++) { yield* lista(b.c); yield; }
    }
  }
  yield* lista(p.ini); if (!p.sig.length) { E.b = null; return; } for (;;) { yield* lista(p.sig); yield; }
}

/* ---------- El código Arduino que ve el alumno ---------- */
export const plano = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, ""), cons = (t) => plano(t).toUpperCase().replace(/^(\d)/, "S$1").replace(/^(HIGH|LOW|INPUT|OUTPUT|A\d|PI|DEC|HEX|BIN)$/, "$1_") || "PIN";
export function codigoDe(D, p) {
  const L = [`// Arduino de: ${D.nombre}`], usa = { e: new Set(), s: new Set(), o: new Set(), a: new Set(), c: 0, g: 0 }, ver = (l) => l.forEach((b) => { if (b.s === "cuenta" || b.t === "suma" || b.t === "cero" || b.v === "cuenta") usa.c = 1; if (b.s && b.s !== "cuenta") usa.e.add(b.s); if (b.t === "pon") usa.s.add(b.p); if (b.t === "ord") usa.o.add(b.o); if (b.a) usa.a.add(b.a); if (b.t === "giro") usa.g = 1; ver(b.c || []); ver(b.d || []); }); ver(p.ini); ver(p.sig); let v = 0;
  const N = {}, ya = new Set(); for (const [t, k] of [...Object.keys(D.ent).map((k) => ["ent", k]), ...Object.keys(D.sal).map((k) => ["sal", k])]) { let n = cons(D[t][k].n); while (ya.has(n)) n += "_B"; ya.add(n); N[k] = n; }
  const cond = (b, no) => { if (b.s === "cuenta") return `contador ${no ? "<" : ">="} ${b.n}`; const e = D.ent[b.s], T = TIPOS[e.tipo]; return T.c ? `digitalRead(${N[b.s]}) == ${T.c[(no ? !+b.v : +b.v) ? 1 : 0]}` : T.u ? `${T.f}(${N[b.s]}) ${no ? (b.op === ">" ? "<=" : ">=") : b.op} ${b.n}` : `${T.f}(${N[b.s]}) ${no ? "!=" : "=="} ${cons(e.op[b.v])}`; };
  const lin = (l, s) => l.flatMap((b) => {
    if (b.t === "pon") return [`${s}digitalWrite(${N[b.p]}, ${b.v ? "HIGH" : "LOW"});`]; if (b.t === "giro") return [`${s}giro.write(${b.n});`]; if (b.t === "espera") return [`${s}delay(${Math.round(b.n * 1000)});`]; if (b.t === "suma") return [`${s}contador += ${b.n};`]; if (b.t === "cero") return [`${s}contador = ${b.n};`];
    if (b.t === "ord") return [`${s}${D.ord[b.o].f}(${b.v === undefined ? "" : b.v === "cuenta" ? "contador" : b.v === "aviso" ? "red.lugar()" : b.v === "base" ? "BASE" : b.v});`]; if (b.t === "avisa") return [`${s}red.enviar("${plano(D.av[b.a])}");`]; if (b.t === "oye") return [`${s}while (!red.llego("${plano(D.av[b.a])}")) { }  // espera`];
    if (b.t === "hasta") return [`${s}while (${cond(b, true)}) { }  // espera`]; if (b.t === "si") return [`${s}if (${cond(b)}) {`, ...lin(b.c, s + "  "), ...(b.d.length ? [`${s}} else {`, ...lin(b.d, s + "  ")] : []), s + "}"]; const i = "i" + ++v; return [`${s}for (int ${i} = 0; ${i} < ${b.n}; ${i}++) {`, ...lin(b.c, s + "  "), s + "}"];
  });
  const ent = Object.keys(D.ent).filter((k) => usa.e.has(k)), sal = Object.keys(D.sal).filter((k) => usa.s.has(k)); if (usa.g) L.push("#include <Servo.h>", "Servo giro;"); if (usa.a.size || usa.o.size || ent.some((k) => TIPOS[D.ent[k].tipo].f)) L.push("#include <EquipoRobots.h>  // sensores, movimientos y red del equipo");
  for (const k of ent) L.push(`const int ${N[k]} = ${D.ent[k].pin};`); for (const k of sal) L.push(`const int ${N[k]} = ${D.sal[k].pin};`); if (usa.c) L.push("int contador = 0;");
  L.push("", "void setup() {", ...ent.map((k) => `  pinMode(${N[k]}, INPUT);`), ...sal.map((k) => `  pinMode(${N[k]}, OUTPUT);`), ...(usa.g ? [`  giro.attach(${D.servo});`] : []), ...lin(p.ini, "  "), "}", "", "void loop() {", ...lin(p.sig, "  "), "}"); return L.join("\n");
}
