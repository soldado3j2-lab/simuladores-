/* Una corrida: el programa mueve los servos, el cuerpo se acomoda, y el reto mira qué pasó. No sabe nada de la pantalla. */
import { correr, DT } from "./lenguaje.js";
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
