/* La figura de cada posición guardada: el mismo cuerpo, dibujado con trazos gruesos, un poco de lado */
import { Cuerpo } from "./cuerpo.js"; let c = null;
export function dibujar(tela, a) {
  c ||= new Cuerpo(); c.reiniciar(); c.poner(a); const x = tela.getContext("2d"), w = tela.width, h = tela.height, e = h / 1.62, g = -0.42, cs = Math.cos(g), sn = Math.sin(g), P = (k) => { const p = c.donde(k); return [w / 2 + (p.x * cs - p.z * sn) * e, h * 0.94 - (p.y - p.z * 0.12) * e]; }; x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = "round";
  x.fillStyle = "#232B3A22"; x.beginPath(); x.ellipse(w / 2, h * 0.94, w * 0.27, h * 0.03, 0, 0, 7); x.fill();
  const linea = (L, col, g) => { for (const [cc, gg] of [["#232B3A", g + 0.022], [col, g]]) { x.strokeStyle = cc; x.lineWidth = gg * e; x.beginPath(); L.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); } };
  const pierna = (q, col) => { const p = P("pie" + q); linea([P("muslo" + q), P("rodilla" + q), p, [p[0] + 0.06 * e * Math.sign(-sn), p[1] + 0.045 * e]], col, 0.075); }, brazo = (q, col) => linea([P("hombro" + q), P("codo" + q), P("mano" + q)], col, 0.058);
  pierna("D", "#FF6A45"); pierna("I", "#19A58C"); const lejos = c.donde("manoI").z < c.donde("torso").z - 0.05; if (lejos) brazo("I", "#19A58C"); linea([P("raiz"), P("torso"), P("cuello")], "#F6F1E7", 0.2); brazo("D", "#FF6A45"); if (!lejos) brazo("I", "#19A58C");
  const k = P("cabeza"); x.fillStyle = "#F6F1E7"; x.strokeStyle = "#232B3A"; x.lineWidth = 0.022 * e; x.beginPath(); x.roundRect(k[0] - 0.12 * e, k[1] - 0.1 * e, 0.24 * e, 0.2 * e, 0.07 * e); x.fill(); x.stroke(); const d = (-(a.cg + a.tg - 180) / 90) * -0.05 * e + 0.02 * e; x.fillStyle = "#232B3A"; for (const s of [-1, 1]) { x.beginPath(); x.arc(k[0] + s * 0.045 * e + d, k[1] + ((a.ci - 90) / 90) * 0.06 * e, 0.018 * e, 0, 7); x.fill(); }
}
