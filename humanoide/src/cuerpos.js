/* Los tres robots sencillos. Cada uno tiene sus controles y sabe dónde queda con una posición. Largo en centímetros en los controles y en metros en la escena. */
import * as THREE from "three";
const c = (n, min, max, ini, menos, mas, u = "cm", vel = 90) => ({ n, g: "Mover", min, max, ini, menos, mas, u, vel }), dos = (n, ini, no, si) => ({ n, g: "Mover", min: 0, max: 100, ini, si: [no, si], u: "%", vel: 400 }), R = Math.PI / 180;
const base = (S) => class { constructor() { this.p = { raiz: new THREE.Group() }; this.carga = 0; this.reiniciar(); } reiniciar() { this.poner(Object.fromEntries(Object.keys(S).map((k) => [k, S[k].ini]))); } };

/* Rodo: ruedas que van para todos lados, un elevador y una pinza */
export const S_RODO = { x: c("De lado a lado", -90, 90, 0, "izquierda", "derecha"), z: c("Adelante y atrás", -90, 90, 0, "atrás", "adelante"), gi: c("Girar", 0, 180, 90, "a un lado", "al otro", "°", 180), el: c("Elevador", 4, 40, 4, "abajo", "arriba", "cm", 60), pi: dos("Pinza", 0, "abierta", "cerrada") };
export const PINZA = 0.28;
export class Rodo extends base(S_RODO) {
  poner(a) { this.pose = a; const r = this.p.raiz; r.position.set(a.x / 100, 0, a.z / 100); r.rotation.y = (a.gi - 90) * R; const g = r.rotation.y; this.mano = [a.x / 100 + Math.sin(g) * PINZA, a.el / 100, a.z / 100 + Math.cos(g) * PINZA]; return this; }
}
/* Colibrí: vuela y lleva un gancho debajo */
export const S_COLI = { x: c("De lado a lado", -90, 90, 0, "izquierda", "derecha"), z: c("Adelante y atrás", -90, 90, 0, "atrás", "adelante"), al: c("Altura", 0, 130, 0, "en el piso", "arriba"), ga: dos("Gancho", 0, "abierto", "cerrado") };
export const PATAS = 0.06, GANCHO = 0.1;
export class Colibri extends base(S_COLI) {
  poner(a) { this.pose = a; this.y = a.al / 100 + PATAS; this.p.raiz.position.set(a.x / 100, this.y, a.z / 100); this.mano = [a.x / 100, this.y - GANCHO, a.z / 100]; return this; }
}
/* Oruga: cuatro anillos largos, tres dobleces y una ventosa en cada punta. Avanza solo si una ventosa se pega mientras la otra se suelta */
const dob = (n) => c(n, 0, 60, 0, "estirado", "doblado", "°", 120);
export const S_ORU = { d1: dob("Doblez de atrás"), d2: dob("Doblez del medio"), d3: dob("Doblez de adelante"), va: dos("Ventosa de atrás", 100, "suelta", "pegada"), vd: dos("Ventosa de adelante", 0, "suelta", "pegada") };
export const ANILLO = 0.13, PANZA = 0.04, SALE = -0.95;
export class Oruga extends base(S_ORU) {
  reiniciar(x = SALE) { this.cola = x; this.D = null; this.fijas = null; super.reiniciar(); }
  poner(a) {
    this.pose = a; const T = [0, -a.d1, -a.d1 - a.d2, -a.d1 - a.d2 - a.d3], sx = T.reduce((n, t) => n + Math.cos(t * R), 0), sy = T.reduce((n, t) => n + Math.sin(t * R), 0), f = -Math.atan2(sy, sx), D = Math.hypot(sx, sy) * ANILLO, va = a.va > 50, vd = a.vd > 50; this.D ??= D; const cambia = D - this.D;
    if (vd && !va) this.cola -= cambia; else if (!va && !vd) this.cola -= cambia / 2; /* suelta de las dos puntas resbala y no gana nada */
    if (va && vd) { this.fijas ??= this.D; this.tira = Math.abs(D - this.fijas); } else { this.fijas = null; this.tira = 0; }
    this.D = D; this.frente = this.cola + D; let x = this.cola, y = PANZA; this.P = [[x, y]]; for (const t of T) { x += Math.cos(f + t * R) * ANILLO; y += Math.sin(f + t * R) * ANILLO; this.P.push([x, y]); } return this;
  }
}
