"use strict";
/* Dibujo de los robots y de las pistas con el motor 3D del Banco (Mundo3D): solo datos, en centímetros.
   Cada robot k usa tres grupos: «r{k}» (cuerpo), «i{k}» y «d{k}» (ruedas). El origen es el eje de las ruedas; x mira adelante. */
const ANCHO_RUEDA = { chicas: 1.5, medianas: 2, grandes: 2.6 };
function robot3d(r, k) {
  const c = PIEZAS.chasis[r.chasis], g = "r" + k, L = c.largo * 100, W = c.ancho * 100, R = PIEZAS.ruedas[r.ruedas].radio * 100, via = c.via * 100, aw = ANCHO_RUEDA[r.ruedas], z = Math.max(R, 2.6) + 0.7, cx = L / 2 - 3.6, O = [];
  const caja = (p, t, col, x = {}) => O.push({ f: "caja", p, t, c: col, g, ...x }), cil = (p, t, col, x = {}) => O.push({ f: "cil", p, t, c: col, g, ...x });
  caja([cx, 0, z], [L, W, 0.6], r.color, { br: 0.5 });
  for (const s of [1, -1]) { caja([0.4, s * (W / 2 - 1.3), z - 2], [6.2, 1.9, 1.9], r.motores === "rapidos" ? "#F2C230" : "#E8622C", { br: 0.4 }); cil([0, s * (via / 2 - aw / 2 - 0.4), R - 0.35], [0.7, 0.7, 0.9], "#F4F6FA", { eje: "y" }); }
  /* rueda loca adelante */
  const rl = Math.min(1.1, z / 2); cil([L - 5, 0, rl], [1.8, 1.8, z - rl], "#9AA3AF", { br: 0.7 }); O.push({ f: "esfera", p: [L - 5, 0, 0], t: [rl * 2, rl * 2, rl * 2], c: "#D9DEE6", g, br: 0.9 });
  /* baterías: tantas pilas como dé el chasis */
  const nb = { compacto: 2, largo: 3, ancho: 4 }[r.chasis]; caja([-1.4, 0, z + 0.6], [3.9, nb * 1.7 + 0.5, 0.7], "#20242B"); for (let i = 0; i < nb; i++) cil([-1.4, (i - (nb - 1) / 2) * 1.7, z + 0.9], [1.5, 1.5, 3.5], i % 2 ? "#3FB6E8" : "#2AA5DB", { eje: "x", br: 0.6 });
  /* Arduino UNO y driver L293D */
  const xa = Math.min(L - 3.6 - 3.1, 4.6); caja([xa, 0, z + 1.1], [6.6, 5.2, 0.3], "#0E8088", { br: 0.35 }); caja([xa - 2.7, 1.5, z + 1.4], [1.7, 1.3, 1.1], "#C9D0D9", { br: 0.9 }); caja([xa - 2.7, -1.6, z + 1.4], [1.5, 1, 1.1], "#20242B"); caja([xa + 1, -0.6, z + 1.4], [3.4, 0.9, 0.4], "#22262E"); for (const s of [1, -1]) caja([xa + 0.5, s * 2.3, z + 1.4], [4.8, 0.4, 0.8], "#16181D");
  caja([xa + 0.3, 1, z + 1.4], [0.5, 0.5, 0.3], "#7CFF9B", { sin: true });
  /* sensores IR en su brazo: el lugar es el mismo que usa la física */
  const S = sensoresDe(r), av = r.avance, punta = L - 3.6;
  if (av > punta - 1) caja([(punta - 1 + av) / 2, 0, z - 0.2], [av - punta + 2.4, 1.6, 0.4], "#AEB6C2", { tex: "aluminio", br: 0.7 });
  const an = r.sensores === 1 ? 1.4 : r.separacion + 1.6; caja([av, 0, z - 0.4], [1.2, an, 0.4], "#AEB6C2", { tex: "aluminio", br: 0.7 });
  for (const s of S) { const y = s.y * 100; caja([av, y, 0.9], [1.1, 1.2, z - 1.3], "#1D4C9E", { br: 0.4 }); caja([av + 0.6, y, 0.9], [0.3, 1, 0.9], "#0B1020"); O.push({ f: "caja", p: [av, y, z], t: [0.8, 0.8, 0.5], c: "#5A1E1E", g, id: `s${k}_${s.pin}`, ce: "#FF3B30", luz: 2.6, sin: true }); }
  /* cables de los sensores al Arduino */
  S.forEach((s, i) => O.push({ f: "cable", p: [0, 0, 0], r: 0.28, c: ["#2E6FCE", "#F2C230", "#23A455"][i], g, t: [1, 1, 1], pts: [[av, s.y * 100, z + 0.3], [av - 1, s.y * 100, z + 3.4], [xa + 4, s.y * 40 + 2, z + 4], [xa + 1.5, 2.3 - i * 0.5, z + 2.1]] }));
  /* ruedas */
  for (const [q, s] of [["i" + k, 1], ["d" + k, -1]]) {
    const y = (s * via) / 2, w = (f, t, col, dy, x = {}) => O.push({ f, p: [0, y + s * dy, R - t[0] / 2], t, c: col, g: q, eje: "y", ...x });
    w("rueda", [R * 2, R * 2, aw], "#262A33", 0, { br: 0.12 }); w("cil", [R * 1.25, R * 1.25, 0.3], r.motores === "rapidos" ? "#F7D560" : "#F2A27F", aw / 2, { br: 0.5 });
    for (let i = 0; i < 3; i++) O.push({ f: "caja", p: [0, y + s * (aw / 2 + 0.18), R - 0.2], t: [R * 1.15, 0.25, 0.4], c: "#5B6370", g: q, ry: i * 60 });
  }
  return { objetos: O, grupos: { [g]: [0, 0, 0], ["i" + k]: [0, via / 2, R], ["d" + k]: [0, -via / 2, R] } };
}
/* Pone el robot k en su lugar: q = { x, y, a, gi, gd } */
function colocar3d(m, r, k, q) {
  const c = PIEZAS.chasis[r.chasis], R = PIEZAS.ruedas[r.ruedas].radio * 100, v = c.via * 50, ca = Math.cos(q.a), sa = Math.sin(q.a);
  m.grupo("r" + k, { x: q.x, y: q.y, rz: q.a }); m.grupo("i" + k, { x: q.x - sa * v, y: q.y + ca * v, z: R, rz: q.a, ry: q.gi % (Math.PI * 2) }); m.grupo("d" + k, { x: q.x + sa * v, y: q.y - ca * v, z: R, rz: q.a, ry: q.gd % (Math.PI * 2) });
}
function escenaTaller(r) {
  const q = robot3d(r, 0), O = [{ f: "caja", p: [0, 0, -3], t: [90, 70, 3], c: "#E9D3AE", tex: "madera", sin: true }, { f: "caja", p: [4, 0, 0], t: [46, 34, 0.15], c: "#3F6E8C", tex: "tapete", sin: true }];
  /* tira de cinta para ver qué queda sobre la línea */
  O.push({ f: "caja", p: [4, 0, 0.15], t: [44, CINTA, 0.06], c: "#15171B", sin: true });
  return { tam: [90, 70], camara: { yaw: 0.75, pitch: 0.55, dist: 62, centro: [4, 0, 2] }, objetos: O.concat(q.objetos), grupos: q.grupos };
}
function escenaPista(id, robots) {
  const p = pistaLista(id), [W, H] = MESA, O = [{ f: "caja", p: [0, 0, -6], t: [W, H, 6], c: "#F4F3EE", sin: true }], grupos = { linea: [0, 0, 0] }, s = p.salida;
  for (const [x, y, a, b] of [[0, H / 2 + 1.5, W + 6, 3], [0, -H / 2 - 1.5, W + 6, 3], [W / 2 + 1.5, 0, 3, H], [-W / 2 - 1.5, 0, 3, H]]) O.push({ f: "caja", p: [x, y, -6], t: [a, b, 9], c: "#C99B5F", tex: "madera" });
  O.push({ f: "cable", p: [0, 0, 0], t: [1, 1, 1], r: CINTA, c: "#15171B", g: "linea", sin: true, br: 0, pts: p.curva.concat([p.curva[0]]).map(([x, y]) => [x, y, 0]) });
  /* meta a cuadros, cruzada a la línea, y un arco */
  const ca = Math.cos(s.a), sa = Math.sin(s.a), en = (u, v) => [s.x + ca * u - sa * v, s.y + sa * u + ca * v], rz = (s.a * 180) / Math.PI;
  for (let i = -4; i <= 4; i++) for (const j of [0, 1]) { if (i === 0) continue; const [x, y] = en(j * 2 - 1, i * 2.2); O.push({ f: "caja", p: [x, y, 0], t: [2, 2.2, 0.08], c: (i + j) & 1 ? "#1A1D24" : "#FFFFFF", rz, sin: true }); }
  for (const v of [-13, 13]) { const [x, y] = en(0, v); O.push({ f: "cil", p: [x, y, 0], t: [1.6, 1.6, 20], c: "#1E1A78", br: 0.5 }); } { const [x, y] = en(0, 0); O.push({ f: "caja", p: [x, y, 19], t: [2, 28, 4.6], c: "#1E1A78", rz, br: 0.5 }, { f: "caja", p: [x, y, 20.2], t: [2.2, 22, 2.2], c: "#FFD23F", rz, sin: true }); }
  robots.forEach((r, k) => { const q = robot3d(r, k); O.push(...q.objetos); Object.assign(grupos, q.grupos); });
  return { tam: [W, H], camara: { yaw: -Math.PI / 2, pitch: 1.12, dist: 300, centro: [0, -6, 0] }, objetos: O, grupos };
}
