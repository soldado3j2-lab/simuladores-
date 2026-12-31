/* El código maestro. Una sola simulación liviana mueve toda la fábrica: 20 turnos por segundo, sin electrónica y sin azar.
   Cada máquina corre la parte del programa de su tipo como un generador, así un «esperar» no detiene a las demás.
   No sabe nada de la pantalla: se prueba con Node. */
import { MODULOS, FABRICAS, etapas, NIVELES, T, MOLIDO, VARIABLES, FRUTA, BONO, KIT, LEDS, TARIMA, FRUTAS, CONST, CAPAS, FIGURAS, TABLA, PINTURAS, LATA, HOJAS, PEDIDO, PRO, kitQuieto } from "./datos.js";
import { fisica, inicioPro, prender, sensorPro } from "./fisica.js"; import { senales } from "./tablero.js"; import { LECHE, inicioLeche, fisicaLeche, sensorLeche, accionesLeche } from "./leche.js"; import { ES_PROCESO, inicioProceso, fisicaProceso, sensorProceso, accionesProceso } from "./procesos.js"; import { nuevaDe, accionesNuevas, dibujo, UNIDAD } from "./nuevas.js";
export const DT = 0.05;
export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // derecha, frente, izquierda, fondo
const vueltas = (s) => Math.max(1, Math.round(s / DT));
class Averia extends Error {}

export const contar = (l) => l.reduce((s, b) => s + 1 + (b.c ? contar(b.c) : 0) + (b.d && b.d.length ? contar(b.d) : 0), 0);
export const contiene = (l, a) => l.some((b) => b.a === a || (b.c && contiene(b.c, a)) || (Array.isArray(b.d) && contiene(b.d, a)));
/* Con qué dibujo se ve un producto: la fruta cambia según su color */
const CON_SABOR = ["fruta", "pulpa", "pasta", "barra", "pieza", "mojada"];
export const clave = (o) => (o.pinta ? dibujo(o) : o.ban && o.e === "barra" ? "barra_ban" : o.golpe ? o.e + "_golpe" : o.e === "grano" && o.c ? o.c : o.fr && o.fr !== "coco" && CON_SABOR.includes(o.e) ? o.e + "_" + o.fr + (o.col ? "_" + o.col : "") : o.e);
/* Lo que hereda un producto de lo que tiene adentro: su sabor y cuánto vale. Solo existe en la fábrica de helados */
const premio = (l) => (l.some((o) => o && o.ex) ? { ex: l.reduce((s, o) => s + (o.ex || 1), 0) / l.length } : {}); // lo que suman los pasos de procesos.js
const sabor = (...l) => ({ ...premio(l), ...(l[0] && l[0].v ? { v: l.reduce((s, o) => s + o.v, 0) / l.length, fr: l.every((o) => o.fr === l[0].fr) ? l[0].fr : "surtido", ...(l[0].col || l[0].cols ? { cols: l.flatMap((o) => o.cols || [o.col]) } : {}) } : {}) });

