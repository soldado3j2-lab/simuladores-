"use strict";
/* Más robots: se arman poniendo sus partes, sin medir ni conectar, y lo que compite es el programa. Grúa, volqueta, bombero y todoterreno: todos siguen la línea y cada uno trae su mecanismo y su sensor.
   Paso fijo y nada al azar: el mismo programa con el mismo sorteo da siempre el mismo resultado, en cualquier PC. Centímetros y radianes. */
const COMUN_C = ["base", "motores", "bateria", "arduino", "linea", "dist"];
const ROBOTS_C = {
  grua: { nombre: "Grúa", que: "Pinza y elevador. Lleva una cosa a la vez y llega a los dos pisos de la repisa.", vel: 40, giro: Math.PI, cabe: 1, partes: [...COMUN_C, "elevador", "pinza", "color"] },
  volqueta: { nombre: "Volqueta", que: "Un rodillo recoge hasta 3 cosas y las vuelca por atrás. Es más lenta y no alcanza las repisas.", vel: 32, giro: Math.PI * 0.8, cabe: 3, partes: [...COMUN_C, "rodillo", "balde", "color"] },
  bombero: { nombre: "Bombero", que: "Siente el fuego y lanza agua. Su tanque alcanza para 4 disparos.", vel: 38, giro: Math.PI, cabe: 0, partes: [...COMUN_C, "llama", "bomba"] },
  todoterreno: { nombre: "Todoterreno", que: "Tiene dos marchas: velocidad para lo plano y fuerza para las cuestas.", vel: 52, giro: Math.PI * 0.8, cabe: 0, partes: [...COMUN_C.slice(0, 5), "caja", "inclina"] },
};
/* Cada parte: qué hace, con qué bloque se usa y qué pasa si falta. En la simulación una parte que falta de verdad no funciona */
const PARTES_C = {
  base: { n: "Chasis", hace: "Es el esqueleto: sostiene todas las demás partes.", sin: "No hay dónde poner nada." },
  motores: { n: "Motores y ruedas", hace: "Mueven el robot. Para girar, las ruedas de un lado van hacia adelante y las del otro hacia atrás.", usa: "avanzar, girar y seguir la línea", sin: "El programa corre, pero el robot no se mueve." },
  bateria: { n: "Batería", hace: "Da la energía a los motores, al Arduino y a los sensores.", sin: "Nada se enciende." },
  arduino: { n: "Arduino", hace: "Es el cerebro: guarda tu programa, lee los sensores y da las órdenes.", usa: "todos", sin: "Nadie lee el programa." },
  linea: { n: "Sensor de línea", hace: "Mira el piso. Lo negro no devuelve la luz infrarroja y lo blanco sí: así sabe dónde está la línea.", usa: "seguir la línea hasta…", sin: "No encuentra la línea." },
  dist: { n: "Sensor de distancia", hace: "Manda un sonido que no oyes y mide cuánto tarda el eco: así sabe a cuántos centímetros hay algo.", usa: "si distancia <, y seguir la línea hasta tener algo adelante", sin: "Choca con lo que tiene adelante: no lo ve." },
  color: { n: "Sensor de color", hace: "Alumbra lo que tiene cerca y mide qué color regresa.", usa: "si el color es", sin: "Todo le parece «nada»: no distingue los colores." },
  elevador: { n: "Elevador", hace: "Un motor gira un tornillo largo y la pinza sube o baja.", usa: "elevador a…", sin: "La pinza se queda abajo: no alcanza la repisa." },
  pinza: { n: "Pinza", hace: "Un servo cierra dos dedos de goma para sujetar una cosa.", usa: "cerrar pinza y abrir pinza", sin: "Llega, pero no puede agarrar nada." },
  rodillo: { n: "Rodillo", hace: "Gira hacia adentro y mete en el balde lo que tiene adelante.", usa: "recoger", sin: "No puede recoger nada." },
  balde: { n: "Balde", hace: "Guarda hasta 3 cosas. Un servo lo inclina y todo cae por atrás.", usa: "volcar", sin: "Lo que recoge no tiene dónde quedarse." },
  llama: { n: "Sensor de llama", hace: "Ve la luz infrarroja que sale del fuego, aunque tus ojos no la vean.", usa: "si hay fuego", sin: "No sabe qué casa se quema." },
  bomba: { n: "Tanque y bomba", hace: "La bomba empuja el agua del tanque por la manguera. Alcanza para 4 disparos.", usa: "echar agua", sin: "Encuentra el fuego, pero no lo puede apagar." },
  caja: { n: "Caja de cambios", hace: "Es un juego de engranes. En velocidad las ruedas giran rápido con poca fuerza; en fuerza giran lento, pero empujan más.", usa: "marcha de fuerza y marcha de velocidad", sin: "Se queda siempre en velocidad: casi no sube y bota la carga al bajar." },
  inclina: { n: "Sensor de inclinación", hace: "Siente hacia dónde jala la gravedad y dice cuántos grados está inclinado el robot.", usa: "si inclinación =, y seguir la línea hasta que cambie la pendiente", sin: "Cree que todo es plano." },
};
const COLOR_C = [null, ["rojo", "#E2392C"], ["verde", "#23A455"], ["azul", "#2E6FCE"]];
const AGARRE = 20, CUERPO = 11, PASO_N = 30, TIEMPO_C = 120, mesaC = (p) => p.mesa || [196, p.filas.length > 1 ? 136 : 76], ALTO_C = [0, 13, 24]; /* AGARRE: del centro del robot a la pinza; ALTO_C: altura de cada posición del elevador */
const BIEN_C = 10, MAL_C = -5, TANQUE = 4, COLS_C = [-60, -30, 0, 30, 60];
const PRUEBAS_C = [
  { id: "c_entrega", nombre: "Primera entrega", robots: ["grua", "volqueta"], filas: [0], meta: "Hay tres latas sobre la línea. Llévalas todas a la caja que está detrás de la salida.", pista: "Las latas cambian de lugar con cada sorteo: no cuentes centímetros. «Seguir la línea hasta tener algo adelante» usa el sensor de distancia para frenar justo donde alcanza la pinza." },
  { id: "c_basura", nombre: "Separa la basura", robots: ["grua", "volqueta"], filas: [-30, 0, 30], meta: "Lleva cada cubo a la caja de su color. El sorteo cambia los colores: tu robot tiene que mirarlos.", pista: "Colócate frente a un cubo y pregunta «si el color es…». La volqueta puede juntar todos los de un mismo color en un viaje. Con la grúa, una variable puede recordar en qué columna ibas." },
  { id: "c_bodega", nombre: "La bodega", robots: ["grua"], filas: [-30, 0, 30], meta: "Guarda las latas en la repisa: las verdes en el piso 1 y las azules en el piso 2. Un puesto está vacío y no sabes cuál.", pista: "Antes de cerrar la pinza pregunta si hay algo: «si distancia < 10». Mira el color y sube el elevador antes de soltar." },
  { id: "c_fuego", nombre: "Apaga el fuego", robots: ["bombero"], filas: [-30, 0, 30], meta: "Hay diez casas y cuatro se queman. Encuéntralas y apágalas. El tanque alcanza justo para cuatro disparos.", pista: "Mira de frente cada casa y pregunta «si hay fuego». Recorre primero la fila de arriba y después la de abajo: lo que repites va en un «repetir»." },
  { id: "c_cuesta", nombre: "Sube la cuesta", robots: ["todoterreno"], filas: [0], cuesta: true, meta: "Lleva la carga hasta el final y regresa. Hay dos cuestas, y cambian de lugar con el sorteo.", pista: "«Seguir la línea hasta que cambie la pendiente» detiene al robot justo donde empieza o termina una cuesta. Ahí pregunta: si la inclinación es 0, marcha de velocidad; si no, marcha de fuerza. En velocidad casi no sube, y al bajar bota la carga." },
];
const pruebaC = (id) => PRUEBAS_C.find((p) => p.id === id) || problemaL(id); /* problemaL: los que arma el profesor (57-libre.js) */
/* El sorteo: cada número acomoda siempre igual, así todo el curso compite con el mismo */
function sorteoC(id, num) {
  let s = (Math.imul(num + 17, 2654435761) ^ (id.length * 7919)) >>> 0; const al = (n) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * n); }, baraja = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = al(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  for (let i = 0; i < 5; i++) al(2);
  const cosa = (x, y, col, forma) => ({ x, y, z: 0, col, forma, e: "piso" });
  if (id === "c_entrega") { const no = al(4); return { cosas: [0, 1, 2, 3].filter((i) => i !== no).map((i) => cosa(-30 + i * 30 + al(9) - 4, 0, 1, "lata")), zonas: [{ x: -60 - AGARRE, y: 0, a: Math.PI, col: 0, hay: [] }] }; }
  if (id === "c_fuego") { const F = baraja([1, 1, 1, 1, 0, 0, 0, 0, 0, 0]); return { cosas: F.map((f, i) => ({ ...cosa(COLS_C[i % 5], (i < 5 ? 1 : -1) * (30 + AGARRE), 0, "casa"), fuego: !!f })), zonas: [] }; }
  if (id === "c_cuesta") return { cosas: [], zonas: [], lomas: [-24, 26].map((x) => ({ x: x + al(13) - 6, w: 15 + al(3), h: 7 + al(2) })) };
  if (id === "c_basura") { const C = baraja([1, 2, 3, 1 + al(3), 1 + al(3)]); return { cosas: C.map((c, i) => cosa(COLS_C[i], 30 + AGARRE, c, "cubo")), zonas: [1, 2, 3].map((c) => ({ x: COLS_C[(c - 1) * 2], y: -30 - AGARRE, a: -Math.PI / 2, col: c, hay: [] })) }; }
  const C = baraja([0, 2, 3, 2 + al(2), 2 + al(2)]); return { cosas: C.map((c, i) => c && cosa(COLS_C[i], 30 + AGARRE, c, "lata")).filter(Boolean), zonas: [{ x: 0, y: -30 - AGARRE, a: -Math.PI / 2, repisa: true, hay: [] }] };
}

