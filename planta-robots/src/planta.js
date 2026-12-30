/* La planta: dos robots, cada uno con su Arduino y su programa, que corren a la vez y se avisan por cables. No dibuja nada.
   Un programa es { ini: [...], sig: [...] }: «al empezar» y «por siempre». Un cable va de una salida a una entrada: { de: "banda.s1", a: "brazo.e1" }. */
const AVISOS = { e: { e1: [4, "aviso 1 que llega"], e2: [5, "aviso 2 que llega"] }, s: { s1: [11, "aviso 1 que envío"], s2: [12, "aviso 2 que envío"] } };
export const ROBOTS = {
  banda: { nombre: "Banda", ent: { fin: [2, "pieza al final"], ini: [3, "pieza al inicio"], ...AVISOS.e }, sal: { motor: [9, "motor"], luz: [10, "luz"], ...AVISOS.s } },
  brazo: { nombre: "Brazo", ent: { quieto: [2, "brazo quieto"], tiene: [3, "pieza en la pinza"], ...AVISOS.e }, sal: { baja: [7, "bajar brazo"], pinza: [8, "cerrar pinza"], luz: [10, "luz"], ...AVISOS.s }, servo: [9, "servo de giro"] },
};
export const esCable = (k) => /^[es][12]$/.test(k);
/* tipo de bloque → qué trae cuando se pone. c y d son las listas de adentro */
export const BLOQUES = {
  pon: (r) => ({ t: "pon", p: Object.keys(ROBOTS[r].sal)[0], v: 1 }), apaga: (r) => ({ t: "pon", p: Object.keys(ROBOTS[r].sal)[0], v: 0 }), giro: () => ({ t: "giro", n: 0 }),
  hasta: (r) => ({ t: "hasta", s: Object.keys(ROBOTS[r].ent)[0], v: 1 }), espera: () => ({ t: "espera", n: 1 }), si: (r) => ({ t: "si", s: Object.keys(ROBOTS[r].ent)[0], v: 1, c: [], d: [] }), rep: () => ({ t: "rep", n: 3, c: [] }),
  suma: () => ({ t: "suma", n: 1 }), cero: () => ({ t: "cero", n: 0 }),
};
const num = (x, a, b, d) => { const n = Number(x); return Number.isFinite(n) ? Math.min(b, Math.max(a, Math.round(n * 100) / 100)) : d; };
/* Lo que llega guardado puede venir dañado: solo pasa lo que existe */
export function limpiarProg(p, r) {
  const R = ROBOTS[r]; let total = 0;
  const cond = (b) => (b.s === "cuenta" ? { s: "cuenta", n: num(b.n, 0, 999, 3) } : { s: Object.hasOwn(R.ent, b.s) ? b.s : Object.keys(R.ent)[0], v: b.v ? 1 : 0 });
  const lista = (l, h) => (Array.isArray(l) && h < 7 ? l : []).flatMap((b) => {
    if (!b || typeof b !== "object" || ++total > 300) return [];
    if (b.t === "pon") return Object.hasOwn(R.sal, b.p) ? [{ t: "pon", p: b.p, v: b.v ? 1 : 0 }] : []; if (b.t === "giro") return R.servo ? [{ t: "giro", n: Math.round(num(b.n, 0, 180, 0)) }] : [];
    if (b.t === "hasta") return [{ t: "hasta", ...cond(b) }]; if (b.t === "espera") return [{ t: "espera", n: num(b.n, 0, 60, 1) }]; if (b.t === "suma" || b.t === "cero") return [{ t: b.t, n: Math.round(num(b.n, -99, 999, 0)) }];
    if (b.t === "si") return [{ t: "si", ...cond(b), c: lista(b.c, h + 1), d: lista(b.d, h + 1) }]; if (b.t === "rep") return [{ t: "rep", n: Math.round(num(b.n, 0, 99, 3)), c: lista(b.c, h + 1) }]; return [];
  });
  p = p && typeof p === "object" ? p : {}; return { ini: lista(p.ini, 0), sig: lista(p.sig, 0) };
}
/* Un cable sale de una salida de aviso de un robot y entra al otro. A cada entrada llega uno solo */
export function limpiarCables(L) {
  const M = new Map(); for (const c of Array.isArray(L) ? L : []) { const [r, s] = String(c?.de).split("."), [q, e] = String(c?.a).split("."); if (r !== q && Object.hasOwn(ROBOTS, r) && Object.hasOwn(ROBOTS, q) && /^s[12]$/.test(s) && /^e[12]$/.test(e)) M.set(c.a, { de: c.de, a: c.a }); } return [...M.values()];
}
export const cuantos = (l) => l.reduce((n, b) => n + 1 + cuantos(b.c || []) + cuantos(b.d || []), 0);
export const dice = (r, b) => { const R = ROBOTS[r], est = (v) => (v ? "encendida" : "apagada"), q = b.s === "cuenta" ? `contador ≥ ${b.n}` : R.ent[b.s] && `la entrada «${R.ent[b.s][1]}» esté ${est(b.v)}`;
  return b.t === "hasta" ? `esperar hasta que ${q}` : b.t === "espera" ? `esperar ${String(b.n).replace(".", ",")} s` : b.t === "pon" ? `${b.v ? "encender" : "apagar"} ${R.sal[b.p][1]}` : b.t === "giro" ? `girar brazo a ${b.n}°` : ""; };

