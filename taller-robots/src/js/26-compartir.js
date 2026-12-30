"use strict";
/* Robots que pasan de un grupo a otro sin internet: un código de texto que se copia o se guarda en un archivo.
   Lleva piezas, cables y sus dos programas (línea, sumo y laberinto), con el nombre del robot y nada del estudiante. Los programas van mezclados para que no se lea a simple vista:
   eso evita que lo copien al abrir el archivo, pero no es un candado de verdad. Todo lo que entra pasa por limpiarRobot. */
const MARCA_ROBOT = "TR1", TOPE_CODIGO = 60000;
const CAMPOS_R = ["nombre", "color", "color2", "chasis", "ruedas", "motores", "bateria", "apoyo", "controlador", "cara", "arriba", "herramienta", "material", "sensores", "dist", "separacion", "avance", "ojos", "alcance", "ench"]; /* los nuevos van al final: así se siguen abriendo los códigos de antes */
const LETRA_B = { mover: "m", wait: "w", rep: "r", ifx: "i", set: "s", add: "a", print: "p", linea: "l", recto: "q", gira: "g", pinza: "z", elev: "e", tolva: "o", mec: "c", serv: "S", vuelta: "V", pone: "P", luz: "L", lcd: "D", hasta: "H", usa: "U", calc: "C", motor: "M" }, BLOQUE_L = Object.fromEntries(Object.entries(LETRA_B).map(([a, b]) => [b, a]));
const corto = (v) => (v.k === "num" ? v.n : v.k === "var" ? "v" + v.name : v.k === "dig" ? "d" + v.pin : v.k === "us" ? "u" : v.k === "col" ? "c" : v.k === "fue" ? "f" : v.k === "inc" ? "n" : v.k === "alta" ? "H" : v.k === "sen" ? "s" + v.s : "L");
const cortaCond = (c) => [corto(c.l), c.op, corto(c.r), ...(c.y ? [c.y, corto(c.l2), c.op2, corto(c.r2)] : [])], alargaCond = (q) => { q = Array.isArray(q) ? q : []; return { l: largo(q[0]), op: q[1], r: largo(q[2]), ...(q[3] ? { y: q[3], l2: largo(q[4]), op2: q[5], r2: largo(q[6]) } : {}) }; };
const largo = (v) => (typeof v === "number" ? { k: "num", n: v } : typeof v !== "string" ? {} : v === "H" ? { k: "alta" } : v === "L" ? { k: "baja" } : v === "u" ? { k: "us" } : v === "c" ? { k: "col" } : v === "f" ? { k: "fue" } : v === "n" ? { k: "inc" } : v[0] === "s" ? { k: "sen", s: v.slice(1) } : v[0] === "d" ? { k: "dig", pin: +v.slice(1) } : { k: "var", name: v.slice(1) });
const cortaLista = (L) => L.map((b) => { const t = LETRA_B[b.type]; return b.type === "calc" ? [t, b.name, corto(b.a), b.op, corto(b.b)] : b.type === "serv" || b.type === "motor" ? [t, b.s, corto(b.n)] : b.type === "vuelta" ? [t, corto(b.n)] : b.type === "pone" ? [t, b.s, b.v] : b.type === "luz" ? [t, b.h] : b.type === "lcd" ? [t, b.f, b.t, corto(b.v)] : b.type === "hasta" ? [t, cortaCond(b.cond), cortaLista(b.body)] : b.type === "usa" ? [t, b.name] : b.type === "mover" ? [t, corto(b.i), corto(b.d)] : b.type === "wait" ? [t, b.s] : b.type === "rep" ? [t, b.n, cortaLista(b.body), ...(b.v ? [b.v.name] : [])] : ["linea", "pinza", "tolva", "mec"].includes(b.type) ? [t, b.h] : b.type === "elev" ? [t, b.n] : b.type === "recto" ? [t, corto(b.n)] : b.type === "gira" ? [t, b.h, corto(b.n)] : b.type === "ifx" ? [t, corto(b.cond.l), b.cond.op, corto(b.cond.r), cortaLista(b.then), cortaLista(b.other), ...(b.cond.y ? [cortaCond(b.cond).slice(3)] : [])] : b.type === "set" ? [t, b.name, corto(b.v)] : b.type === "add" ? [t, b.name, b.n] : [t, corto(b.v)]; });
const alargaLista = (L, h = 0) => (Array.isArray(L) && h < 12 ? L.slice(0, 400).map((q) => { const b = Array.isArray(q) ? q : [], type = BLOQUE_L[b[0]]; return type === "calc" ? { type, name: b[1], a: largo(b[2]), op: b[3], b: largo(b[4]) } : type === "serv" || type === "motor" ? { type, s: b[1], n: largo(b[2]) } : type === "vuelta" ? { type, n: largo(b[1]) } : type === "pone" ? { type, s: b[1], v: b[2] } : type === "luz" ? { type, h: b[1] } : type === "lcd" ? { type, f: b[1], t: b[2], v: largo(b[3]) } : type === "hasta" ? { type, cond: alargaCond(b[1]), body: alargaLista(b[2], h + 1) } : type === "usa" ? { type, name: b[1] } : type === "mover" ? { type, i: largo(b[1]), d: largo(b[2]) } : type === "wait" ? { type, s: b[1] } : type === "rep" ? { type, n: b[1], ...(typeof b[3] === "string" ? { v: { k: "var", name: b[3] } } : {}), body: alargaLista(b[2], h + 1) } : ["linea", "pinza", "tolva", "mec"].includes(type) ? { type, h: b[1] } : type === "elev" ? { type, n: b[1] } : type === "recto" ? { type, n: largo(b[1]) } : type === "gira" ? { type, h: b[1], n: largo(b[2]) } : type === "ifx" ? { type, cond: alargaCond([b[1], b[2], b[3], ...(Array.isArray(b[6]) ? b[6] : [])]), then: alargaLista(b[4], h + 1), other: alargaLista(b[5], h + 1) } : type === "set" ? { type, name: b[1], v: largo(b[2]) } : type === "add" ? { type, name: b[1], n: b[2] } : type === "print" ? { type, v: largo(b[1]) } : null; }) : []);
/* Suma de control (FNV-1a): descubre un código cortado o con letras cambiadas */
const sumaDe = (B) => { let h = 2166136261; for (const x of B) h = Math.imul(h ^ x, 16777619) >>> 0; return h; };
const mezcla = (B, h) => { let s = h || 1; return B.map((x) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return x ^ ((s >>> 16) & 255); }); };
function empacar(r) {
  const P = (p) => [p.pm, p.us, cortaLista(p.setup), cortaLista(p.loop)], d = [CAMPOS_R.map((c) => r[c]), [P(r.prog || limpiarProg({})), P(r.sumo || limpiarProg({})), P(r.lab || limpiarProg({}))], (r.cables || []).map(([a, b, c]) => a + ">" + b + ">" + COL_CABLE.indexOf(c))];
  const B = new TextEncoder().encode(JSON.stringify(d)), h = sumaDe(B); let t = ""; for (const x of mezcla(B, h)) t += String.fromCharCode(x);
  return `${MARCA_ROBOT}.${btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}.${h.toString(36)}`;
}
/* Devuelve { r } con el robot limpio, o { error } explicado para el estudiante */
function desempacar(texto) {
  const t = String(texto ?? ""); if (!t.trim()) return { error: "No hay nada que abrir. Pega el código o elige el archivo." }; if (t.length > TOPE_CODIGO) return { error: "Ese archivo es demasiado grande: no es un robot del Taller." };
  /* primero tal como llegó; si no cuadra, se juntan las líneas que haya partido el chat */
  const lee = (x) => x.match(/TR(\d+)\.([A-Za-z0-9_-]+)\.([a-z0-9]{1,7})/), M = [lee(t), lee(t.replace(/\s+/g, ""))].filter(Boolean), m = M[0]; if (!m) return { error: "Ese texto no es un robot del Taller. El código empieza con TR1. Cópialo completo." };
  if ("TR" + m[1] !== MARCA_ROBOT) return { error: "Ese robot es de otra versión del Taller. Los dos grupos deben usar la misma." };
  for (const m of M) try {
    const h = parseInt(m[3], 36), B = mezcla(Uint8Array.from(atob(m[2].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), h); if (sumaDe(B) !== h) throw 0;
    const [C, P, W] = JSON.parse(new TextDecoder().decode(B)), r = {}; CAMPOS_R.forEach((c, i) => { r[c] = C[i]; });
    [r.prog, r.sumo, r.lab] = [P[0], P[1], P[2] || [[], [], [], []]].map((p) => ({ pm: p[0], us: p[1], setup: alargaLista(p[2]), loop: alargaLista(p[3]) })); r.cables = (Array.isArray(W) ? W : []).slice(0, 80).map((w) => { const [a, b, c] = String(w).split(">"); return [a, b, COL_CABLE[+c]]; }); return { r: limpiarRobot(r) };
  } catch (e) { /* se prueba la otra forma */ }
  return { error: "El código está incompleto o tiene letras cambiadas. Pide que te lo pasen otra vez." };
}
/* El mismo robot con su programa de sumo */
const deSumo = (r) => (r.sumo ? { ...r, prog: r.sumo } : r), deLab = (r) => (r.lab ? { ...r, prog: r.lab } : r);
/* Lo que le falta a un robot para competir: [texto, pantalla donde se arregla, botón]. Vale igual para el propio y para los que llegan */
function porQueNo(r) {
  const L = []; if (costo(r) > PRESUPUESTO) L.push([`Se pasa del presupuesto por ${costo(r) - PRESUPUESTO} puntos.`, "armar", "Cambiar piezas"]);
  const p = r.prog || limpiarProg({}), q = revisar(r); if (!cuentaBloques(p, "mover")) L.push(["Todavía no tiene un programa que mueva las ruedas.", "programar", "Programar"]); else if (!esPropio(p)) L.push(["Su programa es un ejemplo sin cambios. Hazlo tuyo: cambia velocidades, giros o la idea completa.", "programar", "Cambiar el programa"]);
  if (!q.listo) { const m = q.L.filter((x) => x.e === "mal" || x.e === "falta"); L.push([`Las conexiones no están completas: ${m.length === 1 ? "falta 1 cosa" : `faltan ${m.length} cosas`}.`, "conectar", "Revisar conexiones"]); } return L;
}
