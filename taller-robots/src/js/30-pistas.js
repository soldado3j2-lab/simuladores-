"use strict";
/* Pistas: puntos en centímetros de una mesa de 240 × 170 (el centro es 0,0). Salen de una curva cerrada; la línea es cinta negra de 2,4 cm.
   Para agregar otra basta una entrada más. «esquinas» une los puntos con rectas y redondea las esquinas con ese radio; «salida» es dónde
   está la meta, en centímetros desde el comienzo de la curva (que quede en un tramo recto). «tierra» son manchas [x, y, radio] que frenan y resbalan. */
const MESA = [240, 170], CINTA = 2.4;
const PISTAS = {
  ovalo: { nombre: "Óvalo", que: "Rectas largas y curvas abiertas", salida: 100, esquinas: 42, puntos: [[-100, -62], [100, -62], [100, 62], [-100, 62]] },
  serpiente: { nombre: "Serpiente", que: "Una curva tras otra", salida: 12, puntos: [[-95, -55], [-60, -66], [-32, -38], [-4, -10], [24, -38], [52, -66], [92, -52], [98, -8], [70, 16], [84, 50], [48, 64], [18, 38], [-10, 64], [-42, 58], [-52, 24], [-86, 12], [-104, -22]] },
  esquinas: { nombre: "Esquinas", que: "Giros de 90 grados muy cerrados", salida: 32, esquinas: 5, puntos: [[-100, -62], [0, -62], [0, -20], [55, -20], [55, -62], [100, -62], [100, 62], [30, 62], [30, 20], [-35, 20], [-35, 62], [-100, 62]] },
  campo: { nombre: "Campo", que: "Tramos de tierra que frenan y resbalan: importan la fuerza y el tamaño de las ruedas", salida: 60, esquinas: 24, tierra: [[-32, 64, 26], [4, 60, 24], [96, 2, 27], [30, -34, 25], [-8, -30, 24], [-100, 22, 22]], puntos: [[100, -62], [100, 62], [-100, 62], [-100, -20], [-62, -62], [-30, -30], [40, -30], [62, -62]] },
};
/* Campos de misión: sin vuelta que dar. «salida» es [x, y, ángulo] del robot; «cintas», rayas negras [x1, y1, x2, y2, ancho];
   «meta»: llegar a un círculo, detenerse en él (quieto) o detenerse sobre negro (negro) */
const ARENAS = {
  recta: { nombre: "Recta", salida: [-90, 0, 0], cintas: [], meta: { x: 60, y: 0, r: 14 } },
  giro: { nombre: "Esquina", salida: [-80, -45, 0], cintas: [], meta: { x: 10, y: 40, r: 20, quieto: true } },
  franja: { nombre: "Franja negra", salida: [-90, 0, 0], cintas: [[50, -40, 50, 40, 16]], meta: { x: 50, y: 0, r: 14, quieto: true, negro: true } },
};
/* Campos de los ejercicios de Aprende. pasa: círculos por los que hay que ir antes, en orden. zona: la raya negra también tiene que ser la de la meta.
   blanco: detenerse fuera de lo negro. pared: { x, mueve(t) } mide y choca el sensor de distancia; cerca: [mín, máx] cm a los que hay que parar;
   lejos: cm a los que hay que ir después de acercarse; sigue: segundos que hay que mantener la distancia */
