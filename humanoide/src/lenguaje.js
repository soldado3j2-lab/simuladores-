/* Los bloques, cómo corre un programa y el código Arduino.
   Un programa es una lista de bloques; por dentro es un generador que avanza un paso y cede el turno. */
import { LISTA, SERVOS, nombreServo } from "./cuerpo.js";
export const DT = 1 / 60, RAPIDO = 300; /* grados por segundo: un servo de verdad no va más rápido */
export const SENSORES = {
  dis: { n: "sensor de distancia", u: "cm", max: 200, f: "leerDistancia()" },
  caj: { n: "sensor de la mesa", v: ["no ve nada", "ve una caja"], f: "digitalRead(SENSOR_MESA)" },
  col: { n: "sensor de color", v: ["ve azul", "ve rojo"], f: "digitalRead(SENSOR_COLOR)" },
  hum: { n: "sensor de humedad", v: ["siente tierra húmeda", "siente tierra seca"], f: "digitalRead(SENSOR_HUMEDAD)" },
  son: { n: "micrófono", v: ["no oye nada", "oye aplausos"], f: "digitalRead(MICROFONO)" },
};
const cond = (s) => ({ s, ...(SENSORES[s].u ? { op: "<", n: 100 } : { v: 1 }) });
export const EQUIPO = ["rodo", "colibri", "oruga", "humanoide"], NOMBRE = { rodo: "Rodo", colibri: "Colibrí", oruga: "Oruga", humanoide: "el Humanoide" };
export const nuevo = (t, sen = [], pose = "", otros = []) => ({ avisa: { t, r: otros[0] || "" }, oye: { t, r: otros[0] || "" }, ir: { t, p: pose, n: 0.5 }, espera: { t, n: 1 }, rep: { t, n: 3, c: [] }, siempre: { t, c: [] }, hasta: { t, ...cond(sen[0] || "dis") }, si: { t, ...cond(sen[0] || "dis"), c: [], d: [] } })[t];
export const otraCond = (b, s) => { delete b.op; delete b.n; delete b.v; Object.assign(b, cond(s)); };
export const cuantos = (l) => l.reduce((n, b) => n + 1 + (b.c ? cuantos(b.c) : 0) + (b.d ? cuantos(b.d) : 0), 0);
export const usa = (l, f) => l.some((b) => f(b) || (b.c && usa(b.c, f)) || (b.d && usa(b.d, f)));
const num = (v, a, b, si) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : si);
/* Revisa un programa guardado: descarta lo que no se entiende y deja los números en su rango */
export function limpiarProg(l, poses, hondo = 0) {
  if (!Array.isArray(l) || hondo > 8) return []; const ok = (p) => poses.some((q) => q.id === p);
  return l.slice(0, 200).flatMap((b) => {
    const n = b && Object.hasOwn({ ir: 1, espera: 1, rep: 1, siempre: 1, hasta: 1, si: 1, avisa: 1, oye: 1 }, b.t) ? nuevo(b.t) : null; if (!n) return [];
    if ("r" in n) n.r = EQUIPO.includes(b.r) ? b.r : ""; if (n.t === "ir") { n.p = ok(b.p) ? b.p : ""; n.n = num(b.n, 0.1, 10, 0.5); } if (n.t === "espera") n.n = num(b.n, 0.1, 60, 1); if (n.t === "rep") n.n = Math.round(num(b.n, 1, 99, 3));
    if (n.s) { if (Object.hasOwn(SENSORES, b.s)) otraCond(n, b.s); if (SENSORES[n.s].u) { n.op = b.op === ">" ? ">" : "<"; n.n = num(b.n, 0, 200, 100); } else n.v = b.v ? 1 : 0; }
    if (n.c) n.c = limpiarProg(b.c, poses, hondo + 1); if (n.d) n.d = limpiarProg(b.d, poses, hondo + 1); return [n];
  });
}
const cumple = (b, m) => (SENSORES[b.s].u ? (b.op === "<" ? m.mide(b.s) < b.n : m.mide(b.s) > b.n) : !!m.mide(b.s) === !!b.v);
/* m = { S: controles, pose, poses, mide(sensor), en } y en equipo también { avisa(a quién), oye(de quién) → si ya avisó, lento } */
export function* correr(l, m) {
  for (const b of l) {
    m.en = b;
    if (b.t === "ir") yield* mover(m, m.poses.find((q) => q.id === b.p)?.a, b.n);
    else if (b.t === "espera") for (let t = 0; t < b.n - 1e-9; t += DT) yield;
    else if (b.t === "avisa") { m.avisa?.(b.r); yield; } else if (b.t === "oye") { m.espera = b.r; while (!m.oye?.(b.r)) yield; m.espera = null; yield; }
    else if (b.t === "hasta") while (!cumple(b, m)) yield;
    else if (b.t === "rep") for (let i = 0; i < b.n; i++) { yield* correr(b.c, m); m.en = b; yield; }
    else if (b.t === "siempre") for (;;) { yield* correr(b.c, m); m.en = b; yield; }
    else if (b.t === "si") yield* correr(cumple(b, m) ? b.c : b.d, m);
  }
}
export function* mover(m, a, seg) {
  if (!a) return void (yield); const de = { ...m.pose }, K = Object.keys(m.S), T = Math.max(seg, ...K.map((k) => Math.abs(a[k] - de[k]) / (m.S[k].vel || RAPIDO))) * (m.lento || 1);
  for (let t = DT; ; t += DT) { const u = Math.min(1, t / T), e = u * u * (3 - 2 * u); m.pose = Object.fromEntries(K.map((k) => [k, de[k] + (a[k] - de[k]) * e])); yield; if (u >= 1) return; }
}

