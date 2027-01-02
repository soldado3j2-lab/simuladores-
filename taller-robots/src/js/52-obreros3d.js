"use strict";
/* Dibujo de los robots que se programan enteros (47-obreros.js) y de su circuito.
   Lo que se mueve: b bandeja · g torre, h brazo, f y F dedos · s sonda, y agua · z ondas del zumbador. */
Object.assign(DUENO_C, { b: "bandeja", z: "timbre", g: "giro", h: "hombro", f: "garra", F: "garra", s: "sonda", y: "riego" });
const MOVIL_O = { repartidor: ["b", "z"], brazo: ["g", "h", "f", "F"], jardinero: ["s", "y"] }, KIT_C = { c: "#1F5FA8", br: 0.4 }, CARTON_C = { c: "#D9B07A", br: 0.12, tex: "madera" };
const BAND_O = { y: 5.4, z: 13.2 }, SITIO_O = [[-3.4, -3.7], [-3.4, 3.7], [-8.6, -3.7], [-8.6, 3.7]];
/* k: a dónde va cada cosa. u adelante, v a la izquierda */
function dibujaO(M, r, P) {
  const { parte, mueve, gr, mv, hay, zt, z0, NAR_C } = P, rob = r.rob, servo = (p, t = [2.4, 1.3, 2.4]) => M.caja(p, t, KIT_C);
  if (rob === "repartidor") {
    parte("lado", () => { const y = -5.5, z = zt - 2.7; M.caja([0, y, z], [5.2, 0.35, 2.5], AZUL_C); dos2((s) => { M.cil(0.98, 1.3, "y", [s * 1.4, y - 1.45, z + 1.25], ACERO, 14); M.cil(0.75, 0.1, "y", [s * 1.4, y - 1.52, z + 1.25], OSC_C, 12); }); });
    parte("timbre", () => { M.caja([8.2, -2.6, zt], [2.6, 2.6, 0.3], { c: "#A5281F", br: 0.3 }); M.cil(1.1, 1.3, "z", [8.2, -2.6, zt + 0.3], OSC_C, 16); M.cil(0.3, 0.05, "z", [8.2, -2.6, zt + 1.6], { c: "#8a97a6" }, 8); });
    mueve("z", () => { for (const q of [1.8, 2.7]) M.torno([[q - 0.18, 0], [q, 0], [q, 0.16], [q - 0.18, 0.16]], 20, "z", [0, 0, (q - 1.8) * 0.9], { c: "#F5C518", br: 1, sin: true }); });
    parte("bandeja", () => { for (const x of [-6.6, 6.2]) { M.caja([x, -4.6, zt], [0.9, 0.9, BAND_O.z - zt], OSC_C); M.caja([x, 4.2, zt], [0.9, 0.9, BAND_O.z - zt - 0.2], OSC_C); } servo([3.6, -4.2, zt + 1.4]); M.caja([4.6, -4.7, BAND_O.z - 1.2], [0.4, 0.5, 1.4], { c: "#FFFFFF", br: 0.4 }); });
    mueve("b", () => { M.caja([-5.6, 0, 0], [12, 15.6, 0.5], NAR_C); dos2((s) => M.caja([-5.6, s * 7.6, 0.5], [12, 0.4, 1.4], NAR_C)); M.caja([-11.4, 0, 0.5], [0.4, 15.6, 1.4], NAR_C); });
  } else if (rob === "brazo") {
    parte("giro", () => { M.cil(3, 1.2, "z", [0, 0, zt], OSC_C, 24); servo([0, 0, zt - 2.4], [2.4, 2.4, 2]); });
    mueve("g", () => { M.cil(2.6, 0.6, "z", [0, 0, 0], NAR_C, 24); dos2((s) => M.placa([[0.4, 0], [4, 0], [4, 3.6], [2.2, 3.6]], [], "xz", [0, s * 1.9 + 0.2, 0.6], 0.4, NAR_C)); servo([2.6, 0, 1.4], [2.2, 2.6, 2.4]); });
    mueve("h", () => { dos2((s) => M.caja([7, s * 1.25, -0.7], [15, 0.4, 1.4], NAR_C)); for (const x of [2, 7.4]) M.caja([x, 0, -0.5], [0.8, 2.5, 1], OSC_C); servo([12.4, 0, -1.3], [2.6, 2.2, 2.2]); M.caja([14.1, 0, -0.9], [1, 9.4, 1.2], OSC_C); });
    for (const [g, s] of [["f", 1], ["F", -1]]) mueve(g, () => { const f = [[13.8, 3.5, 0.3], [20.6, 3.5, 0.3], [21, 4.3, 0.4], [15.6, 4.9, 0.6], [13.8, 4.6, 0.3]].map(([x, y, q]) => [x, s * y, q]); M.placa(redondear(s > 0 ? f : f.slice().reverse()), [], "xy", [0, 0, -1.1], 2, NAR_C); M.caja([18.4, s * 3.36, -1.1], [4.2, 0.28, 2], GOMA); });
    if (hay("ojo") && hay("hombro")) { M.g = gr("ojo") === gr("base") ? mv("h") : gr("ojo"); const x = 13, z = 1.3; M.caja([x, 0, z - 0.4], [2.6, 5, 0.3], VERDE_C); M.cil(0.62, 0.9, "x", [x + 0.9, -1.3, z + 0.6], { c: "#F2E6C8", br: 0.5 }, 14); for (const [i, h] of ["rojo", "verde", "azul"].entries()) M.suelto({ f: "cil", p: [x + 0.8, 0.7 + i * 0.75, z - 0.1], t: [0.8, 0.8, 1.2], c: ["#7a2a26", "#24583a", "#24406e"][i], br: 0.8, id: P.luz + h, ce: ["#ff4a3a", "#3dff7a", "#5a9bff"][i], luz: 13 }); }
  } else {
    parte("sonda", () => { M.caja([0, -12, zt + 3], [2, 15.4, 1], ACERO); M.caja([0, -4.4, zt], [2, 1, 3], OSC_C); M.caja([0, -LADO_O, zt + 1.6], [3.4, 2.4, 4], OSC_C); M.cil(1.8, 1.9, "x", [1.7, -LADO_O + 0.2, zt + 3.6], ACERO, 20); M.caja([2.6, -LADO_O + 2, zt + 2.6], [1.6, 0.8, 1.8], KIT_C); });
    mueve("s", () => { M.caja([0, 0, 5], [1, 0.7, 12], { c: "#E9EEF3", br: 0.4 }); for (let i = 0; i < 9; i++) M.caja([0.65, 0, 6 + i * 1.2], [0.4, 0.7, 0.55], { c: "#E9EEF3", br: 0.4 }); M.caja([0, 0, 3.8], [1.4, 2.6, 1.4], AZUL_C); dos2((s) => M.placa([[s * 0.35, 4], [s * 1.1, 4], [s * 1.1, 0.6], [s * 0.72, 0]].slice()[s > 0 ? "slice" : "reverse"](), [], "yz", [-0.15, 0, 0], 0.3, ORO)); });
    parte("riego", () => { M.cil(2.7, 7.4, "y", [6.6, -3.7, zt + 3.1], { c: "#BFE3FB", br: 0.7 }, 22); dos2((s) => M.caja([6.6, s * 2.6, zt], [3.4, 0.8, 1.2], OSC_C)); M.caja([2.6, 2.8, zt], [2.4, 3.2, 0.4], KIT_C); M.caja([2.6, 2.6, zt + 0.4], [1.7, 1.9, 1.5], { c: "#2E6FCE", br: 0.5 }); M.suelto({ f: "cable", p: [0, 0, 0], t: [1, 1, 1], r: 0.8, c: "#D8423A", pts: [[6.6, -3.8, zt + 3], [4, -8, zt + 5.2], [2.6, -13, zt + 4.9], [2.4, -16.4, zt + 2.6]] }); M.cil(0.5, 1.6, "z", [2.4, -16.4, zt + 1.2], ORO, 10); });
    mueve("y", () => { for (let i = 0; i < 6; i++) { M.bola(0.42, [Math.sin(i * 2) * 0.2, 0, -i * 0.85], { c: i % 2 ? "#7CC4F5" : "#4AA3E8", br: 1, sin: true }); } });
    parte("pantalla", () => { dos2((s) => M.caja([-4, s * 3.6, zt], [0.6, 0.6, 4.4], OSC_C)); M.caja([-4, 0, zt + 4.4], [5, 9.6, 0.5], VERDE_C); M.caja([-4, 0, zt + 4.9], [3.8, 8.6, 0.6], OSC_C); M.suelto({ f: "caja", p: [-4, 0, zt + 5.45], t: [2.6, 7.4, 0.14], c: "#2355c8", id: P.luz + "lcd", ce: "#7fb0ff", luz: 9 }); });
  }
}
/* El circuito con sus marcas */
function circuitoC(M, c, raya) {
  const { a, b, r } = CIR; M.placa(rectangulo(0, 0, (a + 1) * 2, (b + 1) * 2, r + 1), [rectangulo(0, 0, (a - 1) * 2, (b - 1) * 2, r - 1).reverse()], "xy", [0, 0, 0], 0.08, raya);
  for (const m of c.marcas) M.caja([m.x, m.y, 0], [2, 11, 0.09], raya);
  for (const [q, col, z] of [[9, "#FF9130", 0.02], [7.9, "#FFE8D0", 0.04]]) M.cil(q, 0.03, "z", [-a, 12, z], { c: col, br: 0.1, sin: true }, 32); M.caja([-a, 12, 0.08], [2, 18, 0.03], raya); M.placa([[-a - 3.4, -8], [-a - 6.4, -4], [-a - 9.4, -8]].reverse(), [], "xy", [0, 0, 0], 0.06, { c: "#FF9130", sin: true });
  if (c.pr.id === "o_reparto") for (const m of c.marcas) { const y = m.y - m.s * LADO_O; dos2((s) => { M.caja([m.cx + s * 6.4, y, 0], [0.5, 9, 0.06], { c: "#8a97a6", sin: true }); M.caja([m.cx, y + s * 4.4, 0], [13, 0.5, 0.06], { c: "#8a97a6", sin: true }); }); }
}
/* Lo que hay al lado de cada marca. Devuelve true si lo dibujó */
function cosaO(M, q, id, grupos) {
  if (q.forma === "poste") { M.cil(2.2, 0.5, "z", [0, 0, 0], OSC_C, 20); M.cil(0.4, 13, "z", [0, 0, 0.5], ACERO, 10); M.caja([0, 0, 9], [6, 0.6, 4.4], { c: "#2E6FCE", br: 0.4 }); dos2((s) => { M.caja([0, s * 0.35, 10], [3.6, 0.1, 1.8], { c: "#FFFFFF" }); M.caja([0, s * 0.4, 9.9], [4.4, 0.1, 0.5], { c: "#FFFFFF" }); }); return true; }
  if (q.forma === "paquete") { M.caja([0, 0, 0], [4.4, 5, 3.6], CARTON_C); M.caja([0, 0, 0.02], [1, 5.08, 3.62], { c: "#F2E6C8", br: 0.2 }); return true; }
  if (q.forma !== "planta") return false;
  M.torno([[0, 0], [3.4, 0], [4.8, 6.4], [5.1, 6.4], [5.1, 7.4], [4.5, 7.4], [4.4, 6.6], [0, 6.6]], 24, "z", [0, 0, 0], { c: "#C4622D", br: 0.2 }); M.cil(4.4, 0.2, "z", [0, 0, 6.5], { c: "#5A3A22" }, 24);
  M.g = id + "h"; grupos[M.g] = [0, 0, 0]; const lado = q.y > 0 ? 1 : -1; for (let i = 0; i < 7; i++) { const g = (i / 7) * PI2, x = Math.cos(g), y = Math.sin(g) * 0.8 + lado * 0.5, h = 4.4 + (i % 3) * 1.6; M.torno([[0, 0], [0.9, h * 0.35], [0.7, h * 0.7], [0, h]], 8, "z", [x * 2.2, y * 2 + lado, 0], { c: i % 2 ? "#23A455" : "#3BBF6A", br: 0.3 }); } M.cil(0.28, 7.6, "z", [0, lado * 1.8, 0], { c: "#1F7A4D" }, 8); M.bola(1.5, [0, lado * 1.8, 8], { c: "#E2559A", br: 0.4 }); return true;
}
/* Pone lo que se mueve en estos robots */
function colocarO(m, c, k, pon, dz) {
  const rob = c.r.rob, a = c.a % PI2, G = Math.PI / 180, zt = radioC(rob) + 5.6, luz = (h, v) => m.encender(`luz${k}_${h}`, v);
  if (rob === "repartidor") {
    const t = c.ang.bandeja * G; pon("b", 0, -BAND_O.y, BAND_O.z, t, { rz: a - Math.PI / 2 }); pon("z", 8.2, -2.6, zt + 2 + ((c.t * 6) % 1) * 1.4, 0, { ver: c.on.timbre ? 1 : 0 });
    c.lleva.forEach((q, i) => { const [lx, ly] = SITIO_O[i], x = lx * Math.cos(t) + 0.5 * Math.sin(t), z = -lx * Math.sin(t) + 0.5 * Math.cos(t), [X, Y] = c.punto(ly, -BAND_O.y - x); m.grupo(`c${k}_${c.cosas.indexOf(q)}`, { x: X, y: Y + c.oy, z: BAND_O.z + z, rz: a - Math.PI / 2, ry: t, ver: dz("bandeja") === null ? 0 : 1 }); });
  } else if (rob === "brazo") {
    const g = (c.ang.giro - 90) * G, f = FI_O(c.ang.hombro), u = Math.cos(g) * BRAZO_O.r, v = Math.sin(g) * BRAZO_O.r, ab = (1 - Math.min(1, c.ang.garra / 90)) * 2.2 - (c.lleva.length ? 0 : (c.ang.garra / 90) * 0.8), o = { rz: a + g }; pon("g", 0, 0, zt + 1.2, 0, o); pon("h", u, v, BRAZO_O.z, -f, o); pon("f", u - Math.sin(g) * ab, v + Math.cos(g) * ab, BRAZO_O.z, -f, o); pon("F", u + Math.sin(g) * ab, v - Math.cos(g) * ab, BRAZO_O.z, -f, o);
    if (c.partesG && dz("ojo") !== null) { const [X, Y] = c.punto(u, v); m.grupo(`q${k}_ojo`, { x: X, y: Y, z: BRAZO_O.z + dz("ojo"), rz: a + g, ry: -f }); } for (const [i, h] of ["rojo", "verde", "azul"].entries()) luz(h, LUZ_O[c.luz][i + 1]);
    for (const q of c.lleva) { const w = c.mano(), [X, Y] = c.punto(w.u, w.v); m.grupo(`c${k}_${c.cosas.indexOf(q)}`, { x: X, y: Y + c.oy, z: Math.max(0, w.z - 4.1), rz: a + g, ry: 0 }); }
  } else { pon("s", 0, -LADO_O, 13.4 - c.prof * 1.5); pon("y", 2.4, -16.4, zt + 1, 0, { ver: c.on.bomba && (c.t * 12) % 2 < 1.7 ? 1 : 0 }); luz("lcd", c.lcd[0] || c.lcd[1] ? 1 : 0); c.cosas.forEach((q, n) => { if (q.forma === "planta") m.grupo(`c${k}_${n}h`, { x: q.x, y: q.y + c.oy, z: 6.6, ez: q.ahogada ? 0.35 : 0.45 + 0.6 * Math.min(1, q.hum / 550), ver: 1 }); }); }
}
