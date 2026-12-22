/* La granja en 3D: solo datos para Mundo3D (motor del Banco) y los movimientos del dron.
   Aquí el frente es −y. Todo se dibuja girado 180° (ver «pon» y «posar») porque el sol del motor es fijo y así alumbra de frente.
   Con más de 3000 objetos el motor apaga las sombras (ver build.mjs). */
const PASO = 74, X0 = -172, ALTO = 92, SUELO = 15, CASA = [-92, 46];
const xDe = (c) => X0 + c * PASO, yDe = (f, filas) => (filas === 1 ? -92 : -30 - f * PASO);
const HELICES = [[25, 25], [25, -25], [-25, 25], [-25, -25]];
const aro = (r, n = 14) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r, 0]);

/* q: lo que tiene el alumno { nivel, dron, mascota, granero, adornos, cultivos, sonda } */
function escena(mapa, q) {
  const tipoDron = q.dron;
  const o = [], pon = (f, x, y, z, w, d, h, c, mas = {}) => o.push({ f, p: [-x, -y, z], t: [w, d, h], c, ...mas, rz: (mas.rz || 0) + 180 });
  const caja = (...a) => pon("caja", ...a), cil = (...a) => pon("cil", ...a), bola = (...a) => pon("esfera", ...a);
  const plano = { sin: true, br: 0.05 };

  /* Mesa de trabajo: hoja cuadriculada, la maqueta en su bandeja, un Arduino conectado y un lápiz */
  caja(0, 0, -44, 3200, 3200, 4, "#CDB48A", { tex: "tapete", ...plano });
  caja(0, 0, -40, 668, 488, 22, "#9A6338", { tex: "madera" });
  caja(0, 0, -18, 644, 464, 11, "#6E4630");
  caja(0, 0, -7, 640, 460, 7, "#7DB255", { tex: "pasto", br: 0.05 });
  const ax = -196, ay = -318;
  caja(ax, ay, -38, 118, 88, 4, "#1C6C86"); caja(ax - 50, ay + 20, -34, 30, 24, 16, "#B9BEC4", { br: 0.9 }); caja(ax - 48, ay - 26, -34, 26, 18, 14, "#26282C");
  caja(ax + 8, ay + 38, -34, 80, 6, 11, "#26282C"); caja(ax + 16, ay - 38, -34, 66, 6, 11, "#26282C"); caja(ax + 22, ay - 14, -34, 50, 13, 6, "#26282C", { br: 0.6 });
  caja(ax + 4, ay + 14, -34, 14, 14, 3, "#26282C"); caja(ax + 40, ay + 14, -34, 6, 4, 3, "#3E7A4A", { id: "led", ce: "#7CFF8A", luz: 16, sin: true });
  [["#D6402B", -10], ["#2B2B30", 8], ["#F0B429", 26]].forEach(([c, a], i) => pon("cable", ax + a, ay + 38, -24, 1, 1, 1, c, { r: 4, pts: [[0, 0, 0], [4, 8, 34], [18 + i * 6, 26, 40], [26 + i * 9, 48, 12]] }));
  pon("cil", 178, -300, -40, 13, 13, 170, "#E8A92E", { eje: "x", rz: 7 }); pon("cil", 275, -288, -40, 13, 13, 26, "#EBCB9A", { eje: "x", rz: 7, r2: 1 }); pon("cil", 86, -311.4, -40, 13, 13, 16, "#D8756B", { eje: "x", rz: 7 });

  /* Prado: manchas de pasto y un sendero que serpentea */
  for (const [x, y, w] of [[-230, -30, 90], [262, -120, 90], [100, -190, 70], [-60, 170, 110], [250, 60, 90], [-110, -196, 50]]) cil(x, y, -0.6, w, w, 0.9, "#8CC262", { ...plano, tex: "pasto" });
  for (let i = 0; i <= 22; i++) { const k = i / 22; cil(-190 + k * 400, 40 + Math.sin(k * 7) * 8, 0.3 + (i % 3) * 0.1, 34 + (i % 3) * 5, 34 + (i % 3) * 5, 0.8, "#BF9A62", plano); }
  for (let i = 0; i < 2; i++) cil(-190 + i, 72 - i * 17, 0.3 + (i % 2) * 0.1, 38, 38, 0.8, "#BF9A62", plano);

  /* La fila de trabajo */
  const g0 = { dron: [0, 0, 0], discos: [0, 0, 0], gotas: [0, 0, 0], semilla: [0, 0, 0], aspas: [218, 94, 112], pato: [-252, -166, 1], mascota: [0, 0, 0] };
  mapa.forEach((filaMapa, f) => filaMapa.forEach((t, c) => {
    const x = xDe(c), y = yDe(f, mapa.length), i = f + "_" + c;
    if (t === "B") { cil(x, y, 0, 66, 66, 4, "#8D8578"); cil(x, y, 4, 58, 58, 2, "#E9DCC0"); cil(x, y, 6, 44, 44, 0.8, "#CF5638", plano); cil(x, y, 6.8, 31, 31, 0.8, "#E9DCC0", plano); }
    if (t === ".") [[-17, -15, 26], [14, -17, 30], [-13, 15, 31], [18, 13, 25], [1, 0, 16]].forEach(([a, b, w], k) => cil(x + a, y + b, 0, w, w, 3 + (k % 2), k % 2 ? "#A39C8E" : "#B8B09F", { rz: k * 25, r2: w * 0.86 }));
    if (t === "T") {
      caja(x, y, 0, 64, 64, 6, "#5F3D29"); /* cajón de madera con tierra */
      for (const s of [-1, 1]) { caja(x, y + s * 32, 0, 68, 5, 9, "#B98652"); caja(x + s * 32, y, 0, 5, 68, 9, "#B98652"); }
      for (let k = -1.5; k <= 1.5; k++) pon("cil", x, y + k * 14, 1, 10, 10, 56, "#7C5338", { eje: "x", id: "tierra" + i, ce: "#432818", br: 0.05 });
      g0["brote" + i] = [x, y, 9];
      for (const a of [-17, 0, 17]) { cil(x + a, y, 9, 2.5, 2.5, 10, "#5FA043", { g: "brote" + i }); for (const s of [-1, 1]) bola(x + a + s * 4.5, y, 17, 10, 6, 4, "#79BF52", { g: "brote" + i, ry: s * -20 }); }
      for (const k of q.cultivos) { g0[k + i] = [x, y, 9]; for (const [a, b, e] of [[-16, -14, 1], [16, -15, 0.92], [-15, 15, 0.95], [16, 14, 1.05]]) PLANTAS[k](x + a, y + b, 9, e, { g: k + i }, { caja, cil, bola }); }
    }
    if (CORRAL[t]) {
      caja(x, y, 0, 66, 66, 2, "#D8B36A", { br: 0.05 });
      for (const s of [-1, 1]) { for (const z of [7, 14]) { caja(x, y + s * 32, z, 64, 2.5, 3, "#EFE1C3"); caja(x + s * 32, y, z, 2.5, 64, 3, "#EFE1C3"); } for (const q of [-1, 1]) caja(x + s * 32, y + q * 32, 0, 5, 5, 20, "#EFE1C3"); }
      caja(x - 20, y - 22, 2, 18, 9, 5, "#7A4C2C"); caja(x - 20, y - 22, 6.5, 15, 6, 1.5, "#E8C45A", { g: "comida" + i }); g0["comida" + i] = [x, y, 0];
      g0["animal" + i] = g0["producto" + i] = [x, y, 2]; CORRAL[t](x, y, 2, { g: "animal" + i }, { g: "producto" + i }, { caja, cil, bola, pon });
    }
  }));

  /* Granero con base de piedra */
  const G = -190, [pared, puerta] = GRANEROS[q.granero].color;
  caja(G, 128, 0, 132, 94, 7, "#A39C8E"); caja(G, 128, 7, 124, 86, 57, pared); pon("techo", G, 128, 62, 146, 112, 46, "#5A3526"); caja(G, 128, 105, 146, 7, 4, "#3E2D28");
  caja(G, 84, 7, 46, 3, 44, "#F0E2C4"); caja(G, 82.6, 8, 38, 2, 39, puerta); for (const s of [-1, 1]) caja(G + s * 17, 81.4, 9, 4, 1.2, 50, "#F0E2C4", { ry: s * -41 }); caja(G, 81.2, 9, 3, 1.2, 37, "#F0E2C4");
  for (const a of [-44, 44]) { caja(G + a, 84, 26, 22, 3, 22, "#F0E2C4"); caja(G + a, 82.6, 29, 16, 1.4, 16, "#FFCF70", { br: 0.9 }); caja(G + a, 82, 23, 24, 5, 3, "#F0E2C4"); }
  for (const a of [-60, 60]) caja(G + a, 84.5, 7, 6, 3, 57, "#F0E2C4");
  for (const [a, b, z] of [[-104, 96, 0], [-104, 118, 0], [-104, 107, 18]]) { pon("cil", a, b, z, 21, 21, 26, "#D9AC48", { eje: "x", br: 0.05 }); pon("cil", a, b, z + 7, 7, 7, 26.6, "#B98A32", { eje: "x", br: 0.05 }); }

  /* Con el nivel llegan el tanque (2) y el molino (3) */
  if (q.nivel > 2) {
  /* Molino: aspas de tela sobre madera */
  cil(218, 128, 0, 70, 70, 8, "#A39C8E"); cil(218, 128, 8, 60, 60, 96, "#E9D9B8", { r2: 40 }); cil(218, 128, 100, 47, 47, 5, "#8A5A35"); cil(218, 128, 105, 46, 46, 30, "#4E3A33", { r2: 3 });
  caja(218, 99, 8, 20, 5, 30, "#7A4C2C"); caja(218, 104, 60, 14, 4, 16, "#F0E2C4"); caja(218, 102.5, 62, 10, 3, 12, "#FFCF70", { br: 0.9 });
  pon("cil", 218, 104, 105, 8, 8, 22, "#4E3A33", { eje: "y" }); bola(218, 91, 107, 11, 8, 11, "#CF5638", { g: "aspas" });
  for (let k = 0; k < 4; k++) { const r = k * 90; caja(218, 94, 112, 3.5, 3, 68, "#7A4C2C", { g: "aspas", ry: r }); caja(218, 92, 112, 17, 1.2, 60, "#F3E8CF", { g: "aspas", ry: r + 9 }); }

  }
  if (q.nivel > 1) {
  for (const a of [-17, 17]) for (const b of [-17, 17]) caja(92 + a, 142 + b, 0, 6, 6, 50, "#7A4C2C");
  caja(92, 142, 46, 56, 56, 4, "#8A5A35"); cil(92, 142, 50, 54, 54, 44, "#4A8FA8"); for (const z of [58, 82]) cil(92, 142, z, 56, 56, 3.5, "#2F657B"); cil(92, 142, 94, 62, 62, 20, "#4E3A33", { r2: 3 });

  }

  /* Laguna con piedras, nenúfares, totoras y un pato */
  cil(-256, -160, 0, 88, 88, 1.4, "#CDB07E", plano); cil(-256, -160, 1.4, 74, 74, 1, "#3F9DBB", { sin: true, br: 1 });
  for (const [a, w] of [[0.4, 13], [1.3, 9], [2.5, 12], [3.6, 10], [5.3, 14]]) bola(-256 + Math.cos(a) * 41, -160 + Math.sin(a) * 41, -2, w, w * 0.8, w * 0.7, "#A39C8E");
  for (const [x, y] of [[-274, -146], [-238, -144]]) cil(x, y, 2.4, 11, 11, 0.6, "#5FA550", plano);
  for (const [x, h] of [[-290, 26], [-284, 32], [-279, 24]]) { cil(x, -130, 0, 1.6, 1.6, h, "#5C8F3F"); cil(x, -130, h - 4, 4, 4, 10, "#7A4C2C"); }
  const P = { g: "pato" }; bola(-252, -166, 1, 17, 11, 9, "#F6EEDB", P); bola(-245, -166, 7, 8, 8, 8, "#F6EEDB", P); caja(-240, -166, 10, 5, 4, 1.8, "#E8912B", P);

  /* Bosquecillo: pinos y árboles redondos, cerca, arbustos y flores */
  const tronco = "#6E4A30";
  for (const [x, y, k] of [[-286, 60, 1], [-292, 196, 1.15], [150, 194, 0.95], [292, 184, 1.1], [276, -176, 1]]) { cil(x, y, 0, 9 * k, 9 * k, 20 * k, tronco); cil(x, y, 14 * k, 52 * k, 52 * k, 34 * k, "#3E7F45", { r2: 16 * k }); cil(x, y, 34 * k, 42 * k, 42 * k, 28 * k, "#4B9150", { r2: 10 * k }); cil(x, y, 52 * k, 30 * k, 30 * k, 28 * k, "#5CA35A", { r2: 1 }); }
  for (const [x, y, k, c] of [[14, 190, 1.1, "#7DB04A"], [290, 40, 0.9, "#E0A03A"]]) { cil(x, y, 0, 9 * k, 9 * k, 30 * k, tronco); bola(x, y, 22 * k, 50 * k, 48 * k, 42 * k, c); bola(x + 13 * k, y - 10 * k, 30 * k, 30 * k, 30 * k, 26 * k, c); }
  for (let x = -300; x <= 300; x += 60) caja(x, 220, 0, 6, 6, 27, "#EFE1C3"); for (const z of [9, 19]) caja(0, 220, z, 606, 2.5, 4, "#EFE1C3");
  for (const [x, y, w] of [[-262, 92, 26], [-122, 172, 24], [176, 108, 22], [262, 96, 24], [40, 212, 20]]) bola(x, y, -3, w, w * 0.9, w * 0.75, "#5C9C48");
  [[-150, -182], [-138, -192], [-20, -186], [-8, -178], [90, -196], [156, -178], [168, -188], [206, -206], [60, 58], [72, 50], [156, 60], [-60, 52]].filter(([, y]) => y > -150 || mapa.length === 1).forEach(([x, y], i) => { cil(x, y, 0, 2, 2, 10, "#4C8A3A"); bola(x, y, 8, 10, 10, 7, ["#EFB02E", "#F3ECDC", "#DE6A7E"][i % 3]); });

  /* Adornos que compró */
  if (q.adornos.includes("espanta")) { const x = -250, y = -48; cil(x, y, 0, 4, 4, 58, "#8A5A35"); caja(x, y, 36, 50, 4, 4, "#8A5A35"); caja(x, y, 24, 22, 11, 24, "#3E7CB0"); for (const a of [-1, 1]) { caja(x + a * 17, y, 33, 14, 9, 10, "#3E7CB0"); bola(x + a * 26, y, 35, 7, 7, 7, "#E8C45A"); } caja(x, y - 6, 27, 9, 1, 9, "#E0A530"); bola(x, y, 47, 18, 17, 17, "#EBCB9A"); for (const a of [-3.5, 3.5]) bola(x + a, y - 8, 55, 2.5, 2.5, 3, "#2B2320"); cil(x, y, 60, 30, 30, 2, "#C99A48"); cil(x, y, 62, 17, 17, 12, "#D9AC48", { r2: 9 }); }
  if (q.adornos.includes("banderines")) for (let k = 0; k <= 3; k++) { const x = -210 + k * 140; cil(x, -223, 0, 4, 4, 36, "#EFE1C3"); bola(x, -223, 35, 7, 7, 7, "#CF5638"); if (k < 3) for (let i = 1; i < 8; i++) caja(x + i * 17.5, -223, 21 - Math.sin(i / 8 * Math.PI) * 9, 9, 1.5, 11, ["#D8466B", "#F2B632", "#3E86B5", "#4F9A4A"][(i + k) % 4], { br: 0.4 }); if (k < 3) for (let i = 0; i < 8; i++) caja(x + i * 17.5 + 8.7, -223, 32 - Math.sin((i + 0.5) / 8 * Math.PI) * 9, 19, 1.2, 1.2, "#6E4A30", { ry: Math.cos((i + 0.5) / 8 * Math.PI) * 11 }); }
  if (q.adornos.includes("fuente")) { const x = 278, y = -62; cil(x, y, 0, 52, 52, 9, "#B8B09F"); cil(x, y, 9, 44, 44, 0.8, "#49A9C6", { sin: true, br: 1 }); cil(x, y, 5, 9, 9, 24, "#B8B09F"); cil(x, y, 27, 12, 12, 5, "#B8B09F", { r2: 28 }); cil(x, y, 32, 24, 24, 0.8, "#49A9C6", { sin: true, br: 1 }); cil(x, y, 32, 5, 5, 11, "#BFE9F2", { sin: true, a: 0.75, r2: 2 }); for (let i = 0; i < 6; i++) cil(x + Math.cos(i * 1.047) * 15, y + Math.sin(i * 1.047) * 15, 9, 2.4, 2.4, 21, "#BFE9F2", { sin: true, a: 0.6 }); }
  if (q.adornos.includes("globo")) { const x = -52, y = 176, g = { g: "globo" }; g0.globo = [x, y, 120]; bola(x, y, 144, 64, 64, 62, "#CF5638", g); for (const [z, w] of [[158, 57], [171, 65], [185, 60]]) cil(x, y, z, w, w, 6, "#F2B632", { ...g, br: 0.3 }); cil(x, y, 137, 17, 17, 14, "#CF5638", { ...g, r2: 40 }); caja(x, y, 120, 16, 16, 11, "#A8713C", g); for (const a of [-7, 7]) for (const b of [-7, 7]) cil(x + a, y + b, 130, 1.2, 1.2, 10, "#4E3A33", g); }
  if (q.sonda) { const g = { g: "sonda" }; g0.sonda = [0, 0, 0]; caja(17, 0, -25, 13, 15, 12, "#2558A6", g); for (const b of [-4.5, 4.5]) caja(17, b, -52, 2.5, 4, 28, "#D9DDE0", { ...g, br: 0.9 }); caja(17, 0, -32, 4, 13, 8, "#26282C", g); }

  /* Mascota */
  PERSONAJES[q.mascota](0, 0, 0, { g: "mascota" }, { caja, cil, bola, pon });

  /* Dron: una sola pieza; solo giran las hélices */
  const d = { g: "dron" }, [cuerpo, acento, borde] = { semillero: ["#EFE4CC", "#E2792B", "#CF5638"], nube: ["#C9DDE6", "#3E86B5", "#2C6488"], colibri: ["#2F9A78", "#D8466B", "#1F6E57"], abejorro: ["#F0B52B", "#3A2E28", "#3A2E28"], halcon: ["#39424E", "#D93A2B", "#C9CDD2"] }[tipoDron];
  bola(0, 0, -4, 46, 36, 24, cuerpo, { ...d, br: 0.8 }); cil(0, 0, 6, 47, 37, 2.5, borde, d);
  if (tipoDron === "semillero") { caja(-2, 0, 14, 30, 7, 7.5, acento, d); caja(-7, 0, 14, 8, 26, 6, acento, d); cil(-12, 0, 18, 1.8, 1.8, 16, "#22303A", d); bola(-12, 0, 33, 5, 5, 5, borde, d); }
  if (tipoDron === "nube") { for (const [a, b, w] of [[-10, 0, 26], [5, 7, 20], [3, -8, 19]]) bola(a, b, 9, w, w, w * 0.8, "#EDF3F5", { ...d, br: 0.4 }); cil(0, 0, -22, 27, 27, 14, acento, { ...d, r2: 33 }); }
  if (tipoDron === "abejorro") { for (const a of [-13, 1]) cil(a, 0, -3, 4, 4, 1, acento, d); for (const [a, w, h] of [[-14, 29.5, 19.5], [-4, 36.6, 24.4]]) pon("cil", a, 0, 8 - h / 2, h, w, 5, acento, { ...d, eje: "x" }); caja(0, 0, -34, 40, 30, 16, "#A8713C", d); for (const a of [-12, 12]) caja(a, 0, -35, 4, 31, 18, "#7A4C2C", d); for (const s of [-5, 5]) { cil(14, s, 14, 1.6, 1.6, 12, acento, { ...d, ry: 20 }); bola(18, s, 25, 4, 4, 4, acento, d); } }
  if (tipoDron === "halcon") { pon("cil", 28, 0, -1, 20, 14, 26, cuerpo, { ...d, eje: "x", r2: 3 }); for (const s of [-1, 1]) { caja(-14, s * 22, 5, 26, 20, 2.5, acento, { ...d, rz: s * -32 }); caja(-24, s * 7, 13, 17, 2.5, 13, acento, { ...d, ry: -20 }); } caja(4, 0, 17.5, 34, 5, 3, acento, d); }
  if (tipoDron === "colibri") { pon("cil", 34, 0, 3, 5, 5, 26, "#2B2B30", { ...d, eje: "x", rz: 180, r2: 1 }); for (const g of [-14, 0, 14]) caja(-30, g * 0.5, 7, 28, 6, 2.5, acento, { ...d, rz: g }); bola(-2, 0, 11, 26, 20, 13, acento, { ...d, br: 0.8 }); }
  bola(13, 0, -1, 24, 25, 15, "#22303A", { ...d, br: 1 }); for (const b of [-5, 5]) bola(23.6, b, 5, 4.5, 5, 5, "#6E8A92", { ...d, id: "ojos", ce: "#8CF3FF", luz: 9 });
  if (tipoDron !== "nube") { cil(0, 0, -15, 16, 16, 13, "#4A8FA8", { ...d, r2: 20 }); cil(0, 0, -19, 5, 5, 5, "#22303A", d); }
  for (const b of [-15, 15]) { pon("cil", 0, b, -20, 3, 3, 38, "#4E3A33", { ...d, eje: "x" }); for (const a of [-10, 10]) cil(a, b, -18, 2.4, 2.4, 18, "#4E3A33", d); }
  for (const r of [45, -45]) caja(0, 0, 5, 72, 5, 4, "#4E3A33", { ...d, rz: r });
  HELICES.forEach(([a, b], i) => {
    cil(a, b, 3, 9, 9, 10, acento, d); pon("cable", a, b, 13, 1, 1, 1, cuerpo, { ...d, r: 2.4, pts: aro(19.5) });
    const g = "h" + i; g0[g] = [a, b, 14]; caja(a, b, 14, 34, 4, 1.4, "#3B2618", { g }); cil(a, b, 14, 5, 5, 3, borde, { g });
    cil(a, b, 14.5, 36, 36, 0.6, "#FFFFFF", { g: "discos", a: 0.22, sin: true });
  });
  for (let k = 0; k < 14; k++) bola(Math.cos(k * 2.4) * (6 + k * 1.3), Math.sin(k * 2.4) * (6 + k * 1.3), (k * 17) % 46, 4, 4, 7, "#3FA9CF", { g: "gotas", sin: true, br: 1 });
  for (const a of [-17, 0, 17]) bola(a, 0, 0, 6, 6, 5, "#F2D27A", { g: "semilla", sin: true });

  const grupos = Object.fromEntries(Object.entries(g0).map(([k, p]) => [k, [-p[0], -p[1], p[2]]])), celu = innerWidth < 800;
  return { tam: [640, 460], camara: { yaw: 1.98, pitch: 0.6, dist: celu ? 940 : 930, centro: celu ? [0, 40, 10] : [45, 45, 10] }, objetos: o, grupos };
}

