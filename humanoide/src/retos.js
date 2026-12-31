/* Los cinco retos y el modo libre. Cada meta es [lo que se pide, qué decir si falta]. */
import { L } from "./cuerpo.js"; import { cuantos } from "./lenguaje.js";
/* Cuenta las idas y vueltas de una mano levantada */
const vaiven = () => ({ dir: 0, ext: null, n: 0 });
function mira(q, x, arriba) { if (!arriba) { q.dir = 0; q.ext = null; return; } if (q.ext === null) { q.ext = x; return; } if (!q.dir) { if (Math.abs(x - q.ext) > 0.1) { q.dir = Math.sign(x - q.ext); q.ext = x; q.n++; } return; } if ((x - q.ext) * q.dir > 0) q.ext = x; else if (Math.abs(x - q.ext) > 0.1) { q.dir *= -1; q.ext = x; q.n++; } }
const alzada = (s, q) => s.c.donde("mano" + q).y > s.c.donde("hombro" + q).y + 0.08;
/* La mano se mira respecto de los hombros, para que girar la cintura no cuente como saludo */
const lateral = (s, q) => { const t = s.c.p.torso; return t.worldToLocal(s.c.donde("mano" + q)).x; };

/* Las mesas del reto 4: una a la derecha del robot y otra a su izquierda */
export const MESA = { giro: 45, r: 0.4, alto: 0.66, caja: [0.32, 0.2, 0.2] };
const lugar = (s) => { const a = (s * MESA.giro * Math.PI) / 180; return [Math.sin(a) * MESA.r, Math.cos(a) * MESA.r]; };
export const DE = lugar(-1), A = lugar(1);
const nuevaCaja = (s) => { s.caja = null; s.sale = s.t + 1.2 + s.azar() * 3; };
function cajas(s, dt) {
  if (!s.caja && s.lleva < 3 && s.t >= s.sale) { s.caja = { x: DE[0], y: MESA.alto + 0.1, z: DE[1], g: (-MESA.giro * Math.PI) / 180, en: "mesa", abierta: false }; s.eventos.push("llega"); }
  const k = s.caja, D = s.c.donde("manoD"), I = s.c.donde("manoI"), entre = D.distanceTo(I); s.sen.caj = k && k.en === "mesa" ? 1 : 0;
  const giro = Math.atan2(I.z - D.z, D.x - I.x) + Math.PI, mx = (D.x + I.x) / 2, my = (D.y + I.y) / 2, mz = (D.z + I.z) / 2;
  const cerro = s.entre !== undefined && s.entre > 0.44 && entre <= 0.44, enOrigen = Math.hypot(mx - DE[0], mz - DE[1]) < 0.16; s.entre = entre;
  if (k?.en === "mesa") {
    const c = Math.cos(k.g), n = Math.sin(k.g), loc = (p) => { const x = p.x - k.x, z = p.z - k.z; return [x * c - z * n, p.y - k.y, x * n + z * c]; }, d = loc(D), i = loc(I), nivel = [d, i].every((p) => Math.abs(p[1]) < 0.1 && Math.abs(p[2]) < 0.1), lados = d[0] < -0.13 && i[0] > 0.13;
    if (nivel && lados && entre > 0.44) k.abierta = true; if (k.abierta && nivel && lados && entre <= 0.42) { k.en = "manos"; k.dy = k.y - my; s.c.carga = 0.3; s.eventos.push("agarra"); } else if (!(nivel && lados)) k.abierta = false;
  } else if (!k && cerro && enOrigen) return s.acabar("falla", "Cerró las manos y todavía no había caja. Espera hasta que el sensor de la mesa la vea.");
  if (k?.en === "manos") {
    k.x = mx; k.z = mz; k.y = my + k.dy; k.g = giro; const base = k.y - 0.1, lejos = Math.hypot(k.x - DE[0], k.z - DE[1]), llega = Math.hypot(k.x - A[0], k.z - A[1]);
    if (base > MESA.alto + 0.05) k.alzada = true; if (lejos > 0.07 && !k.alzada) return s.acabar("falla", "La caja se trabó con la mesa. Primero levántala y después gira.");
    if (entre > 0.44) { s.c.carga = 0; k.en = "suelta"; if (llega < 0.13 && base < MESA.alto + 0.09) { s.lleva++; k.ok = true; k.y = MESA.alto + 0.1; k.t = 0; s.eventos.push("deja"); } else if (lejos < 0.13 && base < MESA.alto + 0.09) { k.en = "mesa"; k.y = MESA.alto + 0.1; k.alzada = false; } else return s.acabar("falla", llega < 0.13 ? "Soltó la caja desde muy alto. Bájala hasta la mesa y después abre las manos." : "Soltó la caja fuera de la mesa y se cayó."); }
  }
  if (k?.ok) { k.t += dt; if (k.t > 0.35) k.x += dt * 0.7; if (k.t > 1.3) nuevaCaja(s); }
  s.metas[0].v = `${s.lleva} de 3`; s.metas[0].ok = s.lleva >= 3;
}