/* ---------- Estilo: no cambia nada en la mesa, así gana el programa ---------- */
const CARAS_C = { normal: "Normal", bravo: "Brava", triste: "Triste", sueno: "Con sueño", orejas: "Orejas", antenas: "Antenas", cuernos: "Cuernos", lentes: "Lentes" };
const ARRIBA_C = { nada: "Nada", bandera: "Bandera", carrera: "Banderín", antena: "Antena", sirena: "Sirena", globo: "Globo", helice: "Hélice", corona: "Corona" };
const DIBUJO_C = { liso: "Liso", franja: "Franja", cuadros: "Cuadros", puntos: "Puntos", llamas: "Llamas", rayo: "Rayo", rayas: "Rayas" };
const AROS_C = { rayos: "Con rayos", disco: "Lisos", estrella: "Estrella", flor: "Flor" };
function limpiaE(e) {
  e = e && typeof e === "object" ? e : {}; const col = (c, d) => (COLORES.includes(c) ? c : d), de = (T, v, d) => (typeof v === "string" && Object.hasOwn(T, v) ? v : d), n = Math.round(Number(e.num));
  return { color: col(e.color, "#D7262B"), mec: col(e.mec, "#E08A00"), adorno: col(e.adorno, "#F2F2EE"), aro: col(e.aro, "#F5C518"), luz: col(e.luz, ""), cara: de(CARAS_C, e.cara, "normal"), arriba: de(ARRIBA_C, e.arriba, "nada"), dibujo: de(DIBUJO_C, e.dibujo, "liso"), aros: de(AROS_C, e.aros, "rayos"), num: n > 0 && n < 100 ? n : 0 };
}

