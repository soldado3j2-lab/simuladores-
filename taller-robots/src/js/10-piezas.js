"use strict";
/* Piezas del robot. Medidas en metros y kilos; las de la pantalla, en centímetros.
   Cada pieza que cuesta puntos tiene ventajas y desventajas: no debe haber una que sea la mejor en todo (lo revisa tests/probar_taller.js).
   Las de estilo cuestan 0 puntos (menos las de adelante, que sirven en el sumo), pero pesan. Para agregar una pieza: una entrada aquí y su dibujo en 50-robot3d.js. */
const PRESUPUESTO = 100;
const PIEZAS = {
  chasis: {
    compacto: { nombre: "Compacto", que: "Liviano y gira rápido; se agarra menos en las curvas", cuesta: 10, masa: 0.25, largo: 0.13, ancho: 0.10, via: 0.13, agarre: -0.03 },
    largo: { nombre: "Largo", que: "Estable y con espacio para todo; le cuesta girar", cuesta: 5, masa: 0.31, largo: 0.20, ancho: 0.11, via: 0.14, agarre: 0.07 },
    ancho: { nombre: "Ancho", que: "Muy firme en las curvas; pesado", cuesta: 15, masa: 0.38, largo: 0.16, ancho: 0.15, via: 0.17, agarre: 0.17 },
    redondo: { nombre: "Redondo", que: "Gira parejo, sin esquinas que se enganchen; peso medio", cuesta: 5, masa: 0.30, largo: 0.15, ancho: 0.14, via: 0.15, agarre: 0.09 },
    flecha: { nombre: "Flecha", que: "Punta liviana: cambia de dirección rápido; poco agarre atrás", cuesta: 10, masa: 0.27, largo: 0.15, ancho: 0.10, via: 0.14, agarre: 0.03 },
    cuatro: { nombre: "4 × 4", que: "Cuatro motores: el doble de fuerza y pasa mejor la tierra; pesa más y le cuesta girar", cuesta: 25, masa: 0.45, largo: 0.19, ancho: 0.14, via: 0.16, agarre: 0.08, motores: 4 },
  },
  ruedas: {
    chicas: { nombre: "Chicas", que: "52 mm. Arrancan y frenan con fuerza; menos velocidad y sufren en la tierra", cuesta: 5, radio: 0.026, agarre: 0.70, masa: 0.022 },
    finas: { nombre: "Finas", que: "65 mm de MDF con liga. Muy livianas y baratas; resbalan", cuesta: 5, radio: 0.0325, agarre: 0.47, masa: 0.014 },
    medianas: { nombre: "Medianas", que: "65 mm, las del kit de carrito. Equilibradas", cuesta: 10, radio: 0.0325, agarre: 0.58, masa: 0.035 },
    anchas: { nombre: "Anchas", que: "65 mm con tacos. Las que más se agarran; pesadas", cuesta: 15, radio: 0.0325, agarre: 0.74, masa: 0.058 },
    grandes: { nombre: "Grandes", que: "90 mm. Más velocidad y pasan bien la tierra; tardan en arrancar", cuesta: 25, radio: 0.045, agarre: 0.54, masa: 0.055 },
  },
  motores: {
    fuertes: { nombre: "Fuertes", que: "Reductora 1:120: lentos, con mucha fuerza", cuesta: 15, giro: 14.5, par: 0.062 },
    medios: { nombre: "Medios", que: "Reductora 1:90: un punto intermedio", cuesta: 20, giro: 17, par: 0.044 },
    rapidos: { nombre: "Rápidos", que: "Reductora 1:48: veloces, con poca fuerza", cuesta: 25, giro: 21, par: 0.030 },
  },
  bateria: {
    nueve: { nombre: "9 V", que: "Muy liviana y barata, pero entrega poca corriente: los motores pierden fuerza", cuesta: 5, masa: 0.05, volt: 1, fuerza: 0.78 },
    pilas: { nombre: "4 pilas AA", que: "6 voltios. Buena fuerza; es la más pesada", cuesta: 10, masa: 0.115, volt: 1, fuerza: 1 },
    litio: { nombre: "2 de litio", que: "7,4 voltios: más velocidad y más fuerza; cara", cuesta: 25, masa: 0.1, volt: 1.14, fuerza: 1.14 },
  },
  /* Controlador de motores. volt y fuerza: cuánto llega al motor; fuerza4: lo mismo con los cuatro motores del 4 × 4, que piden el doble.
     et: cómo se llama cada pin en esa placa. extra: pines X1, X2… que también van a 5V: [nombre, a quién enciende (ab = todo, a = OUT1 y OUT2, b = OUT3 y OUT4), para qué] */
  controlador: {
    l298: { nombre: "L298N", que: "Aguanta mucha corriente, ideal para cuatro motores. Pesado, porque lleva un disipador. El más fácil de conectar", cuesta: 5, masa: 0.028, volt: 1, fuerza: 1, fuerza4: 1, et: {}, extra: [] },
    l293: { nombre: "L293D", que: "Gratis y liviano. Da poca corriente: los motores empujan menos, sobre todo si son cuatro", cuesta: 0, masa: 0.008, volt: 1, fuerza: 0.82, fuerza4: 0.42, et: { "+12V": "VS", OUT1: "1Y", OUT2: "2Y", OUT3: "3Y", OUT4: "4Y", IN1: "1A", IN2: "2A", IN3: "3A", IN4: "4A" }, extra: [["VSS", "ab", "enciende el chip"], ["EN1", "a", "activa las salidas 1Y y 2Y"], ["EN2", "b", "activa las salidas 3Y y 4Y"]] },
    drv: { nombre: "DRV8833", que: "Muy liviano y desperdicia poca energía: algo más de velocidad. No da abasto con cuatro motores", cuesta: 10, masa: 0.003, volt: 1.06, fuerza: 0.95, fuerza4: 0.5, et: { "+12V": "VM" }, extra: [["EEP", "ab", "despierta la placa"]] },
    tb: { nombre: "TB6612", que: "El más eficiente: más velocidad y más fuerza. Es caro, lleva más cables y pierde fuerza con cuatro motores", cuesta: 15, masa: 0.004, volt: 1.09, fuerza: 1.05, fuerza4: 0.66, et: { "+12V": "VM", IN1: "AIN1", IN2: "AIN2", IN3: "BIN1", IN4: "BIN2", OUT1: "AO1", OUT2: "AO2", OUT3: "BO1", OUT4: "BO2" }, extra: [["VCC", "ab", "enciende el chip"], ["STBY", "ab", "saca la placa del modo dormido"], ["PWMA", "a", "activa las salidas AO1 y AO2"], ["PWMB", "b", "activa las salidas BO1 y BO2"]] },
  },
  apoyo: {
    patin: { nombre: "Patín", que: "Un pedazo de MDF pulido. Gratis, pero roza y frena", cuesta: 0, masa: 0.003, roce: 0.5, freno: 2.5 },
    bola: { nombre: "Bola", que: "Rueda en cualquier dirección", cuesta: 5, masa: 0.009, roce: 0.12, freno: 2.5 },
    giratoria: { nombre: "Giratoria", que: "La que menos roza en las rectas; en las curvas tarda en acomodarse", cuesta: 5, masa: 0.016, roce: 0.03, freno: 5 },
  },
};
/* Estilo: no cuesta puntos, pero cada gramo cuenta. «x» es dónde queda el peso respecto al eje (metros) */
const ESTILO = {
  cara: {
    feliz: { nombre: "Feliz", masa: 0.012 }, antenas: { nombre: "Antenas", masa: 0.014 }, cuernos: { nombre: "Cuernos", masa: 0.014 }, gato: { nombre: "Gato", masa: 0.013 },
    sapo: { nombre: "Sapo", masa: 0.014 }, visor: { nombre: "Visor", masa: 0.012 }, monstruo: { nombre: "Monstruo", masa: 0.014 },
  },
  arriba: {
    nada: { nombre: "Nada", masa: 0 }, cabina: { nombre: "Cabina", masa: 0.04 }, jaula: { nombre: "Jaula", masa: 0.045 }, aleron: { nombre: "Alerón", masa: 0.018 },
    cupula: { nombre: "Tapa clara", masa: 0.03 }, bandera: { nombre: "Bandera", masa: 0.006 },
  },
  herramienta: {
    nada: { nombre: "Nada", cuesta: 0, masa: 0, que: "Liviano y sin gastar puntos" },
    pala: { nombre: "Pala", cuesta: 10, masa: 0.03, que: "Se mete debajo del rival y le quita agarre" },
    parachoques: { nombre: "Parachoques", cuesta: 5, masa: 0.016, que: "De frente, la pala y el montacargas del rival no te levantan" },
    montacargas: { nombre: "Montacargas", cuesta: 15, masa: 0.065, que: "Si empujas centrado, levanta al rival: pierde mucho agarre. Es lo más pesado" },
    pinza: { nombre: "Pinza", cuesta: 10, masa: 0.045, que: "Agarra al rival un momento: no se puede zafar ni girar" },
  },
  material: { mdf: { nombre: "MDF", masa: 0 }, pintado: { nombre: "MDF pintado", masa: 0.005 }, acrilico: { nombre: "Acrílico", masa: 0.035 } },
};
const CUESTA_SENSOR = 10, CUESTA_OJO = 2, MASA_DIST = 0.012, MASA_OJO = 0.005; /* el sensor de distancia cuesta lo mismo que uno de línea; los de arriba son baratos para que alcance a poner los ocho */
/* Sensores IR de arriba: hasta ocho, cada 45 grados. «ojos» es un número de 8 bits: el bit k dice si hay uno en la posición k (0 = adelante y sigue hacia la izquierda) */
const OJOS_R = ["adelante", "adelante izquierda", "izquierda", "atrás izquierda", "atrás", "atrás derecha", "derecha", "adelante derecha"];
const RANGOS = { sensores: [0, 3], ojos: [0, 255], alcance: [5, 25], dist: [0, 1], separacion: [2, 7], avance: [5, 15], recta: [60, 255], curva: [60, 255] };
const COLORES = ["#D7262B", "#2E6FCE", "#23A455", "#E08A00", "#7A3FC2", "#0E8C9B", "#E2559A", "#F5C518", "#2B2F3A", "#F2F2EE"];
const G = 9.8, EJE4 = 0.056; /* EJE4: del centro del 4 × 4 a cada par de ruedas */

