/* «Como en una fábrica de verdad»: ejercicios opcionales de los pasos extra. De cada máquina, uno para mirar y otro para programar.
   Aquí NO van las soluciones de los que se programan: están en soluciones.json */
const A = (a, q) => ({ a, ...q }), R = (n, ...c) => ({ a: "repetir", n, c }), hasta = (s, op, n) => ({ a: "hasta", s, op, n });
const linea = (x, ...t) => ["tolvas", "cinta", ...t, "cinta", "camion"].map((q, i) => ({ id: "f" + i, t: q, x: i + 1, y: 3, d: 0, ...(i ? {} : x) }));
const SOLA = [A("soltar"), hasta("cinta", "=", 0)], par = (z, i, t, x, demo, meta, a, b) => [
  { id: `${z}p${i}`, extra: true, tipo: "aprende", mapa: linea(x, t), edita: [t], progs: { tolvas: SOLA, [t]: demo }, meta: { q: 1, ...meta, ...a.meta }, tit: a.tit, texto: a.texto, hacer: a.hacer },
  { id: `${z}p${i + 1}`, extra: true, tipo: "medio", mapa: linea(x, t), edita: [t], progs: { tolvas: SOLA, [t]: [] }, meta: { q: 1, ...meta, ...b.meta }, tit: b.tit, texto: b.texto, hacer: b.hacer, pista: b.pista },
];
export const PASOS_PROCESOS = {
  2: [
    ...par(2, 1, "descascaradora", { da: "tostado" }, [A("recibir"), A("romper"), R(3, A("soplar")), A("entregar")], { e: "tostado", ex: 1.2 },
      { tit: "El grano tiene cáscara", texto: "En una fábrica de verdad, el cacao tostado se <b>descascarilla</b>: unos rodillos rompen el grano y el aire se lleva la cáscara, que es liviana.", hacer: "Mira cuántas veces sopla. Entrega 3 sacos limpios.", meta: { n: 3, s: 15 } },
      { tit: "Sin una cáscara", texto: "Ahora la programas tú. El cacao limpio vale 20 % más, y ese valor llega hasta la caja.", hacer: "Entrega 8 sacos sin cáscara en 20 segundos.", pista: "El aire no sirve si el grano está entero. Cada soplo quita 25 % y al comienzo hay 75 %.", meta: { n: 8, s: 20 } }),
    ...par(2, 3, "templadora", { da: "pasta" }, [A("recibir"), A("enfriar"), hasta("temperatura", "<", 28), A("calentar"), hasta("temperatura", ">", 30), A("apagar"), A("entregar")], { e: "pasta", ex: 1.25 },
      { tit: "El secreto del brillo", texto: "El chocolate bueno brilla y cruje porque se <b>templa</b>: baja a 27 °C y vuelve a subir a 31 °C. Esta máquina tiene termómetro, y el bloque «esperar hasta que» lo mira.", hacer: "Mira la temperatura bajar y subir. Entrega 3 pastas templadas.", meta: { n: 3, s: 16 } },
      { tit: "Templar es de expertos", texto: "Si no baja lo suficiente queda opaco. Si baja demasiado se hace grumos.", hacer: "Entrega 8 pastas templadas en 24 segundos.", pista: "Son dos esperas: una con el frío y otra con el calor. Pide «menor que 28» y después «mayor que 30».", meta: { n: 8, s: 24 } }),
  ],
  5: par(5, 1, "enfriadora", { da: "tostado" }, [A("recibir"), A("prender"), hasta("temperatura", "<", 41), A("apagar"), A("entregar")], { e: "tostado", ex: 1.2 },
    { tit: "El café se sigue tostando", texto: "Al salir del tostador el grano está a 200 °C y se sigue tostando solo. Por eso cae en un <b>plato enfriador</b>, con aspas y aire.", hacer: "Mira cómo baja la temperatura. Entrega 3 sacos fríos.", meta: { n: 3, s: 18 } },
    { tit: "Guardar el aroma", texto: "Con 40 °C o menos el café guarda su aroma y vale 20 % más.", hacer: "Entrega 8 sacos fríos en 21 segundos.", pista: "Esperar de más también cuesta tiempo. ¿Hace falta apagar el aire cada vez?", meta: { n: 8, s: 21 } }),
  6: par(6, 1, "lavadora", { cols: ["madura"] }, [A("recibir"), A("prender"), hasta("sucio", "=", 0), A("apagar"), A("entregar")], { e: "grano", ex: 1.2 },
    { tit: "La fruta llega con tierra", texto: "Lo primero en una planta de jugos es <b>lavar</b>: rodillos con cepillos hacen girar la fruta debajo del agua.", hacer: "Mira que cada mango tarda distinto. Entrega 4 mangos limpios.", meta: { n: 4, s: 16 } },
    { tit: "Tu lavadora", texto: "Unos llegan con 40 % de tierra y otros con 100 %. Si los cepillos siguen con la fruta limpia, la golpean.", hacer: "Entrega 12 mangos limpios y sin golpes en 24 segundos.", pista: "No cuentes segundos: pregunta al sensor «sucio».", meta: { n: 12, s: 24 } }),
  12: par(12, 1, "banadora", { da: "barra" }, [A("recibir"), A("bajar"), hasta("grosor", ">", 2), A("subir"), hasta("gotea", "=", 0), A("entregar")], { e: "barra", ex: 1.3 },
    { tit: "Una capa de choco·late", texto: "La paleta entra en choco·late caliente y sale con una capa que se endurece sola, porque está helada. Lo justo es de <b>2 a 3 milímetros</b>.", hacer: "Mira la capa crecer y después gotear. Entrega 4 paletas bañadas.", meta: { n: 4, s: 16 } },
    { tit: "Ni delgada ni gruesa", texto: "El choco·late a veces está más espeso y la capa crece más rápido.", hacer: "Entrega 14 paletas bien bañadas y sin gotear, en 25 segundos.", pista: "Son dos esperas: una abajo, que mira el grosor, y otra arriba, que mira si gotea.", meta: { n: 14, s: 25 } }),
  16: par(16, 1, "lijadora", { da: "pieza" }, [A("recibir"), A("lijar", { n: 50 }), hasta("aspereza", "=", 0), A("lijar", { n: 0 }), A("entregar")], { e: "pieza", ex: 1.25 },
    { tit: "Primero se lija", texto: "Antes de pintar, la madera se <b>lija</b>. Si queda áspera, la pintura se ve mal.", hacer: "Mira la aspereza bajar hasta 0. Entrega 3 figuras lisas.", meta: { n: 3, s: 16 } },
    { tit: "Fuerte y después suave", texto: "Con fuerza 100 se lija rápido, pero raya la madera cuando ya está casi lisa. Un carpintero empieza fuerte y termina suave.", hacer: "Entrega 12 figuras lisas y sin rayas en 25 segundos.", pista: "Dos fuerzas y dos esperas. Baja a 60 antes de que la aspereza llegue a 30.", meta: { n: 12, s: 25 } }),
  23: par(23, 1, "autoclave", { da: "barra", sanas: true }, [R(4, A("recibir")), A("vapor"), hasta("temperatura", ">", 119), A("cortar"), hasta("ester", "=", 100), A("agua"), hasta("temperatura", "<", 80), A("entregar")], { e: "barra", ex: 1.3 },
    { tit: "Por qué una lata dura años", texto: "La lata ya cerrada se cocina en un <b>autoclave</b>, una olla de presión gigante. Con más de 116 °C mueren los microbios, y como está sellada no entran otros.", hacer: "Mira las tres partes: calentar, mantener y enfriar. Entrega 4 latas esterilizadas.", meta: { n: 4, s: 16 } },
    { tit: "Tu autoclave", texto: "Entran 4 latas a la vez. Si pasa de 128 °C se hinchan, y si abres con 80 °C o más, la presión empuja la puerta.", hacer: "Entrega 16 latas esterilizadas en 40 segundos.", pista: "Corta el vapor apenas pase de 116: la temperatura casi no baja. Después espera a que «esterilizado» llegue a 100.", meta: { n: 16, s: 40 } }),
};
