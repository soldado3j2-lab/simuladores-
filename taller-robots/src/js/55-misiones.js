"use strict";
/* Misiones. Para agregar una basta otra entrada (y su solución en tests/soluciones.js, que es privado: ni va en el juego ni se sube).
   zona: fila del mapa. usa: sensores que pide (abajo, arriba, eco), para el mapa. donde: pantalla en la que empieza. campo: pista o campo de misión. prog: "aparte" (programa solo de esa misión), "robot" (el de seguir la línea), "lab" (el de laberinto), "sumo" (el de sumo) o "fijo".
   pasos: guía; cada uno se marca solo cuando ok() es verdad. bloques: los que aparecen. exige(prog): "" o lo que falta. */
/* Pasos que se repiten: poner un sensor y enchufarlo. s: identificador del sensor (s2 = abajo izquierdo; a0 = arriba adelante; a6 = arriba derecha) */
const pPon = (t, ok) => ({ t, ve: "armar", ok: (k) => ok(k.r) }), pEnch = (t, ...S) => ({ t, p: S, ve: "conectar", ok: (k) => !!k.r.ench && S.every((s) => k.r.ench[s]) });
const conPin = (k, s) => (k.r.ench || {})[s] || 0, leePin = (k, p, c) => !!p && enBucle(k, (b) => b.type === "ifx" && b.cond.l.k === "dig" && b.cond.l.pin === p && (!c || c(b)));
const usaArriba = (p, r) => pinesLeidos(p).some((x) => ojosDe(r).some((o) => r.ench && r.ench[o.id] === x));
const enBucle = (k, f) => { let si = false; recorreProg({ setup: [], loop: k.prog.loop }, (b) => { if (f(b)) si = true; }); return si; };
const MISIONES = [
  { id: "parar", zona: "abajo", usa: [], nombre: "Gira y detente", donde: "programar", campo: "giro", prog: "aparte", bloques: ["mover", "wait"], aprende: "Las órdenes se cumplen en fila. Una rueda sigue con la última orden hasta que le des otra.",
    meta: "Avanza, gira a la izquierda y detente dentro del círculo verde.",
    pasos: [{ t: "En «al empezar» pon mover, esperar y otro mover: lo que va ahí se hace una sola vez.", ve: "programar", ok: (k) => k.prog.setup.filter((b) => b.type === "mover").length > 1 && k.prog.setup.some((b) => b.type === "wait") },
      { t: "Para girar a la izquierda, la rueda derecha va más rápido que la izquierda.", ve: "programar", ok: (k) => k.prog.setup.some((b) => b.type === "mover" && b.d.n > b.i.n) },
      { t: "Al final pon mover con 0 y 0 para detenerlo.", ve: "programar", ok: (k) => { const M = k.prog.setup.filter((b) => b.type === "mover"), u = M[M.length - 1]; return M.length > 2 && u.i.n === 0 && u.d.n === 0; } }] },
  { id: "ver", zona: "abajo", usa: ["abajo"], nombre: "El robot ve", donde: "armar", campo: "franja", prog: "aparte", bloques: ["mover", "ifx", "wait"], aprende: "El sensor de abajo manda luz infrarroja al piso. El blanco la devuelve (BAJA) y el negro se la traga (ALTA). Con «si» el robot decide solo.",
    meta: "Usa un sensor de abajo para que el robot se detenga solo sobre la franja negra.",
    pasos: [pPon("En Sensores, deja al menos uno abajo.", (r) => r.sensores > 0), pEnch("Enchufa el sensor de abajo en un pin libre, por ejemplo el 2.", "s2"),
      { t: "Dentro de «por siempre» pon «si ve negro»: si el sensor de abajo ve negro, detener ruedas; si no, mover hacia adelante.", ve: "programar", ok: (k) => leePin(k, conPin(k, "s2"), (b) => b.then.length && b.other.length) }],
    exige: (p) => (pinesLeidos(p).length ? "" : "Usa el bloque «si»: el robot tiene que decidir con su sensor.") },
  { id: "seguir", zona: "abajo", usa: ["abajo"], nombre: "Sigue la línea", donde: "armar", campo: "ovalo", prog: "robot", aprende: "Si el sensor izquierdo ve la línea, la línea está a la izquierda: hay que girar hacia allá.",
    meta: "Da una vuelta completa al óvalo. Desde aquí diseñas y programas sin guía.",
    pista: "Con dos sensores abajo la línea queda en el medio. Enchufa cada uno en su pin y piensa: ¿qué hace el robot si ve negro el izquierdo?, ¿y el derecho?, ¿y si ninguno?" },
  { id: "memoria", zona: "abajo", usa: ["abajo"], nombre: "No la pierdas", donde: "programar", campo: "serpiente", prog: "robot", aprende: "Una variable guarda lo que pasó. Así el robot sabe hacia dónde volver cuando ya no ve la línea.",
    meta: "Completa la Serpiente con un programa que use una variable.",
    pista: "Crea una variable «lado». Guarda 1 cuando la línea esté a la izquierda y 2 cuando esté a la derecha. Después mueve las ruedas según lo que dice la variable.",
    exige: (p) => { let lee = false; recorreProg(p, (b) => { for (const v of [b.cond && b.cond.l, b.cond && b.cond.r, b.i, b.d]) if (v && v.k === "var" && variablesDe(p).includes(v.name)) lee = true; }); return lee ? "" : "Tu programa todavía no usa una variable para decidir."; } },
  { id: "arreglar", zona: "abajo", usa: ["abajo"], nombre: "El robot confundido", donde: "conectar", campo: "ovalo", prog: "fijo", aprende: "Si el sensor en vivo marca donde no es, la falla está en el pin y no en el programa. Mira el dato antes de cambiar nada.",
    meta: "Su programa está bien, pero sus tres sensores están mal enchufados. Encuentra las fallas y haz que dé la vuelta.",
    pista: "Pruébalo primero y mira los sensores en vivo. El programa espera: abajo izquierdo en el pin 2, abajo derecho en el 3 y abajo centro en el 4.",
    robot: { nombre: "Confundido", color: "#0E8C9B", chasis: "redondo", cara: "sapo", sensores: 3, separacion: 5, avance: 11, motores: "medios" }, sinRevision: true,
    programa: () => ejemploProg("memoria"), ench: () => ({ s2: 3, s4: 2 }),
    exige: (p, r) => (!r || (r.ench && r.ench.s2 === 2 && r.ench.s3 === 3 && r.ench.s4 === 4) ? "" : "Dio la vuelta, pero todavía hay un sensor en un pin que no es el suyo.") },
  { id: "pared", zona: "arriba", usa: ["arriba"], nombre: "Frena antes de chocar", donde: "armar", campo: "m_pared", prog: "aparte", bloques: ["mover", "ifx", "wait"], aprende: "Es el mismo infrarrojo, pero mirando hacia afuera: si hay una pared cerca, la luz regresa y entrega BAJA. No dice a cuántos centímetros está, solo si está dentro de su alcance.",
    meta: "Pon un sensor arriba, mirando hacia adelante, y detén al robot antes de tocar la pared.",
    pasos: [pPon("En Sensores, toca el de arriba que mira hacia adelante.", (r) => !!(r.ojos & 1)), pEnch("Enchúfalo en un pin libre, por ejemplo A0.", "a0"),
      { t: "Dentro de «por siempre» pon «si hay pared»: si el de adelante ve pared, detener ruedas; si no, avanzar.", ve: "programar", ok: (k) => leePin(k, conPin(k, "a0"), (b) => b.then.length && b.other.length) }],
    exige: (p, r) => (!r || usaArriba(p, r) ? "" : "Usa «si hay pared» con un sensor de arriba.") },
  { id: "pasillo", zona: "arriba", usa: ["arriba"], nombre: "Dobla en el pasillo", donde: "armar", campo: "m_pasillo", prog: "lab", aprende: "Con un sensor adelante sabes que hay una pared, pero no hacia dónde está el camino. Para eso sirven los de los lados.",
    meta: "Recorre el pasillo y sal por el otro lado. Tiene curvas hacia los dos lados.",
    pista: "Pon sensores adelante, a la derecha y adelante derecha. Pregunta en orden: si hay pared adelante, gira a la izquierda en su sitio; si el diagonal la ve, abre un poco a la izquierda; si la ve el de la derecha, sigue recto; si no ve ninguna, el camino está a la derecha: curva hacia allá.",
    exige: (p, r) => (!r || usaArriba(p, r) ? "" : "Usa los sensores de arriba: el robot tiene que encontrar el camino solo.") },
  { id: "laberinto", zona: "arriba", usa: ["arriba"], nombre: "Sal del laberinto", donde: "armar", campo: "lab1", prog: "lab", aprende: "Si apoyas una mano en la pared y nunca la sueltas, sales de un laberinto como este. Tu robot hace lo mismo con sus sensores de un lado.",
    meta: "Entra al laberinto y encuentra la salida sin ayuda.",
    pista: "No memorices el camino: sigue siempre la misma pared. Si pierde la pared en una esquina, la curva es muy abierta. Si choca, sube el alcance o agrega un sensor en diagonal.",
    exige: (p, r) => (!r || usaArriba(p, r) || mideDistancia(p) ? "" : "Usa los sensores de arriba: el robot tiene que encontrar el camino solo.") },
  { id: "negra", zona: "arriba", usa: ["eco"], nombre: "La pared invisible", donde: "armar", campo: "m_negra", prog: "aparte", bloques: ["mover", "ifx", "wait"], aprende: "El infrarrojo no ve una pared negra: se traga su luz. El ultrasónico usa sonido, que rebota igual en cualquier color, y además dice a cuántos centímetros está.",
    meta: "La pared es negra y el infrarrojo no la ve. Detente entre 15 y 25 cm de ella con el sensor de distancia.",
    pasos: [pPon("En Sensores, agrega el de distancia (ultrasónico).", (r) => r.dist === 1), pEnch("Enchufa Trig y Echo: uno manda el sonido y el otro escucha el eco.", "trig", "echo"),
      { t: "En «por siempre» pon «si distancia <»: si está cerca, detener; si no, avanzar. El robot tarda en frenar: el número debe ser mayor que 15.", ve: "programar", ok: (k) => enBucle(k, (b) => b.type === "ifx" && b.cond.l.k === "us" && b.then.length && b.other.length) }],
    exige: (p) => (mideDistancia(p) ? "" : "Usa «si distancia»: aquí el infrarrojo no sirve.") },
  { id: "reto", zona: "arriba", usa: ["arriba", "abajo"], nombre: "Laberinto y línea", donde: "armar", campo: "lab3", prog: "lab", aprende: "Cada sensor tiene su momento: los de arriba mandan entre las paredes y los de abajo mandan sobre la línea. Una variable recuerda en qué parte del reto va.",
    meta: "El reto final: sal del laberinto y, desde ahí, sigue la línea negra hasta la meta. Tú decides qué sensores lleva tu robot.",
    pista: "Usa una variable «modo» que empieza en 0. Mientras vale 0, sigue la pared. Cuando un sensor de abajo vea negro, ponla en 1 y desde ahí sigue la línea. En la línea, si ningún sensor ve negro, no cambies nada: la última orden lo hace volver.",
    exige: (p, r) => (!r || (usaArriba(p, r) || mideDistancia(p)) && pinesLeidos(p).some((x) => ["s2", "s3", "s4"].some((s) => r.ench && r.ench[s] === x)) ? "" : "Usa los sensores de arriba y también los de abajo.") },
  { id: "carrera", zona: "competir", usa: ["abajo"], nombre: "Primera carrera", donde: "correr", aprende: "Un buen robot es un buen armado, buenos cables y un buen programa, pensados para esa pista.",
    modo: "carrera", meta: "Con tu robot, dentro del presupuesto, gánale a uno de los rivales en cualquier pista.",
    pista: "Mira la ficha: ¿te falta velocidad o te sales en las curvas? Sube la velocidad en las rectas y bájala en los giros." },
  { id: "borde", zona: "competir", usa: ["abajo"], nombre: "No te salgas", donde: "programar", campo: "s_borde", prog: "sumo", aprende: "En el sumo el borde es blanco. El sensor avisa con BAJA y el robot tiene que salir de ahí antes de caerse.",
    meta: "Recorre 2 metros en 15 segundos sin salirte del tablero negro de sumo.",
    pista: "Tu robot tiene un programa aparte para el sumo. El tablero es negro y el borde es blanco. Si un sensor ve blanco: retrocede un momento, gira y sigue. Usa «mover» y «esperar» para que alcance a alejarse.",
    exige: (p) => { let v = false; recorreProg(p, (b) => { if (b.cond && b.cond.l.k === "dig") v = true; }); return v ? "" : "Usa «si» con un sensor: el robot tiene que darse cuenta de que llegó al borde."; } },
  { id: "buscar", zona: "competir", usa: ["eco", "abajo"], nombre: "Encuentra al rival", donde: "armar", campo: "s_buscar", prog: "sumo", aprende: "El sensor ultrasónico manda un sonido por Trig y espera el eco en Echo. Con el tiempo que tarda calcula la distancia.",
    meta: "Pon el sensor de distancia y haz que tu robot encuentre al rival y lo toque.",
    pasos: [pPon("En Sensores, agrega el de distancia (ultrasónico).", (r) => r.dist === 1), pEnch("Enchufa Trig y Echo en dos pines libres.", "trig", "echo"),
      { t: "En tu programa de sumo pon «si distancia <»: si hay algo cerca, avanza; si no, gira para buscar.", ve: "programar", ok: (k) => enBucle(k, (b) => b.type === "ifx" && b.cond.l.k === "us" && b.then.length && b.other.length) }],
    pista: "Al girar, la distancia baja de golpe cuando el rival queda al frente. Mira el número en vivo y decide desde qué distancia avanzar. No borres la parte del borde: la vas a necesitar.",
    exige: (p) => (mideDistancia(p) ? "" : "Usa «si distancia»: el robot tiene que buscar con su sensor, no por suerte.") },
  { id: "empujar", zona: "competir", usa: ["eco", "abajo"], nombre: "Empújalo afuera", donde: "programar", campo: "s_empujar", prog: "sumo", aprende: "Empujar depende del peso, la fuerza y el agarre. Y si empujas descentrado, el rival gira y se te escapa.",
    meta: "Saca al rival del tablero sin salirte tú.",
    pista: "¿Tu robot llega, pero no puede con el rival? Prueba motores fuertes, ruedas con más agarre o una pala. ¿Se le escapa? Empuja por el centro. ¿Se rinde al llegar al borde? Piensa qué debe revisar primero: el borde o el rival.",
    exige: (p) => (mideDistancia(p) ? "" : "Usa «si distancia»: el robot tiene que buscar con su sensor, no por suerte.") },
  { id: "combate", zona: "competir", usa: ["eco", "abajo"], nombre: "Tu primer combate", donde: "correr", prog: "sumo", modo: "sumo", aprende: "No hay un robot invencible: cada estrategia tiene un punto débil. Mira cómo pierdes y cambia una sola cosa.",
    meta: "Gánale un combate completo a cualquiera de los rivales de sumo.",
    pista: "Empieza con Tortuga: solo empuja lo que tiene muy cerca. Mira cada ronda: ¿quién vio primero al otro?, ¿quién pegó de lado?" },
];
/* ¿El programa cumple lo que pide la misión? "" si está bien */
const faltaEnMision = (m, prog, r) => (m.exige ? m.exige(prog, r) : "");