/* Deja un robot válido, venga de donde venga (memoria del navegador o, más adelante, un archivo de otro grupo). */
function limpiarRobot(r) {
  r = r && typeof r === "object" ? r : {};
  const de = (tabla, v, x) => (typeof v === "string" && Object.prototype.hasOwnProperty.call(tabla, v) ? v : x);
  const num = (k, x) => { const n = Math.round(Number(r[k])); return Number.isFinite(n) ? Math.max(RANGOS[k][0], Math.min(RANGOS[k][1], n)) : x; };
  const q = {
    nombre: String(r.nombre ?? "Mi robot").replace(/[<>&"'`]/g, "").trim().slice(0, 16) || "Mi robot",
    color: COLORES.includes(r.color) ? r.color : COLORES[0], color2: COLORES.includes(r.color2) ? r.color2 : COLORES[7],
    chasis: de(PIEZAS.chasis, r.chasis, "largo"), ruedas: de(PIEZAS.ruedas, r.ruedas, "medianas"), motores: de(PIEZAS.motores, r.motores, "rapidos"),
    bateria: de(PIEZAS.bateria, r.bateria, "pilas"), controlador: de(PIEZAS.controlador, r.controlador, "l298"), apoyo: de(PIEZAS.apoyo, r.apoyo, "bola"),
    cara: de(ESTILO.cara, r.cara, "feliz"), arriba: de(ESTILO.arriba, r.arriba, "nada"), herramienta: de(ESTILO.herramienta, r.herramienta, "nada"), material: de(ESTILO.material, r.material, "mdf"),
    sensores: num("sensores", 2), ojos: num("ojos", 0), alcance: num("alcance", 15), dist: num("dist", 0), separacion: num("separacion", 4), avance: num("avance", 10),
    programa: de(PROGRAMAS, r.programa, "basico"), giro: de(GIROS, r.giro, "cerrado"), recta: num("recta", 160), curva: num("curva", 130),
  };
  q.sumo = r.sumo && typeof r.sumo === "object" ? limpiarProg(r.sumo) : null; q.lab = r.lab && typeof r.lab === "object" ? limpiarProg(r.lab) : null; /* programas aparte para el sumo y para el laberinto */
  /* Programa y cables propios; sin ellos (null) es un robot de ejemplo: usa «programa» y la conexión base */
  q.prog = r.prog && typeof r.prog === "object" ? limpiarProg(r.prog) : null; q.cables = Array.isArray(r.cables) ? limpiarCables(r.cables, q.sensores, q.controlador, q.dist) : null;
  /* ench: en qué pin está enchufado cada sensor. Con esto el robot ya trae puestos la batería y los motores, y manda sobre «cables» */
  q.ench = r.ench && typeof r.ench === "object" && !Array.isArray(r.ench) ? limpiarEnch(r.ench, q) : null;
  if (q.ench) { q.cables = null; for (const p of [q.prog, q.sumo, q.lab]) if (p) { p.pm = [...PM]; p.us = usDeEnch(q.ench); } }
  return q;
}
const es4 = (r) => PIEZAS.chasis[r.chasis].motores === 4;
/* El 4 × 4 se apoya en sus cuatro ruedas: no paga ni usa rueda de apoyo */
const costo = (r) => ["chasis", "ruedas", "motores", "bateria", "controlador"].reduce((s, k) => s + PIEZAS[k][r[k]].cuesta, 0) + (es4(r) ? 0 : PIEZAS.apoyo[r.apoyo].cuesta) + (r.sensores + r.dist) * CUESTA_SENSOR + ojosDe(r).length * CUESTA_OJO + ESTILO.herramienta[r.herramienta].cuesta;

/* La masa del L298N ya está contada dentro de la del chasis: los demás controladores descuentan la diferencia */
/* Lo que la física necesita, calculado una vez a partir de las piezas */
function fichaDe(r) {
  const c = PIEZAS.chasis[r.chasis], w = PIEZAS.ruedas[r.ruedas], m = PIEZAS.motores[r.motores], b = PIEZAS.bateria[r.bateria], a = PIEZAS.apoyo[r.apoyo], d = PIEZAS.controlador[r.controlador], c4 = es4(r), nr = c4 ? 4 : 2;
  const adelante = ESTILO.cara[r.cara].masa + ESTILO.herramienta[r.herramienta].masa + r.dist * MASA_DIST, estilo = adelante + ESTILO.arriba[r.arriba].masa + ESTILO.material[r.material].masa;
  const masa = c.masa + nr * w.masa + b.masa + (d.masa - PIEZAS.controlador.l298.masa) + (c4 ? 0 : a.masa) + r.sensores * 0.012 + ojosDe(r).length * MASA_OJO + estilo, brazo = r.avance / 100, par = m.par * b.fuerza * (c4 ? 2 * d.fuerza4 : d.fuerza), volt = b.volt * d.volt;
  return {
    masa, via: c.via, radio: w.radio, giro: m.giro * volt, par, agarre: w.agarre + c.agarre, traccion: c4 ? 1 : 0.85,
    /* inercia: el cuerpo, más lo que va lejos del eje (sensores en su brazo, cara y herramienta adelante) */
    inercia: (masa * (c.largo * c.largo + c.ancho * c.ancho)) / 8 + r.sensores * 0.012 * brazo * brazo + adelante * (c.largo * 0.6) ** 2,
    roce: c4 ? 0.06 : a.roce, freno: c4 ? 6 : a.freno, /* freno: cuánto se opone a girar (en el 4 × 4 las ruedas se arrastran de lado) */
    tierra: (1.5 * 0.0325) / w.radio * (c4 ? 0.55 : 1), /* cuánto lo frena la tierra (m/s²) */
    vmax: m.giro * volt * w.radio, empuje: (2 * par) / w.radio / masa, estilo,
  };
}
/* Dónde está cada sensor respecto al eje de las ruedas (x adelante, y a la izquierda, en metros), con su pin */
function sensoresDe(r) {
  const x = r.avance / 100, s = r.separacion / 100; if (!r.sensores) return [];
  if (r.sensores === 1) return [{ pin: 2, x, y: 0 }];
  const L = [{ pin: 2, x, y: s / 2 }, { pin: 3, x, y: -s / 2 }];
  if (r.sensores === 3) L.push({ pin: 4, x, y: 0 });
  return L;
}
/* Los de arriba: hacia dónde mira cada uno (radianes, 0 = adelante) */
const ojosDe = (r) => OJOS_R.map((n, k) => ({ id: "a" + k, k, n, a: (k * Math.PI) / 4 })).filter((o) => (r.ojos >> o.k) & 1);
/* De qué borde del cuerpo sale su rayo, en centímetros desde el eje de las ruedas */
function ojosEn(r) { const m = medidas(r), cx = (m.xf + m.xr) / 2, ex = (m.xf - m.xr) / 2, ey = m.via / 2 + m.aw / 2; return ojosDe(r).map((o) => ({ ...o, x: cx + Math.cos(o.a) * ex, y: Math.sin(o.a) * ey })); }
