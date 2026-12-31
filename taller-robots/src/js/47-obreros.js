"use strict";
/* Más robots, segunda parte: aquí se programa todo. No hay «seguir la línea» ni «cerrar pinza» listos: las ruedas van con «mover», cada servo con su ángulo, el paso a paso con sus pasos y cada sensor se lee por su pin.
   Las ruedas tienen inercia y los servos tardan en llegar, como los de verdad. Paso fijo y nada al azar. Centímetros, grados en los servos y radianes en el robot. */
Object.assign(ROBOTS_C, {
  repartidor: { nombre: "Repartidor", bajo: true, que: "Lleva 4 paquetes en una bandeja que vuelca un servo. Toca el timbre y mide a su costado para saber si hay una casa.", sen: ["izq", "cen", "der", "us"], serv: ["bandeja"], pone: ["timbre"], partes: ["base", "motores", "bateria", "arduino", "linea", "lado", "bandeja", "timbre"] },
  brazo: { nombre: "Brazo", bajo: true, que: "Tres servos: giro, hombro y pinza. Una luz de colores y una fotorresistencia le sirven para reconocer el color de un cubo.", sen: ["izq", "cen", "der", "ldr"], serv: ["giro", "hombro", "garra"], luz: true, partes: ["base", "motores", "bateria", "arduino", "linea", "giro", "hombro", "garra", "ojo"] },
  jardinero: { nombre: "Jardinero", bajo: true, que: "Un motor paso a paso entierra la sonda de humedad y una bomba riega. Muestra sus datos en la pantalla LCD. Usa todos los pines del Arduino.", sen: ["izq", "der", "hum"], pone: ["bomba"], pasos: true, lcd: true, partes: ["base", "motores", "bateria", "arduino", "linea", "sonda", "riego", "pantalla"] },
});
Object.assign(PARTES_C, {
  lado: { n: "Sensor de distancia al costado", kit: 1, hace: "Es el HC-SR04, puesto hacia la derecha. Mide a cuántos centímetros está lo que tiene al costado; si no hay nada, da 200.", usa: "si distancia al costado <", sin: "Siempre da 200: cree que no hay ninguna casa." },
  bandeja: { n: "Bandeja con servo", kit: 1, hace: "Un servo la inclina hacia la derecha y cae un solo paquete. Para soltar otro, tiene que volver a 0 grados.", usa: "servo bandeja a… grados", sin: "Los paquetes se quedan en el robot." },
  timbre: { n: "Zumbador", kit: 1, hace: "Suena mientras su pin está encendido. En las casas sirve de timbre.", usa: "encender y apagar zumbador", sin: "Nadie se entera de que llegó." },
  giro: { n: "Servo de giro", kit: 1, hace: "Es la base del brazo. A 0 grados apunta a la derecha, a 90 al frente y a 180 a la izquierda.", usa: "servo giro a… grados", sin: "El brazo se queda apuntando al frente." },
  hombro: { n: "Servo del hombro", kit: 1, hace: "Baja y sube el brazo. A 0 grados está arriba y a 90 llega al piso.", usa: "servo hombro a… grados", sin: "El brazo se queda arriba: no alcanza nada." },
  garra: { n: "Servo de la pinza", kit: 1, hace: "Mueve los dos dedos. A 0 grados está abierta y a 90 cerrada.", usa: "servo pinza a… grados", sin: "No puede sujetar nada." },
  ojo: { n: "LED RGB y fotorresistencia", kit: 1, hace: "El LED alumbra de un color y la fotorresistencia mide cuánta luz rebota. Un cubo rojo devuelve mucha luz roja y poca de los otros colores: así se reconoce un color sin comprar un sensor de color.", usa: "luz… y si luz que rebota >", sin: "Todo le parece oscuro: no distingue los colores." },
  sonda: { n: "Sonda con motor paso a paso", kit: 1, hace: "El motor 28BYJ-48 avanza por pasos: 2048 pasos son una vuelta y bajan la sonda 6 cm. La sonda mide la humedad de la tierra, pero solo si está bien enterrada.", usa: "paso a paso… pasos y si humedad <", sin: "No sabe qué planta tiene sed." },
  riego: { n: "Bomba con relé", hace: "El Arduino no tiene fuerza para mover una bomba: el relé es un interruptor que él sí puede encender. Mientras esté encendido, sale agua.", usa: "encender y apagar bomba", sin: "Encuentra la planta seca, pero no la puede regar." },
  pantalla: { n: "Pantalla LCD", kit: 1, hace: "Tiene dos filas de 16 letras. Sirve para ver qué está pensando el robot.", usa: "mostrar en la LCD", sin: "No puede decir cuántas plantas regó." },
});
for (const k of ["arduino", "dist"]) PARTES_C[k].kit = 1;
/* En estos robots, las partes de siempre se usan con otros bloques */
const USA_O = { motores: "mover ruedas", linea: "si línea izquierda ve negro, y los demás que miran la línea" };
const HACE_O = { linea: "Son sensores infrarrojos que miran el piso. Lo negro no devuelve la luz y da ALTA; lo blanco sí la devuelve y da BAJA. Cada uno avisa por su propio pin." };
const parteC = (p, rob) => (ROBOTS_C[rob].bajo ? { ...PARTES_C[p], ...(USA_O[p] ? { usa: USA_O[p] } : {}), ...(HACE_O[p] ? { hace: HACE_O[p] } : {}) } : PARTES_C[p]);

