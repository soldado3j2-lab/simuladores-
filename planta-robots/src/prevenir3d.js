/* Los equipos que previenen desastres, en 3D: cada escena está en src/escenas. Mira la simulación y nunca la cambia. */
import { soltar3d } from "./kit3d.js"; import { crearEscena } from "./escenas/comun.js";
import bosque from "./escenas/bosque.js"; import rio from "./escenas/rio.js"; import mar from "./escenas/mar.js"; import volcan from "./escenas/volcan.js"; import ladera from "./escenas/ladera.js"; import campo from "./escenas/campo.js"; import escuela from "./escenas/escuela.js";
const ESC = { bosque, rio, mar, volcan, ladera, campo, escuela };
export function crearPrevenir3d(E, K3, planta) {
  const H = crearEscena(E, K3, planta), escena = ESC[planta](H), { P, raiz, robots, mueve } = H;
  function dibujar(p, dt) { H.t += dt; for (const r in robots) robots[r].g.visible = r in p.M; for (const r in p.M) { const m = p.M[r], g = robots[r].g; g.position.x = m.x; g.position.z = m.z; H.angulo(g, m, dt); mueve[r](m, p.sal[r], p, dt); } escena(p, dt); H.seguir(); }
  return { raiz, robots, movil: true, rotular: H.rotular, dibujar, centro: P.centro, limpiar() { escena.limpiar?.(); }, soltar() { soltar3d(raiz); } };
}
