"use strict";
/* Conexiones del robot. Cada cable une dos puntos «pieza:pin». De los cables sale qué está encendido, qué pin mueve cada rueda y qué pin lee
   cada sensor: la simulación usa eso, así que un robot mal conectado falla igual que uno de verdad. No depende de la pantalla.
   Sensores: s2 = izquierdo (o el único), s3 = derecho, s4 = centro. */
const PIEZAS_C = {
  bat: { nombre: "Batería", pines: ["+", "−"], cabe: 2 },
  uno: { nombre: "Arduino", pines: [...PINES.map(String), "5V", "GND1", "GND2", "VIN"] },
  drv: { nombre: "Controlador", pines: ["+12V", "GND", "IN1", "IN2", "IN3", "IN4", "OUT1", "OUT2", "OUT3", "OUT4", "X1", "X2", "X3", "X4"] },
  mi: { nombre: "Motor izquierdo", pines: ["+", "−"] }, md: { nombre: "Motor derecho", pines: ["+", "−"] },
  s2: { nombre: "Sensor izquierdo", pines: ["+", "−", "OUT"] }, s3: { nombre: "Sensor derecho", pines: ["+", "−", "OUT"] }, s4: { nombre: "Sensor del centro", pines: ["+", "−", "OUT"] },
  us: { nombre: "Sensor de distancia", pines: ["+", "Trig", "Echo", "−"] },
  "r+": { nombre: "Riel +", riel: 10 }, "r-": { nombre: "Riel −", riel: 10 },
};
OJOS_R.forEach((n, k) => { PIEZAS_C["a" + k] = { nombre: "Sensor de arriba, " + n, pines: ["+", "−", "OUT"] }; });
for (let c = 1; c <= 10; c++) PIEZAS_C["c" + c] = { nombre: "Columna " + c, riel: 3 };
const DOBLES = new Set(["bat:+", "bat:−", "drv:+12V", "drv:GND"]); /* bornes con tornillo: entran dos cables */
/* Controlador del robot y cómo se llama un pin en su placa */
const ctlDe = (k) => PIEZAS.controlador[k] || PIEZAS.controlador.l298;
const etDrv = (b, k) => { const c = ctlDe(k); return b[0] === "X" ? (c.extra[+b[1] - 1] || ["—"])[0] : c.et[b] || b; };
const existePunto = (id) => { if (typeof id !== "string") return false; const i = id.indexOf(":"), a = id.slice(0, i), b = id.slice(i + 1); if (!Object.prototype.hasOwnProperty.call(PIEZAS_C, a)) return false; const q = PIEZAS_C[a]; return q.riel ? /^([1-9]|10)$/.test(b) && +b <= q.riel : q.pines.includes(b); };
const nombreSensor = (id, n) => (n === 1 ? "Sensor" : PIEZAS_C[id].nombre);
function nombrePunto(id, n = 2, ctl = "l298") {
  const i = id.indexOf(":"), a = id.slice(0, i), b = id.slice(i + 1), q = PIEZAS_C[a]; if (q.riel) return a[0] === "r" ? q.nombre.toLowerCase() + " del protoboard" : q.nombre.toLowerCase() + " del protoboard";
  if (a === "uno") return /^\d/.test(b) && b !== "5V" ? `pin ${b} del Arduino` : `${b.replace(/GND\d/, "GND")} del Arduino`;
  if (a === "drv") return `${etDrv(b, ctl)} del controlador`; if (a === "bat") return `${b} de la batería`;
  if (a === "us") return `${b} del sensor de distancia`;
  return `${b} del ${(a[0] === "s" ? nombreSensor(a, n) : q.nombre).toLowerCase()}`;
}
const redDe = (id) => { const i = id.indexOf(":"), a = id.slice(0, i); return PIEZAS_C[a].riel ? a : id.startsWith("uno:GND") ? "uno:GND" : id; };
const haySensor = (id, n) => id === "s2" || (id === "s3" && n > 1) || (id === "s4" && n > 2);
const COL_CABLE = ["#D7262B", "#20242B", "#2E6FCE", "#23A455", "#E08A00", "#8A4FD6", "#E2559A", "#0E8C9B"];