/* ---------- Conexiones: ya vienen hechas. La librería Servo deja sin PWM a los pines 9 y 10: por eso los motores van en 5, 6, 3 y 11 ---------- */
const PM_O = [5, 6, 3, 11];
const SEN_O = { izq: { n: "línea izquierda", pin: 2, dig: true, y: 2.2, parte: "linea" }, cen: { n: "línea centro", pin: 4, dig: true, y: 0, parte: "linea" }, der: { n: "línea derecha", pin: 7, dig: true, y: -2.2, parte: "linea" }, us: { n: "distancia al costado", cm: true, parte: "lado" }, ldr: { n: "luz que rebota", pin: 14, parte: "ojo" }, hum: { n: "humedad", pin: 14, parte: "sonda" } };
const SERV_O = { bandeja: { n: "bandeja", pin: 9, ini: 0, parte: "bandeja" }, giro: { n: "giro", pin: 8, ini: 90, parte: "giro" }, hombro: { n: "hombro", pin: 9, ini: 0, parte: "hombro" }, garra: { n: "pinza", pin: 10, ini: 0, parte: "garra" } };
const PONE_O = { timbre: { n: "zumbador", pin: 8, parte: "timbre" }, bomba: { n: "bomba", pin: 4, parte: "riego" } };
const LUZ_O = { apagada: ["apagada", 0, 0, 0], rojo: ["roja", 1, 0, 0], verde: ["verde", 0, 1, 0], azul: ["azul", 0, 0, 1], blanco: ["blanca", 1, 1, 1] }, PIN_LUZ = [12, 13, 15], TRIG_O = 12, ECHO_O = 13;
const pinO = (s) => (SEN_O[s].pines ? SEN_O[s].pines : s === "us" ? "pines 12 y 13" : "pin " + nomPin(SEN_O[s].pin));

