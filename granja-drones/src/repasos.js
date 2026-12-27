/* Los ocho módulos de la ruta y su repaso. En «o», la primera respuesta es la buena: al mostrarlas se mezclan.
   «c» son bloques de lectura: "clase texto", con un «>» por cada nivel hacia adentro. «u» es la unidad que se puede volver a ver */
const T_ = (n) => N_TALLER + n - 1;
const MODULOS = [
  { nombre: "Órdenes", unidades: [0, 1, 2], preguntas: [
    { u: 0, c: ["mov avanzar", "gra sembrar", "mov avanzar", "gra regar"], q: "¿Dónde riega el dron?", o: ["Una casilla después de la semilla", "En la misma casilla de la semilla", "En la base"], p: "Entre sembrar y regar hay un «avanzar»: el agua cae en la casilla siguiente." },
    { u: 0, q: "El dron está en la base y quiere sembrar y regar la <b>misma</b> parcela. ¿Qué orden sirve?", o: ["Avanzar, sembrar, regar", "Avanzar, regar, sembrar", "Sembrar, avanzar, regar"], p: "Primero llega, después siembra y al final riega, sin moverse." },
    { u: 1, c: ["ctrl repetir 4 veces", ">mov avanzar", ">gra sembrar"], q: "¿Cuántas semillas usa?", o: ["4", "1", "8"], p: "«Sembrar» está una vez adentro, y lo de adentro se hace 4 veces." },
    { u: 1, c: ["ctrl repetir 3 veces", ">mov avanzar", "gra sembrar"], q: "¿Cuántas parcelas siembra?", o: ["1", "3", "4"], p: "«Sembrar» está <b>afuera</b> del repetir: se hace una sola vez, al final." },
    { u: 2, c: ["ctrl repetir 2 veces", ">ctrl repetir 3 veces", ">>mov avanzar", ">>gra regar", ">mov siguiente fila"], q: "¿Cuántas veces riega?", o: ["6", "5", "3"], p: "3 veces en cada fila, y son 2 filas: 2 × 3 = 6." },
    { u: 2, q: "En ese programa de filas, ¿por qué «siguiente fila» va fuera del repetir de adentro?", o: ["Porque se cambia de fila una vez por fila", "Porque es más corto", "Porque el dron no puede regar ahí"], p: "Si estuviera adentro, cambiaría de fila después de cada planta." },
  ] },
  { nombre: "El Arduino actúa", unidades: [T_(1), T_(2), T_(3)], preguntas: [
    { u: T_(1), c: ["hat una vez al iniciar", "gra encender rojo", "hat por siempre", "gra parpadear verde"], q: "¿Cuántas veces se da la orden de encender el rojo?", o: ["Una sola vez", "En cada vuelta", "Ninguna"], p: "Lo de «una vez al iniciar» (setup) se hace una vez. El rojo queda encendido." },
    { u: T_(1), q: "En Arduino, ¿dónde va lo que se repite sin parar?", o: ["En loop()", "En setup()", "En delay()"], p: "«loop» quiere decir vuelta: es nuestro «por siempre»." },
    { u: T_(2), c: ["hat por siempre", "gra encender rojo", "ctrl esperar 1 segundo", "gra apagar rojo"], q: "¿Qué se ve?", o: ["Parece encendido todo el tiempo", "Parpadea cada segundo", "Está siempre apagado"], p: "Al apagarlo, la vuelta empieza de nuevo y lo enciende al instante. Falta esperar también apagado." },
    { u: T_(2), q: "¿Cuánto espera <b>delay(2000)</b>?", o: ["2 segundos", "2000 segundos", "20 segundos"], p: "«delay» cuenta milésimas: 1000 son un segundo." },
    { u: T_(2), c: ["hat por siempre", "gra encender verde", "ctrl esperar 0.5 segundos", "gra apagar verde", "ctrl esperar 0.5 segundos"], q: "¿Cuántas veces se enciende en <b>3 segundos</b>?", o: ["3", "6", "1"], p: "Cada vuelta dura 0.5 + 0.5 = 1 segundo, y en cada vuelta se enciende una vez." },
    { u: T_(3), q: "El zumbador suena con 440 y después con 880. ¿Cómo suena la segunda nota?", o: ["Más aguda", "Más grave", "Igual, pero más fuerte"], p: "El número es la frecuencia: más vibraciones por segundo, sonido más agudo." },
  ] },
  { nombre: "El Arduino siente", unidades: [3, T_(4), T_(5)], preguntas: [
    { u: 3, q: "El sensor de humedad del suelo marca <b>850</b> en una planta y <b>300</b> en otra. ¿Cuál tiene más sed?", o: ["La de 850", "La de 300", "Las dos igual"], p: "En este sensor, mientras más alto el número, más seca está la tierra." },
    { u: 3, q: "¿Qué números puede dar <b>analogRead</b>?", o: ["De 0 a 1023", "De 0 a 255", "Solo 0 o 1"], p: "«analogRead» mide con 1024 niveles. El de 0 o 1 es «digitalRead»." },
    { u: T_(4), q: "El botón está conectado con <b>INPUT_PULLUP</b>. ¿Qué lee la placa cuando lo presionas?", o: ["LOW (0)", "HIGH (1)", "1023"], p: "Es al revés de lo que parece: presionado une el pin con GND, y eso es LOW." },
    { u: T_(4), c: ["hat por siempre", "ctrl esperar botón 1", "gra sonar do 0.5 s"], q: "Nadie toca el botón. ¿Qué hace la placa?", o: ["Se queda esperando", "Suena do sin parar", "Termina el programa"], p: "«Esperar botón» no deja pasar hasta que alguien lo presiona." },
    { u: T_(5), q: "¿Cuál es el brillo más alto que acepta <b>analogWrite</b>?", o: ["255", "1023", "100"], p: "Se lee de 0 a 1023, pero se escribe de 0 a 255." },
    { u: T_(5), c: ["hat por siempre", "gra brillo amarillo con perilla"], q: "La perilla marca <b>800</b>. ¿Con qué brillo queda el LED?", o: ["200", "800", "255"], p: "El bloque divide para 4, para que 1023 quepa en 255: 800 ÷ 4 = 200." },
  ] },
  { nombre: "Decidir", unidades: [4, T_(6), 5, T_(7), T_(8)], preguntas: [
    { u: 4, c: ["ctrl si humedad > 700", ">gra regar"], q: "El sensor marca <b>650</b>. ¿Qué pasa?", o: ["No riega", "Riega", "Riega la mitad"], p: "650 no es más que 700: la respuesta es no y se salta lo de adentro." },
    { u: T_(6), c: ["ctrl si perilla ≥ 500", ">gra encender verde"], q: "La perilla marca justo <b>500</b>. ¿Se enciende?", o: ["Sí", "No"], p: "≥ es «mayor <b>o igual</b>»: 500 también cuenta. Con &gt; no se encendería." },
    { u: T_(6), q: "En Arduino, ¿cómo se <b>pregunta</b> si dos números son iguales?", o: ["Con ==", "Con =", "Con !="], p: "Un solo = guarda un valor. Para preguntar se usan dos." },
    { u: 5, c: ["ctrl si luz < 300", ">gra encender amarillo", "ctrl si no", ">gra apagar amarillo"], q: "El LED está encendido y la luz sube a <b>900</b>. ¿Qué pasa?", o: ["Se apaga", "Sigue encendido", "Parpadea"], p: "900 no es menos que 300: toma el camino del «si no» y lo apaga." },
    { u: T_(7), c: ["ctrl si perilla < 300", ">gra solo rojo", "ctrl si no, si perilla < 700", ">gra solo amarillo", "ctrl si no", ">gra solo verde"], q: "La perilla marca <b>250</b>. ¿Qué LED queda?", o: ["El rojo", "El amarillo", "El verde"], p: "250 también es menos que 700, pero gana la <b>primera</b> pregunta que dice sí." },
    { u: T_(8), c: ["ctrl si botón 1", ">ctrl si luz < 300", ">>gra encender amarillo"], q: "¿Cuándo se enciende?", o: ["Con el botón presionado y poca luz", "Con cualquiera de las dos cosas", "Siempre que hay poca luz"], p: "La segunda pregunta solo se hace si la primera dijo sí." },
  ] },
  { nombre: "Unir preguntas", unidades: [T_(9), T_(10), T_(11), 6], preguntas: [
    { u: T_(9), c: ["ctrl si botón 1 y botón 2", ">gra encender verde"], q: "Solo presionan el <b>botón 1</b>. ¿Se enciende?", o: ["No", "Sí"], p: "Con «y» tienen que cumplirse las dos." },
    { u: T_(9), c: ["ctrl si perilla > 300 y perilla < 700", ">gra encender verde"], q: "La perilla marca <b>800</b>. ¿Qué pasa?", o: ["No se enciende: falla la segunda", "Se enciende: 800 es más que 300", "Parpadea"], p: "800 es más que 300, pero no es menos que 700. Con «y» basta que una falle." },
    { u: T_(10), c: ["ctrl si botón 1 o botón 2", ">gra encender rojo"], q: "Solo presionan el <b>botón 2</b>. ¿Se enciende?", o: ["Sí", "No"], p: "Con «o» basta una." },
    { u: T_(10), q: "¿Qué signo de Arduino significa «<b>y</b>»?", o: ["&amp;&amp;", "||", "!"], p: "&amp;&amp; es «y», || es «o» y ! es «no»." },
    { u: T_(11), c: ["ctrl si botón 1 no está presionado", ">gra encender rojo"], q: "Nadie toca el botón. ¿Se enciende?", o: ["Sí", "No"], p: "«No está presionado» es verdad cuando nadie lo toca." },
    { u: 6, q: "Quieres regar <b>solo</b> si la tierra está seca <b>y</b> no hay mucho sol. La tierra marca 800 (seca) y hay mucho sol. ¿Riegas?", o: ["No", "Sí"], p: "Una se cumple y la otra no. Con «y», la respuesta completa es no." },
  ] },
  { nombre: "Recordar", unidades: [7, 8, T_(12), T_(13)], preguntas: [
    { u: 7, c: ["ctrl repetir hasta nivel > 600", ">gra bombear"], q: "¿Cuándo deja de bombear?", o: ["Cuando el nivel pasa de 600", "Después de 600 vueltas", "Nunca"], p: "No cuenta vueltas: pregunta antes de cada una y para cuando la respuesta es sí." },
    { u: 8, c: ["var poner total en 0", "ctrl repetir 4 veces", ">var sumar a total 2"], q: "¿Cuánto vale <b>total</b> al final?", o: ["8", "4", "2"], p: "Suma 2, cuatro veces: 2 + 2 + 2 + 2 = 8." },
    { u: 8, c: ["hat por siempre", "var poner total en 0", "var sumar a total 1"], q: "¿Cuánto vale <b>total</b> después de 10 vueltas?", o: ["1", "10", "0"], p: "Cada vuelta vuelve a 0 antes de sumar. El «poner en 0» debía ir en «una vez al iniciar»." },
    { u: T_(12), q: "Para la placa, ¿cuánto es <b>7 / 2</b> con números enteros?", o: ["3", "3.5", "4"], p: "Bota los decimales, no redondea." },
    { u: T_(12), q: "¿Cuánto es <b>10 % 3</b>?", o: ["1", "3", "0"], p: "% es lo que <b>sobra</b>: en 10 caben tres veces 3 (son 9) y sobra 1." },
    { u: T_(13), q: "<b>modo</b> empieza en 0 y cada toque lo cambia entre 0 y 1. Tocas <b>5</b> veces. ¿Cuánto vale?", o: ["1", "0", "5"], p: "1, 0, 1, 0, 1: con un número impar de toques termina en 1." },
  ] },
  { nombre: "Organizar", unidades: [T_(14), 9, T_(15), T_(16)], preguntas: [
    { u: T_(14), c: ["hat mi bloque: saludar", "gra parpadear rojo", "gra parpadear rojo", "hat una vez al iniciar", "fun saludar", "fun saludar", "fun saludar"], q: "¿Cuántas veces parpadea el rojo?", o: ["6", "2", "3"], p: "Cada «saludar» parpadea 2 veces y se usa 3 veces." },
    { u: T_(14), q: "Armaste «mi bloque», pero no lo pusiste en ninguna parte. ¿Qué hace la placa con él?", o: ["Nada: hay que usarlo", "Lo corre al iniciar", "Lo repite por siempre"], p: "Definir una función es enseñar cómo se hace. Solo corre cuando alguien la llama." },
    { u: 9, c: ["hat mi bloque: trabajar (número)", "ctrl repetir (número) veces", ">mov avanzar", ">gra regar", "hat una vez al iniciar", "fun trabajar con 2", "fun trabajar con 5"], q: "¿Cuántas plantas riega en total?", o: ["7", "10", "5"], p: "Primero 2 y después 5: el mismo bloque con distinto número." },
    { u: T_(15), q: "La lista es <b>do, mi, sol, la</b>. ¿Qué hay en el lugar <b>2</b>?", o: ["sol", "mi", "la"], p: "Se cuenta desde 0: do está en 0, mi en 1 y sol en 2." },
    { u: T_(15), q: "Una lista tiene <b>5</b> datos. ¿Cuál es el número del último lugar?", o: ["4", "5", "6"], p: "Los lugares son 0, 1, 2, 3 y 4." },
    { u: T_(16), c: ["hat por siempre", "ctrl esperar 5 segundos", "ctrl si botón 1", ">gra encender verde"], q: "Tocas el botón un instante mientras la placa espera. ¿Qué pasa?", o: ["No se entera", "Se enciende al tocar", "Se enciende a los 5 segundos"], p: "En «esperar» (delay) no mira nada más. Por eso se usa el reloj, «millis»." },
  ] },
  { nombre: "Todo junto", unidades: [10, T_(17), 11, T_(18)], preguntas: [
    { u: 10, c: ["hat primer dron", "ctrl repetir 3 veces", ">mov avanzar", ">gra sembrar", ">msj enviar azul", "hat dron ayudante", "msj al recibir azul", ">mov avanzar", ">gra regar"], q: "¿Cuántas plantas riega el ayudante?", o: ["3", "1", "6"], p: "Recibe 3 mensajes y riega una vez con cada uno." },
    { u: T_(17), c: ["hat Arduino 1", "ctrl si botón 1", ">msj enviar A", "hat Arduino 2", "msj al recibir B", ">gra encender rojo"], q: "Presionas el botón. ¿Qué hace el LED?", o: ["Nada", "Se enciende", "Parpadea"], p: "Sale la letra A, pero el otro solo sabe qué hacer con la B." },
    { u: T_(17), q: "El cable sale del pin <b>1</b> (TX) de un Arduino. ¿A qué pin del otro llega?", o: ["Al 0 (RX)", "Al 1 (TX)", "A 5V"], p: "El que habla (TX) se conecta con el que oye (RX)." },
    { u: T_(17), q: "Además de los mensajes, ¿qué deben compartir siempre los dos Arduinos?", o: ["GND", "El pin 13", "El mismo programa"], p: "Sin la tierra en común, uno no entiende las señales del otro." },
    { u: 11, q: "Vas a hacer un programa con 4 tareas. ¿Qué conviene hacer primero?", o: ["Una sola tarea, y probarla", "Las cuatro, y probar al final", "Copiar el de un compañero"], p: "Si pruebas de una en una, cuando algo falla sabes dónde buscar." },
    { u: T_(18), c: ["hat por siempre", "ctrl si perilla > 700", ">gra encender verde", "ctrl si luz < 300", ">gra solo amarillo"], q: "La perilla marca 900 y la luz 100. ¿Por qué el verde <b>no</b> se ve?", o: ["Porque «solo» apaga los demás", "Porque 900 no es más que 700", "Porque falta esperar"], p: "Las dos preguntas dicen sí, pero «solo amarillo» borra lo que hizo la primera tarea." },
  ] },
];
const PAGO_REPASO = 20, moduloDe = (i) => MODULOS.findIndex((m) => m.unidades.includes(i)), completo = (n) => MODULOS[n].unidades.every(pasada);
let turnoR = null; /* { n: módulo, faltan: preguntas por responder, bien: aciertos a la primera, lista: respuestas mezcladas, dada } */
const mezclar = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const lectura = (l) => `<div class="lectura">${l.map((t) => { const [, d, k, x] = t.match(/^(>*)(\w+) (.*)$/); return `<div class="${k}" style="margin-left:${d.length * 20}px">${x.replace(/</g, "&lt;")}</div>`; }).join("")}</div>`;
function repasar(n) { turnoR = { n, faltan: MODULOS[n].preguntas.map((q) => ({ ...q })), bien: 0 }; otraPregunta(); if (!$("#repaso").open) $("#repaso").showModal(); }
function otraPregunta() { turnoR.dada = undefined; if (turnoR.faltan.length) turnoR.lista = mezclar(turnoR.faltan[0].o); pintarRepaso(); }
function pintarRepaso() {
  const { n, faltan, bien, lista, dada } = turnoR, m = MODULOS[n], N = m.preguntas.length, q = faltan[0]; $("#rTit").textContent = `Repaso ${n + 1}: ${m.nombre}`;
  if (!q) {
    const nuevo = !guardado.repasos.includes(n); if (nuevo) { guardado.repasos.push(n); guardado.monedas += PAGO_REPASO; escribir(); menu(); sonar("gana"); }
    $("#rCuerpo").innerHTML = `<p><b>¡Repaso terminado!</b> Respondiste bien a la primera <b>${bien} de ${N}</b>.${nuevo ? ` Ganas ${PAGO_REPASO} monedas.` : ""}</p>${bien < N ? "<p>Lo que falló una vez ya lo corregiste. Si quieres, haz el repaso otro día y compara.</p>" : ""}<p class="pie"><button data-r="otra">Hacerlo otra vez</button></p>`; return;
  }
  const mal = dada !== undefined && lista[dada] !== q.o[0];
  $("#rCuerpo").innerHTML = `<p class="cuantas">${q.vuelve ? "Otra vez" : `Pregunta ${m.preguntas.findIndex((x) => x.q === q.q) + 1} de ${N}`}</p>${q.c ? lectura(q.c) : ""}<p>${q.q}</p><div class="opciones">${lista.map((t, i) => `<button data-r="${i}" class="${dada === undefined ? "" : t === q.o[0] ? "bien" : i === dada ? "elegida" : ""}"${dada === undefined ? "" : " disabled"}>${t}</button>`).join("")}</div>${dada === undefined ? "" : `<p role="status"><b>${mal ? "No era esa." : "¡Bien!"}</b> ${q.p}</p><p class="pie">${mal ? `<button data-r="ver" class="claro">Volver a ver: ${nombreDe(q.u)}</button>` : "<span></span>"}<button data-r="sig">Seguir</button></p>`}`;
  $("#rCuerpo [data-r=sig]")?.focus();
}
$("#rCuerpo").onclick = (e) => {
  const b = e.target.closest("[data-r]"); if (!b) return; const r = b.dataset.r, t = turnoR, q = t.faltan[0];
  if (r === "otra") { repasar(t.n); return; } if (r === "ver") { $("#repaso").close(); $("#mapa").close(); abrir(`u${q.u + 1}-0`); return; }
  /* La que falla vuelve al final, hasta que salga bien */
  if (r === "sig") { t.faltan.shift(); if (t.lista[t.dada] !== q.o[0]) t.faltan.push({ ...q, vuelve: true }); otraPregunta(); return; }
  if (t.dada !== undefined) return; t.dada = +r; const bien = t.lista[t.dada] === q.o[0]; if (bien && !q.vuelve) t.bien++; sonar(bien ? "bloque" : "sensor"); pintarRepaso();
};
/* En «Unidades», la ruta va por módulos y cada uno termina con su repaso */
const cabezaModulo = (i) => { const n = moduloDe(i); return n >= 0 && MODULOS[n].unidades[0] === i ? `<h3 class="modulo">Módulo ${n + 1}. ${MODULOS[n].nombre}</h3>` : ""; };
const pieModulo = (i) => { const n = moduloDe(i); if (n < 0 || MODULOS[n].unidades.at(-1) !== i) return ""; const c = !completo(n), h = guardado.repasos.includes(n); return `<p class="repaso${h ? " hecho" : ""}"><button data-repaso="${n}"${c ? " disabled" : ""}>Repaso del módulo ${n + 1}</button> ${h ? "Hecho. Puedes repetirlo cuando quieras." : c ? "Se abre al pasar el módulo." : `6 preguntas · ${PAGO_REPASO} monedas`}</p>`; };
$("#lista").addEventListener("click", (e) => { const b = e.target.closest("[data-repaso]"); if (b && !corriendo) repasar(+b.dataset.repaso); });
$("#repaso").addEventListener("close", () => { if ($("#mapa").open) mapaUnidades(); });
