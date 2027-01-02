/* El recorrido de la montaña rusa, sin pantalla: puntos, alturas y tramos. Lo usan la simulación y el dibujo.
   piezas: [recta de adelante, curva, recta de atrás] */
export const PIEZAS = {
  recta: { nombre: "Recta", precio: 0, emo: 0, en: [0, 2] }, colina: { nombre: "Colina", precio: 90, emo: 1, en: [0, 2] }, salto: { nombre: "Colina alta", precio: 160, emo: 2, en: [0, 2] }, rizo: { nombre: "Rizo", precio: 280, emo: 3, en: [0, 2] },
  plana: { nombre: "Plana", precio: 0, emo: 0, en: [1] }, alta: { nombre: "Alta", precio: 110, emo: 1, en: [1] },
};
export const VIA0 = ["colina", "plana", "rizo"], emocion = (p) => 2 + p.reduce((s, k) => s + PIEZAS[k].emo, 0);
const PI = Math.PI, suave = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, ALTO = 5.2, BAJO = 0.75, hechas = {};
export function via(piezas = VIA0) {
  const llave = piezas.join(); if (hechas[llave]) return hechas[llave];
  const P = [], marca = {}, pon = (x, y, z, u = null, ladea = 0) => P.push({ x, y, z, u, ladea });
  const recta = (x0, x1, z, f, n = 40) => { for (let i = 0; i < n; i++) { const k = i / n; pon(x0 + (x1 - x0) * k, f(k), z); } }, arco = (cx, cz, r, a0, a1, f, n, lad) => { for (let i = 0; i < n; i++) { const k = i / n, a = a0 + (a1 - a0) * k; pon(cx + r * Math.cos(a), f(k), cz + r * Math.sin(a), null, lad * Math.sin(k * PI)); } };
  recta(-2, 1.9, 2.3, () => BAJO, 30); marca.subida = P.length;
  /* La subida: media curva plana y después sube parejo hasta arriba */
  const La = 2.7 * PI, Lr = 4.25, S0 = La * 0.52, S1 = La + Lr - 0.5, alza = (d) => { const k = Math.max(0, Math.min(1, (d - S0) / (S1 - S0))), e = 0.14; const f = k < e ? (k * k) / (2 * e) : k > 1 - e ? 1 - e - (1 - k) ** 2 / (2 * e) : k - e / 2; return BAJO + ((ALTO - BAJO) * f) / (1 - e); };
  arco(1.9, -0.4, 2.7, PI / 2, -PI / 2, (k) => alza(k * La), 70, 0.12); recta(1.9, -2.35, -3.1, (k) => alza(La + k * Lr), 40); marca.recorrido = P.length;
  /* La gran bajada, en curva, hasta entrar en la recta de adelante */
  const Lb = 2 * PI, baja = (d) => ALTO - (ALTO - 0.9) * suave((d - Lb * 0.12) / (Lb * 0.88 + 1.1)); arco(-2.35, -1.1, 2, 1.5 * PI, PI / 2, (k) => baja(k * Lb), 60, 0.55);
  const tramo = (k, x0, x1, z, y) => { const t = piezas[k], s = Math.sign(x1 - x0), L = Math.abs(x1 - x0), n = 50; if (t !== "rizo") { const h = { recta: 0, colina: 1.35, salto: 2.15 }[t]; recta(x0, x1, z, (q) => y(q) + h * Math.sin(Math.max(0, Math.min(1, (q - (k ? 0.04 : 0.26)) / (k ? 0.92 : 0.72))) * PI) ** 2, n); return; }
    const r = 1.2, q0 = k ? 0.52 : 0.64, xc = x0 + s * L * q0; for (let i = 0; i < n; i++) { const q = (i / n) * q0; pon(x0 + s * L * q, y(q), z + 0.34 * suave(q / q0)); } const y0 = y(q0); for (let i = 0; i < 64; i++) { const a = (i / 64) * 2 * PI; pon(xc + s * r * Math.sin(a), y0 + r - r * Math.cos(a), z + 0.34 - 0.68 * (i / 64), [-s * Math.sin(a), Math.cos(a), 0]); } for (let i = 0; i < 30; i++) { const q = q0 + (i / 30) * (1 - q0); pon(x0 + s * L * q, y(q), z - 0.34 * (1 - suave(i / 30))); } };
  tramo(0, -2.35, 1.9, 0.9, (q) => baja(Lb + q * 4.25));
  arco(1.9, -0.2, 1.1, PI / 2, -PI / 2, (k) => 0.9 + (piezas[1] === "alta" ? 1.15 * Math.sin(k * PI) ** 2 : 0), 30, piezas[1] === "alta" ? 0.7 : 0.4);
  tramo(2, 1.9, -1.6, -1.3, (q) => 0.9 - 0.15 * suave(q)); marca.freno = P.length; recta(-1.6, -2, -1.3, () => BAJO, 4); arco(-2, 0.5, 1.8, 1.5 * PI, PI / 2, () => BAJO, 50, 0.1);
  /* Distancias y direcciones */
  const N = P.length, D = [0]; for (let i = 1; i <= N; i++) { const a = P[i - 1], b = P[i % N]; D.push(D[i - 1] + Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)); } const L = D[N];
  P.forEach((p, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N], t = [b.x - a.x, b.y - a.y, b.z - a.z], l = Math.hypot(...t); p.t = t.map((v) => v / l); });
  P.forEach((p) => { const t = p.t; let u = p.u; if (!u) { const la = [t[2], 0, -t[0]], ll = Math.hypot(la[0], la[2]) || 1; u = [(la[0] / ll) * Math.sin(p.ladea), Math.cos(p.ladea), (la[2] / ll) * Math.sin(p.ladea)]; } const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = u.map((v, i) => v - d * t[i]); const l = Math.hypot(...u); p.u = u.map((v) => v / l); });
  const en = (s) => { s = ((s % L) + L) % L; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (D[m] <= s) a = m; else b = m; } return [a, (s - D[a]) / (D[a + 1] - D[a] || 1)]; };
  const punto = (s) => { const [i, k] = en(s), a = P[i], b = P[(i + 1) % N], m = (p, q) => p + (q - p) * k, v = (p, q) => { const r = p.map((w, e) => m(w, q[e])), l = Math.hypot(...r); return r.map((w) => w / l); }; return { x: m(a.x, b.x), y: m(a.y, b.y), z: m(a.z, b.z), t: v(a.t, b.t), u: v(a.u, b.u) }; };
  const alto = (s) => { const [i, k] = en(s), a = P[i].y; return a + (P[(i + 1) % N].y - a) * k; };
  return (hechas[llave] = { L, punto, alto, puntos: P, emo: emocion(piezas), ini: { estacion: 0, subida: D[marca.subida], recorrido: D[marca.recorrido], freno: D[marca.freno] } });
}
