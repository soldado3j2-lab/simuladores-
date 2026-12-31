"use strict";
/* Laberintos del robot libre. El robot empieza adentro, sin ninguna línea: tiene que salir o llegar a la bandera.
   Hay tres clases: los fijos (LABS_F), al azar («m_» tamaño y clase: m_MS, con el número del sorteo) y los que dibuja el profesor («d_» y su código).
   Casillas de 30 cm; la fila 0 es la de abajo. Direcciones: 0 derecha, 1 arriba, 2 izquierda, 3 abajo; girar a la izquierda suma 1. */
const TAM_LAB = { C: { n: "Chico", N: 5, F: 4 }, M: { n: "Mediano", N: 7, F: 5 }, G: { n: "Grande", N: 10, F: 7 } }, DIR_LAB = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const CLASE_LAB = {
  S: { n: "Salir", meta: "Tu robot empieza adentro. Encuentra la salida sin chocar.", que: "Todas las paredes están unidas a las de afuera." },
  B: { n: "Llegar a la bandera", meta: "Tu robot empieza adentro. Llega al cuadro verde de la bandera sin chocar.", que: "No hay salida: la meta está adentro." },
  I: { n: "Salir, con islas", meta: "Tu robot empieza adentro. Encuentra la salida sin chocar. Cuidado: hay paredes sueltas.", que: "Hay paredes que no tocan a las de afuera. Quien sigue siempre la misma pared da vueltas a una isla." },
};
/* Un laberinto: N columnas, F filas, mv[i] pared entre la casilla i y la de su derecha, mh[i] entre la casilla i y la de arriba, ini, y sale (fila de la salida, a la derecha) o ban (casilla de la bandera) */
const labVacio = (N, F, ini, o) => ({ N, F, mv: new Uint8Array(N * F), mh: new Uint8Array(N * F), ini, sale: -1, ban: -1, ...o });
function abiertoL(g, c, d) {
  const x = c % g.N, y = (c - x) / g.N; if (d === 0) return x < g.N - 1 ? !g.mv[c] : y === g.sale; if (d === 2) return x > 0 && !g.mv[c - 1]; if (d === 1) return y < g.F - 1 && !g.mh[c]; return y > 0 && !g.mh[c - g.N];
}
const vaL = (g, c, d) => (d === 0 && c % g.N === g.N - 1 ? -1 : c + DIR_LAB[d][0] + DIR_LAB[d][1] * g.N), finL = (g, c) => (g.sale >= 0 ? c < 0 : c === g.ban);
/* A cuántas casillas de la meta está cada una; -1 si no hay camino. Afuera cuenta como una más */
function distL(g) {
  const D = new Array(g.N * g.F).fill(-1), Q = [g.sale >= 0 ? g.sale * g.N + g.N - 1 : g.ban]; D[Q[0]] = g.sale >= 0 ? 1 : 0;
  for (const c of Q) for (let d = 0; d < 4; d++) if (abiertoL(g, c, d)) { const v = vaL(g, c, d); if (v >= 0 && D[v] < 0) { D[v] = D[c] + 1; Q.push(v); } } return D;
}
/* Recorre las casillas con la mano en la pared. giros: solo busca la pared mientras le falte deshacer giros. k: a las k casillas cambia de mano. Devuelve cuántas casillas anda, o 0 si nunca llega */
function andaL(g, { mano = 1, giros = false, k = 0 } = {}) {
  let c = g.ini, d = 0, n = 0, t = 0; const tope = g.N * g.F * 12;
  for (let i = 0; i < tope * 3 && n < tope; i++) {
    if (finL(g, c)) return n || 1; const m = k && n >= k ? -mano : mano, lado = (d + (m > 0 ? 3 : 1)) & 3;
    if ((!giros || t > 0) && abiertoL(g, c, lado)) { d = lado; t--; } else if (!abiertoL(g, c, d)) { d = (d + (m > 0 ? 1 : 3)) & 3; t++; continue; } c = vaL(g, c, d); n++;
  } return 0;
}
/* El camino más corto, como tramos: [dirección, casillas] */
function rutaL(g) { const D = distL(g), R = []; if (D[g.ini] < 0) return null; for (let c = g.ini; !finL(g, c); ) { let d = [0, 1, 2, 3].find((q) => { if (!abiertoL(g, c, q)) return false; const v = vaL(g, c, q); return v < 0 ? g.sale >= 0 : D[v] === D[c] - 1; }); const u = R.at(-1); if (u && u[0] === d) u[1]++; else R.push([d, 1]); c = vaL(g, c, d); } return R; }
/* Con qué idea se resuelve, de la más sencilla a la más larga */
function ideaL(g) {
  if (distL(g)[g.ini] < 0) return null; const der = andaL(g), izq = andaL(g, { mano: -1 }); if (der || izq) return der && (!izq || der <= izq + 6) ? { t: "der" } : { t: "izq" };
  if (andaL(g, { giros: true })) return { t: "giros" }; let m = null; for (let k = 1; k <= 60; k++) { const n = andaL(g, { k }); if (n && (!m || n < m.n)) m = { t: "cambia", k, n }; } return m && m.n <= g.N * g.F * 2 ? m : { t: "ruta", r: rutaL(g) };
}
const IDEA_LAB = { der: "Se llega siguiendo siempre la pared derecha.", izq: "Se llega siguiendo siempre la pared izquierda.", giros: "Seguir una sola pared no alcanza: hay que contar los giros.", cambia: "Seguir una sola pared no alcanza: en algún momento hay que cambiar de pared.", ruta: "Ninguna pared lleva a la meta: hay que contar casillas y seguir una ruta." };

