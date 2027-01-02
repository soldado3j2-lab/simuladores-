# Parque 3D: el parque de diversiones

El alumno programa cada atracción para que la gente salga contenta, y con lo que gana hace crecer su parque. Se entrega **`index.html`**: un solo
archivo, se abre con doble clic y no usa internet. El plan completo está en `PLAN.md`. **Hecho hasta ahora: el carrusel, la rueda moscovita, el barco pirata y la montaña rusa.** Todavía no está en la portada.

    npm install                 una sola vez (three.js, esbuild y la letra Shrikhand)
    node build.mjs              arma index.html y parque-profesor.html
    node prueba-logica.mjs      sin pantalla: soluciones, errores que no deben ganar, y dinero (1 segundo)
    node prueba.mjs [parte]     navegador, con ratón de verdad: alumno, bloques, soluciones, parque, parque3, montana o celular. «soluciones e» corre solo las del carrusel (e, r, b o m). CAPTURAS=carpeta guarda imágenes

| Archivo | Qué hace |
|---|---|
| `src/datos.js` | **Lo que se ajusta:** qué aguanta cada edad, precios, tiempos, lugares y bloques |
| `src/sim.js` | La gente, las filas, las máquinas y sus programas; por qué falla un ejercicio; bloques → Arduino. No usa la pantalla |
| `src/lecciones.js` | Lo que se aprende y los ejercicios, cinco por atracción |
| `src/via.js` | El recorrido de la montaña: las partes, las alturas y dónde empieza cada tramo |
| `src/modelos.js`, `src/modelosJuegos.js`, `src/modeloMontana.js`, `src/mundo.js` | Los modelos 3D (hechos con formas) y cómo se dibujan, del atardecer a la noche |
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

## Las reglas de la rueda

- Ocho cabinas de dos personas. La velocidad cambia 60 por segundo, así que al frenar patina: con 30 queda bien, con 50 se pasa.
- El sensor marca 1 a menos de 3 grados de la plataforma. La puerta abre a menos de 4; si no, el seguro para todo.
- **Contentos:** una vuelta entera sin paradas y sin pasar de 55. Pagan $10. A las tres edades les gusta igual.
- El peso de un lado solo cuenta en el ejercicio 5, donde no puede pasar de 3,2.

## Las reglas del barco

- Es un péndulo. La llanta solo lo empuja cuando pasa a menos de 15 grados de abajo, y con menos gente cada empujón lo sube más.
- **Hasta dónde quieren subir:** niños 12 a 28 grados, familias 32 a 52, jóvenes 55 a 75, y pasar 4 veces por abajo a esa altura. Pagan $7.
- Con más de 80 grados el seguro lo frena. Frenar con más de 40 cuando va sobre 30 grados marea. La puerta se abre con menos de 4.
- El barco automático trae tres programas hechos, uno para cada edad.

## Las reglas de la montaña

- Cuatro tramos: estación, subida, recorrido y freno. **Nunca puede haber dos trenes en el mismo tramo**: el seguro para todo antes del choque.
- Dos trenes de 12 puestos. El motor los mueve en la estación, la cadena en la subida, y en el recorrido bajan solos.
- **Mareo por frenar:** freno de más de 60 cuando el tren va a más de 45 (ejercicio 4: más de 25 cuando va a más de 60). Quedarse parado 25 segundos en el camino aburre.
- El tren no puede entrar a la estación a más de 33, y la puerta solo abre con el tren quieto y en su lugar.
- **El recorrido se arma por partes** en «Mi parque»: adelante, curva y atrás. Cada parte suma emoción: niños quieren de 0 a 3, familias de 2 a 6 y jóvenes de 5 a 9. Un contento paga $13, y $1 más por cada 2 puntos de emoción sobre 2. Al quitar una parte se devuelve lo que costó.
- La montaña con operador trae un solo tren.

Un juego se puede comprar cuando se gana el ejercicio 3 de su atracción, y viene con ese programa.

Si la computadora va lenta, el juego baja solo la nitidez y después quita las sombras.
