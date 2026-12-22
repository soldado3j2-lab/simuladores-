/* «Mi placa»: el mismo programa, listo para el Arduino IDE. El dron no existe en el kit, así que sus órdenes se vuelven
   avisos: el LED del pin 13 y el monitor serie dicen qué hacer. Los sensores, el LED, el display y el zumbador son los de verdad. */
const AVISOS = {
  avanzar: "Lleva el sensor al siguiente lugar", mover: "Mueve el sensor", siguienteFila: "Pasa a la siguiente fila", irA: "Lleva el sensor a",
  sembrar: "Sembrar", regar: "Regar", recoger: "Recoger", alimentar: "Dar comida", recargar: "Recargar", entregar: "Entregar canastas", foto: "Tomar foto", cuidar: "Cuidar", avisar: "Avisar", proteger: "Proteger el nido",
  saltar: "La mascota salta", girar: "La mascota gira", seguir: "La mascota te sigue", volver: "La mascota vuelve a casa",
};
const MUEVEN = ["avanzar", "mover", "siguienteFila", "irA"];
/* lineas: las de un solo Arduino. Con mensajes, el puerto serie es para hablar con la otra placa: ahí solo avisa el LED */
function paraPlaca(lineas) {
  /* Los nombres pasan a ser textos: PINA, por ejemplo, ya es un registro del Arduino */
  let t = lineas.map((l) => l.t.replace(/\b((?:dron|robot|mascota)\.\w+)\(([A-Z]+)\)/, '$1("$2")')).join("\n").replace("Banco de Arduino", "Granja de drones");
  const usa = {}, habla = !/Serial\.(write|read)/.test(t);
  for (const [, quien, que, dato] of t.matchAll(/\b(dron|robot|mascota)\.(\w+)\(([^)]*)\)/g)) ((usa[quien] = usa[quien] || {})[que] = usa[quien][que] || new Set()).add(!dato ? "nada" : dato[0] === '"' ? "texto" : "xy");
  if (!Object.keys(usa).length) return t;
  const orden = (que, forma) => {
    const f = MUEVEN.includes(que) ? "mueve" : "trabaja";
    return { nada: `  void ${que}() { ${f}("${AVISOS[que]}", ""); }`, texto: `  void ${que}(const char* dato) { ${f}("${AVISOS[que]}: ", dato); }`,
      xy: `  void ${que}(int x, int y) {${habla ? ` Serial.print(x); Serial.print(", "); Serial.print(y); Serial.print(" <- ");` : ""} ${f}("${AVISOS[que]} esa posición", ""); }` }[forma];
  };
  const di = habla ? "  Serial.print(texto);\n  Serial.println(dato);\n" : "", clases = Object.entries(usa).map(([quien, l]) => `struct ${mayus(quien)} {\n${Object.entries(l).flatMap(([q, fs]) => [...fs].map((f) => orden(q, f))).join("\n")}\n};`).join("\n");
  const avisos = `// El dron solo existe en el juego. Aquí el LED del pin 13${habla ? " y el monitor serie (9600) te avisan" : " te avisa"}
// Dos parpadeos: mueve el sensor, tienes 3 segundos
void mueve(const char* texto, const char* dato) {
${di}  for (int k = 0; k < 2; k++) {
    digitalWrite(13, HIGH);
    delay(150);
    digitalWrite(13, LOW);
    delay(150);
  }
  delay(3000);
}
// Encendido 1 segundo: el dron estaría trabajando
void trabaja(const char* texto, const char* dato) {
${di}  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
}
${clases}`;
  t = t.replace(/\/\/ \w+\.h es simulada.*\n#include <(Dron|Robot)\.h>\n?/, "");
  const en = t.search(/^(Dron|Robot|Mascota) \w+;/m); t = `${t.slice(0, en)}${avisos}\n${t.slice(en)}`;
  return t.replace("void setup() {", `void setup() {\n  pinMode(13, OUTPUT);${habla && !t.includes("Serial.begin") ? "\n  Serial.begin(9600);" : ""}`);
}
/* Uno o dos programas: en la unidad 11 cada placa lleva el suyo */
function programasPlaca() {
  const l = codigoDe(), i = l.findIndex((q) => q.t.startsWith("// ===== Arduino 2")); return (i < 0 ? [l] : [l.slice(0, i - 1), l.slice(i)]).map(paraPlaca);
}
$("#bPlaca").onclick = () => {
  if (corriendo) return; decir(""); if (!total()) { decir("Primero arma un programa y después lo llevas a tu placa.", "mal"); return; }
  const ts = programasPlaca(), ps = piezasDe(), dht = ts.some((t) => t.includes("DHT.h"));
  $("#pPasos").innerHTML = [
    ps.length ? `Con la placa desconectada, arma el circuito: ${ps.map((p) => p.nombre).join(", ")}. <button id="pCirc">Ver cómo se conecta</button>` : "Esta vez no hay cables: se usa el LED que ya viene en la placa, el del pin 13.",
    `Copia el programa${ts.length > 1 ? " de cada placa" : ""} y pégalo en el Arduino IDE, en lugar de lo que haya.${dht ? " Instala antes la librería «DHT sensor library» de Adafruit." : ""}`,
    `Conecta la placa y súbelo.${ts.length > 1 ? " Desconecta los pines 0 y 1 mientras subes." : " Abre el monitor serie a 9600."}`,
    `Mira cómo reacciona. ${ts[0].includes("void mueve") ? "Dos parpadeos: mueve el sensor. " : ""}Para correrlo otra vez, presiona RESET.`,
    ...(ts.some((t) => /if \(.*analogRead|while \(.*analogRead/.test(t)) ? ["Tu sensor puede dar números distintos a los del juego. Mira qué marca en seco y mojado, o con luz y sin luz, y cambia el número del bloque."] : []),
  ].map((p) => `<li>${p}</li>`).join("");
  $("#pCods").innerHTML = ts.map((t, i) => `<p><button data-copia="${i}">Copiar${ts.length > 1 ? ` Arduino ${i + 1}` : " el programa"}</button></p><textarea readonly rows="9" aria-label="Programa para la placa"></textarea>`).join("");
  $$("#pCods textarea").forEach((n, i) => { n.value = ts[i]; }); $("#placa").showModal(); $("#placa").scrollTop = 0;
};
$("#placa").onclick = async (e) => {
  if (e.target.id === "pCirc") { verCircuito(true); return; }
  const b = e.target.closest("[data-copia]"); if (!b) return; const n = $$("#pCods textarea")[b.dataset.copia]; n.select(); let bien = true;
  try { await navigator.clipboard.writeText(n.value); } catch (x) { bien = document.execCommand("copy"); }
  b.textContent = bien ? "¡Copiado!" : "Está seleccionado: presiona Ctrl+C";
};
