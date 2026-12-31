/* La rueda moscovita y el barco pirata, con las mismas formas y colores del carrusel. Todo mira hacia +z, donde está la fila */
import * as THREE from "three"; import { C, pinta, pon, unir } from "./modelos.js";
const TAU = Math.PI * 2, cil = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n), bola = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), caja = (x, y, z) => new THREE.BoxGeometry(x, y, z), aroZ = (r, t, n = 64) => new THREE.TorusGeometry(r, t, 8, n), torno = (l, n = 24) => new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), n);
/* Una barra entre dos puntos */
const EJE = new THREE.Vector3(0, 1, 0), barra = (a, b, r, n = 10) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), l = d.length(); return cil(r, r, l, n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(EJE, d.normalize())).translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); };
const entre = (a, b, n) => Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n; return a.map((v, e) => v + (b[e] - v) * k); });
/* Piso redondo, cerca con el hueco de las dos puertas, y tablero de mando */
function base(q, A, B, H, piso) {
  const r = 4.05, hueco = 0.27; q.pintura.push(pinta(pon(cil(3.72, 3.8, 0.14, 64), 0, 0.07), H), pinta(pon(cil(3.55, 3.6, 0.1, 64), 0, 0.17), piso));
  for (let i = 0; i <= 30; i++) { const a = Math.PI / 2 + hueco + (i / 30) * (TAU - 2 * hueco), x = Math.cos(a) * r, z = Math.sin(a) * r; q.pintura.push(pinta(pon(cil(0.045, 0.045, 0.82, 8), x, 0.41, z), B)); q.oro.push(pinta(pon(bola(0.075, 10, 8), x, 0.86, z), C.oro)); }
  for (const y of [0.32, 0.7]) q.pintura.push(pinta(pon(new THREE.TorusGeometry(r, 0.032, 6, 80, TAU - 2 * hueco).rotateX(Math.PI / 2), 0, y, 0, 0, -(Math.PI / 2 + hueco), 0), A));
  q.pintura.push(pinta(pon(caja(0.62, 0.9, 0.42), 2.0, 0.45, 4.05), H), pinta(pon(caja(0.72, 0.08, 0.56), 2.0, 0.95, 4.08, 0.42), B), pinta(pon(cil(0.07, 0.07, 0.07, 14), 2.1, 1.0, 4.12, 0.42), C.coral)); q.oro.push(pinta(pon(cil(0.06, 0.06, 0.06, 12), 1.85, 1.0, 4.12, 0.42), C.oro));
}
/* ---- Rueda: centro a 4,55 de alto y cabinas que cuelgan ---- */
export const RU = { r: 3.05, y: 4.55, z: 0.1, cuelga: 1.12 };
export function rueda(auto) {
  const A = auto ? C.coral : C.turq, B = C.crema, H = auto ? "#A83A34" : C.hondo, q = { pintura: [], oro: [] }, g = { pintura: [], oro: [] }, focos = [], { r, y, z } = RU;
  base(q, A, B, H, "#EAD9B4");
  /* Torres en A por delante y por detrás, sin tapar la cabina de abajo */
  for (const s of [-1, 1]) { const zz = z + s * 1.0; for (const l of [-1, 1]) { q.pintura.push(pinta(barra([l * 2.35, 0.15, zz + s * 0.25], [0, y, zz], 0.115), B)); q.pintura.push(pinta(pon(cil(0.26, 0.32, 0.22, 14), l * 2.35, 0.3, zz + s * 0.25), H)); } q.oro.push(pinta(pon(cil(0.42, 0.42, 0.14, 24), 0, y, zz + s * 0.06, Math.PI / 2), C.oro)); q.pintura.push(pinta(pon(cil(0.28, 0.28, 0.16, 24), 0, y, zz + s * 0.1, Math.PI / 2), C.coral)); }
  q.oro.push(pinta(pon(cil(0.13, 0.13, 2.1, 16), 0, y, z, Math.PI / 2), C.oro));
  /* Plataforma con dos escalones y el sensor infrarrojo en su poste */
  q.pintura.push(pinta(pon(caja(2.3, 0.2, 1.7), 0, 0.3, 1.95), "#C98650"), pinta(pon(caja(1.7, 0.1, 0.45), 0, 0.24, 3.0), "#B8733F")); for (let i = 0; i < 9; i++) q.pintura.push(pinta(pon(caja(0.22, 0.02, 1.66), -1.0 + i * 0.25, 0.41, 1.95), i % 2 ? "#D39860" : "#BE7A45"));
  for (const x of [-1.08, 1.08]) q.pintura.push(pinta(pon(cil(0.04, 0.04, 0.75, 8), x, 0.75, 1.25), H), pinta(pon(caja(0.16, 0.2, 0.2), x, 1.18, 1.22), "#22384A")); q.pintura.push(pinta(pon(bola(0.06, 10, 8), -1.08, 1.18, 1.08), "#FF4A3A"));
  /* Lo que gira: dos aros, radios, travesaños y una estrella */
  for (const s of [-1, 1]) { const zz = s * 0.72; g.pintura.push(pinta(pon(aroZ(r, 0.075), 0, 0, zz), A), pinta(pon(aroZ(r * 0.62, 0.05, 48), 0, 0, zz), B), pinta(pon(cil(0.55, 0.55, 0.1, 24), 0, 0, zz, Math.PI / 2), H)); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, a2 = ((i + 1) / 8) * TAU, b = ((i + 0.5) / 8) * TAU; g.pintura.push(pinta(barra([Math.sin(a) * 0.4, -Math.cos(a) * 0.4, zz], [Math.sin(a) * r, -Math.cos(a) * r, zz], 0.045, 8), B), pinta(barra([Math.sin(a) * r * 0.62, -Math.cos(a) * r * 0.62, zz], [Math.sin(b) * r, -Math.cos(b) * r, zz], 0.026, 6), A), pinta(barra([Math.sin(a2) * r * 0.62, -Math.cos(a2) * r * 0.62, zz], [Math.sin(b) * r, -Math.cos(b) * r, zz], 0.026, 6), A)); } }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, x = Math.sin(a), k = -Math.cos(a); g.oro.push(pinta(barra([x * r, k * r, -0.8], [x * r, k * r, 0.8], 0.05), C.oro)); focos.push(...entre([x * 0.7, k * 0.7, 0.8], [x * r, k * r, 0.8], 5)); }
  for (let i = 0; i < 32; i++) { const a = ((i + 0.5) / 32) * TAU; focos.push([Math.sin(a) * r, -Math.cos(a) * r, 0.83]); }
  return { quieto: unir(q), gira: unir(g), focos };
}
/* La cabina cuelga de y = 0. El blanco toma su color */
export function cabina() {
  const c = RU.cuelga, t = [pinta(pon(torno([[0, 0], [0.42, 0.02], [0.56, 0.16], [0.62, 0.5], [0.57, 0.5], [0.5, 0.16], [0, 0.14]], 28), 0, -c), C.blanco), pinta(pon(torno([[0.74, 0], [0.5, 0.2], [0.18, 0.34], [0.02, 0.38], [0, 0.3], [0.7, -0.02]], 28), 0, 0.12), C.blanco)];
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; t.push(pinta(pon(cil(0.024, 0.024, 0.8, 8), Math.cos(a) * 0.56, -0.24, Math.sin(a) * 0.56), C.crema)); }
  return unir({ tina: t, oro: [pinta(pon(new THREE.TorusGeometry(0.6, 0.035, 8, 32).rotateX(Math.PI / 2), 0, -c + 0.5), C.oro), pinta(pon(new THREE.TorusGeometry(0.72, 0.03, 8, 32).rotateX(Math.PI / 2), 0, 0.13), C.oro), pinta(pon(bola(0.08), 0, 0.53), C.oro)] });
}
/* El letrero de una cabina dañada: tablas cruzadas */
export const danada = () => unir({ a: [pinta(pon(caja(1.15, 0.13, 0.05), 0, -0.42, 0.62, 0, 0, 0.5), "#FFC23C"), pinta(pon(caja(1.15, 0.13, 0.05), 0, -0.42, 0.65, 0, 0, -0.5), "#E4533D")] }).a;
export const TINTAS = ["#F2654F", "#F7B733", "#1FA7A0", "#3C78B5", "#E77A9B", "#7FB34E", "#8E5A9B", "#F08A3C"];
/* Lugar de cada pasajero dentro de su cabina */
export const enCabina = (k) => ({ x: k % 2 ? 0.25 : -0.25, y: -RU.cuelga + 0.02 });

