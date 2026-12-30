"use strict";
/* Dibujo de los seis robots de concurso (48-atletas.js) y de sus mesas.
   Lo que se mueve: l lanza · k pateador · u hélice de la turbina · f y F dedos · n cabeza del Equilibrista. */
Object.assign(DUENO_C, { l: "lanza", k: "pie", u: "turbina", n: "base" });
Object.assign(MOVIL_O, { cazaglobos: ["l"], futbolista: ["k"], velocista: ["u"], auto: [], rescatista: ["f", "F"], equilibrista: ["n"] });
/* El Equilibrista es el mismo chasis, parado sobre su cola: EJE_E es el punto del chasis donde va el eje de las ruedas */
const EJE_E = [-9.4, 6.6], MORADO_C = { c: "#7A3FC2", br: 0.4 }, BLANCO_C = { c: "#FFFFFF", br: 0.4 };
function dibujaA(M, r, P) {
  const { parte, mueve, zt, z0, NAR_C, E } = P, rob = r.rob, servo = (p, t = [2.4, 1.3, 2.4]) => M.caja(p, t, KIT_C);
  parte("camara", () => { const x = rob === "futbolista" ? 6 : 1.8, z = zt + (rob === "auto" ? 1.6 : 4.2); M.caja([x, 0, zt], [1, 1, z - zt], OSC_C); M.caja([x + 0.4, 0, z], [1.2, 5.2, 3.4], MORADO_C); M.cil(1, 0.9, "x", [x + 1, 0, z + 1.8], OSC_C, 16); M.cil(0.6, 0.12, "x", [x + 1.9, 0, z + 1.8], { c: "#7CC4F5", br: 1 }, 12); });
  parte("giroscopio", () => { const x = rob === "equilibrista" ? 6 : 3.4; M.caja([x, 0, zt + 0.3], [2.4, 3.2, 0.35], KIT_C); M.caja([x, 0, zt + 0.65], [0.9, 0.9, 0.3], OSC_C); for (let i = 0; i < 5; i++) M.caja([x - 0.9, (i - 2) * 0.55, zt + 0.65], [0.25, 0.25, 0.5], ORO); });
  carroceriaA(M, r, P);
  if (rob === "cazaglobos") {
    parte("lanza", () => { M.caja([7.2, 2, zt], [2.6, 1.2, 3.2], OSC_C); servo([7.2, 3.2, zt + 0.8]); });
    mueve("l", () => { M.cil(0.45, 15, "x", [0, 0, 0], NAR_C, 12); M.torno([[0.6, 0], [0.06, 2.6]], 12, "x", [14.8, 0, 0], ACERO); M.cil(1.1, 1.6, "y", [0, -0.4, 0], OSC_C, 16); });
  } else if (rob === "futbolista") {
    parte("infra", () => { for (const x of [-7.4, 0.4]) dos2((s) => M.cil(0.3, 3, "z", [x, s * 2.6, zt], ORO, 8)); M.cil(5, 0.4, "z", [-3.4, 0, zt + 3], VERDE_C, 28); for (let i = 0; i < 8; i++) { const g = (i / 8) * PI2; M.cil(0.75, 1.5, "z", [-3.4 + Math.cos(g) * 4, Math.sin(g) * 4, zt + 3.4], OSC_C, 10); } });
    parte("boca", () => { dos2((s) => { M.caja([13.4, s * 5.2, 1.2], [6.6, 0.9, 3], NAR_C); M.caja([15.8, s * 4.6, 2.4], [1.1, 0.5, 1.1], { c: s > 0 ? "#D8423A" : "#15171B", br: 0.8 }); }); M.caja([10.4, 0, 3], [0.7, 11.2, 1.2], NAR_C); });
    parte("pie", () => { servo([8.6, 0, 2]); }); mueve("k", () => { M.caja([0, 0, 0], [0.8, 5.6, 2.4], { c: "#F5C518", br: 0.4 }); M.caja([-1.6, 0, 0.8], [3, 0.8, 0.8], ACERO); });
  } else if (rob === "velocista") {
    parte("regleta", () => { dos2((s) => M.caja([12, s * 2.6, 2], [5.4, 0.8, 0.5], OSC_C)); M.caja([14.6, 0, 1.6], [2, 11.6, 0.4], VERDE_C); for (let i = -2; i <= 2; i++) { M.caja([14.6, i * 2.3, 0.7], [1.3, 1.1, 0.9], OSC_C); M.cil(0.3, 0.3, "z", [14.6, i * 2.3, 2], { c: "#ff5a4a", br: 1 }, 8); } });
    parte("turbina", () => { M.torno([[3.6, 0], [4.2, 0], [4.4, 3.6], [3.9, 3.6], [3.6, 0.4]], 28, "z", [5.4, 0, zt], NAR_C); for (const g of [0.5, 2.6, 4.7]) M.caja([5.4 + Math.cos(g) * 2.2, Math.sin(g) * 2.2, zt + 0.1], [1.2, 1.2, 0.5], OSC_C); M.cil(0.9, 2.4, "z", [5.4, 0, zt], ACERO, 14); });
    mueve("u", () => { M.cil(1.1, 1.1, "z", [0, 0, 0], OSC_C, 16); for (let i = 0; i < 6; i++) { const g = (i / 6) * PI2, c = Math.cos(g), s = Math.sin(g); M.placa([[0.9, -0.5], [3.3, -0.2], [3.3, 0.7], [0.9, 0.4]].map(([a, b]) => [a * c - b * s, a * s + b * c]), [], "xy", [0, 0, 0.4], 0.25, { c: i ? "#FFFFFF" : "#E2392C", br: 0.4 }); } });
  } else if (rob === "auto") {
    parte("lados", () => dos2((s) => { const q = (L) => { const R = L.map(([a, b]) => [8.6 + (a * s + b) * 0.707 * s, s * 5.4 + (b - a * s) * -0.707 * s * -1]); return area2(R) < 0 ? R.reverse() : R; }; M.placa(q([[-2.6, -0.2], [2.6, -0.2], [2.6, 0.2], [-2.6, 0.2]]), [], "xy", [0, 0, zt + 0.2], 2.5, AZUL_C); for (const a of [-1.4, 1.4]) { const x = 8.6 + 0.6 - a * 0.707, y = s * (5.4 + 0.6 + a * 0.707); M.bola(0.95, [x, y, zt + 1.4], ACERO); } }));
    parte("direccion", () => { servo([6.4, 0, z0 - 1.6], [2.4, 2.4, 1.8]); M.caja([8, 0, 2.6], [0.7, 9.6, 0.6], NAR_C); });
    parte("base", () => { M.caja([-9.8, 0, zt + 2.6], [2.2, 11, 0.4], NAR_C); dos2((s) => M.caja([-9.6, s * 3.6, zt], [1, 0.4, 2.8], OSC_C)); });
  } else if (rob === "rescatista") {
    parte("garra", () => { M.caja([12.2, 0, 1.4], [1.4, 9.6, 1.6], OSC_C); dos2((s) => M.caja([11, s * 3.6, 1.6], [2.2, 0.8, 3.4], OSC_C)); servo([12, 0, 3], [2.4, 2.4, 1.6]); });
    for (const [g, s] of [["f", 1], ["F", -1]]) mueve(g, () => { const f = [[0, 3.4, 0.3], [8, 3.4, 0.3], [8.6, 4.4, 0.4], [2, 5, 0.6], [0, 4.6, 0.3]].map(([x, y, q]) => [x, s * y, q]); M.placa(redondear(s > 0 ? f : f.slice().reverse()), [], "xy", [0, 0, 0], 2.2, NAR_C); M.caja([5.4, s * 3.26, 0], [5, 0.28, 2.2], GOMA); });
  } else if (rob === "equilibrista") {
    parte("motores", () => dos2((s) => { M.caja([EJE_E[0] + 2, s * 3.2, EJE_E[1] - 1], [6, 2.4, 2.2], AMA_C); M.cil(0.3, 2.4, "y", [EJE_E[0], s > 0 ? 4.4 : -6.8, EJE_E[1]], ACERO, 8); }));
    parte("encoder", () => { M.cil(1.9, 0.25, "y", [EJE_E[0], 4.7, EJE_E[1]], OSC_C, 24); for (let i = 0; i < 8; i++) { const g = (i / 8) * PI2; M.caja([EJE_E[0] + Math.cos(g) * 1.4, 4.98, EJE_E[1] + Math.sin(g) * 1.4 - 0.25], [0.5, 0.1, 0.5], BLANCO_C); } M.caja([EJE_E[0] + 3, 4.8, EJE_E[1] - 0.8], [1.6, 0.9, 1.6], KIT_C); });
    mueve("n", () => { const d = M.d, mas = (x, y, z) => { M.d = [d[0] + x, d[1] + y, d[2] + z]; }; M.caja([0, 0, 20.2], [8, 10.6, 0.5], { c: r.color, br: 0.35 }); M.caja([2.5, 0, 14.6], [0.5, 6, 3.2], OSC_C); dos2((s) => { M.cil(1, 0.3, "x", [2.75, s * 1.35, 16.1], BLANCO_C, 16); M.cil(0.5, 0.12, "x", [3.05, s * 1.25, 16.05], { c: "#15171B", br: 0.8 }, 12); }); caraC(M, E, 2.2, 14.75); if (E.luz) M.caja([2.5, 0, 1.6], [0.3, 8.4, 1.4], { c: E.luz, br: 1, sin: true }); mas(9, -4, 20.7 - zt); estiloC(M, { ...E, dibujo: "liso", luz: "", num: 0 }, rob, zt); mas(-3, 0, 6 - zt); estiloC(M, { ...E, dibujo: "liso", luz: "", arriba: "nada" }, rob, zt); M.d = d; });
  }
}

