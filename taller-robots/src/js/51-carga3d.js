"use strict";
/* Dibujo de «Más robots», parte por parte, y de sus mesas. En la competencia lo que no se mueve va junto en el grupo «r{k}»; en Armar cada parte tiene el suyo, «q{k}_{parte}».
   Lo que se mueve: 0 a 3 ruedas · e carro del elevador · p y P dedos · t rodillo · v balde · w chorro · x carga. Cada cosa n lleva «c{k}_{n}». */
const DUENO_C = { 0: "motores", 1: "motores", 2: "motores", 3: "motores", e: "elevador", p: "pinza", P: "pinza", t: "rodillo", v: "balde", w: "bomba", x: "base" };
const OSC_C = { c: "#22262E", br: 0.3 }, AZUL_C = { c: "#2E6FCE", br: 0.4 }, AMA_C = { c: "#F5C518", br: 0.35 }, VERDE_C = { c: "#0B7F8E", br: 0.4 };
const movilesC = (rob) => ({ grua: ["e", "p", "P"], volqueta: ["t", "v"], bombero: ["w"], todoterreno: ["x"], ...MOVIL_O })[rob].concat(ROBOTS_C[rob].inv ? [] : ["0", "1", "2", "3"]);
const radioC = (rob) => (rob === "todoterreno" ? 4.4 : 3.3);
/* ---------- Estilo ---------- */
function aroC(M, tipo, a) {
  const e = OSC_C, cara = (P) => { for (const s of [1, -1]) M.placa(P, [], "xz", [0, s > 0 ? 1.52 : -1.3, 0], 0.22, e); };
  if (tipo === "disco") return cara(circulo(0, 0, a * 0.3, 14)); if (tipo === "estrella") return cara(Array.from({ length: 10 }, (_, i) => { const g = (i / 10) * PI2, q = a * (i % 2 ? 0.38 : 0.88); return [Math.cos(g) * q, Math.sin(g) * q]; }));
  const n = tipo === "flor" ? 5 : 6; for (let i = 0; i < n; i++) { const g = (i / n) * PI2; cara(circulo(Math.cos(g) * a * 0.55, Math.sin(g) * a * 0.55, tipo === "flor" ? a * 0.3 : a * 0.2, tipo === "flor" ? 12 : 4)); }
}
/* Una tira de w × h con el dibujo. pon(contorno) la coloca donde vaya */
function tiraC(tipo, w, h, pon) {
  const rec = (x, y, a, b) => pon([[x, y], [x + a, y], [x + a, y + b], [x, y + b]]), n = Math.round(w / h);
  if (tipo === "franja") rec(0, h * 0.25, w, h * 0.5); else if (tipo === "cuadros") { const q = w / (n * 2); for (let i = 0; i < n * 2; i++) rec(i * q, i % 2 ? 0 : h / 2, q, h / 2); }
  else if (tipo === "puntos") for (let i = 0; i < n; i++) pon(circulo(((i + 0.5) * w) / n, h / 2, h * 0.3, 12)); else if (tipo === "rayas") for (let i = 0; i < n; i++) { const x = (i * w) / n; pon([[x, 0], [x + h * 0.45, 0], [x + h * 0.9, h], [x + h * 0.45, h]]); }
  else if (tipo === "llamas") for (let i = 0; i < 3; i++) pon([[w, (i * h) / 3], [w, ((i + 1) * h) / 3], [w * [0.35, 0.05, 0.35][i], ((i + 0.5) * h) / 3]]); else if (tipo === "rayo") pon([[0, h * 0.35], [w * 0.42, h * 0.1], [w * 0.38, h * 0.45], [w, h * 0.3], [w * 0.55, h * 0.95], [w * 0.6, h * 0.55]]);
}
const SEG_C = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abfgcd"];
/* El número va en un disco a cada costado */
function numeroC(M, num, x0, y0, z) { const dos = (f) => { f(1); f(-1); }, D = String(num).split("").map(Number); dos((s) => { M.cil(2.5, 0.3, "y", [x0, s > 0 ? y0 : -y0 - 0.3, z], { c: "#FFFFFF", br: 0.3 }, 24); D.forEach((d, i) => { const cx = x0 - s * (i - (D.length - 1) / 2) * 1.75, y = s * (y0 + 0.35), T = { a: [0, 1.2, 1], d: [0, -1.2, 1], g: [0, 0, 1], b: [0.5, 0.6, 0], c: [0.5, -0.6, 0], f: [-0.5, 0.6, 0], e: [-0.5, -0.6, 0] }; for (const k of SEG_C[d]) { const [u, v, h] = T[k]; M.caja([cx - s * u, y, z + v - (h ? 0.17 : 0.72)], h ? [1.34, 0.12, 0.34] : [0.34, 0.12, 1.44], { c: "#15171B", sin: true }); } }); }); }
function encimaC(M, E, x, y, m, z) {
  const palo = (h) => M.cil(0.22, h, "z", [x, y, z], ACERO, 8), tela = (c, a, h, w = 6, u = 0) => M.caja([x + m * (0.2 + u + w / 2), y, z + a], [w, 0.18, h], { c, br: 0.2 });
  if (E.arriba === "bandera") { palo(11); tela("#F5C518", 8.6, 2.2); tela("#2E5FBF", 7.5, 1.1); tela("#D7262B", 6.4, 1.1); } else if (E.arriba === "carrera") { palo(11); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) tela((i + j) % 2 ? "#15171B" : "#FFFFFF", 6.8 + j * 1.3, 1.3, 1.3, i * 1.3); }
  else if (E.arriba === "antena") { palo(10); M.bola(0.9, [x, y, z + 10.6], { c: E.adorno, br: 0.5 }); } else if (E.arriba === "sirena") { M.caja([x, y, z], [2, 2, 0.6], OSC_C); M.suelto({ f: "cil", p: [x, y, z + 0.6], t: [1.7, 1.7, 1.8], c: "#E2392C", br: 1, id: M.g + "led", ce: "#ff5a4a", luz: 9 }); }
  else if (E.arriba === "globo") { palo(9); M.torno([[0, 0], [1.4, 1], [2.6, 3], [2.8, 4.4], [2.2, 6], [1, 6.9], [0, 7.1]], 18, "z", [x, y, z + 9], { c: E.adorno, br: 0.8 }); } else if (E.arriba === "helice") { palo(4); for (const g of [0.4, 0.4 + Math.PI / 2]) { const c = Math.cos(g), q = Math.sin(g), P = [[-3.4, -0.5], [3.4, -0.5], [3.4, 0.5], [-3.4, 0.5]].map(([a, b]) => [x + a * c - b * q, y + a * q + b * c]); M.placa(P, [], "xy", [0, 0, z + 4], 0.2, { c: E.adorno, br: 0.4 }); } M.bola(0.6, [x, y, z + 4.4], ORO); }
  else if (E.arriba === "corona") { M.torno([[1.5, 0], [1.9, 0], [2, 1.1], [1.6, 1.1]], 20, "z", [x, y, z], ORO); for (let i = 0; i < 6; i++) { const g = (i / 6) * PI2; M.torno([[0.55, 0], [0.12, 1.3], [0, 1.3]], 8, "z", [x + Math.cos(g) * 1.75, y + Math.sin(g) * 1.75, z + 1], ORO); M.bola(0.3, [x + Math.cos(g) * 1.75, y + Math.sin(g) * 1.75, z + 2.4], { c: "#D7262B", br: 0.8 }); } }
}
function estiloC(M, E, rob, zt) {
  const dos = (f) => { f(1); f(-1); }, ad = { c: E.adorno, br: 0.35, sin: true }; dos((s) => tiraC(E.dibujo, 17, 1.8, (P) => { P = P.map(([x, y]) => [x - 8.6, s * (y + 2.95)]); M.placa(s > 0 ? P : P.reverse(), [], "xy", [0, 0, zt], 0.07, ad); }));
  if (E.luz) M.placa(rectangulo(0, 0, 25, 17, 5), [], "xy", [0, 0, 0.25], 0.08, { c: E.luz, br: 1, a: 0.45, sin: true });
  if (E.num) numeroC(M, E.num, rob === "volqueta" ? -3.4 : 3, 5.1, zt + 1.1);
  /* Encima: en una esquina donde no estorba a ningún mecanismo */
  const v = rob === "volqueta"; encimaC(M, E, v ? 10 : -9.4, 4.1, v ? 1 : -1, zt);
}
/* La cara va sobre los dos «ojos» del sensor de distancia: x y z son su esquina de abajo */
function caraC(M, E, x, z) {
  const dos = (f) => { f(1); f(-1); }, os = { c: "#15171B", br: 0.2 }, ad = { c: E.adorno, br: 0.4 }, yz = (P, u, g, e) => M.placa(area2(P) < 0 ? P.slice().reverse() : P, [], "yz", [x + u, 0, z], g, e);
  if (E.cara === "bravo") dos((s) => yz([[s * 0.35, 1.9], [s * 2.6, 2.9], [s * 2.6, 3.6], [s * 0.35, 2.6]], 0.2, 1.7, os)); else if (E.cara === "triste") dos((s) => yz([[s * 0.35, 2.8], [s * 2.6, 1.9], [s * 2.6, 2.6], [s * 0.35, 3.5]], 0.2, 1.7, os));
  else if (E.cara === "sueno") dos((s) => yz(Array.from({ length: 11 }, (_, i) => [s * 1.4 + Math.cos((i / 10) * Math.PI) * 1.12, 1.25 + Math.sin((i / 10) * Math.PI) * 1.12]), 0.2, 1.5, ad)); else if (E.cara === "orejas") dos((s) => { yz([[s * 0.9, 2.5], [s * 2.6, 2.5], [s * 2.3, 5]], -0.35, 0.5, ad); yz([[s * 1.3, 2.7], [s * 2.3, 2.7], [s * 2.15, 4.2]], 0.16, 0.08, { c: "#E2559A", br: 0.2 }); });
  else if (E.cara === "antenas") dos((s) => { yz([[s * 1.2, 2.4], [s * 1.5, 2.4], [s * 2.7, 6], [s * 2.4, 6]], -0.3, 0.3, os); M.bola(0.55, [x - 0.15, s * 2.6, z + 6.3], ad); }); else if (E.cara === "cuernos") dos((s) => yz([[s * 1.6, 2.4], [s * 2.6, 2.4], [s * 3.3, 3.6], [s * 3.1, 5.2], [s * 2.5, 3.9]], -0.45, 0.7, { c: "#F2E6C8", br: 0.4 }));
  else if (E.cara === "lentes") { dos((s) => yz(redondear([[s * 0.25, 0.3, 0.3], [s * 2.6, 0.3, 0.7], [s * 2.7, 2.3, 0.3], [s * 0.25, 2.3, 0.3]].slice()), 1.5, 0.25, { c: "#15171B", br: 1 })); yz([[-0.5, 1.8], [0.5, 1.8], [0.5, 2.2], [-0.5, 2.2]], 1.5, 0.25, os); }
}
/* gr(parte) dice en qué grupo va lo fijo; mv(clave), en cuál lo que se mueve; hay(parte) si se dibuja */
function dibujaC(M, r, gr, mv, hay) {
  if (r.rob === "libre") return dibujaL(M, r, gr, mv, hay); if (ROBOTS_C[r.rob].inv) return dibujaI(M, r, gr, mv, hay);
  const rob = r.rob, pinta = { c: r.color, br: 0.35 }, dos = (f) => { f(1); f(-1); }, E = limpiaE(r.est), NAR_C = { c: E.mec, br: 0.4 }, ARO = { c: E.aro, br: 0.35 }, R = radioC(rob), z0 = R + 1.2, zt = z0 + 4.4, parte = (p, f) => { if (hay(p)) { M.g = gr(p); f(); } }, mueve = (k, f) => { if (movilesC(rob).includes(k) && hay(DUENO_C[k])) { M.g = mv(k); f(); } };
  const equi = rob === "equilibrista", rec = redondear([[10.6, 5, 1.6], [-10.4, 5, 1.6], [-10.4, -5, 1.6], [10.6, -5, 1.6]]);
  parte("base", () => { M.placa(rec, [], "xy", [0, 0, z0], 0.6, pinta); M.placa(rec, [ranura(-7, 0, -9, 0, 1.2, 1)], "xy", [0, 0, zt - 0.5], 0.5, pinta); for (const x of [8.6, -8.8]) dos((s) => M.cil(0.35, 3.4, "z", [x, s * 3.9, z0 + 0.6], ORO, 8)); estiloC(M, equi ? { ...E, arriba: "nada", num: 0, luz: "" } : E, rob, zt); });
  if (!equi) parte("motores", () => { for (const x of [6.4, -6.4]) dos((s) => { M.caja([x - 1, s * 4.2, R - 1.1], [6, 1.9, 2.2], AMA_C); M.cil(0.95, 2.2, "x", [x - 5.6, s * 4.2, R], ACERO, 12); }); });
  for (let i = 0; i < (equi ? 2 : 4); i++) mueve(String(i), () => { const a = R * 0.62; M.torno([[a, -1.25], [R - 0.1, -1.25], [R, -1], [R, 1], [R - 0.1, 1.25], [a, 1.25]], 24, "y", [0, 0, 0], GOMA, 0.05); M.torno([[0, 1.1], [a, 1.1], [a, 1.3]], 18, "y", [0, 0, 0], ARO); M.torno([[a, -1.3], [a, -1.1], [0, -1.1]], 18, "y", [0, 0, 0], ARO); aroC(M, E.aros, a); });
  parte("bateria", () => { const z = z0 + 0.6, x = -1; M.caja([x, 0, z], [8, 4.6, 0.5], OSC_C); dos((s) => { M.cil(1.05, 7.2, "x", [x - 3.6, s * 1.15, z + 1.6], { c: "#3B7DD8", br: 0.6 }, 14); M.caja([x + s * 3.9, 0, z], [0.3, 4.6, 2], OSC_C); }); });
  parte("arduino", () => { const x = rob === "volqueta" ? 3 : rob === "brazo" ? -6.6 : -3.4, z = zt; M.caja([x, 0, z + 0.4], [7, 5.4, 0.3], VERDE_C); M.caja([x + 0.6, -0.8, z + 0.7], [3.4, 1, 0.5], OSC_C); M.caja([x - 3, 1.4, z + 0.7], [1.6, 1.5, 1.1], ACERO); dos((s) => M.caja([x + 0.4, s * 2.4, z + 0.7], [5.4, 0.45, 0.8], OSC_C)); M.suelto({ f: "cil", p: [x + 2.8, 1.2, z + 0.7], t: [0.6, 0.6, 0.4], c: "#1d5c2c", id: M.g + "led", ce: "#35ff6d", luz: 5 }); });
  parte("linea", () => { const x = 9.4; M.caja([x, 0, z0 - 0.4], [1.8, 7, 0.35], AZUL_C); if ((ROBOTS_C[rob].sen || []).includes("cen")) { M.caja([x, 0, z0 - 1.6], [1.4, 1.2, 1.3], OSC_C); M.cil(0.3, 0.25, "z", [x - 0.3, 0, z0 - 1.8], { c: "#cfe1fb", br: 1 }, 8); } dos((s) => { M.caja([x, s * 2, z0 - 1.6], [1.4, 1.2, 1.3], OSC_C); M.cil(0.3, 0.25, "z", [x - 0.3, s * 2, z0 - 1.8], { c: "#cfe1fb", br: 1 }, 8); }); });
  parte("dist", () => { const alto = rob === "grua" || rob === "volqueta" ? zt : z0 + 0.8, x = rob === "volqueta" ? 9.6 : rob === "grua" ? 9 : 10.7, z = rob === "grua" ? zt + 1.4 : alto; M.caja([x, 0, z], [0.35, 5.2, 2.5], AZUL_C); dos((s) => { M.cil(0.98, 1.3, "x", [x + 0.15, s * 1.4, z + 1.25], ACERO, 14); M.cil(0.75, 0.1, "x", [x + 1.42, s * 1.4, z + 1.25], OSC_C, 12); }); if (rob === "grua") M.caja([x - 0.3, 0, zt], [0.8, 2, 1.5], OSC_C); caraC(M, E, x + 0.15, z); });
  if (rob === "todoterreno" || (esBajo(rob) && !equi && !ROBOTS_C[rob].partes.includes("dist"))) parte("base", () => { const x = 10.5, z = z0 + 0.8; M.caja([x, 0, z], [0.4, 5.4, 2.7], OSC_C); dos((s) => { M.cil(1, 0.3, "x", [x + 0.2, s * 1.35, z + 1.35], { c: "#FFFFFF", br: 0.6 }, 16); M.cil(0.5, 0.12, "x", [x + 0.5, s * 1.25, z + 1.3], { c: "#15171B", br: 0.8 }, 12); }); caraC(M, E, x - 0.4, z); });
  if (ROBOTS_C[rob].atl) return dibujaA(M, r, { parte, mueve, zt, z0, NAR_C, E }); if (esBajo(rob)) return dibujaO(M, r, { parte, mueve, gr, mv, hay, zt, z0, NAR_C, luz: `luz${mv("").slice(1)}_` });
  /* Grúa */
  parte("elevador", () => { dos((s) => { M.caja([11.6, s * 3.7, 2], [1.1, 1.1, 34], ACERO); M.caja([10.6, s * 3.7, z0], [2.4, 1.5, 0.6], OSC_C); M.caja([10.6, s * 3.7, zt - 0.5], [2.4, 1.5, 0.6], OSC_C); }); M.caja([11.6, 0, 35.6], [1.8, 9.2, 1.2], NAR_C); M.caja([11.6, 0, 36.8], [2, 2, 2.2], AMA_C); M.cil(0.42, 33, "z", [11.6, 0, 2.6], ORO, 8); M.caja([11.6, 0, 1.6], [2, 9.2, 1], OSC_C); });
  mueve("e", () => { M.caja([12.7, 0, 3], [1.6, 9.4, 3], NAR_C); });
  if (rob === "grua") { const c = "color"; if (hay(c) && hay("elevador")) { M.g = gr(c) === gr("base") ? mv("e") : gr(c); M.caja([13.6, 0, 6], [2, 2.6, 1.8], AZUL_C); M.cil(0.65, 0.4, "x", [14.6, 0, 6.9], { c: "#FFFFFF", br: 1 }, 12); } }
  for (const [g, s] of [["p", 1], ["P", -1]]) mueve(g, () => { M.caja([14.2, s * 3.9, 3.2], [1.8, 1.8, 2.2], OSC_C); const f = [[14, 3.5, 0.3], [23, 3.5, 0.3], [23.4, 4.5, 0.5], [16, 5.1, 0.8], [14, 4.8, 0.3]].map(([x, y, q]) => [x, s * y, q]); M.placa(redondear(s > 0 ? f : f.slice().reverse()), [], "xy", [0, 0, 3.4], 2, NAR_C); M.caja([20, s * 3.36, 3.4], [5, 0.3, 2], GOMA); });
  /* Volqueta */
  parte("rodillo", () => { dos((s) => M.caja([15, s * 6.3, 3.4], [9.4, 0.7, 4.8], NAR_C)); M.caja([11, 0, 7.2], [1, 12, 1], NAR_C); });
  mueve("t", () => { M.cil(1, 11.6, "y", [0, -5.8, 0], OSC_C, 12); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI2; M.caja([Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7 - 0.35], [0.9, 11.2, 0.7], AMA_C); } });
  parte("balde", () => { dos((s) => { M.caja([-9.4, s * 4.4, zt], [1.2, 0.9, 5], OSC_C); M.caja([7.4, s * 4.4, zt], [0.9, 0.9, 5], OSC_C); }); M.caja([-6.4, 0, zt], [2.4, 1.4, 2.4], AZUL_C); });
  mueve("v", () => { M.caja([9, 0, 0], [19, 11, 0.5], NAR_C); dos((s) => M.caja([9, s * 5.4, 0.5], [19, 0.5, 4.6], NAR_C)); M.caja([18.3, 0, 0.5], [0.5, 11, 6], NAR_C); dos((s) => M.caja([9, s * 5.4, 5.1], [19.4, 0.8, 0.5], OSC_C)); });
  if (rob === "volqueta") parte("color", () => { M.caja([13, 0, 8.4], [4, 1, 0.6], OSC_C); M.caja([15.2, 0, 7.6], [1.8, 2.6, 2.2], AZUL_C); M.cil(0.65, 0.4, "x", [16.1, 0, 8.7], { c: "#FFFFFF", br: 1 }, 12); });
  /* Bombero */
  parte("bomba", () => { M.cil(3, 7.4, "x", [-9.6, 0, zt + 5.2], { c: "#E9EEF3", br: 0.6 }, 22); for (const x of [-8.6, -4.2]) M.torno([[3.02, 0], [3.15, 0.05], [3.15, 0.75], [3.02, 0.8]], 22, "x", [x, 0, zt + 5.2], AZUL_C); M.caja([-6, 0, zt], [6, 3.6, 2.6], OSC_C); M.caja([2.6, 0, zt + 1.4], [2.4, 2.4, 2.6], AMA_C); M.suelto({ f: "cable", p: [0, 0, 0], t: [1, 1, 1], r: 1.1, c: "#D8423A", pts: [[-2.4, 0, zt + 5.2], [1, 0, zt + 7.4], [5, 0, zt + 7.2], [8, 0, zt + 5.4]] }); M.cil(0.85, 5, "x", [7, 0, zt + 5.2], ORO, 12); M.caja([7.6, 0, zt], [1.4, 1.4, 4.6], OSC_C); });
  mueve("w", () => { for (let i = 0; i < 9; i++) M.cil(0.35 + i * 0.09, 1.7, "x", [i * 1.55, 0, -0.05 * i * i], { c: i % 2 ? "#7CC4F5" : "#BFE3FB", br: 0.9, sin: true }, 8); });
  parte("llama", () => { M.caja([9.7, 3.6, zt], [0.8, 0.8, 2.6], OSC_C); M.caja([9.9, 3.6, zt + 2.6], [1.8, 2.2, 1.8], { c: "#7A3FC2", br: 0.4 }); M.cil(0.6, 1, "x", [10.8, 3.6, zt + 3.5], { c: "#15171B", br: 1 }, 12); });
  /* Todoterreno */
  parte("caja", () => { M.caja([5.4, 0, z0 + 0.6], [5, 4.4, 2.8], { c: "#8a97a6", br: 0.6 }); for (const [y, q, n] of [[2.5, 1.7, 14], [-2.9, 1.1, 10]]) M.placa(engrane(q, n), [circulo(0, 0, 0.3, 8)], "xz", [6.4, y + 0.4, z0 + 2], 0.5, ORO); M.caja([4.4, 0, zt], [0.6, 0.6, 3], ACERO); M.bola(0.8, [4.4, 0, zt + 3.4], NAR_C); });
  parte("inclina", () => { M.caja([7.8, 0, zt + 0.3], [2.6, 3, 0.35], { c: "#7A3FC2", br: 0.4 }); M.caja([7.8, 0, zt + 0.65], [1.1, 1.1, 0.4], OSC_C); });
  mueve("x", () => { M.caja([-6.4, 0, zt + 1.4], [6.4, 7.6, 0.5], OSC_C); dos((s) => { M.caja([-6.4, s * 1.9, zt + 1.9], [4.8, 3.2, 3.2], { c: "#D9B07A", br: 0.12, tex: "madera" }); M.caja([-6.4, s * 1.9, zt + 1.95], [0.8, 3.3, 3.25], NAR_C); }); });
}
/* Cada color lleva además su número de franjas: 1 rojo, 2 verde, 3 azul. Así no depende solo del color */
function cosaC(M, q, id) {
  if (q.forma === "casa") { const s = q.y > 0 ? 1 : -1; M.caja([0, 0, 0], [10, 7, 6.4], { c: "#FBE7C6", br: 0.15 }); M.placa([[-6, 6.4], [6, 6.4], [0, 11.4]], [], "xz", [0, 4, 0], 8, { c: "#4d6079", br: 0.2 }); M.caja([0, -s * 3.5, 0], [2.4, 0.3, 4], { c: "#8A5A2E" }); dos2((k) => M.caja([k * 3.1, -s * 3.5, 2.6], [1.8, 0.3, 1.8], { c: q.fuego ? "#FFB020" : "#9CCBEA" }));
    if (q.fuego) { M.g = id + "f"; for (const [x, y, k, c] of [[-2.8, 0, 1, "#FF6A00"], [2.6, 0.6, 0.9, "#FF6A00"], [0, -0.4, 1.35, "#FF3B1F"], [0, -s * 1.6, 0.9, "#FFD23F"], [-1.6, -s * 1.8, 0.6, "#FFD23F"]]) M.torno([[0, 0], [1.7 * k, 1.2 * k], [1.5 * k, 2.6 * k], [0.5 * k, 5 * k], [0, 6.4 * k]], 9, "z", [x, y, 6.6], { c, br: 1, sin: true }); } return; }
  const e = { c: COLOR_C[q.col][1], br: q.forma === "lata" ? 0.6 : 0.3 }, F = Array.from({ length: q.col }, (_, i) => (i - (q.col - 1) / 2) * 1.7);
  if (q.forma === "lata") { M.cil(3.2, 9, "z", [0, 0, 0], e, 20); M.cil(3, 0.35, "z", [0, 0, 8.9], ACERO, 20); for (const f of F) M.torno([[3.21, 0], [3.28, 0.05], [3.28, 0.75], [3.21, 0.8]], 20, "z", [0, 0, 4.1 + f], { c: "#FFFFFF", br: 0.3 }); }
  else { M.caja([0, 0, 0], [6.2, 6.2, 6.2], e); for (const f of F) M.caja([f, 0, 6.15], [0.8, 4.6, 0.12], { c: "#FFFFFF", br: 0.3 }); for (const f of F) dos2((s) => M.caja([f, s * 3.1, 1], [0.8, 0.14, 4.2], { c: "#FFFFFF", br: 0.3 })); }
}
const dos2 = (f) => { f(1); f(-1); };
function escenaCarga(L) {
  const O = baseCorte(-9), grupos = {}, M = new Modelo(false), [W, H] = mesaC(L[0].pr), dos = L.length > 1; M.g = undefined;
  L.forEach((c, k) => {
    M.d = [0, c.oy, 0]; M.caja([0, 0, -4], [W, H, 4], { c: "#F7F7F4", br: 0.15 }); const F = c.pr.filas, raya = { c: "#15171B", br: 0, sin: true }, marco = { c: dos ? c.r.color : "#C99B5F", br: 0.3 };
    dos2((s) => { M.caja([0, s * (H / 2 + 1), -4], [W + 4, 2, 6], marco); M.caja([s * (W / 2 + 1), 0, -4], [2, H, 6], marco); });
    /* Cuestas: una cuña con su raya encima */
    if (!c.pr.lib) for (const l of c.lomas) { const T = [[l.x - l.w, 0], [l.x, l.h], [l.x + l.w, 0]]; M.placa(T, [], "xz", [0, 13, 0], 26, { c: "#9aa7b5", br: 0.15 }, "#7d8b9b"); M.placa([[l.x - l.w, 0.02], [l.x, l.h + 0.12], [l.x + l.w, 0.02]], [], "xz", [0, 1, 0], 2, raya, "#15171B"); dos2((s) => { for (const q of [0.3, 0.6]) for (const m of [1, -1]) M.placa([[l.x + m * l.w * q - 0.5, l.h * (1 - q) - 0.6], [l.x + m * l.w * q + 0.5, l.h * (1 - q) - 0.6], [l.x + m * l.w * q + 0.5, l.h * (1 - q) + 0.35], [l.x + m * l.w * q - 0.5, l.h * (1 - q) + 0.35]], [], "xz", [0, s * 7 + 4, 0], 8, { c: "#FFFFFF", br: 0.1, sin: true }); }); }
    if (c.pr.lib) mesaL(M, c, raya, k, grupos); else if (c.pr.inv) mesaI(M, c, dos); else if (c.pr.atl) mesaA(M, c, raya); else if (c.bajo) circuitoC(M, c, raya); else for (const y of F) M.caja([0, y, 0], [122, 2, 0.08], raya); if (!c.bajo && F.length > 1) for (const x of COLS_C) M.caja([x, 0, 0], [2, 62, 0.07], raya);
    if (!c.bajo) { const aros = [[-60, "#FF9130", "#FFE8D0"], ...(c.ida >= 0 ? [[60, "#1f7a4d", "#CDEBD8"]] : [])]; for (const [x, a, b] of aros) { for (const [q, col, z] of [[14, a, 0.02], [12.6, b, 0.04]]) M.cil(q, 0.04, "z", [x, 0, z], { c: col, br: 0.1, sin: true }, 32); M.caja([x, 0, 0.09], [28, 2, 0.05], raya); } }
    if (!c.bajo && F.length > 1) for (const q of c.pr.id === "c_fuego" ? c.cosas : COLS_C.map((x) => ({ x, y: 30 + AGARRE }))) dos2((s) => { const a = c.pr.id === "c_fuego" ? 6.6 : 5.4; M.caja([q.x + s * a, q.y, 0], [0.5, a * 2 + 0.5, 0.06], { c: "#5D6C80", sin: true }); M.caja([q.x, q.y + s * a, 0], [a * 2 + 0.5, 0.5, 0.06], { c: "#5D6C80", sin: true }); });
    if (!c.pr.atl && !c.pr.inv) for (const z of c.zonas) {
      const co = Math.cos(z.a), s = Math.sin(z.a), P = (u, v, h) => [z.x + co * u - s * v, z.y + s * u + co * v, h], T = (a, b, h) => (Math.abs(co) > 0.5 ? [a, b, h] : [b, a, h]);
      if (z.repisa) { const m = { c: "#D9B07A", br: 0.12, tex: "madera" }, g = { c: "#4d6079", br: 0.4 }; for (const u of [-7, 7]) for (const v of [-15.6, 15.6]) M.caja(P(u, v, 0), T(1.2, 1.2, 35), g); for (const [n, col] of [[1, 2], [2, 3]]) { M.caja(P(0, 0, ALTO_C[n] - 1), T(16, 32, 1), m); M.caja(P(-8.1, 0, ALTO_C[n] - 2.2), T(0.5, 32, 2.4), { c: COLOR_C[col][1], br: 0.3 }); for (let i = 0; i < col; i++) M.caja(P(-8.4, (i - (col - 1) / 2) * 2, ALTO_C[n] - 1.9), T(0.2, 0.9, 1.8), { c: "#FFFFFF" }); } M.caja(P(7.4, 0, 34), T(1, 32, 1.2), g); }
      else { const col = z.col ? COLOR_C[z.col][1] : "#FF9130", e = { c: col, br: 0.3 }; M.caja(P(0, 0, 0), T(18, 25, 0.5), e); for (const v of [-12.4, 12.4]) M.caja(P(0, v, 0), T(18, 0.9, 5), e); M.caja(P(8.6, 0, 0), T(0.9, 25, 5), e); for (let i = 0; i < z.col; i++) M.caja(P(-7.6, (i - (z.col - 1) / 2) * 2.4, 0.5), T(1.8, 1, 0.1), { c: "#FFFFFF" }); }
    }
    M.d = [0, 0, 0]; c.cosas.forEach((q, n) => { const id = `c${k}_${n}`; M.g = id; grupos[id] = [0, 0, 0]; if (q.fuego) grupos[id + "f"] = [0, 0, 0]; if (!cosaO(M, q, id, grupos) && !cosaA(M, q, id, grupos) && !cosaI(M, q) && !cosaL(M, q)) cosaC(M, q, id); });
    grupos["r" + k] = [0, 0, 0]; for (const g of movilesC(c.r.rob)) grupos[g + "_" + k] = [0, 0, 0]; dibujaC(M, c.r, () => "r" + k, (g) => g + "_" + k, (p) => (c.R.lib ? partesL(c.arm).includes(p) : c.tiene.has(p))); M.g = undefined;
  });
  O.push(...M.objetos()); return { tam: [W, dos ? H * 2 + 12 : H], camara: { yaw: dos && L[0].pr.id === "i_arbol" ? -Math.PI / 2 + 0.4 : -Math.PI / 2, pitch: L[0].pr.inv ? 0.62 : dos ? 1 : 0.92, dist: L[0].pr.id === "i_arbol" ? 200 : 230, centro: [0, dos ? -6 : L[0].pr.inv ? 0 : L[0].bajo ? -16 : -4, L[0].pr.inv ? 16 : 0] }, objetos: O, grupos, tope: 480, ...(L[0].pr.lib ? { camara: { yaw: -Math.PI / 2, pitch: 0.95, dist: 300, centro: [0, dos ? -6 : 0, 0] } } : {}) };
}
/* Pone lo que se mueve. En Armar, dz(parte) levanta la parte que está cayendo a su lugar (null: todavía no está) */
function colocarCarga(m, c, k, dz = () => 0) {
  if (c.R.lib) return colocarL(m, c, k, dz); if (c.R.inv) return colocarI(m, c, k, dz);
  const rob = c.r.rob, y0 = c.oy, a = c.a % PI2, ca = Math.cos(a), sa = Math.sin(a), B = c.h || 0, cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  const pon = (g, u, v, w, ry = 0, o = {}) => { const id = g + "_" + k, d = dz(DUENO_C[g]), x = u * cp - w * sp, z = u * sp + w * cp; if (d === null) return m.grupo(id, { ver: 0 }); m.grupo(id, { x: c.x + ca * x - sa * v, y: c.y + y0 + sa * x + ca * v, z: B + z + d, rz: a, ry: ry - c.pitch, ver: 1, ...o }); };
  for (const p of c.partesG || [null]) { const d = p ? dz(p) : 0, id = p ? `q${k}_${p}` : "r" + k; m.grupo(id, { x: c.x, y: c.y + y0, z: B + (d || 0), rz: a, ry: -c.pitch, ver: d === null ? 0 : 1 }); } if (c.partesG && rob === "grua" && dz("color") !== null) m.grupo(`q${k}_color`, { z: c.alto + dz("color") });
  const R = radioC(rob); [[6.4, 1], [6.4, -1], [-6.4, 1], [-6.4, -1]].forEach(([x, s], i) => pon(String(i), x, s * 6.7, R, ((s > 0 ? c.gi : c.gd) * 3.3) / R % PI2));
  if (c.pr.atl) colocarA(m, c, k, pon, dz); else if (c.bajo) colocarO(m, c, k, pon, dz); else if (rob === "grua") { const g = c.abre * 2.4 + (c.lleva.length ? 0 : -0.6 * (1 - c.abre)); pon("e", 0, 0, c.alto); pon("p", 0, g, c.alto); pon("P", 0, -g, c.alto); }
  else if (rob === "volqueta") { pon("t", 17, 0, 7.8, c.rod % PI2); pon("v", -9.6, 0, 13.9, -c.vuelco * 0.85); }
  else if (rob === "bombero") pon("w", 12, 0, R + 10.8, 0, { ver: c.chorro > 0.12 ? 1 : 0, esc: 0.35 + c.chorro * 0.65 }); else if (rob === "todoterreno") pon("x", 0, 0, 0, 0, { esc: c.botadas > 2 ? 0.01 : 1 });
  c.cosas.forEach((q, n) => {
    const i = c.lleva.indexOf(q), id = `c${k}_${n}`, t = q.e === "tumbada"; if (q.fuego) { const f = 0.88 + 0.16 * Math.sin(c.t * 17 + n * 2); m.grupo(id + "f", { x: q.x, y: q.y + y0, z: 6.6 * (1 - f), ez: f, ver: q.e === "piso" ? 1 : 0 }); }
    if (i < 0) return m.grupo(id, { x: q.x, y: q.y + y0, z: t ? 3.2 : q.z, rz: q.a || 0, ry: t ? 1.5 : 0 });
    if (c.bajo) return; if (rob === "grua") m.grupo(id, { x: c.x + ca * AGARRE, y: c.y + y0 + sa * AGARRE, z: c.alto + (c.alto ? 0.5 : 0), rz: a, ry: 0 }); else { const w = c.vuelco * 0.85, u = 14.6 - i * 6.3, e = u * Math.cos(w) - 0.6 * Math.sin(w) - 9.6; m.grupo(id, { x: c.x + ca * e, y: c.y + y0 + sa * e, z: 13.9 + u * Math.sin(w) + 0.6 * Math.cos(w), rz: a, ry: -w }); }
  });
  m.encender((c.partesG ? `q${k}_arduino` : "r" + k) + "led", c.tiene.has("bateria") && c.tiene.has("arduino") ? 1 : 0);
}
const camaraI = (r) => ({ garza: { yaw: 0.75, pitch: 0.3, dist: 95, centro: [0, 0, 18] }, pulpo: { yaw: -0.9, pitch: 0.32, dist: 140, centro: [0, 0, 26] }, submarino: { yaw: -0.8, pitch: 0.3, dist: 76, centro: [0, 0, 14] }, koala: { yaw: -1.15, pitch: 0.26, dist: 72, centro: [0, 0, 12] } })[r];
/* Armar: el robot en la base de corte, cada parte en su grupo, y lo que siente cada sensor dibujado como un haz */
function escenaArmar(c) {
  const O = baseCorte(0, 10, 14), grupos = {}, M = new Modelo(true); for (const p of c.R.partes) grupos["q0_" + p] = [0, 0, 0]; for (const g of movilesC(c.r.rob)) grupos[g + "_0"] = [0, 0, 0]; M.g = undefined; if (!c.R.inv) M.caja([6, 0, 0.12], [44, 2, 0.06], { c: "#15171B", br: 0, sin: true });
  dibujaC(M, c.r, (p) => "q0_" + p, (g) => g + "_0", (p) => c.R.partes.includes(p));
  if (c.R.inv) { O.push(...M.objetos()); return { tam: [90, 70], camara: camaraI(c.r.rob), objetos: O, grupos }; }
  const haz = (p, x, z, largo, an, col) => { M.g = "h_" + p; grupos[M.g] = [0, 0, 0]; M.placa([[x, -0.4], [x + largo, -an], [x + largo, an], [x, 0.4]], [], "xy", [0, 0, z], 0.12, { c: col, br: 1, a: 0.45, sin: true }); }, R = radioC(c.r.rob); haz("dist", 12, R + 4, 26, 7, "#7CE0B0"); haz("color", 15, 6.8, 9, 3.4, "#FFFFFF"); haz("llama", 12, R + 9, 24, 8, "#FF9130"); if (c.R.partes.includes("lado")) { M.g = "h_lado"; grupos.h_lado = [0, 0, 0]; M.placa([[-0.4, -7.4], [-7, -30], [7, -30], [0.4, -7.4]], [], "xy", [0, 0, R + 3.9], 0.12, { c: "#7CE0B0", br: 1, a: 0.45, sin: true }); } M.g = "h_linea"; grupos.h_linea = [0, 0, 0]; dos2((s) => M.torno([[0.3, 2.6], [1.5, 0]].reverse(), 12, "z", [9.4, s * 2, 0.2], { c: "#7CB8FF", br: 1, a: 0.5, sin: true }));
  O.push(...M.objetos()); return { tam: [90, 70], camara: { yaw: 0.75, pitch: 0.45, dist: c.r.rob === "grua" || c.r.rob === "brazo" ? 88 : c.r.rob === "jardinero" ? 82 : 70, centro: [4, 0, c.r.rob === "grua" || c.r.rob === "brazo" ? 13 : 7] }, objetos: O, grupos };
}