/* Deja solo cables válidos: puntos que existen, piezas que el robot tiene y sin meter dos cables en un agujero de uno */
function limpiarCables(L, sensores, ctl = "l298", dist = 0) {
  const uso = new Map(), R = [], nx = ctlDe(ctl).extra.length; if (!Array.isArray(L)) return R;
  for (const w of L) {
    if (!Array.isArray(w) || R.length >= 60 || !existePunto(w[0]) || !existePunto(w[1]) || redDe(w[0]) === redDe(w[1])) continue;
    if ([w[0], w[1]].some((p) => (/^a\d:/.test(p) || (/^s\d:/.test(p) && !haySensor(p.slice(0, 2), sensores)))) || [w[0], w[1]].some((p) => (p.startsWith("drv:X") && +p[5] > nx) || (!dist && p.startsWith("us:"))) || [w[0], w[1]].some((p) => (uso.get(p) || 0) >= (DOBLES.has(p) ? 2 : 1))) continue;
    for (const p of [w[0], w[1]]) uso.set(p, (uso.get(p) || 0) + 1); R.push([w[0], w[1], COL_CABLE.includes(w[2]) ? w[2] : COL_CABLE[2]]);
  }
  return R;
}
/* Conexión de los robots de ejemplo, y la que siguen las misiones guiadas */
function cablesBase(sensores, ctl = "l298", dist = 0) {
  const [R, N, A, V, M, L] = COL_CABLE, W = [["bat:+", "drv:+12V", R], ["bat:−", "drv:GND", N], ["drv:+12V", "uno:VIN", R], ["drv:GND", "uno:GND1", N],
    ["mi:+", "drv:OUT1", R], ["mi:−", "drv:OUT2", N], ["md:+", "drv:OUT3", R], ["md:−", "drv:OUT4", N], ["uno:5", "drv:IN1", M], ["uno:6", "drv:IN2", L], ["uno:9", "drv:IN3", A], ["uno:10", "drv:IN4", V], ["uno:5V", "r+:1", R], ["uno:GND2", "r-:1", N]];
  ["s2", "s3", "s4"].filter((s) => haySensor(s, sensores)).forEach((s, i) => W.push([s + ":+", "r+:" + (i + 3), R], [s + ":−", "r-:" + (i + 3), N], [s + ":OUT", "uno:" + (i + 2), [V, A, M][i]]));
  if (dist) W.push(["us:+", "r+:6", R], ["us:−", "r-:6", N], ["us:Trig", "uno:7", COL_CABLE[6]], ["us:Echo", "uno:8", COL_CABLE[7]]);
  ctlDe(ctl).extra.forEach((_, i) => W.push(["drv:X" + (i + 1), "r+:" + (i + 7), R]));
  return W;
}

