/* Bloques del dron. Se registran en Codigo (motor del Banco): de aquí salen la paleta, el C++ y la ejecución. */
for (const [tipo, clase, texto] of [["avanzar", "mov", "avanzar una casilla"], ["sembrar", "gra", "sembrar"], ["regar", "gra", "regar"]])
  Codigo.bloque({
    tipo, clase, paleta: texto, nuevo: () => ({ type: tipo }),
    html: (b, u) => `<div class="blk ${clase}" data-b="${b.id}"><span>${texto}</span>${u.x(b)}</div>`,
    analizar(b, info) { info.inc.add("// Dron.h es simulada: solo existe aquí"); info.inc.add("#include <Dron.h>"); info.glob.add("Dron dron;"); },
    codigo: (b, g, n) => g.linea(`dron.${tipo}();`, n, b.id),
    ejecutar: (b, x) => x.env.dron(tipo),
  });
