/* El patio de la Academia: una cisterna que llena tanques de agua para emergencias y un vigía que los busca.
   Una actividad dice qué hay (mapa, niv, vel, rango, camiones), si la alarma cuenta (sirena), si los tanques llenos se marcan (marca),
   si cada lugar termina con un aviso (avisar) y otras metas (extra: [texto, (p) => listo]). */
import { DT } from "./equipo.js"; import { Previene } from "./prevenir.js";
export class Escuela extends Previene {
  zona(s, v) { const mi = this.mi, i = s.n - 1, C = mi.camiones?.en === s.n ? [...mi.camiones.vel] : null; Object.assign(s, { niv: v === "sano" ? mi.niv?.[i] ?? 10 : 0, vel: mi.vel?.[i] ?? 22, de: mi.rango?.[i] || [80, 100], cola: C, va: C ? 0 : 1, sale: 0 }); s.ok = v === "roto" && !mi.sirena; s.marcar = !!mi.marca && v === "sano" && s.niv > 50; if (C) { s.val = "nada"; s.vel = C[0]; } }
  inicia(m) { m.on = {}; (this.usos ||= {})[m.r] = []; this.hechas = this.mi.extra?.map(() => 0) || []; }
  hay(s) { return s && s.val !== "nada"; }
  lee(r, k) { const m = this.M[r], s = this.S[m.en - 1], h = this.hay(s); return { con: h && s.niv >= 95 ? 1 : 0, ir: h ? 1 : 0, niv: Math.round(h ? s.niv : 0), cam: r === "vigia" ? (h ? "tanque" : "nada") : h ? s.val : "nada" }[k]; }
  alIr(m, s) {
    if (m.r === "vigia") return this.hay(s) && !s.avisada && `pasó sobre el tanque del lugar ${s.n} y no avisó.`; if (this.sal.cisterna.bomba) return "se movió con la bomba encendida y regó el agua.";
    if (this.hay(s) && !s.ok) return s.val === "roto" ? `se fue del lugar ${s.n} sin tocar la sirena. El tanque está roto.` : s.marcar ? `se fue del lugar ${s.n} sin encender su LED. Ese tanque ya tenía agua.` : `dejó el tanque del lugar ${s.n} con ${Math.round(s.niv)} % de agua.`; if (this.mi.avisar && this.hay(s) && !s.hecho) return `se fue del lugar ${s.n} sin avisar «${this.P.avisos.lista}».`;
  }
  alAvisar(m, a) { if (m.r === "vigia") return this.explora(m, a, "falta", (s) => this.hay(s), "no hay ningún tanque"); if (a !== "lista") return; const s = this.S[m.en - 1]; if (!this.hay(s)) return this.falla(m.r, "avisó en un lugar donde no hay tanque."); this.lista(m, s, s.ok ? "" : s.val === "roto" ? "avisó sin tocar antes la sirena. El tanque está roto." : s.marcar ? "avisó sin encender antes su LED. Ese tanque ya tenía agua." : `avisó, pero el tanque del lugar ${s.n} tiene ${Math.round(s.niv)} % de agua.`); }
  logra(m, s) { if (s.ok) return; s.ok = 1; if (!this.mi.avisar) this.lista(m, s); }
  /* Una salida cuenta en el momento en que se apaga: el bloque siguiente ya encuentra el trabajo hecho */
  puente(r) { const q = super.puente(r), m = this.M[r]; return { ...q, pone: (k, v) => { const d = m.on[k]; q.pone(k, v); if (!v && d) { m.on[k] = 0; this.apago(m, k, d); } } }; }
  apago(m, k, d) { const s = this.S[m.en - 1]; this.usos[m.r].push({ k, d, en: m.en }); if (!this.hay(s)) return; if (k === "sirena" && s.val === "roto" && this.mi.sirena && d > 0.45) this.logra(m, s); if (k === "led" && s.marcar && d > 0.45) this.logra(m, s); if (k === "bomba" && s.val === "sano" && !s.marcar && s.niv >= s.de[0] - 0.5) { if (s.niv > s.de[1]) return this.falla(m.r, `el tanque del lugar ${s.n} quedó con ${Math.round(s.niv)} %. Tenía que quedar entre ${s.de[0]} y ${s.de[1]} %.`); this.logra(m, s); } }
  fis(m, r) {
    const S = this.sal[r], s = this.S[m.en - 1]; let n = m.act; for (const k in S) { if (S[k]) { m.on[k] = (m.on[k] || 0) + DT; if (m.on[k] < 8) n = 1; } } if (r !== "cisterna" || !S.bomba || this.fin) return n;
    if (!this.hay(s)) return this.falla(r, "encendió la bomba donde no hay tanque y el agua se regó."), 1; if (s.val === "roto") return this.falla(r, `echó agua en el tanque roto del lugar ${s.n} y se perdió.`), 1; s.niv += s.vel * DT; if (s.niv > 100) { s.niv = 100; this.falla(r, `el tanque del lugar ${s.n} se regó. La bomba tenía que apagarse antes.`); } return 1;
  }
  paso() {
    if (this.fin) return; for (const s of this.S) if (s.cola) { if (s.va < 1) { s.va = Math.min(1, s.va + DT / (this.mi.camiones.tarda || 3)); this.calma = 0; if (s.va === 1) { s.val = "sano"; s.niv = 10; s.ok = s.hecho = 0; } } else if (s.hecho) { s.sale += DT / 1.6; this.calma = 0; if (s.sale > 0.25) s.val = "nada"; if (s.sale >= 1) { s.cola.shift(); s.sale = 0; s.hecho = 0; if (s.cola.length) { s.va = 0; s.vel = s.cola[0]; } else s.cola = null; } } }
    const E = this.mi.extra || []; E.forEach(([t, f], i) => { if (!this.hechas[i] && f(this)) { this.hechas[i] = 1; this.entregadas++; this.aviso("bien", t); } }); super.paso();
  }
  frase() { return this.mi.logro || "Todos los tanques quedaron listos"; }
}
