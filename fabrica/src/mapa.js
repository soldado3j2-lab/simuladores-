/* El mapa de niveles: diez fábricas a lo largo de un camino y una parada por zona. Solo dibuja; quien decide qué está abierto es juego.js */
import { FABRICAS } from "./datos.js";
import FOTO from "./arteMapa.js";
export const TONO = { 1: "#C9604A", 2: "#3F8F70", 3: "#2F86B5", 4: "#E0748F", 5: "#7F5DB3", 6: "#2A93AC", 7: "#5E9B6E", 8: "#C2527F", 9: "#C0603A", 10: "#4F6F9E" }; // el mismo color de las paredes de cada fábrica
export const ANCHO = 1000, ALTO = 1445, FILA = [196, 431, 666, 901, 1136, 1371], META = 560; // META: dónde termina la vía, con el diploma
/* Cada región: fila, de x a x (en la segunda, la cuarta y la sexta el camino vuelve hacia la izquierda) */
export const REGION = { 1: [0, 70, 400], 2: [0, 480, 930], 3: [1, 930, 590], 4: [1, 510, 70], 5: [2, 70, 420], 6: [2, 500, 890], 7: [3, 930, 520], 8: [3, 420, 70], 9: [4, 70, 420], 10: [4, 500, 930] };
export const paradas = (f) => { const [fila, a, b] = REGION[f], z = FABRICAS[f].zonas; return z.map((n, i) => ({ n, x: a + ((b - a) * (i + 0.5)) / z.length, y: FILA[fila] })); };
/* El producto de cada fábrica, en su letrero */
export const PRODUCTO = {
  1: '<rect x="-17" y="-10" width="34" height="20" rx="3" fill="#5A3320"/><path d="M-6-10v20M6-10v20M-17 0h34" stroke="#8A5230" stroke-width="2.5"/>',
  2: '<ellipse rx="15" ry="10" fill="#6B4227" transform="rotate(-25)"/><path d="M-11 5C-4-4 4 4 11-6" stroke="#E9D2B0" stroke-width="2.5" fill="none"/>',
  3: '<path d="M-7 13V-3l4-6v-6h6v6l4 6v16z" fill="#FFA726"/><path d="M-7 1H7v7H-7z" fill="#FFF3DC"/><path d="M-3.500-16h7v3h-7z" fill="#2F7540"/>',
  4: '<path d="M-2 4h4v13h-4z" fill="#DDA96B"/><path d="M-9 7V-6a9 9 0 0 1 18 0V7z" fill="#F58FA8"/><path d="M-9-2V-6a9 9 0 0 1 18 0v4c-4 4-6-1-9 2-3 3-6-3-9-2z" fill="#7A2A5E"/>',
  5: '<path d="M0-15 4-6l14 9v4L4 4l-1 7 5 4H-8l5-4-1-7-14 3V3l14-9z" fill="#D93A3A"/>',
  8: '<path d="M0 17C1 8 0 4 0-2" stroke="#4E8A45" stroke-width="3" fill="none"/><path d="M0 9c5-6 9-6 12-5-2 5-7 7-12 5zM0 5c-5-6-9-6-12-5 2 5 7 7 12 5z" fill="#5FA052"/><path d="M-10-9C-10-17-4-19 0-16 4-19 10-17 10-9 10-2 5 1 0 1S-10-2-10-9z" fill="#D42B3F"/><path d="M-5-10c0-4 10-4 10 0 0 5-7 4-6 0M-10-9c3 6 8 7 10 10M10-9C7-3 2-2 0 1" stroke="#8E1730" stroke-width="1.6" fill="none"/>',
  9: '<path d="M-9-15H9C9-6 5-2 1.500-1V11H8v4H-8v-4h6.500V-1C-5-2-9-6-9-15z" fill="#8FD0DD" stroke="#2F6F86" stroke-width="1.6"/><path d="M-7.500-9H7.500C6-4 3-3 0-3S-6-4-7.500-9z" fill="#F0692B"/><path d="M-5.500-13v3" stroke="#fff" stroke-width="2"/>',
  10: '<path d="M-17 6V0c0-3 3-4 6-4l4-6C-6-12-4-12-2-12H4c2 0 4 1 5 3l3 5c4 0 5 2 5 5v5z" fill="#2F6FC4"/><path d="M-6-4l3-5h3v5zM2-4v-5h2l3 5z" fill="#DDF0F7"/><circle cx="-9" cy="6" r="5" fill="#2B2726"/><circle cx="9" cy="6" r="5" fill="#2B2726"/><circle cx="-9" cy="6" r="2" fill="#D5DBDF"/><circle cx="9" cy="6" r="2" fill="#D5DBDF"/><path d="M1-19l-5 5h4l-2 4 6-6H0z" fill="#F6BE2C"/>',
  7: '<path d="M-13-9C-13-17 13-17 13-9V12q0 4-4 4H-9q-4 0-4-4z" fill="#FFFDF7" stroke="#B9C7CC" stroke-width="1.5"/><path d="M-13-2H13V7H-13z" fill="#3E9A5B"/><path d="M0-1C-4 3-3 6 0 6S4 3 0-1z" fill="#FFFDF7"/><path d="M-11-12H11" stroke="#9FB4BB" stroke-width="2"/>',
  6: '<path d="M-16-6v13c0 8 32 8 32 0V-6z" fill="#1F6FA8"/><ellipse cy="-6" rx="16" ry="6" fill="#E9EDF0"/><path d="M-7-6c5-4 9-3 12 0l4-2v5l-4-2c-3 3-7 3-12-1z" fill="#1F6FA8"/>',
};
/* La maqueta es una foto hecha con arte/mapa.mjs: se ve en 3D y a la computadora le cuesta lo mismo que un dibujo */
let foto = ""; const maqueta = () => { if (!foto) { const b = atob(FOTO.split(",")[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); foto = URL.createObjectURL(new Blob([u], { type: "image/webp" })); } return `<image href="${foto}" width="${ANCHO}" height="${ALTO}" preserveAspectRatio="none"/>`; };
const centro = (f) => (REGION[f][1] + REGION[f][2]) / 2, medallon = (f) => `<g transform="translate(${centro(f)} ${FILA[REGION[f][0]] - 86}) scale(.74)">${PRODUCTO[f]}</g>`;
/* Una sola fábrica, para la página de inicio: el mismo pabellón del mapa */
export const dibujoFabrica = (f, abierta) => { const cx = centro(f), y = FILA[REGION[f][0]]; return `<svg viewBox="${cx - 112} ${y - 204} 224 170" aria-hidden="true"${abierta ? "" : ' class="gris"'}>${maqueta()}${medallon(f)}</svg>`; };
/* estado(n) → { abierta, pasada, ahora, hechos, total } */
export function dibujarMapa({ estado, elegida, nombreZona }) {
  let h = `<svg class="mapaN" viewBox="0 0 ${ANCHO} ${ALTO}" role="group" aria-label="Mapa de niveles"><defs>${Object.keys(REGION).map((f) => { const [fila, a, b] = REGION[f], x0 = Math.min(a, b) - 30, w = Math.abs(b - a) + 60; return `<mask id="reg${f}" maskUnits="userSpaceOnUse" x="${x0 - 20}" y="${FILA[fila] - 200}" width="${w + 40}" height="200"><rect x="${x0 + 6}" y="${FILA[fila] - 180}" width="${w - 12}" height="158" rx="24" fill="#fff" filter="url(#suave)"/></mask>`; }).join("")}<filter id="suave"><feGaussianBlur stdDeviation="7"/></filter></defs>${maqueta()}`;
  for (const f of Object.keys(REGION)) if (!estado(FABRICAS[f].zonas[0]).abierta) h += `<g mask="url(#reg${f})"><g class="gris">${maqueta()}</g></g>`;
  for (const f of Object.keys(REGION)) {
    const [fila, a, b] = REGION[f], cx = centro(f), l = paradas(f), hechas = l.filter((p) => estado(p.n).pasada).length, ab = estado(l[0].n).abierta, t = `${f}. ${FABRICAS[f].corto}`, w = t.length * 10.5 + (hechas === l.length ? 50 : 84), y = FILA[fila] + 43;
    h += `<g class="casa" data-f="${f}"><rect x="${cx - 88}" y="${FILA[fila] - 188}" width="176" height="164" fill="#0000"/>${medallon(f)}<g class="placa"><rect x="${cx - w / 2}" y="${y - 14}" width="${w}" height="30" rx="6" fill="${ab ? TONO[f] : "#857E72"}"/><rect class="filo" x="${cx - w / 2 + 3.5}" y="${y - 10.5}" width="${w - 7}" height="23" rx="3.500"/><text x="${cx}" y="${y + 7}" text-anchor="middle" fill="#FFF6E4">${t} · ${hechas === l.length ? "✓" : `${hechas} de ${l.length}`}</text></g><title>${FABRICAS[f].nombre}</title></g>`;
  }
  for (const f of Object.keys(REGION)) paradas(f).forEach((p, i) => { const e = estado(p.n), cl = e.pasada ? "lista" : !e.abierta ? "cerrada" : e.ahora ? "ahora" : "libre";
    h += `<g class="parada ${cl}${p.n === elegida ? " elegida" : ""}" data-z="${p.n}" role="button" tabindex="0" aria-pressed="${p.n === elegida}" aria-label="${FABRICAS[f].corto}, zona ${i + 1}: ${nombreZona(p.n)}. ${e.pasada ? "Pasada" : e.abierta ? `${e.hechos} de ${e.total} hechos` : "Cerrada"}"><title>${nombreZona(p.n)}</title><circle class="aro" cx="${p.x}" cy="${p.y}" r="28"/><circle class="disco" cx="${p.x}" cy="${p.y}" r="20"/>${e.pasada ? `<path class="visto" d="M${p.x - 9} ${p.y}l6 7 12-14"/>` : e.abierta ? `<text x="${p.x}" y="${p.y + 7}">${i + 1}</text>` : `<g class="candado"><path d="M${p.x - 5} ${p.y - 1}v-4a5 5 0 0 1 10 0v4"/><rect x="${p.x - 8}" y="${p.y - 2}" width="16" height="12" rx="3"/></g>`}${e.ahora ? `<g class="aqui" transform="translate(${p.x} ${p.y - 24})"><path d="M0 0c-5-9-13-14-13-23a13 13 0 0 1 26 0C13-14 5-9 0 0z"/><circle cy="-23" r="5"/></g>` : ""}</g>`; });
  return h + `<g transform="translate(${META} ${FILA.at(-1)})"><circle r="25" fill="#F2B632" stroke="#3B2618" stroke-width="3"/><path d="M-10-11H10V-3a10 10 0 0 1-20 0zM-3 6h6v5h-6zM-8 11H8v4H-8z" fill="#3B2618"/><title>Diploma</title></g></svg>`;
}
