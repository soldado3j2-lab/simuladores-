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
function encuadrar() { if (!maqueta) return; const c = $("#maqueta canvas"); maqueta.inicial(); maqueta.cam.dist *= Math.max(1, Math.min(1.7, 0.95 * c.clientHeight / (c.clientWidth || 1))); }
/* La maqueta solo mira la placa: lo que está encendido y lo que se presiona. No cambia la calificación */
function cuadroMaqueta(dt) {
  if (!maqueta) return; const v = { corre: corriendo, son: estado.on[PITO] ? 1 : 0, boton1: 0, boton2: 0, perilla: 0 }; if (corriendo && !quieto) relojM += dt / 1000; /* detenida no se dibuja: la computadora descansa */
  for (const k of ["rojo", "amarillo", "verde"]) { const e = estado.on[k]; v[k] = !e ? 0 : e[1] === true ? 1 : e[1] / 255; }
  for (const k of entradasDe(M)) v[k] = k === "perilla" ? entrada(k) / 1023 : entrada(k);
  maquetaDe(M).anima(maqueta, v, memoria, dt / 1000, relojM); maqueta.cuadro();
}
/* Cada mitad se puede ver en grande */
for (const n of $$("#taller .ampliar")) n.onclick = () => { const k = "solo-" + n.dataset.ver, on = !$("#taller").classList.contains(k); $("#taller").classList.remove("solo-tablero", "solo-maqueta"); $("#taller").classList.toggle(k, on); for (const b of $$("#taller .ampliar")) { const abierto = on && b === n; b.textContent = abierto ? "Ver las dos" : "Ampliar"; b.setAttribute("aria-pressed", abierto); } encuadrar(); };
