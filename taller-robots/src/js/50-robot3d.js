"use strict";
/* Dibujo de los robots y de las pistas, en centímetros. Estilo de la cortadora láser: dos pisos de MDF, separadores, motores TT y piezas que encajan.
   Cada robot k usa los grupos «r{k}» (cuerpo), «i{k}» y «d{k}» (ruedas) y, si es 4 × 4, «I{k}» y «D{k}» (ruedas de adelante).
   El origen es el centro entre las ruedas motrices; x mira adelante, y a la izquierda, z arriba. */
const ANCHO_RUEDA = { chicas: 1.7, finas: 0.8, medianas: 2.2, anchas: 3.2, grandes: 1.5 };
/* Media silueta de cada chasis, de la punta a la cola: [x, y, radio de la esquina]. La otra mitad es un espejo y las llantas abren su propio espacio */
const SILUETAS = {
  compacto: [[8.6, 0], [8.6, 5, 2.4], [-4.8, 5, 1.8], [-4.8, 0]],
  largo: [[14.4, 0], [14.4, 4.2, 1.8], [9, 5.2, 4], [-6.4, 5.2, 2.2], [-6.4, 0]],
  ancho: [[10.2, 0], [10.2, 8.8, 3], [0, 8.8], [0, 6.6], [-6.2, 6.6, 2.4], [-6.2, 0]],
  redondo: Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * Math.PI; return [1.6 + Math.cos(a) * 8.8, Math.max(0, Math.sin(a) * 8.8)]; }),
  flecha: [[15.4, 0], [14.8, 1, 0.8], [5.6, 6.9, 1.6], [-5.4, 4.3, 1.4], [-4, 0]],
  cuatro: [[10.4, 0], [10.4, 6.6, 2.6], [-10.4, 6.6, 2.6], [-10.4, 0]],
};
const ejesDe = (r) => (es4(r) ? [EJE4 * 100, -EJE4 * 100] : [0]);
const anchoEn = (H, x) => { let m = Infinity; for (let i = 0; i + 1 < H.length; i++) { const a = H[i], b = H[i + 1], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (x < lo - 1e-6 || x > hi + 1e-6) continue; m = Math.min(m, hi - lo < 1e-6 ? Math.max(a[1], b[1]) : a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1])); } return m === Infinity ? 0 : m; };
/* Corta la media silueta en los x donde empieza y termina cada llanta y la mete hasta «n» */
function mediaSilueta(chasis, R, n, ejes) {
  let H = redondear(SILUETAS[chasis], true); const m = R + 0.5, S = [], den = (x) => ejes.some((e) => Math.abs(x - e) < m);
  for (let i = 0; i + 1 < H.length; i++) {
    const a = H[i], b = H[i + 1], c = ejes.flatMap((e) => [e + m, e - m]).map((x) => (Math.abs(b[0] - a[0]) < 1e-9 ? -1 : (x - a[0]) / (b[0] - a[0]))).filter((t) => t > 1e-6 && t < 1 - 1e-6).sort((x, y) => x - y), T = [0, ...c, 1];
    for (let k = 0; k + 1 < T.length; k++) { const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u = p(T[k]), v = p(T[k + 1]), d = den((u[0] + v[0]) / 2); for (const q of [u, v]) S.push(d ? [q[0], Math.min(n, q[1])] : q); }
  }
  return sinRepes(S);
}
const cerrar = (H) => sinRepes(H.concat(H.slice().reverse().map(([x, y]) => [x, -y])));
const medidas = (r) => { const R = PIEZAS.ruedas[r.ruedas].radio * 100, aw = ANCHO_RUEDA[r.ruedas], via = PIEZAS.chasis[r.chasis].via * 100, n = via / 2 - aw / 2 - 0.3, H = mediaSilueta(r.chasis, R, n, ejesDe(r)); return { R, aw, via, n, H, xf: Math.max(...H.map((p) => p[0])), xr: Math.min(...H.map((p) => p[0])) }; };

/* Aro y goma: contornos de frente, los mismos para el 3D y para el botón */
const giraP = (P, a) => P.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
const vueltas = (n, P) => Array.from({ length: n }, (_, i) => giraP(P, (i / n) * PI2));
function aroDe(t) {
  const R = PIEZAS.ruedas[t].radio * 100, ri = { chicas: 1.85, finas: R - 0.25, medianas: 2.5, anchas: 2.2, grandes: R - 0.45 }[t];
  const H = { chicas: () => vueltas(5, circulo(1.15, 0, 0.36, 10)), finas: () => vueltas(8, ranura(1.1, 0, ri - 0.6, 0, 0.45, 1.15)), medianas: () => vueltas(6, ranura(1.15, 0, 1.85, 0, 0.62, 0.95)), anchas: () => vueltas(5, ranura(1.05, 0, 1.55, 0, 0.6, 1)), grandes: () => vueltas(6, ranura(1.5, 0, ri - 1, 0, 0.8, 1.7)) }[t]();
  return { R, ri, H };
}
/* Caras: contorno (y a los lados, z arriba), dónde van los ojos y la boca */
const espejoT = (P) => P.concat(P.slice().reverse().map(([x, y, r]) => [-x, y, r]));
const sonrisa = (w, y, h, g) => { const n = 9, A = [], B = []; for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1; A.push([t * w, y - h * (1 - t * t)]); B.push([t * w, y - h * (1 - t * t) - g * (1 - 0.6 * t * t)]); } return B.concat(A.reverse()); };
const OJOS = [[-1.45, 3.1, 0.82], [1.45, 3.1, 0.82]];
const CARAS = {
  feliz: { c: [[3.6, 0], [3.6, 4.9, 1.4]], ojos: OJOS, boca: [sonrisa(1.5, 1.75, 0.6, 0.32)] },
  antenas: { c: [[3.6, 0], [3.6, 4.7, 0.6], [2.6, 4.7, 0.2], [2.6, 7.9, 0.5], [1.5, 7.9, 0.5], [1.5, 4.7, 0.2]], ojos: OJOS, boca: [sonrisa(1.4, 1.75, 0.5, 0.3)] },
  cuernos: { c: [[3.6, 0], [3.6, 4.6, 0.3], [3.9, 7.6, 0.25], [1.7, 5, 0.6]], ojos: OJOS, boca: [sonrisa(1.6, 1.7, 0.3, 0.45)] },
  gato: { c: [[3.6, 0], [3.7, 7.1, 0.35], [1.5, 4.9, 0.4]], ojos: OJOS, boca: [[[-0.35, 2.1], [0, 1.75], [0.35, 2.1]], sonrisa(0.55, 1.35, 0.35, 0.2).map(([x, y]) => [x - 0.62, y]), sonrisa(0.55, 1.35, 0.35, 0.2).map(([x, y]) => [x + 0.62, y]), ...[1, -1].flatMap((s) => [ranura(s * 1.9, 1.75, s * 3, 1.95, 0.16), ranura(s * 1.9, 1.3, s * 3, 1.15, 0.16)])] },
  sapo: { c: [[3.6, 0], [3.6, 4.3, 1], [3.4, 4.4], [3.4, 7, 1.45], [0.5, 7, 1.45], [0.5, 4.5, 0.2]], ojos: [[-1.95, 5.5, 0.85], [1.95, 5.5, 0.85]], boca: [sonrisa(2.5, 2.7, 1, 0.34)] },
  visor: { c: [[3.6, 0], [3.6, 3.4, 0.4], [3, 5.1, 1.2]], visor: 1, ojos: [[-1.3, 3.2, 0.5], [1.3, 3.2, 0.5]], boca: [-1.2, -0.6, 0, 0.6, 1.2].map((x) => ranura(x, 0.9, x, 1.6, 0.26)) },
  monstruo: { c: [[3.6, 0], [3.6, 5.6, 0.2], [2.4, 4.7, 0.2], [1.7, 6.2, 0.2], [0.7, 4.7, 0.2]], punta: [0, 6.8, 0.2], ojos: [[-1.5, 3.1, 1.05], [1.6, 3.2, 0.6]], boca: [[[-2.2, 1.5], [-1.5, 0.8], [-0.9, 1.2], [-0.3, 0.7], [0.3, 1.2], [0.9, 0.7], [1.5, 1.2], [2.2, 0.9], [2.2, 1.6], [1.5, 1.8], [0.9, 1.35], [0.3, 1.8], [-0.3, 1.35], [-0.9, 1.8], [-1.5, 1.45], [-2.2, 1.95]]] },
};
const caraDe = (k) => { const q = CARAS[k], D = q.c.concat(q.punta ? [q.punta] : []), I = q.c.slice().reverse().map(([x, y, r]) => [-x, y, r]), C = redondear(D.concat(I)); return { C, H: (q.visor ? [ranura(-2.3, 3.2, 2.3, 3.2, 1.5)] : q.ojos.map(([x, y, r]) => circulo(x, y, r, 18))).concat(q.boca), ojos: q.ojos, visor: q.visor }; };
/* Accesorios de arriba, de lado o de frente */
const ARCO = redondear([[3.1, 0], [4.5, 0], [3.8, 5.2, 0.9], [-3.8, 5.2, 0.9], [-4.5, 0], [-3.1, 0], [-2.7, 4.2, 0.6], [2.7, 4.2, 0.6]]);
const CABINA = redondear([[-3.8, 0], [4, 0], [4, 1.7, 0.2], [1.7, 5.6, 0.6], [-3.8, 5.6, 1.2]]), VENTANA = redondear([[-2.8, 1.5, 0.4], [2.9, 1.5, 0.4], [1.2, 4.6, 0.4], [-2.8, 4.6, 0.4]]);
const ALA = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [1.6 - 3.2 * t, 0.42 * Math.sin(Math.PI * Math.sqrt(1 - t)) + 0.75 * t * t]; }).concat([[-1.5, 0.55], [0, 0.02]]);
const GARRA = redondear([[0.2, -0.9, 0.3], [1.2, -0.7, 0.3], [3.2, -2, 0.7], [5.6, -1.1, 0.4], [6.2, 0.9, 0.2], [5.5, 0.9, 0.2], [4.8, -0.4, 0.4], [3.2, -1, 0.6], [1.6, 0.3, 0.5], [0.4, 0.9, 0.4], [-0.9, 0, 0.6]]);
const engrane = (r, n) => Array.from({ length: n * 4 }, (_, i) => { const a = (i / (n * 4)) * PI2, q = i % 4 < 2 ? r : r * 0.8; return [Math.cos(a) * q, Math.sin(a) * q]; });

