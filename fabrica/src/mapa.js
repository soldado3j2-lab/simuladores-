/* El mapa de niveles: seis fábricas a lo largo de un camino y una parada por zona. Solo dibuja; quien decide qué está abierto es juego.js */
import { FABRICAS, COLORES } from "./datos.js";
const FILA = [178, 398, 618], TIERRA = { 1: "#BFD69A", 2: "#A9CDA0", 3: "#C9DE8E", 4: "#CFE6E2", 5: "#D9CFE8", 6: "#F0DFB0" };
/* Cada región: fila, de x a x (en la segunda fila el camino vuelve hacia la izquierda) */
const REGION = { 1: [0, 70, 400], 2: [0, 480, 930], 3: [1, 930, 590], 4: [1, 510, 70], 5: [2, 70, 420], 6: [2, 500, 890] };
export const paradas = (f) => { const [fila, a, b] = REGION[f], z = FABRICAS[f].zonas; return z.map((n, i) => ({ n, x: a + ((b - a) * (i + 0.5)) / z.length, y: FILA[fila] })); };
const arbol = (x, y, s, c, fr) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0h6v-16h-6z" fill="#8A5A38"/><circle cy="-26" r="16" fill="${c}"/><circle cx="-6" cy="-31" r="7" fill="#fff" opacity=".18"/>${fr ? `<g fill="${fr}"><circle cx="8" cy="-20" r="3.4"/><circle cx="-7" cy="-18" r="3.4"/><circle cx="3" cy="-34" r="3.4"/></g>` : ""}</g>`;
const PAISAJE = {
  1: arbol(66, 118, 1.15, "#5E9A50", "#E59A2F") + arbol(108, 98, 0.85, "#6FA35C", "#E59A2F") + arbol(378, 104, 1, "#5E9A50", "#E59A2F") + arbol(412, 126, 0.8, "#6FA35C", "#E59A2F"),
  2: '<path d="M478 142 560 52 632 142z" fill="#7FB089"/><path d="M800 142 868 66 952 142z" fill="#7FB089"/><path d="M838 142 890 88 940 142z" fill="#6A9F78"/><g stroke="#5D8E69" stroke-width="3" stroke-dasharray="3 7"><path d="M520 118h74M506 132h104M852 118h58M838 132h84"/></g>' + arbol(496, 150, 0.6, "#3F7D4B", "#C93A35") + arbol(926, 150, 0.65, "#3F7D4B", "#C93A35"),
  3: arbol(612, 336, 1.15, "#4F9A45", "#F7A325") + arbol(654, 316, 0.8, "#63A955", "#F7A325") + arbol(908, 318, 0.95, "#4F9A45", "#F7A325") + arbol(948, 342, 1.05, "#63A955", "#F7A325"),
  4: '<path d="M58 362 150 246 246 362z" fill="#8FA9B8"/><path d="M150 246l-34 43 14 9 13-10 12 12 13-11 14 8z" fill="#fff"/><path d="M382 362 452 282 520 362z" fill="#9DB6C2"/><path d="M452 282l-21 24 11 6 10-8 11 8 9-6z" fill="#fff"/>',
  5: '<g stroke="#3B2618" stroke-width="2.5" stroke-linejoin="round"><path d="M72 536h36v34H72z" fill="#D93A3A"/><path d="M112 536h36v34h-36z" fill="#F6BE2C"/><path d="M91 500h36v34H91z" fill="#2F6FC4"/><path d="m386 570 20-38 20 38z" fill="#4E9A57"/><circle cx="446" cy="554" r="16" fill="#F6BE2C"/></g>',
  6: '<path d="M842 470c40-26 100-14 158-22v230H846c-20-50 10-70-6-110-6-32-14-60 2-80z" fill="#6FBAD6"/><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"><path d="M880 500q8-6 16 0t16 0M930 640q8-6 16 0t16 0M948 478q8-6 16 0t16 0"/></g><g transform="translate(930 536)" stroke="#3B2618" stroke-width="2.5" stroke-linejoin="round"><path d="M-42 0h86l-14 22h-58z" fill="#C8425F"/><path d="M-20-22h26V0h-26z" fill="#FFF3DC"/><path d="M16 0v-46" /><path d="M16-44l24 32H16z" fill="#F2B632"/></g>',
};
/* El producto de cada fábrica, en su letrero */
const PRODUCTO = {
  1: '<rect x="-17" y="-10" width="34" height="20" rx="3" fill="#5A3320"/><path d="M-6-10v20M6-10v20M-17 0h34" stroke="#8A5230" stroke-width="2.5"/>',
  2: '<ellipse rx="15" ry="10" fill="#6B4227" transform="rotate(-25)"/><path d="M-11 5C-4-4 4 4 11-6" stroke="#E9D2B0" stroke-width="2.5" fill="none"/>',
  3: '<path d="M-7 13V-3l4-6v-6h6v6l4 6v16z" fill="#FFA726"/><path d="M-7 1H7v7H-7z" fill="#FFF3DC"/><path d="M-3.500-16h7v3h-7z" fill="#2F7540"/>',
  4: '<path d="M-2 4h4v13h-4z" fill="#DDA96B"/><path d="M-9 7V-6a9 9 0 0 1 18 0V7z" fill="#F58FA8"/><path d="M-9-2V-6a9 9 0 0 1 18 0v4c-4 4-6-1-9 2-3 3-6-3-9-2z" fill="#7A2A5E"/>',
  5: '<path d="M0-15 4-6l14 9v4L4 4l-1 7 5 4H-8l5-4-1-7-14 3V3l14-9z" fill="#D93A3A"/>',
  6: '<path d="M-16-6v13c0 8 32 8 32 0V-6z" fill="#1F6FA8"/><ellipse cy="-6" rx="16" ry="6" fill="#E9EDF0"/><path d="M-7-6c5-4 9-3 12 0l4-2v5l-4-2c-3 3-7 3-12-1z" fill="#1F6FA8"/>',
};
const edificio = (f, cx, base, abierta) => { const c = COLORES[FABRICAS[f].color].c, C = abierta ? c : "#A9A294", t = abierta ? "#FFE7B8" : "#8C8780";
  return `<g transform="translate(${cx} ${base})" stroke="#3B2618" stroke-width="3" stroke-linejoin="round"><ellipse cy="2" rx="92" ry="10" fill="#3B2618" opacity=".14" stroke="none"/><path d="M46-62v-42h15v42z" fill="${C}"/><path d="M-74 0v-62l34-24v24l34-24v24l34-24v24h46V0z" fill="${C}"/><path d="M-74-10H74V0H-74z" fill="#3B2618" opacity=".25" stroke="none"/><g fill="${t}"><path d="M-62-46h20v18h-20zM42-46h20v18H42z"/><path d="M42 0v-20h20V0z"/></g><circle cy="-28" r="25" fill="#FFFAEE"/><g transform="translate(0 -28)" stroke="none"${abierta ? "" : ' opacity=".45"'}>${PRODUCTO[f]}</g></g>${abierta ? `<g fill="#fff" opacity=".8"><circle class="hu" cx="${cx + 72}" cy="${base - 98}" r="7"/><circle class="hu h2" cx="${cx + 88}" cy="${base - 110}" r="9"/></g>` : ""}`; };