const rayaV = (x, w = 8) => [x, -45, x, 45, w], aFranja = (x) => ({ salida: [-90, 0, 0], cintas: [rayaV(x, 14)], meta: { x, y: 0, r: 14, quieto: true, negro: true } });
const aCuenta = (L, k, mas = {}) => ({ salida: [-105, 0, 0], cintas: L.map(([x, w]) => rayaV(x, w)), meta: { x: L[k][0], y: 0, r: L[k][1] / 2 + 5, quieto: true, negro: true, zona: true, ...mas } });
const CASILLA = 56, MURO = 2, SEMILLAS = 999, MESA_LAB = [336, 236];
const aPared = (x, m, y0 = -100) => ({ salida: [y0, 0, 0], cintas: [], pared: { x, ...(m.mueve ? { mueve: m.mueve } : {}) }, meta: { x: 0, y: 0, r: 1, quieto: true, ...m, mueve: undefined } });
Object.assign(ARENAS, {
  e_cerca: { salida: [-90, 0, 0], cintas: [], meta: { x: 20, y: 0, r: 13, quieto: true } },
  e_derecha: { salida: [-80, 45, 0], cintas: [], meta: { x: 10, y: -40, r: 18, quieto: true } },
  e_vuelta: { salida: [-60, 0, 0], cintas: [], meta: { x: -55, y: 0, r: 15, quieto: true, pasa: [[55, 0, 13]] } },
  e_cuadro: { salida: [-35, -35, 0], cintas: [], meta: { x: -35, y: -30, r: 20, quieto: true, pasa: [[35, -35, 20], [35, 35, 20], [-35, 35, 20]] } },
  e_franja1: aFranja(35), e_franja2: aFranja(-25), e_franja3: aFranja(85),
  ...Object.fromEntries([[-10], [55], [-50]].map(([x], i) => ["e_sale" + (i + 1), { salida: [-95, 0, 0], cintas: [[-119, 0, x, 0, 90]], meta: { x: 0, y: 0, r: 1, quieto: true, blanco: true, max: x + 45 } }])),
  e_dos1: aCuenta([[-50, 8], [10, 8], [70, 8]], 1), e_dos2: aCuenta([[-60, 8], [50, 8], [95, 8]], 1), e_dos3: aCuenta([[0, 8], [40, 8], [90, 8]], 1),
  e_tres1: aCuenta([[-60, 6], [-15, 24], [30, 6], [80, 10]], 2), e_tres2: aCuenta([[-60, 26], [0, 6], [18, 6], [70, 12]], 2), e_tres3: aCuenta([[-70, 6], [-40, 10], [40, 20], [90, 6]], 2),
  e_regresa1: aCuenta([[-50, 8], [0, 8], [50, 8]], 0, { pasa: [[50, 0, 14]] }), e_regresa2: aCuenta([[-60, 8], [30, 8], [80, 8]], 0, { pasa: [[80, 0, 14]] }),
  /* junto a una pared: derecha, y con un quiebre hacia afuera */
  e_muro1: { salida: [-140, -30, 0.12], mesa: MESA_LAB, tiempo: 45, cintas: [], muros: [[-160, -52, 160, -52]], meta: { x: 128, y: -32, r: 18 } },
  e_muro2: { salida: [-140, 0, -0.1], mesa: MESA_LAB, tiempo: 45, cintas: [], muros: [[-160, -22, -20, -22], [-20, -22, 30, -52], [30, -52, 160, -52]], meta: { x: 128, y: -32, r: 18 } },
  e_pared1: aPared(40, { cerca: [8, 30] }), e_pared2: aPared(95, { cerca: [8, 30] }), e_pared3: aPared(-20, { cerca: [8, 30] }),
  e_suave1: aPared(90, { cerca: [4, 12] }), e_suave2: aPared(20, { cerca: [4, 12] }),
  e_sigue1: aPared(-55, { sigue: 12, cerca: [8, 60], mueve: (t) => 12 * Math.max(0, Math.min(t - 1, 10)) }), e_sigue2: aPared(-15, { sigue: 12, cerca: [8, 60], mueve: (t) => 45 * Math.sin(t * 0.45) }, -50),
  e_rebote1: aPared(70, { cerca: [0, 22], lejos: [60, 85] }), e_rebote2: aPared(20, { cerca: [0, 22], lejos: [60, 85] }),
});
/* Tableros de sumo (los simula 42-sumo.js). modo: solo, buscar, empujar o combate */
const SUMO_R = 54, SUMO_BORDE = 4;
Object.assign(ARENAS, {
  s_borde: { nombre: "Sumo: solo", sumo: "solo" }, s_buscar: { nombre: "Sumo: buscar", sumo: "buscar" }, s_empujar: { nombre: "Sumo: empujar", sumo: "empujar" }, s_combate: { nombre: "Combate", sumo: "combate" },
});
/* Laberintos: casillas de 56 cm, en una mesa más grande, con una sola salida, a la derecha. El número («semilla») siempre arma el mismo, así todo el curso puede correr el 27.
   Todo camino está unido a las paredes de afuera: seguir una pared siempre saca. Con línea, el laberinto ocupa la mitad de la mesa y la línea la otra mitad: las dos partes cuentan. La línea empieza antes de la salida. */

