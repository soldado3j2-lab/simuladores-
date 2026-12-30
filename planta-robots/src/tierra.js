/* Otros tres equipos para prevenir desastres: volcan (erupción), ladera (deslave) y campo (sequía). Se definen igual que en prevenir.js. */
import { DT, va } from "./equipo.js"; import { Previene, seg } from "./prevenir.js";
const baja = function* (m) { m.act = 1; while (m.alt < 1) { m.alt = va(m.alt, 1, 0.8); yield; } m.act = 0; }, sube = function* (m, v = 0.8) { m.act = 1; while (m.alt > 0) { m.alt = va(m.alt, 0, v); yield; } m.act = 0; };
export class Volcan extends Previene {
  zona(s, v) { const g = v === "grieta"; Object.assign(s, { tem: g ? 88 : v === "roca" ? 44 : 16, gas: g ? 310 : 0, muestra: 0, hoyo: 0, est: 0, incl: 0, gente: g ? 1 : 0 }); }
  inicia(m) { Object.assign(m, { nivel: 0, tb: 20, est: 2, gente: 0, trajo: 0 }); }
  lee(r, k) { const m = this.M[r], s = this.S[m.en - 1]; return { tem: Math.round(r === "perforador" ? m.tb : s ? s.tem : 16), gas: s ? s.gas : 0, niv: Math.round(m.nivel), us: Math.round(s ? s.hoyo : 0), incl: Math.round(s ? s.incl : 0), con: m.est > 0 ? 1 : 0, cam: (s ? s.gente : m.gente) > 0 ? "gente" : "nadie" }[k]; }
  alIr(m, s) { const S = this.sal[m.r]; if (m.r === "heli" && s?.val === "grieta" && !s.avisada) return `pasó sobre una grieta de ${s.tem} °C en el lugar ${s.n} y no avisó.`; if (S.valvula) return "se movió con la válvula abierta y perdió la muestra."; if (S.broca) return "se movió con la broca encendida y la rompió."; if (S.gato) return "se fue con el gato encendido y la estación se cayó."; if (S.puerta) return "arrancó con la puerta abierta."; }
  alAvisar(m, a) { if (m.r === "heli") this.explora(m, a, "calor", (s) => s.val === "grieta", "no hay ninguna grieta. Una roca al sol también se calienta"); if (m.r === "bus" && a === "lista") { const s = this.S[m.trajo - 1]; this.lista(m, s || {}, !s || m.en ? "avisó sin haber llevado a nadie al albergue." : m.gente > 0 ? "avisó con gente todavía adentro del bus." : s.gente > 0 ? `en el lugar ${s.n} quedó gente.` : !s.est || Math.abs(s.incl) > 2 ? `el lugar ${s.n} todavía no tiene su estación derecha.` : ""); if (s?.hecho) m.trajo = 0; } }
  *o_entrega(m) { if (m.en) return void this.ojo(m, "el laboratorio está en la base."); yield* seg(m, 1); m.nivel = 0; }
  *o_pone(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "la estación no va en la base."); if (s.est) return void this.ojo(m, "aquí ya hay una estación."); if (!m.est) return this.falla(m.r, "ya no llevaba estaciones. Se cargan en la base."); if (s.hoyo < 80) return this.falla(m.r, `puso la estación en un hoyo de ${Math.round(s.hoyo)} cm y se cayó. Necesita 80.`); yield* seg(m, 1.2); m.est--; s.est = 1; s.incl = 18; }
  *o_carga(m) { if (m.en) return void this.ojo(m, "las estaciones están en la base."); yield* seg(m, 1.2); m.est = 2; }
  fis(m, r) {
    const S = this.sal[r], s = this.S[m.en - 1]; if (r === "hexapodo" && S.valvula && s) { if (m.nivel >= 100) { if ((m.sobra = (m.sobra || 0) + DT) > 0.8) this.falla(r, "el frasco ya estaba lleno y se rompió por la presión."); return 1; } m.sobra = 0; m.nivel = Math.min(100, m.nivel + 42 * DT); if (m.nivel >= 90) s.muestra = 1; return 1; }
    if (r === "perforador") { m.tb = S.broca ? m.tb + (S.frio ? 6 : 36) * DT : Math.max(20, m.tb - 14 * DT); if (S.broca && s) { if (s.gas && !s.muestra) return this.falla(r, "perforó antes de medir el gas. Podía haber una explosión."), 1; s.hoyo += 22 * DT; if (m.tb > 90) this.falla(r, `la broca llegó a ${Math.round(m.tb)} °C y se fundió. Le faltó agua.`); else if (s.hoyo > 120) this.falla(r, "perforó más de 120 cm y la broca se atascó."); return 1; } return m.act; }
    if (r === "instalador" && s?.est) { if (S.gato) { s.incl -= 7 * DT; if (s.incl < -6) this.falla(r, "el gato siguió encendido y la estación se cayó para el otro lado."); return 1; } }
    if (r === "bus" && S.puerta) { if (s && s.gente > 0) { if (m.gente >= 1) return this.falla(r, "ya iba lleno. Primero hay que dejar a la gente en la base."), 1; s.gente = Math.max(0, s.gente - 0.42 * DT); if (!s.gente) { m.gente = 1; m.trajo = s.n; } return 1; } if (!m.en && !m.act && m.gente > 0) { m.gente = Math.max(0, m.gente - 0.6 * DT); return 1; } } return m.act;
  }
  frase() { return `${this.entregadas} ${this.entregadas > 1 ? "familias ya están" : "familia ya está"} en el albergue y el volcán quedó vigilado`; }
}
export class Ladera extends Previene {
  zona(s, v) { Object.assign(s, { hum: { flojo: 78, humedo: 45, seco: 20 }[v], tubo: 0, pernos: 0, par: 0, malla: 0, sem: 0 }); }
  inicia(m) { m.alt = 0; m.nivel = 100; }
  lee(r, k) { const m = this.M[r], s = this.S[m.en - 1]; return { hum: Math.round(s && (r !== "cuadrupedo" || m.alt === 1) ? s.hum : 0), par: Math.round(s ? s.par : 0), arriba: m.alt === 1 ? 1 : 0, niv: Math.round(m.nivel), cam: s?.sem >= 1 ? "cubierto" : "tierra" }[k]; }
  alIr(m, s) { const S = this.sal[m.r]; if (m.r === "cuadrupedo") { if (m.alt) return "se movió con la sonda clavada y la dobló."; if (s?.val === "flojo" && !s.avisada) return `pasó por el lugar ${s.n}, con ${s.hum} % de humedad, y no avisó.`; } if (S.vacio) return "se movió con la bomba encendida y arrancó el tubo."; if (S.llave) return "se movió con la llave encendida y dobló el perno."; if (S.carrete) return "se fue con el carrete encendido y arrastró la malla."; if (m.r === "escalador" && m.alt) return "quiso irse colgado de la ladera."; if (S.semillas) return "se fue botando semillas."; }
  alAvisar(m, a) { if (m.r === "cuadrupedo") this.explora(m, a, "flojo", (s) => s.val === "flojo", "la tierra está firme"); const s = this.S[m.en - 1]; if (m.r === "sembrador" && a === "lista") { if (!s) return this.falla(m.r, "avisó desde la base, no desde la ladera."); this.lista(m, s, s.sem < 1 ? `la ladera ${s.n} todavía tiene tierra sin cubrir.` : ""); } }
  o_baja(m) { return m.r === "cuadrupedo" ? this.clava(m) : this.desce(m); }
  o_sube(m) { return m.r === "cuadrupedo" ? sube(m) : this.trepa(m); }
  *clava(m) { if (!m.en) return void this.ojo(m, "la sonda se clava en la ladera, no en la base."); yield* baja(m); }
  *trepa(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "en la base no hay ladera."); if (s.pernos < 4 || s.par < 80) return this.falla(m.r, `se colgó de ${s.pernos} pernos y se soltaron. Tienen que ser 4 bien apretados.`); m.act = 1; while (m.alt < 1) { m.alt = va(m.alt, 1, 0.45); yield; } m.act = 0; }
  *desce(m) { const s = this.S[m.en - 1]; m.act = 1; while (m.alt > 0) { m.alt = va(m.alt, 0, 0.4); if (this.sal[m.r].carrete && s) s.malla = Math.max(s.malla, Math.min(1, s.malla + 0.4 * DT)); yield; } m.act = 0; if (s && s.malla > 0.97) s.malla = 1; }
  *o_tubo(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "el tubo no va en la base."); yield* seg(m, 1.2); s.tubo = 1; }
  *o_perno(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "los pernos no van en la base."); if (s.hum > 45) return this.falla(m.r, `puso un perno con ${Math.round(s.hum)} % de humedad y se salió. La tierra estaba blanda.`); if (s.pernos && s.par < 80) return this.falla(m.r, `puso otro perno, pero el anterior quedó flojo, con ${Math.round(s.par)} N·m.`); if (s.pernos > 3) return this.falla(m.r, "puso más de 4 pernos y rajó la roca."); yield* seg(m, 0.8); s.pernos++; s.par = 0; }
  *o_carga(m) { if (m.en) return void this.ojo(m, "las semillas están en la base."); yield* seg(m, 1.2); m.nivel = 100; }
  fis(m, r) {
    const S = this.sal[r], s = this.S[m.en - 1]; if (!s) return m.act; if (r === "drenador" && S.vacio) { if (!s.tubo) return this.falla(r, "encendió la bomba sin meter el tubo y se tapó con lodo."), 1; s.hum -= 15 * DT; if (s.hum < 18) this.falla(r, "sacó demasiada agua y la tierra se agrietó."); return 1; }
    if (r === "anclador" && S.llave) { if (!s.pernos) return this.falla(r, "encendió la llave sin poner ningún perno."), 1; s.par += 75 * DT; if (s.par > 135) this.falla(r, `apretó el perno a ${Math.round(s.par)} N·m y lo rompió.`); return 1; }
    if (r === "sembrador" && S.semillas) { if (s.malla < 1) return this.falla(r, "botó las semillas sin la malla puesta y rodaron cuesta abajo."), 1; if (m.nivel <= 0) return this.falla(r, "se quedó sin semillas. Hay que cargar antes."), 1; if (s.sem < 1.6) { s.sem += 0.5 * DT; m.nivel = Math.max(0, m.nivel - 21 * DT); return 1; } } return m.act;
  }
  frase() { return `El equipo aseguró ${this.entregadas} ${this.entregadas > 1 ? "laderas" : "ladera"}`; }
}
const NAPA = [70, 110, 90, 130, 60, 100];
export class Campo extends Previene {
  zona(s, v) { Object.assign(s, { hum: v === "seco" ? 12 : 55, prof: 0, son: 0, tubo: 0, panel: 0, giro: 0, luz: 0, surcos: 0 }); }
  inicia(m) { m.nivel = 100; m.pan = 2; }
  luz(s) { return s?.panel ? Math.max(0, Math.round(100 * Math.cos(((s.giro - 60) * Math.PI) / 180))) : 0; }
  lee(r, k) { const m = this.M[r], s = this.S[m.en - 1]; return { cam: s ? s.val : "nada", son: Math.round(s ? s.son : 0), luz: this.luz(s), con: m.pan > 0 ? 1 : 0, niv: Math.round(m.nivel), hum: Math.round(s ? s.hum : 0) }[k]; }
  alIr(m, s) { const S = this.sal[m.r]; if (m.r === "ala" && s?.val === "seco" && !s.avisada) return `pasó sobre un cultivo seco en el lugar ${s.n} y no avisó.`; if (S.broca) return "se movió con la broca encendida y la rompió."; if (S.motor) return "se fue con el motor encendido y el panel se cayó."; if (S.cuchilla) return "se fue con la cuchilla abajo y dañó el camino."; if (S.valvula) return "se fue con la válvula abierta y botó el agua."; }
  alAvisar(m, a) { if (m.r === "ala") this.explora(m, a, "seco", (s) => s.val === "seco", "el cultivo no está seco"); const s = this.S[m.en - 1]; if (m.r === "regador" && a === "lista") { if (!s) return this.falla(m.r, "avisó desde la base, no desde el cultivo."); this.lista(m, s, s.hum < 55 ? `el cultivo ${s.n} está en ${Math.round(s.hum)} % de humedad. Necesita 55.` : ""); } }
  *o_tubo(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "el tubo no va en la base."); if (s.son < 15) return this.falla(m.r, "puso el tubo antes de llegar al agua."); yield* seg(m, 1.2); s.tubo = 1; }
  *o_panel(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "el panel no va en la base."); if (s.panel) return void this.ojo(m, "aquí ya hay un panel."); if (!m.pan) return this.falla(m.r, "ya no llevaba paneles. Se cargan en la base."); if (!s.tubo) return this.falla(m.r, "puso el panel donde no hay ningún pozo."); yield* seg(m, 1.2); m.pan--; s.panel = 1; }
  *o_surco(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "en la base no hay cultivo."); if (!this.sal[m.r].cuchilla) return this.falla(m.r, "hizo el surco sin la cuchilla y la manguera quedó afuera."); if (m.nivel < 20) return this.falla(m.r, "se quedó sin manguera. Se carga en la base."); if (s.surcos > 3) return this.falla(m.r, "hizo más de 4 surcos y dañó las plantas."); yield* seg(m, 1); m.nivel -= 20; s.surcos++; }
  *o_carga(m) { if (m.en) return void this.ojo(m, "se carga en la base."); yield* seg(m, 1.2); m.nivel = 100; m.pan = 2; }
  fis(m, r) {
    const S = this.sal[r], s = this.S[m.en - 1]; if (!s) return m.act; if (r === "pozo" && S.broca) { s.prof += 32 * DT; if (s.prof > NAPA[s.n - 1]) s.son += 20 * DT; if (s.son > 60) this.falla(r, "siguió perforando dentro del agua y el pozo se llenó de lodo."); return 1; }
    if (r === "montador" && S.motor && s.panel) { s.giro += 24 * DT; if (s.giro > 135) this.falla(r, "giró demasiado el panel y se cayó."); return 1; }
    if (r === "regador" && S.valvula) { if (s.surcos < 4) return this.falla(r, `abrió la válvula con ${s.surcos} surcos. Van 4.`), 1; if (this.luz(s) < 80) return this.falla(r, `el panel del lugar ${s.n} recibe poca luz, ${this.luz(s)} %, y la bomba no arrancó.`), 1; s.hum += 14 * DT; if (s.hum > 80) this.falla(r, "regó demasiado y las raíces se pudrieron."); return 1; } return m.act;
  }
  frase() { return `El equipo salvó ${this.entregadas} ${this.entregadas > 1 ? "cultivos" : "cultivo"}`; }
}