/* ---------- Al azar ---------- */
function arbolL(g, al, baraja) {
  g.mv.fill(1); g.mh.fill(1); const v = new Set([g.ini]), P = [g.ini]; while (P.length) { const c = P.at(-1), x = c % g.N, y = (c - x) / g.N, L = baraja([0, 1, 2, 3].filter((d) => { const u = x + DIR_LAB[d][0], w = y + DIR_LAB[d][1]; return u >= 0 && w >= 0 && u < g.N && w < g.F && !v.has(w * g.N + u); })); if (!L.length) { P.pop(); continue; } const d = L[0], n = c + DIR_LAB[d][0] + DIR_LAB[d][1] * g.N; if (d === 0) g.mv[c] = 0; else if (d === 2) g.mv[n] = 0; else if (d === 1) g.mh[c] = 0; else g.mh[n] = 0; v.add(n); P.push(n); }
}
function azarL(tam, clase, al, baraja) {
  const { N, F } = TAM_LAB[tam], T = N * F; let mejor = null;
  for (let q = 0; q < 60; q++) {
    const g = labVacio(N, F, al(T)); arbolL(g, al, baraja); if (clase === "B") g.ban = al(T); else g.sale = al(F);
    if (clase === "I") for (let i = 0, n = Math.round(T * 0.28); i < n * 4 && n > 0; i++) { const c = al(T), x = c % N, y = (c - x) / N; if (al(2) ? x < N - 1 && g.mv[c] && !(g.mv[c] = 0) : y < F - 1 && g.mh[c] && !(g.mh[c] = 0)) n--; }
    const D = distL(g); if (clase !== "I") { /* empieza lejos, pero no siempre en la más lejana */ const L = D.map((d, i) => [d, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); g.ini = L[al(3)][1]; const d = D[g.ini], n = andaL(g); if (d >= (N + F) * 0.8 && n <= T * 1.6) return g; if (!mejor || d > mejor.d) mejor = { d, g }; continue; }
    for (const c of baraja([...Array(T).keys()])) { if (D[c] < (N + F) * 0.55) continue; g.ini = c; const n = andaL(g, { giros: true }); if (!andaL(g) && !andaL(g, { mano: -1 }) && n && n < T * 1.5) return g; }
  }
  return mejor ? mejor.g : azarL(tam, clase, al, baraja);
}

/* ---------- Código de un laberinto dibujado: DIB y letras. Lleva tamaño, metas, paredes y una suma que descubre letras mal copiadas ---------- */
const ALF_LAB = "0123456789ABCDEFGHJKMNPQRSTVWXYZ", sumaLab = (B) => B.reduce((s, b, i) => (s * 31 + b * 7 + i) % 1021, 5);
function empacaLab(g) {
  const B = [], n = (v, k) => { for (let i = k - 1; i >= 0; i--) B.push((v >> i) & 1); }; n(Object.values(TAM_LAB).findIndex((t) => t.N === g.N), 2); n(g.sale >= 0 ? 0 : 1, 1); n(g.ini, 7); n(g.sale >= 0 ? g.sale : g.ban, 7);
  for (let c = 0; c < g.N * g.F; c++) { if (c % g.N < g.N - 1) B.push(g.mv[c]); if (c < g.N * (g.F - 1)) B.push(g.mh[c]); } while ((B.length + 10) % 5) B.push(0); n(sumaLab(B), 10); let t = ""; for (let i = 0; i < B.length; i += 5) t += ALF_LAB[parseInt(B.slice(i, i + 5).join(""), 2)]; return t;
}
const LEIDOS_LAB = new Map();
function abreLab(t) {
  if (typeof t !== "string" || t.length > 40) return null; if (LEIDOS_LAB.has(t)) return LEIDOS_LAB.get(t); let g = null;
  const B = [...t].flatMap((q) => { const v = ALF_LAB.indexOf(q); return v < 0 ? [9] : [16, 8, 4, 2, 1].map((k) => (v & k ? 1 : 0)); });
  if (!B.includes(9) && B.length > 27) { let i = 0; const n = (k) => { let v = 0; while (k--) v = v * 2 + (B[i++] || 0); return v; }, T = Object.values(TAM_LAB)[n(2)], ban = n(1), ini = n(7), m = n(7);
    if (T && ini < T.N * T.F && m < (ban ? T.N * T.F : T.F)) { const q = labVacio(T.N, T.F, ini, ban ? { ban: m } : { sale: m }); for (let c = 0; c < T.N * T.F; c++) { if (c % T.N < T.N - 1) q.mv[c] = B[i++] || 0; if (c < T.N * (T.F - 1)) q.mh[c] = B[i++] || 0; } if (empacaLab(q) === t && distL(q)[ini] > 0) g = q; } }
  if (LEIDOS_LAB.size > 200) LEIDOS_LAB.clear(); LEIDOS_LAB.set(t, g); return g;
}

/* ---------- Las pruebas ---------- */
const mesaLab = (N, F, ban) => [N * CEL_L + (ban ? 0 : PAD_L), F * CEL_L], tiempoLab = (N, F) => 50 + N * F * 5;
const pruebaLab = (id, nombre, N, F, ban, o) => ({ id, nombre, bajo: true, lib: true, lab: true, robots: ["libre"], filas: [-36, 36], mods: "M", mesa: mesaLab(N, F, ban), tiempo: tiempoLab(N, F), meta: CLASE_LAB[ban ? "B" : "S"].meta, pista: "", ...o });
/* Los fijos: de fácil a difícil, y cada uno pide una idea nueva */
const LABS_F = [
  ["m_caracol", "El caracol", "8G10NAGNJJQ9AP0JB", { cuento: "Un solo camino que da vueltas, sin nada que escoger.", pista: "No hace falta escoger camino: avanza hasta tener una pared adelante y gira hacia donde haya espacio. ¿De qué lado conviene mirar?" }],
  ["m_callejones", "Los callejones", "8Z0GP1KB8GNAX34GA", { cuento: "Muchos caminos no llevan a ningún lado. Tu robot tiene que regresar solo.", pista: "La mano en la pared: si a la derecha hay espacio, gira a la derecha y avanza una casilla; si no, y adelante está libre, avanza; si no, gira a la izquierda. En un callejón eso lo hace dar la vuelta." }],
  ["m_bandera", "La bandera", "C18HH9D38N2BKT07V", { meta: "Llega al cuadro verde de la bandera sin chocar, en menos de 80 segundos.", tiempo: 80, cuento: "No hay salida: hay que llegar a un punto. Y el tiempo es corto.", pista: "Las dos paredes llevan a la bandera, pero una tarda mucho más. ¿Cuál conviene seguir?" }],
  ["m_isla", "La isla", "8G10H04S8N4TK423K", { meta: CLASE_LAB.I.meta, cuento: "Aquí la mano en la pared no alcanza: tu robot da vueltas a una isla y nunca sale.", pista: "Cuenta los giros: suma al girar a la izquierda y resta al girar a la derecha. Cuando la cuenta vuelve a cero, suelta la pared y sigue de frente. Solo busca la pared derecha mientras la cuenta sea mayor que cero." }],
  ["m_escondida", "La bandera escondida", "CK20G24PHAE5682BG", { cuento: "La bandera está junto a una isla. Ninguna pared te lleva sola hasta allá.", pista: "Cuenta las casillas que avanza tu robot con una variable. Empieza con la mano en una pared y, cuando la cuenta llegue al número correcto, cambia a la otra." }],
];
/* van después de las prácticas y antes de los problemas */
PRUEBAS_C.splice(PRUEBAS_C.findIndex((p) => p.id[0] === "x"), 0, ...LABS_F.map(([id, nombre, t, o]) => { const g = abreLab(t); return pruebaLab(id, nombre, g.N, g.F, g.ban >= 0, { fijo: t, ...o }); }));
const ID_LAB = /^m_([CMG])([SBI])$/, LABS_X = new Map();
/* Al azar o dibujado; undefined si el código no existe */
function pruebaXLab(id) {
  let p = LABS_X.get(id); if (p) return p; const m = ID_LAB.exec(id);
  if (m) { const t = TAM_LAB[m[1]], q = CLASE_LAB[m[2]]; p = pruebaLab(id, `Al azar: ${t.n.toLowerCase()}, ${q.n.toLowerCase()}`, t.N, t.F, m[2] === "B", { azar: m[1] + m[2], profe: true, meta: q.meta, pista: m[2] === "I" ? LABS_F[3][3].pista : LABS_F[1][3].pista }); }
  else if (id.startsWith("d_")) { const g = abreLab(id.slice(2)); if (g) p = pruebaLab(id, "Laberinto dibujado", g.N, g.F, g.ban >= 0, { fijo: id.slice(2), dibujo: true, profe: true }); }
  if (p) { if (LABS_X.size > 200) LABS_X.clear(); LABS_X.set(id, p); } return p;
}
/* «LAB-MS-17» o «DIB-…» → { id, num }. Al dictarlo, la O vale 0 y la I o la L valen 1 */
function leeCodigoLab(t) {
  const s = String(t ?? "").toUpperCase().replace(/[^A-Z0-9]/g, ""), m = /^LAB([CMG])([SBI])(\d{0,3})$/.exec(s); if (m) return { id: "m_" + m[1] + m[2], num: Math.max(1, Math.min(999, +m[3] || 1)) };
  if (!s.startsWith("DIB")) return null; const id = "d_" + s.slice(3).replace(/O/g, "0").replace(/[IL]/g, "1"); return pruebaXLab(id) ? { id, num: 1 } : null;
}
const codigoLab = (p, num) => (p.azar ? `LAB-${p.azar}-${num}` : `DIB-${p.fijo.match(/.{1,4}/g).join("-")}`);
const HECHOS_LAB = new Map();
function labDe(id, num) {
  const p = pruebaC(id); if (p.fijo) return abreLab(p.fijo); const k = id + num; let g = HECHOS_LAB.get(k); if (g) return g;
  let s = (Math.imul(num + 71, 2654435761) ^ (id.charCodeAt(2) * 7919 + id.charCodeAt(3) * 104729)) >>> 0; const al = (n) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * n); }, baraja = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = al(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }; for (let i = 0; i < 5; i++) al(2);
  g = azarL(p.azar[0], p.azar[1], al, baraja); if (HECHOS_LAB.size > 300) HECHOS_LAB.clear(); HECHOS_LAB.set(k, g); return g;
}
/* Paredes en centímetros, con la esquina de abajo a la izquierda en x0, y0. Las seguidas se juntan */
function murosLab(g, x0, y0) {
  const M = [], X = (i) => x0 + i * CEL_L, Y = (j) => y0 + j * CEL_L, linea = (n, hay, pon) => { for (let i = 0, a = -1; i <= n; i++) { const h = i < n && hay(i); if (h && a < 0) a = i; if (!h && a >= 0) { pon(a, i); a = -1; } } };
  for (let i = 0; i <= g.N; i++) linea(g.F, (j) => (i === 0 ? true : i === g.N ? j !== g.sale : !!g.mv[j * g.N + i - 1]), (a, b) => M.push([X(i), Y(a), X(i), Y(b)]));
  for (let j = 0; j <= g.F; j++) linea(g.N, (i) => (j === 0 || j === g.F ? true : !!g.mh[(j - 1) * g.N + i]), (a, b) => M.push([X(a), Y(j), X(b), Y(j)])); return M;
}
function sorteoLab(id, num) {
  const g = labDe(id, num), [W, H] = mesaC(pruebaC(id)), x0 = -W / 2, y0 = -H / 2, cen = (c) => [x0 + ((c % g.N) + 0.5) * CEL_L, y0 + (Math.floor(c / g.N) + 0.5) * CEL_L], x1 = x0 + g.N * CEL_L, w = W / 2, h = H / 2, [ix, iy] = cen(g.ini);
  const t = { k: "M", x0, x1, ya: 0, dist: distL(g), ini: g.ini, N: g.N, F: g.F }; return { cosas: [], zonas: [], bloques: [], piedras: [], lomas: [], rectas: [], franjas: [], tramos: [t], total: 4, H, x0, ini: { x: ix, y: iy }, meta: g.sale >= 0 ? x1 : Infinity, ysale: g.sale >= 0 ? y0 + (g.sale + 0.5) * CEL_L : 0, ban: g.ban >= 0 ? cen(g.ban) : null, muros: [...murosLab(g, x0, y0), [-w, -h, w, -h], [w, -h, w, h], [w, h, -w, h], [-w, h, -w, -h]] };
}

