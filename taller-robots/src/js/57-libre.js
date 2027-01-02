"use strict";
/* Robot libre: el estudiante parte de un chasis vacío, le pone las partes que cree necesarias y lo programa entero.
   La pista se arma con tramos de una letra. Una prueba de práctica tiene un tramo; un problema junta hasta tres: «ML» es un laberinto y después una línea.
   Así el profesor puede dictar cualquier problema con sus letras y un número de sorteo. Centímetros, gramos y grados. */

/* ---------- Partes. Cada puesto lleva una; los sensores ocupan un puesto cada uno ---------- */
const FORMAS_L = { redondo: "Redondo", recto: "Rectangular", flecha: "Flecha", hexa: "Hexágono", gota: "Gota", mariposa: "Mariposa" };
/* L: del centro al borde de adelante; r: lo que ocupa al chocar; via: entre ruedas */
const TAMANOS_L = {
  chico: { n: "Chico", L: 8, r: 7, via: 11.6, masa: 260, cabe: 3, que: "Lleva 3 sensores. Pesa poco y gira rápido." },
  mediano: { n: "Mediano", L: 10.4, r: 9, via: 14.4, masa: 420, cabe: 5, que: "Lleva 5 sensores." },
  grande: { n: "Grande", L: 13, r: 11, via: 18, masa: 640, cabe: 7, que: "Lleva 7 sensores, pero pesa más, gira lento y pasa justo por un laberinto." },
};
/* v: velocidad · pie: cuánto avanza en las piedras · sube: cuánto avanza en la subida */
const RUEDAS_L = {
  lisas: { n: "Llantas lisas", v: 1.15, masa: 100, pie: 0, sube: 0.45, hace: "Son delgadas y corren mucho en piso liso.", malo: "En las piedras patinan y en una subida pierden fuerza." },
  gruesas: { n: "Llantas todoterreno", v: 1, masa: 200, pie: 0.6, sube: 0.85, hace: "Sus tacos agarran en piedras y subidas, y casi no pierden velocidad en piso liso.", malo: "Pesan el doble que las lisas." },
  orugas: { n: "Orugas", v: 0.75, masa: 380, pie: 1, sube: 1, hace: "Apoyan toda la banda en el piso: no pierden nada en piedras ni en subidas.", malo: "Son lentas y pesadas." },
  omni: { n: "Ruedas mecanum", v: 0.85, masa: 260, pie: 0, sube: 0.45, hace: "Tienen rodillos inclinados: el robot también puede ir de lado sin girar.", malo: "En las piedras los rodillos patinan." },
  patas: { n: "Patas", v: 0.55, masa: 300, pie: 0.9, sube: 0.9, hace: "Cuatro patas que caminan. Pisan entre las piedras y suben bien.", malo: "Son lo más lento de todo." },
};
/* v: a cuánto llega sin peso · f: gramos con los que ya no se mueve */
const MOTORES_L = {
  rapidos: { n: "Motores rápidos", v: 112, f: 2300, masa: 90, hace: "Dan muchas vueltas por minuto. Son para correr.", malo: "Tienen poca fuerza: con carga pesada casi no se mueven." },
  medios: { n: "Motores normales", v: 66, f: 3600, masa: 110, hace: "Equilibran fuerza y velocidad.", malo: "No son los mejores ni para correr ni para cargar." },
  fuertes: { n: "Motores con reducción", v: 42, f: 9000, masa: 170, hace: "Sus engranajes cambian velocidad por fuerza. Casi no sienten la carga.", malo: "Son lentos." },
};
const COSAS_L = { cubo: { n: "cubo", r: 3.1, masa: 100 }, lata: { n: "lata", r: 3.2, masa: 120 }, pelota: { n: "pelota", r: 3, masa: 60 }, caja: { n: "caja grande", r: 4.6, masa: 900 } };
const FRENTES_L = {
  pinza: { n: "Pinza", masa: 140, serv: ["pinza"], toma: ["cubo", "lata", "pelota"], hace: "Dos dedos que mueve un servo. Al pasar de 60 grados agarra y al bajar de 30 suelta.", malo: "No abre tanto como para una caja grande." },
  garra: { n: "Garra grande", masa: 260, serv: ["pinza"], toma: ["caja", "cubo"], hace: "Abre el doble que la pinza y abraza cajas grandes. Se mueve con un servo.", malo: "Las latas y las pelotas se le resbalan." },
  eleva: { n: "Pinza con elevador", masa: 380, serv: ["pinza", "elevador"], toma: ["cubo", "lata", "pelota"], hace: "Es una pinza que sube por una torre. El servo elevador va de 0, en el piso, a 90 en el piso 1 y 180 en el piso 2.", malo: "Pesa casi el triple que la pinza sola." },
  ventosa: { n: "Ventosa", masa: 180, pone: ["ventosa"], toma: ["caja", "cubo"], hace: "Una bomba saca el aire y se pega a caras planas. Se enciende para agarrar y se apaga para soltar.", malo: "En cosas redondas se escapa el aire." },
  iman: { n: "Electroimán", masa: 160, pone: ["iman"], toma: ["lata"], hace: "Encendido atrae el metal y apagado lo suelta. No necesita apuntar tan bien.", malo: "Solo agarra latas: ni cartón, ni plástico, ni caucho." },
  rodillo: { n: "Rodillo recogedor", masa: 300, motor: ["rodillo"], cabe: 3, toma: ["cubo", "lata", "pelota"], hace: "Un rodillo mete las cosas a una caja donde caben 3. Con fuerza positiva recoge y con negativa bota de una en una, empezando por la última.", malo: "La caja grande no entra, y no puedes elegir en qué orden salen." },
};
/* sen: lo que se puede leer con esa parte */
const SENSORES_L = {
  linea: { n: "Infrarrojos abajo", masa: 20, sen: ["li", "lc", "ld"], hace: "Son tres y miran el piso. El negro no devuelve la luz y da ALTA; el blanco sí y da BAJA.", malo: "De paredes y cosas no se enteran." },
  frente: { n: "Ultrasónico adelante", masa: 20, sen: ["df"], hace: "Mide a cuántos centímetros está lo que hay adelante. Si no hay nada, da 200.", malo: "No sabe qué es lo que tiene adelante, solo a qué distancia está." },
  lados: { n: "Ultrasónicos a los lados", masa: 30, sen: ["di", "dd"], hace: "Uno mira a la izquierda y otro a la derecha. Sirven para ir entre paredes y para saber si hay un pasillo.", malo: "No ven lo que viene de frente." },
  color: { n: "Sensor de color", masa: 20, sen: ["co"], hace: "Dice de qué color es lo que está justo en la mano del robot: 0 nada, 1 rojo, 2 verde, 3 azul.", malo: "Solo funciona de muy cerca y no distingue formas." },
  camara: { n: "Cámara de formas", masa: 40, sen: ["fo"], hace: "Es una cámara en blanco y negro que reconoce lo que tiene adelante hasta 45 centímetros: 0 nada, 1 cubo, 2 lata, 3 pelota, 4 caja.", malo: "Como ve en blanco y negro, no sabe de colores." },
  giro: { n: "Giroscopio", masa: 10, sen: ["ru"], hace: "Dice cuántos grados ha girado el robot desde la salida: positivo a la izquierda, negativo a la derecha.", malo: "Se desvía un poquito con el tiempo." },
  vueltas: { n: "Contador de vueltas", masa: 10, sen: ["av"], hace: "Cuenta las vueltas de las ruedas y dice cuántos centímetros avanzó desde la salida.", malo: "Si las ruedas patinan, cuenta de más." },
};
const PUESTOS_L = [["ruedas", "Cómo se mueve", RUEDAS_L], ["motor", "Motores", MOTORES_L], ["frente", "Mano (efector final)", FRENTES_L]];
const deL = (T, v, d) => (typeof v === "string" && Object.hasOwn(T, v) ? v : d);
function limpiaArm(a) {
  a = a && typeof a === "object" ? a : {}; const tam = deL(TAMANOS_L, a.tam, "mediano"), S = Array.isArray(a.sens) ? a.sens : [];
  return { forma: deL(FORMAS_L, a.forma, "redondo"), tam, ruedas: deL(RUEDAS_L, a.ruedas, ""), motor: deL(MOTORES_L, a.motor, ""), frente: deL(FRENTES_L, a.frente, ""), sens: Object.keys(SENSORES_L).filter((k) => S.includes(k)).slice(0, TAMANOS_L[tam].cabe) };
}
const BASE_L = 330; /* batería, Arduino y driver */
const masaL = (a) => TAMANOS_L[a.tam].masa + BASE_L + (a.ruedas ? RUEDAS_L[a.ruedas].masa : 0) + (a.motor ? MOTORES_L[a.motor].masa : 0) + (a.frente ? FRENTES_L[a.frente].masa : 0) + a.sens.reduce((s, k) => s + SENSORES_L[k].masa, 0);
/* Centímetros por segundo a toda potencia en piso liso */
const veloL = (a, carga = 0) => { if (!a.ruedas || !a.motor) return 0; const M = MOTORES_L[a.motor], q = 1 - (masaL(a) + carga) / M.f; return q < 0.1 ? 0 : M.v * RUEDAS_L[a.ruedas].v * q; };
/* La definición del robot que usan los bloques, el código Arduino y la pantalla */
function defL(arm) {
  const a = limpiaArm(arm), F = a.frente ? FRENTES_L[a.frente] : {}, motor = [...(F.motor || []), ...(a.ruedas === "omni" && a.motor ? ["lado"] : [])];
  return { nombre: "Robot libre", bajo: true, lib: true, que: "Tú eliges sus partes.", sen: a.sens.flatMap((k) => SENSORES_L[k].sen), serv: F.serv, pone: F.pone, motor: motor.length ? motor : undefined, partes: [], arm: a };
}
ROBOTS_C.libre = { nombre: "Robot libre", bajo: true, lib: true, que: "Tú eliges sus partes.", sen: [], partes: [] };
const robotDe = (prog) => (prog && prog.rob === "libre" ? defL(prog.arm) : ROBOTS_C[prog.rob]);