/* ---------- Bloques de estos robots ---------- */
const DONDE_L = { cruce: "el próximo cruce", algo: "tener algo adelante", cuesta: "que cambie la pendiente", fin: "el final de la línea" };
const ordenC = (tipo, codigo, hace) => Codigo.bloque({ tipo, analizar(b, info) { if (b.n && b.n.k === "var" && !info.nombres.has(b.n.name)) info.nombres.set(b.n.name, Codigo.identificador(b.n.name, info.usados)); }, codigo(b, g, n) { g.linea(codigo(b, (v) => (typeof v === "object" ? g.expr(v) : v)) + ";", n, b.id); }, *ejecutar(b, x) { if (x.env.orden) yield* x.env.orden(hace(b, x)); yield* x.env.paso(); } });
ordenC("linea", (b) => `seguirLinea(${b.h.toUpperCase()})`, (b) => ({ q: "linea", h: b.h }));
ordenC("recto", (b, e) => `avanzar(${e(b.n)})`, (b, x) => ({ q: "recto", n: x.valor(b.n) }));
ordenC("gira", (b, e) => `girar(${b.h === "izq" ? "IZQUIERDA" : "DERECHA"}, ${e(b.n)})`, (b, x) => ({ q: "gira", n: x.valor(b.n) * (b.h === "izq" ? 1 : -1) }));
ordenC("pinza", (b) => (b.h === "cierra" ? "cerrarPinza()" : "abrirPinza()"), (b) => ({ q: b.h }));
ordenC("elev", (b) => `elevador(${b.n})`, (b) => ({ q: "elev", n: b.n }));
ordenC("tolva", (b) => (b.h === "recoge" ? "recoger()" : "volcar()"), (b) => ({ q: b.h }));
ordenC("mec", (b) => ({ agua: "echarAgua()", vel: "marcha(VELOCIDAD)", fue: "marcha(FUERZA)" })[b.h], (b) => ({ q: b.h }));
Codigo.valor({ k: "fue", expr: () => "hayFuego()", leer: (v, x) => (x.env.fuego ? x.env.fuego() : 0) }); Codigo.valor({ k: "inc", expr: () => "inclinacion()", leer: (v, x) => (x.env.inclina ? x.env.inclina() : 0) });
Codigo.valor({ k: "col", expr: () => "leerColor()", leer: (v, x) => (x.env.color ? x.env.color() : 0) });
/* «repetir» también acepta una variable (b.v) en lugar de un número fijo */
{ const R = Codigo.bloques.rep, antes = R.ejecutar, cod = R.codigo; R.ejecutar = function* (b, x) { yield* antes.call(this, b.v ? { ...b, n: Math.min(1000, x.valor(b.v)) } : b, x); }; R.codigo = function (b, g, n) { if (!b.v) return cod.call(this, b, g, n); const c = g.contador(); g.linea(`for (int ${c} = 0; ${c} < ${g.expr(b.v)}; ${c}++) {`, n, b.id); g.lista(b.body, n + 1); g.linea("}", n); g.soltar(c); }; }

/* El Arduino de siempre; además sabe esperar a que el robot termine una orden */
class ArduinoC extends Arduino {
  constructor(prog, c) { super(prog, () => 0, () => c.mide()); this.c = c; const x = Codigo.interprete(prog, this.entorno(c)); const yo = this; this.fin = false; this.hilo = (function* () { yield* x.setup(); if (!prog.loop.some((b) => b.type !== "def")) { yo.fin = true; for (;;) { yo.reloj = yo.meta; yield; } } for (;;) { yield* x.loop(); yo.reloj += 20; if (yo.reloj >= yo.meta) yield; } })(); }
  entorno(c) {
    const yo = this; return {
      *bloque(b) { yo.vistos.set(b.id, yo.reloj); yo.act = b.id; yo.reloj += US_BLOQUE; if (yo.reloj >= yo.meta) yield; }, *paso() { yo.reloj += 4; if (yo.reloj >= yo.meta) yield; }, *esperar(ms) { yo.reloj += ms * 1000; yield; },
      *imprimir(t) { yo.monitor.push(t); if (yo.monitor.length > 30) yo.monitor.shift(); yo.reloj += (t.length + 2) * 1042; yield; }, variable(n, v) { yo.vars[n] = v; },
      *orden(o) { const id = yo.act; c.manda(o); while (c.o) { yo.vistos.set(id, yo.reloj); yo.reloj = Math.max(yo.reloj, yo.meta); yield; } },
      distancia() { const d = c.mide(); yo.reloj += d >= 200 ? 12000 : d * 58; return d; }, color: () => c.color(), fuego: () => c.fuego(), inclina: () => c.inclina(), motores() {}, *escribir() {}, *pwm() {}, pinSalida() {}, dispositivo() {}, comando() {}, leerDigital: () => 0, leerAnalogico: () => 0, ahora: () => yo.reloj / 1000,
    };
  }
}

