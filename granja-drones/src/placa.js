/* «Mi placa»: el mismo programa, listo para el Arduino IDE. El dron no existe en el kit, así que sus órdenes van por el cable al juego
   y también se ven en el LED del pin 13 y en el monitor serie. Los sensores, el LED, el display y el zumbador son los de verdad. */
const AVISOS = {
  avanzar: "Lleva el sensor al siguiente lugar", mover: "Mueve el sensor", siguienteFila: "Pasa a la siguiente fila", irA: "Lleva el sensor a",
  sembrar: "Sembrar", regar: "Regar", recoger: "Recoger", alimentar: "Dar comida", recargar: "Recargar", entregar: "Entregar canastas", foto: "Tomar foto", cuidar: "Cuidar", avisar: "Avisar", proteger: "Proteger el nido",
  saltar: "La mascota salta", girar: "La mascota gira", seguir: "La mascota te sigue", volver: "La mascota vuelve a casa",
};
const MUEVEN = ["avanzar", "mover", "siguienteFila", "irA"];
/* lineas: las de un solo Arduino. Cada orden del dron sale por el puerto serie como «@orden dato»: si el juego está conectado (cable.js), la cumple y
   contesta; si no, el programa sigue solo. Con mensajes, el puerto serie es para hablar con la otra placa: ahí solo avisa el LED */
function paraPlaca(lineas) {
  /* Los nombres pasan a ser textos: PINA, por ejemplo, ya es un registro del Arduino */
  let t = lineas.map((l) => l.t.replace(/\b((?:dron|robot|mascota)\.\w+)\(([A-Z]\w*)\)/, '$1("$2")')).join("\n").replace("Banco de Arduino", "Granja de drones");
  const usa = {}, habla = !/Serial\.(write|read)/.test(t), alEmpezar = (pin) => t.replace("void setup() {", `void setup() {${pin ? "\n  pinMode(13, OUTPUT);" : ""}${habla ? `${t.includes("Serial.begin") ? "" : "\n  Serial.begin(9600);"}\n  Serial.println("@inicio");` : ""}`).replace(/(\n  Serial\.println\("@inicio"\);)(\n  Serial\.begin\(9600\);)/, "$2$1");
  for (const [, quien, que, dato] of t.matchAll(/\b(dron|robot|mascota)\.(\w+)\(([^)]*)\)/g)) ((usa[quien] = usa[quien] || {})[que] = usa[quien][que] || new Set()).add(!dato ? "nada" : dato[0] === '"' ? "texto" : "xy");
  if (!Object.keys(usa).length) return M.kit ? alEmpezar() : t;
  const orden = (que, forma) => {
    const f = MUEVEN.includes(que) ? "mueve" : "trabaja", a = `"${AVISOS[que]}", "${que}"`;
    return { nada: `  void ${que}() { ${f}(${a}, ""); }`, texto: `  void ${que}(const char* dato) { ${f}(${a}, dato); }`, xy: `  void ${que}(int x, int y) { ${f}(${a}, (String(x) + " " + String(y)).c_str()); }` }[forma];
  };
  const clases = Object.entries(usa).map(([quien, l]) => `struct ${mayus(quien)} {\n${Object.entries(l).flatMap(([q, fs]) => [...fs].map((f) => orden(q, f))).join("\n")}\n};`).join("\n");
  const pide = habla ? "  pide(texto, orden, dato);\n" : "", pausa = habla ? "espera" : "delay";
  const avisos = `${habla ? `// El dron vive en el juego: aquí se le mandan las órdenes por el cable USB
