/* ¿Se cumplió la meta? Devuelve { n, gano, porque }. La usan la pantalla y las pruebas */
import { contar, contiene } from "./sim.js";
import { etapas, FRUTA, nombreFig } from "./datos.js";
/* Con «figs» se piden tantas de cada figura: las que sobran de una no completan a otra */
const cuenta = (g, l) => (g.figs ? { length: Object.entries(g.figs).reduce((a, [k, n]) => a + Math.min(n, l.filter((v) => v.fr === k).length), 0) } : l);
export function evaluar(paso, s) {
  const g = paso.meta, bien = cuenta(g, s.ventas.filter((v) => v.e === g.e && (g.va ? g.va[v.id] === v.c : v.q >= (g.q || 0)) && (v.sab || 1) >= (g.sab || 1) && (v.ex || 1) >= (g.ex || 1) - 0.001 && (v.n || 1) >= (g.min || 1) && (!g.fig || v.fr === g.fig) && (!g.ped || v.ped === 1) && (!g.gramos || (v.p >= g.gramos[0] && v.p <= g.gramos[1])) && (!g.acido || (v.ac >= g.acido[0] && v.ac <= g.acido[1])) && (!g.cm || (v.cm >= g.cm[0] && v.cm <= g.cm[1])) && (!g.ks || v.ks >= g.ks) && (!g.k || v.k === g.k) && (!g.pr || v.pr) && (!g.en || v.id === g.en) && (!g.par || v.fr === g.par[v.col]))).length, fin = s.t >= g.s - 1e-9;
  if (g.va) { const mal = s.ventas.find((v) => g.va[v.id] && v.c !== g.va[v.id]); if (mal) return { n: bien, gano: false, porque: `Llegó un mango ${FRUTA.nombre[mal.c]} al camión de los ${FRUTA.nombre[g.va[mal.id]]}s.` }; }
  if (g.limpia && s.ventas.some((v) => v.mal)) return { n: bien, gano: false, porque: s.fab === 7 ? "Se vendió leche que no estaba en buen estado." : s.fab === 9 ? "Se vendió una pieza rota o rajada." : "Se escapó una lata mala: estaba golpeada, mal cerrada o casi vacía." };
  if (g.pura) { const v = s.ventas.find((q) => q.id === g.en && q.q < 1); if (v) return { n: bien, gano: false, porque: "Al camión de adelante llegó una lata con un peso que no es." }; if (bien >= g.n && s.ventas.filter((q) => q.id !== g.en).length < g.aparte) return { n: g.n - 1, gano: s.t >= g.s - 1e-9 ? false : null, porque: "Falta mandar a la derecha las latas buenas que tienen otro peso." }; }
  const larga = g.bloques && paso.edita.find((t) => contar(s.progs[t] || []) > g.bloques);
  if (larga) return { n: bien, gano: false, porque: `Usaste ${contar(s.progs[larga])} bloques en una máquina y el máximo es ${g.bloques}. ¿Qué puedes repetir?` };
  if (g.derrames !== undefined && s.derrames > g.derrames) return { n: bien, gano: false, porque: s.derrames === 1 ? "Se derramó un producto. Espera un poco más entre saco y saco." : `Se derramaron ${s.derrames} productos. Espera un poco más entre saco y saco.` };
  const seca = g.tanque && s.avisos.find((a) => a.txt.startsWith("El tanque se derramó")); if (seca) return { n: bien, gano: false, porque: seca.txt };
  const media = g.todas && s.ventas.find((v) => v.e === g.e && v.q < g.q); if (media) return { n: bien, gano: false, porque: (s.avisos.find((a) => !a.txt.startsWith("Se derramó")) || { txt: "Salió un producto que no está perfecto." }).txt };
  if (g.partes) { const c = Object.entries(g.partes).map(([id, n]) => Math.min(n, s.ventas.filter((v) => v.id === id).length)); if (c.reduce((a, b) => a + b, 0) < g.n) return { n: c.reduce((a, b) => a + b, 0), gano: s.t >= g.s - 1e-9 ? false : null, porque: (s.m.find((m) => m.falla) || { falla: "Falta mandar mangos a uno de los dos lados." }).falla }; }
  if (bien >= g.n && g.led && s.leds.v) return { n: g.n, gano: s.t >= g.s - 1e-9 ? false : null, porque: "El LED se quedó prendido. Falta apagarlo." };
  if (bien >= g.n && g.usa && !paso.edita.every((t) => contiene(s.progs[t] || [], g.usa))) return { n: bien, gano: false, porque: g.usa === "mio" ? "Funciona, pero falta crear tu propio bloque con «mi bloque»." : g.usa === "cuenta" ? s.fab === 7 ? "Funciona, pero falta usar una cuenta para el vapor." : "Funciona, pero falta usar una cuenta." : "Funciona, pero las máquinas todavía no se avisan. Falta usar la señal en las dos." };
  if (bien >= g.n) return { n: bien, gano: true };
  if (!fin) return { n: bien, gano: null };
  if (g.sab && bien < g.n && s.ventas.some((v) => v.e === g.e && v.q >= (g.q || 0) && (v.sab || 1) < g.sab)) return { n: bien, gano: false, porque: `Llegaron paletas con menos de ${g.sab} sabores distintos.` };
  if (g.fig && !s.m.some((m) => m.falla) && s.ventas.some((v) => v.fr && v.fr !== g.fig)) return { n: bien, gano: false, porque: s.fab === 7 ? `Se pide leche ${nombreFig(7, g.fig)}.` : `Se pide otra figura: ${nombreFig(s.fab, g.fig)}.` };
  if (g.cm && s.ventas.some((v) => v.cm && v.cm < g.cm[0])) return { n: bien, gano: false, porque: `Este cliente solo quiere rosas de ${g.cm[0]} centímetros o más.` };
  if (g.ks && s.ventas.some((v) => v.ks < g.ks)) return { n: bien, gano: false, porque: `El ramo debe tener ${g.ks} colores.` };
  if (g.gramos && !s.m.some((m) => m.falla)) { const v = s.ventas.find((q) => q.p < g.gramos[0] || q.p > g.gramos[1]); if (v) return { n: bien, gano: false, porque: `Llegó una lata con ${Math.round(v.p)} gramos: este cliente la quiere entre ${g.gramos[0]} y ${g.gramos[1]}.` }; }
  if (g.acido && !s.m.some((m) => m.falla) && s.ventas.some((v) => v.ac < g.acido[0] || v.ac > g.acido[1])) return { n: bien, gano: false, porque: `Llegaron ${bien} de ${g.n}. Este cliente solo usa leche de ${g.acido[0]} o ${g.acido[1]} °D.` };
  const roto = s.m.find((m) => m.falla), malos = s.ventas.length - bien, aviso = [...s.avisos].reverse().find((a) => a.txt);
  return { n: bien, gano: false, porque: roto ? roto.falla : malos && aviso ? aviso.txt : malos ? `Llegaron ${malos} que no sirven: se pide ${etapas(s.fab)[g.e].nombre} de buena calidad.` : `Se acabó el tiempo con ${bien} de ${g.n}.` };
}