/* ---------- Sensores y actuadores. Usa un Arduino Mega: tiene pines de sobra para cualquier combinación ---------- */
const I2C_L = "pines 20 y 21", FORMA_NOM = [[0, "nada"], [1, "cubo"], [2, "lata"], [3, "pelota"], [4, "caja"]];
const lineaL = (n, pin, y) => ({ n, dig: true, y, parte: "linea", pines: "pin " + pin, entra: [pin], cod: `digitalRead(${pin})` });
Object.assign(SEN_O, {
  li: lineaL("línea izquierda", 22, 2.2), lc: lineaL("línea centro", 23, 0), ld: lineaL("línea derecha", 24, -2.2),
  df: { n: "distancia adelante", parte: "frente", ...SONAR_A("distancia", 26, 27, "hasta lo que está adelante") }, di: { n: "distancia izquierda", parte: "lados", ...SONAR_A("distanciaIzq", 28, 29, "a la izquierda") }, dd: { n: "distancia derecha", parte: "lados", ...SONAR_A("distanciaDer", 30, 31, "a la derecha") },
  co: { n: "el color es", parte: "color", pines: I2C_L, us: 2800, op: "==", def: 1, nom: VE_CAM, fn: "leerColor", inc: ["#include <Wire.h>", "#include <Adafruit_TCS34725.h>"], glob: ["Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_2_4MS, TCS34725_GAIN_16X);"], ini: ["tcs.begin();"], func: ["// Color de lo que está en la mano: 0 nada, 1 rojo, 2 verde, 3 azul\nint leerColor() {\n  uint16_t r, g, b, c;\n  tcs.getRawData(&r, &g, &b, &c);\n  if (c < 60) return 0;\n  if (r > g && r > b) return 1;\n  return g > b ? 2 : 3;\n}"] },
  fo: { n: "la forma es", parte: "camara", pines: I2C_L, us: 3000, op: "==", def: 1, nom: FORMA_NOM, fn: "leerForma", inc: ["#include <Wire.h>", "#include <HUSKYLENS.h>"], glob: ["HUSKYLENS huskylens;"], ini: ["Wire.begin();", "huskylens.begin(Wire);"], func: ["// Lo que reconoce la cámara: 0 nada, 1 cubo, 2 lata, 3 pelota, 4 caja\nint leerForma() {\n  if (!huskylens.request() || !huskylens.available()) return 0;\n  return huskylens.read().ID;\n}"] },
  ru: { ...SEN_O.rum, parte: "giro", pines: I2C_L }, av: { ...SEN_O.avz, parte: "vueltas", def: 30 },
});
Object.assign(SERV_O, { pinza: { n: "pinza", pin: 9, ini: 0, parte: "frente" }, elevador: { n: "elevador", pin: 10, ini: 0, parte: "frente" } });
Object.assign(PONE_O, { iman: { n: "electroimán", pin: 40, parte: "frente" }, ventosa: { n: "ventosa", pin: 41, parte: "frente" } });
Object.assign(MOT_O, { rodillo: { n: "rodillo", pwm: 8, dir: 43, parte: "frente", mas: "Positivo recoge, negativo bota" }, lado: { n: "de lado", pwm: 7, dir: 42, parte: "ruedas", mas: "Positivo a la izquierda, negativo a la derecha" } });

