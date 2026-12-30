/* TODO lo que se puede escoger. Para agregar una pieza: su línea aquí y su dibujo en piezas.js (o cara.js / ropa.js) con el mismo id.
   La receta de un avatar es { especie: "jaguar", pelo: "afro", c: { piel: "#…" } }: solo ids y colores, nunca textos del alumno. */
export const TINTA = "#3B2618";
const PIELES = ["#FBE0C8", "#F3C9A0", "#E3A873", "#C98550", "#A5683C", "#7F4B2A", "#5B3420", "#3F2417"];
export const TONOS = ["#D7263D", "#F2603C", "#FF9F1C", "#FFD23F", "#A8CF45", "#3BA55D", "#1C7C54", "#2EC4B6", "#5BC0EB", "#2B6FD6", "#27348B", "#7B3FC4", "#C04CCB", "#FF6FA8", "#8A5A35", "#5A3320", "#2B2230", "#7C8794", "#C9D1D9", "#FFFDF6"];
const CABELLOS = ["#1F1716", "#3B2618", "#6B3E22", "#A5622E", "#D9A13B", "#F2D68A", "#B8402A", "#C9D1D9"];
export const paletaDe = (clave, especie) => clave === "piel" && especie === "persona" ? [...PIELES, ...TONOS.filter((c) => !["#8A5A35", "#5A3320"].includes(c))] : clave === "pelo" ? [...CABELLOS, ...TONOS.slice(0, 14)] : TONOS;

