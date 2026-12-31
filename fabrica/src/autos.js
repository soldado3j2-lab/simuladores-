/* La planta de carros eléctricos: sus números, sus máquinas y sus reglas. Todo lo de esta fábrica que no es dibujo está aquí.
   Chasis → soldar la carrocería → pintar y secar (las máquinas de los juguetes) → ensamblar → probar en la pista */
export const AUTOS = {
  filas: 2, partes: ["", "batería", "motor", "asientos", "ruedas"], carrusel: [3, 1, 0, 4, 2],
  /* pista: centímetros hasta el muro. frena = cuánto baja la velocidad cada segundo; cambia de un carro a otro */
  pista: { largo: 400, meta: 60, bien: [20, 60], frena: [66, 54, 74, 60, 50], sube: 70, tope: 100, ritmo: 1.7 },
  t: { mandar: 0.5, mover: 0.05, soldar: 0.15, girar: 0.12, instalar: 0.25, saldar: 3.2, montar: 3 },
};
export const MODELOS = { 1: { id: "ciudad", nombre: "carro de ciudad", corto: "ciudad", v: 1, col: 3 }, 2: { id: "camioneta", nombre: "camioneta", corto: "camioneta", v: 1.35, col: 4 }, 3: { id: "bus", nombre: "bus", corto: "bus", v: 1.7, col: 5 } };
const deId = (fr) => Object.values(MODELOS).find((q) => q.id === fr) || MODELOS[1];
export const ETAPAS = {
  grano: { nombre: "chasis", valor: 90 }, tostado: { nombre: "chasis", valor: 90 }, quemado: { nombre: "chasis dañado", valor: 0 }, pieza: { nombre: "carrocería", valor: 230 }, mojada: { nombre: "carrocería con pintura fresca", valor: 250 }, barra: { nombre: "carrocería pintada", valor: 420 }, auto: { nombre: "carro terminado", valor: 1050 }, caja: { nombre: "niñera", valor: 0 },
};
export const MOD = {
  chasis: { nombre: "Prensa de chasis", precio: 40, zona: 0, fuente: true, que: "Dobla una plancha de acero y saca el piso del carro con su batería vacía. Tú escoges el modelo. Cada chasis cuesta {costo}.", acciones: [["mandar", "mandar un chasis de", "Prensa un chasis de ese modelo y lo pone en la cinta. Si está ocupada, se cae.", [["k", "", 1, Object.entries(MODELOS).map(([k, q]) => [+k, q.corto])]]]], sensores: { cinta: ["cinta ocupada", "", "1 = hay un chasis, 0 = libre"] } },
  celda: { nombre: "Celda de soldar automática", precio: 2600, zona: 0, que: "Suelda todos los puntos sola. Es un solo bloque, pero es más lenta y pierde 10 % de calidad.", acciones: [["soldartodo", "soldar una carrocería", "Recibe un chasis, le suelda la carrocería y la entrega."]] },
  soldador: {
    nombre: "Robot soldador", precio: 1200, zona: 35, que: "Un robot une la carrocería con puntos de soldadura. Hay 2 filas; las columnas dependen del modelo: 3, 4 o 5. Si falta un punto, la puerta queda floja.",
    acciones: [["recibir", "recibir chasis", "Espera un chasis y lo sujeta con las prensas."], ["mover", "ir al punto", "Lleva la punta a esa columna x y esa fila y.", [["x", "x", 1], ["y", "y", 1]]], ["soldar", "soldar", "Una chispa y el punto queda unido. Dos veces en el mismo lugar lo perfora."], ["entregar", "entregar", "Suelta las prensas y pone la carrocería en la cinta."]],
    sensores: { columnas: ["columnas", "", "Cuántas columnas de puntos tiene este modelo: 3, 4 o 5"] },
  },
  montadora: { nombre: "Línea de montaje automática", precio: 3400, zona: 0, que: "Instala las cuatro partes sola. Es un solo bloque, pero es más lenta y pierde 10 % de calidad.", acciones: [["montar", "montar un carro", "Recibe una carrocería pintada, le pone sus partes y la entrega."]] },
  ensamble: {
    nombre: "Estación de ensamble", precio: 1500, zona: 36, que: "Un carrusel trae las partes, pero nunca se sabe cuál está al frente. Van en orden: 1 batería, 2 motor, 3 asientos y 4 ruedas.",
    acciones: [["recibir", "recibir carrocería", "Espera una carrocería pintada."], ["girar", "girar el carrusel", "Pasa a la siguiente parte."], ["instalar", "instalar la parte", "El brazo pone la que está al frente. Si no es su turno, no entra."], ["entregar", "entregar", "Baja el carro a la cinta. Debe tener sus cuatro partes."]],
    sensores: { parte: ["parte al frente", "", "1 batería, 2 motor, 3 asientos, 4 ruedas, 0 vacío"], puestas: ["partes puestas", "", "De 0 a 4"], modelo: ["modelo", "", "1 de ciudad, 2 camioneta, 3 bus"] },
  },
  pista: {
    nombre: "Pista de pruebas", precio: 900, zona: 37, que: "Cada carro sale a correr antes de venderse. Debe llegar a 60 km/h o más y detenerse a entre 20 y 60 centímetros del muro. Un carro probado vale 40 % más.",
    acciones: [["recibir", "recibir un carro", "Espera un carro terminado y lo pone en la salida."], ["acelerar", "acelerar", "El motor empuja hasta que frenes. No pasa de 100 km/h."], ["frenar", "frenar", "Baja la velocidad. Cada carro frena distinto."], ["soltar", "soltar los pedales", "Sigue con la velocidad que lleva, y la pierde poco a poco."], ["entregar", "entregar", "Anota la prueba y pone el carro en la cinta. Debe estar detenido."]],
    sensores: { velocidad: ["velocidad", " km/h", "En la prueba debe pasar de 60"], distancia: ["distancia al muro", " cm", "La mide un sensor ultrasónico. Bien detenido: de 20 a 60"], detenido: ["detenido", "", "1 = el carro está quieto"] },
  },
};
export const PARES = [
  { que: "Soldar", a: "celda", b: "soldador", va: "Cara y fácil: suelda sola cualquier modelo. Es más lenta y pierde 10 % de calidad.", vb: "Cuesta menos de la mitad y es más rápido, pero tú programas cada punto." },
  { que: "Ensamblar", a: "montadora", b: "ensamble", va: "Cara y fácil: un solo bloque. Es más lenta y pierde 10 % de calidad.", vb: "Cuesta menos de la mitad, pero tú buscas cada parte en el carrusel." },
];
export const NIVEL = { chasis: [800, 1800], celda: [2800, 5800], soldador: [1600, 3400], montadora: [3600, 7200], ensamble: [2000, 4200], pista: [1400, 3000] };
const mete = ["prensas que sujetan", (m) => !!m.dentro], saca = ["empujador de salida", (m) => m.act === "entregar"];
export const SAL = {
  chasis: [["prensa", (m) => m.act === "mandar"]], celda: [["robots", (m) => m.act === "soldartodo"], saca], soldador: [mete, ["motores de los ejes", (m) => m.act === "mover"], ["corriente de soldar", (m) => m.act === "soldar"], saca], montadora: [["brazos", (m) => m.act === "montar"], saca],
  ensamble: [mete, ["motor del carrusel", (m) => m.act === "girar"], ["brazo que instala", (m) => m.act === "instalar"], saca], pista: [["acelerador", (m) => m.pedal > 0], ["freno", (m) => m.pedal < 0], saca],
};
export const LLEGA = { montadora: "barra", ensamble: "barra", pista: "auto" };
export const inicio = () => ({ punto: null, hechos: [], plato: 0, puestas: 0, pedal: 0, vel0: 0, dist: 400, maxv: 0 });
export function producto(s, m, b) { const i = s.nl++, e = m.da || "grano", q = MODELOS[m.fr || b.k]; return { e, q: 1, fr: q.id, v: q.v, i, pinta: q.id, ...(["mojada", "barra", "auto"].includes(e) ? { col: (i % 3) + 1 } : {}) }; }
export function fisica(s, m, DT, falla) {
  if (m.t !== "pista" || !m.dentro) return; const P = AUTOS.pista, v = DT * s.vel(m) * P.ritmo, fr = P.frena[m.dentro.i % P.frena.length];
  m.vel0 = Math.max(0, Math.min(P.tope, m.vel0 + v * (m.pedal > 0 ? P.sube : m.pedal < 0 ? -fr : -1))); m.maxv = Math.max(m.maxv, m.vel0); m.dist -= m.vel0 * 2.78 * v; // 1 km/h de maqueta = 2,78 cm/s
  if (m.dist <= 0) { m.dist = 0; m.vel0 = 0; falla("El carro chocó contra el muro. Hay que frenar antes: mientras más rápido va, más distancia necesita."); }
}
export const sensor = (m, s) => (s === "columnas" ? (m.dentro ? deId(m.dentro.fr).col : 0) : s === "parte" ? AUTOS.carrusel[m.plato % 5] : s === "puestas" ? m.puestas : s === "modelo" ? (m.dentro ? +Object.keys(MODELOS).find((k) => MODELOS[k].id === m.dentro.fr) : 0) : s === "velocidad" ? Math.round(m.vel0) : s === "distancia" ? Math.round(m.dist) : s === "detenido" ? (m.vel0 < 0.5 ? 1 : 0) : undefined);
export const acciones = (falla, { suelta, dice }) => {
  const modelo = (n) => { if (!MODELOS[n]) falla(`El modelo ${dice(n)} no existe: 1 es de ciudad, 2 es camioneta y 3 es bus.`); return n; }, hay = (m, t) => m.dentro || falla(t);
  const suelda = (o, n) => { o.e = "pieza"; return n; }, pide = "Falta recibir un chasis.";
  return {
    chasis: { *mandar(s, m, b) { yield* suelta(s, m, producto(s, m, { k: modelo(s.valor(m, b.k)) }), "mandar", AUTOS.t.mandar, "un chasis"); } },
    celda: { *soldartodo(s, m) { const o = (m.dentro = yield* s.soloAcepta(m, "grano", "Aquí solo se sueldan chasis.")); yield* s.hacer(m, AUTOS.t.saldar, "soldartodo"); m.dentro = null; o.q *= 0.9; suelda(o); yield* s.sacar(m, o); } },
    soldador: {
      *recibir(s, m) { if (m.dentro) falla("El robot ya tiene un chasis. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, "grano", "El robot soldador solo trabaja chasis."); m.hechos = []; m.punto = null; },
      *mover(s, m, b) { const o = hay(m, pide), x = s.valor(m, b.x), y = s.valor(m, b.y), c = deId(o.fr).col; if (!(Number.isInteger(x) && x >= 1 && x <= c && Number.isInteger(y) && y >= 1 && y <= AUTOS.filas)) falla(`El punto x ${dice(x)}, y ${dice(y)} no existe en este modelo: x va de 1 a ${c} y y va de 1 a 2.`); const p = m.punto || [1, 1]; m.de0 = p; m.a0 = [x, y]; yield* s.hacer(m, AUTOS.t.mover * Math.max(1, Math.hypot(x - p[0], y - p[1])), "mover"); m.punto = [x, y]; },
      *soldar(s, m) { const o = hay(m, pide); if (!m.punto) falla("La punta todavía no está en ningún punto. Falta moverla."); yield* s.hacer(m, AUTOS.t.soldar, "soldar"); const k = m.punto.join(); if (m.hechos.includes(k)) { o.q *= 0.7; s.avisar(m, `El punto x ${m.punto[0]}, y ${m.punto[1]} se soldó dos veces y se perforó.`); } else m.hechos.push(k); },
      *entregar(s, m) { const o = hay(m, "El robot no tiene nada que entregar. " + pide), t = deId(o.fr).col * AUTOS.filas, n = m.hechos.length; m.dentro = null; m.punto = null; if (n < t) { o.q *= (n / t) * 0.7; s.avisar(m, `La carrocería salió floja: tiene ${n} de sus ${t} puntos de soldadura.`); } suelda(o); yield* s.sacar(m, o); },
    },
    montadora: { *montar(s, m) { const o = (m.dentro = yield* s.soloAcepta(m, "barra", "Aquí solo sirven carrocerías pintadas y secas.")); yield* s.hacer(m, AUTOS.t.montar, "montar"); m.dentro = null; o.q *= 0.9; o.e = "auto"; yield* s.sacar(m, o); } },
    ensamble: {
      *recibir(s, m) { if (m.dentro) falla("La estación ya tiene un carro. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, "barra", "Aquí solo sirven carrocerías pintadas y secas."); m.puestas = 0; },
      *girar(s, m) { yield* s.hacer(m, AUTOS.t.girar, "girar"); m.plato = (m.plato + 1) % 5; },
      *instalar(s, m) { hay(m, "No hay carro donde instalar. Falta recibir una carrocería."); const p = AUTOS.carrusel[m.plato], n = AUTOS.partes; if (!p) falla("Ese lugar del carrusel está vacío. Hay que girarlo hasta la parte que toca."); const toca = (m.o.orden?.[m.dentro.fr] || [1, 2, 3, 4])[m.puestas]; if (p !== toca) falla(m.puestas > 3 ? "El carro ya tiene sus cuatro partes. Falta entregarlo." : `Al frente está la parte ${p}, ${n[p]}, y en este modelo toca la ${toca}, ${n[toca]}.`); yield* s.hacer(m, AUTOS.t.instalar, "instalar"); m.puestas++; },
      *entregar(s, m) { const o = hay(m, "La estación está vacía. Falta recibir una carrocería."); if (m.puestas < 4) falla(`Al carro le falta: ${AUTOS.partes.slice(m.puestas + 1).join(", ")}.`); m.dentro = null; m.puestas = 0; o.e = "auto"; yield* s.sacar(m, o); },
    },
    pista: {
      *recibir(s, m) { if (m.dentro) falla("Ya hay un carro en la pista. Primero hay que entregarlo."); m.dentro = yield* s.soloAcepta(m, "auto", "A la pista solo entran carros terminados."); Object.assign(m, { pedal: 0, vel0: 0, dist: AUTOS.pista.largo, maxv: 0 }); },
      *acelerar(s, m) { hay(m, "No hay carro en la pista. Falta recibir."); m.pedal = 1; m.est = "trabaja"; }, *frenar(s, m) { hay(m, "No hay carro en la pista. Falta recibir."); m.pedal = -1; m.est = "trabaja"; }, *soltar(s, m) { m.pedal = 0; m.est = "trabaja"; },
      *entregar(s, m) {
        const o = hay(m, "No hay carro en la pista. Falta recibir."), P = AUTOS.pista, [a, b] = P.bien; if (m.vel0 >= 0.5) falla(`El carro todavía va a ${Math.round(m.vel0)} km/h. Hay que esperar a que se detenga.`); const d = Math.round(m.dist), bien = m.maxv >= P.meta && d >= a && d <= b;
        if (bien && !o.pr) { o.pr = 1; o.ex = (o.ex || 1) * 1.4; } else if (!bien) s.avisar(m, m.maxv < P.meta ? `La prueba no sirve: el carro solo llegó a ${Math.round(m.maxv)} km/h.` : `La prueba no sirve: se detuvo a ${d} centímetros del muro. Lo justo es de ${a} a ${b}.`); m.dentro = null; m.dist = P.largo; m.pedal = 0; yield* s.sacar(m, o);
      },
    },
  };
};