class Cargador {
  /* r: { nombre, color, rob, prog, partes } · sin «partes» lleva todas */
  constructor(r, id, num) {
    const S = sorteoC(id, num); this.esMas = true; this.r = r; this.R = ROBOTS_C[r.rob]; this.pr = pruebaC(id); this.cosas = S.cosas; this.zonas = S.zonas; this.lomas = S.lomas || []; this.tiene = new Set(r.partes || this.R.partes); this.ida = this.pr.filas.length === 1 && id !== "c_entrega" ? 0 : -1; /* ida: en las pruebas de ir y volver, cuántos tramos completó */ this.p = { mesa: mesaC(this.pr), abierta: true };
    Object.assign(this, { x: -60, y: 0, a: 0, gi: 0, gd: 0, t: 0, n: 0, fin: "", motivo: "", o: null, lleva: [], alto: 0, nivel: 0, abre: 1, rod: 0, vuelco: 0, puntos: 0, bien: 0, mal: 0, nota: "", quieto: 0, oy: 0, punta: 0, agua: TANQUE, chorro: 0, marcha: "vel", botadas: 0, bota: 0, h: 0, pitch: 0 }); this.ard = new ArduinoC(r.prog, this);
  }
  get total() { return this.ida >= 0 ? 2 : this.cosas.filter((q) => q.fuego !== false).length; }
  get avance() { return this.bien / this.total; }
  /* Dónde queda una cosa vista desde el robot: [adelante, a la izquierda] */
  desde(q) { const c = Math.cos(this.a), s = Math.sin(this.a), dx = q.x - this.x, dy = q.y - this.y; return [dx * c + dy * s, dy * c - dx * s]; }
  punto(u) { return [this.x + Math.cos(this.a) * u, this.y + Math.sin(this.a) * u]; }
  frente(tope) { let m = null, d = tope; for (const q of this.cosas) if (q.e === "piso") { const [u, v] = this.desde(q); if (u > 0 && u < d && Math.abs(v) < 5) { d = u; m = q; } } return m && { q: m, u: d }; }
  /* Sensor de distancia: del parachoques a lo primero que tenga adelante */
  mide() { if (!this.tiene.has("dist")) return 200; const f = this.frente(200); let d = f ? f.u - 3.2 : 200; for (const z of this.zonas) { const [u, v] = this.desde(z); if (u > 0 && Math.abs(v) < 12) d = Math.min(d, u - 9); } return d >= 200 ? 200 : Math.max(2, Math.floor(d - CUERPO)); }
  /* Sensor de color: lo que tiene la pinza, o lo que está justo adelante. 0 = nada */
  color() { if (!this.tiene.has("color")) return 0; if (this.r.rob === "grua" && this.lleva.length) return this.lleva[0].col; const f = this.frente(AGARRE + 3); return f ? f.q.col : 0; }
  /* Sensor de llama: 1 si la casa de adelante se quema */
  fuego() { const f = this.tiene.has("llama") && this.frente(AGARRE + 6); return f && f.q.fuego && f.q.e === "piso" ? 1 : 0; }
  /* La cuesta: altura del piso en x, y grados que se inclina el robot (positivo: sube) */
  suelo(x) { for (const l of this.lomas) { const d = Math.abs(x - l.x); if (d < l.w) return l.h * (1 - d / l.w); } return 0; }
  apoya() { if (!this.lomas.length) return; const [a, b] = [7, -7].map((u) => this.suelo(this.punto(u)[0])); this.pitch = Math.atan2(a - b, 14); this.h = (a + b) / 2; }
  grados() { const g = Math.round((this.pitch * 180) / Math.PI); return Math.abs(g) < 6 ? 0 : g; }
  inclina() { return this.tiene.has("inclina") ? this.grados() : 0; }
  /* Lo que le falta para cumplir una orden */
  falta(q) {
    const no = (k) => !this.tiene.has(k); if (no("bateria")) return "Sin batería nada se mueve."; if (["linea", "recto", "gira"].includes(q)) { return no("motores") ? "Sin motores no se mueve." : ""; }
    const k = { cierra: "pinza", abre: "pinza", elev: "elevador", recoge: "rodillo", vuelca: "balde", agua: "bomba", vel: "caja", fue: "caja" }[q]; if (!this.R.partes.includes(k)) return "Este robot no tiene esa parte."; if (q === "recoge" && no("balde")) return "Sin balde no hay dónde guardar."; return no(k) ? `Falta la parte «${PARTES_C[k].n}»: ese bloque no hizo nada.` : "";
  }
  acaba(fin, motivo = "") { if (!this.fin) { this.fin = fin; this.motivo = motivo; this.o = null; } }
  /* La línea que pisa, si mira a lo largo de ella: { ux, uy, resta: hasta el final, nudos: distancia a cada cruce } */
  linea() {
    const k = Math.round(this.a / (Math.PI / 2)), a = (k * Math.PI) / 2; if (Math.abs(this.a - a) > 0.35) return null; const ux = Math.round(Math.cos(a)), uy = Math.round(Math.sin(a)), F = this.pr.filas, cerca = (L, v) => L.find((q) => Math.abs(q - v) < 5);
    const fija = ux ? cerca(F, this.y) : F.length > 1 ? cerca(COLS_C, this.x) : undefined; if (fija === undefined) return null; const L = ux ? COLS_C : F, s = ux ? this.x : this.y, d = ux || uy, D = L.map((q) => (q - s) * d); if (Math.max(...D) < -5 || Math.min(...D) > 5) return null;
    const resta = Math.max(0, Math.max(...D)); return { a, ux, uy, fija, resta: resta < 0.5 ? 0 : resta, nudos: F.length > 1 ? D.filter((q) => q > 0.5).sort((x, y) => x - y) : [] };
  }
  manda(o) {
    if (this.fin) return; this.nota = ""; const no = this.falta(o.q); if (no) { this.nota = no; return; } if (o.q === this.marcha) return;
    if (o.q === "linea") { if (!this.tiene.has("linea")) return this.acaba("error", "No tiene sensor de línea: no la puede seguir."); const l = this.linea(); if (!l) return this.acaba("error", "Buscó una línea para seguir y no la encontró. ¿Hacia dónde está mirando?"); this.a = l.a; if (l.ux) this.y = l.fija; else this.x = l.fija; const hasta = o.h === "cruce" && l.nudos.length ? l.nudos[0] : l.resta; if (hasta < 0.5) { this.nota = "La línea se acaba aquí: no avanzó."; return; } this.o = { q: "va", f: hasta, s: 1, algo: o.h === "algo", inc: o.h === "cuesta" ? this.inclina() : null }; }
    else if (o.q === "recto") { const n = Math.max(-200, Math.min(200, o.n)); if (n) this.o = { q: "va", f: Math.abs(n), s: Math.sign(n) }; }
    else if (o.q === "gira") { const n = (Math.max(-720, Math.min(720, o.n)) * Math.PI) / 180; if (n) this.o = { q: "gira", f: Math.abs(n), s: Math.sign(n), fin: this.a + n }; }
    else if (o.q === "elev") { if (o.n !== this.nivel) this.o = { q: "elev", n: o.n }; }
    else this.o = { q: o.q, t: 0, d: { cierra: 0.5, abre: 0.4, recoge: 0.9, vuelca: 1.4, agua: 1.2, vel: 0.3, fue: 0.3 }[o.q] };
  }
  paso() {
    if (this.fin) return; this.n++; this.t = this.n * PASO; if (!this.tiene.has("arduino") || !this.tiene.has("bateria")) { if (this.t > 1.5) this.acaba("quieto", this.tiene.has("bateria") ? "Sin Arduino nadie lee tu programa." : "Sin batería no se enciende."); return; } this.ard.hasta(this.t * 1e6); if (this.fin) return;
    const o = this.o, h = PASO; if (o) { this.quieto = 0; this["h_" + (["va", "gira", "elev"].includes(o.q) ? o.q : "mec")](o, h); }
    else if (this.ard.reloj <= this.t * 1e6 + 1e6 * PASO) { this.quieto += h; if (this.ard.fin && this.quieto > 0.6) this.acaba("termino"); else if (this.quieto > 4) this.acaba("quieto"); }
    if (!this.fin && (this.ida < 0 ? !this.lleva.length && !this.cosas.some((q) => q.e === "piso" && q.fuego !== false) : this.bien === 2)) this.acaba(this.bien === this.total && !this.mal ? "llego" : "termino"); if (!this.fin && this.t >= TIEMPO_C) this.acaba("tiempo");
  }
  h_va(o, h) {
    let d = Math.min(o.f, this.veloz(o.s) * h); if (o.algo && this.tiene.has("dist")) { const f = this.frente(AGARRE + d); if (f) { d = Math.max(0, f.u - AGARRE); o.f = d; } }
    this.x += Math.cos(this.a) * d * o.s; this.y += Math.sin(this.a) * d * o.s; this.gi += (d * o.s) / 3.3; this.gd = this.gi; this.punta = 1; o.f -= d; this.apoya(); if (o.f <= 1e-9 || (o.inc !== null && o.inc !== undefined && this.inclina() !== 0 !== (o.inc !== 0))) this.o = null; if (this.lomas.length) this.cuesta(d, o.s); this.golpes(o.s); this.tramo();
    if (Math.abs(this.x) > 67 || Math.abs(this.y) > (this.pr.filas.length > 1 ? 37 : 24)) this.acaba("fuera", "Se salió de las líneas y chocó con el borde.");
  }
  /* Qué tan rápido va: depende de la marcha y de la cuesta */
  veloz(s) { if (this.r.rob !== "todoterreno") return this.R.vel; return this.marcha === "fue" ? 12 : this.grados() * s > 0 ? 3 : this.R.vel; }
  cuesta(d, s) { if (this.marcha === "vel" && this.grados() * s < 0) { this.bota += d; if (this.bota > 3 && !this.yaBota) { this.yaBota = true; this.botadas++; this.mal++; this.puntos += MAL_C; this.nota = "Bajó muy rápido y botó parte de la carga."; } } else if (!this.grados()) { this.bota = 0; this.yaBota = false; } }
  /* Ir y volver: cada tramo vale lo mismo */
  tramo() { if (this.ida < 0) return; if (this.ida === 0 && this.x > 58) this.ida = 1; else if (this.ida === 1 && this.x < -58) this.ida = 2; else return; this.bien++; this.puntos += BIEN_C; this.nota = this.ida === 1 ? "Llegó al final. Ahora tiene que regresar." : ""; }
  /* Lo que está en el piso y se atropella queda tumbado y ya no sirve */
  golpes(s) {
    for (const q of this.cosas) if (q.e === "piso") { const [u, v] = this.desde(q), cuerpo = Math.abs(v) < 9 && u * s > 0 && Math.abs(u) < 13.5, otra = s > 0 && this.r.rob === "grua" && this.lleva.length && !this.nivel && Math.abs(v) < 6 && u > 0 && u < AGARRE + 6; if (cuerpo || otra) this.tumba(q, otra && !cuerpo ? "Llevaba una cosa y golpeó otra." : "Atropelló una cosa y la tumbó."); }
  }
  tumba(q, nota) { q.e = "tumbada"; q.z = 0; this.mal++; this.puntos += MAL_C; this.nota = nota; }
  h_gira(o, h) { const d = Math.min(o.f, this.R.giro * h); this.a += d * o.s; this.gi -= (d * o.s * 7) / 3.3; this.gd += (d * o.s * 7) / 3.3; o.f -= d; this.apoya(); if (o.f <= 1e-9) { this.a = o.fin; this.o = null; this.apoya(); } }
  h_elev(o, h) { const m = ALTO_C[o.n], d = m - this.alto, v = 18 * h; if (Math.abs(d) <= v) { this.alto = m; this.nivel = o.n; this.o = null; } else this.alto += Math.sign(d) * v; }
  h_mec(o, h) {
    o.t += h; const k = Math.min(1, o.t / o.d); if (o.q === "cierra") this.abre = Math.min(this.abre, 1 - k); else if (o.q === "abre") this.abre = Math.max(this.abre, k); else if (o.q === "recoge") this.rod += h * 14; else if (o.q === "vuelca") this.vuelco = Math.sin(k * Math.PI); else if (o.q === "agua") this.chorro = this.agua > 0 || o.ya ? Math.sin(k * Math.PI) : 0; else if (k >= 1) this.marcha = o.q;
    if (["vel", "fue"].includes(o.q)) { if (k >= 1) this.o = null; return; }
    if (o.q === "agua") { if (k >= 0.5 && !o.ya) this.moja(o); if (k >= 1) { this.chorro = 0; this.o = null; } return; }
    if (o.q === "vuelca" ? k >= 0.5 && !o.ya : k >= 1 && !o.ya) { o.ya = true; if (o.q === "cierra" || o.q === "recoge") this.toma(o.q); else this.suelta(); } if (k >= 1) this.o = null;
  }
  moja(o) { if (this.agua <= 0) { this.nota = "El tanque está vacío."; return; } o.ya = true; this.agua--; const f = this.frente(AGARRE + 6); if (f && f.q.fuego && f.q.e === "piso") { f.q.e = "bien"; this.bien++; this.puntos += BIEN_C; this.nota = "¡Apagó un fuego!"; } else this.nota = "Gastó agua donde no había fuego."; }
  toma(q) {
    if (this.lleva.length >= this.R.cabe) { this.nota = q === "cierra" ? "La pinza ya tenía algo." : "La volqueta está llena: solo caben 3."; return; } if (this.nivel) { this.nota = "La pinza se cerró arriba: baja el elevador para agarrar algo del piso."; return; }
    const f = this.frente(AGARRE + 3); if (!f || f.u < 13) { this.nota = q === "cierra" ? "La pinza se cerró en el aire: no tenía nada adelante." : "El rodillo giró en el aire: no tenía nada adelante."; return; } f.q.e = "va"; this.lleva.push(f.q);
  }
  suelta() {
    const L = this.lleva; this.lleva = []; if (!L.length) { this.nota = this.r.rob === "grua" ? "Abrió la pinza vacía." : "Volcó sin llevar nada."; return; } const [x, y] = this.punto(this.r.rob === "grua" ? AGARRE : -AGARRE), z = this.zonas.find((q) => Math.abs(q.x - x) < 11 && Math.abs(q.y - y) < 11);
    L.forEach((q, i) => {
      const lado = L.length > 1 ? (i - (L.length - 1) / 2) * 7 : 0; q.x = x - Math.sin(this.a) * lado; q.y = y + Math.cos(this.a) * lado; q.z = 0;
      if (!z) { if (this.nivel || this.r.rob !== "grua") this.tumba(q, "Lo soltó fuera de la caja y se cayó."); else { q.e = "piso"; this.nota = "Lo dejó en el piso, fuera de la caja."; } return; }
      if (z.repisa && !this.nivel) return this.tumba(q, "Lo soltó al pie de la repisa: faltó subir el elevador."); const si = z.repisa ? this.nivel === q.col - 1 : !z.col || z.col === q.col, piso = z.repisa ? this.nivel : 0, n = z.hay.filter((w) => w === piso).length; z.hay.push(piso);
      const v = z.repisa ? (n - 1.5) * 7.2 : ((n % 3) - 1) * 7.4, u = z.repisa ? 0 : n > 2 ? 4 : -3.5, c = Math.cos(z.a), s = Math.sin(z.a); q.x = z.x + c * u - s * v; q.y = z.y + s * u + c * v; q.z = piso ? ALTO_C[piso] : 0.6; q.e = si ? "bien" : "mal"; q.a = z.a;
      if (si) { this.bien++; this.puntos += BIEN_C; } else { this.mal++; this.puntos += MAL_C; this.nota = z.repisa ? `Una lata ${COLOR_C[q.col][0]} no va en el piso ${this.nivel}.` : `Un cubo ${COLOR_C[q.col][0]} no va en la caja de color ${COLOR_C[z.col][0]}.`; }
    });
  }
}
const correC = (r, id, num) => { const c = nuevoC(r, id, num); while (!c.fin) c.paso(); return c; };
/* Quién gana: más puntos; si empatan, menos tiempo. 0, 1 o -1 (empate) */
const ganaC = (a, b) => (a.puntos !== b.puntos ? (a.puntos > b.puntos ? 0 : 1) : Math.abs(a.t - b.t) < 0.01 ? -1 : a.t < b.t ? 0 : 1);

