/* Los modelos 3D, hechos solo con formas. Frente = +x, arriba = +y, una casilla = 2 unidades.
   Cada pieza: [forma, color, material, posición, giro, parte móvil]. Se juntan por material y parte, así 100 máquinas iguales son pocas llamadas de dibujo. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const C = { crema: "#FFF3DC", tinta: "#3B2618", cacao: "#5A3320", choco: "#3E2013", cobre: "#D0783C", laton: "#E3B04B", acero: "#C9CDD2", oscuro: "#4A4440", goma: "#38322F", madera: "#B97A45", clara: "#DDA96B", rojo: "#C8425F", hoja: "#4E9A57", hoja2: "#6DB565", blanco: "#FFFDF7", grano: "#8A5230", vaina: "#E59A2F" };
const caja = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cil = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n);
const esf = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);
const cupula = (r) => new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
const toro = (r, g, arco = Math.PI * 2) => new THREE.TorusGeometry(r, g, 6, r < 0.2 ? 14 : 28, arco);
const tubo = (g, ...p) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, "catmullrom", 0.2), 14, g, 7);
const perfil = (p, n = 32) => new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(...q)), n);
const X = Math.PI / 2;
const patas = (w, d, h, c = C.oscuro) => [[-w, -d], [w, -d], [-w, d], [w, d]].map(([x, z]) => [caja(0.14, h, 0.14, 0.03), c, "metal", [x, h / 2, z]]);
/* Faro de estado: verde trabaja, azul espera, ámbar atascado, rojo averiado */
const faro = (x, y, z) => [[cil(0.035, 0.035, 0.34, 10), C.oscuro, "metal", [x, y + 0.17, z]], [cil(0.13, 0.15, 0.05, 20), C.oscuro, "metal", [x, y + 0.34, z]], [esf(0.13, 16, 12), "#fff", "estado", [x, y + 0.44, z]]];
const base = (P) => [[caja(1.86, 0.16, 1.86, 0.06), C.tinta, "mate", [0, 0.08, 0]], [caja(1.74, 0.1, 1.74, 0.05), P, "pintura", [0, 0.2, 0]]];
const boca = (P) => [[caja(0.42, 0.14, 1.06, 0.04), C.oscuro, "metal", [0.82, 0.64, 0]], [caja(0.42, 0.14, 1.06, 0.04), C.oscuro, "metal", [-0.82, 0.64, 0]], [caja(0.36, 0.36, 0.9, 0.05), P, "pintura", [0.78, 0.42, 0]], [caja(0.36, 0.36, 0.9, 0.05), P, "pintura", [-0.78, 0.42, 0]]];

/* Cinta curva: entra por el lado (z = −lado) y sale por el frente (+x). Centro del arco en (1, −lado) */
const enArco = (r, t, y, lado) => [1 - r * Math.cos(t), y, lado * (-1 + r * Math.sin(t))];
export function bandaRecta() { const g = new THREE.PlaneGeometry(2, 1.3); g.rotateX(-X); g.translate(0, 0.705, 0); return g; }
export function bandaCurva(lado) {
  const n = 14, p = [], u = [], N = [];
  for (let i = 0; i < n; i++) { const q = (r, k) => { p.push(...enArco(r, (k / n) * X, 0.705, lado)); u.push(k / n, (r - 0.35) / 1.3); N.push(0, 1, 0); }; const v = [[0.35, i], [1.65, i], [1.65, i + 1], [0.35, i], [1.65, i + 1], [0.35, i + 1]]; if (lado < 0) for (const j of [0, 3]) [v[j + 1], v[j + 2]] = [v[j + 2], v[j + 1]]; for (const [r, k] of v) q(r, k); } /* la cara de arriba siempre al frente */
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); return g;
}
const riel = (r, lado) => tubo(0.075, ...Array.from({ length: 9 }, (_, i) => enArco(r, (i / 8) * X, 0.73, lado)));
const arcoDe = (lado) => [[riel(0.31, lado), C.crema, "pintura"], [riel(1.69, lado), C.crema, "pintura"], ...[0.5, 0.85, 1.2, 1.5].map((r) => [riel(r, lado), C.oscuro, "metal", [0, -0.15, 0]]), [cil(0.1, 0.14, 0.6, 14), C.oscuro, "metal", [0.3, 0.3, -0.3 * lado]]];

