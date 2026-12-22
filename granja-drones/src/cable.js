/* La placa conectada por USB (Web Serial: Chrome o Edge en una computadora). Hay dos formas:
   A. La placa tiene el programa PUENTE: manda «#» con todos los sensores y recibe letras para los LED. El programa corre en el juego.
   B. La placa tiene el programa del alumno: manda «@orden dato» y espera la E (empezó) y la K (terminó). El dron de la pantalla obedece. */
const ORDEN = ["boton1", "boton2", "obstaculo", "inclina", "luz", "sonido", "humedad", "nivel", "perilla", "temp", "aire"];
const PUENTE = `// Granja de drones: programa puente
// Súbelo una sola vez. El juego lee tus sensores y maneja tus LED
int boton1 = 0, boton2 = 0, cerca = 0, inclinado = 0, sonido = 0;
int temperatura = -1, aire = -1;
unsigned long ultimoEnvio = 0, ultimoDht = 0;

void setup() {
  Serial.begin(9600);
  pinMode(4, INPUT_PULLUP);  // botón 1
  pinMode(5, INPUT_PULLUP);  // botón 2
  pinMode(6, INPUT_PULLUP);  // inclinación
  pinMode(7, INPUT_PULLUP);  // obstáculos
  pinMode(8, OUTPUT);        // LED rojo
  pinMode(9, OUTPUT);        // LED amarillo
  pinMode(10, OUTPUT);       // LED verde
}

// Lee el DHT11 del pin 2 sin librería. Si no está conectado, no cambia nada
void leerDht() {
  byte d[5] = {0, 0, 0, 0, 0};
  pinMode(2, OUTPUT);
  digitalWrite(2, LOW);
  delay(20);
  pinMode(2, INPUT_PULLUP);
  if (pulseIn(2, HIGH, 1000) == 0) return;
  for (int i = 0; i < 40; i++) {
    unsigned long t = pulseIn(2, HIGH, 1000);
    if (t == 0) return;
    d[i / 8] = d[i / 8] * 2 + (t > 45 ? 1 : 0);
  }
  if ((byte)(d[0] + d[1] + d[2] + d[3]) != d[4]) return;
  aire = d[0];
  temperatura = d[2];
}

void enviar(int numero) {
  Serial.print(numero);
  Serial.print(',');
}

void loop() {
  // Un toque o un aplauso son muy cortos: se guardan hasta el próximo envío
  if (digitalRead(4) == LOW) boton1 = 1;
  if (digitalRead(5) == LOW) boton2 = 1;
  if (digitalRead(6) == HIGH) inclinado = 1;
  if (digitalRead(7) == LOW) cerca = 1;
  int s = analogRead(A5);
  if (s > sonido) sonido = s;

  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'R' || c == 'r') digitalWrite(8, c == 'R');
    if (c == 'A' || c == 'a') digitalWrite(9, c == 'A');
    if (c == 'V' || c == 'v') digitalWrite(10, c == 'V');
    if (c == 'P') tone(12, 880, 200);
  }
  if (millis() - ultimoDht > 3000) {
    ultimoDht = millis();
    leerDht();
  }
  if (millis() - ultimoEnvio > 100) {
    ultimoEnvio = millis();
    Serial.print('#');
    enviar(boton1);
    enviar(boton2);
    enviar(cerca);
    enviar(inclinado);
    enviar(analogRead(A1));
    enviar(sonido);
    enviar(analogRead(A0));
    enviar(analogRead(A2));
    enviar(analogRead(A3));
    enviar(temperatura);
    Serial.println(aire);
    boton1 = boton2 = cerca = inclinado = sonido = 0;
  }
}
`;
let puerto = null, lector = null, pluma = null, modo = "", oye = false, callado = false, cola = [], atendiendo = false;
const mandar = (t) => { if (pluma) pluma.write(new TextEncoder().encode(t)).catch(() => {}); };