/* ---------- Bloques ---------- */
const mayusO = (t) => t[0].toUpperCase() + t.slice(1);
const varO = (v, info) => { if (v && v.k === "var" && !info.nombres.has(v.name)) info.nombres.set(v.name, Codigo.identificador(v.name, info.usados)); if (v && v.k === "sen") Codigo.valores.sen.analizar(v, info); };
Codigo.valor({
  k: "sen", leer: (v, x) => (x.env.sen ? x.env.sen(v.s) : 0),
  analizar(v, info) { const q = SEN_O[v.s]; if (q.dig) info.leidos.add(q.pin); if (q.cm) { info.escritos.add(TRIG_O); info.leidos.add(ECHO_O); info.usados.add("distancia"); info.func.add(`// Distancia en cm hasta lo que está al costado (200 = no ve nada)\nint distancia() {\n  digitalWrite(${TRIG_O}, LOW);\n  delayMicroseconds(2);\n  digitalWrite(${TRIG_O}, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(${TRIG_O}, LOW);\n  long eco = pulseIn(${ECHO_O}, HIGH, 12000);\n  return eco == 0 ? 200 : eco / 58;\n}`); } },
  expr: (v) => { const q = SEN_O[v.s]; return q.cm ? "distancia()" : q.dig ? `digitalRead(${nomPin(q.pin)})` : `analogRead(${nomPin(q.pin)})`; },
});
const bloqueO = (tipo, analizar, codigo, ejecutar) => Codigo.bloque({ tipo, analizar, codigo: (b, g, n) => g.linea(codigo(b, (v) => g.expr(v), g), n, b.id), ejecutar });
bloqueO("serv", (b, info) => { const q = SERV_O[b.s], n = "servo" + mayusO(b.s); varO(b.n, info); info.usados.add(n); info.inc.add("#include <Servo.h>"); info.glob.add(`Servo ${n};`); info.ini.add(`${n}.attach(${q.pin});`); info.ini.add(`${n}.write(${q.ini});`); }, (b, e) => `servo${mayusO(b.s)}.write(${e(b.n)});`, function* (b, x) { if (x.env.serv) x.env.serv(b.s, x.valor(b.n)); yield* x.env.paso(); });
bloqueO("vuelta", (b, info) => { varO(b.n, info); info.usados.add("pasoAPaso"); info.inc.add("#include <Stepper.h>"); info.glob.add("Stepper pasoAPaso(2048, 8, 10, 9, 12);"); info.ini.add("pasoAPaso.setSpeed(15);"); }, (b, e) => `pasoAPaso.step(${e(b.n)});`, function* (b, x) { if (x.env.pasos) yield* x.env.pasos(x.valor(b.n)); yield* x.env.paso(); });
bloqueO("pone", (b, info) => info.escritos.add(PONE_O[b.s].pin), (b) => `digitalWrite(${PONE_O[b.s].pin}, ${b.v ? "HIGH" : "LOW"});`, function* (b, x) { if (x.env.pone) x.env.pone(b.s, b.v); yield* x.env.paso(); });
bloqueO("luz", (b, info) => { PIN_LUZ.forEach((p) => info.escritos.add(p)); info.usados.add("luz"); info.func.add(`// Enciende cada color del LED RGB por separado\nvoid luz(int rojo, int verde, int azul) {\n  digitalWrite(${nomPin(PIN_LUZ[0])}, rojo);\n  digitalWrite(${nomPin(PIN_LUZ[1])}, verde);\n  digitalWrite(${nomPin(PIN_LUZ[2])}, azul);\n}`); }, (b) => `luz(${LUZ_O[b.h].slice(1).map((v) => (v ? "HIGH" : "LOW")).join(", ")});`, function* (b, x) { if (x.env.luz) x.env.luz(b.h); yield* x.env.paso(); });
bloqueO("lcd", (b, info) => { info.usados.add("escribirLcd"); info.inc.add("#include <LiquidCrystal.h>"); info.glob.add("LiquidCrystal lcd(A1, A2, A3, A4, A5, 13);"); info.ini.add("lcd.begin(16, 2);"); info.func.add("// Escribe un texto y un número en una fila de la LCD\nvoid escribirLcd(int fila, const char* texto, int valor) {\n  lcd.setCursor(0, fila);\n  lcd.print(\"                \");\n  lcd.setCursor(0, fila);\n  lcd.print(texto);\n  lcd.print(\" \");\n  lcd.print(valor);\n}"); }, (b, e) => `escribirLcd(${b.f}, "${b.t.normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/["\\]/g, "")}", ${e(b.v)});`, function* (b, x) { if (x.env.lcd) x.env.lcd(b.f, b.t, x.valor(b.v)); yield* x.env.tiempo(2); });
/* Condiciones: una, o dos unidas con «y» u «o» */
const condO = (c, e) => { const u = `${e(c.l)} ${c.op} ${e(c.r)}`; return c.y ? `${u} ${c.y === "y" ? "&&" : "||"} ${e(c.l2)} ${c.op2} ${e(c.r2)}` : u; };
const cumpleO = (c, x) => { const a = x.cumple(c); return !c.y ? a : c.y === "y" ? a && x.cumple({ l: c.l2, op: c.op2, r: c.r2 }) : a || x.cumple({ l: c.l2, op: c.op2, r: c.r2 }); };
const analizaCond = (b, info) => { const c = b.cond; if (c.y) { varO(c.l2, info); varO(c.r2, info); } };
Codigo.bloque({ tipo: "hasta", analizar: analizaCond, codigo(b, g, n) { g.linea(`while (!(${condO(b.cond, (v) => g.expr(v))})) {`, n, b.id); g.lista(b.body, n + 1); g.linea("}", n); }, *ejecutar(b, x) { while (!cumpleO(b.cond, x)) { yield* x.correr(b.body); yield* x.env.bloque(b); } } });
{ const I = Codigo.bloques.ifx, cod = I.codigo, eje = I.ejecutar; I.analizar = analizaCond; I.codigo = function (b, g, n) { if (!b.cond.y) return cod.call(this, b, g, n); g.linea(`if (${condO(b.cond, (v) => g.expr(v))}) {`, n, b.id); g.lista(b.then, n + 1); if (b.other.length) { g.linea("} else {", n); g.lista(b.other, n + 1); } g.linea("}", n); }; I.ejecutar = function* (b, x) { if (!b.cond.y) return yield* eje.call(this, b, x); yield* x.correr(cumpleO(b.cond, x) ? b.then : b.other); yield* x.env.paso(); }; }
/* Mis bloques: «def» guarda el contenido y «usa» lo corre. Un bloque que se llama a sí mismo se corta a los 30 niveles, como una placa sin memoria */
const nomFun = (n, info) => { const F = info.funs || (info.funs = new Map()); if (!F.has(n)) F.set(n, Codigo.identificador(n, info.usados)); return F.get(n); };
Codigo.bloque({ tipo: "usa", analizar: (b, info) => { nomFun(b.name, info); }, codigo: (b, g, n) => g.linea(nomFun(b.name, g.info) + "();", n, b.id), *ejecutar(b, x) { const L = x.env.fun && x.env.fun(b.name); x.hondo = (x.hondo || 0) + 1; if (L && x.hondo < 30) yield* x.correr(L); x.hondo--; yield* x.env.paso(); } });
Codigo.bloque({ tipo: "def", analizar: (b, info) => { nomFun(b.name, info); }, codigo(b, g) { g.linea("//def"); g.linea(`void ${nomFun(b.name, g.info)}() {`, 0); g.lista(b.body, 1); g.linea("}"); g.linea("//fin"); }, *ejecutar() {} });
const conDefs = (p) => ({ ...p, loop: [...p.loop, ...(p.funs || []).map((f) => ({ type: "def", id: 0, name: f.name, body: f.body }))] });
/* El código para el Arduino IDE: los bloques propios van antes de setup() */
function codigoO(prog) {
  const X = robotDe(prog);
  const p = JSON.parse(JSON.stringify(conDefs(prog))), pm = (L) => { for (const b of L) { if (b.type === "mover") b.pm = PM_O; for (const q of [b.then, b.other, b.body]) if (q) pm(q); } }; pm(p.setup); pm(p.loop);
  const L = Codigo.generar(p).texto.split("\n"), D = [], R = []; let en = false; for (const l of L) { const t = l.trim(); if (t === "//def") en = true; else if (t === "//fin") { en = false; D.push(""); } else (en ? D : R).push(l); }
  const C = ["// Conexiones", ...(X.lib ? ["//   Placa: Arduino Mega"] : []), ...(X.inv ? [] : ["//   motor izquierdo: 5 y 6 · motor derecho: 3 y 11"]), ...(X.motor || []).map((s) => `//   motor ${MOT_O[s].n}: fuerza ${MOT_O[s].pwm}, sentido ${MOT_O[s].dir}`), ...X.sen.map((s) => `//   ${SEN_O[s].n}: ${pinO(s)}`), ...(X.serv || []).map((s) => `//   servo ${SERV_O[s].n}: pin ${SERV_O[s].pin}`), ...(X.pone || []).map((s) => `//   ${PONE_O[s].n}: pin ${PONE_O[s].pin}`), ...(X.luz ? ["//   LED RGB: rojo 12, verde 13, azul A1"] : []), ...(X.pasos ? ["//   motor paso a paso: 8, 9, 10 y 12"] : []), ...(X.lcd ? ["//   LCD: RS A1, E A2, D4 A3, D5 A4, D6 A5, D7 13"] : []), "//   El pin A0 lee de 0 a 1023"].filter((l, i, T) => i < T.length - 1 || ["ldr", "hum"].some((s) => X.sen.includes(s))); R.splice(1, 0, ...C, "");
  const i = R.indexOf("void setup() {"); R.splice(i, 0, ...D); return R.join("\n").replace("Banco de Arduino", "Taller de Robots 3D").replace(/pinMode\((1[4-9]),/g, (_, q) => `pinMode(${nomPin(+q)},`);
}

/* ---------- El Arduino de estos robots ---------- */
class ArduinoO extends ArduinoC {
  entorno(c) {
    const yo = this, F = new Map((c.r.prog.funs || []).map((f) => [f.name, f.body])), base = super.entorno(c);
    return { ...base, *tiempo(ms) { yo.reloj += ms * 1000; yield; }, motores(p, i, d) { c.pi = lim(i, 255); c.pd = lim(d, 255); }, fun: (n) => F.get(n),
      sen(s) { const q = SEN_O[s]; if (s === "us" || q.cm) { const d = c.sen(s); yo.reloj += d >= 200 ? 12000 : d * 58; return d; } if (!q.dig) yo.reloj += q.us || 112; return c.sen(s); },
      serv: (s, n) => c.pideServo(s, n), motor: (s, n) => c.motor && c.motor(s, n), pone: (s, v) => c.pone(s, v), luz: (h) => { if (c.tiene.has("ojo")) c.luz = h; }, lcd: (f, t, v) => { if (c.tiene.has("pantalla")) c.lcd[f] = [t, v]; },
      /* step() no suelta el programa hasta terminar de girar: 15 vueltas por minuto */
      *pasos(n) { const id = yo.act, s = Math.sign(n); let q = Math.min(20480, Math.abs(Math.trunc(n))); while (q > 0) { const k = Math.min(q, 4); q -= k; c.baja(k * s); yo.vistos.set(id, yo.reloj); yo.reloj += (k / 512) * 1e6; if (yo.reloj >= yo.meta) yield; } },
    };
  }
}
const lim = (v, m) => Math.max(-m, Math.min(m, v));

/* ---------- La mesa: un circuito cerrado con seis marcas ---------- */
const CIR = { a: 66, b: 36, r: 22, ancho: 1 }, TIEMPO_O = 180, VIA_O = 13.4, VMAX_O = 48, FRENTE_O = 9.4, LADO_O = 19, PARA_O = 7.5; /* PARA_O: cuánto antes de la marca queda el centro del robot si frena al verla */
/* Distancia de un punto al centro de la línea */
const aLinea = (x, y) => { const u = Math.abs(x) - (CIR.a - CIR.r), v = Math.abs(y) - (CIR.b - CIR.r); return Math.abs((u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v)) - CIR.r); };
PRUEBAS_C.push(
  { id: "o_ronda", nombre: "La ronda", nivel: 2, bajo: true, robots: ["repartidor"], filas: [-36, 36], meta: "Da la vuelta al circuito. En cada una de las 6 marcas detente y toca el timbre medio segundo.", pista: "Empieza por un bloque propio que siga la línea: si la izquierda ve negro, la rueda izquierda va más lenta; si la derecha ve negro, al revés. En una marca los dos ven negro a la vez: «repetir hasta que izquierda ve negro y derecha ve negro». Para salir de la marca, avanza un momento sin mirar." },
  { id: "o_reparto", nombre: "Reparto a domicilio", nivel: 3, bajo: true, robots: ["repartidor"], filas: [-36, 36], meta: "Hay 6 marcas, pero solo 4 tienen casa. Donde haya casa: detente, toca el timbre medio segundo para que abran y suelta un paquete.", pista: "En cada marca mide la distancia al costado. El servo tarda en llegar: espera antes de regresarlo a 0 y antes de arrancar. Si la bandeja va inclinada en movimiento, el paquete se cae." },
  { id: "o_color", nombre: "Clasifica por color", nivel: 4, bajo: true, robots: ["brazo"], filas: [-36, 36], meta: "Hay un cubo afuera en cada una de las 3 primeras marcas. Llévalos a su caja, que está adentro en las 3 marcas siguientes: primero la roja, luego la verde y al final la azul.", pista: "Baja el hombro, enciende la luz roja y lee cuánta rebota: si es más de 600, el cubo es rojo. Prueba igual con las otras luces y guarda el color en una variable. Cuenta las marcas con otra variable para saber dónde estás." },
  { id: "o_huerto", nombre: "El huerto", nivel: 5, bajo: true, robots: ["jardinero"], filas: [-36, 36], meta: "Hay 6 plantas y algunas tienen sed. Entierra la sonda, mide y riega solo las que tengan menos de 500 de humedad, hasta que pasen de 500 y sin llegar a 720. Al final, la LCD debe decir cuántas regaste.", pista: "2048 pasos entierran la sonda y −2048 la sacan: nunca avances con la sonda abajo. No cuentes segundos de agua: enciende la bomba, repite hasta que la humedad sea mayor que 550 y apágala." },
  { id: "o_cajas", nombre: "Cajas cambiadas", nivel: 6, bajo: true, robots: ["brazo"], filas: [-36, 36], meta: "Otra vez hay 3 cubos y 3 cajas, pero ahora el sorteo también cambia las cajas de lugar. Tu robot tiene que averiguar dónde está cada una.", pista: "Usa la primera vuelta solo para mirar: con la pinza vacía, baja el brazo dentro de cada caja, léela con las luces y guarda en una variable en qué marca está cada color. Con un cubo en la pinza no puedes leer la caja, porque la luz rebota en el cubo." },
);
function sorteoO(id, num) {
  let s = (Math.imul(num + 29, 2654435761) ^ (id.length * 104729)) >>> 0; const al = (n) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * n); }, baraja = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = al(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }; for (let i = 0; i < 5; i++) al(2); if (id.startsWith("a_")) return sorteoA(id, al, baraja); if (pruebaC(id).lab) return sorteoLab(id, num); if (pruebaC(id).lib) return sorteoL(id, al, baraja); if (id.startsWith("i_")) return sorteoI(id, al, baraja);
  /* s: hacia dónde avanza el robot en ese lado; el centro del robot queda en cx al detenerse */
  const j = id === "o_color" || id === "o_cajas" ? 5 : 9, marcas = [-26, 4, 34].map((x) => ({ x: x + al(j) - (j >> 1), y: -CIR.b, s: 1 })).concat([26, -4, -34].map((x) => ({ x: x + al(j) - (j >> 1), y: CIR.b, s: -1 }))); for (const m of marcas) m.cx = m.x - m.s * PARA_O;
  const afuera = (m, o) => ({ x: m.cx, y: m.y - m.s * LADO_O, z: 0, col: 0, e: "piso", ...o }), adentro = (m, o) => ({ x: m.cx, y: m.y + m.s * LADO_O, a: (-m.s * Math.PI) / 2 + Math.PI, hay: [], ...o });
  if (id === "o_ronda") return { marcas, cosas: marcas.map((m) => afuera(m, { forma: "poste", t: 0 })), zonas: [] };
  if (id === "o_reparto") { const F = baraja([1, 1, 1, 1, 0, 0]); return { marcas, cosas: marcas.filter((_, i) => F[i]).map((m) => afuera(m, { forma: "casa", t: 0 })), zonas: [] }; }
  if (id === "o_color") { const C = baraja([1, 2, 3]); return { marcas, cosas: C.map((c, i) => afuera(marcas[i], { forma: "cubo", col: c })), zonas: [1, 2, 3].map((c) => adentro(marcas[2 + c], { col: c })) }; }
  if (id === "o_cajas") { const C = baraja([1, 2, 3]), Z = baraja([1, 2, 3]); return { marcas, cosas: C.map((c, i) => afuera(marcas[i], { forma: "cubo", col: c })), zonas: Z.map((c, i) => adentro(marcas[3 + i], { col: c })) }; }
  const n = 3 + al(3), S = baraja([0, 1, 2, 3, 4, 5].map((i) => i < n)); return { marcas, cosas: marcas.map((m, i) => { const h = S[i] ? 120 + al(27) * 10 : 560 + al(11) * 10; return afuera(m, { forma: "planta", hum: h, seca: S[i] }); }), zonas: [] };
}

