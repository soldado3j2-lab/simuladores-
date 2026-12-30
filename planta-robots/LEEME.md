# Planta de Robots (muestra)

Dos robots, una banda y un brazo, trabajan juntos. Cada uno tiene su propio Arduino, sus entradas y salidas con número de pin y su programa de bloques. Se avisan con cables: la salida de uno entra al otro.

| Archivo | Qué hay |
|---|---|
| `src/planta.js` | la simulación (sin dibujo), los pines, los bloques y el código Arduino |
| `src/misiones.js` | las seis misiones: con qué empieza cada una, tiempos y pistas |
| `src/mundo.js` | la planta en 3D (three.js) |
| `src/editor.js` | el editor de bloques; los colores salen de `comun/bloques.css` y `comun/fabrica.css` |
| `src/juego.js` | pantallas, señales, cables y guardado (`planta-robots` en localStorage) |

- Armar: `npm install && node build.mjs` → `index.html`, un solo archivo sin internet.
- Probar: `node pruebas/logica.mjs` y `node pruebas/pantalla.mjs`.
- `pruebas/soluciones.mjs` es privado y no se sube. Sin él, las pruebas de las soluciones no corren.
- Para agregar un robot: su entrada en `ROBOTS`, lo que lee en `lee()`, lo que hace en `paso()` y su modelo en `mundo.js`.
- `index.html#nitida` no baja la calidad del dibujo aunque la computadora sea lenta (para capturas).
