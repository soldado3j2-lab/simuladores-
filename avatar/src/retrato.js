/* Dibuja muñecos fuera de la pantalla: miniaturas de las piezas y fotos */
import * as THREE from "three"; import { Muneco } from "./muneco.js"; import { iluminar, pintaFondo } from "./escena.js";
export const LADO = 148, T = { R: null, S: null, K: null };
export function mini() { if (T.R) return; T.R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); T.R.setSize(LADO, LADO); T.S = new THREE.Scene(); T.K = new THREE.PerspectiveCamera(26, 1, 0.1, 60); iluminar(T.S, T.R); }
/* cerca: solo la cabeza, para las fotos chicas */
export function retrato(r, lado = 640, cerca = false, giro = -0.18) {
  const c = document.createElement("canvas"); c.width = c.height = lado; const x = c.getContext("2d"); x.drawImage(pintaFondo(r.fondo, lado, lado), 0, 0); mini(); T.R.setSize(lado, lado);
  const m = new Muneco(cerca ? { ...r, mano: "no", mascota: "no", pose: "parado" } : r, cerca ? { borde: 0.05 } : {}); m.anima(0.6, true); m.grupo.rotation.y = giro; T.S.add(m.grupo);
  const aire = m.enAire ? 0.35 : 0, alto = r.sombrero === "no" ? 0 : 0.2, y = m.altoTotal + aire + alto;
  if (cerca) { const w = y - m.f.d[1] * 0.95; T.K.position.set(0, w + 0.2, 6.2); T.K.lookAt(0, w, 0); } else { const s = { isla: 0.42, chimeneas: 0.5, mago: 0.2 }[r.sombrero] || 0; T.K.position.set(0, y - 0.5 + s, 7.6 + s * 4); T.K.lookAt(0, y - 1.05 + s, 0); }
  T.R.render(T.S, T.K); x.drawImage(T.R.domElement, 0, 0); m.suelta(); T.R.setSize(LADO, LADO); return c;
}
