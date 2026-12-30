/* La planta: dos robots, cada uno con su Arduino y su programa, que corren a la vez y se avisan por cables. No dibuja nada.
   Un programa es { ini: [...], sig: [...] }: «al empezar» y «por siempre». Un cable va de una salida a una entrada: { de: "banda.s1", a: "brazo.e1" }. */
import { limpiarProg, dice, cumple, correr } from "./lenguaje.js";
const e = (pin, tipo, n) => ({ pin, tipo, n }), cabE = { e1: e(4, "cab", "Entrada 1"), e2: e(5, "cab", "Entrada 2") }, cabS = { s1: { pin: 11, n: "Salida 1" }, s2: { pin: 12, n: "Salida 2" } };
/* Los nombres dicen qué aparato es, no qué significa: el alumno mira la planta, lo encuentra y si quiere le pone nombre */
export const ROBOTS = {
  banda: { nombre: "Banda", ent: { ini: e(3, "ir", "Infrarrojo 1"), fin: e(2, "ir", "Infrarrojo 2"), ...cabE }, sal: { motor: { pin: 9, n: "Motor 1" }, luz: { pin: 10, n: "LED 1" }, ...cabS }, ord: {} },
  brazo: { nombre: "Brazo", ent: { quieto: e(2, "pos", "En posición 1"), tiene: e(3, "con", "Contacto 1"), ...cabE }, sal: { baja: { pin: 7, n: "Pistón 1" }, pinza: { pin: 8, n: "Pinza 1" }, luz: { pin: 10, n: "LED 2" }, ...cabS }, ord: {}, servo: 9 },
};
export const esCable = (k) => /^[es][12]$/.test(k);
/* Un cable sale de una salida de aviso de un robot y entra al otro. A cada entrada llega uno solo */
export function limpiarCables(L) {
  const M = new Map(); for (const c of Array.isArray(L) ? L : []) { const [r, s] = String(c?.de).split("."), [q, e] = String(c?.a).split("."); if (r !== q && Object.hasOwn(ROBOTS, r) && Object.hasOwn(ROBOTS, q) && /^s[12]$/.test(s) && /^e[12]$/.test(e)) M.set(c.a, { de: c.de, a: c.a }); } return [...M.values()];
}