/* ---------- Rivales del Taller ---------- */
const bL = (h) => ({ type: "linea", h }), bG = (h, n = 90) => ({ type: "gira", h, n: bNum(n) }), bP = (h) => ({ type: "pinza", h }), bT = (h) => ({ type: "tolva", h }), bE = (n) => ({ type: "elev", n }), bR = (n, body) => ({ type: "rep", n, body }), bCol = (c, si, no) => bSi({ l: { k: "col" }, op: "==", r: bNum(c) }, si, no);
const bM = (h) => ({ type: "mec", h }), bFue = (si) => bSi({ l: { k: "fue" }, op: "==", r: bNum(1) }, si);
const RIVALES_C = [
  { nombre: "Hormiga", est: { color: "#E08A00", mec: "#2B2F3A", aro: "#F2F2EE", adorno: "#2B2F3A", dibujo: "rayas", cara: "antenas", aros: "disco", num: 7 }, color: "#E08A00", que: "Hace lo justo y no mira todo.", p: {
    c_entrega: ["grua", [bR(2, [bL("algo"), bP("cierra"), bG("izq", 180), bL("fin"), bP("abre"), bG("izq", 180)])]],
    c_basura: ["volqueta", [bG("izq"), bL("fin"), bR(5, [bCol(1, [bT("recoge")]), bG("der"), bL("cruce"), bG("izq")]), bG("izq"), bL("fin"), bG("izq"), bL("fin"), bG("izq", 180), bT("vuelca")]],
    c_bodega: ["grua", [bG("izq"), bL("fin"), bG("der"), bL("cruce"), bL("cruce"), bG("izq"), bP("cierra"), bG("izq", 180), bL("fin"), bE(1), bP("abre")]],
    c_fuego: ["bombero", [bG("izq"), bL("fin"), bR(5, [bFue([bM("agua")]), bG("der"), bL("cruce"), bG("izq")])]],
    c_cuesta: ["todoterreno", [bM("fue"), bR(2, [bL("fin"), bG("izq", 180)])]] } },
  { nombre: "Cóndor", est: { color: "#7A3FC2", mec: "#F5C518", aro: "#F2F2EE", adorno: "#F5C518", dibujo: "llamas", cara: "bravo", arriba: "bandera", aros: "estrella", num: 1 }, color: "#7A3FC2", que: "Usa sus sensores y no deja nada a medias.", p: {
    c_entrega: ["volqueta", [bR(3, [bL("algo"), bT("recoge")]), bG("izq", 180), bL("fin"), bG("izq", 180), bT("vuelca")]],
    c_basura: ["volqueta", [bG("izq"), bL("fin"), ...[1, 2, 3].flatMap((c) => [bR(5, [bCol(c, [bT("recoge")]), bG("der"), bL("cruce"), bG("izq")]), bG("izq"), ...(c === 1 ? [bL("fin")] : c === 2 ? [bL("cruce"), bL("cruce")] : []), bG("izq"), bL("fin"), bG("izq", 180), bT("vuelca"), ...(c < 3 ? [bL("fin"), bG("izq"), bL("fin"), bG("der")] : [])])]],
    c_bodega: ["grua", [bG("izq"), bL("fin"), { type: "set", name: "columna", v: bNum(0) }, bR(5, [ /* siempre vuelve a la primera columna y de ahí cuenta */
      bG("der"), { type: "rep", n: 1, v: { k: "var", name: "columna" }, body: [bL("cruce")] }, bG("izq"),
      bSi({ l: { k: "us" }, op: "<", r: bNum(10) }, [bP("cierra"), bG("izq"), bL("fin"), bG("izq", 180), bL("cruce"), bL("cruce"), bG("der"), bL("fin"), bCol(2, [bE(1)], [bE(2)]), bP("abre"), bE(0), bG("izq", 180), bL("fin")]),
      bG("izq"), bL("fin"), bG("der"), { type: "add", name: "columna", n: 1 }])]],
    c_fuego: ["bombero", [bG("izq"), bL("fin"), bR(5, [bFue([bM("agua")]), bG("der"), bL("cruce"), bG("izq")]), bG("izq", 180), bL("fin"), bR(5, [bFue([bM("agua")]), bG("der"), bL("cruce"), bG("izq")])]],
    c_cuesta: ["todoterreno", [bR(2, [bR(9, [bL("cuesta"), bSi({ l: { k: "inc" }, op: "==", r: bNum(0) }, [bM("vel")], [bM("fue")])]), bL("fin"), bG("izq", 180)])]] } },
];
const deRival = (v, id) => (pruebaC(id).lib ? { nombre: v.nombre, color: v.color, est: limpiaE(v.est), rob: "libre", prog: progRivalL(id, v === RIVALES_C[0]) } : { nombre: v.nombre, color: v.color, est: limpiaE(v.est), rob: v.p[id][0], prog: limpiarProg({ rob: v.p[id][0], setup: v.p[id][1], loop: v.p[id][2] || [], funs: v.p[id][3] }) });

