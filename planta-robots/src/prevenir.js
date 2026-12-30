/* Tres equipos para prevenir desastres: bosque (incendios), rio (inundaciones) y mar (tsunami).
   Cada clase dice qué hay en un lugar, qué mide cada robot, qué hace con lo que tiene prendido y qué se revisa cuando avisa. */
import { Equipo, DT, va } from "./equipo.js";
export const seg = function* (m, n) { m.act = 1; for (let t = 0; t < n; t += DT) yield; m.act = 0; };
export class Previene extends Equipo {
  /* El que explora no puede dejar pasar un lugar ni avisar de más */
  explora(m, a, clave, hay, texto) { const s = this.S[m.en - 1]; if (a !== clave) return; if (!s || !hay(s)) return this.falla(m.r, `avisó${m.en ? ` en el lugar ${m.en}` : " desde la base"}, pero ahí ${texto}.`); s.avisada = 1; }
  lista(m, s, mal) { if (mal) return this.falla(m.r, mal); if (s.hecho) return; s.hecho = 1; s.o = ++this.entregadas; this.aviso("bien", `${this.P.listo}: ${this.entregadas} de ${this.mi.piezas}.`); }
}
export class Bosque extends Previene {
  zona(s, v) { const r = v !== "nada"; Object.assign(s, { tem: v === "fogata" ? 180 : 24, hojas: r ? 1 : 0, franja: 0, alarma: 0 }); }
  inicia(m) { if (m.r === "bombero") m.nivel = 60; if (m.r === "barredora") m.kg = 0; m.alt = 0; }
  lee(r, k) { const m = this.M[r], s = this.S[m.en - 1]; return { cam: s && !s.hecho ? s.val : "nada", tem: Math.round(s ? s.tem : 24), niv: Math.round(m.nivel || 0), ir: s?.hojas > 0 ? 1 : 0, kg: Math.round(m.kg || 0), us: Math.round(s ? s.franja : 0), arriba: m.alt === 1 ? 1 : 0 }[k]; }
  alIr(m, s) { if (m.r === "dirigible" && s && s.val !== "nada" && !s.avisada) return `pasó sobre el lugar ${s.n}, vio un riesgo y no avisó.`; if (m.r === "zanjadora" && this.sal.zanjadora.broca) return "se movió con la broca prendida."; if (m.alt) return "quiso irse sin bajar del árbol."; }
  alAvisar(m, a) { this[m.r === "dirigible" ? "explora" : "nada"]?.(m, a, "riesgo", (s) => s.val !== "nada", "no hay ningún riesgo"); const s = this.S[m.en - 1]; if (m.r === "trepador" && a === "lista") { if (!s) return this.falla("trepador", "avisó desde la base, no desde un árbol."); this.lista(m, s, !s.alarma ? `el lugar ${s.n} todavía no tiene su alarma de humo.` : s.franja < 40 ? `la franja del lugar ${s.n} tiene ${Math.round(s.franja)} cm. Necesita 40.` : m.alt ? "avisó antes de bajar del árbol." : ""); } }
  *o_carga(m) { if (m.en) return void this.ojo(m, "aquí no hay río para cargar agua."); m.act = 1; while (m.nivel < 100) { m.nivel = va(m.nivel, 100, 45); yield; } m.act = 0; }
  *o_vacia(m) { if (m.en) return void this.ojo(m, "las hojas se vacían en la base."); yield* seg(m, 1); m.kg = 0; }
  *o_sube(m) { if (!m.en) return void this.ojo(m, "en la base no hay árbol."); m.act = 1; while (m.alt < 1) { m.alt = va(m.alt, 1, 0.55); yield; } m.act = 0; }
  *o_baja(m) { m.act = 1; while (m.alt > 0) { m.alt = va(m.alt, 0, 0.7); yield; } m.act = 0; }
  fis(m, r) {
    const S = this.sal[r], s = this.S[m.en - 1]; if (r === "bombero" && S.bomba) { if (m.nivel <= 0) return this.falla(r, "se quedó sin agua. Hay que cargar antes de que se acabe."), 1; m.nivel = Math.max(0, m.nivel - 16 * DT); if (s) s.tem = Math.max(20, s.tem - 65 * DT); return 1; }
    if (r === "barredora" && S.rastro && s) { if (s.tem > 60) return this.falla(r, "se metió con la fogata prendida y el fuego pasó a las hojas."), 1; if (s.hojas > 0) { s.hojas = Math.max(0, s.hojas - 0.42 * DT); m.kg += 0.42 * DT * 25; if (m.kg > 62) this.falla(r, "el contenedor se llenó y las hojas se regaron."); return 1; } }
    if (r === "zanjadora" && S.broca && s) { if (s.hojas > 0) return this.falla(r, "las hojas secas trabaron la broca. Primero se limpia."), 1; s.franja += 17 * DT; if (s.franja > 70) this.falla(r, "cavó más de 70 cm y cortó las raíces."); return 1; }
    if (r === "trepador" && S.tornillo && s) { if (m.alt < 1) return this.falla(r, "prendió el atornillador sin llegar arriba del árbol."), 1; s.pone = (s.pone || 0) + DT; if (s.pone >= 1) s.alarma = 1; return s.pone < 3; } return m.act;
  }
  frase() { return `El equipo protegió ${this.entregadas} ${this.entregadas > 1 ? "lugares" : "lugar"} del bosque`; }
}
export class Rio extends Previene {
  zona(s, v) { Object.assign(s, { agua: v === "tapado" ? 58 : v === "agua" ? 42 : 4, basura: v === "tapado" ? 1 : 0, sacos: 0, firme: 0, gente: v === "nada" ? 0 : 1 }); }
  inicia(m) { if (m.r === "constructor") m.sacos = 4; m.kg = 0; }
  lee(r, k) { const m = this.M[r], s = this.S[m.en - 1]; return { us: Math.round(100 - (s && !m.act ? s.agua : 0)), cam: r === "esfera" ? (s?.gente > 0 ? "gente" : "nadie") : s?.basura > 0 ? "basura" : "libre", son: Math.round(s ? s.agua : 0), kg: (m.sacos || 0) * 20, con: m.kg ? 1 : 0 }[k]; }
  alIr(m, s) { if (m.r === "avion" && s && s.val !== "nada" && !s.avisada) return `pasó por el lugar ${s.n}, con ${Math.round(s.agua)} cm de agua, y no avisó.`; if (m.r === "anfibio" && this.sal.anfibio.bomba) return "se movió con la bomba encendida y arrancó la manguera."; }
  alAvisar(m, a) { if (m.r === "avion") this.explora(m, a, "agua", (s) => s.val !== "nada", "el agua no está subiendo"); const s = this.S[m.en - 1]; if (m.r === "esfera" && a === "lista") { if (!s) return this.falla(m.r, "avisó desde la base, no desde el lugar."); this.lista(m, s, s.gente > 0 ? `en el lugar ${s.n} todavía hay gente.` : s.sacos < 3 || !s.firme ? `el muro del lugar ${s.n} no está terminado.` : ""); } }
  *o_bota(m) { if (m.en) return void this.ojo(m, "la basura se bota en la base."); yield* seg(m, 0.8); m.kg = 0; }
  *o_saco(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "en la base no va ningún muro."); if (!m.sacos) return this.falla(m.r, "ya no tenía sacos. Se cargan en la base."); if (s.agua > 6) return this.falla(m.r, `puso un saco con ${Math.round(s.agua)} cm de agua y la corriente se lo llevó.`); yield* seg(m, 0.9); m.sacos--; if (++s.sacos > 3) this.falla(m.r, "puso más de 3 sacos y tapó la calle."); }
  *o_carga(m) { if (m.en) return void this.ojo(m, "los sacos están en la base."); yield* seg(m, 1.2); m.sacos = 4; }
  fis(m, r) {
    const S = this.sal[r], s = this.S[m.en - 1]; if (!s) return m.act; if (r === "excavadora" && S.tenaza && s.basura > 0) { if (m.kg) return this.falla(r, "ya llevaba basura y no le cabía más. Primero la bota en la base."), 1; s.basura = Math.max(0, s.basura - 0.45 * DT); if (!s.basura) m.kg = 1; return 1; }
    if (r === "anfibio" && S.bomba) { if (s.basura > 0) return this.falla(r, "la basura del desagüe trabó la bomba."), 1; if (s.agua > 0) { s.agua = Math.max(0, s.agua - 20 * DT); m.seco = 0; } else if ((m.seco = (m.seco || 0) + DT) > 0.6) this.falla(r, "la bomba siguió prendida sin agua y se quemó."); return 1; }
    if (r === "constructor" && S.prensa) { if (s.sacos < 3) return this.falla(r, `prensó un muro de ${s.sacos} sacos. Van 3.`), 1; s.prensa = (s.prensa || 0) + DT; if (s.prensa >= 1) s.firme = 1; return s.prensa < 3; }
    if (r === "esfera" && S.altavoz && s.gente > 0) { if (!s.firme) return this.falla(r, "llamó a los vecinos antes de que el muro estuviera firme."), 1; s.gente = Math.max(0, s.gente - 0.36 * DT); return 1; } return m.act;
  }
  frase() { return `El equipo dejó a salvo ${this.entregadas} ${this.entregadas > 1 ? "calles" : "calle"}`; }
}
export class Mar extends Previene {
  zona(s) { Object.assign(s, { sensor: 0, ancla: 0, boya: 0, cable: 0 }); }
  inicia(m) { m.hondo = 0; m.sen = 0; m.senal = 0; m.probada = 0; m.sirena = 0; }
  lee(r, k) { const m = this.M[r], s = this.S[m.en - 1]; return { sonar: s ? s.val : "agua", pre: Math.round(1 + m.hondo * 39), con: r === "rov" ? (s?.cable >= 1 ? 1 : 0) : m.hondo === 1 ? 1 : 0, fondo: s?.ancla >= 1 ? 1 : 0, senal: Math.round(m.senal) }[k]; }
  alIr(m, s) { if (m.r === "planeador" && s?.val === "firme" && !s.avisada) return `pasó sobre el fondo firme del lugar ${s.n} y no avisó.`; if (m.hondo > 0.06) return "quiso irse sin subir a la superficie."; if (m.r === "barco" && s && s.ancla > 0 && !s.boya) return "se fue con el ancla abajo y sin soltar la boya."; }
  alAvisar(m, a) { const s = this.S[m.en - 1]; if (m.r === "planeador") this.explora(m, a, "firme", (q) => q.val === "firme", "el fondo no es firme y el sensor se hundiría"); if (m.r === "catamaran" && a === "lista") { const q = this.S[m.probada - 1]; this.lista(m, q || {}, !q ? "avisó sin haber probado la señal de ninguna boya." : m.sirena < 1 ? "avisó sin haber probado la sirena de la playa." : ""); if (q?.hecho) m.probada = m.sirena = 0; } void s; }
  *o_boya(m) { const s = this.S[m.en - 1]; if (!s) return void this.ojo(m, "la boya no va en la base."); if (s.boya) return void this.ojo(m, "aquí ya hay una boya."); if (s.ancla < 1) return this.falla(m.r, "soltó la boya sin que el ancla llegara al fondo y la corriente se la llevó."); yield* seg(m, 1); s.boya = 1; }
  *o_baja(m) { if (!m.en) return void this.ojo(m, "en la base no hay dónde bucear."); m.act = 1; while (m.hondo < 1) { m.hondo = va(m.hondo, 1, 0.5); yield; } m.act = 0; }
  *o_sube(m) { m.act = 1; while (m.hondo > 0) { m.hondo = va(m.hondo, 0, 0.5); yield; } m.act = 0; }
  fis(m, r) {
    const S = this.sal[r], s = this.S[m.en - 1]; if (r === "sub") {
      const a = m.hondo; m.hondo = va(a, S.lastre && s ? 1 : 0, 0.42); if (S.iman && !m.sen && !m.en && !m.act) m.sen = 1; if (!S.iman && m.sen) { m.sen = 0; if (!m.en) return 1; if (m.hondo < 1) return this.falla(r, "soltó el sensor antes de llegar al fondo y se perdió."), 1; if (s.val !== "firme") return this.falla(r, "dejó el sensor donde el fondo no es firme."), 1; s.sensor = 1; } return m.act || a !== m.hondo;
    }
    if (r === "barco" && S.cabre && s) { if (!s.sensor) return this.falla(r, "bajó el ancla donde no hay ningún sensor."), 1; const a = s.ancla; s.ancla = va(a, 1, 0.5); if (a === 1 && (m.sobra = (m.sobra || 0) + DT) > 1.5) this.falla(r, "el cabrestante siguió prendido y la cadena se enredó."); if (a < 1) m.sobra = 0; return 1; }
    if (r === "rov" && S.pinza && s && m.hondo === 1 && s.cable < 1) { if (!s.boya || !s.sensor) return this.falla(r, "no hay una boya y un sensor para unir."), 1; s.cable = va(s.cable, 1, 0.6); return 1; }
    if (r === "catamaran") { const a = m.senal; m.senal = va(a, S.antena && s?.cable >= 1 ? 100 : 0, 48); if (S.antena && m.senal > 80) m.probada = m.en; if (S.sirena) { if (m.en) return this.falla(r, "prendió la sirena en el mar. Se prueba en la playa."), 1; if (!m.probada) return this.falla(r, "prendió la sirena sin haber recibido la señal de una boya."), 1; m.sirena += DT; return m.sirena < 6; } return m.act || a !== m.senal; } return m.act;
  }
  frase() { return `La red de alerta ya tiene ${this.entregadas} ${this.entregadas > 1 ? "boyas" : "boya"}`; }
}
