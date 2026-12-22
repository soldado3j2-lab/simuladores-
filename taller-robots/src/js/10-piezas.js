"use strict";
/* Piezas del robot. Medidas en metros y kilos; las de la pantalla, en centímetros.
   Cada pieza tiene ventajas y desventajas: no debe haber una que sea la mejor en todo (lo revisa tests/probar_taller.js). */
const PRESUPUESTO = 85;
const PIEZAS = {
  chasis: {
    compacto: { nombre: "Compacto", que: "Liviano y gira rápido; batería pequeña y poco agarre", cuesta: 15, masa: 0.34, largo: 0.12, ancho: 0.10, via: 0.13, agarre: -0.06, bateria: 0.88 },
    largo: { nombre: "Largo", que: "Batería mediana; le cuesta girar", cuesta: 15, masa: 0.42, largo: 0.18, ancho: 0.11, via: 0.14, agarre: 0.05, bateria: 1 },
    ancho: { nombre: "Ancho", que: "Batería grande y firme en las curvas; pesado", cuesta: 20, masa: 0.52, largo: 0.14, ancho: 0.14, via: 0.17, agarre: 0.16, bateria: 1.14 },
  },
  ruedas: {
    chicas: { nombre: "Chicas", que: "Arrancan y frenan con fuerza; menos velocidad", cuesta: 5, radio: 0.026, agarre: 0.72, masa: 0.02 },
    medianas: { nombre: "Medianas", que: "Equilibradas", cuesta: 15, radio: 0.033, agarre: 0.58, masa: 0.035 },
    grandes: { nombre: "Grandes", que: "Más velocidad; tardan en arrancar", cuesta: 20, radio: 0.045, agarre: 0.52, masa: 0.06 },
  },
  motores: {
    fuertes: { nombre: "Fuertes", que: "Reductora 1:120: lentos, con mucha fuerza", cuesta: 20, giro: 13, par: 0.062 },
    rapidos: { nombre: "Rápidos", que: "Reductora 1:48: veloces, con poca fuerza", cuesta: 25, giro: 21, par: 0.030 },
  },
};
const CUESTA_SENSOR = 10;
const RANGOS = { sensores: [1, 3], separacion: [2, 7], avance: [5, 15], recta: [60, 255], curva: [60, 255] };
const COLORES = ["#D7262B", "#2E6FCE", "#23A455", "#E08A00", "#7A3FC2", "#0E8C9B"];
const G = 9.8;

/* Deja un robot válido, venga de donde venga (memoria del navegador o, más adelante, un archivo de otro grupo). */
function limpiarRobot(r) {
  r = r && typeof r === "object" ? r : {};
  const de = (tabla, v, x) => (Object.prototype.hasOwnProperty.call(tabla, v) ? v : x);
  const num = (k, x) => { const n = Math.round(Number(r[k])); return Number.isFinite(n) ? Math.max(RANGOS[k][0], Math.min(RANGOS[k][1], n)) : x; };
  const q = {
    nombre: String(r.nombre ?? "Mi robot").replace(/[<>&"'`]/g, "").trim().slice(0, 16) || "Mi robot",
    color: COLORES.includes(r.color) ? r.color : COLORES[0],
    chasis: de(PIEZAS.chasis, r.chasis, "largo"), ruedas: de(PIEZAS.ruedas, r.ruedas, "medianas"), motores: de(PIEZAS.motores, r.motores, "rapidos"),
    sensores: num("sensores", 2), separacion: num("separacion", 4), avance: num("avance", 10),
    programa: de(PROGRAMAS, r.programa, "basico"), giro: de(GIROS, r.giro, "cerrado"), recta: num("recta", 160), curva: num("curva", 130),
  };
  return q;
}
const costo = (r) => PIEZAS.chasis[r.chasis].cuesta + PIEZAS.ruedas[r.ruedas].cuesta + PIEZAS.motores[r.motores].cuesta + r.sensores * CUESTA_SENSOR;

/* Lo que la física necesita, calculado una vez a partir de las piezas */
function fichaDe(r) {
  const c = PIEZAS.chasis[r.chasis], w = PIEZAS.ruedas[r.ruedas], m = PIEZAS.motores[r.motores];
  const masa = c.masa + 2 * w.masa + r.sensores * 0.012, brazo = r.avance / 100;
  return {
    masa, via: c.via, radio: w.radio, giro: m.giro * c.bateria, par: m.par * c.bateria, agarre: w.agarre + c.agarre,
    /* inercia: el cuerpo más los sensores al final del brazo */
    inercia: (masa * (c.largo * c.largo + c.ancho * c.ancho)) / 7 + r.sensores * 0.012 * brazo * brazo,
    vmax: m.giro * c.bateria * w.radio, empuje: (2 * m.par * c.bateria) / w.radio / masa,
  };
}
/* Dónde está cada sensor respecto al eje de las ruedas (x adelante, y a la izquierda, en metros), con su pin */
function sensoresDe(r) {
  const x = r.avance / 100, s = r.separacion / 100;
  if (r.sensores === 1) return [{ pin: 2, x, y: 0 }];
  const L = [{ pin: 2, x, y: s / 2 }, { pin: 3, x, y: -s / 2 }];
  if (r.sensores === 3) L.push({ pin: 4, x, y: 0 });
  return L;
}