/* Con un tercer dato la pieza es un premio: se abre al terminar ese juego (premios.js) */
const L = (...x) => x.map(([id, n, premio]) => (premio ? { id, n, premio } : { id, n }));
export const ESPECIES = [
  { id: "persona", n: "Persona", g: "Personas y robots", c: { piel: "#C98550", piel2: "#E89A7A" } },
  { id: "robot", n: "Robot", g: "Personas y robots", c: { piel: "#5BC0EB", piel2: "#FFD23F" } },
  { id: "jaguar", n: "Jaguar", g: "Animales", c: { piel: "#F2B441", piel2: "#FFF1D0" } },
  { id: "llama", n: "Llama", g: "Animales", c: { piel: "#FFF6E6", piel2: "#EBCFA8" } },
  { id: "condor", n: "Cóndor", g: "Animales", c: { piel: "#3A3440", piel2: "#FFFDF6" } },
  { id: "oso", n: "Oso de anteojos", g: "Animales", c: { piel: "#4A3328", piel2: "#F3DDB3" } },
  { id: "rana", n: "Rana", g: "Animales", c: { piel: "#6CC04A", piel2: "#F4F2B8" } },
  { id: "alien", n: "Alien", g: "Criaturas", c: { piel: "#9BE564", piel2: "#4FA83D" } },
  { id: "dragon", n: "Dragón", g: "Criaturas", c: { piel: "#2EA88A", piel2: "#FFE08A" } },
  { id: "fantasma", n: "Fantasma", g: "Criaturas", c: { piel: "#F4F1FF", piel2: "#C9BFF2" } },
  { id: "diablillo", n: "Diablillo", g: "Criaturas", c: { piel: "#D7362D", piel2: "#2B2230" } },
  { id: "lapiz", n: "Lápiz", g: "Cosas vivas", c: { piel: "#FFC52E", piel2: "#F28FA6" } },
  { id: "cacao", n: "Cacao", g: "Cosas vivas", c: { piel: "#D9792B", piel2: "#4E9A4B" } },
  { id: "volcan", n: "Volcán", g: "Cosas vivas", c: { piel: "#7B6A78", piel2: "#FF6B2C" } },
];
/* Cada sección: clave de la receta, sus opciones, qué colores usa y hacia dónde mira la cámara */
export const PESTANAS = [
  { id: "listos", n: "Ideas", s: [{ k: "listos", n: "Ideas listas", cam: "todo" }] },
  { id: "especie", n: "Especie", s: [{ k: "especie", n: "¿Qué eres?", cam: "todo", o: ESPECIES, col: ["piel", "piel2"] }] },
  { id: "cuerpo", n: "Cuerpo", s: [
    { k: "talla", n: "Talla", cam: "todo", col: ["piel", "piel2"], o: L(["normal", "Normal"], ["bajo", "Bajito"], ["alto", "Alto"], ["ancho", "Redondo"], ["fuerte", "Fuerte"]) },
    { k: "material", n: "Material", cam: "todo", col: ["piel", "piel2"], o: L(["mate", "Suave"], ["brillo", "Brillante"], ["metal", "Metal"], ["gelatina", "Gelatina"], ["neon", "Neón"]) }] },
  { id: "cara", n: "Cara", s: [
    { k: "ojos", n: "Ojos", cam: "cara", col: ["ojos"], o: L(["grandes", "Grandes"], ["redondos", "Redondos"], ["pestanas", "Con pestañas"], ["felices", "Felices"], ["dormidos", "Con sueño"], ["picaros", "Pícaros"], ["estrella", "Estrella"], ["corazon", "Corazón"], ["gato", "De gato"], ["pantalla", "Pantalla"], ["ciclope", "Cíclope"], ["tres", "Tres ojos"]) },
    { k: "cejas", n: "Cejas", cam: "cara", col: ["pelo"], o: L(["no", "Sin cejas"], ["suaves", "Suaves"], ["gruesas", "Gruesas"], ["valientes", "Valientes"], ["sorpresa", "Sorpresa"]) },
    { k: "boca", n: "Boca", cam: "cara", col: [], o: L(["sonrisa", "Sonrisa"], ["risa", "Risa"], ["seria", "Seria"], ["lado", "De lado"], ["lengua", "Con lengua"], ["colmillos", "Colmillos"], ["sorpresa", "Sorpresa"], ["gatito", "Gatito"], ["frenos", "Con frenos"]) },
    { k: "detalle", n: "Detalles", cam: "cara", col: ["detalle"], o: L(["no", "Nada"], ["rubor", "Mejillas"], ["pecas", "Pecas"], ["curita", "Curita"], ["rayas", "Pintura"], ["antifaz", "Antifaz"], ["rayo", "Rayo"], ["bigote", "Bigote"], ["barba", "Barba"], ["tornillos", "Tornillos"]) }] },
  { id: "pelo", n: "Pelo", s: [{ k: "pelo", n: "Peinado", cam: "cara", col: ["pelo"], o: L(["no", "Sin pelo"], ["corto", "Corto"], ["tupe", "Copete"], ["puntas", "Puntas"], ["cresta", "Cresta"], ["rizos", "Rizos"], ["afro", "Afro"], ["hongo", "Hongo"], ["melena", "Melena"], ["largo", "Largo"], ["trenza", "Trenza larga"], ["trenzas", "Dos trenzas"], ["coletas", "Coletas"], ["cola", "Cola alta"], ["mono", "Moño"], ["rastas", "Rastas"], ["fuego", "Fuego"], ["hojas", "Hojas"], ["nube", "Nube"], ["tentaculos", "Tentáculos"]) }] },
  { id: "cabeza", n: "Cabeza", s: [
    { k: "sombrero", n: "Sombrero", cam: "cara", col: ["sombrero", "sombrero2"], o: L(["no", "Nada"], ["gorra", "Gorra"], ["toquilla", "Paja toquilla"], ["otavalo", "De fieltro"], ["lana", "Gorro de lana"], ["corona", "Corona"], ["mago", "De mago"], ["pirata", "Pirata"], ["chaco", "Chacó"], ["casco", "De obra"], ["astronauta", "Astronauta"], ["birrete", "Birrete"], ["chef", "De chef"], ["vincha", "Vincha de flores"], ["audifonos", "Audífonos"], ["orejas", "Orejas de gato"], ["cuernos", "Cuernos"], ["halo", "Aureola"], ["antenas", "Antenas"], ["helice", "Con hélice"], ["isla", "Isla flotante", "code"], ["chimeneas", "Fábrica con humo", "fabrica"], ["rescate", "Casco de rescate", "planta"]) },
    { k: "lentes", n: "Lentes", cam: "cara", col: ["lentes"], o: L(["no", "Nada"], ["redondos", "Redondos"], ["cuadrados", "Cuadrados"], ["sol", "De sol"], ["estrellas", "Estrellas"], ["visor", "Visor"], ["monoculo", "Monóculo"], ["parche", "Parche"], ["aviador", "De aviador"], ["ultrasonico", "Ojos de sensor", "taller"]) }] },
  { id: "ropa", n: "Ropa", s: [
    { k: "arriba", n: "Arriba", cam: "cuerpo", col: ["ropa", "ropa2"], o: L(["no", "Nada"], ["camiseta", "Camiseta"], ["rayas", "De rayas"], ["estrella", "Con estrella"], ["futbol", "De fútbol"], ["bordada", "Bordada"], ["capucha", "Con capucha"], ["chaqueta", "Chaqueta"], ["overol", "Overol"], ["poncho", "Poncho"], ["vestido", "Vestido"], ["bata", "Bata"], ["leva", "Uniforme antiguo"], ["heroe", "Héroe"], ["armadura", "Armadura"], ["espacial", "Traje espacial"], ["terno", "Terno"]) },
    { k: "abajo", n: "Abajo", cam: "piernas", col: ["pantalon", "pantalon2"], o: L(["no", "Nada"], ["pantalon", "Pantalón"], ["corto", "Corto"], ["falda", "Falda"], ["anaco", "Anaco"], ["calentador", "Calentador"], ["remiendos", "Con parches"], ["tutu", "Tutú"]) },
    { k: "zapatos", n: "Zapatos", cam: "piernas", col: ["zapatos", "zapatos2"], o: L(["no", "Descalzo"], ["deportivos", "Deportivos"], ["botas", "Botas"], ["alpargatas", "Alpargatas"], ["patines", "Patines"], ["cohete", "Botas cohete"], ["pantuflas", "Pantuflas"]) }] },
  { id: "extras", n: "Extras", s: [
    { k: "espalda", n: "Espalda", cam: "todo", col: ["espalda", "espalda2"], o: L(["no", "Nada"], ["mochila", "Mochila"], ["capa", "Capa"], ["alas", "Alas de ave"], ["mariposa", "Alas de mariposa"], ["murcielago", "Alas de murciélago"], ["cohete", "Propulsor"], ["guitarra", "Guitarra"], ["caparazon", "Caparazón"], ["rotores", "Hélices de dron", "granja"]) },
    { k: "mano", n: "En la mano", cam: "todo", col: ["mano"], o: L(["no", "Nada"], ["varita", "Varita"], ["llave", "Llave"], ["helado", "Helado"], ["balon", "Balón"], ["libro", "Libro"], ["bandera", "Bandera"], ["linterna", "Farol"], ["globo", "Globo"], ["flor", "Girasol"], ["pincel", "Pincel"], ["kipu", "Kipu de nudos", "kipu"]) },
    { k: "mascota", n: "Mascota", cam: "todo", col: ["mascota"], o: L(["no", "Ninguna"], ["perro", "Perro"], ["gato", "Gato"], ["cuy", "Cuy"], ["colibri", "Colibrí"], ["dron", "Dron"], ["slime", "Slime"], ["tortuga", "Tortuga"], ["robotito", "Robotito"]) }] },
  { id: "escena", n: "Escena", s: [
    { k: "pose", n: "Pose", cam: "todo", col: [], o: L(["parado", "Tranquilo"], ["saludo", "Saludo"], ["heroe", "Héroe"], ["celebra", "Celebra"], ["baile", "Baile"], ["salto", "Salto"], ["flota", "Flotando"], ["piensa", "Pensando"]) },
    { k: "fondo", n: "Fondo", cam: "todo", col: [], o: L(["pradera", "Pradera"], ["volcan", "Volcán"], ["playa", "Playa"], ["selva", "Selva"], ["noche", "Quito de noche"], ["espacio", "Espacio"], ["neon", "Ciudad neón"], ["plano", "Taller"], ["fiesta", "Fiesta"], ["papel", "Cuaderno"]) }] },
];
export const COLOR = { piel: "Color principal", piel2: "Segundo color", ojos: "Ojos", pelo: "Pelo", detalle: "Detalle", sombrero: "Sombrero", sombrero2: "Adorno", lentes: "Lentes", ropa: "Ropa", ropa2: "Adorno", pantalon: "Tela", pantalon2: "Adorno", zapatos: "Zapatos", zapatos2: "Suela", espalda: "Principal", espalda2: "Adorno", mano: "Color", mascota: "Mascota" };
export const SECCIONES = PESTANAS.flatMap((p) => p.s).filter((s) => s.o), OPC = Object.fromEntries(SECCIONES.map((s) => [s.k, s.o.map((o) => o.id)]));
export const PREMIO = Object.fromEntries(SECCIONES.flatMap((s) => s.o.filter((o) => o.premio).map((o) => [s.k + "|" + o.id, o.premio])));
/* Lo que no se nota en una especie se avisa en vez de ofrecerlo */
export const NOTAS = { "condor|boca": "El cóndor habla con su pico.", "fantasma|abajo": "El fantasma no tiene piernas: escoge otra especie para usar esto.", "fantasma|zapatos": "El fantasma flota y no usa zapatos: escoge otra especie para usar esto." };

