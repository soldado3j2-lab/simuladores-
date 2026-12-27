/* Las maquetas de los talleres: lo que la placa mueve en el mundo real. Cinco mundos son del Banco (motor/maquetas.js); aquí están los demás y lo que hace cada uno.
   anima(m, v, s, dt, t): m es el motor 3D; v, lo que pasa en la placa (rojo, amarillo y verde de 0 a 1; son; boton1; boton2; perilla de 0 a 1; corre); s, la memoria de la maqueta */
const caj = (p, t, c, mas) => ({ f: "caja", p, t, c, ...mas }), cil = (p, t, c, mas) => ({ f: "cil", p, t, c, ...mas }), esf = (p, t, c, mas) => ({ f: "esfera", p, t, c, ...mas }), techo = (p, t, c, mas) => ({ f: "techo", p, t, c, ...mas });
const foco = (id, p, d, luz = 40, mas) => esf(p, [d, d, d], { rojo: "#7A2A25", amarillo: "#7A6420", verde: "#1F6A3A" }[id], { id, ce: { rojo: "#FF3B30", amarillo: "#FFC60A", verde: "#2BD65B" }[id], luz, sin: true, si: id, ...mas });
const matita = (x, y, k = 1) => [cil([x, y, 0], [4 * k, 4 * k, 12 * k], "#8A5A2B"), esf([x, y, 9 * k], [24 * k, 24 * k, 24 * k], "#4FA85F"), esf([x + 3 * k, y - 2 * k, 22 * k], [15 * k, 15 * k, 15 * k], "#62BE71", { sin: true })];
const pared = (id, p) => caj(p, [12, 2.4, 14], "#F4F4F0", { si: id }), pulsador = (id, p, eje = "y") => cil(p, [7, 7, 2], "#D7262B", { eje, id, ce: "#FF9D92", luz: 14, si: id });
/* El mundo del Banco con más cosas encima */
const sobre = (k, mas, cambia = (o) => o) => ({ ...MUNDOS[k], objetos: [...MUNDOS[k].objetos.map(cambia), ...mas] }), renombra = (de) => (o) => (o.id in de ? { ...o, id: de[o.id] } : o);
const vistaM = (dist, z = 30, pitch = 0.5) => ({ yaw: 1.02, pitch, dist, centro: [0, 0, z] }), hacia = (s, k, meta, vel) => (s[k] = (s[k] || 0) + (meta - (s[k] || 0)) * Math.min(1, vel));
const luces = (m, v) => { for (const k of ["rojo", "amarillo", "verde"]) m.encender(k, v[k]); };
const MAQUETAS = {
  semaforo: {
    nombre: "Semáforo", mundo: sobre("semaforo", [], renombra({ roja: "rojo", amarilla: "amarillo" })),
    /* El auto frena antes de la raya si no hay verde. Si ya la pasó, sigue */
    anima(m, v, s, dt) { luces(m, v); s.x ??= -120; const tope = s.x < -14 && v.verde <= 0.4 ? Math.max(0, (-14 - s.x) * 2.2) : 75; s.x += Math.min(hacia(s, "vel", v.corre ? 75 : 0, dt * 4), tope) * dt; if (s.vel > tope) s.vel = tope; if (s.x > 170) s.x = -170; m.grupo("auto", { x: s.x, z: -Math.max(0, Math.abs(s.x) - 155) }); },
  },
  pista: {
    nombre: "Pista de baile", mundo: sobre("pista", []),
    anima(m, v, s, dt, t) { m.ponerDia(0.24); m.encender("bola", Math.max(v.rojo, v.amarillo, v.verde) * 0.5); for (const [k, l] of [["rojo", "R"], ["amarillo", "A"], ["verde", "V"]]) { m.encender("foco" + l, v[k]); m.encender("piso" + l, v[k] * 0.75); m.encender("haz" + l, v[k]); m.grupo("bail" + l, { esc: 2.5, z: Math.abs(Math.sin(t * 9)) * 16 * hacia(s, l, v[k], dt * 10) }); } },
  },
  mar: {
    nombre: "Faro y barco", mundo: { tam: [360, 260], camara: vistaM(430, 48, 0.42), grupos: { barco: [70, 40, 0] }, objetos: [
      caj([0, 0, -6], [360, 260, 6], "#3E8FB5", { sin: true }), ...[[-20, 90], [130, -70], [20, -85], [140, 95], [-140, 95]].map(([x, y]) => caj([x, y, 0], [34, 3, 0.8], "#8CC7DD", { sin: true })),
      cil([-90, -40, 0], [120, 120, 12], "#8A8F86", { r2: 48 }), cil([-90, -40, 12], [84, 84, 4], "#6FAE62"), ...[0, 1, 2, 3].map((i) => cil([-90, -40, 16 + i * 22], [38 - i * 4, 38 - i * 4, 22], i % 2 ? "#D8432F" : "#F6F2E8", { r2: 17 - i * 2 })),
      cil([-90, -40, 104], [36, 36, 4], "#3A3F47"), cil([-90, -40, 108], [16, 16, 20], "#5E5533", { id: "amarillo", ce: "#FFE58A", luz: 120, sin: true }), cil([-90, -40, 128], [28, 28, 14], "#D8432F", { r2: 1 }), caj([-58, -14, 16], [30, 24, 18], "#F0DDBB"), techo([-58, -14, 34], [34, 28, 10], "#C96F4A"),
      caj([70, 40, 0], [78, 30, 12], "#7A4B28", { g: "barco" }), caj([70, 40, 12], [84, 34, 4], "#A97C50", { g: "barco" }), caj([58, 40, 16], [30, 22, 18], "#F4F4F0", { g: "barco" }), caj([58, 51.5, 22], [20, 1, 8], "#5B9BD5", { g: "barco" }), cil([84, 40, 16], [4, 4, 46], "#6E4E30", { g: "barco" }), foco("rojo", [84, 40, 62], 15, 90, { g: "barco" }), foco("verde", [58, 40, 34], 9, 34, { g: "barco" })] },
    anima(m, v, s, dt, t) { m.ponerDia(0.3 + v.amarillo * 0.12); luces(m, v); m.grupo("barco", { z: Math.sin(t * 1.4) * 2.5, ry: Math.sin(t * 1.1) * 0.04 }); },
  },
  casa: {
    nombre: "Casa con timbre", mundo: sobre("timbre", [["rojo", -58], ["amarillo", -28], ["verde", 2]].flatMap(([k, x]) => [caj([x, 24, 90], [16, 4, 3], "#3A3F47", { si: k }), foco(k, [x, 28, 77], 14, 46)]).concat(pared("boton2", [-48, 23, 40]), pulsador("boton2", [-48, 24.6, 44])), (o) => (o.id === "boton" ? { ...o, id: "boton1", si: "boton1" } : o)),
    anima(m, v, s, dt, t) { luces(m, v); m.encender("boton1", v.boton1); m.encender("boton2", v.boton2); m.grupo("campana", { ry: v.son * Math.sin(t * 40) * 0.25 }); for (let i = 0; i < 3; i++) { const f = (t * 1.3 + i / 3) % 1; m.grupo("onda" + i, { esc: 1 + f * 4 }); m.encender("onda" + i, v.son * (1 - f)); } },
  },
  escalera: {
    nombre: "Escalera", mundo: { tam: [260, 200], camara: vistaM(400, 62, 0.4), grupos: { vecino: [0, 0, 0] }, objetos: [
      caj([0, 0, -6], [260, 200, 6], "#A9998A", { sin: true }), caj([0, -95, 0], [260, 10, 170], "#D9CDB8"), caj([-125, 0, 0], [10, 200, 170], "#CBBDA5"),
      ...Array.from({ length: 8 }, (_, i) => caj([58 - i * 18, -48, 0], [18, 74, 10 + i * 10], i % 2 ? "#B98B5E" : "#C79A6C")), caj([-102, -48, 0], [36, 74, 80], "#B98B5E"), caj([-102, -89, 80], [28, 2, 56], "#7A4B28"), esf([-93, -87, 104], [4, 4, 4], "#E8C24A"),
      ...Array.from({ length: 5 }, (_, i) => cil([58 - i * 36, -13, 10 + i * 20], [3, 3, 30], "#555C66")), caj([95, -89, 40], [16, 2, 20], "#F4F4F0"), cil([95, -87, 50], [9, 9, 2], "#D7262B", { eje: "y", id: "boton1", ce: "#FF9D92", luz: 18 }),
      cil([-20, -50, 150], [3, 3, 20], "#3A3F47"), cil([-20, -50, 138], [36, 36, 12], "#3A3F47", { r2: 6 }), foco("amarillo", [-20, -50, 126], 18, 90),
      cil([95, -40, 0], [16, 16, 30], "#2E6FCE", { g: "vecino" }), esf([95, -40, 29], [16, 16, 16], "#F2C9A0", { g: "vecino" }), esf([96.5, -41, 38], [15, 16, 10], "#4A2F1E", { g: "vecino" })] },
    /* El vecino espera abajo; sube con la luz y, si se apaga, se queda quieto donde está */
    anima(m, v, s, dt) { m.ponerDia(0.24 + hacia(s, "luz", v.amarillo, dt * 8) * 0.45); luces(m, v); m.encender("boton1", v.boton1); s.x = s.x === undefined || !v.corre && !v.amarillo ? 0 : s.x + (v.amarillo > 0.3 ? 62 * dt : 0); if (s.x > 200) s.x = 0; m.grupo("vecino", { x: -s.x, z: Math.max(0, Math.min(80, Math.ceil((s.x - 28) / 18) * 10)) }); },
  },
  fabrica: {
    nombre: "Fábrica", mundo: { tam: [320, 220], camara: vistaM(420, 36, 0.5), grupos: Object.fromEntries([0, 1, 2, 3].map((i) => ["caja" + i, [0, 0, 0]])), objetos: [
      caj([0, 0, -6], [320, 220, 6], "#8B97A3", { sin: true }), caj([0, -105, 0], [320, 10, 110], "#C9D2DA"), caj([0, 0, 0], [280, 40, 26], "#4E5864"), caj([0, 0, 26], [284, 44, 3], "#23272E"), ...[-1, 1].map((k) => caj([0, k * 23, 26], [284, 3, 7], "#F2C21E")),
      caj([-30, -10, 29], [54, 74, 48], "#2E6FCE"), caj([-30, 27.6, 29], [40, 0.6, 26], "#1B2430"), techo([-30, -10, 77], [58, 78, 12], "#1F4F98"), ...[0, 1, 2, 3].map((i) => caj([0, 0, 29], [20, 20, 18], i % 2 ? "#C79A6C" : "#B98B5E", { g: "caja" + i })),
      cil([80, -60, 0], [8, 8, 60], "#555C66"), cil([80, -60, 60], [22, 22, 4], "#3A3F47"), foco("verde", [80, -60, 64], 20, 60), foco("rojo", [80, -60, 86], 20, 60),
      caj([70, 78, 0], [70, 26, 34], "#DCE3E8"), pulsador("boton1", [54, 92, 14]), pulsador("boton2", [86, 92, 14])] },
    anima(m, v, s, dt) { luces(m, v); m.encender("boton1", v.boton1); m.encender("boton2", v.boton2); s.x = ((s.x || 0) + hacia(s, "vel", v.verde > 0.3 ? 60 : 0, dt * 7) * dt) % 280; for (let i = 0; i < 4; i++) m.grupo("caja" + i, { x: (s.x + i * 70) % 280 - 130 }); },
  },
  caja: {
    nombre: "Caja fuerte", mundo: sobre("cajaFuerte", [], (o) => (o.id === "llave1" ? { ...o, id: "amarillo", c: "#7A6420", ce: "#FFC60A" } : o.id === "llave2" ? { ...o, id: "verde", c: "#1F6A3A" } : o)),
    anima(m, v, s, dt) { luces(m, v); m.grupo("puerta", { rz: hacia(s, "a", v.verde > 0.2 || v.son ? 1.75 : 0, dt * 2.6) }); },
  },
  amanecer: {
    nombre: "Amanecer", mundo: { tam: [340, 240], camara: { yaw: 1.57, pitch: 0.2, dist: 400, centro: [0, 0, 52] }, grupos: { sol: [0, 0, 0] }, objetos: [
      caj([0, 0, -6], [340, 240, 6], "#7DBB6C", { sin: true }), ...[[-120, 150, 70], [-20, 190, 92], [90, 170, 78]].map(([x, a, z]) => esf([x, -80, -z / 2], [a, a, z], "#5C9A58")), esf([30, -100, -30], [54, 54, 54], "#8A6A2A", { id: "amarillo", ce: "#FFD34D", luz: 170, g: "sol", sin: true }),
      caj([-80, 30, 0], [60, 48, 40], "#F0DDBB"), techo([-80, 30, 40], [66, 54, 16], "#C96F4A"), caj([-80, 54.4, 0], [14, 1, 26], "#7A4B28"), ...matita(10, 40), ...matita(110, 10, 1.3), ...matita(70, 60, 0.8)] },
    anima(m, v, s, dt) { const k = hacia(s, "k", v.amarillo, dt * 3); m.ponerDia(0.12 + k * 0.88); m.encender("amarillo", v.amarillo); m.grupo("sol", { z: k * 120 }); },
  },
  calle: {
    nombre: "Calle", mundo: { tam: [360, 240], camara: vistaM(440, 40, 0.42), grupos: { vecino: [0, 0, 0] }, objetos: [
      caj([0, 0, -6], [360, 240, 6], "#7DAA6C", { sin: true }), caj([0, 50, 0], [360, 70, 1], "#4A5058", { sin: true }), ...[-140, -80, -20, 40, 100, 160].map((x) => caj([x, 50, 1], [26, 4, 0.6], "#F4F4F0", { sin: true })), caj([0, 0, 0], [360, 30, 4], "#C9C2B4"),
      ...[[-100, "#E8B98A", "#B5523A"], [20, "#A9C7D8", "#3F6E93"], [130, "#EBD9A8", "#8A5A3A"]].flatMap(([x, c, t]) => [caj([x, -68, 0], [80, 60, 56], c), techo([x, -68, 56], [90, 70, 26], t), caj([x - 16, -37.4, 0], [18, 1.4, 34], "#6E4427"), caj([x + 18, -37.4, 20], [20, 1.4, 18], "#5B7F96")]),
      cil([-40, 14, 0], [6, 6, 104], "#3A3F47"), caj([-40, 26, 100], [5, 30, 5], "#3A3F47"), foco("amarillo", [-40, 38, 90], 17, 150), foco("verde", [38, -36, 62], 11, 50), foco("rojo", [2, -36, 62], 11, 60), ...matita(-162, -20, 1.2), ...matita(76, -24),
      cil([0, 0, 4], [15, 15, 26], "#C2487A", { g: "vecino", si: "boton1" }), esf([0, 0, 30], [16, 16, 16], "#F2C9A0", { g: "vecino", si: "boton1" }), esf([-1, -1, 38], [16, 16, 10], "#4A2F1E", { g: "vecino", si: "boton1" }),
      cil([150, 0, 4], [15, 15, 26], "#2E6FCE", { id: "boton2", ce: "#7FB0F0", luz: 10, si: "boton2" }), esf([150, 0, 30], [16, 16, 16], "#F2C9A0", { si: "boton2" })] },
    /* Se hace de noche con el LDR, y el vecino pasa mientras presionan el botón 1 */
    anima(m, v, s, dt) { m.ponerDia(0.14 + hacia(s, "dia", v.luz, dt * 5) * 0.86); luces(m, v); m.encender("boton2", v.boton2); s.x = v.boton1 ? ((s.x ?? -150) + 70 * dt + 170) % 340 - 170 : s.x ?? -150; m.grupo("vecino", { x: s.x }); },
  },
  tanque: {
    nombre: "Tanque de agua", mundo: { tam: [300, 220], camara: vistaM(470, 58, 0.36), grupos: { agua: [0, 0, 0] }, objetos: [
      caj([0, 0, -6], [300, 220, 6], "#9BB58A", { sin: true }), caj([0, 0, 0], [120, 100, 16], "#8A9099"), ...[[-57, 0, 4, 96], [57, 0, 4, 96]].map(([x, y, a, b]) => caj([x, y, 16], [a, b, 104], "#C3D4DE")), caj([0, -46, 16], [118, 4, 104], "#C3D4DE"), caj([0, 0, 0], [108, 88, 15], "#3FA9CF", { g: "agua" }),
      ...[0, 1, 2, 3].map((i) => caj([57, 47, 34 + i * 26], [8, 3, 3], "#B23A22")), caj([0, -2, 8], [122, 98, 8], "#6B727B"), cil([-95, -40, 0], [10, 10, 130], "#5B7382"), caj([-68, -40, 124], [60, 9, 9], "#5B7382"),
      cil([84, 34, 0], [8, 8, 70], "#3A3F47"), caj([84, 34, 66], [24, 14, 66], "#2A2E35"), ...["rojo", "amarillo", "verde"].map((k, i) => foco(k, [84, 43, 118 - i * 20], 15, 55)), ...matita(-110, 60, 1.2), ...matita(110, 70, 0.9)] },
    anima(m, v, s, dt) { luces(m, v); m.grupo("agua", { z: hacia(s, "n", v.perilla, dt * 6) * 98 }); },
  },
  velocidad: {
    nombre: "Carretera", mundo: { tam: [360, 220], camara: vistaM(500, 40, 0.4), grupos: { auto: [0, 0, 0], ...Object.fromEntries([0, 1, 2, 3, 4, 5].flatMap((i) => [["raya" + i, [0, 0, 0]], ["arbol" + i, [0, 0, 0]]])) }, objetos: [
      caj([0, 0, -6], [360, 220, 6], "#8DB678", { sin: true }), caj([0, 20, 0], [360, 84, 1], "#4A5058", { sin: true }), ...[0, 1, 2, 3, 4, 5].flatMap((i) => [caj([0, 20, 1], [28, 5, 0.8], "#F4F4F0", { g: "raya" + i, sin: true }), ...matita(0, i % 2 ? -72 : -52, 1.1).map((o) => ({ ...o, g: "arbol" + i }))]),
      caj([0, 40, 7], [72, 32, 14], "#D9412F", { g: "auto" }), caj([-4, 40, 21], [40, 28, 13], "#BFE0EE", { g: "auto" }), caj([-4, 40, 34], [40, 28, 3], "#D9412F", { g: "auto" }), ...[-22, 22].flatMap((x) => [24, 56].map((y) => cil([x, y, 1], [15, 15, 6], "#1B1E22", { eje: "y", g: "auto" }))),
      cil([10, -34, 0], [7, 7, 50], "#3A3F47"), caj([10, -34, 48], [82, 10, 30], "#20242B"), ...["verde", "amarillo", "rojo"].map((k, i) => foco(k, [-14 + i * 24, -27, 56], 16, 50))] },
    /* El carro no se va: lo que corre es la carretera, tan rápido como diga la perilla */
    anima(m, v, s, dt, t) { luces(m, v); s.x = ((s.x || 0) + (v.corre ? hacia(s, "vel", v.perilla * 420, dt * 3) : 0) * dt) % 360; for (let i = 0; i < 6; i++) { const x = (i * 60 - s.x + 720) % 360 - 180; m.grupo("raya" + i, { x }); m.grupo("arbol" + i, { x }); } m.grupo("auto", { x: -40 + v.perilla * 30, z: v.corre && v.perilla ? Math.abs(Math.sin(t * 18)) * 0.8 : 0 }); },
  },
  reversa: {
    nombre: "Garaje", mundo: { tam: [340, 220], camara: { yaw: 0.72, pitch: 0.5, dist: 520, centro: [-30, 0, 24] }, grupos: { auto: [0, 0, 0] }, objetos: [
      caj([0, 0, -6], [340, 220, 6], "#A7ACB2", { sin: true }), caj([-150, 0, 0], [14, 170, 78], "#C96F4A"), ...[-52, 52].map((y) => caj([-20, y, 0], [250, 4, 0.8], "#F2C21E", { sin: true })), caj([-138, 0, 0], [8, 80, 8], "#2A2E35"),
      caj([0, 0, 8], [84, 46, 18], "#2E6FCE", { g: "auto" }), caj([6, 0, 26], [44, 40, 17], "#BFE0EE", { g: "auto" }), caj([6, 0, 43], [44, 40, 3], "#2E6FCE", { g: "auto" }), ...[-26, 26].flatMap((x) => [-23, 23].map((y) => cil([x, y, 1], [19, 19, 7], "#1B1E22", { eje: "y", g: "auto" }))), ...[-15, 15].map((y) => caj([-42.4, y, 14], [1.5, 8, 6], "#E5432F", { g: "auto" })),
      caj([-142, -62, 30], [4, 24, 62], "#20242B"), ...["rojo", "amarillo", "verde"].map((k, i) => foco(k, [-138, -62, 74 - i * 18], 14, 60))] },
    anima(m, v, s, dt) { luces(m, v); m.grupo("auto", { x: -84 + hacia(s, "d", v.perilla, dt * 5) * 180 }); },
  },
  bus: {
    nombre: "Bus", mundo: { tam: [360, 220], camara: vistaM(410, 44, 0.42), grupos: { bus: [0, 0, 0], ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => ["raya" + i, [0, 0, 0]])) }, objetos: [
      caj([0, 0, -6], [360, 220, 6], "#8DB678", { sin: true }), caj([0, 0, 0], [360, 100, 1], "#4A5058", { sin: true }), caj([0, 78, 0], [360, 30, 4], "#C9C2B4"), ...[0, 1, 2, 3, 4, 5].map((i) => caj([0, 30, 1], [28, 4, 0.8], "#F4F4F0", { g: "raya" + i, sin: true })),
      caj([0, -8, 10], [200, 52, 26], "#2F8F6B", { g: "bus" }), caj([0, -8, 36], [200, 52, 28], "#D7EAF2", { g: "bus" }), caj([0, -8, 64], [204, 56, 6], "#F4F4F0", { g: "bus" }), ...[-96, -48, 0, 48, 96].map((x) => caj([x, 18.4, 36], [6, 1.4, 28], "#2F8F6B", { g: "bus" })), ...[-64, 64].flatMap((x) => [-34, 18].map((y) => cil([x, y, 1], [24, 24, 7], "#1B1E22", { eje: "y", g: "bus" }))),
      caj([24, 18.8, 12], [34, 1.6, 48], "#1F6A3A", { g: "bus", id: "verde", ce: "#2BD65B", luz: 40, si: "verde" }), caj([-40, 19.5, 66], [70, 3, 16], "#20242B", { g: "bus" }), foco("amarillo", [-40, 22, 67], 14, 60, { g: "bus" }),
      ...[["boton1", -72], ["boton2", 72]].flatMap(([k, x]) => [cil([x, 21, 24], [12, 12, 22], k === "boton1" ? "#C2487A" : "#2E6FCE", { g: "bus", si: k }), esf([x, 21, 46], [13, 13, 13], "#F2C9A0", { g: "bus", si: k }), pulsador(k, [x + 14, 21, 44])].map((o) => ({ ...o, g: "bus" }))),
      cil([140, 76, 4], [4, 4, 60], "#3A3F47"), caj([140, 76, 56], [30, 3, 22], "#2E6FCE")] },
    anima(m, v, s, dt, t) { luces(m, v); m.encender("boton1", v.boton1); m.encender("boton2", v.boton2); const va = v.corre ? v.vel : 0; s.x = ((s.x || 0) + hacia(s, "k", va * 260, dt * 4) * dt) % 360; for (let i = 0; i < 6; i++) m.grupo("raya" + i, { x: (i * 60 - s.x + 720) % 360 - 180 }); m.grupo("bus", { z: s.k > 8 ? Math.abs(Math.sin(t * 16)) * 0.9 : 0 }); },
  },
  refri: {
    nombre: "Refrigeradora", mundo: { tam: [280, 200], camara: { yaw: 1.2, pitch: 0.3, dist: 400, centro: [0, 0, 66] }, grupos: { puerta: [-43, 28, 0] }, objetos: [
      caj([0, 0, -6], [280, 200, 6], "#D8C7A6", { sin: true }), caj([0, -60, 0], [280, 8, 160], "#EADFC8"), caj([0, -26, 6], [92, 6, 134], "#E3E8EC"), ...[-43, 43].map((x) => caj([x, 0, 6], [6, 56, 134], "#E3E8EC")), caj([0, 0, 2], [92, 58, 6], "#C3CBD1"), caj([0, 0, 136], [92, 58, 5], "#C3CBD1"),
      ...[44, 78, 108].map((z) => caj([0, -2, z], [80, 46, 2.4], "#B9D3DF")), cil([-20, 4, 80.4], [15, 15, 22], "#F6F2E8"), cil([6, 2, 80.4], [13, 13, 20], "#D9412F"), esf([24, 4, 80], [17, 17, 17], "#F2A23A"), caj([-14, 2, 46.4], [30, 24, 12], "#F2D27A"), esf([20, 4, 46], [22, 22, 20], "#5FAF5A"), esf([-16, 4, 8], [26, 26, 22], "#7FBF5A"), esf([14, 4, 8], [20, 20, 20], "#D9412F"), caj([0, 2, 110.4], [44, 22, 12], "#A9C7D8"),
      foco("amarillo", [0, -8, 124], 13, 120), foco("rojo", [30, 0, 140], 16, 70),
      caj([0, 31, 6], [92, 6, 134], "#F4F7F9", { g: "puerta" }), caj([34, 36, 60], [5, 5, 36], "#8A939B", { g: "puerta" }), caj([95, -40, 0], [60, 36, 66], "#B98B5E"), caj([95, -40, 66], [64, 40, 5], "#7A4B28")] },
    /* Cerrada, la puerta presiona el botón */
    anima(m, v, s, dt) { luces(m, v); m.encender("rojo", v.rojo); m.grupo("puerta", { rz: hacia(s, "a", v.boton1 || !v.corre ? 0 : 1.9, dt * 6) }); },
  },
  tren: {
    nombre: "Paso a nivel", ancho: 3, mundo: { tam: [560, 220], camara: { yaw: 1.35, pitch: 0.36, dist: 300, centro: [10, 0, 26] }, grupos: { tren: [-250, 0, 0], auto: [60, 70, 0], barra: [96, 34, 26] }, objetos: [
      caj([0, 0, -6], [560, 220, 6], "#8DB678", { sin: true }), caj([60, 0, 0], [46, 220, 0.8], "#5B626B", { sin: true }), ...[-90, -62, 62, 90].map((y) => caj([60, y, 0.8], [3, 14, 0.4], "#F6F2E8", { sin: true })),
      ...Array.from({ length: 28 }, (_, i) => caj([-270 + i * 20, 0, 0.8], [8, 40, 2], "#7A5533", { sin: true })), ...[-11, 11].map((y) => caj([0, y, 2.8], [560, 3, 3], "#8A939B")),
      /* La caseta: aquí está el Arduino 1 */
      caj([-150, -62, 0], [62, 44, 42], "#F0DDBB"), techo([-150, -62, 42], [72, 54, 20], "#2E6FCE"), caj([-150, -39.5, 0], [16, 1.5, 28], "#7A4B28"), pared("boton1", [-172, -39, 14]), pulsador("boton1", [-172, -37.6, 18]), pared("boton2", [-128, -39, 14]), pulsador("boton2", [-128, -37.6, 18]),
      /* El cruce: aquí está el Arduino 2 */
      cil([20, 36, 0], [5, 5, 74], "#3A3F47"), caj([20, 37, 40], [20, 8, 58], "#23272E"), ...["rojo", "amarillo", "verde"].map((k, i) => foco(k, [20, 43, 80 - i * 18], 14, 60)), esf([20, 36, 100], [18, 18, 14], "#E8C24A", { id: "campana", ce: "#FFE58A", luz: 40 }),
      cil([96, 34, 0], [10, 10, 28], "#3A3F47"), ...Array.from({ length: 5 }, (_, i) => caj([88 - i * 15, 34, 24], [15, 4, 4], i % 2 ? "#F6F2E8" : "#D9412F", { g: "barra" })),
      caj([-250, 0, 8], [72, 26, 16], "#2F7A45", { g: "tren" }), caj([-270, 0, 24], [30, 26, 24], "#2F7A45", { g: "tren" }), caj([-270, 0, 48], [36, 30, 4], "#E8C24A", { g: "tren" }), caj([-270, 13.4, 30], [18, 0.8, 12], "#BFE0EE", { g: "tren" }), cil([-226, 0, 24], [10, 10, 16], "#23272E", { g: "tren" }),
      ...[-332, -410].flatMap((x, i) => [caj([x, 0, 8], [66, 26, 32], i ? "#E2792B" : "#D9412F", { g: "tren" }), caj([x, 0, 40], [70, 29, 3], "#F6F2E8", { g: "tren" }), ...[-18, 0, 18].map((d) => caj([x + d, 13.4, 22], [11, 0.8, 11], "#BFE0EE", { g: "tren" }))]),
      ...[-274, -228, -352, -312, -430, -390].map((x) => cil([x, 0, 8], [13, 13, 30], "#23272E", { eje: "y", g: "tren" })),
      caj([60, 70, 5], [24, 44, 11], "#D8537F", { g: "auto" }), caj([60, 72, 16], [21, 24, 10], "#BFE0EE", { g: "auto" }), ...[56, 85].map((y) => cil([60, y, 5], [10, 10, 27], "#23272E", { eje: "x", g: "auto" })),
      ...matita(-60, -70, 1.4), ...matita(180, -60, 1.6), ...matita(230, 70, 1.3), ...matita(-230, 80, 1.2), ...matita(140, 88, 1)] },
    /* Con rojo (o amarillo) baja la barrera y pasa el tren; con verde pasan los autos. Lo que ya empezó a cruzar termina */
    anima(m, v, s, dt, t) {
      luces(m, v); m.encender("boton1", v.boton1); m.encender("boton2", v.boton2); m.encender("campana", v.son * (0.5 + 0.5 * Math.sin(t * 40))); const alto = v.rojo > 0.3 || v.luz < 0.3;
      s.x ??= 90; s.y ??= 0; const cruza = s.x > 190 && s.x < 480; if (v.corre && (alto || cruza || s.x < 170)) s.x += dt * 190; if (s.x > 760) s.x = -60; m.grupo("tren", { x: s.x });
      m.grupo("barra", { ry: hacia(s, "b", alto || cruza ? 0 : 1.35, dt * 5) }); const pasa = v.corre && !alto && !cruza; if (pasa || (v.corre && s.y < -20)) s.y -= dt * 80; if (s.y < -210) s.y = 50; m.grupo("auto", { y: s.y });
    },
  },
  invernadero: {
    nombre: "Invernadero", mundo: { tam: [280, 220], camara: vistaM(430, 62, 0.42), grupos: { planta0: [-52, 0, 20], planta1: [0, 0, 20], planta2: [52, 0, 20], gotas: [0, 0, 0] }, objetos: [
      caj([0, 0, -6], [280, 220, 6], "#A9C98B", { sin: true }), caj([0, 0, 0], [190, 120, 3], "#D8C7A6"),
      ...[-92, 92].flatMap((x) => [-57, 57].map((y) => caj([x, y, 3], [6, 6, 96], "#F6F2E8"))), ...[-57, 57].map((y) => caj([0, y, 97], [190, 6, 5], "#F6F2E8")), ...[-92, 92].map((x) => caj([x, 0, 97], [6, 120, 5], "#F6F2E8")), ...[-92, -46, 0, 46, 92].flatMap((x) => [caj([x, -28, 114], [4, 62, 4], "#F6F2E8", { rx: 0.5 }), caj([x, 28, 114], [4, 62, 4], "#F6F2E8", { rx: -0.5 })]), caj([0, 0, 128], [190, 6, 5], "#F6F2E8"),
      caj([0, -58, 3], [184, 1.5, 92], "#BFE3EA"), caj([-93, 0, 3], [1.5, 112, 92], "#CDEAF0"),
      ...[-52, 0, 52].flatMap((x, i) => [caj([x, 0, 3], [42, 84, 15], "#A97C50"), caj([x, 0, 18], [36, 78, 2], "#5B3E28"), ...[-26, 0, 26].flatMap((y) => [cil([x, y, 20], [4, 4, 14], "#4B8B3B", { g: "planta" + i }), esf([x, y, 28], [24, 24, 20], i === 1 ? "#5FAF5A" : "#4FA85F", { g: "planta" + i }), esf([x + 6, y + 6, 32], [9, 9, 9], ["#D9412F", "#F2B632", "#8A5BB8"][i], { g: "planta" + i })])]),
      cil([0, 0, 88], [5, 5, 170], "#8A939B", { eje: "x" }), ...[-52, 0, 52].map((x) => foco("verde", [x, 0, 83], 9, 24)), ...[-52, 0, 52].flatMap((x) => [-14, 0, 14].map((d) => esf([x + d, d, 70], [5, 5, 8], "#5BB8E8", { g: "gotas", sin: true, si: "verde" }))),
      foco("amarillo", [0, 30, 88], 20, 120), cil([0, 30, 96], [28, 28, 7], "#3A3F47", { r2: 5, si: "amarillo" }), foco("rojo", [92, 57, 108], 16, 70), pared("boton1", [92, 61, 40]), pulsador("boton1", [92, 62.6, 44]), pared("boton2", [92, 61, 60]), pulsador("boton2", [92, 62.6, 64]),
      caj([118, -30, 0], [30, 30, 46], "#2E6FCE"), cil([118, -30, 46], [24, 24, 8], "#8CC7DD"), ...matita(-120, 80, 1.1), ...matita(122, 84, 1)] },
    /* La perilla es la tierra: seca, las plantas se encogen. Con el verde cae agua */
    anima(m, v, s, dt, t) { luces(m, v); m.encender("boton1", v.boton1); m.encender("boton2", v.boton2); m.ponerDia(Math.max(0.24 + v.luz * 0.76, 0.24 + v.amarillo * 0.3)); for (let i = 0; i < 3; i++) m.grupo("planta" + i, { esc: hacia(s, "p" + i, 1.05 - 0.3 * v.perilla, dt * 2 + 0.02), rz: 0 }); m.grupo("gotas", { z: v.verde ? -((t * 60) % 46) : 0, esc: v.verde ? 1 : 0.01 }); },
  },
  musica: {
    nombre: "Caja de música", mundo: { tam: [280, 210], camara: vistaM(400, 58, 0.4), grupos: { giro: [0, 6, 0], ...Object.fromEntries([0, 1, 2].map((i) => ["nota" + i, [0, 0, 0]])) }, objetos: [
      caj([0, 0, -6], [280, 210, 6], "#D8C7A6", { sin: true }), caj([0, 0, 0], [150, 110, 40], "#8E3B4F"), caj([0, 0, 40], [158, 118, 5], "#E8C24A"), caj([0, -57, 45], [150, 6, 82], "#A94B62"), caj([0, -53.6, 51], [132, 1, 68], "#BFE0EE"), ...[-50, 0, 50].map((x) => caj([x, 55.4, 14], [26, 1, 12], "#E8C24A")),
      cil([92, 0, 18], [6, 6, 30], "#C9A227", { eje: "x" }), cil([0, 6, 45], [58, 58, 5], "#F6F2E8"), cil([0, 6, 50], [5, 5, 14], "#F2C9A0", { g: "giro" }), cil([0, 6, 62], [42, 42, 14], "#F2A7C0", { r2: 6, g: "giro" }), cil([0, 6, 74], [13, 13, 16], "#D8537F", { g: "giro" }), caj([0, 6, 82], [46, 4, 4], "#F2C9A0", { g: "giro" }), esf([0, 6, 90], [16, 16, 16], "#F2C9A0", { g: "giro" }), esf([-2, 5, 98], [15, 15, 10], "#4A2F1E", { g: "giro" }),
      ...["rojo", "amarillo", "verde"].map((k, i) => foco(k, [-52 + i * 52, 46, 45], 16, 60)), ...[0, 1, 2].flatMap((i) => [esf([-56 + i * 56, -8, 118], [11, 9, 9], "#5B2D8E", { g: "nota" + i, id: "son" + i, ce: "#B98BFF", luz: 24, sin: true }), caj([-51 + i * 56, -8, 122], [2, 2, 20], "#5B2D8E", { g: "nota" + i, sin: true })])] },
    /* La bailarina gira solo mientras suena algo */
    anima(m, v, s, dt, t) { luces(m, v); s.r = (s.r || 0) + hacia(s, "vel", v.son ? 3.4 : 0, dt * 6) * dt; m.grupo("giro", { rz: s.r }); for (let i = 0; i < 3; i++) { const f = (t * 0.8 + i / 3) % 1; m.encender("son" + i, v.son * (1 - f)); m.grupo("nota" + i, { z: v.son ? f * 26 : 0, esc: v.son ? 1 : 0.01 }); } },
  },
  feria: {
    nombre: "Feria", mundo: { tam: [320, 220], camara: vistaM(450, 74, 0.32), grupos: { rueda: [-20, 0, 92] }, objetos: [
      caj([0, 0, -6], [320, 220, 6], "#8DB678", { sin: true }), caj([-20, 0, 0], [130, 60, 6], "#C9C2B4"), ...[-1, 1].flatMap((k) => [caj([-20 + k * 26, -14, 6], [6, 6, 88], "#5B7382"), caj([-20, -14, 88], [58, 6, 6], "#5B7382")]), cil([-20, 0, 86], [14, 14, 26], "#3A3F47", { eje: "y", g: "rueda" }),
      ...Array.from({ length: 4 }, (_, i) => { const a = i * Math.PI / 4; return [-1, 1].flatMap((k) => Array.from({ length: 6 }, (_, j) => caj([-20 + Math.cos(a) * k * (j + 1) * 10, 0, 90 + Math.sin(a) * k * (j + 1) * 10], [5, 4, 5], "#F6F2E8", { g: "rueda", sin: true }))); }).flat(),
      ...Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, k = ["rojo", "amarillo", "verde"][i % 3], p = [-20 + Math.cos(a) * 66, 0, 88 + Math.sin(a) * 66]; return foco(k, p, 9, 22, { g: "rueda", si: undefined }); }),
      ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + 0.2; return esf([-20 + Math.cos(a) * 52, 10, 82 + Math.sin(a) * 52], [18, 14, 16], ["#D9412F", "#2E6FCE", "#F2B632", "#2F8F6B"][i % 4], { g: "rueda" }); }),
      caj([104, 20, 0], [54, 44, 48], "#F0DDBB"), techo([104, 20, 48], [62, 52, 20], "#D9412F"), caj([104, 42.4, 22], [34, 1, 16], "#3A3F47"), pared("boton1", [84, 43, 6]), pulsador("boton1", [84, 44.6, 10]), ...matita(-130, 60, 1.2), ...matita(130, -60, 1.3)] },
    anima(m, v, s, dt) { m.ponerDia(0.3); luces(m, v); m.encender("boton1", v.boton1); s.r = (s.r || 0) + hacia(s, "vel", v.corre ? 0.6 : 0, dt * 2) * dt; m.grupo("rueda", { ry: s.r }); },
  },
  lampara: {
    nombre: "Lámparas", mundo: sobre("lampara", [cil([-110, -60, 26], [3, 3, 6], "#555C66", { si: "verde" }), foco("verde", [6, -44, 62], 16, 60), cil([6, -44, 60], [14, 14, 3], "#3A3F47", { si: "verde" }), caj([26, 6, 60], [18, 12, 3], "#F4F4F0", { si: "boton1" }), cil([26, 6, 63], [8, 8, 3], "#D7262B", { id: "boton1", ce: "#FF9D92", luz: 14, si: "boton1" })], (o) => (o.g === "perilla" || (o.p[0] === 80 && o.p[1] === 2) ? { ...o, si: "perilla" } : o.p[0] === 16 && o.p[1] === -2 ? { ...o, si: "-" } : o)),
    anima(m, v) { const f = Math.min(1, v.amarillo * 1.1); m.ponerDia(0.24 + f * 0.46); m.encender("pantalla", f * 0.8); m.encender("bombilla", f); m.encender("mesa", f * 0.6); m.encender("cono", f); m.encender("verde", v.verde); m.encender("boton1", v.boton1); m.grupo("perilla", { rz: 2.35 - v.perilla * 4.7 }); },
  },
};
let maqueta = null, memoria = {}, relojM = 0;
const maquetaDe = (m) => MAQUETAS[m.maqueta || TODAS[m.unidad].maqueta];
function montarMaqueta() {
  if (maqueta) maqueta.cerrar(); maqueta = null; memoria = {}; const caja = $("#maqueta"); caja.querySelector("canvas")?.remove(); if (!M.taller) return;
  const q = maquetaDe(M), hay = new Set([...M.leds, ...entradasDe(M)]), c = document.createElement("canvas"); c.setAttribute("aria-label", `Maqueta en 3D: ${q.nombre}. Arrastra para girarla.`); caja.prepend(c); $("#maqueta b").textContent = q.nombre;
  maqueta = Mundo3D.crear(c, { ...q.mundo, objetos: q.mundo.objetos.filter((o) => !o.si || hay.has(o.si)).map(({ si, ...o }) => o) }); $("#taller").classList.toggle("sin3d", !maqueta); if (!maqueta) return;
  encuadrar(); let de = null; c.onpointerdown = (e) => { de = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }; c.onpointermove = (e) => { if (!de) return; maqueta.girar(e.clientX - de[0], e.clientY - de[1]); de = [e.clientX, e.clientY]; }; c.onpointerup = c.onpointercancel = () => { de = null; };
  c.addEventListener("wheel", (e) => { e.preventDefault(); maqueta.acercar(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false }); cuadroMaqueta(0);
}
/* En un recuadro angosto la cámara se aleja para que la maqueta entre completa */
function encuadrar() { if (!maqueta) return; const c = $("#maqueta canvas"); maqueta.inicial(); /* las maquetas largas piden un recuadro ancho */ const largo = maquetaDe(M).ancho || 0.95; maqueta.cam.dist *= Math.max(1, Math.min(largo > 1 ? 3 : 1.7, largo * c.clientHeight / (c.clientWidth || 1))); }
/* La maqueta solo mira la placa: lo que está encendido y lo que se presiona. No cambia la calificación */
function cuadroMaqueta(dt) {
  if (!maqueta) return; const v = { corre: corriendo, son: estado.on[PITO] ? 1 : 0, boton1: 0, boton2: 0, perilla: 0, luz: 1 }; if (corriendo && !quieto) relojM += dt / 1000; /* detenida no se dibuja: la computadora descansa */
  for (const k of ["rojo", "amarillo", "verde"]) { const e = estado.on[k]; v[k] = !e ? 0 : e[1] === true ? 1 : e[1] / 255; }
  for (const k of entradasDe(M)) v[k] = k in SERIE ? entrada(k) / 1023 : entrada(k);
  v.vel = M.gira ? v.perilla : 0.5;
  maquetaDe(M).anima(maqueta, v, memoria, dt / 1000, relojM); maqueta.cuadro();
}
/* Cada mitad se puede ver en grande */
for (const n of $$("#taller .ampliar")) n.onclick = () => { const k = "solo-" + n.dataset.ver, on = !$("#taller").classList.contains(k); $("#taller").classList.remove("solo-tablero", "solo-maqueta"); $("#taller").classList.toggle(k, on); for (const b of $$("#taller .ampliar")) { const abierto = on && b === n; b.textContent = abierto ? "Ver las dos" : "Ampliar"; b.setAttribute("aria-pressed", abierto); } encuadrar(); };
