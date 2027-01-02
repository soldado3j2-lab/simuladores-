/* El cuerpo del robot: 16 servos, dónde queda cada parte, en qué pie se apoya y si el peso cae dentro del pie.
   Medidas en metros. El robot mira hacia +z, así que su derecha es -x. Los tobillos se acomodan solos para que el pie quede plano. */
import * as THREE from "three";
const servo = (n, g, min, max, ini, menos, mas) => ({ n, g, min, max, ini, menos, mas });
const lado = (q) => ({ ["hf" + q]: ["Hombro al frente", 0, 180, 0, "abajo", "arriba"], ["hl" + q]: ["Hombro al costado", 0, 170, 0, "pegado", "abierto"], ["co" + q]: ["Codo", 0, 140, 0, "estirado", "doblado"] });
const pierna = (q) => ({ ["cl" + q]: ["Cadera al costado", 65, 125, 90, "adentro", "afuera"], ["cf" + q]: ["Cadera al frente", 60, 170, 90, "atrás", "adelante"], ["ro" + q]: ["Rodilla", 0, 130, 0, "estirada", "doblada"] });
const de = (o, g) => Object.fromEntries(Object.entries(o).map(([k, [n, ...x]]) => [k, servo(n, g, ...x)]));
export const SERVOS = {
  cg: servo("Cuello, girar", "Cabeza y cintura", 20, 160, 90, "su derecha", "su izquierda"), ci: servo("Cuello, inclinar", "Cabeza y cintura", 60, 120, 90, "arriba", "abajo"),
  tg: servo("Cintura, girar", "Cabeza y cintura", 20, 160, 90, "su derecha", "su izquierda"), ti: servo("Cintura, inclinar", "Cabeza y cintura", 75, 140, 90, "atrás", "adelante"),
  ...de(lado("D"), "Brazo derecho"), ...de(lado("I"), "Brazo izquierdo"), ...de(pierna("D"), "Pierna derecha"), ...de(pierna("I"), "Pierna izquierda"),
};
export const LISTA = Object.keys(SERVOS), GRUPOS = [...new Set(LISTA.map((k) => SERVOS[k].g))];
export const firmes = () => Object.fromEntries(LISTA.map((k) => [k, SERVOS[k].ini]));
export const tope = (k, v) => Math.min(SERVOS[k].max, Math.max(SERVOS[k].min, v));
/* Una posición guardada, revisada: lo que falte o no sea número queda como en «firmes» */
export const limpiarPose = (p) => Object.fromEntries(LISTA.map((k) => [k, Number.isFinite(p?.[k]) ? Math.round(tope(k, p[k])) : SERVOS[k].ini]));
export const nombreServo = (k) => SERVOS[k].n + (k.length === 3 ? (k[2] === "D" ? " derecho" : " izquierdo") : "");

export const L = { tobillo: 0.07, canilla: 0.26, muslo: 0.26, cadera: 0.09, cintura: 0.08, torso: 0.3, hombroY: 0.25, hombroX: 0.19, brazo: 0.2, ante: 0.22, cabeza: 0.15, alto: 0.29 };
export const PIE = { x: 0.058, atras: 0.09, frente: 0.13 };
const R = Math.PI / 180, V = () => new THREE.Vector3();

