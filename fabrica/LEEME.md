# Fábricas 3D: chocolate y café (3.º BGU)

El alumno construye su fábrica, programa cada máquina con bloques y gana el que más dinero produce en un turno. Se entrega **`index.html`**: un solo
archivo, se abre con doble clic y no usa internet. El plan completo está en `PLAN.md`.

    npm install                 una sola vez (three.js y esbuild)
    node build.mjs              arma index.html y fabrica-profesor.html
    node prueba-logica.mjs      sin pantalla: soluciones, economía y velocidad del código maestro (1 segundo)
    node prueba.mjs [parte]     navegador, con ratón de verdad (1 minuto). CAPTURAS=carpeta guarda imágenes

| Archivo | Qué hace |
|---|---|
| `src/datos.js` | **Lo que se ajusta:** módulos, precios, valores, tiempos, mejoras y tamaños |
| `src/sim.js` | El código maestro: cintas, máquinas, ventas, informe y bloques → Arduino. No usa la pantalla |
| `src/lecciones.js`, `src/evaluar.js` | Las zonas con sus ejercicios, y si se cumplió la meta |
| `src/modelos.js`, `src/mundo.js` | Los modelos 3D (hechos con formas) y cómo se dibujan |
| `src/editor.js`, `src/juego.js` | Los bloques, y la pantalla con la tienda, los turnos y las lecciones |
| `src/curso.js` | La competencia: hace el código de una fábrica y, con ese código, corre su turno |

**Privado, no está en GitHub:** `soluciones.json` y `fabrica-profesor.html` (todo abierto, $99999 y botón «Ver solución»). Sin `soluciones.json` no se
arma la versión del profesor y las pruebas saltan los ejercicios.

## Dos lugares distintos

- **Aprender:** no hay dinero. Las máquinas de cada zona ya están puestas y se programan parte por parte.
- **Mi fábrica:** aquí sí hay dinero. Empieza con una tolva, cintas y un camión, y crece comprando. Al pasar una zona se pueden comprar sus máquinas.

| Fábrica | Zonas | Qué cambia |
|---|---|---|
| 1. Chocolate | Secuencia · Repetir | Máquinas fáciles: un bloque por acción |
| 2. Café ($1500, se paga con la caja de la 1) | Pick and place con coordenadas · Variables · Sensores | Empieza otra vez pequeña, con su propia caja. Cada proceso se hace de **dos maneras**, con precios distintos |

| Proceso | Fácil | Detallada |
|---|---|---|
| Soltar | Tolva $40: contar segundos | Tolva con sensor $130: mira la cinta, no derrama |
| Tostar | Horno $90 | Horno eléctrico $280: temperatura y tueste, más rápido |
| Llenar | Llenadora $420 | Dosificadora $240: mover boquilla, abrir y cerrar válvula |
| Empacar | Brazo empacador $700 | Brazo por coordenadas $380: 8 pasos por funda, caja de 3 × 2 |

**Competencia (en «Fábricas»):** cada alumno copia su código y el profesor pega todos, uno por línea. El juego corre un turno de cada fábrica y ordena
por dinero. La columna «Invertido» deja ver si alguien puso más máquinas de las que pudo pagar: el código no puede comprobarlo.

**Para agregar una fábrica:** `FABRICAS`, sus precios y sus palabras en `datos.js`; productos en `modelos.js`; decoración en `ESTILOS` de `mundo.js`.

## Cómo funciona

- **Código maestro:** 20 turnos por segundo, sin electrónica y sin azar. Cada máquina corre el programa de su tipo como un generador: un `esperar` no
  detiene a las otras. Dos hornos usan el mismo programa. El mismo programa da siempre el mismo dinero.
- **Turno:** 120 segundos (×1, ×2 o ×4). El dinero del turno se suma al del alumno y el mejor queda como récord. Cada saco cuesta $2.
- **Se pierde dinero** si la tolva derrama, si el cacao sale crudo o quemado, si la pasta sale gruesa, si las barras no se enfrían o si la caja va incompleta.
- **Avería:** un paso imposible (entregar con el fuego prendido, girar sin cacao) detiene la máquina y explica por qué.
- **Zonas:** se pasan con los fáciles y el medio. Pasarlas abre módulos en la tienda; el programa ganado pasa a la fábrica si ahí no hay uno.
- **Velocidad:** todo lo repetido se dibuja con mallas instanciadas. Si va lento, la imagen baja sola de calidad (sombras y resolución).
  **Para medir una PC:** abre `index.html#velocidad`; llena el galpón con 176 módulos y a los 20 segundos dice los cuadros por segundo.

El avance se guarda solo en el navegador (`fabricaChocolate.v1`), sin nombres de alumnos. Necesita WebGL 2.
