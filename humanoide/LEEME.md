# Humanoide 3D

Un robot humanoide de 16 servos que aprende por posiciones: se lo mueve con la mano o con los controles, se guarda la posición y al tocar Repetir las hace todas en orden. Cinco retos y un modo libre. El plan está en `PLAN.md`.

| Archivo | Qué hay |
|---|---|
| `src/cuerpo.js` | los 16 servos, dónde queda cada parte, el equilibrio y el arrastre con la mano |
| `src/lenguaje.js` | los bloques, cómo corre un programa y el código Arduino (placa PCA9685) |
| `src/retos.js` | los retos: qué se pide, las cajas y los visitantes |
| `src/sim.js` | una corrida, sin pantalla |
| `src/mundo.js`, `src/kit3d.js`, `src/muneco.js` | el dibujo 3D y la figura de cada posición |
| `src/editor.js`, `src/juego.js` | el editor de bloques y la página |

    npm install
    node build.mjs               arma index.html (un solo archivo, sin internet)
    node pruebas/logica.mjs      reglas
    node pruebas/pantalla.mjs    el juego en el navegador

`pruebas/soluciones.mjs` es privado del profesor y no se sube. Sin él, las pruebas se saltan los retos completos.
El avance se guarda en el navegador, con la clave `humanoide`.