/* Mano del brazo: alcance y altura según el hombro (0 arriba, 90 en el piso) */
const FI_O = (h) => ((75 - (h / 90) * 104) * Math.PI) / 180, BRAZO_O = { r: 3, z: 13, l: 18.4 };
const manoO = (h) => { const f = FI_O(h); return [BRAZO_O.r + Math.cos(f) * BRAZO_O.l, BRAZO_O.z + Math.sin(f) * BRAZO_O.l]; };

class Obrero {
  constructor(r, id, num) {
    const S = sorteoO(id, num); this.esMas = true; this.bajo = true; this.r = r; this.R = ROBOTS_C[r.rob]; this.pr = pruebaC(id); this.cosas = S.cosas; this.zonas = S.zonas; this.marcas = S.marcas; this.lomas = []; this.tiene = new Set(r.partes || this.R.partes); this.ida = -1; this.p = { mesa: mesaC(this.pr), abierta: true };
    Object.assign(this, { x: -CIR.a, y: 12, a: -Math.PI / 2, gi: 0, gd: 0, vi: 0, vd: 0, pi: 0, pd: 0, t: 0, n: 0, fin: "", motivo: "", lleva: [], puntos: 0, bien: 0, mal: 0, nota: "", quieto: 0, oy: 0, punta: 0, h: 0, pitch: 0, luz: "apagada", lcd: [null, null], prof: 0, cerrada: false, armada: true, on: { timbre: 0, bomba: 0 }, cerca: null });
    this.ang = {}; this.meta = {}; for (const s of this.R.serv || []) this.ang[s] = this.meta[s] = SERV_O[s].ini; if (r.rob === "repartidor") { this.paq = id === "o_reparto" ? 4 : 0; for (let i = 0; i < this.paq; i++) { const q = { forma: "paquete", e: "va", x: 0, y: 0, z: 0, col: 0, extra: true }; this.cosas.push(q); this.lleva.push(q); } }
    this.total = id === "o_ronda" ? 6 : id === "o_reparto" ? 4 : id === "o_color" || id === "o_cajas" ? 3 : this.cosas.filter((q) => q.seca).length + 1; this.ard = new ArduinoO(conDefs(r.prog), this);
  }
  get avance() { return this.bien / this.total; }
  get v() { return (this.vi + this.vd) / 2; }
  desde(q) { const c = Math.cos(this.a), s = Math.sin(this.a), dx = q.x - this.x, dy = q.y - this.y; return [dx * c + dy * s, dy * c - dx * s]; }
  punto(u, v = 0) { const c = Math.cos(this.a), s = Math.sin(this.a); return [this.x + c * u - s * v, this.y + s * u + c * v]; }
  mide() { return 200; } color() { return 0; } fuego() { return 0; } inclina() { return 0; }
  negro(x, y) { return aLinea(x, y) < CIR.ancho || this.marcas.some((m) => Math.abs(x - m.x) < 1 && Math.abs(y - m.y) < 5.5) ? 1 : 0; }
  /* La cosa que tiene justo a la derecha (lado −1) */
  alLado(tope = 4.5) { return this.cosas.find((q) => { if (q.extra) return false; const [u, v] = this.desde(q); return Math.abs(u) < tope && Math.abs(v + LADO_O) < 5; }); }
  mano() { const [r, z] = manoO(this.ang.hombro), g = ((this.ang.giro - 90) * Math.PI) / 180; return { u: Math.cos(g) * r, v: Math.sin(g) * r, z }; }
  ruido(n) { return ((this.n >> 4) * 7 + n) % 11; }
  sen(s) {
    const q = SEN_O[s]; if (!this.tiene.has(q.parte)) return s === "us" ? 200 : 0; if (q.dig) return this.negro(...this.punto(FRENTE_O, q.y));
    if (s === "us") { const c = this.cosas.find((k) => { if (k.extra) return false; const [u, v] = this.desde(k); return v < 0 && v > -40 && Math.abs(u) < (k.forma === "casa" ? 5 : 1.5); }); return c ? Math.max(2, Math.floor(-this.desde(c)[1] - 3.5 - 6)) : 200; }
    if (s === "ldr") { const m = this.mano(), c = this.lleva[0] || (m.z < 8 && this.cosas.find((k) => { if (k.e !== "piso") return false; const [u, v] = this.desde(k); return Math.hypot(u - m.u, v - m.v) < 5; })) || (m.z < 8 && this.zonas.find((k) => { const [x, y] = this.punto(m.u, m.v); return Math.abs(k.x - x) < 11 && Math.abs(k.y - y) < 8; })); const L = LUZ_O[this.luz]; if (this.luz === "apagada") return 60 + this.ruido(0); if (!c) return 130 + this.ruido(3); return (this.luz === "blanco" ? 610 : L[c.col] ? 810 : 280) + this.ruido(c.col); }
    const p = this.prof >= 4.5 && this.alLado(); return p ? Math.round(p.hum) : this.ruido(0);
  }
  falta(p) { if (!this.tiene.has(p)) { this.nota = `Falta la parte «${PARTES_C[p].n}»: ese bloque no hizo nada.`; return true; } return false; }
  pideServo(s, n) { if (!(s in this.ang)) { this.nota = "Este robot no tiene ese servo."; return; } if (!this.falta(SERV_O[s].parte)) this.meta[s] = Math.max(0, Math.min(180, n)); }
  pone(s, v) { if (!(this.R.pone || []).includes(s)) { this.nota = "Este robot no tiene esa parte."; return; } if (!this.falta(PONE_O[s].parte)) { if (!v && this.on[s]) this.aviso = false; this.on[s] = v ? 1 : 0; } }
  baja(k) { if (this.falta("sonda")) return; const p = this.prof + (k / 2048) * 6; if (p > 6.05) this.nota = "La sonda llegó al fondo: el motor gira, pero ya no baja."; this.prof = Math.max(0, Math.min(6, p)); }
  acaba(fin, motivo = "") { if (!this.fin) { this.fin = fin; this.motivo = motivo; this.vi = this.vd = 0; } }
  gana(t) { this.bien++; this.puntos += BIEN_C; this.nota = t; } error(t) { this.mal++; this.puntos += MAL_C; this.nota = t; }
  paso() {
    if (this.fin) return; this.n++; this.t = this.n * PASO; const h = PASO; if (!this.tiene.has("arduino") || !this.tiene.has("bateria")) { if (this.t > 1.5) this.acaba("quieto", this.tiene.has("bateria") ? "Sin Arduino nadie lee tu programa." : "Sin batería no se enciende."); return; }
    this.ard.hasta(this.t * 1e6); let mueve = false;
    /* Ruedas: con menos de 45 el motor zumba y no arranca; lo demás llega a su velocidad en un momento */
    const M = this.tiene.has("motores"), w = (p) => (M && Math.abs(p) >= 45 ? (p / 255) * VMAX_O : 0), k = h / 0.11; this.vi += (w(this.pi) - this.vi) * k; this.vd += (w(this.pd) - this.vd) * k; if (Math.abs(this.v) > this.punta) this.punta = Math.abs(this.v);
    if (!M && (this.pi || this.pd) && !this.nota) this.nota = "Falta la parte «Motores y ruedas»: el programa corre, pero no avanza."; this.a += ((this.vd - this.vi) / VIA_O) * h; this.x += Math.cos(this.a) * this.v * h; this.y += Math.sin(this.a) * this.v * h; this.gi += (this.vi / 3.3) * h; this.gd += (this.vd / 3.3) * h;
    /* Servos: 300 grados por segundo */
    for (const s in this.ang) { const d = this.meta[s] - this.ang[s]; if (d) { mueve = true; this.ang[s] += Math.abs(d) <= 300 * h ? d : Math.sign(d) * 300 * h; } }
    this[{ repartidor: "reparte", brazo: "agarra", jardinero: "riega" }[this.r.rob]](h);
    if (this.fin) return; if (aLinea(...this.punto(FRENTE_O)) > 16) return this.acaba("fuera", this.tiene.has("linea") ? "Perdió la línea y se fue." : "Sin sensores de línea no la ve, y se fue."); if (this.bien === this.total) return this.acaba(this.mal ? "termino" : "llego");
    if (mueve || Math.abs(this.vi) + Math.abs(this.vd) > 0.5 || this.on.timbre || this.on.bomba || this.prof !== this.profA) this.quieto = 0; else this.quieto += h; this.profA = this.prof; if (this.quieto > 6 || (this.ard.fin && this.quieto > 1)) this.acaba(this.punta < 0.5 ? "quieto" : "termino"); else if (this.t >= TIEMPO_O) this.acaba("tiempo");
  }
  /* Repartidor: timbre y paquetes */
  reparte(h) {
    const q = this.alLado(), va = Math.abs(this.v) > 3, b = this.ang.bandeja; if (this.on.timbre) { if (q && !va) { q.t += h; if (this.pr.id === "o_ronda" && q.t >= 0.5 && !q.ok) { q.ok = true; q.e = "bien"; this.gana("Timbre tocado."); } } else if (va && !this.aviso) { this.aviso = true; this.error("Tocó el timbre sin detenerse."); } }
    if (b < 15) this.armada = true; if (this.armada && (b > 70 || (b > 30 && Math.abs(this.v) > 6))) { this.armada = false; if (this.paq) this.suelta(q, va); }
    if (this.paq === 0 && this.pr.id === "o_reparto" && this.lleva.length === 0 && this.bien < 4 && b < 1) this.acaba("termino");
  }
  suelta(q, va) {
    const p = this.lleva.pop(); this.paq--; const [x, y] = this.punto(0, -13.2); Object.assign(p, { x, y, z: 0, a: this.a, e: "piso" });
    if (va) { p.e = "tumbada"; return this.error("La bandeja se inclinó en movimiento y se cayó un paquete."); } if (!q) return this.error("Soltó un paquete donde no hay casa."); if (q.ok) return this.error("Esa casa ya tenía su paquete."); if (q.t < 0.5) return this.error("Nadie abrió: el timbre tiene que sonar medio segundo antes."); q.ok = true; p.e = "bien"; this.gana("¡Paquete entregado!");
  }
  /* Brazo: la pinza agarra al pasar de 60 grados y suelta al bajar de 30 */
  agarra() {
    const g = this.ang.garra, m = this.mano(), baja = m.z < 6.5;
    if (!this.cerrada && g > 60) {
      this.cerrada = true; const q = baja && this.cosas.find((k) => { if (k.e !== "piso") return false; const [u, v] = this.desde(k); return Math.hypot(u - m.u, v - m.v) < 4.2; }); if (q) { q.e = "va"; this.lleva = [q]; this.nota = `Agarró el cubo ${COLOR_C[q.col][0]}.`; } else this.nota = baja ? "La pinza se cerró en el aire: el cubo no estaba ahí." : "La pinza se cerró arriba: primero baja el hombro.";
    } else if (this.cerrada && g < 30) { this.cerrada = false; if (this.lleva.length) this.deja(this.lleva.pop(), m, baja); }
    if (baja && Math.abs(this.v) > 6) { const q = this.cosas.find((k) => { if (k.e !== "piso") return false; const [u, v] = this.desde(k); return Math.hypot(u - m.u, v - m.v) < 5; }); if (q) { q.e = "tumbada"; this.error("Arrastró un cubo con el brazo abajo y lo tumbó."); } }
  }
  deja(q, m, baja) {
    const [x, y] = this.punto(m.u, m.v), z = this.zonas.find((k) => Math.abs(k.x - x) < 11 && Math.abs(k.y - y) < 8); Object.assign(q, { x, y, z: 0, a: this.a });
    if (!z) { if (baja) { q.e = "piso"; this.nota = "Dejó el cubo en el piso, fuera de las cajas."; } else { q.e = "tumbada"; this.error("Soltó el cubo en el aire y se cayó."); } return; }
    q.x = z.x + (z.hay.length % 3) * 7 - 7; q.y = z.y; q.z = 0.6; q.a = 0; z.hay.push(q); if (z.col === q.col) { q.e = "bien"; this.gana(`Cubo ${COLOR_C[q.col][0]} en su caja.`); } else { q.e = "mal"; this.error(`Un cubo ${COLOR_C[q.col][0]} no va en la caja de color ${COLOR_C[z.col][0]}.`); }
  }
  /* Jardinero: sonda, bomba y LCD */
  riega(h) {
    const v = Math.abs(this.v), q = this.alLado(); if (this.prof > 1 && v > 4) return this.acaba("error", "Avanzó con la sonda enterrada y la dobló.");
    if (this.on.bomba) { if (q && v < 3) { q.hum += 90 * h; q.riega = true; if (q.hum > 720 && !q.ahogada) { q.ahogada = true; q.e = "mal"; this.error("Le puso demasiada agua a una planta."); } } else if (!this.aviso) { this.aviso = true; this.error("La bomba estaba encendida y mojó el piso."); } }
    else for (const k of this.cosas) if (k.riega) { k.riega = false; if (k.seca && !k.ok && !k.ahogada && k.hum >= 500) { k.ok = true; k.e = "bien"; this.gana("Planta regada en su punto."); } }
    const S = this.cosas.filter((k) => k.seca); if (S.every((k) => k.ok) && this.lcd.some((l) => l && l[1] === S.length)) this.gana(`La LCD dice bien cuántas regó: ${S.length}.`);
  }
}
/* El robot que toca según la prueba */
const nuevoC = (r, id, num) => new (pruebaC(id).lib ? Libre : pruebaC(id).inv ? Inventado : pruebaC(id).atl ? Atleta : pruebaC(id).bajo ? Obrero : Cargador)(r, id, num);

