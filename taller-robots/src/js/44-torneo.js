"use strict";
/* Torneo del curso, sin pantalla (las pantallas están en 63-torneo.js). T es lo único que se guarda:
     tipo: "todo", "carrera" o "sumo" · fase: "lista" (juntando robots) o "juego" · R: robots · az: sorteo, un número por robot
     c: { pista: [resultado por robot] } · m: { partido: [rondas a, rondas b, ganador] }
   Grupos, llaves y tablas se calculan siempre desde ahí, así nunca se contradicen. Ver un partido en 3D o resolverlo rápido da lo mismo. */
const TOPE_TORNEO = 24, TANDA = 6, PUNTOS_C = [10, 8, 6, 5, 4, 3, 2, 1], PUNTOS_S = [40, 32, 26, 22, 15, 15, 15, 15];
const FASES = { g: "Grupos", q: "Cuartos de final", s: "Semifinales", t: "Tercer lugar", f: "Final" }, TIPOS_T = { todo: "Carreras y sumo", carrera: "Solo carreras", sumo: "Solo sumo" };
const nuevoTorneo = (R = [], tipo = "todo") => ({ tipo, fase: "lista", R, az: [], c: {}, m: {} });
const puedeC = (r) => !porQueNo(r).length, puedeS = (r) => !porQueNo(deSumo(r)).length;
/* Qué robots cumplen las reglas de cada competencia (se calcula una vez por lista) */
const aptosT = (T) => (T.ap && T.ap.length === T.R.length ? T.ap : (T.ap = T.R.map((r) => [T.tipo !== "sumo" && puedeC(r), T.tipo !== "carrera" && puedeS(r)])));
const indices = (T, k) => T.R.map((_, i) => i).filter((i) => aptosT(T)[i][k]);
/* Por qué todavía no puede empezar ("" si ya puede) */
function faltaTorneo(T) { T.ap = null; const n = [indices(T, 0).length, indices(T, 1).length]; if (T.tipo !== "sumo" && n[0] < 2) return "Hacen falta al menos 2 robots listos para carreras."; if (T.tipo !== "carrera" && n[1] < 2) return "Hacen falta al menos 2 robots listos para el sumo."; return ""; }
function empiezaTorneo(T, azar = Math.random) { T.ap = null; T.fase = "juego"; T.c = {}; T.m = {}; T.az = T.R.map(() => azar()); return T; }

/* ---------- Carreras: todos corren las cuatro pistas contra reloj, en tandas para que se vean bien ---------- */
function tandasDe(T) {
  const L = indices(T, 0), n = Math.ceil(L.length / TANDA), S = []; for (const pista in PISTAS) for (let k = 0; k < n; k++) { const I = L.filter((_, i) => i % n === k), C = T.c[pista] || []; S.push({ id: pista + "-" + k, pista, k, de: n, I, hecha: I.every((i) => C[i]) }); } return S;
}
const faltaCarrera = (T) => T.tipo !== "sumo" && tandasDe(T).some((t) => !t.hecha);
function anotaCarrera(T, pista, i, c) { (T.c[pista] = T.c[pista] || [])[i] = { t: +c.t.toFixed(3), f: c.fin, av: +c.avance.toFixed(3) }; }
/* Puestos de una pista: primero los que llegan, por tiempo; después los que no, por cuánto avanzaron. Mismo tiempo, mismo puesto */
function tablaPista(T, pista) {
  const C = T.c[pista] || [], va = (q) => q && q.f === "llego", F = indices(T, 0).map((i) => ({ i, q: C[i] || null })).sort((a, b) => !!b.q - !!a.q || (a.q ? va(b.q) - va(a.q) || (va(a.q) ? a.q.t - b.q.t : b.q.av - a.q.av) : 0) || a.i - b.i);
  F.forEach((f, k) => { const p = F[k - 1]; f.llego = !!va(f.q); f.pos = f.llego ? (p && p.q.t === f.q.t ? p.pos : k + 1) : 0; f.pts = f.llego ? PUNTOS_C[f.pos - 1] || 1 : 0; }); return F;
}
/* Total de carreras de cada robot: puntos y suma de tiempos (el que no llega suma el minuto completo) */
function totalCarreras(T) {
  const S = T.R.map(() => ({ pts: 0, t: 0, c: {} })); if (T.tipo === "sumo") return S;
  for (const pista in PISTAS) for (const f of tablaPista(T, pista)) { S[f.i].c[pista] = f; S[f.i].pts += f.pts; S[f.i].t += f.llego ? f.q.t : TIEMPO_MAX; } return S;
}