const ACERO = { c: "#B9C0CA", br: 0.8 }, NEGRO = { c: "#22262E", br: 0.3 }, ORO = { c: "#D8B04A", br: 0.75 }, GOMA = { c: "#2A2D33", br: 0.1 }, COLOR_MOTOR = { rapidos: "#F5C518", medios: "#4FA3E0", fuertes: "#E8622C" };
/* fino: con todos los detalles (taller). sep: 0 armado, 1 desarmado (cada parte se aleja de las demás para ver cómo encaja) */
function robot3d(r, k, fino = true, sep = 0) {
  const M = new Modelo(fino), { R, aw, via, n, H, xf, xr } = medidas(r), c4 = es4(r), ejes = ejesDe(r), zb = R - 1.42, zs = zb + 4.3, e = 0.3, zt = zs + e, w = (x) => anchoEn(H, x);
  const capa = (x, y, z) => { M.d = [x * sep, y * sep, z * sep]; }, tubo = (pts, c, q = 0.2) => M.suelto({ f: "cable", p: [0, 0, 0], t: [1, 1, 1], r: q, c, pts });
  M.g = "r" + k;
  /* Material de las placas: madera con el canto quemado, pintada o acrílico */
  const P = r.material === "acrilico" ? { c: r.color, br: 0.9, a: 0.5 } : r.material === "pintado" ? { c: r.color, br: 0.35 } : { c: "#D9B07A", br: 0.12, tex: "madera" }, canto = r.material === "acrilico" ? oscuro(r.color, 1.25) : r.material === "pintado" ? oscuro(r.color, 0.7) : "#6B4424";
  const pinta = { c: r.color, br: 0.35 }, det = { c: r.color2, br: 0.35 }, placa = (C, h, pl, o, q = P, cq = canto, t = e) => M.placa(C, h, pl, o, t, q, q === P ? cq : undefined);
  const tornillo = (x, y, z) => M.cil(0.28, 0.2, "z", [x, y, z], ACERO, 6), espejo = (f) => { f(1); f(-1); };

  /* Piso de abajo */
  let xU = xf; while (xU > 3 && w(xU) < 3.7) xU -= 0.1; xU -= 0.35;
  const huecos = [], hueco = (h, x) => { if (h.every(([u, v]) => u < xf - 0.4 && u > xr + 0.4 && Math.abs(v) < w(u) - 0.4)) huecos.push(h); };
  if (xf - xU > 2) hueco(ranura(xU + 0.8, 0, xf - 1.4, 0, 1.6, 0.5)); espejo((s) => { hueco(circulo(xU - 1, s * 1.9, 0.18, 8)); hueco(circulo(xU - 1.8, s * 1.9, 0.18, 8)); });
  capa(0, 0, 4); placa(cerrar(H), huecos, "xy", [0, 0, zb]);
  /* Motores TT con su soporte */
  for (const ax of ejes) for (const s of [1, -1]) {
    capa(0, s * 3, 4); const ye = via / 2 - aw / 2 - 0.35, dir = c4 && ax > 0 ? -1 : 1, y = s * (ye - 0.94), mt = { c: COLOR_MOTOR[r.motores], br: 0.45 };
    placa(redondear([[-1.1, -1.12, 0.35], [2.6, -1.12, 0.35], [2.6, 1.12, 0.35], [-1.1, 1.12, 0.35]].map(([a, b, q]) => [a * dir, b, q])), [], "xz", [ax, y + 0.94, R], mt, 0, 1.88);
    M.cil(0.98, 2.2, "x", [ax + (dir > 0 ? 2.6 : -4.8), y, R], ACERO, fino ? 16 : 10); M.cil(0.8, 0.5, "x", [ax + (dir > 0 ? 4.7 : -5.2), y, R], { c: "#F4F6FA", br: 0.3 }, 10); M.cil(0.27, 0.9, "y", [ax, s > 0 ? ye - 0.1 : -ye - 0.8, R], { c: "#F4F6FA", br: 0.4 }, 8);
    if (fino) espejo((q) => M.cil(0.26, 0.14, "y", [ax + 2.05 * dir, y + (s > 0 ? 0.92 : -1.06), R + q * 0.88], ACERO, 6));
    placa(redondear([[1.75, zb + e, 0.1], [2.95, zb + e, 0.1], [2.95, zs, 0.1], [1.75, zs, 0.1]].map(([a, b, q]) => [a * dir, b, q])), [], "xz", [ax, s * (ye - 2.02) + 0.15, 0]);
  }
  /* Apoyo de adelante */
  if (!c4) {
    capa(0, 0, 1); const xa = Math.min(xU - 1.3, 10.5), z0 = zb;
    if (r.apoyo === "patin") placa(redondear([[-1.6, z0, 0.1], [-1.2, 0.5, 0.7], [0, 0, 0.8], [1.2, 0.5, 0.7], [1.6, z0, 0.1]]), [], "xz", [xa, 0.3, 0], P, canto, 0.6);
    else if (r.apoyo === "bola") { const rb = Math.min(0.75, z0 * 0.55); placa(ranura(0, -1.3, 0, 1.3, 1), [], "xy", [xa, 0, z0 - 0.2], ACERO, 0, 0.2); M.cil(rb + 0.2, Math.max(0.2, z0 - 0.2 - rb * 0.8), "z", [xa, 0, rb * 0.8], ACERO); M.bola(rb, [xa, 0, rb], { c: "#E8ECF2", br: 1 }); }
    else { const rb = Math.min(0.85, z0 * 0.42); M.cil(0.8, 0.25, "z", [xa, 0, z0 - 0.25], ACERO); espejo((s) => placa(redondear([[0.5, z0 - 0.25], [-0.7, z0 - 0.25], [-0.9, rb - 0.3, 0.2], [-0.3, rb - 0.3, 0.2]]), [], "xz", [xa, s * 0.42 + 0.05, 0], ACERO, 0, 0.1)); M.cil(rb, 0.6, "y", [xa - 0.55, -0.3, rb], NEGRO); }
  }
  /* Baterías entre los dos pisos */
  capa(0, 0, 7.5); const Lb = { nueve: 4.9, pilas: 6, litio: 7.2 }[r.bateria], bx = c4 ? -1.2 : xr + 0.7 + Lb / 2, z1 = zb + e;
  if (r.bateria === "nueve") { M.caja([bx - 0.2, 0, z1], [4.5, 2.6, 1.75], { c: "#2B2F3A", br: 0.6 }); M.caja([bx - 1.6, 0, z1 + 0.01], [1.5, 2.64, 1.77], ORO); espejo((s) => M.cil(0.35, 0.35, "x", [bx + 2.05, s * 0.6, z1 + 0.9], ACERO, 8)); }
  else if (r.bateria === "pilas") { M.caja([bx, 0, z1], [5.9, 3.2, 0.35], NEGRO); espejo((s) => M.caja([bx + s * 2.9, 0, z1], [0.2, 3.2, 2.4], NEGRO)); for (const [y, z, i] of [[0.78, 1, 0], [-0.78, 1, 1], [0.78, 2.45, 1], [-0.78, 2.45, 0]]) { const x0 = bx - 2.6; M.cil(0.7, 5, "x", [x0, y, z1 + z], { c: "#2B2F3A", br: 0.7 }); M.torno([[0.71, 0], [0.72, 0], [0.72, 1.7], [0.71, 1.7]], fino ? 18 : 10, "x", [x0 + (i ? 3.25 : 0.05), y, z1 + z], ORO); M.cil(0.25, 0.2, "x", [i ? x0 + 5 : x0 - 0.2, y, z1 + z], ACERO, 6); } }
  else { M.caja([bx, 0, z1], [7.1, 4, 0.5], NEGRO); espejo((s) => { M.cil(0.9, 6.5, "x", [bx - 3.25, s * 0.96, z1 + 1.15], { c: s > 0 ? "#3B7DD8" : "#4FB3D9", br: 0.6 }); M.caja([bx + s * 3.45, 0, z1], [0.2, 4, 1.7], NEGRO); }); }
  /* Controlador de motores entre los pisos */
  const xd = c4 ? 5 : xU - 2.4; if (xd - 1.6 > bx + Lb / 2 - 0.3) { const kc = r.controlador, C = { l298: ["#B3262E", 3, 3.2], l293: ["#1F4FA8", 2.8, 3.2], drv: ["#5E2F8F", 1.9, 2.4], tb: ["#23613A", 2.1, 2.6] }[kc]; M.caja([xd, 0, z1 + 0.35], [C[1], C[2], 0.16], { c: C[0], br: 0.4 });
    if (kc === "l298") { M.caja([xd, 0, z1 + 0.5], [1.9, 0.7, 1.7], { c: "#2B2F3A", br: 0.4 }); espejo((s) => M.caja([xd, s * 1.25, z1 + 0.5], [2, 0.6, 0.8], { c: "#2E8B57", br: 0.4 })); } else { M.caja([xd, 0, z1 + 0.5], kc === "l293" ? [1.9, 0.7, 0.4] : [0.7, 0.6, 0.15], NEGRO); espejo((s) => M.caja([xd, s * (C[2] / 2 - 0.2), z1 + 0.5], [C[1] - 0.4, 0.25, 0.35], ORO)); } }
  /* Separadores con sus tornillos */
  const pos = [[xU - 1.2, w(xU - 1.2) - 0.75], [xr + 1.3, w(xr + 1.3) - 0.75]]; capa(0, 0, 7.5); for (const [x, y] of pos) espejo((s) => { M.cil(0.3, 4, "z", [x, s * y, zb + e], ORO, 6); });
  capa(0, 0, 11); for (const [x, y] of pos) espejo((s) => tornillo(x, s * y, zt));

  /* Piso de arriba: la misma silueta hasta donde entra la cara */
  const Hs = sinRepes([[xU, 0], [xU, w(xU)]].concat(H.filter((p) => p[0] < xU - 0.01))), xa = xU - 4.6, hs = [], libre = xa - 3.7 - xr; let xp = null;
  const cabe = (h) => { if (h.every(([u, v]) => u < xU - 0.3 && u > xr + 0.4 && Math.abs(v) < anchoEn(Hs, u) - 0.4) && !pos.some(([x, y]) => h.some(([u, v]) => Math.hypot(u - x, Math.abs(v) - y) < 0.45))) hs.push(h); };
  if (libre > 6.6) xp = xa - 3.7 - 2.6; const x1 = xp == null ? xa - 3.9 : xp - 2.8; for (let x = x1 - 0.5; x > xr + 1; x -= 1.15) { const a = Math.min(2.4, w(x) - 1.7); if (a > 0.8) cabe(ranura(x, -a, x, a, 0.55)); }
  espejo((s) => { for (let x = xa + 2.4; x > xa - 3; x -= 1.7) cabe(ranura(x, s * 3.35, x - 0.8, s * 3.35, 0.4)); });
  capa(0, 0, 10); placa(cerrar(Hs), hs, "xy", [0, 0, zs]);

  /* Electrónica de arriba */
  capa(0, 0, 14); const zu = zt + 0.55, pcb = { c: "#0B7F8E", br: 0.4 };
  for (const [x, y] of [[-1.9, 2.3], [-1.9, -2.3], [3.1, 1.9], [3.1, -0.9]]) M.cil(0.28, 0.55, "z", [xa + x, y, zt], { c: "#F2F2EE", br: 0.3 }, 6);
  M.placa(redondear([[-3.43, -2.67, 0.15], [3.1, -2.67, 0.15], [3.43, -2.3], [3.43, 2.2], [3.1, 2.67, 0.15], [-3.43, 2.67, 0.15]]), [], "xy", [xa, 0, zu], 0.16, pcb, "#075660");
  const za = zu + 0.16; M.caja([xa - 2.9, 1.15, za], [1.6, 1.2, 1.09], ACERO); M.caja([xa - 2.7, -1.9, za], [1.4, 0.9, 1.1], NEGRO); M.caja([xa + 0.9, 2.41, za], [4.5, 0.25, 0.85], NEGRO); M.caja([xa + 1.2, -2.41, za], [3.7, 0.25, 0.85], NEGRO); M.caja([xa + 1.5, -0.85, za], [3.5, 0.9, 0.4], NEGRO);
  if (fino) { M.caja([xa - 2.5, 2.3, za], [0.5, 0.5, 0.3], { c: "#D43D2F", br: 0.5 }); M.cil(0.33, 0.6, "z", [xa - 1.4, -1.2, za], ACERO, 10); M.cil(0.33, 0.6, "z", [xa - 1.4, -2, za], ACERO, 10); M.caja([xa - 0.8, 0.6, za], [0.4, 1.1, 0.35], ACERO); M.caja([xa + 3, 0, za], [0.5, 0.75, 0.6], NEGRO); for (let i = 0; i < 14; i++) espejo((s) => M.caja([xa - 0.05 + i * 0.25, -0.85 + s * 0.5, za], [0.1, 0.12, 0.2], ACERO)); }
  M.caja([xa + 0.4, 1.5, za], [0.3, 0.2, 0.15], { c: "#7CFF9B", br: 0.9, sin: true });
  if (xp != null) { /* protoboard mini */ M.caja([xp, 0, zt], [4.7, 3.5, 0.85], { c: "#F4F4F0", br: 0.25 }); M.caja([xp, 0, zt + 0.84], [4.5, 0.25, 0.02], { c: "#C9CDD4" }); if (fino) for (let i = 0; i < 16; i++) espejo((s) => { for (let j = 0; j < 4; j++) M.caja([xp - 2 + i * 0.267, s * (0.35 + j * 0.3), zt + 0.84], [0.1, 0.1, 0.02], { c: "#5B6370" }); }); }
  const xi = xr + 2.5, yi = -(Math.min(w(xi), w(xi + 1)) - 1); if (xp == null || xi < xp - 3.2 || -yi > 2.5) { M.caja([xi, yi, zt], [2, 1.3, 0.25], NEGRO); M.placa(redondear([[-0.75, 0], [0.75, 0], [0.75, 0.45, 0.1], [-0.75, 0.2, 0.1]]), [], "xz", [xi, yi + 0.42, zt + 0.25], 0.84, { c: "#D43D2F", br: 0.5 }); }

  /* Cara: los ojos se encienden cuando su sensor ve la línea */
  capa(5, 0, 8); const q = caraDe(r.cara), zc = zb + e; placa(q.C, q.H, "yz", [xU, 0, zc], pinta); M.caja([xU - 0.32, 0, zc + 0.2], [0.12, 6, r.cara === "sapo" ? 3 : 4], { c: "#15181E" }); if (r.cara === "sapo") espejo((s) => M.cil(1.2, 0.12, "x", [xU - 0.3, s * 1.95, zc + 5.5], { c: "#15181E" }));
  const Sn = sensoresDe(r), pinOjo = (y) => (Sn.length === 1 ? 2 : y > 0 ? 2 : 3);
  for (const [y, z, ro] of q.ojos) { if (!q.visor) M.cil(ro * 0.93, 0.3, "x", [xU - 0.06, y, zc + z], { c: "#FDFDFB", br: 0.7 }); const rp = q.visor ? 0.42 : ro * 0.48; M.suelto({ f: "cil", p: [xU + (q.visor ? 0.05 : 0.27), y, zc + z - rp], t: [rp * 2, rp * 2, 0.16], eje: "x", c: q.visor ? "#5A1E1E" : "#14171C", ce: q.visor ? "#FF4B3A" : "#19B34A", luz: 2.2, id: `o${k}_${pinOjo(y)}`, sin: true }); if (fino && !q.visor) M.bola(ro * 0.15, [xU + 0.36, y + ro * 0.2, zc + z + ro * 0.2], { c: "#FFFFFF", br: 0.9, sin: true }); }

  if (r.dist) { /* sensor ultrasónico: queda como una boca con dos cilindros */
    const xs = xU + 0.55, zs2 = zc + 0.05; M.caja([xs, 0, zs2], [0.16, 4.5, 2], { c: "#1F5FA8", br: 0.4 }); espejo((s) => { M.cil(0.8, 1.15, "x", [xs + 0.08, s * 1.3, zs2 + 1], { c: "#C9CED6", br: 0.8 }, fino ? 20 : 12); M.cil(0.62, 0.04, "x", [xs + 1.23, s * 1.3, zs2 + 1], { c: "#3A3F47", br: 0.2, sin: true }, fino ? 18 : 10); }); if (fino) M.caja([xs + 0.12, 0, zs2 + 1.3], [0.2, 0.9, 0.35], ACERO);
  }

  /* Accesorio de arriba */
  capa(0, 0, 21); const VIDRIO = { c: "#BFE3EE", br: 0.95, a: 0.34 };
  if (r.arriba === "jaula") { for (const s of [1, -1]) placa(ARCO, [], "yz", [xa + s * 3.6 - 0.15, 0, zt], pinta); placa(rectangulo(xa, 0, 8.8, 7.6, 1.2), [-2.8, -1.4, 0, 1.4, 2.8].map((x) => ranura(xa + x, -2.2, xa + x, 2.2, 0.75)), "xy", [0, 0, zt + 5.2], pinta); if (fino) for (const s of [1, -1]) espejo((t) => tornillo(xa + s * 3.6, t * 3.1, zt + 5.5)); }
  else if (r.arriba === "cabina") { espejo((s) => placa(CABINA, [VENTANA], "xz", [xa, s * 3.75 + 0.15, zt], pinta)); placa(rectangulo(xa - 1.05, 0, 5.9, 8.4, 0.6), [ranura(xa - 1, -1.6, xa - 1, 1.6, 1)], "xy", [0, 0, zt + 5.6], det); placa(rectangulo(0, 0.85, 7.2, 1.7, 0.2), [], "yz", [xa + 3.9, 0, zt], pinta); espejo((s) => M.cil(0.5, 0.25, "x", [xa + 4.15, s * 2.5, zt + 0.95], { c: "#FFF3B8", br: 0.9 })); M.placa([[4, 1.7], [4.12, 1.76], [1.82, 5.62], [1.7, 5.56]], [], "xz", [xa, 3.5, zt], 7, VIDRIO, "#BFE3EE"); }
  else if (r.arriba === "aleron") { const xl = xr + 1.9, yl = Math.min(3.6, w(xl) - 0.9); espejo((s) => placa(redondear([[-0.9, 0], [1.1, 0], [0.4, 3.4, 0.2], [-1.1, 3.4, 0.2]]), [], "xz", [xl, s * yl + 0.15, zt], pinta)); M.placa(ALA.map(([x, z]) => [x * 1.15, z * 1.1]), [], "xz", [xl - 0.3, 6.2, zt + 3.4], 12.4, det, oscuro(r.color2, 0.92)); espejo((s) => placa(redondear([[-2.1, -0.6, 0.3], [1.9, -0.6, 0.5], [1.6, 1.1, 0.5], [-2.1, 1.6, 0.3]]), [], "xz", [xl - 0.3, s * 6.2 + 0.15, zt + 3.5], pinta)); }
  else if (r.arriba === "cupula") { espejo((s) => { for (const x of [-3.5, 3.2]) { M.cil(0.25, 2.9, "z", [xa + x, s * 3.3, zt], ACERO, 6); tornillo(xa + x, s * 3.3, zt + 3.2); } }); M.placa(rectangulo(xa - 0.1, 0, 8.4, 7.6, 1.1), [], "xy", [0, 0, zt + 2.9], 0.3, { ...VIDRIO, a: 0.42 }, r.color2); }
  else if (r.arriba === "bandera") { const x = xr + 1.3, y = pos[1][1]; M.cil(0.16, 11, "z", [x, y, zt], ACERO, 8); M.bola(0.32, [x, y, zt + 11.1], ORO); M.placa(Array.from({ length: 9 }, (_, i) => [-i * 0.68, 0.22 * Math.sin(i)]).concat(Array.from({ length: 9 }, (_, i) => [-(8 - i) * 0.68, 0.22 * Math.sin(8 - i) - 3.4])), [redondear([[-1.6, -1.1], [-3.4, -1.7], [-1.6, -2.3]])], "xz", [x, y + 0.06, zt + 10.7], 0.12, det); }

  /* Sensores IR en su brazo: el lugar es el mismo que usa la física */
  const av = r.avance, an = Math.max(1.6, (r.sensores === 1 ? 0 : r.separacion) + 1.7), zm = zb - e; capa(4, 0, 0);
  if (av > xf - 1.4) placa(redondear([[xf - 3.4, -1, 0.3], [av, -1, 0.1], [av, 1, 0.1], [xf - 3.4, 1, 0.3]]), av - xf > 1.6 ? [ranura(xf - 2, 0, av - 1.1, 0, 0.6)] : [], "xy", [0, 0, zm]);
  placa(rectangulo(av, 0, 1.4, an, 0.5), [], "xy", [0, 0, zm - (av > xf - 1.4 ? 0.3 : 0)]); const zq = zm - (av > xf - 1.4 ? 0.3 : 0);
  for (const s of Sn) { const y = s.y * 100, alto = Math.max(0.45, zq - 0.45); M.caja([av, y, zq - alto], [0.18, 1.3, alto], { c: "#1D4C9E", br: 0.4 }); M.caja([av - 0.25, y - 0.3, zq - alto * 0.6], [0.35, 0.45, 0.4], { c: "#3F7BDB", br: 0.4 }); M.bola(0.24, [av + 0.15, y + 0.28, 0.42], { c: "#DDE7F2", br: 0.9 }); M.bola(0.24, [av + 0.15, y - 0.28, 0.42], { c: "#17191F", br: 0.8 }); M.suelto({ f: "caja", p: [av + 0.35, y, zq + 0.3], t: [0.55, 0.55, 0.4], c: "#5A1E1E", id: `s${k}_${s.pin}`, ce: "#FF3B30", luz: 2.4, sin: true }); }

  /* Sensores IR de arriba: una plaquita al borde del segundo piso, su foco y el rayo hasta donde alcanza */
  capa(0, 0, 13); const zp = zt; for (const o of ojosEn(r)) {
    const zt = zp + (o.k ? 0 : 2.6), c = Math.cos(o.a), s = Math.sin(o.a), bx = o.x - c * 1.6, by = (Math.abs(o.y) > 0.1 ? Math.sign(o.y) * Math.min(Math.abs(o.y), Math.max(2.6, w(Math.max(xr + 1, Math.min(xU - 0.5, bx))) + 0.4)) : 0) - s * 0.4, en = (u, v) => [bx + c * u - s * v, by + s * u + c * v];
    if (!o.k) M.placa([en(-0.12, -0.3), en(0.12, -0.3), en(0.12, 0.3), en(-0.12, 0.3)], [], "xy", [0, 0, zp], 2.6, { c: "#C9CED6" }); /* el de adelante va en un poste: la cara no lo tapa */ M.placa([en(-0.12, -0.95), en(0.12, -0.95), en(0.12, 0.95), en(-0.12, 0.95)], [], "xy", [0, 0, zt], 2.3, { c: "#1D4C9E", br: 0.4 }); espejo((q) => { const [u, v] = en(0.35, q * 0.42); M.bola(0.34, [u, v, zt + 1.75], { c: q > 0 ? "#DDE7F2" : "#17191F", br: 0.9 }); });
    const [u, v] = en(-0.1, 0); M.suelto({ f: "caja", p: [u, v, zt + 2.3], t: [0.6, 0.6, 0.45], c: "#5A1E1E", id: `s${k}_${o.id}`, ce: "#FF3B30", luz: 2.4, sin: true });
    if (!sep) M.suelto({ f: "caja", p: [o.x + c * r.alcance / 2, o.y + s * r.alcance / 2, zt + 1.6], t: [r.alcance, 0.35, 0.12], rz: (o.a * 180) / Math.PI, c: "#F0805A", id: `h${k}_${o.id}`, ce: "#FF3B30", luz: 1.6, sin: true });
  }

  /* Herramienta de adelante: va pasando el brazo de los sensores si chocan */
  const xh = av > xf - 1 && av < xf + 1.4 ? av + 1 : xf + 0.1; capa(9, 0, 3);
  if (r.herramienta === "pala") { const A = via / 2 + aw / 2 - 0.2, b = 0.45, t = zb + 2.1, D = [[A, b, 0.3], [A, t - 0.4, 1], [2.6, t, 1]], puerta = av > xh ? [[-1.3, b], [-1.3, zb + 0.25, 0.3], [1.3, zb + 0.25, 0.3], [1.3, b]] : []; if (av > xh) puerta.splice(0, 4, [-an / 2 - 0.2, b], [-an / 2 - 0.2, zb + 0.35, 0.3], [an / 2 + 0.2, zb + 0.35, 0.3], [an / 2 + 0.2, b]); placa(redondear(puerta.concat(D, D.slice().reverse().map(([x, y, z]) => [-x, y, z]))), [], "yz", [xh, 0, 0], det); espejo((s) => placa([[xU - 1.4, zb + e], [xh, zb + e], [xh, zb + 1.7]], [], "xz", [0, s * 3 + 0.15, 0], det)); }
  else if (r.herramienta === "parachoques") { const A = via / 2 + 0.3, arco = (d) => Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * 2 - 1; return [xh + 1.5 - 2.4 * t * t + d, t * A]; }), C = arco(0.45).concat(arco(-0.4).reverse()); placa(C, [], "xy", [0, 0, zb + e], det); M.placa(arco(0.75).concat(arco(0).reverse()), [], "xy", [0, 0, zb + e + 0.3], 0.8, GOMA); espejo((s) => placa(rectangulo((xh + xU) / 2 - 0.4, s * 2.4, xh - xU + 2.6, 0.9, 0.2), [], "xy", [0, 0, zb + e], det)); }
  else if (r.herramienta === "montacargas") { espejo((s) => { placa(redondear([[-0.45, 0, 0.1], [0.45, 0, 0.1], [0.45, 9.4, 0.45], [-0.45, 9.4, 0.45]]), [ranura(0, 1.4, 0, 8.4, 0.3)], "yz", [xh + 0.4, s * 4, zb], det); placa(rectangulo((xh + xU) / 2 - 0.3, s * 4, xh - xU + 2, 0.9, 0.2), [], "xy", [0, 0, zb + e], det); placa(redondear([[0.5, -0.75, 0.2], [6.4, -0.55, 0.5], [6.4, 0.55, 0.5], [0.5, 0.75, 0.2]].map(([x, y, z]) => [x + xh, y + s * 2.3, z])), [], "xy", [0, 0, zb + 0.5]); }); placa(redondear([[-4.6, 7.9, 0.4], [4.6, 7.9, 0.4], [4.6, 9.2, 0.4], [-4.6, 9.2, 0.4]]), vueltas(1, ranura(-2.6, 8.55, 2.6, 8.55, 0.4)), "yz", [xh + 0.1, 0, zb], det); placa(rectangulo(0, 1.05, 9, 1.3, 0.3), [], "yz", [xh + 0.7, 0, zb], pinta); M.placa(engrane(1.15, 10), [circulo(0, 0, 0.25, 8)], "yz", [xh + 0.7, -5.2, zb + 7.6], 0.3, { c: "#F5C518", br: 0.4 }); M.caja([xh - 0.5, -5.2, zb + 6.4], [1.9, 1.2, 2.2], { c: "#2A5FC0", br: 0.5 }); }
  else if (r.herramienta === "pinza") { placa(redondear([[xU - 1.2, -2.6, 0.3], [xh + 1, -2.6, 0.8], [xh + 1, 2.6, 0.8], [xU - 1.2, 2.6, 0.3]]), [], "xy", [0, 0, zb + e], det); M.caja([xh - 0.1, 0, zb + e + 0.3], [1.3, 2.4, 1.3], { c: "#2A5FC0", br: 0.5 }); espejo((s) => { const z = zb + 0.95, C = GARRA.map(([x, y]) => [xh + 0.9 + x, s * (1.3 - y * 1.05)]); placa(C, [circulo(xh + 1.1, s * 1.3, 0.2, 8)], "xy", [0, 0, z], pinta); M.placa(engrane(1.2, 9).map(([x, y]) => [xh + 1.1 + x, s * 1.3 + y]), [circulo(xh + 1.1, s * 1.3, 0.2, 8)], "xy", [0, 0, z + 0.32], 0.25, { c: "#F5C518", br: 0.4 }); tornillo(xh + 1.1, s * 1.3, z + 0.55); }); }

  /* Cables: sensores al Arduino y motores al driver */
  if (!sep) { M.d = [0, 0, 0]; Sn.forEach((s, i) => { const b = s.y >= 0 ? 1 : -1, y1 = b * (w(xU - 0.5) - 0.2); tubo([[av - 0.4, s.y * 100, zq + 0.35], [av - 3, b * Math.max(5, Math.abs(s.y) * 130 + 2), zq + 0.1 + (av > xf ? 1.5 : 0)], [xU - 0.5, y1 + b * 0.9, zt + 3.4], [xa + 2.6 - i * 0.4, 2.41 * b, za + 0.85]], ["#2E6FCE", "#F2C230", "#23A455"][i]); }); if (fino) for (const ax of ejes) espejo((s) => [["#C62828", 0], ["#1D1F24", 0.35]].forEach(([c, d]) => tubo([[ax + (c4 && ax > 0 ? -5 : 5), s * (via / 2 - aw / 2 - 1.3), R + 0.3 - d], [ax + (c4 && ax > 0 ? -5.8 : 5.8), s * 2.6, R + 1.6], [xd, s * 2.4, z1 + 2.2], [xd - 0.4 + d, s * 1.3, z1 + 1.2]], c, 0.15))); }

  /* Ruedas: aro ranurado y goma con dibujo */
  const grupos = { ["r" + k]: [0, 0, 0] }, N = fino ? 44 : 24, A = aroDe(r.ruedas);
  for (const [i, ax] of ejes.entries()) for (const s of [1, -1]) {
    const g = (i ? (s > 0 ? "i" : "d") : c4 ? (s > 0 ? "I" : "D") : s > 0 ? "i" : "d") + k, y = (s * via) / 2, h = aw / 2, b = Math.min(0.25, aw * 0.2); M.g = g; capa(0, s * 7, 4); grupos[g] = [ax, y + M.d[1], R + M.d[2]];
    M.torno([[A.ri, -h], [R - b, -h], [R, -h + b], [R, h - b], [R - b, h], [A.ri, h], [A.ri, -h]], N, "y", [ax, y, R], GOMA, { anchas: 0.08, medianas: 0.035, chicas: 0.05 }[r.ruedas]);
    const g2 = Math.min(aw * 0.75, 1.6), y2 = y + s * (h - 0.12), aro = r.ruedas === "finas" || r.ruedas === "grandes" ? { c: r.color2, br: 0.25 } : det; M.placa(circulo(ax, R, A.ri + 0.02, fino ? 40 : 24), A.H.map((q) => q.map(([u, v]) => [u + ax, v + R])), "xz", [0, s > 0 ? y2 : y2 + g2, 0], g2, aro, oscuro(r.color2, 0.78));
    M.cil(0.55, 0.18, "y", [ax, s > 0 ? y2 - 0.02 : y2 - 0.16, R], aro, 12); M.cil(0.2, 0.12, "y", [ax, s > 0 ? y2 + 0.14 : y2 - 0.26, R], ACERO, 6);
  }
  return { objetos: M.objetos(), grupos };
}
/* Pone el robot k en su lugar: q = { x, y, a, gi, gd }. sep: igual que en robot3d */
function colocar3d(m, r, k, q, sep = 0) {
  const c = PIEZAS.chasis[r.chasis], R = PIEZAS.ruedas[r.ruedas].radio * 100, v = c.via * 50 + 7 * sep, ca = Math.cos(q.a), sa = Math.sin(q.a), c4 = es4(r), pon = (g, ax, s, gi) => m.grupo(g + k, { x: q.x + ca * ax - sa * v * s, y: q.y + sa * ax + ca * v * s, z: R + 4 * sep, rz: q.a, ry: gi % PI2 });
  m.grupo("r" + k, { x: q.x, y: q.y, rz: q.a }); const e = c4 ? EJE4 * 100 : 0; pon("i", -e, 1, q.gi); pon("d", -e, -1, q.gd); if (c4) { pon("I", e, 1, q.gi); pon("D", e, -1, q.gd); }
}
/* Dibujos de los botones: salen de los mismos contornos con que se corta la pieza */
function icono(campo, k, r) {
  const svg = (x, y, w, h, d) => `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${d}</svg>`, p = (R, c, m = "") => `<path d="${trazo(R)}" fill="${c}" fill-rule="evenodd" ${m}/>`, gira = (P) => P.map(([x, y]) => [-y, x]), MD = "#D9B07A", caja = (x, y, w, h, c, q = 0.4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`;
  if (campo === "chasis") { const m = medidas({ ...r, chasis: k }), o = m.via / 2; return svg(-10.5, -15.6, 21, 26.4, ejesDe({ chasis: k }).map((e) => [1, -1].map((s) => caja(s * o - m.aw / 2, -e - m.R, m.aw, m.R * 2, "#2A2D33")).join("")).join("") + p([gira(cerrar(m.H))], MD, 'stroke="#6B4424" stroke-width=".5"')); }
  if (campo === "ruedas") { const a = aroDe(k); return svg(-4.8, -4.8, 9.6, 9.6, p([circulo(0, 0, a.R, 36), circulo(0, 0, a.ri, 36)], "#2A2D33") + p([circulo(0, 0, a.ri, 36), ...a.H], r.color2, 'stroke="#0003" stroke-width=".1"') + `<circle r=".45" fill="#8a93a0"/>`); }
  if (campo === "motores") return svg(-2, -2, 9, 4, caja(-1.4, -1.2, 4, 2.4, COLOR_MOTOR[k], 0.5) + caja(2.6, -1, 2.3, 2, "#B9C0CA", 0.3) + caja(4.9, -0.7, 0.7, 1.4, "#EEF1F5", 0.2) + `<circle r=".45" fill="#fff" stroke="#0004" stroke-width=".15"/>`);
  if (campo === "bateria") return svg(-4, -2.2, 8, 4.4, k === "nueve" ? caja(-2.4, -1.3, 4.6, 2.6, "#2B2F3A") + caja(-2.4, -1.3, 1.5, 2.6, "#D8B04A") + caja(2.2, -0.9, 0.4, 0.6, "#9aa3af", 0.1) + caja(2.2, 0.3, 0.4, 0.6, "#9aa3af", 0.1) : k === "pilas" ? caja(-3.2, -1.8, 6.4, 3.6, "#22262E") + [-0.85, 0.85].map((y, i) => caja(-2.7, y - 0.7, 5.4, 1.4, "#3a4050", 0.6) + caja(i ? 0.9 : -2.7, y - 0.7, 1.8, 1.4, "#D8B04A", 0.6)).join("") : caja(-3.7, -2, 7.4, 4, "#22262E") + caja(-3.3, -1.8, 6.6, 1.7, "#3B7DD8", 0.7) + caja(-3.3, 0.1, 6.6, 1.7, "#4FB3D9", 0.7));
  if (campo === "controlador") { const c = { l298: "#B3262E", l293: "#1F4FA8", drv: "#5E2F8F", tb: "#23613A" }[k], g = k === "drv" || k === "tb" ? 1.45 : 1.9; return svg(-4, -2.2, 8, 4.4, caja(-g * 1.4, -g, g * 2.8, g * 2, c, 0.25) + (k === "l298" ? caja(-1.4, -1, 2.8, 2, "#23262E", 0.1) + [-0.9, -0.3, 0.3, 0.9].map((x) => caja(x - 0.1, -1, 0.2, 2, "#5a6070", 0)).join("") + caja(-2.4, -1.5, 0.6, 3, "#2E8B57", 0.1) + caja(1.8, -1.5, 0.6, 3, "#2E8B57", 0.1) : (k === "l293" ? caja(-1.5, -0.6, 3, 1.2, "#15181E", 0.1) : caja(-0.6, -0.5, 1.2, 1, "#15181E", 0.1)) + [-1, 1].map((s) => Array.from({ length: k === "drv" ? 5 : 7 }, (_, i, A) => `<circle cx="${((i + 0.5) / 7 - 0.5) * g * 2.6 + (k === "drv" ? 0.5 : 0)}" cy="${s * (g - 0.35)}" r=".17" fill="#E9C46A"/>`).join("")).join(""))); }
  if (campo === "apoyo") return svg(-2.4, -2.6, 4.8, 3, caja(-2, -2.5, 4, 0.4, MD, 0.1) + (k === "patin" ? p([redondear([[-1.6, 2.1], [-1.2, 0.5, 0.7], [0, 0, 0.8], [1.2, 0.5, 0.7], [1.6, 2.1]])], MD, 'stroke="#6B4424" stroke-width=".12"') : k === "bola" ? caja(-1.1, -2.1, 2.2, 1.3, "#9AA3AF", 0.2) + '<circle cy="-.8" r=".8" fill="#E8ECF2" stroke="#7b8594" stroke-width=".12"/>' : p([[[0.6, 2.1], [-0.6, 2.1], [-0.9, 0.7], [-0.3, 0.7]]], "#9AA3AF") + '<circle cx="-.6" cy="-.8" r=".8" fill="#22262E"/><circle cx="-.6" cy="-.8" r=".25" fill="#cfd5dd"/>'));
  if (campo === "cara") { const c = caraDe(k); return svg(-4.2, -8.2, 8.4, 8.6, caja(-3, -4.4, 6, 4, "#15181E", 0) + p([c.C, ...c.H], r.color) + (c.visor ? "" : c.ojos.map(([x, y, q]) => `<circle cx="${x}" cy="${-y}" r="${q * 0.93}" fill="#fff"/><circle cx="${x}" cy="${-y}" r="${q * 0.45}" fill="#14171C"/>`).join(""))); }
  const suelo = caja(-5, 0, 10, 0.4, MD, 0.1), uno = caja(-3.4, -1.2, 6.8, 0.9, "#0B7F8E", 0.2);
  if (campo === "arriba") return svg(-6, -8, 12, 9, suelo + { nada: () => uno, cabina: () => uno + p([CABINA, VENTANA], r.color) + caja(-4.2, -6, 6.2, 0.45, r.color2, 0.1), jaula: () => uno + p([ARCO], r.color) + caja(-4.4, -5.5, 8.8, 0.45, r.color, 0.1), aleron: () => uno + p([redondear([[-3.6, 0], [-1.8, 0], [-2.6, 3.6], [-3.9, 3.6]])], r.color) + p([ALA.map(([x, z]) => [x * 1.5 - 3.2, z * 1.6 + 3.6])], r.color2), cupula: () => uno + caja(-4.2, -3.6, 8.4, 0.5, "#8CCBDD", 0.1) + caja(-3.7, -3.1, 0.3, 3.1, "#9AA3AF", 0) + caja(3.4, -3.1, 0.3, 3.1, "#9AA3AF", 0), bandera: () => uno + caja(-3.9, -7.6, 0.3, 7.6, "#9AA3AF", 0) + p([[[-3.6, 7.4], [1.6, 7], [1.6, 4.2], [-3.6, 4.6]]], r.color2) }[k]());
  if (campo === "herramienta") return svg(-6.5, -7, 13, 9.4, caja(-3.5, -0.4, 7, 2.4, MD, 0.5) + { nada: () => "", pala: () => p([redondear([[-6, 0.6], [6, 0.6], [6, 3.4, 1], [-6, 3.4, 1]])], r.color2), parachoques: () => p([Array.from({ length: 13 }, (_, i) => { const t = i / 6 - 1; return [t * 6, 3 - 2.2 * t * t]; }).concat(Array.from({ length: 13 }, (_, i) => { const t = 1 - i / 6; return [t * 6, 1.9 - 2.2 * t * t]; }))], r.color2), montacargas: () => caja(-3.4, -1.2, 6.8, 0.9, r.color2, 0.2) + caja(-2.9, -6, 1.3, 5, MD, 0.5) + caja(1.6, -6, 1.3, 5, MD, 0.5), pinza: () => [1, -1].map((s) => p([GARRA.map(([x, y]) => [s * (1.3 - y * 1.05), x + 0.4])], r.color) + `<circle cx="${s * 1.3}" cy="-.6" r=".9" fill="#F5C518"/>`).join("") }[k]());
  if (campo === "material") return svg(-3, -2, 6, 4, caja(-2.6, -1.5, 5.2, 3, k === "mdf" ? MD : r.color, 0.5).replace("/>", ` stroke="${k === "mdf" ? "#6B4424" : oscuro(r.color, 0.7)}" stroke-width=".3" ${k === "acrilico" ? 'fill-opacity=".45"' : ""}/>`));
  return "";
}
/* Base de corte azul con cuadrícula: el piso del taller en todas las vistas 3D. z es la altura donde se apoya todo; q, cada cuántos centímetros hay una raya */
function baseCorte(z, q = 50, n = 10) {
  const L = q * n * 2, O = [{ f: "caja", p: [0, 0, z - 3], t: [L * 1.1, L, 3], c: "#1A4C84", sin: true }], g = q / 100;
  for (let i = -n; i <= n; i++) O.push({ f: "caja", p: [i * q, 0, z], t: [i % 2 ? g : g * 2, L, 0.05], c: "#4F86BD", sin: true }, { f: "caja", p: [0, i * q, z], t: [L * 1.1, i % 2 ? g : g * 2, 0.05], c: "#4F86BD", sin: true });
  return O;
}
function escenaTaller(r, sep = 0) {
  const q = robot3d(r, 0, true, sep), O = baseCorte(0.1, 10, 14);
  /* tira de cinta para ver qué queda sobre la línea */
  O.push({ f: "caja", p: [4, 0, 0.15], t: [44, CINTA, 0.06], c: "#15171B", sin: true });
  return { tam: [90, 70], camara: { yaw: 0.75, pitch: 0.55, dist: sep ? 104 : 54, centro: [4, 0, sep ? 17 : 4] }, objetos: O.concat(q.objetos), grupos: q.grupos };
}
/* Color con que se marca a cada uno en el sumo: si los dos son del mismo, el segundo usa otro */
const colorSumo = (L, k) => (k && L[k].color === L[0].color ? (L[k].color2 !== L[0].color ? L[k].color2 : COLORES.find((c) => c !== L[0].color)) : L[k].color);
/* Tablero de sumo: un disco alto, negro con el borde blanco */
function escenaSumo(robots) {
  const M = new Modelo(false), z = 5, grupos = {}, O = baseCorte(-z); M.g = undefined;
  M.placa(circulo(0, 0, SUMO_R + 0.6, 72), [], "xy", [0, 0, -z], z - 0.08, { c: "#D9B07A", br: 0.1, tex: "madera" }, "#8A5A2E"); M.placa(circulo(0, 0, SUMO_R, 72), [], "xy", [0, 0, -0.1], 0.1, { c: "#F7F7F4", br: 0.2, sin: true }); M.placa(circulo(0, 0, SUMO_R - SUMO_BORDE, 72), [], "xy", [0, 0, 0], 0.04, { c: "#17191E", br: 0, sin: true });
  for (const s of [1, -1]) M.caja([0, s * 5, 0.04], [14, 1.2, 0.03], { c: "#7A4F28", sin: true });
  /* aro de color en el piso: desde arriba se sabe quién es quién */
  robots.forEach((r, k) => { M.g = "r" + k; const q = medidas(r), c = (q.xf + q.xr) / 2, a = 17; M.placa(circulo(c, 0, a, 40), [circulo(c, 0, a - 1.8, 40)], "xy", [0, 0, 0.05 + k * 0.03], 0.05, { c: colorSumo(robots, k), br: 0.1, sin: true }); });
  O.push(...M.objetos()); robots.forEach((r, k) => { const q = robot3d(r, k, false); O.push(...q.objetos); Object.assign(grupos, q.grupos); });
  return { tam: [190, 170], camara: { yaw: -Math.PI / 2, pitch: 0.95, dist: 200, centro: [0, -4, 0] }, objetos: O, grupos, tope: 360 };
}
function escenaPista(id, robots) {
  if (datosPista(id).sumo) return escenaSumo(robots);
  const p = pistaLista(id), [W, H] = p.mesa || MESA, O = [{ f: "caja", p: [0, 0, -6], t: [W, H, 6], c: "#F4F3EE", sin: true }], grupos = { linea: [0, 0, 0] }, s = p.salida;
  O.push(...baseCorte(-6)); /* la base de corte sigue más allá de la mesa: no queda un vacío */
  for (const [x, y, a, b] of [[0, H / 2 + 1.5, W + 6, 3], [0, -H / 2 - 1.5, W + 6, 3], [W / 2 + 1.5, 0, 3, H], [-W / 2 - 1.5, 0, 3, H]]) O.push({ f: "caja", p: [x, y, -6], t: [a, b, 9], c: "#C99B5F", tex: "madera" });
  /* Tierra: manchas con borde irregular y piedritas lejos de la línea (siempre en el mismo lugar) */
  const mt = new Modelo(false); (datosPista(id).tierra || []).forEach(([x, y, r], i) => {
    const az = (n) => { const v = Math.sin((i + 1) * 91.7 + n * 47.3) * 9999; return v - Math.floor(v); }, C = Array.from({ length: 34 }, (_, j) => { const a = (j / 34) * PI2, q = r * (1 + 0.045 * Math.sin(a * 5 + i) + 0.03 * Math.sin(a * 9 + i * 2)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }).map(([a, b]) => [Math.max(-W / 2, Math.min(W / 2, a)), Math.max(-H / 2, Math.min(H / 2, b))]);
    mt.placa(C, [], "xy", [0, 0, -0.2], 0.215 + i * 0.004, { c: "#A9743F", br: 0.02, tex: "asfalto", sin: true }, "#7A4F28");
    for (let j = 0; j < 26; j++) { const a = az(j) * PI2, q = Math.sqrt(az(j + 40)) * r * 0.92, u = x + Math.cos(a) * q, v = y + Math.sin(a) * q; if (Math.abs(u) > W / 2 - 2 || Math.abs(v) > H / 2 - 2 || p.ejes.some((e) => (e[0] - u) ** 2 + (e[1] - v) ** 2 < 100)) continue; const t = 0.5 + az(j + 80) * 0.9; mt.torno([[t, 0], [t * 0.8, t * 0.6], [0, t * 0.8]], 6, "z", [u, v, 0], { c: ["#8A6A4A", "#9C9489", "#6F5A44"][j % 3], br: 0.05 }); }
  }); O.push(...mt.objetos());
  if (p.abierta) { /* campo de misión: rayas y un círculo de meta */
    const m = p.meta; if (!m.negro && !m.blanco && !p.pared) for (const [r, c, z] of [[m.r, "#0B5A2E", 0.03], [m.r - 2, "#2FA35F", 0.07], [m.r * 0.5, "#EAF7EE", 0.11], [m.r * 0.5 - 2.4, "#2FA35F", 0.15]]) O.push({ f: "cil", p: [m.x, m.y, z], t: [r * 2, r * 2, 0.04], c, sin: true });
    for (const [x, y, r] of m.pasa || []) if (!m.negro) for (const [q, c, z] of [[r, "#E0A400", 0.03], [r - 1.6, "#FFF3CF", 0.07]]) O.push({ f: "cil", p: [x, y, z], t: [q * 2, q * 2, 0.04], c, sin: true });
    if (p.pared) { grupos.pared = [0, 0, 0]; O.push({ f: "caja", p: [1.5, 0, 0], t: [3, 70, 16], c: p.pared.negra ? "#15171B" : "#C9553D", g: "pared", br: 0.2 }, { f: "caja", p: [1.5, 0, 16], t: [3.6, 71, 1.2], c: "#F4F3EE", g: "pared", br: 0.2 }); }
    for (const [x1, y1, x2, y2, w] of p.cintas) O.push({ f: "caja", p: [(x1 + x2) / 2, (y1 + y2) / 2, 0], t: [Math.hypot(x2 - x1, y2 - y1), w, 0.08], c: "#15171B", br: 0, rz: (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, sin: true });
    if (p.muros) { for (let q = 1; q < W / CASILLA - 0.5; q++) O.push({ f: "caja", p: [-W / 2 + 2 + q * CASILLA, 0, 0], t: [0.9, H, 0.05], c: "#5F8FC2", sin: true }); for (let q = -2; q <= 2; q++) O.push({ f: "caja", p: [0, q * CASILLA, 0], t: [W, 0.9, 0.05], c: "#5F8FC2", sin: true }); /* cuadrícula de casillas */ const mu = new Modelo(false); for (const [x1, y1, x2, y2] of p.muros) { const t = [Math.abs(x2 - x1) + MURO, Math.abs(y2 - y1) + MURO], c = [(x1 + x2) / 2, (y1 + y2) / 2]; mu.caja([c[0], c[1], 0], [...t, 9], { c: "#D9701C", br: 0.12 }); mu.caja([c[0], c[1], 9], [t[0] + 0.3, t[1] + 0.3, 0.9], { c: "#FF9F45", br: 0.2 }); } O.push(...mu.objetos()); const s = p.salida; for (const [q, c, z] of [[20, "#FF9130", 0.02], [18, "#FFE8D0", 0.05]]) O.push({ f: "cil", p: [s.x, s.y, z], t: [q * 2, q * 2, 0.03], c, sin: true }); }
    robots.forEach((r, k) => { const q = robot3d(r, k, false); O.push(...q.objetos); Object.assign(grupos, q.grupos); });
    return { tam: [W, H], camara: { yaw: -Math.PI / 2, pitch: p.lab ? 1.25 : 1.12, dist: 300 * (W / MESA[0]), centro: [0, -6, 0] }, objetos: O, grupos, tope: 420 };
  }
  O.push({ f: "cable", p: [0, 0, 0], t: [1, 1, 1], r: CINTA, c: "#15171B", g: "linea", sin: true, br: 0, pts: p.curva.concat([p.curva[0]]).map(([x, y]) => [x, y, 0]) });
  /* meta a cuadros, cruzada a la línea, y un arco */
  const ca = Math.cos(s.a), sa = Math.sin(s.a), en = (u, v) => [s.x + ca * u - sa * v, s.y + sa * u + ca * v], rz = (s.a * 180) / Math.PI;
  for (let i = -4; i <= 4; i++) for (const j of [0, 1]) { if (i === 0) continue; const [x, y] = en(j * 2 - 1, i * 2.2); O.push({ f: "caja", p: [x, y, 0], t: [2, 2.2, 0.08], c: (i + j) & 1 ? "#1A1D24" : "#FFFFFF", rz, sin: true }); }
  for (const v of [-13, 13]) { const [x, y] = en(0, v); O.push({ f: "cil", p: [x, y, 0], t: [1.6, 1.6, 20], c: "#1E1A78", br: 0.5 }); } { const [x, y] = en(0, 0); O.push({ f: "caja", p: [x, y, 19], t: [2, 28, 4.6], c: "#1E1A78", rz, br: 0.5 }, { f: "caja", p: [x, y, 20.2], t: [2.2, 22, 2.2], c: "#FFD23F", rz, sin: true }); }
  robots.forEach((r, k) => { const q = robot3d(r, k, false); O.push(...q.objetos); Object.assign(grupos, q.grupos); });
  return { tam: [W, H], camara: { yaw: -Math.PI / 2, pitch: 1.12, dist: 300, centro: [0, -6, 0] }, objetos: O, grupos, tope: 420 };
}
