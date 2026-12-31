/* La florícola: sus números, sus máquinas y sus reglas. Todo lo de esta fábrica que no es dibujo está aquí.
   Una rosa viaja sola por la cinta. Doce rosas hacen un ramo, y cada una va en un lugar: a un radio del centro y con un giro de la bandeja */
export const ROSAS = {
  /* los tallos llegan siempre en este orden, en centímetros */
  largo: [60, 50, 80, 40, 70, 60, 50, 70, 40, 80, 60, 70, 50], paso: 10, ramo: 12, radio: 12, junto: 2.6,
  t: { cortar: 0.3, avanzar: 0.2, etiqueta: 0.1, compost: 0.2, poner: 0.15, girar: 0.05, atar: 0.5, armar: 1 }, mezcla: [1, 1, 1.2, 1.3, 1.4],
};
export const FLORES = { 1: { nombre: "roja", c: "#D42B3F" }, 2: { nombre: "blanca", c: "#FFF4E6" }, 3: { nombre: "amarilla", c: "#F9C22E" }, 4: { nombre: "rosada", c: "#F2789F" } };
export const vale = (cm) => 0.6 + (cm - 40) / 40; // cuánto vale un tallo según su largo
/* Figuras que el cliente paga mejor. dif y como se muestran en la ficha del ramo */
export const RAMOS = {
  libre: { nombre: "ramo libre", v: 1, dif: "–", como: "12 rosas donde quieras, sin que se aplasten." },
  corona: { nombre: "corona", v: 1.2, dif: "Fácil", como: "Un círculo: 12 rosas, siempre al mismo radio." },
  doble: { nombre: "doble círculo", v: 1.5, dif: "Media", como: "4 rosas adentro y 8 afuera." },
  estrella: { nombre: "estrella", v: 1.8, dif: "Media", como: "Una lejos y una cerca, 6 veces." },
  espiral: { nombre: "espiral dorada", v: 2.4, dif: "Difícil", como: "Cada rosa 1 cm más lejos, siempre con el mismo giro." },
};
export const ETAPAS = { grano: { nombre: "rosa sin medir", valor: 16 }, tostado: { nombre: "rosa medida", valor: 24 }, quemado: { nombre: "rosa dañada", valor: 0 }, barra: { nombre: "ramo de 12 rosas", valor: 620 }, caja: { nombre: "tabaco de 6 ramos", valor: 4900 }, tarima: { nombre: "tarima de rosas", valor: 26000 } };
const COLOR = Object.entries(FLORES).map(([k, q]) => [+k, q.nombre]);
export const MOD = {
  carril: {
    nombre: "Cable vía", precio: 40, zona: 0, fuente: true, que: "Un cable trae las rosas colgadas desde el invernadero, como en las florícolas de Cayambe. Tú escoges el color. Cada rosa cuesta {costo}.",
    acciones: [["mandar", "mandar una rosa", "Descuelga una rosa de ese color y la pone en la cinta. Si está ocupada, se cae.", [["k", "", 1, COLOR]]]], sensores: { cinta: ["cinta ocupada", "", "1 = hay una rosa, 0 = libre"] },
  },
  medidora: {
    nombre: "Medidora de tallos", precio: 360, zona: 29, que: "El tallo pasa frente a una luz de 10 en 10 centímetros. Si cuentas los pasos sabes cuánto mide, y una rosa bien medida se vende al precio de su largo.",
    acciones: [["recibir", "recibir rosa", "Espera una rosa y la acuesta con la flor hacia la luz."], ["avanzar", "avanzar 10 cm", "El rodillo empuja el tallo 10 centímetros."], ["etiquetar", "poner etiqueta de", "Escribe cuántos centímetros mide.", [["n", "", 60]]], ["compost", "mandar al compost", "La rosa que no sirve se vuelve abono. No se paga."], ["entregar", "entregar", "Pone la rosa en la cinta. Sin etiqueta vale poco; con una equivocada, el cliente paga menos de la mitad."]],
    sensores: { tallo: ["ve el tallo", "", "1 = el tallo tapa la luz, 0 = ya pasó todo"] },
  },
  ramera: { nombre: "Boncheadora automática", precio: 2100, zona: 0, que: "Junta 12 rosas en forma de corona. Es un solo bloque, pero es más lenta y pierde 10 % de calidad.", acciones: [["armar", "armar un ramo", "Recibe 12 rosas, hace una corona y la entrega."]] },
  boncheadora: {
    nombre: "Mesa de ramos", precio: 820, zona: 30, que: "Una bandeja que gira. Tú dices a cuántos centímetros del centro va cada rosa y cuántos grados gira la bandeja. Con 12 rosas se ata el ramo, y las figuras valen más.",
    acciones: [["recibir", "recibir rosa", "Espera una rosa y la toma con la pinza."], ["poner", "poner la rosa a", "La pone a esos centímetros del centro, de 0 a 12. Dos rosas a menos de 2,6 cm se aplastan.", [["n", "", 10]]], ["girar", "girar la bandeja", "Los grados que digas. Una vuelta completa son 360.", [["n", "", 30]]], ["atar", "atar el ramo", "Lo envuelve y lo entrega. Lleva 12 rosas."]],
    sensores: { rosas: ["rosas puestas", "", "De 0 a 12"] },
  },
};
export const PARES = [{ que: "Armar ramos", a: "ramera", b: "boncheadora", va: "Cara y fácil: un solo bloque hace siempre una corona. Es más lenta y pierde 10 % de calidad.", vb: "Cuesta menos de la mitad y hace la figura que tú inventes. La espiral dorada vale el doble que una corona." }];
export const NIVEL = { carril: [300, 700], medidora: [500, 1200], ramera: [2200, 4600], boncheadora: [1000, 2200] };
const mete = ["empujador de entrada", (m) => m.act === "recibir"], saca = ["empujador de salida", (m) => m.act === "entregar"];
export const SAL = {
  carril: [["motor del cable", (m) => m.act === "mandar"]], medidora: [mete, ["motor del rodillo", (m) => m.act === "avanzar"], ["impresora de etiquetas", (m) => m.act === "etiquetar"], ["pistón de compost", (m) => m.act === "compost"], saca],
  ramera: [["armar", (m) => m.act === "armar"], saca], boncheadora: [["pinza", (m) => !!m.dentro], ["motor del brazo", (m) => m.act === "poner"], ["motor de la bandeja", (m) => m.act === "girar"], ["atadora", (m) => m.act === "atar"], saca],
};
export const LLEGA = { ramera: "tostado", boncheadora: "tostado" };
export const inicio = () => ({ paso: 0, etq: 0, mesa: [], gir: 0, gir0: 0, rad: 0 });
const cerca = (a, b, d) => Math.abs(a - b) <= d, vuelta = (g) => ((g % 360) + 360) % 360, pasos = (l) => l.map((g, i) => vuelta(l[(i + 1) % l.length] - g)), parejo = (l) => pasos(l.map(([, g]) => vuelta(g)).sort((a, b) => a - b)).every((g) => cerca(g, 360 / l.length, 4));
/* Qué figura hacen las 12 rosas. pts = [radio, ángulo, color] en el orden en que se pusieron */
export function figuraDe(pts) {
  if (pts.length !== ROSAS.ramo) return "libre"; const r = pts.map((p) => p[0]), a = Math.min(...r), b = Math.max(...r);
  const g0 = vuelta(pts[1][1] - pts[0][1]); if (r.every((q, i) => !i || q > r[i - 1]) && pts.every(([, g], i) => !i || cerca(vuelta(g - pts[i - 1][1]), g0, 0.01))) return "espiral";
  if (b - a < 0.5) return parejo(pts) ? "corona" : "libre";
  const M = (a + b) / 2, den = pts.filter((p) => p[0] < M), fue = pts.filter((p) => p[0] >= M), iguales = (l) => Math.max(...l.map((p) => p[0])) - Math.min(...l.map((p) => p[0])) < 0.5; if (b - a < 2 || !iguales(den) || !iguales(fue) || !parejo(den) || !parejo(fue)) return "libre";
  if (den.length === 4) return "doble"; if (den.length === 6 && parejo(pts)) return "estrella"; return "libre";
}
const xy = ([r, g]) => [r * Math.cos((g * Math.PI) / 180), r * Math.sin((g * Math.PI) / 180)], cuantos = (l) => new Set(l).size;
export const retrato = (pts) => pts.map(([r, g, k]) => `${k},${Math.round(r * 2) / 2},${Math.round(vuelta(g))}`).join(";");
export function ramoDe(pts, q, prom) { const fr = figuraDe(pts), ks = cuantos(pts.map((p) => p[2])); return { e: "barra", q, fr, ks, v: Math.round(prom * RAMOS[fr].v * ROSAS.mezcla[ks] * 100) / 100, pinta: retrato(pts) }; }
export function producto(s, m, b) {
  const i = s.nl++, e = m.da || "grano", k = b.k; if (e === "barra" || e === "caja") { const p = Array.from({ length: 12 }, (_, j) => [10, j * 30, ((i + j) % 4) + 1]); const o = ramoDe(p, 1, 1); return e === "barra" ? o : { ...o, e, n: 6, pinta: undefined }; }
  const cm = ROSAS.largo[i % ROSAS.largo.length]; return { e, q: 1, k, cm, v: e === "grano" ? 0.6 : vale(cm), pinta: k + "," + cm };
}
export function fisica() {}
export const sensor = (m, s) => (s === "tallo" ? (m.dentro && m.paso < m.dentro.cm ? 1 : 0) : s === "rosas" ? m.mesa.length : undefined);
export const acciones = (falla, { suelta, dice }) => {
  const color = (n) => { if (!FLORES[n]) falla(`El color ${dice(n)} no existe: 1 es roja, 2 blanca, 3 amarilla y 4 rosada.`); return n; }, hay = (m) => m.dentro || falla("No hay ninguna rosa. Falta recibir.");
  return {
    carril: { *mandar(s, m, b) { yield* suelta(s, m, producto(s, m, { k: color(s.valor(m, b.k)) }), "mandar", ROSAS.t.cortar, "una rosa"); } },
    medidora: {
      *recibir(s, m) { if (m.dentro) falla("La medidora ya tiene una rosa. Primero hay que entregarla."); m.dentro = yield* s.soloAcepta(m, "grano", "Esa rosa ya está medida."); m.paso = 0; m.etq = 0; },
      *avanzar(s, m) { hay(m); yield* s.hacer(m, ROSAS.t.avanzar, "avanzar"); m.paso += ROSAS.paso; if (m.paso > m.dentro.cm + 60) falla("El tallo ya pasó completo y se cayó. Hay que dejar de avanzar cuando la luz ya no lo ve."); },
      *etiquetar(s, m, b) { hay(m); m.etq = s.valor(m, b.n); yield* s.hacer(m, ROSAS.t.etiqueta, "etiquetar"); },
      *compost(s, m) { hay(m); yield* s.hacer(m, ROSAS.t.compost, "compost"); m.dentro = null; m.botadas = (m.botadas || 0) + 1; },
      *entregar(s, m) {
        const o = hay(m); m.dentro = null; const bien = m.etq === o.cm; o.e = "tostado"; o.v = m.etq ? vale(o.cm) : 0.4; if (!m.etq) s.avisar(m, "Salió una rosa sin etiqueta."); else if (!bien) { o.q *= 0.4; s.avisar(m, `La etiqueta dice ${dice(m.etq)} centímetros y la rosa mide ${o.cm}.`); } yield* s.sacar(m, o);
      },
    },
    ramera: { *armar(s, m) { const l = []; m.mesa = []; while (l.length < ROSAS.ramo) { const o = yield* s.soloAcepta(m, ["grano", "tostado"], "Aquí solo sirven rosas."); l.push(o); m.mesa.push([10, l.length * 30, o.k]); } yield* s.hacer(m, ROSAS.t.armar, "armar"); const o = ramoDe(m.mesa, (0.9 * l.reduce((a, p) => a + p.q, 0)) / 12, l.reduce((a, p) => a + p.v, 0) / 12); m.mesa = []; yield* s.sacar(m, o); } },
    boncheadora: {
      *recibir(s, m) { if (m.dentro) falla("La pinza ya tiene una rosa. Falta ponerla en la bandeja."); if (m.mesa.length >= ROSAS.ramo) falla("El ramo ya tiene 12 rosas. Falta atarlo."); m.dentro = yield* s.soloAcepta(m, ["grano", "tostado"], "A la mesa solo le sirven rosas."); },
      *poner(s, m, b) {
        const o = hay(m), r = s.valor(m, b.n); if (!(r >= 0 && r <= ROSAS.radio)) falla(`A ${dice(r)} centímetros la rosa cae fuera de la bandeja: el radio va de 0 a 12.`); m.rad = r; yield* s.hacer(m, ROSAS.t.poner, "poner"); const p = [r, m.gir, o.k, o.q, o.v], [x, y] = xy(p); m.dentro = null;
        if (m.mesa.some((q) => { const [a, c] = xy(q); return Math.hypot(a - x, c - y) < ROSAS.junto; })) { p[3] *= 0.3; m.aplasta = (m.aplasta || 0) + 1; s.avisar(m, "Una rosa quedó encima de otra y se aplastó. Gira la bandeja o cambia el radio."); } m.mesa.push(p);
      },
      *girar(s, m, b) { const g = s.valor(m, b.n); m.gir0 = m.gir; m.gir1 = m.gir + g; yield* s.hacer(m, ROSAS.t.girar * Math.max(1, Math.abs(g) / 60), "girar"); m.gir = m.gir1; },
      *atar(s, m) {
        if (m.dentro) falla("La pinza todavía tiene una rosa. Falta ponerla."); const l = m.mesa, n = l.length; if (!n) falla("La bandeja está vacía. No hay ramo que atar."); yield* s.hacer(m, ROSAS.t.atar, "atar"); const med = (i) => l.reduce((a, p) => a + p[i], 0) / n, peor = Math.min(...l.map((p) => p[3]));
        const o = ramoDe(l, Math.min(med(3), peor < 0.31 ? 0.6 : 1) * (n < 12 ? (n / 12) * 0.7 : 1), med(4)); if (n < 12) s.avisar(m, `El ramo salió con ${n} rosas: lleva 12.`); m.mesa = []; m.gir = 0; yield* s.sacar(m, o);
      },
    },
  };
};
