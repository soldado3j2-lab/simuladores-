/* La granja en 3D: solo datos para Mundo3D (motor del Banco) y los movimientos del dron. */
const PASO = 74, FILA = -92, X0 = -172, ALTO = 92, SUELO = 15;
const xDe = (casilla) => X0 + casilla * PASO;

function escena(m) {
  const o = [], pon = (f, x, y, z, w, d, h, c, mas) => o.push({ f, p: [x, y, z], t: [w, d, h], c, ...mas });
  const caja = (...a) => pon("caja", ...a), cil = (...a) => pon("cil", ...a), bola = (...a) => pon("esfera", ...a);
  /* Base de maqueta */
  caja(0, 0, -26, 664, 484, 14, "#A9744A", { tex: "madera", sin: true });
  caja(0, 0, -12, 640, 460, 12, "#8FC265", { tex: "pasto" });
  caja(30, -8, 0, 560, 44, 0.8, "#E3C58F", { sin: true });
  caja(-10, 70, 0, 40, 130, 0.8, "#E3C58F", { sin: true });

  /* La fila de trabajo */
  const grupos = { dron: [0, 0, 0], gotas: [0, 0, 0], semilla: [0, 0, 0], aspas: [218, 100, 112] };
  [...m.mapa].forEach((t, i) => {
    const x = xDe(i);
    if (t === "B") { cil(x, FILA, 0, 62, 62, 5, "#EFE3C8"); cil(x, FILA, 5, 46, 46, 1, "#D9583B", { sin: true }); cil(x, FILA, 6, 32, 32, 0.8, "#EFE3C8", { sin: true }); }
    if (t === ".") [[-17, -15, 26], [14, -17, 30], [-13, 15, 31], [18, 13, 25], [1, 0, 18]].forEach(([a, b, w], k) => cil(x + a, FILA + b, 0, w, w, 3 + (k % 2), k % 2 ? "#B9B2A3" : "#CBC4B4", { rz: k * 25 }));
    if (t === "T") {
      const agua = { id: "tierra" + i, ce: "#4A2B18" };
      caja(x, FILA, 0, 66, 66, 5, "#9C6B3F");
      for (let k = -2; k <= 2; k++) caja(x, FILA + k * 12, 4, 60, 8, 5, "#7E5230", agua);
      const b = "brote" + i, p = "planta" + i, z = 8; grupos[b] = grupos[p] = [x, FILA, z];
      for (const a of [-18, 0, 18]) { cil(x + a, FILA, z, 2.5, 2.5, 10, "#5FA043", { g: b }); bola(x + a + 4, FILA, z + 8, 9, 5, 4, "#7CC257", { g: b }); bola(x + a - 4, FILA, z + 8, 9, 5, 4, "#7CC257", { g: b }); }
      for (const [a, c] of [[-19, -12], [17, -14], [-15, 15], [19, 13]]) {
        cil(x + a, FILA + c, z, 3, 3, 26, "#4C8A3A", { g: p }); cil(x + a, FILA + c, z + 8, 24, 24, 26, "#4F9A45", { r2: 6, g: p });
        for (const [q, w, h] of [[9, 3, 11], [-8, -6, 14], [2, -9, 20], [-2, 8, 18]]) bola(x + a + q, FILA + c + w, z + h, 8, 8, 8, "#E2452F", { g: p, br: 0.7 });
      }
    }
  });

  /* Granero */
  caja(-190, 128, 0, 126, 88, 62, "#C4492F"); pon("techo", -190, 128, 62, 140, 104, 42, "#5B4334");
  caja(-190, 83, 0, 42, 3, 42, "#F3E6CB"); caja(-190, 81.5, 3, 34, 2, 36, "#8C3221"); caja(-190, 80.4, 19, 34, 1, 4, "#F3E6CB");
  for (const a of [-44, 44]) { caja(-190 + a, 83, 24, 20, 3, 20, "#F3E6CB"); caja(-190 + a, 81.6, 27, 14, 1.4, 14, "#FFD98A"); }
  for (const a of [-61, 61]) caja(-190 + a, 83.5, 0, 6, 3, 62, "#F3E6CB");
  for (const [a, b, z] of [[-104, 92, 0], [-104, 114, 0], [-104, 103, 18]]) pon("cil", a, b, z, 20, 20, 26, "#E9C15A", { eje: "x" });

  /* Molino */
  cil(218, 128, 0, 62, 62, 104, "#F1E4C9", { r2: 40 }); cil(218, 128, 104, 48, 48, 30, "#5B4334", { r2: 3 });
  caja(218, 98, 0, 20, 5, 32, "#8A5A35"); caja(218, 104, 62, 12, 4, 14, "#8A5A35");
  pon("cil", 218, 106, 107, 10, 10, 18, "#5B4334", { eje: "y" });
  for (let k = 0; k < 4; k++) { caja(218, 95, 112, 4, 3, 66, "#8A5A35", { g: "aspas", ry: k * 90 + 20 }); caja(218, 93, 112, 17, 1.5, 62, "#FBF2DD", { g: "aspas", ry: k * 90 + 27 }); }

  /* Tanque de agua */
  for (const a of [-17, 17]) for (const b of [-17, 17]) caja(92 + a, 142 + b, 0, 6, 6, 50, "#8A5A35");
  cil(92, 142, 50, 56, 56, 44, "#4E93B0"); cil(92, 142, 60, 58, 58, 4, "#36708A"); cil(92, 142, 82, 58, 58, 4, "#36708A"); cil(92, 142, 94, 62, 62, 18, "#5B4334", { r2: 4 });

  /* Laguna, árboles, cerca y flores */
  cil(-256, -160, 0, 78, 78, 1.4, "#E3C58F", { sin: true }); cil(-256, -160, 1.4, 66, 66, 1, "#5DB4D0", { sin: true, br: 0.9 });
  for (const [x, y, k] of [[-286, 40, 1], [-290, 190, 1.15], [20, 196, 1.1], [150, 196, 0.95], [288, 190, 1.1], [290, 30, 0.9], [276, -170, 1]]) {
    cil(x, y, 0, 10 * k, 10 * k, 22 * k, "#7A5233"); cil(x, y, 16 * k, 50 * k, 50 * k, 38 * k, "#4B8F4B", { r2: 14 * k }); cil(x, y, 40 * k, 38 * k, 38 * k, 40 * k, "#62A957", { r2: 1 });
  }
  for (let x = -300; x <= 300; x += 50) { caja(x, 218, 0, 6, 6, 26, "#F3E6CB"); if (x < 300) for (const z of [9, 19]) caja(x + 25, 218, z, 50, 3, 4, "#F3E6CB"); }
  [[-120, -178, 0], [-60, -196, 1], [10, -180, 2], [80, -198, 0], [150, -180, 1], [210, -200, 2], [60, 40, 1], [150, 50, 0], [-90, 40, 2], [-240, 50, 1]].forEach(([x, y, c]) => { cil(x, y, 0, 2, 2, 11, "#4C8A3A"); bola(x, y, 9, 10, 10, 7, ["#F2B632", "#F7F0E0", "#E8788A"][c]); });

  /* Dron: una sola pieza; solo giran las hélices */
  const d = { g: "dron" };
  caja(0, 0, 0, 34, 26, 13, "#F6EFE0", { ...d, br: 0.6 }); caja(0, 0, 13, 24, 18, 5, "#E08A2B", d); caja(17, 0, 3, 3, 18, 8, "#2A3440", { ...d, br: 0.9 });
  for (const b of [-4.5, 4.5]) bola(18.5, b, 5, 4, 4, 4, "#7FE3F0", { ...d, br: 1 });
  cil(0, 0, -11, 16, 16, 11, "#4E93B0", d); cil(0, 0, -15, 6, 6, 4, "#2A3440", d);
  for (const b of [-14, 14]) { caja(0, b, -17, 34, 3, 2.5, "#5B4334", d); for (const a of [-9, 9]) caja(a, b, -15, 2.5, 2.5, 16, "#5B4334", d); }
  caja(0, 0, 6, 70, 5, 4, "#5B4334", { ...d, rz: 45 }); caja(0, 0, 6, 70, 5, 4, "#5B4334", { ...d, rz: -45 });
  HELICES.forEach(([a, b], i) => {
    cil(a, b, 4, 9, 9, 10, "#E08A2B", d); const g = "h" + i; grupos[g] = [a, b, 14];
    caja(a, b, 14, 34, 4, 1.4, "#3B2618", { g }); cil(a, b, 14, 5, 5, 3, "#F6EFE0", { g });
  });
  for (let k = 0; k < 14; k++) bola(Math.cos(k * 2.4) * (6 + k * 1.3), Math.sin(k * 2.4) * (6 + k * 1.3), (k * 17) % 46, 4.5, 4.5, 6, "#5DB4D0", { g: "gotas", sin: true, br: 1 });
  for (const a of [-18, 0, 18]) bola(a, 0, 0, 6, 6, 5, "#F2D27A", { g: "semilla", sin: true });

  return { tam: [640, 460], camara: { yaw: -1.2, pitch: 0.62, dist: 960, centro: innerWidth < 800 ? [0, -20, 20] : [-50, -10, 20] }, objetos: o, grupos };
}
const HELICES = [[25, 25], [25, -25], [-25, 25], [-25, -25]];

/* Coloca todo lo que se mueve. «v» es lo que se ve: posición del dron, giro de hélices, gotas y semillas. */
function posar(mundo, v, t) {
  const z = v.z + (v.vuela ? Math.sin(t / 380) * 1.6 : 0), inc = v.inc || 0;
  mundo.grupo("dron", { x: v.x, y: FILA, z, ry: inc });
  HELICES.forEach(([a, b], i) => mundo.grupo("h" + i, { x: v.x + a, y: FILA + b, z: z + 14 - a * Math.sin(inc), rz: v.giro * (i % 3 ? 1 : -1), ry: inc }));
  mundo.grupo("gotas", { ver: v.gotas > 0 ? 1 : 0, x: v.x, y: FILA, z: SUELO + (1 - v.gotas) * (z - 60) });
  mundo.grupo("semilla", { ver: v.semilla > 0 ? 1 : 0, x: v.x, y: FILA, z: 8 + (1 - v.semilla) * (z - 26) });
}