/* ---------- El mundo. Centímetros no: una unidad es el ancho de una pieza y media ---------- */
export const M = { x0: -5.2, xf: 0, borde: 0.95, vb: 1.5, hueco: 2.7, giro: 110, alt: 2.4, pin: 4, DT: 0.01 };
export class Planta {
  constructor(mision, progs, cables) {
    Object.assign(this, { mi: mision, t: 0, v: 0, avance: 0, giro: 90, metaG: 90, alt: 1, pinza: 0, lleva: null, piezas: [], sale: 0, entregadas: 0, fin: "", nota: "", alarmas: [], calma: 0, bien: 0, ultima: "" });
    this.cables = limpiarCables(cables); this.sal = {}; this.est = {}; this.cor = {}; this.prog = {};
    for (const r of mision.robots) { this.sal[r] = Object.fromEntries(Object.keys(ROBOTS[r].sal).map((k) => [k, 0])); this.est[r] = { b: null, cuenta: 0, timer: 0 }; this.prog[r] = limpiarProg(progs[r], r); this.cor[r] = this.corre(r, this.prog[r]); }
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
  cumple(r, b) { return b.s === "cuenta" ? this.est[r].cuenta >= b.n : this.lee(r, b.s) === b.v; }
  /* Un programa es un generador: cada «yield» deja pasar un instante. Así los dos avanzan a la par */
  *corre(r, p) {
    const E = this.est[r], yo = this;
    function* lista(l) {
      for (const b of l) {
        E.b = b;
        if (b.t === "pon") { if (yo.sal[r][b.p] !== b.v) { yo.sal[r][b.p] = b.v; yo.calma = 0; } } else if (b.t === "giro") yo.metaG = b.n;
        else if (b.t === "hasta") while (!yo.cumple(r, b)) yield; else if (b.t === "espera") { E.timer = b.n; while (E.timer > 1e-9) { yield; E.timer -= M.DT; } E.timer = 0; }
        else if (b.t === "suma") E.cuenta += b.n; else if (b.t === "cero") E.cuenta = b.n; else if (b.t === "si") yield* lista(yo.cumple(r, b) ? b.c : b.d); else if (b.t === "rep") for (let i = 0; i < b.n; i++) { yield* lista(b.c); yield; }
      }
    }
    yield* lista(p.ini); if (!p.sig.length) { E.b = null; return; } for (;;) { yield* lista(p.sig); yield; }
  }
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
    if (this.v) for (const q of L) { q.x += this.v * h; if (q.x > M.borde) { q.e = "cae"; this.aviso("falla", "La pieza siguió de largo y se cayó de la banda. ¿Qué sensor avisa que ya llegó al final?"); } }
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
    if (this.calma > 4) { const Q = E.map(([r, e]) => `${ROBOTS[r].nombre}: ${e.b?.t === "hasta" ? dice(r, e.b) : "terminó o no tiene programa"}`); this.aviso("falla", `Todo se quedó quieto. ${Q.join(". ")}. Mira quién tenía que avisar.`); }
    else if (this.t >= m.tiempo) this.aviso("falla", m.lento && this.entregadas ? `Se acabó el tiempo con ${this.entregadas} de ${m.piezas} piezas. ${m.lento}` : "Se acabó el tiempo. Mira en qué paso está cada robot.");
  }
}
export function corridaEntera(mi, progs, cables) { const p = new Planta(mi, progs, cables); while (!p.fin) p.paso(); return p; }

