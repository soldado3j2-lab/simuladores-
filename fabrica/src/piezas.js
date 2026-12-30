/* Las piezas con que se arman los modelos: formas, colores y las partes que comparten casi todas las máquinas. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const C = { crema: "#FFF3DC", tinta: "#3B2618", cacao: "#5A3320", choco: "#3E2013", cobre: "#D0783C", laton: "#E3B04B", acero: "#C9CDD2", oscuro: "#4A4440", goma: "#38322F", madera: "#B97A45", clara: "#DDA96B", rojo: "#C8425F", hoja: "#4E9A57", hoja2: "#6DB565", blanco: "#FFFDF7", grano: "#8A5230", vaina: "#E59A2F" };
export const caja = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cil = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n);
export const esf = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);
export const cupula = (r) => new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
export const toro = (r, g, arco = Math.PI * 2) => new THREE.TorusGeometry(r, g, 6, r < 0.2 ? 14 : 28, arco);
export const tubo = (g, ...p) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, "catmullrom", 0.2), 14, g, 7);
export const perfil = (p, n = 32) => new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(...q)), n);
export const X = Math.PI / 2;
export const patas = (w, d, h, c = C.oscuro) => [[-w, -d], [w, -d], [-w, d], [w, d]].map(([x, z]) => [caja(0.14, h, 0.14, 0.03), c, "metal", [x, h / 2, z]]);
export const faro = (x, y, z) => [[cil(0.03, 0.03, 0.2, 8), C.acero, "metal", [x, y + 0.1, z]], [cil(0.1, 0.1, 0.03, 14), C.oscuro, "metal", [x, y + 0.2, z]], ...["#3D6E96", "#3F7D50", "#A97B2A", "#93392B"].map((c, i) => [cil(0.082, 0.082, 0.088, 14), c, "pintura", [x, y + 0.262 + i * 0.1, z]]), [cil(0.05, 0.09, 0.04, 14), C.oscuro, "metal", [x, y + 0.63, z]], [cil(0.097, 0.097, 0.09, 14), "#fff", "estado", [x, y + 0.262, z]]];
export const base = (P) => [[caja(1.86, 0.16, 1.86, 0.06), C.tinta, "mate", [0, 0.08, 0]], [caja(1.74, 0.1, 1.74, 0.05), P, "pintura", [0, 0.2, 0]]];
export const boca = (P) => [[caja(0.42, 0.14, 1.06, 0.04), C.oscuro, "metal", [0.82, 0.64, 0]], [caja(0.42, 0.14, 1.06, 0.04), C.oscuro, "metal", [-0.82, 0.64, 0]], [caja(0.36, 0.36, 0.9, 0.05), P, "pintura", [0.78, 0.42, 0]], [caja(0.36, 0.36, 0.9, 0.05), P, "pintura", [-0.78, 0.42, 0]]];
export const encoge = (l, k, x, y, z) => l.map(([g, c, m, p, r, mov, s]) => [g, c, m, [p[0] * k + x, p[1] * k + y, p[2] * k + z], r, mov, (s || [1, 1, 1]).map((v) => v * k)]);
