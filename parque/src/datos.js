/* Lo que se ajusta del parque: gente, precios, tiempos y medidas. Todo lo demás lo lee de aquí */
export const DT = 0.05;
/* Quién viene. top: velocidad que aguanta sin marearse; min: con menos se aburre */
export const GENTE = {
  nino: { nombre: "Niños", los: "los niños", uno: "un niño", top: 45, min: 0, alto: 0.74, ropa: ["#F7B733", "#FFD166", "#F49D37"], color: "#F7B733" },
  familia: { nombre: "Familias", los: "las familias", uno: "una persona de una familia", top: 65, min: 50, alto: 1, ropa: ["#1FA7A0", "#3E8E7E", "#58B4AE"], color: "#1FA7A0" },
  joven: { nombre: "Jóvenes", los: "los jóvenes", uno: "un joven", top: 85, min: 70, alto: 1.04, ropa: ["#E4572E", "#D1495B", "#F2765A"], color: "#E4572E" },
};
export const CAR = {
  puestos: 12, vuelta: 0.004, /* vueltas por segundo con velocidad 1: con 60 da 0,24 */
  rampa: 100, /* cuánto cambia la velocidad en un segundo cuando el motor empuja */
  brusco: 25, bruscoRapido: 18, /* cambio de velocidad en un segundo que ya marea */
  sube: 0.45, baja: 0.2, vueltas: 3, /* segundos por persona, y vueltas para quedar contento */
  mareo: 0.25, arreglo: 10, multa: 20,
};
export const PAGA = { contento: 4, aburrido: 2, mareado: 1, asustado: 0 }, MAS = { carrusel: 0, rueda: 6, barco: 3, montana: 9 }; /* cuánto más paga un contento */
/* La rueda: ocho cabinas de dos personas. Frena patinando, así que rápido se pasa de largo */
export const RUEDA = { cabinas: 8, cupo: 16, grado: 0.6, rampa: 60, sensor: 3, cerca: 20, torcida: 4, top: 55, sube: 0.45, baja: 0.25 };
/* El barco: un péndulo. La llanta solo lo toca cuando pasa por abajo. rango: hasta dónde quiere subir cada edad, en grados */
export const BARCO = { cupo: 16, w: 1.6, empuje: 0.7, zona: 15, roce: 0.02, freno: 0.03, tope: 80, pases: 4, suave: 40, sube: 0.35, baja: 0.18, rango: { nino: [12, 28], familia: [32, 52], joven: [55, 75] } };
/* La montaña: trenes de tres carros y doce puestos. cadena y motor se dividen para dar la velocidad. suave: desde qué freno marea si va rápido. emo: cuánta emoción quiere cada edad */
export const TREN = { carros: 3, puestos: 12, largo: 3.2, g: 5, roce: 0.035, motor: 25, cadena: 30, jala: 3, marca: 3.55, anden: 0.25, entra: 2.2, suave: 60, veloz: 3, cuelga: 25, sube: 0.35, baja: 0.18, emo: { nino: [0, 3], familia: [2, 6], joven: [5, 9] } };
export const TRAMOS = { estacion: "Estación", subida: "Subida", recorrido: "Recorrido", freno: "Freno" };
export const base = (t) => t.replace(/A$/, "");
/* Sensores de cada máquina: nombre, y qué marca */
export const SENS = {
  carrusel: { fila: ["personas en la fila"], adentro: ["personas adentro"], vueltas: ["vueltas"] },
  rueda: { cabina: ["sensor de cabina", "1 = hay una cabina justo en la plataforma, 0 = no"], cerca: ["sensor de cerca", "1 = falta poco para que llegue la cabina"], numero: ["número de cabina", "de 1 a 8, la que está más cerca de la plataforma"], fila: ["personas en la fila"], adentro: ["personas en la cabina"], peso: ["peso de un lado"] },
  barco: { derecha: ["va a la derecha", "1 = va a la derecha o está quieto, 0 = va a la izquierda"], altura: ["altura", "hasta cuántos grados sube"], angulo: ["ángulo", "0 abajo; negativo a la izquierda y positivo a la derecha"], abajo: ["pasa por abajo", "1 = la llanta lo está tocando"], fila: ["personas en la fila"], adentro: ["personas adentro"] },
  montana: { estacion: ["tramo estación", "1 = hay un tren, 0 = está libre"], subida: ["tramo subida", "1 = hay un tren, 0 = está libre"], recorrido: ["tramo recorrido", "1 = hay un tren, 0 = está libre"], freno: ["tramo freno", "1 = hay un tren, 0 = está libre"], anden: ["tren en su lugar", "1 = el tren está justo frente a la puerta"], velocidad: ["velocidad en el freno", "qué tan rápido va el tren que está en el tramo freno, de 0 a 100"], fila: ["personas en la fila"], adentro: ["personas en el tren"] },
};
export const TURNO = 120, PACIENCIA = 45, INICIO = 300;
export const TIENDA = {
  carrusel: { nombre: "Carrusel", precio: 280, juego: true, que: "Tú programas la puerta, el motor y las luces. Si lo haces bien, atiende más gente." },
  carruselA: { nombre: "Carrusel automático", precio: 650, juego: true, que: "Un solo bloque hace toda la función. Es lento y siempre llega a 60: les gusta a las familias." },
  rueda: { nombre: "Rueda moscovita", precio: 520, juego: true, abre: "r3", que: "Les gusta a todas las edades. Tú la paras justo en cada cabina." },
  ruedaA: { nombre: "Rueda con operador", precio: 1100, juego: true, abre: "r3", que: "Un solo bloque llena la rueda y da la vuelta. Es lenta." },
  barco: { nombre: "Barco pirata", precio: 460, juego: true, abre: "b3", que: "Tú decides hasta dónde sube. Cada edad quiere una altura distinta." },
  barcoA: { nombre: "Barco automático", precio: 950, juego: true, abre: "b3", que: "Un solo bloque, con tres programas ya hechos: niños, familias o jóvenes." },
  montana: { nombre: "Montaña rusa", precio: 1300, juego: true, abre: "m3", que: "Trae dos trenes. Tú cuidas que no se alcancen, y armas el recorrido por partes." },
  montanaA: { nombre: "Montaña con operador", precio: 1700, juego: true, abre: "m3", que: "Un solo bloque y un solo tren. Segura, pero atiende a menos gente." },
  espumilla: { nombre: "Puesto de espumilla", precio: 180, que: "Los que salen contentos compran. Cada espumilla deja $2." },
  jardin: { nombre: "Jardín con bancas", precio: 90, que: "La gente espera 10 segundos más en la fila antes de irse." },
  farol: { nombre: "Arcos de luces", precio: 140, que: "Viene más gente cuando cae la noche." },
};
export const RAPIDO = 220;
/* Lugares del parque: dos filas de cuatro. El camino de cada fila pasa por delante */
export const LUGARES = [[-6.2, -9], [6.2, -9], [-16.4, -9], [16.4, -9], [-6.2, 3], [6.2, 3], [-16.4, 3], [16.4, 3]].map(([x, z]) => ({ x, z, camino: z + 6.6 }));
export const SOLO = { x: 0, z: 0, camino: 7.4 }, PORTON = { x: 0, z: 17.5 };
/* Bloques: a, texto, ayuda, color (clase) */
export const BLOQUES = {
  abrir: ["abrir la puerta", "Primero bajan los que ya dieron vueltas y luego suben los de la fila, uno por uno.", "acc"],
  cerrar: ["cerrar la puerta", "Nadie más puede subir. Hay que cerrarla antes de prender el motor.", "acc"],
  motor: ["motor a", "Pone la fuerza del motor, de 0 a 100. Con 0 se apaga. En el barco, un número negativo empuja a la izquierda.", "mov"],
  cambiar: ["cambiar motor en", "Le suma ese número a la velocidad que ya tiene. Con un número negativo baja.", "mov"],
  timbre: ["tocar el timbre", "Avisa que la máquina va a arrancar.", "ver"],
  luces: ["luces y música", "Las prende o las apaga.", "ver"],
  vuelta: ["hacer una función completa", "Abre, llena, cierra, gira y frena. Siempre igual.", "acc"],
  esperar: ["esperar", "Se queda en ese punto los segundos que digas. Lo que estaba prendido sigue prendido.", "ctrl"],
  repetir: ["repetir", "Hace varias veces lo que tiene adentro.", "ctrl"],
  var: ["poner x", "Guarda un número en una variable.", "dato"],
  sumar: ["sumar a x", "Le suma un número a la variable.", "dato"],
  hasta: ["esperar hasta que", "Se queda en ese punto hasta que el sensor marque lo que digas.", "ctrl"],
  si: ["si… si no", "Mira una condición: si se cumple hace lo primero, y si no, lo segundo.", "ctrl"],
  rhasta: ["repetir hasta que", "Repite lo que tiene adentro hasta que se cumpla la condición.", "ctrl"],
  freno: ["freno a", "Aprieta el freno, de 0 a 100. Con 0 lo suelta.", "mov"],
  cadena: ["cadena a", "La cadena que sube el tren, de 0 a 100. Con 0 se detiene y lo sostiene ahí.", "mov"],
  mio: ["mi bloque", "Le enseñas algo nuevo a la máquina y le pones nombre. Recibe un número, x.", "mio"],
  usar: ["hacer", "Hace lo que le enseñaste en ese bloque, con el número que le des.", "mio"],
  cuenta: ["hacer una cuenta", "Guarda en la variable el resultado de una cuenta.", "dato"],
};
export const VARS = ["x", "y", "n"];
/* Sensores que solo marcan 1 o 0 */
export const SINO = ["cabina", "cerca", "derecha", "abajo", "estacion", "subida", "recorrido", "freno", "anden"];
