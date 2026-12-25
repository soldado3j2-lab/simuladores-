"use strict";
/* Misiones. Para agregar una basta otra entrada (y su solución en tests/soluciones.js, que no va en el juego).
   donde: pantalla en la que empieza. campo: pista o campo de misión. prog: "aparte" (programa solo de esa misión), "robot" (el del robot) o "fijo".
   pasos: guía; cada uno se marca solo cuando ok() es verdad. bloques: los que aparecen. exige(prog): "" o lo que falta. */
const pCable = (t, a, b) => ({ t, p: [a, b], ve: "conectar", ok: (k) => k.c.une(a, b) });
/* Los pasos con los nombres de pin del controlador que lleva el robot. En las dos primeras misiones se suman sus pines extra, si tiene */
function pasosDe(m, r) {
  if (!m.pasos) return null; const n = (b) => etDrv(b, r.controlador), X = ctlDe(r.controlador).extra, P = m.pasos.map((s) => (typeof s.t === "function" ? { ...s, t: s.t(n) } : s));
  if (m.extras && X.length) { const E = [pCable("Une 5V del Arduino con el riel + del protoboard.", "uno:5V", "r+:1"), ...X.map(([a, , q], i) => pCable(`Une ${a} del controlador con el riel +: ${q}.`, "drv:X" + (i + 1), "r+:" + (i + 7)))]; P.splice(m.id === "energia" ? P.length : 0, 0, ...E); }
  return P;
}
const enBucle = (k, f) => { let si = false; recorreProg({ setup: [], loop: k.prog.loop }, (b) => { if (f(b)) si = true; }); return si; };
const MISIONES = [
  { id: "energia", extras: true, nombre: "Enciende el robot", donde: "conectar", aprende: "La energía sale del + y vuelve por el −. Sin los dos caminos nada funciona.",
    meta: "Lleva la energía de la batería al Arduino y al controlador de motores.",
    pasos: [pCable((n) => `Une + de la batería con ${n("+12V")} del controlador.`, "bat:+", "drv:+12V"), pCable("Une − de la batería con GND del controlador.", "bat:−", "drv:GND"), pCable((n) => `Une ${n("+12V")} del controlador con VIN del Arduino. En ese borne entran dos cables.`, "drv:+12V", "uno:VIN"), pCable("Une GND del controlador con un GND del Arduino.", "drv:GND", "uno:GND1")],
    gana: (k) => k.c.ard && k.c.on[0] && k.c.on[1] },
  { id: "ruedas", extras: true, nombre: "Mueve las ruedas", donde: "conectar", campo: "recta", prog: "aparte", bloques: ["mover", "wait"], aprende: "El pin da la orden y el controlador da la fuerza. «mover» usa PWM: 0 es quieto y 255 es todo.",
    meta: "Conecta los motores y haz que el robot llegue al círculo verde.",
    pasos: [pCable((n) => `Une + del motor izquierdo con ${n("OUT1")}.`, "mi:+", "drv:OUT1"), pCable((n) => `Une − del motor izquierdo con ${n("OUT2")}.`, "mi:−", "drv:OUT2"), pCable((n) => `Une + del motor derecho con ${n("OUT3")}.`, "md:+", "drv:OUT3"), pCable((n) => `Une − del motor derecho con ${n("OUT4")}.`, "md:−", "drv:OUT4"), pCable((n) => `Une el pin 5 con ${n("IN1")}.`, "uno:5", "drv:IN1"), pCable((n) => `Une el pin 6 con ${n("IN2")}.`, "uno:6", "drv:IN2"), pCable((n) => `Une el pin 9 con ${n("IN3")}.`, "uno:9", "drv:IN3"), pCable((n) => `Une el pin 10 con ${n("IN4")}.`, "uno:10", "drv:IN4"),
      { t: "Pasa a Programar y pon «mover ruedas» dentro de «repetir siempre», con el mismo número en las dos ruedas.", ve: "programar", ok: (k) => enBucle(k, (b) => b.type === "mover" && b.i.k === "num" && b.i.n > 0 && b.i.n === b.d.n) }] },
  { id: "parar", nombre: "Gira y detente", donde: "programar", campo: "giro", prog: "aparte", bloques: ["mover", "wait"], aprende: "Las órdenes se cumplen en fila. Una rueda sigue con la última orden hasta que le des otra.",
    meta: "Avanza, gira a la izquierda y detente dentro del círculo verde.",
    pasos: [{ t: "En «al empezar» pon mover, esperar y otro mover: lo que va ahí se hace una sola vez.", ve: "programar", ok: (k) => k.prog.setup.filter((b) => b.type === "mover").length > 1 && k.prog.setup.some((b) => b.type === "wait") },
      { t: "Para girar a la izquierda, la rueda derecha va más rápido que la izquierda.", ve: "programar", ok: (k) => k.prog.setup.some((b) => b.type === "mover" && b.d.n > b.i.n) },
      { t: "Al final pon mover con 0 y 0 para detenerlo.", ve: "programar", ok: (k) => { const M = k.prog.setup.filter((b) => b.type === "mover"), u = M[M.length - 1]; return M.length > 2 && u.i.n === 0 && u.d.n === 0; } }] },
  { id: "ver", nombre: "El robot ve", donde: "conectar", campo: "franja", prog: "aparte", bloques: ["mover", "ifx", "wait"], aprende: "El sensor IR entrega ALTA sobre negro y BAJA sobre blanco. Con «si» el robot decide solo.",
    meta: "Conecta un sensor y haz que el robot se detenga solo sobre la franja negra.",
    pasos: [pCable("Une 5V del Arduino con el riel + del protoboard. Así varios sensores comparten la energía.", "uno:5V", "r+:1"), pCable("Une un GND del Arduino con el riel −.", "uno:GND1", "r-:1"), pCable("Une + del sensor izquierdo con el riel +.", "s2:+", "r+:3"), pCable("Une − del sensor izquierdo con el riel −.", "s2:−", "r-:3"), pCable("Une OUT del sensor izquierdo con el pin 2.", "s2:OUT", "uno:2"),
      { t: "Dentro de «repetir siempre» pon un «si»: si el pin 2 ve negro, mover 0 y 0; si no, mover hacia adelante.", ve: "programar", ok: (k) => enBucle(k, (b) => b.type === "ifx" && b.cond.l.k === "dig" && b.then.length && b.other.length) }],
    exige: (p) => (cuentaBloques(p, "ifx") ? "" : "Usa el bloque «si»: el robot tiene que decidir con su sensor.") },
  { id: "seguir", nombre: "Sigue la línea", donde: "conectar", campo: "ovalo", prog: "robot", aprende: "Si el sensor izquierdo ve la línea, la línea está a la izquierda: hay que girar hacia allá.",
    meta: "Da una vuelta completa al óvalo. Desde aquí conectas y programas sin guía.",
    pista: "Conecta los demás sensores igual que el primero, cada OUT en un pin distinto. Luego piensa: ¿qué hace el robot si ve negro el izquierdo?, ¿y el derecho?, ¿y si ninguno?" },
  { id: "memoria", nombre: "No la pierdas", donde: "programar", campo: "serpiente", prog: "robot", aprende: "Una variable guarda lo que pasó. Así el robot sabe hacia dónde volver cuando ya no ve la línea.",
    meta: "Completa la Serpiente con un programa que use una variable.",
    pista: "Crea una variable «lado». Guarda 1 cuando la línea esté a la izquierda y 2 cuando esté a la derecha. Después mueve las ruedas según lo que dice la variable.",
    exige: (p) => { let lee = false; recorreProg(p, (b) => { for (const v of [b.cond && b.cond.l, b.cond && b.cond.r, b.i, b.d]) if (v && v.k === "var" && variablesDe(p).includes(v.name)) lee = true; }); return lee ? "" : "Tu programa todavía no usa una variable para decidir."; } },
  { id: "arreglar", nombre: "El robot dañado", donde: "conectar", campo: "ovalo", prog: "fijo", aprende: "Para encontrar una falla: mira qué hace, piensa qué cable lo explica, cambia uno solo y prueba de nuevo.",
    meta: "Este robot tiene buen programa, pero tres fallas en los cables. Encuéntralas y haz que dé la vuelta.",
    pista: "Pruébalo primero y mira los sensores en vivo. ¿Las dos ruedas giran hacia adelante? ¿Cada sensor avisa en el pin que dice el programa: izquierdo en 2 y derecho en 3?",
    robot: { nombre: "Dañado", color: "#0E8C9B", chasis: "redondo", cara: "sapo", sensores: 2, separacion: 5, avance: 11, motores: "medios" }, sinRevision: true,
    programa: () => ejemploProg("basico"),
    cables: () => cablesBase(2).filter(([a]) => a !== "s2:−").map(([a, b, c]) => (a === "mi:+" ? [a, "drv:OUT2", c] : a === "mi:−" ? [a, "drv:OUT1", c] : a === "s2:OUT" ? [a, "uno:3", c] : a === "s3:OUT" ? [a, "uno:2", c] : [a, b, c])) },
  { id: "carrera", nombre: "Primera carrera", donde: "correr", aprende: "Un buen robot es un buen armado, buenos cables y un buen programa, pensados para esa pista.",
    meta: "Con tu robot, dentro del presupuesto, gánale a uno de los rivales en cualquier pista.",
    pista: "Mira la ficha: ¿te falta velocidad o te sales en las curvas? Sube la velocidad en las rectas y bájala en los giros." },
];
/* ¿El programa cumple lo que pide la misión? "" si está bien */
const faltaEnMision = (m, prog) => (m.exige ? m.exige(prog) : "");