/* Los que corren en el laberinto: cada uno sigue la pared con otros sensores. Los dos de abajo son para cuando después hay línea */
const conLinea = (loop) => { const pon = (v) => ({ type: "set", name: "modo", v: bNum(v) }); return { setup: [pon(0)], loop: [bSi(bNegro(2), [pon(1)], []), bSi(bNegro(3), [pon(1)], []), bSi({ l: { k: "var", name: "modo" }, op: "==", r: bNum(1) }, [bSi(bNegro(2), bMover(20, 130), [bSi(bNegro(3), bMover(130, 20), [])])], loop)] }; };
const EJEMPLOS_L = [
  { nombre: "Topo", que: "Infrarrojos adelante y a la derecha", color: "#0E8C9B", color2: "#F5C518", cara: "gato", ojos: 193, lab: conLinea([bSi(bPared(PIN_IDEAL.a0), bMover(-130, 130), [bSi(bPared(PIN_IDEAL.a7), bMover(46, 130), [bSi(bPared(PIN_IDEAL.a6), bMover(130, 130), bMover(130, 52))])])]) },
  { nombre: "Murciélago", que: "Ultrasónico adelante e infrarrojos a la izquierda", color: "#7A3FC2", color2: "#2B2F3A", cara: "antenas", ojos: 6, dist: 1, lab: conLinea([bSi(bCerca(16), bMover(150, -150), [bSi(bPared(PIN_IDEAL.a1), bMover(150, 53), [bSi(bPared(PIN_IDEAL.a2), bMover(150, 150), bMover(60, 150))])])]) },
].map((r) => { const q = limpiarRobot({ chasis: "compacto", ruedas: "medianas", motores: "medios", bateria: "pilas", sensores: 2, separacion: 5, avance: 9, alcance: 15, ...r, ench: {} }); return Object.assign(limpiarRobot({ ...q, ench: enchufaTodo(q) }), { que: r.que }); });
