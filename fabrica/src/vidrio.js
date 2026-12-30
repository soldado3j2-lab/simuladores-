/* La cristalería: sus números, sus máquinas y sus reglas. Todo lo de esta fábrica que no es dibujo está aquí.
   La pieza se sopla en 5 partes, de abajo hacia arriba: cinco anchos hacen una forma. Trabaja al rojo vivo y se enfría sola */
export const VIDRIO = {
  llega: [1080, 960, 1040, 900, 1100, 1000], pierde: 260, gana: 700, bueno: [750, 1150], ancho: [1, 9], partes: 5, salto: 100, arca: 4, sube: 520,
  t: { gota: 0.4, soplar: 0.25, prensar: 2, tunel: 2.6 },
};
export const TINTES = { 1: { nombre: "transparente", c: "#BFE3EA" }, 2: { nombre: "azul", c: "#2F6FD8" }, 3: { nombre: "verde", c: "#2E9E6B" }, 4: { nombre: "ámbar", c: "#E58A1F" } };
export const FORMAS = {
  libre: { nombre: "pieza libre", v: 0.9, dif: "–", p: null }, vaso: { nombre: "vaso", v: 1, dif: "Fácil", p: [5, 5, 5, 5, 5] }, cuenco: { nombre: "cuenco", v: 1.3, dif: "Con variable", p: [3, 4, 5, 6, 7] },
  botella: { nombre: "botella", v: 1.6, dif: "Media", p: [6, 6, 6, 3, 2] }, florero: { nombre: "florero", v: 1.9, dif: "Media", p: [3, 6, 8, 4, 5] }, copa: { nombre: "copa", v: 2.4, dif: "Difícil", p: [6, 1, 1, 6, 7] },
};
export const formaDe = (p) => Object.keys(FORMAS).find((k) => FORMAS[k].p && FORMAS[k].p.join() === p.join()) || "libre";
export const ETAPAS = { grano: { nombre: "gota de vidrio", valor: 24 }, tostado: { nombre: "gota de vidrio", valor: 24 }, quemado: { nombre: "vidrio roto", valor: 0 }, pasta: { nombre: "pieza sin recocer", valor: 70 }, barra: { nombre: "pieza de vidrio", valor: 195 }, caja: { nombre: "caja de cristalería", valor: 1500 }, tarima: { nombre: "tarima de cristalería", valor: 8200 } };
export const MOD = {
  crisol: {
    nombre: "Horno de fundición", precio: 40, zona: 0, fuente: true, que: "Derrite arena, cal y vidrio reciclado a 1500 °C. Cada gota sale brillando y cuesta {costo}. Tú escoges el color.",
    acciones: [["gota", "soltar una gota", "Unas tijeras cortan una gota de vidrio de ese color. Si la cinta está ocupada, se riega.", [["k", "", 1, Object.entries(TINTES).map(([k, q]) => [+k, q.nombre])]]]], sensores: { cinta: ["cinta ocupada", "", "1 = hay una gota, 0 = libre"] },
  },
  prensa: { nombre: "Prensa de vasos", precio: 1500, zona: 0, que: "Aplasta la gota en un molde y siempre hace vasos. Es un solo bloque, pero es lenta y pierde 10 % de calidad.", acciones: [["prensar", "prensar un vaso", "Recibe una gota, la prensa y entrega un vaso caliente."]] },
  sopladora: {
    nombre: "Sopladora de vidrio", precio: 940, zona: 32, que: "Sopla la pieza en 5 partes, de abajo hacia arriba. El vidrio se enfría mientras trabajas: con menos de 750 °C se rompe. La llama lo vuelve a calentar.",
    acciones: [["recibir", "recibir gota", "Espera una gota caliente y la toma con el tubo."], ["soplar", "soplar ancho", "Le da ese ancho a la parte que sigue, de 1 a 9.", [["n", "", 5]]], ["prender", "prender la llama", "La pieza se calienta. Con más de 1150 °C se chorrea."], ["apagar", "apagar la llama", "La pieza vuelve a enfriarse."], ["entregar", "entregar", "Corta la pieza del tubo y la pone en la cinta. Debe tener sus 5 partes."]],
    sensores: { temperatura: ["temperatura", " °C", "Para soplar, de 750 a 1150"], parte: ["partes sopladas", "", "De 0 a 5"] },
  },
  tunel: { nombre: "Túnel de recocido", precio: 1700, zona: 0, que: "Una banda lenta enfría cada pieza sola. Es un solo bloque, pero va de una en una y pierde 10 % de calidad.", acciones: [["recocer", "recocer una pieza", "Recibe una pieza caliente, la enfría despacio y la entrega."]] },
  arca: {
    nombre: "Arca de recocido", precio: 1100, zona: 33, que: "Si el vidrio se enfría de golpe, se raja. El arca baja la temperatura poco a poco: cada cambio puede ser de 100 °C como máximo. Caben 4 piezas.",
    acciones: [["recibir", "meter una pieza", "Espera una pieza caliente. El arca debe estar a 500 °C o más. Caben 4."], ["poner", "poner la temperatura en", "De 0 a 600. El arca empieza a cambiar: tarda un momento en llegar.", [["n", "", 550]]], ["entregar", "sacar todas", "Saca las piezas una por una. Deben estar a 60 °C o menos."]],
    sensores: { temperatura: ["temperatura", " °C", "La del arca, de 25 a 600"], piezas: ["piezas adentro", "", "De 0 a 4"] },
  },
};
export const PARES = [
  { que: "Dar forma", a: "prensa", b: "sopladora", va: "Más cara y fácil: un solo bloque, pero solo hace vasos y pierde 10 % de calidad.", vb: "Más barata, y tú inventas la forma. Una copa vale más del doble que un vaso, pero hay que cuidar que el vidrio no se enfríe." },
  { que: "Enfriar el vidrio", a: "tunel", b: "arca", va: "Caro y fácil: un solo bloque. Va de una en una y pierde 10 % de calidad.", vb: "Más barata y enfría 4 a la vez, pero tú programas cómo baja la temperatura." },
];
export const NIVEL = { crisol: [500, 1200], prensa: [1800, 3800], sopladora: [1300, 2800], tunel: [2000, 4200], arca: [1400, 3000] };
const mete = ["empujador de entrada", (m) => m.act === "recibir"], saca = ["empujador de salida", (m) => m.act === "entregar"];
export const SAL = { crisol: [["tijeras", (m) => m.act === "gota"]], prensa: [["prensa", (m) => m.act === "prensar"], saca], sopladora: [mete, ["compresor de aire", (m) => m.act === "soplar"], ["válvula de gas", (m) => m.fuego], ["motor que gira el tubo", (m) => !!m.dentro], saca], tunel: [["banda y resistencias", (m) => m.act === "recocer"], saca], arca: [mete, saca, ["resistencias", (m) => (m.meta > m.temp + 2 ? 100 : Math.round(m.temp / 8)), " %"]] };
export const LLEGA = { tunel: "pasta", arca: "pasta" };
export const inicio = (t) => ({ perfil: [], canasta: [], meta: 25, temp: 25, soplo: 0 });
const dib = (o) => { o.pinta = o.k + ":" + (o.p || []).join("-"); return o; }, pieza = (o, p) => { const fr = formaDe(p); return dib({ ...o, e: "pasta", p, fr, v: FORMAS[fr].v }); };
export function producto(s, m, b) { const i = s.nl++, e = m.da || "grano", o = { e: "grano", q: 1, k: b.k, i, gr: VIDRIO.llega[i % VIDRIO.llega.length] }; if (e === "grano") return dib(o); const p = pieza(o, Object.values(FORMAS)[1 + (i % 5)].p); return e === "caja" ? { ...p, e, n: 6, v: 1, fr: undefined, pinta: undefined } : { ...p, e }; }
const rompe = (s, m, o, t) => { if (!o.mal) { o.mal = 1; o.q *= 0.2; s.avisar(m, t); } };
export function fisica(s, m, DT) {
  const v = DT * s.vel(m), V = VIDRIO;
  if (m.t === "sopladora" && m.dentro) { m.temp += v * (m.fuego ? V.gana : -V.pierde); m.temp = Math.max(25, Math.min(1400, m.temp)); if (m.temp > V.bueno[1] && !m.dentro.cho) { m.dentro.cho = 1; m.dentro.q *= 0.5; s.avisar(m, "La pieza se chorreó: pasó de 1150 °C. Hay que apagar la llama antes."); } }
  if (m.t === "arca") m.temp += Math.max(-V.sube * v, Math.min(V.sube * v, m.meta - m.temp));
}
export const sensor = (m, s) => (s === "temperatura" ? Math.round(m.temp) : s === "parte" ? m.perfil.length : s === "piezas" ? m.canasta.length : undefined);
export const acciones = (falla, { suelta, dice }) => {
  const color = (n) => { if (!TINTES[n]) falla(`El color ${dice(n)} no existe: van del 1 al 4.`); return n; }, hay = (m) => m.dentro || falla("El tubo está vacío. Falta recibir una gota.");
  return {
    crisol: { *gota(s, m, b) { yield* suelta(s, m, producto(s, m, { k: color(s.valor(m, b.k)) }), "gota", VIDRIO.t.gota, "una gota de vidrio"); } },
    prensa: { *prensar(s, m) { const o = (m.dentro = yield* s.soloAcepta(m, "grano", "A la prensa solo le sirven gotas de vidrio.")); yield* s.hacer(m, VIDRIO.t.prensar, "prensar"); m.dentro = null; o.q *= 0.9; yield* s.sacar(m, pieza(o, [...FORMAS.vaso.p])); } },
    sopladora: {
      *recibir(s, m) { if (m.dentro) falla("El tubo ya tiene una pieza. Primero hay que entregarla."); m.dentro = yield* s.soloAcepta(m, "grano", "La sopladora solo trabaja gotas de vidrio."); m.perfil = []; m.temp = m.dentro.gr; },
      *prender(s, m) { m.fuego = true; m.est = "trabaja"; }, *apagar(s, m) { m.fuego = false; m.est = "trabaja"; },
      *soplar(s, m, b) {
        const o = hay(m), n = s.valor(m, b.n), [a, z] = VIDRIO.ancho; if (m.perfil.length >= VIDRIO.partes) falla("La pieza ya tiene sus 5 partes. Falta entregarla."); if (!(n >= a && n <= z) || !Number.isInteger(n)) falla(`El ancho ${dice(n)} no se puede soplar: va de 1 a 9, sin decimales.`);
        if (m.temp < VIDRIO.bueno[0]) rompe(s, m, o, `La pieza se rompió: se sopló a ${Math.round(m.temp)} °C, y con menos de 750 el vidrio ya está duro.`); m.soplo = n; m.perfil = [...m.perfil, n]; yield* s.hacer(m, VIDRIO.t.soplar, "soplar");
      },
      *entregar(s, m) { const o = hay(m), p = m.perfil; if (p.length < VIDRIO.partes) falla(`La pieza tiene ${p.length} de sus 5 partes. Falta soplar.`); m.dentro = null; m.perfil = []; m.fuego = false; yield* s.sacar(m, pieza(o, p)); },
    },
    tunel: { *recocer(s, m) { const o = (m.dentro = yield* s.soloAcepta(m, "pasta", "Al túnel solo le sirven piezas recién hechas.")); yield* s.hacer(m, VIDRIO.t.tunel, "recocer"); m.dentro = null; o.q *= 0.9; o.e = "barra"; yield* s.sacar(m, o); } },
    arca: {
      *recibir(s, m) { if (m.canasta.length >= VIDRIO.arca) falla("El arca está llena: caben 4 piezas."); const o = yield* s.soloAcepta(m, "pasta", "Al arca solo le sirven piezas recién hechas."); if (m.temp < 495) rompe(s, m, o, `La pieza se rajó: entró al arca a ${Math.round(m.temp)} °C. Debe estar a 500 o más.`); m.canasta.push(o); },
      *poner(s, m, b) { const n = s.valor(m, b.n); if (!(n >= 0 && n <= 600)) falla(`El arca no puede llegar a ${dice(n)} °C: va de 0 a 600.`); const d = Math.abs(n - m.temp); if (m.canasta.length && d > VIDRIO.salto + 6) for (const o of m.canasta) rompe(s, m, o, `Las piezas se rajaron: la temperatura cambió ${Math.round(d)} °C de golpe, y lo máximo es 100.`); m.meta = Math.max(25, n); m.est = "trabaja"; },
      *entregar(s, m) { if (!m.canasta.length) falla("El arca está vacía. Falta meter piezas."); if (m.temp > 62) for (const o of m.canasta) rompe(s, m, o, `Las piezas se rajaron: salieron a ${Math.round(m.temp)} °C. Deben estar a 60 o menos.`); while (m.canasta.length) { const o = m.canasta.shift(); o.e = "barra"; yield* s.sacar(m, o); } },
    },
  };
};
