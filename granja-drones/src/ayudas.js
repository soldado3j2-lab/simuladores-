/* Qué hace cada bloque, en una frase: sale al tocarlo y en «Paso a paso» */
const FRASES = {
  siKit: "mira ese botón o sensor: si la respuesta es sí, hace lo de arriba; si no, lo de abajo. En Arduino es «digitalRead».", pitar: "hace sonar el zumbador. En Arduino es «tone».",
  avanzar: "el dron pasa a la siguiente casilla.", mover: "el dron se mueve una casilla hacia donde elijas.", ir: "el dron viaja directo a ese lugar.", fila: "el dron va al comienzo de la fila que sigue.",
  sembrar: "pone una semilla donde está el dron.", regar: "echa agua donde está el dron.", recoger: "guarda lo que ya está maduro.", alimentar: "da comida al animal que está ahí.", recargar: "llena la carga del dron, solo en la base.", entregar: "entrega una canasta en la base.",
  foto: "toma una foto al animal que está ahí.", dar: "da esa comida al animal que está ahí.", cuidar: "le da ese cuidado al animal que está ahí.", avisar: "avisa que hay humo en esa torre.", proteger: "protege el nido que está ahí.", mascota: "tu mascota hace ese truco.",
  xy: "va a esa posición: primero x, después y.", xyv: "va a la posición guardada en x, y.", explorar: "hace lo que armaste en «mi bloque», con esos números.",
  rep: "hace lo de adentro esa cantidad de veces. En Arduino es «for».", repn: "repite las veces que diga el número que recibe «mi bloque».", wait: "espera ese tiempo sin hacer nada. En Arduino es «delay».",
  hasta: "repite lo de adentro hasta que la respuesta sea sí. En Arduino es «while».", si: "hace lo de adentro solo si la respuesta es sí. En Arduino es «if».", sino: "elige uno de los dos caminos. En Arduino es «if… else».", siy: "une dos preguntas. En Arduino «y» se escribe && y «o» se escribe ||.",
  medir: "lee el sensor y escribe el número en el monitor serie.", medirLuz: "lee la luz y escribe el número en el monitor serie.", medirNivel: "lee el nivel y escribe el número en el monitor serie.", medirLluvia: "lee la lluvia y escribe el número en el monitor serie.", medirAire: "lee el DHT11 y escribe el número en el monitor serie.",
  encender: "manda energía al pin: HIGH.", apagar: "corta la energía del pin: LOW.", bombear: "enciende la bomba medio segundo y la apaga.", cerrar: "gira el servo para cerrar el techo.", abrir: "gira el servo para abrir el techo.",
  poner: "guarda ese número en la variable.", sumar: "agrega ese número a lo que ya tenía la variable.", mostrar: "enseña el número en el display.", trabajar: "hace lo que armaste en «mi bloque».", enviar: "manda ese mensaje al otro Arduino.", recibir: "empieza cuando llega ese mensaje.",
};
const frase = (b) => `«${Codigo.bloques[b.type].paleta}»: ${FRASES[b.type]}`;

/* ---------- Deshacer y rehacer: cada cambio del programa guarda cómo estaba antes ---------- */
let atras = [], delante = [], ultimo = "";
function recordar() { const j = JSON.stringify(prog); if (j === ultimo) return; atras.push(ultimo); if (atras.length > 60) atras.shift(); delante = []; ultimo = j; flechas(); }
function olvidar() { atras = []; delante = []; ultimo = JSON.stringify(prog); flechas(); }
function flechas() { $("#bDes").disabled = !atras.length; $("#bReh").disabled = !delante.length; }
function volver(de, a) { if (corriendo || A || !de.length) return; a.push(ultimo); ultimo = de.pop(); prog = JSON.parse(ultimo); guardar(); pintar(); flechas(); }
$("#bDes").onclick = () => volver(atras, delante); $("#bReh").onclick = () => volver(delante, atras);
addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName) || $("dialog[open]")) return; const k = e.key.toLowerCase();
  if (k === "z" || k === "y") { e.preventDefault(); if (k === "y" || e.shiftKey) volver(delante, atras); else volver(atras, delante); }
});

