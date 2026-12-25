"use strict";
/* Un robot corriendo en una pista. Paso fijo de 1/200 s y ningún número al azar: el mismo robot da el mismo tiempo en cualquier PC. */
const PASO = 1 / 200, TIEMPO_MAX = 60, FUERA = 25, PERDIDO = 6;
class Corredor {
  constructor(robot, pista) {
    this.r = robot; this.f = fichaDe(robot); this.p = pista; this.sen = sensoresDe(robot).map((s) => ({ ...s, ve: 0 }));
    const s = pista.salida; this.a = s.a; this.x = s.x - Math.cos(s.a) * robot.avance; this.y = s.y - Math.sin(s.a) * robot.avance; /* los sensores empiezan sobre la salida */
    this.v = 0; this.w = 0; this.gi = 0; this.gd = 0; this.t = 0; this.n = 0; this.i = 0; this.punta = 0; this.fin = ""; this.derrapa = 0; this.tAv = 0;
    this.leerSensores(); this.ard = new Arduino(programaDe(robot), (pin) => { const q = this.sen.find((z) => z.pin === pin); return q ? q.ve : 0; });
  }
  leerSensores() { const c = Math.cos(this.a), s = Math.sin(this.a); for (const q of this.sen) q.ve = this.p.negro(this.x + (c * q.x - s * q.y) * 100, this.y + (s * q.x + c * q.y) * 100); }
  paso() {
    if (this.fin) return;
    const f = this.f, h = PASO, tierra = this.p.enTierra(this.x, this.y); this.n++; this.t = this.n * h; this.leerSensores(); this.ard.hasta(this.t * 1e6);
    /* Motor de corriente continua: empuja según lo que falta para la velocidad que pide el programa; si pide menos, frena */
    const vi = this.v - (this.w * f.via) / 2, vd = this.v + (this.w * f.via) / 2, mu = f.agarre * (tierra ? 0.8 : 1), tope = (mu * f.traccion * f.masa * G) / 2;
    const F = (u, v) => Math.max(-tope, Math.min(tope, (f.par * (u - v / f.vmax)) / f.radio));
    const Fi = F(this.ard.motor(5, 6), vi), Fd = F(this.ard.motor(9, 10), vd);
    this.v += ((Fi + Fd) / f.masa) * h; this.w += (((Fd - Fi) * f.via) / 2 / f.inercia) * h; this.w -= this.w * f.freno * h;
    /* Lo que roza: la rueda de apoyo siempre y la tierra cuando pasa por ella */
    const roza = (f.roce + (tierra ? f.tierra : 0)) * h; this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), roza);
    /* Agarre: si la curva pide más fuerza que la que dan las ruedas, el robot derrapa y no gira todo lo que quiere */
    const lim = (mu * G * 0.35) / Math.max(0.05, Math.abs(this.v)); this.derrapa = Math.abs(this.w) > lim && Math.abs(this.v) > 0.15 ? 1 : 0; if (this.derrapa) { this.w = Math.sign(this.w) * lim; this.v -= this.v * 1.5 * h; }
    this.a += this.w * h; this.x += Math.cos(this.a) * this.v * h * 100; this.y += Math.sin(this.a) * this.v * h * 100;
    this.gi += (vi / f.radio) * h; this.gd += (vd / f.radio) * h; if (this.v > this.punta) this.punta = this.v;
    this.avanza();
    if (!this.fin && this.t >= TIEMPO_MAX) this.fin = "tiempo";
  }
  /* Avance sobre la línea: busca el punto más cercano solo un poco adelante, así nadie gana cortando camino */
  avanza() {
    const E = this.p.ejes, n = E.length, px = this.x + Math.cos(this.a) * this.r.avance, py = this.y + Math.sin(this.a) * this.r.avance; let mejor = 1e9, mi = this.i;
    for (let k = Math.max(0, this.i - 8); k <= this.i + 14; k++) { const e = E[k % n], d = (e[0] - px) ** 2 + (e[1] - py) ** 2; if (d < mejor) { mejor = d; mi = k; } }
    if (mi > this.i) { this.i = mi; this.tAv = this.t; } if (this.i >= n) this.fin = "llego"; else if (mejor > FUERA * FUERA) this.fin = "fuera"; else if (this.t - this.tAv > PERDIDO) this.fin = "perdido"; /* lleva mucho sin avanzar: da vueltas en el mismo sitio */
  }
  get avance() { return Math.min(1, this.i / this.p.largo); }
}
function correrSolo(robot, idPista) { const c = new Corredor(limpiarRobot(robot), pistaLista(idPista)); while (!c.fin) c.paso(); return c; }
