/* Geometría del avatar. Toda cabeza es una «forma» y todo lo que se le pone (pelo, sombrero, cara) se calcula sobre esa misma forma:
   por eso cualquier pieza le queda a cualquier especie. Frente = +z, arriba = +y.
   Forma: { d: [ancho, alto, fondo], n: 2 esfera … 6 caja, cono: cuánto se angosta arriba, onda: [cuántas, cuánto], bultos: [[az, pol, alto, ancho]] }
   Ángulos: az = vuelta (0 = cara, + = derecha de quien mira), pol = desde la coronilla (0) hasta el cuello (π). */
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
export const PI = Math.PI, { sin, cos, abs, pow, max, min, exp, acos, hypot } = Math;
export const dir = (az, pol) => [sin(pol) * sin(az), cos(pol), sin(pol) * cos(az)];

export function radio(f, [x, y, z]) {
  const [a, b, c] = f.d, n = f.n || 2; let r;
  if (f.cono) { let lo = 0, hi = 3; for (let i = 0; i < 16; i++) { const s = (lo + hi) / 2, k = max(0.2, 1 - f.cono * (y * s) / b); if (pow(abs(x * s / (a * k)), n) + pow(abs(y * s / b), n) + pow(abs(z * s / (c * k)), n) < 1) lo = s; else hi = s; } r = lo; }
  else r = pow(pow(abs(x / a), n) + pow(abs(y / b), n) + pow(abs(z / c), n), -1 / n);
  if (f.onda) r *= 1 + f.onda[1] * cos(f.onda[0] * Math.atan2(x, z)) * (1 - y * y);
  for (const [az, pol, alto, ancho] of f.bultos || []) { const q = dir(az, pol), t = acos(max(-1, min(1, q[0] * x + q[1] * y + q[2] * z))); r += alto * exp(-(t * t) / (ancho * ancho)); }
  return r;
}
/* Un punto de la superficie, levantado `e` */
export const punto = (f, az, pol, e = 0) => { const q = dir(az, pol), r = radio(f, q) + e; return [q[0] * r, q[1] * r, q[2] * r]; };

/* Superficie de (nu+1)×(nv+1) puntos. Con suave=true se pegan las costuras para que la luz y el contorno no se corten */
export function malla(nu, nv, fn, suave = true) {
  const p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); uv.push(i / nu, 1 - j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
  let g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  if (suave) g = mergeVertices(g, 1e-4); else g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g;
}
const _cabeza = (f) => malla(56, 36, (u, v) => punto(f, u * 2 * PI, v * PI));

/* Borde de un peinado o gorro: qué tan abajo llega adelante, a los lados y atrás */
export const linea = (fr, la, at) => (az) => { const a = abs(Math.atan2(sin(az), cos(az))), t = a < PI / 2 ? a / (PI / 2) : a / (PI / 2) - 1, s = (1 - cos(t * PI)) / 2; return a < PI / 2 ? fr + (la - fr) * s : la + (at - la) * s; };
/* Casco que sigue la cabeza hasta `borde(az)`, con grosor `e` y relieve opcional */
export function casco(f, borde, e, relieve) {
  const b = typeof borde === "function" ? borde : () => borde, N = 16;
  return malla(56, N + 2, (u, v) => { const az = u * 2 * PI, j = Math.round(v * (N + 2)), B = b(az), t = min(1, j / N), pol = max(0.0001, t * B), h = (relieve ? relieve(az, pol, t) : 0);
    return punto(f, az, pol, j <= N ? (e + h) * max(min(1, 0.07 / e), pow(1 - pow(t, 5), 0.5)) : j === N + 1 ? e * 0.3 : -0.05); });
}
/* Ala de sombrero que sale de la cabeza a la altura `pol` */
export const ala = (f, pol, ancho, curva = () => 0, e = 0.1) => malla(56, 7, (u, v) => {
  const az = u * 2 * PI, j = Math.round(v * 7), w = typeof ancho === "function" ? ancho(az) : ancho, k = [0, 0.34, 0.7, 1, 1, 0.7, 0.34, 0][j], [x, y, z] = punto(f, az, pol, e - 0.06), l = hypot(x, z) || 1;
  return [x + (x / l) * w * k, y + curva(az, k) + (j < 4 ? 0.055 : 0), z + (z / l) * w * k]; });
/* Parche pegado a la cara: sigue narices y hocicos. Devuelve la malla con uv de 0 a 1 */
function _parche(f, w, h, e = 0.008) {
  return malla(40, 40, (u, v) => { const x = (u * 2 - 1) * w, y = (1 - v * 2) * h; let lo = 0, hi = 3;
    for (let i = 0; i < 16; i++) { const z = (lo + hi) / 2, l = hypot(x, y, z) || 1; if (l < radio(f, [x / l, y / l, z / l])) lo = z; else hi = z; }
    const l = hypot(x, y, lo) || 1, k = 1 + e / l; return [x * k, y * k, lo * k]; }, false);
}
/* Mancha redonda pegada a la superficie */
export const mancha = (f, az, pol, r, e = 0.012) => { const c = new THREE.Vector3(...dir(az, pol)), t = new THREE.Vector3(0, 1, 0.01).cross(c).normalize(), b = c.clone().cross(t);
  return malla(14, 3, (u, v) => { const q = c.clone().addScaledVector(t, cos(u * 2 * PI) * r * v).addScaledVector(b, sin(u * 2 * PI) * r * v).normalize(), k = radio(f, [q.x, q.y, q.z]) + e; return [q.x * k, q.y * k, q.z * k]; }); };

