/* «Mi kit»: los sensores del alumno mueven el dron. Sin placa se usan los controles de la tarjeta; con la placa conectada, los de verdad.
   Va antes de juego.js: aquí están el lugar, sus sensores y sus bloques. La conexión por cable está en cable.js */
const KIT = {
  id: "kit", titulo: "Mi kit", libre: true, kit: true, mapa: ["BTTTTT", ".TTTTT"], bloques: ["siKit", "si", "sino", "siy", "ir", "mover", "sembrar", "regar", "recoger", "encender", "apagar", "pitar", "wait", "rep", "mascota"],
  sensores: ["sonido", "luz", "humedad", "nivel", "perilla", "temp", "aire"],
  meta: "Tú inventas el control del dron. Prueba con los botones de aquí abajo y después con tu Arduino.", pregunta: "¿Cómo funciona?",
  explica: "Pon las preguntas en <b>«por siempre»</b>: así el programa revisa los sensores todo el tiempo. Toca «Iniciar» y usa los controles. Si conectas tu placa, los números llegan de tus sensores de verdad.",
  pista: "Prueba esto: que un aplauso haga saltar a tu mascota, que se encienda un LED cuando esté oscuro, o que un botón mande al dron a la base.",
};
const PLANTAS_KIT = KIT.mapa[0].length - 1;
/* Lo que se responde con sí o no. Todos van entre el pin y GND, sin resistencia: con INPUT_PULLUP, un pin sin nada conectado no da falsas alarmas */
const DIGITALES = {
  boton1: { texto: "botón 1 presionado", boton: "Botón 1", pin: 4, si: "LOW" }, boton2: { texto: "botón 2 presionado", boton: "Botón 2", pin: 5, si: "LOW" },
  obstaculo: { texto: "hay algo cerca", boton: "Mano cerca", pin: 7, si: "LOW" }, inclina: { texto: "está inclinado", boton: "Inclinar", pin: 6, si: "HIGH" },
};
Object.assign(SENSORES, { perilla: { nombre: "perilla", expr: "analogRead(A3)", inicio: 500, desde: 99, pieza: "perilla" }, ...Object.fromEntries(["boton1", "boton2"].map((k) => [k, { nombre: k === "boton1" ? "botón 1" : "botón 2", digital: true, expr: `digitalRead(${DIGITALES[k].pin}) == LOW`, inicio: 0, desde: 99, pieza: k, analizar: (info) => info.ini.add(`pinMode(${DIGITALES[k].pin}, INPUT_PULLUP);`) }])) });
const LEDS = { rojo: { nombre: "el LED rojo", pin: 8, letra: "R" }, amarillo: { nombre: "el LED amarillo", pin: 9, letra: "A" }, verde: { nombre: "el LED verde", pin: 10, letra: "V" } };
Object.assign(APARATOS, LEDS); Object.assign(ICONO, { siKit: ICONO.si, pitar: ICONO.sonido });
Codigo.bloque({
  tipo: "siKit", clase: "ctrl", paleta: "si… (botón)", opciones: () => Object.entries(DIGITALES).map(([k, d]) => [k, d.texto]), nuevo: () => ({ type: "siKit", op: "boton1", body: [], other: [] }),
  html: (b, u) => `<div class="cblk ctrl preg" data-b="${b.id}"><div class="chd"><span>si</span>${lista1(b, "op", Codigo.bloques.siKit.opciones(), "Pregunta")}${u.x(b)}</div>${u.pila(b, "body")}<div class="chd sm"><span>si no</span></div>${u.pila(b, "other")}<div class="cft"></div></div>`,
  analizar(b, info) { info.ini.add(`pinMode(${DIGITALES[b.op].pin}, INPUT_PULLUP);`); },
  codigo(b, g, n) { const d = DIGITALES[b.op]; g.linea(`if (digitalRead(${d.pin}) == ${d.si}) { // ${d.texto}`, n, b.id); g.lista(b.body, n + 1); if (b.other.length) { g.linea("} else {", n); g.lista(b.other, n + 1); } g.linea("}", n); },
  async ejecutar(b, x) { await x.correr(await x.env.digital(b.op) ? b.body : b.other); },
});
Codigo.bloque({
  tipo: "pitar", clase: "gra", paleta: "pitar", nuevo: () => ({ type: "pitar" }), html: (b, u) => `<div class="blk gra" data-b="${b.id}">${ICONO.sonido}<span>pitar</span>${u.x(b)}</div>`,
  codigo: (b, g, n) => g.linea("tone(12, 880, 200);", n, b.id), ejecutar: (b, x) => x.env.dron("pitar"),
});

/* ---------- Los valores: de la tarjeta o de la placa ---------- */
const CONTROLES = { luz: 800, humedad: 300, nivel: 100, perilla: 200, temp: 24, aire: 50 }, valorKit = { boton1: 0, boton2: 0, obstaculo: 0, inclina: 0, sonido: 40, ...CONTROLES }, picos = {};
/* Un toque o un aplauso duran poco: se recuerda lo más alto por un momento, para que el programa alcance a verlo */
function poneKit(k, v) { valorKit[k] = v; if (!(k in CONTROLES)) { const p = picos[k]; if (!p || v >= p.v || performance.now() - p.t > 700) picos[k] = { v, t: performance.now() }; } }
function leerKit(k) { const p = picos[k], v = valorKit[k]; delete picos[k]; return p && p.v > v && performance.now() - p.t < 700 ? p.v : v; }
/* Lo que usa el programa: de ahí sale qué hay que armar */
function piezasKit() {
  const l = new Set(), ver = (q) => q.forEach((b) => { if (b.type === "siKit") l.add(b.op); for (const k of ["s1", "s2"]) if (b[k]) l.add(SENSORES[b[k]].pieza); if (/encender|apagar/.test(b.type)) l.add(b.op); if (b.type === "pitar") l.add("pito"); ver(b.body || []); ver(b.other || []); });
  ver(prog.setup); ver(prog.loop); return [...l];
}