/* ---------- El mundo. Centímetros no: una unidad es el ancho de una pieza y media ---------- */
export const M = { x0: -5.2, xf: 0, borde: 0.95, vb: 1.5, hueco: 2.7, giro: 110, alt: 2.4, pin: 4, DT: 0.01 };
export class Planta {
  constructor(mision, progs, cables, defs = ROBOTS) {
    this.D = defs;
    Object.assign(this, { mi: mision, t: 0, v: 0, avance: 0, giro: 90, metaG: 90, alt: 1, pinza: 0, lleva: null, piezas: [], sale: 0, entregadas: 0, fin: "", nota: "", alarmas: [], calma: 0, bien: 0, ultima: "" });
    this.cables = limpiarCables(cables); this.sal = {}; this.est = {}; this.cor = {}; this.prog = {};
    for (const r of mision.robots) { this.sal[r] = Object.fromEntries(Object.keys(ROBOTS[r].sal).map((k) => [k, 0])); this.est[r] = { b: null, cuenta: 0, timer: 0 }; this.prog[r] = limpiarProg(progs[r], ROBOTS[r]); this.cor[r] = this.corre(r, this.prog[r]); }
    if (mision.puesta) { this.piezas.push({ x: 0.04, y: 0, e: "banda", n: 1, peso: 1 }); this.sale = 1; }
  }
  aviso(tipo, texto) { this.alarmas.push({ t: this.t, tipo, texto }); if (tipo === "falla") this.acaba("falla", texto); }
  acaba(f, nota) { if (!this.fin) { this.fin = f; this.nota = nota; } }
  /* Lo que lee cada pin de entrada ahora mismo */
  lee(r, k) {
    if (esCable(k)) return this.cables.some((c) => c.a === `${r}.${k}` && this.sal[c.de.split(".")[0]]?.[c.de.split(".")[1]]) ? 1 : 0; const hay = (a, b) => (this.piezas.some((p) => p.e === "banda" && p.x > a && p.x < b) ? 1 : 0);
    if (k === "fin") return hay(-0.25, 0.4) || (this.lleva && this.alt < 0.12 && Math.abs(this.giro) < 6) ? 1 : 0; if (k === "ini") return hay(M.x0 - 0.3, M.x0 + 0.6);
    if (k === "quieto") return this.giro === this.metaG && this.alt === (this.sal.brazo.baja ? 0 : 1) && this.pinza === this.sal.brazo.pinza ? 1 : 0; return this.lleva ? 1 : 0;
  }
  corre(r, p) { return correr(ROBOTS[r], this.est[r], p, { lee: (k) => this.lee(r, k), gira: (n) => (this.metaG = n), pone: (k, v) => { if (this.sal[r][k] !== v) { this.sal[r][k] = v; this.calma = 0; } } }, M.DT); }
  paso() {
    if (this.fin) return; const h = M.DT; this.t += h; for (const r in this.cor) this.cor[r].next(); const B = this.sal.banda, A = this.sal.brazo, va = (x, m, v) => (Math.abs(m - x) <= v * h ? m : x + Math.sign(m - x) * v * h);
    let mueve = false;
    if (B) { this.v += ((B.motor ? M.vb : 0) - this.v) * Math.min(1, h / 0.06); if (this.v < 0.01 && !B.motor) this.v = 0; this.avance += this.v * h; }
    if (A) {
      const g = va(this.giro, this.metaG, M.giro), a = va(this.alt, A.baja ? 0 : 1, M.alt * (this.lleva && !A.baja ? this.lleva.peso : 1)), p = va(this.pinza, A.pinza, M.pin); mueve = g !== this.giro || a !== this.alt || p !== this.pinza;
      if (g !== this.giro && this.alt < 0.6) this.aviso("falla", "El brazo giró estando abajo y golpeó todo. Primero sube, espera a que esté quieto y después gira.");
      const antes = this.pinza; this.giro = g; this.alt = a; this.pinza = p; if (antes < 0.6 && p >= 0.6) this.agarra(); if (antes > 0.4 && p <= 0.4) this.suelta();
      if (this.v > 0.12 && this.alt < 0.6 && Math.abs(this.giro) < 12 && (this.lleva || this.piezas.some((q) => q.e === "banda" && Math.abs(q.x) < 1.1))) this.aviso("falla", "La banda se movió con el brazo todavía abajo y chocaron. La banda tiene que esperar a que el brazo salga.");
      if (this.lleva) Object.assign(this.lleva, { g: this.giro, alt: this.alt });
    }
    /* piezas: salen del tubo, van con la banda y se caen si nadie la detiene */
    const L = this.piezas.filter((q) => q.e === "banda"), ult = this.piezas.at(-1); if (B && this.sale < this.mi.piezas && (!ult || ult.e !== "banda" || ult.x > M.x0 + M.hueco)) { this.sale++; this.piezas.push({ x: M.x0, y: 0, e: "banda", n: this.sale, peso: this.mi.pesos?.[this.sale - 1] ?? 1 }); }
    if (this.v) for (const q of L) { q.x += this.v * h; if (q.x > M.borde) { q.e = "cae"; this.aviso("falla", "La pieza siguió de largo y se cayó de la banda. Mira la planta: ¿qué sensor la ve llegar al final?"); } }
    for (const q of this.piezas) if (q.e === "sale") q.sx = Math.min(9, q.sx + 1.8 * h); /* la mesa de rodillos las lleva a la caja */
    this.revisa(mueve, h);
  }
  agarra() { const q = this.piezas.find((p) => p.e === "banda" && Math.abs(p.x) < 0.42); if (this.alt < 0.1 && Math.abs(this.giro) < 5 && q && !this.lleva) { q.e = "lleva"; this.lleva = q; this.aviso("bien", `El brazo agarró la pieza ${q.n}.`); } else if (!this.lleva) this.aviso("ojo", "La pinza se cerró, pero no había ninguna pieza ahí."); }
  suelta() {
    const q = this.lleva; if (!q) return; this.lleva = null; if (Math.abs(this.giro) < 5 && this.alt < 0.1) { q.e = "banda"; q.x = 0; return void this.aviso("ojo", "El brazo dejó la pieza otra vez en la banda."); }
    q.e = "cae"; if (Math.abs(this.giro - 90) > 5) return this.aviso("falla", "El brazo soltó la pieza fuera de la salida. La mesa de salida está a 90 grados."); if (this.alt > 0.1) return this.aviso("falla", "El brazo soltó la pieza desde arriba y se rompió. Bájalo antes de abrir la pinza.");
    q.e = "sale"; q.sx = 2.6; q.k = ++this.entregadas; this.aviso("bien", `Pieza ${q.n} entregada.`);
  }
  revisa(mueve, h) {
    const m = this.mi, E = Object.entries(this.est); if (this.fin) return;
    if (m.meta === "parar") { const ok = this.lee("banda", "fin") && !this.v && this.sal.banda.luz; this.bien = ok ? this.bien + h : 0; if (this.bien > 1.2) return this.acaba("gana", "La banda se detuvo justo con la pieza al final y encendió su luz."); }
    else if (m.piezas && this.entregadas >= m.piezas && this.alt === 1) return this.acaba("gana", `${this.entregadas === 1 ? "La pieza llegó" : `Las ${this.entregadas} piezas llegaron`} a la salida en ${Math.round(this.t)} segundos.`);
    /* todos esperan algo que no va a pasar: se dice qué espera cada uno */
    const reloj = E.some(([, e]) => e.timer > 0); this.calma = mueve || this.v || reloj ? 0 : this.calma + h;
    if (this.calma > 4) { const Q = E.map(([r, e]) => `${this.D[r].nombre}: ${e.b?.t === "hasta" ? dice(this.D[r], e.b) : "terminó o no tiene programa"}`); this.aviso("falla", `Todo se quedó quieto. ${Q.join(". ")}. Mira quién tenía que avisar.`); }
    else if (this.t >= m.tiempo) this.aviso("falla", m.lento && this.entregadas ? `Se acabó el tiempo con ${this.entregadas} de ${m.piezas} piezas. ${m.lento}` : "Se acabó el tiempo. Mira en qué paso está cada robot.");
  }
}
export function corridaEntera(mi, progs, cables) { const p = new Planta(mi, progs, cables); while (!p.fin) p.paso(); return p; }