/* ---------- Rivales ---------- */
const bS = (s) => ({ k: "sen", s }), bVeN = (s) => ({ l: bS(s), op: "==", r: { k: "alta" } }), bDosN = { ...bVeN("izq"), y: "y", l2: bS("der"), op2: "==", r2: { k: "alta" } }, bHasta = (cond, body) => ({ type: "hasta", cond, body }), bUsa = (name) => ({ type: "usa", name }), bSv = (s, n) => ({ type: "serv", s, n: typeof n === "object" ? n : bNum(n) }), bPo = (s, v) => ({ type: "pone", s, v }), bPonO = (name, n) => ({ type: "set", name, v: typeof n === "object" ? n : bNum(n) }), bSu = (name, n = 1) => ({ type: "add", name, n }), bVarO = (name) => ({ k: "var", name }), bLz = (h) => ({ type: "luz", h }), bVu = (n) => ({ type: "vuelta", n: bNum(n) }), bLcd = (f, t, v) => ({ type: "lcd", f, t, v });
/* Seguir la línea hasta la próxima marca y salir de ella */
const funMarca = (r, c) => ({ name: "ir a la marca", body: [bHasta(bDosN, [bSi(bVeN("izq"), bMover(c, r), [bSi(bVeN("der"), bMover(r, c), bMover(r, r))])]), ...bMover(0, 0), ...bEspera(0.4)] }), funSale = { name: "salir", body: [...bMover(110, 110), ...bEspera(0.25)] };
Object.assign(RIVALES_C[0].p, {
  o_ronda: ["repartidor", [], [bUsa("ir a la marca"), bPo("timbre", 1), ...bEspera(0.6), bPo("timbre", 0), bUsa("salir")], [funMarca(105, 0), funSale]],
  o_reparto: ["repartidor", [], [bUsa("ir a la marca"), bPo("timbre", 1), ...bEspera(0.8), bPo("timbre", 0), bSv("bandeja", 90), ...bEspera(0.5), bSv("bandeja", 0), ...bEspera(0.5), bUsa("salir")], [funMarca(105, 0), funSale]],
  o_color: ["brazo", [bSv("giro", 0), bUsa("ir a la marca"), bSv("hombro", 90), ...bEspera(0.6), bSv("garra", 90), ...bEspera(0.5), bSv("hombro", 0), ...bEspera(0.5), bSv("giro", 180), bUsa("salir"), bR(3, [bUsa("ir a la marca"), bUsa("salir")]), ...bMover(0, 0), bSv("hombro", 90), ...bEspera(0.6), bSv("garra", 0)], [], [funMarca(105, 0), funSale]],
  o_cajas: ["brazo", [bSv("giro", 0), bUsa("ir a la marca"), bSv("hombro", 90), ...bEspera(0.6), bSv("garra", 90), ...bEspera(0.5), bSv("hombro", 0), ...bEspera(0.5), bSv("giro", 180), bUsa("salir"), bR(3, [bUsa("ir a la marca"), bUsa("salir")]), ...bMover(0, 0), bSv("hombro", 90), ...bEspera(0.6), bSv("garra", 0)], [], [funMarca(105, 0), funSale]],
  o_huerto: ["jardinero", [bR(6, [bUsa("ir a la marca"), bVu(2048), bSi({ l: bS("hum"), op: "<", r: bNum(500) }, [bPo("bomba", 1), ...bEspera(3), bPo("bomba", 0)]), bVu(-2048), bUsa("salir")]), ...bMover(0, 0)], [], [funMarca(105, 0), funSale]],
});
const bLeeO = (h, L) => [bLz(h), ...bEspera(0.1), bSi({ l: bS("ldr"), op: ">", r: bNum(600) }, L)], bLee = (h, n) => bLeeO(h, [bPonO("color", n)]), COL3_O = ["rojo", "verde", "azul"];
const funDeja = { name: "dejar", body: [bSv("hombro", 90), ...bEspera(0.4), bSv("garra", 0), ...bEspera(0.35), bSv("hombro", 0), ...bEspera(0.35), bSv("giro", 0), bPonO("caja", 0)] };
Object.assign(RIVALES_C[1].p, {
  o_ronda: ["repartidor", [], [bUsa("ir a la marca"), bPo("timbre", 1), ...bEspera(0.55), bPo("timbre", 0), bUsa("salir")], [funMarca(150, 20), funSale]],
  o_reparto: ["repartidor", [], [bUsa("ir a la marca"), bSi({ l: bS("us"), op: "<", r: bNum(30) }, [bPo("timbre", 1), ...bEspera(0.55), bPo("timbre", 0), bSv("bandeja", 90), ...bEspera(0.35), bSv("bandeja", 0), ...bEspera(0.3)]), bUsa("salir")], [funMarca(150, 20), funSale]],
  /* marca: 1 a 3 cubos, 4 a 6 cajas · busca: en qué marca queda el cubo que toca en esta vuelta */
  o_color: ["brazo", [bPonO("busca", 1), bPonO("color", 0)], [
    bPonO("marca", 0), bSv("giro", 0), bR(6, [bUsa("ir a la marca"), bSu("marca"), bSi({ l: bVarO("marca"), op: "==", r: bVarO("busca") }, [bUsa("agarrar")]), bSi({ l: bVarO("marca"), op: "==", r: bVarO("caja") }, [bUsa("dejar")]), bUsa("salir")]), bSu("busca")],
    [funMarca(150, 20), funSale,
      { name: "agarrar", body: [bSv("hombro", 90), ...bEspera(0.4), ...bLee("rojo", 4), ...bLee("verde", 5), ...bLee("azul", 6), bLz("apagada"), bPonO("caja", bVarO("color")), bSv("garra", 90), ...bEspera(0.35), bSv("hombro", 0), ...bEspera(0.35), bSv("giro", 180)] },
      funDeja]],
  /* la primera vuelta solo mira las cajas */
  o_cajas: ["brazo", [bSv("giro", 180), bPonO("marca", 0), bR(6, [bUsa("ir a la marca"), bSu("marca"), bSi({ l: bVarO("marca"), op: ">", r: bNum(3) }, [bUsa("mirar caja")]), bUsa("salir")]), bPonO("busca", 1)], [
    bPonO("marca", 0), bSv("giro", 0), bR(6, [bUsa("ir a la marca"), bSu("marca"), bSi({ l: bVarO("marca"), op: "==", r: bVarO("busca") }, [bUsa("agarrar")]), bSi({ l: bVarO("marca"), op: "==", r: bVarO("caja") }, [bUsa("dejar")]), bUsa("salir")]), bSu("busca")],
    [funMarca(150, 20), funSale, { name: "mirar caja", body: [bSv("hombro", 90), ...bEspera(0.4), ...COL3_O.flatMap((h) => bLeeO(h, [bPonO("caja " + h, bVarO("marca"))])), bSv("hombro", 0), ...bEspera(0.35)] },
      { name: "agarrar", body: [bSv("hombro", 90), ...bEspera(0.4), ...COL3_O.flatMap((h) => bLeeO(h, [bPonO("caja", bVarO("caja " + h))])), bLz("apagada"), bSv("garra", 90), ...bEspera(0.35), bSv("hombro", 0), ...bEspera(0.35), bSv("giro", 180)] }, funDeja]],
  o_huerto: ["jardinero", [bPonO("regadas", 0)], [bUsa("ir a la marca"), bVu(2048), bPonO("humedad", bS("hum")), bLcd(0, "Humedad", bVarO("humedad")), bSi({ l: bVarO("humedad"), op: "<", r: bNum(500) }, [bPo("bomba", 1), bHasta({ l: bS("hum"), op: ">", r: bNum(550) }, [...bEspera(0.05)]), bPo("bomba", 0), bSu("regadas"), bLcd(1, "Regadas", bVarO("regadas"))]), bVu(-2048), bUsa("salir")], [funMarca(150, 20), funSale]],
});
