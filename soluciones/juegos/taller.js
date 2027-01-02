/* Taller del alumno: todo abierto y cada misión o ejercicio con su solución. SOL_MIS y SOL_APR los pone build.mjs */
{
  const abre = empezar, n = (x) => ({ k: "num", n: x }), M = (i, d) => ({ type: "mover", i: n(i), d: n(d) }), negro = (pin, a, b) => ({ type: "ifx", cond: { l: { k: "dig", pin }, op: "==", r: { k: "alta" } }, then: a, other: b });
  const robot = (o) => { const r = { ...mio, chasis: "largo", ruedas: "medianas", motores: "medios", bateria: undefined, sensores: 2, ojos: 0, alcance: 15, avance: 11, separacion: 4, herramienta: undefined, controlador: undefined, dist: undefined, ...o }; mio = limpiarMio({ ...r, cables: null, ench: {} }); mio = limpiarMio({ ...mio, ench: enchufaTodo(mio) }); };
  const corre = (m, p) => { const c = new Corredor(limpiarRobot({ ...mio, prog: p }), pistaLista(m.campo)); while (!c.fin) c.paso(); return c; };
  empezar = function (id) {
    const e = EJERCICIOS.find((x) => x.id === id), s = e && SOL_APR[id];
    if (e) { if (s && s.cables) av.cabs[id] = limpiarCables(s.cables, e.robot.sensores, "l298", e.robot.dist); if (s && s.prog) { if (e.prog === "aparte") av.prog[id] = limpiarProg(s.prog); else mio.prog = limpiarProg(s.prog); } return abre(id); }
    const m = MISIONES.find((x) => x.id === id);
    if (id === "carrera") { robot({ chasis: "compacto", ruedas: "grandes", separacion: 5, controlador: "l293" }); mio.prog = limpiarProg({ setup: [], loop: [negro(2, [M(0, 255)], [negro(3, [M(255, 0)], [M(255, 255)])])] }); }
    else if (m.prog === "sumo") robot({ dist: 1, separacion: 6, ruedas: "anchas", motores: "fuertes", bateria: "pilas", herramienta: "pala", controlador: "l293" });
    else if (!m.robot) robot(SOL_MIS._robot[id] || {});
    if (id === "combate") mio.sumo = limpiarProg(SOL_MIS.empujar());
    else if (SOL_MIS[id]) { const p = limpiarProg(id === "parar" ? SOL_MIS.parar(mio, (q) => corre(m, q).fin === "llego", (q) => corre(m, q)) : SOL_MIS[id](mio, (q) => corre(m, q).fin === "llego")); if (m.prog === "aparte") av.prog[id] = p; else mio[["sumo", "lab"].includes(m.prog) ? m.prog : "prog"] = p; }
    abre(id); if (id === "arreglar") { av.ench = { s2: 2, s3: 3, s4: 4 }; ir(m.donde); }
  };
  /* Competir abre con un robot listo para la línea, el laberinto (con y sin línea) y el sumo */
  if (!cuentaBloques(mio.prog) && !cuentaBloques(mio.lab)) {
    robot({ ...SOL_MIS._robot.reto, dist: 1, bateria: "pilas" }); const gana = (q) => ["lab1", "lab2", "lab3"].every((c) => corre({ campo: c }, q).fin === "llego");
    mio.lab = limpiarProg(SOL_MIS.reto(mio, gana)); mio.prog = limpiarProg({ setup: [], loop: [negro(2, [M(-120, 170)], [negro(3, [M(170, -120)], [M(170, 170)])])] }); mio.sumo = limpiarProg(SOL_MIS.empujar()); guardar();
  }
  /* «Más robots»: cada prueba abre con un programa que la completa */
  const prog = programaC; programaC = function (id) { const q = pruebaC(id) ? id : cg.id; if (!listoC(q)) av.prog[q] = (typeof progFacil === "function" && progFacil(q)) || deRival(RIVALES_C[1], q).prog; return prog(id); };
}
