# Parque 3D: el parque de diversiones

El alumno programa cada atracción para que la gente salga contenta, y con lo que gana hace crecer su parque. Se entrega **`index.html`**: un solo
archivo, se abre con doble clic y no usa internet. El plan completo está en `PLAN.md`. **Hecho hasta ahora: el carrusel.** Todavía no está en la portada.

    npm install                 una sola vez (three.js, esbuild y la letra Shrikhand)
    node build.mjs              arma index.html y parque-profesor.html
    node prueba-logica.mjs      sin pantalla: soluciones, errores que no deben ganar, y dinero (1 segundo)
    node prueba.mjs [parte]     navegador, con ratón de verdad: alumno, parque o celular. CAPTURAS=carpeta guarda imágenes

| Archivo | Qué hace |
|---|---|
| `src/datos.js` | **Lo que se ajusta:** qué aguanta cada edad, precios, tiempos, lugares y bloques |
| `src/sim.js` | La gente, las filas, el carrusel y sus programas; por qué falla un ejercicio; bloques → Arduino. No usa la pantalla |
| `src/lecciones.js` | Lo que se aprende y los cinco ejercicios |
| `src/modelos.js`, `src/mundo.js` | Los modelos 3D (hechos con formas) y cómo se dibujan, del atardecer a la noche |
| `src/editor.js`, `src/juego.js` | Los bloques, y las pantallas: inicio, atracciones, ejercicios y «Mi parque» |
| `src/sonido.js` | Los sonidos y la melodía del carrusel, hechos con código |

**Privado, no está en GitHub:** `soluciones.json` y `parque-profesor.html` (todo abierto, $9999 y botón «Ver solución»).

## Las reglas del carrusel

- **Puerta y motor:** si el motor arranca con la puerta abierta, o la puerta se abre mientras gira, el seguro para todo. En «Mi parque» cuesta $20 y 10 segundos.
- **Mareo:** la velocidad no puede cambiar más de 25 en un segundo (18 con motor rápido), ni pasar de lo que aguanta cada edad: niños 45, familias 65, jóvenes 85.
- **Aburrimiento:** todos quieren 3 vueltas. Las familias quieren llegar a 50 y los jóvenes a 70.
- **Pago:** contento $4, aburrido $2, mareado $1, asustado nada. De noche, con luces, un contento deja $1 más.
- Son 12 puestos: cada persona tarda 0,45 s en subir y 0,2 s en bajar.
- El mismo parque con los mismos programas siempre da el mismo turno: así la competencia será justa.

Si la computadora va lenta, el juego baja solo la nitidez y después quita las sombras.