/* Envolvente de los pies apoyados: el peso tiene que caer adentro */
function envolvente(P) {
  P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const media = (Q) => { const h = []; for (const p of Q) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], p) <= 1e-9) h.pop(); h.push(p); } h.pop(); return h; };
  return [...media(P), ...media([...P].reverse())];
}
export class Cuerpo {
  constructor() {
    const g = (padre, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); padre?.add(o); return o; };
    const raiz = g(null), torso = g(raiz, 0, L.cintura, 0), cuello = g(torso, 0, L.torso, 0), cabeza = g(cuello, 0, L.cabeza, 0); this.p = { raiz, torso, cuello, cabeza };
    for (const [q, s] of [["D", -1], ["I", 1]]) {
      const hombro = g(torso, s * L.hombroX, L.hombroY, 0), codo = g(hombro, 0, -L.brazo, 0), mano = g(codo, 0, -L.ante, 0), muslo = g(raiz, s * L.cadera, 0, 0), rodilla = g(muslo, 0, -L.muslo, 0), pie = g(rodilla, 0, -L.canilla, 0);
      Object.assign(this.p, { ["hombro" + q]: hombro, ["codo" + q]: codo, ["mano" + q]: mano, ["muslo" + q]: muslo, ["rodilla" + q]: rodilla, ["pie" + q]: pie });
    }
    this.carga = 0; this.pose = firmes(); this.reiniciar();
  }
  reiniciar() { this.pisadas = null; this.p.raiz.position.set(0, 0, 0); this.poner(firmes()); }
  articular(a) {
    const p = this.p; p.torso.rotation.set((a.ti - 90) * R, (a.tg - 90) * R, 0, "YXZ"); p.cuello.rotation.set((a.ci - 90) * R, (a.cg - 90) * R, 0, "YXZ");
    for (const [q, s] of [["D", -1], ["I", 1]]) {
      p["hombro" + q].rotation.set(-a["hf" + q] * R, 0, s * a["hl" + q] * R); p["codo" + q].rotation.x = -a["co" + q] * R;
      p["muslo" + q].rotation.set(-(a["cf" + q] - 90) * R, 0, s * (a["cl" + q] - 90) * R); p["rodilla" + q].rotation.x = a["ro" + q] * R;
      p["pie" + q].quaternion.copy(p["muslo" + q].quaternion).multiply(p["rodilla" + q].quaternion).invert();
    }
    p.raiz.updateMatrixWorld(true);
  }
  donde(k, v = V()) { return v.setFromMatrixPosition(this.p[k].matrixWorld); }
  poner(a) {
    this.pose = a; const r = this.p.raiz.position; this.articular(a); const D = this.donde("pieD"), I = this.donde("pieI"), bajo = Math.min(D.y, I.y);
    r.y += L.tobillo - bajo; this.toca = { D: D.y - bajo < 0.012, I: I.y - bajo < 0.012 }; this.alza = { D: D.y - bajo, I: I.y - bajo };
    /* el pie con más peso no resbala: la cadera se mueve alrededor de él */
    this.p.raiz.updateMatrixWorld(true); this.centro(); const cerca = Math.abs(this.cm.x - D.x) < Math.abs(this.cm.x - I.x) ? "D" : "I", ancla = this.toca[cerca] ? cerca : cerca === "D" ? "I" : "D";
    if (this.pisadas) { const q = ancla === "D" ? D : I; r.x += this.pisadas[ancla][0] - q.x; r.z += this.pisadas[ancla][1] - q.z; this.p.raiz.updateMatrixWorld(true); this.centro(); }
    const d = this.donde("pieD"), i = this.donde("pieI"); this.pisadas = { D: [d.x, d.z], I: [i.x, i.z] };
    this.base = envolvente(["D", "I"].filter((q) => this.toca[q]).flatMap((q) => { const [x, z] = this.pisadas[q]; return [[x - PIE.x, z - PIE.atras], [x + PIE.x, z - PIE.atras], [x + PIE.x, z + PIE.frente], [x - PIE.x, z + PIE.frente]]; }));
    this.margen = Infinity; for (let n = 0; n < this.base.length; n++) { const [ax, az] = this.base[n], [bx, bz] = this.base[(n + 1) % this.base.length], l = Math.hypot(bx - ax, bz - az), m = ((bx - ax) * (this.cm.z - az) - (bz - az) * (this.cm.x - ax)) / l; if (m < this.margen) { this.margen = m; this.borde = [ax, az, bx, bz]; } }
    return this;
  }
  /* Centro de peso: cada parte pesa en la mitad de su largo */
  centro() {
    const c = (this.cm ||= V()).set(0, 0, 0), v = V(); let M = 0; const suma = (m, k, y = 0, z = 0) => { v.set(0, y, z).applyMatrix4(this.p[k].matrixWorld); c.addScaledVector(v, m); M += m; };
    suma(1.1, "raiz", 0.02); suma(1.9, "torso", 0.16); suma(0.45, "cabeza"); for (const q of ["D", "I"]) { suma(0.22, "hombro" + q, -L.brazo / 2); suma(0.24, "codo" + q, -L.ante / 2); suma(this.carga / 2, "mano" + q); suma(0.45, "muslo" + q, -L.muslo / 2); suma(0.35, "rodilla" + q, -L.canilla / 2); suma(0.32, "pie" + q, -0.04, 0.02); }
    return c.multiplyScalar(1 / M);
  }
  /* Mover con la mano: qué servos giran para que esa parte llegue lo más cerca posible de donde se la lleva */
  llevar(k, meta) {
    const q = k.slice(-1), S = k.startsWith("mano") ? ["hf" + q, "hl" + q, "co" + q] : k.startsWith("codo") ? ["hf" + q, "hl" + q] : ["cl" + q, "cf" + q, "ro" + q], a = { ...this.pose }, p = V(), e = V(), d = V();
    for (let n = 0; n < 14; n++) {
      this.articular(a); this.donde(k, p); e.subVectors(meta, p); if (e.length() < 0.002) break; if (e.length() > 0.12) e.setLength(0.12);
      const J = S.map((s) => { const h = a[s] + 1 > SERVOS[s].max ? -1 : 1; this.articular({ ...a, [s]: a[s] + h }); return this.donde(k, d.clone()).sub(p).multiplyScalar(1 / h); });
      /* mínimos cuadrados con freno: (JᵀJ + λ) x = Jᵀe, por Gauss-Seidel y sin pasarse de los topes */
      const x = S.map(() => 0); for (let v = 0; v < 25; v++) S.forEach((s, i) => { let b = J[i].dot(e); J.forEach((j, m) => { if (m !== i) b -= J[i].dot(j) * x[m]; }); x[i] = Math.min(12, SERVOS[s].max - a[s], Math.max(-12, SERVOS[s].min - a[s], b / (J[i].dot(J[i]) + 1e-6))); });
      S.forEach((s, i) => { a[s] = tope(s, a[s] + x[i]); });
    }
    this.poner(a); return a;
  }
}