function estadoCable(t) {
  const con = !!puerto; $$(".conecta").forEach((b) => { b.textContent = con ? "Desconectar mi placa" : "Conectar mi placa"; });
  $$(".cable").forEach((n) => { n.textContent = t || { "": "La placa está conectada. Esperando sus datos…", puente: "Placa conectada: el juego usa tus sensores.", programa: "Placa conectada: manda tu programa." }[modo]; n.classList.toggle("bien", con && !!modo); }); pintarMesa();
}
async function conectar() {
  if (puerto) { desconectar("La placa está desconectada."); return; }
  if (!navigator.serial) { estadoCable("Para conectar la placa abre el juego en una computadora, con Chrome o Edge."); return; }
  let p; try { p = await navigator.serial.requestPort(); } catch (e) { estadoCable("No elegiste ninguna placa. Revisa el cable USB e intenta otra vez."); return; }
  try { await p.open({ baudRate: 9600 }); } catch (e) { estadoCable("No se pudo abrir. Cierra el monitor serie del Arduino IDE y otras pestañas del juego, e intenta otra vez."); return; }
  puerto = p; pluma = p.writable.getWriter(); modo = ""; callado = false; estadoCable();
  /* Igual que presionar RESET: el programa de la placa empieza desde el principio */
  try { await p.setSignals({ dataTerminalReady: false }); await new Promise((ok) => setTimeout(ok, 100)); await p.setSignals({ dataTerminalReady: true }); } catch (e) { /* algunas placas no lo permiten */ }
  setTimeout(() => { if (puerto === p && !modo) estadoCable("La placa no manda datos. Súbele primero uno de los programas de «Mi placa» y presiona RESET."); }, 6000);
  escucharCable(p);
}
async function escucharCable(p) {
  const texto = new TextDecoder(); let resto = "";
  while (puerto === p && p.readable) {
    lector = p.readable.getReader();
    try { for (;;) { const { value, done } = await lector.read(); if (done) break; resto += texto.decode(value, { stream: true }); const l = resto.split(/\r?\n/); resto = l.pop().slice(-300); l.forEach(renglon); } } catch (e) { /* ruido en el cable: se vuelve a leer; si se desconectó, «readable» queda vacío */ } finally { lector.releaseLock(); }
    await new Promise((ok) => setTimeout(ok, 30));
  }
  if (puerto === p) desconectar("Se desconectó el cable. Conéctalo e intenta otra vez.");
}
async function desconectar(t) {
  const p = puerto; if (!p) return; mandar("rav"); puerto = null; if (oye) callar(); modo = ""; ["boton1", "boton2", "obstaculo", "inclina"].forEach((k) => { valorKit[k] = 0; }); valorKit.sonido = 40; estadoCable(t);
  try { await lector.cancel(); } catch (e) { /* ya estaba cerrado */ } try { await pluma.close(); } catch (e) { /* ya estaba cerrado */ } pluma = null; try { await p.close(); } catch (e) { /* ya estaba cerrado */ }
}
function renglon(t) {
  if (t[0] === "#") {
    const v = t.slice(1).split(",").map(Number); if (v.length !== ORDEN.length || v.some((n) => !Number.isFinite(n))) return; /* llegó cortado */
    if (modo !== "puente") { modo = "puente"; if (oye) callar(); estadoCable(); } ORDEN.forEach((k, i) => { if (v[i] >= 0) poneKit(k, v[i]); }); pintarMesa(); return;
  }
  const o = /@(\w+) ?(.*)$/.exec(t);
  if (o) { if (modo !== "programa") { modo = "programa"; estadoCable(); } if (o[1] === "inicio") { callado = false; cola = []; if (oye && anim) { const a = anim; anim = null; a.no(REINICIO); } } if (!callado && !(corriendo && !oye)) { cola.push([o[1], o[2].trim().toLowerCase()]); atender(); } return; }
  if (t.trim() && oye) { const l = document.createElement("li"); l.textContent = t.trim().slice(0, 12); $("#lineas").append(l); while ($("#lineas").children.length > 40) $("#lineas").firstChild.remove(); l.scrollIntoView({ block: "nearest" }); }
}

