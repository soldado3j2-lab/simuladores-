"use strict";
/* Taller de corte: hace placas como las de la cortadora láser (contorno, huecos y canto quemado), piezas de torno y cajas.
   Todo en centímetros. Modelo junta lo que tiene el mismo color y grupo en una sola malla, así un robot con cientos de detalles son pocos objetos. */
const PI2 = Math.PI * 2;
/* Contorno cerrado (o abierto) con esquinas redondeadas: puntos [x, y, radio] */
function redondear(P, abierto) {
  const n = P.length, C = [];
  P.forEach((b, i) => {
    const r = b[2] || 0; if (!r || (abierto && (i === 0 || i === n - 1))) { C.push([b[0], b[1]]); return; }
    const a = P[(i + n - 1) % n], c = P[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), ua = [(a[0] - b[0]) / la, (a[1] - b[1]) / la], uc = [(c[0] - b[0]) / lc, (c[1] - b[1]) / lc];
    const an = Math.acos(Math.max(-1, Math.min(1, ua[0] * uc[0] + ua[1] * uc[1]))), t = Math.min(r / Math.tan(an / 2), la * 0.48, lc * 0.48), A = [b[0] + ua[0] * t, b[1] + ua[1] * t], B = [b[0] + uc[0] * t, b[1] + uc[1] * t], k = Math.max(2, Math.min(8, Math.round((Math.PI - an) * (r > 1 ? 5 : 3))));
    const rr = t * Math.tan(an / 2), bi = [ua[0] + uc[0], ua[1] + uc[1]], lb = Math.hypot(...bi) || 1, d = rr / Math.sin(an / 2), O = [b[0] + (bi[0] / lb) * d, b[1] + (bi[1] / lb) * d], a0 = Math.atan2(A[1] - O[1], A[0] - O[0]); let da = Math.atan2(B[1] - O[1], B[0] - O[0]) - a0; da -= Math.round(da / PI2) * PI2;
    for (let q = 0; q <= k; q++) { const g = a0 + (da * q) / k; C.push([O[0] + Math.cos(g) * rr, O[1] + Math.sin(g) * rr]); }
  });
  return C;
}
const circulo = (x, y, r, n = 16) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * PI2) * r, y + Math.sin((i / n) * PI2) * r]);
const rectangulo = (x, y, w, h, r = 0) => redondear([[x - w / 2, y - h / 2, r], [x + w / 2, y - h / 2, r], [x + w / 2, y + h / 2, r], [x - w / 2, y + h / 2, r]]);
/* Ranura de puntas redondas, con ancho distinto en cada punta si se quiere */
function ranura(x1, y1, x2, y2, w1, w2 = w1, k = 5) { const a = Math.atan2(y2 - y1, x2 - x1), P = []; for (let i = 0; i <= k; i++) { const g = a - Math.PI / 2 + (i / k) * Math.PI; P.push([x2 + (Math.cos(g) * w2) / 2, y2 + (Math.sin(g) * w2) / 2]); } for (let i = 0; i <= k; i++) { const g = a + Math.PI / 2 + (i / k) * Math.PI; P.push([x1 + (Math.cos(g) * w1) / 2, y1 + (Math.sin(g) * w1) / 2]); } return P; }
const area2 = (P) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
const sinRepes = (P) => P.filter((a, i) => { const b = P[(i + P.length - 1) % P.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-4; });

/* Triángulos de un contorno con huecos: une cada hueco al borde con un puente y va cortando «orejas» */
function triangular(cont, huecos = []) {
  let P = cont.slice(); const cz = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), en = (a, b, c, p) => cz(a, b, p) >= -1e-9 && cz(b, c, p) >= -1e-9 && cz(c, a, p) >= -1e-9, igual = (a, b) => Math.abs(a[0] - b[0]) < 1e-7 && Math.abs(a[1] - b[1]) < 1e-7;
  const H = huecos.map((h) => { let k = 0; h.forEach((p, i) => { if (p[0] > h[k][0]) k = i; }); return h.slice(k).concat(h.slice(0, k)); }).sort((a, b) => b[0][0] - a[0][0]);
  for (const h of H) {
    const M = h[0]; let mx = Infinity, ip = -1, I = null;
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] > M[1]) === (b[1] > M[1])) return; const x = a[0] + ((M[1] - a[1]) / (b[1] - a[1])) * (b[0] - a[0]); if (x >= M[0] - 1e-9 && x < mx) { mx = x; I = [x, M[1]]; ip = a[0] > b[0] ? i : (i + 1) % P.length; } });
    if (ip < 0) continue; const Q = P[ip], T = cz(M, I, Q) > 0 ? [M, I, Q] : [M, Q, I]; let mejor = Infinity;
    P.forEach((p, i) => { if (igual(p, Q) || p[0] < M[0]) return; const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; if (cz(a, p, b) >= 0 || !en(...T, p)) return; const g = Math.abs(p[1] - M[1]) / (p[0] - M[0] + 1e-9); if (g < mejor) { mejor = g; ip = i; } });
    /* Un vértice que ya tiene puente aparece dos veces: vale la copia desde la que se ve el hueco por dentro */
    const X = P[ip], n = P.length; for (let i = 0; i < n; i++) { if (!igual(P[i], X)) continue; const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = cz(a, X, M) > 0, v = cz(X, b, M) > 0; if (cz(a, X, b) > 0 ? u && v : u || v) { ip = i; break; } }
    P = P.slice(0, ip + 1).concat(h, [h[0]], P.slice(ip));
  }
  const T = [], V = P.map((_, i) => i); let i = 0, sin = 0;
  while (V.length > 3 && sin < V.length * 2) {
    const n = V.length, a = P[V[(i + n - 1) % n]], b = P[V[i % n]], c = P[V[(i + 1) % n]], s = cz(a, b, c); let oreja = s > 1e-10;
    if (oreja) for (const k of V) { const p = P[k]; if (igual(p, a) || igual(p, b) || igual(p, c)) continue; if (en(a, b, c, p)) { oreja = false; break; } }
    if (oreja || Math.abs(s) <= 1e-10) { if (oreja) T.push(a, b, c); V.splice(i % n, 1); sin = 0; i = i % n; } else { i = (i + 1) % n; sin++; }
  }
  if (V.length === 3) T.push(...V.map((k) => P[k])); return T;
}
const oscuro = (c, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
/* Una placa ya cortada se guarda: en una carrera cuatro robots repiten casi todo */
const CORTES = new Map();
function cortar(cont, huecos) {
  const id = JSON.stringify([cont, huecos], (_, v) => (typeof v === "number" ? Math.round(v * 1e3) / 1e3 : v)); let q = CORTES.get(id); if (q) return q;
  const C = sinRepes(cont), H = huecos.map(sinRepes); if (area2(C) < 0) C.reverse(); for (const h of H) if (area2(h) > 0) h.reverse();
  q = { T: triangular(C, H), anillos: [C, ...H] }; if (CORTES.size > 400) CORTES.clear(); CORTES.set(id, q); return q;
}
/* Ejes de una placa: «xy» acostada, «yz» de frente (mira a x), «xz» de lado (el grosor crece hacia −y) */
const PLANOS = { xy: (u, v, w) => [u, v, w], yz: (u, v, w) => [w, u, v], xz: (u, v, w) => [u, -w, v] };
/* Ejes del torno: el alto de la pieza va en z, y o x */
const TORNOS = { z: (a, b, h) => [a, b, h], y: (a, b, h) => [b, h, a], x: (a, b, h) => [h, a, b] };
class Modelo {
  constructor(fino) { this.fino = fino; this.M = new Map(); this.O = []; this.g = ""; this.d = [0, 0, 0]; }
  malla(e) { const o = { c: e.c, br: e.br, tex: e.tex, a: e.a, g: this.g, sin: e.sin }, k = JSON.stringify(o); let q = this.M.get(k); if (!q) { q = { f: "malla", p: [0, 0, 0], t: [0, 0, 0], ...o, m: { v: [], n: [] } }; this.M.set(k, q); } return q.m; }
  /* Pieza suelta del motor (cables y luces que se encienden) */
  suelto(o) { this.O.push({ g: this.g, ...o, p: o.p.map((v, i) => v + this.d[i]) }); }
  tri(m, a, b, c, na, nb = na, nc = na) { const d = this.d; m.v.push(a[0] + d[0], a[1] + d[1], a[2] + d[2], b[0] + d[0], b[1] + d[1], b[2] + d[2], c[0] + d[0], c[1] + d[1], c[2] + d[2]); m.n.push(...na, ...nb, ...nc); }
  placa(cont, huecos, plano, o, esp, e, canto) {
    const { T, anillos } = cortar(cont, huecos), f = PLANOS[plano], P = (q, w) => { const p = f(q[0], q[1], w); return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; }, m = this.malla(e), l = this.malla({ ...e, c: canto || oscuro(e.c, 0.62), tex: undefined }), N = f(0, 0, 1), S = f(0, 0, -1);
    for (let i = 0; i < T.length; i += 3) { this.tri(m, P(T[i], esp), P(T[i + 1], esp), P(T[i + 2], esp), N); this.tri(m, P(T[i], 0), P(T[i + 2], 0), P(T[i + 1], 0), S); }
    for (const R of anillos) { const n = R.length, D = R.map((a, i) => { const b = R[(i + 1) % n], q = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / q, (a[0] - b[0]) / q]; });
      for (let i = 0; i < n; i++) { const a = R[i], b = R[(i + 1) % n], d = D[i], s = (q) => { if (d[0] * q[0] + d[1] * q[1] < 0.75) return f(d[0], d[1], 0); const x = d[0] + q[0], y = d[1] + q[1], k = Math.hypot(x, y); return f(x / k, y / k, 0); }, na = s(D[(i + n - 1) % n]), nb = s(D[(i + 1) % n]); this.tri(l, P(a, 0), P(b, 0), P(b, esp), na, nb, nb); this.tri(l, P(a, 0), P(b, esp), P(a, esp), na, nb, na); } }
  }
  /* Torno: gira un perfil [radio, alto] alrededor de un eje. «taco» hace dientes en el borde de afuera */
  torno(perfil, n, eje, o, e, taco) {
    const f = TORNOS[eje], m = this.malla(e), mx = Math.max(...perfil.map((p) => p[0])), P = (i, q) => { const a = ((i % n) / n) * PI2, r = q[0] * (taco && i % 4 > 1 && q[0] > mx - 0.01 ? 1 - taco : 1), p = f(Math.cos(a) * r, Math.sin(a) * r, q[1]); return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; };
    for (let k = 0; k + 1 < perfil.length; k++) { const A = perfil[k], B = perfil[k + 1], dr = B[0] - A[0], dh = B[1] - A[1], l = Math.hypot(dr, dh) || 1, N = (i) => { const a = (i / n) * PI2; return f((Math.cos(a) * dh) / l, (Math.sin(a) * dh) / l, -dr / l); };
      for (let i = 0; i < n; i++) { const a = P(i, A), b = P(i + 1, A), c = P(i + 1, B), d = P(i, B), na = N(i), nb = N(i + 1); if (A[0] > 1e-6) this.tri(m, a, b, c, na, nb, nb); if (B[0] > 1e-6) this.tri(m, a, c, d, na, nb, na); } }
  }
  cil(r, h, eje, o, e, n) { const b = Math.min(0.06, r * 0.2, h * 0.2); this.torno([[0, 0], [r, 0], [r, h - b], [r - b, h], [0, h]], n || (this.fino ? 18 : 10), eje, o, e); }
  bola(r, o, e) { const k = this.fino ? 8 : 5; this.torno(Array.from({ length: k + 1 }, (_, i) => { const a = (i / k) * Math.PI - Math.PI / 2; return [Math.max(0, Math.cos(a) * r), Math.sin(a) * r]; }), this.fino ? 16 : 10, "z", o, e); }
  /* Caja con el borde de arriba biselado; «o» es el centro de la base */
  caja(o, t, e) {
    const [w, d, h] = t, b = Math.min(0.1, w * 0.12, d * 0.12, h * 0.25), m = this.malla(e), x = w / 2, y = d / 2, Q = (x, y, z) => [o[0] + x, o[1] + y, o[2] + z], c4 = (a, b, c, d) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, N = n.map((q) => q / l); this.tri(m, a, b, c, N); this.tri(m, a, c, d, N); };
    const A = [[-x, -y], [x, -y], [x, y], [-x, y]]; for (let i = 0; i < 4; i++) { const a = A[i], c = A[(i + 1) % 4], u = (p) => [p[0] - Math.sign(p[0]) * b, p[1] - Math.sign(p[1]) * b]; c4(Q(...a, 0), Q(...c, 0), Q(...c, h - b), Q(...a, h - b)); c4(Q(...a, h - b), Q(...c, h - b), Q(...u(c), h), Q(...u(a), h)); }
    c4(Q(-x + b, -y + b, h), Q(x - b, -y + b, h), Q(x - b, y - b, h), Q(-x + b, y - b, h)); c4(Q(-x, y, 0), Q(x, y, 0), Q(x, -y, 0), Q(-x, -y, 0));
  }
  objetos() { return [...this.M.values(), ...this.O]; }
}
/* La misma placa como dibujo para los botones (así el botón muestra la pieza de verdad) */
const trazo = (R) => R.map((P) => "M" + P.map((p) => p[0].toFixed(2) + " " + (-p[1]).toFixed(2)).join("L") + "Z").join("");
