"use strict";
/* Dibujo de «Más robots», parte por parte, y de sus mesas. En la competencia lo que no se mueve va junto en el grupo «r{k}»; en Armar cada parte tiene el suyo, «q{k}_{parte}».
   Lo que se mueve: 0 a 3 ruedas · e carro del elevador · p y P dedos · t rodillo · v balde · w chorro · x carga · L0 a L5 patas. Cada cosa n lleva «c{k}_{n}». */
const DUENO_C = { 0: "motores", 1: "motores", 2: "motores", 3: "motores", e: "elevador", p: "pinza", P: "pinza", t: "rodillo", v: "balde", w: "bomba", x: "base", ...Object.fromEntries([0, 1, 2, 3, 4, 5].flatMap((i) => [["H" + i, "caderas"], ["L" + i, "rodillas"]])) };
const OSC_C = { c: "#22262E", br: 0.3 }, NAR_C = { c: "#FF9130", br: 0.4 }, AZUL_C = { c: "#2E6FCE", br: 0.4 }, AMA_C = { c: "#F5C518", br: 0.35 }, VERDE_C = { c: "#0B7F8E", br: 0.4 };
const PATAS_C = [[7, 1], [0, 1], [-7, 1], [7, -1], [0, -1], [-7, -1]], ZP = 9.6; /* patas: dónde nace cada una; ZP: alto de la cadera */
const movilesC = (rob) => ({ grua: ["e", "p", "P"], volqueta: ["t", "v"], bombero: ["w"], todoterreno: ["x"], arana: [] })[rob].concat(rob === "arana" ? [0, 1, 2, 3, 4, 5].flatMap((i) => ["H" + i, "L" + i]) : ["0", "1", "2", "3"]);
const radioC = (rob) => (rob === "todoterreno" ? 4.4 : 3.3);
/* gr(parte) dice en qué grupo va lo fijo; mv(clave), en cuál lo que se mueve; hay(parte) si se dibuja */
function dibujaC(M, r, gr, mv, hay) {
  const rob = r.rob, pinta = { c: r.color, br: 0.35 }, dos = (f) => { f(1); f(-1); }, ara = rob === "arana", R = radioC(rob), z0 = ara ? ZP - 0.6 : R + 1.2, zt = ara ? z0 + 1 : z0 + 4.4, parte = (p, f) => { if (hay(p)) { M.g = gr(p); f(); } }, mueve = (k, f) => { if (movilesC(rob).includes(k) && hay(DUENO_C[k])) { M.g = mv(k); f(); } };
  const oct = redondear([[10.4, 3.4, 0.6], [6.4, 6.4, 0.8], [-6.4, 6.4, 0.8], [-10.4, 3.4, 0.6], [-10.4, -3.4, 0.6], [-6.4, -6.4, 0.8], [6.4, -6.4, 0.8], [10.4, -3.4, 0.6]]), rec = redondear([[10.6, 5, 1.6], [-10.4, 5, 1.6], [-10.4, -5, 1.6], [10.6, -5, 1.6]]);
  parte("base", () => { M.placa(ara ? oct : rec, [], "xy", [0, 0, z0], 0.6, pinta); if (!ara) { M.placa(rec, [ranura(-7, 0, -9, 0, 1.2, 1)], "xy", [0, 0, zt - 0.5], 0.5, pinta); for (const x of [8.6, -8.8]) dos((s) => M.cil(0.35, 3.4, "z", [x, s * 3.9, z0 + 0.6], ORO, 8)); } else dos((s) => M.caja([s * 5, 0, z0 + 0.6], [0.8, 8, 0.4], OSC_C)); });
  parte("motores", () => { for (const x of [6.4, -6.4]) dos((s) => { M.caja([x - 1, s * 4.2, R - 1.1], [6, 1.9, 2.2], AMA_C); M.cil(0.95, 2.2, "x", [x - 5.6, s * 4.2, R], ACERO, 12); }); });
  for (let i = 0; i < 4; i++) mueve(String(i), () => { const a = R * 0.62; M.torno([[a, -1.25], [R - 0.1, -1.25], [R, -1], [R, 1], [R - 0.1, 1.25], [a, 1.25]], 24, "y", [0, 0, 0], GOMA, 0.05); M.torno([[0, 1.1], [a, 1.1], [a, 1.3]], 18, "y", [0, 0, 0], rob === "todoterreno" ? NAR_C : AMA_C); M.torno([[a, -1.3], [a, -1.1], [0, -1.1]], 18, "y", [0, 0, 0], rob === "todoterreno" ? NAR_C : AMA_C); for (const g of [0, 1, 2]) { const c = (g * Math.PI) / 3; dos((s) => dos((q) => M.caja([Math.cos(c) * a * 0.55 * q, s * 1.35, Math.sin(c) * a * 0.55 * q - 0.3], [0.7, 0.2, 0.7], OSC_C))); } });
  parte("bateria", () => { const z = ara ? zt - 0.4 : z0 + 0.6, x = ara ? -5.2 : -1; M.caja([x, 0, z], ara ? [6, 5, 0.5] : [8, 4.6, 0.5], OSC_C); dos((s) => { M.cil(1.05, ara ? 5.4 : 7.2, "x", [x - (ara ? 2.7 : 3.6), s * 1.15, z + 1.6], { c: ara ? "#23A455" : "#3B7DD8", br: 0.6 }, 14); M.caja([x + s * (ara ? 2.9 : 3.9), 0, z], [0.3, 4.6, 2], OSC_C); }); });
  parte("arduino", () => { const x = ara ? 2.6 : rob === "volqueta" ? 3 : -3.4, z = zt; M.caja([x, 0, z + 0.4], [7, 5.4, 0.3], VERDE_C); M.caja([x + 0.6, -0.8, z + 0.7], [3.4, 1, 0.5], OSC_C); M.caja([x - 3, 1.4, z + 0.7], [1.6, 1.5, 1.1], ACERO); dos((s) => M.caja([x + 0.4, s * 2.4, z + 0.7], [5.4, 0.45, 0.8], OSC_C)); M.suelto({ f: "cil", p: [x + 2.8, 1.2, z + 0.7], t: [0.6, 0.6, 0.4], c: "#1d5c2c", id: M.g + "led", ce: "#35ff6d", luz: 5 }); });
  parte("linea", () => { const x = 9.4; M.caja([x, 0, z0 - 0.4], [1.8, 7, 0.35], AZUL_C); dos((s) => { M.caja([x, s * 2, z0 - 1.6], [1.4, 1.2, 1.3], OSC_C); M.cil(0.3, 0.25, "z", [x - 0.3, s * 2, z0 - 1.8], { c: "#cfe1fb", br: 1 }, 8); }); });
  parte("dist", () => { const alto = rob === "grua" || rob === "volqueta" ? zt : z0 + 0.8, x = rob === "volqueta" ? 9.6 : rob === "grua" ? 9 : 10.7, z = rob === "grua" ? zt + 1.4 : alto; M.caja([x, 0, z], [0.35, 5.2, 2.5], AZUL_C); dos((s) => { M.cil(0.98, 1.3, "x", [x + 0.15, s * 1.4, z + 1.25], ACERO, 14); M.cil(0.75, 0.1, "x", [x + 1.42, s * 1.4, z + 1.25], OSC_C, 12); }); if (rob === "grua") M.caja([x - 0.3, 0, zt], [0.8, 2, 1.5], OSC_C); });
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
  /* Araña: cada pata nace en su cadera y se dibuja hacia afuera (x), con el origen en el piso */
  if (ara) for (let i = 0; i < 6; i++) { mueve("H" + i, () => { M.caja([0.6, 0, ZP - 1], [2.6, 2.2, 3], OSC_C); M.caja([1, 0, ZP + 2], [2.8, 2.6, 0.4], AZUL_C); M.caja([2.5, 0, ZP - 1.2], [0.4, 2.6, 3.4], AZUL_C); });
    mueve("L" + i, () => { M.caja([4, 0, ZP - 0.7], [2.6, 2, 2.4], OSC_C); const m = { c: "#D9B07A", br: 0.12, tex: "madera" }; M.placa([[3.4, ZP - 0.3], [10, ZP + 3.8], [10.5, ZP + 5], [9.3, ZP + 5], [3.2, ZP + 1.2]], [], "xz", [0, 0.5, 0], 1, m); M.placa([[9.4, ZP + 5], [10.8, ZP + 4.8], [12.6, 0.6], [11.8, 0.6]], [], "xz", [0, 0.45, 0], 0.9, m); M.bola(0.7, [12.2, 0, 0.7], AMA_C); }); }
}
/* Cada color lleva además su número de franjas: 1 rojo, 2 verde, 3 azul. Así no depende solo del color */
function cosaC(M, q, id) {
  if (q.forma === "casa") { const s = q.y > 0 ? 1 : -1; M.caja([0, 0, 0], [10, 7, 6.4], { c: "#FBE7C6", br: 0.15 }); M.placa([[-6, 6.4], [6, 6.4], [0, 11.4]], [], "xz", [0, 4, 0], 8, { c: "#4d6079", br: 0.2 }); M.caja([0, -s * 3.5, 0], [2.4, 0.3, 4], { c: "#8A5A2E" }); dos2((k) => M.caja([k * 3.1, -s * 3.5, 2.6], [1.8, 0.3, 1.8], { c: q.fuego ? "#FFB020" : "#9CCBEA" }));
    if (q.fuego) { M.g = id + "f"; for (const [x, y, k, c] of [[-2.8, 0, 1, "#FF6A00"], [2.6, 0.6, 0.9, "#FF6A00"], [0, -0.4, 1.35, "#FF3B1F"], [0, -s * 1.6, 0.9, "#FFD23F"], [-1.6, -s * 1.8, 0.6, "#FFD23F"]]) M.torno([[0, 0], [1.7 * k, 1.2 * k], [1.5 * k, 2.6 * k], [0.5 * k, 5 * k], [0, 6.4 * k]], 9, "z", [x, y, 6.6], { c, br: 1, sin: true }); } return; }
  if (q.forma === "tronco") { M.cil(1.9, 24, "y", [0, -12, 1.9], { c: "#8A5A2E", br: 0.1, tex: "madera" }, 14); for (const y of [-12.1, 11.9]) M.cil(1.6, 0.3, "y", [0, y, 1.9], { c: "#E9D3AE", br: 0.1 }, 14); return; }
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
    for (const l of c.lomas) { const T = [[l.x - l.w, 0], [l.x, l.h], [l.x + l.w, 0]]; M.placa(T, [], "xz", [0, 13, 0], 26, { c: "#9aa7b5", br: 0.15 }, "#7d8b9b"); M.placa([[l.x - l.w, 0.02], [l.x, l.h + 0.12], [l.x + l.w, 0.02]], [], "xz", [0, 1, 0], 2, raya, "#15171B"); dos2((s) => { for (const q of [0.3, 0.6]) for (const m of [1, -1]) M.placa([[l.x + m * l.w * q - 0.5, l.h * (1 - q) - 0.6], [l.x + m * l.w * q + 0.5, l.h * (1 - q) - 0.6], [l.x + m * l.w * q + 0.5, l.h * (1 - q) + 0.35], [l.x + m * l.w * q - 0.5, l.h * (1 - q) + 0.35]], [], "xz", [0, s * 7 + 4, 0], 8, { c: "#FFFFFF", br: 0.1, sin: true }); }); }
    for (const y of F) M.caja([0, y, 0], [122, 2, 0.08], raya); if (F.length > 1) for (const x of COLS_C) M.caja([x, 0, 0], [2, 62, 0.07], raya);
    const aros = [[-60, "#FF9130", "#FFE8D0"], ...(c.ida >= 0 ? [[60, "#1f7a4d", "#CDEBD8"]] : [])]; for (const [x, a, b] of aros) { for (const [q, col, z] of [[14, a, 0.02], [12.6, b, 0.04]]) M.cil(q, 0.04, "z", [x, 0, z], { c: col, br: 0.1, sin: true }, 32); M.caja([x, 0, 0.09], [28, 2, 0.05], raya); }
    if (F.length > 1) for (const q of c.pr.id === "c_fuego" ? c.cosas : COLS_C.map((x) => ({ x, y: 30 + AGARRE }))) dos2((s) => { const a = c.pr.id === "c_fuego" ? 6.6 : 5.4; M.caja([q.x + s * a, q.y, 0], [0.5, a * 2 + 0.5, 0.06], { c: "#5D6C80", sin: true }); M.caja([q.x, q.y + s * a, 0], [a * 2 + 0.5, 0.5, 0.06], { c: "#5D6C80", sin: true }); });
    for (const z of c.zonas) {
      const co = Math.cos(z.a), s = Math.sin(z.a), P = (u, v, h) => [z.x + co * u - s * v, z.y + s * u + co * v, h], T = (a, b, h) => (Math.abs(co) > 0.5 ? [a, b, h] : [b, a, h]);
      if (z.repisa) { const m = { c: "#D9B07A", br: 0.12, tex: "madera" }, g = { c: "#4d6079", br: 0.4 }; for (const u of [-7, 7]) for (const v of [-15.6, 15.6]) M.caja(P(u, v, 0), T(1.2, 1.2, 35), g); for (const [n, col] of [[1, 2], [2, 3]]) { M.caja(P(0, 0, ALTO_C[n] - 1), T(16, 32, 1), m); M.caja(P(-8.1, 0, ALTO_C[n] - 2.2), T(0.5, 32, 2.4), { c: COLOR_C[col][1], br: 0.3 }); for (let i = 0; i < col; i++) M.caja(P(-8.4, (i - (col - 1) / 2) * 2, ALTO_C[n] - 1.9), T(0.2, 0.9, 1.8), { c: "#FFFFFF" }); } M.caja(P(7.4, 0, 34), T(1, 32, 1.2), g); }
      else { const col = z.col ? COLOR_C[z.col][1] : "#FF9130", e = { c: col, br: 0.3 }; M.caja(P(0, 0, 0), T(18, 25, 0.5), e); for (const v of [-12.4, 12.4]) M.caja(P(0, v, 0), T(18, 0.9, 5), e); M.caja(P(8.6, 0, 0), T(0.9, 25, 5), e); for (let i = 0; i < z.col; i++) M.caja(P(-7.6, (i - (z.col - 1) / 2) * 2.4, 0.5), T(1.8, 1, 0.1), { c: "#FFFFFF" }); }
    }
    M.d = [0, 0, 0]; c.cosas.forEach((q, n) => { const id = `c${k}_${n}`; M.g = id; grupos[id] = [0, 0, 0]; if (q.fuego) grupos[id + "f"] = [0, 0, 0]; cosaC(M, q, id); });
    grupos["r" + k] = [0, 0, 0]; for (const g of movilesC(c.r.rob)) grupos[g + "_" + k] = [0, 0, 0]; dibujaC(M, c.r, () => "r" + k, (g) => g + "_" + k, (p) => c.tiene.has(p)); M.g = undefined;
  });
  O.push(...M.objetos()); return { tam: [W, dos ? H * 2 + 12 : H], camara: { yaw: -Math.PI / 2, pitch: dos ? 1 : 0.92, dist: 230, centro: [0, dos ? -6 : -4, 0] }, objetos: O, grupos, tope: 480 };
}
/* Pone lo que se mueve. En Armar, dz(parte) levanta la parte que está cayendo a su lugar (null: todavía no está) */
function colocarCarga(m, c, k, dz = () => 0) {
  const rob = c.r.rob, y0 = c.oy, a = c.a % PI2, ca = Math.cos(a), sa = Math.sin(a), sube = rob === "arana" ? c.altas * 4.4 : 0, B = c.h || 0, cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), GR = {};
  const pon = (g, u, v, w, ry = 0, o = {}) => { const id = g + "_" + k, d = dz(DUENO_C[g]), x = u * cp - w * sp, z = u * sp + w * cp; if (d === null) return m.grupo(id, { ver: 0 }); m.grupo(id, { x: c.x + ca * x - sa * v, y: c.y + y0 + sa * x + ca * v, z: B + z + d, rz: a, ry: ry - c.pitch, ver: 1, ...o }); };
  for (const p of c.partesG || [null]) { const d = p ? dz(p) : 0, id = p ? `q${k}_${p}` : "r" + k; m.grupo(id, { x: c.x, y: c.y + y0, z: B + sube + (d || 0), rz: a, ry: -c.pitch, ver: d === null ? 0 : 1 }); } if (c.partesG && rob === "grua" && dz("color") !== null) m.grupo(`q${k}_color`, { z: c.alto + dz("color") });
  const R = radioC(rob); if (rob !== "arana") [[6.4, 1], [6.4, -1], [-6.4, 1], [-6.4, -1]].forEach(([x, s], i) => pon(String(i), x, s * 6.7, R, ((s > 0 ? c.gi : c.gd) * 3.3) / R % PI2));
  if (rob === "grua") { const g = c.abre * 2.4 + (c.lleva.length ? 0 : -0.6 * (1 - c.abre)); pon("e", 0, 0, c.alto); pon("p", 0, g, c.alto); pon("P", 0, -g, c.alto); }
  else if (rob === "volqueta") { pon("t", 17, 0, 7.8, c.rod % PI2); pon("v", -9.6, 0, 13.9, -c.vuelco * 0.85); }
  else if (rob === "bombero") pon("w", 12, 0, R + 10.8, 0, { ver: c.chorro > 0.12 ? 1 : 0, esc: 0.35 + c.chorro * 0.65 }); else if (rob === "todoterreno") pon("x", 0, 0, 0, 0, { esc: c.botadas > 2 ? 0.01 : 1 });
  else PATAS_C.forEach(([x, s], i) => { const f = c.tras * 0.42 + (i % 2 ? Math.PI : 0), act = dz("caderas") !== null, sw = act ? Math.sin(f) * 0.32 * s * -1 : 0, up = Math.max(0, Math.cos(f)) * 2.4 * (c.camina ? 1 : 0), rz = a + (s * Math.PI) / 2 - (x / 7) * s * 0.5 + sw, ez = 1 + (sube / (ZP + 0.4)); pon("H" + i, x, s * 5.6, sube, 0, { rz }); pon("L" + i, x, s * 5.6, up, 0, { rz, ez }); });
  c.cosas.forEach((q, n) => {
    const i = c.lleva.indexOf(q), id = `c${k}_${n}`, t = q.e === "tumbada"; if (q.fuego) { const f = 0.88 + 0.16 * Math.sin(c.t * 17 + n * 2); m.grupo(id + "f", { x: q.x, y: q.y + y0, z: 6.6 * (1 - f), ez: f, ver: q.e === "piso" ? 1 : 0 }); }
    if (i < 0) return m.grupo(id, { x: q.x, y: q.y + y0 + (t && q.forma === "tronco" ? 27 : 0), z: t && q.forma !== "tronco" ? 3.2 : q.z, rz: q.a || 0, ry: t && q.forma !== "tronco" ? 1.5 : 0 });
    if (rob === "grua") m.grupo(id, { x: c.x + ca * AGARRE, y: c.y + y0 + sa * AGARRE, z: c.alto + (c.alto ? 0.5 : 0), rz: a, ry: 0 }); else { const w = c.vuelco * 0.85, u = 14.6 - i * 6.3, e = u * Math.cos(w) - 0.6 * Math.sin(w) - 9.6; m.grupo(id, { x: c.x + ca * e, y: c.y + y0 + sa * e, z: 13.9 + u * Math.sin(w) + 0.6 * Math.cos(w), rz: a, ry: -w }); }
  });
  m.encender((c.partesG ? `q${k}_arduino` : "r" + k) + "led", c.tiene.has("bateria") && c.tiene.has("arduino") ? 1 : 0);
}
/* Armar: el robot en la base de corte, cada parte en su grupo, y lo que siente cada sensor dibujado como un haz */
function escenaArmar(c) {
  const O = baseCorte(0, 10, 14), grupos = {}, M = new Modelo(true); for (const p of c.R.partes) grupos["q0_" + p] = [0, 0, 0]; for (const g of movilesC(c.r.rob)) grupos[g + "_0"] = [0, 0, 0]; M.g = undefined; M.caja([6, 0, 0.12], [44, 2, 0.06], { c: "#15171B", br: 0, sin: true });
  dibujaC(M, c.r, (p) => "q0_" + p, (g) => g + "_0", (p) => c.R.partes.includes(p));
  const haz = (p, x, z, largo, an, col) => { M.g = "h_" + p; grupos[M.g] = [0, 0, 0]; M.placa([[x, -0.4], [x + largo, -an], [x + largo, an], [x, 0.4]], [], "xy", [0, 0, z], 0.12, { c: col, br: 1, a: 0.45, sin: true }); }, R = radioC(c.r.rob); haz("dist", 12, R + 4, 26, 7, "#7CE0B0"); haz("color", 15, 6.8, 9, 3.4, "#FFFFFF"); haz("llama", 12, R + 9, 24, 8, "#FF9130"); M.g = "h_linea"; grupos.h_linea = [0, 0, 0]; dos2((s) => M.torno([[0.3, 2.6], [1.5, 0]].reverse(), 12, "z", [9.4, s * 2, 0.2], { c: "#7CB8FF", br: 1, a: 0.5, sin: true }));
  O.push(...M.objetos()); return { tam: [90, 70], camara: { yaw: 0.75, pitch: 0.45, dist: c.r.rob === "grua" ? 88 : 70, centro: [4, 0, c.r.rob === "grua" ? 13 : 7] }, objetos: O, grupos };
}