export const BASE = { especie: "persona", talla: "normal", material: "mate", ojos: "grandes", cejas: "suaves", boca: "sonrisa", detalle: "rubor", pelo: "corto", sombrero: "no", lentes: "no", arriba: "camiseta", abajo: "pantalon", zapatos: "deportivos", espalda: "no", mano: "no", mascota: "no", pose: "saludo", fondo: "pradera",
  c: { piel: "#C98550", piel2: "#E89A7A", ojos: "#3B2618", pelo: "#1F1716", detalle: "#E8604C", sombrero: "#D7263D", sombrero2: "#FFD23F", lentes: "#2B2230", ropa: "#FFD23F", ropa2: "#D7263D", pantalon: "#2B6FD6", pantalon2: "#FFD23F", zapatos: "#D7263D", zapatos2: "#FFFDF6", espalda: "#D7263D", espalda2: "#FFD23F", mano: "#FFD23F", mascota: "#A5622E" } };
const R = (n, x, c) => ({ n, r: { ...BASE, detalle: "no", ...x, c: { ...BASE.c, ...(ESPECIES.find((e) => e.id === (x.especie || "persona")).c), ...c } } });
export const LISTOS = [
  R("Cantuña", { pelo: "melena", arriba: "poncho", abajo: "corto", zapatos: "alpargatas", mano: "linterna", pose: "saludo", fondo: "noche", cejas: "gruesas" }, { ropa: "#B23A26", ropa2: "#F7EFE0", pantalon: "#F7EFE0", zapatos: "#8A5A35", mano: "#E5A93B", piel: "#A5683C" }),
  R("Jaguar rockero", { especie: "jaguar", ojos: "picaros", boca: "colmillos", pelo: "cresta", arriba: "chaqueta", zapatos: "botas", espalda: "guitarra", pose: "heroe", fondo: "neon", cejas: "valientes" }, { pelo: "#C04CCB", ropa: "#2B2230", ropa2: "#D7263D", pantalon: "#27348B", zapatos: "#2B2230", espalda: "#D7263D", ojos: "#3BA55D" }),
  R("Astronauta", { ojos: "redondos", boca: "risa", pelo: "rizos", sombrero: "astronauta", arriba: "espacial", abajo: "calentador", zapatos: "botas", espalda: "cohete", mascota: "dron", pose: "flota", fondo: "espacio" }, { sombrero: "#FFFDF6", sombrero2: "#5BC0EB", ropa: "#FFFDF6", ropa2: "#F2603C", pantalon: "#FFFDF6", pantalon2: "#F2603C", zapatos: "#F2603C", espalda: "#C9D1D9", espalda2: "#F2603C", piel: "#7F4B2A", mascota: "#FFFDF6" }),
  R("Soldado de Pichincha", { sombrero: "chaco", arriba: "leva", zapatos: "botas", mano: "bandera", pose: "heroe", fondo: "volcan", cejas: "valientes", boca: "seria" }, { sombrero: "#27348B", ropa: "#27348B", ropa2: "#D7263D", pantalon: "#FFFDF6", pantalon2: "#D7263D", zapatos: "#2B2230", zapatos2: "#5A3320" }),
  R("Llama futbolista", { especie: "llama", ojos: "pestanas", boca: "lengua", pelo: "tupe", arriba: "futbol", abajo: "corto", mano: "balon", pose: "celebra", fondo: "pradera" }, { pelo: "#D9A13B", ropa: "#FFD23F", ropa2: "#27348B", pantalon: "#27348B", mano: "#FFFDF6" }),
  R("Robot científico", { especie: "robot", ojos: "pantalla", boca: "frenos", material: "brillo", pelo: "fuego", lentes: "aviador", arriba: "bata", mano: "llave", pose: "piensa", fondo: "plano", cejas: "no" }, { ojos: "#2EC4B6", pelo: "#FF9F1C", ropa: "#FFFDF6", ropa2: "#5BC0EB", lentes: "#8A5A35", mano: "#C9D1D9" }),
  R("Volcán mago", { especie: "volcan", ojos: "dormidos", boca: "lado", detalle: "bigote", pelo: "no", sombrero: "mago", arriba: "poncho", mano: "varita", mascota: "slime", fondo: "volcan", pose: "saludo" }, { detalle: "#FFFDF6", pelo: "#FFFDF6", sombrero: "#7B3FC4", ropa: "#7B3FC4", ropa2: "#FFD23F", mascota: "#A8CF45" }),
  R("Capitana pirata", { ojos: "pestanas", pelo: "trenzas", sombrero: "pirata", lentes: "parche", arriba: "rayas", abajo: "remiendos", zapatos: "botas", mascota: "colibri", pose: "heroe", fondo: "playa", boca: "lado" }, { pelo: "#B8402A", sombrero: "#2B2230", sombrero2: "#FFFDF6", ropa: "#FFFDF6", ropa2: "#D7263D", pantalon: "#5A3320", zapatos: "#2B2230", piel: "#E3A873", mascota: "#2EC4B6" }),
  R("Cacao bailarín", { especie: "cacao", ojos: "felices", pelo: "no", boca: "risa", sombrero: "toquilla", arriba: "bordada", zapatos: "alpargatas", pose: "baile", fondo: "fiesta", detalle: "rubor" }, { sombrero: "#F3E2B3", sombrero2: "#2B2230", ropa: "#FFFDF6", pantalon: "#FFFDF6" }),
  R("Dragón caballero", { especie: "dragon", ojos: "gato", pelo: "no", boca: "colmillos", arriba: "armadura", zapatos: "botas", espalda: "murcielago", pose: "salto", fondo: "volcan" }, { ropa: "#C9D1D9", ropa2: "#D7263D", pantalon: "#7C8794", zapatos: "#7C8794", espalda: "#1C7C54", espalda2: "#FFE08A", ojos: "#FF9F1C" }),
  R("Cóndor héroe", { especie: "condor", ojos: "picaros", pelo: "no", lentes: "aviador", arriba: "heroe", espalda: "alas", zapatos: "botas", pose: "heroe", fondo: "volcan" }, { ropa: "#2B6FD6", ropa2: "#FFD23F", pantalon: "#2B6FD6", pantalon2: "#D7263D", espalda: "#2B2230", espalda2: "#FFFDF6" }),
  R("Alien artista", { especie: "alien", ojos: "tres", boca: "sorpresa", pelo: "tentaculos", arriba: "overol", mano: "pincel", mascota: "gato", fondo: "papel", pose: "saludo" }, { pelo: "#FF6FA8", ropa: "#7B3FC4", ropa2: "#FFFDF6", pantalon: "#7B3FC4", mano: "#D7263D", mascota: "#2B2230" }),
];
/* Deja una receta siempre usable: lo desconocido vuelve a lo básico */
const HEX = /^#[0-9a-fA-F]{6}$/;
export function limpia(r) { r = r && typeof r === "object" ? r : {}; const o = {}; for (const k in OPC) o[k] = OPC[k].includes(r[k]) ? r[k] : BASE[k]; const c = r.c && typeof r.c === "object" ? r.c : {}; o.c = {}; for (const k in BASE.c) o.c[k] = HEX.test(c[k]) ? c[k].toUpperCase() : BASE.c[k]; return o; }
export function alAzar(rnd = Math.random) {
  const de = (a) => a[Math.floor(rnd() * a.length)], r = { c: {} };
  for (const k in OPC) { const si = OPC[k].filter((x) => x !== "no" && !PREMIO[k + "|" + x]), nada = { sombrero: 0.45, lentes: 0.6, espalda: 0.55, mano: 0.45, mascota: 0.5, detalle: 0.4, cejas: 0.2, pelo: 0.12 }[k] || 0; r[k] = rnd() < nada ? "no" : de(si); }
  if (rnd() < 0.7) r.material = "mate"; const e = ESPECIES.find((x) => x.id === r.especie), base = de(TONOS.slice(0, 14)), otro = de(TONOS.filter((c) => c !== base));
  for (const k in BASE.c) r.c[k] = de(k === "pelo" ? paletaDe("pelo") : TONOS); Object.assign(r.c, rnd() < 0.7 ? e.c : { piel: de(TONOS), piel2: de(TONOS) }, { ropa: base, ropa2: otro, pantalon: de(TONOS), sombrero: rnd() < 0.6 ? base : otro, zapatos: otro, zapatos2: "#FFFDF6" });
  if (r.especie === "persona") { r.c.piel = de(PIELES); r.c.piel2 = "#E89A7A"; } return limpia(r);
}