export class Sim {
  constructor({ mapa, progs = {}, niveles = {}, fab = 1, hoja = 0, pros = {} }) {
    Object.assign(this, { fab, progs, pros, niveles, t: 0, n: 0, ingresos: 0, gastos: 0, ventas: [], derrames: 0, avisos: [], m: [], celda: new Map(), porFruta: {}, nl: 0, hoja: HOJAS[hoja % HOJAS.length], ped: 0, leds: { r: 0, a: 0, v: 0 }, pitos: 0, senal: 0, kit: kitQuieto() });
    for (const q of mapa) this.agregar(q);
    this.sanas = mapa.some((q) => q.sanas); /* en los primeros ejercicios de enlatados todavía no hay latas falladas */
  }
  agregar(q) {
    const m = { id: q.id, t: q.t, x: q.x, y: q.y, d: q.d, da: q.da, fr: q.fr, cols: q.cols, pesos: q.pesos, o: q.o || {}, nf: 0, ent: [], est: "espera", cuenta: { trabaja: 0, espera: 0, atasco: 0, averia: 0 }, act: null, k: 0, turno: 0 };
    this.m.push(m); this.celda.set(q.x + "," + q.y, m); this.arrancar(m); return m;
  }
  quitar(id) { const i = this.m.findIndex((m) => m.id === id); if (i < 0) return; const [m] = this.m.splice(i, 1); this.celda.delete(m.x + "," + m.y); }
  /* Cambiar el programa de un tipo vuelve a empezar solo esas máquinas */
  reprogramar(t) { for (const m of this.m) if (m.t === t) this.arrancar(m); }
  arrancar(m) {
    if (!MODULOS[m.t].acciones) return;
    Object.assign(m, { dentro: null, fuego: false, tueste: 0, giros: 0, moldes: 0, frio: 0, mano: null, caja: [], ncaja: 0, giraV: 0, cru: { on: false, k: 0, t: 0 }, vars: { x: 0, y: 0, n: 0 }, hondo: 0, tarima: [], ang: { b: 90, a: 60 }, motor: false, escarcha: 0, mezcla: 0, sab: {}, tanques: {}, capas: [], dura: true, revuelta: false, temp: m.t === "congelador" ? 8 : 25, punta: { x: 0, y: 0 }, cortes: [], resist: 0, pot: 0, lat: null, pp: 0, resto: 0, regado: 0, cabeza: { abajo: false, tapa: false }, nt: m.nt || 0, estante: m.t === "almacen" ? Array(6).fill(null) : null, np: 0, enCinta: true, seco: 0, color: 0, tostado: 0, quema: 0, abierta: false, llenos: [0, 0, 0, 0], molde: 0, pos: null, abajo: false, saca: null, nivel: 0, cal: 1, calx: 1, jarra: 0, perdido: 0, mi: 0, md: 0, lleva: [], rob: m.t === "robot" ? { x: m.x, y: m.y, a: (m.d * Math.PI) / 2 } : null, act: null, bloque: null, falla: null, est: "espera" });
    m.pro = !!MODULOS[m.t].pro && (!!this.pros[m.t] || contiene(this.progs[m.t] || [], "pin")); if (m.pro) Object.assign(m, inicioPro(m.t)); if (m.t === "brazoang") this.tarimaNueva(m);
    if (MODULOS[m.t].fab === 7) Object.assign(m, inicioLeche(), m.t === "pasteurizador" ? { temp: 22 } : {}); if (ES_PROCESO(m.t)) Object.assign(m, inicioProceso()); if (nuevaDe(m.t)) Object.assign(m, nuevaDe(m.t).inicio(m.t)); m.permiso = false; m.gen = m.mano2 ? this.aMano(m) : this.siempre(m);
  }
  /* En algunos ejercicios la tarima llega con cajas puestas (o.puestas: una lista de [lugar, piso] por tarima) */
  tarimaNueva(m) { const l = m.o.puestas; m.tarima = l ? l[m.ncaja++ % l.length].map(([i, h]) => ({ e: "caja", n: 6, q: 1, v: 1, fr: "coco", i, h })) : []; }
  /* El montacargas que cruza el camino del robot. Nunca arranca con el robot encima: espera a que se aleje */
  cruzar(m) {
    const q = m.o.cruce, c = m.cru, r = m.rob, d = Math.hypot(r.x - q.x, r.y - q.y), v = m.mi || m.md; c.t += DT;
    if (!c.on && c.t >= q.cada && d > 1) Object.assign(c, { on: true, k: 0, v: 1 - (c.v || 0) }); if (c.on) { c.k += DT / q.dura; if (c.k >= 1) Object.assign(c, { on: false, k: 0, t: 0 }); else if (v && d < 0.6) { m.mi = m.md = 0; falla("El robot chocó con el montacargas. Cuando el sensor «algo adelante» marca 1, hay que parar."); } }
  }
  /* Congelador: el motor enfría y junta escarcha; apagado, al revés */
  helar(m) {
    const v = DT * this.vel(m); if (m.motor) { m.temp = Math.max(-35, m.temp - v * 8 * (1 - m.escarcha / 140)); m.escarcha += 9 * v; if (m.escarcha >= 100) { m.motor = false; falla("El motor se tapó de hielo: la escarcha llegó a 100. Hay que apagarlo antes."); } } else { m.temp = Math.min(10, m.temp + 2.5 * v); m.escarcha = Math.max(0, m.escarcha - 14 * v); }
    if (m.ent.length && m.mezcla <= 8) { const o = m.ent.shift(); if (o.e === "pasta") { m.cal = (m.cal * m.mezcla + o.q * 4) / (m.mezcla + 4); if (o.v) m.sab = { fr: o.fr, v: ((m.sab.v || 0) * m.mezcla + o.v * 4) / (m.mezcla + 4) }; m.mezcla += 4; } else this.avisar(m, "Al congelador solo le sirve la mezcla: lo demás se perdió."); }
  }
  /* Horno de pintura: el aire sigue a la resistencia con retraso. Además entran corrientes de aire, frías y calientes, cada 18 s:
     por eso una potencia fija no alcanza y hay que corregir */
  hornear(m) {
    const v = DT * this.vel(m), T0 = m.temp, C = m.o.tonos && m.dentro ? m.o.tonos[m.dentro.col] || 60 : 60; m.resist += ((m.pot - m.resist) * v) / 0.3; const aire = 25 + 14 * Math.sin((this.t * 2 * Math.PI) / 18); m.temp += ((aire + m.resist * 0.9 - m.temp) * v) / 1.8; if (!m.dentro) return;
    if (T0 >= C - 15) m.seco = Math.min(100, m.seco + v * (T0 >= C - 4 ? 110 : 45)); if (T0 > C + 4) { m.dentro.q = Math.max(0.2, m.dentro.q - v * 0.8); if (!m.burbuja) { m.burbuja = true; this.avisar(m, `La pintura hizo burbujas: el horno llegó a ${Math.round(T0)} °C.`); } }
  }
  /* Enlatados: una lata nueva. Cada tantas llega una golpeada */
  lata(e = "grano", m = null) { const i = ++this.nl, o = { e, q: 1, peso: 0, cierre: 0, i }; if (!this.sanas && i % LATA.golpe === 5) o.golpe = 1; if (e === "llena" || e === "barra") o.peso = m && m.pesos ? m.pesos[i % m.pesos.length] : 158 + (i % 3) * 3; if (e === "barra") { o.cierre = 100; if (!this.sanas && i % LATA.fuga === 3) o.fuga = 1; } return this.notaLata(o); }
  /* Lo que vale una lata: mal si está golpeada, con fuga o sin sellar bien; si le falta o le sobra atún, vale menos */
  notaLata(o) { const [a, b] = LATA.peso; o.mal = !!(o.golpe || o.fuga || (o.e === "barra" && (o.cierre < LATA.cierre[0] || o.peso < 100))); o.q = o.e === "grano" ? 1 : o.peso < a ? Math.max(0.1, o.peso / a) * 0.8 : o.peso > b ? 0.8 : 1; return o; }
  surtir(m) { const p = LATA.surtido[m.np++ % LATA.surtido.length]; for (let i = 0; i < 6; i++) if (!m.estante[i] && p[i]) { m.estante[i] = this.lata(); this.gastos += LATA.vacia; } }
  /* La banda de una estación: una lata a la vez, de la entrada (0) al sensor (0,5) y a la salida (1) */
  banda(m) {
    const v = DT * this.vel(m) * (m.pro && m.mano2 ? 0.3 : 1); if (m.motor) {
      if (m.cabeza.abajo) falla("La banda se movió con el cabezal abajo y la lata se atoró. Falta subirlo antes.");
      if (!m.lat) { if (m.ent.length) { const o = m.ent.shift(); if (o.peso === undefined) { this.avisar(m, "Aquí solo sirven latas."); return; } m.lat = o; m.pp = 0; m.giros = 0; } }
      else { m.pp = Math.min(1, m.pp + v / T.estacion); if (m.pp === 1) { const o = m.lat; if (o.e !== "barra" && o.peso > 0) o.e = "llena"; if (o.cierre > 0) { if (o.e !== "barra") { o.e = "barra"; if (o.cierre < LATA.cierre[0]) this.avisar(m, `Salió mal sellada: el cierre llegó a ${Math.round(o.cierre)} %.`); } } if (this.meter(this.frente(m), this.notaLata(o), m.d)) { m.lat = null; if (m.t === "llenado" && (o.peso < LATA.peso[0] || o.peso > LATA.peso[1])) this.avisar(m, o.peso < 1 ? "Pasó una lata vacía: no se paró debajo de la válvula." : `Salió una lata con ${Math.round(o.peso)} gramos: lo justo es de ${LATA.peso[0]} a ${LATA.peso[1]}.`); } } }
    }
    if (m.t === "llenado") { /* el chorro no depende de las mejoras: solo la banda y los brazos se aceleran */ const ca = LATA.caudal[(m.lat ? m.lat.i : 0) % LATA.caudal.length], g = m.pro ? ((m.pines.gruesa ? ca * PRO.gruesa : 0) + (m.pines.fina ? PRO.fina : 0)) * DT * (m.mano2 ? 0.3 : 1) + (m.pines.gruesa ? 0 : Math.min(m.resto, 60 * DT)) : m.abierta ? ca * DT : m.resto > 0 ? Math.min(m.resto, 60 * DT) : 0; if (m.pro ? !m.pines.gruesa : !m.abierta) m.resto = Math.max(0, m.resto - (m.pro ? 60 * DT : g)); if (g) { this.gastos += g * LATA.atun; if (m.lat && Math.abs(m.pp - 0.5) < 0.16) { m.lat.peso += g; if (m.lat.peso > LATA.tope) { m.lat.peso = LATA.tope; m.regado += g; } } else m.regado += g; if (m.regado > 40) { m.regado -= 40; this.derrames++; this.avisar(m, m.lat && Math.abs(m.pp - 0.5) < 0.16 ? "La lata se rebosó: la válvula estuvo abierta demasiado." : "El atún se regó en la banda: no había lata debajo de la válvula."); } } }
  }
  en(x, y) { return this.celda.get(x + "," + y); }
  frente(m, d = m.d) { return this.en(m.x + DIR[d][0], m.y + DIR[d][1]); }
  /* Cómo se dibuja un tramo: recto, o curva si entra por un solo lado. Las cintas y la línea negra usan lo mismo */
  forma(m) {
    const linea = m.t === "linea", viene = (d) => { const n = this.en(m.x - DIR[d][0], m.y - DIR[d][1]); if (!n) return false; if (linea) return (n.t === "linea" || n.t === "robot") && n.d === d; return !MODULOS[n.t].adorno && !MODULOS[n.t].piso && !SALIDA(n) && n.t !== "robot" && (n.d === d || (["repartidor", "clasificadora", "camara"].includes(n.t) && (n.d + 2) % 4 !== d)); };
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
  get costo() { return FABRICAS[this.fab].costo; }
  avisar(m, txt) { if (this.avisos.length < 200) this.avisos.push({ id: m.id, t: this.t, txt }); }

  /* ¿Entra este producto en la casilla n, viniendo en dirección d? */
  meter(n, o, d) {
    if (!n || MODULOS[n.t].adorno || MODULOS[n.t].piso || MODULOS[n.t].fuente || (!SALIDA(n) && (n.d + 2) % 4 === d)) return false;
    if (SALIDA(n)) { if (n.pausa > 0) return false; n.pausa = 4; if (n.t === "ventanilla") this.pedido(n, o); else this.vender(n, o); return true; }
    if (n.t === "cinta" || n.t === "repartidor") { if (n.item) return false; n.item = o; n.p = 0; n.de = d; return true; }
    if (n.ent.length >= (n.t === "robot" ? 6 : 1)) return false;
    n.ent.push(o); n.deEnt = d; return true;
  }
  /* La ventanilla revisa los colores contra la hoja, en orden */
  pedido(m, o) { const l = o.cols || [o.col || 0], bien = l.filter((c) => { const q = this.hoja[this.ped]; this.ped = (this.ped + 1) % this.hoja.length; return c === q; }).length / l.length; this.vender(m, { ...o, ped: bien }, PEDIDO[0] + PEDIDO[1] * bien); if (bien < 1) this.avisar(m, o.cols ? `La ventanilla recibió ${Math.round((1 - bien) * l.length)} de ${l.length} figuras con un color que no era el pedido.` : o.col ? `La ventanilla recibió una figura de color ${PINTURAS[o.col].nombre}, y la hoja pedía otro.` : "La ventanilla recibió algo sin pintar."); }
  vender(m, o, bono = 1) {
    const U = UNIDAD[this.fab], dev = this.fab === 7 ? LECHE.devuelta : LATA.devuelta; if (o.mal && o.e === "barra") { bono = 0; this.gastos += dev; this.avisar(m, `El cliente devolvió una ${U} mala: no pagó y el envío costó $${dev}.`); } else if (o.malas || (o.mal && this.fab >= 6)) { bono *= 0.4; this.avisar(m, o.malas ? `El cliente encontró ${o.malas} ${o.malas > 1 ? U + "s malas" : U + " mala"} y pagó menos de la mitad.` : this.fab === 7 ? "Se vendió leche en mal estado y el cliente pagó menos de la mitad." : this.fab === 9 ? "Se vendió una pieza rajada y el cliente pagó menos de la mitad." : "Se vendió una lata mala y el cliente pagó menos de la mitad."); }
    const v = Math.round(etapas(this.fab)[o.e].valor * o.q * (o.e === "caja" ? o.n / 6 : o.e === "tarima" ? o.n / 4 : 1) * (o.v || 1) * (o.ex || 1) * bono * 10) / 10;
    this.ingresos += v; m.golpe = 1; this.ventas.push({ e: o.e, q: o.q, n: o.n, c: o.c, fr: o.fr, sab: o.sab, col: o.col, ped: o.ped, p: o.peso, ...(o.ac ? { ac: o.ac } : {}), ...(o.ml ? { ml: o.ml } : {}), ...(o.ex ? { ex: Math.round(o.ex * 100) / 100 } : {}), ...(o.cm ? { cm: o.cm } : {}), ...(o.ks ? { ks: o.ks } : {}), ...(o.k ? { k: o.k } : {}), ...(o.pr ? { pr: 1 } : {}), ...(o.lug ? { lug: o.lug } : {}), ...(o.mal || o.malas ? { mal: 1 } : {}), v, t: this.t, id: m.id });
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
        if (m.t === "hornoe") { const v = DT * this.vel(m); m.temp = Math.max(25, Math.min(260, m.temp + v * (m.fuego ? 70 : -(m.o.escapa || 8)))); if (m.dentro) { if (m.temp > 190) m.quema += v; else if (m.temp >= 140) m.tostado += (v * 100) / (m.o.lento || 1.5); } }
        if (m.t === "dosificadora") { if (m.abierta && m.molde) { const i = m.molde - 1, a = m.llenos[i]; m.llenos[i] = Math.min(1.3, a + (DT * this.vel(m)) / (T.molde * (1 + i * (m.o.cansa || 0)))); if (a <= 1.25 && m.llenos[i] > 1.25) { this.derrames++; this.avisar(m, `El molde ${m.molde} se derramó: la válvula estuvo abierta mucho tiempo.`); } m.frio = 0; } else m.frio += DT * this.vel(m); }
        if (m.moldes) m.frio += DT * this.vel(m);
        if (m.t === "tanque" && m.abierta) {
          if (!m.jarra && m.ent.length) { const o = m.ent.shift(); if (o.e === "pasta") { m.jarra = 20; m.jq = o.q; m.jx = o.ex || 1; } else this.avisar(m, "Al tanque solo le sirve el jugo: lo demás se perdió."); }
          if (m.jarra) { const d = Math.min(m.jarra, 25 * DT * this.vel(m)); m.jarra = Math.max(0, m.jarra - d); m.cal = (m.cal * m.nivel + m.jq * d) / (m.nivel + d); m.calx = ((m.calx || 1) * m.nivel + m.jx * d) / (m.nivel + d); m.nivel += d; if (m.nivel > 100) { m.perdido += m.nivel - 100; m.nivel = 100; if (m.perdido >= 5) { m.perdido -= 5; this.derrames++; this.avisar(m, "El tanque se derramó: el nivel llegó a 100 % con la entrada abierta."); } } }
        }
        if (!m.falla) try { if (m.t === "congelador") this.helar(m); if (m.t === "hornop") this.hornear(m); if (MODULOS[m.t].fab === 7) fisicaLeche(this, m, DT, falla); if (ES_PROCESO(m.t)) fisicaProceso(this, m, DT); nuevaDe(m.t)?.fisica(this, m, DT, falla); if (m.pro) fisica(this, m, falla); if (ESTACIONES.includes(m.t)) this.banda(m); if (m.t === "almacen" && !m.np) this.surtir(m); if (m.o.cruce) this.cruzar(m); if (m.rob && (m.mi || m.md)) this.andar(m); m.gen.next(); } catch (e) { if (!(e instanceof Averia)) throw e; m.falla = e.message; m.est = "averia"; m.act = null; m.mi = m.md = 0; this.avisar(m, e.message); }
        m.cuenta[m.est]++;
      }
    }
  }
  correr(seg) { for (let i = vueltas(seg); i--;) this.paso(); return this; }
  vel(m) { return NIVELES[this.niveles[m.t] || 0]; }

  /* Banco de pruebas, a mano: hace solo lo que se le pide con los botones, una cosa después de otra */
  /* ¿Hay ahí alguien que reciba cosas? */
  recibe(n) { return !!n && !MODULOS[n.t].adorno && !MODULOS[n.t].piso; }
  armarCaja(m) { const c = m.caja; m.caja = []; if (c.length < 6) this.avisar(m, `Caja incompleta: lleva ${c.length} de 6.`); return { e: "caja", n: c.length, ...malas(c), ...sabor(...c), q: (c.reduce((a, b) => a + b.q, 0) / c.length) * (c.length === 6 ? 1 : 0.7) }; }
  *aMano(m) { m.cola = []; for (;;) { const b = m.cola.shift(); if (b) yield* this.lista(m, [b]); else { m.est = "espera"; m.bloque = null; yield; } } }
  *siempre(m) { for (;;) { const antes = this.n, l = this.progs[m.t] || []; yield* this.lista(m, l); if (this.n === antes) { m.est = "espera"; m.bloque = null; yield; } } }
  *lista(m, l) {
    for (const b of l) {
      m.bloque = b; if (m.frena && b.a !== "mio") { /* de a un bloque: se queda en este hasta que le den permiso */ while (m.frena && !m.permiso) { m.est = "espera"; yield; } m.permiso = false; }
      if (b.a === "esperar") { m.est = "trabaja"; yield* this.pausa(Math.max(0, Math.min(99, this.valor(m, b.s)))); }
      else if (b.a === "repetir") for (let i = 0, n = Math.min(99, Math.round(this.valor(m, b.n))); i < n; i++) { yield* this.lista(m, b.c); if (!b.c.length) yield; }
      else if (b.a === "var") { m.vars[b.v] = this.valor(m, b.n); m.est = "trabaja"; }
      else if (b.a === "sumar") { m.vars[b.v] += this.valor(m, b.n); m.est = "trabaja"; }
      else if (b.a === "si") yield* this.lista(m, this.cumple(m, b) ? b.c : b.d);
      else if (b.a === "rhasta") while (!this.cumple(m, b)) { const n = this.n; m.est = "trabaja"; yield* this.lista(m, b.c); if (this.n === n) yield; m.bloque = b; }
      else if (b.a === "pin") { if (m.pro) prender(m, b.p, b.n); m.est = "trabaja"; }
      else if (b.a === "led") { this.leds[b.l || "v"] = b.n ? 1 : 0; m.est = "trabaja"; }
      else if (b.a === "pito") { this.pitos++; m.est = "trabaja"; }
      else if (b.a === "senal") { this.senal = this.valor(m, b.n); m.est = "trabaja"; }
      else if (b.a === "lee") { const q = this.kit[b.s] ?? 0; m.vars[b.v] = Math.round((q * this.valor(m, b.n)) / 1023); m.est = "trabaja"; }
      else if (b.a === "hoja") { const n = this.valor(m, b.n); if (!(Number.isInteger(n) && n >= 1 && n <= this.hoja.length)) falla(`La hoja de pedidos no tiene lugar ${es(n)}: van del 1 al ${this.hoja.length}.`); m.vars[b.v] = this.hoja[n - 1]; m.est = "trabaja"; }
      else if (b.a === "cuenta") { const a = this.sensor(m, b.s), c = this.valor(m, b.n); if (b.op === "/" && !c) falla("No se puede dividir para 0."); m.vars[b.v] = Math.round((b.op === "+" ? a + c : b.op === "-" ? a - c : b.op === "*" ? a * c : a / c) * 100) / 100; m.est = "trabaja"; }
      else if (b.a === "mio") continue;
      else if (b.a === "usar") yield* this.usar(m, b);
      else if (b.a === "hasta") { while (!this.cumple(m, b)) { m.est = m.dentro || m.lat || (m.pro && Object.entries(m.pines).some(([k, v]) => v && k !== "banda")) ? "trabaja" : "espera"; yield; } }
      else if (m.pro) falla("Ese bloque es del nivel normal. En el avanzado, cada motor se prende y se apaga con su propio bloque."); else yield* ACCIONES[m.t][b.a](this, m, b);
    }
  }
  /* Un bloque propio: recibe x, y, y al terminar deja las de afuera como estaban, igual que una función de Arduino */
  *usar(m, b) {
    const f = (this.progs[m.t] || []).find((q) => q.a === "mio" && q.f === b.f); if (!f) falla(`El bloque «${b.f}» no existe. Falta crearlo.`); if (m.hondo >= 8) falla(`El bloque «${b.f}» se llama a sí mismo y nunca termina.`);
    const { x, y } = m.vars, a = this.valor(m, b.x), c = this.valor(m, b.y); m.vars.x = a; m.vars.y = c; m.hondo++; if (!f.c.length) yield; /* vacío también gasta un paso: así repetirlo mucho no traba la pantalla */ yield* this.lista(m, f.c); m.hondo--; m.vars.x = x; m.vars.y = y;
  }
  valor(m, v) { return typeof v === "string" ? m.vars[v] || 0 : v; }
  /* Lo que marca un sensor ahora mismo */
  sensor(m, s) { if (MODULOS[m.t].fab === 7) { const q = sensorLeche(m, s); if (q !== undefined) return q; } if (ES_PROCESO(m.t)) { const q = sensorProceso(m, s); if (q !== undefined) return q; } if (nuevaDe(m.t)) { const q = nuevaDe(m.t).sensor(m, s); if (q !== undefined) return q; } if (m.pro) { const q = sensorPro(m, s); if (q !== undefined) return q; } if (s === "temperatura") return Math.round(m.temp); if (s === "tueste") return Math.round(m.tostado); if (s === "cinta") { const f = this.frente(m); return f && f.item ? 1 : 0; }
    if (s === "llego") return m.lat && Math.abs(m.pp - 0.5) <= 0.1 ? 1 : 0; if (s === "peso") return enSensor(m) ? Math.round(m.lat.peso) : 0; if (s === "cierre") return enSensor(m) ? Math.round(m.lat.cierre) : 0; if (s === "golpe" || s === "fuga") return enSensor(m) && m.lat[s] ? 1 : 0; if (s === "tapa") return m.cabeza.tapa ? 1 : 0; if (s === "quedan") return m.estante ? m.estante.filter(Boolean).length : 0; if (s === "hay" && m.t === "almacen") return !m.enCinta && m.estante[LUG(m.pos)] ? 1 : 0;
    if (s === "fruta") return m.dentro && m.dentro.fr ? FRUTAS[m.dentro.fr].n : 0; if (s === "sucio" || s === "cascara" || s === "pepas") return m.dentro ? m.dentro[s] || 0 : 0; if (s === "hay") return m.ent.length ? 1 : 0; if (s[0] === "s" && FRUTAS[s.slice(1)]) return m.tanques[s.slice(1)]?.n || 0;
    if (s === "tiene") return m.mano ? 1 : 0; if (s === "pila") { const i = TARIMA.bases.findIndex((b) => Math.abs(b - m.ang.b) <= TARIMA.margen); return i < 0 ? 0 : m.tarima.filter((c) => c.i === i).length; } if (s === "tono") return m.dentro?.col || 0;
    if (s === "cerca") { const q = m.o.cruce, r = m.rob; if (!q || !m.cru.on) return 0; const x = q.x - r.x, y = q.y - r.y; return Math.hypot(x, y) < 1.3 && x * Math.cos(r.a) + y * Math.sin(r.a) > 0 ? 1 : 0; }
    if (s === "seco") return Math.floor(m.seco); if (s === "senal") return this.senal; if (s === "escarcha") return Math.round(m.escarcha); if (s === "mezcla") return m.mezcla; if (s in KIT) return this.kit[s]; if (s in m.vars) return m.vars[s]; if (s === "color") return m.dentro ? m.dentro.luz ?? 0 : 0; if (s === "nivel") return Math.round(m.nivel); if (s === "estacion") return this.estacion(m); if (s === "carga") return m.lleva.length;
    if (s === "izq" || s === "der") { const r = m.rob, l = s === "der" ? 0.11 : -0.11, q = this.aLinea(r.x + Math.cos(r.a) * 0.2 - Math.sin(r.a) * l, r.y + Math.sin(r.a) * 0.2 + Math.cos(r.a) * l); return q !== null && q < 0.075 ? 1 : 0; } return 0;
  }
  cumple(m, b) { const q = (s, op, n) => { const a = this.sensor(m, s), c = this.valor(m, n); return op === ">" ? a > c : op === "<" ? a < c : a === c; }, p = q(b.s, b.op, b.n); return b.j === "y" ? p && q(b.s2, b.op2, b.n2) : b.j === "o" ? p || q(b.s2, b.op2, b.n2) : p; }
  *pausa(s) { if (s > 0) for (let i = vueltas(s); i--;) yield; }
  *hacer(m, s, act) { m.est = "trabaja"; m.act = act; const n = vueltas(s / this.vel(m)); for (let i = 1; i <= n; i++) { m.k = i / n; yield; } m.act = null; }
  *tomarEntrada(m) { while (!m.ent.length) { m.est = "espera"; yield; } yield* this.hacer(m, T.mano, "recibir"); return m.ent.shift(); }
  *sacar(m, o) { m.saca = clave(o); yield* this.hacer(m, T.mano, "entregar"); while (!this.meter(this.frente(m), o, m.d)) { m.est = "atasco"; yield; } }
  /* Lo que no es para esta máquina no la rompe: lo devuelve igual y avisa */
  *soloAcepta(m, e, texto) {
    for (;;) { const o = yield* this.tomarEntrada(m); if (Array.isArray(e) ? e.includes(o.e) : o.e === e) return o; this.avisar(m, texto); yield* this.sacar(m, o); }
  }
}
const falla = (t) => { throw new Averia(t); };
const malas = (l) => { const n = l.reduce((a, o) => a + (o.malas || (o.mal ? 1 : 0)), 0); return n ? { malas: n } : {}; };
/* En las fábricas superiores la pinza no espera sola: si se cierra sin nada debajo, es una avería. Y a veces la pieza se resbala */
const enElAire = (m) => { if (m.o.ojo && !m.ent.length) falla("La pinza se cerró en el aire: todavía no había nada que agarrar. Antes de agarrar, mira el sensor «hay algo»."); };
const resbala = (s, m) => { if (!m.o.resbala || ++m.nt % m.o.resbala) return false; s.avisar(m, "La pieza se resbaló de la pinza. El sensor «pinza con algo» sirve para saberlo."); return true; };
const ESTACIONES = ["llenado", "tapado", "revision"], LUG = (p) => (p.y - 1) * 3 + p.x - 1, enSensor = (m) => m.lat && Math.abs(m.pp - 0.5) < 0.16;
const BANDA = { *avanza(s, m) { m.motor = true; m.est = "trabaja"; }, *para(s, m) { m.motor = false; m.est = "trabaja"; } };
const debajo = (m, q) => { if (!enSensor(m)) falla(q); if (m.motor) falla("La banda sigue prendida. Falta pararla cuando la lata está en posición."); return m.lat; };
const SALIDA = (n) => n.t === "camion" || n.t === "ventanilla";
/* Un corte se parte en tramos entre puntos de la tabla: así da igual hacerlo de una vez o en varias, y en cualquier sentido */
const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
export const tramos = (x, y, dx, dy) => { const n = mcd(dx, dy), l = []; for (let i = 0; i < n; i++) { const p = [x + (dx * i) / n, y + (dy * i) / n].join(), q = [x + (dx * (i + 1)) / n, y + (dy * (i + 1)) / n].join(); l.push(p < q ? p + ">" + q : q + ">" + p); } return l; };
const PLANOS = Object.fromEntries(Object.entries(FIGURAS).map(([k, f]) => { let [x, y] = f.ini; return [k, new Set(f.m.flatMap(([a, b]) => { const t = tramos(x, y, a, b); x += a; y += b; return t; }))]; }));
/* A qué figura se parece el corte: 1 = idéntico */
export function reconocer(cortes) { const E = new Set(cortes.flatMap(([x, y, a, b]) => tramos(x, y, a, b))); let r = { fr: null, p: 0 }; for (const [k, P] of Object.entries(PLANOS)) { const comun = [...P].filter((t) => E.has(t)).length, p = comun / (P.size + E.size - comun); if (p > r.p) r = { fr: k, p }; } return r; }
const TOLVA = {
    *soltar(s, m, b) {
      const o = { e: m.o.da ? m.o.da[m.nf++ % m.o.da.length] : m.da || "grano", q: 1 }, fr = s.fab === 4 ? (FRUTAS[b.fr] ? b.fr : "coco") : null, F = fr && FRUTAS[fr];
      if (F) { Object.assign(o, { fr, v: F.v }); if (fr !== "coco" && !m.da) { m.van ||= {}; const i = (m.van[fr] = (m.van[fr] ?? -1) + 1); o.e = "fruta"; for (const k of ["sucio", "cascara", "pepas"]) o[k] = F[k][i % F[k].length]; } } if (s.fab === 5 && o.e !== "grano") { const k = FIGURAS[m.fr] ? m.fr : "cubo"; Object.assign(o, { fr: k, v: FIGURAS[k].v }); if (o.e !== "pieza") o.col = (m.nf++ % 3) + 1; } if (s.fab === 6) { if (o.e === "grano" || o.e === "llena" || o.e === "barra") { Object.assign(o, s.lata(o.e, m)); } } if (o.e === "caja") o.n = 6; if (s.fab === 3 && o.e === "grano") { const l = m.cols || FRUTA.orden; o.c = l[m.nf % l.length]; o.luz = FRUTA.luz[o.c] + FRUTA.varia[m.nf % FRUTA.varia.length]; o.q = FRUTA.q[o.c]; m.nf++; }
      m.saca = clave(o); yield* s.hacer(m, T.soltar, "soltar"); { const c = F ? F.costo : FABRICAS[s.fab].costo; s.gastos += c; if (F) s.porFruta[fr] = (s.porFruta[fr] || 0) + c; }
      if (!s.meter(s.frente(m), o, m.d)) { s.derrames++; m.derrame = (m.derrame || 0) + 1; s.avisar(m, s.frente(m) ? "Se derramó un saco: la cinta todavía estaba ocupada." : "Se derramó un saco: la tolva no apunta a una cinta."); }
    },
};
/* Empuja la fruta a un lado: 0 adelante, 1 derecha, 3 izquierda */
function* empujar(s, m, lado) {
  if (!m.dentro) falla("No hay fruta para mandar. Falta recibir."); const d = (m.d + lado) % 4, n = s.frente(m, d); if (!n || MODULOS[n.t].adorno || MODULOS[n.t].piso) falla(`${["Adelante", "A la derecha", "", "A la izquierda"][lado]} no hay cinta ni camión que reciba la fruta.`);
  m.hacia = lado; m.saca = clave(m.dentro); yield* s.hacer(m, T.empuje, "empujar"); while (!s.meter(n, m.dentro, d)) { m.est = "atasco"; yield; } m.dentro = null;
}
function* tarimaLista(s, m) {
  const c = m.tarima; if (!c.length) falla("La tarima está vacía. Pon cajas antes de entregarla."); yield* s.hacer(m, T.caja, "cerrar"); s.tarimaNueva(m); const n = c.length; if (n < 4) s.avisar(m, `Tarima incompleta: lleva ${n} de 4.`);
  yield* s.sacar(m, { e: "tarima", n, ...malas(c), ...sabor(...c), q: (c.reduce((a, b) => a + (b.q * b.n) / 6, 0) / n) * (n === 4 ? 1 : 0.8) });
}
const enTabla = (x, y) => { if (x < 0 || y < 0 || x > TABLA.w || y > TABLA.h) falla(`La punta se salió de la tabla: iba a x ${es(x)}, y ${es(y)}. La tabla va de 0 a ${TABLA.w} y de 0 a ${TABLA.h}.`); if (!Number.isInteger(x) || !Number.isInteger(y)) falla("La cortadora solo trabaja con números enteros."); };
function* llevar(s, m, x, y, t, act) { const p = m.punta; m.de0 = { ...p }; m.a0 = { x, y }; yield* s.hacer(m, t * Math.hypot(x - p.x, y - p.y), act); m.punta = { x, y }; }
const enMesa = (m) => { if (!m.dentro) falla("La mesa está vacía. Falta recibir una fruta."); return m.dentro; };
const ACCIONES = {
  ...accionesLeche((t) => falla(t)), ...accionesProceso((t) => falla(t)), ...accionesNuevas((t) => falla(t)),
  tolva: TOLVA, tolvas: TOLVA,
  clasificadora: {
    *recibir(s, m) { if (m.dentro) falla("Todavía hay una fruta adentro. Falta mandarla a algún lado antes de recibir otra."); m.dentro = yield* s.soloAcepta(m, "grano", "La clasificadora solo mira fruta."); },
    *adelante(s, m) { yield* empujar(s, m, 0); }, *derecha(s, m) { yield* empujar(s, m, 1); }, *izquierda(s, m) { yield* empujar(s, m, 3); },
  },
  camara: {
    *separar(s, m) { m.dentro = yield* s.soloAcepta(m, "grano", "La cámara solo mira fruta."); yield* s.hacer(m, T.foto, "foto"); let l = { verde: 3, mala: 1 }[m.dentro.c] || 0; const n = s.frente(m, (m.d + l) % 4); if (l && (!n || MODULOS[n.t].adorno || MODULOS[n.t].piso)) { s.avisar(m, `Un mango ${FRUTA.nombre[m.dentro.c]} siguió adelante: a la ${l === 3 ? "izquierda" : "derecha"} no hay quién lo reciba.`); l = 0; } yield* empujar(s, m, l); },
  },
  tanque: {
    *abrir(s, m) { m.est = "trabaja"; if (!m.abierta) m.giraV++; m.abierta = true; }, *cerrar(s, m) { m.est = "trabaja"; m.abierta = false; },
    *botella(s, m) {
      yield* s.hacer(m, T.botella, "botella"); if (m.nivel < 0.5) { s.avisar(m, "No salió nada: el tanque está vacío."); return; } const f = Math.min(1, m.nivel / 5), o = { e: "barra", q: m.cal * (f < 0.99 ? 0.4 : 1), ...(m.calx > 1.001 ? { ex: m.calx } : {}) }; m.nivel = Math.max(0, m.nivel - 5);
      if (f < 0.99) s.avisar(m, "Salió una botella a medias: el nivel estaba muy bajo."); while (!s.meter(s.frente(m), o, m.d)) { m.est = "atasco"; yield; }
    },
  },
  almacen: {
    *ir(s, m, b) { const x = s.valor(m, b.x), y = s.valor(m, b.y); if (![1, 2, 3].includes(x) || ![1, 2].includes(y)) falla(`El estante no tiene columna ${es(x)}, piso ${es(y)}: hay 3 columnas y 2 pisos.`); m.de0 = m.enCinta ? { x: 2, y: 0 } : m.pos; m.a0 = { x, y }; yield* s.hacer(m, T.brazoa * Math.max(1, Math.hypot(x - m.de0.x, y - m.de0.y)), "mover"); m.pos = { x, y }; m.enCinta = false; },
    *banda(s, m) { m.de0 = m.enCinta ? { x: 2, y: 0 } : m.pos; m.a0 = { x: 2, y: 0 }; yield* s.hacer(m, T.brazoa * Math.max(1, Math.hypot(2 - m.de0.x, m.de0.y)), "mover"); m.enCinta = true; },
    *tomar(s, m) { if (m.mano) falla("La pinza ya tiene una lata. Falta soltarla en la cinta."); if (m.enCinta) falla("La pinza está sobre la cinta. Primero ve a un lugar del estante."); yield* s.hacer(m, T.pinzaa, "pinza"); const i = LUG(m.pos), o = m.estante[i]; if (!o) { s.avisar(m, `La pinza se cerró vacía: en columna ${m.pos.x}, piso ${m.pos.y} no hay lata.`); yield* s.hacer(m, 0.5, "pinza"); return; } m.estante[i] = null; m.mano = o; },
    *soltar(s, m) { if (!m.enCinta) falla("La pinza no está sobre la cinta. Falta «ir a la cinta» antes de soltar."); if (!m.mano) { s.avisar(m, "Abrió la pinza, pero no tenía ninguna lata."); yield* s.hacer(m, T.pinzaa, "pinza"); return; } yield* s.hacer(m, T.pinzaa, "pinza"); const o = m.mano; m.mano = null; if (!s.meter(s.frente(m), o, m.d)) { s.derrames++; s.avisar(m, "Se cayó una lata: la cinta todavía estaba ocupada."); } },
    *pedir(s, m) { yield* s.hacer(m, T.pedido, "pedir"); s.surtir(m); },
  },
  enlatadora: { *enlatar(s, m) { const o = yield* s.soloAcepta(m, "grano", "A la enlatadora solo le sirven latas vacías."); m.dentro = o; yield* s.hacer(m, T.enlatar, "enlatar"); s.gastos += 160 * LATA.atun; m.dentro = null; Object.assign(o, { e: "barra", peso: 160, cierre: 100 }); if (++m.nt % LATA.fuga === 3) o.fuga = 1; s.notaLata(o); o.q *= 0.9; yield* s.sacar(m, o); } },
  rayos: { *revisar(s, m) { const o = yield* s.tomarEntrada(m); m.dentro = o; yield* s.hacer(m, T.rayos, "revisar"); m.dentro = null; if (o.mal || o.q < 0.8) { m.botadas = (m.botadas || 0) + 1; return; } yield* s.sacar(m, o); } },
  llenado: { ...BANDA, *abrir(s, m) { m.abierta = true; m.est = "trabaja"; }, *cerrar(s, m) { if (m.abierta) m.resto = LATA.gota; m.abierta = false; m.est = "trabaja"; } },
  tapado: {
    ...BANDA,
    *tomar(s, m) { if (m.cabeza.tapa) falla("El cabezal ya tiene una tapa."); if (m.cabeza.abajo) falla("El cabezal está abajo: las tapas están arriba. Falta subir."); yield* s.hacer(m, T.tapa, "tomar"); if (++m.nt % LATA.falla === 2) return; /* el imán no la agarró */ m.cabeza.tapa = true; },
    *bajar(s, m) { const o = debajo(m, "El cabezal bajó y no había lata en posición."); yield* s.hacer(m, T.cabezal, "bajar"); m.cabeza.abajo = true; if (m.cabeza.tapa) { m.cabeza.tapa = false; if (o.tapada) { o.golpe = 1; s.avisar(m, "La lata ya tenía tapa: con otra encima se abolló."); } o.tapada = 1; m.sello = LATA.giro[o.i % LATA.giro.length]; if (!s.sanas && o.i % LATA.fuga === 3) o.fuga = 1; } else if (!o.tapada) { o.golpe = 1; s.avisar(m, "El cabezal bajó sin tapa y golpeó la lata."); } },
    *sellar(s, m) { if (!m.cabeza.abajo) falla("El cabezal está arriba: no alcanza la tapa. Falta bajar."); const o = debajo(m, "No hay lata que sellar."); yield* s.hacer(m, T.sello, "sellar"); if (!o.tapada) return; o.cierre += m.sello; if (o.cierre > LATA.cierre[1] && !o.golpe) { o.golpe = 1; s.avisar(m, `Se apretó demasiado y la lata se abolló: el cierre llegó a ${Math.round(o.cierre)} %.`); } },
    *subir(s, m) { yield* s.hacer(m, T.cabezal, m.cabeza.abajo ? "subir" : "quieta"); m.cabeza.abajo = false; },
  },
  revision: { ...BANDA, *botar(s, m) { const o = debajo(m, "No hay lata frente a los sensores: no hay nada que botar."); yield* s.hacer(m, T.botar, "botar"); m.botadas = (m.botadas || 0) + 1; if (!o.mal && o.q === 1) s.avisar(m, "Se botó una lata buena."); m.lat = null; },
    *apartar(s, m) { const o = debajo(m, "No hay lata frente a los sensores: no hay nada que mandar."), d = (m.d + 1) % 4, n = s.frente(m, d); if (!n || MODULOS[n.t].adorno || MODULOS[n.t].piso) falla("A la derecha no hay cinta ni camión que reciba la lata."); yield* s.hacer(m, T.botar, "apartar"); while (!s.meter(n, o, d)) { m.est = "atasco"; yield; } m.lat = null; } },
  troqueladora: {
    *troquelar(s, m, b) { m.dentro = yield* s.soloAcepta(m, "grano", "A la troqueladora solo le sirve el tablón."); const k = FIGURAS[b.fg] ? b.fg : "cubo"; m.pone = k; yield* s.hacer(m, T.troquel, "troquelar"); m.dentro = null; yield* s.sacar(m, { e: "pieza", fr: k, v: FIGURAS[k].v, q: 0.9 }); },
  },
  cortadora: {
    *recibir(s, m) { if (m.dentro) falla("La mesa ya tiene un tablón. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, "grano", "A la cortadora solo le sirve el tablón."); m.cortes = []; m.punta = { x: 0, y: 0 }; },
    *ir(s, m, b) { const x = s.valor(m, b.x), y = s.valor(m, b.y); enTabla(x, y); yield* llevar(s, m, x, y, T.viaje, "ir"); },
    *cortar(s, m, b) { if (!m.dentro) falla("No hay tablón en la mesa. Falta recibir."); const { x, y } = m.punta, a = s.valor(m, b.dx), c = s.valor(m, b.dy); if (!a && !c) { yield; return; } enTabla(x + a, y + c); yield* llevar(s, m, x + a, y + c, T.corte, "cortar"); m.cortes.push([x, y, a, c]); if (m.cortes.length > 200) falla("Son demasiados cortes en un solo tablón. Falta entregarlo."); },
    *entregar(s, m) {
      if (!m.dentro) falla("La mesa está vacía. Falta recibir un tablón."); const { fr, p } = reconocer(m.cortes); m.dentro = null; const o = p >= 0.6 ? { e: "pieza", fr, v: FIGURAS[fr].v, q: p === 1 ? 1 : p * 0.7 } : { e: "quemado", q: 1 };
      if (p < 1) s.avisar(m, p >= 0.6 ? `Se parece a un plano (${FIGURAS[fr].nombre}), pero sobran o faltan cortes.` : "Ese corte no se parece a ningún plano: la madera se perdió."); m.cortes = []; yield* s.sacar(m, o);
    },
  },
  pintadora: {
    *recibir(s, m) { if (m.dentro) falla("La pintadora ya tiene una figura. Primero hay que entregarla."); m.dentro = yield* s.soloAcepta(m, "pieza", "A la pintadora solo le sirve una figura sin pintar."); },
    *pintar(s, m, b) {
      if (!m.dentro) falla("No hay figura que pintar. Falta recibir."); const k = s.valor(m, b.k); if (!PINTURAS[k]) falla(`El color ${es(k)} no existe: 1 es rojo, 2 es amarillo y 3 es azul.`);
      if (m.color && m.color !== k) { yield* s.hacer(m, T.limpiar, "limpiar"); s.gastos += 1; } m.color = k; if (m.dentro.col) { m.dentro.q *= 0.7; s.avisar(m, "La figura ya estaba pintada: los colores se ensuciaron."); } yield* s.hacer(m, T.pintar, "pintar"); m.dentro.col = k;
    },
    *entregar(s, m) { if (!m.dentro) falla("La pintadora está vacía. Falta recibir una figura."); const o = m.dentro; m.dentro = null; if (o.col) o.e = "mojada"; else s.avisar(m, "La figura salió sin pintar."); yield* s.sacar(m, o); },
  },
  ventilador: {
    *secar(s, m) { m.dentro = yield* s.soloAcepta(m, "mojada", "El ventilador solo seca figuras recién pintadas."); yield* s.hacer(m, T.secar, "secar"); const o = m.dentro; m.dentro = null; o.e = "barra"; yield* s.sacar(m, o); },
  },
  hornop: {
    *recibir(s, m) { if (m.dentro) falla("El horno ya tiene una figura. Primero hay que entregarla."); m.dentro = yield* s.soloAcepta(m, "mojada", "Al horno de pintura solo le sirve una figura recién pintada."); m.seco = 0; m.burbuja = false; },
    *potencia(s, m, b) { m.pot = Math.max(0, Math.min(100, s.valor(m, b.n))); m.est = "trabaja"; },
    *entregar(s, m) { if (!m.dentro) falla("El horno está vacío. Falta recibir una figura."); const o = m.dentro; m.dentro = null; if (m.seco < 99) s.avisar(m, `Salió con la pintura fresca: el secado llegó a ${Math.floor(m.seco)} %.`); else o.e = "barra"; yield* s.sacar(m, o); },
  },
  peladora: {
    *preparar(s, m) { m.dentro = yield* s.soloAcepta(m, "fruta", "A la peladora solo le sirve la fruta entera."); yield* s.hacer(m, T.preparar, "preparar"); const o = m.dentro; m.dentro = null; Object.assign(o, { e: "pulpa", q: o.q * 0.9, sucio: 0, cascara: 0, pepas: 0 }); yield* s.sacar(m, o); },
  },
  meson: {
    *recibir(s, m) { if (m.dentro) falla("La mesa ya tiene una fruta. Primero hay que entregarla."); m.dentro = yield* s.soloAcepta(m, "fruta", "A la mesa solo le sirve la fruta entera."); },
    *lavar(s, m) { const o = enMesa(m); yield* s.hacer(m, T.lavar, "lavar"); o.sucio = Math.max(0, o.sucio - 25); },
    *pelar(s, m, b) {
      const o = enMesa(m), n = s.valor(m, b.n), F = FRUTAS[o.fr]; m.fuerza = n; yield* s.hacer(m, T.pelar, "pelar");
      if (!F.fuerza) { o.q *= 0.6; s.avisar(m, `La ${F.nombre} no se pela: se deshizo un poco.`); } else if (o.cascara <= 0) { o.q *= 0.8; s.avisar(m, `Ya no tenía cáscara: la cuchilla se llevó parte de la fruta (${F.nombre}).`); }
      else if (n < F.fuerza[0]) s.avisar(m, `La cuchilla no corta la cáscara (${F.nombre}): ${es(n)} es muy poca fuerza.`); else { o.cascara = Math.max(0, o.cascara - 25); if (n > F.fuerza[1]) { o.q *= 0.8; s.avisar(m, `Con fuerza ${es(n)} se desperdicia fruta (${F.nombre}): es demasiada.`); } }
    },
    *cortar(s, m) { const o = enMesa(m); yield* s.hacer(m, T.cortar, "cortar"); if (!FRUTAS[o.fr].fuerza) { o.q *= 0.6; s.avisar(m, `La ${FRUTAS[o.fr].nombre} no se corta: se deshizo un poco.`); } o.cortada = true; },
    *pepas(s, m) { const o = enMesa(m); if (o.pepas > 0 && !o.cortada) falla("Las pepas están adentro: falta cortar la fruta antes de sacarlas."); yield* s.hacer(m, T.pepas, "pepas"); o.pepas = Math.max(0, o.pepas - 25); },
    *entregar(s, m) {
      const o = enMesa(m), F = FRUTAS[o.fr], mal = [[o.sucio, "sucia"], [o.cascara, "con cáscara"], [o.pepas, "con pepas"]].filter(([n]) => n > 0); m.dentro = null; for (const [n] of mal) o.q *= 1 - n / 200;
      if (mal.length) s.avisar(m, `Salió fruta mal preparada (${F.nombre}): ${mal.map(([, t]) => t).join(" y ")}.`); o.e = "pulpa"; yield* s.sacar(m, o);
    },
  },
  capas: {
    *recibir(s, m) {
      const o = yield* s.soloAcepta(m, "pasta", "A la llenadora solo le sirve la mezcla."), k = FRUTAS[o.fr] ? o.fr : "coco", t = (m.tanques[k] ||= { n: 0, q: 1 }); t.q = (t.q * t.n + o.q * CAPAS.mezcla) / (t.n + CAPAS.mezcla); t.n += CAPAS.mezcla;
      if (t.n > CAPAS.tope) { t.n = CAPAS.tope; s.derrames++; s.avisar(m, `El tanque de ${FRUTAS[k].nombre} se derramó: ya estaba lleno.`); }
    },
    *capa(s, m, b) {
      const k = FRUTAS[b.fr] ? b.fr : "coco", t = m.tanques[k]; if (!t || t.n < 1) falla(`No queda mezcla de ${FRUTAS[k].nombre} para poner la capa. Falta recibir.`); if (m.capas.length >= 4) falla("El molde ya tiene 4 capas. Falta sacar la paleta."); if (!m.dura && m.capas.length) m.revuelta = true;
      m.pone = k; yield* s.hacer(m, T.capa, "capa"); t.n--; m.capas.push({ fr: k, v: FRUTAS[k].v, q: t.q }); m.dura = false;
    },
    *congelar(s, m) { if (!m.capas.length) falla("El molde está vacío: no hay ninguna capa que congelar."); yield* s.hacer(m, T.dura, "congelar"); m.dura = true; },
    *entregar(s, m) {
      const c = m.capas, n = c.length; if (!n) falla("El molde está vacío. Falta poner capas."); let q = c.reduce((a, b) => a + b.q, 0) / n, d = new Set(c.map((k) => k.fr)).size;
      if (n < 4) { q *= n / 4; s.avisar(m, `Paleta incompleta: lleva ${n} de 4 capas.`); } if (m.revuelta && d > 1) { q *= 0.5; d = 1; s.avisar(m, "Los sabores se mezclaron: faltó congelar cada capa antes de poner la otra."); } if (!m.dura) { q *= 0.5; s.avisar(m, "La paleta salió blanda: faltó congelar la última capa."); }
      const o = { e: "barra", q, ...sabor(...c), sab: d }; if (o.fr === "surtido") o.fr = "salcedo"; o.v *= CAPAS.bono[d]; m.capas = []; m.revuelta = false; m.dura = true; yield* s.sacar(m, o);
    },
  },
  congelador: {
    *prender(s, m) { m.est = "trabaja"; m.motor = true; }, *apagar(s, m) { m.est = "trabaja"; m.motor = false; },
    *paleta(s, m) {
      while (m.mezcla < 1) { m.est = "espera"; yield; } const t = m.temp; m.mezcla--; yield* s.hacer(m, T.paleta, "paleta"); m.temp += 2; const mal = t > -8 || t < -28; if (mal) s.avisar(m, t > -8 ? `Paleta aguada: el congelador estaba a ${Math.round(t)} °C.` : `Paleta quebradiza: el congelador estaba a ${Math.round(t)} °C.`);
      while (!s.meter(s.frente(m), { e: "barra", q: m.cal * (mal ? 0.4 : 1), ...m.sab }, m.d)) { m.est = "atasco"; yield; }
    },
  },
  paletizador: {
    *apilar(s, m) {
      if (m.tarima.length >= 4) falla("La tarima ya tiene 4 cajas. Falta entregarla."); const o = yield* s.soloAcepta(m, "caja", "Aquí solo se apilan cajas."); m.mano = o; yield* s.hacer(m, T.apilar, "apilar"); const i = m.tarima.length; m.tarima.push({ ...o, i: i % 2, h: i >> 1 }); m.mano = null;
    },
    *entregar(s, m) { yield* tarimaLista(s, m); },
  },
  brazoang: {
    *base(s, m, b) {
      const n = s.valor(m, b.n), g = m.ang; if (n < 0 || n > 180) falla(`La base no gira a ${es(n)}°: va de 0 a 180.`); if (g.a < TARIMA.segura && Math.abs(n - g.b) > 1) falla(`El brazo chocó al girar: estaba en altura ${es(g.a)}. Súbelo a ${TARIMA.segura} o más antes de girar la base.`);
      m.a0 = { ...g }; m.a1 = { ...g, b: n }; yield* s.hacer(m, (T.base * Math.abs(n - g.b)) / 90, "girar"); g.b = n;
    },
    *altura(s, m, b) { const n = s.valor(m, b.n), g = m.ang; if (n < 0 || n > 90) falla(`La altura no llega a ${es(n)}°: va de 0 a 90.`); m.a0 = { ...g }; m.a1 = { ...g, a: n }; yield* s.hacer(m, (T.altura * Math.abs(n - g.a)) / 40, "girar"); g.a = n; },
    *agarrar(s, m) {
      const g = m.ang, M = TARIMA; if (m.mano) falla("La pinza ya tiene una caja."); if (g.b > M.margen) falla(`Aquí no hay cajas que agarrar: la base está en ${es(g.b)}° y la cinta en 0°.`); if (Math.abs(g.a - M.cinta) > M.margen) falla(`La pinza no alcanza la caja: está en altura ${es(g.a)} y la cinta en ${M.cinta}.`);
      for (;;) { enElAire(m); while (!m.ent.length) { m.est = "espera"; yield; } yield* s.hacer(m, T.pinza, "quieta"); if (resbala(s, m)) return; const o = m.ent.shift(); if (o.e === "caja") { m.mano = o; return; } s.avisar(m, "Este brazo solo apila cajas."); yield* s.sacar(m, o); }
    },
    *soltar(s, m) {
      const g = m.ang, M = TARIMA, i = M.bases.findIndex((b) => Math.abs(b - g.b) <= M.margen); if (!m.mano) falla("La pinza está vacía: no hay nada que soltar. Falta agarrar."); if (i < 0) falla(`En base ${es(g.b)} no hay tarima. Sus lugares están en base ${M.bases.join(" y base ")}.`);
      const h = M.pisos.findIndex((p) => Math.abs(p - g.a) <= M.margen), hay = m.tarima.filter((c) => c.i === i).length; yield* s.hacer(m, T.pinza, "quieta");
      if (h >= 0 && h < hay) falla(`En base ${M.bases[i]}, altura ${M.pisos[h]} ya hay una caja.`); if (hay > 1) falla("Ese lado de la tarima ya tiene dos pisos."); const o = m.mano; m.mano = null;
      if (h !== hay) { s.derrames++; s.avisar(m, h > hay ? "La caja se cayó: la soltó en el segundo piso y abajo no hay ninguna." : `La caja se cayó y se rompió: la soltó en altura ${es(g.a)}. Los pisos están en ${M.pisos.join(" y ")}.`); return; } m.tarima.push({ ...o, i, h });
    },
    *entregar(s, m) { if (m.ang.a < TARIMA.segura) falla(`La tarima chocó con el brazo. Súbelo a ${TARIMA.segura} o más antes de entregar.`); yield* tarimaLista(s, m); },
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
      const mal = m.frio < T.enfriar - 1e-9, sx = premio([m.dentro]), q0 = m.dentro.q * (mal ? 0.5 : 1); if (mal) s.avisar(m, "Barras deformes: faltó esperar a que se enfríen."); else if (m.llenos.some((v) => v > 0.1 && v < 0.8)) s.avisar(m, "Salieron barras flacas: la válvula se cerró muy pronto."); m.dentro = null;
      for (let i = 0; i < 4; i++) { const v = m.llenos[i]; if (v <= 0.1) continue; m.saca = "barra"; yield* s.hacer(m, T.barra, "sacar"); while (!s.meter(s.frente(m), { e: "barra", q: q0 * (v < 0.8 ? v : 1), ...sx }, m.d)) { m.est = "atasco"; yield; } m.llenos[i] = 0; }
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
      for (;;) { enElAire(m); while (!m.ent.length) { m.est = "espera"; yield; } yield* s.hacer(m, T.pinza, "quieta"); if (resbala(s, m)) return; const o = m.ent.shift(); if (o.e === "barra") { m.mano = o; return; } s.avisar(m, "El brazo solo empaca barras."); yield* s.sacar(m, o); }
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
    *recibir(s, m) { if (m.dentro) falla("El molino ya tiene cacao. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, s.fab === 4 ? ["grano", "pulpa"] : s.fab > 2 ? "grano" : "tostado", s.fab === 4 ? "La fruta entera pasó de largo: el mezclador solo bate fruta pelada y sin pepas." : "Al molino solo le sirve el cacao tostado."); m.giros = 0; },
    *girar(s, m) { if (!m.dentro) falla("El molino está vacío: falta recibir cacao antes de dar vueltas."); yield* s.hacer(m, T.vuelta, "girar"); m.giros++; },
    *entregar(s, m) {
      if (!m.dentro) falla("El molino está vacío: no hay nada que entregar. Falta recibir.");
      const o = m.dentro; m.dentro = null;
      if (o.c === "mala") { s.gastos += FRUTA.lavar; s.avisar(m, `Entró un mango dañado: hubo que botar el jugo y lavar la máquina. Costó $${FRUTA.lavar}.`); return; } if (o.c === "verde") { o.q = 0.3; s.avisar(m, "Entró un mango verde: el jugo salió ácido y vale mucho menos."); }
      if (m.giros) { const F = FRUTAS[o.fr], ideal = F ? F.vueltas : 4, g = m.giros <= ideal ? Math.round((m.giros * 4) / ideal) : 4 + m.giros - ideal; /* cada fruta pide sus vueltas */
        if (F && (g < 4 || g > 5)) s.avisar(m, `La mezcla de ${F.nombre} ${g < 4 ? "quedó con grumos" : "se batió de más"}: necesita ${ideal} vueltas.`); o.e = "pasta"; delete o.c; o.q *= MOLIDO[Math.min(g, MOLIDO.length - 1)]; } else s.avisar(m, "Salió sin moler: faltó dar vueltas.");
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
      const sa = sabor(m.dentro); m.dentro = null; while (m.moldes) { yield* s.hacer(m, T.barra, "sacar"); while (!s.meter(s.frente(m), { e: "barra", q, ...sa }, m.d)) { m.est = "atasco"; yield; } m.moldes--; }
    },
  },
  brazo: {
    *tomar(s, m) { if (m.mano) falla("El brazo ya tiene una barra agarrada. Falta ponerla en la caja."); while (!m.ent.length) { m.est = "espera"; yield; } yield* s.hacer(m, T.brazo, "tomar"); const o = m.ent.shift(); if (o.e !== "barra") { s.avisar(m, "El brazo solo empaca barras."); yield* s.sacar(m, o); return; } m.mano = o; },
    *poner(s, m) { if (!m.mano) falla("El brazo no tiene nada agarrado. Falta tomar una barra."); yield* s.hacer(m, T.brazo, "poner"); if (m.caja.length < 6) m.caja.push(m.mano); else { s.derrames++; m.derrame = (m.derrame || 0) + 1; s.avisar(m, "Se cayó una barra: en la caja solo entran 6."); } m.mano = null; },
    *cerrar(s, m) { if (!m.caja.length) falla("La caja está vacía. Pon barras antes de cerrarla."); yield* s.hacer(m, T.caja, "cerrar"); const c = m.caja; m.caja = []; const o = { e: "caja", n: c.length, ...(c[0].x ? { lug: c.map((k) => k.x + "," + k.y).sort().join(" ") } : {}), ...malas(c), ...sabor(...c), q: (c.reduce((a, b) => a + b.q, 0) / c.length) * (c.length === 6 ? 1 : 0.7) }; if (c.length < 6) s.avisar(m, `Caja incompleta: lleva ${c.length} de 6.`); yield* s.sacar(m, o); },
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
  const roto = s.m.find((m) => m.falla), vacio = Object.keys(tipos).find((t) => !(s.progs[t] || []).length), nom = (t) => MODULOS[t].nombre.toLowerCase(), el = (t) => (/(a|ión)$/.test(nom(t).split(" ")[0]) ? "La " : "El ") + nom(t);
  const otras = Object.entries(tipos).filter(([t]) => !MODULOS[t].fuente).sort((a, b) => b[1].trabaja - a[1].trabaja), sacos = s.gastos / FABRICAS[s.fab].costo;
  let consejo;
  if (roto) consejo = `${el(roto.t)} se detuvo. ${roto.falla}`;
  else if (vacio) consejo = `${el(vacio)} no tiene programa: tócala en la fábrica y dale instrucciones.`;
  else if (!s.ventas.length && s.m.some((m) => m.caja && m.caja.length)) consejo = "El turno terminó con la primera caja a medias: lleva 6. Haz crecer lo de antes, con más máquinas iguales, o vende sin caja por ahora.";
  else if (!s.ventas.length) consejo = "No se vendió nada. Revisa que las flechas lleven los productos hasta el camión.";
  else if (s.derrames > sacos * 0.08) consejo = `Se derramaron ${s.derrames} productos. ${s.fab > 7 ? "La primera máquina manda" : "La tolva suelta"} más rápido de lo que la línea aguanta: espera más, o agrega máquinas.`;
  else if (otras.length && otras[0][1].trabaja >= 78) consejo = `${el(otras[0][0])} casi no descansa: es tu cuello de botella. Pon otra igual, mejórala o acorta su programa.`;
  else if (otras.length && otras.every(([, q]) => q.espera > 35)) consejo = s.fab > 7 ? "Tus máquinas pasan esperando. La primera puede mandar más seguido." : "Tus máquinas pasan esperando. La tolva puede soltar cacao más seguido.";
  else consejo = "Tu línea está equilibrada. Para ganar más, agrega un paso nuevo o mejora tus máquinas.";
  return { tipos, consejo };
}

const usaVar = (l, v) => l.some((b) => b.v === v || b.s2 === v || b.n2 === v || b.x === v || b.y === v || b.n === v || b.s === v || b.i === v || b.d === v || (b.c && usaVar(b.c, v)) || (Array.isArray(b.d) && usaVar(b.d, v)));
export { usaVar };
const conDecimales = (l) => l.some((b) => ((b.a === "var" || b.a === "sumar") && typeof b.n === "number" && b.n % 1 !== 0) || conDecimales(b.c || []) || conDecimales(Array.isArray(b.d) ? b.d : []));
/* ---------- Del bloque al código Arduino ---------- */
export function codigoDe(tipo, l, pro = contiene(l, "pin")) {
  const S = pro && senales(tipo, 6, true), C = S && Object.fromEntries([...S.ent, ...S.sal].map((q) => [q.k, q.c])), M = S && Object.fromEntries(S.entW.map((q) => [q.k, q.c]));
  const L = [], letras = "ijkmo", cual = (q) => (pro && M[q] ? `medir(${M[q]})` : pro && MODULOS[tipo].pro.sens[q] ? `digitalRead(${C[q]})` : q in KIT ? KIT[q][2] : q === "senal" || VARIABLES.includes(q) ? q : `${tipo}.${q}()`), una = (q, op, n) => { const k = cual(q), o = op === "=" ? "==" : op; const N = q === "fruta" && Object.keys(FRUTAS).find((f) => FRUTAS[f].n === n); return `${k.includes("==") ? `(${k})` : k} ${o} ${N ? CONST(N) : n}`; }, cond = (b) => una(b.s, b.op, b.n) + (b.j ? ` ${b.j === "y" ? "&&" : "||"} ${una(b.s2, b.op2, b.n2)}` : ""), id = (f) => f.normalize("NFD").replace(/[^\w]/g, "");
  const ir = (l, n, h) => { for (const b of l) { const s = "  ".repeat(n); if (b.a === "esperar") L.push({ t: `${s}delay(${typeof b.s === "string" ? b.s + " * 1000" : Math.round(b.s * 1000)});`, b }); else if (b.a === "repetir") { const v = letras[h % 5]; L.push({ t: `${s}for (int ${v} = 0; ${v} < ${b.n}; ${v}++) {`, b }); ir(b.c, n + 1, h + 1); L.push({ t: s + "}", b }); } else if (b.a === "var") L.push({ t: `${s}${b.v} = ${b.n};`, b }); else if (b.a === "sumar") L.push({ t: `${s}${b.v} = ${b.v} + ${b.n};`, b }); else if (b.a === "hasta") L.push({ t: `${s}while (!(${cond(b)})) { delay(50); }`, b }); else if (b.a === "led") L.push({ t: `${s}digitalWrite(${LEDS[b.l || "v"][1]}, ${b.n ? "HIGH" : "LOW"});`, b }); else if (b.a === "hoja") L.push({ t: `${s}${b.v} = hoja[${typeof b.n === "string" ? b.n + " - 1" : b.n - 1}];`, b }); else if (b.a === "cuenta") L.push({ t: `${s}${b.v} = ${cual(b.s)} ${b.op} ${b.n < 0 ? `(${b.n})` : b.n};`, b }); else if (b.a === "pito") L.push({ t: `${s}tone(12, 880, 200);`, b }); else if (b.a === "senal") L.push({ t: `${s}senal = ${b.n};`, b }); else if (b.a === "lee") L.push({ t: `${s}${b.v} = map(${KIT[b.s][2]}, 0, 1023, 0, ${b.n});`, b }); else if (b.a === "pin") L.push({ t: `${s}digitalWrite(${C?.[b.p] || b.p}, ${b.n ? "HIGH" : "LOW"});`, b }); else if (b.a === "mio") continue; else if (b.a === "usar") L.push({ t: `${s}${id(b.f)}(${b.x}, ${b.y});`, b });
    else if (b.a === "si") { L.push({ t: `${s}if (${cond(b)}) {`, b }); ir(b.c, n + 1, h); if (b.d.length) { L.push({ t: s + "} else {", b }); ir(b.d, n + 1, h); } L.push({ t: s + "}", b }); } else if (b.a === "rhasta") { L.push({ t: `${s}while (!(${cond(b)})) {`, b }); ir(b.c, n + 1, h); L.push({ t: s + "}", b }); } else { const ps = (MODULOS[tipo].acciones.find((q) => q[0] === b.a) || [])[3] || []; L.push({ t: `${s}${tipo}.${b.a}(${ps.map(([k]) => (k === "fr" ? CONST(b.fr) : k === "fg" ? b.fg.toUpperCase() : b[k])).concat(b.a === "soltar" && FRUTAS[b.fr] ? CONST(b.fr) : []).join(", ")});`, b }); } } };
  const usa = VARIABLES.filter((v) => usaVar(l, v)); if (usa.length) L.push({ t: `${conDecimales(l) ? "float" : "int"} ${usa.map((v) => v + " = 0").join(", ")};` });
  if (contiene(l, "senal") || usaVar(l, "senal")) L.push({ t: "int senal = 0;  // la comparten todas las máquinas" });
  if (contiene(l, "hoja")) L.push({ t: "extern int hoja[12];  // los pedidos de hoy: el lugar 1 es hoja[0]" });
  { const j = JSON.stringify(l); if (/"fr":|"s2?":"fruta"/.test(j)) L.push({ t: `const int ${Object.keys(FRUTAS).map((k) => `${CONST(k)} = ${FRUTAS[k].n}`).join(", ")};` }); }
  for (const f of l) if (f.a === "mio") { L.push({ t: `void ${id(f.f)}(int x, int y) {`, b: f }); ir(f.c, 1, 0); L.push({ t: "}", b: f }); }
  L.push({ t: `void trabajar_${tipo}() {` }); ir(l, 1, 0); L.push({ t: "}" }); return L;
}

/* Nombre de un bloque propio: empieza con letra y no lleva espacios */
export const nombreMio = (t) => String(t ?? "").replace(/[^\p{L}\d_]/gu, "").replace(/^[\d_]+/, "").slice(0, 12);
/* Deja solo lo que el juego entiende: sirve para lo guardado y para las fábricas que llegan de otros alumnos */
export function limpiar(l, t, h = 0) {
  if (!Array.isArray(l) || h > 6 || !MODULOS[t]?.acciones) return []; const num = (v, d = 0) => (VARIABLES.includes(v) ? v : Number.isFinite(+v) ? Math.max(-100, Math.min(1400, +v)) : d), r = [];
  const mira = (q) => typeof q === "string" && (Object.hasOwn(MODULOS[t].pro?.sens || {}, q) || Object.hasOwn(MODULOS[t].sensores || {}, q) || Object.hasOwn(KIT, q) || VARIABLES.includes(q) || q === "senal"), compara = (q) => ["<", ">", "="].includes(q);
  for (const b of l.slice(0, 120)) {
    if (!b) continue; const q = MODULOS[t].acciones.find((k) => k[0] === b.a);
    if (b.a === "esperar") r.push({ a: b.a, s: VARIABLES.includes(b.s) ? b.s : Math.max(0, Math.min(99, +b.s || 0)) }); else if (b.a === "repetir") r.push({ a: b.a, n: VARIABLES.includes(b.n) ? b.n : Math.max(0, Math.min(99, Math.round(+b.n) || 0)), c: limpiar(b.c, t, h + 1) });
    else if ((b.a === "var" || b.a === "sumar") && VARIABLES.includes(b.v)) r.push({ a: b.a, v: b.v, n: num(b.n) }); else if (["hasta", "si", "rhasta"].includes(b.a)) { if (mira(b.s) && compara(b.op)) r.push({ a: b.a, s: b.s, op: b.op, n: num(b.n), ...(["y", "o"].includes(b.j) && mira(b.s2) && compara(b.op2) ? { j: b.j, s2: b.s2, op2: b.op2, n2: num(b.n2) } : {}), ...(b.a === "hasta" ? {} : { c: limpiar(b.c, t, h + 1) }), ...(b.a === "si" ? { d: limpiar(b.d, t, h + 1) } : {}) }); }
    else if (b.a === "hoja") { if (VARIABLES.includes(b.v)) r.push({ a: b.a, v: b.v, n: num(b.n, 1) }); } else if (b.a === "cuenta") { if (VARIABLES.includes(b.v) && mira(b.s) && ["+", "-", "*", "/"].includes(b.op)) r.push({ a: b.a, v: b.v, s: b.s, op: b.op, n: num(b.n) }); }
    else if (b.a === "led") r.push({ a: b.a, n: +b.n ? 1 : 0, ...(b.l === "a" || b.l === "r" ? { l: b.l } : {}) });
    else if (b.a === "pin") { if (Object.hasOwn(MODULOS[t].pro?.pines || {}, b.p)) r.push({ a: b.a, p: b.p, n: +b.n ? 1 : 0 }); }
    else if (b.a === "pito") r.push({ a: b.a }); else if (b.a === "senal") r.push({ a: b.a, n: num(b.n) }); else if (b.a === "lee") { if (VARIABLES.includes(b.v) && KIT[b.s]?.[3] === 1023) r.push({ a: b.a, v: b.v, s: b.s, n: num(b.n, 180) }); }
    else if (b.a === "mio") { const f = nombreMio(b.f); if (h === 0 && f && !r.some((q) => q.a === "mio" && q.f === f)) r.push({ a: b.a, f, c: limpiar(b.c, t, h + 1) }); } else if (b.a === "usar") { const f = nombreMio(b.f); if (f) r.push({ a: b.a, f, x: num(b.x), y: num(b.y) }); }
    else if (q) r.push(Object.fromEntries([["a", b.a], ...(q[3] || []).map(([k]) => [k, k === "fr" ? (Object.hasOwn(FRUTAS, b.fr) ? b.fr : "coco") : k === "fg" ? (Object.hasOwn(FIGURAS, String(b.fg)) ? b.fg : "cubo") : num(b[k], 1)]), ...(MODULOS[t].fuente && Object.hasOwn(FRUTAS, String(b.fr)) ? [["fr", b.fr]] : [])]));
  }
  return r;
}