/* ---------- Sumo: grupos y después eliminatorias ---------- */
const masaT = (T) => (T.masas && T.masas.length === T.R.length ? T.masas : (T.masas = T.R.map((r) => fichaDe(r).masa)));
/* Orden de fuerza para repartir los grupos: el de las carreras; si no hubo, el sorteo. En igualdad, primero el más liviano */
function ordenSumo(T) { const L = indices(T, 1), C = totalCarreras(T), M = masaT(T); return T.tipo === "sumo" ? L.sort((a, b) => T.az[a] - T.az[b] || a - b) : L.sort((a, b) => C[b].pts - C[a].pts || C[a].t - C[b].t || M[a] - M[b] || a - b); }
/* Todos contra todos, por jornadas: nadie pelea dos veces en la misma */
function jornadas(I) { const L = I.length % 2 ? [...I, null] : [...I], n = L.length, S = []; for (let j = 0; j < n - 1; j++) { for (let k = 0; k < n / 2; k++) { const a = L[k], b = L[n - 1 - k]; if (a !== null && b !== null) S.push([j + 1, a, b]); } L.splice(1, 0, L.pop()); } return S; }
/* Todo el sumo: { espera } si faltan carreras, o { G: grupos, P: partidos en orden, L: llaves por fase, lugar: {robot: puesto}, seguro: {robot: puntos que ya tiene} } */
function sumoDe(T) {
  if (T.tipo === "carrera") return null; if (faltaCarrera(T)) return { espera: true, G: [], P: [], L: [], lugar: {}, seguro: {} };
  const O = ordenSumo(T), n = O.length, k = n < 3 ? 0 : n < 6 ? 1 : n < 12 ? 2 : 4, M = masaT(T), P = [], G = [], L = [], lugar = {}, seguro = {}, rango = {};
  const mete = (id, fase, a, b, x) => { const r = a != null && b != null ? T.m[id] || null : null, p = { id, fase, a, b, r, gana: null, ...x }; if (r) { p.gana = r[2] >= 0 ? [a, b][r[2]] : fase === "g" ? null : rango[a] < rango[b] ? a : b; p.tabla = r[2] < 0 && fase !== "g"; } P.push(p); return p; }, pierde = (p) => (p.gana == null ? null : p.gana === p.a ? p.b : p.a);
  /* reparto en serpiente: 1-2-3-4-4-3-2-1 */
  for (let g = 0; g < k; g++) G.push({ n: "ABCD"[g], I: [] }); O.forEach((i, j) => { if (k) { const v = Math.floor(j / k), c = j % k; G[v % 2 ? k - 1 - c : c].I.push(i); } });
  const J = G.flatMap((g, x) => jornadas(g.I).map(([j, a, b]) => ({ j, a, b, x }))).sort((p, q) => p.j - q.j || p.x - q.x); for (const { j, a, b, x } of J) mete(`g${Math.min(a, b)}-${Math.max(a, b)}`, "g", Math.min(a, b), Math.max(a, b), { jor: j, grupo: G[x].n });
  for (const g of G) {
    g.F = g.I.map((i) => ({ i, pj: 0, g: 0, e: 0, p: 0, rf: 0, rc: 0, pts: 0 })); for (const p of P) if (p.grupo === g.n && p.r) for (const [i, u, v, s] of [[p.a, p.r[0], p.r[1], 0], [p.b, p.r[1], p.r[0], 1]]) { const f = g.F.find((q) => q.i === i); f.pj++; f.rf += u; f.rc += v; if (p.r[2] < 0) { f.e++; f.pts++; } else if (p.r[2] === s) { f.g++; f.pts += 3; } else f.p++; }
    g.F.sort((a, b) => b.pts - a.pts || b.rf - b.rc - a.rf + a.rc || b.rf - a.rf || M[a.i] - M[b.i] || O.indexOf(a.i) - O.indexOf(b.i)); g.F.forEach((f, x) => { f.pos = x + 1; seguro[f.i] = f.pts; }); g.fin = g.I.length > 0 && P.every((p) => p.grupo !== g.n || p.r);
  }
  /* quién pasa si un partido de eliminación queda empatado: el que quedó mejor en los grupos */
  G.flatMap((g) => g.F).sort((a, b) => a.pos - b.pos || b.pts / (b.pj || 1) - a.pts / (a.pj || 1) || (b.rf - b.rc) / (b.pj || 1) - (a.rf - a.rc) / (a.pj || 1) || M[a.i] - M[b.i] || O.indexOf(a.i) - O.indexOf(b.i)).forEach((f, x) => { rango[f.i] = x; }); if (!k) O.forEach((i, x) => { rango[i] = M[i] * 1000 + x / 10; });
  const listo = G.every((g) => g.fin), de = (g, x) => (listo ? G[g].F[x].i : null), pasa = (i, pts) => { if (i != null) seguro[i] = Math.max(seguro[i] || 0, pts); };
  let s1 = null, s2 = null, f;
  if (k === 4) { const Q = [[0, 0, 1, 1], [2, 0, 3, 1], [1, 0, 0, 1], [3, 0, 2, 1]].map(([a, x, b, y], i) => mete("q" + (i + 1), "q", de(a, x), de(b, y))); L.push(["q", Q]); for (const q of Q) { pasa(q.a, PUNTOS_S[4]); pasa(q.b, PUNTOS_S[4]); if (q.r) lugar[pierde(q)] = 5; } s1 = mete("s1", "s", Q[0].gana, Q[1].gana); s2 = mete("s2", "s", Q[2].gana, Q[3].gana); }
  else if (k === 2) { s1 = mete("s1", "s", de(0, 0), de(1, 1)); s2 = mete("s2", "s", de(1, 0), de(0, 1)); }
  if (s1) { L.push(["s", [s1, s2]]); for (const i of [s1.a, s1.b, s2.a, s2.b]) pasa(i, PUNTOS_S[3]); const t = mete("t", "t", pierde(s1), pierde(s2)); if (t.r) { lugar[t.gana] = 3; lugar[pierde(t)] = 4; pasa(t.gana, PUNTOS_S[2]); } f = mete("f", "f", s1.gana, s2.gana); L.push(["t", [t]], ["f", [f]]); }
  else { f = k ? mete("f", "f", de(0, 0), de(0, 1)) : mete("f", "f", O[0], O[1]); L.push(["f", [f]]); if (k && listo) G[0].F.slice(2).forEach((q, x) => { lugar[q.i] = x + 3; pasa(q.i, PUNTOS_S[x + 2]); }); }
  pasa(f.a, PUNTOS_S[1]); pasa(f.b, PUNTOS_S[1]); if (f.r) { lugar[f.gana] = 1; lugar[pierde(f)] = 2; pasa(f.gana, PUNTOS_S[0]); }
  return { G, P, L, lugar, seguro, listo, fin: !!f.r && P.every((p) => p.r) };
}
/* El siguiente partido que ya se puede jugar */
const sigSumo = (s) => (s && !s.espera && s.P.find((p) => !p.r && p.a != null && p.b != null)) || null;
const finTorneo = (T, s = sumoDe(T)) => T.fase === "juego" && !faltaCarrera(T) && (!s || !!s.fin);

