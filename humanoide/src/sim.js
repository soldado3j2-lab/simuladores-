/* Una corrida: el programa mueve los servos, el cuerpo se acomoda, y el reto mira qué pasó. No sabe nada de la pantalla. */
import { correr, DT, NOMBRE } from "./lenguaje.js";
export { DT };
export class Sim {
  constructor(reto, prog, poses, azar = Math.random) {
    const R = reto.robot; this.S = R.S; this.c = R.cuerpo(); this.pose = R.inicio(); this.cosas = []; this.va = 0; this.poses = poses; this.azar = azar; this.t = 0; this.en = null; this.fin = null; this.nota = ""; this.fuera = 0; this.quieto = 0; this.sen = { dis: 200, caj: 0, son: 0, col: 0, hum: 0 }; this.eventos = [];
    this.reto = reto; this.prog = prog; this.metas = (reto.metas || []).map(([n, no]) => ({ n, no, ok: false, v: "" })); reto.inicia?.(this); this.g = correr(prog, this);
  }
  mide(s) { return this.sen[s]; }
  acabar(como, nota) { if (!this.fin) { this.fin = como; this.nota = nota; } }
  avanzar() {
    if (this.fin) return; this.t += DT; const r = this.g.next(); this.c.poner(this.pose);
    this.fuera = this.c.margen < 0 ? this.fuera + DT : 0; if (this.fuera > 0.12) { this.cae = this.c.borde; return this.acabar("cae", this.c.toca.D && this.c.toca.I ? "Se cayó: se inclinó demasiado y el peso quedó fuera de los pies." : "Se cayó: levantó un pie y el peso no estaba sobre el otro."); }
    this.reto.paso?.(this, DT); if (this.fin) return; if (this.metas.length && this.metas.every((m) => m.ok)) return this.acabar("gana", "");
    if (r.done) { this.en = null; this.quieto += DT; if (this.quieto > (this.reto.espera || 0.5)) { const m = this.metas.find((q) => !q.ok); this.acabar(m ? "falla" : "listo", m ? m.no : ""); } } else if (this.reto.limite && this.t > this.reto.limite) this.acabar("falla", "Se acabó el tiempo. " + this.metas.find((q) => !q.ok).no);
  }
  correrHasta(t) { while (!this.fin && this.t < t) this.avanzar(); return this; }
}

/* Varios robots a la vez, cada uno con su programa: eq = { rodo: { prog, poses }, … }. Se hablan con avisos: uno avisa y el otro puede esperar ese aviso */
export class SimEquipo {
  constructor(reto, eq, azar = Math.random) {
    this.reto = reto; this.azar = azar; this.t = 0; this.fin = null; this.nota = ""; this.cosas = []; this.eventos = []; this.quieto = 0; this.sen = {}; this.avisos = {}; this.oidos = 0; this.metas = (reto.metas || []).map(([n, no]) => ({ n, no, ok: false, v: "" })); this.a = {};
    for (const R of reto.equipo) { const c = R.cuerpo(), { prog = [], poses = [] } = eq[R.id] || {}, a = (this.a[R.id] = { id: R.id, S: R.S, c, prog, poses, pose: reto.pose(R), en: null, espera: null, fuera: 0, listo: false, lento: 1, mide: () => 0, avisa: (q) => { const k = R.id + ">" + q; this.avisos[k] = (this.avisos[k] || 0) + 1; this.eventos.push("aviso"); }, oye: (q) => { const k = q + ">" + R.id; if (!this.avisos[k]) return false; this.avisos[k]--; this.oidos++; return true; } }); reto.pone?.(R.id, c); c.poner(a.pose); a.g = correr(prog, a); }
    reto.inicia?.(this);
  }
  acabar(como, nota) { if (!this.fin) { this.fin = como; this.nota = nota; } }
  avanzar() {
    if (this.fin) return; this.t += DT; const L = Object.values(this.a);
    for (const a of L) { if (!a.listo && a.g.next().done) { a.listo = true; a.en = null; } a.c.poner(a.pose); a.fuera = a.c.margen < 0 ? a.fuera + DT : 0; if (a.fuera > 0.12) { a.cae = a.c.borde; return this.acabar("cae", "El Humanoide se cayó: el peso quedó fuera de los pies."); } }
    this.reto.paso?.(this, DT); if (this.fin) return; if (this.metas.length && this.metas.every((m) => m.ok)) return this.acabar("gana", "");
    if (L.every((a) => a.listo || (a.espera !== null && !this.avisos[a.espera + ">" + a.id])) && !this.cosas.some((q) => q.cae)) { this.quieto += DT; if (this.quieto > 0.6) { const e = L.find((a) => a.espera !== null), m = this.metas.find((q) => !q.ok), n = (x) => NOMBRE[x] || "otro robot", M = (x) => x[0].toUpperCase() + x.slice(1); this.acabar(e || m ? "falla" : "listo", e ? `${M(n(e.id))} se quedó esperando el aviso de ${n(e.espera)}. Revisa que ${n(e.espera)} avise a ${n(e.id)}.`.replace("a el ", "al ").replace(/de el /g, "del ") : m ? m.no : ""); } }
    else { this.quieto = 0; if (this.reto.limite && this.t > this.reto.limite) this.acabar("falla", "Se acabó el tiempo. " + this.metas.find((q) => !q.ok).no); }
  }
  correrHasta(t) { while (!this.fin && this.t < t) this.avanzar(); return this; }
}
