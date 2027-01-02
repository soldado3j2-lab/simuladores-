/* «Como en una fábrica de verdad»: un ejercicio por cada máquina de procesos.js. Van después del ejercicio medio de su zona.
   Aquí NO van las soluciones: están en soluciones.json */
const A = (a) => ({ a }), hasta = (s, op, n) => ({ a: "hasta", s, op, n });
const linea = (x, ...t) => ["tolvas", "cinta", ...t, "cinta", "camion"].map((q, i) => ({ id: "f" + i, t: q, x: i + 1, y: 3, d: 0, ...(i ? {} : x) }));
const SOLA = [A("soltar"), hasta("cinta", "=", 0)], paso = (id, t, x, ini, meta, q) => ({ id, tipo: "medio", mapa: linea(x, t), edita: [t], progs: { tolvas: SOLA, [t]: ini }, meta, ...q });
export const PASOS_PROCESOS = {
  1: [
    paso("1p2", "descascaradora", { da: "tostado" }, [], { q: 1, e: "tostado", ex: 1.2, n: 8, s: 20 }, { tit: "El grano tiene cáscara", texto: "El cacao tostado se <b>descascarilla</b>: unos rodillos rompen el grano y el aire se lleva la cáscara, que es liviana. Limpio vale 20 % más, y ese valor llega hasta la caja.", hacer: "Entrega 8 sacos sin cáscara en 20 segundos.", pista: "El aire no sirve si el grano está entero. Cada soplo quita 25 % y al comienzo hay 75 %: ¿cuántas veces hay que soplar?" }),
  ],
  2: [
    paso("2p4", "templadora", { da: "pasta" }, [A("recibir"), A("enfriar"), hasta("temperatura", "<", 28), A("entregar")], { q: 1, e: "pasta", ex: 1.25, n: 8, s: 24 }, { tit: "El secreto del brillo", texto: "El chocolate brilla y cruje porque se <b>templa</b>: baja a 27 °C y vuelve a subir a 31 °C. Si baja poco queda opaco, y si baja mucho se hace grumos. <b>«Esperar hasta que»</b> no cuenta segundos: mira un sensor, aquí el termómetro, y sigue apenas se cumple. Ya sabe enfriar, falta calentar.", hacer: "Entrega 8 pastas templadas en 24 segundos.", pista: "Son dos esperas: una con el frío y otra con el calor. Pide «menor que 28» y después «mayor que 30»." }),
  ],
  5: [
    paso("5p2", "enfriadora", { da: "tostado" }, [], { q: 1, e: "tostado", ex: 1.2, n: 8, s: 21 }, { tit: "Guardar el aroma", texto: "Al salir del tostador el café está a 200 °C y se sigue tostando solo. Por eso cae en un <b>plato enfriador</b>, con aspas y aire. Con 40 °C o menos guarda su aroma y vale 20 % más.", hacer: "Entrega 8 sacos fríos en 21 segundos.", pista: "Esperar de más también cuesta tiempo. ¿Hace falta apagar el aire cada vez?" }),
  ],
  6: [
    paso("6p2", "lavadora", { cols: ["madura"] }, [], { q: 1, e: "grano", ex: 1.2, n: 12, s: 24 }, { tit: "La fruta llega con tierra", texto: "Lo primero en una planta de jugos es <b>lavar</b>: rodillos con cepillos hacen girar la fruta debajo del agua. Unos mangos llegan con 40 % de tierra y otros con 100 %. Si los cepillos siguen con la fruta limpia, la golpean.", hacer: "Entrega 12 mangos limpios y sin golpes en 24 segundos.", pista: "No cuentes segundos: pregunta al sensor «sucio»." }),
  ],
  12: [
    paso("12p2", "banadora", { da: "barra" }, [], { q: 1, e: "barra", ex: 1.3, n: 14, s: 25 }, { tit: "Una capa de choco·late", texto: "La paleta entra en choco·late caliente y sale con una capa que se endurece sola, porque está helada. Lo justo es de <b>2 a 3 milímetros</b>. A veces el choco·late está más espeso y la capa crece más rápido.", hacer: "Entrega 14 paletas bien bañadas y sin gotear, en 25 segundos.", pista: "Son dos esperas: una abajo, que mira el grosor, y otra arriba, que mira si gotea." }),
  ],
  16: [
    paso("16p2", "lijadora", { da: "pieza" }, [], { q: 1, e: "pieza", ex: 1.25, n: 12, s: 25 }, { tit: "Fuerte y después suave", texto: "Antes de pintar, la madera se <b>lija</b>. Con fuerza 100 se lija rápido, pero se raya cuando ya está casi lisa. Un carpintero empieza fuerte y termina suave.", hacer: "Entrega 12 figuras lisas y sin rayas en 25 segundos.", pista: "Dos fuerzas y dos esperas. Baja a 60 antes de que la aspereza llegue a 30." }),
  ],
  23: [
    paso("23p2", "autoclave", { da: "barra", sanas: true }, [], { q: 1, e: "barra", ex: 1.3, n: 16, s: 40 }, { tit: "Por qué una lata dura años", texto: "La lata cerrada se cocina en un <b>autoclave</b>, una olla de presión gigante. Con más de 116 °C mueren los microbios. Entran 4 latas a la vez. Si pasa de 128 °C se hinchan, y si abres con 80 °C o más, la presión empuja la puerta.", hacer: "Entrega 16 latas esterilizadas en 40 segundos.", pista: "Corta el vapor apenas pase de 116: la temperatura casi no baja. Después espera a que «esterilizado» llegue a 100." }),
  ],
};
