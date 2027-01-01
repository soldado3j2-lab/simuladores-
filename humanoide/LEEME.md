# Robots que repiten

Cuatro robots que aprenden por posiciones: se los mueve con la mano o con los controles, se guarda cada posición y al tocar Repetir las hacen todas en orden. Rodo rueda y carga (5 controles), Colibrí vuela (4), Oruga se arrastra (5) y el Humanoide tiene 16 servos. Son 14 retos y un modo libre para cada uno, más 3 retos en equipo con varios robots a la vez. El plan está en `PLAN.md`.

| Archivo | Qué hay |
|---|---|
| `src/cuerpo.js` | el Humanoide: los 16 servos, dónde queda cada parte, el equilibrio y el arrastre con la mano |
| `src/robots.js` | la lista de robots con sus controles y retos. Aquí se agrega otro |
| `src/cuerpos.js`, `src/retosChicos.js`, `src/robots3d.js` | Rodo, Colibrí y Oruga: cómo se mueven, sus retos y su dibujo |
| `src/lenguaje.js` | los bloques, cómo corre un programa y el código Arduino (placa PCA9685) |
| `src/retos.js` | los retos del Humanoide |
| `src/equipo.js`, `src/equipo3d.js` | los retos en equipo y lo que hay en su tarima |
| `src/sim.js` | una corrida, sin pantalla: `Sim` con un robot y `SimEquipo` con varios que se avisan |
| `../comun/cuentas.js`, `../comun/cuentas.css` | las cuentas de grupo |
| `src/mundo.js`, `src/kit3d.js` | la tarima, la cámara y el arrastre; sirve para cualquier robot |
| `src/humano3d.js`, `src/muneco.js` | el dibujo del Humanoide |
| `src/editor.js`, `src/juego.js` | el editor de bloques y la página |

    npm install
    node build.mjs               arma index.html (un solo archivo, sin internet)
    node pruebas/logica.mjs      reglas
    node pruebas/pantalla.mjs    el juego en el navegador
    node pruebas/cuentas.mjs     las cuentas, con Code Island, el Taller y el panel del profesor

`pruebas/soluciones.mjs` es privado del profesor y no se sube. Sin él, las pruebas se saltan los retos completos.

## Cuentas

Usa las mismas de Code Island y del Taller, sin cambiar nada en el servidor. Sin entrar, el avance queda en el navegador con la clave `humanoide`; con cuenta, en `humanoide_g_<grupo>` y en `estado.juegos.repiten` del servidor. El profesor ve cuántos retos lleva cada grupo en el panel y en el archivo de Excel.
Si se cambia `aprende-a-programar/config/servidor.txt`, hay que volver a armar este juego.
