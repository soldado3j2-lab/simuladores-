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
export const PAGA = { contento: 4, aburrido: 2, mareado: 1, asustado: 0 };
export const TURNO = 120, PACIENCIA = 45, INICIO = 300;
export const TIENDA = {
  carrusel: { nombre: "Carrusel", precio: 280, juego: true, que: "Tú programas la puerta, el motor y las luces. Si lo haces bien, atiende más gente." },
  carruselA: { nombre: "Carrusel automático", precio: 650, juego: true, que: "Un solo bloque hace toda la función. Es lento y siempre llega a 60: les gusta a las familias." },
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
  motor: ["motor a", "Pone la velocidad del motor, de 0 a 100. Con 0 frena.", "mov"],
  cambiar: ["cambiar motor en", "Le suma ese número a la velocidad que ya tiene. Con un número negativo baja.", "mov"],
  timbre: ["tocar el timbre", "Avisa que el carrusel va a arrancar.", "ver"],
  luces: ["luces y música", "Las prende o las apaga.", "ver"],
  vuelta: ["hacer una función completa", "Abre, llena, cierra, gira y frena. Siempre igual.", "acc"],
  esperar: ["esperar", "Se queda en ese punto los segundos que digas. Lo que estaba prendido sigue prendido.", "ctrl"],
  repetir: ["repetir", "Hace varias veces lo que tiene adentro.", "ctrl"],
  var: ["poner x", "Guarda un número en una variable.", "dato"],
  sumar: ["sumar a x", "Le suma un número a la variable.", "dato"],
  cuenta: ["hacer una cuenta", "Guarda en la variable el resultado de una cuenta.", "dato"],
};
export const VARS = ["x", "y", "n"];
