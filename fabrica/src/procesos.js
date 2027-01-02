/* Los pasos que hace una fábrica de verdad y que no son obligatorios: cada uno sube lo que vale el producto (o.ex) y ese valor viaja
   con él hasta el camión. Números, máquinas y reglas; los dibujos están en modelosProcesos.js y los ejercicios en leccionesProcesos.js */
export const PROCESO = {
  descascaradora: { x: 1.2, casc: 75, sopla: 25, t: { romper: 0.4, soplar: 0.2 } },
  templadora: { x: 1.25, ini: 45, v: 14, baja: [25, 28], sale: [30, 33] },
  enfriadora: { x: 1.2, ini: 200, v: 95, hasta: 40 },
  lavadora: { x: 1.2, sucio: [60, 90, 40, 100, 70], v: 90, de_mas: 0.35 },
  banadora: { x: 1.3, v: [6, 9, 4.5, 7.5, 11], mm: [2, 3], cae: 5, gotea: 0.4, t: { eje: 0.15 } },
  lijadora: { x: 1.25, asp: [60, 90, 45, 75], v: 1.3, suave: 60, fina: 30, de_mas: 0.3 },
  autoclave: { x: 1.3, caben: 4, calor: 48, frio: 75, mata: 116, hincha: 128, ester: 130, abre: 80 },
};
const solo = (f) => [1, 2, 3, 4, 5, 6, 7].filter((n) => n !== f), P = PROCESO;
const REC = (que, txt) => ["recibir", "recibir " + que, txt], SACA = (txt) => ["entregar", "entregar", txt];
export const MOD_PROCESOS = {
  descascaradora: { fab: 1, no: solo(1), nombre: "Descascarilladora", precio: 260, zona: 1, que: "Va después del tostador. Rompe los granos y un chorro de aire se lleva la cáscara. Todo lo que hagas con ese cacao vale 20 % más.",
    acciones: [REC("cacao", "Espera cacao tostado y lo mete."), ["romper", "romper los granos", "Los rodillos parten el grano y sueltan la cáscara."], ["soplar", "soplar la cáscara", "El aire se lleva 25 % de la cáscara. Si ya no hay, se lleva el cacao."], SACA("Pone el cacao limpio en la cinta.")] },
  templadora: { fab: 1, no: solo(1), nombre: "Templadora", precio: 480, zona: 2, que: "Va después del molino. Enfría la pasta a 27 °C y la vuelve a calentar a 31 °C: así el chocolate queda brillante y cruje. Vale 25 % más.",
    acciones: [REC("pasta", "Espera una pasta. Llega a 45 °C."), ["enfriar", "prender el frío", "Baja 14 °C cada segundo."], ["calentar", "prender el calor", "Sube 14 °C cada segundo."], ["apagar", "apagar", "La pasta se queda a esa temperatura."], SACA("Debe salir entre 30 y 33 °C, después de haber bajado a 27.")], sensores: { temperatura: ["temperatura", " °C", "Primero baja a 27, después sube a 31"] } },
  enfriadora: { fab: 2, no: solo(2), nombre: "Plato enfriador", precio: 340, zona: 5, que: "Va después del tostador. Unas aspas mueven el café sobre un plato con agujeros y el aire lo enfría. Si baja de 40 °C guarda su aroma y vale 20 % más.",
    acciones: [REC("café", "Espera café tostado. Llega a 200 °C."), ["prender", "prender el aire", "La temperatura baja rápido."], ["apagar", "apagar el aire", "El café casi no se enfría."], SACA("Pone el café en la cinta.")], sensores: { temperatura: ["temperatura", " °C", "Con 40 o menos guarda su aroma"] } },
  lavadora: { fab: 3, no: solo(3), nombre: "Lavadora de rodillos", precio: 320, zona: 6, que: "Va después de recibir la fruta. Los cepillos y el agua la dejan limpia. Unos mangos llegan más sucios que otros. Limpio, su jugo vale 20 % más.",
    acciones: [REC("fruta", "Espera un mango y lo pone sobre los rodillos."), ["prender", "prender los cepillos", "Lo sucio empieza a bajar."], ["apagar", "apagar los cepillos", "Si siguen girando con la fruta limpia, la golpean."], SACA("Pone el mango en la cinta. Los cepillos deben estar apagados.")], sensores: { sucio: ["sucio", " %", "Con 0 está limpio"] } },
  banadora: { fab: 4, no: solo(4), nombre: "Bañadora de choco·late", precio: 620, zona: 12, que: "Mete la paleta en choco·late caliente. Con una capa de 2 a 3 milímetros, y ya sin gotear, vale 30 % más. Unas veces el choco·late está más espeso que otras.",
    acciones: [REC("paleta", "Espera una paleta y la agarra del palito."), ["bajar", "bajar al choco·late", "La capa empieza a crecer."], ["subir", "subir", "La capa deja de crecer y empieza a gotear."], SACA("Pone la paleta en la cinta. Gotea durante 0,4 segundos después de subir.")], sensores: { grosor: ["capa", " mm", "Lo mejor: de 2 a 3"], gotea: ["gotea", "", "1 = todavía cae choco·late"] } },
  lijadora: { fab: 5, no: solo(5), nombre: "Lijadora", precio: 430, zona: 16, que: "Va antes de pintar. Deja la madera lisa: la pintura queda mejor y la figura vale 25 % más. Con mucha fuerza es rápida, pero si la madera ya está casi lisa, la raya.",
    acciones: [REC("figura", "Espera una figura sin pintar."), ["lijar", "lijar con fuerza", "De 0 a 100. Sigue lijando así hasta que la cambies. Con 0 se levanta.", [["n", "", 60]]], SACA("Pone la figura en la cinta. La lija debe estar en 0.")], sensores: { aspereza: ["aspereza", " %", "Con 0 está lisa. Con menos de 30, usa fuerza de 60 o menos"] } },
  autoclave: { fab: 6, no: solo(6), nombre: "Autoclave", precio: 1500, zona: 23, que: "Va después de tapar. Una olla de presión gigante: con vapor a más de 116 °C mata los microbios adentro de la lata. Caben 4. Así el atún dura años y vale 30 % más.",
    acciones: [["recibir", "meter una lata", "Espera una lata tapada y la pone en la canasta. Caben 4."], ["vapor", "abrir el vapor", "La temperatura sube rápido."], ["cortar", "cortar el vapor", "La temperatura casi no baja."], ["agua", "enfriar con agua", "Corta el vapor y baja la temperatura."], ["entregar", "abrir y sacar todas", "Saca las latas una por una. Con 80 °C o más todavía hay presión: no se abre."]],
    sensores: { temperatura: ["temperatura", " °C", "Desde 116 esteriliza. Con más de 128 las latas se hinchan"], ester: ["esterilizado", " %", "Con 100 está listo"] } },
};
export const ES_PROCESO = (t) => Object.hasOwn(PROCESO, t);
export const NIVEL_PROCESOS = { descascaradora: [280, 650], templadora: [500, 1200], enfriadora: [360, 850], lavadora: [340, 800], banadora: [650, 1500], lijadora: [450, 1100], autoclave: [1600, 3600] };
/* En el taller: qué motores mueve cada una y qué le llega */
const es = (...l) => (m) => l.includes(m.act), mete = ["empujador de entrada", es("recibir")], saca = ["empujador de salida", es("entregar")];
export const SAL_PROCESOS = {
  descascaradora: [mete, ["motor de los rodillos", es("romper")], ["soplador", es("soplar")], saca], templadora: [mete, ["agua fría", (m) => m.pot < 0], ["agua caliente", (m) => m.pot > 0], saca],
  enfriadora: [mete, ["ventilador y aspas", (m) => m.motor], saca], lavadora: [mete, ["cepillos y agua", (m) => m.motor], saca], banadora: [mete, ["pistón que baja", (m) => m.abajo || m.act === "bajar"], saca],
  lijadora: [mete, saca, ["fuerza de la lija", (m) => m.pot, " %"]], autoclave: [mete, ["válvula de vapor", (m) => m.pot > 0], ["válvula de agua", (m) => m.pot < 0], saca],
};
export const LLEGA_PROCESOS = { descascaradora: "tostado", templadora: "pasta", enfriadora: "tostado", banadora: "barra", lijadora: "pieza", autoclave: "barra" };