/* estado(n) → { abierta, pasada, ahora, hechos, total } */
export function dibujarMapa({ estado, elegida, nombreZona }) {
  const camino = `M44 ${FILA[0]}H926C1000 ${FILA[0]} 1000 ${FILA[1]} 926 ${FILA[1]}H74C0 ${FILA[1]} 0 ${FILA[2]} 74 ${FILA[2]}H930`;
  let h = `<svg class="mapaN" viewBox="0 0 1000 670" role="group" aria-label="Mapa de niveles"><rect width="1000" height="670" fill="#E4EDCF"/>`;
  for (const f of Object.keys(REGION)) { const [fila, a, b] = REGION[f], x0 = Math.min(a, b) - 26, w = Math.abs(b - a) + 52; h += `<rect x="${x0}" y="${FILA[fila] - 152}" width="${w}" height="196" rx="46" fill="${TIERRA[f]}"/>${PAISAJE[f]}`; }
  h += `<path d="${camino}" fill="none" stroke="#B98F5E" stroke-width="34" stroke-linecap="round"/><path d="${camino}" fill="none" stroke="#F3E0BC" stroke-width="27" stroke-linecap="round"/><path d="${camino}" fill="none" stroke="#C9A878" stroke-width="3" stroke-dasharray="10 12"/>`;
  for (const f of Object.keys(REGION)) {
    const [fila, a, b] = REGION[f], cx = (a + b) / 2, l = paradas(f), hechas = l.filter((p) => estado(p.n).pasada).length, ab = estado(l[0].n).abierta, t = `${f}. ${FABRICAS[f].corto}`, w = t.length * 10.5 + (hechas === l.length ? 44 : 78), y = FILA[fila] - 158;
    h += `<g class="casa" data-f="${f}">` + edificio(f, cx, FILA[fila] - 34, ab) + `<g class="placa"><rect x="${cx - w / 2}" y="${y - 13}" width="${w}" height="30" rx="15" fill="${ab ? "#3B2618" : "#7B7468"}"/><text x="${cx}" y="${y + 8}" text-anchor="middle" fill="#FFF3DC">${t} · ${hechas === l.length ? "✓" : `${hechas} de ${l.length}`}</text></g><title>${FABRICAS[f].nombre}</title></g>`;
  }
  for (const f of Object.keys(REGION)) paradas(f).forEach((p, i) => { const e = estado(p.n), cl = e.pasada ? "lista" : !e.abierta ? "cerrada" : e.ahora ? "ahora" : "libre";
    h += `<g class="parada ${cl}${p.n === elegida ? " elegida" : ""}" data-z="${p.n}" role="button" tabindex="0" aria-pressed="${p.n === elegida}" aria-label="${FABRICAS[f].corto}, zona ${i + 1}: ${nombreZona(p.n)}. ${e.pasada ? "Pasada" : e.abierta ? `${e.hechos} de ${e.total} hechos` : "Cerrada"}"><title>${nombreZona(p.n)}</title><circle class="aro" cx="${p.x}" cy="${p.y}" r="28"/><circle class="disco" cx="${p.x}" cy="${p.y}" r="20"/>${e.pasada ? `<path class="visto" d="M${p.x - 9} ${p.y}l6 7 12-14"/>` : e.abierta ? `<text x="${p.x}" y="${p.y + 7}">${i + 1}</text>` : `<g class="candado"><path d="M${p.x - 5} ${p.y - 1}v-4a5 5 0 0 1 10 0v4"/><rect x="${p.x - 8}" y="${p.y - 2}" width="16" height="12" rx="3"/></g>`}${e.ahora ? `<g class="aqui" transform="translate(${p.x} ${p.y - 24})"><path d="M0 0c-5-9-13-14-13-23a13 13 0 0 1 26 0C13-14 5-9 0 0z"/><circle cy="-23" r="5"/></g>` : ""}</g>`; });
  return h + `<g transform="translate(944 ${FILA[2]})"><circle r="25" fill="#F2B632" stroke="#3B2618" stroke-width="3"/><path d="M-10-11H10V-3a10 10 0 0 1-20 0zM-3 6h6v5h-6zM-8 11H8v4H-8z" fill="#3B2618"/><title>Diploma</title></g></svg>`;
}
