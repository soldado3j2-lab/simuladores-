/* Formas y materiales. Lo quieto de cada parte se junta en una malla por acabado, para que una PC sencilla dibuje poco. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"; import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const C = { blanco: "#F6F1E7", crema: "#E4DAC8", oscuro: "#232B3A", servo: "#2F3B50", coral: "#FF6A45", verde: "#19A58C", acero: "#AEB6C2" };
export const X = Math.PI / 2, caja = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), bq = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n), esf = (r, n = 22) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), cap = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 18);
const st = (r, m) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: m }); export const MAT = { casco: st(0.32, 0.03), mate: st(0.8, 0), metal: st(0.34, 0.7) };
export function pon(padre, L, sombra = true) {
  const G = new Map(), o = new THREE.Object3D(), c = new THREE.Color();
  for (const [g0, color, mat, p = [0, 0, 0], r = [0, 0, 0]] of L) { const g = g0.index ? g0.toNonIndexed() : g0; o.position.set(...p); o.rotation.set(...r); o.updateMatrix(); g.applyMatrix4(o.matrix); g.deleteAttribute("uv"); c.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); if (!G.has(mat)) G.set(mat, []); G.get(mat).push(g); }
  for (const [m, l] of G) { const q = new THREE.Mesh(mergeGeometries(l), MAT[m]); q.castShadow = sombra; q.receiveShadow = true; padre.add(q); } return padre;
}
export const lienzo = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
