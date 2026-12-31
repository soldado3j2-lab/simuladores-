/* Lo que se aprende y los ejercicios. Aquí NO van las soluciones: están en soluciones.json, que es privado.
   meta: { dieron: personas con al menos una vuelta | contento: personas contentas, s: segundos, bloques: máximo, timbre, luces } */
const A = (a, n) => (n === undefined ? { a } : { a, n }), W = (s) => ({ a: "esperar", s }), R = (n, ...c) => ({ a: "repetir", n, c }), V = (v, n) => ({ a: "var", v, n });
const FAM = (n) => [["familia", n]];
export const ATRACCIONES = [
  { id: "carrusel", nombre: "Carrusel", que: "Orden, repetir y variables", lista: true },
  { id: "rueda", nombre: "Rueda moscovita", que: "Esperar a un sensor y contar" },
  { id: "barco", nombre: "Barco pirata", que: "Empujar en el momento justo" },
  { id: "montana", nombre: "Montaña rusa", que: "Dos trenes sin chocar" },
  { id: "show", nombre: "Show nocturno", que: "Varias cosas a la vez" },
];
export const PASOS = [
  { id: "a1", aprende: true, nombre: "Una función, paso a paso", llegan: FAM(24), bloques: [],
    txt: ["Un programa es una <b>lista de pasos</b>. El carrusel los hace de arriba hacia abajo y, al terminar, vuelve a empezar.", "Mira cuál bloque está encendido: ese es el paso que está haciendo ahora.", "<b>esperar</b> no apaga nada. Si el motor estaba girando, sigue girando mientras espera."],
    prog: [A("abrir"), W(8), A("cerrar"), A("motor", 25), W(12), A("motor", 0), W(1)] },
  { id: "e1", nivel: "Fácil", nombre: "La primera función", llegan: FAM(24), bloques: ["abrir", "cerrar", "motor", "esperar"],
    txt: ["El carrusel está casi listo, pero a su programa <b>le falta un paso</b> y el seguro no lo deja girar."], hacer: "Agrega el bloque que falta para que 12 personas den su vuelta.",
    prog: [A("abrir"), W(8), A("motor", 25), W(12), A("motor", 0), W(1)], meta: { dieron: 12, s: 50 }, pista: "Imagina que eres quien cuida el carrusel. ¿Qué haces apenas suben todos, antes de prenderlo?" },
  { id: "e2", nivel: "Fácil", nombre: "Pasos en desorden", llegan: FAM(36), bloques: ["abrir", "cerrar", "motor", "esperar"],
    txt: ["Alguien movió los bloques. Los pasos <b>son los correctos, pero no están en orden</b>, y además casi nadie alcanza a subir."], hacer: "Ordena los pasos y cambia una espera para que 24 personas den su vuelta en 70 segundos.",
    prog: [A("abrir"), W(2), A("motor", 25), A("cerrar"), W(12), W(1), A("motor", 0)], meta: { dieron: 24, s: 70 }, pista: "Son 12 puestos y cada persona tarda casi medio segundo en subir. Los que bajan también necesitan tiempo." },
  { id: "a2", aprende: true, nombre: "Arrancar suave", llegan: FAM(24), bloques: [], grafica: true,
    txt: ["Antes nadie salió contento: iba muy lento. Las familias quieren <b>3 vueltas</b> y llegar a <b>60</b>.", "Pero si la velocidad cambia <b>más de 25 en un segundo</b>, la gente se marea. Mira la gráfica: cada escalón es de 20 y entre uno y otro hay una espera.", "<b>repetir 3 veces</b> hace tres escalones con solo dos bloques adentro. Para frenar se usa un número negativo: −20."],
    prog: [A("abrir"), W(8.5), A("cerrar"), R(3, A("cambiar", 20), W(1)), W(6), A("motor", 0), W(1)], nota: "Así como está, arranca suave pero frena de golpe. ¿Ves la caída en la gráfica?" },
  { id: "e3", nivel: "Medio", nombre: "Todos contentos", llegan: FAM(36), bloques: ["abrir", "cerrar", "motor", "cambiar", "esperar", "repetir"], grafica: true,
    txt: ["Ahora lo haces tú, <b>desde cero</b>. Las familias quieren 3 vueltas, llegar a 60 y no marearse ni al arrancar ni al frenar."], hacer: "Haz que 24 personas salgan contentas en 90 segundos, con 11 bloques como máximo.",
    prog: [], meta: { contento: 24, s: 90, bloques: 11 }, pista: "Arma primero la función del ejercicio 2. Después cambia «motor a 25» por un repetir que suba, y «motor a 0» por otro repetir que baje." },
  { id: "a3", aprende: true, nombre: "Un número que cambia", llegan: [["nino", 12], ["familia", 12]], bloques: [], grafica: true,
    txt: ["Una <b>variable</b> guarda un número. Aquí x dice <b>cuántos escalones</b> subir.", "Los niños aguantan hasta 45: con x en 2 llega a 40. Las familias quieren 60: x debe valer 3.", "<b>sumar 1 a x</b> hace que la siguiente función sea más rápida, sin escribir otra vez el programa."],
    prog: [V("x", 2), R(2, A("abrir"), W(9), A("cerrar"), R("x", A("cambiar", 20), W(1)), W(18), R("x", A("cambiar", -20), W(1)), { a: "sumar", v: "x", n: 1 })] },
  { id: "e4", nivel: "Difícil ★", nombre: "Cada función, más rápida", llegan: [["nino", 12], ["familia", 12], ["joven", 12]], bloques: ["abrir", "cerrar", "motor", "cambiar", "esperar", "repetir", "var", "sumar"], grafica: true,
    txt: ["En la fila hay <b>12 niños, 12 familias y 12 jóvenes</b>, en ese orden. Los niños aguantan hasta 45, las familias quieren entre 50 y 65, y los jóvenes entre 70 y 85."], hacer: "Haz que los 36 salgan contentos en 150 segundos, con 15 bloques como máximo.",
    prog: [], meta: { contento: 36, s: 150, bloques: 15 }, pista: "Con escalones de 20, los niños necesitan 2, las familias 3 y los jóvenes 4. Solo cambia un número: guárdalo en x. Los niños van despacio, así que son los que más tiempo necesitan para dar 3 vueltas." },
  { id: "e5", nivel: "Extremo ★★", nombre: "Noche de función", llegan: [["nino", 12], ["joven", 12], ["nino", 12], ["joven", 12]], bloques: ["abrir", "cerrar", "motor", "cambiar", "timbre", "luces", "esperar", "repetir", "var", "sumar", "cuenta"], grafica: true, noche: 1,
    txt: ["Es de noche y en la fila se <b>alternan</b>: 12 niños, 12 jóvenes, 12 niños y 12 jóvenes.", "Toca el <b>timbre</b> después de cerrar y antes de arrancar. Las <b>luces</b> van prendidas mientras gira y apagadas cuando se abre la puerta."], hacer: "Haz que los 48 salgan contentos en 200 segundos, con 18 bloques como máximo.",
    prog: [], meta: { contento: 48, s: 200, bloques: 18, timbre: true, luces: true }, pista: "x debe valer 2, luego 4, luego 2, luego 4. Busca una sola cuenta que convierta el 2 en 4 y también el 4 en 2." },
];
