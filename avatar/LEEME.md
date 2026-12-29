# Crea tu avatar

El alumno arma su personaje en 3D: especie, cuerpo, cara, pelo, sombrero, ropa, extras, pose y fondo. Se entrega `index.html`: un solo archivo, sin internet.
**En pruebas:** todavía no está en la portada y se guarda solo en esa PC (`avatar.v1`).

    npm install          una sola vez (three.js y esbuild)
    node build.mjs       arma index.html
    node prueba.mjs      prueba en navegador, cerca de un minuto. CAPTURAS=carpeta guarda imágenes
    node lamina.mjs salida.png "C.LISTOS.map((x) => x.r)" '{"cols":6}'     lámina para revisar piezas a ojo

| Archivo | Qué hace |
|---|---|
| `src/catalogo.js` | **Lo que se puede escoger**, los colores, las ideas listas y el azar |
| `src/formas.js` | La geometría. Pelo, sombrero y cara se calculan sobre la forma de la cabeza: por eso todo le queda a todas las especies |
| `src/muneco.js` | Arma el muñeco: cuerpo, especies, ropa, zapatos y poses |
| `src/cara.js` | Ojos, boca, cejas, detalles y dibujos de las telas, pintados en un lienzo |
| `src/piezas.js` | Peinados, sombreros y lentes |
| `src/extras.js` | Espalda, objetos de la mano y mascotas |
| `src/escena.js`, `src/iconos.js` | Luces y fondos; íconos |
| `src/app.js` | La pantalla: panel, miniaturas, deshacer, foto y guardado |

**Agregar una pieza:** una línea en `catalogo.js` y su dibujo, con el mismo id, en el archivo que toca. La prueba la arma con todas las especies.

**Usarlo en otro juego:** `new Muneco(receta)` da `.grupo` (unas 3 unidades de alto, pies en y = 0, mira a +z), `.anima(segundos)` y `.suelta()`.
La receta son solo ids y colores: no guarda nombres, textos ni fotos del alumno. `limpia(receta)` la deja siempre usable.

Si la PC va lenta, el juego quita primero las sombras y después baja la nitidez.