function laberinto(sem, linea, max = 99) {
  const C = linea ? 3 : 5, F = 4, X0 = -MESA_LAB[0] / 2 + 2, Y0 = -CASILLA * 2; let s = (sem * 2654435761) >>> 0; const az = (n) => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], k = (c, f) => f * C + c, abre = new Set(), vista = new Set([0]), P = [[0, 0]], une = (a, b) => (a < b ? a + "-" + b : b + "-" + a);
  while (P.length) { const [c, f] = P[P.length - 1], L = D.map(([x, y]) => [c + x, f + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < C && y < F && !vista.has(k(x, y))); if (!L.length) { P.pop(); continue; } const [x, y] = L[az(L.length)]; vista.add(k(x, y)); abre.add(une(k(c, f), k(x, y))); P.push([x, y]); }
  const lejos = (de) => { const R = Array(C * F).fill(-1), Q = [de]; R[de] = 0; for (const q of Q) { const c = q % C, f = (q - c) / C; for (const [x, y] of D) { const u = c + x, v = f + y; if (u >= 0 && v >= 0 && u < C && v < F && R[k(u, v)] < 0 && abre.has(une(q, k(u, v)))) { R[k(u, v)] = R[q] + 1; Q.push(k(u, v)); } } } return R; };
  /* entrada y salida: las más lejanas entre sí, sin pasar de max casillas */
  let mejor = null; for (let f = 0; f < F; f++) { const R = lejos(k(0, f)); for (let g = 0; g < F; g++) { const n = R[k(C - 1, g)]; if (!mejor || (n <= max && (mejor.n > max || n > mejor.n)) || (n > max && n < mejor.n)) mejor = { f, g, n }; } }
  const fin = lejos(k(C - 1, mejor.g)), M = [], x = (c) => X0 + c * CASILLA, y = (f) => Y0 + f * CASILLA, ini = k(0, mejor.f);
  for (let f = 0; f <= F; f++) for (let c = 0; c < C; c++) if (f === 0 || f === F || !abre.has(une(k(c, f - 1), k(c, f)))) M.push([x(c), y(f), x(c + 1), y(f)]);
  for (let c = 0; c <= C; c++) for (let f = 0; f < F; f++) if (c === 0 || (c === C && f !== mejor.g) || (c > 0 && c < C && !abre.has(une(k(c - 1, f), k(c, f))))) M.push([x(c), y(f), x(c), y(f + 1)]);
  /* tramos seguidos se juntan en una sola pared */
  const J = []; for (const m of M) { const u = J.find((q) => (q[2] === m[0] && q[3] === m[1] && (q[0] === m[2] || q[1] === m[3]) && (q[0] === q[2]) === (m[0] === m[2]))); if (u) { u[2] = m[2]; u[3] = m[3]; } else J.push([...m]); }
  const ys = y(mejor.g) + CASILLA / 2, xs = x(C), sig = D.findIndex(([a, b]) => { const u = a, v = mejor.f + b; return u >= 0 && v >= 0 && v < F && abre.has(une(ini, k(u, v))) && fin[k(u, v)] === fin[ini] - 1; });
  let cintas = [], meta = { x: xs + 24, y: ys, r: 26 };
  if (linea) { /* la línea llena la otra mitad de la mesa: baja (o sube), cruza y regresa, con esquinas redondas */
    const d = ys > 0 ? -1 : 1, R = 26, xa = xs + 48, xb = xs + 124, E = [[xs, ys], [xa, ys], [xa, d * 90], [xb, d * 90], [xb, -d * 62]], fy = -d * 62, xv = xb, A = [E[0]];
    for (let q = 1; q < 4; q++) { const [p, e, n] = [E[q - 1], E[q], E[q + 1]], u = [Math.sign(e[0] - p[0]), Math.sign(e[1] - p[1])], v = [Math.sign(n[0] - e[0]), Math.sign(n[1] - e[1])]; for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2), f = R * (1 - Math.sin(a)), g = R * (1 - Math.cos(a)); A.push([e[0] - u[0] * f + v[0] * g, e[1] - u[1] * f + v[1] * g]); } }
    A.push(E[4]); cintas = A.slice(1).map((q, i) => { const p = A[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0], p[1], q[0] + ((q[0] - p[0]) / l) * 0.6, q[1] + ((q[1] - p[1]) / l) * 0.6, CINTA]; }); for (const e of [1, -1]) cintas.push([xs - 50, ys + e * 26, xs + 1, ys, CINTA]); /* embudo: la encuentra el que sigue cualquiera de las dos paredes */ meta = { x: xv, y: fy, r: 16 }; }
  const total = fin[ini] + (linea ? 3 : 1);
  return { nombre: `Laberinto ${sem}${linea ? " con línea" : ""}`, lab: true, mesa: MESA_LAB, casillas: mejor.n + 1, tiempo: 120, muros: J, cintas, meta, salida: [x(0) + CASILLA / 2, y(mejor.f) + CASILLA / 2, sig < 0 ? 0 : (sig * Math.PI) / 2], total,
    faltan: (u, v) => { const c = Math.floor((u - X0) / CASILLA), f = Math.floor((v - Y0) / CASILLA); return c < 0 || f < 0 || f >= F ? 0 : c >= C ? total - 1 : Math.max(0, fin[ini] - fin[k(c, f)]); } };
}
/* Los fijos de las misiones y de Competir; «lab:27» y «lin:27» se arman al pedirlos */
Object.assign(ARENAS, {
  lab1: { ...laberinto(4, false, 7), nombre: "Corto" }, lab2: { ...laberinto(11, false), nombre: "Largo" }, lab3: { ...laberinto(6, true), nombre: "Laberinto y línea" },
  m_pared: { nombre: "Pared", salida: [-90, 0, 0], cintas: [], pared: { x: 45 }, meta: { x: 0, y: 0, r: 1, quieto: true, cerca: [3, 24] } },
  m_negra: { nombre: "Pared negra", salida: [-90, 0, 0], cintas: [], pared: { x: 60, negra: true }, meta: { x: 0, y: 0, r: 1, quieto: true, cerca: [15, 25] } },
  m_pasillo: { nombre: "Pasillo", lab: true, mesa: MESA_LAB, tiempo: 45, total: 7, muros: [[-150, -84, 18, -84], [-150, -28, -38, -28], [-150, -84, -150, -28], [18, -84, 18, 28], [-38, -28, -38, 84], [18, 28, 130, 28], [-38, 84, 130, 84]], cintas: [], salida: [-122, -56, 0], meta: { x: 148, y: 56, r: 24 }, faltan: (x, y) => (y < -28 ? Math.max(0, Math.min(2, Math.floor((x + 150) / 56))) : y < 28 && x < 18 ? 3 : x < 18 ? 4 : x < 74 ? 5 : 6) },
});
/* El mismo pasillo, al revés de lado: para los ejercicios de Aprende */
{ const p = ARENAS.m_pasillo; ARENAS.e_pasillo = { ...p, muros: p.muros.map(([a, b, c, d]) => [a, -b, c, -d]), salida: [-122, 56, 0], meta: { ...p.meta, y: -56 }, faltan: (x, y) => p.faltan(x, -y) }; }
const numLab = (id) => { const m = /^(lab|lin):(\d{1,3})$/.exec(id); return m && +m[2] >= 1 ? m : null; };
const existeArena = (id) => { if (Object.prototype.hasOwnProperty.call(ARENAS, id)) return true; const m = numLab(id); if (!m) return false; ARENAS[id] = laberinto(+m[2], m[1] === "lin"); return true; };
const datosPista = (id) => (existeArena(id) ? ARENAS[id] : PISTAS[id]);
function arenaLista(id) {
  const p = ARENAS[id]; if (p.sumo) return { id, abierta: true, sumo: p.sumo, cintas: [], enTierra: () => false, ejes: [], largo: 1, negro: (u, v) => (u * u + v * v < (SUMO_R - SUMO_BORDE) ** 2 ? 1 : 0) };
  const [x, y, a] = p.salida;
  return { id, abierta: true, meta: p.meta, pared: p.pared, muros: p.muros, mesa: p.mesa || MESA, lab: p.lab, tiempo: p.tiempo, faltan: p.faltan, cintas: p.cintas, enTierra: () => false, ejes: [], largo: p.total || 1, salida: { x, y, a }, negro: (u, v) => { for (const [x1, y1, x2, y2, w] of p.cintas) { const l = Math.hypot(x2 - x1, y2 - y1), cx = (x2 - x1) / l, cy = (y2 - y1) / l, t = (u - x1) * cx + (v - y1) * cy, n = Math.abs((u - x1) * cy - (v - y1) * cx); if (t >= 0 && t <= l && n <= w / 2) return 1; } return 0; } };
}
function curvaCerrada(p) {
  const P = p.puntos, n = P.length, C = [];
  if (p.esquinas) {
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], u = (q, s) => { const l = Math.hypot(q[0] - b[0], q[1] - b[1]); return [(q[0] - b[0]) / l * s + b[0], (q[1] - b[1]) / l * s + b[1]]; };
      const A = u(a, p.esquinas), B = u(c, p.esquinas);
      for (let k = 0; k <= 12; k++) { const t = k / 12, s = 1 - t; C.push([s * s * A[0] + 2 * s * t * b[0] + t * t * B[0], s * s * A[1] + 2 * s * t * b[1] + t * t * B[1]]); }
    }
  } else for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => P[(i + k + n) % n]);
    for (let k = 0; k < 14; k++) { const t = k / 14, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); C.push([f(0), f(1)]); }
  }
  return C;
}
/* Pista lista para simular: centros cada 1 cm y un mapa de la cinta cada 0,25 cm (leer un sensor es mirar una casilla) */
const listas = {};
function pistaLista(id) {
  if (listas[id]) return listas[id]; if (existeArena(id)) return (listas[id] = arenaLista(id));
  const C = curvaCerrada(PISTAS[id]), E = []; let resto = 0;
  for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = resto; for (; s < l; s += 1) E.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]); resto = s - l; }
  const R = 4, W = MESA[0] * R, H = MESA[1] * R, m = new Uint8Array(W * H), r = (CINTA / 2) * R;
  for (const [x, y] of E) { const cx = (x + MESA[0] / 2) * R, cy = (y + MESA[1] / 2) * R; for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) if (i >= 0 && j >= 0 && i < W && j < H && (i - cx) ** 2 + (j - cy) ** 2 <= r * r) m[j * W + i] = 1; }
  const k0 = PISTAS[id].salida, T = PISTAS[id].tierra || [], giraE = E.slice(k0).concat(E.slice(0, k0)), [p, q] = [giraE[0], giraE[3]];
  return (listas[id] = { id, enTierra: (x, y) => T.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < r * r), ejes: giraE, curva: C, largo: giraE.length, negro: (x, y) => { const i = Math.floor((x + MESA[0] / 2) * R), j = Math.floor((y + MESA[1] / 2) * R); return i >= 0 && j >= 0 && i < W && j < H ? m[j * W + i] : 0; }, salida: { x: p[0], y: p[1], a: Math.atan2(q[1] - p[1], q[0] - p[0]) } });
}
