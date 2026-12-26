/* El código maestro. Una sola simulación liviana mueve toda la fábrica: 20 turnos por segundo, sin electrónica y sin azar.
   Cada máquina corre la parte del programa de su tipo como un generador, así un «esperar» no detiene a las demás.
   No sabe nada de la pantalla: se prueba con Node. */
import { MODULOS, ETAPAS, NIVELES, T, MOLIDO, COSTO_CACAO } from "./datos.js";
export const DT = 0.05;
export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // derecha, frente, izquierda, fondo
const vueltas = (s) => Math.max(1, Math.round(s / DT));
class Averia extends Error {}

export const contar = (l) => l.reduce((s, b) => s + 1 + (b.c ? contar(b.c) : 0), 0);
export const contiene = (l, a) => l.some((b) => b.a === a || (b.c && contiene(b.c, a)));

export class Sim {
  constructor({ mapa, progs = {}, niveles = {} }) {
    Object.assign(this, { progs, niveles, t: 0, n: 0, ingresos: 0, gastos: 0, ventas: [], derrames: 0, avisos: [], m: [], celda: new Map() });
    for (const q of mapa) this.agregar(q);
  }
  agregar(q) {
    const m = { id: q.id, t: q.t, x: q.x, y: q.y, d: q.d, ent: [], est: "espera", cuenta: { trabaja: 0, espera: 0, atasco: 0, averia: 0 }, act: null, k: 0, turno: 0 };
    this.m.push(m); this.celda.set(q.x + "," + q.y, m); this.arrancar(m); return m;
  }
  quitar(id) { const i = this.m.findIndex((m) => m.id === id); if (i < 0) return; const [m] = this.m.splice(i, 1); this.celda.delete(m.x + "," + m.y); }
  /* Cambiar el programa de un tipo vuelve a empezar solo esas máquinas */
  reprogramar(t) { for (const m of this.m) if (m.t === t) this.arrancar(m); }
  arrancar(m) {
    if (!MODULOS[m.t].acciones) return;
    Object.assign(m, { dentro: null, fuego: false, tueste: 0, giros: 0, moldes: 0, frio: 0, mano: null, caja: [], act: null, bloque: null, falla: null, est: "espera" });
    m.gen = this.siempre(m);
  }
  en(x, y) { return this.celda.get(x + "," + y); }
  frente(m, d = m.d) { return this.en(m.x + DIR[d][0], m.y + DIR[d][1]); }
  get ganancia() { return this.ingresos - this.gastos; }
  avisar(m, txt) { if (this.avisos.length < 200) this.avisos.push({ id: m.id, t: this.t, txt }); }

  /* ¿Entra este producto en la casilla n, viniendo en dirección d? */
  meter(n, o, d) {
    if (!n || MODULOS[n.t].adorno || n.t === "tolva" || (n.t !== "camion" && (n.d + 2) % 4 === d)) return false;
    if (n.t === "camion") { if (n.pausa > 0) return false; n.pausa = 4; this.vender(n, o); return true; }
    if (n.t === "cinta" || n.t === "repartidor") { if (n.item) return false; n.item = o; n.p = 0; n.de = d; return true; }
    if (n.ent.length) return false;
    n.ent.push(o); n.deEnt = d; return true;
  }
  vender(m, o) {
    const v = Math.round(ETAPAS[o.e].valor * o.q * (o.e === "caja" ? o.n / 6 : 1) * 10) / 10;
    this.ingresos += v; m.golpe = 1; this.ventas.push({ e: o.e, q: o.q, n: o.n, v, t: this.t, id: m.id });
  }
  paso() {
    this.t = ++this.n * DT;
    for (const m of this.m) {
      if (m.pausa > 0) m.pausa--;
      if (m.item) {
        m.p = Math.min(1, m.p + T.cinta * DT);
        if (m.p === 1) {
          if (m.t === "cinta") { if (this.meter(this.frente(m), m.item, m.d)) m.item = null; }
          else for (let i = 0; i < 3; i++) { const r = (m.turno + i) % 3, d = (m.d + [0, 1, 3][r]) % 4; if (this.meter(this.frente(m, d), m.item, d)) { m.item = null; m.sale = d; m.turno = (r + 1) % 3; break; } }
        }
      }
      if (m.gen) {
        if (m.fuego && m.dentro) m.tueste += DT * this.vel(m);
        if (m.moldes) m.frio += DT * this.vel(m);
        if (!m.falla) try { m.gen.next(); } catch (e) { if (!(e instanceof Averia)) throw e; m.falla = e.message; m.est = "averia"; m.act = null; this.avisar(m, e.message); }
        m.cuenta[m.est]++;
      }
    }
  }
  correr(seg) { for (let i = vueltas(seg); i--;) this.paso(); return this; }
  vel(m) { return NIVELES[this.niveles[m.t] || 0]; }

