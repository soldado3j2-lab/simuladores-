/* Formas, materiales y rótulos que comparten todas las plantas en 3D */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const COLOR = { banda: "#1660C4", brazo: "#C2410C" };
export const K = { negro: "#24272B", hierro: "#4B5157", acero: "#BFC5CA", blanco: "#F4F2EC", amarillo: "#FFCF1A", placa: "#0B7F86", rojo: "#C62828", vidrio: "#DDEBF0" };
export const caja = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), bq = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);
export const tubo = (g, ...p) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, "catmullrom", 0.3), 40, g, 8);
export const X = Math.PI / 2;
export function unir(L) {
  const G = new Map(), o = new THREE.Object3D(), c = new THREE.Color();
  for (const [g0, color, mat, p = [0, 0, 0], r = [0, 0, 0]] of L) {
    const g = g0.index ? g0.toNonIndexed() : g0; o.position.set(...p); o.rotation.set(...r); o.updateMatrix(); g.applyMatrix4(o.matrix); g.deleteAttribute("uv"); c.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); if (!G.has(mat)) G.set(mat, []); G.get(mat).push(g);
  } return [...G].map(([mat, l]) => [mat, mergeGeometries(l)]);
}
export const lienzoDe = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/* Rótulo que siempre mira a la cámara y mide lo mismo en la pantalla */
export function rotulo(texto, fondo = "#FFFFFF", tinta = "#24272B", px = 19) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), F = '800 44px "Barlow Condensed", "Arial Narrow", sans-serif'; x.font = F; const w = Math.ceil(x.measureText(texto).width) + 34; c.width = w; c.height = 62; x.font = F; x.fillStyle = "#24272B"; x.beginPath(); x.roundRect(0, 0, w, 62, 12); x.fill(); x.fillStyle = fondo; x.beginPath(); x.roundRect(4, 4, w - 8, 54, 9); x.fill(); x.fillStyle = tinta; x.textBaseline = "middle"; x.fillText(texto, 17, 33);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, sizeAttenuation: false, depthTest: false, transparent: true })); s.renderOrder = 9; s.userData = { px, k: w / 62 }; return s;
}
export const medirRotulos = (l, alto, fov) => { const u = (2 * Math.tan((fov * Math.PI) / 360)) / alto; for (const s of l) s.scale.set(s.userData.px * 1.25 * s.userData.k * u, s.userData.px * 1.25 * u, 1); };
export const soltar3d = (g) => { g.traverse((o) => { if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } else if (o.isMesh) { o.geometry.dispose(); if (!o.userData.comun) { o.material.map?.dispose(); o.material.dispose(); } } }); g.removeFromParent(); };
