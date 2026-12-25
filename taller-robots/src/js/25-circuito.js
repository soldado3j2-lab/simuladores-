"use strict";
/* Conexiones del robot. Cada cable une dos puntos «pieza:pin». De los cables sale qué está encendido, qué pin mueve cada rueda y qué pin lee
   cada sensor: la simulación usa eso, así que un robot mal conectado falla igual que uno de verdad. No depende de la pantalla.
   Sensores: s2 = izquierdo (o el único), s3 = derecho, s4 = centro. */
const PIEZAS_C = {
  bat: { nombre: "Batería", pines: ["+", "−"], cabe: 2 },
  uno: { nombre: "Arduino", pines: [...PINES.map(String), "5V", "GND1", "GND2", "VIN"] },
  drv: { nombre: "Controlador", pines: ["+12V", "GND", "IN1", "IN2", "IN3", "IN4", "OUT1", "OUT2", "OUT3", "OUT4"] },
  mi: { nombre: "Motor izquierdo", pines: ["+", "−"] }, md: { nombre: "Motor derecho", pines: ["+", "−"] },
  s2: { nombre: "Sensor izquierdo", pines: ["+", "−", "OUT"] }, s3: { nombre: "Sensor derecho", pines: ["+", "−", "OUT"] }, s4: { nombre: "Sensor del centro", pines: ["+", "−", "OUT"] },
  "r+": { nombre: "Riel +", riel: 10 }, "r-": { nombre: "Riel −", riel: 10 },
};
for (let c = 1; c <= 10; c++) PIEZAS_C["c" + c] = { nombre: "Columna " + c, riel: 3 };
const DOBLES = new Set(["bat:+", "bat:−", "drv:+12V", "drv:GND"]); /* bornes con tornillo: entran dos cables */
const existePunto = (id) => { if (typeof id !== "string") return false; const i = id.indexOf(":"), a = id.slice(0, i), b = id.slice(i + 1); if (!Object.prototype.hasOwnProperty.call(PIEZAS_C, a)) return false; const q = PIEZAS_C[a]; return q.riel ? /^([1-9]|10)$/.test(b) && +b <= q.riel : q.pines.includes(b); };
const nombreSensor = (id, n) => (n === 1 ? "Sensor" : PIEZAS_C[id].nombre);
function nombrePunto(id, n = 2) {
  const i = id.indexOf(":"), a = id.slice(0, i), b = id.slice(i + 1), q = PIEZAS_C[a]; if (q.riel) return a[0] === "r" ? q.nombre.toLowerCase() + " del protoboard" : q.nombre.toLowerCase() + " del protoboard";
  if (a === "uno") return /^\d/.test(b) && b !== "5V" ? `pin ${b} del Arduino` : `${b.replace(/GND\d/, "GND")} del Arduino`;
  if (a === "drv") return `${b} del controlador`; if (a === "bat") return `${b} de la batería`;
  return `${b} del ${(a[0] === "s" ? nombreSensor(a, n) : q.nombre).toLowerCase()}`;
}
const redDe = (id) => { const i = id.indexOf(":"), a = id.slice(0, i); return PIEZAS_C[a].riel ? a : id.startsWith("uno:GND") ? "uno:GND" : id; };
const haySensor = (id, n) => id === "s2" || (id === "s3" && n > 1) || (id === "s4" && n > 2);
const COL_CABLE = ["#D7262B", "#20242B", "#2E6FCE", "#23A455", "#E08A00", "#8A4FD6", "#E2559A", "#0E8C9B"];

/* Deja solo cables válidos: puntos que existen, piezas que el robot tiene y sin meter dos cables en un agujero de uno */
function limpiarCables(L, sensores) {
  const uso = new Map(), R = []; if (!Array.isArray(L)) return R;
  for (const w of L) {
    if (!Array.isArray(w) || R.length >= 60 || !existePunto(w[0]) || !existePunto(w[1]) || redDe(w[0]) === redDe(w[1])) continue;
    if ([w[0], w[1]].some((p) => /^s\d:/.test(p) && !haySensor(p.slice(0, 2), sensores)) || [w[0], w[1]].some((p) => (uso.get(p) || 0) >= (DOBLES.has(p) ? 2 : 1))) continue;
    for (const p of [w[0], w[1]]) uso.set(p, (uso.get(p) || 0) + 1); R.push([w[0], w[1], COL_CABLE.includes(w[2]) ? w[2] : COL_CABLE[2]]);
  }
  return R;
}
/* Conexión de los robots de ejemplo, y la que siguen las misiones guiadas */
function cablesBase(sensores) {
  const [R, N, A, V, M, L] = COL_CABLE, W = [["bat:+", "drv:+12V", R], ["bat:−", "drv:GND", N], ["drv:+12V", "uno:VIN", R], ["drv:GND", "uno:GND1", N],
    ["mi:+", "drv:OUT1", R], ["mi:−", "drv:OUT2", N], ["md:+", "drv:OUT3", R], ["md:−", "drv:OUT4", N], ["uno:5", "drv:IN1", M], ["uno:6", "drv:IN2", L], ["uno:9", "drv:IN3", A], ["uno:10", "drv:IN4", V], ["uno:5V", "r+:1", R], ["uno:GND2", "r-:1", N]];
  ["s2", "s3", "s4"].filter((s) => haySensor(s, sensores)).forEach((s, i) => W.push([s + ":+", "r+:" + (i + 3), R], [s + ":−", "r-:" + (i + 3), N], [s + ":OUT", "uno:" + (i + 2), [V, A, M][i]]));
  return W;
}

