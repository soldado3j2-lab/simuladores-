"use strict";
/* Un robot corriendo en una pista. Paso fijo de 1/200 s y ningún número al azar: el mismo robot da el mismo tiempo en cualquier PC. */
const QUIETO = 0.7; /* segundos detenido para dar por cumplida una meta de «parar aquí» */
const PASO = 1 / 200, TIEMPO_MAX = 60, FUERA = 25, PERDIDO = 6;
/* El circuito de un robot; los de ejemplo usan la conexión base */
const cableado = (r) => r.ench ? circuitoDe(cablesEnch(r), r.sensores, r.controlador, r.dist, r.ojos) : circuitoDe(r.cables || cablesBase(r.sensores, r.controlador, r.dist), r.sensores, r.controlador, r.dist);
/* Distancia desde (x, y) hacia el ángulo a hasta la pared más cercana. M: paredes [x1, y1, x2, y2] */
function rayo(M, x, y, a, tope) { const dx = Math.cos(a), dy = Math.sin(a); let m = tope; for (const w of M) { const ex = w[2] - w[0], ey = w[3] - w[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) continue; const px = w[0] - x, py = w[1] - y, t = (px * ey - py * ex) / d, u = (px * dy - py * dx) / d; if (t >= 0 && t < m && u >= 0 && u <= 1) m = t; } return m; }
const CONO_IR = [-0.17, 0, 0.17], CONO_US = [-0.26, -0.13, 0, 0.13, 0.26];
class Corredor {
  constructor(robot, pista) {
    this.r = robot; this.f = fichaDe(robot); this.p = pista; this.sen = sensoresDe(robot).map((s) => ({ ...s, ve: 0 })); this.ojos = ojosEn(robot).map((o) => ({ ...o, ve: 0 })); this.cto = cableado(robot);
    const s = pista.salida; this.a = s.a; const atras = pista.abierta ? 0 : robot.avance; this.x = s.x - Math.cos(s.a) * atras; this.y = s.y - Math.sin(s.a) * atras; /* los sensores empiezan sobre la salida */
    this.v = 0; this.w = 0; this.gi = 0; this.gd = 0; this.t = 0; this.n = 0; this.i = 0; this.punta = 0; this.fin = ""; this.derrapa = 0; this.tAv = 0; this.tq = 0;
    if (pista.muros) { const m = medidas(robot), h = m.via / 2 + m.aw / 2 + 0.4; this.bola = [[(m.xr + h) * 0.4, h], [Math.max(0, m.xf - h * 0.72), h * 0.78]]; this.choques = 0; } this.pinUs = (robot.prog && robot.prog.us) || US; this.cara = medidas(robot).xf - 0.5; this.leerSensores(); this.ard = new Arduino(programaDe(robot), (pin) => this.lee(pin), () => this.midePared()); this.paso_i = 0; this.motivo = ""; this.toco = false; this.siguio = 0;
  }
  leerSensores() { const c = Math.cos(this.a), s = Math.sin(this.a); if (this.ojos.length) this.verOjos(c, s); for (const q of this.sen) q.ve = this.p.negro(this.x + (c * q.x - s * q.y) * 100, this.y + (s * q.x + c * q.y) * 100); }
  /* Los de arriba: ven lo que devuelva su luz dentro del alcance. Una pared negra se la traga y no la ven */
  verOjos(c, s) { const M = this.paredes(); for (const o of this.ojos) { const x = this.x + c * o.x - s * o.y, y = this.y + s * o.x + c * o.y; o.ve = M.length && CONO_IR.some((g) => rayo(M, x, y, this.a + o.a + g, this.r.alcance) < this.r.alcance) ? 1 : 0; } }
  paredes() { const w = this.p.pared; if (w) return w.negra ? [] : [[this.paredX, -35, this.paredX, 35]]; return this.p.muros || []; }
  /* Lo que lee un pin: su sensor, si está encendido. Un pin suelto lee cualquier cosa, como en la placa real (aquí cambia solo, pero siempre igual) */
  lee(pin) { const id = this.cto.pinSensor[pin]; if (id && this.cto.sen[id]) { for (const q of this.sen) if ("s" + q.pin === id) return q.ve; for (const o of this.ojos) if (o.id === id) return o.ve ? 0 : 1; } return ((this.n >> 5) + pin) % 3 === 0 ? 1 : 0; }
  /* Con pared (ejercicios de Aprende): centímetros desde la cara del robot hasta ella, y dónde está ahora */
  get paredX() { const w = this.p.pared; return w.x + (w.mueve ? w.mueve(this.t) : 0); }
  get hueco() { return this.paredX - this.x - Math.cos(this.a) * this.cara; }
  midePared() {
    if (this.p.muros) { if (!this.cto.mide(this.ard ? this.pinUs : [])) return 200; const x = this.x + Math.cos(this.a) * this.cara, y = this.y + Math.sin(this.a) * this.cara; let m = 200; for (const g of CONO_US) m = Math.min(m, rayo(this.p.muros, x, y, this.a + g, m)); return Math.max(2, Math.floor(m - MURO / 2)); }
    if (!this.p.pared || !this.cto.mide(this.ard ? this.pinUs : [])) return 200; const c = Math.cos(this.a); return c < 0.3 ? 200 : Math.max(2, Math.min(200, Math.floor(this.hueco / c)));
  }
  paso() {
    if (this.fin) return;
    const f = this.f, h = PASO, tierra = this.p.enTierra(this.x, this.y); this.n++; this.t = this.n * h; this.leerSensores(); if (this.p.pared || this.p.muros) this.dist = this.cto.us ? this.midePared() : 200; if (this.cto.ard) this.ard.hasta(this.t * 1e6);
    /* Motor de corriente continua: empuja según lo que falta para la velocidad que pide el programa; si pide menos, frena */
    const vi = this.v - (this.w * f.via) / 2, vd = this.v + (this.w * f.via) / 2, mu = f.agarre * (tierra ? 0.8 : 1), tope = (mu * f.traccion * f.masa * G) / 2;
    const F = (u, v) => Math.max(-tope, Math.min(tope, (f.par * (u - v / f.vmax)) / f.radio));
    const Fi = F((this.ui = this.cto.motor("i", this.ard.pwm)), vi), Fd = F((this.ud = this.cto.motor("d", this.ard.pwm)), vd);
    this.v += ((Fi + Fd) / f.masa) * h; this.w += (((Fd - Fi) * f.via) / 2 / f.inercia) * h; this.w -= this.w * f.freno * h;
    /* Lo que roza: la rueda de apoyo siempre y la tierra cuando pasa por ella */
    const roza = (f.roce + (tierra ? f.tierra : 0)) * h; this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), roza);
    /* Agarre: si la curva pide más fuerza que la que dan las ruedas, el robot derrapa y no gira todo lo que quiere */
    const lim = (mu * G * 0.35) / Math.max(0.05, Math.abs(this.v)); this.derrapa = Math.abs(this.w) > lim && Math.abs(this.v) > 0.15 ? 1 : 0; if (this.derrapa) { this.w = Math.sign(this.w) * lim; this.v -= this.v * 1.5 * h; }
    this.a += this.w * h; this.x += Math.cos(this.a) * this.v * h * 100; this.y += Math.sin(this.a) * this.v * h * 100;
    if (this.p.muros) this.choca(); this.gi += (vi / f.radio) * h; this.gd += (vd / f.radio) * h; if (this.v > this.punta) this.punta = this.v;
    this.avanza();
    if (!this.fin && this.t >= Math.max(TIEMPO_MAX, this.p.tiempo || 0)) this.fin = "tiempo";
  }
  /* Contra las paredes el robot es dos círculos, uno en las ruedas y otro adelante: si se meten, los empuja hacia afuera y pierde velocidad */
  choca() {
    let toca = false;
    for (const [k, r] of this.bola) for (const [x1, y1, x2, y2] of this.p.muros) {
      const c = Math.cos(this.a), s = Math.sin(this.a), px = this.x + c * k, py = this.y + s * k, ex = x2 - x1, ey = y2 - y1, u = Math.max(0, Math.min(1, ((px - x1) * ex + (py - y1) * ey) / (ex * ex + ey * ey))), dx = px - x1 - ex * u, dy = py - y1 - ey * u, d = Math.hypot(dx, dy) - MURO / 2; if (d >= r || d < -MURO) continue;
      const n = Math.hypot(dx, dy) || 1, nx = dx / n, ny = dy / n, q = r - d; toca = true; this.x += nx * q; this.y += ny * q; if (k > 2) this.a += Math.max(-0.02, Math.min(0.02, ((c * ny - s * nx) * q) / k)); const hacia = (c * nx + s * ny) * Math.sign(this.v || 1); if (hacia < 0) this.v *= 1 + hacia * 0.9;
    }
    if (toca && !(this.tCh > this.t)) this.choques++; if (toca) this.tCh = this.t + 0.5;
  }
  /* Por qué no cuenta el lugar donde se detuvo (solo en los ejercicios de Aprende) */
  dondeQuedo(m) {
    if (this.p.lab) return "Se quedó pegado a una pared. ¿Qué sensor le habría avisado antes?"; const h = this.p.pared ? Math.round(this.hueco) : 0; if (m.lejos) return this.toco ? `Regresó, pero quedó a ${h} cm de la pared.` : `Quedó a ${h} cm de la pared sin haber llegado a menos de ${m.cerca[1]}.`; if (m.cerca) return `Se detuvo a ${h} cm de la pared.`;
    if (m.pasa && this.paso_i < m.pasa.length) return m.negro ? "Se detuvo antes de llegar a la última franja." : "Se detuvo sin pasar por todos los círculos amarillos, en orden."; if (m.zona) return "Se detuvo, pero no sobre la franja que se pide."; return m.blanco ? "No se detuvo al salir de lo negro." : "";
  }
  /* ¿Está donde pide la meta? Los círculos de «pasa» se tocan antes y en orden */
  enMeta(m, d, k, negro) {
    const P = m.pasa || []; if (this.paso_i < P.length) { const [x, y, r] = P[this.paso_i]; if (Math.hypot(this.x + Math.cos(this.a) * k - x, this.y + Math.sin(this.a) * k - y) < r) this.paso_i++; return false; }
    if (m.sigue) return false; if (m.lejos) { if (this.hueco <= m.cerca[1]) this.toco = true; return this.toco && this.hueco >= m.lejos[0] && this.hueco <= m.lejos[1]; }
    if (m.cerca) return this.hueco >= m.cerca[0] && this.hueco <= m.cerca[1]; if (m.blanco) return !negro && this.x < m.max;
    return m.negro ? negro && (!m.zona || Math.abs(this.x + this.r.avance - m.x) < m.r) : d < m.r;
  }
  /* Avance sobre la línea: busca el punto más cercano solo un poco adelante, así nadie gana cortando camino */
  avanza() {
    if (this.p.lab && this.p.faltan) { const q = this.p.faltan(this.x, this.y); if (q > this.i) { this.i = q; this.tAv = this.t; } }
    if (this.p.abierta) { /* campo de misión: llegar a un lugar o detenerse en él */
      const m = this.p.meta, k = this.r.avance / 2, d = Math.hypot(this.x + Math.cos(this.a) * k - m.x, this.y + Math.sin(this.a) * k - m.y), negro = this.sen.some((s) => s.ve), va = this.enMeta(m, d, k, negro), q = va && (!m.quieto || (Math.abs(this.v) < 0.02 && Math.abs(this.w) < 0.1));
      this.tq = q ? this.tq + PASO : 0; this.tp = Math.abs(this.v) < 0.005 && Math.abs(this.w) < 0.02 ? (this.tp || 0) + PASO : 0; if (this.tq > (m.quieto ? QUIETO : 0)) this.fin = "llego"; else if (this.p.pared && this.hueco < 0.5) { this.fin = "fuera"; this.motivo = "Chocó con la pared. ¿Desde qué distancia empieza a frenar?"; } else if (m.sigue && (this.siguio = this.t > 1.5 ? this.siguio + PASO : 0) && (this.hueco < m.cerca[0] || this.hueco > m.cerca[1])) { this.fin = "fuera"; this.motivo = this.hueco < m.cerca[0] ? "Se acercó demasiado: a menos de " + m.cerca[0] + " cm." : "Se quedó atrás: a más de " + m.cerca[1] + " cm."; } else if (m.sigue && this.siguio >= m.sigue) this.fin = "llego"; else if (Math.abs(this.x) > this.p.mesa[0] / 2 || Math.abs(this.y) > this.p.mesa[1] / 2) this.fin = "fuera"; else if (this.tp > 3 && !m.sigue) { this.fin = "quieto"; this.motivo = this.punta < 0.01 ? "" : this.dondeQuedo(m); } else if (this.p.lab && this.t - this.tAv > 50) { this.fin = "perdido"; this.motivo = `Da vueltas en el mismo sitio, al ${Math.round(this.avance * 100)} % del camino. Mira los rayos: ¿qué sensor no avisa?`; } else if (this.t > (this.p.tiempo || 20)) { this.fin = "tiempo"; if (this.p.lab) this.motivo = `Se acabó el tiempo. Chocó ${this.choques} ${this.choques === 1 ? "vez" : "veces"} y recorrió ${Math.round(this.avance * 100)} % del camino a la salida.`; } return;
    }
    const E = this.p.ejes, n = E.length, px = this.x + Math.cos(this.a) * this.r.avance, py = this.y + Math.sin(this.a) * this.r.avance; let mejor = 1e9, mi = this.i;
    for (let k = Math.max(0, this.i - 8); k <= this.i + 14; k++) { const e = E[k % n], d = (e[0] - px) ** 2 + (e[1] - py) ** 2; if (d < mejor) { mejor = d; mi = k; } }
    if (mi > this.i) { this.i = mi; this.tAv = this.t; } if (this.i >= n) this.fin = "llego"; else if (mejor > FUERA * FUERA) this.fin = "fuera"; else if (this.punta < 0.01 && this.t > 3) this.fin = "quieto"; else if (this.t - this.tAv > PERDIDO) this.fin = "perdido"; /* lleva mucho sin avanzar: da vueltas en el mismo sitio */
  }
  get avance() { return Math.min(1, this.i / this.p.largo); }
}
function correrSolo(robot, idPista) { const c = new Corredor(limpiarRobot(robot), pistaLista(idPista)); while (!c.fin) c.paso(); return c; }
