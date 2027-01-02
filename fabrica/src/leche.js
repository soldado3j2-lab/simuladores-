/* La pasteurizadora de leche: sus números, sus máquinas y sus reglas. Todo lo de esta fábrica que no es dibujo está aquí.
   Un «lote» es lo que entra de una vez a cada equipo; de cada lote salen 4 fundas de un litro. */
export const LECHE = {
  /* acidez en grados Dornic: fresca, de 14 a 17. Menos = le echaron agua; más = ya se está dañando. Los lotes llegan siempre en este orden */
  acidez: [15, 16, 20, 14, 15, 12, 16, 17, 15, 22, 14, 16, 11, 15], buena: [14, 17], grasa: [4.2, 3.9, 4.4, 3.8, 4.1],
  /* pasteurización rápida: 72 °C durante todo el tubo de retención; con más de 80 sabe a cocida */
  temp: [72, 80], fundas: 4, ml: [950, 1080], caudal: [1500, 1300, 1700, 1400, 1600], gota: 30, devuelta: 60, tope: 12,
  t: { muestra: 0.25, bombear: 0.4, devolver: 0.3, tina: 4.4, placas: 1.1, sella: 0.16, baja: 0.14, envasar: 1.8 },
};
/* Según la grasa que le queda. v = cuántas veces vale lo que vale la leche sin estandarizar */
export const TIPOS = { entera: { nombre: "entera", g: [3, 3.4], v: 1.2, c: "#D8463B" }, semi: { nombre: "semidescremada", g: [1.4, 1.8], v: 1.4, c: "#2F7FD0" }, descremada: { nombre: "descremada", g: [0, 0.5], v: 1.6, c: "#3E9A5B" } };
export const ETAPAS_LECHE = {
  grano: { nombre: "leche cruda", valor: 13 }, tostado: { nombre: "leche cruda", valor: 13 }, quemado: { nombre: "leche cortada", valor: 0 },
  pasta: { nombre: "leche pasteurizada", valor: 64 }, barra: { nombre: "funda de leche", valor: 58 }, caja: { nombre: "gaveta de leche", valor: 450 }, tarima: { nombre: "tarima de leche", valor: 2400 },
};
const HAY_FIN = ["leche al final del tubo", "", "1 = la leche ya recorrió el tubo y está frente a la válvula"];
export const MOD_LECHE = {
  cisterna: {
    fab: 7, nombre: "Recepción", precio: 40, zona: 0, fuente: true, que: "El tanquero trae la leche de las haciendas. Primero se toma una muestra y se mide su acidez; después se bombea o se devuelve. Cada lote cuesta {costo}.",
    acciones: [["muestra", "tomar una muestra", "Saca un poco de leche del tanquero para medirla. Sin muestra, el sensor marca 0."], ["bombear", "bombear a la planta", "La bomba manda el lote por la tubería."], ["devolver", "devolver el lote", "La leche mala no entra: el tanquero se la lleva y no se paga."]],
    sensores: { acidez: ["acidez", " °D", "Fresca: de 14 a 17. Con menos tiene agua; con más está ácida."], cinta: ["tubería ocupada", "", "1 = todavía hay leche, 0 = libre"] },
  },
  tina: { fab: 7, nombre: "Tina de pasteurizar", precio: 260, zona: 0, que: "La manera antigua: calienta la leche a 63 °C, la mantiene 30 minutos y la enfría. Es un solo bloque, pero es lenta y pierde 10 % de calidad.", acciones: [["pasteurizar", "pasteurizar un lote", "Recibe un lote, lo calienta, espera, lo enfría y lo entrega."]] },
  descremadora: {
    fab: 7, nombre: "Centrífuga descremadora", precio: 620, zona: 27, que: "Gira tan rápido que la crema, que es más liviana, se separa. Según la grasa que quede, la leche es entera, semidescremada o descremada.",
    acciones: [["recibir", "recibir leche", "Espera un lote de leche cruda y lo mete."], ["prender", "prender la centrífuga", "Toma velocidad y la grasa empieza a bajar."], ["apagar", "apagar la centrífuga", "Sigue girando un poco: la grasa todavía baja cerca de 0,4."], ["entregar", "entregar", "Espera a que se detenga y manda la leche por la tubería."]],
    sensores: { grasa: ["grasa", " %", "Entera: de 3 a 3,4 · semi: de 1,4 a 1,8 · descremada: hasta 0,5"] },
  },
  pasteurizador: {
    fab: 7, nombre: "Pasteurizador de placas", precio: 980, zona: 26, que: "Calienta la leche entre placas. En el tubo debe ir de 72 a 80 °C; al final, la válvula la deja seguir o la regresa. El vapor cambia solo: hay que corregir.",
    acciones: [["prender", "prender la bomba", "La leche avanza por las placas y el tubo."], ["apagar", "apagar la bomba", "La leche se detiene donde está."], ["vapor", "vapor en", "De 0 a 100. Se queda así hasta que lo cambies.", [["n", "", 60]]], ["adelante", "válvula adelante", "La leche que llegue al final sigue a la siguiente máquina."], ["retorno", "válvula de retorno", "La leche que llegue al final regresa y vuelve a calentarse. Así empieza siempre, por seguridad."]],
    sensores: { temperatura: ["temperatura", " °C", "En el tubo, de 72 a 80"], fin: HAY_FIN },
  },
  envasadora: { fab: 7, nombre: "Envasadora automática", precio: 1900, zona: 0, que: "De cada lote llena 4 fundas sola. Es un solo bloque, pero es lenta y pierde 10 % de calidad.", acciones: [["envasar", "envasar un lote", "Recibe un lote de leche pasteurizada y saca 4 fundas de un litro."]] },
  enfundadora: {
    fab: 7, nombre: "Enfundadora", precio: 760, zona: 27, que: "Baja una lámina de plástico en forma de tubo, la llena por arriba y la sella. Cada sello cierra una funda y es el fondo de la siguiente. Lo justo es de 950 a 1080 mililitros.",
    acciones: [["recibir", "recibir leche", "Espera un lote pasteurizado. Alcanza para 4 fundas."], ["sellar", "sellar y cortar", "Las mordazas calientes cierran el plástico. Si ya tiene leche, corta la funda y la entrega."], ["bajar", "bajar la lámina", "Baja el plástico para la siguiente funda."], ["abrir", "abrir la válvula", "Cae leche hasta que la cierres. Sin sello abajo, se riega."], ["cerrar", "cerrar la válvula", "Deja de caer. Todavía gotean unos 30 mililitros."]],
    sensores: { ml: ["llenado", " ml", "Lo justo es de 950 a 1080"], quedan: ["quedan", "", "Cuántos litros quedan"], pide: ["funda pedida", " ml", "De cuánto debe ser la siguiente"] },
  },
};
export const inicioLeche = () => ({ mues: false, lote: null, vap: 0, valv: 0, pos: 0, tmin: 999, tmax: 0, vueltasP: 0, rev: 0, sello: false, lam: false, ml: 0, litros: 0, liq: null });
const entre = (n, [a, b]) => n >= a && n <= b, uno = (n) => Math.round(n * 10) / 10, dice = (n) => String(uno(n)).replace(".", ",");
export const tipoDe = (g) => Object.keys(TIPOS).find((k) => entre(uno(g), TIPOS[k].g));