/* Calcula el circuito una vez; «motor» se llama en cada paso de la simulación */
function circuitoDe(cables, sensores) {
  const par = new Map(), raiz = (a) => { while (par.has(a) && par.get(a) !== a) a = par.get(a); return a; }, red = (id) => raiz(redDe(id));
  for (const [a, b] of cables) { const x = red(a), y = red(b); if (x !== y) par.set(x, y); }
  const S = ["s2", "s3", "s4"].filter((s) => haySensor(s, sensores)), mal = [], une = (a, b) => red(a) === red(b), di = (id) => nombrePunto(id, sensores);
  const pon = (t, ...p) => { if (!mal.some((m) => m.t === t)) mal.push({ t, p }); };
  /* 1. Lo que quema algo: con uno de estos no se enciende nada */
  if (une("bat:+", "bat:−")) pon("Cortocircuito: el + y el − de la batería están unidos. En la vida real se calienta y se puede dañar.", "bat:+", "bat:−");
  else {
    if (une("bat:+", "uno:GND1") || (une("bat:−", "uno:VIN"))) pon("El Arduino está al revés: el + de la batería va a VIN y el − a GND.", "uno:VIN", "uno:GND1");
    if (une("bat:+", "drv:GND") || une("bat:−", "drv:+12V")) pon("El controlador está al revés: el + de la batería va a +12V y el − a GND.", "drv:+12V", "drv:GND");
    if (une("bat:+", "uno:5V")) pon("La batería llega al pin 5V del Arduino y lo puede quemar. Va a VIN.", "uno:5V");
  }
  if (une("uno:5V", "uno:GND1") || une("uno:5V", "bat:−")) pon("Cortocircuito: 5V y GND del Arduino están unidos.", "uno:5V", "uno:GND1");
  const FUERZA = [["bat:+", "el + de la batería"], ["bat:−", "GND"], ["uno:5V", "5V"], ["uno:GND1", "GND"]], OUT = [1, 2, 3, 4].map((k) => "drv:OUT" + k), pin = (p) => "uno:" + p;
  for (const o of OUT) for (const [f, n] of FUERZA) if (une(o, f)) pon(`${di(o)} está unido a ${n}: eso es un cortocircuito. Solo va a un motor.`, o, f);
  OUT.forEach((o, i) => { for (const q of OUT.slice(i + 1)) if (une(o, q)) pon(`${di(o)} y ${di(q)} están unidos entre sí: es un cortocircuito.`, o, q); });
  for (const p of PINES) {
    for (const [f, n] of FUERZA) if (une(pin(p), f)) pon(`El pin ${p} del Arduino está unido directo a ${n}. Se puede dañar: quita ese cable.`, pin(p), f);
    for (const m of ["mi:+", "mi:−", "md:+", "md:−"]) if (une(pin(p), m)) pon(`El pin ${p} está unido directo a un motor. Un pin da 40 mA y el motor pide mucho más: usa el controlador.`, pin(p), m);
    for (const o of OUT) if (une(pin(p), o)) pon(`El pin ${p} está unido a ${di(o)}: ahí sale la fuerza del motor. Los pines van a IN1, IN2, IN3 e IN4.`, pin(p), o);
  }
  for (const s of S) {
    for (const [f, n] of FUERZA) if (une(s + ":OUT", f)) pon(`OUT del ${nombreSensor(s, sensores).toLowerCase()} está unido a ${n}. OUT va a un pin del Arduino.`, s + ":OUT", f);
    for (const q of S) if (q > s && une(s + ":OUT", q + ":OUT")) pon("Dos sensores comparten el mismo pin. Cada OUT va a un pin distinto.", s + ":OUT", q + ":OUT");
    if (une(s + ":+", "bat:+")) pon(`El ${nombreSensor(s, sensores).toLowerCase()} recibe el voltaje de la batería. Es de 5 V: va al 5V del Arduino.`, s + ":+");
    if (une(s + ":+", "uno:GND1") || une(s + ":−", "uno:5V")) pon(`El ${nombreSensor(s, sensores).toLowerCase()} está al revés: + va a 5V y − va a GND.`, s + ":+", s + ":−");
  }
  /* 2. Qué está encendido */
  const sano = !mal.length, ard = sano && une("bat:+", "uno:VIN") && une("bat:−", "uno:GND1"), drv = sano && une("bat:+", "drv:+12V") && une("bat:−", "drv:GND"), sen = {}, pinSensor = {};
  for (const s of S) { sen[s] = ard && une(s + ":+", "uno:5V") && une(s + ":−", "uno:GND1"); for (const p of PINES) if (une(s + ":OUT", pin(p))) pinSensor[p] = s; }
  /* 3. De dónde recibe cada entrada del controlador y a qué salida va cada pata de los motores */
  const ent = [1, 2, 3, 4].map((k) => { const id = "drv:IN" + k, p = PINES.filter((x) => une(pin(x), id)); return p.length ? { p } : { v: une(id, "uno:5V") ? 1 : 0 }; });
  const pata = (id) => { const k = OUT.findIndex((o) => une(o, id)); return k < 0 ? null : k; }, mot = { i: [pata("mi:+"), pata("mi:−")], d: [pata("md:+"), pata("md:−")] };
  const nivel = (k, pwm) => { const e = ent[k]; if (!e.p) return e.v; let v = 0; for (const p of e.p) { const x = pwm[p] || 0; v = Math.max(v, PINES_PWM.includes(p) ? x / 255 : x >= 128 ? 1 : 0); } return v; };
  return { mal, ard, drv, sen, pinSensor, ent, mot, une, pinDe: (s) => PINES.find((p) => pinSensor[p] === s), motor(l, pwm) { const [a, b] = mot[l]; return !drv || a == null || b == null ? 0 : nivel(a, pwm) - nivel(b, pwm); } };
}

