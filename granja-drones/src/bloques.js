/* Bloques del dron. Se registran en Codigo (motor del Banco): de aquí salen la paleta, el C++ y la ejecución. */
const icono = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONO = {
  avanzar: icono("M4 12h15M13 6l6 6-6 6"),
  sembrar: icono("M12 21v-9M12 12c0-4-3-6-8-6 0 5 3 7 8 6zM12 10c0-4 3-6 8-6 0 5-3 7-8 6z"),
  regar: icono("M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z"),
};
for (const [tipo, clase, texto] of [["avanzar", "mov", "avanzar"], ["sembrar", "gra", "sembrar"], ["regar", "gra", "regar"]])
  Codigo.bloque({
    tipo, clase, paleta: texto, nuevo: () => ({ type: tipo }),
    html: (b, u) => `<div class="blk ${clase}" data-b="${b.id}">${ICONO[tipo]}<span>${texto}</span>${u.x(b)}</div>`,
    analizar(b, info) { info.inc.add("// Dron.h es simulada: solo existe aquí"); info.inc.add("#include <Dron.h>"); info.glob.add("Dron dron;"); },
    codigo: (b, g, n) => g.linea(`dron.${tipo}();`, n, b.id),
    ejecutar: (b, x) => x.env.dron(tipo),
  });
