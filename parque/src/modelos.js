/* Los modelos, hechos con formas. Cada pieza: geometría con color en los vértices, y se unen por material */
import * as THREE from "three"; import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const C = { crema: "#FFF1D6", turq: "#1FA7A0", hondo: "#12686B", coral: "#F2654F", oro: "#E9B44C", madera: "#A8653A", oscura: "#6B3F2A", noche: "#17324D", rosa: "#F59AA5", blanco: "#FFFFFF" };
const TAU = Math.PI * 2, col = new THREE.Color();
export const pinta = (g, c) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute("uv"); const n = g.attributes.position.count, a = new Float32Array(n * 3); if (typeof c === "function") { const p = g.attributes.position; for (let i = 0; i < n; i += 3) { col.set(c((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3)); for (let k = 0; k < 3; k++) a.set([col.r, col.g, col.b], (i + k) * 3); } } else { col.set(c); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler();
export const pon = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)));
const cil = (r1, r2, h, n = 24, a = false) => new THREE.CylinderGeometry(r1, r2, h, n, 1, a), bola = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b), caja = (x, y, z) => new THREE.BoxGeometry(x, y, z), aro = (r, t, n = 48) => new THREE.TorusGeometry(r, t, 8, n).rotateX(Math.PI / 2), torno = (l, n = 48) => new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), n), tubo = (l, r, n = 20) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p))), n, r, 6);
/* { mat: [geometrías] } → { mat: geometría } */
export const unir = (o) => Object.fromEntries(Object.entries(o).filter(([, l]) => l.length).map(([k, l]) => [k, mergeGeometries(l.map((g) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute("uv"); return g; }))]));
const gajo = (n, a, b, giro = 0) => (x, y, z) => (Math.floor(((Math.atan2(z, x) + giro + TAU * 2) % TAU) / (TAU / n)) % 2 ? a : b);