/* Cada uno con su silueta, para reconocerlo de lejos: caballero, disco, bólido, auto con cabina y ambulancia con orugas */
function carroceriaA(M, r, P) {
  const { parte, zt, NAR_C } = P, rob = r.rob, piel = { c: r.color, br: 0.4 }, xz = (L, y, g, e, H = []) => M.placa(area2(L) < 0 ? L.slice().reverse() : L, H, "xz", [0, y, 0], g, e), VID = { c: "#9CD8FF", br: 1, a: 0.55 };
  parte("base", () => {
    if (rob === "cazaglobos") { dos2((s) => { M.cil(4.4, 0.8, "y", [0, s > 0 ? 8.3 : -9.1, 7], ACERO, 28); M.cil(3.5, 0.3, "y", [0, s > 0 ? 9.1 : -9.4, 7], piel, 28); M.caja([0, s * 9.45, 4], [1.1, 0.3, 6], BLANCO_C); M.caja([0, s * 9.45, 6.5], [6, 0.3, 1.1], BLANCO_C); for (let i = 0; i < 5; i++) M.caja([-9 + i * 3.6, s * 5.4, zt], [2, 1, 2], ACERO); }); for (const y of [-3, 0, 3]) M.caja([-10.6, y, zt], [1, 2, 2], ACERO); M.torno([[0, 0], [1.1, 0.6], [1.3, 3], [0.5, 6], [0, 7]], 12, "z", [-9.8, 0, zt + 1.6], { c: "#D8423A", br: 0.3 }); }
    if (rob === "futbolista") { M.placa(circulo(0, 0, 11.6, 44), [circulo(-6, 0, 1.2, 12)], "xy", [0, 0, zt - 0.6], 0.55, piel); M.torno([[11.2, 0], [12, 0.3], [12, 2.6], [11.2, 2.9]], 44, "z", [0, 0, zt - 2.4], BLANCO_C); for (let i = 0; i < 5; i++) { const g = ((i + 0.5) / 5) * PI2; M.cil(1.5, 0.12, "z", [Math.cos(g) * 9.2, Math.sin(g) * 9.2, zt - 0.05], OSC_C, 5); } }
    if (rob === "velocista") { M.placa([[9, -4.6], [20, -1], [20, 1], [9, 4.6]], [], "xy", [0, 0, 4], 0.7, piel); M.placa([[9, -4.6], [18, -0.8], [18, 0.8], [9, 4.6]], [], "xy", [0, 0, 4.7], 0.5, NAR_C); dos2((s) => { xz([[-3, 3.4], [3.4, 3.4], [1.6, 9.6], [-3, 7]], s * 6 + 0.9, 1.8, piel); xz([[-15.6, zt - 1], [-10, zt - 1], [-11.4, zt + 6.4], [-15.6, zt + 6.4]], s * 6.6 + 0.3, 0.6, NAR_C); }); M.placa([[-15.6, -6.6], [-11.4, -6.6], [-11.4, 6.6], [-15.6, 6.6]], [], "xy", [0, 0, zt + 5.6], 0.6, piel); M.caja([-11, 0, zt - 0.8], [6, 12.6, 0.8], piel); dos2((s) => M.cil(1, 3.4, "x", [-14.4, s * 2.4, zt - 2.6], ACERO, 14)); }
    if (rob === "auto") { const L = [[-10.6, zt], [-0.6, zt], [-2.4, zt + 6], [-9, zt + 6]]; dos2((s) => { xz(L, s * 5.3 + 0.25, 0.5, piel, [[[-9.4, zt + 1.6], [-2, zt + 1.6], [-3.2, zt + 5], [-8.6, zt + 5]]]); for (const x of [6.4, -6.4]) M.placa(Array.from({ length: 9 }, (_, i) => { const g = (i / 8) * Math.PI; return [x + Math.cos(g) * 4.3, 3.6 + Math.sin(g) * 4.3]; }).concat(Array.from({ length: 9 }, (_, i) => { const g = Math.PI - (i / 8) * Math.PI; return [x + Math.cos(g) * 3.7, 3.6 + Math.sin(g) * 3.7]; })), [], "xz", [0, s * 6.7 + 1.5, 0], 3, piel); M.cil(0.9, 0.5, "x", [10.8, s * 4, 5.6], { c: "#FFF3B8", br: 1 }, 16); M.caja([-11, s * 4, 5], [0.4, 1.8, 1], { c: "#D7262B", br: 0.9 }); }); M.caja([-5.7, 0, zt + 5.7], [6.8, 11, 0.6], piel); M.placa([[-5.3, -0.05], [5.3, -0.05], [5.3, 5.4], [-5.3, 5.4]], [], "yz", [-1.6, 0, zt], 0.15, VID); M.caja([12, 0, 3.4], [1, 13, 1.6], OSC_C); }
    if (rob === "rescatista") { const o = (q) => [...Array.from({ length: 11 }, (_, i) => { const g = -Math.PI / 2 + (i / 10) * Math.PI; return [6.4 + Math.cos(g) * q, 3.9 + Math.sin(g) * q]; }), ...Array.from({ length: 11 }, (_, i) => { const g = Math.PI / 2 + (i / 10) * Math.PI; return [-6.4 + Math.cos(g) * q, 3.9 + Math.sin(g) * q]; })]; dos2((s) => { M.placa(o(3.95), [o(3.35).reverse()], "xz", [0, s * 6.9 + 1.7, 0], 3.4, GOMA); for (let i = 0; i < 9; i++) for (const z of [-0.1, 7.6]) M.caja([-6.4 + i * 1.6, s * 6.9, z], [0.7, 3.6, 0.4], OSC_C); M.caja([-4, s * 5.6, zt], [12, 0.5, 4.6], BLANCO_C); M.caja([-4, s * 5.9, zt + 0.6], [1, 0.2, 3.4], { c: "#D7262B" }); M.caja([-4, s * 5.9, zt + 1.8], [3.4, 0.2, 1], { c: "#D7262B" }); }); M.caja([-10.2, 0, zt], [0.5, 11.6, 4.6], BLANCO_C); M.caja([1.6, 0, zt], [1.6, 11.6, 1.2], BLANCO_C); dos2((s) => M.caja([1.6, s * 2.6, zt + 1.2], [1.4, 4, 1.1], { c: s > 0 ? "#2E6FCE" : "#D7262B", br: 1 })); }
  });
}

