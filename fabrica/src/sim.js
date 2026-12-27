/* El código maestro. Una sola simulación liviana mueve toda la fábrica: 20 turnos por segundo, sin electrónica y sin azar.
   Cada máquina corre la parte del programa de su tipo como un generador, así un «esperar» no detiene a las demás.
   No sabe nada de la pantalla: se prueba con Node. */
import { MODULOS, FABRICAS, etapas, NIVELES, T, MOLIDO, VARIABLES, FRUTA, BONO, KIT } from "./datos.js";
export const DT = 0.05;
export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // derecha, frente, izquierda, fondo
const vueltas = (s) => Math.max(1, Math.round(s / DT));
class Averia extends Error {}

export const contar = (l) => l.reduce((s, b) => s + 1 + (b.c ? contar(b.c) : 0) + (b.d && b.d.length ? contar(b.d) : 0), 0);
export const contiene = (l, a) => l.some((b) => b.a === a || (b.c && contiene(b.c, a)) || (Array.isArray(b.d) && contiene(b.d, a)));
/* Con qué dibujo se ve un producto: la fruta cambia según su color */
export const clave = (o) => (o.e === "grano" && o.c ? o.c : o.e);

export class Sim {
  constructor({ mapa, progs = {}, niveles = {}, fab = 1 }) {
    Object.assign(this, { fab, progs, niveles, t: 0, n: 0, ingresos: 0, gastos: 0, ventas: [], derrames: 0, avisos: [], m: [], celda: new Map(), led: 0, kit: { kboton: 0, kperilla: 512, kluz: 600 } });
    for (const q of mapa) this.agregar(q);
  }
  agregar(q) {
    const m = { id: q.id, t: q.t, x: q.x, y: q.y, d: q.d, da: q.da, cols: q.cols, nf: 0, ent: [], est: "espera", cuenta: { trabaja: 0, espera: 0, atasco: 0, averia: 0 }, act: null, k: 0, turno: 0 };
    this.m.push(m); this.celda.set(q.x + "," + q.y, m); this.arrancar(m); return m;
  }
  quitar(id) { const i = this.m.findIndex((m) => m.id === id); if (i < 0) return; const [m] = this.m.splice(i, 1); this.celda.delete(m.x + "," + m.y); }
  /* Cambiar el programa de un tipo vuelve a empezar solo esas máquinas */
  reprogramar(t) { for (const m of this.m) if (m.t === t) this.arrancar(m); }
  arrancar(m) {
    if (!MODULOS[m.t].acciones) return;
    Object.assign(m, { dentro: null, fuego: false, tueste: 0, giros: 0, moldes: 0, frio: 0, mano: null, caja: [], vars: { x: 0, y: 0, n: 0 }, temp: 25, tostado: 0, quema: 0, abierta: false, llenos: [0, 0, 0, 0], molde: 0, pos: null, abajo: false, saca: null, nivel: 0, cal: 1, jarra: 0, perdido: 0, mi: 0, md: 0, lleva: [], rob: m.t === "robot" ? { x: m.x, y: m.y, a: (m.d * Math.PI) / 2 } : null, act: null, bloque: null, falla: null, est: "espera" });
    m.gen = this.siempre(m);
  }
  en(x, y) { return this.celda.get(x + "," + y); }
  frente(m, d = m.d) { return this.en(m.x + DIR[d][0], m.y + DIR[d][1]); }
  /* Cómo se dibuja un tramo: recto, o curva si entra por un solo lado. Las cintas y la línea negra usan lo mismo */
  forma(m) {
    const linea = m.t === "linea", viene = (d) => { const n = this.en(m.x - DIR[d][0], m.y - DIR[d][1]); if (!n) return false; if (linea) return (n.t === "linea" || n.t === "robot") && n.d === d; return !MODULOS[n.t].adorno && !MODULOS[n.t].piso && n.t !== "camion" && n.t !== "robot" && (n.d === d || (["repartidor", "clasificadora", "camara"].includes(n.t) && (n.d + 2) % 4 !== d)); };
    if (viene(m.d)) return 0; const a = viene((m.d + 1) % 4), b = viene((m.d + 3) % 4); return a && !b ? 1 : b && !a ? -1 : 0;
  }
  /* Distancia de un punto al centro de la línea negra, en casillas; null si ahí no hay camino */
  aLinea(x, y) {
    const m = this.en(Math.round(x), Math.round(y)); if (!m) return null; const dx = x - m.x, dy = y - m.y, [ux, uy] = DIR[m.d], a = dx * ux + dy * uy, b = dy * ux - dx * uy;
    if (m.t === "robot") return Math.abs(b); if (m.t === "muelle") return Math.min(Math.abs(dx), Math.abs(dy)); if (m.t !== "linea") return null;
    m.lado ??= this.forma(m); return m.lado ? Math.abs(Math.hypot(a - 0.5, b + 0.5 * m.lado) - 0.5) : Math.abs(b);
  }
  estacion(m) { const n = this.en(Math.round(m.rob.x), Math.round(m.rob.y)); return n === m ? 1 : n && n.t === "muelle" ? 2 : 0; }
  andar(m) {
    const r = m.rob, k = (DT * this.vel(m) * 1.5) / 100, v = ((m.mi + m.md) / 2) * k; r.a += ((m.mi - m.md) * k) / 0.32; r.x += Math.cos(r.a) * v; r.y += Math.sin(r.a) * v;
    const q = this.aLinea(r.x, r.y); if (q === null || q > 0.4) { m.mi = m.md = 0; falla("El robot se salió de la línea. Revisa qué rueda debe ir más lento cuando cada sensor ve negro."); }
  }
  get ganancia() { return this.ingresos - this.gastos; }
  avisar(m, txt) { if (this.avisos.length < 200) this.avisos.push({ id: m.id, t: this.t, txt }); }

