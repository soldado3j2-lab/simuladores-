/* ¿Se cumplió la meta? Devuelve { n, gano, porque }. La usan la pantalla y las pruebas */
import { contar } from "./sim.js";
import { etapas } from "./datos.js";
export function evaluar(paso, s) {
  const g = paso.meta, bien = s.ventas.filter((v) => v.e === g.e && v.q >= (g.q || 0) && (v.n || 1) >= (g.min || 1)).length, fin = s.t >= g.s - 1e-9;
  const larga = g.bloques && paso.edita.find((t) => contar(s.progs[t] || []) > g.bloques);
  if (larga) return { n: bien, gano: false, porque: `Usaste ${contar(s.progs[larga])} bloques en una máquina y el máximo es ${g.bloques}. ¿Qué puedes repetir?` };
  if (g.derrames !== undefined && s.derrames > g.derrames) return { n: bien, gano: false, porque: s.derrames === 1 ? "Se derramó un producto. Espera un poco más entre saco y saco." : `Se derramaron ${s.derrames} productos. Espera un poco más entre saco y saco.` };
  if (bien >= g.n) return { n: bien, gano: true };
  if (!fin) return { n: bien, gano: null };
  const roto = s.m.find((m) => m.falla), malos = s.ventas.length - bien, aviso = [...s.avisos].reverse().find((a) => a.txt);
  return { n: bien, gano: false, porque: roto ? roto.falla : malos && aviso ? aviso.txt : malos ? `Llegaron ${malos} que no sirven: se pide ${etapas(s.fab)[g.e].nombre} de buena calidad.` : `Se acabó el tiempo con ${bien} de ${g.n}.` };
}