/* ---------- Tramos ---------- */
/* w: largo · da: cuántos logros tiene · t: segundos que suma */
const TRAMOS_L = {
  L: { n: "Seguir la línea", w: 170, da: 3, t: 50, que: "Sigue la línea hasta el otro lado.", cuento: "sigue la línea con sus curvas" },
  M: { n: "Laberinto", w: 150, da: 3, t: 120, que: "Encuentra la salida sin chocar con las paredes.", cuento: "encuentra la salida del laberinto" },
  R: { n: "Carrera", w: 230, da: 3, t: 50, que: "Corre entre las dos paredes sin tocarlas. No hay línea.", cuento: "corre entre las dos paredes sin tocarlas" },
  O: { n: "Obstáculos", w: 190, da: 3, t: 70, que: "Hay tres bloques sobre la línea. Rodéalos sin tocarlos y regresa a la línea.", cuento: "rodea los tres bloques que tapan la línea" },
  P: { n: "Terreno difícil", w: 130, da: 2, t: 50, que: "Cruza un piso de piedras y una loma.", cuento: "cruza las piedras y la loma" },
  T: { n: "Cajas pesadas", w: 150, da: 3, t: 150, que: "Lleva las tres cajas grandes a la bodega. Cada una pesa casi un kilo.", cuento: "lleva las tres cajas grandes a la bodega" },
  C: { n: "Ordenar por color", w: 150, da: 3, t: 150, que: "Lleva cada cubo a la zona de su color.", cuento: "lleva cada cubo a la zona de su color" },
  F: { n: "Ordenar por forma", w: 150, da: 3, t: 150, que: "Lleva cada cosa a la zona de su forma: cubos, latas y pelotas.", cuento: "lleva cada cosa a la zona de su forma" },
  E: { n: "Repisa", w: 150, da: 3, t: 150, que: "Sube cada lata a la repisa: las verdes al piso 1 y las azules al piso 2.", cuento: "sube las latas verdes al piso 1 de la repisa y las azules al piso 2" },
};
const ALTO_L = 150, PAD_L = 36, TOPE_TRAMOS = 3, COL_L = [27, 59, 91, 123], YC_L = 48, YM_L = 39, CEL_L = 30; /* COL_L: columnas de la bodega; YC_L: dónde están las cosas y las zonas; YM_L: dónde está la marca que avisa que la mano llegó */
const BODEGA_L = "TCFE", largoL = (m) => [...m].reduce((s, k) => s + TRAMOS_L[k].w, 0) + PAD_L * (m[0] === "M" ? 1 : 2) /* si comienza con laberinto, el robot ya está adentro */, tiempoL = (m) => [...m].reduce((s, k) => s + TRAMOS_L[k].t, 20);
const mayL = (t) => t[0].toUpperCase() + t.slice(1), juntaL = (L) => (L.length < 2 ? L[0] : L.slice(0, -1).join(", luego ") + " y al final " + L.at(-1));
const metaL = (m) => `${mayL(juntaL([...m].map((k) => TRAMOS_L[k].cuento)))}. Termina en la meta de cuadros.`;
const pruebaL = (id, nombre, m, o) => ({ id, nombre, bajo: true, lib: true, robots: ["libre"], filas: [-36, 36], mods: m, mesa: [largoL(m), ALTO_L], tiempo: tiempoL(m), meta: metaL(m), pista: "", ...o });
PRUEBAS_C.push(
  pruebaL("l_linea", "Sigue la línea", "L", { pista: "Los infrarrojos de abajo ven la línea. Si la izquierda ve negro, la línea se va a la izquierda: frena la rueda izquierda." }),
  pruebaL("l_laberinto", "Sal del laberinto", "M", { pista: "Tu robot empieza adentro, cada vez en otro lugar. Un truco que siempre funciona aquí: toca la pared derecha con la imaginación y no la sueltes. Si a la derecha hay espacio, gira a la derecha; si no, sigue recto; si adelante hay pared, gira a la izquierda. Cada casilla mide 30 centímetros." }),
  pruebaL("l_carrera", "Carrera entre paredes", "R", { pista: "Resta las dos distancias: si a la izquierda hay más espacio que a la derecha, corrige hacia la izquierda. Mientras más grande la resta, más corrige." }),
  pruebaL("l_obstaculos", "Obstáculos en el camino", "O", { pista: "Sigue la línea hasta que la distancia adelante sea menor que 10. Ahí sale, pasa por un lado del bloque y vuelve a buscar la línea." }),
  pruebaL("l_terreno", "Terreno difícil", "P", { pista: "Aquí el programa es corto. Lo que importa es con qué se mueve tu robot y cuánta fuerza tiene." }),
  pruebaL("l_carga", "Cajas pesadas", "T", { pista: "Cuando los dos infrarrojos ven negro llegaste a un cruce. En la marca del final de cada rama, la mano queda justo sobre la caja. Compara cuánto corre tu robot vacío y cuánto con la caja." }),
  pruebaL("l_colores", "Ordena por color", "C", { pista: "Guarda el color en una variable antes de moverte. Cuenta los cruces con otra variable para saber en qué columna estás." }),
  pruebaL("l_formas", "Ordena por forma", "F", { pista: "Se parece a ordenar por color. ¿Qué sensor distingue un cubo de una pelota? ¿Y qué mano sirve para las tres formas?" }),
  pruebaL("l_repisa", "A la repisa", "E", { pista: "Primero agarra, después sube el elevador, y recién ahí acércate a la repisa. Suelta y baja antes de ir por la siguiente." }),
  pruebaL("x_ML", "Fuera de la mina", "ML", { cuento: "Tu robot quedó encerrado en una mina. Tiene que encontrar la salida y volver al taller siguiendo la línea." }),
  pruebaL("x_LC", "La farmacia", "LC", { cuento: "Los remedios llegaron mezclados. Tu robot sigue la línea hasta la farmacia y pone cada caja con las de su color." }),
  pruebaL("x_OF", "Centro de reciclaje", "OF", { cuento: "El camino al centro de reciclaje está tapado con bloques. Pásalos y separa lo que encuentres según su forma." }),
  pruebaL("x_PT", "Entrega en el páramo", "PT", { cuento: "Un pueblo del páramo espera tres cajas pesadas. El camino tiene piedras y una loma." }),
  pruebaL("x_RE", "Correo urgente", "RE", { cuento: "El pasillo es largo y no tiene línea. Cruza rápido y sube cada lata a su piso de la repisa." }),
  pruebaL("x_MPC", "La gran misión", "MPC", { cuento: "Sal del laberinto, cruza el terreno difícil y ordena los cubos. Un solo robot tiene que hacer todo." }),
);
/* Un problema del profesor: «x_» y sus letras. Se crea la primera vez que alguien lo pide */
const PROBLEMAS_L = new Map(), LETRAS_L = new RegExp(`^x_[${Object.keys(TRAMOS_L).join("")}]{1,${TOPE_TRAMOS}}$`);
/* Ninguna mano carga cajas grandes y además pelotas o latas: esos tramos no van juntos */
const noVaL = (m) => m.includes("T") && /[FE]/.test(m);
function problemaL(id) { if (typeof id === "string" && /^[md]_/.test(id)) return pruebaXLab(id); if (typeof id !== "string" || !LETRAS_L.test(id) || noVaL(id.slice(2))) return undefined; let p = PROBLEMAS_L.get(id); if (!p) { p = pruebaL(id, "Problema " + id.slice(2), id.slice(2), { profe: true }); PROBLEMAS_L.set(id, p); } return p; }
/* «MLC-17», «mlc 17» o solo «MLC» → { id, num } */
function leeProblema(t) { const lab = leeCodigoLab(t); if (lab) return lab; const m = String(t ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").match(/^([A-Z]+)(\d{0,3})$/), id = m && "x_" + m[1]; return m && problemaL(id) ? { id, num: Math.max(1, Math.min(999, +m[2] || 1)) } : null; }
const codigoProblema = (id, num) => pruebaC(id).lab ? codigoLab(pruebaC(id), num) : `${id.slice(2)}-${num}`;

/* ---------- El mundo de una prueba ---------- */
const suave = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/* Laberinto de 5 × 5 sin vueltas cerradas: así la mano derecha siempre encuentra la salida */
function laberintoL(al, baraja, dentro) {
  const N = 5, pas = new Set(), k = (a, b) => (a < b ? a * 25 + b : b * 25 + a), visto = new Set([10]), pila = [10], vec = (c) => { const x = c % N, y = (c - x) / N, R = []; if (x) R.push(c - 1); if (x < N - 1) R.push(c + 1); if (y) R.push(c - N); if (y < N - 1) R.push(c + N); return R; };
  while (pila.length) { const c = pila.at(-1), L = baraja(vec(c).filter((v) => !visto.has(v))); if (!L.length) { pila.pop(); continue; } visto.add(L[0]); pas.add(k(c, L[0])); pila.push(L[0]); }
  const dist = Array(25).fill(-1), cola = [14]; dist[14] = 1; for (const c of cola) for (const v of vec(c)) if (dist[v] < 0 && pas.has(k(c, v))) { dist[v] = dist[c] + 1; cola.push(v); } const ini = dentro ? cola.at(-1 - al(3)) : 10; /* adentro: una de las tres casillas más lejanas de la salida */
  const muros = [], X = (i) => i * CEL_L, Y = (j) => j * CEL_L - ALTO_L / 2; for (let c = 0; c < 25; c++) { const x = c % N, y = (c - x) / N; if (x < N - 1 && !pas.has(k(c, c + 1))) muros.push([X(x + 1), Y(y), X(x + 1), Y(y + 1)]); if (y < N - 1 && !pas.has(k(c, c + N))) muros.push([X(x), Y(y + 1), X(x + 1), Y(y + 1)]); }
  for (const x of [0, 150]) if (x || !dentro) muros.push([x, -75, x, -15], [x, 15, x, 75]); else muros.push([0, -75, 0, 75]); return { muros, dist, ini };
}
function sorteoL(id, al, baraja) {
  const mods = pruebaC(id).mods, S = { cosas: [], zonas: [], muros: [], bloques: [], piedras: [], lomas: [], tramos: [], rectas: [], franjas: [], total: 1 }, W = largoL(mods); const dentro = mods[0] === "M"; let x0 = (dentro ? 0 : PAD_L) - W / 2;
  S.x0 = x0; S.H = ALTO_L; S.ini = { x: x0 - 18, y: 0 }; if (!dentro) { S.rectas.push([-W / 2 + 6, 0, x0, 0]); S.franjas.push([x0, 0, 1.8, 9]); }
  for (const k of mods) {
    const T = TRAMOS_L[k], t = { k, x0, x1: x0 + T.w, ya: 0 }, cosa = (forma, x, y, o) => { const q = { forma, x, y, z: 0, col: 0, e: "piso", tramo: t, ...o }; S.cosas.push(q); return q; }; S.total += T.da; S.tramos.push(t); if (mods !== "M") S.franjas.push([t.x1, 0, 1.8, 9]);
    if (k === "L") { const A = (al(2) ? 1 : -1) * (24 + al(11)), n = 1 + al(7) / 10, f = al(10) / 10, h = (x) => A * suave(x / 36) * suave((T.w - x) / 36) * Math.sin(((x - 36) / 98) * Math.PI * n + f); t.y = h; t.dy = (x) => (h(x + 0.05) - h(x - 0.05)) / 0.1; }
    if (k === "R") { const A = (al(2) ? 1 : -1) * (18 + al(12)), n = 1.6 + al(8) / 10, h = (x) => A * suave((x - 6) / 50) * suave((T.w - 6 - x) / 50) * Math.sin(((x - 40) / 150) * Math.PI * n + 0.4), d = (x) => (h(x + 0.05) - h(x - 0.05)) / 0.1; t.y = h; for (const s of [1, -1]) { let a = null; for (let i = 0; i <= 28; i++) { const x = (i / 28) * T.w, m = d(x), l = Math.hypot(1, m), b = [x0 + x - (s * 17 * m) / l, h(x) + (s * 17) / l]; if (a) S.muros.push([...a, ...b]); a = b; } } }
    if (k === "M") { const den = dentro && t.x0 === S.x0, L = laberintoL(al, baraja, den); for (const [a, b, c, d] of L.muros) S.muros.push([x0 + a, b, x0 + c, d]); Object.assign(t, { dist: L.dist, ini: L.ini, N: 5, F: 5 }); if (den) S.ini = { x: x0 + ((L.ini % 5) + 0.5) * CEL_L, y: (Math.floor(L.ini / 5) - 2) * CEL_L }; else t.puerta = [x0, -15, x0, 15]; /* se cierra detrás del robot: así nadie sale por donde entró */ }
    if (k === "O") { S.rectas.push([x0, 0, t.x1, 0]); t.bloques = [40, 95, 150].map((x) => ({ x: x0 + x + al(11) - 5, y: 0, w: 6, h: 6 + al(3), tramo: t })); S.bloques.push(...t.bloques); }
    if (k === "P") { S.rectas.push([x0, 0, t.x1, 0]); const antes = al(2), a = 34 + al(5), b = 24 + al(4), pie = { x0: x0 + (antes ? 12 : T.w - 12 - a), w: a }, lo = { x: x0 + (antes ? T.w - 14 - b : 14 + b), w: b, h: 7 + al(4) }; pie.x1 = pie.x0 + pie.w; S.piedras.push(pie); S.lomas.push(lo); t.hitos = antes ? [pie.x1 + 6, lo.x + lo.w + 4] : [lo.x + lo.w + 4, pie.x1 + 6]; }
    if (BODEGA_L.includes(k)) {
      const X = COL_L.map((x) => x0 + x), no = al(4), C = X.filter((_, i) => i !== no), v = [1, 2, 3].map(() => 1 + al(3)); if (new Set(v).size === 1) v[al(3)] = (v[0] % 3) + 1; S.rectas.push([x0, 0, t.x1, 0]);
      for (const x of X) { S.rectas.push([x, 0, x, YM_L]); S.franjas.push([x, 0, 1.3, 7], [x, YM_L, 7, 1.3]); }
      const Z = k === "T" || k === "E" ? [[X[3], 0]] : [[X[1], 1], [X[2], 2], [X[3], 3]]; for (const [x, c] of Z) { S.rectas.push([x, 0, x, -YM_L]); S.franjas.push([x, -YM_L, 7, 1.3]); S.zonas.push({ x, y: -YC_L, a: -Math.PI / 2, hay: [], tramo: t, tipo: k, ...(k === "C" ? { col: c } : k === "F" ? { forma: ["", "cubo", "lata", "pelota"][c] } : {}) }); }
      C.forEach((x, i) => { if (k === "T") cosa("caja", x, YC_L); else if (k === "C") cosa("cubo", x, YC_L, { col: v[i] }); else if (k === "F") cosa(["", "cubo", "lata", "pelota"][v[i]], x, YC_L, { col: 1 + al(3) }); else cosa("lata", x, YC_L, { col: 2 + ((v[i] + i) % 2) }); });
    }
    x0 = t.x1;
  }
  S.meta = x0; const w = W / 2, h = ALTO_L / 2; S.muros.push([-w, -h, w, -h], [w, -h, w, h], [w, h, -w, h], [-w, h, -w, -h]); return S;
}

/* ---------- El robot en la pista ---------- */
class Libre extends Obrero {
  constructor(r, id, num) {
    super(r, id, num); const S = sorteoO(id, num), a = limpiaArm(r.prog.arm), T = TAMANOS_L[a.tam]; this.R = defL(a); this.arm = a; this.S = S; this.T = T;
    Object.assign(this, { cosas: S.cosas, zonas: S.zonas, lomas: S.lomas, total: S.total, tiene: new Set([...a.sens, ...["ruedas", "motor", "frente"].filter((k) => a[k])]), x: S.ini.x, y: S.ini.y, a: 0, vl: 0, mot: {}, on: {}, cm: 0, deriva: ((num * 7) % 5 - 2) * 0.012, patina: 1 + ((num * 11) % 7 - 3) * 0.003, toca: 0, choque: -9, pega: 0, alto: 0, abre: 1, rod: 0, masa: masaL(a), mano: T.L + 8, tr: 0 }); this.lleva = [];
    this.ang = {}; this.meta = {}; for (const s of this.R.serv || []) this.ang[s] = this.meta[s] = SERV_O[s].ini; for (const s of this.R.motor || []) this.mot[s] = 0; for (const s of this.R.pone || []) this.on[s] = 0;
    /* paredes y bloques en segmentos, separados por franjas de 30 cm para no revisar toda la pista en cada paso */
    const B = S.bloques.flatMap((b) => { const x = b.x - b.w, X = b.x + b.w, y = b.y - b.h, Y = b.y + b.h; return [[x, y, X, y, b], [X, y, X, Y, b], [X, Y, x, Y, b], [x, Y, x, y, b]]; }), M = [...S.muros, ...B], W = this.p.mesa[0] / 2; this.muros = M; this.cerca = Array.from({ length: Math.ceil((W * 2) / 30) + 1 }, (_, i) => { const p = i * 30 - W - 16, q = p + 62; return M.filter((m) => Math.min(m[0], m[2]) < q && Math.max(m[0], m[2]) > p); }); this.W = W;
  }
  get carga() { return this.lleva.reduce((s, q) => s + COSAS_L[q.forma].masa, 0); }
  tramoEn(x) { return this.S.tramos.find((t) => x >= t.x0 && x < t.x1); }
  negro(x, y) {
    const S = this.S; for (const f of S.franjas) if (Math.abs(x - f[0]) < f[2] && Math.abs(y - f[1]) < f[3]) return 1; for (const [a, b, c, d] of S.rectas) if (a === c ? Math.abs(x - a) < 1 && y > Math.min(b, d) && y < Math.max(b, d) : Math.abs(y - b) < 1 && x > a && x < c) return 1;
    const t = this.tramoEn(x); if (t && t.k === "L") { const u = x - t.x0; return Math.abs(y - t.y(u)) < Math.hypot(1, t.dy(u)) ? 1 : 0; } return 0;
  }
  /* Primer cuerpo que ve un sensor puesto a «u0» del centro y a «resta» del borde. Mide desde adentro del robot: pegado a una pared no la atraviesa */
  eco(u0, resta, g) {
    const [x, y] = this.punto(u0), a = this.a + g, dx = Math.cos(a), dy = Math.sin(a); let d = rayo(this.muros, x, y, a, 200);
    for (const q of this.cosas) { if (q.e !== "piso" && q.e !== "tumbada") continue; const u = (q.x - x) * dx + (q.y - y) * dy, v = Math.abs((q.y - y) * dx - (q.x - x) * dy), r = COSAS_L[q.forma].r; if (u > 0 && v < r + u * 0.05) d = Math.min(d, u - r); } d -= resta; return d >= 150 ? 200 : Math.max(2, Math.floor(d));
  }
  /* Lo que está en la mano, sin agarrarlo todavía */
  enMano(m = 1) { return this.cosas.find((q) => { if (q.e !== "piso") return false; const [u, v] = this.desde(q); return Math.abs(u - this.mano) < 4.5 * m && Math.abs(v) < 3.6 * m; }); }
  sen(s) {
    const q = SEN_O[s], T = this.T; if (!this.arm.sens.includes(q.parte)) return q.cm ? 200 : 0; if (q.dig) return this.negro(...this.punto(T.L - 1, q.y));
    if (s === "df") return this.eco(0, T.L, 0); if (s === "di") return this.eco(T.r - 2, T.r - 2, Math.PI / 2); if (s === "dd") return this.eco(T.r - 2, T.r - 2, -Math.PI / 2);
    if (s === "co") { const c = this.lleva.at(-1) || this.enMano(1.3); return c ? c.col : 0; }
    if (s === "fo") { let m = this.lleva.at(-1), d = 45; if (!m) for (const c of this.cosas) if (c.e === "piso") { const [u, v] = this.desde(c), l = Math.hypot(u - T.L, v); if (u > T.L && l < d && Math.abs(v) < 4 + u * 0.3) { d = l; m = c; } } return m ? ["", "cubo", "lata", "pelota", "caja"].indexOf(m.forma) : 0; }
    if (s === "ru") return Math.round(this.a / G_A + this.deriva * this.t); return Math.round(this.cm * this.patina);
  }
  falta(p) { if (this.tiene.has(p)) return false; this.nota = "El programa mueve una parte que tu robot no tiene. Ponla en «Armar»."; return true; }
  pideServo(s, n) { if (!(s in this.ang)) return void this.falta("no"); this.meta[s] = Math.max(0, Math.min(180, n)); }
  pone(s, v) { if (!(s in this.on)) return void this.falta("no"); v = v ? 1 : 0; if (v !== this.on[s]) { this.on[s] = v; if (v) this.agarraL(s === "iman" ? 1.5 : 1.1); else this.dejaL(); } }
  motor(s, n) { if (!(s in this.mot)) return void this.falta("no"); this.mot[s] = lim(n, 255); }
  /* Intenta agarrar lo que tiene en la mano */
  agarraL(m = 1) {
    const F = FRENTES_L[this.arm.frente], q = this.enMano(m); if (this.lleva.length >= (F.cabe || 1)) return; if (this.alto > 1) { this.nota = `${F.n}: se cerró arriba. Baja el elevador para agarrar algo del piso.`; return; } if (!q) { if (!F.cabe) this.nota = `${F.n}: ahí no había nada que agarrar.`; return; }
    const n = COSAS_L[q.forma].n; if (!F.toma.includes(q.forma)) { this.nota = `${F.n} no puede con esto: una ${n}.`.replace("una cubo", "un cubo"); return; } q.e = "va"; this.lleva.push(q); this.nota = `Agarró ${q.forma === "cubo" ? "un" : "una"} ${n}.`; return true;
  }
  dejaL() {
    const q = this.lleva.pop(); if (!q) return; const [x, y] = this.punto(this.mano), z = this.zonas.find((k) => Math.abs(k.x - x) < 11 && Math.abs(k.y - y) < 10), piso = this.alto < 3 ? 0 : this.alto < 18 ? 1 : 2; Object.assign(q, { x, y, z: 0, a: this.a }); const cae = (t) => { q.e = "tumbada"; this.error(t); };
    if (Math.abs(this.v) > 9) return cae("Soltó la carga en movimiento y se cayó."); if (!z) { if (piso) return cae("Soltó la carga en el aire y se cayó."); q.e = "piso"; this.nota = "Dejó la carga en el piso, fuera de las zonas."; return; }
    if (z.tipo !== "E" && piso) return cae("Soltó la carga desde muy alto y se cayó."); if (z.tipo === "E" && !piso) return cae("La dejó al pie de la repisa: faltó subir el elevador."); if (z.tipo === "E" && Math.abs(this.alto - ALTO_C[piso]) > 2.5) return cae("El elevador todavía no llegaba al piso de la repisa.");
    const n = z.hay.filter((k) => k === piso).length; z.hay.push(piso); q.x = z.x + (n % 3 - 1) * (z.tipo === "T" ? 0 : 7.4); q.y = z.y; q.a = 0; q.z = piso ? ALTO_C[piso] : 0.6; if (z.tipo === "T") { q.x = z.x + [-5.2, 5.2, 0][n % 3]; q.z = n > 1 ? 8.8 : 0.6; }
    const si = z.tipo === "T" ? q.forma === "caja" : z.tipo === "C" ? q.forma === "cubo" && q.col === z.col : z.tipo === "F" ? q.forma === z.forma : piso === q.col - 1; q.e = si && q.tramo === z.tramo ? "bien" : "mal"; if (q.e === "bien") this.gana("¡Bien puesto!"); else this.error(z.tipo === "C" ? `Ahí van los de color ${COLOR_C[z.col][0]}.` : z.tipo === "F" ? `Ahí va otra forma: ${COSAS_L[z.forma].n}.` : z.tipo === "E" ? `Esa lata no va en el piso ${piso}.` : "Eso no va en esta bodega.");
  }
  paso() {
    if (this.fin) return; this.n++; this.t = this.n * PASO; const h = PASO, S = this.S; this.ard.hasta(this.t * 1e6); if (this.fin) return; let mueve = false; const R = RUEDAS_L[this.arm.ruedas], M = MOTORES_L[this.arm.motor];
    /* Velocidad: motor, ruedas, peso y piso */
    let vm = 0; this.pat = 1; if (R && M) { const c = Math.cos(this.a), pend = this.pend(this.x) * c * (this.v < 0 ? -1 : 1), sube = pend > 0.05, q = 1 - ((this.masa + this.carga) * (sube ? 1.5 : 1)) / M.f, pie = S.piedras.some((p) => this.x > p.x0 && this.x < p.x1); vm = q < 0.1 ? 0 : M.v * R.v * q; if (sube) this.pat = R.sube; if (pie) { this.pat = R.pie; this.bache = Math.sin(this.x * 1.7) * 0.5; } else this.bache = 0; if (!vm && (this.pi || this.pd)) this.nota = "Los motores no pueden con tanto peso."; else if (this.pat < 0.1 && this.pi + this.pd > 60) this.nota = "Las ruedas patinan en las piedras."; } else if ((this.pi || this.pd) && !this.nota) this.nota = R ? "No tiene motores: las ruedas no giran." : "No tiene con qué moverse. Ponle ruedas, orugas o patas.";
    const w = (p) => (Math.abs(p) >= 45 ? (p / 255) * vm : 0), k = h / 0.1; this.vi += (w(this.pi) - this.vi) * k; this.vd += (w(this.pd) - this.vd) * k; this.vl += ((this.mot.lado ? w(this.mot.lado) * 0.7 : 0) - this.vl) * k; const v = this.v * this.pat, l = this.vl * this.pat, X = this.x, Y = this.y; if (Math.abs(this.v) + Math.abs(this.vl) > this.punta) this.punta = Math.abs(this.v) + Math.abs(this.vl);
    this.a += ((this.vd - this.vi) / this.T.via) * h; const ca = Math.cos(this.a), sa = Math.sin(this.a); this.x += (ca * v - sa * l) * h; this.y += (sa * v + ca * l) * h; this.cm += this.v * h; this.gi += (this.vi / 3.4) * h; this.gd += (this.vd / 3.4) * h; if (S.lomas.length) { this.h = this.suelo(this.x); this.pitch = Math.atan(this.pend(this.x) * ca); }
    this.choca(X, Y, h); if (this.fin) return;
    for (const s in this.ang) { const d = this.meta[s] - this.ang[s]; if (d) { mueve = true; const a = this.ang[s], vs = s === "elevador" ? 140 : 300; this.ang[s] += Math.abs(d) <= vs * h ? d : Math.sign(d) * vs * h; if (s === "pinza") { if (a <= 60 && this.ang[s] > 60 && !this.cerrada) { this.cerrada = true; this.agarraL(); } else if (this.cerrada && this.ang[s] < 30) { this.cerrada = false; this.dejaL(); } } } } if ("elevador" in this.ang) { const e = this.ang.elevador; this.alto = e < 90 ? (e / 90) * ALTO_C[1] : ALTO_C[1] + ((e - 90) / 90) * (ALTO_C[2] - ALTO_C[1]); }
    if (this.mot.rodillo) { mueve = true; this.rod += this.mot.rodillo * h * 0.06; this.tr += h; if (this.mot.rodillo > 60 && this.tr > 0.3 && this.enMano(1.2) && this.lleva.length < 3) { if (this.agarraL(1.2)) this.tr = 0; } else if (this.mot.rodillo < -60 && this.tr > 0.6 && this.lleva.length) { this.tr = 0; this.dejaL(); } }
    for (const q of this.cosas) if (q.e === "piso") { const [u, z] = this.desde(q), c = COSAS_L[q.forma].r; if (u > -this.T.L - c && u < this.T.L + c - 1 && Math.abs(z) < this.T.r + c - 1) { q.e = "tumbada"; this.error("Pasó por encima de una cosa y la tumbó."); } }
    this.logros(); if (this.fin) return;
    if (mueve || Math.abs(this.vi) + Math.abs(this.vd) + Math.abs(this.vl) > 0.5) this.quieto = 0; else this.quieto += h; if (this.quieto > 6 || (this.ard.fin && this.quieto > 1)) this.acaba(this.punta < 0.5 ? "quieto" : "termino", this.punta < 0.5 && /peso|motores|moverse/.test(this.nota) ? this.nota : ""); else if (this.t >= this.pr.tiempo) this.acaba("tiempo", this.pat < 0.1 ? "Se quedó patinando en las piedras." : this.S.tramos.some((t) => t.k === "M" && this.x > t.x0 && this.x < t.x1) && !this.tiene.has("frente") && !this.tiene.has("lados") ? "Tu robot no lleva sensores que vean las paredes." : "");
  }
  suelo(x) { for (const l of this.lomas) { const d = Math.abs(x - l.x); if (d < l.w) return l.h * (1 - d / l.w); } return 0; }
  pend(x) { for (const l of this.lomas) { const d = x - l.x; if (Math.abs(d) < l.w) return (-Math.sign(d) * l.h) / l.w; } return 0; }
  /* Choques con paredes y bloques: el robot es un círculo y la pared lo empuja hacia afuera */
  choca(X, Y, h) {
    const r = this.T.r, L = this.cerca[Math.max(0, Math.min(this.cerca.length - 1, Math.floor((this.x + this.W) / 30)))]; let toca = null; for (const m of L) { const ex = m[2] - m[0], ey = m[3] - m[1], u = Math.max(0, Math.min(1, ((this.x - m[0]) * ex + (this.y - m[1]) * ey) / (ex * ex + ey * ey))), dx = this.x - m[0] - ex * u, dy = this.y - m[1] - ey * u, d = Math.hypot(dx, dy); if (d < r && d > 1e-6) { const vn = ((X - this.x) * dx + (Y - this.y) * dy) / d / h; this.x += (dx / d) * (r - d); this.y += (dy / d) * (r - d); if (!toca || vn > toca.vn) toca = { vn, b: m[4] }; } }
    if (!toca) { this.pega = 0; return; } if (toca.vn > 7 && this.t - this.choque > 1) { this.error(toca.b ? "Chocó con un bloque." : "Chocó con una pared."); this.choque = this.t; } else if (toca.vn > 7) this.choque = this.t;
    if (Math.hypot(this.x - X, this.y - Y) < 2 * h && Math.abs(this.v) > 4) { this.pega += h; if (this.pega > 2.5) this.acaba("error", toca.b ? "Se quedó empujando un bloque." : "Se quedó empujando una pared."); } else this.pega = 0;
  }
  logros() {
    for (const t of this.S.tramos) {
      if (this.x < t.x0 || (this.x > t.x1 + 2 && t.pasado)) continue; const u = this.x - t.x0, w = t.x1 - t.x0; if (this.x > t.x1) t.pasado = true;
      if (t.k === "L" || t.k === "R") { while (t.ya < 3 && u >= (w * (t.ya + 1)) / 3) { t.ya++; if (Math.abs(this.y - t.y(Math.min(u, w))) < (t.k === "L" ? 9 : 17)) this.gana(`Lleva ${t.ya} de 3 partes.`); else this.error("Se saltó una parte de la línea."); } }
      else if (t.k === "M") { if (t.puerta && !t.cerrada && u > this.T.r + 2) { t.cerrada = true; this.muros.push(t.puerta); const i = Math.floor((t.x0 + this.W) / 30); for (const j of [i - 1, i, i + 1]) if (this.cerca[j] && !this.cerca[j].includes(t.puerta)) this.cerca[j].push(t.puerta); } const c = Math.floor(u / CEL_L), d = c < t.N ? t.dist[c + t.N * Math.floor((this.y + this.S.H / 2) / CEL_L)] : 0; if (t.ya < 2 && d <= (t.dist[t.ini] * (2 - t.ya)) / 3) { t.ya++; this.gana("Va por buen camino."); } if (t.ya < 3 && u > w) { while (t.ya < 2) { t.ya++; this.gana("Va por buen camino."); } t.ya = 3; this.gana("¡Salió del laberinto!"); } }
      else if (t.k === "O") { const b = t.bloques[t.ya]; if (b && this.x > b.x + b.w + this.T.r) { t.ya++; this.gana("Bloque superado."); } }
      else if (t.k === "P") { if (t.ya < 2 && this.x > t.hitos[t.ya]) { t.ya++; this.gana(t.ya === 1 ? "Pasó lo primero." : "¡Cruzó todo el terreno!"); } }
    }
    const B = this.S.ban; if (B && Math.abs(this.x - B[0]) < 9 && Math.abs(this.y - B[1]) < 9) { const t = this.S.tramos[0]; while (t.ya < 2) { t.ya++; this.gana("Va por buen camino."); } this.gana("¡Encontró la bandera!"); this.gana("¡Llegó a la meta!"); return this.acaba(this.mal ? "termino" : "llego", this.mal ? "Llegó a la bandera, pero con choques." : ""); }
    if (this.x > this.S.meta + 9) { const f = this.total - 1 - this.bien; if (f <= 0) { this.gana("¡Llegó a la meta!"); this.acaba(this.mal ? "termino" : "llego", this.mal ? "Llegó a la meta, pero con errores." : ""); } else this.acaba("termino", "Llegó a la meta antes de terminar."); }
  }
}

/* ---------- Rivales del Taller: su robot y su programa se arman solos para cualquier problema ---------- */
function rivalL(mods, flojo) {
  if (mods === "M") return progLab(null, { t: "der" }, flojo);
  const K = [...mods], hay = (s) => K.some((k) => s.includes(k)), bod = hay(BODEGA_L), sens = ["linea", ...(hay("MO" + BODEGA_L) ? ["frente"] : []), ...(hay("MR") ? ["lados"] : []), ...(hay("CE") ? ["color"] : []), ...(hay("F") ? ["camara"] : []), "giro", "vueltas"];
  const frente = hay("E") ? "eleva" : hay("T") ? "garra" : bod ? "pinza" : "", arm = { forma: flojo ? "redondo" : "flecha", tam: sens.length > 5 ? "grande" : "mediano", ruedas: hay("P") ? "gruesas" : "lisas", motor: hay("T") ? "fuertes" : "medios", frente, sens }, T = TAMANOS_L[arm.tam], V = bVarO, N = (n) => bNum(Math.round(n)), S = (n, v) => ({ type: "set", name: n, v: typeof v === "object" ? v : N(v) }), C = (n, a, op, b) => bCa(n, a, op, b), Y = (l, op, r) => ({ l, op, r: typeof r === "object" ? r : N(r) }), DOS = { ...bVeN("li"), y: "y", l2: bS("ld"), op2: "==", r2: { k: "alta" } };
  const top = flojo ? 120 : hay("T") ? 230 : hay("L") ? 140 : 190, R = (n) => [S("r", n), bUsa("girar")], Q = (n) => [S("q", n), bUsa("avanzar")], alto = [...bMover(0, 0), ...bEspera(0.15)];
  const funs = [
    { name: "girar", body: [C("e", V("r"), "-", bS("ru")), bHasta({ ...Y(V("e"), "<", 2), y: "y", l2: V("e"), op2: ">", r2: N(-2) }, [bSi(Y(V("e"), ">", 14), bMover(-110, 110), [bSi(Y(V("e"), "<", -14), bMover(110, -110), [bSi(Y(V("e"), ">", 0), bMover(-52, 52), bMover(52, -52))])]), C("e", V("r"), "-", bS("ru"))]), ...alto] },
    { name: "recto", body: [C("e", V("r"), "-", bS("ru")), C("e", V("e"), "*", 5), C("i", 150, "-", V("e")), C("d", 150, "+", V("e")), bMv(V("i"), V("d"))] },
    { name: "avanzar", body: [C("m", bS("av"), "+", V("q")), bHasta(Y(bS("av"), ">", V("m")), [bUsa("recto")]), ...alto] },
    { name: "marca", body: [S("l", 0), bHasta(DOS, [bSi(bVeN("lc"), bMover(top, top), [bSi(Y(V("l"), ">", 0), bMover(0, top * 0.75), [bSi(Y(V("l"), "<", 0), bMover(top * 0.75, 0), bMover(top, top))])]), bSi(bVeN("li"), [S("l", 1)]), bSi(bVeN("ld"), [S("l", -1)])])] },
    { name: "cruce", body: [bUsa("marca"), ...Q(T.L - 2)] },
    ...(bod ? [{ name: "volver", body: [C("m", bS("av"), "-", YM_L - T.L), bHasta(Y(bS("av"), "<", V("m")), bMover(-150, -150)), ...alto] }, { name: "columnas", body: [bSi(Y(V("k"), ">", 0), R(0)), bSi(Y(V("k"), "<", 0), R(180)), bHasta(Y(V("k"), "==", 0), [bUsa("cruce"), bSi(Y(V("k"), ">", 0), [bSu("k", -1)], [bSu("k", 1)])])] }] : []),
  ];
  const VM = flojo ? 95 : 150, rueda = (v) => Math.round((veloL(arm) * v) / 2550), pin = (n) => [bSv("pinza", n), ...bEspera(0.5)], P = K[0] === "M" ? [] : [bUsa("cruce")];
  for (const k of K) {
    if (k === "L" || k === "P") P.push(bUsa("cruce"), ...R(0));
    if (k === "R") P.push(bHasta(DOS, [C("e", bS("di"), "-", bS("dd")), C("e", V("e"), "*", flojo ? 4 : 6), bSi(Y(V("e"), ">", 110), [S("e", 110)]), bSi(Y(V("e"), "<", -110), [S("e", -110)]), C("i", flojo ? 110 : 165, "-", V("e")), C("d", flojo ? 110 : 165, "+", V("e")), bMv(V("i"), V("d"))]), ...R(0), ...Q(T.L - 2));
    if (k === "O") P.push(S("f", 0), bHasta(Y(V("f"), "==", 1), [bSi(bVeN("li"), bMover(0, 130), [bSi(bVeN("ld"), bMover(130, 0), bMover(flojo ? 110 : 140, flojo ? 110 : 140))]), bSi(Y(bS("df"), "<", 9), [...alto, ...R(90), ...Q(20), ...R(0), ...Q(40), ...R(-90), bHasta(bVeN("lc"), [bUsa("recto")]), ...Q(T.L - 1), ...R(0)]), bSi(DOS, [S("f", 1)])]), ...R(0), ...Q(T.L - 2));
    if (k === "M") {
      const lat = Math.floor(17 - T.r - 0.3); if (P.length) P.push(...Q(15 - rueda(150))); P.push(S("f", 0), bHasta(Y(V("f"), "==", 1), [
        bSi(Y(bS("dd"), ">", 18), [S("g", V("r")), C("r", V("r"), "-", 90), bUsa("girar"), S("s", 1)], [bSi(Y(bS("df"), ">", 14), [S("s", 1)], [C("r", V("r"), "+", 90), bUsa("girar"), S("s", 0)])]),
        bSi(Y(V("s"), "==", 1), [C("m", bS("av"), "+", 30 - rueda(VM)), bHasta({ ...Y(bS("av"), ">", V("m")), y: "o", l2: bS("df"), op2: "<", r2: N(Math.max(3, Math.round(15 - T.L) + rueda(VM))) }, [C("e", V("r"), "-", bS("ru")), C("e", V("e"), "*", 5), bSi(Y(bS("dd"), "<", 14), [C("o", lat, "-", bS("dd")), C("o", V("o"), "*", 7), C("e", V("e"), "+", V("o"))]), C("i", VM, "-", V("e")), C("d", VM, "+", V("e")), bMv(V("i"), V("d")), bSi(DOS, [S("f", 1), S("m", -999)])]), ...alto])]), ...R(0), ...Q(T.L - 2));
    }
    if (BODEGA_L.includes(k)) {
      if (flojo) { P.push(bR(5, [bUsa("cruce")])); continue; }
      const dest = k === "C" ? [S("z", bS("co")), bSu("z", 1)] : k === "F" ? [S("z", bS("fo")), bSu("z", 1)] : [S("z", 4)];
      P.push(S("p", 0), bR(4, [bUsa("cruce"), bSu("p", 1), ...R(90), bUsa("marca"), ...alto, bSi(Y(bS("df"), "<", 8), [...dest, ...(k === "E" ? [S("n", bS("co")), bSu("n", -1), C("n", V("n"), "*", 90)] : []), ...pin(90), bUsa("volver"), C("k", V("z"), "-", V("p")), bUsa("columnas"), ...R(-90), ...(k === "E" ? [bSv("elevador", V("n")), ...bEspera(1.5)] : []), bUsa("marca"), ...alto, ...pin(0), bUsa("volver"), ...(k === "E" ? [bSv("elevador", 0)] : []), C("k", V("p"), "-", V("z")), bUsa("columnas")], [bUsa("volver")]), ...R(0)]), bUsa("cruce"));
    }
  }
  return { arm, setup: [S("r", 0), ...P, ...Q(18)], funs };
}
const RIVAL_L = new Map();
function progRivalL(id, flojo) { const k = id + flojo; let q = RIVAL_L.get(k); if (!q) { const p = pruebaC(id), r = p.lab ? progLab(null, ideaLab(id), flojo) : rivalL(p.mods, flojo); q = limpiarProg({ rob: "libre", arm: r.arm, setup: r.setup, loop: r.loop || [], funs: r.funs }); if (RIVAL_L.size > 300) RIVAL_L.clear(); RIVAL_L.set(k, q); } return q; }
