# Equipos de Robots

Robots distintos que trabajan juntos. Cada robot tiene su Arduino, sus sensores y salidas con número de pin y su programa de bloques. Hay siete equipos, todos para prevenir o atender desastres naturales: rescate después de un sismo (6 robots), bosque sin incendios, la ciudad y el río, alerta de tsunami, vigilar el volcán, frenar el deslave y contra la sequía (5 cada uno). Los robots se ven como maquinaria real, no como animales. Después van seis plantas. Antes de todo está la Academia: 8 lecciones, cada una con una idea, un ejemplo que se ve correr, un ejercicio fácil con pasos, uno medio y uno difícil opcional. En total son 85 misiones, de 2 a 9 robots. Las plantas: la primera planta (banda y brazo, con cables), embotelladora, centro de paquetes, empacadora de banano, fábrica de autos y bodega automática (con avisos por la red).

| Archivo | Qué hay |
|---|---|
| `src/lenguaje.js` | los bloques, los tipos de sensor, cómo corre un programa y el código Arduino |
| `src/planta.js` | la simulación de la primera planta |
| `src/linea.js` | la simulación de las plantas grandes: bandas, máquinas, piezas y avisos |
| `src/equipo.js`, `src/equipo3d.js` | la simulación y el dibujo de los equipos: robots que se mueven por un terreno. Cada aviso lleva el lugar desde donde se mandó |
| `src/prevenir.js`, `src/tierra.js` | la simulación de los otros seis equipos. Cada clase define `zona`, `lee`, `alIr`, `alAvisar` y `fis` |
| `src/prevenir3d.js`, `src/escenas/` | su dibujo, un archivo por equipo. `escenas/comun.js` tiene las piezas para armar robots: orugas, llantas, brazos, rotores |
| `src/marco3d.js` | lo que comparten los equipos en 3D y el color de cada robot (`TONO`) |
| `src/plantas.js` | cada planta grande: medidas, robots, sensores, avisos y qué se revisa |
| `src/academia.js` | las lecciones: ideas, preguntas y los 32 ejercicios. `bl` y `ve` dicen qué bloques y sensores aparecen |
| `src/ruta.js` | el camino: qué lección pide cada misión, qué se abre después de qué y qué sigue |
| `src/escuela.js`, `src/escenas/escuela.js` | la simulación y el dibujo del patio de la Academia |
| `src/misiones.js` | las misiones: qué se programa, tiempos y pistas |
| `src/mundo.js`, `src/linea3d.js`, `src/kit3d.js` | el dibujo 3D: primera planta, plantas grandes y lo que comparten |
| `src/editor.js` | el editor de bloques; los colores salen de `comun/bloques.css` y `comun/fabrica.css` |
| `src/juego.js` | pantallas, nombres de sensores, señales, cables y guardado (`planta-robots` en localStorage) |
| `src/fijos.txt` | datos de los robots que ya vienen listos; lo escribe `build.mjs`. Es privado, no se sube |

- Armar: `npm install && node build.mjs` → `index.html`, un solo archivo sin internet. Hace falta `src/fijos.txt` o las soluciones.
- Probar: `node pruebas/logica.mjs`, `node pruebas/academia.mjs` y `node pruebas/pantalla.mjs` (o una parte: `pantalla.mjs 5` es la Academia).
- `index.html#todo` abre todas las lecciones y misiones, para el profesor. Lo que un alumno ya ganó o empezó nunca se cierra.
- `pruebas/soluciones*.mjs` es privado y no se sube. Sin él, esas pruebas no corren.
- Los sensores se llaman por tipo y número («Infrarrojo 2»), nunca por lo que significan: el alumno los busca y les pone nombre.
- Para agregar una planta: su entrada en `plantas.js` con las máquinas que ya hay, sus misiones y una imagen en `src/arte/`.
- `index.html#nitida` no baja la calidad del dibujo aunque la computadora sea lenta (para capturas).