/* ---------- Tabla general: carreras y sumo valen lo mismo, 40 puntos cada uno ---------- */
function tablaGeneral(T, s = sumoDe(T)) {
  const C = totalCarreras(T), F = T.R.map((r, i) => { const ps = (s && s.seguro[i]) || 0; return { i, c: C[i].c, pc: C[i].pts, t: C[i].t, ps, lugar: s ? s.lugar[i] || 0 : 0, tot: C[i].pts + ps }; }), cmp = (a, b) => b.tot - a.tot || b.ps - a.ps || (T.tipo === "sumo" ? 0 : a.t - b.t);
  F.sort((a, b) => cmp(a, b) || a.i - b.i); F.forEach((f, k) => { f.pos = k && !cmp(F[k - 1], f) ? F[k - 1].pos : k + 1; }); return F;
}
/* Premios por lo que cada diseño hace mejor: [premio, robots, detalle] */
function premiosDe(T, s = sumoDe(T)) {
  const P = []; if (T.tipo !== "sumo") for (const p in PISTAS) { const G = tablaPista(T, p).filter((f) => f.pos === 1); if (G.length) P.push([`Más rápido en ${PISTAS[p].nombre}`, G.map((f) => f.i), G[0].q.t.toFixed(2).replace(".", ",") + " s"]); }
  if (s && s.fin) { const c = Object.keys(s.lugar).find((i) => s.lugar[i] === 1); P.push(["Campeón de sumo", [+c], ESTILO.herramienta[T.R[c].herramienta].nombre]); } return P;
}
/* Las piezas en una línea: para comparar por qué ganó cada uno */
const piezasDe = (r) => [`Chasis ${PIEZAS.chasis[r.chasis].nombre.toLowerCase()}`, `ruedas ${PIEZAS.ruedas[r.ruedas].nombre.toLowerCase()}`, `motores ${PIEZAS.motores[r.motores].nombre.toLowerCase()}`, r.herramienta === "nada" ? "" : ESTILO.herramienta[r.herramienta].nombre.toLowerCase(), Math.round(fichaDe(r).masa * 1000) + " g"].filter(Boolean).join(" · ");