/* Caballo de carrusel: silueta tallada y redondeada. Mira hacia +x */
export function caballo() {
  const s = new THREE.Shape(); s.moveTo(-0.52, 0.12); s.bezierCurveTo(-0.62, 0.36, -0.36, 0.42, -0.1, 0.36); s.bezierCurveTo(0.08, 0.32, 0.2, 0.42, 0.28, 0.6); s.bezierCurveTo(0.34, 0.76, 0.4, 0.9, 0.5, 0.94); s.lineTo(0.53, 1.04); s.lineTo(0.6, 0.93); s.bezierCurveTo(0.7, 0.86, 0.8, 0.74, 0.86, 0.63); s.bezierCurveTo(0.86, 0.54, 0.76, 0.53, 0.71, 0.58); s.bezierCurveTo(0.62, 0.64, 0.57, 0.64, 0.55, 0.58); s.bezierCurveTo(0.52, 0.42, 0.52, 0.28, 0.44, 0.14); s.bezierCurveTo(0.3, -0.06, -0.3, -0.04, -0.52, 0.12);
  const cuerpo = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.06, bevelSegments: 4, curveSegments: 10 }); cuerpo.translate(0, 0, -0.05);
  const pata = (l, z) => pinta(tubo(l.map(([x, y]) => [x, y, z]), 0.055, 10), C.blanco), casco = (x, y, z) => pinta(pon(cil(0.06, 0.08, 0.1, 10), x, y, z), C.oro);
  const crin = pinta(tubo([[0.5, 1.02, 0], [0.36, 0.9, 0], [0.24, 0.68, 0], [0.1, 0.46, 0]], 0.085, 14), "#FFD9A0"), cola = pinta(tubo([[-0.5, 0.26, 0], [-0.7, 0.3, 0], [-0.8, 0.1, 0], [-0.74, -0.16, 0]], 0.075, 12), "#FFD9A0");
  return unir({ caballo: [pinta(cuerpo, C.blanco), pata([[0.34, 0.1], [0.56, -0.02], [0.52, -0.26]], 0.1), pata([[0.3, 0.08], [0.42, -0.14], [0.26, -0.3]], -0.1), pata([[-0.4, 0.12], [-0.52, -0.12], [-0.7, -0.3]], 0.1), pata([[-0.36, 0.1], [-0.36, -0.16], [-0.5, -0.36]], -0.1)], adorno: [crin, cola, casco(0.51, -0.3, 0.1), casco(0.24, -0.34, -0.1), casco(-0.73, -0.34, 0.1), casco(-0.52, -0.4, -0.1), pinta(pon(bola(0.03, 8, 6), 0.64, 0.8, 0.13), "#2A1A14"), pinta(pon(bola(0.03, 8, 6), 0.64, 0.8, -0.13), "#2A1A14")], silla: [pinta(pon(bola(0.27, 16, 10), -0.08, 0.31, 0, 0, 0, 0, [1.05, 0.42, 0.72]), C.blanco), pinta(pon(caja(0.34, 0.26, 0.36), -0.08, 0.2, 0), C.blanco), pinta(pon(new THREE.TorusGeometry(0.19, 0.03, 6, 16), 0.4, 0.42, 0, 0, Math.PI / 2, 0.35, [0.95, 1.5, 1]), C.blanco)] });
}
/* Los doce puestos: ocho afuera y cuatro adentro */
export const PUESTOS = Array.from({ length: 12 }, (_, i) => (i < 8 ? { a: (i / 8) * TAU, r: 2.62, f: i * 1.9 } : { a: ((i - 8) / 4) * TAU + 0.39, r: 1.68, f: i * 1.3 }));
export const PISO = 0.52, TECHO = 3.62;
export function carrusel(auto) {
  const A = auto ? C.coral : C.turq, B = C.crema, H = auto ? "#A83A34" : C.hondo, R = 3.35;
  const quieto = { mate: [], pintura: [], oro: [] }, gira = { pintura: [], oro: [], espejo: [] }, focos = [];
  quieto.pintura.push(pinta(pon(cil(3.72, 3.8, 0.18, 64), 0, 0.09), H), pinta(pon(cil(3.55, 3.6, 0.2, 64), 0, 0.27), B)); quieto.oro.push(pinta(pon(aro(3.62, 0.035, 72), 0, 0.37), C.oro));
  /* Tarima que gira, con tablas de dos tonos */
  gira.pintura.push(pinta(pon(cil(3.42, 3.42, 0.12, 64), 0, 0.44), gajo(32, "#C98650", "#B8733F"))); gira.oro.push(pinta(pon(aro(3.42, 0.045, 72), 0, 0.49), C.oro));
  /* Columna del centro con paneles y espejos */
  gira.pintura.push(pinta(torno([[1.02, 0.5], [1.02, 0.72], [0.86, 0.8], [0.78, 0.95], [0.78, 2.5], [0.9, 2.66], [1.12, 2.92], [1.2, 3.3]], 12), (x, y, z) => (y < 0.8 || y > 2.55 ? H : gajo(12, B, A)(x, y, z))));
  gira.oro.push(pinta(pon(aro(0.84, 0.05, 36), 0, 0.86), C.oro), pinta(pon(aro(0.86, 0.05, 36), 0, 2.56), C.oro), pinta(pon(aro(1.2, 0.05, 36), 0, 3.28), C.oro));
  for (let i = 0; i < 6; i++) { const a = ((i + 0.25) / 6) * TAU; gira.espejo.push(pinta(pon(cil(0.17, 0.17, 0.03, 20), Math.cos(a) * 0.78, 1.72, Math.sin(a) * 0.78, 0, -a, Math.PI / 2, [2.6, 1, 1]), "#DDF1F4")); gira.oro.push(pinta(pon(new THREE.TorusGeometry(0.18, 0.025, 6, 24), Math.cos(a) * 0.79, 1.72, Math.sin(a) * 0.79, 0, Math.PI / 2 - a, 0, [1, 2.6, 1]), C.oro)); }
  /* Toldo de carpa, un poco hundido, con flecos y espejos en el borde */
  const perfil = []; for (let i = 0; i <= 10; i++) { const k = i / 10; perfil.push([R * (1 - k) + 0.14 * k, TECHO + 0.34 + 1.5 * (k * 0.62 + 0.38 * k * k)]); }
  gira.pintura.push(pinta(torno(perfil, 48), gajo(16, A, B)), pinta(pon(cil(R + 0.02, R + 0.02, 0.42, 64, true), 0, TECHO + 0.13), H), pinta(pon(cil(R - 0.02, R - 0.02, 0.04, 48), 0, TECHO + 0.3), "#F6DDB0"));
  gira.oro.push(pinta(pon(aro(R + 0.03, 0.055, 72), 0, TECHO + 0.35), C.oro), pinta(pon(aro(R + 0.03, 0.045, 72), 0, TECHO - 0.08), C.oro), pinta(pon(bola(0.2, 16, 12), 0, TECHO + 1.98), C.oro), pinta(pon(cil(0.03, 0.03, 0.9, 8), 0, TECHO + 2.4), C.oro), pinta(pon(torno([[0, 0], [0.24, 0.06], [0.1, 0.2], [0.14, 0.3], [0, 0.34]], 16), 0, TECHO + 1.72), C.oro));
  const bande = new THREE.Shape(); bande.moveTo(0, 0); bande.lineTo(0.62, -0.17); bande.lineTo(0, -0.36); const bg = new THREE.ShapeGeometry(bande), bg2 = bg.clone().rotateY(Math.PI); bg2.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)); gira.pintura.push(pinta(pon(new THREE.ExtrudeGeometry(bande, { depth: 0.02, bevelEnabled: false }), 0.02, TECHO + 2.84), C.coral));
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; gira.pintura.push(pinta(pon(cil(0.44, 0.44, 0.04, 18, false), Math.cos(a) * (R + 0.01), TECHO - 0.1, Math.sin(a) * (R + 0.01), 0, -a, Math.PI / 2, [0.85, 1, 1]), i % 2 ? A : B)); }
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * TAU; focos.push([Math.cos(a) * (R + 0.09), TECHO + 0.13, Math.sin(a) * (R + 0.09)]); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; for (const k of [0.25, 0.5, 0.75]) { const r = R * (1 - k) + 0.14 * k + 0.05; focos.push([Math.cos(a) * r, TECHO + 0.42 + 1.5 * (k * 0.62 + 0.38 * k * k), Math.sin(a) * r]); } }
  for (const p of PUESTOS) gira.oro.push(pinta(pon(cil(0.032, 0.032, TECHO - PISO + 0.2, 10), Math.cos(p.a) * p.r, (TECHO + PISO) / 2, Math.sin(p.a) * p.r), C.oro));
  /* Cerca con dos puertas adelante: a la izquierda se entra, a la derecha se sale. El hueco es la puerta que se mueve */
  const r2 = 4.05, hueco = 0.27; for (let i = 0; i <= 30; i++) { const a = Math.PI / 2 + hueco + (i / 30) * (TAU - 2 * hueco), x = Math.cos(a) * r2, z = Math.sin(a) * r2; quieto.pintura.push(pinta(pon(cil(0.045, 0.045, 0.82, 8), x, 0.41, z), B)); quieto.oro.push(pinta(pon(bola(0.075, 10, 8), x, 0.86, z), C.oro)); }
  for (const y of [0.32, 0.7]) quieto.pintura.push(pinta(pon(new THREE.TorusGeometry(r2, 0.032, 6, 80, TAU - 2 * hueco).rotateX(Math.PI / 2), 0, y, 0, 0, -(Math.PI / 2 + hueco) + (0), 0), A).applyMatrix4(new THREE.Matrix4()));
  /* Tablero de mando al lado de la puerta */
  quieto.pintura.push(pinta(pon(caja(0.62, 0.9, 0.42), 2.0, 0.45, 4.05), H), pinta(pon(caja(0.72, 0.08, 0.56), 2.0, 0.95, 4.08, 0.42), B)); quieto.oro.push(pinta(pon(cil(0.06, 0.06, 0.06, 12), 1.85, 1.0, 4.12, 0.42), C.oro)); quieto.pintura.push(pinta(pon(cil(0.07, 0.07, 0.07, 14), 2.1, 1.0, 4.12, 0.42), C.coral));
  return { quieto: unir({ pintura: quieto.pintura, oro: quieto.oro }), gira: unir(gira), focos };
}
export const hoja = () => unir({ pintura: [...[0.32, 0.7].map((y) => pinta(pon(cil(0.03, 0.03, 0.98, 8), 0.49, y, 0, 0, 0, Math.PI / 2), C.coral)), ...[0.12, 0.36, 0.6, 0.86].map((x) => pinta(pon(cil(0.028, 0.028, 0.62, 8), x, 0.45, 0), C.crema)), pinta(pon(cil(0.05, 0.05, 0.9, 10), 0, 0.45), C.crema)] });