/* Revisión que ve el estudiante. e: "ok", "falta" (no puede competir), "mal" (daña algo) u "ojo" (funciona, pero conviene mirarlo) */
function revisar(r) {
  const prog = r.prog || limpiarProg({}), c = circuitoDe(r.cables || [], r.sensores), L = [], pon = (e, t, p = []) => L.push({ e, t, p }), [a, b, d, f] = prog.pm, S = ["s2", "s3", "s4"].filter((s) => haySensor(s, r.sensores));
  for (const m of c.mal) pon("mal", m.t, m.p);
  if (!c.mal.length) {
    pon(c.ard ? "ok" : "falta", c.ard ? "El Arduino está encendido." : "El Arduino no tiene energía: VIN va al + de la batería y GND al −.", c.ard ? [] : ["uno:VIN", "uno:GND1"]);
    pon(c.drv ? "ok" : "falta", c.drv ? "El controlador está encendido." : "El controlador no tiene energía: +12V va al + de la batería y GND al −.", c.drv ? [] : ["drv:+12V", "drv:GND"]);
    for (const [l, n, id, ad, at] of [["i", "izquierdo", "mi", a, b], ["d", "derecho", "md", d, f]]) {
      const k = c.mot[l], otro = l === "i" ? "d" : "i"; if (k[0] == null || k[1] == null) { pon("falta", `Al motor ${n} le falta un cable: sus dos patas van a dos salidas OUT.`, [id + ":+", id + ":−"]); continue; }
      const gira = (x, p) => { const [u, v] = c.mot[x], q = (z) => (c.ent[z].p ? +c.ent[z].p.includes(p) : c.ent[z].v); return u == null || v == null ? 0 : q(u) - q(v); }, u = gira(l, ad), w = gira(l, at);
      if (u === 1 && w === -1) pon("ok", `El motor ${n} obedece a los pines ${ad} y ${at}.`);
      else if (u === -1 && w === 1) pon("falta", `El motor ${n} gira al revés: intercambia sus dos cables.`, [id + ":+", id + ":−"]);
      else if (gira(otro, ad) && gira(otro, at)) pon("falta", `Los pines ${ad} y ${at} deben mover el motor ${n}, pero mueven el otro. Revisa los cables IN o los pines del programa.`, ["uno:" + ad, "uno:" + at]);
      else pon("falta", `El motor ${n} no recibe órdenes de los pines ${ad} y ${at}. Une esos pines con las entradas IN${k[0] + 1} e IN${k[1] + 1}.`, ["uno:" + ad, "uno:" + at, "drv:IN" + (k[0] + 1), "drv:IN" + (k[1] + 1)]);
    }
    const lee = pinesLeidos(prog);
    for (const s of S) { const n = nombreSensor(s, r.sensores), p = c.pinDe(s); if (c.sen[s] && p) pon("ok", `${n}: encendido y en el pin ${p}.`); else { const usa = lee.length && p && lee.includes(p); pon(usa ? "falta" : "ojo", c.sen[s] ? `${n}: falta unir OUT con un pin del Arduino.` : `${n}: sin energía. + va a 5V y − va a GND.`, c.sen[s] ? [s + ":OUT"] : [s + ":+", s + ":−"]); } }
    for (const p of lee) if (!c.pinSensor[p]) pon("falta", `Tu programa lee el pin ${p}, pero ahí no hay un sensor.`, ["uno:" + p]);
    const sin = prog.pm.filter((p) => !PINES_PWM.includes(p)); if (sin.length) pon("ojo", `${sin.length > 1 ? "Los pines" : "El pin"} ${sin.join(" y ")} no ${sin.length > 1 ? "tienen" : "tiene"} PWM: la rueda solo irá a toda velocidad o quieta. Con PWM: 3, 5, 6, 9, 10 y 11.`, sin.map((p) => "uno:" + p));
  }
  return { L, c, listo: L.every((q) => q.e === "ok" || q.e === "ojo") };
}
