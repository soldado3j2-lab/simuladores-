/* Taller de Robots. SOL_MIS y SOL_APR salen de tests/soluciones*.js, que son privados */
window.SOLU = {
  robot(o) { return limpiarMio({ nombre: "Solución", chasis: "largo", ruedas: "medianas", motores: "medios", sensores: 2, avance: 11, ...o, cables: cablesBase(o.sensores || 2, o.controlador, o.dist) }); },
  sumo() { return this.robot({ dist: 1, separacion: 6, ruedas: "anchas", motores: "fuertes", herramienta: "pala", controlador: "l293" }); },
  lista() {
    return [...MISIONES.map((m) => ({ id: m.id, grupo: "Misiones", nombre: m.nombre, nota: { energia: "Los cables ya están puestos: se gana al abrirla.", arreglar: "Los tres cables dañados ya están arreglados.", carrera: "Aquí se compite: toca «Ir» y mira si le gana a un rival.", combate: "Aquí se compite: toca «Ir» y mira si gana el combate." }[m.id] })),
      ...LECCIONES.flatMap((l) => l.ej.map((e) => ({ id: e.id, grupo: "Aprende · " + (l.nombre || l.titulo), nombre: e.nombre })))];
  },
  abrir(id) {
    if ($("#dlg").open) $("#dlg").close(); corriendo = false; av.hechas = []; const e = EJERCICIOS.find((x) => x.id === id);
    if (e) { const s = SOL_APR[id]; empezar(id); if (s.cables) { ir("conectar"); ponCables(s.cables); } if (s.prog || pantalla !== "programar") ir("programar"); if (s.prog) ponProg(s.prog); return; }
    const m = MISIONES.find((x) => x.id === id), sumo = m.prog === "sumo"; av.cab = null;
    mio = sumo ? this.sumo() : this.robot({ sensores: id === "memoria" ? 3 : 2 });
    if (id === "carrera") { const n = (x) => ({ k: "num", n: x }), M = (i, d) => ({ type: "mover", i: n(i), d: n(d) }), negro = (pin, a, b) => ({ type: "ifx", cond: { l: { k: "dig", pin }, op: "==", r: { k: "alta" } }, then: a, other: b });
      mio = this.robot({ chasis: "compacto", ruedas: "grandes", motores: "medios", separacion: 5, controlador: "l293" }); mio.prog = limpiarProg({ setup: [], loop: [negro(2, [M(0, 255)], [negro(3, [M(255, 0)], [M(255, 255)])])] }); }
    if (id === "combate") mio.sumo = limpiarProg(SOL_MIS.empujar());
    if (id === "energia") { mio.cables = []; empezar(id); ponCables(cablesBase(2)); return; }
    empezar(id);
    if (id === "arreglar") { ponCables(cablesBase(2)); ir("programar"); return; }
    if (!SOL_MIS[id]) return;
    const corre = (p) => { const c = new Corredor(limpiarRobot({ ...mio, prog: p }), pistaLista(m.campo)); while (!c.fin) c.paso(); return c; };
    ir("programar"); ponProg(id === "parar" ? SOL_MIS.parar(mio, (p) => corre(p).fin === "llego", corre) : SOL_MIS[id]());
  },
};