/* Gente: cuerpo con brazos, pantalón, cabeza, pelo y ojos. El blanco toma el color de cada persona */
export function persona() {
  const bra = (s) => pinta(pon(new THREE.CapsuleGeometry(0.052, 0.22, 3, 8), s * 0.2, 0.62, 0.02, 0.1, 0, s * 0.28), "#F2F2F2");
  return { cuerpo: unir({ a: [pinta(pon(new THREE.CapsuleGeometry(0.15, 0.2, 4, 12), 0, 0.6), C.blanco), bra(1), bra(-1)] }).a, pierna: unir({ a: [pinta(pon(new THREE.CapsuleGeometry(0.066, 0.24, 3, 8), 0, -0.17), C.blanco), pinta(pon(bola(0.08, 10, 8), 0, -0.35, 0.035, 0, 0, 0, [0.95, 0.6, 1.4]), "#5A4038")] }).a, cabeza: unir({ a: [pinta(pon(bola(0.19, 18, 14), 0, 1.0), C.blanco), pinta(pon(bola(0.035, 8, 6), 0, 0.98, 0.19), "#F0D8CC")] }).a, pelo: unir({ a: [pinta(pon(new THREE.SphereGeometry(0.208, 18, 10, 0, TAU, 0, Math.PI * 0.52), 0, 1.02, -0.02, -0.32), C.blanco)] }).a, ojos: unir({ a: [-1, 1].map((s) => pinta(pon(bola(0.026, 8, 6), s * 0.07, 1.02, 0.176), "#2B1B17")) }).a, dulce: unir({ a: [pinta(pon(cil(0.055, 0.015, 0.16, 10), 0.27, 0.66, 0.2), "#E0A55A"), pinta(pon(bola(0.08, 10, 8), 0.27, 0.78, 0.2, 0, 0, 0, [1, 1.25, 1]), "#FFB3C1")] }).a };
}
export function arbol(t) {
  const h = t ? ["#3E8E5A", "#57A86A", "#2F7A50"] : ["#5FA558", "#7CBB63", "#4A8F50"], l = [pinta(pon(cil(0.13, 0.2, 1.1, 8), 0, 0.55), "#8A5A3C")];
  if (t) for (const [y, r] of [[1.2, 1.0], [1.9, 0.78], [2.5, 0.5]]) l.push(pinta(pon(torno([[r, 0], [r * 0.55, 0.38], [0.02, 0.95]], 12), 0, y - 0.3), h[y > 2 ? 1 : 0])); else for (const [x, y, z, r, k] of [[0, 1.75, 0, 0.82, 0], [0.5, 1.45, 0.25, 0.52, 1], [-0.48, 1.5, 0.2, 0.55, 2], [0.05, 2.3, 0.05, 0.52, 1], [0, 1.45, -0.45, 0.5, 2]]) l.push(pinta(pon(new THREE.IcosahedronGeometry(r, 2), x, y, z), h[k]));
  return unir({ mate: l }).mate;
}
export function farolito() { return unir({ pintura: [pinta(pon(cil(0.06, 0.1, 3.2, 10), 0, 1.6), C.noche), pinta(pon(cil(0.18, 0.24, 0.28, 12), 0, 0.14), C.noche), pinta(pon(torno([[0.02, 0.3], [0.26, 0.05], [0.24, 0]], 12), 0, 3.52), C.noche)] }).pintura; }
export function puesto(t) {
  const [A, B] = t === "espumilla" ? [C.rosa, C.crema] : ["#6EC3C1", C.crema], pin = [], or = [];
  pin.push(...Array.from({ length: 10 }, (_, i) => pinta(pon(caja(0.23, 1.0, 1.2), -1.035 + i * 0.23, 0.5), i % 2 ? A : B)), pinta(pon(caja(2.5, 0.1, 1.4), 0, 1.05), C.madera), pinta(pon(caja(2.1, 0.12, 1.0), 0, 0.02), C.oscura)); for (const x of [-1.12, 1.12]) for (const z of [-0.55, 0.55]) pin.push(pinta(pon(cil(0.045, 0.045, 1.5, 8), x, 1.75, z), B));
  for (let i = 0; i < 10; i++) { const x = -1.26 + i * 0.28; pin.push(pinta(pon(caja(0.28, 0.06, 1.0), x, 2.68, 0.42, 0.42), i % 2 ? A : B), pinta(pon(caja(0.28, 0.06, 1.0), x, 2.68, -0.42, -0.42), i % 2 ? A : B), pinta(pon(cil(0.14, 0.14, 0.06, 14), x, 2.42, 0.89, Math.PI / 2 + 0.2), i % 2 ? A : B)); }
  or.push(pinta(pon(cil(0.04, 0.04, 2.9, 8), 0, 2.9, 0, 0, 0, Math.PI / 2), C.oro)); for (let i = 0; i < 6; i++) { const x = -0.85 + i * 0.34; pin.push(pinta(pon(cil(0.09, 0.03, 0.24, 10), x, 1.24, 0.32), "#E0A55A"), pinta(pon(torno([[0.12, 0], [0.13, 0.08], [0.09, 0.17], [0.1, 0.2], [0.05, 0.29], [0.0, 0.36]], 12), x, 1.35, 0.32), i % 2 ? "#FFF6EE" : "#FFB3C1")); }
  return unir({ pintura: pin, oro: or });
}
export function jardin() {
  const m = [pinta(pon(cil(2.7, 2.8, 0.22, 40), 0, 0.11), "#E8D3AE"), pinta(pon(cil(2.4, 2.4, 0.1, 40), 0, 0.24), "#7BB661")], F = ["#F2654F", "#FFD166", "#F59AA5", "#FFFFFF"]; let s = 5; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const a = az() * TAU, r = 0.95 + az() * 1.35; m.push(pinta(pon(new THREE.IcosahedronGeometry(0.1, 0), Math.cos(a) * r, 0.42 + az() * 0.1, Math.sin(a) * r), F[i % 4])); if (i % 3 === 0) m.push(pinta(pon(new THREE.IcosahedronGeometry(0.17, 0), Math.cos(a) * r, 0.33, Math.sin(a) * r), "#4F9450")); }
  m.push(pinta(torno([[0.75, 0.25], [0.78, 0.55], [0.66, 0.55], [0.64, 0.4], [0.12, 0.4], [0.1, 1.0], [0.42, 1.1], [0.44, 1.2], [0.08, 1.16], [0.05, 1.5], [0, 1.55]], 32), "#F3E4CB"), pinta(pon(cil(0.65, 0.65, 0.04, 28), 0, 0.5), "#7FD3DC"));
  for (const s2 of [-1, 1]) { const x = s2 * 3.35; m.push(pinta(pon(caja(0.5, 0.08, 1.6), x, 0.46, 0), C.madera), pinta(pon(caja(0.07, 0.42, 1.6), x + s2 * 0.24, 0.76, 0), C.madera)); for (const z of [-0.6, 0.6]) m.push(pinta(pon(caja(0.44, 0.44, 0.08), x, 0.22, z), C.noche)); }
  return unir({ mate: m });
}
/* Arcos de luces: tres arcos seguidos sobre un caminito */
export function arcos() { const p = [], f = []; for (const z of [-1.9, 0, 1.9]) { p.push(pinta(pon(new THREE.TorusGeometry(1.8, 0.07, 8, 32, Math.PI), 0, 1.0, z), C.noche)); for (const x of [-1.8, 1.8]) p.push(pinta(pon(cil(0.07, 0.12, 1.0, 10), x, 0.5, z), C.noche)); for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; f.push([Math.cos(a) * 1.8, 1 + Math.sin(a) * 1.8, z + 0.1]); } } p.push(pinta(pon(caja(2.6, 0.06, 5.2), 0, 0.03), "#E8D3AE")); return { piezas: unir({ pintura: p }), focos: f }; }
/* El portón: dos torres de feria y un arco con el letrero */
export function porton() {
  const p = [], o = [], f = []; for (const s of [-1, 1]) { const x = s * 4.1; p.push(pinta(pon(cil(0.85, 0.95, 3.4, 16), x, 1.7), gajo(16, C.turq, C.crema)), pinta(pon(torno([[1.15, 0], [0.62, 0.55], [0.28, 1.3], [0.03, 2.1]], 24), x, 3.4), gajo(12, C.coral, C.crema)), pinta(pon(cil(1.0, 1.1, 0.3, 16), x, 0.15), C.hondo)); o.push(pinta(pon(aro(0.95, 0.06, 32), x, 3.38), C.oro), pinta(pon(bola(0.13), x, 5.58), C.oro)); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; f.push([x + Math.cos(a) * 1.16, 3.4, Math.sin(a) * 1.16]); } }
  const arc = new THREE.Shape(); arc.absarc(0, 0, 4.6, Math.PI * 0.14, Math.PI * 0.86); arc.absarc(0, 0, 3.45, Math.PI * 0.86, Math.PI * 0.14, true); p.push(pinta(pon(new THREE.ExtrudeGeometry(arc, { depth: 0.26, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, curveSegments: 40 }), 0, 1.65, -0.13), C.hondo));
  for (const r of [3.5, 4.55]) for (let i = 0; i <= 22; i++) { const a = Math.PI * (0.15 + (0.7 * i) / 22); f.push([Math.cos(a) * r, 1.65 + Math.sin(a) * r, 0.24]); }
  return { piezas: unir({ pintura: p, oro: o }), focos: f };
}
export function boleteria() { const p = [pinta(pon(cil(1.0, 1.05, 2.2, 6), 0, 1.1), gajo(6, C.crema, C.coral)), pinta(pon(torno([[1.45, 0], [0.75, 0.4], [0.2, 1.1], [0.02, 1.25]], 6), 0, 2.2), C.hondo), pinta(pon(caja(0.9, 0.8, 0.1), 0, 1.5, 0.88), "#2A3F52"), pinta(pon(caja(1.1, 0.08, 0.35), 0, 1.05, 0.98), C.madera)]; return unir({ pintura: p, oro: [pinta(pon(bola(0.12), 0, 3.5), C.oro)] }); }
