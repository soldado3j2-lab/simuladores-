/* Lo que comparten todos los equipos en 3D: grupos, luces suaves, robots que giran, letreros con número y rótulos que siguen a cada robot */
import * as THREE from "three";
import { X, bq, K, lienzoDe, rotulo, soltar3d } from "./kit3d.js"; import { PLANTAS } from "./plantas.js";
/* Color de cada robot, igual en el rótulo, el tablero y el editor (contraste mayor a 4,5 con blanco) */
export const TONO = { dron: "#1660C4", perro: "#B45309", toro: "#8A5A00", serpiente: "#1E7A46", doc: "#0B7285", camilla: "#B3261E", dirigible: "#3F5668", bombero: "#B3261E", barredora: "#8A5A00", zanjadora: "#9A4A12", trepador: "#1E6B4A", avion: "#1660C4", excavadora: "#8A5A00", anfibio: "#0B7285", constructor: "#A8430E", esfera: "#4A4F57", planeador: "#8A5A00", sub: "#3C4C8C", barco: "#B3261E", rov: "#A8430E", catamaran: "#0B7285", heli: "#1660C4", hexapodo: "#A8430E", perforador: "#5B4A8A", instalador: "#0B7285", bus: "#1E7A46", cuadrupedo: "#4A4F57", drenador: "#1660C4", anclador: "#A8430E", escalador: "#B3261E", sembrador: "#2F7A1F", ala: "#3C4C8C", pozo: "#8A5A00", montador: "#0B7285", tractor: "#1E7A46", regador: "#1660C4" };
export const esf = (r, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
export function marco(E, { pon }, planta) {
  const P = PLANTAS[planta], raiz = new THREE.Group(), robots = {}, mueve = {}, ancla = {}; E.add(raiz);
  const grupo = (p, L, padre) => { const g = new THREE.Group(); g.position.set(...p); padre.add(g); if (L) pon(g, L); return g; };
  const brillo = (padre, geo, c, op, p) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.position.set(...p); m.visible = false; padre.add(m); return m; };
  const nuevo = (r, y, w = 4.5) => { const q = P.robots[r], g = grupo([q.base[0], 0, q.base[1]], null, raiz); g.userData.robot = r; robots[r] = { g, y, dz: 0, w }; return g; };
  const angulo = (g, m, dt) => { let d = -m.ang - g.rotation.y; d = ((((d + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI; g.rotation.y += d * Math.min(1, dt * 8); };
  const letrero = (g, i, [x, y, z]) => { pon(g, [[bq(0.12, 1.75, 0.12), K.hierro, "pintura", [x, y + 0.87, z]]]); const le = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: lienzoDe(128, 128, (c) => { c.fillStyle = "#24272B"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#FFCF1A"; c.fillRect(7, 7, 114, 114); c.fillStyle = "#24272B"; c.font = "800 96px Arial"; c.textAlign = "center"; c.fillText(i + 1, 64, 98); }), side: THREE.DoubleSide })); le.position.set(x, y + 1.9, z + 0.08); g.add(le); };
  const rot = new THREE.Group(); raiz.add(rot); let sigue = [];
  function rotular(D, sel) { for (const s of [...rot.children]) soltar3d(s); sigue = []; for (const r in D) { const s = rotulo(D[r].nombre, r === sel ? "#FFCF1A" : TONO[r], r === sel ? "#24272B" : "#FFFFFF", r === sel ? 19 : 15); rot.add(s); sigue.push([s, r]); } if (sel) for (const k in ancla[sel]) { const s = rotulo(D[sel].ent[k].n, "#FFFFFF", "#24272B", 14); rot.add(s); sigue.push([s, sel, k]); } return sigue.map((q) => q[0]); }
  const seguir = () => { for (const [s, r, k] of sigue) { const q = robots[r], g = q.g; if (!k) s.position.set(g.position.x, q.y, g.position.z); else { const [x, y, z] = ancla[r][k], c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y); s.position.set(g.position.x + x * c + z * n, y, g.position.z - x * n + z * c); } } };
  return { P, X, raiz, robots, mueve, ancla, grupo, brillo, nuevo, angulo, letrero, rotular, seguir };
}
