/* Íconos de línea, dibujados en 32×32 */
const s = (d, extra = "") => `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${extra}</svg>`;
export const ICONOS = {
  listos: s('<path d="M16 4l3.4 7.4 8 .9-6 5.4 1.7 7.9L16 21.6l-7.1 4 1.7-7.9-6-5.4 8-.9z"/>'),
  especie: s('<ellipse cx="16" cy="21" rx="6.5" ry="5.2"/><circle cx="7" cy="14.5" r="2.7"/><circle cx="12.4" cy="8.8" r="2.7"/><circle cx="19.6" cy="8.8" r="2.7"/><circle cx="25" cy="14.5" r="2.7"/>'),
  cuerpo: s('<circle cx="16" cy="8" r="4.6"/><path d="M9 26v-6a7 7 0 0114 0v6M13 28v-7M19 28v-7"/>'),
  cara: s('<circle cx="16" cy="16" r="11.5"/><path d="M11.5 13v1.5M20.5 13v1.5M10.5 19c2.8 4 8.200 4 11 0"/>'),
  pelo: s('<path d="M6 21C4 9 10 4 17 4s12 6 9 17"/><path d="M6 21c4-1 7-4 8-9 3 4 7 6 12 7"/><path d="M8.500 22c1 4 4 6 7.500 6s6.500-2 7.500-6"/>'),
  cabeza: s('<path d="M3 22c6 3.500 20 3.500 26 0"/><path d="M7.500 22.500C7 12 10 7 16 7s9 5 8.500 15.500"/><path d="M8 18c5 2 11 2 16 0"/>'),
  ropa: s('<path d="M11 5l-7 4 2.500 6L9 14v13h14V14l2.500 1L28 9l-7-4c-1 3-9 3-10 0z"/>'),
  extras: s('<rect x="7" y="10" width="18" height="18" rx="5"/><path d="M12 10V7a4 4 0 018 0v3M7 18h18M14 18v4h4v-4"/>'),
  escena: s('<rect x="4" y="6" width="24" height="20" rx="3"/><path d="M4 22l7-7 5 5 4-4 8 7"/><circle cx="21.500" cy="11.500" r="2"/>'),
  dado: s('<rect x="5" y="5" width="22" height="22" rx="5"/><path d="M11 11h.01M21 11h.01M16 16h.01M11 21h.01M21 21h.01" stroke-width="4"/>'),
  atras: s('<path d="M10 8l-6 6 6 6M4.500 14H19a8 8 0 010 14h-4" transform="translate(1 -2)"/>'), adelante: s('<path d="M22 8l6 6-6 6M27.500 14H13a8 8 0 000 14h4" transform="translate(-1 -2)"/>'),
  candado: s('<rect x="7" y="14" width="18" height="13" rx="3" fill="#FFCF3F"/><path d="M11 14v-4a5 5 0 0110 0v4M16 19v3"/>'),
  izq: s('<path d="M20 6l-10 10 10 10"/>'), der: s('<path d="M12 6l10 10-10 10"/>'), foto: s('<rect x="4" y="9" width="24" height="17" rx="3"/><path d="M11 9l2-4h6l2 4"/><circle cx="16" cy="17" r="4.500"/>'), color: s('<path d="M5 27l3-8L21 6l5 5L13 24z"/><path d="M18 9l5 5"/>'),
};
