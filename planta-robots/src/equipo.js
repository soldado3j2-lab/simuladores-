/* El motor de los equipos: robots muy distintos que se mueven por un terreno y se ayudan. No dibuja nada.
   Se usa igual que Linea (linea.js). Cada aviso lleva el lugar desde donde se mandó: el que lo recibe puede ir ahí. */
import { limpiarProg, dice, correr } from "./lenguaje.js"; import { PLANTAS } from "./plantas.js";
export const DT = 0.02, va = (x, m, v) => (Math.abs(m - x) <= v * DT ? m : x + Math.sign(m - x) * v * DT);
export class Equipo {
  constructor(mi, progs, defs) {
    const P = PLANTAS[mi.planta]; Object.assign(this, { linea: true, equipo: true, mi, P, D: defs, t: 0, piezas: [], entregadas: 0, fin: "", nota: "", alarmas: [], calma: 0, cables: [], sal: {}, est: {}, cor: {}, prog: {}, M: {}, buz: {}, pulso: {} });
    const mapa = mi.mapa || P.mapa; let k = 0; this.S = P.lugares.map(([x, z], i) => { const v = mapa[i], s = { n: i + 1, x, z, val: v, gas: 0, viga: 0, baliza: 0, agua: 0 }; if (this.zona) this.zona(s, v); else if (v === "persona") { const [gas, tem, kg] = (mi.gente || P.gente)[k++]; s.gas = gas; s.per = { n: k, s, tem, kg, en: "dentro", aten: 0, manta: 0, x: x + 0.5, z: z + 0.3 }; this.piezas.push(s.per); } return s; });
    mi.robots = mi.usa || Object.keys(P.robots); for (const r of mi.robots) { const q = P.robots[r], D = this.D[r]; this.sal[r] = Object.fromEntries(Object.keys(D.sal).map((s) => [s, 0])); this.est[r] = { b: null, cuenta: 0, timer: 0 }; this.buz[r] = {}; this.M[r] = { r, q, x: q.base[0], z: q.base[1], ang: q.mira ?? 0, en: 0, act: 0, pos: 0, dentro: 0, lleva: null, dato: null, av: 0 }; this.inicia?.(this.M[r]); this.prog[r] = limpiarProg(progs[r], D); this.cor[r] = correr(D, this.est[r], this.prog[r], this.puente(r), DT); }
  }
  puente(r) { const m = this.M[r]; return { lee: (k) => this.lee(r, k), pone: (k, v) => { this.sal[r][k] = v; }, avisa: (a) => { this.pulso[a] = this.t; if (a === "persona" && r === "dron") { const s = this.S[m.en - 1]; if (!s || s.val !== "persona") return this.falla(r, `avisó que encontró a una persona${m.en ? ` en el lugar ${m.en}` : ""}, pero ahí no hay nadie.`); s.avisada = 1; } this.alAvisar?.(m, a); if (this.fin === "falla") return; for (const o in this.buz) if (o !== r) (this.buz[o][a] ||= []).push(m.en); }, oye: (a) => { const l = this.buz[r][a]; if (!l?.length) return false; m.dato = l.shift(); return true; }, ordena: (o, v) => this["o_" + o](m, v) }; }
  aviso(tipo, texto) { this.alarmas.push({ t: this.t, tipo, texto }); if (tipo === "falla" && !this.fin) { this.fin = "falla"; this.nota = texto; } }
  falla(r, t) { this.culpa ||= r; this.aviso("falla", `${this.D[r].nombre}: ${t}`); }
  ojo(m, t) { this.aviso("ojo", `${this.D[m.r].nombre}: ${t}`); }
  lee(r, k) {
    const m = this.M[r], s = this.S[m.en - 1], p = s?.per; switch (k) {
      case "cam": return s ? s.val : "nada"; case "gas": return Math.round(s ? s.gas : 0); case "arriba": return m.pos === 1 ? 1 : 0; case "abajo": return m.pos === 0 ? 1 : 0;
      case "con": return m.lleva ? 1 : 0; case "tem": return p?.en === "fuera" ? p.tem : 20; case "kg": return m.lleva && m.pos === 1 ? m.lleva.kg : 0;
    } return 0;
  }
  /* ---------- Órdenes que tardan ---------- */
  *anda(m, x, z) { for (;;) { const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz), v = m.q.vel * DT; if (d <= v) { m.x = x; m.z = z; m.av += d; yield; return; } m.ang = Math.atan2(dz, dx); m.x += (dx / d) * v; m.z += (dz / d) * v; m.av += v; yield; } }
  *o_ir(m, v) {
    if (v === "aviso") { if (m.dato === null) return this.falla(m.r, "todavía no le llega ningún aviso y no sabe a qué lugar ir."); v = m.dato; } const n = v === "base" ? 0 : +v, r = m.r, s = this.S[m.en - 1]; if (!(n >= 0 && n <= this.S.length)) return this.falla(r, `no existe el lugar ${n}.`);
    const mal = n !== m.en && this.alIr?.(m, s); if (mal) return this.falla(r, mal);
    if (r === "dron" && s) { if (s.val === "fuego") return this.falla(r, `se fue y dejó el fuego encendido en el lugar ${s.n}.`); if (s.val === "persona" && !s.avisada) return this.falla(r, `pasó sobre una persona en el lugar ${s.n} y no avisó.`); }
    if (r === "toro" && m.pos > 0) return this.falla(r, "se movió con la viga levantada y se le cayó."); if (r === "serpiente" && m.dentro) return this.falla(r, "quiso irse sin salir de los escombros."); if (r === "serpiente" && m.lleva) return this.falla(r, "se fue arrastrando a la persona. Primero hay que soltarla.");
    if (n === m.en) return; const [x, z] = n ? [this.S[n - 1].x + m.q.sitio[0], this.S[n - 1].z + m.q.sitio[1]] : m.q.base; m.act = 1; const de = m.en; m.en = 0;
    if (m.q.vuela) yield* this.anda(m, x, z); else { const P = this.P, c = m.q.carril, pas = (q) => (q ? this.S[q - 1].z + P.pasillo : null), a = pas(de), b = pas(n), X = P.cruce + c; if (a !== null) yield* this.anda(m, m.x, a + c); if (a !== b) { yield* this.anda(m, X, m.z); yield* this.anda(m, X, b === null ? z : b + c); } if (b !== null) yield* this.anda(m, x, b + c); yield* this.anda(m, x, z); }
    m.ang = n ? m.q.mira ?? m.ang : m.ang; m.en = n; m.act = 0;
  }
  *o_baliza(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "dejó la baliza donde no hay escombros."); m.act = 1; for (let t = 0; t < 0.8; t += DT) yield; s.baliza = 1; m.act = 0; }
  *o_entra(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "aquí no hay escombros donde entrar."); if (m.dentro) return; if (s.viga < 1) return this.falla(m.r, "la viga todavía estaba abajo y no pudo entrar."); m.act = 1; while (m.dentro < 1) { m.dentro = va(m.dentro, 1, 0.5); m.av += 0.9 * DT; yield; } m.act = 0; }
  *o_sale(m) { if (!m.dentro) return void this.ojo(m, "ya estaba afuera."); m.act = 1; while (m.dentro > 0) { m.dentro = va(m.dentro, 0, 0.45); m.av -= 0.9 * DT; yield; } m.act = 0; if (m.lleva) { m.lleva.en = "arrastre"; } else if (this.S[m.en - 1].per?.en === "dentro") this.ojo(m, "salió sin la persona. ¿Prendió la correa?"); }
  /* ---------- Lo que hace cada robot con lo que tiene prendido ---------- */
  fis(m, r) {
    const S = this.sal[r], s = this.S[m.en - 1], p = s?.per; let n = m.act;
    if (r === "dron") { if (S.agua) { n = 1; if (s?.val === "persona") this.falla(r, "le echó agua a la persona. El agua es para el fuego."); else if (s?.val === "fuego" && (s.agua += DT) > 1.6) s.val = "nada"; else if (!s || s.val === "nada") n = m.act; } }
    if (r === "perro" && S.vent && s?.gas > 0) { s.gas = Math.max(0, s.gas - 130 * DT); n = 1; }
    if (r === "toro") { const a = m.pos; if (S.gato && !a && s) { if (s.gas > 200) return this.falla(r, `encendió el gato con ${Math.round(s.gas)} ppm de gas y saltó una chispa.`), 1; if (!s.baliza) return this.falla(r, "no encontró la baliza y no supo qué viga levantar."), 1; } m.pos = va(a, S.gato && s ? 1 : 0, 0.6); if (s) s.viga = m.pos; if (a !== m.pos) n = 1; const c = this.M.serpiente; if (s && a === 1 && m.pos < 1 && c.en === m.en && c.dentro) this.falla(r, "bajó la viga con la serpiente adentro."); }
    if (r === "serpiente") { if (S.correa && !m.lleva && m.dentro === 1 && p?.en === "dentro") { m.lleva = p; p.en = "serpiente"; } if (!S.correa && m.lleva) { const q = m.lleva; m.lleva = null; if (m.dentro) q.en = "dentro"; else { q.en = "fuera"; q.x = q.s.x + 0.5; q.z = q.s.z + 1.95; } } }
    if (r === "doc" && (S.manta || S.suero)) { if (p?.en === "fuera" && !p.aten) { const frio = p.tem < 35, bien = frio ? S.manta && !S.suero : S.suero && !S.manta; if (!bien) return this.falla(r, `la persona tenía ${String(p.tem).replace(".", ",")} °C. ${frio ? "Con menos de 35 °C necesita la manta." : "Con 35 °C o más necesita suero."}`), 1; if ((p.cura = (p.cura || 0) + DT) >= 1) { p.aten = 1; p.manta = S.manta; } n = 1; } }
    if (r === "camilla") {
      const a = m.pos; m.pos = va(a, S.plat, 1.2); if (a !== m.pos) n = 1; if (S.plat && !m.lleva && m.pos === 1 && a < 1) { if (p && /^(fuera|arrastre)$/.test(p.en)) { if (p.en === "arrastre") this.falla(r, "la serpiente todavía tenía sujeta a la persona."); else if (!p.aten) this.falla(r, "se la llevó antes de que la atendieran."); else { m.lleva = p; p.en = "camilla"; } } else this.ojo(m, "la plataforma subió vacía."); }
      if (!S.plat && m.lleva && a > 0) { if (m.en || Math.hypot(m.x - m.q.base[0], m.z - m.q.base[1]) > 0.1) return this.falla(r, "bajó a la persona lejos de la carpa."), 1; if (!m.pos) { const q = m.lleva; m.lleva = null; q.en = "salva"; q.o = ++this.entregadas; this.aviso("bien", `${this.P.listo}: ${this.entregadas} de ${this.mi.piezas}.`); } }
    } return n;
  }
  paso() {
    if (this.fin) return; this.t += DT; let n = 0; for (const r in this.cor) { this.cor[r].next(); if (this.est[r].timer > 0) n = 1; if (this.fin) return; } for (const r in this.M) if (this.fis(this.M[r], r)) n = 1; if (this.fin) return;
    if (this.entregadas >= this.mi.piezas) { const f = this.S.find((s) => s.val === "fuego"); if (f) return this.falla("dron", `el fuego del lugar ${f.n} sigue encendido.`); this.fin = "gana"; this.nota = this.frase ? `${this.frase()} en ${Math.round(this.t)} segundos.` : `El equipo rescató a ${this.entregadas} ${this.entregadas > 1 ? "personas" : "persona"} en ${Math.round(this.t)} segundos.`; return; }
    this.calma = n ? 0 : this.calma + DT; if (this.calma > 4) { const Q = Object.entries(this.est).filter(([, e]) => e.b && /^(hasta|oye)$/.test(e.b.t)), sin = Object.entries(this.est).filter(([, e]) => !e.b).map(([r]) => this.D[r].nombre); this.aviso("falla", `${Object.keys(this.est).length > 1 ? "Todo el equipo" : "El robot"} se quedó quieto. ${Q.slice(0, 3).map(([r, e]) => `${this.D[r].nombre}: ${dice(this.D[r], e.b)}`).join(". ")}${Q.length > 3 ? ` y ${Q.length - 3} más esperando` : ""}${Q.length ? "." : ""}${sin.length ? `${Q.length ? " " : ""}Sin nada que hacer: ${sin.join(", ")}.` : ""}${Q.length || sin.length ? "" : "Su programa da vueltas, pero nada cambia."}`); }
    else if (this.t >= this.mi.tiempo) this.aviso("falla", `Se acabó el tiempo con ${this.entregadas} de ${this.mi.piezas}. Mira quién se queda esperando más.`);
  }
}