/* ---------- Las mesas ---------- */
function mesaA(M, c, raya) {
  const id = c.id, piso = (x, y, w, h, col, z = 0) => M.caja([x, y, z], [w, h, 0.05], { c: col, br: 0.1, sin: true }), aro = (x, y, q, col, z = 0, g = 0.9) => M.torno([[q - g, 0], [q, 0], [q, 0.06], [q - g, 0.06]], 40, "z", [x, y, z], { c: col, br: 0.1, sin: true }), pared = { c: "#FFB469", br: 0.2 };
  if (id === "a_globos") { piso(0, 0, 188, 128, "#E8F1FA"); aro(0, 0, 16, "#1D5C9E", 0.05); aro(0, 0, 58, "#A9C4DF", 0.05); }
  if (id === "a_futbol") {
    piso(0, 0, 196, 136, "#3FA863"); for (let i = -3; i <= 3; i += 2) piso(i * 24.5, 0, 24.5, 136, "#49B56E", 0.04); const l = "#FFFFFF"; piso(0, 0, 1, 130, l, 0.1); aro(0, 0, 20, l, 0.1); dos2((s) => { piso(s * 80, 0, 1, 64, l, 0.1); dos2((q) => piso(s * 88, q * 32, 17, 1, l, 0.1)); });
    dos2((s) => M.cil(0.7, 13, "z", [97, s * 20.5, 0], BLANCO_C, 12)); M.cil(0.7, 41, "y", [97, -20.5, 13], BLANCO_C, 12); M.caja([103, 0, -0.6], [11, 41, 0.6], { c: "#2C7A49", br: 0.1 }); for (let i = -4; i <= 4; i++) M.caja([108, i * 5, 0], [0.25, 0.25, 9], BLANCO_C); for (const z of [3, 6, 9]) M.caja([108, 0, z], [0.25, 40, 0.25], BLANCO_C); dos2((s) => { M.caja([103, s * 20.5, 9], [10, 0.25, 0.25], BLANCO_C); M.caja([103, s * 20.5, 4], [10, 0.25, 0.25], BLANCO_C); });
  }
  if (id === "a_veloz") { const C = c.curva, n = C.length, lado = (q) => { const R = []; for (let i = 0; i < n; i += 4) { const [x, y] = C[i], [a, b] = C[(i + 2) % n], [e, f] = C[(i - 2 + n) % n], d = Math.hypot(a - e, b - f); R.push([x + ((b - f) / d) * q, y - ((a - e) / d) * q]); } return R; }; M.placa(lado(1), [lado(-1).reverse()], "xy", [0, 0, 0], 0.08, raya); const [x, y] = C[0]; for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) piso(x - 7 + i * 2, y - 1 + j * 2, 2, 2, (i + j) % 2 ? "#FFFFFF" : "#1f7a4d", 0.09); }
  if (id === "a_auto") {
    piso(0, 0, 192, 132, "#5C6673"); const [a, b] = ISLA_A, [A, B] = PISTA_A; M.caja([0, 0, 0], [a * 2, b * 2, 9], pared); M.caja([0, 0, 9], [a * 2 - 3, b * 2 - 3, 0.3], { c: "#49B56E", br: 0.2 }); dos2((s) => { M.caja([0, s * (B + 1), 0], [A * 2 + 4, 2, 9], pared); M.caja([s * (A + 1), 0, 0], [2, B * 2, 9], pared); });
    for (let i = -4; i <= 4; i++) dos2((s) => piso(i * 15, s * 40, 7, 0.9, "#FFFFFF", 0.05)); for (let i = -1; i <= 1; i++) dos2((s) => piso(s * 68, i * 15, 0.9, 7, "#FFFFFF", 0.05)); for (let i = 0; i < 13; i++) piso(-44, -64 + i * 4, 2, 2, "#FFFFFF", 0.06); M.placa([[-30, -58], [-22, -55], [-30, -52]], [], "xy", [0, 0, 0.05], 0.05, { c: "#FF9130", sin: true });
  }
  if (id === "a_rescate") {
    const Z = ZONA_R, w = Z.pared - Z.x; piso((Z.x + Z.pared) / 2, (Z.y0 + Z.y1) / 2, w, Z.y1 - Z.y0, "#FFE8D0"); piso((Z.verde + Z.pared) / 2, (Z.y0 + Z.y1) / 2, Z.pared - Z.verde, Z.y1 - Z.y0, "#35C46A", 0.05); M.caja([Z.pared + 1, (Z.y0 + Z.y1) / 2, 0], [2, Z.y1 - Z.y0 + 6, 10], pared); piso((Z.verde + Z.pared) / 2, -45, 10, 3, "#FFFFFF", 0.1); piso((Z.verde + Z.pared) / 2, -45, 3, 10, "#FFFFFF", 0.1);
    for (const t of RUTA_A) { let L = [[t.s, t.s + t.l]]; for (const [a, l] of c.cortes) L = L.flatMap(([p, q]) => (a + l <= p || a >= q ? [[p, q]] : [[p, a], [a + l, q]].filter(([e, f]) => f > e))); for (const [p, q] of L) { const g = (s, v) => [t.a[0] + t.u[0] * (s - t.s) - t.u[1] * v, t.a[1] + t.u[1] * (s - t.s) + t.u[0] * v], e = t.l < 10 ? 0.15 : 0; M.placa([g(p - e, -1), g(q + e, -1), g(q + e, 1), g(p - e, 1)], [], "xy", [0, 0, 0], 0.08, raya); } } M.caja([FIN_R[0], FIN_R[1], 0], [2, 12, 0.09], raya); aro(-84, 48, 9, "#FF9130");
  }
  if (id === "a_equi") { for (let i = 0; i <= 8; i++) piso(-52 + i * 10, -22, i % 2 ? 0.4 : 0.8, i % 2 ? 3 : 5, "#5D6C80", 0.05); piso(-12, -24.6, 80.8, 0.6, "#5D6C80", 0.05); M.cil(12, 0.03, "z", [28, 0, 0], { c: "#CDEBD8", br: 0.1, sin: true }, 40); aro(28, 0, 12, "#1f7a4d", 0.05, 1.2); aro(-52, 0, 9, "#FF9130"); }
}
/* Las cosas de cada mesa. Lo que cambia va en un grupo aparte: «h», y «v» para el otro color */
function cosaA(M, q, id, grupos) {
  const otro = (l) => { M.g = id + l; grupos[M.g] = [0, 0, 0]; };
  if (q.forma === "globo") { const c = COLOR_C[q.col][1]; M.cil(3, 0.7, "z", [0, 0, 0], OSC_C, 20); M.cil(0.3, 8, "z", [0, 0, 0.7], ACERO, 8); otro("h"); M.torno([[0, 0], [0.5, 0.2], [0.35, 0.7], [2, 2], [3.7, 4.6], [4.1, 7], [3.3, 9.4], [1.6, 10.7], [0, 11]], 22, "z", [0, 0, 0], { c, br: 0.85 }); for (let i = 0; i < q.col; i++) M.torno([[4.12, 0], [4.18, 0.05], [4.18, 0.5], [4.12, 0.55]], 22, "z", [0, 0, 5.4 + i * 1.1], { c: "#FFFFFF", br: 0.4 }); return true; }
  if (q.forma === "pelota") { M.bola(2.6, [0, 0, 2.6], { c: "#FF7A1A", br: 0.6 }); for (const e of ["x", "y", "z"]) M.torno([[2.58, -0.16], [2.66, -0.16], [2.66, 0.16], [2.58, 0.16]], 20, e, [0, 0, 2.6], BLANCO_C); return true; }
  if (q.forma === "arquero") { M.caja([0, 0, 0.6], [4, 12, 8], { c: "#F5C518", br: 0.4 }); dos2((s) => { M.caja([0, s * 7, 3.4], [3, 2, 3.4], OSC_C); M.cil(1.2, 0.6, "y", [0, s > 0 ? 3.4 : -4, 1.2], GOMA, 14); M.cil(1.1, 0.3, "x", [-2.3, s * 2, 6.4], BLANCO_C, 14); M.cil(0.55, 0.15, "x", [-2.45, s * 1.8, 6.4], OSC_C, 10); }); M.caja([0, 0, 8.6], [3, 7, 2.6], { c: "#22262E", br: 0.3 }); return true; }
  if (q.forma === "pilar") { M.caja([0, 0, 0], [5.6, 5.6, 0.4], OSC_C); for (const [l, k] of [["h", 1], ["v", 2]]) { otro(l); M.caja([0, 0, 0], [4.4, 4.4, 6.4], { c: COLOR_C[k][1], br: 0.35 }); for (let i = 0; i < k; i++) M.caja([0, 0, 2 + i * 1.8], [4.5, 4.5, 0.8], BLANCO_C); } return true; }
  if (q.forma === "ladrillo") { M.caja([0, 0, 0], [8, 13, 6.4], { c: "#C4532E", br: 0.1 }); for (const y of [-3.9, 0, 3.9]) M.cil(1.2, 0.06, "z", [0, y, 6.38], { c: "#7a2f18", br: 0 }, 16); return true; }
  if (q.forma === "persona") { M.torno([[0, 0], [2.4, 0], [2.6, 0.6], [1.7, 4.8], [0, 5.2]], 18, "z", [0, 0, 0], { c: "#2E6FCE", br: 0.3 }); M.bola(1.7, [0, 0, 6.5], { c: "#C98A5E", br: 0.2 }); M.torno([[1.78, 0], [1.78, 0.5], [1.2, 1.5], [0, 1.9]], 16, "z", [0, 0, 6.7], { c: "#3a2417", br: 0.2 }); return true; }
  return false;
}
function colocarA(m, c, k, pon, dz) {
  const rob = c.r.rob, a = c.a % PI2, zt = 8.9, id = (q) => `c${k}_${c.cosas.indexOf(q)}`;
  if (rob === "cazaglobos") pon("l", 7.2, 1, zt + 2, -(90 - c.ang.lanza) * G_A); else if (rob === "futbolista") pon("k", 11 + Math.min(1, c.ang.pie / 90) * 3, 0, 2); else if (rob === "velocista") pon("u", 5.4, 0, zt + 2.2, 0, { rz: (a + c.t * (c.ang.turbina ? 9 + c.ang.turbina / 8 : 0)) % PI2 });
  else if (rob === "auto") { const g = Math.max(-40, Math.min(40, c.ang.direccion - 90)) * G_A; for (const [i, s] of [[0, 1], [1, -1]]) pon(String(i), 6.4, s * 6.9, 3.3, c.gi % PI2, { rz: a + g }); }
  else if (rob === "rescatista") { const ab = (1 - Math.min(1, c.ang.garra / 90)) * 2 - (c.lleva.length ? 0.4 : (c.ang.garra / 90) * 1.4); pon("f", 13, ab, 1.8); pon("F", 13, -ab, 1.8); }
  else if (rob === "equilibrista") {
    const p = Math.PI / 2 - c.th, cp = Math.cos(p), sp = Math.sin(p), X = -(EJE_E[0] * cp - EJE_E[1] * sp), Z = 3.3 - (EJE_E[0] * sp + EJE_E[1] * cp), y = c.y + c.oy;
    for (const q of c.partesG || [null]) { const d = q ? dz(q) : 0; m.grupo(q ? `q${k}_${q}` : "r" + k, { x: c.x + X, y, z: Z + (d || 0), rz: 0, ry: -p, ver: d === null ? 0 : 1 }); } const dn = dz("base"), dm = dz("motores"); m.grupo("n_" + k, { x: c.x, y, z: 3.3 + (dn || 0), rz: 0, ry: c.th, ver: dn === null ? 0 : 1 }); [1, -1].forEach((s, i) => m.grupo(`${i}_${k}`, { x: c.x, y: y + s * 7.4, z: 3.3 + (dm || 0), rz: 0, ry: c.gi % PI2, ver: dm === null ? 0 : 1 })); for (const i of [2, 3]) m.grupo(`${i}_${k}`, { ver: 0 });
  }
  for (const q of c.lleva) { const [x, y] = c.punto(rob === "futbolista" ? 14.5 : 17.5); m.grupo(id(q), { x, y: y + c.oy, z: rob === "futbolista" ? 0 : 1, rz: a, ry: 0 }); }
  c.cosas.forEach((q, n) => { const g = `c${k}_${n}`, t = q.e === "tumbada"; if (q.forma === "globo") m.grupo(g + "h", { x: q.x + (t ? 9 : 0), y: q.y + c.oy, z: t ? 3.6 : 8.4, rz: 0, ry: t ? 1.5 : 0, ver: q.e === "roto" ? 0 : 1 }); if (q.forma === "pilar") for (const [l, col] of [["h", 1], ["v", 2]]) m.grupo(g + l, { x: q.x, y: q.y + c.oy, z: t ? 3.2 : 0.4, rz: 0, ry: t ? 1.5 : 0, ver: q.col === col ? 1 : 0 }); });
}
