/* La placa Arduino de verdad, por USB (Web Serial: Chrome o Edge en una computadora).
   Usa el mismo programa puente de la granja de drones: la placa manda «#» con todos los sensores y recibe letras para los LED.
   Quien ya lo tiene subido no tiene que cambiar nada. */
const ORDEN = ["boton1", "boton2", "obstaculo", "inclina", "luz", "sonido", "humedad", "nivel", "perilla", "temp", "aire"];
export const PUENTE = `// Fábrica 3D y Granja de drones: programa puente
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
/* Un renglón de la placa → los sensores que usa la fábrica; null si llegó cortado o es otra cosa */
export function leerRenglon(t) {
  if (t[0] !== "#") return null; const v = t.slice(1).split(",").map(Number); if (v.length !== ORDEN.length || v.some((n) => !Number.isFinite(n))) return null;
  const q = Object.fromEntries(ORDEN.map((k, i) => [k, v[i]])); const uno = (n) => (n ? 1 : 0);
  return { kboton: uno(q.boton1), kboton2: uno(q.boton2), kcerca: uno(q.obstaculo), kinclina: uno(q.inclina), kperilla: q.perilla, kluz: q.luz, ksonido: q.sonido, khumedad: q.humedad, kagua: q.nivel, ...(q.temp >= 0 ? { ktemp: q.temp, kaire: q.aire } : {}) }; // sin DHT11 llega −1: quedan los controles
}
export function crearCable({ alLeer, alCambiar }) {
  let puerto = null, lector = null, pluma = null, datos = false, leds = "rav"; const mandar = (t) => { if (pluma) pluma.write(new TextEncoder().encode(t)).catch(() => {}); }, pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));
  async function cortar(t) { const p = puerto; if (!p) return; mandar("rav"); puerto = null; datos = false; leds = "rav"; try { await lector.cancel(); } catch { /* ya estaba cerrado */ } try { await pluma.close(); } catch { /* ya estaba cerrado */ } pluma = null; try { await p.close(); } catch { /* ya estaba cerrado */ } alCambiar(t); }
  async function escuchar(p) {
    const d = new TextDecoder(); let resto = "";
    while (puerto === p && p.readable) {
      lector = p.readable.getReader();
      try { for (;;) { const { value, done } = await lector.read(); if (done) break; resto += d.decode(value, { stream: true }); const l = resto.split(/\r?\n/); resto = l.pop().slice(-300); for (const t of l) { const q = leerRenglon(t); if (!q) continue; if (!datos) { datos = true; alCambiar("Placa conectada: tus sensores mandan."); } alLeer(q); } } } catch { /* ruido en el cable: se vuelve a leer */ } finally { lector.releaseLock(); }
      await pausa(30);
    }
    if (puerto === p) cortar("Se desconectó el cable. Conéctalo e intenta otra vez.");
  }
  return {
    get conectada() { return !!puerto; }, get datos() { return datos; },
    leds(q) { const n = [..."rav"].map((k) => (q[k] ? k.toUpperCase() : k)).join(""); if (n !== leds && puerto) { mandar([...n].filter((c, i) => c !== leds[i]).join("")); leds = n; } }, pito() { mandar("P"); },
    async tocar() {
      if (puerto) return cortar("La placa está desconectada. Usa los controles."); if (!navigator.serial) return alCambiar("Para conectar la placa abre el juego en una computadora, con Chrome o Edge.");
      let p; try { p = await navigator.serial.requestPort(); } catch { return alCambiar("No elegiste ninguna placa. Revisa el cable USB e intenta otra vez."); }
      try { await p.open({ baudRate: 9600 }); } catch { return alCambiar("No se pudo abrir. Cierra el monitor serie del Arduino IDE y otras pestañas del juego, e intenta otra vez."); }
      puerto = p; pluma = p.writable.getWriter(); datos = false; alCambiar("La placa está conectada. Esperando sus datos…"); setTimeout(() => { if (puerto === p && !datos) alCambiar("La placa no manda datos. Súbele primero el programa puente y presiona RESET."); }, 6000); escuchar(p);
    },
  };
}