  /* ¿Entra este producto en la casilla n, viniendo en dirección d? */
  meter(n, o, d) {
    if (!n || MODULOS[n.t].adorno || MODULOS[n.t].piso || MODULOS[n.t].fuente || (n.t !== "camion" && (n.d + 2) % 4 === d)) return false;
    if (n.t === "camion") { if (n.pausa > 0) return false; n.pausa = 4; this.vender(n, o); return true; }
    if (n.t === "cinta" || n.t === "repartidor") { if (n.item) return false; n.item = o; n.p = 0; n.de = d; return true; }
    if (n.ent.length >= (n.t === "robot" ? 6 : 1)) return false;
    n.ent.push(o); n.deEnt = d; return true;
  }
  vender(m, o, bono = 1) {
    const v = Math.round(etapas(this.fab)[o.e].valor * o.q * (o.e === "caja" ? o.n / 6 : 1) * bono * 10) / 10;
    this.ingresos += v; m.golpe = 1; this.ventas.push({ e: o.e, q: o.q, n: o.n, c: o.c, v, t: this.t, id: m.id });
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
        if (m.t === "hornoe") { const v = DT * this.vel(m); m.temp = Math.max(25, Math.min(260, m.temp + v * (m.fuego ? 70 : -8))); if (m.dentro) { if (m.temp > 190) m.quema += v; else if (m.temp >= 140) m.tostado += (v * 100) / 1.5; } }
        if (m.t === "dosificadora") { if (m.abierta && m.molde) { const i = m.molde - 1, a = m.llenos[i]; m.llenos[i] = Math.min(1.3, a + (DT * this.vel(m)) / T.molde); if (a <= 1.25 && m.llenos[i] > 1.25) { this.derrames++; this.avisar(m, `El molde ${m.molde} se derramó: la válvula estuvo abierta mucho tiempo.`); } m.frio = 0; } else m.frio += DT * this.vel(m); }
        if (m.moldes) m.frio += DT * this.vel(m);
        if (m.t === "tanque" && m.abierta) {
          if (!m.jarra && m.ent.length) { const o = m.ent.shift(); if (o.e === "pasta") { m.jarra = 20; m.jq = o.q; } else this.avisar(m, "Al tanque solo le sirve el jugo: lo demás se perdió."); }
          if (m.jarra) { const d = Math.min(m.jarra, 25 * DT * this.vel(m)); m.jarra = Math.max(0, m.jarra - d); m.cal = (m.cal * m.nivel + m.jq * d) / (m.nivel + d); m.nivel += d; if (m.nivel > 100) { m.perdido += m.nivel - 100; m.nivel = 100; if (m.perdido >= 5) { m.perdido -= 5; this.derrames++; this.avisar(m, "El tanque se derramó: el nivel llegó a 100 % con la entrada abierta."); } } }
        }
        if (!m.falla) try { if (m.rob && (m.mi || m.md)) this.andar(m); m.gen.next(); } catch (e) { if (!(e instanceof Averia)) throw e; m.falla = e.message; m.est = "averia"; m.act = null; m.mi = m.md = 0; this.avisar(m, e.message); }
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
      else if (b.a === "var") { m.vars[b.v] = this.valor(m, b.n); m.est = "trabaja"; }
      else if (b.a === "sumar") { m.vars[b.v] += this.valor(m, b.n); m.est = "trabaja"; }
      else if (b.a === "si") yield* this.lista(m, this.cumple(m, b) ? b.c : b.d);
      else if (b.a === "rhasta") while (!this.cumple(m, b)) { const n = this.n; m.est = "trabaja"; yield* this.lista(m, b.c); if (this.n === n) yield; m.bloque = b; }
      else if (b.a === "led") { this.led = b.n ? 1 : 0; m.est = "trabaja"; }
      else if (b.a === "hasta") { while (!this.cumple(m, b)) { m.est = m.dentro ? "trabaja" : "espera"; yield; } }
      else yield* ACCIONES[m.t][b.a](this, m, b);
    }
  }
  valor(m, v) { return typeof v === "string" ? m.vars[v] || 0 : v; }
  /* Lo que marca un sensor ahora mismo */
  sensor(m, s) { if (s === "temperatura") return Math.round(m.temp); if (s === "tueste") return Math.round(m.tostado); if (s === "cinta") { const f = this.frente(m); return f && f.item ? 1 : 0; }
    if (s in KIT) return this.kit[s]; if (s in m.vars) return m.vars[s]; if (s === "color") return m.dentro ? m.dentro.luz ?? 0 : 0; if (s === "nivel") return Math.round(m.nivel); if (s === "estacion") return this.estacion(m); if (s === "carga") return m.lleva.length;
    if (s === "izq" || s === "der") { const r = m.rob, l = s === "der" ? 0.11 : -0.11, q = this.aLinea(r.x + Math.cos(r.a) * 0.2 - Math.sin(r.a) * l, r.y + Math.sin(r.a) * 0.2 + Math.cos(r.a) * l); return q !== null && q < 0.075 ? 1 : 0; } return 0;
  }
  cumple(m, b) { const a = this.sensor(m, b.s), c = this.valor(m, b.n); return b.op === ">" ? a > c : b.op === "<" ? a < c : a === c; }
  *pausa(s) { if (s > 0) for (let i = vueltas(s); i--;) yield; }
  *hacer(m, s, act) { m.est = "trabaja"; m.act = act; const n = vueltas(s / this.vel(m)); for (let i = 1; i <= n; i++) { m.k = i / n; yield; } m.act = null; }
  *tomarEntrada(m) { while (!m.ent.length) { m.est = "espera"; yield; } yield* this.hacer(m, T.mano, "recibir"); return m.ent.shift(); }
  *sacar(m, o) { m.saca = clave(o); yield* this.hacer(m, T.mano, "entregar"); while (!this.meter(this.frente(m), o, m.d)) { m.est = "atasco"; yield; } }
  /* Lo que no es para esta máquina no la rompe: lo devuelve igual y avisa */
  *soloAcepta(m, e, texto) {
    for (;;) { const o = yield* this.tomarEntrada(m); if (o.e === e) return o; this.avisar(m, texto); yield* this.sacar(m, o); }
  }
}
const falla = (t) => { throw new Averia(t); };
const TOLVA = {
    *soltar(s, m) {
      const o = { e: m.da || "grano", q: 1 }; if (s.fab === 3 && o.e === "grano") { const l = m.cols || FRUTA.orden; o.c = l[m.nf % l.length]; o.luz = FRUTA.luz[o.c] + FRUTA.varia[m.nf % FRUTA.varia.length]; o.q = FRUTA.q[o.c]; m.nf++; }
      m.saca = clave(o); yield* s.hacer(m, T.soltar, "soltar"); s.gastos += FABRICAS[s.fab].costo;
      if (!s.meter(s.frente(m), o, m.d)) { s.derrames++; m.derrame = (m.derrame || 0) + 1; s.avisar(m, s.frente(m) ? "Se derramó un saco: la cinta todavía estaba ocupada." : "Se derramó un saco: la tolva no apunta a una cinta."); }
    },
};
/* Empuja la fruta a un lado: 0 adelante, 1 derecha, 3 izquierda */
function* empujar(s, m, lado) {
  if (!m.dentro) falla("No hay fruta para mandar. Falta recibir."); const d = (m.d + lado) % 4, n = s.frente(m, d); if (!n || MODULOS[n.t].adorno || MODULOS[n.t].piso) falla(`${["Adelante", "A la derecha", "", "A la izquierda"][lado]} no hay cinta ni camión que reciba la fruta.`);
  m.hacia = lado; m.saca = clave(m.dentro); yield* s.hacer(m, T.empuje, "empujar"); while (!s.meter(n, m.dentro, d)) { m.est = "atasco"; yield; } m.dentro = null;
}
const ACCIONES = {
  tolva: TOLVA, tolvas: TOLVA,
  clasificadora: {
    *recibir(s, m) { if (m.dentro) falla("Todavía hay una fruta adentro. Falta mandarla a algún lado antes de recibir otra."); m.dentro = yield* s.soloAcepta(m, "grano", "La clasificadora solo mira fruta."); },
    *adelante(s, m) { yield* empujar(s, m, 0); }, *derecha(s, m) { yield* empujar(s, m, 1); }, *izquierda(s, m) { yield* empujar(s, m, 3); },
  },
  camara: {
    *separar(s, m) { m.dentro = yield* s.soloAcepta(m, "grano", "La cámara solo mira fruta."); yield* s.hacer(m, T.foto, "foto"); let l = { verde: 3, mala: 1 }[m.dentro.c] || 0; const n = s.frente(m, (m.d + l) % 4); if (l && (!n || MODULOS[n.t].adorno || MODULOS[n.t].piso)) { s.avisar(m, `Un mango ${FRUTA.nombre[m.dentro.c]} siguió adelante: a la ${l === 3 ? "izquierda" : "derecha"} no hay quién lo reciba.`); l = 0; } yield* empujar(s, m, l); },
  },
  tanque: {
    *abrir(s, m) { m.est = "trabaja"; m.abierta = true; }, *cerrar(s, m) { m.est = "trabaja"; m.abierta = false; },
    *botella(s, m) {
      yield* s.hacer(m, T.botella, "botella"); if (m.nivel < 0.5) { s.avisar(m, "No salió nada: el tanque está vacío."); return; } const f = Math.min(1, m.nivel / 5), o = { e: "barra", q: m.cal * (f < 0.99 ? 0.4 : 1) }; m.nivel = Math.max(0, m.nivel - 5);
      if (f < 0.99) s.avisar(m, "Salió una botella a medias: el nivel estaba muy bajo."); while (!s.meter(s.frente(m), o, m.d)) { m.est = "atasco"; yield; }
    },
  },
  robot: {
    *cargar(s, m) {
      if (s.estacion(m) !== 1) falla("El robot no está en su base: aquí no hay nada que cargar."); m.mi = m.md = 0; const r = m.rob, a = (m.d * Math.PI) / 2;
      if (r.x !== m.x || r.y !== m.y || r.a !== a) { const g = { ...r }; let da = (a - g.a) % (2 * Math.PI); if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; m.est = "trabaja"; for (let i = 1; i <= 8; i++) { r.x = g.x + ((m.x - g.x) * i) / 8; r.y = g.y + ((m.y - g.y) * i) / 8; r.a = g.a + (da * i) / 8; yield; } r.x = m.x; r.y = m.y; r.a = a; }
      if (m.lleva.length >= 6) falla("El robot ya lleva 6 productos: no entra ni uno más."); while (!m.ent.length) { m.est = "espera"; yield; } yield* s.hacer(m, T.subir, "subir"); m.lleva.push(m.ent.shift());
    },
    *motores(s, m, b) { const v = (k) => Math.max(-100, Math.min(100, s.valor(m, b[k]))); m.mi = v("i"); m.md = v("d"); m.est = "trabaja"; },
    *vuelta(s, m) { m.mi = m.md = 0; const a = m.rob.a; m.est = "trabaja"; const n = vueltas(T.giro / s.vel(m)); for (let i = 1; i <= n; i++) { m.rob.a = a + (Math.PI * i) / n; yield; } },
    *descargar(s, m) {
      if (s.estacion(m) !== 2) falla("El robot no está en el supermercado: aquí no puede descargar."); m.mi = m.md = 0; const r = m.rob, n = s.en(Math.round(r.x), Math.round(r.y)); if (Math.abs(Math.cos(r.a)) > 0.7) r.y = n.y; else r.x = n.x; r.a = (Math.round(r.a / (Math.PI / 2)) * Math.PI) / 2;
      if (!m.lleva.length) s.avisar(m, "El robot llegó vacío al supermercado."); while (m.lleva.length) { yield* s.hacer(m, T.bajar, "bajar"); s.vender(n, m.lleva.pop(), BONO); }
    },
  },
  hornoe: {
    *recibir(s, m) { if (m.dentro) falla("El horno ya tiene cacao adentro. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, "grano", "Al horno solo le sirve el cacao crudo."); m.tostado = 0; m.quema = 0; },
    *encender(s, m) { m.est = "trabaja"; m.fuego = true; yield; },
    *apagar(s, m) { m.est = "trabaja"; m.fuego = false; yield; },
    *entregar(s, m) {
      if (!m.dentro) falla("El horno está vacío: no hay nada que entregar. Falta recibir."); const o = m.dentro, t = m.tostado; m.dentro = null;
      if (m.quema > 0.3 || t > 200) { o.e = "quemado"; s.avisar(m, m.quema > 0.3 ? `Se quemó: el horno pasó de 190 °C.` : "Se quemó: se quedó adentro demasiado tiempo."); }
      else if (t < 50) s.avisar(m, `Salió crudo: el tueste solo llegó a ${Math.round(t)} %.`); else { o.e = "tostado"; o.q = t < 95 ? t / 100 : t <= 130 ? 1 : 0.8; }
      yield* s.sacar(m, o);
    },
  },
  dosificadora: {
    *recibir(s, m) { if (m.dentro) falla("La dosificadora ya tiene pasta. Primero hay que sacar las barras."); m.dentro = yield* s.soloAcepta(m, "pasta", "A la dosificadora solo le sirve la pasta de chocolate."); m.llenos = [0, 0, 0, 0]; },
    *ir(s, m, b) { const n = s.valor(m, b.n); if (m.abierta) falla("La boquilla se movió con la válvula abierta y chorreó. Falta cerrarla antes."); if (!(Number.isInteger(n) && n >= 1 && n <= 4)) falla(`El molde ${es(n)} no existe: van del 1 al 4.`); m.de0 = m.molde || 1; m.a0 = n; yield* s.hacer(m, T.eje * Math.max(1, Math.abs(n - m.de0)), "ir"); m.molde = n; },
    *abrir(s, m) { if (!m.dentro) falla("No hay pasta. Falta recibir antes de abrir la válvula."); if (!m.molde) falla("La boquilla no está sobre ningún molde. Falta «ir al molde»."); m.est = "trabaja"; m.abierta = true; yield; },
    *cerrar(s, m) { m.est = "trabaja"; m.abierta = false; yield; },
    *entregar(s, m) {
      if (m.abierta) falla("La válvula sigue abierta. Falta cerrarla."); if (!m.llenos.some((v) => v > 0.1)) falla("Los moldes están vacíos: no hay barras que sacar.");
      const mal = m.frio < T.enfriar - 1e-9, q0 = m.dentro.q * (mal ? 0.5 : 1); if (mal) s.avisar(m, "Barras deformes: faltó esperar a que se enfríen."); else if (m.llenos.some((v) => v > 0.1 && v < 0.8)) s.avisar(m, "Salieron barras flacas: la válvula se cerró muy pronto."); m.dentro = null;
      for (let i = 0; i < 4; i++) { const v = m.llenos[i]; if (v <= 0.1) continue; m.saca = "barra"; yield* s.hacer(m, T.barra, "sacar"); while (!s.meter(s.frente(m), { e: "barra", q: q0 * (v < 0.8 ? v : 1) }, m.d)) { m.est = "atasco"; yield; } m.llenos[i] = 0; }
    },
  },
  brazoxy: {
    *viaje(s, m, a) { if (m.abajo) falla("La pinza chocó: estaba abajo. Falta subir antes de moverse."); const de = m.pos || { x: 0, y: 1.5 }, h = a || { x: 0, y: 1.5 }; m.de0 = de; m.a0 = h; yield* s.hacer(m, T.eje * Math.hypot(h.x - de.x, h.y - de.y), "mover"); m.pos = a; },
    *cinta(s, m) { yield* ACCIONES.brazoxy.viaje(s, m, null); },
    *mover(s, m, b) { const x = s.valor(m, b.x), y = s.valor(m, b.y); if (![1, 2, 3].includes(x) || ![1, 2].includes(y)) falla(`El lugar x ${es(x)}, y ${es(y)} está fuera de la caja: x va de 1 a 3 y y va de 1 a 2.`); yield* ACCIONES.brazoxy.viaje(s, m, { x, y }); },
    *bajar(s, m) { yield* s.hacer(m, T.pinza, m.abajo ? "quieta" : "bajar"); m.abajo = true; },
    *subir(s, m) { yield* s.hacer(m, T.pinza, m.abajo ? "subir" : "quieta"); m.abajo = false; },
    *agarrar(s, m) {
      if (m.mano) falla("La pinza ya tiene una barra."); if (m.pos) falla("Aquí no hay barras que agarrar. Primero ve a la cinta."); if (!m.abajo) falla("La pinza está arriba y no alcanza la barra. Falta bajar.");
      for (;;) { while (!m.ent.length) { m.est = "espera"; yield; } yield* s.hacer(m, T.pinza, "quieta"); const o = m.ent.shift(); if (o.e === "barra") { m.mano = o; return; } s.avisar(m, "El brazo solo empaca barras."); yield* s.sacar(m, o); }
    },
    *soltar(s, m) {
      if (!m.mano) falla("La pinza está vacía: no hay nada que soltar. Falta agarrar."); if (!m.pos) falla("Soltó la barra otra vez en la cinta. Falta moverse a un lugar de la caja.");
      yield* s.hacer(m, T.pinza, "quieta"); if (!m.abajo) { s.derrames++; m.mano = null; s.avisar(m, "La barra se cayó desde arriba y se rompió. Falta bajar antes de soltar."); return; }
      if (m.caja.some((c) => c.x === m.pos.x && c.y === m.pos.y)) falla(`En x ${m.pos.x}, y ${m.pos.y} ya hay una barra. Cada una va en un lugar distinto.`); m.caja.push({ ...m.mano, ...m.pos }); m.mano = null;
    },
    *cerrar(s, m) { if (m.abajo) falla("La tapa chocó con la pinza. Falta subir antes de cerrar la caja."); yield* ACCIONES.brazo.cerrar(s, m); },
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
    *recibir(s, m) { if (m.dentro) falla("El molino ya tiene cacao. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, s.fab === 3 ? "grano" : "tostado", "Al molino solo le sirve el cacao tostado."); m.giros = 0; },
    *girar(s, m) { if (!m.dentro) falla("El molino está vacío: falta recibir cacao antes de dar vueltas."); yield* s.hacer(m, T.vuelta, "girar"); m.giros++; },
    *entregar(s, m) {
      if (!m.dentro) falla("El molino está vacío: no hay nada que entregar. Falta recibir.");
      const o = m.dentro; m.dentro = null;
      if (o.c === "mala") { s.gastos += FRUTA.lavar; s.avisar(m, `Entró un mango dañado: hubo que botar el jugo y lavar la máquina. Costó $${FRUTA.lavar}.`); return; } if (o.c === "verde") { o.q = 0.3; s.avisar(m, "Entró un mango verde: el jugo salió ácido y vale mucho menos."); }
      if (m.giros) { o.e = "pasta"; delete o.c; o.q *= MOLIDO[Math.min(m.giros, MOLIDO.length - 1)]; } else s.avisar(m, "Salió sin moler: faltó dar vueltas.");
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
  const roto = s.m.find((m) => m.falla), vacio = Object.keys(tipos).find((t) => !(s.progs[t] || []).length), nom = (t) => MODULOS[t].nombre.toLowerCase(), el = (t) => (/a$/.test(nom(t).split(" ")[0]) ? "La " : "El ") + nom(t);
  const otras = Object.entries(tipos).filter(([t]) => !MODULOS[t].fuente).sort((a, b) => b[1].trabaja - a[1].trabaja), sacos = s.gastos / FABRICAS[s.fab].costo;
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

const usaVar = (l, v) => l.some((b) => b.v === v || b.x === v || b.y === v || b.n === v || b.s === v || b.i === v || b.d === v || (b.c && usaVar(b.c, v)) || (Array.isArray(b.d) && usaVar(b.d, v)));
export { usaVar };
/* ---------- Del bloque al código Arduino ---------- */
export function codigoDe(tipo, l) {
  const L = [], letras = "ijkmo", cond = (b) => (b.s === "kboton" ? `(${KIT.kboton[2]}) == ${b.n}` : `${b.s in KIT ? KIT[b.s][2] : VARIABLES.includes(b.s) ? b.s : `${tipo}.${b.s}()`} ${b.op === "=" ? "==" : b.op} ${b.n}`);
  const ir = (l, n, h) => { for (const b of l) { const s = "  ".repeat(n); if (b.a === "esperar") L.push({ t: `${s}delay(${Math.round(b.s * 1000)});`, b }); else if (b.a === "repetir") { const v = letras[h % 5]; L.push({ t: `${s}for (int ${v} = 0; ${v} < ${b.n}; ${v}++) {`, b }); ir(b.c, n + 1, h + 1); L.push({ t: s + "}", b }); } else if (b.a === "var") L.push({ t: `${s}${b.v} = ${b.n};`, b }); else if (b.a === "sumar") L.push({ t: `${s}${b.v} = ${b.v} + ${b.n};`, b }); else if (b.a === "hasta") L.push({ t: `${s}while (!(${cond(b)})) { delay(50); }`, b }); else if (b.a === "led") L.push({ t: `${s}digitalWrite(10, ${b.n ? "HIGH" : "LOW"});`, b });
    else if (b.a === "si") { L.push({ t: `${s}if (${cond(b)}) {`, b }); ir(b.c, n + 1, h); if (b.d.length) { L.push({ t: s + "} else {", b }); ir(b.d, n + 1, h); } L.push({ t: s + "}", b }); } else if (b.a === "rhasta") { L.push({ t: `${s}while (!(${cond(b)})) {`, b }); ir(b.c, n + 1, h); L.push({ t: s + "}", b }); } else { const ps = (MODULOS[tipo].acciones.find((q) => q[0] === b.a) || [])[3] || []; L.push({ t: `${s}${tipo}.${b.a}(${ps.map(([k]) => b[k]).join(", ")});`, b }); } } };
  const usa = VARIABLES.filter((v) => usaVar(l, v)); if (usa.length) L.push({ t: `int ${usa.map((v) => v + " = 0").join(", ")};` });
  L.push({ t: `void trabajar_${tipo}() {` }); ir(l, 1, 0); L.push({ t: "}" }); return L;
}

/* Deja solo lo que el juego entiende: sirve para lo guardado y para las fábricas que llegan de otros alumnos */
export function limpiar(l, t, h = 0) {
  if (!Array.isArray(l) || h > 6 || !MODULOS[t]?.acciones) return []; const num = (v, d = 0) => (VARIABLES.includes(v) ? v : Number.isFinite(+v) ? Math.max(-100, Math.min(1023, +v)) : d), r = [];
  for (const b of l.slice(0, 120)) {
    if (!b) continue; const q = MODULOS[t].acciones.find((k) => k[0] === b.a);
    if (b.a === "esperar") r.push({ a: b.a, s: Math.max(0, Math.min(99, +b.s || 0)) }); else if (b.a === "repetir") r.push({ a: b.a, n: Math.max(0, Math.min(99, Math.round(+b.n) || 0)), c: limpiar(b.c, t, h + 1) });
    else if ((b.a === "var" || b.a === "sumar") && VARIABLES.includes(b.v)) r.push({ a: b.a, v: b.v, n: num(b.n) }); else if (["hasta", "si", "rhasta"].includes(b.a)) { if ((Object.hasOwn(MODULOS[t].sensores || {}, b.s) || Object.hasOwn(KIT, b.s) || VARIABLES.includes(b.s)) && ["<", ">", "="].includes(b.op)) r.push({ a: b.a, s: b.s, op: b.op, n: num(b.n), ...(b.a === "hasta" ? {} : { c: limpiar(b.c, t, h + 1) }), ...(b.a === "si" ? { d: limpiar(b.d, t, h + 1) } : {}) }); }
    else if (b.a === "led") r.push({ a: b.a, n: +b.n ? 1 : 0 });
    else if (q) r.push(Object.fromEntries([["a", b.a], ...(q[3] || []).map(([k]) => [k, num(b[k], 1)])]));
  }
  return r;
}
