/* La cara se pinta en un lienzo y se pega sobre la cabeza. Unidades: 1 = medio ancho del parche, y hacia abajo */
import { TINTA } from "./catalogo.js";
const PI2 = Math.PI * 2;
export const mezcla = (a, b, t) => { const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return "#" + [0, 1, 2].map((i) => Math.round(n(a, i) * (1 - t) + n(b, i) * t).toString(16).padStart(2, "0")).join(""); };
export const luz = (h) => (parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11) / 255;

/* Lápiz: atajos para dibujar con borde de tinta */
export function lapiz(x) {
  const L = {
    x, g: 0.035, tinta: TINTA,
    elipse(cx, cy, a, b, c, borde = true, rot = 0) { x.beginPath(); x.ellipse(cx, cy, a, b, rot, 0, PI2); L.fin(c, borde); },
    poli(p, c, borde = true) { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); L.fin(c, borde); },
    curva(p, c, borde = true) { x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length; i += 2) x.quadraticCurveTo(...p[i], ...p[i + 1]); x.closePath(); L.fin(c, borde); },
    linea(p, c = L.tinta, g = L.g) { x.beginPath(); x.moveTo(...p[0]); if (p.length === 3) x.quadraticCurveTo(...p[1], ...p[2]); else for (const q of p.slice(1)) x.lineTo(...q); x.strokeStyle = c; x.lineWidth = g; x.stroke(); },
    fin(c, borde) { if (c) { x.fillStyle = c; x.fill(); } if (borde) { x.strokeStyle = L.tinta; x.lineWidth = L.g; x.stroke(); } },
    estrella(cx, cy, r, c, borde = true, k = 0.5) { L.poli(Array.from({ length: 10 }, (_, i) => { const a = -PI2 / 4 + (i * PI2) / 10, q = i % 2 ? r * k : r; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }), c, borde); },
    corazon(cx, cy, r, c, borde = true) { x.beginPath(); x.moveTo(cx, cy + r); x.bezierCurveTo(cx - r * 1.7, cy - r * 0.1, cx - r * 0.8, cy - r * 1.3, cx, cy - r * 0.35); x.bezierCurveTo(cx + r * 0.8, cy - r * 1.3, cx + r * 1.7, cy - r * 0.1, cx, cy + r); L.fin(c, borde); },
  }; x.lineCap = x.lineJoin = "round"; return L;
}