/* ---------- B. El dron obedece a la placa ---------- */
const REINICIO = {}, TIPO = { siguienteFila: "fila", irA: "ir" };
function callar() { oye = corriendo = false; callado = true; cola = []; boton(); pagina(); reiniciar(); decir(""); }
async function empezarAOir() {
  oye = corriendo = true; $("#gano").hidden = true; boton(); reiniciar(); for (const q of estado.celdas.flat()) { delete q.h; delete q.debe; } /* aquí decide el sensor de verdad: el juego no califica */
  V1.vuela = !estado.dron.tierra; decir("Tu Arduino manda. Mira el dron."); await animar(700, (k) => { V1.z = piso() + suave(k) * (arriba() - piso()); });
}
async function atender() {
  if (atendiendo) return; atendiendo = true;
  while (cola.length) {
    const [que, dato] = cola.shift(), t0 = performance.now();
    try {
      if (que === "inicio" || !oye) await empezarAOir(); if (que === "inicio") continue;
      mandar("E"); const xy = /^(\d+) (\d+)$/.exec(dato);
      if (que in TRUCOS) await dron("mascota", que); else if (xy) await dron("xy", +xy[1], +xy[2]); else await dron(que === "alimentar" && dato ? "dar" : TIPO[que] || que, dato || undefined);
      /* En una misión hay que llevar el sensor a la siguiente planta: se da tiempo */
      if (!M.kit && MUEVEN.includes(que)) { decir("El dron llegó. Pon tu sensor en la siguiente planta."); await animar(Math.max(50, 3000 - (performance.now() - t0)), () => {}); decir(""); }
    } catch (e) { if (e === ALTO_PROGRAMA) { callar(); break; } if (e !== REINICIO && e !== FIN_DIA) decir(e.message, "mal"); }
    mandar("K");
  }
  atendiendo = false;
}

/* ---------- La mesa: controles en la tarjeta de «Mi kit» ---------- */
const ROTULOS = { luz: ["Luz", 1023], humedad: ["Tierra", 1023], nivel: ["Agua", 1023], perilla: ["Perilla", 1023], temp: ["Grados", 50], aire: ["Aire", 100] };
function armarMesa() {
  $("#mesa").hidden = !M.kit; if (!M.kit || $("#mesa").children.length) return;
  $("#mesa").innerHTML = `<p><button class="conecta"></button></p><p class="cable"></p><div class="teclas">${Object.entries(DIGITALES).map(([k, d]) => `<button data-k="${k}">${d.boton}</button>`).join("")}<button data-k="sonido">Aplaudir</button></div>${Object.entries(ROTULOS).map(([k, [t, max]]) => `<label><span>${t}</span><input type="range" min="0" max="${max}" data-k="${k}"><b id="k-${k}"></b></label>`).join("")}<p class="focos">Ruido <b id="k-sonido"></b>${Object.keys(LEDS).map((k) => `<i id="k-${k}" class="foco ${k}" role="img" aria-label="LED ${k}"></i>`).join("")}</p>`;
  estadoCable("Sin placa: usa los controles.");
}
function pintarMesa() {
  if (!M.kit || !$("#k-luz")) return; const real = modo === "puente";
  for (const k in ROTULOS) { const n = $(`#mesa input[data-k=${k}]`); n.value = valorKit[k]; n.disabled = real; $("#k-" + k).textContent = valorKit[k]; } $("#k-sonido").textContent = valorKit.sonido;
  for (const k in DIGITALES) $(`#mesa button[data-k=${k}]`).classList.toggle("on", !!valorKit[k]); $$("#mesa .teclas button").forEach((b) => { b.disabled = real; });
  for (const k in LEDS) $("#k-" + k).classList.toggle("on", !!(estado && estado.leds && estado.leds[k]));
}
$("#mesa").oninput = (e) => { const k = e.target.dataset.k; if (k) { poneKit(k, +e.target.value); pintarMesa(); } };
const suelta = () => { let hubo = false; for (const k in DIGITALES) if (valorKit[k] && modo !== "puente") { valorKit[k] = 0; hubo = true; } if (hubo) pintarMesa(); };
const pulsa = (k) => { if (k === "sonido") { poneKit(k, 900); pintarMesa(); setTimeout(() => { if (modo !== "puente") { valorKit.sonido = 40; pintarMesa(); } }, 250); } else { poneKit(k, 1); pintarMesa(); } };
$("#mesa").addEventListener("pointerdown", (e) => { const b = e.target.closest("button[data-k]"); if (b && !b.disabled) pulsa(b.dataset.k); });
$("#mesa").addEventListener("keydown", (e) => { const b = e.target.closest("button[data-k]"); if (b && !e.repeat && /^( |Enter)$/.test(e.key)) pulsa(b.dataset.k); });
for (const n of ["pointerup", "pointercancel", "keyup", "blur"]) addEventListener(n, suelta);
addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".conecta")) conectar(); });