/* ---- Código Arduino, con la placa PCA9685 que maneja 16 servos ---- */
const id = (n) => { const x = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c || "").toUpperCase()).replace(/^[^A-Za-z]+/, ""); return x ? x[0].toLowerCase() + x.slice(1) : "pose"; };
const OCUPADAS = ["placa", "ahora", "loop", "setup", "irA", "mover", "leerDistancia", "int", "for", "if", "while", "delay", "void", "float", "bool", "long", "byte", "word", "return", "else", "char", "double", "do", "new", "this", "true", "false", "map", "max", "min", "abs", "case", "class", "const", "default", "short", "static", "switch", "avisar", "esperarAviso", "nadie"];
export function codigo(prog, poses, R) {
  const nom = {}, ya = new Set(OCUPADAS); for (const p of poses) { let n = id(p.n), i = 2; const b = n; while (ya.has(n)) n = b + i++; ya.add(n); nom[p.id] = n; }
  const ms = (s) => Math.round(s * 1000), si = (b) => (SENSORES[b.s].u ? `${SENSORES[b.s].f} ${b.op} ${b.n}` : `${SENSORES[b.s].f} == ${b.v ? "HIGH" : "LOW"}`), no = (b) => (SENSORES[b.s].u ? `${SENSORES[b.s].f} ${b.op === "<" ? ">=" : "<="} ${b.n}` : `${SENSORES[b.s].f} == ${b.v ? "LOW" : "HIGH"}`); let v = 0;
  const cpp = (l, s) => l.map((b) => ({ ir: () => (nom[b.p] ? `${s}irA(${nom[b.p]}, ${ms(b.n)});` : `${s}// falta escoger la posición`), espera: () => `${s}delay(${ms(b.n)});`, avisa: () => `${s}avisar(${(b.r || "nadie").toUpperCase()});`, oye: () => `${s}esperarAviso(${(b.r || "nadie").toUpperCase()});`, hasta: () => `${s}while (${no(b)}) { }`, rep: () => { const i = "i" + ++v; return `${s}for (int ${i} = 0; ${i} < ${b.n}; ${i}++) {\n${cpp(b.c, s + "  ")}\n${s}}`; }, siempre: () => `${s}while (true) {\n${cpp(b.c, s + "  ")}\n${s}}`, si: () => `${s}if (${si(b)}) {\n${cpp(b.c, s + "  ")}\n${s}}${b.d.length ? ` else {\n${cpp(b.d, s + "  ")}\n${s}}` : ""}` })[b.t]()).join("\n");
  const fin = prog.at(-1)?.t === "siempre", cuerpo = cpp(fin ? prog.slice(0, -1) : prog, "  "), ciclo = fin ? cpp(prog.at(-1).c, "  ") : "", con = (s) => usa(prog, (b) => b.s === s);
  const radio = usa(prog, (b) => b.t === "avisa" || b.t === "oye") ? `// avisar(robot) y esperarAviso(robot) ya vienen hechas: los robots se hablan por radio.\nenum { ${EQUIPO.map((x) => x.toUpperCase()).join(", ")} };\n` : "";
  if (R && R.id !== "humanoide") return `// ${R.n}: cada posición guarda ${R.lista.length} números, en este orden:
${R.lista.map((k, i) => `//   ${i}: ${R.S[k].n.toLowerCase()}${R.S[k].si ? ` (0 = ${R.S[k].si[0]}, 100 = ${R.S[k].si[1]})` : ` (${R.S[k].u === "°" ? "grados" : "cm"})`}`).join("\n")}
// irA(posición, milisegundos) ya viene hecha en este robot.
${radio}${con("col") ? "#define SENSOR_COLOR 7\n" : ""}${con("hum") ? "#define SENSOR_HUMEDAD 7\n" : ""}
${poses.map((p) => `int ${nom[p.id]}[${R.lista.length}] = {${R.lista.map((k) => p.a[k]).join(", ")}};`).join("\n") || "// todavía no guardas ninguna"}

void setup() {${con("col") ? "\n  pinMode(SENSOR_COLOR, INPUT);" : ""}${con("hum") ? "\n  pinMode(SENSOR_HUMEDAD, INPUT);" : ""}
${cuerpo}${cuerpo ? "\n" : ""}}

void loop() {
${ciclo}${ciclo ? "\n" : ""}}`;
  return `#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>
Adafruit_PWMServoDriver placa;   // la placa que mueve los 16 servos
${radio}${con("dis") ? "#define TRIG 9\n#define ECO 10\n" : ""}${con("caj") ? "#define SENSOR_MESA 7\n" : ""}${con("son") ? "#define MICROFONO 8\n" : ""}
// Canales 0 a 15, en este orden:
// ${LISTA.map((k, i) => `${i} ${nombreServo(k).toLowerCase()}`).reduce((r, t, i) => r + (i ? (i % 3 ? ", " : ",\n// ") : "") + t, "")}
float ahora[16] = {${LISTA.map((k) => SERVOS[k].ini).join(", ")}};

// Las posiciones guardadas: un ángulo para cada servo
${poses.map((p) => `int ${nom[p.id]}[16] = {${LISTA.map((k) => p.a[k]).join(", ")}};`).join("\n") || "// todavía no guardas ninguna"}

// Va poco a poco desde donde está hasta la posición
void irA(int pose[16], int tiempo) {
  float inicio[16];
  for (int s = 0; s < 16; s++) inicio[s] = ahora[s];
  int pasos = max(1, tiempo / 20);
  for (int p = 1; p <= pasos; p++) {
    for (int s = 0; s < 16; s++) {
      ahora[s] = inicio[s] + (pose[s] - inicio[s]) * p / pasos;
      placa.setPWM(s, 0, map(ahora[s], 0, 180, 110, 500));
    }
    delay(20);
  }
}
${con("dis") ? `
long leerDistancia() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long t = pulseIn(ECO, HIGH, 12000);
  return t == 0 ? 200 : t / 58;   // en centímetros
}
` : ""}
void setup() {
  placa.begin();
  placa.setPWMFreq(50);${con("dis") ? "\n  pinMode(TRIG, OUTPUT);\n  pinMode(ECO, INPUT);" : ""}${con("caj") ? "\n  pinMode(SENSOR_MESA, INPUT);" : ""}${con("son") ? "\n  pinMode(MICROFONO, INPUT);" : ""}
${cuerpo}${cuerpo ? "\n" : ""}}

void loop() {
${ciclo}${ciclo ? "\n" : ""}}`;
}