/* Una planta de cada cultivo: cada parcela lleva cuatro. «e» es el tamaño y «g» el grupo que crece */
const PLANTAS = {
  tomate(x, y, z, e, g, { cil, bola }) { cil(x, y, z, 2, 2, 38 * e, "#C89B62", g); bola(x, y, z + 1, 27 * e, 25 * e, 21 * e, "#3F8A3A", g); bola(x + 1, y, z + 15 * e, 20 * e, 19 * e, 18 * e, "#57A548", g); for (const [q, w, h] of [[9, -9, 8], [-9, -8, 12], [3, -8.5, 21]]) bola(x + q, y + w, z + h * e, 9, 9, 8.5, "#DB3B26", { ...g, br: 0.8 }); },
  maiz(x, y, z, e, g, { cil, bola, caja }) { cil(x, y, z, 4, 4, 50 * e, "#5E9A3C", { ...g, r2: 2.5 }); for (const [r, h] of [[0, 8], [90, 14], [180, 20], [270, 27]]) caja(x + Math.cos(r / 57.3) * 2, y + Math.sin(r / 57.3) * 2, z + h * e, 5, 2, 20, "#6DB045", { ...g, rz: r, ry: 48 }); for (const [q, h] of [[5, 21], [-5, 28]]) { bola(x + q, y - 3, z + h * e, 8, 8, 16, "#F2BE2E", { ...g, br: 0.6 }); cil(x + q, y - 2, z + (h - 2) * e, 9, 9, 9, "#86BF55", { ...g, r2: 6 }); } cil(x, y, z + 48 * e, 2.5, 2.5, 9, "#D8B36A", { ...g, r2: 5 }); },
  calabaza(x, y, z, e, g, { cil, bola }) { for (const q of [-6, 6, 0]) bola(x + q, y, z, 15 * e, 23 * e, 18 * e, q ? "#E07B22" : "#EE8F2E", { ...g, br: 0.4 }); cil(x, y, z + 16 * e, 4, 4, 7, "#5E8A3C", { ...g, r2: 3 }); bola(x + 9, y + 7, z + 10, 15, 11, 3.5, "#5FA043", g); bola(x - 10, y + 6, z + 3, 14, 11, 3.5, "#5FA043", g); },
  zanahoria(x, y, z, e, g, { cil, caja }) { cil(x, y, z - 3, 13 * e, 13 * e, 10, "#E8772A", { ...g, r2: 9 * e }); for (const r of [0, 72, 144, 216, 288]) caja(x, y, z + 6, 3, 2, 21 * e, "#4FA045", { ...g, rz: r, ry: 24 }); },
  girasol(x, y, z, e, g, { cil, bola }) { cil(x, y, z, 3, 3, 42 * e, "#5E9A3C", g); bola(x + 6, y, z + 14 * e, 13, 6, 4, "#6DB045", g); bola(x - 6, y, z + 21 * e, 13, 6, 4, "#6DB045", g); cil(x, y - 3, z + 40 * e, 25, 25, 3, "#F4B81F", { ...g, rx: 58 }); cil(x, y - 5, z + 41 * e, 13, 13, 4, "#6B4024", { ...g, rx: 58 }); },
  frutilla(x, y, z, e, g, { cil, bola }) { for (const [q, w] of [[-7, 2], [7, 3], [0, 8], [0, -1]]) bola(x + q, y + w, z + 3, 12 * e, 11 * e, 8 * e, "#4B9A44", g); for (const [q, w] of [[-7, -7], [4, -9], [10, -3]]) cil(x + q, y + w, z, 2.5, 2.5, 8.5, "#D9291C", { ...g, r2: 7.5, br: 0.8 }); bola(x, y + 2, z + 11 * e, 6, 6, 4, "#F6EEDB", g); },
};
/* Animales: a = grupo del animal, p = grupo de su producto */
const CORRAL = {
  G(x, y, z, a, p, { cil, bola, caja }) {
    for (const [q, w, c] of [[-8, 8, "#F3EAD6"], [13, 0, "#B8683A"]]) { for (const s of [-3, 3]) cil(x + q, y + w + s, z, 1.6, 1.6, 6, "#E8912B", a); bola(x + q, y + w, z + 5, 21, 16, 15, c, a); bola(x + q - 10, y + w, z + 13, 7, 9, 10, c, a); bola(x + q + 8, y + w, z + 15, 10, 9, 11, c, a); caja(x + q + 14, y + w, z + 19, 5, 3, 2.5, "#E8912B", a); caja(x + q + 8, y + w, z + 25, 7, 2, 4, "#CF3B2B", a); }
    cil(x + 16, y - 20, z, 20, 20, 4, "#C99A48", p); for (const q of [-4, 4]) bola(x + 16 + q, y - 20, z + 2, 7, 7, 9, "#FBF3E2", p);
  },
  O(x, y, z, a, p, { cil, bola }) {
    for (const s of [-9, 9]) for (const q of [-5, 5]) cil(x + s, y + 6 + q, z, 3.5, 3.5, 11, "#3A322E", a);
    bola(x, y + 6, z + 8, 36, 25, 24, "#EFE8DA", { ...a, br: 0.05 }); for (const [q, w, h] of [[-10, 0, 17], [2, 4, 20], [9, -3, 17]]) bola(x + q, y + 6 + w, z + h, 17, 17, 14, "#F6F0E4", { ...a, br: 0.05 });
    bola(x + 20, y + 4, z + 17, 14, 11, 13, "#3A322E", a); for (const s of [-7, 7]) bola(x + 18, y + 4 + s, z + 23, 5, 8, 4, "#3A322E", a); bola(x + 17, y + 4, z + 26, 11, 11, 8, "#F6F0E4", { ...a, br: 0.05 });
    bola(x + 15, y - 20, z, 20, 18, 15, "#F6F0E4", { ...p, br: 0.05 }); cil(x + 15, y - 20, z + 5, 21, 19, 2.5, "#D8466B", p);
  },
  V(x, y, z, a, p, { caja, cil, bola }) {
    for (const s of [-12, 11]) for (const q of [-6, 6]) caja(x + s, y + 7 + q, z, 5, 5, 13, "#EFE6D6", a);
    caja(x - 1, y + 7, z + 11, 37, 21, 20, "#F3ECDF", a); for (const [q, h, w] of [[-10, 17, 12], [7, 22, 10]]) bola(x + q, y - 4, z + h, w, 3, w * 0.8, "#4B342A", a); bola(x - 3, y + 8, z + 27, 17, 15, 6, "#4B342A", a);
    caja(x + 22, y + 5, z + 21, 14, 14, 15, "#F3ECDF", a); caja(x + 30, y + 5, z + 21, 6, 13, 8, "#E8A79A", a); for (const s of [-1, 1]) { cil(x + 20, y + 5 + s * 5, z + 35, 3, 3, 7, "#D9C9A4", { ...a, r2: 1 }); bola(x + 20, y + 5 + s * 10, z + 30, 5, 9, 4, "#4B342A", a); bola(x + 29.5, y + 5 + s * 4, z + 30, 2.5, 2.5, 3, "#22201E", a); } cil(x + 12, y + 5, z + 22, 7, 7, 6, "#E8B13A", a);
    cil(x + 17, y - 21, z, 13, 13, 15, "#C3CACF", { ...p, br: 0.9 }); cil(x + 17, y - 21, z + 15, 13, 13, 4, "#C3CACF", { ...p, r2: 7, br: 0.9 }); cil(x + 17, y - 21, z + 19, 9, 9, 3, "#4A8FA8", p);
  },
};
const PERSONAJES = {
  perro(x, y, z, g, { cil, bola, caja }) { for (const s of [-8, 8]) for (const q of [-5, 5]) cil(s, q, 0, 4.5, 4.5, 10, "#B9783F", g); bola(0, 0, 6, 28, 17, 16, "#C88A4E", g); bola(7, 0, 5, 12, 14, 13, "#F3E6CF", g); bola(16, 0, 15, 18, 17, 17, "#C88A4E", g); bola(24, 0, 16, 11, 10, 8, "#F3E6CF", g); bola(29, 0, 20, 4, 5, 4, "#2B2320", g); for (const s of [-1, 1]) { bola(14, s * 9, 15, 8, 4, 15, "#7A4A28", g); bola(23.5, s * 4.5, 24, 3, 3, 4, "#2B2320", g); } cil(9, 0, 13, 13, 13, 3, "#CF3B2B", g); caja(-13, 0, 15, 4, 4, 14, "#C88A4E", { ...g, ry: -35 }); },
  gato(x, y, z, g, { cil, bola, caja }) { for (const s of [-7, 7]) for (const q of [-4, 4]) cil(s, q, 0, 4, 4, 9, "#E3E0DA", g); bola(0, 0, 6, 26, 15, 14, "#6F7480", g); bola(14, 0, 13, 17, 17, 15, "#6F7480", g); bola(20, 0, 14, 8, 9, 6, "#F0EBE2", g); caja(23.6, 0, 18, 2, 3, 2, "#D8718A", g); for (const s of [-1, 1]) { cil(13, s * 5.5, 25, 7, 7, 8, "#6F7480", { ...g, r2: 1 }); bola(21, s * 4, 20, 3, 3.5, 4.5, "#8FD14F", g); } caja(-12, 0, 13, 3.5, 3.5, 20, "#6F7480", { ...g, ry: -12 }); cil(8, 0, 11, 12, 12, 2.5, "#3E86B5", g); },
  llama(x, y, z, g, { cil, bola, caja }) { for (const s of [-9, 9]) for (const q of [-5, 5]) cil(s, q, 0, 4.5, 4.5, 15, "#D9C6A2", g); bola(0, 0, 10, 34, 21, 21, "#F1E7D2", { ...g, br: 0.05 }); caja(-1, 0, 25, 17, 21, 6, "#CF3B2B", g); caja(-1, 0, 25.6, 5, 21.6, 6, "#F2B632", g); caja(4, 0, 25.6, 3, 21.6, 6, "#2F8A74", g); cil(14, 0, 19, 11, 11, 28, "#F1E7D2", { ...g, r2: 9, br: 0.05 }); bola(17, 0, 42, 19, 12, 12, "#F1E7D2", g); bola(25, 0, 43, 8, 8, 7, "#D9C6A2", g); for (const s of [-1, 1]) { cil(13, s * 4, 51, 4, 4, 11, "#F1E7D2", { ...g, r2: 1.5 }); bola(21, s * 4.6, 48, 3, 3, 4, "#2B2320", g); bola(14, s * 6.5, 39, 5, 5, 5, "#D8466B", g); } bola(-17, 0, 22, 9, 9, 9, "#F1E7D2", g); },
};