export const MODELOS = (P) => ({
  cinta: [[caja(2, 0.18, 0.1, 0.04), C.crema, "pintura", [0, 0.72, 0.7]], [caja(2, 0.18, 0.1, 0.04), C.crema, "pintura", [0, 0.72, -0.7]], [caja(1.98, 0.1, 1.3, 0.02), C.oscuro, "metal", [0, 0.62, 0]], [caja(0.12, 0.6, 0.12, 0.03), C.oscuro, "metal", [0, 0.3, 0.62]], [caja(0.12, 0.6, 0.12, 0.03), C.oscuro, "metal", [0, 0.3, -0.62]], [caja(0.1, 0.08, 1.24, 0.02), C.oscuro, "metal", [0, 0.2, 0]]],
  curvaD: arcoDe(1), curvaI: arcoDe(-1),
  repartidor: [...base(P), [cil(0.55, 0.7, 0.4, 32), C.crema, "pintura", [0, 0.42, 0]], [cil(0.92, 0.92, 0.1, 40), C.oscuro, "metal", [0, 0.64, 0]], [toro(0.92, 0.06), C.cobre, "metal", [0, 0.7, 0], [X, 0, 0]], [cil(0.84, 0.84, 0.03, 40), C.laton, "metal", [0, 0.7, 0], null, "disco"], [caja(0.8, 0.02, 0.2, 0.01), P, "pintura", [0.05, 0.725, 0], null, "disco"], [new THREE.ConeGeometry(0.26, 0.34, 3), P, "pintura", [0.55, 0.722, 0], [0, 0, -X], "disco", [1, 1, 0.08]]],
  tolva: [...base(P), ...patas(0.68, 0.68, 1.5, C.oscuro), [perfil([[0.24, 1.0], [0.3, 1.0], [0.32, 1.25], [0.86, 1.95], [0.88, 2.3], [0.94, 2.34], [0.94, 2.4], [0.84, 2.4], [0.82, 1.98], [0.24, 1.26]]), P, "pintura"], [toro(0.9, 0.05), C.cobre, "metal", [0, 2.37, 0], [X, 0, 0]], [toro(0.62, 0.035), C.cobre, "metal", [0, 1.62, 0], [X, 0, 0]], [toro(0.33, 0.04), C.cobre, "metal", [0, 1.24, 0], [X, 0, 0]],
    [cil(0.8, 0.8, 0.1, 28), C.vaina, "mate", [0, 2.2, 0]], ...[[0, 0], [0.42, 0.1], [-0.36, 0.3], [-0.2, -0.42], [0.28, -0.38], [0.2, 0.45], [-0.55, -0.1]].map(([x, z], i) => [esf(0.22, 12, 8), i % 2 ? C.vaina : "#D97B2B", "mate", [x, 2.3 + (i === 0 ? 0.1 : 0), z], [0.3 * i, i, 0], null, [1.35, 0.8, 0.8]]),
    [caja(1.1, 0.08, 0.62, 0.03), C.acero, "metal", [0.45, 0.86, 0], [0, 0, -0.16]], [caja(1.1, 0.22, 0.05, 0.02), C.acero, "metal", [0.45, 0.94, 0.31], [0, 0, -0.16]], [caja(1.1, 0.22, 0.05, 0.02), C.acero, "metal", [0.45, 0.94, -0.31], [0, 0, -0.16]], [caja(0.08, 0.34, 0.6, 0.02), C.cobre, "metal", [0.36, 1.12, 0], null, "compuerta"], ...faro(-0.72, 1.5, 0.68)],
  horno: [...base(P), ...boca(P), [caja(1.16, 0.95, 1.5, 0.14), P, "pintura", [0, 0.72, 0]], [caja(1.24, 0.12, 1.58, 0.05), C.crema, "pintura", [0, 1.22, 0]], [cupula(0.7), P, "pintura", [0, 1.26, 0], null, null, [0.84, 0.86, 1]], [toro(0.7, 0.045), C.cobre, "metal", [0, 1.29, 0], [X, 0, 0], null, [0.84, 1, 1]], [cil(0.15, 0.17, 0.95, 20), C.cobre, "metal", [-0.1, 2.1, -0.32]], [toro(0.17, 0.045), C.laton, "metal", [-0.1, 2.55, -0.32], [X, 0, 0]], [cil(0.23, 0.17, 0.12, 20), C.cobre, "metal", [-0.1, 2.62, -0.32]],
    [cil(0.4, 0.4, 0.08, 32), C.laton, "metal", [0, 0.78, 0.76], [X, 0, 0]], [cil(0.32, 0.32, 0.05, 32), "#fff", "brasa", [0, 0.78, 0.8], [X, 0, 0]], [caja(0.6, 0.035, 0.04, 0.01), C.oscuro, "metal", [0, 0.78, 0.84]], [caja(0.035, 0.6, 0.04, 0.01), C.oscuro, "metal", [0, 0.78, 0.84]],
    [cil(0.32, 0.32, 0.06, 32), "#fff", "brasa", [0.57, 0.86, 0], [0, 0, X]], [cil(0.12, 0.12, 0.05, 20), C.crema, "pintura", [0.38, 1.5, 0.52], [1.1, 0, 0]], ...faro(0.35, 1.26, -0.6)],
  molino: [...base(P), ...boca(P), [cil(0.78, 0.84, 0.5, 40), P, "pintura", [0, 0.5, 0]], [toro(0.79, 0.05), C.cobre, "metal", [0, 0.76, 0], [X, 0, 0]], [cil(0.72, 0.72, 0.06, 40), C.choco, "choco", [0, 0.76, 0]],
    [cil(0.09, 0.09, 1.1, 16), C.laton, "metal", [0, 1.3, 0], null, "rueda"], [cil(0.4, 0.4, 0.26, 32), C.acero, "piedra", [0, 1.12, 0.42], [X, 0, 0], "rueda"], [cil(0.4, 0.4, 0.26, 32), C.acero, "piedra", [0, 1.12, -0.42], [X, 0, 0], "rueda"], [cil(0.06, 0.06, 1.24, 12), C.cobre, "metal", [0, 1.12, 0], [X, 0, 0], "rueda"], [cil(0.11, 0.11, 0.1, 16), C.laton, "metal", [0, 1.12, 0.6], [X, 0, 0], "rueda"], [cil(0.11, 0.11, 0.1, 16), C.laton, "metal", [0, 1.12, -0.6], [X, 0, 0], "rueda"],
    [caja(0.16, 1.5, 0.16, 0.04), C.oscuro, "metal", [0, 1.0, -0.86]], [caja(0.2, 0.18, 1.05, 0.05), P, "pintura", [0, 1.82, -0.42]], [cil(0.28, 0.28, 0.42, 28), P, "pintura", [0, 2.02, 0]], [cil(0.3, 0.3, 0.07, 28), C.cobre, "metal", [0, 2.24, 0]], ...faro(0, 1.72, -0.84)],
  moldeadora: [...base(P), [caja(1.7, 0.42, 1.2, 0.08), P, "pintura", [0, 0.45, 0]], [caja(1.8, 0.08, 1.3, 0.03), C.acero, "metal", [0, 0.7, 0]], ...[-0.72, 0.72].flatMap((x) => [[cil(0.07, 0.07, 1.35, 14), C.laton, "metal", [x, 1.36, -0.62]], [cil(0.07, 0.07, 1.35, 14), C.laton, "metal", [x, 1.36, 0.62]]]), [caja(1.7, 0.14, 1.5, 0.06), P, "pintura", [0, 2.02, 0]],
    [cil(0.55, 0.55, 0.5, 32), C.cobre, "metal", [0, 2.3, 0]], [cupula(0.55), C.cobre, "metal", [0, 2.55, 0], null, null, [1, 0.5, 1]], [toro(0.55, 0.04), C.laton, "metal", [0, 2.54, 0], [X, 0, 0]], [esf(0.09), C.laton, "metal", [0, 2.86, 0]],
    [caja(1.0, 0.16, 0.8, 0.05), C.crema, "pintura", [0, 1.6, 0], null, "boquilla"], ...[-0.3, 0.3].flatMap((x) => [-0.22, 0.22].map((z) => [cil(0.1, 0.04, 0.24, 14), C.cobre, "metal", [x, 1.42, z], null, "boquilla"])), [cil(0.09, 0.09, 0.42, 16), C.laton, "metal", [0, 1.84, 0], null, "boquilla"],
    [caja(1.24, 0.08, 0.96, 0.03), C.crema, "pintura", [0, 0.77, 0]], ...faro(-0.72, 2.08, -0.62)],
  brazo: [...base(P), [caja(0.8, 0.1, 1.2, 0.03), C.oscuro, "metal", [-0.6, 0.64, 0]], [caja(0.7, 0.36, 1.0, 0.05), P, "pintura", [-0.6, 0.42, 0]], [caja(0.8, 0.4, 0.96, 0.05), C.madera, "mate", [0.56, 0.44, 0]], [caja(0.84, 0.06, 1.0, 0.02), C.clara, "mate", [0.56, 0.67, 0]],
    [cil(0.3, 0.36, 0.5, 28), C.oscuro, "metal", [0, 0.48, -0.55]],
    [cil(0.27, 0.27, 0.22, 28), P, "pintura", [0, 0, 0], null, "torre"], [caja(0.3, 0.36, 0.36, 0.08), P, "pintura", [0, 0.24, 0], null, "torre"],
    [caja(0.86, 0.2, 0.2, 0.09), P, "pintura", [0.36, 0, 0], null, "hombro"], [cil(0.16, 0.16, 0.34, 22), C.cobre, "metal", [0, 0, 0], [X, 0, 0], "hombro"],
    [caja(0.72, 0.16, 0.16, 0.07), C.crema, "pintura", [0.3, 0, 0], null, "codo"], [cil(0.13, 0.13, 0.28, 22), C.cobre, "metal", [0, 0, 0], [X, 0, 0], "codo"],
    [cil(0.07, 0.07, 0.24, 14), C.acero, "metal", [0, -0.08, 0], null, "mano"], [caja(0.12, 0.08, 0.4, 0.03), C.oscuro, "metal", [0, -0.2, 0], null, "mano"], [caja(0.1, 0.2, 0.05, 0.02), C.acero, "metal", [0, -0.3, 0.17], null, "mano"], [caja(0.1, 0.2, 0.05, 0.02), C.acero, "metal", [0, -0.3, -0.17], null, "mano"], ...faro(-0.78, 0.26, -0.78)],
  camion: [[caja(1.96, 0.06, 1.96, 0.02), "#7D7267", "mate", [0, 0.03, 0]], [caja(1.2, 0.98, 1.24, 0.1), C.crema, "pintura", [-0.28, 0.98, 0], null, "furgon"], [caja(1.22, 0.2, 1.26, 0.04), P, "pintura", [-0.28, 0.72, 0], null, "furgon"], [caja(0.6, 0.72, 1.16, 0.14), P, "pintura", [0.6, 0.82, 0], null, "furgon"], [caja(0.1, 0.32, 0.92, 0.05), "#26333B", "vidrio", [0.87, 0.95, 0], null, "furgon"], [caja(0.3, 0.26, 1.18, 0.05), "#26333B", "vidrio", [0.62, 0.98, 0], null, "furgon"], [caja(1.9, 0.12, 1.16, 0.04), C.oscuro, "metal", [0, 0.42, 0], null, "furgon"], [caja(0.08, 0.14, 1.2, 0.03), C.acero, "metal", [0.93, 0.5, 0], null, "furgon"],
    [cil(0.09, 0.09, 0.05, 16), "#FFE9A8", "luz", [0.91, 0.66, 0.4], [0, 0, X], "furgon"], [cil(0.09, 0.09, 0.05, 16), "#FFE9A8", "luz", [0.91, 0.66, -0.4], [0, 0, X], "furgon"], ...[-0.55, 0.55].flatMap((x) => [0.56, -0.56].flatMap((z) => [[cil(0.23, 0.23, 0.18, 24), C.goma, "mate", [x, 0.27, z], [X, 0, 0]], [cil(0.11, 0.11, 0.2, 16), C.acero, "metal", [x, 0.27, z], [X, 0, 0]]])), [caja(0.62, 0.34, 0.02, 0.05), C.cacao, "mate", [-0.28, 1.12, 0.63], null, "furgon"], [caja(0.62, 0.34, 0.02, 0.05), C.cacao, "mate", [-0.28, 1.12, -0.63], null, "furgon"], ...[0, 1, 2].map((i) => [caja(0.14, 0.2, 0.02, 0.03), C.clara, "mate", [-0.48 + i * 0.2, 1.12, 0.645], null, "furgon"])],
  planta: [[perfil([[0, 0], [0.34, 0], [0.46, 0.6], [0.5, 0.62], [0.5, 0.7], [0.4, 0.7], [0.38, 0.62], [0, 0.62]]), P, "pintura"], [toro(0.47, 0.04), C.cobre, "metal", [0, 0.68, 0], [X, 0, 0]], [cil(0.06, 0.1, 0.9, 12), C.madera, "mate", [0, 1.05, 0], [0, 0, 0.06]], ...Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, s = i % 2; return [esf(0.5, 14, 8), s ? C.hoja : C.hoja2, "mate", [Math.cos(a) * 0.42, 1.55 + s * 0.16, Math.sin(a) * 0.42], [0, -a, s ? -0.25 : -0.55], null, [1, 0.09, 0.34]]; }), [esf(0.13), C.vaina, "mate", [0.12, 1.4, 0.1], null, null, [0.8, 1.3, 0.8]], [esf(0.13), "#D97B2B", "mate", [-0.12, 1.36, 0.06], null, null, [0.8, 1.3, 0.8]]],
  lampara: [[cil(0.26, 0.32, 0.12, 24), C.tinta, "metal", [0, 0.06, 0]], [cil(0.05, 0.07, 2.1, 14), C.tinta, "metal", [0, 1.1, 0]], [toro(0.09, 0.03), C.laton, "metal", [0, 1.7, 0], [X, 0, 0]], [cil(0.24, 0.16, 0.42, 6), "#FFDF95", "luz", [0, 2.36, 0]], [cil(0.02, 0.32, 0.2, 6), C.tinta, "metal", [0, 2.66, 0]], [esf(0.05), C.laton, "metal", [0, 2.8, 0]]],
  barriles: [[-0.42, -0.35, 0], [0.42, -0.3, 0], [0, 0.42, 0]].flatMap(([x, z]) => [[perfil([[0, 0], [0.32, 0], [0.4, 0.45], [0.32, 0.9], [0.27, 0.9], [0.27, 0.84], [0, 0.84]], 20), C.madera, "mate", [x, 0, z]], [cil(0.385, 0.375, 0.07, 24), C.oscuro, "metal", [x, 0.24, z]], [cil(0.375, 0.385, 0.07, 24), C.oscuro, "metal", [x, 0.68, z]], [cil(0.28, 0.28, 0.06, 20), C.grano, "mate", [x, 0.85, z]]]),
});
const cajon = [[caja(0.62, 0.3, 0.62, 0.03), C.clara, "mate", [0, 0.15, 0]], [caja(0.66, 0.06, 0.66, 0.02), C.madera, "mate", [0, 0.27, 0]], [caja(0.66, 0.05, 0.66, 0.02), C.madera, "mate", [0, 0.06, 0]]];
const granos = (c, c2, n = 9) => Array.from({ length: n }, (_, i) => [esf(0.13, 10, 7), i % 2 ? c : c2, "mate", [((i % 3) - 1) * 0.18, 0.31 + (i === 4 ? 0.07 : 0), (Math.floor(i / 3) - 1) * 0.18], [0, i * 1.3, 0.2], null, [1.15, 0.75, 0.75]]);
const barrita = (y = 0) => [[caja(0.52, 0.09, 0.34, 0.02), C.choco, "choco", [0.02, y + 0.045, 0]], ...[0, 1].flatMap((i) => [-1, 1].map((z) => [caja(0.13, 0.05, 0.13, 0.02), C.cacao, "choco", [0.06 + i * 0.15, y + 0.1, z * 0.075]])), [caja(0.26, 0.11, 0.37, 0.02), C.rojo, "pintura", [-0.16, y + 0.05, 0]], [caja(0.05, 0.115, 0.375, 0.01), C.laton, "metal", [-0.03, y + 0.05, 0]]];
export const PRODUCTOS = {
  grano: [...cajon, ...granos(C.vaina, "#D97B2B")], tostado: [...cajon, ...granos(C.grano, C.cacao)], quemado: [...cajon, ...granos("#1E1A18", "#2C2624")],
  pasta: [[cil(0.32, 0.26, 0.36, 28), C.acero, "metal", [0, 0.18, 0]], [toro(0.32, 0.03), C.laton, "metal", [0, 0.36, 0], [X, 0, 0]], [cil(0.29, 0.29, 0.03, 28), C.choco, "choco", [0, 0.35, 0]], [toro(0.13, 0.03), C.cacao, "choco", [0, 0.365, 0], [X, 0, 0]], [toro(0.08, 0.02), C.laton, "metal", [0, 0.24, 0.32]], [toro(0.08, 0.02), C.laton, "metal", [0, 0.24, -0.32]]],
  barra: barrita(),
  caja: [[caja(0.78, 0.3, 0.66, 0.04), C.rojo, "pintura", [0, 0.15, 0]], [caja(0.82, 0.1, 0.7, 0.03), "#A92F4C", "pintura", [0, 0.31, 0]], [caja(0.13, 0.38, 0.72, 0.01), C.laton, "metal", [0, 0.18, 0]], [caja(0.84, 0.38, 0.13, 0.01), C.laton, "metal", [0, 0.18, 0]], [toro(0.09, 0.035), C.laton, "metal", [0.09, 0.42, 0], [0, 0.4, 0.5]], [toro(0.09, 0.035), C.laton, "metal", [-0.09, 0.42, 0], [0, -0.4, -0.5]]],
};
/* Une las piezas en una malla por «parte móvil + material», con el color en los vértices */
export function unir(piezas) {
  const G = new Map(), o = new THREE.Object3D(), col = new THREE.Color();
  for (const [g0, c, mat, p = [0, 0, 0], r, mov, s] of piezas) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); o.position.set(...p); o.rotation.set(...(r || [0, 0, 0])); o.scale.set(...(s || [1, 1, 1])); o.updateMatrix(); g.applyMatrix4(o.matrix);
    g.deleteAttribute("uv"); col.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    const k = (mov || "") + "|" + mat; if (!G.has(k)) G.set(k, []); G.get(k).push(g);
  }
  return [...G].map(([k, l]) => { const [mov, mat] = k.split("|"); return { mov, mat, g: mergeGeometries(l) }; });
}
