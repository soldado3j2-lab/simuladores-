"use strict";
/* Bloques propios del Taller (se registran en el Codigo del Banco, así tienen su código Arduino y su ejecución) y revisión de programas.
   Un programa es { pm: [adelante izq, atrás izq, adelante der, atrás der], us: [Trig, Echo], setup: [bloques], loop: [bloques] }. */
const PM = [5, 6, 9, 10], PINES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], PINES_PWM = [3, 5, 6, 9, 10, 11], PINES_A = [14, 15, 16, 17, 18, 19], PINES_T = [...PINES, ...PINES_A];
/* A0 a A5 también leen ALTA y BAJA: por dentro son los pines 14 a 19 */
const nomPin = (p) => (p > 13 ? "A" + (p - 14) : String(p));
Codigo.valores.dig.expr = (v) => `digitalRead(${nomPin(v.pin)})`;
Codigo.bloque({
  tipo: "mover",
  analizar(b, info) {
    const p = b.pm || PM; info.usados.add("mover"); p.forEach((x) => info.escritos.add(x));
    info.func.add(`// Mueve las ruedas: de -255 (atrás) a 255 (adelante)\nvoid mover(int izq, int der) {\n  analogWrite(${p[0]}, constrain(izq, 0, 255));\n  analogWrite(${p[1]}, constrain(-izq, 0, 255));\n  analogWrite(${p[2]}, constrain(der, 0, 255));\n  analogWrite(${p[3]}, constrain(-der, 0, 255));\n}`);
  },
  codigo(b, g, n) { const e = (v) => (v.k === "var" ? g.info.nombres.get(v.name) || "0" : String(v.n)); g.linea(`mover(${e(b.i)}, ${e(b.d)});`, n, b.id); },
  *ejecutar(b, x) { x.env.motores(b.pm || PM, x.valor(b.i), x.valor(b.d)); yield* x.env.paso(); },
});
/* Sensor ultrasónico HC-SR04. Sin eco devuelve 200 y no 0: así «distancia < 30» no se cumple cuando no hay nada */
const US = [7, 8];
Codigo.valor({
  k: "us",
  analizar(v, info) { const [t, e] = v.p || US; info.escritos.add(t); info.leidos.add(e); info.func.add(`// Distancia en cm hasta lo que está adelante (200 = no ve nada)\nint distancia() {\n  digitalWrite(${t}, LOW);\n  delayMicroseconds(2);\n  digitalWrite(${t}, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(${t}, LOW);\n  long eco = pulseIn(${e}, HIGH, 12000);\n  return eco == 0 ? 200 : eco / 58;\n}`); },
  expr: () => "distancia()", leer: (v, x) => x.env.distancia(v.p || US),
});
/* La pantalla muestra las variables mientras el programa corre */
for (const t of ["set", "add"]) { const antes = Codigo.bloques[t].ejecutar; Codigo.bloques[t].ejecutar = function* (b, x) { yield* antes.call(this, b, x); if (x.env.variable) x.env.variable(b.name, x.vars[b.name]); }; }