/* ---------- Jugar sin pantalla: por pedazos (yield), para que la página no se congele ---------- */
function* juegaSumo(T, p) { const c = new Combate([deSumo(T.R[p.a]), deSumo(T.R[p.b])]); for (let n = 0; ; ) { while (!c.fin) { c.paso(); if (++n % 200 === 0) yield; } if (c.gana !== null) break; c.nueva(); } T.m[p.id] = [...c.puntos, c.gana]; }
function* juegaTanda(T, t) { for (const i of t.I) { if (T.c[t.pista] && T.c[t.pista][i]) continue; const c = new Corredor(T.R[i], pistaLista(t.pista)); for (let n = 0; !c.fin; ) { c.paso(); if (++n % 200 === 0) yield; } anotaCarrera(T, t.pista, i, c); } }

/* ---------- Traer robots ---------- */
const codigosDe = (texto) => String(texto ?? "").split(/(?=TR\d+\.[A-Za-z0-9_-]{20})/).filter((t) => /TR\d+\./.test(t));
const huella = (r) => empacar({ ...r, nombre: "x" }), nombreBase = (n) => n.replace(/ \d+$/, "");
/* Agrega un robot a la lista: "igual" si ya estaba, "lleno", "otro" si había uno con ese nombre pero distinto, o "" */
function entraRobot(T, r) {
  const h = huella(r); if (T.R.some((o) => nombreBase(o.nombre) === nombreBase(r.nombre) && huella(o) === h)) return "igual"; if (T.R.length >= TOPE_TORNEO) return "lleno";
  const n = r.nombre, hay = T.R.some((o) => o.nombre === n); for (let k = 2; T.R.some((o) => o.nombre === r.nombre); k++) r = { ...r, nombre: n.slice(0, 13).trim() + " " + k }; T.R.push(r); T.ap = T.masas = null; return hay ? "otro" : "";
}
/* Cuatro robots del Taller para completar la lista o probar el torneo. Usan las piezas de los rivales de sumo y un programa de carrera cada uno */
const CARRERA_INV = { Tortuga: ["trompo", 175, 210], Avispa: ["trompo", 130, 180], Cangrejo: ["trompo", 200, 210], Toro: ["trompo", 200, 210] };
const invitadosT = () => RIVALES_S.map((r) => { const [giro, recta, curva] = CARRERA_INV[r.nombre]; return limpiarRobot({ ...r, cables: cablesBase(r.sensores, r.controlador, r.dist), sumo: r.prog, prog: PROGRAMAS.basico.hacer({ giro, recta, curva }) }); });