/* Formas simples */
const _esfera = (r, a = 24, b = 16) => malla(a, b, (u, v) => { const q = dir(u * 2 * PI, v * PI); return [q[0] * r, q[1] * r, q[2] * r]; });
const _bloque = (w, h, d, n = 5) => malla(32, 20, (u, v) => punto({ d: [w / 2, h / 2, d / 2], n }, u * 2 * PI, v * PI));
/* Cápsula que cuelga desde el origen hacia abajo, con radio distinto arriba y abajo */
const _colgante = (r1, r2, largo, n = 18) => _torneado([[0, r1], ...arco(r1, 0, 1, 1), ...arco(r2, -largo, -1, -1), [0, -largo - r2]].map(([x, y]) => [x, y]), n);
const arco = (r, y0, s) => { const o = []; for (let i = 1; i <= 5; i++) { const t = (i / 5) * (PI / 2); o.push(s > 0 ? [r * sin(t), y0 + r * cos(t)] : [r * cos(t - PI / 10), y0 - r * sin(t - PI / 10)]); } return o; };
/* Girar un perfil [radio, y] alrededor del eje. Con uv=true el frente queda en el centro del dibujo */
function _torneado(p, n = 36, { uv = false, z = 1 } = {}) {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const g = malla(n, p.length - 1, (u, v) => { const [r, y] = p[Math.round(v * (p.length - 1))], a = (u * 2 - 1) * PI; return [r * sin(a), y, r * cos(a) * z]; }, !uv);
  return g;
}
const _cono = (r, h, n = 20) => _torneado([[0, h], [r * 0.1, h * 0.97], [r * 0.55, h * 0.5], [r * 0.92, h * 0.1], [r, 0], [r * 0.8, -0.03], [0, -0.03]], n);
const _cilindro = (a, b, h, n = 28) => _torneado([[0, h / 2], [a * 0.9, h / 2], [a, h / 2 - 0.02], [b, -h / 2 + 0.02], [b * 0.9, -h / 2], [0, -h / 2]], n);
const _toro = (r, g, arc = 2 * PI, n = 40) => { const t = new THREE.TorusGeometry(r, g, 10, n, arc); return arc > 6.28 ? malla(n, 10, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI; return [(r + g * cos(b)) * cos(a), (r + g * cos(b)) * sin(a), -g * sin(b)]; }) : t; };
export const tubo = (g, puntos, n = 28) => { const c = new THREE.CatmullRomCurve3(puntos.map((q) => new THREE.Vector3(...q))), F = c.computeFrenetFrames(n), R = typeof g === "function" ? g : () => g;
  return malla(10, n + 2, (u, v) => { const j = Math.round(v * (n + 2)), i = max(0, min(n, j - 1)), q = c.getPointAt(i / n), r = j === 0 || j === n + 2 ? 0 : R(i / n), a = -u * 2 * PI; q.addScaledVector(F.normals[i], cos(a) * r).addScaledVector(F.binormals[i], sin(a) * r); return [q.x, q.y, q.z]; }); };
/* Figura plana con grosor, a partir de puntos [x, y] */
const _plana = (p, g = 0.06, curva = false) => { const s = new THREE.Shape(); if (curva) { s.moveTo(...p[0]); s.splineThru(p.slice(1).concat([p[0]]).map((q) => new THREE.Vector2(...q))); } else p.forEach((q, i) => (i ? s.lineTo(...q) : s.moveTo(...q)));
  const e = new THREE.ExtrudeGeometry(s, { depth: g, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 10 }); e.translate(0, 0, -g / 2); const m = e.clone(); m.deleteAttribute("uv"); m.deleteAttribute("normal"); e.userData.contorno = mergeVertices(m, 1e-3); e.userData.contorno.computeVertexNormals(); return e; };
export const estrella = (r, k = 0.5, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + (i * PI) / n, q = i % 2 ? r * k : r; return [cos(a) * q, sin(a) * q]; });

/* Las formas que solo dependen de números se hacen una vez y se comparten entre muñecos: así las miniaturas salen rápido. No se borran con el muñeco */
const guardadas = new Map(), ids = new WeakMap(); let nid = 0;
const memo = (nombre, fn) => (...a) => { const k = nombre + JSON.stringify(a, (c, v) => (typeof v === "function" ? (ids.has(v) || ids.set(v, ++nid), "f" + ids.get(v)) : typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v)); let g = guardadas.get(k); if (!g) { g = fn(...a); g.userData.compartida = true; guardadas.set(k, g); } return g; };
export const cabeza = memo("cabeza", _cabeza), esfera = memo("esfera", _esfera), bloque = memo("bloque", _bloque), colgante = memo("colgante", _colgante), torneado = memo("torneado", _torneado), cono = memo("cono", _cono), cilindro = memo("cilindro", _cilindro), toro = memo("toro", _toro), plana = memo("plana", _plana), parche = memo("parche", _parche);