function ojo(L, r, cx, cy, s, k, cerrado) {
  const c = r.c.ojos, claro = "#FFFFFF", brillo = (e = 1) => { L.elipse(cx - 0.05, cy - 0.07, 0.05 * e, 0.06 * e, claro, false); L.elipse(cx + 0.05, cy + 0.06, 0.022 * e, 0.026 * e, claro, false); };
  if (k === "vinilo" && !cerrado) { L.elipse(cx, cy + 0.02, 0.185, 0.215, L.tinta === TINTA ? null : L.tinta, false); L.elipse(cx, cy + 0.02, 0.165, 0.195, mezcla(c, "#0B080A", 0.88), false); L.elipse(cx + 0.055, cy - 0.065, 0.035, 0.042, claro, false); return; }
  if (k === "pantalla") { L.elipse(cx, cy, 0.17, cerrado ? 0.02 : 0.2, c, false); if (!cerrado) L.elipse(cx, cy, 0.09, 0.12, mezcla(c, "#FFFFFF", 0.6), false); return; }
  if (cerrado || k === "felices") return L.linea([[cx - 0.14, cy + 0.04], [cx, cy + (cerrado ? 0.13 : -0.16)], [cx + 0.14, cy + 0.04]], L.tinta, 0.06);
  const iris = (e = 1) => { L.elipse(cx, cy + 0.01, 0.115 * e, 0.14 * e, c, false); L.elipse(cx, cy + 0.015, 0.06 * e, 0.075 * e, mezcla(c, "#0A0508", 0.75), false); };
  if (k === "estrella") { L.estrella(cx, cy, 0.21, c); L.elipse(cx - 0.05, cy - 0.05, 0.03, 0.03, claro, false); return; }
  if (k === "corazon") { L.corazon(cx, cy, 0.16, c); L.elipse(cx - 0.07, cy - 0.06, 0.03, 0.035, claro, false); return; }
  if (k === "redondos") { L.elipse(cx, cy, 0.105, 0.13, mezcla(c, "#0A0508", 0.45), false); brillo(0.8); return; }
  L.elipse(cx, cy, 0.17, 0.2, claro); if (k === "gato") { L.elipse(cx, cy, 0.14, 0.17, c, false); L.elipse(cx, cy, 0.035, 0.14, "#1A1014", false); brillo(0.8); } else { iris(1.05); brillo(); }
  if (k === "dormidos" || k === "picaros") { const d = k === "picaros" ? 0.09 * s : 0, p = r.parpado; L.x.beginPath(); L.x.moveTo(cx - 0.2, cy - 0.03 - d); L.x.lineTo(cx + 0.2, cy - 0.03 + d); L.x.lineTo(cx + 0.2, cy - 0.24); L.x.lineTo(cx - 0.2, cy - 0.24); L.x.closePath(); L.x.save(); L.x.clip(); L.elipse(cx, cy, 0.185, 0.215, p, false); L.x.restore(); L.linea([[cx - 0.17, cy - 0.03 - d * 0.85], [cx + 0.17, cy - 0.03 + d * 0.85]], L.tinta, 0.045); }
  if (k === "pestanas") { L.linea([[cx - 0.17, cy - 0.08], [cx, cy - 0.29], [cx + 0.17, cy - 0.08]], L.tinta, 0.05); for (const t of [0.3, 0.75]) L.linea([[cx + s * (0.09 + t * 0.09), cy - 0.17 + t * 0.09], [cx + s * (0.17 + t * 0.11), cy - 0.27 + t * 0.12]], L.tinta, 0.035); }
}
function boca(L, r, y, w) {
  if (r.boca === "no") return; const k = r.boca, negro = "#5A1A24", roja = "#EF6A6A", b = "#FFFFFF", T = L.tinta;
  if (r.especie === "robot") L.elipse(0, y, 0, 0, null, false);
  const abierta = (h, ww = w) => { L.x.beginPath(); L.x.moveTo(-ww, y - 0.06); L.x.quadraticCurveTo(0, y, ww, y - 0.06); L.x.quadraticCurveTo(ww * 0.85, y + h, 0, y + h); L.x.quadraticCurveTo(-ww * 0.85, y + h, -ww, y - 0.06); L.x.closePath(); };
  if (k === "sonrisa") return L.linea([[-w, y - 0.04], [0, y + 0.15], [w, y - 0.04]], T, 0.05);
  if (k === "seria") return L.linea([[-w * 0.7, y + 0.02], [w * 0.7, y + 0.02]], T, 0.05);
  if (k === "lado") return L.linea([[-w * 0.7, y + 0.05], [w * 0.4, y + 0.12], [w, y - 0.07]], T, 0.05);
  if (k === "sorpresa") { L.elipse(0, y + 0.03, 0.09, 0.11, negro); L.elipse(0, y + 0.09, 0.05, 0.035, roja, false); return; }
  if (k === "gatito") { L.linea([[-w, y], [-w / 2, y + 0.13], [0, y - 0.01]], T, 0.05); return L.linea([[0, y - 0.01], [w / 2, y + 0.13], [w, y]], T, 0.05); }
  if (k === "lengua") { L.curva([[-0.02, y + 0.04], [0.0, y + 0.24], [0.08, y + 0.23], [0.17, y + 0.2], [0.15, y + 0.03]], roja); L.linea([[-w, y - 0.04], [0, y + 0.12], [w, y - 0.04]], T, 0.05); return; }
  abierta(0.24); L.fin(negro, false); L.x.save(); abierta(0.24); L.x.clip();
  if (k === "frenos") { L.x.fillStyle = b; L.x.fillRect(-1, y - 0.1, 2, 0.4); L.linea([[-1, y + 0.08], [1, y + 0.08]], "#7C8794", 0.03); for (let i = -4; i < 5; i++) { L.linea([[i * 0.08 + 0.04, y - 0.1], [i * 0.08 + 0.04, y + 0.3]], "#C9D1D9", 0.012); L.x.fillStyle = r.c.ojos; L.x.fillRect(i * 0.08 - 0.02, y + 0.055, 0.045, 0.05); } }
  else { L.elipse(0, y + 0.24, w * 0.6, 0.1, roja, false); if (k === "risa") { L.x.fillStyle = b; L.x.fillRect(-1, y - 0.1, 2, 0.13); } else for (const s of [-1, 1]) L.poli([[s * w * 0.75, y - 0.06], [s * w * 0.3, y - 0.05], [s * w * 0.5, y + 0.12]], b, false); }
  L.x.restore(); abierta(0.24); L.fin(null, true);
}
/* Marcas propias de cada especie: van debajo de ojos y boca */
const MARCAS = {
  jaguar: (L, r) => { L.elipse(0, 0.42, 0.42, 0.3, r.c.piel2, false); for (const s of [-1, 1]) { L.elipse(s * 0.36, -0.36, 0.13, 0.07, r.c.piel2, false); for (const [a, b] of [[0.2, 0.42], [0.26, 0.5], [0.31, 0.4]]) L.elipse(s * a, b, 0.016, 0.016, TINTA, false); } for (const [x, y, a] of [[0, -0.62, 0.07], [-0.2, -0.72, 0.06], [0.2, -0.72, 0.06], [0, -0.42, 0.04]]) L.elipse(x, y, a, a * 1.3, mezcla(r.c.piel, TINTA, 0.75), false); },
  llama: (L, r) => L.elipse(0, 0.36, 0.4, 0.34, r.c.piel2, false),
  oso: (L, r) => { for (const s of [-1, 1]) { L.x.beginPath(); L.x.ellipse(s * 0.38, -0.02, 0.29, 0.33, 0, 0, PI2); L.x.strokeStyle = r.c.piel2; L.x.lineWidth = 0.13; L.x.stroke(); } L.elipse(0, 0.42, 0.36, 0.28, r.c.piel2, false); },
  rana: (L, r) => L.elipse(0, 0.62, 0.75, 0.38, r.c.piel2, false),
  dragon: (L, r) => { L.elipse(0, 0.46, 0.42, 0.3, r.c.piel2, false); for (const s of [-1, 1]) L.elipse(s * 0.1, 0.24, 0.03, 0.04, TINTA, false); },
  robot: (L, r) => { L.x.beginPath(); L.x.roundRect(-0.8, -0.5, 1.6, 1.14, 0.25); L.fin("#1E2A38", true); L.x.beginPath(); L.x.roundRect(-0.74, -0.44, 1.48, 1.02, 0.2); L.x.strokeStyle = "#3C5166"; L.x.lineWidth = 0.025; L.x.stroke(); },
  lapiz: () => {}, cacao: () => {},
};
const NARIZ = { jaguar: [0.24, 0.085, "#7A3B34"], llama: [0.22, 0.06, "#7A4B3C"], oso: [0.25, 0.1, "#2B1A16"], persona: [0.17, 0.045, null] };
export function pintaCara(x, T, r, cerrado) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, T, T); x.setTransform(T / 2, 0, 0, T / 2, T / 2, T / 2); const L = lapiz(x), e = r.especie, c = r.c, robot = e === "robot", D = c.detalle, d = r.detalle;
  const oscura = !robot && luz(c.piel) < 0.27; if (robot) L.tinta = "#EAF6FF"; else if (oscura && !["oso"].includes(e)) L.tinta = luz(c.piel) < 0.12 ? "#8D7A78" : "#160B08";
  const T0 = L.tinta; L.tinta = TINTA; (MARCAS[e] || (() => {}))(L, r); L.tinta = T0;
  const baja = ["jaguar", "oso", "llama", "dragon"].includes(e), yb = baja ? 0.44 : e === "rana" ? 0.46 : 0.36, ox = e === "alien" ? 0.42 : 0.41;
  if (d === "antifaz") L.curva([[-0.72, -0.18], [-0.35, -0.38], [0, -0.16], [0.35, -0.38], [0.72, -0.18], [0.66, 0.28], [0.32, 0.24], [0.08, 0.2], [0, 0.06], [-0.08, 0.2], [-0.32, 0.24], [-0.66, 0.28], [-0.72, -0.18]], D);
  if (d === "rayo") L.poli([[-0.5, -0.62], [-0.2, -0.62], [-0.32, -0.2], [-0.14, -0.22], [-0.46, 0.5], [-0.42, 0.04], [-0.62, 0.06]], D);
  if (d === "rayas") for (const s of [-1, 1]) for (const i of [0, 1]) L.linea([[s * 0.36, 0.25 + i * 0.1], [s * 0.68, 0.19 + i * 0.1]], i ? mezcla(D, "#FFFFFF", 0.55) : D, 0.06);
  if (d === "rubor") for (const s of [-1, 1]) { x.globalAlpha = 0.55; L.elipse(s * 0.58, 0.25, 0.13, 0.085, robot ? D : mezcla(D, "#FF7A7A", 0.4), false); x.globalAlpha = 1; }
  if (d === "pecas") for (const s of [-1, 1]) for (const [a, b] of [[0.46, 0.22], [0.56, 0.27], [0.64, 0.2], [0.52, 0.33]]) L.elipse(s * a, b, 0.022, 0.022, mezcla(D, "#5A3320", 0.4), false);
  if (d === "tornillos") for (const s of [-1, 1]) { L.elipse(s * 0.6, 0.32, 0.075, 0.075, "#C9D1D9"); L.linea([[s * 0.6 - 0.04, 0.28], [s * 0.6 + 0.04, 0.36]], TINTA, 0.03); }
  const N = NARIZ[e]; if (d === "barba") { x.beginPath(); x.moveTo(-0.8, 0); x.quadraticCurveTo(-0.56, 0.36, -0.24, yb - 0.1); x.quadraticCurveTo(0, yb - 0.24, 0.24, yb - 0.1); x.quadraticCurveTo(0.56, 0.36, 0.8, 0); x.quadraticCurveTo(0.8, 0.86, 0.3, 0.9); x.quadraticCurveTo(0, 1.02, -0.3, 0.9); x.quadraticCurveTo(-0.8, 0.86, -0.8, 0); L.fin(D, true); }
  if (d === "barba" && r.boca === "no") L.linea([[-0.12, yb + 0.12], [0, yb + 0.2], [0.12, yb + 0.12]], TINTA, 0.045);
  if (N) N[2] ? L.curva([[-N[1] * 1.2, N[0] - N[1] * 0.6], [0, N[0] - N[1] * 1.1], [N[1] * 1.2, N[0] - N[1] * 0.6], [N[1], N[0] + N[1] * 0.6], [0, N[0] + N[1] * 0.8], [-N[1], N[0] + N[1] * 0.6], [-N[1] * 1.2, N[0] - N[1] * 0.6]], N[2], false) : L.linea([[-0.05, N[0]], [0, N[0] + 0.06], [0.05, N[0]]], mezcla(c.piel, TINTA, 0.45), 0.04);
  r = { ...r, parpado: robot ? "#1E2A38" : e === "oso" ? c.piel : mezcla(c.piel, "#000000", 0.08) };
  if (r.ojos === "ciclope") { x.save(); x.translate(0, -0.08); x.scale(1.75, 1.6); ojo(L, r, 0, 0, 1, "grandes", cerrado); x.restore(); }
  else { const k = r.ojos === "tres" ? "grandes" : r.ojos; for (const s of [-1, 1]) ojo(L, r, s * ox, 0, s, k, cerrado); if (r.ojos === "tres") { x.save(); x.translate(0, -0.42); x.scale(0.85, 0.85); ojo(L, r, 0, 0, 1, k, cerrado); x.restore(); } }
  if (r.cejas !== "no" && r.ojos !== "tres") { const k = r.cejas, g = k === "gruesas" ? 0.1 : 0.055, cc = robot ? "#EAF6FF" : luz(c.pelo) - luz(c.piel) > -0.08 && luz(c.pelo) - luz(c.piel) < 0.08 ? mezcla(c.pelo, luz(c.pelo) > 0.3 ? "#000000" : "#FFFFFF", 0.45) : c.pelo, y = -0.33 - (k === "sorpresa" ? 0.1 : 0), i = k === "valientes" ? 0.1 : -0.02; if (r.ojos === "ciclope") L.linea([[-0.24, y - 0.14], [0, y - 0.24], [0.24, y - 0.14]], cc, g); else for (const s of [-1, 1]) L.linea([[s * (ox - 0.14), y + i], [s * ox, y - 0.07], [s * (ox + 0.15), y - (k === "valientes" ? 0.05 : -0.02)]], cc, g); }
  if (e !== "condor") boca(L, r, yb + (e === "robot" ? -0.02 : 0), baja ? 0.17 : e === "rana" ? 0.34 : 0.21);
  if (d === "bigote") for (const s of [-1, 1]) L.curva([[0, yb - 0.13], [s * 0.2, yb - 0.2], [s * 0.34, yb - 0.05], [s * 0.42, yb - 0.02], [s * 0.45, yb - 0.13], [s * 0.4, yb + 0.1], [s * 0.2, yb + 0.02], [s * 0.05, yb + 0.02], [0, yb - 0.13]], D, false);
  if (d === "curita") { x.save(); x.translate(0.56, 0.3); x.rotate(-0.4); x.beginPath(); x.roundRect(-0.15, -0.055, 0.3, 0.11, 0.05); L.fin(D, true); x.fillStyle = mezcla(D, "#FFFFFF", 0.6); x.fillRect(-0.05, -0.045, 0.1, 0.09); x.restore(); }
}