/* Deja un programa válido y numera sus bloques en orden. Solo pasa lo que está en esta lista: también servirá para los archivos de otros grupos. */
/* Robots de 47-obreros.js: se programan enteros */
const esBajo = (rob) => typeof rob === "string" && Object.hasOwn(ROBOTS_C, rob) && !!ROBOTS_C[rob].bajo;
const TOPE_BLOQUES = 150, TOPE_BLOQUES_L = 260, OPS = ["==", "!=", "<", ">"];
const limpiaNombre = (t) => String(t ?? "").replace(/[^\p{L}\p{N}_ ]/gu, "").trim().slice(0, 16) || "lado";
function limpiarProg(p) {
  p = p && typeof p === "object" ? p : {}; let n = 0; const tope = p.rob === "libre" ? TOPE_BLOQUES_L : TOPE_BLOQUES; /* el robot libre junta varios problemas en un programa */
  const num = (v, a, b, x, dec = 0) => { const q = typeof v === "number" || typeof v === "string" ? Number(v) : NaN; return Number.isFinite(q) ? Math.max(a, Math.min(b, +q.toFixed(dec))) : x; };
  const pin = (v, x) => (PINES_T.includes(v) ? v : x), val = (v, a, b, dig) => (dig && v && v.k === "sen" && Object.hasOwn(SEN_O, v.s) ? { k: "sen", s: v.s } : v && v.k === "var" ? { k: "var", name: limpiaNombre(v.name) } : dig && v && ["us", "col", "fue", "inc"].includes(v.k) ? { k: v.k } : dig && v && v.k === "dig" ? { k: "dig", pin: pin(v.pin, 2) } : { k: "num", n: num(v && v.n, a, b, 0) });
  /* Condiciones que miran sensores por su nombre (47-obreros.js), con una segunda parte unida por «y» u «o» */
  const lado1 = (l, op, r) => { l = val(l, -9999, 9999, true); return l.k === "sen" && SEN_O[l.s].dig ? [l, "==", { k: r && r.k === "baja" ? "baja" : "alta" }] : [l, OPS.includes(op) ? op : "==", val(r, -9999, 9999, true)]; };
  const condS = (c) => { c = c && typeof c === "object" ? c : {}; const [l, op, r] = lado1(c.l, c.op, c.r), R = { l, op, r }; if (c.y === "y" || c.y === "o") { const [l2, op2, r2] = lado1(c.l2, c.op2, c.r2); Object.assign(R, { y: c.y, l2, op2, r2 }); } return R; }, bajo = esBajo(p.rob), de = (T, v, x) => (typeof v === "string" && Object.hasOwn(T, v) ? v : x);
  const HACER = {
    serv: (b) => ({ s: de(SERV_O, b.s, "bandeja"), n: val(b.n, 0, 180) }), vuelta: (b) => ({ n: val(b.n, -8192, 8192) }), pone: (b) => ({ s: de(PONE_O, b.s, "timbre"), v: b.v ? 1 : 0 }), luz: (b) => ({ h: de(LUZ_O, b.h, "rojo") }), lcd: (b) => ({ f: b.f ? 1 : 0, t: String(b.t ?? "").replace(/[^\p{L}\p{N} ]/gu, "").slice(0, 10), v: val(b.v, -9999, 9999, true) }),
    motor: (b) => ({ s: de(MOT_O, b.s, "carro"), n: val(b.n, -255, 255) }),
    calc: (b) => ({ name: limpiaNombre(b.name), a: val(b.a, -9999, 9999, b.a && b.a.k === "sen"), op: ["+", "-", "*", "/"].includes(b.op) ? b.op : "+", b: val(b.b, -9999, 9999, b.b && b.b.k === "sen") }),
    hasta: (b, h) => ({ cond: condS(b.cond), body: lista(b.body, h) }), usa: (b) => ({ name: limpiaNombre(b.name) }),
    mover: (b) => ({ i: val(b.i, -255, 255), d: val(b.d, -255, 255) }),
    wait: (b) => ({ s: num(b.s, 0, 60, 1, 2) }),
    rep: (b, h) => ({ n: num(b.n, 1, 1000, 3), ...(b.v && b.v.k === "var" ? { v: { k: "var", name: limpiaNombre(b.v.name) } } : {}), body: lista(b.body, h) }),
    /* los de «Más robots» (46-carga.js) */
    linea: (b) => ({ h: ["cruce", "algo", "cuesta", "fin"].includes(b.h) ? b.h : "cruce" }), recto: (b) => ({ n: val(b.n, -200, 200) }), gira: (b) => ({ h: b.h === "izq" ? "izq" : "der", n: val(b.n, 0, 360) }),
    pinza: (b) => ({ h: b.h === "abre" ? "abre" : "cierra" }), elev: (b) => ({ n: num(b.n, 0, 2, 0) }), mec: (b) => ({ h: ["agua", "vel", "fue"].includes(b.h) ? b.h : "agua" }), tolva: (b) => ({ h: b.h === "vuelca" ? "vuelca" : "recoge" }),
    ifx(b, h) { if (bajo) return { cond: condS(b.cond), then: lista(b.then, h), other: lista(b.other, h) }; const c = b.cond || {}, l = val(c.l, 0, 0, true); if (l.k === "num") { l.k = "dig"; l.pin = 2; delete l.n; } return { cond: l.k === "dig" ? { l, op: "==", r: { k: c.r && c.r.k === "baja" ? "baja" : "alta" } } : { l, op: OPS.includes(c.op) ? c.op : "==", r: val(c.r, -9999, 9999) }, then: lista(b.then, h), other: lista(b.other, h) }; },
    set(b) { const v = val(b.v, -9999, 9999, b.v && ["us", "col", "fue", "inc", "sen"].includes(b.v.k)); return { name: limpiaNombre(b.name), v }; },
    add: (b) => ({ name: limpiaNombre(b.name), n: num(b.n, -9999, 9999, 1) }),
    print: (b) => ({ v: val(b.v, -9999, 9999, true) }),
  };
  const lista = (L, h) => { const R = []; if (h <= 8 && Array.isArray(L)) for (const b of L) { if (n >= tope) break; if (b && typeof b === "object" && Object.prototype.hasOwnProperty.call(HACER, b.type)) { const id = ++n; R.push({ type: b.type, id, ...HACER[b.type](b, h + 1) }); } } return R; };
  const pm = Array.isArray(p.pm) && p.pm.length === 4 && p.pm.every((x) => PINES.includes(x)) && new Set(p.pm).size === 4 ? [...p.pm] : [...PM];
  const us = Array.isArray(p.us) && p.us.length === 2 && p.us.every((x) => PINES.includes(x)) && p.us[0] !== p.us[1] ? [...p.us] : [...US];
  if (bajo) pm.splice(0, 4, ...PM_O);
  return { pm, us, ...(typeof p.rob === "string" && Object.hasOwn(ROBOTS_C, p.rob) ? { rob: p.rob } : {}), setup: lista(p.setup, 0), loop: lista(p.loop, 0), ...(bajo ? { funs: funsDe(p.funs, lista) } : {}), ...(p.rob === "libre" ? { arm: limpiaArm(p.arm) } : {}) };
}
/* «Mis bloques»: hasta 10, cada uno con su nombre */
const TOPE_FUNS = 10;
function funsDe(L, lista) { const R = []; for (const f of (Array.isArray(L) ? L : []).slice(0, TOPE_FUNS)) if (f && typeof f === "object") { let name = limpiaNombre(f.name); for (let i = 2; R.some((q) => q.name === name); i++) name = limpiaNombre(f.name).slice(0, 13) + " " + i; R.push({ name, body: lista(f.body, 1) }); } return R; }
/* Recorre todos los bloques, también los de adentro */
const recorreProg = (p, f) => { const ir = (L) => { for (const b of L) { f(b); [b.then, b.other, b.body].forEach((x) => x && ir(x)); } }; ir(p.setup); ir(p.loop); for (const f of p.funs || []) ir(f.body); };
const cuentaBloques = (p, tipo) => { let n = 0; recorreProg(p, (b) => { if (!tipo || b.type === tipo) n++; }); return n; };
const variablesDe = (p) => { const S = new Set(); recorreProg(p, (b) => { if (["set", "add", "calc"].includes(b.type)) S.add(b.name); }); return [...S]; };
const pinesLeidos = (p) => { const S = new Set(); recorreProg(p, (b) => { for (const v of [b.cond && b.cond.l, b.v]) if (v && v.k === "dig") S.add(v.pin); }); return [...S].sort((a, b) => a - b); };
const mideDistancia = (p) => { let si = false; recorreProg(p, (b) => { for (const v of [b.cond && b.cond.l, b.cond && b.cond.r, b.v]) if (v && v.k === "us") si = true; }); return si; };
/* Un ejemplo abierto sin cambiar nada no cuenta como programa propio */
const ejemploProg = (k) => limpiarProg(PROGRAMAS[k].hacer({ giro: "cerrado", recta: 160, curva: 130 }));
const igualProg = (a, b) => JSON.stringify([a.setup, a.loop]) === JSON.stringify([b.setup, b.loop]);
const esPropio = (p) => cuentaBloques(p, "mover") > 0 && !Object.keys(PROGRAMAS).some((k) => igualProg(p, ejemploProg(k)));