/* Calcula el circuito una vez; «motor» se llama en cada paso de la simulación */
function circuitoDe(cables, sensores, ctl = "l298", dist = 0, ojos = 0) {
  const par = new Map(), raiz = (a) => { while (par.has(a) && par.get(a) !== a) a = par.get(a); return a; }, red = (id) => raiz(redDe(id));
  for (const [a, b] of cables) { const x = red(a), y = red(b); if (x !== y) par.set(x, y); }
  const S = ["s2", "s3", "s4"].filter((s) => haySensor(s, sensores)).concat(ojosDe({ ojos }).map((o) => o.id)), mal = [], une = (a, b) => red(a) === red(b), di = (id) => nombrePunto(id, sensores, ctl), et = (b) => etDrv(b, ctl), X = ctlDe(ctl).extra.map(([n, para, que], i) => ({ id: "drv:X" + (i + 1), n, para, que }));
  const pon = (t, ...p) => { if (!mal.some((m) => m.t === t)) mal.push({ t, p }); };
  /* 1. Lo que quema algo: con uno de estos no se enciende nada */
  if (une("bat:+", "bat:−")) pon("Cortocircuito: el + y el − de la batería están unidos. En la vida real se calienta y se puede dañar.", "bat:+", "bat:−");
  else {
    if (une("bat:+", "uno:GND1") || (une("bat:−", "uno:VIN"))) pon("El Arduino está al revés: el + de la batería va a VIN y el − a GND.", "uno:VIN", "uno:GND1");
    if (une("bat:+", "drv:GND") || une("bat:−", "drv:+12V")) pon(`El controlador está al revés: el + de la batería va a ${et("+12V")} y el − a GND.`, "drv:+12V", "drv:GND");
    for (const x of X) if (une("bat:+", x.id)) pon(`${x.n} del controlador recibe el voltaje de la batería y se puede quemar. Va a 5V.`, x.id);
    if (une("bat:+", "uno:5V")) pon("La batería llega al pin 5V del Arduino y lo puede quemar. Va a VIN.", "uno:5V");
  }
  if (une("uno:5V", "uno:GND1") || une("uno:5V", "bat:−")) pon("Cortocircuito: 5V y GND del Arduino están unidos.", "uno:5V", "uno:GND1");
  const FUERZA = [["bat:+", "el + de la batería"], ["bat:−", "GND"], ["uno:5V", "5V"], ["uno:GND1", "GND"]], OUT = [1, 2, 3, 4].map((k) => "drv:OUT" + k), pin = (p) => "uno:" + p;
  for (const o of OUT) for (const [f, n] of FUERZA) if (une(o, f)) pon(`${di(o)} está unido a ${n}: eso es un cortocircuito. Solo va a un motor.`, o, f);
  OUT.forEach((o, i) => { for (const q of OUT.slice(i + 1)) if (une(o, q)) pon(`${di(o)} y ${di(q)} están unidos entre sí: es un cortocircuito.`, o, q); });
  for (const p of PINES) {
    for (const [f, n] of FUERZA) if (une(pin(p), f)) pon(`El pin ${p} del Arduino está unido directo a ${n}. Se puede dañar: quita ese cable.`, pin(p), f);
    for (const m of ["mi:+", "mi:−", "md:+", "md:−"]) if (une(pin(p), m)) pon(`El pin ${p} está unido directo a un motor. Un pin da 40 mA y el motor pide mucho más: usa el controlador.`, pin(p), m);
    for (const o of OUT) if (une(pin(p), o)) pon(`El pin ${p} está unido a ${di(o)}: ahí sale la fuerza del motor. Los pines van a ${et("IN1")}, ${et("IN2")}, ${et("IN3")} y ${et("IN4")}.`, pin(p), o);
  }
  for (const s of S) {
    for (const [f, n] of FUERZA) if (une(s + ":OUT", f)) pon(`OUT del ${nombreSensor(s, sensores).toLowerCase()} está unido a ${n}. OUT va a un pin del Arduino.`, s + ":OUT", f);
    for (const q of S) if (q > s && une(s + ":OUT", q + ":OUT")) pon("Dos sensores comparten el mismo pin. Cada OUT va a un pin distinto.", s + ":OUT", q + ":OUT");
    if (une(s + ":+", "bat:+")) pon(`El ${nombreSensor(s, sensores).toLowerCase()} recibe el voltaje de la batería. Es de 5 V: va al 5V del Arduino.`, s + ":+");
    if (une(s + ":+", "uno:GND1") || une(s + ":−", "uno:5V")) pon(`El ${nombreSensor(s, sensores).toLowerCase()} está al revés: + va a 5V y − va a GND.`, s + ":+", s + ":−");
  }
  if (dist) {
    for (const p of ["Trig", "Echo"]) for (const [f, n] of FUERZA) if (une("us:" + p, f)) pon(`${p} del sensor de distancia está unido a ${n}. ${p} va a un pin del Arduino.`, "us:" + p, f);
    if (une("us:+", "bat:+")) pon("El sensor de distancia recibe el voltaje de la batería. Es de 5 V: va al 5V del Arduino.", "us:+");
    if (une("us:+", "uno:GND1") || une("us:−", "uno:5V")) pon("El sensor de distancia está al revés: + va a 5V y − va a GND.", "us:+", "us:−");
    if (une("us:Trig", "us:Echo")) pon("Trig y Echo están unidos. Cada uno va a su propio pin.", "us:Trig", "us:Echo");
  }
  /* 2. Qué está encendido */
  const sano = !mal.length, ard = sano && une("bat:+", "uno:VIN") && une("bat:−", "uno:GND1"), drv = sano && une("bat:+", "drv:+12V") && une("bat:−", "drv:GND"), sen = {}, pinSensor = {};
  /* El 5V sale del Arduino: sin él, los pines extra no encienden nada */
  const faltaX = X.filter((x) => !(ard && une(x.id, "uno:5V"))), mitad = (m) => drv && !faltaX.some((x) => x.para === "ab" || x.para === m), on = [mitad("a"), mitad("b")];
  for (const s of S) { sen[s] = ard && une(s + ":+", "uno:5V") && une(s + ":−", "uno:GND1"); for (const p of PINES_T) if (une(s + ":OUT", pin(p))) pinSensor[p] = s; }
  const us = !!dist && ard && une("us:+", "uno:5V") && une("us:−", "uno:GND1"), usPin = (n) => PINES_T.find((p) => dist && une("us:" + n, pin(p)));
  /* 3. De dónde recibe cada entrada del controlador y a qué salida va cada pata de los motores */
  const ent = [1, 2, 3, 4].map((k) => { const id = "drv:IN" + k, p = PINES.filter((x) => une(pin(x), id)); return p.length ? { p } : { v: une(id, "uno:5V") ? 1 : 0 }; });
  const pata = (id) => { const k = OUT.findIndex((o) => une(o, id)); return k < 0 ? null : k; }, mot = { i: [pata("mi:+"), pata("mi:−")], d: [pata("md:+"), pata("md:−")] };
  const nivel = (k, pwm) => { const e = ent[k]; if (!e.p) return e.v; let v = 0; for (const p of e.p) { const x = pwm[p] || 0; v = Math.max(v, PINES_PWM.includes(p) ? x / 255 : x >= 128 ? 1 : 0); } return v; };
  return { mal, ard, drv, on, faltaX, et, us, trig: usPin("Trig"), echo: usPin("Echo"), mide: (p) => us && une("us:Trig", pin(p[0])) && une("us:Echo", pin(p[1])), sen, pinSensor, ent, mot, une, pinDe: (s) => PINES_T.find((p) => pinSensor[p] === s), motor(l, pwm) { const [a, b] = mot[l]; return a == null || b == null || !on[a >> 1] || !on[b >> 1] ? 0 : nivel(a, pwm) - nivel(b, pwm); } };
}