/* ---------- Código Arduino de cada robot ---------- */
const NOMP = { fin: "PIEZA_FINAL", ini: "PIEZA_INICIO", e1: "AVISO_LLEGA_1", e2: "AVISO_LLEGA_2", motor: "MOTOR", luz: "LUZ", s1: "AVISO_ENVIO_1", s2: "AVISO_ENVIO_2", quieto: "BRAZO_QUIETO", tiene: "PIEZA_EN_PINZA", baja: "BAJAR_BRAZO", pinza: "CERRAR_PINZA" };
export function codigoDe(r, p) {
  const R = ROBOTS[r], todo = JSON.stringify(p), L = [`// Arduino de: ${R.nombre}`], usa = (k) => todo.includes(`"${k}"`), ent = Object.keys(R.ent).filter(usa), sal = Object.keys(R.sal).filter(usa), giro = todo.includes('"giro"'), cuenta = /"(suma|cero|cuenta)"/.test(todo); let v = 0;
  const cond = (b, no) => (b.s === "cuenta" ? `contador ${no ? "<" : ">="} ${b.n}` : `digitalRead(${NOMP[b.s]}) == ${(no ? !b.v : b.v) ? "HIGH" : "LOW"}`);
  const lin = (l, s) => l.flatMap((b) => {
    if (b.t === "pon") return [`${s}digitalWrite(${NOMP[b.p]}, ${b.v ? "HIGH" : "LOW"});`]; if (b.t === "giro") return [`${s}giro.write(${b.n});`]; if (b.t === "espera") return [`${s}delay(${Math.round(b.n * 1000)});`]; if (b.t === "suma") return [`${s}contador += ${b.n};`]; if (b.t === "cero") return [`${s}contador = ${b.n};`];
    if (b.t === "hasta") return [`${s}while (${cond(b, true)}) { }  // espera`]; if (b.t === "si") return [`${s}if (${cond(b)}) {`, ...lin(b.c, s + "  "), ...(b.d.length ? [`${s}} else {`, ...lin(b.d, s + "  ")] : []), s + "}"]; const i = "i" + ++v; return [`${s}for (int ${i} = 0; ${i} < ${b.n}; ${i}++) {`, ...lin(b.c, s + "  "), s + "}"];
  });
  if (giro) L.push("#include <Servo.h>", "Servo giro;"); for (const k of [...ent, ...sal]) L.push(`const int ${NOMP[k]} = ${(R.ent[k] || R.sal[k])[0]};`); if (cuenta) L.push("int contador = 0;");
  L.push("", "void setup() {", ...ent.map((k) => `  pinMode(${NOMP[k]}, INPUT);`), ...sal.map((k) => `  pinMode(${NOMP[k]}, OUTPUT);`), ...(giro ? [`  giro.attach(${R.servo[0]});`] : []), ...lin(p.ini, "  "), "}", "", "void loop() {", ...lin(p.sig, "  "), "}"); return L.join("\n");
}