/* ---------- Paso a paso: el programa espera antes de cada bloque ---------- */
let porPasos = false, espera = null, respuesta = "";
function esperarPaso(b) {
  if (!porPasos || rapido) return; decir(`${respuesta ? respuesta + ". " : ""}Sigue ${frase(b)}`); respuesta = "";
  return new Promise((ok, no) => { espera = { ok, no }; $("#bPaso").disabled = false; });
}
$("#bPaso").onclick = () => {
  if (!corriendo) { porPasos = true; iniciar(); return; }
  if (espera) { const e = espera; espera = null; $("#bPaso").disabled = true; decir(""); e.ok(); }
};

/* ---------- Sonidos: se fabrican aquí, sin archivos. Empiezan apagados porque en el laboratorio hay muchas computadoras ---------- */
let audio = null;
/* Cada nota: onda, frecuencia al comenzar y al terminar, cuándo empieza y cuánto dura. «ruido» es agua o viento */
const SONIDOS = {
  mover: [["ruido", 500, 1100, 0, 0.3, 0.05]], agua: [["ruido", 2600, 1200, 0, 0.55, 0.09]], sembrar: [["sine", 300, 170, 0, 0.12, 0.2]], recoger: [["sine", 420, 760, 0, 0.12, 0.2], ["sine", 760, 980, 0.1, 0.1, 0.16]],
  sensor: [["sine", 1250, 1250, 0, 0.06, 0.1], ["sine", 1650, 1650, 0.09, 0.07, 0.1]], aparato: [["triangle", 520, 780, 0, 0.1, 0.16]], foto: [["ruido", 4200, 2500, 0, 0.05, 0.16], ["ruido", 3000, 1800, 0.1, 0.06, 0.12]],
  mensaje: [["square", 880, 880, 0, 0.1, 0.07]], bloque: [["triangle", 340, 480, 0, 0.05, 0.14]], mal: [["triangle", 270, 200, 0, 0.16, 0.16], ["triangle", 200, 150, 0.17, 0.22, 0.16]],
  gana: [523, 659, 784, 1047].map((f, i) => ["triangle", f, f, i * 0.12, i > 2 ? 0.45 : 0.14, 0.2]),
};
const SUENA = { avanzar: "mover", mover: "mover", fila: "mover", ir: "mover", xy: "mover", xyv: "mover", regar: "agua", bombear: "agua", cuidar: "agua", sembrar: "sembrar", alimentar: "sembrar", dar: "sembrar", recoger: "recoger", entregar: "recoger", recargar: "recoger", encender: "aparato", apagar: "aparato", cerrar: "aparato", abrir: "aparato", mostrar: "sensor", foto: "foto", avisar: "mensaje", proteger: "aparato" };
function sonar(k) {
  if (!guardado.sonido || rapido || !SONIDOS[k]) return;
  try {
    audio = audio || new AudioContext(); if (audio.state === "suspended") audio.resume();
    for (const [onda, f0, f1, t, dura, vol] of SONIDOS[k]) {
      const ini = audio.currentTime + t, g = audio.createGain(); let n, f;
      if (onda === "ruido") { const b = audio.createBuffer(1, Math.ceil(audio.sampleRate * dura), audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n = audio.createBufferSource(); n.buffer = b; f = audio.createBiquadFilter(); f.type = "bandpass"; n.connect(f).connect(g); } else { n = audio.createOscillator(); n.type = onda; f = n; n.connect(g); }
      f.frequency.setValueAtTime(f0, ini); f.frequency.exponentialRampToValueAtTime(f1, ini + dura);
      g.gain.setValueAtTime(0.0001, ini); g.gain.exponentialRampToValueAtTime(vol, ini + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, ini + dura); g.connect(audio.destination); n.start(ini); n.stop(ini + dura + 0.02);
    }
  } catch (e) { /* sin audio se juega igual */ }
}
function rotuloSonido() { const b = $("#bSon"); b.textContent = guardado.sonido ? "Sonido: sí" : "Sonido: no"; b.setAttribute("aria-pressed", String(!!guardado.sonido)); }
$("#bSon").onclick = () => { guardado.sonido = !guardado.sonido; escribir(); rotuloSonido(); sonar("recoger"); }; rotuloSonido();