/* ---- Barco: cuelga de un eje a 5,1 de alto ---- */
export const BA = { y: 5.1, r: 4.2 };
/* Los 16 puestos: cuatro bancas de cuatro, que miran al centro */
export const BANCAS = Array.from({ length: 16 }, (_, i) => { const x = [-0.62, 0.62, -1.42, 1.42][i >> 2], z = [-0.72, -0.25, 0.25, 0.72][i % 4]; return { x, z, y: -Math.sqrt(BA.r * BA.r - x * x) + 0.42, dir: x < 0 ? Math.PI / 2 : -Math.PI / 2 }; });
export function barco(auto) {
  const A = auto ? C.coral : C.turq, B = C.crema, H = auto ? "#A83A34" : C.hondo, q = { pintura: [], oro: [] }, g = { pintura: [], oro: [] }, focos = [], { y, r } = BA;
  base(q, A, B, H, "#5FC0CF"); for (const [k, c] of [[2.9, "#8ED8DF"], [2.0, "#5FC0CF"], [1.2, "#8ED8DF"]]) q.pintura.push(pinta(pon(cil(k, k, 0.01, 48), 0, 0.225 + (3 - k) * 0.004), c));
  /* Muelle hasta el barco */
  q.pintura.push(pinta(pon(caja(2.0, 0.42, 1.9), 0, 0.28, 2.55), "#B8733F")); for (let i = 0; i < 8; i++) q.pintura.push(pinta(pon(caja(0.23, 0.03, 1.9), -0.875 + i * 0.25, 0.5, 2.55), i % 2 ? "#D39860" : "#C28049"));
  for (const s of [-1, 1]) { const zz = s * 1.42; for (const l of [-1, 1]) { const p = [l * 2.75, 0.15, zz + s * 0.35], c = [0, y, zz]; q.pintura.push(pinta(barra(p, c, 0.14, 12), B), pinta(pon(cil(0.3, 0.38, 0.26, 14), p[0], 0.3, p[2]), H)); if (s > 0) focos.push(...entre([p[0], p[1], p[2] + 0.16], [c[0], c[1], c[2] + 0.16], 11)); } q.oro.push(pinta(pon(cil(0.36, 0.36, 0.18, 24), 0, y, zz + s * 0.06, Math.PI / 2), C.oro)); }
  q.oro.push(pinta(pon(cil(0.12, 0.12, 3.0, 16), 0, y, 0, Math.PI / 2), C.oro));
  /* Casco: se cose sección por sección, y por abajo sigue el círculo del péndulo */
  const n = 28, m = 12, P = [], sec = (i) => { const t = (i / n) * 2 - 1, x = t * 2.35, an = 1.02 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 3.2)) + 0.05, ab = -Math.sqrt(r * r - x * x), al = ab + 0.72 + 0.38 * t ** 4; return Array.from({ length: m + 1 }, (_, k) => { const a = (k / m) * Math.PI, c = Math.cos(a), s = Math.sin(a); return [x * (1 + 0.1 * (1 - s) * Math.abs(t) ** 3), al + (ab - al) * s ** 0.75, Math.sign(c) * Math.abs(c) ** 0.6 * an]; }); };
  for (let i = 0; i < n; i++) { const a = sec(i), b = sec(i + 1); for (let k = 0; k < m; k++) P.push(a[k], b[k + 1], b[k], a[k], a[k + 1], b[k + 1]); }
  const casco = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(P.flat()), 3)); casco.computeVertexNormals(); const alto = (x, yy) => yy + Math.sqrt(Math.max(0, r * r - x * x));
  const pc = pinta(casco, (x, yy) => { const h = alto(x, yy); return h > 0.56 ? A : h > 0.46 ? C.oro : Math.floor(h / 0.12) % 2 ? "#8A5032" : "#9C5E3B"; }), pd = pc.clone(), pp = pd.attributes.position, nn = pd.attributes.normal; for (let i = 0; i < pp.count; i += 3) { for (const at of [pp, nn]) { const x = at.getX(i), yy = at.getY(i), zz = at.getZ(i); at.setXYZ(i, at.getX(i + 1), at.getY(i + 1), at.getZ(i + 1)); at.setXYZ(i + 1, x, yy, zz); } } for (let i = 0; i < pp.count; i++) { nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); pp.setXYZ(i, pp.getX(i) * 0.97, pp.getY(i) + 0.03, pp.getZ(i) * 0.94); } g.pintura.push(pc, pd);
  g.pintura.push(pinta(pon(caja(3.6, 0.05, 1.5), 0, -r + 0.36), "#C98650"));
  for (const x of [-1.42, -0.62, 0.62, 1.42]) { const by = -Math.sqrt(r * r - x * x), s = Math.sign(x); g.pintura.push(pinta(pon(caja(0.36, 0.1, 1.86), x, by + 0.78), H), pinta(pon(caja(0.08, 0.42, 1.86), x + s * 0.22, by + 0.98, 0, 0, 0, -s * 0.12), H)); }
  /* Proa con cabeza de dragón y popa con farol */
  const px = 2.5, py = -r + 1.95; g.pintura.push(pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[2.2, -r + 1.35, 0], [px + 0.1, py - 0.1, 0], [px + 0.02, py + 0.35, 0], [px + 0.2, py + 0.62, 0]].map((v) => new THREE.Vector3(...v))), 16, 0.15, 10), A), pinta(pon(bola(0.24), px + 0.28, py + 0.68, 0, 0, 0, 0, [1.25, 0.9, 0.85]), A), pinta(pon(bola(0.15), px + 0.52, py + 0.6, 0, 0, 0, 0, [1.3, 0.7, 0.9]), A)); for (const s of [-1, 1]) { g.pintura.push(pinta(pon(bola(0.065, 10, 8), px + 0.36, py + 0.8, s * 0.13), C.blanco), pinta(pon(bola(0.035, 8, 6), px + 0.41, py + 0.81, s * 0.16), "#22180F")); g.oro.push(pinta(pon(cil(0.005, 0.05, 0.28, 8), px + 0.12, py + 0.95, s * 0.12, 0, 0, 0.5), C.oro)); }
  g.pintura.push(pinta(pon(caja(0.14, 0.9, 0.5), -2.42, -r + 1.6, 0, 0, 0, 0.22), H)); g.oro.push(pinta(pon(bola(0.17), -2.56, -r + 2.22), C.oro)); focos.push();
  /* Brazos hasta el eje, mástil, vela y bandera pirata */
  for (const s of [-1, 1]) for (const l of [-1, 1]) g.pintura.push(pinta(barra([l * 1.75, -r + 1.1, s * 0.98], [0, 0, s * 1.2], 0.07), B)); g.oro.push(pinta(pon(cil(0.055, 0.075, r - 0.4, 10), 0, -r / 2 + 0.1), C.oro));
  const v = new THREE.PlaneGeometry(1.9, 1.25, 12, 6); { const p = v.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i); p.setZ(i, 0.26 * Math.cos((x / 1.9) * Math.PI) * Math.cos((yy / 1.25) * Math.PI) + 0.08); p.setX(i, x * (0.86 - yy * 0.24)); } v.computeVertexNormals(); } const v2 = v.clone().scale(-1, 1, 1).rotateY(Math.PI).scale(1, 1, 1); for (const vv of [v, v2]) g.pintura.push(pinta(pon(vv, 0, -1.72, vv === v ? 0.02 : 0.0), (x) => (Math.floor((x + 5) / 0.27) % 2 ? C.crema : C.coral)));
  g.oro.push(pinta(pon(cil(0.04, 0.04, 1.9, 8), 0, -1.08, 0.04, 0, 0, Math.PI / 2), C.oro));
  /* Calavera en la vela */
  g.pintura.push(pinta(pon(cil(0.33, 0.33, 0.03, 28), 0, -1.7, 0.37, Math.PI / 2), "#20303E"), pinta(pon(bola(0.17), 0, -1.65, 0.38, 0, 0, 0, [1, 0.92, 0.4]), C.blanco), pinta(pon(caja(0.17, 0.12, 0.08), 0, -1.81, 0.4), C.blanco)); for (const s of [-1, 1]) g.pintura.push(pinta(pon(bola(0.045, 10, 8), s * 0.065, -1.66, 0.45), "#20303E"));
  /* La llanta que empuja, con su motor */
  const ll = { pintura: [pinta(pon(new THREE.TorusGeometry(0.26, 0.12, 10, 28), 0, 0), "#2B2F36"), pinta(pon(cil(0.17, 0.17, 0.16, 16), 0, 0, 0, Math.PI / 2), C.coral), ...[0, 1, 2].map((i) => pinta(pon(caja(0.4, 0.05, 0.19), 0, 0, 0, 0, 0, (i * Math.PI) / 3), C.crema))] }; q.pintura.push(pinta(pon(caja(0.95, 0.34, 0.34), 0, 0.36, -0.42), H));
  return { quieto: unir(q), gira: unir(g), llanta: unir(ll), focos };
}