/* Telas: lienzo de 1024×512 que da la vuelta al cuerpo. El frente está en x = 512; arriba es el cuello */
export const TELAS = {
  camiseta: (L, a, b) => { L.x.fillStyle = b; L.x.fillRect(0, 0, 1024, 40); L.x.fillRect(0, 470, 1024, 42); },
  rayas: (L, a, b) => { L.x.fillStyle = b; for (let i = 0; i < 4; i++) L.x.fillRect(0, 60 + i * 125, 1024, 62); },
  estrella: (L, a, b) => { L.x.fillStyle = b; L.x.fillRect(0, 0, 1024, 36); L.estrella(512, 260, 120, b); },
  futbol: (L, a, b) => { L.x.fillStyle = b; for (let i = 0; i < 8; i++) L.x.fillRect(i * 128 + 32, 0, 64, 512); L.x.fillRect(0, 0, 1024, 40); },
  bordada: (L, a, b) => { for (const [y, n] of [[70, 20], [440, 20]]) for (let i = 0; i < n; i++) L.elipse((i + 0.5) * (1024 / n), y, 17, 17, [b, "#F2603C", "#2EC4B6", "#FFB400"][i % 4], false); L.x.fillStyle = b; L.x.fillRect(0, 105, 1024, 10); L.x.fillRect(0, 400, 1024, 10); for (const s of [-1, 1]) { L.linea([[512 + s * 70, 330], [512 + s * 60, 250], [512 + s * 95, 180]], "#3BA55D", 10); L.estrella(512 + s * 95, 190, 34, b, false, 0.6); L.elipse(512 + s * 95, 190, 11, 11, "#FFD23F", false); } },
  capucha: (L, a, b) => { L.x.beginPath(); L.x.moveTo(400, 480); L.x.lineTo(430, 330); L.x.lineTo(594, 330); L.x.lineTo(624, 480); L.x.closePath(); L.fin(mezcla(a, "#000000", 0.12), true); for (const s of [-1, 1]) { L.linea([[512 + s * 34, 40], [512 + s * 40, 190]], b, 12); L.elipse(512 + s * 40, 200, 11, 14, b, false); } L.x.fillStyle = b; L.x.fillRect(0, 484, 1024, 28); },
  chaqueta: (L, a, b) => { L.x.fillStyle = b; L.x.fillRect(440, 0, 144, 512); for (const s of [-1, 1]) { L.poli([[512 + s * 72, 0], [512 + s * 72, 210], [512 + s * 165, 90], [512 + s * 130, 0]], mezcla(a, "#FFFFFF", 0.14)); L.linea([[512 + s * 72, 0], [512 + s * 72, 512]], L.tinta, 9); L.linea([[512 + s * 120, 350], [512 + s * 200, 330]], "#C9D1D9", 9); } },
  overol: (L, a, b) => { L.x.fillStyle = b; L.x.fillRect(0, 0, 1024, 512); L.x.fillStyle = a; L.x.fillRect(0, 330, 1024, 182); L.x.beginPath(); L.x.roundRect(392, 150, 240, 230, 24); L.fin(a, true); L.x.fillStyle = a; L.x.fillRect(397, 330, 230, 60); for (const s of [-1, 1]) { L.linea([[512 + s * 95, 175], [512 + s * 130, 0]], L.tinta, 58); L.linea([[512 + s * 95, 175], [512 + s * 130, 0]], a, 42); L.elipse(512 + s * 92, 182, 18, 18, "#FFD23F"); L.linea([[512 + s * 330, 330], [512 + s * 400, 0]], a, 46); } L.x.beginPath(); L.x.roundRect(452, 220, 120, 90, 14); L.fin(mezcla(a, "#FFFFFF", 0.16), true); },
  vestido: (L, a, b) => { L.x.fillStyle = b; L.x.fillRect(0, 0, 1024, 26); L.x.fillRect(0, 208, 1024, 34); L.x.fillRect(0, 470, 1024, 42); for (let i = 0; i < 16; i++) for (const j of [0, 1]) L.elipse((i + j * 0.5) * 64 + 16, 310 + j * 85, 13, 13, b, false); },
  bata: (L, a, b) => { L.x.fillStyle = b; L.x.beginPath(); L.x.moveTo(440, 0); L.x.lineTo(584, 0); L.x.lineTo(512, 190); L.x.fill(); for (const s of [-1, 1]) L.poli([[512 + s * 72, 0], [512, 190], [512 + s * 130, 120], [512 + s * 140, 0]], "#FFFFFF"); L.linea([[512, 190], [512, 512]], L.tinta, 7); for (const y of [240, 320, 400]) L.elipse(534, y, 9, 9, L.tinta, false); L.x.beginPath(); L.x.roundRect(600, 190, 90, 80, 8); L.fin("#FFFFFF", true); L.linea([[625, 200], [625, 165]], "#D7263D", 12); L.linea([[655, 200], [655, 168]], "#2B6FD6", 12); },
  leva: (L, a, b) => { L.x.beginPath(); L.x.moveTo(400, 30); L.x.lineTo(624, 30); L.x.lineTo(580, 512); L.x.lineTo(444, 512); L.x.closePath(); L.fin(b, true); for (let i = 0; i < 5; i++) { const y = 90 + i * 84, w = 78 - i * 8; L.linea([[512 - w, y], [512 + w, y]], "#FFD23F", 12); for (const s of [-1, 1]) L.elipse(512 + s * w, y, 15, 15, "#FFD23F"); } L.x.fillStyle = b; L.x.fillRect(0, 0, 1024, 40); L.x.fillStyle = "#FFFDF6"; L.x.save(); L.x.translate(512, 250); L.x.rotate(0.62); L.x.fillRect(-420, -14, 840, 28); L.x.restore(); },
  heroe: (L, a, b) => { L.poli([[402, 120], [622, 120], [650, 190], [512, 350], [374, 190]], b); L.poli([[540, 140], [455, 245], [508, 245], [480, 325], [575, 215], [520, 215]], a); L.x.fillStyle = b; L.x.fillRect(0, 440, 1024, 72); L.elipse(512, 474, 44, 34, "#FFFDF6"); },
  armadura: (L, a, b) => { L.linea([[512, 30], [512, 330]], mezcla(a, "#000000", 0.35), 10); for (let i = 0; i < 3; i++) L.linea([[180, 340 + i * 55], [512, 370 + i * 55], [844, 340 + i * 55]], mezcla(a, "#000000", 0.4), 9); L.corazon(512, 200, 62, b); for (let i = 0; i < 14; i++) L.elipse(i * 73 + 36, 24, 11, 11, "#FFD23F", false); },
  espacial: (L, a, b) => { L.x.beginPath(); L.x.roundRect(400, 190, 224, 150, 22); L.fin("#3C5166", true); ["#D7263D", "#FFD23F", "#3BA55D"].forEach((c, i) => L.elipse(446 + i * 66, 235, 20, 20, c)); L.x.fillStyle = "#9CE7FF"; L.x.fillRect(430, 280, 164, 34); L.x.fillStyle = b; L.x.fillRect(0, 430, 1024, 40); L.x.fillRect(0, 0, 1024, 46); L.x.save(); L.x.translate(700, 180); L.x.fillStyle = "#FFD23F"; L.x.fillRect(-45, -30, 90, 30); L.x.fillStyle = "#2B6FD6"; L.x.fillRect(-45, 0, 90, 15); L.x.fillStyle = "#D7263D"; L.x.fillRect(-45, 15, 90, 15); L.x.restore(); },
  terno: (L, a, b) => { L.poli([[425, 0], [599, 0], [512, 300]], "#FFFDF6"); L.poli([[490, 40], [534, 40], [545, 220], [512, 270], [479, 220]], b); L.poli([[480, 20], [544, 20], [528, 62], [496, 62]], b); for (const s of [-1, 1]) L.poli([[512 + s * 87, 0], [512, 300], [512 + s * 150, 140], [512 + s * 160, 0]], mezcla(a, "#FFFFFF", 0.14)); L.linea([[512, 300], [512, 512]], L.tinta, 8); for (const y of [360, 440]) L.elipse(512, y, 13, 13, b); L.poli([[640, 170], [700, 170], [690, 130], [670, 165], [650, 130]], b); },
  poncho: (L, a, b) => { const z = mezcla(b, "#FFFFFF", 0.45); for (const [y, h, c] of [[0, 30, b], [150, 22, b], [186, 60, z], [260, 22, b], [400, 60, b], [470, 18, z]]) { L.x.fillStyle = c; L.x.fillRect(0, y, 1024, h); } for (let i = 0; i < 32; i++) L.poli([[i * 32, 246], [i * 32 + 16, 196], [i * 32 + 32, 246]], a, false); },
  remiendos: (L, a, b) => { L.x.save(); L.x.translate(512, 250); L.x.rotate(0.15); L.x.fillStyle = b; L.x.fillRect(-110, -90, 220, 180); L.x.setLineDash([22, 16]); L.x.strokeStyle = L.tinta; L.x.lineWidth = 10; L.x.strokeRect(-110, -90, 220, 180); L.x.restore(); },
};