/* El reto 5: llegan visitantes (saludar) y a ratos aplauden (hacer una venia) */
function visitas(s, dt) {
  const v = s.visita, alza = ["D", "I"].map((q) => alzada(s, q)); ["D", "I"].forEach((q, i) => mira(s.van[i], lateral(s, q), alza[i])); const ondas = Math.max(s.van[0].n, s.van[1].n), baja = s.pose.ti >= 115;
  if (baja) s.bajo = true; const venia = s.bajo && s.pose.ti < 97; if (venia) s.bajo = false;
  if (v) {
    v.t += dt; v.z = v.tipo === "ve" ? (v.t < 1.2 ? 2.4 - v.t * 1.33 : 0.8) : 2.4;
    s.sen.dis = v.tipo === "ve" ? Math.round((v.z - 0.1) * 100) : 200; s.sen.son = v.tipo === "oye" && v.t < 5 ? 1 : 0;
    if (!v.ok && v.tipo === "ve" && ondas >= 3 && v.t > 0.6) { v.ok = true; s.saludos++; s.eventos.push("bien"); } if (!v.ok && v.tipo === "oye" && venia) { v.ok = true; s.venias++; s.eventos.push("bien"); }
    if (v.ok) v.fuera = (v.fuera || 0) + dt; if (v.t > 9 && !v.ok) return s.acabar("falla", v.tipo === "ve" ? "Un visitante se quedó esperando el saludo y se fue." : "Aplaudieron y el robot no hizo la venia."); if (v.fuera > 0.9) { s.visita = null; s.sen.dis = 200; s.sen.son = 0; s.sale = s.t + 2.6 + s.azar() * 2.4; s.gracia = s.t + 2.2; s.van.forEach((q) => { q.n = 0; }); }
  } else {
    if (s.t < s.gracia) { s.van.forEach((q) => { q.n = 0; }); s.bajo = false; } else if (ondas >= 3) return s.acabar("falla", "Saludó y no había nadie. Que primero mire con el sensor de distancia."); else if (venia) return s.acabar("falla", "Hizo la venia y nadie aplaudía. Que primero oiga con el micrófono.");
    if (s.t >= s.sale && s.orden.length) { s.visita = { tipo: s.orden.shift(), t: 0, z: 2.4, quien: s.orden.length }; s.van.forEach((q) => { q.n = 0; }); s.bajo = false; s.eventos.push(s.visita.tipo === "oye" ? "aplauso" : "pasos"); }
  }
  s.metas[0].v = `${s.saludos} de 3`; s.metas[0].ok = s.saludos >= 3; s.metas[1].v = `${s.venias} de 2`; s.metas[1].ok = s.venias >= 2;
}