  *siempre(m) { for (;;) { const antes = this.n, l = this.progs[m.t] || []; yield* this.lista(m, l); if (this.n === antes) { m.est = "espera"; m.bloque = null; yield; } } }
  *lista(m, l) {
    for (const b of l) {
      m.bloque = b;
      if (b.a === "esperar") { m.est = "trabaja"; yield* this.pausa(Math.max(0, b.s)); }
      else if (b.a === "repetir") for (let i = 0; i < Math.min(99, b.n); i++) { yield* this.lista(m, b.c); if (!b.c.length) yield; }
      else yield* ACCIONES[m.t][b.a](this, m);
    }
  }
  *pausa(s) { if (s > 0) for (let i = vueltas(s); i--;) yield; }
  *hacer(m, s, act) { m.est = "trabaja"; m.act = act; const n = vueltas(s / this.vel(m)); for (let i = 1; i <= n; i++) { m.k = i / n; yield; } m.act = null; }
  *tomarEntrada(m) { while (!m.ent.length) { m.est = "espera"; yield; } yield* this.hacer(m, T.mano, "recibir"); return m.ent.shift(); }
  *sacar(m, o) { yield* this.hacer(m, T.mano, "entregar"); while (!this.meter(this.frente(m), o, m.d)) { m.est = "atasco"; yield; } }
  /* Lo que no es para esta máquina no la rompe: lo devuelve igual y avisa */
  *soloAcepta(m, e, texto) {
    for (;;) { const o = yield* this.tomarEntrada(m); if (o.e === e) return o; this.avisar(m, texto); yield* this.sacar(m, o); }
  }
}
const falla = (t) => { throw new Averia(t); };
const ACCIONES = {
  tolva: {
    *soltar(s, m) {
      yield* s.hacer(m, T.soltar, "soltar"); s.gastos += COSTO_CACAO;
      if (!s.meter(s.frente(m), { e: "grano", q: 1 }, m.d)) { s.derrames++; m.derrame = (m.derrame || 0) + 1; s.avisar(m, s.frente(m) ? "Se derramó un saco: la cinta todavía estaba ocupada." : "Se derramó un saco: la tolva no apunta a una cinta."); }
    },
  },
  horno: {
    *recibir(s, m) { if (m.dentro) falla("El horno ya tiene cacao adentro. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, "grano", "Al horno solo le sirve el cacao crudo."); m.tueste = 0; },
    *encender(s, m) { m.est = "trabaja"; m.fuego = true; yield; },
    *apagar(s, m) { m.est = "trabaja"; m.fuego = false; yield; },
    *entregar(s, m) {
      if (m.fuego) falla("La puerta no abre con el fuego encendido. Falta apagarlo antes de entregar.");
      if (!m.dentro) falla("El horno está vacío: no hay nada que entregar. Falta recibir.");
      const o = m.dentro, t = m.tueste; m.dentro = null;
      if (t > T.tuesteMax) { o.e = "quemado"; s.avisar(m, `Se quemó: estuvo ${es(t)} s en el fuego.`); }
      else if (t >= T.tuesteMin) { o.e = "tostado"; o.q = calidadTueste(t); }
      else s.avisar(m, `Salió crudo: solo estuvo ${es(t)} s en el fuego.`);
      yield* s.sacar(m, o);
    },
  },
  molino: {
    *recibir(s, m) { if (m.dentro) falla("El molino ya tiene cacao. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, "tostado", "Al molino solo le sirve el cacao tostado."); m.giros = 0; },
    *girar(s, m) { if (!m.dentro) falla("El molino está vacío: falta recibir cacao antes de dar vueltas."); yield* s.hacer(m, T.vuelta, "girar"); m.giros++; },
    *entregar(s, m) {
      if (!m.dentro) falla("El molino está vacío: no hay nada que entregar. Falta recibir.");
      const o = m.dentro; m.dentro = null;
      if (m.giros) { o.e = "pasta"; o.q *= MOLIDO[Math.min(m.giros, MOLIDO.length - 1)]; } else s.avisar(m, "Salió sin moler: faltó dar vueltas.");
      yield* s.sacar(m, o);
    },
  },
  moldeadora: {
    *recibir(s, m) { if (m.dentro) falla("La moldeadora ya tiene pasta. Primero hay que sacar las barras."); m.dentro = yield* s.soloAcepta(m, "pasta", "A la moldeadora solo le sirve la pasta de chocolate."); m.moldes = 0; },
    *llenar(s, m) {
      if (!m.dentro) falla("No hay pasta para llenar los moldes. Falta recibir."); yield* s.hacer(m, T.llenar, "llenar");
      if (m.moldes < 4) { m.moldes++; m.frio = 0; } else { s.derrames++; m.derrame = (m.derrame || 0) + 1; m.frio = 0; s.avisar(m, "Se derramó chocolate: solo hay 4 moldes."); }
    },
    *entregar(s, m) {
      if (!m.moldes) falla("Los moldes están vacíos: no hay barras que sacar. Falta llenar.");
      const mal = m.frio < T.enfriar - 1e-9, q = m.dentro.q * (mal ? 0.5 : 1); if (mal) s.avisar(m, "Barras deformes: faltó esperar a que se enfríen.");
      m.dentro = null; while (m.moldes) { yield* s.hacer(m, T.barra, "sacar"); while (!s.meter(s.frente(m), { e: "barra", q }, m.d)) { m.est = "atasco"; yield; } m.moldes--; }
    },
  },
  brazo: {
    *tomar(s, m) { if (m.mano) falla("El brazo ya tiene una barra agarrada. Falta ponerla en la caja."); while (!m.ent.length) { m.est = "espera"; yield; } yield* s.hacer(m, T.brazo, "tomar"); const o = m.ent.shift(); if (o.e !== "barra") { s.avisar(m, "El brazo solo empaca barras."); yield* s.sacar(m, o); return; } m.mano = o; },
    *poner(s, m) { if (!m.mano) falla("El brazo no tiene nada agarrado. Falta tomar una barra."); yield* s.hacer(m, T.brazo, "poner"); if (m.caja.length < 6) m.caja.push(m.mano); else { s.derrames++; m.derrame = (m.derrame || 0) + 1; s.avisar(m, "Se cayó una barra: en la caja solo entran 6."); } m.mano = null; },
    *cerrar(s, m) { if (!m.caja.length) falla("La caja está vacía. Pon barras antes de cerrarla."); yield* s.hacer(m, T.caja, "cerrar"); const c = m.caja; m.caja = []; const o = { e: "caja", n: c.length, q: (c.reduce((a, b) => a + b.q, 0) / c.length) * (c.length === 6 ? 1 : 0.7) }; if (c.length < 6) s.avisar(m, `Caja incompleta: lleva ${c.length} de 6.`); yield* s.sacar(m, o); },
  },
};
export const es = (n, d = 1) => Number(n).toLocaleString("es-EC", { maximumFractionDigits: d, useGrouping: false });
/* Perfecto cerca de 2,5 s; menos o más tiempo baja la calidad */
export const calidadTueste = (t) => { const f = Math.abs(t - T.tueste); return f <= 0.25 ? 1 : Math.max(0.4, 1 - (f - 0.25) * 0.6); };

/* ---------- Informe: dónde se pierde tiempo ---------- */
export function informe(s) {
  const tipos = {};
  for (const m of s.m) if (m.gen) { const q = (tipos[m.t] ||= { n: 0, trabaja: 0, espera: 0, atasco: 0, averia: 0 }); q.n++; for (const k in m.cuenta) q[k] += m.cuenta[k]; }
  for (const q of Object.values(tipos)) { const tot = q.trabaja + q.espera + q.atasco + q.averia || 1; for (const k of ["trabaja", "espera", "atasco", "averia"]) q[k] = Math.round((q[k] * 100) / tot); }
  const roto = s.m.find((m) => m.falla), vacio = Object.keys(tipos).find((t) => !(s.progs[t] || []).length), nom = (t) => MODULOS[t].nombre.toLowerCase(), el = (t) => (/a$/.test(nom(t)) ? "La " : "El ") + nom(t);
  const otras = Object.entries(tipos).filter(([t]) => t !== "tolva").sort((a, b) => b[1].trabaja - a[1].trabaja), sacos = s.gastos / COSTO_CACAO;
  let consejo;
  if (roto) consejo = `${el(roto.t)} se detuvo. ${roto.falla}`;
  else if (vacio) consejo = `${el(vacio)} no tiene programa: tócala en la fábrica y dale instrucciones.`;
  else if (!s.ventas.length) consejo = "No se vendió nada. Revisa que las flechas lleven los productos hasta el camión.";
  else if (s.derrames > sacos * 0.08) consejo = `Se derramaron ${s.derrames} productos. La tolva suelta más rápido de lo que la línea aguanta: espera más, o agrega máquinas.`;
  else if (otras.length && otras[0][1].trabaja >= 78) consejo = `${el(otras[0][0])} casi no descansa: es tu cuello de botella. Pon otra igual, mejórala o acorta su programa.`;
  else if (otras.length && otras.every(([, q]) => q.espera > 35)) consejo = "Tus máquinas pasan esperando. La tolva puede soltar cacao más seguido.";
  else consejo = "Tu línea está equilibrada. Para ganar más, agrega un paso nuevo o mejora tus máquinas.";
  return { tipos, consejo };
}

/* ---------- Del bloque al código Arduino ---------- */
export function codigoDe(tipo, l) {
  const L = [], letras = "ijkmn";
  const ir = (l, n, h) => { for (const b of l) { const s = "  ".repeat(n); if (b.a === "esperar") L.push({ t: `${s}delay(${Math.round(b.s * 1000)});`, b }); else if (b.a === "repetir") { const v = letras[h % 5]; L.push({ t: `${s}for (int ${v} = 0; ${v} < ${b.n}; ${v}++) {`, b }); ir(b.c, n + 1, h + 1); L.push({ t: s + "}", b }); } else L.push({ t: `${s}${tipo}.${b.a}();`, b }); } };
  L.push({ t: `void trabajar_${tipo}() {` }); ir(l, 1, 0); L.push({ t: "}" }); return L;
}