/* Un lote nuevo. En los primeros ejercicios («sanas») toda la leche llega buena. Con «da» sale ya procesada, para practicar lo que sigue */
export function nuevoLote(s, m) {
  const i = s.nl++, e = m.da || "grano", L = LECHE; if (e !== "grano") { const k = m.fr || "entera"; return { e, q: 1, fr: e === "caja" ? undefined : k, v: TIPOS[k].v, ml: 1000, i, ...(e === "caja" ? { n: 6 } : {}) }; }
  const ac = s.sanas ? 14 + (i % 4) : L.acidez[i % L.acidez.length]; return { e, q: 1, ac, gr: L.grasa[i % L.grasa.length], i, ...(entre(ac, L.buena) ? {} : { mal: 1, q: 0.3 }) };
}
/* Lo que pasa solo, en cada paso: el calor, la centrífuga y la leche que cae */
export function fisicaLeche(s, m, DT, falla) {
  const L = LECHE, v = DT * s.vel(m);
  if (m.t === "descremadora") { m.rev += ((m.motor ? 1 : 0) - m.rev) * Math.min(1, v / 0.35); if (m.dentro) m.dentro.gr = Math.max(0.1, m.dentro.gr - 2.4 * m.rev * m.rev * v); }
  if (m.t === "pasteurizador") {
    const fria = m.dentro && m.motor && m.pos < 0.4 ? 5 : 0; m.vap += ((m.pot - m.vap) * v) / 0.3; m.temp += ((22 + m.vap * 0.72 + 5 * Math.sin((s.t * 2 * Math.PI) / 15) - fria - m.temp) * v) / 1.3;
    if (m.motor && !m.dentro && m.ent.length) { const o = m.ent.shift(); if (o.e !== "grano") { s.avisar(m, "Al pasteurizador solo le sirve la leche cruda: lo demás se perdió."); return; } m.dentro = o; m.pos = 0; m.tmin = 999; m.tmax = 0; }
    if (!m.dentro) return; const a = m.pos; if (m.motor) m.pos = Math.min(1, m.pos + v / L.t.placas);
    if (m.pos > 0.78 && m.pos <= 0.87) { m.tmin = Math.min(m.tmin, m.temp); m.tmax = Math.max(m.tmax, m.temp); if (m.dentro.mal && m.temp > 45) falla("La leche ácida se cortó con el calor y tapó las placas. La recepción debe devolverla."); }
    if (a < 0.85 && m.pos >= 0.85 && !m.valv) { m.pos = 0; m.tmin = 999; m.tmax = 0; m.vueltasP++; return; }
    if (m.pos === 1) { const o = m.dentro, cruda = Math.round(m.tmin) < L.temp[0], cocida = Math.round(m.tmax) > L.temp[1], sale = { ...o, e: "pasta", ...(cruda ? { mal: 1 } : {}), q: cruda ? 0.2 : cocida ? o.q * 0.6 : o.q }; if (s.meter(s.frente(m), sale, m.d)) { m.dentro = null; if (cruda) s.avisar(m, `Pasó leche sin pasteurizar: en el tubo bajó a ${Math.round(m.tmin)} °C.`); else if (cocida) s.avisar(m, `La leche sabe a cocida: llegó a ${Math.round(m.tmax)} °C.`); } }
  }
  if (m.t === "enfundadora") {
    const cae = m.abierta ? L.caudal[m.np % L.caudal.length] * DT : Math.min(m.resto, 600 * DT); if (!m.abierta) m.resto -= cae; if (!cae || m.litros <= 0) return;
    if (m.sello && m.lam) { m.ml += cae; if (m.ml > 1400) falla("La funda se reventó: la válvula estuvo abierta mucho tiempo."); } else { m.regado += cae; if (m.regado >= 500) { m.regado -= 500; s.derrames++; m.litros = Math.max(0, m.litros - 0.5); s.avisar(m, m.lam ? "Se riega la leche: la funda no está sellada por abajo." : "Se riega la leche: no hay funda debajo de la válvula. Falta bajar la lámina."); } }
  }
}
/* De cuánto debe ser la funda que sigue: siempre un litro, o según la lista del ejercicio (o.pide) */
const pedida = (m) => (m.o?.pide ? m.o.pide[m.np % m.o.pide.length] : 1000);
export const sensorLeche = (m, s) => (s === "acidez" ? (m.mues && m.lote ? m.lote.ac : 0) : s === "grasa" ? (m.dentro ? uno(m.dentro.gr) : 0) : s === "fin" ? (m.dentro && m.pos >= 0.7 ? 1 : 0) : s === "ml" ? Math.round(m.ml) : s === "pide" ? pedida(m) : s === "quedan" && m.t === "enfundadora" ? Math.floor(m.litros) : undefined);
export const accionesLeche = (falla) => ({
  cisterna: {
    *muestra(s, m) { m.lote ||= nuevoLote(s, m); yield* s.hacer(m, LECHE.t.muestra, "muestra"); m.mues = true; },
    *bombear(s, m) { const o = m.lote || nuevoLote(s, m); m.lote = o; m.saca = o.mal ? "grano_mal" : o.e; yield* s.hacer(m, LECHE.t.bombear, "bombear"); m.lote = null; m.mues = false; s.gastos += 8; if (!s.meter(s.frente(m), o, m.d)) { s.derrames++; s.avisar(m, s.frente(m) ? "Se derramó un lote: la tubería todavía estaba ocupada." : "Se derramó un lote: la salida no apunta a una tubería."); } },
    *devolver(s, m) { const o = m.lote || nuevoLote(s, m); yield* s.hacer(m, LECHE.t.devolver, "devolver"); m.lote = null; m.mues = false; m.botadas = (m.botadas || 0) + (o.mal ? 1 : 0); if (!o.mal) s.avisar(m, "Se devolvió un lote de leche buena."); },
  },
  tina: { *pasteurizar(s, m) { const o = (m.dentro = yield* s.soloAcepta(m, "grano", "A la tina solo le sirve la leche cruda.")); yield* s.hacer(m, LECHE.t.tina, "tina"); m.dentro = null; if (o.mal) { o.e = "quemado"; s.avisar(m, "La leche ácida se cortó con el calor. La recepción debe devolverla."); } else { o.e = "pasta"; o.q *= 0.9; } yield* s.sacar(m, o); } },
  descremadora: {
    *recibir(s, m) { if (m.dentro) falla("La centrífuga ya tiene leche. Primero hay que entregarla."); m.dentro = yield* s.soloAcepta(m, "grano", "A la centrífuga solo le sirve la leche cruda."); },
    *prender(s, m) { m.motor = true; m.est = "trabaja"; }, *apagar(s, m) { m.motor = false; m.est = "trabaja"; },
    *entregar(s, m) { if (!m.dentro) falla("La centrífuga está vacía. Falta recibir leche."); if (m.motor) falla("La centrífuga sigue prendida. Falta apagarla antes de entregar."); while (m.rev > 0.12) { m.est = "trabaja"; yield; } const o = m.dentro, k = tipoDe(o.gr); m.dentro = null; if (k) Object.assign(o, { fr: k, v: TIPOS[k].v }); else s.avisar(m, `Quedó con ${dice(o.gr)} % de grasa: no es entera, ni semi, ni descremada.`); yield* s.sacar(m, o); },
  },
  pasteurizador: {
    *prender(s, m) { m.motor = true; m.est = "trabaja"; }, *apagar(s, m) { m.motor = false; m.est = "trabaja"; }, *adelante(s, m) { m.valv = 1; m.est = "trabaja"; }, *retorno(s, m) { m.valv = 0; m.est = "trabaja"; },
    *vapor(s, m, b) { m.pot = Math.max(0, Math.min(100, s.valor(m, b.n))); m.est = "trabaja"; },
  },
  envasadora: { *envasar(s, m) { const o = (m.dentro = yield* s.soloAcepta(m, "pasta", "A la envasadora solo le sirve la leche pasteurizada.")); for (let i = 0; i < LECHE.fundas; i++) { yield* s.hacer(m, LECHE.t.envasar, "envasar"); if (i === LECHE.fundas - 1) m.dentro = null; yield* s.sacar(m, { ...o, e: "barra", ml: 1000, q: o.q * 0.9 }); } } },
  enfundadora: {
    *recibir(s, m) { const o = yield* s.soloAcepta(m, "pasta", "A la enfundadora solo le sirve la leche pasteurizada."); if (m.litros >= 1 && m.liq && m.liq.fr !== o.fr) { s.avisar(m, "Se mezclaron dos tipos de leche en el tanque."); o.fr = undefined; o.v = 1; } if (m.litros >= 1 && m.liq && m.liq.mal) o.mal = 1; m.liq = o; m.litros += LECHE.fundas; if (m.litros > LECHE.tope) { m.litros = LECHE.tope; s.derrames++; s.avisar(m, "El tanque de la enfundadora se derramó: ya estaba lleno."); } },
    *bajar(s, m) { yield* s.hacer(m, LECHE.t.baja, "bajar"); if (m.lam) s.avisar(m, "La lámina ya estaba abajo: se desperdició plástico."); m.lam = true; },
    *abrir(s, m) { m.abierta = true; m.est = "trabaja"; if (m.litros < 1) s.avisar(m, "La válvula se abrió, pero no hay leche. Falta recibir."); }, *cerrar(s, m) { if (m.abierta) m.resto = LECHE.gota; m.abierta = false; m.est = "trabaja"; },
    *sellar(s, m) {
      if (m.abierta) falla("Las mordazas cerraron con la válvula abierta y la leche saltó. Falta cerrarla antes."); yield* s.hacer(m, LECHE.t.sella, "sellar"); const ml = m.ml, llena = m.lam && m.sello && ml > 0; m.sello = true; m.lam = false; m.ml = 0; m.resto = 0; if (!llena) return;
      const pd = pedida(m) / 1000, [a, b] = LECHE.ml.map((k) => k * pd); m.np++; m.litros = Math.max(0, m.litros - pd); const o = { ...m.liq, e: "barra", ml }; if (ml < a) o.q *= Math.max(0.1, ml / a) * 0.8; else if (ml > b) o.q *= 0.8; if (ml < a || ml > b) s.avisar(m, `Salió una funda con ${Math.round(ml)} mililitros: ${ml < a ? "le falta" : "le sobra"}.`); yield* s.sacar(m, o);
    },
  },
});