void pide(const char* texto, const char* orden, const char* dato) {
  Serial.print(texto);
  Serial.print(" @");
  Serial.print(orden);
  Serial.print(" ");
  Serial.println(dato);
}
// El juego contesta E al empezar y K al terminar. Sin el juego, sigue solo después de un rato
void espera(unsigned long rato) {
  unsigned long inicio = millis();
  while (millis() - inicio < rato) {
    int c = Serial.read();
    if (c == 'E') {
      inicio = millis();
      rato = 15000;
    }
    if (c == 'K') return;
  }
}` : "// El dron solo existe en el juego. Aquí te avisa el LED del pin 13"}
// Dos parpadeos: el dron se mueve. Lleva tu sensor al siguiente lugar
void mueve(const char* texto, const char* orden, const char* dato) {
${pide}  for (int k = 0; k < 2; k++) {
    digitalWrite(13, HIGH);
    delay(150);
    digitalWrite(13, LOW);
    delay(150);
  }
  ${pausa}(3000);
}
// Encendido: el dron está trabajando
void trabaja(const char* texto, const char* orden, const char* dato) {
${pide}  digitalWrite(13, HIGH);
  ${pausa}(1000);
  digitalWrite(13, LOW);
}
${clases}`;
  t = t.replace(/\/\/ \w+\.h es simulada.*\n#include <(Dron|Robot)\.h>\n?/, "");
  const en = t.search(/^(Dron|Robot|Mascota) \w+;/m); t = `${t.slice(0, en)}${avisos}\n${t.slice(en)}`; return alEmpezar(true);
}
/* Uno o dos programas: en la unidad 11 cada placa lleva el suyo */
function programasPlaca() {
  const l = codigoDe(), i = l.findIndex((q) => q.t.startsWith("// ===== Arduino 2")); return (i < 0 ? [l] : [l.slice(0, i - 1), l.slice(i)]).map(paraPlaca);
}
$("#bPlaca").onclick = () => {
  if (corriendo) return; decir(""); if (!total() && !M.kit) { decir("Primero arma un programa y después lo llevas a tu placa.", "mal"); return; }
  const ts = programasPlaca(), ps = piezasDe(), dht = ts.some((t) => t.includes("DHT.h")), habla = ts.length < 2 && ts[0].includes("@inicio");
  $("#pRapido").innerHTML = M.kit ? `<h3>Rápido: el juego usa tus sensores</h3><p>Arma el circuito del paso 1 de abajo y sube este programa una sola vez. Después cambia los bloques todo lo que quieras: solo toca «Conectar mi placa» y luego «Iniciar».</p><p><button data-copia="puente">Copiar el programa puente</button></p><h3>De verdad: tu programa vive en la placa</h3>` : "";
  $("#pPasos").innerHTML = [
    ps.length ? `Con la placa desconectada, arma el circuito: ${ps.map((p) => p.nombre).join(", ")}. <button id="pCirc">Ver cómo se conecta</button>` : "Esta vez no hay cables: se usa el LED que ya viene en la placa, el del pin 13.",
    `Copia el programa${ts.length > 1 ? " de cada placa" : ""} y pégalo en el Arduino IDE, en lugar de lo que haya.${dht ? " Instala antes la librería «DHT sensor library» de Adafruit." : ""}`,
    `Conecta la placa y súbelo.${ts.length > 1 ? " Desconecta los pines 0 y 1 mientras subes." : habla ? " Cierra el monitor serie." : ts[0].includes("Serial") ? " Abre el monitor serie a 9600." : ""}`,
    ...(habla ? [`Para que el dron de la pantalla obedezca a tu placa, toca aquí y luego «Listo»: <button class="conecta"></button> <span class="cable"></span>`] : []),
    `Mira cómo reacciona. ${ts[0].includes("void mueve") ? "Dos parpadeos: mueve el sensor. " : ""}Para correrlo otra vez, presiona RESET.`,
    ...(ts.some((t) => /if \(.*analogRead|while \(.*analogRead/.test(t)) ? ["Tu sensor puede dar números distintos a los del juego. Mira qué marca en seco y mojado, o con luz y sin luz, y cambia el número del bloque."] : []),
  ].map((p) => `<li>${p}</li>`).join("");
  $("#pCods").innerHTML = ts.map((t, i) => `<p><button data-copia="${i}">Copiar${ts.length > 1 ? ` Arduino ${i + 1}` : " el programa"}</button></p><textarea readonly rows="9" aria-label="Programa para la placa"></textarea>`).join("");
  $$("#pCods textarea").forEach((n, i) => { n.value = ts[i]; }); estadoCable(puerto ? "" : "Chrome o Edge, en una computadora."); $("#placa").showModal(); $("#placa").scrollTop = 0;
};
$("#placa").onclick = async (e) => {
  if (e.target.id === "pCirc") { verCircuito(true); return; }
  const b = e.target.closest("[data-copia]"); if (!b) return; const puente = b.dataset.copia === "puente", n = $$("#pCods textarea")[puente ? 0 : b.dataset.copia], mio = n.value; if (puente) n.value = PUENTE; n.select(); let bien = true;
  try { await navigator.clipboard.writeText(n.value); } catch (x) { bien = document.execCommand("copy"); } if (puente && bien) n.value = mio;
  b.textContent = bien ? "¡Copiado!" : "Está seleccionado: presiona Ctrl+C";
};