/* ---------- Tabla: cada robot corre solo en tres sorteos y se suman puntos y tiempo; así todos tienen la misma mesa ---------- */
/* El mismo programa con el mismo sorteo da siempre lo mismo: se corre una vez y se recuerda */
const CORRIDAS = new Map(), sorteosC = (num) => [0, 1, 2].map((k) => ((num - 1 + k) % 999) + 1);
function corridaC(q, id, s) { const k = JSON.stringify([id, s, q.rob, q.partes, q.prog]); let r = CORRIDAS.get(k); if (!r) { const c = correC(q, id, s); if (CORRIDAS.size > 4000) CORRIDAS.clear(); CORRIDAS.set(k, (r = { p: c.puntos, t: c.t })); } return r; }
function tablaC(L, ids, num) {
  return L.map((r, i) => { let p = 0, t = 0, hechas = 0; for (const id of ids) { const q = r.de(id); if (!q || !cuentaBloques(q.prog)) continue; hechas++; for (const s of sorteosC(num)) { const c = corridaC(q, id, s); p += c.p; t += c.t; } } return { i, nombre: r.nombre, color: r.color, p, t, hechas }; })
    .sort((a, b) => !!b.hechas - !!a.hechas || b.p - a.p || b.hechas - a.hechas || a.t - b.t || a.i - b.i);
}

