# Fábrica de chocolate 3D (3.º BGU)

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

**Privado, no está en GitHub:** `soluciones.json` y `fabrica-profesor.html` (todo abierto, $99999 y botón «Ver solución»). Sin `soluciones.json` no se
arma la versión del profesor y las pruebas saltan los ejercicios.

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
