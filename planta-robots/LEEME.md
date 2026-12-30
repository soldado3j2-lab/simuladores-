# Planta de Robots

Plantas donde varios robots trabajan juntos. Cada robot tiene su Arduino, sus sensores y salidas con número de pin y su programa de bloques. Son seis plantas y 35 misiones, de 2 a 9 robots: la primera planta (banda y brazo, con cables), embotelladora, centro de paquetes, empacadora de banano, fábrica de autos y bodega automática (con avisos por la red).

| Archivo | Qué hay |
|---|---|
| `src/lenguaje.js` | los bloques, los tipos de sensor, cómo corre un programa y el código Arduino |
| `src/planta.js` | la simulación de la primera planta |
| `src/linea.js` | la simulación de las plantas grandes: bandas, máquinas, piezas y avisos |
| `src/plantas.js` | cada planta grande: medidas, robots, sensores, avisos y qué se revisa |
| `src/misiones.js` | las misiones: qué se programa, tiempos y pistas |
| `src/mundo.js`, `src/linea3d.js`, `src/kit3d.js` | el dibujo 3D: primera planta, plantas grandes y lo que comparten |
| `src/editor.js` | el editor de bloques; los colores salen de `comun/bloques.css` y `comun/fabrica.css` |
| `src/juego.js` | pantallas, nombres de sensores, señales, cables y guardado (`planta-robots` en localStorage) |
| `src/fijos.txt` | datos de los robots que ya vienen listos; lo escribe `build.mjs`. Es privado, no se sube |

- Armar: `npm install && node build.mjs` → `index.html`, un solo archivo sin internet. Hace falta `src/fijos.txt` o las soluciones.
- Probar: `node pruebas/logica.mjs` y `node pruebas/pantalla.mjs`.
- `pruebas/soluciones*.mjs` es privado y no se sube. Sin él, esas pruebas no corren.
- Los sensores se llaman por tipo y número («Infrarrojo 2»), nunca por lo que significan: el alumno los busca y les pone nombre.
- Para agregar una planta: su entrada en `plantas.js` con las máquinas que ya hay, sus misiones y una imagen en `src/arte/`.
- `index.html#nitida` no baja la calidad del dibujo aunque la computadora sea lenta (para capturas).