/* Revisión que ve el estudiante. e: "ok", "falta" (no puede competir), "mal" (daña algo) u "ojo" (funciona, pero conviene mirarlo) */
function revisar(r) {
  if (r.ench) return revisarEnch(r);
  const prog = r.prog || limpiarProg({}), c = circuitoDe(r.cables || [], r.sensores, r.controlador, r.dist), L = [], pon = (e, t, p = []) => L.push({ e, t, p }), [a, b, d, f] = prog.pm, S = ["s2", "s3", "s4"].filter((s) => haySensor(s, r.sensores));
  for (const m of c.mal) pon("mal", m.t, m.p);
  if (!c.mal.length) {
    pon(c.ard ? "ok" : "falta", c.ard ? "El Arduino está encendido." : "El Arduino no tiene energía: VIN va al + de la batería y GND al −.", c.ard ? [] : ["uno:VIN", "uno:GND1"]);
    pon(c.drv ? "ok" : "falta", c.drv ? "El controlador tiene energía." : `El controlador no tiene energía: ${c.et("+12V")} va al + de la batería y GND al −.`, c.drv ? [] : ["drv:+12V", "drv:GND"]);
    for (const x of c.faltaX) pon("falta", `Falta unir ${x.n} del controlador con 5V: ${x.que}.`, [x.id, "r+:7"]);
    for (const [l, n, id, ad, at] of [["i", "izquierdo", "mi", a, b], ["d", "derecho", "md", d, f]]) {
      const k = c.mot[l], otro = l === "i" ? "d" : "i"; if (k[0] == null || k[1] == null) { pon("falta", `Al motor ${n} le falta un cable: sus dos patas van a dos salidas (${c.et("OUT1")} a ${c.et("OUT4")}).`, [id + ":+", id + ":−"]); continue; }
      const gira = (x, p) => { const [u, v] = c.mot[x], q = (z) => (c.ent[z].p ? +c.ent[z].p.includes(p) : c.ent[z].v); return u == null || v == null ? 0 : q(u) - q(v); }, u = gira(l, ad), w = gira(l, at);
      if (u === 1 && w === -1) pon("ok", `El motor ${n} obedece a los pines ${ad} y ${at}.`);
      else if (u === -1 && w === 1) pon("falta", `El motor ${n} gira al revés: intercambia sus dos cables.`, [id + ":+", id + ":−"]);
      else if (gira(otro, ad) && gira(otro, at)) pon("falta", `Los pines ${ad} y ${at} deben mover el motor ${n}, pero mueven el otro. Revisa los cables de entrada o los pines del programa.`, ["uno:" + ad, "uno:" + at]);
      else pon("falta", `El motor ${n} no recibe órdenes de los pines ${ad} y ${at}. Une esos pines con las entradas ${c.et("IN" + (k[0] + 1))} y ${c.et("IN" + (k[1] + 1))}.`, ["uno:" + ad, "uno:" + at, "drv:IN" + (k[0] + 1), "drv:IN" + (k[1] + 1)]);
    }
    const lee = pinesLeidos(prog);
    for (const s of S) { const n = nombreSensor(s, r.sensores), p = c.pinDe(s); if (c.sen[s] && p) pon("ok", `${n}: encendido y en el pin ${p}.`); else { const usa = lee.length && p && lee.includes(p); pon(usa ? "falta" : "ojo", c.sen[s] ? `${n}: falta unir OUT con un pin del Arduino.` : `${n}: sin energía. + va a 5V y − va a GND.`, c.sen[s] ? [s + ":OUT"] : [s + ":+", s + ":−"]); } }
    for (const p of lee) if (!c.pinSensor[p]) pon("falta", `Tu programa lee el pin ${p}, pero ahí no hay un sensor.`, ["uno:" + p]);
    if (r.dist || mideDistancia(prog)) {
      const usa = mideDistancia(prog), e = usa ? "falta" : "ojo", [t, h] = prog.us;
      if (!r.dist) pon("falta", "Tu programa mide distancia, pero el robot no tiene ese sensor. Agrégalo en Armar, pestaña Sensores.");
      else if (!c.us) pon(e, "Sensor de distancia: sin energía. + va a 5V y − va a GND.", ["us:+", "us:−"]);
      else if (!c.mide(prog.us)) pon(e, `Sensor de distancia: une Trig con el pin ${t} y Echo con el pin ${h}, o cambia esos pines en Programar.`, ["us:Trig", "us:Echo", "uno:" + t, "uno:" + h]);
      else pon("ok", `Sensor de distancia: encendido, Trig en ${t} y Echo en ${h}.`);
    }
    const sin = prog.pm.filter((p) => !PINES_PWM.includes(p)); if (sin.length) pon("ojo", `${sin.length > 1 ? "Los pines" : "El pin"} ${sin.join(" y ")} no ${sin.length > 1 ? "tienen" : "tiene"} PWM: la rueda solo irá a toda velocidad o quieta. Con PWM: 3, 5, 6, 9, 10 y 11.`, sin.map((p) => "uno:" + p));
  }
  return { L, c, listo: L.every((q) => q.e === "ok" || q.e === "ojo") };
}

