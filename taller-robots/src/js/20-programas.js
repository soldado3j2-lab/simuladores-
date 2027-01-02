"use strict";
/* Programas de ejemplo, hechos con bloques: los usan los robots de ejemplo y el estudiante los puede abrir para cambiarlos.
   Pines: motor izquierdo 5 y 6, motor derecho 9 y 10; sensores IR: izquierdo 2, derecho 3, centro 4. Negro = ALTA. */
const GIROS = {
  suave: { nombre: "Suave", que: "La rueda de adentro baja su velocidad", k: 0.45 },
  cerrado: { nombre: "Cerrado", que: "La rueda de adentro se detiene", k: 0 },
  trompo: { nombre: "En su sitio", que: "La rueda de adentro va en reversa", k: -0.6 },
};
const bNum = (n) => ({ k: "num", n });
const bMover = (i, d) => [{ type: "mover", i: bNum(Math.round(i)), d: bNum(Math.round(d)) }];
const bNegro = (pin) => ({ l: { k: "dig", pin }, op: "==", r: { k: "alta" } });
const bBlanco = (pin) => ({ l: { k: "dig", pin }, op: "==", r: { k: "baja" } }), bPared = (pin) => ({ l: { k: "dig", pin }, op: "==", r: { k: "baja" } }), bCerca = (cm) => ({ l: { k: "us" }, op: "<", r: bNum(cm) });
const bEspera = (s) => [{ type: "wait", s }], bEscapa = (d) => [...bMover(-200, -200), ...bEspera(0.4), ...bMover(180 * d, -180 * d), ...bEspera(0.35)]; /* d = 1: gira a la derecha */
const bSi = (cond, si, no = []) => ({ type: "ifx", cond, then: si, other: no });
const bLado = (n) => ({ type: "set", name: "lado", v: bNum(n) });
const bEsLado = (n) => ({ l: { k: "var", name: "lado" }, op: "==", r: bNum(n) });

const PROGRAMAS = {
  zigzag: {
    nombre: "Zigzag", pide: 1, que: "Sigue el borde de la línea: si ve negro gira a un lado, si ve blanco al otro.",
    hacer: (r) => { const k = GIROS[r.giro].k; return { setup: [], loop: [bSi(bNegro(2), bMover(r.curva, r.curva * k), bMover(r.curva * k, r.curva))] }; },
  },
  basico: {
    nombre: "Dos sensores", pide: 2, que: "Va recto. Si un sensor toca la línea, gira hacia ese lado.",
    hacer: (r) => { const k = GIROS[r.giro].k; return { setup: [], loop: [bSi(bNegro(2), bMover(r.curva * k, r.curva), [bSi(bNegro(3), bMover(r.curva, r.curva * k), bMover(r.recta, r.recta))])] }; },
  },
  memoria: {
    nombre: "Con memoria", pide: 3, que: "Guarda en una variable de qué lado vio la línea. Si la pierde, vuelve por ahí.",
    hacer: (r) => {
      const k = GIROS[r.giro].k;
      return { setup: [bLado(0)], loop: [
        bSi(bNegro(4), [bLado(0)], [bSi(bNegro(2), [bLado(1)], [bSi(bNegro(3), [bLado(2)])])]),
        bSi(bEsLado(1), bMover(r.curva * k, r.curva), [bSi(bEsLado(2), bMover(r.curva, r.curva * k), bMover(r.recta, r.recta))]),
      ] };
    },
  },
  choques: {
    nombre: "Evita choques", pide: 1, lab: true, que: "Avanza; si el sensor de arriba ve una pared adelante, gira a la izquierda. No recuerda ni escoge caminos: casi nunca encuentra la salida.",
    hacer: () => ({ setup: [], loop: [bSi(bPared(14), bMover(-110, 110), bMover(120, 120))] }),
  },
  sumo: {
    nombre: "Sumo", pide: 2, sumo: true, que: "Si ve el borde blanco, retrocede y gira. Si no, busca al rival con el sensor de distancia y lo empuja.",
    hacer: () => ({ setup: [], loop: [bSi(bBlanco(2), bEscapa(1), [bSi(bBlanco(3), bEscapa(-1), [bSi(bCerca(40), bMover(160, 160), bMover(120, -120))])])] }),
  },
};
const programaDe = (r) => { const p = limpiarProg(r.prog || PROGRAMAS[r.programa].hacer(r)); recorreProg(p, (b) => { if (b.type === "mover") b.pm = p.pm; for (const v of [b.cond && b.cond.l, b.cond && b.cond.r, b.v]) if (v && v.k === "us") v.p = p.us; }); return p; };
const codigoIno = (r) => r.prog && esBajo(r.prog.rob) ? codigoO(r.prog) : Codigo.generar(programaDe(r)).texto.replace("Banco de Arduino", "Taller de Robots 3D").replace(/pinMode\((1[4-9]),/g, (_, p) => `pinMode(${nomPin(+p)},`);

/* Corre el programa del Arduino al ritmo de la simulación. Cada bloque tarda US_BLOQUE, como en una placa de verdad:
   así un programa largo reacciona un poco más tarde que uno corto. */
const US_BLOQUE = 100;
class Arduino {
  /* leer(pin): lo que hay en un pin. medir(pines): centímetros hasta lo que tiene adelante (200 = nada) */
  constructor(prog, leer, medir = () => 200) {
    this.reloj = 0; this.meta = 0; this.pwm = {}; this.vars = {}; this.monitor = []; this.vistos = new Map(); /* bloque → cuándo se usó por última vez */
    const yo = this;
    const env = {
      *bloque(b) { yo.vistos.set(b.id, yo.reloj); yo.reloj += US_BLOQUE; if (yo.reloj >= yo.meta) yield; }, *paso() { yo.reloj += 4; if (yo.reloj >= yo.meta) yield; }, *esperar(ms) { yo.reloj += ms * 1000; yield; }, *tiempo(ms) { yo.reloj += ms * 1000; yield; },
      *escribir(pin, v) { yo.pwm[pin] = v ? 255 : 0; }, *pwm(pin, v) { yo.pwm[pin] = Math.max(0, Math.min(255, v)); }, *imprimir(t) { yo.monitor.push(t); if (yo.monitor.length > 30) yo.monitor.shift(); yo.reloj += (t.length + 2) * 1042; yield; }, /* a 9600 baudios cada letra tarda 1 ms: imprimir mucho hace lento al robot */
      motores(p, i, d) { const q = (v) => Math.max(0, Math.min(255, v)); yo.pwm[p[0]] = q(i); yo.pwm[p[1]] = q(-i); yo.pwm[p[2]] = q(d); yo.pwm[p[3]] = q(-d); }, variable(n, v) { yo.vars[n] = v; },
      distancia(p) { const d = medir(p); yo.reloj += d >= 200 ? 12000 : d * 58; return d; }, /* el sonido tarda en ir y volver */
      pinSalida() {}, dispositivo() {}, comando() {}, leerDigital: leer, leerAnalogico: () => 0, ahora: () => yo.reloj / 1000,
    };
    const x = Codigo.interprete(prog, env);
    this.hilo = (function* () { yield* x.setup(); for (;;) { yield* x.loop(); yo.reloj += 20; if (yo.reloj >= yo.meta) yield; } })();
  }
  hasta(us) { this.meta = us; while (this.reloj < us) this.hilo.next(); }
}