/* ---------- Compartir: un código con el nombre, el estilo y los programas de cada prueba ---------- */
const MARCA_C = "TC1", TOPE_CODC = 400000; /* lleva los programas de todas las pruebas */
/* Los programas de problemas que armó el profesor: no están en PRUEBAS_C */
const TOPE_X = 12, suyasL = (p) => Object.keys(p || {}).filter((k) => !PRUEBAS_C.some((q) => q.id === k) && problemaL(k)).slice(-TOPE_X);
function empacaC(r) {
  const uno = (q) => (q ? [q.rob, cortaLista(q.setup), cortaLista(q.loop), ...(q.funs || q.arm ? [(q.funs || []).map((f) => [f.name, cortaLista(f.body)])] : []), ...(q.arm ? [q.arm] : [])] : 0);
  const B = new TextEncoder().encode(JSON.stringify([r.nombre, Object.values(limpiaE(r.est)), PRUEBAS_C.map((p) => uno(r.p[p.id])), Object.fromEntries(suyasL(r.p).map((k) => [k, uno(r.p[k])]))])), h = sumaDe(B); let t = ""; for (const x of mezcla(B, h)) t += String.fromCharCode(x);
  return `${MARCA_C}.${btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}.${h.toString(36)}`;
}
function limpiaC(r) { r = r && typeof r === "object" ? r : {}; const p = {}; for (const q of [...PRUEBAS_C, ...suyasL(r.p).map(problemaL)]) { const g = r.p && r.p[q.id]; if (g && typeof g === "object") { const l = limpiarProg({ setup: g.setup, loop: g.loop, funs: g.funs, arm: g.arm, rob: q.robots.includes(g.rob) ? g.rob : q.robots[0] }); if (cuentaBloques(l)) p[q.id] = l; } } return { nombre: limpiarRobot({ nombre: r.nombre }).nombre, est: limpiaE(r.est), p }; }
function desempacaC(texto) {
  const t = String(texto ?? ""); if (!t.trim()) return { error: "No hay nada que abrir. Pega el código o elige el archivo." }; if (t.length > TOPE_CODC) return { error: "Ese archivo es demasiado grande: no trae programas de estos robots." }; if (/TR\d+\./.test(t)) return { error: "Ese código es de un robot de carreras o sumo. Ábrelo en esas pantallas." };
  const lee = (x) => x.match(/TC1\.([A-Za-z0-9_-]+)\.([a-z0-9]{1,7})/);
  for (const m of [lee(t), lee(t.replace(/\s+/g, ""))].filter(Boolean)) try {
    const h = parseInt(m[2], 36), B = mezcla(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), h); if (sumaDe(B) !== h) throw 0;
    const [nombre, E, P, X] = JSON.parse(new TextDecoder().decode(B)), p = {}, abre = (id, g) => { if (Array.isArray(g)) p[id] = { rob: g[0], setup: alargaLista(g[1]), loop: alargaLista(g[2]), funs: Array.isArray(g[3]) ? g[3].slice(0, TOPE_FUNS).map((f) => ({ name: Array.isArray(f) ? f[0] : "", body: alargaLista(Array.isArray(f) ? f[1] : []) })) : [], arm: g[4] }; }; PRUEBAS_C.forEach((q, i) => abre(q.id, P[i])); if (X && typeof X === "object") for (const k of suyasL(X)) abre(k, X[k]); return { r: limpiaC({ nombre, est: Array.isArray(E) ? Object.fromEntries(Object.keys(limpiaE()).map((k, i) => [k, E[i]])) : {}, p }) };
  } catch (e) { /* se prueba la otra forma */ }
  return { error: "El código está incompleto o tiene letras cambiadas. Empieza con TC1: pide que te lo pasen otra vez." };
}