/* ---------- Robot con placa de sensores ----------
   El robot del estudiante ya trae puestos la batería, el controlador y los motores. Encima del Arduino va una placa («sensor shield») donde cada sensor
   entra con un solo cable de tres hilos: energía, GND y señal. Así solo hay que decidir en qué pin va cada uno. */
const PINES_S = [2, 3, 4, 7, 8, 11, 12, 13, ...PINES_A]; /* los que dejan libres los motores */
/* Lo que se enchufa: sensores de abajo, de arriba y las dos señales del de distancia */
const enchufables = (r) => [...["s2", "s3", "s4"].filter((s) => haySensor(s, r.sensores)), ...ojosDe(r).map((o) => o.id), ...(r.dist ? ["trig", "echo"] : [])];
const usDeEnch = (e) => { const t = e.trig || (e.echo === US[0] ? US[1] : US[0]), h = e.echo || (t === US[1] ? US[0] : US[1]); return [t, h]; };
function limpiarEnch(e, r) { const q = {}, uso = new Set(); for (const s of enchufables(r)) if (Object.prototype.hasOwnProperty.call(e, s) && PINES_S.includes(e[s]) && !uso.has(e[s])) { q[s] = e[s]; uso.add(e[s]); } return q; }
const cablesEnch = (r) => [...cablesBase(0, r.controlador, 0), ...(r.dist ? [["us:+", "uno:5V"], ["us:−", "uno:GND1"]] : []), ...Object.entries(r.ench).flatMap(([s, p]) => (s === "trig" || s === "echo" ? [[s === "trig" ? "us:Trig" : "us:Echo", "uno:" + p]] : [[s + ":+", "uno:5V"], [s + ":−", "uno:GND1"], [s + ":OUT", "uno:" + p]]))];
/* Dónde conviene cada uno: así «enchufar los que faltan» deja siempre los mismos pines */
const PIN_IDEAL = { s2: 2, s3: 3, s4: 4, trig: 7, echo: 8, a0: 14, a6: 15, a2: 16, a7: 17, a1: 18, a4: 19, a5: 12, a3: 13 };
function enchufaTodo(r) { const e = { ...r.ench }, uso = new Set(Object.values(e)); for (const s of enchufables(r)) if (!e[s]) { const p = [PIN_IDEAL[s], ...PINES_S].find((x) => !uso.has(x)); if (p) { e[s] = p; uso.add(p); } } return e; }
/* De un robot viejo, con todos sus cables, se conserva en qué pin estaba cada sensor */
function enchDeCables(r) { const c = circuitoDe(r.cables || [], r.sensores, r.controlador, r.dist), e = {}; for (const p in c.pinSensor) e[c.pinSensor[p]] = +p; if (c.trig) e.trig = c.trig; if (c.echo) e.echo = c.echo; return limpiarEnch(e, r); }
/* Nombre corto: «arriba derecha», «abajo izquierdo» */
const nomSensor = (id, r) => (id === "trig" ? "Trig (distancia)" : id === "echo" ? "Echo (distancia)" : id[0] === "a" ? "arriba " + OJOS_R[+id[1]] : "abajo" + (r.sensores === 1 ? "" : { s2: " izquierdo", s3: " derecho", s4: " centro" }[id]));
const mayus = (t) => t.replace(/^./, (q) => q.toUpperCase());
function revisarEnch(r) {
  const prog = r.prog || limpiarProg({}), c = cableado(r), L = [], pon = (e, t, p = []) => L.push({ e, t, p }), lee = pinesLeidos(prog), usa = mideDistancia(prog);
  pon("ok", "Batería, Arduino, controlador y motores: ya vienen conectados.");
  for (const s of enchufables(r)) if (s !== "trig" && s !== "echo") pon(r.ench[s] ? "ok" : "ojo", r.ench[s] ? `${mayus(nomSensor(s, r))}: en el pin ${nomPin(r.ench[s])}.` : `${mayus(nomSensor(s, r))}: sin enchufar. No avisa nada.`, r.ench[s] ? [] : [s]);
  for (const p of lee) if (!c.pinSensor[p]) pon("falta", `Tu programa lee el pin ${nomPin(p)}, pero ahí no hay un sensor.`, ["p" + p]);
  if (r.dist) pon(r.ench.trig && r.ench.echo ? "ok" : usa ? "falta" : "ojo", r.ench.trig && r.ench.echo ? `Sensor de distancia: Trig en ${nomPin(r.ench.trig)} y Echo en ${nomPin(r.ench.echo)}.` : "Sensor de distancia: faltan enchufar Trig y Echo.", ["trig", "echo"]);
  else if (usa) pon("falta", "Tu programa mide distancia, pero el robot no tiene ese sensor. Agrégalo en Diseñar.");
  return { L, c, listo: L.every((q) => q.e === "ok" || q.e === "ojo") };
}
