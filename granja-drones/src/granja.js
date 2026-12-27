/* La granja en 3D: solo datos para Mundo3D (motor del Banco) y los movimientos del dron.
   Aquí el frente es −y. Todo se dibuja girado 180° (ver «pon» y «posar») porque el sol del motor es fijo y así alumbra de frente.
   Con más de 9000 objetos el motor apaga las sombras (ver build.mjs). */
const PASO = 92, X0 = -400, Y0 = 230, ALTO = 92, SUELO = 15, CASA = [-292, 316], ANCHO = 1160, FONDO = 1080;
/* Centro de una casilla. Los corrales van adelante del huerto y miden el doble */
function lugar(mapa, f, c) {
  if (M.bioma) return lugarRobot(c, f);
  const n = mapa.filter((q) => !deCorral(q)).length;
  return f < n ? [X0 + c * PASO, Y0 - f * PASO] : [c ? -508 + c * 206 : -448, Y0 - (n - 1) * PASO - 156 - (f - n) * 200];
}
const HELICES = [[25, 25], [25, -25], [-25, 25], [-25, -25]];
const aro = (r, n = 14) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r, 0]);

/* q: lo que tiene el alumno { nivel, dron, mascota, granero, adornos, cultivos, sonda, libre } */
function escena(mapa, q) {
  const o = [], g0 = { dron: [0, 0, 0], discos: [0, 0, 0], gotas: [0, 0, 0], semilla: [0, 0, 0], mascota: [0, 0, 0], ...(q.ayudante && { dron2: [0, 0, 0], discos2: [0, 0, 0] }) };
  /* con(): corre y gira lo que se dibuja adentro, para reubicar un edificio entero */
  let T = [0, 0, 0]; const con = (x, y, rz, dibuja) => { T = [x, y, rz]; dibuja(); T = [0, 0, 0]; };
  const en = (x, y) => { const a = T[2] / 57.2958; return [T[0] + x * Math.cos(a) - y * Math.sin(a), T[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const pon = (f, x, y, z, w, d, h, c, mas = {}) => { const [a, b] = en(x, y); o.push({ f, p: [-a, -b, z], t: [w, d, h], c, ...mas, rz: (mas.rz || 0) + 180 + T[2] }); };
  const pivote = (g, x, y, z) => { g0[g] = [...en(x, y), z]; };
  const caja = (...a) => pon("caja", ...a), cil = (...a) => pon("cil", ...a), bola = (...a) => pon("esfera", ...a), lapiz = { caja, cil, bola, pon };
  const plano = { sin: true, br: 0.05 };
  const ventilador = (x, y, z, g) => { pivote(g, x, y - 3, z + 16); pon("cil", x, y, z, 34, 34, 6, "#3A3230", { eje: "y" }); pon("cil", x, y - 2, z + 2, 30, 30, 5, "#D9E3E6", { eje: "y" }); for (const r of [0, 60, 120]) caja(x, y - 5.5, z + 13, 27, 1.6, 6, "#E2792B", { g, ry: r }); pon("cil", x, y - 5.5, z + 12, 8, 8, 4, "#3A3230", { g, eje: "y" }); };

  /* Mesa de trabajo: hoja cuadriculada, la maqueta en su bandeja, un Arduino conectado y un lápiz */
  caja(0, 0, -44, 4200, 4200, 4, "#CDB48A", { tex: "tapete", ...plano });
  caja(0, 0, -40, ANCHO + 30, FONDO + 30, 22, "#9A6338", { tex: "madera" });
  caja(0, 0, -18, ANCHO + 4, FONDO + 4, 11, "#6E4630");
  caja(0, 0, -7, ANCHO, FONDO, 7, PRADO[q.bioma] || "#7DB255", { tex: "pasto", br: 0.05 });
  con(-ANCHO / 2 - 92, 150, -90, () => {
  const ax = 0, ay = 0;
  caja(ax, ay, -38, 118, 88, 4, "#1C6C86"); caja(ax - 50, ay + 20, -34, 30, 24, 16, "#B9BEC4", { br: 0.9 }); caja(ax - 48, ay - 26, -34, 26, 18, 14, "#26282C");
  caja(ax + 8, ay + 38, -34, 80, 6, 11, "#26282C"); caja(ax + 16, ay - 38, -34, 66, 6, 11, "#26282C"); caja(ax + 22, ay - 14, -34, 50, 13, 6, "#26282C", { br: 0.6 });
  caja(ax + 4, ay + 14, -34, 14, 14, 3, "#26282C"); caja(ax + 40, ay + 14, -34, 6, 4, 3, "#3E7A4A", { id: "led", ce: "#7CFF8A", luz: 16, sin: true });
  [["#D6402B", -10], ["#2B2B30", 8], ["#F0B429", 26]].forEach(([c, a], i) => pon("cable", ax + a, ay + 38, -24, 1, 1, 1, c, { r: 4, pts: [[0, 0, 0], [4, 8, 34], [18 + i * 6, 26, 40], [26 + i * 9, 48, 12]] }));
  });
  pon("cil", 60, -FONDO / 2 - 70, -40, 17, 17, 240, "#E8A92E", { eje: "x", rz: 7 }); pon("cil", 196, -FONDO / 2 - 53, -40, 17, 17, 36, "#EBCB9A", { eje: "x", rz: 7, r2: 1 }); pon("cil", -70, -FONDO / 2 - 86, -40, 17, 17, 22, "#D8756B", { eje: "x", rz: 7 });

  if (q.bioma) paisaje(q, { pivote, con, g0, lapiz }); else {
  /* Prado y la avenida que une la casa con todo lo demás */
  for (const [x, y, w] of [[-500, -60, 100], [500, -90, 110], [430, -470, 130], [-470, -440, 120], [60, 420, 170], [330, 330, 100], [-60, -500, 90]]) cil(x, y, -0.6, w, w, 0.9, "#8CC262", { ...plano, tex: "pasto" });
  caja(0, 300, 0.2, ANCHO - 60, 40, 0.8, "#C9A76B", plano); for (let k = -8; k <= 8; k++) caja(k * 64, 300, 0.6, 26, 3, 0.8, "#E4CDA0", plano);
  caja(-400, 326, 0.2, 44, 40, 0.8, "#C9A76B", plano);

  mapa.forEach((filaMapa, f) => filaMapa.forEach((t, c) => {
    const [x, y] = lugar(mapa, f, c), i = f + "_" + c, amplio = deCorral(filaMapa);
    if (t === "B" && q.ayudante && !f) { cil(x - 64, y, 0, 50, 50, 4, "#8D8578"); cil(x - 64, y, 4, 44, 44, 2, "#DCE8EE"); cil(x - 64, y, 6, 32, 32, 0.8, "#2F6FB5", plano); cil(x - 64, y, 6.8, 20, 20, 0.8, "#DCE8EE", plano); }
    if (t === "B") { cil(x, y, 0, 72, 72, 4, "#8D8578"); cil(x, y, 4, 64, 64, 2, "#E9DCC0"); cil(x, y, 6, 48, 48, 0.8, "#CF5638", plano); cil(x, y, 6.8, 34, 34, 0.8, "#E9DCC0", plano); }
    if (t === "." && (!amplio || !c)) [[-17, -15, 26], [14, -17, 30], [-13, 15, 31], [18, 13, 25], [1, 0, 16]].forEach(([a, b, w], k) => cil(x + a, y + b, 0, w, w, 3 + (k % 2), k % 2 ? "#A39C8E" : "#B8B09F", { rz: k * 25, r2: w * 0.86 }));
    /* Terreno libre: aquí irá el corral que compre */
    if (t === "." && amplio && c) { caja(x, y, 0, 172, 172, 0.8, "#A9BE6A", plano); for (const a of [-1, 1]) for (const b of [-1, 1]) { caja(x + a * 86, y + b * 86, 0, 6, 6, 16, "#B98652"); } caja(x, y, 0, 5, 5, 30, "#7A4C2C"); caja(x, y - 3, 26, 44, 4, 22, "#D9B679"); caja(x, y - 5.4, 32, 18, 1, 4, "#5F9A48", { br: 0.4 }); caja(x, y - 5.4, 25 + 4, 4, 1, 16, "#5F9A48", { br: 0.4 }); }
    if (t === "T") {
      caja(x, y, 0, 64, 64, 6, "#5F3D29"); /* cajón de madera con tierra */
      for (const s of [-1, 1]) { caja(x, y + s * 32, 0, 68, 5, 9, "#B98652"); caja(x + s * 32, y, 0, 5, 68, 9, "#B98652"); }
      for (let k = -1.5; k <= 1.5; k++) pon("cil", x, y + k * 14, 1, 10, 10, 56, "#7C5338", { eje: "x", id: "tierra" + i, ce: "#432818", br: 0.05 });
      pivote("brote" + i, x, y, 9);
      for (const a of [-17, 0, 17]) { cil(x + a, y, 9, 2.5, 2.5, 10, "#5FA043", { g: "brote" + i }); for (const s of [-1, 1]) bola(x + a + s * 4.5, y, 17, 10, 6, 4, "#79BF52", { g: "brote" + i, ry: s * -20 }); }
      for (const k of q.cultivos) { pivote(k + i, x, y, 9); for (const [a, b, e] of [[-16, -14, 1], [16, -15, 0.92], [-15, 15, 0.95], [16, 14, 1.05]]) PLANTAS[k](x + a, y + b, 9, e, { g: k + i }, lapiz); }
    }
    /* Farol: con poca luz aparece un toldo que le hace sombra */
    if (t === "F") {
      caja(x, y, 0, 70, 70, 3, "#B8B09F"); caja(x, y, 3, 60, 60, 0.8, "#D5CCB8", plano);
      cil(x, y - 20, 3, 13, 13, 4, "#3A3230"); cil(x, y - 20, 7, 4, 4, 28, "#3A3230"); caja(x, y - 20, 35, 14, 14, 15, "#8D8578", { id: "luz" + i, ce: "#FFD67A", luz: 34, br: 0.6 }); cil(x, y - 20, 50, 21, 21, 7, "#3A3230", { r2: 4 });
      const g = { g: "toldo" + i }; pivote("toldo" + i, x, y, 3); for (const a of [-31, 31]) for (const b of [-4, 31]) cil(x + a, y + b, 3, 3, 3, b > 0 ? 48 : 41, "#EFE1C3", g); for (let k = 0; k < 6; k++) caja(x - 30 + k * 12, y + 13, 46, 12, 46, 2.5, k % 2 ? "#F3ECDF" : "#3E6FA0", { ...g, rx: 10 }); caja(x, y + 13, 3.8, 66, 40, 0.8, "#5E584F", { ...g, ...plano });
    }
    /* Vivero de vidrio con su ventilador al frente */
    if (t === "W") {
      caja(x, y, 0, 72, 70, 4, "#8A5A35"); caja(x, y + 6, 4, 62, 46, 5, "#5F3D29");
      for (const [a, b] of [[-20, 0], [0, 14], [20, 0], [-20, 20], [20, 20]]) { cil(x + a, y + b, 9, 2.5, 2.5, 9, "#4C8A3A"); bola(x + a, y + b, 15, 14, 14, 11, "#5FA548"); bola(x + a, y + b - 3, 22, 7, 7, 6, "#D8466B"); }
      for (const a of [-32, 32]) for (const b of [-17, 29]) caja(x + a, y + b, 4, 3, 3, 34, "#EFE1C3"); for (const b of [-17, 29]) caja(x, y + b, 37, 67, 3, 3, "#EFE1C3"); caja(x, y + 6, 49, 67, 3, 3, "#EFE1C3");
      for (const s of [-1, 1]) caja(x, y + 6 + s * 12, 43, 66, 27, 1.5, "#BFE9F2", { a: 0.35, sin: true, rx: s * -26 }); caja(x, y + 29, 5, 62, 1.5, 32, "#BFE9F2", { a: 0.35, sin: true });
      ventilador(x, y - 22, 6, "pala" + i);
    }
    /* Secadero de cacao: tarima con granos y un techo que se cierra. Si llueve, tiene su nube */
    if (t === "S") {
      caja(x, y, 0, 72, 70, 7, "#8A5A35"); caja(x, y, 7, 66, 64, 1.5, "#D9B679"); for (let k = 0; k < 34; k++) bola(x - 27 + (k % 7) * 9 + (k % 3), y - 24 + Math.floor(k / 7) * 12, 8, 6, 4.5, 4, k % 3 ? "#7A3F22" : "#9A5B32", { rz: k * 40 });
      for (const a of [-33, 33]) for (const b of [-31, 31]) caja(x + a, y + b, 7, 3.5, 3.5, 36, "#EFE1C3"); for (const a of [-33, 33]) caja(x + a, y, 42, 3, 66, 3, "#EFE1C3"); caja(x + 33, y - 36, 34, 9, 7, 10, "#2B5FA8"); caja(x + 33, y - 41, 38, 12, 2, 3, "#F3ECDF");
      const g = { g: "techo" + i }; pivote("techo" + i, x, y, 45); for (let k = 0; k < 6; k++) caja(x, y - 30 + k * 12, 45, 76, 12, 3, k % 2 ? "#F3ECDF" : "#E2A02B", g);
      const n = { g: "lluvia" + i, br: 0.1 }; pivote("lluvia" + i, x, y, 140); for (const [a, b, w] of [[-18, 0, 34], [16, 3, 38], [0, -6, 42]]) bola(x + a, y + b, 132, w, w * 0.8, w * 0.6, "#9AA7B3", n); for (let k = 0; k < 12; k++) cil(x - 26 + (k * 19) % 53, y - 20 + (k * 13) % 41, 58 + (k * 23) % 62, 1.4, 1.4, 12, "#5FB6DA", { g: "lluvia" + i, sin: true });
    }
    /* Tanque de vidrio: el agua son seis capas que aparecen según el nivel; la raya verde es «lleno» */
    if (t === "N") {
      cil(x, y, 0, 66, 66, 4, "#8D8578"); cil(x, y, 4, 54, 54, 2, "#5E584F"); for (let n = 0; n < 6; n++) { pivote(`agua${i}_${n}`, x, y, 6 + n * 8); cil(x, y, 6 + n * 8, 49, 49, 8, n % 2 ? "#3F9DBB" : "#4AAAC8", { g: `agua${i}_${n}`, br: 0.8 }); }
      cil(x, y, 6, 54, 54, 54, "#CFEFF6", { a: 0.28, sin: true }); cil(x, y, 43, 55.5, 55.5, 2, "#4F9A4A", { br: 0.6 }); cil(x, y, 59, 57, 57, 3, "#B9BEC4", { a: 0.6, sin: true }); caja(x, y - 29, 6, 7, 3, 50, "#A83A32"); for (const a of [-2, 0, 2]) caja(x + a, y - 31, 8, 1, 1, 40, "#E8C45A", { br: 0.8 });
    }
    if (CORRAL[t]) {
      const m = amplio ? 88 : 41, pasos = amplio ? 4 : 2, C = CORRAL[t];
      caja(x, y, 0, m * 2, m * 2, 2, C.suelo || "#93BC5C", { br: 0.05 });
      for (let k = 0; k <= pasos; k++) for (const s of [-1, 1]) { const u = -m + (2 * m / pasos) * k; caja(x + u, y + s * m, 0, 5, 5, 22, "#EFE1C3"); if (k && k < pasos) caja(x + s * m, y + u, 0, 5, 5, 22, "#EFE1C3"); }
      for (const s of [-1, 1]) for (const z of [8, 16]) { caja(x, y + s * m, z, m * 2, 2.5, 3, "#EFE1C3"); caja(x + s * m, y, z, 2.5, m * 2, 3, "#EFE1C3"); }
      if (amplio && C.casa) C.casa(x, y + 56, 2, lapiz);
      const cx = amplio ? x - 52 : x - 18, cy = amplio ? y - 66 : y - 28; caja(cx, cy, 2, amplio ? 44 : 22, 12, 7, "#7A4C2C"); caja(cx, cy, 8.5, amplio ? 40 : 19, 8, 1.6, "#E8C45A", { g: "comida" + i }); pivote("comida" + i, x, y, 0);
      const px = amplio ? x + 50 : x + 20, py = amplio ? y - 62 : y - 24; pivote("producto" + i, px, py, 2); C.da(px, py, 2, { g: "producto" + i }, lapiz);
      for (let k = 0; k < rebano(t, amplio); k++) { const g = `animal${i}_${k}`; g0[g] = [0, 0, 0]; const w = T; T = [0, 0, 0]; C.uno(0, 0, 0, { g }, lapiz, k); T = w; }
    }
  }));

  /* Granero con base de piedra */
  con(-210, 258, 0, () => {
  const G = -190, [pared, puerta] = GRANEROS[q.granero].color;
  caja(G, 128, 0, 132, 94, 7, "#A39C8E"); caja(G, 128, 7, 124, 86, 57, pared); pon("techo", G, 128, 62, 146, 112, 46, "#5A3526"); caja(G, 128, 105, 146, 7, 4, "#3E2D28");
  caja(G, 84, 7, 46, 3, 44, "#F0E2C4"); caja(G, 82.6, 8, 38, 2, 39, puerta); for (const s of [-1, 1]) caja(G + s * 17, 81.4, 9, 4, 1.2, 50, "#F0E2C4", { ry: s * -41 }); caja(G, 81.2, 9, 3, 1.2, 37, "#F0E2C4");
  for (const a of [-44, 44]) { caja(G + a, 84, 26, 22, 3, 22, "#F0E2C4"); caja(G + a, 82.6, 29, 16, 1.4, 16, "#FFCF70", { br: 0.9 }); caja(G + a, 82, 23, 24, 5, 3, "#F0E2C4"); }
  for (const a of [-60, 60]) caja(G + a, 84.5, 7, 6, 3, 57, "#F0E2C4");
  for (const [a, b, z] of [[-104, 96, 0], [-104, 118, 0], [-104, 107, 18]]) { pon("cil", a, b, z, 21, 21, 26, "#D9AC48", { eje: "x", br: 0.05 }); pon("cil", a, b, z + 7, 7, 7, 26.6, "#B98A32", { eje: "x", br: 0.05 }); }

  });
  /* Con el nivel llegan el tanque (2), el molino (3) y el invernadero (5) */
  if (q.nivel > 1) con(20, 290, 0, () => {
  for (const a of [-17, 17]) for (const b of [-17, 17]) caja(92 + a, 142 + b, 0, 6, 6, 50, "#7A4C2C");
  caja(92, 142, 46, 56, 56, 4, "#8A5A35"); cil(92, 142, 50, 54, 54, 44, "#4A8FA8"); for (const z of [58, 82]) cil(92, 142, z, 56, 56, 3.5, "#2F657B"); cil(92, 142, 94, 62, 62, 20, "#4E3A33", { r2: 3 });

  });
  if (q.nivel > 2) con(230, 290, 0, () => {
  cil(218, 128, 0, 70, 70, 8, "#A39C8E"); cil(218, 128, 8, 60, 60, 96, "#E9D9B8", { r2: 40 }); cil(218, 128, 100, 47, 47, 5, "#8A5A35"); cil(218, 128, 105, 46, 46, 30, "#4E3A33", { r2: 3 });
  caja(218, 99, 8, 20, 5, 30, "#7A4C2C"); caja(218, 104, 60, 14, 4, 16, "#F0E2C4"); caja(218, 102.5, 62, 10, 3, 12, "#FFCF70", { br: 0.9 });
  pon("cil", 218, 104, 105, 8, 8, 22, "#4E3A33", { eje: "y" }); pivote("aspas", 218, 94, 112); bola(218, 91, 107, 11, 8, 11, "#CF5638", { g: "aspas" });
  for (let k = 0; k < 4; k++) { const r = k * 90; caja(218, 94, 112, 3.5, 3, 68, "#7A4C2C", { g: "aspas", ry: r }); caja(218, 92, 112, 17, 1.2, 60, "#F3E8CF", { g: "aspas", ry: r + 9 }); }

  });
  if (q.nivel > 4) con(290, 430, 0, () => {
    caja(0, 0, 0, 130, 78, 5, "#B8B09F"); for (const a of [-60, -20, 20, 60]) for (const b of [-36, 36]) caja(a, b, 5, 4, 4, 44, "#EFE1C3"); for (const b of [-36, 36]) caja(0, b, 47, 126, 4, 4, "#EFE1C3"); caja(0, 0, 70, 130, 4, 4, "#EFE1C3");
    for (const a of [-60, -20, 20, 60]) for (const s of [-1, 1]) caja(a, s * 18, 58, 4, 44, 3, "#EFE1C3", { rx: s * -32 });
    for (let a = -45; a <= 45; a += 18) { bola(a, -14, 5, 15, 15, 14, "#57A548"); bola(a, 14, 5, 15, 15, 17, "#6DB045"); }
    for (const s of [-1, 1]) { caja(0, s * 37, 5, 122, 1.5, 42, "#BFE9F2", { a: 0.32, sin: true }); caja(0, s * 18, 59, 124, 44, 1.5, "#BFE9F2", { a: 0.32, sin: true, rx: s * -32 }); }
    if (q.nivel > 7) ventilador(0, -42, 8, "palaLibre");
  });
  /* Las luces de la granja, desde que aprende a encenderlas */
  if (q.libre && q.nivel > 6) for (const [x, y] of [[292, 190], [292, -40], [-462, 20], [-160, -94], [100, -94]]) { cil(x, y, 0, 12, 12, 4, "#3A3230"); cil(x, y, 4, 4, 4, 50, "#3A3230"); caja(x, y, 54, 15, 15, 16, "#8D8578", { id: "luzLibre", ce: "#FFD67A", luz: 40, br: 0.6 }); cil(x, y, 70, 22, 22, 8, "#3A3230", { r2: 4 }); }

  /* Laguna con piedras, nenúfares, totoras y un pato */
  con(446, 92, 0, () => {
    cil(0, 0, 0, 196, 196, 1.4, "#CDB07E", plano); cil(0, 0, 1.4, 172, 172, 1, "#3F9DBB", { sin: true, br: 1 });
    for (const [a, w] of [[0.4, 21], [1.0, 14], [1.9, 18], [2.7, 13], [3.6, 20], [4.4, 14], [5.3, 22]]) bola(Math.cos(a) * 94, Math.sin(a) * 94, -3, w, w * 0.8, w * 0.7, "#A39C8E");
    for (const [x, y] of [[-40, 34], [-22, 46], [44, -28], [52, 20]]) cil(x, y, 2.4, 19, 19, 0.6, "#5FA550", plano);
    for (const [x, h] of [[-66, 34], [-58, 42], [-50, 30], [30, 36], [38, 44]]) { cil(x, 76, 0, 2, 2, h, "#5C8F3F"); cil(x, 76, h - 6, 5, 5, 14, "#7A4C2C"); }
    const P = { g: "pato" }; pivote("pato", 0, 0, 1); bola(0, 0, 1, 23, 15, 12, "#F6EEDB", P); bola(9, 0, 9, 11, 11, 11, "#F6EEDB", P); caja(16, 0, 13, 7, 5, 2.4, "#E8912B", P);
  });

  /* Árboles, cerca, arbustos y flores */
  const tronco = "#6E4A30";
  for (const [x, y, k] of [[-540, 470, 1.3], [-546, 380, 1], [-300, 496, 1.1], [-250, 460, 0.9], [170, 500, 1], [540, 490, 1.2], [536, 320, 1], [540, -130, 1.1], [500, -190, 0.9], [-540, -140, 1.1], [-544, -500, 1.2], [546, -500, 1.2]]) { cil(x, y, 0, 9 * k, 9 * k, 20 * k, tronco); cil(x, y, 14 * k, 52 * k, 52 * k, 34 * k, "#3E7F45", { r2: 16 * k }); cil(x, y, 34 * k, 42 * k, 42 * k, 28 * k, "#4B9150", { r2: 10 * k }); cil(x, y, 52 * k, 30 * k, 30 * k, 28 * k, "#5CA35A", { r2: 1 }); }
  for (const [x, y, k, c] of [[-150, 450, 1.3, "#7DB04A"], [60, 380, 1, "#7DB04A"], [548, 210, 1, "#E0A03A"], [-544, 20, 1.1, "#E0A03A"], [-540, -330, 1.1, "#7DB04A"], [544, -340, 1, "#7DB04A"]]) { cil(x, y, 0, 9 * k, 9 * k, 30 * k, tronco); bola(x, y, 22 * k, 50 * k, 48 * k, 42 * k, c); bola(x + 13 * k, y - 10 * k, 30 * k, 30 * k, 30 * k, 26 * k, c); }
  for (let x = -560; x <= 560; x += 70) caja(x, 530, 0, 6, 6, 27, "#EFE1C3"); for (const z of [9, 19]) caja(0, 530, z, 1126, 2.5, 4, "#EFE1C3");
  for (const [x, y, w] of [[-500, 350, 30], [-316, 352, 26], [230, 350, 26], [20, 350, 24], [-560, 210, 26], [350, 190, 24], [540, -20, 28], [-556, -230, 26]]) bola(x, y, -3, w, w * 0.9, w * 0.75, "#5C9C48");
  [[-480, 60], [-492, 72], [-500, -30], [-490, -240], [-502, -252], [330, 150], [338, 164], [500, -40], [512, -52], [520, -260], [-20, 340], [120, 344], [132, 336], [-200, -512], [-188, -520], [210, -515], [380, -518], [392, -510]].forEach(([x, y], i) => { cil(x, y, 0, 2.4, 2.4, 11, "#4C8A3A"); bola(x, y, 9, 12, 12, 8, ["#EFB02E", "#F3ECDC", "#DE6A7E"][i % 3]); });
  /* Mientras no hay corrales, adelante es campo abierto: matas de pasto alto */
  if (!q.libre || q.nivel < 2) for (let k = 0; k < 26; k++) { const x = -430 + (k * 137) % 860, y = Y0 - mapa.length * PASO - 60 - (k * 83) % 330; if (y > -510) for (const a of [-3, 0, 3]) caja(x + a, y, 0, 1.6, 1.6, 9, "#6BA84A", { ry: a * 6 }); }

  /* Adornos que compró */
  if (q.adornos.includes("espanta")) { const x = -492, y = 150; cil(x, y, 0, 4, 4, 58, "#8A5A35"); caja(x, y, 36, 50, 4, 4, "#8A5A35"); caja(x, y, 24, 22, 11, 24, "#3E7CB0"); for (const a of [-1, 1]) { caja(x + a * 17, y, 33, 14, 9, 10, "#3E7CB0"); bola(x + a * 26, y, 35, 7, 7, 7, "#E8C45A"); } caja(x, y - 6, 27, 9, 1, 9, "#E0A530"); bola(x, y, 47, 18, 17, 17, "#EBCB9A"); for (const a of [-3.5, 3.5]) bola(x + a, y - 8, 55, 2.5, 2.5, 3, "#2B2320"); cil(x, y, 60, 30, 30, 2, "#C99A48"); cil(x, y, 62, 17, 17, 12, "#D9AC48", { r2: 9 }); }
  if (q.adornos.includes("banderines")) for (let k = 0; k <= 5; k++) { const x = -525 + k * 210, y = -524; cil(x, y, 0, 5, 5, 46, "#EFE1C3"); bola(x, y, 45, 9, 9, 9, "#CF5638"); if (k < 5) for (let i = 0; i < 10; i++) { const u = (i + 0.5) / 10, z = 43 - Math.sin(u * Math.PI) * 13; caja(x + u * 210, y, z, 22, 1.4, 1.4, "#6E4A30", { ry: Math.cos(u * Math.PI) * 11 }); caja(x + u * 210, y, z - 14, 11, 1.8, 14, ["#D8466B", "#F2B632", "#3E86B5", "#4F9A4A"][(i + k) % 4], { br: 0.4 }); } }
  if (q.adornos.includes("fuente")) { const x = 322, y = 246; cil(x, y, 0, 52, 52, 9, "#B8B09F"); cil(x, y, 9, 44, 44, 0.8, "#49A9C6", { sin: true, br: 1 }); cil(x, y, 5, 9, 9, 24, "#B8B09F"); cil(x, y, 27, 12, 12, 5, "#B8B09F", { r2: 28 }); cil(x, y, 32, 24, 24, 0.8, "#49A9C6", { sin: true, br: 1 }); cil(x, y, 32, 5, 5, 11, "#BFE9F2", { sin: true, a: 0.75, r2: 2 }); for (let i = 0; i < 6; i++) cil(x + Math.cos(i * 1.047) * 15, y + Math.sin(i * 1.047) * 15, 9, 2.4, 2.4, 21, "#BFE9F2", { sin: true, a: 0.6 }); }
  if (q.adornos.includes("faroles")) for (const x of [-230, 0, 230, 420]) { cil(x, 276, 0, 10, 10, 4, "#3A3230"); cil(x, 276, 4, 3.5, 3.5, 48, "#3A3230"); caja(x, 276, 52, 11, 11, 13, "#FFD98A", { br: 1, ce: "#FFE9B0", id: "focos", luz: 26 }); cil(x, 276, 65, 17, 17, 7, "#3A3230", { r2: 3 }); }
  if (q.adornos.includes("globo")) { const x = -40, y = 440, g = { g: "globo" }; g0.globo = [x, y, 120]; bola(x, y, 144, 64, 64, 62, "#CF5638", g); for (const [z, w] of [[158, 57], [171, 65], [185, 60]]) cil(x, y, z, w, w, 6, "#F2B632", { ...g, br: 0.3 }); cil(x, y, 137, 17, 17, 14, "#CF5638", { ...g, r2: 40 }); caja(x, y, 120, 16, 16, 11, "#A8713C", g); for (const a of [-7, 7]) for (const b of [-7, 7]) cil(x + a, y + b, 130, 1.2, 1.2, 10, "#4E3A33", g); }
  if (q.adornos.includes("tractor")) con(486, -300, 25, () => {
    caja(6, 0, 16, 54, 24, 18, "#CF3B2B"); caja(-18, 0, 16, 26, 30, 10, "#CF3B2B"); for (const a of [-29, -7]) for (const b of [-13, 13]) caja(a, b, 26, 3, 3, 30, "#26282C"); caja(-18, 0, 56, 32, 34, 4, "#CF3B2B"); caja(-18, 0, 26, 14, 14, 9, "#26282C"); cil(20, 6, 34, 4, 4, 20, "#26282C"); caja(33.5, 0, 19, 1.5, 18, 12, "#26282C");
    for (const b of [-19, 19]) { pon("cil", -18, b, 0, 40, 40, 11, "#26282C", { eje: "y" }); pon("cil", -18, b * 1.04, 10, 20, 20, 11, "#F2B632", { eje: "y" }); pon("cil", 24, b * 0.85, 0, 24, 24, 8, "#26282C", { eje: "y" }); pon("cil", 24, b * 0.9, 6, 12, 12, 8, "#F2B632", { eje: "y" }); }
  });
  if (q.adornos.includes("focos")) for (let k = 0; k <= 4; k++) { const x = -520 + k * 260, y = 324; cil(x, y, 0, 5, 5, 60, "#7A4C2C"); if (k < 4) for (let i = 0; i < 11; i++) { const u = (i + 0.5) / 11, z = 57 - Math.sin(u * Math.PI) * 18; caja(x + u * 260, y, z, 25, 1.4, 1.4, "#3A3230", { ry: Math.cos(u * Math.PI) * 13 }); if (i % 2) bola(x + u * 260, y, z - 8, 8, 8, 9, ["#F2B632", "#D8466B", "#3E86B5", "#5FA548"][(i + k) % 4], { id: "focos", ce: ["#FFD67A", "#FF8FAE", "#8FD0FF", "#B4F09A"][(i + k) % 4], luz: 12 }); } }
  if (q.adornos.includes("carreta")) con(468, -430, 20, () => {
    caja(0, 0, 18, 62, 36, 4, "#A8713C"); for (const s of [-1, 1]) { caja(0, s * 17, 22, 62, 3, 13, "#B98652"); caja(s * 30, 0, 22, 3, 36, 13, "#B98652"); for (const a of [-18, 18]) { pon("cil", a, s * 22, 0, 26, 26, 4, "#7A4C2C", { eje: "y" }); pon("cil", a, s * 22.6, 9, 8, 8, 5, "#E0A530", { eje: "y" }); } caja(48, s * 11, 18, 40, 3, 3, "#7A4C2C"); }
    for (const [a, b, c] of [[-18, -6, "#EE8F2E"], [0, 7, "#2F7D3A"], [17, -5, "#EE8F2E"], [-14, 9, "#DB3B26"], [6, -9, "#DB3B26"], [20, 9, "#E3C23A"]]) bola(a, b, 24, 17, 17, 16, c, { br: 0.5 });
  });
  for (const [k, z] of Object.entries(SUELTOS)) if (q.adornos.includes(k)) for (let n = 0; n < z.cuantos; n++) { const g = `suelto_${k}_${n}`; g0[g] = [0, 0, 0]; z.uno({ g }, lapiz, n); }
  if (q.adornos.includes("bote")) con(500, 48, 35, () => { bola(0, 0, -3, 58, 27, 20, "#A8713C"); caja(0, 0, 8, 44, 17, 3, "#7A4C2C"); for (const a of [-10, 9]) caja(a, 0, 10, 5, 21, 2.5, "#D9B679"); cil(2, 0, 9, 2.5, 2.5, 46, "#7A4C2C"); caja(12, 0, 20, 18, 1.5, 30, "#F3ECDF"); caja(12, -0.8, 28, 18, 1.5, 6, "#CF5638"); });
  if (q.adornos.includes("puesto")) con(174, 356, 0, () => {
    for (const a of [-29, 29]) for (const b of [-15, 15]) caja(a, b, 0, 4, 4, b > 0 ? 58 : 50, "#7A4C2C"); caja(0, -6, 0, 60, 24, 20, "#B98652"); caja(0, -6, 20, 64, 28, 3, "#D9B679"); for (let k = 0; k < 6; k++) caja(-30 + k * 12, 0, 53, 12, 46, 3, k % 2 ? "#F3ECDF" : "#D8466B", { rx: 12 });
    for (const [a, c] of [[-22, "#DB3B26"], [-7, "#EE8F2E"], [8, "#F2BE2E"], [22, "#5FA548"]]) { caja(a, -6, 23, 13, 20, 4, "#8A5A35"); for (const u of [-3, 3]) for (const v of [-6, 0, 6]) bola(a + u, -6 + v, 25, 6, 6, 6, c, { br: 0.6 }); }
  });
  if (q.sonda) { const g = { g: "sonda" }; g0.sonda = [0, 0, 0]; caja(17, 0, -25, 13, 15, 12, "#2558A6", g); for (const b of [-4.5, 4.5]) caja(17, b, -52, 2.5, 4, 28, "#D9DDE0", { ...g, br: 0.9 }); caja(17, 0, -32, 4, 13, 8, "#26282C", g); }

  /* Mascota */
  PERSONAJES[q.mascota](0, 0, 0, { g: "mascota" }, lapiz);
  }

  /* Dron: una sola pieza; solo giran las hélices */
  for (const [tipoDron, suf] of [[q.dron, ""], ...(q.ayudante ? [["ayudante", "2"]] : [])]) {
  if (MAQUINA[tipoDron]) { MAQUINA[tipoDron]({ g: "dron" }, ovalado(lapiz)); continue; }
  const d = { g: "dron" + suf }, [cuerpo, acento, borde] = { explorador: ["#4E8A4A", "#F2B632", "#2F5A34"], libelula: ["#2E9BE6", "#F3ECDF", "#1D3E6E"], semillero: ["#EFE4CC", "#E2792B", "#CF5638"], nube: ["#C9DDE6", "#3E86B5", "#2C6488"], colibri: ["#2F9A78", "#D8466B", "#1F6E57"], abejorro: ["#F0B52B", "#3A2E28", "#3A2E28"], halcon: ["#39424E", "#D93A2B", "#C9CDD2"], condor: ["#26282C", "#F3ECDF", "#CF5638"], pelicano: ["#F3ECDF", "#8D8578", "#E8A22B"], ayudante: ["#8FC4DC", "#2F6FB5", "#1F4E86"], fragata: ["#8E2436", "#26282C", "#F2B632"] }[tipoDron];
  bola(0, 0, -4, 46, 36, 24, cuerpo, { ...d, br: 0.8 }); cil(0, 0, 6, 47, 37, 2.5, borde, d);
  if (tipoDron === "semillero") { caja(-2, 0, 14, 30, 7, 7.5, acento, d); caja(-7, 0, 14, 8, 26, 6, acento, d); cil(-12, 0, 18, 1.8, 1.8, 16, "#22303A", d); bola(-12, 0, 33, 5, 5, 5, borde, d); }
  if (tipoDron === "nube") { for (const [a, b, w] of [[-10, 0, 26], [5, 7, 20], [3, -8, 19]]) bola(a, b, 9, w, w, w * 0.8, "#EDF3F5", { ...d, br: 0.4 }); cil(0, 0, -22, 27, 27, 14, acento, { ...d, r2: 33 }); }
  if (tipoDron === "abejorro") { for (const a of [-13, 1]) cil(a, 0, -3, 4, 4, 1, acento, d); for (const [a, w, h] of [[-14, 29.5, 19.5], [-4, 36.6, 24.4]]) pon("cil", a, 0, 8 - h / 2, h, w, 5, acento, { ...d, eje: "x" }); caja(0, 0, -34, 40, 30, 16, "#A8713C", d); for (const a of [-12, 12]) caja(a, 0, -35, 4, 31, 18, "#7A4C2C", d); for (const s of [-5, 5]) { cil(14, s, 14, 1.6, 1.6, 12, acento, { ...d, ry: 20 }); bola(18, s, 25, 4, 4, 4, acento, d); } }
  if (tipoDron === "halcon") { pon("cil", 28, 0, -1, 20, 14, 26, cuerpo, { ...d, eje: "x", r2: 3 }); for (const s of [-1, 1]) { caja(-14, s * 22, 5, 26, 20, 2.5, acento, { ...d, rz: s * -32 }); caja(-24, s * 7, 13, 17, 2.5, 13, acento, { ...d, ry: -20 }); } caja(4, 0, 17.5, 34, 5, 3, acento, d); }
  if (tipoDron === "condor") { for (const s of [-1, 1]) { for (const [a, w] of [[-6, 34], [-15, 28], [-23, 21]]) caja(a, s * (20 + w / 2), 7, 9, w, 2.5, a === -6 ? cuerpo : acento, { ...d, rz: s * -10 }); } pon("cil", 9, 0, -9, 27, 27, 7, acento, { ...d, eje: "x", br: 0.05 }); caja(-30, 0, 4, 24, 20, 2.5, cuerpo, d); caja(24, 0, 9, 9, 5, 6, borde, d); }
  if (tipoDron === "pelicano") { bola(26, 0, -22, 34, 20, 21, "#E8A22B", { ...d, br: 0.7 }); pon("cil", 40, 0, -6, 7, 13, 34, "#F2C14E", { ...d, eje: "x", r2: 4 }); for (const s of [-1, 1]) for (const [a, w] of [[-4, 26], [-14, 20]]) caja(a, s * (18 + w / 2), 7, 10, w, 2.5, a === -4 ? cuerpo : acento, d); caja(-27, 0, 5, 16, 15, 2.5, acento, d); }
  if (tipoDron === "fragata") { for (const s of [-1, 1]) { for (const [a, w] of [[-2, 36], [-11, 26]]) caja(a, s * (18 + w / 2), 7, 8, w, 2.5, a === -2 ? acento : borde, { ...d, rz: s * -22 }); caja(-34, s * 8, 6, 30, 5, 2.5, acento, { ...d, rz: s * -20 }); } pon("cil", 30, 0, 1, 6, 6, 20, borde, { ...d, eje: "x", r2: 2 }); bola(10, 0, -20, 20, 18, 16, "#D93A2B", { ...d, br: 0.8 }); }
  if (tipoDron === "explorador") { for (const s of [-1, 1]) caja(-4, s * 15, 10, 24, 5, 6, acento, d); caja(-20, 0, 12, 10, 22, 8, borde, d); } /* mochila y alforjas */
  if (tipoDron === "libelula") { pon("cil", -36, 0, 1, 8, 8, 46, cuerpo, { ...d, eje: "x" }); for (const a of [-52, -42, -32]) pon("cil", a, 0, 0.5, 9, 9, 3, acento, { ...d, eje: "x" }); for (const s of [-1, 1]) for (const a of [2, -13]) bola(a, s * 30, 12, 13, 44, 2, "#CFEFF6", { ...d, rz: s * (a > 0 ? -14 : 12), br: 1 }); }
  if (tipoDron === "colibri") { pon("cil", 34, 0, 3, 5, 5, 26, "#2B2B30", { ...d, eje: "x", rz: 180, r2: 1 }); for (const g of [-14, 0, 14]) caja(-30, g * 0.5, 7, 28, 6, 2.5, acento, { ...d, rz: g }); bola(-2, 0, 11, 26, 20, 13, acento, { ...d, br: 0.8 }); }
  bola(13, 0, -1, 24, 25, 15, "#22303A", { ...d, br: 1 }); for (const b of [-5, 5]) bola(23.6, b, 5, 4.5, 5, 5, "#6E8A92", { ...d, id: "ojos", ce: "#8CF3FF", luz: 9 });
  if (tipoDron !== "nube") { cil(0, 0, -15, 16, 16, 13, "#4A8FA8", { ...d, r2: 20 }); cil(0, 0, -19, 5, 5, 5, "#22303A", d); }
  for (const b of [-15, 15]) { pon("cil", 0, b, -20, 3, 3, 38, "#4E3A33", { ...d, eje: "x" }); for (const a of [-10, 10]) cil(a, b, -18, 2.4, 2.4, 18, "#4E3A33", d); }
  for (const r of [45, -45]) caja(0, 0, 5, 72, 5, 4, "#4E3A33", { ...d, rz: r });
  HELICES.forEach(([a, b], i) => {
    cil(a, b, 3, 9, 9, 10, acento, d); pon("cable", a, b, 13, 1, 1, 1, cuerpo, { ...d, r: 2.4, pts: aro(19.5) });
    const g = "h" + suf + i; g0[g] = [a, b, 14]; caja(a, b, 14, 34, 4, 1.4, "#3B2618", { g }); cil(a, b, 14, 5, 5, 3, borde, { g });
    cil(a, b, 14.5, 36, 36, 0.6, "#FFFFFF", { g: "discos" + suf, a: 0.22, sin: true });
  });
  }
  for (let k = 0; k < 14; k++) bola(Math.cos(k * 2.4) * (6 + k * 1.3), Math.sin(k * 2.4) * (6 + k * 1.3), (k * 17) % 46, 4, 4, 7, "#3FA9CF", { g: "gotas", sin: true, br: 1 });
  for (const a of [-17, 0, 17]) bola(a, 0, 0, 6, 6, 5, "#F2D27A", { g: "semilla", sin: true });

  const grupos = Object.fromEntries(Object.entries(g0).map(([k, p]) => [k, [-p[0], -p[1], p[2]]])), v = vista(mapa, q.libre ? "todo" : "huerto");
  return { tam: [ANCHO, FONDO], camara: { yaw: q.bioma ? 1.68 : 1.98, pitch: q.bioma ? 0.78 : q.libre ? 0.66 : 0.62, dist: v.dist, centro: [v.cx, v.cy, 10] }, objetos: o, grupos };
}
/* Hacia dónde mira la cámara: «todo», «huerto» o «animales». En la computadora la tarjeta tapa la izquierda y se corre un poco */
function vista(mapa, que) {
  /* En un bioma hacen falta los números de los dos lados: el tablero entero va en el espacio que deja libre la tarjeta */
  if (M.bioma) { if (acostado()) return { dist: 1240, cx: 0, cy: 0 }; if (innerWidth < 800) return { dist: 1560, cx: 0, cy: 10 }; const an = innerWidth - 400, k = (innerHeight - 60) / 0.689, dist = Math.max(1240, 1110 * k / (an - 330)); return { dist, cx: 138 * dist / k, cy: -6 }; }
  const filas = mapa.map((q, f) => f).filter((f) => que === "todo" || deCorral(mapa[f]) === (que === "animales")), p = filas.flatMap((f) => [lugar(mapa, f, 0), lugar(mapa, f, mapa[f].length - 1)]);
  const x = p.map((q) => q[0]), y = p.map((q) => q[1]), an = Math.max(...x) - Math.min(...x), al = Math.max(...y) - Math.min(...y), celu = innerWidth < 800 || acostado(), dist = Math.max(660, 440 + an * 1.06, 510 + al * 1.1 + an * 0.25) * (celu ? 1.05 : !M.libre ? 1.14 : que === "todo" && al > 200 ? 1.08 : 1), corre = que === "animales" ? 0.02 : que === "todo" && al > 200 ? 0.01 : M.libre ? 0.11 : 0.14; /* en un ejercicio, el dron tiene que verse al empezar */
  return { dist, cx: -(Math.max(...x) + Math.min(...x)) / 2 + (celu ? 0 : dist * corre), cy: -(Math.max(...y) + Math.min(...y)) / 2 + (que === "animales" ? 10 : que === "todo" && al > 200 ? 45 : celu ? -10 : -20) };
}

/* Una planta de cada cultivo: cada parcela lleva cuatro. «e» es el tamaño y «g» el grupo que crece */
const PLANTAS = {
  tomate(x, y, z, e, g, { cil, bola }) { cil(x, y, z, 2, 2, 38 * e, "#C89B62", g); bola(x, y, z + 1, 27 * e, 25 * e, 21 * e, "#3F8A3A", g); bola(x + 1, y, z + 15 * e, 20 * e, 19 * e, 18 * e, "#57A548", g); for (const [q, w, h] of [[9, -9, 8], [-9, -8, 12], [3, -8.5, 21]]) bola(x + q, y + w, z + h * e, 9, 9, 8.5, "#DB3B26", { ...g, br: 0.8 }); },
  maiz(x, y, z, e, g, { cil, bola, caja }) { cil(x, y, z, 4, 4, 50 * e, "#5E9A3C", { ...g, r2: 2.5 }); for (const [r, h] of [[0, 8], [90, 14], [180, 20], [270, 27]]) caja(x + Math.cos(r / 57.3) * 2, y + Math.sin(r / 57.3) * 2, z + h * e, 5, 2, 20, "#6DB045", { ...g, rz: r, ry: 48 }); for (const [q, h] of [[5, 21], [-5, 28]]) { bola(x + q, y - 3, z + h * e, 8, 8, 16, "#F2BE2E", { ...g, br: 0.6 }); cil(x + q, y - 2, z + (h - 2) * e, 9, 9, 9, "#86BF55", { ...g, r2: 6 }); } cil(x, y, z + 48 * e, 2.5, 2.5, 9, "#D8B36A", { ...g, r2: 5 }); },
  calabaza(x, y, z, e, g, { cil, bola }) { for (const q of [-6, 6, 0]) bola(x + q, y, z, 15 * e, 23 * e, 18 * e, q ? "#E07B22" : "#EE8F2E", { ...g, br: 0.4 }); cil(x, y, z + 16 * e, 4, 4, 7, "#5E8A3C", { ...g, r2: 3 }); bola(x + 9, y + 7, z + 10, 15, 11, 3.5, "#5FA043", g); bola(x - 10, y + 6, z + 3, 14, 11, 3.5, "#5FA043", g); },
  zanahoria(x, y, z, e, g, { cil, caja }) { cil(x, y, z - 3, 13 * e, 13 * e, 10, "#E8772A", { ...g, r2: 9 * e }); for (const r of [0, 72, 144, 216, 288]) caja(x, y, z + 6, 3, 2, 21 * e, "#4FA045", { ...g, rz: r, ry: 24 }); },
  girasol(x, y, z, e, g, { cil, bola }) { cil(x, y, z, 3, 3, 42 * e, "#5E9A3C", g); bola(x + 6, y, z + 14 * e, 13, 6, 4, "#6DB045", g); bola(x - 6, y, z + 21 * e, 13, 6, 4, "#6DB045", g); cil(x, y - 3, z + 40 * e, 25, 25, 3, "#F4B81F", { ...g, rx: 58 }); cil(x, y - 5, z + 41 * e, 13, 13, 4, "#6B4024", { ...g, rx: 58 }); },
  sandia(x, y, z, e, g, { bola, cil }) { bola(x, y, z, 26 * e, 21 * e, 19 * e, "#2F7D3A", { ...g, br: 0.6 }); for (const q of [-7, 0, 7]) bola(x + q, y, z - 0.3, 5, (22.5 - Math.abs(q) * 0.55) * e, (20 - Math.abs(q) * 0.35) * e, "#8CC65A", { ...g, br: 0.5 }); cil(x + 12, y + 2, z + 11, 2.5, 2.5, 7, "#5E8A3C", g); bola(x - 9, y + 10, z + 3, 15, 10, 3.5, "#5FA043", g); bola(x + 9, y + 11, z + 3, 14, 10, 3.5, "#5FA043", g); },
  uva(x, y, z, e, g, { bola, caja }) { for (const a of [-11, 11]) caja(x + a, y + 3, z, 2.5, 2.5, 36 * e, "#8A5A35", g); caja(x, y + 3, z + 34 * e, 27, 3, 2.5, "#8A5A35", g); for (const [a, h] of [[-9, 29], [0, 33], [9, 29]]) bola(x + a, y + 2, z + h * e, 14, 12, 9, "#5A9A3E", g); for (const s of [-6.5, 6.5]) for (const [a, h] of [[-3, 24], [3, 24], [0, 19], [-2, 15], [2, 14], [0, 9]]) bola(x + s + a, y - 3, z + h * e, 6.5, 6.5, 6.5, "#7A3E93", { ...g, br: 0.8 }); },
  pina(x, y, z, e, g, { bola, caja, cil }) { for (const r of [0, 60, 120, 180, 240, 300]) caja(x + Math.cos(r / 57.3) * 5, y + Math.sin(r / 57.3) * 5, z, 3, 4, 17 * e, "#4C9457", { ...g, rz: r, ry: 42 }); bola(x, y, z + 6, 17 * e, 17 * e, 25 * e, "#E3A02C", { ...g, br: 0.3 }); for (const h of [11, 17, 23]) cil(x, y, z + h * e, 17 * e, 17 * e, 1.6, "#B8761E", g); for (const r of [0, 72, 144, 216, 288]) caja(x, y, z + 29 * e, 2.5, 3.5, 14, "#5FA85A", { ...g, rz: r, ry: 20 }); },
  cacao(x, y, z, e, g, { cil, bola }) { cil(x, y, z, 4.5, 4.5, 34 * e, "#6E4A30", g); for (const [a, b, h, w] of [[-7, 2, 30, 18], [7, 3, 32, 18], [0, -2, 38, 19]]) bola(x + a, y + b, z + h * e, w, w * 0.9, 10, "#3F8A3A", { ...g, br: 0.5 }); for (const [a, b, h, c] of [[-5, -4, 13, "#D98A2B"], [5, -4, 18, "#C2542B"], [0, -6, 24, "#E3A02C"]]) bola(x + a, y + b, z + h * e, 7.5, 7.5, 14, c, { ...g, br: 0.6 }); },
  rosa(x, y, z, e, g, { cil, bola }) { for (const [a, b, h, c] of [[-7, 2, 30, "#D8304F"], [7, 1, 34, "#F08FA6"], [0, -6, 26, "#D8304F"]]) { cil(x + a, y + b, z, 2, 2, h * e, "#4C8A3A", g); bola(x + a + 3, y + b, z + h * 0.45, 9, 5, 3.5, "#5FA043", g); bola(x + a, y + b, z + h * e - 2, 12, 12, 11, c, { ...g, br: 0.5 }); cil(x + a, y + b, z + h * e + 7, 5, 5, 2.5, "#A81F3A", { ...g, r2: 6 }); } },
  banano(x, y, z, e, g, { cil, caja, bola }) { cil(x, y, z, 6, 6, 32 * e, "#8AA84E", { ...g, r2: 4.5 }); for (const r of [0, 60, 120, 180, 240, 300]) caja(x + Math.cos(r / 57.3) * 9, y + Math.sin(r / 57.3) * 9, z + 29 * e, 20, 6.5, 1.8, r % 120 ? "#4C9A44" : "#5FAF4E", { ...g, rz: r, ry: 22 }); for (const [a, h] of [[-3, 20], [2, 20], [-1, 15], [4, 15]]) bola(x + a, y - 6, z + h * e, 4.5, 6, 9, "#F2C832", { ...g, br: 0.7 }); },
  frutilla(x, y, z, e, g, { cil, bola }) { for (const [q, w] of [[-7, 2], [7, 3], [0, 8], [0, -1]]) bola(x + q, y + w, z + 3, 12 * e, 11 * e, 8 * e, "#4B9A44", g); for (const [q, w] of [[-7, -7], [4, -9], [10, -3]]) cil(x + q, y + w, z, 2.5, 2.5, 8.5, "#D9291C", { ...g, r2: 7.5, br: 0.8 }); bola(x, y + 2, z + 11 * e, 6, 6, 4, "#F6EEDB", g); },
};
/* Animales. uno: un animal parado en el origen y mirando a +x; da: su producto; suelo y casa: su corral.
   cuantos: los que viven en un corral grande. r: qué tan lejos caminan. */
const patas = (cil, g, xs, ys, h, w, c) => { for (const x of xs) for (const y of ys) cil(x, y, 0, w, w, h, c, g); };
const CORRAL = {
  G: { cuantos: 4, r: 58, casa(x, y, z, { caja, pon }) { caja(x, y, z + 8, 46, 34, 24, "#C98A4B"); pon("techo", x, y, z + 32, 54, 44, 18, "#8E2E20"); caja(x, y - 17.5, z + 10, 13, 1.5, 15, "#3B2618"); caja(x, y - 27, z + 3, 11, 22, 2, "#7A4C2C", { rx: 22 }); for (const a of [-18, 18]) for (const b of [-12, 12]) caja(x + a, y + b, z, 4, 4, 9, "#7A4C2C"); },
    uno(x, y, z, a, { cil, bola, caja }, k) { const c = ["#F3EAD6", "#B8683A", "#F3EAD6", "#5A4638"][k]; patas(cil, a, [0], [-3, 3], 6, 1.6, "#E8912B"); bola(0, 0, 5, 21, 16, 15, c, a); bola(-10, 0, 13, 7, 9, 10, c, a); bola(8, 0, 15, 10, 9, 11, c, a); caja(14, 0, 19, 5, 3, 2.5, "#E8912B", a); caja(8, 0, 25, 7, 2, 4, "#CF3B2B", a); for (const s of [-1, 1]) bola(11, s * 3.8, 20, 2, 2, 2.4, "#22201E", a); },
    da(x, y, z, p, { cil, bola }) { cil(x, y, z, 26, 26, 5, "#C99A48", p); for (const [q, w] of [[-5, -3], [5, -3], [0, 5]]) bola(x + q, y + w, z + 3, 8, 8, 10, "#FBF3E2", p); } },
  P: { cuantos: 4, r: 30, agua: true, casa(x, y, z, { cil }) { cil(x, y - 52, z, 112, 112, 0.8, "#CDB07E", { sin: true }); cil(x, y - 52, z + 0.8, 98, 98, 0.8, "#49A9C6", { sin: true, br: 1 }); },
    uno(x, y, z, a, { bola, caja, cil }, k) { const m = k % 2; bola(0, 0, 1, 24, 15, 12, m ? "#B99A6B" : "#EFE8DA", a); bola(-12, 0, 6, 9, 8, 6, m ? "#8A6C44" : "#EFE8DA", a); if (!m) cil(8, 0, 9, 8, 8, 2.5, "#FBF3E2", a); bola(9, 0, 10, 11, 10, 11, m ? "#B99A6B" : "#2F7D54", a); caja(16, 0, 14, 8, 6, 2.2, "#E8A22B", a); for (const s of [-1, 1]) bola(11.5, s * 4, 16, 2, 2, 2.4, "#22201E", a); },
    da(x, y, z, p, { caja, cil }) { cil(x, y, z, 22, 22, 9, "#B98652", { ...p, r2: 26 }); for (const [r, q] of [[-24, -5], [0, 0], [24, 5]]) caja(x + q, y, z + 8, 4.5, 1.5, 19, "#FBF3E2", { ...p, ry: r, br: 0.4 }); } },
  O: { cuantos: 3, r: 58, casa: cobertizo("#6E8FA3"),
    uno(x, y, z, a, { cil, bola }) { patas(cil, a, [-9, 9], [-5, 5], 11, 3.5, "#3A322E"); const l = { ...a, br: 0.05 }; bola(0, 0, 8, 36, 25, 24, "#EFE8DA", l); for (const [q, w, h] of [[-10, 0, 17], [2, 4, 20], [9, -3, 17]]) bola(q, w, h, 17, 17, 14, "#F6F0E4", l); bola(20, 0, 17, 14, 11, 13, "#3A322E", a); for (const s of [-7, 7]) bola(18, s, 23, 5, 8, 4, "#3A322E", a); bola(17, 0, 26, 11, 11, 8, "#F6F0E4", l); for (const s of [-1, 1]) bola(25, s * 3.6, 24, 2.4, 2.4, 2.8, "#FBF3E2", a); },
    da(x, y, z, p, { bola, cil }) { bola(x, y, z, 26, 23, 19, "#F6F0E4", { ...p, br: 0.05 }); cil(x, y, z + 7, 27, 24, 3, "#D8466B", p); } },
  C: { cuantos: 3, r: 58, suelo: "#A9855A", casa(x, y, z, { caja, pon, cil }) { caja(x, y + 4, z, 62, 32, 24, "#A8713C"); pon("techo", x, y + 4, z + 24, 70, 42, 16, "#6E4A30"); caja(x, y - 12.5, z, 20, 1.5, 17, "#3B2618"); cil(x + 24, y - 78, z, 62, 50, 0.9, "#6E4A2E", { sin: true, br: 0.6 }); },
    uno(x, y, z, a, { cil, bola, caja }) { patas(cil, a, [-9, 9], [-5, 5], 9, 4.5, "#D98C8C"); bola(0, 0, 6, 36, 23, 22, "#EFA9A4", a); bola(17, 0, 10, 18, 17, 17, "#EFA9A4", a); caja(26, 0, 14, 5, 9, 7, "#D98C8C", a); for (const s of [-1, 1]) { bola(29, s * 2.2, 16.5, 1.6, 2, 2.6, "#8E4B4B", a); bola(22.5, s * 5, 20, 2.4, 2.4, 3, "#22201E", a); cil(14, s * 6, 23, 7, 5, 8, "#D98C8C", { ...a, r2: 1.5 }); } bola(-18, 0, 17, 5, 5, 6, "#D98C8C", a); },
    da(x, y, z, p, { cil, bola }) { cil(x, y, z, 24, 24, 9, "#B98652", { ...p, r2: 30 }); for (const [q, w] of [[-7, 0], [6, 4], [3, -6]]) bola(x + q, y + w, z + 6, 12, 11, 9, "#4B342A", { ...p, br: 0.1 }); } },
  V: { cuantos: 3, r: 58, casa: cobertizo("#A33E2E"),
    uno(x, y, z, a, { caja, cil, bola }, k) { const m = k === 1 ? "#A8622F" : "#4B342A"; for (const s of [-12, 11]) for (const q of [-6, 6]) caja(s, q, 0, 5, 5, 13, "#EFE6D6", a); caja(-1, 0, 11, 37, 21, 20, "#F3ECDF", a); for (const s of [-1, 1]) for (const [q, h, w] of [[-10, 17, 12], [7, 22, 10]]) bola(q, s * 10.5, h, w, 3, w * 0.8, m, a); bola(-3, 1, 27, 17, 15, 6, m, a); caja(22, 0, 21, 14, 14, 15, "#F3ECDF", a); caja(30, 0, 21, 6, 13, 8, "#E8A79A", a); for (const s of [-1, 1]) { cil(20, s * 5, 35, 3, 3, 7, "#D9C9A4", { ...a, r2: 1 }); bola(20, s * 10, 30, 5, 9, 4, m, a); bola(29.5, s * 4, 30, 2.5, 2.5, 3, "#22201E", a); } cil(12, 0, 20, 7, 7, 6, "#E8B13A", a); bola(-6, 0, 8, 11, 10, 6, "#E8A79A", a); },
    da(x, y, z, p, { cil }) { for (const [q, w] of [[-9, 2], [9, -2]]) { cil(x + q, y + w, z, 14, 14, 16, "#C3CACF", { ...p, br: 0.9 }); cil(x + q, y + w, z + 16, 14, 14, 4, "#C3CACF", { ...p, r2: 8, br: 0.9 }); cil(x + q, y + w, z + 20, 10, 10, 3, "#4A8FA8", p); } } },
  L: { cuantos: 3, r: 58, casa: cobertizo("#2F8A74"),
    uno(x, y, z, a, l, k) { const c = ["#F1E7D2", "#B98652", "#E3D3B4"][k], { cil, bola } = l; patas(cil, a, [-9, 9], [-5, 5], 16, 4.5, c); bola(0, 0, 11, 35, 21, 21, c, { ...a, br: 0.05 }); cil(14, 0, 20, 11, 11, 28, c, { ...a, r2: 9, br: 0.05 }); bola(17, 0, 43, 19, 12, 12, c, a); bola(25, 0, 44, 8, 8, 7, "#D9C6A2", a); for (const s of [-1, 1]) { cil(13, s * 4, 52, 4, 4, 11, c, { ...a, r2: 1.5 }); bola(21, s * 4.8, 49, 3, 3, 4, "#2B2320", a); } bola(-17, 0, 23, 9, 9, 9, c, a); },
    da(x, y, z, p, { bola, caja }) { for (const [q, w, h, c] of [[-8, 0, 0, "#CF3B2B"], [8, 0, 0, "#F2B632"], [0, 2, 11, "#2F8A74"]]) bola(x + q, y + w, z + h, 16, 16, 15, c, { ...p, br: 0.05 }); } },
  K: { cuantos: 3, r: 58, casa: cobertizo("#8A5A35"),
    uno(x, y, z, a, { cil, bola, caja }, k) { const c = ["#9A5B32", "#E9DCC6", "#5A3A28"][k], m = ["#3B2618", "#B9A98C", "#22201E"][k]; patas(cil, a, [-13, 12], [-5.5, 5.5], 21, 5, c); patas(cil, a, [-13, 12], [-5.5, 5.5], 4, 6, m); bola(0, 0, 17, 42, 21, 21, c, a); caja(19, 0, 29, 12, 9, 26, c, { ...a, ry: 28 }); caja(31, 0, 45, 22, 9, 10, c, { ...a, ry: 24 }); caja(15, 0, 33, 5, 4, 26, m, { ...a, ry: 28 }); for (const s of [-1, 1]) { cil(23, s * 3, 55, 4, 4, 8, c, { ...a, r2: 1 }); bola(30, s * 4.8, 49, 2.8, 2.4, 3.4, "#22201E", a); } caja(-22, 0, 16, 5, 5, 22, m, { ...a, ry: -16 }); },
    da(x, y, z, p, { caja, bola }) { caja(x, y, z, 34, 22, 6, "#7A4C2C", p); bola(x, y, z + 2, 30, 20, 17, "#5F3D29", { ...p, br: 0.05 }); bola(x + 5, y, z + 14, 9, 5, 5, "#6DB045", p); } },
  A: { cuantos: 8, r: 46, vuela: true, casa(x, y, z, { caja, cil, bola }) { for (const [a, c] of [[-44, "#F2C84B"], [0, "#EFE4CC"], [44, "#8DB9D3"]]) { caja(x + a, y - 6, z, 28, 26, 6, "#7A4C2C"); caja(x + a, y - 6, z + 6, 26, 24, 15, c); caja(x + a, y - 6, z + 21, 26, 24, 13, c); caja(x + a, y - 6, z + 34, 31, 29, 4, "#B9BEC4"); caja(x + a, y - 18.6, z + 8, 13, 1.5, 3, "#3B2618"); } for (const [a, b, c] of [[-60, -60, 0], [-20, -72, 1], [16, -54, 2], [58, -78, 0], [-44, -92, 2], [34, -104, 1], [-4, -118, 0]]) { cil(x + a, y + b, z, 2, 2, 12, "#4C8A3A"); bola(x + a, y + b, z + 10, 13, 13, 8, ["#D8466B", "#F2B632", "#8A62B5"][c]); } },
    uno(x, y, z, a, { bola, cil }) { bola(0, 0, 0, 11, 8, 8, "#F2B632", a); cil(-1, 0, 0.4, 3, 8.4, 7.4, "#3B2618", a); bola(5.5, 0, 1.5, 5.5, 5.5, 5.5, "#3B2618", a); for (const s of [-1, 1]) bola(-1, s * 5, 7, 6, 9, 1.4, "#FFFFFF", { ...a, a: 0.6, sin: true }); },
    da(x, y, z, p, { cil }) { for (const [q, w] of [[-9, 0], [9, 2]]) { cil(x + q, y + w, z, 15, 15, 15, "#E8A22B", { ...p, br: 1 }); cil(x + q, y + w, z + 15, 13, 13, 4, "#EFE4CC", p); } } },
};
function cobertizo(techo) { return (x, y, z, { caja }) => { for (const a of [-38, 0, 38]) { caja(x + a, y + 14, z, 5, 5, 44, "#8A5A35"); caja(x + a, y - 14, z, 5, 5, 36, "#8A5A35"); } caja(x, y + 16, z + 4, 80, 2, 30, "#B98652"); caja(x, y, z + 39, 94, 44, 4, techo, { rx: 14 }); caja(x + 18, y + 6, z, 26, 13, 11, "#D9AC48", { br: 0.05 }); }; }
const rebano = (t, amplio) => (amplio ? CORRAL[t].cuantos : t === "A" ? 3 : 1);
/* Cada animal da vueltas lentas por su corral, separado de los demás, y a ratos se para */
function pasear(mundo, mapa, t) {
  mapa.forEach((fila, f) => fila.forEach((a, c) => {
    const C = CORRAL[a]; if (!C) return; const amplio = deCorral(fila), n = rebano(a, amplio), [x, y] = lugar(mapa, f, c), r = amplio ? C.r : n > 1 ? 20 : 7, ry = amplio ? (C.agua ? r : r * 0.6) : r * 0.5, cy = amplio ? (C.agua ? y + 4 : y - 14) : y + 6;
    for (let k = 0; k < n; k++) {
      const s = t / (C.vuela ? 1500 : 6500) + f * 2 + c, w = s + Math.sin(s * 2 + f + k) * 0.3 + (k / n) * Math.PI * 2, px = x + Math.cos(w) * r, py = cy + Math.sin(w) * ry, anda = 1 + Math.cos(s * 2 + f) * 0.84;
      mundo.grupo(`animal${f}_${c}_${k}`, { x: -px, y: -py, z: C.vuela ? 34 + Math.sin(t / 260 + k * 2) * 7 : C.agua && amplio ? 3 : 2 + Math.abs(Math.sin(t / 130 + k)) * 1.3 * anda, rz: Math.atan2(Math.cos(w) * ry, -Math.sin(w) * r), esc: amplio ? 1 : a === "G" || a === "A" || a === "P" ? 1 : 0.85 });
    }
  }));
}
/* Animales libres: pasean sin corral. x, y: centro del paseo; rx, ry: qué tan lejos van; z: altura si vuelan */
const SUELTOS = {
  conejos: { cuantos: 4, x: -196, y: 382, rx: 74, ry: 26, ms: 7000, uno(g, { bola, cil }, k) { const c = ["#EFE8DA", "#B08A64", "#8D8780", "#EFE8DA"][k]; bola(0, 0, 1, 19, 13, 13, c, g); bola(-9, 0, 5, 6, 6, 6, "#FFFFFF", g); bola(9, 0, 7, 11, 10, 10, c, g); for (const s of [-1, 1]) { cil(7, s * 2.6, 15, 3.2, 3.2, 11, c, { ...g, r2: 2, ry: -14 }); bola(13, s * 3.4, 12, 1.9, 1.9, 2.4, "#22201E", g); bola(6, s * 5, 0, 7, 4, 3.5, c, g); } } },
  venados: { cuantos: 2, x: 466, y: -128, rx: 34, ry: 62, ms: 11000, uno(g, { bola, cil, caja }, k) { const c = "#A8693A"; for (const a of [-11, 11]) for (const b of [-4.5, 4.5]) cil(a, b, 0, 3.4, 3.4, 20, "#8A522B", g); bola(0, 0, 17, 36, 17, 18, c, g); bola(-1, 0, 16, 27, 12, 8, "#E9D3B0", g); bola(-18, 0, 25, 6, 6, 8, "#FFFFFF", g); caja(17, 0, 27, 8, 7, 22, c, { ...g, ry: 24 }); bola(25, 0, 43, 17, 10, 11, c, g); bola(32, 0, 44, 6, 6, 5, "#3B2618", g); for (const s of [-1, 1]) { bola(20, s * 7, 50, 4, 8, 4.5, c, g); bola(27, s * 4.4, 49, 2.5, 2.2, 3, "#22201E", g); if (!k) { cil(21, s * 4, 52, 2, 2, 17, "#D9C09A", { ...g, rx: s * -20 }); cil(23, s * 8, 60, 1.6, 1.6, 9, "#D9C09A", { ...g, ry: 38 }); } bola(-6 + s * 5, s * 6, 29, 3.5, 3, 2.5, "#F3E3C6", g); } } },
  guacamayos: { cuantos: 3, x: 10, y: 402, rx: 210, ry: 66, z: 128, ms: 3600, uno(g, { bola, caja, pon }, k) { const [c, a] = [["#D9342B", "#2F6FB5"], ["#2F6FB5", "#F2B632"], ["#3E9A4A", "#D9342B"]][k]; bola(0, 0, 0, 23, 11, 11, c, g); bola(11, 0, 3, 10, 9, 10, c, g); bola(14, 0, 4, 6, 7, 6, "#F3E8D2", g); pon("cil", 18, 0, 2, 4, 4, 6, "#26282C", { ...g, eje: "x", r2: 1 }); for (const s of [-1, 1]) { caja(0, s * 13, 7, 12, 20, 1.8, c, { ...g, rx: s * 16 }); caja(-3, s * 25, 10, 9, 10, 1.6, a, { ...g, rx: s * 16 }); caja(-20, s * 2, 3, 24, 3, 1.6, s > 0 ? c : a, { ...g, rz: s * -5 }); bola(14.5, s * 3.3, 7, 1.8, 1.6, 2.2, "#22201E", g); } } },
};
function sueltos(mundo, t) {
  for (const [k, z] of Object.entries(SUELTOS)) for (let n = 0; n < z.cuantos && mundo.grupos[`suelto_${k}_${n}`]; n++) {
    const w = t / z.ms + Math.sin(t / z.ms * 2 + n) * (z.z ? 0.1 : 0.4) + n / z.cuantos * Math.PI * 2, r = z.z ? 1 - n * 0.12 : 1;
    mundo.grupo(`suelto_${k}_${n}`, { x: -z.x - Math.cos(w) * z.rx * r, y: -z.y - Math.sin(w) * z.ry * r, z: z.z ? z.z + n * 16 + Math.sin(t / 300 + n) * 5 : 1 + (k === "conejos" ? Math.abs(Math.sin(t / 190 + n)) * 5 : 0), rz: Math.atan2(Math.cos(w) * z.ry, -Math.sin(w) * z.rx) });
  }
}
const PERSONAJES = {
  robot(x, y, z, g, { bola, caja, cil, pon }) { for (const s of [-10, 10]) for (const a of [-9, 9]) pon("cil", a, s, 0, 11, 11, 6, "#26282C", { ...g, eje: "y" }); caja(0, 0, 6, 27, 18, 15, "#E2792B", g); caja(0, 0, 20, 23, 15, 2.5, "#F3ECDF", g); cil(2, 0, 22, 7, 7, 5, "#6E6A62", g); caja(3, 0, 26, 21, 21, 17, "#B9C6CE", g); caja(14, 0, 29, 1.5, 17, 11, "#22303A", { ...g, br: 0.9 }); for (const s of [-1, 1]) { bola(15, s * 4.4, 32.5, 2, 4.5, 5, "#8CF3FF", { ...g, br: 1 }); cil(3, s * 12, 31, 5, 5, 6, "#E2792B", g); } cil(3, 0, 43, 1.8, 1.8, 9, "#26282C", g); bola(3, 0, 51, 5, 5, 5, "#D93A2B", g); },
  perro(x, y, z, g, { cil, bola, caja }) { for (const s of [-8, 8]) for (const q of [-5, 5]) cil(s, q, 0, 4.5, 4.5, 10, "#B9783F", g); bola(0, 0, 6, 28, 17, 16, "#C88A4E", g); bola(7, 0, 5, 12, 14, 13, "#F3E6CF", g); bola(16, 0, 15, 18, 17, 17, "#C88A4E", g); bola(24, 0, 16, 11, 10, 8, "#F3E6CF", g); bola(29, 0, 20, 4, 5, 4, "#2B2320", g); for (const s of [-1, 1]) { bola(14, s * 9, 15, 8, 4, 15, "#7A4A28", g); bola(23.5, s * 4.5, 24, 3, 3, 4, "#2B2320", g); } cil(9, 0, 13, 13, 13, 3, "#CF3B2B", g); caja(-13, 0, 15, 4, 4, 14, "#C88A4E", { ...g, ry: -35 }); },
  gato(x, y, z, g, { cil, bola, caja }) { for (const s of [-7, 7]) for (const q of [-4, 4]) cil(s, q, 0, 4, 4, 9, "#E3E0DA", g); bola(0, 0, 6, 26, 15, 14, "#6F7480", g); bola(14, 0, 13, 17, 17, 15, "#6F7480", g); bola(20, 0, 14, 8, 9, 6, "#F0EBE2", g); caja(23.6, 0, 18, 2, 3, 2, "#D8718A", g); for (const s of [-1, 1]) { cil(13, s * 5.5, 25, 7, 7, 8, "#6F7480", { ...g, r2: 1 }); bola(21, s * 4, 20, 3, 3.5, 4.5, "#8FD14F", g); } caja(-12, 0, 13, 3.5, 3.5, 20, "#6F7480", { ...g, ry: -12 }); cil(8, 0, 11, 12, 12, 2.5, "#3E86B5", g); },
  cuy(x, y, z, g, { bola, cil }) { for (const s of [-7, 7]) for (const q of [-4, 4]) cil(s, q, 0, 4, 4, 4, "#E8B7A6", g); bola(0, 0, 2, 29, 18, 16, "#F3E9D8", g); bola(-6, 0, 2.6, 19, 18.6, 16.4, "#A8622F", g); bola(13, 0, 4, 16, 15, 14, "#A8622F", g); bola(18, 0, 4.5, 9, 9, 9, "#F3E9D8", g); bola(22.4, 0, 9, 3, 3.5, 2.6, "#D8718A", g); for (const s of [-1, 1]) { bola(10, s * 7.5, 12, 6, 4, 6, "#D98C8C", g); bola(17.5, s * 5.6, 10.5, 3, 3, 3.6, "#22201E", g); } },
  tortuga(x, y, z, g, { bola, cil }) { for (const s of [-9, 9]) for (const q of [-7, 7]) cil(s, q, 0, 7, 7, 7, "#A9B568", g); bola(0, 0, 0, 34, 27, 24, "#6B7A35", { ...g, br: 0.4 }); cil(0, 0, 5, 35, 28, 3, "#4E5A28", g); for (const [a, b, h, w] of [[0, 0, 19, 13], [-10, 0, 15, 9], [9, 0, 16, 9], [0, 9, 14, 9], [0, -9, 14, 9]]) bola(a, b, h, w, w, 6, "#8C9C48", g); cil(17, 0, 7, 7, 7, 12, "#A9B568", { ...g, ry: 35 }); bola(24, 0, 13, 13, 11, 11, "#A9B568", g); for (const s of [-1, 1]) bola(27.5, s * 4, 19, 2.6, 2.6, 3, "#22201E", g); },
  oso(x, y, z, g, { cil, bola }) { for (const s of [-8, 8]) for (const q of [-5.5, 5.5]) cil(s, q, 0, 7, 7, 10, "#2E2826", g); bola(0, 0, 6, 32, 22, 21, "#2E2826", g); bola(16, 0, 13, 20, 20, 19, "#2E2826", g); bola(24, 0, 14, 10, 11, 9, "#E9D3A4", g); bola(28.5, 0, 19, 4, 5, 3.5, "#22201E", g); for (const s of [-1, 1]) { bola(13, s * 8, 28, 5, 7, 7, "#2E2826", g); bola(22.5, s * 5, 20.5, 5, 7, 8, "#E9D3A4", g); bola(25, s * 4.6, 23, 2.4, 2.8, 3.4, "#22201E", g); } },
  llama(x, y, z, g, { cil, bola, caja }) { for (const s of [-9, 9]) for (const q of [-5, 5]) cil(s, q, 0, 4.5, 4.5, 15, "#D9C6A2", g); bola(0, 0, 10, 34, 21, 21, "#F1E7D2", { ...g, br: 0.05 }); caja(-1, 0, 25, 17, 21, 6, "#CF3B2B", g); caja(-1, 0, 25.6, 5, 21.6, 6, "#F2B632", g); caja(4, 0, 25.6, 3, 21.6, 6, "#2F8A74", g); cil(14, 0, 19, 11, 11, 28, "#F1E7D2", { ...g, r2: 9, br: 0.05 }); bola(17, 0, 42, 19, 12, 12, "#F1E7D2", g); bola(25, 0, 43, 8, 8, 7, "#D9C6A2", g); for (const s of [-1, 1]) { cil(13, s * 4, 51, 4, 4, 11, "#F1E7D2", { ...g, r2: 1.5 }); bola(21, s * 4.6, 48, 3, 3, 4, "#2B2320", g); bola(14, s * 6.5, 39, 5, 5, 5, "#D8466B", g); } bola(-17, 0, 22, 9, 9, 9, "#F1E7D2", g); },
};

/* Un dron. El ayudante (s = "2") vuela más alto para no chocar con el primero */
function posarDron(mundo, v, t, s) {
  const x = v.x - (v.lado || 0) * 66, y = v.y - (v.lado || 0) * 30, z = v.z + (s ? Math.max(0, v.z - SUELO - 9) * 0.6 : 0) + (v.vuela ? Math.sin(t / 380 + (s ? 2 : 0)) * 1.6 : 0), inc = v.inc || 0, co = Math.cos(v.rz), se = Math.sin(v.rz), pon = (g, mas) => mundo.grupo(g + s, { x: -x, y: -y, z, rz: v.rz, ry: -inc, ...mas });
  pon("dron"); pon("discos", { ver: v.vuela ? 1 : 0 });
  HELICES.forEach(([a, b], i) => mundo.grupo("h" + s + i, { x: -x - a * co + b * se, y: -y - a * se - b * co, z: z + 14 - a * Math.sin(inc), rz: v.giro * (i % 3 ? 1 : -1) }));
}
/* Coloca lo que se mueve. «v» es lo que se ve: x, y, z y rumbo (rz) del dron, giro de hélices, gotas, semillas y mascota. */
function posar(mundo, v, t, activo = v) {
  posarDron(mundo, v, t, ""); const w = { ...activo, z: Math.max(82, activo.z) }, pon = (g, z, mas) => mundo.grupo(g, { x: -w.x, y: -w.y, z, ...mas });
  pon("gotas", SUELO + (1 - w.gotas) * (w.z - 60), { ver: w.gotas > 0 ? 1 : 0, esc: w.ancho ? 2 : 1 });
  pon("semilla", 8 + (1 - w.semilla) * (w.z - 26), { ver: w.semilla > 0 ? 1 : 0 });
  if (mundo.grupos.sonda) mundo.grupo("sonda", { x: -v.x + (v.lado || 0) * 66, y: -v.y + (v.lado || 0) * 30, z: v.z + (v.vuela ? Math.sin(t / 380) * 1.6 : 0), rz: v.rz });
  if (mundo.grupos.globo) mundo.grupo("globo", { z: 120 + Math.sin(t / 1400) * 6 });
  mundo.grupo("mascota", { x: -v.mx, y: -v.my, z: v.mz, rz: v.mrz });
  mundo.encender("ojos", v.vuela ? 1 : 0.25); mundo.encender("led", v.vuela ? 1 : 0.3);
}