/* ---------- La respuesta: un programa por casillas, según la idea que haga falta ---------- */
function progLab(g, idea, flojo) {
  const arm = { forma: flojo ? "redondo" : "flecha", tam: "mediano", ruedas: "lisas", motor: "medios", frente: "", sens: ["frente", "lados", "giro", "vueltas"] }, T = TAMANOS_L[arm.tam], V = bVarO, S = bPonO, U = bUsa, C = bCa, vm = flojo ? 95 : 160, rueda = (veloL(arm) * vm) / 2550, cond = (l, op, r) => ({ l, op, r: typeof r === "object" ? r : bNum(r) }), alto = [...bMover(0, 0), ...bEspera(0.15)];
  const lat = Math.floor(15 - T.r - 0.9), freno = Math.max(3, Math.round(15 - T.L + rueda));
  const lado = (s, d) => (flojo ? [] : [bSi(cond(bS(s), "<", 14), [C("centro", d > 0 ? lat : bS(s), "-", d > 0 ? bS(s) : lat), C("centro", V("centro"), "*", 5), C("error", V("error"), "+", V("centro"))])]);
  const funs = [
    { name: "girar", body: [C("error", V("rumbo"), "-", bS("ru")), bHasta({ ...cond(V("error"), "<", 2), y: "y", l2: V("error"), op2: ">", r2: bNum(-2) }, [bSi(cond(V("error"), ">", 14), bMover(-110, 110), [bSi(cond(V("error"), "<", -14), bMover(110, -110), [bSi(cond(V("error"), ">", 0), bMover(-52, 52), bMover(52, -52))])]), C("error", V("rumbo"), "-", bS("ru"))]), ...alto] },
    { name: "izquierda", body: [bSu("rumbo", 90), U("girar")] }, { name: "derecha", body: [bSu("rumbo", -90), U("girar")] },
    { name: "avanzar casilla", body: [C("llega", bS("av"), "+", Math.round(30 - rueda)), bHasta({ ...cond(bS("av"), ">", V("llega")), y: "o", l2: bS("df"), op2: "<", r2: bNum(freno) }, [C("error", V("rumbo"), "-", bS("ru")), C("error", V("error"), "*", 5), ...(flojo ? [] : [bSi(cond(bS("dd"), "<", 14), lado("dd", 1)[0].then, lado("di", -1))]), C("izq", vm, "-", V("error")), C("der", vm, "+", V("error")), bMv(V("izq"), V("der"))]), ...alto] },
  ];
  const libre = Math.round(15 - T.L) + 9, ancho = Math.round(15 - T.r) + 9, A = U("avanzar casilla"), hueco = (s) => bCo(s, ">", ancho);
  const mano = (m, giros) => { const s = m > 0 ? "dd" : "di", a = m > 0 ? "derecha" : "izquierda", b = m > 0 ? "izquierda" : "derecha"; return bSi(giros ? bYa(cond(V("rumbo"), ">", 0), "y", hueco(s)) : hueco(s), [U(a), A], [bSi(bCo("df", ">", libre), [A], [U(b)])]); };
  let setup = [S("rumbo", 0)], loop; const t = idea ? idea.t : "der";
  if (t === "ruta") { loop = []; let d = 0; funs.push({ name: "avanzar varias", body: [{ type: "rep", n: 1, v: V("casillas"), body: [A] }] }); for (const [k, n] of idea.r) { const q = (k - d + 4) & 3; if (q === 1) setup.push(U("izquierda")); else if (q === 3) setup.push(U("derecha")); else if (q === 2) setup.push(U("izquierda"), U("izquierda")); d = k; setup.push(S("casillas", n), U("avanzar varias")); } setup.push(...bMover(0, 0)); }
  else if (t === "cambia") { setup.push(S("casillas", 0)); funs[3].body.push(bSu("casillas", 1)); loop = [bSi(cond(V("casillas"), "<", idea.k), [mano(1)], [mano(-1)])]; }
  else loop = [mano(t === "izq" ? -1 : 1, t === "giros")];
  return { arm, setup, loop, funs };
}
/* El mejor programa para un laberinto. Los que salen al azar usan una idea que sirve para cualquier número */
const ideaLab = (id) => { const p = pruebaC(id); if (p.azar) return { t: p.azar[1] === "I" ? "giros" : "der" }; return p.lab ? ideaL(abreLab(p.fijo)) : { t: "der" }; };
