/* El motor de las plantas grandes: bandas, estaciones, brazos, carritos y grúas que corren a la vez. No dibuja nada.
   Es liviano a propósito: nada de electrónica, cada robot es un programa que cede el turno (ver lenguaje.js) y una física de pocas cuentas.
   Pieza: { n, k (qué es), val, kg, h (lo que ya le hicieron), en: "banda|mano|carro|piso|sale|cae|dentro", b, s } */
import { TIPOS, limpiarProg, dice, correr } from "./lenguaje.js"; import { PLANTAS } from "./plantas.js"; import { Equipo } from "./equipo.js"; import { Bosque, Rio, Mar } from "./prevenir.js"; import { Volcan, Ladera, Campo } from "./tierra.js"; import { Escuela } from "./escuela.js"; import { recorta } from "./academia.js"; const CLASE = { bosque: Bosque, rio: Rio, mar: Mar, volcan: Volcan, ladera: Ladera, campo: Campo, escuela: Escuela };
export const DT = 0.02, VB = 1.6, JUNTO = 0.32; const VE = 0.17;
const va = (x, m, v) => (Math.abs(m - x) <= v * DT ? m : x + Math.sign(m - x) * v * DT), giroA = (de, a) => { let d = (a - de) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
export const enBanda = (B, s) => [B.x + (B.dx ?? 1) * s, B.z + (B.dz ?? 0) * s];
/* ---------- Qué mide, qué enciende y qué órdenes conoce cada tipo de robot ---------- */
const LUGAR = (f) => ({ n: "ir al lugar", f: f + ".ir", p: { 1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6", aviso: "del aviso", cuenta: "que dice el contador", base: "de la base" } });
const FAB = {
  /* academia */
  cisterna: () => ({ ent: [["con", "con"], ["ir", "ir"], ["niv", "niv"], ["cam", "cam", { sano: "un tanque sano", roto: "un tanque roto", nada: "nada" }]], sal: [["led", "LED"], ["bomba", "Bomba"], ["sirena", "Sirena"]], ord: { ir: LUGAR("cisterna") } }), vigia: () => ({ ent: [["cam", "cam", { tanque: "un tanque", nada: "nada" }]], sal: [["led", "LED"]], ord: { ir: { ...LUGAR("vigia"), n: "volar al lugar" } } }),
  dron: () => ({ ent: [["cam", "cam", { persona: "una persona", fuego: "fuego", nada: "nada" }]], sal: [["agua", "Electroválvula"]], ord: { ir: { ...LUGAR("dron"), n: "volar al lugar" } } }), perro: () => ({ ent: [["gas", "gas"]], sal: [["vent", "Ventilador"]], ord: { ir: LUGAR("perro"), baliza: { n: "dejar una baliza", f: "perro.baliza" } } }), toro: () => ({ ent: [["arriba", "fc"], ["abajo", "fc"]], sal: [["gato", "Gato hidráulico"]], ord: { ir: LUGAR("orugas") } }),
  serpiente: () => ({ ent: [["con", "con"]], sal: [["correa", "Correa"]], ord: { ir: LUGAR("serpiente"), entra: { n: "entrar a los escombros", f: "serpiente.entrar" }, sale: { n: "salir de los escombros", f: "serpiente.salir" } } }), doc: () => ({ ent: [["tem", "tem"]], sal: [["manta", "Manta térmica"], ["suero", "Bomba"]], ord: { ir: LUGAR("medico") } }), /* bosque */
  dirigible: () => ({ ent: [["cam", "cam", { fogata: "una fogata", hojas: "hojas secas", nada: "nada" }]], sal: [["led", "LED"]], ord: { ir: { ...LUGAR("dirigible"), n: "volar al lugar" } } }), bombero: () => ({ ent: [["tem", "tem"], ["niv", "niv"]], sal: [["bomba", "Bomba"]], ord: { ir: LUGAR("bombero"), carga: { n: "cargar agua", f: "bombero.cargar" } } }), barredora: () => ({ ent: [["ir", "ir"], ["kg", "kg"]], sal: [["rastro", "Rastrillo"]], ord: { ir: LUGAR("barredora"), vacia: { n: "vaciar las hojas", f: "barredora.vaciar" } } }),
  zanjadora: () => ({ ent: [["us", "us"]], sal: [["broca", "Broca"]], ord: { ir: LUGAR("zanjadora") } }), trepador: () => ({ ent: [["arriba", "fc"]], sal: [["tornillo", "Atornillador"]], ord: { ir: LUGAR("trepador"), sube: { n: "trepar al árbol", f: "trepador.trepar" }, baja: { n: "bajar del árbol", f: "trepador.bajar" } } }),
  /* rio */
  avion: () => ({ ent: [["us", "us"]], sal: [["led", "LED"]], ord: { ir: { ...LUGAR("avion"), n: "volar al lugar" } } }), excavadora: () => ({ ent: [["cam", "cam", { basura: "basura", libre: "el desagüe libre" }], ["con", "con"]], sal: [["tenaza", "Tenaza"]], ord: { ir: LUGAR("excavadora"), bota: { n: "botar la basura", f: "excavadora.botar" } } }), anfibio: () => ({ ent: [["son", "son"]], sal: [["bomba", "Bomba"]], ord: { ir: { ...LUGAR("anfibio"), n: "ir al lugar" } } }),
  constructor: () => ({ ent: [["kg", "kg"]], sal: [["prensa", "Prensa"]], ord: { ir: LUGAR("constructor"), saco: { n: "poner un saco", f: "constructor.saco" }, carga: { n: "cargar sacos", f: "constructor.cargar" } } }), esfera: () => ({ ent: [["cam", "cam", { gente: "gente", nadie: "la calle vacía" }]], sal: [["altavoz", "Altavoz"]], ord: { ir: { ...LUGAR("esfera"), n: "rodar al lugar" } } }),
  /* mar */
  planeador: () => ({ ent: [["sonar", "sonar", { firme: "fondo firme", arena: "arena suelta", hoyo: "un hoyo", agua: "solo agua" }]], sal: [["led", "LED"]], ord: { ir: { ...LUGAR("planeador"), n: "navegar al lugar" } } }), sub: () => ({ ent: [["con", "con"], ["pre", "pre"]], sal: [["iman", "Electroimán"], ["lastre", "Tanque de lastre"]], ord: { ir: LUGAR("submarino") } }), barco: () => ({ ent: [["fondo", "fc"]], sal: [["cabre", "Cabrestante"]], ord: { ir: { ...LUGAR("barco"), n: "navegar al lugar" }, boya: { n: "soltar una boya", f: "barco.boya" } } }),
  rov: () => ({ ent: [["con", "con"]], sal: [["pinza", "Pinza"]], ord: { ir: { ...LUGAR("rov"), n: "navegar al lugar" }, baja: { n: "bucear hasta el fondo", f: "rov.bucear" }, sube: { n: "subir a la superficie", f: "rov.subir" } } }), catamaran: () => ({ ent: [["senal", "senal"]], sal: [["antena", "Antena"], ["sirena", "Sirena"]], ord: { ir: { ...LUGAR("catamaran"), n: "navegar al lugar" } } }),
/* volcan */
  heli: () => ({ ent: [["tem", "tem"]], sal: [["led", "LED"]], ord: { ir: { ...LUGAR("helicoptero"), n: "volar al lugar" } } }), hexapodo: () => ({ ent: [["gas", "gas"], ["niv", "niv"]], sal: [["valvula", "Válvula"]], ord: { ir: { ...LUGAR("hexapodo"), n: "caminar al lugar" }, entrega: { n: "entregar la muestra", f: "hexapodo.entregar" } } }), perforador: () => ({ ent: [["us", "us"], ["tem", "tem"]], sal: [["broca", "Broca"], ["frio", "Bomba de agua"]], ord: { ir: LUGAR("perforador") } }),
  instalador: () => ({ ent: [["incl", "incl"], ["con", "con"]], sal: [["gato", "Gato"]], ord: { ir: LUGAR("instalador"), pone: { n: "poner la estación", f: "instalador.poner" }, carga: { n: "cargar estaciones", f: "instalador.cargar" } } }), bus: () => ({ ent: [["cam", "cam", { gente: "gente", nadie: "a nadie" }]], sal: [["puerta", "Puerta"]], ord: { ir: LUGAR("bus") } }),
  /* ladera */
  cuadrupedo: () => ({ ent: [["hum", "hum"]], sal: [["led", "LED"]], ord: { ir: { ...LUGAR("cuadrupedo"), n: "caminar al lugar" }, baja: { n: "clavar la sonda", f: "cuadrupedo.clavar" }, sube: { n: "sacar la sonda", f: "cuadrupedo.sacar" } } }), drenador: () => ({ ent: [["hum", "hum"]], sal: [["vacio", "Bomba"]], ord: { ir: LUGAR("drenador"), tubo: { n: "meter el tubo", f: "drenador.tubo" } } }), anclador: () => ({ ent: [["par", "par"]], sal: [["llave", "Llave"]], ord: { ir: LUGAR("anclador"), perno: { n: "poner un perno", f: "anclador.perno" } } }),
  escalador: () => ({ ent: [["arriba", "fc"]], sal: [["carrete", "Carrete"]], ord: { ir: LUGAR("escalador"), sube: { n: "subir la ladera", f: "escalador.subir" }, baja: { n: "bajar la ladera", f: "escalador.bajar" } } }), sembrador: () => ({ ent: [["cam", "cam", { tierra: "tierra sin cubrir", cubierto: "el suelo cubierto" }], ["niv", "niv"]], sal: [["semillas", "Sembradora"]], ord: { ir: { ...LUGAR("sembrador"), n: "volar al lugar" }, carga: { n: "cargar semillas", f: "sembrador.cargar" } } }),
  /* campo */
  ala: () => ({ ent: [["cam", "cam", { seco: "plantas secas", sano: "plantas sanas", nada: "nada" }]], sal: [["led", "LED"]], ord: { ir: { ...LUGAR("ala"), n: "volar al lugar" } } }), pozo: () => ({ ent: [["son", "son"]], sal: [["broca", "Broca"]], ord: { ir: LUGAR("perforadora"), tubo: { n: "poner el tubo", f: "perforadora.tubo" } } }), montador: () => ({ ent: [["luz", "luz"], ["con", "con"]], sal: [["motor", "Motor"]], ord: { ir: LUGAR("montador"), panel: { n: "poner el panel", f: "montador.panel" }, carga: { n: "cargar paneles", f: "montador.cargar" } } }),
  tractor: () => ({ ent: [["niv", "niv"]], sal: [["cuchilla", "Cuchilla"]], ord: { ir: LUGAR("tractor"), surco: { n: "hacer un surco", f: "tractor.surco" }, carga: { n: "cargar manguera", f: "tractor.cargar" } } }), regador: () => ({ ent: [["hum", "hum"]], sal: [["valvula", "Válvula"]], ord: { ir: LUGAR("regador") } }),
  camilla: () => ({ ent: [["kg", "kg"]], sal: [["plat", "Plataforma"]], ord: { ir: LUGAR("camilla") } }),
  banda: (q) => ({ ent: q.ir.map((s, i) => ["ir" + i, "ir"]), sal: [["motor", "Motor"]] }), valvula: () => ({ ent: [["ir", "ir"], ["cau", "cau"]], sal: [["valvula", "Electroválvula"]] }), bomba: () => ({ ent: [["us", "us"]], sal: [["bomba", "Bomba"]] }),
  piston: () => ({ ent: [["arriba", "fc"], ["abajo", "fc"], ["ir", "ir"]], sal: [["piston", "Pistón"]] }), spray: (q) => ({ ent: [["ir", "ir"], ...(q.ve ? [["cam", "cam", q.ve]] : [])], sal: q.usa.map((u, i) => ["u" + i, u.n]) }), horno: () => ({ ent: [["ir", "ir"], ["tem", "tem"]], sal: [["calor", "Relé"]] }),
  empuja: () => ({ ent: [["ir", "ir"], ["fuera", "fc"]], sal: [["piston", "Pistón"]] }), camara: (q) => ({ ent: [["ir", "ir"], ["cam", "cam", q.ve], ...(q.kg ? [["kg", "kg"]] : [])], sal: [["led", "LED"]] }),
  brazo: (q) => ({ ent: [...(q.mira || []).map((m, i) => ["m" + i, m.tipo, m.ve]), ["con", "con"]], sal: [["pinza", "Pinza"]], ord: { ir: { n: "ir al punto", f: "brazo.ir", p: Object.fromEntries(Object.keys(q.puntos).map((k) => [k, k])) } } }),
  carro: (q) => ({ ent: [["kg", "kg"]], sal: [["led", "LED"]], ord: { ir: { n: "ir a la estación", f: "carrito.ir", p: Object.fromEntries(Object.keys(q.est).map((k) => [k, k])) }, baja: { n: "bajar la carga", f: "carrito.descargar" } } }),
  grua: (q) => { const p = Object.fromEntries([...Array(q.pisos)].map((_, i) => [i + 1, String(i + 1)])); p.cuenta = "que dice el contador"; return { ent: [["ir", "ir"]], sal: [["led", "LED"]], ord: { mete: { n: "guardar en el piso", f: "grua.guardar", p }, saca: { n: "sacar del piso", f: "grua.sacar", p } } }; },
};
/* Los nombres llevan un número corrido en toda la planta («Infrarrojo 5»). nom trae los que puso el alumno: { "robot.sensor": "nombre" } */
export function defsDe(planta, nom = {}) {
  const P = PLANTAS[planta], cta = {}, D = {}; for (const [r, q] of Object.entries(P.robots)) {
    const F = FAB[q.tipo](q); let d = 2, a = 0, s = 8; const pon = (k, base) => { cta[base] = (cta[base] || 0) + 1; const def = `${base} ${cta[base]}`; return { n: nom[`${r}.${k}`] || def, def }; };
    D[r] = { nombre: q.nombre, ent: Object.fromEntries(F.ent.map(([k, tipo, op]) => [k, { pin: TIPOS[tipo].c ? d++ : "A" + a++, tipo, op, ...pon(k, TIPOS[tipo].n) }])), sal: Object.fromEntries(F.sal.map(([k, n]) => [k, { pin: s++, ...pon(k, n) }])), ord: F.ord || {}, av: P.avisos };
  } return D;
}
const CAL = {};
export class Linea {
  constructor(mi, progs, _c, defs) {
    const P = PLANTAS[mi.planta]; Object.assign(this, { linea: true, mi, P, D: defs || (CAL[mi.planta] ??= defsDe(mi.planta)), t: 0, piezas: [], cta: 0, entregadas: 0, fin: "", nota: "", alarmas: [], calma: 0, cables: [], sal: {}, est: {}, cor: {}, prog: {}, M: {}, buz: {}, pulso: {}, usado: {}, sale: 0, B: {}, malas: 0 });
    for (const [b, q] of Object.entries(P.bandas)) { this.B[b] = { ...q, id: b, v: 0, av: 0, va: 0, sig: 0 }; this.nace(this.B[b]); if (q.llena) for (let s = q.puesto; s < q.llena; s += q.puesto) this.nace(this.B[b], s); }
    mi.robots = Object.keys(P.robots); for (const r of mi.robots) {
      const q = P.robots[r], D = this.D[r]; this.sal[r] = Object.fromEntries(Object.keys(D.sal).map((k) => [k, 0])); this.est[r] = { b: null, cuenta: 0, timer: 0 }; this.buz[r] = {}; const m = (this.M[r] = { r, q, x: q.x, z: q.z, pos: 0, act: 0 });
      if (q.tipo === "brazo") { m.pts = Object.fromEntries(Object.entries(q.puntos).map(([k, l]) => { const [x, z] = this.donde(l); return [k, { l, x, z, a: (Math.atan2(z - q.z, x - q.x) * 180) / Math.PI, d: Math.hypot(x - q.x, z - q.z) }]; })); const i = m.pts[q.inicio || 1]; Object.assign(m, { a: i.a + (q.espera ?? 40), d: i.d, alt: 1, pt: null, pz: 0, lleva: null }); }
      if (q.tipo === "bomba") m.nivel = q.nivel; if (q.tipo === "valvula") m.ml = 0; if (q.tipo === "horno") m.tem = 24; if (q.tipo === "carro") { const [x, z] = q.est[q.inicio || 1]; Object.assign(m, { x, z, en: String(q.inicio || 1), carga: [], ang: 0 }); } if (q.tipo === "grua") Object.assign(m, { piso: Array(q.pisos + 1).fill(null), entra: [], alt: 0, lleva: null, lado: 0 });
      this.prog[r] = limpiarProg(progs[r], D); this.cor[r] = correr(D, this.est[r], this.prog[r], this.puente(r), DT);
    }
  }
  puente(r) { const m = this.M[r]; return { lee: (k) => this.lee(r, k), pone: (k, v) => { if (this.sal[r][k] !== v) { this.sal[r][k] = v; if (k === "valvula" && v) m.ml = 0; } }, avisa: (a) => { this.pulso[a] = this.t; for (const o in this.buz) if (o !== r) this.buz[o][a] = (this.buz[o][a] || 0) + 1; }, oye: (a) => (this.buz[r][a] ? (this.buz[r][a]--, true) : false), ordena: (o, v) => this[`${m.q.tipo}_${o}`](m, v) }; }
  /* ---------- Piezas ---------- */
  pieza(k, x = {}) { const q = { n: ++this.cta, k, val: "", kg: this.P.kg?.[k] || 1, h: {}, ...x }; this.piezas.push(q); return q; }
  nace(B, s = 0) { if (!B.da) return; const L = B.vals, i = B.sig++, x = { en: "banda", b: B.id, s, kg: B.kgs ? B.kgs[i % B.kgs.length] : undefined, val: L ? L[i % L.length] : "" }; if (B.defs) x.def = B.defs[i % B.defs.length]; if (x.kg === undefined) delete x.kg; this.pieza(B.da, x); }
  hay(b, s, j = JUNTO) { return this.piezas.find((p) => p.en === "banda" && p.b === b && Math.abs(p.s - s) <= j); }
  donde(l) { const L = this.P.lugares[l] || {}; if (L.b) return enBanda(this.P.bandas[L.b], L.s); if (L.carro) return this.P.robots[[].concat(L.carro)[0]].est[L.est]; return [L.x, L.z]; }
  aviso(tipo, texto) { this.alarmas.push({ t: this.t, tipo, texto }); if (tipo === "falla" && !this.fin) { this.fin = "falla"; this.nota = texto; } }
  falla(r, t) { this.aviso("falla", `${this.D[r].nombre}: ${t}`); this.culpa = r; }
  lee(r, k) {
    const m = this.M[r], q = m.q, t = this.D[r].ent[k].tipo, on = (b, s) => (this.hay(b, s, VE) ? 1 : 0); if (q.tipo === "banda") return on(q.b, q.ir[+k.slice(2)]);
    if (q.tipo === "brazo") { if (k === "con") return m.lleva && (m.pz > 0.9 || !this.sal[r].pinza) ? 1 : 0; const e = q.mira[+k[1]], L = this.P.lugares[e.l], p = L.b && this.hay(L.b, L.s, VE); return t === "ir" ? (p ? 1 : 0) : p ? p.val : "nada"; }
    if (q.tipo === "bomba") return Math.round((10 + (100 - m.nivel) * 0.9) * 10) / 10; if (k === "cau") return Math.round(m.ml); if (k === "tem") return Math.round(m.tem); if (q.tipo === "piston") { if (k === "arriba") return m.pos === 0 ? 1 : 0; if (k === "abajo") return m.pos === 1 ? 1 : 0; } if (k === "fuera") return m.pos === 1 ? 1 : 0;
    if (q.tipo === "grua") return m.entra.length ? 1 : 0; if (q.tipo === "carro") return m.carga.reduce((n, p) => n + p.kg, 0); if (t === "cam") return this.hay(q.b, q.s, VE)?.[q.dato || "val"] || "nada"; if (t === "kg") return this.hay(q.b, q.s, VE)?.kg || 0; return on(q.b, q.s);
  }
  /* ---------- Lugares: de dónde se toma y dónde se deja ---------- */
  toma(r, l) { const L = this.P.lugares[l]; if (L.da) return this.pieza(L.da); if (L.b) { const p = this.hay(L.b, L.s); return p && (!L.solo || L.solo === p.k) ? p : null; } return null; }
  deja(r, l, p) {
    const L = this.P.lugares[l], m = this.M[r], N = this.P.dice[p.k];
    if (L.carro) { const c = [].concat(L.carro).map((k) => this.M[k]).find((k) => k.en === L.est); if (!c) { p.en = "cae"; return this.falla(r, `soltó ${N}, pero no había ningún carrito esperando.`); } if (c.carga.length >= c.q.cabe) { p.en = "cae"; return this.falla(r, "ya no cabía nada más en el carrito."); } p.en = "carro"; p.c = c.r; c.carga.push(p); if (this.mi.cuentaCarga) { const mal = this.P.revisa(p, "camion"); if (mal) return this.falla(r, mal); p.o = ++this.entregadas; this.aviso("bien", `Caja en la paleta: ${this.entregadas} de ${this.mi.piezas}.`); } return; }
    if (L.b) {
      const q = this.hay(L.b, L.s, L.en ? JUNTO : 1); if (L.en) { if (!q || q.k !== L.en) { p.en = "cae"; return this.falla(r, `soltó ${N} y no había ${this.P.dice[L.en]} debajo.`); } const n = (q.h[p.k] || 0) + 1; if (n > L.cabe) { p.en = "cae"; return this.falla(r, `puso más de ${L.cabe}: ya no cabe.`); } if (q.h.tapa) { p.en = "cae"; return this.falla(r, "la caja ya estaba cerrada."); } const mal = this.P.dentro?.(p); if (mal) { p.en = "cae"; return this.falla(r, mal); } q.h[p.k] = n; p.en = "dentro"; return; }
      if (q) { p.en = "cae"; return this.falla(r, "soltó la carga encima de otra."); } Object.assign(p, { en: "banda", b: L.b, s: L.s }); return;
    } this.entrega(p, L, r, [L.x, L.z]);
  }
  entrega(p, L, r, xz) { const mal = this.P.revisa(p, L.fin); p.en = "sale"; p.t = this.t; p.fin = L.fin; if (xz) [p.x, p.z] = xz; if (mal) { p.en = "cae"; return this.falla(r, mal); } if (L.cuenta === 0) { this.malas++; return; } p.o = ++this.entregadas; this.aviso("bien", `${this.P.listo}: ${this.entregadas} de ${this.mi.piezas}.`); }
  /* ---------- Órdenes que tardan ---------- */
  *brazo_ir(m, n) {
    const p = m.pts[n]; m.act = 1; while (m.alt < 1) { m.alt = va(m.alt, 1, 2.6); yield; } m.pt = null; const g = giroA(m.a, p.a), d0 = m.d, a0 = m.a, T = Math.max(0.3, Math.abs(g) / 130, Math.abs(p.d - d0) / 3);
    for (let t = 0; t < T; t += DT) { const k = t / T, e = k * k * (3 - 2 * k); m.a = a0 + g * e; m.d = d0 + (p.d - d0) * e; yield; } m.a = p.a; m.d = p.d; m.pt = p.l; while (m.alt > 0) { m.alt = va(m.alt, 0, 2.6); yield; } m.act = 0;
  }
  *carro_ir(m, n) {
    const [x, z] = m.q.est[n], via = m.q.via, pasos = m.x === x && m.z === z ? [] : via === undefined ? [[x, z]] : [[m.x, via], [x, via], [x, z]]; m.act = 1; if (pasos.length) m.en = null;
    for (const [a, b] of pasos) while (m.x !== a || m.z !== b) { const d = Math.hypot(a - m.x, b - m.z), v = 2.6 * DT; if (d <= v) { m.x = a; m.z = b; } else { m.ang = Math.atan2(b - m.z, a - m.x); m.x += ((a - m.x) / d) * v; m.z += ((b - m.z) / d) * v; } yield; } m.en = String(n); m.act = 0;
  }
  *carro_baja(m) {
    const L = m.q.deja?.[m.en]; if (!L) return void this.aviso("ojo", `${this.D[m.r].nombre}: aquí no hay dónde bajar la carga.`); if (!m.carga.length) return void this.aviso("ojo", `${this.D[m.r].nombre}: no llevaba nada.`); m.act = 1; for (let t = 0; t < 0.8; t += DT) yield; const C = m.carga.splice(0); m.act = 0;
    if (L.grua) { const g = this.M[L.grua]; for (const p of C) { const mal = this.P.revisa(p, L.grua); if (mal) return this.falla(m.r, mal); if (g.entra.length >= 3) return this.falla(m.r, "la entrada de la grúa estaba llena."); p.en = "entra"; p.g = L.grua; g.entra.push(p); } } else if (L.completo && C.length < m.q.cabe) return this.falla(m.r, `salió con ${C.length} de ${m.q.cabe}: tenía que ir lleno.`); else for (const p of C) this.entrega(p, L, m.r);
  }
  *grua_va(m, n) { m.act = 1; while (m.alt !== n) { m.alt = va(m.alt, n, 1.7); yield; } for (let t = 0; t < 0.4; t += DT) yield; }
  *grua_mete(m, n) { n = +n; if (!(n >= 1 && n <= m.q.pisos)) return this.falla(m.r, `no existe el piso ${n}.`); const p = m.entra[0]; if (!p) return void this.aviso("ojo", `${this.D[m.r].nombre}: no había nada que guardar.`); yield* this.grua_va(m, 0); m.entra.shift(); p.en = "mano"; m.lleva = p; yield* this.grua_va(m, n); if (m.piso[n]) { p.en = "cae"; return this.falla(m.r, `el piso ${n} ya estaba ocupado.`); } m.piso[n] = p; p.en = "piso"; p.g = m.r; p.piso = n; m.lleva = null; m.act = 0; }
  *grua_saca(m, n) { n = +n; if (!(n >= 1 && n <= m.q.pisos)) return this.falla(m.r, `no existe el piso ${n}.`); yield* this.grua_va(m, n); const p = m.piso[n]; if (!p) return this.falla(m.r, `el piso ${n} estaba vacío.`); m.piso[n] = null; p.en = "mano"; m.lleva = p; yield* this.grua_va(m, 0); m.lleva = null; m.act = 0; const { b, s } = m.q.sale; if (this.hay(b, s, 1)) { p.en = "cae"; return this.falla(m.r, "dejó la caja encima de otra que pasaba."); } Object.assign(p, { en: "banda", b, s }); }
  /* ---------- La física de cada robot: pocas cuentas. Devuelve si algo se movió ---------- */
  fis(m) {
    const { q, r } = m, S = this.sal[r], T = q.tipo; if (T === "banda" || T === "camara" || T === "carro" || T === "grua") return m.act; const B = q.b && this.B[q.b], p = q.b && this.hay(q.b, q.s), corre = B?.v > 0;
    if (T === "brazo") {
      const a = m.pz; m.pz = va(m.pz, S.pinza, 5); if (a < 0.6 && m.pz >= 0.6 && !m.lleva && m.alt === 0 && m.pt) { const x = this.toma(r, m.pt); if (x) { x.en = "mano"; m.lleva = x; delete x.b; } else this.aviso("ojo", `${this.D[r].nombre}: la pinza se cerró y no había nada.`); } if (a > 0.4 && m.pz <= 0.4 && m.lleva) { const x = m.lleva; m.lleva = null; if (m.pt && m.alt === 0) this.deja(r, m.pt, x); else { x.en = "cae"; x.de = m; this.falla(r, `soltó ${this.P.dice[x.k]} en el aire.`); } }
      const L = m.pt && this.P.lugares[m.pt]; if (L?.b && m.alt < 0.5 && this.B[L.b].v > 0) this.falla(r, `la banda se movió con el brazo abajo y chocaron.`); return m.act || a !== m.pz;
    }
    if (T === "bomba") { if (S.bomba) m.nivel += 9 * DT; if (m.nivel >= 100) this.falla(r, "el tanque se llenó hasta el borde y se regó el agua."); return S.bomba; }
    if (T === "valvula") { if (!S.valvula) return 0; const t = this.M[q.tanque]; if (!p) return this.falla(r, "abrió la electroválvula sin una botella debajo y se regó el agua."), 1; if (corre) return this.falla(r, "la banda movió la botella mientras se llenaba."), 1; if (t.nivel <= 0) return 0; m.ml += 380 * DT; t.nivel = Math.max(0, t.nivel - 380 * DT * 0.016); p.h.agua = (p.h.agua || 0) + 380 * DT; if (p.h.agua > 560) this.falla(r, "la botella es de 500 ml y se desbordó."); return 1; }
    if (T === "horno") { m.tem = Math.max(24, m.tem + (S.calor ? 16 : -2.5) * DT); if (p) { if (m.tem > 105) this.falla(r, `llegó a ${Math.round(m.tem)} °C y la pintura se quemó.`); if (m.tem >= 60 && p.h.pinta) p.h.seco = (p.h.seco || 0) + DT; } if (m.tem > 140) this.falla(r, "pasó de 140 °C y se cortó la energía."); return S.calor || (p && m.tem >= 60 && (p.h.seco || 0) < 9); }
    if (T === "spray") { let n = 0; q.usa.forEach((u, i) => { if (!S["u" + i]) return; n = 1; if (!p) return; if (corre) return this.falla(r, "la banda se movió mientras trabajaba."); if (u.v) { if (p.h[q.pone] && p.h[q.pone] !== u.v) return this.falla(r, q.mezcla); p.h[q.pone] = u.v; } p.h[q.pone + "T"] = (p.h[q.pone + "T"] || 0) + DT; }); if (p?.h[q.pone + "T"] > 9 && q.maximo) this.falla(r, q.maximo); return n && (!p || p.h[q.pone + "T"] < 12); }
    if (T === "piston" || T === "empuja") {
      const a = m.pos; m.pos = va(m.pos, S.piston, T === "empuja" ? 4 : 2.2); if (T === "piston") { if (corre && m.pos > 0.5) return this.falla(r, "la banda se movió con el pistón abajo."), 1; if (a < 1 && m.pos === 1) { if (!p) this.aviso("ojo", `${this.D[r].nombre}: el pistón bajó y no había nada.`); else if (p.h.tapa) this.falla(r, "puso dos tapas."); else p.h.tapa = 1; } }
      else if (m.pos > 0.6) { const x = this.hay(q.b, q.s, 0.5); if (x) { x.sx = x.s; delete x.b; this.entrega(x, { fin: r }, r, enBanda(B, q.s)); } } return a !== m.pos;
    } return 0;
  }
  bandas() {
    let n = 0; for (const [r, q] of Object.entries(this.P.robots)) if (q.tipo === "banda") {
      const B = this.B[q.b]; if (!B.v) continue; const d = B.v * DT; B.av += d; const L = this.piezas.filter((p) => p.en === "banda" && p.b === B.id); for (const p of L) p.s += d; if (L.length) n = 1; if (B.da && (B.va += d) >= B.puesto) this.nace(B, (B.va -= B.puesto));
      for (const p of L) if (p.s > B.largo) { if (B.fin === "cae") { p.en = "cae"; this.falla(r, `${this.P.dice[p.k]} siguió de largo y se cayó de la banda.`); } else { delete p.b; this.entrega(p, { fin: B.fin }, r, enBanda(B, B.largo)); } }
    } return n;
  }
  paso() {
    if (this.fin) return; this.t += DT; let n = 0; for (const r in this.cor) { this.cor[r].next(); if (this.est[r].timer > 0) n = 1; if (this.fin) return; } for (const [r, q] of Object.entries(this.P.robots)) if (q.tipo === "banda") this.B[q.b].v = this.sal[r].motor ? VB : 0; for (const r in this.M) if (this.fis(this.M[r])) n = 1; if (this.fin) return; if (this.bandas()) n = 1; if (this.fin) return;
    const C = Object.values(this.M).filter((m) => m.q.tipo === "carro"); for (let i = 0; i < C.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(C[i].x - C[j].x, C[i].z - C[j].z) < 1.3) return this.falla(C[i].r, `chocó con ${this.D[C[j].r].nombre}. Solo uno puede entrar a la vez.`);
    if (this.entregadas >= this.mi.piezas) { this.fin = "gana"; this.nota = `La planta entregó ${this.entregadas} ${this.P.cosas} en ${Math.round(this.t)} segundos.`; return; }
    if (this.piezas.length > 90) this.piezas = this.piezas.filter((p) => p.en !== "dentro" && !(p.en === "sale" && this.t - p.t > 6));
    this.calma = n ? 0 : this.calma + DT; if (this.calma > 4) { const Q = Object.entries(this.est).filter(([, e]) => e.b && /^(hasta|oye)$/.test(e.b.t)), sin = Object.entries(this.est).filter(([, e]) => !e.b).map(([r]) => this.D[r].nombre); this.aviso("falla", `Todo se quedó quieto. ${Q.slice(0, 3).map(([r, e]) => `${this.D[r].nombre}: ${dice(this.D[r], e.b)}`).join(". ")}${Q.length > 3 ? ` y ${Q.length - 3} más esperando` : ""}${Q.length ? "." : ""}${sin.length ? `${Q.length ? " " : ""}Sin nada que hacer: ${sin.join(", ")}.` : ""}`); }
    else if (this.t >= this.mi.tiempo) this.aviso("falla", `Se acabó el tiempo con ${this.entregadas} de ${this.mi.piezas}. Mira en qué paso está cada robot y quién pierde tiempo.`);
  }
}
/* Una planta o un equipo: se usan igual */
export const crearSim = (mi, progs, defs) => (PLANTAS[mi.planta].equipo ? new (CLASE[mi.planta] || Equipo)(mi, progs, defs || recorta(CAL[mi.planta] ??= defsDe(mi.planta), mi)) : new Linea(mi, progs, null, defs));
export function corridaLinea(mi, progs) { const p = crearSim(mi, progs); while (!p.fin) p.paso(); return p; }