/* ---------- Guardar y abrir ---------- */
const empacaTorneo = (T, v) => ({ v, tipo: T.tipo, fase: T.fase, R: T.R.map(empacar), az: T.az, c: T.c, m: T.m });
/* Lee un torneo guardado. Si cambió la versión de la física o algo está dañado, conserva los robots y vuelve a la lista */
function abreTorneo(d, v) {
  const T = nuevoTorneo(); if (!d || typeof d !== "object") return T; if (Object.keys(TIPOS_T).includes(d.tipo)) T.tipo = d.tipo;
  const R = (Array.isArray(d.R) ? d.R : []).slice(0, TOPE_TORNEO).map((t) => desempacar(t).r); T.R = R.filter(Boolean); if (d.fase !== "juego" || d.v !== v || R.some((r) => !r) || faltaTorneo(T)) return T;
  T.fase = "juego"; T.az = T.R.map((_, i) => (Array.isArray(d.az) && Number.isFinite(d.az[i]) ? d.az[i] : i));
  for (const p in PISTAS) { const L = d.c && d.c[p]; if (Array.isArray(L)) T.R.forEach((_, i) => { const q = L[i]; if (q && Number.isFinite(q.t) && ["llego", "fuera", "quieto", "perdido", "tiempo"].includes(q.f)) (T.c[p] = T.c[p] || [])[i] = { t: q.t, f: q.f, av: Number(q.av) || 0 }; }); }
  for (const [id, x] of Object.entries(d.m && typeof d.m === "object" ? d.m : {})) if (/^(g\d+-\d+|q[1-4]|s[12]|t|f)$/.test(id) && Array.isArray(x) && x.length === 3 && x.every(Number.isInteger) && [-1, 0, 1].includes(x[2]) && x[0] >= 0 && x[1] >= 0) T.m[id] = x; return T;
}
/* Tabla para Excel. Separador «;» y coma decimal, como lo abre Excel en Ecuador; un nombre que empiece con = no se vuelve fórmula */
function csvTorneo(T) {
  const s = sumoDe(T), Q = T.tipo === "sumo" ? [] : Object.keys(PISTAS), c = (x) => { let t = String(x); if (/^[=+\-@]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; }, n = (x) => x.toFixed(2).replace(".", ",");
  const F = [["Puesto", "Robot", ...Q.flatMap((p) => [PISTAS[p].nombre + " (s)", PISTAS[p].nombre + " (puntos)"]), ...(T.tipo === "sumo" ? [] : ["Puntos carreras"]), ...(s ? ["Puesto en sumo", "Puntos sumo"] : []), "Total", "Piezas"].map(c)];
  for (const f of tablaGeneral(T, s)) F.push([f.pos, c(T.R[f.i].nombre), ...Q.flatMap((p) => { const q = f.c[p]; return q ? [q.llego ? n(q.q.t) : c(q.q ? "No llegó" : ""), q.pts] : [c("No corrió"), 0]; }), ...(T.tipo === "sumo" ? [] : [f.pc]), ...(s ? [f.lugar || c(aptosT(T)[f.i][1] ? "Grupos" : "No compitió"), f.ps] : []), f.tot, c(piezasDe(T.R[f.i]))]);
  return "\uFEFF" + F.map((L) => L.join(";")).join("\r\n") + "\r\n";
}