/* Coloca lo que se mueve. «v» es lo que se ve: x, y, z y rumbo (rz) del dron, giro de hélices, gotas, semillas y mascota. */
function posar(mundo, v, t) {
  const z = v.z + (v.vuela ? Math.sin(t / 380) * 1.6 : 0), inc = v.inc || 0, co = Math.cos(v.rz), se = Math.sin(v.rz), pon = (g, z, mas) => mundo.grupo(g, { x: -v.x, y: -v.y, z, ...mas });
  pon("dron", z, { rz: v.rz, ry: -inc }); pon("discos", z, { rz: v.rz, ry: -inc, ver: v.vuela ? 1 : 0 });
  HELICES.forEach(([a, b], i) => mundo.grupo("h" + i, { x: -v.x - a * co + b * se, y: -v.y - a * se - b * co, z: z + 14 - a * Math.sin(inc), rz: v.giro * (i % 3 ? 1 : -1) }));
  pon("gotas", SUELO + (1 - v.gotas) * (z - 60), { ver: v.gotas > 0 ? 1 : 0, esc: v.ancho ? 2 : 1 });
  pon("semilla", 8 + (1 - v.semilla) * (z - 26), { ver: v.semilla > 0 ? 1 : 0 });
  if (mundo.grupos.sonda) pon("sonda", z, { rz: v.rz });
  if (mundo.grupos.globo) mundo.grupo("globo", { z: 120 + Math.sin(t / 1400) * 6 });
  mundo.grupo("mascota", { x: -v.mx, y: -v.my, z: v.mz, rz: v.mrz });
  mundo.encender("ojos", v.vuela ? 1 : 0.25); mundo.encender("led", v.vuela ? 1 : 0.3);
}