export const inicioProceso = () => ({ canasta: [], minima: 99, capa: 0, gotea: 0, demas: 0, ester: 0, avisado: false, np: 0 });
/* Pasar dos veces por la misma máquina no paga dos veces */
const mejora = (o, t) => { if ((o.ya || "").includes(t)) return; o.ex = (o.ex || 1) * P[t].x; o.ya = (o.ya || "") + t; }, r1 = (n) => Math.round(n * 10) / 10, dice = (n) => String(r1(n)).replace(".", ",");
/* Lo que pasa solo, en cada paso */
export function fisicaProceso(s, m, DT) {
  const v = DT * s.vel(m), o = m.dentro, Q = P[m.t];
  if (m.t === "templadora" && o) { m.temp = Math.max(5, Math.min(60, m.temp + m.pot * Q.v * v)); m.minima = Math.min(m.minima, m.temp); }
  if (m.t === "enfriadora" && o) m.temp = Math.max(25, m.temp - (m.motor ? Q.v : 6) * v);
  if (m.t === "lavadora" && o && m.motor) { if (o.sucio > 0) o.sucio = Math.max(0, o.sucio - Q.v * v); else if ((m.demas += v) > Q.de_mas && !m.avisado) { m.avisado = true; o.q *= 0.8; s.avisar(m, "Los cepillos siguieron girando con la fruta limpia y la golpearon."); } }
  if (m.t === "banadora" && o) { if (m.abajo) { m.capa += Q.v[m.np % Q.v.length] * v; if (m.capa > Q.cae && !m.avisado) { m.avisado = true; o.q *= 0.4; s.avisar(m, "Se quedó demasiado en el choco·late caliente y la paleta se derritió."); } } else m.gotea = Math.max(0, m.gotea - v); }
  if (m.t === "lijadora" && o && m.pot > 0) {
    const a = o.asp; if (a > 0) { o.asp = Math.max(0, a - m.pot * Q.v * v); if (m.pot > Q.suave && a < Q.fina && !m.avisado) { m.avisado = true; o.q *= 0.8; s.avisar(m, `La lija rayó la madera: con menos de ${Q.fina} % de aspereza va suave.`); } }
    else if ((m.demas += v) > Q.de_mas && !m.avisado) { m.avisado = true; o.q *= 0.8; s.avisar(m, "La lija siguió con la figura ya lisa y se comió la madera."); }
  }
  if (m.t === "autoclave") {
    m.temp = Math.max(25, m.temp + (m.pot > 0 ? Q.calor * (1 - (m.temp - 25) / 220) : m.pot < 0 ? -Q.frio : -1.5) * v); if (!m.canasta.length) return; if (m.temp >= Q.mata) m.ester = Math.min(100, m.ester + Q.ester * v);
    if (m.temp > Q.hincha && !m.avisado) { m.avisado = true; for (const l of m.canasta) l.q *= 0.6; s.avisar(m, `Las latas se hincharon: el autoclave pasó de ${Q.hincha} °C.`); }
  }
}
export const sensorProceso = (m, s) => (s === "aspereza" ? (m.dentro ? Math.ceil(m.dentro.asp || 0) : 0) : s === "sucio" ? (m.dentro ? Math.ceil(m.dentro.sucio || 0) : 0) : s === "grosor" ? r1(m.capa) : s === "gotea" ? (m.gotea > 0 ? 1 : 0) : s === "ester" ? Math.floor(m.ester) : undefined);
export const accionesProceso = (falla) => {
  const entra = (e, lleno, otra, ini) => function* (s, m) { if (m.dentro) falla(lleno); const o = yield* s.soloAcepta(m, e, otra); m.demas = 0; m.avisado = false; ini(m, o); m.dentro = o; }, hay = (m, t) => { if (!m.dentro) falla(t); return m.dentro; }, modo = (k, v) => function* (s, m) { m[k] = v; m.est = "trabaja"; };
  function* sale(s, m, bien, porque) { const o = m.dentro; m.dentro = null; if (bien) mejora(o, m.t); else s.avisar(m, porque); delete o.asp; if (m.t === "lavadora") delete o.sucio; yield* s.sacar(m, o); }
  return {
    descascaradora: {
      recibir: entra("tostado", "La descascarilladora ya tiene cacao. Primero hay que entregarlo.", "A la descascarilladora solo le sirve el cacao tostado.", (m, o) => { o.casc = P.descascaradora.casc; m.rota = 0; m.rotos = false; }),
      *romper(s, m) { hay(m, "No hay cacao que romper. Falta recibir."); yield* s.hacer(m, P.descascaradora.t.romper, "romper"); if (m.rotos) { m.dentro.q *= 0.9; s.avisar(m, "Se rompió dos veces y el cacao se hizo polvo."); } m.rotos = true; },
      *soplar(s, m) { const o = hay(m, "No hay cacao que soplar. Falta recibir."); yield* s.hacer(m, P.descascaradora.t.soplar, "soplar"); if (!m.rotos) s.avisar(m, "El aire no se llevó nada: falta romper los granos antes."); else if (o.casc > 0) o.casc -= P.descascaradora.sopla; else { o.q *= 0.85; s.avisar(m, "Ya no quedaba cáscara: el aire se llevó parte del cacao."); } },
      *entregar(s, m) { const o = hay(m, "La descascarilladora está vacía. Falta recibir."), c = o.casc; delete o.casc; yield* sale(s, m, c <= 0, `Salió con ${c} % de cáscara.`); },
    },
    templadora: {
      recibir: entra("pasta", "La templadora ya tiene pasta. Primero hay que entregarla.", "A la templadora solo le sirve la pasta de chocolate.", (m) => { m.temp = P.templadora.ini; m.minima = 99; }),
      enfriar: modo("pot", -1), calentar: modo("pot", 1), apagar: modo("pot", 0),
      *entregar(s, m) { hay(m, "La templadora está vacía. Falta recibir."); const Q = P.templadora, a = Math.round(m.minima), b = Math.round(m.temp); m.pot = 0; yield* sale(s, m, a >= Q.baja[0] && a <= Q.baja[1] && b >= Q.sale[0] && b <= Q.sale[1], a > Q.baja[1] ? `Salió opaco: solo bajó a ${a} °C y debía llegar a 27.` : a < Q.baja[0] ? `Se enfrió demasiado: bajó a ${a} °C y se hizo grumos.` : `Salió opaco: se entregó a ${b} °C y debía estar cerca de 31.`); },
    },
    enfriadora: {
      recibir: entra("tostado", "El plato ya tiene café. Primero hay que entregarlo.", "Al plato enfriador solo le sirve el café tostado.", (m) => { m.temp = P.enfriadora.ini; }), prender: modo("motor", true), apagar: modo("motor", false),
      *entregar(s, m) { hay(m, "El plato está vacío. Falta recibir."); const t = Math.round(m.temp); yield* sale(s, m, t <= P.enfriadora.hasta, `Salió a ${t} °C: caliente todavía pierde su aroma.`); },
    },
    lavadora: {
      recibir: entra("grano", "La lavadora ya tiene fruta. Primero hay que entregarla.", "A la lavadora solo le sirve la fruta entera.", (m, o) => { o.sucio = P.lavadora.sucio[m.np++ % P.lavadora.sucio.length]; }), prender: modo("motor", true), apagar: modo("motor", false),
      *entregar(s, m) { const o = hay(m, "La lavadora está vacía. Falta recibir."); if (m.motor) falla("Los cepillos siguen girando. Falta apagarlos antes de entregar."); yield* sale(s, m, o.sucio <= 0, `Salió un mango con ${Math.ceil(o.sucio)} % de tierra.`); },
    },
    banadora: {
      recibir: entra("barra", "La bañadora ya tiene una paleta. Primero hay que entregarla.", "A la bañadora solo le sirven las paletas.", (m) => { m.capa = 0; m.gotea = 0; }),
      *bajar(s, m) { hay(m, "No hay paleta que bañar. Falta recibir."); yield* s.hacer(m, P.banadora.t.eje, "bajar"); m.abajo = true; }, *subir(s, m) { if (m.abajo) m.gotea = P.banadora.gotea; m.abajo = false; yield* s.hacer(m, P.banadora.t.eje, "subir"); },
      *entregar(s, m) { const o = hay(m, "La bañadora está vacía. Falta recibir."); if (m.abajo) falla("La paleta sigue en el choco·late. Falta subirla antes de entregar."); const [a, b] = P.banadora.mm, g = r1(m.capa); m.np++; if (g > 0) { o.ban = 1; s.gastos += 0.5; } if (m.gotea > 0) o.q *= 0.9; yield* sale(s, m, g >= a && g <= b && m.gotea <= 0, m.gotea > 0 ? "Salió goteando: falta esperar un poco después de subir." : g < a ? `La capa quedó delgada: ${dice(g)} milímetros.` : `La capa quedó gruesa: ${dice(g)} milímetros.`); },
    },
    lijadora: {
      recibir: entra("pieza", "La lijadora ya tiene una figura. Primero hay que entregarla.", "A la lijadora solo le sirve una figura sin pintar.", (m, o) => { o.asp = P.lijadora.asp[m.np++ % P.lijadora.asp.length]; }),
      *lijar(s, m, b) { m.pot = Math.max(0, Math.min(100, s.valor(m, b.n))); m.est = "trabaja"; },
      *entregar(s, m) { const o = hay(m, "La lijadora está vacía. Falta recibir."); if (m.pot > 0) falla("La lija sigue bajada. Falta ponerla en 0 antes de entregar."); yield* sale(s, m, o.asp <= 0, `Salió con ${Math.ceil(o.asp)} % de aspereza.`); },
    },
    autoclave: {
      *recibir(s, m) { if (m.canasta.length >= P.autoclave.caben) falla("La canasta ya tiene 4 latas. Falta esterilizar y sacarlas."); if (m.temp >= P.autoclave.abre) falla(`Se abrió la puerta a ${Math.round(m.temp)} °C, con presión adentro. Falta enfriar antes.`); const o = yield* s.soloAcepta(m, "barra", "Al autoclave solo le sirven las latas tapadas."); m.canasta.push(o); },
      *vapor(s, m) { if (!m.canasta.length) s.avisar(m, "Se abrió el vapor sin latas adentro."); m.pot = 1; m.est = "trabaja"; }, cortar: modo("pot", 0), agua: modo("pot", -1),
      *entregar(s, m) {
        if (!m.canasta.length) falla("La canasta está vacía. Falta meter latas."); if (m.temp >= P.autoclave.abre) falla(`Se abrió la puerta a ${Math.round(m.temp)} °C, con presión adentro. Falta enfriar antes.`); m.pot = 0; const bien = m.ester >= 100; if (!bien) s.avisar(m, `No quedaron esterilizadas: llegó a ${Math.floor(m.ester)} %.`); m.ester = 0; m.avisado = false;
        while (m.canasta.length) { const o = m.canasta.shift(); if (bien) mejora(o, m.t); yield* s.sacar(m, o); }
      },
    },
  };
};