export const RETOS = [
  { id: "presente", n: "¡Presente!", que: "Que el robot levante la mano derecha más arriba que la cabeza, la deje ahí un segundo y la baje.", aprende: "Mueve el robot, guarda la posición y toca Repetir: hace lo que le enseñaste, en el mismo orden.",
    pista: "Son dos posiciones: una con la mano arriba y otra con la mano abajo. Entre las dos pon «esperar 1 segundo».", bloques: ["ir", "espera"], sen: [], limite: 60, metas: [["Mano derecha arriba, 1 segundo", "La mano derecha tiene que quedarse un segundo más arriba que la cabeza."], ["Bajar la mano", "Falta bajar la mano al final."]],
    inicia(s) { s.arriba = 0; }, paso(s, dt) { const y = s.c.donde("manoD").y, [a, b] = s.metas; if (y > s.c.donde("cabeza").y + 0.1) s.arriba += dt; else if (!a.ok) s.arriba = 0; a.v = `${Math.min(1, s.arriba).toFixed(1).replace(".", ",")} s`; if (s.arriba >= 0.95) a.ok = true; if (a.ok && y < s.c.donde("hombroD").y - 0.2) b.ok = true; } },
  { id: "saludo", n: "El saludo", que: "Que salude con una mano en alto: 8 movimientos de lado a lado, con 6 bloques como máximo.", aprende: "Un saludo son dos posiciones que se repiten. Con «repetir» no hace falta poner cada una muchas veces.",
    pista: "Guarda la mano en alto hacia un lado y después hacia el otro. Mete los dos bloques «ir a» dentro de «repetir 4 veces».", bloques: ["ir", "espera", "rep"], sen: [], limite: 60, metas: [["8 movimientos con la mano en alto", "Faltan movimientos de lado a lado con la mano más arriba que el hombro."], ["6 bloques como máximo", "Son demasiados bloques. Usa «repetir» para no poner lo mismo muchas veces."]],
    inicia(s) { s.van = [vaiven(), vaiven()]; const n = cuantos(s.prog); s.metas[1].ok = n <= 6; s.metas[1].v = `${n}`; }, paso(s) { ["D", "I"].forEach((q, i) => mira(s.van[i], lateral(s, q), alzada(s, q))); const n = Math.min(8, Math.max(s.van[0].n, s.van[1].n)); s.metas[0].v = `${n} de 8`; s.metas[0].ok = n >= 8; } },
  { id: "pie", n: "En un solo pie", que: "Que levante un pie, se quede 3 segundos en equilibrio y vuelva a pararse en los dos.", aprende: "El punto del piso muestra dónde cae el peso. Si sale de la marca de los pies, el robot se cae.",
    pista: "No levantes el pie de una vez. Primero lleva la cadera hacia un lado hasta que el peso quede sobre un pie, guarda, y recién ahí levanta el otro. Para bajar es al revés.", bloques: ["ir", "espera", "rep"], sen: [], limite: 60, metas: [["Un pie en el aire, 3 segundos", "El pie tiene que estar en el aire 3 segundos seguidos, a unos 5 centímetros del piso."], ["Volver a los dos pies, derecho", "Falta terminar parado en los dos pies y con el peso en la mitad."]],
    inicia(s) { s.aire = 0; }, paso(s, dt) { const [a, b] = s.metas; if (Math.max(s.c.alza.D, s.c.alza.I) > 0.045) s.aire += dt; else if (!a.ok) s.aire = 0; a.v = `${Math.min(3, s.aire).toFixed(1).replace(".", ",")} s`; if (s.aire >= 2.95) a.ok = true; if (a.ok && s.c.toca.D && s.c.toca.I && Math.abs(s.pose.clD - 90) < 4 && Math.abs(s.pose.clI - 90) < 4) b.ok = true; } },
  { id: "cajas", n: "Lleva las cajas", que: "Que pase 3 cajas de la mesa de su derecha a la de su izquierda. Las cajas no llegan siempre al mismo tiempo.", aprende: "El sensor de la mesa avisa cuando hay una caja. Se agarra con las dos manos, una a cada lado.",
    pista: "Seis posiciones: girado a la derecha con las manos abiertas a los lados de la caja, manos cerradas, caja arriba, girado a la izquierda, caja abajo y manos abiertas. Antes de cerrar: «esperar hasta que el sensor de la mesa ve una caja».", bloques: ["ir", "espera", "rep", "hasta"], sen: ["caj"], limite: 120, metas: [["Cajas en la mesa izquierda", "Todavía faltan cajas por pasar."]], escena: "mesas",
    inicia(s) { s.lleva = 0; nuevaCaja(s); }, paso: cajas, espera: 1 },
  { id: "recibe", n: "El que recibe", que: "Que salude con la mano cuando alguien se acerque y haga una venia cuando aplaudan. Si no pasa nada, que se quede quieto.", aprende: "Ahora el robot decide: mira sus sensores sin parar y escoge qué posiciones hacer.",
    pista: "Todo va dentro de «por siempre». Un «si el sensor de distancia marca menos de 100 cm» con el saludo adentro, y otro «si el micrófono oye aplausos» con la venia: cintura adelante y otra vez derecho.", bloques: ["ir", "espera", "rep", "siempre", "si", "hasta"], sen: ["dis", "son"], limite: 120, metas: [["Saludar a cada visitante", "Faltan visitantes por saludar. El programa tiene que seguir mirando siempre."], ["Venia cuando aplauden", "Faltan venias. El programa tiene que seguir oyendo siempre."]], escena: "visitas",
    inicia(s) { s.van = [vaiven(), vaiven()]; s.saludos = 0; s.venias = 0; s.sale = 1.5; s.gracia = 0; s.orden = ["ve", "oye", "ve", "oye", "ve"]; for (let i = 4; i > 0; i--) { const j = Math.floor(s.azar() * (i + 1)); [s.orden[i], s.orden[j]] = [s.orden[j], s.orden[i]]; } }, paso: visitas, espera: 12 },
  { id: "libre", n: "Modo libre", que: "Inventa lo que quieras: un baile, una rutina de gimnasia, una caminata.", aprende: "Tienes todos los bloques. Con los botones de la escena te acercas al robot o aplaudes.", pista: "Para que camine: peso a un lado, adelanta el otro pie, bájalo, pasa el peso a ese pie y repite con el otro.", bloques: ["ir", "espera", "rep", "siempre", "si", "hasta"], sen: ["dis", "son"], escena: "libre" },
];
export const retoDe = (id) => RETOS.find((r) => r.id === id); export const ALTO = L;
